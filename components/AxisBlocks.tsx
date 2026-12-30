import type { Axis } from "../lib/mbti-data";

/**
 * 결과 화면 「나의 성향 지표」 (2026-12-30).
 *
 * 지표마다 문항이 10개라, 고른 답을 블록 10개로 그대로 보여 줍니다.
 * 전에는 선 위에 점을 찍었는데 E 를 70% 고르면 점이 왼쪽에서 70% 자리(= I 쪽)에 가서 거꾸로 읽혔습니다.
 */
const PER_AXIS = 10;
const ROWS: [Axis, string, string, string, string, string][] = [
  ["EI", "E", "외향", "I", "내향", "에너지 방향"],
  ["SN", "S", "감각", "N", "직관", "정보 인식"],
  ["TF", "T", "사고", "F", "감정", "판단 기준"],
  ["JP", "J", "판단", "P", "인식", "생활 방식"],
];

export default function AxisBlocks({ scores }: { scores: Record<Axis, number> }) {
  return (
    <>
      <p className="axis-blocks-lead">지표마다 고른 답 10개를 쌓았어요.</p>
      {ROWS.map(([axis, l, ln, r, rn, label], row) => {
        // 점수는 답마다 +1(왼쪽)·-1(오른쪽)의 합입니다.
        const left = Math.max(0, Math.min(PER_AXIS, Math.round((scores[axis] + PER_AXIS) / 2)));
        const right = PER_AXIS - left;
        const tie = left === right;
        const leftWins = left > right;
        return (
          <div className="axis-blocks" key={axis}>
            <div className="axis-blocks-head">
              <b className={tie || leftWins ? "is-mine" : undefined}>{l}<small>{ln}</small></b>
              <span>{label} <strong>{left} : {right}</strong></span>
              <b className={tie || !leftWins ? "is-mine" : undefined}><small>{rn}</small>{r}</b>
            </div>
            <div className="axis-blocks-row" aria-hidden="true">
              {Array.from({ length: PER_AXIS }, (_, i) => {
                const onLeft = i < left;
                const mine = tie || onLeft === leftWins;
                // 왼쪽 답은 왼쪽 끝부터, 오른쪽 답은 오른쪽 끝부터 하나씩 놓입니다.
                const order = onLeft ? i : PER_AXIS - 1 - i;
                return <i key={i} className={`${mine ? "is-mine" : ""}${i === left && left > 0 ? " is-turn" : ""}`} style={{ animationDelay: `${row * 120 + order * 55}ms` }} />;
              })}
            </div>
          </div>
        );
      })}
    </>
  );
}
