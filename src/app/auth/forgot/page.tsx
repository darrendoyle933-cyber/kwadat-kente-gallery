"use client";

import { useState } from "react";
import Link from "next/link";
import { api } from "@/lib/client-api";
import AuthSplit from "@/components/AuthSplit";

export default function ForgotPage() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [token, setToken] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setToken(null);
    try {
      const d = await api<{ ok: boolean; demoToken?: string }>("/api/auth/forgot", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      if (d.demoToken) setToken(d.demoToken);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start the reset.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthSplit
      title="Forgot your password?"
      subtitle="Enter the email on your account and we will give you a reset token."
    >
      <form onSubmit={submit} className="rounded-2xl border border-border bg-surface p-6">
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
          <button type="submit" disabled={busy} className="mt-6 w-full rounded-full bg-accent px-5 py-3 font-semibold text-accent-ink disabled:opacity-50">
            {busy ? "Sending…" : "Get a reset token"}
          </button>
        </form>

        {token && (
          <section className="mt-6 rounded-2xl border border-accent/50 bg-surface p-6" aria-label="Demo reset token">
            <h2 className="font-display text-lg font-bold">Your demo reset token</h2>
            <p className="mt-1 text-sm text-muted">
              In the demo the token is shown here instead of being emailed. It is also logged by the
              server. Use it on the reset page within the hour.
            </p>
            <p className="mt-3 break-all rounded-lg bg-bg px-3 py-2 font-mono text-sm">{token}</p>
            <Link
              href={`/auth/reset?email=${encodeURIComponent(email)}&token=${encodeURIComponent(token)}`}
              className="mt-4 inline-block rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink"
            >
              Continue to reset your password →
            </Link>
          </section>
        )}

        <p className="mt-6 text-center text-sm text-muted">
          Remembered it? <Link href="/auth/login" className="underline">Back to sign in</Link>
        </p>
    </AuthSplit>
  );
}
