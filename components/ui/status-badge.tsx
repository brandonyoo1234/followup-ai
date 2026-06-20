import { cn } from "@/lib/utils";
import type { MeetingStatus, SyncStatus } from "@/lib/types";

const MEETING_LABEL: Record<MeetingStatus, string> = {
  received: "QUEUED",
  transcribing: "TRANSCRIBING",
  extracting: "EXTRACTING",
  syncing: "SYNCING",
  synced: "SYNCED",
  failed: "FAILED",
};

const ACTIVE: MeetingStatus[] = [
  "received",
  "transcribing",
  "extracting",
  "syncing",
];

function toneFor(status: MeetingStatus): string {
  if (status === "synced") return "text-success";
  if (status === "failed") return "text-danger";
  return "text-warn";
}

/** Bracket-notation status badge in JetBrains Mono — the signature detail. */
export function StatusBadge({
  status,
  className,
}: {
  status: MeetingStatus;
  className?: string;
}) {
  const active = ACTIVE.includes(status);
  return (
    <span className={cn("badge inline-flex items-center gap-1.5", toneFor(status), className)}>
      <span
        className={cn(
          "inline-block h-1.5 w-1.5 rounded-full",
          status === "synced" && "bg-success",
          status === "failed" && "bg-danger",
          active && "bg-warn animate-pulse-dot",
        )}
      />
      [{MEETING_LABEL[status]}]
    </span>
  );
}

const SYNC_LABEL: Record<SyncStatus, string> = {
  pending: "PENDING",
  synced: "SYNCED",
  failed: "FAILED",
};

export function SyncBadge({ status }: { status: SyncStatus }) {
  const tone =
    status === "synced"
      ? "text-success"
      : status === "failed"
        ? "text-danger"
        : "text-warn";
  return <span className={cn("badge", tone)}>[{SYNC_LABEL[status]}]</span>;
}
