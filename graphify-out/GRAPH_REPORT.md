# Graph Report - leave-track  (2026-12-02)

## Corpus Check
- 656 files · ~351,744 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 6, .csv 2, .example 1)

## Summary
- 3703 nodes · 12994 edges · 172 communities (144 shown, 28 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 290 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5d2dfe7d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Business Requirements Document — LeaveTrack v1.0
- createTestDb
- ADR-LeaveTrack-E001 — Auth & Session Strategy
- Product Requirements Document — LeaveTrack v1.0
- package.json
- Architecture Document — LeaveTrack v1.0
- compilerOptions
- devDependencies
- dependencies
- scripts
- components.json
- photo/route.ts
- Step 3: Review
- /epav
- Steps
- Review Checklist
- Review Checklist
- Review Checklist
- Review Checklist
- work-requests/actions.ts
- Review Checklist
- Review Checklist
- Review Checklist
- Review Checklist
- Steps
- charts.test.ts
- Steps
- Steps
- photos.test.ts
- .prettierrc.json
- pr-verifier.md
- Steps
- Steps
- nexus
- extends
- postcss.config.mjs
- roles.ts
- identity-changes.test.ts
- propose-dialog.tsx
- profile.test.ts
- next
- Prove the test can fail (from TASK-010)
- mockDb
- AppError
- work-requests/types.ts
- local-only.mjs
- store.test.ts
- ADR-LeaveTrack-E013 — Identity Changes, Profile Photos and Requester Pages
- AuthProvider
- resolutions/memory-store.ts
- Database
- implement-api-route.md
- implement-ui-component.md
- write-migration.md
- contract.test.ts
- holidays/actions.ts
- login/page.tsx
- lib/format.ts
- propose.test.ts
- leave-calendar/types.ts
- propose.ts
- Button
- invite-user.mjs
- vercel.json
- Revision v1.1 — EPIC 2 (2026-11-26)
- app-shell.tsx
- e2e/helpers.ts
- data/types.ts
- Retro — TASK-046 MFA and one-time codes (2026-12-01)
- openapi.test.ts
- photos/postgres-store.ts
- PageHeader
- Steps
- analytics/types.ts
- ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR
- getSettingsDeps
- day-kind.ts
- resolutions/postgres-store.ts
- leave-calendar/dates.ts
- getSql
- leave-request.ts
- cn
- settings/service.ts
- getAuthProvider
- work-requests/validation.ts
- openapi.ts
- /dev-tasks-planner
- login/actions.ts
- approval-routing.test.ts
- auth.spec.ts
- work-requests.test.ts
- notifications/types.ts
- analytics/service.ts
- /scaffold
- resolutions/validation.ts
- leave-calendar/memory-store.ts
- session-renewal.test.ts
- api/errors.ts
- instrumentation.ts
- notifications/index.ts
- Project Instructions
- { carla, ben, maya, ana, jordan, priya, sam, lena, diego }
- repository.ts
- { Vacation, Sick }
- profile/actions.ts
- User
- ref_node_path
- scope.test.ts
- ADR-LeaveTrack-E011 — HR Settings
- lucide-react
- calendar.test.ts
- ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash)
- vitest
- Retro — TASK-048 Analytics and balance graphs (2026-12-02)
- analytics/page.tsx
- LeaveTrack UI glossary
- balance-writers.test.ts
- set-task-status.mjs
- Postgres guards and backfills (learned in TASK-059)
- Recharts in this app (learned in TASK-048)
- Steps
- respond.test.ts
- ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox
- ADR-LeaveTrack-E015 — Analytics and Balance Graphs
- tokens.test.ts
- decide.test.ts
- zod
- identity-changes/memory-store.ts
- getSession
- LeaveTrack
- resolutions/types.ts
- audit/page.tsx
- ADR-LeaveTrack-E012 — User Administration
- work-requests/memory-store.ts
- Retro — TASK-063 HR switch for two-step verification (2026-12-02)
- leave-calendar/service.ts
- nudges.test.ts
- ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions
- local-scripts.test.ts
- buildOpenApiDocument
- expire.test.ts
- ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar
- provider.ts
- EmployeeAuditHistory
- LeaveRequestView
- ResolutionStore
- photos/memory-store.ts
- PhotoControl
- request-form.tsx
- mfa-card.test.ts
- reset/route.ts
- ADR-LeaveTrack-E014 — Two-Step Verification (TOTP) and Emailed Sign-in Codes
- notifications/memory.ts
- ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port
- identity-changes/validation.ts
- AuditFilter
- e2e-supabase-harness.test.ts
- LeaveRepository

## God Nodes (most connected - your core abstractions)
1. `AppError` - 176 edges
2. `cn()` - 137 edges
3. `vitest` - 132 edges
4. `next` - 121 edges
5. `getSession` - 111 edges
6. `Button()` - 104 edges
7. `ok()` - 86 edges
8. `lucide-react` - 76 edges
9. `createTestDb()` - 74 edges
10. `resetMockDb()` - 69 edges

