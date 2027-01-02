#!/usr/bin/env python3
"""
Validator & splitter for Schema v2.0 9:16 Horror Shorts episode bundles.
Audits:
  - Clip count & exact 10.0s duration sum per clip
  - <= 14 words per beat, speakerTag <= 14 chars, title <= 70 chars
  - Allowed scene, sfx, hudMode, voiceFilter, seamIn/seamOut enums
  - Deterministic beat ID uniqueness
Optional --split emits standalone ep{N}_clip{1..K}.json + ep{N}_elevenlabs_lines.json.
"""
import argparse
import json
import pathlib
import sys

ALLOWED_SCENES = {
    "killer_peephole", "killer_grin", "killer_hatch", "killer_behind",
    "door_chain", "peephole_pov", "hallway_dark", "letterbox_hand",
    "door_breach", "phone_ui", "phone_alarm", "bedroom_loft",
    "bed_pov", "bedroom_corner", "stairwell_climb", "stairwell_shadow",
    "lift_broken", "lift_arriving", "flat_lock_snap", "street_night",
    "tape_measure_slot", "ceiling_drop", "door_count_wall", "sink_drain_pov",
    "wardrobe_crack", "mirror_lag",    "window_concrete_wall", "two_cops_stool", "box_peephole_inside",
    # Bespoke 2D series scenes (LOCKER BAY 14, BAY 3 CAR WASH, FITTING ROOM 6, FRONT DOOR 1:42)
    "storage_corridor_lights", "storage_keypad_phone", "storage_inside_unit",
    "storage_airtag_box", "storage_roller_gap", "storage_padlock_breach",
    "carwash_windscreen_foam", "carwash_side_window_reveal", "carwash_dashboard_bt",
    "carwash_interior_crouch", "carwash_bay_blueprint", "carwash_rearview_mirror",
    "fitting_booth_interior", "fitting_threeway_mirror", "fitting_door_gap",
    "fitting_corridor_blueprint", "fitting_phone_alarm", "fitting_latch_hook_macro",
    "fitting_sales_floor", "fitting_cash_desk", "fitting_exit_shutter",
    "fitting_coat_rail", "fitting_rfid_tag_macro", "fitting_closing_log",
    "fitting_empty_finale",
    "frontdoor_apartment_door", "frontdoor_phone_call", "frontdoor_peephole_maya",
    "frontdoor_rain_window", "frontdoor_hallway_ots", "frontdoor_closet_split",
    "frontdoor_dilemma_backdrop",
    # v7.0 YOUR 3 A.M. SHIFT dual-reel roulette + photoreal cinema scenes
    "shift_roulette_spin", "shift_watchtower_ext", "shift_cab_desk",
    "shift_radio_macro", "shift_north_window", "shift_cab_door",
    "shift_watchtower_stairs", "shift_door_breach", "shift_door_eyes",
    "shift_dilemma_backdrop",
    "shift_gas_ext", "shift_gas_counter", "shift_gas_door_sensor",
    "shift_gas_aisle", "shift_gas_cooler_wall", "shift_gas_motion_chime", "shift_gas_cctv_monitor",
    "shift_gas_staff_door", "shift_gas_cam4_figure", "shift_gas_cooler_hand",
    "shift_gas_door_ajar", "shift_gas_door_open", "shift_gas_dilemma_backdrop",
    # v8.1 Episode 3: NIGHT MORGUE x DOOR UNLOCKS FROM OUTSIDE
    "shift_morgue_vault", "shift_morgue_door_closed", "shift_morgue_badge_reader",
    "shift_morgue_hall_window", "shift_morgue_desk_log", "shift_morgue_drawer_tag",
    "shift_morgue_hall_steps", "shift_morgue_inner_reader", "shift_morgue_glass_face",
    "shift_morgue_vault_escape", "shift_morgue_handle_turn", "shift_morgue_door_ajar",
    "shift_morgue_door_open", "shift_morgue_dilemma_backdrop",
    # v8.2 Episode 4: HOTEL FRONT DESK x POWER OUT
    "shift_hotel_lobby_lit", "shift_hotel_blackout", "shift_hotel_pbx_call",
    "shift_hotel_lobby_calm", "shift_hotel_audit_screen", "shift_hotel_key_rack",
    "shift_hotel_elevator_dial", "shift_hotel_elevator_open", "shift_hotel_pbx_office",
    "shift_hotel_staff_door_closed", "shift_hotel_handle_turn", "shift_hotel_staff_door_ajar",
    "shift_hotel_staff_door_open", "shift_hotel_dilemma_backdrop",
    # v8.3 THE CURB RIDE (12:48 A.M.) 2D Graphic-Novel Scenes
    "curbride_driveway_car", "curbride_phone_text", "curbride_driver_seat",
    "curbride_windshield_macro", "curbride_grass_keys", "curbride_house_window",
    "curbride_dilemma_backdrop",
    # v8.5 THE STAIRCASE (2:36 A.M.) Pure 2D Vector Scenes
    "staircase_landing_view", "staircase_bedroom_door", "staircase_kitchen_mom",
    "staircase_front_chain", "staircase_muddy_boots", "staircase_open_window",
    "staircase_dilemma_backdrop",
    "bathroom_door_frost", "bathroom_foyer_sis", "bathroom_hall_ots",
    "bathroom_under_door", "bathroom_empty_bag", "bathroom_deadbolt_macro",
    "bathroom_dilemma_backdrop",
    "basement_cellar_door", "basement_keyhole_face", "basement_patio_glass",
    "basement_kitchen_ots", "basement_breaker_macro", "basement_driveway_macro",
    "basement_patio_latch_macro", "basement_dilemma_backdrop",
    "garage_mudroom_door", "garage_window_face", "garage_snow_window",
    "garage_mudroom_ots", "garage_console_macro", "garage_snow_prints_macro",
    "garage_sash_pry_macro", "garage_dilemma_backdrop",
    "bm_nightstand_wake", "bm_monitor_handheld", "bm_nursery_window_ir",
    "bm_bed_wife_cu", "bm_lamp_switch_macro", "bm_lamp_kill_macro",
    "bm_hallway_ots", "bm_dilemma_backdrop",
    # v9.0 FLOOR 19 (11:58 P.M.) Pure 2D Vector Elevator Scenes
    "el_header_climb", "el_cab_wide", "el_intercom_grille", "el_panel_macro",
    "el_passenger_ots", "el_phone_clue", "el_door_reflection",
    "el_doors_parting_standoff", "el_dilemma_backdrop",
    # Spatial infographics
    "building_grid_counter", "wall_split_blueprint", "vertical_floor_distance",
    "under_door_shadows",
}
ALLOWED_SFX = {
    "none", "knock", "bang", "creak", "clink", "buzz", "ding", "heartbeat",
    "riser", "sting", "zip", "plaster_groan", "shutter", "siren_tinny",
    "static_beep", "bolt_latch",
    "bus_brakes", "bus_bell", "glass_slam", "bulb_pop", "pneumatic_door",
    "heavy_footsteps", "whisper_burst", "rain_thunder",
    "phone_vibrate", "dtmf_dial", "handle_turn", "door_bash_chain", "ui_tick_cascade",
    "airtag_chime", "shutter_rattle", "bolt_cutter_snap",
    "car_door_lock", "foam_jet_hiss", "brush_thump", "wiper_squeak",
    "rail_wheel_squeak", "hanger_clink", "store_chime", "latch_unlock",
    "eas_alarm", "fob_click",
    "alert_siren", "countdown_tick", "stamp_slam", "cold_open_boom",
    "roulette_spin_lock", "roulette_spin_lock_dark", "radio_squelch",
    "glass_thump", "crt_alert_buzz", "metal_hinge_creak", "cam4_dread_drop",
    "fluorescent_flicker", "dread_sub_drop", "badge_beep_unlock",
    "power_breaker_drop", "phone_ring_desk", "elevator_bell_ding",
    "car_pullup_brakes", "car_idle_rumble", "car_door_open", "car_door_shove", "keys_drop_grass",
    "phone_ringback", "light_switch_snap", "phone_confirm_soft", "speakerphone_air", "window_roll_down",
    "stair_creak_step", "grocery_bag_drop", "curtain_wind_gust", "shower_shutoff", "knob_rattle_slap", "paper_bag_hollow", "cellar_door_pound", "breaker_panel_clack", "patio_latch_pry", "glass_knuckle_tap", "window_sash_slide", "keypad_unlock_beep", "monitor_squelch_on", "monitor_button_click", "lamp_switch_click", "crib_mobile_chime", "wet_fabric_squelch", "elevator_button_press", "elevator_intercom_buzz", "elevator_door_slide", "elevator_cable_groan",
}
ALLOWED_ENVS = {
    "vehicle_cabin", "alley_street", "corridor", "store_aisle",
    "stairwell", "elevator", "enclosed_box", "small_room", "threshold_peephole",
}
ALLOWED_CAM_MOVES = {
    "sprint_bob", "handheld_walk", "whip_pan_behind", "window_pan_reflection",
    "dolly_zoom_vertigo", "snap_zoom_scare", "look_up_reveal", "crouch_peek",
    "driver_mirror_peek", "slow_creep_push",
}
ALLOWED_ACTIONS = {
    "entity_lunge", "entity_seat_advance", "entity_head_snap", "entity_stand_up",
    "entity_peek_and_duck", "entity_walk_across", "entity_crawl_approach",
    "hand_slam_glass", "light_cascade_off", "light_shatter_blackout",
    "power_surge", "vehicle_jolt", "door_slam_open", "door_rattle_violent",
    "walls_crush_in", "object_slide_in", "object_fall",
    "subliminal_face_flash", "vhs_tracking_rip",
}
ALLOWED_CUTAWAYS = {
    "stop_button_macro", "led_sign_macro", "mirror_eyes_macro",
    "window_reflection_macro", "watch_clock_macro", "ticket_macro",
    "phone_alert_macro", "door_handle_macro",
}
ALLOWED_LIGHTING = {
    "bus_cabin_amber", "sodium_hall", "fluorescent_flicker",
    "emergency_red", "moonlit_fog", "ir_nightvision", "pitch_flashlight",
}
ALLOWED_HUD = {"countdown", "pulse", "police"}
ALLOWED_FILTERS = {
    "clean", "door_muffle", "telephone", "pipe_echo", "bluetooth_tinny",
    "narrator_intimate", "letterbox_hush",
}
ALLOWED_SEAMS = {"hard_cut", "flash_cut", "match_zoom", "black_snap", "loop_seamless", "dilemma_hold"}
ALLOWED_ENDING_TYPES = {"dilemma_ab", "twist_sting", "cliffhanger"}


