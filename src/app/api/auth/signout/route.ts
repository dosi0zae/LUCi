import { NextResponse } from "next/server";
import { clearSessionCookie } from "@/lib/server/session";

// Ends the server session. What is on the device stays there; only the link to the account goes.
export async function POST() {
  const response = NextResponse.json({ ok: true });
  clearSessionCookie(response);
  return response;
}
