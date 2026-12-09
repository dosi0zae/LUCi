import { NextRequest, NextResponse } from "next/server";
import { COURSE_ID_PATTERN } from "@/lib/server/community";
import { isDbConfigured, query } from "@/lib/server/db";
import { readSession } from "@/lib/server/session";
import { logToSheet } from "@/features/mobile/log-sheet";

// "둘 중 어디?" votes from the explore feed (course-duel-card.tsx). POST { a, b, pick, device } (DELETE takes it back, below) stores one vote per person per
// pair (a signed-in person counts as their account, anyone else as their device) and answers how the pair stands now:
// { counts: { [a]: n, [b]: m } }. Changing your mind replaces your vote. Each pick also goes to the log sheet as a "duel" choice.

export const dynamic = "force-dynamic";

const DEVICE_PATTERN = /^d-[0-9a-f-]{36}$/;

export async function POST(request: NextRequest) {
  if (!isDbConfigured()) {
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }
  let a = "";
  let b = "";
  let pick = "";
  let device = "";
  try {
    const body = await request.json();
    a = typeof body?.a === "string" ? body.a : "";
    b = typeof body?.b === "string" ? body.b : "";
    pick = typeof body?.pick === "string" ? body.pick : "";
    device = typeof body?.device === "string" ? body.device : "";
  } catch {
    // falls through to the check below
  }
  const userId = readSession(request);
  const voter = userId ?? (DEVICE_PATTERN.test(device) ? device : null);
  if (!voter || a === b || !COURSE_ID_PATTERN.test(a) || !COURSE_ID_PATTERN.test(b) || (pick !== a && pick !== b)) {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }
  const pairKey = [a, b].sort().join("|");
  try {
    await query(
      `insert into course_duel_votes (pair_key, voter, picked) values ($1, $2, $3)
       on conflict (pair_key, voter) do update set picked = excluded.picked, created_at = now()`,
      [pairKey, voter, pick],
    );
    const rows = await query<{ picked: string; votes: string }>(
      "select picked, count(*) as votes from course_duel_votes where pair_key = $1 group by picked",
      [pairKey],
    );
    const counts: Record<string, number> = { [a]: 0, [b]: 0 };
    for (const row of rows) {
      if (row.picked in counts) {
        counts[row.picked] = Number(row.votes);
      }
    }
    void logToSheet({ kind: "choice", placeIds: [pick, pick === a ? b : a], rating: "duel" });
    return NextResponse.json({ counts });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}

// Taking a vote back: DELETE { a, b, device } removes this person's (or device's) vote on the pair.
export async function DELETE(request: NextRequest) {
  if (!isDbConfigured()) {
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }
  let a = "";
  let b = "";
  let device = "";
  try {
    const body = await request.json();
    a = typeof body?.a === "string" ? body.a : "";
    b = typeof body?.b === "string" ? body.b : "";
    device = typeof body?.device === "string" ? body.device : "";
  } catch {
    // falls through to the check below
  }
  const voter = readSession(request) ?? (DEVICE_PATTERN.test(device) ? device : null);
  if (!voter || a === b || !COURSE_ID_PATTERN.test(a) || !COURSE_ID_PATTERN.test(b)) {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }
  try {
    await query("delete from course_duel_votes where pair_key = $1 and voter = $2", [[a, b].sort().join("|"), voter]);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}
