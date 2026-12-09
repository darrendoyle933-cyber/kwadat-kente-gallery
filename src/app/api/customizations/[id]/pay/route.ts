import { err, ok, readBody, requireCustomer, isResponse } from "@/lib/api-helpers";
import { mutate, nextRef, nowIso, uid } from "@/lib/db";

// Create the customization-access payment (demo fee from settings).
// The entitlement is activated only after server-side verification via
// POST /api/payments/simulate — never on payment creation.
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const customer = await requireCustomer();
  if (isResponse(customer)) return customer;
  const { id } = await ctx.params;
  const { method } = await readBody<{ method?: string }>(req);
  const methods = ["momo-mtn", "momo-telecel", "momo-airteltigo", "card"] as const;
  if (!methods.includes(method as (typeof methods)[number])) return err("Choose a payment method", 400);
  const result = await mutate((db) => {
    const c = db.customizations.find((x) => x.id === id && x.customerId === customer.id);
    if (!c) throw new Error("Customization not found");
    const ent = db.entitlements.find((e) => e.id === c.entitlementId);
    if (!ent) throw new Error("No entitlement linked to this customization.");
    if (ent.status !== "not-activated") throw new Error(`Entitlement is already ${ent.status}.`);
    const existing = db.payments.find(
      (p) => p.customizationId === c.id && p.purpose === "customization" && p.status === "pending",
    );
    if (existing) return { payment: existing };
    const fee = db.settings.customization.customizationFee;
    if (fee <= 0) {
      ent.history.push({ at: nowIso(), from: "not-activated", to: "available", note: "Activated — no fee configured" });
      ent.status = "available";
      ent.updatedAt = nowIso();
      return { payment: null, entitlement: ent, note: "No fee configured — access activated." };
    }
    const payment = {
      id: uid("py"),
      ref: nextRef(db, "payment", "PAY"),
      purpose: "customization" as const,
      orderId: null,
      customizationId: c.id,
      additionalRequestId: null,
      customerId: customer.id,
      customerName: customer.name,
      amount: fee,
      method: method as (typeof methods)[number],
      status: "pending" as const,
      providerRef: null,
      verified: false,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };
    db.payments.unshift(payment);
    return { payment };
  }).catch((e: Error) => err(e.message, 400));
  if (result instanceof Response) return result;
  return ok(result, 201);
}
