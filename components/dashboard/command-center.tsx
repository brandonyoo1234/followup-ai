"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { MeetingDetail } from "@/lib/demo";
import { StatusBadge, SyncBadge } from "@/components/ui/status-badge";
import { TypeOn } from "@/components/dashboard/type-on";
import { Stagger, StaggerItem, FadeUp } from "@/components/motion";
import { CopyButton, useCopy } from "@/components/ui/toast";
import { fmtRelative, fmtTimestamp, cn } from "@/lib/utils";

const ACTIVE_STATUSES = ["received", "transcribing", "extracting", "syncing"];

export function CommandCenter({ meetings }: { meetings: MeetingDetail[] }) {
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(
    meetings[0]?.id ?? null,
  );
  const searchRef = useRef<HTMLInputElement>(null);

  // ── Derived: filtered list + aggregate stats ──────────────────
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return meetings;
    return meetings.filter((m) => {
      const hay = [
        m.title,
        ...(m.extraction?.contacts.flatMap((c) => [c.name, c.company ?? ""]) ??
          []),
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [meetings, query]);

  const stats = useMemo(() => {
    let synced = 0,
      active = 0,
      failed = 0,
      contacts = 0,
      actions = 0;
    for (const m of meetings) {
      if (m.status === "synced") synced++;
      else if (m.status === "failed") failed++;
      else if (ACTIVE_STATUSES.includes(m.status)) active++;
      contacts += m.extraction?.contacts.length ?? 0;
      actions += m.extraction?.action_items.length ?? 0;
    }
    return { total: meetings.length, synced, active, failed, contacts, actions };
  }, [meetings]);

  const selected = filtered.find((m) => m.id === selectedId) ?? null;

  // Keep a valid selection as the filter narrows.
  useEffect(() => {
    if (filtered.length === 0) return;
    if (!filtered.some((m) => m.id === selectedId)) {
      setSelectedId(filtered[0].id);
    }
  }, [filtered, selectedId]);

  // ── Keyboard navigation: j/k or ↑/↓ to move, "/" to search ────
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = document.activeElement;
      const typing =
        el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement;

      if (e.key === "/" && !typing) {
        e.preventDefault();
        searchRef.current?.focus();
        return;
      }
      if (typing) {
        if (e.key === "Escape") (el as HTMLElement).blur();
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const down = e.key === "j" || e.key === "ArrowDown";
      const up = e.key === "k" || e.key === "ArrowUp";
      if (!down && !up) return;
      e.preventDefault();
      const idx = filtered.findIndex((m) => m.id === selectedId);
      const next = down
        ? Math.min(filtered.length - 1, idx + 1)
        : Math.max(0, idx - 1);
      const target = filtered[next];
      if (target) {
        setSelectedId(target.id);
        document
          .querySelector(`[data-meeting="${target.id}"]`)
          ?.scrollIntoView({ block: "nearest" });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [filtered, selectedId]);

  return (
    <div className="flex h-[calc(100vh-3.5rem)] flex-col">
      {/* ── Stats strip ──────────────────────────────────── */}
      <div className="grid shrink-0 grid-cols-3 divide-x divide-line border-b border-line sm:grid-cols-5">
        <Stat label="meetings" value={stats.total} />
        <Stat label="synced" value={stats.synced} tone="success" />
        <Stat label="in flight" value={stats.active} tone="warn" />
        <Stat
          label="failed"
          value={stats.failed}
          tone={stats.failed ? "danger" : undefined}
        />
        <Stat label="contacts" value={stats.contacts} className="hidden sm:flex" />
      </div>

      <div className="flex min-h-0 flex-1">
        {/* ── List panel ─────────────────────────────────── */}
        <div className="flex w-[380px] flex-col border-r border-line">
          <div className="flex h-11 items-center gap-2 border-b border-line px-3">
            <span className="mono text-xs text-accent">›</span>
            <input
              ref={searchRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search meetings…"
              className="mono h-full w-full bg-transparent text-xs text-ink outline-none placeholder:text-ink-muted"
            />
            <span className="mono shrink-0 text-xs text-ink-secondary">
              {String(filtered.length).padStart(2, "0")}
            </span>
          </div>

          {filtered.length === 0 ? (
            <EmptyList hasMeetings={meetings.length > 0} />
          ) : (
            <Stagger className="flex-1 overflow-y-auto">
              {filtered.map((m) => (
                <StaggerItem key={m.id}>
                  <button
                    data-meeting={m.id}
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
                // Select a meeting
              </span>
            </div>
          ) : (
            <Detail key={selected.id} meeting={selected} />
          )}
        </div>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  tone,
  className,
}: {
  label: string;
  value: number;
  tone?: "accent" | "success" | "warn" | "danger";
  className?: string;
}) {
  const toneClass =
    tone === "accent"
      ? "text-accent"
      : tone === "success"
        ? "text-success"
        : tone === "warn"
          ? "text-warn"
          : tone === "danger"
            ? "text-danger"
            : "text-ink";
  return (
    <div className={cn("flex flex-col gap-1 px-5 py-3.5", className)}>
      <span className="badge text-ink-muted">{label}</span>
      <span className={cn("mono text-2xl font-bold tracking-tight", toneClass)}>
        {String(value).padStart(2, "0")}
      </span>
    </div>
  );
}

function EmptyList({ hasMeetings }: { hasMeetings: boolean }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
      <span className="mono text-sm text-ink-muted cursor-blink">
        {hasMeetings ? "// No matches" : "// No meetings synced yet"}
      </span>
      {!hasMeetings && (
        <p className="max-w-[230px] text-xs leading-relaxed text-ink-muted">
          Connect Zoom in{" "}
          <Link href="/settings" className="text-accent hover:underline">
            Integrations
          </Link>{" "}
          — your next recorded call lands here automatically.
        </p>
      )}
    </div>
  );
}

function Section({
  label,
  count,
  action,
  children,
}: {
  label: string;
  count?: number;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="border-b border-line px-8 py-6">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="badge text-ink-muted">// {label}</h3>
        <div className="flex items-center gap-3">
          {action}
          {count !== undefined && (
            <span className="mono text-xs text-ink-secondary">
              {String(count).padStart(2, "0")}
            </span>
          )}
        </div>
      </div>
      {children}
    </section>
  );
}

function Detail({ meeting }: { meeting: MeetingDetail }) {
  const x = meeting.extraction;
  const copy = useCopy();

  const exportJson = () => {
    if (!x) return;
    copy(
      JSON.stringify(
        {
          meeting: meeting.title,
          meeting_at: meeting.meeting_at,
          ...x,
        },
        null,
        2,
      ),
      "Extraction JSON copied",
    );
  };

  const emails = x?.contacts
    .map((c) => c.email)
    .filter(Boolean)
    .join(", ");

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
        {x && (
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <button
              onClick={exportJson}
              className="mono rounded border border-line px-3 py-1.5 text-xs text-ink-secondary transition-colors hover:border-ink-secondary hover:text-ink"
            >
              ⧉ Copy JSON
            </button>
            {emails && (
              <button
                onClick={() => copy(emails, "Emails copied")}
                className="mono rounded border border-line px-3 py-1.5 text-xs text-ink-secondary transition-colors hover:border-ink-secondary hover:text-ink"
              >
                ✉ Copy all emails
              </button>
            )}
          </div>
        )}
      </div>

      {!x ? (
        <div className="px-8 py-16 text-center">
          <span className="mono text-sm text-warn">
            <span className="mr-2 inline-block h-1.5 w-1.5 animate-pulse-dot rounded-full bg-warn align-middle" />
            // Extracting structured data…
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
                      {["name", "title", "company", "email", "phone", ""].map(
                        (h, i) => (
                          <th key={i} className="badge px-3 py-2 text-ink-muted">
                            {h}
                          </th>
                        ),
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {x.contacts.map((c, i) => (
                      <tr
                        key={i}
                        className="group border-b border-line last:border-0"
                      >
                        <td className="px-3 py-2.5 font-medium text-ink">
                          {c.name}
                        </td>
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
                        <td className="px-3 py-2.5 text-right">
                          {c.email && (
                            <span className="opacity-0 transition-opacity group-hover:opacity-100">
                              <CopyButton value={c.email} label="Email copied" />
                            </span>
                          )}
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
                {meeting.hubspot_contact_ids.map((id) => `#${id}`).join("  ")}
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
