"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, ArrowLeft, AlertTriangle } from "lucide-react";
import { useAdminAuth } from "@/components/AdminAuthProvider";

export default function AdminLoginPage() {
  const { user, loading, configured, signIn } = useAdminAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      router.replace("/admin");
    }
  }, [loading, user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await signIn(email, password);
      router.replace("/admin");
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Invalid credentials or auth error.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#06090e] text-white flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-mono text-zinc-400 hover:text-brand-500 transition-colors mb-8"
        >
          <ArrowLeft className="size-3.5" />
          <span>BACK TO NORVALOR.COM</span>
        </Link>

        <div className="rounded-3xl bg-[#090e17] border border-white/10 p-8 shadow-2xl">
          <div className="flex items-center justify-between mb-6">
            <span className="font-logo text-2xl font-extrabold italic text-brand-500">
              NORVALOR
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 text-[10px] font-mono uppercase">
              <Lock className="size-3" /> Admin
            </span>
          </div>

          <h1 className="font-display text-2xl font-bold text-white">
            Admin Console Sign In
          </h1>
          <p className="text-xs text-zinc-400 mt-1.5">
            Manage website content, SEO metadata, and client enquiries.
          </p>

          {!configured && (
            <div className="mt-5 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-start gap-2.5">
              <AlertTriangle className="size-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Firebase not configured yet</p>
                <p className="text-amber-200/80 mt-0.5">
                  Add your <code className="font-mono">NEXT_PUBLIC_FIREBASE_*</code> keys in{" "}
                  <code className="font-mono">.env.local</code> (see{" "}
                  <code className="font-mono">.env.example</code>) and enable Email/Password Auth in Firebase Console.
                </p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
            <div>
              <label className="block text-xs font-mono text-zinc-400 uppercase tracking-wider mb-1.5">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@norvalor.com"
                className="w-full px-4 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-white text-sm focus:outline-none focus:border-brand-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-zinc-400 uppercase tracking-wider mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-white text-sm focus:outline-none focus:border-brand-500 transition-colors"
              />
            </div>

            {error && (
              <p className="text-xs text-red-400 font-mono bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || !configured}
              className="mt-2 w-full py-3 rounded-xl text-sm font-semibold text-black bg-brand-500 hover:bg-brand-400 disabled:opacity-50 transition-all"
            >
              {submitting ? "Signing in..." : "Sign In"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
