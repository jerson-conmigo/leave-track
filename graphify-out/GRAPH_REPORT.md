# Graph Report - leave-track  (2026-12-03)

## Corpus Check
- 675 files · ~366,297 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 6, .csv 2, .example 1)

## Summary
- 3859 nodes · 13493 edges · 176 communities (147 shown, 29 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 309 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e1758e65`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Business Requirements Document — LeaveTrack v1.0
- repositories.ts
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
- mock/store.ts
- Review Checklist
- Review Checklist
- Review Checklist
- Review Checklist
- Steps
- charts.test.ts
- Steps
- Steps
- AuthProvider
- .prettierrc.json
- pr-verifier.md
- Steps
- Steps
- nexus
- extends
- postcss.config.mjs
- propose.ts
- provider.ts
- store.test.ts
- vitest
- roles.ts
- Prove the test can fail (from TASK-010)
- resetMockDb
- users/actions.ts
- work-requests/store.ts
- local-scripts.test.ts
- work-requests.test.ts
- ADR-LeaveTrack-E013 — Identity Changes, Profile Photos and Requester Pages
- request-form.tsx
- buildOpenApiDocument
- Database
- implement-api-route.md
- implement-ui-component.md
- write-migration.md
- PageHeader
- work-requests/actions.ts
- set-password/actions.ts
- lib/format.ts
- mockDb
- data/types.ts
- resolution-card.tsx
- Button
- invite-user.mjs
- vercel.json
- Revision v1.1 — EPIC 2 (2026-11-26)
- app-shell.tsx
- e2e/helpers.ts
- profile/page.tsx
- Retro — TASK-046 MFA and one-time codes (2026-12-01)
- openapi.test.ts
- day-kind.ts
- settings/service.ts
- Steps
- analytics/types.ts
- ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR
- AppError
- users/service.ts
- analytics/page.tsx
- leave-calendar/service.ts
- schedule.ts
- work-requests/service.ts
- toAppError
- identity-changes.test.ts
- profile/actions.ts
- photos/index.ts
- openapi.ts
- /dev-tasks-planner
- leave-requests/route.ts
- contract.test.ts
- auth.spec.ts
- scope.test.ts
- notifications/types.ts
- analytics/service.ts
- /scaffold
- audit/page.tsx
- leave-calendar/memory-store.ts
- getSessionSecret
- lucide-react
- logger.ts
- User
- Project Instructions
- { carla, ben, maya, ana, jordan, priya, sam, lena, diego }
- leave-request.ts
- { Vacation, Sick }
- mfa/service.ts
- profile/index.ts
- holidays/route.test.ts
- dev-accounts.ts
- ADR-LeaveTrack-E011 — HR Settings
- env.ts
- support.ts
- ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash)
- ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions
- Retro — TASK-048 Analytics and balance graphs (2026-12-02)
- list-filters.ts
- LeaveTrack UI glossary
- ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts
- login-redirect.test.ts
- Postgres guards and backfills (learned in TASK-059)
- resolutions/page.tsx
- Steps
- notifications/memory.ts
- atomically
- nudges.test.ts
- tokens.test.ts
- balance-writers.test.ts
- photos.test.ts
- ref_node_child_process
- getSql
- ADR-LeaveTrack-E002 — Monthly Accrual: Idempotency, Catch-up, and Triggering
- Retro — TASK-050 Search, filtering and keyset pagination (Done 2026-12-03)
- ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar
- ADR-LeaveTrack-E012 — User Administration
- identity-changes/memory-store.ts
- Retro — TASK-063 HR switch for two-step verification (2026-12-02)
- cn
- isDeployedEnv
- postgres-repository.ts
- ref_node_path
- settings/index.ts
- AGENTS.md — LeaveTrack
- Page
- zod
- instrumentation.ts
- policies/route.test.ts
- ADR-LeaveTrack-E004 — Real Authentication: Supabase Auth with signed sessions
- (app)/layout.tsx
- leave-calendar/types.ts
- ADR-LeaveTrack-E014 — Two-Step Verification (TOTP) and Emailed Sign-in Codes
- users/memory-store.ts
- work-requests/memory-store.ts
- ADR-LeaveTrack-E015 — Analytics and Balance Graphs
- ADR-LeaveTrack-E017 — Filtering and Keyset Pagination
- ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port
- settings/route.test.ts
- no-name-logic.test.ts
- time.ts
- leaveTypeLabel
- IdentityChanges
- PolicyView
- next.config.ts

## God Nodes (most connected - your core abstractions)
1. `AppError` - 179 edges
2. `cn()` - 137 edges
3. `vitest` - 137 edges
4. `next` - 123 edges
5. `getSession` - 111 edges
6. `Button()` - 108 edges
7. `ok()` - 86 edges
8. `createTestDb()` - 77 edges
9. `lucide-react` - 76 edges
10. `resetMockDb()` - 72 edges

## Surprising Connections (you probably didn't know these)
- `Decision` --references--> `POST()`  [INFERRED]
  docs/arch-docs/ADR-LeaveTrack-E002-Accrual-Idempotency.md → app/api/test/reset/route.ts
- `Backlog (existing behaviour, not fixed in TASK-050)` --references--> `Badge()`  [INFERRED]
  knowledge/retros/2026-12-03-task-050-filtering.md → components/ui/badge.tsx
- `Measure layout only after it settles (from TASK-055)` --references--> `FormControl()`  [INFERRED]
  knowledge/patterns/implement-and-test.md → components/ui/form.tsx
- `Testing against a real stack` --references--> `isTestEmail()`  [INFERRED]
  knowledge/patterns/supabase-mfa-assurance.md → e2e-supabase/identities.ts
- `Testing` --references--> `seriousA11yViolations()`  [INFERRED]
  knowledge/rules/coding-standards.md → e2e/helpers.ts

## Import Cycles
- None detected.

## Communities (176 total, 29 thin omitted)

### Community 0 - "Business Requirements Document — LeaveTrack v1.0"
Cohesion: 0.09
Nodes (21): Additional Functional Requirements, Additional Risks, Additional Stakeholder Concerns, Additional Success Criteria, Assumptions, Business Context, Business Requirements Document — LeaveTrack v1.0, Constraints (+13 more)

### Community 1 - "repositories.ts"
Cohesion: 0.04
Nodes (59): Database, availableForRequest(), buildBalanceSummaries(), PendingRange, utcDay(), utcMonthBounds(), withinUtcDays(), active() (+51 more)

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
Cohesion: 0.21
Nodes (16): Ctx, DELETE, GET, NO_STORE, PUT, requireSession(), removePhotoAction(), run() (+8 more)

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

### Community 19 - "mock/store.ts"
Cohesion: 0.04
Nodes (67): applyRecoveries(), leaveBalances, appendLedger(), createMockDb(), globalForMock, ledgerError(), openingLedger(), writeResolutionProposed() (+59 more)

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
Cohesion: 0.15
Nodes (27): BalanceChart(), Row, shapedDot(), ChartLegend(), AXIS_TICK, ChartFrame(), GRID_STROKE, TooltipCard() (+19 more)

### Community 26 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Orient with your knowledge graph (if one exists), 2 — Load context in priority order, 3 — Output this summary, nothing else, 4 — Stop, Arguments, /evaluate, Steps

### Community 27 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Blast radius check, 2 — Write the implementation blueprint, 3 — State constraints, 4 — Stop and wait, /plan, Prerequisite, Steps

### Community 28 - "AuthProvider"
Cohesion: 0.10
Nodes (11): Decision, An HR switch must not depend on per-request reads, Emailed codes, Enforce aal2 where the session is READ, not where it is minted, GoTrue refuses account changes at aal1 once a factor is verified, Removing several factors: the one this session used goes LAST, Supabase MFA: assurance levels and the app session (learned in TASK-046), Testing against a real stack (+3 more)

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

### Community 36 - "propose.ts"
Cohesion: 0.21
Nodes (21): POST, POST, POST, proposeResolutionAction(), resolutionTransitionAction(), Transition, Session, runResolutionExpiry() (+13 more)

### Community 37 - "provider.ts"
Cohesion: 0.09
Nodes (26): LEGACY_SESSION_COOKIES, SESSION_COOKIE, sessionCookieOptions(), ChangePasswordResult, EmailChangeConfirmation, EmailLinkType, MfaResult, mockAuthProvider (+18 more)

### Community 38 - "store.test.ts"
Cohesion: 0.23
Nodes (10): createMemoryRateLimitStore(), globalForRateLimit, memoryRateLimitStore, createPostgresRateLimitStore(), BUCKET_SECONDS, bucketStart(), RateLimitStore, RETAIN_SECONDS (+2 more)

### Community 39 - "vitest"
Cohesion: 0.03
Nodes (82): Time-shift probe: find tests that depend on today's date (from TASK-027), B30 — PGlite lifecycle and CI memory (2026-11-26), Test maintenance — weekday-dependent leave dates (2026-12-03), accrualRuns, auditLog, BALANCE_ROWS, baseline(), holidays (+74 more)

### Community 40 - "roles.ts"
Cohesion: 0.07
Nodes (37): API route handlers, Coding Standards — LeaveTrack, Dependencies, Hard-won rules (from Day 0 VALIDATE), Next.js 16, Testing, TypeScript, UI (+29 more)

### Community 41 - "Prove the test can fail (from TASK-010)"
Cohesion: 0.07
Nodes (27): "Authorize before any database access" — prove it with a repository spy (from TASK-015), Browser e2e recipe (from TASK-016), Changing tooling versions: diff the resolved config, measure before thresholding (from TASK-021), Check auth changes with a REAL sign-in, and suspect a stale `next dev` (found in TASK-043), Cross-cutting invariants: matrix + writer registry (from TASK-018), Defense in depth for "exactly once" writes (from TASK-014), e2e: switching users must unload the old pages first (found in TASK-061), Example — TASK-014 (approve/reject) (+19 more)

### Community 42 - "resetMockDb"
Cohesion: 0.04
Nodes (99): daysBefore(), todayUtc(), resetMockDb(), DayCountRule, LeaveRequest, LeaveTypeName, toRequestView(), BY_CONSTRAINT (+91 more)

### Community 43 - "users/actions.ts"
Cohesion: 0.23
Nodes (14): createUserAction(), deactivateUserAction(), overrideNameAction(), reactivateUserAction(), run(), updateUserAction(), metadata, UsersPage() (+6 more)

### Community 44 - "work-requests/store.ts"
Cohesion: 0.11
Nodes (11): HolidayKind, CancelOutcome, ChargingLeave, DecideOutcome, NewConflictException, NewWorkRequest, ProcessOutcome, WorkRequestStore (+3 more)

### Community 45 - "local-scripts.test.ts"
Cohesion: 0.10
Nodes (33): listAllAuthUsers(), LOCAL_DEV_PASSWORD, main(), planSeed(), pushArgs(), assertLocal(), exitWith(), isLocalUrl() (+25 more)

### Community 46 - "work-requests.test.ts"
Cohesion: 0.06
Nodes (74): Backend standards, createPostgresRepository(), listWorkRequests(), Holiday, toNumber(), memoryHolidayStore, createPostgresHolidayStore(), Row (+66 more)

### Community 48 - "ADR-LeaveTrack-E013 — Identity Changes, Profile Photos and Requester Pages"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E013 — Identity Changes, Profile Photos and Requester Pages, Consequences, Context, Decision

### Community 50 - "request-form.tsx"
Cohesion: 0.13
Nodes (23): leaveTypeMeta, EMPTY, localToday(), RequestForm(), RequestFormProps, shiftLocalDate(), ResolutionBanner(), AlertTitle() (+15 more)

### Community 52 - "buildOpenApiDocument"
Cohesion: 0.32
Nodes (8): buildOpenApiDocument(), COMPONENTS, errors(), input(), parameters(), ref(), success(), without()

### Community 53 - "Database"
Cohesion: 0.06
Nodes (31): Accrual job (TASK-017), API documentation (TASK-057), Approvals (TASK-026), Balance history (TASK-029), Database, Day 1 hand-off notes, Environment, Holiday / rest day work (TASK-038 Phase B) (+23 more)

### Community 57 - "PageHeader"
Cohesion: 0.16
Nodes (23): BalancePage(), metadata, DashboardPage(), HolidaysPage(), metadata, metadata, NotificationsPage(), metadata (+15 more)

### Community 58 - "work-requests/actions.ts"
Cohesion: 0.13
Nodes (27): POST, POST, POST, POST, POST, cancelWorkRequestAction(), decideWorkRequestAction(), processPayrollAction() (+19 more)

### Community 59 - "set-password/actions.ts"
Cohesion: 0.14
Nodes (27): checkAuthenticatorCode(), SetPasswordState, NO_PROVIDER_SESSION, digest(), isSignInThrottled(), MAX_FAILURES_PER_EMAIL, MAX_FAILURES_PER_IP, recordSignInFailure() (+19 more)

### Community 60 - "lib/format.ts"
Cohesion: 0.09
Nodes (68): Security rules, ApprovalQueue(), ApprovalQueueProps, BalanceHint(), ActionBadge(), AuditTable(), ACTION_LABEL, actor() (+60 more)

### Community 62 - "mockDb"
Cohesion: 0.05
Nodes (67): getAccrualDeps(), memoryAccrualStore, currentPeriod(), monthsToAccrue(), nextPeriod(), createPostgresAccrualStore(), AccrualDeps, MAX_CATCH_UP_MONTHS (+59 more)

### Community 63 - "data/types.ts"
Cohesion: 0.06
Nodes (33): AccrualResult, AccrualRun, AuditAction, AuditEntryView, AuditEvent, AuditFilter, AuditHistoryFilter, AuditLogEntry (+25 more)

### Community 64 - "resolution-card.tsx"
Cohesion: 0.13
Nodes (43): confirmAuthenticatorAction(), removeAuthenticatorAction(), turnOffTwoStepAction(), CancelRequestButton(), MfaSettings(), RemoveButton(), TurnOffButton(), AcceptButton() (+35 more)

### Community 66 - "Button"
Cohesion: 0.09
Nodes (88): requestIdentityChangeAction(), workRequestHistoryAction(), forgotPasswordAction(), LoginState, DecisionDialog(), confirm(), handleOpenChange(), DecisionDialogProps (+80 more)

### Community 67 - "invite-user.mjs"
Cohesion: 0.15
Nodes (13): postgres, @supabase/supabase-js, Email, inviteUser(), main(), MESSAGES, hostOf(), Email (+5 more)

### Community 69 - "Revision v1.1 — EPIC 2 (2026-11-26)"
Cohesion: 0.12
Nodes (16): API additions (planned), API Design (selected), Architecture Document — LeaveTrack v1.0, Considered and not adopted, Data Model, Data model additions (planned), Deployment changes, Deployment Topology (+8 more)

### Community 70 - "app-shell.tsx"
Cohesion: 0.05
Nodes (48): metadata, RootLayout(), viewport, AppShellProps, MobileNav(), activeHref(), NAV_ITEMS, NavItem (+40 more)

### Community 71 - "e2e/helpers.ts"
Cohesion: 0.07
Nodes (58): approvedLeave(), weekday(), OPERATIONS, FOUR, leaveOn(), weekday(), Who, create() (+50 more)

### Community 72 - "profile/page.tsx"
Cohesion: 0.24
Nodes (19): metadata, StatCard(), Loading(), EMAIL_NOTICE, metadata, ProfilePage(), BalanceCard(), BalanceCardProps (+11 more)

### Community 75 - "openapi.test.ts"
Cohesion: 0.10
Nodes (21): AccrualResultSchema, BalanceSummarySchema, ErrorCodeSchema, LeaveRequestViewSchema, ResolutionViewSchema, TeamRequestViewSchema, SessionTiming, REQUEST_STATUSES (+13 more)

### Community 76 - "day-kind.ts"
Cohesion: 0.16
Nodes (20): DateRangeField(), businessDates(), businessDays(), isWeekend(), utc(), ChargeableLeave, HolidayHistory, leaveChargedDates() (+12 more)

### Community 77 - "settings/service.ts"
Cohesion: 0.19
Nodes (14): formatSettingValue(), requireHr(), SETTING_CHANGES_LIMIT, SettingsDeps, updateSetting(), SettingsStore, SETTING_DEFINITIONS, SETTING_KEYS (+6 more)

### Community 79 - "Steps"
Cohesion: 0.22
Nodes (8): 0 — Run code review first, 1 — Gather context, 2 — Draft the PR, 3 — Push and open the PR, 4 — Output, /create-pr, Steps, When to use

### Community 80 - "analytics/types.ts"
Cohesion: 0.16
Nodes (11): memoryAnalyticsStore, year(), AnalyticsStore, ANALYTICS_SCOPES, AnalyticsLeaveType, AnalyticsMember, AnalyticsRaw, AnalyticsScope (+3 more)

### Community 81 - "ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR, Consequences, Context, Decision, Implementation note (TASK-026)

### Community 82 - "AppError"
Cohesion: 0.09
Nodes (59): GET, POST, GET, POST, POST, GET, GET, handler() (+51 more)

### Community 83 - "users/service.ts"
Cohesion: 0.18
Nodes (17): Actor, createUser(), deactivateUser(), invalid(), keepAnHrAdmin(), listUsersForAdmin(), reactivateUser(), requireHr() (+9 more)

### Community 84 - "analytics/page.tsx"
Cohesion: 0.23
Nodes (10): AnalyticsPage(), DESCRIPTION, metadata, ChartTable(), PersonPicker(), ViewLinks(), MONTH_NAMES, monthShort() (+2 more)

### Community 85 - "leave-calendar/service.ts"
Cohesion: 0.14
Nodes (27): addMonths(), daysInMonth(), isoOf(), longDateLabel(), mondayIndex(), MONTH_NAMES, monthDates(), monthEnd() (+19 more)

### Community 88 - "schedule.ts"
Cohesion: 0.18
Nodes (18): expired, fail(), Failure, policyHistoryAction(), schedulePolicyAction(), withdrawPolicyAction(), confirm(), withdraw() (+10 more)

### Community 89 - "work-requests/service.ts"
Cohesion: 0.12
Nodes (19): classifyWorkDate(), HOLIDAY, WORK_CLASSIFICATIONS, WorkClassification, WorkRequestDeps, CONFLICT_DISPOSITIONS, ConflictDisposition, ConflictOrigin (+11 more)

### Community 90 - "toAppError"
Cohesion: 0.10
Nodes (29): decideLeaveRequestAction(), addHolidayAction(), removeHolidayAction(), run(), startAuthenticatorAction(), cancelLeaveRequestAction(), submitLeaveRequestAction(), confirm() (+21 more)

### Community 92 - "identity-changes.test.ts"
Cohesion: 0.06
Nodes (45): ConfirmQuery, GET, ACTION, getIdentityChangeStore(), createPostgresIdentityChangeStore(), lockRequest(), Row, toRequest() (+37 more)

### Community 93 - "profile/actions.ts"
Cohesion: 0.10
Nodes (48): changePasswordAction(), mfaDeps(), sendEmailConfirmationAction(), setPasswordAction(), dynamic, metadata, SetPasswordPage(), dynamic (+40 more)

### Community 94 - "photos/index.ts"
Cohesion: 0.13
Nodes (18): writeNotificationTo(), audit(), memoryPhotoStore, nameOf(), asActor(), notifyIfOther(), Actor, PhotoDeps (+10 more)

### Community 95 - "openapi.ts"
Cohesion: 0.06
Nodes (52): ComponentName, COOKIE, JsonSchema, STATUS_TEXT, adminUser, AuditEventSchema, AuditRequestRecordSchema, DecideWarningSchema (+44 more)

### Community 96 - "/dev-tasks-planner"
Cohesion: 0.12
Nodes (16): APPLY — Generate the CSV(s) programmatically, Arguments, /dev-tasks-planner, EVALUATE — Read the source material and the real repo state, Every `Blocked` row cites the exact reason and states the fallback, Every `Done` row states its own Day-1 forward path, Every task cites the project's own established patterns by name, not generic prose, File structure and exact schema (+8 more)

### Community 97 - "leave-requests/route.ts"
Cohesion: 0.12
Nodes (26): GET, NO_STORE, compact(), listMine(), listQueue(), Paging, parseListPaging(), read() (+18 more)

### Community 98 - "contract.test.ts"
Cohesion: 0.09
Nodes (22): CancelLeaveRequestResultSchema, DecideLeaveRequestResultSchema, EmployeeAuditHistorySchema, ErrorEnvelopeSchema, HealthSchema, MarkReadResultSchema, MyLeaveContextSchema, ProposeResolutionResultSchema (+14 more)

### Community 99 - "auth.spec.ts"
Cohesion: 0.07
Nodes (40): RFC-6238, acceptInvite(), admin, anon, completeTwoStep(), DEV_NOTICE_TEXT, env, noSession (+32 more)

### Community 100 - "scope.test.ts"
Cohesion: 0.22
Nodes (9): DATE_RE, ParamsSchema, scopePeople(), SCOPES_FOR_ROLE, VIEW_SCOPES, ViewScope, CASES, memory() (+1 more)

### Community 102 - "notifications/types.ts"
Cohesion: 0.09
Nodes (21): AccrualMissedPayload, IdentityChangeAppliedPayload, IdentityChangeDecidedPayload, IdentityChangeRequestedPayload, MfaChangedPayload, NOTIFICATION_TYPES, NotificationBase, NotificationType (+13 more)

### Community 103 - "analytics/service.ts"
Cohesion: 0.10
Nodes (24): ADR-LeaveTrack-E016 — Leave Calendar, Charged Dates and Philippine Time, Consequences, Context, Performance (measured, not assumed), Backlog, Retro — TASK-049 Leave calendar (2026-12-02), AnalyticsDeps, balanceSummary() (+16 more)

### Community 104 - "/scaffold"
Cohesion: 0.25
Nodes (7): APPLY — Generate the Complete Boilerplate, Ecosystem reference, EVALUATE — Understand the Architecture and Design, PLAN — Boilerplate + UI Shell + Project Rules, Prerequisites, /scaffold, VALIDATE — Validate Infrastructure + Design Fidelity

### Community 105 - "audit/page.tsx"
Cohesion: 0.12
Nodes (36): ApprovalsPage(), metadata, AuditPage(), metadata, metadata, MyRequestsPage(), ApprovalFilters(), AUDIT_DATE_NOTE (+28 more)

### Community 106 - "leave-calendar/memory-store.ts"
Cohesion: 0.28
Nodes (10): CalendarHoliday, MONTH_RE, monthStart(), memoryCalendarStore, createPostgresCalendarStore(), CalendarStore, CALENDAR_ENTRY_LIMIT, CalendarEntry (+2 more)

### Community 107 - "getSessionSecret"
Cohesion: 0.12
Nodes (17): getSessionSecret(), globalForSession, isClaims(), MAX_TOKEN_LENGTH, renewClaims(), SessionClaims, sign(), VerifyResult (+9 more)

### Community 108 - "lucide-react"
Cohesion: 0.18
Nodes (14): AppError(), ForbiddenPage(), metadata, NotFound(), HIGHLIGHTS, LoginPage(), metadata, NOTICES (+6 more)

### Community 109 - "logger.ts"
Cohesion: 0.06
Nodes (27): Logging, CookieJar, CookieToSet, SESSION_MAX_AGE_SECONDS, AssuranceLevel, noCookies, supabaseAccount, warn() (+19 more)

### Community 110 - "User"
Cohesion: 0.18
Nodes (7): User, Row, Tx, NewUser, UserAdminAction, UserAdminEvent, UserAdminView

### Community 111 - "Project Instructions"
Cohesion: 0.22
Nodes (8): Codebase Exploration, Completion Summary, Graphify Integration, Implementation Guidelines, Project Context, Project Instructions, Project-Specific Decisions, Testing and Validation

### Community 113 - "leave-request.ts"
Cohesion: 0.29
Nodes (8): DecisionInput, DecisionSchema, LeaveRequestSchema, maxLengthMessage(), RejectReasonSchema, spanDays(), WORK_CONFLICT_MESSAGE, valid

### Community 115 - "mfa/service.ts"
Cohesion: 0.08
Nodes (35): dynamic, metadata, MfaStepPage(), RESTART, RecoveryGuidance(), requiresTotp(), totpSatisfied(), ProviderState (+27 more)

### Community 116 - "profile/index.ts"
Cohesion: 0.44
Nodes (4): getProfileStore(), memoryProfileStore, createPostgresProfileStore(), ProfileStore

### Community 117 - "holidays/route.test.ts"
Cohesion: 0.29
Nodes (5): addHoliday, getSession, HR, listHolidays, removeHoliday

### Community 118 - "dev-accounts.ts"
Cohesion: 0.25
Nodes (9): DEV_LOGIN_HOSTS, DevAccount, devLoginAccountsEnabled(), isDevLoginHost(), LOCAL_DEV_PASSWORD, RawEnv, ROLE_ORDER, ON (+1 more)

### Community 119 - "ADR-LeaveTrack-E011 — HR Settings"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E011 — HR Settings, Consequences, Context, Decision

### Community 120 - "env.ts"
Cohesion: 0.09
Nodes (23): dynamic, GET, notFound(), POST(), tokenMatches(), ForgotPasswordState, DEPLOYED_APP_ENVS, DEPLOYED_VERCEL_ENVS (+15 more)

### Community 121 - "support.ts"
Cohesion: 0.09
Nodes (25): addDays(), LIVE, memory(), NOT_LIVE, postgres(), Scenario, track, lastWeekday() (+17 more)

### Community 122 - "ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash)"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash), Consequences, Context, Decision

### Community 123 - "ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions"
Cohesion: 0.25
Nodes (5): ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions, Consequences, Context, Decision, Implementation note (TASK-029)

### Community 125 - "list-filters.ts"
Cohesion: 0.20
Nodes (17): AUDIT_ACTIONS, screenPageSize(), action, compact(), cursor, date, first(), inverted() (+9 more)

### Community 126 - "LeaveTrack UI glossary"
Cohesion: 0.15
Nodes (12): Analytics (TASK-048), Calendar (TASK-049), Filtering and paging (TASK-050), Identity changes and photos (TASK-045), LeaveTrack UI glossary, Profile (TASK-044), Settings names (TASK-040), Strings reviewed (TASK-062) (+4 more)

### Community 127 - "ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts, Consequences, Context, Decision

### Community 129 - "Postgres guards and backfills (learned in TASK-059)"
Cohesion: 0.22
Nodes (8): A BEFORE INSERT trigger sees the proposed row of an upsert, A rule across two tables: lock per owner, then check (TASK-060), JSON parameters and the `postgres` driver (TASK-045), Keyset pagination (TASK-050), Link an append-only table without an UPDATE, Never edit a migration once it may have run anywhere (TASK-040), Postgres guards and backfills (learned in TASK-059), Re-check under a lock: insert first, then lock

### Community 130 - "resolutions/page.tsx"
Cohesion: 0.33
Nodes (8): declinedItems(), metadata, ResolutionsPage(), DeclinedItem, parseResolutionTab(), RESOLUTION_TABS, ResolutionTab, ResolutionTabs()

### Community 131 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Inspect changes, 2 — Stage deliberately, 3 — Write the commit message, 4 — Confirm, /commit, Steps, When to use

### Community 132 - "notifications/memory.ts"
Cohesion: 0.20
Nodes (18): Approver, approverLabel(), canDecide(), hasApprover(), Person, append(), writeConflictExceptionMemory(), writeNotificationToMemory() (+10 more)

### Community 133 - "atomically"
Cohesion: 0.20
Nodes (7): ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox, Consequences, Context, Decision, Implementation note (TASK-030), Implementation note (TASK-037) — in-app nudges; email split out to TASK-058, atomically()

### Community 134 - "nudges.test.ts"
Cohesion: 0.13
Nodes (20): ACCRUAL_DUE_BY_DAY, APPROVAL_NUDGE_AFTER_DAYS, memoryNudgeStore, nudgeClock(), NudgeResult, NudgeStore, createPostgresNudgeStore(), RESOLUTION_NUDGE_WITHIN_HOURS (+12 more)

### Community 135 - "tokens.test.ts"
Cohesion: 0.18
Nodes (10): Accessible date calendar (learned in TASK-060), The month grid and list (learned in TASK-049), block(), contrast(), css, dark, light, luminance() (+2 more)

### Community 136 - "balance-writers.test.ts"
Cohesion: 0.13
Nodes (15): added(), cents(), expected(), usageOf(), getSession, input, service, appFiles (+7 more)

### Community 137 - "photos.test.ts"
Cohesion: 0.16
Nodes (13): createPostgresPhotoStore(), ANA, Backend, EXE, GIF, HR, JPEG, memory() (+5 more)

### Community 141 - "ref_node_child_process"
Cohesion: 0.13
Nodes (9): assertPortFree(), probePort(), local, git(), ignored(), root, dir, root (+1 more)

### Community 142 - "getSql"
Cohesion: 0.16
Nodes (18): POST, markNotificationsReadAction(), getAnalyticsDeps(), createPostgresAnalyticsStore(), Driver, getSql(), globalForDb, wrap() (+10 more)

### Community 143 - "ADR-LeaveTrack-E002 — Monthly Accrual: Idempotency, Catch-up, and Triggering"
Cohesion: 0.29
Nodes (6): ADR-LeaveTrack-E002 — Monthly Accrual: Idempotency, Catch-up, and Triggering, Consequences, Context, Decision, Options considered, Policy changes vs catch-up

### Community 144 - "Retro — TASK-050 Search, filtering and keyset pagination (Done 2026-12-03)"
Cohesion: 0.22
Nodes (7): Backlog (existing behaviour, not fixed in TASK-050), Backlog from validation, Follow-ups, Found by validation, Known limitation: signed-in pages need JavaScript, Retro — TASK-050 Search, filtering and keyset pagination (Done 2026-12-03), Test-run note: a "4.9 minute" timeout was the Mac sleeping

### Community 145 - "ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar, Consequences, Context, Decision

### Community 146 - "ADR-LeaveTrack-E012 — User Administration"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E012 — User Administration, Consequences, Context, Decision

### Community 147 - "identity-changes/memory-store.ts"
Cohesion: 0.18
Nodes (11): displayName(), byId(), changeUser(), dbError(), find(), memoryIdentityChangeStore, move(), nameOf() (+3 more)

### Community 149 - "cn"
Cohesion: 0.09
Nodes (40): setThemeAction(), NotificationBell(), UserAvatar(), THEME_LABEL, UserMenu(), UserMenuProps, Avatar(), AvatarBadge() (+32 more)

### Community 150 - "isDeployedEnv"
Cohesion: 0.19
Nodes (10): ASSETS, dynamic, GET, dynamic, GET, dynamic, GET, fail() (+2 more)

### Community 151 - "postgres-repository.ts"
Cohesion: 0.06
Nodes (46): applyRecoveries(), AuditRow, auditViewOf(), QueueBalanceRow, QueuePendingRow, RequestRow, requestViewOf(), resolutionEventOf() (+38 more)

### Community 152 - "ref_node_path"
Cohesion: 0.06
Nodes (22): RFC-4180, METRICS, rows, matches, previous, STATUSES, [taskId, status, csvArg], temp (+14 more)

### Community 153 - "settings/index.ts"
Cohesion: 0.26
Nodes (11): updateSettingAction(), metadata, SettingsPage(), labelOf(), SettingHistory(), save(), SettingsForm(), getSettingsDeps() (+3 more)

### Community 154 - "AGENTS.md — LeaveTrack"
Cohesion: 0.22
Nodes (8): AGENTS.md — LeaveTrack, Frontend standards, Git conventions, Project, Quality gates (must pass before merge), Stack, Task tracking, Where things go

### Community 155 - "Page"
Cohesion: 0.29
Nodes (7): AuditEventFilter, MyRequestFilter, QueueFilter, ResolutionEventFilter, Page, PageRequest, lists()

### Community 156 - "zod"
Cohesion: 0.12
Nodes (14): HOLIDAY_KINDS, AddHolidaySchema, RemoveHolidaySchema, days, DeclineResolutionSchema, FinalizeResolutionInput, FinalizeResolutionSchema, ProposeResolutionInput (+6 more)

### Community 157 - "instrumentation.ts"
Cohesion: 0.38
Nodes (3): register(), assertEnvOrExit(), register()

### Community 158 - "policies/route.test.ts"
Cohesion: 0.29
Nodes (5): ctx, getSession, HR, schedulePolicy, withdrawPolicy

### Community 159 - "ADR-LeaveTrack-E004 — Real Authentication: Supabase Auth with signed sessions"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E004 — Real Authentication: Supabase Auth with signed sessions, Consequences, Context, Decision, Options considered

### Community 160 - "(app)/layout.tsx"
Cohesion: 0.70
Nodes (4): AuthenticatedLayout(), AppShell(), getSessionTiming(), getPhotoStore()

### Community 161 - "leave-calendar/types.ts"
Cohesion: 0.15
Nodes (26): CalendarPage(), DESCRIPTION, metadata, CalendarNav(), DayDetail(), dayNote(), LeaveEntry(), DayCell() (+18 more)

### Community 162 - "ADR-LeaveTrack-E014 — Two-Step Verification (TOTP) and Emailed Sign-in Codes"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E014 — Two-Step Verification (TOTP) and Emailed Sign-in Codes, Amendment — HR's master switch (TASK-063, 2026-12-02), Consequences, Context

### Community 163 - "users/memory-store.ts"
Cohesion: 0.52
Nodes (6): byId(), change(), dbError(), event(), guard(), memoryUserAdminStore

### Community 164 - "work-requests/memory-store.ts"
Cohesion: 0.28
Nodes (8): hasKeepBothException(), isLive(), memoryChargingLeave(), memoryCoveringLeave(), memoryLeaveCharges(), memoryWorkConflictFor(), workRequestViews(), WorkRequestEvent

### Community 165 - "ADR-LeaveTrack-E015 — Analytics and Balance Graphs"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E015 — Analytics and Balance Graphs, Consequences, Context, Decision

### Community 166 - "ADR-LeaveTrack-E017 — Filtering and Keyset Pagination"
Cohesion: 0.25
Nodes (7): ADR-LeaveTrack-E017 — Filtering and Keyset Pagination, Context, Decision, Indexes (approved after measurement), Limitations, Real-driver precision check, What paging does and does not guarantee

### Community 167 - "ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port, Consequences, Context, Decision, Options considered

### Community 168 - "settings/route.test.ts"
Cohesion: 0.40
Nodes (3): ctx, getSession, svc

### Community 169 - "no-name-logic.test.ts"
Cohesion: 0.22
Nodes (8): appFiles, code(), files(), rel(), root, files(), root, UNSAFE_COMPARE

### Community 170 - "time.ts"
Cohesion: 0.32
Nodes (12): Decision, APP_TIME_ZONE, APP_TIME_ZONE_LABEL, formatPhtDate(), formatPhtDateTime(), instantMs(), phtDateFmt, phtDateOf() (+4 more)

### Community 173 - "IdentityChanges"
Cohesion: 0.29
Nodes (7): cancelIdentityChangeAction(), decideIdentityChangeAction(), describeIdentityChange(), IdentityChanges(), IdentityQueue(), approve(), submit()

### Community 187 - "next.config.ts"
Cohesion: 0.50
Nodes (3): csp, nextConfig, securityHeaders

## Knowledge Gaps
- **1142 isolated node(s):** `@commitlint/config-conventional`, `uvx`, `nexus-mcp`, `semi`, `singleQuote` (+1137 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1445 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **29 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `login-redirect.test.ts`, `repositories.ts`, `package.json`, `nudges.test.ts`, `tokens.test.ts`, `balance-writers.test.ts`, `photos.test.ts`, `ref_node_child_process`, `mock/store.ts`, `isDeployedEnv`, `ref_node_path`, `charts.test.ts`, `instrumentation.ts`, `policies/route.test.ts`, `leave-calendar/types.ts`, `provider.ts`, `store.test.ts`, `roles.ts`, `no-name-logic.test.ts`, `resetMockDb`, `leaveTypeLabel`, `settings/route.test.ts`, `local-scripts.test.ts`, `work-requests.test.ts`, `time.ts`, `work-requests/actions.ts`, `set-password/actions.ts`, `lib/format.ts`, `mockDb`, `data/types.ts`, `resolution-card.tsx`, `invite-user.mjs`, `app-shell.tsx`, `openapi.test.ts`, `day-kind.ts`, `settings/service.ts`, `AppError`, `users/service.ts`, `leave-calendar/service.ts`, `work-requests/service.ts`, `toAppError`, `identity-changes.test.ts`, `leave-requests/route.ts`, `contract.test.ts`, `auth.spec.ts`, `scope.test.ts`, `analytics/service.ts`, `audit/page.tsx`, `getSessionSecret`, `logger.ts`, `leave-request.ts`, `mfa/service.ts`, `holidays/route.test.ts`, `dev-accounts.ts`, `env.ts`, `support.ts`, `list-filters.ts`?**
  _High betweenness centrality (0.113) - this node is a cross-community bridge._
- **Why does `next` connect `AppError` to `resolutions/page.tsx`, `package.json`, `photo/route.ts`, `getSql`, `cn`, `isDeployedEnv`, `settings/index.ts`, `policies/route.test.ts`, `(app)/layout.tsx`, `leave-calendar/types.ts`, `propose.ts`, `provider.ts`, `vitest`, `roles.ts`, `settings/route.test.ts`, `users/actions.ts`, `app/page.tsx`, `request-form.tsx`, `PageHeader`, `work-requests/actions.ts`, `set-password/actions.ts`, `lib/format.ts`, `next.config.ts`, `Button`, `app-shell.tsx`, `profile/page.tsx`, `analytics/page.tsx`, `schedule.ts`, `toAppError`, `identity-changes.test.ts`, `profile/actions.ts`, `leave-requests/route.ts`, `contract.test.ts`, `audit/page.tsx`, `getSessionSecret`, `lucide-react`, `logger.ts`, `mfa/service.ts`, `holidays/route.test.ts`, `env.ts`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._
- **Why does `AppError` connect `AppError` to `photo/route.ts`, `getSql`, `policies/route.test.ts`, `propose.ts`, `vitest`, `settings/route.test.ts`, `resetMockDb`, `work-requests.test.ts`, `PageHeader`, `work-requests/actions.ts`, `set-password/actions.ts`, `mockDb`, `Button`, `settings/service.ts`, `users/service.ts`, `schedule.ts`, `work-requests/service.ts`, `toAppError`, `identity-changes.test.ts`, `profile/actions.ts`, `photos/index.ts`, `leave-requests/route.ts`, `logger.ts`, `mfa/service.ts`, `holidays/route.test.ts`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._
- **What connects `@commitlint/config-conventional`, `uvx`, `nexus-mcp` to the rest of the system?**
  _1142 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Business Requirements Document — LeaveTrack v1.0` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._
- **Should `repositories.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.04063084736701417 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06060606060606061 - nodes in this community are weakly interconnected._