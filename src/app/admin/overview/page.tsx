"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/client-api";
import { ghs, fmtDateTime } from "@/lib/format";
import StatCard, { DemoBanner, ErrorNote, PageHead, cardCls } from "@/components/admin/StatCard";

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
};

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

  if (error) {
    return (
      <div>
        <PageHead title="Overview" />
        <ErrorNote message={error} />
        <p className="text-sm text-muted">Your role may not have access to this module. Use the sidebar to open a section you can view.</p>
      </div>
    );
  }
  if (!data) return <p className="text-sm text-muted">Loading overview…</p>;
  const c = data.cards;

  return (
    <div>
      <PageHead title="Overview" intro="The whole gallery at a glance — every number below comes from the live demo data." />
      <div className="mb-3">
        <DemoBanner />
      </div>

      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <StatCard compact href="/admin/customers" title="Registered customers" value={String(c.registeredCustomers)} sub={`${c.guestCustomers} guest customers`} />
        <StatCard compact href="/admin/orders" title="Total orders" value={String(c.totalOrders)} sub={`${c.pendingOrders} pending · ${c.completedOrders} completed`} />
        <StatCard compact href="/admin/orders" title="Total sales" value={ghs(c.totalSales)} sub={`Revenue received ${ghs(c.revenue)}`} />
        <StatCard compact href="/admin/payments" title="Payments" value={String(c.successfulPayments)} sub={`${c.pendingPayments} pending · ${c.failedPayments} failed`} />
        <StatCard compact href="/admin/consultations" title="Consultation bookings" value={String(c.bookings)} sub={`${c.upcomingBookings} upcoming`} />
        <StatCard compact href="/admin/customizations" title="Customizations" value={String(c.pendingCustomizations)} sub={`${c.completedCustomizations} submitted`} />
        <StatCard compact href="/admin/customizations" title="Additional requests" value={String(c.pendingRequests)} sub={`${c.approvedRequests} approved`} />
        <StatCard compact href="/admin/customizations" title="Entitlements" value={String(c.activeEntitlements)} sub={`${c.usedEntitlements} used`} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-12">
        <div className={`${cardCls} min-w-0 lg:col-span-5`}>
          <div className="mb-3 flex flex-wrap items-center gap-3">
            <h2 className="font-display text-lg font-bold">Orders &amp; revenue by month</h2>
            <span className="ml-auto flex flex-wrap items-center gap-2 text-xs text-muted">
              <label>
                From{" "}
                <input type="month" value={from} onChange={(e) => setFrom(e.target.value)} className="rounded-lg border border-border bg-surface px-2 py-1" />
              </label>
              <label>
                To{" "}
                <input type="month" value={to} onChange={(e) => setTo(e.target.value)} className="rounded-lg border border-border bg-surface px-2 py-1" />
              </label>
            </span>
          </div>
          {monthly.length === 0 ? (
            <p className="text-sm text-muted">No months in the selected range.</p>
          ) : (
            <div className="flex items-end gap-3 overflow-x-auto pb-1" role="img" aria-label="Bar chart of orders and revenue by month">
              {monthly.map((m) => (
                <div key={m.month} className="flex min-w-[72px] flex-1 flex-col items-center gap-1">
                  <span className="text-xs font-semibold">{ghs(m.revenue)}</span>
                  <div className="flex h-24 w-full items-end justify-center gap-1.5">
                    <div className="w-6 rounded-t bg-accent" style={{ height: `${Math.max(4, (m.revenue / maxRevenue) * 100)}%` }} title={`Revenue ${ghs(m.revenue)}`} />
                    <div className="w-6 rounded-t bg-green" style={{ height: `${Math.max(4, (m.orders / maxOrders) * 100)}%` }} title={`${m.orders} orders`} />
                  </div>
                  <span className="text-xs text-muted">{m.month}</span>
                  <span className="text-xs text-muted">{m.orders} order{m.orders === 1 ? "" : "s"}</span>
                </div>
              ))}
            </div>
          )}
          <p className="mt-2 text-xs text-muted">
            <span className="mr-3 inline-flex items-center gap-1"><span className="inline-block h-3 w-3 rounded-sm bg-accent" /> Revenue</span>
            <span className="inline-flex items-center gap-1"><span className="inline-block h-3 w-3 rounded-sm bg-green" /> Orders</span>
          </p>
        </div>

        <section className={`${cardCls} min-w-0 lg:col-span-4`}>
          <div className="mb-2 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold">Action queue</h2>
            <Link href="/admin/orders" className="text-xs font-semibold text-accent-deep underline">All →</Link>
          </div>
          {data.queue.length === 0 ? (
            <p className="text-sm text-muted">Nothing needs attention right now.</p>
          ) : (
            <ul className="divide-y divide-border">
              {data.queue.slice(0, 5).map((q) => (
                <li key={`${q.kind}-${q.id}`} className="py-1.5 text-[13px]">
                  <Link href={QUEUE_HREF[q.kind] ?? "/admin/overview"} className="font-medium underline decoration-accent underline-offset-2">
                    {q.title}
                  </Link>
                  <span className="block text-xs text-muted">
                    {q.detail} · {fmtDateTime(q.at)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className={`${cardCls} min-w-0 lg:col-span-3`}>
          <div className="mb-2 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold">Recent activity</h2>
            <Link href="/admin/audit" className="text-xs font-semibold text-accent-deep underline">Audit log →</Link>
          </div>
          {data.recent.length === 0 ? (
            <p className="text-sm text-muted">No recent activity.</p>
          ) : (
            <ul className="divide-y divide-border">
              {data.recent.slice(0, 5).map((r) => (
                <li key={`${r.kind}-${r.id}-${r.at}`} className="py-1.5 text-[13px]">
                  <span className="font-medium">{r.title}</span>
                  <span className="block text-xs text-muted">
                    {r.detail} · {fmtDateTime(r.at)}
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
