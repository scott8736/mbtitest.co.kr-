import { isReleased } from "./scheduled-tests/meta";
import { testCatalog } from "./test-catalog";
import autoReels from "./reels-auto.json";

/**
 * 인스타 @aseyo8282 의 3D 상황극 릴스를 사이트에서 바로 봅니다 (2026-12-28).
 *
 * 인스타 퍼가기를 쓰지 않고 줄인 영상(scripts/make_reels.py)을 직접 틉니다 — 퍼가기는
 * 방문자를 다시 인스타로 내보내고, 외부 스크립트가 첫 화면을 늦춥니다.
 *
 * publishAt 은 인스타에 올라가는 시각입니다. 예약 테스트와 같은 방식으로, 그 시각이 지난 뒤
 * 다시 빌드될 때부터 나옵니다. 인스타보다 먼저 보이면 안 되므로 앞당기지 않습니다.
 *
 * test: 영상을 보고 이어서 할 테스트. 아직 공개 전인 테스트면 MBTI 검사로 대신합니다.
 */
export type Reel = {
  slug: string;
  title: string;
  /** 카드에 쓰는 짧은 제목 */
  short: string;
  publishAt: string;
  seconds: number;
  test: string;
  cta: string;
  /** 1번부터 차례대로 */
  lines: string[];
  /** 번호 없는 이야기 릴스. lines 는 줄거리 문단 */
  story?: boolean;
};

/** 손으로 넣은 편(~2027-01-07) */
const handReels: Reel[] = [
  { slug: "group-chat", title: "단톡방에 꼭 있는 사람 5명, 나는 몇 번?", short: "단톡방에 꼭 있는 5명", publishAt: "2026-12-24T21:00:00+09:00", seconds: 23,
    test: "group-chat-number", cta: "나는 몇 번인지 테스트하기",
    lines: ["읽고 답 안 하는 사람", "한 문장을 나눠서 보내는 사람", "보자고 하고 먼저 사라지는 사람", "새벽 3시에 답하는 사람", "이모티콘으로만 답하는 사람"] },
  { slug: "family-chat", title: "가족 단톡방에 꼭 있는 사람 5명, 나는 몇 번?", short: "가족 단톡방에 꼭 있는 5명", publishAt: "2026-12-25T21:00:00+09:00", seconds: 21,
    test: "group-chat-number", cta: "단톡방 속 내 번호 찾기",
    lines: ["아침마다 꽃 사진 보내는 사람", "긴 글에 “네” 한 글자만 보내는 사람", "답은 안 하고 엄마한테 따로 전화하는 사람", "밥 사진만 올리는 사람", "“여보 어디야”를 가족방에 보내는 사람"] },
  { slug: "late-friend", title: "약속에 늦는 사람이 꼭 하는 말 5가지", short: "약속에 늦는 사람이 하는 말", publishAt: "2026-12-26T21:00:00+09:00", seconds: 20,
    test: "jjinchin", cta: "나는 어떤 친구인지 보기",
    lines: ["“거의 다 왔어.”", "“지금 나가.”", "“차가 너무 막혀.”", "“먼저 시켜.”", "“나만 늦은 거 아니지?”"] },
  { slug: "plan-cancelled", title: "약속이 취소됐을 때 MBTI별 반응 6가지", short: "약속이 취소됐을 때", publishAt: "2026-12-27T19:05:00+09:00", seconds: 31,
    test: "mbti", cta: "내 MBTI 확인하기",
    lines: ["E “그럼 우리끼리라도 놀자!”", "T “왜? 이유가 뭔데?”", "F “어디 아파? 내가 죽 사 갈까?”", "J “나, 맛집 예약까지 다 해 놨는데!”", "P “어? 그게 오늘이었어?”", "I “아, 진짜 아쉽다.” (춤추는 중)"] },
  { slug: "read-no-reply", title: "톡을 읽고도 답이 없을 때 MBTI별 반응 6가지", short: "읽고도 답이 없을 때", publishAt: "2026-12-28T19:15:00+09:00", seconds: 29,
    test: "read-no-reply", cta: "내 읽씹 반응 알아보기",
    lines: ["F “내가 뭐 잘못했나?”", "T “읽었으면 됐지, 뭐.”", "E “여보세요? 왜 답이 없어!”", "J “지금 세 시간 이십 분째야.”", "P “어? 내가 톡을 보냈었나?”", "I “휴, 답 안 와서 편하다.”"] },
  { slug: "travel-bag", title: "여행 가방 쌀 때 MBTI별 반응 6가지", short: "여행 가방 쌀 때", publishAt: "2026-12-29T19:25:00+09:00", seconds: 30,
    test: "mbti", cta: "내 MBTI 확인하기",
    lines: ["J “첫째 날 옷, 둘째 날 옷. 완벽해.”", "P “십 분 뒤 출발? 이제 싸지, 뭐.”", "E “단체 티 여섯 장 챙겼어!”", "I “이어폰이랑 책이면 돼.”", "F “누가 아플까 봐 약도 넣었어.”", "T “가방 무게, 딱 십 킬로그램.”"] },
  { slug: "birthday-song", title: "생일 축하 노래 들을 때 MBTI별 반응 6가지", short: "생일 축하 노래 들을 때", publishAt: "2026-12-30T19:05:00+09:00", seconds: 28,
    test: "mbti", cta: "내 MBTI 확인하기",
    lines: ["E “나도 같이 부를래!”", "I “손을 어디에 둬야 하지?”", "F “나 눈물 나려고 해.”", "T “초 녹는다. 빨리 끄자.”", "J “소원은 어제 정해 놨어.”", "P “어? 오늘 내 생일이야?”"] },
  { slug: "countdown", title: "새해 카운트다운할 때 MBTI별 반응 6가지", short: "새해 카운트다운할 때", publishAt: "2026-12-31T19:10:00+09:00", seconds: 29,
    test: "countdown", cta: "카운트다운 테스트 하기",
    lines: ["J “시계 맞췄어. 딱 십 초 남았어.”", "P “뭐야, 벌써 새해야?”", "E “다 같이 외쳐! 셋, 둘, 하나!”", "I “이불 속이 제일 좋아.”", "F “올해도 고마웠어, 얘들아.”", "T “어제랑 똑같은 하루야.”"] },
  { slug: "new-year-plan", title: "새해 계획 세울 때 MBTI별 반응 6가지", short: "새해 계획 세울 때", publishAt: "2027-01-01T19:15:00+09:00", seconds: 26,
    test: "new-year-resolution", cta: "내 실행 유형 알아보기",
    lines: ["J “열두 달 계획표 벌써 다 채웠어”", "E “나랑 같이 운동할 사람 손 들어!”", "I “올해는 혼자 조용히 책 읽을래”", "F “올해는 가족한테 자주 연락할래”", "T “작년에 왜 못 지켰는지부터 보자”", "P “계획은 내일부터 세울게”"] },
  { slug: "friend-visit", title: "친구가 우리 집에 놀러 올 때 MBTI별 반응 6가지", short: "친구가 우리 집에 올 때", publishAt: "2027-01-03T19:10:00+09:00", seconds: 31,
    test: "mbti", cta: "내 MBTI 확인하기",
    lines: ["J “간식이랑 슬리퍼, 어제 다 준비했어”", "F “오느라 추웠지? 담요부터 덮어”", "T “와이파이 비밀번호 여기 적어 놨어”", "E “온 김에 다른 친구들도 다 부르자!”", "P “벌써 왔어? 이제 치우려고 했는데”", "I “와 줘서 좋아. 우리 각자 누워서 놀자”"] },
  { slug: "food-line", title: "맛집 앞에서 줄 설 때 MBTI별 반응 6가지", short: "맛집 앞에서 줄 설 때", publishAt: "2026-12-29T07:05:00+09:00", seconds: 27,
    test: "mbti", cta: "내 MBTI 확인하기",
    lines: ["J “기다릴 줄 알고 간식 챙겨 왔지”", "T “앞에 여덟 팀, 40분은 걸리겠네”", "F “손 시리지? 내 손난로 너 써”", "I “이어폰 끼고 조용히 기다릴래”", "E “앞에 계신 분은 어디서 오셨어요?”", "P “어? 옆집은 줄이 없네. 저기 가자”"] },
  { slug: "make-up", title: "친구와 다툰 다음 날 MBTI별 반응 6가지", short: "친구와 다툰 다음 날", publishAt: "2027-01-02T07:15:00+09:00", seconds: 29,
    test: "mbti", cta: "내 MBTI 확인하기",
    lines: ["T “어제 왜 싸웠는지 차근차근 따져 보자”", "F “어제 내 말에 속상했지? 미안해”", "E “답답해서 못 참겠어. 지금 얘기하자!”", "I “말로는 못 하겠어. 편지 읽어 봐”", "J “또 안 싸우게 우리 규칙을 정하자”", "P “일단 떡볶이부터 먹고 화해하자”"] },
];

