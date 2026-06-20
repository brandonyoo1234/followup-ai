"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { FadeUp } from "@/components/motion";

const TOTAL = 3;

function ConnectButton({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      className="flex items-center justify-between rounded-md border border-line bg-line/60 px-5 py-4 transition-colors hover:border-ink-secondary"
    >
      <span className="flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded bg-background">
          <span className="mono text-sm font-bold">{label.slice(0, 1)}</span>
        </span>
        <span className="text-sm font-medium">{label}</span>
      </span>
      <span className="mono text-xs text-accent">Connect →</span>
    </a>
  );
}

export function Wizard({ hubspotManaged = false }: { hubspotManaged?: boolean }) {
  const router = useRouter();
  const params = useSearchParams();
  const [step, setStep] = useState(1);

  // Resume on the right step after an OAuth round-trip.
  useEffect(() => {
    const s = params.get("step");
    if (s === "crm") setStep(3);
    if (s === "done") router.replace("/dashboard");
  }, [params, router]);

  return (
    <main className="flex min-h-screen flex-col px-6">
      {/* step indicator */}
      <div className="flex items-center justify-between py-6">
        <span className="mono text-sm font-semibold">
          followup<span className="text-accent">.ai</span>
        </span>
        <span className="mono text-sm text-ink-muted">
          {String(step).padStart(2, "0")} / {String(TOTAL).padStart(2, "0")}
        </span>
      </div>

      <div className="flex flex-1 items-center justify-center">
        <FadeUp key={step} className="w-full max-w-md">
          {step === 1 && (
            <div>
              <span className="badge text-ink-muted">// step 01 — account</span>
              <h1 className="mono mt-4 text-2xl font-bold tracking-tighter">
                Welcome in.
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                Your account is live. Next we&apos;ll connect where your calls
                happen, then your CRM. Two clicks and you&apos;re syncing.
              </p>
              <Button
                variant="accent"
                className="mt-8 w-full"
                onClick={() => setStep(2)}
              >
                Continue
              </Button>
            </div>
          )}

          {step === 2 && (
            <div>
              <span className="badge text-ink-muted">
                // step 02 — capture calls
              </span>
              <h1 className="mono mt-4 text-2xl font-bold tracking-tighter">
                Connect your calls.
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                We capture the recording the moment a meeting ends — no bot to
                invite, nothing to remember.
              </p>
              <div className="mt-7 space-y-3">
                <ConnectButton
                  href="/api/integrations/zoom/connect"
                  label="Zoom"
                />
                <ConnectButton
                  href="/api/integrations/meet/connect"
                  label="Google Meet"
                />
              </div>
              <div className="mt-7 flex items-center justify-between">
                <button
                  onClick={() => setStep(1)}
                  className="mono text-xs text-ink-muted hover:text-ink"
                >
                  ← Back
                </button>
                <button
                  onClick={() => setStep(3)}
                  className="mono text-xs text-ink-secondary hover:text-ink"
                >
                  Skip for now →
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <span className="badge text-ink-muted">// step 03 — crm</span>
              <h1 className="mono mt-4 text-2xl font-bold tracking-tighter">
                {hubspotManaged ? "HubSpot is connected." : "Connect HubSpot."}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                {hubspotManaged
                  ? "Your workspace's HubSpot is already linked — contacts, notes, and deal updates from every call land there automatically."
                  : "This is where the structured data lands — contacts created, notes attached, deals advanced. Automatically."}
              </p>
              <div className="mt-7">
                {hubspotManaged ? (
                  <div className="flex items-center justify-between rounded-md border border-line bg-line/60 px-5 py-4">
                    <span className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded bg-background">
                        <span className="mono text-sm font-bold">H</span>
                      </span>
                      <span className="text-sm font-medium">HubSpot</span>
                    </span>
                    <span className="badge text-success">[connected]</span>
                  </div>
                ) : (
                  <ConnectButton
                    href="/api/integrations/hubspot/connect"
                    label="HubSpot"
                  />
                )}
              </div>
              <div className="mt-7 flex items-center justify-between">
                <button
                  onClick={() => setStep(2)}
                  className="mono text-xs text-ink-muted hover:text-ink"
                >
                  ← Back
                </button>
                <Button
                  variant={hubspotManaged ? "accent" : "ghost"}
                  size="sm"
                  onClick={() => router.push("/dashboard")}
                >
                  {hubspotManaged ? "Finish →" : "Finish later →"}
                </Button>
              </div>
            </div>
          )}
        </FadeUp>
      </div>
    </main>
  );
}
