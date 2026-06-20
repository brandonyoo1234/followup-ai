"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { FadeUp } from "@/components/motion";
import type { ExtractionResult } from "@/lib/types";

const SAMPLE = `Sales call — Followup.ai x Brightwave Logistics, June 18.

Rep (you): Thanks for hopping on, Sarah. Just to confirm I've got it right — you're Sarah Chen, VP of Sales at Brightwave Logistics?
Sarah: That's right. You can reach me at sarah.chen@brightwave.io, or my cell, 415-555-0142.
Rep: Perfect. And I think your ops lead was joining too?
Marcus: Yeah, Marcus Reed, Head of Operations — marcus@brightwave.io.
Sarah: So here's our problem. We've got 60 reps and after every call they're supposed to log notes in Salesforce, but honestly half of them don't. Our pipeline data is a mess.
Rep: That's exactly what we fix. Where are you in evaluating tools?
Sarah: We've looked at two others. We're pretty serious — I'd say we're comparing proposals now. Budget's approved for this quarter.
Rep: Great. I'll send over a proposal for the 60-seat plan by Friday.
Sarah: Marcus, can you pull together the security questionnaire for them by end of week?
Marcus: Will do.
Rep: And let's get the whole team on a demo. Does the 25th work?
Sarah: June 25th works. Let's lock it in.`;

/**
 * Pre-computed extraction for the default sample. Shown when the live dev
 * endpoint is unavailable (it is disabled outside development) so the public
 * playground still demonstrates real output — without any live AI cost.
 */
const SAMPLE_RESULT: ExtractionResult = {
  summary:
    "Brightwave Logistics, a 60-rep sales org, is evaluating Followup.ai to fix inconsistent post-call CRM logging in Salesforce. Sarah Chen owns the decision with budget approved this quarter, and they're comparing proposals now. Next steps: send the 60-seat proposal by Friday, Marcus completes the security questionnaire, and a full-team demo is locked for June 25.",
  contacts: [
    {
      name: "Sarah Chen",
      title: "VP of Sales",
      company: "Brightwave Logistics",
      email: "sarah.chen@brightwave.io",
      phone: "415-555-0142",
    },
    {
      name: "Marcus Reed",
      title: "Head of Operations",
      company: "Brightwave Logistics",
      email: "marcus@brightwave.io",
      phone: null,
    },
  ],
  action_items: [
    { owner: "You", task: "Send proposal for the 60-seat plan", due_date: "2026-06-19" },
    { owner: "Marcus Reed", task: "Complete the security questionnaire", due_date: "2026-06-19" },
    { owner: "You", task: "Schedule a full-team demo", due_date: "2026-06-25" },
  ],
  deal_stage: "proposal",
  deal_notes:
    "60 reps; current pain is reps not logging calls in Salesforce. Budget approved this quarter. Comparing against two other vendors.",
  next_meeting: "2026-06-25",
};

export default function PlaygroundPage() {
  const [transcript, setTranscript] = useState(SAMPLE);
  const [result, setResult] = useState<ExtractionResult | null>(null);
  const [ms, setMs] = useState<number | null>(null);
  const [demo, setDemo] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function run() {
    setLoading(true);
    setErr(null);
    setResult(null);
    setMs(null);
    setDemo(false);
    try {
      const res = await fetch("/api/dev/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript }),
      });

      // The live extraction endpoint is dev-only (returns 404 in production).
      // Fall back to the canned sample so the public demo still shows output.
      if (res.status === 404) {
        if (transcript.trim() === SAMPLE.trim()) {
          setResult(SAMPLE_RESULT);
          setDemo(true);
        } else {
          setErr(
            "Live extraction on custom transcripts runs inside the app — sign in to try it on your own calls.",
          );
        }
        return;
      }

      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Extraction failed");
      setResult(data.result);
      setMs(data.ms);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <div className="flex items-center justify-between">
        <Link href="/" className="mono text-sm font-semibold">
          followup<span className="text-accent">.ai</span>
        </Link>
        <span className="badge text-ink-muted">// extraction playground</span>
      </div>

      <FadeUp className="mt-8">
        <h1 className="mono text-2xl font-bold tracking-tighter">
          Watch the AI read a call
        </h1>
        <p className="mt-2 max-w-xl text-sm text-ink-secondary">
          A sample sales transcript is loaded below. Hit run and Claude pulls out
          the structured data exactly as it would from a real call — no Zoom, no
          CRM needed. Edit the text to try your own.
        </p>
      </FadeUp>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* input */}
        <div>
          <label className="badge text-ink-muted">// transcript</label>
          <textarea
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            spellCheck={false}
            className="mono mt-2 h-[420px] w-full resize-none rounded-md border border-line bg-surface p-4 text-xs leading-relaxed text-ink-secondary outline-none focus:border-accent"
          />
          <Button
            variant="accent"
            className="mt-3 w-full"
            onClick={run}
            disabled={loading}
          >
            {loading ? "Extracting…" : "▸ Run extraction"}
          </Button>
        </div>

        {/* output */}
        <div>
          <div className="flex items-center justify-between">
            <label className="badge text-ink-muted">// extracted</label>
            {ms !== null && (
              <span className="mono text-xs text-accent">done in {ms}ms</span>
            )}
            {demo && (
              <span className="mono text-xs text-ink-muted">// sample output</span>
            )}
          </div>

          <div className="mt-2 h-[420px] overflow-y-auto rounded-md border border-line bg-surface p-4">
            {!result && !err && !loading && (
              <span className="mono text-sm text-ink-muted cursor-blink">
                // Results will appear here
              </span>
            )}
            {loading && (
              <span className="mono text-sm text-warn">
                <span className="mr-2 inline-block h-1.5 w-1.5 animate-pulse-dot rounded-full bg-warn align-middle" />
                Claude is reading the call…
              </span>
            )}
            {err && <span className="mono text-sm text-danger">// {err}</span>}

            {result && (
              <div className="space-y-5 text-sm">
                <Block label="summary">
                  <p className="text-ink-secondary">{result.summary}</p>
                </Block>

                <Block label={`contacts (${result.contacts.length})`}>
                  {result.contacts.map((c, i) => (
                    <div key={i} className="mono text-xs text-ink-secondary">
                      <span className="text-ink">{c.name}</span>
                      {c.title ? ` · ${c.title}` : ""}
                      {c.company ? ` · ${c.company}` : ""}
                      {c.email ? ` · ${c.email}` : ""}
                      {c.phone ? ` · ${c.phone}` : ""}
                    </div>
                  ))}
                </Block>

                <Block label={`action items (${result.action_items.length})`}>
                  {result.action_items.map((a, i) => (
                    <div key={i} className="text-ink-secondary">
                      <span className="text-accent">▸ </span>
                      {a.task}
                      <span className="mono text-xs text-ink-muted">
                        {" "}
                        — {a.owner}
                        {a.due_date ? ` (${a.due_date})` : ""}
                      </span>
                    </div>
                  ))}
                </Block>

                <Block label="deal">
                  <div className="mono text-xs">
                    <span className="text-accent">[{result.deal_stage.toUpperCase()}]</span>
                    {result.next_meeting && (
                      <span className="text-ink-secondary">
                        {" "}
                        · next: {result.next_meeting}
                      </span>
                    )}
                  </div>
                  {result.deal_notes && (
                    <p className="mt-1 text-ink-secondary">{result.deal_notes}</p>
                  )}
                </Block>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

function Block({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="badge mb-1.5 text-ink-muted">// {label}</p>
      <div className="space-y-1">{children}</div>
    </div>
  );
}
