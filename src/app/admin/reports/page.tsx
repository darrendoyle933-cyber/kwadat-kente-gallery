"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/client-api";
import { ghs } from "@/lib/format";
import { ErrorNote, PageHead, btnPrimary, cardCls, inputCls, labelCls } from "@/components/admin/StatCard";

const TYPES = [
  { value: "sales", label: "Sales + revenue" },
  { value: "orders", label: "Orders" },
  { value: "registrations", label: "Customer registrations" },
  { value: "guest-vs-registered", label: "Guest vs registered" },
  { value: "bookings", label: "Consultation bookings" },
  { value: "customizations", label: "Customization activities" },
  { value: "entitlements", label: "Entitlement usage" },
  { value: "requests", label: "Additional requests" },
  { value: "payments", label: "Payment transactions" },
  { value: "products", label: "Product performance" },
] as const;

type Row = Record<string, string | number | boolean | null>;

function cell(v: Row[string]): string {
  if (v === null || v === undefined) return "—";
  if (typeof v === "boolean") return v ? "Yes" : "No";
  return String(v);
}

export default function AdminReportsPage() {
  const [type, setType] = useState<string>("sales");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [rows, setRows] = useState<Row[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ type });
      if (from) params.set("from", from);
      if (to) params.set("to", to);
      const res = await api<{ rows: Row[] }>(`/api/admin/reports?${params}`);
      setRows(res.rows);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load the report.");
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [type, from, to]);

  useEffect(() => { load(); }, [load]);

  const columns = rows.length > 0 ? Object.keys(rows[0]) : [];
  const csvHref = (() => {
    const params = new URLSearchParams({ type, format: "csv" });
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    return `/api/admin/reports?${params}`;
  })();

  return (
    <div>
      <PageHead title="Reports" intro="Ten report areas with date filters and CSV export. All figures come from the live demo data." />
      <ErrorNote message={error} />

      <div className={`${cardCls} mb-6`}>
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-56 flex-1">
            <label className={labelCls} htmlFor="rp-type">Report</label>
            <select id="rp-type" className={inputCls} value={type} onChange={(e) => setType(e.target.value)}>
              {TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>
          <div>
            <label className={labelCls} htmlFor="rp-from">From</label>
            <input id="rp-from" type="date" className={inputCls} value={from} onChange={(e) => setFrom(e.target.value)} />
          </div>
          <div>
            <label className={labelCls} htmlFor="rp-to">To</label>
            <input id="rp-to" type="date" className={inputCls} value={to} onChange={(e) => setTo(e.target.value)} />
          </div>
          <a href={csvHref} className={btnPrimary} download>
            Export CSV
          </a>
        </div>
        <p className="mt-3 text-xs text-muted">
          {type === "sales" ? "Monthly orders and revenue (cancelled orders excluded)." : null}
          {type === "guest-vs-registered" ? "Guest orders are those with no registered customer attached." : null}
          {type === "products" ? "Units sold are counted from order items; revenue is units × current price." : null}
          {type === "entitlements" ? "Counts across all entitlement statuses (no date filter applies to this summary)." : null}
        </p>
      </div>

      {loading ? (
        <p className="text-[13px] text-muted">Loading report…</p>
      ) : rows.length === 0 ? (
        <p className="text-[13px] text-muted">No rows for this report and date range.</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-surface shadow-sm">
          <table className="w-full min-w-[640px] border-collapse">
            <thead>
              <tr className="border-b border-border">
                {columns.map((c) => (
                  <th key={c} className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-muted">
                    {c.replace(/([A-Z])/g, " $1")}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i} className="border-b border-border last:border-0 hover:bg-surface-warm/50">
                  {columns.map((c) => (
                    <td key={c} className="px-3 py-2.5 text-[13px]">
                      {c === "revenue" || c === "amount" || c === "total" || c === "price" ? ghs(Number(r[c]) || 0) : cell(r[c])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="border-t border-border px-3 py-2 text-xs text-muted">{rows.length} row{rows.length === 1 ? "" : "s"}</p>
        </div>
      )}
    </div>
  );
}
