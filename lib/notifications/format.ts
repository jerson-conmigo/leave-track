import { type WorkClassification, WORK_CLASSIFICATION_LABEL } from "@/lib/calendar/classify";
import {
  formatDate,
  formatDateRange,
  formatDayNumber,
  formatDays,
  formatMonth,
  formatTimestampDate,
} from "@/lib/format";
import type { Notification } from "@/lib/notifications/types";

/**
 * TASK-030 — the sentence and destination for a notification. Pure; the inbox renders the text as
 * escaped React text (payloads hold names and dates only).
 */
export function notificationText(n: Notification): string {
  if (n.type === "resolution.proposed") {
    const r = n.payload;
    const parts = [
      r.unpaidDays > 0 ? `${formatDays(r.unpaidDays)} counted as unpaid leave` : null,
      r.recoveryDays > 0 && r.monthlyDeduction !== null
        ? `${formatDays(r.recoveryDays)} recovered at ${formatDays(r.monthlyDeduction)} a month`
        : null,
    ].filter(Boolean);
    return `HR proposed how to resolve your ${r.leaveType} deficit of ${formatDays(r.deficit)}: ${parts.join(" and ")}. Please respond by ${formatTimestampDate(r.respondBy)}.`;
  }
  if (n.type === "resolution.accepted") {
    const r = n.payload;
    return `${r.employeeName} accepted the ${r.leaveType} resolution: ${appliedText(r.unpaidApplied, r.recoveryApplied)}.`;
  }
  if (n.type === "resolution.declined") {
    const r = n.payload;
    const next = r.proposalNumber >= 2 ? "A final decision is needed." : "You can re-propose once.";
    return `${r.employeeName} declined the ${r.leaveType} resolution. Reason: ${r.reason} ${next}`;
  }
  if (n.type === "resolution.expired") {
    const r = n.payload;
    const what =
      r.unpaidApplied > 0
        ? `${formatDays(r.unpaidApplied)} counted as unpaid leave`
        : "nothing was left to convert";
    return n.recipientId === r.employeeId
      ? `Your ${r.leaveType} resolution wasn't answered by the deadline: ${what}.`
      : `${r.employeeName}'s ${r.leaveType} resolution wasn't answered by the deadline: ${what}.`;
  }
  if (n.type === "resolution.finalized") {
    const r = n.payload;
    return `HR made a final decision on your ${r.leaveType} deficit: ${appliedText(r.unpaidApplied, r.recoveryApplied)}. Reason: ${r.reason}`;
  }
  // TASK-037 — nudges and alerts.
  if (n.type === "resolution.reminder") {
    const r = n.payload;
    return `Reminder: please respond to HR's proposal for your ${r.leaveType} deficit of ${formatDays(r.deficit)} by ${formatTimestampDate(r.respondBy)}. Less than 24 hours left.`;
  }
  if (n.type === "accrual.missed") {
    const a = n.payload;
    const last = a.lastPeriod ? ` The last month accrued is ${formatMonth(a.lastPeriod)}.` : "";
    return `The monthly accrual for ${formatMonth(a.period)} hasn't run.${last} Run it manually or check the scheduled job.`;
  }
  // TASK-038 Phase B — holiday / rest day work requests.
  if (n.type === "work_request.submitted") {
    const w = n.payload;
    const what = w.compensation === "cto" ? "CTO" : "cash compensation";
    return `${w.requesterName} worked ${formatDayNumber(w.hours)} ${w.hours === 1 ? "hour" : "hours"} on ${formatDate(w.workDate)} (${WORK_CLASSIFICATION_LABEL[w.classification as WorkClassification] ?? w.classification}) and asks for ${what}.`;
  }
  if (n.type === "work_request.decided") {
    const w = n.payload;
    if (w.decision === "rejected") {
      return `Your work request for ${formatDate(w.workDate)} was rejected by ${w.decidedByName}.${w.reason ? ` Reason: ${w.reason}` : ""}`;
    }
    return w.compensation === "cto"
      ? `Your work request for ${formatDate(w.workDate)} was approved by ${w.decidedByName}: ${formatDays(w.ctoDays ?? 0)} of CTO (time off in lieu) added to your balance.`
      : `Your work request for ${formatDate(w.workDate)} was approved by ${w.decidedByName} and sent to HR/payroll for processing.`;
  }
  if (n.type === "work_request.conflict_exception") {
    const x = n.payload;
    const you = n.recipientId === x.employeeId;
    const whose = you ? "your" : `${x.employeeName}'s`;
    const what =
      x.disposition === "keep_both"
        ? `${whose} leave and weekend & holiday work on ${formatDate(x.workDate)} may both stand`
        : `${whose} leave and weekend & holiday work on ${formatDate(x.workDate)} will be resolved by HR outside LeaveTrack`;
    return `${x.recordedByName} (HR) recorded that ${what}. Reason: ${x.reason}`;
  }
  // TASK-045 — identity changes and profile changes.
  if (n.type === "identity_change.requested") {
    const x = n.payload;
    return `${x.employeeName} asks to change their ${x.kind === "email" ? "email address" : "name"}.`;
  }
  if (n.type === "identity_change.decided") {
    const x = n.payload;
    const what = x.kind === "email" ? "email change" : "name change";
    if (x.decision === "rejected") {
      return `Your ${what} was rejected by ${x.decidedByName}.${x.reason ? ` Reason: ${x.reason}` : ""}`;
    }
    return x.decision === "approved"
      ? `Your ${what} was approved by ${x.decidedByName}. Open Profile to send the confirmation link to your new address.`
      : `Your ${what} was approved by ${x.decidedByName} and is now in effect.`;
  }
  // TASK-046 — two-step verification changed (a security alert).
  if (n.type === "security.mfa_changed") {
    const x = n.payload;
    if (x.change === "reset") {
      return "HR reset your two-step verification: your authenticator apps were removed. If you didn't ask for this, contact HR straight away.";
    }
    return x.change === "enrolled"
      ? "An authenticator app was added to your account. If this wasn't you, contact HR straight away."
      : "An authenticator app was removed from your account. If this wasn't you, contact HR straight away.";
  }
  if (n.type === "identity_change.applied") {
    const x = n.payload;
    if (x.kind === "email")
      return "Your new email address is confirmed. Use it to sign in from now on.";
    const what =
      x.kind === "name"
        ? "changed your name"
        : x.kind === "photo"
          ? "changed your profile photo"
          : "removed your profile photo";
    return `${x.byName ?? "HR"} ${what}.${x.reason ? ` Reason: ${x.reason}` : ""}`;
  }
  const p = n.payload;
  const when = formatDateRange(p.startDate, p.endDate);
  if (n.type === "request.reminder") {
    const r = n.payload;
    return `Reminder: ${r.requesterName}'s request for ${formatDays(r.days)} of ${r.leaveType} (${when}) has waited ${formatDays(r.pendingDays)} for a decision.`;
  }
  if (n.type === "request.submitted") {
    const s = n.payload;
    return `${s.requesterName} requested ${formatDays(s.days)} of ${s.leaveType} (${when}).`;
  }
  if (n.type === "request.cancelled") {
    const c = n.payload;
    return c.wasApproved
      ? `${c.requesterName} cancelled approved ${c.leaveType} leave (${when}); ${formatDays(c.days)} went back to the balance.`
      : `${c.requesterName} withdrew a ${c.leaveType} request (${when}).`;
  }
  if (n.type !== "request.decided") return unreachable(n);
  const d = n.payload;
  const verb = d.decision === "approved" ? "approved" : "rejected";
  const reason = d.reason ? ` Reason: ${d.reason}` : "";
  return `Your ${d.leaveType} request (${when}) was ${verb} by ${d.decidedByName}.${reason}`;
}

