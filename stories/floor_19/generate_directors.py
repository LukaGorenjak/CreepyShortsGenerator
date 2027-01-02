#!/usr/bin/env python3
"""
10-Director Generator for Behind The Latch v9.0.0 Standalone Pure 2D Vector Short:
  FLOOR 19 (11:58 P.M.) — Non-house Liminal Elevator Cold-Paradox 50/50 Dilemma
Generates stories/floor_19/ep1/01_series_bible.json .. 08a_ambience.json + 08b_foley_sfx.json + 09_qa_report.json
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
            "elevenLabsPersona": "High-energy, dramatic late-night viral Shorts storyteller with razor-sharp staccato pacing, hushed breath hooks, and escalating claustrophobic tension — zero monotone",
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
            "id": "dispatch",
            "name": "INTERCOM",
            "role": "antagonist",
            "voiceSlot": "stalker",
            "voiceFilter": "bluetooth_tinny",
            "elevenLabsPersona": "Calm, clipped building security voice over a tinny ceiling elevator brass speaker — turns eerily urgent and metallic when commanding you to pull Stop",
            "elevenLabsSettings": {
                "stability": 0.36,
                "similarity_boost": 0.78,
                "style": 0.58,
                "speed": 1.04,
                "use_speaker_boost": True
            },
            "appearance": {
                "skinTone": "#989584",
                "hairStyle": "shoulder",
                "hairColor": "#111827",
                "outfitType": "trenchcoat",
                "outfitColor": "#1c2430",
                "expression": "grin",
                "accessory": "none",
                "eyeBags": True,
                "bloodshot": True,
                "irisHex": "#8eb4b2",
                "stalkerLook": "uncanny"
            }
        },
        {
            "id": "passenger",
            "name": "STRANGER",
            "role": "supporting",
            "voiceSlot": "caller",
            "voiceFilter": "letterbox_hush",
            "elevenLabsPersona": "Quiet, unnervingly polite stranger in a dark trenchcoat whispering from the elevator corner at 11:58 p.m. — smooth, restrained, hiding menace",
            "elevenLabsSettings": {
                "stability": 0.28,
                "similarity_boost": 0.78,
                "style": 0.64,
                "speed": 0.98,
                "use_speaker_boost": True
            },
            "appearance": None
        }
    ]
}

SET_BIBLE = {
    "locations": {
        "el_header": {"type": "elevator", "label": "Cab 2 Header — Brushed Brass MAX FLOORS: 12 Plaque & Red LED Counter"},
        "el_cab": {"type": "elevator", "label": "Cab 2 Interior — Fluorescent Tubes, Brass Rails & Corner Stranger"},
        "el_intercom": {"type": "elevator", "label": "Ceiling Brass Intercom Grille & Dead CALL Indicator Diode"},
        "el_panel": {"type": "elevator", "label": "Stainless Control Panel — Dead Floor Buttons & Red STOP Pull-Knob"},
        "el_phone": {"type": "elevator", "label": "Stranger's Smartphone — Paused 11:51 P.M. Fire Exit Photo"},
        "el_reflection": {"type": "elevator", "label": "Brushed-Steel Split Doors — Impossible Missing-Phone Reflection"},
        "el_standoff": {"type": "elevator", "label": "Parting Elevator Doors — Freezing Floor 19 Void vs Crimson STOP Knob"},
        "dilemma": {"type": "threshold_peephole", "label": "Split Emergency STOP Knob vs Freezing Floor 19 Dilemma"}
    }
}


def B(bid, dur, text, scene, props, pulse=114, hi="#FACC15",
      speaker="narrator", speaker_tag="", cam="slow_creep_push", env="el_cab",
      preset="moonlit_fog", shake=1, flash=False, zoom=(1.0, 1.05), wash=None,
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
    ("PAST THE ROOF", 112, "hard_cut", "hard_cut", [
        B("el_b01", 3.0, "Your apartment building only has twelve floors.",
          "el_header_climb", {
              "state": "climb_12_14", "floor": "12",
              "hudMidSwitch": {
                  "at": 0.56,
                  "hudCounters": [{"label": "FLOOR", "value": "14!", "tone": "danger"}, {"label": "MAX", "value": "12", "tone": "info"}],
                  "hudRightBadge": {"top": "CAB 2", "value": "CLIMBING", "tone": "danger"}
              }
          },
          pulse=116, hi="#FF6B6B", cam="snap_zoom_scare", env="el_header",
          preset="moonlit_fog", shake=3, zoom=(1.0, 1.05),
          shots=[
              {"at": 0.0, "scene": "el_header_climb", "zoom": [1.0, 1.04], "shake": 2,
               "sceneProps": {"state": "plaque_12_wide", "floor": "12"}},
              {"at": 0.56, "scene": "el_header_climb", "zoom": [1.02, 1.07], "shake": 4,
               "sceneProps": {"state": "climb_12_14", "floor": "14"}}
          ],
          hud_counters=[{"label": "FLOOR", "value": "12", "tone": "warn"}, {"label": "MAX", "value": "12", "tone": "info"}],
          hud_right={"top": "CAB 2", "value": "MOVING", "tone": "warn"}),

        B("el_b02", 2.9, "At 11:58, the display climbs past sixteen.",
          "el_header_climb", {"state": "climb_16", "floor": "16"},
          pulse=120, hi="#38BDF8", cam="dolly_zoom_vertigo", env="el_header",
          preset="moonlit_fog", shake=3, zoom=(1.0, 1.05), dread=True,
          hud_counters=[{"label": "FLOOR", "value": "16!", "tone": "danger"}, {"label": "TIME", "value": "11:58 PM", "tone": "info"}],
          hud_right={"top": "STATUS", "value": "PAST ROOF", "tone": "danger"}),

        B("el_b03", 3.0, "And the corner passenger still faces the wall.",
          "el_cab_wide", {"state": "corner_still", "floor": "16"},
          pulse=124, hi="#FACC15", cam="crouch_peek", env="el_cab",
          preset="moonlit_fog", shake=1, zoom=(1.0, 1.04), dread=True,
          hud_counters=[{"label": "FLOOR", "value": "16", "tone": "danger"}, {"label": "CORNER", "value": "STILL", "tone": "warn"}],
          hud_right={"top": "CAB 2", "value": "2 INSIDE", "tone": "warn"}),
    ]),

    ("CLUE 1: DEAD CALL LED", 126, "hard_cut", "hard_cut", [
        B("el_b04", 3.1, "Cab two—overspeed fault. Pull emergency stop now.",
          "el_intercom_grille", {"state": "dispatch_speaking", "captionYOffset": 34},
          pulse=126, hi="#38BDF8", speaker="dispatch", speaker_tag="INTERCOM",
          cam="handheld_walk", env="el_intercom", preset="sodium_hall", shake=2, zoom=(1.0, 1.05),
          shots=[
              {"at": 0.0, "scene": "el_intercom_grille", "zoom": [1.0, 1.04], "shake": 2,
               "sceneProps": {"state": "dispatch_speaking", "captionYOffset": 34}},
              {"at": 0.64, "scene": "el_panel_macro", "zoom": [1.0, 1.04], "shake": 2,
               "sceneProps": {"state": "reach_stop_first", "captionYOffset": 34}}
          ],
          hud_counters=[{"label": "INTERCOM", "value": "SPEAKING", "tone": "warn"}, {"label": "ORDER", "value": "PULL STOP", "tone": "warn"}],
          hud_right={"top": "DISPATCH", "value": "WARNING", "tone": "warn"}),

        B("el_b05", 3.2, "You reach for Stop. Every floor button's dead.",
          "el_panel_macro", {
              "state": "dead_buttons", "captionYOffset": 42,
              "hudMidSwitch": {
                  "at": 0.46,
                  "hudCounters": [{"label": "BUTTONS", "value": "ALL DEAD", "tone": "danger"}, {"label": "CALL LED", "value": "OFF!", "tone": "danger"}],
                  "hudRightBadge": {"top": "CLUE 1", "value": "DEAD LINE", "tone": "danger"}
              }
          },
          pulse=130, hi="#FF6B6B", cam="crouch_peek", env="el_panel",
          preset="moonlit_fog", shake=3, zoom=(1.0, 1.05),
          shots=[
              {"at": 0.0, "scene": "el_panel_macro", "zoom": [1.0, 1.04], "shake": 2,
               "sceneProps": {"state": "reach_stop_first", "captionYOffset": 42}},
              {"at": 0.46, "scene": "el_panel_macro", "zoom": [1.02, 1.06], "shake": 3,
               "sceneProps": {"state": "dead_buttons", "captionYOffset": 42}}
          ],
          hud_counters=[{"label": "STOP KNOB", "value": "REACHING", "tone": "warn"}, {"label": "PANEL", "value": "CHECKING", "tone": "info"}],
          hud_right={"top": "CAB 2", "value": "DEAD?", "tone": "warn"}),

        B("el_b06", 3.2, "Even the Call light's completely off. No line.",
          "el_intercom_grille", {"state": "dead_led_macro", "captionYOffset": 44},
          pulse=134, hi="#FF6B6B", cam="dolly_zoom_vertigo", env="el_intercom",
          preset="moonlit_fog", shake=2, zoom=(1.0, 1.06), dread=True,
          hud_counters=[{"label": "CLUE 1", "value": "NO LINE", "tone": "danger"}, {"label": "INTERCOM", "value": "DEAD LED", "tone": "danger"}],
          hud_right={"top": "DISPATCH", "value": "FAKE?", "tone": "danger"}),
    ]),

    ("THE EXIT PHOTO", 132, "hard_cut", "hard_cut", [
        B("el_b07", 3.1, "Don't pull Stop. That voice isn't building security.",
          "el_passenger_ots", {"state": "half_turn", "captionYOffset": 34},
          pulse=128, hi="#38BDF8", speaker="passenger", speaker_tag="STRANGER",
          cam="slow_creep_push", env="el_cab", preset="moonlit_fog", shake=1, zoom=(1.0, 1.05), dread=True,
          hud_counters=[{"label": "STRANGER", "value": "SPOKE", "tone": "info"}, {"label": "CLAIM", "value": "FAKE VOICE", "tone": "info"}],
          hud_right={"top": "FLOOR", "value": "17", "tone": "danger"}),

        B("el_b08", 3.0, "He holds up his phone. Live floor-nineteen feed.",
          "el_phone_clue", {"state": "exit_feed_wide", "captionYOffset": 40},
          pulse=130, hi="#22C55E", cam="handheld_walk", env="el_phone",
          preset="moonlit_fog", shake=2, zoom=(1.0, 1.05), dread=True,
          hud_counters=[{"label": "PHONE", "value": "FLOOR 19", "tone": "ok"}, {"label": "FEED", "value": "EXIT DOOR", "tone": "info"}],
          hud_right={"top": "FLOOR", "value": "18", "tone": "danger"}),

        B("el_b09", 3.0, "Floor nineteen's the fire exit. Let it open.",
          "el_passenger_ots", {"state": "pointing_door", "captionYOffset": 34},
          pulse=132, hi="#FACC15", speaker="passenger", speaker_tag="STRANGER",
          cam="look_up_reveal", env="el_cab", preset="moonlit_fog", shake=1, zoom=(1.0, 1.05), dread=True,
          hud_counters=[{"label": "STRANGER", "value": "LET OPEN", "tone": "warn"}, {"label": "INTERCOM", "value": "PULL STOP", "tone": "danger"}],
          hud_right={"top": "FLOOR", "value": "18", "tone": "danger"}),

        B("el_b10", 3.0, "Ignore him! Pull Stop before nineteen opens!",
          "el_intercom_grille", {"state": "dispatch_frantic", "captionYOffset": 44},
          pulse=140, hi="#FF6B6B", speaker="dispatch", speaker_tag="INTERCOM",
          cam="driver_mirror_peek", env="el_intercom", preset="emergency_red", shake=5, zoom=(1.0, 1.06),
          overlay=[{"type": "evidence_stamp", "text": "NO ACTIVE LINE", "x": 642, "y": 404, "tone": "warn", "angleDeg": 0, "startProg": 0.30, "endProg": 0.94, "scale": 0.54}],
          hud_counters=[{"label": "INTERCOM", "value": "FRANTIC", "tone": "danger"}, {"label": "CALL LED", "value": "STILL OFF", "tone": "danger"}],
          hud_right={"top": "DISPATCH", "value": "LYING?", "tone": "danger"}),

        B("el_b11", 3.2, "You trust the phone. You pull your hand back.",
          "el_panel_macro", {
              "state": "hand_pull_back", "captionYOffset": 38,
              "hudMidSwitch": {
                  "at": 0.86,
                  "hudCounters": [{"label": "FLOOR", "value": "19", "tone": "danger"}, {"label": "DOORS", "value": "UNLOCKING", "tone": "danger"}],
                  "hudRightBadge": {"top": "ARRIVED", "value": "FLOOR 19", "tone": "danger"}
              }
          },
          pulse=122, hi="#22C55E", cam="slow_creep_push", env="el_panel",
          preset="moonlit_fog", shake=1, zoom=(1.0, 1.04),
          shots=[
              {"at": 0.0, "scene": "el_panel_macro", "zoom": [1.0, 1.04], "shake": 1,
               "sceneProps": {"state": "hand_pull_back", "captionYOffset": 38}},
              {"at": 0.86, "scene": "el_header_climb", "zoom": [1.02, 1.07], "shake": 3,
               "sceneProps": {"state": "arrived_19", "floor": "19", "captionYOffset": 38}}
          ],
          hud_counters=[{"label": "STOP KNOB", "value": "ABORTED", "tone": "ok"}, {"label": "PHONE", "value": "TRUSTED", "tone": "info"}],
          hud_right={"top": "CAB 2", "value": "SLOWING", "tone": "warn"}),
    ]),

    ("CLUE 2: 11:51 PHOTO", 146, "flash_cut", "hard_cut", [
        B("el_b12", 3.1, "Wait. Look at the timestamp on his phone.",
          "el_phone_clue", {"state": "frozen_timestamp_zoom", "captionYOffset": 44},
          pulse=142, hi="#FF6B6B", cam="snap_zoom_scare", env="el_phone",
          preset="moonlit_fog", shake=3, zoom=(1.0, 1.06), dread=True,
          overlay=[{"type": "evidence_stamp", "text": "7 MIN OLD", "x": 642, "y": 404, "tone": "danger", "angleDeg": 0, "startProg": 0.22, "endProg": 0.94, "scale": 0.56}],
          hud_counters=[{"label": "NOW", "value": "11:58 PM", "tone": "warn"}, {"label": "PIC", "value": "11:51 PM", "tone": "danger"}],
          hud_right={"top": "STRANGER", "value": "LIED!", "tone": "danger"}),

        B("el_b13", 3.2, "It's a paused photo from seven minutes ago.",
          "el_door_reflection", {"state": "reflection_no_phone", "captionYOffset": 40},
          pulse=148, hi="#FF6B6B", cam="dolly_zoom_vertigo", env="el_reflection",
          preset="moonlit_fog", shake=3, zoom=(1.0, 1.05), audio_mode="hush_drop",
          shots=[
              {"at": 0.0, "scene": "el_phone_clue", "zoom": [1.0, 1.04], "shake": 2,
               "sceneProps": {"state": "paused_photo_closeup", "captionYOffset": 40}},
              {"at": 0.42, "scene": "el_door_reflection", "zoom": [1.0, 1.05], "shake": 3,
               "sceneProps": {"state": "reflection_no_phone", "captionYOffset": 40}}
          ],
          hud_counters=[{"label": "REFLECTION", "value": "NO PHONE", "tone": "danger"}, {"label": "CLUE 2", "value": "OLD PHOTO", "tone": "danger"}],
          hud_right={"top": "CAB 2", "value": "TRAPPED", "tone": "danger"}),

        B("el_b14", 3.2, "And in the steel door, he's already smiling.",
          "el_door_reflection", {"state": "reflection_grin_climax", "captionYOffset": 42},
          pulse=156, hi="#FF6B6B", cam="snap_zoom_scare", env="el_reflection",
          preset="emergency_red", shake=6, wash="crimson", zoom=(1.0, 1.07), audio_mode="hush_drop", dread=True,
          hud_counters=[{"label": "STRANGER", "value": "BEHIND YOU", "tone": "danger"}, {"label": "DOORS", "value": "OPENING", "tone": "danger"}],
          hud_right={"top": "STATUS", "value": "BOTH LIE", "tone": "danger"}),

        B("el_b15", 3.2, "The doors crack open onto freezing pitch black.",
          "el_doors_parting_standoff", {"state": "crack_fog_macro", "captionYOffset": 44},
          pulse=152, hi="#38BDF8", cam="dolly_zoom_vertigo", env="el_standoff",
          preset="moonlit_fog", shake=4, zoom=(1.0, 1.06), dread=True,
          hud_counters=[{"label": "FLOOR 19", "value": "FREEZING", "tone": "danger"}, {"label": "DOORS", "value": "OPENING", "tone": "warn"}],
          hud_right={"top": "CAB 2", "value": "19 VOID", "tone": "danger"}),
    ]),

    ("50/50 ELEVATOR DILEMMA", 150, "hard_cut", "dilemma_hold", [
        B("el_b16", 3.1, "Stay locked inside—or sprint into floor nineteen?",
          "el_doors_parting_standoff", {"state": "standoff_hero", "captionYOffset": 56},
          pulse=148, hi="#FACC15", cam="whip_pan_behind", env="el_standoff",
          preset="moonlit_fog", shake=2, zoom=(1.0, 1.05), dread=True,
          shots=[
              {"at": 0.0, "scene": "el_doors_parting_standoff", "zoom": [1.0, 1.03], "shake": 2,
               "sceneProps": {"state": "standoff_hero", "splitPhase": 0, "captionYOffset": 56}},
              {"at": 0.50, "scene": "el_doors_parting_standoff", "zoom": [1.03, 1.06], "shake": 2,
               "sceneProps": {"state": "standoff_hero", "splitPhase": 1, "captionYOffset": 56}}
          ],
          hud_counters=[{"label": "OPT A", "value": "PULL STOP", "tone": "danger"}, {"label": "OPT B", "value": "FLOOR 19", "tone": "info"}],
          hud_right={"top": "DECIDE", "value": "NOW", "tone": "warn"}),

        B("el_b17", 6.2, "Five seconds. A or B?",
          "el_dilemma_backdrop", {},
          pulse=144, hi="#FACC15", cam="slow_creep_push", env="dilemma",
          preset="emergency_red", shake=1, zoom=(1.0, 1.0), dread=True,
          hide_hud=True, hide_captions=True,
          overlay=[{
              "type": "dilemma_countdown",
              "topLabel": "WHAT DO YOU RISK?",
              "seconds": 5,
              "left": {
                  "key": "A",
                  "icon": "stop",
                  "title": "PULL RED STOP",
                  "riskLabel": "CAB CLUES:",
                  "badges": ["✓ LOCKS THE DOORS", "✗ TRAPPED WITH HIM", "✗ DEAD INTERCOM LED"]
              },
              "right": {
                  "key": "B",
                  "icon": "door",
                  "title": "STEP ONTO 19",
                  "riskLabel": "FLOOR 19 CLUES:",
                  "badges": ["✓ ESCAPE THE CAB", "✗ 19 IMPOSSIBLE", "✗ 7-MIN-OLD PHOTO"]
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
        "1": {"droneFreqHz": 44},
        "2": {"droneFreqHz": 40},
        "3": {"droneFreqHz": 37},
        "4": {"droneFreqHz": 33},
        "5": {"droneFreqHz": 30}
    },
    "beds": [
        {
            "id": "amb_el_climb_early",
            "fromBeat": "el_b01",
            "toBeat": "el_b06",
            "gain": 0.56,
            "fadeInSec": 0.45,
            "fadeOutSec": 0.25,
            "loop": True,
            "fallbackPreset": "elevator_hum_climb",
            "soundPrompt": "Late-night high-rise apartment elevator cab rising continuously past the top floor, warm traction motor hum, faint fluorescent ballast buzz, muffled vertical shaft airflow, zero voices"
        },
        {
            "id": "amb_el_climb_mid",
            "fromBeat": "el_b07",
            "toBeat": "el_b12",
            "leadInSec": 0.12,
            "gain": 0.62,
            "fadeInSec": 0.20,
            "fadeOutSec": 0.28,
            "loop": True,
            "fallbackPreset": "elevator_hum_climb",
            "soundPrompt": "Claustrophobic high-rise elevator rising faster above roof level with deeper metallic shaft drone and subtle air rush, tense psychological horror, zero voices"
        },
        {
            "id": "amb_el_void_dilemma",
            "fromBeat": "el_b15",
            "toBeat": "el_b17",
            "leadInSec": 0.14,
            "gain": 0.68,
            "fadeInSec": 0.22,
            "fadeOutSec": 0.35,
            "loop": True,
            "fallbackPreset": "elevator_hum_climb",
            "soundPrompt": "Hollow elevator shaft cold draft pouring through cracked steel doors mixed with restrained thriller sub tension, zero voices"
        }
    ],
    "beatOverrides": {
        "el_b13": {"audioMode": "hush_drop"},
        "el_b14": {"audioMode": "hush_drop"}
    }
}

# ---- DIRECTOR 08B: DIEGETIC FOLEY & MOTIVATED SFX ----
FOLEY_08B = {
    "schemaVersion": "8.0",
    "cues": [
        {
            "id": "sfx_el_b01_boom",
            "beatId": "el_b01",
            "offsetSec": 0.08,
            "durationSec": 0.80,
            "gain": 0.66,
            "fallbackSfx": "cold_open_boom",
            "motivation": "Cold-open bass impact as elevator climbs past max floor 12",
            "soundPrompt": "Deep restrained thriller bass boom impact, crisp dark sub drop"
        },
        {
            "id": "sfx_el_b01_ding",
            "beatId": "el_b01",
            "offsetSec": 1.72,
            "durationSec": 0.85,
            "gain": 0.62,
            "fallbackSfx": "elevator_bell_ding",
            "motivation": "Chilling floor chime passing impossible floor 13->14",
            "soundPrompt": "Vintage brass elevator floor chime ding echoing faintly inside a steel shaft"
        },
        {
            "id": "sfx_el_b02_cable",
            "beatId": "el_b02",
            "offsetSec": 0.30,
            "durationSec": 1.50,
            "gain": 0.66,
            "fallbackSfx": "elevator_cable_groan",
            "motivation": "Tensioned steel shaft cables groaning above the roof line",
            "soundPrompt": "Deep metallic elevator traction cable groaning under load inside dark vertical shaft"
        },
        {
            "id": "sfx_el_b02_ding",
            "beatId": "el_b02",
            "offsetSec": 1.80,
            "durationSec": 0.80,
            "gain": 0.56,
            "fallbackSfx": "elevator_bell_ding",
            "motivation": "Floor chime passing floor 16",
            "soundPrompt": "Single slightly muffled metallic elevator floor chime ding"
        },
        {
            "id": "sfx_el_b03_hb",
            "beatId": "el_b03",
            "offsetSec": 0.60,
            "durationSec": 2.00,
            "gain": 0.60,
            "fallbackSfx": "heartbeat",
            "motivation": "Uneasy pulse staring at the motionless passenger in the corner",
            "soundPrompt": "Soft tense muffled heartbeat inside a cramped quiet elevator"
        },
        {
            "id": "sfx_el_b04_intercom",
            "beatId": "el_b04",
            "offsetSec": 0.06,
            "durationSec": 1.90,
            "gain": 0.86,
            "fallbackSfx": "elevator_intercom_buzz",
            "motivation": "Ceiling brass intercom grille gating open with security warning",
            "soundPrompt": "Tinny ceiling elevator emergency speaker buzz click and restrained radio static"
        },
        {
            "id": "sfx_el_b05_btn1",
            "beatId": "el_b05",
            "offsetSec": 1.62,
            "durationSec": 0.25,
            "gain": 0.94,
            "fallbackSfx": "elevator_button_press",
            "motivation": "Pressing dead stainless Floor 1 button after reaching past STOP",
            "soundPrompt": "Crisp mechanical stainless elevator button click pressing dead"
        },
        {
            "id": "sfx_el_b05_btn2",
            "beatId": "el_b05",
            "offsetSec": 2.08,
            "durationSec": 0.25,
            "gain": 0.90,
            "fallbackSfx": "elevator_button_press",
            "motivation": "Frantic second dead button press",
            "soundPrompt": "Crisp mechanical stainless elevator button click"
        },
        {
            "id": "sfx_el_b06_hb",
            "beatId": "el_b06",
            "offsetSec": 0.95,
            "durationSec": 1.85,
            "gain": 0.68,
            "fallbackSfx": "heartbeat",
            "motivation": "Tension pulse staring straight into the dead unlit CALL diode socket",
            "soundPrompt": "Muted deep human heartbeat pulse"
        },
        {
            "id": "sfx_el_b07_sting",
            "beatId": "el_b07",
            "offsetSec": 0.08,
            "durationSec": 1.05,
            "gain": 0.56,
            "fallbackSfx": "dread_sub_drop",
            "motivation": "Restrained low dissonance sting as corner stranger turns toward you for the first time",
            "soundPrompt": "Restrained eerie low sub psychological thriller turn-around sting"
        },
        {
            "id": "sfx_el_b07_hb",
            "beatId": "el_b07",
            "offsetSec": 0.65,
            "durationSec": 2.15,
            "gain": 0.58,
            "fallbackSfx": "heartbeat",
            "motivation": "Close tense pulse as stranger speaks for the first time",
            "soundPrompt": "Low subtle tense heartbeat inside dark elevator"
        },
        {
            "id": "sfx_el_b08_phone",
            "beatId": "el_b08",
            "offsetSec": 0.58,
            "durationSec": 0.40,
            "gain": 0.66,
            "fallbackSfx": "phone_confirm_soft",
            "motivation": "Subtle soft phone unlock chime lifting the exit screen",
            "soundPrompt": "Soft muted modern smartphone screen wake tone"
        },
        {
            "id": "sfx_el_b09_cable",
            "beatId": "el_b09",
            "offsetSec": 0.85,
            "durationSec": 1.45,
            "gain": 0.58,
            "fallbackSfx": "elevator_cable_groan",
            "motivation": "Elevator cab decelerating up past floor 18",
            "soundPrompt": "Subtle metallic elevator hoist cable groan decelerating"
        },
        {
            "id": "sfx_el_b10_intercom",
            "beatId": "el_b10",
            "offsetSec": 0.06,
            "durationSec": 1.85,
            "gain": 0.88,
            "fallbackSfx": "elevator_intercom_buzz",
            "motivation": "Frantic second intercom warning bursting over ceiling speaker",
            "soundPrompt": "Sharp tinny elevator intercom speaker buzz with subtle active static"
        },
        {
            "id": "sfx_el_b10_stamp",
            "beatId": "el_b10",
            "offsetSec": 1.10,
            "durationSec": 0.70,
            "gain": 0.80,
            "fallbackSfx": "stamp_slam",
            "motivation": "Evidence stamp NO ACTIVE LINE slamming down",
            "soundPrompt": "Crisp forensic evidence stamp slam thud"
        },
        {
            "id": "sfx_el_b11_ding",
            "beatId": "el_b11",
            "offsetSec": 2.76,
            "durationSec": 0.44,
            "gain": 0.86,
            "fallbackSfx": "elevator_bell_ding",
            "motivation": "Final bell chime locking onto impossible Floor 19 exactly on 0.86 arrival cut",
            "soundPrompt": "Ominous slow metallic elevator arrival bell chime echoing in dark shaft"
        },
        {
            "id": "sfx_el_b12_stamp",
            "beatId": "el_b12",
            "offsetSec": 0.76,
            "durationSec": 0.72,
            "gain": 0.88,
            "fallbackSfx": "stamp_slam",
            "motivation": "Evidence stamp 11:51 PM PHOTO exposing the 7-minute-old fake feed",
            "soundPrompt": "Sharp punchy forensic stamp impact slam"
        },
        {
            "id": "sfx_el_b12_drop",
            "beatId": "el_b12",
            "offsetSec": 1.65,
            "durationSec": 1.25,
            "gain": 0.80,
            "fallbackSfx": "dread_sub_drop",
            "motivation": "Stomach-drop low sub hit on the paused timestamp betrayal",
            "soundPrompt": "Deep restrained psychological horror bass drop"
        },
        {
            "id": "sfx_el_b13_sting",
            "beatId": "el_b13",
            "offsetSec": 0.28,
            "durationSec": 1.20,
            "gain": 0.82,
            "fallbackSfx": "sting",
            "motivation": "Cold dread sting noticing the missing phone in the steel door reflection",
            "soundPrompt": "Restrained icy low sub horror sting, zero screech"
        },
        {
            "id": "sfx_el_b14_sting",
            "beatId": "el_b14",
            "offsetSec": 0.24,
            "durationSec": 1.55,
            "gain": 0.94,
            "fallbackSfx": "sting",
            "motivation": "Climax reveal sting on the grinning face behind your neck in brushed steel",
            "soundPrompt": "Heavy low-frequency cinematic horror reveal slam, zero screech"
        },
        {
            "id": "sfx_el_b14_hb",
            "beatId": "el_b14",
            "offsetSec": 1.20,
            "durationSec": 1.80,
            "gain": 0.82,
            "fallbackSfx": "heartbeat",
            "motivation": "Pounding double heartbeat locked behind silence drop",
            "soundPrompt": "Urgent deep muffled double-beat heartbeat"
        },
        {
            "id": "sfx_el_b15_slide",
            "beatId": "el_b15",
            "offsetSec": 0.14,
            "durationSec": 1.48,
            "gain": 0.86,
            "fallbackSfx": "elevator_door_slide",
            "motivation": "Heavy steel elevator doors grinding slowly open onto freezing dark void",
            "soundPrompt": "Heavy mechanical steel elevator doors rolling slowly apart on dusty track with pneumatic hiss"
        },
        {
            "id": "sfx_el_b16_hb",
            "beatId": "el_b16",
            "offsetSec": 0.12,
            "durationSec": 2.75,
            "gain": 0.82,
            "fallbackSfx": "heartbeat",
            "motivation": "Racing heartbeat framing crimson STOP knob vs freezing Floor 19 void",
            "soundPrompt": "Urgent racing muffled heartbeat pounding inside cramped elevator"
        },
        {
            "id": "sfx_el_b16_riser",
            "beatId": "el_b16",
            "offsetSec": 0.65,
            "durationSec": 2.35,
            "gain": 0.78,
            "fallbackSfx": "riser",
            "motivation": "Low-end dread riser locking straight into the 5-second countdown",
            "soundPrompt": "Restrained dark psychological thriller low sub tension riser"
        },
        {
            "id": "sfx_el_b17_countdown",
            "beatId": "el_b17",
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
        "el_b01": "Your apartment building ONLY has twelve floors!",
        "el_b02": "At 11:58, the display climbs past SIXTEEN...",
        "el_b03": "And the corner passenger still faces the wall.",
        "el_b04": "Cab two—overspeed fault! Pull emergency STOP now!",
        "el_b05": "You reach for Stop. Every floor button's DEAD!",
        "el_b06": "Even the Call light's completely OFF. No line!",
        "el_b07": "Don't pull Stop. That voice isn't building security...",
        "el_b08": "He holds up his phone. Live floor-nineteen feed!",
        "el_b09": "Floor nineteen's the fire exit. Let it open...",
        "el_b10": "Ignore him! Pull Stop before nineteen OPENS!",
        "el_b11": "You trust the phone. You pull your hand back...",
        "el_b12": "WAIT. Look at the timestamp on his phone!",
        "el_b13": "It's a paused photo from SEVEN minutes ago!",
        "el_b14": "And in the steel door — he's ALREADY smiling!",
        "el_b15": "The doors crack open onto freezing pitch BLACK!",
        "el_b16": "Stay locked inside — or sprint into floor nineteen?!",
        "el_b17": "Five seconds! A... or B?!"
    }

    delivery_by_speaker = {
        "narrator": "High-energy, dramatic viral Shorts thriller storytelling — crisp staccato dynamics, hushed dread contrast, zero monotone",
        "dispatch": "Calm, clipped building security voice over tinny ceiling brass speaker — turns metallic and urgent when commanding STOP",
        "passenger": "Quiet, unnervingly polite stranger in dark trenchcoat whispering from the elevator corner"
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
                "text": b["text"], "visualNote": f"v9.0 2D Animated Graphic-Novel Vector {b['scene']}"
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
        "storyId": "floor19",
        "storyLabel": "FLOOR 19 (11:58 P.M.)",
        "storySubtitle": "11:58 P.M. · 12 FLOORS MAX",
        "hudUnitLabel": "CAB 2",
        "preferredRenderMode": "2d",
        "preferredStalkerLook": "uncanny",
        "pacingMode": "snappy",
        "captionMode": "punch",
        "endingType": "dilemma_ab",
        "hudStyle": "minimal",
        "episodeNumber": 1,
        "episodeTitle": "FLOOR 19 (11:58 P.M.)",
        "title": "Floor 19 (11:58 P.M.)",
        "description": "Your apartment building only has 12 floors, yet at 11:58 p.m. Cab 2 climbs past 16. The ceiling intercom orders you to pull Stop — with the CALL LED completely dead. The corner stranger holds up a 'live' Floor 19 fire-exit feed — until you spot the frozen 11:51 PM photo timestamp and his grinning reflection in the steel door. A: Pull Red Stop or B: Step Onto 19? #BehindTheLatch #HorrorStory #PsychologicalHorror",
        "mode": "cliffhanger",
        "clockStart": [23, 58, 0],
        "look": {
            "style": "2D Animated Graphic-Novel Vector — Liminal High-Rise Elevator",
            "bgHex": "#050910",
            "accentHex": "#ef4444",
            "captionColor": "#FFFFFF",
            "highlightHex": "#FACC15",
            "vignetteStrength": 0.48,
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
            "criticPolicy": "dual_blind_2_round_lean",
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
        f"Generated {len(files)} v9.0 director layers -> {OUT_DIR} "
        f"({total_beats} beats, {total_words} words, maxWords={max_words}, {total_dur:.1f}s, "
        f"{len(AMBIENCE_08A['beds'])} ambience beds, {len(FOLEY_08B['cues'])} motivated foley cues)"
    )


if __name__ == "__main__":
    build()
