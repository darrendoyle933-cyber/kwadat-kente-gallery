"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/client-api";
import { fmtDate, fmtDateTime, ghs } from "@/lib/format";
import type {
  AdditionalRequest,
  Booking,
  Customization,
  Customer,
  Entitlement,
  NotificationItem,
  Order,
  Payment,
} from "@/lib/types";
import CustomerMobileNav from "@/components/CustomerMobileNav";
import Logo from "@/components/Logo";
import { toast } from "@/components/Toast";
import StatusPill from "@/components/StatusPill";
import PatternPreview from "@/components/customizer/PatternPreview";

type MeResp = {
  customer: Customer & { address: string };
  entitlement: Entitlement | null;
  stats: { orders: number; activeOrders: number; consultations: number; customizations: number; unreadNotifications: number };
};

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "profile", label: "Profile" },
  { id: "orders", label: "My Orders" },
  { id: "consultations", label: "My Consultations" },
  { id: "customizations", label: "My Customizations" },
  { id: "designs", label: "My Submitted Designs" },
  { id: "requests", label: "Additional Requests" },
  { id: "payments", label: "Payment History" },
  { id: "notifications", label: "Notifications" },
] as const;

type TabId = (typeof TABS)[number]["id"];

const DEMO_LOGINS = [
  { email: "abena@demo.local", label: "Abena Mensah — access available" },
  { email: "kwame@demo.local", label: "Kwame Asante — entitlement used" },
  { email: "ama@demo.local", label: "Ama Serwaa — session in progress" },
  { email: "kofi@demo.local", label: "Kofi Mensah — access not activated" },
];

