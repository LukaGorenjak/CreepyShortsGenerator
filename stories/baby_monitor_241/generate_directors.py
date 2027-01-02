#!/usr/bin/env python3
"""
9-Director Generator for Behind The Latch v8.9.0 Standalone Pure 2D Vector Short:
  THE BABY MONITOR (2:41 A.M.) — Schema v4.0 Intimate Domestic Cold-Paradox 50/50 Dilemma
Generates stories/baby_monitor_241/ep1/01_series_bible.json .. 08a_ambience.json + 08b_foley_sfx.json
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
            "elevenLabsPersona": "High-energy, dramatic late-night viral Shorts storyteller with razor-sharp staccato pacing, hushed breath hooks, and escalating adrenaline — zero monotone",
            "elevenLabsSettings": {
                "stability": 0.26,
                "similarity_boost": 0.80,
                "style": 0.72,
                "speed": 1.10,
                "use_speaker_boost": True
            },
            "appearance": None
        },
        {
            "id": "monitor_wife",
            "name": "MONITOR NORA",
            "role": "antagonist",
            "voiceSlot": "stalker",
            "voiceFilter": "bluetooth_tinny",
            "elevenLabsPersona": "Frantic, breathless young mother pleading through a tinny low-fi video baby monitor speaker at 2:41 a.m. — turns eerily clipped and impatient when challenged",
            "elevenLabsSettings": {
                "stability": 0.34,
                "similarity_boost": 0.78,
                "style": 0.62,
                "speed": 1.04,
                "use_speaker_boost": True
            },
            "appearance": {
                "skinTone": "#b6bfc8",
                "hairStyle": "shoulder",
                "hairColor": "#111827",
                "outfitType": "cardigan",
                "outfitColor": "#1e293b",
                "expression": "stare",
                "accessory": "none",
                "eyeBags": True,
                "bloodshot": True,
                "irisHex": "#8eb4b2",
                "stalkerLook": "classic"
            }
        },
        {
            "id": "bed_wife",
            "name": "BED NORA",
            "role": "supporting",
            "voiceSlot": "caller",
            "voiceFilter": "letterbox_hush",
            "elevenLabsPersona": "Hushed, trembling wife whispering tightly beside you under dark sheets at 2:41 a.m. — intimate, vulnerable, then freezing cold on the final reveal",
            "elevenLabsSettings": {
                "stability": 0.28,
                "similarity_boost": 0.78,
                "style": 0.66,
                "speed": 1.02,
                "use_speaker_boost": True
            },
            "appearance": None
        }
    ]
}

SET_BIBLE = {
    "locations": {
        "bedroom_wake": {"type": "small_room", "label": "Master Bedroom — Oak Nightstand, 2:41 LED Clock & Monitor"},
        "monitor_cu": {"type": "small_room", "label": "Handheld Video Baby Monitor — Angled Live IR Screen"},
        "nursery_ir": {"type": "small_room", "label": "Nursery Ceiling CCTV — Emerald-Cyan Night-Vision Feed"},
        "bed_cu": {"type": "small_room", "label": "Master Bed — Rumpled Sheets & Soaked Linen Pillow"},
        "lamp_macro": {"type": "small_room", "label": "Bedside Lamp — Brass Rotary Switch & Pleated Shade"},
        "bedroom_ots": {"type": "corridor", "label": "Master Bedroom — Looking Toward Cracked Nursery Hallway"},
        "dilemma": {"type": "threshold_peephole", "label": "Split IR Nursery Crib vs Crimson Dead Lamp Dilemma"}
    }
}


def B(bid, dur, text, scene, props, pulse=116, hi="#FACC15",
      speaker="narrator", speaker_tag="", cam="slow_creep_push", env="bedroom_ots",
      preset="moonlit_fog", shake=2, flash=False, zoom=(1.0, 1.05), wash=None,
      audio_mode=None, overlay=None, shots=None, dread=False,
      hud_counters=None, hud_right=None, voice_gap=None,
      hide_hud=False, hide_captions=False):
    return {
        "id": bid, "dur": dur, "text": text, "scene": scene, "props": props,
        "pulse": pulse, "hi": hi, "speaker": speaker, "speakerTag": speaker_tag,
        "cam": cam, "env": env, "preset": preset, "shake": shake, "flash": flash,
        "zoom": list(zoom), "wash": wash, "audioMode": audio_mode,
        "overlay": overlay, "shots": shots, "dread": dread,
        "hudCounters": hud_counters, "hudRightBadge": hud_right,
        "voiceGapSec": voice_gap, "hideCornerHud": hide_hud,
        "hideCaptions": hide_captions
    }


HUD_START = [{"label": "MONITOR", "value": "ON", "tone": "info"}, {"label": "NORAS", "value": "2", "tone": "danger"}]
HUD_CLUE1 = [{"label": "CLUE 1", "value": "49°F", "tone": "danger"}, {"label": "WINDOW", "value": "OPEN", "tone": "danger"}]
HUD_TEST = [{"label": "TEST", "value": "LULLABY?", "tone": "warn"}, {"label": "NORAS", "value": "2", "tone": "danger"}]
HUD_LAMP = [{"label": "LAMP", "value": "ON", "tone": "warn"}, {"label": "BED", "value": "LIT", "tone": "info"}]
HUD_BOTH = [{"label": "LAMP", "value": "OFF", "tone": "danger"}, {"label": "HAIR", "value": "WET", "tone": "danger"}]

CLIPS = [
    ("COLD PARADOX", 116, "hard_cut", "hard_cut", [
        B("bm_b01", 3.0, "Your baby monitor clicks on at 2:41 a.m.",
          "bm_nightstand_wake", {"state": "monitor_wake", "temp": "70°F", "bedHandStir": True},
          pulse=116, hi="#38BDF8", cam="snap_zoom_scare", env="bedroom_wake",
          preset="moonlit_fog", shake=4, zoom=(1.0, 1.06),
          overlay=[{"type": "cold_open_hook", "text": "WHO IS IN THE NURSERY?", "y": 466, "startProg": 0.0, "endProg": 0.48}],
          shots=[
              {"at": 0.0, "scene": "bm_nightstand_wake", "zoom": [1.0, 1.05], "shake": 4,
               "sceneProps": {"state": "monitor_wake", "temp": "70°F", "bedHandStir": True}},
              {"at": 0.64, "scene": "bm_monitor_handheld", "zoom": [1.0, 1.06], "shake": 3,
               "sceneProps": {"state": "crib_rocking", "angle": "hook_split_glance", "temp": "70°F"}}
          ],
          hud_counters=[{"label": "MONITOR", "value": "CLICKED ON", "tone": "warn"}, {"label": "FEED", "value": "NURSERY", "tone": "info"}],
          hud_right={"top": "CAM 1", "value": "ACTIVE", "tone": "warn"}),

        B("bm_b02", 2.9, "Your wife stands over the crib on screen—",
          "bm_nursery_window_ir", {"state": "crib_overview", "temp": "70°F"},
          pulse=120, hi="#38BDF8", cam="slow_creep_push", env="nursery_ir",
          preset="moonlit_fog", shake=2, zoom=(1.0, 1.05),
          hud_counters=[{"label": "SCREEN", "value": "NORA + MIA", "tone": "info"}, {"label": "TEMP", "value": "70°F", "tone": "info"}],
          hud_right={"top": "IR CAM", "value": "NURSERY", "tone": "info"}),

        B("bm_b03", 3.0, "Right as she grabs your arm beside you.",
          "bm_bed_wife_cu", {"state": "bed_grab_wake", "lighting": "cyan_monitor", "framing": "grab_wide"},
          pulse=128, hi="#FF6B6B", cam="snap_zoom_scare", env="bed_cu",
          preset="emergency_red", shake=7, zoom=(1.0, 1.07),
          hud_counters=HUD_START,
          hud_right={"top": "BEDROOM", "value": "2 NORAS", "tone": "danger"}),
    ]),

    ("CLUE 1: 49°F WINDOW", 124, "hard_cut", "hard_cut", [
        B("bm_b04", 3.1, "Honey, come quick! Her fever's spiking—hurry!",
          "bm_monitor_handheld", {"state": "urgent_wave", "angle": "over_shoulder_tilt", "temp": "70°F", "captionYOffset": 34},
          pulse=124, hi="#38BDF8", speaker="monitor_wife", speaker_tag="MONITOR NORA",
          cam="handheld_walk", env="monitor_cu", preset="moonlit_fog", shake=2, zoom=(1.0, 1.05),
          hud_counters=[{"label": "SCREEN", "value": "PLEADING", "tone": "warn"}, {"label": "CLAIM", "value": "FEVER", "tone": "warn"}],
          hud_right={"top": "NURSERY", "value": "CALLING", "tone": "warn"}),

        B("bm_b05", 3.2, "You hit 2x zoom. Nursery temp: forty-nine.",
          "bm_monitor_handheld", {
              "state": "zoom_press", "angle": "macro_zoom_tap", "temp": "70°F", "zoomPressed": True, "captionYOffset": 44,
              "hudMidSwitch": {
                  "at": 0.34,
                  "hudCounters": [{"label": "ZOOM", "value": "2X LIVE", "tone": "warn"}, {"label": "CLUE 1", "value": "49°F!", "tone": "danger"}],
                  "hudRightBadge": {"top": "SENSOR", "value": "49°F!", "tone": "danger"}
              }
          },
          pulse=132, hi="#FF6B6B", cam="crouch_peek", env="monitor_cu",
          preset="moonlit_fog", shake=3, zoom=(1.0, 1.05),
          shots=[
              {"at": 0.0, "scene": "bm_monitor_handheld", "zoom": [1.0, 1.05], "shake": 2,
               "sceneProps": {"state": "zoom_press", "angle": "macro_zoom_tap", "temp": "70°F", "zoomPressed": True, "captionYOffset": 44}},
              {"at": 0.56, "scene": "bm_nursery_window_ir", "zoom": [1.0, 1.06], "shake": 4,
               "sceneProps": {"state": "window_zoom_2x", "temp": "49°F", "captionYOffset": 44}}
          ],
          hud_counters=[{"label": "ZOOM", "value": "2X LIVE", "tone": "warn"}, {"label": "TEMP", "value": "CHECKING", "tone": "info"}],
          hud_right={"top": "SENSOR", "value": "70°F", "tone": "info"}),

        B("bm_b06", 3.2, "Behind her, the nursery window hangs wide open.",
          "bm_nursery_window_ir", {"state": "window_storm_macro", "temp": "49°F", "captionYOffset": 48, "hudMidSwitch": {"at": 0.22, "hudCounters": HUD_CLUE1, "hudRightBadge": {"top": "NURSERY", "value": "BREACHED", "tone": "danger"}}},
          pulse=134, hi="#FF6B6B", cam="dolly_zoom_vertigo", env="nursery_ir",
          preset="moonlit_fog", shake=3, zoom=(1.0, 1.06), dread=True,
          overlay=[{"type": "evidence_stamp", "text": "WINDOW: OPEN · 49°F", "x": 612, "y": 500, "tone": "danger", "angleDeg": 0, "startProg": 0.22, "endProg": 0.90, "scale": 0.64}],
          hud_counters=[{"label": "CLUE 1", "value": "49°F!", "tone": "danger"}, {"label": "WINDOW", "value": "CHECKING", "tone": "warn"}],
          hud_right={"top": "NURSERY", "value": "LYING?", "tone": "danger"}),
    ]),

    ("THE LULLABY TEST", 130, "hard_cut", "hard_cut", [
        B("bm_b07", 3.1, "Don't go in there. I never left bed.",
          "bm_bed_wife_cu", {"state": "pleading_whisper", "lighting": "cyan_monitor", "framing": "tight_side", "captionYOffset": 34},
          pulse=126, hi="#38BDF8", speaker="bed_wife", speaker_tag="BED NORA",
          cam="slow_creep_push", env="bed_cu", preset="moonlit_fog", shake=1, zoom=(1.0, 1.05),
          hud_counters=[{"label": "BED NORA", "value": "SHAKING", "tone": "info"}, {"label": "CLAIM", "value": "IN BED", "tone": "info"}],
          hud_right={"top": "BEDROOM", "value": "QUIET", "tone": "info"}),

        B("bm_b08", 3.0, "Your thumb shakes on talk. Test them both.",
          "bm_monitor_handheld", {"state": "talk_hold", "angle": "thumb_macro", "temp": "49°F"},
          pulse=130, hi="#FACC15", cam="handheld_walk", env="bedroom_ots",
          preset="moonlit_fog", shake=2, zoom=(1.0, 1.05),
          hud_counters=HUD_TEST,
          hud_right={"top": "TALK BTN", "value": "READY", "tone": "warn"}),

        B("bm_b09", 3.1, "What lullaby puts Mia back to sleep?",
          "bm_nursery_window_ir", {"state": "crib_high_tilt", "temp": "49°F", "intercomActive": True},
          pulse=134, hi="#FACC15", cam="slow_creep_push", env="nursery_ir",
          preset="moonlit_fog", shake=2, zoom=(1.0, 1.06),
          hud_counters=HUD_TEST,
          hud_right={"top": "NURSERY", "value": "SILENT", "tone": "warn"}),

        B("bm_b10", 3.0, "Stop playing games! She's burning up—come now!",
          "bm_monitor_handheld", {"state": "dodged_glare", "angle": "crimson_dutch", "temp": "49°F", "captionYOffset": 44},
          pulse=138, hi="#FF6B6B", speaker="monitor_wife", speaker_tag="MONITOR NORA",
          cam="driver_mirror_peek", env="monitor_cu", preset="emergency_red", shake=5, zoom=(1.0, 1.06),
          overlay=[{"type": "evidence_stamp", "text": "DODGED TEST", "x": 468, "y": 446, "tone": "warn", "angleDeg": 0, "startProg": 0.36, "endProg": 0.96, "scale": 0.68}],
          hud_counters=[{"label": "MONITOR", "value": "DODGED", "tone": "danger"}, {"label": "CLUE 1", "value": "49°F OPEN", "tone": "danger"}],
          hud_right={"top": "NURSERY", "value": "EVADED", "tone": "danger"}),

        B("bm_b11", 3.2, "Blackbird. Now mute that screen—lock our door.",
          "bm_bed_wife_cu", {"state": "relief_passed", "lighting": "bedroom_moon", "framing": "relief_pullback", "captionYOffset": 36},
          pulse=122, hi="#22C55E", speaker="bed_wife", speaker_tag="BED NORA",
          cam="slow_creep_push", env="bed_cu", preset="moonlit_fog", shake=1, zoom=(1.0, 1.05),
          shots=[
              {"at": 0.0, "scene": "bm_bed_wife_cu", "zoom": [1.0, 1.05], "shake": 1,
               "sceneProps": {"state": "relief_passed", "lighting": "bedroom_moon", "framing": "relief_pullback", "captionYOffset": 36}},
              {"at": 0.72, "scene": "bm_hallway_ots", "zoom": [1.0, 1.05], "shake": 1, "speakerTag": "",
               "sceneProps": {"variant": "bedroom_door_deadbolt", "lampOn": False, "captionYOffset": 36}}
          ],
          hud_counters=[{"label": "BED NORA", "value": "PASSED", "tone": "ok"}, {"label": "MONITOR", "value": "DODGED", "tone": "danger"}],
          hud_right={"top": "TEST", "value": "PASSED", "tone": "ok"}),
    ]),

    ("THE DOUBLE-FLIP", 142, "flash_cut", "hard_cut", [
        B("bm_b12", 3.0, "Relief hits you. You snap the bedside lamp on.",
          "bm_lamp_switch_macro", {
              "state": "click_on",
              "hudMidSwitch": {
                  "at": 0.38,
                  "hudCounters": HUD_LAMP,
                  "hudRightBadge": {"top": "BEDROOM", "value": "LIT", "tone": "warn"}
              }
          },
          pulse=134, hi="#FACC15", cam="crouch_peek", env="lamp_macro",
          preset="sodium_hall", shake=3, zoom=(1.0, 1.05),
          hud_counters=[{"label": "LAMP", "value": "DARK", "tone": "info"}, {"label": "BED NORA", "value": "PASSED", "tone": "ok"}],
          hud_right={"top": "SWITCH", "value": "TURNING", "tone": "warn"}),

        B("bm_b13", 3.3, "Her hair's dripping rain. Her pillow's soaked dark.",
          "bm_bed_wife_cu", {"state": "wet_hair_reveal", "lighting": "warm_tungsten", "framing": "pillow_macro", "captionYOffset": 48},
          pulse=146, hi="#FF6B6B", cam="dolly_zoom_vertigo", env="bed_cu",
          preset="sodium_hall", shake=4, zoom=(1.0, 1.06), dread=True,
          overlay=[{"type": "evidence_stamp", "text": "HAIR: SOAKING WET", "x": 468, "y": 974, "tone": "danger", "angleDeg": 0, "startProg": 0.22, "endProg": 0.94, "scale": 0.66}],
          hud_counters=[{"label": "CLUE 2", "value": "WET HAIR", "tone": "danger"}, {"label": "PILLOW", "value": "SOAKED", "tone": "danger"}],
          hud_right={"top": "BED NORA", "value": "LIED?", "tone": "danger"}),

        B("bm_b14", 3.3, "On screen, Monitor Nora lifts Mia from the crib.",
          "bm_nursery_window_ir", {"state": "baby_lifted", "temp": "49°F", "dangerPhase": True},
          pulse=150, hi="#FF6B6B", cam="snap_zoom_scare", env="nursery_ir",
          preset="emergency_red", shake=5, zoom=(1.0, 1.06), audio_mode="hush_drop", dread=True,
          hud_counters=[{"label": "NURSERY", "value": "BABY GONE", "tone": "danger"}, {"label": "WINDOW", "value": "OPEN 49°F", "tone": "danger"}],
          hud_right={"top": "CRIB", "value": "EMPTY", "tone": "danger"}),

        B("bm_b15", 3.2, "Beside you, Bed Nora smiles—and kills the lamp.",
          "bm_bed_wife_cu", {
              "state": "climax_stare", "lighting": "crimson_dark", "framing": "dutch_tight",
              "hudMidSwitch": {
                  "at": 0.42,
                  "hudCounters": HUD_BOTH,
                  "hudRightBadge": {"top": "STATUS", "value": "BOTH LIE", "tone": "danger"}
              }
          },
          pulse=156, hi="#FF6B6B", cam="dolly_zoom_vertigo", env="lamp_macro",
          preset="emergency_red", shake=7, wash="crimson", zoom=(1.0, 1.07), audio_mode="hush_drop", dread=True,
          shots=[
              {"at": 0.0, "scene": "bm_lamp_kill_macro", "zoom": [1.0, 1.05], "shake": 4,
               "sceneProps": {"state": "wet_hand_off"}},
              {"at": 0.48, "scene": "bm_bed_wife_cu", "zoom": [1.02, 1.09], "shake": 7,
               "sceneProps": {"state": "climax_stare", "lighting": "crimson_dark", "framing": "dutch_tight"}}
          ],
          hud_counters=[{"label": "LAMP", "value": "ON", "tone": "warn"}, {"label": "CLUE 2", "value": "WET HAIR", "tone": "danger"}],
          hud_right={"top": "BEDROOM", "value": "SWITCH", "tone": "danger"}),
    ]),

    ("50/50 NURSERY DILEMMA", 150, "hard_cut", "dilemma_hold", [
        B("bm_b16", 3.1, "Nursery left. Dark bed right. Choose fast.",
          "bm_hallway_ots", {"variant": "split_standoff", "lampOn": False, "captionYOffset": 56},
          pulse=148, hi="#FACC15", cam="whip_pan_behind", env="bedroom_ots",
          preset="moonlit_fog", shake=2, zoom=(1.0, 1.05), dread=True,
          shots=[
              {"at": 0.0, "scene": "bm_hallway_ots", "zoom": [1.0, 1.03], "shake": 2,
               "sceneProps": {"variant": "split_standoff", "splitPhase": 0, "lampOn": False, "captionYOffset": 56}},
              {"at": 0.50, "scene": "bm_hallway_ots", "zoom": [1.03, 1.06], "shake": 2,
               "sceneProps": {"variant": "split_standoff", "splitPhase": 1, "lampOn": False, "captionYOffset": 56}}
          ],
          hud_counters=[{"label": "OPT A", "value": "NURSERY", "tone": "info"}, {"label": "OPT B", "value": "BEDROOM", "tone": "danger"}],
          hud_right={"top": "DECIDE", "value": "NOW", "tone": "warn"}),

        B("bm_b17", 6.2, "Five seconds. A or B?",
          "bm_dilemma_backdrop", {},
          pulse=144, hi="#FACC15", cam="slow_creep_push", env="dilemma",
          preset="emergency_red", shake=1, zoom=(1.0, 1.0), dread=True,
          hide_hud=True, hide_captions=True,
          overlay=[{
              "type": "dilemma_countdown",
              "topLabel": "WHO DO YOU TRUST?",
              "seconds": 5,
              "left": {
                  "key": "A",
                  "icon": "crib",
                  "title": "RUN TO NURSERY",
                  "riskLabel": "NURSERY CLUES:",
                  "badges": ["✓ HOLDING MIA", "✗ 49°F OPEN WINDOW", "✗ DODGED LULLABY"]
              },
              "right": {
                  "key": "B",
                  "icon": "bed",
                  "title": "STAY & CALL 911",
                  "riskLabel": "BEDROOM CLUES:",
                  "badges": ["✓ KNEW BLACKBIRD", "✗ SOAKING WET HAIR", "✗ KILLED THE LAMP"]
              },
              "prompt": "COMMENT A OR B",
              "subprompt": "@BEHINDTHELATCH"
          }]),
    ]),
]

# ---- DIRECTOR 08A: ATMOSPHERE & AMBIENCE SCORE ----
AMBIENCE_08A = {
    "schemaVersion": "8.0",
    "ostinatoEnabled": False,
    "droneGain": 0.13,
    "synthFallbackMode": "minimal_clean",
    "clips": {
        "1": {"droneFreqHz": 42},
        "2": {"droneFreqHz": 39},
        "3": {"droneFreqHz": 36},
        "4": {"droneFreqHz": 32},
        "5": {"droneFreqHz": 30}
    },
    "beds": [
        {
            "id": "amb_bedroom_rain_early",
            "fromBeat": "bm_b01",
            "toBeat": "bm_b05",
            "gain": 0.54,
            "fadeInSec": 0.55,
            "fadeOutSec": 0.25,
            "loop": True,
            "fallbackPreset": "bedroom_rain_hum",
            "soundPrompt": "2:41 AM quiet dark suburban master bedroom during gentle steady night rain against glass with warm distant furnace air hum, intimate psychological thriller atmosphere, no music, no voices"
        },
        {
            "id": "amb_bedroom_rain_storm",
            "fromBeat": "bm_b06",
            "toBeat": "bm_b13",
            "leadInSec": 0.12,
            "gain": 0.64,
            "fadeInSec": 0.20,
            "fadeOutSec": 0.30,
            "loop": True,
            "fallbackPreset": "bedroom_rain_hum",
            "soundPrompt": "Slightly louder midnight rain pattering harder after open window reveal in dark house, muted furnace sub hum, no music, no voices"
        },
        {
            "id": "amb_nursery_ir",
            "fromBeat": "bm_b14",
            "toBeat": "bm_b14",
            "leadInSec": 0.12,
            "gain": 0.38,
            "fadeInSec": 0.18,
            "fadeOutSec": 0.25,
            "loop": True,
            "fallbackPreset": "nursery_ir_static",
            "soundPrompt": "Low muffled baby monitor RF receiver carrier hum mixed with cool midnight wind brushing through an open nursery window, taut psychological dread, zero harsh hiss, no voices"
        },
        {
            "id": "amb_bm_dilemma",
            "fromBeat": "bm_b15",
            "toBeat": "bm_b17",
            "leadInSec": 0.15,
            "gain": 0.54,
            "fadeInSec": 0.25,
            "fadeOutSec": 0.35,
            "loop": True,
            "fallbackPreset": "bedroom_rain_hum",
            "soundPrompt": "Muted late-night bedroom rain pattering outside with deep restrained thriller sub-bass tension, no music, no voices"
        }
    ],
    "beatOverrides": {
        "bm_b11": {"audioMode": "hush_drop"},
        "bm_b12": {"audioMode": "hush_drop"},
        "bm_b14": {"audioMode": "hush_drop"},
        "bm_b15": {"audioMode": "hush_drop"}
    }
}

# ---- DIRECTOR 08B: DIEGETIC FOLEY & MOTIVATED SFX ----
FOLEY_08B = {
    "schemaVersion": "8.0",
    "cues": [
        {
            "id": "sfx_bm_b01_cold_boom",
            "beatId": "bm_b01",
            "offsetSec": 0.16,
            "durationSec": 0.78,
            "gain": 0.64,
            "fallbackSfx": "cold_open_boom",
            "motivation": "Instant 0.0s cold-paradox bass hit as the nightstand monitor flickers awake",
            "soundPrompt": "Punchy deep cinematic thriller cold-open bass impact hit, crisp dark sub drop, zero screech"
        },
        {
            "id": "sfx_bm_b01_squelch",
            "beatId": "bm_b01",
            "offsetSec": 0.08,
            "durationSec": 0.45,
            "gain": 0.86,
            "fallbackSfx": "monitor_squelch_on",
            "motivation": "Analog baby monitor speaker squelching awake with a tiny relay click",
            "soundPrompt": "Short muted vintage video baby monitor speaker clicking on with soft RF squelch burst"
        },
        {
            "id": "sfx_bm_b01_click_snap",
            "beatId": "bm_b01",
            "offsetSec": 1.90,
            "durationSec": 0.42,
            "gain": 0.86,
            "fallbackSfx": "monitor_squelch_on",
            "motivation": "Second sharper baby-monitor RF burst locking onto the live nursery feed",
            "soundPrompt": "Sharp handheld baby monitor RF click and short filtered static crackle"
        },
        {
            "id": "sfx_bm_b02_chime",
            "beatId": "bm_b02",
            "offsetSec": 0.35,
            "durationSec": 1.40,
            "gain": 0.62,
            "fallbackSfx": "crib_mobile_chime",
            "motivation": "Slow rotating nursery mobile glinting overhead in night vision",
            "soundPrompt": "Two slow ghostly music-box nursery mobile notes echoing softly in a cold room"
        },
        {
            "id": "sfx_bm_b02_heartbeat",
            "beatId": "bm_b02",
            "offsetSec": 1.35,
            "durationSec": 1.45,
            "gain": 0.48,
            "fallbackSfx": "heartbeat",
            "motivation": "Subtle tense heartbeat bridging the quiet nursery observation beat",
            "soundPrompt": "Soft muted low-volume human heartbeat in dark silence"
        },
        {
            "id": "sfx_bm_b03_sting",
            "beatId": "bm_b03",
            "offsetSec": 0.08,
            "durationSec": 1.15,
            "gain": 0.88,
            "fallbackSfx": "sting",
            "motivation": "Immediate panic sting as Bed Nora grabs your arm beside you",
            "soundPrompt": "Sharp restrained dark psychological horror sub sting, zero screech"
        },
        {
            "id": "sfx_bm_b03_heartbeat",
            "beatId": "bm_b03",
            "offsetSec": 0.55,
            "durationSec": 2.15,
            "gain": 0.80,
            "fallbackSfx": "heartbeat",
            "motivation": "Close muffled adrenaline pulse realizing two Noras exist",
            "soundPrompt": "Deep muffled close-mic human adrenaline heartbeat thumping inside a dark bedroom"
        },
        {
            "id": "sfx_bm_b04_squelch",
            "beatId": "bm_b04",
            "offsetSec": 0.08,
            "durationSec": 1.85,
            "gain": 0.52,
            "fallbackSfx": "monitor_squelch_on",
            "motivation": "Monitor speaker gating open with subtle active RF crackle behind pleading waveform",
            "soundPrompt": "Handheld baby monitor talk-channel open click with soft restrained radio static bed"
        },
        {
            "id": "sfx_bm_b04_heartbeat",
            "beatId": "bm_b04",
            "offsetSec": 1.20,
            "durationSec": 1.65,
            "gain": 0.72,
            "fallbackSfx": "heartbeat",
            "motivation": "Tight suspense pulse behind Monitor Nora's fever claim",
            "soundPrompt": "Subtle tense muted heartbeat thudding in dark room"
        },
        {
            "id": "sfx_bm_b05_click",
            "beatId": "bm_b05",
            "offsetSec": 1.04,
            "durationSec": 0.30,
            "gain": 0.88,
            "fallbackSfx": "monitor_button_click",
            "motivation": "Tactile plastic 2x ZOOM button press on handheld baby monitor",
            "soundPrompt": "Crisp small tactile rubberized electronic button double-click"
        },
        {
            "id": "sfx_bm_b05_stamp",
            "beatId": "bm_b05",
            "offsetSec": 1.72,
            "durationSec": 0.68,
            "gain": 0.84,
            "fallbackSfx": "stamp_slam",
            "motivation": "Forensic impact on the freezing 49°F room temperature reveal",
            "soundPrompt": "Crisp heavy forensic evidence stamp slam impact, punchy low thud"
        },
        {
            "id": "sfx_bm_b06_rain",
            "beatId": "bm_b06",
            "offsetSec": 0.14,
            "durationSec": 1.95,
            "gain": 0.74,
            "fallbackSfx": "rain_thunder",
            "motivation": "Muffled distant thunder & night storm gusting through open nursery window",
            "soundPrompt": "Low muffled distant midnight thunder roll with cold rain wind gusting past an open window"
        },
        {
            "id": "sfx_bm_b06_gust",
            "beatId": "bm_b06",
            "offsetSec": 1.42,
            "durationSec": 1.55,
            "gain": 0.80,
            "fallbackSfx": "dread_sub_drop",
            "motivation": "Cold sub-bass gust confirming the freezing open nursery window",
            "soundPrompt": "Cold muffled midnight wind gust and restrained low sub-bass drop"
        },
        {
            "id": "sfx_bm_b07_heartbeat",
            "beatId": "bm_b07",
            "offsetSec": 0.20,
            "durationSec": 2.40,
            "gain": 0.74,
            "fallbackSfx": "heartbeat",
            "motivation": "Close intimate pulse while Bed Nora whispers from under the quilt",
            "soundPrompt": "Slow tense low-volume human heartbeat in dark silence"
        },
        {
            "id": "sfx_bm_b08_click",
            "beatId": "bm_b08",
            "offsetSec": 0.42,
            "durationSec": 0.30,
            "gain": 0.76,
            "fallbackSfx": "monitor_button_click",
            "motivation": "Thumb pressing down on rubber TALK intercom button",
            "soundPrompt": "Soft rubber intercom button press click"
        },
        {
            "id": "sfx_bm_b09_chirp",
            "beatId": "bm_b09",
            "offsetSec": 0.04,
            "durationSec": 0.28,
            "gain": 0.82,
            "fallbackSfx": "monitor_button_click",
            "motivation": "Crisp two-way walkie chirp as HOLD TALK goes live",
            "soundPrompt": "Short crisp baby-monitor talk-channel chime chirp"
        },
        {
            "id": "sfx_bm_b09_squelch",
            "beatId": "bm_b09",
            "offsetSec": 0.20,
            "durationSec": 0.48,
            "gain": 0.68,
            "fallbackSfx": "monitor_squelch_on",
            "motivation": "Open talk channel hiss as you ask the lullaby memory test",
            "soundPrompt": "Brief muted intercom squelch burst"
        },
        {
            "id": "sfx_bm_b09_heartbeat",
            "beatId": "bm_b09",
            "offsetSec": 1.15,
            "durationSec": 1.75,
            "gain": 0.56,
            "fallbackSfx": "heartbeat",
            "motivation": "Quiet pulsing tension waiting for the nursery response to the lullaby test",
            "soundPrompt": "Soft anxious muffled heartbeat during tense silent pause"
        },
        {
            "id": "sfx_bm_b10_squelch",
            "beatId": "bm_b10",
            "offsetSec": 0.08,
            "durationSec": 1.85,
            "gain": 0.56,
            "fallbackSfx": "monitor_squelch_on",
            "motivation": "Monitor speaker clipping back open with angry deflection and subtle RF static",
            "soundPrompt": "Handheld baby monitor squelch click with faint active radio static behind speech"
        },
        {
            "id": "sfx_bm_b10_stamp",
            "beatId": "bm_b10",
            "offsetSec": 1.32,
            "durationSec": 0.72,
            "gain": 0.84,
            "fallbackSfx": "stamp_slam",
            "motivation": "Evidence stamp DODGED TEST slamming down on Monitor Nora",
            "soundPrompt": "Crisp heavy forensic evidence stamp slam marking an evasive lie"
        },
        {
            "id": "sfx_bm_b10_heartbeat",
            "beatId": "bm_b10",
            "offsetSec": 1.75,
            "durationSec": 1.15,
            "gain": 0.64,
            "fallbackSfx": "heartbeat",
            "motivation": "Escalating pulse locking onto the monitor evasion",
            "soundPrompt": "Tense muffled adrenaline heartbeat pulse"
        },
        {
            "id": "sfx_bm_b11_stamp",
            "beatId": "bm_b11",
            "offsetSec": 0.62,
            "durationSec": 0.68,
            "gain": 0.76,
            "fallbackSfx": "stamp_slam",
            "motivation": "Soft relief confirmation impact on Bed Nora passing with 'Blackbird'",
            "soundPrompt": "Subtle warm muted confirmation thud"
        },
        {
            "id": "sfx_bm_b11_creak",
            "beatId": "bm_b11",
            "offsetSec": 2.26,
            "durationSec": 0.35,
            "gain": 0.44,
            "fallbackSfx": "creak",
            "motivation": "Subtle bedroom door wood creak as you reach the lock",
            "soundPrompt": "Brief quiet wooden interior bedroom door creak"
        },
        {
            "id": "sfx_bm_b11_deadbolt",
            "beatId": "bm_b11",
            "offsetSec": 2.48,
            "durationSec": 0.48,
            "gain": 0.86,
            "fallbackSfx": "bolt_latch",
            "motivation": "Brass thumb-turn deadbolt sliding shut and locking the bedroom door",
            "soundPrompt": "Crisp metallic interior brass deadbolt turning and clicking locked"
        },
        {
            "id": "sfx_bm_b12_lamp_on",
            "beatId": "bm_b12",
            "offsetSec": 1.08,
            "durationSec": 0.35,
            "gain": 0.90,
            "fallbackSfx": "lamp_switch_click",
            "motivation": "Tactile brass rotary bedside lamp switch clicking ON",
            "soundPrompt": "Crisp vintage brass rotary bedside lamp switch mechanical snap click"
        },
        {
            "id": "sfx_bm_b13_sting",
            "beatId": "bm_b13",
            "offsetSec": 0.38,
            "durationSec": 1.25,
            "gain": 0.86,
            "fallbackSfx": "sting",
            "motivation": "Cold dread sting on the soaking-wet pillow reveal",
            "soundPrompt": "Restrained stomach-drop dark low sub horror sting, zero screech"
        },
        {
            "id": "sfx_bm_b13_wet",
            "beatId": "bm_b13",
            "offsetSec": 0.92,
            "durationSec": 1.15,
            "gain": 0.94,
            "fallbackSfx": "wet_fabric_squelch",
            "motivation": "Three distinct rainwater drops plinking off matted hair onto soaked cotton pillowcase",
            "soundPrompt": "Close muffled wet hair and heavy soaked pillow fabric shifting with three crisp water drops"
        },
        {
            "id": "sfx_bm_b14_chime",
            "beatId": "bm_b14",
            "offsetSec": 0.16,
            "durationSec": 1.40,
            "gain": 0.66,
            "fallbackSfx": "crib_mobile_chime",
            "motivation": "Eerie music-box chime as Monitor Nora lifts baby Mia out of frame",
            "soundPrompt": "Ghostly slow detuned crib music-box notes in a cold dark nursery"
        },
        {
            "id": "sfx_bm_b14_heartbeat",
            "beatId": "bm_b14",
            "offsetSec": 0.60,
            "durationSec": 2.30,
            "gain": 0.86,
            "fallbackSfx": "heartbeat",
            "motivation": "Urgent racing double heartbeat watching baby Mia lifted on screen",
            "soundPrompt": "Deep frantic double-beat muffled human heartbeat"
        },
        {
            "id": "sfx_bm_b15_lamp_off",
            "beatId": "bm_b15",
            "offsetSec": 1.24,
            "durationSec": 0.35,
            "gain": 0.94,
            "fallbackSfx": "lamp_switch_click",
            "motivation": "Wet fingers twisting the brass lamp switch OFF plunging room into crimson dark",
            "soundPrompt": "Sharp mechanical brass lamp switch clicking off with abrupt room stillness"
        },
        {
            "id": "sfx_bm_b15_sting",
            "beatId": "bm_b15",
            "offsetSec": 1.54,
            "durationSec": 1.45,
            "gain": 0.94,
            "fallbackSfx": "sting",
            "motivation": "Peak climax horror reveal sting on Bed Nora's cold smile in crimson dark",
            "soundPrompt": "Deep heavy low-frequency horror reveal slam, cinematic zero screech"
        },
        {
            "id": "sfx_bm_b16_heartbeat",
            "beatId": "bm_b16",
            "offsetSec": 0.12,
            "durationSec": 2.75,
            "gain": 0.84,
            "fallbackSfx": "heartbeat",
            "motivation": "Racing heartbeat framing green IR nursery left vs dark wet bedroom right",
            "soundPrompt": "Urgent racing muffled heartbeat pounding inside a quiet dark house"
        },
        {
            "id": "sfx_bm_b16_riser",
            "beatId": "bm_b16",
            "offsetSec": 0.65,
            "durationSec": 2.35,
            "gain": 0.78,
            "fallbackSfx": "riser",
            "motivation": "Tense low-end dread riser locking straight into the 5-second countdown",
            "soundPrompt": "Restrained dark psychological thriller low sub tension riser"
        },
        {
            "id": "sfx_bm_b17_countdown",
            "beatId": "bm_b17",
            "offsetSec": 0.0,
            "durationSec": 6.2,
            "gain": 0.80,
            "fallbackSfx": "countdown_tick",
            "motivation": "5-second A/B survival dilemma stopwatch ticking 5..1 into heavy 0-second sub slam with decay tail",
            "soundPrompt": "Five crisp steady mechanical stopwatch ticks one second apart landing on a dark bass hit with natural tail"
        }
    ]
}


def build():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    clip_arc, s_clips = [], []
    cam_beats, light_clips, light_beats, voice_dir = {}, {}, {}, {}

    vp_map = {
        "bm_b01": "Your baby monitor clicks ON... at 2:41 a.m.!",
        "bm_b02": "Your wife stands over the crib... on screen—",
        "bm_b03": "Right as she grabs your arm... beside you!",
        "bm_b04": "Honey, come quick! Her fever's spiking—HURRY!",
        "bm_b05": "You hit 2x zoom... nursery temp: FORTY-NINE!",
        "bm_b06": "Behind her, the nursery window... hangs WIDE open!",
        "bm_b07": "Don't go in there! I never left bed...",
        "bm_b08": "Your thumb shakes on talk. TEST them both!",
        "bm_b09": "What lullaby puts Mia... back to sleep?",
        "bm_b10": "Stop playing games! She's burning up—COME NOW!",
        "bm_b11": "Blackbird! Now mute that screen — LOCK our door!",
        "bm_b12": "Relief hits you. You snap the bedside lamp ON!",
        "bm_b13": "Her hair's dripping rain... her pillow's SOAKED dark!",
        "bm_b14": "On screen — Monitor Nora lifts Mia from the crib!",
        "bm_b15": "Beside you, Bed Nora smiles — and KILLS the lamp!",
        "bm_b16": "Nursery LEFT. Dark bed RIGHT. Choose FAST!",
        "bm_b17": "Five seconds! A... or B?!"
    }

    delivery_by_speaker = {
        "narrator": "High-energy, dramatic viral Shorts thriller storytelling — crisp staccato dynamics, hushed dread contrast, zero monotone",
        "monitor_wife": "Urgent young mother over tinny baby monitor speaker — turns clipped and impatient when deflecting",
        "bed_wife": "Trembling whispered wife beside you in dark sheets — fragile, pleading, then chillingly calm"
    }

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
                "text": b["text"], "visualNote": f"v8.9 2D Animated Graphic-Novel Vector {b['scene']}"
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

            voice_dir[b["id"]] = {
                "deliveryNote": delivery_by_speaker.get(b["speaker"], delivery_by_speaker["narrator"]),
                "elevenLabsPromptText": vp_map.get(b["id"], b["text"])
            }

        s_clips.append({
            "clipIndex": ci, "clipTitle": ctitle, "hudStyle": "minimal",
            "seamIn": seam_in, "seamOut": seam_out, "beats": s_beats
        })
        light_clips[str(ci)] = {"ceilingOffsetPx": [ci * 4, ci * 6]}

    series_bible = {
        "schemaVersion": "4.0",
        "storyId": "babymonitor241",
        "storyLabel": "THE BABY MONITOR (2:41 A.M.)",
        "storySubtitle": "2:41 A.M. · TWO NORAS",
        "hudUnitLabel": "BEDROOM",
        "preferredRenderMode": "2d",
        "preferredStalkerLook": "classic",
        "pacingMode": "snappy",
        "captionMode": "punch",
        "endingType": "dilemma_ab",
        "hudStyle": "minimal",
        "episodeNumber": 1,
        "episodeTitle": "THE BABY MONITOR (2:41 A.M.)",
        "title": "The Baby Monitor (2:41 A.M.)",
        "description": "Your baby monitor clicks on at 2:41 a.m. showing your wife standing over the crib — right as she grabs your arm beside you. Hitting 2x zoom exposes the nursery temp at 49°F with the window hanging wide open in pouring rain, yet the wife in bed who passes the lullaby test has rain-soaked hair dripping across her pillow right before she kills the lamp. A: Run to the Nursery or B: Lock the Bedroom? #BehindTheLatch #HorrorStory #PsychologicalHorror",
        "mode": "cliffhanger",
        "clockStart": [2, 41, 0],
        "look": {
            "style": "2D Animated Graphic-Novel Vector + v8.9 Dual Blind Critic Master",
            "bgHex": "#050912",
            "accentHex": "#ef4444",
            "captionColor": "#FFFFFF",
            "highlightHex": "#FACC15",
            "vignetteStrength": 0.50,
            "grainOpacity": 0.032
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
        "08a_ambience.json": AMBIENCE_08A,
        "08b_foley_sfx.json": FOLEY_08B,
        "09_qa_report.json": {
            "status": "PRE_BUILD",
            "criticPolicy": "dual_blind_up_to_5_rounds",
            "targetBar": {"minVisual": 8.5, "minViewer": 8.5, "maxCritical": 0, "maxMajor": 0}
        }
    }
    for name, payload in files.items():
        (OUT_DIR / name).write_text(json.dumps(payload, indent=2), encoding="utf-8")

    total_beats = sum(len(c[4]) for c in CLIPS)
    total_words = sum(len(b["text"].split()) for c in CLIPS for b in c[4])
    max_words = max(len(b["text"].split()) for c in CLIPS for b in c[4])
    total_dur = sum(b["dur"] for c in CLIPS for b in c[4])
    print(
        f"Generated {len(files)} v8.9 director layers -> {OUT_DIR} "
        f"({total_beats} beats, {total_words} words, maxWords={max_words}, {total_dur:.1f}s, "
        f"{len(AMBIENCE_08A['beds'])} ambience beds, {len(FOLEY_08B['cues'])} motivated foley cues)"
    )


if __name__ == "__main__":
    build()
