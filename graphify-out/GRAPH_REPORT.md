# Graph Report - leave-track  (2026-12-01)

## Corpus Check
- 526 files · ~278,840 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 6, .csv 2, .example 1)

## Summary
- 2977 nodes · 10049 edges · 153 communities (131 shown, 22 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 182 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1407562a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Business Requirements Document — LeaveTrack v1.0
- repository.ts
- ADR-LeaveTrack-E001 — Auth & Session Strategy
- Product Requirements Document — LeaveTrack v1.0
- package.json
- Architecture Document — LeaveTrack v1.0
- compilerOptions
- devDependencies
- dependencies
- scripts
- components.json
- Button
- Step 3: Review
- /epav
- Steps
- Review Checklist
- Review Checklist
- Review Checklist
- Review Checklist
- conflict-exceptions.test.ts
- Review Checklist
- Review Checklist
- Review Checklist
- Review Checklist
- Steps
- LeaveTrack UI — Design System
- Steps
- Steps
- postgres-repository.ts
- .prettierrc.json
- pr-verifier.md
- Steps
- Steps
- nexus
- extends
- postcss.config.mjs
- work-requests/validation.ts
- recoverySchedule
- cookie-io.ts
- getSession
- env.ts
- provider.ts
- leave-requests/business-days.test.ts
- work-request-list.tsx
- work-requests/types.ts
- local-only.mjs
- Prove the test can fail (from TASK-010)
- logger.ts
- notifications/index.ts
- AppError
- Database
- implement-api-route.md
- implement-ui-component.md
- write-migration.md
- day-kind.ts
- PageHeader
- action-errors.test.ts
- formatDays
- work-requests.test.ts
- resolutions/validation.ts
- e2e/helpers.ts
- login/actions.ts
- invite-user.mjs
- vercel.json
- Revision v1.1 — EPIC 2 (2026-11-26)
- tokens.test.ts
- vitest
- next
- local-scripts.test.ts
- openapi.test.ts
- data/types.ts
- next.config.ts
- Steps
- cn
- ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR
- respond.test.ts
- openapi.ts
- decide.test.ts
- session.ts
- roles.ts
- schedule.ts
- auth.spec.ts
- Coding Standards — LeaveTrack
- balance-writers.test.ts
- createTestDb
- nudges.test.ts
- schemas.ts
- @playwright/test
- idle-session-guard.tsx
- password-login-form.tsx
- getAuthProvider
- login/page.tsx
- notifications/types.ts
- holidays/actions.ts
- contract.test.ts
- (app)/layout.tsx
- accessible-calendar.md
- store.test.ts
- User
- session.test.ts
- set-task-status.test.ts
- Project Instructions
- resolutions/types.ts
- resolutions/postgres-store.ts
- mobile-nav.tsx
- settings/service.ts
- ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar
- resolutions/page.tsx
- work-requests.spec.ts
- ADR-LeaveTrack-E011 — HR Settings
- Steps
- audit/page.tsx
- ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash)
- memory.ts
- signInAs
- conflicts.ts
- LeaveTrack UI glossary
- user-menu.tsx
- ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts
- Postgres guards and backfills (learned in TASK-059)
- ref_node_path
- profile/index.ts
- lucide-react
- app-shell.tsx
- /scaffold
- AGENTS.md — LeaveTrack
- ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox
- Role
- set-task-status.mjs
- ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions
- cancel-request.spec.ts
- Backlog (deferred, owner = Day 1 team)
- local-env.mjs
- resolutions/memory-store.ts
- ADR-LeaveTrack-E012 — User Administration
- ResolutionStore
- ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port
- zod
- heartbeat-route.test.ts
- settings/route.test.ts

## God Nodes (most connected - your core abstractions)
1. `AppError` - 133 edges
2. `cn()` - 118 edges
3. `vitest` - 109 edges
4. `next` - 105 edges
5. `getSession` - 90 edges
6. `Button()` - 78 edges
7. `ok()` - 70 edges
8. `createTestDb()` - 62 edges
9. `lucide-react` - 58 edges
10. `formatDays()` - 56 edges

## Surprising Connections (you probably didn't know these)
- `Measure layout only after it settles (from TASK-055)` --references--> `FormControl()`  [INFERRED]
  knowledge/patterns/implement-and-test.md → components/ui/form.tsx
