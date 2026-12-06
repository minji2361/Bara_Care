# 발아 (Bara Care)

나를 이해하는 시간, 성장의 시작 — 자기이해 상담 공간 홈페이지.

## 구조

```
index.html            # 페이지 마크업
assets/
  css/style.css       # 전체 스타일
  js/main.js          # 모바일 메뉴, 모달 공통 함수(openModal/closeModals), 문의 모달
  js/test.js          # 10문항 성향 테스트
  js/auth.js          # 로그인 (현재 시연용, 실제 인증 아님)
  js/rollpaper.js     # 응원의 롤페이퍼 (현재 localStorage 저장)
```

스크립트는 `main.js` → `test.js` → `auth.js` → `rollpaper.js` 순서로 로드됩니다
(`auth.js`가 테스트 버튼 문구를 바꾸고, 모든 모듈이 `main.js`의 모달 함수를 사용).

## 실행

빌드 과정 없이 `index.html`을 브라우저로 열면 됩니다. 로컬 서버가 필요하면:

```
npx serve .
```
