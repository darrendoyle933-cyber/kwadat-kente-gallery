import "server-only";
import { audit, mutate, nowIso, uid } from "./db";
import type { Admin } from "./types";

/** Audit-log a sensitive admin action inside a mutation. */
export function adminAudit(
  db: Parameters<typeof audit>[0],
  admin: Admin,
  action: string,
  details: string,
) {
  audit(db, { actorId: admin.id, actorName: admin.name, actorRole: admin.role, action, details });
}

export { mutate, nowIso, uid };
