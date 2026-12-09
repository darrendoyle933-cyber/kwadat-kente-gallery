import { err, ok, readBody, requireAdminManage, requireAdminModule, isResponse } from "@/lib/api-helpers";
import { adminAudit, mutate } from "@/lib/admin-helpers";
import { readDb, uid } from "@/lib/db";
import type { ProductCategory } from "@/lib/types";

const CATEGORIES: ProductCategory[] = [
  "Kente Cloth", "Engagement & Wedding", "Graduation", "Accessories",
  "Female Cloth", "Ceremony", "Royal Regalia", "Ready-to-Ship",
];

export async function GET() {
  const admin = await requireAdminModule("products");
  if (isResponse(admin)) return admin;
  return ok({ products: readDb().products });
}

export async function POST(req: Request) {
  const admin = await requireAdminManage("products");
  if (isResponse(admin)) return admin;
  const body = await readBody<Record<string, unknown>>(req);
  const name = String(body.name ?? "").trim();
  if (!name) return err("Product name is required", 400);
  const price = Number(body.price ?? 0);
  if (!Number.isFinite(price) || price < 0) return err("A valid price is required", 400);
  const product = await mutate((db) => {
    const row = {
      id: uid("pr"),
      name,
      category: (CATEGORIES.includes(body.category as ProductCategory)
        ? body.category
        : "Kente Cloth") as ProductCategory,
      collection: String(body.collection ?? "Classic"),
      price,
      unit: String(body.unit ?? "each"),
      stock: Number(body.stock ?? 0),
      active: body.active !== false,
      featured: body.featured === true,
      image: String(body.image ?? "/images/product-classic.jpg"),
      shortLine: String(body.shortLine ?? ""),
      description: String(body.description ?? ""),
      timeline: String(body.timeline ?? "Timeline confirmed on enquiry"),
      colourways: Array.isArray(body.colourways) ? (body.colourways as string[]) : ["Gold dominant"],
      patterns: Array.isArray(body.patterns) ? (body.patterns as string[]) : ["Classic stripes"],
      lengths: Array.isArray(body.lengths) ? (body.lengths as string[]) : ["Standard"],
    };
    db.products.unshift(row);
    adminAudit(db, admin, "product.create", `Added product ${row.name} (GH₵${price.toLocaleString()})`);
    return row;
  });
  return ok({ product }, 201);
}
