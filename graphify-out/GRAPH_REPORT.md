# Graph Report - leave-track  (2026-12-01)

## Corpus Check
- 515 files · ~275,221 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 6, .csv 2, .example 1)

## Summary
- 2943 nodes · 9830 edges · 140 communities (120 shown, 20 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 179 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4723c08a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Business Requirements Document — LeaveTrack v1.0
- data/types.ts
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
- dev-accounts.ts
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
- request-form.tsx
- next
- provider.ts
- leave-requests/index.ts
- isDeployedEnv
- account-actions.test.ts
- notifications.test.ts
- work-requests.test.ts
- work-requests/types.ts
- local-scripts.test.ts
- Prove the test can fail (from TASK-010)
- mock/store.ts
- getAuthProvider
- api/errors.ts
- Database
- implement-api-route.md
- implement-ui-component.md
- write-migration.md
- User
- @playwright/test
- action-errors.test.ts
- approval-queue.tsx
- vitest
- roles.ts
- e2e/helpers.ts
- work-request-list.tsx
- ref_node_child_process
- vercel.json
- Revision v1.1 — EPIC 2 (2026-11-26)
- tokens.test.ts
- policies/memory-store.ts
- AppError
- local-env.test.ts
- openapi.test.ts
- store.test.ts
- next.config.ts
- Steps
- propose.test.ts
- ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR
- users/postgres-store.ts
- buildOpenApiDocument
- db/helpers.ts
- with-error-handler.ts
- resolutions/page.tsx
- getSession
- auth.spec.ts
- notifications/types.ts
- balance-writers.test.ts
- leave-request.ts
- app-shell.tsx
- openapi.ts
- ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox
- idle-session-guard.tsx
- Coding Standards — LeaveTrack
- login/actions.ts
- seriousA11yViolations
- users/memory-store.ts
- session.ts
- contract.test.ts
- ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions
- accessible-calendar.md
- Pattern — Implement-and-test chain
- users/service.ts
- session.test.ts
- ref_node_path
- Project Instructions
- holidays/service.ts
- resolutions/validation.ts
- heartbeat-route.test.ts
- settings/service.ts
- ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar
- login-redirect.test.ts
- formatDays
- ADR-LeaveTrack-E011 — HR Settings
- Steps
- lucide-react
- ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash)
- repository.ts
- LeaveTrack UI glossary
- cn
- ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts
- Postgres guards and backfills (learned in TASK-059)
- ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port
- zod
- cto-integrity.test.ts
- repositories.ts
- toAppError
- env.ts
- ADR-LeaveTrack-E012 — User Administration
- signInAs
- work-requests.spec.ts
- Backlog (deferred, owner = Day 1 team)

## God Nodes (most connected - your core abstractions)
1. `AppError` - 131 edges
2. `cn()` - 118 edges
3. `vitest` - 108 edges
4. `next` - 102 edges
5. `getSession` - 88 edges
6. `Button()` - 76 edges
7. `ok()` - 71 edges
8. `createTestDb()` - 61 edges
9. `lucide-react` - 57 edges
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

## Communities (140 total, 20 thin omitted)

### Community 0 - "Business Requirements Document — LeaveTrack v1.0"
Cohesion: 0.09
Nodes (21): Additional Functional Requirements, Additional Risks, Additional Stakeholder Concerns, Additional Success Criteria, Assumptions, Business Context, Business Requirements Document — LeaveTrack v1.0, Constraints (+13 more)

### Community 1 - "data/types.ts"
Cohesion: 0.06
Nodes (29): AccrualResult, AccrualRun, AUDIT_ACTIONS, AuditAction, AuditEntryView, AuditEvent, AuditFilter, AuditHistoryFilter (+21 more)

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
Cohesion: 0.09
Nodes (81): createUserAction(), deactivateUserAction(), updateUserAction(), recordConflictExceptionAction(), forgotPasswordAction(), LoginState, DecisionDialog(), confirm() (+73 more)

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

