# 발아 (Bara Care)

나를 이해하는 시간, 성장의 시작 — 자기이해 상담 공간 홈페이지.

## Stack

- Next.js 14.2.5 (App Router), React 18, TypeScript 5
- 스타일: 시안의 CSS를 그대로 사용 (`src/styles/globals.css`)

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
| `ADMIN_ID` | 로그인 아이디 (이메일 형식, 대소문자 무시) |
| `ADMIN_PASSWORD` | 로그인 비밀번호 |
| `SESSION_SECRET` | 세션 쿠키 서명용 임의 문자열. 운영 환경에서 없으면 서버가 오류를 냅니다. |

Vercel에 배포할 때는 Project → Settings → Environment Variables에 같은 키를 등록하고 Redeploy 하세요.

## 구조

```
src/
  app/
    page.tsx                 # 홈 (시안 마크업)
    login/                   # 로그인 페이지
    dashboard/, interview/   # 로그인 후 화면 (AuthShell + DashboardNav)
    api/auth/{login,logout,me}
    context/AuthContext.tsx  # 클라이언트 로그인 상태, 5분마다 세션 갱신
  components/
    AuthNavItem.tsx          # 홈 헤더 로그인/로그아웃 버튼
    DashboardNavItem.tsx     # 로그인 시 홈 메뉴에 대시보드/인터뷰 추가
    DashboardNav.tsx         # 로그인 후 상단 메뉴: 홈 / 대시보드 / 인터뷰 / 로그아웃
    AuthShell.tsx            # 대시보드/인터뷰 공통 레이아웃
    HomeScripts.tsx          # 홈 시안 스크립트 실행
  legacy/                    # 시안 원본 JS (메뉴·모달, 성향 테스트, 롤페이퍼, 로그인 문구)
  lib/
    auth.ts                  # 세션 토큰 서명/검증 (Node), 계정 확인
    session-token.ts         # 토큰 형식 (Node/Edge 공용)
  middleware.ts              # /dashboard, /interview 보호 + 슬라이딩 세션
```

## 로그인 방식

- 계정은 1개 (`ADMIN_ID` / `ADMIN_PASSWORD`).
- 로그인하면 HMAC-SHA256으로 서명한 httpOnly 쿠키(`bara_session`)를 발급하고, 12시간 동안 유지됩니다.
- 활동 중이면 요청마다 만료 시각이 12시간 뒤로 다시 늦춰집니다 (middleware + 5분 주기 `/api/auth/me`).
- `middleware.ts`는 `/api/**` 대부분을 보호하지 않습니다. 로그인이 필요한 API를 추가할 때는 핸들러 안에서 `isAuthenticated()`를 직접 확인하세요.
