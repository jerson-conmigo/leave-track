# Graph Report - leave-track  (2026-12-05)

## Corpus Check
- 712 files · ~390,316 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 6, .csv 2, .example 1)

## Summary
- 4122 nodes · 14394 edges · 201 communities (164 shown, 37 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 349 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `127d9d11`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Business Requirements Document — LeaveTrack v1.0
- ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions
- ADR-LeaveTrack-E001 — Auth & Session Strategy
- Product Requirements Document — LeaveTrack v1.0
- package.json
- Architecture Document — LeaveTrack v1.0
- compilerOptions
- devDependencies
- dependencies
- scripts
- components.json
- repository-paging.test.ts
- Step 3: Review
- /epav
- Steps
- Review Checklist
- Review Checklist
- Review Checklist
- Review Checklist
- time.test.ts
- Review Checklist
- Review Checklist
- Review Checklist
- Review Checklist
- Steps
- charts.test.ts
- Steps
- Steps
- work-requests/actions.ts
- .prettierrc.json
- pr-verifier.md
- Steps
- Steps
- nexus
- extends
- postcss.config.mjs
- identity-changes/memory-store.ts
- (app)/layout.tsx
- leave-calendar/service.ts
- expire.test.ts
- button.tsx
- Prove the test can fail (from TASK-010)
- leave-requests/business-days.test.ts
- leave-calendar/types.ts
- test
- local-only.mjs
- isWeekend
- env.ts
- openapi.test.ts
- work-requests.test.ts
- Database
- implement-api-route.md
- implement-ui-component.md
- write-migration.md
- profile/page.tsx
- createTestDb
- postgres-repository.ts
- lucide-react
- resetMockDb
- cn
- toAppError
- data/types.ts
- invite-user.mjs
- vercel.json
- Revision v1.1 — EPIC 2 (2026-11-26)
- page.ts
- profile.test.ts
- e2e/helpers.ts
- Retro — TASK-046 MFA and one-time codes (2026-12-01)
- analytics/types.ts
- vitest
- conflict-exceptions.test.ts
- Steps
- login/actions.ts
- ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR
- provider.ts
- contract.test.ts
- sign-in-throttle.test.ts
- resolutions/types.ts
- accrual/route.ts
- request-form.tsx
- mock/store.ts
- profile/service.ts
- user-menu.tsx
- LeaveRepository
- openapi.ts
- /dev-tasks-planner
- resolutions/memory-store.ts
- balance-writers.test.ts
- auth.spec.ts
- leave-request.ts
- pagination/components.test.ts
- profile/actions.ts
- audit/page.tsx
- repository.ts
- AppError
- decide.test.ts
- ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox
- leave-calendar/memory-store.ts
- buildOpenApiDocument
- Project Instructions
- { carla, ben, maya, ana, jordan, priya, sam, lena, diego }
- resolutions/validation.ts
- { Vacation, Sick }
- analytics/service.ts
- offset.ts
- local-scripts.test.ts
- Retro — Day 0 scaffold (2026-11-24)
- ADR-LeaveTrack-E011 — HR Settings
- resolution-card.tsx
- calendar.test.ts
- ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash)
- table-nav.ts
- Retro — TASK-048 Analytics and balance graphs (2026-12-02)
- signInAs
- LeaveTrack UI glossary
- date-picker.mobile.spec.ts
- session-renewal.test.ts
- Postgres guards and backfills (learned in TASK-059)
- notifications/types.ts
- Steps
- next
- settings/service.ts
- app-shell.tsx
- tokens.test.ts
- list-filters.ts
- resolutions/postgres-store.ts
- mfa/service.ts
- seriousA11yViolations
- next.config.ts
- analytics/memory-store.ts
- Retro — TASK-075 CI coverage threshold (Done; signed off 2026-12-04)
- ADR-LeaveTrack-E012 — User Administration
- leave-calendar.spec.ts
- Retro — TASK-063 HR switch for two-step verification (2026-12-02)
- date-range-field.tsx
- AuthProvider
- e2e-supabase-harness.test.ts
- Retro — TASK-050 Search, filtering and keyset pagination (Done; signed off 2026-12-04)
- ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar
- action-errors.test.ts
- analytics/page.tsx
- ADR-LeaveTrack-E015 — Analytics and Balance Graphs
- Button
- reference-lists.test.ts
- dev-accounts.ts
- LeaveTrack UI — Design System
- mobile-nav.tsx
- holidays/route.test.ts
- schedule.ts
- ADR-LeaveTrack-E017 — Filtering and Keyset Pagination
- getSql
- users/actions.ts
- idle-session.spec.ts
- @playwright/test
- Coding Standards — LeaveTrack
- 2026-12-05-task-071-date-range-redesign.md
- roles.ts
- Retro — TASK-068 date picker, TASK-076 forms before ready (Done; Product Owner sign-off 2026-12-04)
- forms-before-ready.md
- resolutions/page.tsx
- ADR-LeaveTrack-E002 — Monthly Accrual: Idempotency, Catch-up, and Triggering
- notifications.test.ts
- settings/page.tsx
- Retro — TASK-077 unusual years on the leave request page (awaiting validation)
- ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts
- login-redirect.test.ts
- /scaffold
- ref_node_path
- Retro — TASK-070 navigation without full reloads (awaiting validation)
- zod
- propose.test.ts
- ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port
- TASK-073 — remaining tables (apply, 2026-12-05)
- ADR-LeaveTrack-E018 — Numbered Table Pages and Server-side Sorting
- set-task-status.mjs
- respond.test.ts
- work-requests/validation.ts
- ResolutionStore
- ADR-LeaveTrack-E016 — Leave Calendar, Charged Dates and Philippine Time
- Recharts in this app (learned in TASK-048)

