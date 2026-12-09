# Graph Report - leave-track  (2026-12-09)

## Corpus Check
- 750 files · ~388,992 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .csv 2, .toml 2)

## Summary
- 4178 nodes · 14061 edges · 218 communities (161 shown, 57 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 370 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `9a618474`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Business Requirements Document — LeaveTrack v1.0
- ADR-LeaveTrack-E022 — Over-balance days become unpaid automatically (TASK-084)
- ADR-LeaveTrack-E001 — Auth & Session Strategy
- Product Requirements Document — LeaveTrack v1.0
- package.json
- Architecture Document — LeaveTrack v1.0
- compilerOptions
- devDependencies
- dependencies
- scripts
- components.json
- Skeleton
- Step 3: Review
- /epav
- Steps
- Review Checklist
- Review Checklist
- Review Checklist
- Review Checklist
- users/postgres-store.ts
- Review Checklist
- Review Checklist
- Review Checklist
- Review Checklist
- Steps
- charts.test.ts
- Steps
- Steps
- provider.ts
- .prettierrc.json
- pr-verifier.md
- Steps
- Steps
- nexus
- extends
- postcss.config.mjs
- PageHeader
- AppError
- mfa/service.ts
- time.ts
- api/errors.ts
- Prove the test can fail (from TASK-010)
- identity-changes/memory-store.ts
- leave-calendar/types.ts
- sign-in-throttle.test.ts
- local-only.mjs
- notifications/index.ts
- AuthProvider
- request-form.tsx
- repositories.ts
- Database
- implement-api-route.md
- implement-ui-component.md
- write-migration.md
- demo-plan.mjs
- login/actions.ts
- mock/store.ts
- cn
- balance-ledger.test.ts
- profile/page.tsx
- leave-calendar/service.ts
- getSession
- utils.ts
- next
- vercel.json
- Revision v1.1 — EPIC 2 (2026-11-26)
- LeaveRepository
- data/types.ts
- test
- Retro — TASK-046 MFA and one-time codes (2026-12-01)
- list-filters.ts
- session.ts
- profile.test.ts
- Steps
- policies/actions.ts
- ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR
- vitest
- photos.test.ts
- expected
- table-pagination.tsx
- postgres-repository.ts
- resetMockDb
- LeaveTrack UI — Design System
- (app)/layout.tsx
- leave-calendar.spec.ts
- openapi.ts
- /dev-tasks-planner
- roles.ts
- Retro — Day 0 scaffold (2026-11-24)
- auth.spec.ts
- app-shell.tsx
- ok
- work-request-list.tsx
- notifications/types.ts
- Role
- e2e/helpers.ts
- openapi.test.ts
- page.ts
- offset.ts
- seriousA11yViolations
- Project Instructions
- { carla, ben, maya, ana, jordan, priya, sam, lena, diego }
- @playwright/test
- { Vacation, Sick }
- reference-lists.test.ts
- Retro — TASK-068 date picker, TASK-076 forms before ready (Done; Product Owner sign-off 2026-12-04)
- conflict-exceptions.test.ts
- withErrorHandler
- ADR-LeaveTrack-E011 — HR Settings
- approvals/page.tsx
- support.ts
- ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash)
- set-task-status.mjs
- Retro — TASK-048 Analytics and balance graphs (2026-12-02)
- users/service.ts
- LeaveTrack UI glossary
- date-picker.mobile.spec.ts
- local-scripts.test.ts
- Postgres guards and backfills (learned in TASK-059)
- account-actions.test.ts
- identity-changes/postgres-store.ts
- leave-requests/postgres-store.ts
- mobile-nav.tsx
- loading-states.mobile.spec.ts
- atomically
- Button
- /scaffold
- ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar
- Steps
- invite-user.mjs
- ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions
- Retro — TASK-075 CI coverage threshold (Done; signed off 2026-12-04)
- ADR-LeaveTrack-E012 — User Administration
- ADR-LeaveTrack-E015 — Analytics and Balance Graphs
- Retro — TASK-063 HR switch for two-step verification (2026-12-02)
- ActionResult
- Accessible date calendar (learned in TASK-060)
- ADR-LeaveTrack-E016 — Leave Calendar, Charged Dates and Philippine Time
- Retro — TASK-050 Search, filtering and keyset pagination (Done; signed off 2026-12-04)
- env.ts
- signInAs
- repository-paging.test.ts
- demo-plan.d.mts
- seed-demo.mjs
- login/page.tsx
- date-range-field.tsx
- repository.ts
- leave-calendar/memory-store.ts
- TASK-041 — nonce-based CSP and submit / decision rate limits
- ADR-LeaveTrack-E017 — Filtering and Keyset Pagination
- contract.test.ts
- ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port
- 2026-12-05-task-071-date-range-redesign.md
- ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts
- ADR-LeaveTrack-E020 — HR resets a lost authenticator from the app
- forms-before-ready.md
- analytics/service.ts
- lucide-react
- ADR-LeaveTrack-E002 — Monthly Accrual: Idempotency, Catch-up, and Triggering
- idle-session.spec.ts
- Retro — TASK-077 unusual years on the leave request page (awaiting validation)
- Coding Standards — LeaveTrack
- zod
- AGENTS.md — LeaveTrack
- charged-dates.ts
- TASK-073 — remaining tables (apply, 2026-12-05)
- ADR-LeaveTrack-E018 — Numbered Table Pages and Server-side Sorting
- seed-holidays.d.mts
- analytics/page.tsx
- tokens.test.ts
- ref_node_path
- leave-request.ts
- Retro — TASK-070 navigation without full reloads (awaiting validation)
- audit/page.tsx
- auth-shell.tsx
- buildOpenApiDocument

