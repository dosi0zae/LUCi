import type { PlaceCategory } from "@/features/mobile/mobile-data";

// "나의 취향 찾기": a few this-or-that questions under 프로필 (핫플 vs 로컬, 도전 vs 안정 ...). Unlike the learned taste
// (taste.ts, from what someone saves and likes), this is there from the first visit. Each answer becomes preferred place
// categories and tags (and the pace of a day), which nudge recommendations and the order of the explore feed. Kept with
// the profile on the device and, signed in, on the account.

export const TASTE_QUESTIONS = ["company", "fame", "novelty", "mood", "era", "setting", "pace"] as const;
export type TasteQuestion = (typeof TASTE_QUESTIONS)[number];
// "a" = the left card, "b" = the right one, "both" = 둘 다 좋아요 (no lean either way).
export type TasteAnswer = "a" | "b" | "both";
// Who comes along, asked only after "누군가와 함께" on the company question.
export const TASTE_COMPANIONS = ["friends", "couple", "family"] as const;
export type TasteCompanion = (typeof TASTE_COMPANIONS)[number];
export type TastePicks = { answers: Partial<Record<TasteQuestion, TasteAnswer>>; companion?: TasteCompanion };

type Lean = { categories?: PlaceCategory[]; tags?: string[] };

// What each side means, in the app's own vocabulary: place categories and attribute tags (attribute-vocab.json).
const LEANS: Record<TasteQuestion, { a: Lean; b: Lean }> = {
  // 혼자서 자유롭게 / 누군가와 함께 (with whom: COMPANION_LEANS)
  company: { a: { tags: ["혼자", "조용함"] }, b: {} },
  // 요즘 뜨는 핫플 / 아는 사람만 아는 로컬
  fame: { a: { tags: ["포토존", "활기참"] }, b: { tags: ["도보코스", "조용함"] } },
  // 새로운 경험에 도전 / 검증된 곳으로 안전하게
  novelty: { a: { tags: ["이색", "체험형"] }, b: { categories: ["문화재", "관광지"] } },
  // 북적이는 활기 / 한적한 여유
  mood: { a: { tags: ["활기참"] }, b: { tags: ["조용함", "휴식"] } },
  // 옛 서울의 역사·전통 / 지금 서울의 트렌드
  era: { a: { categories: ["문화재"], tags: ["역사탐방", "전통문화"] }, b: { categories: ["문화시설"], tags: ["예술", "이색"] } },
  // 바깥 공기 마시며 / 실내에서 편하게
  setting: { a: { tags: ["실외", "자연"] }, b: { tags: ["실내"] } },
  // 몇 곳만 여유롭게 / 최대한 알차게 (the pace of the day, below)
  pace: { a: {}, b: {} },
};

const COMPANION_LEANS: Record<TasteCompanion, Lean> = {
  friends: { tags: ["친구모임", "활기참"] },
  couple: { tags: ["커플", "로맨틱", "야경"] },
  family: { tags: ["가족동반", "도보코스"] },
};

export function isTasteSet(picks: TastePicks | null | undefined): picks is TastePicks {
  return Boolean(picks && (picks.companion || Object.values(picks.answers).some((answer) => answer === "a" || answer === "b")));
}

// Anything read from storage, the account or a request: only known questions and answers survive. (The first version
// of these questions stored another shape; it is dropped.)
export function normalizeTastePicks(value: unknown): TastePicks | null {
  const raw = value && typeof value === "object" ? (value as { answers?: unknown }).answers : null;
  if (!raw || typeof raw !== "object") {
    return null;
  }
  const answers: TastePicks["answers"] = {};
  for (const question of TASTE_QUESTIONS) {
    const answer = (raw as Record<string, unknown>)[question];
    if (answer === "a" || answer === "b" || answer === "both") {
      answers[question] = answer;
    }
  }
  const rawCompanion = (value as { companion?: unknown }).companion;
  const companion =
    answers.company === "b" && TASTE_COMPANIONS.includes(rawCompanion as TasteCompanion) ? (rawCompanion as TasteCompanion) : undefined;
  const picks: TastePicks = companion ? { answers, companion } : { answers };
  return isTasteSet(picks) ? picks : null;
}

// The picks as recommendation preferences (categories and tags, in question order).
export function tasteToPreference(picks: TastePicks | null): { categories: PlaceCategory[]; tags: string[] } {
  const categories: PlaceCategory[] = [];
  const tags: string[] = [];
  for (const question of TASTE_QUESTIONS) {
    const answer = picks?.answers[question];
    if (answer === "a" || answer === "b") {
      categories.push(...(LEANS[question][answer].categories ?? []));
      tags.push(...(LEANS[question][answer].tags ?? []));
    }
  }
  if (picks?.companion) {
    tags.push(...(COMPANION_LEANS[picks.companion].tags ?? []));
  }
  return { categories: [...new Set(categories)], tags: [...new Set(tags)] };
}

// The pace of a day the person leans to, or null.
export function tastePace(picks: TastePicks | null): "relaxed" | "packed" | null {
  const answer = picks?.answers.pace;
  return answer === "a" ? "relaxed" : answer === "b" ? "packed" : null;
}

// The preferences learned from bookmarks with the picks put first (the picks are what the person said; the learned
// ones fill the rest).
export function withTastePreference(
  learned: { preferredCategories: PlaceCategory[]; preferredTags: string[] },
  picks: TastePicks | null,
): { preferredCategories: PlaceCategory[]; preferredTags: string[] } {
  const own = tasteToPreference(picks);
  return {
    preferredCategories: [...new Set([...own.categories, ...learned.preferredCategories])].slice(0, 3),
    preferredTags: [...new Set([...own.tags, ...learned.preferredTags])].slice(0, 7),
  };
}