### Community 19 - "dev-accounts.ts"
Cohesion: 0.25
Nodes (9): DEV_LOGIN_HOSTS, DevAccount, devLoginAccountsEnabled(), isDevLoginHost(), LOCAL_DEV_PASSWORD, RawEnv, ROLE_ORDER, ON (+1 more)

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
Cohesion: 0.08
Nodes (38): listWorkRequests(), UserRow, AUDIT_LOG_LIMIT, LeaveTypeName, SqlClient, SqlRow, toIso(), toHoliday() (+30 more)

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

### Community 36 - "request-form.tsx"
Cohesion: 0.13
Nodes (22): leaveTypeMeta, EMPTY, localToday(), RequestForm(), RequestFormProps, shiftLocalDate(), FormControl(), FormDescription() (+14 more)

### Community 37 - "next"
Cohesion: 0.11
Nodes (16): POST, POST, PATCH, GET, POST, getUserAdminDeps(), reactivateUser(), next (+8 more)

### Community 38 - "provider.ts"
Cohesion: 0.10
Nodes (16): CookieIO, CookieToSet, AuthProvider, EmailLinkType, NO_PROVIDER_SESSION, ProviderResult, sessionTokens, supabaseAuthProvider (+8 more)

### Community 39 - "leave-requests/index.ts"
Cohesion: 0.15
Nodes (16): POST, POST, decideLeaveRequestAction(), getAccrualDeps(), AccrualDeps, Driver, getSql(), globalForDb (+8 more)

### Community 40 - "isDeployedEnv"
Cohesion: 0.11
Nodes (19): ASSETS, dynamic, GET, dynamic, GET, dynamic, GET, notFound() (+11 more)

### Community 41 - "account-actions.test.ts"
Cohesion: 0.12
Nodes (15): LEGACY_SESSION_COOKIES, SESSION_MAX_AGE_SECONDS, sessionCookieOptions(), mockAuthProvider, renewSessionToken(), DEACTIVATED_MESSAGE, NOT_LINKED_MESSAGE, renewSession() (+7 more)

### Community 42 - "notifications.test.ts"
Cohesion: 0.04
Nodes (72): daysBefore(), holidays, DayCountRule, toRequestView(), decideLeaveRequest(), RequestIdSchema, memoryDecideStore, LeaveRequestDecidedNotice (+64 more)

### Community 43 - "work-requests.test.ts"
Cohesion: 0.06
Nodes (66): createPostgresRepository(), Holiday, toNumber(), memoryHolidayStore, createPostgresHolidayStore(), Row, HolidayStore, AddHolidayInput (+58 more)

### Community 44 - "work-requests/types.ts"
Cohesion: 0.05
Nodes (44): DateRangeField(), businessDates(), businessDays(), isWeekend(), utc(), ChargeableLeave, HolidayHistory, leaveChargedDates() (+36 more)

### Community 45 - "local-scripts.test.ts"
Cohesion: 0.14
Nodes (28): postgres, listAllAuthUsers(), LOCAL_DEV_PASSWORD, main(), planSeed(), pushArgs(), assertLocal(), exitWith() (+20 more)

### Community 46 - "Prove the test can fail (from TASK-010)"
Cohesion: 0.09
Nodes (23): "Authorize before any database access" — prove it with a repository spy (from TASK-015), Browser e2e recipe (from TASK-016), Changing tooling versions: diff the resolved config, measure before thresholding (from TASK-021), Cross-cutting invariants: matrix + writer registry (from TASK-018), Defense in depth for "exactly once" writes (from TASK-014), Fail-closed configuration: test build time and runtime separately (from TASK-019), Headless browser tests with Radix overlays, Local dev tooling: local-only by construction, hosted only by explicit flag (from TASK-054) (+15 more)

### Community 48 - "mock/store.ts"
Cohesion: 0.06
Nodes (37): accrualRuns, auditLog, BALANCE_ROWS, baseline(), LAST_ACCRUAL_AT, leaveBalances, leavePolicyVersions, leaveRequests (+29 more)

