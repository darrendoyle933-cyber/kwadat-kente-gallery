"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { api } from "@/lib/client-api";
import { ghs } from "@/lib/format";
import type { ColourCombination, Customization, Entitlement, Palette, Pattern } from "@/lib/types";
import DemoBanner from "@/components/DemoBanner";
import Logo from "@/components/Logo";
import { toast } from "@/components/Toast";
import StatusPill from "@/components/StatusPill";
import PatternPreview from "@/components/customizer/PatternPreview";
import ColourPicker, { hexToRgb } from "@/components/customizer/ColourPicker";

const ACCESS_FEE = 500; // GH₵ demo access fee for a self-service customization (task spec)
const PAY_METHODS = [
  { id: "momo-mtn", label: "MoMo — MTN" },
  { id: "momo-telecel", label: "MoMo — Telecel" },
  { id: "momo-airteltigo", label: "MoMo — AirtelTigo" },
  { id: "card", label: "Card" },
] as const;

type MeResp = {
  customer: { id: string; name: string; email: string; phone: string; address: string };
  entitlement: Entitlement | null;
  stats: Record<string, number>;
};

async function postWithStatus<T>(path: string, body: unknown): Promise<{ status: number; data: T }> {
  const res = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await res.json().catch(() => ({}))) as T;
  return { status: res.status, data };
}

