"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import Modal from "@/components/Modal";
import { api } from "@/lib/client-api";
import { waLink } from "@/lib/format";
import type { Product } from "@/lib/types";

const FEATURED_IDS = ["classic-kente-cloth", "royal-kente-cloth", "engagement-kente-set", "wedding-kente-set"];

const TRUST = [
  "Since 1995 · Hand-woven in Accra",
  "Authentic, not printed",
  "Worldwide shipping",
  "Pay with MoMo or card",
];

export default function HomePage() {
  const [featured, setFeatured] = useState<Product[]>([]);
  const [customOpen, setCustomOpen] = useState(false);
  const [occasion, setOccasion] = useState("Wedding");
  const [colours, setColours] = useState("");
  const [pattern, setPattern] = useState("");
  const [length, setLength] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  useEffect(() => {
    api<{ products: Product[] }>("/api/products")
      .then(({ products }) => {
        const byId = new Map(products.map((p) => [p.id, p]));
        setFeatured(FEATURED_IDS.map((id) => byId.get(id)).filter((p): p is Product => Boolean(p)));
      })
      .catch(() => setFeatured([]));
  }, []);

  function openCustomWhatsApp() {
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
    setCustomOpen(false);
  }

  return (
    <main>
      {/* 1. Hero */}
      <section className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-2 md:py-16">
        <div className="flex flex-col justify-center">
          <p className="eyebrow">Hand-woven in Accra · Since 1995</p>
          <h1 className="mt-3 text-4xl font-extrabold leading-[1.05] md:text-[56px]">
            Authentic Ghanaian kente, <em className="text-accent-deep">woven by hand</em>, made for your biggest days.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-muted md:text-lg">
            Engagement &amp; wedding fabric · Graduation stoles &amp; sashes · Worldwide shipping
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/shop" className="rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-ink hover:opacity-90">
              Shop the collections
            </Link>
            <Link href="/customize" className="rounded-full bg-accent-deep px-6 py-3 text-sm font-semibold text-white hover:opacity-90">
              Start a custom kente
            </Link>
            <button type="button" onClick={() => setCustomOpen(true)} className="rounded-full border border-ink px-6 py-3 text-sm font-semibold hover:bg-surface-warm">
              Ask on WhatsApp
            </button>
          </div>
        </div>
        <div>
          <Image
            src="/images/hero-weaving.jpg"
            alt="Craftsman weaving kente on a green wooden loom in Accra"
            width={1920}
            height={2880}
            priority
            className="aspect-[2/3] w-full rounded-[16px] object-cover"
          />
        </div>
      </section>

      {/* 2. Trust strip */}
      <section aria-label="Why Kwadat" className="border-y border-border bg-surface">
        <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-4 px-4 py-6 md:grid-cols-4">
          {TRUST.map((t) => (
            <li key={t} className="text-center text-sm font-semibold">{t}</li>
          ))}
        </ul>
      </section>

      {/* 3. Featured cloth */}
      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="text-3xl font-bold md:text-4xl">Featured cloth</h2>
        <p className="mt-2 text-muted">Hand-woven pieces, ready to order.</p>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
        <p className="mt-4 text-center">
          <Link href="/shop" className="text-sm font-semibold text-accent-deep underline">Browse all cloths →</Link>
        </p>
      </section>

      {/* 4. Why hand-woven */}
      <section className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-2">
        <div>
          <h2 className="text-3xl font-bold md:text-4xl">Why kente from Kwadat</h2>
          <div className="kente-strip mt-4 h-1 w-16" aria-hidden="true" />
          <ol className="mt-6 space-y-5">
            <li>
              <h3 className="font-display text-xl font-bold">Woven, not printed</h3>
              <p className="mt-1 leading-relaxed text-muted">Every strip is woven on the wooden loom, so the pattern runs through the cloth, front and back.</p>
            </li>
            <li>
              <h3 className="font-display text-xl font-bold">Made for the day</h3>
              <p className="mt-1 leading-relaxed text-muted">Engagements, weddings, graduations, durbars.</p>
            </li>
            <li>
              <h3 className="font-display text-xl font-bold">Your colours, your pattern</h3>
              <p className="mt-1 leading-relaxed text-muted">Choose the dominant colourway, pattern and length; every cloth is woven to order.</p>
            </li>
          </ol>
        </div>
        <Image src="/images/loom-closeup.jpg" alt="Close-up of the wooden loom weaving kente strips" width={1400} height={933} className="w-full rounded-[16px] object-cover" />
      </section>

      {/* 5. Custom kente call-out */}
      <section className="bg-accent-deep text-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-2">
          <div className="flex flex-col justify-center">
            <h2 className="text-3xl font-bold md:text-4xl">Your own kente, woven for one occasion.</h2>
            <p className="mt-3 leading-relaxed text-white/85">Tell us the occasion, the colours and the pattern — we weave it for you.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/customize" className="inline-block rounded-full bg-white px-6 py-3 text-sm font-semibold text-accent-deep">
                Design it in the studio →
              </Link>
              <a href={waLink("Hello Kwadat Kente Gallery, I would like a custom kente woven for my occasion.")} target="_blank" rel="noopener noreferrer" className="inline-block rounded-full border border-white px-6 py-3 text-sm font-semibold text-white">
                Start on WhatsApp
              </a>
            </div>
          </div>
          <Image src="/images/occasion-family.jpg" alt="Family dressed for a celebration occasion" width={1400} height={2101} className="aspect-[2/3] w-full rounded-[16px] object-cover md:aspect-auto" />
        </div>
      </section>

      {/* 6. Services preview */}
      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="text-3xl font-bold md:text-4xl">Services</h2>
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {[
            { title: "Custom weaving", text: "Your colours, your pattern, woven to order for one occasion.", href: "/services" },
            { title: "Weddings & engagements", text: "Matching cloths for bride and groom, woven as one set.", href: "/services" },
            { title: "Graduation stoles & sashes", text: "Woven in your school colours, with names and year woven in.", href: "/services" },
          ].map((s) => (
            <article key={s.title} className="rounded-[16px] border border-border bg-surface p-6">
              <h3 className="font-display text-xl font-bold">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{s.text}</p>
              <Link href={s.href} className="mt-4 inline-block text-sm font-semibold text-accent-deep underline">See services →</Link>
            </article>
          ))}
        </div>
      </section>

      {/* 7. Story strip */}
      <section className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-2">
        <Image src="/images/hands-weaving.jpg" alt="Hands weaving kente on the wooden loom" width={1400} height={933} className="w-full rounded-[16px] object-cover" />
        <div className="flex flex-col justify-center">
          <h2 className="text-3xl font-bold md:text-4xl">Woven in Accra since 1995.</h2>
          <p className="mt-3 leading-relaxed text-muted">
            Kwadat Kente Gallery has woven authentic kente in Accra since 1995 — narrow strips on the wooden treadle loom,
            joined into full cloths that carry the occasion. Kente was inscribed by UNESCO in 2024.
          </p>
          <p className="mt-4">
            <Link href="/about" className="text-sm font-semibold text-accent-deep underline">Read our story →</Link>
          </p>
        </div>
      </section>

      {/* 8. Visit strip */}
      <section className="border-t border-border bg-surface-warm">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <h2 className="text-3xl font-bold md:text-4xl">Visit the gallery</h2>
          <address className="mt-4 space-y-1 not-italic leading-relaxed text-muted">
            <p>54 Cactus Street, Teshie Nungua Estates, Accra — GPS GZ 027-4626</p>
            <p>Mon–Fri 8am–6pm, Sat 9am–4pm, Sun closed</p>
            <p>WhatsApp +233 594064096 · Hotline 030 295 3627</p>
          </address>
          <div className="mt-5 flex flex-wrap gap-3">
            <a href="https://www.google.com/maps/search/?api=1&query=Kwadat+Kente+Gallery%2C+Teshie-Nungua%2C+Accra" target="_blank" rel="noopener noreferrer" className="rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-ink">
              Get directions
            </a>
            <a href="tel:0302953627" className="rounded-full border border-ink px-6 py-3 text-sm font-semibold">
              Call the hotline 030 295 3627
            </a>
          </div>
        </div>
      </section>

      {/* Custom kente modal */}
      <Modal open={customOpen} onClose={() => setCustomOpen(false)} title="Start a custom kente">
        <form
          onSubmit={(e) => { e.preventDefault(); openCustomWhatsApp(); }}
          className="space-y-4"
        >
          <p className="text-sm text-muted">
            Prefer to design it yourself?{" "}
            <Link href="/customize" className="font-semibold text-accent-deep underline">Open the custom studio →</Link>
          </p>
          <div>
            <label htmlFor="home-occasion" className="text-sm font-semibold">Occasion</label>
            <select id="home-occasion" value={occasion} onChange={(e) => setOccasion(e.target.value)} className="mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm">
              {["Wedding", "Engagement", "Graduation", "Baby christening / outdooring", "Royal ceremony", "Other"].map((o) => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="home-colours" className="text-sm font-semibold">Colours</label>
            <input id="home-colours" value={colours} onChange={(e) => setColours(e.target.value)} placeholder="e.g. gold and red" className="mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="home-pattern" className="text-sm font-semibold">Pattern</label>
            <input id="home-pattern" value={pattern} onChange={(e) => setPattern(e.target.value)} placeholder="e.g. diamond motif" className="mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="home-length" className="text-sm font-semibold">Length</label>
              <input id="home-length" value={length} onChange={(e) => setLength(e.target.value)} placeholder="e.g. 6 yards" className="mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm" />
            </div>
            <div>
              <label htmlFor="home-qty" className="text-sm font-semibold">Quantity</label>
              <input id="home-qty" value={quantity} onChange={(e) => setQuantity(e.target.value)} inputMode="numeric" className="mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm" />
            </div>
          </div>
          <div>
            <label htmlFor="home-name" className="text-sm font-semibold">Your name</label>
            <input id="home-name" required value={name} onChange={(e) => setName(e.target.value)} className="mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="home-phone" className="text-sm font-semibold">WhatsApp number</label>
            <input id="home-phone" required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+233 …" className="mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm" />
          </div>
          <button type="submit" className="w-full rounded-full bg-green px-4 py-3 text-sm font-semibold text-white">
            Start a custom kente on WhatsApp
          </button>
          <p className="text-xs text-muted">This opens WhatsApp with your details prefilled. No account needed.</p>
        </form>
      </Modal>
    </main>
  );
}
