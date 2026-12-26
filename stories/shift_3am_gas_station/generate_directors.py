#!/usr/bin/env python3
"""
9-Director Generator for Behind The Latch v7.0 — Episode 2:
  YOUR 3 A.M. SHIFT — 24H GAS STATION x SOMEONE ALREADY INSIDE
Generates stories/shift_3am_gas_station/ep2/01_series_bible.json .. 08_audio.json
plus a clean modular episodes/shift3am_ep2_sfx_cues.json sheet for easy sound swapping later.
"""
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent
REPO = ROOT.parent.parent
OUT_DIR = ROOT / "ep2"

CAST_BIBLE = {
    "characters": [
        {
            "id": "narrator",
            "name": "NARRATOR",
            "role": "narrator",
            "voiceSlot": "narrator",
            "voiceFilter": "narrator_intimate",
            "elevenLabsPersona": "Dry, intense close-mic UK late-night thriller narrator; clipped urgency, zero melodrama",
            "elevenLabsSettings": {"stability": 0.44, "similarity_boost": 0.78, "style": 0.24, "speed": 1.05},
            "appearance": None
        },
        {
            "id": "intruder",
            "name": "STOCKROOM",
            "role": "antagonist",
            "voiceSlot": "stalker",
            "voiceFilter": "letterbox_hush",
            "elevenLabsPersona": "Calm, overly polite, unhurried hushed voice echoing softly from the tiled convenience-store backroom threshold",
            "elevenLabsSettings": {"stability": 0.54, "similarity_boost": 0.80, "style": 0.18, "speed": 0.90},
            "appearance": {
                "skinTone": "#9ca3af",
                "hairStyle": "short",
                "hairColor": "#111827",
                "outfitType": "trenchcoat",
                "outfitColor": "#111827",
                "expression": "grin",
                "accessory": "hood",
                "eyeBags": True,
                "bloodshot": False,
                "irisHex": "#8EB4B2",
                "stalkerLook": "uncanny"
            }
        }
    ]
}

SET_BIBLE = {
    "locations": {
        "roulette_lab": {"type": "corridor", "label": "3 A.M. Shift Containment Reel Bay"},
        "gas_front": {"type": "small_room", "label": "24H Gas Station — Locked Glass Entrance"},
        "gas_counter": {"type": "small_room", "label": "24H Gas Station — Checkout Counter & CRT"},
        "gas_aisle": {"type": "corridor", "label": "24H Gas Station — Fluorescent Snack Aisle & Coolers"},
        "gas_stockroom": {"type": "threshold_peephole", "label": "24H Gas Station — Steel Stockroom Door"},
        "gas_cooler_cam": {"type": "small_room", "label": "Walk-In Beverage Cooler — Overhead Cam 4"},
        "dilemma": {"type": "threshold_peephole", "label": "Split A/B Survival Dilemma Backdrop"}
    }
}


def B(bid, dur, text, scene, props, sfx, action_sfx=None, pulse=116, hi="#FACC15",
      speaker="narrator", speaker_tag="", cam="slow_creep_push", env="gas_counter",
      preset="sodium_hall", shake=2, flash=False, zoom=(1.0, 1.07), wash=None,
      audio_mode=None, overlay=None, shots=None, dread=False,
      hud_counters=None, hud_right=None, voice_gap=None,
      hide_hud=False, hide_caps=False, sfx_note=""):
    return {
        "id": bid, "dur": dur, "text": text, "scene": scene, "props": props,
        "sfx": sfx, "actionSfx": action_sfx or [], "pulse": pulse, "hi": hi,
        "speaker": speaker, "speakerTag": speaker_tag, "cam": cam, "env": env,
        "preset": preset, "shake": shake, "flash": flash, "zoom": list(zoom),
        "wash": wash, "audioMode": audio_mode, "overlay": overlay, "shots": shots,
        "dread": dread, "hudCounters": hud_counters, "hudRightBadge": hud_right,
        "voiceGapSec": voice_gap, "hideCornerHud": hide_hud, "hideCaptions": hide_caps,
        "sfxNote": sfx_note
    }


