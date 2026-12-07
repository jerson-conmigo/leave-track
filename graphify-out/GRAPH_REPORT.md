# Graph Report - leave-track  (2026-12-07)

## Corpus Check
- 743 files · ~396,488 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .csv 2, .toml 2)

## Summary
- 4221 nodes · 14765 edges · 192 communities (158 shown, 34 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 371 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `71e87e48`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Business Requirements Document — LeaveTrack v1.0
- conflict-exceptions.test.ts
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
- lucide-react
- Review Checklist
- Review Checklist
- Review Checklist
- Review Checklist
- Steps
- charts.test.ts
- Steps
- Steps
- getSession
- .prettierrc.json
- pr-verifier.md
- Steps
- Steps
- nexus
- extends
- postcss.config.mjs
- vitest
- cn
- leave-calendar/service.ts
- propose.test.ts
- work-requests/postgres-store.ts
- Prove the test can fail (from TASK-010)
- respond.test.ts
- leave-calendar/types.ts
- next
- local-scripts.test.ts
- provider.ts
- policy-dialog.tsx
- openapi.test.ts
- TASK-079 retro — order-dependent unit tests
- Database
- implement-api-route.md
- implement-ui-component.md
- write-migration.md
- users/actions.ts
- roles.ts
- postgres-repository.ts
- mock/store.ts
- work-requests.test.ts
- repositories.ts
- leave-request.ts
- reference-lists.test.ts
- invite-user.mjs
- vercel.json
- Revision v1.1 — EPIC 2 (2026-11-26)
- page.ts
- balance.ts
- test
- Retro — TASK-046 MFA and one-time codes (2026-12-01)
- analytics/page.tsx
- repository.ts
- session.ts
- Steps
- login/actions.ts
- ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR
- cookie-io.ts
- LeaveRepository
- store.test.ts
- env.ts
- AppError
- request-form.tsx
- data/types.ts
- LeaveTrack UI — Design System
- db/helpers.ts
- holidays/service.test.ts
- openapi.ts
- /dev-tasks-planner
- contract.test.ts
- dev-accounts.ts
- auth.spec.ts
- getAuthProvider
- pagination/components.test.ts
- @playwright/test
- PageHeader
- expected
- ok
- balance-writers.test.ts
- ref_node_child_process
- settings/service.ts
- forbidden/page.tsx
- Project Instructions
- { carla, ben, maya, ana, jordan, priya, sam, lena, diego }
- profile/page.tsx
- { Vacation, Sick }
- ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts
- offset.ts
- ref_node_path
- enlargeText
- ADR-LeaveTrack-E011 — HR Settings
- resolution-card.tsx
- support.ts
- ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash)
- resolutions/validation.ts
- Retro — TASK-048 Analytics and balance graphs (2026-12-02)
- signInAs
- LeaveTrack UI glossary
- date-picker.mobile.spec.ts
- sign-in.ts
- Postgres guards and backfills (learned in TASK-059)
- notifications/types.ts
- SortableTable
- audit/page.tsx
- settings/postgres-store.ts
- loading-states.mobile.spec.ts
- tokens.test.ts
- profile/actions.ts
- users/postgres-store.ts
- mfa/service.ts
- buildOpenApiDocument
- local-env.mjs
- list-filters.ts
- Retro — TASK-075 CI coverage threshold (Done; signed off 2026-12-04)
- ADR-LeaveTrack-E012 — User Administration
- leave-calendar.spec.ts
- Retro — TASK-063 HR switch for two-step verification (2026-12-02)
- profile.test.ts
- context
- resolutions/page.tsx
- Retro — TASK-050 Search, filtering and keyset pagination (Done; signed off 2026-12-04)
- resolutions/postgres-store.ts
- repository-paging.test.ts
- zod
- holidays/actions.ts
- Button
- photos.test.ts
- set-task-status.mjs
- ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox
- ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions
- AGENTS.md — LeaveTrack
- work-requests/validation.ts
- ADR-LeaveTrack-E017 — Filtering and Keyset Pagination
- ADR-LeaveTrack-E004 — Real Authentication: Supabase Auth with signed sessions
- api/errors.ts
- idle-session.spec.ts
- /scaffold
- Coding Standards — LeaveTrack
- 2026-12-05-task-071-date-range-redesign.md
- ADR-LeaveTrack-E014 — Two-Step Verification (TOTP) and Emailed Sign-in Codes
- Retro — TASK-068 date picker, TASK-076 forms before ready (Done; Product Owner sign-off 2026-12-04)
- forms-before-ready.md
- ADR-LeaveTrack-E015 — Analytics and Balance Graphs
- login-redirect.test.ts
- Retro — TASK-077 unusual years on the leave request page (awaiting validation)
- theme.ts
- e2e/helpers.ts
- time.test.ts
- ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port
- TASK-073 — remaining tables (apply, 2026-12-05)
- ADR-LeaveTrack-E018 — Numbered Table Pages and Server-side Sorting
- react
- users/service.ts
- next.config.ts
- date-range-field.tsx

## God Nodes (most connected - your core abstractions)
1. `AppError` - 179 edges
2. `cn()` - 150 edges
3. `vitest` - 149 edges
4. `next` - 128 edges
5. `getSession` - 111 edges
6. `Button()` - 108 edges
7. `ok()` - 86 edges
8. `lucide-react` - 82 edges
9. `resetMockDb()` - 79 edges
10. `createTestDb()` - 78 edges

