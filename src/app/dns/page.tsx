import Link from "next/link";
import { CursiveBrandMark } from "../../components/Navbar";
import { CycleText } from "../../components/KineticTitle";
import { ThemeToggle } from "../../components/ThemeToggle";
import { pageMetadata } from "../../lib/page-metadata";

export const metadata = pageMetadata({
  title: "How DNS Connects a Domain to a Website | Muhammed Emir Aydın",
  description:
    "Engineering note explaining DNS resolvers, authoritative nameservers, CNAME records, and HTTPS.",
  path: "/dns",
  type: "article",
});

export default function DNSWalkthrough() {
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

      <main
        id="main-content"
        className="flex-1 flex flex-col w-full max-w-3xl mx-auto px-4 sm:px-8 py-14 sm:py-20"
        data-testid="dns-content"
      >
        <div className="mb-12">
          <p
            className="text-xs font-mono mb-3 tracking-[0.14em] uppercase"
            style={{ color: "var(--studio-eyebrow)" }}
          >
            Engineering Note · Networking
          </p>
          <h1 className="text-3xl sm:text-5xl font-normal tracking-[-0.025em] leading-[1.06]">
            <CycleText text="How DNS Connects a Domain to a Website" animate={false} />
            <span className="sr-only">How DNS Connects a Domain to a Website</span>
          </h1>
        </div>

        <article className="max-w-none space-y-6" style={{ color: "var(--studio-ink-soft)" }}>
          <p className="text-lg leading-relaxed" style={{ color: "var(--studio-ink)" }}>
            When you type a domain into your browser, a few fast steps happen behind the scenes to find the actual server hosting the website.
          </p>

          <section className="pt-5 border-t" style={{ borderColor: "var(--studio-rule)" }}>
            <h2 className="text-xl font-medium mb-3" style={{ color: "var(--studio-ink)" }}>
              1. The Browser and the Resolver
            </h2>
            <p className="leading-relaxed">
              First, your browser needs to know the IP address of the server. It asks a{" "}
              <strong style={{ color: "var(--studio-ink)" }}>DNS Resolver</strong> (usually provided by your internet service provider). The resolver acts like a librarian, searching the internet&apos;s address books for the right location.
            </p>
          </section>

          <section className="pt-5 border-t" style={{ borderColor: "var(--studio-rule)" }}>
            <h2 className="text-xl font-medium mb-3" style={{ color: "var(--studio-ink)" }}>
              2. Authoritative Nameservers
            </h2>
            <p className="leading-relaxed">
              The resolver traces the request down to the{" "}
              <strong style={{ color: "var(--studio-ink)" }}>Authoritative Nameserver</strong> for the domain. This nameserver holds the exact map for that specific domain. It looks at its configured{" "}
              <strong style={{ color: "var(--studio-ink)" }}>DNS Records</strong> to see where traffic should go.
            </p>
          </section>

          <section className="pt-5 border-t" style={{ borderColor: "var(--studio-rule)" }}>
            <h2 className="text-xl font-medium mb-3" style={{ color: "var(--studio-ink)" }}>
              3. DNS Records (Like CNAME)
            </h2>
            <p className="leading-relaxed">
              Often, modern hosting uses a <strong style={{ color: "var(--studio-ink)" }}>CNAME record</strong>. A CNAME does not contain the website itself; instead, it maps one hostname to another hostname. For example, it tells the nameserver, &quot;If someone looks for this custom domain, send them over to the hosting provider&apos;s default domain.&quot;
            </p>
          </section>

          <section className="pt-5 border-t" style={{ borderColor: "var(--studio-rule)" }}>
            <h2 className="text-xl font-medium mb-3" style={{ color: "var(--studio-ink)" }}>
              4. The Hosting Provider and HTTPS
            </h2>
            <p className="leading-relaxed">
              Once the browser finally gets the correct IP address from this lookup process, it makes a connection to the hosting provider&apos;s server. To ensure privacy and security, they establish an encrypted{" "}
              <strong style={{ color: "var(--studio-ink)" }}>HTTPS request</strong>. Finally, the hosting provider sends back the website response, and the page loads.
            </p>
          </section>

          <div
            className="mt-10 p-6 rounded-xl border text-sm leading-relaxed"
            style={{
              background: "var(--studio-partner-card)",
              borderColor: "var(--studio-rule)",
            }}
          >
            <p>
              <strong style={{ color: "var(--studio-ink)" }}>Note:</strong> For this portfolio, I currently use Vercel&apos;s hosted domain, so I do not need to configure a custom domain for this assignment. If I connect a custom domain later, DNS records will tell resolvers where that hostname should lead.
            </p>
          </div>
        </article>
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
