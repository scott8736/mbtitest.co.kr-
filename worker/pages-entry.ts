/**
 * 정적 배포용 워커.
 *
 * 배포 파이프라인이 `npm run build:pages`(= next build)의 산출물만 올리기 때문에
 * vinext 워커(worker/index.ts)는 라이브에 존재하지 않습니다. 그래서 관리자 화면과
 * 접속 로그처럼 서버가 필요한 기능은 이 파일을 out/_worker.js 로 번들해서
 * 정적 자산과 함께 올립니다.
 *
 * 여기서 하는 일은 두 가지뿐입니다.
 *   1. /admin 요청을 직접 처리한다
 *   2. HTML 응답 한 건을 D1 에 기록한다
 * 나머지 모든 요청은 손대지 않고 정적 자산(env.ASSETS)에 그대로 넘깁니다.
 */
import { handleAdmin } from "./admin";
import {
  classifyDevice,
  classifySource, sourceFromUtm,
  isBot,
  isTrackablePath,
  RETENTION_DAYS,
  seoulDay,
  visitorHash,
} from "../lib/analytics";
import { ensureSchema } from "./schema";
import { handleTestEvent } from "./test-events";
import { handleTrending } from "./trending";
import { handleReport } from "./report";
import { handleMoriChat } from "./mori-chat";
import { handlePartners } from "./partners";
import { forestOgTitle, handleForest, isForestId, loadForest, rewriteInviteHtml } from "./forest";

interface Env {
  ASSETS: Fetcher;
  DB?: D1Database;
}

interface ExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
}

const worker = {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    // www 로도 같은 사이트가 200 으로 열려 중복 문서가 됐습니다(2026-12-28). 대표 주소로 넘깁니다.
    // 결제 통보 같은 POST 는 301 에서 본문이 사라지므로 읽기 요청만 넘깁니다.
    if (url.hostname === "www.mbtitest.co.kr" && (request.method === "GET" || request.method === "HEAD")) {
      return Response.redirect(`https://mbtitest.co.kr${url.pathname}${url.search}`, 301);
    }

    // 피드는 /rss.xml 한 곳에만 둡니다. 예전 주소로 들어온 구독자를 넘겨보냅니다.
    // 라이브에 도는 워커는 이 파일이라, worker/index.ts 의 같은 처리만으로는
    // 실제 요청에 아무 일도 일어나지 않습니다.
    if (url.pathname.replace(/\/+$/, "") === "/feed.xml") {
      return Response.redirect(`${url.origin}/rss.xml`, 301);
    }

    // 글 주소를 바꾸면 예전 주소가 정적 파일로 남아 그대로 응답합니다.
    // 같은 내용이 두 주소에서 열리면 중복 문서가 되므로 새 주소로 넘깁니다.
    // 주소를 바꿀 때마다 여기 한 줄을 추가합니다.
    const MOVED_PAGES: Record<string, string> = {
      "/blog/idol-mbti-list-warning": "/blog/rescene-mbti/",
      // 2026-10-05 궁합 비슷한 글 통합, MBTI 와 무관한 트로트 순위 글 정리
      "/blog/mbti-love-compatibility-guide": "/blog/mbti-compatibility-guide/",
      "/blog/trot-singer-ranking": "/blog/lim-young-woong-mbti/",
    };
    const moved = MOVED_PAGES[url.pathname.replace(/\/+$/, "")];
    if (moved) return Response.redirect(`${url.origin}${moved}`, 301);

    // 검사 진행 이벤트. 첫 문항에 답한 시점을 세어, 화면을 열자마자 나간
    // 사람과 몇 문항 풀다 그만둔 사람을 구분합니다.
    // 홈 「요즘 뜨는 심리테스트」 카드. 관리자 트렌드 캐시를 같이 씁니다.
    const trending = handleTrending(request, url, env, ctx);
    if (trending) return trending;

    const testEvent = handleTestEvent(request, url, env, ctx);
    if (testEvent) return testEvent;

    // 유료 리포트 주문·페이앱 통보·열람 (/api/report/*)
    const report = handleReport(request, url, env, ctx);
    if (report) return report;

    // 브랜드 테스트 제휴 문의 (/api/partners, 2026-10-13)
    const partners = handlePartners(request, url, env, ctx);
    if (partners) return partners;

    // 모리 AI 대화 (/api/mori-chat/*, 2026-10-08 초안)
    const moriChat = handleMoriChat(request, url, env, ctx);
    if (moriChat) return moriChat;

    // 모리 게임 「우리 숲」 (/api/forest/*, 2026-10-07)
    const forest = handleForest(request, url, env, ctx);
    if (forest) return forest;

    try {
      const admin = await handleAdmin(request, url, env?.DB);
      if (admin) return admin;
    } catch (error) {
      // 관리자 화면이 깨지더라도 사이트는 계속 떠 있어야 합니다.
      if (url.pathname.replace(/\/+$/, "").startsWith("/admin")) {
        return new Response(`관리자 화면 오류: ${error instanceof Error ? error.message : String(error)}`, {
          status: 500,
          headers: { "content-type": "text/plain; charset=utf-8", "x-robots-tag": "noindex, nofollow" },
        });
      }
    }

    let response = await env.ASSETS.fetch(request);

    // 우리 숲 초대 페이지: 미리보기 제목을 그 숲 것으로(「달빛님의 숲 5/16」). 실패하면 원래 페이지 그대로.
    const forestId = url.searchParams.get("id") ?? "";
    if (request.method === "GET" && url.pathname === "/mori/forest/f/" && isForestId(forestId) && env?.DB && response.status === 200) {
      try {
        const view = await loadForest(env.DB, forestId);
        if (view) {
          const html = rewriteInviteHtml(await response.clone().text(), forestOgTitle(view));
          const headers = new Headers(response.headers);
          headers.delete("content-length");
          headers.set("cache-control", "no-store");
          response = new Response(html, { status: 200, headers });
        }
      } catch {
        // 표가 아직 없거나 D1 이 막혀도 페이지는 그대로 나갑니다.
      }
    }

    if (request.method === "GET" && isTrackablePath(url.pathname)) {
      const contentType = response.headers.get("content-type") ?? "";
      if (response.status === 200 && contentType.includes("text/html")) {
        ctx.waitUntil(recordPageView(request, url, env));
      }
    }

    return response;
  },
};

