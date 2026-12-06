import { FilterDate, FilterForm, FilterSelect } from "@/components/filters/filter-form";
import { AUDIT_ACTIONS, type AuditEventFilter, type LeaveType, type User } from "@/lib/data/types";

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** The date filters match UTC days while times show in PHT (TASK-065 owns any change). */
export const AUDIT_DATE_NOTE =
  "Dates match UTC days, while times are shown in PHT (UTC+8): an event between 12:00 AM and 8:00 AM PHT counts as the day before. Action applies to the event log only.";

/**
 * TASK-050 (US-23) — URL-driven filters for the audit report. Employee, leave type and dates apply
 * to both the event log and the resolution events.
 */
export function AuditFilters({
  employees,
  types,
  value,
  keep,
}: {
  employees: Pick<User, "id" | "name">[];
  types: Pick<LeaveType, "id" | "name">[];
  value: AuditEventFilter;
  keep?: Record<string, string | undefined>;
}) {
  return (
    <FilterForm
      action="/audit"
      keep={keep}
      label="Filter audit report"
      fields={{
        employee: value.employeeId ?? "",
        type: value.leaveTypeId ?? "",
        action: value.action ?? "",
        from: value.from ?? "",
        to: value.to ?? "",
      }}
      note={AUDIT_DATE_NOTE}
    >
      <FilterSelect
        id="audit-employee"
        name="employee"
        label="Employee"
        value={value.employeeId}
        allLabel="All employees"
        options={employees.map((e) => ({ value: e.id, label: e.name }))}
      />
      <FilterSelect
        id="audit-type"
        name="type"
        label="Leave type"
        value={value.leaveTypeId}
        allLabel="All types"
        options={types.map((t) => ({ value: t.id, label: t.name }))}
      />
      <FilterSelect
        id="audit-action"
        name="action"
        label="Action"
        value={value.action}
        allLabel="All actions"
        options={AUDIT_ACTIONS.map((a) => ({ value: a, label: capital(a) }))}
      />
      <FilterDate id="audit-from" name="from" label="From" value={value.from} />
      <FilterDate id="audit-to" name="to" label="To" value={value.to} />
    </FilterForm>
  );
}
