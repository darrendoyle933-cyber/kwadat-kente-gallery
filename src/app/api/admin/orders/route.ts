import { ok, requireAdminModule, isResponse } from "@/lib/api-helpers";
import { readDb } from "@/lib/db";

export async function GET(req: Request) {
  const admin = await requireAdminModule("orders");
  if (isResponse(admin)) return admin;
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const q = searchParams.get("q")?.toLowerCase();
  const kind = searchParams.get("kind"); // all | guest | registered
  const db = readDb();
  let orders = db.orders;
  if (status && status !== "all") orders = orders.filter((o) => o.status === status);
  if (kind === "guest") orders = orders.filter((o) => o.customerId === null);
  if (kind === "registered") orders = orders.filter((o) => o.customerId !== null);
  if (q) {
    orders = orders.filter((o) =>
      `${o.ref} ${o.customerName} ${o.customerEmail} ${o.customerPhone}`.toLowerCase().includes(q),
    );
  }
  return ok({ orders });
}
