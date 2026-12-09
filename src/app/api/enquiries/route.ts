import { err, ok, readBody } from "@/lib/api-helpers";
import { mutate, nowIso, notify, uid } from "@/lib/db";
import { waLink } from "@/lib/format";

export async function POST(req: Request) {
  const body = await readBody<{ name?: string; contact?: string; subject?: string; message?: string }>(req);
  const { name, contact, subject, message } = body;
  if (!name || !contact || !message) return err("Name, contact and message are required", 400);
  const waUrl = waLink(
    `Hello Kwadat Kente Gallery, I am ${name} (${contact}). Subject: ${subject ?? "General enquiry"}. ${message}`,
  );
  await mutate((db) => {
    db.enquiries.push({ id: uid("en"), name, contact, subject: subject ?? "General enquiry", message, createdAt: nowIso() });
    notify(db, {
      target: "admin",
      customerId: null,
      type: "enquiry",
      title: `New enquiry from ${name}`,
      body: message.slice(0, 160),
    });
  });
  return ok({ waUrl });
}
