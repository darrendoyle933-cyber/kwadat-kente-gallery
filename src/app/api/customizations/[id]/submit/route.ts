import { err, ok, requireCustomer, isResponse } from "@/lib/api-helpers";
import { audit, mutate, nowIso, notify } from "@/lib/db";

// Final submission — the entitlement is checked AND consumed in ONE recorded
// server-side step. A Used entitlement cannot submit; a double-submit gets 409.
export async function POST(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const customer = await requireCustomer();
  if (isResponse(customer)) return customer;
  const { id } = await ctx.params;
  const result = await mutate((db) => {
    const c = db.customizations.find((x) => x.id === id && x.customerId === customer.id);
    if (!c) throw new Error("Customization not found");
    if (c.status === "submitted") throw new Error("This design has already been submitted.");
    const ent = db.entitlements.find((e) => e.id === c.entitlementId);
    if (!ent) throw new Error("No entitlement linked to this customization.");
    if (ent.status !== "available" && ent.status !== "in-progress") {
      throw new Error(`Your customization access is ${ent.status} — it cannot be used to submit.`);
    }
    const at = nowIso();
    const prev = ent.status;
    c.status = "submitted";
    c.updatedAt = at;
    ent.history.push({ at, from: prev, to: "submitted", note: `Final design submitted (${c.ref})` });
    ent.history.push({ at, from: "submitted", to: "used", note: `Entitlement consumed on submission (${c.ref})` });
    ent.status = "used";
    ent.updatedAt = at;
    audit(db, {
      actorId: customer.id,
      actorName: customer.name,
      actorRole: "customer",
      action: "customization.submit",
      details: `${c.ref} (${c.patternName}) submitted; entitlement ${ent.id} marked Used`,
    });
    notify(db, { target: "admin", customerId: null, type: "customization", title: "New customization submitted", body: `${customer.name} submitted a ${c.patternName} design (${c.ref}).` });
    notify(db, { target: "customer", customerId: customer.id, type: "customization", title: "Design submitted", body: `Your ${c.patternName} design (${c.ref}) was submitted. Your customization is now used.` });
    return { customization: c, entitlement: ent };
  }).catch((e: Error) => err(e.message, e.message.includes("already") ? 409 : 403));
  if (result instanceof Response) return result;
  return ok(result);
}
