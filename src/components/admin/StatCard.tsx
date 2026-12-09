import Link from "next/link";
import type { ReactNode } from "react";

/** Shared admin chrome: summary card, status badge, form/button class tokens.
 * SaaS restyle (Dec 2026): quiet chrome, tabular numerals, restrained gold
 * accent reserved for state/meaning, soft shadows, hairline borders.
 * Design system (§2): body/buttons 13px, table text 12px, table headers
 * 10px uppercase, KPI values 20px, card titles 13px. */

export const inputCls =
  "w-full rounded-lg border border-border bg-surface px-3 py-2 text-[13px] text-ink outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/25";
export const selectCls = inputCls;
export const labelCls = "mb-1 block text-[11px] font-semibold uppercase tracking-[0.12em] text-muted";
export const btnPrimary =
  "inline-flex items-center justify-center rounded-lg bg-accent px-4 py-2 text-[13px] font-semibold text-ink shadow-sm transition hover:opacity-90 disabled:opacity-50";
export const btnGhost =
  "inline-flex items-center justify-center rounded-lg border border-border bg-surface px-3 py-2 text-[13px] font-medium text-ink transition hover:bg-surface-warm disabled:opacity-50";
export const btnDanger =
  "inline-flex items-center justify-center rounded-lg border border-danger/40 bg-surface px-3 py-2 text-[13px] font-medium text-danger transition hover:bg-surface-warm disabled:opacity-50";
export const cardCls =
  "rounded-2xl border border-border bg-surface p-4 shadow-[0_1px_2px_rgba(20,18,16,0.05),0_1px_3px_rgba(20,18,16,0.03)]";
export const thCls = "px-3 py-2.5 text-left text-[10px] font-semibold uppercase tracking-[0.1em] text-muted";
export const tdCls = "px-3 py-2.5 align-top text-xs";

const TONES: Record<string, string> = {
  gold: "bg-accent/15 text-gold-deep",
  green: "bg-green/10 text-green",
  red: "bg-danger/10 text-danger",
  grey: "bg-surface-warm text-muted",
  blue: "bg-green/10 text-green",
};

const DOTS: Record<string, string> = {
  gold: "bg-accent",
  green: "bg-green",
  red: "bg-danger",
  grey: "bg-muted",
  blue: "bg-green",
};

export function Badge({ tone = "grey", children }: { tone?: keyof typeof TONES | string; children: ReactNode }) {
  const cls = TONES[tone as keyof typeof TONES] ?? TONES.grey;
  const dot = DOTS[tone as keyof typeof DOTS] ?? DOTS.grey;
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold ${cls}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} aria-hidden="true" />
      {children}
    </span>
  );
}

export function statusTone(status: string): string {
  const s = status.toLowerCase();
  if (["successful", "completed", "confirmed", "approved", "activated", "available", "active"].includes(s)) return "green";
  if (["pending", "pending-confirmation", "pending-review", "in-progress", "draft", "awaiting-payment", "payment-confirmed", "rescheduled", "processing"].includes(s)) return "gold";
  if (["failed", "cancelled", "rejected", "revoked", "suspended", "expired"].includes(s)) return "red";
  return "grey";
}

export function StatusBadge({ status }: { status: string }) {
  return <Badge tone={statusTone(status)}>{status.replace(/-/g, " ")}</Badge>;
}

/** Honest month-over-month delta, computed from the demo data by the caller.
 * `pct` is the % change vs the previous month; `good` says whether the
 * direction is favourable (down is bad for revenue/orders). */
export type Delta = { pct: number; label: string; good: boolean };

export function DeltaChip({ delta }: { delta: Delta }) {
  const down = delta.pct < 0;
  const arrow = down ? "↓" : "↑";
  const tone = delta.good ? "text-green" : "text-danger";
  return (
    <span className={`tnum inline-flex items-center gap-0.5 whitespace-nowrap rounded-full bg-surface-warm px-1.5 py-0.5 text-[11px] font-semibold ${tone}`} title={delta.label}>
      {arrow} {Math.abs(delta.pct).toFixed(1)}%
    </span>
  );
}

/** Pastel card tints (workflow §1/§9 — Tremor-style KPI cards, one tint each).
 * The tint is the card's own background; the hero (revenue) card keeps the
 * gold ring on top of its tint. */
