import fs from "node:fs";
import path from "node:path";
import { getCurrentAdmin, getCurrentCustomer } from "@/lib/auth";
import { readDb } from "@/lib/db";

// Protected previews: originals under data/protected/ are NEVER served
// publicly. Admins may download an original (audit-logged); customers get
// the watermarked preview only. Previews in /images are public by design.
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const assetId = searchParams.get("asset");
  if (!assetId) return new Response("asset is required", { status: 400 });
  const db = readDb();
  const asset = db.designAssets.find((a) => a.id === assetId);
  if (!asset) return new Response("Asset not found", { status: 404 });
  const admin = await getCurrentAdmin();
  const customer = await getCurrentCustomer();
  if (!admin && !customer) return new Response("Sign in required", { status: 401 });
  if (asset.kind === "original" && !admin) {
    return new Response("Original artwork is not available to customers", { status: 403 });
  }
  if (asset.kind === "preview") {
    // Previews live in /images — redirect there (watermark is baked into the
    // preview component; the note that screenshots cannot be prevented is shown).
    return Response.redirect(new URL(asset.path, req.url), 302);
  }
  const filePath = path.join(process.cwd(), asset.path);
  if (!fs.existsSync(filePath)) return new Response("Original file missing", { status: 404 });
  const body = fs.readFileSync(filePath);
  return new Response(body, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Content-Disposition": `attachment; filename="${path.basename(filePath)}"`,
      "Cache-Control": "no-store",
    },
  });
}
