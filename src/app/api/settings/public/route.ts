import { ok } from "@/lib/api-helpers";
import { readDb } from "@/lib/db";

export async function GET() {
  const s = readDb().settings;
  return ok({
    business: s.business,
    content: s.content,
    customization: {
      freePreviews: s.customization.freePreviews,
      guestCustomization: s.customization.guestCustomization,
    },
  });
}
