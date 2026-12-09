import { err, ok, readBody, requireAdminManage, isResponse } from "@/lib/api-helpers";
import { adminAudit, mutate, nowIso } from "@/lib/admin-helpers";
import { notify, readDb } from "@/lib/db";

// PATCH a booking (confirm / reschedule / cancel / notes) or DELETE a slot:
// ?kind=slot deletes the availability slot with this id.
export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const admin = await requireAdminManage("consultations");
  if (isResponse(admin)) return admin;
  const { id } = await ctx.params;
  const body = await readBody<{ status?: string; date?: string; time?: string; internalNotes?: string }>(req);
  const updated = await mutate((db) => {
    const b = db.bookings.find((x) => x.id === id);
    if (!b) throw new Error("Booking not found");
    const changes: string[] = [];
    if (body.status && ["pending-confirmation", "confirmed", "rescheduled", "completed", "cancelled"].includes(body.status)) {
      changes.push(`status ${b.status} → ${body.status}`);
      b.status = body.status as typeof b.status;
      if (body.status === "cancelled") {
        const slot = db.availability.find((s) => s.date === b.date && s.time === b.time);
        if (slot) slot.available = true;
      }
    }
    if (body.date && body.time) {
      const slot = db.availability.find((s) => s.date === body.date && s.time === body.time);
      if (!slot || !slot.available) throw new Error("The new slot is not available.");
      const old = db.availability.find((s) => s.date === b.date && s.time === b.time);
      if (old) old.available = true;
      slot.available = false;
      changes.push(`moved to ${body.date} ${body.time}`);
      b.date = body.date;
      b.time = body.time;
      if (b.status !== "cancelled") b.status = "rescheduled";
    }
    if (typeof body.internalNotes === "string") b.internalNotes = body.internalNotes;
    b.updatedAt = nowIso();
    adminAudit(db, admin, "booking.update", `Booking ${b.ref}: ${changes.join(", ") || "notes updated"}`);
    if (b.customerId) {
      notify(db, { target: "customer", customerId: b.customerId, type: "consultation", title: `Consultation ${b.status}`, body: `Your consultation ${b.ref} is now ${b.status.replace("-", " ")}.` });
    }
    return b;
  }).catch((e: Error) => err(e.message, 400));
  if (updated instanceof Response) return updated;
  return ok({ booking: updated });
}

export async function DELETE(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const admin = await requireAdminManage("consultations");
  if (isResponse(admin)) return admin;
  const { id } = await ctx.params;
  const kind = new URL(req.url).searchParams.get("kind") ?? "slot";
  if (kind !== "slot") return err("Only availability slots can be deleted here", 400);
  const done = await mutate((db) => {
    const i = db.availability.findIndex((s) => s.id === id);
    if (i < 0) throw new Error("Slot not found");
    if (!db.availability[i].available) throw new Error("A booked slot cannot be deleted — cancel the booking first.");
    adminAudit(db, admin, "booking.slot.delete", `Removed consultation slot ${db.availability[i].date} ${db.availability[i].time}`);
    db.availability.splice(i, 1);
    return true;
  }).catch((e: Error) => err(e.message, 400));
  if (done instanceof Response) return done;
  return ok({ ok: true });
}
