"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, LogIn, UserPlus } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { NexNikkLogo } from "@/components/ui/NexNikkLogo";
import { GoogleIcon } from "@/components/ui/TechLogo";

export default function LoginPage() {
  const router = useRouter();
  const { user, role, loading, configured, signIn, signUp, signInWithGoogle } = useAuth();

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && user) {
      router.replace(role === "admin" ? "/admin" : "/dashboard");
    }
  }, [loading, user, role, router]);

  const switchMode = (next: "signin" | "signup") => {
    setMode(next);
    setDisplayName("");
    setEmail("");
    setPassword("");
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const resolvedRole =
        mode === "signin"
          ? await signIn(email.trim(), password)
          : await signUp(email.trim(), password, displayName.trim());
      router.push(resolvedRole === "admin" ? "/admin" : "/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    setSubmitting(true);
    try {
      const resolvedRole = await signInWithGoogle();
      router.push(resolvedRole === "admin" ? "/admin" : "/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google sign-in failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "mt-1.5 min-h-[44px] w-full rounded-xl border border-white/15 bg-[#030712] px-4 py-2.5 text-base text-[#F5F7FF] placeholder:text-[#8E98BC] focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/30";

  if (loading || user) {
    return (
      <section className="mx-auto flex min-h-[75vh] max-w-md items-center justify-center px-4 py-16">
        <p className="text-base text-[#C3C9E0]">
          {user ? "Opening your workspace..." : "Checking session..."}
        </p>
      </section>
    );
  }

  return (
    <section className="mx-auto flex min-h-[75vh] max-w-md items-center px-4 py-16">
      <GlassCard className="w-full p-7 sm:p-8 space-y-6" hoverEffect={false}>
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <NexNikkLogo size="md" showText={false} />
          </div>
          <h1 className="text-2xl font-bold text-[#F5F7FF]">
            {mode === "signin" ? "NexNikk Portal Login" : "Create Client Account"}
          </h1>
          <p className="text-sm text-[#C3C9E0]">
            Access your project status, messages, and deliverables.
          </p>
        </div>

        {!configured && (
          <div className="rounded-xl border border-amber-400/40 bg-amber-500/15 p-3.5 text-sm text-amber-200 flex items-start gap-2.5">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>
              Firebase environment keys are not configured yet. Add your Firebase keys to{" "}
              <code>.env.local</code> to enable live authentication.
            </span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#030712] border border-white/10 p-1">
          <button
            type="button"
            onClick={() => switchMode("signin")}
            className={`min-h-[44px] rounded-lg py-2 text-sm font-semibold transition-colors cursor-pointer ${
              mode === "signin"
                ? "bg-gradient-brand text-[#F5F7FF]"
                : "text-[#C3C9E0] hover:text-[#F5F7FF]"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => switchMode("signup")}
            className={`min-h-[44px] rounded-lg py-2 text-sm font-semibold transition-colors cursor-pointer ${
              mode === "signup"
                ? "bg-gradient-brand text-[#F5F7FF]"
                : "text-[#C3C9E0] hover:text-[#F5F7FF]"
            }`}
          >
            Client Sign Up
          </button>
        </div>

        <form key={mode} onSubmit={handleSubmit} autoComplete="off" className="space-y-4">
          {/* Hidden dummy fields absorb aggressive browser credential autofill */}
          <input type="text" name="fake_user" autoComplete="username" className="hidden" aria-hidden="true" tabIndex={-1} />
          <input type="password" name="fake_pass" autoComplete="current-password" className="hidden" aria-hidden="true" tabIndex={-1} />

          {mode === "signup" && (
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#C3C9E0]">
                Full Name
              </label>
              <input
                type="text"
                name="nexnikk_client_name"
                autoComplete="off"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Your name"
                className={inputClass}
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#C3C9E0]">
              Email
            </label>
            <input
              type="email"
              name={mode === "signin" ? "nexnikk_portal_email" : "nexnikk_signup_email"}
              autoComplete="off"
              readOnly
              onFocus={(e) => e.currentTarget.removeAttribute("readonly")}
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#C3C9E0]">
              Password
            </label>
            <input
              type="password"
              name={mode === "signin" ? "nexnikk_portal_secret" : "nexnikk_signup_secret"}
              autoComplete="new-password"
              readOnly
              onFocus={(e) => e.currentTarget.removeAttribute("readonly")}
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className={inputClass}
            />
          </div>

          {error && (
            <p role="alert" className="rounded-xl border border-rose-400/40 bg-rose-500/15 px-3 py-2 text-sm font-medium text-rose-200">
              {error}
            </p>
          )}

          <Button
            type="submit"
            variant="primary"
            className="w-full"
            disabled={submitting || !configured}
          >
            {mode === "signin" ? (
              <>
                <LogIn className="h-4 w-4" /> Sign In
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4" /> Create Account
              </>
            )}
          </Button>
        </form>

        <div className="relative flex items-center justify-center text-xs text-[#9AA3C2]">
          <span className="h-px flex-1 bg-white/10" />
          <span className="px-3">or</span>
          <span className="h-px flex-1 bg-white/10" />
        </div>

        <Button
          type="button"
          variant="secondary"
          className="w-full"
          disabled={submitting || !configured}
          onClick={handleGoogle}
        >
          <GoogleIcon className="h-5 w-5" /> Continue with Google
        </Button>
      </GlassCard>
    </section>
  );
}
