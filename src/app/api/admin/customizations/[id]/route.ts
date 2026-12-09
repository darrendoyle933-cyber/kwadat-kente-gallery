import { err, ok, readBody, requireAdminManage, isResponse } from "@/lib/api-helpers";
import { adminAudit, mutate, nowIso } from "@/lib/admin-helpers";
import { notify } from "@/lib/db";

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const admin = await requireAdminManage("customizations");
  if (isResponse(admin)) return admin;
  const { id } = await ctx.params;
  const { status, adminNote } = await readBody<{ status?: string; adminNote?: string }>(req);
  const updated = await mutate((db) => {
    const c = db.customizations.find((x) => x.id === id);
    if (!c) throw new Error("Customization not found");
    if (status && ["approved", "rejected"].includes(status)) {
      if (c.status !== "submitted") throw new Error("Only a submitted design can be approved or rejected.");
      c.status = status as "approved" | "rejected";
      adminAudit(db, admin, `customization.${status}`, `${c.ref} (${c.patternName}) ${status} by ${admin.name}`);
      notify(db, { target: "customer", customerId: c.customerId, type: "customization", title: `Design ${status}`, body: `Your ${c.patternName} design (${c.ref}) was ${status}.` });
    }
    if (typeof adminNote === "string") c.adminNote = adminNote;
    c.updatedAt = nowIso();
    return c;
  }).catch((e: Error) => err(e.message, 400));
  if (updated instanceof Response) return updated;
  return ok({ customization: updated });
}
