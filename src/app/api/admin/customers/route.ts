import { ok, requireAdminModule, isResponse } from "@/lib/api-helpers";
import { readDb } from "@/lib/db";

export async function GET(req: Request) {
  const admin = await requireAdminModule("customers");
  if (isResponse(admin)) return admin;
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.toLowerCase();
  const guest = searchParams.get("guest");
  const db = readDb();
  let customers = db.customers;
  if (guest === "true") customers = customers.filter((c) => c.guest);
  if (guest === "false") customers = customers.filter((c) => !c.guest);
  if (q) {
    customers = customers.filter((c) =>
      `${c.name} ${c.email} ${c.phone}`.toLowerCase().includes(q),
    );
  }
  // Strip password hashes from the response.
  const safe = customers.map(({ passwordHash: _p, ...rest }) => rest);
  return ok({ customers: safe });
}