## God Nodes (most connected - your core abstractions)
1. `AppError` - 163 edges
2. `vitest` - 152 edges
3. `cn()` - 149 edges
4. `next` - 120 edges
5. `Button()` - 102 edges
6. `getSession` - 100 edges
7. `ok()` - 76 edges
8. `lucide-react` - 75 edges
9. `react` - 73 edges
10. `createTestDb()` - 71 edges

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

## Communities (218 total, 57 thin omitted)

### Community 0 - "Business Requirements Document — LeaveTrack v1.0"
Cohesion: 0.09
Nodes (21): Additional Functional Requirements, Additional Risks, Additional Stakeholder Concerns, Additional Success Criteria, Assumptions, Business Context, Business Requirements Document — LeaveTrack v1.0, Constraints (+13 more)

### Community 1 - "ADR-LeaveTrack-E022 — Over-balance days become unpaid automatically (TASK-084)"
Cohesion: 0.19
Nodes (7): Addendum — seeders and production (TASK-086), ADR-LeaveTrack-E022 — Over-balance days become unpaid automatically (TASK-084), Consequences, Context, Decision, Backlog, Retro — TASK-049 Leave calendar (2026-12-02)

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
Cohesion: 0.07
Nodes (30): dependencies, class-variance-authority, clsx, @fullcalendar/core, @fullcalendar/daygrid, @fullcalendar/interaction, @fullcalendar/list, @fullcalendar/react (+22 more)

### Community 9 - "scripts"
Cohesion: 0.06
Nodes (32): scripts, build, db:check:local, db:migrate:hosted, db:migrate:local, db:push:hosted, db:reset, db:reset:local (+24 more)

### Community 10 - "components.json"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 11 - "Skeleton"
Cohesion: 0.10
Nodes (46): Loading(), Loading(), Loading(), Loading(), Loading(), Loading(), Loading(), Loading() (+38 more)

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

### Community 19 - "users/postgres-store.ts"
Cohesion: 0.16
Nodes (12): cursorTs(), numbered(), SqlRow, pageBounds(), EventRow, eventViewOf(), Row, toUser() (+4 more)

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
Cohesion: 0.13
Nodes (32): BalanceChart(), Row, shapedDot(), ChartLegend(), AXIS_TICK, ChartFrame(), GRID_STROKE, TooltipCard() (+24 more)

### Community 26 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Orient with your knowledge graph (if one exists), 2 — Load context in priority order, 3 — Output this summary, nothing else, 4 — Stop, Arguments, /evaluate, Steps

### Community 27 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Blast radius check, 2 — Write the implementation blueprint, 3 — State constraints, 4 — Stop and wait, /plan, Prerequisite, Steps

### Community 28 - "provider.ts"
Cohesion: 0.06
Nodes (33): dynamic, metadata, dynamic, ForgotPasswordPage(), metadata, CookieJar, CookieToSet, SESSION_MAX_AGE_SECONDS (+25 more)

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

### Community 36 - "PageHeader"
Cohesion: 0.15
Nodes (37): ApprovalsPage(), AuditPage(), loadHistory(), HolidaysPage(), metadata, SORT_OPTIONS, metadata, NotificationsPage() (+29 more)

### Community 37 - "AppError"
Cohesion: 0.07
Nodes (51): POST, GET, POST, POST, GET, NO_STORE, POST, PATCH (+43 more)

### Community 38 - "mfa/service.ts"
Cohesion: 0.09
Nodes (32): totpSatisfied(), ProviderState, memoryMfaAuditStore, memoryMfaTargetStore, createPostgresMfaAuditStore(), createPostgresMfaTargetStore(), CODE_FORMAT_MESSAGE, CodeSchema (+24 more)

### Community 39 - "time.ts"
Cohesion: 0.12
Nodes (26): Security rules, Decision, Test dates must work on every weekday (learned in TASK-081), Time, timestamps and Philippine Time (learned in TASK-049), Backlog, Lessons, TASK-065 — business-rule clocks on Philippine Time (2026-12-08), What shipped (+18 more)

### Community 40 - "api/errors.ts"
Cohesion: 0.11
Nodes (23): dynamic, POST, PUT, GET, updateSettingAction(), ERROR_STATUS, ErrorCode, ApiFailure (+15 more)

### Community 41 - "Prove the test can fail (from TASK-010)"
Cohesion: 0.07
Nodes (28): DialogTrigger(), "Authorize before any database access" — prove it with a repository spy (from TASK-015), Browser e2e recipe (from TASK-016), Changing tooling versions: diff the resolved config, measure before thresholding (from TASK-021), Check auth changes with a REAL sign-in, and suspect a stale `next dev` (found in TASK-043), Cross-cutting invariants: matrix + writer registry (from TASK-018), Defense in depth for "exactly once" writes (from TASK-014), e2e: switching users must unload the old pages first (found in TASK-061) (+20 more)

### Community 42 - "identity-changes/memory-store.ts"
Cohesion: 0.13
Nodes (20): numbered(), Value, requestPosition(), workRequestsTable(), displayName(), byId(), changeUser(), dbError() (+12 more)

### Community 43 - "leave-calendar/types.ts"
Cohesion: 0.11
Nodes (28): DayDetail(), dayNote(), EventBody(), FullCalendarView(), viewFor(), ViewType, CalendarEvent, CalendarHolidayNote (+20 more)

### Community 44 - "sign-in-throttle.test.ts"
Cohesion: 0.14
Nodes (21): digest(), MAX_FAILURES_PER_EMAIL, MAX_FAILURES_PER_IP, SIGN_IN_WINDOW_SECONDS, THROTTLED_MESSAGE, UNAVAILABLE_MESSAGE, createMemoryRateLimitStore(), globalForRateLimit (+13 more)