- `Layout & breakpoints` --references--> `Sheet()`  [INFERRED]
  knowledge/design-system.md → components/ui/sheet.tsx
- `Testing` --references--> `seriousA11yViolations()`  [INFERRED]
  knowledge/rules/coding-standards.md → e2e/helpers.ts
- `API route handlers` --references--> `withErrorHandler()`  [INFERRED]
  knowledge/rules/coding-standards.md → lib/api/with-error-handler.ts
- `Security changes` --references--> `safeRedirectPath()`  [INFERRED]
  docs/arch-docs/ARCH-LeaveTrack-v1.0.md → lib/auth/roles.ts

## Import Cycles
- None detected.

## Communities (153 total, 22 thin omitted)

### Community 0 - "Business Requirements Document — LeaveTrack v1.0"
Cohesion: 0.09
Nodes (21): Additional Functional Requirements, Additional Risks, Additional Stakeholder Concerns, Additional Success Criteria, Assumptions, Business Context, Business Requirements Document — LeaveTrack v1.0, Constraints (+13 more)

### Community 1 - "repository.ts"
Cohesion: 0.08
Nodes (29): Database, utcDay(), utcMonthBounds(), withinUtcDays(), byId(), ratesNow(), toView(), typeOf() (+21 more)

### Community 2 - "ADR-LeaveTrack-E001 — Auth & Session Strategy"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E001 — Auth & Session Strategy, Consequences, Context, Decision, Options Considered

### Community 3 - "Product Requirements Document — LeaveTrack v1.0"
Cohesion: 0.17
Nodes (11): Business Rules (EPIC 2), Non-Functional Requirements, Non-Functional Requirements (additions), Out of Scope, Out of Scope (additions), Product Requirements Document — LeaveTrack v1.0, Revision v1.1 — EPIC 2 (2026-11-26), User Roles (+3 more)

### Community 4 - "package.json"
Cohesion: 0.06
Nodes (32): description, engines, node, @commitlint/config-conventional, name, private, version, @axe-core/playwright (+24 more)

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
Cohesion: 0.09
Nodes (22): dependencies, class-variance-authority, clsx, geist, @hookform/resolvers, lucide-react, next, pino (+14 more)

### Community 9 - "scripts"
Cohesion: 0.07
Nodes (28): scripts, build, db:check:local, db:migrate:local, db:push:hosted, db:reset, db:reset:local, db:seed:auth (+20 more)

### Community 10 - "components.json"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 11 - "Button"
Cohesion: 0.13
Nodes (56): forgotPasswordAction(), DecisionDialog(), confirm(), handleOpenChange(), DecisionDialogProps, ForgotPasswordForm(), SetPasswordForm(), HolidayDialog() (+48 more)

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

### Community 19 - "conflict-exceptions.test.ts"
Cohesion: 0.07
Nodes (35): Holiday, HOLIDAY_KINDS, toAppError(), memoryHolidayStore, Row, toHoliday(), HolidayDeps, HolidayStore (+27 more)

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

### Community 25 - "LeaveTrack UI — Design System"
Cohesion: 0.12
Nodes (15): Backlog, Color tokens, Components, Core, Dark theme (TASK-047), Iconography, Layout & breakpoints, Leave types (+7 more)

### Community 26 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Orient with your knowledge graph (if one exists), 2 — Load context in priority order, 3 — Output this summary, nothing else, 4 — Stop, Arguments, /evaluate, Steps

### Community 27 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Blast radius check, 2 — Write the implementation blueprint, 3 — State constraints, 4 — Stop and wait, /plan, Prerequisite, Steps

### Community 28 - "postgres-repository.ts"
Cohesion: 0.09
Nodes (38): applyRecoveries(), availableForRequest(), buildBalanceSummaries(), PendingRange, createPostgresRepository(), listWorkRequests(), toUser(), UserRow (+30 more)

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

### Community 36 - "work-requests/validation.ts"
Cohesion: 0.22
Nodes (8): CONFLICT_DISPOSITIONS, WORK_COMPENSATIONS, DecideWorkRequestSchema, ProcessPayrollSchema, RecordConflictExceptionSchema, SubmitWorkRequestInput, SubmitWorkRequestSchema, WORK_REQUEST_MAX_DAYS_BACK

### Community 37 - "recoverySchedule"
Cohesion: 0.39
Nodes (6): clampAmounts(), fromCents(), recoverySchedule(), toCents(), applyAmounts(), event()

