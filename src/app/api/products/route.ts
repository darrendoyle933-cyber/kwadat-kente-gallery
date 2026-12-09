import { ok } from "@/lib/api-helpers";
import { readDb } from "@/lib/db";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const collection = searchParams.get("collection");
  const q = searchParams.get("q")?.toLowerCase();
  const db = readDb();
  let products = db.products.filter((p) => p.active);
  if (category && category !== "All") products = products.filter((p) => p.category === category);
  if (collection && collection !== "All") products = products.filter((p) => p.collection === collection);
  if (q) {
    products = products.filter((p) =>
      `${p.name} ${p.shortLine} ${p.description} ${p.category} ${p.collection}`
        .toLowerCase()
        .includes(q),
    );
  }
  return ok({ products });
}