### Community 45 - "local-only.mjs"
Cohesion: 0.12
Nodes (25): postgres, listAllAuthUsers(), main(), planSeed(), pushArgs(), env, run(), assertLocal() (+17 more)

### Community 46 - "notifications/index.ts"
Cohesion: 0.33
Nodes (8): POST, markNotificationsReadAction(), getMarkReadDeps(), createPostgresNotificationReadStore(), markNotificationsRead(), MarkReadDeps, memoryNotificationReadStore, NotificationReadStore

### Community 48 - "AuthProvider"
Cohesion: 0.06
Nodes (22): ADR-LeaveTrack-E004 — Real Authentication: Supabase Auth with signed sessions, Consequences, Context, Decision, Options considered, Addendum — email content (TASK-085), ADR-LeaveTrack-E014 — Two-Step Verification (TOTP) and Emailed Sign-in Codes, Amendment — HR's master switch (TASK-063, 2026-12-02) (+14 more)

### Community 50 - "request-form.tsx"
Cohesion: 0.09
Nodes (47): LoginState, LoginForm(), LoginFormProps, MockUserOption, ROLE_ORDER, PasswordLoginForm(), PasswordLoginFormProps, ROLE_ORDER (+39 more)

### Community 52 - "repositories.ts"
Cohesion: 0.16
Nodes (18): GET, cancelIdentityChangeAction(), confirmAuthenticatorAction(), mfaDeps(), removeAuthenticatorAction(), run(), sendEmailConfirmationAction(), startAuthenticatorAction() (+10 more)

### Community 53 - "Database"
Cohesion: 0.06
Nodes (32): Accrual job (TASK-017), API documentation (TASK-057), Approvals (TASK-026), Balance history (TASK-029), Database, Day 1 hand-off notes, Environment, Holiday / rest day work (TASK-038 Phase B) (+24 more)

### Community 57 - "demo-plan.mjs"
Cohesion: 0.19
Nodes (17): addDays(), at(), businessDays(), clampPast(), dec(), HISTORY_MONTHS, hundredths(), iso() (+9 more)

### Community 58 - "login/actions.ts"
Cohesion: 0.11
Nodes (54): changePasswordAction(), checkAuthenticatorCode(), setPasswordAction(), SetPasswordState, SetPasswordPage(), EmailCodeState, emailThrottle(), endSessionAction() (+46 more)

### Community 59 - "mock/store.ts"
Cohesion: 0.04
Nodes (64): Test maintenance — weekday-dependent leave dates (2026-12-03), TASK-081 retro — date-dependent tests failed on weekends, accrualRuns, auditLog, BALANCE_ROWS, baseline(), holidays, LAST_ACCRUAL_AT (+56 more)

### Community 60 - "cn"
Cohesion: 0.09
Nodes (43): setThemeAction(), UserAvatar(), THEME_LABEL, UserMenu(), UserMenuProps, features, Avatar(), AvatarBadge() (+35 more)

### Community 62 - "balance-ledger.test.ts"
Cohesion: 0.06
Nodes (45): memoryAccrualStore, currentPeriod(), monthsToAccrue(), nextPeriod(), createPostgresAccrualStore(), AccrualDeps, MAX_CATCH_UP_MONTHS, runMonthlyAccrual() (+37 more)

### Community 63 - "profile/page.tsx"
Cohesion: 0.13
Nodes (30): BalancePage(), metadata, DashboardPage(), metadata, StatCard(), removePhotoAction(), uploadPhotoAction(), EMAIL_NOTICE (+22 more)

### Community 64 - "leave-calendar/service.ts"
Cohesion: 0.14
Nodes (28): addMonths(), DATE_RE, daysInMonth(), isoOf(), longDateLabel(), mondayIndex(), MONTH_NAMES, MONTH_RE (+20 more)

### Community 65 - "getSession"
Cohesion: 0.20
Nodes (16): POST, GET, POST, addHolidayAction(), removeHolidayAction(), run(), getSession, getHolidayDeps() (+8 more)

### Community 66 - "utils.ts"
Cohesion: 0.13
Nodes (38): TotpSetup(), NotificationBell(), CancelRequestButton(), MfaSettings(), RemoveButton(), TurnOffButton(), ACTIVITY_EVENTS, IdleSessionGuard() (+30 more)

### Community 67 - "next"
Cohesion: 0.05
Nodes (51): POST, POST, GET, NO_STORE, POST, decideLeaveRequestAction(), cancelLeaveRequestAction(), submitLeaveRequestAction() (+43 more)

### Community 69 - "Revision v1.1 — EPIC 2 (2026-11-26)"
Cohesion: 0.12
Nodes (15): API Design (selected), Architecture Document — LeaveTrack v1.0, Considered and not adopted, Data Model, Data model additions (planned), Deployment changes, Deployment Topology, EPIC 2 decisions (adopted 2026-11-26) (+7 more)

### Community 70 - "LeaveRepository"
Cohesion: 0.08
Nodes (18): LeaveRepository, AuditEntryView, AuditFilter, BalanceSummary, HolidayView, LeaveRequestView, OrgStats, PolicyCalendar (+10 more)

### Community 71 - "data/types.ts"
Cohesion: 0.04
Nodes (54): ratesNow(), AccrualRun, AuditAction, AuditEvent, AuditLogEntry, AuditRequestRecord, DecideLeaveRequestResult, Decision (+46 more)

