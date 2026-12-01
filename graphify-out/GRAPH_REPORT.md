# Graph Report - leave-track  (2026-12-01)

## Corpus Check
- 475 files · ~258,077 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 6, .csv 2, .example 1)

## Summary
- 2762 nodes · 8988 edges · 136 communities (119 shown, 17 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 161 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `9e5daf26`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Business Requirements Document — LeaveTrack v1.0
- getAuthProvider
- ADR-LeaveTrack-E001 — Auth & Session Strategy
- Product Requirements Document — LeaveTrack v1.0
- package.json
- Architecture Document — LeaveTrack v1.0
- compilerOptions
- devDependencies
- dependencies
- scripts
- components.json
- work-request-list.tsx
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
- work-requests.test.ts
- .prettierrc.json
- pr-verifier.md
- Steps
- Steps
- nexus
- extends
- postcss.config.mjs
- repository.ts
- data/types.ts
- adapter.ts
- login/actions.ts
- env.ts
- provider.ts
- leave-requests/business-days.test.ts
- cn
- work-requests/types.ts
- local-only.mjs
- Prove the test can fail (from TASK-010)
- accrual/route.ts
- contract.test.ts
- vitest
- Database
- implement-api-route.md
- implement-ui-component.md
- write-migration.md
- resetMockDb
- schemas.ts
- action-errors.test.ts
- resolutions/types.ts
- mock/store.ts
- session-renewal.test.ts
- independence.test.ts
- Button
- postgres-repository.ts
- vercel.json
- Revision v1.1 — EPIC 2 (2026-11-26)
- tokens.test.ts
- date-range-field.tsx
- auth.spec.ts
- ref_node_path
- openapi.test.ts
- resolutions/validation.ts
- next.config.ts
- Steps
- login/page.tsx
- ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR
- notifications/index.ts
- nudges.test.ts
- AppError
- policy-dialog.tsx
- resolutions/memory-store.ts
- getSession
- e2e/helpers.ts
- schedule.test.ts
- balance-writers.test.ts
- heartbeat-route.test.ts
- logger.ts
- /dev-tasks-planner
- zod
- idle-session-guard.tsx
- decide.test.ts
- memory.ts
- AGENTS.md — LeaveTrack
- openapi.ts
- /scaffold
- ADR-LeaveTrack-E004 — Real Authentication: Supabase Auth with signed sessions
- notifications/types.ts
- accessible-calendar.md
- local-scripts.test.ts
- repositories.ts
- PageHeader
- roles.ts
- Project Instructions
- getSql
- business-days.ts
- work-requests/memory-store.ts
- repository
- ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar
- app-shell.tsx
- resolutions/page.tsx
- decision-route.test.ts
- Steps
- holidays/route.test.ts
- ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash)
- dashboard/page.tsx
- leave-request.ts
- ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions
- LeaveTrack UI glossary
- invite-user.mjs
- ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts
- Postgres guards and backfills (learned in TASK-059)
- toView
- ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port
- next
- ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox
- toAppError
- ref_node_child_process

## God Nodes (most connected - your core abstractions)
1. `cn()` - 118 edges
2. `AppError` - 104 edges
3. `vitest` - 103 edges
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
- `Frontend standards` --references--> `requireRole()`  [INFERRED]
  AGENTS.md → lib/auth/session.ts

## Import Cycles
- None detected.

## Communities (136 total, 17 thin omitted)

### Community 0 - "Business Requirements Document — LeaveTrack v1.0"
Cohesion: 0.09
Nodes (21): Additional Functional Requirements, Additional Risks, Additional Stakeholder Concerns, Additional Success Criteria, Assumptions, Business Context, Business Requirements Document — LeaveTrack v1.0, Constraints (+13 more)

### Community 1 - "getAuthProvider"
Cohesion: 0.14
Nodes (20): ConfirmQuery, GET, setPasswordAction(), SetPasswordState, dynamic, metadata, SetPasswordPage(), ForgotPasswordState (+12 more)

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
Cohesion: 0.09
Nodes (22): dependencies, class-variance-authority, clsx, geist, @hookform/resolvers, lucide-react, next, pino (+14 more)

