# Graph Report - leave-track  (2026-12-01)

## Corpus Check
- 587 files · ~315,924 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 6, .csv 2, .example 1)

## Summary
- 3366 nodes · 11746 edges · 138 communities (116 shown, 22 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 221 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d096a761`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Business Requirements Document — LeaveTrack v1.0
- roles.ts
- ADR-LeaveTrack-E001 — Auth & Session Strategy
- Product Requirements Document — LeaveTrack v1.0
- package.json
- Architecture Document — LeaveTrack v1.0
- compilerOptions
- devDependencies
- dependencies
- scripts
- components.json
- audit/page.tsx
- Step 3: Review
- /epav
- Steps
- Review Checklist
- Review Checklist
- Review Checklist
- Review Checklist
- classify.ts
- Review Checklist
- Review Checklist
- Review Checklist
- Review Checklist
- Steps
- api/errors.ts
- Steps
- Steps
- resolutions/validation.ts
- .prettierrc.json
- pr-verifier.md
- Steps
- Steps
- nexus
- extends
- postcss.config.mjs
- postgres-repository.ts
- settings/service.ts
- profile/page.tsx
- data/types.ts
- app-shell.tsx
- Prove the test can fail (from TASK-010)
- repository.ts
- store.test.ts
- getSession
- local-only.mjs
- cookie-io.ts
- ADR-LeaveTrack-E013 — Identity Changes, Profile Photos and Requester Pages
- Coding Standards — LeaveTrack
- mock/store.ts
- Database
- implement-api-route.md
- implement-ui-component.md
- write-migration.md
- profile/index.ts
- AppError
- request-form.tsx
- lib/format.ts
- work-requests.test.ts
- createTestDb
- getSql
- ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions
- invite-user.mjs
- vercel.json
- Revision v1.1 — EPIC 2 (2026-11-26)
- tokens.test.ts
- e2e/helpers.ts
- notifications/types.ts
- Retro — TASK-046 MFA and one-time codes (2026-12-01)
- openapi.test.ts
- cn
- Steps
- ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port
- ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR
- Button
- zod
- vitest
- e2e-supabase-harness.test.ts
- contract.test.ts
- schedule.ts
- getAuthProvider
- ref_node_path
- balance-writers.test.ts
- mfa/service.ts
- conflict-exceptions.test.ts
- openapi.ts
- /dev-tasks-planner
- ADR-LeaveTrack-E004 — Real Authentication: Supabase Auth with signed sessions
- auth.spec.ts
- withErrorHandler
- leave-request.ts
- notifications/format.ts
- accessible-calendar.md
- Project Instructions
- react
- idle-session-guard.tsx
- date-range-field.tsx
- identity-changes.test.ts
- ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar
- lucide-react
- next
- ADR-LeaveTrack-E011 — HR Settings
- resolutions/page.tsx
- provider.ts
- ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash)
- ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox
- LeaveTrack UI glossary
- profile/actions.ts
- ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts
- Postgres guards and backfills (learned in TASK-059)
- set-task-status.mjs
- dev-accounts.ts
- Steps
- /scaffold
- instrumentation.ts
- action-errors.test.ts
- login-redirect.test.ts
- ADR-LeaveTrack-E012 — User Administration
- buildOpenApiDocument
- users/validation.ts
- holidays/route.test.ts
- getSessionSecret
- login/actions.ts
- env.ts
- next.config.ts

## God Nodes (most connected - your core abstractions)
1. `AppError` - 174 edges
2. `cn()` - 123 edges
3. `vitest` - 116 edges
4. `next` - 115 edges
5. `getSession` - 111 edges
6. `Button()` - 101 edges
7. `ok()` - 86 edges
8. `lucide-react` - 70 edges
9. `createTestDb()` - 66 edges
10. `Alert()` - 62 edges

## Surprising Connections (you probably didn't know these)
- `Measure layout only after it settles (from TASK-055)` --references--> `FormControl()`  [INFERRED]
  knowledge/patterns/implement-and-test.md → components/ui/form.tsx
- `Testing against a real stack` --references--> `isTestEmail()`  [INFERRED]
  knowledge/patterns/supabase-mfa-assurance.md → e2e-supabase/identities.ts
- `Testing` --references--> `seriousA11yViolations()`  [INFERRED]
  knowledge/rules/coding-standards.md → e2e/helpers.ts
- `API route handlers` --references--> `withErrorHandler()`  [INFERRED]
  knowledge/rules/coding-standards.md → lib/api/with-error-handler.ts
- `Security changes` --references--> `safeRedirectPath()`  [INFERRED]
  docs/arch-docs/ARCH-LeaveTrack-v1.0.md → lib/auth/roles.ts

## Import Cycles
- None detected.

## Communities (138 total, 22 thin omitted)

### Community 0 - "Business Requirements Document — LeaveTrack v1.0"
Cohesion: 0.09
Nodes (21): Additional Functional Requirements, Additional Risks, Additional Stakeholder Concerns, Additional Success Criteria, Assumptions, Business Context, Business Requirements Document — LeaveTrack v1.0, Constraints (+13 more)

### Community 1 - "roles.ts"
Cohesion: 0.11
Nodes (26): proxyCookieIO(), canAccess(), isPublicPath(), isRole(), matches(), NEVER_REDIRECT_TO, PUBLIC_PATHS, REDIRECT_BASES (+18 more)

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
Nodes (29): scripts, build, db:check:local, db:migrate:local, db:push:hosted, db:reset, db:reset:local, db:seed:auth (+21 more)

### Community 10 - "components.json"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 11 - "audit/page.tsx"
Cohesion: 0.17
Nodes (15): AuditPage(), metadata, one(), decideIdentityChangeAction(), metadata, UsersPage(), ALL_EMPLOYEES, describeIdentityChange() (+7 more)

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

### Community 19 - "classify.ts"
Cohesion: 0.19
Nodes (14): businessDates(), businessDays(), isWeekend(), utc(), ChargeableLeave, HolidayHistory, leaveChargedDates(), leaveChargesDate() (+6 more)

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

### Community 25 - "api/errors.ts"
Cohesion: 0.07
Nodes (42): GET, dynamic, GET, POST, GET, POST, POST, GET (+34 more)

### Community 26 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Orient with your knowledge graph (if one exists), 2 — Load context in priority order, 3 — Output this summary, nothing else, 4 — Stop, Arguments, /evaluate, Steps

### Community 27 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Blast radius check, 2 — Write the implementation blueprint, 3 — State constraints, 4 — Stop and wait, /plan, Prerequisite, Steps

### Community 28 - "resolutions/validation.ts"
Cohesion: 0.17
Nodes (10): days, DeclineResolutionSchema, FinalizeResolutionInput, FinalizeResolutionSchema, ProposeResolutionInput, ProposeResolutionSchema, ReproposeResolutionInput, ReproposeResolutionSchema (+2 more)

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

### Community 36 - "postgres-repository.ts"
Cohesion: 0.08
Nodes (27): UserRow, AUDIT_LOG_LIMIT, AuditAction, HolidayKind, RESOLUTION_GROUP_STATUSES, ExceptionRow, PAYROLL_COLUMNS, PayrollRow (+19 more)

### Community 37 - "settings/service.ts"
Cohesion: 0.15
Nodes (20): labelOf(), SettingHistory(), shown(), memorySettingsStore, getHrSettings(), readSettings(), requireHr(), SETTING_CHANGES_LIMIT (+12 more)

### Community 38 - "profile/page.tsx"
Cohesion: 0.05
Nodes (73): AGENTS.md — LeaveTrack, Frontend standards, Git conventions, Project, Quality gates (must pass before merge), Security rules, Stack, Task tracking (+65 more)

### Community 39 - "data/types.ts"
Cohesion: 0.04
Nodes (59): availableForRequest(), buildBalanceSummaries(), PendingRange, LeaveRepository, selectRepository(), AccrualResult, AccrualRun, AuditEntryView (+51 more)

### Community 40 - "app-shell.tsx"
Cohesion: 0.05
Nodes (48): metadata, RootLayout(), viewport, AppShellProps, MobileNav(), activeHref(), NAV_ITEMS, NavItem (+40 more)

### Community 41 - "Prove the test can fail (from TASK-010)"
Cohesion: 0.07
Nodes (26): "Authorize before any database access" — prove it with a repository spy (from TASK-015), Browser e2e recipe (from TASK-016), Changing tooling versions: diff the resolved config, measure before thresholding (from TASK-021), Check auth changes with a REAL sign-in, and suspect a stale `next dev` (found in TASK-043), Cross-cutting invariants: matrix + writer registry (from TASK-018), Defense in depth for "exactly once" writes (from TASK-014), e2e: switching users must unload the old pages first (found in TASK-061), Fail-closed configuration: test build time and runtime separately (from TASK-019) (+18 more)

### Community 42 - "repository.ts"
Cohesion: 0.03
Nodes (111): Backend standards, Implementation note (TASK-030), Time-shift probe: find tests that depend on today's date (from TASK-027), Database, daysBefore(), todayUtc(), utcDay(), utcMonthBounds() (+103 more)

### Community 43 - "store.test.ts"
Cohesion: 0.23
Nodes (10): createMemoryRateLimitStore(), globalForRateLimit, memoryRateLimitStore, createPostgresRateLimitStore(), BUCKET_SECONDS, bucketStart(), RateLimitStore, RETAIN_SECONDS (+2 more)

### Community 44 - "getSession"
Cohesion: 0.18
Nodes (25): POST, POST, POST, POST, POST, proposeResolutionAction(), resolutionTransitionAction(), Transition (+17 more)

### Community 45 - "local-only.mjs"
Cohesion: 0.13
Nodes (26): postgres, listAllAuthUsers(), LOCAL_DEV_PASSWORD, main(), planSeed(), pushArgs(), assertLocal(), exitWith() (+18 more)

### Community 46 - "cookie-io.ts"
Cohesion: 0.06
Nodes (23): Emailed codes, Enforce aal2 where the session is READ, not where it is minted, GoTrue refuses account changes at aal1 once a factor is verified, Supabase MFA: assurance levels and the app session (learned in TASK-046), Testing against a real stack, CookieIO, CookieJar, CookieToSet (+15 more)

### Community 48 - "ADR-LeaveTrack-E013 — Identity Changes, Profile Photos and Requester Pages"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E013 — Identity Changes, Profile Photos and Requester Pages, Consequences, Context, Decision

### Community 50 - "Coding Standards — LeaveTrack"
Cohesion: 0.18
Nodes (10): API route handlers, Coding Standards — LeaveTrack, Dependencies, Hard-won rules (from Day 0 VALIDATE), Logging, Next.js 16, Testing, TypeScript (+2 more)

### Community 52 - "mock/store.ts"
Cohesion: 0.04
Nodes (71): applyRecoveries(), applyRecoveries(), leaveBalances, appendLedger(), createMockDb(), globalForMock, ledgerError(), openingLedger() (+63 more)

### Community 53 - "Database"
Cohesion: 0.06
Nodes (31): Accrual job (TASK-017), API documentation (TASK-057), Approvals (TASK-026), Balance history (TASK-029), Database, Day 1 hand-off notes, Environment, Holiday / rest day work (TASK-038 Phase B) (+23 more)

### Community 57 - "profile/index.ts"
Cohesion: 0.44
Nodes (4): getProfileStore(), memoryProfileStore, createPostgresProfileStore(), ProfileStore

### Community 58 - "AppError"
Cohesion: 0.18
Nodes (21): POST, POST, GET, POST, POST, GET, POST, AppError (+13 more)

### Community 59 - "request-form.tsx"
Cohesion: 0.13
Nodes (22): leaveTypeMeta, EMPTY, localToday(), RequestForm(), RequestFormProps, shiftLocalDate(), FormControl(), FormDescription() (+14 more)

### Community 60 - "lib/format.ts"
Cohesion: 0.11
Nodes (58): ApprovalQueue(), ApprovalQueueProps, BalanceHint(), ActionBadge(), AuditTable(), ACTION_LABEL, actor(), balanceChange() (+50 more)

### Community 62 - "work-requests.test.ts"
Cohesion: 0.04
Nodes (77): memoryAccrualStore, currentPeriod(), monthsToAccrue(), nextPeriod(), createPostgresAccrualStore(), AccrualDeps, MAX_CATCH_UP_MONTHS, runMonthlyAccrual() (+69 more)

### Community 63 - "createTestDb"
Cohesion: 0.07
Nodes (62): createPostgresRepository(), listWorkRequests(), toUser(), RequestStatus, toIso(), toNumber(), createPostgresHolidayStore(), toHoliday() (+54 more)

### Community 64 - "getSql"
Cohesion: 0.10
Nodes (37): POST, POST, PATCH, GET, POST, createUserAction(), deactivateUserAction(), reactivateUserAction() (+29 more)

### Community 66 - "ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions"
Cohesion: 0.25
Nodes (5): ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions, Consequences, Context, Decision, Implementation note (TASK-029)

### Community 67 - "invite-user.mjs"
Cohesion: 0.16
Nodes (13): @supabase/supabase-js, Email, inviteUser(), main(), MESSAGES, hostOf(), isLocalUrl(), Email (+5 more)

### Community 69 - "Revision v1.1 — EPIC 2 (2026-11-26)"
Cohesion: 0.12
Nodes (16): API additions (planned), API Design (selected), Architecture Document — LeaveTrack v1.0, Considered and not adopted, Data Model, Data model additions (planned), Deployment changes, Deployment Topology (+8 more)

### Community 70 - "tokens.test.ts"
Cohesion: 0.25
Nodes (7): contrast(), css, dark, light, luminance(), PAIRS, systemDark

### Community 71 - "e2e/helpers.ts"
Cohesion: 0.08
Nodes (47): OPERATIONS, create(), E2E_CRON_SECRET, daysFromToday(), enlargeText(), expectNoHorizontalOverflow(), expectNotUnderHeader(), expectSelectsNotClipped() (+39 more)

### Community 72 - "notifications/types.ts"
Cohesion: 0.05
Nodes (56): append(), writeConflictExceptionMemory(), writeRequestCancelledMemory(), writeRequestDecidedMemory(), writeRequestSubmittedMemory(), writeResolutionProposedMemory(), writeResolutionResponseMemory(), writeWorkRequestDecidedMemory() (+48 more)

### Community 75 - "openapi.test.ts"
Cohesion: 0.09
Nodes (20): BalanceSummarySchema, EmployeeAuditHistorySchema, ErrorCodeSchema, LeaveRequestViewSchema, ResolutionViewSchema, SessionTimingSchema, TeamRequestViewSchema, SessionTiming (+12 more)

### Community 76 - "cn"
Cohesion: 0.12
Nodes (30): setThemeAction(), UserAvatar(), THEME_LABEL, UserMenu(), UserMenuProps, Avatar(), AvatarBadge(), AvatarFallback() (+22 more)

### Community 79 - "Steps"
Cohesion: 0.22
Nodes (8): 0 — Run code review first, 1 — Gather context, 2 — Draft the PR, 3 — Push and open the PR, 4 — Output, /create-pr, Steps, When to use

### Community 80 - "ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port, Consequences, Context, Decision, Options considered

### Community 81 - "ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR, Consequences, Context, Decision, Implementation note (TASK-026)

### Community 82 - "Button"
Cohesion: 0.11
Nodes (67): overrideNameAction(), cancelWorkRequestAction(), decideWorkRequestAction(), processPayrollAction(), recordConflictExceptionAction(), run(), submitWorkRequestAction(), DecisionDialog() (+59 more)

### Community 83 - "zod"
Cohesion: 0.09
Nodes (19): DecideIdentityChangeSchema, firstName, lastName, OverrideNameSchema, reason, RequestIdentityChangeSchema, POLICY_MAX_MONTHS_AHEAD, SchedulePolicyInput (+11 more)

### Community 84 - "vitest"
Cohesion: 0.03
Nodes (88): B30 — PGlite lifecycle and CI memory (2026-11-26), accrualRuns, auditLog, BALANCE_ROWS, baseline(), holidays, LAST_ACCRUAL_AT, LEAVE_TYPE_IDS (+80 more)

### Community 85 - "e2e-supabase-harness.test.ts"
Cohesion: 0.14
Nodes (13): accessTokenFromCookies(), TEST_EMAIL_DOMAIN, testEmail(), assertPortFree(), probePort(), local, @supabase/ssr, harnessDir (+5 more)

### Community 87 - "contract.test.ts"
Cohesion: 0.10
Nodes (20): AccrualResultSchema, CancelLeaveRequestResultSchema, DecideLeaveRequestResultSchema, ErrorEnvelopeSchema, HealthSchema, MarkReadResultSchema, MyLeaveContextSchema, ProposeResolutionResultSchema (+12 more)

### Community 88 - "schedule.ts"
Cohesion: 0.14
Nodes (22): POST, POST, expired, fail(), Failure, policyHistoryAction(), schedulePolicyAction(), withdrawPolicyAction() (+14 more)

### Community 89 - "getAuthProvider"
Cohesion: 0.10
Nodes (36): changePasswordAction(), setPasswordAction(), dynamic, metadata, SetPasswordPage(), dynamic, ForgotPasswordPage(), metadata (+28 more)

### Community 90 - "ref_node_path"
Cohesion: 0.08
Nodes (16): METRICS, rows, dir, script, files(), root, run(), SECRET_VALUES (+8 more)

### Community 92 - "balance-writers.test.ts"
Cohesion: 0.31
Nodes (8): appFiles, files(), MOCK_FIELD, normalise(), root, Table, writersOf(), writesTable()

### Community 93 - "mfa/service.ts"
Cohesion: 0.09
Nodes (26): ADR-LeaveTrack-E014 — Two-Step Verification (TOTP) and Emailed Sign-in Codes, Consequences, Context, Decision, requiresTotp(), totpSatisfied(), MfaResult, ProviderState (+18 more)

### Community 94 - "conflict-exceptions.test.ts"
Cohesion: 0.08
Nodes (29): Holiday, BY_CONSTRAINT, BY_SQLSTATE, DbError, memoryHolidayStore, Row, addHoliday(), HolidayDeps (+21 more)

### Community 95 - "openapi.ts"
Cohesion: 0.07
Nodes (42): ComponentName, COOKIE, JsonSchema, STATUS_TEXT, adminUser, AuditEventSchema, AuditRequestRecordSchema, DecideWarningSchema (+34 more)

### Community 96 - "/dev-tasks-planner"
Cohesion: 0.12
Nodes (16): APPLY — Generate the CSV(s) programmatically, Arguments, /dev-tasks-planner, EVALUATE — Read the source material and the real repo state, Every `Blocked` row cites the exact reason and states the fallback, Every `Done` row states its own Day-1 forward path, Every task cites the project's own established patterns by name, not generic prose, File structure and exact schema (+8 more)

### Community 98 - "ADR-LeaveTrack-E004 — Real Authentication: Supabase Auth with signed sessions"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E004 — Real Authentication: Supabase Auth with signed sessions, Consequences, Context, Decision, Options considered

### Community 99 - "auth.spec.ts"
Cohesion: 0.09
Nodes (32): RFC-6238, acceptInvite(), admin, anon, completeTwoStep(), DEV_NOTICE_TEXT, env, noSession (+24 more)

### Community 100 - "withErrorHandler"
Cohesion: 0.09
Nodes (22): GET, handler(), POST, GET, handler, POST, GET, handler (+14 more)

### Community 102 - "leave-request.ts"
Cohesion: 0.23
Nodes (10): DecisionInput, DecisionSchema, LeaveRequestInput, LeaveRequestSchema, maxLengthMessage(), OVERLAP_MESSAGE, RejectReasonSchema, spanDays() (+2 more)

### Community 105 - "notifications/format.ts"
Cohesion: 0.29
Nodes (10): NotificationBell(), NotificationList(), Props, formatDayNumber(), appliedText(), bellBadge(), bellLabel(), notificationHref() (+2 more)

### Community 111 - "Project Instructions"
Cohesion: 0.22
Nodes (8): Codebase Exploration, Completion Summary, Graphify Integration, Implementation Guidelines, Project Context, Project Instructions, Project-Specific Decisions, Testing and Validation

### Community 112 - "react"
Cohesion: 0.11
Nodes (44): forgotPasswordAction(), LoginState, HIGHLIGHTS, LoginPage(), metadata, NOTICES, signedOutNotice(), AuditFilters() (+36 more)

### Community 113 - "idle-session-guard.tsx"
Cohesion: 0.17
Nodes (33): CancelRequestButton(), RemoveButton(), AcceptButton(), ACTIVITY_EVENTS, IdleSessionGuard(), IdleSessionGuardProps, AlertDialog(), AlertDialogAction() (+25 more)

### Community 114 - "date-range-field.tsx"
Cohesion: 0.21
Nodes (15): DateRangeField(), CalendarHoliday, dayButtonLabel(), dayKind, dayKindLabel(), isoToLocalDate(), localDateToIso(), longDate() (+7 more)

### Community 115 - "identity-changes.test.ts"
Cohesion: 0.05
Nodes (56): ConfirmQuery, GET, displayName(), getIdentityChangeStore(), byId(), changeUser(), dbError(), find() (+48 more)

### Community 116 - "ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar, Consequences, Context, Decision

### Community 117 - "lucide-react"
Cohesion: 0.35
Nodes (7): AppError(), ForbiddenPage(), metadata, NotFound(), StatusScreen(), StatusScreenProps, lucide-react

### Community 118 - "next"
Cohesion: 0.09
Nodes (35): POST, POST, POST, decideLeaveRequestAction(), addHolidayAction(), removeHolidayAction(), run(), markNotificationsReadAction() (+27 more)

### Community 119 - "ADR-LeaveTrack-E011 — HR Settings"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E011 — HR Settings, Consequences, Context, Decision

### Community 120 - "resolutions/page.tsx"
Cohesion: 0.33
Nodes (8): declinedItems(), metadata, ResolutionsPage(), DeclinedItem, parseResolutionTab(), RESOLUTION_TABS, ResolutionTab, ResolutionTabs()

### Community 121 - "provider.ts"
Cohesion: 0.09
Nodes (27): ForgotPasswordState, LEGACY_SESSION_COOKIES, SESSION_COOKIE, sessionCookieOptions(), ChangePasswordResult, EmailChangeConfirmation, EmailLinkType, mockAuthProvider (+19 more)

### Community 122 - "ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash)"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash), Consequences, Context, Decision

### Community 123 - "ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox"
Cohesion: 0.25
Nodes (5): ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox, Consequences, Context, Decision, Implementation note (TASK-037) — in-app nudges; email split out to TASK-058

### Community 126 - "LeaveTrack UI glossary"
Cohesion: 0.22
Nodes (8): Identity changes and photos (TASK-045), LeaveTrack UI glossary, Profile (TASK-044), Settings names (TASK-040), Strings reviewed (TASK-062), Terms, Two-step verification (TASK-046), User administration (TASK-043)

### Community 127 - "profile/actions.ts"
Cohesion: 0.05
Nodes (66): Ctx, DELETE, GET, NO_STORE, PUT, requireSession(), cancelIdentityChangeAction(), confirmAuthenticatorAction() (+58 more)

### Community 128 - "ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts, Consequences, Context, Decision

### Community 129 - "Postgres guards and backfills (learned in TASK-059)"
Cohesion: 0.25
Nodes (7): A BEFORE INSERT trigger sees the proposed row of an upsert, A rule across two tables: lock per owner, then check (TASK-060), JSON parameters and the `postgres` driver (TASK-045), Link an append-only table without an UPDATE, Never edit a migration once it may have run anywhere (TASK-040), Postgres guards and backfills (learned in TASK-059), Re-check under a lock: insert first, then lock

### Community 131 - "set-task-status.mjs"
Cohesion: 0.20
Nodes (6): RFC-4180, matches, previous, STATUSES, [taskId, status, csvArg], temp

### Community 132 - "dev-accounts.ts"
Cohesion: 0.25
Nodes (9): DEV_LOGIN_HOSTS, DevAccount, devLoginAccountsEnabled(), isDevLoginHost(), LOCAL_DEV_PASSWORD, RawEnv, ROLE_ORDER, ON (+1 more)

### Community 133 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Inspect changes, 2 — Stage deliberately, 3 — Write the commit message, 4 — Confirm, /commit, Steps, When to use

### Community 135 - "/scaffold"
Cohesion: 0.25
Nodes (7): APPLY — Generate the Complete Boilerplate, Ecosystem reference, EVALUATE — Understand the Architecture and Design, PLAN — Boilerplate + UI Shell + Project Rules, Prerequisites, /scaffold, VALIDATE — Validate Infrastructure + Design Fidelity

### Community 141 - "instrumentation.ts"
Cohesion: 0.38
Nodes (3): register(), assertEnvOrExit(), register()

### Community 143 - "action-errors.test.ts"
Cohesion: 0.14
Nodes (11): getSession, input, service, appFiles, code(), files(), rel(), root (+3 more)

### Community 146 - "ADR-LeaveTrack-E012 — User Administration"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E012 — User Administration, Consequences, Context, Decision

### Community 147 - "buildOpenApiDocument"
Cohesion: 0.32
Nodes (8): buildOpenApiDocument(), COMPONENTS, errors(), input(), parameters(), ref(), success(), without()

### Community 148 - "users/validation.ts"
Cohesion: 0.40
Nodes (4): ROLES, CreateUserSchema, DeactivateUserSchema, UpdateUserSchema

### Community 149 - "holidays/route.test.ts"
Cohesion: 0.29
Nodes (5): addHoliday, getSession, HR, listHolidays, removeHoliday

### Community 152 - "getSessionSecret"
Cohesion: 0.11
Nodes (24): getSessionSecret(), globalForSession, isClaims(), MAX_TOKEN_LENGTH, newSessionId(), renewClaims(), SessionClaims, sign() (+16 more)

### Community 155 - "login/actions.ts"
Cohesion: 0.10
Nodes (45): checkAuthenticatorCode(), SetPasswordState, EmailCodeState, emailThrottle(), finishFirstFactor(), loginAction(), mfaStepUrl(), MockLoginSchema (+37 more)

### Community 158 - "env.ts"
Cohesion: 0.06
Nodes (35): ASSETS, dynamic, GET, dynamic, GET, GET, notFound(), POST() (+27 more)

### Community 162 - "next.config.ts"
Cohesion: 0.50
Nodes (3): csp, nextConfig, securityHeaders

## Knowledge Gaps
- **1039 isolated node(s):** `@commitlint/config-conventional`, `uvx`, `nexus-mcp`, `semi`, `singleQuote` (+1034 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1306 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **22 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `roles.ts`, `package.json`, `dev-accounts.ts`, `instrumentation.ts`, `action-errors.test.ts`, `login-redirect.test.ts`, `classify.ts`, `holidays/route.test.ts`, `getSessionSecret`, `api/errors.ts`, `login/actions.ts`, `env.ts`, `data/types.ts`, `app-shell.tsx`, `repository.ts`, `store.test.ts`, `cookie-io.ts`, `mock/store.ts`, `AppError`, `request-form.tsx`, `lib/format.ts`, `work-requests.test.ts`, `createTestDb`, `getSql`, `invite-user.mjs`, `tokens.test.ts`, `notifications/types.ts`, `openapi.test.ts`, `e2e-supabase-harness.test.ts`, `contract.test.ts`, `schedule.ts`, `ref_node_path`, `balance-writers.test.ts`, `mfa/service.ts`, `conflict-exceptions.test.ts`, `withErrorHandler`, `leave-request.ts`, `idle-session-guard.tsx`, `date-range-field.tsx`, `identity-changes.test.ts`, `provider.ts`, `profile/actions.ts`?**
  _High betweenness centrality (0.100) - this node is a cross-community bridge._
- **Why does `next` connect `next` to `roles.ts`, `package.json`, `audit/page.tsx`, `holidays/route.test.ts`, `getSessionSecret`, `api/errors.ts`, `login/actions.ts`, `env.ts`, `next.config.ts`, `profile/page.tsx`, `app-shell.tsx`, `getSession`, `cookie-io.ts`, `AppError`, `lib/format.ts`, `getSql`, `cn`, `vitest`, `contract.test.ts`, `schedule.ts`, `getAuthProvider`, `withErrorHandler`, `notifications/format.ts`, `react`, `identity-changes.test.ts`, `lucide-react`, `resolutions/page.tsx`, `provider.ts`, `profile/actions.ts`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
- **Why does `LeaveRepository` connect `data/types.ts` to `ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions`, `postgres-repository.ts`, `repository.ts`, `getSession`, `profile/actions.ts`, `Button`, `vitest`, `Database`, `mock/store.ts`, `conflict-exceptions.test.ts`, `lib/format.ts`, `work-requests.test.ts`, `createTestDb`?**
  _High betweenness centrality (0.023) - this node is a cross-community bridge._
- **What connects `@commitlint/config-conventional`, `uvx`, `nexus-mcp` to the rest of the system?**
  _1039 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Business Requirements Document — LeaveTrack v1.0` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._
- **Should `roles.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1092436974789916 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06060606060606061 - nodes in this community are weakly interconnected._