### Community 38 - "cookie-io.ts"
Cohesion: 0.09
Nodes (17): ADR-LeaveTrack-E004 — Real Authentication: Supabase Auth with signed sessions, Consequences, Context, Decision, Options considered, CookieIO, CookieJar, CookieToSet (+9 more)

### Community 39 - "getSession"
Cohesion: 0.09
Nodes (41): POST, POST, GET, NO_STORE, POST, POST, PUT, GET (+33 more)

### Community 40 - "env.ts"
Cohesion: 0.07
Nodes (32): ASSETS, dynamic, GET, notFound(), POST(), tokenMatches(), ADR-LeaveTrack-E002 — Monthly Accrual: Idempotency, Catch-up, and Triggering, Consequences (+24 more)

### Community 41 - "provider.ts"
Cohesion: 0.10
Nodes (21): ForgotPasswordState, SESSION_COOKIE, ChangePasswordResult, EmailLinkType, mockAuthProvider, NO_PROVIDER_SESSION, ProviderResult, sessionTokens (+13 more)

### Community 42 - "leave-requests/business-days.test.ts"
Cohesion: 0.04
Nodes (85): Backend standards, Implementation note (TASK-030), Time-shift probe: find tests that depend on today's date (from TASK-027), daysBefore(), todayUtc(), atomically(), DayCountRule, LeaveRequest (+77 more)

### Community 43 - "work-request-list.tsx"
Cohesion: 0.10
Nodes (28): ApprovalsPage(), metadata, metadata, PayrollPage(), NotificationBell(), NotificationList(), Props, PayrollTable() (+20 more)

### Community 44 - "work-requests/types.ts"
Cohesion: 0.08
Nodes (19): CancelOutcome, ChargingLeave, DecideOutcome, NewConflictException, NewWorkRequest, ProcessOutcome, WorkRequestStore, ConflictDisposition (+11 more)

### Community 45 - "local-only.mjs"
Cohesion: 0.19
Nodes (18): listAllAuthUsers(), LOCAL_DEV_PASSWORD, main(), planSeed(), pushArgs(), assertLocal(), exitWith(), LocalOnlyError (+10 more)

### Community 46 - "Prove the test can fail (from TASK-010)"
Cohesion: 0.07
Nodes (26): "Authorize before any database access" — prove it with a repository spy (from TASK-015), Browser e2e recipe (from TASK-016), Changing tooling versions: diff the resolved config, measure before thresholding (from TASK-021), Check auth changes with a REAL sign-in, and suspect a stale `next dev` (found in TASK-043), Cross-cutting invariants: matrix + writer registry (from TASK-018), Defense in depth for "exactly once" writes (from TASK-014), e2e: switching users must unload the old pages first (found in TASK-061), Fail-closed configuration: test build time and runtime separately (from TASK-019) (+18 more)

### Community 48 - "logger.ts"
Cohesion: 0.19
Nodes (20): proposeResolutionAction(), resolutionTransitionAction(), Transition, logNotifier, Logger, finalizeResolution(), reproposeResolution(), failureToError() (+12 more)

### Community 50 - "notifications/index.ts"
Cohesion: 0.31
Nodes (6): NudgeDeps, createPostgresNotificationReadStore(), MarkReadDeps, MarkReadSchema, memoryNotificationReadStore, NotificationReadStore

### Community 52 - "AppError"
Cohesion: 0.15
Nodes (29): POST, POST, PATCH, GET, POST, createUserAction(), deactivateUserAction(), reactivateUserAction() (+21 more)

### Community 53 - "Database"
Cohesion: 0.06
Nodes (31): Accrual job (TASK-017), API documentation (TASK-057), Approvals (TASK-026), Balance history (TASK-029), Database, Day 1 hand-off notes, Environment, Holiday / rest day work (TASK-038 Phase B) (+23 more)

### Community 57 - "day-kind.ts"
Cohesion: 0.17
Nodes (18): businessDates(), businessDays(), isWeekend(), utc(), ChargeableLeave, HolidayHistory, leaveChargedDates(), leaveChargesDate() (+10 more)

### Community 58 - "PageHeader"
Cohesion: 0.11
Nodes (40): BalancePage(), metadata, DashboardPage(), metadata, StatCard(), HolidaysPage(), metadata, Loading() (+32 more)