## Surprising Connections (you probably didn't know these)
- `Recharts in this app (learned in TASK-048)` --references--> `ChartFrame()`  [INFERRED]
  knowledge/patterns/recharts-in-nextjs.md → components/analytics/chart-parts.tsx
- `Testing against a real stack` --references--> `isTestEmail()`  [INFERRED]
  knowledge/patterns/supabase-mfa-assurance.md → e2e-supabase/identities.ts
- `Decision` --references--> `days()`  [INFERRED]
  docs/arch-docs/ADR-LeaveTrack-E008-Business-Days-and-Holidays.md → lib/analytics/service.ts
- `API route handlers` --references--> `withErrorHandler()`  [INFERRED]
  knowledge/rules/coding-standards.md → lib/api/with-error-handler.ts
- `Security changes` --references--> `safeRedirectPath()`  [INFERRED]
  docs/arch-docs/ARCH-LeaveTrack-v1.0.md → lib/auth/roles.ts

## Import Cycles
- None detected.

## Communities (172 total, 28 thin omitted)

### Community 0 - "Business Requirements Document — LeaveTrack v1.0"
Cohesion: 0.09
Nodes (21): Additional Functional Requirements, Additional Risks, Additional Stakeholder Concerns, Additional Success Criteria, Assumptions, Business Context, Business Requirements Document — LeaveTrack v1.0, Constraints (+13 more)

### Community 1 - "createTestDb"
Cohesion: 0.07
Nodes (53): Backend standards, Implementation note (TASK-030), atomically(), BY_CONSTRAINT, BY_SQLSTATE, DbError, Notifier, createPostgresCancelStore() (+45 more)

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
Cohesion: 0.08
Nodes (24): dependencies, class-variance-authority, clsx, geist, @hookform/resolvers, lucide-react, next, pino (+16 more)

### Community 9 - "scripts"
Cohesion: 0.07
Nodes (29): scripts, build, db:check:local, db:migrate:local, db:push:hosted, db:reset, db:reset:local, db:seed:auth (+21 more)

### Community 10 - "components.json"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 11 - "photo/route.ts"
Cohesion: 0.20
Nodes (18): Ctx, DELETE, GET, NO_STORE, PUT, requireSession(), getPhotoDeps(), Actor (+10 more)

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

### Community 19 - "work-requests/actions.ts"
Cohesion: 0.14
Nodes (27): POST, POST, GET, POST, POST, POST, cancelWorkRequestAction(), decideWorkRequestAction() (+19 more)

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

### Community 28 - "photos.test.ts"
Cohesion: 0.16
Nodes (14): createPostgresPhotoStore(), createPostgresUserAdminStore(), ANA, Backend, EXE, GIF, HR, JPEG (+6 more)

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

### Community 36 - "roles.ts"
Cohesion: 0.10
Nodes (23): proxyCookieIO(), canAccess(), isPublicPath(), isRole(), matches(), MAX_REDIRECT_LENGTH, NEVER_REDIRECT_TO, PUBLIC_PATHS (+15 more)

### Community 37 - "identity-changes.test.ts"
Cohesion: 0.07
Nodes (40): ConfirmQuery, GET, getIdentityChangeStore(), memoryIdentityChangeStore, createPostgresIdentityChangeStore(), lockRequest(), Row, toRequest() (+32 more)

### Community 38 - "propose-dialog.tsx"
Cohesion: 0.15
Nodes (27): LoginState, AuditFilters(), AuditFiltersProps, LoginForm(), LoginFormProps, MockUserOption, ROLE_ORDER, PasswordLoginForm() (+19 more)

### Community 39 - "profile.test.ts"
Cohesion: 0.09
Nodes (25): LEGACY_SESSION_COOKIES, SESSION_COOKIE, sessionCookieOptions(), mockAuthProvider, renewSessionToken(), DEACTIVATED_MESSAGE, NOT_LINKED_MESSAGE, renewSession() (+17 more)

### Community 40 - "next"
Cohesion: 0.12
Nodes (19): POST, GET, POST, GET, NO_STORE, PATCH, metadata, metadata (+11 more)

### Community 41 - "Prove the test can fail (from TASK-010)"
Cohesion: 0.08
Nodes (25): "Authorize before any database access" — prove it with a repository spy (from TASK-015), Browser e2e recipe (from TASK-016), Changing tooling versions: diff the resolved config, measure before thresholding (from TASK-021), Check auth changes with a REAL sign-in, and suspect a stale `next dev` (found in TASK-043), Cross-cutting invariants: matrix + writer registry (from TASK-018), Defense in depth for "exactly once" writes (from TASK-014), e2e: switching users must unload the old pages first (found in TASK-061), Fail-closed configuration: test build time and runtime separately (from TASK-019) (+17 more)

