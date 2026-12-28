import type { Reel } from "../lib/reels";

/** 번호 릴스는 번호 목록, 이야기 릴스는 줄거리 문단 */
export default function ReelLines({ reel }: { reel: Reel }) {
  if (reel.story) return <div className="reel-story">{reel.lines.map((line) => <p key={line}>{line}</p>)}</div>;
  return <ol>{reel.lines.map((line) => <li key={line}>{line}</li>)}</ol>;
}
