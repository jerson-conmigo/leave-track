# Graph Report - leave-track  (2026-12-08)

## Corpus Check
- 764 files · ~404,710 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .csv 2, .toml 2)

## Summary
- 4300 nodes · 15081 edges · 202 communities (161 shown, 41 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 406 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e44bf4d0`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Business Requirements Document — LeaveTrack v1.0
- identity-changes/memory-store.ts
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
- charts.test.ts
- Steps
- Steps
- analytics/types.ts
- .prettierrc.json
- pr-verifier.md
- Steps
- Steps
- nexus
- extends
- postcss.config.mjs
- profile/actions.ts
- day-kind.ts
- leave-calendar/service.ts
- postgres-repository.ts
- resetMockDb
- Prove the test can fail (from TASK-010)
- offset.ts
- leave-calendar/types.ts
- resolution-visibility.test.ts
- local-only.mjs
- notifications.test.ts
- identity-changes/service.ts
- openapi.test.ts
- profile/service.ts
- Database
- implement-api-route.md
- implement-ui-component.md
- write-migration.md
- createTestDb
- contract.test.ts
- session.test.ts
- list-filters.ts
- work-requests.test.ts
- request-form.tsx
- work-requests/actions.ts
- resolution-card.tsx
- login/actions.ts
- vercel.json
- Revision v1.1 — EPIC 2 (2026-11-26)
- LeaveRepository
- users/actions.ts
- @playwright/test
- Retro — TASK-046 MFA and one-time codes (2026-12-01)
- decide.test.ts
- getSession
- invite-user.mjs
- Steps
- /scaffold
- ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR
- roles.ts
- cn
- action-limits.test.ts
- mock/store.ts
- mfa.spec.ts
- conflict-exceptions.test.ts
- analytics/service.ts
- LeaveTrack UI — Design System
- leave-calendar/memory-store.ts
- next
- openapi.ts
- /dev-tasks-planner
- signInAs
- Button
- auth.spec.ts
- work-requests/memory-store.ts
- pagination/components.test.ts
- analytics/page.tsx
- theme.ts
- repositories.ts
- propose-dialog.tsx
- getSettingsDeps
- page.ts
- e2e/helpers.ts
- ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions
- Project Instructions
- { carla, ben, maya, ana, jordan, priya, sam, lena, diego }
- profile/page.tsx
- { Vacation, Sick }
- profile.test.ts
- analytics.mobile.spec.ts
- env.ts
- WorkRequestStore
- ADR-LeaveTrack-E011 — HR Settings
- heartbeat-route.test.ts
- calendar.test.ts
- ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash)
- resolutions/validation.ts
- Retro — TASK-048 Analytics and balance graphs (2026-12-02)
- api.test.ts
- LeaveTrack UI glossary
- date-picker.mobile.spec.ts
- Backlog (deferred, owner = Day 1 team)
- Postgres guards and backfills (learned in TASK-059)
- e2e-supabase-harness.test.ts
- AppError
- repository.ts
- settings/service.ts
- loading-states.mobile.spec.ts
- tokens.test.ts
- ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port
- Steps
- getSql
- set-task-status.mjs
- display-conventions.test.ts
- nudges-memory.ts
- Retro — TASK-075 CI coverage threshold (Done; signed off 2026-12-04)
- ADR-LeaveTrack-E012 — User Administration
- login/page.tsx
- Retro — TASK-063 HR switch for two-step verification (2026-12-02)
- audit/page.tsx
- seriousA11yViolations
- zod
- Retro — TASK-050 Search, filtering and keyset pagination (Done; signed off 2026-12-04)
- Security rules
- notifications/types.ts
- notifications/memory.ts
- leave-calendar.spec.ts
- schedule.ts
- balance-writers.test.ts
- ADR-LeaveTrack-E020 — HR resets a lost authenticator from the app
- atomically
- work-requests/service.ts
- AGENTS.md — LeaveTrack
- TASK-041 — nonce-based CSP and submit / decision rate limits
- ADR-LeaveTrack-E017 — Filtering and Keyset Pagination
- Retro — TASK-070 navigation without full reloads (awaiting validation)
- api/errors.ts
- lucide-react
- vitest
- photos.test.ts
- 2026-12-05-task-071-date-range-redesign.md
- provider.ts
- Retro — TASK-068 date picker, TASK-076 forms before ready (Done; Product Owner sign-off 2026-12-04)
- forms-before-ready.md
- data/types.ts
- Coding Standards — LeaveTrack
- idle-session.spec.ts
- Retro — TASK-077 unusual years on the leave request page (awaiting validation)
- TASK-079 retro — order-dependent unit tests
- resolutions/page.tsx
- coverage-summary.mjs
- users/postgres-store.ts
- buildOpenApiDocument
- session.ts
- repo-hygiene.test.ts
- TASK-073 — remaining tables (apply, 2026-12-05)
- ADR-LeaveTrack-E018 — Numbered Table Pages and Server-side Sorting
- Recharts in this app (learned in TASK-048)
- reset/route.ts
- local-scripts.test.ts
- PageHeader
- AuthProvider
- no-name-logic.test.ts

## God Nodes (most connected - your core abstractions)
1. `AppError` - 187 edges
2. `vitest` - 154 edges
3. `cn()` - 150 edges
4. `next` - 129 edges
5. `getSession` - 113 edges
6. `Button()` - 110 edges
7. `ok()` - 88 edges
8. `lucide-react` - 84 edges
9. `resetMockDb()` - 81 edges
10. `createTestDb()` - 80 edges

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

## Communities (202 total, 41 thin omitted)

### Community 0 - "Business Requirements Document — LeaveTrack v1.0"
Cohesion: 0.09
Nodes (21): Additional Functional Requirements, Additional Risks, Additional Stakeholder Concerns, Additional Success Criteria, Assumptions, Business Context, Business Requirements Document — LeaveTrack v1.0, Constraints (+13 more)

### Community 1 - "identity-changes/memory-store.ts"
Cohesion: 0.11
Nodes (21): byId(), changeUser(), dbError(), find(), move(), nameOf(), OPEN, view() (+13 more)

### Community 2 - "ADR-LeaveTrack-E001 — Auth & Session Strategy"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E001 — Auth & Session Strategy, Consequences, Context, Decision, Options Considered

### Community 3 - "Product Requirements Document — LeaveTrack v1.0"
Cohesion: 0.17
Nodes (11): Business Rules (EPIC 2), Non-Functional Requirements, Non-Functional Requirements (additions), Out of Scope, Out of Scope (additions), Product Requirements Document — LeaveTrack v1.0, Revision v1.1 — EPIC 2 (2026-11-26), User Roles (+3 more)

### Community 4 - "package.json"
Cohesion: 0.06
Nodes (34): description, engines, node, @commitlint/config-conventional, name, private, version, @axe-core/playwright (+26 more)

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
Cohesion: 0.05
Nodes (102): removeHolidayAction(), ApprovalQueue(), ApprovalQueueProps, BalanceHint(), ActionBadge(), AuditTable(), COLUMNS, ACTION_LABEL (+94 more)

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

### Community 25 - "charts.test.ts"
Cohesion: 0.14
Nodes (31): BalanceChart(), Row, shapedDot(), ChartLegend(), AXIS_TICK, ChartFrame(), GRID_STROKE, TooltipCard() (+23 more)

### Community 26 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Orient with your knowledge graph (if one exists), 2 — Load context in priority order, 3 — Output this summary, nothing else, 4 — Stop, Arguments, /evaluate, Steps

### Community 27 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Blast radius check, 2 — Write the implementation blueprint, 3 — State constraints, 4 — Stop and wait, /plan, Prerequisite, Steps

### Community 28 - "analytics/types.ts"
Cohesion: 0.11
Nodes (19): memoryAnalyticsStore, year(), AnalyticsStore, ANALYTICS_SCOPES, AnalyticsLeaveType, AnalyticsMember, AnalyticsRaw, AnalyticsScope (+11 more)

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

### Community 36 - "profile/actions.ts"
Cohesion: 0.08
Nodes (45): confirmAuthenticatorAction(), mfaDeps(), removeAuthenticatorAction(), startAuthenticatorAction(), turnOffTwoStepAction(), requiresTotp(), totpSatisfied(), ProviderState (+37 more)

### Community 37 - "day-kind.ts"
Cohesion: 0.16
Nodes (19): businessDates(), businessDays(), isWeekend(), utc(), ChargeableLeave, HolidayHistory, leaveChargedDates(), leaveChargesDate() (+11 more)

### Community 38 - "leave-calendar/service.ts"
Cohesion: 0.13
Nodes (28): addMonths(), DATE_RE, daysInMonth(), isoOf(), longDateLabel(), mondayIndex(), MONTH_NAMES, monthDates() (+20 more)

### Community 39 - "postgres-repository.ts"
Cohesion: 0.06
Nodes (54): AuditRow, auditViewOf(), listWorkRequests(), queueViewer(), workRequestsTable(), HolidayRow, holidayViewOf(), notificationOf() (+46 more)

### Community 40 - "resetMockDb"
Cohesion: 0.09
Nodes (21): Tests must not depend on each other (learned in TASK-079), resetMockDb(), memory(), actions, add(), DAY, futureHoliday(), HR (+13 more)

### Community 41 - "Prove the test can fail (from TASK-010)"
Cohesion: 0.07
Nodes (27): "Authorize before any database access" — prove it with a repository spy (from TASK-015), Browser e2e recipe (from TASK-016), Changing tooling versions: diff the resolved config, measure before thresholding (from TASK-021), Check auth changes with a REAL sign-in, and suspect a stale `next dev` (found in TASK-043), Cross-cutting invariants: matrix + writer registry (from TASK-018), Defense in depth for "exactly once" writes (from TASK-014), e2e: switching users must unload the old pages first (found in TASK-061), Fail-closed configuration: test build time and runtime separately (from TASK-019) (+19 more)

### Community 42 - "offset.ts"
Cohesion: 0.15
Nodes (12): metadata, SORT_OPTIONS, WORK_SORTS, Change, nextSort(), DEFAULT_DIR, isAnchor(), ParsedTable (+4 more)

### Community 43 - "leave-calendar/types.ts"
Cohesion: 0.17
Nodes (24): CalendarPage(), DESCRIPTION, metadata, CalendarNav(), DayDetail(), dayNote(), LeaveEntry(), DayCell() (+16 more)

### Community 44 - "resolution-visibility.test.ts"
Cohesion: 0.04
Nodes (59): applyRecoveries(), writeResolutionProposedMemory(), writeResolutionProposed(), asActor(), clampAmounts(), fromCents(), recoverySchedule(), toCents() (+51 more)

### Community 45 - "local-only.mjs"
Cohesion: 0.14
Nodes (22): listAllAuthUsers(), main(), planSeed(), pushArgs(), assertLocal(), exitWith(), LocalOnlyError, parseEnvOutput() (+14 more)

### Community 46 - "notifications.test.ts"
Cohesion: 0.04
Nodes (97): Test maintenance — weekday-dependent leave dates (2026-12-03), TASK-081 retro — date-dependent tests failed on weekends, daysBefore(), LEAVE_TYPE_IDS, DayCountRule, LeaveRequest, toRequestView(), CancelDeps (+89 more)

### Community 48 - "identity-changes/service.ts"
Cohesion: 0.09
Nodes (31): memoryIdentityChangeStore, Actor, cancelIdentityChange(), confirmEmailChangeLink(), ConfirmLinkDeps, decideIdentityChange(), DEMO_EMAIL_MESSAGE, EmailConfirmationDeps (+23 more)

### Community 50 - "openapi.test.ts"
Cohesion: 0.08
Nodes (26): BalanceSummarySchema, ErrorCodeSchema, LeaveRequestViewSchema, ResolutionViewSchema, TeamRequestViewSchema, SessionTiming, AccrualResult, CancelLeaveRequestResult (+18 more)

### Community 52 - "profile/service.ts"
Cohesion: 0.15
Nodes (13): forgotPasswordAction(), ForgotPasswordState, UNAVAILABLE_MESSAGE, getProfileStore(), memoryProfileStore, createPostgresProfileStore(), ChangePasswordDeps, WritableJar (+5 more)

### Community 53 - "Database"
Cohesion: 0.06
Nodes (31): Accrual job (TASK-017), API documentation (TASK-057), Approvals (TASK-026), Balance history (TASK-029), Database, Day 1 hand-off notes, Environment, Holiday / rest day work (TASK-038 Phase B) (+23 more)

### Community 57 - "createTestDb"
Cohesion: 0.09
Nodes (52): createPostgresRepository(), toNumber(), createPostgresHolidayStore(), createPostgresCancelStore(), createPostgresDecideStore(), decideInTransaction(), createPostgresSubmitStore(), InsufficientBalance (+44 more)

### Community 58 - "contract.test.ts"
Cohesion: 0.12
Nodes (18): AccrualResultSchema, CancelLeaveRequestResultSchema, DecideLeaveRequestResultSchema, EmployeeAuditHistorySchema, HealthSchema, MarkReadResultSchema, ProposeResolutionResultSchema, ResolutionExpiryResultSchema (+10 more)

### Community 59 - "session.test.ts"
Cohesion: 0.21
Nodes (11): MAX_TOKEN_LENGTH, newSessionId(), sign(), signSessionToken(), VerifyResult, signIn(), jar, now() (+3 more)

### Community 60 - "list-filters.ts"
Cohesion: 0.18
Nodes (18): AUDIT_ACTIONS, MyRequestFilter, QueueFilter, action, compact(), cursor, date, first() (+10 more)

### Community 62 - "work-requests.test.ts"
Cohesion: 0.04
Nodes (89): applyRecoveries(), memoryAccrualStore, currentPeriod(), monthsToAccrue(), nextPeriod(), createPostgresAccrualStore(), AccrualDeps, MAX_CATCH_UP_MONTHS (+81 more)

### Community 63 - "request-form.tsx"
Cohesion: 0.09
Nodes (33): DateRangeField(), KEY, leaveTypeMeta, EMPTY, RequestForm(), RequestFormProps, shiftLocalDate(), Calendar() (+25 more)

### Community 64 - "work-requests/actions.ts"
Cohesion: 0.14
Nodes (26): POST, POST, GET, POST, POST, GET, POST, cancelWorkRequestAction() (+18 more)

### Community 66 - "resolution-card.tsx"
Cohesion: 0.16
Nodes (36): CancelRequestButton(), MfaSettings(), RemoveButton(), TurnOffButton(), AcceptButton(), proposalText(), ACTIVITY_EVENTS, IdleSessionGuard() (+28 more)

### Community 67 - "login/actions.ts"
Cohesion: 0.11
Nodes (57): changePasswordAction(), sendEmailConfirmationAction(), checkAuthenticatorCode(), setPasswordAction(), SetPasswordState, SetPasswordPage(), EmailCodeState, emailThrottle() (+49 more)

### Community 69 - "Revision v1.1 — EPIC 2 (2026-11-26)"
Cohesion: 0.12
Nodes (15): API Design (selected), Architecture Document — LeaveTrack v1.0, Considered and not adopted, Data Model, Data model additions (planned), Deployment changes, Deployment Topology, EPIC 2 decisions (adopted 2026-11-26) (+7 more)

### Community 70 - "LeaveRepository"
Cohesion: 0.06
Nodes (18): LeaveRepository, AuditHistoryFilter, EmployeeAuditHistory, HolidayView, OrgStats, TeamRequestView, User, SortOf (+10 more)

### Community 71 - "users/actions.ts"
Cohesion: 0.08
Nodes (40): POST, POST, PATCH, GET, POST, createUserAction(), deactivateUserAction(), decideIdentityChangeAction() (+32 more)

### Community 72 - "@playwright/test"
Cohesion: 0.24
Nodes (3): E2E_CRON_SECRET, mobile, @playwright/test

### Community 75 - "decide.test.ts"
Cohesion: 0.12
Nodes (15): ANA, audit(), balance(), BEN, CARLA, decide(), MAYA, R (+7 more)

### Community 76 - "getSession"
Cohesion: 0.10
Nodes (36): POST, POST, POST, decideLeaveRequestAction(), addHolidayAction(), run(), markNotificationsReadAction(), run() (+28 more)

### Community 77 - "invite-user.mjs"
Cohesion: 0.16
Nodes (14): postgres, @supabase/supabase-js, Email, inviteUser(), main(), MESSAGES, hostOf(), isLocalUrl() (+6 more)

### Community 79 - "Steps"
Cohesion: 0.22
Nodes (8): 0 — Run code review first, 1 — Gather context, 2 — Draft the PR, 3 — Push and open the PR, 4 — Output, /create-pr, Steps, When to use

### Community 80 - "/scaffold"
Cohesion: 0.25
Nodes (7): APPLY — Generate the Complete Boilerplate, Ecosystem reference, EVALUATE — Understand the Architecture and Design, PLAN — Boilerplate + UI Shell + Project Rules, Prerequisites, /scaffold, VALIDATE — Validate Infrastructure + Design Fidelity

### Community 81 - "ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR, Consequences, Context, Decision, Implementation note (TASK-026)

### Community 82 - "roles.ts"
Cohesion: 0.07
Nodes (35): proxyCookieIO(), canAccess(), isPublicPath(), isRole(), matches(), NEVER_REDIRECT_TO, PUBLIC_PATHS, REDIRECT_BASES (+27 more)

### Community 83 - "cn"
Cohesion: 0.05
Nodes (75): AppError(), ForbiddenPage(), metadata, NotFound(), PublicLayout(), setThemeAction(), AuthBackdrop(), CARDS (+67 more)

### Community 84 - "action-limits.test.ts"
Cohesion: 0.13
Nodes (18): ACTION_LIMITS, actionKey(), ActionKind, createActionLimiter(), RATE_LIMITED_MESSAGE, createMemoryRateLimitStore(), globalForRateLimit, createPostgresRateLimitStore() (+10 more)

### Community 85 - "mock/store.ts"
Cohesion: 0.04
Nodes (66): B30 — PGlite lifecycle and CI memory (2026-11-26), accrualRuns, auditLog, BALANCE_ROWS, baseline(), holidays, LAST_ACCRUAL_AT, leaveBalances (+58 more)

### Community 88 - "mfa.spec.ts"
Cohesion: 0.14
Nodes (14): RFC-6238, completeTwoStep(), Env, admin, anon, env, events, noSession (+6 more)

### Community 89 - "conflict-exceptions.test.ts"
Cohesion: 0.09
Nodes (26): Holiday, memoryHolidayStore, Row, toHoliday(), addHoliday(), HolidayDeps, removeHoliday(), requireHr() (+18 more)

### Community 90 - "analytics/service.ts"
Cohesion: 0.11
Nodes (20): ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar, Consequences, Context, Decision, ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts, Consequences, Context, Decision (+12 more)

### Community 92 - "LeaveTrack UI — Design System"
Cohesion: 0.12
Nodes (15): Backlog, Color tokens, Components, Core, Dark theme (TASK-047), Iconography, Layout & breakpoints, Leave types (+7 more)

### Community 93 - "leave-calendar/memory-store.ts"
Cohesion: 0.26
Nodes (11): CalendarHoliday, MONTH_RE, monthStart(), getCalendarDeps(), memoryCalendarStore, createPostgresCalendarStore(), CalendarStore, CALENDAR_ENTRY_LIMIT (+3 more)

### Community 94 - "next"
Cohesion: 0.05
Nodes (45): Backend standards, ASSETS, dynamic, GET, dynamic, GET, dynamic, GET (+37 more)

### Community 95 - "openapi.ts"
Cohesion: 0.07
Nodes (44): ComponentName, COOKIE, JsonSchema, STATUS_TEXT, adminUser, AuditEventSchema, AuditRequestRecordSchema, DecideWarningSchema (+36 more)

### Community 96 - "/dev-tasks-planner"
Cohesion: 0.12
Nodes (16): APPLY — Generate the CSV(s) programmatically, Arguments, /dev-tasks-planner, EVALUATE — Read the source material and the real repo state, Every `Blocked` row cites the exact reason and states the fallback, Every `Done` row states its own Day-1 forward path, Every task cites the project's own established patterns by name, not generic prose, File structure and exact schema (+8 more)

### Community 97 - "signInAs"
Cohesion: 0.15
Nodes (10): OPERATIONS, PAGES, expectLockedThenReady(), holdScripts(), signInAs(), test, USERS, proposed() (+2 more)

### Community 98 - "Button"
Cohesion: 0.13
Nodes (59): requestIdentityChangeAction(), overrideNameAction(), DecisionDialog(), confirm(), handleOpenChange(), DecisionDialogProps, ForgotPasswordForm(), SetPasswordForm() (+51 more)

### Community 99 - "auth.spec.ts"
Cohesion: 0.15
Nodes (19): acceptInvite(), admin, anon, DEV_NOTICE_TEXT, env, noSession, sql, assertTestEmail() (+11 more)

### Community 100 - "work-requests/memory-store.ts"
Cohesion: 0.28
Nodes (8): hasKeepBothException(), isLive(), memoryChargingLeave(), memoryCoveringLeave(), memoryLeaveCharges(), memoryWorkConflictFor(), workRequestViews(), WorkRequestEvent

### Community 102 - "pagination/components.test.ts"
Cohesion: 0.16
Nodes (20): ApprovalFilters(), AUDIT_DATE_NOTE, AuditFilters(), capital(), FilterDate(), FilterForm(), FilterSelect(), Pending (+12 more)

### Community 103 - "analytics/page.tsx"
Cohesion: 0.24
Nodes (10): AnalyticsPage(), DESCRIPTION, metadata, PersonPicker(), ViewLinks(), getAnalyticsDeps(), createPostgresAnalyticsStore(), AnalyticsDeps (+2 more)

### Community 104 - "theme.ts"
Cohesion: 0.21
Nodes (13): metadata, RootLayout(), viewport, Toaster(), htmlClassFor(), parseTheme(), Theme, THEME_COOKIE (+5 more)

### Community 105 - "repositories.ts"
Cohesion: 0.11
Nodes (24): req(), selectRepository(), AuditEventFilter, LeaveRequestView, ResolutionEventFilter, Notification, Page, PageRequest (+16 more)

### Community 106 - "propose-dialog.tsx"
Cohesion: 0.12
Nodes (34): LoginState, LoginForm(), LoginFormProps, MockUserOption, ROLE_ORDER, PasswordLoginForm(), PasswordLoginFormProps, ROLE_ORDER (+26 more)

### Community 107 - "getSettingsDeps"
Cohesion: 0.23
Nodes (9): PUT, GET, getSettingsDeps(), getHrSettings(), requireHr(), updateSetting(), ctx, getSession (+1 more)

### Community 108 - "page.ts"
Cohesion: 0.11
Nodes (26): Backlog, Retro — TASK-072 numbered tables (awaiting validation), Validation (2026-12-05, by the implementing session: not independent), CURSOR_KINDS, CursorKind, CursorPosition, decodeCursor(), encodeCursor() (+18 more)

### Community 109 - "e2e/helpers.ts"
Cohesion: 0.18
Nodes (17): FOUR, leaveOn(), weekday(), Who, create(), weekday(), manyRequests(), daysFromToday() (+9 more)

### Community 110 - "ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions"
Cohesion: 0.12
Nodes (10): ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions, Consequences, Context, Decision, Implementation note (TASK-029), ADR-LeaveTrack-E015 — Analytics and Balance Graphs, Consequences, Context (+2 more)

### Community 111 - "Project Instructions"
Cohesion: 0.22
Nodes (8): Codebase Exploration, Completion Summary, Graphify Integration, Implementation Guidelines, Project Context, Project Instructions, Project-Specific Decisions, Testing and Validation

### Community 113 - "profile/page.tsx"
Cohesion: 0.12
Nodes (32): BalancePage(), metadata, DashboardPage(), metadata, StatCard(), removePhotoAction(), EMAIL_NOTICE, metadata (+24 more)

### Community 115 - "profile.test.ts"
Cohesion: 0.08
Nodes (31): LEGACY_SESSION_COOKIES, SESSION_COOKIE, sessionCookieOptions(), mockAuthProvider, renewSessionToken(), renewClaims(), DEACTIVATED_MESSAGE, NOT_LINKED_MESSAGE (+23 more)

### Community 117 - "env.ts"
Cohesion: 0.09
Nodes (22): register(), globalForSession, DEPLOYED_APP_ENVS, DEPLOYED_VERCEL_ENVS, EnvSchema, IdleTimeoutMinutesSchema, isLocalUrl(), LOCAL_HOSTS (+14 more)

### Community 119 - "ADR-LeaveTrack-E011 — HR Settings"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E011 — HR Settings, Consequences, Context, Decision

### Community 120 - "heartbeat-route.test.ts"
Cohesion: 0.33
Nodes (3): ErrorEnvelopeSchema, SessionTimingSchema, jar

### Community 121 - "calendar.test.ts"
Cohesion: 0.09
Nodes (23): addDays(), LIVE, memory(), NOT_LIVE, postgres(), Scenario, track, lastWeekday() (+15 more)

### Community 122 - "ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash)"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash), Consequences, Context, Decision

### Community 123 - "resolutions/validation.ts"
Cohesion: 0.15
Nodes (11): days, DeclineResolutionSchema, FinalizeResolutionInput, FinalizeResolutionSchema, ProposeResolutionInput, ProposeResolutionSchema, ReproposeResolutionInput, ReproposeResolutionSchema (+3 more)

### Community 125 - "api.test.ts"
Cohesion: 0.29
Nodes (3): MyLeaveContextSchema, TeamQueueSchema, getSession

### Community 126 - "LeaveTrack UI glossary"
Cohesion: 0.14
Nodes (13): Analytics (TASK-048), Calendar (TASK-049), Date picker and form readiness (TASK-068, TASK-076), Filtering and paging (TASK-050), Identity changes and photos (TASK-045), LeaveTrack UI glossary, Profile (TASK-044), Settings names (TASK-040) (+5 more)

### Community 127 - "date-picker.mobile.spec.ts"
Cohesion: 0.11
Nodes (20): ADR-LeaveTrack-E013 — Identity Changes, Profile Photos and Requester Pages, Consequences, Context, Decision, base, crashed(), day(), dayName() (+12 more)

### Community 128 - "Backlog (deferred, owner = Day 1 team)"
Cohesion: 0.29
Nodes (6): Backlog (deferred, owner = Day 1 team), Coverage baseline (TASK-021, 2026-11-26), EPIC 2 planning (2026-11-26), Fixed in VALIDATE, Retro — Day 0 scaffold (2026-11-24), What went well

### Community 129 - "Postgres guards and backfills (learned in TASK-059)"
Cohesion: 0.22
Nodes (8): A BEFORE INSERT trigger sees the proposed row of an upsert, A rule across two tables: lock per owner, then check (TASK-060), JSON parameters and the `postgres` driver (TASK-045), Keyset pagination (TASK-050), Link an append-only table without an UPDATE, Never edit a migration once it may have run anywhere (TASK-040), Postgres guards and backfills (learned in TASK-059), Re-check under a lock: insert first, then lock

### Community 130 - "e2e-supabase-harness.test.ts"
Cohesion: 0.18
Nodes (10): accessTokenFromCookies(), TEST_EMAIL_DOMAIN, testEmail(), assertPortFree(), probePort(), local, @supabase/ssr, harnessDir (+2 more)

### Community 131 - "AppError"
Cohesion: 0.22
Nodes (21): POST, POST, POST, POST, POST, resolutionTransitionAction(), Transition, AppError (+13 more)

### Community 132 - "repository.ts"
Cohesion: 0.09
Nodes (30): availableForRequest(), buildBalanceSummaries(), PendingRange, active(), auditViewOf(), byId(), ratesNow(), resolutionEventOf() (+22 more)

### Community 133 - "settings/service.ts"
Cohesion: 0.19
Nodes (13): formatSettingValue(), ChangeRow, SETTING_CHANGES_LIMIT, SettingsDeps, SettingsStore, SETTING_DEFINITIONS, SETTING_KEYS, SettingChange (+5 more)

### Community 134 - "loading-states.mobile.spec.ts"
Cohesion: 0.28
Nodes (6): COMMON, openPageSoftly(), PAGES, slowPageData(), VIEWPORTS, watchLayoutShift()

### Community 135 - "tokens.test.ts"
Cohesion: 0.29
Nodes (7): contrast(), css, dark, light, luminance(), PAIRS, systemDark

### Community 136 - "ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port, Consequences, Context, Decision, Options considered

### Community 137 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Inspect changes, 2 — Stage deliberately, 3 — Write the commit message, 4 — Confirm, /commit, Steps, When to use

### Community 141 - "getSql"
Cohesion: 0.10
Nodes (25): POST, POST, resetAuthenticatorAction(), Decision, Backlog, Constraints worth remembering, TASK-064 — HR resets a lost authenticator (2026-12-08), What shipped (+17 more)

### Community 142 - "set-task-status.mjs"
Cohesion: 0.20
Nodes (6): RFC-4180, matches, previous, STATUSES, [taskId, status, csvArg], temp

### Community 143 - "display-conventions.test.ts"
Cohesion: 0.33
Nodes (4): allowedToFormat, files(), root, source

### Community 144 - "nudges-memory.ts"
Cohesion: 0.20
Nodes (13): ACCRUAL_DUE_BY_DAY, APPROVAL_NUDGE_AFTER_DAYS, nudgeClock(), NudgeDeps, NudgeResult, NudgeStore, createPostgresNudgeStore(), RESOLUTION_NUDGE_WITHIN_HOURS (+5 more)

### Community 145 - "Retro — TASK-075 CI coverage threshold (Done; signed off 2026-12-04)"
Cohesion: 0.50
Nodes (3): Follow-ups (server actions still without tests), Independent review: sent back, then fixed, Retro — TASK-075 CI coverage threshold (Done; signed off 2026-12-04)

### Community 146 - "ADR-LeaveTrack-E012 — User Administration"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E012 — User Administration, Consequences, Context, Decision

### Community 147 - "login/page.tsx"
Cohesion: 0.14
Nodes (17): LoginPage(), metadata, NOTICES, signedOutNotice(), EmailCodeForm(), SignedOutBroadcast(), DEV_LOGIN_HOSTS, DevAccount (+9 more)

### Community 149 - "audit/page.tsx"
Cohesion: 0.25
Nodes (12): AuditPage(), EVENT_SORTS, HISTORY_SORTS, loadHistory(), metadata, RESOLUTION_SORTS, HISTORY_TABS, HistoryTab (+4 more)

### Community 150 - "seriousA11yViolations"
Cohesion: 0.19
Nodes (12): expectNoHorizontalOverflow(), expectTapTargets(), seriousA11yViolations(), checkPage(), checkPage(), FIXTURES, checkPage(), checkPage() (+4 more)

### Community 151 - "zod"
Cohesion: 0.11
Nodes (15): ROLES, DecideIdentityChangeSchema, firstName, lastName, OverrideNameSchema, reason, RequestIdentityChangeSchema, POLICY_MAX_MONTHS_AHEAD (+7 more)

### Community 152 - "Retro — TASK-050 Search, filtering and keyset pagination (Done; signed off 2026-12-04)"
Cohesion: 0.18
Nodes (9): Backlog (existing behaviour, not fixed in TASK-050), Backlog from validation, Follow-ups, Found by validation, Independent review (2026-12-03, pr-verifier on ecc5856): PASS WITH ISSUES, Known limitation: signed-in pages need JavaScript, Retro — TASK-050 Search, filtering and keyset pagination (Done; signed off 2026-12-04), Test-run note: a "4.9 minute" timeout was the Mac sleeping (+1 more)

### Community 153 - "Security rules"
Cohesion: 0.11
Nodes (21): Security rules, ADR-LeaveTrack-E016 — Leave Calendar, Charged Dates and Philippine Time, Consequences, Context, Decision, Performance (measured, not assumed), Accessible date calendar (learned in TASK-060), Range selection (TASK-068) (+13 more)

### Community 154 - "notifications/types.ts"
Cohesion: 0.09
Nodes (21): AccrualMissedPayload, IdentityChangeAppliedPayload, IdentityChangeDecidedPayload, IdentityChangeRequestedPayload, MfaChangedPayload, NOTIFICATION_TYPES, NotificationBase, NotificationType (+13 more)

### Community 155 - "notifications/memory.ts"
Cohesion: 0.32
Nodes (12): canDecide(), append(), writeConflictExceptionMemory(), writeRequestCancelledMemory(), writeRequestDecidedMemory(), writeRequestSubmittedMemory(), writeResolutionResponseMemory(), writeWorkRequestDecidedMemory() (+4 more)

### Community 156 - "leave-calendar.spec.ts"
Cohesion: 0.29
Nodes (4): future(), MONTHS, pickRange(), WEEKDAYS

### Community 157 - "schedule.ts"
Cohesion: 0.16
Nodes (19): POST, POST, expired, fail(), Failure, policyHistoryAction(), schedulePolicyAction(), withdrawPolicyAction() (+11 more)

### Community 159 - "balance-writers.test.ts"
Cohesion: 0.31
Nodes (8): appFiles, files(), MOCK_FIELD, normalise(), root, Table, writersOf(), writesTable()

### Community 160 - "ADR-LeaveTrack-E020 — HR resets a lost authenticator from the app"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E020 — HR resets a lost authenticator from the app, Alternatives not taken, Consequences, Problem

### Community 161 - "atomically"
Cohesion: 0.20
Nodes (7): ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox, Consequences, Context, Decision, Implementation note (TASK-030), Implementation note (TASK-037) — in-app nudges; email split out to TASK-058, atomically()

### Community 162 - "work-requests/service.ts"
Cohesion: 0.12
Nodes (23): WorkRequestDeps, CancelOutcome, ChargingLeave, DecideOutcome, NewConflictException, NewWorkRequest, ProcessOutcome, CONFLICT_DISPOSITIONS (+15 more)

### Community 164 - "AGENTS.md — LeaveTrack"
Cohesion: 0.22
Nodes (8): AGENTS.md — LeaveTrack, Frontend standards, Git conventions, Project, Quality gates (must pass before merge), Stack, Task tracking, Where things go

### Community 165 - "TASK-041 — nonce-based CSP and submit / decision rate limits"
Cohesion: 0.50
Nodes (3): Backlog, Patterns worth keeping, TASK-041 — nonce-based CSP and submit / decision rate limits

### Community 166 - "ADR-LeaveTrack-E017 — Filtering and Keyset Pagination"
Cohesion: 0.25
Nodes (7): ADR-LeaveTrack-E017 — Filtering and Keyset Pagination, Context, Decision, Indexes (approved after measurement), Limitations, Real-driver precision check, What paging does and does not guarantee

### Community 167 - "Retro — TASK-070 navigation without full reloads (awaiting validation)"
Cohesion: 0.40
Nodes (4): Independent review: sent back, then fixed, Retro — TASK-070 navigation without full reloads (awaiting validation), Seen on Saturday 2026-12-05 (not part of these tasks), Short validation, 2026-12-05

### Community 168 - "api/errors.ts"
Cohesion: 0.08
Nodes (38): GET, POST, GET, POST, POST, GET, GET, NO_STORE (+30 more)

### Community 169 - "lucide-react"
Cohesion: 0.15
Nodes (22): CodeInput(), grouped(), TotpSetup(), TotpSetupProps, Field, PasswordForm(), alertVariants, DateField (+14 more)

### Community 171 - "vitest"
Cohesion: 0.04
Nodes (43): BY_CONSTRAINT, BY_SQLSTATE, DbError, bothDates(), DecisionInput, DecisionSchema, isDate(), LeaveRequestSchema (+35 more)

### Community 173 - "photos.test.ts"
Cohesion: 0.08
Nodes (32): createPostgresIdentityChangeStore(), writeNotificationToMemory(), writeNotificationTo(), audit(), memoryPhotoStore, nameOf(), createPostgresPhotoStore(), notifyIfOther() (+24 more)

### Community 175 - "provider.ts"
Cohesion: 0.06
Nodes (29): dynamic, metadata, dynamic, ForgotPasswordPage(), metadata, CookieJar, CookieToSet, SESSION_MAX_AGE_SECONDS (+21 more)

### Community 176 - "Retro — TASK-068 date picker, TASK-076 forms before ready (Done; Product Owner sign-off 2026-12-04)"
Cohesion: 0.50
Nodes (3): Follow-up review (PASS WITH ISSUES), both findings fixed afterwards, Independent review (pr-verifier): PASS WITH ISSUES, findings 1–6 fixed afterwards, Retro — TASK-068 date picker, TASK-076 forms before ready (Done; Product Owner sign-off 2026-12-04)

### Community 178 - "data/types.ts"
Cohesion: 0.09
Nodes (20): classifyWorkDate(), HOLIDAY, WORK_CLASSIFICATIONS, WorkClassification, AccrualRun, AuditAction, AuditEntryView, AuditEvent (+12 more)

### Community 181 - "Coding Standards — LeaveTrack"
Cohesion: 0.17
Nodes (11): API route handlers, Coding Standards — LeaveTrack, Database, Dependencies, Hard-won rules (from Day 0 VALIDATE), Logging, Next.js 16, Testing (+3 more)

### Community 182 - "idle-session.spec.ts"
Cohesion: 0.38
Nodes (4): dialog(), expectDialogFits(), guardReady(), openSignedIn()

### Community 183 - "Retro — TASK-077 unusual years on the leave request page (awaiting validation)"
Cohesion: 0.50
Nodes (3): Backlog (older than this task), Independent review: sent back, then fixed, Retro — TASK-077 unusual years on the leave request page (awaiting validation)

### Community 184 - "TASK-079 retro — order-dependent unit tests"
Cohesion: 0.40
Nodes (4): Backlog / open, Evidence, TASK-079 retro — order-dependent unit tests, What happened

### Community 185 - "resolutions/page.tsx"
Cohesion: 0.26
Nodes (10): declinedItems(), metadata, QUEUE_SORTS, ResolutionsPage(), SORTS, DeclinedItem, parseResolutionTab(), RESOLUTION_TABS (+2 more)

### Community 187 - "users/postgres-store.ts"
Cohesion: 0.10
Nodes (24): numbered(), Value, requestPosition(), workRequestsTable(), displayName(), cursorTs(), numbered(), SqlRow (+16 more)

### Community 188 - "buildOpenApiDocument"
Cohesion: 0.32
Nodes (8): buildOpenApiDocument(), COMPONENTS, errors(), input(), parameters(), ref(), success(), without()

### Community 189 - "session.ts"
Cohesion: 0.18
Nodes (19): dynamic, POST, Ctx, DELETE, GET, NO_STORE, PUT, requireSession() (+11 more)

### Community 190 - "repo-hygiene.test.ts"
Cohesion: 0.67
Nodes (3): git(), ignored(), root

### Community 193 - "ADR-LeaveTrack-E018 — Numbered Table Pages and Server-side Sorting"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E018 — Numbered Table Pages and Server-side Sorting, Benchmark (AC5), Decision, Limits: an anchor is not a snapshot, TASK-073 (signed off by the Product Owner 2026-12-05; no independent validation)

### Community 197 - "reset/route.ts"
Cohesion: 0.22
Nodes (9): notFound(), POST(), tokenMatches(), ADR-LeaveTrack-E002 — Monthly Accrual: Idempotency, Catch-up, and Triggering, Consequences, Context, Decision, Options considered (+1 more)

### Community 201 - "local-scripts.test.ts"
Cohesion: 0.09
Nodes (15): LOCAL_DEV_PASSWORD, LOCAL_HOSTS, statusLines(), dir, script, run(), SECRET_VALUES, stub (+7 more)

### Community 203 - "PageHeader"
Cohesion: 0.13
Nodes (44): ApprovalsPage(), HolidaysPage(), metadata, SORT_OPTIONS, metadata, NotificationsPage(), metadata, PayrollPage() (+36 more)

### Community 204 - "AuthProvider"
Cohesion: 0.07
Nodes (21): ADR-LeaveTrack-E004 — Real Authentication: Supabase Auth with signed sessions, Consequences, Context, Decision, Options considered, ADR-LeaveTrack-E014 — Two-Step Verification (TOTP) and Emailed Sign-in Codes, Amendment — HR's master switch (TASK-063, 2026-12-02), Consequences (+13 more)

### Community 205 - "no-name-logic.test.ts"
Cohesion: 0.40
Nodes (3): appFiles, files(), root

## Knowledge Gaps
- **1247 isolated node(s):** `@commitlint/config-conventional`, `uvx`, `nexus-mcp`, `semi`, `singleQuote` (+1242 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1608 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **41 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `e2e-supabase-harness.test.ts`, `package.json`, `repository.ts`, `settings/service.ts`, `tokens.test.ts`, `display-conventions.test.ts`, `login/page.tsx`, `lib/format.ts`, `charts.test.ts`, `analytics/types.ts`, `schedule.ts`, `balance-writers.test.ts`, `profile/actions.ts`, `day-kind.ts`, `leave-calendar/service.ts`, `postgres-repository.ts`, `api/errors.ts`, `lucide-react`, `resetMockDb`, `leave-calendar/types.ts`, `resolution-visibility.test.ts`, `local-only.mjs`, `notifications.test.ts`, `provider.ts`, `identity-changes/service.ts`, `offset.ts`, `openapi.test.ts`, `data/types.ts`, `photos.test.ts`, `createTestDb`, `contract.test.ts`, `session.test.ts`, `list-filters.ts`, `work-requests.test.ts`, `request-form.tsx`, `repo-hygiene.test.ts`, `work-requests/actions.ts`, `resolution-card.tsx`, `users/actions.ts`, `local-scripts.test.ts`, `decide.test.ts`, `getSession`, `invite-user.mjs`, `no-name-logic.test.ts`, `roles.ts`, `cn`, `action-limits.test.ts`, `mock/store.ts`, `conflict-exceptions.test.ts`, `next`, `pagination/components.test.ts`, `theme.ts`, `repositories.ts`, `propose-dialog.tsx`, `getSettingsDeps`, `page.ts`, `profile.test.ts`, `env.ts`, `heartbeat-route.test.ts`, `calendar.test.ts`, `api.test.ts`?**
  _High betweenness centrality (0.143) - this node is a cross-community bridge._
- **Why does `next` connect `next` to `AppError`, `package.json`, `Skeleton`, `getSql`, `login/page.tsx`, `lib/format.ts`, `audit/page.tsx`, `schedule.ts`, `profile/actions.ts`, `api/errors.ts`, `lucide-react`, `offset.ts`, `leave-calendar/types.ts`, `vitest`, `provider.ts`, `resolutions/page.tsx`, `contract.test.ts`, `session.ts`, `work-requests/actions.ts`, `login/actions.ts`, `reset/route.ts`, `users/actions.ts`, `PageHeader`, `getSession`, `decide.test.ts`, `roles.ts`, `cn`, `mock/store.ts`, `analytics/page.tsx`, `theme.ts`, `propose-dialog.tsx`, `getSettingsDeps`, `profile/page.tsx`, `profile.test.ts`, `heartbeat-route.test.ts`, `api.test.ts`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **Why does `cn()` connect `cn` to `resolution-card.tsx`, `Button`, `analytics/page.tsx`, `lucide-react`, `propose-dialog.tsx`, `leave-calendar/types.ts`, `Skeleton`, `profile/page.tsx`, `lib/format.ts`, `audit/page.tsx`, `Coding Standards — LeaveTrack`, `resolutions/page.tsx`, `request-form.tsx`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._
- **What connects `@commitlint/config-conventional`, `uvx`, `nexus-mcp` to the rest of the system?**
  _1247 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Business Requirements Document — LeaveTrack v1.0` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._
- **Should `identity-changes/memory-store.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11182795698924732 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.05714285714285714 - nodes in this community are weakly interconnected._