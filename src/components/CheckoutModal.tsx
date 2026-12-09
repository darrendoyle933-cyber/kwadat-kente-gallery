"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Modal from "./Modal";
import { toast } from "./Toast";
import { api } from "@/lib/client-api";
import { cartSubtotal, clearCart, loadCart, type CartLine } from "@/lib/cart";
import { ghs, waLink } from "@/lib/format";

/**
 * Deposit model (client T&Cs, effective 30/11/2026): 70% deposit due now;
 * 30% + shipping balance cleared before dispatch. Production starts only
 * after the deposit AND written approval of the final design, colour and
 * pattern. A browser redirect is NEVER proof of payment — only the
 * server-side simulated verification (POST /api/payments/simulate) flips
 * the order to deposit-paid.
 */

// Client-side mirror of the server SHIPPING_RATES (src/lib/api-helpers.ts).
// The server recomputes all money from its own rates — never trust these.
const SHIPPING: Record<string, number> = {
  Accra: 50,
  Kumasi: 80,
  "Elsewhere in Ghana": 120,
  "Outside Ghana": 350,
};

const AREAS = ["Accra", "Kumasi", "Elsewhere in Ghana", "Outside Ghana"] as const;

const METHODS = [
  { value: "momo-mtn", label: "MoMo — MTN" },
  { value: "momo-telecel", label: "MoMo — Telecel" },
  { value: "momo-airteltigo", label: "MoMo — AirtelTigo" },
  { value: "card", label: "Card — via Paystack" },
] as const;

type OrderItem = { name: string; colourway: string; pattern: string; length: string; quantity: number; unitPrice: number; lineTotal: number };
type OrderResponse = {
  order: {
    ref: string; items: OrderItem[]; subtotal: number; shipping: number; total: number;
    depositDue: number; depositPaid: number; balanceDue: number;
  };
  payment: { id: string; ref: string; amount: number };
};

type Step = "form" | "paystack" | "done" | "failed";

