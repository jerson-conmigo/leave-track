# Graph Report - leave-track  (2026-12-02)

## Corpus Check
- 620 files · ~333,618 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 6, .csv 2, .example 1)

## Summary
- 3518 nodes · 12272 edges · 158 communities (134 shown, 24 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 248 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0d941059`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Business Requirements Document — LeaveTrack v1.0
- cn
- ADR-LeaveTrack-E001 — Auth & Session Strategy
- Product Requirements Document — LeaveTrack v1.0
- package.json
- Architecture Document — LeaveTrack v1.0
- compilerOptions
- devDependencies
- dependencies
- scripts
- components.json
- date-range-field.tsx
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
- lucide-react
- Steps
- Steps
- AppError
- .prettierrc.json
- pr-verifier.md
- Steps
- Steps
- nexus
- extends
- postcss.config.mjs
- conflict-exceptions.test.ts
- vitest
- set-password/actions.ts
- profile/actions.ts
- roles.ts
- Prove the test can fail (from TASK-010)
- notifications.test.ts
- next
- work-requests/store.ts
- local-only.mjs
- idle-session-guard.tsx
- ADR-LeaveTrack-E013 — Identity Changes, Profile Photos and Requester Pages
- identity-changes.test.ts
- work-requests/memory-store.ts
- Database
- implement-api-route.md
- implement-ui-component.md
- write-migration.md
- contract.test.ts
- provider.ts
- e2e-supabase-harness.test.ts
- lib/format.ts
- work-requests.test.ts
- local-scripts.test.ts
- notifications/types.ts
- Button
- invite-user.mjs
- vercel.json
- Revision v1.1 — EPIC 2 (2026-11-26)
- Role
- e2e/helpers.ts
- createTestDb
- Retro — TASK-046 MFA and one-time codes (2026-12-01)
- openapi.test.ts
- conflicts.ts
- zod
- Steps
- Coding Standards — LeaveTrack
- ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR
- request-form.tsx
- analytics/service.ts
- resolution-visibility.test.ts
- AuthProvider
- schedule.ts
- photos.test.ts
- login/page.tsx
- settings/service.ts
- login/actions.ts
- dashboard/page.tsx
- openapi.ts
- /dev-tasks-planner
- data/types.ts
- business-days.ts
- auth.spec.ts
- /scaffold
- store.test.ts
- balance-chart.tsx
- resolutions/page.tsx
- analytics/types.ts
- accessible-calendar.md
- PageHeader
- postgres-repository.ts
- [key]/route.ts
- balance/page.tsx
- Project Instructions
- User
- analytics/labels.ts
- requireRole
- mfa/service.ts
- getSession
- users/memory-store.ts
- work-requests/service.ts
- ADR-LeaveTrack-E011 — HR Settings
- ok
- balance-writers.test.ts
- ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash)
- ADR-LeaveTrack-E004 — Real Authentication: Supabase Auth with signed sessions
- Retro — TASK-048 Analytics and balance graphs (2026-12-02)
- profile.test.ts
- LeaveTrack UI glossary
- session-renewal.test.ts
- action-errors.test.ts
- Postgres guards and backfills (learned in TASK-059)
- charts.test.ts
- Steps
- photos/service.ts
- instrumentation.ts
- photos/memory-store.ts
- tokens.test.ts
- photos/validation.ts
- reset/route.ts
- getSettingsDeps
- ADR-LeaveTrack-E014 — Two-Step Verification (TOTP) and Emailed Sign-in Codes
- repositories.ts
- expected
- repo-hygiene.test.ts
- ADR-LeaveTrack-E012 — User Administration
- buildOpenApiDocument
- Retro — TASK-063 HR switch for two-step verification (2026-12-02)
- ADR-LeaveTrack-E015 — Analytics and Balance Graphs
- ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox
- ref_node_path
- mfa-card.test.ts
- analytics/page.tsx
- leave-request.ts
- ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts
- session.ts
- ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port

## God Nodes (most connected - your core abstractions)
1. `AppError` - 176 edges
2. `cn()` - 126 edges
3. `vitest` - 122 edges
4. `next` - 117 edges
5. `getSession` - 111 edges
6. `Button()` - 104 edges
7. `ok()` - 86 edges
8. `lucide-react` - 72 edges
9. `createTestDb()` - 68 edges
10. `Alert()` - 64 edges

## Surprising Connections (you probably didn't know these)
- `Measure layout only after it settles (from TASK-055)` --references--> `FormControl()`  [INFERRED]
  knowledge/patterns/implement-and-test.md → components/ui/form.tsx
- `Testing against a real stack` --references--> `isTestEmail()`  [INFERRED]
  knowledge/patterns/supabase-mfa-assurance.md → e2e-supabase/identities.ts
- `Testing` --references--> `seriousA11yViolations()`  [INFERRED]
  knowledge/rules/coding-standards.md → e2e/helpers.ts
- `Decision` --references--> `days()`  [INFERRED]
  docs/arch-docs/ADR-LeaveTrack-E010-Leave-Work-Conflicts.md → lib/analytics/service.ts
- `API route handlers` --references--> `withErrorHandler()`  [INFERRED]
  knowledge/rules/coding-standards.md → lib/api/with-error-handler.ts

## Import Cycles
- None detected.

## Communities (158 total, 24 thin omitted)

### Community 0 - "Business Requirements Document — LeaveTrack v1.0"
Cohesion: 0.09
Nodes (21): Additional Functional Requirements, Additional Risks, Additional Stakeholder Concerns, Additional Success Criteria, Assumptions, Business Context, Business Requirements Document — LeaveTrack v1.0, Constraints (+13 more)

### Community 1 - "cn"
Cohesion: 0.09
Nodes (54): setThemeAction(), grouped(), TotpSetup(), NotificationBell(), UserAvatar(), THEME_LABEL, UserMenu(), UserMenuProps (+46 more)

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

### Community 11 - "date-range-field.tsx"
Cohesion: 0.21
Nodes (15): DateRangeField(), CalendarHoliday, dayButtonLabel(), dayKind, dayKindLabel(), isoToLocalDate(), localDateToIso(), longDate() (+7 more)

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
Cohesion: 0.12
Nodes (30): POST, POST, GET, POST, POST, GET, POST, cancelWorkRequestAction() (+22 more)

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

### Community 25 - "lucide-react"
Cohesion: 0.17
Nodes (15): AuditPage(), metadata, one(), AppError(), ForbiddenPage(), metadata, NotFound(), ALL_EMPLOYEES (+7 more)

### Community 26 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Orient with your knowledge graph (if one exists), 2 — Load context in priority order, 3 — Output this summary, nothing else, 4 — Stop, Arguments, /evaluate, Steps

### Community 27 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Blast radius check, 2 — Write the implementation blueprint, 3 — State constraints, 4 — Stop and wait, /plan, Prerequisite, Steps

### Community 28 - "AppError"
Cohesion: 0.10
Nodes (33): POST, GET, POST, GET, NO_STORE, POST, PATCH, Ctx (+25 more)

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

### Community 36 - "conflict-exceptions.test.ts"
Cohesion: 0.10
Nodes (23): Holiday, memoryHolidayStore, Row, addHoliday(), HolidayDeps, removeHoliday(), requireHr(), HolidayStore (+15 more)

### Community 37 - "vitest"
Cohesion: 0.04
Nodes (76): B30 — PGlite lifecycle and CI memory (2026-11-26), accrualRuns, auditLog, BALANCE_ROWS, baseline(), holidays, LAST_ACCRUAL_AT, LEAVE_TYPE_IDS (+68 more)

### Community 38 - "set-password/actions.ts"
Cohesion: 0.14
Nodes (27): checkAuthenticatorCode(), SetPasswordState, NO_PROVIDER_SESSION, digest(), isSignInThrottled(), MAX_FAILURES_PER_EMAIL, MAX_FAILURES_PER_IP, recordSignInFailure() (+19 more)

### Community 39 - "profile/actions.ts"
Cohesion: 0.10
Nodes (43): cancelIdentityChangeAction(), confirmAuthenticatorAction(), mfaDeps(), removeAuthenticatorAction(), removePhotoAction(), run(), sendEmailConfirmationAction(), startAuthenticatorAction() (+35 more)

### Community 40 - "roles.ts"
Cohesion: 0.12
Nodes (14): canAccess(), isPublicPath(), isRole(), matches(), NEVER_REDIRECT_TO, PUBLIC_PATHS, REDIRECT_BASES, REDIRECT_GUARDS (+6 more)

### Community 41 - "Prove the test can fail (from TASK-010)"
Cohesion: 0.07
Nodes (26): "Authorize before any database access" — prove it with a repository spy (from TASK-015), Browser e2e recipe (from TASK-016), Changing tooling versions: diff the resolved config, measure before thresholding (from TASK-021), Check auth changes with a REAL sign-in, and suspect a stale `next dev` (found in TASK-043), Cross-cutting invariants: matrix + writer registry (from TASK-018), Defense in depth for "exactly once" writes (from TASK-014), e2e: switching users must unload the old pages first (found in TASK-061), Fail-closed configuration: test build time and runtime separately (from TASK-019) (+18 more)

### Community 42 - "notifications.test.ts"
Cohesion: 0.03
Nodes (100): Backend standards, Implementation note (TASK-030), Time-shift probe: find tests that depend on today's date (from TASK-027), daysBefore(), todayUtc(), atomically(), DayCountRule, DecideLeaveRequestResult (+92 more)

### Community 43 - "next"
Cohesion: 0.10
Nodes (37): POST, POST, PATCH, GET, POST, createUserAction(), deactivateUserAction(), overrideNameAction() (+29 more)

### Community 44 - "work-requests/store.ts"
Cohesion: 0.10
Nodes (14): classifyWorkDate(), HOLIDAY, WORK_CLASSIFICATIONS, WorkClassification, HolidayKind, CancelOutcome, ChargingLeave, DecideOutcome (+6 more)

### Community 45 - "local-only.mjs"
Cohesion: 0.14
Nodes (24): listAllAuthUsers(), LOCAL_DEV_PASSWORD, main(), planSeed(), pushArgs(), assertLocal(), exitWith(), LOCAL_HOSTS (+16 more)

### Community 46 - "idle-session-guard.tsx"
Cohesion: 0.21
Nodes (18): ACTIVITY_EVENTS, IdleSessionGuard(), IdleSessionGuardProps, absoluteComesFirst(), absoluteWarningAt(), ANNOUNCE_AT, announcement(), formatCountdown() (+10 more)

### Community 48 - "ADR-LeaveTrack-E013 — Identity Changes, Profile Photos and Requester Pages"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E013 — Identity Changes, Profile Photos and Requester Pages, Consequences, Context, Decision

### Community 50 - "identity-changes.test.ts"
Cohesion: 0.05
Nodes (52): ConfirmQuery, GET, byId(), changeUser(), dbError(), find(), memoryIdentityChangeStore, move() (+44 more)

### Community 52 - "work-requests/memory-store.ts"
Cohesion: 0.17
Nodes (18): Approver, approverLabel(), canDecide(), hasApprover(), Person, append(), writeConflictExceptionMemory(), writeRequestCancelledMemory() (+10 more)

### Community 53 - "Database"
Cohesion: 0.06
Nodes (31): Accrual job (TASK-017), API documentation (TASK-057), Approvals (TASK-026), Balance history (TASK-029), Database, Day 1 hand-off notes, Environment, Holiday / rest day work (TASK-038 Phase B) (+23 more)

### Community 57 - "contract.test.ts"
Cohesion: 0.09
Nodes (21): AccrualResultSchema, DecideLeaveRequestResultSchema, EmployeeAuditHistorySchema, ErrorEnvelopeSchema, HealthSchema, MarkReadResultSchema, MyLeaveContextSchema, ProposeResolutionResultSchema (+13 more)

### Community 58 - "provider.ts"
Cohesion: 0.05
Nodes (44): ForgotPasswordState, CookieJar, CookieToSet, SESSION_MAX_AGE_SECONDS, AssuranceLevel, ChangePasswordResult, EmailChangeConfirmation, EmailLinkType (+36 more)

### Community 59 - "e2e-supabase-harness.test.ts"
Cohesion: 0.17
Nodes (10): accessTokenFromCookies(), TEST_EMAIL_DOMAIN, testEmail(), assertPortFree(), probePort(), local, @supabase/ssr, harnessDir (+2 more)

### Community 60 - "lib/format.ts"
Cohesion: 0.10
Nodes (63): ApprovalQueue(), ApprovalQueueProps, BalanceHint(), ActionBadge(), AuditTable(), ACTION_LABEL, actor(), balanceChange() (+55 more)

### Community 62 - "work-requests.test.ts"
Cohesion: 0.04
Nodes (91): memoryAccrualStore, currentPeriod(), monthsToAccrue(), nextPeriod(), createPostgresAccrualStore(), MAX_CATCH_UP_MONTHS, runMonthlyAccrual(), AccrualOutcome (+83 more)

### Community 63 - "local-scripts.test.ts"
Cohesion: 0.13
Nodes (11): EXCLUDED_SERVICES, run(), SECRET_VALUES, stub, stub, LOCAL_STATUS, makeStub(), root (+3 more)

### Community 64 - "notifications/types.ts"
Cohesion: 0.06
Nodes (47): ACCRUAL_DUE_BY_DAY, APPROVAL_NUDGE_AFTER_DAYS, memoryNudgeStore, nudgeClock(), NudgeDeps, NudgeResult, NudgeStore, createPostgresNudgeStore() (+39 more)

### Community 66 - "Button"
Cohesion: 0.12
Nodes (67): decideIdentityChangeAction(), workRequestHistoryAction(), forgotPasswordAction(), DecisionDialog(), confirm(), handleOpenChange(), DecisionDialogProps, CodeInput() (+59 more)

### Community 67 - "invite-user.mjs"
Cohesion: 0.16
Nodes (14): postgres, @supabase/supabase-js, Email, inviteUser(), main(), MESSAGES, hostOf(), isLocalUrl() (+6 more)

### Community 69 - "Revision v1.1 — EPIC 2 (2026-11-26)"
Cohesion: 0.12
Nodes (16): API additions (planned), API Design (selected), Architecture Document — LeaveTrack v1.0, Considered and not adopted, Data Model, Data model additions (planned), Deployment changes, Deployment Topology (+8 more)

### Community 70 - "Role"
Cohesion: 0.05
Nodes (49): metadata, RootLayout(), viewport, AppShellProps, MobileNav(), activeHref(), NAV_ITEMS, NavItem (+41 more)

### Community 71 - "e2e/helpers.ts"
Cohesion: 0.05
Nodes (66): approvedLeave(), weekday(), OPERATIONS, create(), weekday(), E2E_CRON_SECRET, daysFromToday(), enlargeText() (+58 more)

### Community 72 - "createTestDb"
Cohesion: 0.14
Nodes (38): createPostgresAnalyticsStore(), createPostgresRepository(), toNumber(), createPostgresHolidayStore(), createPostgresCancelStore(), createPostgresDecideStore(), createPostgresSubmitStore(), createPostgresResolutionStore() (+30 more)

### Community 75 - "openapi.test.ts"
Cohesion: 0.11
Nodes (17): BalanceSummarySchema, CancelLeaveRequestResultSchema, ErrorCodeSchema, LeaveRequestViewSchema, ResolutionViewSchema, TeamQueueSchema, TeamRequestViewSchema, SessionTiming (+9 more)

### Community 76 - "conflicts.ts"
Cohesion: 0.29
Nodes (11): hasKeepBothException(), isLive(), memoryChargingLeave(), memoryCoveringLeave(), memoryLeaveCharges(), memoryWorkConflictFor(), byId(), toView() (+3 more)

### Community 77 - "zod"
Cohesion: 0.11
Nodes (15): ROLES, days, DeclineResolutionSchema, FinalizeResolutionInput, FinalizeResolutionSchema, ProposeResolutionInput, ProposeResolutionSchema, ReproposeResolutionInput (+7 more)

### Community 79 - "Steps"
Cohesion: 0.22
Nodes (8): 0 — Run code review first, 1 — Gather context, 2 — Draft the PR, 3 — Push and open the PR, 4 — Output, /create-pr, Steps, When to use

### Community 80 - "Coding Standards — LeaveTrack"
Cohesion: 0.18
Nodes (10): API route handlers, Coding Standards — LeaveTrack, Dependencies, Hard-won rules (from Day 0 VALIDATE), Logging, Next.js 16, Testing, TypeScript (+2 more)

### Community 81 - "ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E005 — Approval Routing: direct manager, HR for managers, HR peer for HR, Consequences, Context, Decision, Implementation note (TASK-026)

### Community 82 - "request-form.tsx"
Cohesion: 0.07
Nodes (54): LoginState, AuditFilters(), AuditFiltersProps, LoginForm(), LoginFormProps, MockUserOption, ROLE_ORDER, PasswordLoginForm() (+46 more)

### Community 83 - "analytics/service.ts"
Cohesion: 0.14
Nodes (19): ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar, Consequences, Context, Decision, SCOPE_LABEL, memoryAnalyticsStore, AnalyticsDeps, balanceSummary() (+11 more)

### Community 84 - "resolution-visibility.test.ts"
Cohesion: 0.04
Nodes (64): applyRecoveries(), applyRecoveries(), appendLedger(), ledgerError(), notificationHref(), writeResolutionProposed(), writeResolutionResponse(), clampAmounts() (+56 more)

### Community 85 - "AuthProvider"
Cohesion: 0.11
Nodes (11): Decision, An HR switch must not depend on per-request reads, Emailed codes, Enforce aal2 where the session is READ, not where it is minted, GoTrue refuses account changes at aal1 once a factor is verified, Removing several factors: the one this session used goes LAST, Supabase MFA: assurance levels and the app session (learned in TASK-046), Testing against a real stack (+3 more)

### Community 88 - "schedule.ts"
Cohesion: 0.11
Nodes (26): POST, POST, expired, fail(), Failure, policyHistoryAction(), schedulePolicyAction(), withdrawPolicyAction() (+18 more)

### Community 89 - "photos.test.ts"
Cohesion: 0.16
Nodes (13): createPostgresPhotoStore(), ANA, Backend, EXE, GIF, HR, JPEG, memory() (+5 more)

### Community 90 - "login/page.tsx"
Cohesion: 0.13
Nodes (17): HIGHLIGHTS, LoginPage(), metadata, NOTICES, signedOutNotice(), SignedOutBroadcast(), DEV_LOGIN_HOSTS, DevAccount (+9 more)

### Community 92 - "settings/service.ts"
Cohesion: 0.17
Nodes (15): labelOf(), SettingHistory(), formatSettingValue(), SETTING_CHANGES_LIMIT, settingDefaults(), SettingsDeps, SettingsStore, SETTING_DEFINITIONS (+7 more)

### Community 93 - "login/actions.ts"
Cohesion: 0.09
Nodes (53): Security rules, POST, changePasswordAction(), setPasswordAction(), dynamic, metadata, SetPasswordPage(), dynamic (+45 more)

### Community 94 - "dashboard/page.tsx"
Cohesion: 0.21
Nodes (19): DashboardPage(), metadata, StatCard(), Loading(), BalanceCard(), BalanceCardProps, BalanceCardSkeleton(), leaveTypeMeta (+11 more)

### Community 95 - "openapi.ts"
Cohesion: 0.07
Nodes (41): ComponentName, COOKIE, JsonSchema, STATUS_TEXT, adminUser, AuditEventSchema, AuditRequestRecordSchema, DecideWarningSchema (+33 more)

### Community 96 - "/dev-tasks-planner"
Cohesion: 0.12
Nodes (16): APPLY — Generate the CSV(s) programmatically, Arguments, /dev-tasks-planner, EVALUATE — Read the source material and the real repo state, Every `Blocked` row cites the exact reason and states the fallback, Every `Done` row states its own Day-1 forward path, Every task cites the project's own established patterns by name, not generic prose, File structure and exact schema (+8 more)

### Community 97 - "data/types.ts"
Cohesion: 0.04
Nodes (51): Database, availableForRequest(), buildBalanceSummaries(), PendingRange, utcDay(), utcMonthBounds(), withinUtcDays(), ratesNow() (+43 more)

### Community 98 - "business-days.ts"
Cohesion: 0.26
Nodes (11): businessDates(), businessDays(), isWeekend(), utc(), ChargeableLeave, HolidayHistory, leaveChargedDates(), leaveChargesDate() (+3 more)

### Community 99 - "auth.spec.ts"
Cohesion: 0.08
Nodes (33): RFC-6238, acceptInvite(), admin, anon, completeTwoStep(), DEV_NOTICE_TEXT, env, noSession (+25 more)

### Community 100 - "/scaffold"
Cohesion: 0.25
Nodes (7): APPLY — Generate the Complete Boilerplate, Ecosystem reference, EVALUATE — Understand the Architecture and Design, PLAN — Boilerplate + UI Shell + Project Rules, Prerequisites, /scaffold, VALIDATE — Validate Infrastructure + Design Fidelity

### Community 102 - "store.test.ts"
Cohesion: 0.23
Nodes (10): createMemoryRateLimitStore(), globalForRateLimit, memoryRateLimitStore, createPostgresRateLimitStore(), BUCKET_SECONDS, bucketStart(), RateLimitStore, RETAIN_SECONDS (+2 more)

### Community 103 - "balance-chart.tsx"
Cohesion: 0.19
Nodes (22): BalanceChart(), Row, shapedDot(), ChartLegend(), AXIS_TICK, ChartFrame(), GRID_STROKE, TooltipCard() (+14 more)

### Community 104 - "resolutions/page.tsx"
Cohesion: 0.33
Nodes (8): declinedItems(), metadata, ResolutionsPage(), DeclinedItem, parseResolutionTab(), RESOLUTION_TABS, ResolutionTab, ResolutionTabs()

### Community 105 - "analytics/types.ts"
Cohesion: 0.12
Nodes (16): year(), ALLOWED_PEOPLE, AnalyticsStore, ANALYTICS_SCOPES, AnalyticsLeaveType, AnalyticsMember, AnalyticsRaw, AnalyticsScope (+8 more)

### Community 107 - "PageHeader"
Cohesion: 0.20
Nodes (17): HolidaysPage(), metadata, AuthenticatedLayout(), metadata, NotificationsPage(), metadata, NewRequestPage(), metadata (+9 more)

### Community 108 - "postgres-repository.ts"
Cohesion: 0.09
Nodes (32): listWorkRequests(), toUser(), UserRow, SqlClient, SqlRow, toIso(), toHoliday(), writeConflictException() (+24 more)

### Community 109 - "[key]/route.ts"
Cohesion: 0.25
Nodes (6): PUT, requireHr(), updateSetting(), ctx, getSession, svc

### Community 110 - "balance/page.tsx"
Cohesion: 0.48
Nodes (6): BalancePage(), metadata, RecoverySchedule(), appliedText(), ResolutionCard(), formatTimeLeft()

### Community 111 - "Project Instructions"
Cohesion: 0.22
Nodes (8): Codebase Exploration, Completion Summary, Graphify Integration, Implementation Guidelines, Project Context, Project Instructions, Project-Specific Decisions, Testing and Validation

### Community 112 - "User"
Cohesion: 0.14
Nodes (8): User, Row, Tx, UserAdminStore, NewUser, UserAdminAction, UserAdminEvent, UserAdminView

### Community 113 - "analytics/labels.ts"
Cohesion: 0.38
Nodes (5): ChartTable(), MONTH_NAMES, monthShort(), SHORT, AnalyticsView

### Community 114 - "requireRole"
Cohesion: 0.12
Nodes (18): AGENTS.md — LeaveTrack, Frontend standards, Git conventions, Project, Quality gates (must pass before merge), Stack, Task tracking, Where things go (+10 more)

### Community 115 - "mfa/service.ts"
Cohesion: 0.11
Nodes (19): requiresTotp(), totpSatisfied(), MfaResult, ProviderState, memoryMfaAuditStore, CODE_FORMAT_MESSAGE, CodeSchema, FactorIdSchema (+11 more)

### Community 116 - "getSession"
Cohesion: 0.18
Nodes (24): GET, NO_STORE, POST, POST, POST, POST, POST, POST (+16 more)

### Community 117 - "users/memory-store.ts"
Cohesion: 0.36
Nodes (6): byId(), change(), dbError(), event(), guard(), memoryUserAdminStore

### Community 118 - "work-requests/service.ts"
Cohesion: 0.13
Nodes (17): WorkRequestDeps, CONFLICT_DISPOSITIONS, ConflictDisposition, ConflictOrigin, OpenConflict, PayrollRecordView, PayrollStatus, WORK_COMPENSATIONS (+9 more)

### Community 119 - "ADR-LeaveTrack-E011 — HR Settings"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E011 — HR Settings, Consequences, Context, Decision

### Community 120 - "ok"
Cohesion: 0.07
Nodes (45): GET, ASSETS, dynamic, GET, dynamic, GET, dynamic, GET (+37 more)

### Community 121 - "balance-writers.test.ts"
Cohesion: 0.31
Nodes (8): appFiles, files(), MOCK_FIELD, normalise(), root, Table, writersOf(), writesTable()

### Community 122 - "ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash)"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash), Consequences, Context, Decision

### Community 123 - "ADR-LeaveTrack-E004 — Real Authentication: Supabase Auth with signed sessions"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E004 — Real Authentication: Supabase Auth with signed sessions, Consequences, Context, Decision, Options considered

### Community 125 - "profile.test.ts"
Cohesion: 0.08
Nodes (25): LEGACY_SESSION_COOKIES, SESSION_COOKIE, sessionCookieOptions(), mockAuthProvider, renewSessionToken(), renewClaims(), SessionClaims, DEACTIVATED_MESSAGE (+17 more)

### Community 126 - "LeaveTrack UI glossary"
Cohesion: 0.20
Nodes (9): Analytics (TASK-048), Identity changes and photos (TASK-045), LeaveTrack UI glossary, Profile (TASK-044), Settings names (TASK-040), Strings reviewed (TASK-062), Terms, Two-step verification (TASK-046) (+1 more)

### Community 127 - "session-renewal.test.ts"
Cohesion: 0.19
Nodes (14): proxyCookieIO(), HEARTBEAT_INTERVAL_SECONDS, HEARTBEAT_PATH, sessionPolicy, shouldRenew(), TOUCH_INTERVAL_SECONDS, WARNING_SECONDS, config (+6 more)

### Community 128 - "action-errors.test.ts"
Cohesion: 0.14
Nodes (11): getSession, input, service, appFiles, code(), files(), rel(), root (+3 more)

### Community 129 - "Postgres guards and backfills (learned in TASK-059)"
Cohesion: 0.25
Nodes (7): A BEFORE INSERT trigger sees the proposed row of an upsert, A rule across two tables: lock per owner, then check (TASK-060), JSON parameters and the `postgres` driver (TASK-045), Link an append-only table without an UPDATE, Never edit a migration once it may have run anywhere (TASK-040), Postgres guards and backfills (learned in TASK-059), Re-check under a lock: insert first, then lock

### Community 130 - "charts.test.ts"
Cohesion: 0.29
Nodes (5): ANA, JORDAN, raw, SICK, VAC

### Community 131 - "Steps"
Cohesion: 0.25
Nodes (7): 1 — Inspect changes, 2 — Stage deliberately, 3 — Write the commit message, 4 — Confirm, /commit, Steps, When to use

### Community 132 - "photos/service.ts"
Cohesion: 0.20
Nodes (9): writeNotificationTo(), asActor(), notifyIfOther(), Actor, PhotoDeps, PhotoStore, PHOTO_MIMES, PhotoMime (+1 more)

### Community 133 - "instrumentation.ts"
Cohesion: 0.38
Nodes (3): register(), assertEnvOrExit(), register()

### Community 134 - "photos/memory-store.ts"
Cohesion: 0.47
Nodes (4): writeNotificationToMemory(), audit(), memoryPhotoStore, nameOf()

### Community 135 - "tokens.test.ts"
Cohesion: 0.25
Nodes (7): contrast(), css, dark, light, luminance(), PAIRS, systemDark

### Community 136 - "photos/validation.ts"
Cohesion: 0.40
Nodes (5): MAX_PHOTO_BYTES, checkPhoto(), detectPhotoMime(), PHOTO_SIZE_MESSAGE, PHOTO_TYPE_MESSAGE

### Community 137 - "reset/route.ts"
Cohesion: 0.22
Nodes (9): notFound(), POST(), tokenMatches(), ADR-LeaveTrack-E002 — Monthly Accrual: Idempotency, Catch-up, and Triggering, Consequences, Context, Decision, Options considered (+1 more)

### Community 141 - "getSettingsDeps"
Cohesion: 0.60
Nodes (4): metadata, SettingsPage(), SettingsForm(), getSettingsDeps()

### Community 142 - "ADR-LeaveTrack-E014 — Two-Step Verification (TOTP) and Emailed Sign-in Codes"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E014 — Two-Step Verification (TOTP) and Emailed Sign-in Codes, Amendment — HR's master switch (TASK-063, 2026-12-02), Consequences, Context

### Community 143 - "repositories.ts"
Cohesion: 0.09
Nodes (15): ADR-LeaveTrack-E006 — Balance Ledger and Negative-Balance Resolutions, Consequences, Context, Decision, Implementation note (TASK-029), selectRepository(), AuditEntryView, AuditFilter (+7 more)

### Community 144 - "expected"
Cohesion: 0.50
Nodes (4): added(), cents(), expected(), usageOf()

### Community 145 - "repo-hygiene.test.ts"
Cohesion: 0.67
Nodes (3): git(), ignored(), root

### Community 146 - "ADR-LeaveTrack-E012 — User Administration"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E012 — User Administration, Consequences, Context, Decision

### Community 147 - "buildOpenApiDocument"
Cohesion: 0.32
Nodes (8): buildOpenApiDocument(), COMPONENTS, errors(), input(), parameters(), ref(), success(), without()

### Community 149 - "ADR-LeaveTrack-E015 — Analytics and Balance Graphs"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E015 — Analytics and Balance Graphs, Consequences, Context, Decision

### Community 151 - "ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox"
Cohesion: 0.25
Nodes (5): ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox, Consequences, Context, Decision, Implementation note (TASK-037) — in-app nudges; email split out to TASK-058

### Community 152 - "ref_node_path"
Cohesion: 0.08
Nodes (14): RFC-4180, METRICS, rows, matches, previous, STATUSES, [taskId, status, csvArg], temp (+6 more)

### Community 154 - "mfa-card.test.ts"
Cohesion: 0.50
Nodes (3): react-dom, card(), factor

### Community 157 - "analytics/page.tsx"
Cohesion: 0.39
Nodes (6): AnalyticsPage(), DESCRIPTION, metadata, PersonPicker(), ViewLinks(), getAnalyticsDeps()

### Community 163 - "leave-request.ts"
Cohesion: 0.21
Nodes (11): DecisionInput, DecisionSchema, LeaveRequestInput, LeaveRequestSchema, MAX_LENGTH_MESSAGE, maxLengthMessage(), OVERLAP_MESSAGE, RejectReasonSchema (+3 more)

### Community 164 - "ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts"
Cohesion: 0.40
Nodes (4): ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts, Consequences, Context, Decision

### Community 166 - "session.ts"
Cohesion: 0.06
Nodes (53): POST, POST, POST, decideLeaveRequestAction(), addHolidayAction(), removeHolidayAction(), run(), markNotificationsReadAction() (+45 more)

### Community 167 - "ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port"
Cohesion: 0.33
Nodes (5): ADR-LeaveTrack-E003 — Data Access: postgres.js over the pooled URL, behind a SQL port, Consequences, Context, Decision, Options considered

## Knowledge Gaps
- **1073 isolated node(s):** `@commitlint/config-conventional`, `uvx`, `nexus-mcp`, `semi`, `singleQuote` (+1068 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1352 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **24 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `action-errors.test.ts`, `charts.test.ts`, `package.json`, `instrumentation.ts`, `tokens.test.ts`, `date-range-field.tsx`, `repo-hygiene.test.ts`, `work-requests/actions.ts`, `ref_node_path`, `mfa-card.test.ts`, `AppError`, `leave-request.ts`, `conflict-exceptions.test.ts`, `session.ts`, `set-password/actions.ts`, `roles.ts`, `notifications.test.ts`, `next`, `work-requests/store.ts`, `idle-session-guard.tsx`, `identity-changes.test.ts`, `contract.test.ts`, `provider.ts`, `e2e-supabase-harness.test.ts`, `lib/format.ts`, `work-requests.test.ts`, `local-scripts.test.ts`, `notifications/types.ts`, `invite-user.mjs`, `Role`, `e2e/helpers.ts`, `createTestDb`, `openapi.test.ts`, `resolution-visibility.test.ts`, `schedule.ts`, `photos.test.ts`, `login/page.tsx`, `settings/service.ts`, `dashboard/page.tsx`, `data/types.ts`, `business-days.ts`, `store.test.ts`, `analytics/types.ts`, `postgres-repository.ts`, `[key]/route.ts`, `mfa/service.ts`, `ok`, `balance-writers.test.ts`, `profile.test.ts`, `session-renewal.test.ts`?**
  _High betweenness centrality (0.136) - this node is a cross-community bridge._
- **Why does `next` connect `next` to `cn`, `package.json`, `reset/route.ts`, `getSettingsDeps`, `work-requests/actions.ts`, `lucide-react`, `AppError`, `analytics/page.tsx`, `vitest`, `session.ts`, `profile/actions.ts`, `set-password/actions.ts`, `roles.ts`, `identity-changes.test.ts`, `contract.test.ts`, `provider.ts`, `lib/format.ts`, `Role`, `e2e/helpers.ts`, `request-form.tsx`, `schedule.ts`, `login/page.tsx`, `login/actions.ts`, `dashboard/page.tsx`, `resolutions/page.tsx`, `analytics/types.ts`, `PageHeader`, `[key]/route.ts`, `balance/page.tsx`, `requireRole`, `getSession`, `ok`, `profile.test.ts`, `session-renewal.test.ts`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._
- **Why does `AppError` connect `AppError` to `photos/service.ts`, `work-requests/actions.ts`, `conflict-exceptions.test.ts`, `vitest`, `session.ts`, `profile/actions.ts`, `set-password/actions.ts`, `notifications.test.ts`, `next`, `identity-changes.test.ts`, `work-requests.test.ts`, `notifications/types.ts`, `schedule.ts`, `settings/service.ts`, `login/actions.ts`, `postgres-repository.ts`, `[key]/route.ts`, `mfa/service.ts`, `getSession`, `work-requests/service.ts`, `ok`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._
- **What connects `@commitlint/config-conventional`, `uvx`, `nexus-mcp` to the rest of the system?**
  _1073 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Business Requirements Document — LeaveTrack v1.0` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._
- **Should `cn` be split into smaller, more focused modules?**
  _Cohesion score 0.0927536231884058 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06060606060606061 - nodes in this community are weakly interconnected._