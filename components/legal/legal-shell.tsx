import Link from "next/link";

/** Shared chrome + readable prose styling for the legal pages. */
export function LegalShell({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-screen">
      <nav className="sticky top-0 z-50 border-b border-line bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-6">
          <Link href="/" className="mono text-sm font-semibold tracking-tight">
            followup<span className="text-accent">.ai</span>
          </Link>
          <Link
            href="/"
            className="mono text-xs text-ink-secondary transition-colors hover:text-ink"
          >
            ← back home
          </Link>
        </div>
      </nav>

      <article className="mx-auto max-w-3xl px-6 py-14">
        <span className="badge text-ink-muted">// legal</span>
        <h1 className="mono mt-3 text-3xl font-bold tracking-tighter">{title}</h1>
        <p className="mono mt-2 text-xs text-ink-muted">last updated: {updated}</p>
        <hr className="hr my-8" />
        <div className="legal space-y-8 text-sm leading-relaxed text-ink-secondary">
          {children}
        </div>
      </article>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-8">
          <span className="mono text-xs text-ink-muted">
            © {new Date().getFullYear()} Followup.ai
          </span>
          <div className="flex gap-4">
            <Link href="/terms" className="mono text-xs text-ink-muted hover:text-ink">
              terms
            </Link>
            <Link href="/privacy" className="mono text-xs text-ink-muted hover:text-ink">
              privacy
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
}

/** A titled legal section. */
export function Clause({
  n,
  title,
  children,
}: {
  n: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h2 className="text-base font-semibold tracking-tight text-ink">
        <span className="mono mr-2 text-accent">{n}</span>
        {title}
      </h2>
      <div className="mt-2 space-y-3">{children}</div>
    </section>
  );
}