## God Nodes (most connected - your core abstractions)
1. `AppError` - 179 edges
2. `vitest` - 148 edges
3. `cn()` - 141 edges
4. `next` - 127 edges
5. `getSession` - 111 edges
6. `Button()` - 106 edges
7. `ok()` - 86 edges
8. `lucide-react` - 81 edges
9. `createTestDb()` - 78 edges
10. `resetMockDb()` - 76 edges

## Surprising Connections (you probably didn't know these)
- `Decision` --references--> `POST()`  [INFERRED]
  docs/arch-docs/ADR-LeaveTrack-E002-Accrual-Idempotency.md → app/api/test/reset/route.ts
- `Recharts in this app (learned in TASK-048)` --references--> `ChartFrame()`  [INFERRED]
  knowledge/patterns/recharts-in-nextjs.md → components/analytics/chart-parts.tsx
- `Backlog (existing behaviour, not fixed in TASK-050)` --references--> `Badge()`  [INFERRED]
  knowledge/retros/2026-12-03-task-050-filtering.md → components/ui/badge.tsx
- `Measure layout only after it settles (from TASK-055)` --references--> `FormControl()`  [INFERRED]
  knowledge/patterns/implement-and-test.md → components/ui/form.tsx
- `Layout & breakpoints` --references--> `Sheet()`  [INFERRED]
  knowledge/design-system.md → components/ui/sheet.tsx

## Import Cycles
- None detected.

## Communities (201 total, 37 thin omitted)

### Community 0 - "Business Requirements Document — LeaveTrack v1.0"
Cohesion: 0.09
Nodes (21): Additional Functional Requirements, Additional Risks, Additional Stakeholder Concerns, Additional Success Criteria, Assumptions, Business Context, Business Requirements Document — LeaveTrack v1.0, Constraints (+13 more)

### Community 1 - "ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions"
Cohesion: 0.22
Nodes (5): ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions, Consequences, Context, Decision, Implementation note (TASK-029)

### Community 2 - "ADR-LeaveTrack-E001 — Auth & Session Strategy"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E001 — Auth & Session Strategy, Consequences, Context, Decision, Options Considered

### Community 3 - "Product Requirements Document — LeaveTrack v1.0"
Cohesion: 0.17
Nodes (11): Business Rules (EPIC 2), Non-Functional Requirements, Non-Functional Requirements (additions), Out of Scope, Out of Scope (additions), Product Requirements Document — LeaveTrack v1.0, Revision v1.1 — EPIC 2 (2026-11-26), User Roles (+3 more)

### Community 4 - "package.json"
Cohesion: 0.06
Nodes (34): description, engines, node, @commitlint/config-conventional, name, private, version, @axe-core/playwright (+26 more)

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
Nodes (25): dependencies, class-variance-authority, clsx, geist, @hookform/resolvers, lucide-react, next, pino (+17 more)

### Community 9 - "scripts"
Cohesion: 0.07
Nodes (29): scripts, build, db:check:local, db:migrate:local, db:push:hosted, db:reset, db:reset:local, db:seed:auth (+21 more)

### Community 10 - "components.json"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 11 - "repository-paging.test.ts"
Cohesion: 0.23
Nodes (14): at(), auditId(), Backend, eventId(), Fetch, load(), memoryBackend(), NewRequest (+6 more)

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

### Community 19 - "time.test.ts"
Cohesion: 0.32
Nodes (12): Decision, APP_TIME_ZONE, APP_TIME_ZONE_LABEL, formatPhtDate(), formatPhtDateTime(), instantMs(), phtDateFmt, phtDateOf() (+4 more)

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
Nodes (29): BalanceChart(), Row, shapedDot(), ChartLegend(), AXIS_TICK, ChartFrame(), GRID_STROKE, TooltipCard() (+21 more)

### Community 26 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Orient with your knowledge graph (if one exists), 2 — Load context in priority order, 3 — Output this summary, nothing else, 4 — Stop, Arguments, /evaluate, Steps

### Community 27 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Blast radius check, 2 — Write the implementation blueprint, 3 — State constraints, 4 — Stop and wait, /plan, Prerequisite, Steps

### Community 28 - "work-requests/actions.ts"
Cohesion: 0.15
Nodes (28): POST, POST, GET, POST, POST, POST, cancelWorkRequestAction(), decideWorkRequestAction() (+20 more)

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

### Community 36 - "identity-changes/memory-store.ts"
Cohesion: 0.09
Nodes (21): byId(), changeUser(), dbError(), find(), move(), nameOf(), OPEN, view() (+13 more)

### Community 37 - "(app)/layout.tsx"
Cohesion: 0.19
Nodes (15): AuthenticatedLayout(), metadata, RootLayout(), viewport, AppShell(), Toaster(), getPhotoStore(), htmlClassFor() (+7 more)

### Community 38 - "leave-calendar/service.ts"
Cohesion: 0.13
Nodes (29): addMonths(), DATE_RE, daysInMonth(), isoOf(), longDateLabel(), mondayIndex(), MONTH_NAMES, MONTH_RE (+21 more)

### Community 39 - "expire.test.ts"
Cohesion: 0.22
Nodes (20): resolutionTransitionAction(), ResolutionExpiryResult, runResolutionExpiry(), finalizeResolution(), reproposeResolution(), settle(), proposeResolution(), requireHr() (+12 more)

### Community 40 - "button.tsx"
Cohesion: 0.33
Nodes (6): AppError(), ForbiddenPage(), metadata, NotFound(), StatusScreen(), StatusScreenProps

### Community 41 - "Prove the test can fail (from TASK-010)"
Cohesion: 0.07
Nodes (26): "Authorize before any database access" — prove it with a repository spy (from TASK-015), Browser e2e recipe (from TASK-016), Changing tooling versions: diff the resolved config, measure before thresholding (from TASK-021), Check auth changes with a REAL sign-in, and suspect a stale `next dev` (found in TASK-043), Cross-cutting invariants: matrix + writer registry (from TASK-018), Defense in depth for "exactly once" writes (from TASK-014), e2e: switching users must unload the old pages first (found in TASK-061), Fail-closed configuration: test build time and runtime separately (from TASK-019) (+18 more)

