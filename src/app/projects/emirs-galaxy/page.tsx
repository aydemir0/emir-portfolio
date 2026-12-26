import { caseStudies } from "../../../data/case-studies";
import Link from "next/link";
import { CursiveBrandMark } from "../../../components/Navbar";
import { ThemeToggle } from "../../../components/ThemeToggle";
import { CaseStudyTOC } from "../../../components/CaseStudyTOC";
import { ReadingProgress } from "../../../components/ReadingProgress";
import { CopyCaseStudyLink } from "../../../components/CopyCaseStudyLink";
import { CycleText } from "../../../components/KineticTitle";
import { StudioLiveReel } from "../../../components/StudioLiveReel";
import { pageMetadata } from "../../../lib/page-metadata";

export const metadata = pageMetadata({
  title: "Emir's Galaxy Case Study | Muhammed Emir Aydın",
  description:
    "A case study on an interactive 3D portfolio built with Next.js and React Three Fiber.",
  path: "/projects/emirs-galaxy",
  type: "article",
});

export default function EmirsGalaxyCaseStudy() {
  const data = caseStudies.find((c) => c.slug === "emirs-galaxy")!;
  const tocSections = [
    "Overview",
    "Goal",
    "Experience Concept",
    "Design Challenges",
    "What It Demonstrates",
  ];

  return (
    <div
      className="flex flex-col min-h-screen relative transition-colors duration-200"
      style={{ background: "var(--studio-hero-bg)", color: "var(--studio-ink)" }}
    >
      <ReadingProgress />

      {/* Studio Top Bar */}
      <header
        className="sticky top-0 z-50 w-full backdrop-blur-xl border-b print:hidden"
        style={{
          background: "color-mix(in srgb, var(--studio-hero-bg) 86%, transparent)",
          borderColor: "var(--studio-rule)",
        }}
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-8 h-[4.5rem] flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 sm:gap-6">
            <Link href="/" aria-label="Muhammed Emir Aydın — home" className="hover:opacity-80 transition-opacity">
              <CursiveBrandMark className="h-7 w-auto" />
            </Link>
            <Link
              href="/#work"
              className="font-mono text-xs uppercase tracking-[0.12em] opacity-75 hover:opacity-100 transition-opacity"
            >
              ← Selected Work
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/3d"
              className="hidden sm:inline-flex items-center h-9 px-4 rounded-[3px] border text-xs font-medium transition-colors"
              style={{ borderColor: "var(--studio-btn-border)" }}
            >
              Open 3D Lab
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-8 py-12 sm:py-20 flex flex-col lg:flex-row gap-10 lg:gap-14 relative">
        <aside className="hidden lg:block w-60 shrink-0 print:hidden">
          <CaseStudyTOC sections={tocSections} />
        </aside>

        <main id="main-content" className="flex-1 min-w-0 max-w-[800px]" data-testid="case-study-content">
          <div className="mb-12 sm:mb-16 print:mb-8" id="overview">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <span
                className="font-mono text-[11px] uppercase tracking-[0.14em] px-3 py-1 rounded-[3px] border"
                style={{
                  borderColor: "var(--studio-rule)",
                  color: "var(--studio-eyebrow)",
                  background: "var(--studio-partner-card)",
                }}
              >
                02 / CASE STUDY · {data.status}
              </span>
              <CopyCaseStudyLink />
            </div>

            <h1 className="text-4xl sm:text-6xl font-normal tracking-[-0.025em] leading-[1.03] mb-4">
              <CycleText text={data.title} animate={false} />
              <span className="sr-only">{data.title}</span>
            </h1>
            <p className="text-lg sm:text-xl font-normal mb-5" style={{ color: "var(--studio-eyebrow)" }}>
              {data.subtitle}
            </p>
            <p className="text-base sm:text-lg leading-relaxed" style={{ color: "var(--studio-ink-soft)" }}>
              {data.overview}
            </p>

            <div className="mt-7 flex flex-wrap gap-3 print:hidden">
              {data.links.live && (
                <a
                  href={data.links.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-3 rounded-[3px] bg-[#fedc5d] text-[#111215] border border-[#111215] text-sm font-semibold hover:opacity-90 transition-opacity"
                >
                  Live Demo ↗
                </a>
              )}
              {data.links.github && (
                <a
                  href={data.links.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-3 rounded-[3px] border text-sm font-medium hover:opacity-80 transition-opacity"
                  style={{ borderColor: "var(--studio-btn-border)" }}
                >
                  View GitHub
                </a>
              )}
            </div>

            {/* Wide Living Orbital Studio Banner */}
            <div
              className="mt-10 h-56 sm:h-72 w-full rounded-2xl overflow-hidden border print:hidden"
              style={{ borderColor: "var(--studio-rule)" }}
            >
              <StudioLiveReel variant="galaxy" />
            </div>

            {/* Mobile Quick Jump Strip */}
            <div className="mt-6 flex lg:hidden gap-2 overflow-x-auto pb-2 scrollbar-none print:hidden">
              {tocSections.map((sec) => (
                <a
                  key={sec}
                  href={`#${sec.toLowerCase().replace(/\s+/g, "-")}`}
                  className="shrink-0 px-3 py-1.5 rounded-[3px] border font-mono text-[11px]"
                  style={{
                    borderColor: "var(--studio-rule)",
                    background: "var(--studio-partner-card)",
                  }}
                >
                  {sec}
                </a>
              ))}
            </div>
          </div>

          <article className="space-y-14 sm:space-y-16 print:space-y-8">
            <section id="goal" className="pt-6 border-t" style={{ borderColor: "var(--studio-rule)" }}>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] mb-2" style={{ color: "var(--studio-muted)" }}>
                01 / Objective
              </p>
              <h2 className="text-2xl sm:text-3xl font-normal tracking-tight mb-4">Goal</h2>
              <p className="leading-relaxed" style={{ color: "var(--studio-ink-soft)" }}>
                {data.goal}
              </p>
            </section>

            <section id="experience-concept" className="pt-6 border-t" style={{ borderColor: "var(--studio-rule)" }}>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] mb-2" style={{ color: "var(--studio-muted)" }}>
                02 / Spatial Design
              </p>
              <h2 className="text-2xl sm:text-3xl font-normal tracking-tight mb-6">Experience Concept</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {data.features?.map((feature, idx) => (
                  <div
                    key={idx}
                    className="p-5 rounded-xl border"
                    style={{
                      background: "var(--studio-partner-card)",
                      borderColor: "var(--studio-rule)",
                    }}
                  >
                    <h3 className="font-medium text-base mb-2">{feature.title}</h3>
                    <p className="text-sm leading-relaxed" style={{ color: "var(--studio-ink-soft)" }}>
                      {feature.description}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section id="design-challenges" className="pt-6 border-t" style={{ borderColor: "var(--studio-rule)" }}>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] mb-2" style={{ color: "var(--studio-muted)" }}>
                03 / Performance &amp; A11y
              </p>
              <h2 className="text-2xl sm:text-3xl font-normal tracking-tight mb-6">Design Challenges</h2>
              <div className="space-y-5">
                {data.engineeringChallenges?.map((challenge, idx) => (
                  <div
                    key={idx}
                    className="p-6 rounded-2xl border"
                    style={{
                      background: "var(--studio-partner-card)",
                      borderColor: "var(--studio-rule)",
                    }}
                  >
                    <p className="text-[11px] font-mono uppercase mb-2" style={{ color: "var(--studio-eyebrow)" }}>
                      CHALLENGE 0{idx + 1}
                    </p>
                    <h3 className="font-medium text-lg mb-3">{challenge.title}</h3>
                    <p className="text-sm leading-relaxed mb-4" style={{ color: "var(--studio-ink-soft)" }}>
                      <strong className="font-medium" style={{ color: "var(--studio-ink)" }}>
                        Issue:{" "}
                      </strong>
                      {challenge.issue}
                    </p>
                    <div
                      className="p-4 rounded-lg border text-sm leading-relaxed"
                      style={{
                        background: "var(--studio-work-bg)",
                        borderColor: "var(--studio-rule)",
                        color: "var(--studio-ink-soft)",
                      }}
                    >
                      <strong className="font-medium block mb-1" style={{ color: "var(--studio-ink)" }}>
                        Fix:
                      </strong>
                      {challenge.fix}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section id="what-it-demonstrates" className="pt-6 border-t" style={{ borderColor: "var(--studio-rule)" }}>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] mb-2" style={{ color: "var(--studio-muted)" }}>
                04 / Takeaways
              </p>
              <h2 className="text-2xl sm:text-3xl font-normal tracking-tight mb-4">What It Demonstrates</h2>
              <ul className="list-disc list-inside space-y-2.5 leading-relaxed" style={{ color: "var(--studio-ink-soft)" }}>
                {data.learnings?.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </section>
          </article>

          {/* Animus Previous-Project Showcase Card */}
          <div
            className="mt-20 pt-10 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-6 print:hidden"
            style={{ borderColor: "var(--studio-rule)" }}
          >
            <Link
              href="/projects/hit-ai"
              className="group p-5 rounded-2xl border flex items-center justify-between gap-6 min-w-[260px] hover:border-[#5d62fb] transition-colors"
              style={{
                background: "var(--studio-partner-card)",
                borderColor: "var(--studio-rule)",
              }}
            >
              <span className="w-9 h-9 rounded-full bg-[#fedc5d] text-[#111215] flex items-center justify-center font-semibold group-hover:-translate-x-1 transition-transform">
                ←
              </span>
              <div className="text-right">
                <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] mb-1" style={{ color: "var(--studio-muted)" }}>
                  Previous Case Study
                </p>
                <p className="text-lg font-medium">Hit.AI</p>
              </div>
            </Link>

            <Link
              href="/#work"
              className="font-mono text-xs uppercase tracking-[0.12em] opacity-75 hover:opacity-100"
            >
              Back to Selected Work →
            </Link>
          </div>
        </main>
      </div>

      <footer
        className="border-t py-8 mt-auto print:hidden"
        style={{ background: "var(--studio-footer-bg)", borderColor: "var(--studio-rule)" }}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-8 flex flex-wrap items-center justify-between gap-4 text-xs" style={{ color: "var(--studio-muted)" }}>
          <span>© Muhammed Emir Aydın 2026</span>
          <Link href="/#contact" className="font-mono uppercase tracking-[0.12em]" style={{ color: "var(--studio-ink)" }}>
            Say Hello! →
          </Link>
        </div>
      </footer>
    </div>
  );
}