## Surprising Connections (you probably didn't know these)
- `Backlog (existing behaviour, not fixed in TASK-050)` --references--> `Badge()`  [INFERRED]
  knowledge/retros/2026-12-03-task-050-filtering.md → components/ui/badge.tsx
- `Measure layout only after it settles (from TASK-055)` --references--> `FormControl()`  [INFERRED]
  knowledge/patterns/implement-and-test.md → components/ui/form.tsx
- `Layout & breakpoints` --references--> `Sheet()`  [INFERRED]
  knowledge/design-system.md → components/ui/sheet.tsx
- `Testing against a real stack` --references--> `isTestEmail()`  [INFERRED]
  knowledge/patterns/supabase-mfa-assurance.md → e2e-supabase/identities.ts
- `Testing` --references--> `seriousA11yViolations()`  [INFERRED]
  knowledge/rules/coding-standards.md → e2e/helpers.ts

## Import Cycles
- None detected.

## Communities (192 total, 34 thin omitted)

### Community 0 - "Business Requirements Document — LeaveTrack v1.0"
Cohesion: 0.09
Nodes (21): Additional Functional Requirements, Additional Risks, Additional Stakeholder Concerns, Additional Success Criteria, Assumptions, Business Context, Business Requirements Document — LeaveTrack v1.0, Constraints (+13 more)

### Community 1 - "conflict-exceptions.test.ts"
Cohesion: 0.05
Nodes (75): Backend standards, createPostgresAnalyticsStore(), createPostgresRepository(), toNumber(), createPostgresHolidayStore(), CancelDeps, memoryCancelStore, memoryDecideStore (+67 more)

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
Nodes (25): dependencies, class-variance-authority, clsx, geist, @hookform/resolvers, lucide-react, next, pino (+17 more)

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

### Community 19 - "lucide-react"
Cohesion: 0.08
Nodes (59): ApprovalQueue(), ApprovalQueueProps, BalanceHint(), ActionBadge(), AuditTable(), COLUMNS, ACTION_LABEL, actor() (+51 more)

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

### Community 28 - "getSession"
Cohesion: 0.10
Nodes (33): POST, POST, GET, NO_STORE, POST, decideLeaveRequestAction(), startAuthenticatorAction(), cancelLeaveRequestAction() (+25 more)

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

### Community 36 - "vitest"
Cohesion: 0.09
Nodes (33): Database, businessDates(), businessDays(), isWeekend(), utc(), daysBefore(), todayUtc(), utcDay() (+25 more)

### Community 37 - "cn"
Cohesion: 0.07
Nodes (56): setThemeAction(), AppShell(), AppShellProps, MobileNav(), activeHref(), NAV_ITEMS, NavItem, navItemsFor() (+48 more)

### Community 38 - "leave-calendar/service.ts"
Cohesion: 0.09
Nodes (42): CalendarHoliday, dayKind, addDays(), addMonths(), DATE_RE, daysInMonth(), isoOf(), longDateLabel() (+34 more)

### Community 39 - "propose.test.ts"
Cohesion: 0.05
Nodes (56): applyRecoveries(), addDays(), fromHundredths(), sumDays(), toHundredths(), ratesNow(), appendLedger(), ledgerError() (+48 more)

### Community 40 - "work-requests/postgres-store.ts"
Cohesion: 0.07
Nodes (32): classifyWorkDate(), HOLIDAY, WORK_CLASSIFICATIONS, WorkClassification, HolidayKind, writeConflictException(), writeResolutionResponse(), writeWorkRequestDecided() (+24 more)

### Community 41 - "Prove the test can fail (from TASK-010)"
Cohesion: 0.07
Nodes (26): "Authorize before any database access" — prove it with a repository spy (from TASK-015), Browser e2e recipe (from TASK-016), Changing tooling versions: diff the resolved config, measure before thresholding (from TASK-021), Check auth changes with a REAL sign-in, and suspect a stale `next dev` (found in TASK-043), Cross-cutting invariants: matrix + writer registry (from TASK-018), Defense in depth for "exactly once" writes (from TASK-014), e2e: switching users must unload the old pages first (found in TASK-061), Fail-closed configuration: test build time and runtime separately (from TASK-019) (+18 more)

### Community 42 - "respond.test.ts"
Cohesion: 0.05
Nodes (49): Implementation note (TASK-030), Approver, DecideDeps, decideLeaveRequest(), RequestIdSchema, LeaveRequestDecidedNotice, LeaveRequestSubmittedNotice, logNotifier (+41 more)

### Community 43 - "leave-calendar/types.ts"
Cohesion: 0.15
Nodes (27): CalendarPage(), DESCRIPTION, metadata, CalendarNav(), DayDetail(), dayNote(), LeaveEntry(), DayCell() (+19 more)

### Community 44 - "next"
Cohesion: 0.10
Nodes (24): GET, handler(), POST, GET, handler, POST, GET, handler (+16 more)

### Community 45 - "local-scripts.test.ts"
Cohesion: 0.16
Nodes (22): TABLE_SORTS, listAllAuthUsers(), LOCAL_DEV_PASSWORD, main(), planSeed(), pushArgs(), assertLocal(), exitWith() (+14 more)

### Community 46 - "provider.ts"
Cohesion: 0.07
Nodes (29): ForgotPasswordState, ChangePasswordResult, EmailChangeConfirmation, EmailLinkType, mockAuthProvider, ProviderResult, sessionTokens, supabaseAuthProvider (+21 more)

