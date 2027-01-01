"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./KineticTitle.module.css";

export type HeroFontId =
  | "geist"
  | "lora"
  | "pixelify"
  | "instrument"
  | "unbounded"
  | "caveat"
  | "syne"
  | "spaceMono";

export interface HeroFontSpec {
  id: HeroFontId;
  label: string;
  cssVar: string;
  fallback: string;
  weight: 400 | 700;
  style: "normal" | "italic";
  isNew: boolean;
  scale: number;
  baselineShift: number;
  narrowPadEm: number;
  regularPadEm: number;
}

/**
 * Single tunable configuration for the Hero Name kinetic typography.
 */
export const HERO_NAME_CONFIG = {
  stepIntervalMs: 1200,
  minChangesPerStep: 1,
  maxChangesPerStep: 2,
  minGeistRatio: 0.55,
  transitionMs: 200,
  baseFontId: "geist" as HeroFontId,
  sampleText: "MuhammedEmirAydın",
  fonts: [
    {
      id: "geist",
      label: "Geist",
      cssVar: "--font-geist-sans",
      fallback: "sans-serif",
      weight: 400,
      style: "normal",
      isNew: false,
      scale: 1,
      baselineShift: 0,
      narrowPadEm: 0,
      regularPadEm: 0,
    },
    {
      id: "lora",
      label: "Lora",
      cssVar: "--font-lora",
      fallback: "Georgia, serif",
      weight: 400,
      style: "italic",
      isNew: false,
      scale: 1.02,
      baselineShift: 0.01,
      narrowPadEm: 0.02,
      regularPadEm: 0.01,
    },
    {
      id: "pixelify",
      label: "Pixelify Sans",
      cssVar: "--font-pixel",
      fallback: "monospace",
      weight: 400,
      style: "normal",
      isNew: false,
      scale: 0.93,
      baselineShift: 0.01,
      narrowPadEm: 0.04,
      regularPadEm: 0.01,
    },
    {
      id: "instrument",
      label: "Instrument Serif",
      cssVar: "--font-instrument-serif",
      fallback: "Georgia, serif",
      weight: 400,
      style: "italic",
      isNew: true,
      scale: 1.07,
      baselineShift: 0.015,
      narrowPadEm: 0.02,
      regularPadEm: 0.01,
    },
    {
      id: "unbounded",
      label: "Unbounded",
      cssVar: "--font-unbounded",
      fallback: "sans-serif",
      weight: 400,
      style: "normal",
      isNew: true,
      scale: 0.8,
      baselineShift: 0.02,
      narrowPadEm: 0.055,
      regularPadEm: 0.015,
    },
    {
      id: "caveat",
      label: "Caveat",
      cssVar: "--font-caveat",
      fallback: "cursive",
      weight: 700,
      style: "normal",
      isNew: true,
      scale: 1.18,
      baselineShift: -0.02,
      narrowPadEm: 0.02,
      regularPadEm: 0,
    },
    {
      id: "syne",
      label: "Syne",
      cssVar: "--font-syne",
      fallback: "sans-serif",
      weight: 700,
      style: "normal",
      isNew: true,
      scale: 0.85,
      baselineShift: 0.01,
      narrowPadEm: 0.045,
      regularPadEm: 0.015,
    },
    {
      id: "spaceMono",
      label: "Space Mono",
      cssVar: "--font-space-mono",
      fallback: "monospace",
      weight: 400,
      style: "normal",
      isNew: true,
      scale: 0.88,
      baselineShift: 0.015,
      narrowPadEm: 0.06,
      regularPadEm: 0.01,
    },
  ] satisfies HeroFontSpec[],
} as const;

const FONT_MAP: Record<HeroFontId, HeroFontSpec> = Object.fromEntries(
  HERO_NAME_CONFIG.fonts.map((f) => [f.id, f])
) as Record<HeroFontId, HeroFontSpec>;

const EXISTING_FONT_IDS: HeroFontId[] = HERO_NAME_CONFIG.fonts
  .filter((f) => !f.isNew)
  .map((f) => f.id);

const NARROW_CHARS = new Set(["i", "ı", "l", "I", "j", "t", "f", "r"]);

export interface LetterState {
  curr: HeroFontId;
  prev: HeroFontId | null;
  version: number;
}

