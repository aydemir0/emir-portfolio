"use client";

import { useEffect, useRef, useState } from "react";
import { StudioLiveReel } from "./StudioLiveReel";
import styles from "./ScrollFlameStage.module.css";

const ORB_SLIDES = [
  {
    before: ["You", "have"],
    after: ["bold", "ideas"],
    caption: "Great software starts where complex engineering meets human clarity.",
  },
  {
    before: ["Systems", "make"],
    after: ["them", "real"],
    caption: "Typed AI workflows, full-stack web, mobile, and interactive 3D.",
  },
  {
    before: ["Built", "beyond"],
    after: ["the", "demo"],
    caption: "Tested, observable, and engineered for real production surfaces.",
  },
  {
    before: ["Let’s", "ship"],
    after: ["what’s", "next"],
    caption: "Open to internships, junior engineering roles, and international teams.",
  },
];

export function ScrollFlameStage({
  actions,
  navSurface = "always-dark",
}: {
  actions?: React.ReactNode;
  navSurface?: string;
}) {
  const trackRef = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const onScroll = () => {
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = rect.height - window.innerHeight;
      if (scrollable <= 40) return;

      const progress = Math.min(0.999, Math.max(0, -rect.top / scrollable));
      const nextStep = Math.min(
        ORB_SLIDES.length - 1,
        Math.floor(progress * ORB_SLIDES.length)
      );
      setStep((prev) => (prev === nextStep ? prev : nextStep));
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const jumpToStep = (targetIdx: number) => {
    setStep(targetIdx);
    const el = trackRef.current;
    if (!el || typeof window === "undefined") return;
    const rect = el.getBoundingClientRect();
    const scrollable = rect.height - window.innerHeight;
    if (scrollable > 40) {
      const topDoc = window.scrollY + rect.top;
      const targetY = topDoc + (targetIdx / ORB_SLIDES.length) * scrollable + 12;
      window.scrollTo({ top: targetY, behavior: "smooth" });
    }
  };

  const slide = ORB_SLIDES[step];

  return (
    <section
      ref={trackRef}
      data-nav-surface={navSurface}
      className={styles.track}
    >
      <div className={styles.stickyViewport}>
        <div className={styles.dots} role="tablist" aria-label="Studio narrative steps">
          {ORB_SLIDES.map((_, idx) => (
            <button
              key={idx}
              type="button"
              role="tab"
              aria-selected={step === idx}
              aria-label={`Step ${idx + 1}`}
              onClick={() => jumpToStep(idx)}
              className={`${styles.dot} ${step === idx ? styles.dotActive : ""}`}
            />
          ))}
        </div>

        <div className={styles.stageInner}>
          <span className={styles.stepCounter}>
            0{step + 1} / 0{ORB_SLIDES.length} · STUDIO NARRATIVE
          </span>

          <div className={styles.wordsRow}>
            <span className={styles.wordBeforeA}>{slide.before[0]}</span>
            <span className={styles.wordBeforeB}>{slide.before[1]}</span>

            <button
              type="button"
              onClick={() => jumpToStep((step + 1) % ORB_SLIDES.length)}
              aria-label="Advance studio orb state"
              className={`${styles.orbButton} ${styles[`orbStep${step}`]}`}
            >
              <StudioLiveReel variant="orb" step={step} />
            </button>

            <span className={styles.wordAfterA}>{slide.after[0]}</span>
            <span className={styles.wordAfterB}>{slide.after[1]}</span>
          </div>

          <p className={styles.caption}>{slide.caption}</p>

          {actions && <div className={styles.ctas}>{actions}</div>}
        </div>
      </div>
    </section>
  );
}