### Community 42 - "mockDb"
Cohesion: 0.04
Nodes (79): createPostgresAnalyticsStore(), daysBefore(), req(), mockDb, CancelLeaveRequestResult, DayCountRule, DecideLeaveRequestResult, DecideWarning (+71 more)

### Community 43 - "AppError"
Cohesion: 0.13
Nodes (35): POST, POST, POST, PATCH, GET, POST, createUserAction(), deactivateUserAction() (+27 more)

### Community 44 - "work-requests/types.ts"
Cohesion: 0.08
Nodes (23): classifyWorkDate(), HOLIDAY, WORK_CLASSIFICATIONS, WorkClassification, HolidayKind, CancelOutcome, ChargingLeave, DecideOutcome (+15 more)

### Community 45 - "local-only.mjs"
Cohesion: 0.14
Nodes (25): listAllAuthUsers(), LOCAL_DEV_PASSWORD, main(), planSeed(), pushArgs(), assertLocal(), exitWith(), isLocalUrl() (+17 more)

### Community 46 - "store.test.ts"
Cohesion: 0.25
Nodes (9): createMemoryRateLimitStore(), globalForRateLimit, createPostgresRateLimitStore(), BUCKET_SECONDS, bucketStart(), RateLimitStore, RETAIN_SECONDS, windowStart() (+1 more)

### Community 48 - "ADR-LeaveTrack-E013 — Identity Changes, Profile Photos and Requester Pages"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E013 — Identity Changes, Profile Photos and Requester Pages, Consequences, Context, Decision

### Community 50 - "AuthProvider"
Cohesion: 0.08
Nodes (16): ADR-LeaveTrack-E004 — Real Authentication: Supabase Auth with signed sessions, Consequences, Context, Decision, Options considered, Decision, An HR switch must not depend on per-request reads, Emailed codes (+8 more)

### Community 52 - "resolutions/memory-store.ts"
Cohesion: 0.27
Nodes (9): writeResolutionProposedMemory(), clampAmounts(), fromCents(), recoverySchedule(), toCents(), applyAmounts(), assertNoOpen(), event() (+1 more)

### Community 53 - "Database"
Cohesion: 0.09
Nodes (22): Accrual job (TASK-017), API documentation (TASK-057), Approvals (TASK-026), Balance history (TASK-029), Database, Holiday / rest day work (TASK-038 Phase B), HR audit (TASK-015), HR settings (TASK-040) (+14 more)

### Community 57 - "contract.test.ts"
Cohesion: 0.11
Nodes (19): AccrualResultSchema, DecideLeaveRequestResultSchema, EmployeeAuditHistorySchema, ErrorEnvelopeSchema, HealthSchema, MarkReadResultSchema, ProposeResolutionResultSchema, ResolutionExpiryResultSchema (+11 more)

### Community 58 - "holidays/actions.ts"
Cohesion: 0.17
Nodes (16): POST, POST, addHolidayAction(), removeHolidayAction(), run(), confirm(), remove(), getHolidayDeps() (+8 more)

### Community 59 - "login/page.tsx"
Cohesion: 0.13
Nodes (17): HIGHLIGHTS, LoginPage(), metadata, NOTICES, signedOutNotice(), SignedOutBroadcast(), DEV_LOGIN_HOSTS, DevAccount (+9 more)

### Community 60 - "lib/format.ts"
Cohesion: 0.09
Nodes (69): Security rules, ApprovalsPage(), PayrollPage(), ApprovalQueue(), ApprovalQueueProps, BalanceHint(), ActionBadge(), AuditTable() (+61 more)

### Community 62 - "propose.test.ts"
Cohesion: 0.04
Nodes (81): applyRecoveries(), memoryAccrualStore, applyRecoveries(), createPostgresAccrualStore(), AccrualDeps, MAX_CATCH_UP_MONTHS, runMonthlyAccrual(), AccrualOutcome (+73 more)

### Community 63 - "leave-calendar/types.ts"
Cohesion: 0.15
Nodes (26): CalendarPage(), DESCRIPTION, metadata, CalendarNav(), DayDetail(), dayNote(), LeaveEntry(), DayCell() (+18 more)

### Community 64 - "propose.ts"
Cohesion: 0.33
Nodes (14): resolutionTransitionAction(), ResolutionExpiryResult, runResolutionExpiry(), finalizeResolution(), reproposeResolution(), settle(), proposeResolution(), requireHr() (+6 more)

### Community 66 - "Button"
Cohesion: 0.09
Nodes (82): requestIdentityChangeAction(), workRequestHistoryAction(), DecisionDialog(), confirm(), handleOpenChange(), DecisionDialogProps, CodeInput(), EmailCodeForm() (+74 more)

