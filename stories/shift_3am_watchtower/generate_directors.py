#!/usr/bin/env python3
"""
9-Director Generator for Behind The Latch v7.0 Pilot (Round 3 Final Polish):
  YOUR 3 A.M. SHIFT — FIRE WATCHTOWER x RADIO USES YOUR VOICE
Generates stories/shift_3am_watchtower/ep1/01_series_bible.json .. 08_audio.json
"""
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent
OUT_DIR = ROOT / "ep1"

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
            "id": "radio_you",
            "name": "CH 07 (YOU?)",
            "role": "supporting",
            "voiceSlot": "caller",
            "voiceFilter": "telephone",
            "elevenLabsPersona": "Calm, slightly flat VHF radio voice mimicking the lookout's own cadence through crackling static",
            "elevenLabsSettings": {"stability": 0.56, "similarity_boost": 0.75, "style": 0.16, "speed": 0.96},
            "appearance": None
        },
        {
            "id": "door_voice",
            "name": "OUTSIDE DOOR",
            "role": "antagonist",
            "voiceSlot": "stalker",
            "voiceFilter": "door_muffle",
            "elevenLabsPersona": "Hushed, uncomfortably calm voice right outside the steel watchtower door in howling night wind",
            "elevenLabsSettings": {"stability": 0.52, "similarity_boost": 0.78, "style": 0.20, "speed": 0.88},
            "appearance": {
                "skinTone": "#9ca3af",
                "hairStyle": "short",
                "hairColor": "#111827",
                "outfitType": "trenchcoat",
                "outfitColor": "#1e293b",
                "expression": "grin",
                "accessory": "none",
                "eyeBags": True,
                "bloodshot": True,
                "irisHex": "#8EB4B2",
                "stalkerLook": "classic"
            }
        }
    ]
}

SET_BIBLE = {
    "locations": {
        "roulette_lab": {"type": "corridor", "label": "3 A.M. Shift Containment Reel Bay"},
        "tower_ext": {"type": "alley_street", "label": "Forestry Fire Watchtower — 120 ft"},
        "cab_desk": {"type": "small_room", "label": "Lookout Cab — VHF Radio Desk"},
        "cab_window": {"type": "small_room", "label": "Lookout Cab — North Window"},
        "cab_door": {"type": "threshold_peephole", "label": "Lookout Cab — Steel Catwalk Door"},
        "ladder_cage": {"type": "stairwell", "label": "Exterior Wet Iron Ladder Cage"},
        "dilemma": {"type": "threshold_peephole", "label": "Split A/B Survival Dilemma Backdrop"}
    }
}

def B(bid, dur, text, scene, props, sfx, action_sfx=None, pulse=116, hi="#FACC15",
      speaker="narrator", speaker_tag="", cam="slow_creep_push", env="cab_desk",
      preset="emergency_red", shake=2, flash=False, zoom=(1.0, 1.07), wash=None,
      audio_mode=None, overlay=None, shots=None, dread=False,
      hud_counters=None, hud_right=None, voice_gap=None,
      hide_hud=False, hide_caps=False):
    return {
        "id": bid, "dur": dur, "text": text, "scene": scene, "props": props,
        "sfx": sfx, "actionSfx": action_sfx or [], "pulse": pulse, "hi": hi,
        "speaker": speaker, "speakerTag": speaker_tag, "cam": cam, "env": env,
        "preset": preset, "shake": shake, "flash": flash, "zoom": list(zoom),
        "wash": wash, "audioMode": audio_mode, "overlay": overlay, "shots": shots,
        "dread": dread, "hudCounters": hud_counters, "hudRightBadge": hud_right,
        "voiceGapSec": voice_gap, "hideCornerHud": hide_hud, "hideCaptions": hide_caps
    }

# Color discipline: Narrator = #FACC15 (yellow), Radio Mimic = #38BDF8 (cyan), Threat/Climax = #FF6B6B (red)
HUD_BASE = [{"label": "ALT", "value": "120 FT", "tone": "warn"}, {"label": "CH 07", "value": "LIVE", "tone": "danger"}]
HUD_BOLT = [{"label": "ALT", "value": "120 FT", "tone": "warn"}, {"label": "DOOR", "value": "BOLTED", "tone": "ok"}]
HUD_PEAK = [{"label": "SIGNAL", "value": "5/5", "tone": "danger"}, {"label": "RANGE", "value": "<20 FT", "tone": "danger"}]
HUD_RATTLE = [{"label": "DOOR", "value": "RATTLING", "tone": "danger"}, {"label": "RANGE", "value": "OUTSIDE", "tone": "danger"}]
HUD_AJAR = [{"label": "DOOR", "value": "AJAR", "tone": "danger"}, {"label": "RANGE", "value": "AT DOOR", "tone": "danger"}]
HUD_OPEN = [{"label": "DOOR", "value": "OPEN", "tone": "danger"}, {"label": "RANGE", "value": "AT DOOR", "tone": "danger"}]

