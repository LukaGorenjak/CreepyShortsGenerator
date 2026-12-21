#!/usr/bin/env python3
"""
9-Director Compiler & Anti-Repetition Auditor -> Schema v3.0 Episode Bundle.
Merges modular Director JSON layers:
  01_series_bible.json
  02_cast_bible.json
  03_set_bible.json
  04_script.json
  05_camera_action.json
  06_lighting.json
  07_voice_sheet.json
  08_audio.json
Validates exact 10.0s clips, <=14 words/beat, Schema v3.0 enums, AND strict
anti-repetition / kinetic-action laws (v1.7), then outputs a studio-ready
episode bundle + optional standalone 10s clips and ElevenLabs voice sheet.
"""
import argparse
import json
import pathlib
import sys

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
ALLOWED_SFX = {
    "none", "knock", "bang", "creak", "clink", "buzz", "ding", "heartbeat",
    "riser", "sting", "zip", "plaster_groan", "shutter", "siren_tinny",
    "static_beep", "bolt_latch",
    "bus_brakes", "bus_bell", "glass_slam", "bulb_pop", "pneumatic_door",
    "heavy_footsteps", "whisper_burst", "rain_thunder",
    # v4.6 grounded everyday survival foley
    "phone_vibrate", "dtmf_dial", "handle_turn", "door_bash_chain", "ui_tick_cascade",
    # v4.7 self-storage survival foley (LOCKER BAY 14)
    "airtag_chime", "shutter_rattle", "bolt_cutter_snap",
    # v5.1 rollover car-wash survival foley (BAY 3 CAR WASH)
    "car_door_lock", "foam_jet_hiss", "brush_thump", "wiper_squeak",
    # v5.3 department-store fitting-room foley (FITTING ROOM 6)
    "rail_wheel_squeak", "hanger_clink", "store_chime", "latch_unlock",
    "eas_alarm", "fob_click",
}
ALLOWED_HUD = {"countdown", "pulse", "police"}
ALLOWED_HUD_STYLES = {"classic", "minimal"}
ALLOWED_FILTERS = {
    "clean", "door_muffle", "telephone", "pipe_echo", "bluetooth_tinny",
    "narrator_intimate", "letterbox_hush",
}
ALLOWED_AUDIO_MODES = {"normal", "silence_vacuum", "hush_drop", "hard_cut_end"}
ALLOWED_SEAMS = {"hard_cut", "flash_cut", "match_zoom", "black_snap", "loop_seamless"}

BUS_SEAT_ROWS_Z = [-1.4, -3.2, -5.0, -6.8, -8.6, -10.4]
BUS_SEAT_X = [-0.78, 0.78]


