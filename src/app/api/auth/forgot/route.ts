import { err, ok, readBody } from "@/lib/api-helpers";
import { mutate, nowIso } from "@/lib/db";
import crypto from "node:crypto";

// Demo password reset: the token is returned + logged, NOT emailed.
export async function POST(req: Request) {
  const { email } = await readBody<{ email?: string }>(req);
  if (!email) return err("Email is required", 400);
  const token = crypto.randomBytes(16).toString("hex");
  await mutate((db) => {
    const customer = db.customers.find((c) => c.email.toLowerCase() === email.trim().toLowerCase() && !c.guest);
    if (customer) {
      (customer as unknown as Record<string, unknown>).resetToken = token;
      (customer as unknown as Record<string, unknown>).resetTokenAt = nowIso();
    }
  });
  return ok({ ok: true, demoToken: token, note: "Demo only — in production this token is emailed, never shown." });
}
