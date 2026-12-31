import { newTestMeta } from "../lib/test-meta";

/**
 * 홈 상단 시즌 띠.
 *
 * 시즌 테스트는 열두 개가 이미 만들어져 있습니다. 날짜가 오면 아래 items 의
 * slug 세 개만 갈아끼우면 됩니다. 새로 만들 것은 없습니다.
 *
 *   9월   chuseok-food · holiday-stress · autumn-bti
 *   10월  halloween · suneung-mental · seasonal-depression(자가진단이라 /check/)
 *   11월  pepero(11/11) · first-snow · christmas-santa 는 12/11 부터
 *   12월  year-end-party · new-year-resolution · bungeoppang
 *
 * 지난 시즌 테스트는 홈에서 내리기만 하고 지우지 않습니다. 주소가 살아 있어야
 * 색인과 백링크가 남고, 내년 같은 때에 slug 만 다시 올리면 됩니다.
 */
/**
 * 테스트가 아닌 쪽(운세 등)을 띠에 올릴 때만 href·title·color 를 적습니다.
 * 테스트는 slug 만 적으면 이름·색을 lib/test-meta.ts 에서 가져옵니다.
 */
type SeasonItem = {
  slug: string;
  emoji: string;
  note: string;
  href?: string;
  title?: string;
  color?: string;
};

const SEASON: { eyebrow: string; heading: string; lead: string; items: SeasonItem[] } = {
  eyebrow: "이번 시즌",
  heading: "새해, 지금 딱 맞는 테스트",
  lead: "2027년을 시작하며 해보기 좋은 세 가지를 모았습니다.",
  items: [
    { slug: "fortune-2027", emoji: "🐑", note: "정미년 띠별 운세와 삼재 정리", href: "/fortune/2027/", title: "2027 신년운세", color: "#c4544f" },
    { slug: "new-year-resolution", emoji: "🌅", note: "새해 목표를 세우고 지키는 나의 방식" },
    { slug: "godsaeng", emoji: "💪", note: "한 해를 굴려 가는 나의 갓생 방식" },
  ],
};

export default function SeasonStrip() {
  // 제목과 색은 lib/test-meta.ts 한 곳에서만 가져옵니다. 여기 따로 적어두면
  // 테스트 이름을 바꿨을 때 홈만 옛 이름으로 남습니다.
  const cards = SEASON.items
    .map((item) => {
      if (item.href && item.title) {
        return { ...item, link: item.href, meta: { shortTitle: item.title, color: item.color ?? "#6f7fb5" } };
      }
      const meta = newTestMeta.find((m) => m.slug === item.slug);
      return meta ? { ...item, link: `/tests/${item.slug}/`, meta } : null;
    })
    .filter((card) => card !== null);

  if (cards.length === 0) return null;

  return (
    <section className="season-strip" aria-labelledby="season-strip-title">
      <div className="season-inner">
        <div className="season-head">
          <span className="eyebrow season-eyebrow">{SEASON.eyebrow}</span>
          <h2 id="season-strip-title">{SEASON.heading}</h2>
          <p>{SEASON.lead}</p>
        </div>
        <div className="season-cards">
          {cards.map((card) => (
            <a
              key={card.slug}
              className="season-card"
              href={card.link}
              style={{ "--accent": card.meta.color } as React.CSSProperties}
            >
              <span className="season-emoji" aria-hidden="true">{card.emoji}</span>
              <strong>{card.meta.shortTitle}</strong>
              <p>{card.note}</p>
              <span className="season-go">
                {card.href ? "보러 가기" : "테스트하기"} <span aria-hidden="true">→</span>
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
