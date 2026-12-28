"use client";

import { useEffect, useState } from "react";

const links = [
  ["/tests/mbti/", "MBTI 검사"],
  ["/tests/", "심리테스트"],
  // 인스타 3D 상황극 (2026-12-28 사용자 요청: 사이트 안에서 릴스 보기)
  ["/reels/", "3D 릴스"],
  ["/check/", "자가진단"],
  ["/tarot/", "오늘의 타로"],
  ["/types/", "16가지 유형"],
  // 모리 세계관 (2026-10-04 사용자 요청: 푸터에만 있어 찾기 어려웠음)
  ["/mori/", "16유형 마음숲"],
  // 모리 게임 「마음숲 산책」 (2026-10-07 사용자 요청, 이름은 사용자가 고름)
  ["/mori/forest/", "모리 게임 🎮"],
  // 모리 AI 대화 (2026-10-09, 첫날 입구가 결과 화면 버튼 하나뿐이라 찾기 어려웠음)
  ["/mori/chat/", "모리랑 대화 💬"],
  ["/compatibility/", "MBTI 궁합"],
  ["/fortune/", "무료 운세"],
  ["/blog/", "심리 콘텐츠"],
] as const;

// 호출하는 쪽이 "/tests" 처럼 슬래시 없이 넘겨도 현재 메뉴가 표시되도록 맞춥니다.
const samePath = (a: string, b: string) =>
  a.replace(/\/+$/, "") === b.replace(/\/+$/, "");

export default function SiteHeader({ active }: { active: string }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.classList.toggle("menu-open", open);
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.classList.remove("menu-open");
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  return (
    <>
      <header className="site-header global-header">
        <a className="logo" href="/" aria-label="MBTI 검사 홈">
          <span className="brain-mark" aria-hidden="true">✦</span>
          <b>MBTI 검사</b>
        </a>

        <nav className="desktop-nav" aria-label="주요 메뉴">
          {links.map(([href, label]) => (
            <a key={href} className={samePath(active, href) ? "active" : ""} href={href}>
              {label}
            </a>
          ))}
        </nav>

        <a className="header-cta" href="/tests/mbti/" aria-label="무료 MBTI 검사 시작">
          무료 검사 시작
        </a>

        <button
          className="menu-toggle"
          type="button"
          aria-expanded={open}
          aria-controls="mobile-navigation"
          aria-label={open ? "메뉴 닫기" : "메뉴 열기"}
          onClick={() => setOpen((current) => !current)}
        >
          <span />
          <span />
          <span />
        </button>
      </header>

      <button
        className={`menu-backdrop ${open ? "is-open" : ""}`}
        type="button"
        aria-label="메뉴 닫기"
        tabIndex={open ? 0 : -1}
        onClick={() => setOpen(false)}
      />
      <nav
        id="mobile-navigation"
        className={`mobile-nav ${open ? "is-open" : ""}`}
        aria-label="모바일 주요 메뉴"
        aria-hidden={!open}
      >
        <span className="mobile-nav-label">MENU</span>
        {links.map(([href, label]) => (
          <a
            key={href}
            className={samePath(active, href) ? "active" : ""}
            href={href}
            tabIndex={open ? 0 : -1}
            onClick={() => setOpen(false)}
          >
            <span>{label}</span>
            <i aria-hidden="true">→</i>
          </a>
        ))}
        <a className="mobile-nav-cta" href="/tests/mbti/" tabIndex={open ? 0 : -1}>
          무료 MBTI 검사 시작
        </a>
      </nav>
    </>
  );
}
