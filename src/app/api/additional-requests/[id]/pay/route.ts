import { err, ok, readBody, requireCustomer, isResponse } from "@/lib/api-helpers";
import { mutate, nextRef, nowIso, uid } from "@/lib/db";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const customer = await requireCustomer();
  if (isResponse(customer)) return customer;
  const { id } = await ctx.params;
  const { method } = await readBody<{ method?: string }>(req);
  const methods = ["momo-mtn", "momo-telecel", "momo-airteltigo", "card"] as const;
  if (!methods.includes(method as (typeof methods)[number])) return err("Choose a payment method", 400);
  const result = await mutate((db) => {
    const r = db.additionalRequests.find((x) => x.id === id && x.customerId === customer.id);
    if (!r) throw new Error("Request not found");
    if (r.status !== "awaiting-payment") throw new Error(`This request is ${r.status} — no payment is due.`);
    if (!r.paymentRequired || r.paymentAmount <= 0) throw new Error("No payment is required for this request.");
    const existing = db.payments.find((p) => p.additionalRequestId === r.id && p.status === "pending");
    if (existing) return { payment: existing };
    const payment = {
      id: uid("py"),
      ref: nextRef(db, "payment", "PAY"),
      purpose: "additional-customization" as const,
      orderId: null,
      customizationId: null,
      additionalRequestId: r.id,
      customerId: customer.id,
      customerName: customer.name,
      amount: r.paymentAmount,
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
