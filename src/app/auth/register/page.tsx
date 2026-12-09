"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/client-api";
import DemoBanner from "@/components/DemoBanner";
import Logo from "@/components/Logo";
import { toast } from "@/components/Toast";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", address: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function set<K extends keyof typeof form>(key: K, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api("/api/auth/register", {
        method: "POST",
        body: JSON.stringify(form),
      });
      toast("Account created — welcome to Kwadat Kente Gallery");
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-bg text-ink">
      <DemoBanner />
      <div className="mx-auto max-w-md px-4 py-10">
        <div className="flex flex-col items-center text-center">
          <Logo width={120} />
          <h1 className="mt-4 font-display text-3xl font-bold">Create your account</h1>
          <p className="mt-2 text-sm text-muted">
            Register to order, book consultations and customize your own kente. Guests can purchase
            without an account, but customization needs a registered account.
          </p>
        </div>

        <form onSubmit={submit} className="mt-8 rounded-2xl border border-border bg-surface p-6">
          {error && (
            <p className="mb-4 rounded-xl border border-accent-deep/30 bg-accent-deep/5 px-4 py-3 text-sm text-accent-deep" role="alert">
              {error}
            </p>
          )}
          <label className="block text-sm font-semibold">
            Full name
            <input type="text" required value={form.name} onChange={(e) => set("name", e.target.value)} className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2.5 font-normal" placeholder="Abena Mensah" autoComplete="name" />
          </label>
          <label className="mt-4 block text-sm font-semibold">
            Email
            <input type="email" required value={form.email} onChange={(e) => set("email", e.target.value)} className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2.5 font-normal" placeholder="you@example.com" autoComplete="email" />
          </label>
          <label className="mt-4 block text-sm font-semibold">
            Phone / WhatsApp
            <input type="tel" required value={form.phone} onChange={(e) => set("phone", e.target.value)} className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2.5 font-normal" placeholder="+233 24 000 0000" autoComplete="tel" />
          </label>
          <label className="mt-4 block text-sm font-semibold">
            Password
            <input type="password" required minLength={8} value={form.password} onChange={(e) => set("password", e.target.value)} className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2.5 font-normal" placeholder="At least 8 characters" autoComplete="new-password" />
          </label>
          <label className="mt-4 block text-sm font-semibold">
            Delivery address <span className="font-normal text-muted">(optional)</span>
            <textarea value={form.address} onChange={(e) => set("address", e.target.value)} rows={2} className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2.5 font-normal" placeholder="Street, area, city" autoComplete="street-address" />
          </label>
          <button type="submit" disabled={busy} className="mt-6 w-full rounded-full bg-accent px-5 py-3 font-semibold text-accent-ink disabled:opacity-50">
            {busy ? "Creating your account…" : "Create account"}
          </button>
          <p className="mt-4 text-center text-sm text-muted">
            Already have an account? <Link href="/auth/login" className="underline">Sign in</Link>
          </p>
        </form>

        <p className="mt-6 rounded-2xl border border-border bg-surface px-4 py-3 text-xs text-muted">
          Demo — this creates a demo account in the gallery’s demo data. Your customization access
          starts as “not activated” until the access payment is verified. Demo — prices, payments and
          data are placeholders.
        </p>
      </div>
    </main>
  );
}
