import type { Metadata } from "next";
import GuessTypeRunner from "../../../../components/GuessTypeRunner";
import { guessTabs, guessTest } from "../../../../lib/guess-type";
import "../../guess.css";

const test = guessTest("spouse-mbti-guess");

// 답한 사람마다 달라지는 개인 결과라 색인하지 않습니다. 검색 유입은 시작 화면이 받습니다.
export const metadata: Metadata = {
  title: `${test.title} 결과`,
  description: "12문항으로 짐작한 유형과 헷갈리는 글자, 그 사람에게 잘 닿는 말을 확인하세요.",
  alternates: { canonical: "/tests/spouse-mbti-guess/result/" },
  robots: { index: false, follow: true },
};

export default function Page() {
  return <GuessTypeRunner test={test} tabs={guessTabs} resultOnly />;
}
