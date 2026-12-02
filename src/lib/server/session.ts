import { createHmac, timingSafeEqual } from "node:crypto";
import type { NextRequest, NextResponse } from "next/server";

// The signed-in person, as a small httpOnly cookie: "<profile id>.<expiry seconds>.<signature>".
// The signature is an HMAC with SESSION_SECRET, so the browser can carry the cookie but cannot make
// or change one. It is issued only after /api/auth/google has checked the Google token with Google.

export const SESSION_COOKIE = "tc_session";
const MAX_AGE_SECONDS = 180 * 24 * 60 * 60;

function sign(payload: string): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    throw new Error("SESSION_SECRET is not set");
  }
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export function isSessionConfigured(): boolean {
  return Boolean(process.env.SESSION_SECRET);
}

export function setSessionCookie(response: NextResponse, profileId: string) {
  const expires = Math.floor(Date.now() / 1000) + MAX_AGE_SECONDS;
  const payload = `${profileId}.${expires}`;
  response.cookies.set(SESSION_COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

export function clearSessionCookie(response: NextResponse) {
  response.cookies.set(SESSION_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
}

// The profile id of the signed-in person, or null when there is no valid, unexpired cookie.
export function readSession(request: NextRequest): string | null {
  if (!isSessionConfigured()) {
    return null;
  }
  const raw = request.cookies.get(SESSION_COOKIE)?.value;
  const parts = raw?.split(".");
  if (!parts || parts.length !== 3) {
    return null;
  }
  const [profileId, expires, signature] = parts;
  const expected = Buffer.from(sign(`${profileId}.${expires}`));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) {
    return null;
  }
  if (!(Number(expires) > Date.now() / 1000)) {
    return null;
  }
  return /^[0-9a-f-]{36}$/.test(profileId) ? profileId : null;
}
