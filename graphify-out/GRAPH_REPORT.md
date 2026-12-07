# Graph Report - leave-track  (2026-12-07)

## Corpus Check
- 739 files · ~395,368 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .csv 2, .toml 2)

## Summary
- 4207 nodes · 14711 edges · 205 communities (170 shown, 35 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 361 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `39b93981`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Business Requirements Document — LeaveTrack v1.0
- createTestDb
- ADR-LeaveTrack-E001 — Auth & Session Strategy
- Product Requirements Document — LeaveTrack v1.0
- package.json
- Architecture Document — LeaveTrack v1.0
- compilerOptions
- devDependencies
- dependencies
- scripts
- components.json
- Skeleton
- Step 3: Review
- /epav
- Steps
- Review Checklist
- Review Checklist
- Review Checklist
- Review Checklist
- lib/format.ts
- Review Checklist
- Review Checklist
- Review Checklist
- Review Checklist
- Steps
- balance-chart.tsx
- Steps
- Steps
- toAppError
- .prettierrc.json
- pr-verifier.md
- Steps
- Steps
- nexus
- extends
- postcss.config.mjs
- isWeekend
- cn
- leave-calendar/service.ts
- reference-lists.test.ts
- profile/service.ts
- Prove the test can fail (from TASK-010)
- work-requests.test.ts
- leave-calendar/types.ts
- accrual/route.ts
- local-only.mjs
- login/page.tsx
- cookie-io.ts
- data/types.ts
- work-requests/postgres-store.ts
- Database
- implement-api-route.md
- implement-ui-component.md
- write-migration.md
- users/actions.test.ts
- repository-paging.test.ts
- postgres-repository.ts
- db/helpers.ts
- balance-ledger.test.ts
- schedule.ts
- leave-request.ts
- identity-changes/validation.ts
- local-env.mjs
- vercel.json
- Revision v1.1 — EPIC 2 (2026-11-26)
- page.ts
- decide.test.ts
- test
- Retro — TASK-046 MFA and one-time codes (2026-12-01)
- analytics/types.ts
- work-requests/memory-store.ts
- work-requests/actions.ts
- Steps
- login/actions.ts
- ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR
- Supabase MFA: assurance levels and the app session (learned in TASK-046)
- LeaveRepository
- store.test.ts
- env.ts
- analytics/page.tsx
- request-form.tsx
- resetMockDb
- mock/store.ts
- repository.ts
- conflict-exceptions.test.ts
- openapi.ts
- /dev-tasks-planner
- contract.test.ts
- react
- auth.spec.ts
- repositories.ts
- pagination/components.test.ts
- mfa.spec.ts
- profile/actions.ts
- expected
- identity-changes/service.ts
- balance-writers.test.ts
- instrumentation.ts
- leave-calendar/memory-store.ts
- profile/page.tsx
- Project Instructions
- { carla, ben, maya, ana, jordan, priya, sam, lena, diego }
- resolutions/page.tsx
- { Vacation, Sick }
- analytics/service.ts
- TablePagination
- local-scripts.test.ts
- Backlog (deferred, owner = Day 1 team)
- ADR-LeaveTrack-E011 — HR Settings
- resolution-card.tsx
- calendar.test.ts
- ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash)
- resolutions/validation.ts
- Retro — TASK-048 Analytics and balance graphs (2026-12-02)
- signInAs
- LeaveTrack UI glossary
- date-picker.mobile.spec.ts
- vitest
- Postgres guards and backfills (learned in TASK-059)
- notifications/types.ts
- balance.ts
- getSql
- settings/service.ts
- loading-states.mobile.spec.ts
- tokens.test.ts
- AppError
- users.test.ts
- mfa/service.ts
- api.test.ts
- offset.ts
- list-filters.ts
- Retro — TASK-075 CI coverage threshold (Done; signed off 2026-12-04)
- ADR-LeaveTrack-E012 — User Administration
- work-requests.spec.ts
- Retro — TASK-063 HR switch for two-step verification (2026-12-02)
- date-range-field.tsx
- seriousA11yViolations
- roles.ts
- Retro — TASK-050 Search, filtering and keyset pagination (Done; signed off 2026-12-04)
- resolutions/memory-store.ts
- LeaveTrack UI — Design System
- audit/page.tsx
- holidays/service.ts
- Button
- isDeployedEnv
- policies/actions.test.ts
- ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox
- AuditEntryView
- conflicts.ts
- zod
- ADR-LeaveTrack-E017 — Filtering and Keyset Pagination
- AGENTS.md — LeaveTrack
- next
- idle-session.spec.ts
- /scaffold
- Coding Standards — LeaveTrack
- 2026-12-05-task-071-date-range-redesign.md
- ADR-LeaveTrack-E004 — Real Authentication: Supabase Auth with signed sessions
- Retro — TASK-068 date picker, TASK-076 forms before ready (Done; Product Owner sign-off 2026-12-04)
- forms-before-ready.md
- display-conventions.test.ts
- ADR-LeaveTrack-E015 — Analytics and Balance Graphs
- ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts
- ADR-LeaveTrack-E016 — Leave Calendar, Charged Dates and Philippine Time
- Retro — TASK-077 unusual years on the leave request page (awaiting validation)
- photos.test.ts
- ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar
- app/layout.tsx
- Brand
- e2e/helpers.ts
- time.test.ts
- e2e-supabase-harness.test.ts
- ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port
- TASK-073 — remaining tables (apply, 2026-12-05)
- ADR-LeaveTrack-E018 — Numbered Table Pages and Server-side Sorting
- set-task-status.mjs
- reset/route.ts
- charts.test.ts
- work-requests/validation.ts
- theme.ts
- set-task-status.test.ts
- users/memory-store.ts
- coverage-summary.test.ts
- ADR-LeaveTrack-E014 — Two-Step Verification (TOTP) and Emailed Sign-in Codes
- next.config.ts
- coverage-summary.mjs

## God Nodes (most connected - your core abstractions)
1. `AppError` - 179 edges
2. `vitest` - 149 edges
3. `cn()` - 148 edges
4. `next` - 128 edges
5. `getSession` - 111 edges
6. `Button()` - 108 edges
7. `ok()` - 86 edges
8. `lucide-react` - 81 edges
9. `createTestDb()` - 78 edges
10. `resetMockDb()` - 76 edges

## Surprising Connections (you probably didn't know these)
- `Recharts in this app (learned in TASK-048)` --references--> `ChartFrame()`  [INFERRED]
  knowledge/patterns/recharts-in-nextjs.md → components/analytics/chart-parts.tsx
- `Backlog (existing behaviour, not fixed in TASK-050)` --references--> `Badge()`  [INFERRED]
  knowledge/retros/2026-12-03-task-050-filtering.md → components/ui/badge.tsx
