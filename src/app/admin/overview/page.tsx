"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/client-api";
import { fmtDateShort, ghs } from "@/lib/format";
import StatCard, { Badge, DemoBanner, ErrorNote, SectionHead, cardCls, type Delta } from "@/components/admin/StatCard";
import { greetingFor, longDate } from "@/lib/greeting";

type Cards = {
  registeredCustomers: number; guestCustomers: number; totalOrders: number; totalSales: number;
  revenue: number; pendingOrders: number; completedOrders: number; pendingPayments: number;
  successfulPayments: number; failedPayments: number; bookings: number; upcomingBookings: number;
  pendingCustomizations: number; completedCustomizations: number; pendingRequests: number;
  approvedRequests: number; activeEntitlements: number; usedEntitlements: number;
};
type Monthly = { month: string; orders: number; revenue: number };
type FeedItem = { kind: string; id: string; ref: string; title: string; detail: string; at: string };
type Overview = { cards: Cards; monthly: Monthly[]; recent: FeedItem[]; queue: FeedItem[]; adminName: string };

const QUEUE_HREF: Record<string, string> = {
  booking: "/admin/consultations",
  request: "/admin/customizations",
  payment: "/admin/payments",
  order: "/admin/orders",
  registration: "/admin/customers",
};

/** Kind pill for the action-queue table (colour + text, never colour alone). */
const KIND_LABEL: Record<string, string> = {
  booking: "Booking",
  request: "Request",
  payment: "Payment",
  order: "Order",
  registration: "Customer",
};
const KIND_TONE: Record<string, string> = {
  booking: "gold",
  request: "red",
  payment: "red",
  order: "green",
  registration: "green",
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

  useEffect(() => {
    api<Overview>("/api/admin/overview")
      .then(setData)
      .catch((e) => setError(e instanceof Error ? e.message : "Could not load the overview."));
  }, []);

  const monthly = data?.monthly ?? [];
  const maxRevenue = Math.max(1, ...monthly.map((m) => m.revenue));
  const maxOrders = Math.max(1, ...monthly.map((m) => m.orders));
  // Deltas always come from the full series.
  const ordersDelta = data ? monthDelta(data.monthly, "orders") : undefined;
  const revenueDelta = data ? monthDelta(data.monthly, "revenue") : undefined;

  if (error) {
    return (
      <div>
        <h1 className="font-display text-xl font-bold leading-tight">Overview</h1>
        <ErrorNote message={error} />
        <p className="text-[13px] text-muted">Your role may not have access to this module. Use the sidebar to open a section you can view.</p>
      </div>
    );
  }
  if (!data) return <p className="text-[13px] text-muted">Loading overview…</p>;
  const c = data.cards;
  const firstName = data.adminName.split(" ")[0] ?? data.adminName;
  const queueAllHref = data.queue[0] ? (QUEUE_HREF[data.queue[0].kind] ?? "/admin/orders") : "/admin/orders";

  return (
    <div>
      {/* Greeting header (workflow §4): time of day + name + real date. */}
      <h1 className="mt-0.5 font-display text-xl font-bold leading-tight">
        {greetingFor()}, {firstName}
      </h1>
      <p className="mt-0.5 text-[13px] text-muted">{longDate()}</p>
      <div className="mb-2.5 mt-3">
        <DemoBanner />
      </div>

      {/* KPI cards — only the key stats (workflow §4). Numbers only; the rest live on their own pages. */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard compact tone="red" href="/admin/orders" title="Total sales" value={ghs(c.totalSales)} delta={revenueDelta} accent />
        <StatCard compact tone="green" href="/admin/orders" title="Total orders" value={String(c.totalOrders)} delta={ordersDelta} />
        <StatCard compact tone="gold" href="/admin/customers" title="Registered customers" value={String(c.registeredCustomers)} />
        <StatCard compact tone="warm" href="/admin/payments" title="Payments" value={String(c.successfulPayments)} />
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-12">
        <div className={`${cardCls} min-w-0 lg:col-span-7`}>
          <div className="mb-2 flex items-end justify-between gap-2">
            <h2 className="font-display text-[17px] font-bold leading-tight">Orders &amp; revenue</h2>
            <p className="flex shrink-0 items-center gap-3 text-xs text-muted">
              <span className="inline-flex items-center gap-1.5"><span className="inline-block h-2.5 w-2.5 rounded-[3px] bg-accent" /> Revenue</span>
              <span className="inline-flex items-center gap-1.5"><span className="inline-block h-2.5 w-2.5 rounded-[3px] bg-green" /> Orders</span>
            </p>
          </div>
          {monthly.length === 0 ? (
            <p className="text-[13px] text-muted">No months in the selected range.</p>
          ) : (
            <div className="flex items-end gap-3 overflow-x-auto pb-1" role="img" aria-label="Bar chart of orders and revenue by month">
              {monthly.map((m) => (
                <div key={m.month} className="flex min-w-[72px] flex-1 flex-col items-center gap-1">
                  <span className="tnum text-xs font-semibold">{ghs(m.revenue)}</span>
                  <div className="flex h-8 w-full items-end justify-center gap-1.5 border-b border-border/70">
                    <div className="w-5 rounded-t-[3px] bg-accent" style={{ height: `${Math.max(4, (m.revenue / maxRevenue) * 100)}%` }} title={`Revenue ${ghs(m.revenue)}`} />
                    <div className="w-5 rounded-t-[3px] bg-green" style={{ height: `${Math.max(4, (m.orders / maxOrders) * 100)}%` }} title={`${m.orders} orders`} />
                  </div>
                  <span className="tnum text-xs text-muted">{m.month}</span>
                  <span className="tnum text-xs text-muted">{m.orders} order{m.orders === 1 ? "" : "s"}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <section className={`${cardCls} min-w-0 lg:col-span-5`}>
          <SectionHead
            label="Needs attention"
            title="Action queue"
            action={
              <span className="flex items-center gap-2">
                {data.queue.length > 0 && (
                  <span className="tnum rounded-full bg-accent-deep px-2 py-0.5 text-[11px] font-bold text-white">{data.queue.length}</span>
                )}
                <Link href={queueAllHref} className="whitespace-nowrap text-xs font-semibold text-accent-deep underline">View all →</Link>
              </span>
            }
          />
          {data.queue.length === 0 ? (
            <p className="text-[13px] text-muted">Nothing needs attention right now.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="admin-table w-full table-fixed text-left">
                <colgroup>
                  <col />
                  <col className="w-[84px]" />
                  <col className="w-[64px]" />
                </colgroup>
                <thead>
                  <tr>
                    <th className="px-2 py-1.5 text-left text-[10px] font-semibold uppercase tracking-[0.1em] text-muted">Item</th>
                    <th className="px-2 py-1.5 text-left text-[10px] font-semibold uppercase tracking-[0.1em] text-muted">Type</th>
                    <th className="px-2 py-1.5 text-left text-[10px] font-semibold uppercase tracking-[0.1em] text-muted">When</th>
                  </tr>
                </thead>
                <tbody>
                  {data.queue.slice(0, 3).map((q) => (
                    <tr key={`${q.kind}-${q.id}`}>
                      <td className="px-2 py-1.5 align-top text-xs">
                        <Link href={QUEUE_HREF[q.kind] ?? "/admin/overview"} className="block truncate text-[13px] font-medium underline decoration-accent underline-offset-2 hover:text-accent-deep" title={`${q.title} — ${q.detail}`}>
                          {q.title}
                        </Link>
                      </td>
                      <td className="px-2 py-1.5 align-top text-xs">
                        <Badge tone={KIND_TONE[q.kind] ?? "grey"}>{KIND_LABEL[q.kind] ?? q.kind}</Badge>
                      </td>
                      <td className="whitespace-nowrap px-2 py-1.5 align-top text-xs text-muted">{fmtDateShort(q.at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
