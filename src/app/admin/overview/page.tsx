"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/client-api";
import { ghs, fmtDateTime } from "@/lib/format";
import StatCard, { DemoBanner, ErrorNote, PageHead, SectionHead, cardCls, type Delta } from "@/components/admin/StatCard";

type Cards = {
  registeredCustomers: number; guestCustomers: number; totalOrders: number; totalSales: number;
  revenue: number; pendingOrders: number; completedOrders: number; pendingPayments: number;
  successfulPayments: number; failedPayments: number; bookings: number; upcomingBookings: number;
  pendingCustomizations: number; completedCustomizations: number; pendingRequests: number;
  approvedRequests: number; activeEntitlements: number; usedEntitlements: number;
};
type Monthly = { month: string; orders: number; revenue: number };
type FeedItem = { kind: string; id: string; ref: string; title: string; detail: string; at: string };
type Overview = { cards: Cards; monthly: Monthly[]; recent: FeedItem[]; queue: FeedItem[] };

const QUEUE_HREF: Record<string, string> = {
  booking: "/admin/consultations",
  request: "/admin/customizations",
  payment: "/admin/payments",
  order: "/admin/orders",
  registration: "/admin/customers",
};

/** Kind dot colour for the action queue / activity feed (colour + text, never colour alone). */
const KIND_DOT: Record<string, string> = {
  booking: "bg-accent",
  request: "bg-accent-deep",
  payment: "bg-danger",
  order: "bg-green",
  registration: "bg-green",
};
const KIND_LABEL: Record<string, string> = {
  booking: "Booking",
  request: "Request",
  payment: "Payment",
  order: "Order",
  registration: "Customer",
};

/** Honest month-over-month change: last month in the seed vs the one before it.
 * Only ever computed from the demo data — never invented. */
function monthDelta(monthly: Monthly[], key: "orders" | "revenue"): Delta | undefined {
  if (monthly.length < 2) return undefined;
  const last = monthly[monthly.length - 1];
  const prev = monthly[monthly.length - 2];
  if (prev[key] === 0) return undefined;
  const pct = ((last[key] - prev[key]) / prev[key]) * 100;
  return { pct, label: `${last.month} vs ${prev.month} (monthly ${key})`, good: pct >= 0 };
}

