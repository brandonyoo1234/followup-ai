"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <span className="badge text-danger">// error</span>
      <h1 className="mono mt-4 text-2xl font-bold tracking-tighter">
        Something broke.
      </h1>
      <p className="mt-2 max-w-sm text-sm text-ink-secondary">
        An unexpected error occurred. You can retry, or head back to the
        dashboard.
      </p>
      {error.digest && (
        <p className="mono mt-3 text-xs text-ink-muted">ref: {error.digest}</p>
      )}
      <div className="mt-8 flex items-center gap-3">
        <Button variant="accent" onClick={reset}>
          Try again
        </Button>
        <Button asChild variant="outline">
          <Link href="/dashboard">Dashboard</Link>
        </Button>
      </div>
    </main>
  );
}
