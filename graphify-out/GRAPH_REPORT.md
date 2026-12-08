# Graph Report - leave-track  (2026-12-08)

## Corpus Check
- 737 files · ~380,409 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .csv 2, .toml 2)

## Summary
- 4099 nodes · 13874 edges · 216 communities (158 shown, 58 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 367 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2a90c1f8`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Business Requirements Document — LeaveTrack v1.0
- analytics/types.ts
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
- mock/store.ts
- Review Checklist
- Review Checklist
- Review Checklist
- Review Checklist
- Steps
- charts.test.ts
- Steps
- Steps
- profile/actions.ts
- .prettierrc.json
- pr-verifier.md
- Steps
- Steps
- nexus
- extends
- postcss.config.mjs
- users/page.tsx
- identity-changes/service.ts
- getSql
- time.ts
- roles.ts
- Prove the test can fail (from TASK-010)
- users/service.ts
- leave-calendar/types.ts
- action-limits.test.ts
- local-only.mjs
- policies/actions.ts
- repository.ts
- request-form.tsx
- identity-changes/memory-store.ts
- Database
- implement-api-route.md
- implement-ui-component.md
- write-migration.md
- getAuthProvider
- provider.ts
- vitest
- contract.test.ts
- isWeekend
- login/actions.ts
- work-requests/service.ts
- holidays/service.ts
- mfa-settings.tsx
- toAppError
- vercel.json
- Revision v1.1 — EPIC 2 (2026-11-26)
- postgres-repository.ts
- conflict-exceptions.test.ts
- test
- Retro — TASK-046 MFA and one-time codes (2026-12-01)
- repositories.ts
- data/types.ts
- profile.test.ts
- Steps
- AppError
- ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR
- leave-request.ts
- photos.test.ts
- Retro — Day 0 scaffold (2026-11-24)
- pagination/components.test.ts
- offset.ts
- notifications.test.ts
- LeaveTrack UI — Design System
- theme.ts
- leave-calendar.spec.ts
- openapi.ts
- /dev-tasks-planner
- decide.test.ts
- fullcalendar-view.tsx
- auth.spec.ts
- expected
- profile/index.ts
- work-request-list.tsx
- @playwright/test
- policy-dialog.tsx
- seriousA11yViolations
- openapi.test.ts
- page.ts
- e2e/helpers.ts
- next.config.ts
- Project Instructions
- { carla, ben, maya, ana, jordan, priya, sam, lena, diego }
- e2e-supabase-harness.test.ts
- { Vacation, Sick }
- reference-lists.test.ts
- Retro — TASK-068 date picker, TASK-076 forms before ready (Done; Product Owner sign-off 2026-12-04)
- repository-paging.test.ts
- audit/page.tsx
- ADR-LeaveTrack-E011 — HR Settings
- set-task-status.mjs
- support.ts
- ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash)
- LeaveRepository
- Retro — TASK-048 Analytics and balance graphs (2026-12-02)
- holidays/route.test.ts
- LeaveTrack UI glossary
- date-picker.mobile.spec.ts
- invite-user.mjs
- Postgres guards and backfills (learned in TASK-059)
- ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts
- work-requests.test.ts
- settings/route.test.ts
- cn
- loading-states.mobile.spec.ts
- ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar
- Button
- session-renewal.test.ts
- AuthProvider
- Steps
- identity-changes/postgres-store.ts
- ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions
- Retro — TASK-075 CI coverage threshold (Done; signed off 2026-12-04)
- ADR-LeaveTrack-E012 — User Administration
- date-range-field.tsx
- Retro — TASK-063 HR switch for two-step verification (2026-12-02)
- users/actions.ts
- analytics/page.tsx
- notifications/types.ts
- Retro — TASK-050 Search, filtering and keyset pagination (Done; signed off 2026-12-04)
- env.ts
- signInAs
- buildOpenApiDocument
- Retro — TASK-070 navigation without full reloads (awaiting validation)
- react
- leave-calendar/service.ts
- ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox
- profile/page.tsx
- calendar/page.tsx
- TASK-041 — nonce-based CSP and submit / decision rate limits
- ADR-LeaveTrack-E017 — Filtering and Keyset Pagination
- lucide-react
- ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port
- 2026-12-05-task-071-date-range-redesign.md
- Backlog
- mfa/index.ts
- forms-before-ready.md
- leave-calendar/memory-store.ts
- periods.ts
- analytics/service.ts
- idle-session.spec.ts
- Retro — TASK-077 unusual years on the leave request page (awaiting validation)
- Coding Standards — LeaveTrack
- work-requests/validation.ts
- AGENTS.md — LeaveTrack
- ADR-LeaveTrack-E002 — Monthly Accrual: Idempotency, Catch-up, and Triggering
- login-redirect.test.ts
- TASK-073 — remaining tables (apply, 2026-12-05)
- ADR-LeaveTrack-E018 — Numbered Table Pages and Server-side Sorting
- no-name-logic.test.ts
- local-scripts.test.ts
- Accessible date calendar (learned in TASK-060)
- tokens.test.ts
- ref_node_path
- instrumentation.ts
- describe

## God Nodes (most connected - your core abstractions)
1. `AppError` - 163 edges
2. `cn()` - 149 edges
3. `vitest` - 149 edges
4. `next` - 120 edges
5. `Button()` - 102 edges
6. `getSession` - 100 edges
7. `ok()` - 76 edges
8. `lucide-react` - 75 edges
9. `react` - 73 edges
10. `resetMockDb()` - 70 edges

## Surprising Connections (you probably didn't know these)
- `Decision` --references--> `POST()`  [INFERRED]
  docs/arch-docs/ADR-LeaveTrack-E002-Accrual-Idempotency.md → app/api/test/reset/route.ts
- `Backlog (existing behaviour, not fixed in TASK-050)` --references--> `Badge()`  [INFERRED]
  knowledge/retros/2026-12-03-task-050-filtering.md → components/ui/badge.tsx
- `Measure layout only after it settles (from TASK-055)` --references--> `FormControl()`  [INFERRED]
  knowledge/patterns/implement-and-test.md → components/ui/form.tsx
- `Layout & breakpoints` --references--> `Sheet()`  [INFERRED]
  knowledge/design-system.md → components/ui/sheet.tsx
- `Testing against a real stack` --references--> `isTestEmail()`  [INFERRED]
  knowledge/patterns/supabase-mfa-assurance.md → e2e-supabase/identities.ts

## Import Cycles
- None detected.

## Communities (216 total, 58 thin omitted)

### Community 0 - "Business Requirements Document — LeaveTrack v1.0"
Cohesion: 0.09
Nodes (21): Additional Functional Requirements, Additional Risks, Additional Stakeholder Concerns, Additional Success Criteria, Assumptions, Business Context, Business Requirements Document — LeaveTrack v1.0, Constraints (+13 more)

### Community 1 - "analytics/types.ts"
Cohesion: 0.15
Nodes (15): AnalyticsStore, ANALYTICS_SCOPES, AnalyticsLeaveType, AnalyticsMember, AnalyticsRaw, AnalyticsScope, ParamsSchema, parseAnalyticsParams() (+7 more)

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
Cohesion: 0.07
Nodes (30): dependencies, class-variance-authority, clsx, @fullcalendar/core, @fullcalendar/daygrid, @fullcalendar/interaction, @fullcalendar/list, @fullcalendar/react (+22 more)

### Community 9 - "scripts"
Cohesion: 0.07
Nodes (29): scripts, build, db:check:local, db:migrate:local, db:push:hosted, db:reset, db:reset:local, db:seed:auth (+21 more)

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

### Community 19 - "mock/store.ts"
Cohesion: 0.06
Nodes (46): memoryAccrualStore, currentPeriod(), MAX_CATCH_UP_MONTHS, runMonthlyAccrual(), AccrualOutcome, AccrualStore, AccrualTrigger, AccruedPeriod (+38 more)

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
Nodes (31): BalanceChart(), Row, shapedDot(), ChartLegend(), AXIS_TICK, ChartFrame(), GRID_STROKE, TooltipCard() (+23 more)

### Community 26 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Orient with your knowledge graph (if one exists), 2 — Load context in priority order, 3 — Output this summary, nothing else, 4 — Stop, Arguments, /evaluate, Steps

### Community 27 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Blast radius check, 2 — Write the implementation blueprint, 3 — State constraints, 4 — Stop and wait, /plan, Prerequisite, Steps

### Community 28 - "profile/actions.ts"
Cohesion: 0.09
Nodes (38): cancelIdentityChangeAction(), confirmAuthenticatorAction(), mfaDeps(), removeAuthenticatorAction(), run(), sendEmailConfirmationAction(), startAuthenticatorAction(), turnOffTwoStepAction() (+30 more)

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

### Community 36 - "users/page.tsx"
Cohesion: 0.14
Nodes (41): ApprovalsPage(), AuditPage(), loadHistory(), HolidaysPage(), metadata, SORT_OPTIONS, metadata, NotificationsPage() (+33 more)

### Community 37 - "identity-changes/service.ts"
Cohesion: 0.09
Nodes (36): memoryIdentityChangeStore, createPostgresIdentityChangeStore(), Actor, cancelIdentityChange(), confirmEmailChangeLink(), ConfirmLinkDeps, decideIdentityChange(), DEMO_EMAIL_MESSAGE (+28 more)

### Community 38 - "getSql"
Cohesion: 0.10
Nodes (25): GET, handler(), POST, GET, handler, POST, POST, markNotificationsReadAction() (+17 more)

### Community 39 - "time.ts"
Cohesion: 0.18
Nodes (21): Security rules, Decision, Backlog, Lessons, TASK-065 — business-rule clocks on Philippine Time (2026-12-08), What shipped, daysBefore(), auditRows() (+13 more)

### Community 40 - "roles.ts"
Cohesion: 0.09
Nodes (29): APPLY — Generate the Complete Boilerplate, Ecosystem reference, EVALUATE — Understand the Architecture and Design, PLAN — Boilerplate + UI Shell + Project Rules, Prerequisites, /scaffold, VALIDATE — Validate Infrastructure + Design Fidelity, Next.js 16 (+21 more)

### Community 41 - "Prove the test can fail (from TASK-010)"
Cohesion: 0.07
Nodes (28): DialogTrigger(), "Authorize before any database access" — prove it with a repository spy (from TASK-015), Browser e2e recipe (from TASK-016), Changing tooling versions: diff the resolved config, measure before thresholding (from TASK-021), Check auth changes with a REAL sign-in, and suspect a stale `next dev` (found in TASK-043), Cross-cutting invariants: matrix + writer registry (from TASK-018), Defense in depth for "exactly once" writes (from TASK-014), e2e: switching users must unload the old pages first (found in TASK-061) (+20 more)

### Community 42 - "users/service.ts"
Cohesion: 0.10
Nodes (28): User, EventRow, eventViewOf(), Row, toUser(), Tx, UserRow, userViewOf() (+20 more)

### Community 43 - "leave-calendar/types.ts"
Cohesion: 0.18
Nodes (16): DayDetail(), dayNote(), CalendarEvent, CalendarHolidayNote, calendarHref(), hrefFor(), CalendarDay, CalendarEntry (+8 more)

### Community 44 - "action-limits.test.ts"
Cohesion: 0.14
Nodes (17): ACTION_LIMITS, actionKey(), ActionKind, RATE_LIMITED_MESSAGE, createMemoryRateLimitStore(), globalForRateLimit, memoryRateLimitStore, createPostgresRateLimitStore() (+9 more)

### Community 45 - "local-only.mjs"
Cohesion: 0.13
Nodes (25): postgres, listAllAuthUsers(), LOCAL_DEV_PASSWORD, main(), planSeed(), pushArgs(), assertLocal(), exitWith() (+17 more)

### Community 46 - "policies/actions.ts"
Cohesion: 0.12
Nodes (24): POST, POST, expired, fail(), Failure, policyHistoryAction(), schedulePolicyAction(), withdrawPolicyAction() (+16 more)

### Community 48 - "repository.ts"
Cohesion: 0.08
Nodes (43): availableForRequest(), buildBalanceSummaries(), PendingRange, reservedDays(), addDays(), fromHundredths(), sumDays(), toHundredths() (+35 more)

### Community 50 - "request-form.tsx"
Cohesion: 0.10
Nodes (27): EMPTY, RequestForm(), handleSubmit(), RequestFormProps, shiftLocalDate(), FormControl(), FormDescription(), FormField() (+19 more)

### Community 52 - "identity-changes/memory-store.ts"
Cohesion: 0.13
Nodes (20): numbered(), Value, requestPosition(), workRequestsTable(), displayName(), byId(), changeUser(), dbError() (+12 more)

### Community 53 - "Database"
Cohesion: 0.06
Nodes (31): Accrual job (TASK-017), API documentation (TASK-057), Approvals (TASK-026), Balance history (TASK-029), Database, Day 1 hand-off notes, Environment, Holiday / rest day work (TASK-038 Phase B) (+23 more)

### Community 57 - "getAuthProvider"
Cohesion: 0.13
Nodes (27): ConfirmQuery, GET, SetPasswordPage(), forgotPasswordAction(), ForgotPasswordState, dynamic, ForgotPasswordPage(), metadata (+19 more)

### Community 58 - "provider.ts"
Cohesion: 0.07
Nodes (26): dynamic, metadata, CookieJar, CookieToSet, SESSION_MAX_AGE_SECONDS, AssuranceLevel, ChangePasswordResult, EmailChangeConfirmation (+18 more)

### Community 59 - "vitest"
Cohesion: 0.04
Nodes (78): B30 — PGlite lifecycle and CI memory (2026-11-26), Test maintenance — weekday-dependent leave dates (2026-12-03), TASK-081 retro — date-dependent tests failed on weekends, accrualRuns, auditLog, BALANCE_ROWS, baseline(), holidays (+70 more)

### Community 60 - "contract.test.ts"
Cohesion: 0.12
Nodes (17): CancelLeaveRequestResultSchema, DecideLeaveRequestResultSchema, EmployeeAuditHistorySchema, ErrorEnvelopeSchema, HealthSchema, MarkReadResultSchema, MyLeaveContextSchema, SubmitLeaveRequestResultSchema (+9 more)

### Community 62 - "isWeekend"
Cohesion: 0.26
Nodes (11): businessDates(), businessDays(), isWeekend(), utc(), ChargeableLeave, HolidayHistory, leaveChargedDates(), leaveChargesDate() (+3 more)

### Community 63 - "login/actions.ts"
Cohesion: 0.10
Nodes (47): changePasswordAction(), checkAuthenticatorCode(), setPasswordAction(), SetPasswordState, EmailCodeState, emailThrottle(), finishFirstFactor(), loginAction() (+39 more)

### Community 64 - "work-requests/service.ts"
Cohesion: 0.15
Nodes (26): POST, GET, POST, cancelWorkRequestAction(), decideWorkRequestAction(), processPayrollAction(), recordConflictExceptionAction(), run() (+18 more)

### Community 65 - "holidays/service.ts"
Cohesion: 0.33
Nodes (10): addHolidayAction(), removeHolidayAction(), run(), confirm(), remove(), getHolidayDeps(), addHoliday(), HolidayDeps (+2 more)

### Community 66 - "mfa-settings.tsx"
Cohesion: 0.16
Nodes (34): CancelRequestButton(), MfaSettings(), RemoveButton(), TurnOffButton(), ACTIVITY_EVENTS, IdleSessionGuard(), IdleSessionGuardProps, AlertDialog() (+26 more)

### Community 67 - "toAppError"
Cohesion: 0.07
Nodes (41): decideLeaveRequestAction(), cancelLeaveRequestAction(), submitLeaveRequestAction(), updateSettingAction(), ADR-LeaveTrack-E019 — Nonce-based CSP and Rate Limits for Submit and Decisions, Decision: limits on submit and decisions, Decision: nonce-based Content-Security-Policy, API additions (planned) (+33 more)

### Community 69 - "Revision v1.1 — EPIC 2 (2026-11-26)"
Cohesion: 0.12
Nodes (15): API Design (selected), Architecture Document — LeaveTrack v1.0, Considered and not adopted, Data Model, Data model additions (planned), Deployment changes, Deployment Topology, EPIC 2 decisions (adopted 2026-11-26) (+7 more)

### Community 70 - "postgres-repository.ts"
Cohesion: 0.04
Nodes (60): classifyWorkDate(), HOLIDAY, WORK_CLASSIFICATIONS, WorkClassification, AuditRow, auditViewOf(), listWorkRequests(), queueViewer() (+52 more)

### Community 71 - "conflict-exceptions.test.ts"
Cohesion: 0.06
Nodes (39): resetMockDb(), Holiday, calendarDays(), memoryHolidayStore, Row, HolidayStore, AddHolidayInput, actions (+31 more)

### Community 72 - "test"
Cohesion: 0.14
Nodes (4): OPERATIONS, expectLockedThenReady(), holdScripts(), test

### Community 75 - "repositories.ts"
Cohesion: 0.12
Nodes (24): selectRepository(), AUDIT_ACTIONS, AuditEventFilter, AuditHistoryFilter, BalanceSummary, EmployeeAuditHistory, MyRequestFilter, QueueFilter (+16 more)

### Community 76 - "data/types.ts"
Cohesion: 0.06
Nodes (35): delay(), mockSubmit(), ratesNow(), AccrualRun, AuditAction, AuditEvent, AuditLogEntry, AuditRequestRecord (+27 more)

### Community 77 - "profile.test.ts"
Cohesion: 0.10
Nodes (21): LEGACY_SESSION_COOKIES, SESSION_COOKIE, sessionCookieOptions(), mockAuthProvider, renewSessionToken(), DEACTIVATED_MESSAGE, NOT_LINKED_MESSAGE, renewSession() (+13 more)

### Community 79 - "Steps"
Cohesion: 0.22
Nodes (8): 0 — Run code review first, 1 — Gather context, 2 — Draft the PR, 3 — Push and open the PR, 4 — Output, /create-pr, Steps, When to use

### Community 80 - "AppError"
Cohesion: 0.10
Nodes (55): GET, POST, GET, POST, POST, GET, POST, POST (+47 more)

### Community 81 - "ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR, Consequences, Context, Decision, Implementation note (TASK-026)

### Community 82 - "leave-request.ts"
Cohesion: 0.18
Nodes (14): bothDates(), DecisionInput, DecisionSchema, isDate(), LeaveRequestSchema, MAX_LENGTH_MESSAGE, maxLengthMessage(), OVERLAP_MESSAGE (+6 more)

### Community 83 - "photos.test.ts"
Cohesion: 0.07
Nodes (48): Ctx, DELETE, GET, NO_STORE, PUT, requireSession(), removePhotoAction(), uploadPhotoAction() (+40 more)

### Community 85 - "Retro — Day 0 scaffold (2026-11-24)"
Cohesion: 0.33
Nodes (5): Coverage baseline (TASK-021, 2026-11-26), EPIC 2 planning (2026-11-26), Fixed in VALIDATE, Retro — Day 0 scaffold (2026-11-24), What went well

### Community 88 - "pagination/components.test.ts"
Cohesion: 0.16
Nodes (19): ApprovalFilters(), AUDIT_DATE_NOTE, AuditFilters(), capital(), FilterDate(), FilterForm(), FilterSelect(), SoftClear() (+11 more)

### Community 89 - "offset.ts"
Cohesion: 0.12
Nodes (25): metadata, SORT_OPTIONS, TABS, WORK_SORTS, metadata, RECORD_SORTS, TABS, WORK_SORTS (+17 more)

### Community 90 - "notifications.test.ts"
Cohesion: 0.04
Nodes (65): Backend standards, Implementation note (TASK-030), atomically(), DayCountRule, DecideLeaveRequestResult, SubmitLeaveRequestResult, Approver, decideLeaveRequest() (+57 more)

### Community 92 - "LeaveTrack UI — Design System"
Cohesion: 0.15
Nodes (12): Backlog, Color tokens, Core, Dark theme (TASK-047), Iconography, Layout & breakpoints, Leave types, LeaveTrack UI — Design System (+4 more)

### Community 93 - "theme.ts"
Cohesion: 0.17
Nodes (13): metadata, RootLayout(), viewport, Toaster(), htmlClassFor(), parseTheme(), Theme, THEME_COOKIE (+5 more)

### Community 94 - "leave-calendar.spec.ts"
Cohesion: 0.29
Nodes (4): future(), MONTHS, pickRange(), WEEKDAYS

### Community 95 - "openapi.ts"
Cohesion: 0.06
Nodes (52): ComponentName, COOKIE, JsonSchema, STATUS_TEXT, adminUser, AuditEventSchema, AuditRequestRecordSchema, epochSeconds (+44 more)

### Community 96 - "/dev-tasks-planner"
Cohesion: 0.12
Nodes (16): APPLY — Generate the CSV(s) programmatically, Arguments, /dev-tasks-planner, EVALUATE — Read the source material and the real repo state, Every `Blocked` row cites the exact reason and states the fallback, Every `Done` row states its own Day-1 forward path, Every task cites the project's own established patterns by name, not generic prose, File structure and exact schema (+8 more)

### Community 97 - "decide.test.ts"
Cohesion: 0.12
Nodes (14): ANA, audit(), balance(), BEN, CARLA, MAYA, R, requestRow() (+6 more)

### Community 98 - "fullcalendar-view.tsx"
Cohesion: 0.21
Nodes (12): EventBody(), FullCalendarView(), viewFor(), ViewType, leaveTypeMeta, CalendarLinkState, GRID_ENTRIES_PER_DAY, @fullcalendar/core (+4 more)

### Community 99 - "auth.spec.ts"
Cohesion: 0.08
Nodes (33): RFC-6238, acceptInvite(), admin, anon, completeTwoStep(), DEV_NOTICE_TEXT, env, noSession (+25 more)

### Community 100 - "expected"
Cohesion: 0.13
Nodes (15): added(), cents(), expected(), usageOf(), getSession, input, service, appFiles (+7 more)

### Community 102 - "profile/index.ts"
Cohesion: 0.44
Nodes (4): getProfileStore(), memoryProfileStore, createPostgresProfileStore(), ProfileStore

### Community 103 - "work-request-list.tsx"
Cohesion: 0.07
Nodes (73): ApprovalQueue(), ApprovalQueueProps, BalanceHint(), ActionBadge(), AuditTable(), COLUMNS, addedBy(), HolidayTable() (+65 more)

### Community 104 - "@playwright/test"
Cohesion: 0.24
Nodes (3): E2E_CRON_SECRET, mobile, @playwright/test

### Community 105 - "policy-dialog.tsx"
Cohesion: 0.08
Nodes (45): LoginState, LoginPage(), metadata, NOTICES, signedOutNotice(), LoginForm(), LoginFormProps, MockUserOption (+37 more)

### Community 106 - "seriousA11yViolations"
Cohesion: 0.21
Nodes (12): expectNoHorizontalOverflow(), expectTapTargets(), seriousA11yViolations(), userAction(), checkPage(), checkPage(), FIXTURES, checkPage() (+4 more)

### Community 107 - "openapi.test.ts"
Cohesion: 0.10
Nodes (20): AccrualResultSchema, BalanceSummarySchema, ErrorCodeSchema, LeaveRequestViewSchema, SessionTimingSchema, TeamRequestViewSchema, SessionTiming, REQUEST_STATUSES (+12 more)

### Community 108 - "page.ts"
Cohesion: 0.12
Nodes (28): compact(), listMine(), listQueue(), Paging, read(), CURSOR_KINDS, CursorKind, CursorPosition (+20 more)

### Community 109 - "e2e/helpers.ts"
Cohesion: 0.23
Nodes (11): PAGES, enlargeText(), expectNotUnderHeader(), expectSelectsNotClipped(), expectVisibleFocus(), focusedLabel(), focusIndicatorChange(), Role (+3 more)

### Community 111 - "Project Instructions"
Cohesion: 0.22
Nodes (8): Codebase Exploration, Completion Summary, Graphify Integration, Implementation Guidelines, Project Context, Project Instructions, Project-Specific Decisions, Testing and Validation

### Community 113 - "e2e-supabase-harness.test.ts"
Cohesion: 0.14
Nodes (13): accessTokenFromCookies(), TEST_EMAIL_DOMAIN, testEmail(), assertPortFree(), probePort(), local, @supabase/ssr, harnessDir (+5 more)

### Community 115 - "reference-lists.test.ts"
Cohesion: 0.12
Nodes (20): labelOf(), TABLE_SORTS, TableList, formatSettingValue(), memorySettingsStore, ChangeRow, SETTING_CHANGES_LIMIT, SettingsDeps (+12 more)

### Community 116 - "Retro — TASK-068 date picker, TASK-076 forms before ready (Done; Product Owner sign-off 2026-12-04)"
Cohesion: 0.50
Nodes (3): Follow-up review (PASS WITH ISSUES), both findings fixed afterwards, Independent review (pr-verifier): PASS WITH ISSUES, findings 1–6 fixed afterwards, Retro — TASK-068 date picker, TASK-076 forms before ready (Done; Product Owner sign-off 2026-12-04)

### Community 117 - "repository-paging.test.ts"
Cohesion: 0.25
Nodes (10): req(), at(), auditId(), Backend, Fetch, load(), memoryBackend(), NewRequest (+2 more)

### Community 118 - "audit/page.tsx"
Cohesion: 0.22
Nodes (7): EVENT_SORTS, HISTORY_SORTS, metadata, TABS, HISTORY_TABS, HistoryTab, TABS

### Community 119 - "ADR-LeaveTrack-E011 — HR Settings"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E011 — HR Settings, Consequences, Context, Decision

### Community 120 - "set-task-status.mjs"
Cohesion: 0.20
Nodes (6): RFC-4180, matches, previous, STATUSES, [taskId, status, csvArg], temp

### Community 121 - "support.ts"
Cohesion: 0.09
Nodes (27): addDays(), isoOf(), LIVE, memory(), NOT_LIVE, postgres(), Scenario, track (+19 more)

### Community 122 - "ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash)"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash), Consequences, Context, Decision

### Community 123 - "LeaveRepository"
Cohesion: 0.07
Nodes (24): ADR-LeaveTrack-E015 — Analytics and Balance Graphs, Consequences, Context, Decision, Backlog (deferred, owner = Day 1 team), LeaveRepository, AuditEntryView, AuditFilter (+16 more)

### Community 125 - "holidays/route.test.ts"
Cohesion: 0.29
Nodes (5): addHoliday, getSession, HR, listHolidays, removeHoliday

### Community 126 - "LeaveTrack UI glossary"
Cohesion: 0.14
Nodes (13): Analytics (TASK-048), Calendar (TASK-049), Date picker and form readiness (TASK-068, TASK-076), Filtering and paging (TASK-050), Identity changes and photos (TASK-045), LeaveTrack UI glossary, Profile (TASK-044), Settings names (TASK-040) (+5 more)

### Community 127 - "date-picker.mobile.spec.ts"
Cohesion: 0.11
Nodes (20): ADR-LeaveTrack-E013 — Identity Changes, Profile Photos and Requester Pages, Consequences, Context, Decision, base, crashed(), day(), dayName() (+12 more)

### Community 128 - "invite-user.mjs"
Cohesion: 0.16
Nodes (13): @supabase/supabase-js, Email, inviteUser(), main(), MESSAGES, hostOf(), isLocalUrl(), Email (+5 more)

### Community 129 - "Postgres guards and backfills (learned in TASK-059)"
Cohesion: 0.22
Nodes (8): A BEFORE INSERT trigger sees the proposed row of an upsert, A rule across two tables: lock per owner, then check (TASK-060), JSON parameters and the `postgres` driver (TASK-045), Keyset pagination (TASK-050), Link an append-only table without an UPDATE, Never edit a migration once it may have run anywhere (TASK-040), Postgres guards and backfills (learned in TASK-059), Re-check under a lock: insert first, then lock

### Community 130 - "ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts, Consequences, Context, Decision

### Community 131 - "work-requests.test.ts"
Cohesion: 0.06
Nodes (70): createPostgresAccrualStore(), createPostgresAnalyticsStore(), createPostgresRepository(), CancelLeaveRequestResult, SqlClient, toNumber(), createPostgresHolidayStore(), cancelLeaveRequest() (+62 more)

### Community 132 - "settings/route.test.ts"
Cohesion: 0.40
Nodes (3): ctx, getSession, svc

### Community 133 - "cn"
Cohesion: 0.06
Nodes (61): setThemeAction(), AppShell(), AppShellProps, Brand(), BalanceChip, HeaderActions(), GROUP_LABEL, HeaderBar() (+53 more)

### Community 134 - "loading-states.mobile.spec.ts"
Cohesion: 0.28
Nodes (6): COMMON, openPageSoftly(), PAGES, slowPageData(), VIEWPORTS, watchLayoutShift()

### Community 135 - "ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar, Consequences, Context, Decision

### Community 136 - "Button"
Cohesion: 0.15
Nodes (51): requestIdentityChangeAction(), decideIdentityChangeAction(), DecisionDialog(), confirm(), handleOpenChange(), DecisionDialogProps, ForgotPasswordForm(), MfaChallengeForm() (+43 more)

### Community 137 - "session-renewal.test.ts"
Cohesion: 0.08
Nodes (33): HEARTBEAT_INTERVAL_SECONDS, HEARTBEAT_PATH, sessionPolicy, shouldRenew(), TOUCH_INTERVAL_SECONDS, WARNING_SECONDS, getSessionSecret(), globalForSession (+25 more)

### Community 141 - "AuthProvider"
Cohesion: 0.07
Nodes (21): ADR-LeaveTrack-E004 — Real Authentication: Supabase Auth with signed sessions, Consequences, Context, Decision, Options considered, ADR-LeaveTrack-E014 — Two-Step Verification (TOTP) and Emailed Sign-in Codes, Amendment — HR's master switch (TASK-063, 2026-12-02), Consequences (+13 more)

### Community 142 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Inspect changes, 2 — Stage deliberately, 3 — Write the commit message, 4 — Confirm, /commit, Steps, When to use

### Community 143 - "identity-changes/postgres-store.ts"
Cohesion: 0.13
Nodes (15): cursorTs(), numbered(), SqlRow, EventRow, lockRequest(), Row, toRequest(), toView() (+7 more)

### Community 144 - "ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions, Consequences, Context, Decision, Implementation note (TASK-029)

### Community 145 - "Retro — TASK-075 CI coverage threshold (Done; signed off 2026-12-04)"
Cohesion: 0.50
Nodes (3): Follow-ups (server actions still without tests), Independent review: sent back, then fixed, Retro — TASK-075 CI coverage threshold (Done; signed off 2026-12-04)

### Community 146 - "ADR-LeaveTrack-E012 — User Administration"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E012 — User Administration, Consequences, Context, Decision

### Community 147 - "date-range-field.tsx"
Cohesion: 0.21
Nodes (15): DateRangeField(), KEY, CalendarHoliday, dayButtonLabel(), dayKind, dayKindLabel(), isoToLocalDate(), localDateToIso() (+7 more)

### Community 149 - "users/actions.ts"
Cohesion: 0.10
Nodes (24): createUserAction(), deactivateUserAction(), overrideNameAction(), reactivateUserAction(), resetAuthenticatorAction(), run(), updateUserAction(), submit() (+16 more)

### Community 150 - "analytics/page.tsx"
Cohesion: 0.15
Nodes (12): AnalyticsPage(), DESCRIPTION, metadata, PersonPicker(), YearLinks(), getAnalyticsDeps(), memoryAnalyticsStore, year() (+4 more)

### Community 151 - "notifications/types.ts"
Cohesion: 0.07
Nodes (35): ACCRUAL_DUE_BY_DAY, APPROVAL_NUDGE_AFTER_DAYS, memoryNudgeStore, nudgeClock(), NudgeDeps, NudgeResult, NudgeStore, createPostgresNudgeStore() (+27 more)

### Community 152 - "Retro — TASK-050 Search, filtering and keyset pagination (Done; signed off 2026-12-04)"
Cohesion: 0.18
Nodes (9): Backlog (existing behaviour, not fixed in TASK-050), Backlog from validation, Follow-ups, Found by validation, Independent review (2026-12-03, pr-verifier on ecc5856): PASS WITH ISSUES, Known limitation: signed-in pages need JavaScript, Retro — TASK-050 Search, filtering and keyset pagination (Done; signed off 2026-12-04), Test-run note: a "4.9 minute" timeout was the Mac sleeping (+1 more)

### Community 153 - "env.ts"
Cohesion: 0.07
Nodes (32): ASSETS, dynamic, GET, dynamic, GET, dynamic, GET, dynamic (+24 more)

### Community 154 - "signInAs"
Cohesion: 0.15
Nodes (13): approvedLeave(), weekday(), cal(), chips(), FOUR, leaveOn(), weekday(), Who (+5 more)

### Community 155 - "buildOpenApiDocument"
Cohesion: 0.32
Nodes (8): buildOpenApiDocument(), COMPONENTS, errors(), input(), parameters(), ref(), success(), without()

### Community 157 - "Retro — TASK-070 navigation without full reloads (awaiting validation)"
Cohesion: 0.40
Nodes (4): Independent review: sent back, then fixed, Retro — TASK-070 navigation without full reloads (awaiting validation), Seen on Saturday 2026-12-05 (not part of these tasks), Short validation, 2026-12-05

### Community 159 - "react"
Cohesion: 0.14
Nodes (23): CodeInput(), EmailCodeForm(), grouped(), TotpSetup(), TotpSetupProps, Pending, SoftForm(), Field (+15 more)

### Community 160 - "leave-calendar/service.ts"
Cohesion: 0.10
Nodes (33): ADR-LeaveTrack-E021 — FullCalendar, URL-driven Tabs and the Role-themed Shell, Consequences, Decision, addMonths(), DATE_RE, daysInMonth(), longDateLabel(), mondayIndex() (+25 more)

### Community 161 - "ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox"
Cohesion: 0.25
Nodes (5): ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox, Consequences, Context, Decision, Implementation note (TASK-037) — in-app nudges; email split out to TASK-058

### Community 162 - "profile/page.tsx"
Cohesion: 0.14
Nodes (32): BalancePage(), metadata, DashboardPage(), metadata, StatCard(), AuthenticatedLayout(), EMAIL_NOTICE, metadata (+24 more)

### Community 164 - "calendar/page.tsx"
Cohesion: 0.26
Nodes (12): CalendarPage(), DESCRIPTION, metadata, listHref(), Tabs(), TabsContent(), TabsList(), TabsTrigger() (+4 more)

### Community 165 - "TASK-041 — nonce-based CSP and submit / decision rate limits"
Cohesion: 0.50
Nodes (3): Backlog, Patterns worth keeping, TASK-041 — nonce-based CSP and submit / decision rate limits

### Community 166 - "ADR-LeaveTrack-E017 — Filtering and Keyset Pagination"
Cohesion: 0.25
Nodes (7): ADR-LeaveTrack-E017 — Filtering and Keyset Pagination, Context, Decision, Indexes (approved after measurement), Limitations, Real-driver precision check, What paging does and does not guarantee

### Community 167 - "lucide-react"
Cohesion: 0.16
Nodes (14): AppError(), ForbiddenPage(), metadata, NotFound(), PublicLayout(), AuthBackdrop(), CARDS, NAV_ROWS (+6 more)

### Community 169 - "ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port, Consequences, Context, Decision, Options considered

### Community 175 - "Backlog"
Cohesion: 0.50
Nodes (3): Backlog, Retro — TASK-072 numbered tables (awaiting validation), Validation (2026-12-05, by the implementing session: not independent)

### Community 176 - "mfa/index.ts"
Cohesion: 0.14
Nodes (19): ADR-LeaveTrack-E020 — HR resets a lost authenticator from the app, Alternatives not taken, Consequences, Decision, Problem, admin(), deleteFactor(), listFactors() (+11 more)

### Community 178 - "leave-calendar/memory-store.ts"
Cohesion: 0.23
Nodes (12): monthEnd(), monthStart(), getCalendarDeps(), memoryCalendarStore, createPostgresCalendarStore(), CalendarDeps, CalendarStore, CALENDAR_ENTRY_LIMIT (+4 more)

### Community 181 - "analytics/service.ts"
Cohesion: 0.11
Nodes (21): ADR-LeaveTrack-E016 — Leave Calendar, Charged Dates and Philippine Time, Consequences, Context, Performance (measured, not assumed), ADR-LeaveTrack-E022 — Over-balance days become unpaid automatically (TASK-084), Consequences, Context, Decision (+13 more)

### Community 182 - "idle-session.spec.ts"
Cohesion: 0.38
Nodes (4): dialog(), expectDialogFits(), guardReady(), openSignedIn()

### Community 183 - "Retro — TASK-077 unusual years on the leave request page (awaiting validation)"
Cohesion: 0.50
Nodes (3): Backlog (older than this task), Independent review: sent back, then fixed, Retro — TASK-077 unusual years on the leave request page (awaiting validation)

### Community 184 - "Coding Standards — LeaveTrack"
Cohesion: 0.18
Nodes (10): API route handlers, Coding Standards — LeaveTrack, Database, Dependencies, Hard-won rules (from Day 0 VALIDATE), Logging, Testing, TypeScript (+2 more)

### Community 186 - "work-requests/validation.ts"
Cohesion: 0.22
Nodes (8): CONFLICT_DISPOSITIONS, WORK_COMPENSATIONS, DecideWorkRequestSchema, ProcessPayrollSchema, RecordConflictExceptionSchema, SubmitWorkRequestInput, SubmitWorkRequestSchema, WORK_REQUEST_MAX_DAYS_BACK

### Community 187 - "AGENTS.md — LeaveTrack"
Cohesion: 0.22
Nodes (8): AGENTS.md — LeaveTrack, Frontend standards, Git conventions, Project, Quality gates (must pass before merge), Stack, Task tracking, Where things go

### Community 188 - "ADR-LeaveTrack-E002 — Monthly Accrual: Idempotency, Catch-up, and Triggering"
Cohesion: 0.29
Nodes (6): ADR-LeaveTrack-E002 — Monthly Accrual: Idempotency, Catch-up, and Triggering, Consequences, Context, Decision, Options considered, Policy changes vs catch-up

### Community 193 - "ADR-LeaveTrack-E018 — Numbered Table Pages and Server-side Sorting"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E018 — Numbered Table Pages and Server-side Sorting, Benchmark (AC5), Decision, Limits: an anchor is not a snapshot, TASK-073 (signed off by the Product Owner 2026-12-05; no independent validation)

### Community 194 - "no-name-logic.test.ts"
Cohesion: 0.40
Nodes (3): appFiles, files(), root

### Community 195 - "local-scripts.test.ts"
Cohesion: 0.14
Nodes (10): LOCAL_HOSTS, dir, script, run(), SECRET_VALUES, stub, stub, LOCAL_STATUS (+2 more)

### Community 197 - "Accessible date calendar (learned in TASK-060)"
Cohesion: 0.40
Nodes (4): Accessible date calendar (learned in TASK-060), Range selection (TASK-068), Showing more than one month (TASK-071), The month grid and list (learned in TASK-049)

### Community 199 - "tokens.test.ts"
Cohesion: 0.29
Nodes (7): contrast(), css, dark, light, luminance(), PAIRS, systemDark

### Community 204 - "ref_node_path"
Cohesion: 0.06
Nodes (23): METRICS, rows, queries, scopeSource, source, files(), root, folders() (+15 more)

### Community 205 - "instrumentation.ts"
Cohesion: 0.38
Nodes (3): register(), assertEnvOrExit(), register()

### Community 211 - "describe"
Cohesion: 0.25
Nodes (6): describe(), Tests must not depend on each other (learned in TASK-079), Backlog / open, Evidence, TASK-079 retro — order-dependent unit tests, What happened

## Knowledge Gaps
- **1200 isolated node(s):** `@commitlint/config-conventional`, `uvx`, `nexus-mcp`, `semi`, `singleQuote` (+1195 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1562 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **58 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `invite-user.mjs`, `analytics/types.ts`, `work-requests.test.ts`, `package.json`, `cn`, `settings/route.test.ts`, `session-renewal.test.ts`, `mock/store.ts`, `date-range-field.tsx`, `users/actions.ts`, `notifications/types.ts`, `env.ts`, `charts.test.ts`, `profile/actions.ts`, `react`, `leave-calendar/service.ts`, `users/page.tsx`, `identity-changes/service.ts`, `getSql`, `lucide-react`, `time.ts`, `roles.ts`, `leave-calendar/types.ts`, `action-limits.test.ts`, `local-only.mjs`, `policies/actions.ts`, `repository.ts`, `request-form.tsx`, `periods.ts`, `provider.ts`, `contract.test.ts`, `login-redirect.test.ts`, `isWeekend`, `login/actions.ts`, `no-name-logic.test.ts`, `local-scripts.test.ts`, `toAppError`, `mfa-settings.tsx`, `postgres-repository.ts`, `conflict-exceptions.test.ts`, `tokens.test.ts`, `repositories.ts`, `ref_node_path`, `profile.test.ts`, `instrumentation.ts`, `data/types.ts`, `AppError`, `leave-request.ts`, `photos.test.ts`, `pagination/components.test.ts`, `notifications.test.ts`, `theme.ts`, `decide.test.ts`, `expected`, `work-request-list.tsx`, `policy-dialog.tsx`, `openapi.test.ts`, `page.ts`, `e2e-supabase-harness.test.ts`, `reference-lists.test.ts`, `repository-paging.test.ts`, `audit/page.tsx`, `support.ts`, `holidays/route.test.ts`?**
  _High betweenness centrality (0.130) - this node is a cross-community bridge._
- **Why does `next` connect `AppError` to `package.json`, `cn`, `settings/route.test.ts`, `session-renewal.test.ts`, `Skeleton`, `mock/store.ts`, `users/actions.ts`, `analytics/page.tsx`, `env.ts`, `profile/actions.ts`, `react`, `profile/page.tsx`, `calendar/page.tsx`, `users/page.tsx`, `getSql`, `lucide-react`, `roles.ts`, `leave-calendar/types.ts`, `policies/actions.ts`, `getAuthProvider`, `provider.ts`, `vitest`, `contract.test.ts`, `login/actions.ts`, `work-requests/service.ts`, `holidays/service.ts`, `toAppError`, `profile.test.ts`, `app/page.tsx`, `photos.test.ts`, `offset.ts`, `theme.ts`, `decide.test.ts`, `fullcalendar-view.tsx`, `work-request-list.tsx`, `policy-dialog.tsx`, `next.config.ts`, `audit/page.tsx`, `holidays/route.test.ts`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._
- **Why does `AppError` connect `AppError` to `work-requests.test.ts`, `settings/route.test.ts`, `Button`, `mock/store.ts`, `users/actions.ts`, `profile/actions.ts`, `users/page.tsx`, `identity-changes/service.ts`, `getSql`, `users/service.ts`, `action-limits.test.ts`, `policies/actions.ts`, `mfa/index.ts`, `getAuthProvider`, `vitest`, `login/actions.ts`, `work-requests/service.ts`, `holidays/service.ts`, `toAppError`, `photos.test.ts`, `notifications.test.ts`, `decide.test.ts`, `page.ts`, `reference-lists.test.ts`, `holidays/route.test.ts`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `Button()` (e.g. with `Loading skeletons that match the page (TASK-069)` and `What went well`) actually correct?**
  _`Button()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `@commitlint/config-conventional`, `uvx`, `nexus-mcp` to the rest of the system?**
  _1200 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Business Requirements Document — LeaveTrack v1.0` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.05714285714285714 - nodes in this community are weakly interconnected._