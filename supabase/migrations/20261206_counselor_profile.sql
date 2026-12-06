-- 상담사 프로필 (계정 1개 = 프로필 1개)
-- counselors 행에 홈 "상담사 소개" 섹션용 항목을 추가하고, 프로필 사진 버킷을 만든다.
-- Supabase 대시보드 → SQL Editor 에서 전체 실행. 여러 번 실행해도 안전합니다(idempotent).

alter table public.counselors add column if not exists intro text not null default '';
alter table public.counselors add column if not exists career jsonb not null default '[]'::jsonb;
alter table public.counselors add column if not exists is_public boolean not null default false;
alter table public.counselors add column if not exists updated_at timestamptz not null default now();

-- 홈에서 공개 프로필을 찾을 때 사용
create index if not exists idx_counselors_is_public on public.counselors (is_public, updated_at desc);

-- 프로필 사진: 공개 읽기. 업로드·삭제는 서버 API(서비스 롤)만 하므로 쓰기 정책은 두지 않는다.
insert into storage.buckets (id, name, public)
values ('profile-photos', 'profile-photos', true)
on conflict (id) do nothing;

drop policy if exists "profile_photos_public_read" on storage.objects;
create policy "profile_photos_public_read"
  on storage.objects for select to public
  using (bucket_id = 'profile-photos');