### Community 50 - "getAuthProvider"
Cohesion: 0.15
Nodes (18): ConfirmQuery, GET, setPasswordAction(), SetPasswordState, dynamic, metadata, SetPasswordPage(), ForgotPasswordState (+10 more)

### Community 52 - "api/errors.ts"
Cohesion: 0.07
Nodes (39): Backend standards, GET, dynamic, GET, GET, handler(), POST, GET (+31 more)

### Community 53 - "Database"
Cohesion: 0.06
Nodes (30): Accrual job (TASK-017), API documentation (TASK-057), Approvals (TASK-026), Balance history (TASK-029), Database, Day 1 hand-off notes, Environment, Holiday / rest day work (TASK-038 Phase B) (+22 more)

### Community 57 - "User"
Cohesion: 0.18
Nodes (3): Real auth provider: prove identity with the provider, name the user yourself (from TASK-024), User, UserAdminStore

### Community 58 - "@playwright/test"
Cohesion: 0.25
Nodes (4): E2E_CRON_SECRET, mobile, local, @playwright/test

### Community 59 - "action-errors.test.ts"
Cohesion: 0.14
Nodes (11): getSession, input, service, appFiles, code(), files(), rel(), root (+3 more)

### Community 60 - "approval-queue.tsx"
Cohesion: 0.15
Nodes (41): ApprovalQueue(), ApprovalQueueProps, BalanceHint(), ActionBadge(), AuditTable(), ACTION_LABEL, actor(), balanceChange() (+33 more)

### Community 62 - "vitest"
Cohesion: 0.05
Nodes (65): memoryAccrualStore, createPostgresAccrualStore(), MAX_CATCH_UP_MONTHS, runMonthlyAccrual(), AccrualOutcome, AccrualStore, AccrualTrigger, AccruedPeriod (+57 more)

### Community 63 - "roles.ts"
Cohesion: 0.08
Nodes (32): APPLY — Generate the Complete Boilerplate, Ecosystem reference, EVALUATE — Understand the Architecture and Design, PLAN — Boilerplate + UI Shell + Project Rules, Prerequisites, /scaffold, VALIDATE — Validate Infrastructure + Design Fidelity, proxyCookieIO() (+24 more)

### Community 64 - "e2e/helpers.ts"
Cohesion: 0.18
Nodes (12): OPERATIONS, enlargeText(), expectNotUnderHeader(), expectSelectsNotClipped(), expectVisibleFocus(), focusedLabel(), focusIndicatorChange(), Role (+4 more)

### Community 66 - "work-request-list.tsx"
Cohesion: 0.07
Nodes (60): ApprovalsPage(), metadata, AuditPage(), metadata, one(), DashboardPage(), metadata, StatCard() (+52 more)

### Community 67 - "ref_node_child_process"
Cohesion: 0.16
Nodes (10): @supabase/supabase-js, Email, inviteUser(), main(), MESSAGES, hostOf(), USER, git() (+2 more)

### Community 69 - "Revision v1.1 — EPIC 2 (2026-11-26)"
Cohesion: 0.12
Nodes (15): API Design (selected), Architecture Document — LeaveTrack v1.0, Considered and not adopted, Data Model, Data model additions (planned), Deployment changes, Deployment Topology, EPIC 2 decisions (adopted 2026-11-26) (+7 more)

### Community 70 - "tokens.test.ts"
Cohesion: 0.25
Nodes (7): contrast(), css, dark, light, luminance(), PAIRS, systemDark

### Community 71 - "policies/memory-store.ts"
Cohesion: 0.19
Nodes (8): LeavePolicyVersion, assertNotAccrued(), dbError(), memoryPolicyStore, PolicyStore, RecoveryAboveRate, ScheduleOutcome, WithdrawOutcome

### Community 72 - "AppError"
Cohesion: 0.22
Nodes (21): POST, POST, POST, POST, POST, proposeResolutionAction(), resolutionTransitionAction(), Transition (+13 more)

### Community 74 - "local-env.test.ts"
Cohesion: 0.14
Nodes (8): dir, script, run(), SECRET_VALUES, stub, LOCAL_STATUS, makeStub(), root