### Community 42 - "leave-requests/business-days.test.ts"
Cohesion: 0.04
Nodes (100): daysBefore(), todayUtc(), req(), DayCountRule, LeaveRequest, toRequestView(), calendarDays(), CancelDeps (+92 more)

### Community 43 - "leave-calendar/types.ts"
Cohesion: 0.16
Nodes (25): CalendarPage(), DESCRIPTION, metadata, CalendarNav(), DayDetail(), dayNote(), LeaveEntry(), DayCell() (+17 more)

### Community 44 - "test"
Cohesion: 0.14
Nodes (5): OPERATIONS, expectLockedThenReady(), holdScripts(), test, context()

### Community 45 - "local-only.mjs"
Cohesion: 0.13
Nodes (25): TABLE_SORTS, postgres, listAllAuthUsers(), LOCAL_DEV_PASSWORD, main(), planSeed(), pushArgs(), assertLocal() (+17 more)

### Community 46 - "isWeekend"
Cohesion: 0.26
Nodes (11): businessDates(), businessDays(), isWeekend(), utc(), ChargeableLeave, HolidayHistory, leaveChargedDates(), leaveChargesDate() (+3 more)

### Community 48 - "env.ts"
Cohesion: 0.09
Nodes (21): notFound(), POST(), tokenMatches(), register(), DEPLOYED_APP_ENVS, DEPLOYED_VERCEL_ENVS, EnvSchema, isLocalUrl() (+13 more)

### Community 50 - "openapi.test.ts"
Cohesion: 0.08
Nodes (26): BalanceSummarySchema, ErrorCodeSchema, LeaveRequestViewSchema, ResolutionViewSchema, SessionTimingSchema, TeamRequestViewSchema, SessionTiming, AccrualResult (+18 more)

### Community 52 - "work-requests.test.ts"
Cohesion: 0.09
Nodes (21): assertNotAccrued(), dbError(), memoryPolicyStore, PolicyStore, RecoveryAboveRate, ScheduleOutcome, WithdrawOutcome, memoryWorkRequestStore (+13 more)

### Community 53 - "Database"
Cohesion: 0.06
Nodes (31): Accrual job (TASK-017), API documentation (TASK-057), Approvals (TASK-026), Balance history (TASK-029), Database, Day 1 hand-off notes, Environment, Holiday / rest day work (TASK-038 Phase B) (+23 more)

### Community 57 - "profile/page.tsx"
Cohesion: 0.14
Nodes (27): DashboardPage(), metadata, StatCard(), Loading(), EMAIL_NOTICE, metadata, ProfilePage(), metadata (+19 more)

### Community 58 - "createTestDb"
Cohesion: 0.06
Nodes (43): B30 — PGlite lifecycle and CI memory (2026-11-26), accrualRuns, leaveTypes, memoryNudgeStore, @electric-sql/pglite, before(), track, CASES (+35 more)

### Community 59 - "postgres-repository.ts"
Cohesion: 0.05
Nodes (65): applyRecoveries(), createPostgresAnalyticsStore(), AuditRow, auditViewOf(), createPostgresRepository(), listWorkRequests(), queueViewer(), workRequestsTable() (+57 more)

### Community 60 - "lucide-react"
Cohesion: 0.06
Nodes (81): BalancePage(), metadata, ApprovalQueue(), ApprovalQueueProps, BalanceHint(), ActionBadge(), AuditTable(), COLUMNS (+73 more)

### Community 62 - "resetMockDb"
Cohesion: 0.04
Nodes (88): applyRecoveries(), memoryAccrualStore, currentPeriod(), monthsToAccrue(), nextPeriod(), createPostgresAccrualStore(), AccrualDeps, MAX_CATCH_UP_MONTHS (+80 more)

### Community 63 - "cn"
Cohesion: 0.12
Nodes (28): NotificationBell(), UserAvatar(), features, Avatar(), AvatarBadge(), AvatarFallback(), AvatarGroup(), AvatarGroupCount() (+20 more)

### Community 64 - "toAppError"
Cohesion: 0.09
Nodes (40): POST, POST, decideLeaveRequestAction(), addHolidayAction(), removeHolidayAction(), run(), cancelLeaveRequestAction(), submitLeaveRequestAction() (+32 more)

### Community 66 - "data/types.ts"
Cohesion: 0.07
Nodes (36): Backlog (deferred, owner = Day 1 team), Backlog, Retro — TASK-072 numbered tables (awaiting validation), Validation (2026-12-05, by the implementing session: not independent), selectRepository(), AccrualRun, AuditEntryView, AuditEvent (+28 more)

### Community 67 - "invite-user.mjs"
Cohesion: 0.16
Nodes (13): @supabase/supabase-js, Email, inviteUser(), main(), MESSAGES, hostOf(), isLocalUrl(), Email (+5 more)

### Community 69 - "Revision v1.1 — EPIC 2 (2026-11-26)"
Cohesion: 0.12
Nodes (15): API Design (selected), Architecture Document — LeaveTrack v1.0, Considered and not adopted, Data Model, Data model additions (planned), Deployment changes, Deployment Topology, EPIC 2 decisions (adopted 2026-11-26) (+7 more)

### Community 70 - "page.ts"
Cohesion: 0.13
Nodes (27): compact(), listMine(), listQueue(), Paging, read(), CURSOR_KINDS, CursorKind, CursorPosition (+19 more)

### Community 71 - "profile.test.ts"
Cohesion: 0.11
Nodes (18): LEGACY_SESSION_COOKIES, SESSION_COOKIE, sessionCookieOptions(), mockAuthProvider, DEACTIVATED_MESSAGE, NOT_LINKED_MESSAGE, WritableJar, state (+10 more)

