import { ok, requireAdminModule, isResponse } from "@/lib/api-helpers";
import { readDb } from "@/lib/db";

export async function GET(req: Request) {
  const admin = await requireAdminModule("customizations");
  if (isResponse(admin)) return admin;
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const db = readDb();
  let customizations = db.customizations;
  if (status && status !== "all") customizations = customizations.filter((c) => c.status === status);
  return ok({
    customizations: customizations.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    entitlements: db.entitlements,
    additionalRequests: db.additionalRequests,
  });
}
