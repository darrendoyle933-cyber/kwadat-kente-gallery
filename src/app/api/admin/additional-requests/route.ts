import { ok, requireAdminModule, isResponse } from "@/lib/api-helpers";
import { readDb } from "@/lib/db";

export async function GET(req: Request) {
  const admin = await requireAdminModule("customizations");
  if (isResponse(admin)) return admin;
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const db = readDb();
  let requests = db.additionalRequests;
  if (status && status !== "all") requests = requests.filter((r) => r.status === status);
  return ok({ requests: requests.sort((a, b) => b.createdAt.localeCompare(a.createdAt)) });
}
