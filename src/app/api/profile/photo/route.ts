import { NextResponse } from "next/server";

import { isAuthenticated } from "@/lib/auth";
import { PROFILE_LIMITS, PROFILE_PHOTO_BUCKET, PROFILE_PHOTO_TYPES } from "@/lib/profile";
import { getCounselorUserId } from "@/lib/profile-server";
import { createAdminClient } from "@/lib/supabase-admin";

/** 프로필 사진 업로드 — 올린 사진의 공개 URL을 돌려준다. 프로필에 반영하려면 저장을 따로 해야 한다. */
export async function POST(request: Request) {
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

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "사진 파일을 선택해 주세요." }, { status: 400 });
  }

  const ext = PROFILE_PHOTO_TYPES[file.type];
  if (!ext) {
    return NextResponse.json({ error: "JPG 또는 PNG 사진만 올릴 수 있습니다." }, { status: 400 });
  }
  if (file.size > PROFILE_LIMITS.photoBytes) {
    return NextResponse.json({ error: "사진은 5MB 이하로 올려 주세요." }, { status: 400 });
  }

  const path = `${userId}/${Date.now()}.${ext}`;
  const { error } = await admin.storage
    .from(PROFILE_PHOTO_BUCKET)
    .upload(path, Buffer.from(await file.arrayBuffer()), { contentType: file.type, upsert: false });

  if (error) {
    const missingBucket = /bucket/i.test(error.message) && /not found/i.test(error.message);
    return NextResponse.json(
      {
        error: missingBucket
          ? "사진 저장소가 없습니다. Supabase SQL Editor에서 supabase/migrations/20261206_counselor_profile.sql 을 실행해 주세요."
          : error.message,
      },
      { status: 400 },
    );
  }

  const { data } = admin.storage.from(PROFILE_PHOTO_BUCKET).getPublicUrl(path);
  return NextResponse.json({ url: data.publicUrl });
}
