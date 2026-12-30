#!/usr/bin/env python3
"""
9-Director Generator for Behind The Latch v8.8.0 Standalone Pure 2D Vector Short:
  THE GARAGE DOOR (1:18 A.M.) — Schema v4.0 Intimate Domestic Cold-Paradox 50/50 Dilemma
Generates stories/garage_118/ep1/01_series_bible.json .. 08a_ambience.json + 08b_foley_sfx.json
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
            "id": "garage_bro",
            "name": "GARAGE MARCUS",
            "role": "antagonist",
            "voiceSlot": "stalker",
            "voiceFilter": "door_muffle",
            "elevenLabsPersona": "Mid-20s older brother calling urgently through a solid interior garage mudroom door, turning flat, tense, and commanding when pressed on a childhood memory",
            "elevenLabsSettings": {
                "stability": 0.34,
                "similarity_boost": 0.78,
                "style": 0.62,
                "speed": 1.04,
                "use_speaker_boost": True
            },
            "appearance": {
                "skinTone": "#cfa287",
                "hairStyle": "short_dark_waves",
                "hairColor": "#221a17",
                "outfitType": "quilted_vest",
                "outfitColor": "#252c36",
                "expression": "stare",
                "accessory": "none",
                "eyeBags": True,
                "bloodshot": True,
                "irisHex": "#8eb4b2",
                "stalkerLook": "classic"
            }
        },
        {
            "id": "window_bro",
            "name": "WINDOW MARCUS",
            "role": "supporting",
            "voiceSlot": "caller",
            "voiceFilter": "clean",
            "elevenLabsPersona": "Breathless, shivering mid-20s brother outside a frosted winter kitchen window at 1:18 AM, pleading quietly to be let in through the back door",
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
        "mudroom": {"type": "corridor", "label": "Winter Mudroom — Between Garage Door & Snow Window"},
        "garage_door": {"type": "threshold_peephole", "label": "Attached Garage Mudroom Door — Electronic PIN Deadbolt"},
        "door_pane": {"type": "threshold_peephole", "label": "Rectangular Garage Door Window Lite — Sodium Glow"},
        "wall_console": {"type": "small_room", "label": "Mudroom Drywall — Electronic Garage Opener Wall Console"},
        "snow_window": {"type": "threshold_peephole", "label": "Frost-Rimmed Kitchen Window — Midnight Snowfall"},
        "snowfield": {"type": "corridor", "label": "Backyard Snowbank Beneath Window — Zero Footprints"},
        "window_sash": {"type": "threshold_peephole", "label": "Double-Hung Window Sill — Wooden Sash Lifting Up"},
        "dilemma": {"type": "threshold_peephole", "label": "Split Amber Garage vs Icy Blue Snow Window Backdrop"}
    }
}


def B(bid, dur, text, scene, props, pulse=116, hi="#FACC15",
      speaker="narrator", speaker_tag="", cam="slow_creep_push", env="mudroom",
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
        B("gr_b01", 2.3, "Your brother bangs on the locked garage door.",
          "garage_mudroom_door", {"state": "pounding_wide"},
          pulse=116, hi="#FACC15", cam="snap_zoom_scare", env="garage_door",
          preset="sodium_hall", shake=4, zoom=(1.0, 1.05),
          shots=[
              {"at": 0.0, "scene": "garage_mudroom_door", "zoom": [1.0, 1.05], "shake": 4,
               "sceneProps": {"state": "pounding_wide"}},
              {"at": 0.62, "scene": "garage_window_face", "zoom": [1.0, 1.06], "shake": 2,
               "sceneProps": {"state": "pane_glimpse"}}
          ],
          hud_counters=[{"label": "CALLER", "value": "MARCUS", "tone": "warn"}, {"label": "ROOM", "value": "GARAGE", "tone": "info"}],
          hud_right={"top": "GARAGE", "value": "LOCKED", "tone": "warn"}),

        B("gr_b02", 2.8, "Right as knuckles tap your frozen kitchen window.",
          "garage_snow_window", {
              "state": "tap_arrive",
              "hudMidSwitch": {
                  "at": 0.36,
                  "hudCounters": [{"label": "WINDOW", "value": "TAPPING", "tone": "danger"}, {"label": "SUSPECTS", "value": "2", "tone": "danger"}],
                  "hudRightBadge": {"top": "WINDOW", "value": "OUTSIDE", "tone": "danger"}
              }
          },
          pulse=122, hi="#38BDF8", cam="whip_pan_behind", env="snow_window",
          preset="moonlit_fog", shake=3, zoom=(1.0, 1.06),
          hud_counters=[{"label": "WINDOW", "value": "FROSTED", "tone": "info"}, {"label": "SUSPECTS", "value": "1", "tone": "info"}],
          hud_right={"top": "WINDOW", "value": "SNOWING", "tone": "info"}),

        B("gr_b03", 2.6, "One brother. Two doors. Both freezing outside.",
          "garage_mudroom_ots", {"variant": "ots_split"},
          pulse=124, hi="#FF6B6B", cam="handheld_walk", env="mudroom",
          preset="sodium_hall", shake=2, zoom=(1.0, 1.05),
          hud_counters=[{"label": "SUSPECTS", "value": "2", "tone": "danger"}, {"label": "VOICES", "value": "2", "tone": "danger"}],
          hud_right={"top": "MUDROOM", "value": "2 VOICES", "tone": "warn"}),
    ]),

    ("CLUE 1: CLOSED 9 HOURS", 124, "hard_cut", "hard_cut", [
        B("gr_b04", 2.9, "Open up! My car died pulling straight in!",
          "garage_window_face", {"state": "pleading_pane", "captionYOffset": 36},
          pulse=120, hi="#FACC15", speaker="garage_bro", speaker_tag="GARAGE MARCUS",
          cam="slow_creep_push", env="door_pane", preset="sodium_hall",
          shake=1, zoom=(1.0, 1.05),
          hud_counters=[{"label": "GARAGE", "value": "SHOUTING", "tone": "warn"}, {"label": "CLAIM", "value": "DROVE IN", "tone": "info"}],
          hud_right={"top": "GARAGE", "value": "MARCUS", "tone": "warn"}),

        B("gr_b05", 3.1, "You check the wall console. Shut nine hours.",
          "garage_console_macro", {
              "state": "console_9hrs",
              "captionYOffset": 68,
              "hudMidSwitch": {
                  "at": 0.36,
                  "hudCounters": [
                      {"label": "CLUE 1", "value": "SHUT 9 HRS", "tone": "danger"},
                      {"label": "CONSOLE", "value": "LOCKED", "tone": "danger"}
                  ],
                  "hudRightBadge": {"top": "BAY DOOR", "value": "SEALED", "tone": "danger"}
              }
          },
          pulse=128, hi="#FF6B6B", cam="crouch_peek", env="wall_console",
          preset="sodium_hall", shake=3, zoom=(1.0, 1.05),
          overlay=[{"type": "evidence_stamp", "text": "CLOSED 9 HRS", "x": 696, "y": 944, "scale": 0.66, "angleDeg": -3, "tone": "danger", "startProg": 0.36, "endProg": 0.65}],
          shots=[
              {"at": 0.0, "scene": "garage_console_macro", "zoom": [1.0, 1.05], "shake": 3,
               "sceneProps": {"state": "console_9hrs", "captionYOffset": 68}},
              {"at": 0.66, "scene": "garage_mudroom_door", "zoom": [1.0, 1.06], "shake": 2,
               "sceneProps": {"state": "cobweb_car_pane", "captionYOffset": 68}}
          ],
          hud_counters=[{"label": "CONSOLE", "value": "CHECKING", "tone": "warn"}, {"label": "CLAIM", "value": "DROVE IN", "tone": "info"}],
          hud_right={"top": "WALL", "value": "TIMER", "tone": "warn"}),

        B("gr_b06", 2.9, "Cobwebs coat his mirror. Nobody drove inside tonight.",
          "garage_window_face", {"state": "unblinking_pane", "captionYOffset": 44},
          pulse=132, hi="#FF6B6B", cam="dolly_zoom_vertigo", env="door_pane",
          preset="sodium_hall", shake=2, zoom=(1.0, 1.07), dread=True,
          hud_counters=[{"label": "CLUE 1", "value": "SHUT 9 HRS", "tone": "danger"}, {"label": "MIRROR", "value": "COBWEBS", "tone": "danger"}],
          hud_right={"top": "GARAGE", "value": "LYING?", "tone": "danger"}),

        B("gr_b07", 2.9, "Don't open it! I walked home through snow!",
          "garage_snow_window", {"state": "pleading_snow", "captionYOffset": 36},
          pulse=126, hi="#38BDF8", speaker="window_bro", speaker_tag="WINDOW MARCUS",
          cam="handheld_walk", env="snow_window", preset="moonlit_fog",
          shake=2, zoom=(1.0, 1.05),
          hud_counters=[{"label": "WINDOW", "value": "PLEADING", "tone": "info"}, {"label": "CLAIM", "value": "WALKED HOME", "tone": "info"}],
          hud_right={"top": "OUTSIDE", "value": "SNOWING", "tone": "info"}),
    ]),

    ("THE STITCHES TEST", 130, "hard_cut", "hard_cut", [
        B("gr_b08", 2.5, "Your hand stops on the knob. Test them.",
          "garage_mudroom_ots", {"variant": "ots_hand_knob"},
          pulse=130, hi="#FACC15", cam="slow_creep_push", env="mudroom",
          preset="sodium_hall", shake=2, zoom=(1.0, 1.05),
          hud_counters=[{"label": "SUSPECTS", "value": "2", "tone": "danger"}, {"label": "TEST", "value": "READY", "tone": "warn"}],
          hud_right={"top": "MUDROOM", "value": "FROZEN", "tone": "warn"}),

        B("gr_b09", 2.6, "Which knee took six stitches on the ramp?",
          "garage_mudroom_ots", {"variant": "ots_shout_test"},
          pulse=132, hi="#FACC15", cam="look_up_reveal", env="mudroom",
          preset="sodium_hall", shake=2, zoom=(1.0, 1.05),
          shots=[
              {"at": 0.0, "scene": "garage_mudroom_ots", "zoom": [1.0, 1.05], "shake": 2,
               "sceneProps": {"variant": "ots_shout_test"}},
              {"at": 0.50, "scene": "garage_window_face", "zoom": [1.0, 1.06], "shake": 2,
               "sceneProps": {"state": "listening_freeze"}}
          ],
          hud_counters=[{"label": "TEST", "value": "STITCHES?", "tone": "warn"}, {"label": "SUSPECTS", "value": "2", "tone": "danger"}],
          hud_right={"top": "GARAGE", "value": "SILENT", "tone": "warn"}),

        B("gr_b10", 3.0, "Quit messing around! Unlock this door now!",
          "garage_mudroom_door", {
              "state": "slam_rattle",
              "captionYOffset": 52,
              "hudMidSwitch": {
                  "at": 0.45,
                  "hudCounters": [
                      {"label": "GARAGE", "value": "DODGED", "tone": "danger"},
                      {"label": "CLUE 1", "value": "SHUT 9 HRS", "tone": "danger"}
                  ],
                  "hudRightBadge": {"top": "GARAGE", "value": "EVADED", "tone": "danger"}
              }
          },
          pulse=136, hi="#FF6B6B", speaker="garage_bro", speaker_tag="GARAGE MARCUS",
          cam="driver_mirror_peek", env="garage_door", preset="emergency_red",
          shake=5, zoom=(1.0, 1.06),
          hud_counters=[{"label": "GARAGE", "value": "SHAKING", "tone": "warn"}, {"label": "CLUE 1", "value": "SHUT 9 HRS", "tone": "danger"}],
          hud_right={"top": "GARAGE", "value": "DEFLECTING", "tone": "warn"}),

        B("gr_b11", 3.0, "Right knee! Sixth grade! Unlock the back door!",
          "garage_snow_window", {"state": "passed_relief", "captionYOffset": 40},
          pulse=122, hi="#22C55E", speaker="window_bro", speaker_tag="WINDOW MARCUS",
          cam="crouch_peek", env="snow_window", preset="moonlit_fog",
          shake=2, zoom=(1.0, 1.05),
          shots=[
              {"at": 0.0, "scene": "garage_snow_window", "zoom": [1.0, 1.05], "shake": 2,
               "sceneProps": {"state": "passed_relief", "captionYOffset": 40}},
              {"at": 0.62, "scene": "garage_mudroom_ots", "zoom": [1.0, 1.05], "shake": 2, "speakerTag": "WINDOW MARCUS",
               "sceneProps": {"variant": "ots_step_window", "captionYOffset": 40}}
          ],
          hud_counters=[{"label": "WINDOW", "value": "PASSED", "tone": "ok"}, {"label": "GARAGE", "value": "DODGED", "tone": "danger"}],
          hud_right={"top": "TEST", "value": "PASSED", "tone": "ok"}),
    ]),

    ("THE DOUBLE-FLIP", 138, "hard_cut", "hard_cut", [
        B("gr_b12", 3.2, "You step to the glass—and check below.",
          "garage_snow_prints_macro", {
              "state": "untouched_snow_reveal",
              "captionYOffset": 54,
              "hudMidSwitch": {
                  "at": 0.44,
                  "hudCounters": [
                      {"label": "CLUE 2", "value": "NO PRINTS", "tone": "danger"},
                      {"label": "SNOW", "value": "UNTOUCHED", "tone": "danger"}
                  ],
                  "hudRightBadge": {"top": "YARD", "value": "FRESH SNOW", "tone": "danger"}
              }
          },
          pulse=138, hi="#FACC15", cam="crouch_peek", env="snowfield",
          preset="moonlit_fog", shake=4, zoom=(1.0, 1.05),
          overlay=[{"type": "evidence_stamp", "text": "NO PRINTS", "x": 704, "y": 944, "scale": 0.66, "angleDeg": -3, "tone": "danger", "startProg": 0.44, "endProg": 1.0}],
          hud_counters=[{"label": "WINDOW", "value": "CHECKING", "tone": "ok"}, {"label": "CLAIM", "value": "WALKED?", "tone": "info"}],
          hud_right={"top": "SNOW", "value": "LOOKING", "tone": "warn"}),

        B("gr_b13", 3.0, "Not one footprint in snow. Yet he's here.",
          "garage_snow_window", {
              "state": "caught_cold",
              "dangerPhase": False,
              "hudMidSwitch": {
                  "at": 0.42,
                  "hudCounters": [
                      {"label": "WINDOW", "value": "IMPOSSIBLE", "tone": "danger"},
                      {"label": "CLUE 2", "value": "NO PRINTS", "tone": "danger"}
                  ],
                  "hudRightBadge": {"top": "OUTSIDE", "value": "NO TRACKS", "tone": "danger"}
              }
          },
          pulse=144, hi="#FF6B6B", cam="snap_zoom_scare", env="snow_window",
          preset="emergency_red", shake=5, zoom=(1.0, 1.06), audio_mode="hush_drop", dread=True,
          shots=[
              {"at": 0.0, "scene": "garage_snow_window", "zoom": [1.0, 1.04], "shake": 4,
               "sceneProps": {"state": "caught_cold", "dangerPhase": False}},
              {"at": 0.42, "scene": "garage_snow_window", "zoom": [1.04, 1.08], "shake": 6,
               "sceneProps": {"state": "caught_cold", "dangerPhase": True}}
          ],
          hud_counters=[{"label": "PRINTS", "value": "ZERO", "tone": "danger"}, {"label": "GAZE", "value": "FROZEN", "tone": "warn"}],
          hud_right={"top": "WINDOW", "value": "UNBLINKING", "tone": "warn"}),

        B("gr_b14", 3.1, "Outside the sill, he slides the sash upward.",
          "garage_sash_pry_macro", {
              "state": "sash_push_open",
              "hudMidSwitch": {
                  "at": 0.46,
                  "hudCounters": [
                      {"label": "WINDOW", "value": "OPEN 4 IN", "tone": "danger"},
                      {"label": "COLD AIR", "value": "POURING IN", "tone": "danger"}
                  ],
                  "hudRightBadge": {"top": "SASH", "value": "LIFTING", "tone": "danger"}
              }
          },
          pulse=148, hi="#FF6B6B", cam="look_up_reveal", env="window_sash",
          preset="emergency_red", shake=6, zoom=(1.0, 1.06), dread=True,
          hud_counters=[{"label": "SASH", "value": "MOVING", "tone": "warn"}, {"label": "CLUE 2", "value": "NO PRINTS", "tone": "danger"}],
          hud_right={"top": "GLASS", "value": "SLIDING", "tone": "warn"}),

        B("gr_b15", 3.4, "Behind you, the garage keypad beeps unlocked.",
          "garage_mudroom_door", {
              "state": "keypad_unlock_open",
              "hudMidSwitch": {
                  "at": 0.30,
                  "hudCounters": [
                      {"label": "GARAGE", "value": "UNLOCKED", "tone": "danger"},
                      {"label": "STATUS", "value": "BOTH LYING", "tone": "danger"}
                  ],
                  "hudRightBadge": {"top": "KEYPAD", "value": "GREEN LED", "tone": "danger"}
              }
          },
          pulse=154, hi="#FF6B6B", cam="dolly_zoom_vertigo", env="garage_door",
          preset="emergency_red", shake=6, zoom=(1.0, 1.06), audio_mode="hush_drop", dread=True,
          hud_counters=[{"label": "KEYPAD", "value": "BEEPING", "tone": "warn"}, {"label": "WINDOW", "value": "OPEN 4 IN", "tone": "danger"}],
          hud_right={"top": "GARAGE", "value": "AJAR", "tone": "danger"}),
    ]),

    ("50/50 GARAGE DILEMMA", 150, "hard_cut", "dilemma_hold", [
        B("gr_b16", 3.4, "Garage left. Snow window right. Choose fast.",
          "garage_mudroom_ots", {"variant": "split_standoff", "captionYOffset": 56},
          pulse=148, hi="#FACC15", cam="whip_pan_behind", env="mudroom",
          preset="sodium_hall", shake=2, zoom=(1.0, 1.05), dread=True,
          shots=[
              {"at": 0.0, "scene": "garage_mudroom_ots", "zoom": [1.0, 1.03], "shake": 2,
               "sceneProps": {"variant": "split_standoff", "splitPhase": 0, "captionYOffset": 56}},
              {"at": 0.50, "scene": "garage_mudroom_ots", "zoom": [1.03, 1.06], "shake": 2,
               "sceneProps": {"variant": "split_standoff", "splitPhase": 1, "captionYOffset": 56}}
          ],
          hud_counters=[{"label": "OPT A", "value": "GARAGE", "tone": "warn"}, {"label": "OPT B", "value": "WINDOW", "tone": "info"}],
          hud_right={"top": "DECIDE", "value": "NOW", "tone": "warn"}),

        B("gr_b17", 5.5, "Five seconds. A or B?",
          "garage_dilemma_backdrop", {},
          pulse=144, hi="#FACC15", cam="slow_creep_push", env="dilemma",
          preset="emergency_red", shake=1, zoom=(1.0, 1.0), dread=True,
          hide_hud=True, hide_captions=True,
          overlay=[{
              "type": "dilemma_countdown",
              "topLabel": "WHO DO YOU TRUST?",
              "seconds": 5,
              "left": {
                  "key": "A",
                  "icon": "garage",
                  "title": "LET IN GARAGE MARCUS",
                  "riskLabel": "GARAGE CLUES:",
                  "badges": ["✓ CAR IS INSIDE", "✗ CLOSED 9 HRS AGO", "✗ DODGED KNEE TEST"]
              },
              "right": {
                  "key": "B",
                  "icon": "snow",
                  "title": "LET IN WINDOW MARCUS",
                  "riskLabel": "WINDOW CLUES:",
                  "badges": ["✓ KNEW \"RIGHT KNEE\"", "✗ ZERO SNOW PRINTS", "✗ PUSHED WINDOW UP"]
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
            "id": "amb_winter_house",
            "fromBeat": "gr_b01",
            "toBeat": "gr_b13",
            "gain": 0.54,
            "fadeInSec": 0.20,
            "fadeOutSec": 0.35,
            "loop": True,
            "fallbackPreset": "winter_house_hum",
            "soundPrompt": "1:18 AM silent snowbound house mudroom with soft low furnace duct hum and faint muffled winter wind outside a frosted window, restrained psychological thriller tension, no voices, no music"
        },
        {
            "id": "amb_winter_crack",
            "fromBeat": "gr_b14",
            "toBeat": "gr_b16",
            "leadInSec": 0.20,
            "gain": 0.56,
            "fadeInSec": 0.35,
            "fadeOutSec": 0.40,
            "loop": True,
            "fallbackPreset": "winter_wind_dread",
            "soundPrompt": "Cold freezing winter draft whistling softly through a cracked-open wooden kitchen window in a quiet dark house paired with restrained low psychological dread, no voices, no music"
        },
        {
            "id": "amb_garage_dilemma",
            "fromBeat": "gr_b17",
            "toBeat": "gr_b17",
            "leadInSec": 0.20,
            "gain": 0.44,
            "fadeInSec": 0.35,
            "fadeOutSec": 0.35,
            "loop": True,
            "fallbackPreset": "winter_wind_dread",
            "soundPrompt": "Cold muffled midnight snow wind draft with deep low-end psychological dread tension, no music, no voices"
        }
    ],
    "beatOverrides": {
        "gr_b13": {"audioMode": "hush_drop"},
        "gr_b15": {"audioMode": "hush_drop"}
    }
}

# ---- DIRECTOR 08B: DIEGETIC FOLEY & MOTIVATED SFX ----
FOLEY_08B = {
    "schemaVersion": "8.0",
    "cues": [
        {
            "id": "sfx_gr_b01_cold_boom",
            "beatId": "gr_b01",
            "offsetSec": 0.0,
            "durationSec": 0.78,
            "gain": 0.82,
            "fallbackSfx": "cold_open_boom",
            "motivation": "Instant 0.0s cold-paradox bass hit as the mudroom garage door shakes",
            "soundPrompt": "Punchy deep cinematic thriller cold-open bass impact hit, crisp dark sub drop, zero screech"
        },
        {
            "id": "sfx_gr_b01_pound",
            "beatId": "gr_b01",
            "offsetSec": 0.24,
            "durationSec": 1.05,
            "gain": 0.86,
            "fallbackSfx": "cellar_door_pound",
            "motivation": "Heavy muffled fist pounding on a locked steel-core garage mudroom door",
            "soundPrompt": "Three urgent heavy muffled fist pounds against a locked solid interior garage door at night"
        },
        {
            "id": "sfx_gr_b02_tap",
            "beatId": "gr_b02",
            "offsetSec": 0.22,
            "durationSec": 0.90,
            "gain": 0.84,
            "fallbackSfx": "glass_knuckle_tap",
            "motivation": "Cold bare knuckles tapping sharply against a frozen kitchen windowpane",
            "soundPrompt": "Three crisp cold knuckle taps on a thick frosted double-pane glass window at night"
        },
        {
            "id": "sfx_gr_b03_voices_pulse",
            "beatId": "gr_b03",
            "offsetSec": 0.25,
            "durationSec": 1.25,
            "gain": 0.68,
            "fallbackSfx": "dread_sub_drop",
            "motivation": "Realization pulse framing both voices freezing outside",
            "soundPrompt": "Subtle dark thriller sub-bass swell between distant winter wind"
        },
        {
            "id": "sfx_gr_b05_stamp",
            "beatId": "gr_b05",
            "offsetSec": 1.12,
            "durationSec": 0.65,
            "gain": 0.86,
            "fallbackSfx": "stamp_slam",
            "motivation": "Evidence stamp CLOSED 9 HRS slamming onto the digital wall console",
            "soundPrompt": "Crisp heavy forensic evidence stamp slam impact, punchy low thud with dry mechanical snap"
        },
        {
            "id": "sfx_gr_b05_drop",
            "beatId": "gr_b05",
            "offsetSec": 1.18,
            "durationSec": 1.45,
            "gain": 0.76,
            "fallbackSfx": "dread_sub_drop",
            "motivation": "Low sub-bass drop confirming the garage bay door stayed shut all night",
            "soundPrompt": "Restrained chilling psychological horror low sub-bass drop"
        },
        {
            "id": "sfx_gr_b06_heartbeat",
            "beatId": "gr_b06",
            "offsetSec": 0.14,
            "durationSec": 2.35,
            "gain": 0.84,
            "fallbackSfx": "heartbeat",
            "motivation": "Close muffled adrenaline heartbeat as cobwebs glint on the sedan mirror",
            "soundPrompt": "Deep muffled close-mic human adrenaline heartbeat thumping slowly inside a quiet winter mudroom"
        },
        {
            "id": "sfx_gr_b09_shout_echo",
            "beatId": "gr_b09",
            "offsetSec": 0.14,
            "durationSec": 0.90,
            "gain": 0.72,
            "fallbackSfx": "dread_sub_drop",
            "motivation": "Low mudroom resonance thud anchoring the shouted stitches test",
            "soundPrompt": "Subtle hollow hallway acoustic thud synced to a tense shouted question"
        },
        {
            "id": "sfx_gr_b09_silence_riser",
            "beatId": "gr_b09",
            "offsetSec": 0.35,
            "durationSec": 1.95,
            "gain": 0.64,
            "fallbackSfx": "riser",
            "motivation": "Tightening psychological silence while Garage Marcus stalls",
            "soundPrompt": "Subtle dark low-end cinematic psychological tension pressure swell"
        },
        {
            "id": "sfx_gr_b10_pound",
            "beatId": "gr_b10",
            "offsetSec": 0.16,
            "durationSec": 1.15,
            "gain": 0.90,
            "fallbackSfx": "cellar_door_pound",
            "motivation": "Violent fist pounding shaking the mudroom door and frame",
            "soundPrompt": "Heavy aggressive fists slamming a locked garage mudroom door"
        },
        {
            "id": "sfx_gr_b10_dodge_drop",
            "beatId": "gr_b10",
            "offsetSec": 1.38,
            "durationSec": 0.85,
            "gain": 0.80,
            "fallbackSfx": "dread_sub_drop",
            "motivation": "Ominous low thud marking Garage Marcus dodging the knee stitches test",
            "soundPrompt": "Subtle dark psychological thriller low sub drop marking an evasive lie"
        },
        {
            "id": "sfx_gr_b12_stamp",
            "beatId": "gr_b12",
            "offsetSec": 1.41,
            "durationSec": 0.68,
            "gain": 0.86,
            "fallbackSfx": "stamp_slam",
            "motivation": "Evidence stamp NO PRINTS slamming over the untouched winter snowbank",
            "soundPrompt": "Heavy crisp forensic evidence stamp slam synchronized with an empty snow reveal"
        },
        {
            "id": "sfx_gr_b12_drop",
            "beatId": "gr_b12",
            "offsetSec": 1.46,
            "durationSec": 1.40,
            "gain": 0.76,
            "fallbackSfx": "dread_sub_drop",
            "motivation": "Cold sub-bass pulse proving nobody walked through the snow outside",
            "soundPrompt": "Cold restrained psychological horror low sub drop"
        },
        {
            "id": "sfx_gr_b13_lied_slam",
            "beatId": "gr_b13",
            "offsetSec": 1.26,
            "durationSec": 1.60,
            "gain": 0.90,
            "fallbackSfx": "cam4_dread_drop",
            "motivation": "Stomach-drop psychological slam as Window Marcus freezes unblinking",
            "soundPrompt": "Bone-chilling low sub-bass stomach-drop reveal sting"
        },
        {
            "id": "sfx_gr_b14_sash_slide",
            "beatId": "gr_b14",
            "offsetSec": 0.72,
            "durationSec": 1.35,
            "gain": 0.88,
            "fallbackSfx": "window_sash_slide",
            "motivation": "Frozen wooden kitchen window sash grinding slowly upward 4 inches",
            "soundPrompt": "Stiff frosted wooden double-hung window sash creaking and sliding slowly upward letting cold winter wind draft inside"
        },
        {
            "id": "sfx_gr_b15_keypad_beep",
            "beatId": "gr_b15",
            "offsetSec": 0.42,
            "durationSec": 0.85,
            "gain": 0.86,
            "fallbackSfx": "keypad_unlock_beep",
            "motivation": "Electronic mudroom deadbolt keypad accepting a PIN and whirring unlocked",
            "soundPrompt": "Two muted electronic door keypad confirmation beeps followed by a crisp motorized deadbolt unlocking click"
        },
        {
            "id": "sfx_gr_b15_creak",
            "beatId": "gr_b15",
            "offsetSec": 1.38,
            "durationSec": 1.35,
            "gain": 0.88,
            "fallbackSfx": "creak",
            "motivation": "Mudroom garage door slowly creaking ajar into warm sodium garage light",
            "soundPrompt": "Slow eerie interior wooden mudroom door hinge creaking open at night"
        },
        {
            "id": "sfx_gr_b15_cold_sting",
            "beatId": "gr_b15",
            "offsetSec": 2.08,
            "durationSec": 1.25,
            "gain": 0.82,
            "fallbackSfx": "sting",
            "motivation": "Dark horror sting synced to Garage Marcus standing inside the glowing doorway",
            "soundPrompt": "Restrained dark low sub-bass horror reveal slam, zero screech"
        },
        {
            "id": "sfx_gr_b16_choice_pulse",
            "beatId": "gr_b16",
            "offsetSec": 0.12,
            "durationSec": 2.7,
            "gain": 0.86,
            "fallbackSfx": "heartbeat",
            "motivation": "Urgent racing heartbeat framing garage left vs cracked snow window right",
            "soundPrompt": "Urgent racing muffled heartbeat pounding inside a silent dark mudroom"
        },
        {
            "id": "sfx_gr_b16_choice_riser",
            "beatId": "gr_b16",
            "offsetSec": 0.45,
            "durationSec": 2.90,
            "gain": 0.72,
            "fallbackSfx": "riser",
            "motivation": "Dark tension riser carrying cleanly into the 5-second countdown",
            "soundPrompt": "Escalating dark low-end psychological thriller tension riser"
        },
        {
            "id": "sfx_gr_b17_countdown",
            "beatId": "gr_b17",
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
        "gr_b01": "Your brother bangs... on the locked garage door!",
        "gr_b02": "Right as knuckles tap... your frozen kitchen window!",
        "gr_b03": "One brother. Two doors. BOTH freezing outside!",
        "gr_b04": "Open up! My car died pulling straight in!",
        "gr_b05": "You check the wall console... shut NINE hours!",
        "gr_b06": "Cobwebs coat his mirror — nobody drove inside tonight.",
        "gr_b07": "DON'T open it! I walked home through snow!",
        "gr_b08": "Your hand stops on the knob... test them!",
        "gr_b09": "Which knee took six stitches... on the ramp?",
        "gr_b10": "Quit messing around! Unlock this door NOW!",
        "gr_b11": "Right knee! Sixth grade! Unlock the back door!",
        "gr_b12": "You step to the glass — and check below!",
        "gr_b13": "Not ONE footprint in snow. Yet he's here.",
        "gr_b14": "Outside the sill — he slides the sash UPWARD!",
        "gr_b15": "Behind you... the garage keypad beeps UNLOCKED!",
        "gr_b16": "Garage LEFT — snow window RIGHT — choose fast!",
        "gr_b17": "Five seconds! A... or B?!"
    }

    delivery_by_speaker = {
        "narrator": "High-energy, dramatic viral Shorts thriller storytelling — punchy staccato dynamics, vivid contrast, zero monotone",
        "garage_bro": "Mid-20s brother calling urgently through a locked garage door — turns flat and impatient when deflecting",
        "window_bro": "Breathless shivering brother outside a frosted winter window in falling snow"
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
                "text": b["text"], "visualNote": f"v8.8 2D Animated Vector {b['scene']}"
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
        "storyId": "garage118",
        "storyLabel": "THE GARAGE DOOR (1:18 A.M.)",
        "storySubtitle": "v8.8 2D Animated Graphic-Novel Vector + Audio Directors",
        "hudUnitLabel": "MUDROOM",
        "preferredRenderMode": "2d",
        "preferredStalkerLook": "classic",
        "pacingMode": "snappy",
        "captionMode": "punch",
        "endingType": "dilemma_ab",
        "hudStyle": "minimal",
        "episodeNumber": 1,
        "episodeTitle": "THE GARAGE DOOR (1:18 A.M.)",
        "title": "The Garage Door (1:18 A.M.)",
        "description": "Your brother bangs on the locked garage door at 1:18 a.m. claiming his car died pulling straight in — right as knuckles tap your frozen kitchen window. The wall console says the garage stayed shut nine hours, yet the brother outside passes the knee stitches test while the fresh snow beneath him has zero footprints and he pushes your window upward. A: Let In Garage Marcus or B: Let In Window Marcus? #BehindTheLatch #HorrorStory #PsychologicalHorror",
        "mode": "cliffhanger",
        "clockStart": [1, 18, 0],
        "look": {
            "style": "2D Animated Graphic-Novel Vector + v8.8 Audio Directors",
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
        f"Generated {len(files)} v8.8 director layers -> {OUT_DIR} "
        f"({total_beats} beats, {total_words} words, {total_dur:.1f}s, "
        f"{len(AMBIENCE_08A['beds'])} ambience beds, {len(FOLEY_08B['cues'])} motivated foley cues)"
    )


if __name__ == "__main__":
    build()
