import { NextRequest, NextResponse } from "next/server";
import { isDbConfigured, query } from "@/lib/server/db";

// A short share link: /s/<code> → the full course address (/mobile?course=…&title=…), which opens the course and gives
// chat apps their preview (they follow the redirect). An unknown code opens the app's first screen.

export async function GET(request: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const home = new URL("/mobile", request.url);
  if (!isDbConfigured() || !/^[0-9A-Za-z]{8}$/.test(code)) {
    return NextResponse.redirect(home, 307);
  }
  try {
    const [row] = await query<{ place_ids: string[]; title: string; lang: string | null; custom: unknown }>(
      "update share_links set last_opened_at = now() where code = $1 returning place_ids, title, lang, custom",
      [code],
    );
    if (!row) {
      return NextResponse.redirect(home, 307);
    }
    const target = new URL("/mobile", request.url);
    target.searchParams.set("course", row.place_ids.join(","));
    if (row.title) target.searchParams.set("title", row.title);
    if (row.lang) target.searchParams.set("lang", row.lang);
    if (Array.isArray(row.custom) && row.custom.length > 0) target.searchParams.set("cp", JSON.stringify(row.custom));
    return NextResponse.redirect(target, 307);
  } catch {
    return NextResponse.redirect(home, 307);
  }
}
