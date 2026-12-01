-- TASK-059 — CTO integrity hardening (TASK-038 audit M1 + M2; ADR-LeaveTrack-E009 amendment).
--
-- (1) M1 — a balance on a NON-ACCRUING leave type (CTO) can never be negative. The application
--     refuses an overdraw at submission (re-checked under the balance row lock) and at approval
--     (a floor inside the one decrement statement); this trigger is the backstop for every
--     writer, including direct SQL. Accruing types are untouched: they may still go below zero
--     through the HR override (TASK-031 – TASK-036 resolutions).
--
-- (2) M2 — every compensation (CTO credit) ledger row is linked to its work request and must
--     match an APPROVED CTO request of the same employee, for exactly its cto_days, on a
--     non-accruing type, at most once.
--     The link is a STORED GENERATED column derived from source_key ('compensation:<uuid>'):
--     adding it fills existing rows without any UPDATE, so the ledger's append-only trigger
--     is never disabled, and the link can never disagree with source_key. A malformed key
--     fails the uuid cast and an unknown request fails the foreign key — either stops this
--     migration (D1: fail loudly).
--
-- Lock order (shared with TASK-060): request-level locks (leave_requests / work_requests rows,
-- TASK-060's per-employee advisory lock) are always taken BEFORE a leave_balances row lock.
--
-- Pre-deploy: supabase/checks/cto_integrity.sql lists what (0) and (2b) would refuse.

-- ── (0) Refuse to start on data that already breaks the rules ────────────────
do $$
declare
  bad text;
begin
  select string_agg(b.user_id || ' (' || b.balance || ')', ', ') into bad
    from public.leave_balances b
    join public.leave_types t on t.id = b.leave_type_id
   where not t.accrues and b.balance < 0;
  if bad is not null then
    raise exception 'TASK-059: negative non-accruing (CTO) balances must be resolved first: %', bad;
  end if;
end;
$$;

-- ── (1) Non-accruing balance floor ───────────────────────────────────────────
create function public.leave_balances_non_accruing_floor()
returns trigger
language plpgsql
as $$
declare
  accrues boolean;
begin
  -- FOR SHARE: the type's accrues flag can't flip under this check (as enforce_tracked_leave_type).
  select t.accrues into accrues from public.leave_types t where t.id = new.leave_type_id for share;
  if accrues is false and new.balance < 0 then
    raise exception 'A % balance can''t go below zero (non-accruing leave type).', new.leave_type_id
      using errcode = 'check_violation', constraint = 'leave_balances_non_accruing_floor';
  end if;
  return new;
end;
$$;

create trigger leave_balances_non_accruing_floor
  before insert or update of balance, leave_type_id on public.leave_balances
  for each row execute function public.leave_balances_non_accruing_floor();

-- ── (2a) The link ────────────────────────────────────────────────────────────
alter table public.balance_ledger
  add column work_request_id uuid
    generated always as (
      case when source = 'compensation' then substring(source_key from 14)::uuid end
    ) stored
    references public.work_requests (id) on delete restrict;

alter table public.balance_ledger add constraint balance_ledger_compensation_linked check (
  source <> 'compensation' or (source_key like 'compensation:%' and work_request_id is not null)
);
create unique index balance_ledger_compensation_once
  on public.balance_ledger (work_request_id) where work_request_id is not null;

-- ── (2b) What a compensation credit must match ───────────────────────────────
-- NULL when the row is valid, otherwise the reason it isn't. Shared by the backfill check
-- below and the insert trigger.
create function public.compensation_credit_problem(ledger public.balance_ledger)
returns text
language plpgsql
stable
as $$
declare
  w record;
  accrues boolean;
begin
  select wr.status, wr.compensation, wr.user_id, wr.cto_days into w
    from public.work_requests wr where wr.id = ledger.work_request_id;
  if not found then return 'no work request'; end if;
  if w.status <> 'approved' then return 'work request is ' || w.status; end if;
  if w.compensation <> 'cto' then return 'work request is not CTO'; end if;
  if w.user_id <> ledger.user_id then return 'work request belongs to another employee'; end if;
  if w.cto_days is distinct from ledger.delta then
    return 'delta ' || ledger.delta || ' <> cto_days ' || coalesce(w.cto_days::text, 'null');
  end if;
  select t.accrues into accrues from public.leave_types t where t.id = ledger.leave_type_id;
  if accrues is not false then return 'leave type accrues'; end if;
  return null;
end;
$$;

-- Backfill check (D1): every existing credit must be a valid one, or nothing is applied.
do $$
declare
  bad text;
begin
  select string_agg(l.id || ': ' || public.compensation_credit_problem(l), '; ') into bad
    from public.balance_ledger l
   where l.source = 'compensation' and public.compensation_credit_problem(l) is not null;
  if bad is not null then
    raise exception 'TASK-059: compensation ledger rows that don''t match an approved CTO work request: %', bad;
  end if;
end;
$$;

-- New credits: AFTER INSERT, because the generated link is computed after BEFORE triggers.
-- Raising here aborts the whole statement (the CTO balance upsert with it).
create function public.balance_ledger_compensation_valid()
returns trigger
language plpgsql
as $$
declare
  problem text;
begin
  problem := public.compensation_credit_problem(new);
  if problem is not null then
    raise exception 'Invalid compensation credit for work request %: %', new.work_request_id, problem
      using errcode = 'check_violation', constraint = 'balance_ledger_compensation_valid';
  end if;
  return null;
end;
$$;

create trigger balance_ledger_compensation_valid
  after insert on public.balance_ledger
  for each row when (new.source = 'compensation')
  execute function public.balance_ledger_compensation_valid();
