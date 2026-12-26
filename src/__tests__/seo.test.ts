import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import sitemap from "../app/sitemap";
import { SITE_URL } from "../config/site";
import { pageMetadata } from "../lib/page-metadata";
import { profilePageJsonLd } from "../lib/structured-data";

describe("SEO", () => {
  it("lists only real pages in the sitemap, with a stable date", () => {
    const urls = sitemap().map((entry) => entry.url);
    expect(new Set(urls).size).toBe(urls.length);
    for (const entry of sitemap()) {
      const route = entry.url.replace(SITE_URL, "");
      expect(
        fs.existsSync(path.join(process.cwd(), "src/app", route, "page.tsx")),
        route
      ).toBe(true);
      expect(entry.lastModified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("gives each subpage its own share preview", () => {
    const meta = pageMetadata({ title: "T", description: "D", path: "/x" });
    expect(meta.openGraph).toMatchObject({ title: "T", description: "D", url: "/x" });
    expect(meta.alternates?.canonical).toBe("/x");
  });

  it("keeps private details out of the structured data", () => {
    const text = JSON.stringify(profilePageJsonLd);
    expect(text).toContain("AMD ROCm Certified Associate");
    expect(text).not.toMatch(/birthDate|telephone|address|visa/i);
  });
});
