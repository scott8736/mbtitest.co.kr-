"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { guessType, type GuessAxis, type GuessTest } from "../lib/guess-type";
import { cardFont as font, centerWrap, inkOn, loadImage, mix, mixRgb, rgb } from "../lib/card-draw";
import { MORI, moriImage } from "../lib/mori";
import { MORI_WORLD } from "../lib/mori-world";
import { readMyMori } from "../lib/my-mori";
import { SITE_DOMAIN } from "../lib/site-config";
import { markStep2Reached, markTestCompleted, onResultLinkClick, recordAnswered, recordCompletionOnce, recordStep2Once, recordTestEvent, recordVisitOnce } from "../lib/test-events";
import AdUnit from "./AdUnit";
import GuessIcon from "./GuessIcon";
import ReportCrossSell from "./ReportCrossSell";
import SharePanel from "./SharePanel";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";

/**
 * 상대 유형 맞히기 화면 (2026-12-23) — 문항·대화법은 lib/guess-type.ts.
 *
 * 다른 테스트와 같은 계약을 지킵니다: 마지막 답 뒤에는 저절로 넘어가지 않고 예고 화면의 <a href> 로 결과를 엽니다.
 * 퍼지는 고리: 결과 → 「내가 본 너는 ○○, 맞아?」 링크(?g=) → 받은 사람은 직접 검사하거나 자기도 맞혀 봅니다.
 * ?g= 에는 짐작한 네 글자만 들어갑니다. 고른 답은 주소에도 서버에도 넣지 않습니다.
 */
type Tab = { slug: string; tab: string; icon: GuessTest["icon"] };
type Picks = Array<"a" | "b">;

const CODES = Object.keys(MORI_WORLD);
const AXIS_NAMES: Record<GuessAxis, [string, string]> = {
  EI: ["외향 E", "내향 I"],
  SN: ["감각 S", "직관 N"],
  TF: ["사고 T", "감정 F"],
  JP: ["계획 J", "즉흥 P"],
};
const GROUPS = ["NT", "NF", "SJ", "SP"] as const;
const groupOf = (code: string) => (code[1] === "N" ? `N${code[2]}` : `S${code[3]}`);

async function drawGuessCard(test: GuessTest, code: string): Promise<Blob | null> {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const color = MORI[code].color;
  const bg = ctx.createLinearGradient(0, 0, 0, 1920);
  bg.addColorStop(0, mix(color, 255, 0.86));
  bg.addColorStop(1, mix(test.color, 255, 0.7));
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1920);

  ctx.textAlign = "center";
  ctx.fillStyle = "#1c2034";
  ctx.font = font(800, 58);
  ctx.fillText(test.shareKicker, 540, 230, 940);
  const img = await loadImage(moriImage(code));
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(150, 310, 780, 780, 64);
  ctx.clip();
  ctx.drawImage(img, 150, 310, 780, 780);
  ctx.restore();

  ctx.fillStyle = mix(test.color, 0, 0.3);
  ctx.font = font(900, 190);
  ctx.fillText(code, 540, 1290);
  ctx.fillStyle = "#4b5266";
  ctx.font = font(700, 46);
  const bottom = centerWrap(ctx, MORI_WORLD[code].line, 540, 1380, 900, 62);

  const pill = mixRgb(test.color, 0, 0.12);
  ctx.fillStyle = rgb(pill);
  ctx.beginPath();
  ctx.roundRect(240, bottom + 70, 600, 116, 58);
  ctx.fill();
  ctx.fillStyle = inkOn(pill);
  ctx.font = font(900, 52);
  ctx.fillText("진짜 맞아?", 540, bottom + 146);

  ctx.fillStyle = "#4b5266";
  ctx.font = font(700, 36);
  ctx.fillText(`${SITE_DOMAIN} · ${test.title}`, 540, 1840, 960);
  return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
}

