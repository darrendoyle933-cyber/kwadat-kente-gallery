import { err, ok, readBody, requireAdminManage, isResponse } from "@/lib/api-helpers";
import { adminAudit, mutate } from "@/lib/admin-helpers";

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const admin = await requireAdminManage("design");
  if (isResponse(admin)) return admin;
  const { id } = await ctx.params;
  const { watermarked, name } = await readBody<{ watermarked?: boolean; name?: string }>(req);
  const updated = await mutate((db) => {
    const a = db.designAssets.find((x) => x.id === id);
    if (!a) throw new Error("Asset not found");
    if (typeof watermarked === "boolean") a.watermarked = watermarked;
    if (typeof name === "string") a.name = name;
    adminAudit(db, admin, "design-asset.update", `Updated design asset ${a.name}`);
    return a;
  }).catch((e: Error) => err(e.message, 404));
  if (updated instanceof Response) return updated;
  return ok({ asset: updated });
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const admin = await requireAdminManage("design");
  if (isResponse(admin)) return admin;
  const { id } = await ctx.params;
  const done = await mutate((db) => {
    const i = db.designAssets.findIndex((x) => x.id === id);
    if (i < 0) throw new Error("Asset not found");
    adminAudit(db, admin, "design-asset.delete", `Removed design asset ${db.designAssets[i].name}`);
    db.designAssets.splice(i, 1);
    return true;
  }).catch((e: Error) => err(e.message, 404));
  if (done instanceof Response) return done;
  return ok({ ok: true });
}