CLIPS = [
    ("DUAL-REEL ROULETTE", 122, "hard_cut", "hard_cut", [
        B("sh_b01", 1.9, "Your three a.m. shift: Fire Watchtower.",
          "shift_roulette_spin",
          {"phase": "job", "target": "fire_watchtower", "headerText": "YOUR 3 A.M. SHIFT", "lockText": "FIRE WATCHTOWER"},
          "roulette_spin_lock", [], 118, "#FF6B6B", cam="slow_creep_push", env="roulette_lab",
          preset="emergency_red", shake=2, zoom=(1.0, 1.0), dread=True, hide_hud=True, hide_caps=True),

        B("sh_b02", 1.9, "What goes wrong? The radio uses your voice.",
          "shift_roulette_spin",
          {"phase": "event", "target": "radio_voice", "headerText": "WHAT GOES WRONG", "lockText": "LOCKED IN.", "comboLabel": "WATCHTOWER × RADIO VOICE"},
          "roulette_spin_lock", [], 126, "#FF6B6B", cam="slow_creep_push", env="roulette_lab",
          preset="emergency_red", shake=3, zoom=(1.0, 1.0), dread=True, hide_hud=True, hide_caps=True),
    ]),

    ("CHANNEL 07", 116, "hard_cut", "hard_cut", [
        B("sh_b03", 2.8, "120 feet up. One iron ladder down.",
          "shift_watchtower_ext", {"preset": "wide_tower"},
          "cold_open_boom", [], 114, "#FACC15", cam="look_up_reveal", env="tower_ext",
          preset="moonlit_fog", shake=2, zoom=(1.0, 1.08),
          shots=[
              {"at": 0.0, "scene": "shift_watchtower_ext", "sceneProps": {"preset": "wide_tower"}},
              {"at": 0.56, "scene": "shift_watchtower_ext", "sceneProps": {"preset": "cab_zoom"}},
          ],
          hud_counters=HUD_BASE, hud_right={"top": "SHIFT", "value": "3:00 A.M.", "tone": "warn"}),

        B("sh_b04", 2.9, "Three a.m. Channel seven crackles open. Static.",
          "shift_cab_desk", {"preset": "wide_desk"},
          "radio_squelch", [{"sfx": "static_beep", "offsetSec": 1.1}], 118, "#FACC15",
          cam="slow_creep_push", env="cab_desk", preset="bus_cabin_amber", shake=3,
          shots=[
              {"at": 0.0, "scene": "shift_cab_desk", "sceneProps": {"preset": "wide_desk"}},
              {"at": 0.62, "scene": "shift_radio_macro", "sceneProps": {"preset": "dial_extreme_macro"}},
          ],
          hud_counters=HUD_BASE, hud_right={"top": "RADIO", "value": "STATIC", "tone": "warn"}),

        B("sh_b05", 2.7, "Don't look out the north window.",
          "shift_radio_macro", {"preset": "dial_extreme_macro"},
          "radio_squelch", [], 122, "#38BDF8", speaker="radio_you", speaker_tag="CH 07 (YOU?)",
          cam="crouch_peek", env="cab_desk", preset="emergency_red", shake=2,
          shots=[
              {"at": 0.0, "scene": "shift_radio_macro", "sceneProps": {"preset": "dial_extreme_macro"}},
              {"at": 0.58, "scene": "shift_radio_macro", "sceneProps": {"preset": "dial_extreme_macro"}, "zoom": [1.06, 1.15]},
          ],
          hud_counters=HUD_BASE, hud_right={"top": "RX SIGNAL", "value": "UNKNOWN", "tone": "danger"}),
    ]),

    ("THE TEST", 120, "hard_cut", "hard_cut", [
        B("sh_b06", 2.8, "It's your own voice. Same breath. Calm.",
          "shift_cab_desk", {"preset": "cab_window_dread"},
          "heartbeat", [], 124, "#FACC15", cam="snap_zoom_scare", env="cab_window",
          preset="emergency_red", shake=3,
          shots=[
              {"at": 0.0, "scene": "shift_cab_desk", "sceneProps": {"preset": "cab_window_dread"}},
              {"at": 0.56, "scene": "shift_cab_desk", "sceneProps": {"preset": "cab_window_dread"}, "zoom": [1.06, 1.16]},
          ],
          hud_counters=HUD_BASE, hud_right={"top": "VOICE ID", "value": "MATCH", "tone": "danger"}),

        B("sh_b07", 2.8, "You scan the dark pines below. Empty.",
          "shift_north_window", {},
          "creak", [], 120, "#FACC15", cam="window_pan_reflection", env="cab_window",
          preset="moonlit_fog", shake=2,
          shots=[
              {"at": 0.0, "scene": "shift_north_window", "sceneProps": {}},
              {"at": 0.55, "scene": "shift_north_window", "sceneProps": {}, "zoom": [1.08, 1.18]},
          ],
          hud_counters=HUD_BASE, hud_right={"top": "NORTH LINE", "value": "EMPTY", "tone": "info"}),

        B("sh_b08", 2.8, "You press transmit. Who's on channel seven?",
          "shift_radio_macro", {"preset": "tx_cord_macro"},
          "radio_squelch", [], 122, "#FACC15", cam="handheld_walk", env="cab_desk",
          preset="bus_cabin_amber", shake=2,
          shots=[
              {"at": 0.0, "scene": "shift_radio_macro", "sceneProps": {"preset": "tx_cord_macro"}},
              {"at": 0.58, "scene": "shift_radio_macro", "sceneProps": {"preset": "tx_cord_macro"}, "zoom": [1.08, 1.18]},
          ],
          hud_counters=HUD_BASE, hud_right={"top": "TX MIC", "value": "HOT", "tone": "warn"}),
    ]),

    ("RANGE TRAP", 128, "hard_cut", "hard_cut", [
        B("sh_b09", 2.8, "It's me. Stay inside. Bolt the door.",
          "shift_radio_macro", {"preset": "rx_crimson_macro"},
          "whisper_burst", [], 124, "#38BDF8", speaker="radio_you", speaker_tag="CH 07 (YOU?)",
          cam="slow_creep_push", env="cab_desk", preset="emergency_red", shake=2,
          shots=[
              {"at": 0.0, "scene": "shift_radio_macro", "sceneProps": {"preset": "rx_crimson_macro"}},
              {"at": 0.62, "scene": "shift_cab_door", "sceneProps": {}},
          ],
          hud_counters=HUD_BASE, hud_right={"top": "ORDER", "value": "BOLT DOOR", "tone": "danger"}),

        B("sh_b10", 2.8, "You slam the brass deadbolt shut. Breathe.",
          "shift_cab_door", {},
          "bolt_latch", [], 112, "#4ADE80", cam="crouch_peek", env="cab_door",
          preset="sodium_hall", shake=3,
          shots=[
              {"at": 0.0, "scene": "shift_cab_door", "sceneProps": {}},
              {"at": 0.60, "scene": "shift_cab_door", "sceneProps": {}, "zoom": [1.08, 1.18]},
          ],
          hud_counters=HUD_BOLT, hud_right={"top": "DEADBOLT", "value": "LOCKED", "tone": "ok"}),

        B("sh_b11", 2.8, "Wait. Why is the signal maxed out?",
          "shift_radio_macro", {"preset": "signal_max"},
          "cold_open_boom", [], 132, "#FF6B6B", cam="snap_zoom_scare", env="cab_desk",
          preset="emergency_red", shake=5, audio_mode="silence_vacuum", dread=True,
          hud_counters=HUD_PEAK, hud_right={"top": "CH 07", "value": "PEAK", "tone": "danger"}),

        B("sh_b12", 2.8, "That frequency only peaks within twenty feet.",
          "shift_watchtower_stairs", {},
          "heavy_footsteps", [], 134, "#FF6B6B", cam="dolly_zoom_vertigo", env="ladder_cage",
          preset="emergency_red", shake=4,
          shots=[
              {"at": 0.0, "scene": "shift_watchtower_stairs", "sceneProps": {}},
              {"at": 0.56, "scene": "shift_watchtower_stairs", "sceneProps": {}, "zoom": [1.08, 1.20]},
          ],
          hud_counters=HUD_PEAK, hud_right={"top": "LADDER", "value": "<20 FT", "tone": "danger"}),
    ]),

    ("OUTSIDE & VOTE", 138, "hard_cut", "dilemma_hold", [
        B("sh_b13", 2.8, "Three slow knocks hit the steel door.",
          "shift_door_breach", {"preset": "wide_knock"},
          "bang", [{"sfx": "bang", "offsetSec": 0.95}, {"sfx": "bang", "offsetSec": 1.82}],
          138, "#FF6B6B", cam="snap_zoom_scare", env="cab_door", preset="emergency_red", shake=10,
          shots=[
              {"at": 0.0, "scene": "shift_door_breach", "sceneProps": {"preset": "wide_knock"}},
              {"at": 0.60, "scene": "shift_door_breach", "sceneProps": {"preset": "deadbolt_rattle"}},
          ],
          hud_counters=HUD_RATTLE, hud_right={"top": "CATWALK", "value": "KNOCKING", "tone": "danger"}),

        B("sh_b14a", 1.9, "The deadbolt clicks open.",
          "shift_door_eyes", {"preset": "wide_reveal"},
          "latch_unlock", [], 140, "#FF6B6B", cam="dolly_zoom_vertigo", env="cab_door",
          preset="emergency_red", shake=6,
          shots=[
              {"at": 0.0, "scene": "shift_door_eyes", "sceneProps": {"preset": "wide_reveal"}},
              {"at": 0.52, "scene": "shift_door_eyes", "sceneProps": {"preset": "wide_reveal"}, "zoom": [1.06, 1.15]},
          ],
          hud_counters=HUD_AJAR, hud_right={"top": "LATCH", "value": "OPEN", "tone": "danger"}),

        B("sh_b14b", 2.6, "I said stay inside. Not alone.",
          "shift_door_eyes", {"preset": "snap_eyes"},
          "sting", [], 142, "#FF6B6B", speaker="door_voice", speaker_tag="OUTSIDE DOOR",
          cam="snap_zoom_scare", env="cab_door", preset="emergency_red", shake=8,
          audio_mode="hush_drop", dread=True,
          hud_counters=HUD_OPEN, hud_right={"top": "DOOR", "value": "BREACHED", "tone": "danger"}),

        B("sh_b15", 6.0, "Five seconds. Do you survive your shift?",
          "shift_dilemma_backdrop", {},
          "countdown_tick", [], 136, "#FACC15", cam="slow_creep_push", env="dilemma",
          preset="emergency_red", shake=2, zoom=(1.0, 1.05), dread=True, hide_hud=True,
          overlay=[{
              "type": "dilemma_countdown",
              "topLabel": "DO YOU SURVIVE YOUR SHIFT?",
              "seconds": 5,
              "left": {
                  "key": "A",
                  "icon": "lock",
                  "title": "BARRICADE DOOR",
                  "riskLabel": "RISK:",
                  "badges": ["NO BACK EXIT", "BOLT IS OPEN"]
              },
              "right": {
                  "key": "B",
                  "icon": "ladder",
                  "title": "HATCH → LADDER",
                  "riskLabel": "RISK:",
                  "badges": ["120 FT WET IRON", "IT HEARS YOU"]
              },
              "prompt": "COMMENT A OR B",
              "subprompt": "@BEHINDTHELATCH · SPIN NEXT SHIFT"
          }]),
    ]),
]

