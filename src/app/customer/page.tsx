"use client";

import { useState } from "react";
import Link from "next/link";
import { api } from "@/lib/client-api";
import { fmtDate, ghs } from "@/lib/format";
import type { Order, Payment } from "@/lib/types";
import DemoBanner from "@/components/DemoBanner";
import Logo from "@/components/Logo";
import StatusPill from "@/components/StatusPill";

export default function CustomerLookupPage() {
  const [ref, setRef] = useState("");
  const [contact, setContact] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState<Order | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setOrder(null);
    setPayments([]);
    try {
      const trimmedRef = ref.trim().toUpperCase();
      const trimmedContact = contact.trim();
      const isEmail = trimmedContact.includes("@");
      const query = isEmail
        ? `ref=${encodeURIComponent(trimmedRef)}&email=${encodeURIComponent(trimmedContact.toLowerCase())}`
        : `ref=${encodeURIComponent(trimmedRef)}&phone=${encodeURIComponent(trimmedContact)}`;
      const d = await api<{ order: Order; payments: Payment[] }>(`/api/orders/track?${query}`);
      setOrder(d.order);
      setPayments(d.payments ?? []);
    } catch {
      setError("We can't find that order — check the reference and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-bg text-ink">
      <DemoBanner />
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link href="/" className="flex items-center gap-3">
            <Logo width={68} />
            <span className="font-display text-lg font-bold">Kwadat Kente Gallery</span>
          </Link>
          <nav className="flex flex-wrap items-center gap-4 text-sm font-medium">
            <Link href="/customize">Customize</Link>
            <Link href="/book">Book a consultation</Link>
            <Link href="/dashboard">My dashboard</Link>
            <Link href="/auth/login" className="rounded-full bg-accent px-4 py-2 font-semibold text-accent-ink">Sign in</Link>
          </nav>
        </div>
        <div className="kente-strip kente-strip-top" aria-hidden="true" />
      </header>

      <div className="mx-auto max-w-2xl px-4 py-8">
        <p className="eyebrow">Guest order lookup</p>
        <h1 className="mt-2 font-display text-4xl font-bold">Track your order</h1>
        <p className="mt-3 text-muted">
          Enter your order reference and the email or phone number used when you ordered. No account
          needed — this is the guest lookup.
        </p>

        <form onSubmit={submit} className="mt-8 rounded-2xl border border-border bg-surface p-6">
          {error && (
            <p className="mb-4 rounded-xl border border-accent-deep/30 bg-accent-deep/5 px-4 py-3 text-sm text-accent-deep" role="alert">
              {error}
            </p>
          )}
          <label className="block text-sm font-semibold">
            Order reference
            <input
              type="text"
              required
              value={ref}
              onChange={(e) => setRef(e.target.value)}
              placeholder="KK-2026-000003"
              className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2.5 font-mono uppercase"
            />
          </label>
          <label className="mt-4 block text-sm font-semibold">
            Email or phone used for the order
            <input
              type="text"
              required
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="adwoa.frimpong@gmail.com"
              className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2.5"
              autoComplete="email"
            />
          </label>
          <button type="submit" disabled={busy} className="mt-6 w-full rounded-full bg-accent px-5 py-3 font-semibold text-accent-ink disabled:opacity-50">
            {busy ? "Looking up…" : "Find my order"}
          </button>
          <p className="mt-4 rounded-xl bg-surface-warm px-4 py-3 text-sm text-muted">
            Demo — try <span className="font-mono font-semibold text-ink">KK-2026-000003</span> with{" "}
            <span className="font-mono font-semibold text-ink">adwoa.frimpong@gmail.com</span>.
          </p>
        </form>

        {order && (
          <section className="mt-8 rounded-2xl border border-border bg-surface p-6" aria-label="Order details">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-2xl font-bold">{order.ref}</h2>
              <StatusPill status={order.status} />
              <StatusPill status={order.productionStage} />
              <span className="ml-auto text-sm text-muted">{fmtDate(order.createdAt)}</span>
            </div>

            <h3 className="mt-5 font-semibold">Items</h3>
            <ul className="mt-2 space-y-2 text-sm">
              {order.items.map((it, i) => (
                <li key={i} className="flex justify-between gap-3 border-b border-border pb-2 last:border-0">
                  <span>
                    {it.quantity} × {it.name}
                    <span className="block text-muted">{it.colourway} · {it.pattern} · {it.length}</span>
                  </span>
                  <span className="shrink-0 font-semibold">{ghs(it.lineTotal)}</span>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-1 text-sm">
              <div className="flex justify-between"><dt className="text-muted">Order total</dt><dd className="font-semibold">{ghs(order.total)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Deposit paid (70%)</dt><dd className="font-semibold">{ghs(order.depositPaid)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Balance due before dispatch</dt><dd className="font-semibold text-accent-deep">{ghs(order.balanceDue)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Production stage</dt><dd className="font-semibold">{order.productionStage}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Delivery area</dt><dd>{order.deliveryArea}</dd></div>
            </dl>

            {payments.length > 0 && (
              <div className="mt-4">
                <h3 className="font-semibold">Payments</h3>
                <ul className="mt-2 space-y-1 text-sm">
                  {payments.map((p) => (
                    <li key={p.id} className="flex flex-wrap items-center gap-2">
                      <span className="font-mono">{p.ref}</span>
                      <StatusPill status={p.status} />
                      <span>{ghs(p.amount)}</span>
                      <span className="text-muted">{p.method}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-6 rounded-xl bg-surface-warm p-4 text-sm">
              <p className="font-semibold">Contact the gallery about this order</p>
              <p className="mt-1 text-muted">
                Email <a className="underline" href="mailto:kwadat.kente@gmail.com">kwadat.kente@gmail.com</a> ·
                WhatsApp <a className="underline" href="https://wa.me/233594064096">+233 594064096</a> ·
                Hotline 030 295 3627
              </p>
              <p className="mt-1 text-muted">Deliver to: {order.deliveryAddress}</p>
            </div>
          </section>
        )}

        <p className="mt-8 text-sm text-muted">
          Have an account? <Link href="/dashboard" className="underline">Sign in to your dashboard</Link> to see
          all your orders in one place.
        </p>
      </div>
    </main>
  );
}