### Community 72 - "test"
Cohesion: 0.14
Nodes (4): OPERATIONS, expectLockedThenReady(), holdScripts(), test

### Community 75 - "list-filters.ts"
Cohesion: 0.23
Nodes (15): action, compact(), cursor, date, first(), inverted(), parseAuditParams(), parsed() (+7 more)

### Community 76 - "session.ts"
Cohesion: 0.14
Nodes (27): POST, POST, GET, POST, POST, GET, POST, cancelWorkRequestAction() (+19 more)

### Community 77 - "profile.test.ts"
Cohesion: 0.21
Nodes (11): getProfileStore(), memoryProfileStore, createPostgresProfileStore(), ChangePasswordDeps, WritableJar, WRONG_PASSWORD_MESSAGE, ProfileStore, ANA (+3 more)

### Community 79 - "Steps"
Cohesion: 0.22
Nodes (8): 0 — Run code review first, 1 — Gather context, 2 — Draft the PR, 3 — Push and open the PR, 4 — Output, /create-pr, Steps, When to use

### Community 80 - "policies/actions.ts"
Cohesion: 0.16
Nodes (18): POST, POST, expired, fail(), Failure, policyHistoryAction(), schedulePolicyAction(), withdrawPolicyAction() (+10 more)

### Community 81 - "ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR, Consequences, Context, Decision, Implementation note (TASK-026)

### Community 82 - "vitest"
Cohesion: 0.06
Nodes (36): B30 — PGlite lifecycle and CI memory (2026-11-26), USER_IDS, mockRepository, AUDIT_LOG_LIMIT, @electric-sql/pglite, vitest, getEmployeeAuditHistory, getSession (+28 more)

### Community 83 - "photos.test.ts"
Cohesion: 0.07
Nodes (44): Ctx, DELETE, GET, NO_STORE, PUT, requireSession(), REQUESTER_HREFS, writeNotificationToMemory() (+36 more)

### Community 85 - "expected"
Cohesion: 0.13
Nodes (15): added(), cents(), expected(), usageOf(), getSession, input, service, appFiles (+7 more)

### Community 88 - "table-pagination.tsx"
Cohesion: 0.12
Nodes (26): ApprovalFilters(), AUDIT_DATE_NOTE, AuditFilters(), capital(), FilterDate(), FilterForm(), FilterSelect(), FilterText() (+18 more)

### Community 89 - "postgres-repository.ts"
Cohesion: 0.04
Nodes (58): classifyWorkDate(), HOLIDAY, WORK_CLASSIFICATIONS, WorkClassification, AuditRow, auditViewOf(), listWorkRequests(), queueViewer() (+50 more)

### Community 90 - "resetMockDb"
Cohesion: 0.04
Nodes (77): daysBefore(), resetMockDb(), DayCountRule, SubmitLeaveRequestResult, calendarDays(), Approver, decideLeaveRequest(), RequestIdSchema (+69 more)

### Community 92 - "LeaveTrack UI — Design System"
Cohesion: 0.14
Nodes (13): Backlog, Color tokens, Core, Dark theme (TASK-047), Iconography, Leave types, LeaveTrack UI — Design System, Pages (+5 more)

### Community 93 - "(app)/layout.tsx"
Cohesion: 0.20
Nodes (14): AuthenticatedLayout(), metadata, RootLayout(), viewport, AppShell(), Toaster(), htmlClassFor(), parseTheme() (+6 more)

### Community 94 - "leave-calendar.spec.ts"
Cohesion: 0.29
Nodes (4): future(), MONTHS, pickRange(), WEEKDAYS

### Community 95 - "openapi.ts"
Cohesion: 0.07
Nodes (45): ComponentName, COOKIE, JsonSchema, STATUS_TEXT, adminUser, AuditEventSchema, AuditRequestRecordSchema, epochSeconds (+37 more)

### Community 96 - "/dev-tasks-planner"
Cohesion: 0.12
Nodes (16): APPLY — Generate the CSV(s) programmatically, Arguments, /dev-tasks-planner, EVALUATE — Read the source material and the real repo state, Every `Blocked` row cites the exact reason and states the fallback, Every `Done` row states its own Day-1 forward path, Every task cites the project's own established patterns by name, not generic prose, File structure and exact schema (+8 more)

### Community 97 - "roles.ts"
Cohesion: 0.22
Nodes (12): HeaderActions(), canAccess(), isPublicPath(), isRole(), matches(), NEVER_REDIRECT_TO, PUBLIC_PATHS, REDIRECT_BASES (+4 more)

### Community 98 - "Retro — Day 0 scaffold (2026-11-24)"
Cohesion: 0.33
Nodes (5): Coverage baseline (TASK-021, 2026-11-26), EPIC 2 planning (2026-11-26), Fixed in VALIDATE, Retro — Day 0 scaffold (2026-11-24), What went well

### Community 99 - "auth.spec.ts"
Cohesion: 0.07
Nodes (40): RFC-6238, acceptInvite(), admin, anon, completeTwoStep(), DEV_NOTICE_TEXT, env, noSession (+32 more)

### Community 100 - "app-shell.tsx"
Cohesion: 0.24
Nodes (7): AppShellProps, Brand(), BalanceChip, HeaderInfo(), LogoMark(), ROLE_ACCENT, Theme

### Community 102 - "ok"
Cohesion: 0.10
Nodes (23): POST, POST, PATCH, GET, POST, createUserAction(), deactivateUserAction(), overrideNameAction() (+15 more)

### Community 103 - "work-request-list.tsx"
Cohesion: 0.06
Nodes (79): decideIdentityChangeAction(), workRequestHistoryAction(), ApprovalQueue(), ApprovalQueueProps, BalanceHint(), ActionBadge(), AuditTable(), COLUMNS (+71 more)

