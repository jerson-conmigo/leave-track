# Graph Report - leave-track  (2026-11-30)

## Corpus Check
- 450 files · ~234,897 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 6, .csv 2, .example 1)

## Summary
- 2621 nodes · 8426 edges · 130 communities (113 shown, 17 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 156 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `96a63459`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Business Requirements Document — LeaveTrack v1.0
- propose-dialog.tsx
- ADR-LeaveTrack-E001 — Auth & Session Strategy
- Product Requirements Document — LeaveTrack v1.0
- package.json
- Architecture Document — LeaveTrack v1.0
- compilerOptions
- devDependencies
- dependencies
- scripts
- components.json
- dashboard/page.tsx
- Step 3: Review
- /epav
- Steps
- Review Checklist
- Review Checklist
- Review Checklist
- Review Checklist
- provider.ts
- Review Checklist
- Review Checklist
- Review Checklist
- Review Checklist
- Steps
- logger.ts
- Steps
- Steps
- auth.spec.ts
- .prettierrc.json
- pr-verifier.md
- Steps
- Steps
- nexus
- extends
- postcss.config.mjs
- idle-session-guard.tsx
- lib/format.ts
- cookie-io.ts
- toAppError
- Button
- account-actions.test.ts
- ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port
- resolution-visibility.test.ts
- mock/store.ts
- local-only.mjs
- Prove the test can fail (from TASK-010)
- AppError
- cn
- postgres-repository.ts
- Database
- implement-api-route.md
- implement-ui-component.md
- write-migration.md
- zod
- next
- nudges.test.ts
- formatDays
- balance-ledger.test.ts
- data/types.ts
- session-renewal.test.ts
- lucide-react
- getSql
- vercel.json
- Revision v1.1 — EPIC 2 (2026-11-26)
- tokens.test.ts
- notifications/types.ts
- mobile-nav.tsx
- work-requests/memory-store.ts
- openapi.test.ts
- login/actions.ts
- cancel.test.ts
- Steps
- getAuthProvider
- ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR
- (app)/layout.tsx
- work-requests/postgres-store.ts
- ref_node_path
- schemas.ts
- cancel-request-button.tsx
- getSession
- e2e/helpers.ts
- vitest
- balance-writers.test.ts
- request-form.tsx
- LeaveTrack UI — Design System
- app-shell.tsx
- resolutions/validation.ts
- roles.ts
- leave-requests/business-days.test.ts
- work-requests.test.ts
- invite-user.mjs
- leave-requests/route.ts
- AGENTS.md — LeaveTrack
- ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions
- ADR-LeaveTrack-E004 — Real Authentication: Supabase Auth with signed sessions
- resolutions/memory-store.ts
- isDeployedEnv
- ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox
- /dev-tasks-planner
- contract.test.ts
- Project Instructions
- openapi.ts
- reset/route.ts
- LeaveRepository
- /scaffold
- ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar
- repositories.ts
- local-scripts.test.ts
- read.ts
- Steps
- ResolutionStore
- ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash)
- set-task-status.mjs
- next.config.ts
- env.ts
- Coding Standards — LeaveTrack
- holidays/route.test.ts
- recoverySchedule
- login/page.tsx

## God Nodes (most connected - your core abstractions)
1. `cn()` - 116 edges
2. `AppError` - 97 edges
3. `vitest` - 97 edges
4. `next` - 90 edges
5. `Button()` - 68 edges
6. `getSession` - 67 edges
7. `ok()` - 54 edges
8. `formatDays()` - 54 edges
9. `createTestDb()` - 52 edges
10. `lucide-react` - 51 edges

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

## Communities (130 total, 17 thin omitted)

### Community 0 - "Business Requirements Document — LeaveTrack v1.0"
Cohesion: 0.09
Nodes (21): Additional Functional Requirements, Additional Risks, Additional Stakeholder Concerns, Additional Success Criteria, Assumptions, Business Context, Business Requirements Document — LeaveTrack v1.0, Constraints (+13 more)

