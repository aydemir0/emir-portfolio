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
  title: "Hit.AI Case Study | Muhammed Emir Aydın",
  description:
    "A case study on building an AI career assistant with structured analysis, tool-driven workflows, provider fallback and resilience engineering.",
  path: "/projects/hit-ai",
  type: "article",
});

export default function HitAiCaseStudy() {
  const data = caseStudies.find((c) => c.slug === "hit-ai")!;
  const tocSections = [
    "Overview",
    "Problem",
    "Goal",
    "Architecture",
    "Key Capabilities",
    "Engineering Challenges",
    "Guardrails",
    "Learnings",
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
              href="/recruiter"
              className="hidden sm:inline-flex items-center h-9 px-4 rounded-[3px] border text-xs font-medium transition-colors"
              style={{ borderColor: "var(--studio-btn-border)" }}
            >
              Recruiter Brief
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
          {/* Animus Editorial Hero */}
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
                01 / CASE STUDY · {data.status}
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

            {/* Wide Living Studio Preview Banner */}
            <div
              className="mt-10 h-56 sm:h-72 w-full rounded-2xl overflow-hidden border print:hidden"
              style={{ borderColor: "var(--studio-rule)" }}
            >
              <StudioLiveReel variant="hit-ai" />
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
            <section id="problem" className="pt-6 border-t" style={{ borderColor: "var(--studio-rule)" }}>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] mb-2" style={{ color: "var(--studio-muted)" }}>
                01 / Context
              </p>
              <h2 className="text-2xl sm:text-3xl font-normal tracking-tight mb-4">Problem</h2>
              <p className="leading-relaxed" style={{ color: "var(--studio-ink-soft)" }}>
                {data.problem}
              </p>
            </section>

            <section id="goal" className="pt-6 border-t" style={{ borderColor: "var(--studio-rule)" }}>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] mb-2" style={{ color: "var(--studio-muted)" }}>
                02 / Objective
              </p>
              <h2 className="text-2xl sm:text-3xl font-normal tracking-tight mb-4">Goal</h2>
              <p className="leading-relaxed" style={{ color: "var(--studio-ink-soft)" }}>
                {data.goal}
              </p>
            </section>

            <section id="architecture" className="pt-6 border-t" style={{ borderColor: "var(--studio-rule)" }}>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] mb-2" style={{ color: "var(--studio-muted)" }}>
                03 / System Design
              </p>
              <h2 className="text-2xl sm:text-3xl font-normal tracking-tight mb-5">Architecture</h2>
              <p className="leading-relaxed mb-7" style={{ color: "var(--studio-ink-soft)" }}>
                {data.architecture?.description}
              </p>

              <div
                className="w-full rounded-2xl border p-6 sm:p-8 my-6 flex flex-col items-center justify-center gap-2"
                style={{
                  background: "var(--studio-partner-card)",
                  borderColor: "var(--studio-rule)",
                }}
              >
                {data.architecture?.flow.map((step, idx) => (
                  <div key={idx} className="flex flex-col items-center w-full">
                    <div
                      className="px-5 py-3 rounded-lg border text-sm font-medium text-center w-full max-w-[300px]"
                      style={{
                        background: "var(--studio-work-bg)",
                        borderColor: "var(--studio-rule)",
                      }}
                    >
                      {step}
                    </div>
                    {idx < (data.architecture?.flow.length || 0) - 1 && (
                      <div
                        className="h-5 border-l border-dashed my-1"
                        style={{ borderColor: "var(--studio-muted)" }}
                      />
                    )}
                  </div>
                ))}
              </div>

              <h3 className="text-xl font-medium mt-8 mb-4">Engineering Decisions</h3>
              <div className="grid grid-cols-1 gap-4">
                {data.engineeringDecisions?.map((decision, idx) => (
                  <div
                    key={idx}
                    className="p-5 sm:p-6 rounded-xl border"
                    style={{
                      background: "var(--studio-partner-card)",
                      borderColor: "var(--studio-rule)",
                    }}
                  >
                    <p className="text-[11px] font-mono mb-1.5" style={{ color: "var(--studio-muted)" }}>
                      DECISION 0{idx + 1}
                    </p>
                    <h4 className="font-medium text-lg mb-3" style={{ color: "var(--studio-eyebrow)" }}>
                      {decision.decision}
                    </h4>
                    <p className="text-[11px] font-mono mb-1" style={{ color: "var(--studio-muted)" }}>
                      WHY
                    </p>
                    <p className="text-sm leading-relaxed mb-3" style={{ color: "var(--studio-ink-soft)" }}>
                      {decision.why}
                    </p>
                    {decision.tradeoff && (
                      <>
                        <p className="text-[11px] font-mono mb-1" style={{ color: "var(--studio-muted)" }}>
                          TRADE-OFF
                        </p>
                        <p className="text-sm leading-relaxed" style={{ color: "var(--studio-ink-soft)" }}>
                          {decision.tradeoff}
                        </p>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </section>

            <section id="key-capabilities" className="pt-6 border-t" style={{ borderColor: "var(--studio-rule)" }}>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] mb-2" style={{ color: "var(--studio-muted)" }}>
                04 / Product Surface
              </p>
              <h2 className="text-2xl sm:text-3xl font-normal tracking-tight mb-6">Key Capabilities</h2>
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

            <section id="engineering-challenges" className="pt-6 border-t" style={{ borderColor: "var(--studio-rule)" }}>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] mb-2" style={{ color: "var(--studio-muted)" }}>
                05 / Hardening
              </p>
              <h2 className="text-2xl sm:text-3xl font-normal tracking-tight mb-6">Real Engineering Challenges</h2>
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
                      ISSUE 0{idx + 1}
                    </p>
                    <h3 className="font-medium text-lg mb-3">{challenge.title}</h3>
                    <p className="text-sm leading-relaxed mb-4" style={{ color: "var(--studio-ink-soft)" }}>
                      <strong className="font-medium" style={{ color: "var(--studio-ink)" }}>
                        Problem:{" "}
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
                        Resolution:
                      </strong>
                      {challenge.fix}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section id="guardrails" className="pt-6 border-t" style={{ borderColor: "var(--studio-rule)" }}>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] mb-2" style={{ color: "var(--studio-muted)" }}>
                06 / Safety &amp; QA
              </p>
              <h2 className="text-2xl sm:text-3xl font-normal tracking-tight mb-6">Guardrails &amp; Verification</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div
                  className="p-5 rounded-xl border"
                  style={{ background: "var(--studio-partner-card)", borderColor: "var(--studio-rule)" }}
                >
                  <h3 className="font-medium mb-3">Security &amp; Guardrails</h3>
                  <ul className="list-disc list-inside text-sm space-y-2" style={{ color: "var(--studio-ink-soft)" }}>
                    {data.security?.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div
                  className="p-5 rounded-xl border"
                  style={{ background: "var(--studio-partner-card)", borderColor: "var(--studio-rule)" }}
                >
                  <h3 className="font-medium mb-3">Testing &amp; Verification</h3>
                  <ul className="list-disc list-inside text-sm space-y-2" style={{ color: "var(--studio-ink-soft)" }}>
                    {data.verification?.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            <section id="learnings" className="pt-6 border-t" style={{ borderColor: "var(--studio-rule)" }}>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] mb-2" style={{ color: "var(--studio-muted)" }}>
                07 / Reflection
              </p>
              <h2 className="text-2xl sm:text-3xl font-normal tracking-tight mb-4">Learnings</h2>
              <ul className="list-disc list-inside space-y-2.5 leading-relaxed" style={{ color: "var(--studio-ink-soft)" }}>
                {data.learnings?.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </section>
          </article>

          {/* Animus Next-Project Showcase Card */}
          <div
            className="mt-20 pt-10 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-6 print:hidden"
            style={{ borderColor: "var(--studio-rule)" }}
          >
            <Link
              href="/#work"
              className="font-mono text-xs uppercase tracking-[0.12em] opacity-75 hover:opacity-100"
            >
              ← All Selected Work
            </Link>

            <Link
              href="/projects/emirs-galaxy"
              className="group p-5 rounded-2xl border flex items-center justify-between gap-6 min-w-[260px] hover:border-[#5d62fb] transition-colors"
              style={{
                background: "var(--studio-partner-card)",
                borderColor: "var(--studio-rule)",
              }}
            >
              <div>
                <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] mb-1" style={{ color: "var(--studio-muted)" }}>
                  Next Case Study
                </p>
                <p className="text-lg font-medium">Emir&apos;s Galaxy</p>
              </div>
              <span className="w-9 h-9 rounded-full bg-[#fedc5d] text-[#111215] flex items-center justify-center font-semibold group-hover:translate-x-1 transition-transform">
                →
              </span>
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