### Community 104 - "notifications/types.ts"
Cohesion: 0.07
Nodes (35): LeaveTypeName, ACCRUAL_DUE_BY_DAY, APPROVAL_NUDGE_AFTER_DAYS, memoryNudgeStore, nudgeClock(), NudgeDeps, NudgeResult, NudgeStore (+27 more)

### Community 105 - "Role"
Cohesion: 0.29
Nodes (10): GROUP_LABEL, HeaderBar(), activeHref(), NAV_ITEMS, NavItem, navItemsFor(), GROUP_LABEL, SidebarNav() (+2 more)

### Community 106 - "e2e/helpers.ts"
Cohesion: 0.23
Nodes (11): PAGES, enlargeText(), expectNotUnderHeader(), expectSelectsNotClipped(), expectVisibleFocus(), focusedLabel(), focusIndicatorChange(), Role (+3 more)

### Community 107 - "openapi.test.ts"
Cohesion: 0.09
Nodes (22): BalanceSummarySchema, ErrorCodeSchema, LeaveRequestViewSchema, SessionTimingSchema, TeamQueueSchema, TeamRequestViewSchema, SessionTiming, AuditHistoryFilter (+14 more)

### Community 108 - "page.ts"
Cohesion: 0.09
Nodes (36): Backlog, Retro — TASK-072 numbered tables (awaiting validation), Validation (2026-12-05, by the implementing session: not independent), compact(), listMine(), listQueue(), Paging, read() (+28 more)

### Community 109 - "offset.ts"
Cohesion: 0.20
Nodes (10): Change, nextSort(), DEFAULT_DIR, isAnchor(), ParsedTable, Raw, SortDir, TablePrefix (+2 more)

### Community 110 - "seriousA11yViolations"
Cohesion: 0.21
Nodes (12): expectNoHorizontalOverflow(), expectTapTargets(), seriousA11yViolations(), userAction(), checkPage(), checkPage(), FIXTURES, checkPage() (+4 more)

### Community 111 - "Project Instructions"
Cohesion: 0.22
Nodes (8): Codebase Exploration, Completion Summary, Graphify Integration, Implementation Guidelines, Project Context, Project Instructions, Project-Specific Decisions, Testing and Validation

### Community 113 - "@playwright/test"
Cohesion: 0.24
Nodes (3): E2E_CRON_SECRET, mobile, @playwright/test

### Community 115 - "reference-lists.test.ts"
Cohesion: 0.11
Nodes (23): labelOf(), TABLE_SORTS, TableList, formatSettingValue(), memorySettingsStore, changeOf(), ChangeRow, readSettings() (+15 more)

### Community 116 - "Retro — TASK-068 date picker, TASK-076 forms before ready (Done; Product Owner sign-off 2026-12-04)"
Cohesion: 0.50
Nodes (3): Follow-up review (PASS WITH ISSUES), both findings fixed afterwards, Independent review (pr-verifier): PASS WITH ISSUES, findings 1–6 fixed afterwards, Retro — TASK-068 date picker, TASK-076 forms before ready (Done; Product Owner sign-off 2026-12-04)

### Community 117 - "conflict-exceptions.test.ts"
Cohesion: 0.07
Nodes (56): createPostgresRepository(), CancelLeaveRequestResult, toNumber(), createPostgresHolidayStore(), cancelLeaveRequest(), RequestIdSchema, memoryCancelStore, createPostgresCancelStore() (+48 more)

### Community 118 - "withErrorHandler"
Cohesion: 0.10
Nodes (23): Backend standards, ASSETS, dynamic, GET, dynamic, GET, GET, handler() (+15 more)

### Community 119 - "ADR-LeaveTrack-E011 — HR Settings"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E011 — HR Settings, Consequences, Context, Decision

### Community 120 - "approvals/page.tsx"
Cohesion: 0.12
Nodes (19): metadata, SORT_OPTIONS, TABS, WORK_SORTS, metadata, RECORD_SORTS, TABS, WORK_SORTS (+11 more)

### Community 121 - "support.ts"
Cohesion: 0.09
Nodes (26): addDays(), memoryCalendarStore, LIVE, memory(), NOT_LIVE, postgres(), Scenario, track (+18 more)

### Community 122 - "ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash)"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash), Consequences, Context, Decision

### Community 123 - "set-task-status.mjs"
Cohesion: 0.20
Nodes (6): RFC-4180, matches, previous, STATUSES, [taskId, status, csvArg], temp

### Community 125 - "users/service.ts"
Cohesion: 0.15
Nodes (19): User, Actor, createUser(), deactivateUser(), invalid(), keepAnHrAdmin(), listUsersForAdmin(), listUsersForScreen() (+11 more)

### Community 126 - "LeaveTrack UI glossary"
Cohesion: 0.14
Nodes (13): Analytics (TASK-048), Calendar (TASK-049), Date picker and form readiness (TASK-068, TASK-076), Filtering and paging (TASK-050), Identity changes and photos (TASK-045), LeaveTrack UI glossary, Profile (TASK-044), Settings names (TASK-040) (+5 more)

### Community 127 - "date-picker.mobile.spec.ts"
Cohesion: 0.11
Nodes (20): ADR-LeaveTrack-E013 — Identity Changes, Profile Photos and Requester Pages, Consequences, Context, Decision, base, crashed(), day(), dayName() (+12 more)

### Community 128 - "local-scripts.test.ts"
Cohesion: 0.07
Nodes (22): assertPortFree(), probePort(), local, LOCAL_DEV_PASSWORD, LOCAL_HOSTS, EXCLUDED_SERVICES, statusLines(), dir (+14 more)

