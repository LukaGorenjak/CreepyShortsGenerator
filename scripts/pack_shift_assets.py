#!/usr/bin/env python3
"""
Packs dark photoreal A24 assets for YOUR 3 A.M. SHIFT (v7.0 Dual-Reel Roulette + Cinema Hybrid)
into optimized JPEGs under assets/shift_roulette/ and emits src/art_images_shift.js
defining window.HorrorShiftImages (base64 JPEG data URLs, zero CORS!).

Supports optional drop-in expansion: if assets/shift_roulette/job_subway_cleaner.jpg or
assets/shift_roulette/evt_power_out.jpg exist, they are packed automatically!
"""
import base64
import json
import pathlib
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
ART_DIR = pathlib.Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "0b32968a-d2b6-46d5-9380-5138223f5653"
)
OUT_ASSETS = ROOT / "assets" / "shift_roulette"
OUT_JS = ROOT / "src" / "art_images_shift.js"

# (assetKey, sourcePath, targetSize, jpegQuality)
ASSETS = [
    # 5 dual-use hero assets (Ep 1 Watchtower + Roulette)
    ("job_fire_watchtower", ART_DIR / "shift_card_watchtower_1798221028949.jpg", (768, 1152), 84),
    ("job_cell_tower", ART_DIR / "shift_card_cell_tower_1798221069279.jpg", (768, 1152), 84),
    ("evt_radio_voice", ART_DIR / "shift_evt_radio_1798221077589.jpg", (768, 1152), 84),
    ("evt_door_unlocks", ART_DIR / "shift_evt_door_1798221067922.jpg", (768, 1152), 84),
    ("evt_someone_inside", ART_DIR / "shift_evt_inside_1798221075875.jpg", (768, 1152), 84),
    # 6 remaining roulette deck cards (completing full 7x4 = 28 combo deck!)
    ("job_gas_station", ART_DIR / "shift_card_gas_station_1798221031746.jpg", (480, 720), 80),
    ("job_lighthouse", ART_DIR / "shift_card_lighthouse_1798221031062.jpg", (480, 720), 80),
    ("job_night_morgue", ART_DIR / "shift_card_morgue_1798221032484.jpg", (480, 720), 80),
    ("job_hotel_desk", ART_DIR / "shift_card_hotel_desk_1798221033271.jpg", (480, 720), 80),
    ("job_subway_cleaner", ART_DIR / "shift_card_subway_1798283589015.jpg", (480, 720), 80),
    ("evt_power_out", ART_DIR / "shift_evt_power_out_1798283587383.jpg", (480, 720), 80),
    # 13 bespoke native 9:16 (648x1152) continuity-locked plates for Ep 2: 24H GAS STATION x SOMEONE ALREADY INSIDE
    ("gas_ext_rain", ART_DIR / "gas_ext_rain_1798283674934.jpg", (648, 1152), 82),
    ("gas_counter_wide", ART_DIR / "gas_counter_wide_1798283590237.jpg", (648, 1152), 82),
    ("gas_door_sensor", ART_DIR / "gas_door_sensor_1798283647589.jpg", (648, 1152), 82),
    ("gas_aisle_empty", ART_DIR / "gas_aisle_empty_1798283675975.jpg", (648, 1152), 82),
    ("gas_cooler_wall", ART_DIR / "gas_cooler_wall_1798283678236.jpg", (648, 1152), 82),
    ("gas_motion_chime", ART_DIR / "gas_motion_chime_1798303230425.jpg", (648, 1152), 82),
    ("gas_cctv_monitor", ART_DIR / "gas_cctv_desk_full_1798303223756.jpg", (648, 1152), 82),
    ("gas_staff_door_closed", ART_DIR / "gas_staff_door_closed_1798283682205.jpg", (648, 1152), 82),
    ("gas_handle_turning", ART_DIR / "gas_handle_bg_v3.jpg", (648, 1152), 84),
    ("gas_handle_lever", ART_DIR / "gas_handle_lever_v3.png", (192, 60), 0),
    ("gas_cam4_figure", ART_DIR / "gas_cam4_figure_1798283719658.jpg", (648, 1152), 82),
    ("gas_cooler_hand", ART_DIR / "gas_cooler_hand_1798283718136.jpg", (648, 1152), 82),
    ("gas_staff_door_ajar", ART_DIR / "gas_door_ajar_v3_1798304509047.jpg", (648, 1152), 82),
    ("gas_staff_door_open", ART_DIR / "gas_door_open_v3_1798304507187.jpg", (648, 1152), 82),
    # 12 bespoke native 9:16 (648x1152) continuity-locked plates for Ep 3: NIGHT MORGUE x DOOR UNLOCKS FROM OUTSIDE
    ("morgue_vault", ART_DIR / "morgue_vault_1798403720311.jpg", (648, 1152), 79),
    ("morgue_door_closed", ART_DIR / "morgue_door_closed_1798403726106.jpg", (648, 1152), 79),
    ("morgue_badge_reader", ART_DIR / "morgue_badge_reader_1798403725615.jpg", (648, 1152), 79),
    ("morgue_hall_window", ART_DIR / "morgue_hall_window_1798403727992.jpg", (648, 1152), 79),
    ("morgue_desk_log", ART_DIR / "morgue_desk_log_1798403729410.jpg", (648, 1152), 79),
    ("morgue_drawer_tag", ART_DIR / "morgue_drawer_tag_1798403729454.jpg", (648, 1152), 79),
    ("morgue_hall_steps", ART_DIR / "morgue_hall_steps_1798403766055.jpg", (648, 1152), 79),
    ("morgue_glass_face", ART_DIR / "morgue_glass_face_1798403775793.jpg", (648, 1152), 79),
    ("morgue_vault_escape", ART_DIR / "morgue_vault_escape_1798403782022.jpg", (648, 1152), 79),
    ("morgue_handle_bg", ART_DIR / "morgue_handle_bg.jpg", (648, 1152), 82),
    ("morgue_handle_lever", ART_DIR / "morgue_handle_lever_crop.png", (492, 93), 0),
    ("morgue_door_ajar", ART_DIR / "morgue_door_ajar_1798403775036.jpg", (648, 1152), 79),
    ("morgue_door_open", ART_DIR / "morgue_door_open_1798403807905.jpg", (648, 1152), 79),
    # 13 bespoke native 9:16 (648x1152) continuity-locked plates for Ep 4: HOTEL FRONT DESK x POWER OUT
    ("hotel_lobby_lit", ART_DIR / "hotel_lobby_lit_1798451264794.jpg", (648, 1152), 77),
    ("hotel_lobby_blackout", ART_DIR / "hotel_lobby_blackout_1798451393778.jpg", (648, 1152), 77),
    ("hotel_exit_doors_dark", ART_DIR / "hotel_exit_doors_dark_1798452681349.jpg", (648, 1152), 77),
    ("hotel_pbx_phone", ART_DIR / "hotel_pbx_phone_1798451263972.jpg", (648, 1152), 77),
    ("hotel_audit_screen", ART_DIR / "hotel_audit_screen_1798451267835.jpg", (648, 1152), 77),
    ("hotel_key_rack", ART_DIR / "hotel_key_rack_1798451275601.jpg", (648, 1152), 77),
    ("hotel_elevator_closed", ART_DIR / "hotel_elevator_closed_1798451272598.jpg", (648, 1152), 77),
    ("hotel_elevator_open", ART_DIR / "hotel_elevator_open_1798451388255.jpg", (648, 1152), 77),
    ("hotel_staff_door_closed", ART_DIR / "hotel_staff_door_closed_v2_1798452680041.jpg", (648, 1152), 77),
    ("hotel_handle_bg", ART_DIR / "hotel_handle_bg.jpg", (648, 1152), 80),
    ("hotel_handle_lever", ART_DIR / "hotel_handle_lever_crop.png", (480, 102), 0),
    ("hotel_staff_door_ajar", ART_DIR / "hotel_staff_door_ajar_v2.jpg", (648, 1152), 77),
    ("hotel_staff_door_open", ART_DIR / "hotel_staff_door_open_v2.jpg", (648, 1152), 77),
]

