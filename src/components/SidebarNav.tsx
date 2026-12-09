"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";

/**
 * Shared dashboard navigation pieces (design system §3) — used by the
 * admin, customer and studio dashboards so all three behave the same.
 *
 * - SidebarGroup: a collapsible menu group (Main / Manage / System …).
 *   The group holding the active page is forced open; the rest start
 *   closed so the full menu fits without scrolling the sidebar.
 * - SidebarDropdown: a link group (e.g. "All sections") whose links tuck
 *   into an inline-expanding panel under a button, so long link lists
 *   never spill out of the sidebar or the viewport. Opens/closes via
 *   the button and Escape, and closes on an outside click.
 */

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      className={`h-3.5 w-3.5 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

export function SidebarGroup({
  label,
  forceOpen = false,
  defaultOpen = false,
  children,
}: {
  label: string;
  /** The group holding the active page — stays open. */
  forceOpen?: boolean;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const isOpen = forceOpen || open;
  return (
    <div>
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setOpen((v) => !v)}
        className="mb-1.5 flex w-full items-center justify-between gap-2 rounded px-3 py-1 text-left text-[10px] font-semibold uppercase tracking-[0.14em] text-muted transition hover:text-ink"
      >
        <span>{label}</span>
        <Chevron open={isOpen} />
      </button>
      {isOpen ? <div className="flex flex-col gap-0.5">{children}</div> : null}
    </div>
  );
}

export function SidebarDropdown({
  label,
  icon,
  items,
  defaultOpen = false,
  onNavigate,
}: {
  label: string;
  icon?: ReactNode;
  items: { href: string; label: string; icon?: ReactNode }[];
  defaultOpen?: boolean;
  /** Called when a link is tapped — e.g. to close the mobile sheet holding it. */
  onNavigate?: () => void;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
  }, [open ]);

  return (
    <div ref={ref}>
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((v) => !v)}
        className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[13px] font-medium transition ${
          open ? "bg-surface-warm text-ink" : "text-ink/80 hover:bg-surface-warm hover:text-ink"
        }`}
      >
        {icon ? <span className="text-muted">{icon}</span> : null}
        <span className="min-w-0 flex-1 truncate">{label}</span>
        <span className="text-muted">
          <Chevron open={open} />
        </span>
      </button>
      {open ? (
        <ul className="mb-1 ml-3 mt-0.5 flex flex-col gap-0.5 border-l border-border pl-2">
          {items.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={onNavigate}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium text-ink/80 transition hover:bg-surface-warm hover:text-ink"
              >
                {item.icon ? <span className="text-muted">{item.icon}</span> : null}
                <span className="min-w-0 truncate">{item.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
