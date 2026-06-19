"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import type { Plan } from "@/lib/types";

const NAV = [
  { href: "/dashboard", label: "Meetings" },
  { href: "/settings", label: "Integrations" },
];

export function Sidebar({ email, plan }: { email: string; plan: Plan }) {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 flex w-[240px] flex-col border-r border-line bg-surface/40">
      <div className="flex h-14 items-center border-b border-line px-5">
        <Link href="/dashboard" className="mono text-sm font-semibold tracking-tight">
          followup<span className="text-accent">.ai</span>
        </Link>
      </div>

      <nav className="flex-1 px-3 py-4">
        <p className="badge px-2 pb-2 text-ink-muted">// navigation</p>
        {NAV.map((item) => {
          const active =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "mono flex items-center gap-2 rounded px-2 py-2 text-sm transition-colors",
                active
                  ? "bg-background text-accent"
                  : "text-ink-secondary hover:bg-background hover:text-ink",
              )}
            >
              <span className={cn(active ? "text-accent" : "text-ink-muted")}>
                {active ? "›" : " "}
              </span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-line p-4">
        <div className="flex items-center justify-between">
          <span className="badge text-ink-muted">plan</span>
          <span className="badge text-accent">[{plan.toUpperCase()}]</span>
        </div>
        <p className="mono mt-2 truncate text-xs text-ink-secondary">{email}</p>
        <form action="/api/auth/signout" method="post" className="mt-3">
          <button
            type="submit"
            className="mono text-xs text-ink-muted transition-colors hover:text-danger"
          >
            Sign out →
          </button>
        </form>
      </div>
    </aside>
  );
}
