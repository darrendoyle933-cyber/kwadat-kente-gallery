"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Logo from "@/components/Logo";
import { api } from "@/lib/client-api";
import { toast } from "@/components/Toast";
import { btnPrimary, inputCls, labelCls } from "@/components/admin/StatCard";

const DEMO_LOGINS: { email: string; role: string }[] = [
  { email: "super@kwadat.local", role: "Super Administrator" },
  { email: "content@kwadat.local", role: "Product / Content Manager" },
  { email: "orders@kwadat.local", role: "Order Manager" },
  { email: "consult@kwadat.local", role: "Consultation Manager" },
  { email: "custom@kwadat.local", role: "Customization Manager" },
];

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(true);

  // Already signed in as an admin? The overview endpoint only answers for admins.
  useEffect(() => {
    let alive = true;
    api("/api/admin/overview")
      .then(() => {
        if (alive) router.replace("/admin/overview");
      })
      .catch(() => {
        if (alive) setChecking(false);
      });
    return () => {
      alive = false;
    };
  }, [router]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await api<{ userType: string }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      if (res.userType !== "admin") {
        setError("That account is a customer account, not an admin account. Use one of the demo admin logins below.");
        return;
      }
      toast("Signed in.");
      router.replace("/admin/overview");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed.");
    } finally {
      setBusy(false);
    }
  }

  function fill(email: string) {
    setEmail(email);
    setPassword("kwadat-demo-2026");
  }

  if (checking) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-bg px-4">
        <p className="text-[13px] text-muted">Checking your session…</p>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-bg px-4 py-10">
      <div className="w-full max-w-md">
        <div className="kente-strip kente-strip-top rounded-t-2xl" aria-hidden="true" />
        <div className="rounded-b-2xl border border-t-0 border-border bg-surface p-6 shadow-sm sm:p-8">
          <div className="mb-6 flex justify-center">
            <Logo width={180} />
          </div>
          <h1 className="text-center font-display text-2xl font-bold">Admin sign-in</h1>
          <p className="mt-1 text-center text-[13px] text-muted">Kwadat Kente Gallery — staff only.</p>
          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-email" className={labelCls}>
                Email
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputCls}
                placeholder="super@kwadat.local"
              />
            </div>
            <div>
              <label htmlFor="admin-password" className={labelCls}>
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputCls}
              />
            </div>
            {error ? (
              <p className="rounded-lg border border-danger/40 bg-danger/5 px-3 py-2 text-[13px] text-danger" role="alert">
                {error}
              </p>
            ) : null}
            <button type="submit" disabled={busy} className={`${btnPrimary} w-full`}>
              {busy ? "Signing in…" : "Sign in"}
            </button>
          </form>
          <div className="mt-6 rounded-xl border border-border bg-surface-warm p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">Demo logins — password for all: kwadat-demo-2026</p>
            <ul className="mt-2 space-y-1.5 text-[13px]">
              {DEMO_LOGINS.map((d) => (
                <li key={d.email} className="flex items-center justify-between gap-2">
                  <span>
                    <span className="font-medium">{d.email}</span>
                    <span className="block text-xs text-muted">{d.role}</span>
                  </span>
                  <button type="button" onClick={() => fill(d.email)} className="shrink-0 rounded-lg border border-border bg-surface px-2 py-1 text-xs hover:bg-bg">
                    Use
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <p className="mt-4 text-center text-xs text-muted">Demo — prices, payments and data are placeholders.</p>
        </div>
      </div>
    </main>
  );
}