### Community 59 - "action-errors.test.ts"
Cohesion: 0.14
Nodes (11): getSession, input, service, appFiles, code(), files(), rel(), root (+3 more)

### Community 60 - "formatDays"
Cohesion: 0.11
Nodes (57): ApprovalQueue(), ApprovalQueueProps, BalanceHint(), ActionBadge(), AuditTable(), ACTION_LABEL, actor(), balanceChange() (+49 more)

### Community 62 - "work-requests.test.ts"
Cohesion: 0.03
Nodes (96): applyRecoveries(), memoryAccrualStore, currentPeriod(), monthsToAccrue(), nextPeriod(), createPostgresAccrualStore(), MAX_CATCH_UP_MONTHS, runMonthlyAccrual() (+88 more)

### Community 63 - "resolutions/validation.ts"
Cohesion: 0.17
Nodes (10): days, DeclineResolutionSchema, FinalizeResolutionInput, FinalizeResolutionSchema, ProposeResolutionInput, ProposeResolutionSchema, ReproposeResolutionInput, ReproposeResolutionSchema (+2 more)

### Community 64 - "e2e/helpers.ts"
Cohesion: 0.19
Nodes (19): OPERATIONS, expectNoHorizontalOverflow(), expectNotUnderHeader(), expectSelectsNotClipped(), expectTapTargets(), expectVisibleFocus(), focusedLabel(), focusIndicatorChange() (+11 more)

### Community 66 - "login/actions.ts"
Cohesion: 0.16
Nodes (24): MockLoginSchema, next, passwordLoginAction(), PasswordLoginSchema, clientIp(), digest(), isSignInThrottled(), MAX_FAILURES_PER_EMAIL (+16 more)

### Community 67 - "invite-user.mjs"
Cohesion: 0.24
Nodes (8): postgres, @supabase/supabase-js, Email, inviteUser(), main(), MESSAGES, hostOf(), USER

### Community 69 - "Revision v1.1 — EPIC 2 (2026-11-26)"
Cohesion: 0.12
Nodes (16): API additions (planned), API Design (selected), Architecture Document — LeaveTrack v1.0, Considered and not adopted, Data Model, Data model additions (planned), Deployment changes, Deployment Topology (+8 more)

### Community 70 - "tokens.test.ts"
Cohesion: 0.25
Nodes (7): contrast(), css, dark, light, luminance(), PAIRS, systemDark

### Community 71 - "vitest"
Cohesion: 0.04
Nodes (62): B30 — PGlite lifecycle and CI memory (2026-11-26), USER_IDS, mockRepository, memorySubmitStore, @electric-sql/pglite, vitest, getEmployeeAuditHistory, getSession (+54 more)

### Community 72 - "next"
Cohesion: 0.08
Nodes (45): GET, dynamic, GET, dynamic, GET, GET, handler(), POST (+37 more)

### Community 74 - "local-scripts.test.ts"
Cohesion: 0.20
Nodes (9): LOCAL_HOSTS, EXCLUDED_SERVICES, run(), SECRET_VALUES, stub, stub, LOCAL_STATUS, makeStub() (+1 more)

### Community 75 - "openapi.test.ts"
Cohesion: 0.08
Nodes (23): BalanceSummarySchema, ErrorCodeSchema, LeaveRequestViewSchema, ResolutionViewSchema, TeamRequestViewSchema, SessionTiming, AccrualResult, CancelLeaveRequestResult (+15 more)

### Community 76 - "data/types.ts"
Cohesion: 0.05
Nodes (51): accrualRuns, auditLog, BALANCE_ROWS, baseline(), holidays, LAST_ACCRUAL_AT, leaveBalances, leavePolicyVersions (+43 more)

### Community 77 - "next.config.ts"
Cohesion: 0.50
Nodes (3): csp, nextConfig, securityHeaders

### Community 79 - "Steps"
Cohesion: 0.22
Nodes (8): 0 — Run code review first, 1 — Gather context, 2 — Draft the PR, 3 — Push and open the PR, 4 — Output, /create-pr, Steps, When to use

### Community 80 - "cn"
Cohesion: 0.08
Nodes (39): DateRangeField(), leaveTypeMeta, EMPTY, localToday(), RequestForm(), RequestFormProps, shiftLocalDate(), AvatarBadge() (+31 more)

