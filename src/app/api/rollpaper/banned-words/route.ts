import { NextResponse } from "next/server";

import { isAuthenticated } from "@/lib/auth";
import { validateBannedWord } from "@/lib/rollpaper";
import { createAdminClient } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

const COLUMNS = "id, word, created_at";
const MISSING_TABLE_MESSAGE =
  "DB에 금지어 테이블이 없습니다. Supabase SQL Editor에서 supabase/migrations/20261222_rollpaper.sql 을 실행해 주세요.";

function tableMissing(message: string) {
  return message.includes("rollpaper_banned_words") && (message.includes("does not exist") || message.includes("schema cache"));
}

// 이 경로는 미들웨어가 보호하지 않으므로 핸들러에서 직접 로그인을 확인한다.

/** 금지어 목록 (최신순) */
export async function GET() {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const admin = createAdminClient();
  if (!admin) {
    return NextResponse.json({ error: "서버에 SUPABASE_SERVICE_ROLE_KEY 가 설정되지 않았습니다." }, { status: 500 });
  }

  const { data, error } = await admin
    .from("rollpaper_banned_words")
    .select(COLUMNS)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: tableMissing(error.message) ? MISSING_TABLE_MESSAGE : error.message }, { status: 400 });
  }

  return NextResponse.json({ data: data ?? [] });
}

/** 금지어 추가 */
export async function POST(request: Request) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const { word, error: validationError } = validateBannedWord(body?.word);
  if (validationError) {
    return NextResponse.json({ error: validationError }, { status: 400 });
  }

  const admin = createAdminClient();
  if (!admin) {
    return NextResponse.json({ error: "서버에 SUPABASE_SERVICE_ROLE_KEY 가 설정되지 않았습니다." }, { status: 500 });
  }

  const { data, error } = await admin.from("rollpaper_banned_words").insert({ word }).select(COLUMNS).single();

  if (error) {
    // 23505 = unique_violation (대소문자만 다른 같은 단어 포함)
    if (error.code === "23505") {
      return NextResponse.json({ error: "이미 등록된 금지어입니다." }, { status: 409 });
    }
    return NextResponse.json({ error: tableMissing(error.message) ? MISSING_TABLE_MESSAGE : error.message }, { status: 400 });
  }

  return NextResponse.json({ data }, { status: 201 });
}