### Community 48 - "policy-dialog.tsx"
Cohesion: 0.10
Nodes (39): LoginState, HIGHLIGHTS, LoginPage(), metadata, NOTICES, signedOutNotice(), LoginForm(), LoginFormProps (+31 more)

### Community 50 - "openapi.test.ts"
Cohesion: 0.10
Nodes (18): BalanceSummarySchema, EmployeeAuditHistorySchema, ErrorCodeSchema, LeaveRequestViewSchema, ResolutionViewSchema, SessionTimingSchema, TeamRequestViewSchema, SessionTiming (+10 more)

### Community 52 - "TASK-079 retro — order-dependent unit tests"
Cohesion: 0.40
Nodes (4): Backlog / open, Evidence, TASK-079 retro — order-dependent unit tests, What happened

### Community 53 - "Database"
Cohesion: 0.06
Nodes (31): Accrual job (TASK-017), API documentation (TASK-057), Approvals (TASK-026), Balance history (TASK-029), Database, Day 1 hand-off notes, Environment, Holiday / rest day work (TASK-038 Phase B) (+23 more)

### Community 57 - "users/actions.ts"
Cohesion: 0.12
Nodes (20): createUserAction(), deactivateUserAction(), decideIdentityChangeAction(), overrideNameAction(), reactivateUserAction(), run(), updateUserAction(), approve() (+12 more)

### Community 58 - "roles.ts"
Cohesion: 0.11
Nodes (17): canAccess(), isPublicPath(), isRole(), matches(), MAX_REDIRECT_LENGTH, NEVER_REDIRECT_TO, PUBLIC_PATHS, REDIRECT_BASES (+9 more)

### Community 59 - "postgres-repository.ts"
Cohesion: 0.06
Nodes (48): AuditRow, auditViewOf(), listWorkRequests(), queueViewer(), workRequestsTable(), HolidayRow, holidayViewOf(), notificationOf() (+40 more)

### Community 60 - "mock/store.ts"
Cohesion: 0.03
Nodes (91): Time-shift probe: find tests that depend on today's date (from TASK-027), Test maintenance — weekday-dependent leave dates (2026-12-03), TASK-081 retro — date-dependent tests failed on weekends, accrualRuns, auditLog, BALANCE_ROWS, baseline(), holidays (+83 more)

### Community 62 - "work-requests.test.ts"
Cohesion: 0.04
Nodes (73): memoryAccrualStore, currentPeriod(), monthsToAccrue(), nextPeriod(), applyRecoveries(), createPostgresAccrualStore(), AccrualDeps, MAX_CATCH_UP_MONTHS (+65 more)

### Community 63 - "repositories.ts"
Cohesion: 0.11
Nodes (27): POST, POST, expired, fail(), Failure, policyHistoryAction(), schedulePolicyAction(), withdrawPolicyAction() (+19 more)

### Community 64 - "leave-request.ts"
Cohesion: 0.18
Nodes (14): bothDates(), DecisionInput, DecisionSchema, isDate(), LeaveRequestInput, LeaveRequestSchema, MAX_LENGTH_MESSAGE, maxLengthMessage() (+6 more)

### Community 66 - "reference-lists.test.ts"
Cohesion: 0.06
Nodes (28): byId(), changeUser(), dbError(), find(), memoryIdentityChangeStore, move(), nameOf(), OPEN (+20 more)

### Community 67 - "invite-user.mjs"
Cohesion: 0.15
Nodes (14): postgres, @supabase/supabase-js, Email, inviteUser(), main(), MESSAGES, hostOf(), isLocalUrl() (+6 more)

### Community 69 - "Revision v1.1 — EPIC 2 (2026-11-26)"
Cohesion: 0.12
Nodes (15): API Design (selected), Architecture Document — LeaveTrack v1.0, Considered and not adopted, Data Model, Data model additions (planned), Deployment changes, Deployment Topology, EPIC 2 decisions (adopted 2026-11-26) (+7 more)

### Community 70 - "page.ts"
Cohesion: 0.08
Nodes (42): Backlog, Retro — TASK-072 numbered tables (awaiting validation), Validation (2026-12-05, by the implementing session: not independent), compact(), listMine(), listQueue(), Paging, read() (+34 more)

### Community 71 - "balance.ts"
Cohesion: 0.10
Nodes (17): 1 — Inspect changes, 2 — Stage deliberately, 3 — Write the commit message, 4 — Confirm, /commit, Steps, When to use, availableForRequest() (+9 more)

### Community 72 - "test"
Cohesion: 0.17
Nodes (4): OPERATIONS, expectLockedThenReady(), holdScripts(), test

### Community 75 - "analytics/page.tsx"
Cohesion: 0.06
Nodes (45): AnalyticsPage(), DESCRIPTION, metadata, PersonPicker(), ViewLinks(), ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar, Consequences, Context (+37 more)

### Community 76 - "repository.ts"
Cohesion: 0.09
Nodes (37): hasKeepBothException(), isLive(), memoryChargingLeave(), memoryCoveringLeave(), memoryLeaveCharges(), memoryWorkConflictFor(), active(), auditViewOf() (+29 more)

### Community 77 - "session.ts"
Cohesion: 0.14
Nodes (28): POST, POST, GET, POST, POST, GET, POST, cancelWorkRequestAction() (+20 more)

### Community 79 - "Steps"
Cohesion: 0.22
Nodes (8): 0 — Run code review first, 1 — Gather context, 2 — Draft the PR, 3 — Push and open the PR, 4 — Output, /create-pr, Steps, When to use

