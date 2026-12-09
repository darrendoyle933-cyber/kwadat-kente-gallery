"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { api } from "@/lib/client-api";
import DemoBanner from "@/components/DemoBanner";
import Logo from "@/components/Logo";
import { toast } from "@/components/Toast";

function ResetForm() {
  const router = useRouter();
  const search = useSearchParams();
  const [email, setEmail] = useState(search.get("email") ?? "");
  const [token, setToken] = useState(search.get("token") ?? "");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api("/api/auth/reset", {
        method: "POST",
        body: JSON.stringify({ email, token, password }),
      });
      setDone(true);
      toast("Password reset — sign in with your new password");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Reset failed.");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <section className="mt-8 rounded-2xl border border-green/30 bg-green/5 p-6 text-center" role="status">
        <h2 className="font-display text-2xl font-bold text-green">Password updated</h2>
        <p className="mt-2 text-sm text-muted">Your password has been reset. Sign in with the new one.</p>
        <button
          type="button"
          onClick={() => router.push("/auth/login")}
          className="mt-4 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink"
        >
          Go to sign in
        </button>
      </section>
    );
  }

  return (
    <form onSubmit={submit} className="mt-8 rounded-2xl border border-border bg-surface p-6">
      {error && (
        <p className="mb-4 rounded-xl border border-accent-deep/30 bg-accent-deep/5 px-4 py-3 text-sm text-accent-deep" role="alert">
          {error}
        </p>
      )}
      <label className="block text-sm font-semibold">
        Email
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2.5 font-normal" placeholder="you@example.com" autoComplete="email" />
      </label>
      <label className="mt-4 block text-sm font-semibold">
        Reset token
        <input type="text" required value={token} onChange={(e) => setToken(e.target.value)} className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2.5 font-mono text-sm font-normal" placeholder="Paste the token from the forgot-password page" />
      </label>
      <label className="mt-4 block text-sm font-semibold">
        New password
        <input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2.5 font-normal" placeholder="At least 8 characters" autoComplete="new-password" />
      </label>
      <button type="submit" disabled={busy} className="mt-6 w-full rounded-full bg-accent px-5 py-3 font-semibold text-accent-ink disabled:opacity-50">
        {busy ? "Resetting…" : "Reset password"}
      </button>
      <p className="mt-4 text-center text-sm text-muted">
        No token yet? <Link href="/auth/forgot" className="underline">Get one</Link>
      </p>
    </form>
  );
}

export default function ResetPage() {
  return (
    <main className="min-h-screen bg-bg text-ink">
      <DemoBanner />
      <div className="mx-auto max-w-md px-4 py-10">
        <div className="flex flex-col items-center text-center">
          <Logo width={120} />
          <h1 className="mt-4 font-display text-3xl font-bold">Reset your password</h1>
          <p className="mt-2 text-sm text-muted">
            Paste the token from the forgot-password page, then choose a new password.
          </p>
        </div>
        <Suspense fallback={<p className="mt-8 text-center text-muted">Loading…</p>}>
          <ResetForm />
        </Suspense>
      </div>
    </main>
  );
}
