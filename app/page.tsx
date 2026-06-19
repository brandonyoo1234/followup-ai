import Link from "next/link";
import { Button } from "@/components/ui/button";
import { LiveTerminal } from "@/components/landing/terminal";
import { FadeUp, RevealOnScroll } from "@/components/motion";
import { PLANS } from "@/lib/config";
import { cn } from "@/lib/utils";

const PIPELINE = [
  "Call ends",
  "Webhook fires",
  "Transcribe",
  "Extract",
  "Sync to CRM",
];

const FEATURES = [
  {
    k: "01",
    t: "Zero manual entry",
    d: "Reps stop typing call notes. The CRM is updated before they leave the room.",
  },
  {
    k: "02",
    t: "Structured, not summarized",
    d: "Contacts, action items, deal stage, next steps — validated JSON, never raw AI text.",
  },
  {
    k: "03",
    t: "Capture everywhere",
    d: "Zoom and Google Meet recordings flow in automatically the moment a call ends.",
  },
  {
    k: "04",
    t: "HubSpot-native",
    d: "Contacts created, notes attached, deals advanced — written straight to your pipeline.",
  },
];

export default function LandingPage() {
  return (
    <main className="min-h-screen">
      {/* ── Nav ─────────────────────────────────────────── */}
      <nav className="sticky top-0 z-50 border-b border-line bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
          <Link href="/" className="mono text-sm font-semibold tracking-tight">
            followup<span className="text-accent">.ai</span>
          </Link>
          <div className="flex items-center gap-1">
            <Button asChild variant="ghost" size="sm">
              <a href="#pricing">Pricing</a>
            </Button>
            <Button asChild variant="ghost" size="sm">
              <Link href="/auth">Sign in</Link>
            </Button>
            <Button asChild variant="accent" size="sm">
              <Link href="/auth">Get started</Link>
            </Button>
          </div>
        </div>
      </nav>

      {/* ── Hero ────────────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-6 pb-20 pt-16 md:pt-24">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <FadeUp>
            <span className="badge text-ink-muted">
              // meeting-to-CRM, on autopilot
            </span>
            <h1 className="mono mt-5 text-4xl font-bold leading-[1.05] tracking-tighter text-ink md:text-5xl lg:text-6xl">
              Every call.
              <br />
              Logged.
              <br />
              <span className="text-accent">Automatically.</span>
            </h1>
            <p className="mt-6 max-w-md text-base leading-relaxed text-ink-secondary">
              Followup.ai transcribes your sales calls, extracts the structured
              data that matters, and pushes it straight to HubSpot. No notes. No
              copy-paste. No deal slipping through.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button asChild variant="accent" size="lg">
                <Link href="/auth">Start syncing free</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <a href="#how">See how it works</a>
              </Button>
            </div>
            <p className="mono mt-4 text-xs text-ink-muted">
              No credit card · connects in under 2 minutes
            </p>
          </FadeUp>

          <FadeUp delay={0.08}>
            <LiveTerminal />
          </FadeUp>
        </div>
      </section>

      {/* ── Pipeline strip ──────────────────────────────── */}
      <section id="how" className="border-y border-line bg-surface/40">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-y-3 px-6 py-5">
          {PIPELINE.map((step, i) => (
            <div key={step} className="flex items-center gap-3">
              <span className="badge text-ink-muted">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="mono text-sm text-ink-secondary">{step}</span>
              {i < PIPELINE.length - 1 && (
                <span className="ml-3 text-ink-muted">→</span>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ────────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-6 py-24">
        <RevealOnScroll>
          <h2 className="mono text-2xl font-semibold tracking-tighter md:text-3xl">
            Built like a tool, not a toy.
          </h2>
          <p className="mt-3 max-w-lg text-ink-secondary">
            Dense, fast, and precise. The data your pipeline runs on, captured
            without anyone lifting a finger.
          </p>
        </RevealOnScroll>
        <div className="mt-12 grid gap-px overflow-hidden rounded-md border border-line bg-line sm:grid-cols-2">
          {FEATURES.map((f, i) => (
            <RevealOnScroll key={f.k} delay={i * 0.04}>
              <div className="h-full bg-background p-8">
                <span className="badge text-accent">{f.k}</span>
                <h3 className="mt-4 text-lg font-semibold tracking-tight">
                  {f.t}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                  {f.d}
                </p>
              </div>
            </RevealOnScroll>
          ))}
        </div>
      </section>

      {/* ── Pricing ─────────────────────────────────────── */}
      <section id="pricing" className="border-t border-line bg-surface/40">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <RevealOnScroll>
            <h2 className="mono text-2xl font-semibold tracking-tighter md:text-3xl">
              Pricing
            </h2>
            <p className="mt-3 text-ink-secondary">
              Flat monthly. Cancel anytime. Every plan includes AI extraction.
            </p>
          </RevealOnScroll>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {PLANS.map((plan, i) => (
              <RevealOnScroll key={plan.id} delay={i * 0.05}>
                <div
                  className={cn(
                    "flex h-full flex-col rounded-md border bg-background p-7",
                    plan.recommended ? "border-accent" : "border-line",
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="mono text-sm font-semibold tracking-wide">
                      {plan.name}
                    </span>
                    {plan.recommended && (
                      <span className="badge text-accent">[recommended]</span>
                    )}
                  </div>
                  <div className="mt-5 flex items-baseline gap-1">
                    <span className="mono text-4xl font-bold tracking-tight">
                      ${plan.price}
                    </span>
                    <span className="mono text-sm text-ink-muted">/mo</span>
                  </div>
                  <p className="mt-3 text-sm text-ink-secondary">{plan.blurb}</p>
                  <hr className="hr my-6" />
                  <ul className="flex-1 space-y-2.5">
                    {plan.features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-2 text-sm text-ink-secondary"
                      >
                        <span className="mt-0.5 text-accent">›</span>
                        {feat}
                      </li>
                    ))}
                  </ul>
                  <Button
                    asChild
                    variant={plan.recommended ? "accent" : "outline"}
                    className="mt-7"
                  >
                    <a href={`/api/billing/checkout?plan=${plan.id}`}>
                      Choose {plan.name.charAt(0) + plan.name.slice(1).toLowerCase()}
                    </a>
                  </Button>
                </div>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* ── Footer ──────────────────────────────────────── */}
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-6 py-10 sm:flex-row sm:items-center">
          <span className="mono text-sm">
            followup<span className="text-accent">.ai</span>
          </span>
          <div className="flex items-center gap-5">
            <Link href="/terms" className="mono text-xs text-ink-muted hover:text-ink">
              Terms
            </Link>
            <Link href="/privacy" className="mono text-xs text-ink-muted hover:text-ink">
              Privacy
            </Link>
            <span className="mono text-xs text-ink-muted">
              © {new Date().getFullYear()} Followup.ai
            </span>
          </div>
        </div>
      </footer>
    </main>
  );
}
