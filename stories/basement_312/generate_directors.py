#!/usr/bin/env python3
"""
9-Director Generator for Behind The Latch v8.7.0 Standalone Pure 2D Vector Short:
  THE BASEMENT DOOR (3:12 A.M.) — Schema v4.0 Intimate Domestic Cold-Paradox 50/50 Dilemma
Generates stories/basement_312/ep1/01_series_bible.json .. 08a_ambience.json + 08b_foley_sfx.json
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
            "id": "basement_dad",
            "name": "DAD (BASEMENT)",
            "role": "antagonist",
            "voiceSlot": "stalker",
            "voiceFilter": "door_muffle",
            "elevenLabsPersona": "Weathered late-40s father pounding urgently from behind a bolted wooden cellar door, shifting flat, cold, and commanding when pressed about a childhood memory",
            "elevenLabsSettings": {
                "stability": 0.34,
                "similarity_boost": 0.78,
                "style": 0.62,
                "speed": 1.04,
                "use_speaker_boost": True
            },
            "appearance": {
                "skinTone": "#cfa287",
                "hairStyle": "short_grey_flecked",
                "hairColor": "#352c27",
                "outfitType": "flannel",
                "outfitColor": "#7a2626",
                "expression": "stare",
                "accessory": "none",
                "eyeBags": True,
                "bloodshot": True,
                "irisHex": "#8eb4b2",
                "stalkerLook": "classic"
            }
        },
        {
            "id": "patio_dad",
            "name": "DAD (PATIO)",
            "role": "supporting",
            "voiceSlot": "caller",
            "voiceFilter": "clean",
            "elevenLabsPersona": "Breathless, rain-soaked late-40s father shining a flashlight through a back sliding glass patio door at 3:12 AM, urgently pleading to be let inside",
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
        "kitchen": {"type": "corridor", "label": "Dark Storm-Lit Kitchen — Between Cellar Door & Patio Glass"},
        "cellar_door": {"type": "threshold_peephole", "label": "Bolted Wooden Basement Door — Heavy Brass Slide-Bolt"},
        "keyhole": {"type": "threshold_peephole", "label": "Basement Door Crack / Keyhole — Warm Bulb Glare"},
        "breaker_box": {"type": "small_room", "label": "Kitchen Wall — Open Steel Electrical Breaker Panel"},
        "patio_glass": {"type": "threshold_peephole", "label": "Aluminum Sliding Glass Patio Door — Rain-Streaked Porch"},
        "driveway": {"type": "corridor", "label": "Floodlit Back Porch & Empty Gravel Driveway"},
        "patio_latch": {"type": "threshold_peephole", "label": "Aluminum Patio Door Edge — Latch & Metal Shim"},
        "dilemma": {"type": "threshold_peephole", "label": "Split Amber Basement Door vs Crimson Rain Patio"}
    }
}


def B(bid, dur, text, scene, props, pulse=116, hi="#FACC15",
      speaker="narrator", speaker_tag="", cam="slow_creep_push", env="kitchen",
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
        B("bd_b01", 2.3, "Your dad bangs on the locked basement door.",
          "basement_cellar_door", {"state": "pounding_wide"},
          pulse=116, hi="#FACC15", cam="snap_zoom_scare", env="cellar_door",
          preset="sodium_hall", shake=4, zoom=(1.0, 1.05),
          shots=[
              {"at": 0.0, "scene": "basement_cellar_door", "zoom": [1.0, 1.05], "shake": 4,
               "sceneProps": {"state": "pounding_wide"}},
              {"at": 0.62, "scene": "basement_keyhole_face", "zoom": [1.0, 1.06], "shake": 2,
               "sceneProps": {"state": "crack_glimpse"}}
          ],
          hud_counters=[{"label": "CALLER", "value": "DAD", "tone": "warn"}, {"label": "ROOM", "value": "BASEMENT", "tone": "info"}],
          hud_right={"top": "CELLAR", "value": "LOCKED", "tone": "warn"}),

        B("bd_b02", 2.8, "Right as a flashlight hits your back patio.",
          "basement_patio_glass", {
              "state": "flashlight_sweep",
              "hudMidSwitch": {
                  "at": 0.36,
                  "hudCounters": [{"label": "PATIO", "value": "BEAM ON GLASS", "tone": "danger"}, {"label": "SUSPECTS", "value": "2", "tone": "danger"}],
                  "hudRightBadge": {"top": "PATIO", "value": "ARRIVED", "tone": "danger"}
              }
          },
          pulse=122, hi="#38BDF8", cam="whip_pan_behind", env="patio_glass",
          preset="moonlit_fog", shake=3, zoom=(1.0, 1.06),
          hud_counters=[{"label": "PATIO", "value": "SCANNING", "tone": "warn"}, {"label": "SUSPECTS", "value": "1", "tone": "info"}],
          hud_right={"top": "PATIO", "value": "DARK", "tone": "warn"}),

        B("bd_b03", 2.6, "One house. One dad. Both begging inside.",
          "basement_kitchen_ots", {"variant": "ots_split"},
          pulse=124, hi="#FF6B6B", cam="handheld_walk", env="kitchen",
          preset="sodium_hall", shake=2, zoom=(1.0, 1.05),
          hud_counters=[{"label": "SUSPECTS", "value": "2", "tone": "danger"}, {"label": "VOICES", "value": "2", "tone": "danger"}],
          hud_right={"top": "KITCHEN", "value": "2 VOICES", "tone": "warn"}),
    ]),

    ("CLUE 1: POWER IS ON", 124, "hard_cut", "hard_cut", [
        B("bd_b04", 2.9, "Let me out! The power's dead down here!",
          "basement_keyhole_face", {"state": "pleading_dark", "captionYOffset": 36},
          pulse=120, hi="#FACC15", speaker="basement_dad", speaker_tag="DAD (BASEMENT)",
          cam="slow_creep_push", env="keyhole", preset="sodium_hall",
          shake=1, zoom=(1.0, 1.05),
          hud_counters=[{"label": "BASEMENT", "value": "BEGGING", "tone": "warn"}, {"label": "CLAIM", "value": "POWER DEAD", "tone": "info"}],
          hud_right={"top": "CELLAR", "value": "DAD", "tone": "warn"}),

        B("bd_b05", 3.1, "You check the breaker box. Basement power's on.",
          "basement_breaker_macro", {
              "state": "panel_green_on",
              "captionYOffset": 68,
              "hudMidSwitch": {
                  "at": 0.36,
                  "hudCounters": [
                      {"label": "CLUE 1", "value": "POWER ON", "tone": "danger"},
                      {"label": "BREAKER", "value": "GREEN", "tone": "danger"}
                  ],
                  "hudRightBadge": {"top": "PANEL", "value": "ACTIVE", "tone": "danger"}
              }
          },
          pulse=128, hi="#FF6B6B", cam="crouch_peek", env="breaker_box",
          preset="sodium_hall", shake=3, zoom=(1.0, 1.05),
          overlay=[{"type": "evidence_stamp", "text": "POWER: ON", "x": 704, "y": 944, "scale": 0.66, "angleDeg": -3, "tone": "danger", "startProg": 0.36, "endProg": 0.65}],
          shots=[
              {"at": 0.0, "scene": "basement_breaker_macro", "zoom": [1.0, 1.05], "shake": 3,
               "sceneProps": {"state": "panel_green_on", "captionYOffset": 68}},
              {"at": 0.66, "scene": "basement_cellar_door", "zoom": [1.0, 1.06], "shake": 2,
               "sceneProps": {"state": "bright_seam_macro", "captionYOffset": 68}}
          ],
          hud_counters=[{"label": "BREAKER", "value": "CHECKING", "tone": "warn"}, {"label": "CLAIM", "value": "POWER DEAD", "tone": "info"}],
          hud_right={"top": "PANEL", "value": "OPEN", "tone": "warn"}),

        B("bd_b06", 2.9, "The bulb's blazing bright. Why claim it's dark?",
          "basement_keyhole_face", {"state": "unblinking_glare", "captionYOffset": 44},
          pulse=132, hi="#FF6B6B", cam="dolly_zoom_vertigo", env="keyhole",
          preset="sodium_hall", shake=2, zoom=(1.0, 1.07), dread=True,
          hud_counters=[{"label": "CLUE 1", "value": "POWER ON", "tone": "danger"}, {"label": "BULB", "value": "LIT BRIGHT", "tone": "danger"}],
          hud_right={"top": "CELLAR", "value": "LYING?", "tone": "danger"}),

        B("bd_b07", 2.9, "Don't unbolt it! I just parked the truck!",
          "basement_patio_glass", {"state": "pleading_porch", "captionYOffset": 36},
          pulse=126, hi="#38BDF8", speaker="patio_dad", speaker_tag="DAD (PATIO)",
          cam="handheld_walk", env="patio_glass", preset="moonlit_fog",
          shake=2, zoom=(1.0, 1.05),
          hud_counters=[{"label": "PATIO", "value": "PLEADING", "tone": "info"}, {"label": "CLAIM", "value": "PARKED TRUCK", "tone": "info"}],
          hud_right={"top": "PORCH", "value": "RAINING", "tone": "info"}),
    ]),

    ("THE TOOTH TEST", 130, "hard_cut", "hard_cut", [
        B("bd_b08", 2.5, "Your hand freezes on the latch. Test them.",
          "basement_kitchen_ots", {"variant": "ots_hand_on_latch"},
          pulse=130, hi="#FACC15", cam="slow_creep_push", env="kitchen",
          preset="sodium_hall", shake=2, zoom=(1.0, 1.05),
          hud_counters=[{"label": "SUSPECTS", "value": "2", "tone": "danger"}, {"label": "TEST", "value": "READY", "tone": "warn"}],
          hud_right={"top": "KITCHEN", "value": "FROZEN", "tone": "warn"}),

        B("bd_b09", 2.6, "Where did I chip my front tooth?",
          "basement_kitchen_ots", {"variant": "ots_shout_test"},
          pulse=132, hi="#FACC15", cam="look_up_reveal", env="kitchen",
          preset="sodium_hall", shake=2, zoom=(1.0, 1.05),
          shots=[
              {"at": 0.0, "scene": "basement_kitchen_ots", "zoom": [1.0, 1.05], "shake": 2,
               "sceneProps": {"variant": "ots_shout_test"}},
              {"at": 0.50, "scene": "basement_keyhole_face", "zoom": [1.0, 1.06], "shake": 2,
               "sceneProps": {"state": "listening_freeze"}}
          ],
          hud_counters=[{"label": "TEST", "value": "TOOTH?", "tone": "warn"}, {"label": "SUSPECTS", "value": "2", "tone": "danger"}],
          hud_right={"top": "CELLAR", "value": "SILENT", "tone": "warn"}),

        B("bd_b10", 3.0, "Quit stalling! Unbolt this door right now!",
          "basement_cellar_door", {
              "state": "slam_rattle",
              "captionYOffset": 52,
              "hudMidSwitch": {
                  "at": 0.45,
                  "hudCounters": [
                      {"label": "BASEMENT", "value": "DODGED", "tone": "danger"},
                      {"label": "CLUE 1", "value": "POWER ON", "tone": "danger"}
                  ],
                  "hudRightBadge": {"top": "CELLAR", "value": "EVADED", "tone": "danger"}
              }
          },
          pulse=136, hi="#FF6B6B", speaker="basement_dad", speaker_tag="DAD (BASEMENT)",
          cam="driver_mirror_peek", env="cellar_door", preset="emergency_red",
          shake=5, zoom=(1.0, 1.06),
          hud_counters=[{"label": "BASEMENT", "value": "SHAKING", "tone": "warn"}, {"label": "CLUE 1", "value": "POWER ON", "tone": "danger"}],
          hud_right={"top": "CELLAR", "value": "DEFLECTING", "tone": "warn"}),

        B("bd_b11", 3.0, "Lake dock! Fourth of July! Let me in!",
          "basement_patio_glass", {"state": "passed_relief", "captionYOffset": 40},
          pulse=122, hi="#22C55E", speaker="patio_dad", speaker_tag="DAD (PATIO)",
          cam="crouch_peek", env="patio_glass", preset="moonlit_fog",
          shake=2, zoom=(1.0, 1.05),
          shots=[
              {"at": 0.0, "scene": "basement_patio_glass", "zoom": [1.0, 1.05], "shake": 2,
               "sceneProps": {"state": "passed_relief", "captionYOffset": 40}},
              {"at": 0.62, "scene": "basement_kitchen_ots", "zoom": [1.0, 1.05], "shake": 2, "speakerTag": "DAD (PATIO)",
               "sceneProps": {"variant": "ots_step_patio", "captionYOffset": 40}}
          ],
          hud_counters=[{"label": "PATIO", "value": "PASSED", "tone": "ok"}, {"label": "BASEMENT", "value": "DODGED", "tone": "danger"}],
          hud_right={"top": "TEST", "value": "PASSED", "tone": "ok"}),
    ]),

    ("THE DOUBLE-FLIP", 138, "hard_cut", "hard_cut", [
        B("bd_b12", 3.2, "You reach the glass—and check the driveway.",
          "basement_driveway_macro", {
              "state": "empty_drive_reveal",
              "captionYOffset": 54,
              "hudMidSwitch": {
                  "at": 0.44,
                  "hudCounters": [
                      {"label": "CLUE 2", "value": "NO TRUCK", "tone": "danger"},
                      {"label": "DRIVEWAY", "value": "EMPTY", "tone": "danger"}
                  ],
                  "hudRightBadge": {"top": "DRIVEWAY", "value": "ZERO LIGHTS", "tone": "danger"}
              }
          },
          pulse=138, hi="#FACC15", cam="crouch_peek", env="driveway",
          preset="moonlit_fog", shake=4, zoom=(1.0, 1.05),
          overlay=[{"type": "evidence_stamp", "text": "NO TRUCK", "x": 704, "y": 944, "scale": 0.66, "angleDeg": -3, "tone": "danger", "startProg": 0.44, "endProg": 1.0}],
          hud_counters=[{"label": "PATIO", "value": "CHECKING", "tone": "ok"}, {"label": "CLAIM", "value": "TRUCK?", "tone": "info"}],
          hud_right={"top": "DRIVEWAY", "value": "LOOKING", "tone": "warn"}),

        B("bd_b13", 3.0, "No truck. No headlights. Yet he stares straight through.",
          "basement_patio_glass", {
              "state": "caught_cold",
              "dangerPhase": False,
              "hudMidSwitch": {
                  "at": 0.42,
                  "hudCounters": [
                      {"label": "PATIO", "value": "LIED", "tone": "danger"},
                      {"label": "CLUE 2", "value": "NO TRUCK", "tone": "danger"}
                  ],
                  "hudRightBadge": {"top": "OUTSIDE", "value": "STAGED?", "tone": "danger"}
              }
          },
          pulse=144, hi="#FF6B6B", cam="snap_zoom_scare", env="patio_glass",
          preset="emergency_red", shake=5, zoom=(1.0, 1.06), audio_mode="hush_drop", dread=True,
          shots=[
              {"at": 0.0, "scene": "basement_patio_glass", "zoom": [1.0, 1.04], "shake": 4,
               "sceneProps": {"state": "caught_cold", "dangerPhase": False}},
              {"at": 0.42, "scene": "basement_patio_glass", "zoom": [1.04, 1.08], "shake": 6,
               "sceneProps": {"state": "caught_cold", "dangerPhase": True}}
          ],
          hud_counters=[{"label": "TRUCK", "value": "MISSING", "tone": "danger"}, {"label": "GAZE", "value": "FROZEN", "tone": "warn"}],
          hud_right={"top": "PATIO", "value": "UNBLINKING", "tone": "warn"}),

        B("bd_b14", 3.1, "Outside the glass, he pops the patio latch.",
          "basement_patio_latch_macro", {
              "state": "shim_pry_open",
              "hudMidSwitch": {
                  "at": 0.46,
                  "hudCounters": [
                      {"label": "PATIO", "value": "UNLOCKED", "tone": "danger"},
                      {"label": "SHIM", "value": "INSIDE", "tone": "danger"}
                  ],
                  "hudRightBadge": {"top": "LATCH", "value": "PRIED OPEN", "tone": "danger"}
              }
          },
          pulse=148, hi="#FF6B6B", cam="look_up_reveal", env="patio_latch",
          preset="emergency_red", shake=6, zoom=(1.0, 1.06), dread=True,
          hud_counters=[{"label": "LATCH", "value": "SLIPPING", "tone": "warn"}, {"label": "CLUE 2", "value": "NO TRUCK", "tone": "danger"}],
          hud_right={"top": "GLASS", "value": "PRYING", "tone": "warn"}),

        B("bd_b15", 3.4, "Behind you, the cellar bolt scrapes open alone.",
          "basement_cellar_door", {
              "state": "bolt_sliding_open",
              "hudMidSwitch": {
                  "at": 0.30,
                  "hudCounters": [
                      {"label": "CELLAR", "value": "OPENING", "tone": "danger"},
                      {"label": "STATUS", "value": "BOTH LYING", "tone": "danger"}
                  ],
                  "hudRightBadge": {"top": "BASEMENT", "value": "UNBOLTED", "tone": "danger"}
              }
          },
          pulse=154, hi="#FF6B6B", cam="dolly_zoom_vertigo", env="cellar_door",
          preset="emergency_red", shake=6, zoom=(1.0, 1.06), audio_mode="hush_drop", dread=True,
          hud_counters=[{"label": "BOLT", "value": "SCRAPING", "tone": "warn"}, {"label": "PATIO", "value": "UNLOCKED", "tone": "danger"}],
          hud_right={"top": "CELLAR", "value": "AJAR", "tone": "danger"}),
    ]),

    ("50/50 BASEMENT DILEMMA", 150, "hard_cut", "dilemma_hold", [
        B("bd_b16", 3.4, "Basement left. Patio right. Pick your dad.",
          "basement_kitchen_ots", {"variant": "split_standoff", "captionYOffset": 56},
          pulse=148, hi="#FACC15", cam="whip_pan_behind", env="kitchen",
          preset="sodium_hall", shake=2, zoom=(1.0, 1.05), dread=True,
          shots=[
              {"at": 0.0, "scene": "basement_kitchen_ots", "zoom": [1.0, 1.03], "shake": 2,
               "sceneProps": {"variant": "split_standoff", "splitPhase": 0, "captionYOffset": 56}},
              {"at": 0.50, "scene": "basement_kitchen_ots", "zoom": [1.03, 1.06], "shake": 2,
               "sceneProps": {"variant": "split_standoff", "splitPhase": 1, "captionYOffset": 56}}
          ],
          hud_counters=[{"label": "OPT A", "value": "BASEMENT", "tone": "warn"}, {"label": "OPT B", "value": "PATIO", "tone": "info"}],
          hud_right={"top": "DECIDE", "value": "NOW", "tone": "warn"}),

        B("bd_b17", 5.5, "Five seconds. A or B?",
          "basement_dilemma_backdrop", {},
          pulse=144, hi="#FACC15", cam="slow_creep_push", env="dilemma",
          preset="emergency_red", shake=1, zoom=(1.0, 1.0), dread=True,
          hide_hud=True, hide_captions=True,
          overlay=[{
              "type": "dilemma_countdown",
              "topLabel": "WHO DO YOU LET IN?",
              "seconds": 5,
              "left": {
                  "key": "A",
                  "icon": "bulb",
                  "title": "UNBOLT THE BASEMENT",
                  "riskLabel": "BASEMENT CLUES:",
                  "badges": ["✓ ALREADY INSIDE", "✗ POWER WAS ON", "✗ DODGED TOOTH TEST"]
              },
              "right": {
                  "key": "B",
                  "icon": "door",
                  "title": "OPEN THE PATIO",
                  "riskLabel": "PATIO CLUES:",
                  "badges": ["✓ KNEW \"LAKE DOCK\"", "✗ NO TRUCK OUTSIDE", "✗ PRIED THE LATCH"]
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
            "id": "amb_kitchen_storm",
            "fromBeat": "bd_b01",
            "toBeat": "bd_b11",
            "gain": 0.54,
            "fadeInSec": 0.20,
            "fadeOutSec": 0.35,
            "loop": True,
            "fallbackPreset": "kitchen_storm_hum",
            "soundPrompt": "3:12 AM dark quiet suburban kitchen with soft warm refrigerator hum and gentle distant storm rain pattering behind a glass patio door, restrained psychological thriller tension, no voices, no music"
        },
        {
            "id": "amb_cellar_dread",
            "fromBeat": "bd_b12",
            "toBeat": "bd_b16",
            "leadInSec": 0.20,
            "gain": 0.56,
            "fadeInSec": 0.35,
            "fadeOutSec": 0.40,
            "loop": True,
            "fallbackPreset": "cellar_dread_rain",
            "soundPrompt": "Quiet midnight kitchen air pressure and muffled heavy outdoor rain on sliding glass paired with low eerie wooden cellar resonance, no voices, no music"
        },
        {
            "id": "amb_basement_dilemma",
            "fromBeat": "bd_b17",
            "toBeat": "bd_b17",
            "leadInSec": 0.20,
            "gain": 0.44,
            "fadeInSec": 0.35,
            "fadeOutSec": 0.35,
            "loop": True,
            "fallbackPreset": "cellar_dread_rain",
            "soundPrompt": "Distant muffled rain on glass paired with restrained low psychological dread tension, no music, no voices"
        }
    ],
    "beatOverrides": {
        "bd_b13": {"audioMode": "hush_drop"},
        "bd_b15": {"audioMode": "hush_drop"}
    }
}

# ---- DIRECTOR 08B: DIEGETIC FOLEY & MOTIVATED SFX ----
FOLEY_08B = {
    "schemaVersion": "8.0",
    "cues": [
        {
            "id": "sfx_bd_b01_cold_boom",
            "beatId": "bd_b01",
            "offsetSec": 0.0,
            "durationSec": 0.78,
            "gain": 0.82,
            "fallbackSfx": "cold_open_boom",
            "motivation": "Instant 0.0s cold-paradox bass hit as the basement door shakes",
            "soundPrompt": "Punchy deep cinematic thriller cold-open bass impact hit, crisp dark sub drop, zero screech"
        },
        {
            "id": "sfx_bd_b01_pound",
            "beatId": "bd_b01",
            "offsetSec": 0.24,
            "durationSec": 1.05,
            "gain": 0.86,
            "fallbackSfx": "cellar_door_pound",
            "motivation": "Heavy muffled fist pounding on a bolted hollow wooden cellar door",
            "soundPrompt": "Three urgent heavy muffled fist pounds against a locked wooden basement door at night"
        },
        {
            "id": "sfx_bd_b02_beam_drop",
            "beatId": "bd_b02",
            "offsetSec": 0.90,
            "durationSec": 1.15,
            "gain": 0.72,
            "fallbackSfx": "dread_sub_drop",
            "motivation": "Cold pulse right as the blinding flashlight beam sweeps the back patio glass",
            "soundPrompt": "Subtle cold psychological thriller sub-bass drop in a quiet kitchen"
        },
        {
            "id": "sfx_bd_b03_voices_pulse",
            "beatId": "bd_b03",
            "offsetSec": 0.25,
            "durationSec": 1.25,
            "gain": 0.68,
            "fallbackSfx": "dread_sub_drop",
            "motivation": "Realization pulse framing both voices begging inside",
            "soundPrompt": "Subtle dark thriller sub-bass swell between distant storm rain"
        },
        {
            "id": "sfx_bd_b05_breaker_clack",
            "beatId": "bd_b05",
            "offsetSec": 0.14,
            "durationSec": 0.72,
            "gain": 0.84,
            "fallbackSfx": "breaker_panel_clack",
            "motivation": "Sheet-metal electrical breaker cabinet swinging open with crisp magnetic latch snap",
            "soundPrompt": "Crisp metal electrical breaker panel door unlatching and swinging open against a kitchen wall"
        },
        {
            "id": "sfx_bd_b05_stamp",
            "beatId": "bd_b05",
            "offsetSec": 1.12,
            "durationSec": 0.65,
            "gain": 0.86,
            "fallbackSfx": "stamp_slam",
            "motivation": "Evidence stamp POWER: ON slamming on the glowing green basement circuit breaker",
            "soundPrompt": "Crisp heavy forensic evidence stamp slam impact, punchy low thud with dry mechanical snap"
        },
        {
            "id": "sfx_bd_b05_drop",
            "beatId": "bd_b05",
            "offsetSec": 1.18,
            "durationSec": 1.45,
            "gain": 0.76,
            "fallbackSfx": "dread_sub_drop",
            "motivation": "Low sub-bass drop confirming basement power was never out",
            "soundPrompt": "Restrained chilling psychological horror low sub-bass drop"
        },
        {
            "id": "sfx_bd_b06_heartbeat",
            "beatId": "bd_b06",
            "offsetSec": 0.14,
            "durationSec": 2.35,
            "gain": 0.84,
            "fallbackSfx": "heartbeat",
            "motivation": "Close muffled adrenaline heartbeat as Dad stares up from the blazing lit cellar",
            "soundPrompt": "Deep muffled close-mic human adrenaline heartbeat thumping slowly inside a quiet dark kitchen"
        },
        {
            "id": "sfx_bd_b09_shout_echo",
            "beatId": "bd_b09",
            "offsetSec": 0.14,
            "durationSec": 0.90,
            "gain": 0.72,
            "fallbackSfx": "dread_sub_drop",
            "motivation": "Low kitchen resonance thud anchoring visual shout waves",
            "soundPrompt": "Subtle hollow kitchen acoustic thud synced to a tense shouted question"
        },
        {
            "id": "sfx_bd_b09_silence_riser",
            "beatId": "bd_b09",
            "offsetSec": 0.35,
            "durationSec": 1.95,
            "gain": 0.64,
            "fallbackSfx": "riser",
            "motivation": "Tightening psychological silence while Basement Dad goes quiet",
            "soundPrompt": "Subtle dark low-end cinematic psychological tension pressure swell"
        },
        {
            "id": "sfx_bd_b10_pound",
            "beatId": "bd_b10",
            "offsetSec": 0.16,
            "durationSec": 1.15,
            "gain": 0.90,
            "fallbackSfx": "cellar_door_pound",
            "motivation": "Violent fist pounding shaking the wooden cellar door and slide-bolt",
            "soundPrompt": "Heavy aggressive fists slamming a bolted wooden basement door rattling metal hardware"
        },
        {
            "id": "sfx_bd_b10_dodge_drop",
            "beatId": "bd_b10",
            "offsetSec": 1.38,
            "durationSec": 0.85,
            "gain": 0.80,
            "fallbackSfx": "dread_sub_drop",
            "motivation": "Ominous low thud marking Basement Dad dodging the tooth test",
            "soundPrompt": "Subtle dark psychological thriller low sub drop marking an evasive lie"
        },
        {
            "id": "sfx_bd_b12_stamp",
            "beatId": "bd_b12",
            "offsetSec": 1.41,
            "durationSec": 0.68,
            "gain": 0.86,
            "fallbackSfx": "stamp_slam",
            "motivation": "Evidence stamp NO TRUCK slamming over the empty rain-swept driveway",
            "soundPrompt": "Heavy crisp forensic evidence stamp slam synchronized with an empty driveway reveal"
        },
        {
            "id": "sfx_bd_b12_drop",
            "beatId": "bd_b12",
            "offsetSec": 1.46,
            "durationSec": 1.40,
            "gain": 0.76,
            "fallbackSfx": "dread_sub_drop",
            "motivation": "Cold sub-bass pulse proving no truck ever pulled into the driveway",
            "soundPrompt": "Cold restrained psychological horror low sub drop"
        },
        {
            "id": "sfx_bd_b13_lied_slam",
            "beatId": "bd_b13",
            "offsetSec": 1.26,
            "durationSec": 1.60,
            "gain": 0.90,
            "fallbackSfx": "cam4_dread_drop",
            "motivation": "Stomach-drop psychological slam as Patio Dad freezes completely unblinking",
            "soundPrompt": "Bone-chilling low sub-bass stomach-drop reveal sting"
        },
        {
            "id": "sfx_bd_b14_shim_pry",
            "beatId": "bd_b14",
            "offsetSec": 1.15,
            "durationSec": 0.95,
            "gain": 0.92,
            "fallbackSfx": "patio_latch_pry",
            "motivation": "Thin silver shim scraping aluminum track and popping the patio latch open",
            "soundPrompt": "Sharp thin steel shim scraping an aluminum sliding door frame and snapping a hook latch unlocked"
        },
        {
            "id": "sfx_bd_b15_bolt_scrape",
            "beatId": "bd_b15",
            "offsetSec": 0.70,
            "durationSec": 0.85,
            "gain": 0.92,
            "fallbackSfx": "bolt_latch",
            "motivation": "Heavy brass basement slide-bolt scraping backward all by itself",
            "soundPrompt": "Heavy metal sliding barrel bolt scraping slowly unlocked on a thick wooden basement door"
        },
        {
            "id": "sfx_bd_b15_creak",
            "beatId": "bd_b15",
            "offsetSec": 1.42,
            "durationSec": 1.35,
            "gain": 0.88,
            "fallbackSfx": "creak",
            "motivation": "Wooden cellar door slowly creaking ajar into warm golden light",
            "soundPrompt": "Slow eerie aged wooden basement door hinge creaking open into a quiet dark kitchen"
        },
        {
            "id": "sfx_bd_b15_cold_sting",
            "beatId": "bd_b15",
            "offsetSec": 2.08,
            "durationSec": 1.25,
            "gain": 0.82,
            "fallbackSfx": "sting",
            "motivation": "Dark horror sting synced to Basement Dad standing inside the open golden doorway",
            "soundPrompt": "Restrained dark low sub-bass horror reveal slam, zero screech"
        },
        {
            "id": "sfx_bd_b16_choice_pulse",
            "beatId": "bd_b16",
            "offsetSec": 0.12,
            "durationSec": 2.7,
            "gain": 0.86,
            "fallbackSfx": "heartbeat",
            "motivation": "Urgent racing heartbeat framing basement door left vs glass patio right",
            "soundPrompt": "Urgent racing muffled heartbeat pounding inside a silent dark kitchen"
        },
        {
            "id": "sfx_bd_b16_choice_riser",
            "beatId": "bd_b16",
            "offsetSec": 0.45,
            "durationSec": 2.90,
            "gain": 0.72,
            "fallbackSfx": "riser",
            "motivation": "Dark tension riser carrying cleanly from split standoff into 5-second countdown",
            "soundPrompt": "Escalating dark low-end psychological thriller tension riser"
        },
        {
            "id": "sfx_bd_b17_countdown",
            "beatId": "bd_b17",
            "offsetSec": 0.0,
            "durationSec": 5.5,
            "gain": 0.78,
            "fallbackSfx": "countdown_tick",
            "motivation": "5-second A/B survival dilemma stopwatch ticking 5..1 into heavy 0-second sub slam",
            "soundPrompt": "Five crisp steady mechanical stopwatch ticks one second apart landing on a dark bass hit"
        }
    ]
}


def build():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    clip_arc, s_clips = [], []
    cam_beats, light_clips, light_beats, voice_dir = {}, {}, {}, {}

    vp_map = {
        "bd_b01": "Your dad bangs... on the locked basement door!",
        "bd_b02": "Right as a flashlight hits... your back patio!",
        "bd_b03": "One house. One dad. BOTH begging inside!",
        "bd_b04": "Let me out! The power's dead down here!",
        "bd_b05": "You check the breaker box... basement power's ON!",
        "bd_b06": "The bulb's blazing bright — why claim it's dark?",
        "bd_b07": "DON'T unbolt it! I just parked the truck!",
        "bd_b08": "Your hand freezes on the latch... test them!",
        "bd_b09": "Where did I chip... my front tooth?",
        "bd_b10": "Quit stalling! Unbolt this door RIGHT now!",
        "bd_b11": "Lake dock! Fourth of July! Let me in!",
        "bd_b12": "You reach the glass — and check the driveway!",
        "bd_b13": "NO truck. NO headlights. Yet he stares straight through.",
        "bd_b14": "Outside the glass — he pops the patio latch!",
        "bd_b15": "Behind you... the cellar bolt scrapes OPEN alone!",
        "bd_b16": "Basement LEFT — patio RIGHT — pick your dad!",
        "bd_b17": "Five seconds! A... or B?!"
    }

    delivery_by_speaker = {
        "narrator": "High-energy, dramatic viral Shorts thriller storytelling — punchy staccato dynamics, vivid contrast, zero monotone",
        "basement_dad": "Weathered father pounding urgently from behind a locked basement door — shifts cold and demanding when deflecting",
        "patio_dad": "Breathless, storm-soaked father urgently pleading through a glass patio door"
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
                "text": b["text"], "visualNote": f"v8.7 2D Animated Vector {b['scene']}"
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
        "storyId": "basement312",
        "storyLabel": "THE BASEMENT DOOR (3:12 A.M.)",
        "storySubtitle": "v8.7 2D Animated Graphic-Novel Vector + Audio Directors",
        "hudUnitLabel": "KITCHEN",
        "preferredRenderMode": "2d",
        "preferredStalkerLook": "classic",
        "pacingMode": "snappy",
        "captionMode": "punch",
        "endingType": "dilemma_ab",
        "hudStyle": "minimal",
        "episodeNumber": 1,
        "episodeTitle": "THE BASEMENT DOOR (3:12 A.M.)",
        "title": "The Basement Door (3:12 A.M.)",
        "description": "Your dad bangs on the locked basement door at 3:12 a.m. claiming the power died — right as a flashlight sweeps your back patio glass. The breaker box shows basement power is blazing ON, yet the dad outside passes the childhood tooth test while the driveway holds no truck at all and he slides a metal shim into your patio latch. A: Unbolt the Basement or B: Open the Patio? #BehindTheLatch #HorrorStory #PsychologicalHorror",
        "mode": "cliffhanger",
        "clockStart": [3, 12, 0],
        "look": {
            "style": "2D Animated Graphic-Novel Vector + v8.7 Audio Directors",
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
        f"Generated {len(files)} v8.7 director layers -> {OUT_DIR} "
        f"({total_beats} beats, {total_words} words, {total_dur:.1f}s, "
        f"{len(AMBIENCE_08A['beds'])} ambience beds, {len(FOLEY_08B['cues'])} motivated foley cues)"
    )


if __name__ == "__main__":
    build()
