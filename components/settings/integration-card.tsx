"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import type { IntegrationProvider } from "@/lib/types";

export function IntegrationCard({
  provider,
  name,
  description,
  connected,
  managed = false,
}: {
  provider: IntegrationProvider;
  name: string;
  description: string;
  connected: boolean;
  /** Workspace-managed (shared token) — connected, but not user-toggleable. */
  managed?: boolean;
}) {
  const [isConnected, setConnected] = useState(connected);
  const [busy, setBusy] = useState(false);
  const { toast } = useToast();

  async function disconnect() {
    setBusy(true);
    try {
      const res = await fetch("/api/integrations/disconnect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider }),
      });
      if (res.ok) {
        setConnected(false);
        toast(`${name} disconnected`, "success");
      } else {
        toast(`Couldn't disconnect ${name}`, "error");
      }
    } catch {
      toast("Network error — try again", "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex items-center justify-between gap-4 rounded-md border border-line bg-surface/40 p-5">
      <div className="flex items-center gap-4">
        <div className="flex h-11 w-11 items-center justify-center rounded border border-line bg-line">
          <span className="mono text-sm font-bold text-ink">
            {name.slice(0, 1)}
          </span>
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-ink">{name}</span>
            <span
              className={cn(
                "badge",
                isConnected ? "text-accent" : "text-ink-muted",
              )}
            >
              [{isConnected ? "CONNECTED" : "NOT CONNECTED"}]
            </span>
          </div>
          <p className="mt-0.5 text-xs text-ink-secondary">{description}</p>
        </div>
      </div>

      {managed ? (
        <span className="badge rounded border border-line px-2.5 py-1 text-ink-secondary">
          Managed
        </span>
      ) : isConnected ? (
        <Button variant="danger" size="sm" onClick={disconnect} disabled={busy}>
          {busy ? "…" : "Disconnect"}
        </Button>
      ) : (
        <Button asChild variant="accent" size="sm">
          <a href={`/api/integrations/${provider}/connect`}>Connect</a>
        </Button>
      )}
    </div>
  );
}