### Community 67 - "invite-user.mjs"
Cohesion: 0.15
Nodes (13): postgres, @supabase/supabase-js, Email, inviteUser(), main(), MESSAGES, hostOf(), Email (+5 more)

### Community 69 - "Revision v1.1 — EPIC 2 (2026-11-26)"
Cohesion: 0.12
Nodes (15): API Design (selected), Architecture Document — LeaveTrack v1.0, Considered and not adopted, Data Model, Data model additions (planned), Deployment changes, Deployment Topology, EPIC 2 decisions (adopted 2026-11-26) (+7 more)

### Community 70 - "app-shell.tsx"
Cohesion: 0.05
Nodes (48): metadata, RootLayout(), viewport, AppShellProps, MobileNav(), activeHref(), NAV_ITEMS, NavItem (+40 more)

### Community 71 - "e2e/helpers.ts"
Cohesion: 0.06
Nodes (64): approvedLeave(), weekday(), OPERATIONS, FOUR, leaveOn(), weekday(), Who, create() (+56 more)

### Community 72 - "data/types.ts"
Cohesion: 0.04
Nodes (56): accrualRuns, auditLog, BALANCE_ROWS, baseline(), holidays, LAST_ACCRUAL_AT, leaveBalances, leavePolicyVersions (+48 more)

### Community 75 - "openapi.test.ts"
Cohesion: 0.10
Nodes (18): BalanceSummarySchema, CancelLeaveRequestResultSchema, ErrorCodeSchema, LeaveRequestViewSchema, MyLeaveContextSchema, ResolutionViewSchema, SessionTimingSchema, TeamRequestViewSchema (+10 more)

### Community 76 - "photos/postgres-store.ts"
Cohesion: 0.26
Nodes (6): writeNotificationTo(), notifyIfOther(), PhotoStore, PHOTO_MIMES, PhotoMime, StoredPhoto

### Community 77 - "PageHeader"
Cohesion: 0.10
Nodes (40): BalancePage(), metadata, DashboardPage(), metadata, StatCard(), HolidaysPage(), metadata, Loading() (+32 more)

### Community 79 - "Steps"
Cohesion: 0.22
Nodes (8): 0 — Run code review first, 1 — Gather context, 2 — Draft the PR, 3 — Push and open the PR, 4 — Output, /create-pr, Steps, When to use

### Community 80 - "analytics/types.ts"
Cohesion: 0.13
Nodes (16): memoryAnalyticsStore, year(), AnalyticsStore, ANALYTICS_SCOPES, AnalyticsLeaveType, AnalyticsMember, AnalyticsRaw, AnalyticsScope (+8 more)

### Community 81 - "ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR, Consequences, Context, Decision, Implementation note (TASK-026)

### Community 82 - "getSettingsDeps"
Cohesion: 0.23
Nodes (8): PUT, GET, getSettingsDeps(), requireHr(), updateSetting(), ctx, getSession, svc

### Community 83 - "day-kind.ts"
Cohesion: 0.16
Nodes (21): DateRangeField(), businessDates(), businessDays(), isWeekend(), utc(), ChargeableLeave, HolidayHistory, leaveChargedDates() (+13 more)

### Community 84 - "resolutions/postgres-store.ts"
Cohesion: 0.12
Nodes (18): writeResolutionProposed(), asActor(), failureToError(), applyAmounts(), Context, event(), insertProposal(), Locked (+10 more)

### Community 85 - "leave-calendar/dates.ts"
Cohesion: 0.15
Nodes (19): addMonths(), DATE_RE, daysInMonth(), isoOf(), MONTH_NAMES, MONTH_RE, monthDates(), monthEnd() (+11 more)

### Community 88 - "getSql"
Cohesion: 0.14
Nodes (22): POST, POST, expired, fail(), Failure, policyHistoryAction(), schedulePolicyAction(), withdrawPolicyAction() (+14 more)

### Community 89 - "leave-request.ts"
Cohesion: 0.25
Nodes (9): DecisionInput, DecisionSchema, LeaveRequestInput, LeaveRequestSchema, maxLengthMessage(), RejectReasonSchema, spanDays(), WORK_CONFLICT_MESSAGE (+1 more)

### Community 90 - "cn"
Cohesion: 0.08
Nodes (65): AuthenticatedLayout(), setThemeAction(), AppShell(), NotificationBell(), UserAvatar(), THEME_LABEL, UserMenu(), UserMenuProps (+57 more)

### Community 92 - "settings/service.ts"
Cohesion: 0.18
Nodes (13): formatSettingValue(), SETTING_CHANGES_LIMIT, settingDefaults(), SettingsDeps, SettingsStore, SETTING_DEFINITIONS, SETTING_KEYS, SettingChange (+5 more)

### Community 93 - "getAuthProvider"
Cohesion: 0.11
Nodes (35): POST, EMAIL_NOTICE, metadata, ProfilePage(), dynamic, metadata, SetPasswordPage(), dynamic (+27 more)