### Community 80 - "login/actions.ts"
Cohesion: 0.10
Nodes (47): changePasswordAction(), checkAuthenticatorCode(), SetPasswordState, EmailCodeState, emailThrottle(), finishFirstFactor(), loginAction(), mfaStepUrl() (+39 more)

### Community 81 - "ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR, Consequences, Context, Decision, Implementation note (TASK-026)

### Community 82 - "cookie-io.ts"
Cohesion: 0.05
Nodes (27): Decision, An HR switch must not depend on per-request reads, Emailed codes, Enforce aal2 where the session is READ, not where it is minted, GoTrue refuses account changes at aal1 once a factor is verified, Removing several factors: the one this session used goes LAST, Supabase MFA: assurance levels and the app session (learned in TASK-046), Testing against a real stack (+19 more)

### Community 83 - "LeaveRepository"
Cohesion: 0.10
Nodes (11): Implementation note (TASK-029), LeaveRepository, HolidayView, Notification, SortOf, TablePage, TableRequest, ResolutionEventView (+3 more)

### Community 84 - "store.test.ts"
Cohesion: 0.23
Nodes (11): createMemoryRateLimitStore(), globalForRateLimit, memoryRateLimitStore, createPostgresRateLimitStore(), BUCKET_SECONDS, bucketStart(), RateLimitStore, RETAIN_SECONDS (+3 more)

### Community 85 - "env.ts"
Cohesion: 0.07
Nodes (31): ASSETS, dynamic, GET, notFound(), POST(), tokenMatches(), ADR-LeaveTrack-E002 — Monthly Accrual: Idempotency, Catch-up, and Triggering, Consequences (+23 more)

### Community 88 - "AppError"
Cohesion: 0.18
Nodes (24): POST, POST, POST, POST, POST, resolutionTransitionAction(), Transition, AppError (+16 more)

### Community 89 - "request-form.tsx"
Cohesion: 0.13
Nodes (22): leaveTypeMeta, EMPTY, localToday(), RequestForm(), RequestFormProps, shiftLocalDate(), FormControl(), FormDescription() (+14 more)

### Community 90 - "data/types.ts"
Cohesion: 0.08
Nodes (27): AccrualResult, AccrualRun, AuditAction, AuditEntryView, AuditEvent, AuditFilter, AuditHistoryFilter, AuditRequestRecord (+19 more)

### Community 92 - "LeaveTrack UI — Design System"
Cohesion: 0.14
Nodes (13): Backlog, Color tokens, Core, Dark theme (TASK-047), Iconography, Layout & breakpoints, Leave types, LeaveTrack UI — Design System (+5 more)

### Community 93 - "db/helpers.ts"
Cohesion: 0.09
Nodes (25): B30 — PGlite lifecycle and CI memory (2026-11-26), before(), track, built(), closeAfterEachTest(), closeAll(), migratedDb(), MIGRATION_FILES (+17 more)

### Community 94 - "holidays/service.test.ts"
Cohesion: 0.14
Nodes (14): memoryHolidayStore, actions, add(), DAY, futureHoliday(), HR, live(), named() (+6 more)

### Community 95 - "openapi.ts"
Cohesion: 0.06
Nodes (47): ComponentName, COOKIE, JsonSchema, STATUS_TEXT, adminUser, AuditEventSchema, AuditRequestRecordSchema, DecideWarningSchema (+39 more)

### Community 96 - "/dev-tasks-planner"
Cohesion: 0.12
Nodes (16): APPLY — Generate the CSV(s) programmatically, Arguments, /dev-tasks-planner, EVALUATE — Read the source material and the real repo state, Every `Blocked` row cites the exact reason and states the fallback, Every `Done` row states its own Day-1 forward path, Every task cites the project's own established patterns by name, not generic prose, File structure and exact schema (+8 more)

### Community 97 - "contract.test.ts"
Cohesion: 0.10
Nodes (20): AccrualResultSchema, CancelLeaveRequestResultSchema, DecideLeaveRequestResultSchema, ErrorEnvelopeSchema, HealthSchema, MarkReadResultSchema, MyLeaveContextSchema, ProposeResolutionResultSchema (+12 more)

### Community 98 - "dev-accounts.ts"
Cohesion: 0.25
Nodes (9): DEV_LOGIN_HOSTS, DevAccount, devLoginAccountsEnabled(), isDevLoginHost(), LOCAL_DEV_PASSWORD, RawEnv, ROLE_ORDER, ON (+1 more)

### Community 99 - "auth.spec.ts"
Cohesion: 0.07
Nodes (40): RFC-6238, acceptInvite(), admin, anon, completeTwoStep(), DEV_NOTICE_TEXT, env, noSession (+32 more)

### Community 100 - "getAuthProvider"
Cohesion: 0.15
Nodes (27): setPasswordAction(), dynamic, metadata, SetPasswordPage(), dynamic, ForgotPasswordPage(), metadata, endSessionAction() (+19 more)

### Community 102 - "pagination/components.test.ts"
Cohesion: 0.15
Nodes (20): ApprovalFilters(), AUDIT_DATE_NOTE, AuditFilters(), capital(), FilterDate(), FilterForm(), FilterSelect(), Pending (+12 more)

### Community 103 - "@playwright/test"
Cohesion: 0.24
Nodes (3): E2E_CRON_SECRET, mobile, @playwright/test

