"use client";

import { useState } from "react";
import Image from "next/image";
import { waLink } from "@/lib/format";

const STEPS = [
  { n: 1, title: "Choose a cloth or describe your own", text: "Pick from the shop, or tell us the occasion and the cloth you imagine." },
  { n: 2, title: "Pick colours, pattern and length", text: "Choose the dominant colourway, the pattern and the length that fits the day." },
  { n: 3, title: "We weave it — every cloth is woven to order", text: "Narrow strips on the wooden treadle loom, joined into a full cloth." },
  { n: 4, title: "Pay with MoMo or card, we ship worldwide", text: "70% deposit starts production; the balance is cleared before dispatch." },
];

export default function ServicesPage() {
  const [occasion, setOccasion] = useState("Wedding");
  const [colours, setColours] = useState("");
  const [pattern, setPattern] = useState("");
  const [length, setLength] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  function openWhatsApp() {
    const msg = [
      "Hello Kwadat Kente Gallery, I would like a custom kente.",
      `Occasion: ${occasion}`,
      colours ? `Colours: ${colours}` : "",
      pattern ? `Pattern: ${pattern}` : "",
      length ? `Length: ${length}` : "",
      `Quantity: ${quantity}`,
      name ? `Name: ${name}` : "",
      phone ? `WhatsApp: ${phone}` : "",
    ]
      .filter(Boolean)
      .join("\n");
    window.open(waLink(msg), "_blank", "noopener,noreferrer");
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-4xl font-extrabold md:text-[56px] md:leading-[1.05]">Services</h1>
      <p className="mt-3 max-w-2xl leading-relaxed text-muted">
        Custom weaving, weddings and engagements, graduation stoles and sashes — and worldwide shipping on every order.
      </p>

      <section className="mt-10">
        <h2 className="text-3xl font-bold">How an order works</h2>
        <ol className="mt-6 grid gap-6 md:grid-cols-4">
          {STEPS.map((s) => (
            <li key={s.n} className="rounded-[16px] border border-border bg-surface p-5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent font-display text-lg font-bold text-accent-ink">{s.n}</span>
              <h3 className="mt-3 font-display text-lg font-bold leading-snug">{s.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-12 grid gap-6 md:grid-cols-3">
        <article className="overflow-hidden rounded-[16px] border border-border bg-surface">
          <Image src="/images/fabrics-market.jpg" alt="Fabric market display" width={1600} height={1067} className="aspect-[3/2] w-full object-cover" />
          <div className="p-5">
            <h3 className="font-display text-xl font-bold">Custom weaving</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">Your colours, your pattern, woven to order for one occasion.</p>
          </div>
        </article>
        <article className="overflow-hidden rounded-[16px] border border-border bg-surface">
          <Image src="/images/product-celebration.jpg" alt="Celebration wear in kente" width={1000} height={1500} className="aspect-[3/2] w-full object-cover" />
          <div className="p-5">
            <h3 className="font-display text-xl font-bold">Weddings &amp; engagements</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">Matching cloths for bride and groom, woven as one set.</p>
          </div>
        </article>
        <article className="overflow-hidden rounded-[16px] border border-border bg-surface">
          <Image src="/images/product-accra.jpg" alt="Formal graduation wear" width={1000} height={1500} className="aspect-[3/2] w-full object-cover" />
          <div className="p-5">
            <h3 className="font-display text-xl font-bold">Graduation stoles &amp; sashes</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">Woven in your school colours, with names and year woven in.</p>
          </div>
        </article>
      </section>

      <section className="mt-12 grid gap-8 md:grid-cols-2">
        <div>
          <h2 className="text-3xl font-bold">Start a custom kente</h2>
          <p className="mt-3 leading-relaxed text-muted">
            Tell us the occasion, the colours and the pattern. Submitting opens WhatsApp with your details prefilled —
            the gallery replies there to confirm the design, timeline and deposit.
          </p>
          <p className="mt-4 rounded-[16px] bg-surface-warm p-4 text-sm leading-relaxed">
            <strong>Lead time:</strong> Woven to order — lead time confirmed when you enquire. A full man&apos;s cloth can take
            up to 4 months to weave; most orders are far quicker.
          </p>
        </div>
        <form
          onSubmit={(e) => { e.preventDefault(); openWhatsApp(); }}
          className="space-y-4 rounded-[16px] border border-border bg-surface p-6"
        >
          <div>
            <label htmlFor="svc-occasion" className="text-sm font-semibold">Occasion</label>
            <select id="svc-occasion" value={occasion} onChange={(e) => setOccasion(e.target.value)} className="mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm">
              {["Wedding", "Engagement", "Graduation", "Baby christening / outdooring", "Royal ceremony", "Other"].map((o) => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="svc-colours" className="text-sm font-semibold">Colours</label>
            <input id="svc-colours" value={colours} onChange={(e) => setColours(e.target.value)} placeholder="e.g. gold and red" className="mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="svc-pattern" className="text-sm font-semibold">Pattern</label>
            <input id="svc-pattern" value={pattern} onChange={(e) => setPattern(e.target.value)} placeholder="e.g. diamond motif" className="mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="svc-length" className="text-sm font-semibold">Length</label>
              <input id="svc-length" value={length} onChange={(e) => setLength(e.target.value)} placeholder="e.g. 6 yards" className="mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm" />
            </div>
            <div>
              <label htmlFor="svc-qty" className="text-sm font-semibold">Quantity</label>
              <input id="svc-qty" value={quantity} onChange={(e) => setQuantity(e.target.value)} inputMode="numeric" className="mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm" />
            </div>
          </div>
          <div>
            <label htmlFor="svc-name" className="text-sm font-semibold">Your name</label>
            <input id="svc-name" required value={name} onChange={(e) => setName(e.target.value)} className="mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="svc-phone" className="text-sm font-semibold">WhatsApp number</label>
            <input id="svc-phone" required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+233 …" className="mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm" />
          </div>
          <button type="submit" className="w-full rounded-full bg-green px-4 py-3 text-sm font-semibold text-white">
            Start a custom kente
          </button>
        </form>
      </section>
    </main>
  );
}
