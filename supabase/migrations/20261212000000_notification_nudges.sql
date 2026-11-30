-- TASK-037 (US-17 AC4, ADR-LeaveTrack-E007): in-app nudges and the missed-accrual alert.
-- A nudge carries a dedupe_key ("once per item per UTC day"); the unique constraint lets the
-- nudge job insert with ON CONFLICT DO NOTHING, so repeated or overlapping runs can never write
-- the same reminder twice. Existing notifications keep dedupe_key NULL (NULLs never conflict).
-- Email delivery from the outbox is TASK-058; outbox rows stay 'pending' until then.

alter table public.notifications add column dedupe_key text;
alter table public.notifications
  add constraint notifications_dedupe_key_key unique (dedupe_key);
alter table public.notifications add constraint notifications_dedupe_key_length
  check (dedupe_key is null or char_length(dedupe_key) between 1 and 200);

alter table public.notifications drop constraint notifications_type_valid;
alter table public.notifications add constraint notifications_type_valid
  check (type in ('request.submitted', 'request.decided', 'request.cancelled', 'resolution.proposed',
                  'resolution.accepted', 'resolution.declined', 'resolution.finalized',
                  'resolution.expired', 'request.reminder', 'resolution.reminder',
                  'accrual.missed'));
