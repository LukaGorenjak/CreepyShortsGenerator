#!/usr/bin/env python3
"""
9-Director Generator for Behind The Latch v8.5.0 Standalone Pure 2D Vector Short:
  THE STAIRCASE (2:36 A.M.) — Schema v4.0 Intimate Domestic Cold-Paradox 50/50 Dilemma
Generates stories/staircase_236/ep1/01_series_bible.json .. 08a_ambience.json + 08b_foley_sfx.json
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
            "elevenLabsPersona": "High-energy, dramatic late-night viral Shorts storyteller with punchy staccato cadence, crisp breath hooks, and escalating adrenaline — zero monotone",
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
            "id": "kitchen_mom",
            "name": "MOM (KITCHEN)",
            "role": "antagonist",
            "voiceSlot": "stalker",
            "voiceFilter": "door_muffle",
            "elevenLabsPersona": "Warm affectionate mother calling up from a downstairs amber-lit kitchen, shifting suddenly to flat impatient control when questioned about the family dog",
            "elevenLabsSettings": {
                "stability": 0.34,
                "similarity_boost": 0.78,
                "style": 0.60,
                "speed": 1.03,
                "use_speaker_boost": True
            },
            "appearance": {
                "skinTone": "#d9b098",
                "hairStyle": "wavy",
                "hairColor": "#4a2c20",
                "outfitType": "cardigan",
                "outfitColor": "#b47c24",
                "expression": "smile",
                "accessory": "none",
                "eyeBags": True,
                "bloodshot": True,
                "irisHex": "#94c0be",
                "stalkerLook": "classic"
            }
        },
        {
            "id": "bedroom_mom",
            "name": "MOM (BEDROOM)",
            "role": "supporting",
            "voiceSlot": "caller",
            "voiceFilter": "clean",
            "elevenLabsPersona": "Hushed, urgent, trembling mother whispering through a cracked upstairs bedroom door at 2:36 AM, trying hard to sound calm and protective",
            "elevenLabsSettings": {
                "stability": 0.28,
                "similarity_boost": 0.78,
                "style": 0.68,
                "speed": 1.06,
                "use_speaker_boost": True
            },
            "appearance": None
        }
    ]
}

SET_BIBLE = {
    "locations": {
        "landing": {"type": "stairwell", "label": "Upstairs Oak Landing — Between Stairs & Bedroom"},
        "kitchen": {"type": "small_room", "label": "Downstairs Amber Kitchen — Base of Staircase"},
        "bedroom_door": {"type": "threshold_peephole", "label": "Master Bedroom Doorway — Cracked Threshold"},
        "front_chain": {"type": "threshold_peephole", "label": "Front Entry Door — Locked Brass Security Chain"},
        "boots_floor": {"type": "corridor", "label": "Bedroom Carpet Threshold — Wet Muddy Boots"},
        "open_window": {"type": "small_room", "label": "Master Bedroom — Open 2nd-Floor Storm Window"},
        "dilemma": {"type": "threshold_peephole", "label": "Split Amber Stairs vs Crimson Bedroom Backdrop"}
    }
}


def B(bid, dur, text, scene, props, pulse=116, hi="#FACC15",
      speaker="narrator", speaker_tag="", cam="slow_creep_push", env="landing",
      preset="sodium_hall", shake=2, flash=False, zoom=(1.0, 1.05), wash=None,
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


CLIPS = [
    ("COLD PARADOX", 116, "hard_cut", "hard_cut", [
        B("sc_b01", 2.3, "Your mom calls you downstairs for groceries.",
          "staircase_landing_view", {"variant": "wide_glow"},
          pulse=116, hi="#FACC15", cam="snap_zoom_scare", env="landing",
          preset="sodium_hall", shake=4, zoom=(1.0, 1.05),
          shots=[
              {"at": 0.0, "scene": "staircase_landing_view", "zoom": [1.0, 1.05], "shake": 4,
               "sceneProps": {"variant": "wide_glow"}},
              {"at": 0.66, "scene": "staircase_kitchen_mom", "zoom": [1.0, 1.06], "shake": 2,
               "sceneProps": {"state": "calling_glimpse"}}
          ],
          hud_counters=[{"label": "CALLER", "value": "MOM", "tone": "warn"}, {"label": "FLOOR", "value": "KITCHEN", "tone": "info"}],
          hud_right={"top": "2:36 AM", "value": "DOWNSTAIRS", "tone": "warn"}),

        B("sc_b02", 2.8, "Right as her bedroom door cracks open behind you.",
          "staircase_bedroom_door", {"state": "crack_open"},
          pulse=122, hi="#38BDF8", cam="whip_pan_behind", env="bedroom_door",
          preset="moonlit_fog", shake=3, zoom=(1.0, 1.06),
          hud_counters=[{"label": "UPSTAIRS", "value": "DOOR AJAR", "tone": "warn"}, {"label": "SUSPECTS", "value": "2", "tone": "danger"}],
          hud_right={"top": "BEDROOM", "value": "BEHIND YOU", "tone": "danger"}),

        B("sc_b03", 2.7, "One house. One mom. Two voices calling you.",
          "staircase_landing_view", {"variant": "ots_split"},
          pulse=124, hi="#FF6B6B", cam="handheld_walk", env="landing",
          preset="sodium_hall", shake=2, zoom=(1.0, 1.05),
          hud_counters=[{"label": "SUSPECTS", "value": "2", "tone": "danger"}, {"label": "VOICES", "value": "2", "tone": "danger"}],
          hud_right={"top": "LANDING", "value": "TRAPPED", "tone": "warn"}),
    ]),

    ("CLUE 1: LOCKED CHAIN", 124, "hard_cut", "hard_cut", [
        B("sc_b04", 3.0, "Honey, grab the milk! I just got home.",
          "staircase_kitchen_mom", {"state": "calling_up", "captionYOffset": 36},
          pulse=120, hi="#FACC15", speaker="kitchen_mom", speaker_tag="MOM (KITCHEN)",
          cam="slow_creep_push", env="kitchen", preset="sodium_hall",
          shake=1, zoom=(1.0, 1.05),
          hud_counters=[{"label": "KITCHEN", "value": "CALLING UP", "tone": "warn"}, {"label": "CLAIM", "value": "JUST HOME", "tone": "info"}],
          hud_right={"top": "STAIRS", "value": "MOM", "tone": "warn"}),

        B("sc_b05", 3.0, "You glance at the front door. The chain's still locked.",
          "staircase_front_chain", {
              "framing": "chain_locked_macro",
              "captionYOffset": 68,
              "hudMidSwitch": {
                  "at": 0.36,
                  "hudCounters": [
                      {"label": "CLUE 1", "value": "CHAIN LOCKED", "tone": "danger"},
                      {"label": "ENTRY", "value": "IMPOSSIBLE", "tone": "danger"}
                  ],
                  "hudRightBadge": {"top": "FRONT DOOR", "value": "LOCKED", "tone": "danger"}
              }
          },
          pulse=128, hi="#FF6B6B", cam="crouch_peek", env="front_chain",
          preset="sodium_hall", shake=3, zoom=(1.0, 1.05),
          overlay=[{"type": "evidence_stamp", "text": "CHAIN: LOCKED", "x": 702, "y": 944, "scale": 0.66, "angleDeg": -3, "tone": "danger", "startProg": 0.36, "endProg": 0.65}],
          shots=[
              {"at": 0.0, "scene": "staircase_front_chain", "zoom": [1.0, 1.05], "shake": 3,
               "sceneProps": {"framing": "chain_locked_macro", "captionYOffset": 68}},
              {"at": 0.66, "scene": "staircase_front_chain", "zoom": [1.0, 1.06], "shake": 2,
               "sceneProps": {"framing": "groceries_beside_door", "captionYOffset": 68}}
          ],
          hud_counters=[{"label": "FRONT DOOR", "value": "CHECKING", "tone": "warn"}, {"label": "CLAIM", "value": "JUST HOME", "tone": "info"}],
          hud_right={"top": "DOOR", "value": "CHAIN?", "tone": "warn"}),

        B("sc_b06", 2.8, "Nobody walked inside. Yet she's staring up at you.",
          "staircase_kitchen_mom", {"state": "unblinking_below", "captionYOffset": 44},
          pulse=132, hi="#FF6B6B", cam="dolly_zoom_vertigo", env="kitchen",
          preset="sodium_hall", shake=2, zoom=(1.0, 1.07), dread=True,
          hud_counters=[{"label": "CLUE 1", "value": "CHAIN LOCKED", "tone": "danger"}, {"label": "GAZE", "value": "UNBLINKING", "tone": "danger"}],
          hud_right={"top": "KITCHEN", "value": "WATCHING", "tone": "danger"}),

        B("sc_b07", 3.0, "Don't go down! I never left bed!",
          "staircase_bedroom_door", {"state": "pleading_mom", "captionYOffset": 36},
          pulse=126, hi="#38BDF8", speaker="bedroom_mom", speaker_tag="MOM (BEDROOM)",
          cam="handheld_walk", env="bedroom_door", preset="moonlit_fog",
          shake=2, zoom=(1.0, 1.05),
          hud_counters=[{"label": "BEDROOM", "value": "PLEADING", "tone": "info"}, {"label": "CLAIM", "value": "IN BED", "tone": "info"}],
          hud_right={"top": "DOOR", "value": "CRACKED", "tone": "info"}),
    ]),

    ("THE DOG TEST", 130, "hard_cut", "hard_cut", [
        B("sc_b08", 2.7, "You freeze on the landing. Test them both.",
          "staircase_landing_view", {"variant": "ots_railing_close"},
          pulse=130, hi="#FACC15", cam="slow_creep_push", env="landing",
          preset="sodium_hall", shake=2, zoom=(1.0, 1.05),
          hud_counters=[{"label": "SUSPECTS", "value": "2", "tone": "danger"}, {"label": "TEST", "value": "READY", "tone": "warn"}],
          hud_right={"top": "LANDING", "value": "FROZEN", "tone": "warn"}),

        B("sc_b09", 2.7, "What did we name our first dog?",
          "staircase_landing_view", {"variant": "ots_shouting_test"},
          pulse=132, hi="#FACC15", cam="look_up_reveal", env="landing",
          preset="sodium_hall", shake=2, zoom=(1.0, 1.05),
          shots=[
              {"at": 0.0, "scene": "staircase_landing_view", "zoom": [1.0, 1.05], "shake": 2,
               "sceneProps": {"variant": "ots_shouting_test"}},
              {"at": 0.50, "scene": "staircase_kitchen_mom", "zoom": [1.0, 1.06], "shake": 2,
               "sceneProps": {"state": "listening_freeze"}}
          ],
          hud_counters=[{"label": "TEST", "value": "DOG NAME?", "tone": "warn"}, {"label": "SUSPECTS", "value": "2", "tone": "danger"}],
          hud_right={"top": "KITCHEN", "value": "SILENT", "tone": "warn"}),

        B("sc_b10", 3.1, "Stop playing games, sweetheart. Come down right now.",
          "staircase_kitchen_mom", {
              "state": "snarl_dodge",
              "captionYOffset": 54,
              "hudMidSwitch": {
                  "at": 0.45,
                  "hudCounters": [
                      {"label": "KITCHEN", "value": "DODGED", "tone": "danger"},
                      {"label": "CLUE 1", "value": "CHAIN LOCKED", "tone": "danger"}
                  ],
                  "hudRightBadge": {"top": "STAIRS", "value": "EVADED", "tone": "danger"}
              }
          },
          pulse=136, hi="#FF6B6B", speaker="kitchen_mom", speaker_tag="MOM (KITCHEN)",
          cam="driver_mirror_peek", env="kitchen", preset="emergency_red",
          shake=4, zoom=(1.0, 1.06),
          hud_counters=[{"label": "KITCHEN", "value": "WAITING", "tone": "warn"}, {"label": "CLUE 1", "value": "CHAIN LOCKED", "tone": "danger"}],
          hud_right={"top": "STAIRS", "value": "DEFLECTING", "tone": "warn"}),

        B("sc_b11", 3.0, "Biscuit! Hurry—get in and lock the door!",
          "staircase_bedroom_door", {"state": "passed_relief", "captionYOffset": 40},
          pulse=122, hi="#22C55E", speaker="bedroom_mom", speaker_tag="MOM (BEDROOM)",
          cam="crouch_peek", env="bedroom_door", preset="moonlit_fog",
          shake=2, zoom=(1.0, 1.05),
          shots=[
              {"at": 0.0, "scene": "staircase_bedroom_door", "zoom": [1.0, 1.05], "shake": 2,
               "sceneProps": {"state": "passed_relief", "captionYOffset": 40}},
              {"at": 0.62, "scene": "staircase_landing_view", "zoom": [1.0, 1.05], "shake": 2, "speakerTag": "",
               "sceneProps": {"variant": "ots_step_bedroom", "captionYOffset": 40}}
          ],
          hud_counters=[{"label": "BEDROOM", "value": "PASSED", "tone": "ok"}, {"label": "KITCHEN", "value": "DODGED", "tone": "danger"}],
          hud_right={"top": "SAFE?", "value": "GO INSIDE", "tone": "ok"}),
    ]),

    ("THE DOUBLE-FLIP", 138, "hard_cut", "hard_cut", [
        B("sc_b12", 3.2, "You step toward her—and see wet muddy boots.",
          "staircase_muddy_boots", {
              "state": "step_and_boots_reveal",
              "captionYOffset": 52,
              "hudMidSwitch": {
                  "at": 0.44,
                  "hudCounters": [
                      {"label": "CLUE 2", "value": "MUDDY BOOTS", "tone": "danger"},
                      {"label": "CARPET", "value": "WET TRACKS", "tone": "danger"}
                  ],
                  "hudRightBadge": {"top": "THRESHOLD", "value": "DRIPPING", "tone": "danger"}
              }
          },
          pulse=138, hi="#FACC15", cam="crouch_peek", env="boots_floor",
          preset="moonlit_fog", shake=4, zoom=(1.0, 1.05),
          overlay=[{"type": "evidence_stamp", "text": "BOOTS: MUDDY", "x": 696, "y": 944, "scale": 0.66, "angleDeg": -3, "tone": "danger", "startProg": 0.44, "endProg": 1.0}],
          hud_counters=[{"label": "BEDROOM", "value": "SAFE?", "tone": "ok"}, {"label": "FLOOR", "value": "STEPPING", "tone": "info"}],
          hud_right={"top": "HALLWAY", "value": "RUG WET", "tone": "warn"}),

        B("sc_b13", 3.0, "She swore she never left bed.",
          "staircase_bedroom_door", {
              "state": "caught_freeze",
              "dangerPhase": False,
              "hudMidSwitch": {
                  "at": 0.42,
                  "hudCounters": [
                      {"label": "BEDROOM", "value": "LIED", "tone": "danger"},
                      {"label": "CLUE 2", "value": "MUDDY BOOTS", "tone": "danger"}
                  ],
                  "hudRightBadge": {"top": "UPSTAIRS", "value": "OUTSIDE?", "tone": "danger"}
              }
          },
          pulse=144, hi="#FF6B6B", cam="snap_zoom_scare", env="bedroom_door",
          preset="emergency_red", shake=5, zoom=(1.0, 1.06), audio_mode="hush_drop", dread=True,
          shots=[
              {"at": 0.0, "scene": "staircase_bedroom_door", "zoom": [1.0, 1.04], "shake": 4,
               "sceneProps": {"state": "caught_freeze", "dangerPhase": False}},
              {"at": 0.42, "scene": "staircase_bedroom_door", "zoom": [1.04, 1.08], "shake": 6,
               "sceneProps": {"state": "caught_freeze", "dangerPhase": True}}
          ],
          hud_counters=[{"label": "BEDROOM", "value": "CLAIM: BED", "tone": "warn"}, {"label": "CLUE 2", "value": "MUDDY BOOTS", "tone": "danger"}],
          hud_right={"top": "UPSTAIRS", "value": "SILENT", "tone": "warn"}),

        B("sc_b14", 3.2, "Behind her, the bedroom window hangs wide open.",
          "staircase_open_window", {
              "state": "wind_curtains_tracks",
              "hudMidSwitch": {
                  "at": 0.45,
                  "hudCounters": [
                      {"label": "WINDOW", "value": "WIDE OPEN", "tone": "danger"},
                      {"label": "TRACKS", "value": "FROM SILL", "tone": "danger"}
                  ],
                  "hudRightBadge": {"top": "STORM", "value": "CLIMBED IN?", "tone": "danger"}
              }
          },
          pulse=148, hi="#FF6B6B", cam="look_up_reveal", env="open_window",
          preset="emergency_red", shake=6, zoom=(1.0, 1.06), dread=True,
          hud_counters=[{"label": "WINDOW", "value": "CHECKING", "tone": "warn"}, {"label": "CLUE 2", "value": "MUDDY BOOTS", "tone": "danger"}],
          hud_right={"top": "BEDROOM", "value": "COLD WIND", "tone": "warn"}),

        B("sc_b15", 3.3, "Downstairs, the groceries drop. She starts climbing.",
          "staircase_kitchen_mom", {
              "state": "bag_drop_climb",
              "hudMidSwitch": {
                  "at": 0.30,
                  "hudCounters": [
                      {"label": "STAIRS", "value": "CLIMBING", "tone": "danger"},
                      {"label": "STATUS", "value": "BOTH LYING", "tone": "danger"}
                  ],
                  "hudRightBadge": {"top": "KITCHEN", "value": "BAG DROPPED", "tone": "danger"}
              }
          },
          pulse=154, hi="#FF6B6B", cam="dolly_zoom_vertigo", env="kitchen",
          preset="emergency_red", shake=6, zoom=(1.0, 1.06), audio_mode="hush_drop", dread=True,
          hud_counters=[{"label": "GROCERIES", "value": "DROPPING", "tone": "warn"}, {"label": "WINDOW", "value": "OPEN", "tone": "danger"}],
          hud_right={"top": "STAIRS", "value": "FOOTSTEPS", "tone": "danger"}),
    ]),

    ("50/50 STAIRCASE DILEMMA", 150, "hard_cut", "dilemma_hold", [
        B("sc_b16", 3.4, "Stairs left. Bedroom right. Choose fast.",
          "staircase_landing_view", {"variant": "split_standoff", "captionYOffset": 56},
          pulse=148, hi="#FACC15", cam="whip_pan_behind", env="landing",
          preset="sodium_hall", shake=2, zoom=(1.0, 1.05), dread=True,
          shots=[
              {"at": 0.0, "scene": "staircase_landing_view", "zoom": [1.0, 1.03], "shake": 2,
               "sceneProps": {"variant": "split_standoff", "splitPhase": 0, "captionYOffset": 56}},
              {"at": 0.50, "scene": "staircase_landing_view", "zoom": [1.03, 1.06], "shake": 2,
               "sceneProps": {"variant": "split_standoff", "splitPhase": 1, "captionYOffset": 56}}
          ],
          hud_counters=[{"label": "OPT A", "value": "STAIRS", "tone": "warn"}, {"label": "OPT B", "value": "BEDROOM", "tone": "danger"}],
          hud_right={"top": "DECIDE", "value": "NOW", "tone": "warn"}),

        B("sc_b17", 5.5, "Five seconds. A or B?",
          "staircase_dilemma_backdrop", {},
          pulse=144, hi="#FACC15", cam="slow_creep_push", env="dilemma",
          preset="emergency_red", shake=1, zoom=(1.0, 1.0), dread=True,
          hide_hud=True, hide_captions=True,
          overlay=[{
              "type": "dilemma_countdown",
              "topLabel": "WHO DO YOU RISK?",
              "seconds": 5,
              "left": {
                  "key": "A",
                  "icon": "stairs",
                  "title": "GO DOWN THE STAIRS",
                  "riskLabel": "STAIRS CLUES:",
                  "badges": ["✓ HER VOICE", "✗ CHAIN LOCKED", "✗ DODGED DOG TEST"]
              },
              "right": {
                  "key": "B",
                  "icon": "door",
                  "title": "STEP INTO BEDROOM",
                  "riskLabel": "BEDROOM CLUES:",
                  "badges": ["✓ KNEW \"BISCUIT\"", "✗ MUDDY BOOTS", "✗ WINDOW OPEN"]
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
    "droneGain": 0.14,
    "synthFallbackMode": "minimal_clean",
    "clips": {
        "1": {"droneFreqHz": 44},
        "2": {"droneFreqHz": 41},
        "3": {"droneFreqHz": 38},
        "4": {"droneFreqHz": 34},
        "5": {"droneFreqHz": 32}
    },
    "beds": [
        {
            "id": "amb_house_236am",
            "fromBeat": "sc_b01",
            "toBeat": "sc_b13",
            "gain": 0.54,
            "fadeInSec": 0.20,
            "fadeOutSec": 0.55,
            "loop": True,
            "fallbackPreset": "house_night_fridge",
            "soundPrompt": "2:36 AM quiet dark two-story suburban house interior room tone with faint low muffled kitchen refrigerator hum downstairs and soft distant midnight rain against window glass, restrained psychological horror stillness, no voices, no music"
        },
        {
            "id": "amb_bedroom_open_wind",
            "fromBeat": "sc_b14",
            "toBeat": "sc_b16",
            "leadInSec": 0.25,
            "gain": 0.56,
            "fadeInSec": 0.45,
            "fadeOutSec": 0.45,
            "loop": True,
            "fallbackPreset": "bedroom_wind_gust",
            "soundPrompt": "Midnight storm wind rushing softly through a wide-open second-floor bedroom window flapping sheer curtains in a dark quiet house with distant outdoor rain, eerie A24 psychological suspense, no voices, no music"
        },
        {
            "id": "amb_staircase_dilemma",
            "fromBeat": "sc_b17",
            "toBeat": "sc_b17",
            "leadInSec": 0.25,
            "gain": 0.44,
            "fadeInSec": 0.35,
            "fadeOutSec": 0.35,
            "loop": True,
            "fallbackPreset": "bedroom_wind_gust",
            "soundPrompt": "Cool midnight wind through an open upstairs window paired with restrained deep low-end psychological dread tension, no music, no voices"
        }
    ],
    "beatOverrides": {
        "sc_b13": {"audioMode": "hush_drop"},
        "sc_b15": {"audioMode": "hush_drop"}
    }
}

# ---- DIRECTOR 08B: DIEGETIC FOLEY & MOTIVATED SFX ----
FOLEY_08B = {
    "schemaVersion": "8.0",
    "cues": [
        {
            "id": "sfx_sc_b01_cold_boom",
            "beatId": "sc_b01",
            "offsetSec": 0.0,
            "durationSec": 0.78,
            "gain": 0.82,
            "fallbackSfx": "cold_open_boom",
            "motivation": "Instant 0.0s cold-paradox hook impact looking down the amber-lit stairwell at 2:36 AM",
            "soundPrompt": "Punchy deep cinematic thriller cold-open bass impact hit that stops viewers scrolling immediately, crisp dark sub drop, zero screech"
        },
        {
            "id": "sfx_sc_b02_door_creak",
            "beatId": "sc_b02",
            "offsetSec": 0.18,
            "durationSec": 1.35,
            "gain": 0.84,
            "fallbackSfx": "creak",
            "motivation": "Heavy wooden master bedroom door hinge slowly creaking open behind you in the dark hall",
            "soundPrompt": "Slow eerie interior wooden bedroom door hinge creaking ajar seven inches in a silent house at night, realistic close foley"
        },
        {
            "id": "sfx_sc_b03_dread_pulse",
            "beatId": "sc_b03",
            "offsetSec": 0.25,
            "durationSec": 1.25,
            "gain": 0.68,
            "fallbackSfx": "dread_sub_drop",
            "motivation": "Subtle psychological realization pulse as both voices trap you on the landing",
            "soundPrompt": "Subtle cold psychological thriller sub-bass drop beneath quiet midnight house stillness"
        },
        {
            "id": "sfx_sc_b05_chain_stamp",
            "beatId": "sc_b05",
            "offsetSec": 1.08,
            "durationSec": 0.65,
            "gain": 0.84,
            "fallbackSfx": "stamp_slam",
            "motivation": "Evidence stamp CHAIN: LOCKED slamming in exact sync as the taut brass security chain is exposed",
            "soundPrompt": "Crisp heavy forensic evidence stamp slam impact synchronized with a chilling reveal, punchy low thud with dry mechanical snap"
        },
        {
            "id": "sfx_sc_b05_chain_drop",
            "beatId": "sc_b05",
            "offsetSec": 1.12,
            "durationSec": 1.50,
            "gain": 0.76,
            "fallbackSfx": "dread_sub_drop",
            "motivation": "Cold low sub-bass drop proving nobody could have walked through the locked front door",
            "soundPrompt": "Restrained chilling A24 psychological horror low sub-bass drop inside a quiet house at night"
        },
        {
            "id": "sfx_sc_b06_heartbeat",
            "beatId": "sc_b06",
            "offsetSec": 0.14,
            "durationSec": 2.35,
            "gain": 0.84,
            "fallbackSfx": "heartbeat",
            "motivation": "Close muffled adrenaline heartbeat as Kitchen Mom stares straight up unblinkingly",
            "soundPrompt": "Deep muffled close-mic human adrenaline heartbeat thumping slowly inside a quiet dark hallway"
        },
        {
            "id": "sfx_sc_b08_step_creak",
            "beatId": "sc_b08",
            "offsetSec": 0.22,
            "durationSec": 0.85,
            "gain": 0.78,
            "fallbackSfx": "stair_creak_step",
            "motivation": "Oak landing floorboard softly groaning as you freeze in place before calling out the dog test",
            "soundPrompt": "Dry aged wooden staircase landing plank creaking once subtly under shifted foot weight in a silent house"
        },
        {
            "id": "sfx_sc_b09_silence_riser",
            "beatId": "sc_b09",
            "offsetSec": 0.35,
            "durationSec": 2.10,
            "gain": 0.64,
            "fallbackSfx": "riser",
            "motivation": "Tightening psychological silence pressure while Kitchen Mom stares blankly without answering",
            "soundPrompt": "Subtle dark low-end cinematic psychological tension pressure swell building quietly for two seconds, no harsh siren"
        },
        {
            "id": "sfx_sc_b10_dodge_drop",
            "beatId": "sc_b10",
            "offsetSec": 1.38,
            "durationSec": 0.80,
            "gain": 0.80,
            "fallbackSfx": "dread_sub_drop",
            "motivation": "Ominous low thud as Kitchen Mom deflects naming the family dog",
            "soundPrompt": "Subtle dark psychological thriller low sub drop marking an evasive lie"
        },
        {
            "id": "sfx_sc_b11_relief_step",
            "beatId": "sc_b11",
            "offsetSec": 1.88,
            "durationSec": 0.75,
            "gain": 0.72,
            "fallbackSfx": "stair_creak_step",
            "motivation": "Soft wooden floorboard step as you exhale and step toward Bedroom Mom after she says Biscuit",
            "soundPrompt": "Soft cautious socked footstep creaking lightly on an upstairs oak hallway plank"
        },
        {
            "id": "sfx_sc_b12_boots_stamp",
            "beatId": "sc_b12",
            "offsetSec": 1.41,
            "durationSec": 0.68,
            "gain": 0.86,
            "fallbackSfx": "stamp_slam",
            "motivation": "Evidence stamp BOOTS: MUDDY slamming right as the dripping wet rubber boots are exposed",
            "soundPrompt": "Heavy crisp forensic evidence stamp slam synchronized with a shocking visual clue reveal"
        },
        {
            "id": "sfx_sc_b12_boots_drip",
            "beatId": "sc_b12",
            "offsetSec": 1.46,
            "durationSec": 1.40,
            "gain": 0.76,
            "fallbackSfx": "dread_sub_drop",
            "motivation": "Sub-bass dread pulse as muddy rainwater drips onto the pale bedroom carpet",
            "soundPrompt": "Cold restrained A24 psychological horror low sub drop marking an impossible contradiction"
        },
        {
            "id": "sfx_sc_b13_lied_slam",
            "beatId": "sc_b13",
            "offsetSec": 1.26,
            "durationSec": 1.60,
            "gain": 0.90,
            "fallbackSfx": "cam4_dread_drop",
            "motivation": "Stomach-drop psychological slam as Bedroom Mom freezes completely when caught lying",
            "soundPrompt": "Bone-chilling A24 psychological horror low sub-bass stomach-drop reveal sting as a trusted parent freezes in silence"
        },
        {
            "id": "sfx_sc_b14_window_wind",
            "beatId": "sc_b14",
            "offsetSec": 0.12,
            "durationSec": 2.45,
            "gain": 0.86,
            "fallbackSfx": "curtain_wind_gust",
            "motivation": "Cold midnight storm wind gust sweeping inward through the wide-open bedroom window and whipping curtains",
            "soundPrompt": "Cool midnight wind gust surging inside through an open second-floor bedroom window snapping light sheer curtains in storm air"
        },
        {
            "id": "sfx_sc_b15_bag_drop",
            "beatId": "sc_b15",
            "offsetSec": 0.35,
            "durationSec": 0.92,
            "gain": 0.92,
            "fallbackSfx": "grocery_bag_drop",
            "motivation": "Brown paper grocery bag and milk jug tipping and slamming hard onto the kitchen tile floor (p=0.10..0.30)",
            "soundPrompt": "Heavy brown paper grocery bag rustling briefly and dropping with a dull plastic milk-jug thud onto a tiled kitchen floor"
        },
        {
            "id": "sfx_sc_b15_climb_step1",
            "beatId": "sc_b15",
            "offsetSec": 1.18,
            "durationSec": 0.72,
            "gain": 0.88,
            "fallbackSfx": "stair_creak_step",
            "motivation": "First heavy creaking wooden stair step as Kitchen Mom begins climbing toward you",
            "soundPrompt": "Deliberate heavy wooden stair tread creaking loudly from downstairs as someone climbs upward in a dark house"
        },
        {
            "id": "sfx_sc_b15_climb_step2",
            "beatId": "sc_b15",
            "offsetSec": 1.92,
            "durationSec": 0.78,
            "gain": 0.90,
            "fallbackSfx": "stair_creak_step",
            "motivation": "Second closer creaking stair step accelerating upward into the climax",
            "soundPrompt": "Closer urgent heavy wooden stair tread creak and muted heel thump moving up a quiet staircase"
        },
        {
            "id": "sfx_sc_b15_cold_sting",
            "beatId": "sc_b15",
            "offsetSec": 2.02,
            "durationSec": 1.25,
            "gain": 0.82,
            "fallbackSfx": "sting",
            "motivation": "Dark A24 horror sting synced to Kitchen Mom climbing with a chilling unblinking stare",
            "soundPrompt": "Restrained dark A24 low sub-bass horror reveal slam with hollow wooden staircase resonance, zero screech"
        },
        {
            "id": "sfx_sc_b16_choice_pulse",
            "beatId": "sc_b16",
            "offsetSec": 0.12,
            "durationSec": 2.7,
            "gain": 0.86,
            "fallbackSfx": "heartbeat",
            "motivation": "Urgent racing heartbeat framing stairs left vs cracked bedroom door right",
            "soundPrompt": "Urgent racing muffled heartbeat pounding inside a silent dark upstairs hallway"
        },
        {
            "id": "sfx_sc_b16_choice_riser",
            "beatId": "sc_b16",
            "offsetSec": 0.45,
            "durationSec": 2.90,
            "gain": 0.72,
            "fallbackSfx": "riser",
            "motivation": "Dark tension riser carrying cleanly from the split standoff into the 5-second countdown",
            "soundPrompt": "Escalating dark low-end psychological thriller tension riser swelling smoothly into a countdown choice"
        },
        {
            "id": "sfx_sc_b17_countdown",
            "beatId": "sc_b17",
            "offsetSec": 0.0,
            "durationSec": 5.5,
            "gain": 0.78,
            "fallbackSfx": "countdown_tick",
            "motivation": "5-second A/B survival dilemma stopwatch ticking 5..1 into heavy 0-second sub slam",
            "soundPrompt": "Five crisp steady mechanical stopwatch ticks one second apart building low cinematic bass tension and landing on a dark bass hit"
        }
    ]
}


def build():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    clip_arc, s_clips = [], []
    cam_beats, light_clips, light_beats, voice_dir = {}, {}, {}, {}

    vp_map = {
        "sc_b01": "Your mom calls you downstairs... for groceries!",
        "sc_b02": "Right as her bedroom door cracks open... BEHIND you!",
        "sc_b03": "One house. One mom. TWO voices calling you...",
        "sc_b04": "Honey, grab the milk! I just got home!",
        "sc_b05": "You glance at the front door... the chain's STILL locked!",
        "sc_b06": "Nobody walked inside — yet she's staring UP at you!",
        "sc_b07": "DON'T go down! I never left bed!",
        "sc_b08": "You freeze on the landing... test them both!",
        "sc_b09": "What did we name... our first dog?",
        "sc_b10": "Stop playing games, sweetheart... come down right now.",
        "sc_b11": "Biscuit! Hurry — get in and LOCK the door!",
        "sc_b12": "You step toward her — and see WET muddy boots!",
        "sc_b13": "She swore... she never left bed.",
        "sc_b14": "Behind her... the bedroom window hangs WIDE open!",
        "sc_b15": "Downstairs, the groceries DROP — she starts climbing!",
        "sc_b16": "Stairs LEFT — bedroom RIGHT — choose fast!",
        "sc_b17": "Five seconds! A... or B?!"
    }

    delivery_by_speaker = {
        "narrator": "High-energy, dramatic viral Shorts thriller storytelling — punchy staccato dynamics, vivid contrast, zero monotone",
        "kitchen_mom": "Warm affectionate mother calling up from downstairs — turns flat, cold, and commanding when deflecting",
        "bedroom_mom": "Hushed, trembling, terrified whisper through a cracked door — urgent protective panic"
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
                "text": b["text"], "visualNote": f"v8.5 2D Animated Vector {b['scene']}"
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
        "storyId": "staircase236",
        "storyLabel": "THE STAIRCASE (2:36 A.M.)",
        "storySubtitle": "v8.5 2D Animated Graphic-Novel Vector + Audio Directors",
        "hudUnitLabel": "LANDING",
        "preferredRenderMode": "2d",
        "preferredStalkerLook": "classic",
        "pacingMode": "snappy",
        "captionMode": "punch",
        "endingType": "dilemma_ab",
        "hudStyle": "minimal",
        "episodeNumber": 1,
        "episodeTitle": "THE STAIRCASE (2:36 A.M.)",
        "title": "The Staircase (2:36 A.M.)",
        "description": "Your mom calls you downstairs for groceries at 2:36 a.m. — right as her bedroom door cracks open behind you. The front door chain is still locked solid from the inside, the mom upstairs passes the dog test, and then you spot soaking muddy boots under her bathrobe and the bedroom window hanging wide open. A: Go Down the Stairs or B: Step Into Bedroom? #BehindTheLatch #HorrorStory #PsychologicalHorror",
        "mode": "cliffhanger",
        "clockStart": [2, 36, 0],
        "look": {
            "style": "2D Animated Graphic-Novel Vector + v8.5 Audio Directors",
            "bgHex": "#060b14",
            "accentHex": "#ef4444",
            "captionColor": "#FFFFFF",
            "highlightHex": "#FACC15",
            "vignetteStrength": 0.52,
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
    }
    for name, payload in files.items():
        (OUT_DIR / name).write_text(json.dumps(payload, indent=2), encoding="utf-8")

    total_beats = sum(len(c[4]) for c in CLIPS)
    total_words = sum(len(b["text"].split()) for c in CLIPS for b in c[4])
    total_dur = sum(b["dur"] for c in CLIPS for b in c[4])
    print(
        f"Generated {len(files)} v8.5 director layers -> {OUT_DIR} "
        f"({total_beats} beats, {total_words} words, {total_dur:.1f}s, "
        f"{len(AMBIENCE_08A['beds'])} ambience beds, {len(FOLEY_08B['cues'])} motivated foley cues)"
    )


if __name__ == "__main__":
    build()
