# -*- coding: utf-8 -*-
"""상대 유형 맞히기 4종 공유 미리보기(1200x630) (2026-12-23).

카톡으로 상대에게 보내는 링크라, 글자만 있는 공용 카드 대신 「내가 본 너는 ????」가 보이게 만든다.
틀·색·안전 영역(x 150~1050)은 make_mori_og.py 와 같다. make_page_og.py 는 매니페스트에 "art": true 인 쪽을 건너뛴다.

  python scripts/make_guess_og.py
"""
import os

from PIL import Image, ImageDraw

import make_mori_og as base  # 모듈을 읽으면 기본 카드도 다시 그려진다(같은 그림이라 바뀌지 않음)

OUT = os.path.join(base.ROOT, "public", "images", "og", "pages")
W, H, INK, font = base.W, base.H, base.INK, base.font
CARDS = [
    ("child", "우리 아이", "MBTI 맞히기", (190, 88, 36), "ENFP", "ISFJ"),
    ("parent", "부모님", "MBTI 맞히기", (38, 112, 94), "ISFJ", "ESTJ"),
    ("spouse", "배우자", "MBTI 맞히기", (72, 90, 178), "ISTJ", "ENFJ"),
    ("lover", "그 사람", "MBTI 맞히기", (190, 58, 102), "INFP", "ESFP"),
]

for slug, who, title, color, left, right in CARDS:
    bg = Image.new("RGBA", (W, H))
    light = tuple(round(c + (255 - c) * 0.84) for c in color)
    d = ImageDraw.Draw(bg)
    for y in range(H):
        t = y / H
        d.line([(0, y), (W, y)], fill=tuple(round(a + (b - a) * t) for a, b in zip((250, 247, 255), light)) + (255,))
    d.ellipse((720, -160, 1240, 360), fill=tuple(round(c + (255 - c) * 0.74) for c in color) + (255,))
    base.paste_with_shadow(bg, base.tile(left, 210, -6), 590, 130)
    base.paste_with_shadow(bg, base.tile(right, 210, 6), 795, 175)
    d = ImageDraw.Draw(bg)
    # 가려진 네 글자
    for i in range(4):
        x = 604 + i * 108
        d.rounded_rectangle((x, 430, x + 94, 532), radius=22, fill=(255, 255, 255, 255), outline=color, width=5)
        d.text((x + 47, 481), "?", font=font(60, 900), fill=color, anchor="mm")
    L = 160
    d.rounded_rectangle((L, 112, L + 220, 164), radius=26, fill=color)
    d.text((L + 110, 138), "12문항 · 2분", font=font(26, 800), fill=(255, 255, 255), anchor="mm")
    d.text((L - 4, 190), who, font=font(82, 900), fill=color)
    d.text((L - 2, 302), title, font=font(62, 900), fill=INK)
    d.text((L, 410), "내가 답하고", font=font(36, 800), fill=INK)
    d.text((L, 458), "진짜인지 물어보기", font=font(36, 800), fill=INK)
    d.text((L, 530), base.SITE_DOMAIN, font=font(26, 700), fill=(86, 92, 108))
    out = os.path.join(OUT, f"tests-{slug}-mbti-guess.jpg")
    bg.convert("RGB").save(out, "JPEG", quality=88)
    print(out)
