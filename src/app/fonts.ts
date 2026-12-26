// Self-hosted fonts: builds never depend on a request to Google Fonts.
// Geist and Geist Mono are full files (they include Turkish characters);
// the accent fonts are Latin subsets used for English headings and the hero name.
import localFont from "next/font/local";

export const geistSans = localFont({
  src: "./fonts/Geist-Variable.woff2",
  variable: "--font-geist-sans",
  weight: "100 900",
  display: "swap",
});

export const geistMono = localFont({
  src: "./fonts/GeistMono-Variable.woff2",
  variable: "--font-geist-mono",
  weight: "100 900",
  display: "swap",
  adjustFontFallback: false,
});

export const loraItalic = localFont({
  src: "./fonts/lora-latin-400-italic.woff2",
  variable: "--font-lora",
  weight: "400",
  style: "italic",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

export const pixelify = localFont({
  src: "./fonts/pixelify-sans-latin-400-normal.woff2",
  variable: "--font-pixel",
  weight: "400",
  display: "swap",
});

export const instrumentSerif = localFont({
  src: "./fonts/instrument-serif-latin-400-italic.woff2",
  variable: "--font-instrument-serif",
  weight: "400",
  style: "italic",
  display: "swap",
  preload: false,
  adjustFontFallback: "Times New Roman",
});

export const unbounded = localFont({
  src: "./fonts/unbounded-latin-400-normal.woff2",
  variable: "--font-unbounded",
  weight: "400",
  display: "swap",
  preload: false,
});

export const caveat = localFont({
  src: "./fonts/caveat-latin-700-normal.woff2",
  variable: "--font-caveat",
  weight: "700",
  display: "swap",
  preload: false,
});

export const syne = localFont({
  src: "./fonts/syne-latin-700-normal.woff2",
  variable: "--font-syne",
  weight: "700",
  display: "swap",
  preload: false,
});

export const spaceMono = localFont({
  src: "./fonts/space-mono-latin-400-normal.woff2",
  variable: "--font-space-mono",
  weight: "400",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
});
