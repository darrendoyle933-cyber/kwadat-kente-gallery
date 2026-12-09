import { err, ok, requireAdminManage, isResponse } from "@/lib/api-helpers";
import { adminAudit, mutate, nowIso } from "@/lib/admin-helpers";
import { notify } from "@/lib/db";

// Re-run the simulated server verification for a pending payment (admin).
export async function POST(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const admin = await requireAdminManage("payments");
  if (isResponse(admin)) return admin;
  const { id } = await ctx.params;
  const result = await mutate((db) => {
    const pay = db.payments.find((p) => p.id === id);
    if (!pay) throw new Error("Payment not found");
    if (pay.status !== "pending") throw new Error(`Payment is already ${pay.status}.`);
    pay.status = "successful";
    pay.verified = true;
    pay.providerRef = `PSK_DEMO_${Math.floor(100000 + Math.random() * 900000)}`;
    pay.updatedAt = nowIso();
    if (pay.purpose === "order" && pay.orderId) {
      const order = db.orders.find((o) => o.id === pay.orderId);
      if (order) {
        order.depositPaid = pay.amount;
        order.balanceDue = order.total - pay.amount;
        order.status = "processing";
        order.updatedAt = nowIso();
      }
    }
    if (pay.purpose === "customization" && pay.customizationId) {
      const cust = db.customizations.find((c) => c.id === pay.customizationId);
      if (cust) {
        const ent = db.entitlements.find((e) => e.id === cust.entitlementId);
        if (ent && ent.status === "not-activated") {
          ent.history.push({ at: nowIso(), from: "not-activated", to: "available", note: `Customization payment verified by admin (${pay.ref})` });
          ent.status = "available";
          ent.paymentId = pay.id;
          ent.updatedAt = nowIso();
        }
      }
    }
    if (pay.purpose === "additional-customization" && pay.additionalRequestId) {
      const ar = db.additionalRequests.find((r) => r.id === pay.additionalRequestId);
      if (ar && ar.status === "awaiting-payment") {
        ar.status = "payment-confirmed";
        ar.paymentId = pay.id;
        ar.updatedAt = nowIso();
      }
    }
    adminAudit(db, admin, "payment.verify", `Verified payment ${pay.ref} (GH₵${pay.amount.toLocaleString()}, demo)`);
    notify(db, { target: "customer", customerId: pay.customerId, type: "payment", title: "Payment confirmed", body: `Your payment of GH₵${pay.amount.toLocaleString()} was confirmed.` });
    return { payment: pay };
  }).catch((e: Error) => err(e.message, 400));
  if (result instanceof Response) return result;
  return ok(result);
}
