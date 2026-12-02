# Graph Report - leave-track  (2026-12-02)

## Corpus Check
- 614 files · ~328,851 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 6, .csv 2, .example 1)

## Summary
- 3499 nodes · 12187 edges · 156 communities (130 shown, 26 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 244 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5798ada6`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Business Requirements Document — LeaveTrack v1.0
- user-menu.tsx
- ADR-LeaveTrack-E001 — Auth & Session Strategy
- Product Requirements Document — LeaveTrack v1.0
- package.json
- Architecture Document — LeaveTrack v1.0
- compilerOptions
- devDependencies
- dependencies
- scripts
- components.json
- mock/store.ts
- Step 3: Review
- /epav
- Steps
- Review Checklist
- Review Checklist
- Review Checklist
- Review Checklist
- AppError
- Review Checklist
- Review Checklist
- Review Checklist
- Review Checklist
- Steps
- lib/format.ts
- Steps
- Steps
- conflict-exceptions.test.ts
- .prettierrc.json
- pr-verifier.md
- Steps
- Steps
- nexus
- extends
- postcss.config.mjs
- request-form.tsx
- vitest
- LeaveTrack UI — Design System
- createTestDb
- roles.ts
- Prove the test can fail (from TASK-010)
- data/types.ts
- users/actions.ts
- mobile-nav.tsx
- local-only.mjs
- settings/service.ts
- ADR-LeaveTrack-E013 — Identity Changes, Profile Photos and Requester Pages
- identity-changes/memory-store.ts
- idle-session-guard.tsx
- Database
- implement-api-route.md
- implement-ui-component.md
- write-migration.md
- contract.test.ts
- provider.ts
- e2e-supabase-harness.test.ts
- EmptyState
- work-requests.test.ts
- repositories.ts
- notifications/types.ts
- lucide-react
- invite-user.mjs
- vercel.json
- Revision v1.1 — EPIC 2 (2026-11-26)
- sign-in-throttle.test.ts
- e2e/helpers.ts
- resolutions/postgres-store.ts
- Retro — TASK-046 MFA and one-time codes (2026-12-01)
- openapi.test.ts
- date-range-field.tsx
- resolutions/validation.ts
- Steps
- app/layout.tsx
- ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR
- Alert
- analytics/service.ts
- Button
- AGENTS.md — LeaveTrack
- schedule.ts
- sidebar-nav.tsx
- Brand
- profile/page.tsx
- profile/actions.ts
- cn
- openapi.ts
- /dev-tasks-planner
- balance-writers.test.ts
- set-task-status.mjs
- auth.spec.ts
- /scaffold
- identity-changes/service.ts
- balance-chart.tsx
- getSql
- analytics/memory-store.ts
- accessible-calendar.md
- resolution-expiry/route.ts
- resolutions/views.ts
- repository.ts
- zod
- Project Instructions
- photos.test.ts
- resolutions/memory-store.ts
- getSession
- mfa/service.ts
- logger.ts
- resolutions/types.ts
- ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox
- ADR-LeaveTrack-E011 — HR Settings
- app-shell.tsx
- expected
- ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash)
- recoverySchedule
- Retro — TASK-048 Analytics and balance graphs (2026-12-02)
- profile.test.ts
- LeaveTrack UI glossary
- sign-in.ts
- leave-request.ts
- Postgres guards and backfills (learned in TASK-059)
- photo/route.ts
- Steps
- instrumentation.ts
- analytics/types.ts
- tokens.test.ts
- next
- reset/route.ts
- charts.test.ts
- ResolutionEventView
- AuthProvider
- ADR-LeaveTrack-E012 — User Administration
- buildOpenApiDocument
- ADR-LeaveTrack-E015 — Analytics and Balance Graphs
- ResolutionStore
- dev-accounts.ts
- ref_node_path
- ADR-LeaveTrack-E004 — Real Authentication: Supabase Auth with signed sessions
- work-requests/validation.ts
- login-redirect.test.ts
- ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar
- ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts
- next.config.ts
- Recharts in this app (learned in TASK-048)

## God Nodes (most connected - your core abstractions)
1. `AppError` - 174 edges
2. `cn()` - 125 edges
3. `vitest` - 120 edges
4. `next` - 117 edges
5. `getSession` - 111 edges
6. `Button()` - 103 edges
7. `ok()` - 86 edges
8. `lucide-react` - 72 edges
9. `createTestDb()` - 68 edges
10. `resetMockDb()` - 63 edges

## Surprising Connections (you probably didn't know these)
- `Recharts in this app (learned in TASK-048)` --references--> `ChartFrame()`  [INFERRED]
  knowledge/patterns/recharts-in-nextjs.md → components/analytics/chart-parts.tsx
- `Measure layout only after it settles (from TASK-055)` --references--> `FormControl()`  [INFERRED]
  knowledge/patterns/implement-and-test.md → components/ui/form.tsx
- `Layout & breakpoints` --references--> `Sheet()`  [INFERRED]
  knowledge/design-system.md → components/ui/sheet.tsx
- `Decision` --references--> `days()`  [INFERRED]
  docs/arch-docs/ADR-LeaveTrack-E008-Business-Days-and-Holidays.md → lib/analytics/service.ts
- `Decision` --references--> `days()`  [INFERRED]
  docs/arch-docs/ADR-LeaveTrack-E010-Leave-Work-Conflicts.md → lib/analytics/service.ts

## Import Cycles
- None detected.

## Communities (156 total, 26 thin omitted)

### Community 0 - "Business Requirements Document — LeaveTrack v1.0"
Cohesion: 0.09
Nodes (21): Additional Functional Requirements, Additional Risks, Additional Stakeholder Concerns, Additional Success Criteria, Assumptions, Business Context, Business Requirements Document — LeaveTrack v1.0, Constraints (+13 more)

### Community 1 - "user-menu.tsx"
Cohesion: 0.18
Nodes (16): setThemeAction(), THEME_LABEL, UserMenu(), UserMenuProps, DropdownMenu(), DropdownMenuCheckboxItem(), DropdownMenuContent(), DropdownMenuItem() (+8 more)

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
Nodes (24): dependencies, class-variance-authority, clsx, geist, @hookform/resolvers, lucide-react, next, pino (+16 more)

### Community 9 - "scripts"
Cohesion: 0.07
Nodes (29): scripts, build, db:check:local, db:migrate:local, db:push:hosted, db:reset, db:reset:local, db:seed:auth (+21 more)

### Community 10 - "components.json"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 11 - "mock/store.ts"
Cohesion: 0.06
Nodes (45): leaveBalances, atomically(), createMockDb(), globalForMock, openingLedger(), listWorkRequests(), toUser(), UserRow (+37 more)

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

### Community 19 - "AppError"
Cohesion: 0.16
Nodes (25): POST, POST, GET, POST, POST, GET, POST, recordConflictExceptionAction() (+17 more)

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

### Community 25 - "lib/format.ts"
Cohesion: 0.11
Nodes (39): BalancePage(), metadata, metadata, PayrollPage(), cancelWorkRequestAction(), eventAmounts(), NotificationList(), Props (+31 more)

### Community 26 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Orient with your knowledge graph (if one exists), 2 — Load context in priority order, 3 — Output this summary, nothing else, 4 — Stop, Arguments, /evaluate, Steps

### Community 27 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Blast radius check, 2 — Write the implementation blueprint, 3 — State constraints, 4 — Stop and wait, /plan, Prerequisite, Steps

### Community 28 - "conflict-exceptions.test.ts"
Cohesion: 0.10
Nodes (21): Holiday, memoryHolidayStore, Row, addHoliday(), HolidayStore, AddHolidayInput, NewWorkRequest, Backend (+13 more)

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

### Community 37 - "vitest"
Cohesion: 0.04
Nodes (77): B30 — PGlite lifecycle and CI memory (2026-11-26), accrualRuns, auditLog, BALANCE_ROWS, baseline(), holidays, LAST_ACCRUAL_AT, LEAVE_TYPE_IDS (+69 more)

### Community 38 - "LeaveTrack UI — Design System"
Cohesion: 0.12
Nodes (15): Backlog, Color tokens, Components, Core, Dark theme (TASK-047), Iconography, Layout & breakpoints, Leave types (+7 more)

### Community 39 - "createTestDb"
Cohesion: 0.07
Nodes (64): createPostgresAccrualStore(), createPostgresAnalyticsStore(), createPostgresRepository(), toNumber(), createPostgresHolidayStore(), createPostgresCancelStore(), createPostgresDecideStore(), createPostgresSubmitStore() (+56 more)

### Community 40 - "roles.ts"
Cohesion: 0.21
Nodes (11): canAccess(), isPublicPath(), isRole(), matches(), NEVER_REDIRECT_TO, PUBLIC_PATHS, REDIRECT_BASES, REDIRECT_GUARDS (+3 more)

### Community 41 - "Prove the test can fail (from TASK-010)"
Cohesion: 0.07
Nodes (26): "Authorize before any database access" — prove it with a repository spy (from TASK-015), Browser e2e recipe (from TASK-016), Changing tooling versions: diff the resolved config, measure before thresholding (from TASK-021), Check auth changes with a REAL sign-in, and suspect a stale `next dev` (found in TASK-043), Cross-cutting invariants: matrix + writer registry (from TASK-018), Defense in depth for "exactly once" writes (from TASK-014), e2e: switching users must unload the old pages first (found in TASK-061), Fail-closed configuration: test build time and runtime separately (from TASK-019) (+18 more)

### Community 42 - "data/types.ts"
Cohesion: 0.03
Nodes (101): Backend standards, Implementation note (TASK-030), daysBefore(), todayUtc(), req(), AccrualResult, AccrualRun, AuditEvent (+93 more)

### Community 43 - "users/actions.ts"
Cohesion: 0.15
Nodes (26): POST, POST, PATCH, GET, POST, createUserAction(), deactivateUserAction(), reactivateUserAction() (+18 more)

### Community 44 - "mobile-nav.tsx"
Cohesion: 0.33
Nodes (10): MobileNav(), Sheet(), SheetContent(), SheetDescription(), SheetFooter(), SheetHeader(), SheetOverlay(), SheetPortal() (+2 more)

### Community 45 - "local-only.mjs"
Cohesion: 0.13
Nodes (25): listAllAuthUsers(), LOCAL_DEV_PASSWORD, main(), planSeed(), pushArgs(), assertLocal(), exitWith(), LOCAL_HOSTS (+17 more)

### Community 46 - "settings/service.ts"
Cohesion: 0.12
Nodes (24): labelOf(), shown(), ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port, Consequences, Context, Decision, Options considered, memorySettingsStore (+16 more)

### Community 48 - "ADR-LeaveTrack-E013 — Identity Changes, Profile Photos and Requester Pages"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E013 — Identity Changes, Profile Photos and Requester Pages, Consequences, Context, Decision

### Community 50 - "identity-changes/memory-store.ts"
Cohesion: 0.07
Nodes (24): ACTION, byId(), changeUser(), dbError(), find(), memoryIdentityChangeStore, move(), nameOf() (+16 more)

### Community 52 - "idle-session-guard.tsx"
Cohesion: 0.16
Nodes (34): CancelRequestButton(), MfaSettings(), RemoveButton(), AcceptButton(), ACTIVITY_EVENTS, IdleSessionGuard(), IdleSessionGuardProps, AlertDialog() (+26 more)

### Community 53 - "Database"
Cohesion: 0.06
Nodes (31): Accrual job (TASK-017), API documentation (TASK-057), Approvals (TASK-026), Balance history (TASK-029), Database, Day 1 hand-off notes, Environment, Holiday / rest day work (TASK-038 Phase B) (+23 more)

### Community 57 - "contract.test.ts"
Cohesion: 0.12
Nodes (18): AccrualResultSchema, CancelLeaveRequestResultSchema, EmployeeAuditHistorySchema, ErrorEnvelopeSchema, HealthSchema, MarkReadResultSchema, ProposeResolutionResultSchema, SubmitLeaveRequestResultSchema (+10 more)

### Community 58 - "provider.ts"
Cohesion: 0.05
Nodes (42): ForgotPasswordState, CookieJar, CookieToSet, SESSION_MAX_AGE_SECONDS, AssuranceLevel, ChangePasswordResult, EmailChangeConfirmation, EmailLinkType (+34 more)

### Community 59 - "e2e-supabase-harness.test.ts"
Cohesion: 0.18
Nodes (10): accessTokenFromCookies(), TEST_EMAIL_DOMAIN, testEmail(), assertPortFree(), probePort(), local, @supabase/ssr, harnessDir (+2 more)

### Community 60 - "EmptyState"
Cohesion: 0.09
Nodes (57): removeHolidayAction(), declinedItems(), metadata, ResolutionsPage(), ApprovalQueue(), ApprovalQueueProps, BalanceHint(), ActionBadge() (+49 more)

### Community 62 - "work-requests.test.ts"
Cohesion: 0.03
Nodes (93): applyRecoveries(), memoryAccrualStore, currentPeriod(), monthsToAccrue(), nextPeriod(), applyRecoveries(), MAX_CATCH_UP_MONTHS, runMonthlyAccrual() (+85 more)

### Community 63 - "repositories.ts"
Cohesion: 0.05
Nodes (26): LeaveRepository, selectRepository(), AuditEntryView, AuditFilter, AuditHistoryFilter, BalanceSummary, EmployeeAuditHistory, HolidayView (+18 more)

### Community 64 - "notifications/types.ts"
Cohesion: 0.05
Nodes (54): append(), writeConflictExceptionMemory(), writeRequestCancelledMemory(), writeRequestDecidedMemory(), writeRequestSubmittedMemory(), writeResolutionProposedMemory(), writeResolutionResponseMemory(), writeWorkRequestDecidedMemory() (+46 more)

### Community 66 - "lucide-react"
Cohesion: 0.30
Nodes (7): AppError(), ForbiddenPage(), metadata, NotFound(), StatusScreen(), StatusScreenProps, lucide-react

### Community 67 - "invite-user.mjs"
Cohesion: 0.16
Nodes (14): postgres, @supabase/supabase-js, Email, inviteUser(), main(), MESSAGES, hostOf(), isLocalUrl() (+6 more)

### Community 69 - "Revision v1.1 — EPIC 2 (2026-11-26)"
Cohesion: 0.12
Nodes (16): API additions (planned), API Design (selected), Architecture Document — LeaveTrack v1.0, Considered and not adopted, Data Model, Data model additions (planned), Deployment changes, Deployment Topology (+8 more)

### Community 70 - "sign-in-throttle.test.ts"
Cohesion: 0.10
Nodes (27): digest(), MAX_FAILURES_PER_EMAIL, MAX_FAILURES_PER_IP, SIGN_IN_WINDOW_SECONDS, THROTTLED_MESSAGE, UNAVAILABLE_MESSAGE, ChangePasswordDeps, WritableJar (+19 more)

### Community 71 - "e2e/helpers.ts"
Cohesion: 0.06
Nodes (60): approvedLeave(), weekday(), OPERATIONS, create(), weekday(), E2E_CRON_SECRET, daysFromToday(), enlargeText() (+52 more)

### Community 72 - "resolutions/postgres-store.ts"
Cohesion: 0.21
Nodes (8): writeResolutionProposed(), asActor(), applyAmounts(), Context, event(), insertProposal(), Locked, event()

### Community 75 - "openapi.test.ts"
Cohesion: 0.09
Nodes (20): BalanceSummarySchema, DecideLeaveRequestResultSchema, ErrorCodeSchema, LeaveRequestViewSchema, MyLeaveContextSchema, ResolutionExpiryResultSchema, ResolutionViewSchema, SessionTimingSchema (+12 more)

### Community 76 - "date-range-field.tsx"
Cohesion: 0.10
Nodes (30): DateRangeField(), businessDates(), businessDays(), isWeekend(), utc(), ChargeableLeave, HolidayHistory, leaveChargedDates() (+22 more)

### Community 77 - "resolutions/validation.ts"
Cohesion: 0.17
Nodes (10): days, DeclineResolutionSchema, FinalizeResolutionInput, FinalizeResolutionSchema, ProposeResolutionInput, ProposeResolutionSchema, ReproposeResolutionInput, ReproposeResolutionSchema (+2 more)

### Community 79 - "Steps"
Cohesion: 0.22
Nodes (8): 0 — Run code review first, 1 — Gather context, 2 — Draft the PR, 3 — Push and open the PR, 4 — Output, /create-pr, Steps, When to use

### Community 80 - "app/layout.tsx"
Cohesion: 0.24
Nodes (6): metadata, RootLayout(), viewport, Toaster(), htmlClassFor(), geist

### Community 81 - "ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR, Consequences, Context, Decision, Implementation note (TASK-026)

### Community 82 - "Alert"
Cohesion: 0.10
Nodes (57): forgotPasswordAction(), LoginState, HIGHLIGHTS, LoginPage(), metadata, NOTICES, signedOutNotice(), AuditFilters() (+49 more)

### Community 83 - "analytics/service.ts"
Cohesion: 0.15
Nodes (20): memoryAnalyticsStore, AnalyticsDeps, balanceSummary(), days(), loadAnalytics(), MONTH_NAMES, monthKeys(), personSummary() (+12 more)

### Community 84 - "Button"
Cohesion: 0.12
Nodes (54): decideIdentityChangeAction(), overrideNameAction(), decideWorkRequestAction(), processPayrollAction(), workRequestHistoryAction(), DecisionDialog(), confirm(), handleOpenChange() (+46 more)

### Community 85 - "AGENTS.md — LeaveTrack"
Cohesion: 0.20
Nodes (9): AGENTS.md — LeaveTrack, Frontend standards, Git conventions, Project, Quality gates (must pass before merge), Security rules, Stack, Task tracking (+1 more)

### Community 88 - "schedule.ts"
Cohesion: 0.14
Nodes (21): POST, POST, expired, fail(), Failure, policyHistoryAction(), schedulePolicyAction(), withdrawPolicyAction() (+13 more)

### Community 89 - "sidebar-nav.tsx"
Cohesion: 0.31
Nodes (8): activeHref(), NAV_ITEMS, NavItem, navItemsFor(), REQUESTER_HREFS, GROUP_LABEL, SidebarNav(), SidebarNavProps

### Community 90 - "Brand"
Cohesion: 0.25
Nodes (8): dynamic, metadata, SetPasswordPage(), dynamic, ForgotPasswordPage(), metadata, Brand(), NO_PROVIDER_SESSION

### Community 92 - "profile/page.tsx"
Cohesion: 0.07
Nodes (65): AnalyticsPage(), DESCRIPTION, metadata, ApprovalsPage(), metadata, AuditPage(), metadata, one() (+57 more)

### Community 93 - "profile/actions.ts"
Cohesion: 0.10
Nodes (62): cancelIdentityChangeAction(), changePasswordAction(), confirmAuthenticatorAction(), mfaDeps(), removeAuthenticatorAction(), run(), sendEmailConfirmationAction(), startAuthenticatorAction() (+54 more)

### Community 94 - "cn"
Cohesion: 0.15
Nodes (20): NotificationBell(), UserAvatar(), Avatar(), AvatarBadge(), AvatarFallback(), AvatarGroup(), AvatarGroupCount(), AvatarImage() (+12 more)

### Community 95 - "openapi.ts"
Cohesion: 0.07
Nodes (41): ComponentName, COOKIE, JsonSchema, STATUS_TEXT, adminUser, AuditEventSchema, AuditRequestRecordSchema, DecideWarningSchema (+33 more)

### Community 96 - "/dev-tasks-planner"
Cohesion: 0.12
Nodes (16): APPLY — Generate the CSV(s) programmatically, Arguments, /dev-tasks-planner, EVALUATE — Read the source material and the real repo state, Every `Blocked` row cites the exact reason and states the fallback, Every `Done` row states its own Day-1 forward path, Every task cites the project's own established patterns by name, not generic prose, File structure and exact schema (+8 more)

### Community 97 - "balance-writers.test.ts"
Cohesion: 0.31
Nodes (8): appFiles, files(), MOCK_FIELD, normalise(), root, Table, writersOf(), writesTable()

### Community 98 - "set-task-status.mjs"
Cohesion: 0.20
Nodes (6): RFC-4180, matches, previous, STATUSES, [taskId, status, csvArg], temp

### Community 99 - "auth.spec.ts"
Cohesion: 0.07
Nodes (36): RFC-6238, acceptInvite(), admin, anon, completeTwoStep(), DEV_NOTICE_TEXT, env, noSession (+28 more)

### Community 100 - "/scaffold"
Cohesion: 0.25
Nodes (7): APPLY — Generate the Complete Boilerplate, Ecosystem reference, EVALUATE — Understand the Architecture and Design, PLAN — Boilerplate + UI Shell + Project Rules, Prerequisites, /scaffold, VALIDATE — Validate Infrastructure + Design Fidelity

### Community 102 - "identity-changes/service.ts"
Cohesion: 0.10
Nodes (35): POST, GET, POST, POST, GET, POST, PATCH, requestIdentityChangeAction() (+27 more)

### Community 103 - "balance-chart.tsx"
Cohesion: 0.19
Nodes (23): BalanceChart(), Row, shapedDot(), ChartLegend(), AXIS_TICK, ChartFrame(), GRID_STROKE, TooltipCard() (+15 more)

### Community 104 - "getSql"
Cohesion: 0.09
Nodes (28): POST, GET, POST, POST, markNotificationsReadAction(), getAccrualDeps(), AccrualDeps, Driver (+20 more)

### Community 105 - "analytics/memory-store.ts"
Cohesion: 0.22
Nodes (5): year(), ALLOWED_PEOPLE, AnalyticsStore, AnalyticsLeaveType, AnalyticsRaw

### Community 107 - "resolution-expiry/route.ts"
Cohesion: 0.23
Nodes (10): handler(), GET, handler, POST, GET, handler, POST, isCronAuthorized() (+2 more)

### Community 108 - "resolutions/views.ts"
Cohesion: 0.31
Nodes (9): MockResolution, monthlyDeduction(), nullableNumber(), RESOLUTION_VIEW_SQL, ResolutionViewRow, selectResolutionView(), toMemoryResolutionView(), toResolutionView() (+1 more)

### Community 109 - "repository.ts"
Cohesion: 0.08
Nodes (35): Time-shift probe: find tests that depend on today's date (from TASK-027), Database, availableForRequest(), buildBalanceSummaries(), PendingRange, utcDay(), utcMonthBounds(), withinUtcDays() (+27 more)

### Community 110 - "zod"
Cohesion: 0.11
Nodes (15): ROLES, DecideIdentityChangeSchema, firstName, lastName, OverrideNameSchema, reason, RequestIdentityChangeSchema, POLICY_MAX_MONTHS_AHEAD (+7 more)

### Community 111 - "Project Instructions"
Cohesion: 0.22
Nodes (8): Codebase Exploration, Completion Summary, Graphify Integration, Implementation Guidelines, Project Context, Project Instructions, Project-Specific Decisions, Testing and Validation

### Community 112 - "photos.test.ts"
Cohesion: 0.07
Nodes (40): User, createPostgresIdentityChangeStore(), byId(), change(), dbError(), event(), guard(), memoryUserAdminStore (+32 more)

### Community 113 - "resolutions/memory-store.ts"
Cohesion: 0.17
Nodes (13): applyAmounts(), assertNoOpen(), event(), insertProposal(), cents(), checkSplit(), ExpireResult, Failure (+5 more)

### Community 114 - "getSession"
Cohesion: 0.11
Nodes (34): POST, POST, POST, decideLeaveRequestAction(), addHolidayAction(), run(), cancelLeaveRequestAction(), submitLeaveRequestAction() (+26 more)

### Community 115 - "mfa/service.ts"
Cohesion: 0.10
Nodes (28): requiresTotp(), totpSatisfied(), MfaResult, ProviderState, Role, memoryMfaAuditStore, createPostgresMfaAuditStore(), CODE_FORMAT_MESSAGE (+20 more)

### Community 116 - "logger.ts"
Cohesion: 0.11
Nodes (32): POST, POST, POST, POST, POST, proposeResolutionAction(), resolutionTransitionAction(), Transition (+24 more)

### Community 117 - "resolutions/types.ts"
Cohesion: 0.22
Nodes (7): MockRecovery, MockResolutionEvent, OPEN_RESOLUTION_STATUSES, RESOLUTION_EVENT_ACTIONS, ResolutionEventAction, ResolutionGroup, ResolutionStatus

### Community 118 - "ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox"
Cohesion: 0.25
Nodes (5): ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox, Consequences, Context, Decision, Implementation note (TASK-037) — in-app nudges; email split out to TASK-058

### Community 119 - "ADR-LeaveTrack-E011 — HR Settings"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E011 — HR Settings, Consequences, Context, Decision

### Community 120 - "app-shell.tsx"
Cohesion: 0.24
Nodes (11): AuthenticatedLayout(), AppShell(), AppShellProps, ROLE_ACCENT, parseTheme(), Theme, THEME_COOKIE, THEME_COOKIE_MAX_AGE (+3 more)

### Community 121 - "expected"
Cohesion: 0.11
Nodes (15): added(), cents(), expected(), usageOf(), getSession, input, service, appFiles (+7 more)

### Community 122 - "ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash)"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash), Consequences, Context, Decision

### Community 123 - "recoverySchedule"
Cohesion: 0.73
Nodes (4): clampAmounts(), fromCents(), recoverySchedule(), toCents()

### Community 125 - "profile.test.ts"
Cohesion: 0.10
Nodes (17): mockAuthProvider, DEACTIVATED_MESSAGE, NOT_LINKED_MESSAGE, getProfileStore(), memoryProfileStore, createPostgresProfileStore(), ProfileStore, state (+9 more)

### Community 126 - "LeaveTrack UI glossary"
Cohesion: 0.20
Nodes (9): Analytics (TASK-048), Identity changes and photos (TASK-045), LeaveTrack UI glossary, Profile (TASK-044), Settings names (TASK-040), Strings reviewed (TASK-062), Terms, Two-step verification (TASK-046) (+1 more)

### Community 127 - "sign-in.ts"
Cohesion: 0.07
Nodes (42): proxyCookieIO(), LEGACY_SESSION_COOKIES, SESSION_COOKIE, sessionCookieOptions(), renewSessionToken(), HEARTBEAT_INTERVAL_SECONDS, HEARTBEAT_PATH, sessionPolicy (+34 more)

### Community 128 - "leave-request.ts"
Cohesion: 0.21
Nodes (11): DecisionInput, DecisionSchema, LeaveRequestInput, LeaveRequestSchema, MAX_LENGTH_MESSAGE, maxLengthMessage(), OVERLAP_MESSAGE, RejectReasonSchema (+3 more)

### Community 129 - "Postgres guards and backfills (learned in TASK-059)"
Cohesion: 0.25
Nodes (7): A BEFORE INSERT trigger sees the proposed row of an upsert, A rule across two tables: lock per owner, then check (TASK-060), JSON parameters and the `postgres` driver (TASK-045), Link an append-only table without an UPDATE, Never edit a migration once it may have run anywhere (TASK-040), Postgres guards and backfills (learned in TASK-059), Re-check under a lock: insert first, then lock

### Community 130 - "photo/route.ts"
Cohesion: 0.10
Nodes (32): Ctx, DELETE, GET, NO_STORE, PUT, requireSession(), removePhotoAction(), uploadPhotoAction() (+24 more)

### Community 131 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Inspect changes, 2 — Stage deliberately, 3 — Write the commit message, 4 — Confirm, /commit, Steps, When to use

### Community 133 - "instrumentation.ts"
Cohesion: 0.38
Nodes (3): register(), assertEnvOrExit(), register()

### Community 134 - "analytics/types.ts"
Cohesion: 0.23
Nodes (9): MONTH_NAMES, SCOPE_LABEL, SHORT, ANALYTICS_SCOPES, AnalyticsMember, AnalyticsScope, AnalyticsView, ParamsSchema (+1 more)

### Community 135 - "tokens.test.ts"
Cohesion: 0.25
Nodes (7): contrast(), css, dark, light, luminance(), PAIRS, systemDark

### Community 136 - "next"
Cohesion: 0.07
Nodes (43): GET, ASSETS, dynamic, GET, dynamic, GET, dynamic, GET (+35 more)

### Community 137 - "reset/route.ts"
Cohesion: 0.22
Nodes (9): notFound(), POST(), tokenMatches(), ADR-LeaveTrack-E002 — Monthly Accrual: Idempotency, Catch-up, and Triggering, Consequences, Context, Decision, Options considered (+1 more)

### Community 142 - "charts.test.ts"
Cohesion: 0.25
Nodes (6): ANA, JORDAN, load(), raw, SICK, VAC

### Community 143 - "ResolutionEventView"
Cohesion: 0.20
Nodes (6): ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions, Consequences, Context, Decision, Implementation note (TASK-029), ResolutionEventView

### Community 144 - "AuthProvider"
Cohesion: 0.11
Nodes (9): ADR-LeaveTrack-E014 — Two-Step Verification (TOTP) and Emailed Sign-in Codes, Consequences, Context, Decision, GoTrue refuses account changes at aal1 once a factor is verified, CookieIO, AuthProvider, memoryCookies() (+1 more)

### Community 146 - "ADR-LeaveTrack-E012 — User Administration"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E012 — User Administration, Consequences, Context, Decision

### Community 147 - "buildOpenApiDocument"
Cohesion: 0.32
Nodes (8): buildOpenApiDocument(), COMPONENTS, errors(), input(), parameters(), ref(), success(), without()

### Community 149 - "ADR-LeaveTrack-E015 — Analytics and Balance Graphs"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E015 — Analytics and Balance Graphs, Consequences, Context, Decision

### Community 151 - "dev-accounts.ts"
Cohesion: 0.25
Nodes (9): DEV_LOGIN_HOSTS, DevAccount, devLoginAccountsEnabled(), isDevLoginHost(), LOCAL_DEV_PASSWORD, RawEnv, ROLE_ORDER, ON (+1 more)

### Community 152 - "ref_node_path"
Cohesion: 0.07
Nodes (21): METRICS, rows, queries, source, dir, script, files(), root (+13 more)

### Community 155 - "ADR-LeaveTrack-E004 — Real Authentication: Supabase Auth with signed sessions"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E004 — Real Authentication: Supabase Auth with signed sessions, Consequences, Context, Decision, Options considered

### Community 156 - "work-requests/validation.ts"
Cohesion: 0.22
Nodes (8): CONFLICT_DISPOSITIONS, WORK_COMPENSATIONS, DecideWorkRequestSchema, ProcessPayrollSchema, RecordConflictExceptionSchema, SubmitWorkRequestInput, SubmitWorkRequestSchema, WORK_REQUEST_MAX_DAYS_BACK

### Community 158 - "ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar, Consequences, Context, Decision

### Community 159 - "ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts, Consequences, Context, Decision

### Community 162 - "next.config.ts"
Cohesion: 0.50
Nodes (3): csp, nextConfig, securityHeaders

## Knowledge Gaps
- **1070 isolated node(s):** `@commitlint/config-conventional`, `uvx`, `nexus-mcp`, `semi`, `singleQuote` (+1065 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1348 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **26 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `leave-request.ts`, `package.json`, `instrumentation.ts`, `tokens.test.ts`, `next`, `mock/store.ts`, `charts.test.ts`, `AppError`, `dev-accounts.ts`, `ref_node_path`, `lib/format.ts`, `conflict-exceptions.test.ts`, `login-redirect.test.ts`, `request-form.tsx`, `createTestDb`, `roles.ts`, `data/types.ts`, `idle-session-guard.tsx`, `contract.test.ts`, `provider.ts`, `e2e-supabase-harness.test.ts`, `EmptyState`, `work-requests.test.ts`, `repositories.ts`, `notifications/types.ts`, `invite-user.mjs`, `sign-in-throttle.test.ts`, `openapi.test.ts`, `date-range-field.tsx`, `analytics/service.ts`, `schedule.ts`, `balance-writers.test.ts`, `getSql`, `repository.ts`, `photos.test.ts`, `getSession`, `mfa/service.ts`, `logger.ts`, `app-shell.tsx`, `expected`, `recoverySchedule`, `profile.test.ts`, `sign-in.ts`?**
  _High betweenness centrality (0.110) - this node is a cross-community bridge._
- **Why does `next` connect `next` to `user-menu.tsx`, `photo/route.ts`, `package.json`, `analytics/types.ts`, `reset/route.ts`, `AppError`, `lib/format.ts`, `next.config.ts`, `vitest`, `roles.ts`, `users/actions.ts`, `contract.test.ts`, `provider.ts`, `EmptyState`, `lucide-react`, `app/layout.tsx`, `Alert`, `schedule.ts`, `sidebar-nav.tsx`, `Brand`, `profile/page.tsx`, `profile/actions.ts`, `cn`, `identity-changes/service.ts`, `getSql`, `resolution-expiry/route.ts`, `getSession`, `logger.ts`, `app-shell.tsx`, `profile.test.ts`, `sign-in.ts`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **What connects `@commitlint/config-conventional`, `uvx`, `nexus-mcp` to the rest of the system?**
  _1070 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Business Requirements Document — LeaveTrack v1.0` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.058823529411764705 - nodes in this community are weakly interconnected._
- **Should `Architecture Document — LeaveTrack v1.0` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._