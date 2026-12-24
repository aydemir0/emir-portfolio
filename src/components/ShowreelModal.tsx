"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useFocusTrap } from "../lib/useFocusTrap";
import { StudioLiveReel, type ReelVariant } from "./StudioLiveReel";

interface ReelChapter {
  num: string;
  title: string;
  tag: string;
  summary: string;
  variant: ReelVariant;
  caseHref?: string;
  liveHref?: string;
}

const CHAPTERS: ReelChapter[] = [
  {
    num: "01",
    title: "Hit.AI — Career Intelligence",
    tag: "FLAGSHIP AI SYSTEM · NEXT.JS + AI SDK + GROQ",
    summary:
      "Streaming AI chat, structured job-posting analysis, prompt-injection guardrails, and deterministic Apply / Maybe / Skip prioritization.",
    variant: "hit-ai",
    caseHref: "/projects/hit-ai",
    liveHref: "https://hit-ai.vercel.app/prioritize",
  },
  {
    num: "02",
    title: "Codex Engineering Kit",
    tag: "OPEN-SOURCE TOOLKIT · PLANNING & VERIFICATION",
    summary:
      "Inspectable multi-stage orchestration, architecture roles, executable verification gates, and release readiness evals.",
    variant: "codex",
    liveHref: "https://github.com/aydemir0/codex-engineering-kit",
  },
  {
    num: "03",
    title: "Emir’s Galaxy",
    tag: "SPATIAL 3D EXPERIMENT · REACT THREE FIBER",
    summary:
      "Procedural orbital geometry, spatial camera choreography, WebGL capability detection, and reduced-motion accessibility.",
    variant: "galaxy",
    caseHref: "/projects/emirs-galaxy",
    liveHref: "https://emirin-galaksisi.vercel.app",
  },
  {
    num: "04",
    title: "Master of the Sands",
    tag: "INTERACTIVE AI VOICE RPG · UNITY + C# + ELEVENLABS",
    summary:
      "Cinematic desert sequences, combat state machines, and live AI-synthesized character dialogue.",
    variant: "sands",
    liveHref: "https://kumlarin-hakimi-frontend.vercel.app",
  },
];

export default function ShowreelModal({ onClose }: { onClose: () => void }) {
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);

  useFocusTrap(true, dialogRef);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") setIdx((p) => (p + 1) % CHAPTERS.length);
      if (e.key === "ArrowLeft") setIdx((p) => (p - 1 + CHAPTERS.length) % CHAPTERS.length);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setIdx((p) => (p + 1) % CHAPTERS.length);
    }, 4600);
    return () => window.clearInterval(timer);
  }, [paused]);

  const current = CHAPTERS[idx];

  return (
    <div
      className="fixed inset-0 z-[125] bg-black/88 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Muhammed Emir Aydın Studio Showreel"
        className="w-full max-w-5xl rounded-2xl bg-[#0a0c12] border border-white/15 text-white overflow-hidden shadow-2xl flex flex-col"
      >
        {/* Top Studio Bar */}
        <div className="px-4 sm:px-6 py-3.5 border-b border-white/12 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="inline-block w-2 h-2 rounded-full bg-[#fedc5d] animate-pulse" />
            <span className="font-mono text-xs tracking-[0.14em] uppercase text-white/75">
              STUDIO SHOWREEL · {current.num} / 0{CHAPTERS.length}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className="min-h-[44px] min-w-[44px] px-3.5 py-2 rounded-[3px] border border-white/25 text-xs font-mono text-white/85 hover:bg-white hover:text-black transition-colors cursor-pointer inline-flex items-center justify-center"
            >
              {paused ? "► Play" : "❚❚ Pause"}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close showreel"
              className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-[3px] border border-white/25 text-lg leading-none flex items-center justify-center hover:bg-white hover:text-black transition-colors cursor-pointer"
            >
              ×
            </button>
          </div>
        </div>

        {/* Main Cinema Stage */}
        <div className="relative aspect-[16/10] sm:aspect-[16/8.5] w-full bg-[#070910] overflow-hidden">
          <StudioLiveReel key={current.variant} variant={current.variant} />

          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8 bg-gradient-to-t from-black/92 via-black/65 to-transparent flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-xl">
              <p className="font-mono text-xs tracking-[0.14em] text-[#fedc5d] uppercase mb-1.5">
                {current.tag}
              </p>
              <h3 className="text-2xl sm:text-3xl font-normal tracking-tight mb-2">
                {current.title}
              </h3>
              <p className="text-sm sm:text-base text-white/80 leading-relaxed">
                {current.summary}
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5 shrink-0">
              {current.caseHref && (
                <Link
                  href={current.caseHref}
                  onClick={onClose}
                  className="min-h-[44px] inline-flex items-center justify-center px-4 py-2.5 rounded-[3px] bg-[#fedc5d] text-[#111215] text-xs font-semibold hover:opacity-90 transition-opacity"
                >
                  Case Study →
                </Link>
              )}
              {current.liveHref && (
                <a
                  href={current.liveHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] inline-flex items-center justify-center px-4 py-2.5 rounded-[3px] border border-white/35 text-white text-xs font-medium hover:bg-white hover:text-black transition-colors"
                >
                  Open Live ↗
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Chapter Scrubber Tabs (Mobile Swipe/Tap Friendly) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 border-t border-white/12 divide-x divide-y sm:divide-y-0 divide-white/10">
          {CHAPTERS.map((ch, i) => (
            <button
              key={ch.num}
              type="button"
              onClick={() => setIdx(i)}
              className={`min-h-[44px] px-4 py-3 text-left transition-colors cursor-pointer ${
                idx === i ? "bg-[#3851e5] text-white" : "bg-transparent text-white/70 hover:text-white"
              }`}
            >
              <span className="block font-mono text-xs opacity-80">{ch.num}</span>
              <span className="block text-xs font-medium truncate">{ch.title}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