- `Measure layout only after it settles (from TASK-055)` --references--> `FormControl()`  [INFERRED]
  knowledge/patterns/implement-and-test.md → components/ui/form.tsx
- `Layout & breakpoints` --references--> `Sheet()`  [INFERRED]
  knowledge/design-system.md → components/ui/sheet.tsx
- `Testing against a real stack` --references--> `isTestEmail()`  [INFERRED]
  knowledge/patterns/supabase-mfa-assurance.md → e2e-supabase/identities.ts

## Import Cycles
- None detected.

## Communities (205 total, 35 thin omitted)

### Community 0 - "Business Requirements Document — LeaveTrack v1.0"
Cohesion: 0.09
Nodes (21): Additional Functional Requirements, Additional Risks, Additional Stakeholder Concerns, Additional Success Criteria, Assumptions, Business Context, Business Requirements Document — LeaveTrack v1.0, Constraints (+13 more)

### Community 1 - "createTestDb"
Cohesion: 0.06
Nodes (59): Test maintenance — weekday-dependent leave dates (2026-12-03), TASK-081 retro — date-dependent tests failed on weekends, createPostgresRepository(), selectRepository(), DayCountRule, SqlClient, toNumber(), createPostgresCancelStore() (+51 more)

### Community 2 - "ADR-LeaveTrack-E001 — Auth & Session Strategy"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E001 — Auth & Session Strategy, Consequences, Context, Decision, Options Considered

### Community 3 - "Product Requirements Document — LeaveTrack v1.0"
Cohesion: 0.17
Nodes (11): Business Rules (EPIC 2), Non-Functional Requirements, Non-Functional Requirements (additions), Out of Scope, Out of Scope (additions), Product Requirements Document — LeaveTrack v1.0, Revision v1.1 — EPIC 2 (2026-11-26), User Roles (+3 more)

### Community 4 - "package.json"
Cohesion: 0.06
Nodes (33): description, engines, node, @commitlint/config-conventional, name, private, version, @axe-core/playwright (+25 more)

### Community 5 - "Architecture Document — LeaveTrack v1.0"
Cohesion: 0.10
Nodes (19): Adr-Leavetrack-E001 — Auth & Session Strategy, ADR-LeaveTrack-E001 — Auth & Session Strategy, Api Design (Selected), API Design (selected), Architecture Document — LeaveTrack v1.0, Architecture Summary, Consequences, Context (+11 more)

### Community 6 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 7 - "devDependencies"
Cohesion: 0.09
Nodes (23): devDependencies, @axe-core/playwright, @commitlint/cli, @commitlint/config-conventional, @electric-sql/pglite, eslint, eslint-config-next, husky (+15 more)

### Community 8 - "dependencies"
Cohesion: 0.08
Nodes (25): dependencies, class-variance-authority, clsx, geist, @hookform/resolvers, lucide-react, next, pino (+17 more)

### Community 9 - "scripts"
Cohesion: 0.07
Nodes (29): scripts, build, db:check:local, db:migrate:local, db:push:hosted, db:reset, db:reset:local, db:seed:auth (+21 more)

### Community 10 - "components.json"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 11 - "Skeleton"
Cohesion: 0.10
Nodes (46): Loading(), Loading(), Loading(), Loading(), Loading(), Loading(), Loading(), Loading() (+38 more)

### Community 12 - "Step 3: Review"
Cohesion: 0.18
Nodes (10): Code Quality, Correctness, Maintainability, Performance, Security, Step 1: Determine scope, Step 2: Discover Repo Context (MANDATORY — do this before reviewing), Step 3: Review (+2 more)

### Community 13 - "/epav"
Cohesion: 0.18
Nodes (10): Abort at any step, Cycle, /epav, Scope discipline, Step 1 — EVALUATE, Step 2 — PLAN, Step 3 — APPLY (only after approval), Step 4 — VALIDATE (+2 more)

### Community 14 - "Steps"
Cohesion: 0.18
Nodes (10): 1 — Knowledge graph blast radius check, 2 — Check against acceptance criteria, 3 — Classify all issues found, 4 — Fix all BLOCKERs and FIX NOWs before continuing, 5 — If a pattern was discovered, contribute it back, 6 — Mark the dev task Done, 7 — When clean, Prerequisite (+2 more)

### Community 15 - "Review Checklist"
Cohesion: 0.22
Nodes (8): Migrations, Performance, Queries, Required Output Format (follow this every run), Review Checklist, Schema Design, Step 1: Discover Repo Database Context (MANDATORY — do this before anything else), Transactions

### Community 16 - "Review Checklist"
Cohesion: 0.22
Nodes (8): CI/CD Pipeline, Container & Infrastructure, Deployment Safety, Environment Parity, Required Output Format (follow this every run), Review Checklist, Secrets & Configuration, Step 1: Discover Repo Deployment Context (MANDATORY — do this before anything else)

### Community 17 - "Review Checklist"
Cohesion: 0.22
Nodes (8): Alerting, Error Tracking, Logging, Metrics, Required Output Format (follow this every run), Review Checklist, Step 1: Discover Repo Observability Context (MANDATORY — do this before anything else), Tracing

### Community 18 - "Review Checklist"
Cohesion: 0.22
Nodes (8): Application Code, Caching, Database & I/O, Frontend / API (if applicable), Infrastructure, Required Output Format (follow this every run), Review Checklist, Step 1: Discover Repo Performance Context (MANDATORY — do this before anything else)

### Community 19 - "lib/format.ts"
Cohesion: 0.06
Nodes (78): Security rules, ApprovalQueue(), ApprovalQueueProps, BalanceHint(), ActionBadge(), AuditTable(), COLUMNS, ACTION_LABEL (+70 more)

### Community 20 - "Review Checklist"
Cohesion: 0.22
Nodes (8): Migrations, Performance, Queries, Required Output Format (follow this every run), Review Checklist, Schema Design, Step 1: Discover Repo Database Context (MANDATORY — do this before anything else), Transactions

### Community 21 - "Review Checklist"
Cohesion: 0.22
Nodes (8): CI/CD Pipeline, Container & Infrastructure, Deployment Safety, Environment Parity, Required Output Format (follow this every run), Review Checklist, Secrets & Configuration, Step 1: Discover Repo Deployment Context (MANDATORY — do this before anything else)

### Community 22 - "Review Checklist"
Cohesion: 0.22
Nodes (8): Alerting, Error Tracking, Logging, Metrics, Required Output Format (follow this every run), Review Checklist, Step 1: Discover Repo Observability Context (MANDATORY — do this before anything else), Tracing

### Community 23 - "Review Checklist"
Cohesion: 0.22
Nodes (8): API & Network, Application Code, Caching, Database & I/O, Infrastructure, Required Output Format (follow this every run), Review Checklist, Step 1: Discover Repo Performance Context (MANDATORY — do this before anything else)

