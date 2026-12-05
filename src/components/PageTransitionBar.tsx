"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/**
 * Featherweight (<1KB), zero-blocking Animus cobalt/yellow top curtain pulse on route transitions.
 * Never blocks clicks or delays employer reading.
 */
export function PageTransitionBar() {
  const pathname = usePathname();
  const prevPath = useRef(pathname);
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    if (prevPath.current === pathname) return;
    prevPath.current = pathname;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const startTimer = window.setTimeout(() => setAnimating(true), 0);
    const endTimer = window.setTimeout(() => setAnimating(false), 380);
    return () => {
      window.clearTimeout(startTimer);
      window.clearTimeout(endTimer);
    };
  }, [pathname]);

  if (!animating) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 inset-x-0 z-[130] h-[3px] pointer-events-none overflow-hidden"
    >
      <div
        className="h-full w-full origin-left animate-[pulse_360ms_ease-out]"
        style={{
          background: "linear-gradient(90deg, #3851e5 0%, #fd6a6b 55%, #fedc5d 100%)",
        }}
      />
    </div>
  );
}
