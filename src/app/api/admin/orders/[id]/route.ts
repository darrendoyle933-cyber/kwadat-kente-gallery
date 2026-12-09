import { err, ok, readBody, requireAdminManage, requireAdminModule, isResponse } from "@/lib/api-helpers";
import { adminAudit, mutate } from "@/lib/admin-helpers";
import { readDb } from "@/lib/db";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const admin = await requireAdminModule("orders");
  if (isResponse(admin)) return admin;
  const { id } = await ctx.params;
  const db = readDb();
  const order = db.orders.find((o) => o.id === id);
  if (!order) return err("Order not found", 404);
  return ok({ order, payments: db.payments.filter((p) => p.orderId === id) });
}

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const admin = await requireAdminManage("orders");
  if (isResponse(admin)) return admin;
  const { id } = await ctx.params;
  const body = await readBody<{ status?: string; productionStage?: string; note?: string }>(req);
  const updated = await mutate((db) => {
    const o = db.orders.find((x) => x.id === id);
    if (!o) throw new Error("Order not found");
    const changes: string[] = [];
    if (body.status && ["pending", "processing", "completed", "cancelled"].includes(body.status)) {
      changes.push(`status ${o.status} → ${body.status}`);
      o.status = body.status as typeof o.status;
    }
    if (body.productionStage && ["Received", "Weaving", "Ready", "Shipped", "Delivered"].includes(body.productionStage)) {
      changes.push(`production stage → ${body.productionStage}`);
      o.productionStage = body.productionStage as typeof o.productionStage;
    }
    if (typeof body.note === "string") o.note = body.note;
    o.updatedAt = new Date().toISOString();
    adminAudit(db, admin, "order.update", `Order ${o.ref}: ${changes.join(", ") || "note updated"}`);
    return o;
  }).catch((e: Error) => err(e.message, 404));
  if (updated instanceof Response) return updated;
  return ok({ order: updated });
}