### Community 72 - "e2e/helpers.ts"
Cohesion: 0.23
Nodes (12): create(), weekday(), enlargeText(), expectNotUnderHeader(), expectSelectsNotClipped(), expectVisibleFocus(), focusedLabel(), focusIndicatorChange() (+4 more)

### Community 75 - "analytics/types.ts"
Cohesion: 0.15
Nodes (15): AnalyticsStore, ANALYTICS_SCOPES, AnalyticsLeaveType, AnalyticsMember, AnalyticsRaw, AnalyticsScope, ParamsSchema, ALLOWED_PEOPLE (+7 more)

### Community 76 - "vitest"
Cohesion: 0.04
Nodes (65): Backend standards, Time-shift probe: find tests that depend on today's date (from TASK-027), Test maintenance — weekday-dependent leave dates (2026-12-03), auditLog, BALANCE_ROWS, baseline(), holidays, LAST_ACCRUAL_AT (+57 more)

### Community 77 - "conflict-exceptions.test.ts"
Cohesion: 0.09
Nodes (24): Holiday, memoryHolidayStore, createPostgresHolidayStore(), Row, toHoliday(), HolidayStore, AddHolidayInput, Backend (+16 more)

### Community 79 - "Steps"
Cohesion: 0.22
Nodes (8): 0 — Run code review first, 1 — Gather context, 2 — Draft the PR, 3 — Push and open the PR, 4 — Output, /create-pr, Steps, When to use

### Community 80 - "login/actions.ts"
Cohesion: 0.10
Nodes (47): Security rules, changePasswordAction(), setPasswordAction(), dynamic, metadata, SetPasswordPage(), dynamic, ForgotPasswordPage() (+39 more)

### Community 81 - "ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR, Consequences, Context, Decision, Implementation note (TASK-026)

### Community 82 - "provider.ts"
Cohesion: 0.07
Nodes (29): CookieJar, CookieToSet, SESSION_MAX_AGE_SECONDS, AssuranceLevel, ChangePasswordResult, EmailChangeConfirmation, EmailLinkType, MfaResult (+21 more)

### Community 83 - "contract.test.ts"
Cohesion: 0.10
Nodes (21): AccrualResultSchema, CancelLeaveRequestResultSchema, DecideLeaveRequestResultSchema, EmployeeAuditHistorySchema, ErrorEnvelopeSchema, HealthSchema, MarkReadResultSchema, MyLeaveContextSchema (+13 more)

### Community 84 - "sign-in-throttle.test.ts"
Cohesion: 0.14
Nodes (21): digest(), MAX_FAILURES_PER_EMAIL, MAX_FAILURES_PER_IP, SIGN_IN_WINDOW_SECONDS, THROTTLED_MESSAGE, UNAVAILABLE_MESSAGE, createMemoryRateLimitStore(), globalForRateLimit (+13 more)

### Community 85 - "resolutions/types.ts"
Cohesion: 0.14
Nodes (18): MockRecovery, MockResolution, MockResolutionEvent, monthlyDeduction(), OPEN_RESOLUTION_STATUSES, RESOLUTION_EVENT_ACTIONS, RESOLUTION_GROUP_STATUSES, ResolutionEventAction (+10 more)

### Community 88 - "accrual/route.ts"
Cohesion: 0.11
Nodes (17): GET, handler(), POST, GET, handler, POST, GET, handler (+9 more)

### Community 89 - "request-form.tsx"
Cohesion: 0.08
Nodes (51): LoginState, HIGHLIGHTS, LoginPage(), metadata, NOTICES, signedOutNotice(), LoginForm(), LoginFormProps (+43 more)

### Community 90 - "mock/store.ts"
Cohesion: 0.07
Nodes (29): Implementation note (TASK-030), classifyWorkDate(), HOLIDAY, WORK_CLASSIFICATIONS, WorkClassification, leaveBalances, atomically(), createMockDb() (+21 more)

### Community 92 - "profile/service.ts"
Cohesion: 0.18
Nodes (11): ForgotPasswordState, getProfileStore(), memoryProfileStore, createPostgresProfileStore(), ChangePasswordDeps, WritableJar, WRONG_PASSWORD_MESSAGE, ProfileStore (+3 more)

### Community 93 - "user-menu.tsx"
Cohesion: 0.18
Nodes (16): setThemeAction(), THEME_LABEL, UserMenu(), UserMenuProps, DropdownMenu(), DropdownMenuCheckboxItem(), DropdownMenuContent(), DropdownMenuItem() (+8 more)

### Community 94 - "LeaveRepository"
Cohesion: 0.13
Nodes (10): LeaveRepository, IdentityChangeEventView, Notification, SortOf, TablePage, TableRequest, ResolutionGroup, ResolutionQueueRow (+2 more)

### Community 95 - "openapi.ts"
Cohesion: 0.07
Nodes (43): ComponentName, COOKIE, JsonSchema, STATUS_TEXT, adminUser, AuditEventSchema, AuditRequestRecordSchema, DecideWarningSchema (+35 more)

### Community 96 - "/dev-tasks-planner"
Cohesion: 0.12
Nodes (16): APPLY — Generate the CSV(s) programmatically, Arguments, /dev-tasks-planner, EVALUATE — Read the source material and the real repo state, Every `Blocked` row cites the exact reason and states the fallback, Every `Done` row states its own Day-1 forward path, Every task cites the project's own established patterns by name, not generic prose, File structure and exact schema (+8 more)

### Community 97 - "resolutions/memory-store.ts"
Cohesion: 0.14
Nodes (15): assertNoOpen(), event(), insertProposal(), memoryResolutionStore, failureToError(), cents(), checkSplit(), ExpireResult (+7 more)

### Community 98 - "balance-writers.test.ts"
Cohesion: 0.31
Nodes (8): appFiles, files(), MOCK_FIELD, normalise(), root, Table, writersOf(), writesTable()

