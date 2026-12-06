# 발아 (Bara Care)

나를 이해하는 시간, 성장의 시작 — 자기이해 상담 공간 홈페이지.

## Stack

- Next.js 14.2.5 (App Router), React 18, TypeScript 5
- Supabase (Postgres + Auth + Storage) — ORM 없이 SQL 파일로 관리
- 스타일: 홈은 시안 CSS 그대로 (`src/styles/globals.css`), 대시보드/인터뷰는 Tailwind 3 (발아 팔레트)

## 실행

```bash
cp .env.example .env.local   # 값 입력
npm install
npm run dev                  # http://localhost:3000
npm run build && npm start   # 운영 빌드
```

## 환경 변수

| 키 | 설명 |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase 프로젝트 API |
| `SUPABASE_SERVICE_ROLE_KEY` | 서버 전용. 인터뷰/대상자 저장·삭제 시 RLS 우회 (`src/lib/supabase-admin.ts`) |
| `ADMIN_ID` | 로그인 아이디 (이메일 형식, 대소문자 무시) |
| `ADMIN_PASSWORD` | 로그인 비밀번호 |
| `SESSION_SECRET` | 세션 쿠키 서명용 임의 문자열. 운영 환경에서 없으면 서버가 오류를 냅니다. |

Vercel에 배포할 때는 Project → Settings → Environment Variables에 같은 키를 등록하고 Redeploy 하세요.

## Supabase 셋업 (처음 한 번)

1. Supabase에서 새 프로젝트를 만들고, SQL Editor에서 [supabase/schema.sql](supabase/schema.sql) 전체를 실행합니다.
2. Authentication → Providers → Email 에서 **Confirm email** 을 끕니다.
3. `.env.local`에 Supabase 키를 넣고 로그인하면, 같은 이메일/비밀번호로 Supabase 사용자와 `counselors` 행이 자동으로 만들어집니다.

## 대시보드 / 인터뷰

genie-site의 화면을 그대로 옮겨 왔고(내용·기능 동일), 색상만 발아 팔레트로 바꿨습니다.

- **대시보드** (`/dashboard`): 코칭 대상자 등록(비밀유지 서약서 + 서명), 목록·검색·삭제, 대상자별 검사
  (애착유형, 핵심감정, 성격유형 1·2, 4도형, 6도형, 인생그래프) 입력과 결과 보기
- **인터뷰** (`/interview`): 인터뷰지 작성·조회·수정·삭제, 인터뷰지(구) 분류
- 데이터는 로그인한 코치(Supabase Auth 사용자) 기준으로 저장/조회됩니다.
- 디자인: `tailwind.config.ts`에서 gray/blue/indigo 등 genie 화면이 쓰는 색 이름을 발아 색으로 다시 정의했습니다.
  Tailwind 기본 reset(preflight)은 홈 화면에 영향을 주지 않도록 끄고, `.dash-shell` 안에만 적용합니다.

## 구조

```
src/
  app/
    page.tsx                 # 홈 (시안 마크업)
    login/                   # 로그인 페이지
    dashboard/, interview/   # 로그인 후 화면 (AuthShell + DashboardNav), genie-site에서 이식
    api/auth/{login,logout,me}
    api/interview/, api/participant/   # 인터뷰·대상자 서버 API (isAuthenticated 직접 확인)
    api/supabaseApi.ts       # 클라이언트 데이터 함수
    lib/                     # 검사 문항/해설 데이터, 브라우저용 Supabase 클라이언트
    context/AuthContext.tsx  # 클라이언트 로그인 상태, 5분마다 세션 갱신
  components/
    AuthNavItem.tsx          # 홈 헤더 로그인/로그아웃 버튼
    DashboardNavItem.tsx     # 로그인 시 홈 메뉴에 대시보드/인터뷰/프로필 추가
    DashboardNav.tsx         # 로그인 후 상단 메뉴: 홈 / 대시보드 / 인터뷰 / 로그아웃
    AuthShell.tsx            # 대시보드/인터뷰 공통 레이아웃
    HomeScripts.tsx          # 홈 시안 스크립트 실행
  legacy/                    # 시안 원본 JS (메뉴·모달, 성향 테스트, 롤페이퍼, 로그인 문구)
  lib/
    auth.ts                  # 세션 토큰 서명/검증 (Node), 계정 확인
    session-token.ts         # 토큰 형식 (Node/Edge 공용)
    supabase-admin.ts        # service-role 클라이언트 (RLS 우회 — 호출하는 라우트가 인증 확인 필수)
    brandcolor.ts            # 발아 색상 토큰
  middleware.ts              # /dashboard, /interview 보호 + 슬라이딩 세션
supabase/schema.sql          # 새 Supabase 프로젝트용 전체 스키마
```

## 로그인 방식

- 계정은 1개 (`ADMIN_ID` / `ADMIN_PASSWORD`). 로그인할 때 같은 이메일/비밀번호로 Supabase Auth에도 로그인합니다
  (실패해도 사이트 로그인은 되며, 대상자 등록·서명 업로드만 안 됩니다).
- 로그인하면 HMAC-SHA256으로 서명한 httpOnly 쿠키(`bara_session`)를 발급하고, 12시간 동안 유지됩니다.
- 활동 중이면 요청마다 만료 시각이 12시간 뒤로 다시 늦춰집니다 (middleware + 5분 주기 `/api/auth/me`).
- `middleware.ts`는 `/api/**` 대부분을 보호하지 않습니다. 로그인이 필요한 API를 추가할 때는 핸들러 안에서 `isAuthenticated()`를 직접 확인하세요.
