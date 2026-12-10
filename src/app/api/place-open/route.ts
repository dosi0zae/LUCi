import { NextRequest, NextResponse } from "next/server";
import { isPlacesConfigured, lookupPlaceHours, opensOnDay } from "@/lib/server/google-places";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Is each of a course's stops open on the day? POST { day, places: [{ id, name, lat, lng }] } (day: 0 = Sunday ... 6,
// up to 12 places) answers { status: { [id]: "open" | "closed" | "unknown" } }. Used right after a recommendation (a stop
// closed that day is swapped for a nearby alternative that is open) and on a saved course ("오늘 휴무"). "unknown" when
// Google has no hours for the place, cannot be reached, or the day's budget is spent: the app then leaves the stop alone.

const MAX_PLACES = 12;

type Status = "open" | "closed" | "unknown";

export async function POST(request: NextRequest) {
  let day = -1;
  let places: { id: string; name: string; lat: number; lng: number }[] = [];
  try {
    const body = await request.json();
    day = Number.isInteger(body?.day) ? body.day : -1;
    places = Array.isArray(body?.places)
      ? body.places
          .filter(
            (place: unknown): place is { id: string; name: string; lat: number; lng: number } =>
              typeof place === "object" &&
              place !== null &&
              typeof (place as { id?: unknown }).id === "string" &&
              typeof (place as { name?: unknown }).name === "string" &&
              Number.isFinite((place as { lat?: unknown }).lat) &&
              Number.isFinite((place as { lng?: unknown }).lng),
          )
          .slice(0, MAX_PLACES)
      : [];
  } catch {
    // falls through to the check below
  }
  if (day < 0 || day > 6 || places.length === 0) {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }
  if (!isPlacesConfigured()) {
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }

  const results = await Promise.all(
    places.map(async (place): Promise<[string, Status]> => {
      try {
        const hours = await lookupPlaceHours(place.name.slice(0, 80), place.lat, place.lng);
        const open = opensOnDay(hours, day);
        return [place.id, open === null ? "unknown" : open ? "open" : "closed"];
      } catch {
        return [place.id, "unknown"];
      }
    }),
  );
  return NextResponse.json({ status: Object.fromEntries(results) });
}
