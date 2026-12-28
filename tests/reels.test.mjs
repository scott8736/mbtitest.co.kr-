/** 인스타 3D 릴스 모음과 단톡방 나는 몇 번 테스트 (2026-12-28~). */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const { outputFiles } = await build({
  stdin: {
    contents: `export * from "./lib/reels";
               export { groupChatTest } from "./lib/group-chat-test";
               export { evaluateTest } from "./lib/generic-eval";
               export { testCatalog } from "./lib/test-catalog";
               export { siteUrls } from "./lib/site-urls";`,
    resolveDir: root, loader: "ts",
  },
  bundle: true, format: "esm", platform: "neutral", write: false,
});
const load = (now) => {
  process.env.NEXT_PUBLIC_BUILD_NOW = String(now);
  return import(`data:text/javascript;base64,${Buffer.from(`${outputFiles[0].text}\n//${now}`).toString("base64")}`);
};
const early = await load(Date.parse("2026-12-28T12:00:00+09:00"));
const late = await load(Date.parse("2027-04-01T00:00:00+09:00"));

test("인스타보다 먼저 나오지 않고, 시각이 지나면 최신순으로 나온다", () => {
  assert.deepEqual(early.releasedReels.map((r) => r.slug), ["plan-cancelled", "late-friend", "family-chat", "group-chat"]);
  assert.equal(late.releasedReels.length, late.allReels.length);
  const times = late.allReels.map((r) => Date.parse(r.publishAt));
  assert.deepEqual(times, [...times].sort((a, b) => a - b));
});

test("영상·표지가 있고 Pages 한도(25MB)보다 훨씬 작다", () => {
  for (const { slug } of late.allReels) {
    const video = join(root, "public", late.reelVideo(slug));
    assert.ok(existsSync(video) && statSync(video).size < 6e6, `영상 ${slug}`);
    assert.ok(existsSync(join(root, "public", late.reelPoster(slug))), `표지 ${slug}`);
  }
});

test("짝 테스트 링크는 언제나 열려 있는 테스트로 간다", () => {
  for (const lib of [early, late]) for (const reel of lib.releasedReels) {
    const slug = lib.reelTest(reel).href.split("/")[2];
    assert.ok(lib.testCatalog.some((t) => t.slug === slug && t.status === "published"), `${reel.slug} → ${slug}`);
  }
  for (const reel of late.allReels) if (reel.test !== "mbti") assert.equal(late.reelTest(reel).href, `/tests/${reel.test}/`);
  assert.ok(early.siteUrls().some((u) => u.path === "/reels/"));
});

test("단톡방 테스트: 다섯 유형이 고르게 나오고 번호가 릴스와 같다", () => {
  const t = early.groupChatTest;
  const keys = Object.keys(t.results);
  const left = {}, right = {}, pairs = new Set();
  for (const q of t.questions) {
    const [a, b] = [Object.keys(q.aScores)[0], Object.keys(q.bScores)[0]];
    left[a] = (left[a] || 0) + 1; right[b] = (right[b] || 0) + 1;
    pairs.add([a, b].sort().join());
  }
  assert.equal(pairs.size, 10);
  for (const k of keys) assert.deepEqual([left[k], right[k]], [2, 2], k);
  const hits = Object.fromEntries(keys.map((k) => [k, 0]));
  for (let n = 0; n < 1024; n++) {
    const picks = t.questions.map((_, i) => ((n >> i) & 1 ? "a" : "b"));
    const scores = {};
    t.questions.forEach((q, i) => { const k = Object.keys(picks[i] === "a" ? q.aScores : q.bScores)[0]; scores[k] = (scores[k] || 0) + 1; });
    hits[early.evaluateTest(t, scores, picks)]++;
  }
  for (const k of keys) assert.ok(hits[k] / 1024 > 0.12 && hits[k] / 1024 < 0.28, `${k} ${hits[k]}`);
  keys.forEach((k, i) => {
    assert.ok(t.results[k].name.startsWith(`${i + 1}번`));
    assert.ok(existsSync(join(root, "public", early.RESULT_CHARACTERS[t.slug][k])));
  });
  for (const q of t.questions) for (const line of [q.a, q.b]) assert.ok(line.length <= 34, line);
});