/**
 * Deterministic SSR-safe initial font distribution using only the 3 existing fonts.
 * For "Muhammed Emir Aydın" (17 letters): 13 Geist (76.5% >= 55%) + 4 mixed accents.
 */
export function buildInitialLetterStates(totalLetters: number): LetterState[] {
  const accentMap = new Map<number, HeroFontId>([
    [1, "lora"], // u
    [6, "pixelify"], // e
    [10, "lora"], // i
    [15, "pixelify"], // ı
  ]);
  const minGeist = Math.ceil(totalLetters * HERO_NAME_CONFIG.minGeistRatio);
  const maxAccents = Math.max(0, totalLetters - minGeist);
  let usedAccents = 0;

  return Array.from({ length: totalLetters }, (_, idx) => {
    const candidate = accentMap.get(idx);
    if (candidate && usedAccents < maxAccents) {
      usedAccents += 1;
      return { curr: candidate, prev: null, version: 0 };
    }
    return { curr: HERO_NAME_CONFIG.baseFontId, prev: null, version: 0 };
  });
}

/**
 * Deterministic static mixed-font palette for `prefers-reduced-motion: reduce`,
 * upgrading slots once loaded fonts are available while keeping >= 55% in Geist.
 */
export function buildReducedMotionStates(
  totalLetters: number,
  availableIds: ReadonlySet<HeroFontId>
): LetterState[] {
  const preferred: Array<[number, HeroFontId, HeroFontId]> = [
    [1, "instrument", "lora"],
    [5, "syne", "pixelify"],
    [9, "caveat", "lora"],
    [13, "unbounded", "pixelify"],
    [15, "spaceMono", "lora"],
  ];
  const minGeist = Math.ceil(totalLetters * HERO_NAME_CONFIG.minGeistRatio);
  const maxAccents = Math.max(0, totalLetters - minGeist);
  const chosen = new Map<number, HeroFontId>();

  for (const [idx, primary, fallback] of preferred) {
    if (idx < totalLetters && chosen.size < maxAccents) {
      chosen.set(idx, availableIds.has(primary) ? primary : fallback);
    }
  }

  return Array.from({ length: totalLetters }, (_, idx) => ({
    curr: chosen.get(idx) ?? HERO_NAME_CONFIG.baseFontId,
    prev: null,
    version: 0,
  }));
}

/**
 * Pure step transition engine (exported for deterministic unit testing).
 * Guarantees:
 * - Changes 1–2 letters per step
 * - Never picks a letter changed in the immediately previous step
 * - Never reassigns a letter to the font it already has
 * - Keeps >= minGeistRatio (55%) of letters in Geist at all times
 */
export function computeNextHeroStep(
  prevStates: readonly LetterState[],
  prevChanged: ReadonlySet<number>,
  availablePool: readonly HeroFontId[],
  rng: () => number = Math.random
): { nextStates: LetterState[]; changedIndices: Set<number> } {
  const total = prevStates.length;
  const baseId = HERO_NAME_CONFIG.baseFontId;
  const minGeist = Math.ceil(total * HERO_NAME_CONFIG.minGeistRatio);
  const maxNonGeist = Math.max(0, total - minGeist);

  const nonBasePool = availablePool.filter((id) => id !== baseId);
  if (total === 0 || nonBasePool.length === 0) {
    return { nextStates: [...prevStates], changedIndices: new Set() };
  }

  const nextStates = prevStates.map((s) => ({ ...s }));
  const changedIndices = new Set<number>();

  let nonGeistCount = nextStates.filter((s) => s.curr !== baseId).length;
  const span =
    HERO_NAME_CONFIG.maxChangesPerStep - HERO_NAME_CONFIG.minChangesPerStep + 1;
  const targetChanges =
    HERO_NAME_CONFIG.minChangesPerStep + Math.floor(rng() * span);

  for (let stepPick = 0; stepPick < targetChanges; stepPick++) {
    const eligible: number[] = [];
    for (let i = 0; i < total; i++) {
      if (prevChanged.has(i) || changedIndices.has(i)) continue;
      const isBase = nextStates[i].curr === baseId;
      // If we are at the non-Geist cap, a Geist letter cannot change because Geist->Geist is forbidden
      if (isBase && nonGeistCount >= maxNonGeist) continue;
      eligible.push(i);
    }

    if (eligible.length === 0) break;

    const pickedIdx = eligible[Math.floor(rng() * eligible.length)];
    const currentFont = nextStates[pickedIdx].curr;

    let candidates: HeroFontId[];
    if (currentFont === baseId) {
      candidates = nonBasePool;
    } else {
      const otherAccents = nonBasePool.filter((id) => id !== currentFont);
      // Bias slightly toward returning to Geist so readability stays crisp around 65-75% Geist
      const returnToBase = otherAccents.length === 0 || rng() < 0.62;
      candidates = returnToBase ? [baseId] : otherAccents;
    }

    const nextFont = candidates[Math.floor(rng() * candidates.length)];
    if (!nextFont || nextFont === currentFont) continue;

    if (currentFont === baseId && nextFont !== baseId) {
      nonGeistCount += 1;
    } else if (currentFont !== baseId && nextFont === baseId) {
      nonGeistCount -= 1;
    }

    nextStates[pickedIdx] = {
      curr: nextFont,
      prev: currentFont,
      version: nextStates[pickedIdx].version + 1,
    };
    changedIndices.add(pickedIdx);
  }

  return { nextStates, changedIndices };
}

