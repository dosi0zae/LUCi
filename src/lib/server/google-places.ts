// Server-only. A place's opening hours, read live from Google Places (New): used by /api/place-live (the hours in a
// place sheet) and /api/place-open (is a course's stop open on the day). Nothing but the Google place ID is kept, as
// Google's terms allow; the hours themselves are read fresh every time.
//
// Two calls: a Text Search that returns only IDs (free) near our coordinates, then Place Details for the hours. The match
// is checked (within 300 m of our pin and a matching name), so neither a namesake across town nor a different shop next
// door is ever used. A daily budget of Details calls per server instance keeps a burst of use from running up the bill:
// past it the answer is "unknown" and the app carries on without hours.

const SEARCH_URL = "https://places.googleapis.com/v1/places:searchText";
const DETAILS_URL = "https://places.googleapis.com/v1/places/";
const MAX_DISTANCE_M = 300;
const BOX_DEGREES = 0.003; // about 330 m north-south around our pin
const TIMEOUT_MS = 4000;
const DAILY_DETAILS_BUDGET = Number(process.env.GOOGLE_PLACES_DAILY_BUDGET ?? 1500);

const idCache = new Map<string, string | null>();
const ID_CACHE_MAX = 5000;
const budget = { day: "", used: 0 };

// Google's week: 0 = Sunday ... 6 = Saturday.
export type HoursPeriod = { open?: { day?: number; hour?: number; minute?: number }; close?: { day?: number; hour?: number; minute?: number } };

export type PlaceHours = {
  found: boolean;
  openNow: boolean | null;
  // One line per day, Monday first, in the asked language ("월요일: 오전 11:00~오후 9:00").
  weekdays: string[];
  periods: HoursPeriod[];
  googleMapsUri: string | null;
};

export const NO_HOURS: PlaceHours = { found: false, openNow: null, weekdays: [], periods: [], googleMapsUri: null };

export function isPlacesConfigured(): boolean {
  return Boolean(process.env.GOOGLE_PLACES_API_KEY);
}

function takeBudget(): boolean {
  const today = new Date().toISOString().slice(0, 10);
  if (budget.day !== today) {
    budget.day = today;
    budget.used = 0;
  }
  if (budget.used >= DAILY_DETAILS_BUDGET) {
    return false;
  }
  budget.used += 1;
  return true;
}

function distanceM(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * 6_371_000 * Math.asin(Math.sqrt(h));
}

// Same place by name? Spaces, punctuation and branch words aside, one name holds the other or most two-letter pieces
// match ("광장시장" = "광장 시장", "리얼파스타 증산역점" = "리얼파스타"), so a different shop on the same block is rejected.
function normalizeName(name: string): string {
  return name.toLowerCase().replace(/\(.*?\)/g, "").replace(/[^\p{L}\p{N}]/gu, "");
}

function sameName(ours: string, theirs: string): boolean {
  const a = normalizeName(ours);
  const b = normalizeName(theirs);
  if (!a || !b) {
    return false;
  }
  if (a.includes(b) || b.includes(a)) {
    return true;
  }
  const pairs = (text: string) => new Set(Array.from({ length: text.length - 1 }, (_, i) => text.slice(i, i + 2)));
  const pa = pairs(a);
  const pb = pairs(b);
  let shared = 0;
  pa.forEach((pair) => {
    if (pb.has(pair)) {
      shared += 1;
    }
  });
  return (2 * shared) / (pa.size + pb.size || 1) >= 0.6;
}

async function googleFetch(url: string, init: RequestInit, key: string, fieldMask: string) {
  return fetch(url, {
    ...init,
    headers: { ...(init.headers ?? {}), "X-Goog-Api-Key": key, "X-Goog-FieldMask": fieldMask },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    cache: "no-store",
  });
}

async function findPlaceId(key: string, name: string, lat: number, lng: number, lang: string): Promise<string | null> {
  const cacheKey = `${name}|${lat.toFixed(4)}|${lng.toFixed(4)}`;
  if (idCache.has(cacheKey)) {
    return idCache.get(cacheKey) ?? null;
  }
  const response = await googleFetch(
    SEARCH_URL,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        textQuery: name,
        languageCode: lang,
        regionCode: "KR",
        pageSize: 1,
        locationRestriction: {
          rectangle: {
            low: { latitude: lat - BOX_DEGREES, longitude: lng - BOX_DEGREES * 1.25 },
            high: { latitude: lat + BOX_DEGREES, longitude: lng + BOX_DEGREES * 1.25 },
          },
        },
      }),
    },
    key,
    "places.id", // IDs only: the free search tier
  );
  if (!response.ok) {
    throw new Error(`search ${response.status}`);
  }
  const data = (await response.json()) as { places?: { id?: string }[] };
  const id = data.places?.[0]?.id ?? null;
  if (idCache.size >= ID_CACHE_MAX) {
    idCache.delete(idCache.keys().next().value as string);
  }
  idCache.set(cacheKey, id);
  return id;
}

// The place's hours, or NO_HOURS when Google has none for it (or no confident match, or the day's budget is spent).
// Throws when Google cannot be reached; the callers turn that into "unavailable".
export async function lookupPlaceHours(name: string, lat: number, lng: number, lang = "ko"): Promise<PlaceHours> {
  const key = process.env.GOOGLE_PLACES_API_KEY;
  if (!key) {
    return NO_HOURS;
  }
  const placeId = await findPlaceId(key, name, lat, lng, lang);
  if (!placeId || !takeBudget()) {
    return NO_HOURS;
  }
  const response = await googleFetch(
    `${DETAILS_URL}${encodeURIComponent(placeId)}?languageCode=${lang}&regionCode=KR`,
    { method: "GET" },
    key,
    "displayName,location,regularOpeningHours.weekdayDescriptions,regularOpeningHours.periods,currentOpeningHours.openNow,googleMapsUri",
  );
  if (!response.ok) {
    throw new Error(`details ${response.status}`);
  }
  const place = (await response.json()) as {
    displayName?: { text?: string };
    location?: { latitude: number; longitude: number };
    regularOpeningHours?: { weekdayDescriptions?: string[]; periods?: HoursPeriod[] };
    currentOpeningHours?: { openNow?: boolean };
    googleMapsUri?: string;
  };
  const near =
    place.location && distanceM({ lat, lng }, { lat: place.location.latitude, lng: place.location.longitude }) <= MAX_DISTANCE_M;
  const weekdays = place.regularOpeningHours?.weekdayDescriptions ?? [];
  if (!near || !sameName(name, place.displayName?.text ?? "") || weekdays.length === 0) {
    return NO_HOURS;
  }
  return {
    found: true,
    openNow: typeof place.currentOpeningHours?.openNow === "boolean" ? place.currentOpeningHours.openNow : null,
    weekdays,
    periods: place.regularOpeningHours?.periods ?? [],
    googleMapsUri: place.googleMapsUri ?? null,
  };
}

// Open at some point on the given day (Google's 0 = Sunday)? A period without a close is open around the clock.
export function opensOnDay(hours: PlaceHours, day: number): boolean | null {
  if (!hours.found || hours.periods.length === 0) {
    return null;
  }
  if (hours.periods.some((period) => !period.close)) {
    return true;
  }
  return hours.periods.some((period) => period.open?.day === day);
}
