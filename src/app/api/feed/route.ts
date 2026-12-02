import { NextRequest, NextResponse } from "next/server";
import { readCourseStats, readPublicCourses } from "@/lib/server/community";
import { isDbConfigured } from "@/lib/server/db";
import { readFollowingHandles } from "@/lib/server/profiles";
import { readSession } from "@/lib/server/session";

// The explore feed's shared part: other people's public courses and the real numbers for every course.
// { enabled: false } when there is no database, so the app keeps working on the device alone.

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  if (!isDbConfigured()) {
    return NextResponse.json({ enabled: false, trips: [], stats: {} });
  }
  const viewerId = readSession(request);
  try {
    const [trips, stats, followingHandles] = await Promise.all([
      readPublicCourses(viewerId),
      readCourseStats(viewerId),
      viewerId ? readFollowingHandles(viewerId) : Promise.resolve([]),
    ]);
    return NextResponse.json({ enabled: true, signedIn: viewerId !== null, trips, stats, followingHandles });
  } catch {
    return NextResponse.json({ enabled: false, trips: [], stats: {} }, { status: 503 });
  }
}
