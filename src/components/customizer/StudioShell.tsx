"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Customization, Entitlement, Pattern } from "@/lib/types";
import StatCard, { StatusBadge } from "@/components/admin/StatCard";
import { AdminIcon } from "@/components/admin/AdminMobileNav";
import { SidebarDropdown, SidebarGroup } from "@/components/SidebarNav";

/**
 * Dashboard shell for the customization studio (/customize and
 * /customize/[designId]) — same design system as the admin dashboard
 * (DASHBOARD-DESIGN-WORKFLOW.md, Kwadat FigCraft tokens, §2 type scale,
 * §3 plain icon sidebar). The public header/footer stay on these pages
 * (SiteChrome) — this shell is the dashboard INSIDE the studio, below
 * the public header. It is NOT a second header: no <header> element here.
 *
 * Desktop (≥768px): 224px sidebar + main area.
 * Mobile (<768px): no sidebar — a fixed bottom bar (Designs / My work /
 * View site) opening bottom sheets with the same links.
 */

function PencilIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1z" />
      <path d="M14.5 6.5l3 3" />
    </svg>
  );
}

function statusLabel(s: string): string {
  return s.replace(/-/g, " ");
}

function entitlementTone(status: string | null): "gold" | "green" | "red" | "warm" {
  if (!status) return "warm";
  if (["available", "activated"].includes(status)) return "green";
  if (["used", "expired", "revoked"].includes(status)) return "red";
  return "gold";
}

const VIEW_SITE: { href: string; label: string; icon: string }[] = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/shop", label: "Shop", icon: "shop" },
  { href: "/dashboard", label: "Customer dashboard", icon: "overview" },
  { href: "/customer", label: "Guest order lookup", icon: "guest" },
];

function PatternSwatch({ pattern, className = "h-3.5 w-3.5" }: { pattern: Pattern; className?: string }) {
  const colour = pattern.regions[0]?.defaultColour ?? "#C9A227";
  return (
    <span
      className={`${className} shrink-0 rounded-full border border-border`}
      style={{ backgroundColor: colour }}
      aria-hidden="true"
    />
  );
}

