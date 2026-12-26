import type { Metadata } from "next";

/**
 * Metadata for a subpage. Next.js replaces the whole openGraph object of the
 * parent layout, so every page needs its own title, URL and image; otherwise a
 * shared link shows the homepage preview.
 */
export function pageMetadata({
  title,
  description,
  path,
  type = "article",
}: {
  title: string;
  description: string;
  path: string;
  type?: "article" | "profile" | "website";
}): Metadata {
  const image = {
    url: "/opengraph-image",
    width: 1200,
    height: 630,
    alt: "Muhammed Emir Aydın - AI & Full-Stack Engineer",
  };
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      type,
      siteName: "Muhammed Emir Aydın",
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