### Community 75 - "openapi.test.ts"
Cohesion: 0.10
Nodes (18): BalanceSummarySchema, ErrorCodeSchema, LeaveRequestViewSchema, ResolutionViewSchema, TeamRequestViewSchema, SessionTiming, BalanceSummary, ResolutionExpiryResult (+10 more)

### Community 76 - "store.test.ts"
Cohesion: 0.30
Nodes (10): createMemoryRateLimitStore(), globalForRateLimit, memoryRateLimitStore, createPostgresRateLimitStore(), BUCKET_SECONDS, bucketStart(), RateLimitStore, RETAIN_SECONDS (+2 more)

### Community 77 - "next.config.ts"
Cohesion: 0.50
Nodes (3): csp, nextConfig, securityHeaders

### Community 79 - "Steps"
Cohesion: 0.22
Nodes (8): 0 — Run code review first, 1 — Gather context, 2 — Draft the PR, 3 — Push and open the PR, 4 — Output, /create-pr, Steps, When to use

### Community 80 - "propose.test.ts"
Cohesion: 0.04
Nodes (61): applyRecoveries(), resetMockDb(), writeResolutionProposed(), writeResolutionResponse(), clampAmounts(), fromCents(), recoverySchedule(), toCents() (+53 more)

### Community 81 - "ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR, Consequences, Context, Decision, Implementation note (TASK-026)

### Community 82 - "users/postgres-store.ts"
Cohesion: 0.27
Nodes (6): Row, Tx, NewUser, UserAdminAction, UserAdminEvent, UserAdminView

### Community 83 - "buildOpenApiDocument"
Cohesion: 0.32
Nodes (8): buildOpenApiDocument(), COMPONENTS, errors(), input(), parameters(), ref(), success(), without()

### Community 84 - "db/helpers.ts"
Cohesion: 0.10
Nodes (25): B30 — PGlite lifecycle and CI memory (2026-11-26), memoryNudgeStore, before(), track, built(), closeAfterEachTest(), closeAll(), migratedDb() (+17 more)

### Community 85 - "with-error-handler.ts"
Cohesion: 0.10
Nodes (34): POST, POST, GET, POST, POST, GET, POST, cancelWorkRequestAction() (+26 more)

### Community 87 - "resolutions/page.tsx"
Cohesion: 0.22
Nodes (11): declinedItems(), metadata, ResolutionsPage(), DeclinedItem, DeclinedReview(), ProposeMode, parseResolutionTab(), RESOLUTION_TABS (+3 more)

### Community 88 - "getSession"
Cohesion: 0.13
Nodes (26): GET, POST, POST, expired, fail(), Failure, policyHistoryAction(), schedulePolicyAction() (+18 more)

### Community 89 - "auth.spec.ts"
Cohesion: 0.10
Nodes (27): acceptInvite(), admin, anon, DEV_NOTICE_TEXT, env, noSession, sql, assertTestEmail() (+19 more)

### Community 90 - "notifications/types.ts"
Cohesion: 0.06
Nodes (50): Approver, approverLabel(), canDecide(), hasApprover(), Person, append(), writeConflictExceptionMemory(), writeRequestCancelledMemory() (+42 more)

### Community 92 - "balance-writers.test.ts"
Cohesion: 0.31
Nodes (8): appFiles, files(), MOCK_FIELD, normalise(), root, Table, writersOf(), writesTable()

### Community 93 - "leave-request.ts"
Cohesion: 0.21
Nodes (11): DecisionInput, DecisionSchema, LeaveRequestInput, LeaveRequestSchema, MAX_LENGTH_MESSAGE, maxLengthMessage(), OVERLAP_MESSAGE, RejectReasonSchema (+3 more)

### Community 94 - "app-shell.tsx"
Cohesion: 0.13
Nodes (24): dynamic, ForgotPasswordPage(), metadata, AppShell(), AppShellProps, Brand(), MobileNav(), activeHref() (+16 more)

