import { NextRequest, NextResponse } from "next/server";
import { isDbConfigured } from "@/lib/server/db";
import { markNotificationsSeen, readNotifications } from "@/lib/server/notifications";
import { readSession } from "@/lib/server/session";

// The signed-in person's notifications (GET) and "I've seen them" (POST, when the notifications screen opens).

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const userId = isDbConfigured() ? readSession(request) : null;
  if (!userId) {
    return NextResponse.json({ error: "not_signed_in" }, { status: 401 });
  }
  try {
    return NextResponse.json(await readNotifications(userId));
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  const userId = isDbConfigured() ? readSession(request) : null;
  if (!userId) {
    return NextResponse.json({ error: "not_signed_in" }, { status: 401 });
  }
  try {
    return NextResponse.json({ seenAt: await markNotificationsSeen(userId) });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}
