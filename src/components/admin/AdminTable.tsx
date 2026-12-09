"use client";

import type { ReactNode } from "react";
import { inputCls, selectCls } from "./StatCard";

/** Shared table wrapper: search input, filter select, horizontal scroll, empty state. */
export default function AdminTable({
  search,
  onSearch,
  searchPlaceholder = "Search…",
  filterLabel,
  filterValue,
  onFilterChange,
  filterOptions,
  secondFilterLabel,
  secondFilterValue,
  onSecondFilterChange,
  secondFilterOptions,
  actions,
  children,
  empty,
  count,
}: {
  search?: string;
  onSearch?: (v: string) => void;
  searchPlaceholder?: string;
  filterLabel?: string;
  filterValue?: string;
  onFilterChange?: (v: string) => void;
  filterOptions?: { value: string; label: string }[];
  secondFilterLabel?: string;
  secondFilterValue?: string;
  onSecondFilterChange?: (v: string) => void;
  secondFilterOptions?: { value: string; label: string }[];
  actions?: ReactNode;
  children: ReactNode;
  empty?: boolean;
  count?: number;
}) {
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {onSearch ? (
          <input
            type="search"
            value={search ?? ""}
            onChange={(e) => onSearch(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label="Search"
            className={`${inputCls} max-w-xs flex-1`}
          />
        ) : null}
        {filterOptions && onFilterChange ? (
          <label className="flex items-center gap-2 text-xs text-muted">
            {filterLabel ?? "Filter"}
            <select value={filterValue} onChange={(e) => onFilterChange(e.target.value)} className={`${selectCls} w-auto`}>
              {filterOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        {secondFilterOptions && onSecondFilterChange ? (
          <label className="flex items-center gap-2 text-xs text-muted">
            {secondFilterLabel ?? "Filter"}
            <select
              value={secondFilterValue}
              onChange={(e) => onSecondFilterChange(e.target.value)}
              className={`${selectCls} w-auto`}
            >
              {secondFilterOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        <span className="ml-auto flex items-center gap-2">
          {typeof count === "number" ? <span className="text-xs text-muted">{count} record{count === 1 ? "" : "s"}</span> : null}
          {actions}
        </span>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-border bg-surface shadow-sm">
        {empty ? (
          <p className="px-4 py-10 text-center text-sm text-muted">No records match. Try clearing the search or filter.</p>
        ) : (
          <table className="w-full min-w-[640px] border-collapse">{children}</table>
        )}
      </div>
    </div>
  );
}

/** Mobile navigation select (client island used by the server admin layout). */
export function MobileNav({ items }: { items: { href: string; label: string }[] }) {
  return (
    <select
      aria-label="Admin section"
      className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
      defaultValue=""
      onChange={(e) => {
        if (e.target.value) window.location.href = e.target.value;
      }}
    >
      <option value="" disabled>
        Go to a section…
      </option>
      {items.map((n) => (
        <option key={n.href} value={n.href}>
          {n.label}
        </option>
      ))}
    </select>
  );
}
