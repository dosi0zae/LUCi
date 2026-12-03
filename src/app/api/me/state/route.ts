import { NextRequest, NextResponse } from "next/server";
import { cleanIdSets, readAccountState, writeIdSets } from "@/lib/server/account-data";
import { isDbConfigured, transaction } from "@/lib/server/db";
import { readSession } from "@/lib/server/session";

// The signed-in person's own data. GET: everything stored for the account. PUT: the liked / saved /
// bookmarked id lists, either replacing what is stored or (merge: true, on first sign-in on a device)
// adding to it. Courses are written one at a time through /api/me/courses.

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  // No database: not a sign-in problem (the app stays device-only and must not ask anyone to sign in again).
  if (!isDbConfigured()) {
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
  const userId = readSession(request);
  if (!userId) {
    return NextResponse.json({ error: "not_signed_in" }, { status: 401 });
  }
  try {
    return NextResponse.json(await readAccountState(userId));
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}

export async function PUT(request: NextRequest) {
  const userId = isDbConfigured() ? readSession(request) : null;
  if (!userId) {
    return NextResponse.json({ error: "not_signed_in" }, { status: 401 });
  }
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }
  const sets = body && typeof body === "object" ? cleanIdSets(body) : null;
  if (!sets) {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }
  try {
    await transaction((client) => writeIdSets(client, userId, sets, body.merge === true ? "merge" : "replace"));
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}
