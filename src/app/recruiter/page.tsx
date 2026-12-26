import Link from "next/link";
import { profile } from "../../data/profile";
import { experience } from "../../data/experience";
import { projects } from "../../data/projects";
import { CursiveBrandMark } from "../../components/Navbar";
import { ThemeToggle } from "../../components/ThemeToggle";
import { pageMetadata } from "../../lib/page-metadata";

export const metadata = pageMetadata({
  title: "Hire Muhammed Emir Aydın | Software & AI Engineer",
  description:
    "One-page overview for recruiters: experience, projects, skills, certifications and CV of Muhammed Emir Aydın, graduating in June 2027.",
  path: "/recruiter",
  type: "profile",
});

export default function RecruiterPage() {
  const topProjects = projects.filter((p) => p.level === 1 || p.level === 2).slice(0, 6);

  return (
    <div
      className="min-h-screen transition-colors duration-200 print:bg-white print:text-black"
      style={{ background: "var(--studio-hero-bg)", color: "var(--studio-ink)" }}
    >
      <header
        className="sticky top-0 z-50 w-full backdrop-blur-xl border-b print:hidden"
        style={{
          background: "color-mix(in srgb, var(--studio-hero-bg) 88%, transparent)",
          borderColor: "var(--studio-rule)",
        }}
      >
        <div className="mx-auto max-w-5xl px-4 sm:px-8 h-[4.5rem] flex items-center justify-between">
          <div className="flex items-center gap-4 sm:gap-6">
            <Link href="/" aria-label="Muhammed Emir Aydın — home" className="hover:opacity-80 transition-opacity">
              <CursiveBrandMark className="h-7 w-auto" />
            </Link>
            <Link
              href="/"
              className="font-mono text-xs uppercase tracking-[0.12em] opacity-75 hover:opacity-100 transition-opacity"
            >
              ← Full Portfolio
            </Link>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main id="main-content" className="px-4 sm:px-8 py-10 sm:py-16 max-w-5xl mx-auto print:p-0">
        {/* Fast-Scan Studio Executive Header */}
        <div
          className="mb-12 pb-10 border-b print:border-gray-300"
          style={{ borderColor: "var(--studio-rule)" }}
        >
          <p
            className="font-mono text-[11px] uppercase tracking-[0.16em] mb-3 print:hidden"
            style={{ color: "var(--studio-eyebrow)" }}
          >
            00 / EXECUTIVE BRIEF · FAST REVIEW
          </p>
          <h1 className="text-4xl sm:text-6xl font-normal tracking-[-0.025em] mb-2">
            {profile.name}
          </h1>
          <h2
            className="text-lg sm:text-xl font-normal mb-6 print:text-gray-600"
            style={{ color: "var(--studio-muted)" }}
          >
            {profile.title}
          </h2>

          <div
            className="inline-flex items-center gap-2.5 px-4 py-2 rounded-[3px] border text-sm mb-7 print:border-gray-300 print:bg-transparent print:text-black"
            style={{
              background: "var(--studio-partner-card)",
              borderColor: "var(--studio-rule)",
              color: "var(--studio-ink)",
            }}
          >
            <span className="w-2 h-2 rounded-full bg-[#4ade80] shrink-0 print:hidden" />
            <span>{profile.availability}</span>
          </div>

          <div className="flex flex-wrap gap-3 mt-1 print:hidden">
            <a
              href={profile.socials.cv}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 rounded-[3px] bg-[#fedc5d] text-[#111215] border border-[#111215] text-sm font-semibold hover:opacity-90 transition-opacity"
            >
              View CV
            </a>
            <a
              href={profile.socials.calendar}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 rounded-[3px] border text-sm font-medium hover:opacity-80 transition-opacity"
              style={{ borderColor: "var(--studio-btn-border)" }}
            >
              Schedule a Call ↗
            </a>
            <a
              href={profile.socials.github}
              target="_blank"
              rel="noreferrer"
              className="px-5 py-2.5 rounded-[3px] border text-sm font-medium hover:opacity-80 transition-opacity"
              style={{ borderColor: "var(--studio-btn-border)" }}
            >
              GitHub
            </a>
            <a
              href={profile.socials.linkedin}
              target="_blank"
              rel="noreferrer"
              className="px-5 py-2.5 rounded-[3px] border text-sm font-medium hover:opacity-80 transition-opacity"
              style={{ borderColor: "var(--studio-btn-border)" }}
            >
              LinkedIn
            </a>
            <a
              href={`mailto:${profile.socials.email}`}
              className="px-5 py-2.5 rounded-[3px] border text-sm font-medium hover:opacity-80 transition-opacity"
              style={{ borderColor: "var(--studio-btn-border)" }}
            >
              Email
            </a>
          </div>

          <div className="hidden print:block text-sm text-gray-600 space-y-1 mt-4">
            <p>Portfolio: https://muhammed-emir-aydin.is-a.dev</p>
            <p>Email: {profile.socials.email}</p>
            <p>GitHub: github.com/aydemir0</p>
            <p>LinkedIn: linkedin.com/in/muhammed-emir-aydın-305423200</p>
          </div>
        </div>

        {/* 01 / Snapshot */}
        <section className="mb-14">
          <h3
            className="text-xs font-mono uppercase tracking-[0.14em] mb-5 print:text-gray-500"
            style={{ color: "var(--studio-eyebrow)" }}
          >
            01 / Quick Profile
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { k: "Role", v: `${profile.education.degree} student (${profile.education.year})` },
              { k: "Education", v: `${profile.education.university} (Expected 2027)` },
              { k: "Background", v: "Technical Founder & Full-Stack Developer" },
              { k: "Current Focus", v: "Applied AI systems, full-stack web & mobile" },
            ].map((row) => (
              <div
                key={row.k}
                className="p-4 rounded-xl border print:border-gray-300"
                style={{
                  background: "var(--studio-partner-card)",
                  borderColor: "var(--studio-rule)",
                }}
              >
                <span className="block font-mono text-[11px] uppercase mb-1" style={{ color: "var(--studio-muted)" }}>
                  {row.k}
                </span>
                <span className="text-sm sm:text-base font-medium">{row.v}</span>
              </div>
            ))}
          </div>
        </section>

        {/* 02 / Featured Proof (Projects Strictly Separated) */}
        <section className="mb-14">
          <h3
            className="text-xs font-mono uppercase tracking-[0.14em] mb-5 print:text-gray-500"
            style={{ color: "var(--studio-eyebrow)" }}
          >
            02 / Selected Engineering Projects
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 print:grid-cols-1 print:gap-4">
            {topProjects.map((p, i) => (
              <div
                key={p.title}
                className="p-5 sm:p-6 rounded-2xl border flex flex-col justify-between print:border-gray-300 print:bg-transparent"
                style={{
                  background: "var(--studio-partner-card)",
                  borderColor: "var(--studio-rule)",
                }}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h4 className="font-medium text-lg">
                      0{i + 1}. {p.title}
                    </h4>
                    <span className="text-[11px] font-mono shrink-0" style={{ color: "var(--studio-eyebrow)" }}>
                      {p.status}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed mb-4 print:text-gray-600" style={{ color: "var(--studio-ink-soft)" }}>
                    {p.description}
                  </p>
                </div>
                <div>
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {p.stack.map((tech) => (
                      <span
                        key={tech}
                        className="px-2.5 py-0.5 text-xs font-mono rounded-[3px] border print:border-gray-300"
                        style={{
                          background: "var(--studio-work-bg)",
                          borderColor: "var(--studio-rule)",
                          color: "var(--studio-muted)",
                        }}
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                  {p.links.length > 0 && (
                    <div
                      className="flex flex-wrap gap-4 pt-3 border-t text-xs font-mono print:hidden"
                      style={{ borderColor: "var(--studio-rule)" }}
                    >
                      {p.links.map((link) =>
                        link.external ? (
                          <a
                            key={link.label}
                            href={link.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:underline"
                            style={{ color: "var(--studio-eyebrow)" }}
                          >
                            {link.label} ↗
                          </a>
                        ) : (
                          <Link
                            key={link.label}
                            href={link.href}
                            className="hover:underline"
                            style={{ color: "var(--studio-eyebrow)" }}
                          >
                            {link.label} →
                          </Link>
                        )
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 03 / Experience & Internships */}
        <section className="mb-14">
          <h3
            className="text-xs font-mono uppercase tracking-[0.14em] mb-5 print:text-gray-500"
            style={{ color: "var(--studio-eyebrow)" }}
          >
            03 / Experience &amp; Internships
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {experience.map((exp) => (
              <div
                key={exp.company}
                className="p-5 sm:p-6 rounded-2xl border print:border-gray-300"
                style={{
                  background: "var(--studio-partner-card)",
                  borderColor: "var(--studio-rule)",
                }}
              >
                <span className="block font-mono text-[10.5px] uppercase tracking-[0.12em] mb-1" style={{ color: "var(--studio-eyebrow)" }}>
                  {exp.kind}
                </span>
                <h4 className="font-medium text-lg">
                  {exp.company}{" "}
                  <span className="text-xs font-mono ml-1.5" style={{ color: "var(--studio-muted)" }}>
                    {exp.date}
                  </span>
                </h4>
                <p className="text-xs mb-3 print:text-black" style={{ color: "var(--studio-muted)" }}>
                  {exp.role}
                </p>
                <ul className="list-disc list-inside text-sm space-y-1.5 print:text-gray-600" style={{ color: "var(--studio-ink-soft)" }}>
                  {exp.points.map((pt, i) => (
                    <li key={i}>{pt}</li>
                  ))}
                </ul>
                {exp.note && (
                  <p
                    className="mt-3 pt-3 border-t text-xs font-semibold print:border-gray-300 print:text-black"
                    style={{
                      borderColor: "var(--studio-rule)",
                      color: "var(--studio-eyebrow)",
                    }}
                  >
                    {exp.note}
                  </p>
                )}
                {exp.certificates && exp.certificates.length > 0 && (
                  <div className="mt-2 space-y-1 text-xs">
                    {exp.certificates.map((cert) => (
                      <div
                        key={cert.id}
                        className="flex flex-wrap items-center justify-between gap-2"
                      >
                        <a
                          href={cert.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[44px] inline-flex items-center font-medium underline underline-offset-2 hover:opacity-85 print:min-h-0 print:text-black"
                          style={{ color: "var(--studio-ink)" }}
                        >
                          {cert.track} (PDF) ↗
                        </a>
                        <code
                          className="font-mono text-xs print:text-gray-700"
                          style={{ color: "var(--studio-muted)" }}
                        >
                          {cert.id}
                        </code>
                      </div>
                    ))}
                    {exp.verifyUrl && (
                      <div className="print:hidden">
                        <a
                          href={exp.verifyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[44px] inline-flex items-center font-mono text-xs font-semibold uppercase tracking-[0.06em] hover:underline"
                          style={{ color: "var(--studio-eyebrow)" }}
                        >
                          Verify ↗
                        </a>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* 04 / Core Technical Stack */}
        <section className="mb-8">
          <h3
            className="text-xs font-mono uppercase tracking-[0.14em] mb-4 print:text-gray-500"
            style={{ color: "var(--studio-eyebrow)" }}
          >
            04 / Core Skills
          </h3>
          <div className="flex flex-wrap gap-2 print:gap-1">
            {[
              ...profile.skills.languages,
              ...profile.skills.web,
              ...profile.skills.ai,
              ...profile.skills.gpu,
              ...profile.skills.mobile,
              ...profile.skills.testing,
            ].map((skill) => (
              <span
                key={skill}
                className="px-3 py-1.5 rounded-[3px] border text-xs sm:text-sm print:border-gray-300 print:bg-transparent"
                style={{
                  background: "var(--studio-partner-card)",
                  borderColor: "var(--studio-rule)",
                }}
              >
                {skill}
              </span>
            ))}
          </div>
        </section>

        {/* 05 / Certifications & Training */}
        <section className="mb-8">
          <h3
            className="text-xs font-mono uppercase tracking-[0.14em] mb-4 print:text-gray-500"
            style={{ color: "var(--studio-eyebrow)" }}
          >
            05 / Certifications &amp; Training
          </h3>
          <ul className="grid gap-3 sm:grid-cols-2">
            {profile.learning.map((item) => (
              <li
                key={item.name}
                className="p-4 rounded-[3px] border text-sm print:border-gray-300 print:bg-transparent"
                style={{
                  background: "var(--studio-partner-card)",
                  borderColor: "var(--studio-rule)",
                }}
              >
                <strong className="block font-medium">{item.name}</strong>
                <span style={{ color: "var(--studio-muted)" }}>{item.detail}</span>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