### Community 129 - "Postgres guards and backfills (learned in TASK-059)"
Cohesion: 0.22
Nodes (8): A BEFORE INSERT trigger sees the proposed row of an upsert, A rule across two tables: lock per owner, then check (TASK-060), JSON parameters and the `postgres` driver (TASK-045), Keyset pagination (TASK-050), Link an append-only table without an UPDATE, Never edit a migration once it may have run anywhere (TASK-040), Postgres guards and backfills (learned in TASK-059), Re-check under a lock: insert first, then lock

### Community 130 - "account-actions.test.ts"
Cohesion: 0.05
Nodes (54): notFound(), POST(), tokenMatches(), proxyCookieIO(), LEGACY_SESSION_COOKIES, SESSION_COOKIE, sessionCookieOptions(), mockAuthProvider (+46 more)

### Community 131 - "identity-changes/postgres-store.ts"
Cohesion: 0.13
Nodes (14): EventRow, eventViewOf(), lockRequest(), Row, toRequest(), toView(), Tx, ViewRow (+6 more)

### Community 132 - "leave-requests/postgres-store.ts"
Cohesion: 0.10
Nodes (23): SqlClient, decideInTransaction(), DecidedRow, InsufficientBalance, RequestRow, toLeaveRequest(), writeConflictException(), writeRequestCancelled() (+15 more)

### Community 133 - "mobile-nav.tsx"
Cohesion: 0.27
Nodes (12): MobileNav(), Sheet(), SheetContent(), SheetDescription(), SheetFooter(), SheetHeader(), SheetOverlay(), SheetPortal() (+4 more)

### Community 134 - "loading-states.mobile.spec.ts"
Cohesion: 0.28
Nodes (6): COMMON, openPageSoftly(), PAGES, slowPageData(), VIEWPORTS, watchLayoutShift()

### Community 135 - "atomically"
Cohesion: 0.20
Nodes (7): ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox, Consequences, Context, Decision, Implementation note (TASK-030), Implementation note (TASK-037) — in-app nudges; email split out to TASK-058, atomically()

### Community 136 - "Button"
Cohesion: 0.10
Nodes (72): reactivateUserAction(), DecisionDialog(), confirm(), handleOpenChange(), DecisionDialogProps, CodeInput(), EmailCodeForm(), ForgotPasswordForm() (+64 more)

### Community 137 - "/scaffold"
Cohesion: 0.25
Nodes (7): APPLY — Generate the Complete Boilerplate, Ecosystem reference, EVALUATE — Understand the Architecture and Design, PLAN — Boilerplate + UI Shell + Project Rules, Prerequisites, /scaffold, VALIDATE — Validate Infrastructure + Design Fidelity

### Community 141 - "ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar, Consequences, Context, Decision

### Community 142 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Inspect changes, 2 — Stage deliberately, 3 — Write the commit message, 4 — Confirm, /commit, Steps, When to use

### Community 143 - "invite-user.mjs"
Cohesion: 0.15
Nodes (11): @supabase/supabase-js, Email, inviteUser(), main(), MESSAGES, Email, main(), MESSAGES (+3 more)

### Community 144 - "ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions, Consequences, Context, Decision, Implementation note (TASK-029)

### Community 145 - "Retro — TASK-075 CI coverage threshold (Done; signed off 2026-12-04)"
Cohesion: 0.50
Nodes (3): Follow-ups (server actions still without tests), Independent review: sent back, then fixed, Retro — TASK-075 CI coverage threshold (Done; signed off 2026-12-04)

### Community 146 - "ADR-LeaveTrack-E012 — User Administration"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E012 — User Administration, Consequences, Context, Decision

### Community 147 - "ADR-LeaveTrack-E015 — Analytics and Balance Graphs"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E015 — Analytics and Balance Graphs, Consequences, Context, Decision

### Community 149 - "ActionResult"
Cohesion: 0.16
Nodes (14): POST, resetAuthenticatorAction(), Decision, Backlog, Constraints worth remembering, TASK-064 — HR resets a lost authenticator (2026-12-08), What shipped, ActionResult (+6 more)

### Community 150 - "Accessible date calendar (learned in TASK-060)"
Cohesion: 0.40
Nodes (4): Accessible date calendar (learned in TASK-060), Range selection (TASK-068), Showing more than one month (TASK-071), The month grid and list (learned in TASK-049)

### Community 151 - "ADR-LeaveTrack-E016 — Leave Calendar, Charged Dates and Philippine Time"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E016 — Leave Calendar, Charged Dates and Philippine Time, Consequences, Context, Performance (measured, not assumed)

### Community 152 - "Retro — TASK-050 Search, filtering and keyset pagination (Done; signed off 2026-12-04)"
Cohesion: 0.18
Nodes (9): Backlog (existing behaviour, not fixed in TASK-050), Backlog from validation, Follow-ups, Found by validation, Independent review (2026-12-03, pr-verifier on ecc5856): PASS WITH ISSUES, Known limitation: signed-in pages need JavaScript, Retro — TASK-050 Search, filtering and keyset pagination (Done; signed off 2026-12-04), Test-run note: a "4.9 minute" timeout was the Mac sleeping (+1 more)

### Community 153 - "env.ts"
Cohesion: 0.06
Nodes (30): dynamic, GET, forgotPasswordAction(), ForgotPasswordState, register(), globalForSession, DEPLOYED_APP_ENVS, DEPLOYED_VERCEL_ENVS (+22 more)