### Community 94 - "work-requests/validation.ts"
Cohesion: 0.22
Nodes (8): CONFLICT_DISPOSITIONS, WORK_COMPENSATIONS, DecideWorkRequestSchema, ProcessPayrollSchema, RecordConflictExceptionSchema, SubmitWorkRequestInput, SubmitWorkRequestSchema, WORK_REQUEST_MAX_DAYS_BACK

### Community 95 - "openapi.ts"
Cohesion: 0.07
Nodes (42): ComponentName, COOKIE, JsonSchema, STATUS_TEXT, adminUser, AuditEventSchema, AuditRequestRecordSchema, DecideWarningSchema (+34 more)

### Community 96 - "/dev-tasks-planner"
Cohesion: 0.12
Nodes (16): APPLY — Generate the CSV(s) programmatically, Arguments, /dev-tasks-planner, EVALUATE — Read the source material and the real repo state, Every `Blocked` row cites the exact reason and states the fallback, Every `Done` row states its own Day-1 forward path, Every task cites the project's own established patterns by name, not generic prose, File structure and exact schema (+8 more)

### Community 97 - "login/actions.ts"
Cohesion: 0.10
Nodes (49): changePasswordAction(), checkAuthenticatorCode(), setPasswordAction(), SetPasswordState, EmailCodeState, emailThrottle(), finishFirstFactor(), loginAction() (+41 more)

### Community 98 - "approval-routing.test.ts"
Cohesion: 0.21
Nodes (9): Approver, approverLabel(), hasApprover(), Person, Backend, HANA, memoryBackend(), ROLE (+1 more)

### Community 99 - "auth.spec.ts"
Cohesion: 0.08
Nodes (33): RFC-6238, acceptInvite(), admin, anon, completeTwoStep(), DEV_NOTICE_TEXT, env, noSession (+25 more)

### Community 100 - "work-requests.test.ts"
Cohesion: 0.05
Nodes (52): resetMockDb(), Holiday, HOLIDAY_KINDS, memoryHolidayStore, createPostgresHolidayStore(), Row, toHoliday(), HolidayDeps (+44 more)

### Community 102 - "notifications/types.ts"
Cohesion: 0.09
Nodes (21): AccrualMissedPayload, IdentityChangeAppliedPayload, IdentityChangeDecidedPayload, IdentityChangeRequestedPayload, MfaChangedPayload, NOTIFICATION_TYPES, NotificationBase, NotificationType (+13 more)

### Community 103 - "analytics/service.ts"
Cohesion: 0.10
Nodes (23): ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts, Consequences, Context, Decision, ADR-LeaveTrack-E016 — Leave Calendar, Charged Dates and Philippine Time, Consequences, Context, Performance (measured, not assumed) (+15 more)

### Community 104 - "/scaffold"
Cohesion: 0.25
Nodes (7): APPLY — Generate the Complete Boilerplate, Ecosystem reference, EVALUATE — Understand the Architecture and Design, PLAN — Boilerplate + UI Shell + Project Rules, Prerequisites, /scaffold, VALIDATE — Validate Infrastructure + Design Fidelity

### Community 105 - "resolutions/validation.ts"
Cohesion: 0.15
Nodes (11): days, DeclineResolutionSchema, FinalizeResolutionInput, FinalizeResolutionSchema, ProposeResolutionInput, ProposeResolutionSchema, ReproposeResolutionInput, ReproposeResolutionSchema (+3 more)

### Community 106 - "leave-calendar/memory-store.ts"
Cohesion: 0.27
Nodes (10): CalendarHoliday, monthStart(), getCalendarDeps(), memoryCalendarStore, createPostgresCalendarStore(), CalendarDeps, CalendarStore, CALENDAR_ENTRY_LIMIT (+2 more)

### Community 107 - "session-renewal.test.ts"
Cohesion: 0.08
Nodes (33): HEARTBEAT_INTERVAL_SECONDS, HEARTBEAT_PATH, sessionPolicy, shouldRenew(), TOUCH_INTERVAL_SECONDS, WARNING_SECONDS, getSessionSecret(), globalForSession (+25 more)

### Community 108 - "api/errors.ts"
Cohesion: 0.07
Nodes (50): GET, ASSETS, dynamic, GET, dynamic, GET, dynamic, GET (+42 more)

### Community 109 - "instrumentation.ts"
Cohesion: 0.38
Nodes (3): register(), assertEnvOrExit(), register()

### Community 110 - "notifications/index.ts"
Cohesion: 0.36
Nodes (7): POST, getMarkReadDeps(), createPostgresNotificationReadStore(), markNotificationsRead(), MarkReadDeps, memoryNotificationReadStore, NotificationReadStore

