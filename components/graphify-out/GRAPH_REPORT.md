# Graph Report - components  (2026-12-05)

## Corpus Check
- 109 files · ~40,403 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 716 nodes · 2590 edges · 17 communities (16 shown, 1 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 2 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `127d9d11`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Button
- ref_react
- ext_lib_utils_ts
- propose-dialog.tsx
- user-menu.tsx
- request-form.tsx
- resolution-card.tsx
- balance-chart.tsx
- soft-form.tsx
- holiday-table.tsx
- approval-queue.tsx
- ref_lucide_react
- policy-dialog.tsx
- user-avatar.tsx
- ext_lib_format_ts
- resolution-event-table.tsx
- setting-history.tsx

## God Nodes (most connected - your core abstractions)
1. `Button()` - 93 edges
2. `Alert()` - 59 edges
3. `AlertDescription()` - 58 edges
4. `Label()` - 45 edges
5. `EmptyState()` - 37 edges
6. `Input()` - 37 edges
7. `DialogContent()` - 31 edges
8. `Dialog()` - 29 edges
9. `DialogHeader()` - 29 edges
10. `DialogTitle()` - 29 edges

## Surprising Connections (you probably didn't know these)
- `NotificationList()` --calls--> `Button()`  [EXTRACTED]
  notifications/notification-list.tsx → ui/button.tsx
- `ApprovalQueue()` --calls--> `EmptyState()`  [EXTRACTED]
  approvals/approval-queue.tsx → leave/empty-state.tsx
- `ApprovalQueue()` --calls--> `LeaveTypeBadge()`  [EXTRACTED]
  approvals/approval-queue.tsx → leave/leave-type-badge.tsx
- `ApprovalQueue()` --calls--> `SortableTable()`  [EXTRACTED]
  approvals/approval-queue.tsx → table/sortable-table.tsx
- `ApprovalQueue()` --calls--> `Button()`  [EXTRACTED]
  approvals/approval-queue.tsx → ui/button.tsx

## Import Cycles
- None detected.

## Communities (17 total, 1 thin omitted)

### Community 0 - "Button"
Cohesion: 0.06
Nodes (46): DecisionDialog(), confirm(), handleOpenChange(), DecisionDialogProps, PayrollTable(), ProcessDialog(), PolicyHistory(), describeIdentityChange() (+38 more)

### Community 1 - "ref_react"
Cohesion: 0.06
Nodes (24): CodeInput(), EmailCodeForm(), ForgotPasswordForm(), MfaChallengeForm(), SetPasswordForm(), grouped(), TotpSetup(), TotpSetupProps (+16 more)

### Community 2 - "ext_lib_utils_ts"
Cohesion: 0.06
Nodes (23): NotificationBell(), BalanceCard(), BalanceCardProps, BalanceCardSkeleton(), DayDetail(), dayNote(), LeaveEntry(), DayCell() (+15 more)

### Community 3 - "propose-dialog.tsx"
Cohesion: 0.08
Nodes (31): LoginForm(), LoginFormProps, MockUserOption, ROLE_ORDER, PasswordLoginForm(), PasswordLoginFormProps, ROLE_ORDER, HolidayDialog() (+23 more)

### Community 4 - "user-menu.tsx"
Cohesion: 0.07
Nodes (31): AppShell(), AppShellProps, Brand(), MobileNav(), activeHref(), NAV_ITEMS, NavItem, navItemsFor() (+23 more)

### Community 5 - "request-form.tsx"
Cohesion: 0.05
Nodes (19): DateRangeField(), KEY, EMPTY, localToday(), RequestFormProps, shiftLocalDate(), Calendar(), Chevron() (+11 more)

### Community 6 - "resolution-card.tsx"
Cohesion: 0.11
Nodes (24): CancelRequestButton(), MfaSettings(), RemoveButton(), TurnOffButton(), RecoverySchedule(), AcceptButton(), appliedText(), proposalText() (+16 more)

### Community 7 - "balance-chart.tsx"
Cohesion: 0.14
Nodes (17): BalanceChart(), Row, shapedDot(), ChartLegend(), AXIS_TICK, ChartFrame(), GRID_STROKE, TooltipCard() (+9 more)

### Community 8 - "soft-form.tsx"
Cohesion: 0.15
Nodes (18): ApprovalFilters(), AUDIT_DATE_NOTE, AuditFilters(), capital(), FilterDate(), FilterForm(), FilterSelect(), getHref() (+10 more)

### Community 9 - "holiday-table.tsx"
Cohesion: 0.18
Nodes (16): addedBy(), HolidayTable(), PolicyTable(), ResolutionQueue(), plan(), ResolutionTable(), STATUS_LABEL, features (+8 more)

### Community 10 - "approval-queue.tsx"
Cohesion: 0.13
Nodes (14): ApprovalQueue(), ApprovalQueueProps, BalanceHint(), ActionBadge(), AuditTable(), COLUMNS, OverdrawnNote(), RequestList() (+6 more)

### Community 11 - "ref_lucide_react"
Cohesion: 0.12
Nodes (10): PageHeader(), PageHeaderProps, StatusScreenProps, EmptyState(), EmptyStateProps, NoApproverNotice(), ACTION, IdentityEvents() (+2 more)

### Community 12 - "policy-dialog.tsx"
Cohesion: 0.15
Nodes (7): LEAVE_TYPE_META, NEUTRAL_META, Option, PolicyDialogProps, Option, rateText(), scheduledText()

### Community 13 - "user-avatar.tsx"
Cohesion: 0.18
Nodes (5): UserAvatar(), PhotoControl(), Avatar(), AvatarFallback(), AvatarImage()

### Community 14 - "ext_lib_format_ts"
Cohesion: 0.19
Nodes (4): LeaveTypeBadge(), DeclinedItem, DeclinedReview(), ProposeMode

### Community 15 - "resolution-event-table.tsx"
Cohesion: 0.31
Nodes (6): ACTION_LABEL, actor(), balanceChange(), COLUMNS, eventAmounts(), ResolutionEventTable()

## Knowledge Gaps
- **60 isolated node(s):** `Row`, `Row`, `Row`, `ApprovalQueueProps`, `DecisionDialogProps` (+55 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 273 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Button()` connect `Button` to `ref_react`, `ext_lib_utils_ts`, `propose-dialog.tsx`, `user-menu.tsx`, `request-form.tsx`, `resolution-card.tsx`, `soft-form.tsx`, `holiday-table.tsx`, `approval-queue.tsx`, `ref_lucide_react`, `policy-dialog.tsx`, `user-avatar.tsx`, `ext_lib_format_ts`?**
  _High betweenness centrality (0.131) - this node is a cross-community bridge._
- **Why does `Alert()` connect `ref_react` to `Button`, `ext_lib_utils_ts`, `propose-dialog.tsx`, `request-form.tsx`, `resolution-card.tsx`, `policy-dialog.tsx`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._
- **Why does `AlertDescription()` connect `ref_react` to `Button`, `ext_lib_utils_ts`, `propose-dialog.tsx`, `request-form.tsx`, `resolution-card.tsx`, `policy-dialog.tsx`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **What connects `Row`, `Row`, `Row` to the rest of the system?**
  _60 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Button` be split into smaller, more focused modules?**
  _Cohesion score 0.05614543114543115 - nodes in this community are weakly interconnected._
- **Should `ref_react` be split into smaller, more focused modules?**
  _Cohesion score 0.056679151061173536 - nodes in this community are weakly interconnected._
- **Should `ext_lib_utils_ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05921325051759834 - nodes in this community are weakly interconnected._