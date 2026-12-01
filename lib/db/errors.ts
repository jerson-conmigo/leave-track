import { AppError, type ErrorCode } from "@/lib/api/errors";
import { MAX_LENGTH_MESSAGE, OVERLAP_MESSAGE } from "@/lib/validation/leave-request";

/**
 * Translate known database constraint violations into the app's error envelope,
 * so a client sees e.g. 409 CONFLICT instead of a generic 500. Matching is by
 * SQLSTATE + constraint NAME only — never by message text. Works with both drivers:
 * PGlite exposes `constraint`, postgres.js exposes `constraint_name`.
 * Returns null for anything unknown (it stays a logged 500).
 */
type DbError = { code?: unknown; constraint?: unknown; constraint_name?: unknown };

const BY_CONSTRAINT: Record<string, { sqlstate: string; code: ErrorCode; message: string }> = {
  leave_type_must_track_balance: {
    sqlstate: "23514",
    code: "VALIDATION_ERROR",
    message: "This leave type doesn't track a balance.",
  },
  leave_type_has_balances: {
    sqlstate: "23514",
    code: "CONFLICT",
    message: "This leave type still has balances or policies.",
  },
  // TASK-026: nobody decides their own request (backstop behind can_decide; 403 like the app).
  leave_requests_no_self_decision: {
    sqlstate: "23514",
    code: "FORBIDDEN",
    message: "You can't decide your own leave request.",
  },
  // TASK-027 (US-16, BR-13): request integrity backstops — 400 like the app's own checks.
  leave_requests_no_overlap: {
    sqlstate: "23P01", // exclusion_violation
    code: "VALIDATION_ERROR",
    message: OVERLAP_MESSAGE,
  },
  leave_requests_max_length: {
    sqlstate: "23514",
    code: "VALIDATION_ERROR",
    message: MAX_LENGTH_MESSAGE,
  },
  leave_requests_backdate_window: {
    sqlstate: "23514",
    code: "VALIDATION_ERROR",
    message: "This start date is too far in the past for this leave type.",
  },
  // TASK-029: the balance ledger is append-only and records each change once.
  balance_ledger_source_key_key: {
    sqlstate: "23505",
    code: "CONFLICT",
    message: "This balance change was already recorded.",
  },
  balance_ledger_append_only: {
    sqlstate: "23001",
    code: "CONFLICT",
    message: "Balance history can't be changed.",
  },
  // TASK-030: one outbox row per (event, recipient) — a replay is refused.
  notification_outbox_idempotency_key_key: {
    sqlstate: "23505",
    code: "CONFLICT",
    message: "This notification was already queued.",
  },
  // TASK-028: cancellation backstops.
  audit_log_one_cancellation_per_request: {
    sqlstate: "23505",
    code: "CONFLICT",
    message: "This request has already been cancelled.",
  },
  leave_requests_cancel_final: {
    sqlstate: "23514",
    code: "CONFLICT",
    message: "A cancelled request can't be changed.",
  },
  // TASK-033: responses and HR review.
  balance_resolutions_applied_consistent: {
    sqlstate: "23514",
    code: "VALIDATION_ERROR",
    message: "Applied amounts don't match the resolution's status.",
  },
  balance_resolutions_closed_consistent: {
    sqlstate: "23514",
    code: "VALIDATION_ERROR",
    message: "Only open resolutions can be left without a closing time.",
  },
  balance_resolutions_final_reason_length: {
    sqlstate: "23514",
    code: "VALIDATION_ERROR",
    message: "The reason must be 3 to 500 characters.",
  },
  // TASK-031: resolution schema (US-09, ADR-E006).
  balance_resolutions_status_valid: {
    sqlstate: "23514",
    code: "VALIDATION_ERROR",
    message: "Unknown resolution status.",
  },
  balance_resolutions_deficit_positive: {
    sqlstate: "23514",
    code: "VALIDATION_ERROR",
    message: "A resolution needs a deficit to resolve.",
  },
  balance_resolutions_amounts_nonnegative: {
    sqlstate: "23514",
    code: "VALIDATION_ERROR",
    message: "Resolution amounts can't be negative.",
  },
  balance_resolutions_amounts_match_deficit: {
    sqlstate: "23514",
    code: "VALIDATION_ERROR",
    message: "Unpaid and recovery days must add up to the deficit.",
  },
  balance_resolutions_recovery_schedule: {
    sqlstate: "23514",
    code: "VALIDATION_ERROR",
    message: "A recovery needs a start month and at least one month.",
  },
  balance_resolutions_proposal_number_range: {
    sqlstate: "23514",
    code: "VALIDATION_ERROR",
    message: "A deficit can be proposed at most twice.",
  },
  balance_resolutions_one_open: {
    sqlstate: "23505",
    code: "CONFLICT",
    message: "There's already an open resolution for this balance.",
  },
  // TASK-059 — CTO integrity. The floor is the backstop behind the service's own refusals
  // (submission 400, approval 409); the ledger checks only fire on a programming error.
  leave_balances_non_accruing_floor: {
    sqlstate: "23514",
    code: "CONFLICT",
    message: "This would take the balance below zero, which isn't allowed for this leave type.",
  },
  balance_ledger_compensation_linked: {
    sqlstate: "23514",
    code: "INTERNAL_ERROR",
    message: "A CTO credit must be linked to its work request.",
  },
  balance_ledger_compensation_once: {
    sqlstate: "23505",
    code: "INTERNAL_ERROR",
    message: "This work request was already credited.",
  },
  balance_ledger_compensation_valid: {
    sqlstate: "23514",
    code: "INTERNAL_ERROR",
    message: "A CTO credit must match an approved CTO work request.",
  },
  // TASK-043 — user administration (the service checks first; these are the backstops).
  users_last_hr_admin: {
    sqlstate: "23514",
    code: "CONFLICT",
    message: "There must be at least one active HR Admin.",
  },
  users_manager_cycle: {
    sqlstate: "23514",
    code: "VALIDATION_ERROR",
    message: "That manager would create a loop of managers.",
  },
  users_manager_active: {
    sqlstate: "23514",
    code: "VALIDATION_ERROR",
    message: "Choose an active manager.",
  },
  users_manager_has_reports: {
    sqlstate: "23514",
    code: "CONFLICT",
    message: "This person still manages people. Move their reports to another manager first.",
  },
  users_email_key: {
    sqlstate: "23505",
    code: "CONFLICT",
    message: "A user with this email already exists.",
  },
  users_not_own_manager: {
    sqlstate: "23514",
    code: "VALIDATION_ERROR",
    message: "A person can't be their own manager.",
  },
  user_admin_events_append_only: {
    sqlstate: "23001",
    code: "CONFLICT",
    message: "User history can't be changed.",
  },
  // TASK-040 — HR settings (the service validates first; these are the backstops).
  app_settings_session_idle_timeout_minutes_range: {
    sqlstate: "23514",
    code: "VALIDATION_ERROR",
    message: "Enter a whole number from 5 to 480 minutes.",
  },
  app_settings_max_request_days_range: {
    sqlstate: "23514",
    code: "VALIDATION_ERROR",
    message: "Enter a whole number from 1 to 365 calendar days.",
  },
  app_settings_cto_hours_per_day_range: {
    sqlstate: "23514",
    code: "VALIDATION_ERROR",
    message: "Enter a number from 1 to 24 hours.",
  },
  app_settings_hr_setting_attributed: {
    sqlstate: "23514",
    code: "VALIDATION_ERROR",
    message: "A setting change must record the HR Admin who made it.",
  },
  app_setting_changes_append_only: {
    sqlstate: "23001",
    code: "CONFLICT",
    message: "Settings history can't be changed.",
  },
  // TASK-060 — leave ↔ work-request conflicts (the services' own pre-checks give the specific
  // message; these are the race-proof backstops) and HR exception records.
  work_requests_leave_conflict: {
    sqlstate: "23514",
    code: "VALIDATION_ERROR",
    message:
      "You're on leave that day. A day can't be both leave and claimed work — if you were called in, ask HR to record an exception.",
  },
  leave_requests_work_conflict: {
    sqlstate: "23514",
    code: "VALIDATION_ERROR",
    message:
      "You have a weekend & holiday work request for one of these days. A day can't be both leave and claimed work — change your dates, withdraw the work request, or ask HR to record an exception.",
  },
  work_conflict_exceptions_hr_only: {
    sqlstate: "23514",
    code: "FORBIDDEN",
    message: "Only an HR Admin can record a leave / work-request exception.",
  },
  work_conflict_exceptions_not_own: {
    sqlstate: "23514",
    code: "FORBIDDEN",
    message: "You can't record an exception for your own leave or work.",
  },
  work_conflict_exceptions_reason_length: {
    sqlstate: "23514",
    code: "VALIDATION_ERROR",
    message: "Give a reason of 3–500 characters.",
  },
  work_conflict_exceptions_records_match: {
    sqlstate: "23514",
    code: "VALIDATION_ERROR",
    message: "That leave or work request doesn't belong to this employee and date.",
  },
  work_conflict_exceptions_no_conflict: {
    sqlstate: "23514",
    code: "VALIDATION_ERROR",
    message: "This employee has no live leave or work request on that date to resolve.",
  },
  work_conflict_exceptions_new_keeps_both: {
    sqlstate: "23514",
    code: "VALIDATION_ERROR",
    message: "A new conflict can only be resolved by keeping both records.",
  },
  work_conflict_exceptions_one_per_date: {
    sqlstate: "23505",
    code: "CONFLICT",
    message: "HR has already recorded this for that employee and date.",
  },
  work_conflict_exceptions_append_only: {
    sqlstate: "23001",
    code: "CONFLICT",
    message: "Exception records can't be changed.",
  },
  // TASK-038 Phase B — work requests, CTO and payroll records.
  leave_type_must_accrue: {
    sqlstate: "23514",
    code: "VALIDATION_ERROR",
    message:
      "CTO is credited only by approved weekend & holiday work, so it has no accrual policy.",
  },
  work_requests_one_live_per_date: {
    sqlstate: "23505",
    code: "CONFLICT",
    message: "You already have a pending or approved work request for that date.",
  },
  work_requests_no_self_decision: {
    sqlstate: "23514",
    code: "FORBIDDEN",
    message: "You can't decide your own work request.",
  },
  work_requests_reject_reason: {
    sqlstate: "23514",
    code: "VALIDATION_ERROR",
    message: "Give the employee a reason (at least 3 characters).",
  },
  work_requests_hours_range: {
    sqlstate: "23514",
    code: "VALIDATION_ERROR",
    message: "Hours must be between 0.25 and 24.",
  },
  work_requests_transition_guard: {
    sqlstate: "23001",
    code: "CONFLICT",
    message: "That work request has already been decided or withdrawn.",
  },
  app_settings_cto_hours_per_day_confirmed: {
    sqlstate: "23514",
    code: "VALIDATION_ERROR",
    message: "The CTO hours-per-day setting must record the HR Admin who confirmed it.",
  },
  work_request_events_append_only: {
    sqlstate: "23001",
    code: "CONFLICT",
    message: "Work request history can't be changed.",
  },
  payroll_compensation_records_request_key: {
    sqlstate: "23505",
    code: "CONFLICT",
    message: "This work request already has a payroll record.",
  },
  payroll_compensation_records_guard: {
    sqlstate: "23001",
    code: "CONFLICT",
    message: "A payroll record can only be marked processed once.",
  },
  payroll_compensation_records_no_self_processing: {
    sqlstate: "23514",
    code: "FORBIDDEN",
    message: "You can't process your own compensation.",
  },
  // TASK-038 — holidays and stored day counts.
  holidays_live_date_key: {
    sqlstate: "23505",
    code: "CONFLICT",
    message: "There's already a holiday on that date.",
  },
  holidays_remove_future_only: {
    sqlstate: "23514",
    code: "CONFLICT",
    message: "That holiday has already started or passed, so it stays in the calendar.",
  },
  holidays_append_only: {
    sqlstate: "23001",
    code: "CONFLICT",
    message: "Holidays can't be edited. Remove it (before its date) and add it again.",
  },
  holidays_kind_valid: {
    sqlstate: "23514",
    code: "VALIDATION_ERROR",
    message: "Choose the kind of holiday.",
  },
  holidays_name_length: {
    sqlstate: "23514",
    code: "VALIDATION_ERROR",
    message: "Name the holiday (2–100 characters).",
  },
  leave_requests_days_immutable: {
    sqlstate: "23514",
    code: "CONFLICT",
    message: "A request's day count is fixed when it is submitted.",
  },
  // TASK-039 — effective-dated policy versions.
  leave_policy_versions_user_type_month_key: {
    sqlstate: "23505",
    code: "CONFLICT",
    message:
      "A rate is already scheduled for that month. Withdraw it first, or choose another month.",
  },
  policy_effective_month_already_accrued: {
    sqlstate: "23514",
    code: "CONFLICT",
    message:
      "That month has already been accrued, so its rate can't change. Choose the first day of next month or later.",
  },
  leave_policy_versions_month: {
    sqlstate: "23514",
    code: "VALIDATION_ERROR",
    message: "A policy takes effect on the first day of a month.",
  },
  leave_policy_versions_accrual_per_month_check: {
    sqlstate: "23514",
    code: "VALIDATION_ERROR",
    message: "The monthly accrual can't be negative.",
  },
  leave_policy_versions_append_only: {
    sqlstate: "23001",
    code: "CONFLICT",
    message: "Policy history can't be changed. Schedule a new rate instead.",
  },
  balance_recoveries_resolution_period_key: {
    sqlstate: "23505",
    code: "CONFLICT",
    message: "This month's recovery is already scheduled.",
  },
  balance_recoveries_amount_positive: {
    sqlstate: "23514",
    code: "VALIDATION_ERROR",
    message: "A recovery amount must be positive.",
  },
  balance_recoveries_period_month: {
    sqlstate: "23514",
    code: "VALIDATION_ERROR",
    message: "A recovery period must be the first of a month.",
  },
  balance_resolution_events_action_valid: {
    sqlstate: "23514",
    code: "VALIDATION_ERROR",
    message: "Unknown resolution event.",
  },
  balance_resolution_events_append_only: {
    sqlstate: "23001",
    code: "CONFLICT",
    message: "Resolution history can't be changed.",
  },
  app_settings_resolution_response_days_range: {
    sqlstate: "23514",
    code: "VALIDATION_ERROR",
    message: "The response deadline must be 1 to 14 days.",
  },
  leave_requests_date_range: {
    sqlstate: "23514",
    code: "VALIDATION_ERROR",
    message: "End date can't be before the start date.",
  },
  audit_log_one_decision_per_request: {
    sqlstate: "23505",
    code: "CONFLICT",
    message: "This request has already been decided.",
  },
  accrual_runs_period_key: {
    sqlstate: "23505",
    code: "CONFLICT",
    message: "This month has already been accrued.",
  },
  users_auth_user_id_key: {
    sqlstate: "23505",
    code: "CONFLICT",
    message: "This sign-in is already linked to another user.",
  },
  users_email_lower_key: {
    sqlstate: "23505",
    code: "CONFLICT",
    message: "A user with this email already exists.",
  },
  // TASK-045 — identity changes and photos (the services check first; these are the backstops).
  identity_change_requests_one_open: {
    sqlstate: "23505",
    code: "CONFLICT",
    message: "You already have an open request for this change. Cancel it first.",
  },
  identity_change_requests_not_own: {
    sqlstate: "23514",
    code: "FORBIDDEN",
    message: "You can't decide your own request.",
  },
  identity_change_requests_transition: {
    sqlstate: "23001",
    code: "CONFLICT",
    message: "This request has already been decided or closed.",
  },
  identity_change_requests_reject_reason: {
    sqlstate: "23514",
    code: "VALIDATION_ERROR",
    message: "Give a reason (at least 3 characters).",
  },
  identity_change_requests_name_reason: {
    sqlstate: "23514",
    code: "VALIDATION_ERROR",
    message: "Give a reason (at least 3 characters).",
  },
  identity_change_events_append_only: {
    sqlstate: "23001",
    code: "CONFLICT",
    message: "Identity change history can't be changed.",
  },
  user_photos_size: {
    sqlstate: "23514",
    code: "VALIDATION_ERROR",
    message: "Choose an image of 512 KB or less.",
  },
  user_photos_mime_valid: {
    sqlstate: "23514",
    code: "VALIDATION_ERROR",
    message: "Choose a PNG, JPEG or WebP image.",
  },
  users_first_name_present: {
    sqlstate: "23514",
    code: "VALIDATION_ERROR",
    message: "Enter the first name.",
  },
};

/** SQLSTATE-only mappings (no constraint name involved). */
const BY_SQLSTATE: Record<string, { code: ErrorCode; message: string }> = {
  // restrict_violation: the no-hard-delete triggers and ON DELETE RESTRICT foreign keys.
  // TASK-062: also raised for a refused CHANGE (append-only history), not only a delete.
  "23001": { code: "CONFLICT", message: "This record can't be changed or deleted." },
};

export function toAppError(error: unknown): AppError | null {
  if (!error || typeof error !== "object") return null;
  const e = error as DbError;
  const sqlstate = typeof e.code === "string" ? e.code : null;
  if (!sqlstate) return null;
  const name =
    typeof e.constraint === "string"
      ? e.constraint
      : typeof e.constraint_name === "string"
        ? e.constraint_name
        : null;
  const known = name ? BY_CONSTRAINT[name] : undefined;
  if (known && known.sqlstate === sqlstate) return new AppError(known.code, known.message);
  const bySqlstate = BY_SQLSTATE[sqlstate];
  return bySqlstate ? new AppError(bySqlstate.code, bySqlstate.message) : null;
}