/** Compile-time exhaustiveness: a new NotificationType must get its own branch above. */
function unreachable(n: never): never {
  throw new Error(`Unhandled notification type: ${(n as Notification).type}`);
}

function appliedText(unpaid: number, recovery: number): string {
  const parts = [
    unpaid > 0 ? `${formatDays(unpaid)} counted as unpaid leave` : null,
    recovery > 0 ? `${formatDays(recovery)} to be taken from future monthly leave` : null,
  ].filter(Boolean);
  return parts.length ? parts.join(" and ") : "nothing left to resolve";
}

/** Where acting on it happens: approvers go to Approvals, requesters to My requests. */
export function notificationHref(n: Notification): string {
  if (
    n.type === "resolution.proposed" ||
    n.type === "resolution.finalized" ||
    n.type === "resolution.reminder"
  ) {
    return "/balance";
  }
  if (n.type === "accrual.missed") return "/dashboard";
  if (n.type === "work_request.submitted") return "/approvals";
  if (n.type === "work_request.decided") return "/work-requests";
  if (n.type === "work_request.conflict_exception") {
    return n.recipientId === n.payload.employeeId ? "/work-requests" : "/approvals";
  }
  if (n.type === "identity_change.requested") return "/users";
  if (
    n.type === "identity_change.decided" ||
    n.type === "identity_change.applied" ||
    n.type === "security.mfa_changed"
  ) {
    return "/profile";
  }
  if (n.type === "resolution.expired") {
    return n.recipientId === n.payload.employeeId ? "/balance" : "/resolutions?tab=history";
  }
  if (n.type === "resolution.accepted") return "/resolutions?tab=history";
  if (n.type === "resolution.declined") return "/resolutions?tab=declined";
  return n.type === "request.decided" ? "/requests" : "/approvals";
}

/** The bell's accessible name — the count is in words, never only a coloured dot. */
export function bellLabel(unread: number): string {
  if (unread <= 0) return "Notifications";
  return `Notifications, ${unread} unread`;
}

/** The bell's visible badge text (capped so it fits). */
export function bellBadge(unread: number): string | null {
  if (unread <= 0) return null;
  return unread > 9 ? "9+" : String(unread);
}
