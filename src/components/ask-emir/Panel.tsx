"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ASK_EMIR_ENTRIES,
  ASK_EMIR_OPENING,
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  ENTRY_BY_ID,
  type Action,
  type ComposeIntent,
  type Entry,
} from "../../data/ask-emir";
import { profile } from "../../data/profile";
import {
  getFollowUpSuggestions,
  searchEntries,
  type TeaserTarget,
} from "../../lib/ask-emir/engine";
import { useFocusTrap } from "../../lib/useFocusTrap";
import type { AskEmirLang } from "./AskEmirProvider";
import { SignatureEMark } from "./Launcher";
import styles from "./AskEmir.module.css";

const PROGRESS_STORAGE_KEY = "ask-emir-progress";

export type PersistedTurn =
  | { id: string; kind: "entry"; entryId: string; priorityNext?: string[] }
  | { id: string; kind: "no-match" };

interface PersistedProgress {
  turns: PersistedTurn[];
  askedIds: string[];
}

/**
 * In-memory map of visitor-typed search text keyed by turn ID.
 * Never serialized to sessionStorage or localStorage (Privacy Correction 1).
 */
const inMemoryNoMatchQueries = new Map<string, string>();

/** Test-only helper to simulate a cold browser reload that clears JS memory while keeping sessionStorage. */
export function clearInMemoryAskEmirQueriesForTest(): void {
  inMemoryNoMatchQueries.clear();
}

function loadPersistedProgress(): PersistedProgress {
  try {
    const raw = sessionStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return { turns: [], askedIds: [] };
    const parsed = JSON.parse(raw) as Partial<PersistedProgress>;
    const rawTurns = Array.isArray(parsed.turns) ? parsed.turns : [];
    const safeTurns: PersistedTurn[] = [];

    for (const t of rawTurns) {
      if (!t || typeof t !== "object" || typeof t.id !== "string") continue;
      if (t.kind === "entry" && typeof t.entryId === "string" && ENTRY_BY_ID[t.entryId]) {
        safeTurns.push({
          id: t.id,
          kind: "entry",
          entryId: t.entryId,
          priorityNext: Array.isArray(t.priorityNext)
            ? t.priorityNext.filter((x): x is string => typeof x === "string")
            : undefined,
        });
      } else if (t.kind === "no-match") {
        // Strictly store/restore without any rawQuery field
        safeTurns.push({ id: t.id, kind: "no-match" });
      }
    }

    const askedIds = Array.isArray(parsed.askedIds)
      ? parsed.askedIds.filter(
          (id): id is string => typeof id === "string" && Boolean(ENTRY_BY_ID[id])
        )
      : [];

    return { turns: safeTurns, askedIds };
  } catch {
    return { turns: [], askedIds: [] };
  }
}

function savePersistedProgress(progress: PersistedProgress): void {
  try {
    const sanitizedTurns: PersistedTurn[] = progress.turns.map((t) =>
      t.kind === "no-match" ? { id: t.id, kind: "no-match" } : t
    );
    sessionStorage.setItem(
      PROGRESS_STORAGE_KEY,
      JSON.stringify({
        turns: sanitizedTurns,
        askedIds: progress.askedIds,
      })
    );
  } catch {
    // Ignore storage quota / private mode errors
  }
}

