import Link from "next/link";
import { Navbar } from "../components/Navbar";

export default function NotFound() {
  return (
    <div
      className="flex flex-col min-h-screen transition-colors duration-200"
      style={{ background: "var(--studio-hero-bg)", color: "var(--studio-ink)" }}
    >
      <Navbar isHomePage={false} />
      <main id="main-content" className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <p
          className="font-mono text-xs uppercase tracking-[0.2em] mb-4"
          style={{ color: "var(--studio-eyebrow)" }}
        >
          404 / Route Not Found
        </p>
        <h1 className="text-7xl sm:text-9xl font-normal tracking-[-0.03em] leading-none mb-5">
          <span>4</span>
          <em style={{ fontFamily: "var(--font-lora), Georgia, serif", fontStyle: "italic" }}>
            0
          </em>
          <span>4</span>
        </h1>
        <p className="text-base sm:text-lg mb-8 max-w-md" style={{ color: "var(--studio-muted)" }}>
          The page you are looking for does not exist or has moved to another studio stage.
        </p>
        <div className="flex flex-wrap justify-center gap-3.5">
          <Link
            href="/"
            className="px-6 py-3 rounded-[3px] bg-[#fedc5d] text-[#111215] border border-[#111215] text-sm font-semibold hover:opacity-90 transition-opacity"
          >
            Back to portfolio
          </Link>
          <Link
            href="/#work"
            className="px-6 py-3 rounded-[3px] border text-sm font-medium hover:opacity-80 transition-opacity"
            style={{ borderColor: "var(--studio-btn-border)" }}
          >
            Selected Work
          </Link>
        </div>
      </main>
    </div>
  );
}
