import Image from "next/image";
import Link from "next/link";

export const metadata = {
  title: "Our Story — Kwadat Kente Gallery",
  description:
    "Kwadat Kente Gallery has woven authentic Ghanaian kente in Accra since 1995 — narrow strips on the wooden treadle loom, joined into full cloths.",
};

const COLOURS = [
  { name: "Gold", hex: "#C9A227", meaning: "royalty & wealth" },
  { name: "Red", hex: "#8C1D18", meaning: "blood & sacrifice" },
  { name: "Green", hex: "#1E5B3C", meaning: "growth & renewal" },
  { name: "Black", hex: "#141210", meaning: "maturity & spiritual energy" },
  { name: "Blue", hex: "#1F4E79", meaning: "peace & harmony" },
  { name: "White", hex: "#FAF6EF", meaning: "purity" },
];

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-4xl font-extrabold md:text-[56px] md:leading-[1.05]">Our Story</h1>
      <p className="mt-4 max-w-3xl text-lg leading-relaxed text-muted">
        Kwadat Kente Gallery has woven authentic Ghanaian kente in Accra since 1995. Every cloth starts as narrow strips
        on the wooden treadle loom, woven by hand and joined into a full cloth — the way kente has been made for generations.
      </p>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <Image src="/images/hands-weaving.jpg" alt="Hands weaving kente on the wooden loom" width={1400} height={933} className="w-full rounded-[16px] object-cover" />
        <Image src="/images/loom-closeup.jpg" alt="Close-up of the wooden loom weaving kente strips" width={1400} height={933} className="w-full rounded-[16px] object-cover" />
        <Image src="/images/festival-accra.jpg" alt="Festival celebration in Accra" width={1400} height={933} className="w-full rounded-[16px] object-cover" />
      </div>

      <section className="mt-12">
        <h2 className="text-3xl font-bold">What we do</h2>
        <ul className="mt-4 grid gap-4 md:grid-cols-2">
          {[
            "Hand-woven cloth, strip by strip on the wooden treadle loom",
            "Engagement & wedding kente — matching sets for bride and groom",
            "Graduation stoles & sashes in your school colours",
            "Custom kente, woven for one occasion",
            "Worldwide shipping on every order",
          ].map((item) => (
            <li key={item} className="rounded-[16px] border border-border bg-surface p-5 text-sm leading-relaxed">
              {item}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-12">
        <h2 className="text-3xl font-bold">The craft, in facts</h2>
        <ul className="mt-4 space-y-3 leading-relaxed text-muted">
          <li>Every cloth is woven on the narrow-band wooden treadle loom, in strips about 4–5 inches wide.</li>
          <li>A full cloth is made of 24 strips, joined by hand into one piece.</li>
          <li>A double-weave man&apos;s cloth can take up to 4 months to weave.</li>
          <li>Kente was inscribed by UNESCO in December 2024.</li>
          <li>Ghana registered kente as its first Geographical Indication in 2025.</li>
        </ul>
      </section>

      <section className="mt-12">
        <h2 className="text-3xl font-bold">What the colours mean</h2>
        <p className="mt-2 text-muted">In kente, every colour carries a meaning. These are the meanings woven into our cloths.</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {COLOURS.map((c) => (
            <div key={c.name} className="flex items-center gap-4 rounded-[16px] border border-border bg-surface p-4">
              <span className="h-10 w-10 shrink-0 rounded-full border border-border" style={{ background: c.hex }} aria-hidden="true" />
              <div>
                <p className="font-display text-lg font-bold">{c.name}</p>
                <p className="text-sm text-muted">{c.meaning}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <p className="mt-12">
        <Link href="/shop" className="rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-ink">
          Shop the collections
        </Link>
      </p>
    </main>
  );
}