### Community 99 - "auth.spec.ts"
Cohesion: 0.08
Nodes (33): RFC-6238, acceptInvite(), admin, anon, completeTwoStep(), DEV_NOTICE_TEXT, env, noSession (+25 more)

### Community 100 - "leave-request.ts"
Cohesion: 0.16
Nodes (15): bothDates(), DecisionInput, DecisionSchema, isDate(), LeaveRequestInput, LeaveRequestSchema, MAX_LENGTH_MESSAGE, maxLengthMessage() (+7 more)

### Community 102 - "pagination/components.test.ts"
Cohesion: 0.15
Nodes (21): ApprovalFilters(), AUDIT_DATE_NOTE, AuditFilters(), capital(), FilterDate(), FilterForm(), FilterSelect(), Pending (+13 more)

### Community 103 - "profile/actions.ts"
Cohesion: 0.07
Nodes (50): Ctx, DELETE, GET, NO_STORE, PUT, requireSession(), cancelIdentityChangeAction(), removePhotoAction() (+42 more)

### Community 104 - "audit/page.tsx"
Cohesion: 0.21
Nodes (14): AuditPage(), EVENT_SORTS, HISTORY_SORTS, loadHistory(), metadata, RESOLUTION_SORTS, HISTORY_TABS, HistoryTab (+6 more)

### Community 105 - "repository.ts"
Cohesion: 0.10
Nodes (32): Database, availableForRequest(), buildBalanceSummaries(), PendingRange, utcDay(), utcMonthBounds(), withinUtcDays(), hasKeepBothException() (+24 more)

### Community 106 - "AppError"
Cohesion: 0.06
Nodes (57): POST, GET, POST, POST, GET, NO_STORE, POST, PATCH (+49 more)

### Community 107 - "decide.test.ts"
Cohesion: 0.21
Nodes (10): ANA, audit(), balance(), BEN, CARLA, MAYA, R, requestRow() (+2 more)

### Community 108 - "ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox"
Cohesion: 0.25
Nodes (5): ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox, Consequences, Context, Decision, Implementation note (TASK-037) — in-app nudges; email split out to TASK-058

### Community 109 - "leave-calendar/memory-store.ts"
Cohesion: 0.29
Nodes (9): CalendarHoliday, monthStart(), memoryCalendarStore, createPostgresCalendarStore(), CalendarDeps, CalendarStore, CALENDAR_ENTRY_LIMIT, CalendarRaw (+1 more)

### Community 110 - "buildOpenApiDocument"
Cohesion: 0.32
Nodes (8): buildOpenApiDocument(), COMPONENTS, errors(), input(), parameters(), ref(), success(), without()

### Community 111 - "Project Instructions"
Cohesion: 0.22
Nodes (8): Codebase Exploration, Completion Summary, Graphify Integration, Implementation Guidelines, Project Context, Project Instructions, Project-Specific Decisions, Testing and Validation

### Community 113 - "resolutions/validation.ts"
Cohesion: 0.17
Nodes (10): days, DeclineResolutionSchema, FinalizeResolutionInput, FinalizeResolutionSchema, ProposeResolutionInput, ProposeResolutionSchema, ReproposeResolutionInput, ReproposeResolutionSchema (+2 more)

### Community 115 - "analytics/service.ts"
Cohesion: 0.24
Nodes (12): Backlog, Retro — TASK-049 Leave calendar (2026-12-02), balanceSummary(), days(), loadAnalytics(), MONTH_NAMES, monthKeys(), personSummary() (+4 more)

### Community 116 - "offset.ts"
Cohesion: 0.13
Nodes (37): HolidaysPage(), metadata, SORT_OPTIONS, metadata, NotificationsPage(), metadata, PayrollPage(), RECORD_SORTS (+29 more)

### Community 117 - "local-scripts.test.ts"
Cohesion: 0.10
Nodes (16): LOCAL_HOSTS, EXCLUDED_SERVICES, statusLines(), git(), ignored(), root, run(), SECRET_VALUES (+8 more)

### Community 118 - "Retro — Day 0 scaffold (2026-11-24)"
Cohesion: 0.33
Nodes (5): Coverage baseline (TASK-021, 2026-11-26), EPIC 2 planning (2026-11-26), Fixed in VALIDATE, Retro — Day 0 scaffold (2026-11-24), What went well

### Community 119 - "ADR-LeaveTrack-E011 — HR Settings"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E011 — HR Settings, Consequences, Context, Decision

### Community 120 - "resolution-card.tsx"
Cohesion: 0.14
Nodes (41): confirmAuthenticatorAction(), mfaDeps(), removeAuthenticatorAction(), turnOffTwoStepAction(), CancelRequestButton(), MfaSettings(), RemoveButton(), TurnOffButton() (+33 more)

### Community 121 - "calendar.test.ts"
Cohesion: 0.09
Nodes (22): addDays(), LIVE, memory(), NOT_LIVE, postgres(), Scenario, track, lastWeekday() (+14 more)

### Community 122 - "ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash)"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash), Consequences, Context, Decision

### Community 123 - "table-nav.ts"
Cohesion: 0.21
Nodes (12): ApprovalsPage(), metadata, SORT_OPTIONS, WORK_SORTS, PageSize(), Change, nextSort(), tableHref() (+4 more)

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
Nodes (26): getSessionSecret(), globalForSession, isClaims(), MAX_TOKEN_LENGTH, newSessionId(), SessionClaims, sign(), signSessionToken() (+18 more)

### Community 129 - "Postgres guards and backfills (learned in TASK-059)"
Cohesion: 0.22
Nodes (8): A BEFORE INSERT trigger sees the proposed row of an upsert, A rule across two tables: lock per owner, then check (TASK-060), JSON parameters and the `postgres` driver (TASK-045), Keyset pagination (TASK-050), Link an append-only table without an UPDATE, Never edit a migration once it may have run anywhere (TASK-040), Postgres guards and backfills (learned in TASK-059), Re-check under a lock: insert first, then lock

