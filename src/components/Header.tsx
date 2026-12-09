"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Logo from "./Logo";
import CartModal from "./CartModal";
import CheckoutModal from "./CheckoutModal";
import { cartCount, loadCart } from "@/lib/cart";
import { WHATSAPP_URL } from "@/lib/format";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/customize", label: "Customize" },
  { href: "/services", label: "Services" },
  { href: "/about", label: "Our Story" },
  { href: "/contact", label: "Contact" },
];

export default function Header() {
  const [count, setCount] = useState(0);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const refresh = useCallback(() => setCount(cartCount(loadCart())), []);
  useEffect(() => {
    refresh();
    window.addEventListener("kk-cart-changed", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("kk-cart-changed", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [refresh]);

  return (
    <>
      <header className="sticky top-0 z-40 bg-bg/95 shadow-sm backdrop-blur">
        <div className="kente-strip kente-strip-top" aria-hidden="true" />
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2">
          <Link href="/" aria-label="Kwadat Kente Gallery — home" className="shrink-0">
            <Logo width={68} />
          </Link>
          <nav aria-label="Main" className="hidden items-center gap-6 md:flex">
            {NAV.map((item) => (
              <Link key={item.href} href={item.href} className="text-sm font-medium text-ink hover:text-accent-deep">
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-2 rounded-full bg-green px-4 py-2 text-sm font-semibold text-white sm:inline-flex"
            >
              <span aria-hidden="true">✆</span> WhatsApp
            </a>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Open cart, ${count} item${count === 1 ? "" : "s"}`}
              className="relative rounded-full border border-border bg-surface px-4 py-2 text-sm font-semibold hover:bg-surface-warm"
            >
              Cart
              {count > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent-deep px-1 text-xs font-bold text-white">
                  {count}
                </span>
              )}
            </button>
          </div>
        </div>
        <nav aria-label="Main mobile" className="flex items-center gap-5 overflow-x-auto border-t border-border px-4 py-1 md:hidden">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="whitespace-nowrap py-1.5 text-sm font-medium text-ink">
              {item.label}
            </Link>
          ))}
        </nav>
      </header>
      <CartModal
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        onCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />
      <CheckoutModal open={checkoutOpen} onClose={() => setCheckoutOpen(false)} />
    </>
  );
}
