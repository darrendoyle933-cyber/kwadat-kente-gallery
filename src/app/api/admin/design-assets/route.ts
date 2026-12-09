import { err, ok, readBody, requireAdminManage, requireAdminModule, isResponse } from "@/lib/api-helpers";
import { adminAudit, mutate, nowIso, uid } from "@/lib/admin-helpers";
import { readDb } from "@/lib/db";

export async function GET() {
  const admin = await requireAdminModule("design");
  if (isResponse(admin)) return admin;
  const db = readDb();
  return ok({ assets: db.designAssets, protection: db.settings.designProtection });
}

// Metadata-only upload in the demo (real file upload needs multipart handling;
// the record points at data/protected/ for originals, /images for previews).
export async function POST(req: Request) {
  const admin = await requireAdminManage("design");
  if (isResponse(admin)) return admin;
  const { name, patternId, kind, path } = await readBody<{ name?: string; patternId?: string | null; kind?: string; path?: string }>(req);
  if (!name) return err("Asset name is required", 400);
  const asset = await mutate((db) => {
    const row = {
      id: uid("da"),
      name: name.trim(),
      patternId: patternId ?? null,
      kind: kind === "preview" ? ("preview" as const) : ("original" as const),
      path: path ?? `data/protected/original-${Date.now()}.svg`,
      watermarked: kind === "preview",
      createdAt: nowIso(),
    };
    db.designAssets.unshift(row);
    adminAudit(db, admin, "design-asset.create", `Added design asset ${row.name} (${row.kind})`);
    return row;
  });
  return ok({ asset }, 201);
}