### Community 81 - "ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR, Consequences, Context, Decision, Implementation note (TASK-026)

### Community 82 - "respond.test.ts"
Cohesion: 0.11
Nodes (21): writeResolutionResponse(), memoryResolutionStore, createPostgresResolutionStore(), earliestRecoveryStart(), selectResolutionView(), Backend, HR, memory() (+13 more)

### Community 83 - "openapi.ts"
Cohesion: 0.13
Nodes (21): buildOpenApiDocument(), ComponentName, COMPONENTS, COOKIE, errors(), input(), JsonSchema, parameters() (+13 more)

### Community 84 - "decide.test.ts"
Cohesion: 0.12
Nodes (15): ANA, audit(), balance(), BEN, CARLA, decide(), MAYA, R (+7 more)

### Community 85 - "session.ts"
Cohesion: 0.12
Nodes (32): POST, POST, GET, POST, POST, POST, cancelWorkRequestAction(), decideWorkRequestAction() (+24 more)

### Community 87 - "roles.ts"
Cohesion: 0.08
Nodes (30): proxyCookieIO(), canAccess(), isPublicPath(), isRole(), matches(), MAX_REDIRECT_LENGTH, NEVER_REDIRECT_TO, PUBLIC_PATHS (+22 more)

### Community 88 - "schedule.ts"
Cohesion: 0.11
Nodes (26): POST, POST, expired, fail(), Failure, policyHistoryAction(), schedulePolicyAction(), withdrawPolicyAction() (+18 more)

### Community 89 - "auth.spec.ts"
Cohesion: 0.11
Nodes (25): acceptInvite(), admin, anon, DEV_NOTICE_TEXT, env, noSession, sql, assertTestEmail() (+17 more)

### Community 90 - "Coding Standards — LeaveTrack"
Cohesion: 0.18
Nodes (10): API route handlers, Coding Standards — LeaveTrack, Dependencies, Hard-won rules (from Day 0 VALIDATE), Logging, Next.js 16, Testing, TypeScript (+2 more)

### Community 92 - "balance-writers.test.ts"
Cohesion: 0.31
Nodes (8): appFiles, files(), MOCK_FIELD, normalise(), root, Table, writersOf(), writesTable()

### Community 93 - "createTestDb"
Cohesion: 0.13
Nodes (28): createPostgresHolidayStore(), createPostgresCancelStore(), createPostgresDecideStore(), createPostgresSubmitStore(), createPostgresUserAdminStore(), postgres(), createTestDb(), postgresBackend() (+20 more)

### Community 94 - "nudges.test.ts"
Cohesion: 0.13
Nodes (20): ACCRUAL_DUE_BY_DAY, APPROVAL_NUDGE_AFTER_DAYS, memoryNudgeStore, nudgeClock(), NudgeResult, NudgeStore, createPostgresNudgeStore(), RESOLUTION_NUDGE_WITHIN_HOURS (+12 more)

### Community 95 - "schemas.ts"
Cohesion: 0.08
Nodes (23): adminUser, AuditEventSchema, AuditRequestRecordSchema, DecideWarningSchema, epochSeconds, HolidaySchema, isoDate, isoTimestamp (+15 more)

### Community 96 - "@playwright/test"
Cohesion: 0.20
Nodes (6): E2E_CRON_SECRET, assertPortFree(), probePort(), mobile, local, @playwright/test

### Community 97 - "idle-session-guard.tsx"
Cohesion: 0.09
Nodes (47): APPLY — Generate the CSV(s) programmatically, Arguments, /dev-tasks-planner, EVALUATE — Read the source material and the real repo state, Every `Blocked` row cites the exact reason and states the fallback, Every `Done` row states its own Day-1 forward path, Every task cites the project's own established patterns by name, not generic prose, File structure and exact schema (+39 more)

### Community 98 - "password-login-form.tsx"
Cohesion: 0.22
Nodes (20): LoginState, AuditFilters(), AuditFiltersProps, LoginForm(), LoginFormProps, MockUserOption, ROLE_ORDER, PasswordLoginForm() (+12 more)

### Community 99 - "getAuthProvider"
Cohesion: 0.15
Nodes (22): Security rules, GET, setPasswordAction(), SetPasswordState, dynamic, metadata, SetPasswordPage(), endSessionAction() (+14 more)

