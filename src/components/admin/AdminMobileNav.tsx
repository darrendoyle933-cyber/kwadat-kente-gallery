"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { AdminModule } from "@/lib/auth";

export type AdminNavItem = { href: string; label: string; module: AdminModule; badge?: number };

/** One unique line icon per admin section (24×24, stroke). */
export function AdminIcon({ name, className = "h-5 w-5" }: { name: string; className?: string }) {
  const common = {
    className,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  switch (name) {
    case "overview":
      return (<svg {...common}><rect x="4" y="4" width="7" height="7" rx="1.5" /><rect x="13" y="4" width="7" height="7" rx="1.5" /><rect x="4" y="13" width="7" height="7" rx="1.5" /><rect x="13" y="13" width="7" height="7" rx="1.5" /></svg>);
    case "customers":
      return (<svg {...common}><circle cx="9" cy="8" r="3.5" /><path d="M3.5 19c.6-3 2.8-4.5 5.5-4.5s4.9 1.5 5.5 4.5" /><circle cx="16.5" cy="9" r="2.8" /><path d="M15.8 14.7c2.3.3 4 1.7 4.5 4.3" /></svg>);
    case "products":
      return (<svg {...common}><path d="M4 4h7l9 9-7 7-9-9V4z" /><circle cx="8.5" cy="8.5" r="1.5" /></svg>);
    case "consultations":
      return (<svg {...common}><rect x="4" y="5" width="16" height="16" rx="2" /><path d="M4 10h16M8 3v4M16 3v4" /></svg>);
    case "customizations":
      return (<svg {...common}><path d="M12 3c3 4 6 6.5 6 10a6 6 0 1 1-12 0c0-3.5 3-6 6-10z" /><path d="M9.5 13.5a2.5 2.5 0 0 0 2.5 2.5" /></svg>);
    case "orders":
      return (<svg {...common}><path d="M4 8l8-4 8 4v8l-8 4-8-4V8z" /><path d="M4 8l8 4 8-4M12 12v8" /></svg>);
    case "payments":
      return (<svg {...common}><rect x="3" y="6" width="18" height="13" rx="2" /><path d="M3 10h18M7 15h4" /></svg>);
    case "design":
      return (<svg {...common}><path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z" /><path d="M9 12l2 2 4-4" /></svg>);
    case "reports":
      return (<svg {...common}><path d="M5 20v-9M11 20V4M17 20v-6" /><path d="M4 20h16" /></svg>);
    case "settings":
      return (<svg {...common}><circle cx="12" cy="12" r="3" /><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1" /></svg>);
    case "audit":
      return (<svg {...common}><rect x="6" y="4" width="12" height="17" rx="2" /><path d="M9 4.5V2.8h6v1.7M9.5 12h5M9.5 16h3" /></svg>);
    case "home":
      return (<svg {...common}><path d="M4 11l8-7 8 7" /><path d="M6 9.5V20h12V9.5" /></svg>);
    case "shop":
      return (<svg {...common}><path d="M6 8h12l-1.2 12H7.2L6 8z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>);
    case "guest":
      return (<svg {...common}><circle cx="11" cy="11" r="6.5" /><path d="M20 20l-3.8-3.8" /></svg>);
    default:
      return (<svg {...common}><circle cx="12" cy="12" r="8" /></svg>);
  }
}

const SHORT_LABELS: Partial<Record<AdminModule, string>> = {
  products: "Products",
  consultations: "Consult",
  customizations: "Custom",
};

function shortLabel(n: AdminNavItem): string {
  return SHORT_LABELS[n.module] ?? n.label;
}

function Badge({ count }: { count?: number }) {
  if (!count) return null;
  return (
    <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-accent-deep px-1.5 text-[11px] font-bold text-white">
      {count > 99 ? "99+" : count}
    </span>
  );
}

/** Desktop sidebar navigation: grouped sections, unique icon + label + active state + count badge. */
const SIDEBAR_GROUPS: { label: string; modules: AdminModule[] }[] = [
  { label: "General", modules: ["overview"] },
  { label: "Manage", modules: ["customers", "products", "consultations", "customizations", "orders", "payments"] },
  { label: "System", modules: ["design", "reports", "settings", "audit"] },
];

/** Public pages, reachable from the dashboard so there are no dead ends:
 *  every admin can jump to the shop, the studio, bookings and the customer
 *  views without leaving the admin session behind. */
export const SITE_LINKS: { href: string; label: string; icon: string }[] = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/shop", label: "Shop", icon: "shop" },
  { href: "/customize", label: "Customize studio", icon: "customizations" },
  { href: "/book", label: "Book a consultation", icon: "consultations" },
  { href: "/dashboard", label: "Customer dashboard", icon: "overview" },
  { href: "/customer", label: "Guest order lookup", icon: "guest" },
];

export function AdminSidebarNav({ items }: { items: AdminNavItem[] }) {
  const pathname = usePathname();
  const byModule = new Map(items.map((i) => [i.module, i]));
  return (
    <nav aria-label="Admin sections" className="flex flex-col gap-3">
      {SIDEBAR_GROUPS.map((g) => {
        const groupItems = g.modules.map((m) => byModule.get(m)).filter((i): i is AdminNavItem => Boolean(i));
        if (groupItems.length === 0) return null;
        return (
          <div key={g.label}>
            <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">{g.label}</p>
            <div className="flex flex-col gap-0.5">
              {groupItems.map((n) => {
                const active = pathname === n.href || (n.href !== "/admin/overview" && pathname.startsWith(n.href));
                return (
                  <Link
                    key={n.href}
                    href={n.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] transition ${
                      active
                        ? "bg-accent/15 font-semibold text-ink shadow-[inset_2px_0_0_var(--color-accent)]"
                        : "font-medium text-ink/80 hover:bg-surface-warm hover:text-ink"
                    }`}
                  >
                    <AdminIcon name={n.module} className={`h-3.5 w-3.5 shrink-0 ${active ? "text-accent-deep" : "text-muted"}`} />
                    <span>{n.label}</span>
                    <Badge count={n.badge} />
                  </Link>
                );
              })}
            </div>
          </div>
        );
      })}
      <div>
        <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">View site</p>
        <ul className="flex flex-col gap-0.5">
          {SITE_LINKS.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium text-ink/80 transition hover:bg-surface-warm hover:text-ink">
                <AdminIcon name={l.icon} className="h-3.5 w-3.5 shrink-0 text-muted" />
                <span>{l.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}

/**
 * Mobile bottom tab bar (3 main + More) with a slide-up More sheet.
 * Main tabs, in priority order: Overview, Orders, Products. More holds the
 * next four sections; anything left (Design & Security, Reports, Settings,
 * Audit Log) is listed under "All sections" in the same sheet, so every
 * admin section stays reachable from a phone.
 */
const MAIN_PRIORITY: AdminModule[] = ["overview", "orders", "products"];
const MORE_PRIORITY: AdminModule[] = ["customers", "consultations", "customizations", "payments"];

export function AdminBottomNav({ items }: { items: AdminNavItem[] }) {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  const main = MAIN_PRIORITY.map((m) => items.find((i) => i.module === m)).filter((i): i is AdminNavItem => Boolean(i));
  // If a role cannot see a priority section, fill the bar with the next visible ones.
  for (const it of items) {
    if (main.length >= 3) break;
    if (!main.includes(it)) main.push(it);
  }
  const more = MORE_PRIORITY.map((m) => items.find((i) => i.module === m))
    .filter((i): i is AdminNavItem => Boolean(i))
    .filter((i) => !main.includes(i));
  const rest = items.filter((i) => !main.includes(i) && !more.includes(i));
  const moreActive = more.some((n) => pathname === n.href || pathname.startsWith(n.href)) || rest.some((n) => pathname === n.href || pathname.startsWith(n.href));

  useEffect(() => {
    if (!moreOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setMoreOpen(false); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [moreOpen]);

  const tabCls = (active: boolean) =>
    `relative flex min-h-[56px] flex-1 flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[11px] font-semibold ${
      active ? "text-accent-deep" : "text-muted"
    }`;

  return (
    <>
      <nav
        aria-label="Admin"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_12px_rgba(20,18,16,0.08)] backdrop-blur md:hidden"
      >
        <div className="flex">
          {main.map((n) => {
            const active = pathname === n.href || pathname.startsWith(n.href);
            return (
              <Link key={n.href} href={n.href} aria-current={active ? "page" : undefined} className={tabCls(active)}>
                <span className="relative">
                  <AdminIcon name={n.module} className="h-6 w-6" />
                  {n.badge ? (
                    <span className="absolute -right-2 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent-deep px-1 text-[10px] font-bold text-white">
                      {n.badge > 99 ? "99+" : n.badge}
                    </span>
                  ) : null}
                </span>
                {shortLabel(n)}
                {active && <span className="absolute inset-x-6 top-0 h-0.5 rounded-full bg-accent-deep" aria-hidden="true" />}
              </Link>
            );
          })}
          <button type="button" onClick={() => setMoreOpen(true)} aria-expanded={moreOpen} aria-label="More admin sections" className={tabCls(moreActive)}>
            <span className="flex h-6 items-center gap-0.5" aria-hidden="true">
              <span className="h-1.5 w-1.5 rounded-full bg-current" />
              <span className="h-1.5 w-1.5 rounded-full bg-current" />
              <span className="h-1.5 w-1.5 rounded-full bg-current" />
            </span>
            More
            {moreActive && <span className="absolute inset-x-6 top-0 h-0.5 rounded-full bg-accent-deep" aria-hidden="true" />}
          </button>
        </div>
      </nav>

      {moreOpen && (
        <div className="fixed inset-0 z-50 md:hidden" role="presentation">
          <button type="button" aria-label="Close menu" onClick={() => setMoreOpen(false)} className="absolute inset-0 bg-black/50" />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="More admin sections"
            className="absolute inset-x-0 bottom-0 max-h-[82vh] overflow-y-auto rounded-t-[20px] bg-surface pb-[env(safe-area-inset-bottom)] shadow-xl"
          >
            <div className="sticky top-0 flex items-center justify-between border-b border-border bg-surface px-4 py-3">
              <h2 className="font-display text-lg font-bold">Admin sections</h2>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label="Close"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-lg leading-none hover:bg-surface-warm"
              >
                ×
              </button>
            </div>
            <div className="grid grid-cols-4 gap-2 px-4 py-4">
              {more.map((n) => (
                <Link
                  key={n.href}
                  href={n.href}
                  onClick={() => setMoreOpen(false)}
                  className="relative flex min-h-[76px] flex-col items-center justify-center gap-1.5 rounded-2xl border border-border bg-bg px-1 py-3 text-center text-xs font-semibold"
                >
                  <AdminIcon name={n.module} className="h-6 w-6 text-accent-deep" />
                  {n.label}
                  {n.badge ? (
                    <span className="absolute right-1.5 top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent-deep px-1 text-[11px] font-bold text-white">
                      {n.badge > 99 ? "99+" : n.badge}
                    </span>
                  ) : null}
                </Link>
              ))}
            </div>
            {rest.length > 0 && (
              <div className="px-4 pb-6">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">All sections</p>
                <ul className="divide-y divide-border rounded-2xl border border-border bg-bg">
                  {rest.map((n) => (
                    <li key={n.href}>
                      <Link href={n.href} onClick={() => setMoreOpen(false)} className="flex min-h-[48px] items-center gap-3 px-4 py-2 text-[13px] font-medium">
                        <AdminIcon name={n.module} className="h-5 w-5 text-accent-deep" />
                        {n.label}
                        <span className="ml-auto text-muted" aria-hidden="true">›</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="px-4 pb-6">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">View site</p>
              <ul className="divide-y divide-border rounded-2xl border border-border bg-bg">
                {SITE_LINKS.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} onClick={() => setMoreOpen(false)} className="flex min-h-[48px] items-center gap-3 px-4 py-2 text-[13px] font-medium">
                      <AdminIcon name={l.icon} className="h-5 w-5 text-accent-deep" />
                      {l.label}
                      <span className="ml-auto text-muted" aria-hidden="true">›</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
