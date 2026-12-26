import fs from "node:fs";
import path_ from "node:path";
import { describe, expect, it } from "vitest";
import {
  ASK_EMIR_ENTRIES,
  ENTRY_BY_ID,
  OPENING_PATHS,
  ROLE_PROFILES,
  buildDraft,
  buildTeamSummary,
} from "../data/ask-emir";
import { TEASER_BY_SECTION } from "../lib/ask-emir/engine";

describe("Ask Emir — Content & target integrity", () => {
  const repoRoot = process.cwd();
  const homePageSource = fs.readFileSync(
    path_.join(repoRoot, "src/app/page.tsx"),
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
        const publicFile = path_.join(repoRoot, "public", cleanRel);
        const appPageTsx = path_.join(repoRoot, "src/app", cleanRel, "page.tsx");
        const exists = fs.existsSync(publicFile) || fs.existsSync(appPageTsx);
        expect(
          exists,
          `Internal target "${act.target}" on entry "${entry.id}" does not exist as public file or app route`
        ).toBe(true);
      }
    }
  });

  it("keeps answers short and gives every question a way to be reached", () => {
    const reachable = new Set([
      "summary",
      ...OPENING_PATHS.flatMap((p) => p.suggestions),
      ...ASK_EMIR_ENTRIES.flatMap((e) => e.next),
    ]);
    for (const entry of ASK_EMIR_ENTRIES) {
      expect(reachable.has(entry.id), `Unreachable: ${entry.id}`).toBe(true);
      for (const text of [entry.answer.en, entry.answer.tr]) {
        expect(text.split(/\s+/).length, entry.id).toBeLessThanOrEqual(60);
      }
    }
  });

  it("opening paths, teasers and role cards point to real questions, routes and files", () => {
    for (const path of OPENING_PATHS) {
      expect(path.reply.en && path.reply.tr).toBeTruthy();
      for (const id of path.suggestions) expect(ENTRY_BY_ID[id], id).toBeDefined();
    }
    for (const { target } of Object.values(TEASER_BY_SECTION)) {
      if (target !== "greeting") expect(ENTRY_BY_ID[target], target).toBeDefined();
    }
    for (const role of ROLE_PROFILES) {
      for (const proof of role.proofs) {
        if ("entryId" in proof) {
          expect(ENTRY_BY_ID[proof.entryId], proof.entryId).toBeDefined();
        } else if (proof.href.startsWith("/")) {
          const rel = proof.href.slice(1);
          expect(
            fs.existsSync(path_.join(repoRoot, "public", rel)) ||
              fs.existsSync(path_.join(repoRoot, "src/app", rel, "page.tsx")),
            proof.href
          ).toBe(true);
        }
      }
    }
  });

  it("builds complete drafts and team summaries in both languages", () => {
    expect(buildDraft("role", "en", { roleId: "ai" })).toContain("AI Engineer");
    expect(buildDraft("role", "tr", { roleId: "ai" })).toContain("Yapay Zekâ Mühendisi");
    expect(buildDraft("role", "en")).not.toMatch(/undefined|\{|\}/);
    expect(buildDraft("role", "tr", { roleId: "other" })).not.toMatch(/Başka bir rol/);
    expect(buildDraft("question", "tr", { question: "Kahve?" })).toContain("Kahve?");
    for (const role of ROLE_PROFILES) {
      for (const lang of ["en", "tr"] as const) {
        const text = buildTeamSummary(role.id, lang);
        expect(text).toContain("https://");
        expect(text).not.toMatch(/undefined/);
      }
    }
  });

  it("excludes private details", () => {
    const serialized = JSON.stringify([ASK_EMIR_ENTRIES, OPENING_PATHS, ROLE_PROFILES]);
    expect(serialized).not.toMatch(/11 (August|Ağustos)|\bB2\b/i);
    expect(serialized).not.toMatch(/sponsorship|visa sponsor|H-1B/i);
    expect(serialized).not.toMatch(/\bGPA\b|\+90\s*5/i);
  });
});
