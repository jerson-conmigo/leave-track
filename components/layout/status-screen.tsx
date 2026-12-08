import type { LucideIcon } from "lucide-react";
import { Brand } from "@/components/layout/brand";

type StatusScreenProps = {
  icon: LucideIcon;
  code?: string;
  title: string;
  description: string;
  action?: React.ReactNode;
  /** TASK-082: a brand header, for screens outside the app shell (404 / 403). */
  brand?: boolean;
};

/** Full-page status (404 / 403 / error). */
export function StatusScreen({
  icon: Icon,
  code,
  title,
  description,
  action,
  brand,
}: StatusScreenProps) {
  return (
    <main
      className={
        brand
          ? "flex min-h-dvh flex-col items-center justify-center gap-8 bg-gradient-to-b from-accent via-background to-background p-4"
          : "flex min-h-[60dvh] items-center justify-center p-4"
      }
    >
      {brand ? <Brand /> : null}
      <div className="max-w-md text-center">
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-accent text-accent-foreground">
          <Icon className="size-7" aria-hidden />
        </div>
        {code ? <p className="mt-4 font-mono text-sm text-muted-foreground">{code}</p> : null}
        <h1 className="mt-1 text-xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{description}</p>
        {action ? <div className="mt-6 flex justify-center">{action}</div> : null}
      </div>
    </main>
  );
}
