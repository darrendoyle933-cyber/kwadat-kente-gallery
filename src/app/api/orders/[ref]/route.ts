import { err, ok } from "@/lib/api-helpers";
import { getCurrentAdmin, getCurrentCustomer } from "@/lib/auth";
import { readDb } from "@/lib/db";

export async function GET(_req: Request, ctx: { params: Promise<{ ref: string }> }) {
  const { ref } = await ctx.params;
  const db = readDb();
  const order = db.orders.find((o) => o.ref.toUpperCase() === ref.toUpperCase());
  if (!order) return err("Order not found", 404);
  const admin = await getCurrentAdmin();
  const customer = await getCurrentCustomer();
  const isOwner = customer && order.customerId === customer.id;
  const isGuestMatch = false; // guests must use /api/orders/track with email/phone verification
  if (!admin && !isOwner && !isGuestMatch) return err("Sign in to view this order", 401);
  const payments = db.payments.filter((p) => p.orderId === order.id);
  return ok({ order, payments });
}