### Community 9 - "scripts"
Cohesion: 0.07
Nodes (28): scripts, build, db:check:local, db:migrate:local, db:push:hosted, db:reset, db:reset:local, db:seed:auth (+20 more)

### Community 10 - "components.json"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 11 - "work-request-list.tsx"
Cohesion: 0.10
Nodes (60): workRequestHistoryAction(), forgotPasswordAction(), DecisionDialog(), confirm(), handleOpenChange(), DecisionDialogProps, ForgotPasswordForm(), SetPasswordForm() (+52 more)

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
Cohesion: 0.14
Nodes (31): BalancePage(), metadata, eventAmounts(), NotificationList(), Props, scheduledText(), confirm(), RecoverySchedule() (+23 more)

### Community 26 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Orient with your knowledge graph (if one exists), 2 — Load context in priority order, 3 — Output this summary, nothing else, 4 — Stop, Arguments, /evaluate, Steps

### Community 27 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Blast radius check, 2 — Write the implementation blueprint, 3 — State constraints, 4 — Stop and wait, /plan, Prerequisite, Steps

### Community 28 - "work-requests.test.ts"
Cohesion: 0.08
Nodes (28): Holiday, HOLIDAY_KINDS, memoryHolidayStore, Row, toHoliday(), HolidayDeps, HolidayStore, AddHolidayInput (+20 more)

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
Cohesion: 0.09
Nodes (18): Database, utcDay(), utcMonthBounds(), withinUtcDays(), ratesNow(), LeaveRepository, LeaveType, Notification (+10 more)

### Community 37 - "data/types.ts"
Cohesion: 0.06
Nodes (39): accrualRuns, BALANCE_ROWS, baseline(), LAST_ACCRUAL_AT, leaveBalances, leavePolicyVersions, leaveRequests, leaveTypes (+31 more)

### Community 38 - "adapter.ts"
Cohesion: 0.13
Nodes (11): CookieIO, CookieToSet, AuthProvider, noCookies, supabaseAccount, clearProviderCookies(), createSupabaseServerClient(), PROVIDER_COOKIE_PREFIX (+3 more)

### Community 39 - "login/actions.ts"
Cohesion: 0.11
Nodes (31): MockLoginSchema, next, passwordLoginAction(), PasswordLoginSchema, clientIp(), digest(), isSignInThrottled(), MAX_FAILURES_PER_EMAIL (+23 more)

### Community 40 - "env.ts"
Cohesion: 0.07
Nodes (30): notFound(), POST(), tokenMatches(), ADR-LeaveTrack-E002 — Monthly Accrual: Idempotency, Catch-up, and Triggering, Consequences, Context, Decision, Options considered (+22 more)

### Community 41 - "provider.ts"
Cohesion: 0.13
Nodes (12): EmailLinkType, mockAuthProvider, NO_PROVIDER_SESSION, ProviderResult, sessionTokens, supabaseAuthProvider, state, fakeJar() (+4 more)

### Community 42 - "leave-requests/business-days.test.ts"
Cohesion: 0.05
Nodes (65): Implementation note (TASK-030), Time-shift probe: find tests that depend on today's date (from TASK-027), daysBefore(), todayUtc(), atomically(), DayCountRule, LeaveRequest, LeaveTypeName (+57 more)

### Community 43 - "cn"
Cohesion: 0.11
Nodes (31): setThemeAction(), NotificationBell(), THEME_LABEL, UserMenu(), UserMenuProps, Avatar(), AvatarBadge(), AvatarFallback() (+23 more)

### Community 44 - "work-requests/types.ts"
Cohesion: 0.07
Nodes (19): WorkClassification, CancelOutcome, ChargingLeave, DecideOutcome, NewConflictException, NewWorkRequest, ProcessOutcome, WorkRequestStore (+11 more)

### Community 45 - "local-only.mjs"
Cohesion: 0.14
Nodes (25): listAllAuthUsers(), LOCAL_DEV_PASSWORD, main(), planSeed(), pushArgs(), assertLocal(), exitWith(), isLocalUrl() (+17 more)