OPTIONAL_DROPINS = []


def fit_cover(im: Image.Image, target_size):
    tw, th = target_size
    tar = tw / th
    w, h = im.size
    sar = w / h
    if abs(sar - tar) > 1e-4:
        if sar > tar:
            nw = int(round(h * tar))
            left = (w - nw) // 2
            im = im.crop((left, 0, left + nw, h))
        else:
            nh = int(round(w / tar))
            top = (h - nh) // 2
            im = im.crop((0, top, w, top + nh))
    return im.resize((tw, th), resample=Image.Resampling.LANCZOS)


def main():
    OUT_ASSETS.mkdir(parents=True, exist_ok=True)
    data_map = {}
    total_jpg = 0

    for key, src, size, quality in ASSETS + OPTIONAL_DROPINS:
        is_png = str(src).lower().endswith(".png")
        dst = OUT_ASSETS / (f"{key}.png" if is_png else f"{key}.jpg")
        if src.exists():
            if is_png:
                im = Image.open(src).convert("RGBA")
                if im.size != size:
                    im = im.resize(size, resample=Image.Resampling.LANCZOS)
                im.save(dst, format="PNG", optimize=True)
            else:
                im = Image.open(src).convert("RGB")
                fitted = fit_cover(im, size)
                fitted.save(dst, format="JPEG", quality=quality, optimize=True)
        elif dst.exists():
            pass
        else:
            if (key, src, size, quality) in OPTIONAL_DROPINS:
                continue
            raise FileNotFoundError(f"Missing required asset source: {src}")

        raw = dst.read_bytes()
        total_jpg += len(raw)
        b64 = base64.b64encode(raw).decode("ascii")
        mime = "image/png" if is_png else "image/jpeg"
        data_map[key] = f"data:{mime};base64,{b64}"
        print(f"  packed {key:22s} {size[0]}x{size[1]}  {len(raw):7,} bytes")

    js_lines = [
        "// Auto-generated by scripts/pack_shift_assets.py — DO NOT EDIT MANUALLY",
        "// Dark A24 photoreal cards & hero plates for YOUR 3 A.M. SHIFT (v7.0)",
        "(function (global) {",
        "  'use strict';",
        f"  global.HorrorShiftImages = {json.dumps(data_map)};",
        "})(window);",
        "",
    ]
    js_text = "\n".join(js_lines)
    OUT_JS.write_text(js_text, encoding="utf-8")
    print(f"TOTAL JPG: {total_jpg:,} bytes ({total_jpg/1_000_000:.2f} MB)")
    print(f"WROTE JS:  {OUT_JS} ({len(js_text.encode('utf-8')):,} bytes / {len(js_text.encode('utf-8'))/1_000_000:.2f} MB)")


if __name__ == "__main__":
    main()
