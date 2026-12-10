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
    "wardrobe_crack", "mirror_lag", "window_concrete_wall", "two_cops_stool",
    "box_peephole_inside",
}
ALLOWED_SFX = {
    "none", "knock", "bang", "creak", "clink", "buzz", "ding", "heartbeat",
    "riser", "sting", "zip", "plaster_groan", "shutter", "siren_tinny",
    "static_beep", "bolt_latch",
    "bus_brakes", "bus_bell", "glass_slam", "bulb_pop", "pneumatic_door",
    "heavy_footsteps", "whisper_burst", "rain_thunder",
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
ALLOWED_FILTERS = {"clean", "door_muffle", "telephone", "pipe_echo", "bluetooth_tinny"}
ALLOWED_SEAMS = {"hard_cut", "flash_cut", "match_zoom", "black_snap", "loop_seamless"}


def validate_bundle(path: pathlib.Path, split: bool = False):
    data = json.loads(path.read_text(encoding="utf-8"))
    clips = data["episodeBundle"] if "episodeBundle" in data else [data]
    ep_num = data.get("episodeNumber", clips[0].get("episodeNumber", 1))
    errors = []
    seen_ids = set()
    voice_sheet = []
    total_dur = 0.0
    max_words = 0
    is_v3 = str(data.get("schemaVersion", "")).startswith("3")
    prev_shot_sig = None

    title = data.get("title", "")
    if title and len(title) > 70:
        errors.append(f"Episode title too long ({len(title)} > 70): {title}")

    for ci, clip in enumerate(clips, 1):
        c_idx = clip.get("clipIndex", ci)
        durs = [float(b.get("dur", 0)) for b in clip.get("beats", [])]
        c_dur = round(sum(durs), 3)
        total_dur += c_dur
        if c_dur != 10.0:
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

            sc = b.get("scene")
            if sc not in ALLOWED_SCENES:
                errors.append(f"{bid}: invalid scene {sc!r}")
            sf = b.get("sfx", "none")
            if sf not in ALLOWED_SFX:
                errors.append(f"{bid}: invalid sfx {sf!r}")
            for asx in b.get("actionSfx", []):
                if asx.get("sfx") not in ALLOWED_SFX:
                    errors.append(f"{bid}: invalid actionSfx {asx.get('sfx')!r}")

            # Schema v3.0 Kinetic Action & Anti-Repetition Audit
            if is_v3 or b.get("environment") or b.get("actions"):
                env = b.get("environment") or {}
                if env.get("type") not in ALLOWED_ENVS:
                    errors.append(f"{bid}: invalid v3 environment.type {env.get('type')!r}")
                cm = b.get("cameraMove", "handheld_walk")
                if cm not in ALLOWED_CAM_MOVES:
                    errors.append(f"{bid}: invalid v3 cameraMove {cm!r}")
                acts = b.get("actions", [])
                for act in acts:
                    if act.get("type") not in ALLOWED_ACTIONS:
                        errors.append(f"{bid}: invalid v3 action {act.get('type')!r}")
                cut = b.get("cutaway")
                if cut is not None and cut.get("type") not in ALLOWED_CUTAWAYS:
                    errors.append(f"{bid}: invalid v3 cutaway.type {cut.get('type')!r}")
                lg = b.get("lighting") or {}
                if lg and lg.get("preset") not in ALLOWED_LIGHTING:
                    errors.append(f"{bid}: invalid v3 lighting.preset {lg.get('preset')!r}")
                if len(acts) == 0 and cut is None:
                    errors.append(f"{bid}: v3 static beat violation — needs >=1 action or cutaway")
                sig = (env.get("type"), cm)
                if prev_shot_sig == sig and cut is None:
                    errors.append(f"{bid}: v3 repetitive angle violation — consecutive {sig} without cutaway")
                prev_shot_sig = sig
            tag = b.get("speakerTag", "")
            if len(tag) > 14:
                errors.append(f"{bid}: speakerTag > 14 chars ({len(tag)}): {tag!r}")
            txt = b.get("text", "").strip()
            wc = len(txt.split())
            max_words = max(max_words, wc)
            if wc == 0 or wc > 14:
                errors.append(f"{bid}: text word count {wc} out of range (1..14): {txt!r}")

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
