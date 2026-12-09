import { createSession, verifyPassword } from "@/lib/auth";
import { err, ok, readBody } from "@/lib/api-helpers";
import { readDb } from "@/lib/db";

export async function POST(req: Request) {
  const { email, password } = await readBody<{ email?: string; password?: string }>(req);
  if (!email || !password) return err("Email and password are required", 400);
  const cleanEmail = email.trim().toLowerCase();
  const db = readDb();
  // Admins first (same login form, role detected server-side).
  const admin = db.admins.find((a) => a.email.toLowerCase() === cleanEmail && a.active);
  if (admin && admin.passwordHash && verifyPassword(password, admin.passwordHash)) {
    await createSession(admin.id, "admin");
    return ok({ userType: "admin", user: { id: admin.id, name: admin.name, email: admin.email, role: admin.role } });
  }
  const customer = db.customers.find(
    (c) => c.email.toLowerCase() === cleanEmail && !c.guest && c.passwordHash,
  );
  if (!customer || !verifyPassword(password, customer.passwordHash as string)) {
    return err("Email or password is incorrect", 401);
  }
  if (customer.status !== "active") return err("This account is suspended — please contact the gallery.", 403);
  await createSession(customer.id, "customer");
  return ok({ userType: "customer", user: { id: customer.id, name: customer.name, email: customer.email } });
}
