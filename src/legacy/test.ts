// @ts-nocheck — 시안(baro_draft.html)의 원본 스크립트를 그대로 옮긴 코드
import { openModal, closeModals } from './main';

export function initTest(){
  const testModal = document.getElementById('testModal');
  // Original, illustrative statements written for this mockup. Not a standardized personality assessment.
  // Each question asks for one best-matching motivation; choices rotate across all nine types.
  const typeNames={1:'원칙과 개선',2:'도움과 관계',3:'성취와 목표',4:'개성과 의미',5:'탐구와 이해',6:'안전과 신뢰',7:'가능성과 즐거움',8:'주도성과 보호',9:'평온과 조화'};
  const questions=[
   {q:'새로운 일을 맡으면 가장 먼저 무엇이 마음에 걸리나요?',choices:[{t:1,text:'원칙에 맞고 제대로 이루어지는지'},{t:2,text:'주변 사람들이 필요로 하는 도움이 무엇인지'},{t:3,text:'기대에 부응하고 성과를 낼 수 있을지'}]},
   {q:'내가 가장 나답다고 느끼는 순간은?',choices:[{t:4,text:'남들과 다른 내 감정과 의미를 표현할 때'},{t:5,text:'혼자 생각을 깊게 정리하고 이해할 때'},{t:6,text:'믿을 만한 사람들과 계획을 점검할 때'}]},
   {q:'뜻밖에 자유 시간이 생겼을 때 더 끌리는 것은?',choices:[{t:7,text:'새로운 경험을 찾아 즐겁게 보내는 것'},{t:8,text:'미뤄 둔 일을 주도적으로 해결하는 것'},{t:9,text:'서두르지 않고 편안하게 쉬는 것'}]},
   {q:'의견이 충돌할 때 나의 반응에 더 가까운 것은?',choices:[{t:1,text:'옳고 그름과 기준을 분명히 따져본다'},{t:4,text:'내 감정과 진심이 제대로 이해되길 바란다'},{t:7,text:'다른 가능성을 찾으며 분위기를 바꾸고 싶다'}]},
   {q:'친구가 고민을 털어놓을 때 나는?',choices:[{t:2,text:'상대가 편해지도록 먼저 도와주고 싶다'},{t:5,text:'문제의 원인과 맥락을 파악해 본다'},{t:8,text:'상대를 대신해 어려움에 맞서고 싶다'}]},
   {q:'중요한 결정을 앞두면 무엇을 더 중시하나요?',choices:[{t:3,text:'구체적인 목표와 성과를 달성할 수 있는지'},{t:6,text:'예상 위험과 안전장치가 충분한지'},{t:9,text:'주변 사람들과 무리 없이 조화를 이룰지'}]},
   {q:'누군가 나를 칭찬한다면 특히 기쁜 말은?',choices:[{t:1,text:'믿고 맡길 만큼 올바르고 성실하다'},{t:5,text:'깊이 생각하고 아는 것이 많다'},{t:9,text:'곁에 있으면 마음이 편안하다'}]},
   {q:'힘든 시기에 나에게 더 자연스러운 방식은?',choices:[{t:2,text:'관계 속에서 서로에게 힘이 되어 준다'},{t:6,text:'믿을 사람에게 상황을 확인하고 대비한다'},{t:7,text:'새로운 계획과 즐거운 가능성을 찾는다'}]},
   {q:'내가 오래 간직하고 싶은 삶의 모습은?',choices:[{t:3,text:'원하는 목표를 꾸준히 이루는 삶'},{t:4,text:'나만의 의미와 진정성을 지키는 삶'},{t:8,text:'스스로 선택하고 중요한 사람을 지키는 삶'}]},
   {q:'좋은 모임이라고 느끼는 조건은?',choices:[{t:2,text:'서로의 필요를 알아주고 챙겨주는 분위기'},{t:7,text:'새롭고 재미있는 활동을 시도하는 분위기'},{t:9,text:'서로 다투지 않고 편하게 함께하는 분위기'}]}
  ];
  const answers=Array(questions.length).fill(null);let current=0;
  const testContent=document.getElementById('testContent');
  function renderQuestion(){
   if(current>=questions.length){renderResult();return}
   const q=questions[current];const pct=(current+1)*10;
   testContent.innerHTML=`<div class="test-count">질문 ${current+1} / 10 · 성향 탐색</div><div class="progress"><div style="width:${pct}%"></div></div>
   <h3 style="font-size:23px;line-height:1.55;letter-spacing:-.03em;margin:12px 0 18px">${q.q}</h3>
   <p class="fine">세 가지 중 평소 나에게 가장 가까운 것을 하나 선택하세요.</p>
   ${q.choices.map((choice,i)=>`<button class="option ${answers[current]===i?'selected':''}" data-answer="${i}" aria-pressed="${answers[current]===i}">${String.fromCharCode(65+i)}. ${choice.text}</button>`).join('')}
   <div class="test-foot"><button class="btn outline" id="prevBtn" ${current===0?'disabled':''}>← 이전</button><button class="btn" id="nextBtn" ${answers[current]===null?'disabled':''}>${current===9?'결과 보기':'다음 →'}</button></div>`;
   testContent.querySelectorAll('[data-answer]').forEach(b=>b.addEventListener('click',()=>{answers[current]=Number(b.dataset.answer);renderQuestion()}));
   document.getElementById('prevBtn').onclick=()=>{if(current>0){current--;renderQuestion()}};
   document.getElementById('nextBtn').onclick=()=>{if(answers[current]!==null){current++;renderQuestion()}};
  }
  function renderResult(){
   const score=Array(10).fill(0),exposure=Array(10).fill(0);
   questions.forEach((q,i)=>{
     q.choices.forEach(c=>exposure[c.t]++);
     score[q.choices[answers[i]].t]++;
   });
   const ranked=Array.from({length:9},(_,i)=>({t:i+1,count:score[i+1],rate:score[i+1]/exposure[i+1]}))
     .sort((a,b)=>b.rate-a.rate||b.count-a.count||a.t-b.t);
   const first=ranked[0],second=ranked[1];
   testContent.innerHTML=`<div class="resultbox"><span class="tag">10문항 응답 완료</span>
   <h3 style="font-size:25px;margin:16px 0 10px">가장 가까운 유형 후보: ${first.t}유형</h3>
   <p><strong>${typeNames[first.t]}</strong>에 해당하는 선택지가 상대적으로 자주 나타났습니다.</p>
   <p>또 살펴볼 후보: <strong>${second.t}유형 · ${typeNames[second.t]}</strong></p>
   <p>이번 문항에서 해당 특징을 선택한 비율: ${Math.round(first.rate*100)}% (노출된 ${exposure[first.t]}개 선택지 중 ${first.count}회 선택)</p>
   <p>이는 응답 선택지의 단순 빈도를 정리한 결과이며 성격유형의 확률이나 검사 정확도를 뜻하지 않습니다. 두 후보 중 실제 나의 경험과 동기에 더 가까운 설명이 무엇인지 생각해 보세요.</p></div>
   <p class="fine">중요: 10문항으로 대표 성향 유형을 신뢰성 있게 확정할 수 없습니다. 이 설문은 공식·표준화 검사가 아니며 점수나 결과에 심리측정학적 타당도 검증이 없습니다. 진단이나 개인 상담의 대체 수단으로 사용하지 마세요.</p>
   <div class="test-foot"><button class="btn outline" id="retryBtn">다시 하기</button><button class="btn" id="finishBtn">닫기</button></div>`;
   document.getElementById('retryBtn').onclick=()=>{answers.fill(null);current=0;renderQuestion()};
   document.getElementById('finishBtn').onclick=closeModals;
  }
  document.querySelectorAll('[data-test]').forEach(b=>b.addEventListener('click',()=>{answers.fill(null);current=0;renderQuestion();openModal(testModal)}));
}