### Community 111 - "Project Instructions"
Cohesion: 0.22
Nodes (8): Codebase Exploration, Completion Summary, Graphify Integration, Implementation Guidelines, Project Context, Project Instructions, Project-Specific Decisions, Testing and Validation

### Community 113 - "repository.ts"
Cohesion: 0.07
Nodes (55): Database, currentPeriod(), monthsToAccrue(), nextPeriod(), availableForRequest(), buildBalanceSummaries(), PendingRange, todayUtc() (+47 more)

### Community 115 - "profile/actions.ts"
Cohesion: 0.08
Nodes (42): cancelIdentityChangeAction(), confirmAuthenticatorAction(), mfaDeps(), removeAuthenticatorAction(), run(), sendEmailConfirmationAction(), startAuthenticatorAction(), turnOffTwoStepAction() (+34 more)

### Community 116 - "User"
Cohesion: 0.14
Nodes (14): User, byId(), change(), dbError(), event(), guard(), memoryUserAdminStore, Row (+6 more)

### Community 117 - "ref_node_path"
Cohesion: 0.06
Nodes (24): METRICS, rows, queries, scopeSource, source, files(), root, appFiles (+16 more)

### Community 118 - "scope.test.ts"
Cohesion: 0.25
Nodes (6): scopePeople(), ALLOWED_PEOPLE, ViewScope, CASES, memory(), track

### Community 119 - "ADR-LeaveTrack-E011 — HR Settings"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E011 — HR Settings, Consequences, Context, Decision

### Community 120 - "lucide-react"
Cohesion: 0.24
Nodes (9): AppError(), ForbiddenPage(), metadata, NotFound(), StatusScreen(), StatusScreenProps, Calendar(), lucide-react (+1 more)

### Community 121 - "calendar.test.ts"
Cohesion: 0.09
Nodes (22): addDays(), LIVE, memory(), NOT_LIVE, postgres(), Scenario, track, lastWeekday() (+14 more)

### Community 122 - "ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash)"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash), Consequences, Context, Decision

### Community 123 - "vitest"
Cohesion: 0.06
Nodes (44): Time-shift probe: find tests that depend on today's date (from TASK-027), B30 — PGlite lifecycle and CI memory (2026-11-26), LEAVE_TYPE_IDS, USER_IDS, mockRepository, AUDIT_LOG_LIMIT, overlaps(), @electric-sql/pglite (+36 more)

### Community 125 - "analytics/page.tsx"
Cohesion: 0.36
Nodes (6): AnalyticsPage(), DESCRIPTION, metadata, PersonPicker(), ViewLinks(), getAnalyticsDeps()

### Community 126 - "LeaveTrack UI glossary"
Cohesion: 0.17
Nodes (11): Analytics (TASK-048), Calendar (TASK-049), Identity changes and photos (TASK-045), LeaveTrack UI glossary, Profile (TASK-044), Settings names (TASK-040), Strings reviewed (TASK-062), Terms (+3 more)

### Community 127 - "balance-writers.test.ts"
Cohesion: 0.12
Nodes (16): added(), cents(), expected(), usageOf(), getSession, input, service, appFiles (+8 more)

### Community 128 - "set-task-status.mjs"
Cohesion: 0.20
Nodes (6): RFC-4180, matches, previous, STATUSES, [taskId, status, csvArg], temp

### Community 129 - "Postgres guards and backfills (learned in TASK-059)"
Cohesion: 0.25
Nodes (7): A BEFORE INSERT trigger sees the proposed row of an upsert, A rule across two tables: lock per owner, then check (TASK-060), JSON parameters and the `postgres` driver (TASK-045), Link an append-only table without an UPDATE, Never edit a migration once it may have run anywhere (TASK-040), Postgres guards and backfills (learned in TASK-059), Re-check under a lock: insert first, then lock

### Community 131 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Inspect changes, 2 — Stage deliberately, 3 — Write the commit message, 4 — Confirm, /commit, Steps, When to use

### Community 132 - "respond.test.ts"
Cohesion: 0.20
Nodes (9): Actor, Backend, HR, Ledger, notifier, postgres(), SAM, start (+1 more)

### Community 133 - "ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox"
Cohesion: 0.25
Nodes (5): ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox, Consequences, Context, Decision, Implementation note (TASK-037) — in-app nudges; email split out to TASK-058

### Community 134 - "ADR-LeaveTrack-E015 — Analytics and Balance Graphs"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E015 — Analytics and Balance Graphs, Consequences, Context, Decision

### Community 135 - "tokens.test.ts"
Cohesion: 0.18
Nodes (10): Accessible date calendar (learned in TASK-060), The month grid and list (learned in TASK-049), block(), contrast(), css, dark, light, luminance() (+2 more)

### Community 136 - "decide.test.ts"
Cohesion: 0.12
Nodes (14): ANA, audit(), balance(), BEN, CARLA, MAYA, R, requestRow() (+6 more)

