import { createRouteHandlerClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";

import { normalizeProfile, type PublicProfile } from "@/lib/profile";

/** revalidateTag 로 홈의 공개 프로필 캐시를 비울 때 쓰는 태그 */
export const PUBLIC_PROFILE_TAG = "public-profile";

/** 지금 로그인한 코치의 Supabase 사용자 id (counselors.user_id) */
export async function getCounselorUserId(): Promise<{ userId: string | null; error: string | null }> {
  const supabase = createRouteHandlerClient({ cookies });
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.user) {
    return {
      userId: null,
      error: "Supabase 로그인 세션이 없습니다. 로그아웃 후 다시 로그인해 주세요.",
    };
  }
  return { userId: session.user.id, error: null };
}

/**
 * 홈 "상담사 소개" 섹션에 보여줄 공개 프로필.
 * 공개(is_public)로 설정된 프로필 중 가장 최근에 저장된 1개를 공개 항목만 골라 읽는다.
 * 결과는 캐시되고, 프로필을 저장하면 PUBLIC_PROFILE_TAG 로 갱신된다.
 * 설정이 없거나 읽기에 실패하면 null (섹션을 숨김).
 */
export async function getPublicProfile(): Promise<PublicProfile | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;

  try {
    const res = await fetch(
      `${url}/rest/v1/counselors?select=name,photo_url,intro,career&is_public=eq.true&order=updated_at.desc&limit=1`,
      {
        headers: { apikey: key, Authorization: `Bearer ${key}` },
        next: { tags: [PUBLIC_PROFILE_TAG], revalidate: 3600 },
      },
    );
    if (!res.ok) return null;
    const rows = (await res.json()) as unknown[];
    if (!rows.length) return null;

    const { name, photo_url, intro, career } = normalizeProfile(rows[0]);
    if (!name) return null;
    return { name, photo_url, intro, career };
  } catch {
    return null;
  }
}
