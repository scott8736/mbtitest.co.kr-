"use client";

import type { Reel } from "../lib/reels";
import { onResultLinkClick } from "../lib/test-events";
import ReelPlayer from "./ReelPlayer";

/** 모음 페이지의 릴스 카드. 영상 → 번호 → 이어지는 테스트 순서입니다. */
export default function ReelCard({ reel, test, featured = false }: { reel: Reel; test: { href: string; label: string }; featured?: boolean }) {
  const Heading = featured ? "h2" : "h3";
  return (
    <article id={reel.slug} className={featured ? "reel-card is-featured" : "reel-card"}>
      <ReelPlayer slug={reel.slug} title={reel.title} />
      <div className="reel-copy">
        <Heading>{reel.short}</Heading>
        <ol>{reel.lines.map((line) => <li key={line}>{line}</li>)}</ol>
        <a className="reel-cta" href={test.href} onClick={onResultLinkClick("reel-test")}>{test.label}</a>
      </div>
    </article>
  );
}
