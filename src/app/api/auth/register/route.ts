import { createSession, hashPassword } from "@/lib/auth";
import { err, ok, readBody } from "@/lib/api-helpers";
import { mutate, nextRef, nowIso, notify, uid } from "@/lib/db";

export async function POST(req: Request) {
  const body = await readBody<{
    name?: string; email?: string; phone?: string; password?: string; address?: string;
  }>(req);
  const { name, email, phone, password, address } = body;
  if (!name || !email || !phone || !password) return err("Name, email, phone and password are required", 400);
  if (password.length < 8) return err("Password must be at least 8 characters", 400);
  const cleanEmail = email.trim().toLowerCase();
  const result = await mutate((db) => {
    if (db.customers.some((c) => c.email.toLowerCase() === cleanEmail && !c.guest)) {
      throw new Error("An account with this email already exists — please sign in.");
    }
    const customer = {
      id: uid("cu"),
      name: name.trim(),
      email: cleanEmail,
      phone: phone.trim(),
      passwordHash: hashPassword(password),
      guest: false as const,
      status: "active" as const,
      address: address?.trim() || "",
      createdAt: nowIso(),
    };
    db.customers.push(customer);
    // Claim earlier guest orders placed with this email.
    for (const o of db.orders) {
      if (o.customerId === null && o.customerEmail.toLowerCase() === cleanEmail) {
        o.customerId = customer.id;
      }
    }
    // One-time entitlement, not yet activated (proposal §17).
    db.entitlements.push({
      id: `EN-${String(db.counters.entitlement + 1).padStart(4, "0")}`,
      customerId: customer.id,
      status: "not-activated",
      pathway: "self-service",
      paymentId: null,
      bookingId: null,
      history: [{ at: nowIso(), from: null, to: "not-activated", note: "Created on registration" }],
      createdAt: nowIso(),
      updatedAt: nowIso(),
    });
    db.counters.entitlement = (db.counters.entitlement ?? 0) + 1;
    notify(db, { target: "admin", customerId: null, type: "registration", title: "New customer registration", body: `${customer.name} registered an account.` });
    return customer;
  }).catch((e: Error) => err(e.message, 400));
  if (result instanceof Response) return result;
  await createSession(result.id, "customer");
  return ok({
    customer: { id: result.id, name: result.name, email: result.email, phone: result.phone, guest: false },
  });
}
