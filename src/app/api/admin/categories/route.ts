import { err, ok, readBody, requireAdminManage, requireAdminModule, isResponse } from "@/lib/api-helpers";
import { adminAudit, mutate } from "@/lib/admin-helpers";
import { readDb, uid } from "@/lib/db";

export async function GET() {
  const admin = await requireAdminModule("products");
  if (isResponse(admin)) return admin;
  const db = readDb();
  return ok({ categories: db.categories, collections: db.collections });
}

export async function POST(req: Request) {
  const admin = await requireAdminManage("products");
  if (isResponse(admin)) return admin;
  const { kind, name, description } = await readBody<{ kind?: string; name?: string; description?: string }>(req);
  if (!name) return err("Name is required", 400);
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const row = await mutate((db) => {
    if (kind === "collection") {
      const c = { id: uid("col"), name: name.trim(), slug, description: description ?? "" };
      db.collections.push(c);
      adminAudit(db, admin, "collection.create", `Added collection ${c.name}`);
      return c;
    }
    const c = { id: uid("cat"), name: name.trim(), slug };
    db.categories.push(c);
    adminAudit(db, admin, "category.create", `Added category ${c.name}`);
    return c;
  });
  return ok({ item: row }, 201);
}
