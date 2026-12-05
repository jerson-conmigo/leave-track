# Graph Report - leave-track  (2026-12-05)

## Corpus Check
- 697 files · ~377,666 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 6, .csv 2, .example 1)

## Summary
- 3983 nodes · 13805 edges · 181 communities (148 shown, 33 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 331 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `ecc5856f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Business Requirements Document — LeaveTrack v1.0
- instrumentation.ts
- ADR-LeaveTrack-E001 — Auth & Session Strategy
- Product Requirements Document — LeaveTrack v1.0
- package.json
- Architecture Document — LeaveTrack v1.0
- compilerOptions
- devDependencies
- dependencies
- scripts
- components.json
- User
- Step 3: Review
- /epav
- Steps
- Review Checklist
- Review Checklist
- Review Checklist
- Review Checklist
- session.ts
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
- resolutions/validation.ts
- repository.ts
- leave-calendar/service.ts
- next
- getSql
- Prove the test can fail (from TASK-010)
- notifications.test.ts
- users/actions.ts
- lib/format.ts
- local-only.mjs
- date-range-field.tsx
- env.ts
- openapi.test.ts
- profile/page.tsx
- Database
- implement-api-route.md
- implement-ui-component.md
- write-migration.md
- test
- AppError
- data/types.ts
- formatDays
- work-requests.test.ts
- resolution-card.tsx
- vitest
- identity-changes/postgres-store.ts
- invite-user.mjs
- vercel.json
- Revision v1.1 — EPIC 2 (2026-11-26)
- decide.test.ts
- mfa/service.ts
- e2e/helpers.ts
- Retro — TASK-046 MFA and one-time codes (2026-12-01)
- mockDb
- pagination/components.test.ts
- list-filters.ts
- Steps
- scope.test.ts
- ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR
- ok
- leave-calendar/memory-store.ts
- resetMockDb
- users/actions.test.ts
- schedule.ts
- forbidden/page.tsx
- provider.ts
- identity-changes.test.ts
- login/actions.ts
- e2e-supabase-harness.test.ts
- openapi.ts
- /dev-tasks-planner
- page.ts
- photos.test.ts
- auth.spec.ts
- roles.ts
- zod
- analytics/types.ts
- Backlog (deferred, owner = Day 1 team)
- postgres-repository.ts
- contract.test.ts
- work-requests/validation.ts
- atomically
- time.test.ts
- buildOpenApiDocument
- Project Instructions
- { carla, ben, maya, ana, jordan, priya, sam, lena, diego }
- identity-changes/validation.ts
- { Vacation, Sick }
- analytics/service.ts
- profile/actions.ts
- ref_node_path
- ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts
- ADR-LeaveTrack-E011 — HR Settings
- Coding Standards — LeaveTrack
- calendar.test.ts
- ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash)
- Button
- Retro — TASK-048 Analytics and balance graphs (2026-12-02)
- signInAs
- LeaveTrack UI glossary
- date-picker.mobile.spec.ts
- session-renewal.test.ts
- Postgres guards and backfills (learned in TASK-059)
- notifications/types.ts
- Steps
- leave-calendar/types.ts
- settings/service.ts
- classify.ts
- tokens.test.ts
- expected
- mock/store.ts
- app-shell.tsx
- context
- audit/page.tsx
- Retro — TASK-050 Search, filtering and keyset pagination (Done; signed off 2026-12-04)
- Retro — TASK-075 CI coverage threshold (Done; signed off 2026-12-04)
- ADR-LeaveTrack-E012 — User Administration
- work-requests.spec.ts
- Retro — TASK-063 HR switch for two-step verification (2026-12-02)
- request-form.tsx
- local-scripts.test.ts
- conflict-exceptions.test.ts
- profile/service.ts
- cn
- analytics/page.tsx
- sign-in-throttle.test.ts
- leave-request.ts
- users/memory-store.ts
- login-redirect.test.ts
- dev-accounts.ts
- propose-dialog.tsx
- next.config.ts
- identity-changes/memory-store.ts
- ADR-LeaveTrack-E016 — Leave Calendar, Charged Dates and Philippine Time
- ADR-LeaveTrack-E017 — Filtering and Keyset Pagination
- repository-paging.test.ts
- AGENTS.md — LeaveTrack
- idle-session.spec.ts
- Recharts in this app (learned in TASK-048)
- @playwright/test
- set-task-status.mjs
- ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions
- 2026-12-05-task-071-date-range-redesign.md
- Retro — TASK-068 date picker, TASK-076 forms before ready (Done; Product Owner sign-off 2026-12-04)
- forms-before-ready.md
- ADR-LeaveTrack-E015 — Analytics and Balance Graphs
- GET forms that update without a reload (TASK-070)
- Retro — TASK-077 unusual years on the leave request page (awaiting validation)
- ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port

## God Nodes (most connected - your core abstractions)
1. `AppError` - 179 edges
2. `vitest` - 145 edges
3. `cn()` - 137 edges
4. `next` - 124 edges
5. `getSession` - 111 edges
6. `Button()` - 106 edges
7. `ok()` - 86 edges
8. `lucide-react` - 78 edges
9. `createTestDb()` - 77 edges
10. `resetMockDb()` - 75 edges

## Surprising Connections (you probably didn't know these)
- `Recharts in this app (learned in TASK-048)` --references--> `ChartFrame()`  [INFERRED]
  knowledge/patterns/recharts-in-nextjs.md → components/analytics/chart-parts.tsx
- `Backlog (existing behaviour, not fixed in TASK-050)` --references--> `Badge()`  [INFERRED]
  knowledge/retros/2026-12-03-task-050-filtering.md → components/ui/badge.tsx
- `Measure layout only after it settles (from TASK-055)` --references--> `FormControl()`  [INFERRED]
  knowledge/patterns/implement-and-test.md → components/ui/form.tsx
- `GET forms that update without a reload (TASK-070)` --references--> `ReadyFieldset()`  [INFERRED]
  knowledge/patterns/soft-get-forms.md → components/ui/ready-fieldset.tsx
- `Testing against a real stack` --references--> `isTestEmail()`  [INFERRED]
  knowledge/patterns/supabase-mfa-assurance.md → e2e-supabase/identities.ts

## Import Cycles
- None detected.

## Communities (181 total, 33 thin omitted)

### Community 0 - "Business Requirements Document — LeaveTrack v1.0"
Cohesion: 0.09
Nodes (21): Additional Functional Requirements, Additional Risks, Additional Stakeholder Concerns, Additional Success Criteria, Assumptions, Business Context, Business Requirements Document — LeaveTrack v1.0, Constraints (+13 more)

### Community 1 - "instrumentation.ts"
Cohesion: 0.38
Nodes (3): register(), assertEnvOrExit(), register()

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

### Community 11 - "User"
Cohesion: 0.14
Nodes (8): User, Row, Tx, UserAdminStore, NewUser, UserAdminAction, UserAdminEvent, UserAdminView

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

### Community 19 - "session.ts"
Cohesion: 0.16
Nodes (28): POST, POST, GET, POST, POST, GET, POST, cancelWorkRequestAction() (+20 more)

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

### Community 28 - "AuthProvider"
Cohesion: 0.07
Nodes (21): ADR-LeaveTrack-E004 — Real Authentication: Supabase Auth with signed sessions, Consequences, Context, Decision, Options considered, ADR-LeaveTrack-E014 — Two-Step Verification (TOTP) and Emailed Sign-in Codes, Amendment — HR's master switch (TASK-063, 2026-12-02), Consequences (+13 more)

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

### Community 36 - "resolutions/validation.ts"
Cohesion: 0.17
Nodes (10): days, DeclineResolutionSchema, FinalizeResolutionInput, FinalizeResolutionSchema, ProposeResolutionInput, ProposeResolutionSchema, ReproposeResolutionInput, ReproposeResolutionSchema (+2 more)

### Community 37 - "repository.ts"
Cohesion: 0.13
Nodes (23): Database, availableForRequest(), buildBalanceSummaries(), PendingRange, todayUtc(), utcDay(), utcMonthBounds(), withinUtcDays() (+15 more)

### Community 38 - "leave-calendar/service.ts"
Cohesion: 0.13
Nodes (29): addMonths(), DATE_RE, daysInMonth(), isoOf(), longDateLabel(), mondayIndex(), MONTH_NAMES, MONTH_RE (+21 more)

### Community 39 - "next"
Cohesion: 0.05
Nodes (57): POST, GET, POST, decideLeaveRequestAction(), addHolidayAction(), removeHolidayAction(), run(), cancelLeaveRequestAction() (+49 more)

### Community 40 - "getSql"
Cohesion: 0.12
Nodes (23): POST, PUT, GET, markNotificationsReadAction(), Driver, getSql(), globalForDb, wrap() (+15 more)

### Community 41 - "Prove the test can fail (from TASK-010)"
Cohesion: 0.07
Nodes (26): "Authorize before any database access" — prove it with a repository spy (from TASK-015), Browser e2e recipe (from TASK-016), Changing tooling versions: diff the resolved config, measure before thresholding (from TASK-021), Check auth changes with a REAL sign-in, and suspect a stale `next dev` (found in TASK-043), Cross-cutting invariants: matrix + writer registry (from TASK-018), Defense in depth for "exactly once" writes (from TASK-014), e2e: switching users must unload the old pages first (found in TASK-061), Fail-closed configuration: test build time and runtime separately (from TASK-019) (+18 more)

### Community 42 - "notifications.test.ts"
Cohesion: 0.03
Nodes (111): Test maintenance — weekday-dependent leave dates (2026-12-03), daysBefore(), DayCountRule, LeaveTypeName, RequestStatus, Approver, CancelDeps, cancelLeaveRequest() (+103 more)

### Community 43 - "users/actions.ts"
Cohesion: 0.12
Nodes (32): POST, POST, PATCH, GET, POST, createUserAction(), deactivateUserAction(), reactivateUserAction() (+24 more)

### Community 44 - "lib/format.ts"
Cohesion: 0.14
Nodes (26): Security rules, metadata, PayrollPage(), NotificationBell(), NotificationList(), Props, PayrollTable(), describe() (+18 more)

### Community 45 - "local-only.mjs"
Cohesion: 0.16
Nodes (22): listAllAuthUsers(), main(), planSeed(), pushArgs(), assertLocal(), exitWith(), isLocalUrl(), LocalOnlyError (+14 more)

### Community 46 - "date-range-field.tsx"
Cohesion: 0.10
Nodes (24): DateRangeField(), KEY, Calendar(), Chevron(), Independent review: sent back, then fixed, Retro — TASK-070 navigation without full reloads (awaiting validation), Seen on Saturday 2026-12-05 (not part of these tasks), CalendarHoliday (+16 more)

### Community 48 - "env.ts"
Cohesion: 0.06
Nodes (31): CookieJar, CookieToSet, SESSION_MAX_AGE_SECONDS, AssuranceLevel, noCookies, supabaseAccount, WRONG_CODE, clearProviderCookies() (+23 more)

### Community 50 - "openapi.test.ts"
Cohesion: 0.08
Nodes (27): BalanceSummarySchema, ErrorCodeSchema, LeaveRequestViewSchema, ResolutionViewSchema, SessionTimingSchema, TeamRequestViewSchema, SessionTiming, AccrualResult (+19 more)

### Community 52 - "profile/page.tsx"
Cohesion: 0.10
Nodes (43): BalancePage(), metadata, DashboardPage(), metadata, StatCard(), HolidaysPage(), metadata, Loading() (+35 more)

### Community 53 - "Database"
Cohesion: 0.06
Nodes (31): Accrual job (TASK-017), API documentation (TASK-057), Approvals (TASK-026), Balance history (TASK-029), Database, Day 1 hand-off notes, Environment, Holiday / rest day work (TASK-038 Phase B) (+23 more)

### Community 58 - "AppError"
Cohesion: 0.21
Nodes (22): POST, POST, POST, POST, POST, proposeResolutionAction(), resolutionTransitionAction(), Transition (+14 more)

### Community 59 - "data/types.ts"
Cohesion: 0.06
Nodes (40): LeaveRepository, selectRepository(), AccrualRun, AUDIT_ACTIONS, AuditAction, AuditEntryView, AuditEvent, AuditEventFilter (+32 more)

### Community 60 - "formatDays"
Cohesion: 0.12
Nodes (50): declinedItems(), metadata, ResolutionsPage(), ApprovalQueue(), ApprovalQueueProps, BalanceHint(), ActionBadge(), AuditTable() (+42 more)

### Community 62 - "work-requests.test.ts"
Cohesion: 0.03
Nodes (90): applyRecoveries(), memoryAccrualStore, currentPeriod(), monthsToAccrue(), nextPeriod(), createPostgresAccrualStore(), AccrualDeps, MAX_CATCH_UP_MONTHS (+82 more)

### Community 63 - "resolution-card.tsx"
Cohesion: 0.16
Nodes (36): CancelRequestButton(), MfaSettings(), RemoveButton(), TurnOffButton(), AcceptButton(), proposalText(), ACTIVITY_EVENTS, IdleSessionGuard() (+28 more)

### Community 64 - "vitest"
Cohesion: 0.04
Nodes (66): Time-shift probe: find tests that depend on today's date (from TASK-027), accrualRuns, auditLog, BALANCE_ROWS, baseline(), holidays, LAST_ACCRUAL_AT, LEAVE_TYPE_IDS (+58 more)

### Community 66 - "identity-changes/postgres-store.ts"
Cohesion: 0.10
Nodes (15): ACTION, lockRequest(), Row, toRequest(), toView(), Tx, ViewRow, IdentityChangeStore (+7 more)

### Community 67 - "invite-user.mjs"
Cohesion: 0.15
Nodes (13): postgres, @supabase/supabase-js, Email, inviteUser(), main(), MESSAGES, hostOf(), Email (+5 more)

### Community 69 - "Revision v1.1 — EPIC 2 (2026-11-26)"
Cohesion: 0.12
Nodes (15): API Design (selected), Architecture Document — LeaveTrack v1.0, Considered and not adopted, Data Model, Data model additions (planned), Deployment changes, Deployment Topology, EPIC 2 decisions (adopted 2026-11-26) (+7 more)

### Community 70 - "decide.test.ts"
Cohesion: 0.21
Nodes (10): ANA, audit(), balance(), BEN, CARLA, MAYA, R, requestRow() (+2 more)

### Community 71 - "mfa/service.ts"
Cohesion: 0.07
Nodes (38): dynamic, metadata, dynamic, ForgotPasswordPage(), metadata, dynamic, metadata, MfaStepPage() (+30 more)

### Community 72 - "e2e/helpers.ts"
Cohesion: 0.26
Nodes (11): create(), weekday(), enlargeText(), expectNotUnderHeader(), expectSelectsNotClipped(), expectVisibleFocus(), focusedLabel(), focusIndicatorChange() (+3 more)

### Community 75 - "mockDb"
Cohesion: 0.11
Nodes (28): hasKeepBothException(), isLive(), memoryChargingLeave(), memoryCoveringLeave(), memoryLeaveCharges(), memoryWorkConflictFor(), workRequestViews(), mockDb (+20 more)

### Community 76 - "pagination/components.test.ts"
Cohesion: 0.16
Nodes (20): ApprovalFilters(), AUDIT_DATE_NOTE, AuditFilters(), capital(), FilterDate(), FilterForm(), FilterSelect(), getHref() (+12 more)

### Community 77 - "list-filters.ts"
Cohesion: 0.22
Nodes (16): screenPageSize(), action, compact(), cursor, date, first(), inverted(), parseAuditParams() (+8 more)

### Community 79 - "Steps"
Cohesion: 0.22
Nodes (8): 0 — Run code review first, 1 — Gather context, 2 — Draft the PR, 3 — Push and open the PR, 4 — Output, /create-pr, Steps, When to use

### Community 80 - "scope.test.ts"
Cohesion: 0.23
Nodes (8): scopePeople(), ALLOWED_PEOPLE, SCOPES_FOR_ROLE, VIEW_SCOPES, ViewScope, CASES, memory(), track

### Community 81 - "ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR, Consequences, Context, Decision, Implementation note (TASK-026)

### Community 82 - "ok"
Cohesion: 0.06
Nodes (50): Backend standards, GET, ASSETS, dynamic, GET, dynamic, GET, dynamic (+42 more)

### Community 83 - "leave-calendar/memory-store.ts"
Cohesion: 0.27
Nodes (10): monthStart(), getCalendarDeps(), memoryCalendarStore, createPostgresCalendarStore(), CalendarDeps, CalendarStore, CALENDAR_ENTRY_LIMIT, CalendarEntry (+2 more)

### Community 84 - "resetMockDb"
Cohesion: 0.06
Nodes (31): notFound(), POST(), tokenMatches(), ADR-LeaveTrack-E002 — Monthly Accrual: Idempotency, Catch-up, and Triggering, Consequences, Context, Decision, Options considered (+23 more)

### Community 85 - "users/actions.test.ts"
Cohesion: 0.13
Nodes (8): memoryUserAdminStore, actions, HR, name, newUser, REFRESHED, revalidatePath, session

### Community 88 - "schedule.ts"
Cohesion: 0.16
Nodes (19): POST, POST, expired, fail(), Failure, policyHistoryAction(), schedulePolicyAction(), withdrawPolicyAction() (+11 more)

### Community 89 - "forbidden/page.tsx"
Cohesion: 0.33
Nodes (6): AppError(), ForbiddenPage(), metadata, NotFound(), StatusScreen(), StatusScreenProps

### Community 90 - "provider.ts"
Cohesion: 0.08
Nodes (30): LEGACY_SESSION_COOKIES, SESSION_COOKIE, sessionCookieOptions(), ChangePasswordResult, EmailChangeConfirmation, EmailLinkType, mockAuthProvider, ProviderResult (+22 more)

### Community 92 - "identity-changes.test.ts"
Cohesion: 0.08
Nodes (46): GET, POST, POST, GET, NO_STORE, POST, PATCH, cancelIdentityChangeAction() (+38 more)

### Community 93 - "login/actions.ts"
Cohesion: 0.13
Nodes (46): changePasswordAction(), checkAuthenticatorCode(), setPasswordAction(), SetPasswordState, SetPasswordPage(), EmailCodeState, emailThrottle(), endSessionAction() (+38 more)

### Community 94 - "e2e-supabase-harness.test.ts"
Cohesion: 0.18
Nodes (10): accessTokenFromCookies(), TEST_EMAIL_DOMAIN, testEmail(), assertPortFree(), probePort(), local, @supabase/ssr, harnessDir (+2 more)

### Community 95 - "openapi.ts"
Cohesion: 0.07
Nodes (43): ComponentName, COOKIE, JsonSchema, STATUS_TEXT, adminUser, AuditEventSchema, AuditRequestRecordSchema, DecideWarningSchema (+35 more)

### Community 96 - "/dev-tasks-planner"
Cohesion: 0.12
Nodes (16): APPLY — Generate the CSV(s) programmatically, Arguments, /dev-tasks-planner, EVALUATE — Read the source material and the real repo state, Every `Blocked` row cites the exact reason and states the fallback, Every `Done` row states its own Day-1 forward path, Every task cites the project's own established patterns by name, not generic prose, File structure and exact schema (+8 more)

### Community 97 - "page.ts"
Cohesion: 0.13
Nodes (28): compact(), listMine(), listQueue(), Paging, read(), requestPosition(), CURSOR_KINDS, CursorKind (+20 more)

### Community 98 - "photos.test.ts"
Cohesion: 0.10
Nodes (22): writeNotificationToMemory(), audit(), memoryPhotoStore, nameOf(), asActor(), createPostgresPhotoStore(), PhotoStore, PHOTO_MIMES (+14 more)

### Community 99 - "auth.spec.ts"
Cohesion: 0.08
Nodes (33): RFC-6238, acceptInvite(), admin, anon, completeTwoStep(), DEV_NOTICE_TEXT, env, noSession (+25 more)

### Community 100 - "roles.ts"
Cohesion: 0.08
Nodes (31): APPLY — Generate the Complete Boilerplate, Ecosystem reference, EVALUATE — Understand the Architecture and Design, PLAN — Boilerplate + UI Shell + Project Rules, Prerequisites, /scaffold, VALIDATE — Validate Infrastructure + Design Fidelity, proxyCookieIO() (+23 more)

### Community 102 - "zod"
Cohesion: 0.18
Nodes (9): ROLES, POLICY_MAX_MONTHS_AHEAD, SchedulePolicyInput, SchedulePolicySchema, WithdrawPolicySchema, CreateUserSchema, DeactivateUserSchema, UpdateUserSchema (+1 more)

### Community 103 - "analytics/types.ts"
Cohesion: 0.13
Nodes (15): memoryAnalyticsStore, year(), AnalyticsStore, ANALYTICS_SCOPES, AnalyticsLeaveType, AnalyticsMember, AnalyticsRaw, AnalyticsScope (+7 more)

### Community 104 - "Backlog (deferred, owner = Day 1 team)"
Cohesion: 0.29
Nodes (6): Backlog (deferred, owner = Day 1 team), Coverage baseline (TASK-021, 2026-11-26), EPIC 2 planning (2026-11-26), Fixed in VALIDATE, Retro — Day 0 scaffold (2026-11-24), What went well

### Community 105 - "postgres-repository.ts"
Cohesion: 0.05
Nodes (64): applyRecoveries(), AuditRow, auditViewOf(), listWorkRequests(), QueueBalanceRow, QueuePendingRow, RequestRow, requestViewOf() (+56 more)

### Community 106 - "contract.test.ts"
Cohesion: 0.10
Nodes (21): AccrualResultSchema, CancelLeaveRequestResultSchema, DecideLeaveRequestResultSchema, EmployeeAuditHistorySchema, ErrorEnvelopeSchema, HealthSchema, MarkReadResultSchema, MyLeaveContextSchema (+13 more)

### Community 107 - "work-requests/validation.ts"
Cohesion: 0.22
Nodes (8): CONFLICT_DISPOSITIONS, WORK_COMPENSATIONS, DecideWorkRequestSchema, ProcessPayrollSchema, RecordConflictExceptionSchema, SubmitWorkRequestInput, SubmitWorkRequestSchema, WORK_REQUEST_MAX_DAYS_BACK

### Community 108 - "atomically"
Cohesion: 0.20
Nodes (7): ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox, Consequences, Context, Decision, Implementation note (TASK-030), Implementation note (TASK-037) — in-app nudges; email split out to TASK-058, atomically()

### Community 109 - "time.test.ts"
Cohesion: 0.32
Nodes (12): Decision, APP_TIME_ZONE, APP_TIME_ZONE_LABEL, formatPhtDate(), formatPhtDateTime(), instantMs(), phtDateFmt, phtDateOf() (+4 more)

### Community 110 - "buildOpenApiDocument"
Cohesion: 0.32
Nodes (8): buildOpenApiDocument(), COMPONENTS, errors(), input(), parameters(), ref(), success(), without()

### Community 111 - "Project Instructions"
Cohesion: 0.22
Nodes (8): Codebase Exploration, Completion Summary, Graphify Integration, Implementation Guidelines, Project Context, Project Instructions, Project-Specific Decisions, Testing and Validation

### Community 113 - "identity-changes/validation.ts"
Cohesion: 0.29
Nodes (6): DecideIdentityChangeSchema, firstName, lastName, OverrideNameSchema, reason, RequestIdentityChangeSchema

### Community 115 - "analytics/service.ts"
Cohesion: 0.16
Nodes (16): ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar, Consequences, Context, Decision, Backlog, Retro — TASK-049 Leave calendar (2026-12-02), balanceSummary(), days() (+8 more)

### Community 116 - "profile/actions.ts"
Cohesion: 0.11
Nodes (37): Ctx, DELETE, GET, NO_STORE, PUT, requireSession(), AuthenticatedLayout(), confirmAuthenticatorAction() (+29 more)

### Community 117 - "ref_node_path"
Cohesion: 0.07
Nodes (24): METRICS, rows, queries, scopeSource, source, files(), root, appFiles (+16 more)

### Community 118 - "ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts, Consequences, Context, Decision

### Community 119 - "ADR-LeaveTrack-E011 — HR Settings"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E011 — HR Settings, Consequences, Context, Decision

### Community 120 - "Coding Standards — LeaveTrack"
Cohesion: 0.18
Nodes (10): API route handlers, Coding Standards — LeaveTrack, Dependencies, Hard-won rules (from Day 0 VALIDATE), Logging, Next.js 16, Testing, TypeScript (+2 more)

### Community 121 - "calendar.test.ts"
Cohesion: 0.09
Nodes (22): addDays(), LIVE, memory(), NOT_LIVE, postgres(), Scenario, track, lastWeekday() (+14 more)

### Community 122 - "ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash)"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash), Consequences, Context, Decision

### Community 123 - "Button"
Cohesion: 0.09
Nodes (84): decideIdentityChangeAction(), overrideNameAction(), workRequestHistoryAction(), forgotPasswordAction(), DecisionDialog(), confirm(), handleOpenChange(), DecisionDialogProps (+76 more)

### Community 125 - "signInAs"
Cohesion: 0.18
Nodes (11): approvedLeave(), weekday(), FOUR, leaveOn(), weekday(), Who, manyRequests(), daysFromToday() (+3 more)

### Community 126 - "LeaveTrack UI glossary"
Cohesion: 0.14
Nodes (13): Analytics (TASK-048), Calendar (TASK-049), Date picker and form readiness (TASK-068, TASK-076), Filtering and paging (TASK-050), Identity changes and photos (TASK-045), LeaveTrack UI glossary, Profile (TASK-044), Settings names (TASK-040) (+5 more)

### Community 127 - "date-picker.mobile.spec.ts"
Cohesion: 0.11
Nodes (20): ADR-LeaveTrack-E013 — Identity Changes, Profile Photos and Requester Pages, Consequences, Context, Decision, base, crashed(), day(), dayName() (+12 more)

### Community 128 - "session-renewal.test.ts"
Cohesion: 0.10
Nodes (26): getSessionSecret(), globalForSession, isClaims(), MAX_TOKEN_LENGTH, newSessionId(), renewClaims(), SessionClaims, sign() (+18 more)

### Community 129 - "Postgres guards and backfills (learned in TASK-059)"
Cohesion: 0.22
Nodes (8): A BEFORE INSERT trigger sees the proposed row of an upsert, A rule across two tables: lock per owner, then check (TASK-060), JSON parameters and the `postgres` driver (TASK-045), Keyset pagination (TASK-050), Link an append-only table without an UPDATE, Never edit a migration once it may have run anywhere (TASK-040), Postgres guards and backfills (learned in TASK-059), Re-check under a lock: insert first, then lock

### Community 130 - "notifications/types.ts"
Cohesion: 0.06
Nodes (42): ACCRUAL_DUE_BY_DAY, APPROVAL_NUDGE_AFTER_DAYS, memoryNudgeStore, nudgeClock(), NudgeDeps, NudgeResult, NudgeStore, createPostgresNudgeStore() (+34 more)

### Community 131 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Inspect changes, 2 — Stage deliberately, 3 — Write the commit message, 4 — Confirm, /commit, Steps, When to use

### Community 132 - "leave-calendar/types.ts"
Cohesion: 0.17
Nodes (23): CalendarPage(), DESCRIPTION, metadata, CalendarNav(), DayDetail(), dayNote(), LeaveEntry(), DayCell() (+15 more)

### Community 133 - "settings/service.ts"
Cohesion: 0.14
Nodes (19): metadata, SettingsPage(), labelOf(), SettingHistory(), SettingsForm(), formatSettingValue(), readSettings(), SETTING_CHANGES_LIMIT (+11 more)

### Community 134 - "classify.ts"
Cohesion: 0.17
Nodes (15): businessDates(), businessDays(), isWeekend(), utc(), ChargeableLeave, HolidayHistory, leaveChargedDates(), leaveChargesDate() (+7 more)

### Community 135 - "tokens.test.ts"
Cohesion: 0.15
Nodes (12): Accessible date calendar (learned in TASK-060), Range selection (TASK-068), Showing more than one month (TASK-071), The month grid and list (learned in TASK-049), block(), contrast(), css, dark (+4 more)

### Community 136 - "expected"
Cohesion: 0.12
Nodes (16): added(), cents(), expected(), usageOf(), getSession, input, service, appFiles (+8 more)

### Community 137 - "mock/store.ts"
Cohesion: 0.04
Nodes (71): appendLedger(), globalForMock, ledgerError(), createPostgresRepository(), notificationHref(), writeResolutionProposed(), writeResolutionResponse(), clampPageSize() (+63 more)

### Community 141 - "app-shell.tsx"
Cohesion: 0.05
Nodes (49): metadata, RootLayout(), viewport, AppShell(), AppShellProps, MobileNav(), activeHref(), NAV_ITEMS (+41 more)

### Community 142 - "context"
Cohesion: 0.23
Nodes (11): expectNoHorizontalOverflow(), expectTapTargets(), seriousA11yViolations(), USERS, checkPage(), checkPage(), FIXTURES, checkPage() (+3 more)

### Community 143 - "audit/page.tsx"
Cohesion: 0.32
Nodes (16): ApprovalsPage(), metadata, AuditPage(), metadata, metadata, MyRequestsPage(), listHref(), ListPager() (+8 more)

### Community 144 - "Retro — TASK-050 Search, filtering and keyset pagination (Done; signed off 2026-12-04)"
Cohesion: 0.18
Nodes (9): Backlog (existing behaviour, not fixed in TASK-050), Backlog from validation, Follow-ups, Found by validation, Independent review (2026-12-03, pr-verifier on ecc5856): PASS WITH ISSUES, Known limitation: signed-in pages need JavaScript, Retro — TASK-050 Search, filtering and keyset pagination (Done; signed off 2026-12-04), Test-run note: a "4.9 minute" timeout was the Mac sleeping (+1 more)

### Community 145 - "Retro — TASK-075 CI coverage threshold (Done; signed off 2026-12-04)"
Cohesion: 0.50
Nodes (3): Follow-ups (server actions still without tests), Independent review: sent back, then fixed, Retro — TASK-075 CI coverage threshold (Done; signed off 2026-12-04)

### Community 146 - "ADR-LeaveTrack-E012 — User Administration"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E012 — User Administration, Consequences, Context, Decision

### Community 147 - "work-requests.spec.ts"
Cohesion: 0.17
Nodes (7): future(), MONTHS, pickRange(), WEEKDAYS, SAT, SUN, TUE

### Community 149 - "request-form.tsx"
Cohesion: 0.11
Nodes (26): leaveTypeMeta, EMPTY, localToday(), RequestForm(), RequestFormProps, shiftLocalDate(), FormControl(), FormDescription() (+18 more)

### Community 150 - "local-scripts.test.ts"
Cohesion: 0.09
Nodes (16): LOCAL_DEV_PASSWORD, LOCAL_HOSTS, EXCLUDED_SERVICES, statusLines(), dir, script, run(), SECRET_VALUES (+8 more)

### Community 151 - "conflict-exceptions.test.ts"
Cohesion: 0.07
Nodes (42): B30 — PGlite lifecycle and CI memory (2026-11-26), Holiday, memoryHolidayStore, createPostgresHolidayStore(), Row, HolidayStore, AddHolidayInput, @electric-sql/pglite (+34 more)

### Community 152 - "profile/service.ts"
Cohesion: 0.18
Nodes (11): ForgotPasswordState, getProfileStore(), memoryProfileStore, createPostgresProfileStore(), ChangePasswordDeps, WritableJar, WRONG_PASSWORD_MESSAGE, ProfileStore (+3 more)

### Community 153 - "cn"
Cohesion: 0.11
Nodes (32): setThemeAction(), UserAvatar(), THEME_LABEL, UserMenu(), UserMenuProps, Avatar(), AvatarBadge(), AvatarFallback() (+24 more)

### Community 154 - "analytics/page.tsx"
Cohesion: 0.27
Nodes (9): AnalyticsPage(), DESCRIPTION, metadata, PersonPicker(), ViewLinks(), getAnalyticsDeps(), createPostgresAnalyticsStore(), AnalyticsDeps (+1 more)

### Community 155 - "sign-in-throttle.test.ts"
Cohesion: 0.14
Nodes (21): digest(), MAX_FAILURES_PER_EMAIL, MAX_FAILURES_PER_IP, SIGN_IN_WINDOW_SECONDS, THROTTLED_MESSAGE, UNAVAILABLE_MESSAGE, createMemoryRateLimitStore(), globalForRateLimit (+13 more)

### Community 156 - "leave-request.ts"
Cohesion: 0.18
Nodes (14): bothDates(), DecisionInput, DecisionSchema, isDate(), LeaveRequestInput, LeaveRequestSchema, MAX_LENGTH_MESSAGE, maxLengthMessage() (+6 more)

### Community 157 - "users/memory-store.ts"
Cohesion: 0.67
Nodes (5): byId(), change(), dbError(), event(), guard()

### Community 160 - "dev-accounts.ts"
Cohesion: 0.25
Nodes (9): DEV_LOGIN_HOSTS, DevAccount, devLoginAccountsEnabled(), isDevLoginHost(), LOCAL_DEV_PASSWORD, RawEnv, ROLE_ORDER, ON (+1 more)

### Community 161 - "propose-dialog.tsx"
Cohesion: 0.10
Nodes (40): LoginState, HIGHLIGHTS, LoginPage(), metadata, NOTICES, signedOutNotice(), LoginForm(), LoginFormProps (+32 more)

### Community 162 - "next.config.ts"
Cohesion: 0.50
Nodes (3): csp, nextConfig, securityHeaders

### Community 164 - "identity-changes/memory-store.ts"
Cohesion: 0.20
Nodes (10): displayName(), byId(), changeUser(), dbError(), find(), memoryIdentityChangeStore, move(), nameOf() (+2 more)

### Community 165 - "ADR-LeaveTrack-E016 — Leave Calendar, Charged Dates and Philippine Time"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E016 — Leave Calendar, Charged Dates and Philippine Time, Consequences, Context, Performance (measured, not assumed)

### Community 166 - "ADR-LeaveTrack-E017 — Filtering and Keyset Pagination"
Cohesion: 0.25
Nodes (7): ADR-LeaveTrack-E017 — Filtering and Keyset Pagination, Context, Decision, Indexes (approved after measurement), Limitations, Real-driver precision check, What paging does and does not guarantee

### Community 167 - "repository-paging.test.ts"
Cohesion: 0.24
Nodes (13): at(), auditId(), Backend, eventId(), Fetch, load(), memoryBackend(), NewRequest (+5 more)

### Community 168 - "AGENTS.md — LeaveTrack"
Cohesion: 0.22
Nodes (8): AGENTS.md — LeaveTrack, Frontend standards, Git conventions, Project, Quality gates (must pass before merge), Stack, Task tracking, Where things go

### Community 169 - "idle-session.spec.ts"
Cohesion: 0.38
Nodes (4): dialog(), expectDialogFits(), guardReady(), openSignedIn()

### Community 171 - "@playwright/test"
Cohesion: 0.25
Nodes (5): E2E_CRON_SECRET, expectLockedThenReady(), holdScripts(), mobile, @playwright/test

### Community 172 - "set-task-status.mjs"
Cohesion: 0.20
Nodes (6): RFC-4180, matches, previous, STATUSES, [taskId, status, csvArg], temp

### Community 173 - "ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions"
Cohesion: 0.22
Nodes (6): ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions, Consequences, Context, Decision, Implementation note (TASK-029), RecoveryScheduleRow

### Community 176 - "Retro — TASK-068 date picker, TASK-076 forms before ready (Done; Product Owner sign-off 2026-12-04)"
Cohesion: 0.50
Nodes (3): Follow-up review (PASS WITH ISSUES), both findings fixed afterwards, Independent review (pr-verifier): PASS WITH ISSUES, findings 1–6 fixed afterwards, Retro — TASK-068 date picker, TASK-076 forms before ready (Done; Product Owner sign-off 2026-12-04)

### Community 178 - "ADR-LeaveTrack-E015 — Analytics and Balance Graphs"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E015 — Analytics and Balance Graphs, Consequences, Context, Decision

### Community 183 - "Retro — TASK-077 unusual years on the leave request page (awaiting validation)"
Cohesion: 0.50
Nodes (3): Backlog (older than this task), Independent review: sent back, then fixed, Retro — TASK-077 unusual years on the leave request page (awaiting validation)

### Community 184 - "ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port, Consequences, Context, Decision, Options considered

## Knowledge Gaps
- **1182 isolated node(s):** `@commitlint/config-conventional`, `uvx`, `nexus-mcp`, `semi`, `singleQuote` (+1177 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1511 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **33 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `session-renewal.test.ts`, `instrumentation.ts`, `notifications/types.ts`, `package.json`, `leave-calendar/types.ts`, `classify.ts`, `settings/service.ts`, `expected`, `mock/store.ts`, `tokens.test.ts`, `app-shell.tsx`, `session.ts`, `request-form.tsx`, `local-scripts.test.ts`, `conflict-exceptions.test.ts`, `charts.test.ts`, `sign-in-throttle.test.ts`, `leave-request.ts`, `login-redirect.test.ts`, `dev-accounts.ts`, `repository.ts`, `leave-calendar/service.ts`, `next`, `repository-paging.test.ts`, `getSql`, `notifications.test.ts`, `users/actions.ts`, `lib/format.ts`, `date-range-field.tsx`, `env.ts`, `openapi.test.ts`, `AppError`, `formatDays`, `work-requests.test.ts`, `resolution-card.tsx`, `invite-user.mjs`, `decide.test.ts`, `mfa/service.ts`, `mockDb`, `pagination/components.test.ts`, `list-filters.ts`, `scope.test.ts`, `ok`, `resetMockDb`, `users/actions.test.ts`, `schedule.ts`, `provider.ts`, `identity-changes.test.ts`, `e2e-supabase-harness.test.ts`, `page.ts`, `photos.test.ts`, `roles.ts`, `analytics/types.ts`, `contract.test.ts`, `time.test.ts`, `ref_node_path`, `calendar.test.ts`, `Button`?**
  _High betweenness centrality (0.131) - this node is a cross-community bridge._
- **Why does `next` connect `next` to `session-renewal.test.ts`, `leave-calendar/types.ts`, `settings/service.ts`, `package.json`, `app-shell.tsx`, `audit/page.tsx`, `session.ts`, `cn`, `analytics/page.tsx`, `propose-dialog.tsx`, `next.config.ts`, `getSql`, `users/actions.ts`, `lib/format.ts`, `env.ts`, `profile/page.tsx`, `AppError`, `formatDays`, `vitest`, `mfa/service.ts`, `pagination/components.test.ts`, `ok`, `resetMockDb`, `schedule.ts`, `forbidden/page.tsx`, `provider.ts`, `identity-changes.test.ts`, `login/actions.ts`, `roles.ts`, `contract.test.ts`, `profile/actions.ts`, `Button`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._
- **Why does `LeaveRepository` connect `data/types.ts` to `vitest`, `photos.test.ts`, `repository.ts`, `repository-paging.test.ts`, `postgres-repository.ts`, `mock/store.ts`, `User`, `mockDb`, `ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions`, `notifications.test.ts`, `Retro — TASK-050 Search, filtering and keyset pagination (Done; signed off 2026-12-04)`, `ADR-LeaveTrack-E015 — Analytics and Balance Graphs`, `Database`, `conflict-exceptions.test.ts`, `work-requests.test.ts`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **What connects `@commitlint/config-conventional`, `uvx`, `nexus-mcp` to the rest of the system?**
  _1182 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Business Requirements Document — LeaveTrack v1.0` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06060606060606061 - nodes in this community are weakly interconnected._
- **Should `Architecture Document — LeaveTrack v1.0` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._