### Community 95 - "openapi.ts"
Cohesion: 0.07
Nodes (40): ComponentName, COOKIE, JsonSchema, STATUS_TEXT, adminUser, AuditEventSchema, AuditRequestRecordSchema, DecideWarningSchema (+32 more)

### Community 96 - "ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox"
Cohesion: 0.25
Nodes (5): ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox, Consequences, Context, Decision, Implementation note (TASK-037) — in-app nudges; email split out to TASK-058

### Community 97 - "idle-session-guard.tsx"
Cohesion: 0.06
Nodes (62): AuthenticatedLayout(), metadata, RootLayout(), viewport, APPLY — Generate the CSV(s) programmatically, Arguments, /dev-tasks-planner, EVALUATE — Read the source material and the real repo state (+54 more)

### Community 98 - "Coding Standards — LeaveTrack"
Cohesion: 0.18
Nodes (10): API route handlers, Coding Standards — LeaveTrack, Dependencies, Hard-won rules (from Day 0 VALIDATE), Logging, Next.js 16, Testing, TypeScript (+2 more)

### Community 99 - "login/actions.ts"
Cohesion: 0.13
Nodes (26): Security rules, loginAction(), MockLoginSchema, next, passwordLoginAction(), PasswordLoginSchema, safeRedirectPath(), completeSignIn() (+18 more)

### Community 100 - "seriousA11yViolations"
Cohesion: 0.25
Nodes (10): create(), daysFromToday(), expectNoHorizontalOverflow(), expectTapTargets(), seriousA11yViolations(), USERS, checkPage(), checkPage() (+2 more)

### Community 102 - "users/memory-store.ts"
Cohesion: 0.52
Nodes (6): byId(), change(), dbError(), event(), guard(), memoryUserAdminStore

### Community 103 - "session.ts"
Cohesion: 0.30
Nodes (9): POST, markNotificationsReadAction(), Session, getMarkReadDeps(), createPostgresNotificationReadStore(), markNotificationsRead(), MarkReadDeps, memoryNotificationReadStore (+1 more)

### Community 104 - "contract.test.ts"
Cohesion: 0.10
Nodes (20): AccrualResultSchema, CancelLeaveRequestResultSchema, DecideLeaveRequestResultSchema, EmployeeAuditHistorySchema, HealthSchema, MarkReadResultSchema, MyLeaveContextSchema, ProposeResolutionResultSchema (+12 more)

### Community 105 - "ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions, Consequences, Context, Decision

### Community 107 - "Pattern — Implement-and-test chain"
Cohesion: 0.40
Nodes (4): Check auth changes with a REAL sign-in, and suspect a stale `next dev` (found in TASK-043), e2e: switching users must unload the old pages first (found in TASK-061), Pattern — Implement-and-test chain, Rules of the chain

### Community 108 - "users/service.ts"
Cohesion: 0.33
Nodes (12): Actor, createUser(), deactivateUser(), invalid(), keepAnHrAdmin(), listUsersForAdmin(), requireHr(), requireManager() (+4 more)

### Community 109 - "session.test.ts"
Cohesion: 0.11
Nodes (24): SESSION_COOKIE, getSessionSecret(), globalForSession, isClaims(), MAX_TOKEN_LENGTH, newSessionId(), renewClaims(), SessionClaims (+16 more)

### Community 110 - "ref_node_path"
Cohesion: 0.08
Nodes (13): RFC-4180, METRICS, rows, matches, previous, STATUSES, [taskId, status, csvArg], temp (+5 more)

### Community 111 - "Project Instructions"
Cohesion: 0.22
Nodes (8): Codebase Exploration, Completion Summary, Graphify Integration, Implementation Guidelines, Project Context, Project Instructions, Project-Specific Decisions, Testing and Validation

### Community 112 - "holidays/service.ts"
Cohesion: 0.18
Nodes (16): POST, POST, addHolidayAction(), removeHolidayAction(), run(), todayUtc(), getHolidayDeps(), addHoliday() (+8 more)