### Community 100 - "login/page.tsx"
Cohesion: 0.13
Nodes (18): HIGHLIGHTS, LoginPage(), metadata, NOTICES, signedOutNotice(), SignedOutBroadcast(), DEV_LOGIN_HOSTS, DevAccount (+10 more)

### Community 102 - "notifications/types.ts"
Cohesion: 0.11
Nodes (17): AccrualMissedPayload, NOTIFICATION_TYPES, NotificationBase, NotificationType, RequestCancelledPayload, RequestDecidedPayload, RequestReminderPayload, RequestSubmittedPayload (+9 more)

### Community 103 - "holidays/actions.ts"
Cohesion: 0.17
Nodes (16): POST, GET, POST, addHolidayAction(), removeHolidayAction(), run(), confirm(), getHolidayDeps() (+8 more)

### Community 104 - "contract.test.ts"
Cohesion: 0.10
Nodes (20): AccrualResultSchema, CancelLeaveRequestResultSchema, DecideLeaveRequestResultSchema, EmployeeAuditHistorySchema, HealthSchema, MarkReadResultSchema, MyLeaveContextSchema, ProposeResolutionResultSchema (+12 more)

### Community 105 - "(app)/layout.tsx"
Cohesion: 0.19
Nodes (15): AuthenticatedLayout(), metadata, RootLayout(), viewport, AppShell(), Toaster(), isProduction, htmlClassFor() (+7 more)

### Community 107 - "store.test.ts"
Cohesion: 0.23
Nodes (10): createMemoryRateLimitStore(), globalForRateLimit, memoryRateLimitStore, createPostgresRateLimitStore(), BUCKET_SECONDS, bucketStart(), RateLimitStore, RETAIN_SECONDS (+2 more)

### Community 108 - "User"
Cohesion: 0.12
Nodes (14): User, byId(), change(), dbError(), event(), guard(), memoryUserAdminStore, Row (+6 more)

### Community 109 - "session.test.ts"
Cohesion: 0.11
Nodes (24): renewSessionToken(), getSessionSecret(), globalForSession, isClaims(), MAX_TOKEN_LENGTH, newSessionId(), renewClaims(), SessionClaims (+16 more)

### Community 110 - "set-task-status.test.ts"
Cohesion: 0.29
Nodes (3): dir, root, script

### Community 111 - "Project Instructions"
Cohesion: 0.22
Nodes (8): Codebase Exploration, Completion Summary, Graphify Integration, Implementation Guidelines, Project Context, Project Instructions, Project-Specific Decisions, Testing and Validation

### Community 112 - "resolutions/types.ts"
Cohesion: 0.15
Nodes (14): MockRecovery, MockResolution, MockResolutionEvent, monthlyDeduction(), OPEN_RESOLUTION_STATUSES, RESOLUTION_EVENT_ACTIONS, ResolutionEventAction, ResolutionEventView (+6 more)

### Community 113 - "resolutions/postgres-store.ts"
Cohesion: 0.16
Nodes (14): writeResolutionProposed(), Context, event(), insertProposal(), Locked, cents(), checkSplit(), ExpireResult (+6 more)

### Community 114 - "mobile-nav.tsx"
Cohesion: 0.33
Nodes (10): MobileNav(), Sheet(), SheetContent(), SheetDescription(), SheetFooter(), SheetHeader(), SheetOverlay(), SheetPortal() (+2 more)

### Community 115 - "settings/service.ts"
Cohesion: 0.19
Nodes (13): readSettings(), SETTING_CHANGES_LIMIT, settingDefaults(), SettingsDeps, SettingsStore, SETTING_DEFINITIONS, SETTING_KEYS, SettingChange (+5 more)

### Community 116 - "ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar, Consequences, Context, Decision

### Community 117 - "resolutions/page.tsx"
Cohesion: 0.33
Nodes (8): declinedItems(), metadata, ResolutionsPage(), DeclinedItem, parseResolutionTab(), RESOLUTION_TABS, ResolutionTab, ResolutionTabs()

### Community 118 - "work-requests.spec.ts"
Cohesion: 0.17
Nodes (7): future(), MONTHS, pickRange(), WEEKDAYS, SAT, SUN, TUE

### Community 119 - "ADR-LeaveTrack-E011 — HR Settings"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E011 — HR Settings, Consequences, Context, Decision

