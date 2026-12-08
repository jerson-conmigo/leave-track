import type { LeavePolicyVersion } from "@/lib/data/types";
import { type SqlClient, toIso, toNumber } from "@/lib/db/sql";
import type { PolicyStore } from "@/lib/policies/store";

type VersionRow = {
  id: string;
  user_id: string;
  leave_type_id: string;
  accrual_per_month: unknown;
  effective_from: string;
  created_by: string | null;
  created_at: unknown;
  withdrawn_at: unknown;
  withdrawn_by: string | null;
};
const RETURNING = `returning id, user_id, leave_type_id, accrual_per_month, effective_from::text,
                             created_by, created_at, withdrawn_at, withdrawn_by`;

const toVersion = (r: VersionRow): LeavePolicyVersion => ({
  id: r.id,
  userId: r.user_id,
  leaveTypeId: r.leave_type_id,
  accrualPerMonth: toNumber(r.accrual_per_month),
  effectiveFrom: r.effective_from,
  createdBy: r.created_by,
  createdAt: toIso(r.created_at),
  withdrawnAt: r.withdrawn_at === null ? null : toIso(r.withdrawn_at),
  withdrawnBy: r.withdrawn_by,
});

/**
 * TASK-039 — PolicyStore over Postgres. One transaction per change; the insert/update triggers
 * enforce the accrued-month guard (under the per-month lock the accrual job also takes), the
 * tracked type and append-only history, so a direct SQL write is held to the same rules.
 */
export function createPostgresPolicyStore(sql: SqlClient): PolicyStore {
  return {
    scheduleWithAudit(input) {
      return sql.transaction(async (tx) => {
        const [ctx] = await tx.query<{ tracks_balance: boolean; accrues: boolean }>(
          `select t.tracks_balance, t.accrues from users u, leave_types t
            where u.id = $1 and t.id = $2`,
          [input.userId, input.leaveTypeId],
        );
        if (!ctx) return { ok: false, reason: "not_found" } as const;
        if (!ctx.tracks_balance) return { ok: false, reason: "untracked" } as const;
        if (!ctx.accrues) return { ok: false, reason: "not_accruing" } as const; // TASK-038 CTO
        const [row] = await tx.query<VersionRow>(
          `insert into leave_policy_versions
             (user_id, leave_type_id, accrual_per_month, effective_from, created_by)
           values ($1, $2, $3, $4::date, $5)
           ${RETURNING}`,
          [
            input.userId,
            input.leaveTypeId,
            input.accrualPerMonth,
            input.effectiveFrom,
            input.actorId,
          ],
        );
        return { ok: true, version: toVersion(row!) } as const;
      });
    },

    withdrawWithAudit({ versionId, actorId }) {
      return sql.transaction(async (tx) => {
        const [current] = await tx.query<{ withdrawn_at: unknown }>(
          `select withdrawn_at from leave_policy_versions where id = $1 for update`,
          [versionId],
        );
        if (!current) return { ok: false, reason: "not_found" } as const;
        if (current.withdrawn_at !== null)
          return { ok: false, reason: "already_withdrawn" } as const;
        // The trigger permits exactly this update, and only for a month not yet accrued.
        const [row] = await tx.query<VersionRow>(
          `update leave_policy_versions set withdrawn_at = now(), withdrawn_by = $2
            where id = $1
           ${RETURNING}`,
          [versionId, actorId],
        );
        return { ok: true, version: toVersion(row!) } as const;
      });
    },

    async ownerOf(versionId) {
      const [row] = await sql.query<{ user_id: string }>(
        `select user_id from leave_policy_versions where id = $1`,
        [versionId],
      );
      return row ? { userId: row.user_id } : null;
    },
  };
}