### Community 24 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Implement exactly what the plan says, 2 — The knowledge graph stays current automatically, 3 — Stay in scope, 4 — When done, /apply, Prerequisite, Steps

### Community 25 - "balance-chart.tsx"
Cohesion: 0.17
Nodes (26): BalanceChart(), Row, shapedDot(), ChartLegend(), AXIS_TICK, ChartFrame(), GRID_STROKE, TooltipCard() (+18 more)

### Community 26 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Orient with your knowledge graph (if one exists), 2 — Load context in priority order, 3 — Output this summary, nothing else, 4 — Stop, Arguments, /evaluate, Steps

### Community 27 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Blast radius check, 2 — Write the implementation blueprint, 3 — State constraints, 4 — Stop and wait, /plan, Prerequisite, Steps

### Community 28 - "toAppError"
Cohesion: 0.09
Nodes (36): POST, decideLeaveRequestAction(), markNotificationsReadAction(), cancelLeaveRequestAction(), submitLeaveRequestAction(), updateSettingAction(), API additions (planned), isAppError() (+28 more)

### Community 29 - ".prettierrc.json"
Cohesion: 0.25
Nodes (7): plugins, printWidth, semi, singleQuote, tailwindFunctions, tailwindStylesheet, trailingComma

### Community 30 - "pr-verifier.md"
Cohesion: 0.29
Nodes (6): Ground rule: verify, don't trust, Step 1: Understand what this commit is supposed to do — and against what, Step 2: Read every changed file's actual diff, Step 3: Build and test for real, in an isolated worktree, Step 4: Adversarial pass on the highest-risk claims, Step 5: Report

### Community 31 - "Steps"
Cohesion: 0.33
Nodes (5): 1 — Scope the review, 2 — Delegate to the code-reviewer agent, 3 — Output, Steps, When to use

### Community 32 - "Steps"
Cohesion: 0.33
Nodes (5): 1 — Resolve the target, 2 — Delegate to the pr-verifier agent, 3 — Output, Steps, When to use

### Community 33 - "nexus"
Cohesion: 0.50
Nodes (3): uvx, nexus, nexus-mcp

### Community 36 - "isWeekend"
Cohesion: 0.26
Nodes (11): businessDates(), businessDays(), isWeekend(), utc(), ChargeableLeave, HolidayHistory, leaveChargedDates(), leaveChargesDate() (+3 more)

### Community 37 - "cn"
Cohesion: 0.05
Nodes (72): AppError(), ForbiddenPage(), metadata, NotFound(), setThemeAction(), AppShell(), AppShellProps, MobileNav() (+64 more)

### Community 38 - "leave-calendar/service.ts"
Cohesion: 0.13
Nodes (29): addMonths(), DATE_RE, daysInMonth(), isoOf(), longDateLabel(), mondayIndex(), MONTH_NAMES, MONTH_RE (+21 more)

### Community 39 - "reference-lists.test.ts"
Cohesion: 0.07
Nodes (30): displayName(), byId(), changeUser(), dbError(), find(), memoryIdentityChangeStore, move(), nameOf() (+22 more)

### Community 40 - "profile/service.ts"
Cohesion: 0.14
Nodes (15): digest(), MAX_FAILURES_PER_EMAIL, MAX_FAILURES_PER_IP, recordSignInSuccess(), SIGN_IN_WINDOW_SECONDS, THROTTLED_MESSAGE, UNAVAILABLE_MESSAGE, getProfileStore() (+7 more)

### Community 41 - "Prove the test can fail (from TASK-010)"
Cohesion: 0.07
Nodes (26): "Authorize before any database access" — prove it with a repository spy (from TASK-015), Browser e2e recipe (from TASK-016), Changing tooling versions: diff the resolved config, measure before thresholding (from TASK-021), Check auth changes with a REAL sign-in, and suspect a stale `next dev` (found in TASK-043), Cross-cutting invariants: matrix + writer registry (from TASK-018), Defense in depth for "exactly once" writes (from TASK-014), e2e: switching users must unload the old pages first (found in TASK-061), Fail-closed configuration: test build time and runtime separately (from TASK-019) (+18 more)

### Community 42 - "work-requests.test.ts"
Cohesion: 0.05
Nodes (78): daysBefore(), todayUtc(), LeaveRequest, toRequestView(), cancelLeaveRequest(), RequestIdSchema, decideLeaveRequest(), RequestIdSchema (+70 more)

### Community 43 - "leave-calendar/types.ts"
Cohesion: 0.17
Nodes (24): CalendarPage(), DESCRIPTION, metadata, CalendarNav(), DayDetail(), dayNote(), LeaveEntry(), DayCell() (+16 more)

### Community 44 - "accrual/route.ts"
Cohesion: 0.12
Nodes (17): Backend standards, GET, handler(), POST, GET, handler, POST, GET (+9 more)

### Community 45 - "local-only.mjs"
Cohesion: 0.19
Nodes (17): postgres, listAllAuthUsers(), main(), planSeed(), pushArgs(), assertLocal(), exitWith(), LocalOnlyError (+9 more)

### Community 46 - "login/page.tsx"
Cohesion: 0.13
Nodes (17): HIGHLIGHTS, LoginPage(), metadata, NOTICES, signedOutNotice(), SignedOutBroadcast(), DEV_LOGIN_HOSTS, DevAccount (+9 more)

### Community 48 - "cookie-io.ts"
Cohesion: 0.07
Nodes (20): GoTrue refuses account changes at aal1 once a factor is verified, CookieIO, CookieJar, CookieToSet, AssuranceLevel, AuthProvider, memoryCookies(), noCookies (+12 more)

### Community 50 - "data/types.ts"
Cohesion: 0.07
Nodes (36): BalanceSummarySchema, ErrorCodeSchema, LeaveRequestViewSchema, ResolutionViewSchema, SessionTimingSchema, TeamRequestViewSchema, SessionTiming, AccrualResult (+28 more)

### Community 52 - "work-requests/postgres-store.ts"
Cohesion: 0.06
Nodes (33): classifyWorkDate(), HOLIDAY, WORK_CLASSIFICATIONS, WorkClassification, writeConflictException(), writeRequestCancelled(), writeRequestSubmitted(), writeResolutionResponse() (+25 more)

### Community 53 - "Database"
Cohesion: 0.06
Nodes (31): Accrual job (TASK-017), API documentation (TASK-057), Approvals (TASK-026), Balance history (TASK-029), Database, Day 1 hand-off notes, Environment, Holiday / rest day work (TASK-038 Phase B) (+23 more)

### Community 57 - "users/actions.test.ts"
Cohesion: 0.12
Nodes (14): createUserAction(), deactivateUserAction(), reactivateUserAction(), run(), updateUserAction(), submit(), reactivate(), actions (+6 more)