# Color discipline: Narrator = #FACC15 (yellow), False Relief = #4ADE80 (green), Threat/Intruder = #FF6B6B (red)
HUD_LOCKED = [{"label": "FRONT", "value": "LOCKED", "tone": "warn"}, {"label": "STAFF", "value": "1 SOLO", "tone": "info"}]
HUD_COUNT2 = [{"label": "FRONT", "value": "LOCKED", "tone": "warn"}, {"label": "INSIDE", "value": "2 ???", "tone": "danger"}]
HUD_CLEAR = [{"label": "FRONT", "value": "LOCKED", "tone": "warn"}, {"label": "AISLES", "value": "EMPTY", "tone": "ok"}]
HUD_CAM4 = [{"label": "FRONT", "value": "LOCKED", "tone": "warn"}, {"label": "CAM 4", "value": "MOTION", "tone": "danger"}]
HUD_NOEXIT = [{"label": "BACK EXIT", "value": "NONE", "tone": "danger"}, {"label": "CAM 4", "value": "LIVE", "tone": "danger"}]
HUD_COOLER = [{"label": "FRONT", "value": "LOCKED", "tone": "warn"}, {"label": "COOLER", "value": "BREACHED", "tone": "danger"}]
HUD_WAIT3H = [{"label": "SHIFT", "value": "3 HRS", "tone": "warn"}, {"label": "HANDLE", "value": "TURNING", "tone": "danger"}]
HUD_AJAR = [{"label": "FRONT", "value": "LOCKED", "tone": "warn"}, {"label": "DOOR", "value": "AJAR", "tone": "danger"}]
HUD_OPEN = [{"label": "FRONT", "value": "LOCKED", "tone": "warn"}, {"label": "DOOR", "value": "OPEN", "tone": "danger"}]

