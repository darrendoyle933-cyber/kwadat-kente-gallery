import { err, ok, readBody } from "@/lib/api-helpers";
import { getCurrentCustomer } from "@/lib/auth";
import { mutate, nextRef, nowIso, notify, uid } from "@/lib/db";

export async function POST(req: Request) {
  const body = await readBody<{
    date?: string; time?: string; requirements?: string; designId?: string | null;
    customerName?: string; customerEmail?: string; customerPhone?: string;
  }>(req);
  const { date, time, requirements, designId } = body;
  if (!date || !time || !requirements) return err("Date, time and requirements are required", 400);
  const customer = await getCurrentCustomer();
  const name = customer?.name ?? body.customerName;
  const email = customer?.email ?? body.customerEmail;
  const phone = customer?.phone ?? body.customerPhone;
  if (!name || !email || !phone) return err("Name, email and phone are required to book", 400);
  const result = await mutate((db) => {
    const slot = db.availability.find((s) => s.date === date && s.time === time);
    if (!slot) throw new Error("That date is not available for booking yet.");
    if (!slot.available) throw new Error("That slot is already taken — please pick another time.");
    slot.available = false;
    const booking = {
      id: uid("bk"),
      ref: nextRef(db, "booking", "BK"),
      customerId: customer?.id ?? null,
      customerName: name.trim(),
      customerEmail: email.trim().toLowerCase(),
      customerPhone: phone.trim(),
      date,
      time,
      requirements: requirements.trim(),
      designId: designId ?? null,
      status: "pending-confirmation" as const,
      internalNotes: "",
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };
    db.bookings.unshift(booking);
    notify(db, { target: "admin", customerId: null, type: "booking", title: "New consultation booking", body: `${booking.customerName} booked ${date} at ${time} (${booking.ref}).` });
    return { booking };
  }).catch((e: Error) => err(e.message, 400));
  if (result instanceof Response) return result;
  return ok(result, 201);
}
