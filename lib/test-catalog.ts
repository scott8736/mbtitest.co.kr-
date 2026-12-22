export type TestCategory = "성격" | "연애" | "마음건강" | "직장" | "두뇌";
export type TestStatus = "published" | "planned";

export type TestCatalogItem = {
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  category: TestCategory;
  questionCount: number;
  duration: string;
  icon: string;
  color: string;
  href: string;
  status: TestStatus;
  keywords: string[];
};

/**
 * 새 테스트를 추가할 때 이 목록에 항목을 등록합니다.
 * 실제 질문·점수·결과 화면이 완성된 뒤 status를 published로 변경합니다.
 */
// 문항·결과가 아니라 이름표만 가져옵니다. lib/new-tests.ts 를 참조하면
// 이 파일을 읽는 클라이언트 컴포넌트가 20개 테스트 문항까지 함께 받습니다.
import { newTestCatalog } from "./test-meta";

export const testCatalog: TestCatalogItem[] = [
  {
    slug: "mbti",
    title: "무료 MBTI 성격유형 검사",
    shortTitle: "MBTI 검사",
    description: "40개 문항으로 나의 16가지 성격유형과 네 가지 성향 지표를 확인합니다.",
    category: "성격",
    questionCount: 40,
    duration: "약 4분",
    icon: "✦",
    color: "#527263",
    href: "/tests/mbti/",
    status: "published",
    keywords: ["MBTI 검사", "엠비티아이 검사", "성격테스트"],
  },
  {
    // 문항이 lib/iq-test.ts 에 있고 전용 러너(/tests/iq/)를 씁니다. mbti 처럼
    // genericTests 에 없으므로 tests/test-catalog.test.mjs 에서 예외로 둡니다.
    slug: "iq",
    title: "IQ 테스트",
    shortTitle: "IQ 테스트",
    description: "수열·언어·논리·수리 20문제로 맞힌 개수와 영역별 강점을 확인합니다.",
    category: "두뇌",
    questionCount: 20,
    duration: "약 5~10분",
    icon: "◬",
    color: "#5b4fb0",
    href: "/tests/iq/",
    status: "published",
    keywords: ["IQ 테스트", "아이큐 테스트", "지능 테스트", "두뇌 테스트"],
  },
  {
    slug: "egen-teto",
    title: "에겐녀·테토녀 성향 테스트",
    shortTitle: "에겐·테토",
    description: "공감 중심의 에겐 성향과 행동 중심의 테토 성향 중 나는 어느 쪽인지 확인합니다.",
    category: "성격",
    questionCount: 20,
    duration: "약 2~3분",
    icon: "◐",
    color: "#ff806f",
    href: "/tests/egen-teto/",
    status: "published",
    // 남성형 키워드는 egen-teto-male 이 가져갑니다. 둘이 같은 키워드를 물면
    // 검색 결과에서 서로를 밀어내고, 남성 이용자가 여성형 문항을 만나 이탈합니다.
    keywords: ["에겐녀 테스트", "테토녀 테스트", "에겐테토 테스트", "에겐 테토 뜻"],
  },
  {
    slug: "adult-attachment",
    title: "애착유형 테스트",
    shortTitle: "애착유형",
    description: "관계에서 나타나는 안정형·불안형·회피형 성향을 알아보는 테스트입니다.",
    category: "연애",
    questionCount: 24,
    duration: "약 3분",
    icon: "♡",
    color: "#9b6f72",
    href: "/tests/adult-attachment/",
    status: "published",
    keywords: ["애착유형 테스트", "애착유형 종류", "불안형 테스트", "회피형 테스트", "혼란형 애착"],
  },
  {
    slug: "mental-age",
    title: "정신연령 테스트",
    shortTitle: "정신연령",
    description: "호기심과 책임감, 변화에 대한 태도로 지금 내 마음의 나이를 재미있게 확인합니다.",
    category: "성격",
    questionCount: 15,
    duration: "약 2분",
    icon: "∞",
    color: "#7a68ce",
    href: "/tests/mental-age/",
    status: "published",
    keywords: ["정신연령 테스트", "정신나이 테스트", "나의 정신연령"],
  },
  {
    slug: "love-language",
    title: "5가지 사랑의 언어 테스트",
    shortTitle: "사랑의 언어",
    description: "내가 사랑을 표현하고 받아들이는 방식을 다섯 가지 언어로 살펴봅니다.",
    category: "연애",
    questionCount: 15,
    duration: "약 3분",
    icon: "◇",
    color: "#a57b58",
    href: "/tests/love-language/",
    status: "published",
    keywords: ["사랑의 언어 테스트", "연애 심리테스트"],
  },
  {
    slug: "self-esteem",
    title: "자존감 테스트",
    shortTitle: "자존감",
    description: "일상에서 나를 바라보는 태도와 자기 존중의 현재 상태를 점검합니다.",
    category: "마음건강",
    questionCount: 15,
    duration: "약 3분",
    icon: "○",
    color: "#6d7f9b",
    href: "/tests/self-esteem/",
    status: "published",
    keywords: ["자존감 테스트", "자기이해 테스트"],
  },
  {
    slug: "burnout",
    title: "직장인 번아웃 테스트",
    shortTitle: "번아웃",
    description: "업무 피로와 정서적 소진 신호를 가볍게 점검하는 직장인 테스트입니다.",
    category: "직장",
    questionCount: 15,
    duration: "약 2분",
    icon: "△",
    color: "#85745f",
    href: "/tests/burnout/",
    status: "published",
    keywords: ["번아웃 테스트", "직장인 심리테스트"],
  },
  {
    slug: "work-style",
    title: "직장인 업무성향 테스트",
    shortTitle: "업무성향",
    description: "협업, 의사결정, 실행 방식에서 나타나는 나의 업무 스타일을 알아봅니다.",
    category: "직장",
    questionCount: 16,
    duration: "약 3분",
    icon: "□",
    color: "#587985",
    href: "/tests/work-style/",
    status: "published",
    keywords: ["업무성향 테스트", "직장인 성격테스트"],
  },
  // 상대 유형 맞히기 4종. 문항은 lib/guess-type.ts, 화면은 GuessTypeRunner 입니다(iq 처럼 genericTests 에 없음).
  {
    slug: "child-mbti-guess",
    title: "우리 아이 MBTI 맞히기",
    shortTitle: "아이 MBTI",
    description: "아이의 평소 모습을 떠올리며 12문항에 답하면 MBTI를 짐작하고 잘 닿는 말을 알려 드립니다.",
    category: "성격",
    questionCount: 12,
    duration: "약 2분",
    icon: "☺",
    color: "#e0793f",
    href: "/tests/child-mbti-guess/",
    status: "published",
    keywords: ["우리 아이 MBTI", "아이 MBTI 테스트", "자녀 MBTI"],
  },
  {
    slug: "parent-mbti-guess",
    title: "부모님 MBTI 맞히기",
    shortTitle: "부모님 MBTI",
    description: "엄마나 아빠를 떠올리며 12문항에 답하면 MBTI를 짐작하고 덜 부딪히는 말을 알려 드립니다.",
    category: "성격",
    questionCount: 12,
    duration: "약 2분",
    icon: "⌂",
    color: "#3f8f7a",
    href: "/tests/parent-mbti-guess/",
    status: "published",
    keywords: ["부모님 MBTI", "엄마 MBTI", "아빠 MBTI"],
  },
  {
    slug: "spouse-mbti-guess",
    title: "배우자 MBTI 맞히기",
    shortTitle: "배우자 MBTI",
    description: "남편이나 아내를 떠올리며 12문항에 답하면 MBTI를 짐작하고 집에서 쓸 대화법을 알려 드립니다.",
    category: "연애",
    questionCount: 12,
    duration: "약 2분",
    icon: "∞",
    color: "#5b6fc7",
    href: "/tests/spouse-mbti-guess/",
    status: "published",
    keywords: ["배우자 MBTI", "남편 MBTI", "아내 MBTI"],
  },
  {
    slug: "lover-mbti-guess",
    title: "연인·썸 MBTI 맞히기",
    shortTitle: "연인·썸 MBTI",
    description: "썸이나 연인을 떠올리며 12문항에 답하면 MBTI를 짐작하고 마음이 열리는 말을 알려 드립니다.",
    category: "연애",
    questionCount: 12,
    duration: "약 2분",
    icon: "♡",
    color: "#d4577f",
    href: "/tests/lover-mbti-guess/",
    status: "published",
    keywords: ["썸 MBTI", "남자친구 MBTI", "여자친구 MBTI"],
  },
  ...newTestCatalog,
];

export const testCategories: Array<"전체" | TestCategory> = [
  "전체",
  "성격",
  "연애",
  "마음건강",
  "직장",
  "두뇌",
];
