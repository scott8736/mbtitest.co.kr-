"use client";

import type { Reel } from "../lib/reels";
import { onResultLinkClick } from "../lib/test-events";
import ReelPlayer from "./ReelPlayer";

/** 테스트 시작·결과 화면 안의 짝 릴스. 광고 단위를 바로 옆에 두지 않습니다(실수 클릭). */
export default function ReelSection({ reel, heading }: { reel: Reel; heading: string }) {
  return (
    <section className="reel-section" aria-label={heading}>
      <ReelPlayer slug={reel.slug} title={reel.title} />
      <div className="reel-copy">
        <h2>{heading}</h2>
        <ol>{reel.lines.map((line) => <li key={line}>{line}</li>)}</ol>
        <a className="reel-more" href="/reels/" onClick={onResultLinkClick("reel-more")}>다른 릴스도 보기</a>
      </div>
    </section>
  );
}
