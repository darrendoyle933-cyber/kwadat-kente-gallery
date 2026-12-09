import { ok } from "@/lib/api-helpers";
import { readDb } from "@/lib/db";

export async function GET() {
  const db = readDb();
  return ok({
    patterns: db.patterns.filter((p) => p.active),
    palettes: db.palettes,
  });
}
