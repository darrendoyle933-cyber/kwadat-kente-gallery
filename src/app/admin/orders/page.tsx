"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import AdminTable from "@/components/admin/AdminTable";
import Modal from "@/components/Modal";
import { api } from "@/lib/client-api";
import { fmtDate, fmtDateTime, ghs } from "@/lib/format";
import { toast } from "@/components/Toast";
import { ErrorNote, PageHead, StatusBadge, btnGhost, btnPrimary, inputCls, labelCls, tdCls, thCls } from "@/components/admin/StatCard";

type OrderItem = { productId: string; name: string; colourway: string; pattern: string; length: string; quantity: number; unitPrice: number; lineTotal: number };
type Order = {
  id: string; ref: string; customerId: string | null; customerName: string; customerEmail: string; customerPhone: string;
  deliveryAddress: string; deliveryArea: string; items: OrderItem[]; subtotal: number; shipping: number; total: number;
  depositDue: number; depositPaid: number; balanceDue: number; status: "pending" | "processing" | "completed" | "cancelled";
  productionStage: string; paymentMethod: string; note?: string; createdAt: string; updatedAt: string;
};
type OrderDetail = { order: Order; payments: { id: string; ref: string; amount: number; status: string; verified: boolean }[] };

const STAGES = ["Received", "Weaving", "Ready", "Shipped", "Delivered"];
const STATUSES = ["pending", "processing", "completed", "cancelled"];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [kind, setKind] = useState("all");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<OrderDetail | null>(null);
  const [newStatus, setNewStatus] = useState<Order["status"]>("pending");
  const [newStage, setNewStage] = useState("Received");
  const [note, setNote] = useState("");

  const load = useCallback(async () => {
    setError(null);
    try {
      const params = new URLSearchParams();
      if (status !== "all") params.set("status", status);
      if (kind !== "all") params.set("kind", kind);
      const res = await api<{ orders: Order[] }>(`/api/admin/orders?${params}`);
      setOrders(res.orders);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load orders.");
    } finally {
      setLoading(false);
    }
  }, [status, kind]);

  useEffect(() => {
    const t = setTimeout(load, q ? 250 : 0);
    return () => clearTimeout(t);
  }, [load, q]);

  const filtered = orders.filter(
    (o) => !q || `${o.ref} ${o.customerName} ${o.customerEmail} ${o.customerPhone}`.toLowerCase().includes(q.toLowerCase()),
  );

  async function openDetail(id: string) {
    try {
      const res = await api<OrderDetail>(`/api/admin/orders/${id}`);
      setSelected(res);
      setNewStatus(res.order.status);
      setNewStage(res.order.productionStage);
      setNote(res.order.note ?? "");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Could not open the order.");
    }
  }

  async function saveOrder() {
    if (!selected) return;
    try {
      const res = await api<{ order: Order }>(`/api/admin/orders/${selected.order.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: newStatus, productionStage: newStage, note }),
      });
      setOrders((prev) => prev.map((o) => (o.id === res.order.id ? res.order : o)));
      const payments = selected.payments;
      setSelected({ order: res.order, payments });
      toast(`Order ${res.order.ref} updated.`);
    } catch (e) {
      toast(e instanceof Error ? e.message : "Could not update the order.");
    }
  }

  return (
    <div>
      <PageHead title="Orders" intro="All, guest and registered orders by status — with delivery info, reference tracking and production stages." />
      <ErrorNote message={error} />
      {loading ? (
        <p className="text-[13px] text-muted">Loading orders…</p>
      ) : (
        <AdminTable
          search={q} onSearch={setQ} searchPlaceholder="Search by reference, name or contact…"
          filterLabel="Status" filterValue={status} onFilterChange={setStatus}
          filterOptions={[{ value: "all", label: "All statuses" }, ...STATUSES.map((s) => ({ value: s, label: s }))]}
          secondFilterLabel="Customer" secondFilterValue={kind} onSecondFilterChange={setKind}
          secondFilterOptions={[
            { value: "all", label: "All customers" },
            { value: "guest", label: "Guest" },
            { value: "registered", label: "Registered" },
          ]}
          count={filtered.length} empty={filtered.length === 0}
        >
          <thead>
            <tr className="border-b border-border">
              <th className={thCls}>Reference</th><th className={thCls}>Customer</th><th className={thCls}>Total</th>
              <th className={thCls}>Status</th><th className={thCls}>Stage</th><th className={thCls}>Date</th><th className={thCls} />
            </tr>
          </thead>
          <tbody>
            {filtered.map((o) => (
              <tr key={o.id} className="border-b border-border last:border-0 hover:bg-surface-warm/50">
                <td className={tdCls}>
                  <button type="button" onClick={() => openDetail(o.id)} className="font-medium underline decoration-accent underline-offset-2">{o.ref}</button>
                  <span className="block text-xs text-muted">{o.customerId ? "Registered" : "Guest"}</span>
                </td>
                <td className={tdCls}>
                  {o.customerName}
                  <span className="block text-xs text-muted">{o.customerEmail}</span>
                </td>
                <td className={tdCls}>{ghs(o.total)}</td>
                <td className={tdCls}><StatusBadge status={o.status} /></td>
                <td className={tdCls}>{o.productionStage}</td>
                <td className={tdCls}>{fmtDate(o.createdAt)}</td>
                <td className={tdCls}><button type="button" onClick={() => openDetail(o.id)} className={btnGhost}>View</button></td>
              </tr>
            ))}
          </tbody>
        </AdminTable>
      )}

      <Modal open={selected !== null} onClose={() => setSelected(null)} title={selected ? `Order ${selected.order.ref}` : "Order"} wide>
        {selected ? (
          <div className="space-y-4 text-[13px]">
            <div className="grid gap-2 sm:grid-cols-2">
              <p><span className="text-muted">Customer:</span> <Link href="/admin/customers" className="font-medium underline decoration-accent underline-offset-2">{selected.order.customerName}</Link></p>
              <p><span className="text-muted">Contact:</span> {selected.order.customerEmail} · {selected.order.customerPhone}</p>
              <p><span className="text-muted">Delivery:</span> {selected.order.deliveryAddress} ({selected.order.deliveryArea})</p>
              <p><span className="text-muted">Payment method:</span> {selected.order.paymentMethod}</p>
              <p><span className="text-muted">Placed:</span> {fmtDateTime(selected.order.createdAt)}</p>
              <p><span className="text-muted">Last updated:</span> {fmtDateTime(selected.order.updatedAt)}</p>
            </div>
            <div>
              <h3 className="font-display text-base font-bold">Items</h3>
              <ul className="mt-1 divide-y divide-border">
                {selected.order.items.map((it, i) => (
                  <li key={`${it.productId}-${i}`} className="flex flex-wrap justify-between gap-2 py-2">
                    <span>
                      <Link href={`/shop/${it.productId}`} className="font-medium underline decoration-accent underline-offset-2">{it.name}</Link> × {it.quantity}
                      <span className="block text-xs text-muted">{it.colourway} · {it.pattern} · {it.length}</span>
                    </span>
                    <span>{ghs(it.lineTotal)}</span>
                  </li>
                ))}
              </ul>
              <dl className="mt-2 space-y-1 border-t border-border pt-2">
                <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{ghs(selected.order.subtotal)}</dd></div>
                <div className="flex justify-between"><dt className="text-muted">Shipping</dt><dd>{ghs(selected.order.shipping)}</dd></div>
                <div className="flex justify-between font-semibold"><dt>Total</dt><dd>{ghs(selected.order.total)}</dd></div>
                <div className="flex justify-between"><dt className="text-muted">Deposit due (70%)</dt><dd>{ghs(selected.order.depositDue)}</dd></div>
                <div className="flex justify-between"><dt className="text-muted">Deposit paid</dt><dd>{ghs(selected.order.depositPaid)}</dd></div>
                <div className="flex justify-between"><dt className="text-muted">Balance due</dt><dd>{ghs(selected.order.balanceDue)}</dd></div>
              </dl>
            </div>
            <div>
              <h3 className="font-display text-base font-bold">Payments</h3>
              {selected.payments.length === 0 ? <p className="text-muted">No payments recorded.</p> : (
                <ul className="mt-1 space-y-1">
                  {selected.payments.map((p) => (
                    <li key={p.id} className="flex flex-wrap items-center gap-2">
                      <Link href="/admin/payments" className="font-medium underline decoration-accent underline-offset-2">{p.ref}</Link> <StatusBadge status={p.status} />
                      <span>{ghs(p.amount)}</span>
                      <span className="text-xs text-muted">{p.verified ? "Server-verified" : "Not verified"}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className={labelCls} htmlFor="or-status">Order status</label>
                <select id="or-status" className={inputCls} value={newStatus} onChange={(e) => setNewStatus(e.target.value as Order["status"])}>
                  {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className={labelCls} htmlFor="or-stage">Production stage</label>
                <select id="or-stage" className={inputCls} value={newStage} onChange={(e) => setNewStage(e.target.value)}>
                  {STAGES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className={labelCls} htmlFor="or-note">Customer note</label>
              <textarea id="or-note" rows={3} className={inputCls} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Note for the customer — e.g. weaving started, expected dispatch date…" />
            </div>
            <button type="button" onClick={saveOrder} className={btnPrimary}>Save order update</button>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