### Community 58 - "repository-paging.test.ts"
Cohesion: 0.23
Nodes (14): at(), auditId(), Backend, eventId(), Fetch, load(), memoryBackend(), NewRequest (+6 more)

### Community 59 - "postgres-repository.ts"
Cohesion: 0.05
Nodes (57): AuditRow, auditViewOf(), listWorkRequests(), queueViewer(), workRequestsTable(), HolidayRow, holidayViewOf(), notificationOf() (+49 more)

### Community 60 - "db/helpers.ts"
Cohesion: 0.04
Nodes (46): B30 — PGlite lifecycle and CI memory (2026-11-26), scopePeople(), @electric-sql/pglite, queries, scopeSource, source, before(), track (+38 more)

### Community 62 - "balance-ledger.test.ts"
Cohesion: 0.05
Nodes (60): applyRecoveries(), memoryAccrualStore, currentPeriod(), monthsToAccrue(), nextPeriod(), createPostgresAccrualStore(), MAX_CATCH_UP_MONTHS, runMonthlyAccrual() (+52 more)

### Community 63 - "schedule.ts"
Cohesion: 0.16
Nodes (19): POST, POST, expired, fail(), Failure, policyHistoryAction(), schedulePolicyAction(), withdrawPolicyAction() (+11 more)

### Community 64 - "leave-request.ts"
Cohesion: 0.19
Nodes (13): bothDates(), DecisionInput, DecisionSchema, isDate(), LeaveRequestInput, LeaveRequestSchema, maxLengthMessage(), RejectReasonSchema (+5 more)

### Community 66 - "identity-changes/validation.ts"
Cohesion: 0.29
Nodes (6): DecideIdentityChangeSchema, firstName, lastName, OverrideNameSchema, reason, RequestIdentityChangeSchema

### Community 67 - "local-env.mjs"
Cohesion: 0.12
Nodes (18): @supabase/supabase-js, Email, inviteUser(), main(), MESSAGES, hostOf(), isLocalUrl(), main() (+10 more)

### Community 69 - "Revision v1.1 — EPIC 2 (2026-11-26)"
Cohesion: 0.12
Nodes (15): API Design (selected), Architecture Document — LeaveTrack v1.0, Considered and not adopted, Data Model, Data model additions (planned), Deployment changes, Deployment Topology, EPIC 2 decisions (adopted 2026-11-26) (+7 more)

### Community 70 - "page.ts"
Cohesion: 0.09
Nodes (36): Backlog, Retro — TASK-072 numbered tables (awaiting validation), Validation (2026-12-05, by the implementing session: not independent), compact(), listMine(), listQueue(), Paging, read() (+28 more)

### Community 71 - "decide.test.ts"
Cohesion: 0.18
Nodes (12): ANA, audit(), balance(), BEN, CARLA, decide(), MAYA, R (+4 more)

### Community 72 - "test"
Cohesion: 0.13
Nodes (6): OPERATIONS, expectLockedThenReady(), holdScripts(), test, USERS, context()

### Community 75 - "analytics/types.ts"
Cohesion: 0.11
Nodes (18): memoryAnalyticsStore, year(), AnalyticsStore, ANALYTICS_SCOPES, AnalyticsLeaveType, AnalyticsMember, AnalyticsRaw, AnalyticsScope (+10 more)

### Community 76 - "work-requests/memory-store.ts"
Cohesion: 0.14
Nodes (21): Approver, approverLabel(), canDecide(), hasApprover(), Person, append(), writeConflictExceptionMemory(), writeNotificationToMemory() (+13 more)

### Community 77 - "work-requests/actions.ts"
Cohesion: 0.22
Nodes (20): POST, POST, cancelWorkRequestAction(), decideWorkRequestAction(), processPayrollAction(), recordConflictExceptionAction(), run(), submitWorkRequestAction() (+12 more)

### Community 79 - "Steps"
Cohesion: 0.22
Nodes (8): 0 — Run code review first, 1 — Gather context, 2 — Draft the PR, 3 — Push and open the PR, 4 — Output, /create-pr, Steps, When to use

### Community 80 - "login/actions.ts"
Cohesion: 0.15
Nodes (39): changePasswordAction(), checkAuthenticatorCode(), setPasswordAction(), SetPasswordState, EmailCodeState, emailThrottle(), endSessionAction(), finishFirstFactor() (+31 more)

### Community 81 - "ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR, Consequences, Context, Decision, Implementation note (TASK-026)

### Community 82 - "Supabase MFA: assurance levels and the app session (learned in TASK-046)"
Cohesion: 0.29
Nodes (6): An HR switch must not depend on per-request reads, Emailed codes, Enforce aal2 where the session is READ, not where it is minted, Removing several factors: the one this session used goes LAST, Supabase MFA: assurance levels and the app session (learned in TASK-046), Testing against a real stack

### Community 83 - "LeaveRepository"
Cohesion: 0.08
Nodes (19): LeaveRepository, HolidayView, LeaveRequestView, OrgStats, PolicyCalendar, PolicyVersionView, PolicyView, TeamRequestView (+11 more)

### Community 84 - "store.test.ts"
Cohesion: 0.29
Nodes (9): createMemoryRateLimitStore(), globalForRateLimit, createPostgresRateLimitStore(), BUCKET_SECONDS, bucketStart(), RateLimitStore, RETAIN_SECONDS, windowStart() (+1 more)

### Community 85 - "env.ts"
Cohesion: 0.13
Nodes (16): DEPLOYED_APP_ENVS, DEPLOYED_VERCEL_ENVS, EnvSchema, IdleTimeoutMinutesSchema, isLocalUrl(), LOCAL_HOSTS, LOCAL_ONLY_WHEN_NOT_DEPLOYED, optionalSecret (+8 more)

### Community 88 - "analytics/page.tsx"
Cohesion: 0.27
Nodes (9): AnalyticsPage(), DESCRIPTION, metadata, PersonPicker(), ViewLinks(), getAnalyticsDeps(), createPostgresAnalyticsStore(), AnalyticsDeps (+1 more)

### Community 89 - "request-form.tsx"
Cohesion: 0.15
Nodes (19): EMPTY, localToday(), RequestForm(), RequestFormProps, shiftLocalDate(), FormControl(), FormDescription(), FormField() (+11 more)

### Community 90 - "resetMockDb"
Cohesion: 0.05
Nodes (48): req(), mockRepository, resetMockDb(), calendarDays(), memoryResolutionStore, createPostgresResolutionStore(), earliestRecoveryStart(), memory() (+40 more)

### Community 92 - "mock/store.ts"
Cohesion: 0.04
Nodes (49): Implementation note (TASK-030), Time-shift probe: find tests that depend on today's date (from TASK-027), accrualRuns, auditLog, BALANCE_ROWS, baseline(), holidays, LAST_ACCRUAL_AT (+41 more)

