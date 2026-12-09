"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Modal from "./Modal";
import { toast } from "./Toast";
import { addToCart, type CartLine } from "@/lib/cart";
import { ghs } from "@/lib/format";
import type { Product } from "@/lib/types";

const COLOUR_HEX: Record<string, string> = {
  "Gold dominant": "#C9A227",
  "Red dominant": "#8C1D18",
  "Green dominant": "#1E5B3C",
  "Black dominant": "#141210",
  "Multi-colour": "#C9A227",
};

export function colourDot(colourway: string): string {
  return COLOUR_HEX[colourway] ?? "#8C1D18";
}

export default function ProductConfigureModal({
  product,
  open,
  onClose,
}: {
  product: Product;
  open: boolean;
  onClose: () => void;
}) {
  const [colourway, setColourway] = useState(product.colourways[0]);
  const [pattern, setPattern] = useState(product.patterns[0]);
  const [length, setLength] = useState(product.lengths[0]);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (open) {
      setColourway(product.colourways[0]);
      setPattern(product.patterns[0]);
      setLength(product.lengths[0]);
      setQuantity(1);
    }
  }, [open, product]);

  function handleAdd() {
    const line: CartLine = {
      productId: product.id,
      name: product.name,
      colourway,
      pattern,
      length,
      quantity,
      unitPrice: product.price,
      image: product.image,
    };
    addToCart(line);
    toast(`${product.name} added to cart.`);
    onClose();
  }

  return (
    <Modal open={open} onClose={onClose} title={product.name}>
      <Image
        src={product.image}
        alt={product.name}
        width={1000}
        height={1200}
        className="mb-4 aspect-[5/4] w-full rounded-[16px] object-cover"
      />
      <p className="eyebrow">{product.collection}</p>
      <p className="mt-1 text-sm text-muted">{product.shortLine}</p>
      <p className="mt-2 font-display text-xl font-bold">
        {ghs(product.price)} <span className="font-sans text-xs font-normal text-muted">{product.unit}</span>
      </p>

      <div className="mt-5 space-y-4">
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
                <span
                  className="inline-block h-4 w-4 rounded-full border border-border"
                  style={{ background: colourDot(c) }}
                  aria-hidden="true"
                />
                {c}
              </button>
            ))}
          </div>
        </fieldset>
        <div>
          <label htmlFor={`pattern-${product.id}`} className="text-sm font-semibold">Pattern</label>
          <select
            id={`pattern-${product.id}`}
            value={pattern}
            onChange={(e) => setPattern(e.target.value)}
            className="mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm"
          >
            {product.patterns.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`length-${product.id}`} className="text-sm font-semibold">Length</label>
          <select
            id={`length-${product.id}`}
            value={length}
            onChange={(e) => setLength(e.target.value)}
            className="mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm"
          >
            {product.lengths.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </div>
        <div>
          <span className="text-sm font-semibold">Quantity</span>
          <div className="mt-1 flex items-center gap-3">
            <button
              type="button"
              aria-label="Decrease quantity"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="h-9 w-9 rounded-full border border-border text-lg leading-none hover:bg-surface-warm"
            >
              −
            </button>
            <span className="min-w-6 text-center font-semibold" aria-live="polite">{quantity}</span>
            <button
              type="button"
              aria-label="Increase quantity"
              onClick={() => setQuantity((q) => Math.min(99, q + 1))}
              className="h-9 w-9 rounded-full border border-border text-lg leading-none hover:bg-surface-warm"
            >
              +
            </button>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={handleAdd}
        className="mt-6 w-full rounded-full bg-accent px-4 py-3 text-sm font-semibold text-accent-ink hover:opacity-90"
      >
        Add to cart — {ghs(product.price * quantity)}
      </button>
      <p className="mt-3 text-xs text-muted">
        Every price is indicative until the gallery confirms its official price list.
      </p>
    </Modal>
  );
}
