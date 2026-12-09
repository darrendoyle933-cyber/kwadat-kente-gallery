import { ok, requireAdminModule, isResponse } from "@/lib/api-helpers";
import { readDb } from "@/lib/db";

export async function GET() {
  const admin = await requireAdminModule("customizations");
  if (isResponse(admin)) return admin;
  return ok({ entitlements: readDb().entitlements.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)) });
}
