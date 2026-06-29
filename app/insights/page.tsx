import { getInsights } from "@/lib/queries";
import { FadeUp } from "@/components/motion";

export const dynamic = "force-dynamic";

export default async function InsightsPage() {
  const { totals, syncRate, dealStages, byDay } = await getInsights();
  const stageMax = Math.max(1, ...dealStages.map((s) => s.count));
  const dayMax = Math.max(1, ...byDay.map((d) => d.count));

  const cards = [
    { label: "meetings", value: totals.meetings },
    { label: "synced", value: totals.synced, tone: "text-success" },
    { label: "contacts", value: totals.contacts },
    { label: "action items", value: totals.actionItems },
    { label: "sync rate", value: `${syncRate}%`, tone: "text-accent" },
  ];

  return (
    <div>
      <header className="flex h-14 items-center justify-between border-b border-line px-8">
        <h1 className="mono text-sm font-semibold tracking-tight">Insights</h1>
        <span className="badge text-ink-muted">// last 14 days</span>
      </header>

      <FadeUp className="mx-auto max-w-4xl px-8 py-8">
        {/* stat cards */}
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-md border border-line bg-line sm:grid-cols-5">
          {cards.map((c) => (
            <div key={c.label} className="bg-background px-5 py-5">
              <p className="badge text-ink-muted">{c.label}</p>
              <p
                className={`mono mt-2 text-2xl font-bold tracking-tight ${c.tone ?? "text-ink"}`}
              >
                {typeof c.value === "number"
                  ? String(c.value).padStart(2, "0")
                  : c.value}
              </p>
            </div>
          ))}
        </div>

        {/* deal stage distribution */}
        <section className="mt-10">
          <h2 className="badge text-ink-muted">// deal stage distribution</h2>
          <div className="mt-5 space-y-3">
            {dealStages.map((s) => (
              <div key={s.stage} className="flex items-center gap-4">
                <span className="mono w-28 shrink-0 text-xs uppercase text-ink-secondary">
                  {s.stage}
                </span>
                <div className="h-5 flex-1 overflow-hidden rounded-sm bg-surface">
                  <div
                    className="h-full bg-accent/80"
                    style={{ width: `${(s.count / stageMax) * 100}%` }}
                  />
                </div>
                <span className="mono w-8 shrink-0 text-right text-xs text-ink">
                  {String(s.count).padStart(2, "0")}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* calls over time */}
        <section className="mt-10">
          <h2 className="badge text-ink-muted">// calls per day</h2>
          <div className="mt-5 flex h-32 items-end gap-1.5 rounded-md border border-line p-4">
            {byDay.map((d) => (
              <div
                key={d.date}
                className="group relative flex flex-1 items-end"
                style={{ height: "100%" }}
                title={`${d.date}: ${d.count}`}
              >
                <div
                  className="w-full rounded-sm bg-accent/70 transition-colors group-hover:bg-accent"
                  style={{ height: `${Math.max(3, (d.count / dayMax) * 100)}%` }}
                />
              </div>
            ))}
          </div>
          <div className="mono mt-2 flex justify-between text-[10px] text-ink-muted">
            <span>{byDay[0]?.date}</span>
            <span>{byDay[byDay.length - 1]?.date}</span>
          </div>
        </section>
      </FadeUp>
    </div>
  );
}
