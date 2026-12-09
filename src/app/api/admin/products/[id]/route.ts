import { err, ok, readBody, requireAdminManage, requireAdminModule, isResponse } from "@/lib/api-helpers";
import { adminAudit, mutate } from "@/lib/admin-helpers";
import { readDb } from "@/lib/db";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const admin = await requireAdminModule("products");
  if (isResponse(admin)) return admin;
  const { id } = await ctx.params;
  const product = readDb().products.find((p) => p.id === id);
  if (!product) return err("Product not found", 404);
  return ok({ product });
}

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const admin = await requireAdminManage("products");
  if (isResponse(admin)) return admin;
  const { id } = await ctx.params;
  const body = await readBody<Record<string, unknown>>(req);
  const updated = await mutate((db) => {
    const p = db.products.find((x) => x.id === id);
    if (!p) throw new Error("Product not found");
    const allowed = ["name", "category", "collection", "price", "unit", "stock", "active", "featured", "image", "shortLine", "description", "timeline", "colourways", "patterns", "lengths"] as const;
    for (const k of allowed) {
      if (body[k] !== undefined) (p as unknown as Record<string, unknown>)[k] = body[k];
    }
    adminAudit(db, admin, "product.update", `Updated product ${p.name}`);
    return p;
  }).catch((e: Error) => err(e.message, 404));
  if (updated instanceof Response) return updated;
  return ok({ product: updated });
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const admin = await requireAdminManage("products");
  if (isResponse(admin)) return admin;
  const { id } = await ctx.params;
  const done = await mutate((db) => {
    const p = db.products.find((x) => x.id === id);
    if (!p) throw new Error("Product not found");
    // Soft-delete: deactivate so past orders keep their history.
    p.active = false;
    adminAudit(db, admin, "product.delete", `Deactivated product ${p.name}`);
    return true;
  }).catch((e: Error) => err(e.message, 404));
  if (done instanceof Response) return done;
  return ok({ ok: true });
}
