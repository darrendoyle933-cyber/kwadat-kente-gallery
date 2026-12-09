"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/client-api";
import type { Palette, Pattern } from "@/lib/types";
import { toast } from "@/components/Toast";
import PatternPreview from "@/components/customizer/PatternPreview";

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
  }, []);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(patterns.map((p) => p.category)))],
    [patterns],
  );
  const shown = category === "All" ? patterns : patterns.filter((p) => p.category === category);

  return (
    <main className="min-h-screen bg-bg text-ink">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <p className="eyebrow">Custom kente · Design studio</p>
        <h1 className="mt-2 font-display text-4xl font-bold leading-tight">Choose a design to make your own</h1>
        <p className="mt-3 max-w-2xl text-muted">
          Six hand-woven patterns, each with three parts you can recolour — warp stripes, weft blocks
          and the motif. Previewing is free and never uses your customization.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          <Link href="/book" className="text-accent-deep underline">Book a consultation</Link>
          <Link href="/customer" className="text-accent-deep underline">Track an order</Link>
          <Link href="/dashboard" className="text-accent-deep underline">My dashboard</Link>
          {signedIn ? (
            <span className="text-muted">Signed in{signedInName ? ` as ${signedInName}` : ""}</span>
          ) : (
            <Link href="/auth/login" className="text-accent-deep underline">Sign in</Link>
          )}
        </div>

        {!signedIn && (
          <div className="mt-6 rounded-2xl border border-accent/50 bg-surface-warm p-4 text-sm sm:flex sm:items-center sm:justify-between sm:gap-4">
            <p>
              <strong>Customization needs a registered account or approved verified access</strong> — guests
              can purchase only. Create an account, then open a design in the studio.
            </p>
            <Link
              href="/auth/register"
              className="mt-3 inline-block shrink-0 rounded-full bg-accent px-5 py-2.5 font-semibold text-accent-ink sm:mt-0"
            >
              Register to customize
            </Link>
          </div>
        )}

        {error && (
          <p className="mt-6 rounded-xl border border-accent-deep/30 bg-accent-deep/5 px-4 py-3 text-sm text-accent-deep" role="alert">
            {error}
          </p>
        )}

        {/* Category filter */}
        <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filter designs by category">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              aria-pressed={category === c}
              className={`rounded-full border px-4 py-2 text-sm font-semibold ${
                category === c ? "border-ink bg-ink text-bg" : "border-border bg-surface hover:bg-surface-warm"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="mt-8 text-muted">Loading designs…</p>
        ) : shown.length === 0 ? (
          <p className="mt-8 rounded-xl border border-border bg-surface px-4 py-6 text-muted">
            No designs in this category yet.
          </p>
        ) : (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((p) => (
              <article key={p.id} className="overflow-hidden rounded-2xl border border-border bg-surface">
                <PatternPreview colours={defaultColours(p)} patternId={p.id} label={`Preview of the ${p.name} pattern`} />
                <div className="p-5">
                  <p className="eyebrow">{p.category}</p>
                  <h2 className="mt-1 font-display text-2xl font-bold">{p.name}</h2>
                  <p className="mt-1 text-sm text-muted">{p.description}</p>
                  <p className="mt-3 text-xs text-muted">
                    Recolour: {p.regions.map((r) => r.label).join(" · ")}
                  </p>
                  <Link
                    href={`/customize/${p.id}`}
                    className="mt-4 inline-block rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink"
                    onClick={() => toast(`Opening the ${p.name} studio…`)}
                  >
                    Open in the studio →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}

        <p className="mt-8 text-xs text-muted">
          Preview — not a colour-matched proof; accuracy depends on supplied artwork quality. Demo —
          prices, payments and data are placeholders. Questions? Email{" "}
          <a className="underline" href="mailto:kwadat.kente@gmail.com">kwadat.kente@gmail.com</a>{" "}
          or WhatsApp +233 594064096.
        </p>
      </div>
    </main>
  );
}
