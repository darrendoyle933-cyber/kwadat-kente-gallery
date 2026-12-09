"use client";

import { useEffect, useState, type FormEvent } from "react";
import { api } from "@/lib/client-api";
import { toast } from "@/components/Toast";
import { ErrorNote, PageHead, btnDanger, btnPrimary, cardCls, inputCls, labelCls } from "@/components/admin/StatCard";

type Settings = {
  business: {
    name: string; email: string; phone: string; hotline: string; studio: string;
    postal: string; gps: string; hours: string; instagram: string; whatsapp: string;
  };
  payments: { provider: "paystack" | "hubtel"; publicKey: string; mode: "demo" | "live" };
  customization: {
    guestCustomization: "purchase-only"; selfServicePaymentPoint: "before-activation" | "after-submission";
    draftSavingConsumesEntitlement: boolean; consultationFee: number; customizationFee: number;
    entitlementExpiryDays: number | null; additionalCustomizationFee: number | null;
    consultationRequired: "optional" | "per-customization"; freePreviews: boolean;
  };
  notifications: { channels: ("email" | "whatsapp")[]; whatsappConfigured: boolean };
  content: { heroHeadline: string; heroSub: string; storyParagraph: string };
  designProtection: { watermarkEnabled: boolean; watermarkText: string; rightClickDisabled: boolean };
};

function TextField({ label, value, onChange, type = "text" }: {
  label: string; value: string; onChange: (v: string) => void; type?: string;
}) {
  return (
    <div>
      <label className={labelCls}>{label}</label>
      <input type={type} className={inputCls} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

function NumField({ label, value, onChange, nullable = false }: {
  label: string; value: number | null; onChange: (v: number | null) => void; nullable?: boolean;
}) {
  return (
    <div>
      <label className={labelCls}>{label}{nullable ? " (blank = off)" : ""}</label>
      <input
        type="number" min={0} className={inputCls}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))}
      />
    </div>
  );
}

