#!/usr/bin/env python3
"""
Creates native 3:4 (1080x1440 RGB PNG) cover thumbnail for:
  YOUR 3 A.M. SHIFT — WATCHTOWER (RADIO USES YOUR VOICE)
Composited deterministically from our authentic dark A24 photoreal assets
with @BehindTheLatch chamfered red-bordered badge + distressed title typography
matching FITTING ROOM 6, LOCKER BAY 14, and THE FRONT DOOR covers.
"""
import pathlib
import random
import shutil
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
ART_DIR = pathlib.Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "0b32968a-d2b6-46d5-9380-5138223f5653"
)
OUT_PATH = ROOT / "branding" / "thumbnail_shift_3am_watchtower_3x4_1080x1440.png"
ART_OUT = ART_DIR / OUT_PATH.name

FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_COND = "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"

W, H = 1080, 1440


def cover_crop(im: Image.Image, tw: int, th: int, fx: float = 0.5, fy: float = 0.5, zoom: float = 1.0) -> Image.Image:
    w, h = im.size
    sc = max(tw / w, th / h) * zoom
    dw, dh = int(round(w * sc)), int(round(h * sc))
    resized = im.resize((dw, dh), resample=Image.Resampling.LANCZOS)
    left = int(round(fx * dw - tw / 2))
    top = int(round(fy * dh - th / 2))
    left = max(0, min(dw - tw, left))
    top = max(0, min(dh - th, top))
    return resized.crop((left, top, left + tw, top + th))


def render_condensed_text(text: str, font_path: str, size: int, fill_rgba, stroke_w=0, stroke_rgba=(0, 0, 0, 255), squash_x=0.80, distress=False):
    # Render at 2x supersampled resolution for razor-sharp anti-aliasing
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
        rng = random.Random(30714)
        # Carve tiny subtle weathered print scratches ONLY inside bright fill pixels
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
                    px[nx, ny] = (max(0, r - 48), max(0, g - 52), max(0, b - 56), a)

    new_w = max(1, int(round((tw / 2) * squash_x)))
    new_h = max(1, int(round(th / 2)))
    return layer.resize((new_w, new_h), resample=Image.Resampling.LANCZOS)


