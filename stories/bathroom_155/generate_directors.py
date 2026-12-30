#!/usr/bin/env python3
"""
9-Director Generator for Behind The Latch v8.6.0 Standalone Pure 2D Vector Short:
  THE LOCKED BATHROOM (1:55 A.M.) — Schema v4.0 Intimate Domestic Cold-Paradox 50/50 Dilemma
Generates stories/bathroom_155/ep1/01_series_bible.json .. 08a_ambience.json + 08b_foley_sfx.json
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
            "id": "bathroom_sis",
            "name": "CHLOE (SHOWER)",
            "role": "antagonist",
            "voiceSlot": "stalker",
            "voiceFilter": "door_muffle",
            "elevenLabsPersona": "Early-20s sister calling impatiently through a steamy locked bathroom door over running shower water, turning eerily flat and demanding when stalled on a childhood memory test",
            "elevenLabsSettings": {
                "stability": 0.34,
                "similarity_boost": 0.78,
                "style": 0.62,
                "speed": 1.04,
                "use_speaker_boost": True
            },
            "appearance": {
                "skinTone": "#d8b49d",
                "hairStyle": "ponytail",
                "hairColor": "#281b18",
                "outfitType": "hoodie",
                "outfitColor": "#4f6d5a",
                "expression": "stare",
                "accessory": "none",
                "eyeBags": True,
                "bloodshot": True,
                "irisHex": "#94c0be",
                "stalkerLook": "classic"
            }
        },
        {
            "id": "foyer_sis",
            "name": "CHLOE (FOYER)",
            "role": "supporting",
            "voiceSlot": "caller",
            "voiceFilter": "clean",
            "elevenLabsPersona": "Breathless, urgent, frightened sister unlocking the apartment door after a late shift at 1:55 AM, desperately warning you away from the bathroom",
            "elevenLabsSettings": {
                "stability": 0.28,
                "similarity_boost": 0.78,
                "style": 0.68,
                "speed": 1.07,
                "use_speaker_boost": True
            },
            "appearance": None
        }
    ]
}

SET_BIBLE = {
    "locations": {
        "hallway": {"type": "corridor", "label": "Narrow Apartment Hallway — Between Bathroom & Foyer"},
        "bathroom_door": {"type": "threshold_peephole", "label": "Locked Steamy Bathroom Door — Ribbed Frosted Glass"},
        "under_door": {"type": "corridor", "label": "Bathroom Door Floor Gap — Bone-Dry Tile & Sneakers"},
        "foyer": {"type": "threshold_peephole", "label": "Warm Amber Apartment Foyer — Front Entry Door"},
        "takeout_bag": {"type": "small_room", "label": "Hallway Floor — Hollow Empty Paper Takeout Bag"},
        "deadbolt": {"type": "threshold_peephole", "label": "Apartment Front Door — Brass Deadbolt Thumbturn"},
        "dilemma": {"type": "threshold_peephole", "label": "Split Cyan Steam Bathroom vs Crimson Locked Foyer"}
    }
}


def B(bid, dur, text, scene, props, pulse=116, hi="#FACC15",
      speaker="narrator", speaker_tag="", cam="slow_creep_push", env="hallway",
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


CLIPS = [
    ("COLD PARADOX", 116, "hard_cut", "hard_cut", [
        B("br_b01", 2.3, "Your sister yells from the locked bathroom.",
          "bathroom_door_frost", {"state": "steam_calling"},
          pulse=116, hi="#38BDF8", cam="snap_zoom_scare", env="bathroom_door",
          preset="moonlit_fog", shake=4, zoom=(1.0, 1.05),
          shots=[
              {"at": 0.0, "scene": "bathroom_door_frost", "zoom": [1.0, 1.05], "shake": 4,
               "sceneProps": {"state": "steam_calling"}},
              {"at": 0.62, "scene": "bathroom_hall_ots", "zoom": [1.0, 1.05], "shake": 2,
               "sceneProps": {"variant": "hall_wide_listen"}}
          ],
          hud_counters=[{"label": "CALLER", "value": "CHLOE", "tone": "info"}, {"label": "ROOM", "value": "BATHROOM", "tone": "info"}],
          hud_right={"top": "BATHROOM", "value": "LOCKED", "tone": "warn"}),

        B("br_b02", 2.9, "Two seconds later, she unlocks the front door.",
          "bathroom_foyer_sis", {
              "state": "enter_takeout",
              "hudMidSwitch": {
                  "at": 0.36,
                  "hudCounters": [{"label": "FOYER", "value": "DOOR OPEN", "tone": "danger"}, {"label": "SUSPECTS", "value": "2", "tone": "danger"}],
                  "hudRightBadge": {"top": "FRONT DOOR", "value": "OPEN", "tone": "danger"}
              }
          },
          pulse=122, hi="#FACC15", cam="whip_pan_behind", env="foyer",
          preset="sodium_hall", shake=3, zoom=(1.0, 1.06),
          hud_counters=[{"label": "FOYER", "value": "UNLOCKING", "tone": "warn"}, {"label": "SUSPECTS", "value": "1", "tone": "info"}],
          hud_right={"top": "FRONT DOOR", "value": "LOCKED", "tone": "warn"}),

        B("br_b03", 2.6, "One apartment. One sister. Two voices yelling.",
          "bathroom_hall_ots", {"variant": "ots_split"},
          pulse=124, hi="#FF6B6B", cam="handheld_walk", env="hallway",
          preset="sodium_hall", shake=2, zoom=(1.0, 1.05),
          hud_counters=[{"label": "SUSPECTS", "value": "2", "tone": "danger"}, {"label": "VOICES", "value": "2", "tone": "danger"}],
          hud_right={"top": "HALLWAY", "value": "2 VOICES", "tone": "warn"}),
    ]),

    ("CLUE 1: SNEAKERS INSIDE", 124, "hard_cut", "hard_cut", [
        B("br_b04", 3.0, "Grab me a towel! The hot water died!",
          "bathroom_door_frost", {"state": "palm_press_talk", "captionYOffset": 36},
          pulse=120, hi="#38BDF8", speaker="bathroom_sis", speaker_tag="CHLOE (SHOWER)",
          cam="slow_creep_push", env="bathroom_door", preset="moonlit_fog",
          shake=1, zoom=(1.0, 1.05),
          hud_counters=[{"label": "BATHROOM", "value": "SHOWER ON", "tone": "info"}, {"label": "CLAIM", "value": "IN SHOWER", "tone": "info"}],
          hud_right={"top": "STEAM", "value": "CHLOE", "tone": "info"}),

        B("br_b05", 3.1, "You check under the door. She's wearing sneakers.",
          "bathroom_under_door", {
              "framing": "sneakers_gap",
              "captionYOffset": 68,
              "hudMidSwitch": {
                  "at": 0.36,
                  "hudCounters": [
                      {"label": "CLUE 1", "value": "SNEAKERS ON", "tone": "danger"},
                      {"label": "TILE", "value": "BONE DRY", "tone": "danger"}
                  ],
                  "hudRightBadge": {"top": "BATHROOM", "value": "DRESSED?", "tone": "danger"}
              }
          },
          pulse=128, hi="#FF6B6B", cam="crouch_peek", env="under_door",
          preset="moonlit_fog", shake=3, zoom=(1.0, 1.05),
          overlay=[{"type": "evidence_stamp", "text": "SHOES: ON", "x": 706, "y": 944, "scale": 0.66, "angleDeg": -3, "tone": "danger", "startProg": 0.36, "endProg": 0.65}],
          shots=[
              {"at": 0.0, "scene": "bathroom_under_door", "zoom": [1.0, 1.05], "shake": 3,
               "sceneProps": {"framing": "sneakers_gap", "captionYOffset": 68}},
              {"at": 0.66, "scene": "bathroom_under_door", "zoom": [1.0, 1.06], "shake": 2,
               "sceneProps": {"framing": "dry_tile_shower", "captionYOffset": 68}}
          ],
          hud_counters=[{"label": "DOOR GAP", "value": "CHECKING", "tone": "warn"}, {"label": "CLAIM", "value": "IN SHOWER", "tone": "info"}],
          hud_right={"top": "FLOOR", "value": "SHOES?", "tone": "warn"}),

        B("br_b06", 2.9, "Water running. Standing dry in sneakers.",
          "bathroom_door_frost", {"state": "still_silhouette", "captionYOffset": 44},
          pulse=132, hi="#FF6B6B", cam="dolly_zoom_vertigo", env="bathroom_door",
          preset="moonlit_fog", shake=2, zoom=(1.0, 1.07), dread=True,
          hud_counters=[{"label": "CLUE 1", "value": "DRY SHOES", "tone": "danger"}, {"label": "SHOWER", "value": "RUNNING", "tone": "warn"}],
          hud_right={"top": "BATHROOM", "value": "WAITING", "tone": "danger"}),

        B("br_b07", 2.9, "Don't open it! I just left work!",
          "bathroom_foyer_sis", {"state": "pleading_foyer", "captionYOffset": 36},
          pulse=126, hi="#FACC15", speaker="foyer_sis", speaker_tag="CHLOE (FOYER)",
          cam="handheld_walk", env="foyer", preset="sodium_hall",
          shake=2, zoom=(1.0, 1.05),
          hud_counters=[{"label": "FOYER", "value": "PLEADING", "tone": "warn"}, {"label": "CLAIM", "value": "LATE SHIFT", "tone": "info"}],
          hud_right={"top": "ENTRY", "value": "TAKEOUT", "tone": "warn"}),
    ]),

    ("THE ARM TEST", 130, "hard_cut", "hard_cut", [
        B("br_b08", 2.6, "You freeze in the hall. Test them both.",
          "bathroom_hall_ots", {"variant": "ots_hall_close"},
          pulse=130, hi="#FACC15", cam="slow_creep_push", env="hallway",
          preset="sodium_hall", shake=2, zoom=(1.0, 1.05),
          hud_counters=[{"label": "SUSPECTS", "value": "2", "tone": "danger"}, {"label": "TEST", "value": "READY", "tone": "warn"}],
          hud_right={"top": "HALLWAY", "value": "FROZEN", "tone": "warn"}),

        B("br_b09", 2.6, "Which arm did you break at camp?",
          "bathroom_hall_ots", {"variant": "ots_shout_test"},
          pulse=132, hi="#FACC15", cam="look_up_reveal", env="hallway",
          preset="sodium_hall", shake=2, zoom=(1.0, 1.05),
          shots=[
              {"at": 0.0, "scene": "bathroom_hall_ots", "zoom": [1.0, 1.05], "shake": 2,
               "sceneProps": {"variant": "ots_shout_test"}},
              {"at": 0.50, "scene": "bathroom_door_frost", "zoom": [1.0, 1.06], "shake": 2,
               "sceneProps": {"state": "water_stops_freeze"}}
          ],
          hud_counters=[{"label": "TEST", "value": "BROKEN ARM?", "tone": "warn"}, {"label": "SUSPECTS", "value": "2", "tone": "danger"}],
          hud_right={"top": "SHOWER", "value": "CUT OFF", "tone": "warn"}),

        B("br_b10", 3.0, "Quit stalling. Unlock this door right now.",
          "bathroom_door_frost", {
              "state": "rattle_slap",
              "captionYOffset": 52,
              "hudMidSwitch": {
                  "at": 0.45,
                  "hudCounters": [
                      {"label": "BATHROOM", "value": "DODGED", "tone": "danger"},
                      {"label": "CLUE 1", "value": "SNEAKERS ON", "tone": "danger"}
                  ],
                  "hudRightBadge": {"top": "DOOR", "value": "EVADED", "tone": "danger"}
              }
          },
          pulse=136, hi="#FF6B6B", speaker="bathroom_sis", speaker_tag="CHLOE (SHOWER)",
          cam="driver_mirror_peek", env="bathroom_door", preset="emergency_red",
          shake=5, zoom=(1.0, 1.06),
          hud_counters=[{"label": "BATHROOM", "value": "SHAKING", "tone": "warn"}, {"label": "CLUE 1", "value": "SNEAKERS ON", "tone": "danger"}],
          hud_right={"top": "SHOWER", "value": "DEFLECTING", "tone": "warn"}),

        B("br_b11", 3.0, "Left wrist! Third grade! Grab your keys—run!",
          "bathroom_foyer_sis", {"state": "passed_relief", "captionYOffset": 40},
          pulse=122, hi="#22C55E", speaker="foyer_sis", speaker_tag="CHLOE (FOYER)",
          cam="crouch_peek", env="foyer", preset="sodium_hall",
          shake=2, zoom=(1.0, 1.05),
          shots=[
              {"at": 0.0, "scene": "bathroom_foyer_sis", "zoom": [1.0, 1.05], "shake": 2,
               "sceneProps": {"state": "passed_relief", "captionYOffset": 40}},
              {"at": 0.62, "scene": "bathroom_hall_ots", "zoom": [1.0, 1.05], "shake": 2, "speakerTag": "CHLOE (FOYER)",
               "sceneProps": {"variant": "ots_step_foyer", "captionYOffset": 40}}
          ],
          hud_counters=[{"label": "FOYER", "value": "PASSED", "tone": "ok"}, {"label": "BATHROOM", "value": "DODGED", "tone": "danger"}],
          hud_right={"top": "TEST", "value": "PASSED", "tone": "ok"}),
    ]),

    ("THE DOUBLE-FLIP", 138, "hard_cut", "hard_cut", [
        B("br_b12", 3.2, "You step past her—and bump her takeout bag.",
          "bathroom_empty_bag", {
              "state": "tip_open_empty",
              "captionYOffset": 54,
              "hudMidSwitch": {
                  "at": 0.44,
                  "hudCounters": [
                      {"label": "CLUE 2", "value": "BAG EMPTY", "tone": "danger"},
                      {"label": "INSIDE", "value": "NOTHING", "tone": "danger"}
                  ],
                  "hudRightBadge": {"top": "TAKEOUT", "value": "HOLLOW", "tone": "danger"}
              }
          },
          pulse=138, hi="#FACC15", cam="crouch_peek", env="takeout_bag",
          preset="sodium_hall", shake=4, zoom=(1.0, 1.05),
          overlay=[{"type": "evidence_stamp", "text": "BAG: EMPTY", "x": 704, "y": 944, "scale": 0.66, "angleDeg": -3, "tone": "danger", "startProg": 0.44, "endProg": 1.0}],
          hud_counters=[{"label": "FOYER", "value": "SAFE?", "tone": "ok"}, {"label": "BAG", "value": "BUMPED", "tone": "info"}],
          hud_right={"top": "DINNER", "value": "OPENING", "tone": "warn"}),

        B("br_b13", 3.1, "Completely empty. Yet she never even looks down.",
          "bathroom_foyer_sis", {
              "state": "caught_deadbolt",
              "dangerPhase": False,
              "hudMidSwitch": {
                  "at": 0.42,
                  "hudCounters": [
                      {"label": "FOYER", "value": "UNBLINKING", "tone": "danger"},
                      {"label": "CLUE 2", "value": "BAG EMPTY", "tone": "danger"}
                  ],
                  "hudRightBadge": {"top": "PROP BAG", "value": "STAGED?", "tone": "danger"}
              }
          },
          pulse=144, hi="#FF6B6B", cam="snap_zoom_scare", env="foyer",
          preset="emergency_red", shake=5, zoom=(1.0, 1.06), audio_mode="hush_drop", dread=True,
          shots=[
              {"at": 0.0, "scene": "bathroom_foyer_sis", "zoom": [1.0, 1.04], "shake": 4,
               "sceneProps": {"state": "caught_deadbolt", "dangerPhase": False}},
              {"at": 0.42, "scene": "bathroom_foyer_sis", "zoom": [1.04, 1.08], "shake": 6,
               "sceneProps": {"state": "caught_deadbolt", "dangerPhase": True}}
          ],
          hud_counters=[{"label": "BAG", "value": "EMPTY", "tone": "danger"}, {"label": "GAZE", "value": "FROZEN", "tone": "warn"}],
          hud_right={"top": "FOYER", "value": "NO REACTION", "tone": "warn"}),

        B("br_b14", 3.0, "Behind her back, she locks the front deadbolt.",
          "bathroom_deadbolt_macro", {
              "state": "bolt_turn_lock",
              "hudMidSwitch": {
                  "at": 0.46,
                  "hudCounters": [
                      {"label": "EXIT", "value": "LOCKED", "tone": "danger"},
                      {"label": "ESCAPE", "value": "CUT OFF", "tone": "danger"}
                  ],
                  "hudRightBadge": {"top": "DEADBOLT", "value": "SEALED", "tone": "danger"}
              }
          },
          pulse=148, hi="#FF6B6B", cam="look_up_reveal", env="deadbolt",
          preset="emergency_red", shake=6, zoom=(1.0, 1.06), dread=True,
          hud_counters=[{"label": "DEADBOLT", "value": "TURNING", "tone": "warn"}, {"label": "CLUE 2", "value": "BAG EMPTY", "tone": "danger"}],
          hud_right={"top": "FRONT DOOR", "value": "BEHIND HER", "tone": "warn"}),

        B("br_b15", 3.4, "Behind you, the bathroom clicks open in steam.",
          "bathroom_door_frost", {
              "state": "swing_open_reveal",
              "hudMidSwitch": {
                  "at": 0.30,
                  "hudCounters": [
                      {"label": "BATHROOM", "value": "OPENING", "tone": "danger"},
                      {"label": "STATUS", "value": "BOTH LYING", "tone": "danger"}
                  ],
                  "hudRightBadge": {"top": "STEAM", "value": "DRESSED", "tone": "danger"}
              }
          },
          pulse=154, hi="#FF6B6B", cam="dolly_zoom_vertigo", env="bathroom_door",
          preset="emergency_red", shake=6, zoom=(1.0, 1.06), audio_mode="hush_drop", dread=True,
          hud_counters=[{"label": "LATCH", "value": "CLICKING", "tone": "warn"}, {"label": "EXIT", "value": "LOCKED", "tone": "danger"}],
          hud_right={"top": "BATHROOM", "value": "AJAR", "tone": "danger"}),
    ]),

    ("50/50 BATHROOM DILEMMA", 150, "hard_cut", "dilemma_hold", [
        B("br_b16", 3.4, "Bathroom left. Locked foyer right. Choose fast.",
          "bathroom_hall_ots", {"variant": "split_standoff", "captionYOffset": 56},
          pulse=148, hi="#FACC15", cam="whip_pan_behind", env="hallway",
          preset="sodium_hall", shake=2, zoom=(1.0, 1.05), dread=True,
          shots=[
              {"at": 0.0, "scene": "bathroom_hall_ots", "zoom": [1.0, 1.03], "shake": 2,
               "sceneProps": {"variant": "split_standoff", "splitPhase": 0, "captionYOffset": 56}},
              {"at": 0.50, "scene": "bathroom_hall_ots", "zoom": [1.03, 1.06], "shake": 2,
               "sceneProps": {"variant": "split_standoff", "splitPhase": 1, "captionYOffset": 56}}
          ],
          hud_counters=[{"label": "OPT A", "value": "SHOWER", "tone": "info"}, {"label": "OPT B", "value": "FOYER", "tone": "danger"}],
          hud_right={"top": "DECIDE", "value": "NOW", "tone": "warn"}),

        B("br_b17", 5.5, "Five seconds. A or B?",
          "bathroom_dilemma_backdrop", {},
          pulse=144, hi="#FACC15", cam="slow_creep_push", env="dilemma",
          preset="emergency_red", shake=1, zoom=(1.0, 1.0), dread=True,
          hide_hud=True, hide_captions=True,
          overlay=[{
              "type": "dilemma_countdown",
              "topLabel": "WHO DO YOU RISK?",
              "seconds": 5,
              "left": {
                  "key": "A",
                  "icon": "shower",
                  "title": "TRUST SHOWER CHLOE",
                  "riskLabel": "BATHROOM CLUES:",
                  "badges": ["✓ NO STAGED PROP", "✗ SNEAKERS INSIDE", "✗ DODGED ARM TEST"]
              },
              "right": {
                  "key": "B",
                  "icon": "lock",
                  "title": "TRUST FOYER CHLOE",
                  "riskLabel": "FOYER CLUES:",
                  "badges": ["✓ KNEW LEFT WRIST", "✗ EMPTY PAPER BAG", "✗ LOCKED THE EXIT"]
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
            "id": "amb_shower_muffled",
            "fromBeat": "br_b01",
            "toBeat": "br_b09",
            "gain": 0.56,
            "fadeInSec": 0.18,
            "fadeOutSec": 0.22,
            "loop": True,
            "fallbackPreset": "bathroom_shower_muffled",
            "soundPrompt": "1:55 AM quiet dark apartment hallway outside a closed bathroom door with muffled steady running shower water spray and faint bathroom exhaust fan hum inside, restrained psychological horror stillness, no voices, no music"
        },
        {
            "id": "amb_apartment_hush",
            "fromBeat": "br_b10",
            "toBeat": "br_b16",
            "leadInSec": 0.08,
            "gain": 0.50,
            "fadeInSec": 0.30,
            "fadeOutSec": 0.45,
            "loop": True,
            "fallbackPreset": "apartment_hush_drip",
            "soundPrompt": "Dead-silent 1:55 AM apartment hallway right after a shower shuts off, occasional slow hollow faucet water drips echoing behind a bathroom door and quiet low-end dread air pressure, no voices, no music"
        },
        {
            "id": "amb_bathroom_dilemma",
            "fromBeat": "br_b17",
            "toBeat": "br_b17",
            "leadInSec": 0.25,
            "gain": 0.44,
            "fadeInSec": 0.35,
            "fadeOutSec": 0.35,
            "loop": True,
            "fallbackPreset": "apartment_hush_drip",
            "soundPrompt": "Slow echoing bathroom water drip behind a door paired with restrained deep low-end psychological tension, no music, no voices"
        }
    ],
    "beatOverrides": {
        "br_b13": {"audioMode": "hush_drop"},
        "br_b15": {"audioMode": "hush_drop"}
    }
}

# ---- DIRECTOR 08B: DIEGETIC FOLEY & MOTIVATED SFX ----
FOLEY_08B = {
    "schemaVersion": "8.0",
    "cues": [
        {
            "id": "sfx_br_b01_cold_boom",
            "beatId": "br_b01",
            "offsetSec": 0.0,
            "durationSec": 0.78,
            "gain": 0.82,
            "fallbackSfx": "cold_open_boom",
            "motivation": "Instant 0.0s cold-paradox hook impact outside the steamy locked bathroom door at 1:55 AM",
            "soundPrompt": "Punchy deep cinematic thriller cold-open bass impact hit that stops viewers scrolling immediately, crisp dark sub drop, zero screech"
        },
        {
            "id": "sfx_br_b02_front_unlock",
            "beatId": "br_b02",
            "offsetSec": 0.22,
            "durationSec": 0.90,
            "gain": 0.84,
            "fallbackSfx": "handle_turn",
            "motivation": "Apartment front entry door unlocking and brass handle depressing as Foyer Chloe walks in",
            "soundPrompt": "Realistic close-mic key turning in an apartment front door lock and latch clicking open at night"
        },
        {
            "id": "sfx_br_b03_dread_pulse",
            "beatId": "br_b03",
            "offsetSec": 0.25,
            "durationSec": 1.25,
            "gain": 0.68,
            "fallbackSfx": "dread_sub_drop",
            "motivation": "Subtle psychological realization pulse as both voices trap you in the hallway",
            "soundPrompt": "Subtle cold psychological thriller sub-bass drop beneath quiet midnight apartment air"
        },
        {
            "id": "sfx_br_b05_shoes_stamp",
            "beatId": "br_b05",
            "offsetSec": 1.12,
            "durationSec": 0.65,
            "gain": 0.84,
            "fallbackSfx": "stamp_slam",
            "motivation": "Evidence stamp SHOES: ON slamming in exact sync as lace-up sneakers under the door gap are revealed",
            "soundPrompt": "Crisp heavy forensic evidence stamp slam impact synchronized with a chilling reveal, punchy low thud with dry mechanical snap"
        },
        {
            "id": "sfx_br_b05_shoes_drop",
            "beatId": "br_b05",
            "offsetSec": 1.16,
            "durationSec": 1.48,
            "gain": 0.76,
            "fallbackSfx": "dread_sub_drop",
            "motivation": "Cold low sub-bass drop proving someone stands fully dressed behind the running shower door",
            "soundPrompt": "Restrained chilling A24 psychological horror low sub-bass drop inside a quiet hallway"
        },
        {
            "id": "sfx_br_b06_heartbeat",
            "beatId": "br_b06",
            "offsetSec": 0.14,
            "durationSec": 2.35,
            "gain": 0.84,
            "fallbackSfx": "heartbeat",
            "motivation": "Close muffled adrenaline heartbeat as the silhouette stands motionless behind frosted glass",
            "soundPrompt": "Deep muffled close-mic human adrenaline heartbeat thumping slowly inside a quiet dark hallway"
        },
        {
            "id": "sfx_br_b09_shout_echo",
            "beatId": "br_b09",
            "offsetSec": 0.12,
            "durationSec": 0.90,
            "gain": 0.72,
            "fallbackSfx": "dread_sub_drop",
            "motivation": "Low hallway resonance thud anchoring the visual shout ripple arcs across both doors",
            "soundPrompt": "Subtle hollow apartment hallway acoustic thud synced to a tense shouted question"
        },
        {
            "id": "sfx_br_b09_silence_riser",
            "beatId": "br_b09",
            "offsetSec": 0.10,
            "durationSec": 1.15,
            "gain": 0.64,
            "fallbackSfx": "riser",
            "motivation": "Tightening psychological pressure as you shout the childhood arm-break test",
            "soundPrompt": "Subtle dark low-end cinematic psychological tension pressure swell building quietly for one second"
        },
        {
            "id": "sfx_br_b09_shower_off",
            "beatId": "br_b09",
            "offsetSec": 1.32,
            "durationSec": 1.10,
            "gain": 0.88,
            "fallbackSfx": "shower_shutoff",
            "motivation": "Bathroom shower valve abruptly clanking shut in mid-beat cut leaving dead silence",
            "soundPrompt": "Muffled indoor shower faucet valve snapping shut hard with brief metallic pipe thud followed by instant hushed dripping silence"
        },
        {
            "id": "sfx_br_b10_knob_rattle",
            "beatId": "br_b10",
            "offsetSec": 0.18,
            "durationSec": 1.25,
            "gain": 0.90,
            "fallbackSfx": "knob_rattle_slap",
            "motivation": "Brass bathroom door lever violently rattling and open palm slapping frosted glass from inside",
            "soundPrompt": "Tense muffled slap against frosted bathroom door glass followed by rapid aggressive brass door lever rattling from the inside"
        },
        {
            "id": "sfx_br_b10_dodge_drop",
            "beatId": "br_b10",
            "offsetSec": 1.35,
            "durationSec": 0.85,
            "gain": 0.80,
            "fallbackSfx": "dread_sub_drop",
            "motivation": "Ominous low thud as Shower Chloe refuses to answer which arm she broke",
            "soundPrompt": "Subtle dark psychological thriller low sub drop marking an evasive lie"
        },
        {
            "id": "sfx_br_b12_bag_hollow",
            "beatId": "br_b12",
            "offsetSec": 0.92,
            "durationSec": 0.95,
            "gain": 0.86,
            "fallbackSfx": "paper_bag_hollow",
            "motivation": "Dry weightless brown kraft paper takeout bag crinkling and tipping completely empty on the oak floor",
            "soundPrompt": "Close-mic dry hollow empty brown paper takeout bag brushing a leg and crinkling weightlessly as it tips open on hardwood floor"
        },
        {
            "id": "sfx_br_b12_bag_stamp",
            "beatId": "br_b12",
            "offsetSec": 1.41,
            "durationSec": 0.68,
            "gain": 0.86,
            "fallbackSfx": "stamp_slam",
            "motivation": "Evidence stamp BAG: EMPTY slamming right as the spotless hollow bag interior is exposed",
            "soundPrompt": "Heavy crisp forensic evidence stamp slam synchronized with a shocking visual clue reveal"
        },
        {
            "id": "sfx_br_b12_bag_drop",
            "beatId": "br_b12",
            "offsetSec": 1.46,
            "durationSec": 1.40,
            "gain": 0.76,
            "fallbackSfx": "dread_sub_drop",
            "motivation": "Sub-bass dread pulse as the takeout dinner proves to be a hollow prop",
            "soundPrompt": "Cold restrained A24 psychological horror low sub drop marking an impossible contradiction"
        },
        {
            "id": "sfx_br_b13_lied_slam",
            "beatId": "br_b13",
            "offsetSec": 1.30,
            "durationSec": 1.60,
            "gain": 0.90,
            "fallbackSfx": "cam4_dread_drop",
            "motivation": "Stomach-drop psychological slam as Foyer Chloe never glances down at the empty bag",
            "soundPrompt": "Bone-chilling A24 psychological horror low sub-bass stomach-drop reveal sting as a trusted sibling stares unblinkingly"
        },
        {
            "id": "sfx_br_b14_deadbolt_lock",
            "beatId": "br_b14",
            "offsetSec": 1.36,
            "durationSec": 0.85,
            "gain": 0.92,
            "fallbackSfx": "bolt_latch",
            "motivation": "Heavy brass front-door deadbolt sliding shut and clanking locked behind Foyer Chloe's back",
            "soundPrompt": "Crisp heavy metallic brass front door deadbolt thumbturn twisting and locking solid in a silent apartment foyer"
        },
        {
            "id": "sfx_br_b15_latch_click",
            "beatId": "br_b15",
            "offsetSec": 0.65,
            "durationSec": 0.55,
            "gain": 0.88,
            "fallbackSfx": "handle_turn",
            "motivation": "Bathroom thumb-lock clicking unlocked behind you in the steamy dark hallway",
            "soundPrompt": "Quiet sharp interior bathroom door thumb-latch clicking unlocked in a dead silent apartment"
        },
        {
            "id": "sfx_br_b15_door_creak",
            "beatId": "br_b15",
            "offsetSec": 1.02,
            "durationSec": 1.55,
            "gain": 0.90,
            "fallbackSfx": "creak",
            "motivation": "Steamy bathroom door creaking steadily wide open revealing Chloe fully dressed in sneakers",
            "soundPrompt": "Slow eerie wet interior wooden bathroom door hinge creaking open in hushed steam"
        },
        {
            "id": "sfx_br_b15_cold_sting",
            "beatId": "br_b15",
            "offsetSec": 2.04,
            "durationSec": 1.25,
            "gain": 0.82,
            "fallbackSfx": "sting",
            "motivation": "Dark A24 horror sting synced to the damp fully dressed Chloe standing in pouring steam",
            "soundPrompt": "Restrained dark A24 low sub-bass horror reveal slam inside a damp hallway, zero screech"
        },
        {
            "id": "sfx_br_b16_choice_pulse",
            "beatId": "br_b16",
            "offsetSec": 0.12,
            "durationSec": 2.7,
            "gain": 0.86,
            "fallbackSfx": "heartbeat",
            "motivation": "Urgent racing heartbeat framing open bathroom left vs locked foyer right",
            "soundPrompt": "Urgent racing muffled heartbeat pounding inside a silent dark apartment hallway"
        },
        {
            "id": "sfx_br_b16_choice_riser",
            "beatId": "br_b16",
            "offsetSec": 0.45,
            "durationSec": 2.90,
            "gain": 0.72,
            "fallbackSfx": "riser",
            "motivation": "Dark tension riser carrying cleanly from the split standoff into the 5-second countdown",
            "soundPrompt": "Escalating dark low-end psychological thriller tension riser swelling smoothly into a countdown choice"
        },
        {
            "id": "sfx_br_b17_countdown",
            "beatId": "br_b17",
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
        "br_b01": "Your sister yells... from the locked bathroom!",
        "br_b02": "Two seconds later — she unlocks the front door!",
        "br_b03": "One apartment. One sister. TWO voices yelling!",
        "br_b04": "Grab me a towel! The hot water died!",
        "br_b05": "You check under the door... she's wearing sneakers!",
        "br_b06": "Water running... standing DRY in sneakers!",
        "br_b07": "DON'T open it! I just left work!",
        "br_b08": "You freeze in the hall... test them both!",
        "br_b09": "Which arm did you break at camp?",
        "br_b10": "Quit stalling... unlock this door right now.",
        "br_b11": "Left wrist! Third grade! Grab your keys — RUN!",
        "br_b12": "You step past her — and bump her takeout bag!",
        "br_b13": "Completely EMPTY... yet she never even looks down.",
        "br_b14": "Behind her back — she locks the front deadbolt!",
        "br_b15": "Behind you... the bathroom clicks OPEN in steam!",
        "br_b16": "Bathroom LEFT — locked foyer RIGHT — choose fast!",
        "br_b17": "Five seconds! A... or B?!"
    }

    delivery_by_speaker = {
        "narrator": "High-energy, dramatic viral Shorts thriller storytelling — punchy staccato dynamics, vivid contrast, zero monotone",
        "bathroom_sis": "Impatient young woman calling through a steamy bathroom door — shifts cold, flat, and demanding when deflecting",
        "foyer_sis": "Breathless, urgent, frightened sister whispering warnings from the apartment foyer"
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
                "text": b["text"], "visualNote": f"v8.6 2D Animated Vector {b['scene']}"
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
        "storyId": "bathroom155",
        "storyLabel": "THE LOCKED BATHROOM (1:55 A.M.)",
        "storySubtitle": "v8.6 2D Animated Graphic-Novel Vector + Audio Directors",
        "hudUnitLabel": "HALLWAY",
        "preferredRenderMode": "2d",
        "preferredStalkerLook": "classic",
        "pacingMode": "snappy",
        "captionMode": "punch",
        "endingType": "dilemma_ab",
        "hudStyle": "minimal",
        "episodeNumber": 1,
        "episodeTitle": "THE LOCKED BATHROOM (1:55 A.M.)",
        "title": "The Locked Bathroom (1:55 A.M.)",
        "description": "Your sister yells from the locked steamy bathroom at 1:55 a.m. — two seconds later she unlocks the front door walking home from late shift. Sneakers stand motionless inside the dry bathroom door while the empty shower runs, yet the sister in the foyer carries an empty paper takeout bag and locks the front deadbolt behind her back. A: Trust Shower Chloe or B: Trust Foyer Chloe? #BehindTheLatch #HorrorStory #PsychologicalHorror",
        "mode": "cliffhanger",
        "clockStart": [1, 55, 0],
        "look": {
            "style": "2D Animated Graphic-Novel Vector + v8.6 Audio Directors",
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
        f"Generated {len(files)} v8.6 director layers -> {OUT_DIR} "
        f"({total_beats} beats, {total_words} words, {total_dur:.1f}s, "
        f"{len(AMBIENCE_08A['beds'])} ambience beds, {len(FOLEY_08B['cues'])} motivated foley cues)"
    )


if __name__ == "__main__":
    build()
