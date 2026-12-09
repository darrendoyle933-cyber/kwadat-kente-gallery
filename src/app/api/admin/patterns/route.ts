import { err, ok, readBody, requireAdminManage, requireAdminModule, isResponse } from "@/lib/api-helpers";
import { adminAudit, mutate } from "@/lib/admin-helpers";
import { readDb, uid } from "@/lib/db";

export async function GET() {
  const admin = await requireAdminModule("products");
  if (isResponse(admin)) return admin;
  const db = readDb();
  return ok({ patterns: db.patterns, palettes: db.palettes });
}

export async function POST(req: Request) {
  const admin = await requireAdminManage("products");
  if (isResponse(admin)) return admin;
  const body = await readBody<Record<string, unknown>>(req);
  const kind = String(body.kind ?? "pattern");
  const result = await mutate((db) => {
    if (kind === "palette") {
      const name = String(body.name ?? "").trim();
      if (!name) throw new Error("Palette name is required");
      const colours = Array.isArray(body.colours) ? (body.colours as string[]) : [];
      if (colours.length === 0) throw new Error("Add at least one colour");
      const p = { id: uid("pal"), name, colours, adminConfigured: true };
      db.palettes.push(p);
      adminAudit(db, admin, "palette.create", `Added quick-pick palette ${name}`);
      return { palette: p };
    }
    const name = String(body.name ?? "").trim();
    if (!name) throw new Error("Design name is required");
    const regions = [
      { key: "warp", label: "Warp stripes", defaultColour: "#C9A227" },
      { key: "weft", label: "Weft blocks", defaultColour: "#8C1D18" },
      { key: "motif", label: "Motif", defaultColour: "#1E5B3C" },
    ];
    const p = {
      id: uid("pt"),
      name,
      category: String(body.category ?? "Classic"),
      description: String(body.description ?? ""),
      regions,
      preview: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      active: true,
    };
    db.patterns.push(p);
    adminAudit(db, admin, "pattern.create", `Added fabric design ${name}`);
    return { pattern: p };
  }).catch((e: Error) => err(e.message, 400));
  if (result instanceof Response) return result;
  return ok(result, 201);
}