### Community 137 - "zod"
Cohesion: 0.18
Nodes (9): ROLES, POLICY_MAX_MONTHS_AHEAD, SchedulePolicyInput, SchedulePolicySchema, WithdrawPolicySchema, CreateUserSchema, DeactivateUserSchema, UpdateUserSchema (+1 more)

### Community 141 - "identity-changes/memory-store.ts"
Cohesion: 0.22
Nodes (9): displayName(), byId(), changeUser(), dbError(), find(), move(), nameOf(), OPEN (+1 more)

### Community 142 - "getSession"
Cohesion: 0.13
Nodes (28): POST, POST, decideLeaveRequestAction(), markNotificationsReadAction(), cancelLeaveRequestAction(), submitLeaveRequestAction(), proposeResolutionAction(), Transition (+20 more)

### Community 143 - "LeaveTrack"
Cohesion: 0.20
Nodes (9): Day 1 hand-off notes, Environment, LeaveTrack, Local Supabase development (Docker, TASK-054), Project layout, Quick start, Scripts, Testing (+1 more)

### Community 144 - "resolutions/types.ts"
Cohesion: 0.25
Nodes (7): MockRecovery, MockResolutionEvent, OPEN_RESOLUTION_STATUSES, RESOLUTION_EVENT_ACTIONS, ResolutionGroup, ResolutionStatus, ResolutionView

### Community 145 - "audit/page.tsx"
Cohesion: 0.07
Nodes (38): AGENTS.md — LeaveTrack, Frontend standards, Git conventions, Project, Quality gates (must pass before merge), Stack, Task tracking, Where things go (+30 more)

### Community 146 - "ADR-LeaveTrack-E012 — User Administration"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E012 — User Administration, Consequences, Context, Decision

### Community 147 - "work-requests/memory-store.ts"
Cohesion: 0.32
Nodes (7): hasKeepBothException(), isLive(), memoryChargingLeave(), memoryCoveringLeave(), memoryLeaveCharges(), memoryWorkConflictFor(), workRequestViews()

### Community 149 - "leave-calendar/service.ts"
Cohesion: 0.18
Nodes (21): Decision, longDateLabel(), mondayIndex(), monthLabel(), byStatusThenName(), loadCalendar(), summarise(), parseCalendarParams() (+13 more)

### Community 150 - "nudges.test.ts"
Cohesion: 0.13
Nodes (21): ACCRUAL_DUE_BY_DAY, APPROVAL_NUDGE_AFTER_DAYS, memoryNudgeStore, nudgeClock(), NudgeDeps, NudgeResult, NudgeStore, createPostgresNudgeStore() (+13 more)

### Community 151 - "ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions"
Cohesion: 0.22
Nodes (6): ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions, Consequences, Context, Decision, Implementation note (TASK-029), RecoveryScheduleRow

### Community 152 - "local-scripts.test.ts"
Cohesion: 0.12
Nodes (13): LOCAL_HOSTS, dir, script, git(), ignored(), root, run(), SECRET_VALUES (+5 more)

### Community 153 - "buildOpenApiDocument"
Cohesion: 0.32
Nodes (8): buildOpenApiDocument(), COMPONENTS, errors(), input(), parameters(), ref(), success(), without()

### Community 154 - "expire.test.ts"
Cohesion: 0.32
Nodes (7): memoryResolutionStore, createPostgresResolutionStore(), Backend, HR, postgres(), start, track

### Community 155 - "ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar, Consequences, Context, Decision

### Community 156 - "provider.ts"
Cohesion: 0.05
Nodes (44): forgotPasswordAction(), ForgotPasswordState, CookieJar, CookieToSet, SESSION_MAX_AGE_SECONDS, AssuranceLevel, ChangePasswordResult, EmailChangeConfirmation (+36 more)

### Community 158 - "LeaveRequestView"
Cohesion: 0.29
Nodes (4): LeaveRequestView, TeamRequestView, balancesFor(), reads()

### Community 160 - "photos/memory-store.ts"
Cohesion: 0.47
Nodes (4): writeNotificationToMemory(), audit(), memoryPhotoStore, nameOf()

### Community 161 - "PhotoControl"
Cohesion: 0.60
Nodes (5): removePhotoAction(), uploadPhotoAction(), PhotoControl(), remove(), upload()

### Community 162 - "request-form.tsx"
Cohesion: 0.11
Nodes (26): leaveTypeMeta, EMPTY, localToday(), RequestForm(), RequestFormProps, shiftLocalDate(), ResolutionBanner(), AlertTitle() (+18 more)

### Community 163 - "mfa-card.test.ts"
Cohesion: 0.50
Nodes (3): react-dom, card(), factor

