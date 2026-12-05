import { FilterDate, FilterForm, FilterSelect } from "@/components/filters/filter-form";
import type { LeaveType, QueueFilter } from "@/lib/data/types";

/** TASK-050 — the pending approvals queue: person, leave type and leave dates (overlap). */
export function ApprovalFilters({
  people,
  types,
  value,
  keep,
}: {
  /** Only people whose requests the viewer may decide. */
  people: { id: string; name: string }[];
  types: Pick<LeaveType, "id" | "name">[];
  value: QueueFilter;
  keep?: Record<string, string | undefined>;
}) {
  return (
    <FilterForm
      action="/approvals"
      keep={keep}
      label="Filter pending leave requests"
      fields={{
        person: value.employeeId ?? "",
        type: value.leaveTypeId ?? "",
        from: value.from ?? "",
        to: value.to ?? "",
      }}
    >
      <FilterSelect
        id="approvals-person"
        name="person"
        label="Person"
        value={value.employeeId}
        allLabel="Everyone"
        options={people.map((p) => ({ value: p.id, label: p.name }))}
      />
      <FilterSelect
        id="approvals-type"
        name="type"
        label="Leave type"
        value={value.leaveTypeId}
        allLabel="All types"
        options={types.map((t) => ({ value: t.id, label: t.name }))}
      />
      <FilterDate id="approvals-from" name="from" label="Leave from" value={value.from} />
      <FilterDate id="approvals-to" name="to" label="Leave to" value={value.to} />
    </FilterForm>
  );
}
