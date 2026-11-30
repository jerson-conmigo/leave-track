# Graph Report - leave-track  (2026-11-30)

## Corpus Check
- 385 files · ~195,801 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 6, .csv 2, .example 1)

## Summary
- 2280 nodes · 6787 edges · 123 communities (107 shown, 16 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 156 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3276f74e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Business Requirements Document — LeaveTrack v1.0
- vitest
- ADR-LeaveTrack-E001 — Auth & Session Strategy
- Product Requirements Document — LeaveTrack v1.0
- package.json
- Architecture Document — LeaveTrack v1.0
- compilerOptions
- devDependencies
- dependencies
- scripts
- components.json
- openapi.test.ts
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
- submit.ts
- Steps
- Steps
- repository.ts
- .prettierrc.json
- pr-verifier.md
- Steps
- Steps
- nexus
- extends
- postcss.config.mjs
- LeaveTrack UI — Design System
- store.test.ts
- getAuthProvider
- resolutions/page.tsx
- auth.spec.ts
- data/types.ts
- db/helpers.ts
- buildOpenApiDocument
- cn
- local-only.mjs
- Prove the test can fail (from TASK-010)
- resolution-visibility.test.ts
- account-actions.test.ts
- mock/store.ts
- Database
- implement-api-route.md
- implement-ui-component.md
- write-migration.md
- local-scripts.test.ts
- AppError
- idle-session-guard.tsx
- formatDays
- resolution-card.tsx
- api/errors.ts
- Steps
- lib/format.ts
- notifications/types.ts
- repositories.ts
- vercel.json
- Revision v1.1 — EPIC 2 (2026-11-26)
- tokens.test.ts
- provider.ts
- request-form.tsx
- react
- e2e-supabase-harness.test.ts
- reset/route.ts
- accrual/route.ts
- Steps
- roles.ts
- ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR
- heartbeat-route.test.ts
- resolutions/views.ts
- leave-requests/route.ts
- notifications/index.ts
- /dev-tasks-planner
- addDays
- login/actions.ts
- next
- env.ts
- balance-writers.test.ts
- /scaffold
- invite-user.mjs
- decide.test.ts
- leave-request.ts
- ResolutionEventView
- instrumentation.ts
- Button
- with-error-handler.ts
- respond.test.ts
- resolutions/memory-store.ts
- recoverySchedule
- ResolutionStore
- resolutions/postgres-store.ts
- validation.ts
- Role
- action-errors.test.ts
- ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port
- Project Instructions
- ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox
- dev-accounts.ts
- openapi.ts
- LeaveRequestView
- ref_node_path
- set-task-status.test.ts
- successEnvelope
- notifications.test.ts
- next.config.ts
- login-redirect.test.ts
- repo-hygiene.test.ts

## God Nodes (most connected - your core abstractions)
1. `cn()` - 116 edges
2. `vitest` - 87 edges
3. `next` - 73 edges
4. `AppError` - 62 edges
5. `Button()` - 50 edges
6. `formatDays()` - 45 edges
7. `lucide-react` - 44 edges
8. `createTestDb()` - 43 edges
9. `getSession` - 40 edges
10. `resetMockDb()` - 38 edges

## Surprising Connections (you probably didn't know these)
- `Measure layout only after it settles (from TASK-055)` --references--> `FormControl()`  [INFERRED]
  knowledge/patterns/implement-and-test.md → components/ui/form.tsx
- `Layout & breakpoints` --references--> `Sheet()`  [INFERRED]
  knowledge/design-system.md → components/ui/sheet.tsx
- `API route handlers` --references--> `withErrorHandler()`  [INFERRED]
  knowledge/rules/coding-standards.md → lib/api/with-error-handler.ts
- `Security changes` --references--> `safeRedirectPath()`  [INFERRED]
  docs/arch-docs/ARCH-LeaveTrack-v1.0.md → lib/auth/roles.ts
- `Day 1 hand-off notes` --references--> `LeaveRepository`  [INFERRED]
  README.md → lib/data/repositories.ts

## Import Cycles
- None detected.

## Communities (123 total, 16 thin omitted)

### Community 0 - "Business Requirements Document — LeaveTrack v1.0"
Cohesion: 0.09
Nodes (21): Additional Functional Requirements, Additional Risks, Additional Stakeholder Concerns, Additional Success Criteria, Assumptions, Business Context, Business Requirements Document — LeaveTrack v1.0, Constraints (+13 more)

### Community 1 - "vitest"
Cohesion: 0.05
Nodes (45): availableForRequest(), buildBalanceSummaries(), PendingRange, accrualRuns, auditLog, BALANCE_ROWS, LAST_ACCRUAL_AT, LEAVE_TYPE_IDS (+37 more)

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

### Community 11 - "openapi.test.ts"
Cohesion: 0.16
Nodes (12): SessionTiming, ResolutionExpiryResult, AuditParamsSchema, AuditQuerySchema, ListQuerySchema, zod, Doc, EXCLUDED (+4 more)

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
Cohesion: 0.07
Nodes (46): OPERATIONS, create(), E2E_CRON_SECRET, daysFromToday(), enlargeText(), expectNoHorizontalOverflow(), expectNotUnderHeader(), expectSelectsNotClipped() (+38 more)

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

### Community 25 - "submit.ts"
Cohesion: 0.13
Nodes (19): POST, POST, decideLeaveRequestAction(), cancelLeaveRequestAction(), daysBefore(), todayUtc(), CancelDeps, cancelLeaveRequest() (+11 more)

### Community 26 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Orient with your knowledge graph (if one exists), 2 — Load context in priority order, 3 — Output this summary, nothing else, 4 — Stop, Arguments, /evaluate, Steps

### Community 27 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Blast radius check, 2 — Write the implementation blueprint, 3 — State constraints, 4 — Stop and wait, /plan, Prerequisite, Steps

### Community 28 - "repository.ts"
Cohesion: 0.07
Nodes (29): Database, utcDay(), utcMonthBounds(), withinUtcDays(), leaveRequests, byId(), toView(), typeOf() (+21 more)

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

### Community 36 - "LeaveTrack UI — Design System"
Cohesion: 0.12
Nodes (15): Backlog, Color tokens, Components, Core, Dark theme (TASK-047), Iconography, Layout & breakpoints, Leave types (+7 more)

### Community 37 - "store.test.ts"
Cohesion: 0.22
Nodes (11): getRateLimitStore(), createMemoryRateLimitStore(), globalForRateLimit, memoryRateLimitStore, createPostgresRateLimitStore(), BUCKET_SECONDS, bucketStart(), RateLimitStore (+3 more)

### Community 38 - "getAuthProvider"
Cohesion: 0.15
Nodes (19): ConfirmQuery, GET, setPasswordAction(), SetPasswordState, dynamic, metadata, SetPasswordPage(), ForgotPasswordState (+11 more)

### Community 39 - "resolutions/page.tsx"
Cohesion: 0.22
Nodes (11): declinedItems(), metadata, ResolutionsPage(), DeclinedItem, DeclinedReview(), ProposeMode, parseResolutionTab(), RESOLUTION_TABS (+3 more)

### Community 40 - "auth.spec.ts"
Cohesion: 0.15
Nodes (18): acceptInvite(), admin, anon, DEV_NOTICE_TEXT, env, noSession, sql, assertTestEmail() (+10 more)

### Community 41 - "data/types.ts"
Cohesion: 0.07
Nodes (26): delay(), mockSubmit(), AccrualResult, AccrualRun, AUDIT_ACTIONS, AuditAction, AuditEntryView, AuditEvent (+18 more)

### Community 42 - "db/helpers.ts"
Cohesion: 0.11
Nodes (27): B30 — PGlite lifecycle and CI memory (2026-11-26), memoryNudgeStore, @electric-sql/pglite, built(), closeAfterEachTest(), closeAll(), createTestDb(), migratedDb() (+19 more)

### Community 43 - "buildOpenApiDocument"
Cohesion: 0.32
Nodes (8): buildOpenApiDocument(), COMPONENTS, errors(), input(), parameters(), ref(), success(), without()

### Community 44 - "cn"
Cohesion: 0.07
Nodes (52): dynamic, ForgotPasswordPage(), metadata, setThemeAction(), AppShellProps, Brand(), MobileNav(), NotificationBell() (+44 more)

### Community 45 - "local-only.mjs"
Cohesion: 0.13
Nodes (26): listAllAuthUsers(), LOCAL_DEV_PASSWORD, main(), planSeed(), pushArgs(), assertLocal(), exitWith(), isLocalUrl() (+18 more)

### Community 46 - "Prove the test can fail (from TASK-010)"
Cohesion: 0.07
Nodes (26): "Authorize before any database access" — prove it with a repository spy (from TASK-015), Browser e2e recipe (from TASK-016), Changing tooling versions: diff the resolved config, measure before thresholding (from TASK-021), Cross-cutting invariants: matrix + writer registry (from TASK-018), Defense in depth for "exactly once" writes (from TASK-014), Fail-closed configuration: test build time and runtime separately (from TASK-019), Headless browser tests with Radix overlays, Local dev tooling: local-only by construction, hosted only by explicit flag (from TASK-054) (+18 more)

### Community 48 - "resolution-visibility.test.ts"
Cohesion: 0.07
Nodes (42): Backend standards, Implementation note (TASK-030), applyRecoveries(), atomically(), createPostgresRepository(), SqlClient, SqlRow, toNumber() (+34 more)

### Community 50 - "account-actions.test.ts"
Cohesion: 0.15
Nodes (12): LEGACY_SESSION_COOKIES, SESSION_COOKIE, sessionCookieOptions(), mockAuthProvider, NOT_LINKED_MESSAGE, WritableJar, state, fakeJar() (+4 more)

### Community 52 - "mock/store.ts"
Cohesion: 0.06
Nodes (53): applyRecoveries(), memoryAccrualStore, currentPeriod(), monthsToAccrue(), nextPeriod(), createPostgresAccrualStore(), MAX_CATCH_UP_MONTHS, runMonthlyAccrual() (+45 more)

### Community 53 - "Database"
Cohesion: 0.08
Nodes (24): Accrual job (TASK-017), API documentation (TASK-057), Approvals (TASK-026), Balance history (TASK-029), Database, Day 1 hand-off notes, Environment, HR audit (TASK-015) (+16 more)

### Community 57 - "local-scripts.test.ts"
Cohesion: 0.15
Nodes (9): dir, script, run(), SECRET_VALUES, stub, stub, LOCAL_STATUS, makeStub() (+1 more)

### Community 58 - "AppError"
Cohesion: 0.24
Nodes (20): proposeResolutionAction(), resolutionTransitionAction(), Transition, API additions (planned), AppError, Session, toAppError(), finalizeResolution() (+12 more)

### Community 59 - "idle-session-guard.tsx"
Cohesion: 0.09
Nodes (45): AuthenticatedLayout(), metadata, RootLayout(), viewport, AppShell(), CancelRequestButton(), AcceptButton(), ACTIVITY_EVENTS (+37 more)

### Community 60 - "formatDays"
Cohesion: 0.21
Nodes (33): ApprovalQueue(), ApprovalQueueProps, BalanceHint(), ActionBadge(), AuditTable(), ACTION_LABEL, actor(), balanceChange() (+25 more)

### Community 61 - "resolution-card.tsx"
Cohesion: 0.18
Nodes (25): DecisionDialog(), confirm(), handleOpenChange(), DecisionDialogProps, COPY, ProposeDialog(), confirm(), ProposeDialogProps (+17 more)

### Community 62 - "api/errors.ts"
Cohesion: 0.20
Nodes (7): ERROR_STATUS, ErrorCode, BY_CONSTRAINT, BY_SQLSTATE, DbError, OK, runMonthlyAccrual

### Community 63 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Inspect changes, 2 — Stage deliberately, 3 — Write the commit message, 4 — Confirm, /commit, Steps, When to use

### Community 64 - "lib/format.ts"
Cohesion: 0.21
Nodes (16): NotificationList(), Props, dateFmt, dateTimeFmt, formatDate(), formatDateRange(), formatMonth(), initials() (+8 more)

### Community 66 - "notifications/types.ts"
Cohesion: 0.08
Nodes (37): countDays(), append(), writeRequestCancelledMemory(), writeRequestDecidedMemory(), writeRequestSubmittedMemory(), writeResolutionProposedMemory(), writeResolutionResponseMemory(), ACCRUAL_DUE_BY_DAY (+29 more)

### Community 67 - "repositories.ts"
Cohesion: 0.07
Nodes (50): AGENTS.md — LeaveTrack, Frontend standards, Git conventions, Project, Quality gates (must pass before merge), Security rules, Stack, Task tracking (+42 more)

### Community 69 - "Revision v1.1 — EPIC 2 (2026-11-26)"
Cohesion: 0.12
Nodes (15): API Design (selected), Architecture Document — LeaveTrack v1.0, Considered and not adopted, Data Model, Data model additions (planned), Deployment changes, Deployment Topology, EPIC 2 decisions (adopted 2026-11-26) (+7 more)

### Community 70 - "tokens.test.ts"
Cohesion: 0.25
Nodes (7): contrast(), css, dark, light, luminance(), PAIRS, systemDark

### Community 71 - "provider.ts"
Cohesion: 0.10
Nodes (18): CookieIO, CookieJar, CookieToSet, SESSION_MAX_AGE_SECONDS, AuthProvider, EmailLinkType, NO_PROVIDER_SESSION, ProviderResult (+10 more)

### Community 72 - "request-form.tsx"
Cohesion: 0.19
Nodes (17): EMPTY, localToday(), RequestForm(), RequestFormProps, shiftLocalDate(), FormControl(), FormDescription(), FormField() (+9 more)

### Community 74 - "react"
Cohesion: 0.12
Nodes (43): AuditPage(), metadata, one(), forgotPasswordAction(), LoginState, HIGHLIGHTS, LoginPage(), metadata (+35 more)

### Community 75 - "e2e-supabase-harness.test.ts"
Cohesion: 0.18
Nodes (10): accessTokenFromCookies(), TEST_EMAIL_DOMAIN, testEmail(), assertPortFree(), probePort(), local, @supabase/ssr, harnessDir (+2 more)

### Community 76 - "reset/route.ts"
Cohesion: 0.22
Nodes (9): notFound(), POST(), tokenMatches(), ADR-LeaveTrack-E002 — Monthly Accrual: Idempotency, Catch-up, and Triggering, Consequences, Context, Decision, Options considered (+1 more)

### Community 77 - "accrual/route.ts"
Cohesion: 0.13
Nodes (16): GET, handler(), POST, GET, handler, POST, GET, handler (+8 more)

### Community 79 - "Steps"
Cohesion: 0.22
Nodes (8): 0 — Run code review first, 1 — Gather context, 2 — Draft the PR, 3 — Push and open the PR, 4 — Output, /create-pr, Steps, When to use

### Community 80 - "roles.ts"
Cohesion: 0.11
Nodes (27): proxyCookieIO(), canAccess(), isPublicPath(), isRole(), matches(), MAX_REDIRECT_LENGTH, NEVER_REDIRECT_TO, PUBLIC_PATHS (+19 more)

### Community 81 - "ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR, Consequences, Context, Decision, Implementation note (TASK-026)

### Community 82 - "heartbeat-route.test.ts"
Cohesion: 0.10
Nodes (25): renewSessionToken(), getSessionSecret(), globalForSession, isClaims(), MAX_TOKEN_LENGTH, newSessionId(), renewClaims(), SessionClaims (+17 more)

### Community 83 - "resolutions/views.ts"
Cohesion: 0.29
Nodes (10): toIso(), toLeaveRequest(), monthlyDeduction(), nullableNumber(), RESOLUTION_VIEW_SQL, ResolutionViewRow, selectResolutionView(), toMemoryResolutionView() (+2 more)

### Community 84 - "leave-requests/route.ts"
Cohesion: 0.43
Nodes (6): NO_STORE, POST, submitLeaveRequestAction(), getSubmitDeps(), submitLeaveRequest(), submit()

### Community 85 - "notifications/index.ts"
Cohesion: 0.17
Nodes (16): POST, markNotificationsReadAction(), AccrualDeps, isAppError(), ActionResult, Driver, getSql(), globalForDb (+8 more)

### Community 87 - "/dev-tasks-planner"
Cohesion: 0.12
Nodes (17): APPLY — Generate the CSV(s) programmatically, Arguments, /dev-tasks-planner, EVALUATE — Read the source material and the real repo state, Every `Blocked` row cites the exact reason and states the fallback, Every `Done` row states its own Day-1 forward path, Every task cites the project's own established patterns by name, not generic prose, File structure and exact schema (+9 more)

### Community 88 - "addDays"
Cohesion: 0.54
Nodes (5): RecoverySchedule(), addDays(), fromHundredths(), sumDays(), toHundredths()

### Community 89 - "login/actions.ts"
Cohesion: 0.18
Nodes (20): MockLoginSchema, next, passwordLoginAction(), PasswordLoginSchema, clientIp(), digest(), isSignInThrottled(), MAX_FAILURES_PER_EMAIL (+12 more)

### Community 90 - "next"
Cohesion: 0.25
Nodes (14): GET, GET, POST, POST, POST, POST, POST, dynamic (+6 more)

### Community 91 - "env.ts"
Cohesion: 0.12
Nodes (17): DEPLOYED_APP_ENVS, DEPLOYED_VERCEL_ENVS, EnvSchema, IdleTimeoutMinutesSchema, isLocalUrl(), LOCAL_HOSTS, LOCAL_ONLY_WHEN_NOT_DEPLOYED, optionalSecret (+9 more)

### Community 92 - "balance-writers.test.ts"
Cohesion: 0.31
Nodes (8): appFiles, files(), MOCK_FIELD, normalise(), root, Table, writersOf(), writesTable()

### Community 93 - "/scaffold"
Cohesion: 0.25
Nodes (7): APPLY — Generate the Complete Boilerplate, Ecosystem reference, EVALUATE — Understand the Architecture and Design, PLAN — Boilerplate + UI Shell + Project Rules, Prerequisites, /scaffold, VALIDATE — Validate Infrastructure + Design Fidelity

### Community 94 - "invite-user.mjs"
Cohesion: 0.24
Nodes (8): postgres, @supabase/supabase-js, Email, inviteUser(), main(), MESSAGES, hostOf(), USER

### Community 95 - "decide.test.ts"
Cohesion: 0.19
Nodes (11): ANA, audit(), balance(), BEN, CARLA, decide(), MAYA, R (+3 more)

### Community 96 - "leave-request.ts"
Cohesion: 0.24
Nodes (9): DecisionInput, DecisionSchema, LeaveRequestInput, LeaveRequestSchema, MAX_LENGTH_MESSAGE, OVERLAP_MESSAGE, RejectReasonSchema, spanDays() (+1 more)

### Community 97 - "ResolutionEventView"
Cohesion: 0.18
Nodes (7): ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions, Consequences, Context, Decision, Implementation note (TASK-029), RecoveryScheduleRow, ResolutionEventView

### Community 98 - "instrumentation.ts"
Cohesion: 0.38
Nodes (3): register(), assertEnvOrExit(), register()

### Community 99 - "Button"
Cohesion: 0.37
Nodes (8): AppError(), ForbiddenPage(), metadata, NotFound(), StatusScreen(), StatusScreenProps, Button(), lucide-react

### Community 100 - "with-error-handler.ts"
Cohesion: 0.11
Nodes (20): ASSETS, dynamic, GET, dynamic, GET, dynamic, GET, dynamic (+12 more)

### Community 102 - "respond.test.ts"
Cohesion: 0.08
Nodes (28): writeResolutionResponse(), memoryResolutionStore, createPostgresResolutionStore(), earliestRecoveryStart(), Backend, HR, memory(), postgres() (+20 more)

### Community 103 - "resolutions/memory-store.ts"
Cohesion: 0.16
Nodes (11): applyAmounts(), assertNoOpen(), event(), insertProposal(), MockRecovery, MockResolution, MockResolutionEvent, OPEN_RESOLUTION_STATUSES (+3 more)

### Community 104 - "recoverySchedule"
Cohesion: 0.73
Nodes (4): clampAmounts(), fromCents(), recoverySchedule(), toCents()

### Community 106 - "resolutions/postgres-store.ts"
Cohesion: 0.14
Nodes (16): writeResolutionProposed(), applyAmounts(), Context, event(), insertProposal(), lockContext(), Locked, cents() (+8 more)

### Community 107 - "validation.ts"
Cohesion: 0.17
Nodes (10): days, DeclineResolutionSchema, FinalizeResolutionInput, FinalizeResolutionSchema, ProposeResolutionInput, ProposeResolutionSchema, ReproposeResolutionInput, ReproposeResolutionSchema (+2 more)

### Community 108 - "Role"
Cohesion: 0.33
Nodes (8): activeHref(), NAV_ITEMS, NavItem, navItemsFor(), GROUP_LABEL, SidebarNav(), SidebarNavProps, Role

### Community 109 - "action-errors.test.ts"
Cohesion: 0.20
Nodes (8): getSession, input, service, appFiles, code(), files(), rel(), root

### Community 110 - "ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port, Consequences, Context, Decision, Options considered

### Community 111 - "Project Instructions"
Cohesion: 0.22
Nodes (8): Codebase Exploration, Completion Summary, Graphify Integration, Implementation Guidelines, Project Context, Project Instructions, Project-Specific Decisions, Testing and Validation

### Community 112 - "ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox"
Cohesion: 0.25
Nodes (5): ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox, Consequences, Context, Decision, Implementation note (TASK-037) — in-app nudges; email split out to TASK-058

### Community 113 - "dev-accounts.ts"
Cohesion: 0.25
Nodes (9): DEV_LOGIN_HOSTS, DevAccount, devLoginAccountsEnabled(), isDevLoginHost(), LOCAL_DEV_PASSWORD, RawEnv, ROLE_ORDER, ON (+1 more)

### Community 114 - "openapi.ts"
Cohesion: 0.09
Nodes (37): ComponentName, COOKIE, JsonSchema, STATUS_TEXT, AccrualResultSchema, AuditEventSchema, AuditRequestRecordSchema, BalanceSummarySchema (+29 more)

### Community 115 - "LeaveRequestView"
Cohesion: 0.29
Nodes (4): LeaveRequestView, TeamRequestView, balancesFor(), reads()

### Community 116 - "ref_node_path"
Cohesion: 0.09
Nodes (13): RFC-4180, METRICS, rows, matches, previous, STATUSES, [taskId, status, csvArg], temp (+5 more)

### Community 117 - "set-task-status.test.ts"
Cohesion: 0.29
Nodes (3): dir, root, script

### Community 118 - "successEnvelope"
Cohesion: 0.50
Nodes (4): successEnvelope(), expectContract(), json(), strictKeys()

### Community 119 - "notifications.test.ts"
Cohesion: 0.06
Nodes (42): LeaveRequest, LeaveTypeName, toRequestView(), decideLeaveRequest(), RequestIdSchema, memoryCancelStore, memoryDecideStore, LeaveRequestDecidedNotice (+34 more)

### Community 120 - "next.config.ts"
Cohesion: 0.50
Nodes (3): csp, nextConfig, securityHeaders

### Community 122 - "repo-hygiene.test.ts"
Cohesion: 0.67
Nodes (3): git(), ignored(), root

## Knowledge Gaps
- **793 isolated node(s):** `@commitlint/config-conventional`, `uvx`, `nexus-mcp`, `semi`, `singleQuote` (+788 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 975 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `package.json`, `openapi.test.ts`, `submit.ts`, `repository.ts`, `store.test.ts`, `db/helpers.ts`, `resolution-visibility.test.ts`, `account-actions.test.ts`, `mock/store.ts`, `local-scripts.test.ts`, `idle-session-guard.tsx`, `api/errors.ts`, `lib/format.ts`, `tokens.test.ts`, `provider.ts`, `e2e-supabase-harness.test.ts`, `accrual/route.ts`, `roles.ts`, `heartbeat-route.test.ts`, `addDays`, `login/actions.ts`, `env.ts`, `balance-writers.test.ts`, `invite-user.mjs`, `decide.test.ts`, `leave-request.ts`, `instrumentation.ts`, `with-error-handler.ts`, `respond.test.ts`, `recoverySchedule`, `action-errors.test.ts`, `dev-accounts.ts`, `openapi.ts`, `ref_node_path`, `set-task-status.test.ts`, `notifications.test.ts`, `login-redirect.test.ts`, `repo-hygiene.test.ts`?**
  _High betweenness centrality (0.127) - this node is a cross-community bridge._
- **Why does `next` connect `next` to `vitest`, `package.json`, `submit.ts`, `getAuthProvider`, `resolutions/page.tsx`, `cn`, `account-actions.test.ts`, `mock/store.ts`, `AppError`, `idle-session-guard.tsx`, `formatDays`, `api/errors.ts`, `lib/format.ts`, `repositories.ts`, `provider.ts`, `react`, `reset/route.ts`, `accrual/route.ts`, `roles.ts`, `heartbeat-route.test.ts`, `leave-requests/route.ts`, `notifications/index.ts`, `login/actions.ts`, `Button`, `with-error-handler.ts`, `Role`, `openapi.ts`, `next.config.ts`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **Why does `cn()` connect `cn` to `lib/format.ts`, `repositories.ts`, `Button`, `resolutions/page.tsx`, `request-form.tsx`, `react`, `Role`, `e2e/helpers.ts`, `idle-session-guard.tsx`, `formatDays`, `resolution-card.tsx`?**
  _High betweenness centrality (0.032) - this node is a cross-community bridge._
- **What connects `@commitlint/config-conventional`, `uvx`, `nexus-mcp` to the rest of the system?**
  _793 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Business Requirements Document — LeaveTrack v1.0` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._
- **Should `vitest` be split into smaller, more focused modules?**
  _Cohesion score 0.05030181086519115 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06060606060606061 - nodes in this community are weakly interconnected._