### Community 93 - "repository.ts"
Cohesion: 0.13
Nodes (17): Database, utcDay(), utcMonthBounds(), withinUtcDays(), auditRows(), ratesNow(), resolutionRows(), LeavePolicyVersion (+9 more)

### Community 94 - "conflict-exceptions.test.ts"
Cohesion: 0.06
Nodes (36): Holiday, BY_CONSTRAINT, BY_SQLSTATE, DbError, memoryHolidayStore, createPostgresHolidayStore(), Row, HolidayStore (+28 more)

### Community 95 - "openapi.ts"
Cohesion: 0.07
Nodes (42): ComponentName, COOKIE, JsonSchema, STATUS_TEXT, adminUser, AuditEventSchema, AuditRequestRecordSchema, DecideWarningSchema (+34 more)

### Community 96 - "/dev-tasks-planner"
Cohesion: 0.12
Nodes (16): APPLY — Generate the CSV(s) programmatically, Arguments, /dev-tasks-planner, EVALUATE — Read the source material and the real repo state, Every `Blocked` row cites the exact reason and states the fallback, Every `Done` row states its own Day-1 forward path, Every task cites the project's own established patterns by name, not generic prose, File structure and exact schema (+8 more)

### Community 97 - "contract.test.ts"
Cohesion: 0.11
Nodes (19): AccrualResultSchema, CancelLeaveRequestResultSchema, DecideLeaveRequestResultSchema, EmployeeAuditHistorySchema, ErrorEnvelopeSchema, HealthSchema, MarkReadResultSchema, ProposeResolutionResultSchema (+11 more)

### Community 98 - "react"
Cohesion: 0.08
Nodes (38): decideIdentityChangeAction(), forgotPasswordAction(), ForgotPasswordState, CodeInput(), MfaChallengeForm(), grouped(), TotpSetup(), TotpSetupProps (+30 more)

### Community 99 - "auth.spec.ts"
Cohesion: 0.15
Nodes (19): acceptInvite(), admin, anon, DEV_NOTICE_TEXT, env, noSession, sql, assertTestEmail() (+11 more)

### Community 100 - "repositories.ts"
Cohesion: 0.24
Nodes (14): BalancePage(), metadata, metadata, metadata, NewRequestPage(), metadata, SORT_OPTIONS, metadata (+6 more)

### Community 102 - "pagination/components.test.ts"
Cohesion: 0.14
Nodes (23): ApprovalFilters(), AUDIT_DATE_NOTE, AuditFilters(), capital(), FilterDate(), FilterForm(), FilterSelect(), FilterText() (+15 more)

### Community 103 - "mfa.spec.ts"
Cohesion: 0.11
Nodes (16): RFC-6238, E2E_CRON_SECRET, completeTwoStep(), Env, admin, anon, env, events (+8 more)

### Community 104 - "profile/actions.ts"
Cohesion: 0.08
Nodes (47): Ctx, DELETE, GET, NO_STORE, PUT, requireSession(), AuthenticatedLayout(), cancelIdentityChangeAction() (+39 more)

### Community 105 - "expected"
Cohesion: 0.14
Nodes (11): added(), cents(), expected(), usageOf(), getSession, input, service, appFiles (+3 more)

### Community 106 - "identity-changes/service.ts"
Cohesion: 0.09
Nodes (28): POST, sendEmailConfirmationAction(), ConfirmQuery, GET, getIdentityChangeStore(), createPostgresIdentityChangeStore(), Actor, confirmEmailChangeLink() (+20 more)

### Community 107 - "balance-writers.test.ts"
Cohesion: 0.31
Nodes (8): appFiles, files(), MOCK_FIELD, normalise(), root, Table, writersOf(), writesTable()

### Community 108 - "instrumentation.ts"
Cohesion: 0.38
Nodes (3): register(), assertEnvOrExit(), register()

### Community 109 - "leave-calendar/memory-store.ts"
Cohesion: 0.23
Nodes (11): CalendarHoliday, monthStart(), getCalendarDeps(), memoryCalendarStore, createPostgresCalendarStore(), CalendarDeps, CalendarStore, CALENDAR_ENTRY_LIMIT (+3 more)

### Community 110 - "profile/page.tsx"
Cohesion: 0.18
Nodes (24): DashboardPage(), metadata, StatCard(), EMAIL_NOTICE, metadata, ProfilePage(), BalanceCard(), BalanceCardProps (+16 more)

### Community 111 - "Project Instructions"
Cohesion: 0.22
Nodes (8): Codebase Exploration, Completion Summary, Graphify Integration, Implementation Guidelines, Project Context, Project Instructions, Project-Specific Decisions, Testing and Validation

### Community 113 - "resolutions/page.tsx"
Cohesion: 0.29
Nodes (9): declinedItems(), metadata, QUEUE_SORTS, ResolutionsPage(), SORTS, parseResolutionTab(), RESOLUTION_TABS, ResolutionTab (+1 more)

### Community 115 - "analytics/service.ts"
Cohesion: 0.24
Nodes (12): Backlog, Retro — TASK-049 Leave calendar (2026-12-02), balanceSummary(), days(), loadAnalytics(), MONTH_NAMES, monthKeys(), personSummary() (+4 more)

### Community 116 - "TablePagination"
Cohesion: 0.22
Nodes (23): ApprovalsPage(), HolidaysPage(), metadata, SORT_OPTIONS, NotificationsPage(), PayrollPage(), metadata, PoliciesPage() (+15 more)

### Community 117 - "local-scripts.test.ts"
Cohesion: 0.17
Nodes (11): LOCAL_DEV_PASSWORD, LOCAL_HOSTS, EXCLUDED_SERVICES, statusLines(), run(), SECRET_VALUES, stub, stub (+3 more)

### Community 118 - "Backlog (deferred, owner = Day 1 team)"
Cohesion: 0.29
Nodes (6): Backlog (deferred, owner = Day 1 team), Coverage baseline (TASK-021, 2026-11-26), EPIC 2 planning (2026-11-26), Fixed in VALIDATE, Retro — Day 0 scaffold (2026-11-24), What went well

### Community 119 - "ADR-LeaveTrack-E011 — HR Settings"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E011 — HR Settings, Consequences, Context, Decision

### Community 120 - "resolution-card.tsx"
Cohesion: 0.17
Nodes (35): CancelRequestButton(), MfaSettings(), RemoveButton(), TurnOffButton(), AcceptButton(), ACTIVITY_EVENTS, IdleSessionGuard(), IdleSessionGuardProps (+27 more)

### Community 121 - "calendar.test.ts"
Cohesion: 0.09
Nodes (22): addDays(), LIVE, memory(), NOT_LIVE, postgres(), Scenario, track, lastWeekday() (+14 more)

### Community 122 - "ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash)"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash), Consequences, Context, Decision

