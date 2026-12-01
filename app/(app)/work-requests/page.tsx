import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { ConflictSection } from "@/components/work-requests/conflict-section";
import { WorkRequestForm } from "@/components/work-requests/work-request-form";
import { WorkRequestList } from "@/components/work-requests/work-request-list";
import { Card, CardContent } from "@/components/ui/card";
import { requireSession } from "@/lib/auth/session";
import { repository } from "@/lib/data/repositories";
import { getWorkRequestDeps, listOpenConflicts } from "@/lib/work-requests";

export const metadata: Metadata = { title: "Weekend & holiday work" };

export default async function WorkRequestsPage() {
  const session = await requireSession();
  const isHr = session.role === "hr_admin";
  const [mine, holidays, conflicts, users] = await Promise.all([
    repository.listMyWorkRequests(session.userId), // own rows only, scoped in SQL
    repository.listHolidays(),
    // TASK-060: HR's review queue of leave ↔ work-request conflicts (HR only, checked again in
    // the service).
    isHr ? listOpenConflicts(session, getWorkRequestDeps()) : Promise.resolve([]),
    isHr ? repository.listUsers() : Promise.resolve([]),
  ]);

  return (
    <>
      <PageHeader
        title="Weekend & holiday work"
        description="Worked on a weekend, rest day or holiday? Ask for paid time off (CTO) or cash compensation. This isn't a leave request."
      />
      <Card className="mb-8 py-6">
        <CardContent className="px-4 sm:px-6">
          <WorkRequestForm
            holidays={holidays
              .filter((h) => h.removedAt === null)
              .map((h) => ({ date: h.date, kind: h.kind, name: h.name }))}
          />
        </CardContent>
      </Card>
      <section aria-labelledby="my-work-requests" className="flex flex-col gap-3">
        <h2 id="my-work-requests" className="text-lg font-semibold">
          My work requests
        </h2>
        <WorkRequestList requests={mine} mode="mine" />
      </section>
      {isHr ? (
        <ConflictSection
          conflicts={conflicts}
          employees={users
            .filter((u) => u.id !== session.userId && u.isActive) // TASK-043: active only
            .map((u) => ({ id: u.id, name: u.name }))
            .sort((a, b) => a.name.localeCompare(b.name))}
        />
      ) : null}
    </>
  );
}
