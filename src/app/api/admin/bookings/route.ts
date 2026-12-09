import { err, ok, readBody, requireAdminManage, requireAdminModule, isResponse } from "@/lib/api-helpers";
import { adminAudit, mutate, nowIso, uid } from "@/lib/admin-helpers";
import { readDb } from "@/lib/db";

export async function GET(req: Request) {
  const admin = await requireAdminModule("consultations");
  if (isResponse(admin)) return admin;
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const db = readDb();
  let bookings = db.bookings;
  if (status && status !== "all") bookings = bookings.filter((b) => b.status === status);
  return ok({
    bookings: bookings.sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)),
    availability: db.availability.sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)),
  });
}

// Create an availability slot (admin).
export async function POST(req: Request) {
  const admin = await requireAdminManage("consultations");
  if (isResponse(admin)) return admin;
  const { date, time } = await readBody<{ date?: string; time?: string }>(req);
  if (!date || !time) return err("Date and time are required", 400);
  const slot = await mutate((db) => {
    if (db.availability.some((s) => s.date === date && s.time === time)) {
      throw new Error("That slot already exists.");
    }
    const row = { id: uid("sl"), date, time, available: true };
    db.availability.push(row);
    adminAudit(db, admin, "booking.slot.create", `Added consultation slot ${date} ${time}`);
    return row;
  }).catch((e: Error) => err(e.message, 400));
  if (slot instanceof Response) return slot;
  return ok({ slot }, 201);
}
