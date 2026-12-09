import { err, ok } from "@/lib/api-helpers";
import { findById } from "@/lib/db";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const product = findById("products", id);
  if (!product || !product.active) return err("Product not found", 404);
  return ok({ product });
}
