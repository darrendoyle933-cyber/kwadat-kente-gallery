"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { api } from "@/lib/client-api";
import { addToCart } from "@/lib/cart";
import { toast } from "@/components/Toast";
import { colourDot } from "@/components/ProductConfigureModal";
import { ghs, waLink } from "@/lib/format";
import type { Product } from "@/lib/types";

export default function ProductDetailPage() {
  const params = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [colourway, setColourway] = useState("");
  const [pattern, setPattern] = useState("");
  const [length, setLength] = useState("");
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (!params.id) return;
    api<{ product: Product }>(`/api/products/${params.id}`)
      .then(({ product }) => {
        setProduct(product);
        setColourway(product.colourways[0]);
        setPattern(product.patterns[0]);
        setLength(product.lengths[0]);
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [params.id]);

  if (loading) {
    return <main className="mx-auto max-w-6xl px-4 py-10"><p className="text-muted">Loading cloth…</p></main>;
  }
  if (notFound || !product) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-10">
        <h1 className="font-display text-3xl font-bold">Cloth not found</h1>
        <p className="mt-2 text-muted">That cloth is no longer in the catalogue.</p>
        <Link href="/shop" className="mt-4 inline-block text-sm font-semibold text-accent-deep underline">Back to the shop →</Link>
      </main>
    );
  }

  const stockLine = product.stock > 0
    ? product.category === "Ready-to-Ship"
      ? `In stock — ${product.stock} woven and ready`
      : `In stock — ${product.stock} woven and ready`
    : "Woven to order";

  function handleAdd() {
    addToCart({
      productId: product!.id,
      name: product!.name,
      colourway,
      pattern,
      length,
      quantity,
      unitPrice: product!.price,
      image: product!.image,
    });
    toast(`${product!.name} added to cart.`);
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href="/shop" className="underline">Shop</Link> / {product.category} / <span className="text-ink">{product.name}</span>
      </nav>

      <div className="mt-6 grid gap-10 md:grid-cols-2">
        <div>
          <Image
            src={product.image}
            alt={product.name}
            width={1000}
            height={1400}
            priority
            className="aspect-[5/6] w-full rounded-[16px] object-cover"
          />
          {product.id === "kente-fabric-2yards" && (
            <p className="mt-2 text-xs text-muted">Fabric by the piece — fabric shop display shown for atmosphere.</p>
          )}
          <div className="mt-4 flex items-center gap-2" aria-label="Available colourways">
            <span className="text-sm font-semibold">Colourways:</span>
            {product.colourways.map((c) => (
              <span key={c} title={c} className="inline-block h-5 w-5 rounded-full border border-border" style={{ background: colourDot(c) }} />
            ))}
          </div>
        </div>

        <div>
          <p className="eyebrow">{product.collection} · {product.category}</p>
          <h1 className="mt-2 text-4xl font-extrabold leading-tight md:text-[44px]">{product.name}</h1>
          <p className="mt-3 leading-relaxed text-muted">{product.shortLine}</p>
          <p className="mt-4 font-display text-2xl font-bold">
            {ghs(product.price)} <span className="font-sans text-sm font-normal text-muted">{product.unit}</span>
          </p>
          <p className="mt-2 text-sm font-semibold text-green">{stockLine}</p>

          <div className="mt-6 space-y-4">
            <fieldset>
              <legend className="text-sm font-semibold">Dominant colour</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {product.colourways.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColourway(c)}
                    aria-pressed={colourway === c}
                    className={`flex items-center gap-2 rounded-full border px-3 py-2 text-sm ${
                      colourway === c ? "border-accent bg-surface-warm font-semibold" : "border-border"
                    }`}
                  >
                    <span className="inline-block h-4 w-4 rounded-full border border-border" style={{ background: colourDot(c) }} aria-hidden="true" />
                    {c}
                  </button>
                ))}
              </div>
            </fieldset>
            <div>
              <label htmlFor="pd-pattern" className="text-sm font-semibold">Pattern</label>
              <select id="pd-pattern" value={pattern} onChange={(e) => setPattern(e.target.value)} className="mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm">
                {product.patterns.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="pd-length" className="text-sm font-semibold">Length</label>
              <select id="pd-length" value={length} onChange={(e) => setLength(e.target.value)} className="mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm">
                {product.lengths.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>
            <div>
              <span className="text-sm font-semibold">Quantity</span>
              <div className="mt-1 flex items-center gap-3">
                <button type="button" aria-label="Decrease quantity" onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="h-9 w-9 rounded-full border border-border text-lg leading-none hover:bg-surface-warm">−</button>
                <span className="min-w-6 text-center font-semibold" aria-live="polite">{quantity}</span>
                <button type="button" aria-label="Increase quantity" onClick={() => setQuantity((q) => Math.min(99, q + 1))} className="h-9 w-9 rounded-full border border-border text-lg leading-none hover:bg-surface-warm">+</button>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button type="button" onClick={handleAdd} className="flex-1 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-ink hover:opacity-90">
              Add to cart — {ghs(product.price * quantity)}
            </button>
            <a
              href={waLink(`Hello Kwadat Kente Gallery, I would like to ask about the ${product.name} (${colourway}, ${pattern}, ${length}).`)}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-green px-6 py-3 text-center text-sm font-semibold text-white"
            >
              Ask on WhatsApp
            </a>
          </div>

          <Link href="/customize" className="mt-3 block rounded-full border border-accent-deep px-6 py-3 text-center text-sm font-semibold text-accent-deep hover:bg-surface-warm">
            Customize this cloth — design your own version in the studio →
          </Link>

          <p className="mt-6 leading-relaxed text-muted">{product.description}</p>

          <section aria-label="Production and delivery" className="mt-8 rounded-[16px] border border-border bg-surface-warm p-5">
            <h2 className="font-display text-xl font-bold">Production &amp; delivery</h2>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed">
              <li><strong>Production timeline:</strong> {product.timeline}</li>
              <li>Production starts only after a 70% deposit AND your written approval of the final design, colour and pattern.</li>
              <li>Order 3–4 months ahead of your event. Peak seasons (Dec–Jan, Easter, May–Jul, Nov–Dec) add 1–2 weeks.</li>
              <li><strong>Shipping:</strong> Accra &amp; Kumasi 1–2 business days · Other regions 2–4 days · Worldwide 4–7 business days (DHL Express / FedEx / UPS, tracked). Customs and duties are the buyer&apos;s responsibility.</li>
              <li>Custom orders are final sale once weaving begins. Ready-to-ship pieces can be returned within 7 days if unused. Report defects within 48 hours of delivery with photo/video evidence.</li>
            </ul>
            <p className="mt-3 text-sm">
              <Link href="/terms" className="font-semibold text-accent-deep underline">Read the full Terms &amp; Conditions →</Link>
            </p>
            <p className="mt-2 text-xs text-muted">Prices are indicative until the gallery confirms its official price list.</p>
          </section>
        </div>
      </div>
    </main>
  );
}
