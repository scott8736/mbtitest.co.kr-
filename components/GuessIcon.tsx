import type { GuessTest } from "../lib/guess-type";

/** 상대 네 가지를 구분하는 선 아이콘. 이름은 옆 글자가 읽어 주므로 그림은 숨깁니다. */
const PATHS: Record<GuessTest["icon"], React.ReactNode> = {
  child: <><circle cx="12" cy="11" r="7" /><path d="M12 4c0-1.6 1-2.4 2.4-2.2M9.4 10.5h.01M14.6 10.5h.01M9.5 13.8c1.4 1.3 3.6 1.3 5 0M8 21c.8-1.6 2.2-2.6 4-3 1.8.4 3.2 1.4 4 3" /></>,
  parent: <><circle cx="8" cy="7" r="3.2" /><circle cx="16.5" cy="8" r="2.7" /><path d="M2.5 20c0-4 2.2-6.5 5.5-6.5S13.5 16 13.5 20M15 13.7c3.6-.6 6.5 1.7 6.5 6.3" /></>,
  spouse: <><path d="M3.5 11 12 4l8.5 7M6 9.5V20h12V9.5" /><path d="M12 17s-3-1.8-3-3.8c0-1.9 2.2-2.2 3-.7.8-1.5 3-1.2 3 .7 0 2-3 3.8-3 3.8Z" /></>,
  lover: <path d="M12 20S4 15.2 4 9.4C4 4.8 9.8 4 12 8c2.2-4 8-3.2 8 1.4C20 15.2 12 20 12 20Z" />,
};

export default function GuessIcon({ name }: { name: GuessTest["icon"] }) {
  return (
    <svg className="guess-icon" viewBox="0 0 24 24" width={22} height={22} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {PATHS[name]}
    </svg>
  );
}