### Community 164 - "reset/route.ts"
Cohesion: 0.22
Nodes (9): notFound(), POST(), tokenMatches(), ADR-LeaveTrack-E002 — Monthly Accrual: Idempotency, Catch-up, and Triggering, Consequences, Context, Decision, Options considered (+1 more)

### Community 165 - "ADR-LeaveTrack-E014 — Two-Step Verification (TOTP) and Emailed Sign-in Codes"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E014 — Two-Step Verification (TOTP) and Emailed Sign-in Codes, Amendment — HR's master switch (TASK-063, 2026-12-02), Consequences, Context

### Community 166 - "notifications/memory.ts"
Cohesion: 0.32
Nodes (12): canDecide(), append(), writeConflictExceptionMemory(), writeRequestCancelledMemory(), writeRequestDecidedMemory(), writeRequestSubmittedMemory(), writeResolutionResponseMemory(), writeWorkRequestDecidedMemory() (+4 more)

### Community 167 - "ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port, Consequences, Context, Decision, Options considered

### Community 168 - "identity-changes/validation.ts"
Cohesion: 0.29
Nodes (6): DecideIdentityChangeSchema, firstName, lastName, OverrideNameSchema, reason, RequestIdentityChangeSchema

### Community 169 - "AuditFilter"
Cohesion: 0.40
Nodes (3): AuditEntryView, AuditFilter, ResolutionEventView

### Community 175 - "e2e-supabase-harness.test.ts"
Cohesion: 0.18
Nodes (10): accessTokenFromCookies(), TEST_EMAIL_DOMAIN, testEmail(), assertPortFree(), probePort(), local, @supabase/ssr, harnessDir (+2 more)

### Community 180 - "LeaveRepository"
Cohesion: 0.09
Nodes (6): LeaveRepository, HolidayView, OrgStats, PolicyCalendar, PayrollRecordView, WorkRequestView

## Knowledge Gaps
- **1104 isolated node(s):** `@commitlint/config-conventional`, `uvx`, `nexus-mcp`, `semi`, `singleQuote` (+1099 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1394 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **28 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `createTestDb`, `package.json`, `respond.test.ts`, `tokens.test.ts`, `decide.test.ts`, `getSession`, `work-requests/actions.ts`, `leave-calendar/service.ts`, `nudges.test.ts`, `local-scripts.test.ts`, `charts.test.ts`, `expire.test.ts`, `provider.ts`, `photos.test.ts`, `request-form.tsx`, `mfa-card.test.ts`, `roles.ts`, `identity-changes.test.ts`, `profile.test.ts`, `next`, `mockDb`, `AppError`, `work-requests/types.ts`, `store.test.ts`, `e2e-supabase-harness.test.ts`, `resolutions/memory-store.ts`, `contract.test.ts`, `holidays/actions.ts`, `login/page.tsx`, `lib/format.ts`, `propose.test.ts`, `leave-calendar/types.ts`, `invite-user.mjs`, `app-shell.tsx`, `data/types.ts`, `openapi.test.ts`, `analytics/types.ts`, `getSettingsDeps`, `day-kind.ts`, `leave-calendar/dates.ts`, `getSql`, `leave-request.ts`, `cn`, `settings/service.ts`, `login/actions.ts`, `approval-routing.test.ts`, `work-requests.test.ts`, `session-renewal.test.ts`, `api/errors.ts`, `instrumentation.ts`, `repository.ts`, `profile/actions.ts`, `ref_node_path`, `scope.test.ts`, `calendar.test.ts`, `balance-writers.test.ts`?**
  _High betweenness centrality (0.124) - this node is a cross-community bridge._
- **Why does `next` connect `next` to `package.json`, `decide.test.ts`, `photo/route.ts`, `getSession`, `audit/page.tsx`, `work-requests/actions.ts`, `provider.ts`, `request-form.tsx`, `reset/route.ts`, `identity-changes.test.ts`, `propose-dialog.tsx`, `roles.ts`, `profile.test.ts`, `AppError`, `contract.test.ts`, `holidays/actions.ts`, `login/page.tsx`, `lib/format.ts`, `leave-calendar/types.ts`, `app-shell.tsx`, `data/types.ts`, `PageHeader`, `getSettingsDeps`, `getSql`, `cn`, `getAuthProvider`, `login/actions.ts`, `session-renewal.test.ts`, `api/errors.ts`, `notifications/index.ts`, `profile/actions.ts`, `lucide-react`, `vitest`, `analytics/page.tsx`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **Why does `dependencies` connect `dependencies` to `package.json`?**
  _High betweenness centrality (0.023) - this node is a cross-community bridge._
- **What connects `@commitlint/config-conventional`, `uvx`, `nexus-mcp` to the rest of the system?**
  _1104 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Business Requirements Document — LeaveTrack v1.0` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._
- **Should `createTestDb` be split into smaller, more focused modules?**
  _Cohesion score 0.07175141242937853 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06060606060606061 - nodes in this community are weakly interconnected._