import { ok, requireAdminModule, isResponse } from "@/lib/api-helpers";
import { readDb } from "@/lib/db";

export async function GET() {
  const admin = await requireAdminModule("overview");
  if (isResponse(admin)) return admin;
  const db = readDb();
  const now = new Date();
  const monthKey = (iso: string) => iso.slice(0, 7);
  const monthlyMap = new Map<string, { orders: number; revenue: number }>();
  for (const o of db.orders) {
    if (o.status === "cancelled") continue;
    const k = monthKey(o.createdAt);
    const row = monthlyMap.get(k) ?? { orders: 0, revenue: 0 };
    row.orders += 1;
    row.revenue += o.total;
    monthlyMap.set(k, row);
  }
  const monthly = [...monthlyMap.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-6)
    .map(([month, v]) => ({ month, ...v }));

  const cards = {
    registeredCustomers: db.customers.filter((c) => !c.guest).length,
    guestCustomers: db.customers.filter((c) => c.guest).length,
    totalOrders: db.orders.length,
    totalSales: db.orders.filter((o) => o.status !== "cancelled").reduce((s, o) => s + o.total, 0),
    revenue: db.payments.filter((p) => p.status === "successful").reduce((s, p) => s + p.amount, 0),
    pendingOrders: db.orders.filter((o) => o.status === "pending").length,
    completedOrders: db.orders.filter((o) => o.status === "completed").length,
    pendingPayments: db.payments.filter((p) => p.status === "pending").length,
    successfulPayments: db.payments.filter((p) => p.status === "successful").length,
    failedPayments: db.payments.filter((p) => p.status === "failed").length,
    bookings: db.bookings.length,
    upcomingBookings: db.bookings.filter(
      (b) => (b.status === "confirmed" || b.status === "pending-confirmation") && new Date(`${b.date}T${b.time}`) >= now,
    ).length,
    pendingCustomizations: db.customizations.filter((c) => c.status === "in-progress" || c.status === "draft").length,
    completedCustomizations: db.customizations.filter((c) => c.status === "submitted").length,
    pendingRequests: db.additionalRequests.filter((r) => r.status === "pending-review").length,
    approvedRequests: db.additionalRequests.filter((r) => ["approved", "activated", "completed", "payment-confirmed"].includes(r.status)).length,
    activeEntitlements: db.entitlements.filter((e) => ["available", "in-progress"].includes(e.status)).length,
    usedEntitlements: db.entitlements.filter((e) => e.status === "used").length,
  };
  const recent = [
    ...db.orders.slice(0, 5).map((o) => ({ kind: "order", id: o.id, ref: o.ref, title: `Order ${o.ref}`, detail: `${o.customerName} — GH₵${o.total.toLocaleString()}`, at: o.createdAt })),
    ...db.payments.slice(0, 5).map((p) => ({ kind: "payment", id: p.id, ref: p.ref, title: `Payment ${p.ref}`, detail: `${p.customerName} — GH₵${p.amount.toLocaleString()} — ${p.status}`, at: p.createdAt })),
    ...db.customers.slice(0, 5).map((c) => ({ kind: "registration", id: c.id, ref: c.email, title: `New customer`, detail: `${c.name} (${c.guest ? "guest" : "registered"})`, at: c.createdAt })),
  ]
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 8);
  const queue = [
    ...db.bookings.filter((b) => b.status === "pending-confirmation").map((b) => ({ kind: "booking", id: b.id, ref: b.ref, title: `Confirm booking ${b.ref}`, detail: `${b.customerName} — ${b.date} ${b.time}`, at: b.createdAt })),
    ...db.additionalRequests.filter((r) => r.status === "pending-review").map((r) => ({ kind: "request", id: r.id, ref: r.id, title: "Review additional customization request", detail: r.description.slice(0, 80), at: r.createdAt })),
    ...db.payments.filter((p) => p.status === "pending").map((p) => ({ kind: "payment", id: p.id, ref: p.ref, title: `Verify payment ${p.ref}`, detail: `${p.customerName} — GH₵${p.amount.toLocaleString()}`, at: p.createdAt })),
    ...db.orders.filter((o) => o.status === "processing" && o.productionStage === "Ready").map((o) => ({ kind: "order", id: o.id, ref: o.ref, title: `Dispatch order ${o.ref}`, detail: `${o.customerName} — ready to ship`, at: o.updatedAt })),
  ].sort((a, b) => b.at.localeCompare(a.at));
  return ok({ cards, monthly, recent, queue, adminName: admin.name });
}
