#!/usr/bin/env python3
"""
Creates native 3:4 (1080x1440 RGB PNG) cover thumbnail for:
  THE CURB RIDE (12:48 A.M.)
Matches THE FRONT DOOR (1:42 A.M.) @BehindTheLatch graphic-novel cover lockup:
  - Chamfered crimson-bordered badge: THE CURB RIDE · 12:48 A.M.
  - Giant bold distressed title: GET IN?
  - Crisp uppercase subtitle: TWO DEVONS · WIPERS OFF
Zero hero elements obscured (keeps upstairs silhouette, driver smile, dead wipers, headlights, and glowing phone 100% visible).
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
OUT_PATH = ROOT / "branding" / "thumbnail_curb_ride_1248_3x4_1080x1440.png"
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
        rng = random.Random(1248)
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
    matches = sorted(ART_DIR.glob("curb_ride_1248_thumb_3x4_*.jpg"))
    if not matches:
        raise FileNotFoundError("Missing generated curb_ride_1248_thumb_3x4_*.jpg artwork")
    src = Image.open(matches[-1]).convert("RGB")
    src = ImageEnhance.Contrast(ImageEnhance.Brightness(src).enhance(1.06)).enhance(1.10)

    # Fit base artwork seamlessly onto 1080x1440 with +150px midnight storm sky headroom so the house window stays 100% clear below the top title lockup!
    base = Image.new("RGBA", (W, H), (6, 11, 18, 255))
    # Subtle matching rainy storm sky backdrop across top 360px
    sky_draw = ImageDraw.Draw(base)
    for y in range(420):
        u = y / 420.0
        r = int(5 + u * 6)
        g = int(10 + u * 11)
        b = int(17 + u * 14)
        sky_draw.line([(0, y), (W, y)], fill=(r, g, b, 255))

    # Scale artwork cleanly to width 1080 and place starting at y=155 (cropping bottom 155px of empty asphalt below the phone cuff)
    art_w = W
    art_h = int(round(src.height * (W / src.width)))
    art_scaled = src.resize((art_w, art_h), resample=Image.Resampling.LANCZOS).convert("RGBA")

    # Feather top 150px of artwork smoothly into the dark storm sky
    art_mask = Image.new("L", (art_w, art_h), 255)
    am_px = art_mask.load()
    for y in range(150):
        val = int(255 * (y / 150.0) ** 1.35)
        for x in range(art_w):
            am_px[x, y] = val
    base.paste(art_scaled, (0, 155), art_mask)

    # Add subtle crisp diagonal rain streaks across top sky so sky blends seamlessly with artwork rain
    rain_layer = Image.new("RGBA", (W, 460), (0, 0, 0, 0))
    rd = ImageDraw.Draw(rain_layer)
    rng = random.Random(124801)
    for _ in range(135):
        rx = rng.randint(-40, W + 40)
        ry = rng.randint(0, 400)
        rlen = rng.randint(36, 95)
        ra = rng.randint(24, 62)
        rd.line([(rx, ry), (rx - int(rlen * 0.24), ry + rlen)], fill=(186, 230, 253, ra), width=2)
    base.alpha_composite(rain_layer, (0, 0))

    # Dark readability gradient behind top title lockup (y=0..410)
    top_band = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    tbd = ImageDraw.Draw(top_band)
    for y in range(420):
        u = y / 420.0
        a = int(218 * max(0.0, 1.0 - u ** 1.65))
        tbd.line([(0, y), (W, y)], fill=(5, 9, 16, a))
    base = Image.alpha_composite(base, top_band)

    # Subtle crimson border vignette glow matching @BehindTheLatch series covers
    vig = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    vd = ImageDraw.Draw(vig)
    vd.rectangle([0, 0, W - 1, H - 1], outline=(185, 28, 28, 120), width=9)
    base = Image.alpha_composite(base, vig.filter(ImageFilter.GaussianBlur(10)))

    draw = ImageDraw.Draw(base)

    # 1. Chamfered top badge ("THE CURB RIDE · 12:48 A.M.")
    badge_w, badge_h = 640, 68
    bx0, by0 = (W - badge_w) // 2, 54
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

    badge_txt = render_condensed_text("THE CURB RIDE · 12:48 A.M.", FONT_COND, 40, (248, 250, 252, 255), squash_x=0.88)
    base.alpha_composite(badge_txt, ((W - badge_txt.width) // 2, by0 + (badge_h - badge_txt.height) // 2 + 1))

    # 2. Giant distressed off-white uppercase hook title ("GET IN?") matching Front Door's "OPEN IT?"
    shadow_layer = render_condensed_text(
        "GET IN?", FONT_BOLD, 168, (185, 28, 28, 255), stroke_w=9, stroke_rgba=(120, 12, 16, 255), squash_x=0.84
    )
    title_layer = render_condensed_text(
        "GET IN?", FONT_BOLD, 168, (246, 243, 232, 255), stroke_w=8, stroke_rgba=(5, 7, 12, 255), squash_x=0.84, distress=True
    )
    tx = (W - title_layer.width) // 2
    ty = 128
    base.alpha_composite(shadow_layer, (tx + 10, ty + 11))
    base.alpha_composite(title_layer, (tx, ty))

    # 3. Crisp uppercase subtitle ("TWO DEVONS · WIPERS OFF")
    sub_shadow = render_condensed_text(
        "TWO DEVONS · WIPERS OFF", FONT_COND, 48, (153, 27, 27, 255), stroke_w=4, stroke_rgba=(0, 0, 0, 235), squash_x=0.86
    )
    sub_layer = render_condensed_text(
        "TWO DEVONS · WIPERS OFF", FONT_COND, 48, (248, 245, 236, 255), stroke_w=4, stroke_rgba=(5, 7, 12, 255), squash_x=0.86
    )
    sx = (W - sub_layer.width) // 2
    sy = 304
    base.alpha_composite(sub_shadow, (sx + 4, sy + 4))
    base.alpha_composite(sub_layer, (sx, sy))

    out_rgb = base.convert("RGB")
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    out_rgb.save(OUT_PATH, format="PNG", optimize=True)
    if ART_DIR.exists():
        shutil.copy2(OUT_PATH, ART_OUT)
    sz = OUT_PATH.stat().st_size
    print(f"SAVED: {OUT_PATH} | {out_rgb.size[0]}x{out_rgb.size[1]} {out_rgb.mode} | {sz:,} bytes ({sz/1_000_000:.2f} MB)")


if __name__ == "__main__":
    main()
