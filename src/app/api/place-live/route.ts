import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// A place's hours, read live from Google Places (New) at the moment someone opens it, so they are never stale and
// nothing has to be stored: Google's terms allow keeping the place ID, not the hours. GET ?name=&lat=&lng=&lang=
//
// Two calls: a Text Search that returns only IDs (free) near our coordinates, then Place Details for the hours. The
// match is checked (within 300 m of our pin and a matching name) so neither a namesake across town nor a different
// shop next door is ever shown. Without a key, or when Google
// has no hours for the place, the answer says so and the app offers Naver Map instead.

const SEARCH_URL = "https://places.googleapis.com/v1/places:searchText";
const DETAILS_URL = "https://places.googleapis.com/v1/places/";
const MAX_DISTANCE_M = 300;
const BOX_DEGREES = 0.003; // about 330 m north-south around our pin
const LANGS = new Set(["ko", "en", "ja", "zh"]);
const TIMEOUT_MS = 4000;

// Google place IDs may be kept (their terms), so a place opened before skips the search. Per server instance only.
const idCache = new Map<string, string | null>();
const ID_CACHE_MAX = 5000;

export type PlaceLive = {
  found: boolean;
  openNow: boolean | null;
  // One line per day, Monday first, in the asked language ("월요일: 오전 11:00~오후 9:00").
  weekdays: string[];
  googleMapsUri: string | null;
};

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

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const name = (params.get("name") ?? "").trim().slice(0, 80);
  const lat = Number(params.get("lat"));
  const lng = Number(params.get("lng"));
  const lang = LANGS.has(params.get("lang") ?? "") ? (params.get("lang") as string) : "ko";
  if (!name || !Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }

  const key = process.env.GOOGLE_PLACES_API_KEY;
  if (!key) {
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }

  const started = Date.now();
  const none: PlaceLive = { found: false, openNow: null, weekdays: [], googleMapsUri: null };
  try {
    const placeId = await findPlaceId(key, name, lat, lng, lang);
    const searchedAt = Date.now();
    if (!placeId) {
      return NextResponse.json(none, { headers: { "Server-Timing": `search;dur=${searchedAt - started}` } });
    }
    const response = await googleFetch(
      `${DETAILS_URL}${encodeURIComponent(placeId)}?languageCode=${lang}&regionCode=KR`,
      { method: "GET" },
      key,
      "displayName,location,regularOpeningHours.weekdayDescriptions,currentOpeningHours.openNow,googleMapsUri",
    );
    if (!response.ok) {
      throw new Error(`details ${response.status}`);
    }
    const place = (await response.json()) as {
      displayName?: { text?: string };
      location?: { latitude: number; longitude: number };
      regularOpeningHours?: { weekdayDescriptions?: string[] };
      currentOpeningHours?: { openNow?: boolean };
      googleMapsUri?: string;
    };
    const timing = `search;dur=${searchedAt - started}, details;dur=${Date.now() - searchedAt}`;
    const near =
      place.location && distanceM({ lat, lng }, { lat: place.location.latitude, lng: place.location.longitude }) <= MAX_DISTANCE_M;
    const weekdays = place.regularOpeningHours?.weekdayDescriptions ?? [];
    const named = sameName(name, place.displayName?.text ?? "");
    if (!near || !named || weekdays.length === 0) {
      return NextResponse.json(none, { headers: { "Server-Timing": timing } });
    }
    const live: PlaceLive = {
      found: true,
      openNow: typeof place.currentOpeningHours?.openNow === "boolean" ? place.currentOpeningHours.openNow : null,
      weekdays,
      googleMapsUri: place.googleMapsUri ?? null,
    };
    return NextResponse.json(live, { headers: { "Server-Timing": timing } });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 502 });
  }
}
