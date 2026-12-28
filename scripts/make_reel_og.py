# -*- coding: utf-8 -*-
"""릴스 모음·단톡방 테스트의 공유 그림(1200x630). 릴스 캐릭터 얼굴을 씁니다. 먼저 make_reels.py 를 돌립니다."""
import os

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONT = os.path.join(ROOT, "scripts", "fonts", "NotoSansKR-Bold.ttf")
IMGS = os.path.join(ROOT, "public", "images", "reels")
OUT = os.path.join(ROOT, "public", "images", "og", "pages")


def font(size):
    f = ImageFont.truetype(FONT, size)
    f.set_variation_by_axes([850])
    return f


def center(d, y, text, size, fill):
    f = font(size)
    d.text(((1200 - d.textlength(text, font=f)) / 2, y), text, font=f, fill=fill)


def rounded(im, r):
    mask = Image.new("L", im.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, im.width - 1, im.height - 1), r, fill=255)
    return mask


def faces(name, small, big):
    im = Image.new("RGB", (1200, 630), (223, 241, 232))
    d = ImageDraw.Draw(im)
    center(d, 62, small, 42, (60, 80, 100))
    center(d, 122, big, 104, (23, 42, 70))
    w = 204
    for i in range(5):
        face = Image.open(f"{IMGS}/group-chat-{i + 1}.jpg")
        side = face.height
        face = face.crop(((face.width - side) // 2, 0, (face.width + side) // 2, side)).resize((w, w), Image.LANCZOS)
        x, y = 50 + i * (w + 20), 318
        im.paste(face, (x, y), rounded(face, 34))
        f = font(34)
        d.text((x + (w - d.textlength(f"{i + 1}번", font=f)) / 2, y + w + 10), f"{i + 1}번", font=f, fill=(23, 42, 70))
    im.save(os.path.join(OUT, name), quality=88)


def posters(name, small, big, slugs):
    im = Image.new("RGB", (1200, 630), (253, 234, 243))
    d = ImageDraw.Draw(im)
    center(d, 40, small, 40, (110, 70, 110))
    center(d, 92, big, 88, (23, 42, 70))
    for i, slug in enumerate(slugs):
        p = Image.open(f"{IMGS}/{slug}.jpg").resize((236, 420), Image.LANCZOS)
        im.paste(p, (92 + i * 260, 236), rounded(p, 26))
    im.save(os.path.join(OUT, name), quality=88)


if __name__ == "__main__":
    faces("tests-group-chat-number.jpg", "단톡방에 꼭 있는 다섯 명", "나는 몇 번?")
    posters("reels.jpg", "보고 나서 바로 테스트", "3D 상황극 릴스", ["group-chat", "plan-cancelled", "family-chat", "late-friend"])
