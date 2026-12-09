"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import AdminTable from "@/components/admin/AdminTable";
import Modal from "@/components/Modal";
import { api } from "@/lib/client-api";
import { fmtDate, fmtDateTime, ghs } from "@/lib/format";
import { toast } from "@/components/Toast";
import { Badge, ErrorNote, PageHead, StatusBadge, btnGhost, tdCls, thCls } from "@/components/admin/StatCard";

type Payment = {
  id: string; ref: string; purpose: "order" | "customization" | "additional-customization";
  orderId: string | null; customizationId: string | null; additionalRequestId: string | null;
  customerId: string | null; customerName: string; amount: number;
  method: string; status: "successful" | "failed" | "pending";
  providerRef: string | null; verified: boolean; createdAt: string; updatedAt: string;
};

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [status, setStatus] = useState("all");
  const [purpose, setPurpose] = useState("all");
  const [q, setQ] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState<string | null>(null);
  const [selected, setSelected] = useState<Payment | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const params = new URLSearchParams();
      if (status !== "all") params.set("status", status);
      if (purpose !== "all") params.set("purpose", purpose);
      const res = await api<{ payments: Payment[] }>(`/api/admin/payments?${params}`);
      setPayments(res.payments);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load payments.");
    } finally {
      setLoading(false);
    }
  }, [status, purpose]);

  useEffect(() => { load(); }, [load]);

  const filtered = payments.filter(
    (p) => !q || `${p.ref} ${p.customerName} ${p.providerRef ?? ""}`.toLowerCase().includes(q.toLowerCase()),
  );
  const totals = useMemo(() => {
    const t = { successful: 0, failed: 0, pending: 0, successfulAmount: 0 };
    for (const p of payments) {
      t[p.status] += 1;
      if (p.status === "successful") t.successfulAmount += p.amount;
    }
    return t;
  }, [payments]);

  async function verify(p: Payment) {
    setVerifying(p.id);
    try {
      const res = await api<{ payment: Payment }>(`/api/admin/payments/${p.id}/verify`, { method: "POST" });
      setPayments((prev) => prev.map((x) => (x.id === p.id ? res.payment : x)));
      toast(`Payment ${p.ref} verified (demo) — now successful.`);
    } catch (e) {
      toast(e instanceof Error ? e.message : "Verification failed.");
    } finally {
      setVerifying(null);
    }
  }

  return (
    <div>
      <PageHead title="Payments" intro="Successful, failed and pending transactions with references, verification and reconciliation info. Demo only — verification is simulated server-side." />
      <ErrorNote message={error} />
      <p className="mb-4 text-[13px] text-muted">
        {totals.successful} successful ({ghs(totals.successfulAmount)}) · {totals.pending} pending · {totals.failed} failed.
        A browser redirect is never proof of payment — only server verification flips a payment to successful.
      </p>
      {loading ? (
        <p className="text-[13px] text-muted">Loading payments…</p>
      ) : (
        <AdminTable
          search={q} onSearch={setQ} searchPlaceholder="Search by reference, customer or provider ref…"
          filterLabel="Status" filterValue={status} onFilterChange={setStatus}
          filterOptions={[
            { value: "all", label: "All statuses" },
            { value: "successful", label: "Successful" },
            { value: "failed", label: "Failed" },
            { value: "pending", label: "Pending" },
          ]}
          secondFilterLabel="Purpose" secondFilterValue={purpose} onSecondFilterChange={setPurpose}
          secondFilterOptions={[
            { value: "all", label: "All purposes" },
            { value: "order", label: "Order" },
            { value: "customization", label: "Customization" },
            { value: "additional-customization", label: "Additional customization" },
          ]}
          count={filtered.length} empty={filtered.length === 0}
        >
          <thead>
            <tr className="border-b border-border">
              <th className={thCls}>Reference</th><th className={thCls}>Customer</th><th className={thCls}>Purpose</th>
              <th className={thCls}>Amount</th><th className={thCls}>Method</th><th className={thCls}>Status</th>
              <th className={thCls}>Verified</th><th className={thCls}>Date</th><th className={thCls} />
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.id} className="border-b border-border last:border-0 hover:bg-surface-warm/50">
                <td className={tdCls}>
                  <button type="button" onClick={() => setSelected(p)} className="font-medium underline decoration-accent underline-offset-2">
                    {p.ref}
                  </button>
                  <span className="block text-xs text-muted">{p.providerRef ?? "No provider ref yet"}</span>
                </td>
                <td className={tdCls}><Link href="/admin/customers" className="underline decoration-accent underline-offset-2">{p.customerName}</Link></td>
                <td className={tdCls}>
                  <Badge tone={p.purpose === "order" ? "grey" : "blue"}>{p.purpose.replace(/-/g, " ")}</Badge>
                  <span className="block text-xs text-muted">
                    {p.orderId ? `Order ${p.orderId}` : p.customizationId ? `Design ${p.customizationId}` : p.additionalRequestId ? `Request ${p.additionalRequestId}` : ""}
                  </span>
                </td>
                <td className={tdCls}>{ghs(p.amount)}</td>
                <td className={tdCls}>{p.method}</td>
                <td className={tdCls}><StatusBadge status={p.status} /></td>
                <td className={tdCls}>{p.verified ? <Badge tone="green">Verified</Badge> : <Badge tone="gold">Unverified</Badge>}</td>
                <td className={tdCls}>{fmtDate(p.createdAt)}</td>
                <td className={tdCls}>
                  <span className="flex flex-wrap gap-1">
                    <button type="button" onClick={() => setSelected(p)} className={btnGhost}>View</button>
                    {p.status === "pending" ? (
                      <button type="button" disabled={verifying === p.id} onClick={() => verify(p)} className={btnGhost}>
                        {verifying === p.id ? "Verifying…" : "Verify (demo)"}
                      </button>
                    ) : (
                      <span className="self-center text-xs text-muted">{fmtDateTime(p.updatedAt)}</span>
                    )}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </AdminTable>
      )}
      <p className="mt-4 text-xs text-muted">
        Reconciliation: successful order payments move the order to “processing” (deposit paid) and successful
        customization payments activate the entitlement; additional-customization payments mark the request
        “payment-confirmed” so the admin can grant the new entitlement. Failed payments change nothing.
      </p>

      <Modal open={selected !== null} onClose={() => setSelected(null)} title={selected ? `Payment ${selected.ref}` : "Payment"} wide>
        {selected ? (
          <div className="space-y-4 text-[13px]">
            <div className="grid gap-2 sm:grid-cols-2">
              <p><span className="text-muted">Amount:</span> {ghs(selected.amount)}</p>
              <p><span className="text-muted">Method:</span> {selected.method}</p>
              <p><span className="text-muted">Status:</span> <StatusBadge status={selected.status} /></p>
              <p><span className="text-muted">Verified:</span> {selected.verified ? <Badge tone="green">Server-verified</Badge> : <Badge tone="gold">Unverified</Badge>}</p>
              <p><span className="text-muted">Provider ref:</span> {selected.providerRef ?? "None yet"}</p>
              <p><span className="text-muted">Purpose:</span> {selected.purpose.replace(/-/g, " ")}</p>
              <p><span className="text-muted">Customer:</span> <Link href="/admin/customers" className="font-medium underline decoration-accent underline-offset-2">{selected.customerName}</Link></p>
              <p><span className="text-muted">Created:</span> {fmtDateTime(selected.createdAt)}</p>
              <p><span className="text-muted">Last updated:</span> {fmtDateTime(selected.updatedAt)}</p>
            </div>
            <div>
              <h3 className="font-display text-base font-bold">Linked record</h3>
              <p className="mt-1">
                {selected.orderId ? (
                  <span>Order <Link href="/admin/orders" className="font-medium underline decoration-accent underline-offset-2">{selected.orderId}</Link> — open Orders to review it.</span>
                ) : selected.customizationId ? (
                  <span>Design <Link href={`/customize/${selected.customizationId}`} className="font-medium underline decoration-accent underline-offset-2">{selected.customizationId}</Link> — open it in the studio.</span>
                ) : selected.additionalRequestId ? (
                  <span>Additional request <Link href="/admin/customizations" className="font-medium underline decoration-accent underline-offset-2">{selected.additionalRequestId}</Link> — review it under Customizations.</span>
                ) : (
                  "No linked order, design or request."
                )}
              </p>
            </div>
            <p className="text-xs text-muted">A browser redirect is never proof of payment — only server verification flips a payment to successful.</p>
            <div className="flex flex-wrap gap-2 border-t border-border pt-4">
              {selected.status === "pending" ? (
                <button
                  type="button"
                  disabled={verifying === selected.id}
                  onClick={async () => { await verify(selected); setSelected((prev) => (prev ? { ...prev, status: "successful", verified: true } : prev)); }}
                  className={btnGhost}
                >
                  {verifying === selected.id ? "Verifying…" : "Verify (demo)"}
                </button>
              ) : null}
              <Link href="/admin/orders" className={btnGhost}>Orders →</Link>
              <Link href="/admin/customizations" className={btnGhost}>Customizations →</Link>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
