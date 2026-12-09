import { err, ok, readBody, requireAdminManage, requireAdminModule, isResponse } from "@/lib/api-helpers";
import { adminAudit, mutate } from "@/lib/admin-helpers";
import { readDb } from "@/lib/db";

export async function GET() {
  const admin = await requireAdminModule("settings");
  if (isResponse(admin)) return admin;
  return ok({ settings: readDb().settings });
}

export async function PUT(req: Request) {
  const admin = await requireAdminManage("settings");
  if (isResponse(admin)) return admin;
  const body = await readBody<Record<string, unknown>>(req);
  const settings = body.settings as Record<string, unknown> | undefined;
  if (!settings || typeof settings !== "object") return err("settings object is required", 400);
  const updated = await mutate((db) => {
    // Deep-merge top-level sections so a partial save cannot wipe a section.
    for (const [key, value] of Object.entries(settings)) {
      const current = (db.settings as unknown as Record<string, unknown>)[key];
      if (current && typeof current === "object" && value && typeof value === "object" && !Array.isArray(value)) {
        (db.settings as unknown as Record<string, unknown>)[key] = { ...current, ...(value as Record<string, unknown>) };
      } else {
        (db.settings as unknown as Record<string, unknown>)[key] = value;
      }
    }
    adminAudit(db, admin, "settings.update", `Updated settings (${Object.keys(settings).join(", ")})`);
    return db.settings;
  });
  return ok({ settings: updated });
}
