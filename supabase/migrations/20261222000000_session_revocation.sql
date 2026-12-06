-- TASK-044 — Password change signs out the person's OTHER sessions (US-20, AC2).
--
-- users.sessions_valid_after: a session (lt-session) signed in BEFORE this moment is refused on
-- its next request (lib/auth/session.ts getSession compares the token's iat). Set when the person
-- changes their password; the session they changed it from is re-issued right after, so it stays
-- signed in. Supabase's own signOut({ scope: "others" }) also revokes the other devices' provider
-- refresh tokens — this column makes the cut-off immediate instead of "when the access token
-- expires". Null = never revoked (everyone on deploy).
alter table public.users add column sessions_valid_after timestamptz;
