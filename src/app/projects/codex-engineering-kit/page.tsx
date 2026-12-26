import Link from "next/link";
import { CursiveBrandMark } from "../../../components/Navbar";
import { ThemeToggle } from "../../../components/ThemeToggle";
import { pageMetadata } from "../../../lib/page-metadata";
import { codexKitJsonLd } from "../../../lib/structured-data";

const REPO = "https://github.com/aydemir0/codex-engineering-kit";

export const metadata = pageMetadata({
  title: "Codex Engineering Kit: Safer Codex CLI Workflows",
  description:
    "An open-source toolkit that adds guardrails, planning and verification to OpenAI Codex. How it works, how I tested it in 45 runs, and what it can't do.",
  path: "/projects/codex-engineering-kit",
});

const PARTS = [
  {
    title: "Guardrails before a command runs",
    text: "Hooks check a small set of risky actions before Codex runs them. They are a safety net, not a sandbox, and they don't replace Codex's own approvals.",
  },
  {
    title: "Verification that admits gaps",
    text: "The kit looks for the project's real tests. If it finds tests that weren't run, it reports the result as partial instead of showing a false green.",
  },
  {
    title: "Eight focused skills",
    text: "Planning, architecture, evaluation, verification, performance, backend, frontend and reviewed learning. The domain skills load only when a task needs them.",
  },
  {
    title: "Clean install and uninstall",
    text: "The installer records what it owns with file hashes. It refuses to overwrite files you changed and removes only its own files.",
  },
];

const RUNS = [
  { name: "A. Load every instruction up front", passed: 15 },
  { name: "B. Load a skill only when needed", passed: 15 },
  { name: "C. Hand the task to an isolated subagent", passed: 4 },
];

const FAQ = [
  {
    q: "Is this an official OpenAI product?",
    a: "No. It's an independent open-source project and isn't endorsed by OpenAI or Anthropic.",
  },
  {
    q: "Does it replace the Codex sandbox?",
    a: "No. Keep using Codex's sandbox and approval settings. The kit adds checks on top of them.",
  },
  {
    q: "Which systems does it support?",
    a: "The current beta setup targets Windows x64 with Codex CLI 0.173.0. Repository checks also run on Ubuntu and macOS, but that doesn't prove every Codex feature behaves the same there.",
  },
];

const rule = { borderColor: "var(--studio-rule)" };
const soft = { color: "var(--studio-ink-soft)" };
const card = { ...rule, background: "var(--studio-partner-card)" };
const h2 = "text-2xl sm:text-3xl font-normal tracking-tight mb-5";
const section = "pt-8 border-t";

