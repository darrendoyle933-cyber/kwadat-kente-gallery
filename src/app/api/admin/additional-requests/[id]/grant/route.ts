import { err, ok, requireAdminManage, isResponse } from "@/lib/api-helpers";
import { adminAudit, mutate, nowIso } from "@/lib/admin-helpers";
import { notify } from "@/lib/db";

// Grant the new entitlement for an approved (and, where required, paid) request.
export async function POST(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const admin = await requireAdminManage("customizations");
  if (isResponse(admin)) return admin;
  const { id } = await ctx.params;
  const result = await mutate((db) => {
    const r = db.additionalRequests.find((x) => x.id === id);
    if (!r) throw new Error("Request not found");
    if (r.status !== "approved" && r.status !== "payment-confirmed") {
      throw new Error(`Request is ${r.status} — it cannot be granted yet.`);
    }
    if (r.paymentRequired && r.status !== "payment-confirmed") {
      throw new Error("Payment must be confirmed before the entitlement is granted.");
    }
    const at = nowIso();
    const entId = `EN-${String((db.counters.entitlement ?? 0) + 1).padStart(4, "0")}`;
    db.counters.entitlement = (db.counters.entitlement ?? 0) + 1;
    db.entitlements.push({
      id: entId,
      customerId: r.customerId,
      status: "available",
      pathway: "additional",
      paymentId: r.paymentId,
      bookingId: null,
      history: [{ at, from: null, to: "available", note: `Granted by admin after additional-request approval (${r.id})` }],
      createdAt: at,
      updatedAt: at,
    });
    r.newEntitlementId = entId;
    r.status = "activated";
    r.updatedAt = at;
    adminAudit(db, admin, "additional-request.grant", `Granted entitlement ${entId} for request ${r.id}`);
    notify(db, { target: "customer", customerId: r.customerId, type: "entitlement", title: "New customization available", body: "Your additional customization was granted — a new one-time customization is now available." });
    return { request: r, entitlementId: entId };
  }).catch((e: Error) => err(e.message, 400));
  if (result instanceof Response) return result;
  return ok(result);
}