### Community 46 - "Prove the test can fail (from TASK-010)"
Cohesion: 0.08
Nodes (25): "Authorize before any database access" — prove it with a repository spy (from TASK-015), Browser e2e recipe (from TASK-016), Changing tooling versions: diff the resolved config, measure before thresholding (from TASK-021), Cross-cutting invariants: matrix + writer registry (from TASK-018), Defense in depth for "exactly once" writes (from TASK-014), e2e: switching users must unload the old pages first (found in TASK-061), Fail-closed configuration: test build time and runtime separately (from TASK-019), Headless browser tests with Radix overlays (+17 more)

### Community 48 - "accrual/route.ts"
Cohesion: 0.10
Nodes (18): GET, handler(), POST, GET, handler, POST, GET, handler (+10 more)

### Community 50 - "contract.test.ts"
Cohesion: 0.10
Nodes (21): AccrualResultSchema, CancelLeaveRequestResultSchema, DecideLeaveRequestResultSchema, EmployeeAuditHistorySchema, ErrorEnvelopeSchema, HealthSchema, MarkReadResultSchema, MyLeaveContextSchema (+13 more)

### Community 52 - "vitest"
Cohesion: 0.05
Nodes (54): B30 — PGlite lifecycle and CI memory (2026-11-26), USER_IDS, mockRepository, createPostgresHolidayStore(), memoryResolutionStore, earliestRecoveryStart(), @electric-sql/pglite, vitest (+46 more)

### Community 53 - "Database"
Cohesion: 0.07
Nodes (28): Accrual job (TASK-017), API documentation (TASK-057), Approvals (TASK-026), Balance history (TASK-029), Database, Day 1 hand-off notes, Environment, Holiday / rest day work (TASK-038 Phase B) (+20 more)

### Community 57 - "resetMockDb"
Cohesion: 0.14
Nodes (14): createMockDb(), openingLedger(), resetMockDb(), memory(), memory(), memory(), memoryBackend(), memory() (+6 more)

### Community 58 - "schemas.ts"
Cohesion: 0.09
Nodes (22): AuditEventSchema, AuditRequestRecordSchema, DecideWarningSchema, epochSeconds, HolidayListSchema, HolidayResultSchema, HolidaySchema, isoDate (+14 more)

### Community 59 - "action-errors.test.ts"
Cohesion: 0.14
Nodes (11): getSession, input, service, appFiles, code(), files(), rel(), root (+3 more)

### Community 60 - "resolutions/types.ts"
Cohesion: 0.12
Nodes (48): ApprovalQueue(), ApprovalQueueProps, BalanceHint(), ActionBadge(), AuditTable(), ACTION_LABEL, actor(), balanceChange() (+40 more)

### Community 62 - "mock/store.ts"
Cohesion: 0.05
Nodes (62): applyRecoveries(), memoryAccrualStore, currentPeriod(), monthsToAccrue(), nextPeriod(), applyRecoveries(), createPostgresAccrualStore(), AccrualDeps (+54 more)

### Community 63 - "session-renewal.test.ts"
Cohesion: 0.14
Nodes (23): proxyCookieIO(), LEGACY_SESSION_COOKIES, SESSION_COOKIE, SESSION_MAX_AGE_SECONDS, sessionCookieOptions(), renewSessionToken(), canAccess(), isPublicPath() (+15 more)

### Community 64 - "independence.test.ts"
Cohesion: 0.07
Nodes (28): holidays, LEAVE_TYPE_IDS, ANA_SESSION, BEN_SESSION, BENS_TEAM, CARLA_SESSION, getSession, Row (+20 more)

### Community 66 - "Button"
Cohesion: 0.38
Nodes (8): AppError(), ForbiddenPage(), metadata, NotFound(), StatusScreen(), StatusScreenProps, Button(), lucide-react

### Community 67 - "postgres-repository.ts"
Cohesion: 0.06
Nodes (64): Backend standards, availableForRequest(), buildBalanceSummaries(), PendingRange, createPostgresRepository(), listWorkRequests(), UserRow, SqlClient (+56 more)

### Community 69 - "Revision v1.1 — EPIC 2 (2026-11-26)"
Cohesion: 0.12
Nodes (15): API Design (selected), Architecture Document — LeaveTrack v1.0, Considered and not adopted, Data Model, Data model additions (planned), Deployment changes, Deployment Topology, EPIC 2 decisions (adopted 2026-11-26) (+7 more)

