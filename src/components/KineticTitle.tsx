"use client";

import { useEffect, useState } from "react";

type GlyphFont = "sans" | "italic" | "pixel";

function initialGlyphFont(ch: string, idx: number): GlyphFont {
  const lower = ch.toLowerCase();
  if (lower === "m" && idx >= 5) return "pixel";
  if (lower === "d" && idx >= 6) return "pixel";
  if (lower === "h" && idx > 3) return "pixel";
  if (lower === "u" && idx === 1) return "italic";
  if (lower === "a" && idx === 3) return "italic";
  if (lower === "r" && idx >= 3) return "italic";
  return "sans";
}

export function CycleText({
  text,
  className = "",
  animate = true,
}: {
  text: string;
  className?: string;
  animate?: boolean;
}) {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!animate) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    // Calm, deliberate Animus studio glyph shift (1 character every 2.8s)
    const timer = window.setInterval(() => {
      setTick((t) => (t + 1) % 32);
    }, 2800);

    return () => window.clearInterval(timer);
  }, [animate]);

  return (
    <span className={className} aria-hidden="true">
      {text.split("").map((ch, idx) => {
        if (ch === " ") {
          return <span key={`sp-${idx}`}> </span>;
        }

        let mode = initialGlyphFont(ch, idx);
        if (animate && tick > 0 && idx > 0 && (idx * 3 + tick) % 17 === 0) {
          mode = mode === "sans" ? "italic" : "sans";
        }

        let style: React.CSSProperties | undefined;
        if (mode === "italic") {
          style = {
            fontFamily: "var(--font-lora), Georgia, serif",
            fontStyle: "italic",
            fontWeight: 400,
          };
        } else if (mode === "pixel") {
          style = {
            fontFamily: "var(--font-pixel), var(--font-geist-mono), monospace",
            fontWeight: 400,
            letterSpacing: "-0.02em",
          };
        }

        return (
          <span key={`${ch}-${idx}`} style={style}>
            {ch}
          </span>
        );
      })}
    </span>
  );
}
