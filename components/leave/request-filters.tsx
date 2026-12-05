import { FilterDate, FilterForm, FilterSelect } from "@/components/filters/filter-form";
import { type LeaveType, type MyRequestFilter, REQUEST_STATUSES } from "@/lib/data/types";

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** TASK-050 — My requests: status, leave type and leave dates (overlap). */
export function RequestFilters({
  types,
  value,
  keep,
}: {
  types: Pick<LeaveType, "id" | "name">[];
  value: MyRequestFilter;
  keep?: Record<string, string | undefined>;
}) {
  return (
    <FilterForm
      action="/requests"
      keep={keep}
      label="Filter my requests"
      fields={{
        status: value.status ?? "",
        type: value.leaveTypeId ?? "",
        from: value.from ?? "",
        to: value.to ?? "",
      }}
    >
      <FilterSelect
        id="requests-status"
        name="status"
        label="Status"
        value={value.status}
        allLabel="All statuses"
        options={REQUEST_STATUSES.map((s) => ({ value: s, label: capital(s) }))}
      />
      <FilterSelect
        id="requests-type"
        name="type"
        label="Leave type"
        value={value.leaveTypeId}
        allLabel="All types"
        options={types.map((t) => ({ value: t.id, label: t.name }))}
      />
      <FilterDate id="requests-from" name="from" label="Leave from" value={value.from} />
      <FilterDate id="requests-to" name="to" label="Leave to" value={value.to} />
    </FilterForm>
  );
}
