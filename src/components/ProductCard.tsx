"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/types";
import { ghs } from "@/lib/format";
import ProductConfigureModal from "./ProductConfigureModal";

export default function ProductCard({ product }: { product: Product }) {
  const [configureOpen, setConfigureOpen] = useState(false);
  return (
    <article className="flex flex-col overflow-hidden rounded-[16px] border border-border bg-surface">
      <Link href={`/shop/${product.id}`} className="block">
        <Image
          src={product.image}
          alt={product.name}
          width={1000}
          height={1400}
          className="aspect-[5/6] w-full object-cover"
        />
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <p className="eyebrow">{product.collection} · {product.category}</p>
        <h3 className="mt-2 font-display text-xl font-bold leading-snug">
          <Link href={`/shop/${product.id}`}>{product.name}</Link>
        </h3>
        <p className="mt-1 flex-1 text-sm leading-relaxed text-muted">{product.shortLine}</p>
        <p className="mt-3 font-display text-lg font-bold">
          {ghs(product.price)} <span className="font-sans text-xs font-normal text-muted">{product.unit}</span>
        </p>
        <button
          type="button"
          onClick={() => setConfigureOpen(true)}
          className="mt-3 rounded-full bg-accent px-4 py-2 text-sm font-semibold text-accent-ink hover:opacity-90"
        >
          View cloth
        </button>
      </div>
      <ProductConfigureModal product={product} open={configureOpen} onClose={() => setConfigureOpen(false)} />
    </article>
  );
}
