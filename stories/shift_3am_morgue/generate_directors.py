#!/usr/bin/env python3
"""
10-Director Generator for Behind The Latch v8.1 — Episode 3:
  YOUR 3 A.M. SHIFT — NIGHT MORGUE x DOOR UNLOCKS FROM OUTSIDE
Generates stories/shift_3am_morgue/ep3/01_series_bible.json .. 08a_ambience.json + 08b_foley_sfx.json
- ZERO dummy same-scene shots[] (eliminates the 2x/3x repetitive zoom bug completely!)
- Dedicated Director 08A (Atmosphere & Ambience Score, ostinatoEnabled: false, morgue_cooler bed)
- Dedicated Director 08B (Motivated Physical Foley only — quiet observation beats stay cleanly quiet!)
- v8.0.5 High-Energy Expressive ElevenLabs narration settings + prosody-marked elevenLabsPromptText
"""
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent
OUT_DIR = ROOT / "ep3"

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
            "name": "THRESHOLD",
            "role": "antagonist",
            "voiceSlot": "stalker",
            "voiceFilter": "letterbox_hush",
            "elevenLabsPersona": "Calm, chillingly matter-of-fact hushed voice echoing softly inside a cold tiled hospital basement doorway",
            "elevenLabsSettings": {"stability": 0.54, "similarity_boost": 0.80, "style": 0.18, "speed": 0.90},
            "appearance": {
                "skinTone": "#b0b8c1",
                "hairStyle": "short",
                "hairColor": "#111827",
                "outfitType": "jacket",
                "outfitColor": "#172033",
                "expression": "deadpan",
                "accessory": "none",
                "eyeBags": True,
                "bloodshot": False,
                "irisHex": "#7c9499",
                "stalkerLook": "uncanny"
            }
        }
    ]
}

SET_BIBLE = {
    "locations": {
        "roulette_lab": {"type": "corridor", "label": "3 A.M. Shift Containment Reel Bay"},
        "morgue_vault": {"type": "small_room", "label": "Hospital Basement B2 — Refrigerated Morgue Vault"},
        "morgue_door": {"type": "threshold_peephole", "label": "Morgue Unit B2 — Mag-Locked Steel Entry Door"},
        "morgue_hall": {"type": "corridor", "label": "Basement Tiled Corridor Ramp Beyond Wired Glass"},
        "morgue_desk": {"type": "small_room", "label": "Cold Storage Intake Desk & Stainless Drawers"},
        "dilemma": {"type": "threshold_peephole", "label": "Split A/B Survival Dilemma Backdrop"}
    }
}


