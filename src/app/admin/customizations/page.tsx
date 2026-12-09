"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import AdminTable from "@/components/admin/AdminTable";
import Modal from "@/components/Modal";
import { api } from "@/lib/client-api";
import { fmtDate, fmtDateTime, ghs } from "@/lib/format";
import { toast } from "@/components/Toast";
import { ErrorNote, PageHead, StatusBadge, btnDanger, btnGhost, btnPrimary, inputCls, labelCls, tdCls, thCls } from "@/components/admin/StatCard";

type Customization = {
  id: string; ref: string; customerId: string; entitlementId: string; patternId: string; patternName: string;
  colours: Record<string, string>; combinations: { id: string; name: string; colours: Record<string, string> }[];
  activeCombinationId: string | null; status: "draft" | "in-progress" | "submitted" | "approved" | "rejected";
  adminNote: string; createdAt: string; updatedAt: string;
};
type Entitlement = {
  id: string; customerId: string; status: string; pathway: string; paymentId: string | null; bookingId: string | null;
  history: { at: string; from: string | null; to: string; note: string }[]; createdAt: string; updatedAt: string;
};
type Request = {
  id: string; customerId: string; customizationId: string | null; description: string; status: string;
  adminComment: string; paymentRequired: boolean; paymentAmount: number; paymentId: string | null;
  newEntitlementId: string | null; createdAt: string; updatedAt: string;
};

function Swatches({ colours }: { colours: Record<string, string> }) {
  const entries = Object.entries(colours);
  if (entries.length === 0) return <span className="text-muted">No colours chosen yet.</span>;
  return (
    <span className="flex flex-wrap gap-2">
      {entries.map(([region, hex]) => (
        <span key={region} className="inline-flex items-center gap-1.5 text-xs" title={`${region}: ${hex}`}>
          <span className="inline-block h-5 w-5 rounded-full border border-border" style={{ backgroundColor: hex }} />
          {region} {hex}
        </span>
      ))}
    </span>
  );
}

