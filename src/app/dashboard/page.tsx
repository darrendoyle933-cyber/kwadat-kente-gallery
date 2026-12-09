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
import { SidebarDropdown, SidebarGroup } from "@/components/SidebarNav";
import { CIcon } from "@/components/CustomerMobileNav";
import { greetingFor, longDate } from "@/lib/greeting";
import { cardCls, Badge } from "@/components/admin/StatCard";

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
  const firstName = me.customer.name.split(" ")[0] ?? me.customer.name;

  // Short next-up list for the overview table, computed only from this
  // customer's real records — never invented.
  const openDrafts = customizations.filter((c) => c.status !== "submitted");
  const upcomingBooking = bookings
    .filter((b) => (b.status === "confirmed" || b.status === "pending-confirmation") && new Date(`${b.date}T${b.time}`) >= new Date())
    .sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`))[0] ?? null;
  const nextUp: { label: string; detail: string; status: string; tone: string; tab?: TabId; href?: string }[] = [];
  for (const d of openDrafts.slice(0, 2)) {
    nextUp.push({ label: `Continue draft CU-…${d.ref.slice(-4)}`, detail: `${d.patternName} — colours saved`, status: "Draft", tone: "gold", href: `/customize/${d.patternId}` });
  }
  if (upcomingBooking && nextUp.length < 3) {
    // Short status label: the full "pending-confirmation" text is 156px
    // wide and would overflow this compact table's 76px status column.
    // The full status still shows on the Consultations tab itself.
    const bookingStatus = upcomingBooking.status === "confirmed" ? "Confirmed" : "Pending";
    nextUp.push({ label: `Consultation BK-…${upcomingBooking.ref.slice(-4)}`, detail: `${fmtDate(upcomingBooking.date)} at ${upcomingBooking.time}`, status: bookingStatus, tone: upcomingBooking.status === "confirmed" ? "green" : "gold", tab: "consultations" });
  }
  if (unread > 0 && nextUp.length < 3) {
    nextUp.push({ label: `${unread} unread notification${unread === 1 ? "" : "s"}`, detail: notifications.find((n) => !n.read)?.title ?? "See what's new", status: "Unread", tone: "gold", tab: "notifications" });
  }

  // Compact monthly-orders chart for the overview (real orders only).
  // Plain computation, not a hook — this block sits below the early
  // returns above, so a hook here would change the hook count (React #310).
  const monthlyOrders = (() => {
    const map = new Map<string, { orders: number; total: number }>();
    for (const o of orders) {
      const k = o.createdAt.slice(0, 7);
      const row = map.get(k) ?? { orders: 0, total: 0 };
      row.orders += 1;
      row.total += o.total;
      map.set(k, row);
    }
    return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  })();
  const maxMonthlyOrders = Math.max(1, ...monthlyOrders.map(([, v]) => v.orders));

  const tabGroups: { label: string; ids: TabId[] }[] = [
    { label: "Main", ids: ["overview", "orders", "customizations", "consultations", "profile"] },
    { label: "My work", ids: ["designs", "requests", "payments", "notifications"] },
  ];
  const tabIcon: Record<TabId, string> = {
    overview: "overview",
    profile: "profile",
    orders: "orders",
    consultations: "consultations",
    customizations: "customizations",
    designs: "designs",
    requests: "requests",
    payments: "payments",
    notifications: "notifications",
  };
  const tabLabel = (id: TabId) => TABS.find((t) => t.id === id)?.label ?? id;

  return (
    <main className="admin-shell min-h-screen bg-bg text-ink">
      <div className="mx-auto flex max-w-7xl">
        {/* Desktop sidebar — grouped, collapsible; the group holding the
            active tab stays open. Mobile uses the bottom tabs instead. */}
        <aside className="sticky top-0 hidden h-screen w-56 shrink-0 flex-col overflow-y-auto border-r border-border bg-surface px-4 py-5 md:flex">
          <Link href="/dashboard" className="mb-5 block px-1">
            <p className="font-display text-[19px] font-bold leading-tight">My dashboard</p>
            <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">Kwadat Kente Gallery</p>
          </Link>
          <nav aria-label="Dashboard sections" className="flex flex-col gap-3">
            {tabGroups.map((g) => (
              <SidebarGroup key={g.label} label={g.label} forceOpen={g.ids.includes(tab)}>
                {g.ids.map((id) => {
                  const active = tab === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setTab(id)}
                      className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[13px] transition ${
                        active
                          ? "bg-accent/15 font-semibold text-ink shadow-[inset_2px_0_0_var(--color-accent)]"
                          : "font-medium text-ink/80 hover:bg-surface-warm hover:text-ink"
                      }`}
                    >
                      <CIcon name={tabIcon[id]} className={`h-3.5 w-3.5 shrink-0 ${active ? "text-accent-deep" : "text-muted"}`} />
                      <span>{tabLabel(id)}</span>
                      {id === "notifications" && unread > 0 && (
                        <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-accent-deep px-1.5 text-[11px] font-bold text-white">
                          {unread > 99 ? "99+" : unread}
                        </span>
                      )}
                    </button>
                  );
                })}
              </SidebarGroup>
            ))}
            <SidebarDropdown
              label="View site"
              icon={<CIcon name="overview" className="h-3.5 w-3.5" />}
              items={[
                { href: "/", label: "Home" },
                { href: "/shop", label: "Shop the collections" },
                { href: "/customize", label: "Customize studio" },
                { href: "/book", label: "Book a consultation" },
                { href: "/customer", label: "Track a guest order" },
                { href: "/contact", label: "Contact the gallery" },
              ]}
            />
          </nav>
          <div className="mt-auto border-t border-border pt-3">
            <p className="flex items-center gap-2 text-[13px] font-semibold">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent/20 text-xs font-bold text-gold-deep">
                {me.customer.name.charAt(0)}
              </span>
              <span className="min-w-0 truncate">{me.customer.name}</span>
            </p>
            <p className="mt-1 truncate text-[11px] text-muted">{me.customer.email}</p>
            <p className="mt-1.5 text-[11px] text-muted">Demo — prices, payments and data are placeholders.</p>
          </div>
        </aside>
        <div className="min-w-0 flex-1">
      {/* Slim app topbar — logo, user, sign out. No public header/footer/banner.
          Fixed (sticky) at the top while the content below scrolls. */}
      <div className="sticky top-0 z-30 border-b border-border bg-surface/90 backdrop-blur">
        <div className="flex items-center gap-3 px-4 py-2 sm:px-6">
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

      <div className="px-4 pb-20 pt-3 sm:px-6 md:pb-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="eyebrow hidden sm:block">My dashboard</p>
            <h1 className="mt-0.5 font-display text-xl font-bold leading-tight">
              {greetingFor()}, {firstName}
            </h1>
            <p className="mt-0.5 text-[13px] text-muted">
              {longDate()}<span className="hidden sm:inline"> · {me.customer.email} · {me.customer.phone}</span>
            </p>
          </div>
        </div>

        {/* Status strip — always visible. On a phone only the entitlement pill
            shows; the request + id details live on their own tabs. */}
        <section className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-surface px-4 py-2 text-[13px]" aria-label="Customization status">
          <span className="font-semibold">Customization:</span>
          {entitlement ? (
            <>
              <StatusPill status={entitlement.status} />
              <span className="hidden text-muted sm:inline">{entitlement.id} · {entitlement.pathway}</span>
              {entitlement.status === "not-activated" && (
                <span className="font-semibold text-accent-deep">Payment required — open a design in the studio to pay the access fee.</span>
              )}
            </>
          ) : (
            <span className="text-muted">No customization access yet.</span>
          )}
          {latestRequest && (
            <span className="hidden items-center gap-3 sm:inline-flex">
              <span className="text-muted">|</span>
              <span>Additional request:</span>
              <StatusPill status={latestRequest.status} />
            </span>
          )}
          {unread > 0 && <span className="ml-auto text-muted">{unread} unread notification{unread === 1 ? "" : "s"}</span>}
        </section>

        {error && (
          <p className="mt-4 rounded-xl border border-accent-deep/30 bg-accent-deep/5 px-4 py-3 text-sm text-accent-deep" role="alert">{error}</p>
        )}

        <div className="mt-4">
          {tab === "overview" && (
            <section>
              {/* KPI cards — only the important counts (workflow §4). Each opens its tab. */}
              <div className="grid grid-cols-3 gap-3 lg:grid-cols-5">
                {[
                  { label: "Orders", value: me.stats.orders, tone: "bg-accent/10 border-accent/30", tab: "orders" as TabId },
                  { label: "Active orders", value: me.stats.activeOrders, tone: "bg-green/10 border-green/30", tab: "orders" as TabId },
                  { label: "Consultations", value: me.stats.consultations, tone: "bg-accent/10 border-accent/30", tab: "consultations" as TabId },
                  { label: "Customizations", value: me.stats.customizations, tone: "bg-green/10 border-green/30", tab: "customizations" as TabId },
                  { label: "Notifications", value: me.stats.unreadNotifications, tone: "bg-danger/10 border-danger/30", tab: "notifications" as TabId },
                ].map((s) => (
                  <button
                    key={s.label}
                    type="button"
                    onClick={() => setTab(s.tab)}
                    className={`rounded-2xl border p-2.5 text-left shadow-[0_1px_2px_rgba(20,18,16,0.05)] transition hover:-translate-y-px ${s.tone}`}
                  >
                    <p className="truncate text-[13px] font-semibold text-muted">{s.label}</p>
                    <p className="tnum mt-1 font-display text-xl font-bold leading-tight tabular-nums">{s.value}</p>
                  </button>
                ))}
              </div>

              {/* One compact chart — monthly orders, real data only (workflow §4). */}
              <div className={`mt-3 ${cardCls}`}>
                <h2 className="text-[13px] font-semibold leading-tight">Orders by month</h2>
                {monthlyOrders.length === 0 ? (
                  <p className="mt-2 text-[13px] text-muted">No orders yet.</p>
                ) : (
                  <div className="mt-2 flex items-end gap-3 overflow-x-auto pb-1" role="img" aria-label="Bar chart of orders by month">
                    {monthlyOrders.map(([month, v]) => (
                      <div key={month} className="flex min-w-[64px] flex-1 flex-col items-center gap-1">
                        <span className="tnum text-xs font-semibold">{v.orders}</span>
                        <div className="flex h-8 w-full items-end justify-center border-b border-border/70">
                          <div className="w-5 rounded-t-[3px] bg-accent" style={{ height: `${Math.max(8, (v.orders / maxMonthlyOrders) * 100)}%` }} title={`${v.orders} orders · ${ghs(v.total)}`} />
                        </div>
                        <span className="tnum text-xs text-muted">{month}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* One compact table — next up, a few rows max (workflow §4). */}
              {nextUp.length > 0 && (
                <div className={`mt-3 ${cardCls}`}>
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">Next up</p>
                      <h2 className="mt-0.5 text-[13px] font-semibold leading-tight">Things to do</h2>
                    </div>
                    {nextUp[0].href ? (
                      <Link href={nextUp[0].href} className="whitespace-nowrap text-xs font-semibold text-accent-deep underline">View all →</Link>
                    ) : nextUp[0].tab ? (
                      <button type="button" onClick={() => nextUp[0].tab && setTab(nextUp[0].tab)} className="whitespace-nowrap text-xs font-semibold text-accent-deep underline">View all →</button>
                    ) : null}
                  </div>
                  <div className="mt-2 overflow-x-auto">
                    <table className="admin-table w-full table-fixed text-left">
                      <colgroup>
                        <col className="w-[52%]" />
                        <col className="w-[76px]" />
                        <col />
                      </colgroup>
                      <thead>
                        <tr>
                          <th className="px-2 py-1.5 text-left text-[10px] font-semibold uppercase tracking-[0.1em] text-muted">Item</th>
                          <th className="px-2 py-1.5 text-left text-[10px] font-semibold uppercase tracking-[0.1em] text-muted">Status</th>
                          <th className="px-2 py-1.5 text-left text-[10px] font-semibold uppercase tracking-[0.1em] text-muted">Detail</th>
                        </tr>
                      </thead>
                      <tbody>
                        {nextUp.map((n) => (
                          <tr key={n.label}>
                            <td className="px-2 py-1.5 align-top text-xs">
                              {n.href ? (
                                <Link href={n.href} className="block truncate font-medium underline decoration-accent underline-offset-2 hover:text-accent-deep" title={n.label}>{n.label}</Link>
                              ) : (
                                <button type="button" onClick={() => n.tab && setTab(n.tab)} className="block truncate text-left font-medium underline decoration-accent underline-offset-2 hover:text-accent-deep" title={n.label}>{n.label}</button>
                              )}
                            </td>
                            <td className="px-2 py-1.5 align-top text-xs">
                              <Badge tone={n.tone}>{n.status.replace(/-/g, " ")}</Badge>
                            </td>
                            <td className="px-2 py-1.5 align-top text-xs text-muted"><span className="block truncate" title={n.detail}>{n.detail}</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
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

        <p className="mt-4 text-xs text-muted">
          Demo — prices, payments and data are placeholders.{" "}
          <a className="underline" href="mailto:kwadat.kente@gmail.com">kwadat.kente@gmail.com</a> · +233 594064096.
        </p>
      </div>
        </div>
      </div>
      <CustomerMobileNav tab={tab} onSelect={setTab} unread={unread} />
    </main>
  );
}
