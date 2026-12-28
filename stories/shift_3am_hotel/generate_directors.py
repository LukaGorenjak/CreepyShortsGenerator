#!/usr/bin/env python3
"""
10-Director Generator for Behind The Latch v8.2 — Episode 4 (Round 3 Final Critic Polish):
  YOUR 3 A.M. SHIFT — HOTEL FRONT DESK x POWER OUT
Generates stories/shift_3am_hotel/ep4/01_series_bible.json .. 08a_ambience.json + 08b_foley_sfx.json
- Non-redundant 2.0s lit lobby intro -> blackout slam -> PBX ring + pickup click + open-line static
- Dynamic mid-beat HUD sync (hudMidSwitch) on ht_b05 and ht_b11 (ZERO early spoilers!)
- Rain-on-glass swell on ht_b06 + strong cold A24 dread sub-drop on ht_b07 (0/48 ROOMS)
- Logical Floor-3 elevator bait ("Lift drops from three.") + animated parting brass doors on ht_b10
- Balanced 6-word climax quote ("Killed the front doors for us.") holding cleanly before the 5s A/B vote
"""
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent
OUT_DIR = ROOT / "ep4"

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
            "name": "NIGHT PORTER",
            "role": "antagonist",
            "voiceSlot": "stalker",
            "voiceFilter": "letterbox_hush",
            "elevenLabsPersona": "Chillingly polite, calm, deadpan hushed voice echoing softly inside an open dark hotel staff doorway",
            "elevenLabsSettings": {"stability": 0.56, "similarity_boost": 0.80, "style": 0.18, "speed": 0.89},
            "appearance": {
                "skinTone": "#b5b9be",
                "hairStyle": "short",
                "hairColor": "#141418",
                "outfitType": "coat",
                "outfitColor": "#191c22",
                "expression": "deadpan",
                "accessory": "none",
                "eyeBags": True,
                "bloodshot": False,
                "irisHex": "#525866",
                "stalkerLook": "uncanny"
            }
        }
    ]
}

SET_BIBLE = {
    "locations": {
        "roulette_lab": {"type": "corridor", "label": "3 A.M. Shift Containment Reel Bay"},
        "hotel_lobby": {"type": "small_room", "label": "Crestview Hotel — Mahogany Reception Lobby"},
        "hotel_desk": {"type": "small_room", "label": "Front Desk PBX, Backup UPS Terminal & Key Rack"},
        "hotel_elevator": {"type": "elevator", "label": "Tarnished Brass Lobby Elevator & Floor Dial"},
        "hotel_staff_door": {"type": "threshold_peephole", "label": "Dark Walnut Back-Office Staff Door Behind Desk"},
        "dilemma": {"type": "threshold_peephole", "label": "Split A/B Blackout Lobby Survival Dilemma Backdrop"}
    }
}


