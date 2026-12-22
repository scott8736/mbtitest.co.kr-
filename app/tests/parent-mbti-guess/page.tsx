import type { Metadata } from "next";
import GuessTypeRunner from "../../../components/GuessTypeRunner";
import { guessTabs, guessTest } from "../../../lib/guess-type";
import { pageOgImage } from "../../../lib/page-og";
import { SITE_ORIGIN } from "../../../lib/site-config";
import "../guess.css";

const test = guessTest("parent-mbti-guess");
const path = "/tests/parent-mbti-guess/";

export const metadata: Metadata = {
  title: { absolute: test.metaTitle },
  description: test.metaDescription,
  keywords: test.keywords,
  alternates: { canonical: path },
  openGraph: {
    type: "website",
    url: `${SITE_ORIGIN}${path}`,
    title: test.metaTitle,
    description: test.metaDescription,
    images: [{ url: pageOgImage("/tests/parent-mbti-guess/"), width: 1200, height: 630, alt: test.title }],
  },
};

export default function Page() {
  // 화면에 보이는 문답과 같은 문구를 씁니다.
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: test.faq.map((item) => ({ "@type": "Question", name: item.q, acceptedAnswer: { "@type": "Answer", text: item.a } })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <GuessTypeRunner test={test} tabs={guessTabs} />
    </>
  );
}
