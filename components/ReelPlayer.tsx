"use client";

import { useRef, useState } from "react";
import { recordResultClick } from "../lib/test-events";
import { reelPoster, reelVideo } from "../lib/reels";

/**
 * 릴스 한 편. 누르기 전에는 표지만 받고(preload none), 누르면 소리와 함께 그 자리에서 틉니다.
 * 자동 재생을 하지 않는 이유: 소리가 있는 영상이고, 모음 페이지에서 여러 편이 한꺼번에
 * 내려받아지면 느려집니다. 다른 편을 틀면 보던 편은 멈춥니다.
 */
export default function ReelPlayer({ slug, title }: { slug: string; title: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);

  const play = () => {
    const video = ref.current;
    if (!video) return;
    setStarted(true);
    recordResultClick("reel-play");
    video.play().catch(() => {});
  };

  const pauseOthers = () => {
    document.querySelectorAll<HTMLVideoElement>("video[data-reel]").forEach((other) => {
      if (other !== ref.current) other.pause();
    });
  };

  return (
    <div className="reel-player">
      <video ref={ref} data-reel={slug} src={reelVideo(slug)} poster={reelPoster(slug)} width={540} height={960} preload="none" playsInline controls={started} onPlay={pauseOthers} aria-label={title} />
      {!started && (
        <button type="button" onClick={play} aria-label={`${title} 영상 재생`}>
          <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M8 5.2v13.6a1 1 0 0 0 1.5.86l11.2-6.8a1 1 0 0 0 0-1.72L9.5 4.34A1 1 0 0 0 8 5.2z" fill="currentColor" /></svg>
        </button>
      )}
    </div>
  );
}