### Community 70 - "tokens.test.ts"
Cohesion: 0.25
Nodes (7): contrast(), css, dark, light, luminance(), PAIRS, systemDark

### Community 71 - "date-range-field.tsx"
Cohesion: 0.22
Nodes (15): DateRangeField(), CalendarHoliday, dayButtonLabel(), dayKind, dayKindLabel(), isoToLocalDate(), localDateToIso(), longDate() (+7 more)

### Community 72 - "auth.spec.ts"
Cohesion: 0.11
Nodes (25): acceptInvite(), admin, anon, DEV_NOTICE_TEXT, env, noSession, sql, assertTestEmail() (+17 more)

### Community 74 - "ref_node_path"
Cohesion: 0.08
Nodes (14): RFC-4180, METRICS, rows, matches, previous, STATUSES, [taskId, status, csvArg], temp (+6 more)

### Community 75 - "openapi.test.ts"
Cohesion: 0.08
Nodes (23): BalanceSummarySchema, ErrorCodeSchema, LeaveRequestViewSchema, ResolutionViewSchema, SessionTimingSchema, TeamRequestViewSchema, SessionTiming, AccrualResult (+15 more)

### Community 76 - "resolutions/validation.ts"
Cohesion: 0.17
Nodes (10): days, DeclineResolutionSchema, FinalizeResolutionInput, FinalizeResolutionSchema, ProposeResolutionInput, ProposeResolutionSchema, ReproposeResolutionInput, ReproposeResolutionSchema (+2 more)

### Community 77 - "next.config.ts"
Cohesion: 0.50
Nodes (3): csp, nextConfig, securityHeaders

### Community 79 - "Steps"
Cohesion: 0.22
Nodes (8): 0 — Run code review first, 1 — Gather context, 2 — Draft the PR, 3 — Push and open the PR, 4 — Output, /create-pr, Steps, When to use

### Community 80 - "login/page.tsx"
Cohesion: 0.11
Nodes (18): HIGHLIGHTS, LoginPage(), metadata, NOTICES, signedOutNotice(), SignedOutBroadcast(), DEV_LOGIN_HOSTS, DevAccount (+10 more)

### Community 81 - "ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR, Consequences, Context, Decision, Implementation note (TASK-026)

### Community 82 - "notifications/index.ts"
Cohesion: 0.33
Nodes (8): POST, markNotificationsReadAction(), getMarkReadDeps(), createPostgresNotificationReadStore(), markNotificationsRead(), MarkReadDeps, memoryNotificationReadStore, NotificationReadStore

### Community 83 - "nudges.test.ts"
Cohesion: 0.13
Nodes (21): ACCRUAL_DUE_BY_DAY, APPROVAL_NUDGE_AFTER_DAYS, memoryNudgeStore, nudgeClock(), NudgeDeps, NudgeResult, NudgeStore, createPostgresNudgeStore() (+13 more)

### Community 84 - "AppError"
Cohesion: 0.20
Nodes (24): POST, POST, GET, POST, POST, GET, POST, cancelWorkRequestAction() (+16 more)

### Community 85 - "policy-dialog.tsx"
Cohesion: 0.14
Nodes (29): LoginState, ALL_EMPLOYEES, AuditFilters(), AuditFiltersProps, LoginForm(), LoginFormProps, MockUserOption, ROLE_ORDER (+21 more)

### Community 87 - "resolutions/memory-store.ts"
Cohesion: 0.07
Nodes (35): writeResolutionProposedMemory(), writeResolutionProposed(), clampAmounts(), fromCents(), recoverySchedule(), toCents(), assertNoOpen(), event() (+27 more)

### Community 88 - "getSession"
Cohesion: 0.17
Nodes (20): POST, POST, expired, fail(), Failure, policyHistoryAction(), schedulePolicyAction(), withdrawPolicyAction() (+12 more)

### Community 89 - "e2e/helpers.ts"
Cohesion: 0.08
Nodes (45): OPERATIONS, create(), E2E_CRON_SECRET, daysFromToday(), enlargeText(), expectNoHorizontalOverflow(), expectNotUnderHeader(), expectSelectsNotClipped() (+37 more)

