import { NextRequest, NextResponse } from "next/server";
import { isDbConfigured, query } from "@/lib/server/db";

// A person's own profile picture as an image. Linked with ?v=<last change>, so it can be cached for a long time.

export async function GET(_request: NextRequest, { params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  if (!isDbConfigured() || !/^u-[0-9a-f]{10}$/.test(handle)) {
    return new NextResponse(null, { status: 404 });
  }
  try {
    const [row] = await query<{ avatar_image: string | null }>("select avatar_image from profiles where handle = $1", [handle]);
    const match = row?.avatar_image?.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/);
    if (!match) {
      return new NextResponse(null, { status: 404 });
    }
    return new NextResponse(Buffer.from(match[2], "base64"), {
      headers: { "Content-Type": match[1], "Cache-Control": "public, max-age=604800, s-maxage=2592000, immutable" },
    });
  } catch {
    return new NextResponse(null, { status: 503 });
  }
}