### Community 104 - "PageHeader"
Cohesion: 0.15
Nodes (38): ApprovalsPage(), metadata, SORT_OPTIONS, WORK_SORTS, AuditPage(), loadHistory(), HolidaysPage(), metadata (+30 more)

### Community 105 - "expected"
Cohesion: 0.14
Nodes (11): added(), cents(), expected(), usageOf(), getSession, input, service, appFiles (+3 more)

### Community 106 - "ok"
Cohesion: 0.10
Nodes (38): POST, GET, POST, POST, GET, NO_STORE, POST, PATCH (+30 more)

### Community 107 - "balance-writers.test.ts"
Cohesion: 0.31
Nodes (8): appFiles, files(), MOCK_FIELD, normalise(), root, Table, writersOf(), writesTable()

### Community 108 - "ref_node_child_process"
Cohesion: 0.09
Nodes (11): assertPortFree(), probePort(), local, dir, script, git(), ignored(), root (+3 more)

### Community 109 - "settings/service.ts"
Cohesion: 0.17
Nodes (17): PUT, GET, metadata, sessionPolicy, getSettingsDeps(), twoStepAvailable(), getHrSettings(), readSettings() (+9 more)

### Community 110 - "forbidden/page.tsx"
Cohesion: 0.33
Nodes (6): AppError(), ForbiddenPage(), metadata, NotFound(), StatusScreen(), StatusScreenProps

### Community 111 - "Project Instructions"
Cohesion: 0.22
Nodes (8): Codebase Exploration, Completion Summary, Graphify Integration, Implementation Guidelines, Project Context, Project Instructions, Project-Specific Decisions, Testing and Validation

### Community 113 - "profile/page.tsx"
Cohesion: 0.26
Nodes (18): DashboardPage(), metadata, StatCard(), EMAIL_NOTICE, metadata, ProfilePage(), RecoveryGuidance(), BalanceCard() (+10 more)

### Community 115 - "ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts, Consequences, Context, Decision

### Community 116 - "offset.ts"
Cohesion: 0.11
Nodes (26): metadata, SORT_OPTIONS, metadata, SORT_OPTIONS, EVENT_SORT_OPTIONS, metadata, SORT_OPTIONS, FilterText() (+18 more)

### Community 117 - "ref_node_path"
Cohesion: 0.07
Nodes (20): METRICS, rows, queries, scopeSource, source, files(), root, folders() (+12 more)

### Community 118 - "enlargeText"
Cohesion: 0.17
Nodes (7): enlargeText(), Backlog (deferred, owner = Day 1 team), Coverage baseline (TASK-021, 2026-11-26), EPIC 2 planning (2026-11-26), Fixed in VALIDATE, Retro — Day 0 scaffold (2026-11-24), What went well

### Community 119 - "ADR-LeaveTrack-E011 — HR Settings"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E011 — HR Settings, Consequences, Context, Decision

### Community 120 - "resolution-card.tsx"
Cohesion: 0.14
Nodes (41): confirmAuthenticatorAction(), mfaDeps(), removeAuthenticatorAction(), turnOffTwoStepAction(), CancelRequestButton(), MfaSettings(), RemoveButton(), TurnOffButton() (+33 more)

### Community 121 - "support.ts"
Cohesion: 0.08
Nodes (28): ChargeableLeave, HolidayHistory, leaveChargedDates(), leaveChargesDate(), ms(), DayCountRule, LIVE, memory() (+20 more)

### Community 122 - "ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash)"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash), Consequences, Context, Decision

### Community 123 - "resolutions/validation.ts"
Cohesion: 0.17
Nodes (10): days, DeclineResolutionSchema, FinalizeResolutionInput, FinalizeResolutionSchema, ProposeResolutionInput, ProposeResolutionSchema, ReproposeResolutionInput, ReproposeResolutionSchema (+2 more)

### Community 125 - "signInAs"
Cohesion: 0.18
Nodes (11): approvedLeave(), weekday(), FOUR, leaveOn(), weekday(), Who, manyRequests(), daysFromToday() (+3 more)

### Community 126 - "LeaveTrack UI glossary"
Cohesion: 0.14
Nodes (13): Analytics (TASK-048), Calendar (TASK-049), Date picker and form readiness (TASK-068, TASK-076), Filtering and paging (TASK-050), Identity changes and photos (TASK-045), LeaveTrack UI glossary, Profile (TASK-044), Settings names (TASK-040) (+5 more)

### Community 127 - "date-picker.mobile.spec.ts"
Cohesion: 0.11
Nodes (20): ADR-LeaveTrack-E013 — Identity Changes, Profile Photos and Requester Pages, Consequences, Context, Decision, base, crashed(), day(), dayName() (+12 more)

### Community 128 - "sign-in.ts"
Cohesion: 0.07
Nodes (44): Security rules, proxyCookieIO(), LEGACY_SESSION_COOKIES, SESSION_COOKIE, sessionCookieOptions(), renewSessionToken(), HEARTBEAT_INTERVAL_SECONDS, HEARTBEAT_PATH (+36 more)

### Community 129 - "Postgres guards and backfills (learned in TASK-059)"
Cohesion: 0.22
Nodes (8): A BEFORE INSERT trigger sees the proposed row of an upsert, A rule across two tables: lock per owner, then check (TASK-060), JSON parameters and the `postgres` driver (TASK-045), Keyset pagination (TASK-050), Link an append-only table without an UPDATE, Never edit a migration once it may have run anywhere (TASK-040), Postgres guards and backfills (learned in TASK-059), Re-check under a lock: insert first, then lock

