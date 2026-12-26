import type { Entry } from "../../data/ask-emir";

export type TeaserTarget = "greeting" | "best-project" | "strengths" | "experience";

export interface TeaserSpec {
  target: TeaserTarget;
  text: { en: string; tr: string };
}

export const TEASER_BY_SECTION: Record<"default" | "work" | "skills-map" | "experience", TeaserSpec> = {
  default: {
    target: "greeting",
    text: {
      en: "Curious about me? School, projects, experience: just ask.",
      tr: "Beni merak mı ettin? Okulum, projelerim, deneyimim: buradan sor.",
    },
  },
  work: {
    target: "best-project",
    text: {
      en: "Not sure which project to open first? I can help.",
      tr: "Önce hangi projeye bakacağına karar veremedin mi? Yardım edeyim.",
    },
  },
  "skills-map": {
    target: "strengths",
    text: {
      en: "Want the short version of what I'm good at?",
      tr: "Hangi konularda iyi olduğumu kısaca anlatayım mı?",
    },
  },
  experience: {
    target: "experience",
    text: {
      en: "Want a quick summary of my experience?",
      tr: "Deneyimlerimi kısaca özetleyeyim mi?",
    },
  },
};

export function resolveTeaserForSection(sectionId: string | null | undefined): TeaserSpec {
  if (sectionId === "work") return TEASER_BY_SECTION.work;
  if (sectionId === "skills-map" || sectionId === "skills") {
    return TEASER_BY_SECTION["skills-map"];
  }
  if (sectionId === "experience") return TEASER_BY_SECTION.experience;
  return TEASER_BY_SECTION.default;
}

const TURKISH_CHAR_MAP: Record<string, string> = {
  İ: "i",
  I: "i",
  ı: "i",
  Ş: "s",
  ş: "s",
  Ğ: "g",
  ğ: "g",
  Ü: "u",
  ü: "u",
  Ö: "o",
  ö: "o",
  Ç: "c",
  ç: "c",
};

/**
 * Normalizes English and Turkish text for tolerant local search.
 * Maps İ, I and ı BEFORE lowercasing so "İ".toLowerCase() never leaves U+0307,
 * strips NFD combining marks, collapses punctuation/whitespace.
 */
