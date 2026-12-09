import { err, ok, readBody, requireCustomer, isResponse } from "@/lib/api-helpers";
import { mutate, readDb } from "@/lib/db";

export async function GET() {
  const customer = await requireCustomer();
  if (isResponse(customer)) return customer;
  const db = readDb();
  const entitlement = db.entitlements
    .filter((e) => e.customerId === customer.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0] ?? null;
  const orders = db.orders.filter((o) => o.customerId === customer.id);
  const stats = {
    orders: orders.length,
    activeOrders: orders.filter((o) => o.status === "processing" || o.status === "pending").length,
    consultations: db.bookings.filter((b) => b.customerId === customer.id).length,
    customizations: db.customizations.filter((c) => c.customerId === customer.id).length,
    unreadNotifications: db.notifications.filter((n) => n.target === "customer" && n.customerId === customer.id && !n.read).length,
  };
  return ok({
    customer: { id: customer.id, name: customer.name, email: customer.email, phone: customer.phone, address: customer.address ?? "" },
    entitlement,
    stats,
  });
}

export async function PATCH(req: Request) {
  const customer = await requireCustomer();
  if (isResponse(customer)) return customer;
  const { name, phone, address } = await readBody<{ name?: string; phone?: string; address?: string }>(req);
  const updated = await mutate((db) => {
    const c = db.customers.find((x) => x.id === customer.id);
    if (!c) throw new Error("Account not found");
    if (name) c.name = name.trim();
    if (phone) c.phone = phone.trim();
    if (address !== undefined) c.address = address.trim();
    return c;
  }).catch((e: Error) => err(e.message, 400));
  if (updated instanceof Response) return updated;
  return ok({ customer: { id: updated.id, name: updated.name, email: updated.email, phone: updated.phone, address: updated.address ?? "" } });
}