export default function GuessTypeRunner({ test, tabs, resultOnly = false }: { test: GuessTest; tabs: Tab[]; resultOnly?: boolean }) {
  const path = `/tests/${test.slug}/`;
  const storeKey = `guess-result:${test.slug}`;
  const total = test.questions.length;
  const half = total / 2;

  const [screen, setScreen] = useState<"intro" | "test" | "teaser" | "result">(resultOnly ? "result" : "intro");
  const [index, setIndex] = useState(0);
  const [picks, setPicks] = useState<Picks>([]);
  const [loaded, setLoaded] = useState(false);
  const [mine, setMine] = useState("");
  const [sent, setSent] = useState("");

  useEffect(() => {
    if (!resultOnly) {
      recordVisitOnce(test.slug);
      // 공유 링크로 온 사람에게만 보이는 한 줄. 아는 유형 16개가 아니면 버립니다.
      const code = (new URLSearchParams(location.search).get("g") ?? "").toUpperCase();
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (CODES.includes(code)) setSent(code);
      return;
    }
    try {
      const saved = JSON.parse(sessionStorage.getItem(storeKey) ?? "null") as Picks | null;
      if (!Array.isArray(saved) || saved.length !== total || saved.some((p) => p !== "a" && p !== "b")) throw new Error("no result");
      setPicks(saved);
      setMine(readMyMori() ?? "");
      setLoaded(true);
      recordCompletionOnce(test.slug);
    } catch {
      location.replace(path);
    }
  }, [resultOnly, test.slug, storeKey, total, path]);

  const start = () => {
    setPicks([]);
    setIndex(0);
    setScreen("test");
    window.scrollTo({ top: 0 });
  };

  const answer = (side: "a" | "b") => {
    if (index === 0) recordAnswered(test.slug);
    const next = [...picks];
    next[index] = side;
    setPicks(next);
    if (index < total - 1) {
      if (index + 1 === half) {
        markStep2Reached(test.slug);
        recordStep2Once(test.slug);
      }
      setIndex(index + 1);
      window.scrollTo({ top: 0 });
      return;
    }
    try {
      sessionStorage.setItem(storeKey, JSON.stringify(next));
    } catch {
      // 저장이 막힌 브라우저는 결과 페이지에서 첫 화면으로 돌아갑니다.
    }
    markTestCompleted(test.slug);
    recordTestEvent(test.slug, "teaser");
    setScreen("teaser");
    window.scrollTo({ top: 0 });
  };

  const result = picks.length === total ? guessType(test.questions, picks) : null;
  const question = test.questions[index];
  const talk = result ? test.talks[result.code] : null;
  const forPartner = test.icon === "spouse" || test.icon === "lover";

  return (
    <main className="generic-test guess-test" style={{ "--test-accent": test.color } as React.CSSProperties}>
      <SiteHeader active="/tests" />

      {screen === "intro" && (
        <>
          <section className="generic-intro">
            <nav className="guess-tabs" aria-label="누구를 맞혀 볼까요">
              {tabs.map((item) => (
                <a key={item.slug} href={`/tests/${item.slug}/`} aria-current={item.slug === test.slug ? "page" : undefined}>
                  <GuessIcon name={item.icon} />
                  {item.tab}
                </a>
              ))}
            </nav>
            {sent ? (
              <div className="guess-invite">
                <img src={moriImage(sent)} width={72} height={72} alt="" />
                <p>{test.invite.replace("{code}", sent)}</p>
                {forPartner ? <Link href="/tests/mbti/">내 진짜 MBTI 검사하기 →</Link> : null}
              </div>
            ) : null}
            <h1>{test.heading}</h1>
            <p>{test.lead}</p>
            <div className="generic-meta"><span>{total}문항</span><span>약 2분</span><span>가입 없음</span></div>
            <button className="primary-button" onClick={start}>{test.who} 맞혀 보기 <span>→</span></button>
          </section>

          <AdUnit key={`intro-${test.slug}`} position="testIntro" label={`${test.title} 시작 전 광고`} />

          <section className="guess-section">
            <h2>{test.talkHeading}</h2>
            <p className="guess-lead">유형을 이미 안다면 바로 찾아보세요. 잠깐 참을 말과 대신 해 볼 말을 나란히 적었습니다.</p>
            {GROUPS.map((group) => (
              <div className="guess-grid" key={group}>
                {CODES.filter((code) => groupOf(code) === group).map((code) => (
                  <article key={code} id={code.toLowerCase()}>
                    <h3><img src={moriImage(code)} width={56} height={56} alt="" loading="lazy" />{code}</h3>
                    <p>{test.talks[code].scene}</p>
                    <p className="guess-stop"><b>참을 말</b>{test.talks[code].stop}</p>
                    <p className="guess-say"><b>해 볼 말</b>{test.talks[code].say}</p>
                  </article>
                ))}
              </div>
            ))}
          </section>

          <section className="guess-section">
            <h2>결과는 어떻게 정해지나요</h2>
            <p className="guess-lead">네 가지 지표마다 3문항씩 묻고, 더 많이 고른 쪽 글자를 이어 붙입니다. 2 대 1로 갈린 글자는 「헷갈리는 글자」로 따로 알려 드립니다.</p>
            <p className="guess-caution">{test.caution}</p>
          </section>

          <section className="guess-section">
            <h2>자주 묻는 질문</h2>
            <div className="guess-faq">
              {test.faq.map((item) => (
                <details key={item.q}><summary>{item.q}</summary><p>{item.a}</p></details>
              ))}
            </div>
          </section>
        </>
      )}

      {screen === "test" && (
        <section className="test-shell">
          <div className="test-top">
            <button onClick={() => (index === 0 ? setScreen("intro") : setIndex(index - 1))}>← {index === 0 ? "나가기" : "이전 문항"}</button>
            <span>{index + 1} / {total}</span>
          </div>
          <div className="progress"><i style={{ width: `${((index + 1) / total) * 100}%` }} /></div>
          <div className="question-card">
            <span className="question-kicker">{test.questionHint}</span>
            <h2>{question.ask}</h2>
            <div className="answers">
              <button className={picks[index] === "a" ? "is-picked" : undefined} onClick={() => answer("a")}><strong>{question.a}</strong></button>
              <em>또는</em>
              <button className={picks[index] === "b" ? "is-picked" : undefined} onClick={() => answer("b")}><strong>{question.b}</strong></button>
            </div>
          </div>
          <AdUnit key={`test-below-${test.slug}`} position="testTop" label={`${test.title} 검사 광고`} />
        </section>
      )}

      {screen === "teaser" && result && (
        <section className="test-shell">
          <div className="progress"><i style={{ width: "100%" }} /></div>
          <div className="question-card test-teaser">
            <span className="question-kicker">{total}문항 완료!</span>
            <h2>{test.who} 유형이 나왔어요</h2>
            <div className="mbti-teaser-letters" aria-label="네 글자 중 두 글자 공개">
              {result.code.split("").map((letter, i) => (
                <span key={i} className={i % 2 ? "masked" : undefined}>{i % 2 ? "?" : letter}</span>
              ))}
            </div>
            <p className="mbti-teaser-hint">나머지 두 글자와 헷갈리는 글자,<br />잘 닿는 말까지 결과 화면에 있어요.</p>
            <a className="mbti-teaser-cta" href={`${path}result/`}>결과 확인하기 →</a>
          </div>
        </section>
      )}

      {screen === "result" && !loaded && (
        <section className="result-shell result-loading" aria-busy="true"><p>결과를 불러오는 중입니다…</p></section>
      )}

      {screen === "result" && loaded && result && talk && (
        <section className="rich-result guess-result">
          <span className="result-kicker">{test.shareKicker}</span>
          <img className="guess-portrait" src={moriImage(result.code)} width={220} height={220} alt={`${result.code} 캐릭터`} />
          <h1>{result.code}</h1>
          <p className="rich-tagline">{MORI_WORLD[result.code].line}</p>
          <p className="rich-summary">{talk.scene}</p>

          <div className="guess-bars">
            <h2>네 글자가 나온 이유</h2>
            {result.axes.map(({ axis, letter, hit, total: n }) => {
              const left = letter === axis[0];
              return (
                <div key={axis} className="guess-bar">
                  <span className={left ? "on" : undefined}>{AXIS_NAMES[axis][0]}</span>
                  <i aria-hidden="true">
                    {Array.from({ length: n }, (_, i) => <b key={i} className={(left ? i < hit : i >= n - hit) ? "on" : undefined} />)}
                  </i>
                  <span className={left ? undefined : "on"}>{AXIS_NAMES[axis][1]}</span>
                </div>
              );
            })}
            {result.near.length ? (
              <p>
                한 문항 차이로 갈린 글자가 있어요. {result.near.map((x) => x.code).join(", ")}일 수도 있습니다.
              </p>
            ) : (
              <p>네 지표 모두 세 문항이 한쪽으로 모였어요. 내 눈에는 꽤 뚜렷하게 보이는 사람입니다.</p>
            )}
          </div>

          <AdUnit key="result-middle" position="resultMiddle" label={`${test.title} 결과 본문 광고`} />

          <div className="guess-talk">
            <h2>{result.code}에게 잘 닿는 말</h2>
            <div className="guess-talk-pair">
              <article className="guess-stop"><b>잠깐 참을 말</b><p>{talk.stop}</p></article>
              <article className="guess-say"><b>대신 해 볼 말</b><p>{talk.say}</p></article>
            </div>
            <p className="guess-tip"><b>오늘 해 볼 것</b>{talk.tip}</p>
          </div>

          <div className="guess-share">
            <SharePanel
              draw={() => drawGuessCard(test, result.code)}
              drawKey={`${test.slug}|${result.code}`}
              fileName={`${test.slug}-${result.code.toLowerCase()}.png`}
              url={`${location.origin}${path}?g=${result.code.toLowerCase()}`}
              text={test.shareText.replace("{code}", result.code)}
              linkTitle={test.title}
              lead={forPartner ? "당사자에게 보내서 진짜 맞는지 물어보세요." : "가족에게 보내서 같은 생각인지 물어보세요."}
              previewAlt={`${test.shareKicker} ${result.code} 공유 카드 미리보기`}
              channels={{ image: "test-image", link: "test-link", threads: "test-threads", copy: "test-copy" }}
            />
          </div>

          <div className="guess-match">
            <h2>나와 {result.code}, 우리 사이는?</h2>
            <label>
              내 유형
              <select value={mine} onChange={(event) => setMine(event.target.value)}>
                <option value="">골라 주세요</option>
                {CODES.map((code) => <option key={code} value={code}>{code}</option>)}
              </select>
            </label>
            {mine ? (
              <a className="secondary-button" href={mine === result.code ? `/types/${mine.toLowerCase()}/` : `/compatibility/${mine.toLowerCase()}/#${result.code.toLowerCase()}`}>
                {mine === result.code ? `우리는 같은 유형, ${mine} 특징 보기` : `${mine}와 ${result.code} 궁합 보기`} →
              </a>
            ) : (
              <Link className="secondary-button" href="/tests/mbti/">내 유형을 몰라요, 검사하기 →</Link>
            )}
          </div>

          <ReportCrossSell from="test-result" />

          <div className="guess-next" onClick={onResultLinkClick("test-next")}>
            <h2>다른 사람도 맞혀 볼까요</h2>
            <div>
              {tabs.filter((item) => item.slug !== test.slug).map((item) => (
                <a key={item.slug} href={`/tests/${item.slug}/`}><GuessIcon name={item.icon} />{item.tab}</a>
              ))}
            </div>
          </div>
          <div className="result-actions"><a className="secondary-button" href={path}>다시 맞혀 보기</a></div>
          <p className="disclaimer">{test.caution} 공식 MBTI® 검사와 관련이 없는 참고용 결과입니다.</p>
          <AdUnit key="result-bottom" position="resultBottom" label={`${test.title} 결과 하단 광고`} />
        </section>
      )}

      <SiteFooter />
    </main>
  );
}