### Community 123 - "resolutions/validation.ts"
Cohesion: 0.15
Nodes (11): days, DeclineResolutionSchema, FinalizeResolutionInput, FinalizeResolutionSchema, ProposeResolutionInput, ProposeResolutionSchema, ReproposeResolutionInput, ReproposeResolutionSchema (+3 more)

### Community 125 - "signInAs"
Cohesion: 0.31
Nodes (5): approvedLeave(), weekday(), signInAs(), proposed(), samInDeficit()

### Community 126 - "LeaveTrack UI glossary"
Cohesion: 0.14
Nodes (13): Analytics (TASK-048), Calendar (TASK-049), Date picker and form readiness (TASK-068, TASK-076), Filtering and paging (TASK-050), Identity changes and photos (TASK-045), LeaveTrack UI glossary, Profile (TASK-044), Settings names (TASK-040) (+5 more)

### Community 127 - "date-picker.mobile.spec.ts"
Cohesion: 0.11
Nodes (20): ADR-LeaveTrack-E013 — Identity Changes, Profile Photos and Requester Pages, Consequences, Context, Decision, base, crashed(), day(), dayName() (+12 more)

### Community 128 - "vitest"
Cohesion: 0.04
Nodes (80): proxyCookieIO(), LEGACY_SESSION_COOKIES, SESSION_COOKIE, SESSION_MAX_AGE_SECONDS, sessionCookieOptions(), ChangePasswordResult, EmailChangeConfirmation, EmailLinkType (+72 more)

### Community 129 - "Postgres guards and backfills (learned in TASK-059)"
Cohesion: 0.22
Nodes (8): A BEFORE INSERT trigger sees the proposed row of an upsert, A rule across two tables: lock per owner, then check (TASK-060), JSON parameters and the `postgres` driver (TASK-045), Keyset pagination (TASK-050), Link an append-only table without an UPDATE, Never edit a migration once it may have run anywhere (TASK-040), Postgres guards and backfills (learned in TASK-059), Re-check under a lock: insert first, then lock

### Community 130 - "notifications/types.ts"
Cohesion: 0.06
Nodes (40): ACCRUAL_DUE_BY_DAY, APPROVAL_NUDGE_AFTER_DAYS, memoryNudgeStore, nudgeClock(), NudgeDeps, NudgeResult, NudgeStore, createPostgresNudgeStore() (+32 more)

### Community 131 - "balance.ts"
Cohesion: 0.16
Nodes (12): 1 — Inspect changes, 2 — Stage deliberately, 3 — Write the commit message, 4 — Confirm, /commit, Steps, When to use, availableForRequest() (+4 more)

### Community 132 - "getSql"
Cohesion: 0.15
Nodes (16): PUT, GET, AccrualDeps, Driver, getSql(), globalForDb, wrap(), getSettingsDeps() (+8 more)

### Community 133 - "settings/service.ts"
Cohesion: 0.11
Nodes (23): numbered(), Value, requestPosition(), workRequestsTable(), cursorTs(), numbered(), SqlRow, toCursorTimestamp() (+15 more)

### Community 134 - "loading-states.mobile.spec.ts"
Cohesion: 0.28
Nodes (6): COMMON, openPageSoftly(), PAGES, slowPageData(), VIEWPORTS, watchLayoutShift()

### Community 135 - "tokens.test.ts"
Cohesion: 0.15
Nodes (12): Accessible date calendar (learned in TASK-060), Range selection (TASK-068), Showing more than one month (TASK-071), The month grid and list (learned in TASK-049), block(), contrast(), css, dark (+4 more)

### Community 136 - "AppError"
Cohesion: 0.21
Nodes (23): POST, POST, POST, POST, POST, proposeResolutionAction(), resolutionTransitionAction(), Transition (+15 more)

### Community 137 - "users.test.ts"
Cohesion: 0.08
Nodes (36): User, memoryUserAdminStore, createPostgresUserAdminStore(), EventRow, eventViewOf(), Row, toUser(), Tx (+28 more)

### Community 141 - "mfa/service.ts"
Cohesion: 0.09
Nodes (29): Decision, requiresTotp(), totpSatisfied(), MfaResult, TotpEnrolment, TotpFactor, signInKeys, getMfaAuditStore() (+21 more)

### Community 142 - "api.test.ts"
Cohesion: 0.15
Nodes (11): buildOpenApiDocument(), COMPONENTS, errors(), input(), parameters(), ref(), success(), without() (+3 more)

### Community 143 - "offset.ts"
Cohesion: 0.14
Nodes (20): metadata, SORT_OPTIONS, WORK_SORTS, metadata, RECORD_SORTS, WORK_SORTS, EVENT_SORT_OPTIONS, metadata (+12 more)

### Community 144 - "list-filters.ts"
Cohesion: 0.18
Nodes (18): AUDIT_ACTIONS, AuditEventFilter, ResolutionEventFilter, action, compact(), cursor, date, first() (+10 more)

### Community 145 - "Retro — TASK-075 CI coverage threshold (Done; signed off 2026-12-04)"
Cohesion: 0.50
Nodes (3): Follow-ups (server actions still without tests), Independent review: sent back, then fixed, Retro — TASK-075 CI coverage threshold (Done; signed off 2026-12-04)

### Community 146 - "ADR-LeaveTrack-E012 — User Administration"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E012 — User Administration, Consequences, Context, Decision

### Community 147 - "work-requests.spec.ts"
Cohesion: 0.17
Nodes (7): future(), MONTHS, pickRange(), WEEKDAYS, SAT, SUN, TUE

### Community 149 - "date-range-field.tsx"
Cohesion: 0.11
Nodes (25): DateRangeField(), KEY, Calendar(), Chevron(), Independent review: sent back, then fixed, Retro — TASK-070 navigation without full reloads (awaiting validation), Seen on Saturday 2026-12-05 (not part of these tasks), Short validation, 2026-12-05 (+17 more)

### Community 150 - "seriousA11yViolations"
Cohesion: 0.30
Nodes (9): expectNoHorizontalOverflow(), expectTapTargets(), seriousA11yViolations(), checkPage(), checkPage(), FIXTURES, checkPage(), checkPage() (+1 more)

### Community 151 - "roles.ts"
Cohesion: 0.16
Nodes (18): dynamic, metadata, MfaStepPage(), RESTART, RecoveryGuidance(), canAccess(), isPublicPath(), isRole() (+10 more)

### Community 152 - "Retro — TASK-050 Search, filtering and keyset pagination (Done; signed off 2026-12-04)"
Cohesion: 0.18
Nodes (9): Backlog (existing behaviour, not fixed in TASK-050), Backlog from validation, Follow-ups, Found by validation, Independent review (2026-12-03, pr-verifier on ecc5856): PASS WITH ISSUES, Known limitation: signed-in pages need JavaScript, Retro — TASK-050 Search, filtering and keyset pagination (Done; signed off 2026-12-04), Test-run note: a "4.9 minute" timeout was the Mac sleeping (+1 more)

