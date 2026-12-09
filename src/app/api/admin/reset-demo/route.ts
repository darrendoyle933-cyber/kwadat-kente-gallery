import { execSync } from "node:child_process";
import { err, ok, requireAdminManage, isResponse } from "@/lib/api-helpers";
import { adminAudit, mutate } from "@/lib/admin-helpers";

// Demo only: re-run the seed to restore the prefilled demo data.
export async function POST() {
  const admin = await requireAdminManage("settings");
  if (isResponse(admin)) return admin;
  try {
    execSync("npm run seed", { cwd: process.cwd(), stdio: "pipe", timeout: 30000 });
  } catch (e) {
    return err(`Seed failed: ${(e as Error).message}`, 500);
  }
  await mutate((db) => {
    adminAudit(db, admin, "demo.reset", "Demo data reset to the seed");
  });
  return ok({ ok: true });
}
