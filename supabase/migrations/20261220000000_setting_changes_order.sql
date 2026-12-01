-- TASK-040 follow-up — a strict order for the settings history.
--
-- app_setting_changes.changed_at can tie (two changes in the same millisecond), so "newest
-- first" by timestamp isn't reliable. `seq` is an always-increasing identity: existing rows are
-- numbered in table order when the column is added, every new change gets the next number, and
-- readers order by `seq desc`. (Its own migration because 20261219000000 was already applied in
-- local environments — applied migrations are never edited.)
alter table public.app_setting_changes
  add column seq bigint generated always as identity;
alter table public.app_setting_changes
  add constraint app_setting_changes_seq_key unique (seq);
