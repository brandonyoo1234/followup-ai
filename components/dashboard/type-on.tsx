"use client";

import { useEffect, useState } from "react";

/** Types text on, char by char — simulates the extraction streaming in. */
export function TypeOn({
  text,
  speed = 12,
  className,
}: {
  text: string;
  speed?: number;
  className?: string;
}) {
  const [n, setN] = useState(0);

  useEffect(() => {
    setN(0);
    if (!text) return;
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setN(i);
      if (i >= text.length) clearInterval(id);
    }, speed);
    return () => clearInterval(id);
  }, [text, speed]);

  const done = n >= text.length;
  return (
    <span className={className}>
      {text.slice(0, n)}
      {!done && <span className="text-accent">▋</span>}
    </span>
  );
}
