import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

import { isAuthenticated } from "@/lib/auth";
import {
  EMPTY_PROFILE,
  PROFILE_LIMITS,
  PROFILE_PHOTO_BUCKET,
  normalizeProfile,
  profilePhotoPath,
} from "@/lib/profile";
import { PUBLIC_PROFILE_TAG, getCounselorUserId } from "@/lib/profile-server";
import { createAdminClient } from "@/lib/supabase-admin";

const PROFILE_COLUMNS = "name, photo_url, intro, career, is_public";

/** 내 프로필 조회 */
export async function GET() {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const { userId, error: sessionError } = await getCounselorUserId();
  if (!userId) {
    return NextResponse.json({ error: sessionError }, { status: 401 });
  }

  const admin = createAdminClient();
  if (!admin) {
    return NextResponse.json({ error: "서버에 SUPABASE_SERVICE_ROLE_KEY 가 설정되지 않았습니다." }, { status: 500 });
  }

  const { data, error } = await admin
    .from("counselors")
    .select(PROFILE_COLUMNS)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ data: data ? normalizeProfile(data) : EMPTY_PROFILE });
}

/** 내 프로필 저장 */
export async function PUT(request: Request) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const { userId, error: sessionError } = await getCounselorUserId();
  if (!userId) {
    return NextResponse.json({ error: sessionError }, { status: 401 });
  }

  const admin = createAdminClient();
  if (!admin) {
    return NextResponse.json({ error: "서버에 SUPABASE_SERVICE_ROLE_KEY 가 설정되지 않았습니다." }, { status: 500 });
  }

  const body = await request.json().catch(() => null);
  const profile = normalizeProfile(body);

  if (!profile.name) {
    return NextResponse.json({ error: `이름을 입력해 주세요. (${PROFILE_LIMITS.name}자 이내)` }, { status: 400 });
  }

  // 사진은 이 계정이 /api/profile/photo 로 올린 파일만 허용한다.
  const photoPath = profilePhotoPath(profile.photo_url);
  if (profile.photo_url && !photoPath?.startsWith(`${userId}/`)) {
    return NextResponse.json({ error: "사진을 다시 올려 주세요." }, { status: 400 });
  }

  const { data, error } = await admin
    .from("counselors")
    .update({ ...profile, updated_at: new Date().toISOString() })
    .eq("user_id", userId)
    .select(PROFILE_COLUMNS)
    .maybeSingle();

  if (error) {
    const missingColumn = error.message.includes("column") && error.message.includes("does not exist");
    return NextResponse.json(
      {
        error: missingColumn
          ? "DB에 프로필 항목이 없습니다. Supabase SQL Editor에서 supabase/migrations/20261206_counselor_profile.sql 을 실행해 주세요."
          : error.message,
      },
      { status: 400 },
    );
  }
  if (!data) {
    return NextResponse.json(
      { error: "코치 정보를 찾을 수 없습니다. 로그아웃 후 다시 로그인해 주세요." },
      { status: 404 },
    );
  }

  // 지금 쓰는 사진 말고 이 계정 폴더에 남은 파일(바꾸기 전 사진, 올리고 저장 안 한 사진)을 정리한다.
  try {
    const { data: files } = await admin.storage.from(PROFILE_PHOTO_BUCKET).list(userId);
    const stale = (files ?? [])
      .map((file) => `${userId}/${file.name}`)
      .filter((path) => path !== photoPath);
    if (stale.length) {
      await admin.storage.from(PROFILE_PHOTO_BUCKET).remove(stale);
    }
  } catch {
    // 프로필은 이미 저장됐으므로 정리 실패로 요청을 실패시키지 않는다.
  }

  revalidateTag(PUBLIC_PROFILE_TAG);

  return NextResponse.json({ data: normalizeProfile(data) });
}