function SidebarLink({
  href,
  active,
  icon,
  children,
  badge,
}: {
  href: string;
  active?: boolean;
  icon: React.ReactNode;
  children: React.ReactNode;
  badge?: number;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] transition ${
        active
          ? "bg-accent/15 font-semibold text-ink shadow-[inset_2px_0_0_var(--color-accent)]"
          : "font-medium text-ink/80 hover:bg-surface-warm hover:text-ink"
      }`}
    >
      <span className={active ? "text-accent-deep" : "text-muted"}>{icon}</span>
      <span className="min-w-0 truncate">{children}</span>
      {badge ? (
        <span className="ml-auto flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-accent-deep px-1.5 text-[11px] font-bold text-white">
          {badge > 99 ? "99+" : badge}
        </span>
      ) : null}
    </Link>
  );
}

export default function StudioShell({
  patterns,
  activePatternId,
  headerTitle,
  signedIn,
  signedInName,
  entitlement,
  sessions = [],
  currentSession,
  children,
}: {
  patterns: Pattern[];
  activePatternId?: string;
  /** Shown in the sticky content header — pattern name, or "Choose a design". */
  headerTitle?: string;
  signedIn: boolean;
  signedInName?: string;
  entitlement?: Entitlement | null;
  sessions?: Customization[];
  currentSession?: Customization | null;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [sheet, setSheet] = useState<"designs" | "work" | "site" | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  // Fixed content header: the public header above this shell is sticky
  // (z-40), so this bar sticks just below it. Its height differs between
  // desktop and phone, so measure it at runtime instead of hard-coding.
  const [headerOffset, setHeaderOffset] = useState(0);
  useEffect(() => {
    const header = document.querySelector("header");
    if (!header) return;
    const update = () => setHeaderOffset(header.getBoundingClientRect().height);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(header);
    window.addEventListener("resize", update);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  const drafts = sessions.filter((s) => s.status !== "submitted");
  const submitted = sessions.filter((s) => s.status === "submitted");
  const entStatus = entitlement?.status ?? null;

  useEffect(() => {
    if (!sheet) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setSheet(null); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [sheet]);

  const sidebar = (
    <>
      <Link href="/customize" className="mb-5 block px-1">
        <p className="font-display text-[19px] font-bold leading-tight">Design studio</p>
        <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">Kwadat Kente Gallery</p>
      </Link>

      <nav aria-label="Studio sections" className="flex flex-col gap-3">
        <SidebarGroup label="Designs" forceOpen>
          {patterns.length === 0 && (
            <p className="px-3 py-2 text-[13px] text-muted">Loading designs…</p>
          )}
          {patterns.map((p) => {
            const active = activePatternId ? p.id === activePatternId : pathname === `/customize/${p.id}`;
            return (
              <SidebarLink
                key={p.id}
                href={`/customize/${p.id}`}
                active={active}
                icon={<PatternSwatch pattern={p} />}
              >
                {p.name}
              </SidebarLink>
            );
          })}
        </SidebarGroup>

        <SidebarGroup label="My work" defaultOpen={drafts.length > 0}>
          {signedIn ? (
            <>
              {drafts.length === 0 && submitted.length === 0 ? (
                <p className="px-3 py-2 text-[13px] text-muted">No drafts or designs yet — open a pattern to start.</p>
              ) : null}
              {drafts.slice(0, 3).map((d) => (
                <SidebarLink
                  key={d.id}
                  href={`/customize/${d.patternId}`}
                  icon={<PencilIcon />}
                >
                  {d.ref} · {d.patternName}
                </SidebarLink>
              ))}
              {submitted.slice(0, 3).map((d) => (
                <SidebarLink
                  key={d.id}
                  href="/dashboard"
                  icon={<AdminIcon name="customizations" className="h-3.5 w-3.5" />}
                >
                  {d.ref} · {d.patternName}
                </SidebarLink>
              ))}
              {(drafts.length > 3 || submitted.length > 3) && (
                <Link href="/dashboard" className="px-3 py-1.5 text-[13px] font-semibold text-accent-deep underline">
                  View all →
                </Link>
              )}
            </>
          ) : (
            <p className="px-3 py-2 text-[13px] text-muted">
              <Link href="/auth/login" className="font-semibold text-accent-deep underline">Sign in</Link> to save drafts and submit designs.
            </p>
          )}
          <SidebarLink
            href="/dashboard"
            icon={<AdminIcon name="design" className="h-3.5 w-3.5" />}
          >
            <span className="flex min-w-0 items-center gap-2">
              <span className="shrink-0">My entitlement</span>
              {entStatus ? <StatusBadge status={entStatus} /> : <span className="text-muted">Guest</span>}
            </span>
          </SidebarLink>
          <SidebarLink href="/book" icon={<AdminIcon name="consultations" className="h-3.5 w-3.5" />}>
            Book a consultation
          </SidebarLink>
        </SidebarGroup>

        <SidebarDropdown
          label="View site"
          icon={<AdminIcon name="home" className="h-3.5 w-3.5" />}
          items={VIEW_SITE.map((l) => ({
            href: l.href,
            label: l.label,
            icon: <AdminIcon name={l.icon} className="h-3.5 w-3.5" />,
          }))}
        />
      </nav>

      {/* Plain-text tip area under a divider (workflow §3 — no card-style blocks). */}
      <div className="mt-auto border-t border-border pt-3">
        {signedIn ? (
          <>
            <p className="flex items-center gap-2 text-[13px] font-semibold">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent/20 text-xs font-bold text-gold-deep">
                {(signedInName ?? "?").charAt(0)}
              </span>
              <span className="min-w-0 truncate">{signedInName ?? "Signed in"}</span>
            </p>
            <p className="mt-1 truncate text-[11px] text-muted">Customization studio</p>
          </>
        ) : (
          <p className="text-[13px] font-semibold">Guest — previewing is free</p>
        )}
        <p className="mt-1.5 text-[11px] text-muted">Demo — prices, payments and data are placeholders.</p>
      </div>
    </>
  );

  const sessionValue = currentSession
    ? currentSession.ref
    : drafts.length > 0
      ? `${drafts.length} draft${drafts.length === 1 ? "" : "s"}`
      : "No session yet";
  const sessionTone = currentSession
    ? currentSession.status === "submitted" ? "green" : "gold"
    : drafts.length > 0 ? "gold" : "warm";

  return (
    <div className="admin-shell bg-bg">
      <div className="kente-strip kente-strip-top" aria-hidden="true" />
      <div className="mx-auto flex max-w-7xl">
        <aside className="sticky top-0 hidden w-56 shrink-0 self-start flex-col overflow-y-auto border-r border-border bg-surface px-4 py-5 md:flex">
          {sidebar}
        </aside>
        <div className="min-w-0 flex-1">
          {/* Fixed content header: sticks just below the sticky public header
              (measured at runtime — its height differs on phone/desktop). */}
          <div
            className="sticky z-30 border-b border-border bg-surface/90 backdrop-blur"
            style={{ top: headerOffset }}
          >
            <div className="flex flex-wrap items-center gap-2 px-4 py-2 sm:px-6">
              <span className="font-display text-[15px] font-bold">Design studio</span>
              {headerTitle ? <span className="text-[13px] text-muted">{headerTitle}</span> : null}
              <span className="ml-auto flex items-center gap-3 text-[13px]">
                {signedIn ? (
                  <span className="flex items-center gap-2 font-semibold">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent/20 text-xs font-bold text-gold-deep">
                      {(signedInName ?? "?").charAt(0)}
                    </span>
                    <span className="hidden sm:inline">{signedInName ?? "Signed in"}</span>
                  </span>
                ) : (
                  <Link href="/auth/login" className="font-semibold text-accent-deep underline">Sign in</Link>
                )}
                <Link href="/dashboard" className="font-medium text-ink/80 underline hover:text-ink">My dashboard</Link>
              </span>
            </div>
          </div>
          <main className="overflow-x-clip px-4 pb-20 pt-3 sm:px-6 md:pb-6">
            {/* Mobile: compact status strip (one row, numbers only) — the three
                StatCards below are too tall on a phone (values wrap). */}
            <div className="mb-3 grid grid-cols-3 divide-x divide-border rounded-2xl border border-border bg-surface px-2 py-2 md:hidden" aria-label="Studio status">
              {[
                { label: "Customization", value: entStatus ? statusLabel(entStatus) : "Guest" },
                { label: "Session", value: sessionValue },
                { label: "Signed in", value: signedInName ?? "Guest" },
              ].map((s) => (
                <div key={s.label} className="min-w-0 px-2" title={s.value}>
                  <p className="truncate text-[10px] font-semibold uppercase tracking-[0.1em] text-muted">{s.label}</p>
                  <p className="mt-0.5 truncate text-[13px] font-semibold">{s.value}</p>
                </div>
              ))}
            </div>
            {/* Status cards — entitlement, session, signed-in user (dashboard §4 summary style).
                Numbers only: the sub-lines are dropped so the overview fits one viewport. */}
            <div className="mb-4 hidden grid-cols-3 gap-3 md:grid">
              <StatCard
                compact
                tone={entitlementTone(entStatus)}
                href={signedIn ? "/dashboard" : "/auth/login"}
                title="Customization"
                value={entStatus ? statusLabel(entStatus) : "Guest"}
              />
              <StatCard
                compact
                tone={sessionTone}
                href={currentSession ? `/customize/${currentSession.patternId}` : "/customize"}
                title="Session"
                value={sessionValue}
              />
              <StatCard
                compact
                tone="warm"
                href={signedIn ? "/dashboard" : "/auth/login"}
                title="Signed in"
                value={signedInName ?? "Guest"}
              />
            </div>
            {children}
          </main>
        </div>
      </div>

      {/* Mobile: no sidebar — fixed bottom bar (Designs / My work / View site)
          opening bottom sheets with the same links. */}
      <nav
        aria-label="Studio"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_12px_rgba(20,18,16,0.08)] backdrop-blur md:hidden"
      >
        <div className="flex">
          {(
            [
              { id: "designs" as const, label: "Designs", icon: <AdminIcon name="overview" className="h-6 w-6" /> },
              { id: "work" as const, label: "My work", icon: <PencilIcon className="h-6 w-6" /> },
              { id: "site" as const, label: "View site", icon: <AdminIcon name="home" className="h-6 w-6" /> },
            ]
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSheet(t.id)}
              aria-expanded={sheet === t.id}
              className={`relative flex min-h-[56px] flex-1 flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[11px] font-semibold ${
                sheet === t.id ? "text-accent-deep" : "text-muted"
              }`}
            >
              {t.icon}
              {t.label}
              {sheet === t.id && <span className="absolute inset-x-6 top-0 h-0.5 rounded-full bg-accent-deep" aria-hidden="true" />}
            </button>
          ))}
        </div>
      </nav>

      {sheet && (
        <div className="fixed inset-0 z-50 md:hidden" role="presentation">
          <button type="button" aria-label="Close menu" onClick={() => setSheet(null)} className="absolute inset-0 bg-black/50" />
          <div
            role="dialog"
            aria-modal="true"
            aria-label={sheet === "designs" ? "Choose a design" : sheet === "work" ? "My work" : "View site"}
            className="absolute inset-x-0 bottom-0 max-h-[82vh] overflow-y-auto rounded-t-[20px] bg-surface pb-[env(safe-area-inset-bottom)] shadow-xl"
          >
            <div className="sticky top-0 flex items-center justify-between border-b border-border bg-surface px-4 py-3">
              <h2 className="font-display text-lg font-bold">
                {sheet === "designs" ? "Choose a design" : sheet === "work" ? "My work" : "View site"}
              </h2>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setSheet(null)}
                aria-label="Close"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-lg leading-none hover:bg-surface-warm"
              >
                ×
              </button>
            </div>
            <div className="px-4 py-4">
              {sheet === "designs" && (
                <ul className="divide-y divide-border rounded-2xl border border-border bg-bg">
                  {patterns.map((p) => {
                    const active = activePatternId ? p.id === activePatternId : pathname === `/customize/${p.id}`;
                    return (
                      <li key={p.id}>
                        <Link
                          href={`/customize/${p.id}`}
                          onClick={() => setSheet(null)}
                          aria-current={active ? "page" : undefined}
                          className={`flex min-h-[52px] items-center gap-3 px-4 py-2 text-[13px] font-medium ${active ? "font-semibold text-accent-deep" : ""}`}
                        >
                          <PatternSwatch pattern={p} className="h-5 w-5" />
                          <span className="min-w-0">
                            <span className="block truncate">{p.name}</span>
                            <span className="block truncate text-[11px] text-muted">{p.category}</span>
                          </span>
                          <span className="ml-auto text-muted" aria-hidden="true">›</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
              {sheet === "work" && (
                <ul className="divide-y divide-border rounded-2xl border border-border bg-bg">
                  {signedIn && drafts.slice(0, 3).map((d) => (
                    <li key={d.id}>
                      <Link href={`/customize/${d.patternId}`} onClick={() => setSheet(null)} className="flex min-h-[52px] items-center gap-3 px-4 py-2 text-[13px] font-medium">
                        <PencilIcon className="h-5 w-5 text-accent-deep" />
                        {d.ref} · {d.patternName}
                        <span className="ml-auto text-muted" aria-hidden="true">›</span>
                      </Link>
                    </li>
                  ))}
                  {signedIn && submitted.slice(0, 3).map((d) => (
                    <li key={d.id}>
                      <Link href="/dashboard" onClick={() => setSheet(null)} className="flex min-h-[52px] items-center gap-3 px-4 py-2 text-[13px] font-medium">
                        <AdminIcon name="customizations" className="h-5 w-5 text-accent-deep" />
                        {d.ref} · {d.patternName}
                        <span className="ml-auto text-muted" aria-hidden="true">›</span>
                      </Link>
                    </li>
                  ))}
                  <li>
                    <Link href="/dashboard" onClick={() => setSheet(null)} className="flex min-h-[52px] items-center gap-3 px-4 py-2 text-[13px] font-medium">
                      <AdminIcon name="design" className="h-5 w-5 text-accent-deep" />
                      My entitlement{entStatus ? ` — ${statusLabel(entStatus)}` : ""}
                      <span className="ml-auto text-muted" aria-hidden="true">›</span>
                    </Link>
                  </li>
                  <li>
                    <Link href="/book" onClick={() => setSheet(null)} className="flex min-h-[52px] items-center gap-3 px-4 py-2 text-[13px] font-medium">
                      <AdminIcon name="consultations" className="h-5 w-5 text-accent-deep" />
                      Book a consultation
                      <span className="ml-auto text-muted" aria-hidden="true">›</span>
                    </Link>
                  </li>
                  {!signedIn && (
                    <li>
                      <Link href="/auth/login" onClick={() => setSheet(null)} className="flex min-h-[52px] items-center gap-3 px-4 py-2 text-[13px] font-medium">
                        <PencilIcon className="h-5 w-5 text-accent-deep" />
                        Sign in to save drafts
                        <span className="ml-auto text-muted" aria-hidden="true">›</span>
                      </Link>
                    </li>
                  )}
                </ul>
              )}
              {sheet === "site" && (
                <ul className="divide-y divide-border rounded-2xl border border-border bg-bg">
                  {VIEW_SITE.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} onClick={() => setSheet(null)} className="flex min-h-[52px] items-center gap-3 px-4 py-2 text-[13px] font-medium">
                        <AdminIcon name={l.icon} className="h-5 w-5 text-accent-deep" />
                        {l.label}
                        <span className="ml-auto text-muted" aria-hidden="true">›</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
