"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CopyEmailButton } from "../components/CopyEmailButton";
import { useAskEmir } from "../components/ask-emir/AskEmirProvider";
import { IntroCurtain } from "../components/IntroCurtain";
import { CycleText, HeroKineticName } from "../components/KineticTitle";
import { CursiveBrandMark, Navbar } from "../components/Navbar";
import { PartnerEmblem } from "../components/PartnerEmblem";
import { ScrollFlameStage } from "../components/ScrollFlameStage";
import { StudioCursor } from "../components/StudioCursor";
import { StudioLiveReel } from "../components/StudioLiveReel";
import { WobbleLinesCanvas } from "../components/WobbleLinesCanvas";
import { community } from "../data/community";
import { experience } from "../data/experience";
import { profile } from "../data/profile";
import { profilePageJsonLd } from "../lib/structured-data";
import { useFocusTrap } from "../lib/useFocusTrap";
import styles from "./page.module.css";

const ContactForm = dynamic(() => import("../components/ContactForm"));
const ShowreelModal = dynamic(() => import("../components/ShowreelModal"));

function AnimusBtn({
  href,
  onClick,
  children,
  bracketOnly = false,
}: {
  href?: string;
  onClick?: () => void;
  children: React.ReactNode;
  bracketOnly?: boolean;
}) {
  const cls = bracketOnly ? styles.bracketGhostBtn : styles.outlineWipeBtn;

  const inner = (
    <>
      {bracketOnly && (
        <>
          <i aria-hidden="true" className={styles.cTl} />
          <i aria-hidden="true" className={styles.cTr} />
          <i aria-hidden="true" className={styles.cBl} />
          <i aria-hidden="true" className={styles.cBr} />
        </>
      )}
      <span>{children}</span>
    </>
  );

  if (onClick && !href) {
    return (
      <button type="button" onClick={onClick} className={cls}>
        {inner}
      </button>
    );
  }

  const targetHref = href || "#contact";
  const external = targetHref.startsWith("http");

  return (
    <a
      href={targetHref}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      className={cls}
    >
      {inner}
    </a>
  );
}

/**
 * Enables smooth desktop mouse click-and-drag horizontal scrolling on any rail,
 * suppresses accidental link clicks after a drag (>6px), and reports live 0..1 progress.
 */
function useDraggableRail() {
  const ref = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState(0.22);
  const stateRef = useRef({
    isDown: false,
    startX: 0,
    startScrollLeft: 0,
    movedDistance: 0,
  });

  const updateProgress = () => {
    const el = ref.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    if (max <= 0) {
      setProgress(1);
      return;
    }
    setProgress(Math.min(1, Math.max(0.16, el.scrollLeft / max)));
  };

  useEffect(() => {
    const onWindowMouseMove = (e: MouseEvent) => {
      const st = stateRef.current;
      const el = ref.current;
      if (!st.isDown || !el) return;
      const dx = e.clientX - st.startX;
      st.movedDistance = Math.max(st.movedDistance, Math.abs(dx));
      if (st.movedDistance > 4) {
        e.preventDefault();
        el.scrollLeft = st.startScrollLeft - dx * 1.25;
      }
    };

    const onWindowMouseUp = () => {
      if (!stateRef.current.isDown) return;
      stateRef.current.isDown = false;
      setDragging(false);
    };

    window.addEventListener("mousemove", onWindowMouseMove);
    window.addEventListener("mouseup", onWindowMouseUp);
    return () => {
      window.removeEventListener("mousemove", onWindowMouseMove);
      window.removeEventListener("mouseup", onWindowMouseUp);
    };
  }, []);

  const onMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const el = ref.current;
    if (!el) return;
    stateRef.current = {
      isDown: true,
      startX: e.clientX,
      startScrollLeft: el.scrollLeft,
      movedDistance: 0,
    };
    setDragging(true);
  };

  const onClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (stateRef.current.movedDistance > 6) {
      e.preventDefault();
      e.stopPropagation();
      stateRef.current.movedDistance = 0;
    }
  };

  const onDragStart = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const scrollByCards = (dir: -1 | 1) => {
    const el = ref.current;
    if (!el) return;
    el.scrollBy({ left: dir * 450, behavior: "smooth" });
  };

  const scrubToClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const max = el.scrollWidth - el.clientWidth;
    el.scrollTo({ left: ratio * max, behavior: "smooth" });
  };

  const railProps = {
    onScroll: updateProgress,
    onMouseDown,
    onClickCapture,
    onDragStart,
  };

  return [ref, dragging, progress, scrollByCards, scrubToClick, railProps] as const;
}