def _overlay_list(ov):
    if ov is None:
        return []
    return ov if isinstance(ov, list) else [ov]


def validate_bundle(path: pathlib.Path, split: bool = False):
    data = json.loads(path.read_text(encoding="utf-8"))
    clips = data["episodeBundle"] if "episodeBundle" in data else [data]
    ep_num = data.get("episodeNumber", clips[0].get("episodeNumber", 1))
    errors = []
    seen_ids = set()
    voice_sheet = []
    total_dur = 0.0
    total_words = 0
    total_shots = 0
    cadence_shots = 0
    cadence_dur = 0.0
    max_words = 0
    schema_ver = str(data.get("schemaVersion", ""))
    is_v4 = schema_ver.startswith("4")
    is_v3 = schema_ver.startswith("3")
    word_cap = 11 if is_v4 else 14
    prev_shot_sig = None
    first_beat = None
    last_beat = None

    title = data.get("title", "")
    if title and len(title) > 70:
        errors.append(f"Episode title too long ({len(title)} > 70): {title}")

    ending_type = data.get("endingType")
    if ending_type is not None and ending_type not in ALLOWED_ENDING_TYPES:
        errors.append(f"Invalid endingType {ending_type!r}")

    for ci, clip in enumerate(clips, 1):
        c_idx = clip.get("clipIndex", ci)
        durs = [float(b.get("dur", 0)) for b in clip.get("beats", [])]
        c_dur = round(sum(durs), 3)
        total_dur += c_dur
        if not is_v4 and c_dur != 10.0:
            errors.append(f"Ep{ep_num} Clip {c_idx}: beats sum to {c_dur}s (expected 10.0s)")

        if clip.get("hudMode") not in ALLOWED_HUD:
            errors.append(f"Ep{ep_num} Clip {c_idx}: invalid hudMode {clip.get('hudMode')!r}")
        for seam_k in ("seamIn", "seamOut"):
            if seam_k in clip and clip[seam_k] not in ALLOWED_SEAMS:
                errors.append(f"Ep{ep_num} Clip {c_idx}: invalid {seam_k} {clip[seam_k]!r}")

        char_map = {}
        for ch in clip.get("characters", []):
            char_map[ch["id"]] = ch
            vf = ch.get("voiceFilter", "clean")
            if vf not in ALLOWED_FILTERS:
                errors.append(f"Ep{ep_num} Clip {c_idx}: invalid voiceFilter {vf!r} on {ch['id']}")

        for b in clip.get("beats", []):
            bid = b.get("id", "")
            if not bid or bid in seen_ids:
                errors.append(f"Ep{ep_num} Clip {c_idx}: missing/duplicate beat id {bid!r}")
            seen_ids.add(bid)

            if first_beat is None:
                first_beat = b
            last_beat = b

            sc = b.get("scene")
            if sc not in ALLOWED_SCENES:
                errors.append(f"{bid}: invalid scene {sc!r}")
            sf = b.get("sfx", "none")
            if sf not in ALLOWED_SFX:
                errors.append(f"{bid}: invalid sfx {sf!r}")
            for asx in b.get("actionSfx", []):
                if asx.get("sfx") not in ALLOWED_SFX:
                    errors.append(f"{bid}: invalid actionSfx {asx.get('sfx')!r}")

            shots = b.get("shots") or []
            rapid_cuts = b.get("rapidCuts") or []
            if len(shots) >= 2:
                sorted_shots = sorted(shots, key=lambda x: float(x.get("at", 0) or 0))
                for si in range(1, len(sorted_shots)):
                    p_sig = (sorted_shots[si - 1].get("scene") or sc, json.dumps(sorted_shots[si - 1].get("sceneProps") or {}, sort_keys=True))
                    c_sig = (sorted_shots[si].get("scene") or sc, json.dumps(sorted_shots[si].get("sceneProps") or {}, sort_keys=True))
                    if p_sig == c_sig:
                        errors.append(f"{bid}: same-scene double-zoom violation — shots[{si-1}] and shots[{si}] repeat {c_sig[0]} ({c_sig[1]})")
            overlays = _overlay_list(b.get("overlay"))
            is_dilemma = any(isinstance(o, dict) and o.get("type") == "dilemma_countdown" for o in overlays)
            beat_shots = max(1, len(shots), len(rapid_cuts))
            total_shots += beat_shots
            if not is_dilemma:
                cadence_shots += beat_shots
                cadence_dur += float(b.get("dur", 0))

            is_dread_hold = (
                b.get("audioMode") in ("silence_vacuum", "hush_drop")
                or bool(b.get("dreadHold", False))
                or len(overlays) > 0
                or b.get("cutaway2d") is not None
                or len(rapid_cuts) > 0
                or len(shots) > 0
                or (isinstance(sc, str) and sc.startswith(("shift_", "curbride_", "staircase_", "bathroom_", "basement_", "garage_", "bm_")))
            )

            # Schema v3.0 / v4.0 Kinetic Action & Anti-Repetition Audit
            if is_v3 or is_v4 or b.get("environment") or b.get("actions"):
                env = b.get("environment") or {}
                if env.get("type") not in ALLOWED_ENVS:
                    errors.append(f"{bid}: invalid environment.type {env.get('type')!r}")
                cm = b.get("cameraMove", "handheld_walk")
                if cm not in ALLOWED_CAM_MOVES:
                    errors.append(f"{bid}: invalid cameraMove {cm!r}")
                acts = b.get("actions", [])
                for act in acts:
                    if act.get("type") not in ALLOWED_ACTIONS:
                        errors.append(f"{bid}: invalid action {act.get('type')!r}")
                cut = b.get("cutaway")
                if cut is not None and cut.get("type") not in ALLOWED_CUTAWAYS:
                    errors.append(f"{bid}: invalid cutaway.type {cut.get('type')!r}")
                lg = b.get("lighting") or {}
                if lg and lg.get("preset") not in ALLOWED_LIGHTING:
                    errors.append(f"{bid}: invalid lighting.preset {lg.get('preset')!r}")
                if len(acts) == 0 and cut is None and not is_dread_hold:
                    errors.append(f"{bid}: static beat violation — needs >=1 action, cutaway, shots, photoreal shift_* plate, or dreadHold/overlay")
                sig = (env.get("type"), cm)
                if prev_shot_sig == sig and cut is None and b.get("cutaway2d") is None and not is_dread_hold:
                    errors.append(f"{bid}: repetitive angle violation — consecutive {sig} without cutaway")
                prev_shot_sig = sig

            tag = b.get("speakerTag", "")
            if len(tag) > 14:
                errors.append(f"{bid}: speakerTag > 14 chars ({len(tag)}): {tag!r}")
            wordless = bool(b.get("wordless", False))
            txt = b.get("text", "").strip()
            wc = len(txt.split()) if txt else 0
            total_words += wc
            max_words = max(max_words, wc)
            if wordless:
                if wc > word_cap:
                    errors.append(f"{bid}: text word count {wc} exceeds {word_cap} on wordless beat: {txt!r}")
            elif wc == 0 or wc > word_cap:
                errors.append(f"{bid}: text word count {wc} out of range (1..{word_cap}): {txt!r}")

            sp_id = b.get("speakerCharacterId", "narrator")
            if sp_id not in char_map:
                errors.append(f"{bid}: unknown speakerCharacterId {sp_id!r}")
            ch = char_map.get(sp_id, {})
            voice_sheet.append({
                "episodeNumber": ep_num,
                "beatId": bid,
                "filename": f"{bid}.mp3",
                "clipIndex": c_idx,
                "targetDurSec": float(b.get("dur", 3.0)),
                "speaker": ch.get("name", "NARRATOR"),
                "voiceSlot": ch.get("voiceSlot", "narrator"),
                "voiceFilter": ch.get("voiceFilter", "clean"),
                "elevenLabsPersona": ch.get("elevenLabsPersona", ""),
                "elevenLabsSettings": ch.get("elevenLabsSettings", {}),
                "text": txt,
            })

        if split and "episodeBundle" in data:
            out_clip = path.parent / f"ep{ep_num}_clip{c_idx}.json"
            out_clip.write_text(json.dumps(clip, indent=2), encoding="utf-8")

    if is_v4:
        if not (42.0 <= total_dur <= 78.0):
            errors.append(f"v4.0 total duration {total_dur:.2f}s out of range (42.0..78.0s)")
        if not (100 <= total_words <= 175):
            errors.append(f"v4.0 total spoken words {total_words} out of range (100..175)")
        if first_beat is not None:
            fb_dur = float(first_beat.get("dur", 99))
            fb_ovs = _overlay_list(first_beat.get("overlay"))
            fb_punch = (
                first_beat.get("sfx", "none") != "none"
                or bool(first_beat.get("flash", False))
                or float(first_beat.get("shake", 0) or 0) >= 5
                or len(fb_ovs) > 0
                or bool(first_beat.get("shots"))
            )
            if fb_dur > 3.5 or not fb_punch:
                errors.append(f"v4.0 0-3.5s Hook Gate failed on {first_beat.get('id')}: dur={fb_dur}, punch={fb_punch}")
        avg_shot = cadence_dur / max(1, cadence_shots)
        if avg_shot > 2.75:
            errors.append(f"v4.0 Cut Cadence Gate failed: avg story shot {avg_shot:.2f}s > 2.75s ({cadence_shots} story shots)")
        if ending_type == "dilemma_ab":
            last_ovs = _overlay_list(last_beat.get("overlay") if last_beat else None)
            if not any(isinstance(o, dict) and o.get("type") == "dilemma_countdown" for o in last_ovs):
                errors.append("v4.0 endingType='dilemma_ab' requires a dilemma_countdown overlay on the final beat")

    if split and "episodeBundle" in data:
        out_voice = path.parent / f"ep{ep_num}_elevenlabs_lines.json"
        out_voice.write_text(json.dumps(voice_sheet, indent=2), encoding="utf-8")

    return {
        "file": path.name,
        "episodeNumber": ep_num,
        "clips": len(clips),
        "beats": len(voice_sheet),
        "totalDuration": round(total_dur, 2),
        "maxWords": max_words,
        "totalWords": total_words,
        "shots": total_shots,
        "errors": errors,
        "voiceSheet": voice_sheet,
    }


