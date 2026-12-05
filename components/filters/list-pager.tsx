import { Info } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

/** `/path?…` from the set parameters only. */
export function listHref(
  path: string,
  params: Record<string, string | undefined>,
  hash = "",
): string {
  const query = new URLSearchParams(
    Object.entries(params).filter((e): e is [string, string] => Boolean(e[1])),
  ).toString();
  return `${path}${query ? `?${query}` : ""}${hash}`;
}

function Notice({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Alert role="status">
      <Info aria-hidden />
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>{children}</AlertDescription>
    </Alert>
  );
}

/** From is after To: nothing was searched. */
export function RangeErrorNotice() {
  return (
    <Notice title="Check the dates">
      &ldquo;From&rdquo; is after &ldquo;To&rdquo;. Change one of them and apply the filters again.
    </Notice>
  );
}
