import { err, ok } from "@/lib/api-helpers";
import { getCurrentAdmin, getCurrentCustomer } from "@/lib/auth";
import { readDb } from "@/lib/db";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const db = readDb();
  const payment = db.payments.find((p) => p.id === id);
  if (!payment) return err("Payment not found", 404);
  const admin = await getCurrentAdmin();
  const customer = await getCurrentCustomer();
  if (!admin && !(customer && payment.customerId === customer.id)) {
    return err("Sign in to view this payment", 401);
  }
  return ok({ payment });
}
