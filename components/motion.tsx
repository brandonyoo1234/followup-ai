"use client";

import { useEffect, useRef, useState } from "react";
import { motion, type HTMLMotionProps } from "framer-motion";

// Exponential ease-out. No spring, no bounce — per design spec.
const EASE = [0.22, 1, 0.36, 1] as const;

/** 180ms fade + 8px upward translate. The app's standard entrance. */
export function FadeUp({
  children,
  delay = 0,
  className,
  ...props
}: HTMLMotionProps<"div"> & { delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, ease: EASE, delay }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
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
      clearTimeout(timer);
      cancelAnimationFrame(raf);
    };

    check();
    const raf = requestAnimationFrame(check); // catch post-mount anchor scroll
    const timer = setTimeout(reveal, 1500); // safety net: never stay hidden
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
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