def B(bid, dur, text, scene, props, pulse=116, hi="#FACC15",
      speaker="narrator", speaker_tag="", cam="slow_creep_push", env="morgue_vault",
      preset="moonlit_fog", shake=2, flash=False, zoom=(1.0, 1.0), wash=None,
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
HUD_SEALED = [{"label": "DOOR", "value": "MAG-LOCKED", "tone": "warn"}, {"label": "STAFF", "value": "1 SOLO", "tone": "info"}]
HUD_BADGES = [{"label": "DOOR", "value": "MAG-LOCKED", "tone": "warn"}, {"label": "BADGES", "value": "2 ACTIVE", "tone": "info"}]
HUD_OUTER = [{"label": "OUTER", "value": "UNLOCKED", "tone": "danger"}, {"label": "BADGE", "value": "#0204", "tone": "warn"}]
HUD_MILLER = [{"label": "DRAWER 3", "value": "MILLER", "tone": "danger"}, {"label": "BADGE", "value": "#0204", "tone": "danger"}]
HUD_STEPS = [{"label": "DRAWER 3", "value": "MILLER", "tone": "danger"}, {"label": "HALLWAY", "value": "STEPS", "tone": "danger"}]
HUD_INNER = [{"label": "INNER", "value": "UNLOCKED", "tone": "danger"}, {"label": "BADGE", "value": "#0204", "tone": "danger"}]
HUD_ESCAPE = [{"label": "DRAWER 4", "value": "EMPTY", "tone": "warn"}, {"label": "ELEVATOR", "value": "OUTSIDE", "tone": "danger"}]
HUD_HANDLE = [{"label": "MAG-LOCK", "value": "OFF", "tone": "danger"}, {"label": "HANDLE", "value": "TURNING", "tone": "danger"}]
HUD_AJAR = [{"label": "MAG-LOCK", "value": "OFF", "tone": "danger"}, {"label": "DOOR", "value": "AJAR", "tone": "danger"}]
HUD_OPEN = [{"label": "MAG-LOCK", "value": "OFF", "tone": "danger"}, {"label": "DOOR", "value": "OPEN", "tone": "danger"}]

CLIPS = [
    ("DUAL-REEL ROULETTE", 120, "hard_cut", "hard_cut", [
        B("mg_b01", 2.5, "Your three a.m. shift: the night morgue.",
          "shift_roulette_spin",
          {"phase": "job", "target": "night_morgue", "headerText": "YOUR 3 A.M. SHIFT", "lockText": "NIGHT MORGUE"},
          pulse=118, hi="#FF6B6B", cam="slow_creep_push", env="roulette_lab",
          preset="emergency_red", shake=2, dread=True, hide_hud=True, hide_caps=True),

        B("mg_b02", 2.5, "What goes wrong? The door unlocks from outside.",
          "shift_roulette_spin",
          {"phase": "event", "target": "door_unlocks", "headerText": "WHAT GOES WRONG", "lockText": "UNLOCKED.", "comboLabel": "NIGHT MORGUE × DOOR UNLOCKS"},
          pulse=126, hi="#FF6B6B", cam="slow_creep_push", env="roulette_lab",
          preset="emergency_red", shake=3, dread=True, hide_hud=True, hide_caps=True),
    ]),

    ("MAG-LOCKED B2", 112, "hard_cut", "hard_cut", [
        B("mg_b03", 2.5, "It's three a.m. Basement cold storage.",
          "shift_morgue_vault", {},
          pulse=112, hi="#FACC15", cam="slow_creep_push", env="morgue_vault",
          preset="moonlit_fog", shake=1,
          hud_counters=HUD_SEALED, hud_right={"top": "SHIFT", "value": "3:00 A.M.", "tone": "warn"}),

        B("mg_b04", 2.5, "Mag-locked steel door. Only two active badges.",
          "shift_morgue_door_closed", {},
          pulse=114, hi="#FACC15", cam="slow_creep_push", env="morgue_door",
          preset="moonlit_fog", shake=1,
          hud_counters=HUD_BADGES, hud_right={"top": "ACCESS", "value": "RESTRICTED", "tone": "info"}),

        B("mg_b05", 2.7, "Outer reader beeps green. Badge zero-two-zero-four.",
          "shift_morgue_badge_reader", {"captionYOffset": 72},
          pulse=124, hi="#FF6B6B", cam="snap_zoom_scare", env="morgue_door",
          preset="emergency_red", shake=2,
          hud_counters=HUD_OUTER, hud_right={"top": "SCANNER", "value": "GREEN", "tone": "warn"}),
    ]),

    ("DRAWER THREE", 118, "hard_cut", "hard_cut", [
        # False Relief Dip — green highlight & calm empty hallway
        B("mg_b06", 2.5, "Guard Miller's early rounds. Empty white hallway.",
          "shift_morgue_hall_window", {},
          pulse=110, hi="#4ADE80", cam="window_pan_reflection", env="morgue_hall",
          preset="fluorescent_flicker", shake=1,
          hud_counters=HUD_OUTER, hud_right={"top": "HALLWAY", "value": "CLEAR", "tone": "ok"}),

        # Quiet observation beat — intake clipboard on stainless desk
        B("mg_b07", 2.5, "Then you check tonight's cold-storage intake log.",
          "shift_morgue_desk_log", {"captionYOffset": 72},
          pulse=120, hi="#FACC15", cam="crouch_peek", env="morgue_desk",
          preset="moonlit_fog", shake=1,
          hud_counters=HUD_OUTER, hud_right={"top": "INTAKE", "value": "CHECKING", "tone": "warn"}),

        # Gut-drop clue reveal — frosted Drawer 03 stamped card
        B("mg_b08", 2.7, "Miller is inside Drawer Three. Since one.",
          "shift_morgue_drawer_tag", {"captionYOffset": 72},
          pulse=132, hi="#FF6B6B", cam="dolly_zoom_vertigo", env="morgue_desk",
          preset="emergency_red", shake=3, dread=True,
          hud_counters=HUD_MILLER, hud_right={"top": "INTAKE", "value": "1:15 A.M.", "tone": "danger"}),
    ]),

    ("OUTSIDE GLASS", 132, "hard_cut", "hard_cut", [
        B("mg_b09", 2.5, "Heavy boots echo down the concrete ramp.",
          "shift_morgue_hall_steps", {},
          pulse=134, hi="#FF6B6B", cam="handheld_walk", env="morgue_hall",
          preset="fluorescent_flicker", shake=3,
          hud_counters=HUD_STEPS, hud_right={"top": "MOTION", "value": "CLOSING", "tone": "danger"}),

        B("mg_b10", 2.5, "Inner door scanner flashes green. Mag-lock drops.",
          "shift_morgue_inner_reader", {"captionYOffset": 72},
          pulse=136, hi="#FF6B6B", cam="snap_zoom_scare", env="morgue_door",
          preset="emergency_red", shake=4,
          hud_counters=HUD_INNER, hud_right={"top": "MAG-LOCK", "value": "OFF", "tone": "danger"}),

        B("mg_b11", 2.8, "He presses Miller's cracked badge against glass.",
          "shift_morgue_glass_face", {"captionYOffset": 72},
          pulse=138, hi="#FF6B6B", cam="dolly_zoom_vertigo", env="morgue_hall",
          preset="emergency_red", shake=4, dread=True,
          hud_counters=HUD_INNER, hud_right={"top": "WINDOW", "value": "BREACH", "tone": "danger"}),

        # Foreshadows BOTH Dilemma options clearly: open empty Drawer 04 + crimson elevator corridor
        B("mg_b12", 2.5, "Empty Drawer Four behind you. Elevator outside.",
          "shift_morgue_vault_escape", {},
          pulse=136, hi="#FACC15", cam="whip_pan_behind", env="morgue_vault",
          preset="moonlit_fog", shake=2,
          hud_counters=HUD_ESCAPE, hud_right={"top": "UNIT B2", "value": "TRAPPED", "tone": "danger"}),
    ]),

    ("BREACH & VOTE", 142, "hard_cut", "dilemma_hold", [
        B("mg_b13", 2.8, "The brushed-steel lever pushes slowly down.",
          "shift_morgue_handle_turn", {"captionYOffset": 72},
          pulse=140, hi="#FF6B6B", cam="snap_zoom_scare", env="morgue_door",
          preset="emergency_red", shake=3,
          hud_counters=HUD_HANDLE, hud_right={"top": "LATCH", "value": "OPENING", "tone": "danger"}),

        B("mg_b14a", 2.5, "Heavy steel hinges groan wide into mist.",
          "shift_morgue_door_ajar", {},
          pulse=142, hi="#FF6B6B", cam="dolly_zoom_vertigo", env="morgue_door",
          preset="emergency_red", shake=2, dread=True,
          hud_counters=HUD_AJAR, hud_right={"top": "MORGUE", "value": "BREACHED", "tone": "danger"}),

        B("mg_b14b", 3.5, "\"Miller didn't need his badge.\"",
          "shift_morgue_door_open", {},
          pulse=144, hi="#FF6B6B", speaker="intruder", speaker_tag="",
          cam="snap_zoom_scare", env="morgue_door", preset="emergency_red", shake=6,
          audio_mode="hush_drop", dread=True,
          hud_counters=HUD_OPEN, hud_right={"top": "THRESHOLD", "value": "INSIDE", "tone": "danger"}),

        B("mg_b15", 6.0, "Five seconds. What do you do to survive?",
          "shift_morgue_dilemma_backdrop", {},
          pulse=138, hi="#FACC15", cam="slow_creep_push", env="dilemma",
          preset="emergency_red", shake=1, dread=True, hide_hud=True,
          overlay=[{
              "type": "dilemma_countdown",
              "topLabel": "DO YOU SURVIVE YOUR SHIFT?",
              "seconds": 5,
              "left": {
                  "key": "A",
                  "icon": "lock",
                  "title": "HIDE IN DRAWER 04",
                  "riskLabel": "RISK:",
                  "badges": ["LOCKS FROM OUTSIDE", "-4°C NO HANDLE"]
              },
              "right": {
                  "key": "B",
                  "icon": "door",
                  "title": "BOLT FOR ELEVATOR",
                  "riskLabel": "RISK:",
                  "badges": ["18 SEC WAIT TIME", "HE BLOCKS DOOR"]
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
        "2": {"droneFreqHz": 40},
        "3": {"droneFreqHz": 38},
        "4": {"droneFreqHz": 36},
        "5": {"droneFreqHz": 33}
    },
    "beds": [
        {
            "id": "amb_morgue_roulette",
            "fromBeat": "mg_b01",
            "toBeat": "mg_b02",
            "gain": 0.26,
            "fadeInSec": 0.12,
            "fadeOutSec": 0.25,
            "loop": True,
            "fallbackPreset": "room_air",
            "soundPrompt": "Dark industrial containment bay low air hum and quiet mechanical room tone at 3 AM, eerie thriller atmosphere, no music, no voices"
        },
        {
            "id": "amb_morgue_cooler_vault",
            "fromBeat": "mg_b03",
            "toBeat": "mg_b14b",
            "leadInSec": 0.35,
            "gain": 0.40,
            "fadeInSec": 0.65,
            "fadeOutSec": 0.70,
            "loop": True,
            "fallbackPreset": "morgue_cooler",
            "soundPrompt": "3 AM empty hospital basement morgue cold-storage room ambience, steady low industrial refrigeration chiller compressor drone, cold sterile HVAC airflow, faint fluorescent ballast hum inside tiled basement, realistic field recording, no voices, no music"
        },
        {
            "id": "amb_morgue_dilemma_chill",
            "fromBeat": "mg_b15",
            "toBeat": "mg_b15",
            "gain": 0.34,
            "fadeInSec": 0.55,
            "fadeOutSec": 0.40,
            "loop": True,
            "fallbackPreset": "morgue_cooler",
            "soundPrompt": "Tense 3 AM sterile hospital basement morgue refrigeration hum over subtle low thriller room pressure, no music, no voices"
        }
    ],
    "beatOverrides": {
        "mg_b14b": {"audioMode": "hush_drop"}
    }
}

# ---- DIRECTOR 08B: DIEGETIC FOLEY & MOTIVATED SFX ----
# Quiet observation beats (mg_b03, mg_b04, mg_b07, mg_b12) stay cleanly uncrowded — every cue matches physical screen action!
FOLEY_08B = {
    "schemaVersion": "8.0",
    "cues": [
        {
            "id": "sfx_mg_b01_roulette_job",
            "beatId": "mg_b01",
            "offsetSec": 0.0,
            "durationSec": 2.5,
            "gain": 0.84,
            "fallbackSfx": "roulette_spin_lock",
            "motivation": "Casino roulette reel playing warm hollow bongo-drum hand slaps across 11 choices over 1.6s and locking onto NIGHT MORGUE with a shimmering metallic ta-ting bling chime",
            "soundPrompt": "Warm hollow bongo-drum hand slap and woody percussive pop on each spinning roulette choice decelerating smoothly across 11 choices over 1.6 seconds, zero tinny clicks or whir, landing on the chosen card with an unmistakable bright shimmering two-note metallic casino ta-ting bling bell chime, crisp organic foley, no music"
        },
        {
            "id": "sfx_mg_b02_roulette_event",
            "beatId": "mg_b02",
            "offsetSec": 0.0,
            "durationSec": 2.5,
            "gain": 0.84,
            "fallbackSfx": "roulette_spin_lock_dark",
            "motivation": "Second casino roulette reel playing warm hollow bongo-drum hand slaps across 11 choices over 1.6s and locking onto DOOR UNLOCKS FROM OUTSIDE with an ascending metallic double-bling chime",
            "soundPrompt": "Warm hollow bongo-drum hand slap and woody percussive pop on each spinning roulette choice decelerating smoothly across 11 choices over 1.6 seconds, zero tinny clicks or whir, landing on the chosen card with an unmistakable higher bright shimmering two-note metallic casino ta-ting bling jackpot bell chime, crisp organic foley, no music"
        },
        {
            "id": "sfx_mg_b05_outer_badge",
            "beatId": "mg_b05",
            "offsetSec": 0.55,
            "durationSec": 1.1,
            "gain": 0.78,
            "fallbackSfx": "badge_beep_unlock",
            "motivation": "Outer basement corridor RFID keycard reader beeping green for Badge #0204 and releasing electromagnetic mag-lock",
            "soundPrompt": "Realistic hospital wall-mounted RFID keycard security reader crisp double access beep followed by heavy electromagnetic steel door mag-lock solenoid clunk echoing faintly in tiled concrete basement, dry foley"
        },
        {
            "id": "sfx_mg_b06_hall_flicker",
            "beatId": "mg_b06",
            "offsetSec": 0.82,
            "durationSec": 0.70,
            "gain": 0.52,
            "fallbackSfx": "fluorescent_flicker",
            "motivation": "Overhead sterile white-tiled hospital basement fluorescent tube sputtering briefly over empty ramp",
            "soundPrompt": "Brief realistic hospital basement overhead fluorescent tube starter sputter tick and soft electrical hum in an empty tiled corridor, quiet dry interior foley"
        },
        {
            "id": "sfx_mg_b08_drawer_dread",
            "beatId": "mg_b08",
            "offsetSec": 0.06,
            "durationSec": 2.1,
            "gain": 0.78,
            "fallbackSfx": "cam4_dread_drop",
            "motivation": "Chilling realization gut-drop reading frosted Drawer 03 tag: MILLER, R. ID #0204 since 1:15 A.M.",
            "soundPrompt": "Restrained chilling A24 horror reveal low sub-bass drop with faint icy bowed-stainless dissonant shimmer swelling quietly under cold morgue air, no screech, cinematic dread"
        },
        {
            "id": "sfx_mg_b09_boot_steps",
            "beatId": "mg_b09",
            "offsetSec": 0.22,
            "durationSec": 2.1,
            "gain": 0.78,
            "fallbackSfx": "heavy_footsteps",
            "motivation": "Slow heavy work boots echoing down the wet white-tiled hospital basement corridor ramp toward the door",
            "soundPrompt": "Four slow heavy deliberate rubber-soled security boots walking down a wet white-tiled concrete hospital basement corridor ramp toward camera, realistic hollow concrete reverb, no voices"
        },
        {
            "id": "sfx_mg_b10_inner_badge",
            "beatId": "mg_b10",
            "offsetSec": 0.48,
            "durationSec": 1.15,
            "gain": 0.80,
            "fallbackSfx": "badge_beep_unlock",
            "motivation": "Inner morgue door RFID keycard scanner snapping RED to GREEN right outside and dropping the heavy mag-lock",
            "soundPrompt": "Close loud realistic hospital RFID security keycard double beep right outside a steel door followed immediately by heavy electromagnetic steel mag-lock solenoid releasing with a deep metallic clunk, dry foley"
        },
        {
            "id": "sfx_mg_b11_badge_glass",
            "beatId": "mg_b11",
            "offsetSec": 0.14,
            "durationSec": 1.4,
            "gain": 0.78,
            "fallbackSfx": "glass_thump",
            "motivation": "Pale hand tapping and pressing Miller's cracked plastic ID badge flat against the thick wired-glass observation slit",
            "soundPrompt": "Close realistic dull tap and pressure thump of a hand pressing a hard plastic ID card flat against thick wired safety glass inside a heavy steel hospital door, subtle cold glass vibration, dry foley"
        },
        {
            "id": "sfx_mg_b13_lever_turn",
            "beatId": "mg_b13",
            "offsetSec": 0.68,
            "durationSec": 1.8,
            "gain": 0.78,
            "fallbackSfx": "handle_turn",
            "motivation": "Heavy brushed-steel morgue door lever slowly rotating 36 degrees downward under torque and unlatching",
            "soundPrompt": "Slow tense heavy hospital stainless-steel door lever handle pushing downward with strained spring click and crisp metallic mortise latch release, close realistic foley"
        },
        {
            "id": "sfx_mg_b14a_door_groan",
            "beatId": "mg_b14a",
            "offsetSec": 0.10,
            "durationSec": 1.9,
            "gain": 0.78,
            "fallbackSfx": "metal_hinge_creak",
            "motivation": "Heavy teal-steel cold-storage door groaning open on stiff hinges into refrigerated basement mist",
            "soundPrompt": "Heavy insulated stainless hospital cold-storage steel door hinges groaning slowly open into a quiet tiled basement room, chilling metallic stick-slip creak and low steel resonance, realistic horror foley"
        },
        {
            "id": "sfx_mg_b14b_threshold_sting",
            "beatId": "mg_b14b",
            "offsetSec": 0.08,
            "durationSec": 2.2,
            "gain": 0.74,
            "fallbackSfx": "sting",
            "motivation": "Split-second silence drop snapped by steel morgue door swinging wide to reveal the pale stranger holding Miller's badge",
            "soundPrompt": "Restrained dark A24 cinematic low sub-bass dread slam and hollow steel threshold reveal impact, ominous horror sting, not cheesy, no screech"
        },
        {
            "id": "sfx_mg_b15_countdown",
            "beatId": "mg_b15",
            "offsetSec": 0.0,
            "durationSec": 5.8,
            "gain": 0.76,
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

    vp_map = {
        "mg_b01": "Your 3 A.M. shift — the NIGHT MORGUE!",
        "mg_b02": "What goes wrong?! The door UNLOCKS from outside!",
        "mg_b03": "It's three a.m.! Basement cold storage!",
        "mg_b04": "Mag-locked steel door — and ONLY two active badges!",
        "mg_b05": "Then the outer reader beeps GREEN! Badge zero-two-zero-four!",
        "mg_b06": "Oh... Guard Miller's early rounds... just an empty white hallway...",
        "mg_b07": "Wait — then you check tonight's cold-storage intake log...",
        "mg_b08": "NO WAY — Miller is INSIDE Drawer Three... since ONE!",
        "mg_b09": "Heavy boots echo RIGHT down the concrete ramp!",
        "mg_b10": "The inner door scanner flashes GREEN — the mag-lock DROPS!",
        "mg_b11": "He presses Miller's cracked badge FLAT against the glass!",
        "mg_b12": "Empty Drawer Four behind you! Elevator OUTSIDE!",
        "mg_b13": "The brushed-steel lever pushes... slowly... DOWN!",
        "mg_b14a": "Heavy steel hinges groan wide into the cold mist...",
        "mg_b14b": "Miller... didn't need his badge.",
        "mg_b15": "FIVE seconds! What do YOU do to survive?!",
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
                "text": b["text"], "visualNote": f"v8.1 {b['scene']}"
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
                "deliveryNote": "High-energy, enthusiastic viral Shorts thriller pacing — crisp dynamic peaks, zero monotone"
                if b["speaker"] == "narrator" else "Chillingly calm, soft deadpan hospital-corridor hush",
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
        "storySubtitle": "v8.1 Dual-Reel Roulette × Photoreal + Audio Directors",
        "hudUnitLabel": "MORGUE B2",
        "preferredRenderMode": "2d",
        "preferredStalkerLook": "uncanny",
        "pacingMode": "snappy",
        "captionMode": "punch",
        "endingType": "dilemma_ab",
        "hudStyle": "minimal",
        "episodeNumber": 3,
        "episodeTitle": "NIGHT MORGUE × DOOR UNLOCKS FROM OUTSIDE",
        "title": "3 AM Shift: Night Morgue × Door Unlocks From Outside",
        "description": "YOUR 3 A.M. SHIFT spun: NIGHT MORGUE × DOOR UNLOCKS FROM OUTSIDE. Badge #0204 unlocked Basement Cold Storage at 3:01 A.M. — but Guard Miller has been inside Drawer 03 since 1:15. A: Hide in Drawer 04 or B: Bolt for Elevator? Spin next shift in the comments! #BehindTheLatch #3AMShift #AnalogHorror",
        "mode": "cliffhanger",
        "clockStart": [3, 0, 0],
        "look": {
            "style": "Dual-Reel Roulette + Photoreal A24 Hybrid (v8.1)",
            "bgHex": "#04080e",
            "accentHex": "#ef4444",
            "captionColor": "#FFFFFF",
            "highlightHex": "#FACC15",
            "vignetteStrength": 0.56,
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
    print(f"Generated {len(files)} v8.1 director layers -> {OUT_DIR} ({total_beats} beats, {total_words} words, {total_dur:.1f}s, {len(AMBIENCE_08A['beds'])} beds, {len(FOLEY_08B['cues'])} motivated foley cues)")


if __name__ == "__main__":
    build()
