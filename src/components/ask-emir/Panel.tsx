"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ASK_EMIR_ENTRIES,
  ASK_EMIR_GREETING,
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  ENTRY_BY_ID,
  OPENING_PATHS,
  PATH_BY_ID,
  ROLE_BY_ID,
  ROLE_PROFILES,
  type Action,
  type Entry,
  type OpeningPathId,
  type RoleId,
} from "../../data/ask-emir";
import {
  INITIAL_INVITE_STATE,
  dismissInvite,
  evaluateInvite,
  getFollowUpSuggestions,
  searchEntries,
  type InviteTrackerState,
  type TeaserTarget,
} from "../../lib/ask-emir/engine";
import { useFocusTrap } from "../../lib/useFocusTrap";
import type { AskEmirLang } from "./AskEmirProvider";
import { Composer, type ComposeRequest } from "./Composer";
import { SignatureEMark } from "./Launcher";
import { RoleMatch } from "./RoleMatch";
import styles from "./AskEmir.module.css";

const PROGRESS_STORAGE_KEY = "ask-emir-progress";

type InviteKind = "turn-around" | "direct-contact";

export type PersistedTurn =
  | { id: string; kind: "entry"; entryId: string; invite?: InviteKind }
  | { id: string; kind: "path"; pathId: OpeningPathId }
  | { id: string; kind: "role"; roleId: RoleId }
  | { id: string; kind: "no-match" };

interface PersistedProgress {
  turns: PersistedTurn[];
  askedIds: string[];
  invites: InviteTrackerState;
}

const EMPTY_PROGRESS: PersistedProgress = {
  turns: [],
  askedIds: [],
  invites: INITIAL_INVITE_STATE,
};

/**
 * In-memory map of visitor-typed search text keyed by turn ID.
 * Never serialized to sessionStorage or localStorage (Privacy Correction 1).
 */
const inMemoryNoMatchQueries = new Map<string, string>();

/** Test-only helper to simulate a cold browser reload that clears JS memory while keeping sessionStorage. */
export function clearInMemoryAskEmirQueriesForTest(): void {
  inMemoryNoMatchQueries.clear();
}

function readInvites(value: unknown): InviteTrackerState {
  if (!value || typeof value !== "object") return INITIAL_INVITE_STATE;
  const v = value as Partial<InviteTrackerState>;
  return {
    answeredCount: typeof v.answeredCount === "number" ? v.answeredCount : 0,
    unpromptedShown: typeof v.unpromptedShown === "number" ? v.unpromptedShown : 0,
    lastTurnHadInvite: v.lastTurnHadInvite === true,
    dismissedAtAnsweredCount:
      typeof v.dismissedAtAnsweredCount === "number"
        ? v.dismissedAtAnsweredCount
        : null,
  };
}