### Community 130 - "notifications/types.ts"
Cohesion: 0.06
Nodes (42): ACCRUAL_DUE_BY_DAY, APPROVAL_NUDGE_AFTER_DAYS, memoryNudgeStore, nudgeClock(), NudgeDeps, NudgeResult, NudgeStore, createPostgresNudgeStore() (+34 more)

### Community 131 - "SortableTable"
Cohesion: 0.19
Nodes (17): plan(), ResolutionTable(), STATUS_LABEL, features, SortableTable(), nextSort(), Table(), TableBody() (+9 more)

### Community 132 - "audit/page.tsx"
Cohesion: 0.26
Nodes (10): EVENT_SORTS, HISTORY_SORTS, metadata, RESOLUTION_SORTS, HISTORY_TABS, HistoryTab, HistoryTabs(), parseHistoryTab() (+2 more)

### Community 133 - "settings/postgres-store.ts"
Cohesion: 0.13
Nodes (19): numbered(), Value, requestPosition(), workRequestsTable(), cursorTs(), numbered(), SqlRow, toCursorTimestamp() (+11 more)

### Community 134 - "loading-states.mobile.spec.ts"
Cohesion: 0.28
Nodes (6): COMMON, openPageSoftly(), PAGES, slowPageData(), VIEWPORTS, watchLayoutShift()

### Community 135 - "tokens.test.ts"
Cohesion: 0.15
Nodes (12): Accessible date calendar (learned in TASK-060), Range selection (TASK-068), Showing more than one month (TASK-071), The month grid and list (learned in TASK-049), block(), contrast(), css, dark (+4 more)

### Community 136 - "profile/actions.ts"
Cohesion: 0.15
Nodes (25): Ctx, DELETE, GET, NO_STORE, PUT, requireSession(), AuthenticatedLayout(), cancelIdentityChangeAction() (+17 more)

### Community 137 - "users/postgres-store.ts"
Cohesion: 0.15
Nodes (14): displayName(), byId(), change(), dbError(), event(), guard(), memoryUserAdminStore, EventRow (+6 more)

### Community 141 - "mfa/service.ts"
Cohesion: 0.10
Nodes (27): totpSatisfied(), MfaResult, ProviderState, getMfaAuditStore(), memoryMfaAuditStore, createPostgresMfaAuditStore(), CODE_FORMAT_MESSAGE, CodeSchema (+19 more)

### Community 142 - "buildOpenApiDocument"
Cohesion: 0.32
Nodes (8): buildOpenApiDocument(), COMPONENTS, errors(), input(), parameters(), ref(), success(), without()

### Community 143 - "local-env.mjs"
Cohesion: 0.16
Nodes (11): main(), managedValues(), planEnvFile(), unquote(), URL_KEYS, run(), SECRET_VALUES, stub (+3 more)

### Community 144 - "list-filters.ts"
Cohesion: 0.21
Nodes (16): AUDIT_ACTIONS, action, compact(), cursor, date, first(), inverted(), parseAuditParams() (+8 more)

### Community 145 - "Retro — TASK-075 CI coverage threshold (Done; signed off 2026-12-04)"
Cohesion: 0.50
Nodes (3): Follow-ups (server actions still without tests), Independent review: sent back, then fixed, Retro — TASK-075 CI coverage threshold (Done; signed off 2026-12-04)

### Community 146 - "ADR-LeaveTrack-E012 — User Administration"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E012 — User Administration, Consequences, Context, Decision

### Community 147 - "leave-calendar.spec.ts"
Cohesion: 0.29
Nodes (4): future(), MONTHS, pickRange(), WEEKDAYS

### Community 149 - "profile.test.ts"
Cohesion: 0.24
Nodes (9): getProfileStore(), memoryProfileStore, createPostgresProfileStore(), WRONG_PASSWORD_MESSAGE, ProfileStore, ANA, deps(), failure() (+1 more)

### Community 150 - "context"
Cohesion: 0.21
Nodes (15): expectNoHorizontalOverflow(), expectTapTargets(), expectVisibleFocus(), seriousA11yViolations(), USERS, checkPage(), checkPage(), FIXTURES (+7 more)

### Community 151 - "resolutions/page.tsx"
Cohesion: 0.24
Nodes (9): declinedItems(), metadata, QUEUE_SORTS, SORTS, DeclinedItem, parseResolutionTab(), RESOLUTION_TABS, ResolutionTab (+1 more)

### Community 152 - "Retro — TASK-050 Search, filtering and keyset pagination (Done; signed off 2026-12-04)"
Cohesion: 0.18
Nodes (9): Backlog (existing behaviour, not fixed in TASK-050), Backlog from validation, Follow-ups, Found by validation, Independent review (2026-12-03, pr-verifier on ecc5856): PASS WITH ISSUES, Known limitation: signed-in pages need JavaScript, Retro — TASK-050 Search, filtering and keyset pagination (Done; signed off 2026-12-04), Test-run note: a "4.9 minute" timeout was the Mac sleeping (+1 more)

### Community 153 - "resolutions/postgres-store.ts"
Cohesion: 0.09
Nodes (23): writeResolutionProposed(), asActor(), clampAmounts(), fromCents(), recoverySchedule(), toCents(), applyAmounts(), Context (+15 more)

### Community 154 - "repository-paging.test.ts"
Cohesion: 0.24
Nodes (11): at(), auditId(), Backend, eventId(), Fetch, load(), memoryBackend(), NewRequest (+3 more)

