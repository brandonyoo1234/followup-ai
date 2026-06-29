import Link from "next/link";
import { getContacts } from "@/lib/queries";
import { CopyButton } from "@/components/ui/toast";
import { FadeUp } from "@/components/motion";
import { fmtRelative } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ContactsPage() {
  const contacts = await getContacts();

  return (
    <div>
      <header className="flex h-14 items-center justify-between border-b border-line px-8">
        <h1 className="mono text-sm font-semibold tracking-tight">Contacts</h1>
        <span className="badge text-ink-muted">
          {String(contacts.length).padStart(2, "0")} total
        </span>
      </header>

      <FadeUp className="px-8 py-8">
        {contacts.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 py-24 text-center">
            <span className="mono text-sm text-ink-muted cursor-blink">
              // No contacts yet
            </span>
            <p className="max-w-[260px] text-xs leading-relaxed text-ink-muted">
              Every person mentioned on a synced call shows up here —
              automatically deduped across meetings.
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-md border border-line">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-surface/50">
                  {["name", "title", "company", "email", "calls", "last seen", ""].map(
                    (h, i) => (
                      <th key={i} className="badge px-4 py-2.5 text-ink-muted">
                        {h}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {contacts.map((c, i) => (
                  <tr
                    key={i}
                    className="group border-b border-line last:border-0 hover:bg-surface/30"
                  >
                    <td className="px-4 py-3 font-medium text-ink">{c.name}</td>
                    <td className="px-4 py-3 text-ink-secondary">{c.title ?? "—"}</td>
                    <td className="px-4 py-3 text-ink-secondary">{c.company ?? "—"}</td>
                    <td className="mono px-4 py-3 text-xs text-ink-secondary">
                      {c.email ?? "—"}
                    </td>
                    <td className="mono px-4 py-3 text-xs text-accent">
                      {String(c.meetingCount).padStart(2, "0")}
                    </td>
                    <td className="mono px-4 py-3 text-xs text-ink-muted">
                      {fmtRelative(c.lastSeen)}
                    </td>
                    <td className="px-4 py-3 text-right">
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

        <p className="mono mt-4 text-xs text-ink-muted">
          // contacts are extracted from calls — see them in context on{" "}
          <Link href="/dashboard" className="text-accent hover:underline">
            Meetings
          </Link>
        </p>
      </FadeUp>
    </div>
  );
}