def B(bid, dur, text, scene, props, pulse=116, hi="#FACC15",
      speaker="narrator", speaker_tag="", cam="slow_creep_push", env="hotel_lobby",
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


# Color discipline: Narrator = #FACC15 (yellow), False Relief = #4ADE80 (green), Threat/Intruder = #FF6B6B (red)
HUD_ONLINE = [{"label": "POWER", "value": "ONLINE", "tone": "ok"}, {"label": "STAFF", "value": "1 SOLO", "tone": "info"}]
HUD_BLACKOUT = [{"label": "POWER", "value": "OUT", "tone": "danger"}, {"label": "EXIT", "value": "RED ONLY", "tone": "warn"}]
HUD_RING302_PRE = [{"label": "POWER", "value": "OUT", "tone": "danger"}, {"label": "LINE 302", "value": "RINGING", "tone": "warn"}]
HUD_RING302_OPEN = [{"label": "POWER", "value": "OUT", "tone": "danger"}, {"label": "LINE 302", "value": "OPEN", "tone": "warn"}]
HUD_DOORS = [{"label": "AUTO EXIT", "value": "JAMMED", "tone": "warn"}, {"label": "LINE 302", "value": "STATIC", "tone": "info"}]
HUD_ZERO = [{"label": "GUESTS", "value": "0 / 48", "tone": "danger"}, {"label": "RM 302", "value": "EMPTY", "tone": "danger"}]
HUD_NOKEY_PRE = [{"label": "RM 302", "value": "ON HOOK", "tone": "warn"}, {"label": "MASTER", "value": "CHECKING", "tone": "info"}]
HUD_NOKEY = [{"label": "RM 302", "value": "ON HOOK", "tone": "warn"}, {"label": "MASTER", "value": "MISSING", "tone": "danger"}]
HUD_ELEV = [{"label": "MASTER", "value": "MISSING", "tone": "danger"}, {"label": "LIFT", "value": "3 -> L", "tone": "warn"}]
HUD_ELEV_OPENING = [{"label": "MASTER", "value": "MISSING", "tone": "danger"}, {"label": "LIFT", "value": "OPENING", "tone": "warn"}]
HUD_EMPTY = [{"label": "MASTER", "value": "MISSING", "tone": "danger"}, {"label": "LIFT", "value": "EMPTY", "tone": "danger"}]
HUD_DROPPED_PRE = [{"label": "LINE 302", "value": "DROPPED", "tone": "warn"}, {"label": "PBX", "value": "IDLE", "tone": "info"}]
HUD_EXT00 = [{"label": "LINE 302", "value": "DROPPED", "tone": "warn"}, {"label": "EXT 00", "value": "OFFICE", "tone": "danger"}]
HUD_BEHIND = [{"label": "OFFICE", "value": "4 FT BACK", "tone": "danger"}, {"label": "MASTER", "value": "MISSING", "tone": "danger"}]
HUD_HANDLE = [{"label": "OFFICE", "value": "4 FT BACK", "tone": "danger"}, {"label": "HANDLE", "value": "TURNING", "tone": "danger"}]
HUD_AJAR = [{"label": "OFFICE", "value": "BREACHED", "tone": "danger"}, {"label": "DOOR", "value": "AJAR", "tone": "danger"}]
HUD_OPEN = [{"label": "OFFICE", "value": "BREACHED", "tone": "danger"}, {"label": "MASTER", "value": "IN HAND", "tone": "danger"}]

CLIPS = [
    ("DUAL-REEL ROULETTE", 118, "hard_cut", "hard_cut", [
        B("ht_b01", 2.5, "Your 3 A.M. shift: hotel front desk.",
          "shift_roulette_spin",
          {"phase": "job", "target": "hotel_desk", "headerText": "YOUR 3 A.M. SHIFT", "lockText": "HOTEL FRONT DESK"},
          pulse=118, hi="#FF6B6B", cam="slow_creep_push", env="roulette_lab",
          preset="emergency_red", shake=2, dread=True, hide_hud=True, hide_caps=True),

        B("ht_b02", 2.5, "What goes wrong? The entire power dies.",
          "shift_roulette_spin",
          {"phase": "event", "target": "power_out", "headerText": "WHAT GOES WRONG", "lockText": "POWER OUT.", "comboLabel": "HOTEL DESK × POWER OUT"},
          pulse=126, hi="#FF6B6B", cam="slow_creep_push", env="roulette_lab",
          preset="emergency_red", shake=3, dread=True, hide_hud=True, hide_caps=True),
    ]),

    ("BLACKOUT & RING", 112, "hard_cut", "hard_cut", [
        # Clean 2.2s lit lobby establishing beat (unlit EXIT box pre-seeded above doors!)
        B("ht_b03", 2.2, "Empty lobby. Rain pounding the glass.",
          "shift_hotel_lobby_lit", {},
          pulse=110, hi="#FACC15", cam="slow_creep_push", env="hotel_lobby",
          preset="bus_cabin_amber", shake=1,
          hud_counters=HUD_ONLINE, hud_right={"top": "SHIFT", "value": "3:00 A.M.", "tone": "warn"}),

        # High-luminance amber-gold highlight pops at 100% contrast against the dark crimson blackout lobby!
        B("ht_b04", 2.5, "Every breaker slams off. Exit lights only.",
          "shift_hotel_blackout", {},
          pulse=122, hi="#FACC15", cam="snap_zoom_scare", env="hotel_lobby",
          preset="emergency_red", shake=3,
          hud_counters=HUD_BLACKOUT, hud_right={"top": "GRID", "value": "BLACKOUT", "tone": "danger"}),

        # Mid-beat HUD + screen sync at p=0.35 (ringing -> handset pickup click -> open static!)
        B("ht_b05", 2.7, "Room 302 calls. Static on the line.",
          "shift_hotel_pbx_call",
          {
              "captionYOffset": 80,
              "hudMidSwitch": {
                  "at": 0.35,
                  "hudCounters": HUD_RING302_OPEN,
                  "hudRightBadge": {"top": "PBX", "value": "STATIC", "tone": "warn"}
              }
          },
          pulse=124, hi="#FACC15", cam="crouch_peek", env="hotel_desk",
          preset="emergency_red", shake=2,
          hud_counters=HUD_RING302_PRE, hud_right={"top": "PBX", "value": "RINGING", "tone": "warn"}),
    ]),

    ("ZERO GUESTS", 118, "hard_cut", "hard_cut", [
        # Physically accurate jammed powered doors bridging blackout + Room 302 call straight into Option A!
        B("ht_b06", 2.5, "Auto doors jammed. Maybe a trapped guest.",
          "shift_hotel_lobby_calm", {},
          pulse=108, hi="#FACC15", cam="window_pan_reflection", env="hotel_lobby",
          preset="emergency_red", shake=1,
          hud_counters=HUD_DOORS, hud_right={"top": "AUTO EXIT", "value": "JAMMED", "tone": "warn"}),

        # Backup UPS check-in PMS monitor — grounded stand + strong cold sub-drop hit at 0.08s!
        B("ht_b07", 2.6, "Zero guests. Room 302 checked out.",
          "shift_hotel_audit_screen", {"captionYOffset": 76},
          pulse=126, hi="#FACC15", cam="crouch_peek", env="hotel_desk",
          preset="emergency_red", shake=1,
          hud_counters=HUD_ZERO, hud_right={"top": "AUDIT", "value": "0 GUESTS", "tone": "danger"}),

        # Zero early spoiler: HUD holds CHECKING on Key 302, then flips red MISSING at p=0.44 right with "Master key's gone."!
        B("ht_b08", 2.6, "Key 302 hangs. Master key's gone.",
          "shift_hotel_key_rack",
          {
              "captionYOffset": 84,
              "hudMidSwitch": {
                  "at": 0.44,
                  "hudCounters": HUD_NOKEY,
                  "hudRightBadge": {"top": "KEY RACK", "value": "MISSING", "tone": "danger"}
              }
          },
          pulse=134, hi="#FF6B6B", cam="dolly_zoom_vertigo", env="hotel_desk",
          preset="emergency_red", shake=3, dread=True,
          hud_counters=HUD_NOKEY_PRE, hud_right={"top": "KEY RACK", "value": "CHECKING", "tone": "warn"}),
    ]),

    ("EMPTY BAIT", 132, "hard_cut", "hard_cut", [
        # Clearly establishes Floor 3 summons ("Lift drops from three.") so the bait twist lands 100%!
        B("ht_b09", 2.5, "Backup kicks in. Lift drops from three.",
          "shift_hotel_elevator_dial", {},
          pulse=132, hi="#FACC15", cam="look_up_reveal", env="hotel_elevator",
          preset="emergency_red", shake=2,
          hud_counters=HUD_ELEV, hud_right={"top": "ELEVATOR", "value": "DESCENDING", "tone": "warn"}),

        # Animated brass doors parting smoothly — HUD holds OPENING until p=0.36 when empty cab is actually visible!
        B("ht_b10", 2.5, "Doors slide open. Cabin is empty.",
          "shift_hotel_elevator_open",
          {
              "hudMidSwitch": {
                  "at": 0.36,
                  "hudCounters": HUD_EMPTY,
                  "hudRightBadge": {"top": "CABIN", "value": "EMPTY", "tone": "danger"}
              }
          },
          pulse=136, hi="#FF6B6B", cam="slow_creep_push", env="hotel_elevator",
          preset="emergency_red", shake=2,
          hud_counters=HUD_ELEV_OPENING, hud_right={"top": "CABIN", "value": "OPENING", "tone": "warn"}),

        # ZERO early HUD spoiler! Amber DROPPED/IDLE for first 1.0s -> simultaneous crimson flip (HUD + LCD + LED + buzz) for full 2.0s hold!
        B("ht_b11", 3.0, "Line 302 drops. Back office lights red.",
          "shift_hotel_pbx_office",
          {
              "captionYOffset": 80,
              "hudMidSwitch": {
                  "at": 0.34,
                  "hudCounters": HUD_EXT00,
                  "hudRightBadge": {"top": "INTERCOM", "value": "EXT 00", "tone": "danger"}
              }
          },
          pulse=140, hi="#FF6B6B", cam="snap_zoom_scare", env="hotel_desk",
          preset="emergency_red", shake=4, dread=True,
          hud_counters=HUD_DROPPED_PRE, hud_right={"top": "PBX", "value": "IDLE", "tone": "warn"}),

        # Unobstructed behind-the-desk POV — balanced 6-word phrasing + caption dropped cleanly below horizontal brass lever!
        B("ht_b12", 2.7, "Elevator was bait. He's behind you.",
          "shift_hotel_staff_door_closed", {"captionYOffset": 80},
          pulse=138, hi="#FACC15", cam="whip_pan_behind", env="hotel_staff_door",
          preset="emergency_red", shake=2,
          hud_counters=HUD_BEHIND, hud_right={"top": "STAFF DOOR", "value": "4 FT AWAY", "tone": "danger"}),
    ]),

    ("BREACH & VOTE", 142, "hard_cut", "dilemma_hold", [
        # Crisp 6-word staccato phrasing -> 3 clean 2-word chunks (THE BRASS / HANDLE TURNS / SLOWLY DOWN.)!
        B("ht_b13", 2.8, "The brass handle turns slowly down.",
          "shift_hotel_handle_turn", {"captionYOffset": 76},
          pulse=142, hi="#FF6B6B", cam="snap_zoom_scare", env="hotel_staff_door",
          preset="emergency_red", shake=3,
          hud_counters=HUD_HANDLE, hud_right={"top": "LATCH", "value": "OPENING", "tone": "danger"}),

        # Crisp 4-word staccato punch -> 2 clean 2-word chunks (RUSTED HINGES / GROAN OPEN.) cleanly below the brass lever!
        B("ht_b14a", 2.5, "Rusted hinges groan open.",
          "shift_hotel_staff_door_ajar", {"captionYOffset": 80},
          pulse=144, hi="#FF6B6B", cam="dolly_zoom_vertigo", env="hotel_staff_door",
          preset="emergency_red", shake=2, dread=True,
          hud_counters=HUD_AJAR, hud_right={"top": "STAFF DOOR", "value": "BREACHED", "tone": "danger"}),

        # Tight climax push — caption sits cleanly at y=1180 (>65px BELOW the gleaming brass Master Key fob!)
        B("ht_b14b", 3.8, "\"Killed the front doors for us.\"",
          "shift_hotel_staff_door_open", {"captionYOffset": 86},
          pulse=146, hi="#FF6B6B", speaker="intruder", speaker_tag="",
          cam="snap_zoom_scare", env="hotel_staff_door", preset="emergency_red", shake=5,
          audio_mode="hush_drop", dread=True,
          hud_counters=HUD_OPEN, hud_right={"top": "DOORWAY", "value": "4 FT AWAY", "tone": "danger"}),

        B("ht_b15", 6.0, "Five seconds. What do you do to survive?",
          "shift_hotel_dilemma_backdrop", {},
          pulse=138, hi="#FACC15", cam="slow_creep_push", env="dilemma",
          preset="emergency_red", shake=1, dread=True, hide_hud=True,
          overlay=[{
              "type": "dilemma_countdown",
              "topLabel": "DO YOU SURVIVE YOUR SHIFT?",
              "seconds": 5,
              "left": {
                  "key": "A",
                  "icon": "door",
                  "title": "VAULT TO EXIT",
                  "riskLabel": "RISK:",
                  "badges": ["DOORS JAMMED", "MUST PRY OPEN"]
              },
              "right": {
                  "key": "B",
                  "icon": "elevator",
                  "title": "DASH FOR LIFT",
                  "riskLabel": "RISK:",
                  "badges": ["POWER FLICKERS", "HE HAS THE KEY"]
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
            "id": "amb_hotel_roulette",
            "fromBeat": "ht_b01",
            "toBeat": "ht_b02",
            "gain": 0.26,
            "fadeInSec": 0.12,
            "fadeOutSec": 0.25,
            "loop": True,
            "fallbackPreset": "room_air",
            "soundPrompt": "Dark industrial containment bay low air hum and quiet mechanical room tone at 3 AM, eerie thriller atmosphere, no music, no voices"
        },
        {
            "id": "amb_hotel_blackout_lobby",
            "fromBeat": "ht_b03",
            "toBeat": "ht_b14b",
            "leadInSec": 0.35,
            "gain": 0.40,
            "fadeInSec": 0.65,
            "fadeOutSec": 0.70,
            "loop": True,
            "fallbackPreset": "hotel_blackout_lobby",
            "soundPrompt": "3 AM empty vintage hotel lobby during a power outage, muffled rain pattering steadily against distant glass entrance doors, cavernous quiet wood lobby room tone, faint 60Hz desk battery backup inverter hum and restrained deep thriller pulse, realistic atmospheric field recording, no voices, no music"
        },
        {
            "id": "amb_hotel_dilemma_chill",
            "fromBeat": "ht_b15",
            "toBeat": "ht_b15",
            "gain": 0.34,
            "fadeInSec": 0.55,
            "fadeOutSec": 0.40,
            "loop": True,
            "fallbackPreset": "hotel_blackout_lobby",
            "soundPrompt": "Tense 3 AM blackout vintage hotel lobby muffled rain and subtle low thriller pressure hum, no music, no voices"
        }
    ],
    "beatOverrides": {
        "ht_b14b": {"audioMode": "hush_drop"}
    }
}

# ---- DIRECTOR 08B: DIEGETIC FOLEY & MOTIVATED SFX ----
FOLEY_08B = {
    "schemaVersion": "8.0",
    "cues": [
        {
            "id": "sfx_ht_b01_roulette_job",
            "beatId": "ht_b01",
            "offsetSec": 0.0,
            "durationSec": 2.5,
            "gain": 0.84,
            "fallbackSfx": "roulette_spin_lock",
            "motivation": "Casino roulette reel playing warm hollow bongo-drum hand slaps across 11 choices over 1.6s and locking onto HOTEL FRONT DESK with a shimmering metallic ta-ting bling chime",
            "soundPrompt": "Warm hollow bongo-drum hand slap and woody percussive pop on each spinning roulette choice decelerating smoothly across 11 choices over 1.6 seconds, zero tinny clicks or whir, landing on the chosen card with an unmistakable bright shimmering two-note metallic casino ta-ting bling bell chime, crisp organic foley, no music"
        },
        {
            "id": "sfx_ht_b02_roulette_event",
            "beatId": "ht_b02",
            "offsetSec": 0.0,
            "durationSec": 2.5,
            "gain": 0.84,
            "fallbackSfx": "roulette_spin_lock_dark",
            "motivation": "Second casino roulette reel playing warm hollow bongo-drum hand slaps across 11 choices over 1.6s and locking onto POWER OUT with a metallic double-bling chime anchored by a dark sub-thump",
            "soundPrompt": "Warm hollow bongo-drum hand slap and woody percussive pop on each spinning roulette choice decelerating smoothly across 11 choices over 1.6 seconds, landing on the chosen card with a bright metallic casino ta-ting bling chime layered over a deep ominous midnight bass thud, crisp organic foley, no music"
        },
        {
            "id": "sfx_ht_b04_breaker_drop",
            "beatId": "ht_b04",
            "offsetSec": 0.20,
            "durationSec": 1.35,
            "gain": 0.82,
            "fallbackSfx": "power_breaker_drop",
            "motivation": "Every hotel electrical breaker slamming shut into blackout with descending HVAC/lighting power-down whine and emergency exit relay click",
            "soundPrompt": "Heavy commercial hotel building main circuit breaker slamming off with a loud metallic switch clunk, electrical lights and lobby HVAC powering down with a smooth descending hum into eerie blackout silence, followed by a distant emergency light relay click, realistic foley"
        },
        {
            "id": "sfx_ht_b05_pbx_ring_static",
            "beatId": "ht_b05",
            "offsetSec": 0.08,
            "durationSec": 2.45,
            "gain": 0.80,
            "fallbackSfx": "phone_ring_desk",
            "motivation": "Vintage hotel front-desk PBX console ringing once on Line 302, crisp plastic handset pickup clack at 0.88s, then eerie open analog telephone static & crackle",
            "soundPrompt": "One crisp vintage hotel front desk PBX landline phone ring followed immediately by a sharp plastic handset pickup clack and 1.5 seconds of eerie quiet analog open-line telephone static hiss and faint crackle, dry foley, no voices"
        },
        {
            "id": "sfx_ht_b06_door_jam_clunk",
            "beatId": "ht_b06",
            "offsetSec": 0.14,
            "durationSec": 0.55,
            "gain": 0.68,
            "fallbackSfx": "bolt_latch",
            "motivation": "Heavy powered front entrance door mechanical bolt clunking jammed shut as the exit motor stalls out",
            "soundPrompt": "Heavy commercial glass automatic hotel front entrance door mechanical lock jamming shut with a dull metallic clunk and dead motor stall buzz, grounded hardware foley"
        },
        {
            "id": "sfx_ht_b06_rain_glass",
            "beatId": "ht_b06",
            "offsetSec": 0.05,
            "durationSec": 2.25,
            "gain": 0.50,
            "fallbackSfx": "rain_thunder",
            "motivation": "Heavy late-night storm rain pattering visibly against the jammed automatic glass entrance doors with soft distant thunder roll",
            "soundPrompt": "Steady muffled 3 AM rainstorm pattering against thick closed glass hotel entrance doors with a very distant soft low thunder roll, grounded atmospheric interior foley, no voices"
        },
        {
            "id": "sfx_ht_b07_zero_guests_drop",
            "beatId": "ht_b07",
            "offsetSec": 0.08,
            "durationSec": 2.05,
            "gain": 0.84,
            "fallbackSfx": "dread_sub_drop",
            "motivation": "Cold unmistakable A24 sub-bass realization drop right at cut onto 0 / 48 ROOMS and RM 302 CHECKED OUT at 21:14",
            "soundPrompt": "Unmistakable cold A24 psychological horror low sub-bass drop with faint hollow metallic resonance as a hotel check-in monitor reveals zero guests stayed the night, chilling cinematic impact, no screech"
        },
        {
            "id": "sfx_ht_b08_keyrack_dread",
            "beatId": "ht_b08",
            "offsetSec": 0.90,
            "durationSec": 1.65,
            "gain": 0.80,
            "fallbackSfx": "cam4_dread_drop",
            "motivation": "Chilling realization sting hitting sharply right as the empty Master Key hook is noticed and HUD flips red MISSING",
            "soundPrompt": "Restrained chilling A24 horror reveal low sub-bass drop with faint cold tarnished-brass dissonant shimmer swelling sharply right as an empty hotel Master Key hook is spotted, no screech, cinematic dread"
        },
        {
            "id": "sfx_ht_b09_elevator_ding",
            "beatId": "ht_b09",
            "offsetSec": 0.32,
            "durationSec": 2.15,
            "gain": 0.80,
            "fallbackSfx": "elevator_bell_ding",
            "motivation": "Backup power waking vintage lobby brass elevator cables descending from 3 to L and ringing a resonant brass arrival ding",
            "soundPrompt": "Vintage antique hotel brass elevator shaft cables humming softly downward for 1.5 seconds followed by a crisp warm resonant metallic brass hotel elevator arrival bell ding echoing in an empty dark lobby, realistic foley"
        },
        {
            "id": "sfx_ht_b10_elevator_doors",
            "beatId": "ht_b10",
            "offsetSec": 0.04,
            "durationSec": 1.45,
            "gain": 0.78,
            "fallbackSfx": "pneumatic_door",
            "motivation": "Heavy vintage tarnished-brass double elevator doors sliding open smoothly from center revealing an empty flickering cab",
            "soundPrompt": "Heavy vintage brass hotel elevator double doors mechanically sliding open on metal tracks with a soft metallic rattle and hollow empty cab air resonance, realistic quiet foley"
        },
        {
            "id": "sfx_ht_b11_line_drop_click",
            "beatId": "ht_b11",
            "offsetSec": 0.08,
            "durationSec": 0.35,
            "gain": 0.72,
            "fallbackSfx": "fob_click",
            "motivation": "Crisp mechanical PBX line-disconnect click right as Line 302 drops dead",
            "soundPrompt": "Crisp analog hotel desk phone relay disconnect click as an active line drops dead, short dry hardware foley"
        },
        {
            "id": "sfx_ht_b11_pbx_office_alert",
            "beatId": "ht_b11",
            "offsetSec": 1.00,
            "durationSec": 1.30,
            "gain": 0.82,
            "fallbackSfx": "crt_alert_buzz",
            "motivation": "Front-desk PBX console snapping crimson red onto Back Office Ext 00 synced simultaneously to HUD and screen flip at p=0.34",
            "soundPrompt": "Short sharp hotel desk PBX intercom relay click and tense electronic red-line alert buzz when an internal back-office phone line switches on in a dark room, crisp dry hardware foley"
        },
        {
            "id": "sfx_ht_b12_bait_riser",
            "beatId": "ht_b12",
            "offsetSec": 0.16,
            "durationSec": 2.28,
            "gain": 0.66,
            "fallbackSfx": "riser",
            "motivation": "Low suffocating A24 tension swell as you realize the empty elevator was bait and turn to face the dark walnut staff door 4 feet away",
            "soundPrompt": "Restrained suffocating dark A24 thriller low-frequency tension riser swelling steadily over 2.3 seconds into a quiet breath-held moment before a door handle turns, no harsh shriek"
        },
        {
            "id": "sfx_ht_b13_brass_lever",
            "beatId": "ht_b13",
            "offsetSec": 0.68,
            "durationSec": 1.8,
            "gain": 0.78,
            "fallbackSfx": "handle_turn",
            "motivation": "Antique brushed-brass staff door lever rotating slowly downward 30 degrees behind the reception desk and unlatching",
            "soundPrompt": "Slow tense antique heavy brass door lever handle rotating downward on a solid walnut wood door with strained spring tension and crisp metallic mortise latch click, close realistic foley"
        },
        {
            "id": "sfx_ht_b14a_walnut_creak",
            "beatId": "ht_b14a",
            "offsetSec": 0.10,
            "durationSec": 1.9,
            "gain": 0.78,
            "fallbackSfx": "metal_hinge_creak",
            "motivation": "Heavy dark varnished walnut back-office staff door groaning slowly open on rusted antique brass hinges in red bulkhead light",
            "soundPrompt": "Heavy solid vintage walnut wood office door on stiff rusted brass hinges groaning slowly open in a silent dark hotel lobby, low resonant wood and hinge stick-slip creak, realistic horror foley"
        },
        {
            "id": "sfx_ht_b14b_porter_sting",
            "beatId": "ht_b14b",
            "offsetSec": 0.08,
            "durationSec": 2.2,
            "gain": 0.74,
            "fallbackSfx": "sting",
            "motivation": "Split-second silence drop snapped by wide-open staff doorway revealing the pale gaunt night intruder dangling the Master Key",
            "soundPrompt": "Restrained dark A24 cinematic low sub-bass dread slam and hollow dark-wood lobby threshold reveal impact, ominous psychological horror sting, not cheesy, no screech"
        },
        {
            "id": "sfx_ht_b15_countdown",
            "beatId": "ht_b15",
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
        "ht_b01": "Your three a.m. shift — HOTEL FRONT DESK!",
        "ht_b02": "What goes wrong?! The ENTIRE power dies!",
        "ht_b03": "Empty lobby — rain POUNDING the glass!",
        "ht_b04": "Every breaker SLAMS off — exit lights ONLY!",
        "ht_b05": "Then Room Three-Oh-Two CALLS — static on the line!",
        "ht_b06": "Auto doors are JAMMED... maybe a trapped guest...",
        "ht_b07": "WAIT — ZERO guests! Room Three-Oh-Two checked OUT!",
        "ht_b08": "Key Three-Oh-Two still hangs — and the master key's GONE!",
        "ht_b09": "Backup kicks in — the lift DROPS from floor three!",
        "ht_b10": "The doors slide open... the cabin is EMPTY!",
        "ht_b11": "Line Three-Oh-Two DROPS — and the BACK OFFICE lights RED!",
        "ht_b12": "Elevator was BAIT! He's right BEHIND you!",
        "ht_b13": "The brass handle turns... slowly... DOWN!",
        "ht_b14a": "Rusted hinges GROAN open...",
        "ht_b14b": "Killed the front doors... for us.",
        "ht_b15": "FIVE seconds! What do YOU do to survive?!",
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
                "text": b["text"], "visualNote": f"v8.2 {b['scene']}"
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
                if b["speaker"] == "narrator" else "Chillingly calm, soft deadpan hotel-lobby hush",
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
        "storySubtitle": "v8.2 Dual-Reel Roulette × Photoreal + Audio Directors",
        "hudUnitLabel": "CRESTVIEW",
        "preferredRenderMode": "2d",
        "preferredStalkerLook": "uncanny",
        "pacingMode": "snappy",
        "captionMode": "punch",
        "endingType": "dilemma_ab",
        "hudStyle": "minimal",
        "episodeNumber": 4,
        "episodeTitle": "HOTEL FRONT DESK × POWER OUT",
        "title": "3 AM Shift: Hotel Front Desk × Power Out",
        "description": "YOUR 3 A.M. SHIFT spun: HOTEL FRONT DESK × POWER OUT. Room 302 rang the front desk during a 3 A.M. blackout — but all 48 rooms are empty and the Master Key is missing. A: Vault to Exit or B: Dash for Lift? Spin next shift in the comments! #BehindTheLatch #3AMShift #AnalogHorror",
        "mode": "cliffhanger",
        "clockStart": [3, 0, 0],
        "look": {
            "style": "Dual-Reel Roulette + Photoreal A24 Hybrid (v8.2)",
            "bgHex": "#080506",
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
    print(f"Generated {len(files)} v8.2 director layers -> {OUT_DIR} ({total_beats} beats, {total_words} words, {total_dur:.1f}s, {len(AMBIENCE_08A['beds'])} beds, {len(FOLEY_08B['cues'])} motivated foley cues)")


if __name__ == "__main__":
    build()
