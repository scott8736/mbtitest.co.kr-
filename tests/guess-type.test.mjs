import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const repoRoot = fileURLToPath(new URL("..", import.meta.url));

/** 상대 유형 맞히기 4종(2026-12-23): 채점·대화법·결과 링크 계약. */
const { outputFiles } = await build({
  stdin: {
    contents: `export { guessTests, guessType, GUESS_AXES } from "./lib/guess-type";
               export { testCatalog } from "./lib/test-catalog";
               export { siteUrls } from "./lib/site-urls";
               export { isKnownEvent } from "./worker/test-events";`,
    resolveDir: repoRoot,
    loader: "ts",
  },
  bundle: true, format: "esm", platform: "neutral", write: false,
});
const { guessTests, guessType, GUESS_AXES, testCatalog, siteUrls, isKnownEvent } = await import(
  `data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString("base64")}`
);
const ALL = ["E", "I"].flatMap((a) => ["S", "N"].flatMap((b) => ["T", "F"].flatMap((c) => ["J", "P"].map((d) => a + b + c + d))));

test("지표마다 3문항이고, 한쪽 버튼만 눌러도 한 유형으로 쏠리지 않게 방향이 섞여 있다", () => {
  for (const t of guessTests) {
    assert.equal(t.questions.length, 12);
    for (const axis of GUESS_AXES) {
      const rows = t.questions.filter((q) => q.axis === axis);
      assert.equal(rows.length, 3, `${t.slug} ${axis}`);
      assert.equal(new Set(rows.map((q) => q.aLetter)).size, 2, `${t.slug} ${axis} 방향이 한쪽뿐`);
      for (const q of rows) assert.ok(axis.includes(q.aLetter), `${t.slug} ${q.ask}`);
    }
  }
});

test("가능한 답 4,096가지가 16유형에 똑같이 나뉜다", () => {
  for (const t of guessTests) {
    const count = {};
    for (let n = 0; n < 4096; n++) {
      const picks = Array.from({ length: 12 }, (_, i) => ((n >> i) & 1 ? "a" : "b"));
      const r = guessType(t.questions, picks);
      count[r.code] = (count[r.code] ?? 0) + 1;
      for (const x of r.near) assert.ok(ALL.includes(x.code) && x.code !== r.code);
    }
    assert.deepEqual(Object.keys(count).sort(), [...ALL].sort());
    assert.ok(Object.values(count).every((v) => v === 256), JSON.stringify(count));
  }
});

test("그 유형의 답만 고르면 그 유형이 나오고 헷갈리는 글자가 없다", () => {
  for (const t of guessTests) for (const code of ALL) {
    const r = guessType(t.questions, t.questions.map((q) => (code.includes(q.aLetter) ? "a" : "b")));
    assert.equal(r.code, code);
    assert.deepEqual(r.near, []);
  }
});

test("대화법 64개가 모두 있고 되풀이되는 문장이 없다", () => {
  const seen = new Map();
  for (const t of guessTests) {
    assert.deepEqual(Object.keys(t.talks).sort(), [...ALL].sort(), t.slug);
    for (const [code, talk] of Object.entries(t.talks)) for (const [k, v] of Object.entries(talk)) {
      assert.ok(v.length >= 8, `${t.slug} ${code} ${k} 너무 짧음`);
      assert.ok(!seen.has(v), `${t.slug} ${code} ${k} = ${seen.get(v)}`);
      seen.set(v, `${t.slug} ${code} ${k}`);
    }
  }
});

test("목록·사이트맵·기록 허용 목록에 있고, 검색 제목 40자·설명 80자 안이다", () => {
  const paths = siteUrls().map((u) => u.path);
  for (const t of guessTests) {
    const item = testCatalog.find((x) => x.slug === t.slug);
    assert.ok(item, t.slug);
    assert.equal(item.title, t.title);
    assert.equal(item.questionCount, t.questions.length);
    assert.ok(paths.includes(`/tests/${t.slug}/`));
    assert.ok(!paths.includes(`/tests/${t.slug}/result/`));
    assert.ok(isKnownEvent(t.slug, "completed"));
    assert.ok(t.metaTitle.length <= 40 && t.metaDescription.length <= 80, `${t.slug} ${t.metaTitle.length}/${t.metaDescription.length}`);
    assert.ok(t.invite.includes("{code}") && t.shareText.includes("{code}"));
  }
});

test("결과는 링크로 열고, 공유 주소에는 유형 네 글자만 싣는다", () => {
  const src = readFileSync(new URL("../components/GuessTypeRunner.tsx", import.meta.url), "utf8");
  assert.match(src, /<a className="mbti-teaser-cta" href=\{`\$\{path\}result\/`\}>/);
  assert.ok(!src.includes("location.assign("));
  assert.match(src, /\?g=\$\{result\.code\.toLowerCase\(\)\}`/);
});
