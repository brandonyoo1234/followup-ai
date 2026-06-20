"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion } from "framer-motion";

type ToastTone = "success" | "error" | "info";

interface Toast {
  id: number;
  message: string;
  tone: ToastTone;
}

interface ToastContextValue {
  toast: (message: string, tone?: ToastTone) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const TONE_LABEL: Record<ToastTone, string> = {
  success: "OK",
  error: "ERR",
  info: "··",
};

const TONE_CLASS: Record<ToastTone, string> = {
  success: "text-success",
  error: "text-danger",
  info: "text-ink-secondary",
};

/** App-wide toast provider. Render once near the root of the authed app. */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const seq = useRef(0);

  const remove = useCallback((id: number) => {
    setToasts((t) => t.filter((x) => x.id !== id));
  }, []);

  const toast = useCallback((message: string, tone: ToastTone = "success") => {
    const id = ++seq.current;
    setToasts((t) => [...t, { id, message, tone }]);
    setTimeout(() => remove(id), 2800);
  }, [remove]);

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="pointer-events-none fixed bottom-5 right-5 z-[100] flex flex-col items-end gap-2">
        <AnimatePresence initial={false}>
          {toasts.map((t) => (
            <motion.button
              key={t.id}
              type="button"
              onClick={() => remove(t.id)}
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.98 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-auto flex items-center gap-2.5 rounded-md border border-line bg-surface px-4 py-2.5 text-left shadow-[0_8px_30px_-12px_rgba(0,0,0,0.8)]"
            >
              <span className={`badge ${TONE_CLASS[t.tone]}`}>
                [{TONE_LABEL[t.tone]}]
              </span>
              <span className="mono text-xs text-ink">{t.message}</span>
            </motion.button>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

/** Access the toast function. Falls back to a no-op outside a provider. */
export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (ctx) return ctx;
  return { toast: () => {} };
}

/**
 * Convenience hook: copy text to the clipboard and fire a toast.
 * Returns a stable callback.
 */
export function useCopy() {
  const { toast } = useToast();
  return useCallback(
    async (text: string, label = "Copied to clipboard") => {
      try {
        await navigator.clipboard.writeText(text);
        toast(label, "success");
      } catch {
        toast("Couldn't copy — check browser permissions", "error");
      }
    },
    [toast],
  );
}

/** Tiny inline copy button used in data tables/cards. */
export function CopyButton({
  value,
  label,
  className,
}: {
  value: string;
  label?: string;
  className?: string;
}) {
  const copy = useCopy();
  const [hit, setHit] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        copy(value, label);
        setHit(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setHit(false), 1200);
      }}
      aria-label="Copy"
      className={
        "mono text-[11px] text-ink-muted transition-colors hover:text-accent " +
        (className ?? "")
      }
    >
      {hit ? "✓" : "copy"}
    </button>
  );
}