### Community 153 - "resolutions/memory-store.ts"
Cohesion: 0.08
Nodes (28): applyRecoveries(), writeResolutionProposedMemory(), writeResolutionProposed(), asActor(), clampAmounts(), fromCents(), recoverySchedule(), toCents() (+20 more)

### Community 154 - "LeaveTrack UI — Design System"
Cohesion: 0.12
Nodes (15): Backlog, Color tokens, Components, Core, Dark theme (TASK-047), Iconography, Layout & breakpoints, Leave types (+7 more)

### Community 155 - "audit/page.tsx"
Cohesion: 0.23
Nodes (13): AuditPage(), EVENT_SORTS, HISTORY_SORTS, loadHistory(), metadata, RESOLUTION_SORTS, HISTORY_TABS, HistoryTab (+5 more)

### Community 156 - "holidays/service.ts"
Cohesion: 0.19
Nodes (15): POST, POST, addHolidayAction(), removeHolidayAction(), run(), getHolidayDeps(), addHoliday(), HolidayDeps (+7 more)

### Community 157 - "Button"
Cohesion: 0.10
Nodes (81): overrideNameAction(), LoginState, DecisionDialog(), confirm(), handleOpenChange(), DecisionDialogProps, EmailCodeForm(), ForgotPasswordForm() (+73 more)

### Community 159 - "isDeployedEnv"
Cohesion: 0.19
Nodes (10): ASSETS, dynamic, GET, dynamic, GET, dynamic, GET, fail() (+2 more)

### Community 160 - "policies/actions.test.ts"
Cohesion: 0.10
Nodes (15): assertNotAccrued(), dbError(), memoryPolicyStore, PolicyStore, RecoveryAboveRate, ScheduleOutcome, WithdrawOutcome, actions (+7 more)

### Community 161 - "ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox"
Cohesion: 0.25
Nodes (5): ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox, Consequences, Context, Decision, Implementation note (TASK-037) — in-app nudges; email split out to TASK-058

### Community 162 - "AuditEntryView"
Cohesion: 0.15
Nodes (8): ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions, Consequences, Context, Decision, Implementation note (TASK-029), AuditEntryView, AuditFilter, RecoveryScheduleRow

### Community 164 - "conflicts.ts"
Cohesion: 0.22
Nodes (15): hasKeepBothException(), isLive(), memoryChargingLeave(), memoryCoveringLeave(), memoryLeaveCharges(), memoryWorkConflictFor(), active(), auditViewOf() (+7 more)

### Community 165 - "zod"
Cohesion: 0.13
Nodes (12): HOLIDAY_KINDS, ROLES, AddHolidaySchema, RemoveHolidaySchema, POLICY_MAX_MONTHS_AHEAD, SchedulePolicyInput, SchedulePolicySchema, WithdrawPolicySchema (+4 more)

### Community 166 - "ADR-LeaveTrack-E017 — Filtering and Keyset Pagination"
Cohesion: 0.25
Nodes (7): ADR-LeaveTrack-E017 — Filtering and Keyset Pagination, Context, Decision, Indexes (approved after measurement), Limitations, Real-driver precision check, What paging does and does not guarantee

### Community 167 - "AGENTS.md — LeaveTrack"
Cohesion: 0.22
Nodes (8): AGENTS.md — LeaveTrack, Frontend standards, Git conventions, Project, Quality gates (must pass before merge), Stack, Task tracking, Where things go

### Community 168 - "next"
Cohesion: 0.09
Nodes (53): GET, dynamic, GET, GET, POST, GET, POST, POST (+45 more)

### Community 169 - "idle-session.spec.ts"
Cohesion: 0.38
Nodes (4): dialog(), expectDialogFits(), guardReady(), openSignedIn()

### Community 171 - "/scaffold"
Cohesion: 0.25
Nodes (7): APPLY — Generate the Complete Boilerplate, Ecosystem reference, EVALUATE — Understand the Architecture and Design, PLAN — Boilerplate + UI Shell + Project Rules, Prerequisites, /scaffold, VALIDATE — Validate Infrastructure + Design Fidelity

### Community 173 - "Coding Standards — LeaveTrack"
Cohesion: 0.18
Nodes (10): API route handlers, Coding Standards — LeaveTrack, Dependencies, Hard-won rules (from Day 0 VALIDATE), Logging, Next.js 16, Testing, TypeScript (+2 more)

### Community 175 - "ADR-LeaveTrack-E004 — Real Authentication: Supabase Auth with signed sessions"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E004 — Real Authentication: Supabase Auth with signed sessions, Consequences, Context, Decision, Options considered

### Community 176 - "Retro — TASK-068 date picker, TASK-076 forms before ready (Done; Product Owner sign-off 2026-12-04)"
Cohesion: 0.50
Nodes (3): Follow-up review (PASS WITH ISSUES), both findings fixed afterwards, Independent review (pr-verifier): PASS WITH ISSUES, findings 1–6 fixed afterwards, Retro — TASK-068 date picker, TASK-076 forms before ready (Done; Product Owner sign-off 2026-12-04)

### Community 178 - "display-conventions.test.ts"
Cohesion: 0.33
Nodes (4): allowedToFormat, files(), root, source

### Community 179 - "ADR-LeaveTrack-E015 — Analytics and Balance Graphs"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E015 — Analytics and Balance Graphs, Consequences, Context, Decision

### Community 181 - "ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts, Consequences, Context, Decision

### Community 182 - "ADR-LeaveTrack-E016 — Leave Calendar, Charged Dates and Philippine Time"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E016 — Leave Calendar, Charged Dates and Philippine Time, Consequences, Context, Performance (measured, not assumed)

### Community 183 - "Retro — TASK-077 unusual years on the leave request page (awaiting validation)"
Cohesion: 0.50
Nodes (3): Backlog (older than this task), Independent review: sent back, then fixed, Retro — TASK-077 unusual years on the leave request page (awaiting validation)

### Community 184 - "photos.test.ts"
Cohesion: 0.15
Nodes (13): REQUESTER_HREFS, ANA, Backend, EXE, GIF, HR, JPEG, memory() (+5 more)

### Community 185 - "ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar, Consequences, Context, Decision

### Community 186 - "app/layout.tsx"
Cohesion: 0.23
Nodes (7): metadata, RootLayout(), viewport, Toaster(), htmlClassFor(), parseTheme(), geist

### Community 187 - "Brand"
Cohesion: 0.25
Nodes (8): dynamic, metadata, SetPasswordPage(), dynamic, ForgotPasswordPage(), metadata, Brand(), NO_PROVIDER_SESSION

