"use client";

import { useEffect, useRef } from "react";

/**
 * Desktop-only (hover: hover & pointer: fine) magnetic studio cursor pill.
 * Zero React state updates on mousemove (uses direct GPU translate3d via refs)
 * and completely inert on mobile touchscreens or reduced-motion.
 */
export function StudioCursor() {
  const pillRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (typeof navigator !== "undefined" && /jsdom/i.test(navigator.userAgent)) return;

    const finePointer =
      window.matchMedia &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const prefersReduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!finePointer || prefersReduced) return;

    const pill = pillRef.current;
    const labelEl = textRef.current;
    if (!pill || !labelEl) return;

    let targetX = -200;
    let targetY = -200;
    let curX = -200;
    let curY = -200;
    let activeLabel = "";
    let rafId = 0;

    const onMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      const el = (e.target as HTMLElement | null)?.closest?.("[data-cursor]") as
        | HTMLElement
        | null;
      const nextLabel = el?.getAttribute("data-cursor") || "";
      if (nextLabel !== activeLabel) {
        activeLabel = nextLabel;
        if (activeLabel) {
          labelEl.textContent = activeLabel;
          pill.style.opacity = "1";
          pill.style.scale = "1";
        } else {
          pill.style.opacity = "0";
          pill.style.scale = "0.72";
        }
      }
    };

    const tick = () => {
      curX += (targetX - curX) * 0.22;
      curY += (targetY - curY) * 0.22;
      pill.style.transform = `translate3d(${curX + 16}px, ${curY + 16}px, 0)`;
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      ref={pillRef}
      aria-hidden="true"
      className="fixed top-0 left-0 z-[110] pointer-events-none px-3 py-1.5 rounded-full bg-[#fedc5d] text-[#111215] border border-[#111215] shadow-lg font-mono text-[10.5px] font-semibold tracking-[0.12em] uppercase transition-[opacity,scale] duration-150"
      style={{ opacity: 0, scale: "0.72", willChange: "transform" }}
    >
      <span ref={textRef}>PLAY</span>
    </div>
  );
}
