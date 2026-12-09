import { err, ok, requireCustomer, isResponse } from "@/lib/api-helpers";
import { mutate } from "@/lib/db";

export async function POST(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const customer = await requireCustomer();
  if (isResponse(customer)) return customer;
  const { id } = await ctx.params;
  const done = await mutate((db) => {
    const n = db.notifications.find((x) => x.id === id && x.customerId === customer.id);
    if (!n) throw new Error("Notification not found");
    n.read = true;
    return true;
  }).catch((e: Error) => err(e.message, 404));
  if (done instanceof Response) return done;
  return ok({ ok: true });
}
