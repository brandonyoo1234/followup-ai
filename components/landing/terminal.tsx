"use client";

import { useEffect, useRef, useState } from "react";

const SCRIPT = `$ followup sync --last-call

> transcribing audio ........ done (412s)
> extracting structured data ... done

{
  "contacts": [
    { "name": "Dana Whitfield", "email": "dana@acme.co",
      "company": "Acme Corp", "title": "VP Operations" }
  ],
  "action_items": [
    { "owner": "you", "task": "Send pricing one-pager",
      "due_date": "2026-06-19" }
  ],
  "deal_stage": "discovery",
  "next_meeting": "2026-06-24",
  "summary": "Acme is evaluating Followup to kill manual CRM entry."
}

> pushing to hubspot ... [SYNCED] 2 contacts, 1 note
`;

/** Color a (possibly partial) line of the streamed output. */
function colorLine(line: string, key: number) {
  if (line.startsWith("$"))
    return (
      <span key={key} className="text-accent">
        {line}
        {"\n"}
      </span>
    );
  if (line.startsWith(">")) {
    const synced = line.includes("[SYNCED]");
    return (
      <span key={key} className={synced ? "text-success" : "text-ink-secondary"}>
        {line}
        {"\n"}
      </span>
    );
  }
  // JSON-ish: color "keys" and "values".
  const parts = line.split(/("(?:[^"\\]|\\.)*")/g);
  return (
    <span key={key}>
      {parts.map((p, i) => {
        if (/^"/.test(p)) {
          // A quoted token followed by ':' is a key.
          const after = line.slice(line.indexOf(p) + p.length).trimStart();
          const isKey = after.startsWith(":");
          return (
            <span key={i} className={isKey ? "text-accent/80" : "text-ink"}>
              {p}
            </span>
          );
        }
        return (
          <span key={i} className="text-ink-secondary">
            {p}
          </span>
        );
      })}
      {"\n"}
    </span>
  );
}

export function LiveTerminal() {
  const [shown, setShown] = useState("");
  const idx = useRef(0);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      idx.current += Math.random() > 0.85 ? 2 : 1; // organic typing cadence
      const next = SCRIPT.slice(0, idx.current);
      setShown(next);
      if (idx.current >= SCRIPT.length) {
        timer = setTimeout(() => {
          idx.current = 0;
          setShown("");
          timer = setTimeout(tick, 400);
        }, 2600);
        return;
      }
      timer = setTimeout(tick, 16);
    };
    timer = setTimeout(tick, 600);
    return () => clearTimeout(timer);
  }, []);

  const lines = shown.split("\n");

  return (
    <div className="overflow-hidden rounded-md border border-line bg-surface shadow-[0_0_70px_-15px_rgba(244,182,62,0.2)]">
      {/* title bar */}
      <div className="flex items-center gap-2 border-b border-line bg-background/60 px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full border border-line" />
        <span className="h-2.5 w-2.5 rounded-full border border-line" />
        <span className="h-2.5 w-2.5 rounded-full border border-line" />
        <span className="mono ml-3 text-xs text-ink-muted">
          followup — extraction.json
        </span>
        <span className="badge ml-auto text-accent">live</span>
      </div>
      <pre className="mono h-[360px] overflow-hidden whitespace-pre-wrap px-5 py-4 text-[12.5px] leading-relaxed">
        {lines.map((l, i) => colorLine(l, i))}
        <span className="cursor-blink" />
      </pre>
    </div>
  );
}
