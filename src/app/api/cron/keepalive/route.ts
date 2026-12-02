import { NextRequest, NextResponse } from "next/server";
import { isDbConfigured, query } from "@/lib/server/db";

// Touches the database so the free Supabase project is never paused for inactivity (it pauses after a
// week without use). Called by the Vercel cron in vercel.json every 3 days. With CRON_SECRET set,
// Vercel sends it as a Bearer token and anyone else gets 401.

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (secret && request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  if (!isDbConfigured()) {
    return NextResponse.json({ ok: false, reason: "database not configured" });
  }
  try {
    const [row] = await query<{ profiles: string }>("select count(*) as profiles from profiles");
    return NextResponse.json({ ok: true, profiles: Number(row.profiles), at: new Date().toISOString() });
  } catch {
    return NextResponse.json({ ok: false }, { status: 503 });
  }
}