def build():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    clip_arc, s_clips = [], []
    cam_beats, light_clips, light_beats, voice_dir, audio_clips, audio_beats = {}, {}, {}, {}, {}, {}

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

        s_clips.append({
            "clipIndex": ci, "clipTitle": ctitle, "hudStyle": "minimal",
            "seamIn": seam_in, "seamOut": seam_out, "beats": s_beats
        })
        light_clips[str(ci)] = {"ceilingOffsetPx": [ci * 5, ci * 7]}
        audio_clips[str(ci)] = {"droneFreqHz": max(34, 46 - ci * 2)}

    series_bible = {
        "schemaVersion": "4.0",
        "storyId": "shift3am",
        "storyLabel": "YOUR 3 A.M. SHIFT (WATCHTOWER)",
        "storySubtitle": "v7.0 Dual-Reel Roulette × Photoreal Hybrid (~45s)",
        "hudUnitLabel": "TOWER 04",
        "preferredRenderMode": "2d",
        "preferredStalkerLook": "classic",
        "pacingMode": "snappy",
        "captionMode": "punch",
        "endingType": "dilemma_ab",
        "hudStyle": "minimal",
        "episodeNumber": 1,
        "episodeTitle": "FIRE WATCHTOWER × RADIO USES YOUR VOICE",
        "title": "3 AM Shift: Fire Watchtower × Radio Uses Your Voice",
        "description": "YOUR 3 A.M. SHIFT spun: FIRE WATCHTOWER × RADIO USES YOUR VOICE. 120 feet up, one iron ladder down—and Channel 7 just peaked within 20 feet. A: Barricade Door or B: Hatch → Ladder? Spin next shift in the comments! #BehindTheLatch #horrortok #scarystories #analoghorror",
        "mode": "cliffhanger",
        "clockStart": [3, 0, 0],
        "look": {
            "style": "Dual-Reel Roulette + Photoreal A24 Hybrid (v7.0)",
            "bgHex": "#05070e",
            "accentHex": "#ef4444",
            "captionColor": "#FFFFFF",
            "highlightHex": "#FACC15",
            "vignetteStrength": 0.60,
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

    total_beats = sum(len(c[4]) for c in CLIPS)
    total_words = sum(len(b["text"].split()) for c in CLIPS for b in c[4])
    total_dur = sum(b["dur"] for c in CLIPS for b in c[4])
    print(f"Generated {len(files)} director layers -> {OUT_DIR} ({total_beats} beats, {total_words} words, {total_dur:.1f}s)")

if __name__ == "__main__":
    build()