export function normalizeSearchText(input: string): string {
  if (!input) return "";
  let mapped = "";
  for (const ch of input) {
    mapped += TURKISH_CHAR_MAP[ch] ?? ch;
  }
  return mapped
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Filler words (already normalized) that carry no meaning in a question. */
const STOPWORDS = new Set(
  (
    "a an the is are was were do does did you your i me my we of to in on for and or " +
    "what which who how can could would about tell have has it " +
    "sen seni senin sana ben bana bu su o mi mu ne neler nedir kim hangi nasil bir ve " +
    "ile icin var misin musun nelerdir hakkinda peki acaba " +
    "biliyor bilir calisir calisiyor yapar yapiyor know work use any"
  ).split(" ")
);

/**
 * True when the text contains the token, or a word the token is built on.
 * Turkish adds suffixes ("hobi" -> "hobilerin"), so a longer query word may
 * start with a shorter word from the entry.
 */
function hasToken(text: string, token: string): boolean {
  if (text.includes(token)) return true;
  return (
    token.length >= 6 &&
    text.split(" ").some((word) => word.length >= 4 && token.startsWith(word))
  );
}

/**
 * Searches published entries across question, keywords and answer in both EN and TR.
 * Never guesses: returns empty array when no entry matches all query tokens (or phrase).
 */
export function searchEntries(query: string, entries: readonly Entry[]): Entry[] {
  const normQuery = normalizeSearchText(query);
  if (!normQuery) return [];

  const allTokens = normQuery.split(" ").filter((t) => t.length > 0);
  if (allTokens.length === 0) return [];
  const meaningful = allTokens.filter((t) => !STOPWORDS.has(t));
  const tokens = meaningful.length > 0 ? meaningful : allTokens;

  const scored: Array<{ entry: Entry; score: number }> = [];

  for (const entry of entries) {
    if (entry.status !== "published") continue;

    const qText = normalizeSearchText(`${entry.question.en} ${entry.question.tr}`);
    const kText = entry.keywords
      ? normalizeSearchText(entry.keywords.join(" "))
      : "";
    const aText = normalizeSearchText(`${entry.answer.en} ${entry.answer.tr}`);

    const questionAndKeywords = `${qText} ${kText}`;

    // Every query token must appear somewhere in the entry's normalized fields
    const allMatch = tokens.every(
      (tok) => hasToken(questionAndKeywords, tok) || aText.includes(tok)
    );
    if (!allMatch) continue;

    let score = 0;
    if (qText.includes(normQuery)) score += 30;
    if (kText.includes(normQuery)) score += 20;

    for (const tok of tokens) {
      if (hasToken(qText, tok)) score += 10;
      if (hasToken(kText, tok)) score += 7;
      if (aText.includes(tok)) score += 3;
    }

    scored.push({ entry, score });
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.map((s) => s.entry);
}

/**
 * Builds at most 3 follow-up entries after answering `currentId`:
 * - Up to 2 from `entry.next`, skipping already asked questions
 * - 1 question from another category that is `featured` and has not been asked
 * - Falls back to unasked questions in the same category, then any unasked published entry
 * - Never loops, repeats, or returns `currentId`.
 */
export function getFollowUpSuggestions(
  currentId: string,
  askedIds: ReadonlySet<string>,
  entries: readonly Entry[]
): Entry[] {
  const published = entries.filter((e) => e.status === "published");
  const byId = new Map(published.map((e) => [e.id, e]));
  const current = byId.get(currentId);

  const excluded = new Set(askedIds);
  excluded.add(currentId);

  const picked: Entry[] = [];
  const pick = (candidate: Entry | undefined) => {
    if (!candidate) return false;
    if (excluded.has(candidate.id)) return false;
    picked.push(candidate);
    excluded.add(candidate.id);
    return true;
  };

  // 1. Up to 2 from entry.next
  if (current) {
    for (const nextId of current.next) {
      if (picked.length >= 2) break;
      pick(byId.get(nextId));
    }
  }

  // Fallback for the 2 primary slots: unasked questions from the same category
  if (current && picked.length < 2) {
    for (const e of published) {
      if (picked.length >= 2) break;
      if (e.category === current.category) {
        pick(e);
      }
    }
  }

  // 2. 1 featured question from ANOTHER category and has not been asked
  for (const e of published) {
    if (Boolean(e.featured) && (!current || e.category !== current.category)) {
      if (pick(e)) break;
    }
  }

  // 3. If still < 3 (e.g., near end of all questions), fill from remaining unasked in same category, then any unasked
  if (current && picked.length < 3) {
    for (const e of published) {
      if (picked.length >= 3) break;
      if (e.category === current.category) {
        pick(e);
      }
    }
  }

  if (picked.length < 3) {
    for (const e of published) {
      if (picked.length >= 3) break;
      pick(e);
    }
  }

  return picked;
}

export const HIGH_INTENT_ENTRY_IDS = new Set([
  "availability",
  "looking-for",
  "cv",
  "work-details",
]);

export type InviteTriggerEvent =
  | { type: "entry"; entryId: string }
  | { type: "role-match" }
  | { type: "no-match" }
  | { type: "manual-write" };

export interface InviteTrackerState {
  answeredCount: number;
  unpromptedShown: number;
  lastTurnHadInvite: boolean;
  dismissedAtAnsweredCount: number | null;
}

export type InviteDecision =
  | { kind: "none"; nextState: InviteTrackerState }
  | { kind: "turn-around" | "direct-contact"; nextState: InviteTrackerState };

export const INITIAL_INVITE_STATE: InviteTrackerState = {
  answeredCount: 0,
  unpromptedShown: 0,
  lastTurnHadInvite: false,
  dismissedAtAnsweredCount: null,
};

/**
 * Pure invitation rules engine (Section 9 + Correction 3):
 * - Role Match card and no-match message ALREADY contain built-in invite buttons:
 *   do NOT add a second invite below them, AND mark `lastTurnHadInvite: true` so the very
 *   next turn cannot show another unprompted invite ("never two in a row").
 * - Visitor clicking "Write to Emir" (`manual-write`) never counts toward the limit of 2.
 * - Unprompted invitations show at most 2 per session, never two in a row, and wait for at
 *   least 3 more answered questions after a dismissal.
 * - At 4 answered questions -> turn-around question; on high-intent entries -> direct-contact.
 */
export function evaluateInvite(
  state: InviteTrackerState,
  event: InviteTriggerEvent
): InviteDecision {
  if (event.type === "manual-write") {
    return { kind: "none", nextState: state };
  }

  if (event.type === "role-match" || event.type === "no-match") {
    return {
      kind: "none",
      nextState: {
        ...state,
        lastTurnHadInvite: true,
      },
    };
  }

  // event.type === "entry"
  const nextAnswered = state.answeredCount + 1;
  const baseNext: InviteTrackerState = {
    ...state,
    answeredCount: nextAnswered,
    lastTurnHadInvite: false,
  };

  if (state.unpromptedShown >= 2) {
    return { kind: "none", nextState: baseNext };
  }

  if (state.lastTurnHadInvite) {
    return { kind: "none", nextState: baseNext };
  }

  if (
    state.dismissedAtAnsweredCount !== null &&
    nextAnswered - state.dismissedAtAnsweredCount < 3
  ) {
    return { kind: "none", nextState: baseNext };
  }

  if (nextAnswered === 4) {
    return {
      kind: "turn-around",
      nextState: {
        ...baseNext,
        unpromptedShown: state.unpromptedShown + 1,
        lastTurnHadInvite: true,
      },
    };
  }

  if (HIGH_INTENT_ENTRY_IDS.has(event.entryId)) {
    return {
      kind: "direct-contact",
      nextState: {
        ...baseNext,
        unpromptedShown: state.unpromptedShown + 1,
        lastTurnHadInvite: true,
      },
    };
  }

  return { kind: "none", nextState: baseNext };
}

export function dismissInvite(state: InviteTrackerState): InviteTrackerState {
  return {
    ...state,
    dismissedAtAnsweredCount: state.answeredCount,
  };
}