function loadPersistedProgress(): PersistedProgress {
  try {
    const raw = sessionStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return EMPTY_PROGRESS;
    const parsed = JSON.parse(raw) as {
      turns?: unknown;
      askedIds?: unknown;
      invites?: unknown;
    };
    const turns: PersistedTurn[] = [];

    for (const item of Array.isArray(parsed.turns) ? parsed.turns : []) {
      if (!item || typeof item !== "object") continue;
      const v = item as Record<string, unknown>;
      if (typeof v.id !== "string") continue;
      if (v.kind === "entry" && typeof v.entryId === "string" && ENTRY_BY_ID[v.entryId]) {
        const invite =
          v.invite === "turn-around" || v.invite === "direct-contact"
            ? v.invite
            : undefined;
        turns.push({ id: v.id, kind: "entry", entryId: v.entryId, invite });
      } else if (v.kind === "path" && typeof v.pathId === "string" && PATH_BY_ID[v.pathId]) {
        turns.push({ id: v.id, kind: "path", pathId: PATH_BY_ID[v.pathId].id });
      } else if (v.kind === "role" && typeof v.roleId === "string" && ROLE_BY_ID[v.roleId]) {
        turns.push({ id: v.id, kind: "role", roleId: ROLE_BY_ID[v.roleId].id });
      } else if (v.kind === "no-match") {
        // Restored without the visitor's text, which is never stored.
        turns.push({ id: v.id, kind: "no-match" });
      }
    }

    const askedIds = (Array.isArray(parsed.askedIds) ? parsed.askedIds : []).filter(
      (id): id is string => typeof id === "string" && Boolean(ENTRY_BY_ID[id])
    );

    return { turns, askedIds, invites: readInvites(parsed.invites) };
  } catch {
    return EMPTY_PROGRESS;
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
        invites: progress.invites,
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
  subtitle: { en: "Quick answers about me", tr: "Hakkımda hızlı cevaplar" },
  restart: { en: "Restart conversation", tr: "Sohbeti sıfırla" },
  close: { en: "Close Ask Emir", tr: "Emir'e Sor panelini kapat" },
  langSwitch: { en: "Switch language to Turkish", tr: "Dili İngilizceye çevir" },
  allQuestions: { en: "All questions", tr: "Tüm sorular" },
  backToChat: { en: "Back to conversation", tr: "Sohbete dön" },
  askedTag: { en: "Read", tr: "Okundu" },
  writeToEmir: { en: "Write to Emir", tr: "Emir'e yaz" },
  searchPlaceholder: {
    en: "Type your question...",
    tr: "Sorunu yaz...",
  },
  searchBtn: { en: "Ask", tr: "Sor" },
  noMatchPrompt: {
    en: "I don't have a ready answer for that. Would you like to ask me directly?",
    tr: "Bunun için hazır bir cevabım yok. Doğrudan bana sormak ister misin?",
  },
  noMatchBtn: {
    en: "Send me this question",
    tr: "Bu soruyu bana gönder",
  },
  genericUnanswered: {
    en: "A question I haven't answered yet",
    tr: "Henüz cevaplamadığım bir soru",
  },
  summary: { en: "Sum yourself up in a minute", tr: "Kendini bir dakikada özetle" },
  turnAround: {
    en: "Enough about me. What are you working on?",
    tr: "Hep ben anlattım. Peki sen ne üzerinde çalışıyorsun?",
  },
  turnAroundBtn: { en: "Tell Emir", tr: "Emir'e anlat" },
  directContact: {
    en: "If you have something in mind, I'd be happy to hear it.",
    tr: "Aklında bir şey varsa duymak isterim.",
  },
  notNow: { en: "Not now", tr: "Şimdi değil" },
} as const;

export default function Panel({
  lang,
  onChangeLang,
  onClose,
  pendingTarget,
  onConsumePendingTarget,
}: {
  lang: AskEmirLang;
  onChangeLang: (next: AskEmirLang) => void;
  onClose: () => void;
  pendingTarget: TeaserTarget | null;
  onConsumePendingTarget: () => void;
}) {
  const router = useRouter();
  const panelRef = useRef<HTMLElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const latestTurnRef = useRef<HTMLDivElement | null>(null);
  const typingTimerRef = useRef<number | null>(null);

  const [progress, setProgress] = useState<PersistedProgress>(() =>
    loadPersistedProgress()
  );
  const [isTyping, setIsTyping] = useState(false);
  const [showCatalog, setShowCatalog] = useState(false);
  const [compose, setCompose] = useState<ComposeRequest | null>(null);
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

  /** Shows the visitor's line at once, then the answer after a short pause. */
  const addTurn = useCallback(
    (update: (prev: PersistedProgress) => PersistedProgress) => {
      setShowCatalog(false);
      setCompose(null);
      setSearchQuery("");
      if (typingTimerRef.current !== null) {
        window.clearTimeout(typingTimerRef.current);
        typingTimerRef.current = null;
      }
      setProgress(update);
      if (prefersReducedMotion()) {
        setIsTyping(false);
        return;
      }
      setIsTyping(true);
      typingTimerRef.current = window.setTimeout(() => setIsTyping(false), 320);
    },
    []
  );

  const askEntry = useCallback(
    (entryId: string) => {
      if (!ENTRY_BY_ID[entryId]) return;
      const id = makeTurnId();
      addTurn((prev) => {
        const decision = evaluateInvite(prev.invites, { type: "entry", entryId });
        // An answer that already has its own "write to me" button needs no second one.
        const hasOwnInvite = ENTRY_BY_ID[entryId].actions?.some(
          (a) => a.type === "compose"
        );
        const invite =
          decision.kind === "none" || hasOwnInvite ? undefined : decision.kind;
        return {
          turns: [
            ...prev.turns,
            {
              id,
              kind: "entry",
              entryId,
              invite,
            },
          ],
          askedIds: prev.askedIds.includes(entryId)
            ? prev.askedIds
            : [...prev.askedIds, entryId],
          invites: hasOwnInvite
            ? {
                ...prev.invites,
                answeredCount: prev.invites.answeredCount + 1,
                lastTurnHadInvite: true,
              }
            : decision.nextState,
        };
      });
    },
    [addTurn]
  );

  const choosePath = (pathId: OpeningPathId) => {
    const id = makeTurnId();
    addTurn((prev) => ({
      ...prev,
      turns: [...prev.turns, { id, kind: "path", pathId }],
    }));
  };

  const chooseRole = (roleId: RoleId) => {
    const id = makeTurnId();
    addTurn((prev) => ({
      ...prev,
      turns: [...prev.turns, { id, kind: "role", roleId }],
      invites: evaluateInvite(prev.invites, { type: "role-match" }).nextState,
    }));
  };

  const declineInvite = (turnId: string) => {
    setProgress((prev) => ({
      ...prev,
      turns: prev.turns.map((turn) =>
        turn.id === turnId && turn.kind === "entry"
          ? { ...turn, invite: undefined }
          : turn
      ),
      invites: dismissInvite(prev.invites),
    }));
  };

  const openComposer = useCallback((request: ComposeRequest) => {
    setShowCatalog(false);
    setSearchQuery("");
    setCompose(request);
  }, []);

  // Open the question that the teaser bubble promised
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

  // Bring the newest question to the top of the chat, so long answers start in view.
  // Only the chat scrolls: scrollIntoView would also move the page behind it.
  useEffect(() => {
    if (showCatalog || compose) return;
    const body = bodyRef.current;
    const latest = latestTurnRef.current;
    if (!body || !latest || typeof body.scrollTo !== "function") return;
    body.scrollTo({
      top: latest.offsetTop - 12,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  }, [progress.turns.length, isTyping, showCatalog, compose]);

  // The tapped button disappears with the old suggestions; keep keyboard focus in the chat.
  useEffect(() => {
    if (compose || showCatalog || progress.turns.length === 0) return;
    if (document.activeElement === document.body || document.activeElement === null) {
      latestTurnRef.current?.focus({ preventScroll: true });
    }
  }, [progress.turns.length, isTyping, compose, showCatalog]);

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
    setCompose(null);
    setProgress(EMPTY_PROGRESS);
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
      invites: evaluateInvite(prev.invites, { type: "no-match" }).nextState,
    }));
  };

  const followUpEntries = useMemo<Entry[]>(() => {
    const latest = progress.turns[progress.turns.length - 1];
    if (!latest) return [];
    const asked = new Set(progress.askedIds);
    const pick = (ids: readonly string[]) =>
      ids.filter((id) => !asked.has(id)).map((id) => ENTRY_BY_ID[id]);

    if (latest.kind === "path") return pick(PATH_BY_ID[latest.pathId].suggestions);
    if (latest.kind === "role") return pick(["experience", "availability", "cv"]);
    if (latest.kind === "no-match") return pick(["summary", "best-project"]);
    return getFollowUpSuggestions(latest.entryId, asked, ASK_EMIR_ENTRIES);
  }, [progress.turns, progress.askedIds]);

  const askedSet = useMemo(() => new Set(progress.askedIds), [progress.askedIds]);

  /** The sheet covers the page on phones, so it steps aside after navigation. */
  const closeOnMobile = () => {
    if (isMobile) onClose();
  };

  const renderAction = (act: Action, idx: number) => {
    if (act.type === "compose") {
      return (
        <button
          key={`act-compose-${idx}`}
          type="button"
          className={styles.actionPill}
          onClick={() => openComposer({ intent: act.intent })}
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
      <Link
        key={`act-int-${idx}`}
        href={act.target}
        className={styles.actionPill}
        onClick={closeOnMobile}
      >
        <span>{act.label[lang]}</span>
        <span aria-hidden="true">→</span>
      </Link>
    );
  };

  const latestTurn = progress.turns[progress.turns.length - 1];
  const latestPath = latestTurn?.kind === "path" ? PATH_BY_ID[latestTurn.pathId] : null;

  const visitorLine = (turn: PersistedTurn): string => {
    if (turn.kind === "path") return PATH_BY_ID[turn.pathId].label[lang];
    if (turn.kind === "role") return ROLE_BY_ID[turn.roleId].label[lang];
    if (turn.kind === "entry") return ENTRY_BY_ID[turn.entryId].question[lang];
    return inMemoryNoMatchQueries.get(turn.id) ?? UI_COPY.genericUnanswered[lang];
  };

  const renderReply = (turn: PersistedTurn) => {
    if (turn.kind === "path") {
      const path = PATH_BY_ID[turn.pathId];
      const offer = path.compose;
      return (
        <>
          <div>{path.reply[lang]}</div>
          {offer && (
            <div className={styles.bubbleActions}>
              <button
                type="button"
                className={`${styles.actionPill} ${styles.actionPillPrimary}`}
                onClick={() => openComposer({ intent: offer.intent })}
              >
                <span>{offer.label[lang]}</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          )}
        </>
      );
    }

    if (turn.kind === "role") {
      const role = ROLE_BY_ID[turn.roleId];
      return (
        <RoleMatch
          lang={lang}
          role={role}
          onAsk={askEntry}
          onNavigate={closeOnMobile}
          onWrite={() => openComposer({ intent: "role", roleId: role.id })}
        />
      );
    }

    if (turn.kind === "no-match") {
      return (
        <>
          <div>{UI_COPY.noMatchPrompt[lang]}</div>
          <div className={styles.bubbleActions}>
            <button
              type="button"
              className={`${styles.actionPill} ${styles.actionPillPrimary}`}
              onClick={() =>
                openComposer({
                  intent: "question",
                  question: inMemoryNoMatchQueries.get(turn.id),
                })
              }
            >
              <span>{UI_COPY.noMatchBtn[lang]}</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </>
      );
    }

    const entry = ENTRY_BY_ID[turn.entryId];
    return (
      <>
        <div>{entry.answer[lang]}</div>
        {entry.actions && entry.actions.length > 0 && (
          <div className={styles.bubbleActions}>
            {entry.actions.map((act, idx) => renderAction(act, idx))}
          </div>
        )}
      </>
    );
  };

  const renderInvite = (turn: PersistedTurn) => {
    if (turn.kind !== "entry" || !turn.invite) return null;
    const isTurnAround = turn.invite === "turn-around";
    return (
      <div className={styles.inviteCard} data-testid="ask-emir-invite">
        <p>{(isTurnAround ? UI_COPY.turnAround : UI_COPY.directContact)[lang]}</p>
        <div className={styles.bubbleActions}>
          <button
            type="button"
            className={`${styles.actionPill} ${styles.actionPillPrimary}`}
            onClick={() => openComposer({ intent: "hello" })}
          >
            {(isTurnAround ? UI_COPY.turnAroundBtn : UI_COPY.writeToEmir)[lang]}
          </button>
          <button
            type="button"
            className={styles.quietFooterBtn}
            onClick={() => declineInvite(turn.id)}
          >
            {UI_COPY.notNow[lang]}
          </button>
        </div>
      </div>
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
        <div ref={bodyRef} className={styles.panelBody}>
          {compose ? (
            <Composer
              key={`${compose.intent}-${compose.roleId ?? ""}-${compose.question ?? ""}`}
              lang={lang}
              request={compose}
              onExit={() => setCompose(null)}
            />
          ) : showCatalog ? (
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
              <div className={styles.bubbleLeft}>{ASK_EMIR_GREETING[lang]}</div>

              {progress.turns.length === 0 && (
                <>
                  <div className={styles.openingChoices}>
                    {OPENING_PATHS.map((path) => (
                      <button
                        key={path.id}
                        type="button"
                        className={styles.choiceCardBtn}
                        onClick={() => choosePath(path.id)}
                      >
                        {path.label[lang]}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    className={styles.summaryMiniBtn}
                    onClick={() => askEntry("summary")}
                  >
                    {UI_COPY.summary[lang]}
                  </button>
                </>
              )}

              {progress.turns.map((turn, turnIdx) => {
                const isLatest = turnIdx === progress.turns.length - 1;
                return (
                  <div
                    key={turn.id}
                    ref={isLatest ? latestTurnRef : undefined}
                    tabIndex={isLatest ? -1 : undefined}
                    className={styles.turn}
                  >
                    <div className={styles.bubbleRight}>{visitorLine(turn)}</div>
                    {isLatest && isTyping ? (
                      <div
                        className={styles.typingDots}
                        aria-hidden="true"
                        data-testid="ask-emir-typing"
                      >
                        <span />
                        <span />
                        <span />
                      </div>
                    ) : (
                      <div
                        className={styles.bubbleLeft}
                        role={isLatest ? "status" : undefined}
                      >
                        {renderReply(turn)}
                      </div>
                    )}
                    {!(isLatest && isTyping) && renderInvite(turn)}
                  </div>
                );
              })}

              {!isTyping && latestTurn?.kind === "path" && latestPath?.asksRole && (
                <div className={styles.openingChoices} data-testid="ask-emir-roles">
                  {ROLE_PROFILES.map((role) => (
                    <button
                      key={role.id}
                      type="button"
                      className={styles.choiceCardBtn}
                      onClick={() => chooseRole(role.id)}
                    >
                      {role.label[lang]}
                    </button>
                  ))}
                </div>
              )}

              {!isTyping && followUpEntries.length > 0 && (
                <div className={styles.followUpGroup} data-testid="ask-emir-followups">
                  {followUpEntries.map((item) => (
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
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        {!compose && (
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
                      openComposer({ intent: "question", question: searchQuery.trim() });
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
              onClick={() => {
                bodyRef.current?.scrollTo?.({ top: 0 });
                setShowCatalog((prev) => !prev);
              }}
              className={styles.quietFooterBtn}
            >
              {showCatalog
                ? UI_COPY.backToChat[lang]
                : UI_COPY.allQuestions[lang]}
            </button>

            <button
              type="button"
              onClick={() => openComposer({ intent: "hello" })}
              className={`${styles.quietFooterBtn} ${styles.writeFooterBtn}`}
              data-testid="ask-emir-write-btn"
            >
              <span>{UI_COPY.writeToEmir[lang]}</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </footer>
        )}
      </section>
    </>
  );
}
