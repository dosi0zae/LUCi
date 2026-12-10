import { NextRequest, NextResponse } from "next/server";
import { isPlacesConfigured, lookupPlaceHours } from "@/lib/server/google-places";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// A place's hours, read live from Google Places when someone opens it (see google-places.ts). GET ?name=&lat=&lng=&lang=
// Answers { found, openNow, weekdays, googleMapsUri }; without a key 503 "not_configured", and when Google has no hours
// for the place found: false, so the app offers Naver Map instead.

const LANGS = new Set(["ko", "en", "ja", "zh"]);

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const name = (params.get("name") ?? "").trim().slice(0, 80);
  const lat = Number(params.get("lat"));
  const lng = Number(params.get("lng"));
  const lang = LANGS.has(params.get("lang") ?? "") ? (params.get("lang") as string) : "ko";
  if (!name || !Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }
  if (!isPlacesConfigured()) {
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }
  const started = Date.now();
  try {
    const hours = await lookupPlaceHours(name, lat, lng, lang);
    return NextResponse.json(
      { found: hours.found, openNow: hours.openNow, weekdays: hours.weekdays, googleMapsUri: hours.googleMapsUri },
      { headers: { "Server-Timing": `lookup;dur=${Date.now() - started}` } },
    );
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 502 });
  }
}
