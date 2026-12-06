// @ts-nocheck — 시안(baro_draft.html)의 auth.js updateProfile()을 옮긴 코드.
// 로그인 여부는 시연용 sessionStorage 대신 서버 세션(useAuth)에서 받는다.
// 헤더 로그인/로그아웃 버튼 문구는 AuthNavItem 컴포넌트가 담당한다.
export function applyLoginLabels(on){
 document.querySelectorAll('[data-test]').forEach(button=>{
   const original=button.dataset.originalText || button.textContent;
   button.dataset.originalText=original;
   button.textContent=on?'심층 검사 →':original;
 });
 document.getElementById('testHeading').textContent=on?'심층 검사':'10문항 무료 성향 테스트';
 const sectionHeading=document.getElementById('selfcheckHeading');
 if(sectionHeading)sectionHeading.innerHTML=on?'심층 검사':'10문항 무료<br>성향 탐색';
 const testInfo=document.getElementById('testInfo');
 testInfo.textContent=on
  ? '로그인 화면에서 심층 검사로 표시되지만, 현재 시안의 검사는 로그인 전과 동일한 10문항입니다. 정식 심층 검사는 별도의 문항 및 검증 절차가 필요합니다. 이 검사는 진단 도구가 아니며 응답은 브라우저 안에서만 처리됩니다.'
  : '9가지 성향 유형의 특징을 참고해 새로 작성한 10문항 간이 탐색입니다. 공식·표준화 검사나 진단이 아니며 결과는 유형 후보를 제안할 뿐입니다. 응답은 브라우저 안에서만 처리됩니다.';
}
