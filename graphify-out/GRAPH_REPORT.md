# Graph Report - leave-track  (2026-12-01)

## Corpus Check
- 494 files · ~265,026 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 6, .csv 2, .example 1)

## Summary
- 2838 nodes · 9346 edges · 143 communities (123 shown, 20 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 165 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6cf27920`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Business Requirements Document — LeaveTrack v1.0
- login/actions.ts
- ADR-LeaveTrack-E001 — Auth & Session Strategy
- Product Requirements Document — LeaveTrack v1.0
- package.json
- Architecture Document — LeaveTrack v1.0
- compilerOptions
- devDependencies
- dependencies
- scripts
- components.json
- resolution-card.tsx
- Step 3: Review
- /epav
- Steps
- Review Checklist
- Review Checklist
- Review Checklist
- Review Checklist
- audit-route.test.ts
- Review Checklist
- Review Checklist
- Review Checklist
- Review Checklist
- Steps
- LeaveTrack UI — Design System
- Steps
- Steps
- session-renewal.test.ts
- .prettierrc.json
- pr-verifier.md
- Steps
- Steps
- nexus
- extends
- postcss.config.mjs
- propose.test.ts
- schedule.test.ts
- adapter.ts
- getAuthProvider
- env.ts
- provider.ts
- notifications.test.ts
- cn
- work-requests/postgres-store.ts
- local-only.mjs
- Prove the test can fail (from TASK-010)
- vitest
- next
- mock/store.ts
- Database
- implement-api-route.md
- implement-ui-component.md
- write-migration.md
- repository.ts
- signInAs
- action-errors.test.ts
- formatDays
- balance-ledger.test.ts
- /scaffold
- e2e/helpers.ts
- Button
- invite-user.mjs
- vercel.json
- Revision v1.1 — EPIC 2 (2026-11-26)
- tokens.test.ts
- date-range-field.tsx
- api/errors.ts
- ref_node_path
- openapi.test.ts
- store.test.ts
- next.config.ts
- Steps
- dev-accounts.ts
- ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR
- leave-request.ts
- openapi.ts
- independence.test.ts
- decide.test.ts
- work-requests/validation.ts
- schedule.ts
- auth.spec.ts
- @playwright/test
- balance-writers.test.ts
- isDeployedEnv
- AppError
- theme.ts
- work-requests/actions.ts
- idle-session-guard.tsx
- audit/page.tsx
- WorkRequestStore
- buildOpenApiDocument
- request-form.tsx
- nudges-memory.ts
- AGENTS.md — LeaveTrack
- notifications/types.ts
- accessible-calendar.md
- conflicts.ts
- roles.ts
- resolutions/validation.ts
- propose-dialog.tsx
- Project Instructions
- holidays/service.ts
- resolution-visibility.test.ts
- repo-hygiene.test.ts
- settings/service.ts
- ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar
- work-requests.test.ts
- LeaveRepository
- ADR-LeaveTrack-E011 — HR Settings
- Steps
- dashboard/page.tsx
- ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash)
- leave-calendar.spec.ts
- app-shell.tsx
- set-task-status.mjs
- LeaveTrack UI glossary
- mobile-nav.tsx
- ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts
- Postgres guards and backfills (learned in TASK-059)
- resolutions/page.tsx
- Role
- instrumentation.ts
- ADR-LeaveTrack-E004 — Real Authentication: Supabase Auth with signed sessions
- data/types.ts
- Retro — Day 0 scaffold (2026-11-24)
- ADR-LeaveTrack-E002 — Monthly Accrual: Idempotency, Catch-up, and Triggering
- getSession
- login-redirect.test.ts
- getSql
- work-requests/memory-store.ts
- ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port

## God Nodes (most connected - your core abstractions)
1. `cn()` - 118 edges
2. `AppError` - 112 edges
3. `vitest` - 105 edges
4. `next` - 95 edges
5. `getSession` - 77 edges
6. `Button()` - 73 edges
7. `ok()` - 62 edges
8. `createTestDb()` - 59 edges
9. `formatDays()` - 56 edges
10. `lucide-react` - 55 edges

## Surprising Connections (you probably didn't know these)
- `Decision` --references--> `POST()`  [INFERRED]
  docs/arch-docs/ADR-LeaveTrack-E002-Accrual-Idempotency.md → app/api/test/reset/route.ts
- `Measure layout only after it settles (from TASK-055)` --references--> `FormControl()`  [INFERRED]
  knowledge/patterns/implement-and-test.md → components/ui/form.tsx
- `Layout & breakpoints` --references--> `Sheet()`  [INFERRED]
  knowledge/design-system.md → components/ui/sheet.tsx
- `Testing` --references--> `seriousA11yViolations()`  [INFERRED]
  knowledge/rules/coding-standards.md → e2e/helpers.ts
- `API route handlers` --references--> `withErrorHandler()`  [INFERRED]
  knowledge/rules/coding-standards.md → lib/api/with-error-handler.ts

## Import Cycles
- None detected.

## Communities (143 total, 20 thin omitted)

### Community 0 - "Business Requirements Document — LeaveTrack v1.0"
Cohesion: 0.09
Nodes (21): Additional Functional Requirements, Additional Risks, Additional Stakeholder Concerns, Additional Success Criteria, Assumptions, Business Context, Business Requirements Document — LeaveTrack v1.0, Constraints (+13 more)

### Community 1 - "login/actions.ts"
Cohesion: 0.18
Nodes (20): MockLoginSchema, next, passwordLoginAction(), PasswordLoginSchema, clientIp(), digest(), isSignInThrottled(), MAX_FAILURES_PER_EMAIL (+12 more)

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
Cohesion: 0.09
Nodes (22): dependencies, class-variance-authority, clsx, geist, @hookform/resolvers, lucide-react, next, pino (+14 more)

### Community 9 - "scripts"
Cohesion: 0.07
Nodes (28): scripts, build, db:check:local, db:migrate:local, db:push:hosted, db:reset, db:reset:local, db:seed:auth (+20 more)

### Community 10 - "components.json"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 11 - "resolution-card.tsx"
Cohesion: 0.09
Nodes (65): BalancePage(), metadata, workRequestHistoryAction(), DecisionDialog(), confirm(), handleOpenChange(), DecisionDialogProps, NotificationList() (+57 more)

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

### Community 19 - "audit-route.test.ts"
Cohesion: 0.33
Nodes (3): getEmployeeAuditHistory, getSession, HR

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

### Community 25 - "LeaveTrack UI — Design System"
Cohesion: 0.12
Nodes (15): Backlog, Color tokens, Components, Core, Dark theme (TASK-047), Iconography, Layout & breakpoints, Leave types (+7 more)

### Community 26 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Orient with your knowledge graph (if one exists), 2 — Load context in priority order, 3 — Output this summary, nothing else, 4 — Stop, Arguments, /evaluate, Steps

### Community 27 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Blast radius check, 2 — Write the implementation blueprint, 3 — State constraints, 4 — Stop and wait, /plan, Prerequisite, Steps

### Community 28 - "session-renewal.test.ts"
Cohesion: 0.08
Nodes (31): HEARTBEAT_INTERVAL_SECONDS, HEARTBEAT_PATH, TOUCH_INTERVAL_SECONDS, WARNING_SECONDS, getSessionSecret(), globalForSession, isClaims(), MAX_TOKEN_LENGTH (+23 more)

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

### Community 36 - "propose.test.ts"
Cohesion: 0.09
Nodes (26): decideLeaveRequest(), memoryDecideStore, memorySettingsStore, createPostgresSettingsStore(), BEN, ManagerSession, MAYA, notifier (+18 more)

### Community 37 - "schedule.test.ts"
Cohesion: 0.12
Nodes (16): LeavePolicyVersion, assertNotAccrued(), dbError(), memoryPolicyStore, PolicyStore, RecoveryAboveRate, ScheduleOutcome, WithdrawOutcome (+8 more)

### Community 38 - "adapter.ts"
Cohesion: 0.07
Nodes (21): API route handlers, Coding Standards — LeaveTrack, Dependencies, Hard-won rules (from Day 0 VALIDATE), Logging, Next.js 16, Testing, UI (+13 more)

### Community 39 - "getAuthProvider"
Cohesion: 0.14
Nodes (21): ConfirmQuery, GET, setPasswordAction(), SetPasswordState, dynamic, metadata, SetPasswordPage(), ForgotPasswordState (+13 more)

### Community 40 - "env.ts"
Cohesion: 0.14
Nodes (15): DEPLOYED_APP_ENVS, DEPLOYED_VERCEL_ENVS, EnvSchema, isLocalUrl(), LOCAL_HOSTS, LOCAL_ONLY_WHEN_NOT_DEPLOYED, optionalSecret, optionalUrl (+7 more)

### Community 41 - "provider.ts"
Cohesion: 0.11
Nodes (19): LEGACY_SESSION_COOKIES, SESSION_COOKIE, sessionCookieOptions(), EmailLinkType, mockAuthProvider, NO_PROVIDER_SESSION, ProviderResult, renewSessionToken() (+11 more)

### Community 42 - "notifications.test.ts"
Cohesion: 0.04
Nodes (79): daysBefore(), todayUtc(), DayCountRule, LeaveRequest, toRequestView(), CancelDeps, cancelLeaveRequest(), RequestIdSchema (+71 more)

### Community 43 - "cn"
Cohesion: 0.11
Nodes (31): setThemeAction(), THEME_LABEL, UserMenu(), UserMenuProps, Avatar(), AvatarBadge(), AvatarFallback(), AvatarGroup() (+23 more)

### Community 44 - "work-requests/postgres-store.ts"
Cohesion: 0.09
Nodes (26): classifyWorkDate(), HOLIDAY, WORK_CLASSIFICATIONS, WorkClassification, ExceptionRow, PAYROLL_COLUMNS, PayrollRow, toException() (+18 more)

### Community 45 - "local-only.mjs"
Cohesion: 0.13
Nodes (26): listAllAuthUsers(), LOCAL_DEV_PASSWORD, main(), planSeed(), pushArgs(), assertLocal(), exitWith(), isLocalUrl() (+18 more)

### Community 46 - "Prove the test can fail (from TASK-010)"
Cohesion: 0.08
Nodes (25): "Authorize before any database access" — prove it with a repository spy (from TASK-015), Browser e2e recipe (from TASK-016), Changing tooling versions: diff the resolved config, measure before thresholding (from TASK-021), Cross-cutting invariants: matrix + writer registry (from TASK-018), Defense in depth for "exactly once" writes (from TASK-014), e2e: switching users must unload the old pages first (found in TASK-061), Fail-closed configuration: test build time and runtime separately (from TASK-019), Headless browser tests with Radix overlays (+17 more)

### Community 48 - "vitest"
Cohesion: 0.07
Nodes (41): Time-shift probe: find tests that depend on today's date (from TASK-027), B30 — PGlite lifecycle and CI memory (2026-11-26), overlaps(), @electric-sql/pglite, vitest, insertPending(), MIA_REPORTS, seedMiasTeam() (+33 more)

### Community 50 - "next"
Cohesion: 0.13
Nodes (27): ApprovalsPage(), metadata, HolidaysPage(), metadata, AuthenticatedLayout(), metadata, NotificationsPage(), metadata (+19 more)

### Community 52 - "mock/store.ts"
Cohesion: 0.06
Nodes (35): accrualRuns, auditLog, BALANCE_ROWS, baseline(), holidays, LAST_ACCRUAL_AT, LEAVE_TYPE_IDS, leaveBalances (+27 more)

### Community 53 - "Database"
Cohesion: 0.07
Nodes (29): Accrual job (TASK-017), API documentation (TASK-057), Approvals (TASK-026), Balance history (TASK-029), Database, Day 1 hand-off notes, Environment, Holiday / rest day work (TASK-038 Phase B) (+21 more)

### Community 57 - "repository.ts"
Cohesion: 0.07
Nodes (47): Database, availableForRequest(), buildBalanceSummaries(), PendingRange, utcDay(), utcMonthBounds(), withinUtcDays(), ratesNow() (+39 more)

### Community 58 - "signInAs"
Cohesion: 0.23
Nodes (9): enlargeText(), signInAs(), dialog(), expectDialogFits(), guardReady(), openSignedIn(), proposed(), samInDeficit() (+1 more)

### Community 59 - "action-errors.test.ts"
Cohesion: 0.14
Nodes (11): getSession, input, service, appFiles, code(), files(), rel(), root (+3 more)

### Community 60 - "formatDays"
Cohesion: 0.15
Nodes (43): ApprovalQueue(), ApprovalQueueProps, BalanceHint(), ActionBadge(), AuditTable(), ACTION_LABEL, actor(), balanceChange() (+35 more)

### Community 62 - "balance-ledger.test.ts"
Cohesion: 0.05
Nodes (60): applyRecoveries(), memoryAccrualStore, currentPeriod(), monthsToAccrue(), nextPeriod(), createPostgresAccrualStore(), AccrualDeps, MAX_CATCH_UP_MONTHS (+52 more)

### Community 63 - "/scaffold"
Cohesion: 0.25
Nodes (7): APPLY — Generate the Complete Boilerplate, Ecosystem reference, EVALUATE — Understand the Architecture and Design, PLAN — Boilerplate + UI Shell + Project Rules, Prerequisites, /scaffold, VALIDATE — Validate Infrastructure + Design Fidelity

### Community 64 - "e2e/helpers.ts"
Cohesion: 0.13
Nodes (24): OPERATIONS, create(), daysFromToday(), expectNoHorizontalOverflow(), expectNotUnderHeader(), expectSelectsNotClipped(), expectTapTargets(), expectVisibleFocus() (+16 more)

### Community 66 - "Button"
Cohesion: 0.38
Nodes (8): AppError(), ForbiddenPage(), metadata, NotFound(), StatusScreen(), StatusScreenProps, Button(), lucide-react

### Community 67 - "invite-user.mjs"
Cohesion: 0.24
Nodes (8): postgres, @supabase/supabase-js, Email, inviteUser(), main(), MESSAGES, hostOf(), USER

### Community 69 - "Revision v1.1 — EPIC 2 (2026-11-26)"
Cohesion: 0.12
Nodes (15): API Design (selected), Architecture Document — LeaveTrack v1.0, Considered and not adopted, Data Model, Data model additions (planned), Deployment changes, Deployment Topology, EPIC 2 decisions (adopted 2026-11-26) (+7 more)

### Community 70 - "tokens.test.ts"
Cohesion: 0.25
Nodes (7): contrast(), css, dark, light, luminance(), PAIRS, systemDark

### Community 71 - "date-range-field.tsx"
Cohesion: 0.12
Nodes (26): DateRangeField(), Calendar(), businessDates(), businessDays(), isWeekend(), utc(), ChargeableLeave, HolidayHistory (+18 more)

### Community 72 - "api/errors.ts"
Cohesion: 0.08
Nodes (43): Backend standards, Where things go, GET, dynamic, GET, dynamic, GET, GET (+35 more)

### Community 74 - "ref_node_path"
Cohesion: 0.10
Nodes (14): dir, script, files(), root, run(), SECRET_VALUES, stub, stub (+6 more)

### Community 75 - "openapi.test.ts"
Cohesion: 0.11
Nodes (17): BalanceSummarySchema, ErrorCodeSchema, LeaveRequestViewSchema, MyLeaveContextSchema, ResolutionViewSchema, TeamRequestViewSchema, SessionTiming, AuditParamsSchema (+9 more)

### Community 76 - "store.test.ts"
Cohesion: 0.22
Nodes (11): getRateLimitStore(), createMemoryRateLimitStore(), globalForRateLimit, memoryRateLimitStore, createPostgresRateLimitStore(), BUCKET_SECONDS, bucketStart(), RateLimitStore (+3 more)

### Community 77 - "next.config.ts"
Cohesion: 0.50
Nodes (3): csp, nextConfig, securityHeaders

### Community 79 - "Steps"
Cohesion: 0.22
Nodes (8): 0 — Run code review first, 1 — Gather context, 2 — Draft the PR, 3 — Push and open the PR, 4 — Output, /create-pr, Steps, When to use

### Community 80 - "dev-accounts.ts"
Cohesion: 0.25
Nodes (9): DEV_LOGIN_HOSTS, DevAccount, devLoginAccountsEnabled(), isDevLoginHost(), LOCAL_DEV_PASSWORD, RawEnv, ROLE_ORDER, ON (+1 more)

### Community 81 - "ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR, Consequences, Context, Decision, Implementation note (TASK-026)

### Community 82 - "leave-request.ts"
Cohesion: 0.21
Nodes (11): DecisionInput, DecisionSchema, LeaveRequestInput, LeaveRequestSchema, MAX_LENGTH_MESSAGE, maxLengthMessage(), OVERLAP_MESSAGE, RejectReasonSchema (+3 more)

### Community 83 - "openapi.ts"
Cohesion: 0.06
Nodes (55): ComponentName, COOKIE, JsonSchema, STATUS_TEXT, AccrualResultSchema, AuditEventSchema, AuditRequestRecordSchema, CancelLeaveRequestResultSchema (+47 more)

### Community 84 - "independence.test.ts"
Cohesion: 0.20
Nodes (10): ANA, BEN, Harness, HARNESSES, notifier, postgresHarness(), Snapshot, submit() (+2 more)

### Community 85 - "decide.test.ts"
Cohesion: 0.21
Nodes (10): ANA, audit(), balance(), BEN, CARLA, MAYA, R, requestRow() (+2 more)

### Community 87 - "work-requests/validation.ts"
Cohesion: 0.22
Nodes (8): CONFLICT_DISPOSITIONS, WORK_COMPENSATIONS, DecideWorkRequestSchema, ProcessPayrollSchema, RecordConflictExceptionSchema, SubmitWorkRequestInput, SubmitWorkRequestSchema, WORK_REQUEST_MAX_DAYS_BACK

### Community 88 - "schedule.ts"
Cohesion: 0.12
Nodes (25): POST, POST, expired, fail(), Failure, policyHistoryAction(), schedulePolicyAction(), withdrawPolicyAction() (+17 more)

### Community 89 - "auth.spec.ts"
Cohesion: 0.10
Nodes (27): acceptInvite(), admin, anon, DEV_NOTICE_TEXT, env, noSession, sql, assertTestEmail() (+19 more)

### Community 90 - "@playwright/test"
Cohesion: 0.25
Nodes (4): E2E_CRON_SECRET, mobile, local, @playwright/test

### Community 92 - "balance-writers.test.ts"
Cohesion: 0.31
Nodes (8): appFiles, files(), MOCK_FIELD, normalise(), root, Table, writersOf(), writesTable()

### Community 93 - "isDeployedEnv"
Cohesion: 0.33
Nodes (7): ASSETS, dynamic, GET, notFound(), POST(), tokenMatches(), isDeployedEnv()

### Community 94 - "AppError"
Cohesion: 0.17
Nodes (27): handler, POST, POST, POST, POST, POST, resolutionTransitionAction(), Transition (+19 more)

### Community 95 - "theme.ts"
Cohesion: 0.23
Nodes (12): metadata, RootLayout(), viewport, Toaster(), htmlClassFor(), parseTheme(), THEME_COOKIE, THEME_COOKIE_MAX_AGE (+4 more)

### Community 96 - "work-requests/actions.ts"
Cohesion: 0.14
Nodes (27): POST, POST, GET, POST, POST, POST, cancelWorkRequestAction(), decideWorkRequestAction() (+19 more)

### Community 97 - "idle-session-guard.tsx"
Cohesion: 0.09
Nodes (48): APPLY — Generate the CSV(s) programmatically, Arguments, /dev-tasks-planner, EVALUATE — Read the source material and the real repo state, Every `Blocked` row cites the exact reason and states the fallback, Every `Done` row states its own Day-1 forward path, Every task cites the project's own established patterns by name, not generic prose, File structure and exact schema (+40 more)

### Community 98 - "audit/page.tsx"
Cohesion: 0.36
Nodes (7): AuditPage(), metadata, one(), ALL_EMPLOYEES, labelOf(), SettingHistory(), shown()

### Community 100 - "buildOpenApiDocument"
Cohesion: 0.32
Nodes (8): buildOpenApiDocument(), COMPONENTS, errors(), input(), parameters(), ref(), success(), without()

### Community 102 - "request-form.tsx"
Cohesion: 0.13
Nodes (22): LEAVE_TYPE_META, EMPTY, localToday(), RequestForm(), RequestFormProps, shiftLocalDate(), FormControl(), FormDescription() (+14 more)

### Community 103 - "nudges-memory.ts"
Cohesion: 0.14
Nodes (19): ACCRUAL_DUE_BY_DAY, APPROVAL_NUDGE_AFTER_DAYS, memoryNudgeStore, nudgeClock(), NudgeDeps, NudgeResult, NudgeStore, createPostgresNudgeStore() (+11 more)

### Community 104 - "AGENTS.md — LeaveTrack"
Cohesion: 0.25
Nodes (7): AGENTS.md — LeaveTrack, Frontend standards, Git conventions, Project, Quality gates (must pass before merge), Stack, Task tracking

### Community 105 - "notifications/types.ts"
Cohesion: 0.11
Nodes (17): AccrualMissedPayload, NOTIFICATION_TYPES, NotificationBase, NotificationType, RequestCancelledPayload, RequestDecidedPayload, RequestReminderPayload, RequestSubmittedPayload (+9 more)

### Community 107 - "conflicts.ts"
Cohesion: 0.29
Nodes (11): hasKeepBothException(), isLive(), memoryChargingLeave(), memoryCoveringLeave(), memoryLeaveCharges(), memoryWorkConflictFor(), byId(), toView() (+3 more)

### Community 108 - "roles.ts"
Cohesion: 0.08
Nodes (28): Security rules, TypeScript, proxyCookieIO(), canAccess(), isPublicPath(), isRole(), matches(), MAX_REDIRECT_LENGTH (+20 more)

### Community 109 - "resolutions/validation.ts"
Cohesion: 0.17
Nodes (10): days, DeclineResolutionSchema, FinalizeResolutionInput, FinalizeResolutionSchema, ProposeResolutionInput, ProposeResolutionSchema, ReproposeResolutionInput, ReproposeResolutionSchema (+2 more)

### Community 110 - "propose-dialog.tsx"
Cohesion: 0.10
Nodes (54): forgotPasswordAction(), LoginState, HIGHLIGHTS, LoginPage(), metadata, NOTICES, signedOutNotice(), AuditFilters() (+46 more)

### Community 111 - "Project Instructions"
Cohesion: 0.22
Nodes (8): Codebase Exploration, Completion Summary, Graphify Integration, Implementation Guidelines, Project Context, Project Instructions, Project-Specific Decisions, Testing and Validation

### Community 112 - "holidays/service.ts"
Cohesion: 0.19
Nodes (15): POST, POST, addHolidayAction(), removeHolidayAction(), run(), getHolidayDeps(), addHoliday(), HolidayDeps (+7 more)

### Community 113 - "resolution-visibility.test.ts"
Cohesion: 0.04
Nodes (61): applyRecoveries(), req(), resetMockDb(), calendarDays(), writeResolutionProposedMemory(), writeResolutionProposed(), clampAmounts(), fromCents() (+53 more)

### Community 114 - "repo-hygiene.test.ts"
Cohesion: 0.67
Nodes (3): git(), ignored(), root

### Community 115 - "settings/service.ts"
Cohesion: 0.11
Nodes (20): ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox, Consequences, Context, Decision, Implementation note (TASK-030), Implementation note (TASK-037) — in-app nudges; email split out to TASK-058, sessionPolicy, atomically() (+12 more)

### Community 116 - "ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar, Consequences, Context, Decision

### Community 117 - "work-requests.test.ts"
Cohesion: 0.07
Nodes (41): USER_IDS, mockRepository, mockDb, Holiday, memoryHolidayStore, createPostgresHolidayStore(), Row, HolidayStore (+33 more)

### Community 118 - "LeaveRepository"
Cohesion: 0.06
Nodes (15): ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions, Consequences, Context, Decision, Implementation note (TASK-029), LeaveRepository, AuditEntryView, AuditFilter (+7 more)

### Community 119 - "ADR-LeaveTrack-E011 — HR Settings"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E011 — HR Settings, Consequences, Context, Decision

### Community 120 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Inspect changes, 2 — Stage deliberately, 3 — Write the commit message, 4 — Confirm, /commit, Steps, When to use

### Community 121 - "dashboard/page.tsx"
Cohesion: 0.29
Nodes (16): DashboardPage(), metadata, StatCard(), Loading(), BalanceCard(), BalanceCardProps, BalanceCardSkeleton(), SettingCard() (+8 more)

### Community 122 - "ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash)"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash), Consequences, Context, Decision

### Community 123 - "leave-calendar.spec.ts"
Cohesion: 0.29
Nodes (4): future(), MONTHS, pickRange(), WEEKDAYS

### Community 124 - "app-shell.tsx"
Cohesion: 0.23
Nodes (10): dynamic, ForgotPasswordPage(), metadata, AppShell(), AppShellProps, Brand(), NotificationBell(), bellBadge() (+2 more)

### Community 125 - "set-task-status.mjs"
Cohesion: 0.13
Nodes (8): RFC-4180, METRICS, rows, matches, previous, STATUSES, [taskId, status, csvArg], temp

### Community 126 - "LeaveTrack UI glossary"
Cohesion: 0.40
Nodes (4): LeaveTrack UI glossary, Settings names (TASK-040), Strings reviewed (TASK-062), Terms

### Community 127 - "mobile-nav.tsx"
Cohesion: 0.33
Nodes (10): MobileNav(), Sheet(), SheetContent(), SheetDescription(), SheetFooter(), SheetHeader(), SheetOverlay(), SheetPortal() (+2 more)

### Community 128 - "ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts, Consequences, Context, Decision

### Community 129 - "Postgres guards and backfills (learned in TASK-059)"
Cohesion: 0.29
Nodes (6): A BEFORE INSERT trigger sees the proposed row of an upsert, A rule across two tables: lock per owner, then check (TASK-060), Link an append-only table without an UPDATE, Never edit a migration once it may have run anywhere (TASK-040), Postgres guards and backfills (learned in TASK-059), Re-check under a lock: insert first, then lock

### Community 130 - "resolutions/page.tsx"
Cohesion: 0.24
Nodes (11): declinedItems(), metadata, ResolutionsPage(), DeclinedItem, DeclinedReview(), ProposeMode, parseResolutionTab(), RESOLUTION_TABS (+3 more)

### Community 131 - "Role"
Cohesion: 0.33
Nodes (8): activeHref(), NAV_ITEMS, NavItem, navItemsFor(), GROUP_LABEL, SidebarNav(), SidebarNavProps, Role

### Community 132 - "instrumentation.ts"
Cohesion: 0.38
Nodes (3): register(), assertEnvOrExit(), register()

### Community 133 - "ADR-LeaveTrack-E004 — Real Authentication: Supabase Auth with signed sessions"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E004 — Real Authentication: Supabase Auth with signed sessions, Consequences, Context, Decision, Options considered

### Community 134 - "data/types.ts"
Cohesion: 0.07
Nodes (26): AccrualResult, AccrualRun, AUDIT_ACTIONS, AuditAction, AuditEvent, AuditHistoryFilter, AuditLogEntry, AuditRequestRecord (+18 more)

### Community 135 - "Retro — Day 0 scaffold (2026-11-24)"
Cohesion: 0.33
Nodes (5): Coverage baseline (TASK-021, 2026-11-26), EPIC 2 planning (2026-11-26), Fixed in VALIDATE, Retro — Day 0 scaffold (2026-11-24), What went well

### Community 136 - "ADR-LeaveTrack-E002 — Monthly Accrual: Idempotency, Catch-up, and Triggering"
Cohesion: 0.29
Nodes (6): ADR-LeaveTrack-E002 — Monthly Accrual: Idempotency, Catch-up, and Triggering, Consequences, Context, Decision, Options considered, Policy changes vs catch-up

### Community 137 - "getSession"
Cohesion: 0.14
Nodes (27): POST, decideLeaveRequestAction(), markNotificationsReadAction(), cancelLeaveRequestAction(), submitLeaveRequestAction(), proposeResolutionAction(), updateSettingAction(), ErrorCode (+19 more)

### Community 139 - "getSql"
Cohesion: 0.16
Nodes (16): PUT, GET, selectRepository(), Driver, getSql(), globalForDb, wrap(), getSettingsDeps() (+8 more)

### Community 140 - "work-requests/memory-store.ts"
Cohesion: 0.19
Nodes (16): Approver, approverLabel(), canDecide(), hasApprover(), Person, append(), writeConflictExceptionMemory(), writeRequestCancelledMemory() (+8 more)

### Community 144 - "ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port, Consequences, Context, Decision, Options considered

## Knowledge Gaps
- **927 isolated node(s):** `@commitlint/config-conventional`, `uvx`, `nexus-mcp`, `semi`, `singleQuote` (+922 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1153 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **20 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `login/actions.ts`, `package.json`, `instrumentation.ts`, `getSession`, `login-redirect.test.ts`, `resolution-card.tsx`, `getSql`, `audit-route.test.ts`, `session-renewal.test.ts`, `propose.test.ts`, `schedule.test.ts`, `adapter.ts`, `env.ts`, `provider.ts`, `notifications.test.ts`, `work-requests/postgres-store.ts`, `mock/store.ts`, `repository.ts`, `action-errors.test.ts`, `balance-ledger.test.ts`, `invite-user.mjs`, `tokens.test.ts`, `date-range-field.tsx`, `api/errors.ts`, `ref_node_path`, `openapi.test.ts`, `store.test.ts`, `dev-accounts.ts`, `leave-request.ts`, `openapi.ts`, `independence.test.ts`, `decide.test.ts`, `schedule.ts`, `auth.spec.ts`, `balance-writers.test.ts`, `theme.ts`, `work-requests/actions.ts`, `idle-session-guard.tsx`, `request-form.tsx`, `roles.ts`, `holidays/service.ts`, `resolution-visibility.test.ts`, `repo-hygiene.test.ts`, `work-requests.test.ts`?**
  _High betweenness centrality (0.116) - this node is a cross-community bridge._
- **Why does `next` connect `next` to `login/actions.ts`, `resolutions/page.tsx`, `Role`, `package.json`, `getSession`, `getSql`, `resolution-card.tsx`, `audit-route.test.ts`, `session-renewal.test.ts`, `getAuthProvider`, `provider.ts`, `vitest`, `mock/store.ts`, `formatDays`, `Button`, `api/errors.ts`, `next.config.ts`, `openapi.ts`, `schedule.ts`, `isDeployedEnv`, `AppError`, `theme.ts`, `work-requests/actions.ts`, `audit/page.tsx`, `roles.ts`, `propose-dialog.tsx`, `holidays/service.ts`, `work-requests.test.ts`, `dashboard/page.tsx`, `app-shell.tsx`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Why does `cn()` connect `cn` to `idle-session-guard.tsx`, `resolutions/page.tsx`, `Role`, `Button`, `request-form.tsx`, `date-range-field.tsx`, `adapter.ts`, `resolution-card.tsx`, `formatDays`, `propose-dialog.tsx`, `dashboard/page.tsx`, `app-shell.tsx`, `mobile-nav.tsx`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **What connects `@commitlint/config-conventional`, `uvx`, `nexus-mcp` to the rest of the system?**
  _927 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Business Requirements Document — LeaveTrack v1.0` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06060606060606061 - nodes in this community are weakly interconnected._
- **Should `Architecture Document — LeaveTrack v1.0` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._