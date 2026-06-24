"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

/**
 * Landing masthead nav. Full links on desktop; on mobile the anchor links
 * collapse into a toggleable menu so they're still reachable.
 */
export function LandingNav() {
  const [open, setOpen] = useState(false);

  return (
    <nav className="border-b border-line">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
        <Link href="/" className="mono text-sm font-semibold tracking-tight">
          followup<span className="text-accent">.ai</span>
        </Link>

        {/* desktop */}
        <div className="hidden items-center gap-1 sm:flex">
          <Button asChild variant="ghost" size="sm">
            <a href="#how">How it works</a>
          </Button>
          <Button asChild variant="ghost" size="sm">
            <a href="#pricing">Pricing</a>
          </Button>
          <Button asChild variant="ghost" size="sm">
            <Link href="/auth">Sign in</Link>
          </Button>
          <Button asChild variant="accent" size="sm">
            <Link href="/auth">Get started</Link>
          </Button>
        </div>

        {/* mobile */}
        <div className="flex items-center gap-2 sm:hidden">
          <Button asChild variant="accent" size="sm">
            <Link href="/auth">Get started</Link>
          </Button>
          <button
            type="button"
            aria-label="Menu"
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
            className="flex h-8 w-8 items-center justify-center rounded border border-line text-ink-secondary transition-colors hover:border-ink-secondary hover:text-ink"
          >
            <span className="mono text-base leading-none">{open ? "×" : "≡"}</span>
          </button>
        </div>
      </div>

      {/* mobile dropdown */}
      {open && (
        <div className="border-t border-line bg-background/95 sm:hidden">
          <div className="mx-auto flex max-w-6xl flex-col px-4 py-1">
            <a
              href="#how"
              onClick={() => setOpen(false)}
              className="mono rounded px-2 py-2.5 text-sm text-ink-secondary hover:bg-surface hover:text-ink"
            >
              How it works
            </a>
            <a
              href="#pricing"
              onClick={() => setOpen(false)}
              className="mono rounded px-2 py-2.5 text-sm text-ink-secondary hover:bg-surface hover:text-ink"
            >
              Pricing
            </a>
            <Link
              href="/auth"
              onClick={() => setOpen(false)}
              className="mono rounded px-2 py-2.5 text-sm text-ink-secondary hover:bg-surface hover:text-ink"
            >
              Sign in
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}
