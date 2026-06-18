"use client";

import { useState } from "react";
import type { MeetingDetail } from "@/lib/demo";
import { StatusBadge, SyncBadge } from "@/components/ui/status-badge";
import { TypeOn } from "@/components/dashboard/type-on";
import { Stagger, StaggerItem, FadeUp } from "@/components/motion";
import { fmtRelative, fmtTimestamp, cn } from "@/lib/utils";

export function CommandCenter({ meetings }: { meetings: MeetingDetail[] }) {
  const [selectedId, setSelectedId] = useState<string | null>(
    meetings[0]?.id ?? null,
  );
  const selected = meetings.find((m) => m.id === selectedId) ?? null;

  return (
    <div className="flex h-[calc(100vh-3.5rem)]">
      {/* ── List panel ─────────────────────────────────── */}
      <div className="flex w-[380px] flex-col border-r border-line">
        <div className="flex h-11 items-center justify-between border-b border-line px-4">
          <span className="badge text-ink-muted">// meetings</span>
          <span className="mono text-xs text-ink-secondary">
            {String(meetings.length).padStart(2, "0")}
          </span>
        </div>

        {meetings.length === 0 ? (
          <div className="flex flex-1 items-center justify-center p-6">
            <span className="mono text-sm text-ink-muted cursor-blink">
              // no meetings synced yet
            </span>
          </div>
        ) : (
          <Stagger className="flex-1 overflow-y-auto">
            {meetings.map((m) => (
              <StaggerItem key={m.id}>
                <button
                  onClick={() => setSelectedId(m.id)}
                  className={cn(
                    "block w-full border-b border-line px-4 py-3.5 text-left transition-colors",
                    m.id === selectedId
                      ? "bg-surface"
                      : "hover:bg-surface/50",
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-medium text-ink">
                      {m.title}
                    </span>
                    <span className="mono shrink-0 text-[11px] text-ink-muted">
                      {fmtRelative(m.meeting_at)}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <StatusBadge status={m.status} />
                    {m.extraction && (
                      <span className="mono text-[11px] text-ink-muted">
                        {m.extraction.contacts.length} contact
                        {m.extraction.contacts.length === 1 ? "" : "s"}
                      </span>
                    )}
                  </div>
                </button>
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </div>

      {/* ── Detail panel ───────────────────────────────── */}
      <div className="flex-1 overflow-y-auto">
        {!selected ? (
          <div className="flex h-full items-center justify-center">
            <span className="mono text-sm text-ink-muted cursor-blink">
              // select a meeting
            </span>
          </div>
        ) : (
          <Detail key={selected.id} meeting={selected} />
        )}
      </div>
    </div>
  );
}

function Section({
  label,
  count,
  children,
}: {
  label: string;
  count?: number;
  children: React.ReactNode;
}) {
  return (
    <section className="border-b border-line px-8 py-6">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="badge text-ink-muted">// {label}</h3>
        {count !== undefined && (
          <span className="mono text-xs text-ink-secondary">
            {String(count).padStart(2, "0")}
          </span>
        )}
      </div>
      {children}
    </section>
  );
}

function Detail({ meeting }: { meeting: MeetingDetail }) {
  const x = meeting.extraction;

  return (
    <FadeUp className="pb-16">
      {/* header */}
      <div className="border-b border-line px-8 py-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-ink">
              {meeting.title}
            </h2>
            <p className="mono mt-1.5 text-xs text-ink-muted">
              {fmtTimestamp(meeting.meeting_at)}
            </p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <StatusBadge status={meeting.status} />
            <div className="flex items-center gap-2">
              <span className="badge text-ink-muted">crm</span>
              <SyncBadge status={meeting.sync_status} />
            </div>
          </div>
        </div>
      </div>

      {!x ? (
        <div className="px-8 py-16 text-center">
          <span className="mono text-sm text-warn">
            <span className="mr-2 inline-block h-1.5 w-1.5 animate-pulse-dot rounded-full bg-warn align-middle" />
            // extracting structured data…
          </span>
        </div>
      ) : (
        <>
          <Section label="summary">
            <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary">
              <TypeOn text={x.summary} />
            </p>
          </Section>

          <Section label="contacts" count={x.contacts.length}>
            {x.contacts.length === 0 ? (
              <span className="mono text-sm text-ink-muted">// none detected</span>
            ) : (
              <div className="overflow-hidden rounded border border-line">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-line bg-surface/50">
                      {["name", "title", "company", "email", "phone"].map((h) => (
                        <th key={h} className="badge px-3 py-2 text-ink-muted">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {x.contacts.map((c, i) => (
                      <tr key={i} className="border-b border-line last:border-0">
                        <td className="px-3 py-2.5 font-medium text-ink">{c.name}</td>
                        <td className="px-3 py-2.5 text-ink-secondary">
                          {c.title ?? "—"}
                        </td>
                        <td className="px-3 py-2.5 text-ink-secondary">
                          {c.company ?? "—"}
                        </td>
                        <td className="mono px-3 py-2.5 text-xs text-ink-secondary">
                          {c.email ?? "—"}
                        </td>
                        <td className="mono px-3 py-2.5 text-xs text-ink-secondary">
                          {c.phone ?? "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Section>

          <Section label="action items" count={x.action_items.length}>
            {x.action_items.length === 0 ? (
              <span className="mono text-sm text-ink-muted">// none</span>
            ) : (
              <ul className="space-y-2.5">
                {x.action_items.map((a, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm">
                    <span className="mono mt-0.5 text-accent">▸</span>
                    <span className="flex-1 text-ink">{a.task}</span>
                    <span className="mono shrink-0 text-xs text-ink-muted">
                      {a.owner}
                      {a.due_date ? ` · ${a.due_date}` : ""}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Section>

          <Section label="deal">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="badge text-ink-muted">stage</p>
                <p className="mono mt-1 text-sm text-accent">
                  [{x.deal_stage.toUpperCase()}]
                </p>
              </div>
              <div>
                <p className="badge text-ink-muted">next meeting</p>
                <p className="mono mt-1 text-sm text-ink">
                  {x.next_meeting ?? "— none scheduled"}
                </p>
              </div>
            </div>
            {x.deal_notes && (
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-secondary">
                {x.deal_notes}
              </p>
            )}
          </Section>

          <Section label="hubspot sync">
            <div className="flex items-center justify-between">
              <SyncBadge status={meeting.sync_status} />
              <span className="mono text-xs text-ink-muted">
                {meeting.hubspot_contact_ids.length} record
                {meeting.hubspot_contact_ids.length === 1 ? "" : "s"} written
              </span>
            </div>
            {meeting.hubspot_contact_ids.length > 0 && (
              <p className="mono mt-3 text-xs text-ink-secondary">
                ids:{" "}
                {meeting.hubspot_contact_ids
                  .map((id) => `#${id}`)
                  .join("  ")}
              </p>
            )}
            {meeting.sync_status === "failed" && (
              <p className="mono mt-3 text-xs text-danger">
                // sync failed — reconnect HubSpot in integrations to retry
              </p>
            )}
          </Section>
        </>
      )}
    </FadeUp>
  );
}