def audit_vehicle_spatial(bid: str, env: dict, entities: list, actions: list, errors: list):
    """Compile-time 3D physics collision audit for vehicle_cabin seats & aisle clearance."""
    if not isinstance(env, dict) or env.get("type") != "vehicle_cabin":
        return

    ent_map = {e.get("id") or e.get("charId"): e for e in entities}

    def hits_bus_seat(px: float, pz: float):
        if abs(px) > 1.32:  # intentionally outside bus glass
            return None
        for ri, rz in enumerate(BUS_SEAT_ROWS_Z):
            for sx in BUS_SEAT_X:
                # Seat box: x in [sx-0.42, sx+0.42], z in [rz-0.30, rz+0.28]; entity radius ~0.16 x 0.14
                if abs(px - sx) < 0.52 and (pz > rz - 0.42 and pz < rz + 0.40):
                    return f"Bus Seat Row {ri + 1} ({'Left' if sx < 0 else 'Right'} at x={sx}, z={rz})"
        return None

    def nearest_seat_dist(px: float, pz: float):
        best = (999.0, None)
        for ri, rz in enumerate(BUS_SEAT_ROWS_Z):
            for sx in BUS_SEAT_X:
                d = max(abs(px - sx), abs(pz - rz))
                if d < best[0]:
                    best = (d, f"Row {ri + 1} ({'Left' if sx < 0 else 'Right'} [{sx}, 0, {rz}])")
        return best

    for e in entities:
        eid = e.get("id") or e.get("charId") or "entity"
        p0 = e.get("pos", [0, 0, -4.5])
        px, pz = float(p0[0]), float(p0[2])
        if abs(px) > 1.32:
            continue
        if e.get("seated"):
            dist, lbl = nearest_seat_dist(px, pz)
            if dist > 0.25:
                errors.append(
                    f"{bid}: SPATIAL SEAT_MISALIGNED — seated '{eid}' at ({px:.2f}, {pz:.2f}) does not sit on a bus seat (nearest: {lbl})"
                )
        else:
            hit = hits_bus_seat(px, pz)
            if hit:
                errors.append(
                    f"{bid}: SPATIAL CHAIR_CLIPPING — standing '{eid}' at ({px:.2f}, {pz:.2f}) clips through {hit}"
                )

    # Audit kinetic action paths (entity_walk_across & entity_seat_advance!)
    for act in actions:
        atype = act.get("type")
        target = ent_map.get(act.get("target")) or (entities[0] if entities else None)
        if not target:
            continue
        eid = target.get("id") or "entity"
        p0 = target.get("pos", [0, 0, -4.5])
        if atype == "entity_walk_across":
            fx = float(act.get("fromX", p0[0]))
            tx = float(act.get("toX", p0[0]))
            fz = float(act.get("fromZ", p0[2]))
            tz = float(act.get("toZ", p0[2]))
            for step in range(6):
                u = step / 5.0
                cx = fx + (tx - fx) * u
                cz = fz + (tz - fz) * u
                hit = hits_bus_seat(cx, cz)
                if hit:
                    errors.append(
                        f"{bid}: SPATIAL CHAIR_CLIPPING — '{eid}' walk path ({cx:.2f}, {cz:.2f}) clips through {hit}"
                    )
                    break
        elif atype == "entity_seat_advance":
            nx = float(act.get("toX", p0[0]))
            nz = float(p0[2]) + float(act.get("deltaZ", 3.6))
            if target.get("seated"):
                dist, lbl = nearest_seat_dist(nx, nz)
                if dist > 0.25:
                    errors.append(
                        f"{bid}: SPATIAL SEAT_MISALIGNED — seated '{eid}' advance target ({nx:.2f}, {nz:.2f}) misses bus seat (nearest: {lbl})"
                    )
            else:
                hit = hits_bus_seat(nx, nz)
                if hit:
                    errors.append(
                        f"{bid}: SPATIAL CHAIR_CLIPPING — standing '{eid}' advance target ({nx:.2f}, {nz:.2f}) clips through {hit}"
                    )


def load_json(folder: pathlib.Path, name: str, required: bool = True):
    p = folder / name
    if not p.exists():
        if required:
            raise FileNotFoundError(f"Missing required director layer: {p}")
        return {}
    return json.loads(p.read_text(encoding="utf-8"))