### Community 1 - "propose-dialog.tsx"
Cohesion: 0.12
Nodes (46): AuditPage(), metadata, one(), forgotPasswordAction(), LoginState, ALL_EMPLOYEES, AuditFilters(), AuditFiltersProps (+38 more)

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

### Community 11 - "dashboard/page.tsx"
Cohesion: 0.10
Nodes (42): ApprovalsPage(), BalancePage(), metadata, DashboardPage(), metadata, StatCard(), HolidaysPage(), Loading() (+34 more)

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

### Community 19 - "provider.ts"
Cohesion: 0.08
Nodes (30): SessionTimingSchema, EmailLinkType, NO_PROVIDER_SESSION, ProviderResult, renewSessionToken(), sessionTokens, supabaseAuthProvider, getSessionSecret() (+22 more)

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

### Community 25 - "logger.ts"
Cohesion: 0.15
Nodes (22): resolutionTransitionAction(), Transition, Session, Logger, finalizeResolution(), reproposeResolution(), failureToError(), settle() (+14 more)

### Community 26 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Orient with your knowledge graph (if one exists), 2 — Load context in priority order, 3 — Output this summary, nothing else, 4 — Stop, Arguments, /evaluate, Steps

### Community 27 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Blast radius check, 2 — Write the implementation blueprint, 3 — State constraints, 4 — Stop and wait, /plan, Prerequisite, Steps

### Community 28 - "auth.spec.ts"
Cohesion: 0.10
Nodes (27): acceptInvite(), admin, anon, DEV_NOTICE_TEXT, env, noSession, sql, assertTestEmail() (+19 more)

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

### Community 36 - "idle-session-guard.tsx"
Cohesion: 0.22
Nodes (17): ACTIVITY_EVENTS, IdleSessionGuard(), IdleSessionGuardProps, absoluteComesFirst(), absoluteWarningAt(), ANNOUNCE_AT, announcement(), formatCountdown() (+9 more)

### Community 37 - "lib/format.ts"
Cohesion: 0.23
Nodes (15): NotificationList(), Props, dateFmt, dateTimeFmt, formatDate(), formatDateRange(), formatMonth(), monthFmt (+7 more)

### Community 38 - "cookie-io.ts"
Cohesion: 0.11
Nodes (13): CookieIO, CookieJar, CookieToSet, proxyCookieIO(), AuthProvider, noCookies, supabaseAccount, clearProviderCookies() (+5 more)

### Community 39 - "toAppError"
Cohesion: 0.11
Nodes (23): decideLeaveRequestAction(), metadata, cancelLeaveRequestAction(), submitLeaveRequestAction(), proposeResolutionAction(), API additions (planned), isAppError(), ActionResult (+15 more)

### Community 40 - "Button"
Cohesion: 0.14
Nodes (40): workRequestHistoryAction(), DecisionDialog(), confirm(), handleOpenChange(), DecisionDialogProps, PayrollTable(), ProcessDialog(), confirm() (+32 more)

### Community 41 - "account-actions.test.ts"
Cohesion: 0.24
Nodes (7): mockAuthProvider, NOT_LINKED_MESSAGE, state, fakeJar(), FakeProvider, fakeSupabaseProvider(), state

### Community 42 - "ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port, Consequences, Context, Decision, Options considered

### Community 43 - "resolution-visibility.test.ts"
Cohesion: 0.05
Nodes (46): USER_IDS, mockRepository, writeResolutionProposed(), writeResolutionResponse(), memoryResolutionStore, Context, createPostgresResolutionStore(), event() (+38 more)

### Community 44 - "mock/store.ts"
Cohesion: 0.05
Nodes (41): BALANCE_ROWS, baseline(), holidays, LAST_ACCRUAL_AT, leaveBalances, leavePolicyVersions, leaveTypes, createMockDb() (+33 more)

### Community 45 - "local-only.mjs"
Cohesion: 0.13
Nodes (27): postgres, @supabase/supabase-js, listAllAuthUsers(), LOCAL_DEV_PASSWORD, main(), planSeed(), pushArgs(), assertLocal() (+19 more)

