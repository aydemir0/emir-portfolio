import type { Metadata, Viewport } from "next";
import {
  caveat,
  geistMono,
  geistSans,
  instrumentSerif,
  loraItalic,
  pixelify,
  spaceMono,
  syne,
  unbounded,
} from "./fonts";
import "./globals.css";
import { ThemeProvider } from "../components/ThemeProvider";
import { PageTransitionBar } from "../components/PageTransitionBar";
import { AskEmirProvider } from "../components/ask-emir/AskEmirProvider";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { SITE_URL } from "../config/site";
import { websiteJsonLd } from "../lib/structured-data";

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2f2ee" },
    { media: "(prefers-color-scheme: dark)", color: "#17181c" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Muhammed Emir Aydın | AI & Full-Stack Engineer",
  description:
    "Software and AI engineer in Türkiye, open to internships and junior roles. Try my AI career assistant, explore open-source tools and get in touch.",
  alternates: {
    canonical: "/",
  },
  verification: {
    google: "XigO3CjWiPjA8kAsnXCfgytA9y0-wtIZkUxfUoWYruE",
  },
  openGraph: {
    title: "Muhammed Emir Aydın | AI & Full-Stack Engineer",
    description:
      "Software and AI engineer in Türkiye, open to internships and junior roles. Try my AI career assistant and explore my open-source tools.",
    type: "website",
    url: SITE_URL,
    siteName: "Muhammed Emir Aydın",
  },
  twitter: {
    card: "summary_large_image",
    title: "Muhammed Emir Aydın | AI & Full-Stack Engineer",
    description:
      "Software and AI engineer in Türkiye, open to internships and junior roles. Try my AI career assistant and explore my open-source tools.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${loraItalic.variable} ${pixelify.variable} ${instrumentSerif.variable} ${unbounded.variable} ${caveat.variable} ${syne.variable} ${spaceMono.variable} antialiased h-full`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-background text-foreground font-sans selection:bg-accent/30 selection:text-foreground">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:bg-accent focus:text-white dark:focus:text-slate-900 focus:font-mono focus:text-xs focus:tracking-wider focus:uppercase focus:rounded"
        >
          Skip to main content
        </a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
        <ThemeProvider attribute="data-theme" defaultTheme="dark" enableSystem={false}>
          <AskEmirProvider>
            <PageTransitionBar />
            {children}
          </AskEmirProvider>
        </ThemeProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