function CheckField({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center gap-2 text-[13px]">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    api<{ settings: Settings }>("/api/admin/settings")
      .then((res) => setSettings(res.settings))
      .catch((e) => setError(e instanceof Error ? e.message : "Could not load settings."))
      .finally(() => setLoading(false));
  }, []);

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    try {
      const res = await api<{ settings: Settings }>("/api/admin/settings", {
        method: "PUT",
        body: JSON.stringify({ settings }),
      });
      setSettings(res.settings);
      toast("Settings saved.");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not save settings.");
    } finally {
      setSaving(false);
    }
  }

  async function resetDemo() {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    try {
      await api("/api/admin/reset-demo", { method: "POST" });
      toast("Demo data reset to the seed data.");
      setConfirmReset(false);
    } catch (e) {
      toast(e instanceof Error ? e.message : "Reset failed.");
      setConfirmReset(false);
    }
  }

  if (loading) return <p className="text-[13px] text-muted">Loading settings…</p>;
  if (error || !settings) {
    return (
      <div>
        <PageHead title="Settings" intro="Website, business, payment, consultation, notification, account, customization, entitlement and security settings." />
        <ErrorNote message={error} />
        <div className="rounded-2xl border border-danger/40 bg-danger/5 p-4 text-[13px] text-danger" role="alert">
          <strong>403 — Super Administrator only.</strong> Settings can only be viewed and changed by the Super
          Administrator. Other roles see this notice instead. (Enforcement is server-side; the API returns 403 for
          other roles.)
        </div>
      </div>
    );
  }

  const s = settings;
  const set = <K extends keyof Settings>(section: K, patch: Partial<Settings[K]>) =>
    setSettings({ ...s, [section]: { ...s[section], ...patch } });

  return (
    <div>
      <PageHead title="Settings" intro="Every configurable rule from proposal Section 31 lives here — nothing is hard-coded. Super Administrator only." />
      <form onSubmit={save} className="space-y-4">
        <section className={cardCls}>
          <h2 className="mb-3 font-display text-lg font-bold">Website content</h2>
          <div className="space-y-3">
            <TextField label="Hero headline" value={s.content.heroHeadline} onChange={(v) => set("content", { heroHeadline: v })} />
            <TextField label="Hero subheading" value={s.content.heroSub} onChange={(v) => set("content", { heroSub: v })} />
            <div>
              <label className={labelCls}>Story paragraph</label>
              <textarea rows={3} className={inputCls} value={s.content.storyParagraph} onChange={(e) => set("content", { storyParagraph: e.target.value })} />
            </div>
          </div>
        </section>

        <section className={cardCls}>
          <h2 className="mb-3 font-display text-lg font-bold">Business &amp; contact info</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <TextField label="Business name" value={s.business.name} onChange={(v) => set("business", { name: v })} />
            <TextField label="Email" value={s.business.email} onChange={(v) => set("business", { email: v })} />
            <TextField label="Phone" value={s.business.phone} onChange={(v) => set("business", { phone: v })} />
            <TextField label="Hotline" value={s.business.hotline} onChange={(v) => set("business", { hotline: v })} />
            <TextField label="Studio address" value={s.business.studio} onChange={(v) => set("business", { studio: v })} />
            <TextField label="Postal address" value={s.business.postal} onChange={(v) => set("business", { postal: v })} />
            <TextField label="GPS" value={s.business.gps} onChange={(v) => set("business", { gps: v })} />
            <TextField label="Opening hours" value={s.business.hours} onChange={(v) => set("business", { hours: v })} />
            <TextField label="Instagram" value={s.business.instagram} onChange={(v) => set("business", { instagram: v })} />
            <TextField label="WhatsApp number" value={s.business.whatsapp} onChange={(v) => set("business", { whatsapp: v })} />
          </div>
        </section>

        <section className={cardCls}>
          <h2 className="mb-3 font-display text-lg font-bold">Payment settings</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className={labelCls}>Provider</label>
              <select className={inputCls} value={s.payments.provider} onChange={(e) => set("payments", { provider: e.target.value as "paystack" | "hubtel" })}>
                <option value="paystack">Paystack</option>
                <option value="hubtel">Hubtel</option>
              </select>
            </div>
            <TextField label="Paystack test key" value={s.payments.publicKey} onChange={(v) => set("payments", { publicKey: v })} />
            <div>
              <label className={labelCls}>Mode</label>
              <select className={inputCls} value={s.payments.mode} onChange={(e) => set("payments", { mode: e.target.value as "demo" | "live" })}>
                <option value="demo">Demo (simulated verification)</option>
                <option value="live">Live</option>
              </select>
            </div>
          </div>
          <p className="mt-2 text-xs text-muted">Demo mode: payments are simulated and labelled demo. A browser redirect is never proof of payment.</p>
        </section>

        <section className={cardCls}>
          <h2 className="mb-3 font-display text-lg font-bold">Customization rules &amp; entitlement policies</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Guest customization</label>
              <select className={inputCls} value={s.customization.guestCustomization} disabled>
                <option value="purchase-only">Purchase only — customization needs a registered account or approved verified access</option>
              </select>
              <p className="mt-1 text-xs text-muted">Fixed rule (proposal Section 31).</p>
            </div>
            <div>
              <label className={labelCls}>Self-service payment point</label>
              <select
                className={inputCls}
                value={s.customization.selfServicePaymentPoint}
                onChange={(e) => set("customization", { selfServicePaymentPoint: e.target.value as "before-activation" | "after-submission" })}
              >
                <option value="before-activation">Before entitlement activation (step 9 of Journey C)</option>
                <option value="after-submission">After submission</option>
              </select>
            </div>
            <NumField label="Consultation fee (GH₵, 0 = none at booking)" value={s.customization.consultationFee} onChange={(v) => set("customization", { consultationFee: v ?? 0 })} />
            <NumField label="Self-service customization fee (GH₵, 0 = free)" value={s.customization.customizationFee} onChange={(v) => set("customization", { customizationFee: v ?? 0 })} />
            <NumField label="Entitlement expiry (days)" nullable value={s.customization.entitlementExpiryDays} onChange={(v) => set("customization", { entitlementExpiryDays: v })} />
            <NumField label="Additional customization fee (GH₵)" nullable value={s.customization.additionalCustomizationFee} onChange={(v) => set("customization", { additionalCustomizationFee: v })} />
            <div>
              <label className={labelCls}>Consultation requirement</label>
              <select
                className={inputCls}
                value={s.customization.consultationRequired}
                onChange={(e) => set("customization", { consultationRequired: e.target.value as "optional" | "per-customization" })}
              >
                <option value="optional">Optional</option>
                <option value="per-customization">Configurable per customization</option>
              </select>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-3">
            <CheckField label="Draft saving does NOT consume the entitlement" checked={!s.customization.draftSavingConsumesEntitlement} onChange={(v) => set("customization", { draftSavingConsumesEntitlement: !v })} />
            <CheckField label="Free previews (browsing / preview never consumes entitlement)" checked={s.customization.freePreviews} onChange={(v) => set("customization", { freePreviews: v })} />
          </div>
        </section>

        <section className={cardCls}>
          <h2 className="mb-3 font-display text-lg font-bold">Notification settings</h2>
          <div className="flex flex-wrap gap-3">
            <CheckField
              label="Email (demo / logged delivery)"
              checked={s.notifications.channels.includes("email")}
              onChange={(v) => set("notifications", { channels: v ? [...s.notifications.channels, "email"] : s.notifications.channels.filter((c) => c !== "email") })}
            />
            <CheckField
              label="WhatsApp"
              checked={s.notifications.channels.includes("whatsapp")}
              onChange={(v) => set("notifications", { channels: v ? [...s.notifications.channels, "whatsapp"] : s.notifications.channels.filter((c) => c !== "whatsapp") })}
            />
            <CheckField label="WhatsApp configured" checked={s.notifications.whatsappConfigured} onChange={(v) => set("notifications", { whatsappConfigured: v })} />
          </div>
          <p className="mt-2 text-xs text-muted">WhatsApp is off in the demo unless configured here.</p>
        </section>

        <section className={cardCls}>
          <h2 className="mb-3 font-display text-lg font-bold">Security settings</h2>
          <div className="flex flex-wrap items-end gap-3">
            <CheckField label="Watermark enabled" checked={s.designProtection.watermarkEnabled} onChange={(v) => set("designProtection", { watermarkEnabled: v })} />
            <CheckField label="Right-click deterrent on previews" checked={s.designProtection.rightClickDisabled} onChange={(v) => set("designProtection", { rightClickDisabled: v })} />
            <div className="min-w-56 flex-1">
              <TextField label="Watermark text" value={s.designProtection.watermarkText} onChange={(v) => set("designProtection", { watermarkText: v })} />
            </div>
          </div>
          <p className="mt-2 text-xs text-muted">Customer account settings (registration, suspension rules) are managed per account under Customers; passwords are scrypt-hashed and sessions are server-side with the httpOnly kk_session cookie.</p>
        </section>

        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={saving} className={btnPrimary}>{saving ? "Saving…" : "Save all settings"}</button>
        </div>
      </form>

      <section className={`${cardCls} mt-6 border-danger/40`}>
        <h2 className="mb-2 font-display text-lg font-bold text-danger">Danger zone</h2>
        <p className="mb-3 text-[13px] text-muted">Resetting re-runs the seed and restores all demo data (products, customers, orders, bookings, customizations, entitlements, audit log). Any changes made in the demo are lost.</p>
        <button type="button" onClick={resetDemo} className={btnDanger}>
          {confirmReset ? "Click again to confirm reset" : "Reset demo data"}
        </button>
        {confirmReset ? <p className="mt-2 text-xs text-danger">This cannot be undone.</p> : null}
      </section>
    </div>
  );
}