### Community 130 - "notifications/types.ts"
Cohesion: 0.06
Nodes (47): canDecide(), append(), writeConflictExceptionMemory(), writeRequestCancelledMemory(), writeRequestDecidedMemory(), writeRequestSubmittedMemory(), writeResolutionProposedMemory(), writeResolutionResponseMemory() (+39 more)

### Community 131 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Inspect changes, 2 — Stage deliberately, 3 — Write the commit message, 4 — Confirm, /commit, Steps, When to use

### Community 132 - "next"
Cohesion: 0.08
Nodes (51): GET, ASSETS, dynamic, GET, dynamic, GET, dynamic, GET (+43 more)

### Community 133 - "settings/service.ts"
Cohesion: 0.11
Nodes (24): labelOf(), numbered(), Value, requestPosition(), workRequestsTable(), cursorTs(), numbered(), SqlRow (+16 more)

### Community 134 - "app-shell.tsx"
Cohesion: 0.21
Nodes (11): AppShellProps, activeHref(), NAV_ITEMS, NavItem, navItemsFor(), REQUESTER_HREFS, GROUP_LABEL, SidebarNav() (+3 more)

### Community 135 - "tokens.test.ts"
Cohesion: 0.15
Nodes (12): Accessible date calendar (learned in TASK-060), Range selection (TASK-068), Showing more than one month (TASK-071), The month grid and list (learned in TASK-049), block(), contrast(), css, dark (+4 more)

### Community 136 - "list-filters.ts"
Cohesion: 0.21
Nodes (16): AUDIT_ACTIONS, action, compact(), cursor, date, first(), inverted(), parseAuditParams() (+8 more)

### Community 137 - "resolutions/postgres-store.ts"
Cohesion: 0.17
Nodes (14): writeResolutionProposed(), writeResolutionResponse(), asActor(), clampAmounts(), fromCents(), recoverySchedule(), toCents(), applyAmounts() (+6 more)

### Community 141 - "mfa/service.ts"
Cohesion: 0.09
Nodes (39): checkAuthenticatorCode(), SetPasswordState, requiresTotp(), totpSatisfied(), ProviderState, isSignInThrottled(), recordSignInFailure(), recordSignInSuccess() (+31 more)

### Community 142 - "seriousA11yViolations"
Cohesion: 0.23
Nodes (12): expectNoHorizontalOverflow(), expectTapTargets(), seriousA11yViolations(), checkPage(), checkPage(), FIXTURES, checkPage(), checkPage() (+4 more)

### Community 143 - "next.config.ts"
Cohesion: 0.50
Nodes (3): csp, nextConfig, securityHeaders

### Community 144 - "analytics/memory-store.ts"
Cohesion: 0.19
Nodes (7): memoryAnalyticsStore, year(), AnalyticsDeps, scopePeople(), SCOPES_FOR_ROLE, ViewScope, memory()

### Community 145 - "Retro — TASK-075 CI coverage threshold (Done; signed off 2026-12-04)"
Cohesion: 0.50
Nodes (3): Follow-ups (server actions still without tests), Independent review: sent back, then fixed, Retro — TASK-075 CI coverage threshold (Done; signed off 2026-12-04)

### Community 146 - "ADR-LeaveTrack-E012 — User Administration"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E012 — User Administration, Consequences, Context, Decision

### Community 147 - "leave-calendar.spec.ts"
Cohesion: 0.29
Nodes (4): future(), MONTHS, pickRange(), WEEKDAYS

### Community 149 - "date-range-field.tsx"
Cohesion: 0.13
Nodes (21): DateRangeField(), KEY, dayButtonLabel(), dayKind, dayKindLabel(), isoToLocalDate(), localDateToIso(), longDate() (+13 more)

### Community 150 - "AuthProvider"
Cohesion: 0.11
Nodes (10): An HR switch must not depend on per-request reads, Emailed codes, Enforce aal2 where the session is READ, not where it is minted, GoTrue refuses account changes at aal1 once a factor is verified, Removing several factors: the one this session used goes LAST, Supabase MFA: assurance levels and the app session (learned in TASK-046), Testing against a real stack, CookieIO (+2 more)

### Community 151 - "e2e-supabase-harness.test.ts"
Cohesion: 0.18
Nodes (10): accessTokenFromCookies(), TEST_EMAIL_DOMAIN, testEmail(), assertPortFree(), probePort(), local, @supabase/ssr, harnessDir (+2 more)

### Community 152 - "Retro — TASK-050 Search, filtering and keyset pagination (Done; signed off 2026-12-04)"
Cohesion: 0.18
Nodes (9): Backlog (existing behaviour, not fixed in TASK-050), Backlog from validation, Follow-ups, Found by validation, Independent review (2026-12-03, pr-verifier on ecc5856): PASS WITH ISSUES, Known limitation: signed-in pages need JavaScript, Retro — TASK-050 Search, filtering and keyset pagination (Done; signed off 2026-12-04), Test-run note: a "4.9 minute" timeout was the Mac sleeping (+1 more)

### Community 153 - "ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar, Consequences, Context, Decision

### Community 154 - "action-errors.test.ts"
Cohesion: 0.14
Nodes (11): getSession, input, service, appFiles, code(), files(), rel(), root (+3 more)

### Community 155 - "analytics/page.tsx"
Cohesion: 0.24
Nodes (10): AnalyticsPage(), DESCRIPTION, metadata, PersonPicker(), ViewLinks(), getAnalyticsDeps(), MONTH_NAMES, SHORT (+2 more)

### Community 156 - "ADR-LeaveTrack-E015 — Analytics and Balance Graphs"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E015 — Analytics and Balance Graphs, Consequences, Context, Decision

### Community 157 - "Button"
Cohesion: 0.11
Nodes (74): forgotPasswordAction(), DecisionDialog(), confirm(), handleOpenChange(), DecisionDialogProps, CodeInput(), EmailCodeForm(), ForgotPasswordForm() (+66 more)

