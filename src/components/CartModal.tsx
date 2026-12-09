"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Modal from "./Modal";
import { cartSubtotal, loadCart, saveCart, type CartLine } from "@/lib/cart";
import { ghs } from "@/lib/format";

export default function CartModal({
  open,
  onClose,
  onCheckout,
}: {
  open: boolean;
  onClose: () => void;
  onCheckout: () => void;
}) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const refresh = useCallback(() => setLines(loadCart()), []);
  useEffect(() => {
    if (open) refresh();
  }, [open, refresh]);

  function setQty(index: number, qty: number) {
    const next = [...lines];
    if (qty <= 0) next.splice(index, 1);
    else next[index] = { ...next[index], quantity: qty };
    saveCart(next);
    setLines(next);
  }

  function removeLine(index: number) {
    const next = lines.filter((_, i) => i !== index);
    saveCart(next);
    setLines(next);
  }

  return (
    <Modal open={open} onClose={onClose} title="Your cart">
      {lines.length === 0 ? (
        <p className="text-muted">
          Your cart is empty. Browse the shop and add a cloth you love.
        </p>
      ) : (
        <>
          <ul className="space-y-4">
            {lines.map((line, i) => (
              <li key={`${line.productId}|${line.colourway}|${line.pattern}|${line.length}`} className="flex gap-3 border-b border-border pb-4">
                <Image src={line.image} alt={line.name} width={72} height={88} className="h-[88px] w-[72px] rounded-xl object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="font-display font-bold leading-snug">{line.name}</p>
                  <p className="mt-0.5 text-xs text-muted">
                    {line.colourway} · {line.pattern} · {line.length}
                  </p>
                  <p className="mt-1 text-sm font-semibold">{ghs(line.unitPrice)} each</p>
                  <div className="mt-2 flex items-center gap-2">
                    <button
                      type="button"
                      aria-label={`Decrease quantity of ${line.name}`}
                      onClick={() => setQty(i, line.quantity - 1)}
                      className="h-8 w-8 rounded-full border border-border leading-none hover:bg-surface-warm"
                    >
                      −
                    </button>
                    <span className="min-w-5 text-center text-sm font-semibold" aria-live="polite">{line.quantity}</span>
                    <button
                      type="button"
                      aria-label={`Increase quantity of ${line.name}`}
                      onClick={() => setQty(i, line.quantity + 1)}
                      className="h-8 w-8 rounded-full border border-border leading-none hover:bg-surface-warm"
                    >
                      +
                    </button>
                    <button
                      type="button"
                      onClick={() => removeLine(i)}
                      className="ml-2 text-sm font-medium text-accent-deep underline"
                    >
                      Remove
                    </button>
                  </div>
                </div>
                <p className="font-display font-bold">{ghs(line.unitPrice * line.quantity)}</p>
              </li>
            ))}
          </ul>
          <div className="mt-5 flex items-center justify-between">
            <span className="text-sm text-muted">Subtotal</span>
            <span className="font-display text-xl font-bold">{ghs(cartSubtotal(lines))}</span>
          </div>
          <p className="mt-1 text-xs text-muted">
            Shipping is added at checkout. Every price is indicative until the gallery confirms its official price list.
          </p>
          <button
            type="button"
            onClick={onCheckout}
            className="mt-5 w-full rounded-full bg-accent px-4 py-3 text-sm font-semibold text-accent-ink hover:opacity-90"
          >
            Checkout
          </button>
        </>
      )}
    </Modal>
  );
}
