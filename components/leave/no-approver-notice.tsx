import { UserRoundX } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/leave/empty-state";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";

/**
 * TASK-045 (Phase D, AC6) — shown instead of New request, My requests, Balance and Weekend &
 * holiday work when nobody can approve this person's requests (has_approver false — e.g. the only
 * HR Admin). Submitting is refused by the server anyway (BR-10); this says why up front.
 */
export function NoApproverNotice({ title }: { title: string }) {
  return (
    <>
      <PageHeader title={title} />
      <EmptyState
        icon={UserRoundX}
        title="Nobody can approve your requests yet"
        description="You don't have a manager, and there's no other active HR Admin to decide your requests. Contact HR to set up who approves them."
        action={
          <Button asChild className="min-h-11 md:min-h-9">
            <Link href="/dashboard">Go to the dashboard</Link>
          </Button>
        }
      />
    </>
  );
}