export default function AdminCustomizationsPage() {
  const [tab, setTab] = useState<"submissions" | "entitlements" | "requests">("submissions");
  const [customizations, setCustomizations] = useState<Customization[]>([]);
  const [entitlements, setEntitlements] = useState<Entitlement[]>([]);
  const [requests, setRequests] = useState<Request[]>([]);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Customization | null>(null);
  const [adminNote, setAdminNote] = useState("");
  const [review, setReview] = useState<Request | null>(null);
  const [reviewComment, setReviewComment] = useState("");
  const [paymentRequired, setPaymentRequired] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState(500);
  const [entDetail, setEntDetail] = useState<Entitlement | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const res = await api<{ customizations: Customization[]; entitlements: Entitlement[]; additionalRequests: Request[] }>(
        "/api/admin/customizations",
      );
      setCustomizations(res.customizations);
      setEntitlements(res.entitlements);
      setRequests(res.additionalRequests);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load customizations.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const filteredCustom = customizations.filter(
    (c) =>
      (statusFilter === "all" || c.status === statusFilter) &&
      (!q || `${c.ref} ${c.patternName} ${c.customerId}`.toLowerCase().includes(q.toLowerCase())),
  );
  const filteredEnt = entitlements.filter(
    (e) => (statusFilter === "all" || e.status === statusFilter) && (!q || `${e.id} ${e.customerId}`.toLowerCase().includes(q.toLowerCase())),
  );
  const filteredReq = requests.filter(
    (r) => (statusFilter === "all" || r.status === statusFilter) && (!q || `${r.id} ${r.customerId} ${r.description}`.toLowerCase().includes(q.toLowerCase())),
  );

  function openCustom(c: Customization) {
    setSelected(c);
    setAdminNote(c.adminNote);
  }

  async function reviewCustom(c: Customization, status: "approved" | "rejected") {
    try {
      const res = await api<{ customization: Customization }>(`/api/admin/customizations/${c.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status, adminNote }),
      });
      setCustomizations((prev) => prev.map((x) => (x.id === c.id ? res.customization : x)));
      setSelected(res.customization);
      toast(`Design ${status}.`);
    } catch (e) {
      toast(e instanceof Error ? e.message : "Could not update the submission.");
    }
  }

  async function saveNote(c: Customization) {
    try {
      const res = await api<{ customization: Customization }>(`/api/admin/customizations/${c.id}`, {
        method: "PATCH",
        body: JSON.stringify({ adminNote }),
      });
      setCustomizations((prev) => prev.map((x) => (x.id === c.id ? res.customization : x)));
      toast("Note saved.");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Could not save the note.");
    }
  }

  async function entitlementAction(ent: Entitlement, action: "activate" | "revoke") {
    try {
      const res = await api<{ entitlement: Entitlement }>(`/api/admin/entitlements/${ent.id}`, {
        method: "PATCH",
        body: JSON.stringify({ action }),
      });
      setEntitlements((prev) => prev.map((x) => (x.id === ent.id ? res.entitlement : x)));
      setEntDetail(res.entitlement);
      toast(`Entitlement ${action === "activate" ? "activated" : "revoked"}.`);
    } catch (e) {
      toast(e instanceof Error ? e.message : "Could not update the entitlement.");
    }
  }

  function openReview(r: Request) {
    setReview(r);
    setReviewComment(r.adminComment);
    setPaymentRequired(r.paymentRequired);
    setPaymentAmount(r.paymentAmount || 500);
  }

  async function decideRequest(r: Request, action: "approve" | "reject") {
    try {
      const res = await api<{ request: Request }>(`/api/admin/additional-requests/${r.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          action,
          adminComment: reviewComment,
          paymentRequired: action === "approve" ? paymentRequired : false,
          paymentAmount: action === "approve" && paymentRequired ? paymentAmount : 0,
        }),
      });
      setRequests((prev) => prev.map((x) => (x.id === r.id ? res.request : x)));
      setReview(res.request);
      toast(action === "approve" ? "Request approved." : "Request rejected.");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Could not decide the request.");
    }
  }

  async function grantRequest(r: Request) {
    try {
      const res = await api<{ request: Request }>(`/api/admin/additional-requests/${r.id}/grant`, { method: "POST" });
      setRequests((prev) => prev.map((x) => (x.id === r.id ? res.request : x)));
      setReview(res.request);
      toast(`Entitlement granted (${res.request.newEntitlementId}).`);
      await load();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Could not grant the entitlement.");
    }
  }

  const statusOptions =
    tab === "submissions"
      ? ["draft", "in-progress", "submitted", "approved", "rejected"]
      : tab === "entitlements"
        ? ["not-activated", "available", "in-progress", "submitted", "used", "expired", "revoked"]
        : ["pending-review", "approved", "rejected", "awaiting-payment", "payment-confirmed", "activated", "completed"];

  return (
    <div>
      <PageHead title="Customizations" intro="Submitted designs and colour choices, entitlement management and additional customization requests." />
      <ErrorNote message={error} />
      <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Customization sections">
        {(["submissions", "entitlements", "requests"] as const).map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            onClick={() => { setTab(t); setStatusFilter("all"); }}
            className={`rounded-full px-4 py-2 text-[13px] font-medium ${tab === t ? "bg-ink text-bg" : "border border-border bg-surface"}`}
          >
            {t === "submissions" ? `Submissions (${customizations.length})` : t === "entitlements" ? `Entitlements (${entitlements.length})` : `Additional requests (${requests.length})`}
          </button>
        ))}
      </div>

      {loading ? <p className="text-[13px] text-muted">Loading…</p> : null}

      {tab === "submissions" && !loading ? (
        <AdminTable
          search={q} onSearch={setQ} searchPlaceholder="Search by reference, pattern or customer…"
          filterLabel="Status" filterValue={statusFilter} onFilterChange={setStatusFilter}
          filterOptions={[{ value: "all", label: "All statuses" }, ...statusOptions.map((s) => ({ value: s, label: s.replace(/-/g, " ") }))]}
          count={filteredCustom.length} empty={filteredCustom.length === 0}
        >
          <thead>
            <tr className="border-b border-border">
              <th className={thCls}>Reference</th><th className={thCls}>Pattern</th><th className={thCls}>Colours</th>
              <th className={thCls}>Status</th><th className={thCls}>Submitted</th><th className={thCls} />
            </tr>
          </thead>
          <tbody>
            {filteredCustom.map((c) => (
              <tr key={c.id} className="border-b border-border last:border-0 hover:bg-surface-warm/50">
                <td className={tdCls}>
                  <button type="button" onClick={() => openCustom(c)} className="font-medium underline decoration-accent underline-offset-2">{c.ref}</button>
                  <span className="block text-xs text-muted">Entitlement {c.entitlementId}</span>
                </td>
                <td className={tdCls}>{c.patternName}</td>
                <td className={tdCls}><Swatches colours={c.colours} /></td>
                <td className={tdCls}><StatusBadge status={c.status} /></td>
                <td className={tdCls}>{fmtDate(c.createdAt)}</td>
                <td className={tdCls}><button type="button" onClick={() => openCustom(c)} className={btnGhost}>Review</button></td>
              </tr>
            ))}
          </tbody>
        </AdminTable>
      ) : null}

      {tab === "entitlements" && !loading ? (
        <AdminTable
          search={q} onSearch={setQ} searchPlaceholder="Search by entitlement or customer…"
          filterLabel="Status" filterValue={statusFilter} onFilterChange={setStatusFilter}
          filterOptions={[{ value: "all", label: "All statuses" }, ...statusOptions.map((s) => ({ value: s, label: s.replace(/-/g, " ") }))]}
          count={filteredEnt.length} empty={filteredEnt.length === 0}
        >
          <thead>
            <tr className="border-b border-border">
              <th className={thCls}>Entitlement</th><th className={thCls}>Customer</th><th className={thCls}>Pathway</th>
              <th className={thCls}>Status</th><th className={thCls}>Updated</th><th className={thCls} />
            </tr>
          </thead>
          <tbody>
            {filteredEnt.map((e) => (
              <tr key={e.id} className="border-b border-border last:border-0 hover:bg-surface-warm/50">
                <td className={tdCls}><span className="font-medium">{e.id}</span></td>
                <td className={tdCls}>{e.customerId}</td>
                <td className={tdCls}>{e.pathway}</td>
                <td className={tdCls}><StatusBadge status={e.status} /></td>
                <td className={tdCls}>{fmtDate(e.updatedAt)}</td>
                <td className={tdCls}>
                  <span className="flex gap-1">
                    <button type="button" onClick={() => setEntDetail(e)} className={btnGhost}>History</button>
                    {e.status !== "available" && e.status !== "used" ? (
                      <button type="button" onClick={() => entitlementAction(e, "activate")} className={btnPrimary}>Activate</button>
                    ) : null}
                    {e.status !== "revoked" ? (
                      <button type="button" onClick={() => entitlementAction(e, "revoke")} className={btnDanger}>Revoke</button>
                    ) : null}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </AdminTable>
      ) : null}

      {tab === "requests" && !loading ? (
        <AdminTable
          search={q} onSearch={setQ} searchPlaceholder="Search requests…"
          filterLabel="Status" filterValue={statusFilter} onFilterChange={setStatusFilter}
          filterOptions={[{ value: "all", label: "All statuses" }, ...statusOptions.map((s) => ({ value: s, label: s.replace(/-/g, " ") }))]}
          count={filteredReq.length} empty={filteredReq.length === 0}
        >
          <thead>
            <tr className="border-b border-border">
              <th className={thCls}>Request</th><th className={thCls}>Customer</th><th className={thCls}>Description</th>
              <th className={thCls}>Payment</th><th className={thCls}>Status</th><th className={thCls} />
            </tr>
          </thead>
          <tbody>
            {filteredReq.map((r) => (
              <tr key={r.id} className="border-b border-border last:border-0 hover:bg-surface-warm/50">
                <td className={tdCls}><span className="font-medium">{r.id}</span><span className="block text-xs text-muted">{fmtDate(r.createdAt)}</span></td>
                <td className={tdCls}>{r.customerId}</td>
                <td className={tdCls}><span className="line-clamp-2 max-w-72">{r.description}</span></td>
                <td className={tdCls}>{r.paymentRequired ? ghs(r.paymentAmount) : "Not required"}</td>
                <td className={tdCls}><StatusBadge status={r.status} /></td>
                <td className={tdCls}>
                  <span className="flex gap-1">
                    <button type="button" onClick={() => openReview(r)} className={btnGhost}>Review</button>
                    {(r.status === "approved" || r.status === "payment-confirmed") ? (
                      <button type="button" onClick={() => grantRequest(r)} className={btnPrimary}>Grant entitlement</button>
                    ) : null}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </AdminTable>
      ) : null}

      <Modal open={selected !== null} onClose={() => setSelected(null)} title={selected ? `Design ${selected.ref}` : "Design"} wide>
        {selected ? (
          <div className="space-y-4 text-[13px]">
            <p><span className="text-muted">Pattern:</span> <Link href="/customize" className="font-medium underline decoration-accent underline-offset-2">{selected.patternName}</Link> · <span className="text-muted">Customer:</span> <Link href="/admin/customers" className="font-medium underline decoration-accent underline-offset-2">{selected.customerId}</Link> · <span className="text-muted">Entitlement:</span> {selected.entitlementId} (see Entitlements tab)</p>
            <p><span className="text-muted">Status:</span> <StatusBadge status={selected.status} /> · <span className="text-muted">Submitted:</span> {fmtDateTime(selected.createdAt)}</p>
            <div>
              <h3 className="font-display text-base font-bold">Colours chosen</h3>
              <div className="mt-1"><Swatches colours={selected.colours} /></div>
              <p className="mt-1 text-xs text-muted">Preview is a guide, not a colour-matched proof; accuracy depends on supplied artwork quality.</p>
            </div>
            {selected.combinations.length > 0 ? (
              <div>
                <h3 className="font-display text-base font-bold">Colour combinations</h3>
                <ul className="mt-1 space-y-2">
                  {selected.combinations.map((cb) => (
                    <li key={cb.id} className="flex flex-wrap items-center gap-2 rounded-lg bg-surface-warm px-3 py-2">
                      <span className="font-medium">{cb.name}</span>
                      {cb.id === selected.activeCombinationId ? <span className="rounded-full bg-green/10 px-2 py-0.5 text-xs font-semibold text-green">Active</span> : null}
                      <Swatches colours={cb.colours} />
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            <div>
              <label className={labelCls} htmlFor="cu-note">Admin note</label>
              <textarea id="cu-note" rows={2} className={inputCls} value={adminNote} onChange={(e) => setAdminNote(e.target.value)} />
              <button type="button" onClick={() => saveNote(selected)} className={`${btnGhost} mt-2`}>Save note</button>
            </div>
            {selected.status === "submitted" ? (
              <div className="flex gap-2 border-t border-border pt-4">
                <button type="button" onClick={() => reviewCustom(selected, "approved")} className={btnPrimary}>Approve submission</button>
                <button type="button" onClick={() => reviewCustom(selected, "rejected")} className={btnDanger}>Reject submission</button>
              </div>
            ) : (
              <p className="text-xs text-muted">Only a submitted design can be approved or rejected.</p>
            )}
          </div>
        ) : null}
      </Modal>

      <Modal open={entDetail !== null} onClose={() => setEntDetail(null)} title={entDetail ? `Entitlement ${entDetail.id}` : "Entitlement"} wide>
        {entDetail ? (
          <div className="space-y-3 text-[13px]">
            <p><StatusBadge status={entDetail.status} /> <span className="text-muted">· {entDetail.pathway} · customer </span><Link href="/admin/customers" className="font-medium underline decoration-accent underline-offset-2">{entDetail.customerId}</Link>{entDetail.paymentId ? (<span className="text-muted"> · payment <Link href="/admin/payments" className="font-medium underline decoration-accent underline-offset-2">{entDetail.paymentId}</Link></span>) : null}</p>
            <h3 className="font-display text-base font-bold">Usage history</h3>
            {entDetail.history.length === 0 ? <p className="text-muted">No history recorded.</p> : (
              <ul className="divide-y divide-border">
                {entDetail.history.map((h, i) => (
                  <li key={`${h.at}-${i}`} className="py-2">
                    <span className="font-medium">{h.from ?? "—"} → {h.to}</span>
                    <span className="block text-xs text-muted">{fmtDateTime(h.at)} — {h.note}</span>
                  </li>
                ))}
              </ul>
            )}
            <div className="flex gap-2 pt-2">
              {entDetail.status !== "available" && entDetail.status !== "used" ? (
                <button type="button" onClick={() => entitlementAction(entDetail, "activate")} className={btnPrimary}>Activate</button>
              ) : null}
              {entDetail.status !== "revoked" ? (
                <button type="button" onClick={() => entitlementAction(entDetail, "revoke")} className={btnDanger}>Revoke</button>
              ) : null}
            </div>
          </div>
        ) : null}
      </Modal>

      <Modal open={review !== null} onClose={() => setReview(null)} title={review ? `Request ${review.id}` : "Request"} wide>
        {review ? (
          <div className="space-y-4 text-[13px]">
            <p><span className="text-muted">Customer:</span> <Link href="/admin/customers" className="font-medium underline decoration-accent underline-offset-2">{review.customerId}</Link> · <span className="text-muted">Status:</span> <StatusBadge status={review.status} /></p>
            <p><span className="text-muted">Previous design:</span> {review.customizationId ? <Link href={`/customize/${review.customizationId}`} className="font-medium underline decoration-accent underline-offset-2">{review.customizationId}</Link> : "None"}</p>
            <div>
              <h3 className="font-display text-base font-bold">Description</h3>
              <p className="mt-1 whitespace-pre-wrap rounded-lg bg-surface-warm p-3">{review.description}</p>
            </div>
            {review.status === "pending-review" ? (
              <>
                <div>
                  <label className={labelCls} htmlFor="ar-comment">Reason / comment (recorded)</label>
                  <textarea id="ar-comment" rows={3} className={inputCls} value={reviewComment} onChange={(e) => setReviewComment(e.target.value)} />
                </div>
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={paymentRequired} onChange={(e) => setPaymentRequired(e.target.checked)} />
                  Payment required before granting
                </label>
                {paymentRequired ? (
                  <div>
                    <label className={labelCls} htmlFor="ar-amount">Payment amount (GH₵)</label>
                    <input id="ar-amount" type="number" min={0} className={inputCls} value={paymentAmount} onChange={(e) => setPaymentAmount(Number(e.target.value))} />
                  </div>
                ) : null}
                <div className="flex gap-2 border-t border-border pt-4">
                  <button type="button" onClick={() => decideRequest(review, "approve")} className={btnPrimary}>
                    Approve{ paymentRequired ? ` — ${ghs(paymentAmount)} required` : " — no payment"}
                  </button>
                  <button type="button" onClick={() => decideRequest(review, "reject")} className={btnDanger}>Reject</button>
                </div>
              </>
            ) : (
              <>
                {review.adminComment ? <p><span className="text-muted">Admin comment:</span> {review.adminComment}</p> : null}
                <p><span className="text-muted">Payment:</span> {review.paymentRequired ? `${ghs(review.paymentAmount)} required` : "Not required"}{review.paymentId ? (<span className="text-muted"> · payment <Link href="/admin/payments" className="font-medium underline decoration-accent underline-offset-2">{review.paymentId}</Link></span>) : ""}</p>
                {review.newEntitlementId ? <p><span className="text-muted">New entitlement:</span> {review.newEntitlementId}</p> : null}
                {(review.status === "approved" || review.status === "payment-confirmed") ? (
                  <button type="button" onClick={() => grantRequest(review)} className={btnPrimary}>
                    Grant entitlement{review.status === "payment-confirmed" ? " (payment confirmed)" : ""}
                  </button>
                ) : null}
                {review.status === "awaiting-payment" ? <p className="text-xs text-muted">Waiting for the customer to pay. The grant button appears once payment is confirmed.</p> : null}
              </>
            )}
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
