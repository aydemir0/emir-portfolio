import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  HERO_NAME_CONFIG,
  HeroKineticName,
  buildInitialLetterStates,
  computeNextHeroStep,
  type HeroFontId,
} from "../components/KineticTitle";

describe("Phase 1 — HeroKineticName animation & invariants", () => {
  const ALL_FONTS: HeroFontId[] = HERO_NAME_CONFIG.fonts.map((f) => f.id);

  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("maintains >= 55% Geist, no consecutive-step repeats, and no same-font reassignment across 80 steps", () => {
    let states = buildInitialLetterStates(17);
    let prevChanged = new Set<number>();

    // Seeded deterministic PRNG
    let seed = 42;
    const rng = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    for (let step = 0; step < 80; step++) {
      const before = states.map((s) => s.curr);
      const { nextStates, changedIndices } = computeNextHeroStep(
        states,
        prevChanged,
        ALL_FONTS,
        rng
      );

      expect(changedIndices.size).toBeGreaterThanOrEqual(1);
      expect(changedIndices.size).toBeLessThanOrEqual(2);

      // Never pick the same letter in two consecutive steps
      for (const idx of changedIndices) {
        expect(prevChanged.has(idx)).toBe(false);
        // Never reassign a letter to the font it already has
        expect(nextStates[idx].curr).not.toBe(before[idx]);
      }

      // Keep at least 55% of letters in Geist at all times
      const geistCount = nextStates.filter((s) => s.curr === "geist").length;
      expect(geistCount / nextStates.length).toBeGreaterThanOrEqual(
        HERO_NAME_CONFIG.minGeistRatio
      );

      states = nextStates;
      prevChanged = changedIndices;
    }
  });

  it("renders deterministic initial state, aria-hidden letters, and sr-only 'Muhammed Emir Aydın'", () => {
    const { container } = render(
      <HeroKineticName
        words={["Muhammed", "Emir", "Aydın"]}
        wordClassNames={["w1", "w2", "w3"]}
        srText="Muhammed Emir Aydın"
      />
    );

    const h1 = screen.getByRole("heading", { level: 1 });
    expect(h1).toBeInTheDocument();
    expect(container.querySelector(".sr-only")?.textContent).toBe(
      "Muhammed Emir Aydın"
    );

    const slots = container.querySelectorAll("[data-font]");
    expect(slots).toHaveLength(17);
    const geistSlots = Array.from(slots).filter(
      (el) => el.getAttribute("data-font") === "geist"
    );
    expect(geistSlots.length / 17).toBeGreaterThanOrEqual(0.55);
  });

  it("does not animate when prefers-reduced-motion: reduce is active", () => {
    const originalMatchMedia = window.matchMedia;
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: (query: string) => ({
        matches: query.includes("prefers-reduced-motion"),
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      }),
    });

    const { container } = render(
      <HeroKineticName
        words={["Muhammed", "Emir", "Aydın"]}
        wordClassNames={["w1", "w2", "w3"]}
        srText="Muhammed Emir Aydın"
      />
    );

    const snapshotBefore = Array.from(container.querySelectorAll("[data-font]")).map(
      (el) => el.getAttribute("data-font")
    );

    act(() => {
      vi.advanceTimersByTime(5000);
    });

    const snapshotAfter = Array.from(container.querySelectorAll("[data-font]")).map(
      (el) => el.getAttribute("data-font")
    );
    expect(snapshotAfter).toEqual(snapshotBefore);
    // Static mixed-font version has both Geist and non-Geist letters
    expect(snapshotAfter.some((f) => f !== "geist")).toBe(true);

    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: originalMatchMedia,
    });
  });

  it("pauses updates while document is hidden", () => {
    const { container } = render(
      <HeroKineticName
        words={["Muhammed", "Emir", "Aydın"]}
        wordClassNames={["w1", "w2", "w3"]}
        srText="Muhammed Emir Aydın"
      />
    );

    Object.defineProperty(document, "visibilityState", {
      writable: true,
      value: "hidden",
    });
    act(() => {
      fireEvent(document, new Event("visibilitychange"));
    });

    const hiddenSnapshot = Array.from(container.querySelectorAll("[data-font]")).map(
      (el) => el.getAttribute("data-font")
    );

    act(() => {
      vi.advanceTimersByTime(4800);
    });

    const afterWaitSnapshot = Array.from(
      container.querySelectorAll("[data-font]")
    ).map((el) => el.getAttribute("data-font"));
    expect(afterWaitSnapshot).toEqual(hiddenSnapshot);

    Object.defineProperty(document, "visibilityState", {
      writable: true,
      value: "visible",
    });
    act(() => {
      fireEvent(document, new Event("visibilitychange"));
    });
  });
});
