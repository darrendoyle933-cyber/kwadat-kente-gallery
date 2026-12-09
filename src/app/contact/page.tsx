"use client";

import { useState } from "react";
import { CONTACT_EMAIL, waLink } from "@/lib/format";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [subject, setSubject] = useState("Order");
  const [message, setMessage] = useState("");

  function openWhatsApp() {
    const msg = [
      `Hello Kwadat Kente Gallery — enquiry (${subject}).`,
      name ? `Name: ${name}` : "",
      contact ? `Contact: ${contact}` : "",
      "",
      message,
    ]
      .filter(Boolean)
      .join("\n");
    window.open(waLink(msg), "_blank", "noopener,noreferrer");
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-4xl font-extrabold md:text-[56px] md:leading-[1.05]">Contact us</h1>
      <div className="mt-8 grid gap-10 md:grid-cols-2">
        <div>
          <address className="space-y-4 not-italic leading-relaxed">
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-muted">Studio</h2>
              <p className="mt-1">54 Cactus Street, Teshie Nungua Estates, Accra, Ghana — GhanaPost GPS GZ 027-4626</p>
            </div>
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-muted">Postal</h2>
              <p className="mt-1">P.O. Box TN 859, Teshie-Nungua Estate, Accra, Ghana</p>
            </div>
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-muted">Hours</h2>
              <p className="mt-1">Mon–Fri 8am–6pm, Sat 9am–4pm, Sun closed</p>
            </div>
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-muted">Phones</h2>
              <p className="mt-1">+233 594064096 (WhatsApp)</p>
              <p>Hotline 030 295 3627</p>
            </div>
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-muted">Email</h2>
              <p className="mt-1">
                <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-accent-deep underline">{CONTACT_EMAIL}</a>
              </p>
            </div>
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-muted">Instagram</h2>
              <p className="mt-1">@kwadatkente_ (13.2k followers)</p>
            </div>
          </address>
          <a
            href="https://www.google.com/maps/search/?api=1&query=Kwadat+Kente+Gallery%2C+Teshie-Nungua%2C+Accra"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-block rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-ink"
          >
            Get directions
          </a>
        </div>

        <div>
          <h2 className="font-display text-2xl font-bold">Send an enquiry</h2>
          <p className="mt-2 text-sm text-muted">Submitting opens WhatsApp with your enquiry prefilled.</p>
          <form
            onSubmit={(e) => { e.preventDefault(); openWhatsApp(); }}
            className="mt-4 space-y-4 rounded-[16px] border border-border bg-surface p-6"
          >
            <div>
              <label htmlFor="ct-name" className="text-sm font-semibold">Your name</label>
              <input id="ct-name" required value={name} onChange={(e) => setName(e.target.value)} className="mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm" />
            </div>
            <div>
              <label htmlFor="ct-contact" className="text-sm font-semibold">WhatsApp number or email</label>
              <input id="ct-contact" required value={contact} onChange={(e) => setContact(e.target.value)} placeholder="+233 … or you@example.com" className="mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm" />
            </div>
            <div>
              <label htmlFor="ct-subject" className="text-sm font-semibold">Subject</label>
              <select id="ct-subject" value={subject} onChange={(e) => setSubject(e.target.value)} className="mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm">
                {["Order", "Custom kente", "Visit"].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="ct-message" className="text-sm font-semibold">Message</label>
              <textarea id="ct-message" required value={message} onChange={(e) => setMessage(e.target.value)} rows={5} className="mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm" />
            </div>
            <button type="submit" className="w-full rounded-full bg-green px-4 py-3 text-sm font-semibold text-white">
              Send enquiry on WhatsApp
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
