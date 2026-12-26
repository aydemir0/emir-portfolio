"use client";

import { useEffect, useState, type RefObject } from "react";
import {
  resolveTeaserForSection,
  type TeaserSpec,
  type TeaserTarget,
} from "../../lib/ask-emir/engine";
import styles from "./AskEmir.module.css";

const TEASER_STORAGE_KEY = "ask-emir-teaser";

export function SignatureEMark({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path
        transform="translate(-1.1 -10.2) scale(1.52)"
        d="M31 11.5C23.5 9.2 14.5 12.2 12.8 18.2C11.4 22.8 16.5 24.4 23.2 23.2C16.2 24.8 10.2 28.8 11.4 33.8C12.6 38.6 21.8 38.8 29.8 34.2"
        stroke="#ffffff"
        strokeWidth="4.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14 55.5C26 53 38 51.8 50 51.5"
        stroke="#FFD95A"
        strokeWidth="4.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function readTeaserSeen(): boolean {
  try {
    return sessionStorage.getItem(TEASER_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function markTeaserSeen(): void {
  try {
    sessionStorage.setItem(TEASER_STORAGE_KEY, "1");
  } catch {
    // Ignore storage failures in private browsing
  }
}

function detectSectionInView(): string | null {
  if (typeof document === "undefined" || typeof window === "undefined") {
    return null;
  }
  const midY = window.innerHeight * 0.45;
  for (const id of ["experience", "skills-map", "work", "hero"]) {
    const el = document.getElementById(id);
    if (!el) continue;
    const rect = el.getBoundingClientRect();
    if (rect.top <= midY && rect.bottom >= midY) {
      return id;
    }
  }
  return null;
}

export function Launcher({
  lang,
  isOpen,
  overlayBlocked,
  hideRoundOnMobile,
  compactOnMobile,
  buttonRef,
  onOpen,
  onPrefetch,
}: {
  lang: "en" | "tr";
  isOpen: boolean;
  overlayBlocked: boolean;
  hideRoundOnMobile: boolean;
  compactOnMobile: boolean;
  buttonRef: RefObject<HTMLButtonElement | null>;
  onOpen: (target?: TeaserTarget) => void;
  onPrefetch?: () => void;
}) {
  const [teaser, setTeaser] = useState<TeaserSpec | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (isOpen || readTeaserSeen()) return;

    let eightSecPassed = false;
    let userInteracted = false;
    let shown = false;
    let hideTimer: number | null = null;

    const maybeShow = () => {
      if (shown || !eightSecPassed || !userInteracted) return;
      if (readTeaserSeen()) return;
      shown = true;
      markTeaserSeen();
      const spec = resolveTeaserForSection(detectSectionInView());
      setTeaser(spec);
      hideTimer = window.setTimeout(() => {
        setTeaser(null);
      }, 8000);
    };

    const delayTimer = window.setTimeout(() => {
      eightSecPassed = true;
      maybeShow();
    }, 8000);

    const onInteract = () => {
      if (userInteracted) return;
      userInteracted = true;
      maybeShow();
    };

    window.addEventListener("scroll", onInteract, { passive: true });
    window.addEventListener("click", onInteract, { passive: true });

    return () => {
      window.clearTimeout(delayTimer);
      if (hideTimer !== null) {
        window.clearTimeout(hideTimer);
      }
      window.removeEventListener("scroll", onInteract);
      window.removeEventListener("click", onInteract);
    };
  }, [isOpen]);

  if (isOpen || overlayBlocked) {
    return null;
  }

  const label = lang === "tr" ? "Emir'e Sor" : "Ask Emir";
  const hint = lang === "tr" ? "Merak ettiğini sor" : "Quick answers about me";
  const dismissLabel =
    lang === "tr" ? "Öneriyi kapat" : "Dismiss suggestion";

  return (
    <div
      className={`${styles.floatingAnchor} ${
        hideRoundOnMobile ? styles.floatingAnchorAboveStrip : ""
      }`}
    >
      {teaser && (
        <div
          className={styles.teaserWrap}
          data-testid="ask-emir-teaser"
          lang={lang}
        >
          <button
            type="button"
            className={styles.teaserMainBtn}
            onMouseEnter={onPrefetch}
            onFocus={onPrefetch}
            onClick={() => {
              const target = teaser.target;
              markTeaserSeen();
              setTeaser(null);
              onOpen(target);
            }}
          >
            <span aria-hidden="true" className={styles.teaserDot} />
            <span>{teaser.text[lang]}</span>
          </button>
          <button
            type="button"
            className={styles.teaserDismissBtn}
            aria-label={dismissLabel}
            onClick={() => {
              markTeaserSeen();
              setTeaser(null);
            }}
          >
            ×
          </button>
        </div>
      )}

      <button
        ref={buttonRef}
        type="button"
        lang={lang}
        aria-label={`${label}: ${hint}`}
        data-testid="ask-emir-launcher"
        onMouseEnter={onPrefetch}
        onFocus={onPrefetch}
        onClick={() => {
          setTeaser(null);
          markTeaserSeen();
          onOpen();
        }}
        className={`${styles.launcherBtn} ${
          hideRoundOnMobile ? styles.launcherHiddenMobile : ""
        } ${compactOnMobile ? styles.launcherCompactMobile : ""}`}
      >
        <SignatureEMark className={styles.launcherIcon} />
        <span className={styles.launcherText}>
          <span className={styles.launcherLabel}>{label}</span>
          <span className={styles.launcherHint}>{hint}</span>
        </span>
      </button>
    </div>
  );
}
