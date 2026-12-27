#!/usr/bin/env python3
"""
10-Director Generator for Behind The Latch v8.0 — Episode 2:
  YOUR 3 A.M. SHIFT — 24H GAS STATION x SOMEONE ALREADY INSIDE
Generates stories/shift_3am_gas_station/ep2/01_series_bible.json .. 08a_ambience.json + 08b_foley_sfx.json
- ZERO dummy same-scene shots[] (eliminates the 2x/3x repetitive zoom bug completely!)
- Dedicated Director 08A (Atmosphere & Ambience Score, ostinatoEnabled: false)
- Dedicated Director 08B (Motivated Physical Foley only — quiet observation beats stay cleanly quiet!)
"""
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent
OUT_DIR = ROOT / "ep2"

CAST_BIBLE = {
    "characters": [
        {
            "id": "narrator",
            "name": "NARRATOR",
            "role": "narrator",
            "voiceSlot": "narrator",
            "voiceFilter": "narrator_intimate",
            "elevenLabsPersona": "High-energy, enthusiastic, urgent viral Shorts thriller narrator; punchy peaks, dynamic suspense, zero monotone",
            "elevenLabsSettings": {"stability": 0.26, "similarity_boost": 0.78, "style": 0.72, "speed": 1.10},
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


def B(bid, dur, text, scene, props, pulse=116, hi="#FACC15",
      speaker="narrator", speaker_tag="", cam="slow_creep_push", env="gas_counter",
      preset="sodium_hall", shake=2, flash=False, zoom=(1.0, 1.0), wash=None,
      audio_mode=None, overlay=None, shots=None, dread=False,
      hud_counters=None, hud_right=None, voice_gap=None,
      hide_hud=False, hide_caps=False):
    return {
        "id": bid, "dur": dur, "text": text, "scene": scene, "props": props,
        "pulse": pulse, "hi": hi, "speaker": speaker, "speakerTag": speaker_tag,
        "cam": cam, "env": env, "preset": preset, "shake": shake, "flash": flash,
        "zoom": list(zoom), "wash": wash, "audioMode": audio_mode, "overlay": overlay,
        "shots": shots, "dread": dread, "hudCounters": hud_counters,
        "hudRightBadge": hud_right, "voiceGapSec": voice_gap,
        "hideCornerHud": hide_hud, "hideCaptions": hide_caps
    }


# Color discipline: Narrator = #FACC15 (yellow), False Relief = #4ADE80 (green), Threat/Intruder = #FF6B6B (red)
HUD_LOCKED = [{"label": "FRONT", "value": "LOCKED", "tone": "warn"}, {"label": "STAFF", "value": "1 SOLO", "tone": "info"}]
HUD_COUNT2 = [{"label": "FRONT", "value": "LOCKED", "tone": "warn"}, {"label": "INSIDE", "value": "2 ???", "tone": "danger"}]
HUD_CLEAR = [{"label": "FRONT", "value": "LOCKED", "tone": "warn"}, {"label": "INSIDE", "value": "2 ???", "tone": "danger"}]
HUD_CAM4 = [{"label": "FRONT", "value": "LOCKED", "tone": "warn"}, {"label": "CAM 4", "value": "MOTION", "tone": "danger"}]
HUD_NOEXIT = [{"label": "BACK EXIT", "value": "NONE", "tone": "danger"}, {"label": "CAM 4", "value": "LIVE", "tone": "danger"}]
HUD_COOLER = [{"label": "FRONT", "value": "LOCKED", "tone": "warn"}, {"label": "COOLER", "value": "BREACHED", "tone": "danger"}]
HUD_WAIT3H = [{"label": "SHIFT", "value": "3 HRS", "tone": "warn"}, {"label": "BACK DOOR", "value": "UNLOCKING", "tone": "danger"}]
HUD_AJAR = [{"label": "FRONT", "value": "LOCKED", "tone": "warn"}, {"label": "DOOR", "value": "AJAR", "tone": "danger"}]
HUD_OPEN = [{"label": "FRONT", "value": "LOCKED", "tone": "warn"}, {"label": "DOOR", "value": "OPEN", "tone": "danger"}]

CLIPS = [
    ("DUAL-REEL ROULETTE", 122, "hard_cut", "hard_cut", [
        B("gs_b01", 2.5, "Your three a.m. shift: a twenty-four-hour gas station.",
          "shift_roulette_spin",
          {"phase": "job", "target": "gas_station", "headerText": "YOUR 3 A.M. SHIFT", "lockText": "24H GAS STATION"},
          pulse=118, hi="#FF6B6B", cam="slow_creep_push", env="roulette_lab",
          preset="emergency_red", shake=2, dread=True, hide_hud=True, hide_caps=True),

        B("gs_b02", 2.5, "What goes wrong? Someone is already locked inside.",
          "shift_roulette_spin",
          {"phase": "event", "target": "someone_inside", "headerText": "WHAT GOES WRONG", "lockText": "LOCKED IN.", "comboLabel": "GAS STATION × SOMEONE INSIDE"},
          pulse=126, hi="#FF6B6B", cam="slow_creep_push", env="roulette_lab",
          preset="emergency_red", shake=3, dread=True, hide_hud=True, hide_caps=True),
    ]),

    ("NIGHT LOCK", 112, "hard_cut", "hard_cut", [
        # Genuine two-angle cut: exterior wide doors -> close-up on the front deadbolt lock
        B("gs_b03", 2.8, "It's three a.m. Front doors deadbolted.",
          "shift_gas_ext", {"preset": "wide_doors"},
          pulse=112, hi="#FACC15", cam="look_up_reveal", env="gas_front",
          preset="moonlit_fog", shake=2,
          shots=[
              {"at": 0.0, "scene": "shift_gas_ext", "sceneProps": {"preset": "wide_doors"}},
              {"at": 0.52, "scene": "shift_gas_ext", "sceneProps": {"preset": "lock_close"}},
          ],
          hud_counters=HUD_LOCKED, hud_right={"top": "SHIFT", "value": "3:00 A.M.", "tone": "warn"}),

        # Single continuous calm shot (NO fake mid-beat reset!)
        B("gs_b04", 2.5, "Nobody's walked in for two hours.",
          "shift_gas_counter", {"preset": "wide_store"},
          pulse=114, hi="#FACC15", cam="slow_creep_push", env="gas_counter",
          preset="sodium_hall", shake=1,
          hud_counters=HUD_LOCKED, hud_right={"top": "STORE", "value": "EMPTY", "tone": "info"}),

        # Tripod-steady hardware read (authentic 7-segment LEDs, box lifted cleanly above captions)
        B("gs_b05", 3.0, "The door counter blinks: two inside.",
          "shift_gas_door_sensor", {},
          pulse=122, hi="#FF6B6B", cam="snap_zoom_scare", env="gas_front",
          preset="emergency_red", shake=2,
          hud_counters=HUD_COUNT2, hud_right={"top": "SENSOR", "value": "ALERT", "tone": "danger"}),
    ]),

    ("AISLE CHECK", 118, "hard_cut", "hard_cut", [
        # Single continuous slow corridor drift (zero zoom reset!)
        B("gs_b06", 2.6, "Empty snack aisles. Nobody in sight.",
          "shift_gas_aisle", {},
          pulse=118, hi="#FACC15", cam="handheld_walk", env="gas_aisle",
          preset="sodium_hall", shake=1,
          hud_counters=HUD_COUNT2, hud_right={"top": "AISLE 3", "value": "SCANNING", "tone": "warn"}),

        # Pure horizontal pan along cooler glass (warm amber highlight pops sharply against cool cyan coolers!)
        B("gs_b07", 2.5, "Just buzzing fluorescents. Cold cooler hum.",
          "shift_gas_cooler_wall", {},
          pulse=110, hi="#FACC15", cam="window_pan_reflection", env="gas_aisle",
          preset="moonlit_fog", shake=1,
          hud_counters=HUD_CLEAR, hud_right={"top": "AISLES", "value": "CLEAR", "tone": "ok"}),

        # Bespoke OTS whip-turn down aisle toward wall-mounted motion sensor chime box above shadowy back corridor!
        B("gs_b08", 2.5, "A motion chime rings behind you.",
          "shift_gas_motion_chime", {},
          pulse=128, hi="#FF6B6B", cam="whip_pan_behind", env="gas_aisle",
          preset="emergency_red", shake=4,
          hud_counters=HUD_CAM4, hud_right={"top": "CHIME", "value": "TRIGGERED", "tone": "danger"}),
    ]),

    ("CAM FOUR", 130, "hard_cut", "hard_cut", [
        # Full-bleed grounded security desk CRT monitor with persistent HUD kept ON + caption seated cleanly below CRT glass!
        B("gs_b09", 2.8, "Not front entry. Backroom Cam Four.",
          "shift_gas_cctv_monitor", {"preset": "quad_alert", "captionYOffset": 118},
          pulse=130, hi="#FF6B6B", cam="crouch_peek", env="gas_counter",
          preset="emergency_red", shake=2, hide_hud=False,
          hud_counters=HUD_CAM4, hud_right={"top": "ALERT", "value": "CAM 4", "tone": "danger"}),

        B("gs_b10", 2.6, "The stockroom has zero outside exits.",
          "shift_gas_staff_door", {"preset": "wide_closed"},
          pulse=126, hi="#FACC15", cam="slow_creep_push", env="gas_stockroom",
          preset="sodium_hall", shake=1,
          hud_counters=HUD_NOEXIT, hud_right={"top": "BACK DOOR", "value": "CLOSED", "tone": "warn"}),

        B("gs_b11", 2.9, "He's staring straight into Cam Four.",
          "shift_gas_cam4_figure", {},
          pulse=134, hi="#FF6B6B", cam="dolly_zoom_vertigo", env="gas_cooler_cam",
          preset="emergency_red", shake=3, dread=True,
          hud_counters=HUD_NOEXIT, hud_right={"top": "CAM 4", "value": "WATCHING", "tone": "danger"}),

        B("gs_b12", 2.9, "Wet palm presses the cooler glass.",
          "shift_gas_cooler_hand", {},
          pulse=136, hi="#FF6B6B", cam="crouch_peek", env="gas_aisle",
          preset="moonlit_fog", shake=3,
          hud_counters=HUD_COOLER, hud_right={"top": "COOLER", "value": "INSIDE", "tone": "danger"}),
    ]),

    ("LOCKED IN & VOTE", 140, "hard_cut", "dilemma_hold", [
        B("gs_b13", 2.8, "He hid inside. Since one a.m.",
          "shift_gas_staff_door", {"preset": "handle_rattle"},
          pulse=138, hi="#FF6B6B", cam="snap_zoom_scare", env="gas_stockroom",
          preset="emergency_red", shake=4,
          hud_counters=HUD_WAIT3H, hud_right={"top": "HANDLE", "value": "TURNING", "tone": "danger"}),

        B("gs_b14a", 2.4, "The steel stockroom door creaks open.",
          "shift_gas_door_ajar", {},
          pulse=140, hi="#FF6B6B", cam="dolly_zoom_vertigo", env="gas_stockroom",
          preset="emergency_red", shake=2, dread=True,
          hud_counters=HUD_AJAR, hud_right={"top": "STOCKROOM", "value": "CREAKING", "tone": "danger"}),

        B("gs_b14b", 3.5, "\"Thanks for locking the front door.\"",
          "shift_gas_door_open", {},
          pulse=142, hi="#FF6B6B", speaker="intruder", speaker_tag="",
          cam="snap_zoom_scare", env="gas_stockroom", preset="emergency_red", shake=6,
          audio_mode="hush_drop", dread=True,
          hud_counters=HUD_OPEN, hud_right={"top": "STOCKROOM", "value": "OPEN", "tone": "danger"}),

        B("gs_b15", 6.0, "Five seconds. What do you do to survive?",
          "shift_gas_dilemma_backdrop", {},
          pulse=136, hi="#FACC15", cam="slow_creep_push", env="dilemma",
          preset="emergency_red", shake=1, dread=True, hide_hud=True,
          overlay=[{
              "type": "dilemma_countdown",
              "topLabel": "DO YOU SURVIVE YOUR SHIFT?",
              "seconds": 5,
              "left": {
                  "key": "A",
                  "icon": "door",
                  "title": "BOLT FOR FRONT DOOR",
                  "riskLabel": "RISK:",
                  "badges": ["KEYED DEADBOLT", "KEY BY HIS DOOR"]
              },
              "right": {
                  "key": "B",
                  "icon": "lock",
                  "title": "LOCK IN BACK OFFICE",
                  "riskLabel": "RISK:",
                  "badges": ["POLICE: 14 MIN", "HE HAS BREAKER"]
              },
              "prompt": "COMMENT A OR B",
              "subprompt": "@BEHINDTHELATCH · SPIN NEXT SHIFT"
          }]),
    ]),
]

# ---- DIRECTOR 08A: ATMOSPHERE & AMBIENCE SCORE ----
AMBIENCE_08A = {
    "schemaVersion": "8.0",
    "ostinatoEnabled": False,
    "droneGain": 0.16,
    "synthFallbackMode": "minimal_clean",
    "clips": {
        "1": {"droneFreqHz": 44},
        "2": {"droneFreqHz": 42},
        "3": {"droneFreqHz": 40},
        "4": {"droneFreqHz": 38},
        "5": {"droneFreqHz": 35}
    },
    "beds": [
        {
            "id": "amb_gas_roulette",
            "fromBeat": "gs_b01",
            "toBeat": "gs_b02",
            "gain": 0.28,
            "fadeInSec": 0.12,
            "fadeOutSec": 0.25,
            "loop": True,
            "fallbackPreset": "room_air",
            "soundPrompt": "Dark industrial containment bay low air hum and quiet mechanical room tone at 3 AM, eerie thriller atmosphere, no music, no voices"
        },
        {
            "id": "amb_gas_ext_rain",
            "fromBeat": "gs_b03",
            "toBeat": "gs_b03",
            "tailOverlapSec": 1.15,
            "gain": 0.40,
            "fadeInSec": 0.25,
            "fadeOutSec": 1.25,
            "loop": True,
            "fallbackPreset": "rain_exterior",
            "soundPrompt": "3 AM steady night rain hitting metal gas station awning and wet asphalt forecourt outside glass entrance doors, distant highway hush, realistic field recording, no music"
        },
        {
            "id": "amb_gas_interior_3am",
            "fromBeat": "gs_b04",
            "toBeat": "gs_b14b",
            "leadInSec": 0.55,
            "gain": 0.44,
            "fadeInSec": 0.90,
            "fadeOutSec": 0.70,
            "loop": True,
            "fallbackPreset": "gas_station_interior",
            "soundPrompt": "3 AM empty 24-hour gas station convenience store interior ambience, steady low walk-in beverage cooler compressor hum, distinct overhead 60Hz fluorescent tube hum, soft muffled rain on front glass windows, realistic field recording, no voices, no music"
        },
        {
            "id": "amb_gas_dilemma_rain",
            "fromBeat": "gs_b15",
            "toBeat": "gs_b15",
            "gain": 0.38,
            "fadeInSec": 0.65,
            "fadeOutSec": 0.40,
            "loop": True,
            "fallbackPreset": "gas_station_interior",
            "soundPrompt": "Tense 3 AM rain muffled through locked gas station glass doors over deep subtle thriller room pressure and low cooler hum, no music, no voices"
        }
    ],
    "beatOverrides": {
        "gs_b14b": {"audioMode": "hush_drop"}
    }
}

# ---- DIRECTOR 08B: DIEGETIC FOLEY & MOTIVATED SFX ----
# Quiet observation beats (gs_b04, gs_b10) stay cleanly uncrowded — every cue matches physical screen action!
FOLEY_08B = {
    "schemaVersion": "8.0",
    "cues": [
        {
            "id": "sfx_gs_b01_roulette_job",
            "beatId": "gs_b01",
            "offsetSec": 0.0,
            "durationSec": 2.5,
            "gain": 0.96,
            "fallbackSfx": "roulette_spin_lock",
            "motivation": "Casino roulette reel playing warm hollow bongo-drum hand slap / wood-pops across 11 choices over 1.6s and locking onto 24H GAS STATION with a shimmering metallic ta-ting bling bell chime",
            "soundPrompt": "Warm hollow bongo-drum hand slap and woody percussive pop on each spinning roulette choice decelerating smoothly across 11 choices over 1.6 seconds, zero tinny clicks or whir, landing on the chosen card with an unmistakable bright shimmering two-note metallic casino ta-ting bling bell chime, crisp organic foley, no music"
        },
        {
            "id": "sfx_gs_b02_roulette_event",
            "beatId": "gs_b02",
            "offsetSec": 0.0,
            "durationSec": 2.5,
            "gain": 0.96,
            "fallbackSfx": "roulette_spin_lock_dark",
            "motivation": "Second casino roulette reel playing warm hollow bongo-drum hand slap / wood-pops across 11 choices over 1.6s and locking onto SOMEONE ALREADY INSIDE with a shimmering ascending metallic double-bling chime",
            "soundPrompt": "Warm hollow bongo-drum hand slap and woody percussive pop on each spinning roulette choice decelerating smoothly across 11 choices over 1.6 seconds, zero tinny clicks or whir, landing on the chosen card with an unmistakable higher bright shimmering two-note metallic casino ta-ting bling jackpot bell chime, crisp organic foley, no music"
        },
        {
            "id": "sfx_gs_b03_deadbolt",
            "beatId": "gs_b03",
            "offsetSec": 0.95,
            "durationSec": 1.2,
            "gain": 0.86,
            "fallbackSfx": "bolt_latch",
            "motivation": "Close-up of front aluminum glass entrance deadbolt throwing shut",
            "soundPrompt": "Close-up realistic commercial glass store door heavy metal deadbolt locking shut with crisp key turn and solid steel bolt clunk, dry foley"
        },
        {
            "id": "sfx_gs_b05_counter_tick",
            "beatId": "gs_b05",
            "offsetSec": 0.25,
            "durationSec": 1.1,
            "gain": 0.74,
            "fallbackSfx": "static_beep",
            "motivation": "Doorway infrared LED occupancy counter clicking and blinking red 02 inside",
            "soundPrompt": "Subtle realistic electronic infrared retail door counter relay click followed by two quiet muted low-volume LED status pips synced to blinking counter, realistic hardware"
        },
        {
            "id": "sfx_gs_b05_dread_drop",
            "beatId": "gs_b05",
            "offsetSec": 1.05,
            "durationSec": 1.6,
            "gain": 0.84,
            "fallbackSfx": "dread_sub_drop",
            "motivation": "Realization gut-drop when door sensor blinks TWO INSIDE while doors are deadbolted",
            "soundPrompt": "Restrained A24 dark sub-bass realization drop sinking slowly from 65Hz to 28Hz under quiet convenience store room air, eerie dread, no screech"
        },
        {
            "id": "sfx_gs_b06_aisle_flicker",
            "beatId": "gs_b06",
            "offsetSec": 1.06,
            "durationSec": 0.65,
            "gain": 0.56,
            "fallbackSfx": "fluorescent_flicker",
            "motivation": "Overhead snack aisle fluorescent light tube flickering briefly mid-walk",
            "soundPrompt": "Brief realistic convenience store ceiling fluorescent tube starter sputter tick and subtle dim hum, quiet dry interior foley"
        },
        {
            "id": "sfx_gs_b07_fluorescent_buzz",
            "beatId": "gs_b07",
            "offsetSec": 0.10,
            "durationSec": 2.0,
            "gain": 0.64,
            "fallbackSfx": "fluorescent_flicker",
            "motivation": "Overhead store fluorescent ballast buzzing softly over cold beverage cooler hum",
            "soundPrompt": "Realistic soft overhead fluorescent tube electrical hum and gentle starter tick over cold walk-in beverage cooler compressor drone inside an empty gas station"
        },
        {
            "id": "sfx_gs_b08_motion_chime",
            "beatId": "gs_b08",
            "offsetSec": 0.12,
            "durationSec": 1.6,
            "gain": 0.85,
            "fallbackSfx": "store_chime",
            "motivation": "Overhead motion sensor triggering the convenience store two-tone chime behind you",
            "soundPrompt": "Realistic convenience store automatic entrance two-tone electronic ding-dong chime echoing subtly inside an empty tiled gas station at night"
        },
        {
            "id": "sfx_gs_b09_crt_switch",
            "beatId": "gs_b09",
            "offsetSec": 0.10,
            "durationSec": 1.8,
            "gain": 0.84,
            "fallbackSfx": "crt_alert_buzz",
            "motivation": "Security desk CRT monitor switching to Backroom Cam 4 motion alert feed with first sighting of hooded figure",
            "soundPrompt": "Old analog CCTV CRT security monitor channel switch mechanical click with crisp tape static burst and sudden eerie dark low-end surveillance tension swell"
        },
        {
            "id": "sfx_gs_b11_cam4_dread",
            "beatId": "gs_b11",
            "offsetSec": 0.0,
            "durationSec": 2.4,
            "gain": 0.88,
            "fallbackSfx": "cam4_dread_drop",
            "motivation": "Sudden close-up reveal of hooded intruder staring straight up into Backroom Cam 4 lens",
            "soundPrompt": "Restrained chilling A24 horror reveal low sub-bass drop with faint eerie bowed-metal dissonant shimmer swelling quietly under cold room tone, no screech, cinematic dread"
        },
        {
            "id": "sfx_gs_b12_cooler_palm",
            "beatId": "gs_b12",
            "offsetSec": 0.04,
            "durationSec": 1.5,
            "gain": 0.92,
            "fallbackSfx": "glass_thump",
            "motivation": "Wet human palm pressing heavily against cold walk-in beverage cooler glass from inside",
            "soundPrompt": "Heavy dull thump of a wet human palm pressing flat against thick cold refrigerated glass door followed by slow damp skin squeak on condensation, close realistic foley"
        },
        {
            "id": "sfx_gs_b13_handle_turn",
            "beatId": "gs_b13",
            "offsetSec": 0.72,
            "durationSec": 1.8,
            "gain": 0.90,
            "fallbackSfx": "handle_turn",
            "motivation": "Brushed-steel stockroom door lever visibly rotating 35 degrees downward and unlatching",
            "soundPrompt": "Slow tense metallic commercial steel door lever handle turning downward with strained spring click and heavy latch unbolt release, close realistic foley"
        },
        {
            "id": "sfx_gs_b14a_hinge_creak",
            "beatId": "gs_b14a",
            "offsetSec": 0.10,
            "durationSec": 1.85,
            "gain": 0.92,
            "fallbackSfx": "metal_hinge_creak",
            "motivation": "Heavy steel stockroom door slowly creaking ajar into the cinderblock corridor before a brief breathless pause",
            "soundPrompt": "Sharp chilling stick-slip rusty steel backroom door hinge creaking open inside a concrete convenience store corridor, clear tactile metallic squeal and low iron groan, realistic horror foley"
        },
        {
            "id": "sfx_gs_b14b_reveal_sting",
            "beatId": "gs_b14b",
            "offsetSec": 0.08,
            "durationSec": 2.2,
            "gain": 0.90,
            "fallbackSfx": "sting",
            "motivation": "Split-second silence drop snapped by steel stockroom door swinging open to reveal the hooded intruder",
            "soundPrompt": "Restrained dark A24 cinematic low sub-bass dread slam and hollow steel door reveal impact, ominous horror sting, not cheesy, no screech"
        },
        {
            "id": "sfx_gs_b15_countdown",
            "beatId": "gs_b15",
            "offsetSec": 0.0,
            "durationSec": 5.8,
            "gain": 0.84,
            "fallbackSfx": "countdown_tick",
            "motivation": "On-screen 5-second A/B survival vote countdown ticking from 5 down to 0",
            "soundPrompt": "Five crisp steady mechanical stopwatch ticks one second apart building subtle low bass tension and ending on a deep heavy cinematic bass hit at five seconds"
        }
    ]
}


def build():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    clip_arc, s_clips = [], []
    cam_beats, light_clips, light_beats, voice_dir = {}, {}, {}, {}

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
                "text": b["text"], "visualNote": f"v8.0 {b['scene']}"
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

            vp_map = {
                "gs_b01": "Your 3 A.M. shift — a twenty-four-hour GAS STATION!",
                "gs_b02": "What goes wrong?! Someone is ALREADY locked inside!",
                "gs_b03": "It's three a.m.! Front doors? Deadbolted shut!",
                "gs_b04": "Nobody has walked in for TWO whole hours...",
                "gs_b05": "Then the door counter blinks — TWO inside?!",
                "gs_b06": "Empty snack aisles! Nobody in sight!",
                "gs_b07": "Just buzzing fluorescents... and that cold cooler hum...",
                "gs_b08": "Wait — a motion chime rings right behind you!",
                "gs_b09": "Not the front door! Backroom Cam FOUR!",
                "gs_b10": "And the stockroom has ZERO outside exits!",
                "gs_b11": "Oh no — he's staring STRAIGHT into Cam Four!",
                "gs_b12": "A wet palm SLAPS the cooler glass!",
                "gs_b13": "He hid inside... since ONE a.m.!",
                "gs_b14a": "The steel stockroom door slowly creaks open...",
                "gs_b14b": "Thanks... for locking the front door.",
                "gs_b15": "FIVE seconds! What do YOU do to survive?!",
            }
            voice_dir[b["id"]] = {
                "deliveryNote": "High-energy, enthusiastic viral Shorts thriller pacing — crisp dynamic peaks, zero monotone",
                "elevenLabsPromptText": vp_map.get(b["id"], b["text"])
            }

        s_clips.append({
            "clipIndex": ci, "clipTitle": ctitle, "hudStyle": "minimal",
            "seamIn": seam_in, "seamOut": seam_out, "beats": s_beats
        })
        light_clips[str(ci)] = {"ceilingOffsetPx": [ci * 5, ci * 7]}

    series_bible = {
        "schemaVersion": "4.0",
        "storyId": "shift3am",
        "storyLabel": "YOUR 3 A.M. SHIFT",
        "storySubtitle": "v8.0 Dual-Reel Roulette × Photoreal + Audio Directors",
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
            "style": "Dual-Reel Roulette + Photoreal A24 Hybrid (v8.0)",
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

    # Remove deprecated legacy 08_audio.json if present so 08a + 08b are sole source of truth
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
    print(f"Generated {len(files)} v8.0 director layers -> {OUT_DIR} ({total_beats} beats, {total_words} words, {total_dur:.1f}s, {len(AMBIENCE_08A['beds'])} beds, {len(FOLEY_08B['cues'])} motivated foley cues)")


if __name__ == "__main__":
    build()