### Community 113 - "resolutions/validation.ts"
Cohesion: 0.17
Nodes (10): days, DeclineResolutionSchema, FinalizeResolutionInput, FinalizeResolutionSchema, ProposeResolutionInput, ProposeResolutionSchema, ReproposeResolutionInput, ReproposeResolutionSchema (+2 more)

### Community 114 - "heartbeat-route.test.ts"
Cohesion: 0.40
Nodes (3): ErrorEnvelopeSchema, SessionTimingSchema, jar

### Community 115 - "settings/service.ts"
Cohesion: 0.09
Nodes (30): AGENTS.md — LeaveTrack, Frontend standards, Git conventions, Project, Quality gates (must pass before merge), Stack, Task tracking, Where things go (+22 more)

### Community 116 - "ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar, Consequences, Context, Decision

### Community 118 - "formatDays"
Cohesion: 0.11
Nodes (36): BalancePage(), metadata, metadata, NotificationsPage(), eventAmounts(), NotificationBell(), NotificationList(), Props (+28 more)

### Community 119 - "ADR-LeaveTrack-E011 — HR Settings"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E011 — HR Settings, Consequences, Context, Decision

### Community 120 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Inspect changes, 2 — Stage deliberately, 3 — Write the commit message, 4 — Confirm, /commit, Steps, When to use

### Community 121 - "lucide-react"
Cohesion: 0.18
Nodes (14): AppError(), ForbiddenPage(), metadata, NotFound(), HIGHLIGHTS, LoginPage(), metadata, NOTICES (+6 more)

### Community 122 - "ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash)"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash), Consequences, Context, Decision

### Community 125 - "repository.ts"
Cohesion: 0.06
Nodes (34): Database, currentPeriod(), monthsToAccrue(), nextPeriod(), availableForRequest(), buildBalanceSummaries(), PendingRange, utcDay() (+26 more)

### Community 126 - "LeaveTrack UI glossary"
Cohesion: 0.33
Nodes (5): LeaveTrack UI glossary, Settings names (TASK-040), Strings reviewed (TASK-062), Terms, User administration (TASK-043)

### Community 127 - "cn"
Cohesion: 0.11
Nodes (31): setThemeAction(), THEME_LABEL, UserMenu(), UserMenuProps, Avatar(), AvatarBadge(), AvatarFallback(), AvatarGroup() (+23 more)

### Community 128 - "ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts, Consequences, Context, Decision

### Community 129 - "Postgres guards and backfills (learned in TASK-059)"
Cohesion: 0.29
Nodes (6): A BEFORE INSERT trigger sees the proposed row of an upsert, A rule across two tables: lock per owner, then check (TASK-060), Link an append-only table without an UPDATE, Never edit a migration once it may have run anywhere (TASK-040), Postgres guards and backfills (learned in TASK-059), Re-check under a lock: insert first, then lock

### Community 131 - "ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port, Consequences, Context, Decision, Options considered

### Community 133 - "zod"
Cohesion: 0.14
Nodes (12): HOLIDAY_KINDS, AddHolidaySchema, RemoveHolidaySchema, CONFLICT_DISPOSITIONS, WORK_COMPENSATIONS, DecideWorkRequestSchema, ProcessPayrollSchema, RecordConflictExceptionSchema (+4 more)

### Community 134 - "cto-integrity.test.ts"
Cohesion: 0.09
Nodes (29): Implementation note (TASK-030), applyRecoveries(), addDays(), fromHundredths(), sumDays(), toHundredths(), hasKeepBothException(), isLive() (+21 more)

### Community 135 - "repositories.ts"
Cohesion: 0.09
Nodes (18): Implementation note (TASK-029), LeaveRepository, selectRepository(), LeaveRequestView, Notification, RecoveryScheduleRow, ResolutionEventView, ResolutionGroup (+10 more)

### Community 137 - "toAppError"
Cohesion: 0.14
Nodes (21): cancelLeaveRequestAction(), submitLeaveRequestAction(), updateSettingAction(), reactivateUserAction(), run(), ErrorCode, isAppError(), ActionResult (+13 more)

