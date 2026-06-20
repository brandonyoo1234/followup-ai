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

const METRICS = [
  { v: "< 60s", k: "call ends → CRM updated" },
  { v: "0", k: "fields typed by hand" },
  { v: "100%", k: "validated before it syncs" },
  { v: "2 min", k: "to connect, end to end" },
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

const OLD_WAY = [
  "Reps retype notes after every call",
  "Half the details never reach the CRM",
  "Action items lost in notebooks",
  "Managers chase reps for updates",
  "Pipeline is a best guess",
];

const NEW_WAY = [
  "Notes write themselves, instantly",
  "Every call captured — nothing dropped",
  "Action items extracted and assigned",
  "The CRM is always current",
  "Pipeline reflects what actually happened",
];

const FAQ = [
  {
    q: "How does it capture my calls?",
    a: "Connect Zoom or Google Meet once. The moment a recorded call ends, the recording flows in automatically — no bot to invite, nothing to remember.",
  },
  {
    q: "Is the AI accurate enough to trust?",
    a: "Every extraction is checked against a strict schema before anything is written to your CRM. Invalid output is rejected, never pushed — and you see the structured result for every call.",
  },
  {
    q: "Where does my data go?",
    a: "Audio is transcribed and then deleted from our storage immediately. Structured data is written to your CRM and stored encrypted. We never sell your data or train models on your calls.",
  },
  {
    q: "Which CRMs do you support?",
    a: "HubSpot today, with more on the way. Contacts, notes, and deal stages are written straight to your pipeline.",
  },
  {
    q: "How long does setup take?",
    a: "Under two minutes. Sign in, connect your call source and HubSpot, and your next recorded call lands in the dashboard on its own.",
  },
  {
    q: "What does it cost?",
    a: "Flat monthly pricing, cancel anytime. Every plan includes full AI extraction and CRM sync. See the plans above.",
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
            <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
              <a href="#how">How it works</a>
            </Button>
            <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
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
      <section className="relative overflow-hidden border-b border-line">
        <div className="glow-gold pointer-events-none absolute inset-0" aria-hidden />
        <div
          className="grid-bg grid-drift mask-fade pointer-events-none absolute inset-0"
          aria-hidden
        />
        <div className="relative mx-auto max-w-6xl px-6 pb-20 pt-16 md:pt-24">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <FadeUp>
                <span className="eyebrow inline-flex items-center gap-2 rounded-full border border-line bg-surface/60 px-3 py-1 text-ink-secondary">
                  <span className="inline-block h-1.5 w-1.5 animate-pulse-dot rounded-full bg-accent" />
                  meeting-to-CRM, on autopilot
                </span>
              </FadeUp>
              <FadeUp delay={0.06}>
                <h1 className="display mt-6 text-5xl leading-[0.98] text-ink md:text-6xl lg:text-[4.6rem]">
                  Every call.
                  <br />
                  Logged.
                  <br />
                  <span className="italic text-accent">Automatically.</span>
                </h1>
              </FadeUp>
              <FadeUp delay={0.12}>
                <p className="mt-7 max-w-md text-base leading-relaxed text-ink-secondary">
                  Followup.ai transcribes your sales calls, extracts the
                  structured data that matters, and pushes it straight to HubSpot.
                  No notes. No copy-paste. No deal slipping through.
                </p>
              </FadeUp>
              <FadeUp delay={0.18}>
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Button asChild variant="accent" size="lg">
                    <Link href="/auth">Start syncing free</Link>
                  </Button>
                  <Button asChild variant="outline" size="lg">
                    <a href="#how">See how it works</a>
                  </Button>
                </div>
              </FadeUp>
              <FadeUp delay={0.24}>
                <p className="mono mt-5 text-xs text-ink-muted">
                  No credit card · connects in under 2 minutes
                </p>
              </FadeUp>
            </div>

            <FadeUp delay={0.1}>
              <LiveTerminal />
            </FadeUp>
          </div>
        </div>
      </section>

      {/* ── Metrics band ────────────────────────────────── */}
      <section className="border-b border-line bg-surface/40">
        <div className="mx-auto grid max-w-6xl grid-cols-2 divide-line md:grid-cols-4 md:divide-x">
          {METRICS.map((m) => (
            <div key={m.k} className="px-6 py-8">
              <p className="display text-4xl text-accent md:text-[2.75rem]">
                {m.v}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
                {m.k}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Pipeline strip ──────────────────────────────── */}
      <section id="how" className="border-b border-line">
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
          <h2 className="display text-3xl tracking-tight md:text-4xl">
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
              <div className="h-full bg-background p-8 transition-colors hover:bg-surface/40">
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

      {/* ── The old way vs Followup ─────────────────────── */}
      <section className="border-y border-line bg-surface/40">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <RevealOnScroll>
            <h2 className="display text-3xl tracking-tight md:text-4xl">
              Two ways to run a pipeline.
            </h2>
            <p className="mt-3 max-w-lg text-ink-secondary">
              One depends on tired reps remembering to type. The other just
              happens.
            </p>
          </RevealOnScroll>
          <div className="mt-12 grid gap-5 md:grid-cols-2">
            <RevealOnScroll>
              <div className="h-full rounded-md border border-line bg-background p-7">
                <span className="badge text-ink-muted">// the old way</span>
                <ul className="mt-5 space-y-3">
                  {OLD_WAY.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 text-sm text-ink-secondary"
                    >
                      <span className="mono mt-0.5 text-danger">✗</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </RevealOnScroll>
            <RevealOnScroll delay={0.06}>
              <div className="h-full rounded-md border border-accent bg-background p-7 shadow-[0_0_60px_-20px_rgba(244,182,62,0.3)]">
                <span className="badge text-accent">// with followup.ai</span>
                <ul className="mt-5 space-y-3">
                  {NEW_WAY.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 text-sm text-ink"
                    >
                      <span className="mono mt-0.5 text-accent">✓</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </section>

      {/* ── Pricing ─────────────────────────────────────── */}
      <section id="pricing" className="border-b border-line">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <RevealOnScroll>
            <h2 className="display text-3xl tracking-tight md:text-4xl">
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
                    plan.recommended
                      ? "border-accent shadow-[0_0_60px_-20px_rgba(244,182,62,0.3)]"
                      : "border-line",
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

      {/* ── FAQ ─────────────────────────────────────────── */}
      <section className="border-b border-line bg-surface/40">
        <div className="mx-auto max-w-3xl px-6 py-24">
          <RevealOnScroll>
            <h2 className="display text-3xl tracking-tight md:text-4xl">
              Questions, answered.
            </h2>
          </RevealOnScroll>
          <div className="mt-10 divide-y divide-line border-y border-line">
            {FAQ.map((item) => (
              <details key={item.q} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 [&::-webkit-details-marker]:hidden">
                  <span className="text-sm font-medium text-ink">{item.q}</span>
                  <span className="mono shrink-0 text-accent transition-transform duration-200 group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="max-w-2xl pb-5 text-sm leading-relaxed text-ink-secondary">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ── Final CTA ───────────────────────────────────── */}
      <section className="relative overflow-hidden border-b border-line">
        <div className="glow-gold pointer-events-none absolute inset-0" aria-hidden />
        <div
          className="grid-bg mask-fade pointer-events-none absolute inset-0"
          aria-hidden
        />
        <div className="relative mx-auto max-w-3xl px-6 py-28 text-center">
          <FadeUp>
            <span className="eyebrow text-ink-muted">stop typing call notes</span>
            <h2 className="display mt-5 text-4xl tracking-tight md:text-5xl">
              Your next call can{" "}
              <span className="italic text-accent">log itself.</span>
            </h2>
            <p className="mx-auto mt-5 max-w-md text-ink-secondary">
              Connect once and every recorded call turns into clean CRM data —
              automatically, from here on.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button asChild variant="accent" size="lg">
                <Link href="/auth">Start syncing free</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <a href="#pricing">View pricing</a>
              </Button>
            </div>
            <p className="mono mt-4 text-xs text-ink-muted">
              No credit card required
            </p>
          </FadeUp>
        </div>
      </section>

      {/* ── Footer ──────────────────────────────────────── */}
      <footer>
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
