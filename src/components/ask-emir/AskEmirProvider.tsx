"use client";

import dynamic from "next/dynamic";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { TeaserTarget } from "../../lib/ask-emir/engine";
import { Launcher } from "./Launcher";

export type AskEmirLang = "en" | "tr";

export interface OverlaySyncPatch {
  contactOpen?: boolean;
  reelOpen?: boolean;
  navDrawerOpen?: boolean;
  homeStripVisible?: boolean;
  footerVisible?: boolean;
  isHomePage?: boolean;
}

interface OverlaySyncState {
  contactOpen: boolean;
  reelOpen: boolean;
  navDrawerOpen: boolean;
  homeStripVisible: boolean;
  footerVisible: boolean;
  isHomePage: boolean;
}

interface AskEmirContextValue {
  isOpen: boolean;
  lang: AskEmirLang;
  setLang: (next: AskEmirLang) => void;
  open: (target?: TeaserTarget, triggerEl?: HTMLElement | null) => void;
  close: () => void;
  syncOverlays: (patch: OverlaySyncPatch) => void;
}

const LANG_STORAGE_KEY = "ask-emir-lang";

const LazyPanel = dynamic(() => import("./Panel"), {
  ssr: false,
});

const AskEmirContext = createContext<AskEmirContextValue | null>(null);

export function useAskEmir(): AskEmirContextValue {
  const ctx = useContext(AskEmirContext);
  if (!ctx) {
    // Safe fallback when components render standalone in unit tests outside RootLayout
    return {
      isOpen: false,
      lang: "en",
      setLang: () => {},
      open: () => {},
      close: () => {},
      syncOverlays: () => {},
    };
  }
  return ctx;
}

const langListeners = new Set<() => void>();
let inMemoryLangFallback: AskEmirLang | null = null;

function subscribeLang(listener: () => void): () => void {
  langListeners.add(listener);
  if (typeof window !== "undefined") {
    window.addEventListener("storage", listener);
  }
  return () => {
    langListeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", listener);
    }
  };
}

function getClientLangSnapshot(): AskEmirLang {
  if (inMemoryLangFallback) return inMemoryLangFallback;
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === "en" || saved === "tr") return saved;
  } catch {
    // Ignore storage access errors
  }
  if (
    typeof navigator !== "undefined" &&
    typeof navigator.language === "string" &&
    navigator.language.toLowerCase().startsWith("tr")
  ) {
    return "tr";
  }
  return "en";
}

function getServerLangSnapshot(): AskEmirLang {
  return "en";
}

export function AskEmirProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [hasOpenedOnce, setHasOpenedOnce] = useState(false);
  const [pendingTarget, setPendingTarget] = useState<TeaserTarget | null>(null);
  const lang = useSyncExternalStore(
    subscribeLang,
    getClientLangSnapshot,
    getServerLangSnapshot
  );
  const [overlays, setOverlays] = useState<OverlaySyncState>({
    contactOpen: false,
    reelOpen: false,
    navDrawerOpen: false,
    homeStripVisible: false,
    footerVisible: false,
    isHomePage: false,
  });

  const launcherBtnRef = useRef<HTMLButtonElement | null>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const shouldRestoreFocusRef = useRef(false);

  useEffect(() => {
    if (!isOpen && shouldRestoreFocusRef.current) {
      shouldRestoreFocusRef.current = false;
      const trigger = lastTriggerRef.current;
      if (trigger && trigger.isConnected && typeof trigger.focus === "function") {
        trigger.focus();
      } else {
        launcherBtnRef.current?.focus();
      }
    }
  }, [isOpen]);

  const setLang = useCallback((next: AskEmirLang) => {
    inMemoryLangFallback = next;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, next);
      inMemoryLangFallback = null;
    } catch {
      // Keep inMemoryLangFallback when localStorage is blocked
    }
    langListeners.forEach((fn) => fn());
  }, []);

  const prefetchPanel = useCallback(() => {
    void import("./Panel");
  }, []);

  const open = useCallback(
    (target?: TeaserTarget, triggerEl?: HTMLElement | null) => {
      if (triggerEl) {
        lastTriggerRef.current = triggerEl;
      } else if (
        typeof document !== "undefined" &&
        document.activeElement instanceof HTMLElement
      ) {
        lastTriggerRef.current = document.activeElement;
      }
      if (target) {
        setPendingTarget(target);
      }
      setHasOpenedOnce(true);
      setIsOpen(true);
    },
    []
  );

  const close = useCallback(() => {
    shouldRestoreFocusRef.current = true;
    setIsOpen(false);
  }, []);

  const consumePendingTarget = useCallback(() => {
    setPendingTarget(null);
  }, []);

  const syncOverlays = useCallback((patch: OverlaySyncPatch) => {
    setOverlays((prev) => {
      const next = { ...prev, ...patch };
      if (
        next.contactOpen === prev.contactOpen &&
        next.reelOpen === prev.reelOpen &&
        next.navDrawerOpen === prev.navDrawerOpen &&
        next.homeStripVisible === prev.homeStripVisible &&
        next.footerVisible === prev.footerVisible &&
        next.isHomePage === prev.isHomePage
      ) {
        return prev;
      }
      return next;
    });
  }, []);

  const overlayBlocked =
    overlays.contactOpen || overlays.reelOpen || overlays.navDrawerOpen;
  const hideRoundOnMobile = overlays.isHomePage && overlays.homeStripVisible;

  const value = useMemo<AskEmirContextValue>(
    () => ({
      isOpen,
      lang,
      setLang,
      open,
      close,
      syncOverlays,
    }),
    [isOpen, lang, setLang, open, close, syncOverlays]
  );

  return (
    <AskEmirContext.Provider value={value}>
      {children}
      <Launcher
        lang={lang}
        isOpen={isOpen}
        overlayBlocked={overlayBlocked}
        hideRoundOnMobile={hideRoundOnMobile}
        compactOnMobile={overlays.footerVisible}
        buttonRef={launcherBtnRef}
        onOpen={(target) => open(target, launcherBtnRef.current)}
        onPrefetch={prefetchPanel}
      />
      {hasOpenedOnce && isOpen && !overlayBlocked && (
        <LazyPanel
          lang={lang}
          onChangeLang={setLang}
          onClose={close}
          pendingTarget={pendingTarget}
          onConsumePendingTarget={consumePendingTarget}
        />
      )}
    </AskEmirContext.Provider>
  );
}
