import { err, ok, readBody, requireAdminManage, isResponse } from "@/lib/api-helpers";
import { adminAudit, mutate, nowIso } from "@/lib/admin-helpers";
import { notify } from "@/lib/db";

// Approve / reject an additional customization request.
// Approve WITHOUT payment → grants the new entitlement immediately (status `activated`).
// Approve WITH payment → status `awaiting-payment`; the entitlement is granted
// after payment is confirmed (POST /api/admin/additional-requests/[id]/grant).
// Approval NEVER creates unlimited access — one explicit grant per request.
export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const admin = await requireAdminManage("customizations");
  if (isResponse(admin)) return admin;
  const { id } = await ctx.params;
  const { action, adminComment, paymentRequired, paymentAmount } = await readBody<{
    action?: string; adminComment?: string; paymentRequired?: boolean; paymentAmount?: number;
  }>(req);
  if (action !== "approve" && action !== "reject") return err("action must be approve or reject", 400);
  const updated = await mutate((db) => {
    const r = db.additionalRequests.find((x) => x.id === id);
    if (!r) throw new Error("Request not found");
    if (r.status !== "pending-review") throw new Error(`Request is already ${r.status}.`);
    const at = nowIso();
    if (typeof adminComment === "string") r.adminComment = adminComment;
    if (action === "reject") {
      r.status = "rejected";
      r.updatedAt = at;
      adminAudit(db, admin, "additional-request.reject", `Rejected additional request ${r.id}: ${r.adminComment || "no reason given"}`);
      notify(db, { target: "customer", customerId: r.customerId, type: "additional-request", title: "Additional request rejected", body: `Your additional customization request was reviewed and not approved. ${r.adminComment}` });
      return r;
    }
    r.paymentRequired = paymentRequired === true;
    r.paymentAmount = paymentRequired === true ? Math.max(0, Number(paymentAmount ?? 0)) : 0;
    if (r.paymentRequired && r.paymentAmount > 0) {
      r.status = "awaiting-payment";
      adminAudit(db, admin, "additional-request.approve", `Approved additional request ${r.id} — payment GH₵${r.paymentAmount.toLocaleString()} required`);
      notify(db, { target: "customer", customerId: r.customerId, type: "additional-request", title: "Additional request approved", body: `Your request was approved. A payment of GH₵${r.paymentAmount.toLocaleString()} is required before the new entitlement is granted.` });
    } else {
      r.status = "approved";
      adminAudit(db, admin, "additional-request.approve", `Approved additional request ${r.id} — no payment required`);
    }
    r.updatedAt = at;
    return r;
  }).catch((e: Error) => err(e.message, 400));
  if (updated instanceof Response) return updated;
  return ok({ request: updated });
}