### Community 154 - "signInAs"
Cohesion: 0.15
Nodes (13): approvedLeave(), weekday(), cal(), chips(), FOUR, leaveOn(), weekday(), Who (+5 more)

### Community 155 - "repository-paging.test.ts"
Cohesion: 0.25
Nodes (10): req(), at(), auditId(), Backend, Fetch, load(), memoryBackend(), NewRequest (+2 more)

### Community 157 - "demo-plan.d.mts"
Cohesion: 0.29
Nodes (6): DemoPlan, HolidayRow, LeaveRow, LedgerRow, Person, WorkRow

### Community 159 - "seed-demo.mjs"
Cohesion: 0.16
Nodes (23): hostOf(), ask(), confirmWrite(), DEFAULT_REF, DryRun, hostedUrl(), openTarget(), parseSeedArgs() (+15 more)

### Community 160 - "login/page.tsx"
Cohesion: 0.14
Nodes (16): LoginPage(), metadata, NOTICES, signedOutNotice(), SignedOutBroadcast(), DEV_LOGIN_HOSTS, DevAccount, devLoginAccountsEnabled() (+8 more)

### Community 161 - "date-range-field.tsx"
Cohesion: 0.12
Nodes (25): DateRangeField(), KEY, businessDates(), businessDays(), isWeekend(), utc(), CalendarHoliday, dayButtonLabel() (+17 more)

### Community 162 - "repository.ts"
Cohesion: 0.08
Nodes (43): availableForRequest(), buildBalanceSummaries(), PendingRange, reservedDays(), addDays(), fromHundredths(), sumDays(), toHundredths() (+35 more)

### Community 164 - "leave-calendar/memory-store.ts"
Cohesion: 0.25
Nodes (9): monthStart(), getCalendarDeps(), createPostgresCalendarStore(), CalendarDeps, CalendarStore, CalendarRaw, CalendarScope, load() (+1 more)

### Community 165 - "TASK-041 — nonce-based CSP and submit / decision rate limits"
Cohesion: 0.50
Nodes (3): Backlog, Patterns worth keeping, TASK-041 — nonce-based CSP and submit / decision rate limits

### Community 166 - "ADR-LeaveTrack-E017 — Filtering and Keyset Pagination"
Cohesion: 0.25
Nodes (7): ADR-LeaveTrack-E017 — Filtering and Keyset Pagination, Context, Decision, Indexes (approved after measurement), Limitations, Real-driver precision check, What paging does and does not guarantee

### Community 167 - "contract.test.ts"
Cohesion: 0.12
Nodes (17): AccrualResultSchema, CancelLeaveRequestResultSchema, DecideLeaveRequestResultSchema, EmployeeAuditHistorySchema, ErrorEnvelopeSchema, HealthSchema, MarkReadResultSchema, MyLeaveContextSchema (+9 more)

### Community 169 - "ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port, Consequences, Context, Decision, Options considered

### Community 175 - "ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts, Consequences, Context, Decision

### Community 176 - "ADR-LeaveTrack-E020 — HR resets a lost authenticator from the app"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E020 — HR resets a lost authenticator from the app, Alternatives not taken, Consequences, Problem

### Community 178 - "analytics/service.ts"
Cohesion: 0.10
Nodes (30): getAnalyticsDeps(), createPostgresAnalyticsStore(), AnalyticsDeps, balanceSummary(), days(), loadAnalytics(), MONTH_NAMES, monthKeys() (+22 more)

### Community 179 - "lucide-react"
Cohesion: 0.20
Nodes (12): CalendarPage(), DESCRIPTION, metadata, AppError(), ForbiddenPage(), metadata, NotFound(), StatusScreen() (+4 more)

### Community 181 - "ADR-LeaveTrack-E002 — Monthly Accrual: Idempotency, Catch-up, and Triggering"
Cohesion: 0.29
Nodes (6): ADR-LeaveTrack-E002 — Monthly Accrual: Idempotency, Catch-up, and Triggering, Consequences, Context, Decision, Options considered, Policy changes vs catch-up

### Community 182 - "idle-session.spec.ts"
Cohesion: 0.38
Nodes (4): dialog(), expectDialogFits(), guardReady(), openSignedIn()

### Community 183 - "Retro — TASK-077 unusual years on the leave request page (awaiting validation)"
Cohesion: 0.50
Nodes (3): Backlog (older than this task), Independent review: sent back, then fixed, Retro — TASK-077 unusual years on the leave request page (awaiting validation)

### Community 184 - "Coding Standards — LeaveTrack"
Cohesion: 0.17
Nodes (11): API route handlers, Coding Standards — LeaveTrack, Database, Dependencies, Hard-won rules (from Day 0 VALIDATE), Logging, Next.js 16, Testing (+3 more)

### Community 186 - "zod"
Cohesion: 0.09
Nodes (19): DecideIdentityChangeSchema, firstName, lastName, OverrideNameSchema, reason, RequestIdentityChangeSchema, POLICY_MAX_MONTHS_AHEAD, SchedulePolicyInput (+11 more)

### Community 187 - "AGENTS.md — LeaveTrack"
Cohesion: 0.22
Nodes (8): AGENTS.md — LeaveTrack, Frontend standards, Git conventions, Project, Quality gates (must pass before merge), Stack, Task tracking, Where things go

### Community 188 - "charged-dates.ts"
Cohesion: 0.47
Nodes (5): ChargeableLeave, HolidayHistory, leaveChargedDates(), leaveChargesDate(), ms()

### Community 193 - "ADR-LeaveTrack-E018 — Numbered Table Pages and Server-side Sorting"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E018 — Numbered Table Pages and Server-side Sorting, Benchmark (AC5), Decision, Limits: an anchor is not a snapshot, TASK-073 (signed off by the Product Owner 2026-12-05; no independent validation)