### Community 90 - "schedule.test.ts"
Cohesion: 0.13
Nodes (14): assertNotAccrued(), dbError(), memoryPolicyStore, PolicyStore, RecoveryAboveRate, ScheduleOutcome, WithdrawOutcome, Backend (+6 more)

### Community 92 - "balance-writers.test.ts"
Cohesion: 0.31
Nodes (8): appFiles, files(), MOCK_FIELD, normalise(), root, Table, writersOf(), writesTable()

### Community 93 - "heartbeat-route.test.ts"
Cohesion: 0.10
Nodes (25): getSessionSecret(), globalForSession, isClaims(), MAX_TOKEN_LENGTH, newSessionId(), renewClaims(), SessionClaims, sign() (+17 more)

### Community 94 - "logger.ts"
Cohesion: 0.16
Nodes (25): POST, POST, POST, POST, POST, resolutionTransitionAction(), Transition, Session (+17 more)

### Community 95 - "/dev-tasks-planner"
Cohesion: 0.12
Nodes (17): APPLY — Generate the CSV(s) programmatically, Arguments, /dev-tasks-planner, EVALUATE — Read the source material and the real repo state, Every `Blocked` row cites the exact reason and states the fallback, Every `Done` row states its own Day-1 forward path, Every task cites the project's own established patterns by name, not generic prose, File structure and exact schema (+9 more)

### Community 96 - "zod"
Cohesion: 0.13
Nodes (13): POLICY_MAX_MONTHS_AHEAD, SchedulePolicyInput, SchedulePolicySchema, WithdrawPolicySchema, CONFLICT_DISPOSITIONS, WORK_COMPENSATIONS, DecideWorkRequestSchema, ProcessPayrollSchema (+5 more)

### Community 97 - "idle-session-guard.tsx"
Cohesion: 0.19
Nodes (29): CancelRequestButton(), AcceptButton(), ACTIVITY_EVENTS, IdleSessionGuard(), IdleSessionGuardProps, AlertDialog(), AlertDialogAction(), AlertDialogCancel() (+21 more)

### Community 98 - "decide.test.ts"
Cohesion: 0.19
Nodes (11): ANA, audit(), balance(), BEN, CARLA, decide(), MAYA, R (+3 more)

### Community 99 - "memory.ts"
Cohesion: 0.22
Nodes (16): Approver, approverLabel(), canDecide(), hasApprover(), Person, append(), writeConflictExceptionMemory(), writeRequestCancelledMemory() (+8 more)

### Community 100 - "AGENTS.md — LeaveTrack"
Cohesion: 0.22
Nodes (8): AGENTS.md — LeaveTrack, Frontend standards, Git conventions, Project, Quality gates (must pass before merge), Stack, Task tracking, Where things go

### Community 102 - "openapi.ts"
Cohesion: 0.17
Nodes (17): buildOpenApiDocument(), ComponentName, COMPONENTS, COOKIE, errors(), input(), JsonSchema, parameters() (+9 more)

### Community 103 - "/scaffold"
Cohesion: 0.25
Nodes (7): APPLY — Generate the Complete Boilerplate, Ecosystem reference, EVALUATE — Understand the Architecture and Design, PLAN — Boilerplate + UI Shell + Project Rules, Prerequisites, /scaffold, VALIDATE — Validate Infrastructure + Design Fidelity

### Community 104 - "ADR-LeaveTrack-E004 — Real Authentication: Supabase Auth with signed sessions"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E004 — Real Authentication: Supabase Auth with signed sessions, Consequences, Context, Decision, Options considered

### Community 105 - "notifications/types.ts"
Cohesion: 0.11
Nodes (17): AccrualMissedPayload, NOTIFICATION_TYPES, NotificationBase, NotificationType, RequestCancelledPayload, RequestDecidedPayload, RequestReminderPayload, RequestSubmittedPayload (+9 more)

### Community 107 - "local-scripts.test.ts"
Cohesion: 0.22
Nodes (8): LOCAL_HOSTS, run(), SECRET_VALUES, stub, stub, LOCAL_STATUS, makeStub(), root

