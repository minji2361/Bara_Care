import { AuthNavItem } from "@/components/AuthNavItem";
import { DashboardNavItem } from "@/components/DashboardNavItem";
import { HomeScripts } from "@/components/HomeScripts";
import { ProfileCard } from "@/components/ProfileCard";
import { isAuthenticated } from "@/lib/auth";
import { getPublicProfile } from "@/lib/profile-server";

export default async function HomePage() {
  // 로그인한 경우에만, 그리고 상담사 프로필이 "공개"일 때만 소개 섹션을 보여준다.
  const profile = (await isAuthenticated()) ? await getPublicProfile() : null;

  return (
    <>
      <header className="topbar">
        <div className="container nav">
          <a className="brand" href="#top"><i>🌱</i><div>발아<small>나를 이해하는 시간, 성장의 시작</small></div></a>
          <nav className="links" id="navlinks">
            <a href="#about">발아 소개</a>
            <a href="#programs">상담 프로그램</a>
            <a href="#rollpaper">응원의 롤페이퍼</a>
            <a href="#guide">상담 안내</a>
            <a href="#faq">FAQ</a>
            <DashboardNavItem />
            <button className="btn small" data-contact="">문의하기 ↗</button>
          </nav>
          <div className="nav-actions">
            <AuthNavItem />
            <button className="mobile-menu" id="menuButton" aria-label="메뉴" aria-expanded="false">☰</button>
          </div>
        </div>
      </header>


      <section className="hero" id="top">
        <div className="container">
          <div className="hero-text">
            <span className="tag">나를 이해하는 순간, 성장이 시작되도록</span>
            <h1>나를 이해하는<br />시간이, <em>성장의<br />시작</em>이 되도록.</h1>
            <p className="sub">발아는 자기이해와 마음 돌봄을 위한 상담 공간입니다.<br />작은 질문 하나에서 시작해 내 마음의 흐름을 돌아보고,<br />편안한 대화 속에서 지금의 나를 조금 더 선명하게 만나도록 돕습니다.</p>
            <div className="actions">
              <a className="btn" href="#programs">상담 프로그램 보기</a>
              <button className="btn outline" data-test="" data-test-label="hero">10문항 테스트해보기</button>
            </div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <svg viewBox="0 0 560 560" fill="none" xmlns="http://www.w3.org/2000/svg">
              <ellipse cx="294" cy="256" rx="220" ry="205" fill="#EDF4EA"/>
              <circle cx="412" cy="131" r="8" fill="#E8C97B" opacity=".9"/>
              <circle cx="168" cy="170" r="6" fill="#E8C97B" opacity=".85"/>
              <path d="M286 352C286 352 289 268 286 222" stroke="#557D61" strokeWidth="10" strokeLinecap="round"/>
              <path d="M278 232C248 225 213 195 218 158C262 160 285 187 292 220" fill="#8FB092"/>
              <path d="M291 218C302 177 335 149 384 150C382 198 343 224 295 228" fill="#6C936F"/>
              <path d="M288 267C255 255 228 226 233 190C276 196 294 222 300 255" fill="#7EA082"/>
              <path d="M287 286C307 252 351 230 405 240C397 294 350 305 294 295" fill="#456B50"/>
              <path d="M281 316C251 312 218 291 205 256C247 247 283 267 293 300" fill="#93B392"/>
              <path d="M294 323C322 293 365 289 410 307C388 348 341 358 297 338" fill="#5E8664"/>
              <path d="M223 360H355L332 424H245L223 360Z" fill="#C58E62"/>
              <path d="M200 348C200 340 206 334 214 334H363C371 334 377 340 377 348V361H200V348Z" fill="#D39A6C"/>
              <path d="M244 427H331" stroke="#9B6843" strokeWidth="7" strokeLinecap="round"/>
            </svg>
          </div>
          <div className="round-note"><b>✓</b><div>성향 결과에 나를 맞추기보다<br /><strong>현재의 나를 이해하는 대화</strong>를 지향합니다.</div></div>
        </div>
      </section>

      <section className="underhero">
        <div className="container">
          <div><b>발아는 어떤 곳인가요?</b></div>
          <span>나를 이해하는 시간을 시작하는 곳</span>
          <span>마음을 차분히 돌아볼 수 있는 공간</span>
          <span>부담 없는 대화와 성찰이 가능한 상담</span>
          <span>일상에 작은 변화를 돕는 마음 돌봄</span>
        </div>
      </section>

      <section className="section intro" id="about">
        <div className="container intro-grid">
          <div className="intro-art">
            <div className="intro-quote">“나를 이해하는 순간,<br /><span>새로운 가능성이</span><br />싹트기 시작합니다.”</div>
          </div>
          <div>
            <div className="eyebrow">About Bala</div>
            <h2 className="heading">나라는 사람을<br />조금 더 깊이 만나는 곳, 발아</h2>
            <p className="bodycopy">발아는 내 안의 감정과 생각을 조금 더 선명하게 바라보고, 현재의 나를 이해하는 힘을 기르기 위한 자기이해 상담 센터입니다. 복잡한 마음을 차분히 정리하고, 내가 반복하는 반응과 관계의 패턴을 돌아보며, 지금의 나에게 필요한 방향을 함께 찾아갑니다.</p>
            <div className="values">
              <div className="value"><i>🤝</i><strong>비난 없는 공간</strong><p>안전하고 편안한 분위기에서 자신의 이야기를 나눌 수 있도록 돕습니다.</p></div>
              <div className="value"><i>🪴</i><strong>성장의 단서</strong><p>작은 질문과 성찰을 통해 내가 반복하는 생각과 감정을 발견합니다.</p></div>
              <div className="value"><i>🌿</i><strong>자기이해의 확장</strong><p>지금의 상태를 점검하고, 내 삶에 맞는 실천 방향을 함께 정리합니다.</p></div>
            </div>
          </div>
        </div>
      </section>

      <section className="section programs" id="programs">
        <div className="container">
          <div className="section-intro">
            <div className="eyebrow">Our Program</div>
            <h2 className="heading">발아와 함께하는<br />네 가지 마음 돌봄 프로그램</h2>
            <p className="sub">혼자 마음을 돌아보는 시간부터 함께 이야기를 나누고 서로를 응원하는 경험까지, 자신에게 맞는 방식을 선택할 수 있습니다.</p>
          </div>
          <div className="cards four">
            <article className="card">
              <div className="card-top"><div className="illustration">🫂</div><div><div className="eyebrow">Program 01</div><h3>집단 상담</h3></div></div>
              <p><strong>또래 상담</strong> — 비슷한 시기를 살아가는 사람들과 일상 속 고민과 감정을 안전하게 이야기하고, 다양한 관점을 나누는 집단 프로그램입니다.</p>
              <ul><li>또래의 경험을 듣고 공감하는 시간</li><li>서로의 차이를 존중하는 대화</li><li>진행 방식·인원·운영자 정보는 확정 후 안내</li></ul>
              <div className="card-action"><button className="btn outline" data-contact="" data-interest="집단 상담 - 또래 상담">프로그램 문의하기 →</button></div>
            </article>
            <article className="card">
              <div className="card-top"><div className="illustration">🎨</div><div><div className="eyebrow">Program 02</div><h3>개인 상담</h3></div></div>
              <p><strong>그림 상담 · 문항 상담</strong> — 그림을 활용한 표현이나 질문지 응답을 출발점으로, 나의 감정과 생각을 차분히 살펴보는 일대일 상담입니다.</p>
              <ul><li>그림을 매개로 한 자기표현 탐색</li><li>문항을 통해 감정·관계 패턴 돌아보기</li><li>상담사 자격·비용·회기는 별도 안내</li></ul>
              <div className="card-action"><button className="btn outline" data-test="">10문항 테스트해보기 →</button></div>
            </article>
            <article className="card">
              <div className="card-top"><div className="illustration">🔎</div><div><div className="eyebrow">Program 03</div><h3>고립감 및 정서 연구</h3></div></div>
              <p>일상에서 경험하는 고립감과 정서에 관해 질문하고 관찰하며, 사람들의 경험을 이해하기 위한 연구 활동을 구상하고 있습니다.</p>
              <ul><li>연구 목적과 참여 조건을 사전 안내</li><li>연구 참여는 상담 참여와 별도로 선택</li><li>연구계획·동의·개인정보 관리 절차 마련 후 진행</li></ul>
              <div className="card-action"><button className="btn outline" data-contact="" data-interest="고립감 및 정서 연구">연구 안내 문의하기 →</button></div>
            </article>
            <article className="card">
              <div className="card-top"><div className="illustration">💌</div><div><div className="eyebrow">Program 04 · Online</div><h3>응원의 롤페이퍼</h3></div></div>
              <p>누군가의 하루를 응원하는 한 문장을 남겨보세요. 짧은 말 한마디가 따뜻한 마음을 전할 수 있습니다.</p>
              <ul><li>홈페이지에서 직접 응원 메시지 작성</li><li>작성한 메시지를 카드 형태로 확인</li><li>다른 사람과 함께 보는 공유 기능은 추후 추가 예정</li></ul>
              <div className="card-action"><a className="btn outline" href="#rollpaper">응원 한마디 남기기 →</a></div>
            </article>
          </div>
          <div className="selfcheck-wrap">
            <div className="selfcheck-box">
              <div className="eyebrow">Free self-check</div>
              <h3 id="selfcheckHeading">10문항 무료<br />성향 탐색</h3>
              <p className="sub">10가지 상황에서 자신과 가까운 반응을 골라보세요. 9가지 성향 유형 중 상대적으로 가까운 유형 후보를 안내합니다.</p>
              <p className="fine">※ 독자적으로 만든 10문항 간이 성향 탐색입니다. 검증된 표준화 검사나 진단이 아니며, 대표 유형을 확정할 수 없습니다. 응답은 서버로 전송되지 않습니다.</p>
              <div style={{ marginTop: "16px" }}><button className="btn" data-test="">10문항 테스트해보기 →</button></div>
            </div>
            <div className="sample-box">
              <div className="test-count">예시 질문 · 1 / 10</div><div className="progress"><div></div></div>
              <div className="sample-question">새로운 일을 맡았을 때 내 마음과 가장 가까운 반응은 무엇인가요?</div>
              <div className="choice-demo">◉ 기준과 원칙부터 확인한다</div><div className="choice-demo">◯ 함께할 사람들에게 도움이 되고 싶다</div><div className="choice-demo">◯ 좋은 결과를 내고 싶다</div>
            </div>
          </div>
        </div>
      </section>

      <section className="section rollpaper" id="rollpaper">
        <div className="container">
          <div className="roll-head"><div>
            <div className="eyebrow">Words of encouragement</div>
            <h2 className="heading">오늘의 마음에<br />작은 응원을 심어주세요.</h2>
            <p className="sub">짧아도 괜찮아요. 누군가에게 건네고 싶은 따뜻한 한마디를 적어주세요.</p>
          </div><span className="tag">💌 응원의 롤페이퍼</span></div>
          <div className="roll-layout">
            <form className="roll-compose" id="rollForm">
              <h3 style={{ fontSize: "22px", margin: "0 0 8px" }}>응원 메시지 남기기</h3>
              <p className="fine">지금은 메시지가 내 브라우저에만 저장되며 다른 사람에게 공개되지 않습니다. 다른 사람과 함께 보는 공유 기능은 추후 추가될 예정입니다.</p>
              <label htmlFor="rollNickname">작성자 이름 또는 별명</label>
              <input id="rollNickname" type="text" maxLength={18} placeholder="예: 작은 새싹" required />
              <label htmlFor="rollMessage">전하고 싶은 응원의 말</label>
              <textarea id="rollMessage" maxLength={180} placeholder="오늘도 충분히 애쓰고 있어요. 당신의 속도로 자라나길 응원합니다." required></textarea>
              <div className="fine" id="rollCounter">0 / 180자</div>
              <button type="submit" className="btn">내 롤페이퍼에 붙이기 →</button>
              <div className="roll-status" id="rollStatus" aria-live="polite"></div>
            </form>
            <div className="roll-wall" id="rollWall" aria-live="polite"></div>
          </div>
        </div>
      </section>

      <section className="section steps" id="guide">
        <div className="container">
          <div className="eyebrow">How it works</div>
          <h2 className="heading">처음 만나는 상담도<br />편안하게 시작할 수 있도록</h2>
          <p className="sub">네 가지 프로그램 중 관심 있는 활동을 확인하고, 각 프로그램의 안내에 따라 참여해보세요.</p>
          <div className="steps-grid">
            <div className="step"><div className="n">01</div><strong>프로그램 확인</strong><p>집단 상담, 개인 상담, 정서 연구, 응원의 롤페이퍼 중 관심 있는 활동을 살펴봅니다.</p></div>
            <div className="step"><div className="n">02</div><strong>무료 체크 또는 문의</strong><p>개인 상담에 관심이 있다면 10문항 성향 테스트를 하거나 운영 안내를 문의합니다.</p></div>
            <div className="step"><div className="n">03</div><strong>상담 또는 모임 참여</strong><p>상담이나 연구에는 별도 안내 후 참여하고, 롤페이퍼는 웹에서 체험합니다.</p></div>
            <div className="step"><div className="n">04</div><strong>이후 안내</strong><p>참여 후 나에게 필요한 자기돌봄 활동을 자유롭게 선택합니다.</p></div>
          </div>
        </div>
      </section>

      {profile && (
        <section className="section counselor" id="counselor">
          <div className="container">
            <div className="eyebrow">Counselor</div>
            <h2 className="heading">상담사 소개</h2>
            <ProfileCard profile={profile} />
          </div>
        </section>
      )}

      <section className="section faq" id="faq">
        <div className="container faq-layout">
          <div>
            <div className="eyebrow">Questions & Answers</div>
            <h2 className="heading">궁금한 점을<br />먼저 확인해보세요</h2>
            <p className="sub">상담 형태, 무료 체크, 담소 모임에 대해 자주 묻는 내용을 정리했습니다.</p>
          </div>
          <div>
            <details className="accordion"><summary>무료 10문항 체크는 어떤 검사인가요?</summary><p>9가지 성향 유형의 특징을 참고해 자체 작성한 10개 선택형 문항입니다. 결과는 가까운 유형 후보를 탐색하기 위한 것으로 공식 검사나 확정적 유형 판정이 아닙니다.</p></details>
            <details className="accordion"><summary>심리 검사 및 상담은 어떻게 진행되나요?</summary><p>홈페이지에서는 무료 성향 테스트으로 가볍게 시작할 수 있고, 실제 상담이 운영될 경우 상담 방식·비용·회기·동의 절차를 별도 안내한 뒤 진행합니다.</p></details>
            <details className="accordion"><summary>집단 상담과 개인 상담은 어떻게 다른가요?</summary><p>집단 상담은 또래와 함께 대화를 나누는 방식이고, 개인 상담은 그림이나 문항을 매개로 상담 담당자와 일대일로 탐색하는 방식입니다. 구체적인 운영 조건은 확정 후 안내합니다.</p></details>
            <details className="accordion"><summary>고립감 및 정서 연구는 어떻게 참여하나요?</summary><p>연구 목적과 참여 조건, 동의·개인정보 관리 절차가 마련된 후 별도 안내합니다. 연구 참여는 상담 참여와 구분되는 자발적인 선택입니다.</p></details>
            <details className="accordion"><summary>상담 내용과 개인정보는 어떻게 관리되나요?</summary><p>개인정보 이용 목적, 보관·삭제 기준, 접근 권한, 별도 전달 동의 절차는 추후 안내될 예정입니다. 현재 홈페이지의 성향 테스트와 롤페이퍼 내용은 서버에 저장되지 않습니다.</p></details>
          </div>
        </div>
      </section>

      <section className="section cta">
        <div className="container">
          <div>
            <div className="eyebrow" style={{ color: "#c8dcb8" }}>Start growing</div>
            <h2>나를 알아가는 작은 시작,<br />발아와 함께해보세요.</h2>
            <p>작은 질문 하나에서 시작된 성찰이, 더 편안한 일상과 자기이해로 이어지도록 돕겠습니다.</p>
          </div>
          <button className="btn light" data-contact="">상담 문의하기 →</button>
        </div>
      </section>

      <footer className="footer">
        <div className="container">
          <div>
            <div className="brand"><i>🌱</i><div>발아<small>나를 이해하는 시간, 성장의 시작</small></div></div>
            <p>발아는 자기이해와 마음 돌봄을 위한 상담 센터 홈페이지입니다.</p>
          </div>
          <div className="footer-links">
            <a href="#about">소개</a>
            <a href="#programs">프로그램</a>
            <a href="#rollpaper">롤페이퍼</a>
            <a href="#guide">상담 안내</a>
            <a href="#faq">FAQ</a>
          </div>
        </div>
        <div className="container footer-note">
          {/* 사업자 및 운영 정보 — 실제 정보 확정 전까지 숨김 (hidden 속성을 지우면 다시 보임) */}
          <div hidden>
            <div style={{ marginBottom: "14px", fontSize: "13px", fontWeight: "700", color: "#d4e4d7" }}>사업자 및 운영 정보</div>
            <div className="business-grid">
              <span>상호명: 발아 (가칭)</span><span>대표자명: 등록 정보 확인 후 기재</span>
              <span>사업자등록번호: 등록 정보 확인 후 기재</span><span>사업장 소재지: 등록 정보 확인 후 기재</span>
              <span>문의 연락처: 공식 채널 개설 후 기재</span><span>이메일: 공식 주소 확정 후 기재</span>
            </div>
            <p style={{ marginTop: "16px" }}>사업자 정보는 확인 전까지 예시 문구로만 표시합니다. 정식 운영 시 실제 등록 상태 및 개인정보 처리방침·이용약관을 공개해야 합니다.</p>
          </div>
          <div style={{ marginTop: "13px" }}>© 발아. All rights reserved.</div>
        </div>
      </footer>

      <div className="modal-wrap" id="testModal" aria-hidden="true">
        <div className="modal" role="dialog" aria-modal="true" aria-labelledby="testHeading">
          <button className="x" data-close="" aria-label="닫기">×</button>
          <h2 id="testHeading">10문항 무료 성향 테스트</h2>
          <p className="fine" id="testInfo">9가지 성향 유형의 특징을 참고해 새로 작성한 10문항 간이 탐색입니다. 공식·표준화 검사나 진단이 아니며 결과는 유형 후보를 제안할 뿐입니다. 응답은 브라우저 안에서만 처리됩니다.</p>
          <div id="testContent"></div>
        </div>
      </div>

      <div className="modal-wrap" id="contactModal" aria-hidden="true">
        <div className="modal" role="dialog" aria-modal="true" aria-labelledby="contactHeading">
          <button className="x" data-close="" aria-label="닫기">×</button>
          <h2 id="contactHeading">발아 프로그램 문의</h2>
          <p>온라인 문의 접수 기능은 추후 추가될 예정입니다. 지금은 아래 문구를 복사해 두었다가 공식 채널이 열리면 사용할 수 있습니다.</p>
          <div className="fields">
            <label>관심 프로그램
              <select id="interestField">
                <option>집단 상담 - 또래 상담</option>
                <option>개인 상담 - 그림 상담</option>
                <option>개인 상담 - 문항 상담</option>
                <option>고립감 및 정서 연구</option>
                <option>응원의 롤페이퍼</option>
                <option>아직 정하지 못함</option>
              </select>
            </label>
            <label>문의 문구
              <textarea id="inquiryText" defaultValue={"안녕하세요. 발아 프로그램에 관심이 있습니다.\n관심 프로그램: 집단 상담 - 또래 상담\n희망 일정: \n궁금한 점: "} />
            </label>
          </div>
          <div style={{ marginTop: "16px", display: "flex", gap: "12px", flexWrap: "wrap" }}>
            <button className="btn" id="copyInquiry">문의 내용 복사</button>
            <button className="btn outline" data-close="">닫기</button>
          </div>
          <div className="copy-status" id="copyStatus">민감한 상담 내용이나 개인정보는 공개 채널에 자세히 남기지 않는 것을 권장합니다.</div>
        </div>
      </div>

      <HomeScripts />
    </>
  );
}
