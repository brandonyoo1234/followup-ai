import Link from "next/link";
import { getActionItems } from "@/lib/queries";
import { FadeUp } from "@/components/motion";

export const dynamic = "force-dynamic";

/** Is a due date in the past (relative to today, date-only)? */
function isOverdue(due: string | null): boolean {
  if (!due) return false;
  return due < new Date().toISOString().slice(0, 10);
}

export default async function FollowUpsPage() {
  const items = await getActionItems();
  const open = items.filter((i) => i.due_date && isOverdue(i.due_date)).length;

  return (
    <div>
      <header className="flex h-14 items-center justify-between border-b border-line px-8">
        <h1 className="mono text-sm font-semibold tracking-tight">Follow-ups</h1>
        <span className="badge text-ink-muted">
          {String(items.length).padStart(2, "0")} open
          {open > 0 ? ` · ${open} overdue` : ""}
        </span>
      </header>

      <FadeUp className="mx-auto max-w-3xl px-8 py-8">
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 py-24 text-center">
            <span className="mono text-sm text-ink-muted cursor-blink">
              // Nothing to follow up on
            </span>
            <p className="max-w-[260px] text-xs leading-relaxed text-ink-muted">
              Action items extracted from your calls collect here, soonest due
              date first — so nothing slips.
            </p>
          </div>
        ) : (
          <ul className="overflow-hidden rounded-md border border-line">
            {items.map((a, i) => {
              const overdue = isOverdue(a.due_date);
              return (
                <li
                  key={i}
                  className="flex items-start gap-4 border-b border-line px-5 py-4 last:border-0 hover:bg-surface/30"
                >
                  <span className="mono mt-0.5 text-accent">▸</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-ink">{a.task}</p>
                    <p className="mono mt-1.5 text-xs text-ink-muted">
                      {a.owner}
                      {" · from "}
                      <Link
                        href="/dashboard"
                        className="text-ink-secondary hover:text-accent"
                      >
                        {a.meetingTitle}
                      </Link>
                    </p>
                  </div>
                  {a.due_date ? (
                    <span
                      className={
                        "badge shrink-0 rounded border px-2 py-1 " +
                        (overdue
                          ? "border-danger/40 text-danger"
                          : "border-line text-ink-secondary")
                      }
                    >
                      {overdue ? "overdue · " : "due "}
                      {a.due_date}
                    </span>
                  ) : (
                    <span className="badge shrink-0 text-ink-muted">no date</span>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </FadeUp>
    </div>
  );
}