### Community 46 - "Prove the test can fail (from TASK-010)"
Cohesion: 0.08
Nodes (24): "Authorize before any database access" — prove it with a repository spy (from TASK-015), Browser e2e recipe (from TASK-016), Changing tooling versions: diff the resolved config, measure before thresholding (from TASK-021), Cross-cutting invariants: matrix + writer registry (from TASK-018), Defense in depth for "exactly once" writes (from TASK-014), Fail-closed configuration: test build time and runtime separately (from TASK-019), Headless browser tests with Radix overlays, Local dev tooling: local-only by construction, hosted only by explicit flag (from TASK-054) (+16 more)

### Community 48 - "AppError"
Cohesion: 0.19
Nodes (21): POST, POST, POST, GET, POST, cancelWorkRequestAction(), decideWorkRequestAction(), processPayrollAction() (+13 more)

### Community 50 - "cn"
Cohesion: 0.12
Nodes (29): setThemeAction(), THEME_LABEL, UserMenu(), UserMenuProps, Avatar(), AvatarBadge(), AvatarFallback(), AvatarGroup() (+21 more)

### Community 52 - "postgres-repository.ts"
Cohesion: 0.09
Nodes (39): applyRecoveries(), createPostgresRepository(), listWorkRequests(), UserRow, SqlClient, SqlRow, toIso(), toNumber() (+31 more)

### Community 53 - "Database"
Cohesion: 0.07
Nodes (27): Accrual job (TASK-017), API documentation (TASK-057), Approvals (TASK-026), Balance history (TASK-029), Database, Day 1 hand-off notes, Environment, Holiday / rest day work (TASK-038 Phase B) (+19 more)

### Community 57 - "zod"
Cohesion: 0.15
Nodes (11): HOLIDAY_KINDS, AddHolidaySchema, HOLIDAY_KIND_LABEL, RemoveHolidaySchema, WORK_COMPENSATIONS, DecideWorkRequestSchema, ProcessPayrollSchema, SubmitWorkRequestInput (+3 more)

### Community 58 - "next"
Cohesion: 0.10
Nodes (38): Backend standards, dynamic, GET, GET, handler(), POST, GET, handler (+30 more)

### Community 59 - "nudges.test.ts"
Cohesion: 0.17
Nodes (17): ACCRUAL_DUE_BY_DAY, APPROVAL_NUDGE_AFTER_DAYS, memoryNudgeStore, nudgeClock(), NudgeDeps, NudgeResult, NudgeStore, createPostgresNudgeStore() (+9 more)

### Community 60 - "formatDays"
Cohesion: 0.16
Nodes (41): ApprovalQueue(), ApprovalQueueProps, BalanceHint(), ActionBadge(), AuditTable(), ACTION_LABEL, actor(), balanceChange() (+33 more)

### Community 62 - "balance-ledger.test.ts"
Cohesion: 0.06
Nodes (54): applyRecoveries(), memoryAccrualStore, currentPeriod(), monthsToAccrue(), nextPeriod(), createPostgresAccrualStore(), MAX_CATCH_UP_MONTHS, runMonthlyAccrual() (+46 more)

### Community 63 - "data/types.ts"
Cohesion: 0.08
Nodes (33): availableForRequest(), buildBalanceSummaries(), PendingRange, byId(), ratesNow(), toView(), typeOf(), userName() (+25 more)

### Community 64 - "session-renewal.test.ts"
Cohesion: 0.11
Nodes (20): LEGACY_SESSION_COOKIES, SESSION_COOKIE, SESSION_MAX_AGE_SECONDS, sessionCookieOptions(), HEARTBEAT_INTERVAL_SECONDS, HEARTBEAT_PATH, shouldRenew(), TOUCH_INTERVAL_SECONDS (+12 more)

### Community 66 - "lucide-react"
Cohesion: 0.35
Nodes (7): AppError(), ForbiddenPage(), metadata, NotFound(), StatusScreen(), StatusScreenProps, lucide-react

### Community 67 - "getSql"
Cohesion: 0.18
Nodes (18): POST, GET, POST, addHolidayAction(), removeHolidayAction(), run(), getAccrualDeps(), AccrualDeps (+10 more)

