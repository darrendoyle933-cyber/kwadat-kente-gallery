"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/client-api";
import type { Customization, Entitlement, Palette, Pattern } from "@/lib/types";
import { toast } from "@/components/Toast";
import PatternPreview from "@/components/customizer/PatternPreview";
import StudioShell from "@/components/customizer/StudioShell";
import { cardCls } from "@/components/admin/StatCard";
import { greetingFor, longDate } from "@/lib/greeting";

function defaultColours(p: Pattern): Record<string, string> {
  const out: Record<string, string> = {};
  for (const r of p.regions) out[r.key] = r.defaultColour;
  return out;
}

export default function CustomizeGalleryPage() {
  const [patterns, setPatterns] = useState<Pattern[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("All");
  const [error, setError] = useState("");
  const [signedIn, setSignedIn] = useState(false);
  const [signedInName, setSignedInName] = useState("");
  const [entitlement, setEntitlement] = useState<Entitlement | null>(null);
  const [sessions, setSessions] = useState<Customization[]>([]);

  useEffect(() => {
    api<{ patterns: Pattern[]; palettes: Palette[] }>("/api/patterns")
      .then((d) => setPatterns(d.patterns.filter((p) => p.active)))
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
    // Guest-only copy (the register banner + Sign in link) must disappear
    // once the visitor is signed in — round 3.
    api<{ signedIn: boolean; name?: string }>("/api/auth/session")
      .then((s) => {
        setSignedIn(s.signedIn === true);
        if (s.name) setSignedInName(s.name);
      })
      .catch(() => setSignedIn(false));
    // My work in the studio sidebar (silent for guests).
    api<{ customizations: Customization[]; entitlement: Entitlement | null }>("/api/customizations")
      .then((c) => {
        setSessions(c.customizations);
        if (c.entitlement) setEntitlement(c.entitlement);
      })
      .catch(() => undefined);
  }, []);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(patterns.map((p) => p.category)))],
    [patterns],
  );
  const shown = category === "All" ? patterns : patterns.filter((p) => p.category === category);

  return (
    <StudioShell
      patterns={patterns}
      headerTitle="Choose a design"
      signedIn={signedIn}
      signedInName={signedInName}
      entitlement={entitlement}
      sessions={sessions}
    >
      <p className="eyebrow hidden sm:block">
        {greetingFor()}
        {signedInName ? `, ${signedInName.split(" ")[0]}` : ""} · {longDate()}
      </p>
      <h1 className="mt-0.5 font-display text-xl font-bold leading-tight">Choose a design to make your own</h1>
      {!signedIn && (
        <p className="mt-3 rounded-2xl border border-accent/50 bg-surface-warm px-4 py-2 text-[13px]">
          Guests can preview free —{" "}
          <Link href="/auth/register" className="font-semibold text-accent-deep underline">register to save and submit a design →</Link>
        </p>
      )}

      {error && (
        <p className="mt-4 rounded-xl border border-accent-deep/30 bg-accent-deep/5 px-4 py-3 text-[13px] text-accent-deep" role="alert">
          {error}
        </p>
      )}

      {/* Category filter */}
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Filter designs by category">
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategory(c)}
            aria-pressed={category === c}
            className={`rounded-full border px-3 py-1.5 text-[13px] font-semibold ${
              category === c ? "border-ink bg-ink text-bg" : "border-border bg-surface hover:bg-surface-warm"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="mt-6 text-muted">Loading designs…</p>
      ) : shown.length === 0 ? (
        <p className={`mt-6 px-4 py-6 text-muted ${cardCls}`}>
          No designs in this category yet.
        </p>
      ) : (
        <div className={`mt-3 overflow-x-auto ${cardCls} p-0`}>
          <table className="admin-table w-full min-w-[520px] text-left">
            <thead>
              <tr>
                <th className="px-2 py-1 text-left text-[10px] font-semibold uppercase tracking-[0.1em] text-muted md:px-3 md:py-1.5">Design</th>
                <th className="px-2 py-1 text-left text-[10px] font-semibold uppercase tracking-[0.1em] text-muted md:px-3 md:py-1.5">Category</th>
                <th className="hidden px-2 py-1 text-left text-[10px] font-semibold uppercase tracking-[0.1em] text-muted md:table-cell md:px-3 md:py-1.5">Recolour</th>
                <th className="px-2 py-1 md:px-3 md:py-1.5" aria-label="Open studio" />
              </tr>
            </thead>
            <tbody>
              {shown.map((p) => (
                <tr key={p.id}>
                  <td className="px-2 py-1 align-middle text-xs md:px-3 md:py-1.5">
                    <div className="flex items-center gap-3">
                      <div className="w-6 shrink-0 md:w-8">
                        <PatternPreview colours={defaultColours(p)} patternId={p.id} label={`Preview of the ${p.name} pattern`} />
                      </div>
                      <span className="whitespace-nowrap text-[13px] font-semibold">{p.name}</span>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-2 py-1 align-middle text-xs text-muted md:px-3 md:py-1.5">{p.category}</td>
                  <td className="hidden max-w-[200px] truncate px-2 py-1 align-middle text-xs text-muted md:table-cell md:px-3 md:py-1.5" title={p.regions.map((r) => r.label).join(" · ")}>
                    {p.regions.map((r) => r.label).join(" · ")}
                  </td>
                  <td className="whitespace-nowrap px-2 py-1 text-right align-middle text-xs md:px-3 md:py-1.5">
                    <Link
                      href={`/customize/${p.id}`}
                      className="font-semibold text-accent-deep underline"
                      onClick={() => toast(`Opening the ${p.name} studio…`)}
                    >
                      Open →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="mt-3 hidden text-xs text-muted sm:block">
        Preview — not a colour-matched proof. Demo data.{" "}
        <a className="underline" href="mailto:kwadat.kente@gmail.com">kwadat.kente@gmail.com</a>{" "}
        · +233 594064096.
      </p>
    </StudioShell>
  );
}
