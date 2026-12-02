import { NextRequest, NextResponse } from "next/server";
import { isDbConfigured, query } from "@/lib/server/db";
import { readSession } from "@/lib/server/session";

// Follow (POST { handle }) or unfollow (DELETE ?handle=) someone. Needs a signed-in account; following yourself is refused.
// Answers the person's new follower count and whether the viewer now follows them.

export const dynamic = "force-dynamic";

const HANDLE = /^u-[0-9a-f]{10}$/;

async function answer(followeeId: string, viewerId: string) {
  const [row] = await query<{ followers: number; is_following: boolean }>(
    `select (select count(*)::int from follows where followee_id = $1) as followers,
            exists(select 1 from follows where follower_id = $2 and followee_id = $1) as is_following`,
    [followeeId, viewerId],
  );
  return NextResponse.json({ followers: row.followers, isFollowing: row.is_following });
}

async function target(handle: string): Promise<string | null> {
  const [row] = await query<{ id: string }>("select id from profiles where handle = $1", [handle]);
  return row?.id ?? null;
}

export async function POST(request: NextRequest) {
  const userId = isDbConfigured() ? readSession(request) : null;
  if (!userId) {
    return NextResponse.json({ error: "not_signed_in" }, { status: 401 });
  }
  let handle = "";
  try {
    const body = await request.json();
    handle = typeof body?.handle === "string" ? body.handle : "";
  } catch {
    // checked below
  }
  if (!HANDLE.test(handle)) {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }
  try {
    const followeeId = await target(handle);
    if (!followeeId) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }
    if (followeeId === userId) {
      return NextResponse.json({ error: "cannot_follow_self" }, { status: 400 });
    }
    await query("insert into follows (follower_id, followee_id) values ($1, $2) on conflict do nothing", [userId, followeeId]);
    return await answer(followeeId, userId);
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}

export async function DELETE(request: NextRequest) {
  const userId = isDbConfigured() ? readSession(request) : null;
  if (!userId) {
    return NextResponse.json({ error: "not_signed_in" }, { status: 401 });
  }
  const handle = request.nextUrl.searchParams.get("handle") ?? "";
  if (!HANDLE.test(handle)) {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }
  try {
    const followeeId = await target(handle);
    if (!followeeId) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }
    await query("delete from follows where follower_id = $1 and followee_id = $2", [userId, followeeId]);
    return await answer(followeeId, userId);
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}