export default function CheckoutModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [step, setStep] = useState<Step>("form");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [area, setArea] = useState<(typeof AREAS)[number]>("Accra");
  const [method, setMethod] = useState<string>("momo-mtn");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [placed, setPlaced] = useState<OrderResponse | null>(null);

  useEffect(() => {
    if (open) {
      setLines(loadCart());
      setStep("form");
      setError("");
      setPlaced(null);
    }
  }, [open ]);

  const subtotal = cartSubtotal(lines);
  const shipping = SHIPPING[area] ?? 50;
  const total = subtotal + shipping;
  const deposit = Math.round(total * 0.7);
  const balance = total - deposit;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (lines.length === 0) {
      setError("Your cart is empty.");
      return;
    }
    if (!termsAccepted) {
      setError("Please read and agree to the Terms & Conditions first.");
      return;
    }
    setBusy(true);
    try {
      const res = await api<OrderResponse>("/api/orders", {
        method: "POST",
        body: JSON.stringify({
          items: lines.map((l) => ({
            productId: l.productId,
            colourway: l.colourway,
            pattern: l.pattern,
            length: l.length,
            quantity: l.quantity,
          })),
          customerName: name.trim(),
          customerEmail: email.trim(),
          customerPhone: phone.trim(),
          deliveryAddress: address.trim(),
          deliveryArea: area,
          paymentMethod: method,
          termsAccepted: true,
        }),
      });
      setPlaced(res);
      setStep("paystack");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong placing your order.");
    } finally {
      setBusy(false);
    }
  }

  async function simulatePayment() {
    if (!placed) return;
    setBusy(true);
    setError("");
    try {
      // Demo only: simulated Paystack callback + server-side verification.
      const res = await api<{ payment: { status: string }; order?: { ref: string; depositPaid: number; balanceDue: number; total: number } }>(
        "/api/payments/simulate",
        { method: "POST", body: JSON.stringify({ paymentId: placed.payment.id, outcome: "success" }) },
      );
      if (res.order) {
        setPlaced((prev) =>
          prev
            ? {
                ...prev,
                order: {
                  ...prev.order,
                  depositPaid: res.order!.depositPaid,
                  balanceDue: res.order!.balanceDue,
                  total: res.order!.total,
                },
              }
            : prev,
        );
      }
      clearCart();
      setStep("done");
      toast(`Order ${placed.order.ref} received — deposit paid.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Payment simulation failed.");
      setStep("failed");
    } finally {
      setBusy(false);
    }
  }

  function handleClose() {
    if (step === "done") {
      setLines([]);
    }
    onClose();
  }

  const title = step === "done" ? "Order received" : step === "paystack" ? "Pay deposit — Paystack" : step === "failed" ? "Payment failed" : "Checkout";

  return (
    <Modal open={open} onClose={handleClose} title={title} wide>
      {step === "form" && (
        <form onSubmit={handleSubmit} className="space-y-4">
          {lines.length === 0 ? (
            <p className="text-muted">Your cart is empty.</p>
          ) : (
            <>
              <div>
                <label htmlFor="co-name" className="text-sm font-semibold">Full name</label>
                <input id="co-name" required value={name} onChange={(e) => setName(e.target.value)} className="mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm" />
              </div>
              <div>
                <label htmlFor="co-phone" className="text-sm font-semibold">WhatsApp number</label>
                <input id="co-phone" required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+233 …" className="mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm" />
              </div>
              <div>
                <label htmlFor="co-email" className="text-sm font-semibold">Email</label>
                <input id="co-email" required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm" />
                <p className="mt-1 text-xs text-muted">Needed for your order confirmation and tracking.</p>
              </div>
              <div>
                <label htmlFor="co-address" className="text-sm font-semibold">Delivery address</label>
                <textarea id="co-address" required value={address} onChange={(e) => setAddress(e.target.value)} rows={2} className="mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm" />
              </div>
              <div>
                <label htmlFor="co-area" className="text-sm font-semibold">Delivery area</label>
                <select id="co-area" value={area} onChange={(e) => setArea(e.target.value as (typeof AREAS)[number])} className="mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm">
                  {AREAS.map((a) => (
                    <option key={a} value={a}>{a} — delivery {ghs(SHIPPING[a])}</option>
                  ))}
                </select>
              </div>
              <fieldset>
                <legend className="text-sm font-semibold">Payment method</legend>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {METHODS.map((m) => (
                    <label key={m.value} className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm ${method === m.value ? "border-accent bg-surface-warm font-semibold" : "border-border"}`}>
                      <input type="radio" name="paymentMethod" value={m.value} checked={method === m.value} onChange={() => setMethod(m.value)} className="accent-accent-deep" />
                      {m.label}
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="rounded-[16px] bg-surface-warm p-4 text-sm">
                <h3 className="font-display text-base font-bold">Order summary</h3>
                <dl className="mt-2 space-y-1">
                  <div className="flex justify-between"><dt>Cloths subtotal</dt><dd className="font-semibold">{ghs(subtotal)}</dd></div>
                  <div className="flex justify-between"><dt>Shipping ({area})</dt><dd className="font-semibold">{ghs(shipping)}</dd></div>
                  <div className="flex justify-between border-t border-border pt-1"><dt>Order total</dt><dd className="font-semibold">{ghs(total)}</dd></div>
                  <div className="flex justify-between"><dt>Deposit due now — 70%</dt><dd className="font-semibold text-accent-deep">{ghs(deposit)}</dd></div>
                  <div className="flex justify-between"><dt>Balance due before dispatch — 30% + shipping</dt><dd className="font-semibold">{ghs(balance)}</dd></div>
                </dl>
                <p className="mt-3 text-xs leading-relaxed text-muted">
                  Production starts only after this 70% deposit AND your written approval of the final design, colour and pattern.
                  Kwadat sends photos/videos of the finished cloth for verification; the balance plus shipping must be cleared before dispatch.
                </p>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed text-muted">
                  <li>Custom orders are final sale once weaving begins.</li>
                  <li>Ready-to-ship pieces: return/exchange within 7 days if unused.</li>
                  <li>Changes only within 48 hours of deposit.</li>
                  <li>Cancellation within 48 hours: refund minus a 35% fee. After 48 hours: non-refundable.</li>
                  <li>Rush orders (1–2 weeks faster): 25–35% fee where available.</li>
                </ul>
                <p className="mt-2 text-xs text-muted">Every price is indicative until the gallery confirms its official price list.</p>
              </div>

              <label className="flex items-start gap-2 text-sm">
                <input type="checkbox" checked={termsAccepted} onChange={(e) => setTermsAccepted(e.target.checked)} className="mt-0.5 accent-accent-deep" />
                <span>
                  I have read and agree to the{" "}
                  <Link href="/terms" target="_blank" className="font-semibold text-accent-deep underline">Terms &amp; Conditions</Link>.
                </span>
              </label>
              {error && <p role="alert" className="text-sm font-medium text-accent-deep">{error}</p>}
              <button type="submit" disabled={busy} className="w-full rounded-full bg-accent px-4 py-3 text-sm font-semibold text-accent-ink hover:opacity-90 disabled:opacity-50">
                {busy ? "Placing your order…" : `Pay deposit ${ghs(deposit)}`}
              </button>
            </>
          )}
        </form>
      )}

      {step === "paystack" && placed && (
        <div>
          <p className="rounded-xl border border-accent bg-surface-warm px-4 py-3 text-sm font-semibold">
            PAYSTACK — PLACEHOLDER. Live payment is not connected yet. The gallery will supply live merchant credentials.
          </p>
          <p className="mt-4 text-sm">
            Order <strong>{placed.order.ref}</strong> — deposit due{" "}
            <strong>{ghs(placed.order.depositDue)}</strong> (70% of {ghs(placed.order.total)}).
          </p>
          <p className="mt-1 text-sm text-muted">Demo: no real money moves. Simulating a successful payment verifies it on the server, the same way the live Paystack callback will.</p>
          {error && <p role="alert" className="mt-3 text-sm font-medium text-accent-deep">{error}</p>}
          <button type="button" onClick={simulatePayment} disabled={busy} className="mt-5 w-full rounded-full bg-green px-4 py-3 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50">
            {busy ? "Verifying…" : "Simulate successful payment (demo)"}
          </button>
          <button type="button" onClick={() => setStep("form")} className="mt-2 w-full rounded-full border border-border px-4 py-3 text-sm font-semibold hover:bg-surface-warm">
            Cancel
          </button>
        </div>
      )}

      {step === "failed" && (
        <div>
          <p className="text-sm">The simulated payment did not go through. Your order is saved as pending — no money moved.</p>
          {error && <p role="alert" className="mt-2 text-sm font-medium text-accent-deep">{error}</p>}
          <button type="button" onClick={() => setStep("paystack")} className="mt-5 w-full rounded-full bg-accent px-4 py-3 text-sm font-semibold text-accent-ink hover:opacity-90">
            Try again
          </button>
          <button type="button" onClick={handleClose} className="mt-2 w-full rounded-full border border-border px-4 py-3 text-sm font-semibold hover:bg-surface-warm">
            Close
          </button>
        </div>
      )}

      {step === "done" && placed && (
        <div>
          <p className="font-display text-lg font-bold">Order {placed.order.ref}</p>
          <p className="mt-2 text-sm leading-relaxed">
            We&apos;ve received your order — we will send your design mockup for written approval before weaving begins.
          </p>
          <ul className="mt-4 space-y-2 border-t border-border pt-4 text-sm">
            {placed.order.items.map((it, i) => (
              <li key={i} className="flex justify-between gap-3">
                <span>{it.quantity} × {it.name} <span className="text-muted">({it.colourway}, {it.pattern}, {it.length})</span></span>
                <span className="font-semibold">{ghs(it.lineTotal)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-1 border-t border-border pt-3 text-sm">
            <div className="flex justify-between"><dt>Order total</dt><dd className="font-semibold">{ghs(placed.order.total)}</dd></div>
            <div className="flex justify-between"><dt>Deposit paid</dt><dd className="font-semibold text-green">{ghs(placed.order.depositPaid || placed.order.depositDue)}</dd></div>
            <div className="flex justify-between"><dt>Balance due before dispatch</dt><dd className="font-semibold">{ghs(placed.order.balanceDue || balance)}</dd></div>
          </dl>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row">
            <a
              href={waLink(`Hello Kwadat Kente Gallery, I just placed order ${placed.order.ref} and paid the 70% deposit. Please send my design mockup for approval.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-green px-4 py-3 text-center text-sm font-semibold text-white"
            >
              Chat on WhatsApp
            </a>
            <Link href="/customer" className="rounded-full border border-border px-4 py-3 text-center text-sm font-semibold hover:bg-surface-warm">
              Track it
            </Link>
            <button type="button" onClick={handleClose} className="rounded-full bg-accent px-4 py-3 text-sm font-semibold text-accent-ink hover:opacity-90">
              Done
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
