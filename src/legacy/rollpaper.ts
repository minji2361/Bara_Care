// @ts-nocheck — 시안(baro_draft.html)의 원본 스크립트를 옮긴 코드
// 응원 메시지 저장 기능은 준비 중이라, 작성 버튼을 눌러도 아무것도 저장하지 않고 안내만 보여준다.
export function initRollpaper(){
  const rollForm = document.getElementById('rollForm');
  const rollWall = document.getElementById('rollWall');
  const rollMessage = document.getElementById('rollMessage');
  const rollCounter = document.getElementById('rollCounter');
  const rollStatus = document.getElementById('rollStatus');
  function makeEl(tag,cls,content){const el=document.createElement(tag);if(cls)el.className=cls;if(content!==undefined)el.textContent=content;return el}
  rollWall.replaceChildren(makeEl('div','roll-empty','곧 응원 메시지를 남길 수 있어요 🌱'));
  rollMessage.addEventListener('input',()=>rollCounter.textContent=rollMessage.value.length+' / 180자');
  rollForm.addEventListener('submit',e=>{
    e.preventDefault();
    rollStatus.textContent='응원 메시지 남기기는 곧 열릴 예정이에요. 조금만 기다려 주세요 🌱';
  });
}
