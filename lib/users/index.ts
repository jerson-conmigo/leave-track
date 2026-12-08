import "server-only";
import { getSql } from "@/lib/db/postgres";
import { memoryUserAdminStore } from "@/lib/users/memory-store";
import { createPostgresUserAdminStore } from "@/lib/users/postgres-store";
import type { UserAdminDeps } from "@/lib/users/service";

export {
  createUser,
  deactivateUser,
  listUsersForAdmin,
  listUserEvents,
  listUsersForScreen,
  listUsersPage,
  reactivateUser,
  updateUser,
} from "@/lib/users/service";

/** Postgres whenever DATABASE_URL is set (always, when deployed); memory otherwise. */
export function getUserAdminDeps(): UserAdminDeps {
  const sql = getSql();
  return { store: sql ? createPostgresUserAdminStore(sql) : memoryUserAdminStore };
}
