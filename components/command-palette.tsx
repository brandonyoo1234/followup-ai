"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";

interface Command {
  id: string;
  label: string;
  hint: string;
  group: "Navigate" | "Actions";
  keywords?: string;
  run: () => void;
}

/** Fire this anywhere to open the palette: window.dispatchEvent(new Event("cmdk:open")) */
export const OPEN_EVENT = "cmdk:open";

export function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
    setActive(0);
  }, []);

  const go = useCallback(
    (href: string) => {
      close();
      router.push(href);
    },
    [close, router],
  );

  const signOut = useCallback(async () => {
    close();
    const form = document.createElement("form");
    form.method = "POST";
    form.action = "/api/auth/signout";
    document.body.appendChild(form);
    form.submit();
  }, [close]);

  const commands = useMemo<Command[]>(
    () => [
      { id: "dashboard", label: "Go to Meetings", hint: "/dashboard", group: "Navigate", keywords: "command center calls", run: () => go("/dashboard") },
      { id: "followups", label: "Go to Follow-ups", hint: "/follow-ups", group: "Navigate", keywords: "action items tasks due", run: () => go("/follow-ups") },
      { id: "contacts", label: "Go to Contacts", hint: "/contacts", group: "Navigate", keywords: "people leads directory", run: () => go("/contacts") },
      { id: "insights", label: "Go to Insights", hint: "/insights", group: "Navigate", keywords: "analytics stats metrics charts", run: () => go("/insights") },
      { id: "settings", label: "Go to Integrations", hint: "/settings", group: "Navigate", keywords: "zoom hubspot connect crm plan billing", run: () => go("/settings") },
      { id: "playground", label: "Open Extraction Playground", hint: "/playground", group: "Navigate", keywords: "ai claude test demo", run: () => go("/playground") },
      { id: "home", label: "View Landing Page", hint: "/", group: "Navigate", keywords: "marketing home", run: () => go("/") },
      { id: "pricing", label: "View Pricing", hint: "/#pricing", group: "Navigate", keywords: "plans cost upgrade", run: () => go("/#pricing") },
      { id: "terms", label: "Terms of Service", hint: "/terms", group: "Navigate", run: () => go("/terms") },
      { id: "privacy", label: "Privacy Policy", hint: "/privacy", group: "Navigate", run: () => go("/privacy") },
      { id: "signout", label: "Sign out", hint: "end session", group: "Actions", keywords: "logout leave exit", run: signOut },
    ],
    [go, signOut],
  );

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter((c) =>
      `${c.label} ${c.hint} ${c.keywords ?? ""}`.toLowerCase().includes(q),
    );
  }, [commands, query]);

  // Global open shortcut (⌘K / Ctrl+K) and custom event.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_EVENT, onOpen);
    };
  }, []);

  // Focus the field when opened; clamp the active row when results shrink.
  useEffect(() => {
    if (open) requestAnimationFrame(() => inputRef.current?.focus());
  }, [open]);
  useEffect(() => {
    setActive((a) => Math.min(a, Math.max(0, results.length - 1)));
  }, [results.length]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") return close();
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => (a + 1) % Math.max(1, results.length));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (a - 1 + results.length) % Math.max(1, results.length));
    } else if (e.key === "Enter") {
      e.preventDefault();
      results[active]?.run();
    }
  };

  // Keep the active row scrolled into view.
  useEffect(() => {
    if (!open) return;
    const el = listRef.current?.querySelector<HTMLElement>(`[data-idx="${active}"]`);
    el?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  let lastGroup = "";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[90] flex items-start justify-center px-4 pt-[16vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.12 }}
        >
          <button
            aria-label="Close command palette"
            className="absolute inset-0 bg-background/70 backdrop-blur-sm"
            onClick={close}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-lg overflow-hidden rounded-md border border-line bg-surface shadow-[0_20px_70px_-20px_rgba(0,0,0,0.9)]"
            onKeyDown={onKeyDown}
          >
            <div className="flex items-center gap-2 border-b border-line px-4">
              <span className="mono text-sm text-accent">›</span>
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type a command or search…"
                className="mono h-12 w-full bg-transparent text-sm text-ink outline-none placeholder:text-ink-muted"
              />
              <span className="badge hidden text-ink-muted sm:inline">esc</span>
            </div>

            <div ref={listRef} className="max-h-[320px] overflow-y-auto p-2">
              {results.length === 0 ? (
                <p className="mono px-3 py-6 text-center text-xs text-ink-muted">
                  // no matching commands
                </p>
              ) : (
                results.map((c, i) => {
                  const header = c.group !== lastGroup ? c.group : null;
                  lastGroup = c.group;
                  return (
                    <div key={c.id}>
                      {header && (
                        <p className="badge px-3 pb-1 pt-2 text-ink-muted">
                          // {header}
                        </p>
                      )}
                      <button
                        data-idx={i}
                        onMouseMove={() => setActive(i)}
                        onClick={() => c.run()}
                        className={
                          "flex w-full items-center justify-between rounded px-3 py-2 text-left transition-colors " +
                          (i === active ? "bg-background" : "hover:bg-background/60")
                        }
                      >
                        <span className="flex items-center gap-2.5">
                          <span
                            className={
                              "mono text-xs " +
                              (i === active ? "text-accent" : "text-ink-muted")
                            }
                          >
                            {i === active ? "›" : "·"}
                          </span>
                          <span className="text-sm text-ink">{c.label}</span>
                        </span>
                        <span className="mono text-[11px] text-ink-muted">
                          {c.hint}
                        </span>
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            <div className="flex items-center gap-4 border-t border-line px-4 py-2.5">
              <span className="mono text-[11px] text-ink-muted">↑↓ navigate</span>
              <span className="mono text-[11px] text-ink-muted">↵ select</span>
              <span className="mono text-[11px] text-ink-muted">esc close</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
