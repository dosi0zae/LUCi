import { getPlacesByIds, type MobilePlace } from "@/features/mobile/mobile-data";
import { rankReplacementStops } from "@/features/mobile/recommend-engine";

// Keeps closed places out of a fresh recommendation: the stops are checked against Google's hours for the day the
// person means (from their sentence: "내일", "토요일", "주말", else today, in Seoul), and a stop closed that day is replaced
// by the nearest fitting alternative that is open (or whose hours are unknown, never one known to be closed). Places
// without hours are left as they are. Everything is best-effort: a slow or failed check changes nothing.

export type OpenStatus = "open" | "closed" | "unknown";
export type ClosedSwap = { fromId: string; toId: string };

const CHECK_TIMEOUT_MS = 3500;
const WEEKDAYS: [RegExp, number][] = [
  [/일요일|일욜|\bsunday\b/i, 0],
  [/월요일|\bmonday\b/i, 1],
  [/화요일|\btuesday\b/i, 2],
  [/수요일|\bwednesday\b/i, 3],
  [/목요일|\bthursday\b/i, 4],
  [/금요일|\bfriday\b/i, 5],
  [/토요일|토욜|주말|\bsaturday\b|\bweekend\b/i, 6],
];

// Today's weekday in Seoul (0 = Sunday), whatever the device's time zone.
export function seoulToday(): number {
  const short = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Seoul", weekday: "short" }).format(new Date());
  return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(short);
}

// The day a sentence is about (0 = Sunday), or today.
export function dayFromPrompt(prompt: string): number {
  const today = seoulToday();
  if (/모레/.test(prompt)) {
    return (today + 2) % 7;
  }
  if (/내일|\btomorrow\b/i.test(prompt)) {
    return (today + 1) % 7;
  }
  for (const [pattern, day] of WEEKDAYS) {
    if (pattern.test(prompt)) {
      return day;
    }
  }
  return today;
}

export async function checkOpen(places: MobilePlace[], day: number): Promise<Record<string, OpenStatus>> {
  if (places.length === 0) {
    return {};
  }
  try {
    const response = await fetch("/api/place-open", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ day, places: places.map(({ id, name, lat, lng }) => ({ id, name, lat, lng })) }),
      signal: AbortSignal.timeout(CHECK_TIMEOUT_MS),
    });
    if (!response.ok) {
      return {};
    }
    const data = (await response.json()) as { status?: Record<string, OpenStatus> };
    return data.status ?? {};
  } catch {
    return {};
  }
}

// The course with its closed stops swapped for open alternatives, and which were swapped.
export async function swapClosedStops(
  ids: string[],
  day: number,
  areaFilter: string | null,
): Promise<{ ids: string[]; swaps: ClosedSwap[] }> {
  const stops = getPlacesByIds(ids);
  const status = await checkOpen(stops, day);
  const closedIndexes = stops.map((place, index) => (status[place.id] === "closed" ? index : -1)).filter((index) => index >= 0);
  if (closedIndexes.length === 0) {
    return { ids, swaps: [] };
  }
  // Three alternatives for each closed stop, all checked in one go.
  const options = closedIndexes.map((index) =>
    rankReplacementStops(stops, index, { areaFilter, limit: 3 }).map((entry) => entry.place),
  );
  const optionStatus = await checkOpen(options.flat().slice(0, 12), day);
  const next = [...ids];
  const used = new Set(ids);
  const swaps: ClosedSwap[] = [];
  closedIndexes.forEach((index, n) => {
    const pick = options[n].find((place) => !used.has(place.id) && optionStatus[place.id] !== "closed");
    if (pick) {
      used.add(pick.id);
      swaps.push({ fromId: next[index], toId: pick.id });
      next[index] = pick.id;
    }
  });
  return { ids: next, swaps };
}
