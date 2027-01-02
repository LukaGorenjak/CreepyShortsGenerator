#!/usr/bin/env python3
"""
Creates native 3:4 (1080x1440 RGB PNG) cover thumbnail for:
  THE BABY MONITOR (2:41 A.M.)
Uses the studio's own pure 2D graphic-novel vector frame (bm_b16 standoff — zero AI image quota!)
and composites the signature @BehindTheLatch cover lockup:
  - Chamfered crimson-bordered badge: THE BABY MONITOR · 2:41 A.M.
  - Giant bold distressed title: RUN OR LOCK?
  - Crisp uppercase subtitle: TWO WIVES · ONE CRIB
"""
import pathlib
import random
import shutil
import sys
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
ART_DIR = pathlib.Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "0b32968a-d2b6-46d5-9380-5138223f5653"
)
OUT_PATH = ROOT / "branding" / "thumbnail_babymonitor_241_3x4_1080x1440.png"
ART_OUT = ART_DIR / OUT_PATH.name

FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_COND = "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"

W, H = 1080, 1440


def render_condensed_text(text: str, font_path: str, size: int, fill_rgba, stroke_w=0, stroke_rgba=(0, 0, 0, 255), squash_x=0.80, distress=False):
    font = ImageFont.truetype(font_path, size * 2)
    dummy = Image.new("RGBA", (10, 10), (0, 0, 0, 0))
    dd = ImageDraw.Draw(dummy)
    bbox = dd.textbbox((0, 0), text, font=font, stroke_width=stroke_w * 2)
    pad = stroke_w * 2 + 24
    tw = (bbox[2] - bbox[0]) + pad * 2
    th = (bbox[3] - bbox[1]) + pad * 2
    layer = Image.new("RGBA", (tw, th), (0, 0, 0, 0))
    ld = ImageDraw.Draw(layer)
    ld.text((pad - bbox[0], pad - bbox[1]), text, font=font, fill=fill_rgba, stroke_width=stroke_w * 2, stroke_fill=stroke_rgba)

    if distress:
        rng = random.Random(2410)
        px = layer.load()
        for _ in range(int(tw * th * 0.0045)):
            x = rng.randint(2, tw - 4)
            y = rng.randint(2, th - 4)
            r, g, b, a = px[x, y]
            if r > 200 and g > 190 and a > 220:
                slen = rng.randint(2, 10)
                ang_dy = rng.choice([-1, 0, 1])
                for s in range(slen):
                    nx = min(tw - 1, max(0, x + s))
                    ny = min(th - 1, max(0, y + (s // 3) * ang_dy))
                    px[nx, ny] = (max(0, r - 46), max(0, g - 50), max(0, b - 54), a)

    new_w = max(1, int(round((tw / 2) * squash_x)))
    new_h = max(1, int(round(th / 2)))
    return layer.resize((new_w, new_h), resample=Image.Resampling.LANCZOS)


def main():
    if len(sys.argv) < 2:
        raise SystemExit("Usage: python3 scripts/make_babymonitor_cover.py <path_to_1080x1920_standoff.png>")
    src_path = pathlib.Path(sys.argv[1])
    src = Image.open(src_path).convert("RGB")
    if src.size == (1080, 1920):
        # Detect caption start safely (keep full tight mid-torso OTS without caption bleed!)
        px = src.load()
        first_white_y = None
        for y in range(1000, 1220):
            bright = sum(1 for x in range(180, 900) if px[x, y][0] > 210 and px[x, y][1] > 210 and px[x, y][2] > 210)
            if bright > 8:
                first_white_y = y
                break
        crop_end = min(1090, (first_white_y - 18) if first_white_y else 1090)
        crop_h = crop_end - 428
        art_crop = src.crop((0, 428, 1080, crop_end))
        # Dark shadowed bedroom foreground matching the mid-torso OTS navy hoodie bottom!
        art_scaled = Image.new("RGB", (W, 1120), (8, 11, 18))
        fd = ImageDraw.Draw(art_scaled)
        for y in range(max(0, crop_h - 48), 1120):
            u = max(0.0, (y - crop_h) / max(1, 1120 - crop_h))
            fd.line([(0, y), (W, y)], fill=(int(11 * (1 - u * 0.6)), int(14 * (1 - u * 0.6)), int(22 * (1 - u * 0.55))))
        # Subtle green IR left glow & crimson right bounce melting into dark foreground
        for x in range(0, W, 6):
            if x < 468:
                a = max(0.0, 1.0 - x / 468.0) * 0.22
                fd.line([(x, crop_h - 20), (x, 1120)], fill=(int(8 + 20 * a), int(12 + 72 * a), int(18 + 46 * a)), width=6)
            else:
                a = max(0.0, (x - 468) / 612.0) * 0.22
                fd.line([(x, crop_h - 20), (x, 1120)], fill=(int(8 + 70 * a), int(11 + 12 * a), int(18 + 22 * a)), width=6)
        cmask = Image.new("L", art_crop.size, 255)
        cpx = cmask.load()
        for y in range(crop_h - 60, crop_h):
            a = int(255 * max(0.0, (crop_h - 1 - y) / 60.0))
            for x in range(art_crop.width):
                cpx[x, y] = a
        art_scaled.paste(art_crop, (0, 0), cmask)
    else:
        art_scaled = src.resize((W, H), resample=Image.Resampling.LANCZOS)

    art_scaled = ImageEnhance.Contrast(ImageEnhance.Brightness(art_scaled).enhance(1.12)).enhance(1.18)
    art_rgba = art_scaled.convert("RGBA")

    base = Image.new("RGBA", (W, H), (6, 10, 18, 255))
    sky_draw = ImageDraw.Draw(base)
    for y in range(480):
        u = y / 480.0
        sky_draw.line([(0, y), (W, y)], fill=(int(5 + u * 8), int(9 + u * 14), int(16 + u * 20), 255))

    mask = Image.new("L", (art_rgba.width, art_rgba.height), 255)
    mpx = mask.load()
    for y in range(150):
        val = int(255 * (y / 150.0) ** 1.35)
        for x in range(art_rgba.width):
            mpx[x, y] = val
    base.paste(art_rgba, (0, 320), mask)

    bot = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    bd = ImageDraw.Draw(bot)
    for y in range(1260, H):
        u = (y - 1260) / (H - 1260)
        bd.line([(0, y), (W, y)], fill=(4, 7, 13, int(225 * u)))
    base = Image.alpha_composite(base, bot)

    top_band = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    tbd = ImageDraw.Draw(top_band)
    for y in range(450):
        u = y / 450.0
        tbd.line([(0, y), (W, y)], fill=(4, 8, 15, int(228 * max(0.0, 1.0 - u ** 1.65))))
    base = Image.alpha_composite(base, top_band)

    vig = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    vd = ImageDraw.Draw(vig)
    vd.rectangle([0, 0, W - 1, H - 1], outline=(185, 28, 28, 128), width=10)
    base = Image.alpha_composite(base, vig.filter(ImageFilter.GaussianBlur(10)))

    badge_text = "THE BABY MONITOR  ·  2:41 A.M."
    b_font = ImageFont.truetype(FONT_BOLD, 28)
    tmp = ImageDraw.Draw(Image.new("RGBA", (10, 10)))
    bb = tmp.textbbox((0, 0), badge_text, font=b_font)
    bw = (bb[2] - bb[0]) + 68
    bh = 58
    bx = (W - bw) // 2
    by = 48
    cut = 14
    poly = [(bx + cut, by), (bx + bw - cut, by), (bx + bw, by + cut), (bx + bw, by + bh - cut),
            (bx + bw - cut, by + bh), (bx + cut, by + bh), (bx, by + bh - cut), (bx, by + cut)]
    bdw = ImageDraw.Draw(base)
    bdw.polygon(poly, fill=(10, 14, 24, 234), outline=(220, 38, 38, 235), width=3)
    bdw.text((bx + (bw - (bb[2] - bb[0])) // 2 - bb[0], by + (bh - (bb[3] - bb[1])) // 2 - bb[1]),
             badge_text, font=b_font, fill=(248, 250, 252, 255))

    hero = render_condensed_text("RUN OR LOCK?", FONT_COND, 156, (255, 255, 255, 255),
                                 stroke_w=10, stroke_rgba=(8, 8, 14, 255), squash_x=0.78, distress=True)
    glow = Image.new("RGBA", hero.size, (0, 0, 0, 0))
    glow.paste((220, 38, 38, 118), mask=hero.split()[3])
    glow = glow.filter(ImageFilter.GaussianBlur(14))
    hx = (W - hero.width) // 2
    hy = 104
    base.alpha_composite(glow, (hx, hy + 4))
    base.alpha_composite(hero, (hx, hy))

    sub = render_condensed_text("TWO WIVES  ·  ONE CRIB", FONT_BOLD, 42, (250, 204, 21, 255),
                                stroke_w=5, stroke_rgba=(0, 0, 0, 240), squash_x=0.90, distress=False)
    base.alpha_composite(sub, ((W - sub.width) // 2, 286))

    wf = ImageFont.truetype(FONT_BOLD, 28)
    wt = "@BEHINDTHELATCH"
    wb = bdw.textbbox((0, 0), wt, font=wf)
    bdw.text(((W - (wb[2] - wb[0])) // 2 - wb[0], H - 64), wt, font=wf, fill=(226, 232, 240, 205),
             stroke_width=3, stroke_fill=(0, 0, 0, 220))

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    base.convert("RGB").save(OUT_PATH, "PNG", optimize=True)
    shutil.copy2(OUT_PATH, ART_OUT)
    print(f"Saved 3:4 cover thumbnail -> {OUT_PATH} ({OUT_PATH.stat().st_size / 1024:.1f} KB)")


if __name__ == "__main__":
    main()
