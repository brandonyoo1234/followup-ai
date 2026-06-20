import Link from "next/link";
import { Button } from "@/components/ui/button";
import { LiveTerminal } from "@/components/landing/terminal";
import { FadeUp, RevealOnScroll } from "@/components/motion";
import { PLANS } from "@/lib/config";
import { cn } from "@/lib/utils";

const PIPELINE = [
  { step: "Call ends", detail: "Zoom or Meet finishes recording" },
  { step: "Webhook fires", detail: "We're notified the instant it's done" },
  { step: "Transcribe", detail: "Audio → text, then audio is deleted" },
  { step: "Extract", detail: "Claude pulls the structured fields" },
  { step: "Sync to CRM", detail: "Written straight into HubSpot" },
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

/**
 * Editorial "field report" section: a left index rail (number + kicker) with a
 * vertical hairline, and the content in the wide right column. The rail collapses
 * above the content on mobile.
 */
function Filed({
  n,
  kicker,
  id,
  className,
  children,
}: {
  n: string;
  kicker: string;
  id?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className={cn("border-b border-line", className)}>
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid grid-cols-12">
          <div className="col-span-12 flex items-baseline gap-4 pt-10 md:col-span-3 md:flex-col md:items-start md:gap-2 md:py-16">
            <span className="display text-2xl text-accent">{n}</span>
            <span className="eyebrow text-ink-muted">{kicker}</span>
          </div>
          <div className="col-span-12 pb-14 pt-6 md:col-span-9 md:border-l md:border-line md:py-16 md:pl-10 lg:pl-14">
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function LandingPage() {
  return (
    <main className="min-h-screen">
      {/* ── Masthead ─────────────────────────────────────── */}
      <header className="sticky top-0 z-50 bg-background/85 backdrop-blur">
        <nav className="border-b border-line">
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
        {/* kicker rule — the broadsheet strapline */}
        <div className="border-b border-line bg-surface/30">
          <div className="mx-auto flex max-w-6xl items-center gap-4 px-6 py-1.5">
            <span className="eyebrow text-ink-muted">Est. 2026</span>
            <span className="hr flex-1" />
            <span className="eyebrow hidden text-ink-secondary sm:inline">
              Automated meeting-to-CRM intelligence
            </span>
            <span className="hr flex-1" />
            <span className="eyebrow text-ink-muted">No. 01</span>
          </div>
        </div>
      </header>

      {/* ── Hero — oversized broadsheet headline ─────────── */}
      <section className="relative overflow-hidden border-b border-line">
        <div className="glow-gold pointer-events-none absolute inset-0" aria-hidden />
        <div
          className="grid-bg grid-drift mask-fade pointer-events-none absolute inset-0"
          aria-hidden
        />
        <div className="relative mx-auto max-w-6xl px-6 pt-14 md:pt-20">
          <FadeUp>
            <div className="flex items-center gap-3">
              <span className="inline-block h-1.5 w-1.5 animate-pulse-dot rounded-full bg-accent" />
              <span className="eyebrow text-ink-secondary">
                The brief — meeting-to-CRM, on autopilot
              </span>
            </div>
          </FadeUp>
          <FadeUp delay={0.06}>
            <h1 className="display mt-7 text-[clamp(3rem,11vw,7.5rem)] leading-[0.9] text-ink">
              Every call.
              <br />
              Logged.{" "}
              <span className="italic text-accent">Automatically.</span>
            </h1>
          </FadeUp>
        </div>

        {/* supporting row: copy + spec on the left, live terminal on the right */}
        <div className="relative mx-auto mt-12 max-w-6xl border-t border-line px-6">
          <div className="grid grid-cols-12">
            <div className="col-span-12 py-10 md:col-span-5 md:py-12">
              <FadeUp delay={0.12}>
                <p className="max-w-md text-base leading-relaxed text-ink-secondary">
                  Followup.ai transcribes your sales calls, extracts the
                  structured data that matters, and pushes it straight to
                  HubSpot. No notes. No copy-paste. No deal slipping through.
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
                <dl className="mt-10 grid grid-cols-3 gap-px border border-line bg-line text-center">
                  {[
                    ["engine", "sonnet-4"],
                    ["sources", "zoom·meet"],
                    ["crm", "hubspot"],
                  ].map(([k, v]) => (
                    <div key={k} className="bg-background px-2 py-3">
                      <dt className="eyebrow text-ink-muted">{k}</dt>
                      <dd className="mono mt-1 text-xs text-ink">{v}</dd>
                    </div>
                  ))}
                </dl>
              </FadeUp>
            </div>
            <div className="col-span-12 py-10 md:col-span-7 md:border-l md:border-line md:py-12 md:pl-10 lg:pl-14">
              <FadeUp delay={0.1}>
                <LiveTerminal />
              </FadeUp>
            </div>
          </div>
        </div>
      </section>

      {/* ── Metrics ticker ───────────────────────────────── */}
      <section className="border-b border-line bg-surface/40">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-10 gap-y-3 px-6 py-5">
          {METRICS.map((m, i) => (
            <div key={m.k} className="flex items-baseline gap-2.5">
              <span className="mono text-ink-muted">
                {i === 0 ? "" : "·"}
              </span>
              <span className="display text-2xl text-accent">{m.v}</span>
              <span className="eyebrow text-ink-secondary">{m.k}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── §01 How it works ─────────────────────────────── */}
      <Filed n="01" kicker="How it works" id="how">
        <RevealOnScroll>
          <h2 className="display text-3xl tracking-tight md:text-4xl">
            Five steps. Zero of them yours.
          </h2>
          <p className="mt-3 max-w-lg text-ink-secondary">
            From the moment a call ends to a clean record in your pipeline — the
            whole chain runs without anyone touching a keyboard.
          </p>
        </RevealOnScroll>
        <ol className="mt-10 border-t border-line">
          {PIPELINE.map((p, i) => (
            <RevealOnScroll key={p.step} delay={i * 0.03}>
              <li className="grid grid-cols-12 items-baseline gap-x-4 border-b border-line py-5">
                <span className="mono col-span-2 text-sm text-ink-muted">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="col-span-10 text-lg font-medium text-ink md:col-span-4">
                  {p.step}
                </span>
                <span className="col-span-12 mt-1 text-sm text-ink-secondary md:col-span-6 md:mt-0">
                  {p.detail}
                </span>
              </li>
            </RevealOnScroll>
          ))}
        </ol>
      </Filed>

      {/* ── §02 Capabilities (ledger) ────────────────────── */}
      <Filed n="02" kicker="Capabilities">
        <RevealOnScroll>
          <h2 className="display text-3xl tracking-tight md:text-4xl">
            Built like a tool, not a toy.
          </h2>
          <p className="mt-3 max-w-lg text-ink-secondary">
            Dense, fast, and precise. The data your pipeline runs on, captured
            without anyone lifting a finger.
          </p>
        </RevealOnScroll>
        <div className="mt-10 border-t border-line">
          {FEATURES.map((f, i) => (
            <RevealOnScroll key={f.k} delay={i * 0.04}>
              <div className="group grid grid-cols-12 items-baseline gap-x-4 gap-y-2 border-b border-line py-7 transition-colors hover:bg-surface/30">
                <span className="display col-span-2 text-2xl text-accent md:text-3xl">
                  {f.k}
                </span>
                <h3 className="col-span-10 text-lg font-medium text-ink md:col-span-4">
                  {f.t}
                </h3>
                <p className="col-span-12 text-sm leading-relaxed text-ink-secondary md:col-span-6">
                  {f.d}
                </p>
              </div>
            </RevealOnScroll>
          ))}
        </div>
      </Filed>

      {/* ── §03 The difference ───────────────────────────── */}
      <Filed n="03" kicker="The difference" className="bg-surface/30">
        <RevealOnScroll>
          <h2 className="display text-3xl tracking-tight md:text-4xl">
            Two ways to run a pipeline.
          </h2>
          <p className="mt-3 max-w-lg text-ink-secondary">
            One depends on tired reps remembering to type. The other just
            happens.
          </p>
        </RevealOnScroll>
        <RevealOnScroll>
          <div className="mt-10 grid overflow-hidden rounded-md border border-line md:grid-cols-2">
            <div className="border-b border-line p-7 md:border-b-0 md:border-r">
              <span className="eyebrow text-ink-muted">The old way</span>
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
            <div className="bg-background/40 p-7">
              <span className="eyebrow text-accent">With followup.ai</span>
              <ul className="mt-5 space-y-3">
                {NEW_WAY.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm text-ink"
                  >
                    <span className="mono mt-0.5 text-success">✓</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </RevealOnScroll>
      </Filed>

      {/* ── §04 Pricing ──────────────────────────────────── */}
      <Filed n="04" kicker="Subscription" id="pricing">
        <RevealOnScroll>
          <h2 className="display text-3xl tracking-tight md:text-4xl">
            Pricing
          </h2>
          <p className="mt-3 text-ink-secondary">
            Flat monthly. Cancel anytime. Every plan includes AI extraction.
          </p>
        </RevealOnScroll>
        <div className="mt-10 grid gap-5 lg:grid-cols-3">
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
                  <span className="display text-5xl text-ink">${plan.price}</span>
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
      </Filed>

      {/* ── §05 Questions ────────────────────────────────── */}
      <Filed n="05" kicker="Questions">
        <RevealOnScroll>
          <h2 className="display text-3xl tracking-tight md:text-4xl">
            Questions, answered.
          </h2>
        </RevealOnScroll>
        <div className="mt-8 border-t border-line">
          {FAQ.map((item) => (
            <details key={item.q} className="group border-b border-line">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 [&::-webkit-details-marker]:hidden">
                <span className="text-base font-medium text-ink">{item.q}</span>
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
      </Filed>

      {/* ── Closing statement ────────────────────────────── */}
      <section className="relative overflow-hidden border-b border-line">
        <div className="glow-gold pointer-events-none absolute inset-0" aria-hidden />
        <div
          className="grid-bg mask-fade pointer-events-none absolute inset-0"
          aria-hidden
        />
        <div className="relative mx-auto max-w-6xl px-6 py-24 md:py-32">
          <FadeUp>
            <span className="eyebrow text-ink-muted">Stop typing call notes</span>
            <h2 className="display mt-5 max-w-3xl text-[clamp(2.25rem,6vw,4.5rem)] leading-[0.95] tracking-tight">
              Your next call can{" "}
              <span className="italic text-accent">log itself.</span>
            </h2>
            <p className="mt-6 max-w-md text-ink-secondary">
              Connect once and every recorded call turns into clean CRM data —
              automatically, from here on.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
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

      {/* ── Colophon ─────────────────────────────────────── */}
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
