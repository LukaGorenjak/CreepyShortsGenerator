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
    # v6.0 modern standalone / dilemma foley
    "alert_siren", "countdown_tick", "stamp_slam", "cold_open_boom",
    # v7.0 dual-reel shift roulette & radio foley
    "roulette_spin_lock", "roulette_spin_lock_dark", "radio_squelch",
    "glass_thump", "crt_alert_buzz", "metal_hinge_creak", "cam4_dread_drop",
    "fluorescent_flicker", "dread_sub_drop", "badge_beep_unlock",
    # v8.2 Episode 4 hotel blackout foley
    "power_breaker_drop", "phone_ring_desk", "elevator_bell_ding",
    # v8.3 THE CURB RIDE (12:48 A.M.) suburban driveway & car foley
    "car_pullup_brakes", "car_idle_rumble", "car_door_open", "car_door_shove", "keys_drop_grass",
    "phone_ringback", "light_switch_snap", "phone_confirm_soft", "speakerphone_air", "window_roll_down",
    # v8.5 THE STAIRCASE (2:36 A.M.) suburban house & stair foley
    "stair_creak_step", "grocery_bag_drop", "curtain_wind_gust", "shower_shutoff", "knob_rattle_slap", "paper_bag_hollow", "cellar_door_pound", "breaker_panel_clack", "patio_latch_pry", "glass_knuckle_tap", "window_sash_slide", "keypad_unlock_beep", "monitor_squelch_on", "monitor_button_click", "lamp_switch_click", "crib_mobile_chime", "wet_fabric_squelch",
    # v9.0 FLOOR 19 (11:58 P.M.) high-rise elevator foley
    "elevator_button_press", "elevator_intercom_buzz", "elevator_door_slide", "elevator_cable_groan",
}
ALLOWED_HUD = {"countdown", "pulse", "police"}
ALLOWED_HUD_STYLES = {"classic", "minimal"}
ALLOWED_FILTERS = {
    "clean", "door_muffle", "telephone", "pipe_echo", "bluetooth_tinny",
    "narrator_intimate", "letterbox_hush",
}
ALLOWED_AUDIO_MODES = {"normal", "silence_vacuum", "hush_drop", "hard_cut_end"}
ALLOWED_SEAMS = {"hard_cut", "flash_cut", "match_zoom", "black_snap", "loop_seamless", "dilemma_hold"}
ALLOWED_ENDING_TYPES = {"dilemma_ab", "twist_sting", "cliffhanger"}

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
    d8a = load_json(story_dir, "08a_ambience.json", required=False)
    d8b = load_json(story_dir, "08b_foley_sfx.json", required=False)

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

    # Merge legacy 08_audio.json with v8.0 dedicated Directors 08A (Ambience) & 08B (Diegetic Foley)
    audio_clips = dict(d8.get("clips", {}))
    for k, v in (d8a.get("clips") or {}).items():
        audio_clips[str(k)] = dict(v)
    audio_beats = {k: dict(v) for k, v in (d8.get("beats") or {}).items()}
    for bid, ov in (d8a.get("beatOverrides") or {}).items():
        audio_beats.setdefault(bid, {}).update(ov)

    foley_by_beat = {}
    has_d8b = bool(d8b and isinstance(d8b.get("cues"), list))
    if has_d8b:
        for cue in d8b["cues"]:
            cbid = cue.get("beatId", "")
            foley_by_beat.setdefault(cbid, []).append(dict(cue))

    episode_bundle = []
    voice_sheet = []
    errors = []
    seen_ids = set()
    beat_timings = {}
    prev_shot_sig = None
    kinetic_count = 0
    cutaway_count = 0
    total_shots = 0
    cadence_shots = 0
    cadence_dur = 0.0
    total_words = 0
    total_dur = 0.0
    elapsed_sec = 0.0
    first_beat_out = None
    last_beat_out = None
    lighting_used = set()

    schema_ver = str(d1.get("schemaVersion", "3.0"))
    is_v4 = schema_ver.startswith("4.")
    word_cap = 11 if is_v4 else 14
    ending_type = d1.get("endingType")
    if ending_type is not None and ending_type not in ALLOWED_ENDING_TYPES:
        errors.append(f"Invalid endingType {ending_type!r}")

    base_clock = d1.get("clockStart", [2, 14, 0])
    total_clips = len(d4.get("clips", []))

    for ci, s_clip in enumerate(d4.get("clips", []), 1):
        c_idx = int(s_clip.get("clipIndex", ci))
        arc = clip_arc_map.get(c_idx, {})
        l_clip = light_clips.get(str(c_idx), {})
        a_clip = audio_clips.get(str(c_idx), {})

        # Advance clip clockStart cumulatively on v4.0; preserve fixed +10s/clip on legacy v3.0
        base_offset = int(round(elapsed_sec)) if is_v4 else (c_idx - 1) * 10
        base_sec = base_clock[0] * 3600 + base_clock[1] * 60 + (base_clock[2] if len(base_clock) > 2 else 0) + base_offset
        c_clock = [(base_sec // 3600) % 24, (base_sec % 3600) // 60, base_sec % 60]

        merged_beats = []
        clip_dur = 0.0

        for sb in s_clip.get("beats", []):
            bid = sb.get("id", "")
            if not bid or bid in seen_ids:
                errors.append(f"Clip {c_idx}: missing/duplicate beat id {bid!r}")
            seen_ids.add(bid)

            dur = float(sb.get("dur", 0))
            b_global_start = round(elapsed_sec + clip_dur, 3)
            b_global_end = round(b_global_start + dur, 3)
            beat_timings[bid] = {"startSec": b_global_start, "endSec": b_global_end, "durSec": dur}
            clip_dur += dur

            # Validate text & speakerTag (wordless kinetic climax / countdown beats may omit spoken text)
            wordless = bool(sb.get("wordless", False))
            txt = sb.get("text", "").strip()
            wc = len(txt.split()) if txt else 0
            total_words += wc
            if wordless:
                if wc > word_cap:
                    errors.append(f"{bid}: text word count {wc} exceeds {word_cap} on wordless beat: {txt!r}")
            elif wc == 0 or wc > word_cap:
                errors.append(f"{bid}: text word count {wc} out of range (1..{word_cap}): {txt!r}")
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
            scene_name = cb.get("scene") or sb.get("scene") or "hallway_dark"

            # Optional v4.6+ / v6.0 viral horror beat fields
            audio_mode = ab.get("audioMode") or sb.get("audioMode")
            if audio_mode is not None and audio_mode not in ALLOWED_AUDIO_MODES:
                errors.append(f"{bid}: invalid audioMode {audio_mode!r}")
            color_wash = lb.get("colorWash") or cb.get("colorWash")
            rgb_split = lb.get("rgbSplit") if "rgbSplit" in lb else cb.get("rgbSplit")
            dof_blur = lb.get("dofBlur") if "dofBlur" in lb else cb.get("dofBlur")
            overlay = cb.get("overlay") if "overlay" in cb else (lb.get("overlay") if "overlay" in lb else sb.get("overlay"))
            cutaway2d = cb.get("cutaway2d") or sb.get("cutaway2d")
            rapid_cuts = cb.get("rapidCuts")
            shots = cb.get("shots") or sb.get("shots")
            if shots is not None and not isinstance(shots, list):
                errors.append(f"{bid}: shots must be a list")
                shots = None

            # v8.0 / v1.31 ANTI-DOUBLE-ZOOM AUDIT: ban consecutive identical (scene, sceneProps) entries inside shots[]!
            if shots and len(shots) >= 2:
                sorted_shots = sorted(shots, key=lambda x: float(x.get("at", 0) or 0))
                for si in range(1, len(sorted_shots)):
                    p_shot = sorted_shots[si - 1]
                    c_shot = sorted_shots[si]
                    p_sig = (p_shot.get("scene") or scene_name, json.dumps(p_shot.get("sceneProps") or {}, sort_keys=True))
                    c_sig = (c_shot.get("scene") or scene_name, json.dumps(c_shot.get("sceneProps") or {}, sort_keys=True))
                    if p_sig == c_sig:
                        errors.append(
                            f"{bid}: SAME-SCENE DOUBLE-ZOOM VIOLATION (v1.31) — shots[{si-1}] and shots[{si}] "
                            f"repeat identical {c_sig[0]} ({c_sig[1]}); remove dummy mid-beat cut or switch to a genuinely distinct angle/preset"
                        )

            ov_list = overlay if isinstance(overlay, list) else ([overlay] if overlay else [])
            is_dilemma_beat = any(isinstance(o, dict) and o.get("type") == "dilemma_countdown" for o in ov_list)
            beat_shot_cnt = max(1, len(shots or []), len(rapid_cuts or []))
            total_shots += beat_shot_cnt
            if not is_dilemma_beat:
                cadence_shots += beat_shot_cnt
                cadence_dur += dur

            dread_hold = bool(cb.get("dreadHold", False) or sb.get("dreadHold", False) or ab.get("dreadHold", False))

            voice_gap_sec = vb.get("voiceGapSec") if "voiceGapSec" in vb else sb.get("voiceGapSec")
            hud_counters = sb.get("hudCounters") if "hudCounters" in sb else cb.get("hudCounters")
            hud_right_badge = sb.get("hudRightBadge") if "hudRightBadge" in sb else cb.get("hudRightBadge")
            caption_mode = sb.get("captionMode") or d1.get("captionMode")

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

            # ANTI-REPETITION & KINETIC ACTION AUDIT (v1.7 + v1.13 dread holds + v8.0 photoreal shift_* plates)
            has_overlay = bool(ov_list)
            is_photoreal_plate = isinstance(scene_name, str) and scene_name.startswith(("shift_", "curbride_", "staircase_", "bathroom_", "basement_", "garage_", "bm_"))
            is_dread_hold = (
                audio_mode in ("silence_vacuum", "hush_drop")
                or dread_hold
                or has_overlay
                or cutaway2d is not None
                or bool(rapid_cuts)
                or bool(shots)
                or is_photoreal_plate
            )
            if len(actions) == 0 and cutaway is None and not is_dread_hold:
                errors.append(
                    f"{bid}: STATIC BEAT VIOLATION (v1.7) — must have >=1 kinetic action, mid-beat cutaway, "
                    "shots[], photoreal shift_* plate, or explicit dreadHold / silence_vacuum / hush_drop / overlay"
                )
            else:
                kinetic_count += 1

            shot_sig = (env.get("type") if isinstance(env, dict) else None, cam_move)
            if prev_shot_sig == shot_sig and cutaway is None and cutaway2d is None and not rapid_cuts and not shots and not is_dread_hold:
                errors.append(f"{bid}: REPETITIVE ANGLE VIOLATION (v1.7) — consecutive beats share {shot_sig} without cutaway")
            prev_shot_sig = shot_sig

            lighting = lb.get("lighting", {"preset": "bus_cabin_amber"})
            if lighting.get("preset") not in ALLOWED_LIGHTING:
                errors.append(f"{bid}: invalid lighting.preset {lighting.get('preset')!r}")
            else:
                lighting_used.add(lighting["preset"])

            # Resolve Director 08B (Diegetic Foley & SFX) vs legacy 08_audio.json
            beat_foley_cues = foley_by_beat.get(bid, [])
            if has_d8b:
                sfx = "none"
                sfx_offset = 0.0
                action_sfx = []
                for idx_c, fc in enumerate(beat_foley_cues):
                    cid = fc.get("id", "")
                    fb_sfx = fc.get("fallbackSfx", "none")
                    if not cid:
                        errors.append(f"{bid}: 08b_foley_sfx cue missing 'id'")
                    if not str(fc.get("motivation", "")).strip():
                        errors.append(f"{bid}: 08b_foley_sfx cue {cid!r} missing physical 'motivation'")
                    if not str(fc.get("soundPrompt", "")).strip():
                        errors.append(f"{bid}: 08b_foley_sfx cue {cid!r} missing 'soundPrompt'")
                    if fb_sfx not in ALLOWED_SFX:
                        errors.append(f"{bid}: 08b_foley_sfx cue {cid!r} invalid fallbackSfx {fb_sfx!r}")
                    off = float(fc.get("offsetSec", 0.0) or 0.0)
                    if idx_c == 0:
                        sfx = fb_sfx
                        sfx_offset = off
                    else:
                        action_sfx.append({"sfx": fb_sfx, "offsetSec": off, "cueId": cid})
            else:
                sfx = ab.get("sfx", "none")
                sfx_offset = float(ab.get("sfxOffsetSec", 0.0) or 0.0)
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
                "scene": scene_name,
                "schemaVersion": schema_ver,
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
                "sfxOffsetSec": sfx_offset,
                "actionSfx": action_sfx,
                "pulse": ab.get("pulse", arc.get("hudStart", 105)),
                "sceneProps": cb.get("sceneProps", {}),
            }
            if beat_foley_cues:
                beat_out["foleyCues"] = beat_foley_cues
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
            if shots is not None:
                beat_out["shots"] = shots
            if wordless:
                beat_out["wordless"] = True
            if dread_hold:
                beat_out["dreadHold"] = True
            if sb.get("hudUnitLabel"):
                beat_out["hudUnitLabel"] = sb["hudUnitLabel"]
            if voice_gap_sec is not None:
                beat_out["voiceGapSec"] = float(voice_gap_sec)
            if hud_counters is not None:
                beat_out["hudCounters"] = hud_counters
            if hud_right_badge is not None:
                beat_out["hudRightBadge"] = hud_right_badge
            if caption_mode is not None:
                beat_out["captionMode"] = caption_mode
            if sb.get("hideCornerHud") or cb.get("hideCornerHud"):
                beat_out["hideCornerHud"] = True
            if sb.get("hideCaptions") or cb.get("hideCaptions"):
                beat_out["hideCaptions"] = True

            if first_beat_out is None:
                first_beat_out = beat_out
            last_beat_out = beat_out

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
        total_dur += clip_dur
        elapsed_sec += clip_dur
        if not is_v4 and clip_dur != 10.0:
            errors.append(f"Clip {c_idx}: beats sum to {clip_dur}s (expected EXACTLY 10.0s)")

        hud_mode = arc.get("hudMode", "pulse")
        if hud_mode not in ALLOWED_HUD:
            errors.append(f"Clip {c_idx}: invalid hudMode {hud_mode!r}")

        hud_style = s_clip.get("hudStyle") or arc.get("hudStyle") or d1.get("hudStyle")
        if hud_style is not None and hud_style not in ALLOWED_HUD_STYLES:
            errors.append(f"Clip {c_idx}: invalid hudStyle {hud_style!r}")

        default_seam_out = (
            "dilemma_hold" if (c_idx == total_clips and ending_type == "dilemma_ab")
            else ("black_snap" if c_idx == total_clips and d1.get("mode") == "cliffhanger" else "hard_cut")
        )
        seam_in = s_clip.get("seamIn", "hard_cut")
        seam_out = s_clip.get("seamOut", default_seam_out)
        if seam_in not in ALLOWED_SEAMS or seam_out not in ALLOWED_SEAMS:
            errors.append(f"Clip {c_idx}: invalid seamIn/seamOut ({seam_in!r}, {seam_out!r})")

        clip_obj = {
            "schemaVersion": schema_ver,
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
        if d1.get("pacingMode"):
            clip_obj["pacingMode"] = d1["pacingMode"]
        if d1.get("captionMode"):
            clip_obj["captionMode"] = d1["captionMode"]
        if ending_type:
            clip_obj["endingType"] = ending_type
        if arc.get("hudCounters") is not None or d1.get("hudCounters") is not None:
            clip_obj["hudCounters"] = arc.get("hudCounters") if arc.get("hudCounters") is not None else d1.get("hudCounters")
        if arc.get("hudRightBadge") is not None or d1.get("hudRightBadge") is not None:
            clip_obj["hudRightBadge"] = arc.get("hudRightBadge") if arc.get("hudRightBadge") is not None else d1.get("hudRightBadge")
        episode_bundle.append(clip_obj)

    # Resolve Directors 08A (Ambience) & 08B (Diegetic Foley) into bundle.soundDesign manifest
    sound_design = None
    if d8a or has_d8b:
        resolved_beds = []
        for bed in (d8a.get("beds") or []):
            b_copy = dict(bed)
            fb = b_copy.get("fromBeat")
            tb = b_copy.get("toBeat")
            if fb == "all" or not fb:
                b_copy["startSec"] = 0.0
                b_copy["endSec"] = round(total_dur, 2)
            else:
                if fb not in beat_timings:
                    errors.append(f"08a_ambience bed {b_copy.get('id')!r}: unknown fromBeat {fb!r}")
                if tb and tb not in beat_timings:
                    errors.append(f"08a_ambience bed {b_copy.get('id')!r}: unknown toBeat {tb!r}")
                b_copy["startSec"] = beat_timings.get(fb, {}).get("startSec", 0.0)
                b_copy["endSec"] = beat_timings.get(tb or fb, {}).get("endSec", round(total_dur, 2))
            resolved_beds.append(b_copy)

        resolved_cues = []
        if has_d8b:
            for cue in d8b["cues"]:
                c_copy = dict(cue)
                cbid = c_copy.get("beatId", "")
                if cbid not in beat_timings:
                    errors.append(f"08b_foley_sfx cue {c_copy.get('id')!r}: unknown beatId {cbid!r}")
                else:
                    c_copy["startSec"] = round(beat_timings[cbid]["startSec"] + float(c_copy.get("offsetSec", 0.0) or 0.0), 2)
                resolved_cues.append(c_copy)

        sound_design = {
            "schemaVersion": "8.0",
            "ostinatoEnabled": bool(d8a.get("ostinatoEnabled", False)),
            "droneGain": float(d8a.get("droneGain", 0.28)),
            "synthFallbackMode": d8a.get("synthFallbackMode", "minimal_clean"),
            "beds": resolved_beds,
            "foleyCues": resolved_cues,
        }
        for c_obj in episode_bundle:
            c_obj["soundDesign"] = sound_design

    title = d1.get("title", "")
    if len(title) > 70:
        errors.append(f"Episode title exceeds 70 chars ({len(title)}): {title}")

    if is_v4:
        if not (42.0 <= total_dur <= 78.0):
            errors.append(f"v4.0 total duration {total_dur:.2f}s out of range (42.0..78.0s)")
        if not (100 <= total_words <= 175):
            errors.append(f"v4.0 total spoken words {total_words} out of range (100..175)")
        if first_beat_out is not None:
            fb_ovs = first_beat_out.get("overlay")
            fb_has_ov = bool(fb_ovs) if isinstance(fb_ovs, list) else (fb_ovs is not None)
            fb_punch = (
                first_beat_out.get("sfx", "none") != "none"
                or bool(first_beat_out.get("flash", False))
                or float(first_beat_out.get("shake", 0) or 0) >= 5
                or fb_has_ov
                or bool(first_beat_out.get("shots"))
            )
            if first_beat_out["dur"] > 3.5 or not fb_punch:
                errors.append(
                    f"v4.0 0-3.5s Hook Gate failed on {first_beat_out['id']}: dur={first_beat_out['dur']}, punch={fb_punch}"
                )
        avg_shot = cadence_dur / max(1, cadence_shots)
        if avg_shot > 2.75:
            errors.append(f"v4.0 Cut Cadence Gate failed: avg story shot {avg_shot:.2f}s > 2.75s ({cadence_shots} story shots)")
        if ending_type == "dilemma_ab":
            last_ov = last_beat_out.get("overlay") if last_beat_out else None
            last_ovs = last_ov if isinstance(last_ov, list) else ([last_ov] if last_ov else [])
            if not any(isinstance(o, dict) and o.get("type") == "dilemma_countdown" for o in last_ovs):
                errors.append("v4.0 endingType='dilemma_ab' requires a dilemma_countdown overlay on the final beat")

    bundle = {
        "schemaVersion": schema_ver,
        "storyId": d1.get("storyId", "story"),
        "storyLabel": d1.get("storyLabel", d1.get("storyId", "STORY").upper()),
        "storySubtitle": d1.get("storySubtitle", "Schema v4.0 Modern Standalone" if is_v4 else "Schema v3.0 Kinetic Action"),
        "hudUnitLabel": d1.get("hudUnitLabel", d1.get("storyId", "STORY").upper()),
        "episodeNumber": int(d1.get("episodeNumber", 1)),
        "episodeTitle": d1.get("episodeTitle", ""),
        "title": title,
        "description": d1.get("description", ""),
        "mode": d1.get("mode", "cliffhanger"),
        "episodeBundle": episode_bundle,
    }
    if sound_design is not None:
        bundle["soundDesign"] = sound_design
    if d1.get("preferredRenderMode"):
        bundle["preferredRenderMode"] = d1["preferredRenderMode"]
    if d1.get("preferredStalkerLook"):
        bundle["preferredStalkerLook"] = d1["preferredStalkerLook"]
    if d1.get("pacingMode"):
        bundle["pacingMode"] = d1["pacingMode"]
    if d1.get("captionMode"):
        bundle["captionMode"] = d1["captionMode"]
    if ending_type:
        bundle["endingType"] = ending_type
    if d1.get("hudCounters") is not None:
        bundle["hudCounters"] = d1["hudCounters"]
    if d1.get("hudRightBadge") is not None:
        bundle["hudRightBadge"] = d1["hudRightBadge"]

    qa_summary = {
        "passed": len(errors) == 0,
        "schemaVersion": schema_ver,
        "clips": len(episode_bundle),
        "beats": len(seen_ids),
        "totalDuration": round(total_dur, 2),
        "totalWords": total_words,
        "totalShots": total_shots,
        "avgShotSec": round(cadence_dur / max(1, cadence_shots), 2),
        "kineticBeats": kinetic_count,
        "cutaways": cutaway_count,
        "lightingPresetsUsed": sorted(lighting_used),
        "soundDesignBeds": len((sound_design or {}).get("beds", [])),
        "soundDesignFoleyCues": len((sound_design or {}).get("foleyCues", [])),
        "errors": errors,
    }
    return bundle, voice_sheet, qa_summary


def main():
    ap = argparse.ArgumentParser(description="Merge 10-Director JSON layers into a validated Schema v3.0/v4.0 Horror Shorts bundle.")
    ap.add_argument("story_dir", type=pathlib.Path, help="Folder containing 01_series_bible.json .. 08a_ambience.json / 08b_foley_sfx.json")
    ap.add_argument("--out", type=pathlib.Path, required=True, help="Output episode bundle JSON path")
    ap.add_argument("--split", action="store_true", help="Also emit standalone clips, ElevenLabs voice sheet, and soundDesign SFX manifest")
    args = ap.parse_args()

    bundle, voice_sheet, qa = compile_directors(args.story_dir)
    if not qa["passed"]:
        print(f"[FAIL] {len(qa['errors'])} violation(s) found during Director compile:", file=sys.stderr)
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
        if bundle.get("soundDesign"):
            s_path = args.out.parent / f"{sid}_ep{epn}_sfx_cues.json"
            s_path.write_text(json.dumps({
                "episode": f"{bundle['storyLabel']} — Episode {epn} ({bundle['episodeTitle']})",
                "totalUnvoicedSec": qa["totalDuration"],
                "soundDesign": bundle["soundDesign"],
            }, indent=2), encoding="utf-8")

    print(
        f"[OK] Compiled {bundle['storyLabel']} Ep {bundle['episodeNumber']} -> {args.out.name} | "
        f"{qa['clips']} clips | {qa['beats']} beats | kinetic={qa['kineticBeats']}/{qa['beats']} | "
        f"beds={qa['soundDesignBeds']} foley={qa['soundDesignFoleyCues']} | lighting={len(qa['lightingPresetsUsed'])} presets"
    )


if __name__ == "__main__":
    main()
