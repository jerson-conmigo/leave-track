/**
 * Decorative backdrop for the public pages (TASK-082): a blurred, faded sketch of the app
 * (sidebar, three balance cards, a request list). Static shapes only — no real data, no
 * `Date`, no motion. Hidden below `md`, where a plain tint is enough and the blur is wasted.
 */
const CARDS = [
  { figure: "12", tone: "text-leave-vacation" },
  { figure: "5", tone: "text-leave-sick" },
  { figure: "3", tone: "text-primary" },
] as const;

const NAV_ROWS = ["bg-accent", "bg-muted", "bg-muted", "bg-muted", "bg-muted"];

export function AuthBackdrop() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 hidden overflow-hidden select-none md:block"
    >
      <div className="flex size-full scale-105 blur-[5px]">
        <div className="flex w-56 shrink-0 flex-col gap-2.5 border-r bg-card p-4">
          <div className="mb-3 h-8 w-32 rounded-lg bg-primary" />
          {NAV_ROWS.map((bg, i) => (
            <div key={i} className={`h-9 rounded-lg ${bg}`} />
          ))}
        </div>
        <div className="flex flex-1 flex-col gap-5 p-8">
          <div className="h-7 w-60 rounded-md bg-border" />
          <div className="flex gap-4">
            {CARDS.map(({ figure, tone }) => (
              <div key={figure} className="h-28 flex-1 rounded-xl border bg-card p-4.5">
                <div className="h-3 w-24 rounded bg-border" />
                <p className={`mt-4 text-4xl font-semibold tabular-nums ${tone}`}>{figure}</p>
              </div>
            ))}
          </div>
          <div className="flex flex-1 flex-col gap-3.5 rounded-xl border bg-card p-5">
            <div className="h-3.5 w-40 rounded bg-border" />
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-9 rounded-lg bg-muted" />
            ))}
          </div>
        </div>
      </div>
      <div className="absolute inset-0 bg-background/60" />
    </div>
  );
}
