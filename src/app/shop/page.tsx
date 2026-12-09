"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import { api } from "@/lib/client-api";
import type { Product } from "@/lib/types";

const CATEGORIES = ["All", "Kente Cloth", "Engagement & Wedding", "Graduation", "Accessories", "Female Cloth", "Ceremony", "Royal Regalia", "Ready-to-Ship"];
const COLLECTIONS = ["All collections", "Classic", "Royal", "Ceremony", "Graduation"];

function ShopInner() {
  const searchParams = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState(searchParams.get("category") ?? "All");
  const [collection, setCollection] = useState("All collections");

  useEffect(() => {
    api<{ products: Product[] }>("/api/products")
      .then(({ products }) => setProducts(products))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(
    () =>
      products.filter(
        (p) =>
          (category === "All" || p.category === category) &&
          (collection === "All collections" || p.collection === collection),
      ),
    [products, category, collection],
  );

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-4xl font-extrabold md:text-[56px] md:leading-[1.05]">Collections &amp; Shop</h1>
      <p className="mt-3 text-muted">Every price below is indicative until the gallery confirms its official price list.</p>

      <div className="mt-6 flex flex-col gap-3 rounded-[16px] border border-border bg-surface-warm p-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm leading-relaxed"><strong>Want it in your own colours?</strong> Design your own kente — pick a pattern, recolour it, and submit it for weaving.</p>
        <Link href="/customize" className="shrink-0 rounded-full bg-accent-deep px-5 py-2.5 text-center text-sm font-semibold text-white hover:opacity-90">
          Design your own kente →
        </Link>
      </div>

      <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              aria-pressed={category === c}
              className={`rounded-full border px-4 py-2 text-sm font-medium ${
                category === c ? "border-accent bg-accent font-semibold text-accent-ink" : "border-border bg-surface hover:bg-surface-warm"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <div>
          <label htmlFor="collection-select" className="sr-only">Filter by collection</label>
          <select
            id="collection-select"
            value={collection}
            onChange={(e) => setCollection(e.target.value)}
            className="rounded-full border border-border bg-surface px-4 py-2 text-sm font-medium"
          >
            {COLLECTIONS.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <p className="mt-10 text-muted">Loading cloths…</p>
      ) : filtered.length === 0 ? (
        <p className="mt-10 rounded-[16px] border border-border bg-surface p-8 text-center text-muted">
          No cloths in this collection yet.
        </p>
      ) : (
        <>
          <p className="mt-6 text-sm text-muted" aria-live="polite">
            {filtered.length} cloth{filtered.length === 1 ? "" : "s"}
          </p>
          <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </>
      )}
    </main>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<main className="mx-auto max-w-6xl px-4 py-10"><p className="text-muted">Loading cloths…</p></main>}>
      <ShopInner />
    </Suspense>
  );
}
