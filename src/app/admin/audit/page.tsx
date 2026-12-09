"use client";

import { useEffect, useState } from "react";
import AdminTable from "@/components/admin/AdminTable";
import { api } from "@/lib/client-api";
import { fmtDateTime } from "@/lib/format";
import { ErrorNote, PageHead, tdCls, thCls } from "@/components/admin/StatCard";

type AuditEntry = {
  id: string; actorId: string; actorName: string; actorRole: string;
  action: string; details: string; createdAt: string;
};

export default function AdminAuditPage() {
  const [entries, setEntries] = useState<AuditEntry[]>([]);
  const [q, setQ] = useState("");
  const [actionFilter, setActionFilter] = useState("all");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api<{ entries: AuditEntry[] }>("/api/admin/audit")
      .then((res) => setEntries(res.entries))
      .catch((e) => setError(e instanceof Error ? e.message : "Could not load the audit log."))
      .finally(() => setLoading(false));
  }, []);

  const actions = [...new Set(entries.map((e) => e.action))].sort();
  const filtered = entries.filter(
    (e) =>
      (actionFilter === "all" || e.action === actionFilter) &&
      (!q || `${e.actorName} ${e.actorRole} ${e.action} ${e.details}`.toLowerCase().includes(q.toLowerCase())),
  );

  return (
    <div>
      <PageHead title="Audit log" intro="Every sensitive admin action with identity and timestamp — account changes, payment actions, customization approvals, entitlement activation, product changes, design asset management and security config changes. Newest first." />
      <ErrorNote message={error} />
      {loading ? (
        <p className="text-sm text-muted">Loading audit log…</p>
      ) : (
        <AdminTable
          search={q} onSearch={setQ} searchPlaceholder="Search by actor, action or details…"
          filterLabel="Action" filterValue={actionFilter} onFilterChange={setActionFilter}
          filterOptions={[{ value: "all", label: "All actions" }, ...actions.map((a) => ({ value: a, label: a }))]}
          count={filtered.length} empty={filtered.length === 0}
        >
          <thead>
            <tr className="border-b border-border">
              <th className={thCls}>When</th><th className={thCls}>Actor</th><th className={thCls}>Role</th>
              <th className={thCls}>Action</th><th className={thCls}>Details</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((e) => (
              <tr key={e.id} className="border-b border-border last:border-0 hover:bg-surface-warm/50">
                <td className={tdCls}>{fmtDateTime(e.createdAt)}</td>
                <td className={tdCls}>{e.actorName}</td>
                <td className={tdCls}>{e.actorRole}</td>
                <td className={tdCls}><code className="text-xs">{e.action}</code></td>
                <td className={tdCls}>{e.details}</td>
              </tr>
            ))}
          </tbody>
        </AdminTable>
      )}
    </div>
  );
}
