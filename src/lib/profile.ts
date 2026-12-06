/** 상담사 프로필 — 화면(작성/미리보기)과 서버 API가 함께 쓰는 형식과 제한값 */

export const PROFILE_LIMITS = {
  name: 20,
  intro: 60,
  careerItems: 10,
  careerItem: 80,
  photoBytes: 5 * 1024 * 1024,
} as const;

export const PROFILE_PHOTO_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
};

export const PROFILE_PHOTO_BUCKET = "profile-photos";

/** 홈 화면에 보여주는 공개 항목 */
export type PublicProfile = {
  name: string;
  photo_url: string | null;
  intro: string;
  career: string[];
};

/** 작성 화면에서 다루는 항목 (공개 항목 + 공개 여부) */
export type ProfileForm = PublicProfile & {
  is_public: boolean;
};

export const EMPTY_PROFILE: ProfileForm = {
  name: "",
  photo_url: null,
  intro: "",
  career: [],
  is_public: false,
};

function cleanText(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

/** DB 행이나 요청 본문을 안전한 프로필 값으로 정리한다 (길이 제한, 빈 줄 제거). */
export function normalizeProfile(raw: unknown): ProfileForm {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const career = Array.isArray(r.career)
    ? r.career
        .map((item) => cleanText(item, PROFILE_LIMITS.careerItem))
        .filter(Boolean)
        .slice(0, PROFILE_LIMITS.careerItems)
    : [];
  const photo = typeof r.photo_url === "string" && r.photo_url.trim() ? r.photo_url.trim() : null;

  return {
    name: cleanText(r.name, PROFILE_LIMITS.name),
    photo_url: photo,
    intro: cleanText(r.intro, PROFILE_LIMITS.intro),
    career,
    is_public: r.is_public === true,
  };
}

/** 사진 공개 URL에서 스토리지 경로만 뽑는다 (이 버킷 밖의 URL이면 null). */
export function profilePhotoPath(url: string | null | undefined): string | null {
  if (!url) return null;
  const marker = `/storage/v1/object/public/${PROFILE_PHOTO_BUCKET}/`;
  const idx = url.indexOf(marker);
  if (idx === -1) return null;
  try {
    return decodeURIComponent(url.slice(idx + marker.length));
  } catch {
    return null;
  }
}
