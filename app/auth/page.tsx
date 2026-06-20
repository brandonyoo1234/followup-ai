"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/config";
import { Button } from "@/components/ui/button";
import { FadeUp } from "@/components/motion";

export default function AuthPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function sendMagicLink(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: `${location.origin}/auth/callback` },
      });
      if (error) throw error;
      setSent(true);
    } catch {
      setErr("Could not send the link. Check the email and try again.");
    } finally {
      setLoading(false);
    }
  }

  async function google() {
    setErr(null);
    try {
      const supabase = createClient();
      // signInWithOAuth returns { data, error } — it does NOT throw when the
      // provider isn't configured, so check the error and surface it instead
      // of silently doing nothing.
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: `${location.origin}/auth/callback` },
      });
      if (error) throw error;
      // Fallback: if the SDK returned a URL but didn't auto-redirect, go now.
      if (data?.url) window.location.assign(data.url);
    } catch {
      setErr("Google sign-in isn't set up yet. Use the magic link above.");
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6">
      <FadeUp className="w-full max-w-sm">
        <Link
          href="/"
          className="mono mb-10 block text-center text-sm font-semibold"
        >
          followup<span className="text-accent">.ai</span>
        </Link>

        <div className="rounded-md border border-line bg-surface p-8">
          <h1 className="display text-2xl tracking-tight">Sign in</h1>
          <p className="mt-1.5 text-sm text-ink-secondary">
            Start logging every call automatically.
          </p>

          {sent ? (
            <p className="mono mt-8 text-sm text-accent">
              {"// check your inbox — magic link sent to "}
              {email}
            </p>
          ) : (
            <>
              <form onSubmit={sendMagicLink} className="mt-7 space-y-3">
                <label className="badge block text-ink-muted">email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="mono w-full rounded border border-line bg-background px-3 py-2.5 text-sm text-ink outline-none placeholder:text-ink-muted focus:border-accent"
                />
                <Button
                  type="submit"
                  variant="accent"
                  className="w-full"
                  disabled={loading}
                >
                  {loading ? "Sending…" : "Send magic link"}
                </Button>
              </form>

              <div className="my-5 flex items-center gap-3">
                <hr className="hr flex-1" />
                <span className="mono text-xs text-ink-muted">or</span>
                <hr className="hr flex-1" />
              </div>

              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={google}
              >
                Continue with Google
              </Button>
            </>
          )}

          {err && <p className="mono mt-4 text-xs text-danger">{err}</p>}

          <p className="mt-6 text-[11px] leading-relaxed text-ink-muted">
            By continuing you agree to our{" "}
            <Link href="/terms" className="text-ink-secondary hover:text-accent">
              Terms
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="text-ink-secondary hover:text-accent">
              Privacy Policy
            </Link>
            .
          </p>

          {!isSupabaseConfigured && (
            <p className="mono mt-6 border-t border-line pt-4 text-xs text-ink-muted">
              {"// demo mode: Supabase not connected. "}
              <Link href="/dashboard" className="text-accent hover:underline">
                Browse the dashboard →
              </Link>
            </p>
          )}
        </div>
      </FadeUp>
    </main>
  );
}