export default worker;

/**
 * 페이지 조회 한 건을 남깁니다. 응답을 먼저 돌려준 뒤 실행되므로 속도에 영향이 없고,
 * 실패해도 사이트는 그대로 동작합니다.
 *
 * 저장하지 않는 것: IP 원본, 쿠키, 쿼리스트링.
 */
async function recordPageView(request: Request, url: URL, env: Env): Promise<void> {
  try {
    const db = env?.DB;
    if (!db) return;

    const userAgent = request.headers.get("user-agent") ?? "";
    if (isBot(userAgent)) return;

    await ensureSchema(db);

    const referrer = request.headers.get("referer") ?? "";
    const ip = request.headers.get("cf-connecting-ip") ?? "";
    const day = seoulDay();
    const cf = (request as Request & { cf?: { country?: string; city?: string } }).cf;

    await db
      .prepare(
        `INSERT INTO page_views
           (path, referrer, source, device, country, city, visitor_hash, day)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(
        url.pathname.slice(0, 200),
        referrer.slice(0, 300),
        sourceFromUtm(url) ?? classifySource(referrer, url.hostname),
        classifyDevice(userAgent),
        cf?.country ?? "",
        cf?.city ?? "",
        await visitorHash(ip, userAgent, day),
        day,
      )
      .run();

    // 보관 기간이 지난 행은 가끔씩만 정리합니다.
    if (Math.random() < 0.002) {
      const cutoff = new Date(Date.now() - RETENTION_DAYS * 86400000);
      await db.prepare(`DELETE FROM page_views WHERE day < ?`).bind(seoulDay(cutoff)).run();
    }
  } catch {
    // 통계 기록 실패가 사이트를 멈추게 하면 안 됩니다.
  }
}
