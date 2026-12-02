import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { isDbConfigured, query } from "@/lib/server/db";

// Makes a short link (/s/<code>) for a course: POST { placeIds, title, lang, custom } → { code }.
// The code comes from the course itself (same stops, title and places → same code), so sharing a
// course again reuses its link. Anyone may make one: sharing does not need an account.

export const dynamic = "force-dynamic";

const ID_PATTERN = /^[\w.:-]{1,100}$/;
const BASE62 = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";

function codeFor(payload: string): string {
  // 48 bits of the hash as 8 base-62 characters.
  let value = BigInt(`0x${createHash("sha256").update(payload).digest("hex").slice(0, 12)}`);
  let code = "";
  for (let index = 0; index < 8; index += 1) {
    code = BASE62[Number(value % BigInt(62))] + code;
    value /= BigInt(62);
  }
  return code;
}

export async function POST(request: NextRequest) {
  if (!isDbConfigured()) {
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }
  const placeIds = Array.isArray(body.placeIds)
    ? body.placeIds.filter((id): id is string => typeof id === "string" && ID_PATTERN.test(id)).slice(0, 40)
    : [];
  if (placeIds.length < 2) {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }
  const title = typeof body.title === "string" ? body.title.slice(0, 120) : "";
  const lang = typeof body.lang === "string" && /^(ko|en|ja|zh)$/.test(body.lang) ? body.lang : null;
  const custom = Array.isArray(body.custom) && JSON.stringify(body.custom).length <= 8000 ? body.custom.slice(0, 20) : null;

  const code = codeFor(JSON.stringify([placeIds, title, lang, custom]));
  try {
    await query(
      `insert into share_links (code, place_ids, title, lang, custom) values ($1, $2, $3, $4, $5)
       on conflict (code) do nothing`,
      [code, placeIds, title, lang, custom === null ? null : JSON.stringify(custom)],
    );
    return NextResponse.json({ code });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}