### Community 69 - "Revision v1.1 — EPIC 2 (2026-11-26)"
Cohesion: 0.12
Nodes (15): API Design (selected), Architecture Document — LeaveTrack v1.0, Considered and not adopted, Data Model, Data model additions (planned), Deployment changes, Deployment Topology, EPIC 2 decisions (adopted 2026-11-26) (+7 more)

### Community 70 - "tokens.test.ts"
Cohesion: 0.25
Nodes (7): contrast(), css, dark, light, luminance(), PAIRS, systemDark

### Community 71 - "notifications/types.ts"
Cohesion: 0.10
Nodes (20): accrualMissedKey(), AccrualMissedPayload, NOTIFICATION_TYPES, NotificationBase, NotificationType, OutboxEntry, RequestCancelledPayload, RequestDecidedPayload (+12 more)

### Community 72 - "mobile-nav.tsx"
Cohesion: 0.21
Nodes (14): dynamic, ForgotPasswordPage(), metadata, Brand(), MobileNav(), Sheet(), SheetContent(), SheetDescription() (+6 more)

### Community 74 - "work-requests/memory-store.ts"
Cohesion: 0.18
Nodes (16): Approver, approverLabel(), canDecide(), hasApprover(), Person, append(), writeRequestCancelledMemory(), writeRequestDecidedMemory() (+8 more)

### Community 75 - "openapi.test.ts"
Cohesion: 0.08
Nodes (21): BalanceSummarySchema, DecideLeaveRequestResultSchema, ErrorCodeSchema, LeaveRequestViewSchema, ResolutionViewSchema, TeamRequestViewSchema, SessionTiming, AccrualResult (+13 more)

### Community 76 - "login/actions.ts"
Cohesion: 0.11
Nodes (31): MockLoginSchema, next, passwordLoginAction(), PasswordLoginSchema, clientIp(), digest(), isSignInThrottled(), MAX_FAILURES_PER_EMAIL (+23 more)

### Community 77 - "cancel.test.ts"
Cohesion: 0.06
Nodes (52): Time-shift probe: find tests that depend on today's date (from TASK-027), Database, daysBefore(), todayUtc(), utcDay(), utcMonthBounds(), withinUtcDays(), DayCountRule (+44 more)

### Community 79 - "Steps"
Cohesion: 0.22
Nodes (8): 0 — Run code review first, 1 — Gather context, 2 — Draft the PR, 3 — Push and open the PR, 4 — Output, /create-pr, Steps, When to use

### Community 80 - "getAuthProvider"
Cohesion: 0.16
Nodes (18): GET, setPasswordAction(), SetPasswordState, dynamic, metadata, SetPasswordPage(), ForgotPasswordState, endSessionAction() (+10 more)

### Community 81 - "ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR, Consequences, Context, Decision, Implementation note (TASK-026)

### Community 82 - "(app)/layout.tsx"
Cohesion: 0.16
Nodes (14): AuthenticatedLayout(), metadata, RootLayout(), viewport, AppShell(), Toaster(), htmlClassFor(), parseTheme() (+6 more)

### Community 83 - "work-requests/postgres-store.ts"
Cohesion: 0.07
Nodes (31): businessDays(), isWeekend(), utc(), classifyWorkDate(), HOLIDAY, WORK_CLASSIFICATIONS, WorkClassification, writeWorkRequestDecided() (+23 more)

### Community 84 - "ref_node_path"
Cohesion: 0.08
Nodes (16): METRICS, rows, dir, script, files(), root, appFiles, files() (+8 more)

### Community 85 - "schemas.ts"
Cohesion: 0.11
Nodes (17): AuditEventSchema, AuditRequestRecordSchema, DecideWarningSchema, epochSeconds, HolidayListSchema, HolidaySchema, isoDate, isoTimestamp (+9 more)

### Community 87 - "cancel-request-button.tsx"
Cohesion: 0.38
Nodes (14): CancelRequestButton(), AcceptButton(), AlertDialog(), AlertDialogAction(), AlertDialogCancel(), AlertDialogContent(), AlertDialogDescription(), AlertDialogFooter() (+6 more)