### Community 188 - "e2e/helpers.ts"
Cohesion: 0.17
Nodes (18): FOUR, leaveOn(), weekday(), Who, create(), weekday(), manyRequests(), daysFromToday() (+10 more)

### Community 189 - "time.test.ts"
Cohesion: 0.32
Nodes (12): Decision, APP_TIME_ZONE, APP_TIME_ZONE_LABEL, formatPhtDate(), formatPhtDateTime(), instantMs(), phtDateFmt, phtDateOf() (+4 more)

### Community 190 - "e2e-supabase-harness.test.ts"
Cohesion: 0.14
Nodes (13): accessTokenFromCookies(), TEST_EMAIL_DOMAIN, testEmail(), assertPortFree(), probePort(), local, @supabase/ssr, harnessDir (+5 more)

### Community 191 - "ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port, Consequences, Context, Decision, Options considered

### Community 193 - "ADR-LeaveTrack-E018 — Numbered Table Pages and Server-side Sorting"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E018 — Numbered Table Pages and Server-side Sorting, Benchmark (AC5), Decision, Limits: an anchor is not a snapshot, TASK-073 (signed off by the Product Owner 2026-12-05; no independent validation)

### Community 194 - "set-task-status.mjs"
Cohesion: 0.20
Nodes (6): RFC-4180, matches, previous, STATUSES, [taskId, status, csvArg], temp

### Community 195 - "reset/route.ts"
Cohesion: 0.22
Nodes (9): notFound(), POST(), tokenMatches(), ADR-LeaveTrack-E002 — Monthly Accrual: Idempotency, Catch-up, and Triggering, Consequences, Context, Decision, Options considered (+1 more)

### Community 196 - "charts.test.ts"
Cohesion: 0.18
Nodes (7): Recharts in this app (learned in TASK-048), ANA, JORDAN, load(), raw, SICK, VAC

### Community 197 - "work-requests/validation.ts"
Cohesion: 0.22
Nodes (8): CONFLICT_DISPOSITIONS, WORK_COMPENSATIONS, DecideWorkRequestSchema, ProcessPayrollSchema, RecordConflictExceptionSchema, SubmitWorkRequestInput, SubmitWorkRequestSchema, WORK_REQUEST_MAX_DAYS_BACK

### Community 198 - "theme.ts"
Cohesion: 0.39
Nodes (6): Theme, THEME_COOKIE, THEME_COOKIE_MAX_AGE, THEMES, ThemeSchema, jar

### Community 199 - "set-task-status.test.ts"
Cohesion: 0.29
Nodes (3): dir, root, script

### Community 200 - "users/memory-store.ts"
Cohesion: 0.67
Nodes (5): byId(), change(), dbError(), event(), guard()

### Community 202 - "ADR-LeaveTrack-E014 — Two-Step Verification (TOTP) and Emailed Sign-in Codes"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E014 — Two-Step Verification (TOTP) and Emailed Sign-in Codes, Amendment — HR's master switch (TASK-063, 2026-12-02), Consequences, Context

### Community 203 - "next.config.ts"
Cohesion: 0.50
Nodes (3): csp, nextConfig, securityHeaders

## Knowledge Gaps
- **1231 isolated node(s):** `@commitlint/config-conventional`, `uvx`, `nexus-mcp`, `semi`, `singleQuote` (+1226 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1576 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **35 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `createTestDb`, `balance.ts`, `package.json`, `settings/service.ts`, `getSql`, `tokens.test.ts`, `users.test.ts`, `api.test.ts`, `list-filters.ts`, `lib/format.ts`, `date-range-field.tsx`, `roles.ts`, `resolutions/memory-store.ts`, `toAppError`, `holidays/service.ts`, `isDeployedEnv`, `policies/actions.test.ts`, `isWeekend`, `leave-calendar/service.ts`, `reference-lists.test.ts`, `next`, `work-requests.test.ts`, `leave-calendar/types.ts`, `accrual/route.ts`, `local-only.mjs`, `login/page.tsx`, `cookie-io.ts`, `data/types.ts`, `display-conventions.test.ts`, `work-requests/postgres-store.ts`, `photos.test.ts`, `users/actions.test.ts`, `repository-paging.test.ts`, `db/helpers.ts`, `time.test.ts`, `balance-ledger.test.ts`, `e2e-supabase-harness.test.ts`, `leave-request.ts`, `schedule.ts`, `local-env.mjs`, `charts.test.ts`, `page.ts`, `decide.test.ts`, `set-task-status.test.ts`, `coverage-summary.test.ts`, `theme.ts`, `analytics/types.ts`, `store.test.ts`, `env.ts`, `request-form.tsx`, `resetMockDb`, `mock/store.ts`, `repository.ts`, `conflict-exceptions.test.ts`, `contract.test.ts`, `react`, `pagination/components.test.ts`, `expected`, `balance-writers.test.ts`, `instrumentation.ts`, `TablePagination`, `local-scripts.test.ts`, `resolution-card.tsx`, `calendar.test.ts`?**
  _High betweenness centrality (0.117) - this node is a cross-community bridge._
- **Why does `next` connect `next` to `vitest`, `getSql`, `package.json`, `AppError`, `Skeleton`, `api.test.ts`, `offset.ts`, `lib/format.ts`, `roles.ts`, `audit/page.tsx`, `toAppError`, `holidays/service.ts`, `Button`, `isDeployedEnv`, `cn`, `leave-calendar/types.ts`, `accrual/route.ts`, `login/page.tsx`, `cookie-io.ts`, `app/layout.tsx`, `Brand`, `db/helpers.ts`, `schedule.ts`, `reset/route.ts`, `theme.ts`, `next.config.ts`, `work-requests/actions.ts`, `login/actions.ts`, `analytics/page.tsx`, `resetMockDb`, `mock/store.ts`, `contract.test.ts`, `repositories.ts`, `pagination/components.test.ts`, `profile/actions.ts`, `identity-changes/service.ts`, `profile/page.tsx`, `resolutions/page.tsx`, `TablePagination`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._
- **Why does `cn()` connect `cn` to `react`, `leave-calendar/types.ts`, `Skeleton`, `Brand`, `profile/page.tsx`, `Coding Standards — LeaveTrack`, `resolutions/page.tsx`, `lib/format.ts`, `date-range-field.tsx`, `analytics/page.tsx`, `request-form.tsx`, `audit/page.tsx`, `resolution-card.tsx`, `Button`?**
  _High betweenness centrality (0.035) - this node is a cross-community bridge._
- **What connects `@commitlint/config-conventional`, `uvx`, `nexus-mcp` to the rest of the system?**
  _1231 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Business Requirements Document — LeaveTrack v1.0` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._
- **Should `createTestDb` be split into smaller, more focused modules?**
  _Cohesion score 0.06306306306306306 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.058823529411764705 - nodes in this community are weakly interconnected._