### Community 108 - "repositories.ts"
Cohesion: 0.09
Nodes (15): selectRepository(), AuditEntryView, AuditFilter, AuditHistoryFilter, BalanceSummary, EmployeeAuditHistory, HolidayView, LeaveRequestView (+7 more)

### Community 109 - "PageHeader"
Cohesion: 0.17
Nodes (18): ApprovalsPage(), metadata, AuditPage(), metadata, one(), HolidaysPage(), metadata, metadata (+10 more)

### Community 110 - "roles.ts"
Cohesion: 0.10
Nodes (22): Security rules, API route handlers, Coding Standards — LeaveTrack, Dependencies, Hard-won rules (from Day 0 VALIDATE), Logging, Next.js 16, Testing (+14 more)

### Community 111 - "Project Instructions"
Cohesion: 0.22
Nodes (8): Codebase Exploration, Completion Summary, Graphify Integration, Implementation Guidelines, Project Context, Project Instructions, Project-Specific Decisions, Testing and Validation

### Community 112 - "getSql"
Cohesion: 0.24
Nodes (14): POST, POST, addHolidayAction(), removeHolidayAction(), run(), Driver, getSql(), globalForDb (+6 more)

### Community 113 - "business-days.ts"
Cohesion: 0.29
Nodes (10): businessDates(), businessDays(), isWeekend(), utc(), ChargeableLeave, HolidayHistory, leaveChargedDates(), leaveChargesDate() (+2 more)

### Community 114 - "work-requests/memory-store.ts"
Cohesion: 0.32
Nodes (7): hasKeepBothException(), isLive(), memoryChargingLeave(), memoryCoveringLeave(), memoryLeaveCharges(), memoryWorkConflictFor(), workRequestViews()

### Community 115 - "repository"
Cohesion: 0.27
Nodes (8): metadata, NotificationsPage(), metadata, NewRequestPage(), metadata, MyRequestsPage(), requireSession(), repository

### Community 116 - "ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar, Consequences, Context, Decision

### Community 117 - "app-shell.tsx"
Cohesion: 0.05
Nodes (51): AuthenticatedLayout(), metadata, RootLayout(), viewport, dynamic, ForgotPasswordPage(), metadata, AppShell() (+43 more)

### Community 118 - "resolutions/page.tsx"
Cohesion: 0.33
Nodes (8): declinedItems(), metadata, ResolutionsPage(), DeclinedItem, parseResolutionTab(), RESOLUTION_TABS, ResolutionTab, ResolutionTabs()

### Community 119 - "decision-route.test.ts"
Cohesion: 0.29
Nodes (4): BEN, getSession, MAYA, session()

### Community 120 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Inspect changes, 2 — Stage deliberately, 3 — Write the commit message, 4 — Confirm, /commit, Steps, When to use

### Community 121 - "holidays/route.test.ts"
Cohesion: 0.29
Nodes (5): addHoliday, getSession, HR, listHolidays, removeHoliday

### Community 122 - "ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash)"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash), Consequences, Context, Decision

### Community 123 - "dashboard/page.tsx"
Cohesion: 0.19
Nodes (19): DashboardPage(), metadata, StatCard(), Loading(), metadata, WorkRequestsPage(), BalanceCard(), BalanceCardProps (+11 more)

### Community 124 - "leave-request.ts"
Cohesion: 0.21
Nodes (10): DecisionInput, DecisionSchema, LeaveRequestInput, LeaveRequestSchema, MAX_LENGTH_MESSAGE, OVERLAP_MESSAGE, RejectReasonSchema, spanDays() (+2 more)

### Community 125 - "ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions"
Cohesion: 0.22
Nodes (5): ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions, Consequences, Context, Decision, Implementation note (TASK-029)

### Community 126 - "LeaveTrack UI glossary"
Cohesion: 0.50
Nodes (3): LeaveTrack UI glossary, Strings reviewed (TASK-062), Terms

### Community 127 - "invite-user.mjs"
Cohesion: 0.24
Nodes (8): postgres, @supabase/supabase-js, Email, inviteUser(), main(), MESSAGES, hostOf(), USER

### Community 128 - "ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts, Consequences, Context, Decision