function makeTurnId(): string {
  return `t-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    Boolean(
      window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
  );
}

const UI_COPY = {
  title: { en: "Ask Emir", tr: "Emir'e Sor" },
  subtitle: { en: "Answers written by Emir", tr: "Cevapları Emir yazdı" },
  restart: { en: "Restart conversation", tr: "Sohbeti sıfırla" },
  close: { en: "Close Ask Emir", tr: "Emir'e Sor panelini kapat" },
  langSwitch: { en: "Switch language to Turkish", tr: "Dili İngilizceye çevir" },
  allQuestions: { en: "All questions", tr: "Tüm sorular" },
  backToChat: { en: "Back to conversation", tr: "Sohbete dön" },
  askedTag: { en: "Read", tr: "Okundu" },
  writeToEmir: { en: "Write to Emir", tr: "Emir'e yaz" },
  searchPlaceholder: {
    en: "Search questions or topics...",
    tr: "Soru veya konu ara...",
  },
  searchBtn: { en: "Ask", tr: "Sor" },
  noMatchPrompt: {
    en: "I haven't written an answer to that yet. Want to ask me directly?",
    tr: "Buna henüz cevap yazmadım. Doğrudan bana sormak ister misin?",
  },
  noMatchBtn: {
    en: "Ask me directly",
    tr: "Doğrudan bana sor",
  },
  genericUnanswered: {
    en: "Question without an answer yet",
    tr: "Henüz cevabı olmayan soru",
  },
} as const;

export default function Panel({
  lang,
  onChangeLang,
  onClose,
  pendingTarget,
  onConsumePendingTarget,
  onOpenCompose,
}: {
  lang: AskEmirLang;
  onChangeLang: (next: AskEmirLang) => void;
  onClose: () => void;
  pendingTarget: TeaserTarget | null;
  onConsumePendingTarget: () => void;
  onOpenCompose?: (intent: ComposeIntent, extra?: { question?: string; role?: string }) => void;
}) {
  const router = useRouter();
  const panelRef = useRef<HTMLElement | null>(null);
  const bodyEndRef = useRef<HTMLDivElement | null>(null);
  const typingTimerRef = useRef<number | null>(null);

  const [progress, setProgress] = useState<PersistedProgress>(() =>
    loadPersistedProgress()
  );
  const [isTyping, setIsTyping] = useState(false);
  const [showCatalog, setShowCatalog] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth <= 768 : false
  );

  // Trap focus ONLY in the mobile modal sheet (Requirement 15)
  useFocusTrap(isMobile, panelRef);

  // On desktop non-modal open, place initial focus cleanly inside the panel header/search without trapping Tab
  useEffect(() => {
    if (isMobile) return;
    const el = panelRef.current;
    if (!el) return;
    if (!el.contains(document.activeElement)) {
      const firstBtn = el.querySelector<HTMLElement>("button, input");
      firstBtn?.focus();
    }
  }, [isMobile]);

  // Track viewport width + mobile visualViewport keyboard height + mobile body scroll lock
  useEffect(() => {
    if (typeof window === "undefined") return;

    const updateViewport = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
      const panelEl = panelRef.current;
      if (mobile && panelEl && window.visualViewport) {
        const vvh = Math.round(window.visualViewport.height);
        const sheetH = Math.min(Math.round(vvh * 0.88), vvh - 12);
        panelEl.style.setProperty("--ask-mobile-h", `${sheetH}px`);
        panelEl.style.setProperty("--ask-mobile-max-h", `${vvh}px`);
      } else if (panelEl) {
        panelEl.style.removeProperty("--ask-mobile-h");
        panelEl.style.removeProperty("--ask-mobile-max-h");
      }
    };

    updateViewport();
    window.addEventListener("resize", updateViewport);
    window.visualViewport?.addEventListener("resize", updateViewport);

    return () => {
      window.removeEventListener("resize", updateViewport);
      window.visualViewport?.removeEventListener("resize", updateViewport);
    };
  }, []);

  useEffect(() => {
    if (!isMobile || typeof document === "undefined") return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [isMobile]);

  // Escape closes panel and returns focus to launcher
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  useEffect(() => {
    savePersistedProgress(progress);
  }, [progress]);

  useEffect(() => {
    return () => {
      if (typingTimerRef.current !== null) {
        window.clearTimeout(typingTimerRef.current);
      }
    };
  }, []);

  const askEntry = useCallback(
    (entryId: string, priorityNext?: string[]) => {
      const entry = ENTRY_BY_ID[entryId];
      if (!entry) return;

      setShowCatalog(false);
      setSearchQuery("");

      if (typingTimerRef.current !== null) {
        window.clearTimeout(typingTimerRef.current);
        typingTimerRef.current = null;
      }

      const commitTurn = () => {
        setIsTyping(false);
        setProgress((prev) => {
          const nextAsked = prev.askedIds.includes(entryId)
            ? prev.askedIds
            : [...prev.askedIds, entryId];
          return {
            turns: [
              ...prev.turns,
              {
                id: makeTurnId(),
                kind: "entry",
                entryId,
                priorityNext,
              },
            ],
            askedIds: nextAsked,
          };
        });
      };

      const delay = prefersReducedMotion() ? 0 : 220;
      if (delay === 0) {
        commitTurn();
      } else {
        setIsTyping(true);
        typingTimerRef.current = window.setTimeout(commitTurn, delay);
      }
    },
    []
  );

  // Consume curiosity teaser target when opened from teaser bubble
  useEffect(() => {
    if (!pendingTarget) return;
    onConsumePendingTarget();
    if (pendingTarget !== "greeting") {
      // Defer out of effect body via timeout(0) to avoid synchronous setState-in-effect lint
      const t = window.setTimeout(() => {
        askEntry(pendingTarget);
      }, 0);
      return () => window.clearTimeout(t);
    }
  }, [pendingTarget, onConsumePendingTarget, askEntry]);

  // Auto-scroll chat body when turns or typing indicator update
  useEffect(() => {
    if (showCatalog) return;
    const endEl = bodyEndRef.current;
    if (endEl && typeof endEl.scrollIntoView === "function") {
      endEl.scrollIntoView({
        behavior: prefersReducedMotion() ? "auto" : "smooth",
        block: "end",
      });
    }
  }, [progress.turns.length, isTyping, showCatalog]);

  const triggerComposeFallback = useCallback(
    (intent: ComposeIntent, extra?: { question?: string; role?: string }) => {
      if (onOpenCompose) {
        onOpenCompose(intent, extra);
        return;
      }
      // Phase 2 fallback bridge before Phase 4 in-panel Composer is mounted
      const contactEl =
        typeof document !== "undefined" ? document.getElementById("contact") : null;
      if (contactEl) {
        if (isMobile) onClose();
        contactEl.scrollIntoView({
          behavior: prefersReducedMotion() ? "auto" : "smooth",
        });
        return;
      }
      const subject = encodeURIComponent("Message from portfolio");
      const body = extra?.question
        ? encodeURIComponent(extra.question)
        : "";
      window.location.href = `mailto:${profile.socials.email}?subject=${subject}${
        body ? `&body=${body}` : ""
      }`;
    },
    [onOpenCompose, isMobile, onClose]
  );

  const handleScrollAction = useCallback(
    (hashTarget: string) => {
      const id = hashTarget.replace(/^#/, "");
      const targetEl =
        typeof document !== "undefined" ? document.getElementById(id) : null;
      if (targetEl) {
        if (isMobile) onClose();
        targetEl.scrollIntoView({
          behavior: prefersReducedMotion() ? "auto" : "smooth",
        });
      } else {
        if (isMobile) onClose();
        router.push(`/${hashTarget}`);
      }
    },
    [isMobile, onClose, router]
  );

  const handleRestart = () => {
    if (typingTimerRef.current !== null) {
      window.clearTimeout(typingTimerRef.current);
      typingTimerRef.current = null;
    }
    setIsTyping(false);
    setShowCatalog(false);
    setSearchQuery("");
    inMemoryNoMatchQueries.clear();
    setProgress({ turns: [], askedIds: [] });
  };

  const searchMatches = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return searchEntries(searchQuery, ASK_EMIR_ENTRIES).slice(0, 5);
  }, [searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) return;

    const matches = searchEntries(trimmed, ASK_EMIR_ENTRIES);
    if (matches.length > 0) {
      askEntry(matches[0].id);
      return;
    }

    // No match: keep visitor's text in JS memory ONLY, never in sessionStorage
    const turnId = makeTurnId();
    inMemoryNoMatchQueries.set(turnId, trimmed);
    setShowCatalog(false);
    setSearchQuery("");
    setProgress((prev) => ({
      ...prev,
      turns: [...prev.turns, { id: turnId, kind: "no-match" }],
    }));
  };

  // Compute up to 3 follow-up chips after the latest entry turn
  const followUpEntries = useMemo<Entry[]>(() => {
    const entryTurns = progress.turns.filter(
      (t): t is Extract<PersistedTurn, { kind: "entry" }> => t.kind === "entry"
    );
    if (entryTurns.length === 0) return [];

    const latest = entryTurns[entryTurns.length - 1];
    const askedSet = new Set(progress.askedIds);

    if (latest.priorityNext && latest.priorityNext.length > 0) {
      const prioritized: Entry[] = [];
      const used = new Set(askedSet);
      used.add(latest.entryId);

      for (const pid of latest.priorityNext) {
        const entry = ENTRY_BY_ID[pid];
        if (entry && entry.status === "published" && !used.has(entry.id)) {
          prioritized.push(entry);
          used.add(entry.id);
        }
      }
      if (prioritized.length < 3) {
        const extras = getFollowUpSuggestions(
          latest.entryId,
          used,
          ASK_EMIR_ENTRIES
        );
        for (const ex of extras) {
          if (prioritized.length >= 3) break;
          prioritized.push(ex);
        }
      }
      return prioritized.slice(0, 3);
    }

    return getFollowUpSuggestions(latest.entryId, askedSet, ASK_EMIR_ENTRIES);
  }, [progress.turns, progress.askedIds]);

  const askedSet = useMemo(() => new Set(progress.askedIds), [progress.askedIds]);

  const renderAction = (act: Action, idx: number) => {
    if (act.type === "compose") {
      return (
        <button
          key={`act-compose-${idx}`}
          type="button"
          className={styles.actionPill}
          onClick={() => triggerComposeFallback(act.intent)}
        >
          <span>{act.label[lang]}</span>
          <span aria-hidden="true">→</span>
        </button>
      );
    }

    if (act.type === "scroll") {
      return (
        <button
          key={`act-scroll-${idx}`}
          type="button"
          className={styles.actionPill}
          onClick={() => handleScrollAction(act.target)}
        >
          <span>{act.label[lang]}</span>
          <span aria-hidden="true">↓</span>
        </button>
      );
    }

    if (act.type === "download") {
      return (
        <a
          key={`act-dl-${idx}`}
          href={act.target}
          download
          target="_blank"
          rel="noopener noreferrer"
          className={styles.actionPill}
        >
          <span>{act.label[lang]}</span>
          <span aria-hidden="true">↓</span>
        </a>
      );
    }

    // act.type === "link"
    const isExternalOrPdf =
      act.target.startsWith("http://") ||
      act.target.startsWith("https://") ||
      act.target.endsWith(".pdf");

    if (isExternalOrPdf) {
      return (
        <a
          key={`act-ext-${idx}`}
          href={act.target}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.actionPill}
        >
          <span>{act.label[lang]}</span>
          <span aria-hidden="true">↗</span>
        </a>
      );
    }

    return (
      <Link key={`act-int-${idx}`} href={act.target} className={styles.actionPill}>
        <span>{act.label[lang]}</span>
        <span aria-hidden="true">→</span>
      </Link>
    );
  };

  return (
    <>
      {isMobile && (
        <div
          aria-hidden="true"
          className={styles.mobileBackdrop}
          onClick={onClose}
        />
      )}

      <section
        ref={panelRef}
        lang={lang}
        role={isMobile ? "dialog" : "region"}
        aria-modal={isMobile ? "true" : undefined}
        aria-label={UI_COPY.title[lang]}
        data-testid="ask-emir-panel"
        className={styles.panel}
      >
        {/* Header */}
        <header className={styles.panelHeader}>
          <div className={styles.brandGroup}>
            <span className={styles.brandMarkBox} aria-hidden="true">
              <SignatureEMark className={styles.brandMarkSvg} />
            </span>
            <div className={styles.brandTitles}>
              <h2 className={styles.brandTitle}>{UI_COPY.title[lang]}</h2>
              <p className={styles.brandSubtitle}>{UI_COPY.subtitle[lang]}</p>
            </div>
          </div>

          <div className={styles.headerControls}>
            <button
              type="button"
              onClick={() => onChangeLang(lang === "en" ? "tr" : "en")}
              aria-label={UI_COPY.langSwitch[lang]}
              data-testid="ask-emir-lang-switch"
              className={styles.langSwitchBtn}
            >
              <span className={lang === "en" ? styles.langActive : styles.langInactive}>
                EN
              </span>
              <span aria-hidden="true" className={styles.langInactive}>
                |
              </span>
              <span className={lang === "tr" ? styles.langActive : styles.langInactive}>
                TR
              </span>
            </button>

            <button
              type="button"
              onClick={handleRestart}
              aria-label={UI_COPY.restart[lang]}
              title={UI_COPY.restart[lang]}
              className={styles.iconHeaderBtn}
            >
              ↺
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label={UI_COPY.close[lang]}
              title={UI_COPY.close[lang]}
              data-testid="ask-emir-close"
              className={styles.iconHeaderBtn}
            >
              ×
            </button>
          </div>
        </header>

        {/* Body */}
        <div className={styles.panelBody}>
          {showCatalog ? (
            <div className={styles.catalogSection} data-testid="ask-emir-catalog">
              {CATEGORY_ORDER.map((cat) => {
                const items = ASK_EMIR_ENTRIES.filter(
                  (e) => e.status === "published" && e.category === cat
                );
                return (
                  <div key={cat}>
                    <h3 className={styles.catalogCategoryTitle}>
                      {CATEGORY_LABELS[cat][lang]}
                    </h3>
                    <div className={styles.followUpGroup}>
                      {items.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => askEntry(item.id)}
                          className={styles.followUpChip}
                        >
                          <span>{item.question[lang]}</span>
                          {askedSet.has(item.id) ? (
                            <span className={styles.catalogAskedBadge}>
                              {UI_COPY.askedTag[lang]}
                            </span>
                          ) : (
                            <span aria-hidden="true" className={styles.chipArrow}>
                              →
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <>
              {/* Opening greeting */}
              <div className={styles.bubbleLeft}>
                {ASK_EMIR_OPENING.greeting[lang]}
              </div>

              {progress.turns.length === 0 && !isTyping && (
                <>
                  <div className={styles.openingChoices}>
                    <button
                      type="button"
                      className={styles.choiceCardBtn}
                      onClick={() => askEntry("why-talk", ["looking-for", "availability"])}
                    >
                      {ASK_EMIR_OPENING.choices.hiring[lang]}
                    </button>
                    <button
                      type="button"
                      className={styles.choiceCardBtn}
                      onClick={() =>
                        askEntry("benchmark", ["guard-limit", "hard-problem"])
                      }
                    >
                      {ASK_EMIR_OPENING.choices.engineer[lang]}
                    </button>
                    <button
                      type="button"
                      className={styles.choiceCardBtn}
                      onClick={() => askEntry("nef-ajans", ["strengths", "contact"])}
                    >
                      {ASK_EMIR_OPENING.choices.project[lang]}
                    </button>
                    <button
                      type="button"
                      className={styles.choiceCardBtn}
                      onClick={() =>
                        askEntry("hard-problem", ["campus-social", "sba"])
                      }
                    >
                      {ASK_EMIR_OPENING.choices.curious[lang]}
                    </button>
                  </div>

                  <button
                    type="button"
                    className={styles.summaryMiniBtn}
                    onClick={() => askEntry("summary")}
                  >
                    {ASK_EMIR_OPENING.choices.summary[lang]}
                  </button>
                </>
              )}

              {/* Conversation turns */}
              {progress.turns.map((turn, turnIdx) => {
                const isLatest = turnIdx === progress.turns.length - 1;
                if (turn.kind === "no-match") {
                  const memQuery = inMemoryNoMatchQueries.get(turn.id);
                  return (
                    <div key={turn.id} className={styles.followUpGroup}>
                      <div className={styles.bubbleRight}>
                        {memQuery ?? UI_COPY.genericUnanswered[lang]}
                      </div>
                      <div
                        className={styles.bubbleLeft}
                        aria-live={isLatest ? "polite" : undefined}
                      >
                        <div>{UI_COPY.noMatchPrompt[lang]}</div>
                        <div className={styles.bubbleActions}>
                          <button
                            type="button"
                            className={styles.actionPill}
                            onClick={() =>
                              triggerComposeFallback("question", {
                                question: memQuery,
                              })
                            }
                          >
                            <span>{UI_COPY.noMatchBtn[lang]}</span>
                            <span aria-hidden="true">→</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                }

                const entry = ENTRY_BY_ID[turn.entryId];
                if (!entry) return null;

                return (
                  <div key={turn.id} className={styles.followUpGroup}>
                    <div className={styles.bubbleRight}>
                      {entry.question[lang]}
                    </div>
                    <div
                      className={styles.bubbleLeft}
                      aria-live={isLatest ? "polite" : undefined}
                    >
                      <div>{entry.answer[lang]}</div>
                      {entry.actions && entry.actions.length > 0 && (
                        <div className={styles.bubbleActions}>
                          {entry.actions.map((act, idx) => renderAction(act, idx))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {isTyping && (
                <div
                  className={styles.typingDots}
                  aria-hidden="true"
                  data-testid="ask-emir-typing"
                >
                  <span />
                  <span />
                  <span />
                </div>
              )}

              {!isTyping && progress.turns.length > 0 && followUpEntries.length > 0 && (
                <div
                  className={styles.followUpGroup}
                  data-testid="ask-emir-followups"
                >
                  {followUpEntries.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => askEntry(item.id)}
                      className={styles.followUpChip}
                    >
                      <span>{(item.hook ?? item.question)[lang]}</span>
                      <span aria-hidden="true" className={styles.chipArrow}>
                        →
                      </span>
                    </button>
                  ))}
                </div>
              )}

              <div ref={bodyEndRef} />
            </>
          )}
        </div>

        {/* Footer */}
        <footer className={styles.panelFooter}>
          {searchQuery.trim().length > 0 && (
            <div className={styles.searchResultsBox} data-testid="ask-emir-search-results">
              {searchMatches.length > 0 ? (
                searchMatches.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => askEntry(item.id)}
                    className={styles.followUpChip}
                  >
                    <span>{item.question[lang]}</span>
                    <span aria-hidden="true" className={styles.chipArrow}>
                      →
                    </span>
                  </button>
                ))
              ) : (
                <div className={styles.noMatchBox}>
                  <span>{UI_COPY.noMatchPrompt[lang]}</span>
                  <button
                    type="button"
                    className={styles.actionPill}
                    onClick={() => {
                      const q = searchQuery.trim();
                      setSearchQuery("");
                      triggerComposeFallback("question", { question: q });
                    }}
                  >
                    <span>{UI_COPY.noMatchBtn[lang]}</span>
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
              )}
            </div>
          )}

          <form onSubmit={handleSearchSubmit} className={styles.searchForm}>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={UI_COPY.searchPlaceholder[lang]}
              aria-label={UI_COPY.searchPlaceholder[lang]}
              data-testid="ask-emir-search-input"
              className={styles.searchInput}
            />
            <button type="submit" className={styles.searchSubmitBtn}>
              {UI_COPY.searchBtn[lang]}
            </button>
          </form>

          <div className={styles.footerMetaRow}>
            <button
              type="button"
              onClick={() => setShowCatalog((prev) => !prev)}
              className={styles.quietFooterBtn}
            >
              {showCatalog
                ? UI_COPY.backToChat[lang]
                : UI_COPY.allQuestions[lang]}
            </button>

            <button
              type="button"
              onClick={() => triggerComposeFallback("hello")}
              className={`${styles.quietFooterBtn} ${styles.writeFooterBtn}`}
              data-testid="ask-emir-write-btn"
            >
              <span>{UI_COPY.writeToEmir[lang]}</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </footer>
      </section>
    </>
  );
}
