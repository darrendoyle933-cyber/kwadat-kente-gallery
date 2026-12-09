import { err, ok, readBody, requireAdminManage, isResponse } from "@/lib/api-helpers";
import { adminAudit, mutate } from "@/lib/admin-helpers";

// DELETE /api/admin/categories/[id]?kind=category|collection
export async function DELETE(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const admin = await requireAdminManage("products");
  if (isResponse(admin)) return admin;
  const { id } = await ctx.params;
  const kind = new URL(req.url).searchParams.get("kind") ?? "category";
  const done = await mutate((db) => {
    if (kind === "collection") {
      const i = db.collections.findIndex((c) => c.id === id);
      if (i < 0) throw new Error("Collection not found");
      adminAudit(db, admin, "collection.delete", `Removed collection ${db.collections[i].name}`);
      db.collections.splice(i, 1);
    } else {
      const i = db.categories.findIndex((c) => c.id === id);
      if (i < 0) throw new Error("Category not found");
      adminAudit(db, admin, "category.delete", `Removed category ${db.categories[i].name}`);
      db.categories.splice(i, 1);
    }
    return true;
  }).catch((e: Error) => err(e.message, 404));
  if (done instanceof Response) return done;
  return ok({ ok: true });
}