### Community 155 - "zod"
Cohesion: 0.15
Nodes (11): DecideIdentityChangeSchema, firstName, lastName, OverrideNameSchema, reason, RequestIdentityChangeSchema, POLICY_MAX_MONTHS_AHEAD, SchedulePolicyInput (+3 more)

### Community 156 - "holidays/actions.ts"
Cohesion: 0.19
Nodes (15): POST, GET, POST, addHolidayAction(), removeHolidayAction(), run(), getHolidayDeps(), addHoliday() (+7 more)

### Community 157 - "Button"
Cohesion: 0.11
Nodes (64): workRequestHistoryAction(), DecisionDialog(), confirm(), handleOpenChange(), DecisionDialogProps, HolidayDialog(), confirm(), PayrollTable() (+56 more)

### Community 159 - "photos.test.ts"
Cohesion: 0.08
Nodes (31): createPostgresIdentityChangeStore(), writeNotificationToMemory(), writeNotificationTo(), audit(), memoryPhotoStore, nameOf(), createPostgresPhotoStore(), notifyIfOther() (+23 more)

### Community 160 - "set-task-status.mjs"
Cohesion: 0.20
Nodes (6): RFC-4180, matches, previous, STATUSES, [taskId, status, csvArg], temp

### Community 161 - "ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox"
Cohesion: 0.25
Nodes (5): ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox, Consequences, Context, Decision, Implementation note (TASK-037) — in-app nudges; email split out to TASK-058

### Community 162 - "ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions, Consequences, Context, Decision

### Community 164 - "AGENTS.md — LeaveTrack"
Cohesion: 0.22
Nodes (8): AGENTS.md — LeaveTrack, Frontend standards, Git conventions, Project, Quality gates (must pass before merge), Stack, Task tracking, Where things go

### Community 165 - "work-requests/validation.ts"
Cohesion: 0.22
Nodes (8): CONFLICT_DISPOSITIONS, WORK_COMPENSATIONS, DecideWorkRequestSchema, ProcessPayrollSchema, RecordConflictExceptionSchema, SubmitWorkRequestInput, SubmitWorkRequestSchema, WORK_REQUEST_MAX_DAYS_BACK

### Community 166 - "ADR-LeaveTrack-E017 — Filtering and Keyset Pagination"
Cohesion: 0.25
Nodes (7): ADR-LeaveTrack-E017 — Filtering and Keyset Pagination, Context, Decision, Indexes (approved after measurement), Limitations, Real-driver precision check, What paging does and does not guarantee

### Community 167 - "ADR-LeaveTrack-E004 — Real Authentication: Supabase Auth with signed sessions"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E004 — Real Authentication: Supabase Auth with signed sessions, Consequences, Context, Decision, Options considered

### Community 168 - "api/errors.ts"
Cohesion: 0.09
Nodes (28): GET, dynamic, GET, dynamic, GET, dynamic, GET, dynamic (+20 more)

### Community 169 - "idle-session.spec.ts"
Cohesion: 0.38
Nodes (4): dialog(), expectDialogFits(), guardReady(), openSignedIn()

### Community 171 - "/scaffold"
Cohesion: 0.25
Nodes (7): APPLY — Generate the Complete Boilerplate, Ecosystem reference, EVALUATE — Understand the Architecture and Design, PLAN — Boilerplate + UI Shell + Project Rules, Prerequisites, /scaffold, VALIDATE — Validate Infrastructure + Design Fidelity

### Community 173 - "Coding Standards — LeaveTrack"
Cohesion: 0.18
Nodes (10): API route handlers, Coding Standards — LeaveTrack, Dependencies, Hard-won rules (from Day 0 VALIDATE), Logging, Next.js 16, Testing, TypeScript (+2 more)

### Community 175 - "ADR-LeaveTrack-E014 — Two-Step Verification (TOTP) and Emailed Sign-in Codes"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E014 — Two-Step Verification (TOTP) and Emailed Sign-in Codes, Amendment — HR's master switch (TASK-063, 2026-12-02), Consequences, Context

### Community 176 - "Retro — TASK-068 date picker, TASK-076 forms before ready (Done; Product Owner sign-off 2026-12-04)"
Cohesion: 0.50
Nodes (3): Follow-up review (PASS WITH ISSUES), both findings fixed afterwards, Independent review (pr-verifier): PASS WITH ISSUES, findings 1–6 fixed afterwards, Retro — TASK-068 date picker, TASK-076 forms before ready (Done; Product Owner sign-off 2026-12-04)

### Community 179 - "ADR-LeaveTrack-E015 — Analytics and Balance Graphs"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E015 — Analytics and Balance Graphs, Consequences, Context, Decision

### Community 183 - "Retro — TASK-077 unusual years on the leave request page (awaiting validation)"
Cohesion: 0.50
Nodes (3): Backlog (older than this task), Independent review: sent back, then fixed, Retro — TASK-077 unusual years on the leave request page (awaiting validation)

### Community 187 - "theme.ts"
Cohesion: 0.18
Nodes (12): metadata, RootLayout(), viewport, Toaster(), htmlClassFor(), parseTheme(), THEME_COOKIE, THEME_COOKIE_MAX_AGE (+4 more)

### Community 188 - "e2e/helpers.ts"
Cohesion: 0.29
Nodes (9): create(), weekday(), expectNotUnderHeader(), expectSelectsNotClipped(), focusedLabel(), focusIndicatorChange(), Role, tabUntil() (+1 more)

