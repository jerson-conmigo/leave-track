import { Scale, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import type { BalanceSummary } from "@/lib/data/types";
import { formatDays, formatTimestampDate } from "@/lib/format";
import type { ResolutionView } from "@/lib/resolutions/types";

const LINK =
  "inline-flex min-h-11 items-center font-medium text-primary underline-offset-4 hover:underline md:min-h-0";

/**
 * TASK-036 — dashboard banner: an open proposal to answer (with the server-computed countdown),
 * or a tracked balance below zero. Renders nothing otherwise. Server component.
 */
export function ResolutionBanner({
  resolution,
  balances,
  timeLeft,
}: {
  resolution: ResolutionView | null;
  balances: BalanceSummary[];
  timeLeft: string | null;
}) {
  if (resolution && resolution.status === "proposed" && !resolution.expired) {
    return (
      <Alert className="mb-6" aria-labelledby="resolution-banner-title">
        <Scale aria-hidden />
        <AlertTitle id="resolution-banner-title">
          Action needed: your {resolution.leaveType} balance
        </AlertTitle>
        <AlertDescription>
          <p>
            HR proposed how to resolve your deficit of {formatDays(resolution.deficit)}. Please
            respond by {formatTimestampDate(resolution.respondBy)}
            {timeLeft ? ` (${timeLeft})` : ""}.
          </p>
          <Link href="/balance" className={LINK}>
            Review the proposal
          </Link>
        </AlertDescription>
      </Alert>
    );
  }

  const negative = balances.filter((b) => b.confirmed !== null && b.confirmed < 0);
  if (negative.length === 0) return null;
  const reviewing = resolution?.status === "declined";
  return (
    <Alert className="mb-6" aria-labelledby="resolution-banner-title">
      <TriangleAlert aria-hidden />
      <AlertTitle id="resolution-banner-title">
        {negative.length === 1
          ? `Your ${negative[0]!.leaveType.name} balance is below zero`
          : "Some of your balances are below zero"}
      </AlertTitle>
      <AlertDescription>
        <p>
          {negative
            .map((b) => `${b.leaveType.name}: ${formatDays(-b.confirmed!)} below zero`)
            .join("; ")}
          .{" "}
          {reviewing
            ? "HR is reviewing your response to their proposal."
            : resolution?.status === "proposed"
              ? // Deadline passed, the daily expiry job hasn't converted it yet (TASK-034).
                "The deadline to respond has passed, so what is still below zero will be counted as unpaid leave."
              : "HR will propose how to resolve it."}
        </p>
        <Link href="/balance" className={LINK}>
          See your balance
        </Link>
      </AlertDescription>
    </Alert>
  );
}
