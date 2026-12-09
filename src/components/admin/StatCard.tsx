import Link from "next/link";
import type { ReactNode } from "react";

/** Shared admin chrome: summary card, status badge, form/button class tokens. */

export const inputCls =
  "w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink outline-none focus:border-accent";
export const selectCls = inputCls;
export const labelCls = "mb-1 block text-xs font-semibold uppercase tracking-wide text-muted";
export const btnPrimary =
  "inline-flex items-center justify-center rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-ink hover:opacity-90 disabled:opacity-50";
export const btnGhost =
  "inline-flex items-center justify-center rounded-lg border border-border bg-surface px-3 py-2 text-sm font-medium text-ink hover:bg-surface-warm disabled:opacity-50";
export const btnDanger =
  "inline-flex items-center justify-center rounded-lg border border-danger/40 bg-surface px-3 py-2 text-sm font-medium text-danger hover:bg-surface-warm disabled:opacity-50";
export const cardCls = "rounded-2xl border border-border bg-surface p-4 shadow-sm";
export const thCls = "px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-muted";
export const tdCls = "px-3 py-2.5 align-top text-sm";

const TONES: Record<string, string> = {
  gold: "bg-accent/15 text-[#7a5f0a]",
  green: "bg-green/10 text-green",
  red: "bg-danger/10 text-danger",
  grey: "bg-surface-warm text-muted",
  blue: "bg-[#1d4ed8]/10 text-[#1d4ed8]",
};

export function Badge({ tone = "grey", children }: { tone?: keyof typeof TONES | string; children: ReactNode }) {
  const cls = TONES[tone as keyof typeof TONES] ?? TONES.grey;
  return (
    <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold ${cls}`}>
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

export default function StatCard({
  href,
  title,
  value,
  sub,
  compact = false,
}: {
  href: string;
  title: string;
  value: string;
  sub?: string;
  /** Dense variant for the overview top row (must fit 1440×900). */
  compact?: boolean;
}) {
  if (compact) {
    return (
      <Link href={href} className="block rounded-2xl border border-border bg-surface p-3 shadow-sm transition hover:border-accent">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">{title}</p>
        <p className="mt-0.5 font-display text-xl font-bold leading-tight">{value}</p>
        {sub ? <p className="mt-0.5 truncate text-[11px] text-muted" title={sub}>{sub}</p> : null}
      </Link>
    );
  }
  return (
    <Link href={href} className={`${cardCls} block transition hover:border-accent`}>
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">{title}</p>
      <p className="mt-1 font-display text-2xl font-bold leading-tight">{value}</p>
      {sub ? <p className="mt-1 text-xs text-muted">{sub}</p> : null}
    </Link>
  );
}

export function DemoBanner() {
  return (
    <p className="rounded-lg border border-border bg-surface-warm px-3 py-2 text-xs text-muted">
      Demo — prices, payments and data are placeholders. Payments are simulated, never real.
    </p>
  );
}

export function PageHead({ title, intro, children }: { title: string; intro?: string; children?: ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="font-display text-2xl font-bold sm:text-3xl">{title}</h1>
        {intro ? <p className="mt-1 max-w-2xl text-sm text-muted">{intro}</p> : null}
      </div>
      {children}
    </div>
  );
}

export function ErrorNote({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div className="mb-4 rounded-lg border border-danger/40 bg-danger/5 px-3 py-2 text-sm text-danger" role="alert">
      {message}
    </div>
  );
}
