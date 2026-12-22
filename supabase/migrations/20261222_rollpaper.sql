-- 응원의 롤페이퍼: 메시지 / 금지어
-- Supabase 대시보드 → SQL Editor 에서 전체 실행. 여러 번 실행해도 안전합니다(idempotent).
-- 두 테이블 모두 RLS 를 켜고 정책은 만들지 않습니다.
-- 브라우저(anon / authenticated)에서는 직접 읽고 쓸 수 없고, 서버 API(service role)만 접근합니다.
-- IP 주소 등 방문자를 식별하는 정보는 저장하지 않습니다.

-- 1) 응원 메시지 (누적 저장. 수정 불가, 삭제는 관리자만 — 서버 API 에서 처리)
create table if not exists public.rollpaper_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 18),
  message text not null check (char_length(message) between 1 and 180),
  created_at timestamptz not null default now()
);

-- 최신순 목록, 시간당 작성 수 집계에 사용
create index if not exists idx_rollpaper_messages_created_at
  on public.rollpaper_messages (created_at desc);

alter table public.rollpaper_messages enable row level security;

-- 2) 금지어 (관리자가 추가/삭제)
create table if not exists public.rollpaper_banned_words (
  id uuid primary key default gen_random_uuid(),
  word text not null check (char_length(word) between 1 and 50),
  created_at timestamptz not null default now()
);

-- 대소문자만 다른 같은 단어의 중복 등록을 막는다.
create unique index if not exists uq_rollpaper_banned_words_word
  on public.rollpaper_banned_words (lower(word));

alter table public.rollpaper_banned_words enable row level security;
