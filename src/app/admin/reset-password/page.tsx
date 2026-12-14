"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Loader2, CheckCircle2, AlertCircle } from "lucide-react";

export default function ResetPasswordPage() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const res = await fetch("/api/auth/reset-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json().catch(() => null)) as { message?: string; error?: string } | null;
      if (!res.ok) {
        setError(data?.error || "Unable to process request.");
      } else {
        setMessage(data?.message || "Reset instructions issued.");
      }
    } catch {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const res = await fetch("/api/auth/reset-confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) {
        setError(data?.error || "Unable to reset password.");
      } else {
        setMessage("Password updated successfully. You may now sign in.");
      }
    } catch {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-ivory px-5 py-12">
      <div className="w-full max-w-md border editorial-border bg-ivory-soft p-8 sm:p-10 space-y-6">
        <div className="space-y-1 text-center">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-gold">
            Account Security
          </p>
          <h1 className="font-serif text-3xl font-medium text-forest">
            {token ? "Set New Password" : "Reset Password"}
          </h1>
        </div>

        {error && (
          <div className="flex items-start gap-2 border border-burgundy/40 bg-burgundy/5 p-3 text-xs text-burgundy">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {message && (
          <div className="flex items-start gap-2 border border-emerald-900/30 bg-emerald-950/5 p-3 text-xs text-emerald-950">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{message}</span>
          </div>
        )}

        {token ? (
          <form onSubmit={handleConfirmReset} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="newPassword" className="block text-xs font-medium uppercase tracking-wider">
                New Password (min 10 chars)
              </label>
              <input
                id="newPassword"
                type="password"
                required
                minLength={10}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-charcoal/20 bg-ivory px-4 py-3 text-sm focus:border-forest focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 bg-forest px-6 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-ivory hover:bg-forest-deep"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>Update Password</span>
            </button>
          </form>
        ) : (
          <form onSubmit={handleRequestReset} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="resetEmail" className="block text-xs font-medium uppercase tracking-wider">
                Admin Email
              </label>
              <input
                id="resetEmail"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-charcoal/20 bg-ivory px-4 py-3 text-sm focus:border-forest focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 bg-forest px-6 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-ivory hover:bg-forest-deep"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>Request Reset Link</span>
            </button>
          </form>
        )}

        <div className="border-t editorial-border pt-4 text-center text-xs">
          <Link href="/admin/login" className="text-forest hover:text-gold underline underline-offset-4">
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