CLIPS = [
    ("DUAL-REEL ROULETTE", 122, "hard_cut", "hard_cut", [
        B("gs_b01", 1.45, "Your three a.m. shift: a twenty-four-hour gas station.",
          "shift_roulette_spin",
          {"phase": "job", "target": "gas_station", "headerText": "YOUR 3 A.M. SHIFT", "lockText": "24H GAS STATION"},
          "roulette_spin_lock", [], 118, "#FF6B6B", cam="slow_creep_push", env="roulette_lab",
          preset="emergency_red", shake=2, zoom=(1.0, 1.0), dread=True, hide_hud=True, hide_caps=True,
          sfx_note="Fast mechanical roulette spin ticks decelerating into heavy lock boom at 0.62 (Spin 1: Job)"),

        B("gs_b02", 1.55, "What goes wrong? Someone is already locked inside.",
          "shift_roulette_spin",
          {"phase": "event", "target": "someone_inside", "headerText": "WHAT GOES WRONG", "lockText": "LOCKED IN.", "comboLabel": "GAS STATION × SOMEONE INSIDE"},
          "roulette_spin_lock", [], 126, "#FF6B6B", cam="slow_creep_push", env="roulette_lab",
          preset="emergency_red", shake=3, zoom=(1.0, 1.0), dread=True, hide_hud=True, hide_caps=True,
          sfx_note="Fast mechanical roulette spin ticks into crimson lock boom — live world hits right at 3.0s"),
    ]),

    ("NIGHT LOCK", 112, "hard_cut", "hard_cut", [
        B("gs_b03", 2.8, "It's three a.m. Front doors deadbolted.",
          "shift_gas_ext", {"preset": "wide_doors"},
          "cold_open_boom", [{"sfx": "bolt_latch", "offsetSec": 0.95}], 112, "#FACC15", cam="look_up_reveal", env="gas_front",
          preset="moonlit_fog", shake=2, zoom=(1.0, 1.07),
          shots=[
              {"at": 0.0, "scene": "shift_gas_ext", "sceneProps": {"preset": "wide_doors"}},
              {"at": 0.52, "scene": "shift_gas_ext", "sceneProps": {"preset": "lock_close"}},
          ],
          hud_counters=HUD_LOCKED, hud_right={"top": "SHIFT", "value": "3:00 A.M.", "tone": "warn"},
          sfx_note="Sub-boom open + crisp metallic deadbolt lock throw at 0.95s + exterior highway rain"),

        B("gs_b04", 2.5, "Nobody's walked in for two hours.",
          "shift_gas_counter", {"preset": "wide_store"},
          "buzz", [], 114, "#FACC15", cam="slow_creep_push", env="gas_counter",
          preset="sodium_hall", shake=1,
          shots=[
              {"at": 0.0, "scene": "shift_gas_counter", "sceneProps": {"preset": "wide_store"}},
              {"at": 0.58, "scene": "shift_gas_counter", "sceneProps": {"preset": "wide_store"}, "zoom": [1.06, 1.14]},
          ],
          hud_counters=HUD_LOCKED, hud_right={"top": "STORE", "value": "EMPTY", "tone": "info"},
          sfx_note="Quiet 3 AM fluorescent ceiling ballast hum"),

        B("gs_b05", 3.0, "The door counter blinks: two inside.",
          "shift_gas_door_sensor", {},
          "static_beep", [], 122, "#FF6B6B", cam="snap_zoom_scare", env="gas_front",
          preset="emergency_red", shake=3,
          shots=[
              {"at": 0.0, "scene": "shift_gas_door_sensor", "sceneProps": {}},
              {"at": 0.54, "scene": "shift_gas_door_sensor", "sceneProps": {}, "zoom": [1.06, 1.15]},
          ],
          hud_counters=HUD_COUNT2, hud_right={"top": "SENSOR", "value": "ALERT", "tone": "danger"},
          sfx_note="High electronic door-counter double-beep (IN:05 / OUT:03 -> INSIDE: 2)"),
    ]),

    ("AISLE CHECK", 118, "hard_cut", "hard_cut", [
        B("gs_b06", 2.6, "Empty snack aisles. Nobody in sight.",
          "shift_gas_aisle", {},
          "heavy_footsteps", [], 118, "#FACC15", cam="handheld_walk", env="gas_aisle",
          preset="sodium_hall", shake=2,
          shots=[
              {"at": 0.0, "scene": "shift_gas_aisle", "sceneProps": {}},
              {"at": 0.56, "scene": "shift_gas_aisle", "sceneProps": {}, "zoom": [1.07, 1.16]},
          ],
          hud_counters=HUD_COUNT2, hud_right={"top": "AISLE 3", "value": "SCANNING", "tone": "warn"},
          sfx_note="Slow footsteps on wet linoleum + fluorescent flicker"),

        B("gs_b07", 2.5, "Just buzzing fluorescents. Cold cooler hum.",
          "shift_gas_cooler_wall", {},
          "creak", [], 110, "#4ADE80", cam="window_pan_reflection", env="gas_aisle",
          preset="moonlit_fog", shake=1,
          shots=[
              {"at": 0.0, "scene": "shift_gas_cooler_wall", "sceneProps": {}},
              {"at": 0.55, "scene": "shift_gas_cooler_wall", "sceneProps": {}, "zoom": [1.06, 1.13]},
          ],
          hud_counters=HUD_CLEAR, hud_right={"top": "AISLES", "value": "CLEAR", "tone": "ok"},
          sfx_note="False relief calm walk-in cooler compressor hum"),

        B("gs_b08", 2.5, "A motion chime rings behind you.",
          "shift_gas_counter", {"preset": "chime_snap"},
          "store_chime", [], 128, "#FF6B6B", cam="whip_pan_behind", env="gas_aisle",
          preset="emergency_red", shake=5,
          shots=[
              {"at": 0.0, "scene": "shift_gas_counter", "sceneProps": {"preset": "chime_snap"}},
              {"at": 0.58, "scene": "shift_gas_counter", "sceneProps": {"preset": "chime_snap"}, "zoom": [1.06, 1.15]},
          ],
          hud_counters=HUD_CAM4, hud_right={"top": "CHIME", "value": "TRIGGERED", "tone": "danger"},
          sfx_note="Convenience store 2-tone DING-DONG motion chime + reverse whip-turn toward ceiling sensor"),
    ]),

    ("CAM FOUR", 130, "hard_cut", "hard_cut", [
        B("gs_b09", 2.8, "Not front entry. Backroom Cam Four.",
          "shift_gas_cctv_monitor", {"preset": "quad_alert"},
          "crt_alert_buzz", [{"sfx": "cold_open_boom", "offsetSec": 1.10}], 130, "#FF6B6B",
          cam="crouch_peek", env="gas_counter", preset="emergency_red", shake=4, hide_hud=True,
          shots=[
              {"at": 0.0, "scene": "shift_gas_cctv_monitor", "sceneProps": {"preset": "quad_alert"}},
              {"at": 0.58, "scene": "shift_gas_cctv_monitor", "sceneProps": {"preset": "quad_alert"}, "zoom": [1.03, 1.07]},
          ],
          hud_counters=HUD_CAM4, hud_right={"top": "ALERT", "value": "CAM 4", "tone": "danger"},
          sfx_note="Distinct low/harsh CRT monitor alert buzz + sub-boom on shadowed wire-shelf CAM 4 quad (external HUD hidden)"),

        B("gs_b10", 2.6, "The stockroom has zero outside exits.",
          "shift_gas_staff_door", {"preset": "wide_closed"},
          "heartbeat", [], 126, "#FACC15", cam="slow_creep_push", env="gas_stockroom",
          preset="sodium_hall", shake=2,
          shots=[
              {"at": 0.0, "scene": "shift_gas_staff_door", "sceneProps": {"preset": "wide_closed"}},
              {"at": 0.56, "scene": "shift_gas_staff_door", "sceneProps": {"preset": "wide_closed"}, "zoom": [1.04, 1.10]},
          ],
          hud_counters=HUD_NOEXIT, hud_right={"top": "BACK DOOR", "value": "CLOSED", "tone": "warn"},
          sfx_note="Heavy muted heartbeat under buzzing red bulkhead light"),

        B("gs_b11", 2.9, "He's staring straight into Cam Four.",
          "shift_gas_cam4_figure", {},
          "cold_open_boom", [], 134, "#FF6B6B", cam="dolly_zoom_vertigo", env="gas_cooler_cam",
          preset="emergency_red", shake=4, dread=True,
          hud_counters=HUD_NOEXIT, hud_right={"top": "CAM 4", "value": "WATCHING", "tone": "danger"},
          sfx_note="Low sub-boom over eerie cooler hum on first full-screen face reveal"),

        B("gs_b12", 2.9, "Wet palm presses the cooler glass.",
          "shift_gas_cooler_hand", {},
          "glass_thump", [], 136, "#FF6B6B", cam="crouch_peek", env="gas_aisle",
          preset="moonlit_fog", shake=3,
          shots=[
              {"at": 0.0, "scene": "shift_gas_cooler_hand", "sceneProps": {}},
              {"at": 0.55, "scene": "shift_gas_cooler_hand", "sceneProps": {}, "zoom": [1.06, 1.14]},
          ],
          hud_counters=HUD_COOLER, hud_right={"top": "COOLER", "value": "INSIDE", "tone": "danger"},
          sfx_note="Tactile wet palm-on-cold-glass thump + damp suction slide"),
    ]),

    ("LOCKED IN & VOTE", 140, "hard_cut", "dilemma_hold", [
        B("gs_b13", 2.8, "He hid inside. Since one a.m.",
          "shift_gas_staff_door", {"preset": "handle_rattle"},
          "handle_turn", [{"sfx": "bolt_latch", "offsetSec": 1.15}, {"sfx": "handle_turn", "offsetSec": 1.95}],
          138, "#FF6B6B", cam="snap_zoom_scare", env="gas_stockroom", preset="emergency_red", shake=5,
          shots=[
              {"at": 0.0, "scene": "shift_gas_staff_door", "sceneProps": {"preset": "handle_rattle"}},
              {"at": 0.58, "scene": "shift_gas_staff_door", "sceneProps": {"preset": "handle_rattle"}, "zoom": [1.06, 1.14]},
          ],
          hud_counters=HUD_WAIT3H, hud_right={"top": "STOCKROOM", "value": "TURNING", "tone": "danger"},
          sfx_note="Restrained ominous steel lever depress + heavy deadbolt unlatch click (sets up smooth door open)"),

        B("gs_b14a", 2.4, "The steel stockroom door creaks open.",
          "shift_gas_door_ajar", {},
          "metal_hinge_creak", [], 140, "#FF6B6B", cam="dolly_zoom_vertigo", env="gas_stockroom",
          preset="emergency_red", shake=3, dread=True,
          hud_counters=HUD_AJAR, hud_right={"top": "STOCKROOM", "value": "CREAKING", "tone": "danger"},
          sfx_note="Realistic stick-slip rusty steel hinge creak synced to live closed-to-ajar opening transition"),

        B("gs_b14b", 3.5, "Thanks for locking the front door.",
          "shift_gas_door_open", {},
          "sting", [], 142, "#FF6B6B", speaker="intruder", speaker_tag="",
          cam="snap_zoom_scare", env="gas_stockroom", preset="emergency_red", shake=7,
          audio_mode="hush_drop", dread=True,
          hud_counters=HUD_OPEN, hud_right={"top": "STOCKROOM", "value": "OPEN", "tone": "danger"},
          sfx_note="Exclusive climax hush drop (-16 dB) + dark industrial sub-slam sting with full 3.5s readable twist hold"),

        B("gs_b15", 6.0, "Five seconds. What do you do to survive?",
          "shift_gas_dilemma_backdrop", {},
          "countdown_tick", [], 136, "#FACC15", cam="slow_creep_push", env="dilemma",
          preset="emergency_red", shake=2, zoom=(1.0, 1.05), dread=True, hide_hud=True,
          overlay=[{
              "type": "dilemma_countdown",
              "topLabel": "DO YOU SURVIVE YOUR SHIFT?",
              "seconds": 5,
              "left": {
                  "key": "A",
                  "icon": "door",
                  "title": "SPRINT TO FRONT",
                  "riskLabel": "RISK:",
                  "badges": ["DEADBOLT KEYED", "KEY AT REGISTER"]
              },
              "right": {
                  "key": "B",
                  "icon": "alarm",
                  "title": "HIT PANIC BUTTON",
                  "riskLabel": "RISK:",
                  "badges": ["POLICE: 18 MIN", "NO LOCK ON DESK"]
              },
              "prompt": "COMMENT A OR B",
              "subprompt": "@BEHINDTHELATCH · SPIN NEXT SHIFT"
          }],
          sfx_note="Exact 1.0s countdown ticks (5..1) + low swell + heavy 0 slam with ~0.95s reverb tail"),
    ]),
]


