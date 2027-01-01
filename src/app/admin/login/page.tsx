"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, LogIn } from "lucide-react";
import { YpMonogram } from "@/components/layout/yp-monogram";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setErrorMessage(error.message);
        setIsSubmitting(false);
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setErrorMessage("Unable to sign in right now. Check Supabase configuration.");
      setIsSubmitting(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-md flex-col justify-center px-4 py-16">
      <div className="rounded-xl border border-white/10 bg-[#0b0d1e]/95 p-6 shadow-xl sm:p-8">
        <div className="flex items-center gap-3">
          <YpMonogram className="h-9 w-9" />
          <div>
            <p className="font-mono text-xs tracking-wider text-cyan-300 uppercase">
              Owner Portal
            </p>
            <h1 className="font-display text-xl font-semibold text-white">
              Admin Sign In
            </h1>
          </div>
        </div>

        <p className="mt-4 text-sm text-slate-400">
          Restricted to the portfolio owner. Public registration is disabled.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="block font-mono text-xs tracking-wider text-slate-300 uppercase"
            >
              Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#060611] px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
              placeholder="owner@example.com"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block font-mono text-xs tracking-wider text-slate-300 uppercase"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#060611] px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
            />
          </div>

          {errorMessage ? (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-lg border border-rose-400/40 bg-rose-400/10 px-3.5 py-2.5 text-xs text-rose-200"
            >
              <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
          ) : null}

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-cyan-400 px-4 py-2.5 text-sm font-semibold text-[#060611] transition-colors hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            <span>{isSubmitting ? "Signing in..." : "Sign in"}</span>
          </button>
        </form>
      </div>
    </main>
  );
}
