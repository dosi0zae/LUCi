import { NextRequest, NextResponse } from "next/server";
import { isDbConfigured, query } from "@/lib/server/db";

// The cover picture a person uploaded for a public or link-shared course, as an image. The feed links
// here with ?v=<last change> so the browser and Vercel's cache can keep it for a long time: the
// database is read once per picture version, not once per viewer.

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isDbConfigured() || !/^mine-\d{6,20}$/.test(id)) {
    return new NextResponse(null, { status: 404 });
  }
  try {
    const [row] = await query<{ cover_image: string | null }>(
      "select cover_image from courses where id = $1 and visibility in ('public', 'link') and not hidden",
      [id],
    );
    const match = row?.cover_image?.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/);
    if (!match) {
      return new NextResponse(null, { status: 404 });
    }
    return new NextResponse(Buffer.from(match[2], "base64"), {
      headers: {
        "Content-Type": match[1],
        "Cache-Control": "public, max-age=604800, s-maxage=2592000, immutable",
      },
    });
  } catch {
    return new NextResponse(null, { status: 503 });
  }
}
