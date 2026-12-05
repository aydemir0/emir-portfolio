"use client";

import { useEffect, useState } from "react";
import styles from "./IntroCurtain.module.css";

export function IntroCurtain() {
  const [phase, setPhase] = useState<"entering" | "lifting" | "done">("entering");

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let seen = false;
    try {
      seen = sessionStorage.getItem("mea-intro-seen") === "1";
    } catch {
      seen = false;
    }

    const skipImmediately = prefersReduced || seen;

    const liftTimer = window.setTimeout(
      () => {
        if (skipImmediately) {
          setPhase("done");
          return;
        }
        setPhase("lifting");
        try {
          sessionStorage.setItem("mea-intro-seen", "1");
        } catch {
          // Ignore storage errors in private mode
        }
      },
      skipImmediately ? 0 : 220
    );

    const doneTimer = skipImmediately
      ? undefined
      : window.setTimeout(() => {
          setPhase("done");
        }, 720);

    return () => {
      window.clearTimeout(liftTimer);
      if (doneTimer !== undefined) {
        window.clearTimeout(doneTimer);
      }
    };
  }, []);

  if (phase === "done") return null;

  return (
    <div
      className={`${styles.overlay} ${phase === "lifting" ? styles.lifting : ""}`}
      aria-hidden="true"
    >
      <div className={styles.cobaltLayer} />
      <div className={styles.inkLayer}>
        <div className={styles.frame}>
          <span className={`${styles.corner} ${styles.tl}`} />
          <span className={`${styles.corner} ${styles.tr}`} />
          <span className={`${styles.corner} ${styles.bl}`} />
          <span className={`${styles.corner} ${styles.br}`} />
          <div className={styles.wordmark}>
            <span className={styles.mono}>00</span>
            <span className={styles.brand}>
              Muhammed <em>Emir</em>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
