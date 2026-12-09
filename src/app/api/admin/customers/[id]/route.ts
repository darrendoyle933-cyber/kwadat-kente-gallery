import { err, ok, readBody, requireAdminManage, requireAdminModule, isResponse } from "@/lib/api-helpers";
import { adminAudit, mutate } from "@/lib/admin-helpers";
import { readDb } from "@/lib/db";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const admin = await requireAdminModule("customers");
  if (isResponse(admin)) return admin;
  const { id } = await ctx.params;
  const db = readDb();
  const customer = db.customers.find((c) => c.id === id);
  if (!customer) return err("Customer not found", 404);
  const { passwordHash: _p, ...safe } = customer;
  return ok({
    customer: safe,
    orders: db.orders.filter((o) => o.customerId === id),
    payments: db.payments.filter((p) => p.customerId === id),
    bookings: db.bookings.filter((b) => b.customerId === id),
    customizations: db.customizations.filter((c) => c.customerId === id),
    entitlements: db.entitlements.filter((e) => e.customerId === id),
    notifications: db.notifications.filter((n) => n.customerId === id),
  });
}

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const admin = await requireAdminManage("customers");
  if (isResponse(admin)) return admin;
  const { id } = await ctx.params;
  const { status } = await readBody<{ status?: string }>(req);
  if (!["active", "suspended", "restricted"].includes(status ?? "")) {
    return err("Status must be active, suspended or restricted", 400);
  }
  const updated = await mutate((db) => {
    const c = db.customers.find((x) => x.id === id);
    if (!c) throw new Error("Customer not found");
    c.status = status as "active" | "suspended" | "restricted";
    adminAudit(db, admin, "customer.status", `Set ${c.name} (${c.email}) to ${status}`);
    const { passwordHash: _p, ...safe } = c;
    return safe;
  }).catch((e: Error) => err(e.message, 404));
  if (updated instanceof Response) return updated;
  return ok({ customer: updated });
}