### Community 159 - "reference-lists.test.ts"
Cohesion: 0.07
Nodes (42): ADR-LeaveTrack-E014 — Two-Step Verification (TOTP) and Emailed Sign-in Codes, Amendment — HR's master switch (TASK-063, 2026-12-02), Consequences, Context, Decision, User, TableList, byId() (+34 more)

### Community 160 - "dev-accounts.ts"
Cohesion: 0.25
Nodes (9): DEV_LOGIN_HOSTS, DevAccount, devLoginAccountsEnabled(), isDevLoginHost(), LOCAL_DEV_PASSWORD, RawEnv, ROLE_ORDER, ON (+1 more)

### Community 161 - "LeaveTrack UI — Design System"
Cohesion: 0.12
Nodes (15): Backlog, Color tokens, Components, Core, Dark theme (TASK-047), Iconography, Layout & breakpoints, Leave types (+7 more)

### Community 162 - "mobile-nav.tsx"
Cohesion: 0.33
Nodes (10): MobileNav(), Sheet(), SheetContent(), SheetDescription(), SheetFooter(), SheetHeader(), SheetOverlay(), SheetPortal() (+2 more)

### Community 164 - "holidays/route.test.ts"
Cohesion: 0.29
Nodes (5): addHoliday, getSession, HR, listHolidays, removeHoliday

### Community 165 - "schedule.ts"
Cohesion: 0.14
Nodes (21): POST, POST, expired, fail(), Failure, policyHistoryAction(), schedulePolicyAction(), withdrawPolicyAction() (+13 more)

### Community 166 - "ADR-LeaveTrack-E017 — Filtering and Keyset Pagination"
Cohesion: 0.25
Nodes (7): ADR-LeaveTrack-E017 — Filtering and Keyset Pagination, Context, Decision, Indexes (approved after measurement), Limitations, Real-driver precision check, What paging does and does not guarantee

### Community 167 - "getSql"
Cohesion: 0.13
Nodes (19): POST, PUT, GET, markNotificationsReadAction(), Driver, getSql(), globalForDb, wrap() (+11 more)

### Community 168 - "users/actions.ts"
Cohesion: 0.10
Nodes (25): POST, POST, PATCH, GET, POST, createUserAction(), deactivateUserAction(), decideIdentityChangeAction() (+17 more)

### Community 169 - "idle-session.spec.ts"
Cohesion: 0.38
Nodes (4): dialog(), expectDialogFits(), guardReady(), openSignedIn()

### Community 171 - "@playwright/test"
Cohesion: 0.24
Nodes (3): E2E_CRON_SECRET, mobile, @playwright/test

### Community 173 - "Coding Standards — LeaveTrack"
Cohesion: 0.18
Nodes (10): API route handlers, Coding Standards — LeaveTrack, Dependencies, Hard-won rules (from Day 0 VALIDATE), Logging, Next.js 16, Testing, TypeScript (+2 more)

### Community 175 - "roles.ts"
Cohesion: 0.11
Nodes (25): proxyCookieIO(), canAccess(), isPublicPath(), isRole(), matches(), NEVER_REDIRECT_TO, PUBLIC_PATHS, REDIRECT_BASES (+17 more)

### Community 176 - "Retro — TASK-068 date picker, TASK-076 forms before ready (Done; Product Owner sign-off 2026-12-04)"
Cohesion: 0.50
Nodes (3): Follow-up review (PASS WITH ISSUES), both findings fixed afterwards, Independent review (pr-verifier): PASS WITH ISSUES, findings 1–6 fixed afterwards, Retro — TASK-068 date picker, TASK-076 forms before ready (Done; Product Owner sign-off 2026-12-04)

### Community 178 - "resolutions/page.tsx"
Cohesion: 0.26
Nodes (10): declinedItems(), metadata, QUEUE_SORTS, ResolutionsPage(), SORTS, DeclinedItem, parseResolutionTab(), RESOLUTION_TABS (+2 more)

### Community 179 - "ADR-LeaveTrack-E002 — Monthly Accrual: Idempotency, Catch-up, and Triggering"
Cohesion: 0.29
Nodes (6): ADR-LeaveTrack-E002 — Monthly Accrual: Idempotency, Catch-up, and Triggering, Consequences, Context, Decision, Options considered, Policy changes vs catch-up

### Community 181 - "notifications.test.ts"
Cohesion: 0.22
Nodes (9): createPostgresNotificationReadStore(), memoryNotificationReadStore, NotificationReadStore, Backend, JORDAN_VACATION, memory(), postgres(), ROLE (+1 more)

### Community 182 - "settings/page.tsx"
Cohesion: 0.11
Nodes (20): AGENTS.md — LeaveTrack, Frontend standards, Git conventions, Project, Quality gates (must pass before merge), Stack, Task tracking, Where things go (+12 more)

### Community 183 - "Retro — TASK-077 unusual years on the leave request page (awaiting validation)"
Cohesion: 0.50
Nodes (3): Backlog (older than this task), Independent review: sent back, then fixed, Retro — TASK-077 unusual years on the leave request page (awaiting validation)

### Community 184 - "ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts, Consequences, Context, Decision

### Community 186 - "/scaffold"
Cohesion: 0.25
Nodes (7): APPLY — Generate the Complete Boilerplate, Ecosystem reference, EVALUATE — Understand the Architecture and Design, PLAN — Boilerplate + UI Shell + Project Rules, Prerequisites, /scaffold, VALIDATE — Validate Infrastructure + Design Fidelity

### Community 187 - "ref_node_path"
Cohesion: 0.08
Nodes (16): METRICS, rows, queries, scopeSource, source, dir, script, files() (+8 more)

