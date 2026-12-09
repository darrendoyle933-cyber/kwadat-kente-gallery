import { err, ok, readBody } from "@/lib/api-helpers";
import { mutate, readDb, uid } from "@/lib/db";

// Returns availability slots for a date. Slots are created on the fly for
// dates within the next 30 days (10:00 / 13:00 / 16:00).
export async function POST(req: Request) {
  const { date } = await readBody<{ date?: string }>(req);
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return err("A valid date (YYYY-MM-DD) is required", 400);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${date}T00:00:00`);
  const daysAhead = Math.round((target.getTime() - today.getTime()) / 86400000);
  if (daysAhead < 0 || daysAhead > 30) return err("Please pick a date within the next 30 days", 400);
  await mutate((db) => {
    const existing = db.availability.filter((s) => s.date === date);
    if (existing.length === 0) {
      for (const time of ["10:00", "13:00", "16:00"]) {
        db.availability.push({ id: uid("sl"), date, time, available: true });
      }
    }
  });
  const slots = readDb().availability
    .filter((s) => s.date === date)
    .sort((a, b) => a.time.localeCompare(b.time));
  return ok({ slots });
}
