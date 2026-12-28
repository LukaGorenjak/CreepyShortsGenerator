#!/usr/bin/env python3
"""
Creates native 3:4 (1080x1440 RGB PNG) cover thumbnail for:
  YOUR 3 A.M. SHIFT — PART 4: HOTEL FRONT DESK (POWER OUT)
Composited deterministically from our authentic dark A24 Episode 4 plates
with @BehindTheLatch chamfered red-bordered badge + distressed title typography.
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
ASSETS = ROOT / "assets" / "shift_roulette"
OUT_PATH = ROOT / "branding" / "thumbnail_shift_3am_hotel_3x4_1080x1440.png"
ART_OUT = ART_DIR / OUT_PATH.name

FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_COND = "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"

W, H = 1080, 1440


def pick_src(art_glob: str, fallback_name: str) -> pathlib.Path:
    matches = sorted(ART_DIR.glob(art_glob))
    if matches:
        return matches[-1]
    return ASSETS / fallback_name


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
        rng = random.Random(40302)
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
    lobby = Image.open(pick_src("hotel_lobby_blackout_*.jpg", "hotel_lobby_blackout.jpg")).convert("RGB")
    elev = Image.open(pick_src("hotel_elevator_open_*.jpg", "hotel_elevator_open.jpg")).convert("RGB")
    open_door = Image.open(pick_src("hotel_staff_door_open_v2.jpg", "hotel_staff_door_open.jpg")).convert("RGB")

    lobby = ImageEnhance.Contrast(ImageEnhance.Brightness(lobby).enhance(1.16)).enhance(1.15)
    elev = ImageEnhance.Contrast(ImageEnhance.Brightness(elev).enhance(1.14)).enhance(1.16)
    open_door = ImageEnhance.Contrast(ImageEnhance.Brightness(open_door).enhance(1.16)).enhance(1.16)

    canvas = Image.new("RGBA", (W, H), (8, 5, 6, 255))

    # Top hero half (0..800): dark blackout mahogany hotel lobby bathed in eerie red hallway glow
    top_crop = cover_crop(lobby, W, 800, fx=0.46, fy=0.48, zoom=1.08)
    canvas.paste(top_crop.convert("RGBA"), (0, 0))

    # Bottom split (y=680..1440): left = wide-open empty glowing vintage brass elevator, right = gaunt night porter dangling Master Key behind desk!
    bot_h = H - 680
    left_img = cover_crop(elev, 580, bot_h, fx=0.50, fy=0.52, zoom=1.12).convert("RGBA")
    right_img = cover_crop(open_door, 590, bot_h, fx=0.50, fy=0.45, zoom=1.15).convert("RGBA")

    mask_right = Image.new("L", (590, bot_h), 255)
    mr_px = mask_right.load()
    for x in range(95):
        val = int(255 * (x / 95.0) ** 1.45)
        for y in range(bot_h):
            mr_px[x, y] = val
    bot_strip = Image.new("RGBA", (W, bot_h), (8, 5, 6, 255))
    bot_strip.paste(left_img, (0, 0))
    bot_strip.paste(right_img, (W - 590, 0), mask_right)

    mask_bot = Image.new("L", (W, bot_h), 255)
    mb_px = mask_bot.load()
    for y in range(110):
        val = int(255 * (y / 110.0) ** 1.5)
        for x in range(W):
            mb_px[x, y] = val
    canvas.paste(bot_strip, (0, 680), mask_bot)

    # Dark horizontal center readability band (y=470..975) matching Ep 1-3 covers
    band = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    bd = ImageDraw.Draw(band)
    for y in range(470, 975):
        dist = abs(y - 720) / 255.0
        a = int(238 * max(0.0, 1.0 - dist ** 1.7))
        bd.line([(0, y), (W, y)], fill=(8, 5, 6, a))
    vig = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    vd = ImageDraw.Draw(vig)
    vd.rectangle([0, 0, W - 1, H - 1], outline=(185, 28, 28, 125), width=9)
    canvas = Image.alpha_composite(canvas, band)
    canvas = Image.alpha_composite(canvas, vig.filter(ImageFilter.GaussianBlur(10)))

    draw = ImageDraw.Draw(canvas)

    # 1. Chamfered top badge ("YOUR 3 A.M. SHIFT")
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
    draw.polygon(poly, fill=(10, 6, 8, 248), outline=(220, 38, 38, 255))
    draw.line(poly + [poly[0]], fill=(239, 68, 68, 255), width=5)

    badge_txt = render_condensed_text("YOUR 3 A.M. SHIFT", FONT_COND, 45, (248, 250, 252, 255), squash_x=0.90)
    canvas.alpha_composite(badge_txt, ((W - badge_txt.width) // 2, by0 + (badge_h - badge_txt.height) // 2 + 1))

    # 2. Giant distressed off-white uppercase title ("HOTEL FRONT DESK")
    shadow_layer = render_condensed_text(
        "HOTEL FRONT DESK", FONT_BOLD, 122, (185, 28, 28, 255), stroke_w=8, stroke_rgba=(120, 12, 16, 255), squash_x=0.72
    )
    title_layer = render_condensed_text(
        "HOTEL FRONT DESK", FONT_BOLD, 122, (246, 243, 232, 255), stroke_w=7, stroke_rgba=(5, 7, 12, 255), squash_x=0.72, distress=True
    )
    tx = (W - title_layer.width) // 2
    ty = 646
    canvas.alpha_composite(shadow_layer, (tx + 9, ty + 10))
    canvas.alpha_composite(title_layer, (tx, ty))

    # 3. Crisp uppercase subtitle ("POWER OUT · ROOM 302 RINGS")
    sub_shadow = render_condensed_text(
        "POWER OUT · ROOM 302 RINGS", FONT_COND, 44, (153, 27, 27, 255), stroke_w=4, stroke_rgba=(0, 0, 0, 230), squash_x=0.84
    )
    sub_layer = render_condensed_text(
        "POWER OUT · ROOM 302 RINGS", FONT_COND, 44, (248, 245, 236, 255), stroke_w=4, stroke_rgba=(5, 7, 12, 255), squash_x=0.84
    )
    sx = (W - sub_layer.width) // 2
    sy = 804
    canvas.alpha_composite(sub_shadow, (sx + 4, sy + 4))
    canvas.alpha_composite(sub_layer, (sx, sy))

    out_rgb = canvas.convert("RGB")
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    out_rgb.save(OUT_PATH, format="PNG", optimize=True)
    if ART_DIR.exists():
        shutil.copy2(OUT_PATH, ART_OUT)
    sz = OUT_PATH.stat().st_size
    print(f"SAVED: {OUT_PATH} | {out_rgb.size[0]}x{out_rgb.size[1]} {out_rgb.mode} | {sz:,} bytes ({sz/1_000_000:.2f} MB)")


if __name__ == "__main__":
    main()
