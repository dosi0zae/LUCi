import { NextRequest, NextResponse } from "next/server";
import { isDbConfigured, query } from "@/lib/server/db";
import { AVATAR_MAX_CHARS, NICKNAME_MAX, readOwnProfile } from "@/lib/server/profiles";
import { clearSessionCookie, readSession } from "@/lib/server/session";
import { normalizeTastePicks } from "@/features/mobile/taste-picks";

// The signed-in person's own profile. GET: name, picture, handle, follower numbers.
// PUT { displayName?, avatarImage? }: displayName "" goes back to the Google name (stored as "", not null: null means
// the person has not been asked for a nickname yet); avatarImage null goes back to the
// Google photo, a JPEG/PNG/WebP data URL (the app makes 256 px) sets an own picture. { taste }: the 내 취향 picks
// (taste-picks.ts; null clears them).

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const userId = isDbConfigured() ? readSession(request) : null;
  if (!userId) {
    return NextResponse.json({ error: "not_signed_in" }, { status: 401 });
  }
  try {
    const profile = await readOwnProfile(userId);
    return profile ? NextResponse.json({ profile }) : NextResponse.json({ error: "not_found" }, { status: 404 });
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

  try {
    if ("displayName" in body) {
      const name = typeof body.displayName === "string" ? body.displayName.replace(/\s+/g, " ").trim() : "";
      if (name.length > NICKNAME_MAX || /[<>]/.test(name)) {
        return NextResponse.json({ error: "invalid_name" }, { status: 400 });
      }
      await query("update profiles set display_name = $2 where id = $1", [userId, name]);
    }
    if ("taste" in body) {
      const taste = normalizeTastePicks(body.taste);
      await query("update profiles set taste = $2 where id = $1", [userId, taste ? JSON.stringify(taste) : null]);
    }
    if ("avatarImage" in body) {
      const image = body.avatarImage;
      if (image === null) {
        await query("update profiles set avatar_image = null, avatar_updated_at = now() where id = $1", [userId]);
      } else if (
        typeof image === "string" &&
        /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(image) &&
        image.length <= AVATAR_MAX_CHARS
      ) {
        await query("update profiles set avatar_image = $2, avatar_updated_at = now() where id = $1", [userId, image]);
      } else {
        return NextResponse.json({ error: "invalid_image" }, { status: 400 });
      }
    }
    return NextResponse.json({ profile: await readOwnProfile(userId) });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}


// DELETE: 회원 탈퇴. The profile row goes, and with it (on delete cascade) every course, like, save, bookmark, review,
// comment, follow and vote of theirs; the session ends. What is on the device stays there, as with signing out.
export async function DELETE(request: NextRequest) {
  const userId = isDbConfigured() ? readSession(request) : null;
  if (!userId) {
    return NextResponse.json({ error: "not_signed_in" }, { status: 401 });
  }
  try {
    await query("delete from public.profiles where id = $1", [userId]);
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
  const response = NextResponse.json({ ok: true });
  clearSessionCookie(response);
  return response;
}