def main():
    ap = argparse.ArgumentParser(description="Validate Schema v2.0 horror Shorts JSON bundles.")
    ap.add_argument("files", nargs="+", type=pathlib.Path)
    ap.add_argument("--split", action="store_true", help="Emit standalone clip JSONs and ElevenLabs voice sheets.")
    ap.add_argument("--master-voice", type=pathlib.Path, default=None, help="Optional combined series voice sheet output path.")
    args = ap.parse_args()

    all_voices = []
    total_errors = 0
    for f in args.files:
        res = validate_bundle(f, split=args.split)
        all_voices.extend(res["voiceSheet"])
        status = "OK" if not res["errors"] else f"FAIL ({len(res['errors'])})"
        print(f"[{status}] {res['file']}: Ep {res['episodeNumber']} | {res['clips']} clips | {res['beats']} beats | {res['totalDuration']}s | maxWords={res['maxWords']}")
        for e in res["errors"]:
            print(f"   ! {e}")
            total_errors += 1

    if args.master_voice and all_voices:
        args.master_voice.write_text(json.dumps(all_voices, indent=2), encoding="utf-8")
        print(f"Wrote master ElevenLabs voice sheet ({len(all_voices)} lines) -> {args.master_voice}")

    sys.exit(1 if total_errors else 0)


if __name__ == "__main__":
    main()
