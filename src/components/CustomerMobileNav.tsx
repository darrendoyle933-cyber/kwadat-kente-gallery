"use client";

/** Mobile bottom tab bar for the customer dashboard: 5 main tabs + a More
 * sheet holding the remaining sections (designs, requests, payments,
 * notifications), so nothing is a dead end on a phone. */
import { useEffect, useRef, useState } from "react";
import Link from "next/link";

type TabId = "overview" | "profile" | "orders" | "consultations" | "customizations" | "designs" | "requests" | "payments" | "notifications";

function CIcon({ name, className = "h-6 w-6" }: { name: string; className?: string }) {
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
      return (<svg {...common}><path d="M4 11l8-7 8 7v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 20v-9z" /><path d="M9.5 21v-7h5v7" /></svg>);
    case "orders":
      return (<svg {...common}><path d="M4 8l8-4 8 4v8l-8 4-8-4V8z" /><path d="M4 8l8 4 8-4M12 12v8" /></svg>);
    case "customizations":
      return (<svg {...common}><path d="M12 3c3 4 6 6.5 6 10a6 6 0 1 1-12 0c0-3.5 3-6 6-10z" /></svg>);
    case "consultations":
      return (<svg {...common}><rect x="4" y="5" width="16" height="16" rx="2" /><path d="M4 10h16M8 3v4M16 3v4" /></svg>);
    case "profile":
      return (<svg {...common}><circle cx="12" cy="8" r="3.5" /><path d="M5.5 19.5c.8-3.2 3.4-4.8 6.5-4.8s5.7 1.6 6.5 4.8" /></svg>);
    case "designs":
      return (<svg {...common}><rect x="4" y="4" width="7" height="7" rx="1.5" /><rect x="13" y="4" width="7" height="7" rx="1.5" /><rect x="4" y="13" width="7" height="7" rx="1.5" /><rect x="13" y="13" width="7" height="7" rx="1.5" /></svg>);
    case "requests":
      return (<svg {...common}><path d="M4 6h16v11H9l-5 4V6z" /><path d="M8.5 10.5h7M8.5 13.5h4.5" /></svg>);
    case "payments":
      return (<svg {...common}><rect x="3" y="6" width="18" height="13" rx="2" /><path d="M3 10h18M7 15h4" /></svg>);
    case "notifications":
      return (<svg {...common}><path d="M6 9a6 6 0 1 1 12 0c0 4 2 5 2 5H4s2-1 2-5" /><path d="M10 20a2.2 2.2 0 0 0 4 0" /></svg>);
    default:
      return (<svg {...common}><circle cx="12" cy="12" r="8" /></svg>);
  }
}

const MAIN_TABS: { id: TabId; label: string; icon: string }[] = [
  { id: "overview", label: "Overview", icon: "overview" },
  { id: "orders", label: "Orders", icon: "orders" },
  { id: "customizations", label: "Custom", icon: "customizations" },
  { id: "consultations", label: "Bookings", icon: "consultations" },
  { id: "profile", label: "Profile", icon: "profile" },
];

const MORE_TABS: { id: TabId; label: string; icon: string }[] = [
  { id: "designs", label: "My Submitted Designs", icon: "designs" },
  { id: "requests", label: "Additional Requests", icon: "requests" },
  { id: "payments", label: "Payment History", icon: "payments" },
  { id: "notifications", label: "Notifications", icon: "notifications" },
];

export default function CustomerMobileNav({
  tab,
  onSelect,
  unread,
}: {
  tab: TabId;
  onSelect: (t: TabId) => void;
  unread: number;
}) {
  const [moreOpen, setMoreOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const moreActive = MORE_TABS.some((t) => t.id === tab);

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
        aria-label="My dashboard"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_12px_rgba(20,18,16,0.08)] backdrop-blur md:hidden"
      >
        <div className="flex">
          {MAIN_TABS.map((t) => {
            const active = tab === t.id;
            return (
              <button key={t.id} type="button" role="tab" aria-selected={active} onClick={() => onSelect(t.id)} className={tabCls(active)}>
                <CIcon name={t.icon} />
                {t.label}
                {active && <span className="absolute inset-x-4 top-0 h-0.5 rounded-full bg-accent-deep" aria-hidden="true" />}
              </button>
            );
          })}
          <button type="button" onClick={() => setMoreOpen(true)} aria-expanded={moreOpen} aria-label="More dashboard sections" className={tabCls(moreActive)}>
            <span className="relative flex h-6 items-center gap-0.5" aria-hidden="true">
              <span className="h-1.5 w-1.5 rounded-full bg-current" />
              <span className="h-1.5 w-1.5 rounded-full bg-current" />
              <span className="h-1.5 w-1.5 rounded-full bg-current" />
              {unread > 0 && (
                <span className="absolute -right-3 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent-deep px-1 text-[10px] font-bold text-white">
                  {unread > 99 ? "99+" : unread}
                </span>
              )}
            </span>
            More
            {moreActive && <span className="absolute inset-x-4 top-0 h-0.5 rounded-full bg-accent-deep" aria-hidden="true" />}
          </button>
        </div>
      </nav>

      {moreOpen && (
        <div className="fixed inset-0 z-50 md:hidden" role="presentation">
          <button type="button" aria-label="Close menu" onClick={() => setMoreOpen(false)} className="absolute inset-0 bg-black/50" />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="More dashboard sections"
            className="absolute inset-x-0 bottom-0 max-h-[82vh] overflow-y-auto rounded-t-[20px] bg-surface pb-[env(safe-area-inset-bottom)] shadow-xl"
          >
            <div className="sticky top-0 flex items-center justify-between border-b border-border bg-surface px-4 py-3">
              <h2 className="font-display text-lg font-bold">My dashboard</h2>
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
            <ul className="divide-y divide-border px-4 py-2">
              {MORE_TABS.map((t) => (
                <li key={t.id}>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={tab === t.id}
                    onClick={() => { onSelect(t.id); setMoreOpen(false); }}
                    className="flex min-h-[52px] w-full items-center gap-3 px-2 py-2 text-left text-sm font-medium"
                  >
                    <CIcon name={t.icon} className="h-5 w-5 text-accent-deep" />
                    {t.label}
                    {t.id === "notifications" && unread > 0 && (
                      <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-accent-deep px-1.5 text-[11px] font-bold text-white">
                        {unread}
                      </span>
                    )}
                    <span className="ml-auto text-muted" aria-hidden="true">{t.id === "notifications" && unread > 0 ? "" : "›"}</span>
                  </button>
                </li>
              ))}
            </ul>
            <div className="px-4 pb-2">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Visit the gallery</p>
              <ul className="divide-y divide-border rounded-2xl border border-border bg-bg">
                {[
                  { href: "/", label: "Home" },
                  { href: "/shop", label: "Shop the collections" },
                  { href: "/customize", label: "Customize studio" },
                  { href: "/book", label: "Book a consultation" },
                  { href: "/customer", label: "Track a guest order" },
                  { href: "/contact", label: "Contact the gallery" },
                ].map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} onClick={() => setMoreOpen(false)} className="flex min-h-[48px] items-center gap-3 px-4 py-2 text-sm font-medium">
                      {l.label}
                      <span className="ml-auto text-muted" aria-hidden="true">›</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="px-4 pb-6">
              <button
                type="button"
                onClick={() => { setMoreOpen(false); }}
                className="w-full rounded-full border border-border px-4 py-3 text-sm font-semibold hover:bg-surface-warm"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

