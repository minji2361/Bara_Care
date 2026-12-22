import { NextResponse } from "next/server";

import { isAuthenticated } from "@/lib/auth";
import {
  MESSAGE_DELETE_LIMIT,
  MESSAGE_FETCH_LIMIT,
  VERDICTS,
  isValidDateString,
  judgeTexts,
  prepareBannedWords,
  type MessageWithVerdict,
  type RollpaperMessage,
  type Verdict,
  type VerdictCounts,
} from "@/lib/rollpaper";
import { createAdminClient } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

const COLUMNS = "id, name, message, created_at";
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DELETE_CHUNK = 100;
const DAY_MS = 24 * 60 * 60 * 1000;

const MISSING_TABLE_MESSAGE =
  "DB에 롤페이퍼 테이블이 없습니다. Supabase SQL Editor에서 supabase/migrations/20261222_rollpaper.sql 을 실행해 주세요.";

function tableMissing(message: string) {
  return message.includes("rollpaper_") && (message.includes("does not exist") || message.includes("schema cache"));
}

/** 한국 시간 기준 날짜(YYYY-MM-DD)의 자정을 UTC ISO 문자열로 바꾼다. days 만큼 더한 날의 자정. */
function kstMidnightIso(date: string, addDays = 0): string {
  return new Date(Date.parse(`${date}T00:00:00+09:00`) + addDays * DAY_MS).toISOString();
}

// 이 경로는 미들웨어가 보호하지 않으므로 핸들러에서 직접 로그인을 확인한다.

/**
 * 메시지 목록 (최신순, 최대 MESSAGE_FETCH_LIMIT 건)
 * ?from=YYYY-MM-DD&to=YYYY-MM-DD  작성일 범위 (한국 시간, 양쪽 날짜 포함)
 * ?verdicts=caution,danger        금지어 판정 종류 (없으면 전체)
 * counts 는 판정 필터를 적용하기 전(기간만 적용한) 건수다.
 */
export async function GET(request: Request) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const params = new URL(request.url).searchParams;
  const from = params.get("from")?.trim() ?? "";
  const to = params.get("to")?.trim() ?? "";
  if ((from && !isValidDateString(from)) || (to && !isValidDateString(to))) {
    return NextResponse.json({ error: "날짜 형식이 올바르지 않습니다." }, { status: 400 });
  }
  if (from && to && from > to) {
    return NextResponse.json({ error: "시작일이 종료일보다 늦을 수 없습니다." }, { status: 400 });
  }

  const verdictParam = (params.get("verdicts") ?? "").split(",").filter(Boolean);
  const wanted = verdictParam.filter((v): v is Verdict => (VERDICTS as string[]).includes(v));
  if (wanted.length !== verdictParam.length) {
    return NextResponse.json({ error: "판정 값이 올바르지 않습니다." }, { status: 400 });
  }

  const admin = createAdminClient();
  if (!admin) {
    return NextResponse.json({ error: "서버에 SUPABASE_SERVICE_ROLE_KEY 가 설정되지 않았습니다." }, { status: 500 });
  }

  let query = admin
    .from("rollpaper_messages")
    .select(COLUMNS)
    .order("created_at", { ascending: false })
    .limit(MESSAGE_FETCH_LIMIT);
  if (from) query = query.gte("created_at", kstMidnightIso(from));
  if (to) query = query.lt("created_at", kstMidnightIso(to, 1));

  const [messagesResult, wordsResult] = await Promise.all([
    query,
    admin.from("rollpaper_banned_words").select("word"),
  ]);

  const failure = messagesResult.error ?? wordsResult.error;
  if (failure) {
    return NextResponse.json({ error: tableMissing(failure.message) ? MISSING_TABLE_MESSAGE : failure.message }, { status: 400 });
  }

  const messages = (messagesResult.data ?? []) as RollpaperMessage[];
  const words = prepareBannedWords((wordsResult.data ?? []).map((row: { word: string }) => row.word));

  const counts: VerdictCounts = { pass: 0, caution: 0, danger: 0, total: messages.length };
  const judged: MessageWithVerdict[] = messages.map((item) => {
    const { verdict, matched } = judgeTexts([item.name, item.message], words);
    counts[verdict] += 1;
    return { ...item, verdict, matched };
  });

  const data = wanted.length > 0 ? judged.filter((item) => wanted.indexOf(item.verdict) !== -1) : judged;

  return NextResponse.json({ data, counts, truncated: messages.length >= MESSAGE_FETCH_LIMIT });
}

/** 선택한 메시지 삭제: body = { ids: string[] } */
export async function DELETE(request: Request) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const rawIds: unknown = body?.ids;
  if (!Array.isArray(rawIds) || rawIds.length === 0) {
    return NextResponse.json({ error: "삭제할 메시지를 선택해 주세요." }, { status: 400 });
  }
  if (rawIds.length > MESSAGE_DELETE_LIMIT) {
    return NextResponse.json({ error: `한 번에 ${MESSAGE_DELETE_LIMIT}건까지 삭제할 수 있습니다.` }, { status: 400 });
  }
  if (!rawIds.every((id) => typeof id === "string" && UUID_PATTERN.test(id))) {
    return NextResponse.json({ error: "잘못된 요청입니다." }, { status: 400 });
  }
  const ids = Array.from(new Set(rawIds as string[]));

  const admin = createAdminClient();
  if (!admin) {
    return NextResponse.json({ error: "서버에 SUPABASE_SERVICE_ROLE_KEY 가 설정되지 않았습니다." }, { status: 500 });
  }

  // 한 번에 너무 많은 id 를 URL 에 싣지 않도록 나눠서 지운다.
  let deleted = 0;
  for (let i = 0; i < ids.length; i += DELETE_CHUNK) {
    const chunk = ids.slice(i, i + DELETE_CHUNK);
    const { data, error } = await admin.from("rollpaper_messages").delete().in("id", chunk).select("id");
    if (error) {
      return NextResponse.json({ error: error.message, deleted }, { status: 400 });
    }
    deleted += data?.length ?? 0;
  }

  return NextResponse.json({ ok: true, deleted });
}
