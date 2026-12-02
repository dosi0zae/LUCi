import { NextRequest, NextResponse } from "next/server";
import { COURSE_ID_PATTERN, readComments } from "@/lib/server/community";
import { isDbConfigured, query } from "@/lib/server/db";
import { readSession } from "@/lib/server/session";

// Course comments. Anyone can read; writing and deleting need a signed-in account.
// GET ?courseId=  ·  POST { courseId, text }  ·  DELETE ?id=  (own comments only; kept as deleted, not erased)

export const dynamic = "force-dynamic";

const MAX_LENGTH = 500;

export async function GET(request: NextRequest) {
  const courseId = request.nextUrl.searchParams.get("courseId") ?? "";
  if (!isDbConfigured() || !COURSE_ID_PATTERN.test(courseId)) {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }
  try {
    return NextResponse.json({ comments: await readComments(courseId, readSession(request)) });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  const userId = isDbConfigured() ? readSession(request) : null;
  if (!userId) {
    return NextResponse.json({ error: "not_signed_in" }, { status: 401 });
  }
  let courseId = "";
  let text = "";
  try {
    const body = await request.json();
    courseId = typeof body?.courseId === "string" ? body.courseId : "";
    text = typeof body?.text === "string" ? body.text.trim() : "";
  } catch {
    // falls through to the check below
  }
  if (!COURSE_ID_PATTERN.test(courseId) || !text || text.length > MAX_LENGTH) {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }
  try {
    // A person's course must exist and be visible to others (or be their own) to take comments.
    if (courseId.startsWith("mine-")) {
      const [course] = await query(
        "select 1 from courses where id = $1 and not hidden and (visibility in ('public', 'link') or author_id = $2)",
        [courseId, userId],
      );
      if (!course) {
        return NextResponse.json({ error: "not_found" }, { status: 404 });
      }
    }
    await query("insert into comments (course_id, user_id, body) values ($1, $2, $3)", [courseId, userId, text]);
    return NextResponse.json({ comments: await readComments(courseId, userId) });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}

export async function DELETE(request: NextRequest) {
  const userId = isDbConfigured() ? readSession(request) : null;
  if (!userId) {
    return NextResponse.json({ error: "not_signed_in" }, { status: 401 });
  }
  const id = request.nextUrl.searchParams.get("id") ?? "";
  if (!/^[0-9a-f-]{36}$/.test(id)) {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }
  try {
    const [row] = await query<{ course_id: string }>(
      "update comments set deleted_at = now() where id = $1 and user_id = $2 and deleted_at is null returning course_id",
      [id, userId],
    );
    if (!row) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }
    return NextResponse.json({ comments: await readComments(row.course_id, userId) });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}
