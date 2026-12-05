"use client";

import React, { useState } from "react";
import Link from "next/link";
import { LifecycleButton, LifecycleButtonOutcome } from "../../components/LifecycleButton";
import { CursiveBrandMark } from "../../components/Navbar";
import { CycleText } from "../../components/KineticTitle";
import { ThemeToggle } from "../../components/ThemeToggle";

export default function LifecycleButtonPage() {
  const [demoOutcome, setDemoOutcome] = useState<LifecycleButtonOutcome>("success");

  const runSimulation = async (): Promise<LifecycleButtonOutcome> => {
    const delay = Math.floor(Math.random() * (1400 - 900 + 1) + 900);
    return new Promise((resolve) => setTimeout(() => resolve(demoOutcome), delay));
  };

  return (
    <div
      className="flex flex-col min-h-screen relative transition-colors duration-200"
      style={{ background: "var(--studio-hero-bg)", color: "var(--studio-ink)" }}
    >
      <header
        className="sticky top-0 z-50 w-full backdrop-blur-xl border-b"
        style={{
          background: "color-mix(in srgb, var(--studio-hero-bg) 88%, transparent)",
          borderColor: "var(--studio-rule)",
        }}
      >
        <div className="mx-auto max-w-4xl px-4 sm:px-8 h-[4.5rem] flex items-center justify-between">
          <div className="flex items-center gap-4 sm:gap-6">
            <Link href="/" aria-label="Muhammed Emir Aydın — home" className="hover:opacity-80 transition-opacity">
              <CursiveBrandMark className="h-7 w-auto" />
            </Link>
            <Link
              href="/"
              className="font-mono text-xs uppercase tracking-[0.12em] opacity-75 hover:opacity-100 transition-opacity"
            >
              ← Portfolio
            </Link>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main id="main-content" className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-8 pt-14 pb-20 space-y-12">
        <section>
          <p
            className="text-xs font-mono uppercase tracking-[0.14em] mb-3"
            style={{ color: "var(--studio-eyebrow)" }}
          >
            Motion System · Interaction Study
          </p>
          <h1 className="text-3xl sm:text-5xl font-normal tracking-[-0.025em] leading-[1.06] mb-4">
            <CycleText text="A button should always explain what it's doing." animate={false} />
            <span className="sr-only">A button should always explain what it&apos;s doing.</span>
          </h1>
          <p className="text-base sm:text-lg leading-relaxed" style={{ color: "var(--studio-ink-soft)" }}>
            A small interaction study for the full lifecycle of an asynchronous action.
          </p>
        </section>

        <section
          className="p-6 sm:p-8 border rounded-2xl"
          style={{
            background: "var(--studio-partner-card)",
            borderColor: "var(--studio-rule)",
          }}
        >
          <div className="flex flex-col items-center text-center max-w-sm mx-auto">
            <h2 className="font-medium text-xl mb-2">Career Analysis</h2>
            <p className="text-sm mb-8" style={{ color: "var(--studio-muted)" }}>
              CV + Job Description
              <br />
              Ready for analysis
            </p>

            <LifecycleButton onRun={runSimulation} />

            <div className="mt-10 w-full pt-6 border-t" style={{ borderColor: "var(--studio-rule)" }}>
              <div className="text-xs font-mono uppercase tracking-[0.12em] mb-4" style={{ color: "var(--studio-muted)" }}>
                Demo Outcome Controls
              </div>
              <div className="flex gap-3 justify-center">
                <button
                  type="button"
                  onClick={() => setDemoOutcome("success")}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-[3px] border transition-colors cursor-pointer ${
                    demoOutcome === "success"
                      ? "bg-[#fedc5d] text-[#111215] border-[#111215]"
                      : "opacity-75 hover:opacity-100"
                  }`}
                  style={demoOutcome !== "success" ? { borderColor: "var(--studio-btn-border)" } : undefined}
                >
                  Force Success
                </button>
                <button
                  type="button"
                  onClick={() => setDemoOutcome("error")}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-[3px] border transition-colors cursor-pointer ${
                    demoOutcome === "error"
                      ? "bg-[#fd6a6b] text-[#111215] border-[#111215]"
                      : "opacity-75 hover:opacity-100"
                  }`}
                  style={demoOutcome !== "error" ? { borderColor: "var(--studio-btn-border)" } : undefined}
                >
                  Force Error
                </button>
              </div>
            </div>
          </div>
        </section>

        <section
          className="p-6 sm:p-8 border rounded-2xl flex flex-col items-center"
          style={{
            background: "var(--studio-partner-card)",
            borderColor: "var(--studio-rule)",
          }}
        >
          <h2 className="font-medium text-lg mb-6">Disabled State</h2>
          <LifecycleButton disabled />
        </section>

        <section
          className="p-6 border rounded-2xl font-mono text-sm"
          style={{
            background: "var(--studio-partner-card)",
            borderColor: "var(--studio-rule)",
            color: "var(--studio-muted)",
          }}
        >
          <h3 className="font-medium mb-3" style={{ color: "var(--studio-ink)" }}>
            Lifecycle
          </h3>
          <p>Idle → Loading → Success</p>
          <p className="pl-16">↘ Error → Retry</p>
        </section>

        <section className="max-w-none space-y-3 pt-4 border-t" style={{ borderColor: "var(--studio-rule)" }}>
          <h3 className="text-xl font-medium">Why these motion choices?</h3>
          <p className="leading-relaxed" style={{ color: "var(--studio-ink-soft)" }}>
            The interaction uses short 160–240ms transitions so hover and press feedback feels immediate while state changes remain readable. Ease-out is used for elements entering the interface because it responds quickly and settles smoothly. Animation is limited primarily to transform and opacity to avoid layout work, and reduced-motion users receive the same state feedback without the movement.
          </p>
        </section>

        <section className="max-w-none space-y-3 pt-4 border-t" style={{ borderColor: "var(--studio-rule)" }}>
          <h3 className="text-xl font-medium">Accessibility</h3>
          <ul className="list-disc list-inside space-y-1.5" style={{ color: "var(--studio-ink-soft)" }}>
            <li>Keyboard accessible with visible focus rings</li>
            <li>Respects prefers-reduced-motion</li>
            <li>Uses aria-busy during loading</li>
            <li>Interruptible state transitions</li>
            <li>Screen reader announcements via polite aria-live region</li>
          </ul>
        </section>
      </main>

      <footer
        className="border-t py-8 mt-auto"
        style={{ background: "var(--studio-footer-bg)", borderColor: "var(--studio-rule)" }}
      >
        <div
          className="max-w-4xl mx-auto px-4 sm:px-8 flex flex-wrap items-center justify-between gap-4 text-xs"
          style={{ color: "var(--studio-muted)" }}
        >
          <span>© Muhammed Emir Aydın 2026</span>
          <Link href="/#contact" className="font-mono uppercase tracking-[0.12em]" style={{ color: "var(--studio-ink)" }}>
            Say Hello! →
          </Link>
        </div>
      </footer>
    </div>
  );
}
