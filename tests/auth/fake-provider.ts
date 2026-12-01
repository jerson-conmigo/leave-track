import { vi } from "vitest";
import { mockAuthProvider, NO_PROVIDER_SESSION, type AuthProvider } from "@/lib/auth/provider";

/**
 * A Supabase-shaped AuthProvider for unit tests (TASK-024): REAL signed session tokens
 * (from the mock adapter) plus spies for every provider call, so tests can script the
 * provider session without a network.
 */
export function fakeSupabaseProvider() {
  const currentProviderUser = vi.fn<AuthProvider["currentProviderUser"]>(async () => null);
  return {
    ...mockAuthProvider,
    name: "supabase" as const,
    refresh: vi.fn<AuthProvider["refresh"]>(async () => true),
    currentProviderUser,
    signInWithPassword: vi.fn<AuthProvider["signInWithPassword"]>(async () => ({ ok: false })),
    verifyEmailLink: vi.fn<AuthProvider["verifyEmailLink"]>(async () => false),
    setPassword: vi.fn<AuthProvider["setPassword"]>(async () => ({ ok: false })),
    requestPasswordReset: vi.fn<AuthProvider["requestPasswordReset"]>(async () => {}),
    signOut: vi.fn<AuthProvider["signOut"]>(async () => {}),
    changePassword: vi.fn<AuthProvider["changePassword"]>(async () => ({
      ok: false,
      reason: "wrong_password" as const,
    })),
    requestEmailChange: vi.fn<AuthProvider["requestEmailChange"]>(async () => ({ ok: true })),
    confirmEmailChange: vi.fn<AuthProvider["confirmEmailChange"]>(async () => ({ ok: false })),
    // TASK-046. By default the provider state follows currentProviderUser: a one-factor (aal1)
    // session without an authenticator app. Tests about MFA script it directly.
    currentProviderState: vi.fn<AuthProvider["currentProviderState"]>(async (io) => {
      const id = await currentProviderUser(io);
      return id === null || id === NO_PROVIDER_SESSION
        ? id
        : { authUserId: id, aal: "aal1" as const, hasVerifiedFactor: false };
    }),
    listTotpFactors: vi.fn<AuthProvider["listTotpFactors"]>(async () => []),
    enrolTotp: vi.fn<AuthProvider["enrolTotp"]>(async () => ({ ok: false, reason: "refused" })),
    verifyTotp: vi.fn<AuthProvider["verifyTotp"]>(async () => ({
      ok: false,
      reason: "wrong_code",
    })),
    removeTotp: vi.fn<AuthProvider["removeTotp"]>(async () => ({ ok: true })),
    sendEmailCode: vi.fn<AuthProvider["sendEmailCode"]>(async () => {}),
    verifyEmailCode: vi.fn<AuthProvider["verifyEmailCode"]>(async () => ({ ok: false })),
  };
}

export type FakeProvider = ReturnType<typeof fakeSupabaseProvider>;

/** A cookie jar shaped like `await cookies()` (get/getAll/set/delete), with a log. */
export function fakeJar() {
  const store = new Map<string, string>();
  const deleted: string[] = [];
  return {
    store,
    deleted,
    get: (name: string) => (store.has(name) ? { name, value: store.get(name)! } : undefined),
    getAll: () => [...store].map(([name, value]) => ({ name, value })),
    set: (name: string, value: string) => void store.set(name, value),
    delete: (name: string) => {
      deleted.push(name);
      store.delete(name);
    },
  };
}
