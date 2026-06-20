"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

// Exponential ease-out. No spring, no bounce — per design spec.
const EASE = [0.22, 1, 0.36, 1] as const;
const EASE_CSS = "cubic-bezier(0.22, 1, 0.36, 1)";

/**
 * Standard entrance: a fade + 8px upward translate on mount.
 * CSS-transition based (not rAF/framer) so the final state is applied even
 * when the tab is hidden or motion is reduced — content is never stranded
 * invisible. `delay` is in seconds.
 */
export function FadeUp({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    // setTimeout (unlike rAF) still fires in a hidden tab, so this resolves
    // in every environment; the paint tick lets the transition actually play.
    const id = setTimeout(() => setShown(true), 10);
    return () => clearTimeout(id);
  }, []);
  return (
    <div
      className={className}
      style={{
        opacity: shown ? 1 : 0,
        transform: shown ? "none" : "translateY(8px)",
        transition: `opacity 0.5s ${EASE_CSS} ${delay}s, transform 0.5s ${EASE_CSS} ${delay}s`,
      }}
    >
      {children}
    </div>
  );
}

/**
 * Scroll-triggered reveal for landing sections.
 *
 * Reliability over cleverness: a synchronous getBoundingClientRect check (run
 * on mount, on the next frame to catch anchor-jump repositioning, and on
 * scroll/resize) drives the reveal, and a short safety timer guarantees the
 * content is never left stranded at opacity 0 — even if scroll events don't
 * fire (anchor jumps, throttled/headless renderers). Any section in view or
 * already scrolled above the viewport reveals immediately, so jump-scrolling
 * to an anchor and scrolling back never shows blank sections.
 */
export function RevealOnScroll({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let done = false;
    let raf = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const reveal = () => {
      if (done) return;
      done = true;
      setShown(true);
      cleanup();
    };
    const check = () => {
      const vh = window.innerHeight || document.documentElement.clientHeight || 0;
      const top = el.getBoundingClientRect().top;
      if (vh === 0 || top < vh * 0.9) reveal();
    };
    const cleanup = () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
      if (timer) clearTimeout(timer);
      cancelAnimationFrame(raf);
    };

    // Register everything BEFORE the first synchronous check so that an
    // immediate reveal (element already in view at mount) can clean up safely.
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    raf = requestAnimationFrame(check); // catch post-mount anchor scroll
    timer = setTimeout(reveal, 1500); // safety net: never stay hidden
    check();
    return cleanup;
  }, []);

  // CSS-transition reveal (not a framer animation): when the tab is hidden or
  // the user prefers reduced motion, the browser skips the transition and snaps
  // straight to the final value — so content is never stranded invisible the
  // way an rAF-driven animation can be.
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: shown ? 1 : 0,
        transform: shown ? "none" : "translateY(16px)",
        transition: `opacity 0.5s cubic-bezier(0.22,1,0.36,1) ${delay}s, transform 0.5s cubic-bezier(0.22,1,0.36,1) ${delay}s`,
        willChange: "opacity, transform",
      }}
    >
      {children}
    </div>
  );
}

/** Stagger container — children fade-up with a 30ms cascade. */
export function Stagger({
  children,
  className,
  step = 0.03,
}: {
  children: React.ReactNode;
  className?: string;
  step?: number;
}) {
  return (
    <motion.div
      initial="hidden"
      animate="show"
      variants={{
        hidden: {},
        show: { transition: { staggerChildren: step } },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 8 },
        show: { opacity: 1, y: 0, transition: { duration: 0.18, ease: EASE } },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export { EASE };