export default function Home() {
  const [heroScroll, setHeroScroll] = useState(0);
  const [contactOpen, setContactOpen] = useState(false);
  const [reelOpen, setReelOpen] = useState(false);
  const [navDrawerOpen, setNavDrawerOpen] = useState(false);
  const [heroCtasLeftScreen, setHeroCtasLeftScreen] = useState(false);
  const [footerVisible, setFooterVisible] = useState(false);

  const heroCtasRef = useRef<HTMLDivElement>(null);
  const footerContactRef = useRef<HTMLElement>(null);
  const contactDialogRef = useRef<HTMLDivElement>(null);

  useFocusTrap(contactOpen, contactDialogRef);

  const [workRailRef, workDragging, workProgress, scrollWork, scrubWork, workRailProps] =
    useDraggableRail();

  const showMobileBar =
    heroCtasLeftScreen && !footerVisible && !contactOpen && !reelOpen && !navDrawerOpen;

  const { open: openAskEmir, lang: askLang, syncOverlays } = useAskEmir();

  useEffect(() => {
    syncOverlays({
      isHomePage: true,
      contactOpen,
      reelOpen,
      navDrawerOpen,
      homeStripVisible: showMobileBar,
      footerVisible,
    });
  }, [contactOpen, reelOpen, navDrawerOpen, showMobileBar, footerVisible, syncOverlays]);

  useEffect(() => {
    return () => {
      syncOverlays({
        isHomePage: false,
        homeStripVisible: false,
        footerVisible: false,
        contactOpen: false,
        reelOpen: false,
      });
    };
  }, [syncOverlays]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const onScroll = () => {
      const p = Math.min(1.35, Math.max(0, window.scrollY / 680));
      setHeroScroll(p);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const heroEl = heroCtasRef.current;
    const footerEl = footerContactRef.current;
    if (!heroEl && !footerEl) return;

    const syncByRect = () => {
      if (heroEl) {
        const rect = heroEl.getBoundingClientRect();
        // True once hero CTAs have scrolled completely above the top of the viewport
        const hasHeight = rect.height > 0 || rect.width > 0;
        if (hasHeight) {
          setHeroCtasLeftScreen(rect.bottom <= 0);
        }
      }
      if (footerEl) {
        const rect = footerEl.getBoundingClientRect();
        const hasHeight = rect.height > 0 || rect.width > 0;
        if (hasHeight) {
          setFooterVisible(rect.top < window.innerHeight && rect.bottom > 0);
        }
      }
    };

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.target === heroEl) {
              if (entry.isIntersecting) {
                setHeroCtasLeftScreen(false);
              } else {
                setHeroCtasLeftScreen(
                  entry.boundingClientRect.bottom <= 0 || window.scrollY > 180
                );
              }
            } else if (entry.target === footerEl) {
              setFooterVisible(entry.isIntersecting);
            }
          }
        },
        { threshold: 0.02 }
      );
      if (heroEl) io.observe(heroEl);
      if (footerEl) io.observe(footerEl);
    }

    window.addEventListener("scroll", syncByRect, { passive: true });
    window.addEventListener("resize", syncByRect);
    return () => {
      io?.disconnect();
      window.removeEventListener("scroll", syncByRect);
      window.removeEventListener("resize", syncByRect);
    };
  }, []);

  useEffect(() => {
    if (!contactOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setContactOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [contactOpen]);

  return (
    <div className={styles.shell}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(profilePageJsonLd) }}
      />
      <IntroCurtain />
      <StudioCursor />
      <Navbar
        onOpenContact={() => setContactOpen(true)}
        onDrawerChange={setNavDrawerOpen}
      />

      <main id="main-content" data-testid="main-content-wrapper">
        {/* =========================================================
            00 / ANIMUS DASHED-FILAMENT STUDIO HERO + LIVING REEL
            ========================================================= */}
        <section
          id="hero"
          data-nav-surface="adaptive"
          className={styles.homeHeader}
          style={{ ["--scroll-p" as string]: heroScroll }}
        >
          <div className={styles.wobbleBg} aria-hidden="true">
            <WobbleLinesCanvas />
          </div>

          <div className={styles.homeHeaderTop}>
            <div className={styles.leftPixelIcons} aria-hidden="true">
              <span />
              <span />
              <span />
            </div>

            <div className={styles.rightTicks} aria-hidden="true">
              |||||||
            </div>

            <div className={styles.heroStageCenter}>
              <HeroKineticName
                words={["Muhammed", "Emir", "Aydın"]}
                wordClassNames={[
                  styles.lineFind,
                  styles.lineYour,
                  styles.lineFascinating,
                ]}
                srText="Muhammed Emir Aydın"
                headingClassName={styles.heroDisplayHeading}
              />

              <button
                type="button"
                onClick={() => setReelOpen(true)}
                data-cursor="VIEW HIGHLIGHTS"
                className={styles.heroVideoWrap}
                aria-label="View Highlights"
              >
                <div className={styles.showreelBackdrop} aria-hidden="true" />
                <Image
                  src="/emir-portrait-v2.jpg"
                  alt="Portrait of Muhammed Emir Aydın"
                  fill
                  priority
                  sizes="(max-width: 768px) 56vw, 50vw"
                  className={styles.heroPortraitImg}
                />
                <div className={styles.heroLiveCanvasOverlay} aria-hidden="true">
                  <StudioLiveReel variant="hero-overlay" />
                </div>
                <div className={styles.reelPlayOverlay} aria-hidden="true">
                  <span>► View Highlights</span>
                </div>
              </button>
            </div>

            <p className={styles.heroCenterTagline}>
              Software &amp; AI Engineer focused on LLM systems, evaluation, and developer tooling. Open to 2027 internships and new-grad roles.
            </p>
          </div>

          <div className={styles.homeHeaderLower}>
            <div ref={heroCtasRef} className={styles.heroDualCtas}>
              <AnimusBtn href="#work">View My Work</AnimusBtn>
              <AnimusBtn onClick={() => setContactOpen(true)} bracketOnly>
                Work With Me
              </AnimusBtn>
            </div>

            <div className={styles.heroBottomTagline}>
              <p>AI &amp; Full-Stack Engineer</p>
              <p>4th-Year Computer Engineering · Founder at Nef Ajans</p>
            </div>

            <div className={styles.stepNotchLeft} aria-hidden="true" />
          </div>
        </section>

        {/* =========================================================
            01 / SELECTED WORK — DRAGGABLE & BUTTON-SCROLLABLE RAIL
            ========================================================= */}
        <section id="work" data-nav-surface="adaptive" className={styles.workSection}>
          <div className={styles.sectionPad}>
            <div className={styles.workHeaderGrid}>
              <div>
                <p className={styles.microUpper}>01 / Selected Work</p>
                <h2 className={styles.displayH2}>
                  <CycleText
                    text="Helping ambitious ideas become shipped products that actually work."
                    animate={false}
                  />
                  <span className="sr-only">
                    Helping ambitious ideas become shipped products that actually work.
                  </span>
                </h2>
              </div>

              <div className={styles.workRightCol}>
                <p>
                  The best engineering does more than compile. It clarifies complex workflows, earns user trust, and ships cleanly across AI, web, mobile, and 3D.
                </p>

                <div className={styles.railHeaderControls}>
                  <button
                    type="button"
                    onClick={() => scrollWork(-1)}
                    aria-label="Previous projects"
                    className={styles.railArrowCircle}
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollWork(1)}
                    aria-label="Next projects"
                    className={styles.railArrowCircle}
                  >
                    →
                  </button>
                  <span className={styles.dragHintLabel} aria-hidden="true">
                    <span className={styles.dragHintDesktop}>Drag or click arrows</span>
                    <span className={styles.dragHintMobile}>Swipe</span>
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className={styles.workRailOuter}>
            <button
              type="button"
              onClick={() => scrollWork(-1)}
              aria-label="Scroll projects left"
              className={`${styles.railFloatBtn} ${styles.railFloatPrev}`}
            >
              ←
            </button>
            <button
              type="button"
              onClick={() => scrollWork(1)}
              aria-label="Scroll projects right"
              className={`${styles.railFloatBtn} ${styles.railFloatNext}`}
            >
              →
            </button>

            <div
              ref={workRailRef}
              {...workRailProps}
              data-cursor="DRAG"
              className={`${styles.horizontalWorkRail} ${workDragging ? styles.railDragging : ""}`}
            >
              {/* 01: Hit.AI */}
              <article className={styles.railCard} data-cursor="VIEW">
                <div className={styles.railMedia}>
                  <div className={styles.railCanvasWrap}>
                    <StudioLiveReel variant="hit-ai" />
                  </div>
                  <Link href="/projects/hit-ai" className={styles.cardHoverPill}>
                    Case Study →
                  </Link>
                </div>
                <h3 className={styles.railCleanTitle}>
                  <Link href="/projects/hit-ai">Hit.AI</Link>
                </h3>
              </article>

              {/* 02: Codex Engineering Kit */}
              <article
                className={styles.railCard}
                data-cursor="VIEW"
                data-testid="project-codex-engineering-kit"
              >
                <div className={styles.railMedia}>
                  <div className={styles.railCanvasWrap}>
                    <StudioLiveReel variant="codex" />
                  </div>
                  <a
                    href="https://github.com/aydemir0/codex-engineering-kit"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.cardHoverPill}
                  >
                    Explore Repo ↗
                  </a>
                </div>
                <h3 className={styles.railCleanTitle}>
                  <Link href="/projects/codex-engineering-kit">Codex Engineering Kit</Link>
                </h3>
              </article>

              {/* 03: Emir's Galaxy */}
              <article
                className={styles.railCard}
                data-cursor="VIEW"
                data-testid="project-emirs-galaxy"
              >
                <div className={styles.railMedia}>
                  <div className={styles.railCanvasWrap}>
                    <StudioLiveReel variant="galaxy" />
                  </div>
                  <Link href="/projects/emirs-galaxy" className={styles.cardHoverPill}>
                    View Case Study
                  </Link>
                </div>
                <h3 className={styles.railCleanTitle}>
                  <Link href="/projects/emirs-galaxy">Emir’s Galaxy</Link>
                </h3>
                <span className="sr-only">Experimental</span>
                <span className="sr-only">React Three Fiber</span>
              </article>

              {/* 04: Master of the Sands */}
              <article className={styles.railCard} data-cursor="VIEW">
                <div className={styles.railMedia}>
                  <div className={styles.railCanvasWrap}>
                    <StudioLiveReel variant="sands" />
                  </div>
                  <a
                    href="https://kumlarin-hakimi-frontend.vercel.app"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.cardHoverPill}
                  >
                    Live Demo ↗
                  </a>
                </div>
                <h3 className={styles.railCleanTitle}>
                  <a
                    href="https://kumlarin-hakimi-frontend.vercel.app"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Master of the Sands
                  </a>
                </h3>
              </article>
            </div>
          </div>

          <div
            onClick={scrubWork}
            className={styles.scrubTrack}
            aria-hidden="true"
          >
            <div
              className={styles.scrubFill}
              style={{ width: `${Math.round(workProgress * 100)}%` }}
            />
          </div>

          {/* Systems & Desktop Project Archive (Kept Strictly Inside Projects #work) */}
          <div className={styles.sectionPad}>
            <div className={styles.projectArchiveStrip}>
              <div className={styles.archiveHeaderCol}>
                <span className={styles.archiveLabel}>ENGINEERING ARCHIVE</span>
                <p>Additional mobile, hardware &amp; desktop software builds</p>
              </div>

              <div className={styles.archiveCardsTwoCol}>
                <article className={styles.archiveProjectItem}>
                  <div className={styles.archiveItemTop}>
                    <h3>Campus Social</h3>
                    <span>Flutter · Firebase · Prototype, not released</span>
                  </div>
                  <p>
                    Flutter and Firebase mobile app for university students, with posts, follows, comments, events, stories and chat.
                  </p>
                </article>

                <article className={styles.archiveProjectItem}>
                  <div className={styles.archiveItemTop}>
                    <h3>Kinetic Energy Conversion System</h3>
                    <span>Arduino · C++ · IoT</span>
                  </div>
                  <p>
                    Energy harvesting hardware prototype combining kinetic sensor integration, power conditioning, and embedded microcontroller logic.
                  </p>
                </article>

                <article className={styles.archiveProjectItem}>
                  <div className={styles.archiveItemTop}>
                    <h3>University Club Management</h3>
                    <span>C# · .NET · MS SQL Server</span>
                  </div>
                  <p>
                    Relational database and desktop administration platform built for university club memberships and event scheduling.
                  </p>
                </article>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================
            02 / 40px-ROUNDED ARCHITECTURAL MONOLITH — LIVING REELS
            ========================================================= */}
        <div className={styles.monolithOverlapWrap}>
          <section
            id="skills-map"
            data-nav-surface="adaptive"
            className={styles.blackRoundedBlocks}
          >
            <div id="skills" className={styles.sectionPad}>
              <p className={styles.monolithEyebrow}>02 / Capabilities &amp; Flagship Proof</p>
              <h2 className={styles.displayH2}>
                <CycleText text="What I build, and how I verify it" animate={false} />
                <span className="sr-only">What I build, and how I verify it</span>
              </h2>

              {/* Row 01: Hit.AI Flagship */}
              <article
                id="hit-ai"
                className={styles.industryRow}
                data-testid="project-hit-ai"
              >
                <div className={styles.industryLeft}>
                  <span className={styles.tinyIndexBox}>01</span>
                  <div>
                    <div className={styles.rowStatusMeta}>
                      <span>APPLIED AI PRODUCT</span>
                      <span>Active Development</span>
                    </div>
                    <h3>Hit.AI &amp; Applied AI Systems</h3>
                    <p>
                      Evidence-based career assistant combining Streaming AI Chat, Structured Analysis, Prioritizer Agent, Prompt-injection Defense, and Resilience &amp; Checkpointing.
                    </p>
                    <div className={styles.industryBtns}>
                      <AnimusBtn href="/projects/hit-ai">Hit.AI Case Study</AnimusBtn>
                      <AnimusBtn href="https://hit-ai.vercel.app/prioritize" bracketOnly>
                        Live App
                      </AnimusBtn>
                      <AnimusBtn href="https://github.com/aydemir0/Hit-the-Target---Hit.AI">
                        GitHub
                      </AnimusBtn>
                    </div>
                  </div>
                </div>

                <div className={styles.industryMediaCard}>
                  <StudioLiveReel variant="hit-ai" />
                </div>
              </article>

              {/* Row 02: Full-Stack Web & Verification */}
              <article className={styles.industryRow}>
                <div className={styles.industryLeft}>
                  <span className={styles.tinyIndexBox}>02</span>
                  <div>
                    <div className={styles.rowStatusMeta}>
                      <span>FULL-STACK &amp; VERIFICATION</span>
                      <span>Engineering Evidence</span>
                    </div>
                    <h3>Web, SaaS &amp; Release Rigor</h3>
                    <p>
                      Next.js, React, TypeScript, Node.js, .NET, Vitest, and Playwright—shipping end-to-end client architectures and open-source verification harnesses.
                    </p>
                    <div className={styles.proofInlineLinks}>
                      <Link href="/projects/hit-ai">Hit.AI →</Link>
                      <a
                        href="https://github.com/aydemir0/codex-engineering-kit"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Codex Kit ↗
                      </a>
                      <Link href="/dns">DNS Walkthrough →</Link>
                    </div>
                  </div>
                </div>

                <div className={styles.industryMediaCard}>
                  <StudioLiveReel variant="web-rigor" />
                </div>
              </article>

              {/* Row 03: Spatial 3D, Mobile & Hardware */}
              <article className={styles.industryRow}>
                <div className={styles.industryLeft}>
                  <span className={styles.tinyIndexBox}>03</span>
                  <div>
                    <div className={styles.rowStatusMeta}>
                      <span>INTERACTIVE &amp; EMBEDDED</span>
                      <span>Cross-Domain</span>
                    </div>
                    <h3>Spatial 3D, Mobile &amp; Control</h3>
                    <p>
                      React Three Fiber, Three.js, custom GLSL shaders, Flutter mobile products, and Arduino / PLC industrial diagnostics.
                    </p>
                    <div className={styles.proofInlineLinks}>
                      <Link href="/projects/emirs-galaxy">Emir’s Galaxy →</Link>
                      <Link href="/3d">Interactive 3D Lab →</Link>
                      <a href="#experience">SBA Mühendislik ↓</a>
                    </div>
                  </div>
                </div>

                <div className={styles.industryMediaCard}>
                  <StudioLiveReel variant="spatial-control" />
                </div>
              </article>
            </div>
          </section>
        </div>

        {/* =========================================================
            03 / STICKY SCROLL-DRIVEN 300vh IRIDESCENT GLASS ORB
            ========================================================= */}
        <ScrollFlameStage
          navSurface="adaptive"
          actions={
            <>
              <AnimusBtn onClick={() => setContactOpen(true)}>Start a Project</AnimusBtn>
              <AnimusBtn href="/recruiter" bracketOnly>
                Recruiter Brief
              </AnimusBtn>
            </>
          }
        />

        {/* =========================================================
            04 / ABOUT + 0px-GAP BAUHAUS GEOMETRIC COLLAGE
            ========================================================= */}
        <section id="about" data-nav-surface="adaptive" className={styles.homeAbout}>
          <div className={styles.sectionPad}>
            <p className={styles.microUpper}>03 / About &amp; Philosophy</p>
            <h2 className={styles.displayH2}>
              <CycleText text="It takes curiosity to move systems" animate={false} />
              <span className="sr-only">It takes curiosity to move systems</span>
            </h2>

            <div className={styles.aboutSplitCopy}>
              <div>
                <AnimusBtn href={profile.socials.cv}>Resume</AnimusBtn>
              </div>
              <p className={styles.aboutRightParagraph}>
                4th-year Computer Engineering student at Kütahya Dumlupınar University and founder of Nef Ajans. I own the full software lifecycle—from system architecture and typed AI workflows to mobile apps, WebGL stages, and production deployment.
              </p>
            </div>
          </div>

          <div className={styles.bauhausZeroGrid}>
            <div className={styles.bauhausCellArch}>
              <div className={styles.coralHalfArch} aria-hidden="true" />
              <div className={styles.bauhausCornerWhisper}>
                Systems engineered to explain their decisions in production.
              </div>
            </div>

            <div className={styles.bauhausCellPortrait}>
              <Image
                src="/emir-portrait-v2.jpg"
                alt="Muhammed Emir Aydın studio portrait"
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
              />
            </div>

            <div className={styles.bauhausCellCobalt}>
              <span>01 / ACADEMIC FOUNDATION</span>
              <strong>B.Sc. Computer Engineering · 4th Year</strong>
              <small>Kütahya Dumlupınar University (2023–2027)</small>
            </div>

            <div className={styles.bauhausCellStone}>
              <span aria-hidden="true" className={styles.yellowOrbMark} />
              <div className={styles.stoneBottomMeta}>
                <span>02 / INDEPENDENT STUDIO</span>
                <strong>Founder · Nef Ajans</strong>
                <small>Client architecture, full-stack web &amp; delivery</small>
              </div>
            </div>
          </div>

          <div id="beyond" className={styles.communityBand}>
            <div className={styles.sectionPad}>
              <p className={styles.microUpper}>Community &amp; Leadership</p>
              <div className={styles.communityFourCols}>
                {community.map((item) => (
                  <article key={item.organization} className={styles.commHairlineItem}>
                    <h3>{item.organization}</h3>
                    <span className={styles.commRoleLabel}>{item.role}</span>
                    <p>{item.description}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================
            05 / EXPERIENCE & INTERNSHIPS — STRICTLY PROFESSIONAL ROLES
            ========================================================= */}
        <section
          id="experience"
          data-nav-surface="adaptive"
          className={styles.partnershipsSection}
        >
          <div className={styles.sectionPad}>
            <div className={styles.expHeaderSplit}>
              <div>
                <p className={styles.microUpper}>04 / Experience &amp; Internships</p>
                <h2 className={styles.partnershipsHeading}>
                  Venture &amp; Engineering Internships
                </h2>
              </div>
              <p className={styles.expHeaderSub}>
                Real-world engineering internships, industrial fieldwork, applied AI programs, and independent client delivery—cleanly separated from standalone project builds.
              </p>
            </div>

            <div className={styles.experienceTwoByTwo}>
              {experience.map((exp, idx) => (
                <article key={exp.company} className={styles.partnerCard}>
                  <div className={styles.expCardTopBar}>
                    <div>
                      <span className={styles.expKindBadge}>
                        0{idx + 1} · {exp.kind}
                      </span>
                      <h3 className={styles.expCompanyTitle}>{exp.company}</h3>
                      <span className={styles.partnerRole}>
                        {exp.role} · {exp.date}
                        {exp.location ? ` · ${exp.location}` : ""}
                      </span>
                    </div>
                    <div className={styles.partnerEmblemRow}>
                      <PartnerEmblem index={idx} />
                    </div>
                  </div>

                  <div className={styles.partnerCardBody}>
                    <ul className={styles.expBulletList}>
                      {exp.points.map((pt) => (
                        <li key={pt}>{pt}</li>
                      ))}
                    </ul>
                    {exp.note && (
                      <small className={styles.partnerVerified}>{exp.note}</small>
                    )}
                    {exp.certificates && exp.certificates.length > 0 && (
                      <div className={styles.expCertBlock}>
                        <ul className={styles.expCertList}>
                          {exp.certificates.map((cert) => (
                            <li key={cert.id} className={styles.expCertItem}>
                              <a
                                href={cert.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={styles.expCertLink}
                              >
                                {cert.track} (PDF) ↗
                              </a>
                              <code className={styles.expCertId}>{cert.id}</code>
                            </li>
                          ))}
                        </ul>
                        {exp.verifyUrl && (
                          <a
                            href={exp.verifyUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.expVerifyLink}
                          >
                            Verify ↗
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>

            <div className={styles.trainingBlock}>
              <h3 className={styles.trainingHeading}>Certifications &amp; Training</h3>
              <ul className={styles.trainingList}>
                {profile.learning.map((item) => (
                  <li key={item.name}>
                    <strong>{item.name}</strong>
                    <span>{item.detail}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* =========================================================
            06 / ANIMUS "SAY HELLO!" ARCHITECTURAL FINALE
            ========================================================= */}
        <section
          id="contact"
          ref={footerContactRef}
          data-nav-surface="adaptive"
          className={styles.animusFooter}
        >
          <div className={styles.sectionPad}>
            <div className={styles.footerTopBar}>
              <div className={styles.footerBrandBlock}>
                <CursiveBrandMark className="h-10 w-auto text-current" />
                <p className={styles.footerAvailability}>
                  Open to software engineering internships, junior engineering roles, and international opportunities.
                </p>
              </div>

              <div className={styles.footerMagicCtaBlock}>
                <p className={styles.magicCopy}>
                  Tell me about your team or project.
                  <br />
                  Let’s make some magic.
                </p>
                <div className={styles.footerCtaCluster}>
                  <AnimusBtn onClick={() => setContactOpen(true)}>Get In Touch</AnimusBtn>
                  <CopyEmailButton email={profile.socials.email} />
                  <AnimusBtn href={profile.socials.calendar} bracketOnly>
                    Schedule a Call
                  </AnimusBtn>
                </div>
              </div>
            </div>

            <div className={styles.footerDirectoryRow}>
              <div className={styles.footerLinkCols}>
                <div>
                  <a href="#hero">Home</a>
                  <a href="#work">Selected Projects</a>
                  <a href="#skills-map">Capabilities</a>
                  <a href="#about">Biography</a>
                </div>
                <div>
                  <Link href="/projects/hit-ai">Hit.AI Study</Link>
                  <Link href="/projects/codex-engineering-kit">Codex Kit Study</Link>
                  <Link href="/projects/emirs-galaxy">Galaxy Study</Link>
                  <Link href="/recruiter">Recruiter Brief</Link>
                  <Link href="/3d">3D Lab</Link>
                </div>
                <div>
                  <Link href="/dns">DNS Guide</Link>
                  <Link href="/motion-button">Motion Study</Link>
                  <a href={profile.socials.cv} target="_blank" rel="noopener noreferrer">
                    Resume
                  </a>
                </div>
              </div>

              <div className={styles.whitePixelOrnaments} aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
            </div>

            <div className={styles.sayHelloBar}>
              <h2
                className={`notranslate ${styles.sayHelloMassive}`}
                translate="no"
                aria-label="Say Hello!"
              >
                <span>S</span>
                <em className={styles.loraGlyph}>a</em>
                <span>y Hello!</span>
              </h2>

              <a href="#hero" aria-label="Back to top" className={styles.backTopSquare}>
                ↑
              </a>
            </div>

            <nav aria-label="Footer navigation" className={styles.footerSocialBar}>
              <a href={profile.socials.github} target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
              <a href={`mailto:${profile.socials.email}`}>Email</a>
              <a href={profile.socials.linkedin} target="_blank" rel="noopener noreferrer">
                LinkedIn
              </a>
            </nav>

            <footer className={styles.footerLegal}>
              <span>© Muhammed Emir Aydın 2026</span>
              <span>Kütahya, Türkiye</span>
            </footer>
          </div>
        </section>
      </main>

      {reelOpen && <ShowreelModal onClose={() => setReelOpen(false)} />}

      {contactOpen && (
        <div
          className={styles.contactModalOverlay}
          onClick={(e) => {
            if (e.target === e.currentTarget) setContactOpen(false);
          }}
        >
          <div
            ref={contactDialogRef}
            role="dialog"
            aria-modal="true"
            aria-label="Get in touch with Muhammed Emir Aydın"
            className={styles.contactModalPanel}
          >
            <div>
              <div className={styles.contactModalHeader}>
                <span>Studio Inquiry</span>
                <button
                  type="button"
                  onClick={() => setContactOpen(false)}
                  aria-label="Close contact dialog"
                  className={styles.contactModalClose}
                >
                  ×
                </button>
              </div>
              <h3 className={styles.contactModalTitle}>Let’s make some magic.</h3>
              <ContactForm />
            </div>

            <p className="text-xs opacity-60">
              Direct email: {profile.socials.email}
            </p>
          </div>
        </div>
      )}

      <div
        className={`${styles.mobileActionStrip} ${
          showMobileBar ? styles.mobileActionStripVisible : styles.mobileActionStripHidden
        }`}
        data-testid="mobile-action-strip"
        data-visible={showMobileBar ? "true" : "false"}
        aria-hidden={!showMobileBar}
        inert={!showMobileBar ? true : undefined}
      >
        <a href={profile.socials.cv} tabIndex={showMobileBar ? undefined : -1}>
          CV
        </a>
        <a
          href={profile.socials.github}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={showMobileBar ? undefined : -1}
        >
          GitHub
        </a>
        <a
          href="#contact"
          tabIndex={showMobileBar ? undefined : -1}
          onClick={(e) => {
            e.preventDefault();
            setContactOpen(true);
          }}
          className={styles.yellowMobileCta}
        >
          Contact
        </a>
        <button
          type="button"
          tabIndex={showMobileBar ? undefined : -1}
          onClick={(e) => openAskEmir(undefined, e.currentTarget)}
          className={styles.mobileAskBtn}
        >
          {askLang === "tr" ? "Bana sor" : "Ask me"}
        </button>
      </div>
    </div>
  );
}
