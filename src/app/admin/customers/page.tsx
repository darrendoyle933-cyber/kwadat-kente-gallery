"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import AdminTable from "@/components/admin/AdminTable";
import Modal from "@/components/Modal";
import { api } from "@/lib/client-api";
import { fmtDate, fmtDateTime, ghs } from "@/lib/format";
import { toast } from "@/components/Toast";
import { Badge, ErrorNote, PageHead, StatusBadge, btnGhost, btnPrimary, tdCls, thCls } from "@/components/admin/StatCard";

type Customer = {
  id: string; name: string; email: string; phone: string; guest: boolean;
  status: "active" | "suspended" | "restricted"; address?: string; createdAt: string;
};
type Detail = {
  customer: Customer;
  orders: { id: string; ref: string; total: number; status: string; createdAt: string }[];
  payments: { id: string; ref: string; amount: number; status: string; purpose: string }[];
  bookings: { id: string; ref: string; date: string; time: string; status: string }[];
  customizations: { id: string; ref: string; patternName: string; status: string }[];
  entitlements: { id: string; status: string; pathway: string }[];
};

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [q, setQ] = useState("");
  const [guest, setGuest] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Detail | null>(null);
  const [drawerBusy, setDrawerBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (q) params.set("q", q);
      if (guest !== "all") params.set("guest", guest);
      const res = await api<{ customers: Customer[] }>(`/api/admin/customers?${params}`);
      setCustomers(res.customers);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load customers.");
    } finally {
      setLoading(false);
    }
  }, [q, guest]);

  useEffect(() => {
    const t = setTimeout(load, q ? 250 : 0);
    return () => clearTimeout(t);
  }, [load, q]);

  const filtered = customers.filter((c) => statusFilter === "all" || c.status === statusFilter);

  async function openDetail(id: string) {
    try {
      const res = await api<Detail>(`/api/admin/customers/${id}`);
      setSelected(res);
    } catch (e) {
      toast(e instanceof Error ? e.message : "Could not open the customer.");
    }
  }

  async function setStatus(status: Customer["status"]) {
    if (!selected) return;
    setDrawerBusy(true);
    try {
      await api(`/api/admin/customers/${selected.customer.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      toast(`Account set to ${status}.`);
      setSelected({ ...selected, customer: { ...selected.customer, status } });
      await load();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Could not update the account.");
    } finally {
      setDrawerBusy(false);
    }
  }

  return (
    <div>
      <PageHead title="Customers" intro="Registered and guest customers. Open a profile to see orders, payments, consultations, customizations and entitlement status." />
      <ErrorNote message={error} />
      {loading ? (
        <p className="text-[13px] text-muted">Loading customers…</p>
      ) : (
        <AdminTable
          search={q}
          onSearch={setQ}
          searchPlaceholder="Search by name, email or phone…"
          filterLabel="Type"
          filterValue={guest}
          onFilterChange={setGuest}
          filterOptions={[
            { value: "all", label: "All customers" },
            { value: "false", label: "Registered" },
            { value: "true", label: "Guest" },
          ]}
          secondFilterLabel="Status"
          secondFilterValue={statusFilter}
          onSecondFilterChange={setStatusFilter}
          secondFilterOptions={[
            { value: "all", label: "Any status" },
            { value: "active", label: "Active" },
            { value: "suspended", label: "Suspended" },
            { value: "restricted", label: "Restricted" },
          ]}
          count={filtered.length}
          empty={filtered.length === 0}
        >
          <thead>
            <tr className="border-b border-border">
              <th className={thCls}>Customer</th>
              <th className={thCls}>Contact</th>
              <th className={thCls}>Type</th>
              <th className={thCls}>Status</th>
              <th className={thCls}>Joined</th>
              <th className={thCls} />
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => (
              <tr key={c.id} className="border-b border-border last:border-0 hover:bg-surface-warm/50">
                <td className={tdCls}>
                  <button type="button" onClick={() => openDetail(c.id)} className="font-medium underline decoration-accent underline-offset-2">
                    {c.name}
                  </button>
                </td>
                <td className={tdCls}>
                  {c.email}
                  <span className="block text-xs text-muted">{c.phone}</span>
                </td>
                <td className={tdCls}>{c.guest ? <Badge tone="grey">Guest</Badge> : <Badge tone="green">Registered</Badge>}</td>
                <td className={tdCls}><StatusBadge status={c.status} /></td>
                <td className={tdCls}>{fmtDate(c.createdAt)}</td>
                <td className={tdCls}>
                  <button type="button" onClick={() => openDetail(c.id)} className={btnGhost}>
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </AdminTable>
      )}

      <Modal open={selected !== null} onClose={() => setSelected(null)} title={selected ? selected.customer.name : "Customer"} wide>
        {selected ? (
          <div className="space-y-4 text-[13px]">
            <div className="grid gap-2 sm:grid-cols-2">
              <p><span className="text-muted">Email:</span> {selected.customer.email}</p>
              <p><span className="text-muted">Phone:</span> {selected.customer.phone}</p>
              <p><span className="text-muted">Type:</span> {selected.customer.guest ? "Guest" : "Registered"}</p>
              <p><span className="text-muted">Address:</span> {selected.customer.address ?? "—"}</p>
              <p><span className="text-muted">Joined:</span> {fmtDate(selected.customer.createdAt)}</p>
              <p><span className="text-muted">Status:</span> <StatusBadge status={selected.customer.status} /></p>
            </div>

            <section>
              <h3 className="mb-1 font-display text-base font-bold">Entitlements</h3>
              {selected.entitlements.length === 0 ? <p className="text-muted">No entitlements.</p> : (
                <ul className="space-y-1">
                  {selected.entitlements.map((e) => (
                    <li key={e.id} className="flex items-center gap-2">
                      <span className="font-medium">{e.id}</span> <StatusBadge status={e.status} />
                      <span className="text-xs text-muted">{e.pathway}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section>
              <h3 className="mb-1 flex items-center justify-between font-display text-base font-bold">
                Orders ({selected.orders.length})
                <Link href="/admin/orders" className="font-sans text-xs font-semibold text-accent-deep underline">View all →</Link>
              </h3>
              {selected.orders.length === 0 ? <p className="text-muted">No orders.</p> : (
                <ul className="space-y-1">
                  {selected.orders.map((o) => (
                    <li key={o.id} className="flex flex-wrap items-center gap-2">
                      <span className="font-medium">{o.ref}</span> <StatusBadge status={o.status} />
                      <span>{ghs(o.total)}</span>
                      <span className="text-xs text-muted">{fmtDate(o.createdAt)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section>
              <h3 className="mb-1 flex items-center justify-between font-display text-base font-bold">
                Payments ({selected.payments.length})
                <Link href="/admin/payments" className="font-sans text-xs font-semibold text-accent-deep underline">View all →</Link>
              </h3>
              {selected.payments.length === 0 ? <p className="text-muted">No payments.</p> : (
                <ul className="space-y-1">
                  {selected.payments.map((p) => (
                    <li key={p.id} className="flex flex-wrap items-center gap-2">
                      <span className="font-medium">{p.ref}</span> <StatusBadge status={p.status} />
                      <span>{ghs(p.amount)}</span>
                      <span className="text-xs text-muted">{p.purpose}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section>
              <h3 className="mb-1 flex items-center justify-between font-display text-base font-bold">
                Consultations ({selected.bookings.length})
                <Link href="/admin/consultations" className="font-sans text-xs font-semibold text-accent-deep underline">View all →</Link>
              </h3>
              {selected.bookings.length === 0 ? <p className="text-muted">No bookings.</p> : (
                <ul className="space-y-1">
                  {selected.bookings.map((b) => (
                    <li key={b.id} className="flex flex-wrap items-center gap-2">
                      <span className="font-medium">{b.ref}</span> <StatusBadge status={b.status} />
                      <span className="text-xs text-muted">{b.date} {b.time}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section>
              <h3 className="mb-1 flex items-center justify-between font-display text-base font-bold">
                Customizations ({selected.customizations.length})
                <Link href="/admin/customizations" className="font-sans text-xs font-semibold text-accent-deep underline">View all →</Link>
              </h3>
              {selected.customizations.length === 0 ? <p className="text-muted">No customizations.</p> : (
                <ul className="space-y-1">
                  {selected.customizations.map((c) => (
                    <li key={c.id} className="flex flex-wrap items-center gap-2">
                      <span className="font-medium">{c.ref}</span> <StatusBadge status={c.status} />
                      <span className="text-xs text-muted">{c.patternName}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <div className="flex flex-wrap gap-2 border-t border-border pt-4">
              <span className="w-full text-xs font-semibold uppercase tracking-wide text-muted">Account actions</span>
              <button type="button" disabled={drawerBusy || selected.customer.status === "active"} onClick={() => setStatus("active")} className={btnPrimary}>
                Reactivate
              </button>
              <button type="button" disabled={drawerBusy || selected.customer.status === "restricted"} onClick={() => setStatus("restricted")} className={btnGhost}>
                Restrict account
              </button>
              <button type="button" disabled={drawerBusy || selected.customer.status === "suspended"} onClick={() => setStatus("suspended")} className="inline-flex items-center justify-center rounded-lg border border-danger/40 bg-surface px-3 py-2 text-[13px] font-medium text-danger hover:bg-surface-warm disabled:opacity-50">
                Suspend account
              </button>
              <span className="w-full text-xs text-muted">Suspended and restricted accounts are recorded in the audit log. Last updated {fmtDateTime(selected.customer.createdAt)}.</span>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
