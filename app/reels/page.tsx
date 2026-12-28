import type { Metadata } from "next";
import AdUnit from "../../components/AdUnit";
import ReelCard from "../../components/ReelCard";
import SiteFooter from "../../components/SiteFooter";
import SiteHeader from "../../components/SiteHeader";
import { pageOgImage } from "../../lib/page-og";
import { reelPoster, reelTest, reelVideo, releasedReels, type Reel } from "../../lib/reels";
import { SITE_ORIGIN } from "../../lib/site-config";

/** 인스타 3D 릴스 모음 (2026-12-28). 프로필 링크와 DM 이 여기로 옵니다. */
const DESCRIPTION = "단톡방에 꼭 있는 사람, 약속이 취소됐을 때 MBTI별 반응까지. 3D 상황극 릴스를 보고 나는 몇 번인지 무료 테스트로 확인하세요.";

export const metadata: Metadata = {
  title: "3D 상황극 릴스 모음, 나는 몇 번?",
  description: DESCRIPTION,
  keywords: ["단톡방에 꼭 있는 사람", "MBTI별 반응", "MBTI 상황극", "공감 릴스"],
  alternates: { canonical: "/reels/" },
  openGraph: {
    type: "website",
    title: "3D 상황극 릴스 모음, 나는 몇 번?",
    description: DESCRIPTION,
    url: "/reels/",
    images: [{ url: pageOgImage("/reels/"), width: 1200, height: 630 }],
  },
};

const FEATURED = "group-chat";

const videoData = (reel: Reel) => ({
  "@type": "VideoObject",
  name: reel.title,
  description: reel.story ? reel.lines.join(" ") : reel.lines.map((line, i) => `${i + 1}번 ${line}`).join(", "),
  thumbnailUrl: `${SITE_ORIGIN}${reelPoster(reel.slug)}`,
  contentUrl: `${SITE_ORIGIN}${reelVideo(reel.slug)}`,
  uploadDate: reel.publishAt,
  duration: `PT${reel.seconds}S`,
});

export default function ReelsPage() {
  const featured = releasedReels.find((reel) => reel.slug === FEATURED);
  const rest = releasedReels.filter((reel) => reel.slug !== FEATURED);
  return (
    <main className="reels-page">
      <SiteHeader active="/reels" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@graph": releasedReels.map(videoData) }) }}
      />
      <section className="reels-hero">
        <h1>3D 상황극 릴스,<br />나는 몇 번?</h1>
        <p>영상을 보고 떠오른 번호가 정말 내 번호인지, 이어지는 무료 테스트로 확인해 보세요.</p>
      </section>
      {featured && <ReelCard reel={featured} test={reelTest(featured)} featured />}
      <section className="reels-list" aria-labelledby="reels-list-title">
        <h2 id="reels-list-title">릴스 더 보기</h2>
        <div className="reels-grid">
          {rest.map((reel) => <ReelCard key={reel.slug} reel={reel} test={reelTest(reel)} />)}
        </div>
      </section>
      <section className="reels-note">
        <h2>번호는 이렇게 즐겨 보세요</h2>
        <p>릴스를 단톡방에 보내고 서로의 번호를 먼저 맞혀 보세요. 그다음 각자 테스트를 해 보면 내가 아는 나와 친구가 보는 내가 얼마나 다른지 드러납니다. MBTI별 반응은 웃자고 만든 상황극이라, 같은 유형이어도 실제 행동은 사람마다 다릅니다.</p>
      </section>
      <AdUnit position="testListFeed" label="릴스 모음 하단 광고" />
      <SiteFooter />
    </main>
  );
}
