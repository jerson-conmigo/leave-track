# Graph Report - leave-track  (2026-11-30)

## Corpus Check
- 373 files · ~186,175 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 6, .csv 2, .example 1)

## Summary
- 2201 nodes · 6454 edges · 110 communities (97 shown, 13 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 150 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c1479591`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Business Requirements Document — LeaveTrack v1.0
- session-renewal.test.ts
- ADR-LeaveTrack-E001 — Auth & Session Strategy
- Product Requirements Document — LeaveTrack v1.0
- package.json
- Architecture Document — LeaveTrack v1.0
- compilerOptions
- devDependencies
- dependencies
- scripts
- components.json
- notifications.test.ts
- Step 3: Review
- /epav
- Steps
- Review Checklist
- Review Checklist
- Review Checklist
- Review Checklist
- e2e/helpers.ts
- Review Checklist
- Review Checklist
- Review Checklist
- Review Checklist
- Steps
- contract.test.ts
- Steps
- Steps
- mock/store.ts
- .prettierrc.json
- pr-verifier.md
- Steps
- Steps
- nexus
- extends
- postcss.config.mjs
- db/helpers.ts
- propose-dialog.tsx
- api/errors.ts
- session.ts
- data/types.ts
- AppError
- decide.test.ts
- login/actions.ts
- cn
- local-scripts.test.ts
- Prove the test can fail (from TASK-010)
- LeaveTrack UI — Design System
- account-actions.test.ts
- balance-ledger.test.ts
- Database
- implement-api-route.md
- implement-ui-component.md
- write-migration.md
- notifications/types.ts
- accrual/route.ts
- openapi.test.ts
- lib/format.ts
- repository.ts
- Button
- Steps
- vitest
- resolution-card.tsx
- auth.spec.ts
- theme.ts
- vercel.json
- Revision v1.1 — EPIC 2 (2026-11-26)
- tokens.test.ts
- provider.ts
- app-shell.tsx
- decision-dialog.tsx
- leave-request.ts
- leave-requests/index.ts
- ref_node_path
- Steps
- submit.ts
- ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR
- ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions
- openapi.ts
- action-errors.test.ts
- next
- USER_IDS
- repo-hygiene.test.ts
- e2e-supabase-harness.test.ts
- request-form.tsx
- login/page.tsx
- balance-writers.test.ts
- expire.test.ts
- /dev-tasks-planner
- LeaveRequestView
- Retro — Day 0 scaffold (2026-11-24)
- sign-in-throttle.test.ts
- repositories.ts
- ADR-LeaveTrack-E002 — Monthly Accrual: Idempotency, Catch-up, and Triggering
- with-error-handler.ts
- local-env.test.ts
- invite-user.mjs
- env.ts
- Coding Standards — LeaveTrack
- Notifier
- Project Instructions
- /scaffold
- respond.test.ts

## God Nodes (most connected - your core abstractions)
1. `cn()` - 116 edges
2. `vitest` - 84 edges
3. `next` - 70 edges
4. `AppError` - 60 edges
5. `Button()` - 50 edges
6. `getSession` - 40 edges
7. `lucide-react` - 40 edges
8. `createTestDb()` - 39 edges
9. `formatDays()` - 38 edges
10. `USER_IDS` - 35 edges

## Surprising Connections (you probably didn't know these)
- `Decision` --references--> `POST()`  [INFERRED]
  docs/arch-docs/ADR-LeaveTrack-E002-Accrual-Idempotency.md → app/api/test/reset/route.ts
- `Measure layout only after it settles (from TASK-055)` --references--> `FormControl()`  [INFERRED]
  knowledge/patterns/implement-and-test.md → components/ui/form.tsx
- `Layout & breakpoints` --references--> `Sheet()`  [INFERRED]
  knowledge/design-system.md → components/ui/sheet.tsx
- `API route handlers` --references--> `withErrorHandler()`  [INFERRED]
  knowledge/rules/coding-standards.md → lib/api/with-error-handler.ts
- `Security changes` --references--> `safeRedirectPath()`  [INFERRED]
  docs/arch-docs/ARCH-LeaveTrack-v1.0.md → lib/auth/roles.ts

## Import Cycles
- None detected.

## Communities (110 total, 13 thin omitted)

### Community 0 - "Business Requirements Document — LeaveTrack v1.0"
Cohesion: 0.09
Nodes (21): Additional Functional Requirements, Additional Risks, Additional Stakeholder Concerns, Additional Success Criteria, Assumptions, Business Context, Business Requirements Document — LeaveTrack v1.0, Constraints (+13 more)

### Community 1 - "session-renewal.test.ts"
Cohesion: 0.20
Nodes (14): proxyCookieIO(), HEARTBEAT_INTERVAL_SECONDS, HEARTBEAT_PATH, sessionPolicy, shouldRenew(), TOUCH_INTERVAL_SECONDS, WARNING_SECONDS, renewSession() (+6 more)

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

### Community 11 - "notifications.test.ts"
Cohesion: 0.05
Nodes (55): mockRepository, mockDb, LeaveRequest, memoryCancelStore, memoryDecideStore, memorySubmitStore, createPostgresDecideStore(), createPostgresSubmitStore() (+47 more)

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

### Community 19 - "e2e/helpers.ts"
Cohesion: 0.12
Nodes (28): OPERATIONS, create(), daysFromToday(), enlargeText(), expectNoHorizontalOverflow(), expectNotUnderHeader(), expectSelectsNotClipped(), expectTapTargets() (+20 more)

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

### Community 25 - "contract.test.ts"
Cohesion: 0.08
Nodes (35): AccrualResultSchema, AuditEventSchema, AuditRequestRecordSchema, BalanceSummarySchema, CancelLeaveRequestResultSchema, DecideLeaveRequestResultSchema, DecideWarningSchema, EmployeeAuditHistorySchema (+27 more)

### Community 26 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Orient with your knowledge graph (if one exists), 2 — Load context in priority order, 3 — Output this summary, nothing else, 4 — Stop, Arguments, /evaluate, Steps

### Community 27 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Blast radius check, 2 — Write the implementation blueprint, 3 — State constraints, 4 — Stop and wait, /plan, Prerequisite, Steps

### Community 28 - "mock/store.ts"
Cohesion: 0.06
Nodes (31): accrualRuns, auditLog, BALANCE_ROWS, LAST_ACCRUAL_AT, LEAVE_TYPE_IDS, leaveBalances, leavePolicies, leaveTypes (+23 more)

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

### Community 36 - "db/helpers.ts"
Cohesion: 0.09
Nodes (34): B30 — PGlite lifecycle and CI memory (2026-11-26), leaveRequests, AUDIT_LOG_LIMIT, @electric-sql/pglite, insertOldRequest(), track, insertPending(), MIA_REPORTS (+26 more)

### Community 37 - "propose-dialog.tsx"
Cohesion: 0.12
Nodes (43): AuditPage(), metadata, one(), forgotPasswordAction(), LoginState, ALL_EMPLOYEES, AuditFilters(), AuditFiltersProps (+35 more)

### Community 38 - "api/errors.ts"
Cohesion: 0.20
Nodes (13): POST, cancelLeaveRequestAction(), submitLeaveRequestAction(), API additions (planned), ERROR_STATUS, ErrorCode, isAppError(), ActionResult (+5 more)

### Community 39 - "session.ts"
Cohesion: 0.27
Nodes (9): Session, RequestIdSchema, Logger, failureToError(), settle(), ResolutionDeps, ResolutionView, getResolutionDeps (+1 more)

### Community 40 - "data/types.ts"
Cohesion: 0.08
Nodes (23): AUDIT_ACTIONS, AuditEvent, AuditHistoryFilter, AuditRequestRecord, CancelLeaveRequestResult, DecideLeaveRequestResult, DecideWarning, Decision (+15 more)

### Community 41 - "AppError"
Cohesion: 0.21
Nodes (26): GET, GET, POST, POST, POST, POST, POST, POST (+18 more)

### Community 42 - "decide.test.ts"
Cohesion: 0.08
Nodes (27): ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port, Consequences, Context, Decision, Options considered, Security-scoped queries: assert the scope structurally (from TASK-013), SqlClient, SqlRow (+19 more)

### Community 43 - "login/actions.ts"
Cohesion: 0.21
Nodes (19): Security rules, ConfirmQuery, GET, setPasswordAction(), SetPasswordState, endSessionAction(), loginAction(), logoutAction() (+11 more)

### Community 44 - "cn"
Cohesion: 0.10
Nodes (33): setThemeAction(), THEME_LABEL, UserMenu(), UserMenuProps, STATUS_META, Avatar(), AvatarBadge(), AvatarFallback() (+25 more)

### Community 45 - "local-scripts.test.ts"
Cohesion: 0.13
Nodes (29): LOCAL_HOSTS, listAllAuthUsers(), LOCAL_DEV_PASSWORD, main(), planSeed(), pushArgs(), assertLocal(), exitWith() (+21 more)

### Community 46 - "Prove the test can fail (from TASK-010)"
Cohesion: 0.08
Nodes (25): "Authorize before any database access" — prove it with a repository spy (from TASK-015), Browser e2e recipe (from TASK-016), Changing tooling versions: diff the resolved config, measure before thresholding (from TASK-021), Cross-cutting invariants: matrix + writer registry (from TASK-018), Defense in depth for "exactly once" writes (from TASK-014), Fail-closed configuration: test build time and runtime separately (from TASK-019), Headless browser tests with Radix overlays, Local dev tooling: local-only by construction, hosted only by explicit flag (from TASK-054) (+17 more)

### Community 48 - "LeaveTrack UI — Design System"
Cohesion: 0.12
Nodes (15): Backlog, Color tokens, Components, Core, Dark theme (TASK-047), Iconography, Layout & breakpoints, Leave types (+7 more)

### Community 50 - "account-actions.test.ts"
Cohesion: 0.15
Nodes (12): LEGACY_SESSION_COOKIES, SESSION_COOKIE, sessionCookieOptions(), mockAuthProvider, NOT_LINKED_MESSAGE, WritableJar, state, fakeJar() (+4 more)

### Community 52 - "balance-ledger.test.ts"
Cohesion: 0.06
Nodes (52): Database, applyRecoveries(), memoryAccrualStore, currentPeriod(), monthsToAccrue(), nextPeriod(), createPostgresAccrualStore(), AccrualDeps (+44 more)

### Community 53 - "Database"
Cohesion: 0.08
Nodes (24): Accrual job (TASK-017), API documentation (TASK-057), Approvals (TASK-026), Balance history (TASK-029), Database, Day 1 hand-off notes, Environment, HR audit (TASK-015) (+16 more)

### Community 57 - "notifications/types.ts"
Cohesion: 0.13
Nodes (21): append(), writeRequestCancelledMemory(), writeRequestDecidedMemory(), writeRequestSubmittedMemory(), writeResolutionProposedMemory(), writeResolutionResponseMemory(), cancelledKey(), decidedKey() (+13 more)

### Community 58 - "accrual/route.ts"
Cohesion: 0.17
Nodes (11): GET, handler(), POST, GET, handler, POST, getAccrualDeps(), isCronAuthorized() (+3 more)

### Community 59 - "openapi.test.ts"
Cohesion: 0.16
Nodes (12): SessionTiming, ResolutionExpiryResult, AuditParamsSchema, AuditQuerySchema, ListQuerySchema, zod, Doc, EXCLUDED (+4 more)

### Community 60 - "lib/format.ts"
Cohesion: 0.18
Nodes (36): ApprovalQueue(), ApprovalQueueProps, BalanceHint(), ActionBadge(), AuditTable(), EmptyState(), EmptyStateProps, LeaveTypeBadge() (+28 more)

### Community 61 - "repository.ts"
Cohesion: 0.06
Nodes (30): availableForRequest(), buildBalanceSummaries(), PendingRange, byId(), toView(), typeOf(), userName(), createPostgresRepository() (+22 more)

### Community 62 - "Button"
Cohesion: 0.19
Nodes (17): AppError(), ForbiddenPage(), metadata, NotFound(), NotificationBell(), StatusScreen(), StatusScreenProps, NotificationList() (+9 more)

### Community 63 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Inspect changes, 2 — Stage deliberately, 3 — Write the commit message, 4 — Confirm, /commit, Steps, When to use

### Community 64 - "vitest"
Cohesion: 0.13
Nodes (13): isPublicPath(), isRole(), matches(), MAX_REDIRECT_LENGTH, NEVER_REDIRECT_TO, PUBLIC_PATHS, REDIRECT_BASES, REDIRECT_GUARDS (+5 more)

### Community 65 - "resolution-card.tsx"
Cohesion: 0.14
Nodes (36): CancelRequestButton(), AcceptButton(), appliedText(), proposalText(), ResolutionCard(), ACTIVITY_EVENTS, IdleSessionGuard(), IdleSessionGuardProps (+28 more)

### Community 66 - "auth.spec.ts"
Cohesion: 0.15
Nodes (18): acceptInvite(), admin, anon, DEV_NOTICE_TEXT, env, noSession, sql, assertTestEmail() (+10 more)

### Community 67 - "theme.ts"
Cohesion: 0.18
Nodes (12): metadata, RootLayout(), viewport, Toaster(), htmlClassFor(), parseTheme(), THEME_COOKIE, THEME_COOKIE_MAX_AGE (+4 more)

### Community 69 - "Revision v1.1 — EPIC 2 (2026-11-26)"
Cohesion: 0.12
Nodes (15): API Design (selected), Architecture Document — LeaveTrack v1.0, Considered and not adopted, Data Model, Data model additions (planned), Deployment changes, Deployment Topology, EPIC 2 decisions (adopted 2026-11-26) (+7 more)

### Community 70 - "tokens.test.ts"
Cohesion: 0.25
Nodes (7): contrast(), css, dark, light, luminance(), PAIRS, systemDark

### Community 71 - "provider.ts"
Cohesion: 0.07
Nodes (23): ForgotPasswordState, CookieIO, CookieToSet, SESSION_MAX_AGE_SECONDS, AuthProvider, EmailLinkType, NO_PROVIDER_SESSION, ProviderResult (+15 more)

### Community 72 - "app-shell.tsx"
Cohesion: 0.10
Nodes (30): AuthenticatedLayout(), dynamic, metadata, SetPasswordPage(), dynamic, ForgotPasswordPage(), metadata, AppShell() (+22 more)

### Community 74 - "decision-dialog.tsx"
Cohesion: 0.23
Nodes (16): DecisionDialog(), confirm(), handleOpenChange(), DecisionDialogProps, DeclineButton(), Dialog(), DialogContent(), DialogDescription() (+8 more)

### Community 75 - "leave-request.ts"
Cohesion: 0.27
Nodes (8): DecisionInput, DecisionSchema, LeaveRequestInput, LeaveRequestSchema, OVERLAP_MESSAGE, RejectReasonSchema, spanDays(), valid

### Community 76 - "leave-requests/index.ts"
Cohesion: 0.14
Nodes (17): POST, NO_STORE, decideLeaveRequestAction(), Driver, getSql(), globalForDb, wrap(), DecideDeps (+9 more)

### Community 77 - "ref_node_path"
Cohesion: 0.09
Nodes (13): RFC-4180, METRICS, rows, matches, previous, STATUSES, [taskId, status, csvArg], temp (+5 more)

### Community 79 - "Steps"
Cohesion: 0.22
Nodes (8): 0 — Run code review first, 1 — Gather context, 2 — Draft the PR, 3 — Push and open the PR, 4 — Output, /create-pr, Steps, When to use

### Community 80 - "submit.ts"
Cohesion: 0.29
Nodes (12): Backlog (deferred, owner = Day 1 team), daysBefore(), todayUtc(), LeaveTypeName, toRequestView(), countDays(), CancelDeps, cancelLeaveRequest() (+4 more)

### Community 81 - "ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR, Consequences, Context, Decision, Implementation note (TASK-026)

### Community 82 - "ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions, Consequences, Context, Decision, Implementation note (TASK-029)

### Community 83 - "openapi.ts"
Cohesion: 0.12
Nodes (22): buildOpenApiDocument(), ComponentName, COMPONENTS, COOKIE, errors(), input(), JsonSchema, parameters() (+14 more)

### Community 84 - "action-errors.test.ts"
Cohesion: 0.20
Nodes (8): getSession, input, service, appFiles, code(), files(), rel(), root

### Community 85 - "next"
Cohesion: 0.17
Nodes (13): POST, markNotificationsReadAction(), getMarkReadDeps(), createPostgresNotificationReadStore(), markNotificationsRead(), MarkReadDeps, MarkReadSchema, memoryNotificationReadStore (+5 more)

### Community 87 - "USER_IDS"
Cohesion: 0.12
Nodes (24): renewSessionToken(), getSessionSecret(), isClaims(), MAX_TOKEN_LENGTH, newSessionId(), renewClaims(), SessionClaims, sign() (+16 more)

### Community 88 - "repo-hygiene.test.ts"
Cohesion: 0.67
Nodes (3): git(), ignored(), root

### Community 89 - "e2e-supabase-harness.test.ts"
Cohesion: 0.18
Nodes (10): accessTokenFromCookies(), TEST_EMAIL_DOMAIN, testEmail(), assertPortFree(), probePort(), local, @supabase/ssr, harnessDir (+2 more)

### Community 90 - "request-form.tsx"
Cohesion: 0.16
Nodes (19): EMPTY, localToday(), RequestForm(), RequestFormProps, shiftLocalDate(), FormControl(), FormDescription(), FormField() (+11 more)

### Community 91 - "login/page.tsx"
Cohesion: 0.13
Nodes (17): HIGHLIGHTS, LoginPage(), metadata, NOTICES, signedOutNotice(), SignedOutBroadcast(), DEV_LOGIN_HOSTS, DevAccount (+9 more)

### Community 92 - "balance-writers.test.ts"
Cohesion: 0.31
Nodes (8): appFiles, files(), MOCK_FIELD, normalise(), root, Table, writersOf(), writesTable()

### Community 93 - "expire.test.ts"
Cohesion: 0.06
Nodes (48): applyRecoveries(), toNumber(), writeResolutionProposed(), clampAmounts(), fromCents(), recoverySchedule(), toCents(), assertNoOpen() (+40 more)

### Community 94 - "/dev-tasks-planner"
Cohesion: 0.12
Nodes (17): APPLY — Generate the CSV(s) programmatically, Arguments, /dev-tasks-planner, EVALUATE — Read the source material and the real repo state, Every `Blocked` row cites the exact reason and states the fallback, Every `Done` row states its own Day-1 forward path, Every task cites the project's own established patterns by name, not generic prose, File structure and exact schema (+9 more)

### Community 95 - "LeaveRequestView"
Cohesion: 0.29
Nodes (4): LeaveRequestView, TeamRequestView, balancesFor(), reads()

### Community 96 - "Retro — Day 0 scaffold (2026-11-24)"
Cohesion: 0.33
Nodes (5): Coverage baseline (TASK-021, 2026-11-26), EPIC 2 planning (2026-11-26), Fixed in VALIDATE, Retro — Day 0 scaffold (2026-11-24), What went well

### Community 97 - "sign-in-throttle.test.ts"
Cohesion: 0.12
Nodes (26): clientIp(), digest(), isSignInThrottled(), MAX_FAILURES_PER_EMAIL, MAX_FAILURES_PER_IP, recordSignInFailure(), SIGN_IN_WINDOW_SECONDS, signInKeys (+18 more)

### Community 98 - "repositories.ts"
Cohesion: 0.06
Nodes (57): AGENTS.md — LeaveTrack, Frontend standards, Git conventions, Project, Quality gates (must pass before merge), Stack, Task tracking, Where things go (+49 more)

### Community 99 - "ADR-LeaveTrack-E002 — Monthly Accrual: Idempotency, Catch-up, and Triggering"
Cohesion: 0.29
Nodes (6): ADR-LeaveTrack-E002 — Monthly Accrual: Idempotency, Catch-up, and Triggering, Consequences, Context, Decision, Options considered, Policy changes vs catch-up

### Community 100 - "with-error-handler.ts"
Cohesion: 0.14
Nodes (18): ASSETS, dynamic, GET, dynamic, GET, dynamic, GET, dynamic (+10 more)

### Community 102 - "local-env.test.ts"
Cohesion: 0.11
Nodes (10): dir, script, run(), SECRET_VALUES, stub, LOCAL_STATUS, makeStub(), dir (+2 more)

### Community 103 - "invite-user.mjs"
Cohesion: 0.27
Nodes (7): @supabase/supabase-js, Email, inviteUser(), main(), MESSAGES, hostOf(), USER

### Community 104 - "env.ts"
Cohesion: 0.08
Nodes (24): notFound(), POST(), tokenMatches(), register(), globalForSession, DEPLOYED_APP_ENVS, DEPLOYED_VERCEL_ENVS, EnvSchema (+16 more)

### Community 105 - "Coding Standards — LeaveTrack"
Cohesion: 0.18
Nodes (10): API route handlers, Coding Standards — LeaveTrack, Dependencies, Hard-won rules (from Day 0 VALIDATE), Logging, Next.js 16, Testing, TypeScript (+2 more)

### Community 109 - "Notifier"
Cohesion: 0.24
Nodes (8): Backend standards, ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox, Consequences, Context, Decision, Implementation note (TASK-030), atomically(), Notifier

### Community 111 - "Project Instructions"
Cohesion: 0.22
Nodes (8): Codebase Exploration, Completion Summary, Graphify Integration, Implementation Guidelines, Project Context, Project Instructions, Project-Specific Decisions, Testing and Validation

### Community 112 - "/scaffold"
Cohesion: 0.25
Nodes (7): APPLY — Generate the Complete Boilerplate, Ecosystem reference, EVALUATE — Understand the Architecture and Design, PLAN — Boilerplate + UI Shell + Project Rules, Prerequisites, /scaffold, VALIDATE — Validate Infrastructure + Design Fidelity

### Community 118 - "respond.test.ts"
Cohesion: 0.08
Nodes (24): resetMockDb(), memory(), memoryBackend(), memory(), memoryHarness(), memory(), Actor, Backend (+16 more)

## Knowledge Gaps
- **774 isolated node(s):** `@commitlint/config-conventional`, `uvx`, `nexus-mcp`, `semi`, `singleQuote` (+769 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 949 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `session-renewal.test.ts`, `package.json`, `notifications.test.ts`, `contract.test.ts`, `mock/store.ts`, `db/helpers.ts`, `api/errors.ts`, `session.ts`, `data/types.ts`, `decide.test.ts`, `local-scripts.test.ts`, `account-actions.test.ts`, `balance-ledger.test.ts`, `accrual/route.ts`, `openapi.test.ts`, `lib/format.ts`, `repository.ts`, `resolution-card.tsx`, `theme.ts`, `tokens.test.ts`, `provider.ts`, `leave-request.ts`, `leave-requests/index.ts`, `ref_node_path`, `action-errors.test.ts`, `USER_IDS`, `repo-hygiene.test.ts`, `e2e-supabase-harness.test.ts`, `login/page.tsx`, `balance-writers.test.ts`, `expire.test.ts`, `sign-in-throttle.test.ts`, `with-error-handler.ts`, `local-env.test.ts`, `invite-user.mjs`, `env.ts`, `respond.test.ts`?**
  _High betweenness centrality (0.141) - this node is a cross-community bridge._
- **Why does `next` connect `next` to `session-renewal.test.ts`, `package.json`, `contract.test.ts`, `mock/store.ts`, `propose-dialog.tsx`, `api/errors.ts`, `session.ts`, `AppError`, `login/actions.ts`, `account-actions.test.ts`, `accrual/route.ts`, `lib/format.ts`, `repository.ts`, `Button`, `vitest`, `theme.ts`, `app-shell.tsx`, `leave-requests/index.ts`, `USER_IDS`, `login/page.tsx`, `repositories.ts`, `with-error-handler.ts`, `env.ts`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._
- **Why does `cn()` connect `cn` to `resolution-card.tsx`, `repositories.ts`, `propose-dialog.tsx`, `app-shell.tsx`, `Coding Standards — LeaveTrack`, `decision-dialog.tsx`, `request-form.tsx`, `lib/format.ts`, `Button`?**
  _High betweenness centrality (0.032) - this node is a cross-community bridge._
- **What connects `@commitlint/config-conventional`, `uvx`, `nexus-mcp` to the rest of the system?**
  _774 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Business Requirements Document — LeaveTrack v1.0` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06060606060606061 - nodes in this community are weakly interconnected._
- **Should `Architecture Document — LeaveTrack v1.0` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._