### Community 141 - "env.ts"
Cohesion: 0.10
Nodes (20): register(), DEPLOYED_APP_ENVS, DEPLOYED_VERCEL_ENVS, EnvSchema, IdleTimeoutMinutesSchema, isLocalUrl(), LOCAL_HOSTS, LOCAL_ONLY_WHEN_NOT_DEPLOYED (+12 more)

### Community 146 - "ADR-LeaveTrack-E012 — User Administration"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E012 — User Administration, Consequences, Context, Decision

### Community 148 - "signInAs"
Cohesion: 0.26
Nodes (7): signInAs(), dialog(), expectDialogFits(), guardReady(), openSignedIn(), proposed(), samInDeficit()

### Community 150 - "work-requests.spec.ts"
Cohesion: 0.17
Nodes (7): future(), MONTHS, pickRange(), WEEKDAYS, SAT, SUN, TUE

### Community 152 - "Backlog (deferred, owner = Day 1 team)"
Cohesion: 0.29
Nodes (6): Backlog (deferred, owner = Day 1 team), Coverage baseline (TASK-021, 2026-11-26), EPIC 2 planning (2026-11-26), Fixed in VALIDATE, Retro — Day 0 scaffold (2026-11-24), What went well

## Knowledge Gaps
- **946 isolated node(s):** `@commitlint/config-conventional`, `uvx`, `nexus-mcp`, `semi`, `singleQuote` (+941 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1178 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **20 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `package.json`, `cto-integrity.test.ts`, `repositories.ts`, `toAppError`, `env.ts`, `dev-accounts.ts`, `postgres-repository.ts`, `request-form.tsx`, `next`, `provider.ts`, `isDeployedEnv`, `account-actions.test.ts`, `notifications.test.ts`, `work-requests.test.ts`, `work-requests/types.ts`, `local-scripts.test.ts`, `mock/store.ts`, `api/errors.ts`, `action-errors.test.ts`, `approval-queue.tsx`, `roles.ts`, `ref_node_child_process`, `tokens.test.ts`, `local-env.test.ts`, `openapi.test.ts`, `store.test.ts`, `propose.test.ts`, `db/helpers.ts`, `with-error-handler.ts`, `getSession`, `auth.spec.ts`, `balance-writers.test.ts`, `leave-request.ts`, `idle-session-guard.tsx`, `login/actions.ts`, `contract.test.ts`, `session.test.ts`, `ref_node_path`, `holidays/service.ts`, `heartbeat-route.test.ts`, `login-redirect.test.ts`, `formatDays`, `repository.ts`?**
  _High betweenness centrality (0.095) - this node is a cross-community bridge._
- **Why does `next` connect `next` to `package.json`, `toAppError`, `Button`, `leave-requests/index.ts`, `isDeployedEnv`, `account-actions.test.ts`, `mock/store.ts`, `getAuthProvider`, `api/errors.ts`, `approval-queue.tsx`, `vitest`, `roles.ts`, `work-request-list.tsx`, `AppError`, `next.config.ts`, `with-error-handler.ts`, `resolutions/page.tsx`, `getSession`, `app-shell.tsx`, `idle-session-guard.tsx`, `login/actions.ts`, `session.ts`, `contract.test.ts`, `session.test.ts`, `holidays/service.ts`, `heartbeat-route.test.ts`, `formatDays`, `lucide-react`, `repository.ts`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Why does `createPostgresDecideStore()` connect `work-requests.test.ts` to `Postgres guards and backfills (learned in TASK-059)`, `cto-integrity.test.ts`, `leave-requests/index.ts`, `repositories.ts`, `notifications.test.ts`, `propose.test.ts`, `vitest`?**
  _High betweenness centrality (0.021) - this node is a cross-community bridge._
- **What connects `@commitlint/config-conventional`, `uvx`, `nexus-mcp` to the rest of the system?**
  _946 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Business Requirements Document — LeaveTrack v1.0` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._
- **Should `data/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05873015873015873 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06060606060606061 - nodes in this community are weakly interconnected._