### Community 189 - "time.test.ts"
Cohesion: 0.20
Nodes (16): ADR-LeaveTrack-E016 — Leave Calendar, Charged Dates and Philippine Time, Consequences, Context, Decision, Performance (measured, not assumed), APP_TIME_ZONE, APP_TIME_ZONE_LABEL, formatPhtDate() (+8 more)

### Community 191 - "ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port, Consequences, Context, Decision, Options considered

### Community 193 - "ADR-LeaveTrack-E018 — Numbered Table Pages and Server-side Sorting"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E018 — Numbered Table Pages and Server-side Sorting, Benchmark (AC5), Decision, Limits: an anchor is not a snapshot, TASK-073 (signed off by the Product Owner 2026-12-05; no independent validation)

### Community 198 - "react"
Cohesion: 0.11
Nodes (39): BalancePage(), metadata, forgotPasswordAction(), CodeInput(), EmailCodeForm(), ForgotPasswordForm(), MfaChallengeForm(), SetPasswordForm() (+31 more)

### Community 200 - "users/service.ts"
Cohesion: 0.15
Nodes (20): User, Actor, createUser(), deactivateUser(), invalid(), keepAnHrAdmin(), listUserEvents(), listUsersForAdmin() (+12 more)

### Community 203 - "next.config.ts"
Cohesion: 0.50
Nodes (3): csp, nextConfig, securityHeaders

### Community 205 - "date-range-field.tsx"
Cohesion: 0.11
Nodes (24): DateRangeField(), KEY, Calendar(), Chevron(), Independent review: sent back, then fixed, Retro — TASK-070 navigation without full reloads (awaiting validation), Seen on Saturday 2026-12-05 (not part of these tasks), Short validation, 2026-12-05 (+16 more)

## Knowledge Gaps
- **1232 isolated node(s):** `@commitlint/config-conventional`, `uvx`, `nexus-mcp`, `semi`, `singleQuote` (+1227 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1579 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **34 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `sign-in.ts`, `conflict-exceptions.test.ts`, `notifications/types.ts`, `package.json`, `settings/postgres-store.ts`, `tokens.test.ts`, `mfa/service.ts`, `local-env.mjs`, `list-filters.ts`, `lucide-react`, `profile.test.ts`, `charts.test.ts`, `repository-paging.test.ts`, `resolutions/postgres-store.ts`, `getSession`, `holidays/actions.ts`, `photos.test.ts`, `leave-calendar/service.ts`, `propose.test.ts`, `api/errors.ts`, `work-requests/postgres-store.ts`, `respond.test.ts`, `leave-calendar/types.ts`, `next`, `local-scripts.test.ts`, `provider.ts`, `policy-dialog.tsx`, `openapi.test.ts`, `login-redirect.test.ts`, `users/actions.ts`, `roles.ts`, `theme.ts`, `mock/store.ts`, `time.test.ts`, `work-requests.test.ts`, `repositories.ts`, `leave-request.ts`, `reference-lists.test.ts`, `invite-user.mjs`, `react`, `balance.ts`, `page.ts`, `analytics/page.tsx`, `date-range-field.tsx`, `session.ts`, `login/actions.ts`, `cookie-io.ts`, `store.test.ts`, `env.ts`, `AppError`, `request-form.tsx`, `db/helpers.ts`, `holidays/service.test.ts`, `contract.test.ts`, `dev-accounts.ts`, `auth.spec.ts`, `pagination/components.test.ts`, `PageHeader`, `expected`, `ok`, `balance-writers.test.ts`, `ref_node_child_process`, `settings/service.ts`, `ref_node_path`, `resolution-card.tsx`, `support.ts`?**
  _High betweenness centrality (0.124) - this node is a cross-community bridge._
- **Why does `next` connect `next` to `sign-in.ts`, `SortableTable`, `audit/page.tsx`, `package.json`, `profile/actions.ts`, `Skeleton`, `lucide-react`, `resolutions/page.tsx`, `getSession`, `holidays/actions.ts`, `cn`, `api/errors.ts`, `leave-calendar/types.ts`, `provider.ts`, `policy-dialog.tsx`, `users/actions.ts`, `roles.ts`, `theme.ts`, `mock/store.ts`, `repositories.ts`, `react`, `analytics/page.tsx`, `next.config.ts`, `session.ts`, `login/actions.ts`, `cookie-io.ts`, `env.ts`, `AppError`, `contract.test.ts`, `getAuthProvider`, `PageHeader`, `ok`, `settings/service.ts`, `forbidden/page.tsx`, `profile/page.tsx`, `offset.ts`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **Why does `AppError` connect `AppError` to `vitest`, `page.ts`, `api/errors.ts`, `profile/actions.ts`, `ok`, `respond.test.ts`, `next`, `getSession`, `session.ts`, `settings/service.ts`, `mfa/service.ts`, `login/actions.ts`, `users/service.ts`, `mock/store.ts`, `data/types.ts`, `holidays/actions.ts`, `work-requests.test.ts`, `repositories.ts`?**
  _High betweenness centrality (0.032) - this node is a cross-community bridge._
- **What connects `@commitlint/config-conventional`, `uvx`, `nexus-mcp` to the rest of the system?**
  _1232 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Business Requirements Document — LeaveTrack v1.0` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._
- **Should `conflict-exceptions.test.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05311542390194075 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.058823529411764705 - nodes in this community are weakly interconnected._