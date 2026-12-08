import { AuthBackdrop } from "@/components/auth/auth-backdrop";
import { Brand } from "@/components/layout/brand";

/**
 * Shared frame for the public pages (TASK-082): one centered card over a blurred sketch of
 * the app. Pages bring their own <h1>, copy and form; the logo lives in the card.
 */
export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-dvh bg-gradient-to-b from-accent via-background to-background">
      <AuthBackdrop />
      <main className="relative flex min-h-dvh items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md min-w-0 rounded-2xl border bg-card p-4 text-card-foreground shadow-lg sm:p-8">
          <Brand href="/login" className="mb-6" />
          {children}
        </div>
      </main>
    </div>
  );
}
