import type { PublicProfile } from "@/lib/profile";

/** 상담사 소개 카드 — 홈 "상담사 소개" 섹션과 프로필 작성 화면의 미리보기가 함께 쓴다. */
export function ProfileCard({ profile }: { profile: PublicProfile }) {
  const { name, photo_url, intro, career } = profile;

  return (
    <div className="team-box profile-card">
      <div className="avatar">
        {photo_url ? (
          // Supabase Storage의 공개 이미지 — 크기가 작고 원형으로 잘라 보여주므로 일반 img를 쓴다.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo_url} alt={`${name} 사진`} />
        ) : (
          <span aria-hidden="true">🌱</span>
        )}
      </div>
      <div>
        <h3 className="profile-name">{name || "이름"}</h3>
        {intro && <p className="profile-intro">{intro}</p>}
        {career.length > 0 && (
          <ul className="profile-career">
            {career.map((item, i) => (
              <li key={`${i}-${item}`}>{item}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
