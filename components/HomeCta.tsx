"use client";

import { onResultLinkClick } from "../lib/test-events";

/**
 * 홈의 행동 버튼 (2026-12-28). 최근 7일 첫 진입 1위가 홈(700명)이고 54%가 한 페이지만 보고 나갔는데,
 * 시작 버튼은 첫 화면에만 있고 그 아래로는 없었습니다. 자리마다 따로 세어 효과 없는 것은 뺍니다.
 * 화면 하단 고정 버튼은 애드센스 앵커 광고와 붙어 실수 클릭이 되므로 만들지 않습니다.
 */
const MBTI = "/tests/mbti/";
const QUICK = "/tests/group-chat-number/";

/** 첫 화면: 4분 검사가 부담스러운 사람에게 1분짜리를 권합니다. 주 버튼보다 가볍게 둡니다. */
export function HomeQuickCta() {
  return (
    <a className="home-quick" href={QUICK} onClick={onResultLinkClick("home-quick")}>
      <img src="/images/reels/group-chat-4.jpg" width={54} height={54} alt="" decoding="async" />
      <span><strong>단톡방에서 나는 몇 번?</strong>10문항, 1분 테스트</span>
      <b aria-hidden="true">→</b>
    </a>
  );
}

export function HomeStartCta() {
  return <a className="reel-cta home-start" href={MBTI} onClick={onResultLinkClick("home-start-mid")}>4분 만에 내 유형 알아보기</a>;
}

export function HomeEndCta() {
  return (
    <section className="home-end" aria-labelledby="home-end-title">
      <h2 id="home-end-title">이제 내 차례예요</h2>
      <p>가입 없이 바로 시작하고, 결과도 바로 볼 수 있어요.</p>
      <div>
        <a className="reel-cta" href={MBTI} onClick={onResultLinkClick("home-start-end")}>무료 MBTI 검사 시작</a>
        <a className="reel-cta is-light" href={QUICK} onClick={onResultLinkClick("home-start-end")}>1분 단톡방 테스트</a>
      </div>
    </section>
  );
}