### Community 129 - "Postgres guards and backfills (learned in TASK-059)"
Cohesion: 0.33
Nodes (5): A BEFORE INSERT trigger sees the proposed row of an upsert, A rule across two tables: lock per owner, then check (TASK-060), Link an append-only table without an UPDATE, Postgres guards and backfills (learned in TASK-059), Re-check under a lock: insert first, then lock

### Community 130 - "toView"
Cohesion: 0.67
Nodes (4): byId(), toView(), typeOf(), userName()

### Community 132 - "ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port, Consequences, Context, Decision, Options considered

### Community 133 - "next"
Cohesion: 0.09
Nodes (34): GET, ASSETS, dynamic, GET, dynamic, GET, dynamic, GET (+26 more)

### Community 134 - "ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox"
Cohesion: 0.25
Nodes (5): ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox, Consequences, Context, Decision, Implementation note (TASK-037) — in-app nudges; email split out to TASK-058

### Community 137 - "toAppError"
Cohesion: 0.13
Nodes (22): POST, POST, decideLeaveRequestAction(), cancelLeaveRequestAction(), submitLeaveRequestAction(), proposeResolutionAction(), API additions (planned), isAppError() (+14 more)

### Community 138 - "ref_node_child_process"
Cohesion: 0.13
Nodes (9): assertPortFree(), probePort(), local, git(), ignored(), root, dir, root (+1 more)

## Knowledge Gaps
- **912 isolated node(s):** `@commitlint/config-conventional`, `uvx`, `nexus-mcp`, `semi`, `singleQuote` (+907 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1133 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `package.json`, `next`, `toAppError`, `ref_node_child_process`, `work-request-list.tsx`, `formatDays`, `work-requests.test.ts`, `repository.ts`, `data/types.ts`, `adapter.ts`, `login/actions.ts`, `env.ts`, `provider.ts`, `leave-requests/business-days.test.ts`, `accrual/route.ts`, `contract.test.ts`, `action-errors.test.ts`, `mock/store.ts`, `session-renewal.test.ts`, `independence.test.ts`, `postgres-repository.ts`, `tokens.test.ts`, `date-range-field.tsx`, `auth.spec.ts`, `ref_node_path`, `openapi.test.ts`, `login/page.tsx`, `nudges.test.ts`, `resolutions/memory-store.ts`, `getSession`, `schedule.test.ts`, `balance-writers.test.ts`, `heartbeat-route.test.ts`, `logger.ts`, `idle-session-guard.tsx`, `decide.test.ts`, `local-scripts.test.ts`, `roles.ts`, `business-days.ts`, `app-shell.tsx`, `decision-route.test.ts`, `holidays/route.test.ts`, `dashboard/page.tsx`, `leave-request.ts`, `invite-user.mjs`?**
  _High betweenness centrality (0.129) - this node is a cross-community bridge._
- **Why does `next` connect `next` to `getAuthProvider`, `package.json`, `toAppError`, `formatDays`, `login/actions.ts`, `env.ts`, `provider.ts`, `cn`, `accrual/route.ts`, `contract.test.ts`, `vitest`, `resolutions/types.ts`, `session-renewal.test.ts`, `independence.test.ts`, `Button`, `next.config.ts`, `login/page.tsx`, `notifications/index.ts`, `AppError`, `policy-dialog.tsx`, `getSession`, `heartbeat-route.test.ts`, `logger.ts`, `PageHeader`, `getSql`, `repository`, `app-shell.tsx`, `resolutions/page.tsx`, `decision-route.test.ts`, `holidays/route.test.ts`, `dashboard/page.tsx`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
- **Why does `cn()` connect `cn` to `idle-session-guard.tsx`, `Button`, `work-request-list.tsx`, `roles.ts`, `request-form.tsx`, `app-shell.tsx`, `resolutions/page.tsx`, `policy-dialog.tsx`, `formatDays`, `dashboard/page.tsx`, `resolutions/types.ts`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **What connects `@commitlint/config-conventional`, `uvx`, `nexus-mcp` to the rest of the system?**
  _912 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Business Requirements Document — LeaveTrack v1.0` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._
- **Should `getAuthProvider` be split into smaller, more focused modules?**
  _Cohesion score 0.14461538461538462 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.05714285714285714 - nodes in this community are weakly interconnected._