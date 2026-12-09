import { err, ok, readBody, requireCustomer, isResponse } from "@/lib/api-helpers";
import { mutate, nowIso, notify, readDb, uid } from "@/lib/db";

// Additional customization request — only when the customer's entitlement is Used.
export async function GET() {
  const customer = await requireCustomer();
  if (isResponse(customer)) return customer;
  const db = readDb();
  const requests = db.additionalRequests
    .filter((r) => r.customerId === customer.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return ok({ requests });
}

export async function POST(req: Request) {
  const customer = await requireCustomer();
  if (isResponse(customer)) return customer;
  const { customizationId, description } = await readBody<{ customizationId?: string | null; description?: string }>(req);
  if (!description || description.trim().length < 10) return err("Please describe the change you want (at least 10 characters).", 400);
  const result = await mutate((db) => {
    const entitlement = db.entitlements
      .filter((e) => e.customerId === customer.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
    if (!entitlement || entitlement.status !== "used") {
      throw new Error("You can request an additional customization only after your current one is used.");
    }
    const open = db.additionalRequests.find(
      (r) => r.customerId === customer.id && ["pending-review", "approved", "awaiting-payment", "payment-confirmed"].includes(r.status),
    );
    if (open) throw new Error("You already have an additional customization request in progress.");
    const request = {
      id: uid("ar"),
      customerId: customer.id,
      customizationId: customizationId ?? null,
      description: description.trim(),
      status: "pending-review" as const,
      adminComment: "",
      paymentRequired: false,
      paymentAmount: 0,
      paymentId: null,
      newEntitlementId: null,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };
    db.additionalRequests.unshift(request);
    notify(db, { target: "admin", customerId: null, type: "additional-request", title: "New additional customization request", body: `${customer.name} requested an additional customization.` });
    return { request };
  }).catch((e: Error) => err(e.message, 400));
  if (result instanceof Response) return result;
  return ok(result, 201);
}
