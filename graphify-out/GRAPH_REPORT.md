# Graph Report - leave-track  (2026-11-30)

## Corpus Check
- 404 files · ~207,235 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 6, .csv 2, .example 1)

## Summary
- 2382 nodes · 7262 edges · 128 communities (111 shown, 17 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 157 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a45fca99`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Business Requirements Document — LeaveTrack v1.0
- auth.spec.ts
- ADR-LeaveTrack-E001 — Auth & Session Strategy
- Product Requirements Document — LeaveTrack v1.0
- package.json
- Architecture Document — LeaveTrack v1.0
- compilerOptions
- devDependencies
- dependencies
- scripts
- components.json
- utils.ts
- Step 3: Review
- /epav
- Steps
- Review Checklist
- Review Checklist
- Review Checklist
- Review Checklist
- getSql
- Review Checklist
- Review Checklist
- Review Checklist
- Review Checklist
- Steps
- decide.test.ts
- Steps
- Steps
- notifications/route.ts
- .prettierrc.json
- pr-verifier.md
- Steps
- Steps
- nexus
- extends
- postcss.config.mjs
- (app)/layout.tsx
- heartbeat-route.test.ts
- provider.ts
- cn
- request-form.tsx
- roles.ts
- repository.ts
- resolution-visibility.test.ts
- vitest
- local-only.mjs
- Prove the test can fail (from TASK-010)
- LeaveRepository
- AppError
- balance-ledger.test.ts
- Database
- implement-api-route.md
- implement-ui-component.md
- write-migration.md
- local-scripts.test.ts
- logger.ts
- idle-session-guard.tsx
- formatDays
- /dev-tasks-planner
- notifications.test.ts
- Steps
- e2e/helpers.ts
- notifications/types.ts
- account-actions.test.ts
- vercel.json
- Revision v1.1 — EPIC 2 (2026-11-26)
- tokens.test.ts
- db/helpers.ts
- ref_node_path
- lib/format.ts
- Button
- env.ts
- leave-request.ts
- Steps
- repositories.ts
- ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR
- notifications/index.ts
- resolution-card.tsx
- ADR-LeaveTrack-E002 — Monthly Accrual: Idempotency, Catch-up, and Triggering
- resolutions/page.tsx
- store.test.ts
- getSession
- ref_node_fs
- login/page.tsx
- balance-writers.test.ts
- /scaffold
- invite-user.mjs
- policies/memory-store.ts
- resolutions/validation.ts
- ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port
- next
- api/errors.ts
- Coding Standards — LeaveTrack
- data/types.ts
- ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox
- ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions
- lucide-react
- openapi.test.ts
- e2e-supabase-harness.test.ts
- LeaveTrack UI — Design System
- mobile-nav.tsx
- signInAs
- Project Instructions
- next.config.ts
- sign-in-throttle.test.ts
- contract.test.ts
- notifications.spec.ts
- rates.test.ts
- test
- set-task-status.mjs
- mock/store.ts
- local-env.mjs
- login/actions.ts
- openapi.ts
- app-shell.tsx
- forgot-password/actions.ts
- instrumentation.ts
- set-task-status.test.ts
- Retro — Day 0 scaffold (2026-11-24)

## God Nodes (most connected - your core abstractions)
1. `cn()` - 116 edges
2. `vitest` - 90 edges
3. `next` - 77 edges
4. `AppError` - 71 edges
5. `Button()` - 56 edges
6. `formatDays()` - 52 edges
7. `getSession` - 48 edges
8. `lucide-react` - 46 edges
9. `createTestDb()` - 46 edges
10. `ok()` - 40 edges

## Surprising Connections (you probably didn't know these)
- `Decision` --references--> `POST()`  [INFERRED]
  docs/arch-docs/ADR-LeaveTrack-E002-Accrual-Idempotency.md → app/api/test/reset/route.ts
- `Measure layout only after it settles (from TASK-055)` --references--> `FormControl()`  [INFERRED]
  knowledge/patterns/implement-and-test.md → components/ui/form.tsx
- `Layout & breakpoints` --references--> `Sheet()`  [INFERRED]
  knowledge/design-system.md → components/ui/sheet.tsx
- `Testing` --references--> `seriousA11yViolations()`  [INFERRED]
  knowledge/rules/coding-standards.md → e2e/helpers.ts
- `API route handlers` --references--> `withErrorHandler()`  [INFERRED]
  knowledge/rules/coding-standards.md → lib/api/with-error-handler.ts

## Import Cycles
- None detected.

## Communities (128 total, 17 thin omitted)

### Community 0 - "Business Requirements Document — LeaveTrack v1.0"
Cohesion: 0.09
Nodes (21): Additional Functional Requirements, Additional Risks, Additional Stakeholder Concerns, Additional Success Criteria, Assumptions, Business Context, Business Requirements Document — LeaveTrack v1.0, Constraints (+13 more)

### Community 1 - "auth.spec.ts"
Cohesion: 0.15
Nodes (18): acceptInvite(), admin, anon, DEV_NOTICE_TEXT, env, noSession, sql, assertTestEmail() (+10 more)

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
Cohesion: 0.10
Nodes (21): dependencies, class-variance-authority, clsx, geist, @hookform/resolvers, lucide-react, next, pino (+13 more)

### Community 9 - "scripts"
Cohesion: 0.07
Nodes (28): scripts, build, db:check:local, db:migrate:local, db:push:hosted, db:reset, db:reset:local, db:seed:auth (+20 more)

### Community 10 - "components.json"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 11 - "utils.ts"
Cohesion: 0.19
Nodes (19): DashboardPage(), metadata, StatCard(), Loading(), metadata, NewRequestPage(), BalanceCard(), BalanceCardProps (+11 more)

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

### Community 19 - "getSql"
Cohesion: 0.14
Nodes (14): GET, handler(), POST, getAccrualDeps(), AccrualDeps, selectRepository(), Driver, getSql() (+6 more)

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

### Community 25 - "decide.test.ts"
Cohesion: 0.21
Nodes (10): ANA, audit(), balance(), BEN, CARLA, MAYA, R, requestRow() (+2 more)

### Community 26 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Orient with your knowledge graph (if one exists), 2 — Load context in priority order, 3 — Output this summary, nothing else, 4 — Stop, Arguments, /evaluate, Steps

### Community 27 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Blast radius check, 2 — Write the implementation blueprint, 3 — State constraints, 4 — Stop and wait, /plan, Prerequisite, Steps

### Community 28 - "notifications/route.ts"
Cohesion: 0.22
Nodes (7): GET, handler, POST, getNudgeDeps(), getNudgeDeps, OK, runNotificationNudges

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

### Community 36 - "(app)/layout.tsx"
Cohesion: 0.14
Nodes (17): AuthenticatedLayout(), NotificationsPage(), MyRequestsPage(), metadata, RootLayout(), viewport, AppShell(), Toaster() (+9 more)

### Community 37 - "heartbeat-route.test.ts"
Cohesion: 0.12
Nodes (23): getSessionSecret(), isClaims(), MAX_TOKEN_LENGTH, newSessionId(), renewClaims(), SessionClaims, sign(), signSessionToken() (+15 more)

### Community 38 - "provider.ts"
Cohesion: 0.09
Nodes (18): CookieIO, CookieJar, CookieToSet, SESSION_MAX_AGE_SECONDS, AuthProvider, EmailLinkType, NO_PROVIDER_SESSION, ProviderResult (+10 more)

### Community 39 - "cn"
Cohesion: 0.13
Nodes (28): setThemeAction(), THEME_LABEL, UserMenu(), UserMenuProps, Avatar(), AvatarBadge(), AvatarFallback(), AvatarGroup() (+20 more)

### Community 40 - "request-form.tsx"
Cohesion: 0.15
Nodes (20): EMPTY, localToday(), RequestForm(), RequestFormProps, shiftLocalDate(), FormControl(), FormDescription(), FormField() (+12 more)

### Community 41 - "roles.ts"
Cohesion: 0.11
Nodes (25): proxyCookieIO(), canAccess(), isPublicPath(), isRole(), matches(), MAX_REDIRECT_LENGTH, NEVER_REDIRECT_TO, PUBLIC_PATHS (+17 more)

### Community 42 - "repository.ts"
Cohesion: 0.07
Nodes (47): Database, availableForRequest(), buildBalanceSummaries(), PendingRange, daysBefore(), todayUtc(), utcDay(), utcMonthBounds() (+39 more)

### Community 43 - "resolution-visibility.test.ts"
Cohesion: 0.04
Nodes (61): applyRecoveries(), writeResolutionProposedMemory(), writeResolutionProposed(), writeResolutionResponse(), clampAmounts(), fromCents(), recoverySchedule(), toCents() (+53 more)

### Community 44 - "vitest"
Cohesion: 0.05
Nodes (45): accrualRuns, auditLog, BALANCE_ROWS, baseline(), LAST_ACCRUAL_AT, LEAVE_TYPE_IDS, leavePolicyVersions, leaveRequests (+37 more)

### Community 45 - "local-only.mjs"
Cohesion: 0.19
Nodes (18): listAllAuthUsers(), LOCAL_DEV_PASSWORD, main(), planSeed(), pushArgs(), assertLocal(), exitWith(), LocalOnlyError (+10 more)

### Community 46 - "Prove the test can fail (from TASK-010)"
Cohesion: 0.08
Nodes (24): "Authorize before any database access" — prove it with a repository spy (from TASK-015), Browser e2e recipe (from TASK-016), Changing tooling versions: diff the resolved config, measure before thresholding (from TASK-021), Cross-cutting invariants: matrix + writer registry (from TASK-018), Defense in depth for "exactly once" writes (from TASK-014), Fail-closed configuration: test build time and runtime separately (from TASK-019), Headless browser tests with Radix overlays, Local dev tooling: local-only by construction, hosted only by explicit flag (from TASK-054) (+16 more)

### Community 50 - "AppError"
Cohesion: 0.15
Nodes (25): GET, dynamic, GET, POST, POST, POST, POST, POST (+17 more)

### Community 52 - "balance-ledger.test.ts"
Cohesion: 0.05
Nodes (70): applyRecoveries(), memoryAccrualStore, currentPeriod(), monthsToAccrue(), nextPeriod(), createPostgresAccrualStore(), MAX_CATCH_UP_MONTHS, runMonthlyAccrual() (+62 more)

### Community 53 - "Database"
Cohesion: 0.08
Nodes (25): Accrual job (TASK-017), API documentation (TASK-057), Approvals (TASK-026), Balance history (TASK-029), Database, Day 1 hand-off notes, Environment, HR audit (TASK-015) (+17 more)

### Community 57 - "local-scripts.test.ts"
Cohesion: 0.20
Nodes (9): LOCAL_HOSTS, EXCLUDED_SERVICES, run(), SECRET_VALUES, stub, stub, LOCAL_STATUS, makeStub() (+1 more)

### Community 58 - "logger.ts"
Cohesion: 0.17
Nodes (18): GET, handler, POST, Session, isCronAuthorized(), logNotifier, Logger, runResolutionExpiry() (+10 more)

### Community 59 - "idle-session-guard.tsx"
Cohesion: 0.21
Nodes (18): ACTIVITY_EVENTS, IdleSessionGuard(), IdleSessionGuardProps, SignedOutBroadcast(), absoluteComesFirst(), absoluteWarningAt(), ANNOUNCE_AT, announcement() (+10 more)

### Community 60 - "formatDays"
Cohesion: 0.15
Nodes (42): ApprovalQueue(), ApprovalQueueProps, BalanceHint(), ActionBadge(), AuditTable(), ACTION_LABEL, actor(), balanceChange() (+34 more)

### Community 61 - "/dev-tasks-planner"
Cohesion: 0.12
Nodes (17): APPLY — Generate the CSV(s) programmatically, Arguments, /dev-tasks-planner, EVALUATE — Read the source material and the real repo state, Every `Blocked` row cites the exact reason and states the fallback, Every `Done` row states its own Day-1 forward path, Every task cites the project's own established patterns by name, not generic prose, File structure and exact schema (+9 more)

### Community 62 - "notifications.test.ts"
Cohesion: 0.05
Nodes (64): Backend standards, Implementation note (TASK-030), Time-shift probe: find tests that depend on today's date (from TASK-027), atomically(), SqlClient, SqlRow, toIso(), toNumber() (+56 more)

### Community 63 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Inspect changes, 2 — Stage deliberately, 3 — Write the commit message, 4 — Confirm, /commit, Steps, When to use

### Community 64 - "e2e/helpers.ts"
Cohesion: 0.25
Nodes (16): expectNoHorizontalOverflow(), expectNotUnderHeader(), expectSelectsNotClipped(), expectTapTargets(), expectVisibleFocus(), focusedLabel(), focusIndicatorChange(), future() (+8 more)

### Community 66 - "notifications/types.ts"
Cohesion: 0.08
Nodes (36): append(), writeRequestCancelledMemory(), writeRequestDecidedMemory(), writeRequestSubmittedMemory(), writeResolutionResponseMemory(), ACCRUAL_DUE_BY_DAY, APPROVAL_NUDGE_AFTER_DAYS, nudgeClock() (+28 more)

### Community 67 - "account-actions.test.ts"
Cohesion: 0.19
Nodes (8): SESSION_COOKIE, mockAuthProvider, state, fakeJar(), FakeProvider, fakeSupabaseProvider(), state, state

### Community 69 - "Revision v1.1 — EPIC 2 (2026-11-26)"
Cohesion: 0.12
Nodes (15): API Design (selected), Architecture Document — LeaveTrack v1.0, Considered and not adopted, Data Model, Data model additions (planned), Deployment changes, Deployment Topology, EPIC 2 decisions (adopted 2026-11-26) (+7 more)

### Community 70 - "tokens.test.ts"
Cohesion: 0.25
Nodes (7): contrast(), css, dark, light, luminance(), PAIRS, systemDark

### Community 71 - "db/helpers.ts"
Cohesion: 0.11
Nodes (27): B30 — PGlite lifecycle and CI memory (2026-11-26), memoryNudgeStore, @electric-sql/pglite, built(), closeAfterEachTest(), closeAll(), createTestDb(), migratedDb() (+19 more)

### Community 72 - "ref_node_path"
Cohesion: 0.16
Nodes (10): appFiles, files(), rel(), root, git(), ignored(), root, files() (+2 more)

### Community 74 - "lib/format.ts"
Cohesion: 0.14
Nodes (25): BalancePage(), metadata, NotificationBell(), NotificationList(), Props, RecoverySchedule(), appliedText(), ResolutionCard() (+17 more)

### Community 75 - "Button"
Cohesion: 0.10
Nodes (65): AuditPage(), metadata, one(), forgotPasswordAction(), LoginState, DecisionDialog(), confirm(), handleOpenChange() (+57 more)

### Community 76 - "env.ts"
Cohesion: 0.09
Nodes (22): notFound(), POST(), tokenMatches(), globalForSession, DEPLOYED_APP_ENVS, DEPLOYED_VERCEL_ENVS, EnvSchema, IdleTimeoutMinutesSchema (+14 more)

### Community 77 - "leave-request.ts"
Cohesion: 0.24
Nodes (9): DecisionInput, DecisionSchema, LeaveRequestInput, LeaveRequestSchema, MAX_LENGTH_MESSAGE, OVERLAP_MESSAGE, RejectReasonSchema, spanDays() (+1 more)

### Community 79 - "Steps"
Cohesion: 0.22
Nodes (8): 0 — Run code review first, 1 — Gather context, 2 — Draft the PR, 3 — Push and open the PR, 4 — Output, /create-pr, Steps, When to use

### Community 80 - "repositories.ts"
Cohesion: 0.13
Nodes (18): POST, GET, NO_STORE, POST, metadata, cancelLeaveRequestAction(), submitLeaveRequestAction(), metadata (+10 more)

### Community 81 - "ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR, Consequences, Context, Decision, Implementation note (TASK-026)

### Community 82 - "notifications/index.ts"
Cohesion: 0.33
Nodes (8): POST, markNotificationsReadAction(), getMarkReadDeps(), createPostgresNotificationReadStore(), markNotificationsRead(), MarkReadDeps, memoryNotificationReadStore, NotificationReadStore

### Community 83 - "resolution-card.tsx"
Cohesion: 0.33
Nodes (17): CancelRequestButton(), AcceptButton(), proposalText(), AlertDialog(), AlertDialogAction(), AlertDialogCancel(), AlertDialogContent(), AlertDialogDescription() (+9 more)

### Community 84 - "ADR-LeaveTrack-E002 — Monthly Accrual: Idempotency, Catch-up, and Triggering"
Cohesion: 0.29
Nodes (6): ADR-LeaveTrack-E002 — Monthly Accrual: Idempotency, Catch-up, and Triggering, Consequences, Context, Decision, Options considered, Policy changes vs catch-up

### Community 85 - "resolutions/page.tsx"
Cohesion: 0.09
Nodes (28): AGENTS.md — LeaveTrack, Frontend standards, Git conventions, Project, Quality gates (must pass before merge), Stack, Task tracking, Where things go (+20 more)

### Community 87 - "store.test.ts"
Cohesion: 0.26
Nodes (11): getRateLimitStore(), createMemoryRateLimitStore(), globalForRateLimit, memoryRateLimitStore, createPostgresRateLimitStore(), BUCKET_SECONDS, bucketStart(), RateLimitStore (+3 more)

### Community 88 - "getSession"
Cohesion: 0.17
Nodes (20): POST, POST, expired, fail(), Failure, policyHistoryAction(), schedulePolicyAction(), withdrawPolicyAction() (+12 more)

### Community 89 - "ref_node_fs"
Cohesion: 0.13
Nodes (6): METRICS, rows, dir, script, files(), root

### Community 90 - "login/page.tsx"
Cohesion: 0.11
Nodes (20): dynamic, ForgotPasswordPage(), metadata, HIGHLIGHTS, LoginPage(), metadata, NOTICES, signedOutNotice() (+12 more)

### Community 92 - "balance-writers.test.ts"
Cohesion: 0.31
Nodes (8): appFiles, files(), MOCK_FIELD, normalise(), root, Table, writersOf(), writesTable()

### Community 93 - "/scaffold"
Cohesion: 0.25
Nodes (7): APPLY — Generate the Complete Boilerplate, Ecosystem reference, EVALUATE — Understand the Architecture and Design, PLAN — Boilerplate + UI Shell + Project Rules, Prerequisites, /scaffold, VALIDATE — Validate Infrastructure + Design Fidelity

### Community 94 - "invite-user.mjs"
Cohesion: 0.24
Nodes (8): postgres, @supabase/supabase-js, Email, inviteUser(), main(), MESSAGES, hostOf(), USER

### Community 95 - "policies/memory-store.ts"
Cohesion: 0.20
Nodes (7): assertNotAccrued(), dbError(), memoryPolicyStore, PolicyStore, RecoveryAboveRate, ScheduleOutcome, WithdrawOutcome

### Community 96 - "resolutions/validation.ts"
Cohesion: 0.11
Nodes (15): POLICY_MAX_MONTHS_AHEAD, SchedulePolicyInput, SchedulePolicySchema, WithdrawPolicySchema, days, DeclineResolutionSchema, FinalizeResolutionInput, FinalizeResolutionSchema (+7 more)

### Community 97 - "ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port, Consequences, Context, Decision, Options considered

### Community 98 - "next"
Cohesion: 0.11
Nodes (21): ASSETS, dynamic, GET, dynamic, GET, dynamic, GET, ConfirmQuery (+13 more)

### Community 99 - "api/errors.ts"
Cohesion: 0.14
Nodes (12): POST, decideLeaveRequestAction(), ERROR_STATUS, ErrorCode, BY_CONSTRAINT, BY_SQLSTATE, DbError, getDecideDeps() (+4 more)

### Community 100 - "Coding Standards — LeaveTrack"
Cohesion: 0.18
Nodes (10): API route handlers, Coding Standards — LeaveTrack, Dependencies, Hard-won rules (from Day 0 VALIDATE), Logging, Next.js 16, Testing, TypeScript (+2 more)

### Community 102 - "data/types.ts"
Cohesion: 0.06
Nodes (29): AccrualResult, AccrualRun, AUDIT_ACTIONS, AuditAction, AuditEvent, AuditHistoryFilter, AuditLogEntry, AuditRequestRecord (+21 more)

### Community 103 - "ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox"
Cohesion: 0.25
Nodes (5): ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox, Consequences, Context, Decision, Implementation note (TASK-037) — in-app nudges; email split out to TASK-058

### Community 104 - "ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions"
Cohesion: 0.22
Nodes (6): ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions, Consequences, Context, Decision, Implementation note (TASK-029), RecoveryScheduleRow

### Community 105 - "lucide-react"
Cohesion: 0.29
Nodes (8): AppError(), ForbiddenPage(), metadata, NotFound(), StatusScreen(), StatusScreenProps, class-variance-authority, lucide-react

### Community 106 - "openapi.test.ts"
Cohesion: 0.13
Nodes (14): DecideLeaveRequestResultSchema, LeaveRequestViewSchema, SessionTimingSchema, SessionTiming, ResolutionExpiryResult, AuditParamsSchema, AuditQuerySchema, ListQuerySchema (+6 more)

### Community 107 - "e2e-supabase-harness.test.ts"
Cohesion: 0.18
Nodes (10): accessTokenFromCookies(), TEST_EMAIL_DOMAIN, testEmail(), assertPortFree(), probePort(), local, @supabase/ssr, harnessDir (+2 more)

### Community 108 - "LeaveTrack UI — Design System"
Cohesion: 0.12
Nodes (15): Backlog, Color tokens, Components, Core, Dark theme (TASK-047), Iconography, Layout & breakpoints, Leave types (+7 more)

### Community 109 - "mobile-nav.tsx"
Cohesion: 0.33
Nodes (10): MobileNav(), Sheet(), SheetContent(), SheetDescription(), SheetFooter(), SheetHeader(), SheetOverlay(), SheetPortal() (+2 more)

### Community 110 - "signInAs"
Cohesion: 0.20
Nodes (10): enlargeText(), signInAs(), dialog(), expectDialogFits(), guardReady(), openSignedIn(), proposed(), samInDeficit() (+2 more)

### Community 111 - "Project Instructions"
Cohesion: 0.22
Nodes (8): Codebase Exploration, Completion Summary, Graphify Integration, Implementation Guidelines, Project Context, Project Instructions, Project-Specific Decisions, Testing and Validation

### Community 112 - "next.config.ts"
Cohesion: 0.50
Nodes (3): csp, nextConfig, securityHeaders

### Community 113 - "sign-in-throttle.test.ts"
Cohesion: 0.17
Nodes (15): clientIp(), digest(), isSignInThrottled(), MAX_FAILURES_PER_EMAIL, MAX_FAILURES_PER_IP, recordSignInFailure(), SIGN_IN_WINDOW_SECONDS, signInKeys (+7 more)

### Community 114 - "contract.test.ts"
Cohesion: 0.08
Nodes (32): AccrualResultSchema, AuditEventSchema, BalanceSummarySchema, CancelLeaveRequestResultSchema, DecideWarningSchema, EmployeeAuditHistorySchema, epochSeconds, ErrorCodeSchema (+24 more)

### Community 115 - "notifications.spec.ts"
Cohesion: 0.21
Nodes (5): create(), E2E_CRON_SECRET, daysFromToday(), mobile, @playwright/test

### Community 116 - "rates.test.ts"
Cohesion: 0.21
Nodes (11): ratesNow(), LeavePolicyVersion, rateAt(), RateInEffect, ratesAt(), Version, rate(), HISTORY (+3 more)

### Community 118 - "set-task-status.mjs"
Cohesion: 0.20
Nodes (6): RFC-4180, matches, previous, STATUSES, [taskId, status, csvArg], temp

### Community 119 - "mock/store.ts"
Cohesion: 0.13
Nodes (21): leaveBalances, createMockDb(), globalForMock, mockDb, openingLedger(), LeaveBalance, LeaveTypeName, MockRecovery (+13 more)

### Community 120 - "local-env.mjs"
Cohesion: 0.39
Nodes (6): isLocalUrl(), main(), managedValues(), planEnvFile(), unquote(), URL_KEYS

### Community 121 - "login/actions.ts"
Cohesion: 0.15
Nodes (26): Security rules, GET, setPasswordAction(), SetPasswordState, dynamic, metadata, SetPasswordPage(), endSessionAction() (+18 more)

### Community 122 - "openapi.ts"
Cohesion: 0.17
Nodes (17): buildOpenApiDocument(), ComponentName, COMPONENTS, COOKIE, errors(), input(), JsonSchema, parameters() (+9 more)

### Community 123 - "app-shell.tsx"
Cohesion: 0.23
Nodes (10): AppShellProps, activeHref(), NAV_ITEMS, NavItem, navItemsFor(), GROUP_LABEL, SidebarNav(), SidebarNavProps (+2 more)

### Community 124 - "forgot-password/actions.ts"
Cohesion: 0.33
Nodes (5): ForgotPasswordState, ForgotPasswordSchema, PASSWORD_MAX, PASSWORD_MIN, SetPasswordSchema

### Community 125 - "instrumentation.ts"
Cohesion: 0.38
Nodes (3): register(), assertEnvOrExit(), register()

### Community 126 - "set-task-status.test.ts"
Cohesion: 0.29
Nodes (3): dir, root, script

### Community 127 - "Retro — Day 0 scaffold (2026-11-24)"
Cohesion: 0.33
Nodes (5): Coverage baseline (TASK-021, 2026-11-26), EPIC 2 planning (2026-11-26), Fixed in VALIDATE, Retro — Day 0 scaffold (2026-11-24), What went well

## Knowledge Gaps
- **821 isolated node(s):** `@commitlint/config-conventional`, `uvx`, `nexus-mcp`, `semi`, `singleQuote` (+816 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1008 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `package.json`, `getSql`, `decide.test.ts`, `notifications/route.ts`, `(app)/layout.tsx`, `heartbeat-route.test.ts`, `provider.ts`, `roles.ts`, `repository.ts`, `resolution-visibility.test.ts`, `balance-ledger.test.ts`, `local-scripts.test.ts`, `logger.ts`, `idle-session-guard.tsx`, `notifications.test.ts`, `account-actions.test.ts`, `tokens.test.ts`, `db/helpers.ts`, `ref_node_path`, `lib/format.ts`, `env.ts`, `leave-request.ts`, `store.test.ts`, `getSession`, `ref_node_fs`, `login/page.tsx`, `balance-writers.test.ts`, `invite-user.mjs`, `next`, `api/errors.ts`, `openapi.test.ts`, `e2e-supabase-harness.test.ts`, `sign-in-throttle.test.ts`, `contract.test.ts`, `rates.test.ts`, `mock/store.ts`, `instrumentation.ts`, `set-task-status.test.ts`?**
  _High betweenness centrality (0.135) - this node is a cross-community bridge._
- **Why does `next` connect `next` to `package.json`, `utils.ts`, `getSql`, `notifications/route.ts`, `(app)/layout.tsx`, `heartbeat-route.test.ts`, `provider.ts`, `roles.ts`, `vitest`, `AppError`, `logger.ts`, `formatDays`, `account-actions.test.ts`, `lib/format.ts`, `Button`, `env.ts`, `repositories.ts`, `notifications/index.ts`, `resolutions/page.tsx`, `getSession`, `login/page.tsx`, `api/errors.ts`, `lucide-react`, `next.config.ts`, `contract.test.ts`, `mock/store.ts`, `login/actions.ts`, `app-shell.tsx`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._
- **Why does `SqlClient` connect `notifications.test.ts` to `ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port`, `notifications/types.ts`, `db/helpers.ts`, `repository.ts`, `resolution-visibility.test.ts`, `vitest`, `Prove the test can fail (from TASK-010)`, `notifications/index.ts`, `getSql`, `balance-ledger.test.ts`, `resolutions/page.tsx`, `mock/store.ts`, `store.test.ts`, `decide.test.ts`?**
  _High betweenness centrality (0.032) - this node is a cross-community bridge._
- **What connects `@commitlint/config-conventional`, `uvx`, `nexus-mcp` to the rest of the system?**
  _821 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Business Requirements Document — LeaveTrack v1.0` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06060606060606061 - nodes in this community are weakly interconnected._
- **Should `Architecture Document — LeaveTrack v1.0` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._