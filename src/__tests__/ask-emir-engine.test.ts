import { describe, expect, it } from "vitest";
import { ASK_EMIR_ENTRIES } from "../data/ask-emir";
import {
  INITIAL_INVITE_STATE,
  dismissInvite,
  evaluateInvite,
  getFollowUpSuggestions,
  normalizeSearchText,
  resolveTeaserForSection,
  searchEntries,
} from "../lib/ask-emir/engine";

describe("Ask Emir — Pure Engine", () => {
  it("normalizes Turkish dotted/dotless I (İ, I, ı) without U+0307 combining-dot mismatch", () => {
    const variants = ["İngilizce", "INGILIZCE", "ingilizce", "ıngılızce"];
    const normalized = variants.map(normalizeSearchText);
    expect(new Set(normalized).size).toBe(1);
    expect(normalized[0]).toBe("ingilizce");

    const baselineIds = searchEntries("ingilizce", ASK_EMIR_ENTRIES).map(
      (e) => e.id
    );
    expect(baselineIds.length).toBeGreaterThan(0);
    expect(baselineIds).toContain("languages");

    for (const v of variants) {
      const ids = searchEntries(v, ASK_EMIR_ENTRIES).map((e) => e.id);
      expect(ids).toEqual(baselineIds);
    }
  });

  it("understands questions typed the way people write them", () => {
    const top = (q: string) => searchEntries(q, ASK_EMIR_ENTRIES)[0]?.id;
    expect(top("kaç yaşındasın")).toBe("age");
    expect(top("sen nerede okuyorsun")).toBe("studies");
    expect(top("hangi okul")).toBe("studies");
    expect(top("where do you study?")).toBe("studies");
    expect(top("How old are you")).toBe("age");
    expect(top("cv")).toBe("cv");
    expect(top("staj")).toBeDefined();
    expect(top("hobilerin neler")).toBe("hobbies");
    expect(top("nasıl ulaşabilirim")).toBe("contact");
  });

  it("matches Turkish diacritics (ş/s, ğ/g, ü/u, ö/o, ç/c) and returns empty array on no match", () => {
    const withChars = searchEntries("endüstriyel zürafa", ASK_EMIR_ENTRIES);
    const asciiOnly = searchEntries("endustriyel", ASK_EMIR_ENTRIES);
    expect(asciiOnly.map((e) => e.id)).toContain("sba");
    expect(withChars).toEqual([]);

    const unanswerable = searchEntries(
      "quantum blockchain kubernetes salary",
      ASK_EMIR_ENTRIES
    );
    expect(unanswerable).toEqual([]);
  });

  it("returns non-repeating follow-ups with featured questions from other categories and never dead-ends across all questions", () => {
    const published = ASK_EMIR_ENTRIES.filter((e) => e.status === "published");
    const asked = new Set<string>();
    let current = published[0].id;

    for (let step = 0; step < published.length; step++) {
      asked.add(current);
      const suggestions = getFollowUpSuggestions(
        current,
        asked,
        ASK_EMIR_ENTRIES
      );
      const suggestionIds = suggestions.map((s) => s.id);

      // No duplicates and no already-asked questions
      expect(new Set(suggestionIds).size).toBe(suggestionIds.length);
      for (const id of suggestionIds) {
        expect(asked.has(id)).toBe(false);
      }

      const remainingCount = published.length - asked.size;
      if (remainingCount > 0) {
        // Never dead-end while any published question remains unasked
        expect(suggestions.length).toBeGreaterThan(0);
        expect(suggestions.length).toBeLessThanOrEqual(
          Math.min(3, remainingCount)
        );
        current = suggestions[0].id;
      } else {
        expect(suggestions).toEqual([]);
      }
    }
  });

  it("enforces invitation limits: max 2 unprompted, never 2 in a row, 3-question cooldown after dismiss, and built-in role-match/no-match blocking consecutive invite", () => {
    let st = INITIAL_INVITE_STATE;

    // Role Match has its own built-in CTA -> no extra invite, AND sets lastTurnHadInvite = true
    const afterRoleMatch = evaluateInvite(st, { type: "role-match" });
    expect(afterRoleMatch.kind).toBe("none");
    expect(afterRoleMatch.nextState.lastTurnHadInvite).toBe(true);
    st = afterRoleMatch.nextState;

    // Immediately opening a high-intent entry right after Role Match MUST NOT show a second invite in a row
    const blockedConsecutive = evaluateInvite(st, {
      type: "entry",
      entryId: "availability",
    });
    expect(blockedConsecutive.kind).toBe("none");
    st = blockedConsecutive.nextState;

    // Next high-intent entry CAN trigger invite #1
    const invite1 = evaluateInvite(st, {
      type: "entry",
      entryId: "looking-for",
    });
    expect(invite1.kind).toBe("direct-contact");
    expect(invite1.nextState.unpromptedShown).toBe(1);
    st = dismissInvite(invite1.nextState); // dismissed at answeredCount = 2

    // Wait at least 3 more questions after dismissal: Q3 (diff=1) and Q4 (diff=2, even though answeredCount===4!) must NOT invite
    const q3 = evaluateInvite(st, { type: "entry", entryId: "who" });
    expect(q3.kind).toBe("none");
    const q4 = evaluateInvite(q3.nextState, { type: "entry", entryId: "cv" });
    expect(q4.kind).toBe("none");

    // Q5 (diff = 5 - 2 = 3 >= 3) on high-intent entry triggers invite #2
    const q5 = evaluateInvite(q4.nextState, {
      type: "entry",
      entryId: "work-details",
    });
    expect(q5.kind).toBe("direct-contact");
    expect(q5.nextState.unpromptedShown).toBe(2);
    st = q5.nextState;

    // Visitor clicking "Write to Emir" manually never changes unpromptedShown
    const manual = evaluateInvite(st, { type: "manual-write" });
    expect(manual.kind).toBe("none");
    expect(manual.nextState.unpromptedShown).toBe(2);

    // Cap of 2 reached -> no further unprompted invites in session
    const q6 = evaluateInvite(st, { type: "entry", entryId: "who" });
    const q7 = evaluateInvite(q6.nextState, {
      type: "entry",
      entryId: "availability",
    });
    expect(q7.kind).toBe("none");
  });

  it("triggers turn-around question on 4th answered entry when no prior dismissal blocks it", () => {
    let st = INITIAL_INVITE_STATE;
    for (const id of ["who", "studies", "stack"]) {
      const res = evaluateInvite(st, { type: "entry", entryId: id });
      expect(res.kind).toBe("none");
      st = res.nextState;
    }
    const fourth = evaluateInvite(st, { type: "entry", entryId: "testing" });
    expect(fourth.kind).toBe("turn-around");
    expect(fourth.nextState.unpromptedShown).toBe(1);
  });

  it("maps section IDs to expected curiosity teasers", () => {
    expect(resolveTeaserForSection(null).target).toBe("greeting");
    expect(resolveTeaserForSection("hero").target).toBe("greeting");
    expect(resolveTeaserForSection("work").target).toBe("best-project");
    expect(resolveTeaserForSection("skills-map").target).toBe("strengths");
    expect(resolveTeaserForSection("experience").target).toBe("experience");
  });
});
