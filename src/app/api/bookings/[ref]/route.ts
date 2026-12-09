import { err, ok } from "@/lib/api-helpers";
import { getCurrentAdmin, getCurrentCustomer } from "@/lib/auth";
import { readDb } from "@/lib/db";

export async function GET(_req: Request, ctx: { params: Promise<{ ref: string }> }) {
  const { ref } = await ctx.params;
  const db = readDb();
  const booking = db.bookings.find((b) => b.ref.toUpperCase() === ref.toUpperCase());
  if (!booking) return err("Booking not found", 404);
  const admin = await getCurrentAdmin();
  const customer = await getCurrentCustomer();
  if (!admin && !(customer && booking.customerId === customer.id)) {
    return err("Sign in to view this booking", 401);
  }
  return ok({ booking });
}