def main():
    wt_src = ART_DIR / "shift_card_watchtower_1798221028949.jpg"
    rd_src = ART_DIR / "shift_evt_radio_1798221077589.jpg"
    in_src = ART_DIR / "shift_evt_inside_1798221075875.jpg"

    wt = Image.open(wt_src).convert("RGB")
    rd = Image.open(rd_src).convert("RGB")
    ins = Image.open(in_src).convert("RGB")

    # Enhance contrast slightly to pop on mobile grids
    wt = ImageEnhance.Contrast(ImageEnhance.Brightness(wt).enhance(1.12)).enhance(1.14)
    rd = ImageEnhance.Contrast(ImageEnhance.Brightness(rd).enhance(1.14)).enhance(1.16)
    ins = ImageEnhance.Contrast(ImageEnhance.Brightness(ins).enhance(1.78)).enhance(1.24)

    canvas = Image.new("RGBA", (W, H), (4, 6, 12, 255))

    # Top hero half (0..780): towering 3 A.M. fire watchtower & red beacon
    top_crop = cover_crop(wt, W, 800, fx=0.51, fy=0.25, zoom=1.18)
    canvas.paste(top_crop.convert("RGBA"), (0, 0))

    # Bottom split (y=680..1440): left = glowing VHF radio macro, right = ajar steel door + sunken eyes
    bot_h = H - 680
    left_img = cover_crop(rd, 610, bot_h, fx=0.66, fy=0.45, zoom=1.02).convert("RGBA")
    right_img = cover_crop(ins, 560, bot_h, fx=0.48, fy=0.44, zoom=1.16).convert("RGBA")

    # Soft horizontal feather between left radio and right ajar door eyes
    mask_right = Image.new("L", (560, bot_h), 255)
    mr_px = mask_right.load()
    for x in range(86):
        val = int(255 * (x / 86.0) ** 1.45)
        for y in range(bot_h):
            mr_px[x, y] = val
    bot_strip = Image.new("RGBA", (W, bot_h), (4, 6, 12, 255))
    bot_strip.paste(left_img, (0, 0))
    bot_strip.paste(right_img, (W - 560, 0), mask_right)

    # Feathered vertical transition merging top tower smoothly into dark readability band
    mask_bot = Image.new("L", (W, bot_h), 255)
    mb_px = mask_bot.load()
    for y in range(110):
        val = int(255 * (y / 110.0) ** 1.5)
        for x in range(W):
            mb_px[x, y] = val
    canvas.paste(bot_strip, (0, 680), mask_bot)

    # Soft dark horizontal center readability band (y=500..940) matching Fitting Room 6 covers
    band = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    bd = ImageDraw.Draw(band)
    for y in range(470, 975):
        dist = abs(y - 720) / 255.0
        a = int(236 * max(0.0, 1.0 - dist ** 1.7))
        bd.line([(0, y), (W, y)], fill=(4, 6, 12, a))
    # Subtle outer crimson vignette
    vig = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    vd = ImageDraw.Draw(vig)
    vd.rectangle([0, 0, W - 1, H - 1], outline=(185, 28, 28, 125), width=9)
    canvas = Image.alpha_composite(canvas, band)
    canvas = Image.alpha_composite(canvas, vig.filter(ImageFilter.GaussianBlur(10)))

    draw = ImageDraw.Draw(canvas)

    # 1. Top dark chamfered rectangular badge with crisp red outline ("YOUR 3 A.M. SHIFT")
    badge_w, badge_h = 560, 78
    bx0, by0 = (W - badge_w) // 2, 544
    bx1, by1 = bx0 + badge_w, by0 + badge_h
    cham = 14
    poly = [
        (bx0 + cham, by0), (bx1 - cham, by0),
        (bx1, by0 + cham), (bx1, by1 - cham),
        (bx1 - cham, by1), (bx0 + cham, by1),
        (bx0, by1 - cham), (bx0, by0 + cham),
    ]
    draw.polygon(poly, fill=(8, 10, 16, 248), outline=(220, 38, 38, 255))
    draw.line(poly + [poly[0]], fill=(239, 68, 68, 255), width=5)

    badge_txt = render_condensed_text("YOUR 3 A.M. SHIFT", FONT_COND, 45, (248, 250, 252, 255), squash_x=0.90)
    canvas.alpha_composite(badge_txt, ((W - badge_txt.width) // 2, by0 + (badge_h - badge_txt.height) // 2 + 1))

    # 3. Giant distressed off-white uppercase title with crimson 3D offset drop shadow ("WATCHTOWER")
    shadow_layer = render_condensed_text(
        "WATCHTOWER", FONT_BOLD, 138, (185, 28, 28, 255), stroke_w=8, stroke_rgba=(120, 12, 16, 255), squash_x=0.78
    )
    title_layer = render_condensed_text(
        "WATCHTOWER", FONT_BOLD, 138, (246, 243, 232, 255), stroke_w=7, stroke_rgba=(5, 7, 12, 255), squash_x=0.78, distress=True
    )
    tx = (W - title_layer.width) // 2
    ty = 640
    canvas.alpha_composite(shadow_layer, (tx + 9, ty + 10))
    canvas.alpha_composite(title_layer, (tx, ty))

    # 4. Crisp off-white uppercase subtitle ("RADIO USES YOUR VOICE")
    sub_shadow = render_condensed_text(
        "RADIO USES YOUR VOICE", FONT_COND, 48, (153, 27, 27, 255), stroke_w=4, stroke_rgba=(0, 0, 0, 230), squash_x=0.88
    )
    sub_layer = render_condensed_text(
        "RADIO USES YOUR VOICE", FONT_COND, 48, (248, 245, 236, 255), stroke_w=4, stroke_rgba=(5, 7, 12, 255), squash_x=0.88
    )
    sx = (W - sub_layer.width) // 2
    sy = 804
    canvas.alpha_composite(sub_shadow, (sx + 4, sy + 4))
    canvas.alpha_composite(sub_layer, (sx, sy))

    out_rgb = canvas.convert("RGB")
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    out_rgb.save(OUT_PATH, format="PNG", optimize=True)
    shutil.copy2(OUT_PATH, ART_OUT)
    sz = OUT_PATH.stat().st_size
    print(f"SAVED: {OUT_PATH} | {out_rgb.size[0]}x{out_rgb.size[1]} {out_rgb.mode} | {sz:,} bytes ({sz/1_000_000:.2f} MB)")


if __name__ == "__main__":
    main()
