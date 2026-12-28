"use client";

import { onResultLinkClick } from "../lib/test-events";
import { reelPoster, releasedReels } from "../lib/reels";

/** 홈의 릴스 띠. 표지만 보여 주고 재생은 모음 페이지에서 합니다 — 홈 로딩을 무겁게 하지 않으려고. */
export default function ReelStrip() {
  const reels = releasedReels.slice(0, 6);
  if (!reels.length) return null;
  return (
    <section className="reel-strip" aria-labelledby="reel-strip-title">
      <div className="reel-strip-head">
        <h2 id="reel-strip-title">3D 상황극 릴스</h2>
        <a href="/reels/" onClick={onResultLinkClick("reel-more")}>모두 보기</a>
      </div>
      <div className="reel-strip-row" onClick={onResultLinkClick("reel-more")}>
        {reels.map((reel) => (
          <a key={reel.slug} href={`/reels/#${reel.slug}`}>
            <img src={reelPoster(reel.slug)} width={540} height={960} alt="" loading="lazy" decoding="async" />
            <strong>{reel.short}</strong>
          </a>
        ))}
      </div>
    </section>
  );
}