export default function CodexEngineeringKitPage() {
  return (
    <div
      className="flex flex-col min-h-screen transition-colors duration-200"
      style={{ background: "var(--studio-hero-bg)", color: "var(--studio-ink)" }}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(codexKitJsonLd) }}
      />
      <header
        className="sticky top-0 z-50 w-full backdrop-blur-xl border-b print:hidden"
        style={{
          background: "color-mix(in srgb, var(--studio-hero-bg) 86%, transparent)",
          borderColor: "var(--studio-rule)",
        }}
      >
        <div className="mx-auto max-w-4xl px-4 sm:px-8 h-[4.5rem] flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 sm:gap-6">
            <Link href="/" aria-label="Muhammed Emir Aydın — home">
              <CursiveBrandMark className="h-7 w-auto" />
            </Link>
            <Link href="/#work" className="font-mono text-xs uppercase tracking-[0.12em]">
              ← Selected Work
            </Link>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main id="main-content" className="w-full max-w-4xl mx-auto px-4 sm:px-8 py-12 sm:py-20 space-y-14">
        <div>
          <p className="text-sm mb-4" style={{ color: "var(--studio-eyebrow)" }}>
            Open source · Windows beta
          </p>
          <h1 className="text-4xl sm:text-6xl font-normal tracking-[-0.025em] leading-[1.03] mb-5">
            Codex Engineering Kit
          </h1>
          <p className="text-lg sm:text-xl leading-relaxed" style={soft}>
            AI coding agents can write a lot of code quickly, and they can also be confidently
            wrong. I built this toolkit to make work with OpenAI Codex safer, easier to check and
            easier to undo.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href={REPO}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-3 rounded-[3px] bg-[#fedc5d] text-[#111215] border border-[#111215] text-sm font-semibold"
            >
              View on GitHub ↗
            </a>
            <a
              href={`${REPO}/blob/main/docs/quickstart.md`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-3 rounded-[3px] border text-sm font-medium"
              style={{ borderColor: "var(--studio-btn-border)" }}
            >
              Read the quickstart
            </a>
          </div>
        </div>

        <section className={section} style={rule}>
          <h2 className={h2}>What it adds to Codex</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {PARTS.map((part) => (
              <div key={part.title} className="p-5 rounded-[3px] border" style={card}>
                <h3 className="font-medium mb-2">{part.title}</h3>
                <p className="text-sm leading-relaxed" style={soft}>{part.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className={section} style={rule}>
          <h2 className={h2}>How I tested it, including what failed</h2>
          <p className="leading-relaxed mb-6" style={soft}>
            I compared three ways of giving Codex its instructions: five tasks, three repeats each,
            45 runs in total. I fixed the tasks before running them and never replaced a failed run.
          </p>
          <ul className="space-y-5">
            {RUNS.map((run) => (
              <li key={run.name}>
                <div className="flex justify-between gap-4 mb-2 text-sm sm:text-base">
                  <span>{run.name}</span>
                  <span className="shrink-0">{run.passed} of 15 passed</span>
                </div>
                <div className="h-2 rounded-[3px]" style={{ background: "var(--studio-rule)" }} aria-hidden="true">
                  <div
                    className="h-2 rounded-[3px]"
                    style={{ width: `${(run.passed / 15) * 100}%`, background: "var(--studio-eyebrow)" }}
                  />
                </div>
              </li>
            ))}
          </ul>
          <p className="leading-relaxed mt-6" style={soft}>
            The subagent approach failed 11 of its 15 runs: nine were missing required lifecycle
            evidence and two missed the quality requirements. The sample is small, so it
            describes these tasks only and doesn&apos;t prove that one approach is better in general.
          </p>
          <a
            href={`${REPO}/blob/main/docs/benchmark.md`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center min-h-[44px] mt-2 underline underline-offset-4"
          >
            Read the benchmark method ↗
          </a>
        </section>

        <section className={section} style={rule}>
          <h2 className={h2}>Try it</h2>
          <p className="leading-relaxed mb-4" style={soft}>
            You need Git, PowerShell 7+, Python 3.11+ and Node.js 22+. Start with a new, empty
            Codex profile and a test project.
          </p>
          <pre className="p-4 rounded-[3px] border overflow-x-auto text-sm" style={card} tabIndex={0}>
            <code>{`git clone ${REPO}.git\ncd codex-engineering-kit`}</code>
          </pre>
        </section>

        <section className={section} style={rule}>
          <h2 className={h2}>Common questions</h2>
          <dl className="space-y-6">
            {FAQ.map((item) => (
              <div key={item.q}>
                <dt className="font-medium mb-1">{item.q}</dt>
                <dd className="leading-relaxed" style={soft}>{item.a}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className={section} style={rule}>
          <h2 className={h2}>About the author</h2>
          <p className="leading-relaxed" style={soft}>
            I&apos;m Muhammed Emir Aydın, a final-year Computer Engineering student building AI
            products and developer tools. See my{" "}
            <Link href="/recruiter" className="underline underline-offset-4">experience and skills</Link>{" "}
            or the{" "}
            <Link href="/projects/hit-ai" className="underline underline-offset-4">Hit.AI case study</Link>.
          </p>
        </section>
      </main>
    </div>
  );
}
