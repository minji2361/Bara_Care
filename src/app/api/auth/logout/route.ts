import { NextResponse } from "next/server";

import { SESSION_COOKIE } from "@/lib/auth";
import { sessionCookieOptions } from "@/lib/session-token";

export async function POST() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, "", { ...sessionCookieOptions, maxAge: 0 });
  return response;
}
