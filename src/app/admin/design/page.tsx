"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import AdminTable from "@/components/admin/AdminTable";
import Modal from "@/components/Modal";
import { api } from "@/lib/client-api";
import { fmtDateTime } from "@/lib/format";
import { toast } from "@/components/Toast";
import { Badge, ErrorNote, PageHead, btnGhost, btnPrimary, cardCls, inputCls, labelCls, tdCls, thCls } from "@/components/admin/StatCard";

type Asset = {
  id: string; name: string; patternId: string | null; kind: "original" | "preview";
  path: string; watermarked: boolean; createdAt: string;
};
type Protection = { watermarkEnabled: boolean; watermarkText: string; rightClickDisabled: boolean };
type AuditEntry = { id: string; actorName: string; actorRole: string; action: string; details: string; createdAt: string };

const SECURITY_ACTIONS = ["design-asset", "settings.update", "security", "entitlement", "customer.status"];

export default function AdminDesignPage() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [protection, setProtection] = useState<Protection | null>(null);
  const [audit, setAudit] = useState<AuditEntry[]>([]);
  const [q, setQ] = useState("");
  const [kindFilter, setKindFilter] = useState("all");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState("");
  const [newKind, setNewKind] = useState<"original" | "preview">("original");
  const [newPath, setNewPath] = useState("");
  const [watermarkText, setWatermarkText] = useState("");
  const [watermarkEnabled, setWatermarkEnabled] = useState(true);
  const [selected, setSelected] = useState<Asset | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const [a, au] = await Promise.all([
        api<{ assets: Asset[]; protection: Protection }>("/api/admin/design-assets"),
        api<{ entries: AuditEntry[] }>("/api/admin/audit"),
      ]);
      setAssets(a.assets);
      setProtection(a.protection);
      setWatermarkEnabled(a.protection.watermarkEnabled);
      setWatermarkText(a.protection.watermarkText);
      setAudit(au.entries);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load design assets.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = assets.filter(
    (a) =>
      (kindFilter === "all" || a.kind === kindFilter) &&
      (!q || `${a.name} ${a.patternId ?? ""}`.toLowerCase().includes(q.toLowerCase())),
  );
  const securityLog = audit.filter((e) =>
    SECURITY_ACTIONS.some((prefix) => e.action.startsWith(prefix) || e.action.includes("security")),
  );

  async function addAsset(e: FormEvent) {
    e.preventDefault();
    try {
      const res = await api<{ asset: Asset }>("/api/admin/design-assets", {
        method: "POST",
        body: JSON.stringify({ name: newName, kind: newKind, path: newPath || undefined }),
      });
      setAssets((prev) => [res.asset, ...prev]);
      setNewName("");
      setNewPath("");
      toast("Design asset record added (metadata only in demo).");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not add the asset.");
    }
  }

  async function toggleWatermark(a: Asset) {
    try {
      const res = await api<{ asset: Asset }>(`/api/admin/design-assets/${a.id}`, {
        method: "PATCH",
        body: JSON.stringify({ watermarked: !a.watermarked }),
      });
      setAssets((prev) => prev.map((x) => (x.id === a.id ? res.asset : x)));
      toast(res.asset.watermarked ? "Asset marked watermarked." : "Watermark flag removed.");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Could not update the asset.");
    }
  }

  async function saveWatermarkConfig(e: FormEvent) {
    e.preventDefault();
    try {
      await api("/api/admin/settings", {
        method: "PUT",
        body: JSON.stringify({
          settings: { designProtection: { watermarkEnabled, watermarkText } },
        }),
      });
      setProtection((prev) => (prev ? { ...prev, watermarkEnabled, watermarkText } : prev));
      toast("Watermark config saved.");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not save watermark config — only the Super Administrator can change settings.");
    }
  }

  return (
    <div>
      <PageHead title="Design & Security" intro="Protected artwork, watermark configuration, access permissions and security-sensitive activity." />
      <ErrorNote message={error} />

      <section className={`${cardCls} mb-6`}>
        <h2 className="mb-2 font-display text-lg font-bold">Access permissions</h2>
        <ul className="list-disc space-y-1 pl-5 text-[13px] text-muted">
          <li>Original artwork lives in <code>data/protected/</code> and is never served publicly or linked from the website.</li>
          <li>Previews are served only through an authorized API route, watermarked, with a right-click deterrent on the preview.</li>
          <li>Only admins with Design &amp; Security access (Super Administrator, Product / Content Manager view, Customization Manager view) can see this page.</li>
          <li>Honest note: screenshots and screen recording cannot be prevented.</li>
        </ul>
        {protection ? (
          <p className="mt-2 text-[13px]">
            Right-click deterrent: <strong>{protection.rightClickDisabled ? "on" : "off"}</strong> · Watermark:{" "}
            <strong>{protection.watermarkEnabled ? "on" : "off"}</strong> — change the deterrent in Settings (Super Administrator only).
          </p>
        ) : null}
      </section>

      <section className={`${cardCls} mb-6`}>
        <h2 className="mb-3 font-display text-lg font-bold">Watermark config</h2>
        <form onSubmit={saveWatermarkConfig} className="flex flex-wrap items-end gap-3 text-[13px]">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={watermarkEnabled} onChange={(e) => setWatermarkEnabled(e.target.checked)} />
            Watermark enabled
          </label>
          <div className="min-w-56 flex-1">
            <label className={labelCls} htmlFor="wm-text">Watermark text</label>
            <input id="wm-text" className={inputCls} value={watermarkText} onChange={(e) => setWatermarkText(e.target.value)} />
          </div>
          <button type="submit" className={btnPrimary}>Save watermark</button>
        </form>
      </section>

      {loading ? (
        <p className="text-[13px] text-muted">Loading assets…</p>
      ) : (
        <>
          <AdminTable
            search={q} onSearch={setQ} searchPlaceholder="Search assets…"
            filterLabel="Kind" filterValue={kindFilter} onFilterChange={setKindFilter}
            filterOptions={[
              { value: "all", label: "All kinds" },
              { value: "original", label: "Originals" },
              { value: "preview", label: "Previews" },
            ]}
            count={filtered.length} empty={filtered.length === 0}
          >
            <thead>
              <tr className="border-b border-border">
                <th className={thCls}>Asset</th><th className={thCls}>Kind</th><th className={thCls}>Pattern</th>
                <th className={thCls}>Watermarked</th><th className={thCls}>Storage</th><th className={thCls} />
              </tr>
            </thead>
            <tbody>
              {filtered.map((a) => (
                <tr key={a.id} className="border-b border-border last:border-0 hover:bg-surface-warm/50">
                  <td className={tdCls}>
                    <button type="button" onClick={() => setSelected(a)} className="font-medium underline decoration-accent underline-offset-2">
                      {a.name}
                    </button>
                  </td>
                  <td className={tdCls}>
                    {a.kind === "original" ? <Badge tone="red">Original — protected</Badge> : <Badge tone="blue">Preview</Badge>}
                  </td>
                  <td className={tdCls}>{a.patternId ?? "—"}</td>
                  <td className={tdCls}>{a.watermarked ? <Badge tone="green">Yes</Badge> : <Badge tone="grey">No</Badge>}</td>
                  <td className={tdCls}><code className="text-xs text-muted">{a.path}</code></td>
                  <td className={tdCls}>
                    <span className="flex gap-1">
                      <button type="button" onClick={() => setSelected(a)} className={btnGhost}>View</button>
                      <button type="button" onClick={() => toggleWatermark(a)} className={btnGhost}>
                        {a.watermarked ? "Remove watermark flag" : "Mark watermarked"}
                      </button>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </AdminTable>

          <section className={`${cardCls} mt-6`}>
            <h2 className="mb-3 font-display text-lg font-bold">Add asset record (metadata only in demo)</h2>
            <form onSubmit={addAsset} className="flex flex-wrap items-end gap-3 text-[13px]">
              <div className="min-w-52 flex-1">
                <label className={labelCls} htmlFor="da-name">Asset name</label>
                <input id="da-name" className={inputCls} value={newName} onChange={(e) => setNewName(e.target.value)} required />
              </div>
              <div>
                <label className={labelCls} htmlFor="da-kind">Kind</label>
                <select id="da-kind" className={inputCls} value={newKind} onChange={(e) => setNewKind(e.target.value as "original" | "preview")}>
                  <option value="original">Original</option>
                  <option value="preview">Preview</option>
                </select>
              </div>
              <div className="min-w-52 flex-1">
                <label className={labelCls} htmlFor="da-path">Path (optional)</label>
                <input id="da-path" className={inputCls} value={newPath} onChange={(e) => setNewPath(e.target.value)} placeholder="data/protected/original-….svg" />
              </div>
              <button type="submit" className={btnPrimary}>Add asset</button>
            </form>
            <p className="mt-2 text-xs text-muted">Real file upload needs multipart handling — in the demo, the record points at the protected path and the file is placed there by the studio.</p>
          </section>

          <section className={`${cardCls} mt-6`}>
            <h2 className="mb-3 font-display text-lg font-bold">Security-sensitive activity</h2>
            {securityLog.length === 0 ? (
              <p className="text-[13px] text-muted">No security-sensitive entries yet.</p>
            ) : (
              <ul className="divide-y divide-border text-[13px]">
                {securityLog.slice(0, 20).map((e) => (
                  <li key={e.id} className="py-2">
                    <span className="font-medium">{e.action}</span> — {e.details}
                    <span className="block text-xs text-muted">{e.actorName} ({e.actorRole}) · {fmtDateTime(e.createdAt)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}

      <Modal open={selected !== null} onClose={() => setSelected(null)} title={selected ? selected.name : "Design asset"} wide>
        {selected ? (
          <div className="space-y-4 text-[13px]">
            <div className="grid gap-2 sm:grid-cols-2">
              <p><span className="text-muted">Kind:</span> {selected.kind === "original" ? <Badge tone="red">Original — protected</Badge> : <Badge tone="blue">Preview</Badge>}</p>
              <p><span className="text-muted">Watermarked:</span> {selected.watermarked ? <Badge tone="green">Yes</Badge> : <Badge tone="grey">No</Badge>}</p>
              <p><span className="text-muted">Pattern:</span> {selected.patternId ? <Link href="/customize" className="font-medium underline decoration-accent underline-offset-2">{selected.patternId}</Link> : "—"}</p>
              <p><span className="text-muted">Added:</span> {fmtDateTime(selected.createdAt)}</p>
            </div>
            <p><span className="text-muted">Storage:</span> <code className="text-xs">{selected.path}</code></p>
            <p className="rounded-lg bg-surface-warm p-3 text-xs text-muted">
              {selected.kind === "original"
                ? "Original artwork lives in protected storage and is never served publicly or linked from the website. Screenshots and screen recording cannot be prevented."
                : "Previews are served only through an authorized API route, watermarked, with a right-click deterrent on the preview."}
            </p>
            <div className="flex flex-wrap gap-2 border-t border-border pt-4">
              <button type="button" onClick={() => { toggleWatermark(selected); setSelected((prev) => (prev ? { ...prev, watermarked: !prev.watermarked } : prev)); }} className={btnGhost}>
                {selected.watermarked ? "Remove watermark flag" : "Mark watermarked"}
              </button>
              <Link href="/admin/audit" className={btnGhost}>Audit log →</Link>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