export default function AdminOverviewPage() {
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  useEffect(() => {
    api<Overview>("/api/admin/overview")
      .then(setData)
      .catch((e) => setError(e instanceof Error ? e.message : "Could not load the overview."));
  }, []);

  const monthly = useMemo(() => {
    if (!data) return [];
    return data.monthly.filter((m) => (!from || m.month >= from) && (!to || m.month <= to));
  }, [data, from, to]);
  const maxRevenue = Math.max(1, ...monthly.map((m) => m.revenue));
  const maxOrders = Math.max(1, ...monthly.map((m) => m.orders));
  // Deltas always come from the full (unfiltered) series, so the range filter can't fake them.
  const ordersDelta = data ? monthDelta(data.monthly, "orders") : undefined;
  const revenueDelta = data ? monthDelta(data.monthly, "revenue") : undefined;
  const lastMonth = data?.monthly[data.monthly.length - 1];
  const prevMonth = data && data.monthly.length > 1 ? data.monthly[data.monthly.length - 2] : undefined;

  if (error) {
    return (
      <div>
        <PageHead title="Overview" />
        <ErrorNote message={error} />
        <p className="text-[13px] text-muted">Your role may not have access to this module. Use the sidebar to open a section you can view.</p>
      </div>
    );
  }
  if (!data) return <p className="text-[13px] text-muted">Loading overview…</p>;
  const c = data.cards;

  return (
    <div>
      <PageHead title="Overview" intro="The whole gallery at a glance — every number below comes from the live demo data." />
      <div className="mb-2.5">
        <DemoBanner />
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard compact tone="gold" href="/admin/customers" title="Registered customers" value={String(c.registeredCustomers)} sub={`${c.guestCustomers} guest customers`} />
        <StatCard compact tone="green" href="/admin/orders" title="Total orders" value={String(c.totalOrders)} sub={`${c.pendingOrders} pending · ${c.completedOrders} completed`} delta={ordersDelta} />
        <StatCard compact tone="red" href="/admin/orders" title="Total sales" value={ghs(c.totalSales)} sub={`Revenue received ${ghs(c.revenue)}`} delta={revenueDelta} accent />
        <StatCard compact tone="warm" href="/admin/payments" title="Payments" value={String(c.successfulPayments)} sub={`${c.pendingPayments} pending · ${c.failedPayments} failed`} />
        <StatCard compact tone="gold" href="/admin/consultations" title="Consultation bookings" value={String(c.bookings)} sub={`${c.upcomingBookings} upcoming`} />
        <StatCard compact tone="green" href="/admin/customizations" title="Customizations" value={String(c.pendingCustomizations)} sub={`${c.completedCustomizations} submitted`} />
        <StatCard compact tone="red" href="/admin/customizations" title="Additional requests" value={String(c.pendingRequests)} sub={`${c.approvedRequests} approved`} />
        <StatCard compact tone="warm" href="/admin/customizations" title="Entitlements" value={String(c.activeEntitlements)} sub={`${c.usedEntitlements} used`} />
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-12">
        <div className={`${cardCls} min-w-0 lg:col-span-5`}>
          <div className="mb-2">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">Performance</p>
            <h2 className="font-display text-[17px] font-bold leading-tight">Orders &amp; revenue</h2>
            <div className="mt-1.5 flex flex-wrap items-center justify-end gap-2 text-xs text-muted">
              <label>
                From{" "}
                <input type="month" value={from} onChange={(e) => setFrom(e.target.value)} aria-label="From month" className="max-w-[132px] rounded-lg border border-border bg-surface px-2 py-1 text-xs" />
              </label>
              <label>
                To{" "}
                <input type="month" value={to} onChange={(e) => setTo(e.target.value)} aria-label="To month" className="max-w-[132px] rounded-lg border border-border bg-surface px-2 py-1 text-xs" />
              </label>
            </div>
          </div>
          {monthly.length === 0 ? (
            <p className="text-[13px] text-muted">No months in the selected range.</p>
          ) : (
            <div className="flex items-end gap-3 overflow-x-auto pb-1" role="img" aria-label="Bar chart of orders and revenue by month">
              {monthly.map((m) => (
                <div key={m.month} className="flex min-w-[72px] flex-1 flex-col items-center gap-1">
                  <span className="tnum text-xs font-semibold">{ghs(m.revenue)}</span>
                  <div className="flex h-12 w-full items-end justify-center gap-1.5 border-b border-border/70">
                    <div className="w-5 rounded-t-[3px] bg-accent" style={{ height: `${Math.max(4, (m.revenue / maxRevenue) * 100)}%` }} title={`Revenue ${ghs(m.revenue)}`} />
                    <div className="w-5 rounded-t-[3px] bg-green" style={{ height: `${Math.max(4, (m.orders / maxOrders) * 100)}%` }} title={`${m.orders} orders`} />
                  </div>
                  <span className="tnum text-xs text-muted">{m.month}</span>
                  <span className="tnum text-xs text-muted">{m.orders} order{m.orders === 1 ? "" : "s"}</span>
                </div>
              ))}
            </div>
          )}
          <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
            <span className="inline-flex items-center gap-1.5"><span className="inline-block h-2.5 w-2.5 rounded-[3px] bg-accent" /> Revenue</span>
            <span className="inline-flex items-center gap-1.5"><span className="inline-block h-2.5 w-2.5 rounded-[3px] bg-green" /> Orders</span>
          </p>
          {lastMonth && prevMonth && (
            <p className="tnum mt-1 text-xs text-muted">
              {lastMonth.month}: {lastMonth.orders} orders · {ghs(lastMonth.revenue)} — {lastMonth.orders < prevMonth.orders ? "down" : "up"}{" "}
              {Math.abs(((lastMonth.orders - prevMonth.orders) / Math.max(1, prevMonth.orders)) * 100).toFixed(1)}% vs {prevMonth.month}
            </p>
          )}
        </div>

        <section className={`${cardCls} min-w-0 lg:col-span-4`}>
          <SectionHead
            label="Needs attention"
            title="Action queue"
            action={
              <span className="flex items-center gap-2">
                {data.queue.length > 0 && (
                  <span className="tnum rounded-full bg-accent-deep px-2 py-0.5 text-[11px] font-bold text-white">{data.queue.length}</span>
                )}
                <Link href="/admin/orders" className="whitespace-nowrap text-xs font-semibold text-accent-deep underline">All →</Link>
              </span>
            }
          />
          {data.queue.length === 0 ? (
            <p className="text-[13px] text-muted">Nothing needs attention right now.</p>
          ) : (
            <ul className="divide-y divide-border/70">
              {data.queue.slice(0, 5).map((q) => (
                <li key={`${q.kind}-${q.id}`} className="py-[3px] text-[13px]">
                  <Link href={QUEUE_HREF[q.kind] ?? "/admin/overview"} className="group flex items-start gap-2">
                    <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${KIND_DOT[q.kind] ?? "bg-muted"}`} aria-hidden="true" />
                    <span className="min-w-0">
                      <span className="font-medium underline decoration-accent underline-offset-2 group-hover:text-accent-deep">{q.title}</span>
                      <span className="block text-xs text-muted">
                        {q.detail} · {fmtDateTime(q.at)}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className={`${cardCls} min-w-0 lg:col-span-3`}>
          <SectionHead
            label="Latest"
            title="Recent activity"
            action={<Link href="/admin/audit" className="whitespace-nowrap text-xs font-semibold text-accent-deep underline">Audit log →</Link>}
          />
          {data.recent.length === 0 ? (
            <p className="text-[13px] text-muted">No recent activity.</p>
          ) : (
            <ul className="divide-y divide-border/70">
              {data.recent.slice(0, 5).map((r) => (
                <li key={`${r.kind}-${r.id}-${r.at}`} className="flex items-start gap-2 py-[3px] text-[13px]">
                  <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${KIND_DOT[r.kind] ?? "bg-muted"}`} aria-hidden="true" />
                  <span className="min-w-0">
                    <Link href={QUEUE_HREF[r.kind] ?? "/admin/overview"} className="font-medium underline decoration-accent underline-offset-2 [overflow-wrap:anywhere]">
                      {r.title}
                      <span className="ml-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted">{KIND_LABEL[r.kind] ?? r.kind}</span>
                    </Link>
                    <span className="block text-xs text-muted">
                      {r.detail} · {fmtDateTime(r.at)}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