def compile_directors(story_dir: pathlib.Path):
    d1 = load_json(story_dir, "01_series_bible.json")
    d2 = load_json(story_dir, "02_cast_bible.json")
    d3 = load_json(story_dir, "03_set_bible.json", required=False)
    d4 = load_json(story_dir, "04_script.json")
    d5 = load_json(story_dir, "05_camera_action.json")
    d6 = load_json(story_dir, "06_lighting.json", required=False)
    d7 = load_json(story_dir, "07_voice_sheet.json", required=False)
    d8 = load_json(story_dir, "08_audio.json", required=False)

    # Merge Director 07 voice overrides into Director 02 cast
    characters = []
    voice_overrides = d7.get("characterOverrides", {})
    for ch in d2.get("characters", []):
        merged_ch = dict(ch)
        ov = voice_overrides.get(ch["id"], {})
        for k, v in ov.items():
            merged_ch[k] = v
        characters.append(merged_ch)
    char_map = {c["id"]: c for c in characters}

    clip_arc_map = {int(c["clipIndex"]): c for c in d1.get("clipArc", [])}
    set_locs = d3.get("locations", {})
    cam_beats = d5.get("beats", {})
    light_clips = d6.get("clips", {})
    light_beats = d6.get("beats", {})
    voice_beats = d7.get("beatDirection", {})
    audio_clips = d8.get("clips", {})
    audio_beats = d8.get("beats", {})

    episode_bundle = []
    voice_sheet = []
    errors = []
    seen_ids = set()
    prev_shot_sig = None
    kinetic_count = 0
    cutaway_count = 0
    lighting_used = set()

    base_clock = d1.get("clockStart", [2, 14, 0])
    total_clips = len(d4.get("clips", []))

    for ci, s_clip in enumerate(d4.get("clips", []), 1):
        c_idx = int(s_clip.get("clipIndex", ci))
        arc = clip_arc_map.get(c_idx, {})
        l_clip = light_clips.get(str(c_idx), {})
        a_clip = audio_clips.get(str(c_idx), {})

        # Advance clip clockStart by 10s per clip cleanly
        base_sec = base_clock[0] * 3600 + base_clock[1] * 60 + (base_clock[2] if len(base_clock) > 2 else 0) + (c_idx - 1) * 10
        c_clock = [(base_sec // 3600) % 24, (base_sec % 3600) // 60, base_sec % 60]

        merged_beats = []
        clip_dur = 0.0

        for sb in s_clip.get("beats", []):
            bid = sb.get("id", "")
            if not bid or bid in seen_ids:
                errors.append(f"Clip {c_idx}: missing/duplicate beat id {bid!r}")
            seen_ids.add(bid)

            dur = float(sb.get("dur", 0))
            clip_dur += dur

            # Validate text & speakerTag (wordless kinetic climax beats may omit spoken text)
            wordless = bool(sb.get("wordless", False))
            txt = sb.get("text", "").strip()
            wc = len(txt.split()) if txt else 0
            if wordless:
                if wc > 14:
                    errors.append(f"{bid}: text word count {wc} exceeds 14 on wordless beat: {txt!r}")
            elif wc == 0 or wc > 14:
                errors.append(f"{bid}: text word count {wc} out of range (1..14): {txt!r}")
            tag = sb.get("speakerTag", "")
            if len(tag) > 14:
                errors.append(f"{bid}: speakerTag > 14 chars ({len(tag)}): {tag!r}")
            sp_id = sb.get("speakerCharacterId", "narrator")
            if sp_id not in char_map:
                errors.append(f"{bid}: unknown speakerCharacterId {sp_id!r}")

            cb = dict(cam_beats.get(bid, {}))
            lb = dict(light_beats.get(bid, {}))
            ab = dict(audio_beats.get(bid, {}))
            vb = dict(voice_beats.get(bid, {}))

            # Optional v4.6 viral horror beat fields
            audio_mode = ab.get("audioMode") or sb.get("audioMode")
            if audio_mode is not None and audio_mode not in ALLOWED_AUDIO_MODES:
                errors.append(f"{bid}: invalid audioMode {audio_mode!r}")
            color_wash = lb.get("colorWash") or cb.get("colorWash")
            rgb_split = lb.get("rgbSplit") if "rgbSplit" in lb else cb.get("rgbSplit")
            dof_blur = lb.get("dofBlur") if "dofBlur" in lb else cb.get("dofBlur")
            overlay = cb.get("overlay") or lb.get("overlay") or sb.get("overlay")
            cutaway2d = cb.get("cutaway2d") or sb.get("cutaway2d")
            rapid_cuts = cb.get("rapidCuts")
            dread_hold = bool(cb.get("dreadHold", False) or sb.get("dreadHold", False) or ab.get("dreadHold", False))

            # Resolve optional location reference from 03_set_bible.json
            env = cb.get("environment")
            if isinstance(env, str) and env in set_locs:
                env = dict(set_locs[env])
            elif isinstance(env, dict) and "ref" in env and env["ref"] in set_locs:
                base_env = dict(set_locs[env["ref"]])
                for k, v in env.items():
                    if k != "ref":
                        base_env[k] = v
                env = base_env
            if env is None and cutaway2d:
                env = {"type": "corridor"}
            if not isinstance(env, dict) or env.get("type") not in ALLOWED_ENVS:
                errors.append(f"{bid}: invalid or missing environment.type {env!r}")

            cam_move = cb.get("cameraMove", "handheld_walk")
            if cam_move not in ALLOWED_CAM_MOVES:
                errors.append(f"{bid}: invalid cameraMove {cam_move!r}")

            actions = cb.get("actions", [])
            if not isinstance(actions, list):
                errors.append(f"{bid}: actions must be a list")
                actions = []
            for act in actions:
                if act.get("type") not in ALLOWED_ACTIONS:
                    errors.append(f"{bid}: invalid action type {act.get('type')!r}")

            cutaway = cb.get("cutaway", None)
            if cutaway is not None:
                if cutaway.get("type") not in ALLOWED_CUTAWAYS:
                    errors.append(f"{bid}: invalid cutaway.type {cutaway.get('type')!r}")
                else:
                    cutaway_count += 1
            elif cutaway2d is not None:
                cutaway_count += 1

            # ANTI-REPETITION & KINETIC ACTION AUDIT (v1.7 reconciled with v1.13 dread holds)
            is_dread_hold = (
                audio_mode in ("silence_vacuum", "hush_drop")
                or dread_hold
                or overlay is not None
                or cutaway2d is not None
                or bool(rapid_cuts)
            )
            if len(actions) == 0 and cutaway is None and not is_dread_hold:
                errors.append(
                    f"{bid}: STATIC BEAT VIOLATION (v1.7) — must have >=1 kinetic action, mid-beat cutaway, "
                    "or explicit dreadHold / silence_vacuum / hush_drop / overlay"
                )
            else:
                kinetic_count += 1

            shot_sig = (env.get("type") if isinstance(env, dict) else None, cam_move)
            if prev_shot_sig == shot_sig and cutaway is None and cutaway2d is None and not rapid_cuts and not is_dread_hold:
                errors.append(f"{bid}: REPETITIVE ANGLE VIOLATION (v1.7) — consecutive beats share {shot_sig} without cutaway")
            prev_shot_sig = shot_sig

            lighting = lb.get("lighting", {"preset": "bus_cabin_amber"})
            if lighting.get("preset") not in ALLOWED_LIGHTING:
                errors.append(f"{bid}: invalid lighting.preset {lighting.get('preset')!r}")
            else:
                lighting_used.add(lighting["preset"])

            sfx = ab.get("sfx", "none")
            if sfx not in ALLOWED_SFX:
                errors.append(f"{bid}: invalid sfx {sfx!r}")
            action_sfx = ab.get("actionSfx", [])
            for asx in action_sfx:
                if asx.get("sfx") not in ALLOWED_SFX:
                    errors.append(f"{bid}: invalid actionSfx {asx.get('sfx')!r}")

            # Validate entities charIds & run compile-time 3D spatial collision audit (Director 10!)
            entities = cb.get("entities", [])
            for ent in entities:
                ecid = ent.get("charId") or ent.get("id")
                if ecid and ecid not in char_map:
                    errors.append(f"{bid}: entity charId {ecid!r} not in 02_cast_bible.json")
            audit_vehicle_spatial(bid, env, entities, actions, errors)

            # Merge character-level and beat-level ElevenLabs overrides so studio UI receives them directly
            ch = char_map.get(sp_id, {})
            merged_el_settings = dict(ch.get("elevenLabsSettings", {}))
            if isinstance(vb.get("elevenLabsSettings"), dict):
                merged_el_settings.update(vb["elevenLabsSettings"])
            el_prompt_text = vb.get("elevenLabsPromptText", txt)

            beat_out = {
                "id": bid,
                "dur": dur,
                "scene": cb.get("scene") or sb.get("scene") or "hallway_dark",  # 2D fallback / cutaway enum
                "schemaVersion": "3.0",
                "visualNote": sb.get("visualNote", ""),
                "cast": [e.get("charId") or e.get("id") for e in entities if (e.get("charId") or e.get("id"))],
                "speakerCharacterId": sp_id,
                "speakerTag": tag,
                "rule": sb.get("rule", ""),
                "highlightColor": sb.get("highlightColor", d1.get("look", {}).get("highlightHex", "#FACC15")),
                "text": txt,
                "elevenLabsSettings": merged_el_settings,
                "elevenLabsPromptText": el_prompt_text,
                "environment": env,
                "cameraMove": cam_move,
                "cameraPos": cb.get("cameraPos", [0, 1.38, 0.35]),
                "cameraLookAt": cb.get("cameraLookAt", [0, 1.24, -6.5]),
                "fov": cb.get("fov", 64),
                "entities": entities,
                "actions": actions,
                "lighting": lighting,
                "shake": lb.get("shake", 3),
                "flash": bool(lb.get("flash", False)),
                "zoom": lb.get("zoom", [1.0, 1.06]),
                "sfx": sfx,
                "sfxOffsetSec": ab.get("sfxOffsetSec", 0.0),
                "actionSfx": action_sfx,
                "pulse": ab.get("pulse", arc.get("hudStart", 105)),
                "sceneProps": cb.get("sceneProps", {}),
            }
            if cutaway is not None:
                beat_out["cutaway"] = cutaway
            if audio_mode is not None:
                beat_out["audioMode"] = audio_mode
            if color_wash is not None:
                beat_out["colorWash"] = color_wash
            if rgb_split is not None:
                beat_out["rgbSplit"] = rgb_split
            if dof_blur is not None:
                beat_out["dofBlur"] = dof_blur
            if overlay is not None:
                beat_out["overlay"] = overlay
            if cutaway2d is not None:
                beat_out["cutaway2d"] = cutaway2d
            if rapid_cuts is not None:
                beat_out["rapidCuts"] = rapid_cuts
            if wordless:
                beat_out["wordless"] = True
            if dread_hold:
                beat_out["dreadHold"] = True
            if sb.get("hudUnitLabel"):
                beat_out["hudUnitLabel"] = sb["hudUnitLabel"]

            merged_beats.append(beat_out)

            voice_sheet.append({
                "storyId": d1.get("storyId", "story"),
                "episodeNumber": int(d1.get("episodeNumber", 1)),
                "beatId": bid,
                "filename": f"{bid}.mp3",
                "clipIndex": c_idx,
                "targetDurSec": dur,
                "speaker": ch.get("name", "NARRATOR"),
                "voiceSlot": ch.get("voiceSlot", "narrator"),
                "voiceFilter": ch.get("voiceFilter", "clean"),
                "elevenLabsPersona": ch.get("elevenLabsPersona", ""),
                "elevenLabsSettings": merged_el_settings,
                "deliveryNote": vb.get("deliveryNote", ""),
                "elevenLabsPromptText": el_prompt_text,
                "text": txt,
            })

        clip_dur = round(clip_dur, 3)
        if clip_dur != 10.0:
            errors.append(f"Clip {c_idx}: beats sum to {clip_dur}s (expected EXACTLY 10.0s)")

        hud_mode = arc.get("hudMode", "pulse")
        if hud_mode not in ALLOWED_HUD:
            errors.append(f"Clip {c_idx}: invalid hudMode {hud_mode!r}")

        hud_style = s_clip.get("hudStyle") or arc.get("hudStyle") or d1.get("hudStyle")
        if hud_style is not None and hud_style not in ALLOWED_HUD_STYLES:
            errors.append(f"Clip {c_idx}: invalid hudStyle {hud_style!r}")

        seam_in = s_clip.get("seamIn", "hard_cut")
        seam_out = s_clip.get("seamOut", "black_snap" if c_idx == total_clips and d1.get("mode") == "cliffhanger" else "hard_cut")
        if seam_in not in ALLOWED_SEAMS or seam_out not in ALLOWED_SEAMS:
            errors.append(f"Clip {c_idx}: invalid seamIn/seamOut ({seam_in!r}, {seam_out!r})")

        clip_obj = {
            "schemaVersion": "3.0",
            "storyId": d1.get("storyId", "story"),
            "hudUnitLabel": d1.get("hudUnitLabel", d1.get("storyId", "STORY").upper()),
            "episodeNumber": int(d1.get("episodeNumber", 1)),
            "episodeTitle": d1.get("episodeTitle", ""),
            "clipIndex": c_idx,
            "totalClips": total_clips,
            "clipTitle": s_clip.get("clipTitle") or arc.get("clipTitle") or f"CLIP {c_idx}",
            "title": d1.get("title", ""),
            "description": d1.get("description", ""),
            "mode": d1.get("mode", "cliffhanger"),
            "seamIn": seam_in,
            "seamOut": seam_out,
            "ceilingOffsetPx": l_clip.get("ceilingOffsetPx", [0, 0]),
            "droneFreqHz": a_clip.get("droneFreqHz", max(32, 46 - (c_idx - 1) * 2)),
            "look": d1.get("look", {}),
            "clockStart": c_clock,
            "hudMode": hud_mode,
            "hudStart": arc.get("hudStart", 100),
            "hudCustomHeader": arc.get("hudCustomHeader", ""),
            "hudCustomLabel": arc.get("hudCustomLabel", ""),
            "characters": characters,
            "beats": merged_beats,
        }
        if hud_style is not None:
            clip_obj["hudStyle"] = hud_style
        episode_bundle.append(clip_obj)

    title = d1.get("title", "")
    if len(title) > 70:
        errors.append(f"Episode title exceeds 70 chars ({len(title)}): {title}")

    bundle = {
        "schemaVersion": "3.0",
        "storyId": d1.get("storyId", "story"),
        "storyLabel": d1.get("storyLabel", d1.get("storyId", "STORY").upper()),
        "storySubtitle": d1.get("storySubtitle", "Schema v3.0 Kinetic Action"),
        "hudUnitLabel": d1.get("hudUnitLabel", d1.get("storyId", "STORY").upper()),
        "episodeNumber": int(d1.get("episodeNumber", 1)),
        "episodeTitle": d1.get("episodeTitle", ""),
        "title": title,
        "description": d1.get("description", ""),
        "mode": d1.get("mode", "cliffhanger"),
        "episodeBundle": episode_bundle,
    }
    if d1.get("preferredRenderMode"):
        bundle["preferredRenderMode"] = d1["preferredRenderMode"]

    qa_summary = {
        "passed": len(errors) == 0,
        "clips": len(episode_bundle),
        "beats": len(seen_ids),
        "kineticBeats": kinetic_count,
        "cutaways": cutaway_count,
        "lightingPresetsUsed": sorted(lighting_used),
        "errors": errors,
    }
    return bundle, voice_sheet, qa_summary


def main():
    ap = argparse.ArgumentParser(description="Merge 9-Director JSON layers into a validated Schema v3.0 Horror Shorts bundle.")
    ap.add_argument("story_dir", type=pathlib.Path, help="Folder containing 01_series_bible.json .. 08_audio.json")
    ap.add_argument("--out", type=pathlib.Path, required=True, help="Output episode bundle JSON path")
    ap.add_argument("--split", action="store_true", help="Also emit standalone 10s clips and ElevenLabs voiceover JSON")
    args = ap.parse_args()

    bundle, voice_sheet, qa = compile_directors(args.story_dir)
    if not qa["passed"]:
        print(f"[FAIL] {len(qa['errors'])} violation(s) found during 9-Director compile:", file=sys.stderr)
        for e in qa["errors"]:
            print(f"  ! {e}", file=sys.stderr)
        sys.exit(1)

    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(bundle, indent=2), encoding="utf-8")

    # Save auto-generated 09_qa_report.json right inside the story folder
    (args.story_dir / "09_qa_report.json").write_text(json.dumps(qa, indent=2), encoding="utf-8")

    if args.split:
        sid = bundle["storyId"]
        epn = bundle["episodeNumber"]
        for clip in bundle["episodeBundle"]:
            c_path = args.out.parent / f"{sid}_ep{epn}_clip{clip['clipIndex']}.json"
            c_path.write_text(json.dumps(clip, indent=2), encoding="utf-8")
        v_path = args.out.parent / f"{sid}_ep{epn}_elevenlabs_lines.json"
        v_path.write_text(json.dumps(voice_sheet, indent=2), encoding="utf-8")

    print(
        f"[OK] Compiled {bundle['storyLabel']} Ep {bundle['episodeNumber']} -> {args.out.name} | "
        f"{qa['clips']} clips | {qa['beats']} beats | kinetic={qa['kineticBeats']}/{qa['beats']} | "
        f"cutaways={qa['cutaways']} | lighting={len(qa['lightingPresetsUsed'])} presets"
    )


if __name__ == "__main__":
    main()
