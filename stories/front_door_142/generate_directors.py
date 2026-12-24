#!/usr/bin/env python3
"""
9-Director Generator for Behind The Latch v6.0 Flagship Pilot:
  THE FRONT DOOR (1:42 A.M.) — Schema v4.0 Standalone 50/50 Deduction Dilemma (Round 3)
Generates stories/front_door_142/ep1/01_series_bible.json .. 08_audio.json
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
            "elevenLabsPersona": "Dry, urgent close-mic UK late-night thriller narrator; crisp short bursts, zero melodrama",
            "elevenLabsSettings": {"stability": 0.44, "similarity_boost": 0.78, "style": 0.24, "speed": 1.04},
            "appearance": None
        },
        {
            "id": "door_partner",
            "name": "MAYA (DOOR)",
            "role": "antagonist",
            "voiceSlot": "stalker",
            "voiceFilter": "door_muffle",
            "elevenLabsPersona": "Trembling, slightly too polite partner pleading through a solid oak apartment door",
            "elevenLabsSettings": {"stability": 0.48, "similarity_boost": 0.76, "style": 0.22, "speed": 0.96},
            "appearance": {
                "skinTone": "#9ca3af",
                "hairStyle": "shoulder",
                "hairColor": "#111827",
                "outfitType": "trenchcoat",
                "outfitColor": "#7f1d1d",
                "expression": "grin",
                "accessory": "none",
                "eyeBags": True,
                "bloodshot": True,
                "irisHex": "#8EB4B2",
                "stalkerLook": "classic"
            }
        },
        {
            "id": "phone_partner",
            "name": "MAYA (PHONE)",
            "role": "supporting",
            "voiceSlot": "caller",
            "voiceFilter": "telephone",
            "elevenLabsPersona": "Hushed, tense partner calling over car Bluetooth speaker in heavy rain; intimate whisper on final question",
            "elevenLabsSettings": {"stability": 0.50, "similarity_boost": 0.76, "style": 0.20, "speed": 1.0},
            "appearance": None
        }
    ]
}

SET_BIBLE = {
    "locations": {
        "entry_door": {"type": "threshold_peephole", "label": "4th-Floor Apartment — Front Entry Door"},
        "phone_cu": {"type": "small_room", "label": "Entry Hallway — Smartphone POV"},
        "peephole": {"type": "threshold_peephole", "label": "Brass Peephole — Corridor Fisheye"},
        "window_rain": {"type": "small_room", "label": "Living Room — Storm Window"},
        "hall_ots": {"type": "corridor", "label": "Entry Hallway — Between Door & Closet"},
        "closet": {"type": "small_room", "label": "Bedroom Closet — Rear Wall Crack"},
        "dilemma": {"type": "threshold_peephole", "label": "Split Cyan/Crimson Dilemma Backdrop"}
    }
}

def B(bid, dur, text, scene, props, sfx, action_sfx=None, pulse=112, hi="#FACC15",
      speaker="narrator", speaker_tag="", cam="slow_creep_push", env="entry_door",
      preset="sodium_hall", shake=2, flash=False, zoom=(1.0, 1.07), wash=None,
      audio_mode=None, overlay=None, shots=None, dread=False,
      hud_counters=None, hud_right=None, voice_gap=None):
    return {
        "id": bid, "dur": dur, "text": text, "scene": scene, "props": props,
        "sfx": sfx, "actionSfx": action_sfx or [], "pulse": pulse, "hi": hi,
        "speaker": speaker, "speakerTag": speaker_tag, "cam": cam, "env": env,
        "preset": preset, "shake": shake, "flash": flash, "zoom": list(zoom),
        "wash": wash, "audioMode": audio_mode, "overlay": overlay, "shots": shots,
        "dread": dread, "hudCounters": hud_counters, "hudRightBadge": hud_right,
        "voiceGapSec": voice_gap
    }

HUD_BASE = [{"label": "KEYS", "value": "1", "tone": "warn"}, {"label": "VOICES", "value": "2", "tone": "danger"}]
HUD_TEST = [{"label": "KEYS", "value": "1", "tone": "warn"}, {"label": "TEST", "value": "LIVE", "tone": "info"}]
HUD_NEAR = [{"label": "KEYS", "value": "1", "tone": "warn"}, {"label": "SIGNAL", "value": "LOCAL", "tone": "danger"}]
HUD_FLIP = [{"label": "CLOSET", "value": "OPEN", "tone": "danger"}, {"label": "VOICES", "value": "2", "tone": "danger"}]

CLIPS = [
    ("COLD PARADOX", 118, "hard_cut", "hard_cut", [
        B("fd_b01", 3.0, "Your partner bangs on your front door at 1:42 a.m.",
          "frontdoor_apartment_door", {"shaking": True, "chainState": "hanging", "darkHall": False, "keyOnHook": False},
          "cold_open_boom", [{"sfx": "bang", "offsetSec": 0.35}, {"sfx": "bang", "offsetSec": 1.15}],
          118, "#FF6B6B", cam="snap_zoom_scare", env="entry_door", preset="emergency_red",
          shake=11, flash=False, zoom=(1.0, 1.09),
          overlay=[{"type": "cold_open_hook", "text": "1:42 A.M. · TWO MAYAS", "y": 462, "startProg": 0.0, "endProg": 0.58}],
          shots=[
              {"at": 0.0, "scene": "frontdoor_apartment_door", "zoom": [1.0, 1.07], "shake": 11,
               "sceneProps": {"shaking": True, "chainState": "hanging", "darkHall": False}},
              {"at": 0.62, "scene": "frontdoor_peephole_maya", "zoom": [1.0, 1.10], "shake": 7,
               "sceneProps": {"state": "banging", "framing": "wide_ring", "dryHighlight": False}}
          ],
          hud_counters=HUD_BASE, hud_right={"top": "FRONT DOOR", "value": "BANGING", "tone": "danger"}),

        B("fd_b02", 2.7, "Right as they call you from the car.",
          "frontdoor_phone_call", {"state": "incoming", "caller": "MAYA", "subtitle": "MOBILE", "angle": "low_left"},
          "alert_siren", [{"sfx": "phone_vibrate", "offsetSec": 0.55}],
          122, "#38BDF8", cam="whip_pan_behind", env="phone_cu", preset="moonlit_fog",
          shake=4, zoom=(1.0, 1.07),
          shots=[
              {"at": 0.0, "scene": "frontdoor_phone_call", "zoom": [1.0, 1.05],
               "sceneProps": {"state": "incoming", "caller": "MAYA", "subtitle": "MOBILE", "angle": "low_left"}},
              {"at": 0.54, "scene": "frontdoor_phone_call", "zoom": [1.08, 1.15], "shake": 6,
               "sceneProps": {"state": "incoming", "caller": "MAYA", "subtitle": "MOBILE", "angle": "low_left"}}
          ],
          hud_counters=HUD_BASE, hud_right={"top": "CALLER", "value": "MAYA", "tone": "info"}),

        B("fd_b03", 3.1, "One brass key exists. You never made copies.",
          "frontdoor_apartment_door", {"macro": "hook_empty", "chainState": "hanging", "keyOnHook": False},
          "clink", [], 116, "#FACC15", cam="crouch_peek", env="entry_door", preset="sodium_hall",
          shake=2, zoom=(1.0, 1.06),
          shots=[
              {"at": 0.0, "scene": "frontdoor_apartment_door", "zoom": [1.0, 1.06],
               "sceneProps": {"macro": "hook_empty", "chainState": "hanging"}},
              {"at": 0.64, "scene": "frontdoor_hallway_ots", "zoom": [1.0, 1.07],
               "sceneProps": {"framing": "mid_shoulder", "chainState": "hanging", "phoneInRightHand": True}}
          ],
          hud_counters=HUD_BASE, hud_right={"top": "COPIES", "value": "ZERO", "tone": "warn"}),
    ]),

    ("CLUE 1: DRY COAT", 124, "hard_cut", "hard_cut", [
        B("fd_b04", 2.9, "Outside, storm rain hammers the streetlamp below.",
          "frontdoor_rain_window", {"lightning": True, "heavyRain": True},
          "rain_thunder", [], 114, "#38BDF8", cam="window_pan_reflection", env="window_rain", preset="moonlit_fog",
          shake=3, flash=False, zoom=(1.0, 1.06),
          shots=[
              {"at": 0.0, "scene": "frontdoor_rain_window", "zoom": [1.0, 1.06],
               "sceneProps": {"lightning": True, "heavyRain": True}},
              {"at": 0.55, "scene": "frontdoor_rain_window", "zoom": [1.05, 1.13], "pan": [-14, 0],
               "sceneProps": {"lightning": False, "heavyRain": True}}
          ],
          hud_counters=HUD_BASE, hud_right={"top": "WEATHER", "value": "STORM", "tone": "info"}),

        B("fd_b05", 3.0, "Let me in! My phone just died.",
          "frontdoor_peephole_maya", {"state": "begging", "framing": "standard", "dutchDeg": -2, "dryHighlight": False},
          "knock", [{"sfx": "knock", "offsetSec": 0.55}],
          126, "#FF6B6B", speaker="door_partner", speaker_tag="MAYA (DOOR)",
          cam="look_up_reveal", env="peephole", preset="sodium_hall", shake=5, zoom=(1.0, 1.08),
          shots=[
              {"at": 0.0, "scene": "frontdoor_peephole_maya", "zoom": [1.0, 1.05],
               "sceneProps": {"state": "begging", "framing": "standard", "dutchDeg": -2}},
              {"at": 0.56, "scene": "frontdoor_peephole_maya", "zoom": [1.07, 1.14],
               "sceneProps": {"state": "begging", "framing": "standard", "dutchDeg": -2}}
          ],
          hud_counters=HUD_BASE, hud_right={"top": "DOOR MAYA", "value": "PLEADING", "tone": "warn"}),

        B("fd_b06", 3.1, "Through the peephole, her coat looks bone-dry.",
          "frontdoor_peephole_maya", {"state": "coat_cu", "framing": "shoulder_macro", "dryHighlight": True},
          "stamp_slam", [{"sfx": "rain_thunder", "offsetSec": 1.65}],
          134, "#FF6B6B", cam="snap_zoom_scare", env="peephole", preset="emergency_red",
          shake=6, zoom=(1.0, 1.08),
          overlay=[{"type": "evidence_stamp", "text": "COAT: DRY", "x": 468, "y": 910, "tone": "danger", "angleDeg": -5, "startProg": 0.08, "endProg": 0.58, "scale": 0.84}],
          shots=[
              {"at": 0.0, "scene": "frontdoor_peephole_maya", "zoom": [1.0, 1.07],
               "sceneProps": {"state": "coat_cu", "framing": "shoulder_macro", "dryHighlight": True}},
              {"at": 0.60, "scene": "frontdoor_rain_window", "zoom": [1.02, 1.10],
               "sceneProps": {"wetMacro": True, "heavyRain": True, "lightning": False}}
          ],
          hud_counters=HUD_BASE, hud_right={"top": "CLUE 1", "value": "INSPECT", "tone": "danger"}),

        B("fd_b07", 3.2, "You slide the chain on. Then answer your phone.",
          "frontdoor_apartment_door", {"macro": "chain_latch", "chainState": "latched"},
          "bolt_latch", [{"sfx": "clink", "offsetSec": 1.65}],
          128, "#38BDF8", cam="handheld_walk", env="entry_door", preset="sodium_hall", shake=3, zoom=(1.0, 1.06),
          shots=[
              {"at": 0.0, "scene": "frontdoor_apartment_door", "zoom": [1.0, 1.07],
               "sceneProps": {"macro": "chain_latch", "chainState": "latched"}},
              {"at": 0.62, "scene": "frontdoor_phone_call", "zoom": [1.0, 1.07],
               "sceneProps": {"state": "connected", "caller": "MAYA", "subtitle": "00:01 · CAR AUDIO", "angle": "tilted_right"}}
          ],
          hud_counters=HUD_BASE, hud_right={"top": "CHAIN", "value": "LOCKED", "tone": "ok"}),
    ]),

    ("THE DINNER TEST", 132, "hard_cut", "hard_cut", [
        B("fd_b08", 3.3, "Babe, don't unlock it. I'm three blocks away.",
          "frontdoor_phone_call", {"state": "warning", "caller": "MAYA", "subtitle": "00:04 · CAR AUDIO", "angle": "ots_angled"},
          "heartbeat", [], 130, "#38BDF8", speaker="phone_partner", speaker_tag="MAYA (PHONE)",
          cam="slow_creep_push", env="phone_cu", preset="moonlit_fog", shake=2, zoom=(1.0, 1.06),
          shots=[
              {"at": 0.0, "scene": "frontdoor_phone_call", "zoom": [1.0, 1.05],
               "sceneProps": {"state": "warning", "caller": "MAYA", "subtitle": "00:04 · CAR AUDIO", "angle": "ots_angled"}},
              {"at": 0.62, "scene": "frontdoor_peephole_maya", "zoom": [1.02, 1.09], "speakerTag": "",
               "sceneProps": {"state": "listening", "framing": "tight_eyes"}}
          ],
          hud_counters=HUD_BASE, hud_right={"top": "PHONE MAYA", "value": "3 BLOCKS", "tone": "info"}),

        B("fd_b09", 3.3, "So you ask both: what did we eat tonight?",
          "frontdoor_hallway_ots", {"framing": "close_ots", "chainState": "latched", "phoneInRightHand": True, "phoneUp": True},
          "heartbeat", [], 136, "#FACC15", cam="dolly_zoom_vertigo", env="hall_ots", preset="sodium_hall",
          shake=3, zoom=(1.0, 1.07),
          shots=[
              {"at": 0.0, "scene": "frontdoor_hallway_ots", "zoom": [1.0, 1.06],
               "sceneProps": {"framing": "close_ots", "chainState": "latched", "phoneInRightHand": True, "phoneUp": True}},
              {"at": 0.62, "scene": "frontdoor_peephole_maya", "zoom": [1.02, 1.08],
               "sceneProps": {"state": "freeze", "framing": "tight_eyes"}}
          ],
          hud_counters=HUD_TEST, hud_right={"top": "TEST", "value": "DINNER?", "tone": "warn"}),

        B("fd_b10", 3.0, "Your favorite. Please, I'm freezing.",
          "frontdoor_peephole_maya", {"state": "pleading_dodge", "framing": "dutch_close", "dutchDeg": 3.8},
          "heartbeat", [{"sfx": "stamp_slam", "offsetSec": 1.3}],
          140, "#FACC15", speaker="door_partner", speaker_tag="MAYA (DOOR)",
          cam="crouch_peek", env="peephole", preset="sodium_hall", shake=4, zoom=(1.0, 1.08),
          shots=[
              {"at": 0.0, "scene": "frontdoor_peephole_maya", "zoom": [1.0, 1.06],
               "sceneProps": {"state": "pleading_dodge", "framing": "dutch_close", "dutchDeg": 3.8}},
              {"at": 0.56, "scene": "frontdoor_peephole_maya", "zoom": [1.07, 1.14],
               "sceneProps": {"state": "pleading_dodge", "framing": "dutch_close", "dutchDeg": 3.8}}
          ],
          hud_counters=HUD_TEST, hud_right={"top": "DOOR TEST", "value": "DODGED", "tone": "warn"}),

        B("fd_b11", 3.2, "Thai takeout. Now step back from the door.",
          "frontdoor_phone_call", {"state": "thai", "caller": "MAYA", "subtitle": "00:12 · CAR AUDIO", "angle": "relief_green"},
          "stamp_slam", [], 120, "#22C55E", speaker="phone_partner", speaker_tag="MAYA (PHONE)",
          cam="slow_creep_push", env="phone_cu", preset="moonlit_fog", shake=1, zoom=(1.0, 1.05),
          shots=[
              {"at": 0.0, "scene": "frontdoor_phone_call", "zoom": [1.0, 1.05],
               "sceneProps": {"state": "thai", "caller": "MAYA", "subtitle": "00:12 · CAR AUDIO", "angle": "relief_green"}},
              {"at": 0.64, "scene": "frontdoor_hallway_ots", "zoom": [1.0, 1.07], "speakerTag": "",
               "sceneProps": {"framing": "mid_shoulder", "chainState": "latched", "phoneInRightHand": True, "stepBack": True}}
          ],
          hud_counters=HUD_TEST, hud_right={"top": "PHONE TEST", "value": "PASSED", "tone": "ok"}),
    ]),

    ("DOUBLE-FLIP", 150, "flash_cut", "hard_cut", [
        B("fd_b12", 2.9, "Relief hits your chest. Then the hallway flickers.",
          "frontdoor_hallway_ots", {"framing": "bulb_look_up", "chainState": "latched", "lightFlicker": True, "phoneInRightHand": True},
          "bang", [], 144, "#FF6B6B", cam="snap_zoom_scare", env="hall_ots", preset="fluorescent_flicker",
          shake=8, flash=False, zoom=(1.0, 1.08),
          shots=[
              {"at": 0.0, "scene": "frontdoor_hallway_ots", "zoom": [1.0, 1.05],
               "sceneProps": {"framing": "bulb_look_up", "chainState": "latched", "lightFlicker": True, "phoneInRightHand": True}},
              {"at": 0.54, "scene": "frontdoor_apartment_door", "zoom": [1.0, 1.07],
               "sceneProps": {"chainState": "latched", "darkHall": True, "shaking": False}}
          ],
          hud_counters=HUD_BASE, hud_right={"top": "HALL LIGHT", "value": "OUT", "tone": "danger"}),

        B("fd_b13", 3.4, "Wait—why did your hallway light just go out?",
          "frontdoor_phone_call", {"state": "knew_light", "caller": "MAYA", "subtitle": "00:19 · LIVE AUDIO", "angle": "crimson_dutch"},
          "sting", [{"sfx": "stamp_slam", "offsetSec": 1.45}],
          158, "#FF6B6B", speaker="phone_partner", speaker_tag="MAYA (PHONE)",
          cam="dolly_zoom_vertigo", env="phone_cu", preset="emergency_red", shake=10, wash="crimson",
          zoom=(1.0, 1.10), audio_mode="hush_drop",
          shots=[
              {"at": 0.0, "scene": "frontdoor_phone_call", "zoom": [1.0, 1.07],
               "sceneProps": {"state": "knew_light", "caller": "MAYA", "subtitle": "00:19 · LIVE AUDIO", "angle": "crimson_dutch"}},
              {"at": 0.62, "scene": "frontdoor_closet_split", "zoom": [1.0, 1.09], "speakerTag": "",
               "sceneProps": {"crack": 0.22, "showEyes": False, "framing": "wide_dark"}}
          ],
          hud_counters=HUD_NEAR, hud_right={"top": "CLUE 2", "value": "SAW LIGHT", "tone": "danger"}),

        B("fd_b14", 3.0, "Three blocks away, she couldn't see that.",
          "frontdoor_phone_call", {"state": "static_watch", "caller": "MAYA", "subtitle": "SIGNAL: LOCAL?", "angle": "split_over_shoulder", "closetBehind": True},
          "heartbeat", [], 160, "#FF6B6B", cam="whip_pan_behind", env="closet", preset="emergency_red",
          shake=6, wash="crimson", zoom=(1.0, 1.08),
          shots=[
              {"at": 0.0, "scene": "frontdoor_phone_call", "zoom": [1.0, 1.07],
               "sceneProps": {"state": "static_watch", "caller": "MAYA", "subtitle": "SIGNAL: LOCAL?", "angle": "split_over_shoulder", "closetBehind": True}},
              {"at": 0.52, "scene": "frontdoor_closet_split", "zoom": [1.0, 1.08],
               "sceneProps": {"crack": 0.44, "showEyes": True, "framing": "turning_ots"}}
          ],
          hud_counters=HUD_NEAR, hud_right={"top": "DISTANCE", "value": "INSIDE", "tone": "danger"}),

        B("fd_b15", 3.1, "Behind you, your bedroom closet clicks open.",
          "frontdoor_closet_split", {"crack": 0.62, "showEyes": True, "framing": "wide_dark"},
          "creak", [{"sfx": "handle_turn", "offsetSec": 0.4}],
          166, "#FF6B6B", cam="look_up_reveal", env="closet", preset="emergency_red",
          shake=7, wash="crimson", zoom=(1.0, 1.09),
          shots=[
              {"at": 0.0, "scene": "frontdoor_closet_split", "zoom": [1.0, 1.06],
               "sceneProps": {"crack": 0.62, "showEyes": True, "framing": "wide_dark"}},
              {"at": 0.52, "scene": "frontdoor_closet_split", "zoom": [1.04, 1.12], "shake": 8,
               "sceneProps": {"crack": 0.92, "showEyes": True, "framing": "tight_crack"}}
          ],
          hud_counters=HUD_FLIP, hud_right={"top": "BEHIND YOU", "value": "IN CLOSET", "tone": "danger"}),

        B("fd_b16", 3.1, "At the peephole, Maya stops begging completely.",
          "frontdoor_peephole_maya", {"state": "grin", "holdKey": True, "framing": "macro_grin", "dutchDeg": -3.2},
          "heavy_footsteps", [], 170, "#FF6B6B", cam="snap_zoom_scare", env="peephole", preset="emergency_red",
          shake=8, wash="crimson", audio_mode="hush_drop", zoom=(1.0, 1.10),
          shots=[
              {"at": 0.0, "scene": "frontdoor_peephole_maya", "zoom": [1.0, 1.07],
               "sceneProps": {"state": "grin", "holdKey": True, "framing": "macro_grin", "dutchDeg": -3.2}},
              {"at": 0.52, "scene": "frontdoor_peephole_maya", "zoom": [1.08, 1.16],
               "sceneProps": {"state": "grin", "holdKey": True, "framing": "macro_grin", "dutchDeg": -3.2}}
          ],
          hud_counters=HUD_FLIP, hud_right={"top": "DOOR MAYA", "value": "SMILING", "tone": "danger"}),

        B("fd_b17", 3.2, "Her key slides in. The deadbolt starts turning.",
          "frontdoor_apartment_door", {"macro": "deadbolt", "chainState": "latched", "boltTurning": True, "darkHall": True},
          "latch_unlock", [{"sfx": "clink", "offsetSec": 2.2}],
          176, "#FF6B6B", cam="dolly_zoom_vertigo", env="entry_door", preset="emergency_red",
          shake=9, wash="crimson", zoom=(1.0, 1.09),
          shots=[
              {"at": 0.0, "scene": "frontdoor_apartment_door", "zoom": [1.0, 1.06],
               "sceneProps": {"macro": "deadbolt", "chainState": "latched", "boltTurning": False, "darkHall": True}},
              {"at": 0.44, "scene": "frontdoor_apartment_door", "zoom": [1.06, 1.14], "shake": 10,
               "sceneProps": {"macro": "deadbolt", "chainState": "latched", "boltTurning": True, "darkHall": True}}
          ],
          hud_counters=HUD_FLIP, hud_right={"top": "DEADBOLT", "value": "TURNING", "tone": "danger"}),
    ]),

    ("CHOOSE A OR B", 176, "flash_cut", "dilemma_hold", [
        B("fd_b18", 5.5, "Two seconds left. Do you open it or lock?",
          "frontdoor_dilemma_backdrop", {"split": True},
          "none", [], 180, "#FACC15", cam="slow_creep_push", env="dilemma", preset="emergency_red",
          shake=1, zoom=(1.0, 1.03), dread=True,
          overlay=[{
              "type": "dilemma_countdown",
              "seconds": 5,
              "left": {"key": "A", "icon": "door", "title": "UNLATCH & CONFRONT", "riskLabel": "RISK:", "badges": ["COAT: DRY", "DODGED TEST"]},
              "right": {"key": "B", "icon": "lock", "title": "HOLD CHAIN & HIDE", "riskLabel": "RISK:", "badges": ["SAW LIGHT OUT", "CLOSET OPEN"]},
              "prompt": "COMMENT A OR B",
              "subprompt": "@BEHINDTHELATCH · PART 2 IF YOU SURVIVE"
          }],
          hud_counters=HUD_FLIP, hud_right={"top": "DECIDE", "value": "NOW", "tone": "warn"}),
    ]),
]

def build():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    clip_arc = []
    s_clips = []
    cam_beats = {}
    light_clips = {}
    light_beats = {}
    voice_dir = {}
    audio_clips = {}
    audio_beats = {}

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
                "text": b["text"], "visualNote": f"2D {b['scene']}"
            }
            if b["hudCounters"] is not None:
                sb["hudCounters"] = b["hudCounters"]
            if b["hudRightBadge"] is not None:
                sb["hudRightBadge"] = b["hudRightBadge"]
            if b["voiceGapSec"] is not None:
                sb["voiceGapSec"] = b["voiceGapSec"]
            if b["dread"]:
                sb["dreadHold"] = True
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
            cam_beats[b["id"]] = cb

            lb = {"lighting": {"preset": b["preset"]}, "shake": b["shake"], "flash": b["flash"], "zoom": b["zoom"]}
            if b["wash"]:
                lb["colorWash"] = b["wash"]
            light_beats[b["id"]] = lb

            ab = {"sfx": b["sfx"], "actionSfx": b["actionSfx"], "pulse": b["pulse"]}
            if b["audioMode"]:
                ab["audioMode"] = b["audioMode"]
            audio_beats[b["id"]] = ab

            voice_dir[b["id"]] = {"deliveryNote": "Crisp, urgent, zero dead air"}

        s_clips.append({
            "clipIndex": ci, "clipTitle": ctitle, "hudStyle": "minimal",
            "seamIn": seam_in, "seamOut": seam_out, "beats": s_beats
        })
        light_clips[str(ci)] = {"ceilingOffsetPx": [ci * 6, ci * 8]}
        audio_clips[str(ci)] = {"droneFreqHz": max(34, 46 - ci * 2)}

    series_bible = {
        "schemaVersion": "4.0",
        "storyId": "frontdoor142",
        "storyLabel": "THE FRONT DOOR (1:42 A.M.)",
        "storySubtitle": "Behind The Latch v6.0 · Standalone 50/50 Dilemma (~58s)",
        "hudUnitLabel": "APT 4B",
        "preferredRenderMode": "2d",
        "preferredStalkerLook": "classic",
        "pacingMode": "snappy",
        "captionMode": "punch",
        "endingType": "dilemma_ab",
        "hudStyle": "minimal",
        "episodeNumber": 1,
        "episodeTitle": "THE FRONT DOOR — OPEN IT OR LOCK IT?",
        "title": "1:42 AM: Your Partner Calls Right As They Knock 🔒",
        "description": "1:42 a.m. Your partner is banging on the front door—right as they call you from the car. Only ONE key exists. Would you unlatch & confront (A) or hold the chain & hide (B)? Comment below! #BehindTheLatch #horror #shortstory #survivalhorror #dilemma",
        "mode": "cliffhanger",
        "clockStart": [1, 42, 0],
        "look": {
            "style": "2D Graphic-Novel Survival Horror (v6.0)",
            "bgHex": "#070b14",
            "accentHex": "#ef4444",
            "captionColor": "#FFFFFF",
            "highlightHex": "#FACC15",
            "vignetteStrength": 0.68,
            "grainOpacity": 0.045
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
