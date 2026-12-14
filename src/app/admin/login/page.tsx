"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Loader2, AlertCircle } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) {
        setError(data?.error || "Unable to sign in.");
        setLoading(false);
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-ivory px-5 py-12">
      <div className="w-full max-w-md border editorial-border bg-ivory-soft p-8 sm:p-10 space-y-8 shadow-xs">
        <div className="space-y-2 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center bg-forest text-gold-light font-serif text-xl border border-gold/30">
            HT
          </div>
          <p className="pt-2 text-[11px] font-medium uppercase tracking-[0.22em] text-gold">
            Hana Tesfaye Debele
          </p>
          <h1 className="font-serif text-3xl font-medium text-forest">
            CMS &amp; Admin Portal
          </h1>
          <p className="text-xs text-muted">
            Authorized personnel only. All access is logged.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 border border-burgundy/40 bg-burgundy/5 p-3.5 text-xs text-burgundy"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <label htmlFor="email" className="block text-xs font-medium uppercase tracking-wider text-charcoal/80">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-charcoal/20 bg-ivory px-4 py-3 text-sm focus:border-forest focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="password" className="block text-xs font-medium uppercase tracking-wider text-charcoal/80">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-charcoal/20 bg-ivory px-4 py-3 text-sm focus:border-forest focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 bg-forest px-6 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-ivory transition-colors hover:bg-forest-deep disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Lock className="h-4 w-4 text-gold-light" />
            )}
            <span>{loading ? "Signing In..." : "Sign In"}</span>
          </button>
        </form>

        <div className="flex items-center justify-between border-t editorial-border pt-5 text-xs text-muted">
          <Link href="/admin/reset-password" className="hover:text-forest underline underline-offset-4">
            Reset Password
          </Link>
          <Link href="/en" className="hover:text-forest">
            ← Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}