### Community 195 - "analytics/page.tsx"
Cohesion: 0.36
Nodes (6): AnalyticsPage(), DESCRIPTION, metadata, PersonPicker(), YearLinks(), AnalyticsView

### Community 199 - "tokens.test.ts"
Cohesion: 0.29
Nodes (7): contrast(), css, dark, light, luminance(), PAIRS, systemDark

### Community 204 - "ref_node_path"
Cohesion: 0.05
Nodes (27): METRICS, rows, queries, scopeSource, source, ALL, link(), LINK_EMAILS (+19 more)

### Community 205 - "leave-request.ts"
Cohesion: 0.18
Nodes (14): bothDates(), DecisionInput, DecisionSchema, isDate(), LeaveRequestInput, LeaveRequestSchema, MAX_LENGTH_MESSAGE, maxLengthMessage() (+6 more)

### Community 206 - "Retro — TASK-070 navigation without full reloads (awaiting validation)"
Cohesion: 0.40
Nodes (4): Independent review: sent back, then fixed, Retro — TASK-070 navigation without full reloads (awaiting validation), Seen on Saturday 2026-12-05 (not part of these tasks), Short validation, 2026-12-05

### Community 209 - "audit/page.tsx"
Cohesion: 0.11
Nodes (18): EVENT_SORTS, HISTORY_SORTS, metadata, TABS, EVENT_SORT_OPTIONS, metadata, SORT_OPTIONS, TABS (+10 more)

### Community 210 - "auth-shell.tsx"
Cohesion: 0.39
Nodes (5): PublicLayout(), AuthBackdrop(), CARDS, NAV_ROWS, AuthShell()

### Community 211 - "buildOpenApiDocument"
Cohesion: 0.32
Nodes (8): buildOpenApiDocument(), COMPONENTS, errors(), input(), parameters(), ref(), success(), without()

## Knowledge Gaps
- **1228 isolated node(s):** `@commitlint/config-conventional`, `uvx`, `nexus-mcp`, `semi`, `singleQuote` (+1223 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1599 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **57 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `local-scripts.test.ts`, `account-actions.test.ts`, `package.json`, `leave-requests/postgres-store.ts`, `Button`, `invite-user.mjs`, `env.ts`, `charts.test.ts`, `repository-paging.test.ts`, `provider.ts`, `seed-demo.mjs`, `login/page.tsx`, `date-range-field.tsx`, `repository.ts`, `leave-calendar/memory-store.ts`, `AppError`, `mfa/service.ts`, `contract.test.ts`, `api/errors.ts`, `time.ts`, `PageHeader`, `leave-calendar/types.ts`, `sign-in-throttle.test.ts`, `local-only.mjs`, `analytics/service.ts`, `lucide-react`, `request-form.tsx`, `mock/store.ts`, `balance-ledger.test.ts`, `profile/page.tsx`, `leave-calendar/service.ts`, `getSession`, `utils.ts`, `next`, `data/types.ts`, `tokens.test.ts`, `list-filters.ts`, `ref_node_path`, `leave-request.ts`, `profile.test.ts`, `session.ts`, `policies/actions.ts`, `photos.test.ts`, `expected`, `table-pagination.tsx`, `postgres-repository.ts`, `resetMockDb`, `(app)/layout.tsx`, `roles.ts`, `auth.spec.ts`, `app-shell.tsx`, `ok`, `work-request-list.tsx`, `notifications/types.ts`, `openapi.test.ts`, `page.ts`, `reference-lists.test.ts`, `conflict-exceptions.test.ts`, `withErrorHandler`, `approvals/page.tsx`, `support.ts`?**
  _High betweenness centrality (0.146) - this node is a cross-community bridge._
- **Why does `next` connect `next` to `account-actions.test.ts`, `package.json`, `Skeleton`, `ActionResult`, `provider.ts`, `login/page.tsx`, `PageHeader`, `AppError`, `contract.test.ts`, `api/errors.ts`, `leave-calendar/types.ts`, `notifications/index.ts`, `request-form.tsx`, `lucide-react`, `repositories.ts`, `login/actions.ts`, `mock/store.ts`, `cn`, `profile/page.tsx`, `getSession`, `utils.ts`, `analytics/page.tsx`, `session.ts`, `policies/actions.ts`, `audit/page.tsx`, `vitest`, `photos.test.ts`, `table-pagination.tsx`, `(app)/layout.tsx`, `roles.ts`, `app-shell.tsx`, `ok`, `work-request-list.tsx`, `Role`, `withErrorHandler`, `approvals/page.tsx`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Why does `AppError` connect `AppError` to `leave-requests/postgres-store.ts`, `ActionResult`, `mfa/service.ts`, `api/errors.ts`, `notifications/index.ts`, `repositories.ts`, `login/actions.ts`, `mock/store.ts`, `balance-ledger.test.ts`, `profile/page.tsx`, `getSession`, `next`, `data/types.ts`, `session.ts`, `profile.test.ts`, `policies/actions.ts`, `vitest`, `photos.test.ts`, `resetMockDb`, `ok`, `page.ts`, `reference-lists.test.ts`, `conflict-exceptions.test.ts`, `withErrorHandler`, `users/service.ts`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `Button()` (e.g. with `Loading skeletons that match the page (TASK-069)` and `What went well`) actually correct?**
  _`Button()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `@commitlint/config-conventional`, `uvx`, `nexus-mcp` to the rest of the system?**
  _1228 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Business Requirements Document — LeaveTrack v1.0` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.058823529411764705 - nodes in this community are weakly interconnected._