"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useFocusTrap } from "../lib/useFocusTrap";
import { useAskEmir } from "./ask-emir/AskEmirProvider";
import { ThemeToggle } from "./ThemeToggle";

const SECTIONS = ["work", "experience", "skills-map", "beyond", "about", "contact"];

const SECTION_LABELS: Record<string, string> = {
  work: "Work",
  experience: "Experience",
  "skills-map": "Skills",
  beyond: "Community",
  about: "About",
  contact: "Contact",
};

const DRAWER_ITEMS = [
  { num: "01", label: "Home", href: "#hero", homeOnly: true },
  { num: "02", label: "Selected Work", href: "#work", homeOnly: true },
  { num: "03", label: "Flagship · Hit.AI", href: "/projects/hit-ai", homeOnly: false },
  { num: "04", label: "Capabilities", href: "#skills-map", homeOnly: true },
  { num: "05", label: "About & Leadership", href: "#about", homeOnly: true },
  { num: "06", label: "Experience", href: "#experience", homeOnly: true },
  { num: "07", label: "3D Lab", href: "/3d", homeOnly: false },
  { num: "08", label: "Contact", href: "#contact", homeOnly: true },
];

export function CursiveBrandMark({ className = "h-9 w-auto" }: { className?: string }) {
  // Custom hand-drawn calligraphic vector brush signature ("Emir") + tapered studio underline
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 132 46"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Sweeping Calligraphic "E" */}
      <path
        d="M31 11.5C23.5 9.2 14.5 12.2 12.8 18.2C11.4 22.8 16.5 24.4 23.2 23.2C16.2 24.8 10.2 28.8 11.4 33.8C12.6 38.6 21.8 38.8 29.8 34.2"
        stroke="currentColor"
        strokeWidth="2.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Connected Slanted Brush "mir" */}
      <path
        d="M29.8 33.5C33.2 28.2 36.6 22.2 38.2 21.8C39.5 21.5 39.2 27.5 37.8 32.2C40.6 26.5 44.5 21.6 46.8 21.8C48.6 22 47.8 27.8 46.6 31.8C49.5 26.4 53.4 21.8 55.6 22C57.4 22.2 56.4 29.5 58.6 31.2C60.8 32.8 64.8 28.5 67.5 22.2C66.2 27.2 66.2 31.2 68.8 31.5C71.8 31.8 75.8 26.8 78.6 21.2C80.2 22.5 83.2 22.2 86.2 20.5C84.2 24.8 83.8 29.8 87.2 30.6C90.6 31.4 95.5 28.2 99.5 24.4"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Tittle dot above "i" */}
      <circle cx="69.2" cy="15.2" r="1.75" fill="currentColor" />
      {/* Signature Dot + "A" Monogram Flick */}
      <circle cx="104.5" cy="28.8" r="1.6" fill="currentColor" />
      <path
        d="M109.5 30.2L116.8 13.5L121.2 29.8M111.6 25.2H120.4"
        stroke="currentColor"
        strokeWidth="2.15"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Iconic Animus-style Upward Slanted Studio Brush Underline */}
      <path
        d="M8.5 41.2C41 36.4 84 32.8 124.5 30.8"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Navbar({
  isHomePage = true,
  onOpenContact,
  onDrawerChange,
}: {
  isHomePage?: boolean;
  onOpenContact?: () => void;
  onDrawerChange?: (open: boolean) => void;
}) {
  const [active, setActive] = useState<string>("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [darkInk, setDarkInk] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const drawerRef = useRef<HTMLElement>(null);
  const { syncOverlays } = useAskEmir();

  useFocusTrap(drawerOpen, drawerRef);

  useEffect(() => {
    if (!isHomePage) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleSections = entries.filter((entry) => entry.isIntersecting);
        if (visibleSections.length > 0) {
          const topId = visibleSections[0].target.id;
          setActive(topId === "hero" ? "" : topId);
        }
      },
      { rootMargin: "-20% 0px -60% 0px", threshold: 0.1 }
    );

    const heroEl = document.getElementById("hero");
    if (heroEl) observer.observe(heroEl);

    SECTIONS.forEach((section) => {
      const el = document.getElementById(section);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [isHomePage]);

  // Theme-aware + Scroll-aware header contrast across Carbon, White Gallery, Black Monolith & Stone zones
  useEffect(() => {
    if (!isHomePage) return;

    const checkSurface = () => {
      const nextScrolled = window.scrollY > 24;
      setScrolled((prev) => (prev === nextScrolled ? prev : nextScrolled));

      const isLightTheme = document.documentElement.getAttribute("data-theme") === "light";
      if (nextScrolled) {
        setDarkInk(isLightTheme);
        return;
      }

      const zones = document.querySelectorAll<HTMLElement>("[data-nav-surface]");
      let activeSurface = "adaptive";

      zones.forEach((zone) => {
        const rect = zone.getBoundingClientRect();
        if (rect.top <= 44 && rect.bottom >= 44) {
          activeSurface = zone.dataset.navSurface || "adaptive";
        }
      });

      if (activeSurface === "always-dark") {
        setDarkInk(false);
      } else if (activeSurface === "always-light") {
        setDarkInk(true);
      } else {
        setDarkInk(isLightTheme);
      }
    };

    checkSurface();

    const themeObserver = new MutationObserver(checkSurface);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    window.addEventListener("scroll", checkSurface, { passive: true });
    window.addEventListener("resize", checkSurface);
    return () => {
      themeObserver.disconnect();
      window.removeEventListener("scroll", checkSurface);
      window.removeEventListener("resize", checkSurface);
    };
  }, [isHomePage]);

  useEffect(() => {
    onDrawerChange?.(drawerOpen);
    syncOverlays({ navDrawerOpen: drawerOpen });
  }, [drawerOpen, onDrawerChange, syncOverlays]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen]);

  const getSectionHref = (section: string) => (isHomePage ? "#" + section : "/#" + section);
  const resolveDrawerHref = (href: string, homeOnly: boolean) =>
    homeOnly && !isHomePage ? "/" + href : href;

  const inkClass = isHomePage
    ? darkInk
      ? "text-[#111215]"
      : "text-white"
    : "text-foreground";

  const borderClass = isHomePage
    ? darkInk
      ? "border-black/30 bg-white/55 hover:bg-[#111215] hover:text-white hover:border-[#111215]"
      : "border-white/30 bg-black/20 hover:bg-white hover:text-[#111215] hover:border-white"
    : "border-card-border hover:bg-foreground hover:text-background";

  const bracketColor = isHomePage
    ? darkInk
      ? "border-black/65"
      : "border-white/65"
    : "border-foreground/65";

  return (
    <>
      <header
        data-scrolled={isHomePage ? (scrolled ? "true" : "false") : undefined}
        style={
          isHomePage && scrolled
            ? {
                backgroundColor: "var(--studio-header-scrolled-bg)",
                borderColor: "var(--studio-rule)",
              }
            : undefined
        }
        className={
          isHomePage
            ? `fixed top-0 inset-x-0 z-50 transition-[background-color,border-color,color,box-shadow] duration-200 ${
                scrolled
                  ? "pointer-events-auto backdrop-blur-md border-b shadow-sm"
                  : "pointer-events-none bg-transparent border-b border-transparent"
              } ${inkClass}`
            : "sticky top-0 z-50 w-full backdrop-blur-xl bg-background/90 border-b border-card-border text-foreground"
        }
      >
        <div
          className={`mx-auto w-full px-6 sm:px-10 flex items-center justify-between transition-[height] duration-200 ease-out ${
            isHomePage && scrolled ? "h-[60px] md:h-[68px]" : "h-[5.25rem]"
          }`}
        >
          {/* Slanted Hand-Drawn Brush Signature */}
          <Link
            href="/"
            aria-label="Muhammed Emir Aydın — home"
            className="pointer-events-auto inline-flex items-center hover:opacity-80 transition-opacity"
          >
            <CursiveBrandMark
              className={
                isHomePage && scrolled
                  ? "h-8 md:h-9 w-auto transition-[height] duration-200"
                  : "h-9 w-auto transition-[height] duration-200"
              }
            />
          </Link>

          {/* Accessible Navigation Landmark (Visually Clean Unless Focused via Keyboard) */}
          <nav aria-label="Main navigation" className="pointer-events-none flex items-center">
            {SECTIONS.map((s) => (
              <Link
                key={s}
                href={getSectionHref(s)}
                aria-current={active === s ? "page" : undefined}
                className="sr-only focus:not-sr-only focus:pointer-events-auto focus:px-3 focus:py-1.5 focus:rounded focus:bg-[#fedc5d] focus:text-[#111215] focus:font-mono focus:text-xs focus:font-semibold"
              >
                {SECTION_LABELS[s]}
              </Link>
            ))}
          </nav>

          {/* Right Studio Controls: Unified Theme Box + Get In Touch Outline + 4-Corner Hamburger */}
          <div className="pointer-events-auto flex items-center gap-3.5 sm:gap-4">
            <ThemeToggle />

            {onOpenContact && isHomePage ? (
              <button
                type="button"
                onClick={onOpenContact}
                className={`hidden md:inline-flex items-center justify-center h-11 min-h-[44px] px-5 rounded-[3px] border backdrop-blur-md text-[13px] font-medium tracking-[-0.01em] transition-all duration-200 cursor-pointer ${borderClass}`}
              >
                Get In Touch
              </button>
            ) : (
              <a
                href={isHomePage ? "#contact" : "/#contact"}
                className={`hidden md:inline-flex items-center justify-center h-11 min-h-[44px] px-5 rounded-[3px] border backdrop-blur-md text-[13px] font-medium tracking-[-0.01em] transition-all duration-200 ${borderClass}`}
              >
                Get In Touch
              </a>
            )}

            <button
              type="button"
              onClick={() => setDrawerOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={drawerOpen}
              aria-controls="mobile-nav-drawer"
              className="group relative w-11 h-11 flex items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5d62fb]"
            >
              <span
                aria-hidden="true"
                className={`absolute top-1 left-1 w-1.5 h-1.5 border-t border-l ${bracketColor} group-hover:border-[#fedc5d] group-hover:translate-x-0.5 group-hover:translate-y-0.5 transition-all`}
              />
              <span
                aria-hidden="true"
                className={`absolute top-1 right-1 w-1.5 h-1.5 border-t border-r ${bracketColor} group-hover:border-[#fd6a6b] group-hover:-translate-x-0.5 group-hover:translate-y-0.5 transition-all`}
              />
              <span
                aria-hidden="true"
                className={`absolute bottom-1 left-1 w-1.5 h-1.5 border-b border-l ${bracketColor} group-hover:border-[#5d62fb] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all`}
              />
              <span
                aria-hidden="true"
                className={`absolute bottom-1 right-1 w-1.5 h-1.5 border-b border-r ${bracketColor} group-hover:border-[#fedc5d] group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 transition-all`}
              />
              <span aria-hidden="true" className="flex flex-col gap-[3.5px] w-4">
                <span className="h-[1.25px] w-full bg-current" />
                <span className="h-[1.25px] w-full bg-current" />
                <span className="h-[1.25px] w-full bg-current" />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* #3851e5 Cobalt Studio Menu Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-[95]">
          <div
            aria-hidden="true"
            onClick={() => setDrawerOpen(false)}
            className="absolute inset-0 bg-black/40 backdrop-blur-[1px]"
          />
          <nav
            ref={drawerRef}
            id="mobile-nav-drawer"
            aria-label="Mobile navigation"
            className="fixed inset-2 sm:left-auto sm:right-5 sm:top-3.5 sm:bottom-3.5 sm:w-[430px] rounded-[4px] bg-[#3851e5] text-white px-7 py-6 flex flex-col justify-between shadow-2xl overflow-y-auto"
          >
            <span aria-hidden="true" className="pointer-events-none absolute top-2.5 left-2.5 w-1.5 h-1.5 border-t border-l border-white/60" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 left-2.5 w-1.5 h-1.5 border-b border-l border-white/60" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 right-2.5 w-1.5 h-1.5 border-b border-r border-white/60" />

            <div>
              <div className="flex items-center justify-between pb-3">
                <span className="font-mono text-xs tracking-[0.16em] uppercase text-white/75">
                  Studio Directory
                </span>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close navigation menu"
                  className="w-11 h-11 min-w-[44px] min-h-[44px] flex items-center justify-center text-white/85 hover:text-white transition-colors cursor-pointer"
                >
                  <span aria-hidden="true" className="text-2xl font-light leading-none">
                    ×
                  </span>
                </button>
              </div>

              <div className="border-t border-white/20 divide-y divide-white/20">
                {DRAWER_ITEMS.map((item) => (
                  <Link
                    key={item.num}
                    href={resolveDrawerHref(item.href, item.homeOnly)}
                    onClick={() => setDrawerOpen(false)}
                    className="group min-h-[44px] flex items-baseline gap-6 py-3 text-[22px] sm:text-[24px] font-light tracking-[-0.015em] text-white hover:pl-2 transition-all"
                  >
                    <span
                      className="text-[13.5px] text-white/85"
                      style={{ fontFamily: "var(--font-pixel), var(--font-geist-mono), monospace" }}
                    >
                      {item.num}
                    </span>
                    <span>{item.label}</span>
                  </Link>
                ))}
              </div>
            </div>

            <div className="pt-5 space-y-2.5">
              <a
                href={isHomePage ? "#contact" : "/#contact"}
                onClick={() => {
                  setDrawerOpen(false);
                  onOpenContact?.();
                }}
                className="min-h-[44px] flex items-center justify-center w-full py-3 px-4 rounded-[3px] border border-white/35 text-white text-[13px] font-medium text-center hover:bg-white hover:text-[#3851e5] transition-colors"
              >
                Start a Project
              </a>
              <div className="grid grid-cols-2 gap-2.5 text-[13px] font-medium">
                <Link
                  href="/recruiter"
                  onClick={() => setDrawerOpen(false)}
                  className="min-h-[44px] flex items-center justify-center py-2.5 px-3 rounded-[3px] border border-white/35 text-white text-center hover:bg-white hover:text-[#3851e5] transition-colors"
                >
                  Recruiter Brief
                </Link>
                <a
                  href="/Muhammed-Emir-Aydin-CV.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setDrawerOpen(false)}
                  className="min-h-[44px] flex items-center justify-center py-2.5 px-3 rounded-[3px] border border-white/35 text-white text-center hover:bg-white hover:text-[#3851e5] transition-colors"
                >
                  Resume PDF
                </a>
              </div>
              <p className="pt-1.5 text-xs text-white/75 text-center">
                © Muhammed Emir Aydın 2026
              </p>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
