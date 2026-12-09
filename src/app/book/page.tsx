"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/client-api";
import { addDays, fmtDate, toYMD } from "@/lib/format";
import type { AvailabilitySlot, Booking, Pattern } from "@/lib/types";
import DemoBanner from "@/components/DemoBanner";
import Logo from "@/components/Logo";
import { toast } from "@/components/Toast";
import StatusPill from "@/components/StatusPill";

export default function BookPage() {
  const today = useMemo(() => new Date(), []);
  const minDate = toYMD(today);
  const maxDate = toYMD(addDays(today, 30));

  const [date, setDate] = useState(toYMD(addDays(today, 1)));
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsError, setSlotsError] = useState("");
  const [time, setTime] = useState<string>("");

  const [patterns, setPatterns] = useState<Pattern[]>([]);
  const [designId, setDesignId] = useState("");
  const [form, setForm] = useState({ name: "", email: "", phone: "", requirements: "" });
  const [signedIn, setSignedIn] = useState(false);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [booking, setBooking] = useState<Booking | null>(null);

  // Booking status lookup
  const [lookupRef, setLookupRef] = useState("");
  const [lookup, setLookup] = useState<Booking | null>(null);
  const [lookupMsg, setLookupMsg] = useState("");

  useEffect(() => {
    api<{ patterns: Pattern[] }>("/api/patterns")
      .then((d) => setPatterns(d.patterns.filter((p) => p.active)))
      .catch(() => undefined);
    api<{ customer: { name: string; email: string; phone: string } }>("/api/me")
      .then((m) => {
        setSignedIn(true);
        setForm((prev) => ({
          ...prev,
          name: m.customer.name,
          email: m.customer.email,
          phone: m.customer.phone,
        }));
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!date) return;
    setSlotsLoading(true);
    setSlotsError("");
    setTime("");
    api<{ slots: AvailabilitySlot[] }>("/api/bookings/availability", {
      method: "POST",
      body: JSON.stringify({ date }),
    })
      .then((d) => setSlots(d.slots))
      .catch((e: Error) => setSlotsError(e.message))
      .finally(() => setSlotsLoading(false));
  }, [date]);

  function set<K extends keyof typeof form>(key: K, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!time) {
      setError("Choose a time slot first.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const d = await api<{ booking: Booking }>("/api/bookings", {
        method: "POST",
        body: JSON.stringify({
          date,
          time,
          requirements: form.requirements,
          designId: designId || null,
          customerName: form.name,
          customerEmail: form.email,
          customerPhone: form.phone,
        }),
      });
      setBooking(d.booking);
      toast(`Consultation booked — ${d.booking.ref}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Booking failed.");
    } finally {
      setBusy(false);
    }
  }

  async function checkBooking(e: React.FormEvent) {
    e.preventDefault();
    setLookup(null);
    setLookupMsg("");
    try {
      const d = await api<{ booking: Booking }>(`/api/bookings/${lookupRef.trim().toUpperCase()}`);
      setLookup(d.booking);
    } catch {
      setLookupMsg("We can't find that booking — check the reference and try again.");
    }
  }

  if (booking) {
    return (
      <main className="min-h-screen bg-bg text-ink">
        <DemoBanner />
        <div className="mx-auto max-w-lg px-4 py-12">
          <div className="rounded-2xl border border-green/30 bg-surface p-6 text-center">
            <p className="eyebrow">Consultation booked</p>
            <h1 className="mt-2 font-display text-3xl font-bold">You’re booked in</h1>
            <p className="mt-3 font-display text-2xl font-bold">{booking.ref}</p>
            <div className="mt-3 flex justify-center"><StatusPill status={booking.status} label="Pending Confirmation" /></div>
            <p className="mt-4 text-sm text-muted">
              {fmtDate(booking.date)} at {booking.time} · {booking.customerName}
            </p>
            <p className="mt-2 text-sm text-muted">{booking.requirements}</p>
            <p className="mt-4 text-sm">
              The gallery will confirm your consultation. No payment is due at booking.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <Link href="/dashboard" className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink">View my consultations</Link>
              <button
                type="button"
                onClick={() => {
                  setBooking(null);
                  setForm((prev) => ({ ...prev, requirements: "" }));
                }}
                className="rounded-full border border-border px-5 py-2.5 text-sm font-semibold hover:bg-surface-warm"
              >
                Book another
              </button>
            </div>
            <p className="mt-6 text-xs text-muted">
              Keep your reference <span className="font-mono font-semibold text-ink">{booking.ref}</span> — you can
              check its status below or from your dashboard.
            </p>
          </div>
        </div>
      </main>
    );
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
            <Link href="/customer">Track an order</Link>
            <Link href="/dashboard">My dashboard</Link>
            <Link href="/auth/login" className="rounded-full bg-accent px-4 py-2 font-semibold text-accent-ink">Sign in</Link>
          </nav>
        </div>
        <div className="kente-strip kente-strip-top" aria-hidden="true" />
      </header>

      <div className="mx-auto max-w-2xl px-4 py-8">
        <p className="eyebrow">Consultation</p>
        <h1 className="mt-2 font-display text-4xl font-bold">Book a consultation</h1>
        <p className="mt-3 text-muted">
          Talk through your cloth with the gallery — occasion, colours, pattern and timeline. No payment
          is due at booking. {signedIn ? "Your contact details are filled in from your account." : "You can book as a guest, or sign in first and your details will be filled in."}
        </p>

        <form onSubmit={submit} className="mt-8 rounded-2xl border border-border bg-surface p-6">
          {error && (
            <p className="mb-4 rounded-xl border border-accent-deep/30 bg-accent-deep/5 px-4 py-3 text-sm text-accent-deep" role="alert">{error}</p>
          )}

          <label className="block text-sm font-semibold">
            Choose a date (next 30 days)
            <input
              type="date"
              required
              min={minDate}
              max={maxDate}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2.5 font-normal"
            />
          </label>

          <fieldset className="mt-5">
            <legend className="text-sm font-semibold">Choose a time</legend>
            {slotsLoading ? (
              <p className="mt-2 text-sm text-muted">Loading times…</p>
            ) : slotsError ? (
              <p className="mt-2 text-sm text-accent-deep" role="alert">{slotsError}</p>
            ) : (
              <div className="mt-2 flex flex-wrap gap-2">
                {slots.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    disabled={!s.available}
                    onClick={() => setTime(s.time)}
                    aria-pressed={time === s.time}
                    className={`rounded-full border px-4 py-2 text-sm font-semibold ${
                      !s.available
                        ? "cursor-not-allowed border-border bg-muted/10 text-muted line-through"
                        : time === s.time
                          ? "border-ink bg-ink text-bg"
                          : "border-border bg-bg hover:bg-surface-warm"
                    }`}
                  >
                    {s.time}{!s.available ? " — taken" : ""}
                  </button>
                ))}
              </div>
            )}
            {time && (
              <p className="mt-2 text-sm" role="status">
                Selected: <strong>{fmtDate(date)} at {time}</strong>
              </p>
            )}
          </fieldset>

          <label className="mt-5 block text-sm font-semibold">
            Fabric design <span className="font-normal text-muted">(optional)</span>
            <select value={designId} onChange={(e) => setDesignId(e.target.value)} className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2.5 font-normal">
              <option value="">No design chosen yet</option>
              {patterns.map((p) => (
                <option key={p.id} value={p.id}>{p.name} — {p.category}</option>
              ))}
            </select>
          </label>

          <label className="mt-4 block text-sm font-semibold">
            Your name
            <input type="text" required value={form.name} onChange={(e) => set("name", e.target.value)} className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2.5 font-normal" placeholder="Abena Mensah" autoComplete="name" />
          </label>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-semibold">
              Email
              <input type="email" required value={form.email} onChange={(e) => set("email", e.target.value)} className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2.5 font-normal" placeholder="you@example.com" autoComplete="email" />
            </label>
            <label className="block text-sm font-semibold">
              Phone / WhatsApp
              <input type="tel" required value={form.phone} onChange={(e) => set("phone", e.target.value)} className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2.5 font-normal" placeholder="+233 24 000 0000" autoComplete="tel" />
            </label>
          </div>
          <label className="mt-4 block text-sm font-semibold">
            What would you like to discuss?
            <textarea required value={form.requirements} onChange={(e) => set("requirements", e.target.value)} rows={4} className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2.5 font-normal" placeholder="e.g. Engagement kente — gold dominant, Diamond motif, for a January wedding." />
          </label>

          <button type="submit" disabled={busy || !time} className="mt-6 w-full rounded-full bg-accent px-5 py-3 font-semibold text-accent-ink disabled:opacity-50">
            {busy ? "Booking…" : "Book consultation"}
          </button>
          <p className="mt-3 text-center text-xs text-muted">No payment at booking. Demo — prices, payments and data are placeholders.</p>
        </form>

        <section className="mt-8 rounded-2xl border border-border bg-surface p-6" aria-label="Check a booking">
          <h2 className="font-display text-xl font-bold">Check a booking’s status</h2>
          <form onSubmit={checkBooking} className="mt-3 flex gap-2">
            <input
              type="text"
              value={lookupRef}
              onChange={(e) => setLookupRef(e.target.value)}
              placeholder="BK-2026-000001"
              className="min-w-0 flex-1 rounded-lg border border-border bg-bg px-3 py-2.5 font-mono text-sm uppercase"
              aria-label="Booking reference"
            />
            <button type="submit" className="shrink-0 rounded-full border border-border px-4 py-2.5 text-sm font-semibold hover:bg-surface-warm">Check</button>
          </form>
          {lookupMsg && <p className="mt-3 text-sm text-accent-deep" role="alert">{lookupMsg}</p>}
          {lookup && (
            <p className="mt-3 text-sm" role="status">
              <span className="font-semibold">{lookup.ref}</span> · <StatusPill status={lookup.status} /> ·{" "}
              {fmtDate(lookup.date)} at {lookup.time} · {lookup.customerName}
            </p>
          )}
        </section>

        <p className="mt-8 text-xs text-muted">
          Questions? Email <a className="underline" href="mailto:kwadat.kente@gmail.com">kwadat.kente@gmail.com</a> or
          WhatsApp +233 594064096. Studio: 54 Cactus Street, Teshie Nungua Estates, Accra.
        </p>
      </div>
    </main>
  );
}
