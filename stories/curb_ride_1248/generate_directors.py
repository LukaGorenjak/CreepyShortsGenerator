#!/usr/bin/env python3
"""
9-Director Generator for Behind The Latch v8.3.0 Flagship Standalone (Round 3):
  THE CURB RIDE (12:48 A.M.) — Schema v4.0 Intimate Domestic Cold-Paradox 50/50 Dilemma
Generates stories/curb_ride_1248/ep1/01_series_bible.json .. 08a_ambience.json + 08b_foley_sfx.json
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
            "id": "car_friend",
            "name": "DEVON (CAR)",
            "role": "antagonist",
            "voiceSlot": "stalker",
            "voiceFilter": "door_muffle",
            "elevenLabsPersona": "Overly casual, breezy best friend calling out from an idling car cabin in pouring midnight rain; subtly deflective impatience when pressed",
            "elevenLabsSettings": {
                "stability": 0.34,
                "similarity_boost": 0.78,
                "style": 0.56,
                "speed": 1.03,
                "use_speaker_boost": True
            },
            "appearance": {
                "skinTone": "#c99c80",
                "hairStyle": "short",
                "hairColor": "#13161f",
                "outfitType": "jacket",
                "outfitColor": "#171d29",
                "expression": "grin",
                "accessory": "none",
                "eyeBags": True,
                "bloodshot": True,
                "irisHex": "#cbd5e1",
                "stalkerLook": "classic"
            }
        },
        {
            "id": "phone_friend",
            "name": "DEVON (PHONE)",
            "role": "supporting",
            "voiceSlot": "caller",
            "voiceFilter": "telephone",
            "elevenLabsPersona": "Urgent, panicked best friend shouting over phone speaker from Highway 9, flipping suddenly into an eerily calm close-by question on Beat 13",
            "elevenLabsSettings": {
                "stability": 0.30,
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
        "curb_wide": {"type": "alley_street", "label": "Suburban Curb — Rainy Midnight Driveway"},
        "phone_pov": {"type": "small_room", "label": "Sidewalk — Wet OLED Smartphone POV"},
        "car_cabin": {"type": "vehicle_cabin", "label": "Silver Sedan — Driver Seat Across Open Door"},
        "windshield": {"type": "vehicle_cabin", "label": "Silver Sedan — Rain-Blind Windshield Macro"},
        "wet_lawn": {"type": "alley_street", "label": "Front Yard — Fallen Brass Keys in Wet Grass"},
        "house_ext": {"type": "alley_street", "label": "Two-Story House — 2nd-Floor Bedroom Window"},
        "dilemma": {"type": "threshold_peephole", "label": "Split Cyan Car vs Crimson House Backdrop"}
    }
}


def B(bid, dur, text, scene, props, pulse=114, hi="#FACC15",
      speaker="narrator", speaker_tag="", cam="slow_creep_push", env="curb_wide",
      preset="moonlit_fog", shake=2, flash=False, zoom=(1.0, 1.035), wash=None,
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
        B("cr_b01", 2.1, "Your best friend pulls up outside.",
          "curbride_driveway_car", {"variant": "wide_pullup"},
          pulse=116, hi="#FF6B6B", cam="snap_zoom_scare", env="curb_wide",
          preset="moonlit_fog", shake=5, zoom=(1.0, 1.05),
          shots=[
              {"at": 0.0, "scene": "curbride_driveway_car", "zoom": [1.0, 1.05], "shake": 5,
               "sceneProps": {"variant": "wide_pullup"}},
              {"at": 0.70, "scene": "curbride_driver_seat", "zoom": [1.0, 1.06], "shake": 2,
               "sceneProps": {"state": "pullup_glimpse"}}
          ],
          hud_counters=[{"label": "DRIVER", "value": "DEVON", "tone": "warn"}, {"label": "WEATHER", "value": "DOWNPOUR", "tone": "info"}],
          hud_right={"top": "CURB", "value": "SILVER SEDAN", "tone": "warn"}),

        B("cr_b02", 3.0, "Ten seconds after texting he's twenty minutes away.",
          "curbride_phone_text", {"state": "text_20min", "angle": "low_left"},
          pulse=120, hi="#38BDF8", cam="crouch_peek", env="phone_pov",
          preset="moonlit_fog", shake=2, zoom=(1.0, 1.05),
          hud_counters=[{"label": "TEXT", "value": "10 SEC AGO", "tone": "info"}, {"label": "SUSPECTS", "value": "2", "tone": "danger"}],
          hud_right={"top": "12:47 AM", "value": "20 MIN AWAY", "tone": "info"}),

        B("cr_b03", 2.7, "Same silver sedan. Same bumper dent. Engine still idling.",
          "curbride_driveway_car", {
              "variant": "bumper_dent_macro",
              "captionYOffset": 68,
              "hudMidSwitch": {
                  "at": 0.35,
                  "hudCounters": [
                      {"label": "BUMPER", "value": "SAME DENT", "tone": "warn"},
                      {"label": "DOORS", "value": "SHUT", "tone": "info"}
                  ],
                  "hudRightBadge": {"top": "ENGINE", "value": "IDLING", "tone": "warn"}
              }
          },
          pulse=122, hi="#FACC15", cam="handheld_walk", env="curb_wide",
          preset="bus_cabin_amber", shake=2, zoom=(1.0, 1.05),
          overlay=[{"type": "evidence_stamp", "text": "SAME DENT", "x": 736, "y": 792, "scale": 0.64, "angleDeg": -3, "tone": "warn", "startProg": 0.35, "endProg": 0.65}],
          shots=[
              {"at": 0.0, "scene": "curbride_driveway_car", "zoom": [1.0, 1.05], "shake": 2,
               "sceneProps": {"variant": "bumper_dent_macro", "captionYOffset": 68}},
              {"at": 0.66, "scene": "curbride_driveway_car", "zoom": [1.0, 1.05], "shake": 2,
               "sceneProps": {"variant": "sidewalk_ots", "phoneInRightHand": True, "phoneGlow": "cyan", "captionYOffset": 68}}
          ],
          hud_counters=[{"label": "MODEL", "value": "EXACT MATCH", "tone": "info"}, {"label": "DOORS", "value": "SHUT", "tone": "info"}],
          hud_right={"top": "ENGINE", "value": "IDLING", "tone": "warn"}),
    ]),

    ("CLUE 1: DEAD WIPERS", 124, "hard_cut", "hard_cut", [
        B("cr_b04", 2.9, "Signal lagged, man! Hop in, you're getting soaked.",
          "curbride_driver_seat", {"state": "waving_in", "captionYOffset": 34},
          pulse=120, hi="#FACC15", speaker="car_friend", speaker_tag="DEVON (CAR)",
          cam="slow_creep_push", env="car_cabin", preset="moonlit_fog",
          shake=1, zoom=(1.0, 1.05),
          hud_counters=[{"label": "DRIVER", "value": "CALLING OUT", "tone": "warn"}, {"label": "WINDOW", "value": "HALF DOWN", "tone": "info"}],
          hud_right={"top": "CAR", "value": "DEVON", "tone": "warn"}),

        B("cr_b05", 2.9, "Pouring rain. Yet his wipers are completely off.",
          "curbride_windshield_macro", {
              "framing": "rain_blind",
              "captionYOffset": 72,
              "hudMidSwitch": {
                  "at": 0.36,
                  "hudCounters": [
                      {"label": "CLUE 1", "value": "WIPERS OFF", "tone": "danger"},
                      {"label": "WEATHER", "value": "DOWNPOUR", "tone": "info"}
                  ],
                  "hudRightBadge": {"top": "WIPERS", "value": "DEAD FLAT", "tone": "danger"}
              }
          },
          pulse=128, hi="#FF6B6B", cam="window_pan_reflection", env="windshield",
          preset="moonlit_fog", shake=3, zoom=(1.0, 1.05),
          overlay=[{"type": "evidence_stamp", "text": "WIPERS: OFF", "x": 716, "y": 968, "scale": 0.68, "angleDeg": -3, "tone": "danger", "startProg": 0.36, "endProg": 0.65}],
          shots=[
              {"at": 0.0, "scene": "curbride_windshield_macro", "zoom": [1.0, 1.05], "shake": 3,
               "sceneProps": {"framing": "rain_blind", "captionYOffset": 72}},
              {"at": 0.66, "scene": "curbride_windshield_macro", "zoom": [1.0, 1.07], "shake": 2,
               "sceneProps": {"framing": "glass_rivulets_macro", "captionYOffset": 72}}
          ],
          hud_counters=[{"label": "WIPERS", "value": "CHECKING", "tone": "warn"}, {"label": "WEATHER", "value": "DOWNPOUR", "tone": "info"}],
          hud_right={"top": "GLASS", "value": "RAIN-BLIND", "tone": "warn"}),

        B("cr_b06", 2.9, "He drove blind. Eyes locked on you.",
          "curbride_windshield_macro", {"framing": "tight_eyes", "captionYOffset": 46},
          pulse=130, hi="#FF6B6B", cam="dolly_zoom_vertigo", env="windshield",
          preset="moonlit_fog", shake=2, zoom=(1.0, 1.07), dread=True,
          hud_counters=[{"label": "CLUE 1", "value": "WIPERS OFF", "tone": "danger"}, {"label": "GAZE", "value": "UNBLINKING", "tone": "danger"}],
          hud_right={"top": "CAR", "value": "NO WIPERS", "tone": "danger"}),

        B("cr_b07", 2.6, "You step back and hit call on Devon.",
          "curbride_phone_text", {"state": "calling", "angle": "dial_right"},
          pulse=126, hi="#38BDF8", cam="whip_pan_behind", env="phone_pov",
          preset="moonlit_fog", shake=2, zoom=(1.0, 1.05),
          shots=[
              {"at": 0.0, "scene": "curbride_driveway_car", "zoom": [1.0, 1.05], "shake": 2,
               "sceneProps": {"variant": "sidewalk_ots", "stepBack": True, "phoneInRightHand": True, "phoneUp": True}},
              {"at": 0.42, "scene": "curbride_phone_text", "zoom": [1.0, 1.06], "shake": 2,
               "sceneProps": {"state": "calling", "angle": "dial_right"}}
          ],
          hud_counters=[{"label": "CALL", "value": "DIALING", "tone": "info"}, {"label": "SUSPECTS", "value": "2", "tone": "danger"}],
          hud_right={"top": "PHONE", "value": "RINGING", "tone": "info"}),
    ]),

    ("THE PLAYLIST TEST", 130, "hard_cut", "hard_cut", [
        B("cr_b08", 3.2, "Don't get in! I'm still on Highway Nine!",
          "curbride_phone_text", {
              "state": "connected_hwy",
              "angle": "speaker_left",
              "subtitle": "00:02 · LIVE",
              "captionYOffset": 44,
              "hudMidSwitch": {
                  "at": 0.42,
                  "hudCounters": [
                      {"label": "CLAIM", "value": "HWY 9", "tone": "info"},
                      {"label": "SUSPECTS", "value": "2", "tone": "danger"}
                  ],
                  "hudRightBadge": {"top": "AUDIO", "value": "SPEAKER ON", "tone": "info"}
              }
          },
          pulse=132, hi="#38BDF8", speaker="phone_friend", speaker_tag="DEVON (PHONE)",
          cam="handheld_walk", env="phone_pov", preset="moonlit_fog",
          shake=4, zoom=(1.0, 1.05),
          shots=[
              {"at": 0.0, "scene": "curbride_phone_text", "zoom": [1.0, 1.05], "shake": 4,
               "sceneProps": {"state": "connected_hwy", "angle": "speaker_left", "subtitle": "00:02 · LIVE", "captionYOffset": 44}},
              {"at": 0.62, "scene": "curbride_driver_seat", "zoom": [1.0, 1.06], "shake": 2, "speakerTag": "",
               "sceneProps": {"state": "listening_outside", "captionYOffset": 44}}
          ],
          hud_counters=[{"label": "CALL", "value": "CONNECTED", "tone": "info"}, {"label": "SUSPECTS", "value": "2", "tone": "danger"}],
          hud_right={"top": "AUDIO", "value": "SPEAKER ON", "tone": "info"}),

        B("cr_b09", 3.1, "You test them. Name our playlist.",
          "curbride_driver_seat", {"state": "listening_test"},
          pulse=130, hi="#FACC15", cam="slow_creep_push", env="car_cabin",
          preset="moonlit_fog", shake=2, zoom=(1.0, 1.05),
          shots=[
              {"at": 0.0, "scene": "curbride_driveway_car", "zoom": [1.0, 1.05], "shake": 2,
               "sceneProps": {"variant": "sidewalk_ots", "framing": "close_ots", "phoneInRightHand": True, "phoneUp": True, "speakingTest": True}},
              {"at": 0.50, "scene": "curbride_driver_seat", "zoom": [1.0, 1.06], "shake": 2,
               "sceneProps": {"state": "listening_test"}}
          ],
          hud_counters=[{"label": "TEST", "value": "PLAYLIST?", "tone": "warn"}, {"label": "SUSPECTS", "value": "2", "tone": "danger"}],
          hud_right={"top": "CAR DEVON", "value": "SILENT", "tone": "warn"}),

        B("cr_b10", 3.0, "Quit stalling. Get in right now.",
          "curbride_driver_seat", {
              "state": "freeze_dodge",
              "captionYOffset": 64,
              "hudMidSwitch": {
                  "at": 0.45,
                  "hudCounters": [
                      {"label": "CAR TEST", "value": "DODGED", "tone": "danger"},
                      {"label": "CLUE 1", "value": "WIPERS OFF", "tone": "danger"}
                  ],
                  "hudRightBadge": {"top": "CAR", "value": "EVADED", "tone": "danger"}
              }
          },
          pulse=134, hi="#FF6B6B", speaker="car_friend", speaker_tag="DEVON (CAR)",
          cam="driver_mirror_peek", env="car_cabin", preset="emergency_red",
          shake=4, zoom=(1.0, 1.06),
          hud_counters=[{"label": "CAR TEST", "value": "WAITING", "tone": "warn"}, {"label": "CLUE 1", "value": "WIPERS OFF", "tone": "danger"}],
          hud_right={"top": "CAR", "value": "DEFLECTING", "tone": "warn"}),

        B("cr_b11", 2.9, "Midnight Static! Back away and lock your door!",
          "curbride_phone_text", {"state": "passed_test", "angle": "relief_green", "subtitle": "00:11 · VERIFIED", "captionYOffset": 44},
          pulse=122, hi="#22C55E", speaker="phone_friend", speaker_tag="DEVON (PHONE)",
          cam="crouch_peek", env="phone_pov", preset="moonlit_fog",
          shake=2, zoom=(1.0, 1.05),
          shots=[
              {"at": 0.0, "scene": "curbride_phone_text", "zoom": [1.0, 1.05], "shake": 2,
               "sceneProps": {"state": "passed_test", "angle": "relief_green", "subtitle": "00:11 · VERIFIED", "captionYOffset": 44}},
              {"at": 0.60, "scene": "curbride_driveway_car", "zoom": [1.0, 1.05], "shake": 2, "speakerTag": "",
               "sceneProps": {"variant": "sidewalk_ots", "stepBack": True, "onGrass": True, "phoneInRightHand": True, "phoneGlow": "green", "captionYOffset": 44}}
          ],
          hud_counters=[{"label": "PHONE TEST", "value": "PASSED", "tone": "ok"}, {"label": "CAR TEST", "value": "DODGED", "tone": "danger"}],
          hud_right={"top": "SAFE?", "value": "RUN HOME", "tone": "ok"}),
    ]),

    ("THE DOUBLE-FLIP", 136, "hard_cut", "hard_cut", [
        B("cr_b12", 3.1, "Your hands shake. Your keys hit wet grass.",
          "curbride_grass_keys", {
              "hudMidSwitch": {
                  "at": 0.44,
                  "hudCounters": [
                      {"label": "HOUSE KEYS", "value": "DROPPED", "tone": "danger"},
                      {"label": "PHONE", "value": "LIVE", "tone": "info"}
                  ],
                  "hudRightBadge": {"top": "LAWN", "value": "WET GRASS", "tone": "danger"}
              }
          },
          pulse=132, hi="#FACC15", cam="crouch_peek", env="wet_lawn",
          preset="moonlit_fog", shake=4, zoom=(1.0, 1.05),
          hud_counters=[{"label": "HOUSE KEYS", "value": "SHAKING", "tone": "warn"}, {"label": "PHONE", "value": "LIVE", "tone": "info"}],
          hud_right={"top": "GRIP", "value": "SLIPPING", "tone": "warn"}),

        B("cr_b13", 3.5, "Wait. Why'd you drop your keys in the grass?",
          "curbride_phone_text", {
              "state": "knew_keys",
              "angle": "crimson_dutch",
              "subtitle": "00:15 · LIVE",
              "captionYOffset": 44,
              "hudMidSwitch": {
                  "at": 0.42,
                  "hudCounters": [
                      {"label": "CLUE 2", "value": "SAW KEYS", "tone": "danger"},
                      {"label": "SIGNAL", "value": "LOCAL?", "tone": "danger"}
                  ],
                  "hudRightBadge": {"top": "PHONE", "value": "WATCHING", "tone": "danger"}
              }
          },
          pulse=144, hi="#FF6B6B", speaker="phone_friend", speaker_tag="DEVON (PHONE)",
          cam="snap_zoom_scare", env="phone_pov", preset="emergency_red",
          shake=6, zoom=(1.0, 1.06), audio_mode="hush_drop", dread=True,
          shots=[
              {"at": 0.0, "scene": "curbride_phone_text", "zoom": [1.0, 1.04], "shake": 5,
               "sceneProps": {"state": "knew_keys", "angle": "crimson_dutch", "dangerPhase": False, "subtitle": "00:15 · LIVE", "captionYOffset": 44}},
              {"at": 0.42, "scene": "curbride_phone_text", "zoom": [1.04, 1.08], "shake": 6,
               "sceneProps": {"state": "knew_keys", "angle": "crimson_dutch", "dangerPhase": True, "subtitle": "00:16 · LIVE", "captionYOffset": 44}}
          ],
          hud_counters=[{"label": "PHONE", "value": "LIVE", "tone": "info"}, {"label": "HOUSE KEYS", "value": "DROPPED", "tone": "warn"}],
          hud_right={"top": "PHONE", "value": "LIVE", "tone": "info"}),

        B("cr_b14", 3.1, "Right behind you, your bedroom window snaps dark.",
          "curbride_house_window", {
              "snapAt": 0.72,
              "hudMidSwitch": {
                  "at": 0.72,
                  "hudCounters": [
                      {"label": "BEDROOM", "value": "DARK", "tone": "danger"},
                      {"label": "CLUE 2", "value": "SAW KEYS", "tone": "danger"}
                  ],
                  "hudRightBadge": {"top": "UPSTAIRS", "value": "LIGHTS OUT", "tone": "danger"}
              }
          },
          pulse=148, hi="#FF6B6B", cam="look_up_reveal", env="house_ext",
          preset="emergency_red", shake=7, zoom=(1.0, 1.06), dread=True,
          hud_counters=[{"label": "BEDROOM", "value": "LIT", "tone": "warn"}, {"label": "CLUE 2", "value": "SAW KEYS", "tone": "danger"}],
          hud_right={"top": "UPSTAIRS", "value": "WINDOW LIT", "tone": "warn"}),

        B("cr_b15", 3.3, "Inside the sedan, he shoves the door wide.",
          "curbride_driver_seat", {
              "state": "door_shove",
              "hudMidSwitch": {
                  "at": 0.28,
                  "hudCounters": [
                      {"label": "DOOR", "value": "SHOVED WIDE", "tone": "danger"},
                      {"label": "HOUSE", "value": "DARK", "tone": "danger"}
                  ],
                  "hudRightBadge": {"top": "STATUS", "value": "BOTH SUSPECT", "tone": "danger"}
              }
          },
          pulse=152, hi="#FF6B6B", cam="dolly_zoom_vertigo", env="car_cabin",
          preset="emergency_red", shake=5, zoom=(1.0, 1.05), audio_mode="hush_drop", dread=True,
          hud_counters=[{"label": "DOORS", "value": "SHUT", "tone": "warn"}, {"label": "HOUSE", "value": "DARK", "tone": "danger"}],
          hud_right={"top": "SEDAN", "value": "IDLING", "tone": "warn"}),
    ]),

    ("50/50 CURB DILEMMA", 150, "hard_cut", "dilemma_hold", [
        B("cr_b16", 3.6, "Car door left. Dark house right. Choose fast.",
          "curbride_driveway_car", {"variant": "split_house_car", "captionYOffset": 56},
          pulse=146, hi="#FACC15", cam="whip_pan_behind", env="curb_wide",
          preset="moonlit_fog", shake=2, zoom=(1.0, 1.05), dread=True,
          shots=[
              {"at": 0.0, "scene": "curbride_driveway_car", "zoom": [1.0, 1.03], "shake": 2,
               "sceneProps": {"variant": "split_house_car", "splitPhase": 0, "captionYOffset": 56}},
              {"at": 0.50, "scene": "curbride_driveway_car", "zoom": [1.03, 1.06], "shake": 2,
               "sceneProps": {"variant": "split_house_car", "splitPhase": 1, "captionYOffset": 56}}
          ],
          hud_counters=[{"label": "OPT A", "value": "OPEN CAR", "tone": "info"}, {"label": "OPT B", "value": "DARK HOUSE", "tone": "danger"}],
          hud_right={"top": "KEYS", "value": "ON LAWN", "tone": "warn"}),

        B("cr_b17", 5.5, "Five seconds. A or B?",
          "curbride_dilemma_backdrop", {},
          pulse=142, hi="#FACC15", cam="slow_creep_push", env="dilemma",
          preset="emergency_red", shake=1, zoom=(1.0, 1.0), dread=True,
          hide_hud=True, hide_captions=True,
          overlay=[{
              "type": "dilemma_countdown",
              "topLabel": "WHO DO YOU TRUST?",
              "seconds": 5,
              "left": {
                  "key": "A",
                  "icon": "car",
                  "title": "GET IN THE CAR",
                  "riskLabel": "CAR CLUES:",
                  "badges": ["✓ EXACT SEDAN", "✗ WIPERS OFF", "✗ DODGED TEST"]
              },
              "right": {
                  "key": "B",
                  "icon": "house",
                  "title": "RUN INSIDE HOUSE",
                  "riskLabel": "CALLER / HOUSE:",
                  "badges": ["✓ KNEW PLAYLIST", "✗ SAW YOUR KEYS", "✗ LIGHTS OUT"]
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
        "4": {"droneFreqHz": 35},
        "5": {"droneFreqHz": 33}
    },
    "beds": [
        {
            "id": "amb_curb_midnight_rain",
            "fromBeat": "cr_b01",
            "toBeat": "cr_b16",
            "gain": 0.56,
            "fadeInSec": 0.20,
            "fadeOutSec": 0.50,
            "loop": True,
            "fallbackPreset": "curb_rain_night",
            "soundPrompt": "12:48 AM warm suburban residential street in steady midnight rain pattering continuously on wet asphalt, windshield glass, and front-yard grass, faint low steady idling car sedan engine humming at the curb, subtle rising psychological thriller tension, realistic atmospheric field recording, no voices, no music"
        },
        {
            "id": "amb_curb_dilemma_rain",
            "fromBeat": "cr_b17",
            "toBeat": "cr_b17",
            "leadInSec": 0.30,
            "gain": 0.44,
            "fadeInSec": 0.35,
            "fadeOutSec": 0.35,
            "loop": True,
            "fallbackPreset": "curb_rain_night",
            "soundPrompt": "Tense midnight rainstorm on a suburban curb with soft idling car engine hum and restrained deep low-end suspense pressure, no music, no voices"
        }
    ],
    "beatOverrides": {
        "cr_b13": {"audioMode": "hush_drop"},
        "cr_b15": {"audioMode": "hush_drop"}
    }
}

# ---- DIRECTOR 08B: DIEGETIC FOLEY & MOTIVATED SFX ----
FOLEY_08B = {
    "schemaVersion": "8.0",
    "cues": [
        {
            "id": "sfx_cr_b01_cold_boom",
            "beatId": "cr_b01",
            "offsetSec": 0.0,
            "durationSec": 0.80,
            "gain": 0.82,
            "fallbackSfx": "cold_open_boom",
            "motivation": "Instant 0.0s cold-paradox hook impact as headlights cut across the dark midnight rain",
            "soundPrompt": "Punchy deep cinematic thriller cold-open bass impact hit that stops viewers scrolling immediately, crisp dark sub drop, zero cheesy screech"
        },
        {
            "id": "sfx_cr_b01_car_pullup",
            "beatId": "cr_b01",
            "offsetSec": 0.16,
            "durationSec": 1.65,
            "gain": 0.84,
            "fallbackSfx": "car_pullup_brakes",
            "motivation": "Silver sedan tires rolling across wet rain-slick suburban asphalt and braking gently to an idle stop right at the curb",
            "soundPrompt": "Car tires rolling over wet rainy asphalt slowing to a smooth halt at a suburban curb with soft damp brake settle and low idling sedan engine hum, realistic outdoor night foley"
        },
        {
            "id": "sfx_cr_b02_screen_wake",
            "beatId": "cr_b02",
            "offsetSec": 0.22,
            "durationSec": 1.25,
            "gain": 0.70,
            "fallbackSfx": "dread_sub_drop",
            "motivation": "Subtle tense psychological realization pulse as you stare down at Devon's text sent ten seconds earlier",
            "soundPrompt": "Restrained cold psychological realization sub-bass pulse as you look down at a glowing phone message sent ten seconds ago, realistic thriller sound design, no vibration buzz"
        },
        {
            "id": "sfx_cr_b03_idle_rumble",
            "beatId": "cr_b03",
            "offsetSec": 0.10,
            "durationSec": 2.45,
            "gain": 0.84,
            "fallbackSfx": "car_idle_rumble",
            "motivation": "Warm low muffled idling sedan engine purring steadily outdoors in the pouring rain while doors stay shut",
            "soundPrompt": "Realistic low warm idling sedan engine humming steadily outdoors on a rainy midnight curb with doors shut, grounded automotive ambience foley"
        },
        {
            "id": "sfx_cr_b04_window_down",
            "beatId": "cr_b04",
            "offsetSec": 0.04,
            "durationSec": 0.58,
            "gain": 0.82,
            "fallbackSfx": "window_roll_down",
            "motivation": "Crisp electric passenger power-window zip rolling halfway down as Devon leans across to call out",
            "soundPrompt": "Crisp electric sedan car window rolling halfway down with soft wet rubber glass seal zip and gentle stop thump in midnight rain, realistic automotive foley"
        },
        {
            "id": "sfx_cr_b04_idle_bed",
            "beatId": "cr_b04",
            "offsetSec": 0.18,
            "durationSec": 2.40,
            "gain": 0.46,
            "fallbackSfx": "car_idle_rumble",
            "motivation": "Continuous soft idling sedan engine presence continuing seamlessly while window opens",
            "soundPrompt": "Soft continuous low idling sedan engine hum audible through a half-lowered passenger window in midnight rain"
        },
        {
            "id": "sfx_cr_b05_wipers_stamp",
            "beatId": "cr_b05",
            "offsetSec": 1.04,
            "durationSec": 0.70,
            "gain": 0.84,
            "fallbackSfx": "stamp_slam",
            "motivation": "Evidence stamp WIPERS: OFF slamming in exact sync as the motionless rubber blades are revealed on rain-blind glass",
            "soundPrompt": "Heavy crisp forensic evidence stamp slam impact synchronized with a sudden chilling realization reveal, punchy low thud with dry mechanical snap"
        },
        {
            "id": "sfx_cr_b05_dread_drop",
            "beatId": "cr_b05",
            "offsetSec": 1.08,
            "durationSec": 1.55,
            "gain": 0.78,
            "fallbackSfx": "dread_sub_drop",
            "motivation": "Cold A24 low sub-bass drop beneath pouring rain as you realize he drove blind with zero wipers",
            "soundPrompt": "Restrained chilling A24 psychological horror low sub-bass drop beneath rain pattering on a car windshield, cold ominous dread, no screech"
        },
        {
            "id": "sfx_cr_b06_tight_heartbeat",
            "beatId": "cr_b06",
            "offsetSec": 0.12,
            "durationSec": 2.35,
            "gain": 0.86,
            "fallbackSfx": "heartbeat",
            "motivation": "Close muffled adrenaline pulse as unblinking eyes stare straight through the wet glass",
            "soundPrompt": "Deep muffled close-mic human adrenaline heartbeat thumping slowly three times beneath midnight rain on glass, grounded suspense foley"
        },
        {
            "id": "sfx_cr_b06_creeping_riser",
            "beatId": "cr_b06",
            "offsetSec": 0.60,
            "durationSec": 2.15,
            "gain": 0.56,
            "fallbackSfx": "riser",
            "motivation": "Restrained creeping low-frequency tension swell beneath unblinking stare leading into stepping back to dial",
            "soundPrompt": "Restrained creeping low-end psychological dread pressure swell beneath steady midnight rain, subtle A24 suspense, no harsh siren"
        },
        {
            "id": "sfx_cr_b07_phone_ringback",
            "beatId": "cr_b07",
            "offsetSec": 0.08,
            "durationSec": 2.2,
            "gain": 0.86,
            "fallbackSfx": "phone_ringback",
            "motivation": "Thumb tapping Call on smartphone glass followed by authentic muted cellular speakerphone ringback tone",
            "soundPrompt": "Soft modern smartphone screen tap followed by one authentic muted outgoing cellular speakerphone ringback tone outdoors in midnight rain, zero harsh landline beeps"
        },
        {
            "id": "sfx_cr_b08_call_connect",
            "beatId": "cr_b08",
            "offsetSec": 0.05,
            "durationSec": 0.35,
            "gain": 0.52,
            "fallbackSfx": "phone_confirm_soft",
            "motivation": "Single clean muted smartphone speakerphone call-connect tone (zero harsh white-noise static!)",
            "soundPrompt": "Short clean subtle modern mobile phone call connect pip, crisp grounded foley with zero background static"
        },
        {
            "id": "sfx_cr_b09_test_riser",
            "beatId": "cr_b09",
            "offsetSec": 0.20,
            "durationSec": 2.2,
            "gain": 0.64,
            "fallbackSfx": "riser",
            "motivation": "Tightening psychological silence pressure while Driver Devon stares without answering the playlist question",
            "soundPrompt": "Subtle dark low-end cinematic psychological tension pressure swell building quietly for two seconds, restrained A24 suspense, no high siren"
        },
        {
            "id": "sfx_cr_b10_dodge_stamp",
            "beatId": "cr_b10",
            "offsetSec": 1.35,
            "durationSec": 0.75,
            "gain": 0.80,
            "fallbackSfx": "dread_sub_drop",
            "motivation": "Low ominous dread thud right as Car Devon deflects naming the playlist",
            "soundPrompt": "Subtle dark psychological thriller low sub drop marking an evasive lie"
        },
        {
            "id": "sfx_cr_b11_verified_chime",
            "beatId": "cr_b11",
            "offsetSec": 0.28,
            "durationSec": 0.45,
            "gain": 0.54,
            "fallbackSfx": "phone_confirm_soft",
            "motivation": "Warm muted single low-mid smartphone UI confirmation tone as Phone Devon correctly names Midnight Static",
            "soundPrompt": "Single soft muted warm low-mid smartphone confirmation chime, understated psychological thriller sound design, zero harsh scanner beep"
        },
        {
            "id": "sfx_cr_b12_keys_grass",
            "beatId": "cr_b12",
            "offsetSec": 1.36,
            "durationSec": 0.85,
            "gain": 0.92,
            "fallbackSfx": "keys_drop_grass",
            "motivation": "Brass house keys slipping from trembling gloved fingers and landing with a dampened metallic clink and wet-turf thud in exact sync with touchdown (p=0.44)",
            "soundPrompt": "Cluster of house keys slipping from trembling fingers with a brief muted metallic clink and landing with a soft dampened wet-grass turf thud in midnight rain, realistic close-up foley"
        },
        {
            "id": "sfx_cr_b13_saw_keys_drop",
            "beatId": "cr_b13",
            "offsetSec": 1.45,
            "durationSec": 1.75,
            "gain": 0.90,
            "fallbackSfx": "cam4_dread_drop",
            "motivation": "Stomach-drop psychological dread slam the exact instant Phone Devon reveals he saw your keys drop in the grass",
            "soundPrompt": "Bone-chilling A24 psychological horror low sub-bass stomach-drop reveal sting with faint cold metallic shimmer as a caller proves they are watching you right now, no screech"
        },
        {
            "id": "sfx_cr_b14_bedroom_snap",
            "beatId": "cr_b14",
            "offsetSec": 2.22,
            "durationSec": 1.15,
            "gain": 0.92,
            "fallbackSfx": "light_switch_snap",
            "motivation": "Single crisp bedroom light-switch CLACK + instant deep sub-bass drop synced strictly to p=0.72 ('SNAPS DARK.')",
            "soundPrompt": "Single crisp electrical bedroom wall light-switch clack turning off sharply followed by a cold deep cinematic sub-bass drop, realistic thriller foley"
        },
        {
            "id": "sfx_cr_b15_door_wide_sting",
            "beatId": "cr_b15",
            "offsetSec": 0.86,
            "durationSec": 0.95,
            "gain": 0.92,
            "fallbackSfx": "car_door_shove",
            "motivation": "Shut car door latch popping and violently swinging wide open on wet hinges (p=0.26..0.48), hitting the hollow metal door-check stop right at 1.32s",
            "soundPrompt": "Shut sedan door latch popping open and door shoved rapidly wide on wet hinges in midnight rain stopping cleanly against the metal door-check limiter, realistic automotive foley"
        },
        {
            "id": "sfx_cr_b15_cold_sting",
            "beatId": "cr_b15",
            "offsetSec": 1.50,
            "durationSec": 1.65,
            "gain": 0.84,
            "fallbackSfx": "sting",
            "motivation": "Dark A24 horror reveal slam synced cleanly right as the car door hits full stop wide open",
            "soundPrompt": "Restrained dark A24 low sub-bass horror reveal slam with hollow metallic car-chassis resonance, no cheap screech"
        },
        {
            "id": "sfx_cr_b16_choice_pulse",
            "beatId": "cr_b16",
            "offsetSec": 0.12,
            "durationSec": 2.8,
            "gain": 0.86,
            "fallbackSfx": "heartbeat",
            "motivation": "Pounding urgent pulse as camera frames open car door left and pitch-dark house right",
            "soundPrompt": "Urgent racing muffled heartbeat thumping beneath heavy rain as a choice closes in, grounded thriller foley"
        },
        {
            "id": "sfx_cr_b16_choice_riser",
            "beatId": "cr_b16",
            "offsetSec": 0.45,
            "durationSec": 3.05,
            "gain": 0.72,
            "fallbackSfx": "riser",
            "motivation": "Escalating dark psychological tension riser carrying seamlessly from the split-choice standoff into the 5-second dilemma countdown",
            "soundPrompt": "Escalating dark low-end psychological thriller tension riser swelling cleanly into a final countdown choice, restrained A24 suspense, no harsh screech"
        },
        {
            "id": "sfx_cr_b17_countdown",
            "beatId": "cr_b17",
            "offsetSec": 0.0,
            "durationSec": 5.5,
            "gain": 0.78,
            "fallbackSfx": "countdown_tick",
            "motivation": "5-second A/B survival dilemma stopwatch countdown ticking 5..1 into heavy 0-second sub slam",
            "soundPrompt": "Five crisp steady mechanical stopwatch ticks one second apart building low cinematic bass tension and landing on a heavy dark bass hit at five seconds"
        }
    ]
}


def build():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    clip_arc, s_clips = [], []
    cam_beats, light_clips, light_beats, voice_dir = {}, {}, {}, {}

    vp_map = {
        "cr_b01": "Your best friend pulls up outside!",
        "cr_b02": "TEN seconds after texting... he's twenty minutes away!",
        "cr_b03": "Same silver sedan. Same bumper dent. Engine still idling...",
        "cr_b04": "Signal lagged, man! Hop in — you're getting soaked!",
        "cr_b05": "Pouring rain... yet his wipers are COMPLETELY off!",
        "cr_b06": "He drove blind — eyes LOCKED on you!",
        "cr_b07": "You step back... and hit CALL on Devon!",
        "cr_b08": "DON'T get in! I'm still on Highway Nine!",
        "cr_b09": "You test them... name our playlist.",
        "cr_b10": "Quit stalling... get in right now.",
        "cr_b11": "Midnight Static! Back away and LOCK your door!",
        "cr_b12": "Your hands shake — your keys HIT wet grass!",
        "cr_b13": "Wait... why'd you drop your keys in the grass?",
        "cr_b14": "Right behind you... your bedroom window SNAPS dark!",
        "cr_b15": "Inside the sedan... he shoves the door wide.",
        "cr_b16": "Car door LEFT — dark house RIGHT — choose fast!",
        "cr_b17": "Five seconds! A... or B?!"
    }

    delivery_by_speaker = {
        "narrator": "High-energy, dramatic viral Shorts thriller storytelling — punchy staccato dynamics, vivid contrast, zero monotone",
        "car_friend": "Breezy, too-eager best friend leaning from an idling car cabin — turns flat and pushy when deflecting",
        "phone_friend": "Panicked urgent friend yelling over speakerphone — drops to bone-chilling calm whisper on Beat 13"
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
                "text": b["text"], "visualNote": f"v8.4 2D Animated Vector {b['scene']}"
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
        "storyId": "curbride1248",
        "storyLabel": "THE CURB RIDE (12:48 A.M.)",
        "storySubtitle": "v8.4 2D Animated Graphic-Novel Vector + Audio Directors",
        "hudUnitLabel": "CURBSIDE",
        "preferredRenderMode": "2d",
        "preferredStalkerLook": "classic",
        "pacingMode": "snappy",
        "captionMode": "punch",
        "endingType": "dilemma_ab",
        "hudStyle": "minimal",
        "episodeNumber": 1,
        "episodeTitle": "THE CURB RIDE (12:48 A.M.)",
        "title": "The Curb Ride (12:48 A.M.)",
        "description": "Your best friend pulls up outside your house at 12:48 a.m. — ten seconds after texting he's twenty minutes away. His wipers are off in pouring rain, he dodges your playlist test, and then your friend on the phone asks why you dropped your keys in the grass right as your bedroom light snaps dark. A: Get in the Car or B: Run Inside House? #BehindTheLatch #HorrorStory #PsychologicalHorror",
        "mode": "cliffhanger",
        "clockStart": [0, 48, 0],
        "look": {
            "style": "2D Animated Graphic-Novel Vector + v8.4 Audio Directors",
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

    legacy_08 = OUT_DIR / "08_audio.json"
    if legacy_08.exists():
        legacy_08.unlink()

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
        f"Generated {len(files)} v8.3 R3 director layers -> {OUT_DIR} "
        f"({total_beats} beats, {total_words} words, {total_dur:.1f}s, "
        f"{len(AMBIENCE_08A['beds'])} ambience beds, {len(FOLEY_08B['cues'])} motivated foley cues)"
    )


if __name__ == "__main__":
    build()
