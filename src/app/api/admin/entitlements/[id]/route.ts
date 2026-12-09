import { err, ok, readBody, requireAdminManage, isResponse } from "@/lib/api-helpers";
import { adminAudit, mutate, nowIso } from "@/lib/admin-helpers";
import { notify } from "@/lib/db";

// Activate or revoke an entitlement (explicit admin grant, always recorded).
export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const admin = await requireAdminManage("customizations");
  if (isResponse(admin)) return admin;
  const { id } = await ctx.params;
  const { action, note } = await readBody<{ action?: string; note?: string }>(req);
  if (action !== "activate" && action !== "revoke") {
    return err("action must be activate or revoke", 400);
  }
  const updated = await mutate((db) => {
    const ent = db.entitlements.find((e) => e.id === id);
    if (!ent) throw new Error("Entitlement not found");
    const at = nowIso();
    if (action === "revoke") {
      if (ent.status === "revoked") throw new Error("Entitlement is already revoked.");
      ent.history.push({ at, from: ent.status, to: "revoked", note: note ?? `Revoked by administrator ${admin.name}` });
      ent.status = "revoked";
      adminAudit(db, admin, "entitlement.revoke", `Revoked entitlement ${ent.id} (${ent.customerId})`);
    } else {
      if (ent.status === "used") throw new Error("A used entitlement cannot be re-activated — use an additional request grant instead.");
      ent.history.push({ at, from: ent.status, to: "available", note: note ?? `Activated by administrator ${admin.name}` });
      ent.status = "available";
      adminAudit(db, admin, "entitlement.activate", `Activated entitlement ${ent.id} (${ent.customerId})`);
    }
    ent.updatedAt = at;
    notify(db, { target: "customer", customerId: ent.customerId, type: "entitlement", title: `Customization access ${action === "revoke" ? "revoked" : "activated"}`, body: `Your customization access was ${action === "revoke" ? "revoked by an administrator" : "activated"}.` });
    return ent;
  }).catch((e: Error) => err(e.message, 400));
  if (updated instanceof Response) return updated;
  return ok({ entitlement: updated });
}