const CARD_TONES: Record<string, string> = {
  gold: "border-accent/30 bg-accent/10",
  green: "border-green/30 bg-green/10",
  red: "border-danger/30 bg-danger/10",
  warm: "border-border bg-surface-warm",
};

export default function StatCard({
  href,
  title,
  value,
  sub,
  compact = false,
  delta,
  accent = false,
  tone = "warm",
  icon,
}: {
  href: string;
  title: string;
  value: string;
  sub?: string;
  /** Dense variant for the overview top row (must fit 1440×900). */
  compact?: boolean;
  delta?: Delta;
  /** Gold highlight for the single hero metric (revenue). */
  accent?: boolean;
  /** Pastel tint for the compact card (one tint per KPI). */
  tone?: keyof typeof CARD_TONES;
  /** Small 14px stroke icon shown before the title — icons carry the
   * overview alongside the numbers (Darren, Dec 2026). */
  icon?: ReactNode;
}) {
  if (compact) {
    return (
      <Link
        href={href}
        className={`group block rounded-2xl border p-3 shadow-[0_1px_2px_rgba(20,18,16,0.05)] transition hover:-translate-y-px hover:border-accent/60 hover:shadow-[0_4px_12px_rgba(20,18,16,0.08)] ${
          accent ? "border-accent/60 bg-accent/10 ring-1 ring-accent/30" : CARD_TONES[tone]
        }`}
      >
        <p className="flex items-start justify-between gap-2 text-[13px] font-semibold text-muted">
          <span className="flex min-w-0 items-center gap-1.5">
            {icon ? <span className="shrink-0 text-accent-deep" aria-hidden="true">{icon}</span> : null}
            <span className="truncate">{title}</span>
          </span>
          {delta ? <DeltaChip delta={delta} /> : null}
        </p>
        <p className="tnum mt-1 font-display text-xl font-bold leading-tight">{value}</p>
        {sub ? (
          <p className="mt-0.5 truncate text-[11px] text-muted" title={sub}>
            {sub}
          </p>
        ) : null}
      </Link>
    );
  }
  return (
    <Link href={href} className={`${cardCls} block transition hover:-translate-y-px hover:border-accent/60 hover:shadow-[0_4px_12px_rgba(20,18,16,0.08)]`}>
      <p className="flex items-start justify-between gap-2 text-[13px] font-semibold text-muted">
        <span className="flex min-w-0 items-center gap-1.5">
          {icon ? <span className="shrink-0 text-accent-deep" aria-hidden="true">{icon}</span> : null}
          <span className="truncate">{title}</span>
        </span>
        {delta ? <DeltaChip delta={delta} /> : null}
      </p>
      <p className="tnum mt-1 font-display text-xl font-bold leading-tight">{value}</p>
      {sub ? <p className="mt-1 text-xs text-muted">{sub}</p> : null}
    </Link>
  );
}

export function DemoBanner() {
  return (
    <p className="flex items-center gap-2 rounded-lg border border-border/70 bg-surface px-3 py-1 text-xs text-muted">
      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
      Demo — prices, payments and data are placeholders. Payments are simulated, never real.
    </p>
  );
}

export function PageHead({ title, intro, eyebrow = "Admin dashboard", children }: { title: string; intro?: string; eyebrow?: string; children?: ReactNode }) {
  return (
    <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">{eyebrow}</p>
        <h1 className="mt-0.5 font-display text-xl font-bold leading-tight">{title}</h1>
        {intro ? <p className="mt-0.5 max-w-2xl text-[13px] text-muted">{intro}</p> : null}
      </div>
      {children}
    </div>
  );
}

/** Small-caps section label for card headers (Linear-style hierarchy from type, not boxes). */
export function SectionHead({ label, title, action, icon }: { label: string; title: string; action?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="mb-2 flex items-center justify-between gap-2">
      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">{label}</p>
        <h2 className="flex items-center gap-1.5 truncate text-[13px] font-semibold leading-tight">
          {icon ? <span className="shrink-0 text-accent-deep" aria-hidden="true">{icon}</span> : null}
          <span className="truncate">{title}</span>
        </h2>
      </div>
      {action ? <div className="flex min-w-0 flex-wrap items-center justify-end gap-2">{action}</div> : null}
    </div>
  );
}

export function ErrorNote({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div className="mb-4 rounded-lg border border-danger/40 bg-danger/5 px-3 py-2 text-[13px] text-danger" role="alert">
      {message}
    </div>
  );
}
