#!/usr/bin/env python3
"""
10-Director Generator for Behind The Latch v8.0 — Episode 1:
  YOUR 3 A.M. SHIFT — FIRE WATCHTOWER x RADIO USES YOUR VOICE
Generates stories/shift_3am_watchtower/ep1/01_series_bible.json .. 08a_ambience.json + 08b_foley_sfx.json
- ZERO dummy same-scene shots[] (eliminates repetitive zoom resets!)
- Dedicated Director 08A (Atmosphere & Ambience Score, ostinatoEnabled: false)
- Dedicated Director 08B (Motivated Physical Foley only — quiet observation beats stay cleanly quiet!)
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
            "elevenLabsPersona": "High-energy, enthusiastic, urgent viral Shorts thriller narrator; punchy peaks, dynamic suspense, zero monotone",
            "elevenLabsSettings": {"stability": 0.26, "similarity_boost": 0.78, "style": 0.72, "speed": 1.10},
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


def B(bid, dur, text, scene, props, pulse=116, hi="#FACC15",
      speaker="narrator", speaker_tag="", cam="slow_creep_push", env="cab_desk",
      preset="emergency_red", shake=2, flash=False, zoom=(1.0, 1.0), wash=None,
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


# Color discipline: Narrator = #FACC15 (yellow), Radio Mimic = #38BDF8 (cyan), Threat/Climax = #FF6B6B (red)
HUD_BASE = [{"label": "ALT", "value": "120 FT", "tone": "warn"}, {"label": "CH 07", "value": "LIVE", "tone": "danger"}]
HUD_BOLT = [{"label": "ALT", "value": "120 FT", "tone": "warn"}, {"label": "DOOR", "value": "BOLTED", "tone": "ok"}]
HUD_PEAK = [{"label": "SIGNAL", "value": "5/5", "tone": "danger"}, {"label": "RANGE", "value": "<20 FT", "tone": "danger"}]
HUD_RATTLE = [{"label": "DOOR", "value": "RATTLING", "tone": "danger"}, {"label": "RANGE", "value": "OUTSIDE", "tone": "danger"}]
HUD_AJAR = [{"label": "DOOR", "value": "AJAR", "tone": "danger"}, {"label": "RANGE", "value": "AT DOOR", "tone": "danger"}]
HUD_OPEN = [{"label": "DOOR", "value": "OPEN", "tone": "danger"}, {"label": "RANGE", "value": "AT DOOR", "tone": "danger"}]

CLIPS = [
    ("DUAL-REEL ROULETTE", 122, "hard_cut", "hard_cut", [
        B("sh_b01", 2.5, "Your three a.m. shift: Fire Watchtower.",
          "shift_roulette_spin",
          {"phase": "job", "target": "fire_watchtower", "headerText": "YOUR 3 A.M. SHIFT", "lockText": "FIRE WATCHTOWER"},
          pulse=118, hi="#FF6B6B", cam="slow_creep_push", env="roulette_lab",
          preset="emergency_red", shake=2, dread=True, hide_hud=True, hide_caps=True),

        B("sh_b02", 2.5, "What goes wrong? The radio uses your voice.",
          "shift_roulette_spin",
          {"phase": "event", "target": "radio_voice", "headerText": "WHAT GOES WRONG", "lockText": "LOCKED IN.", "comboLabel": "WATCHTOWER × RADIO VOICE"},
          pulse=126, hi="#FF6B6B", cam="slow_creep_push", env="roulette_lab",
          preset="emergency_red", shake=3, dread=True, hide_hud=True, hide_caps=True),
    ]),

    ("CHANNEL 07", 116, "hard_cut", "hard_cut", [
        # Genuine two-angle cut: wide exterior tower -> tight summit cab framing
        B("sh_b03", 2.8, "120 feet up. One iron ladder down.",
          "shift_watchtower_ext", {"preset": "wide_tower"},
          pulse=114, hi="#FACC15", cam="look_up_reveal", env="tower_ext",
          preset="moonlit_fog", shake=2,
          shots=[
              {"at": 0.0, "scene": "shift_watchtower_ext", "sceneProps": {"preset": "wide_tower"}},
              {"at": 0.56, "scene": "shift_watchtower_ext", "sceneProps": {"preset": "cab_zoom"}},
          ],
          hud_counters=HUD_BASE, hud_right={"top": "SHIFT", "value": "3:00 A.M.", "tone": "warn"}),

        # Genuine two-scene cut: wide radio desk -> dial macro
        B("sh_b04", 2.9, "Three a.m. Channel seven crackles open. Static.",
          "shift_cab_desk", {"preset": "wide_desk"},
          pulse=118, hi="#FACC15", cam="slow_creep_push", env="cab_desk",
          preset="bus_cabin_amber", shake=2,
          shots=[
              {"at": 0.0, "scene": "shift_cab_desk", "sceneProps": {"preset": "wide_desk"}},
              {"at": 0.62, "scene": "shift_radio_macro", "sceneProps": {"preset": "dial_extreme_macro"}},
          ],
          hud_counters=HUD_BASE, hud_right={"top": "RADIO", "value": "STATIC", "tone": "warn"}),

        # Single continuous tripod macro (zero fake reset!)
        B("sh_b05", 2.7, "Don't look out the north window.",
          "shift_radio_macro", {"preset": "dial_extreme_macro"},
          pulse=122, hi="#38BDF8", speaker="radio_you", speaker_tag="CH 07 (YOU?)",
          cam="crouch_peek", env="cab_desk", preset="emergency_red", shake=1,
          hud_counters=HUD_BASE, hud_right={"top": "RX SIGNAL", "value": "UNKNOWN", "tone": "danger"}),
    ]),

    ("THE TEST", 120, "hard_cut", "hard_cut", [
        B("sh_b06", 2.8, "It's your own voice. Same breath. Calm.",
          "shift_cab_desk", {"preset": "cab_window_dread"},
          pulse=124, hi="#FACC15", cam="snap_zoom_scare", env="cab_window",
          preset="emergency_red", shake=2,
          hud_counters=HUD_BASE, hud_right={"top": "VOICE ID", "value": "MATCH", "tone": "danger"}),

        B("sh_b07", 2.8, "You scan the dark pines below. Empty.",
          "shift_north_window", {},
          pulse=120, hi="#FACC15", cam="window_pan_reflection", env="cab_window",
          preset="moonlit_fog", shake=1,
          hud_counters=HUD_BASE, hud_right={"top": "NORTH LINE", "value": "EMPTY", "tone": "info"}),

        B("sh_b08", 2.8, "You press transmit. Who's on channel seven?",
          "shift_radio_macro", {"preset": "tx_cord_macro"},
          pulse=122, hi="#FACC15", cam="handheld_walk", env="cab_desk",
          preset="bus_cabin_amber", shake=1,
          hud_counters=HUD_BASE, hud_right={"top": "TX MIC", "value": "HOT", "tone": "warn"}),
    ]),

    ("RANGE TRAP", 128, "hard_cut", "hard_cut", [
        # Genuine two-scene cut: crimson RX dial -> steel cab door
        B("sh_b09", 2.8, "It's me. Stay inside. Bolt the door.",
          "shift_radio_macro", {"preset": "rx_crimson_macro"},
          pulse=124, hi="#38BDF8", speaker="radio_you", speaker_tag="CH 07 (YOU?)",
          cam="slow_creep_push", env="cab_desk", preset="emergency_red", shake=2,
          shots=[
              {"at": 0.0, "scene": "shift_radio_macro", "sceneProps": {"preset": "rx_crimson_macro"}},
              {"at": 0.62, "scene": "shift_cab_door", "sceneProps": {}},
          ],
          hud_counters=HUD_BASE, hud_right={"top": "ORDER", "value": "BOLT DOOR", "tone": "danger"}),

        B("sh_b10", 2.8, "You slam the brass deadbolt shut. Breathe.",
          "shift_cab_door", {},
          pulse=112, hi="#4ADE80", cam="crouch_peek", env="cab_door",
          preset="sodium_hall", shake=2,
          hud_counters=HUD_BOLT, hud_right={"top": "DEADBOLT", "value": "LOCKED", "tone": "ok"}),

        B("sh_b11", 2.8, "Wait. Why is the signal maxed out?",
          "shift_radio_macro", {"preset": "signal_max"},
          pulse=132, hi="#FF6B6B", cam="snap_zoom_scare", env="cab_desk",
          preset="emergency_red", shake=3, audio_mode="silence_vacuum", dread=True,
          hud_counters=HUD_PEAK, hud_right={"top": "CH 07", "value": "PEAK", "tone": "danger"}),

        B("sh_b12", 2.8, "That frequency only peaks within twenty feet.",
          "shift_watchtower_stairs", {},
          pulse=134, hi="#FF6B6B", cam="dolly_zoom_vertigo", env="ladder_cage",
          preset="emergency_red", shake=3,
          hud_counters=HUD_PEAK, hud_right={"top": "LADDER", "value": "<20 FT", "tone": "danger"}),
    ]),

    ("OUTSIDE & VOTE", 138, "hard_cut", "dilemma_hold", [
        # Genuine two-angle cut: wide knocking door -> tight deadbolt rattle
        B("sh_b13", 2.8, "Three slow knocks hit the steel door.",
          "shift_door_breach", {"preset": "wide_knock"},
          pulse=138, hi="#FF6B6B", cam="snap_zoom_scare", env="cab_door",
          preset="emergency_red", shake=8,
          shots=[
              {"at": 0.0, "scene": "shift_door_breach", "sceneProps": {"preset": "wide_knock"}},
              {"at": 0.60, "scene": "shift_door_breach", "sceneProps": {"preset": "deadbolt_rattle"}},
          ],
          hud_counters=HUD_RATTLE, hud_right={"top": "CATWALK", "value": "KNOCKING", "tone": "danger"}),

        B("sh_b14a", 1.9, "The deadbolt clicks open.",
          "shift_door_eyes", {"preset": "wide_reveal"},
          pulse=140, hi="#FF6B6B", cam="dolly_zoom_vertigo", env="cab_door",
          preset="emergency_red", shake=4,
          hud_counters=HUD_AJAR, hud_right={"top": "LATCH", "value": "OPEN", "tone": "danger"}),

        B("sh_b14b", 2.6, "I said stay inside. Not alone.",
          "shift_door_eyes", {"preset": "snap_eyes"},
          pulse=142, hi="#FF6B6B", speaker="door_voice", speaker_tag="OUTSIDE DOOR",
          cam="snap_zoom_scare", env="cab_door", preset="emergency_red", shake=6,
          audio_mode="hush_drop", dread=True,
          hud_counters=HUD_OPEN, hud_right={"top": "DOOR", "value": "BREACHED", "tone": "danger"}),

        B("sh_b15", 6.0, "Five seconds. Do you survive your shift?",
          "shift_dilemma_backdrop", {},
          pulse=136, hi="#FACC15", cam="slow_creep_push", env="dilemma",
          preset="emergency_red", shake=1, dread=True, hide_hud=True,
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

# ---- DIRECTOR 08A: ATMOSPHERE & AMBIENCE SCORE ----
AMBIENCE_08A = {
    "schemaVersion": "8.0",
    "ostinatoEnabled": False,
    "droneGain": 0.14,
    "synthFallbackMode": "minimal_clean",
    "clips": {
        "1": {"droneFreqHz": 44},
        "2": {"droneFreqHz": 42},
        "3": {"droneFreqHz": 40},
        "4": {"droneFreqHz": 38},
        "5": {"droneFreqHz": 34}
    },
    "beds": [
        {
            "id": "amb_wt_roulette",
            "fromBeat": "sh_b01",
            "toBeat": "sh_b02",
            "gain": 0.28,
            "fadeInSec": 0.12,
            "fadeOutSec": 0.25,
            "loop": True,
            "fallbackPreset": "room_air",
            "soundPrompt": "Dark industrial containment room air and quiet low electrical hum at 3 AM, moody thriller tone, no music, no voices"
        },
        {
            "id": "amb_wt_tower_wind",
            "fromBeat": "sh_b03",
            "toBeat": "sh_b14b",
            "gain": 0.44,
            "fadeInSec": 0.30,
            "fadeOutSec": 0.45,
            "loop": True,
            "fallbackPreset": "watchtower_wind",
            "soundPrompt": "3 AM isolated forestry fire watchtower cabin interior during mountain windstorm, steady howling pine wind outside glass windows, light rain tapping tin roof, subtle wooden cabin groan, realistic field recording, no music, no voices"
        },
        {
            "id": "amb_wt_dilemma_wind",
            "fromBeat": "sh_b15",
            "toBeat": "sh_b15",
            "gain": 0.38,
            "fadeInSec": 0.25,
            "fadeOutSec": 0.35,
            "loop": True,
            "fallbackPreset": "watchtower_wind",
            "soundPrompt": "Cold howling mountain night wind rushing past high iron watchtower with deep subtle thriller tension air, no music, no voices"
        }
    ],
    "beatOverrides": {
        "sh_b11": {"audioMode": "silence_vacuum"},
        "sh_b14b": {"audioMode": "hush_drop"}
    }
}

# ---- DIRECTOR 08B: DIEGETIC FOLEY & MOTIVATED SFX ----
# Quiet observation beats (sh_b03, sh_b06, sh_b07, sh_b09, sh_b11) intentionally carry ZERO filler SFX!
FOLEY_08B = {
    "schemaVersion": "8.0",
    "cues": [
        {
            "id": "sfx_sh_b01_roulette_job",
            "beatId": "sh_b01",
            "offsetSec": 0.0,
            "durationSec": 2.5,
            "gain": 0.96,
            "fallbackSfx": "roulette_spin_lock",
            "motivation": "Casino roulette reel playing warm hollow bongo-drum hand slap / wood-pops across 11 choices over 1.6s and locking onto FIRE WATCHTOWER with a shimmering metallic ta-ting bling bell chime",
            "soundPrompt": "Warm hollow bongo-drum hand slap and woody percussive pop on each spinning roulette choice decelerating smoothly across 11 choices over 1.6 seconds, zero tinny clicks or whir, landing on the chosen card with an unmistakable bright shimmering two-note metallic casino ta-ting bling bell chime, crisp organic foley, no music"
        },
        {
            "id": "sfx_sh_b02_roulette_event",
            "beatId": "sh_b02",
            "offsetSec": 0.0,
            "durationSec": 2.5,
            "gain": 0.96,
            "fallbackSfx": "roulette_spin_lock_dark",
            "motivation": "Second casino roulette reel playing warm hollow bongo-drum hand slap / wood-pops across 11 choices over 1.6s and locking onto THE RADIO USES YOUR VOICE with a shimmering ascending metallic double-bling chime",
            "soundPrompt": "Warm hollow bongo-drum hand slap and woody percussive pop on each spinning roulette choice decelerating smoothly across 11 choices over 1.6 seconds, zero tinny clicks or whir, landing on the chosen card with an unmistakable higher bright shimmering two-note metallic casino ta-ting bling jackpot bell chime, crisp organic foley, no music"
        },
        {
            "id": "sfx_sh_b04_radio_crackle",
            "beatId": "sh_b04",
            "offsetSec": 0.25,
            "durationSec": 1.5,
            "gain": 0.78,
            "fallbackSfx": "radio_squelch",
            "motivation": "Desktop VHF forestry radio speaker breaking squelch on channel 7",
            "soundPrompt": "Vintage forestry VHF desktop radio breaking squelch with crisp short analog white-noise static burst and soft speaker pop, realistic hardware"
        },
        {
            "id": "sfx_sh_b05_radio_rx",
            "beatId": "sh_b05",
            "offsetSec": 0.05,
            "durationSec": 0.9,
            "gain": 0.72,
            "fallbackSfx": "radio_squelch",
            "motivation": "Incoming channel 7 radio carrier click opening before mimic voice speaks",
            "soundPrompt": "Short muted two-way VHF radio receive click and soft carrier hiss, realistic forestry transceiver foley"
        },
        {
            "id": "sfx_sh_b08_tx_click",
            "beatId": "sh_b08",
            "offsetSec": 0.15,
            "durationSec": 0.9,
            "gain": 0.80,
            "fallbackSfx": "radio_squelch",
            "motivation": "Lookout pressing handset push-to-talk transmit button",
            "soundPrompt": "Close-up heavy plastic radio handset push-to-talk button mechanical click with brief VHF transmit squelch snap, dry foley"
        },
        {
            "id": "sfx_sh_b10_deadbolt_slam",
            "beatId": "sh_b10",
            "offsetSec": 0.25,
            "durationSec": 1.2,
            "gain": 0.88,
            "fallbackSfx": "bolt_latch",
            "motivation": "Brass deadbolt thrown shut across steel watchtower cab door",
            "soundPrompt": "Heavy brass deadbolt sliding firmly into steel door jamb with solid metallic lock clunk, realistic close foley"
        },
        {
            "id": "sfx_sh_b12_ladder_steps",
            "beatId": "sh_b12",
            "offsetSec": 0.20,
            "durationSec": 2.2,
            "gain": 0.82,
            "fallbackSfx": "heavy_footsteps",
            "motivation": "Slow heavy footsteps climbing wet exterior iron watchtower ladder rungs",
            "soundPrompt": "Three slow heavy wet boot steps clanging up cold exterior iron fire-tower ladder rungs in mountain night wind, realistic eerie foley"
        },
        {
            "id": "sfx_sh_b13_three_knocks",
            "beatId": "sh_b13",
            "offsetSec": 0.10,
            "durationSec": 2.4,
            "gain": 0.90,
            "fallbackSfx": "knock",
            "motivation": "Three slow heavy knocks hitting the steel watchtower catwalk door",
            "soundPrompt": "Three slow deliberate heavy knuckle knocks against a hollow cold steel exterior door with slight wind outside, realistic tense horror foley"
        },
        {
            "id": "sfx_sh_b14a_bolt_unlock",
            "beatId": "sh_b14a",
            "offsetSec": 0.20,
            "durationSec": 1.4,
            "gain": 0.88,
            "fallbackSfx": "latch_unlock",
            "motivation": "Steel watchtower deadbolt turning and clicking unlocked from outside",
            "soundPrompt": "Heavy brass and steel door deadbolt turning slowly and snapping unlocked with cold metallic latch release, close realistic foley"
        },
        {
            "id": "sfx_sh_b14b_reveal_sting",
            "beatId": "sh_b14b",
            "offsetSec": 0.05,
            "durationSec": 2.1,
            "gain": 0.86,
            "fallbackSfx": "sting",
            "motivation": "Steel cab door stands breached with shadowed figure at threshold",
            "soundPrompt": "Restrained dark A24 low sub-bass dread swell and muted hollow door impact resonance, ominous horror reveal, not cheesy, no screech"
        },
        {
            "id": "sfx_sh_b15_countdown",
            "beatId": "sh_b15",
            "offsetSec": 0.0,
            "durationSec": 5.8,
            "gain": 0.84,
            "fallbackSfx": "countdown_tick",
            "motivation": "On-screen 5-second A/B survival countdown ticking 5..1 into final 0 slam",
            "soundPrompt": "Five crisp steady mechanical stopwatch ticks one second apart building subtle low bass tension into a deep heavy cinematic bass hit at five seconds"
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
                "sh_b01": "Your 3 A.M. shift — a FIRE WATCHTOWER!",
                "sh_b02": "What goes wrong?! The radio uses YOUR OWN VOICE!",
                "sh_b03": "120 feet up! Just ONE iron ladder down!",
                "sh_b04": "Three a.m.! Channel seven crackles open... static!",
                "sh_b05": "Don't look out the north window.",
                "sh_b06": "Wait — that's YOUR OWN voice! Same breath... calm!",
                "sh_b07": "You scan the dark pines below — completely empty!",
                "sh_b08": "You slam transmit! Who IS on channel seven?!",
                "sh_b09": "It's me. Stay inside. Bolt the door.",
                "sh_b10": "You SLAM the brass deadbolt shut — breathe!",
                "sh_b11": "WAIT a second... why is the signal MAXED OUT?!",
                "sh_b12": "That frequency ONLY peaks within twenty feet!",
                "sh_b13": "THREE slow knocks hit the steel door!",
                "sh_b14a": "The deadbolt clicks... OPEN!",
                "sh_b14b": "I said stay inside... not alone.",
                "sh_b15": "FIVE seconds! Do YOU survive your shift?!",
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
        "storyLabel": "YOUR 3 A.M. SHIFT (WATCHTOWER)",
        "storySubtitle": "v8.0 Dual-Reel Roulette × Photoreal + Audio Directors (~45s)",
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
            "style": "Dual-Reel Roulette + Photoreal A24 Hybrid (v8.0)",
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
