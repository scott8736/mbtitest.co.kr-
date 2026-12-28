/**
 * 결과 화면 링크 묶음 클릭 (2026-10-05~). 결과를 본 사람이 어느 묶음을 눌러 사이트에
 * 더 머무는지 셉니다. 어디로 갔는지는 page_views 의 직전 페이지로 알 수 있지만, MBTI 결과
 * 화면에는 같은 주소로 가는 링크가 여러 묶음에 흩어져 있어(사주 등) 묶음은 따로 세야 합니다.
 *
 * 사주랩 배너와 같은 방식입니다 — slug 자리에 테스트가 아니라 묶음 이름을 넣고,
 * 브라우저·워커·관리자 표가 모두 이 목록을 읽어 등록 누락으로 클릭이 버려지는 일을 막습니다.
 */

/** 묶음 → 관리자 표에 찍힐 이름 */
export const RESULT_CLICK_PLACEMENTS = {
  "mbti-next": "MBTI 결과 · 다음 검사 (애착·에겐테토·정신연령)",
  "mbti-type": "MBTI 결과 · 유형 특징·궁합",
  "mbti-fortune": "MBTI 결과 · 운세·사주",
  "test-next": "성향 테스트 결과 · 다음 테스트",
  "home-trending": "홈 · 요즘 뜨는 심리테스트",
  "test-mori-cta": "다른 테스트 결과 · MBTI로 내 모리 찾기",
  "home-mori-video": "홈 · 모리 영상 카드 → 검사 시작",
  // 모리 게임 「마음숲 산책」(2026-10-07~). 부탁 → 검사는 게임 안이라 분모가 없어 클릭 수만 봅니다.
  // 어느 검사로 갔는지는 page_views 의 직전 페이지(/mori/forest/)로 압니다.
  "mbti-forest": "MBTI 결과 · 내 모리랑 숲 산책하기",
  // 모리 AI 대화(2026-10-08~)
  "mbti-chat": "MBTI 결과 · 내 모리랑 이야기하기(AI 대화)",
  "mbti-chat-bubble": "MBTI 결과 · 모리 그림 아래 말풍선 → AI 대화",
  "mori-world-chat": "모리 세계관 페이지 → AI 대화",
  "home-mori-forest": "홈 · 모리 영상 아래 숲 산책하기",
  "forest-quest": "숲 산책 · 주민 부탁 → 다른 검사",
  "forest-types": "숲 산책 · 말버릇 퀴즈 → 헷갈린 유형 페이지",
  // 우리 숲 초대 페이지: 「내 유형 알아요」와 「검사로 알아보기」 중 무엇을 누르나(기획안 4-2, 두 버튼 비교)
  "forest-invite-known": "우리 숲 초대 · 내 유형 알아요(바로 심기)",
  "forest-invite-test": "우리 숲 초대 · 검사로 알아보기",
  "forest-invite-mine": "우리 숲 초대 → 나도 내 숲 만들기",
  // 「친구가 본 내 모리」(2026-10-08 바이럴): 링크 만들기 → 친구 맞히기 → 친구가 자기 링크 만들기
  "mbti-guessme": "MBTI 결과 · 친구들은 나를 어떤 모리로 볼까(링크 만들기)",
  "forest-guess": "우리 숲 초대 · 친구 모리 맞히기 제출",
  "forest-guess-mine": "우리 숲 초대 → 나도 친구들한테 물어보기",
  "report-coupon": "할인권 → 리포트 쓰러 가기",
  // 2026-10-14: 관리자가 발행한 104쪽 전체 샘플 열기(새 창)
  "report-sample": "리포트 104쪽 전체 샘플 열기(새 창)",
  // 인스타 3D 릴스(2026-12-28~): 재생은 링크가 아니라 재생 단추를 누른 수
  "reel-play": "릴스 · 영상 재생",
  "reel-test": "릴스 → 짝 테스트",
  "reel-more": "릴스 더 보기 (테스트·홈 → 모음 페이지)",
  // 홈 행동 버튼(2026-12-28~): 첫 진입 1위인 홈의 이탈을 줄이려고 자리별로 셉니다
  "home-quick": "홈 · 첫 화면 1분 단톡방 테스트",
  "home-start-mid": "홈 · 중간 MBTI 시작",
  "home-start-end": "홈 · 맨 아래 시작 버튼 2개",
  // 2026-10-15: MBTI 결과 연애·일·회복 칸 아래 「더 깊게: 유료 리포트 ○○ 장」 한 줄(어느 칸인지는 주문의 ?from=result-love/work/rest)
  "mbti-report-bridge": "MBTI 결과 · 상세 칸 아래 리포트 장 링크",
} as const;

export type ResultClickPlacement = keyof typeof RESULT_CLICK_PLACEMENTS;

export const RESULT_CLICK_PLACEMENT_KEYS = Object.keys(RESULT_CLICK_PLACEMENTS) as ResultClickPlacement[];
