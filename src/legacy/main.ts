// @ts-nocheck — 시안(baro_draft.html)의 원본 스크립트를 그대로 옮긴 코드
// 공통: 모바일 메뉴, 모달, 문의 모달
export function openModal(el){ el.classList.add('open'); el.setAttribute('aria-hidden','false'); document.body.style.overflow='hidden'; }
export function closeModals(){ document.querySelectorAll('.modal-wrap').forEach(el=>{el.classList.remove('open'); el.setAttribute('aria-hidden','true');}); document.body.style.overflow=''; }

export function initMain(){
  const menuButton = document.getElementById('menuButton');
  const navlinks = document.getElementById('navlinks');
  menuButton.addEventListener('click', () => {
    navlinks.classList.toggle('show');
    menuButton.setAttribute('aria-expanded', String(navlinks.classList.contains('show')));
  });
  document.querySelectorAll('.links a').forEach(a => a.addEventListener('click', () => navlinks.classList.remove('show')));
  const testModal = document.getElementById('testModal');
  const contactModal = document.getElementById('contactModal');
  const inquiryText = document.getElementById('inquiryText');
  const interestField = document.getElementById('interestField');
  const copyStatus = document.getElementById('copyStatus');
  document.querySelectorAll('[data-close]').forEach(btn=>btn.addEventListener('click', closeModals));
  document.querySelectorAll('.modal-wrap').forEach(m=>m.addEventListener('click', e=>{ if(e.target===m) closeModals(); }));
  document.addEventListener('keydown', e=>{ if(e.key==='Escape') closeModals(); });
  document.querySelectorAll('[data-contact]').forEach(btn=>btn.addEventListener('click', ()=> {
    if(btn.dataset.interest) { interestField.value = btn.dataset.interest; interestField.dispatchEvent(new Event('change')); }
    openModal(contactModal);
  }));
  interestField.addEventListener('change', ()=>{
    const lines = inquiryText.value.split('\n');
    const idx = lines.findIndex(line => line.startsWith('관심 프로그램:'));
    if(idx > -1) lines[idx] = '관심 프로그램: ' + interestField.value;
    inquiryText.value = lines.join('\n');
  });
  document.getElementById('copyInquiry').addEventListener('click', async()=>{
    try{ await navigator.clipboard.writeText(inquiryText.value); copyStatus.textContent = '문의 문구를 복사했습니다.'; }
    catch(e){ inquiryText.select(); copyStatus.textContent = '텍스트를 선택했습니다. 복사 단축키를 사용해 주세요.'; }
  });
}