export default function StudioPage() {
  const params = useParams();
  const designId = String(params.designId ?? "");

  const [pattern, setPattern] = useState<Pattern | null>(null);
  const [palettes, setPalettes] = useState<Palette[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [me, setMe] = useState<MeResp | null>(null);
  const [signedIn, setSignedIn] = useState(false);
  const [entitlement, setEntitlement] = useState<Entitlement | null>(null);
  const [ownSessions, setOwnSessions] = useState<Customization[]>([]);

  const [colours, setColours] = useState<Record<string, string>>({});
  const [activeRegion, setActiveRegion] = useState("warp");
  const [combinations, setCombinations] = useState<ColourCombination[]>([]);
  const [activeCombinationId, setActiveCombinationId] = useState<string | null>(null);
  const [compareId, setCompareId] = useState<string>("");
  const [newComboName, setNewComboName] = useState("");

  const [session, setSession] = useState<Customization | null>(null);
  const [busy, setBusy] = useState("");
  const [notice, setNotice] = useState<{ kind: "info" | "error" | "ok"; text: string } | null>(null);
  const [paymentRequired, setPaymentRequired] = useState(false);
  const [payTarget, setPayTarget] = useState<Customization | null>(null);
  const [payMethod, setPayMethod] = useState<string>("momo-mtn");
  const [payStep, setPayStep] = useState("");
  const [draftNote, setDraftNote] = useState("");
  const [showAdditionalForm, setShowAdditionalForm] = useState(false);
  const [requestText, setRequestText] = useState("");
  const [requestDone, setRequestDone] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const d = await api<{ pattern: Pattern; palettes: Palette[] }>(`/api/patterns/${designId}`);
      setPattern(d.pattern);
      setPalettes(d.palettes);
      const defaults: Record<string, string> = {};
      for (const r of d.pattern.regions) defaults[r.key] = r.defaultColour;
      setColours(defaults);
      setActiveRegion(d.pattern.regions[0]?.key ?? "warp");
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : "Design not found");
    }
    try {
      const m = await api<MeResp>("/api/me");
      setMe(m);
      setSignedIn(true);
      setEntitlement(m.entitlement);
    } catch {
      setSignedIn(false);
    }
    try {
      const c = await api<{ customizations: Customization[]; entitlement: Entitlement | null }>(
        "/api/customizations",
      );
      setOwnSessions(c.customizations);
      if (c.entitlement) setEntitlement(c.entitlement);
      const mine = c.customizations.find(
        (x) => x.patternId === designId && x.status !== "submitted",
      );
      if (mine) {
        setSession(mine);
        setColours(mine.colours);
        setCombinations(mine.combinations ?? []);
        setActiveCombinationId(mine.activeCombinationId);
        setPayTarget(mine);
      }
    } catch {
      /* not signed in — preview only */
    }
    setLoading(false);
  }, [designId]);

  useEffect(() => {
    load();
  }, [load]);

  const entitlementStatus = entitlement?.status ?? null;
  const isUsed = entitlementStatus === "used";
  const compareCombo = useMemo(
    () => combinations.find((c) => c.id === compareId) ?? null,
    [combinations, compareId],
  );

  const setRegionColour = (key: string, hex: string) => {
    setColours((prev) => ({ ...prev, [key]: hex }));
    setActiveCombinationId(null);
  };

  async function openSession() {
    if (!signedIn) {
      setNotice({ kind: "info", text: "Sign in to open a customization session for this design." });
      return;
    }
    setBusy("opening");
    setNotice(null);
    setPaymentRequired(false);
    try {
      const { status, data } = await postWithStatus<{
        customization?: Customization;
        entitlement?: Entitlement;
        error?: string;
      }>("/api/customizations", { patternId: designId });
      if (status === 201 && data.customization) {
        const c = data.customization;
        setSession(c);
        setPayTarget(c);
        setColours(c.colours);
        setCombinations(c.combinations ?? []);
        setActiveCombinationId(c.activeCombinationId);
        if (data.entitlement) setEntitlement(data.entitlement);
        setNotice({ kind: "ok", text: `Studio session ${c.ref} is open. Saving a draft does not use your customization.` });
        toast("Studio session opened");
      } else if (status === 402) {
        // Payment required before the entitlement activates. The 402 body
        // carries the draft session the fee payment attaches to.
        setPaymentRequired(true);
        const existing = ownSessions.find((x) => x.patternId === designId && x.status !== "submitted");
        setPayTarget(data.customization ?? existing ?? null);
        setNotice({
          kind: "info",
          text: data.error ?? "A customization access payment is needed before your access is activated.",
        });
      } else if (status === 403) {
        setNotice({ kind: "error", text: data.error ?? "Your customization access cannot open a session." });
        if ((data.error ?? "").toLowerCase().includes("used")) setShowAdditionalForm(true);
      } else {
        setNotice({ kind: "error", text: data.error ?? `Could not open a session (${status}).` });
      }
    } catch (e) {
      setNotice({ kind: "error", text: e instanceof Error ? e.message : "Could not open a session." });
    } finally {
      setBusy("");
    }
  }

  /** Pay the demo access fee, verify it server-side, then open the session. */
  async function payForAccess() {
    if (!payTarget) {
      setNotice({
        kind: "error",
        text: "The demo payment step needs an existing customization to attach the payment to, and none exists yet for this design — please contact the gallery (kwadat.kente@gmail.com) and ask them to activate your customization access.",
      });
      return;
    }
    setBusy("paying");
    setPayStep("Creating the access payment…");
    try {
      const pay = await api<{ payment: { id: string; ref: string } | null; entitlement?: Entitlement; note?: string }>(
        `/api/customizations/${payTarget.id}/pay`,
        { method: "POST", body: JSON.stringify({ method: payMethod }) },
      );
      if (!pay.payment) {
        // Fee is 0 in settings — access activates directly.
        setPayStep("Access activated — opening your session…");
        setPaymentRequired(false);
        await openSession();
        return;
      }
      setPayStep(`Verifying payment ${pay.payment.ref} with the provider (demo)…`);
      await api("/api/payments/simulate", {
        method: "POST",
        body: JSON.stringify({ paymentId: pay.payment.id, outcome: "success" }),
      });
      setPayStep("Payment verified — opening your session…");
      setPaymentRequired(false);
      toast("Payment verified — your customization access is active");
      await openSession();
    } catch (e) {
      setNotice({ kind: "error", text: e instanceof Error ? e.message : "Payment failed." });
    } finally {
      setBusy("");
      setPayStep("");
    }
  }

  async function saveDraft() {
    if (!session) {
      setDraftNote("Open a studio session first — then your draft can be saved.");
      return;
    }
    setBusy("draft");
    try {
      const d = await api<{ customization: Customization }>(`/api/customizations/${session.id}`, {
        method: "PATCH",
        body: JSON.stringify({ colours, combinations, activeCombinationId }),
      });
      setSession(d.customization);
      setDraftNote(`Draft saved at ${new Date().toLocaleTimeString("en-GH")}. Saving a draft does not use your customization.`);
      toast("Draft saved");
    } catch (e) {
      setDraftNote(e instanceof Error ? e.message : "Could not save the draft.");
    } finally {
      setBusy("");
    }
  }

  async function submitDesign() {
    if (!session) return;
    setBusy("submit");
    setNotice(null);
    try {
      const { status, data } = await postWithStatus<{
        customization?: Customization;
        entitlement?: Entitlement;
        error?: string;
      }>(`/api/customizations/${session.id}/submit`, {});
      if (status === 200 && data.customization) {
        setSession(data.customization);
        if (data.entitlement) setEntitlement(data.entitlement);
        setNotice({
          kind: "ok",
          text: `Design ${data.customization.ref} submitted. Your customization is now used — the gallery will send your design mockup for written approval before weaving begins.`,
        });
        toast("Design submitted");
      } else if (status === 409) {
        setNotice({ kind: "info", text: data.error ?? "This design has already been submitted." });
      } else {
        setNotice({ kind: "error", text: data.error ?? "Submission was refused." });
        setShowAdditionalForm(true);
      }
    } catch (e) {
      setNotice({ kind: "error", text: e instanceof Error ? e.message : "Submission failed." });
      setShowAdditionalForm(true);
    } finally {
      setBusy("");
    }
  }

  function saveCombination() {
    const name = newComboName.trim();
    if (!name) {
      toast("Give the combination a name first");
      return;
    }
    const combo: ColourCombination = { id: `cb-${Date.now()}`, name, colours: { ...colours } };
    setCombinations((prev) => [...prev, combo]);
    setActiveCombinationId(combo.id);
    setNewComboName("");
    toast(`Combination “${name}” saved — save your draft to keep it`);
  }

  function applyCombination(c: ColourCombination) {
    setColours({ ...c.colours });
    setActiveCombinationId(c.id);
  }

  function removeCombination(id: string) {
    setCombinations((prev) => prev.filter((c) => c.id !== id));
    if (activeCombinationId === id) setActiveCombinationId(null);
    if (compareId === id) setCompareId("");
  }

  async function submitAdditionalRequest() {
    if (requestText.trim().length < 10) {
      toast("Please describe the change you want (at least 10 characters)");
      return;
    }
    setBusy("request");
    try {
      await api("/api/additional-requests", {
        method: "POST",
        body: JSON.stringify({ customizationId: session?.id ?? null, description: requestText.trim() }),
      });
      setRequestDone(true);
      toast("Additional customization requested");
    } catch (e) {
      setNotice({ kind: "error", text: e instanceof Error ? e.message : "Request failed." });
    } finally {
      setBusy("");
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-bg px-4 py-10 text-ink">
        <p className="text-muted">Loading the studio…</p>
      </main>
    );
  }
  if (loadError || !pattern) {
    return (
      <main className="min-h-screen bg-bg px-4 py-10 text-ink">
        <p className="text-accent-deep" role="alert">{loadError || "Design not found."}</p>
        <Link href="/customize" className="mt-4 inline-block underline">← Back to the design gallery</Link>
      </main>
    );
  }

  const submitted = session?.status === "submitted";
  const rgbOf = (hex: string) => {
    const r = hexToRgb(hex);
    return r ? `rgb(${r.r}, ${r.g}, ${r.b})` : "";
  };

  return (
    <main className="min-h-screen bg-bg text-ink">
      <DemoBanner />
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link href="/" className="flex items-center gap-3">
            <Logo width={68} />
            <span className="font-display text-lg font-bold">Kwadat Kente Gallery</span>
          </Link>
          <nav className="flex flex-wrap items-center gap-4 text-sm font-medium">
            <Link href="/customize">Design gallery</Link>
            <Link href="/book">Book a consultation</Link>
            <Link href="/dashboard">My dashboard</Link>
            {signedIn ? (
              <span className="text-muted">Signed in as {me?.customer.name}</span>
            ) : (
              <Link href="/auth/login" className="rounded-full bg-accent px-4 py-2 font-semibold text-accent-ink">Sign in</Link>
            )}
          </nav>
        </div>
        <div className="kente-strip kente-strip-top" aria-hidden="true" />
      </header>

      <div className="mx-auto max-w-6xl px-4 py-8">
        <Link href="/customize" className="text-sm text-muted underline">← All designs</Link>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="eyebrow">Design studio</p>
            <h1 className="mt-1 font-display text-4xl font-bold">{pattern.name}</h1>
            <p className="mt-2 max-w-xl text-muted">{pattern.description}</p>
          </div>
          <div className="rounded-xl border border-border bg-surface px-4 py-3 text-sm">
            <p className="text-muted">Your customization</p>
            <div className="mt-1 flex items-center gap-2">
              {entitlementStatus ? (
                <StatusPill status={entitlementStatus} />
              ) : (
                <span className="text-muted">Not signed in</span>
              )}
              {entitlement && <span className="text-muted">{entitlement.id}</span>}
            </div>
            {session && <p className="mt-1 text-muted">Session {session.ref} · <StatusPill status={session.status} /></p>}
          </div>
        </div>

        {notice && (
          <div
            role="status"
            className={`mt-6 rounded-xl border px-4 py-3 text-sm ${
              notice.kind === "error"
                ? "border-accent-deep/30 bg-accent-deep/5 text-accent-deep"
                : notice.kind === "ok"
                  ? "border-green/30 bg-green/5 text-green"
                  : "border-accent/40 bg-surface-warm"
            }`}
          >
            {notice.text}
          </div>
        )}

        {!signedIn && (
          <div className="mt-6 rounded-2xl border border-accent/50 bg-surface-warm p-4 text-sm">
            You can preview colours freely without signing in. To open a studio session and submit a
            design you need a registered account —{" "}
            <Link href="/auth/login" className="font-semibold underline">sign in</Link> or{" "}
            <Link href="/auth/register" className="font-semibold underline">register</Link>.
          </div>
        )}

        {/* Payment required (402) */}
        {paymentRequired && signedIn && !submitted && (
          <section className="mt-6 rounded-2xl border border-accent-deep/30 bg-surface p-5" aria-label="Customization access payment">
            <h2 className="font-display text-2xl font-bold">Customization access — {ghs(ACCESS_FEE)}</h2>
            <p className="mt-2 text-sm text-muted">
              Your access is not activated yet. The demo access fee is {ghs(ACCESS_FEE)} (placeholder —
              the gallery confirms the real fee). Payment is verified on the server before your access
              is activated; a browser redirect is never proof of payment.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <label className="text-sm font-semibold">
                Payment method
                <select
                  value={payMethod}
                  onChange={(e) => setPayMethod(e.target.value)}
                  className="ml-2 rounded-lg border border-border bg-bg px-3 py-2"
                >
                  {PAY_METHODS.map((m) => (
                    <option key={m.id} value={m.id}>{m.label}</option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                onClick={payForAccess}
                disabled={busy === "paying"}
                className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink disabled:opacity-50"
              >
                {busy === "paying" ? "Processing…" : `Pay ${ghs(ACCESS_FEE)} (demo)`}
              </button>
            </div>
            {payStep && <p className="mt-3 text-sm text-muted">{payStep}</p>}
            {!payTarget && (
              <p className="mt-3 text-sm text-accent-deep">
                Note: the demo payment step attaches to an existing customization session, and this
                account has none for {pattern.name} yet. If paying fails, email{" "}
                <a className="underline" href="mailto:kwadat.kente@gmail.com">kwadat.kente@gmail.com</a>{" "}
                and ask the gallery to activate your access.
              </p>
            )}
            <p className="mt-3 text-xs text-muted">Demo — prices, payments and data are placeholders. No real money moves.</p>
          </section>
        )}

        {/* Entitlement used — additional request instead of submit */}
        {isUsed && !submitted && (
          <section className="mt-6 rounded-2xl border border-border bg-surface p-5" aria-label="Request an additional customization">
            <h2 className="font-display text-2xl font-bold">Your customization has been used</h2>
            <p className="mt-2 text-sm text-muted">
              One customization is included per access. To make another design, request an additional
              customization — the gallery reviews it and, if approved, grants a new one.
            </p>
            {requestDone ? (
              <p className="mt-3 rounded-xl bg-green/10 px-4 py-3 text-sm text-green" role="status">
                Request sent. Track it under “Additional Requests” on your{" "}
                <Link href="/dashboard" className="underline">dashboard</Link>.
              </p>
            ) : (
              <div className="mt-4">
                <label className="block text-sm font-semibold">
                  What would you like changed or made next?
                  <textarea
                    value={requestText}
                    onChange={(e) => setRequestText(e.target.value)}
                    rows={3}
                    className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2 font-normal"
                    placeholder="e.g. The same Sika Futuro pattern in the Sunset palette for my sister's wedding."
                  />
                </label>
                <button
                  type="button"
                  onClick={submitAdditionalRequest}
                  disabled={busy === "request"}
                  className="mt-3 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink disabled:opacity-50"
                >
                  {busy === "request" ? "Sending…" : "Request an additional customization"}
                </button>
              </div>
            )}
          </section>
        )}

        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          {/* Preview column — min-w-0 stops grid blowout on phones (the SVG
              preview + mono colour values otherwise force the track ~394px
              wide at a 390px viewport). */}
          <section aria-label="Live preview" className="min-w-0">
            <h2 className="font-display text-xl font-bold">Live preview</h2>
            {compareCombo ? (
              <div className="mt-3 grid grid-cols-2 gap-3">
                <figure>
                  <PatternPreview colours={colours} patternId={pattern.id} watermark label="Current colours preview" />
                  <figcaption className="mt-2 text-center text-xs font-semibold">Current colours</figcaption>
                </figure>
                <figure>
                  <PatternPreview colours={compareCombo.colours} patternId={pattern.id} watermark label={`Preview of combination ${compareCombo.name}`} />
                  <figcaption className="mt-2 text-center text-xs font-semibold">{compareCombo.name}</figcaption>
                </figure>
              </div>
            ) : (
              <div className="mt-3">
                <PatternPreview colours={colours} patternId={pattern.id} watermark label={`Live preview of ${pattern.name} in your colours`} />
              </div>
            )}
            <p className="mt-3 text-xs text-muted">
              Preview — not a colour-matched proof; accuracy depends on supplied artwork quality.
            </p>
            <p className="mt-1 text-xs text-muted">
              Right-click is disabled on the preview and it carries a “KWADAT KENTE” watermark. Screenshots
              and screen recordings cannot be prevented.
            </p>

            {/* Colour values per region */}
            <div className="mt-4 space-y-2">
              {pattern.regions.map((r) => (
                <button
                  key={r.key}
                  type="button"
                  onClick={() => setActiveRegion(r.key)}
                  className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2 text-left text-sm ${
                    activeRegion === r.key ? "border-ink bg-surface" : "border-border bg-surface"
                  }`}
                  aria-pressed={activeRegion === r.key}
                >
                  <span className="h-7 w-7 shrink-0 rounded-full border border-border" style={{ backgroundColor: colours[r.key] }} aria-hidden="true" />
                  <span className="shrink-0 font-semibold">{r.label}</span>
                  <span className="ml-auto min-w-0 break-words text-right font-mono text-xs text-muted">
                    {(colours[r.key] ?? "").toUpperCase()} · {rgbOf(colours[r.key] ?? "#000000")}
                  </span>
                </button>
              ))}
            </div>

            {/* Compare */}
            {combinations.length > 0 && (
              <div className="mt-4 rounded-xl border border-border bg-surface p-4">
                <label className="block text-sm font-semibold">
                  Compare side by side
                  <select
                    value={compareId}
                    onChange={(e) => setCompareId(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2 font-normal"
                  >
                    <option value="">No comparison — single preview</option>
                    {combinations.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </label>
                {compareCombo && (
                  <button
                    type="button"
                    onClick={() => {
                      applyCombination(compareCombo);
                      setCompareId("");
                      toast(`Switched to “${compareCombo.name}”`);
                    }}
                    className="mt-3 rounded-full border border-border px-4 py-2 text-sm font-semibold hover:bg-surface-warm"
                  >
                    Use “{compareCombo.name}” colours
                  </button>
                )}
              </div>
            )}
          </section>

          {/* Tools column */}
          <section aria-label="Colour tools" className="min-w-0">
            <h2 className="font-display text-xl font-bold">Colour tools</h2>

            {/* Region tabs */}
            <div className="mt-3 flex flex-wrap gap-2" role="tablist" aria-label="Choose a region to recolour">
              {pattern.regions.map((r) => (
                <button
                  key={r.key}
                  type="button"
                  role="tab"
                  aria-selected={activeRegion === r.key}
                  onClick={() => setActiveRegion(r.key)}
                  className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold ${
                    activeRegion === r.key ? "border-ink bg-ink text-bg" : "border-border bg-surface hover:bg-surface-warm"
                  }`}
                >
                  <span className="h-4 w-4 rounded-full border border-border" style={{ backgroundColor: colours[r.key] }} aria-hidden="true" />
                  {r.label}
                </button>
              ))}
            </div>

            <div className="mt-4">
              {pattern.regions
                .filter((r) => r.key === activeRegion)
                .map((r) => (
                  <ColourPicker
                    key={r.key}
                    label={r.label}
                    value={colours[r.key] ?? r.defaultColour}
                    onChange={(hex) => setRegionColour(r.key, hex)}
                    palettes={palettes}
                  />
                ))}
            </div>

            {/* Named combinations */}
            <div className="mt-6 rounded-xl border border-border bg-surface p-4">
              <h3 className="text-sm font-semibold">Colour combinations</h3>
              <p className="mt-1 text-xs text-muted">
                Save the current colours under a name, then switch between combinations or compare them
                side by side with the preview.
              </p>
              <div className="mt-3 flex gap-2">
                <input
                  type="text"
                  value={newComboName}
                  onChange={(e) => setNewComboName(e.target.value)}
                  placeholder="Combination name, e.g. Sunset Gold"
                  className="min-w-0 flex-1 rounded-lg border border-border bg-bg px-3 py-2 text-sm"
                  aria-label="New combination name"
                />
                <button
                  type="button"
                  onClick={saveCombination}
                  className="shrink-0 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-bg"
                >
                  Save combination
                </button>
              </div>
              {combinations.length === 0 ? (
                <p className="mt-3 text-sm text-muted">No combinations saved yet.</p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {combinations.map((c) => (
                    <li key={c.id} className="flex flex-wrap items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm">
                      <span className="flex gap-1" aria-hidden="true">
                        {Object.values(c.colours).map((col, i) => (
                          <span key={i} className="h-5 w-5 rounded-full border border-border" style={{ backgroundColor: col }} />
                        ))}
                      </span>
                      <span className="font-semibold">{c.name}</span>
                      {activeCombinationId === c.id && <StatusPill status="available" label="Active" />}
                      <span className="ml-auto flex gap-2">
                        <button type="button" onClick={() => applyCombination(c)} className="font-semibold underline">Use</button>
                        <button
                          type="button"
                          onClick={() => setCompareId(c.id)}
                          className="font-semibold underline"
                        >
                          Compare
                        </button>
                        <button type="button" onClick={() => removeCombination(c.id)} className="text-accent-deep underline">Remove</button>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Session actions */}
            <div className="mt-6 rounded-xl border border-border bg-surface p-4">
              <h3 className="text-sm font-semibold">Review &amp; submit</h3>
              <p className="mt-1 text-xs text-muted">
                Review the preview above — colours, pattern and combinations — before you submit. Once
                submitted, the design cannot be edited and your customization is used.
              </p>
              {!session && signedIn && !isUsed && (
                <button
                  type="button"
                  onClick={openSession}
                  disabled={busy === "opening"}
                  className="mt-3 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink disabled:opacity-50"
                >
                  {busy === "opening" ? "Opening…" : "Open studio session"}
                </button>
              )}
              {session && !submitted && (
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={saveDraft}
                    disabled={busy === "draft"}
                    className="rounded-full border border-border px-5 py-2.5 text-sm font-semibold hover:bg-surface-warm disabled:opacity-50"
                  >
                    {busy === "draft" ? "Saving…" : "Save draft"}
                  </button>
                  <button
                    type="button"
                    onClick={submitDesign}
                    disabled={busy === "submit"}
                    className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink disabled:opacity-50"
                  >
                    {busy === "submit" ? "Submitting…" : "Submit final design"}
                  </button>
                </div>
              )}
              {submitted && (
                <p className="mt-3 rounded-xl bg-green/10 px-4 py-3 text-sm text-green" role="status">
                  Submitted as {session.ref}. See it under “My Submitted Designs” on your{" "}
                  <Link href="/dashboard" className="underline">dashboard</Link>.
                </p>
              )}
              {draftNote && <p className="mt-3 text-sm text-muted" role="status">{draftNote}</p>}
              {!signedIn && (
                <Link href="/auth/login" className="mt-3 inline-block rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink">
                  Sign in to open a session
                </Link>
              )}
            </div>

            {/* Additional request CTA after a refused submit */}
            {showAdditionalForm && !isUsed && !requestDone && (
              <div className="mt-6 rounded-xl border border-accent-deep/30 bg-surface p-4">
                <h3 className="text-sm font-semibold">Request an additional customization</h3>
                <p className="mt-1 text-xs text-muted">
                  Your access could not be used to submit this design. Describe what you need instead and
                  the gallery will review it.
                </p>
                <textarea
                  value={requestText}
                  onChange={(e) => setRequestText(e.target.value)}
                  rows={3}
                  className="mt-3 w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm"
                  placeholder="Describe the change you want…"
                />
                <button
                  type="button"
                  onClick={submitAdditionalRequest}
                  disabled={busy === "request"}
                  className="mt-3 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink disabled:opacity-50"
                >
                  {busy === "request" ? "Sending…" : "Request an additional customization"}
                </button>
              </div>
            )}
            {requestDone && (
              <p className="mt-6 rounded-xl bg-green/10 px-4 py-3 text-sm text-green" role="status">
                Additional customization requested — track it on your{" "}
                <Link href="/dashboard" className="underline">dashboard</Link>.
              </p>
            )}
          </section>
        </div>

        <p className="mt-10 text-xs text-muted">
          Need help choosing?{" "}
          <Link href="/book" className="underline">Book a consultation</Link> — no payment at booking.
          Contact: <a className="underline" href="mailto:kwadat.kente@gmail.com">kwadat.kente@gmail.com</a> ·
          WhatsApp +233 594064096.
        </p>
      </div>
    </main>
  );
}
