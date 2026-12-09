import { err, ok, readBody, requireCustomer, isResponse } from "@/lib/api-helpers";
import { hashPassword, verifyPassword } from "@/lib/auth";
import { mutate } from "@/lib/db";

export async function POST(req: Request) {
  const customer = await requireCustomer();
  if (isResponse(customer)) return customer;
  const { current, next } = await readBody<{ current?: string; next?: string }>(req);
  if (!current || !next) return err("Current and new password are required", 400);
  if (next.length < 8) return err("New password must be at least 8 characters", 400);
  const done = await mutate((db) => {
    const c = db.customers.find((x) => x.id === customer.id);
    if (!c || !c.passwordHash) throw new Error("Account not found");
    if (!verifyPassword(current, c.passwordHash)) throw new Error("Your current password is incorrect");
    c.passwordHash = hashPassword(next);
    return true;
  }).catch((e: Error) => err(e.message, 400));
  if (done instanceof Response) return done;
  return ok({ ok: true });
}
