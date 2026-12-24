import type { Metadata, Viewport } from "next";
import {
  Caveat,
  Geist,
  Geist_Mono,
  Instrument_Serif,
  Lora,
  Pixelify_Sans,
  Space_Mono,
  Syne,
  Unbounded,
} from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "../components/ThemeProvider";
import { PageTransitionBar } from "../components/PageTransitionBar";
import { AskEmirProvider } from "../components/ask-emir/AskEmirProvider";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { SITE_URL } from "../config/site";
import { profile } from "../data/profile";

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Muhammed Emir Aydın",
  alternateName: profile.name,
  jobTitle: profile.title,
  url: SITE_URL,
  email: profile.socials.email,
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: "Kütahya Dumlupınar University",
  },
  sameAs: [profile.socials.github, profile.socials.linkedin],
  knowsAbout: [
    "Artificial Intelligence Engineering",
    "Full-Stack Web Development",
    "Next.js",
    "TypeScript",
    "Flutter",
    "Interactive 3D Systems",
  ],
};

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const loraItalic = Lora({
  variable: "--font-lora",
  subsets: ["latin"],
  style: ["italic"],
  weight: ["400"],
  display: "swap",
});

const pixelify = Pixelify_Sans({
  variable: "--font-pixel",
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  style: ["italic"],
  weight: ["400"],
  display: "swap",
  preload: false,
});

const unbounded = Unbounded({
  variable: "--font-unbounded",
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
  preload: false,
});

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  weight: ["700"],
  display: "swap",
  preload: false,
});

const syne = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
  weight: ["700"],
  display: "swap",
  preload: false,
});

const spaceMono = Space_Mono({
  variable: "--font-space-mono",
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
  preload: false,
});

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
    "4th-year Computer Engineering student at Kütahya Dumlupınar University. Builds end-to-end AI, web, and mobile systems. Founder of Nef Ajans. Selected engineering work and case studies.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Muhammed Emir Aydın | AI & Full-Stack Engineer",
    description:
      "4th-year Computer Engineering student at Kütahya Dumlupınar University. Builds end-to-end AI, web, and mobile systems.",
    type: "website",
    url: SITE_URL,
    siteName: "Muhammed Emir Aydın",
  },
  twitter: {
    card: "summary_large_image",
    title: "Muhammed Emir Aydın | AI & Full-Stack Engineer",
    description:
      "4th-year Computer Engineering student at Kütahya Dumlupınar University. Builds end-to-end AI, web, and mobile systems.",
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
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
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
