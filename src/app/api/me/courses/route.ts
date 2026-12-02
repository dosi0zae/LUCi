import { NextRequest, NextResponse } from "next/server";
import { cleanTrip, countTrips, TRIP_LIMIT, upsertTrip } from "@/lib/server/account-data";
import { isDbConfigured, query } from "@/lib/server/db";
import { readSession } from "@/lib/server/session";

// One of the signed-in person's own courses. PUT { trip }: create or update it. DELETE ?id=: remove it.

export const dynamic = "force-dynamic";

function session(request: NextRequest): string | null {
  return isDbConfigured() ? readSession(request) : null;
}

export async function PUT(request: NextRequest) {
  const userId = session(request);
  if (!userId) {
    return NextResponse.json({ error: "not_signed_in" }, { status: 401 });
  }
  let trip;
  try {
    trip = cleanTrip((await request.json())?.trip);
  } catch {
    trip = null;
  }
  if (!trip) {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }
  try {
    if ((await countTrips(userId)) >= TRIP_LIMIT) {
      const [existing] = await query("select 1 from courses where id = $1 and author_id = $2", [trip.id, userId]);
      if (!existing) {
        return NextResponse.json({ error: "too_many_courses" }, { status: 409 });
      }
    }
    const saved = await upsertTrip(userId, trip);
    return saved ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "not_yours" }, { status: 403 });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}

export async function DELETE(request: NextRequest) {
  const userId = session(request);
  if (!userId) {
    return NextResponse.json({ error: "not_signed_in" }, { status: 401 });
  }
  const id = request.nextUrl.searchParams.get("id") ?? "";
  if (!/^mine-\d{6,20}$/.test(id)) {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }
  try {
    await query("delete from courses where id = $1 and author_id = $2", [id, userId]);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}
