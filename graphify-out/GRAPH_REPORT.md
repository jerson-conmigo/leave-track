# Graph Report - leave-track  (2026-12-01)

## Corpus Check
- 472 files · ~256,200 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 6, .csv 2, .example 1)

## Summary
- 2754 nodes · 8974 edges · 136 communities (117 shown, 19 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 161 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0ffc2ed3`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Business Requirements Document — LeaveTrack v1.0
- login/actions.ts
- ADR-LeaveTrack-E001 — Auth & Session Strategy
- Product Requirements Document — LeaveTrack v1.0
- package.json
- Architecture Document — LeaveTrack v1.0
- compilerOptions
- devDependencies
- dependencies
- scripts
- components.json
- postgres-repository.ts
- Step 3: Review
- /epav
- Steps
- Review Checklist
- Review Checklist
- Review Checklist
- Review Checklist
- request-form.tsx
- Review Checklist
- Review Checklist
- Review Checklist
- Review Checklist
- Steps
- formatDays
- Steps
- Steps
- resolution-visibility.test.ts
- .prettierrc.json
- pr-verifier.md
- Steps
- Steps
- nexus
- extends
- postcss.config.mjs
- repository.ts
- next
- adapter.ts
- data/types.ts
- env.ts
- provider.ts
- conflict-exceptions.test.ts
- cn
- store.test.ts
- local-only.mjs
- Prove the test can fail (from TASK-010)
- classify.ts
- contract.test.ts
- vitest
- Database
- implement-api-route.md
- implement-ui-component.md
- write-migration.md
- work-requests.test.ts
- schemas.ts
- action-errors.test.ts
- approval-queue.tsx
- balance-ledger.test.ts
- session-renewal.test.ts
- work-requests/postgres-store.ts
- Button
- work-requests/store.ts
- vercel.json
- Revision v1.1 — EPIC 2 (2026-11-26)
- tokens.test.ts
- date-range-field.tsx
- auth.spec.ts
- ref_node_path
- openapi.test.ts
- conflicts.ts
- next.config.ts
- Steps
- dev-accounts.ts
- ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR
- repository
- notifications/types.ts
- work-requests/actions.ts
- work-request-list.tsx
- resolutions/postgres-store.ts
- schedule.ts
- e2e/helpers.ts
- resolutions/store.ts
- balance-writers.test.ts
- resolution-expiry/route.ts
- logger.ts
- resolutions/validation.ts
- independence.test.ts
- idle-session-guard.tsx
- decide.test.ts
- e2e-supabase-harness.test.ts
- resolutions/types.ts
- openapi.ts
- ResolutionStore
- policies/route.test.ts
- repo-hygiene.test.ts
- accessible-calendar.md
- local-scripts.test.ts
- repositories.ts
- login/page.tsx
- roles.ts
- Project Instructions
- db/helpers.ts
- getAuthProvider
- resolutions/page.tsx
- recoverySchedule
- ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar
- app-shell.tsx
- heartbeat-route.test.ts
- Coding Standards — LeaveTrack
- Steps
- login-redirect.test.ts
- ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash)
- dashboard/page.tsx
- leave-request.ts
- ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions
- reset/route.ts
- invite-user.mjs
- ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts
- Postgres guards and backfills (learned in TASK-059)
- resolutions/memory-store.ts
- ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port
- AppError
- ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox
- getSession
- set-task-status.test.ts

## God Nodes (most connected - your core abstractions)
1. `cn()` - 118 edges
2. `AppError` - 104 edges
3. `vitest` - 102 edges
4. `next` - 91 edges
5. `Button()` - 71 edges
6. `getSession` - 71 edges
7. `ok()` - 58 edges
8. `createTestDb()` - 57 edges
9. `formatDays()` - 56 edges
10. `lucide-react` - 53 edges

## Surprising Connections (you probably didn't know these)
- `Measure layout only after it settles (from TASK-055)` --references--> `FormControl()`  [INFERRED]
  knowledge/patterns/implement-and-test.md → components/ui/form.tsx
- `Testing` --references--> `seriousA11yViolations()`  [INFERRED]
  knowledge/rules/coding-standards.md → e2e/helpers.ts
- `API route handlers` --references--> `withErrorHandler()`  [INFERRED]
  knowledge/rules/coding-standards.md → lib/api/with-error-handler.ts
- `Security changes` --references--> `safeRedirectPath()`  [INFERRED]
  docs/arch-docs/ARCH-LeaveTrack-v1.0.md → lib/auth/roles.ts
- `Day 1 hand-off notes` --references--> `LeaveRepository`  [INFERRED]
  README.md → lib/data/repositories.ts

## Import Cycles
- None detected.

## Communities (136 total, 19 thin omitted)

### Community 0 - "Business Requirements Document — LeaveTrack v1.0"
Cohesion: 0.09
Nodes (21): Additional Functional Requirements, Additional Risks, Additional Stakeholder Concerns, Additional Success Criteria, Assumptions, Business Context, Business Requirements Document — LeaveTrack v1.0, Constraints (+13 more)

### Community 1 - "login/actions.ts"
Cohesion: 0.18
Nodes (20): MockLoginSchema, next, passwordLoginAction(), PasswordLoginSchema, clientIp(), digest(), isSignInThrottled(), MAX_FAILURES_PER_EMAIL (+12 more)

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
Cohesion: 0.09
Nodes (22): dependencies, class-variance-authority, clsx, geist, @hookform/resolvers, lucide-react, next, pino (+14 more)

### Community 9 - "scripts"
Cohesion: 0.07
Nodes (28): scripts, build, db:check:local, db:migrate:local, db:push:hosted, db:reset, db:reset:local, db:seed:auth (+20 more)

### Community 10 - "components.json"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 11 - "postgres-repository.ts"
Cohesion: 0.09
Nodes (34): availableForRequest(), buildBalanceSummaries(), PendingRange, createPostgresRepository(), listWorkRequests(), UserRow, LeaveBalance, LeaveType (+26 more)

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

### Community 19 - "request-form.tsx"
Cohesion: 0.15
Nodes (20): LEAVE_TYPE_META, EMPTY, localToday(), RequestForm(), RequestFormProps, shiftLocalDate(), FormControl(), FormDescription() (+12 more)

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

### Community 25 - "formatDays"
Cohesion: 0.16
Nodes (27): BalancePage(), metadata, eventAmounts(), NotificationList(), Props, scheduledText(), confirm(), RecoverySchedule() (+19 more)

### Community 26 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Orient with your knowledge graph (if one exists), 2 — Load context in priority order, 3 — Output this summary, nothing else, 4 — Stop, Arguments, /evaluate, Steps

### Community 27 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Blast radius check, 2 — Write the implementation blueprint, 3 — State constraints, 4 — Stop and wait, /plan, Prerequisite, Steps

### Community 28 - "resolution-visibility.test.ts"
Cohesion: 0.09
Nodes (21): req(), resetMockDb(), calendarDays(), memory(), Backend, HR, memory(), notifier (+13 more)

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

### Community 36 - "repository.ts"
Cohesion: 0.12
Nodes (20): Database, utcDay(), utcMonthBounds(), withinUtcDays(), byId(), ratesNow(), toView(), typeOf() (+12 more)

### Community 37 - "next"
Cohesion: 0.09
Nodes (34): ASSETS, dynamic, GET, dynamic, GET, dynamic, GET, GET (+26 more)

### Community 38 - "adapter.ts"
Cohesion: 0.12
Nodes (12): CookieIO, CookieToSet, SESSION_MAX_AGE_SECONDS, AuthProvider, noCookies, supabaseAccount, clearProviderCookies(), createSupabaseServerClient() (+4 more)

### Community 39 - "data/types.ts"
Cohesion: 0.08
Nodes (20): AccrualRun, AUDIT_ACTIONS, AuditAction, AuditEntryView, AuditEvent, AuditHistoryFilter, AuditLogEntry, AuditRequestRecord (+12 more)

### Community 40 - "env.ts"
Cohesion: 0.10
Nodes (19): register(), DEPLOYED_APP_ENVS, DEPLOYED_VERCEL_ENVS, EnvSchema, IdleTimeoutMinutesSchema, isLocalUrl(), LOCAL_HOSTS, LOCAL_ONLY_WHEN_NOT_DEPLOYED (+11 more)

### Community 41 - "provider.ts"
Cohesion: 0.11
Nodes (19): LEGACY_SESSION_COOKIES, SESSION_COOKIE, sessionCookieOptions(), EmailLinkType, mockAuthProvider, NO_PROVIDER_SESSION, ProviderResult, renewSessionToken() (+11 more)

### Community 42 - "conflict-exceptions.test.ts"
Cohesion: 0.04
Nodes (92): Time-shift probe: find tests that depend on today's date (from TASK-027), daysBefore(), todayUtc(), LeaveRequest, toRequestView(), createPostgresHolidayStore(), CancelDeps, cancelLeaveRequest() (+84 more)

### Community 43 - "cn"
Cohesion: 0.10
Nodes (33): setThemeAction(), NotificationBell(), THEME_LABEL, UserMenu(), UserMenuProps, Avatar(), AvatarBadge(), AvatarFallback() (+25 more)

### Community 44 - "store.test.ts"
Cohesion: 0.22
Nodes (11): getRateLimitStore(), createMemoryRateLimitStore(), globalForRateLimit, memoryRateLimitStore, createPostgresRateLimitStore(), BUCKET_SECONDS, bucketStart(), RateLimitStore (+3 more)

### Community 45 - "local-only.mjs"
Cohesion: 0.13
Nodes (26): listAllAuthUsers(), LOCAL_DEV_PASSWORD, main(), planSeed(), pushArgs(), assertLocal(), exitWith(), isLocalUrl() (+18 more)

### Community 46 - "Prove the test can fail (from TASK-010)"
Cohesion: 0.08
Nodes (25): "Authorize before any database access" — prove it with a repository spy (from TASK-015), Browser e2e recipe (from TASK-016), Changing tooling versions: diff the resolved config, measure before thresholding (from TASK-021), Cross-cutting invariants: matrix + writer registry (from TASK-018), Defense in depth for "exactly once" writes (from TASK-014), e2e: switching users must unload the old pages first (found in TASK-061), Fail-closed configuration: test build time and runtime separately (from TASK-019), Headless browser tests with Radix overlays (+17 more)

### Community 48 - "classify.ts"
Cohesion: 0.28
Nodes (9): businessDates(), businessDays(), isWeekend(), utc(), classifyWorkDate(), HOLIDAY, WORK_CLASSIFICATIONS, WorkClassification (+1 more)

### Community 50 - "contract.test.ts"
Cohesion: 0.10
Nodes (21): AccrualResultSchema, CancelLeaveRequestResultSchema, DecideLeaveRequestResultSchema, EmployeeAuditHistorySchema, ErrorEnvelopeSchema, HealthSchema, MarkReadResultSchema, MyLeaveContextSchema (+13 more)

### Community 52 - "vitest"
Cohesion: 0.05
Nodes (57): accrualRuns, auditLog, BALANCE_ROWS, baseline(), holidays, LAST_ACCRUAL_AT, LEAVE_TYPE_IDS, leaveBalances (+49 more)

### Community 53 - "Database"
Cohesion: 0.07
Nodes (28): Accrual job (TASK-017), API documentation (TASK-057), Approvals (TASK-026), Balance history (TASK-029), Database, Day 1 hand-off notes, Environment, Holiday / rest day work (TASK-038 Phase B) (+20 more)

### Community 57 - "work-requests.test.ts"
Cohesion: 0.08
Nodes (27): Holiday, memoryHolidayStore, HolidayStore, AddHolidayInput, assertNotAccrued(), dbError(), memoryPolicyStore, createPostgresPolicyStore() (+19 more)

### Community 58 - "schemas.ts"
Cohesion: 0.10
Nodes (20): AuditEventSchema, AuditRequestRecordSchema, DecideWarningSchema, epochSeconds, HolidayListSchema, HolidaySchema, isoDate, isoTimestamp (+12 more)

### Community 59 - "action-errors.test.ts"
Cohesion: 0.20
Nodes (8): getSession, input, service, appFiles, code(), files(), rel(), root

### Community 60 - "approval-queue.tsx"
Cohesion: 0.18
Nodes (37): ApprovalQueue(), ApprovalQueueProps, BalanceHint(), ActionBadge(), AuditTable(), ACTION_LABEL, actor(), balanceChange() (+29 more)

### Community 62 - "balance-ledger.test.ts"
Cohesion: 0.06
Nodes (57): applyRecoveries(), memoryAccrualStore, currentPeriod(), monthsToAccrue(), nextPeriod(), applyRecoveries(), createPostgresAccrualStore(), AccrualDeps (+49 more)

### Community 63 - "session-renewal.test.ts"
Cohesion: 0.11
Nodes (24): APPLY — Generate the Complete Boilerplate, Ecosystem reference, EVALUATE — Understand the Architecture and Design, PLAN — Boilerplate + UI Shell + Project Rules, Prerequisites, /scaffold, VALIDATE — Validate Infrastructure + Design Fidelity, CookieJar (+16 more)

### Community 64 - "work-requests/postgres-store.ts"
Cohesion: 0.19
Nodes (11): writeConflictException(), writeResolutionResponse(), writeWorkRequestDecided(), writeWorkRequestSubmitted(), ExceptionRow, PAYROLL_COLUMNS, PayrollRow, toException() (+3 more)

### Community 66 - "Button"
Cohesion: 0.38
Nodes (8): AppError(), ForbiddenPage(), metadata, NotFound(), StatusScreen(), StatusScreenProps, Button(), lucide-react

### Community 67 - "work-requests/store.ts"
Cohesion: 0.11
Nodes (10): HolidayKind, CancelOutcome, ChargingLeave, DecideOutcome, NewConflictException, NewWorkRequest, ProcessOutcome, WorkRequestStore (+2 more)

### Community 69 - "Revision v1.1 — EPIC 2 (2026-11-26)"
Cohesion: 0.12
Nodes (15): API Design (selected), Architecture Document — LeaveTrack v1.0, Considered and not adopted, Data Model, Data model additions (planned), Deployment changes, Deployment Topology, EPIC 2 decisions (adopted 2026-11-26) (+7 more)

### Community 70 - "tokens.test.ts"
Cohesion: 0.25
Nodes (7): contrast(), css, dark, light, luminance(), PAIRS, systemDark

### Community 71 - "date-range-field.tsx"
Cohesion: 0.21
Nodes (15): DateRangeField(), CalendarHoliday, dayButtonLabel(), dayKind, dayKindLabel(), isoToLocalDate(), localDateToIso(), longDate() (+7 more)

### Community 72 - "auth.spec.ts"
Cohesion: 0.15
Nodes (18): acceptInvite(), admin, anon, DEV_NOTICE_TEXT, env, noSession, sql, assertTestEmail() (+10 more)

### Community 74 - "ref_node_path"
Cohesion: 0.09
Nodes (13): RFC-4180, METRICS, rows, matches, previous, STATUSES, [taskId, status, csvArg], temp (+5 more)

### Community 75 - "openapi.test.ts"
Cohesion: 0.08
Nodes (25): BalanceSummarySchema, ErrorCodeSchema, LeaveRequestViewSchema, ResolutionViewSchema, SessionTimingSchema, TeamRequestViewSchema, SessionTiming, AccrualResult (+17 more)

### Community 76 - "conflicts.ts"
Cohesion: 0.24
Nodes (13): ChargeableLeave, HolidayHistory, leaveChargedDates(), leaveChargesDate(), ms(), hasKeepBothException(), isLive(), memoryChargingLeave() (+5 more)

### Community 77 - "next.config.ts"
Cohesion: 0.50
Nodes (3): csp, nextConfig, securityHeaders

### Community 79 - "Steps"
Cohesion: 0.22
Nodes (8): 0 — Run code review first, 1 — Gather context, 2 — Draft the PR, 3 — Push and open the PR, 4 — Output, /create-pr, Steps, When to use

### Community 80 - "dev-accounts.ts"
Cohesion: 0.17
Nodes (10): DEV_LOGIN_HOSTS, DevAccount, devLoginAccountsEnabled(), isDevLoginHost(), LOCAL_DEV_PASSWORD, RawEnv, ROLE_ORDER, User (+2 more)

### Community 81 - "ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR, Consequences, Context, Decision, Implementation note (TASK-026)

### Community 82 - "repository"
Cohesion: 0.26
Nodes (8): POST, markNotificationsReadAction(), metadata, repository, getMarkReadDeps(), createPostgresNotificationReadStore(), markNotificationsRead(), NotificationReadStore

### Community 83 - "notifications/types.ts"
Cohesion: 0.05
Nodes (57): Approver, approverLabel(), canDecide(), hasApprover(), Person, append(), writeConflictExceptionMemory(), writeRequestCancelledMemory() (+49 more)

### Community 84 - "work-requests/actions.ts"
Cohesion: 0.09
Nodes (41): POST, GET, POST, POST, POST, cancelWorkRequestAction(), decideWorkRequestAction(), processPayrollAction() (+33 more)

### Community 85 - "work-request-list.tsx"
Cohesion: 0.12
Nodes (56): workRequestHistoryAction(), forgotPasswordAction(), DecisionDialog(), confirm(), handleOpenChange(), DecisionDialogProps, ForgotPasswordForm(), SetPasswordForm() (+48 more)

### Community 87 - "resolutions/postgres-store.ts"
Cohesion: 0.21
Nodes (8): writeResolutionProposed(), applyAmounts(), Context, event(), insertProposal(), Locked, Failure, event()

### Community 88 - "schedule.ts"
Cohesion: 0.16
Nodes (21): POST, POST, expired, fail(), Failure, policyHistoryAction(), schedulePolicyAction(), withdrawPolicyAction() (+13 more)

### Community 89 - "e2e/helpers.ts"
Cohesion: 0.08
Nodes (45): OPERATIONS, create(), E2E_CRON_SECRET, daysFromToday(), enlargeText(), expectNoHorizontalOverflow(), expectNotUnderHeader(), expectSelectsNotClipped() (+37 more)

### Community 90 - "resolutions/store.ts"
Cohesion: 0.20
Nodes (11): cents(), checkSplit(), ExpireResult, FailureReason, ProposeInput, ResolutionOutcome, RespondInput, SplitInput (+3 more)

### Community 92 - "balance-writers.test.ts"
Cohesion: 0.31
Nodes (8): appFiles, files(), MOCK_FIELD, normalise(), root, Table, writersOf(), writesTable()

### Community 93 - "resolution-expiry/route.ts"
Cohesion: 0.12
Nodes (15): Backend standards, GET, handler, POST, GET, handler, POST, isCronAuthorized() (+7 more)

### Community 94 - "logger.ts"
Cohesion: 0.17
Nodes (25): POST, POST, POST, POST, POST, resolutionTransitionAction(), Transition, Session (+17 more)

### Community 95 - "resolutions/validation.ts"
Cohesion: 0.17
Nodes (10): days, DeclineResolutionSchema, FinalizeResolutionInput, FinalizeResolutionSchema, ProposeResolutionInput, ProposeResolutionSchema, ReproposeResolutionInput, ReproposeResolutionSchema (+2 more)

### Community 96 - "independence.test.ts"
Cohesion: 0.20
Nodes (10): ANA, BEN, Harness, HARNESSES, notifier, postgresHarness(), Snapshot, submit() (+2 more)

### Community 97 - "idle-session-guard.tsx"
Cohesion: 0.09
Nodes (48): APPLY — Generate the CSV(s) programmatically, Arguments, /dev-tasks-planner, EVALUATE — Read the source material and the real repo state, Every `Blocked` row cites the exact reason and states the fallback, Every `Done` row states its own Day-1 forward path, Every task cites the project's own established patterns by name, not generic prose, File structure and exact schema (+40 more)

### Community 98 - "decide.test.ts"
Cohesion: 0.21
Nodes (10): ANA, audit(), balance(), BEN, CARLA, MAYA, R, requestRow() (+2 more)

### Community 99 - "e2e-supabase-harness.test.ts"
Cohesion: 0.18
Nodes (10): accessTokenFromCookies(), TEST_EMAIL_DOMAIN, testEmail(), assertPortFree(), probePort(), local, @supabase/ssr, harnessDir (+2 more)

### Community 100 - "resolutions/types.ts"
Cohesion: 0.25
Nodes (6): MockRecovery, MockResolutionEvent, OPEN_RESOLUTION_STATUSES, RESOLUTION_EVENT_ACTIONS, ResolutionGroup, ResolutionStatus

### Community 102 - "openapi.ts"
Cohesion: 0.15
Nodes (19): buildOpenApiDocument(), ComponentName, COMPONENTS, COOKIE, errors(), input(), JsonSchema, parameters() (+11 more)

### Community 104 - "policies/route.test.ts"
Cohesion: 0.29
Nodes (5): ctx, getSession, HR, schedulePolicy, withdrawPolicy

### Community 105 - "repo-hygiene.test.ts"
Cohesion: 0.67
Nodes (3): git(), ignored(), root

### Community 107 - "local-scripts.test.ts"
Cohesion: 0.15
Nodes (9): dir, script, run(), SECRET_VALUES, stub, stub, LOCAL_STATUS, makeStub() (+1 more)

### Community 108 - "repositories.ts"
Cohesion: 0.11
Nodes (14): LeaveRepository, selectRepository(), LeaveRequestView, Notification, ResolutionEventView, PayrollRecordView, WorkRequestView, balancesFor() (+6 more)

### Community 109 - "login/page.tsx"
Cohesion: 0.11
Nodes (37): AuditPage(), metadata, one(), LoginState, HIGHLIGHTS, LoginPage(), metadata, NOTICES (+29 more)

### Community 110 - "roles.ts"
Cohesion: 0.17
Nodes (14): Security rules, TypeScript, isRole(), MAX_REDIRECT_LENGTH, NEVER_REDIRECT_TO, PUBLIC_PATHS, REDIRECT_BASES, REDIRECT_GUARDS (+6 more)

### Community 111 - "Project Instructions"
Cohesion: 0.22
Nodes (8): Codebase Exploration, Completion Summary, Graphify Integration, Implementation Guidelines, Project Context, Project Instructions, Project-Specific Decisions, Testing and Validation

### Community 112 - "db/helpers.ts"
Cohesion: 0.06
Nodes (47): B30 — PGlite lifecycle and CI memory (2026-11-26), notificationHref(), memoryResolutionStore, createPostgresResolutionStore(), @electric-sql/pglite, before(), track, built() (+39 more)

### Community 113 - "getAuthProvider"
Cohesion: 0.16
Nodes (18): GET, setPasswordAction(), SetPasswordState, dynamic, metadata, SetPasswordPage(), ForgotPasswordState, endSessionAction() (+10 more)

### Community 114 - "resolutions/page.tsx"
Cohesion: 0.22
Nodes (11): declinedItems(), metadata, ResolutionsPage(), DeclinedItem, DeclinedReview(), ProposeMode, parseResolutionTab(), RESOLUTION_TABS (+3 more)

### Community 115 - "recoverySchedule"
Cohesion: 0.73
Nodes (4): clampAmounts(), fromCents(), recoverySchedule(), toCents()

### Community 116 - "ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar, Consequences, Context, Decision

### Community 117 - "app-shell.tsx"
Cohesion: 0.05
Nodes (51): AuthenticatedLayout(), metadata, RootLayout(), viewport, dynamic, ForgotPasswordPage(), metadata, AppShell() (+43 more)

### Community 118 - "heartbeat-route.test.ts"
Cohesion: 0.10
Nodes (25): getSessionSecret(), globalForSession, isClaims(), MAX_TOKEN_LENGTH, newSessionId(), renewClaims(), SessionClaims, sign() (+17 more)

### Community 119 - "Coding Standards — LeaveTrack"
Cohesion: 0.20
Nodes (9): API route handlers, Coding Standards — LeaveTrack, Dependencies, Hard-won rules (from Day 0 VALIDATE), Logging, Next.js 16, Testing, UI (+1 more)

### Community 120 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Inspect changes, 2 — Stage deliberately, 3 — Write the commit message, 4 — Confirm, /commit, Steps, When to use

### Community 122 - "ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash)"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash), Consequences, Context, Decision

### Community 123 - "dashboard/page.tsx"
Cohesion: 0.06
Nodes (54): AGENTS.md — LeaveTrack, Frontend standards, Git conventions, Project, Quality gates (must pass before merge), Stack, Task tracking, Where things go (+46 more)

### Community 124 - "leave-request.ts"
Cohesion: 0.21
Nodes (10): DecisionInput, DecisionSchema, LeaveRequestInput, LeaveRequestSchema, MAX_LENGTH_MESSAGE, OVERLAP_MESSAGE, RejectReasonSchema, spanDays() (+2 more)

### Community 125 - "ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions"
Cohesion: 0.22
Nodes (6): ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions, Consequences, Context, Decision, Implementation note (TASK-029), RecoveryScheduleRow

### Community 126 - "reset/route.ts"
Cohesion: 0.22
Nodes (9): notFound(), POST(), tokenMatches(), ADR-LeaveTrack-E002 — Monthly Accrual: Idempotency, Catch-up, and Triggering, Consequences, Context, Decision, Options considered (+1 more)

### Community 127 - "invite-user.mjs"
Cohesion: 0.24
Nodes (8): postgres, @supabase/supabase-js, Email, inviteUser(), main(), MESSAGES, hostOf(), USER

### Community 128 - "ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts, Consequences, Context, Decision

### Community 129 - "Postgres guards and backfills (learned in TASK-059)"
Cohesion: 0.33
Nodes (5): A BEFORE INSERT trigger sees the proposed row of an upsert, A rule across two tables: lock per owner, then check (TASK-060), Link an append-only table without an UPDATE, Postgres guards and backfills (learned in TASK-059), Re-check under a lock: insert first, then lock

### Community 130 - "resolutions/memory-store.ts"
Cohesion: 0.43
Nodes (4): writeResolutionProposedMemory(), assertNoOpen(), event(), insertProposal()

### Community 132 - "ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port, Consequences, Context, Decision, Options considered

### Community 133 - "AppError"
Cohesion: 0.19
Nodes (17): POST, GET, POST, addHolidayAction(), removeHolidayAction(), run(), AppError, getHolidayDeps() (+9 more)

### Community 134 - "ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox"
Cohesion: 0.20
Nodes (7): ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox, Consequences, Context, Decision, Implementation note (TASK-030), Implementation note (TASK-037) — in-app nudges; email split out to TASK-058, atomically()

### Community 137 - "getSession"
Cohesion: 0.10
Nodes (31): GET, POST, POST, GET, NO_STORE, POST, POST, GET (+23 more)

### Community 138 - "set-task-status.test.ts"
Cohesion: 0.29
Nodes (3): dir, root, script

## Knowledge Gaps
- **909 isolated node(s):** `@commitlint/config-conventional`, `uvx`, `nexus-mcp`, `semi`, `singleQuote` (+904 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1129 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **19 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `login/actions.ts`, `package.json`, `AppError`, `getSession`, `set-task-status.test.ts`, `postgres-repository.ts`, `formatDays`, `resolution-visibility.test.ts`, `repository.ts`, `next`, `adapter.ts`, `env.ts`, `provider.ts`, `conflict-exceptions.test.ts`, `store.test.ts`, `classify.ts`, `contract.test.ts`, `work-requests.test.ts`, `action-errors.test.ts`, `balance-ledger.test.ts`, `session-renewal.test.ts`, `tokens.test.ts`, `date-range-field.tsx`, `ref_node_path`, `openapi.test.ts`, `dev-accounts.ts`, `notifications/types.ts`, `balance-writers.test.ts`, `resolution-expiry/route.ts`, `logger.ts`, `independence.test.ts`, `idle-session-guard.tsx`, `decide.test.ts`, `e2e-supabase-harness.test.ts`, `policies/route.test.ts`, `repo-hygiene.test.ts`, `local-scripts.test.ts`, `repositories.ts`, `roles.ts`, `db/helpers.ts`, `recoverySchedule`, `app-shell.tsx`, `heartbeat-route.test.ts`, `login-redirect.test.ts`, `leave-request.ts`, `invite-user.mjs`?**
  _High betweenness centrality (0.114) - this node is a cross-community bridge._
- **Why does `next` connect `next` to `login/actions.ts`, `package.json`, `AppError`, `getSession`, `formatDays`, `provider.ts`, `cn`, `contract.test.ts`, `vitest`, `approval-queue.tsx`, `session-renewal.test.ts`, `Button`, `next.config.ts`, `repository`, `work-requests/actions.ts`, `schedule.ts`, `resolution-expiry/route.ts`, `logger.ts`, `policies/route.test.ts`, `login/page.tsx`, `getAuthProvider`, `resolutions/page.tsx`, `app-shell.tsx`, `heartbeat-route.test.ts`, `dashboard/page.tsx`, `reset/route.ts`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Why does `dependencies` connect `dependencies` to `package.json`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **What connects `@commitlint/config-conventional`, `uvx`, `nexus-mcp` to the rest of the system?**
  _909 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Business Requirements Document — LeaveTrack v1.0` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.058823529411764705 - nodes in this community are weakly interconnected._
- **Should `Architecture Document — LeaveTrack v1.0` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._