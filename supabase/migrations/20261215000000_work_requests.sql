-- TASK-038 Phase B (ADR-LeaveTrack-E009): Holiday / Rest Day Work Requests.
-- An employee who worked on a weekend/rest day or a holiday asks for ONE compensation:
--   * CTO  — approval credits a separate "CTO" leave balance through the append-only ledger
--            (source 'compensation', key compensation:<request>, exactly once), spendable through
--            the normal leave request flow;
--   * cash — approval creates ONE payroll record for HR/payroll to process. Nothing is calculated:
--            payroll decides the treatment from the stored classification and employment rules.
-- The classification is derived on the SERVER from the weekday and the Phase A holiday calendar,
-- and snapshotted on the request. Phase A data (requests, stored day counts, ledger) is untouched.

-- ── (1) CTO: a tracked leave type that never accrues ─────────────────────────
alter table public.leave_types add column accrues boolean not null default true;
insert into public.leave_types (id, name, tracks_balance, max_backdate_days, accrues)
values ('10000000-0000-4000-8000-000000000004', 'CTO', true, 0, false)
on conflict (id) do nothing;

-- A non-accruing type can never receive a policy version (so never a monthly accrual).
create function public.enforce_accruing_leave_type()
returns trigger
language plpgsql
as $$
begin
  if not exists (select 1 from public.leave_types t where t.id = new.leave_type_id and t.accrues) then
    raise exception 'Leave type % is not accrued; it has no policy (TASK-038 CTO).', new.leave_type_id
      using errcode = 'check_violation', constraint = 'leave_type_must_accrue';
  end if;
  return new;
end;
$$;
create trigger leave_policy_versions_accruing_type
  before insert or update of leave_type_id on public.leave_policy_versions
  for each row execute function public.enforce_accruing_leave_type();

-- The ledger learns the CTO credit source.
alter table public.balance_ledger drop constraint balance_ledger_source_valid;
alter table public.balance_ledger add constraint balance_ledger_source_valid check (
  source in ('opening', 'approval', 'accrual', 'cancellation', 'recovery', 'conversion',
             'compensation')
);

-- CTO conversion (D-1): approved hours ÷ this = CTO days. 8 is the proposed default pending
-- HR confirmation; changeable without code (TASK-040 settings page).
alter table public.app_settings add constraint app_settings_cto_hours_per_day_range check (
  key <> 'cto_hours_per_day'
  or (jsonb_typeof(value) = 'number' and (value)::numeric between 1 and 24)
);
insert into public.app_settings (key, value) values ('cto_hours_per_day', '8')
on conflict (key) do nothing;

-- ── (2) work_requests ────────────────────────────────────────────────────────
create table public.work_requests (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references public.users (id) on delete restrict,
  work_date       date not null,
  classification  text not null,
  holiday_id      uuid references public.holidays (id) on delete restrict,
  holiday_name    text,
  hours           numeric(4, 2) not null,
  compensation    text not null,
  reason          text not null,
  status          text not null default 'pending',
  decided_by      uuid references public.users (id) on delete restrict,
  decided_at      timestamptz,
  decision_reason text,
  cto_days        numeric(5, 2),
  created_at      timestamptz not null default now(),
  constraint work_requests_classification_valid check (classification in (
    'rest_day', 'regular_holiday', 'special_non_working_holiday', 'company_holiday',
    'rest_day_regular_holiday', 'rest_day_special_holiday', 'rest_day_company_holiday')),
  -- a holiday classification always carries its holiday snapshot; a plain rest day never does
  constraint work_requests_holiday_snapshot check (
    (classification = 'rest_day') = (holiday_id is null and holiday_name is null)),
  constraint work_requests_hours_range check (hours >= 0.25 and hours <= 24),
  constraint work_requests_compensation_valid check (compensation in ('cto', 'cash')),
  constraint work_requests_reason_length check (char_length(trim(reason)) between 3 and 500),
  constraint work_requests_status_valid check (
    status in ('pending', 'approved', 'rejected', 'cancelled')),
  constraint work_requests_decision_consistent check (
    (status in ('pending', 'cancelled') and decided_by is null and decided_at is null)
    or (status in ('approved', 'rejected') and decided_by is not null and decided_at is not null)),
  constraint work_requests_reject_reason check (
    status <> 'rejected' or char_length(trim(coalesce(decision_reason, ''))) >= 3),
  constraint work_requests_no_self_decision check (decided_by is null or decided_by <> user_id),
  constraint work_requests_cto_days check (
    (status = 'approved' and compensation = 'cto') = (cto_days is not null)),
  constraint work_requests_cto_days_positive check (cto_days is null or cto_days > 0)
);
-- One live (pending or approved) request per employee and work date — no duplicate compensation.
create unique index work_requests_one_live_per_date
  on public.work_requests (user_id, work_date) where status in ('pending', 'approved');