### Community 120 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Inspect changes, 2 — Stage deliberately, 3 — Write the commit message, 4 — Confirm, /commit, Steps, When to use

### Community 121 - "audit/page.tsx"
Cohesion: 0.17
Nodes (19): AuditPage(), metadata, one(), metadata, SettingsPage(), metadata, UsersPage(), ALL_EMPLOYEES (+11 more)

### Community 122 - "ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash)"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash), Consequences, Context, Decision

### Community 123 - "memory.ts"
Cohesion: 0.32
Nodes (12): canDecide(), append(), writeConflictExceptionMemory(), writeRequestCancelledMemory(), writeRequestDecidedMemory(), writeRequestSubmittedMemory(), writeResolutionResponseMemory(), writeWorkRequestDecidedMemory() (+4 more)

### Community 124 - "signInAs"
Cohesion: 0.26
Nodes (7): signInAs(), dialog(), expectDialogFits(), guardReady(), openSignedIn(), proposed(), samInDeficit()

### Community 125 - "conflicts.ts"
Cohesion: 0.50
Nodes (7): hasKeepBothException(), isLive(), memoryChargingLeave(), memoryCoveringLeave(), memoryLeaveCharges(), memoryWorkConflictFor(), workRequestViews()

### Community 126 - "LeaveTrack UI glossary"
Cohesion: 0.29
Nodes (6): LeaveTrack UI glossary, Profile (TASK-044), Settings names (TASK-040), Strings reviewed (TASK-062), Terms, User administration (TASK-043)

### Community 127 - "user-menu.tsx"
Cohesion: 0.16
Nodes (19): setThemeAction(), THEME_LABEL, UserMenu(), UserMenuProps, Avatar(), AvatarFallback(), DropdownMenu(), DropdownMenuCheckboxItem() (+11 more)

### Community 128 - "ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts, Consequences, Context, Decision

### Community 129 - "Postgres guards and backfills (learned in TASK-059)"
Cohesion: 0.29
Nodes (6): A BEFORE INSERT trigger sees the proposed row of an upsert, A rule across two tables: lock per owner, then check (TASK-060), Link an append-only table without an UPDATE, Never edit a migration once it may have run anywhere (TASK-040), Postgres guards and backfills (learned in TASK-059), Re-check under a lock: insert first, then lock

### Community 130 - "ref_node_path"
Cohesion: 0.11
Nodes (9): METRICS, rows, dir, script, files(), root, git(), ignored() (+1 more)

### Community 131 - "profile/index.ts"
Cohesion: 0.50
Nodes (3): memoryProfileStore, createPostgresProfileStore(), ProfileStore

### Community 132 - "lucide-react"
Cohesion: 0.35
Nodes (7): AppError(), ForbiddenPage(), metadata, NotFound(), StatusScreen(), StatusScreenProps, lucide-react

### Community 133 - "app-shell.tsx"
Cohesion: 0.27
Nodes (7): dynamic, ForgotPasswordPage(), metadata, AppShellProps, Brand(), ROLE_ACCENT, Theme

### Community 134 - "/scaffold"
Cohesion: 0.25
Nodes (7): APPLY — Generate the Complete Boilerplate, Ecosystem reference, EVALUATE — Understand the Architecture and Design, PLAN — Boilerplate + UI Shell + Project Rules, Prerequisites, /scaffold, VALIDATE — Validate Infrastructure + Design Fidelity

### Community 135 - "AGENTS.md — LeaveTrack"
Cohesion: 0.22
Nodes (8): AGENTS.md — LeaveTrack, Frontend standards, Git conventions, Project, Quality gates (must pass before merge), Stack, Task tracking, Where things go

### Community 136 - "ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox"
Cohesion: 0.25
Nodes (5): ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox, Consequences, Context, Decision, Implementation note (TASK-037) — in-app nudges; email split out to TASK-058

### Community 137 - "Role"
Cohesion: 0.33
Nodes (8): activeHref(), NAV_ITEMS, NavItem, navItemsFor(), GROUP_LABEL, SidebarNav(), SidebarNavProps, Role

### Community 139 - "set-task-status.mjs"
Cohesion: 0.20
Nodes (6): RFC-4180, matches, previous, STATUSES, [taskId, status, csvArg], temp

### Community 141 - "ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions"
Cohesion: 0.25
Nodes (5): ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions, Consequences, Context, Decision, Implementation note (TASK-029)

