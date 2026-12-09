"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/client-api";
import DemoBanner from "@/components/DemoBanner";
import Logo from "@/components/Logo";
import { toast } from "@/components/Toast";

const DEMO_LOGINS = [
  { email: "abena@demo.local", password: "kwadat-demo-2026", label: "Customer — Abena Mensah" },
  { email: "kwame@demo.local", password: "kwadat-demo-2026", label: "Customer — Kwame Asante (entitlement used)" },
  { email: "kofi@demo.local", password: "kwadat-demo-2026", label: "Customer — Kofi Mensah (access not activated)" },
  { email: "super@kwadat.local", password: "kwadat-demo-2026", label: "Super Administrator" },
  { email: "content@kwadat.local", password: "kwadat-demo-2026", label: "Product / Content Manager" },
  { email: "orders@kwadat.local", password: "kwadat-demo-2026", label: "Order Manager" },
  { email: "consult@kwadat.local", password: "kwadat-demo-2026", label: "Consultation Manager" },
  { email: "custom@kwadat.local", password: "kwadat-demo-2026", label: "Customization Manager" },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const d = await api<{ userType: "customer" | "admin"; user: { name: string } }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      toast(`Welcome back, ${d.user.name}`);
      router.push(d.userType === "admin" ? "/admin/overview" : "/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed.");
    } finally {
      setBusy(false);
    }
  }

  function fill(emailValue: string, passwordValue: string) {
    setEmail(emailValue);
    setPassword(passwordValue);
  }

  return (
    <main className="min-h-screen bg-bg text-ink">
      <DemoBanner />
      <div className="mx-auto max-w-md px-4 py-10">
        <div className="flex flex-col items-center text-center">
          <Logo width={120} />
          <h1 className="mt-4 font-display text-3xl font-bold">Sign in</h1>
          <p className="mt-2 text-sm text-muted">
            One sign-in for customers and gallery staff — your role is detected automatically.
          </p>
        </div>

        <form onSubmit={submit} className="mt-8 rounded-2xl border border-border bg-surface p-6">
          {error && (
            <p className="mb-4 rounded-xl border border-accent-deep/30 bg-accent-deep/5 px-4 py-3 text-sm text-accent-deep" role="alert">
              {error}
            </p>
          )}
          <label className="block text-sm font-semibold">
            Email
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2.5 font-normal"
              placeholder="you@example.com"
              autoComplete="email"
            />
          </label>
          <label className="mt-4 block text-sm font-semibold">
            Password
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2.5 font-normal"
              placeholder="Your password"
              autoComplete="current-password"
            />
          </label>
          <button
            type="submit"
            disabled={busy}
            className="mt-6 w-full rounded-full bg-accent px-5 py-3 font-semibold text-accent-ink disabled:opacity-50"
          >
            {busy ? "Signing in…" : "Sign in"}
          </button>
          <div className="mt-4 flex justify-between text-sm">
            <Link href="/auth/forgot" className="underline">Forgot your password?</Link>
            <Link href="/auth/register" className="underline">Create an account</Link>
          </div>
        </form>

        <section className="mt-6 rounded-2xl border border-border bg-surface p-6" aria-label="Demo logins">
          <h2 className="font-display text-lg font-bold">Demo logins</h2>
          <p className="mt-1 text-xs text-muted">
            Demo only — every demo account uses the password <code className="font-mono">kwadat-demo-2026</code>.
            Tap one to fill the form.
          </p>
          <ul className="mt-3 space-y-2">
            {DEMO_LOGINS.map((d) => (
              <li key={d.email}>
                <button
                  type="button"
                  onClick={() => fill(d.email, d.password)}
                  className="flex w-full items-center justify-between gap-2 rounded-lg border border-border px-3 py-2 text-left text-sm hover:bg-surface-warm"
                >
                  <span>
                    <span className="block font-semibold">{d.label}</span>
                    <span className="font-mono text-xs text-muted">{d.email}</span>
                  </span>
                  <span className="shrink-0 text-xs font-semibold text-accent-deep">Fill →</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