### Community 88 - "getSession"
Cohesion: 0.13
Nodes (25): POST, POST, expired, fail(), Failure, policyHistoryAction(), schedulePolicyAction(), withdrawPolicyAction() (+17 more)

### Community 89 - "e2e/helpers.ts"
Cohesion: 0.09
Nodes (42): OPERATIONS, create(), E2E_CRON_SECRET, daysFromToday(), enlargeText(), expectNoHorizontalOverflow(), expectNotUnderHeader(), expectSelectsNotClipped() (+34 more)

### Community 90 - "vitest"
Cohesion: 0.06
Nodes (46): B30 — PGlite lifecycle and CI memory (2026-11-26), accrualRuns, auditLog, LEAVE_TYPE_IDS, leaveRequests, users, AUDIT_ACTIONS, LEAVE_TYPE_NAMES (+38 more)

### Community 92 - "balance-writers.test.ts"
Cohesion: 0.31
Nodes (8): appFiles, files(), MOCK_FIELD, normalise(), root, Table, writersOf(), writesTable()

### Community 93 - "request-form.tsx"
Cohesion: 0.14
Nodes (21): LEAVE_TYPE_META, EMPTY, localToday(), RequestForm(), RequestFormProps, shiftLocalDate(), FormControl(), FormDescription() (+13 more)

### Community 94 - "LeaveTrack UI — Design System"
Cohesion: 0.12
Nodes (15): Backlog, Color tokens, Components, Core, Dark theme (TASK-047), Iconography, Layout & breakpoints, Leave types (+7 more)

### Community 95 - "app-shell.tsx"
Cohesion: 0.19
Nodes (13): AppShellProps, activeHref(), NAV_ITEMS, NavItem, navItemsFor(), NotificationBell(), GROUP_LABEL, SidebarNav() (+5 more)

### Community 96 - "resolutions/validation.ts"
Cohesion: 0.15
Nodes (11): days, DeclineResolutionSchema, FinalizeResolutionInput, FinalizeResolutionSchema, ProposeResolutionInput, ProposeResolutionSchema, ReproposeResolutionInput, ReproposeResolutionSchema (+3 more)

### Community 97 - "roles.ts"
Cohesion: 0.16
Nodes (16): Security rules, TypeScript, canAccess(), isPublicPath(), isRole(), matches(), MAX_REDIRECT_LENGTH, NEVER_REDIRECT_TO (+8 more)

### Community 98 - "leave-requests/business-days.test.ts"
Cohesion: 0.10
Nodes (28): req(), mockDb, resetMockDb(), Holiday, calendarDays(), memoryHolidayStore, createPostgresHolidayStore(), Row (+20 more)

### Community 99 - "work-requests.test.ts"
Cohesion: 0.10
Nodes (21): assertNotAccrued(), dbError(), memoryPolicyStore, createPostgresPolicyStore(), PolicyStore, RecoveryAboveRate, ScheduleOutcome, WithdrawOutcome (+13 more)

### Community 100 - "invite-user.mjs"
Cohesion: 0.31
Nodes (6): Email, inviteUser(), main(), MESSAGES, hostOf(), USER

### Community 102 - "leave-requests/route.ts"
Cohesion: 0.14
Nodes (15): GET, GET, NO_STORE, POST, POST, metadata, markNotificationsReadAction(), metadata (+7 more)

### Community 103 - "AGENTS.md — LeaveTrack"
Cohesion: 0.22
Nodes (8): AGENTS.md — LeaveTrack, Frontend standards, Git conventions, Project, Quality gates (must pass before merge), Stack, Task tracking, Where things go

### Community 104 - "ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions"
Cohesion: 0.25
Nodes (5): ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions, Consequences, Context, Decision, Implementation note (TASK-029)

### Community 105 - "ADR-LeaveTrack-E004 — Real Authentication: Supabase Auth with signed sessions"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E004 — Real Authentication: Supabase Auth with signed sessions, Consequences, Context, Decision, Options considered

### Community 106 - "resolutions/memory-store.ts"
Cohesion: 0.16
Nodes (14): writeResolutionProposedMemory(), assertNoOpen(), event(), insertProposal(), cents(), checkSplit(), ExpireResult, Failure (+6 more)