export default function DashboardPage() {
  const router = useRouter();
  const [tab, setTab] = useState<TabId>("overview");
  const [me, setMe] = useState<MeResp | null>(null);
  const [authState, setAuthState] = useState<"loading" | "signed-in" | "signed-out">("loading");
  const [error, setError] = useState("");

  const [orders, setOrders] = useState<Order[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [customizations, setCustomizations] = useState<Customization[]>([]);
  const [entitlements, setEntitlements] = useState<Entitlement[]>([]);
  const [designs, setDesigns] = useState<Customization[]>([]);
  const [requests, setRequests] = useState<AdditionalRequest[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [listsLoaded, setListsLoaded] = useState(false);

  // Profile form
  const [profile, setProfile] = useState({ name: "", phone: "", address: "" });
  const [profileMsg, setProfileMsg] = useState("");
  const [pw, setPw] = useState({ current: "", next: "" });
  const [pwMsg, setPwMsg] = useState("");

  // Additional request form
  const [reqText, setReqText] = useState("");
  const [reqDesignId, setReqDesignId] = useState("");
  const [reqMsg, setReqMsg] = useState("");

  const loadLists = useCallback(async () => {
    try {
      const [o, b, c, d, r, p, n] = await Promise.all([
        api<{ orders: Order[] }>("/api/me/orders"),
        api<{ bookings: Booking[] }>("/api/me/consultations"),
        api<{ customizations: Customization[]; entitlements: Entitlement[] }>("/api/me/customizations"),
        api<{ customizations: Customization[] }>("/api/me/designs"),
        api<{ requests: AdditionalRequest[] }>("/api/me/requests"),
        api<{ payments: Payment[] }>("/api/me/payments"),
        api<{ notifications: NotificationItem[] }>("/api/me/notifications"),
      ]);
      setOrders(o.orders);
      setBookings(b.bookings);
      setCustomizations(c.customizations);
      setEntitlements(c.entitlements);
      setDesigns(d.customizations);
      setRequests(r.requests);
      setPayments(p.payments);
      setNotifications(n.notifications);
      setListsLoaded(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load your records.");
    }
  }, []);

  useEffect(() => {
    api<MeResp>("/api/me")
      .then((m) => {
        setMe(m);
        setProfile({ name: m.customer.name, phone: m.customer.phone, address: m.customer.address ?? "" });
        setAuthState("signed-in");
        loadLists();
      })
      .catch(() => setAuthState("signed-out"));
  }, [loadLists]);

  async function signOut() {
    await api("/api/auth/logout", { method: "POST" }).catch(() => undefined);
    toast("Signed out");
    router.push("/auth/login");
    router.refresh();
  }

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setProfileMsg("");
    try {
      const d = await api<{ customer: MeResp["customer"] }>("/api/me", {
        method: "PATCH",
        body: JSON.stringify(profile),
      });
      setMe((prev) => (prev ? { ...prev, customer: d.customer } : prev));
      setProfileMsg("Profile updated.");
      toast("Profile updated");
    } catch (err) {
      setProfileMsg(err instanceof Error ? err.message : "Could not update your profile.");
    }
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwMsg("");
    try {
      await api("/api/me/password", { method: "POST", body: JSON.stringify(pw) });
      setPw({ current: "", next: "" });
      setPwMsg("Password changed.");
      toast("Password changed");
    } catch (err) {
      setPwMsg(err instanceof Error ? err.message : "Could not change your password.");
    }
  }

  async function markRead(id: string) {
    await api(`/api/me/notifications/${id}/read`, { method: "POST" }).catch(() => undefined);
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }

  async function submitRequest(e: React.FormEvent) {
    e.preventDefault();
    setReqMsg("");
    try {
      await api("/api/additional-requests", {
        method: "POST",
        body: JSON.stringify({ customizationId: reqDesignId || null, description: reqText.trim() }),
      });
      setReqText("");
      setReqDesignId("");
      setReqMsg("Request sent — the gallery will review it.");
      toast("Additional customization requested");
      loadLists();
    } catch (err) {
      setReqMsg(err instanceof Error ? err.message : "Could not send the request.");
    }
  }

  async function payRequest(r: AdditionalRequest) {
    try {
      const d = await api<{ payment: { id: string; ref: string } | null }>(
        `/api/additional-requests/${r.id}/pay`,
        { method: "POST", body: JSON.stringify({ method: "momo-mtn" }) },
      );
      if (d.payment) {
        await api("/api/payments/simulate", {
          method: "POST",
          body: JSON.stringify({ paymentId: d.payment.id, outcome: "success" }),
        });
      }
      toast("Payment verified (demo) — the gallery will grant your new customization");
      loadLists();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Payment failed.");
    }
  }

  if (authState === "loading") {
    return (
      <main className="min-h-screen bg-bg px-4 py-10 text-ink">
        <p className="text-muted">Loading your dashboard…</p>
      </main>
    );
  }

  if (authState === "signed-out" || !me) {
    return (
      <main className="min-h-screen bg-bg text-ink">
        <div className="mx-auto max-w-lg px-4 py-12 text-center">
          <Logo width={120} className="mx-auto" />
          <h1 className="mt-6 font-display text-3xl font-bold">Sign in to your dashboard</h1>
          <p className="mt-2 text-muted">
            Your orders, consultations, customizations and payments live here. Sign in with your
            customer account to see them.
          </p>
          <Link href="/auth/login" className="mt-6 inline-block rounded-full bg-accent px-6 py-3 font-semibold text-accent-ink">
            Sign in
          </Link>
          <p className="mt-2 text-sm text-muted">
            New here? <Link href="/auth/register" className="underline">Create an account</Link>
          </p>
          <section className="mt-8 rounded-2xl border border-border bg-surface p-5 text-left" aria-label="Demo logins">
            <h2 className="font-display text-lg font-bold">Demo logins</h2>
            <p className="mt-1 text-xs text-muted">Password for all demo accounts: <code className="font-mono">kwadat-demo-2026</code></p>
            <ul className="mt-3 space-y-1.5 text-sm">
              {DEMO_LOGINS.map((d) => (
                <li key={d.email} className="flex justify-between gap-2">
                  <span className="font-mono">{d.email}</span>
                  <span className="text-muted">{d.label}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </main>
    );
  }

  const entitlement = me.entitlement;
  const latestRequest = requests[0] ?? null;
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <main className="min-h-screen bg-bg text-ink">
      {/* Slim app topbar — logo, user, sign out. No public header/footer/banner. */}
      <div className="sticky top-0 z-30 border-b border-border bg-surface/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2.5">
          <Link href="/" className="flex min-w-0 items-center gap-2.5">
            <Logo width={40} />
            <span className="truncate font-display text-base font-bold">Kwadat Kente Gallery</span>
          </Link>
          <span className="ml-auto hidden text-sm text-muted md:inline">{me.customer.email}</span>
          <span className="flex items-center gap-2 text-sm font-semibold">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent/20 text-xs font-bold text-gold-deep">
              {me.customer.name.charAt(0)}
            </span>
            <span className="hidden sm:inline">{me.customer.name}</span>
          </span>
          <button type="button" onClick={signOut} className="shrink-0 rounded-lg border border-border px-3 py-1.5 text-sm font-semibold transition hover:bg-surface-warm">
            Sign out
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 pb-24 pt-8 md:pb-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="eyebrow">My dashboard</p>
            <h1 className="mt-1 font-display text-4xl font-bold">Welcome, {me.customer.name}</h1>
            <p className="mt-1 text-sm text-muted">{me.customer.email} · {me.customer.phone}</p>
          </div>
        </div>

        {/* Status strip — always visible */}
        <section className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-surface px-4 py-3 text-sm" aria-label="Customization status">
          <span className="font-semibold">Customization:</span>
          {entitlement ? (
            <>
              <StatusPill status={entitlement.status} />
              <span className="text-muted">{entitlement.id} · {entitlement.pathway}</span>
              {entitlement.status === "not-activated" && (
                <span className="font-semibold text-accent-deep">Payment required — open a design in the studio to pay the access fee.</span>
              )}
            </>
          ) : (
            <span className="text-muted">No customization access yet.</span>
          )}
          {latestRequest && (
            <>
              <span className="text-muted">|</span>
              <span>Additional request:</span>
              <StatusPill status={latestRequest.status} />
            </>
          )}
          {unread > 0 && <span className="ml-auto text-muted">{unread} unread notification{unread === 1 ? "" : "s"}</span>}
        </section>

        {error && (
          <p className="mt-4 rounded-xl border border-accent-deep/30 bg-accent-deep/5 px-4 py-3 text-sm text-accent-deep" role="alert">{error}</p>
        )}

        {/* Tabs */}
        <div className="mt-6 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Dashboard sections">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold ${
                tab === t.id ? "border-ink bg-ink text-bg" : "border-border bg-surface hover:bg-surface-warm"
              }`}
            >
              {t.label}
              {t.id === "notifications" && unread > 0 && (
                <span className="ml-2 rounded-full bg-accent px-2 py-0.5 text-xs text-accent-ink">{unread}</span>
              )}
            </button>
          ))}
        </div>

        <div className="mt-6">
          {tab === "overview" && (
            <section>
              <h2 className="font-display text-2xl font-bold">Account overview</h2>
              <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                {[
                  { label: "Orders", value: me.stats.orders },
                  { label: "Active orders", value: me.stats.activeOrders },
                  { label: "Consultations", value: me.stats.consultations },
                  { label: "Customizations", value: me.stats.customizations },
                  { label: "Unread notifications", value: me.stats.unreadNotifications },
                ].map((s) => (
                  <div key={s.label} className="rounded-2xl border border-border bg-surface p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">{s.label}</p>
                    <p className="mt-1 font-display text-3xl font-bold tabular-nums">{s.value}</p>
                  </div>
                ))}
              </div>
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-border bg-surface p-5">
                  <h3 className="font-display text-lg font-bold">Your customization</h3>
                  {entitlement ? (
                    <div className="mt-2 text-sm">
                      <p><StatusPill status={entitlement.status} /> <span className="text-muted">{entitlement.id}</span></p>
                      <p className="mt-2 text-muted">
                        {entitlement.status === "available" && "Your access is ready — open a design in the studio."}
                        {entitlement.status === "in-progress" && "You have a customization session open — pick up where you left off."}
                        {entitlement.status === "used" && "Your customization has been used. You can request an additional one below."}
                        {entitlement.status === "not-activated" && "Complete the access payment in the studio to activate your customization."}
                        {entitlement.status === "submitted" && "Your design was submitted and is with the gallery."}
                        {(entitlement.status === "revoked" || entitlement.status === "expired") &&
                          "Your access is no longer active — contact the gallery if you think this is a mistake."}
                      </p>
                      <Link href="/customize" className="mt-3 inline-block rounded-full bg-accent px-4 py-2 text-sm font-semibold text-accent-ink">
                        Browse designs →
                      </Link>
                    </div>
                  ) : (
                    <p className="mt-2 text-sm text-muted">No customization access on this account yet.</p>
                  )}
                </div>
                <div className="rounded-2xl border border-border bg-surface p-5">
                  <h3 className="font-display text-lg font-bold">Quick actions</h3>
                  <ul className="mt-2 space-y-2 text-sm">
                    <li><Link href="/customize" className="underline">Start a custom kente</Link></li>
                    <li><Link href="/book" className="underline">Book a consultation</Link></li>
                    <li><Link href="/customer" className="underline">Track a guest order</Link></li>
                    <li><a href="https://wa.me/233594064096" className="underline">Chat on WhatsApp (+233 594064096)</a></li>
                    <li><a href="mailto:kwadat.kente@gmail.com" className="underline">kwadat.kente@gmail.com</a></li>
                  </ul>
                </div>
              </div>
              <div className="mt-6 rounded-2xl border border-border bg-surface p-5">
                <h3 className="font-display text-lg font-bold">Quick links</h3>
                <div className="mt-3 grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">Your dashboard</p>
                    <ul className="mt-2 flex flex-wrap gap-2">
                      {TABS.map((t) => (
                        <li key={t.id}>
                          <button type="button" onClick={() => setTab(t.id)} className="rounded-full border border-border bg-bg px-3 py-1.5 text-[13px] font-medium hover:bg-surface-warm">
                            {t.label}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">Visit the gallery</p>
                    <ul className="mt-2 space-y-2 text-sm">
                      <li><Link href="/" className="underline">Home</Link></li>
                      <li><Link href="/shop" className="underline">Shop the collections</Link></li>
                      <li><Link href="/customize" className="underline">Customize studio</Link></li>
                      <li><Link href="/book" className="underline">Book a consultation</Link></li>
                      <li><Link href="/customer" className="underline">Track a guest order</Link></li>
                      <li><Link href="/contact" className="underline">Contact the gallery</Link></li>
                    </ul>
                  </div>
                </div>
              </div>
              {listsLoaded && orders.length > 0 && (
                <div className="mt-6 rounded-2xl border border-border bg-surface p-5">
                  <h3 className="font-display text-lg font-bold">Latest order</h3>
                  <p className="mt-2 text-sm">
                    <span className="font-semibold">{orders[0].ref}</span> · <StatusPill status={orders[0].status} /> ·{" "}
                    {orders[0].productionStage} · {ghs(orders[0].total)}
                  </p>
                </div>
              )}
            </section>
          )}

          {tab === "profile" && (
            <section>
              <h2 className="font-display text-2xl font-bold">My profile</h2>
              <form onSubmit={saveProfile} className="mt-4 max-w-lg rounded-2xl border border-border bg-surface p-5">
                <label className="block text-sm font-semibold">
                  Full name
                  <input type="text" required value={profile.name} onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))} className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2.5 font-normal" />
                </label>
                <p className="mt-4 text-sm"><span className="font-semibold">Email:</span> {me.customer.email} <span className="text-muted">(email cannot be changed here)</span></p>
                <label className="mt-4 block text-sm font-semibold">
                  Phone
                  <input type="tel" required value={profile.phone} onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))} className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2.5 font-normal" />
                </label>
                <label className="mt-4 block text-sm font-semibold">
                  Address
                  <textarea value={profile.address} onChange={(e) => setProfile((p) => ({ ...p, address: e.target.value }))} rows={2} className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2.5 font-normal" />
                </label>
                <button type="submit" className="mt-5 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink">Save profile</button>
                {profileMsg && <p className="mt-3 text-sm text-muted" role="status">{profileMsg}</p>}
              </form>

              <form onSubmit={changePassword} className="mt-6 max-w-lg rounded-2xl border border-border bg-surface p-5">
                <h3 className="font-display text-lg font-bold">Change password</h3>
                <label className="mt-3 block text-sm font-semibold">
                  Current password
                  <input type="password" required value={pw.current} onChange={(e) => setPw((p) => ({ ...p, current: e.target.value }))} className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2.5 font-normal" autoComplete="current-password" />
                </label>
                <label className="mt-4 block text-sm font-semibold">
                  New password
                  <input type="password" required minLength={8} value={pw.next} onChange={(e) => setPw((p) => ({ ...p, next: e.target.value }))} className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2.5 font-normal" autoComplete="new-password" />
                </label>
                <button type="submit" className="mt-5 rounded-full border border-border px-5 py-2.5 text-sm font-semibold hover:bg-surface-warm">Change password</button>
                {pwMsg && <p className="mt-3 text-sm text-muted" role="status">{pwMsg}</p>}
              </form>
            </section>
          )}

          {tab === "orders" && (
            <section>
              <h2 className="font-display text-2xl font-bold">My orders</h2>
              {!listsLoaded ? (
                <p className="mt-4 text-muted">Loading…</p>
              ) : orders.length === 0 ? (
                <p className="mt-4 rounded-xl border border-border bg-surface px-4 py-6 text-muted">No orders yet.</p>
              ) : (
                <ul className="mt-4 space-y-4">
                  {orders.map((o) => (
                    <li key={o.id} className="rounded-2xl border border-border bg-surface p-5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-lg font-bold">{o.ref}</span>
                        <StatusPill status={o.status} />
                        <StatusPill status={o.productionStage} />
                        <span className="ml-auto text-sm text-muted">{fmtDate(o.createdAt)}</span>
                      </div>
                      <ul className="mt-3 space-y-1 text-sm">
                        {o.items.map((it, i) => (
                          <li key={i}>{it.quantity} × {it.name} — {it.colourway}, {it.pattern}, {it.length} · {ghs(it.lineTotal)}</li>
                        ))}
                      </ul>
                      <p className="mt-3 text-sm">
                        Total {ghs(o.total)} · Deposit paid {ghs(o.depositPaid)} · Balance due {ghs(o.balanceDue)} · Deliver to {o.deliveryAddress} ({o.deliveryArea})
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {tab === "consultations" && (
            <section>
              <h2 className="font-display text-2xl font-bold">My consultations</h2>
              <Link href="/book" className="mt-3 inline-block rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink">Book a consultation →</Link>
              {!listsLoaded ? (
                <p className="mt-4 text-muted">Loading…</p>
              ) : bookings.length === 0 ? (
                <p className="mt-4 rounded-xl border border-border bg-surface px-4 py-6 text-muted">No consultations booked yet.</p>
              ) : (
                <ul className="mt-4 space-y-4">
                  {bookings.map((b) => (
                    <li key={b.id} className="rounded-2xl border border-border bg-surface p-5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-lg font-bold">{b.ref}</span>
                        <StatusPill status={b.status} />
                        <span className="ml-auto text-sm text-muted">{fmtDate(b.date)} at {b.time}</span>
                      </div>
                      <p className="mt-2 text-sm text-muted">{b.requirements}</p>
                      {b.designId && <p className="mt-1 text-sm">Design: {b.designId}</p>}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {tab === "customizations" && (
            <section>
              <h2 className="font-display text-2xl font-bold">My customizations</h2>
              <div className="mt-4 rounded-2xl border border-border bg-surface p-5">
                <h3 className="font-semibold">Entitlements</h3>
                {entitlements.length === 0 ? (
                  <p className="mt-2 text-sm text-muted">No entitlement records.</p>
                ) : (
                  <ul className="mt-2 space-y-3">
                    {entitlements.map((e) => (
                      <li key={e.id} className="text-sm">
                        <StatusPill status={e.status} /> <span className="font-semibold">{e.id}</span>{" "}
                        <span className="text-muted">· {e.pathway} · updated {fmtDateTime(e.updatedAt)}</span>
                        {e.history.length > 0 && (
                          <ul className="mt-1 space-y-1 pl-4 text-xs text-muted">
                            {e.history.slice(-4).map((h, i) => (
                              <li key={i}>{fmtDateTime(h.at)} — {h.from ?? "—"} → {h.to} · {h.note}</li>
                            ))}
                          </ul>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              {!listsLoaded ? (
                <p className="mt-4 text-muted">Loading…</p>
              ) : customizations.length === 0 ? (
                <p className="mt-4 rounded-xl border border-border bg-surface px-4 py-6 text-muted">No customization sessions yet. <Link href="/customize" className="underline">Browse designs</Link>.</p>
              ) : (
                <ul className="mt-4 space-y-4">
                  {customizations.map((c) => (
                    <li key={c.id} className="rounded-2xl border border-border bg-surface p-5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-lg font-bold">{c.ref} — {c.patternName}</span>
                        <StatusPill status={c.status} />
                        <span className="ml-auto text-sm text-muted">{fmtDateTime(c.updatedAt)}</span>
                      </div>
                      <div className="mt-3 flex flex-wrap items-center gap-4">
                        <div className="w-28 shrink-0">
                          <PatternPreview colours={c.colours} patternId={c.patternId} label={`Preview of ${c.patternName}`} />
                        </div>
                        <div className="text-sm">
                          {Object.entries(c.colours).map(([k, v]) => (
                            <p key={k}><span className="font-semibold">{k}:</span> <span className="font-mono">{v}</span></p>
                          ))}
                          {c.adminNote && <p className="mt-2 text-muted">Gallery note: {c.adminNote}</p>}
                          {c.status !== "submitted" && (
                            <Link href={`/customize/${c.patternId}`} className="mt-2 inline-block rounded-full border border-border px-4 py-2 text-sm font-semibold hover:bg-surface-warm">
                              Continue in the studio →
                            </Link>
                          )}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {tab === "designs" && (
            <section>
              <h2 className="font-display text-2xl font-bold">My submitted designs</h2>
              {!listsLoaded ? (
                <p className="mt-4 text-muted">Loading…</p>
              ) : designs.length === 0 ? (
                <p className="mt-4 rounded-xl border border-border bg-surface px-4 py-6 text-muted">No submitted designs yet.</p>
              ) : (
                <ul className="mt-4 grid gap-4 sm:grid-cols-2">
                  {designs.map((c) => (
                    <li key={c.id} className="rounded-2xl border border-border bg-surface p-5">
                      <div className="flex items-center gap-2">
                        <span className="font-display text-lg font-bold">{c.ref} — {c.patternName}</span>
                        <StatusPill status={c.status} />
                      </div>
                      <div className="mt-3">
                        <PatternPreview colours={c.colours} patternId={c.patternId} watermark label={`Submitted ${c.patternName} design`} />
                      </div>
                      <p className="mt-2 text-sm text-muted">Submitted {fmtDateTime(c.updatedAt)}</p>
                      {c.adminNote && <p className="mt-1 text-sm">Gallery note: {c.adminNote}</p>}
                      <div className="mt-2 text-sm">
                        {Object.entries(c.colours).map(([k, v]) => (
                          <p key={k}><span className="font-semibold">{k}:</span> <span className="font-mono">{v}</span></p>
                        ))}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {tab === "requests" && (
            <section>
              <h2 className="font-display text-2xl font-bold">Additional requests</h2>
              {entitlement?.status === "used" && (
                <form onSubmit={submitRequest} className="mt-4 max-w-xl rounded-2xl border border-border bg-surface p-5">
                  <h3 className="font-display text-lg font-bold">Request an additional customization</h3>
                  <p className="mt-1 text-sm text-muted">Your customization has been used. Describe the next design you would like and the gallery will review it.</p>
                  <label className="mt-3 block text-sm font-semibold">
                    Based on a previous design <span className="font-normal text-muted">(optional)</span>
                    <select value={reqDesignId} onChange={(e) => setReqDesignId(e.target.value)} className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2 font-normal">
                      <option value="">New design</option>
                      {designs.map((d) => (
                        <option key={d.id} value={d.id}>{d.ref} — {d.patternName}</option>
                      ))}
                    </select>
                  </label>
                  <label className="mt-3 block text-sm font-semibold">
                    What would you like?
                    <textarea required minLength={10} value={reqText} onChange={(e) => setReqText(e.target.value)} rows={3} className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2 font-normal" placeholder="Describe the change or the new cloth…" />
                  </label>
                  <button type="submit" className="mt-4 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink">Send request</button>
                  {reqMsg && <p className="mt-3 text-sm text-muted" role="status">{reqMsg}</p>}
                </form>
              )}
              {!listsLoaded ? (
                <p className="mt-4 text-muted">Loading…</p>
              ) : requests.length === 0 ? (
                <p className="mt-4 rounded-xl border border-border bg-surface px-4 py-6 text-muted">No additional requests yet.</p>
              ) : (
                <ul className="mt-4 space-y-4">
                  {requests.map((r) => (
                    <li key={r.id} className="rounded-2xl border border-border bg-surface p-5">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusPill status={r.status} />
                        <span className="text-sm text-muted">{fmtDateTime(r.createdAt)}</span>
                        {r.newEntitlementId && <span className="text-sm text-muted">New entitlement: {r.newEntitlementId}</span>}
                      </div>
                      <p className="mt-2 text-sm">{r.description}</p>
                      {r.adminComment && <p className="mt-2 text-sm text-muted">Gallery: {r.adminComment}</p>}
                      {r.paymentRequired && (
                        <p className="mt-2 text-sm font-semibold">Payment required: {ghs(r.paymentAmount)}</p>
                      )}
                      {r.status === "awaiting-payment" && (
                        <button type="button" onClick={() => payRequest(r)} className="mt-3 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink">
                          Pay {ghs(r.paymentAmount)} (demo)
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {tab === "payments" && (
            <section>
              <h2 className="font-display text-2xl font-bold">Payment history</h2>
              <p className="mt-1 text-sm text-muted">Demo — payments are simulated and clearly labelled. No real money moves.</p>
              {!listsLoaded ? (
                <p className="mt-4 text-muted">Loading…</p>
              ) : payments.length === 0 ? (
                <p className="mt-4 rounded-xl border border-border bg-surface px-4 py-6 text-muted">No payments yet.</p>
              ) : (
                <div className="mt-4 overflow-x-auto rounded-2xl border border-border bg-surface">
                  <table className="w-full min-w-[560px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-border text-muted">
                        <th className="px-4 py-3 font-semibold">Reference</th>
                        <th className="px-4 py-3 font-semibold">Purpose</th>
                        <th className="px-4 py-3 font-semibold">Amount</th>
                        <th className="px-4 py-3 font-semibold">Method</th>
                        <th className="px-4 py-3 font-semibold">Status</th>
                        <th className="px-4 py-3 font-semibold">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {payments.map((p) => (
                        <tr key={p.id} className="border-b border-border last:border-0">
                          <td className="px-4 py-3 font-mono">{p.ref}</td>
                          <td className="px-4 py-3">{p.purpose}</td>
                          <td className="px-4 py-3">{ghs(p.amount)}</td>
                          <td className="px-4 py-3">{p.method}</td>
                          <td className="px-4 py-3">
                            <StatusPill status={p.status} />
                            {p.verified && <span className="ml-2 text-xs text-green">verified</span>}
                          </td>
                          <td className="px-4 py-3 text-muted">{fmtDateTime(p.createdAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {tab === "notifications" && (
            <section>
              <h2 className="font-display text-2xl font-bold">Notifications</h2>
              {!listsLoaded ? (
                <p className="mt-4 text-muted">Loading…</p>
              ) : notifications.length === 0 ? (
                <p className="mt-4 rounded-xl border border-border bg-surface px-4 py-6 text-muted">No notifications yet.</p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {notifications.map((n) => (
                    <li key={n.id} className={`flex items-start justify-between gap-3 rounded-2xl border p-4 ${n.read ? "border-border bg-surface" : "border-accent/50 bg-surface-warm"}`}>
                      <div>
                        <p className="font-semibold">{n.title}</p>
                        <p className="mt-1 text-sm text-muted">{n.body}</p>
                        <p className="mt-1 text-xs text-muted">{fmtDateTime(n.createdAt)}</p>
                      </div>
                      {!n.read && (
                        <button type="button" onClick={() => markRead(n.id)} className="shrink-0 rounded-full border border-border px-3 py-1.5 text-xs font-semibold hover:bg-surface-warm">
                          Mark read
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
        </div>

        <p className="mt-10 text-xs text-muted">
          Demo — prices, payments and data are placeholders. Contact the gallery:{" "}
          <a className="underline" href="mailto:kwadat.kente@gmail.com">kwadat.kente@gmail.com</a> ·
          WhatsApp +233 594064096.
        </p>
      </div>
      <CustomerMobileNav tab={tab} onSelect={setTab} unread={unread} />
    </main>
  );
}
