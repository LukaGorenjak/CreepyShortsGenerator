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
