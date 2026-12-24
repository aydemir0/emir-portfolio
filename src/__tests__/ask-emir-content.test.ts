import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ASK_EMIR_ENTRIES } from "../data/ask-emir";

describe("Ask Emir — Content & target integrity", () => {
  const repoRoot = process.cwd();
  const homePageSource = fs.readFileSync(
    path.join(repoRoot, "src/app/page.tsx"),
    "utf8"
  );

  it("has unique IDs and non-empty EN/TR copy with no TODO markers", () => {
    const ids = new Set<string>();

    for (const entry of ASK_EMIR_ENTRIES) {
      expect(ids.has(entry.id), `Duplicate id: ${entry.id}`).toBe(false);
      ids.add(entry.id);

      expect(entry.question.en.trim().length).toBeGreaterThan(0);
      expect(entry.question.tr.trim().length).toBeGreaterThan(0);
      expect(entry.answer.en.trim().length).toBeGreaterThan(0);
      expect(entry.answer.tr.trim().length).toBeGreaterThan(0);

      if (entry.hook) {
        expect(entry.hook.en.trim().length).toBeGreaterThan(0);
        expect(entry.hook.tr.trim().length).toBeGreaterThan(0);
      }

      const fullBlob = JSON.stringify(entry);
      expect(fullBlob).not.toMatch(/\bTODO\b/i);
    }
  });

  it("every next reference points to an existing published entry and not itself", () => {
    const byId = new Map(ASK_EMIR_ENTRIES.map((e) => [e.id, e]));

    for (const entry of ASK_EMIR_ENTRIES) {
      expect(entry.next.length).toBeGreaterThan(0);
      for (const nextId of entry.next) {
        expect(nextId).not.toBe(entry.id);
        const target = byId.get(nextId);
        expect(
          target,
          `Entry "${entry.id}" references missing next id "${nextId}"`
        ).toBeDefined();
        expect(
          target?.status,
          `Entry "${entry.id}" references draft next id "${nextId}"`
        ).toBe("published");
      }
    }
  });

  it("uses at most 2 actions per entry, with existing internal routes, files, and section IDs", () => {
    for (const entry of ASK_EMIR_ENTRIES) {
      const actions = entry.actions ?? [];
      expect(
        actions.length,
        `Entry "${entry.id}" has more than 2 actions`
      ).toBeLessThanOrEqual(2);

      for (const act of actions) {
        expect(act.label.en.trim().length).toBeGreaterThan(0);
        expect(act.label.tr.trim().length).toBeGreaterThan(0);

        if (act.type === "compose") continue;

        if (act.type === "scroll") {
          expect(act.target.startsWith("#")).toBe(true);
          const secId = act.target.slice(1);
          expect(
            homePageSource.includes(`id="${secId}"`),
            `Missing section id="${secId}" in src/app/page.tsx`
          ).toBe(true);
          continue;
        }

        if (act.target.startsWith("http://") || act.target.startsWith("https://")) {
          continue;
        }

        expect(act.target.startsWith("/")).toBe(true);
        const cleanRel = act.target.replace(/^\//, "");
        const publicFile = path.join(repoRoot, "public", cleanRel);
        const appPageTsx = path.join(repoRoot, "src/app", cleanRel, "page.tsx");
        const exists = fs.existsSync(publicFile) || fs.existsSync(appPageTsx);
        expect(
          exists,
          `Internal target "${act.target}" on entry "${entry.id}" does not exist as public file or app route`
        ).toBe(true);
      }
    }
  });

  it("excludes private details and keeps the Guess Game false statement out of published entries", () => {
    const serialized = JSON.stringify(ASK_EMIR_ENTRIES);
    expect(serialized).not.toMatch(/million users|milyon kullanıcı/i);
    expect(serialized).not.toMatch(/sponsorship|visa sponsor|H-1B/i);
    expect(serialized).not.toMatch(/\bGPA\b|\+90\s*5/i);
  });
});
