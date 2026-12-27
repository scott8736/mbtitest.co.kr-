/** 예약 공개 테스트 90종 (2026-12-24~, lib/scheduled-tests/). 형식·균형·공개 판정을 지킨다. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const { outputFiles } = await build({
  stdin: {
    contents: `export { allScheduledMeta, isReleased } from "./lib/scheduled-tests/meta";
               export { scheduledSeeds } from "./lib/scheduled-tests/index";
               export { newTestSlugs, newTestMeta } from "./lib/test-meta";
               export { genericTests } from "./lib/generic-tests";
               export { siteUrls } from "./lib/site-urls";
               export { testCatalog } from "./lib/test-catalog";`,
    resolveDir: root, loader: "ts",
  },
  bundle: true, format: "esm", platform: "neutral", write: false,
});
const code = outputFiles[0].text;
const load = (now) => {
  process.env.NEXT_PUBLIC_BUILD_NOW = String(now);
  return import(`data:text/javascript;base64,${Buffer.from(`${code}\n//${now}`).toString("base64")}`);
};
const before = await load(Date.parse("2026-12-24T00:00:00+09:00"));
const mid = await load(Date.parse("2026-12-26T12:30:00+09:00"));
const all = await load(Date.parse("2027-04-01T00:00:00+09:00"));
const metas = all.allScheduledMeta;

test("앞 10개 뒤로는 하루 1개, 주소가 겹치지 않는다", () => {
  assert.equal(metas.length, 90);
  assert.equal(metas[0].publishAt, "2026-12-25T07:30:00+09:00");
  assert.equal(metas[9].publishAt, "2026-12-28T07:30:00+09:00");
  const daily = metas.slice(10).map((x) => x.publishAt).sort();
  assert.equal(daily[0], "2026-12-29T12:30:00+09:00");
  assert.equal(daily[79], "2027-03-18T12:30:00+09:00");
  assert.equal(new Set(daily.map((x) => x.slice(0, 10))).size, 80);
  const at = (slug) => metas.find((x) => x.slug === slug).publishAt.slice(0, 10);
  assert.deepEqual([at("countdown"), at("new-year-morning")], ["2026-12-31", "2027-01-01"]);
  assert.equal(new Set(all.testCatalog.map((t) => t.slug)).size, all.testCatalog.length);
  assert.equal(new Set(all.testCatalog.map((t) => t.title)).size, all.testCatalog.length);
});

test("공개 전에는 어디에도 없고, 시각이 되면 그 수만큼 나온다", () => {
  const count = (m) => metas.filter((x) => m.newTestSlugs.includes(x.slug)).length;
  assert.deepEqual([count(before), count(mid), count(all)], [0, 5, 90]);
  const paths = before.siteUrls().map((u) => u.path).join("\n");
  assert.deepEqual(metas.filter((x) => before.genericTests[x.slug] || paths.includes(`/tests/${x.slug}/`)).map((x) => x.slug), []);
  assert.deepEqual(metas.filter((x) => !all.genericTests[x.slug]).map((x) => x.slug), []);
});

test("사이트맵 날짜는 실제 공개일만 쓰고 빌드 시각을 쓰지 않는다", () => {
  const urls = mid.siteUrls();
  const find = (path) => urls.find((u) => u.path === path);
  assert.equal(find("/").lastModified, undefined);
  assert.equal(find("/tests/osalhim/").lastModified.toISOString(), "2026-12-25T03:30:00.000Z");
  const build = Date.parse("2026-12-26T12:30:00+09:00");
  const fresh = urls.filter((u) => u.lastModified && Math.abs(u.lastModified.getTime() - Date.now()) < 60_000);
  assert.deepEqual(fresh.map((u) => u.path), []);
  assert.ok(urls.filter((u) => u.path.startsWith("/tests/") && u.lastModified?.getTime() === build).length <= 6);
});

test("이름표와 문항의 순서가 같고, 문항·결과가 빠짐없다", () => {
  assert.deepEqual(all.scheduledSeeds.map((s) => s.slug), metas.map((x) => x.slug));
  const bad = [];
  const seen = new Map();
  for (const s of all.scheduledSeeds) {
    if (s.scenes.length !== 12 || s.results.length !== 4) bad.push(`${s.slug}: 문항 ${s.scenes.length} 결과 ${s.results.length}`);
    if (new Set(s.results.map((r) => r.key)).size !== 4) bad.push(`${s.slug}: 결과 키 중복`);
    for (const r of s.results) if (!/^[a-z0-9-]+$/.test(r.key) || !/^#[0-9a-f]{6}$/i.test(r.color)) bad.push(`${s.slug}/${r.key}: 키·색`);
    for (const slug of s.related) if (!all.testCatalog.some((t) => t.slug === slug)) bad.push(`${s.slug}: 없는 추천 ${slug}`);
    const lines = [...s.scenes.flat(), ...s.intro, ...s.faq.map((f) => f.a), ...s.results.flatMap((r) => [r.tagline, r.summary, r.relationship, r.dailyLife, ...r.strengths, ...r.cautions, ...r.growth])];
    for (const line of lines) {
      if (seen.has(line)) bad.push(`${s.slug}: ${seen.get(line)} 와 같은 문장 「${line}」`);
      seen.set(line, s.slug);
    }
    for (const line of s.scenes.flat()) if (line.length > 34) bad.push(`${s.slug}: 긴 문항 ${line.length}자 「${line}」`);
  }
  assert.deepEqual(bad, []);
});

test("이름표 길이: 설명 80자·제목 30자 이내", () => {
  assert.deepEqual(metas.filter((x) => x.description.length > 80 || x.title.length > 30).map((x) => x.slug), []);
});

test("공유 그림이 공개 전에 모두 준비돼 있다", () => {
  const manifest = new Set(JSON.parse(readFileSync(join(root, "scripts/page-og-manifest.json"), "utf8")).map((m) => m.path));
  const og = join(root, "public/images/og");
  const missing = all.scheduledSeeds.flatMap((s) => [
    ...(manifest.has(`/tests/${s.slug}/`) ? [] : [`매니페스트 ${s.slug}`]),
    ...(existsSync(join(og, "pages", `tests-${s.slug}.jpg`)) ? [] : [`쪽 ${s.slug}`]),
    ...s.results.filter((r) => !existsSync(join(og, "r", `${s.slug}-${r.key}.png`))).map((r) => `결과 ${s.slug}-${r.key}`),
  ]);
  assert.deepEqual(missing, []);
});