create index work_requests_user_idx on public.work_requests (user_id);
create index work_requests_holiday_idx on public.work_requests (holiday_id);
create index work_requests_decided_by_idx on public.work_requests (decided_by);
create index work_requests_status_idx on public.work_requests (status);
alter table public.work_requests enable row level security;

-- ── (3) work_request_events: append-only history ─────────────────────────────
create table public.work_request_events (
  id              uuid primary key default gen_random_uuid(),
  work_request_id uuid not null references public.work_requests (id) on delete restrict,
  action          text not null,
  actor_id        uuid references public.users (id) on delete restrict,
  details         jsonb not null default '{}',
  reason          text,
  occurred_at     timestamptz not null default now(),
  constraint work_request_events_action_valid check (
    action in ('submitted', 'approved', 'rejected', 'cancelled', 'payroll_processed'))
);
create index work_request_events_request_idx on public.work_request_events (work_request_id);
create index work_request_events_actor_idx on public.work_request_events (actor_id);
alter table public.work_request_events enable row level security;

create function public.work_request_events_append_only()
returns trigger
language plpgsql
as $$
begin
  raise exception 'work_request_events is append-only (% refused)', tg_op
    using errcode = 'restrict_violation', constraint = 'work_request_events_append_only';
end;
$$;
create trigger work_request_events_no_update_delete
  before update or delete on public.work_request_events
  for each row execute function public.work_request_events_append_only();
create trigger work_request_events_no_truncate
  before truncate on public.work_request_events
  for each statement execute function public.work_request_events_append_only();

-- ── (4) payroll_compensation_records: one per approved cash request ──────────
create table public.payroll_compensation_records (
  id                uuid primary key default gen_random_uuid(),
  work_request_id   uuid not null references public.work_requests (id) on delete restrict,
  user_id           uuid not null references public.users (id) on delete restrict,
  work_date         date not null,
  classification    text not null,
  hours             numeric(4, 2) not null,
  status            text not null default 'approved',
  processed_by      uuid references public.users (id) on delete restrict,
  processed_at      timestamptz,
  payroll_reference text,
  created_at        timestamptz not null default now(),
  constraint payroll_compensation_records_request_key unique (work_request_id),
  constraint payroll_compensation_records_status_valid check (status in ('approved', 'processed')),
  constraint payroll_compensation_records_processed_consistent check (
    (status = 'processed') = (processed_by is not null and processed_at is not null)),
  constraint payroll_compensation_records_reference_length check (
    payroll_reference is null or char_length(payroll_reference) between 1 and 100),
  constraint payroll_compensation_records_no_self_processing check (
    processed_by is null or processed_by <> user_id)
);
create index payroll_compensation_records_user_idx on public.payroll_compensation_records (user_id);
create index payroll_compensation_records_processed_by_idx
  on public.payroll_compensation_records (processed_by);
alter table public.payroll_compensation_records enable row level security;

-- Only approved → processed, once; nothing else ever changes; never deleted.
create function public.payroll_compensation_records_guard()
returns trigger
language plpgsql
as $$
begin
  if tg_op = 'UPDATE' and old.status = 'approved' and new.status = 'processed'
     and (new.id, new.work_request_id, new.user_id, new.work_date, new.classification, new.hours,
          new.created_at)
         is not distinct from
         (old.id, old.work_request_id, old.user_id, old.work_date, old.classification, old.hours,
          old.created_at) then
    return new;
  end if;
  raise exception 'payroll_compensation_records: only approved → processed is allowed (% refused)', tg_op
    using errcode = 'restrict_violation', constraint = 'payroll_compensation_records_guard';
end;
$$;
create trigger payroll_compensation_records_transition
  before update or delete on public.payroll_compensation_records
  for each row execute function public.payroll_compensation_records_guard();
create trigger payroll_compensation_records_no_truncate
  before truncate on public.payroll_compensation_records
  for each statement execute function public.payroll_compensation_records_guard();

-- ── (5) notifications ────────────────────────────────────────────────────────
alter table public.notifications drop constraint notifications_type_valid;
alter table public.notifications add constraint notifications_type_valid
  check (type in ('request.submitted', 'request.decided', 'request.cancelled', 'resolution.proposed',
                  'resolution.accepted', 'resolution.declined', 'resolution.finalized',
                  'resolution.expired', 'request.reminder', 'resolution.reminder',
                  'accrual.missed', 'work_request.submitted', 'work_request.decided'));
