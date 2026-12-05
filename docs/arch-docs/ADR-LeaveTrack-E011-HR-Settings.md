# ADR-LeaveTrack-E011 — HR Settings

**Status:** Accepted (TASK-040, 2026-12-01) · **Stories:** US-18 · Builds on ADR-E006
(resolutions), E009 (CTO setting), TASK-025 (session policy), TASK-027 (request integrity)

## Context

HR needs to change operational settings without a deployment: the days to respond to a
negative-balance proposal, the inactivity limit, the longest leave request, and — from TASK-038 —
the hours of work per CTO day (decision D-1). US-18 requires each change to be validated,
audited, and to apply only to new proposals, sessions and requests.

## Decision

- **One store, five keys** (the fifth, `two_step_available`, is TASK-063's on/off switch stored as
  0/1 — ADR-E014). `app_settings` holds `resolution_response_days` (1–14),
  `session_idle_timeout_minutes` (5–480), `max_request_days` (1–365) and `cto_hours_per_day`
  (1–24, HR-confirmed). Each has a database range check, the service validates first (AC1), and
  HR-set keys must record `updated_by`. A missing key means today's default (3 days, the env
  idle timeout, 90 days; no CTO default), so deploying changes nothing.
- **Audited by the database (AC2).** An `AFTER INSERT / UPDATE / DELETE` trigger on
  `app_settings` writes `app_setting_changes` (key, old, new, who, when, and a `seq` for strict
  order). The history is append-only. Because it is a trigger, a change made in SQL is audited
  too. It shows on the Settings page and as "Settings changes" on /audit.
- **"New things only":**
  - _Proposals_ already store `respond_by`, so a changed response window never moves an open
    deadline (AC3).
  - _Sessions_ copy the idle timeout into the signed session token at sign-in (`idl`, bounded
    300–28,800 s when read). The server check, the proxy's renewal and the client warning use it,
    falling back to the env default for older tokens. There is no per-request database read.
    Chosen over "apply to everyone immediately", which would need a database read (and cache) on
    every request.
  - _Requests_: the table-wide 90-day CHECK becomes an insert-time trigger reading
    `max_request_days` (same constraint name, `leave_requests_max_length`), so existing longer
    requests stay valid. The stored day count may now reach 365.
- **The 8-hour absolute session limit stays fixed** — it is not a setting.

## Consequences

- Positive: HR changes behaviour without deploys; every change is attributable and permanent;
  nothing in flight changes underneath anyone.
- Negative / accepted: lowering the idle timeout doesn't shorten sessions already signed in (they
  end within 8 hours at most). The login page's "signed out after N minutes" notice shows the
  current setting, which can differ from the limit an older session had.