### Community 107 - "isDeployedEnv"
Cohesion: 0.19
Nodes (10): ASSETS, dynamic, GET, dynamic, GET, dynamic, GET, fail() (+2 more)

### Community 108 - "ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox"
Cohesion: 0.20
Nodes (7): ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox, Consequences, Context, Decision, Implementation note (TASK-030), Implementation note (TASK-037) — in-app nudges; email split out to TASK-058, atomically()

### Community 109 - "/dev-tasks-planner"
Cohesion: 0.12
Nodes (17): APPLY — Generate the CSV(s) programmatically, Arguments, /dev-tasks-planner, EVALUATE — Read the source material and the real repo state, Every `Blocked` row cites the exact reason and states the fallback, Every `Done` row states its own Day-1 forward path, Every task cites the project's own established patterns by name, not generic prose, File structure and exact schema (+9 more)

### Community 110 - "contract.test.ts"
Cohesion: 0.10
Nodes (20): AccrualResultSchema, CancelLeaveRequestResultSchema, EmployeeAuditHistorySchema, ErrorEnvelopeSchema, HealthSchema, MarkReadResultSchema, MyLeaveContextSchema, ProposeResolutionResultSchema (+12 more)

### Community 111 - "Project Instructions"
Cohesion: 0.22
Nodes (8): Codebase Exploration, Completion Summary, Graphify Integration, Implementation Guidelines, Project Context, Project Instructions, Project-Specific Decisions, Testing and Validation

### Community 112 - "openapi.ts"
Cohesion: 0.17
Nodes (17): buildOpenApiDocument(), ComponentName, COMPONENTS, COOKIE, errors(), input(), JsonSchema, parameters() (+9 more)

### Community 113 - "reset/route.ts"
Cohesion: 0.22
Nodes (9): notFound(), POST(), tokenMatches(), ADR-LeaveTrack-E002 — Monthly Accrual: Idempotency, Catch-up, and Triggering, Consequences, Context, Decision, Options considered (+1 more)

### Community 114 - "LeaveRepository"
Cohesion: 0.07
Nodes (25): LeaveRepository, OrgStats, decideLeaveRequest(), memoryDecideStore, WorkRequestView, balancesFor(), BEN, ManagerSession (+17 more)

### Community 115 - "/scaffold"
Cohesion: 0.25
Nodes (7): APPLY — Generate the Complete Boilerplate, Ecosystem reference, EVALUATE — Understand the Architecture and Design, PLAN — Boilerplate + UI Shell + Project Rules, Prerequisites, /scaffold, VALIDATE — Validate Infrastructure + Design Fidelity

### Community 116 - "ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar, Consequences, Context, Decision

### Community 117 - "repositories.ts"
Cohesion: 0.06
Nodes (36): declinedItems(), metadata, ResolutionsPage(), DeclinedItem, DeclinedReview(), ProposeMode, parseResolutionTab(), RESOLUTION_TABS (+28 more)

### Community 118 - "local-scripts.test.ts"
Cohesion: 0.13
Nodes (11): LOCAL_HOSTS, run(), SECRET_VALUES, stub, stub, LOCAL_STATUS, makeStub(), root (+3 more)

### Community 119 - "read.ts"
Cohesion: 0.29
Nodes (5): createPostgresNotificationReadStore(), MarkReadDeps, MarkReadSchema, memoryNotificationReadStore, NotificationReadStore

### Community 120 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Inspect changes, 2 — Stage deliberately, 3 — Write the commit message, 4 — Confirm, /commit, Steps, When to use

### Community 122 - "ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash)"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash), Consequences, Context, Decision

### Community 123 - "set-task-status.mjs"
Cohesion: 0.20
Nodes (6): RFC-4180, matches, previous, STATUSES, [taskId, status, csvArg], temp

### Community 124 - "next.config.ts"
Cohesion: 0.50
Nodes (3): csp, nextConfig, securityHeaders

