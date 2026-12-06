import { NextResponse } from "next/server";

import { SESSION_COOKIE, createSessionToken, validateAdminCredentials } from "@/lib/auth";
import { sessionCookieOptions } from "@/lib/session-token";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const id = typeof body?.id === "string" ? body.id.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";

  if (!id || !password) {
    return NextResponse.json({ error: "아이디와 비밀번호를 입력해 주세요." }, { status: 400 });
  }

  if (!process.env.ADMIN_ID || !process.env.ADMIN_PASSWORD) {
    return NextResponse.json(
      {
        error:
          "서버에 로그인 환경 변수가 없습니다. Vercel → Settings → Environment Variables 에 ADMIN_ID, ADMIN_PASSWORD, SESSION_SECRET 을 등록한 뒤 Redeploy 하세요.",
      },
      { status: 500 },
    );
  }

  if (!validateAdminCredentials(id, password)) {
    return NextResponse.json({ error: "아이디 또는 비밀번호가 올바르지 않습니다." }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true, role: "coach" });
  response.cookies.set(SESSION_COOKIE, createSessionToken("coach"), sessionCookieOptions);
  return response;
}
