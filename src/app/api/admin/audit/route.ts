import { ok, requireAdminModule, isResponse } from "@/lib/api-helpers";
import { readDb } from "@/lib/db";

export async function GET() {
  const admin = await requireAdminModule("audit");
  if (isResponse(admin)) return admin;
  return ok({ entries: readDb().auditLog });
}
