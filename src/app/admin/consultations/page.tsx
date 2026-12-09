"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import AdminTable from "@/components/admin/AdminTable";
import Modal from "@/components/Modal";
import { api } from "@/lib/client-api";
import { fmtDateTime } from "@/lib/format";
import { toast } from "@/components/Toast";
import { ErrorNote, PageHead, StatusBadge, btnDanger, btnGhost, btnPrimary, cardCls, inputCls, labelCls, tdCls, thCls } from "@/components/admin/StatCard";

type Booking = {
  id: string; ref: string; customerName: string; customerEmail: string; customerPhone: string;
  date: string; time: string; requirements: string; designId: string | null;
  status: "pending-confirmation" | "confirmed" | "rescheduled" | "completed" | "cancelled";
  internalNotes: string; createdAt: string; updatedAt: string;
};
type Slot = { id: string; date: string; time: string; available: boolean };

const STATUSES = ["pending-confirmation", "confirmed", "rescheduled", "completed", "cancelled"];

export default function AdminConsultationsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [status, setStatus] = useState("all");
  const [q, setQ] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Booking | null>(null);
  const [notes, setNotes] = useState("");
  const [newDate, setNewDate] = useState("");
  const [newTime, setNewTime] = useState("10:00");
  const [rescheduleDate, setRescheduleDate] = useState("");
  const [rescheduleTime, setRescheduleTime] = useState("");

  const load = useCallback(async () => {
    setError(null);
    try {
      const params = new URLSearchParams();
      if (status !== "all") params.set("status", status);
      const res = await api<{ bookings: Booking[]; availability: Slot[] }>(`/api/admin/bookings?${params}`);
      setBookings(res.bookings);
      setSlots(res.availability);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load consultations.");
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => { load(); }, [load]);

  const filtered = bookings.filter(
    (b) => !q || `${b.ref} ${b.customerName} ${b.customerEmail} ${b.customerPhone}`.toLowerCase().includes(q.toLowerCase()),
  );
  const freeSlots = slots.filter((s) => s.available);
  const upcoming = slots.filter((s) => s.available && new Date(`${s.date}T${s.time}`) >= new Date()).slice(0, 30);

  async function addSlot(e: FormEvent) {
    e.preventDefault();
    if (!newDate) return;
    try {
      const res = await api<{ slot: Slot }>("/api/admin/bookings", {
        method: "POST",
        body: JSON.stringify({ date: newDate, time: newTime }),
      });
      setSlots((prev) => [...prev, res.slot].sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)));
      toast(`Slot added: ${newDate} ${newTime}.`);
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not add the slot.");
    }
  }

  async function deleteSlot(slot: Slot) {
    if (!confirm(`Delete the free slot ${slot.date} ${slot.time}?`)) return;
    try {
      await api(`/api/admin/bookings/${slot.id}?kind=slot`, { method: "DELETE" });
      setSlots((prev) => prev.filter((s) => s.id !== slot.id));
      toast("Slot deleted.");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Could not delete the slot.");
    }
  }

  async function patchBooking(b: Booking, body: Record<string, unknown>) {
    try {
      const res = await api<{ booking: Booking }>(`/api/admin/bookings/${b.id}`, { method: "PATCH", body: JSON.stringify(body) });
      setBookings((prev) => prev.map((x) => (x.id === b.id ? res.booking : x)));
      setSelected(res.booking);
      setNotes(res.booking.internalNotes);
      toast(`Booking ${res.booking.ref} updated.`);
    } catch (e) {
      toast(e instanceof Error ? e.message : "Could not update the booking.");
    }
  }

  function openDetail(b: Booking) {
    setSelected(b);
    setNotes(b.internalNotes);
    setRescheduleDate(b.date);
    setRescheduleTime(b.time);
  }

  return (
    <div>
      <PageHead title="Consultations" intro="Availability calendar, booking overview and internal notes. Confirm, reschedule or cancel bookings." />
      <ErrorNote message={error} />

      <section className={`${cardCls} mb-6`}>
        <h2 className="mb-3 font-display text-lg font-bold">Availability calendar</h2>
        <form onSubmit={addSlot} className="mb-4 flex flex-wrap items-end gap-3 text-[13px]">
          <div>
            <label className={labelCls} htmlFor="slot-date">Date</label>
            <input id="slot-date" type="date" className={inputCls} value={newDate} onChange={(e) => setNewDate(e.target.value)} required />
          </div>
          <div>
            <label className={labelCls} htmlFor="slot-time">Time</label>
            <input id="slot-time" type="time" className={inputCls} value={newTime} onChange={(e) => setNewTime(e.target.value)} required />
          </div>
          <button type="submit" className={btnPrimary}>Create slot</button>
          <span className="text-xs text-muted">{freeSlots.length} free slots in total.</span>
        </form>
        {upcoming.length === 0 ? (
          <p className="text-[13px] text-muted">No upcoming free slots. Create dates and time slots above.</p>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {upcoming.map((s) => (
              <li key={s.id} className="flex items-center gap-2 rounded-full border border-border bg-surface-warm px-3 py-1 text-xs">
                {s.date} · {s.time}
                <button type="button" aria-label={`Delete slot ${s.date} ${s.time}`} onClick={() => deleteSlot(s)} className="font-bold text-danger">
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {loading ? (
        <p className="text-[13px] text-muted">Loading bookings…</p>
      ) : (
        <AdminTable
          search={q}
          onSearch={setQ}
          searchPlaceholder="Search by reference, name or contact…"
          filterLabel="Status"
          filterValue={status}
          onFilterChange={setStatus}
          filterOptions={[{ value: "all", label: "All statuses" }, ...STATUSES.map((s) => ({ value: s, label: s.replace(/-/g, " ") }))]}
          count={filtered.length}
          empty={filtered.length === 0}
        >
          <thead>
            <tr className="border-b border-border">
              <th className={thCls}>Reference</th>
              <th className={thCls}>Customer</th>
              <th className={thCls}>Date &amp; time</th>
              <th className={thCls}>Status</th>
              <th className={thCls}>Requirements</th>
              <th className={thCls} />
            </tr>
          </thead>
          <tbody>
            {filtered.map((b) => (
              <tr key={b.id} className="border-b border-border last:border-0 hover:bg-surface-warm/50">
                <td className={tdCls}>
                  <button type="button" onClick={() => openDetail(b)} className="font-medium underline decoration-accent underline-offset-2">
                    {b.ref}
                  </button>
                </td>
                <td className={tdCls}>
                  {b.customerName}
                  <span className="block text-xs text-muted">{b.customerEmail} · {b.customerPhone}</span>
                </td>
                <td className={tdCls}>{b.date} · {b.time}</td>
                <td className={tdCls}><StatusBadge status={b.status} /></td>
                <td className={tdCls}><span className="line-clamp-2 max-w-56">{b.requirements}</span></td>
                <td className={tdCls}>
                  <button type="button" onClick={() => openDetail(b)} className={btnGhost}>View</button>
                </td>
              </tr>
            ))}
          </tbody>
        </AdminTable>
      )}

      <Modal open={selected !== null} onClose={() => setSelected(null)} title={selected ? `Booking ${selected.ref}` : "Booking"} wide>
        {selected ? (
          <div className="space-y-4 text-[13px]">
            <div className="grid gap-2 sm:grid-cols-2">
              <p><span className="text-muted">Customer:</span> <Link href="/admin/customers" className="font-medium underline decoration-accent underline-offset-2">{selected.customerName}</Link></p>
              <p><span className="text-muted">Contact:</span> {selected.customerEmail} · {selected.customerPhone}</p>
              <p><span className="text-muted">When:</span> {selected.date} · {selected.time}</p>
              <p><span className="text-muted">Status:</span> <StatusBadge status={selected.status} /></p>
              <p><span className="text-muted">Design:</span> {selected.designId ? <Link href={`/customize/${selected.designId}`} className="font-medium underline decoration-accent underline-offset-2">{selected.designId}</Link> : "None chosen"}</p>
              <p><span className="text-muted">Booked:</span> {fmtDateTime(selected.createdAt)}</p>
            </div>
            <div>
              <h3 className="font-display text-base font-bold">Requirements</h3>
              <p className="mt-1 whitespace-pre-wrap rounded-lg bg-surface-warm p-3">{selected.requirements || "No requirements given."}</p>
            </div>
            <div>
              <label className={labelCls} htmlFor="bk-notes">Internal notes</label>
              <textarea id="bk-notes" rows={3} className={inputCls} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Notes only staff can see…" />
              <button type="button" onClick={() => patchBooking(selected, { internalNotes: notes })} className={`${btnGhost} mt-2`}>
                Save notes
              </button>
            </div>
            <div className="rounded-lg border border-border p-3">
              <h3 className="font-display text-base font-bold">Reschedule</h3>
              <p className="mb-2 text-xs text-muted">Pick an existing free slot — the booking moves and its status becomes “rescheduled”.</p>
              <div className="flex flex-wrap items-end gap-2">
                <select aria-label="New date" className={inputCls} style={{ width: "auto" }} value={rescheduleDate} onChange={(e) => setRescheduleDate(e.target.value)}>
                  {[...new Set(freeSlots.map((s) => s.date))].map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
                <select aria-label="New time" className={inputCls} style={{ width: "auto" }} value={rescheduleTime} onChange={(e) => setRescheduleTime(e.target.value)}>
                  {freeSlots.filter((s) => s.date === rescheduleDate).map((s) => <option key={s.id} value={s.time}>{s.time}</option>)}
                </select>
                <button
                  type="button"
                  className={btnPrimary}
                  disabled={!freeSlots.some((s) => s.date === rescheduleDate && s.time === rescheduleTime)}
                  onClick={() => patchBooking(selected, { date: rescheduleDate, time: rescheduleTime })}
                >
                  Reschedule
                </button>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 border-t border-border pt-4">
              <button type="button" disabled={selected.status === "confirmed"} onClick={() => patchBooking(selected, { status: "confirmed" })} className={btnPrimary}>Confirm</button>
              <button type="button" disabled={selected.status === "completed"} onClick={() => patchBooking(selected, { status: "completed" })} className={btnGhost}>Mark completed</button>
              <button type="button" disabled={selected.status === "cancelled"} onClick={() => patchBooking(selected, { status: "cancelled" })} className={btnDanger}>Cancel booking</button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
