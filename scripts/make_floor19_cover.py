#!/usr/bin/env python3
"""
Creates native 3:4 (1080x1440 RGB PNG) cover thumbnail for:
  FLOOR 19 (11:58 P.M.)
Composites exact 1:1 pure 2D graphic-novel vector standoff frame (el_b16)
with @BehindTheLatch cover lockup:
  - Chamfered crimson-bordered badge: FLOOR 19 · 11:58 P.M.
  - Giant bold distressed title: STOP OR STEP OUT?
  - Crisp amber subtitle: 12 FLOORS · 1 STRANGER
"""
import pathlib
import random
import shutil
import sys
from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
ART_DIR = pathlib.Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "0b32968a-d2b6-46d5-9380-5138223f5653"
)
OUT_PATH = ROOT / "branding" / "thumbnail_floor19_3x4_1080x1440.png"
ART_OUT = ART_DIR / OUT_PATH.name

FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
W, H = 1080, 1440


def render_condensed_text(text, font_path, size, fill_rgba, stroke_w=0, stroke_rgba=(0, 0, 0, 255), squash_x=0.80, distress=False):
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
        rng = random.Random(1958)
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
        raise SystemExit("Usage: python3 scripts/make_floor19_cover.py <path_to_1080x1920_standoff.png>")
    src = Image.open(pathlib.Path(sys.argv[1])).convert("RGB")
    if src.size == (1080, 1920):
        px = src.load()
        first_white_y = None
        for y in range(1000, 1260):
            bright = sum(1 for x in range(160, 880) if px[x, y][0] > 220 and px[x, y][1] > 220 and px[x, y][2] > 220)
            if bright > 12:
                first_white_y = y
                break
        crop_end = min(1090, (first_white_y - 18) if first_white_y else 1090)
        crop_start = 406
        art_raw = src.crop((0, crop_start, 936, crop_end))
        scaled_h = int(round(art_raw.height * (W / art_raw.width)))
        art_crop = art_raw.resize((W, scaled_h), Image.Resampling.LANCZOS)
    else:
        art_crop = src.resize((W, 760), Image.Resampling.LANCZOS)

    canvas = Image.new("RGBA", (W, H), (7, 10, 16, 255))
    cd = ImageDraw.Draw(canvas)

    # Top dark header fade & subtle lower steel-blue/crimson gradient
    for y in range(H):
        u = y / max(1, H - 1)
        r = int(8 + 6 * (1 - u))
        g = int(10 + 9 * (1 - u))
        b = int(17 + 12 * (1 - u))
        cd.line([(0, y), (W, y)], fill=(r, g, b, 255))

    paste_y = 420
    crop_h = art_crop.height
    mask = Image.new("L", art_crop.size, 255)
    mpx = mask.load()
    for y in range(44):
        a = int(255 * (y / 44.0))
        for x in range(art_crop.width):
            mpx[x, y] = a
    for y in range(crop_h - 68, crop_h):
        a = int(255 * max(0.0, (crop_h - 1 - y) / 68.0))
        for x in range(art_crop.width):
            mpx[x, y] = min(mpx[x, y], a)
    canvas.paste(art_crop.convert("RGBA"), (0, paste_y), mask)

    # Chamfered crimson top badge
    bw, bh = 590, 62
    bx0, by0 = (W - bw) // 2, 74
    bx1, by1 = bx0 + bw, by0 + bh
    ch = 14
    poly = [(bx0 + ch, by0), (bx1 - ch, by0), (bx1, by0 + ch), (bx1, by1 - ch),
            (bx1 - ch, by1), (bx0 + ch, by1), (bx0, by1 - ch), (bx0, by0 + ch)]
    cd.polygon(poly, fill=(10, 12, 18, 238), outline=(239, 68, 68, 255), width=4)
    bf = ImageFont.truetype(FONT_BOLD, 30)
    btxt = "FLOOR 19  ·  11:58 P.M."
    bb = cd.textbbox((0, 0), btxt, font=bf)
    cd.text(((W - (bb[2] - bb[0])) // 2, by0 + (bh - (bb[3] - bb[1])) // 2 - 4), btxt, font=bf, fill=(248, 250, 252, 255))

    # Main distressed title
    title = render_condensed_text("STOP OR STEP OUT?", FONT_BOLD, 108, (255, 255, 255, 255), stroke_w=8, stroke_rgba=(160, 24, 30, 255), squash_x=0.80, distress=True)
    canvas.alpha_composite(title, ((W - title.width) // 2, 162))

    # Amber subtitle
    sub = render_condensed_text("12 FLOORS  ·  1 STRANGER", FONT_BOLD, 48, (250, 204, 21, 255), stroke_w=4, stroke_rgba=(0, 0, 0, 240), squash_x=0.90)
    canvas.alpha_composite(sub, ((W - sub.width) // 2, 314))

    # Subtle crimson border vignette + bottom handle
    cd.rectangle([0, 0, W - 1, H - 1], outline=(120, 18, 26, 210), width=6)
    hf = ImageFont.truetype(FONT_BOLD, 28)
    htxt = "@BEHINDTHELATCH"
    hb = cd.textbbox((0, 0), htxt, font=hf)
    cd.text(((W - (hb[2] - hb[0])) // 2, H - 76), htxt, font=hf, fill=(226, 232, 240, 238))

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    canvas.convert("RGB").save(OUT_PATH, "PNG")
    shutil.copy2(OUT_PATH, ART_OUT)
    print(f"Saved 3:4 cover thumbnail -> {OUT_PATH} ({OUT_PATH.stat().st_size / 1024:.1f} KB)")


if __name__ == "__main__":
    main()
