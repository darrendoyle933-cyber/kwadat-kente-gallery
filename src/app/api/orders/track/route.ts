import { err, ok } from "@/lib/api-helpers";
import { readDb } from "@/lib/db";

// Guest order lookup — the email (or phone) must match the order's contact.
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const ref = searchParams.get("ref")?.trim().toUpperCase();
  const email = searchParams.get("email")?.trim().toLowerCase();
  const phone = searchParams.get("phone")?.trim();
  if (!ref) return err("Order reference is required", 400);
  const db = readDb();
  const order = db.orders.find((o) => o.ref.toUpperCase() === ref);
  if (!order) return err("We can't find that order — check the reference and try again.", 404);
  const contactOk =
    (email && order.customerEmail.toLowerCase() === email) ||
    (phone && order.customerPhone.replace(/\s/g, "") === phone.replace(/\s/g, ""));
  if (!contactOk) return err("We can't find that order — check the reference and try again.", 404);
  const payments = db.payments.filter((p) => p.orderId === order.id);
  return ok({ order, payments });
}