### Community 143 - "Backlog (deferred, owner = Day 1 team)"
Cohesion: 0.25
Nodes (7): enlargeText(), Backlog (deferred, owner = Day 1 team), Coverage baseline (TASK-021, 2026-11-26), EPIC 2 planning (2026-11-26), Fixed in VALIDATE, Retro — Day 0 scaffold (2026-11-24), What went well

### Community 144 - "local-env.mjs"
Cohesion: 0.39
Nodes (6): isLocalUrl(), main(), managedValues(), planEnvFile(), unquote(), URL_KEYS

### Community 145 - "resolutions/memory-store.ts"
Cohesion: 0.43
Nodes (4): writeResolutionProposedMemory(), assertNoOpen(), event(), insertProposal()

### Community 146 - "ADR-LeaveTrack-E012 — User Administration"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E012 — User Administration, Consequences, Context, Decision

### Community 148 - "ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port, Consequences, Context, Decision, Options considered

### Community 149 - "zod"
Cohesion: 0.33
Nodes (5): ROLES, CreateUserSchema, DeactivateUserSchema, UpdateUserSchema, zod

### Community 150 - "heartbeat-route.test.ts"
Cohesion: 0.40
Nodes (3): ErrorEnvelopeSchema, SessionTimingSchema, jar

### Community 151 - "settings/route.test.ts"
Cohesion: 0.40
Nodes (3): ctx, getSession, svc

## Knowledge Gaps
- **955 isolated node(s):** `@commitlint/config-conventional`, `uvx`, `nexus-mcp`, `semi`, `singleQuote` (+950 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1186 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **22 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `repository.ts`, `ref_node_path`, `package.json`, `conflict-exceptions.test.ts`, `heartbeat-route.test.ts`, `settings/route.test.ts`, `postgres-repository.ts`, `recoverySchedule`, `cookie-io.ts`, `env.ts`, `provider.ts`, `leave-requests/business-days.test.ts`, `work-request-list.tsx`, `logger.ts`, `AppError`, `day-kind.ts`, `action-errors.test.ts`, `formatDays`, `work-requests.test.ts`, `login/actions.ts`, `invite-user.mjs`, `tokens.test.ts`, `next`, `local-scripts.test.ts`, `openapi.test.ts`, `data/types.ts`, `cn`, `respond.test.ts`, `decide.test.ts`, `session.ts`, `roles.ts`, `schedule.ts`, `auth.spec.ts`, `balance-writers.test.ts`, `createTestDb`, `nudges.test.ts`, `idle-session-guard.tsx`, `login/page.tsx`, `holidays/actions.ts`, `contract.test.ts`, `(app)/layout.tsx`, `store.test.ts`, `session.test.ts`, `set-task-status.test.ts`?**
  _High betweenness centrality (0.114) - this node is a cross-community bridge._
- **Why does `next` connect `next` to `lucide-react`, `app-shell.tsx`, `package.json`, `Role`, `heartbeat-route.test.ts`, `settings/route.test.ts`, `cookie-io.ts`, `getSession`, `env.ts`, `provider.ts`, `work-request-list.tsx`, `logger.ts`, `AppError`, `PageHeader`, `formatDays`, `login/actions.ts`, `vitest`, `next.config.ts`, `decide.test.ts`, `session.ts`, `roles.ts`, `schedule.ts`, `password-login-form.tsx`, `getAuthProvider`, `login/page.tsx`, `holidays/actions.ts`, `contract.test.ts`, `(app)/layout.tsx`, `session.test.ts`, `resolutions/page.tsx`, `audit/page.tsx`, `user-menu.tsx`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **Why does `AppError` connect `AppError` to `login/actions.ts`, `getAuthProvider`, `getSession`, `next`, `holidays/actions.ts`, `leave-requests/business-days.test.ts`, `vitest`, `logger.ts`, `notifications/index.ts`, `conflict-exceptions.test.ts`, `settings/service.ts`, `session.ts`, `decide.test.ts`, `settings/route.test.ts`, `schedule.ts`, `work-requests.test.ts`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **What connects `@commitlint/config-conventional`, `uvx`, `nexus-mcp` to the rest of the system?**
  _955 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Business Requirements Document — LeaveTrack v1.0` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._
- **Should `repository.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08076923076923077 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06060606060606061 - nodes in this community are weakly interconnected._