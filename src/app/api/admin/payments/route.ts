import { ok, requireAdminModule, isResponse } from "@/lib/api-helpers";
import { readDb } from "@/lib/db";

export async function GET(req: Request) {
  const admin = await requireAdminModule("payments");
  if (isResponse(admin)) return admin;
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const purpose = searchParams.get("purpose");
  const db = readDb();
  let payments = db.payments;
  if (status && status !== "all") payments = payments.filter((p) => p.status === status);
  if (purpose && purpose !== "all") payments = payments.filter((p) => p.purpose === purpose);
  return ok({ payments });
}
