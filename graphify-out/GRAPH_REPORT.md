# Graph Report - leave-track  (2026-12-01)

## Corpus Check
- 561 files · ~300,301 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 6, .csv 2, .example 1)

## Summary
- 3210 nodes · 11090 edges · 143 communities (123 shown, 20 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 203 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0d850824`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Business Requirements Document — LeaveTrack v1.0
- propose-dialog.tsx
- ADR-LeaveTrack-E001 — Auth & Session Strategy
- Product Requirements Document — LeaveTrack v1.0
- package.json
- Architecture Document — LeaveTrack v1.0
- compilerOptions
- devDependencies
- dependencies
- scripts
- components.json
- nudges-memory.ts
- Step 3: Review
- /epav
- Steps
- Review Checklist
- Review Checklist
- Review Checklist
- Review Checklist
- ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox
- Review Checklist
- Review Checklist
- Review Checklist
- Review Checklist
- Steps
- env.ts
- Steps
- Steps
- forbidden/page.tsx
- .prettierrc.json
- pr-verifier.md
- Steps
- Steps
- nexus
- extends
- postcss.config.mjs
- request-form.tsx
- profile.test.ts
- users/actions.ts
- roles.ts
- user-menu.tsx
- Prove the test can fail (from TASK-010)
- cto-integrity.test.ts
- contract.test.ts
- session-renewal.test.ts
- local-only.mjs
- Coding Standards — LeaveTrack
- ADR-LeaveTrack-E013 — Identity Changes, Profile Photos and Requester Pages
- cookie-io.ts
- propose.test.ts
- Database
- implement-api-route.md
- implement-ui-component.md
- write-migration.md
- AppError
- vitest
- (app)/layout.tsx
- lucide-react
- balance-ledger.test.ts
- work-requests.test.ts
- reset/route.ts
- data/types.ts
- invite-user.mjs
- vercel.json
- Revision v1.1 — EPIC 2 (2026-11-26)
- tokens.test.ts
- e2e/helpers.ts
- resolutions/validation.ts
- local-scripts.test.ts
- openapi.test.ts
- heartbeat-route.test.ts
- next.config.ts
- Steps
- ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port
- ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR
- Button
- zod
- work-requests/service.ts
- getSql
- photo/route.ts
- getSession
- mobile-nav.tsx
- balance-writers.test.ts
- settings/service.ts
- openapi.ts
- /dev-tasks-planner
- idle-session-guard.tsx
- profile/actions.ts
- store.test.ts
- profile/page.tsx
- Role
- notifications/types.ts
- LeaveTrack UI — Design System
- accessible-calendar.md
- settings/index.ts
- day-kind.ts
- Project Instructions
- lib/format.ts
- identity-changes/memory-store.ts
- conflicts.ts
- ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar
- login/actions.ts
- ADR-LeaveTrack-E011 — HR Settings
- Steps
- work-requests/memory-store.ts
- ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash)
- repositories.ts
- photos.test.ts
- LeaveTrack UI glossary
- ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts
- Postgres guards and backfills (learned in TASK-059)
- decide.test.ts
- ref_node_path
- login/page.tsx
- provider.ts
- identity-changes.test.ts
- cn
- repository.ts
- leave-request.ts
- resolutions/page.tsx
- getAuthProvider
- ADR-LeaveTrack-E012 — User Administration
- buildOpenApiDocument
- set-task-status.mjs
- User
- api/errors.ts
- set-task-status.test.ts
- local-env.mjs
- Retro — Day 0 scaffold (2026-11-24)
- action-errors.test.ts

## God Nodes (most connected - your core abstractions)
1. `AppError` - 167 edges
2. `cn()` - 120 edges
3. `next` - 113 edges
4. `vitest` - 112 edges
5. `getSession` - 106 edges
6. `Button()` - 91 edges
7. `ok()` - 86 edges
8. `createTestDb()` - 66 edges
9. `lucide-react` - 65 edges
10. `resetMockDb()` - 59 edges

## Surprising Connections (you probably didn't know these)
- `Measure layout only after it settles (from TASK-055)` --references--> `FormControl()`  [INFERRED]
  knowledge/patterns/implement-and-test.md → components/ui/form.tsx
- `Layout & breakpoints` --references--> `Sheet()`  [INFERRED]
  knowledge/design-system.md → components/ui/sheet.tsx
- `Testing` --references--> `seriousA11yViolations()`  [INFERRED]
  knowledge/rules/coding-standards.md → e2e/helpers.ts
- `API route handlers` --references--> `withErrorHandler()`  [INFERRED]
  knowledge/rules/coding-standards.md → lib/api/with-error-handler.ts
- `Decision` --references--> `requireRole()`  [INFERRED]
  docs/arch-docs/ADR-LeaveTrack-E004-Real-Authentication.md → lib/auth/session.ts

## Import Cycles
- None detected.

## Communities (143 total, 20 thin omitted)

### Community 0 - "Business Requirements Document — LeaveTrack v1.0"
Cohesion: 0.09
Nodes (21): Additional Functional Requirements, Additional Risks, Additional Stakeholder Concerns, Additional Success Criteria, Assumptions, Business Context, Business Requirements Document — LeaveTrack v1.0, Constraints (+13 more)

### Community 1 - "propose-dialog.tsx"
Cohesion: 0.13
Nodes (32): addHolidayAction(), LoginState, ALL_EMPLOYEES, AuditFilters(), AuditFiltersProps, LoginForm(), LoginFormProps, MockUserOption (+24 more)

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

### Community 11 - "nudges-memory.ts"
Cohesion: 0.17
Nodes (15): ACCRUAL_DUE_BY_DAY, APPROVAL_NUDGE_AFTER_DAYS, memoryNudgeStore, nudgeClock(), NudgeDeps, NudgeResult, NudgeStore, createPostgresNudgeStore() (+7 more)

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

### Community 19 - "ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox"
Cohesion: 0.25
Nodes (5): ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox, Consequences, Context, Decision, Implementation note (TASK-037) — in-app nudges; email split out to TASK-058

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

### Community 25 - "env.ts"
Cohesion: 0.10
Nodes (19): register(), DEPLOYED_APP_ENVS, DEPLOYED_VERCEL_ENVS, EnvSchema, IdleTimeoutMinutesSchema, isLocalUrl(), LOCAL_HOSTS, LOCAL_ONLY_WHEN_NOT_DEPLOYED (+11 more)

### Community 26 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Orient with your knowledge graph (if one exists), 2 — Load context in priority order, 3 — Output this summary, nothing else, 4 — Stop, Arguments, /evaluate, Steps

### Community 27 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Blast radius check, 2 — Write the implementation blueprint, 3 — State constraints, 4 — Stop and wait, /plan, Prerequisite, Steps

### Community 28 - "forbidden/page.tsx"
Cohesion: 0.33
Nodes (6): AppError(), ForbiddenPage(), metadata, NotFound(), StatusScreen(), StatusScreenProps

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

### Community 37 - "profile.test.ts"
Cohesion: 0.11
Nodes (16): mockAuthProvider, DEACTIVATED_MESSAGE, getProfileStore(), memoryProfileStore, createPostgresProfileStore(), WRONG_PASSWORD_MESSAGE, ProfileStore, state (+8 more)

### Community 38 - "users/actions.ts"
Cohesion: 0.11
Nodes (34): POST, POST, PATCH, GET, POST, createUserAction(), deactivateUserAction(), decideIdentityChangeAction() (+26 more)

### Community 39 - "roles.ts"
Cohesion: 0.09
Nodes (21): Security changes, TypeScript, canAccess(), isPublicPath(), isRole(), matches(), MAX_REDIRECT_LENGTH, NEVER_REDIRECT_TO (+13 more)

### Community 40 - "user-menu.tsx"
Cohesion: 0.15
Nodes (19): setThemeAction(), AppShellProps, THEME_LABEL, UserMenu(), UserMenuProps, DropdownMenu(), DropdownMenuCheckboxItem(), DropdownMenuContent() (+11 more)

### Community 41 - "Prove the test can fail (from TASK-010)"
Cohesion: 0.07
Nodes (26): "Authorize before any database access" — prove it with a repository spy (from TASK-015), Browser e2e recipe (from TASK-016), Changing tooling versions: diff the resolved config, measure before thresholding (from TASK-021), Check auth changes with a REAL sign-in, and suspect a stale `next dev` (found in TASK-043), Cross-cutting invariants: matrix + writer registry (from TASK-018), Defense in depth for "exactly once" writes (from TASK-014), e2e: switching users must unload the old pages first (found in TASK-061), Fail-closed configuration: test build time and runtime separately (from TASK-019) (+18 more)

### Community 42 - "cto-integrity.test.ts"
Cohesion: 0.03
Nodes (104): Backend standards, decideLeaveRequestAction(), run(), cancelLeaveRequestAction(), submitLeaveRequestAction(), Implementation note (TASK-030), isAppError(), atomically() (+96 more)

### Community 43 - "contract.test.ts"
Cohesion: 0.12
Nodes (18): AccrualResultSchema, DecideLeaveRequestResultSchema, EmployeeAuditHistorySchema, HealthSchema, MarkReadResultSchema, ProposeResolutionResultSchema, ResolutionExpiryResultSchema, SubmitLeaveRequestResultSchema (+10 more)

### Community 44 - "session-renewal.test.ts"
Cohesion: 0.10
Nodes (28): APPLY — Generate the Complete Boilerplate, Ecosystem reference, EVALUATE — Understand the Architecture and Design, PLAN — Boilerplate + UI Shell + Project Rules, Prerequisites, /scaffold, VALIDATE — Validate Infrastructure + Design Fidelity, Next.js 16 (+20 more)

### Community 45 - "local-only.mjs"
Cohesion: 0.19
Nodes (18): listAllAuthUsers(), LOCAL_DEV_PASSWORD, main(), planSeed(), pushArgs(), assertLocal(), exitWith(), LocalOnlyError (+10 more)

### Community 46 - "Coding Standards — LeaveTrack"
Cohesion: 0.22
Nodes (8): API route handlers, Coding Standards — LeaveTrack, Dependencies, Hard-won rules (from Day 0 VALIDATE), Logging, Testing, UI, warn()

### Community 48 - "ADR-LeaveTrack-E013 — Identity Changes, Profile Photos and Requester Pages"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E013 — Identity Changes, Profile Photos and Requester Pages, Consequences, Context, Decision

### Community 50 - "cookie-io.ts"
Cohesion: 0.09
Nodes (17): ADR-LeaveTrack-E004 — Real Authentication: Supabase Auth with signed sessions, Consequences, Context, Decision, Options considered, CookieIO, CookieJar, CookieToSet (+9 more)

### Community 52 - "propose.test.ts"
Cohesion: 0.04
Nodes (60): resetMockDb(), writeResolutionProposed(), clampAmounts(), fromCents(), recoverySchedule(), toCents(), applyAmounts(), assertNoOpen() (+52 more)

### Community 53 - "Database"
Cohesion: 0.06
Nodes (31): Accrual job (TASK-017), API documentation (TASK-057), Approvals (TASK-026), Balance history (TASK-029), Database, Day 1 hand-off notes, Environment, Holiday / rest day work (TASK-038 Phase B) (+23 more)

### Community 57 - "AppError"
Cohesion: 0.18
Nodes (25): POST, POST, POST, POST, POST, proposeResolutionAction(), resolutionTransitionAction(), Transition (+17 more)

### Community 58 - "vitest"
Cohesion: 0.03
Nodes (125): Time-shift probe: find tests that depend on today's date (from TASK-027), B30 — PGlite lifecycle and CI memory (2026-11-26), daysBefore(), accrualRuns, auditLog, BALANCE_ROWS, baseline(), holidays (+117 more)

### Community 59 - "(app)/layout.tsx"
Cohesion: 0.16
Nodes (15): AuthenticatedLayout(), metadata, RootLayout(), viewport, AppShell(), Toaster(), getPhotoStore(), htmlClassFor() (+7 more)

### Community 60 - "lucide-react"
Cohesion: 0.13
Nodes (49): AuditPage(), metadata, one(), removeHolidayAction(), ApprovalQueue(), ApprovalQueueProps, BalanceHint(), ActionBadge() (+41 more)

### Community 62 - "balance-ledger.test.ts"
Cohesion: 0.04
Nodes (70): GET, handler(), POST, getAccrualDeps(), applyRecoveries(), memoryAccrualStore, currentPeriod(), monthsToAccrue() (+62 more)

### Community 63 - "work-requests.test.ts"
Cohesion: 0.09
Nodes (23): LeavePolicyVersion, assertNotAccrued(), dbError(), memoryPolicyStore, createPostgresPolicyStore(), PolicyStore, RecoveryAboveRate, ScheduleOutcome (+15 more)

### Community 64 - "reset/route.ts"
Cohesion: 0.22
Nodes (9): notFound(), POST(), tokenMatches(), ADR-LeaveTrack-E002 — Monthly Accrual: Idempotency, Catch-up, and Triggering, Consequences, Context, Decision, Options considered (+1 more)

### Community 66 - "data/types.ts"
Cohesion: 0.07
Nodes (54): todayUtc(), AuditAction, AuditEvent, AuditRequestRecord, Holiday, LEDGER_SOURCES, LedgerSource, MyLeaveContext (+46 more)

### Community 67 - "invite-user.mjs"
Cohesion: 0.24
Nodes (8): postgres, @supabase/supabase-js, Email, inviteUser(), main(), MESSAGES, hostOf(), USER

### Community 69 - "Revision v1.1 — EPIC 2 (2026-11-26)"
Cohesion: 0.12
Nodes (15): API additions (planned), API Design (selected), Architecture Document — LeaveTrack v1.0, Considered and not adopted, Data Model, Data model additions (planned), Deployment changes, Deployment Topology (+7 more)

### Community 70 - "tokens.test.ts"
Cohesion: 0.25
Nodes (7): contrast(), css, dark, light, luminance(), PAIRS, systemDark

### Community 71 - "e2e/helpers.ts"
Cohesion: 0.05
Nodes (70): OPERATIONS, create(), E2E_CRON_SECRET, daysFromToday(), enlargeText(), expectNoHorizontalOverflow(), expectNotUnderHeader(), expectSelectsNotClipped() (+62 more)

### Community 72 - "resolutions/validation.ts"
Cohesion: 0.17
Nodes (10): days, DeclineResolutionSchema, FinalizeResolutionInput, FinalizeResolutionSchema, ProposeResolutionInput, ProposeResolutionSchema, ReproposeResolutionInput, ReproposeResolutionSchema (+2 more)

### Community 74 - "local-scripts.test.ts"
Cohesion: 0.20
Nodes (9): LOCAL_HOSTS, EXCLUDED_SERVICES, run(), SECRET_VALUES, stub, stub, LOCAL_STATUS, makeStub() (+1 more)

### Community 75 - "openapi.test.ts"
Cohesion: 0.11
Nodes (17): BalanceSummarySchema, CancelLeaveRequestResultSchema, ErrorCodeSchema, LeaveRequestViewSchema, MyLeaveContextSchema, ResolutionViewSchema, TeamRequestViewSchema, SessionTiming (+9 more)

### Community 76 - "heartbeat-route.test.ts"
Cohesion: 0.40
Nodes (3): ErrorEnvelopeSchema, SessionTimingSchema, jar

### Community 77 - "next.config.ts"
Cohesion: 0.50
Nodes (3): csp, nextConfig, securityHeaders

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
Cohesion: 0.15
Nodes (55): forgotPasswordAction(), DecisionDialog(), confirm(), handleOpenChange(), DecisionDialogProps, ForgotPasswordForm(), SetPasswordForm(), ProcessDialog() (+47 more)

### Community 83 - "zod"
Cohesion: 0.12
Nodes (14): HOLIDAY_KINDS, ROLES, AddHolidaySchema, RemoveHolidaySchema, DecideIdentityChangeSchema, firstName, lastName, OverrideNameSchema (+6 more)

### Community 84 - "work-requests/service.ts"
Cohesion: 0.06
Nodes (32): classifyWorkDate(), HOLIDAY, WORK_CLASSIFICATIONS, WorkClassification, HolidayKind, CancelOutcome, ChargingLeave, DecideOutcome (+24 more)

### Community 85 - "getSql"
Cohesion: 0.09
Nodes (36): POST, POST, GET, POST, POST, GET, POST, cancelWorkRequestAction() (+28 more)

### Community 87 - "photo/route.ts"
Cohesion: 0.10
Nodes (32): Ctx, DELETE, GET, NO_STORE, PUT, requireSession(), removePhotoAction(), uploadPhotoAction() (+24 more)

### Community 88 - "getSession"
Cohesion: 0.10
Nodes (31): POST, POST, POST, markNotificationsReadAction(), expired, fail(), Failure, policyHistoryAction() (+23 more)

### Community 90 - "mobile-nav.tsx"
Cohesion: 0.33
Nodes (10): MobileNav(), Sheet(), SheetContent(), SheetDescription(), SheetFooter(), SheetHeader(), SheetOverlay(), SheetPortal() (+2 more)

### Community 92 - "balance-writers.test.ts"
Cohesion: 0.31
Nodes (8): appFiles, files(), MOCK_FIELD, normalise(), root, Table, writersOf(), writesTable()

### Community 94 - "settings/service.ts"
Cohesion: 0.19
Nodes (14): labelOf(), SettingHistory(), shown(), SETTING_CHANGES_LIMIT, SettingsDeps, SettingsStore, SETTING_DEFINITIONS, SETTING_KEYS (+6 more)

### Community 95 - "openapi.ts"
Cohesion: 0.07
Nodes (41): ComponentName, COOKIE, JsonSchema, STATUS_TEXT, adminUser, AuditEventSchema, AuditRequestRecordSchema, DecideWarningSchema (+33 more)

### Community 96 - "/dev-tasks-planner"
Cohesion: 0.12
Nodes (16): APPLY — Generate the CSV(s) programmatically, Arguments, /dev-tasks-planner, EVALUATE — Read the source material and the real repo state, Every `Blocked` row cites the exact reason and states the fallback, Every `Done` row states its own Day-1 forward path, Every task cites the project's own established patterns by name, not generic prose, File structure and exact schema (+8 more)

### Community 97 - "idle-session-guard.tsx"
Cohesion: 0.16
Nodes (31): CancelRequestButton(), AcceptButton(), ACTIVITY_EVENTS, IdleSessionGuard(), IdleSessionGuardProps, AlertDialog(), AlertDialogAction(), AlertDialogCancel() (+23 more)

### Community 98 - "profile/actions.ts"
Cohesion: 0.10
Nodes (35): POST, GET, POST, POST, GET, NO_STORE, POST, PATCH (+27 more)

### Community 100 - "store.test.ts"
Cohesion: 0.22
Nodes (11): getRateLimitStore(), createMemoryRateLimitStore(), globalForRateLimit, memoryRateLimitStore, createPostgresRateLimitStore(), BUCKET_SECONDS, bucketStart(), RateLimitStore (+3 more)

### Community 102 - "profile/page.tsx"
Cohesion: 0.09
Nodes (47): AGENTS.md — LeaveTrack, Frontend standards, Git conventions, Project, Quality gates (must pass before merge), Security rules, Stack, Task tracking (+39 more)

### Community 103 - "Role"
Cohesion: 0.29
Nodes (9): activeHref(), NAV_ITEMS, NavItem, navItemsFor(), REQUESTER_HREFS, GROUP_LABEL, SidebarNav(), SidebarNavProps (+1 more)

### Community 104 - "notifications/types.ts"
Cohesion: 0.08
Nodes (24): accrualMissedKey(), AccrualMissedPayload, IdentityChangeAppliedPayload, IdentityChangeDecidedPayload, IdentityChangeRequestedPayload, NOTIFICATION_TYPES, NotificationBase, NotificationType (+16 more)

### Community 105 - "LeaveTrack UI — Design System"
Cohesion: 0.12
Nodes (15): Backlog, Color tokens, Components, Core, Dark theme (TASK-047), Iconography, Layout & breakpoints, Leave types (+7 more)

### Community 108 - "settings/index.ts"
Cohesion: 0.17
Nodes (16): PUT, GET, updateSettingAction(), metadata, SettingsPage(), save(), SettingsForm(), ActionResult (+8 more)

### Community 110 - "day-kind.ts"
Cohesion: 0.24
Nodes (14): DateRangeField(), businessDates(), businessDays(), isWeekend(), utc(), dayButtonLabel(), dayKind, dayKindLabel() (+6 more)

### Community 111 - "Project Instructions"
Cohesion: 0.22
Nodes (8): Codebase Exploration, Completion Summary, Graphify Integration, Implementation Guidelines, Project Context, Project Instructions, Project-Specific Decisions, Testing and Validation

### Community 112 - "lib/format.ts"
Cohesion: 0.09
Nodes (44): metadata, NotificationsPage(), metadata, PayrollPage(), workRequestHistoryAction(), eventAmounts(), NotificationList(), Props (+36 more)

### Community 113 - "identity-changes/memory-store.ts"
Cohesion: 0.09
Nodes (21): byId(), changeUser(), dbError(), find(), move(), nameOf(), OPEN, view() (+13 more)

### Community 115 - "conflicts.ts"
Cohesion: 0.19
Nodes (16): ChargeableLeave, HolidayHistory, leaveChargedDates(), leaveChargesDate(), ms(), hasKeepBothException(), isLive(), memoryChargingLeave() (+8 more)

### Community 116 - "ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar, Consequences, Context, Decision

### Community 118 - "login/actions.ts"
Cohesion: 0.17
Nodes (23): MockLoginSchema, next, passwordLoginAction(), PasswordLoginSchema, clientIp(), digest(), isSignInThrottled(), MAX_FAILURES_PER_EMAIL (+15 more)

### Community 119 - "ADR-LeaveTrack-E011 — HR Settings"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E011 — HR Settings, Consequences, Context, Decision

### Community 120 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Inspect changes, 2 — Stage deliberately, 3 — Write the commit message, 4 — Confirm, /commit, Steps, When to use

### Community 121 - "work-requests/memory-store.ts"
Cohesion: 0.16
Nodes (19): Approver, approverLabel(), canDecide(), hasApprover(), Person, append(), writeConflictExceptionMemory(), writeNotificationToMemory() (+11 more)

### Community 122 - "ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash)"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash), Consequences, Context, Decision

### Community 123 - "repositories.ts"
Cohesion: 0.06
Nodes (25): ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions, Consequences, Context, Decision, Implementation note (TASK-029), LeaveRepository, selectRepository(), AuditEntryView (+17 more)

### Community 125 - "photos.test.ts"
Cohesion: 0.17
Nodes (12): ANA, Backend, EXE, GIF, HR, JPEG, memory(), PNG (+4 more)

### Community 126 - "LeaveTrack UI glossary"
Cohesion: 0.25
Nodes (7): Identity changes and photos (TASK-045), LeaveTrack UI glossary, Profile (TASK-044), Settings names (TASK-040), Strings reviewed (TASK-062), Terms, User administration (TASK-043)

### Community 128 - "ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts, Consequences, Context, Decision

### Community 129 - "Postgres guards and backfills (learned in TASK-059)"
Cohesion: 0.25
Nodes (7): A BEFORE INSERT trigger sees the proposed row of an upsert, A rule across two tables: lock per owner, then check (TASK-060), JSON parameters and the `postgres` driver (TASK-045), Link an append-only table without an UPDATE, Never edit a migration once it may have run anywhere (TASK-040), Postgres guards and backfills (learned in TASK-059), Re-check under a lock: insert first, then lock

### Community 130 - "decide.test.ts"
Cohesion: 0.21
Nodes (10): ANA, audit(), balance(), BEN, CARLA, MAYA, R, requestRow() (+2 more)

### Community 131 - "ref_node_path"
Cohesion: 0.11
Nodes (9): METRICS, rows, dir, script, files(), root, git(), ignored() (+1 more)

### Community 132 - "login/page.tsx"
Cohesion: 0.13
Nodes (17): HIGHLIGHTS, LoginPage(), metadata, NOTICES, signedOutNotice(), SignedOutBroadcast(), DEV_LOGIN_HOSTS, DevAccount (+9 more)

### Community 133 - "provider.ts"
Cohesion: 0.08
Nodes (33): ChangePasswordResult, EmailChangeConfirmation, EmailLinkType, NO_PROVIDER_SESSION, ProviderResult, renewSessionToken(), sessionTokens, supabaseAuthProvider (+25 more)

### Community 135 - "identity-changes.test.ts"
Cohesion: 0.11
Nodes (22): memoryIdentityChangeStore, Actor, confirmEmailChangeLink(), ConfirmLinkDeps, DEMO_EMAIL_MESSAGE, EmailConfirmationDeps, expireStale(), IDENTITY_EVENTS_LIMIT (+14 more)

### Community 136 - "cn"
Cohesion: 0.13
Nodes (23): NotificationBell(), UserAvatar(), Avatar(), AvatarBadge(), AvatarFallback(), AvatarGroup(), AvatarGroupCount(), AvatarImage() (+15 more)

### Community 137 - "repository.ts"
Cohesion: 0.07
Nodes (54): Database, applyRecoveries(), availableForRequest(), buildBalanceSummaries(), PendingRange, utcDay(), utcMonthBounds(), withinUtcDays() (+46 more)

### Community 142 - "leave-request.ts"
Cohesion: 0.25
Nodes (9): DecisionInput, DecisionSchema, LeaveRequestInput, LeaveRequestSchema, maxLengthMessage(), RejectReasonSchema, spanDays(), WORK_CONFLICT_MESSAGE (+1 more)

### Community 143 - "resolutions/page.tsx"
Cohesion: 0.27
Nodes (10): declinedItems(), metadata, ResolutionsPage(), DeclinedItem, DeclinedReview(), ProposeMode, parseResolutionTab(), RESOLUTION_TABS (+2 more)

### Community 144 - "getAuthProvider"
Cohesion: 0.13
Nodes (24): changePasswordAction(), setPasswordAction(), SetPasswordState, dynamic, metadata, SetPasswordPage(), ForgotPasswordState, dynamic (+16 more)

### Community 146 - "ADR-LeaveTrack-E012 — User Administration"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E012 — User Administration, Consequences, Context, Decision

### Community 147 - "buildOpenApiDocument"
Cohesion: 0.32
Nodes (8): buildOpenApiDocument(), COMPONENTS, errors(), input(), parameters(), ref(), success(), without()

### Community 148 - "set-task-status.mjs"
Cohesion: 0.20
Nodes (6): RFC-4180, matches, previous, STATUSES, [taskId, status, csvArg], temp

### Community 150 - "User"
Cohesion: 0.11
Nodes (15): displayName(), User, byId(), change(), dbError(), event(), guard(), memoryUserAdminStore (+7 more)

### Community 151 - "api/errors.ts"
Cohesion: 0.07
Nodes (48): GET, ASSETS, dynamic, GET, dynamic, GET, dynamic, GET (+40 more)

### Community 152 - "set-task-status.test.ts"
Cohesion: 0.29
Nodes (3): dir, root, script

### Community 153 - "local-env.mjs"
Cohesion: 0.39
Nodes (6): isLocalUrl(), main(), managedValues(), planEnvFile(), unquote(), URL_KEYS

### Community 155 - "Retro — Day 0 scaffold (2026-11-24)"
Cohesion: 0.33
Nodes (5): Coverage baseline (TASK-021, 2026-11-26), EPIC 2 planning (2026-11-26), Fixed in VALIDATE, Retro — Day 0 scaffold (2026-11-24), What went well

### Community 157 - "action-errors.test.ts"
Cohesion: 0.14
Nodes (11): getSession, input, service, appFiles, code(), files(), rel(), root (+3 more)

## Knowledge Gaps
- **1004 isolated node(s):** `@commitlint/config-conventional`, `uvx`, `nexus-mcp`, `semi`, `singleQuote` (+999 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1252 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **20 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `decide.test.ts`, `ref_node_path`, `package.json`, `login/page.tsx`, `provider.ts`, `identity-changes.test.ts`, `repository.ts`, `leave-request.ts`, `api/errors.ts`, `set-task-status.test.ts`, `env.ts`, `action-errors.test.ts`, `request-form.tsx`, `profile.test.ts`, `users/actions.ts`, `roles.ts`, `cto-integrity.test.ts`, `contract.test.ts`, `session-renewal.test.ts`, `cookie-io.ts`, `propose.test.ts`, `(app)/layout.tsx`, `lucide-react`, `balance-ledger.test.ts`, `work-requests.test.ts`, `data/types.ts`, `invite-user.mjs`, `tokens.test.ts`, `e2e/helpers.ts`, `local-scripts.test.ts`, `openapi.test.ts`, `heartbeat-route.test.ts`, `work-requests/service.ts`, `getSql`, `getSession`, `balance-writers.test.ts`, `idle-session-guard.tsx`, `profile/actions.ts`, `store.test.ts`, `settings/index.ts`, `day-kind.ts`, `lib/format.ts`, `login/actions.ts`, `photos.test.ts`?**
  _High betweenness centrality (0.108) - this node is a cross-community bridge._
- **Why does `next` connect `AppError` to `propose-dialog.tsx`, `login/page.tsx`, `package.json`, `provider.ts`, `cn`, `resolutions/page.tsx`, `getAuthProvider`, `api/errors.ts`, `forbidden/page.tsx`, `profile.test.ts`, `users/actions.ts`, `roles.ts`, `user-menu.tsx`, `cto-integrity.test.ts`, `contract.test.ts`, `session-renewal.test.ts`, `cookie-io.ts`, `vitest`, `(app)/layout.tsx`, `lucide-react`, `balance-ledger.test.ts`, `reset/route.ts`, `heartbeat-route.test.ts`, `next.config.ts`, `getSql`, `photo/route.ts`, `getSession`, `profile/actions.ts`, `profile/page.tsx`, `Role`, `settings/index.ts`, `lib/format.ts`, `login/actions.ts`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **Why does `AppError` connect `AppError` to `profile/actions.ts`, `data/types.ts`, `decide.test.ts`, `users/actions.ts`, `identity-changes.test.ts`, `roles.ts`, `cto-integrity.test.ts`, `nudges-memory.ts`, `settings/index.ts`, `settings/service.ts`, `getSql`, `photo/route.ts`, `api/errors.ts`, `getSession`, `login/actions.ts`, `vitest`, `work-requests/service.ts`, `balance-ledger.test.ts`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **What connects `@commitlint/config-conventional`, `uvx`, `nexus-mcp` to the rest of the system?**
  _1004 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Business Requirements Document — LeaveTrack v1.0` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._
- **Should `propose-dialog.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12682926829268293 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06060606060606061 - nodes in this community are weakly interconnected._