function glyphInlineStyle(spec: HeroFontSpec): React.CSSProperties {
  return {
    fontFamily: `var(${spec.cssVar}), ${spec.fallback}`,
    fontWeight: spec.weight,
    fontStyle: spec.style,
    ["--glyph-scale" as string]: spec.scale,
    ["--baseline-shift" as string]: `${spec.baselineShift}em`,
  };
}

export function HeroKineticName({
  words,
  wordClassNames,
  srText,
  headingClassName,
}: {
  words: readonly [string, string, string];
  wordClassNames: readonly [string, string, string];
  srText: string;
  headingClassName?: string;
}) {
  const lettersByWord = words.map((w) => Array.from(w));
  const totalLetters = lettersByWord.reduce((sum, arr) => sum + arr.length, 0);

  const [states, setStates] = useState<LetterState[]>(() =>
    buildInitialLetterStates(totalLetters)
  );

  const headingRef = useRef<HTMLHeadingElement>(null);
  const availablePoolRef = useRef<HeroFontId[]>([...EXISTING_FONT_IDS]);
  const lastChangedRef = useRef<Set<number>>(new Set());

  useEffect(() => {
    let cancelled = false;
    const mql =
      typeof window !== "undefined" && window.matchMedia
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null;

    let reducedMotion = Boolean(mql?.matches);
    let inView = true;
    let tabVisible =
      typeof document === "undefined" || document.visibilityState === "visible";
    let intervalId: number | null = null;

    const stopTimer = () => {
      if (intervalId !== null) {
        window.clearInterval(intervalId);
        intervalId = null;
      }
    };

    const syncTimer = () => {
      if (cancelled || reducedMotion || !inView || !tabVisible) {
        stopTimer();
        return;
      }
      if (intervalId === null) {
        intervalId = window.setInterval(() => {
          setStates((prev) => {
            const { nextStates, changedIndices } = computeNextHeroStep(
              prev,
              lastChangedRef.current,
              availablePoolRef.current
            );
            if (changedIndices.size > 0) {
              lastChangedRef.current = changedIndices;
            }
            return nextStates;
          });
        }, HERO_NAME_CONFIG.stepIntervalMs);
      }
    };

    if (reducedMotion) {
      setStates(
        buildReducedMotionStates(totalLetters, new Set(availablePoolRef.current))
      );
    } else {
      syncTimer();
    }

    // Load the 5 new fonts via document.fonts.load before allowing them into the active pool
    const loadNewFonts = async () => {
      if (
        typeof document === "undefined" ||
        !document.fonts ||
        typeof document.fonts.load !== "function"
      ) {
        return;
      }

      const rootStyle = window.getComputedStyle(document.documentElement);
      const newSpecs = HERO_NAME_CONFIG.fonts.filter((f) => f.isNew);

      const results = await Promise.allSettled(
        newSpecs.map(async (spec) => {
          const resolvedVar = rootStyle.getPropertyValue(spec.cssVar).trim();
          const primaryFamily = resolvedVar.split(",")[0]?.trim();
          if (!primaryFamily) return null;
          const descriptor = `${spec.style} ${spec.weight} 1em ${primaryFamily}`;
          const faces = await document.fonts.load(
            descriptor,
            HERO_NAME_CONFIG.sampleText
          );
          if (faces && faces.length > 0 && faces.every((f) => f.status === "loaded")) {
            return spec.id;
          }
          return null;
        })
      );

      if (cancelled) return;

      const loadedIds: HeroFontId[] = [];
      for (const r of results) {
        if (r.status === "fulfilled" && r.value !== null) {
          loadedIds.push(r.value);
        }
      }

      if (loadedIds.length > 0) {
        const merged = Array.from(new Set([...EXISTING_FONT_IDS, ...loadedIds]));
        availablePoolRef.current = merged;
        if (reducedMotion) {
          setStates(buildReducedMotionStates(totalLetters, new Set(merged)));
        }
      }
    };

    void loadNewFonts();

    const onVisibilityChange = () => {
      tabVisible = document.visibilityState === "visible";
      syncTimer();
    };

    const onMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      if (reducedMotion) {
        stopTimer();
        setStates(
          buildReducedMotionStates(totalLetters, new Set(availablePoolRef.current))
        );
      } else {
        syncTimer();
      }
    };

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined" && headingRef.current) {
      io = new IntersectionObserver(
        (entries) => {
          inView = entries.some((entry) => entry.isIntersecting);
          syncTimer();
        },
        { threshold: 0.05 }
      );
      io.observe(headingRef.current);
    }

    document.addEventListener("visibilitychange", onVisibilityChange);
    mql?.addEventListener?.("change", onMotionChange);

    return () => {
      cancelled = true;
      stopTimer();
      io?.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      mql?.removeEventListener?.("change", onMotionChange);
    };
  }, [totalLetters]);

  let globalIdx = 0;

  return (
    <h1
      ref={headingRef}
      className={`notranslate ${headingClassName ?? ""}`}
      // The letters are separate elements, so a translator would treat "a" as the English word.
      translate="no"
      aria-label={srText}
      style={{ ["--transition-ms" as string]: `${HERO_NAME_CONFIG.transitionMs}ms` }}
    >
      {lettersByWord.map((chars, wordIdx) => (
        <span key={words[wordIdx]}>
          {wordIdx > 0 && " "}
          <span
            aria-hidden="true"
            className={`${wordClassNames[wordIdx]} ${styles.wordGroup}`}
          >
            {chars.map((ch, charIdx) => {
              const idx = globalIdx++;
              const st = states[idx] ?? {
                curr: HERO_NAME_CONFIG.baseFontId,
                prev: null,
                version: 0,
              };
              const currSpec = FONT_MAP[st.curr];
              const prevSpec = st.prev ? FONT_MAP[st.prev] : null;
              const isNarrow = NARROW_CHARS.has(ch);
              const padEm = isNarrow ? currSpec.narrowPadEm : currSpec.regularPadEm;

              return (
                <span
                  key={`${ch}-${charIdx}`}
                  data-font={st.curr}
                  className={styles.letterSlot}
                  style={{ ["--slot-pad" as string]: `${padEm}em` }}
                >
                  <span aria-hidden="true" className={styles.geistSizer}>
                    {ch}
                  </span>
                  {prevSpec && st.version > 0 && (
                    <span
                      key={`out-${st.version}`}
                      aria-hidden="true"
                      className={`${styles.glyphLayer} ${styles.glyphExit}`}
                      style={glyphInlineStyle(prevSpec)}
                    >
                      {ch}
                    </span>
                  )}
                  <span
                    key={`in-${st.version}`}
                    aria-hidden="true"
                    className={`${styles.glyphLayer} ${
                      st.version > 0 ? styles.glyphEnter : ""
                    }`}
                    style={glyphInlineStyle(currSpec)}
                  >
                    {ch}
                  </span>
                </span>
              );
            })}
          </span>
        </span>
      ))}
      <span className="sr-only">{srText}</span>
    </h1>
  );
}

/**
 * Static / secondary display CycleText preserved for section h2 headings.
 */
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

    const timer = window.setInterval(() => {
      setTick((t) => (t + 1) % 32);
    }, 2800);

    return () => window.clearInterval(timer);
  }, [animate]);

  return (
    <span
      className={`notranslate ${className}`}
      translate="no"
      aria-hidden="true"
    >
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
