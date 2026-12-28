# -*- coding: utf-8 -*-
"""인스타 3D 상황극 릴스를 사이트용으로 줄인다 (2026-12-28).

  python scripts/make_reels.py            # 없는 것만
  python scripts/make_reels.py --force    # 전부 다시

원본(1080x1920, 30~50MB)을 540x960 으로 줄이고, 끝의 「댓글에 번호 남기시면 …」 안내를 잘라 낸다
(사이트에는 댓글도 DM 도 없다). 자르는 시각은 음성 시각표(timings.json)에서 읽는다.
Cloudflare Pages 는 파일 하나에 25MB 까지라 원본을 그대로 올릴 수 없다.

출력: public/videos/reels/<slug>.mp4 · public/images/reels/<slug>.jpg(표지)
새 릴스는 아래 REELS 와 lib/reels.ts 에 한 줄씩 더한다.
"""
import glob
import json
import os
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = "D:/town_story_test/output/"
CLIPS = "D:/town_story_test/engine_own/bounce/clips/"
MBTI_TAIL = 8  # 「댓글에 번호 남기시면, 무료 MBTI 검사 링크 보내드려요」 낱말 수
# slug: (완성본 폴더, 시각표 폴더, 뒤에서 뺄 낱말 수(0 = 안 자름), 표지 시각)
REELS = {
    "group-chat": ("단톡방", "talkroom", 7, 0.9),
    "family-chat": ("가족단톡방", None, 0, 0.9),
    "late-friend": ("약속늦는사람", None, 0, 0.9),
    "plan-cancelled": ("MBTI약속취소", "mbti_cancel", MBTI_TAIL, 0.9),
    "read-no-reply": ("MBTI읽고답없음", "mbti_ikssip", MBTI_TAIL, 0.9),
    "travel-bag": ("MBTI여행가방", "mbti_gabang", MBTI_TAIL, 0.9),
    "birthday-song": ("MBTI생일노래", "mbti_saengil", MBTI_TAIL, 0.9),
    "countdown": ("MBTI카운트다운", "mbti_countdown", MBTI_TAIL, 0.9),
    "new-year-plan": ("MBTI새해계획", "ac_plan", MBTI_TAIL, 0.9),
    "friend-visit": ("MBTI친구방문", "ac_visit", MBTI_TAIL, 0.9),
    "food-line": ("MBTI맛집줄", "ac_jul", MBTI_TAIL, 0.9),
    "make-up": ("MBTI화해", "ac_fight", MBTI_TAIL, 0.9),
}
# 단톡방 테스트 결과에 쓰는 캐릭터 얼굴. 번호: (시각, 위 끝 y, 높이) — 이름판 아래, 자막 위만 자른다
CHARACTERS = {1: (3.0, 430, 640), 2: (6.0, 590, 480), 3: (10.6, 510, 560), 4: (13.6, 755, 315), 5: (19.4, 630, 440)}


def source(folder):
    files = sorted(glob.glob(SRC + folder + "/*.mp4"))
    return ([f for f in files if "수정본" in f] or files)[0]


def cut_time(clip, tail):
    data = json.load(open(CLIPS + clip + "/timings.json", encoding="utf-8"))
    words = next(v for v in data.values() if isinstance(v, list) and v and isinstance(v[0], list) and len(v[0]) == 2 and len(v) > 30)
    return words[-tail][0]


def run(*args):
    subprocess.run(["ffmpeg", "-v", "error", "-y", *map(str, args)], check=True)


def main():
    force = "--force" in sys.argv
    vids, imgs = os.path.join(ROOT, "public/videos/reels"), os.path.join(ROOT, "public/images/reels")
    os.makedirs(vids, exist_ok=True)
    os.makedirs(imgs, exist_ok=True)
    for slug, (folder, clip, tail, cover) in REELS.items():
        out, poster = f"{vids}/{slug}.mp4", f"{imgs}/{slug}.jpg"
        src = source(folder)
        if force or not os.path.exists(poster):
            art = SRC + folder + "/표지.jpg"  # 제목이 들어간 인스타 표지. 없으면 첫 장면
            run(*(["-i", art] if os.path.exists(art) else ["-ss", cover, "-i", src]), "-frames:v", 1, "-vf", "scale=540:960:flags=lanczos", "-q:v", 4, poster)
        if os.path.exists(out) and not force:
            continue
        end = cut_time(clip, tail) if tail else None
        opts = ["-t", f"{end:.2f}", "-af", f"afade=t=out:st={end - 0.06:.2f}:d=0.06"] if end else []
        run("-i", src, *opts, "-vf", "scale=540:960:flags=lanczos", "-c:v", "libx264", "-preset", "slow", "-crf", 25,
            "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "96k", "-ar", 44100, "-movflags", "+faststart", out)
        print(slug, "끝" if end is None else f"{end:.2f}초에서 자름", f"{os.path.getsize(out) / 1e6:.1f}MB", flush=True)
    for n, (t, y, h) in CHARACTERS.items():
        out = f"{imgs}/group-chat-{n}.jpg"
        if force or not os.path.exists(out):
            w = round(h * 1.4)
            run("-ss", t, "-i", source("단톡방"), "-frames:v", 1, "-vf", f"crop={w}:{h}:{(1080 - w) // 2}:{y},scale=700:500:flags=lanczos", "-q:v", 4, out)


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main()