def build():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    clip_arc, s_clips = [], []
    cam_beats, light_clips, light_beats, voice_dir, audio_clips, audio_beats = {}, {}, {}, {}, {}, {}
    sfx_cue_sheet = []
    t_cursor = 0.0

    for ci, (ctitle, hud_start, seam_in, seam_out, beats) in enumerate(CLIPS, 1):
        clip_arc.append({
            "clipIndex": ci, "clipTitle": ctitle, "hudMode": "pulse",
            "hudStart": hud_start, "hudStyle": "minimal",
            "seamIn": seam_in, "seamOut": seam_out
        })
        s_beats = []
        for b in beats:
            sb = {
                "id": b["id"], "dur": b["dur"], "speakerCharacterId": b["speaker"],
                "speakerTag": b["speakerTag"], "rule": "", "highlightColor": b["hi"],
                "text": b["text"], "visualNote": f"v7.0 {b['scene']}"
            }
            if b["hudCounters"] is not None:
                sb["hudCounters"] = b["hudCounters"]
            if b["hudRightBadge"] is not None:
                sb["hudRightBadge"] = b["hudRightBadge"]
            if b["voiceGapSec"] is not None:
                sb["voiceGapSec"] = b["voiceGapSec"]
            if b["dread"]:
                sb["dreadHold"] = True
            if b["hideCornerHud"]:
                sb["hideCornerHud"] = True
            if b["hideCaptions"]:
                sb["hideCaptions"] = True
            s_beats.append(sb)

            cb = {
                "scene": b["scene"], "environment": {"ref": b["env"]},
                "cameraMove": b["cam"], "actions": [], "sceneProps": b["props"]
            }
            if b["overlay"] is not None:
                cb["overlay"] = b["overlay"]
            if b["shots"] is not None:
                cb["shots"] = b["shots"]
            if b["dread"]:
                cb["dreadHold"] = True
            if b["hideCornerHud"]:
                cb["hideCornerHud"] = True
            if b["hideCaptions"]:
                cb["hideCaptions"] = True
            cam_beats[b["id"]] = cb

            lb = {"lighting": {"preset": b["preset"]}, "shake": b["shake"], "flash": b["flash"], "zoom": b["zoom"]}
            if b["wash"]:
                lb["colorWash"] = b["wash"]
            light_beats[b["id"]] = lb

            ab = {"sfx": b["sfx"], "actionSfx": b["actionSfx"], "pulse": b["pulse"]}
            if b["audioMode"]:
                ab["audioMode"] = b["audioMode"]
            audio_beats[b["id"]] = ab

            voice_dir[b["id"]] = {"deliveryNote": "Crisp, grounded late-night tension, zero melodrama"}

            sfx_cue_sheet.append({
                "beatId": b["id"],
                "startSec": round(t_cursor, 2),
                "endSec": round(t_cursor + b["dur"], 2),
                "durSec": b["dur"],
                "speaker": b["speaker"],
                "text": b["text"],
                "primarySfx": b["sfx"],
                "actionSfx": b["actionSfx"],
                "audioMode": b["audioMode"] or "normal",
                "swapNote": b["sfxNote"]
            })
            t_cursor += b["dur"]

        s_clips.append({
            "clipIndex": ci, "clipTitle": ctitle, "hudStyle": "minimal",
            "seamIn": seam_in, "seamOut": seam_out, "beats": s_beats
        })
        light_clips[str(ci)] = {"ceilingOffsetPx": [ci * 5, ci * 7]}
        audio_clips[str(ci)] = {"droneFreqHz": max(34, 46 - ci * 2)}

    series_bible = {
        "schemaVersion": "4.0",
        "storyId": "shift3am",
        "storyLabel": "YOUR 3 A.M. SHIFT",
        "storySubtitle": "v7.0 Dual-Reel Roulette × Photoreal Hybrid",
        "hudUnitLabel": "HIGHWAY 19",
        "preferredRenderMode": "2d",
        "preferredStalkerLook": "uncanny",
        "pacingMode": "snappy",
        "captionMode": "punch",
        "endingType": "dilemma_ab",
        "hudStyle": "minimal",
        "episodeNumber": 2,
        "episodeTitle": "24H GAS STATION × SOMEONE ALREADY INSIDE",
        "title": "3 AM Shift: 24H Gas Station × Someone Already Inside",
        "description": "YOUR 3 A.M. SHIFT spun: 24H GAS STATION × SOMEONE ALREADY INSIDE. You deadbolted the front doors at 3:00 a.m. — then the door counter blinked INSIDE: 2. A: Sprint to Front or B: Hit Panic Button? Spin next shift in the comments! #BehindTheLatch #3AMShift #AnalogHorror",
        "mode": "cliffhanger",
        "clockStart": [3, 0, 0],
        "look": {
            "style": "Dual-Reel Roulette + Photoreal A24 Hybrid (v7.0)",
            "bgHex": "#05070e",
            "accentHex": "#ef4444",
            "captionColor": "#FFFFFF",
            "highlightHex": "#FACC15",
            "vignetteStrength": 0.58,
            "grainOpacity": 0.035
        },
        "rules": [],
        "clipArc": clip_arc
    }

    files = {
        "01_series_bible.json": series_bible,
        "02_cast_bible.json": CAST_BIBLE,
        "03_set_bible.json": SET_BIBLE,
        "04_script.json": {"clips": s_clips},
        "05_camera_action.json": {"beats": cam_beats},
        "06_lighting.json": {"clips": light_clips, "beats": light_beats},
        "07_voice_sheet.json": {"characterOverrides": {}, "beatDirection": voice_dir},
        "08_audio.json": {"clips": audio_clips, "beats": audio_beats},
    }
    for name, payload in files.items():
        (OUT_DIR / name).write_text(json.dumps(payload, indent=2), encoding="utf-8")

    cue_path = REPO / "episodes" / "shift3am_ep2_sfx_cues.json"
    cue_path.write_text(json.dumps({
        "episode": "YOUR 3 A.M. SHIFT — Episode 2 (24H GAS STATION x SOMEONE ALREADY INSIDE)",
        "ambienceBed": "3 AM convenience-store 120Hz fluorescent ballast + 58Hz walk-in cooler compressor + muffled highway rain (src/audio.js isGasStation)",
        "totalUnvoicedSec": round(t_cursor, 2),
        "notes": "All SFX cues are cleanly modular per beat so you can swap individual sounds in src/audio.js or mute SFX/ambience in index.html when mixing external SFX + ElevenLabs voices.",
        "cues": sfx_cue_sheet
    }, indent=2), encoding="utf-8")

    total_beats = sum(len(c[4]) for c in CLIPS)
    total_words = sum(len(b["text"].split()) for c in CLIPS for b in c[4])
    total_dur = sum(b["dur"] for c in CLIPS for b in c[4])
    print(f"Generated {len(files)} director layers -> {OUT_DIR} ({total_beats} beats, {total_words} words, {total_dur:.1f}s)")
    print(f"Wrote modular SFX cue sheet -> {cue_path}")


if __name__ == "__main__":
    build()
