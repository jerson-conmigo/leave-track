# Graph Report - leave-track  (2026-12-07)

## Corpus Check
- 741 files · ~396,001 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .csv 2, .toml 2)

## Summary
- 4214 nodes · 14722 edges · 200 communities (164 shown, 36 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 366 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7c57e89c`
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
- lucide-react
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
- day-kind.ts
- cn
- leave-calendar/service.ts
- identity-changes/postgres-store.ts
- profile/service.ts
- Prove the test can fail (from TASK-010)
- mockDb
- leave-calendar/components.test.ts
- notifications/index.ts
- local-scripts.test.ts
- profile.test.ts
- provider.ts
- openapi.test.ts
- mock/store.ts
- Database
- implement-api-route.md
- implement-ui-component.md
- write-migration.md
- AppError
- repository-paging.test.ts
- postgres-repository.ts
- vitest
- balance-ledger.test.ts
- schedule.ts
- leave-request.ts
- identity-changes/memory-store.ts
- invite-user.mjs
- vercel.json
- Revision v1.1 — EPIC 2 (2026-11-26)
- page.ts
- Page
- test
- Retro — TASK-046 MFA and one-time codes (2026-12-01)
- analytics/types.ts
- notifications/memory.ts
- work-requests/actions.ts
- Steps
- login/actions.ts
- ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR
- AuthProvider
- LeaveRepository
- store.test.ts
- env.ts
- analytics/page.tsx
- request-form.tsx
- work-requests.test.ts
- data/types.ts
- work-request-list.tsx
- holidays/actions.test.ts
- openapi.ts
- /dev-tasks-planner
- contract.test.ts
- dev-accounts.ts
- auth.spec.ts
- TablePagination
- users/page.tsx
- @playwright/test
- PageHeader
- expected
- identity-changes/service.ts
- balance-writers.test.ts
- policies/route.test.ts
- leave-calendar/types.ts
- profile/page.tsx
- Project Instructions
- { carla, ben, maya, ana, jordan, priya, sam, lena, diego }
- work-requests/store.ts
- { Vacation, Sick }
- analytics/service.ts
- offset.ts
- ref_node_path
- enlargeText
- ADR-LeaveTrack-E011 — HR Settings
- resolution-card.tsx
- calendar.test.ts
- ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash)
- resolutions/validation.ts
- Retro — TASK-048 Analytics and balance graphs (2026-12-02)
- signInAs
- LeaveTrack UI glossary
- date-picker.mobile.spec.ts
- roles.ts
- Postgres guards and backfills (learned in TASK-059)
- notifications/types.ts
- Steps
- audit/page.tsx
- settings/service.ts
- loading-states.mobile.spec.ts
- tokens.test.ts
- logger.ts
- work-requests/memory-store.ts
- mfa/service.ts
- buildOpenApiDocument
- local-env.mjs
- list-filters.ts
- Retro — TASK-075 CI coverage threshold (Done; signed off 2026-12-04)
- ADR-LeaveTrack-E012 — User Administration
- leave-calendar.spec.ts
- Retro — TASK-063 HR switch for two-step verification (2026-12-02)
- decide.test.ts
- context
- resolutions/page.tsx
- Retro — TASK-050 Search, filtering and keyset pagination (Done; signed off 2026-12-04)
- resolution-visibility.test.ts
- leave-requests/route.test.ts
- WorkRequestStore
- holidays/route.test.ts
- user-table.tsx
- profile/actions.ts
- schedule.test.ts
- ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox
- ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions
- charts.test.ts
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
- TASK-079 retro — order-dependent unit tests
- ADR-LeaveTrack-E015 — Analytics and Balance Graphs
- users/validation.ts
- login-redirect.test.ts
- Retro — TASK-077 unusual years on the leave request page (awaiting validation)
- ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar
- app-shell.tsx
- e2e/helpers.ts
- time.test.ts
- e2e-supabase-harness.test.ts
- ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port
- TASK-073 — remaining tables (apply, 2026-12-05)
- ADR-LeaveTrack-E018 — Numbered Table Pages and Server-side Sorting
- set-task-status.mjs
- ADR-LeaveTrack-E002 — Monthly Accrual: Idempotency, Catch-up, and Triggering
- Recharts in this app (learned in TASK-048)
- work-requests/service.ts
- Button
- users/postgres-store.ts
- next.config.ts
- Retro — TASK-070 navigation without full reloads (awaiting validation)

## God Nodes (most connected - your core abstractions)
1. `AppError` - 179 edges
2. `vitest` - 149 edges
3. `cn()` - 148 edges
4. `next` - 128 edges
5. `getSession` - 111 edges
6. `Button()` - 108 edges
7. `ok()` - 86 edges
8. `lucide-react` - 81 edges
9. `resetMockDb()` - 79 edges
10. `createTestDb()` - 78 edges

## Surprising Connections (you probably didn't know these)
- `Decision` --references--> `POST()`  [INFERRED]
  docs/arch-docs/ADR-LeaveTrack-E002-Accrual-Idempotency.md → app/api/test/reset/route.ts
- `Recharts in this app (learned in TASK-048)` --references--> `ChartFrame()`  [INFERRED]
  knowledge/patterns/recharts-in-nextjs.md → components/analytics/chart-parts.tsx
- `Backlog (existing behaviour, not fixed in TASK-050)` --references--> `Badge()`  [INFERRED]
  knowledge/retros/2026-12-03-task-050-filtering.md → components/ui/badge.tsx
- `Measure layout only after it settles (from TASK-055)` --references--> `FormControl()`  [INFERRED]
  knowledge/patterns/implement-and-test.md → components/ui/form.tsx
- `Testing against a real stack` --references--> `isTestEmail()`  [INFERRED]
  knowledge/patterns/supabase-mfa-assurance.md → e2e-supabase/identities.ts

## Import Cycles
- None detected.

## Communities (200 total, 36 thin omitted)

### Community 0 - "Business Requirements Document — LeaveTrack v1.0"
Cohesion: 0.09
Nodes (21): Additional Functional Requirements, Additional Risks, Additional Stakeholder Concerns, Additional Success Criteria, Assumptions, Business Context, Business Requirements Document — LeaveTrack v1.0, Constraints (+13 more)

### Community 1 - "createTestDb"
Cohesion: 0.10
Nodes (46): createPostgresRepository(), toNumber(), createPostgresHolidayStore(), createPostgresCancelStore(), createPostgresDecideStore(), decideInTransaction(), createPostgresSubmitStore(), createPostgresPolicyStore() (+38 more)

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

### Community 19 - "lucide-react"
Cohesion: 0.06
Nodes (83): removeHolidayAction(), ApprovalQueue(), ApprovalQueueProps, BalanceHint(), ActionBadge(), AuditTable(), COLUMNS, ACTION_LABEL (+75 more)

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
Nodes (36): PUT, decideLeaveRequestAction(), run(), cancelLeaveRequestAction(), submitLeaveRequestAction(), updateSettingAction(), API additions (planned), isAppError() (+28 more)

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

### Community 36 - "day-kind.ts"
Cohesion: 0.17
Nodes (17): businessDates(), businessDays(), isWeekend(), utc(), ChargeableLeave, HolidayHistory, leaveChargedDates(), leaveChargesDate() (+9 more)

### Community 37 - "cn"
Cohesion: 0.11
Nodes (32): setThemeAction(), UserAvatar(), THEME_LABEL, UserMenu(), UserMenuProps, Avatar(), AvatarBadge(), AvatarFallback() (+24 more)

### Community 38 - "leave-calendar/service.ts"
Cohesion: 0.13
Nodes (29): addMonths(), DATE_RE, daysInMonth(), isoOf(), longDateLabel(), mondayIndex(), MONTH_NAMES, monthDates() (+21 more)

### Community 39 - "identity-changes/postgres-store.ts"
Cohesion: 0.10
Nodes (14): EventRow, lockRequest(), Row, toRequest(), toView(), Tx, ViewRow, IdentityChangeStore (+6 more)

### Community 40 - "profile/service.ts"
Cohesion: 0.16
Nodes (12): forgotPasswordAction(), ForgotPasswordState, getProfileStore(), memoryProfileStore, createPostgresProfileStore(), ChangePasswordDeps, WritableJar, WRONG_PASSWORD_MESSAGE (+4 more)

### Community 41 - "Prove the test can fail (from TASK-010)"
Cohesion: 0.07
Nodes (26): "Authorize before any database access" — prove it with a repository spy (from TASK-015), Browser e2e recipe (from TASK-016), Changing tooling versions: diff the resolved config, measure before thresholding (from TASK-021), Check auth changes with a REAL sign-in, and suspect a stale `next dev` (found in TASK-043), Cross-cutting invariants: matrix + writer registry (from TASK-018), Defense in depth for "exactly once" writes (from TASK-014), e2e: switching users must unload the old pages first (found in TASK-061), Fail-closed configuration: test build time and runtime separately (from TASK-019) (+18 more)

### Community 42 - "mockDb"
Cohesion: 0.04
Nodes (92): Test maintenance — weekday-dependent leave dates (2026-12-03), TASK-081 retro — date-dependent tests failed on weekends, daysBefore(), todayUtc(), LEAVE_TYPE_IDS, req(), mockDb, LeaveRequest (+84 more)

### Community 43 - "leave-calendar/components.test.ts"
Cohesion: 0.19
Nodes (20): CalendarPage(), DESCRIPTION, metadata, CalendarNav(), DayDetail(), dayNote(), LeaveEntry(), DayCell() (+12 more)

### Community 44 - "notifications/index.ts"
Cohesion: 0.14
Nodes (21): GET, handler, POST, POST, markNotificationsReadAction(), getMarkReadDeps(), getNudgeDeps(), ACCRUAL_DUE_BY_DAY (+13 more)

### Community 45 - "local-scripts.test.ts"
Cohesion: 0.14
Nodes (25): postgres, listAllAuthUsers(), LOCAL_DEV_PASSWORD, main(), planSeed(), pushArgs(), assertLocal(), exitWith() (+17 more)

### Community 46 - "profile.test.ts"
Cohesion: 0.11
Nodes (19): LEGACY_SESSION_COOKIES, SESSION_COOKIE, sessionCookieOptions(), mockAuthProvider, DEACTIVATED_MESSAGE, NOT_LINKED_MESSAGE, renewSession(), WritableJar (+11 more)

### Community 48 - "provider.ts"
Cohesion: 0.06
Nodes (30): dynamic, metadata, CookieJar, CookieToSet, SESSION_MAX_AGE_SECONDS, AssuranceLevel, ChangePasswordResult, EmailChangeConfirmation (+22 more)

### Community 50 - "openapi.test.ts"
Cohesion: 0.09
Nodes (22): BalanceSummarySchema, ErrorCodeSchema, LeaveRequestViewSchema, ResolutionViewSchema, SessionTimingSchema, TeamQueueSchema, TeamRequestViewSchema, SessionTiming (+14 more)

### Community 52 - "mock/store.ts"
Cohesion: 0.04
Nodes (52): REQUESTER_HREFS, Implementation note (TASK-030), holidays, leaveBalances, atomically(), createMockDb(), globalForMock, openingLedger() (+44 more)

### Community 53 - "Database"
Cohesion: 0.06
Nodes (31): Accrual job (TASK-017), API documentation (TASK-057), Approvals (TASK-026), Balance history (TASK-029), Database, Day 1 hand-off notes, Environment, Holiday / rest day work (TASK-038 Phase B) (+23 more)

### Community 57 - "AppError"
Cohesion: 0.09
Nodes (41): POST, POST, PATCH, GET, POST, createUserAction(), deactivateUserAction(), decideIdentityChangeAction() (+33 more)

### Community 58 - "repository-paging.test.ts"
Cohesion: 0.23
Nodes (14): at(), auditId(), Backend, eventId(), Fetch, load(), memoryBackend(), NewRequest (+6 more)

### Community 59 - "postgres-repository.ts"
Cohesion: 0.05
Nodes (69): Backend standards, availableForRequest(), AuditRow, auditViewOf(), listWorkRequests(), queueViewer(), workRequestsTable(), HolidayRow (+61 more)

### Community 60 - "vitest"
Cohesion: 0.03
Nodes (78): Time-shift probe: find tests that depend on today's date (from TASK-027), B30 — PGlite lifecycle and CI memory (2026-11-26), accrualRuns, auditLog, BALANCE_ROWS, baseline(), LAST_ACCRUAL_AT, leavePolicyVersions (+70 more)

### Community 62 - "balance-ledger.test.ts"
Cohesion: 0.05
Nodes (60): applyRecoveries(), memoryAccrualStore, currentPeriod(), monthsToAccrue(), nextPeriod(), createPostgresAccrualStore(), AccrualDeps, MAX_CATCH_UP_MONTHS (+52 more)

### Community 63 - "schedule.ts"
Cohesion: 0.26
Nodes (14): POST, POST, expired, fail(), Failure, policyHistoryAction(), schedulePolicyAction(), withdrawPolicyAction() (+6 more)

### Community 64 - "leave-request.ts"
Cohesion: 0.19
Nodes (13): bothDates(), DecisionInput, DecisionSchema, isDate(), LeaveRequestInput, LeaveRequestSchema, maxLengthMessage(), RejectReasonSchema (+5 more)

### Community 66 - "identity-changes/memory-store.ts"
Cohesion: 0.13
Nodes (20): numbered(), Value, requestPosition(), workRequestsTable(), displayName(), byId(), changeUser(), dbError() (+12 more)

### Community 67 - "invite-user.mjs"
Cohesion: 0.16
Nodes (13): @supabase/supabase-js, Email, inviteUser(), main(), MESSAGES, hostOf(), isLocalUrl(), Email (+5 more)

### Community 69 - "Revision v1.1 — EPIC 2 (2026-11-26)"
Cohesion: 0.12
Nodes (15): API Design (selected), Architecture Document — LeaveTrack v1.0, Considered and not adopted, Data Model, Data model additions (planned), Deployment changes, Deployment Topology, EPIC 2 decisions (adopted 2026-11-26) (+7 more)

### Community 70 - "page.ts"
Cohesion: 0.10
Nodes (31): Backlog, Retro — TASK-072 numbered tables (awaiting validation), Validation (2026-12-05, by the implementing session: not independent), compact(), listMine(), listQueue(), Paging, read() (+23 more)

### Community 71 - "Page"
Cohesion: 0.18
Nodes (10): AuditEntryView, AuditEventFilter, AuditFilter, MyRequestFilter, QueueFilter, ResolutionEventFilter, Page, PageRequest (+2 more)

### Community 72 - "test"
Cohesion: 0.17
Nodes (4): OPERATIONS, expectLockedThenReady(), holdScripts(), test

### Community 75 - "analytics/types.ts"
Cohesion: 0.14
Nodes (13): memoryAnalyticsStore, year(), AnalyticsStore, ANALYTICS_SCOPES, AnalyticsLeaveType, AnalyticsMember, AnalyticsRaw, AnalyticsScope (+5 more)

### Community 76 - "notifications/memory.ts"
Cohesion: 0.20
Nodes (18): Approver, approverLabel(), canDecide(), hasApprover(), Person, append(), writeConflictExceptionMemory(), writeNotificationToMemory() (+10 more)

### Community 77 - "work-requests/actions.ts"
Cohesion: 0.20
Nodes (21): POST, POST, GET, POST, POST, POST, cancelWorkRequestAction(), decideWorkRequestAction() (+13 more)

### Community 79 - "Steps"
Cohesion: 0.22
Nodes (8): 0 — Run code review first, 1 — Gather context, 2 — Draft the PR, 3 — Push and open the PR, 4 — Output, /create-pr, Steps, When to use

### Community 80 - "login/actions.ts"
Cohesion: 0.09
Nodes (64): Security rules, changePasswordAction(), checkAuthenticatorCode(), setPasswordAction(), SetPasswordState, SetPasswordPage(), EmailCodeState, emailThrottle() (+56 more)

### Community 81 - "ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR, Consequences, Context, Decision, Implementation note (TASK-026)

### Community 82 - "AuthProvider"
Cohesion: 0.08
Nodes (15): ADR-LeaveTrack-E014 — Two-Step Verification (TOTP) and Emailed Sign-in Codes, Amendment — HR's master switch (TASK-063, 2026-12-02), Consequences, Context, Decision, An HR switch must not depend on per-request reads, Emailed codes, Enforce aal2 where the session is READ, not where it is minted (+7 more)

### Community 83 - "LeaveRepository"
Cohesion: 0.11
Nodes (9): LeaveRepository, HolidayView, PolicyVersionView, SortOf, TablePage, TableRequest, ResolutionGroup, PayrollRecordView (+1 more)

### Community 84 - "store.test.ts"
Cohesion: 0.23
Nodes (11): createMemoryRateLimitStore(), globalForRateLimit, memoryRateLimitStore, createPostgresRateLimitStore(), BUCKET_SECONDS, bucketStart(), RateLimitStore, RETAIN_SECONDS (+3 more)

### Community 85 - "env.ts"
Cohesion: 0.09
Nodes (22): notFound(), POST(), tokenMatches(), register(), DEPLOYED_APP_ENVS, DEPLOYED_VERCEL_ENVS, EnvSchema, IdleTimeoutMinutesSchema (+14 more)

### Community 88 - "analytics/page.tsx"
Cohesion: 0.27
Nodes (9): AnalyticsPage(), DESCRIPTION, metadata, PersonPicker(), ViewLinks(), getAnalyticsDeps(), createPostgresAnalyticsStore(), AnalyticsDeps (+1 more)

### Community 89 - "request-form.tsx"
Cohesion: 0.08
Nodes (36): DateRangeField(), KEY, EMPTY, localToday(), RequestForm(), RequestFormProps, shiftLocalDate(), Calendar() (+28 more)

### Community 90 - "work-requests.test.ts"
Cohesion: 0.07
Nodes (34): Holiday, BY_CONSTRAINT, BY_SQLSTATE, DbError, memoryHolidayStore, Row, addHoliday(), HolidayDeps (+26 more)

### Community 92 - "data/types.ts"
Cohesion: 0.05
Nodes (50): Database, buildBalanceSummaries(), PendingRange, utcDay(), utcMonthBounds(), withinUtcDays(), active(), auditRows() (+42 more)

### Community 93 - "work-request-list.tsx"
Cohesion: 0.12
Nodes (29): workRequestHistoryAction(), NotificationBell(), NotificationList(), Props, ConflictSection(), DecisionDialog(), confirm(), EVENT_LABEL (+21 more)

### Community 94 - "holidays/actions.test.ts"
Cohesion: 0.24
Nodes (9): actions, add(), DAY, futureHoliday(), HR, live(), named(), revalidatePath (+1 more)

### Community 95 - "openapi.ts"
Cohesion: 0.07
Nodes (43): ComponentName, COOKIE, JsonSchema, STATUS_TEXT, adminUser, AuditEventSchema, AuditRequestRecordSchema, DecideWarningSchema (+35 more)

### Community 96 - "/dev-tasks-planner"
Cohesion: 0.12
Nodes (16): APPLY — Generate the CSV(s) programmatically, Arguments, /dev-tasks-planner, EVALUATE — Read the source material and the real repo state, Every `Blocked` row cites the exact reason and states the fallback, Every `Done` row states its own Day-1 forward path, Every task cites the project's own established patterns by name, not generic prose, File structure and exact schema (+8 more)

### Community 97 - "contract.test.ts"
Cohesion: 0.10
Nodes (20): AccrualResultSchema, CancelLeaveRequestResultSchema, DecideLeaveRequestResultSchema, EmployeeAuditHistorySchema, ErrorEnvelopeSchema, HealthSchema, MarkReadResultSchema, MyLeaveContextSchema (+12 more)

### Community 98 - "dev-accounts.ts"
Cohesion: 0.24
Nodes (10): DEV_LOGIN_HOSTS, DevAccount, devLoginAccountsEnabled(), isDevLoginHost(), LOCAL_DEV_PASSWORD, RawEnv, ROLE_ORDER, toDevAccounts() (+2 more)

### Community 99 - "auth.spec.ts"
Cohesion: 0.08
Nodes (33): RFC-6238, acceptInvite(), admin, anon, completeTwoStep(), DEV_NOTICE_TEXT, env, noSession (+25 more)

### Community 100 - "TablePagination"
Cohesion: 0.21
Nodes (21): ApprovalsPage(), loadHistory(), HolidaysPage(), metadata, SORT_OPTIONS, PayrollPage(), metadata, PoliciesPage() (+13 more)

### Community 102 - "users/page.tsx"
Cohesion: 0.12
Nodes (26): EVENT_SORT_OPTIONS, metadata, SORT_OPTIONS, ApprovalFilters(), AUDIT_DATE_NOTE, AuditFilters(), capital(), FilterDate() (+18 more)

### Community 103 - "@playwright/test"
Cohesion: 0.24
Nodes (3): E2E_CRON_SECRET, mobile, @playwright/test

### Community 104 - "PageHeader"
Cohesion: 0.23
Nodes (15): metadata, NotificationsPage(), metadata, NewRequestPage(), metadata, MyRequestsPage(), SORT_OPTIONS, metadata (+7 more)

### Community 105 - "expected"
Cohesion: 0.14
Nodes (11): added(), cents(), expected(), usageOf(), getSession, input, service, appFiles (+3 more)

### Community 106 - "identity-changes/service.ts"
Cohesion: 0.09
Nodes (38): POST, GET, POST, GET, NO_STORE, POST, PATCH, ConfirmQuery (+30 more)

### Community 107 - "balance-writers.test.ts"
Cohesion: 0.31
Nodes (8): appFiles, files(), MOCK_FIELD, normalise(), root, Table, writersOf(), writesTable()

### Community 108 - "policies/route.test.ts"
Cohesion: 0.29
Nodes (5): ctx, getSession, HR, schedulePolicy, withdrawPolicy

### Community 109 - "leave-calendar/types.ts"
Cohesion: 0.20
Nodes (15): CalendarHoliday, MONTH_RE, monthStart(), getCalendarDeps(), memoryCalendarStore, createPostgresCalendarStore(), CalendarDeps, CalendarStore (+7 more)

### Community 110 - "profile/page.tsx"
Cohesion: 0.15
Nodes (27): BalancePage(), metadata, DashboardPage(), metadata, StatCard(), EMAIL_NOTICE, metadata, ProfilePage() (+19 more)

### Community 111 - "Project Instructions"
Cohesion: 0.22
Nodes (8): Codebase Exploration, Completion Summary, Graphify Integration, Implementation Guidelines, Project Context, Project Instructions, Project-Specific Decisions, Testing and Validation

### Community 113 - "work-requests/store.ts"
Cohesion: 0.15
Nodes (12): classifyWorkDate(), HOLIDAY, WORK_CLASSIFICATIONS, WorkClassification, HolidayKind, CancelOutcome, ChargingLeave, DecideOutcome (+4 more)

### Community 115 - "analytics/service.ts"
Cohesion: 0.10
Nodes (22): ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts, Consequences, Context, Decision, ADR-LeaveTrack-E016 — Leave Calendar, Charged Dates and Philippine Time, Consequences, Context, Performance (measured, not assumed) (+14 more)

### Community 116 - "offset.ts"
Cohesion: 0.14
Nodes (20): metadata, SORT_OPTIONS, WORK_SORTS, metadata, RECORD_SORTS, WORK_SORTS, PageSize(), Change (+12 more)

### Community 117 - "ref_node_path"
Cohesion: 0.05
Nodes (25): METRICS, rows, queries, scopeSource, source, dir, script, files() (+17 more)

### Community 118 - "enlargeText"
Cohesion: 0.17
Nodes (7): enlargeText(), Backlog (deferred, owner = Day 1 team), Coverage baseline (TASK-021, 2026-11-26), EPIC 2 planning (2026-11-26), Fixed in VALIDATE, Retro — Day 0 scaffold (2026-11-24), What went well

### Community 119 - "ADR-LeaveTrack-E011 — HR Settings"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E011 — HR Settings, Consequences, Context, Decision

### Community 120 - "resolution-card.tsx"
Cohesion: 0.14
Nodes (42): confirmAuthenticatorAction(), mfaDeps(), removeAuthenticatorAction(), turnOffTwoStepAction(), CancelRequestButton(), MfaSettings(), RemoveButton(), TurnOffButton() (+34 more)

### Community 121 - "calendar.test.ts"
Cohesion: 0.09
Nodes (22): addDays(), LIVE, memory(), NOT_LIVE, postgres(), Scenario, track, lastWeekday() (+14 more)

### Community 122 - "ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash)"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash), Consequences, Context, Decision

### Community 123 - "resolutions/validation.ts"
Cohesion: 0.17
Nodes (10): days, DeclineResolutionSchema, FinalizeResolutionInput, FinalizeResolutionSchema, ProposeResolutionInput, ProposeResolutionSchema, ReproposeResolutionInput, ReproposeResolutionSchema (+2 more)

### Community 125 - "signInAs"
Cohesion: 0.18
Nodes (11): approvedLeave(), weekday(), FOUR, leaveOn(), weekday(), Who, manyRequests(), daysFromToday() (+3 more)

### Community 126 - "LeaveTrack UI glossary"
Cohesion: 0.14
Nodes (13): Analytics (TASK-048), Calendar (TASK-049), Date picker and form readiness (TASK-068, TASK-076), Filtering and paging (TASK-050), Identity changes and photos (TASK-045), LeaveTrack UI glossary, Profile (TASK-044), Settings names (TASK-040) (+5 more)

### Community 127 - "date-picker.mobile.spec.ts"
Cohesion: 0.11
Nodes (20): ADR-LeaveTrack-E013 — Identity Changes, Profile Photos and Requester Pages, Consequences, Context, Decision, base, crashed(), day(), dayName() (+12 more)

### Community 128 - "roles.ts"
Cohesion: 0.06
Nodes (50): proxyCookieIO(), renewSessionToken(), canAccess(), isPublicPath(), isRole(), matches(), NEVER_REDIRECT_TO, PUBLIC_PATHS (+42 more)

### Community 129 - "Postgres guards and backfills (learned in TASK-059)"
Cohesion: 0.22
Nodes (8): A BEFORE INSERT trigger sees the proposed row of an upsert, A rule across two tables: lock per owner, then check (TASK-060), JSON parameters and the `postgres` driver (TASK-045), Keyset pagination (TASK-050), Link an append-only table without an UPDATE, Never edit a migration once it may have run anywhere (TASK-040), Postgres guards and backfills (learned in TASK-059), Re-check under a lock: insert first, then lock

### Community 130 - "notifications/types.ts"
Cohesion: 0.08
Nodes (25): accrualMissedKey(), AccrualMissedPayload, IdentityChangeAppliedPayload, IdentityChangeDecidedPayload, IdentityChangeRequestedPayload, MfaChangedPayload, NOTIFICATION_TYPES, NotificationBase (+17 more)

### Community 131 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Inspect changes, 2 — Stage deliberately, 3 — Write the commit message, 4 — Confirm, /commit, Steps, When to use

### Community 132 - "audit/page.tsx"
Cohesion: 0.26
Nodes (11): AuditPage(), EVENT_SORTS, HISTORY_SORTS, metadata, RESOLUTION_SORTS, HISTORY_TABS, HistoryTab, HistoryTabs() (+3 more)

### Community 133 - "settings/service.ts"
Cohesion: 0.17
Nodes (15): formatSettingValue(), ChangeRow, readSettings(), SETTING_CHANGES_LIMIT, settingDefaults(), SettingsDeps, SettingsStore, SETTING_DEFINITIONS (+7 more)

### Community 134 - "loading-states.mobile.spec.ts"
Cohesion: 0.28
Nodes (6): COMMON, openPageSoftly(), PAGES, slowPageData(), VIEWPORTS, watchLayoutShift()

### Community 135 - "tokens.test.ts"
Cohesion: 0.15
Nodes (12): Accessible date calendar (learned in TASK-060), Range selection (TASK-068), Showing more than one month (TASK-071), The month grid and list (learned in TASK-049), block(), contrast(), css, dark (+4 more)

### Community 136 - "logger.ts"
Cohesion: 0.09
Nodes (38): GET, handler(), POST, GET, handler, POST, POST, POST (+30 more)

### Community 137 - "work-requests/memory-store.ts"
Cohesion: 0.28
Nodes (8): hasKeepBothException(), isLive(), memoryChargingLeave(), memoryCoveringLeave(), memoryLeaveCharges(), memoryWorkConflictFor(), workRequestViews(), WorkRequestEvent

### Community 141 - "mfa/service.ts"
Cohesion: 0.10
Nodes (29): requiresTotp(), totpSatisfied(), ProviderState, getMfaAuditStore(), memoryMfaAuditStore, createPostgresMfaAuditStore(), CODE_FORMAT_MESSAGE, CodeSchema (+21 more)

### Community 142 - "buildOpenApiDocument"
Cohesion: 0.32
Nodes (8): buildOpenApiDocument(), COMPONENTS, errors(), input(), parameters(), ref(), success(), without()

### Community 143 - "local-env.mjs"
Cohesion: 0.21
Nodes (8): main(), managedValues(), planEnvFile(), unquote(), URL_KEYS, run(), SECRET_VALUES, stub

### Community 144 - "list-filters.ts"
Cohesion: 0.23
Nodes (15): action, compact(), cursor, date, first(), inverted(), parseAuditParams(), parsed() (+7 more)

### Community 145 - "Retro — TASK-075 CI coverage threshold (Done; signed off 2026-12-04)"
Cohesion: 0.50
Nodes (3): Follow-ups (server actions still without tests), Independent review: sent back, then fixed, Retro — TASK-075 CI coverage threshold (Done; signed off 2026-12-04)

### Community 146 - "ADR-LeaveTrack-E012 — User Administration"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E012 — User Administration, Consequences, Context, Decision

### Community 147 - "leave-calendar.spec.ts"
Cohesion: 0.29
Nodes (4): future(), MONTHS, pickRange(), WEEKDAYS

### Community 149 - "decide.test.ts"
Cohesion: 0.19
Nodes (11): ANA, audit(), balance(), BEN, CARLA, decide(), MAYA, R (+3 more)

### Community 150 - "context"
Cohesion: 0.21
Nodes (15): expectNoHorizontalOverflow(), expectTapTargets(), expectVisibleFocus(), seriousA11yViolations(), USERS, checkPage(), checkPage(), FIXTURES (+7 more)

### Community 151 - "resolutions/page.tsx"
Cohesion: 0.26
Nodes (10): declinedItems(), metadata, QUEUE_SORTS, ResolutionsPage(), SORTS, DeclinedItem, parseResolutionTab(), RESOLUTION_TABS (+2 more)

### Community 152 - "Retro — TASK-050 Search, filtering and keyset pagination (Done; signed off 2026-12-04)"
Cohesion: 0.18
Nodes (9): Backlog (existing behaviour, not fixed in TASK-050), Backlog from validation, Follow-ups, Found by validation, Independent review (2026-12-03, pr-verifier on ecc5856): PASS WITH ISSUES, Known limitation: signed-in pages need JavaScript, Retro — TASK-050 Search, filtering and keyset pagination (Done; signed off 2026-12-04), Test-run note: a "4.9 minute" timeout was the Mac sleeping (+1 more)

### Community 153 - "resolution-visibility.test.ts"
Cohesion: 0.04
Nodes (51): applyRecoveries(), writeResolutionProposed(), writeResolutionResponse(), asActor(), clampAmounts(), fromCents(), recoverySchedule(), toCents() (+43 more)

### Community 154 - "leave-requests/route.test.ts"
Cohesion: 0.20
Nodes (7): ANA_SESSION, BEN_SESSION, BENS_TEAM, CARLA_SESSION, getSession, Row, validBody

### Community 156 - "holidays/route.test.ts"
Cohesion: 0.29
Nodes (5): addHoliday, getSession, HR, listHolidays, removeHoliday

### Community 157 - "user-table.tsx"
Cohesion: 0.10
Nodes (66): addHolidayAction(), LoginState, DecisionDialog(), confirm(), handleOpenChange(), DecisionDialogProps, LoginForm(), LoginFormProps (+58 more)

### Community 159 - "profile/actions.ts"
Cohesion: 0.10
Nodes (33): Ctx, DELETE, GET, NO_STORE, PUT, requireSession(), cancelIdentityChangeAction(), removePhotoAction() (+25 more)

### Community 160 - "schedule.test.ts"
Cohesion: 0.07
Nodes (27): LeavePolicyVersion, assertNotAccrued(), dbError(), memoryPolicyStore, toVersion(), VersionRow, RateInEffect, Version (+19 more)

### Community 161 - "ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox"
Cohesion: 0.25
Nodes (5): ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox, Consequences, Context, Decision, Implementation note (TASK-037) — in-app nudges; email split out to TASK-058

### Community 162 - "ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions"
Cohesion: 0.25
Nodes (5): ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions, Consequences, Context, Decision, Implementation note (TASK-029)

### Community 164 - "charts.test.ts"
Cohesion: 0.29
Nodes (5): ANA, JORDAN, raw, SICK, VAC

### Community 165 - "zod"
Cohesion: 0.12
Nodes (14): HOLIDAY_KINDS, AddHolidaySchema, RemoveHolidaySchema, DecideIdentityChangeSchema, firstName, lastName, OverrideNameSchema, reason (+6 more)

### Community 166 - "ADR-LeaveTrack-E017 — Filtering and Keyset Pagination"
Cohesion: 0.25
Nodes (7): ADR-LeaveTrack-E017 — Filtering and Keyset Pagination, Context, Decision, Indexes (approved after measurement), Limitations, Real-driver precision check, What paging does and does not guarantee

### Community 167 - "AGENTS.md — LeaveTrack"
Cohesion: 0.22
Nodes (8): AGENTS.md — LeaveTrack, Frontend standards, Git conventions, Project, Quality gates (must pass before merge), Stack, Task tracking, Where things go

### Community 168 - "next"
Cohesion: 0.08
Nodes (47): GET, ASSETS, dynamic, GET, dynamic, GET, dynamic, GET (+39 more)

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

### Community 178 - "TASK-079 retro — order-dependent unit tests"
Cohesion: 0.40
Nodes (4): Backlog / open, Evidence, TASK-079 retro — order-dependent unit tests, What happened

### Community 179 - "ADR-LeaveTrack-E015 — Analytics and Balance Graphs"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E015 — Analytics and Balance Graphs, Consequences, Context, Decision

### Community 181 - "users/validation.ts"
Cohesion: 0.40
Nodes (4): ROLES, CreateUserSchema, DeactivateUserSchema, UpdateUserSchema

### Community 183 - "Retro — TASK-077 unusual years on the leave request page (awaiting validation)"
Cohesion: 0.50
Nodes (3): Backlog (older than this task), Independent review: sent back, then fixed, Retro — TASK-077 unusual years on the leave request page (awaiting validation)

### Community 185 - "ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar, Consequences, Context, Decision

### Community 187 - "app-shell.tsx"
Cohesion: 0.05
Nodes (53): AuthenticatedLayout(), metadata, RootLayout(), viewport, dynamic, ForgotPasswordPage(), metadata, AppShell() (+45 more)

### Community 188 - "e2e/helpers.ts"
Cohesion: 0.29
Nodes (9): create(), weekday(), expectNotUnderHeader(), expectSelectsNotClipped(), focusedLabel(), focusIndicatorChange(), Role, tabUntil() (+1 more)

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

### Community 195 - "ADR-LeaveTrack-E002 — Monthly Accrual: Idempotency, Catch-up, and Triggering"
Cohesion: 0.29
Nodes (6): ADR-LeaveTrack-E002 — Monthly Accrual: Idempotency, Catch-up, and Triggering, Consequences, Context, Decision, Options considered, Policy changes vs catch-up

### Community 197 - "work-requests/service.ts"
Cohesion: 0.15
Nodes (18): WorkRequestDeps, CONFLICT_DISPOSITIONS, ConflictDisposition, ConflictOrigin, OpenConflict, PayrollRecord, PayrollStatus, WORK_COMPENSATIONS (+10 more)

### Community 198 - "Button"
Cohesion: 0.09
Nodes (42): AppError(), ForbiddenPage(), metadata, NotFound(), HIGHLIGHTS, LoginPage(), metadata, NOTICES (+34 more)

### Community 200 - "users/postgres-store.ts"
Cohesion: 0.09
Nodes (17): cursorTs(), numbered(), User, SqlRow, pageBounds(), EventRow, eventViewOf(), Row (+9 more)

### Community 203 - "next.config.ts"
Cohesion: 0.50
Nodes (3): csp, nextConfig, securityHeaders

### Community 205 - "Retro — TASK-070 navigation without full reloads (awaiting validation)"
Cohesion: 0.40
Nodes (4): Independent review: sent back, then fixed, Retro — TASK-070 navigation without full reloads (awaiting validation), Seen on Saturday 2026-12-05 (not part of these tasks), Short validation, 2026-12-05

## Knowledge Gaps
- **1232 isolated node(s):** `@commitlint/config-conventional`, `uvx`, `nexus-mcp`, `semi`, `singleQuote` (+1227 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1579 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **36 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `roles.ts`, `createTestDb`, `package.json`, `settings/service.ts`, `tokens.test.ts`, `logger.ts`, `mfa/service.ts`, `local-env.mjs`, `list-filters.ts`, `lucide-react`, `decide.test.ts`, `resolution-visibility.test.ts`, `leave-requests/route.test.ts`, `holidays/route.test.ts`, `toAppError`, `schedule.test.ts`, `charts.test.ts`, `day-kind.ts`, `leave-calendar/service.ts`, `next`, `mockDb`, `leave-calendar/components.test.ts`, `local-scripts.test.ts`, `profile.test.ts`, `provider.ts`, `openapi.test.ts`, `mock/store.ts`, `login-redirect.test.ts`, `AppError`, `repository-paging.test.ts`, `postgres-repository.ts`, `app-shell.tsx`, `time.test.ts`, `balance-ledger.test.ts`, `e2e-supabase-harness.test.ts`, `leave-request.ts`, `invite-user.mjs`, `Button`, `page.ts`, `login/actions.ts`, `store.test.ts`, `env.ts`, `request-form.tsx`, `work-requests.test.ts`, `data/types.ts`, `holidays/actions.test.ts`, `contract.test.ts`, `dev-accounts.ts`, `users/page.tsx`, `expected`, `identity-changes/service.ts`, `balance-writers.test.ts`, `policies/route.test.ts`, `work-requests/store.ts`, `offset.ts`, `ref_node_path`, `resolution-card.tsx`, `calendar.test.ts`?**
  _High betweenness centrality (0.115) - this node is a cross-community bridge._
- **Why does `next` connect `next` to `roles.ts`, `audit/page.tsx`, `package.json`, `logger.ts`, `Skeleton`, `lucide-react`, `resolutions/page.tsx`, `leave-requests/route.test.ts`, `toAppError`, `user-table.tsx`, `holidays/route.test.ts`, `profile/actions.ts`, `cn`, `mockDb`, `leave-calendar/components.test.ts`, `notifications/index.ts`, `profile.test.ts`, `provider.ts`, `mock/store.ts`, `AppError`, `app-shell.tsx`, `vitest`, `schedule.ts`, `Button`, `next.config.ts`, `work-requests/actions.ts`, `login/actions.ts`, `env.ts`, `analytics/page.tsx`, `work-request-list.tsx`, `contract.test.ts`, `TablePagination`, `users/page.tsx`, `PageHeader`, `identity-changes/service.ts`, `policies/route.test.ts`, `profile/page.tsx`, `offset.ts`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._
- **Why does `cn()` connect `cn` to `audit/page.tsx`, `Button`, `leave-calendar/components.test.ts`, `Skeleton`, `Coding Standards — LeaveTrack`, `profile/page.tsx`, `lucide-react`, `user-table.tsx`, `resolutions/page.tsx`, `analytics/page.tsx`, `request-form.tsx`, `app-shell.tsx`, `resolution-card.tsx`, `work-request-list.tsx`?**
  _High betweenness centrality (0.035) - this node is a cross-community bridge._
- **What connects `@commitlint/config-conventional`, `uvx`, `nexus-mcp` to the rest of the system?**
  _1232 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Business Requirements Document — LeaveTrack v1.0` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._
- **Should `createTestDb` be split into smaller, more focused modules?**
  _Cohesion score 0.10034013605442177 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.058823529411764705 - nodes in this community are weakly interconnected._