/**
 * 2027-01-08 편부터는 매일 저녁 mbtitest.co.kr/reels_site_sync.py 가 인스타에 올라간 것을 확인하고
 * lib/reels-auto.json 에 더합니다. 그 파일은 손으로 고치지 않습니다.
 */
export const allReels: Reel[] = [...handReels, ...(autoReels as Reel[])]
  .sort((a, b) => Date.parse(a.publishAt) - Date.parse(b.publishAt));

export const reelVideo = (slug: string) => `/videos/reels/${slug}.mp4`;
export const reelPoster = (slug: string) => `/images/reels/${slug}.jpg`;

/** 공개된 릴스. 최신 편이 앞 */
export const releasedReels: Reel[] = allReels.filter((reel) => isReleased(reel)).reverse();

/** 영상 다음에 열 테스트. 아직 공개 전이면 MBTI 검사로 */
export function reelTest(reel: Reel): { href: string; label: string } {
  const open = testCatalog.some((item) => item.slug === reel.test && item.status === "published");
  return open ? { href: `/tests/${reel.test}/`, label: reel.cta } : { href: "/tests/mbti/", label: "내 MBTI 확인하기" };
}

/** 이 테스트와 짝인 릴스. 짝 영상이 여럿이면 먼저 나온 편 */
export const reelForTest = (slug: string): Reel | undefined =>
  allReels.find((reel) => reel.test === slug && slug !== "mbti" && isReleased(reel));

/** 결과에 릴스 캐릭터가 나오는 테스트: 결과 key → 그림 */
export const RESULT_CHARACTERS: Record<string, Record<string, string>> = {
  "group-chat-number": Object.fromEntries(
    ["reader", "splitter", "planner", "dawn", "emoji"].map((key, i) => [key, `/images/reels/group-chat-${i + 1}.jpg`]),
  ),
};
