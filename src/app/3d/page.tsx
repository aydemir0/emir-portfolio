import React from "react";
import Link from "next/link";
import { ThreeExperience } from "@/components/three/ThreeExperience";
import { CursiveBrandMark } from "@/components/Navbar";
import { CycleText } from "@/components/KineticTitle";
import { ThemeToggle } from "@/components/ThemeToggle";
import { pageMetadata } from "../../lib/page-metadata";

export const metadata = pageMetadata({
  title: "AI Skill Core - 3D Experience | Muhammed Emir Aydın",
  description:
    "A lightweight WebGL configurator built with React Three Fiber, capability detection, and reduced-motion fallbacks.",
  path: "/3d",
  type: "website",
});

export default function ThreeDPage() {
  return (
    <div
      className="flex flex-col min-h-screen transition-colors duration-200"
      style={{ background: "var(--studio-hero-bg)", color: "var(--studio-ink)" }}
    >
      <header
        className="sticky top-0 z-50 w-full backdrop-blur-xl border-b"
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
              ← Portfolio
            </Link>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main id="main-content" className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-8 pt-12 pb-16 space-y-8">
        <div>
          <p
            className="text-xs font-mono uppercase tracking-[0.14em] mb-3"
            style={{ color: "var(--studio-eyebrow)" }}
          >
            07 / Interactive WebGL Lab
          </p>
          <h1 className="text-4xl sm:text-5xl font-normal tracking-[-0.025em] leading-[1.05] mb-4">
            <CycleText text="AI Skill Core" animate={false} />
            <span className="sr-only">AI Skill Core</span>
          </h1>
          <p className="leading-relaxed max-w-2xl" style={{ color: "var(--studio-ink-soft)" }}>
            A procedural WebGL experience demonstrating interactive React Three Fiber integration, capability detection, and graceful fallback states. Rotate to inspect, or use the configurator below to alter its state.
          </p>
        </div>

        <ThreeExperience />
      </main>

      <footer
        className="border-t py-8 mt-auto"
        style={{ background: "var(--studio-footer-bg)", borderColor: "var(--studio-rule)" }}
      >
        <div
          className="max-w-5xl mx-auto px-4 sm:px-8 flex flex-wrap items-center justify-between gap-4 text-xs"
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
