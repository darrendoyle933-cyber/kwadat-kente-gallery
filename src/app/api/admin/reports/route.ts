import { err, ok, requireAdminModule, isResponse } from "@/lib/api-helpers";
import { readDb } from "@/lib/db";

const TYPES = [
  "sales", "orders", "registrations", "guest-vs-registered", "bookings",
  "customizations", "entitlements", "requests", "payments", "products",
] as const;
type ReportType = (typeof TYPES)[number];

function inRange(iso: string, from: string | null, to: string | null): boolean {
  if (from && iso.slice(0, 10) < from) return false;
  if (to && iso.slice(0, 10) > to) return false;
  return true;
}

function buildRows(type: ReportType, from: string | null, to: string | null) {
  const db = readDb();
  switch (type) {
    case "sales": {
      const rows = db.orders.filter((o) => o.status !== "cancelled" && inRange(o.createdAt, from, to));
      const byMonth = new Map<string, { orders: number; revenue: number }>();
      for (const o of rows) {
        const k = o.createdAt.slice(0, 7);
        const r = byMonth.get(k) ?? { orders: 0, revenue: 0 };
        r.orders += 1; r.revenue += o.total;
        byMonth.set(k, r);
      }
      return [...byMonth.entries()].sort().map(([month, v]) => ({ month, orders: v.orders, revenue: v.revenue }));
    }
    case "orders":
      return db.orders.filter((o) => inRange(o.createdAt, from, to)).map((o) => ({ ref: o.ref, customer: o.customerName, total: o.total, status: o.status, stage: o.productionStage, date: o.createdAt.slice(0, 10) }));
    case "registrations":
      return db.customers.filter((c) => !c.guest && inRange(c.createdAt, from, to)).map((c) => ({ name: c.name, email: c.email, phone: c.phone, date: c.createdAt.slice(0, 10) }));
    case "guest-vs-registered": {
      const guest = db.orders.filter((o) => o.customerId === null && inRange(o.createdAt, from, to));
      const reg = db.orders.filter((o) => o.customerId !== null && inRange(o.createdAt, from, to));
      return [
        { group: "Guest", orders: guest.length, revenue: guest.reduce((s, o) => s + o.total, 0) },
        { group: "Registered", orders: reg.length, revenue: reg.reduce((s, o) => s + o.total, 0) },
      ];
    }
    case "bookings":
      return db.bookings.filter((b) => inRange(b.createdAt, from, to)).map((b) => ({ ref: b.ref, customer: b.customerName, date: b.date, time: b.time, status: b.status }));
    case "customizations":
      return db.customizations.filter((c) => inRange(c.createdAt, from, to)).map((c) => ({ ref: c.ref, customer: c.customerId, pattern: c.patternName, status: c.status, date: c.createdAt.slice(0, 10) }));
    case "entitlements": {
      const counts: Record<string, number> = {};
      for (const e of db.entitlements) counts[e.status] = (counts[e.status] ?? 0) + 1;
      return Object.entries(counts).map(([status, count]) => ({ status, count }));
    }
    case "requests":
      return db.additionalRequests.filter((r) => inRange(r.createdAt, from, to)).map((r) => ({ id: r.id, customer: r.customerId, status: r.status, paymentRequired: r.paymentRequired, amount: r.paymentAmount, date: r.createdAt.slice(0, 10) }));
    case "payments":
      return db.payments.filter((p) => inRange(p.createdAt, from, to)).map((p) => ({ ref: p.ref, purpose: p.purpose, customer: p.customerName, amount: p.amount, status: p.status, verified: p.verified, date: p.createdAt.slice(0, 10) }));
    case "products":
      return db.products.map((p) => {
        const sold = db.orders.flatMap((o) => o.items).filter((i) => i.productId === p.id).reduce((s, i) => s + i.quantity, 0);
        return { name: p.name, category: p.category, price: p.price, stock: p.stock, sold, revenue: sold * p.price };
      }).sort((a, b) => b.sold - a.sold);
  }
}

export async function GET(req: Request) {
  const admin = await requireAdminModule("reports");
  if (isResponse(admin)) return admin;
  const { searchParams } = new URL(req.url);
  const type = (searchParams.get("type") ?? "sales") as ReportType;
  if (!TYPES.includes(type)) return err("Unknown report type", 400);
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const format = searchParams.get("format") ?? "json";
  const rows = buildRows(type, from, to);
  if (format === "csv") {
    const keys = rows.length > 0 ? Object.keys(rows[0]) : ["(empty)"];
    const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const csv = [keys.join(","), ...rows.map((r) => keys.map((k) => esc((r as Record<string, unknown>)[k])).join(","))].join("\n");
    return new Response(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="kwadat-${type}-report.csv"`,
      },
    });
  }
  return ok({ type, rows });
}
