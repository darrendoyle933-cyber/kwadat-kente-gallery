import { err, ok, readBody } from "@/lib/api-helpers";
import { audit, mutate, nowIso, notify } from "@/lib/db";

/**
 * DEMO ONLY — simulates the Paystack callback + SERVER-SIDE verification.
 * A browser redirect is NEVER proof of payment: only this server verification
 * flips payment/order/entitlement state. When live credentials exist, this
 * endpoint is replaced by a real Paystack webhook verification.
 */
export async function POST(req: Request) {
  const { paymentId, outcome } = await readBody<{ paymentId?: string; outcome?: "success" | "failed" }>(req);
  if (!paymentId || (outcome !== "success" && outcome !== "failed")) {
    return err("paymentId and outcome (success|failed) are required", 400);
  }
  const result = await mutate((db) => {
    const pay = db.payments.find((p) => p.id === paymentId);
    if (!pay) throw new Error("Payment not found");
    if (pay.status !== "pending") throw new Error(`Payment already ${pay.status} — it cannot be processed again.`);
    const at = nowIso();
    if (outcome === "success") {
      pay.status = "successful";
      pay.verified = true;
      pay.providerRef = `PSK_DEMO_${Math.floor(100000 + Math.random() * 900000)}`;
      pay.updatedAt = at;
      if (pay.purpose === "order" && pay.orderId) {
        const order = db.orders.find((o) => o.id === pay.orderId);
        if (order) {
          order.depositPaid = pay.amount;
          order.balanceDue = order.total - pay.amount;
          order.status = "processing";
          order.updatedAt = at;
        }
      }
      if (pay.purpose === "customization" && pay.customizationId) {
        const cust = db.customizations.find((c) => c.id === pay.customizationId);
        if (cust) {
          const ent = db.entitlements.find((e) => e.id === cust.entitlementId);
          if (ent && ent.status === "not-activated") {
            ent.history.push({ at, from: "not-activated", to: "available", note: `Customization payment verified (${pay.ref})` });
            ent.status = "available";
            ent.paymentId = pay.id;
            ent.updatedAt = at;
          }
        }
      }
      if (pay.purpose === "additional-customization" && pay.additionalRequestId) {
        const ar = db.additionalRequests.find((r) => r.id === pay.additionalRequestId);
        if (ar && ar.status === "awaiting-payment") {
          ar.status = "payment-confirmed";
          ar.paymentId = pay.id;
          ar.updatedAt = at;
        }
      }
      notify(db, { target: "admin", customerId: null, type: "payment", title: "Payment verified", body: `${pay.ref} — GH₵${pay.amount.toLocaleString()} verified (demo).` });
      if (pay.customerId) {
        notify(db, { target: "customer", customerId: pay.customerId, type: "payment", title: "Payment confirmed", body: `Your payment of GH₵${pay.amount.toLocaleString()} was confirmed.` });
      }
    } else {
      pay.status = "failed";
      pay.verified = false;
      pay.updatedAt = at;
      notify(db, { target: "admin", customerId: null, type: "payment-failed", title: "Payment failed", body: `${pay.ref} — GH₵${pay.amount.toLocaleString()} failed (demo).` });
      if (pay.customerId) {
        notify(db, { target: "customer", customerId: pay.customerId, type: "payment", title: "Payment failed", body: `Your payment of GH₵${pay.amount.toLocaleString()} failed. Please try again.` });
      }
    }
    audit(db, {
      actorId: "system",
      actorName: "Paystack (demo verification)",
      actorRole: "system",
      action: `payment.${outcome}`,
      details: `${pay.ref} — ${pay.purpose} GH₵${pay.amount.toLocaleString()} — ${outcome}`,
    });
    return { payment: pay };
  }).catch((e: Error) => err(e.message, 400));
  if (result instanceof Response) return result;
  return ok(result);
}
