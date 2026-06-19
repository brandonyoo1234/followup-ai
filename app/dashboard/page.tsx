import { CommandCenter } from "@/components/dashboard/command-center";
import { getDashboardMeetings } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const meetings = await getDashboardMeetings();

  return (
    <div>
      <header className="flex h-14 items-center justify-between border-b border-line px-8">
        <h1 className="mono text-sm font-semibold tracking-tight">
          Command center
        </h1>
        <span className="badge text-ink-muted">// live pipeline</span>
      </header>
      <CommandCenter meetings={meetings} />
    </div>
  );
}
