// @ts-nocheck — 시안(baro_draft.html)의 원본 스크립트를 그대로 옮긴 코드
export function initRollpaper(){
  // Rollpaper demo: browser-local persistence only; no remote publication.
  const ROLL_KEY = 'bala_rollpaper_v1';
  const rollForm = document.getElementById('rollForm');
  const rollWall = document.getElementById('rollWall');
  const rollMessage = document.getElementById('rollMessage');
  const rollNickname = document.getElementById('rollNickname');
  const rollCounter = document.getElementById('rollCounter');
  const rollStatus = document.getElementById('rollStatus');
  function readRolls(){try{const v=JSON.parse(localStorage.getItem(ROLL_KEY)||'[]');return Array.isArray(v)?v:[]}catch(e){return []}}
  function writeRolls(v){try{localStorage.setItem(ROLL_KEY,JSON.stringify(v));return true}catch(e){return false}}
  function makeEl(tag,cls,content){const el=document.createElement(tag);if(cls)el.className=cls;if(content!==undefined)el.textContent=content;return el}
  function renderRolls(){
    const rolls=readRolls();rollWall.replaceChildren();
    if(!rolls.length){const empty=makeEl('div','roll-empty','아직 작성한 응원 메시지가 없어요. 첫 번째 응원을 남겨보세요 🌱');rollWall.appendChild(empty);return}
    rolls.forEach(note=>{
      const card=makeEl('article','roll-note');
      card.appendChild(makeEl('div','quote','“'));
      card.appendChild(makeEl('p','',note.message));
      card.appendChild(makeEl('div','sign','— '+note.name));
      const remove=makeEl('button','remove','내 메시지 삭제');remove.type='button';
      remove.addEventListener('click',()=>{const next=readRolls().filter(v=>v.id!==note.id);writeRolls(next);renderRolls();rollStatus.textContent='이 브라우저에 저장된 메시지를 삭제했습니다.'});
      card.appendChild(remove);rollWall.appendChild(card);
    });
  }
  rollMessage.addEventListener('input',()=>rollCounter.textContent=rollMessage.value.length+' / 180자');
  rollForm.addEventListener('submit',e=>{
    e.preventDefault();const name=rollNickname.value.trim();const message=rollMessage.value.trim();
    if(!name || !message){rollStatus.textContent='작성자와 응원 문구를 입력해 주세요.';return}
    if(name.length>18 || message.length>180){rollStatus.textContent='입력 가능한 글자 수를 확인해 주세요.';return}
    const rolls=readRolls();rolls.unshift({id:String(Date.now())+'_'+Math.random().toString(36).slice(2),name,message});
    if(!writeRolls(rolls.slice(0,40))){rollStatus.textContent='브라우저 저장소를 사용할 수 없습니다. 개인 브라우저 설정을 확인해 주세요.';return}
    rollForm.reset();rollCounter.textContent='0 / 180자';rollStatus.textContent='내 브라우저의 롤페이퍼에 응원 메시지를 붙였습니다!';renderRolls();
  });
  renderRolls();
}
