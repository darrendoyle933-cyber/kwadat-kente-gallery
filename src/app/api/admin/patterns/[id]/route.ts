import { err, ok, readBody, requireAdminManage, isResponse } from "@/lib/api-helpers";
import { adminAudit, mutate } from "@/lib/admin-helpers";

// PATCH/DELETE a pattern or palette: ?kind=pattern|palette
export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const admin = await requireAdminManage("products");
  if (isResponse(admin)) return admin;
  const { id } = await ctx.params;
  const kind = new URL(req.url).searchParams.get("kind") ?? "pattern";
  const body = await readBody<Record<string, unknown>>(req);
  const result = await mutate((db) => {
    if (kind === "palette") {
      const p = db.palettes.find((x) => x.id === id);
      if (!p) throw new Error("Palette not found");
      if (typeof body.name === "string") p.name = body.name;
      if (Array.isArray(body.colours)) p.colours = body.colours as string[];
      adminAudit(db, admin, "palette.update", `Updated palette ${p.name}`);
      return { palette: p };
    }
    const p = db.patterns.find((x) => x.id === id);
    if (!p) throw new Error("Design not found");
    if (typeof body.name === "string") p.name = body.name;
    if (typeof body.category === "string") p.category = body.category;
    if (typeof body.description === "string") p.description = body.description;
    if (typeof body.active === "boolean") p.active = body.active;
    adminAudit(db, admin, "pattern.update", `Updated fabric design ${p.name}`);
    return { pattern: p };
  }).catch((e: Error) => err(e.message, 404));
  if (result instanceof Response) return result;
  return ok(result);
}

export async function DELETE(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const admin = await requireAdminManage("products");
  if (isResponse(admin)) return admin;
  const { id } = await ctx.params;
  const kind = new URL(req.url).searchParams.get("kind") ?? "pattern";
  const done = await mutate((db) => {
    if (kind === "palette") {
      const i = db.palettes.findIndex((x) => x.id === id);
      if (i < 0) throw new Error("Palette not found");
      adminAudit(db, admin, "palette.delete", `Removed palette ${db.palettes[i].name}`);
      db.palettes.splice(i, 1);
    } else {
      const p = db.patterns.find((x) => x.id === id);
      if (!p) throw new Error("Design not found");
      p.active = false;
      adminAudit(db, admin, "pattern.delete", `Deactivated fabric design ${p.name}`);
    }
    return true;
  }).catch((e: Error) => err(e.message, 404));
  if (done instanceof Response) return done;
  return ok({ ok: true });
}