### Community 188 - "Retro — TASK-070 navigation without full reloads (awaiting validation)"
Cohesion: 0.40
Nodes (4): Independent review: sent back, then fixed, Retro — TASK-070 navigation without full reloads (awaiting validation), Seen on Saturday 2026-12-05 (not part of these tasks), Short validation, 2026-12-05

### Community 189 - "zod"
Cohesion: 0.12
Nodes (14): DecideIdentityChangeSchema, firstName, lastName, OverrideNameSchema, reason, RequestIdentityChangeSchema, POLICY_MAX_MONTHS_AHEAD, SchedulePolicyInput (+6 more)

### Community 190 - "propose.test.ts"
Cohesion: 0.18
Nodes (11): memorySettingsStore, createPostgresSettingsStore(), Actor, Backend, HR, notifier, postgres(), start (+3 more)

### Community 191 - "ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port, Consequences, Context, Decision, Options considered

### Community 193 - "ADR-LeaveTrack-E018 — Numbered Table Pages and Server-side Sorting"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E018 — Numbered Table Pages and Server-side Sorting, Benchmark (AC5), Decision, Limits: an anchor is not a snapshot, TASK-073 (signed off by the Product Owner 2026-12-05; no independent validation)

### Community 194 - "set-task-status.mjs"
Cohesion: 0.20
Nodes (6): RFC-4180, matches, previous, STATUSES, [taskId, status, csvArg], temp

### Community 195 - "respond.test.ts"
Cohesion: 0.18
Nodes (10): Actor, Backend, HR, Ledger, memory(), notifier, postgres(), SAM (+2 more)

### Community 196 - "work-requests/validation.ts"
Cohesion: 0.22
Nodes (8): CONFLICT_DISPOSITIONS, WORK_COMPENSATIONS, DecideWorkRequestSchema, ProcessPayrollSchema, RecordConflictExceptionSchema, SubmitWorkRequestInput, SubmitWorkRequestSchema, WORK_REQUEST_MAX_DAYS_BACK

### Community 198 - "ADR-LeaveTrack-E016 — Leave Calendar, Charged Dates and Philippine Time"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E016 — Leave Calendar, Charged Dates and Philippine Time, Consequences, Context, Performance (measured, not assumed)

## Knowledge Gaps
- **1224 isolated node(s):** `@commitlint/config-conventional`, `uvx`, `nexus-mcp`, `semi`, `singleQuote` (+1219 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1562 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **37 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `session-renewal.test.ts`, `package.json`, `next`, `settings/service.ts`, `tokens.test.ts`, `list-filters.ts`, `resolutions/postgres-store.ts`, `repository-paging.test.ts`, `mfa/service.ts`, `time.test.ts`, `date-range-field.tsx`, `e2e-supabase-harness.test.ts`, `charts.test.ts`, `action-errors.test.ts`, `Button`, `reference-lists.test.ts`, `dev-accounts.ts`, `holidays/route.test.ts`, `schedule.ts`, `leave-calendar/service.ts`, `expire.test.ts`, `getSql`, `(app)/layout.tsx`, `leave-requests/business-days.test.ts`, `leave-calendar/types.ts`, `users/actions.ts`, `local-only.mjs`, `isWeekend`, `roles.ts`, `env.ts`, `openapi.test.ts`, `work-requests.test.ts`, `notifications.test.ts`, `login-redirect.test.ts`, `createTestDb`, `ref_node_path`, `postgres-repository.ts`, `lucide-react`, `resetMockDb`, `profile/page.tsx`, `toAppError`, `propose.test.ts`, `invite-user.mjs`, `respond.test.ts`, `page.ts`, `profile.test.ts`, `analytics/types.ts`, `conflict-exceptions.test.ts`, `provider.ts`, `contract.test.ts`, `sign-in-throttle.test.ts`, `accrual/route.ts`, `request-form.tsx`, `mock/store.ts`, `balance-writers.test.ts`, `leave-request.ts`, `pagination/components.test.ts`, `profile/actions.ts`, `repository.ts`, `AppError`, `decide.test.ts`, `offset.ts`, `local-scripts.test.ts`, `resolution-card.tsx`, `calendar.test.ts`?**
  _High betweenness centrality (0.134) - this node is a cross-community bridge._
- **Why does `next` connect `next` to `session-renewal.test.ts`, `package.json`, `app-shell.tsx`, `mfa/service.ts`, `next.config.ts`, `analytics/page.tsx`, `work-requests/actions.ts`, `holidays/route.test.ts`, `schedule.ts`, `(app)/layout.tsx`, `getSql`, `users/actions.ts`, `button.tsx`, `leave-calendar/types.ts`, `roles.ts`, `env.ts`, `resolutions/page.tsx`, `settings/page.tsx`, `profile/page.tsx`, `createTestDb`, `lucide-react`, `cn`, `toAppError`, `profile.test.ts`, `vitest`, `login/actions.ts`, `provider.ts`, `contract.test.ts`, `accrual/route.ts`, `request-form.tsx`, `user-menu.tsx`, `profile/actions.ts`, `audit/page.tsx`, `AppError`, `offset.ts`, `table-nav.ts`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Why does `AppError` connect `AppError` to `next`, `settings/service.ts`, `mfa/service.ts`, `work-requests/actions.ts`, `reference-lists.test.ts`, `holidays/route.test.ts`, `schedule.ts`, `getSql`, `users/actions.ts`, `expire.test.ts`, `leave-requests/business-days.test.ts`, `notifications.test.ts`, `resetMockDb`, `toAppError`, `page.ts`, `vitest`, `accrual/route.ts`, `profile/service.ts`, `resolutions/memory-store.ts`, `profile/actions.ts`, `decide.test.ts`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **What connects `@commitlint/config-conventional`, `uvx`, `nexus-mcp` to the rest of the system?**
  _1224 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Business Requirements Document — LeaveTrack v1.0` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.05714285714285714 - nodes in this community are weakly interconnected._
- **Should `Architecture Document — LeaveTrack v1.0` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._