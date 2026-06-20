export default function DashboardLoading() {
  return (
    <div>
      <header className="flex h-14 items-center justify-between border-b border-line px-8">
        <h1 className="mono text-sm font-semibold tracking-tight">
          Command center
        </h1>
        <span className="badge text-ink-muted">// loading</span>
      </header>
      <div className="flex h-[calc(100vh-3.5rem)] flex-col">
        <div className="grid shrink-0 grid-cols-3 divide-x divide-line border-b border-line sm:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className={
                i >= 4
                  ? "hidden flex-col gap-2 px-5 py-3.5 sm:flex"
                  : "flex flex-col gap-2 px-5 py-3.5"
              }
            >
              <div className="h-2.5 w-12 animate-pulse rounded bg-line" />
              <div className="h-6 w-8 animate-pulse rounded bg-line" />
            </div>
          ))}
        </div>
        <div className="flex min-h-0 flex-1">
          <div className="w-[380px] border-r border-line">
            <div className="flex h-11 items-center border-b border-line px-4">
              <span className="badge text-ink-muted cursor-blink">
                // loading meetings
              </span>
            </div>
            <div className="space-y-px p-0">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="border-b border-line px-4 py-3.5">
                  <div className="h-3.5 w-2/3 animate-pulse rounded bg-line" />
                  <div className="mt-3 h-2.5 w-1/3 animate-pulse rounded bg-line" />
                </div>
              ))}
            </div>
          </div>
          <div className="flex flex-1 items-center justify-center">
            <span className="mono text-sm text-ink-muted cursor-blink">
              // fetching
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
