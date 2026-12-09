import { ok, requireCustomer, isResponse } from "@/lib/api-helpers";
import { readDb } from "@/lib/db";

export async function GET() {
  const customer = await requireCustomer();
  if (isResponse(customer)) return customer;
  const db = readDb();
  const customizations = db.customizations
    .filter((c) => c.customerId === customer.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const entitlements = db.entitlements
    .filter((e) => e.customerId === customer.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return ok({ customizations, entitlements });
}