### Community 125 - "env.ts"
Cohesion: 0.10
Nodes (19): register(), DEPLOYED_APP_ENVS, DEPLOYED_VERCEL_ENVS, EnvSchema, isLocalUrl(), LOCAL_HOSTS, LOCAL_ONLY_WHEN_NOT_DEPLOYED, optionalSecret (+11 more)

### Community 126 - "Coding Standards — LeaveTrack"
Cohesion: 0.20
Nodes (9): API route handlers, Coding Standards — LeaveTrack, Dependencies, Hard-won rules (from Day 0 VALIDATE), Logging, Next.js 16, Testing, UI (+1 more)

### Community 127 - "holidays/route.test.ts"
Cohesion: 0.29
Nodes (5): addHoliday, getSession, HR, listHolidays, removeHoliday

### Community 128 - "recoverySchedule"
Cohesion: 0.73
Nodes (4): clampAmounts(), fromCents(), recoverySchedule(), toCents()

### Community 131 - "login/page.tsx"
Cohesion: 0.10
Nodes (19): HIGHLIGHTS, LoginPage(), metadata, NOTICES, signedOutNotice(), SignedOutBroadcast(), DEV_LOGIN_HOSTS, DevAccount (+11 more)

## Knowledge Gaps
- **873 isolated node(s):** `@commitlint/config-conventional`, `uvx`, `nexus-mcp`, `semi`, `singleQuote` (+868 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1074 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `recoverySchedule`, `login/page.tsx`, `package.json`, `provider.ts`, `logger.ts`, `auth.spec.ts`, `idle-session-guard.tsx`, `lib/format.ts`, `cookie-io.ts`, `toAppError`, `account-actions.test.ts`, `resolution-visibility.test.ts`, `mock/store.ts`, `AppError`, `postgres-repository.ts`, `next`, `nudges.test.ts`, `balance-ledger.test.ts`, `data/types.ts`, `session-renewal.test.ts`, `tokens.test.ts`, `openapi.test.ts`, `login/actions.ts`, `cancel.test.ts`, `(app)/layout.tsx`, `work-requests/postgres-store.ts`, `ref_node_path`, `getSession`, `balance-writers.test.ts`, `roles.ts`, `leave-requests/business-days.test.ts`, `work-requests.test.ts`, `invite-user.mjs`, `isDeployedEnv`, `contract.test.ts`, `LeaveRepository`, `local-scripts.test.ts`, `env.ts`, `holidays/route.test.ts`?**
  _High betweenness centrality (0.105) - this node is a cross-community bridge._
- **Why does `next` connect `next` to `propose-dialog.tsx`, `login/page.tsx`, `package.json`, `dashboard/page.tsx`, `provider.ts`, `logger.ts`, `lib/format.ts`, `cookie-io.ts`, `toAppError`, `account-actions.test.ts`, `resolution-visibility.test.ts`, `mock/store.ts`, `AppError`, `formatDays`, `session-renewal.test.ts`, `lucide-react`, `getSql`, `mobile-nav.tsx`, `login/actions.ts`, `getAuthProvider`, `(app)/layout.tsx`, `getSession`, `app-shell.tsx`, `roles.ts`, `leave-requests/route.ts`, `isDeployedEnv`, `contract.test.ts`, `reset/route.ts`, `repositories.ts`, `next.config.ts`, `holidays/route.test.ts`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **Why does `LeaveRepository` connect `LeaveRepository` to `leave-requests/business-days.test.ts`, `login/page.tsx`, `work-requests.test.ts`, `lib/format.ts`, `ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions`, `openapi.test.ts`, `resolution-visibility.test.ts`, `cancel.test.ts`, `mock/store.ts`, `work-requests/postgres-store.ts`, `postgres-repository.ts`, `repositories.ts`, `Database`, `vitest`, `balance-ledger.test.ts`, `data/types.ts`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._
- **What connects `@commitlint/config-conventional`, `uvx`, `nexus-mcp` to the rest of the system?**
  _873 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Business Requirements Document — LeaveTrack v1.0` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._
- **Should `propose-dialog.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12351190476190477 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06060606060606061 - nodes in this community are weakly interconnected._