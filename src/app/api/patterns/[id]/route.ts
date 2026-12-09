import { err, ok } from "@/lib/api-helpers";
import { findById, readDb } from "@/lib/db";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const pattern = findById("patterns", id);
  if (!pattern) return err("Design not found", 404);
  return ok({ pattern, palettes: readDb().palettes });
}
