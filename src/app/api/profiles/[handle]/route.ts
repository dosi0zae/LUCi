import { NextRequest, NextResponse } from "next/server";
import { readCourseStats } from "@/lib/server/community";
import { isDbConfigured } from "@/lib/server/db";
import { readPublicProfile } from "@/lib/server/profiles";
import { readSession } from "@/lib/server/session";

// Someone's public profile: name, picture, follower numbers, whether the viewer follows them, and their public
// courses with real numbers. Open to everyone.

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest, { params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  if (!isDbConfigured() || !/^u-[0-9a-f]{10}$/.test(handle)) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
  const viewerId = readSession(request);
  try {
    const profile = await readPublicProfile(handle, viewerId);
    if (!profile) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }
    const stats = await readCourseStats(viewerId);
    return NextResponse.json({ profile, stats });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}
