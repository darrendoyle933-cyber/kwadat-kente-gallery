import { hashPassword } from "@/lib/auth";
import { err, ok, readBody } from "@/lib/api-helpers";
import { mutate } from "@/lib/db";

export async function POST(req: Request) {
  const { email, token, password } = await readBody<{ email?: string; token?: string; password?: string }>(req);
  if (!email || !token || !password) return err("Email, token and a new password are required", 400);
  if (password.length < 8) return err("Password must be at least 8 characters", 400);
  const done = await mutate((db) => {
    const customer = db.customers.find(
      (c) =>
        c.email.toLowerCase() === email.trim().toLowerCase() &&
        (c as unknown as Record<string, unknown>).resetToken === token,
    );
    if (!customer) throw new Error("That reset token is not valid.");
    customer.passwordHash = hashPassword(password);
    delete (customer as unknown as Record<string, unknown>).resetToken;
    delete (customer as unknown as Record<string, unknown>).resetTokenAt;
    return true;
  }).catch((e: Error) => err(e.message, 400));
  if (done instanceof Response) return done;
  return ok({ ok: true });
}
