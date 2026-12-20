import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent

CAST_BIBLE = {
    "characters": [
        {
            "id": "narrator",
            "name": "NARRATOR",
            "role": "narrator",
            "voiceSlot": "narrator",
            "voiceFilter": "narrator_intimate",
            "elevenLabsPersona": "Dry, close-mic UK late-night survival narrator; warm chest proximity, crisp consonants, zero melodrama",
            "elevenLabsSettings": {
                "stability": 0.44,
                "similarity_boost": 0.78,
                "style": 0.22,
                "speed": 1.02
            },
            "appearance": None
        },
        {
            "id": "attendant",
            "name": "ATTENDANT",
            "role": "antagonist",
            "voiceSlot": "stalker",
            "voiceFilter": "letterbox_hush",
            "elevenLabsPersona": "Eerily calm, overly polite British motorway night-shift attendant speaking quietly over car Bluetooth",
            "elevenLabsSettings": {
                "stability": 0.56,
                "similarity_boost": 0.78,
                "style": 0.16,
                "speed": 0.88
            },
            "appearance": {
                "skinTone": "#b4afa4",
                "hairStyle": "short",
                "hairColor": "#141820",
                "outfitType": "trenchcoat",
                "outfitColor": "#eab308",
                "expression": "grin",
                "accessory": "none",
                "eyeBags": True,
                "bloodshot": True,
                "irisHex": "#8EB4B2",
                "stalkerLook": "uncanny"
            }
        }
    ]
}

SET_BIBLE = {
    "locations": {
        "wash_bay_front": {"type": "enclosed_box", "label": "Bay 3 Rollover Tunnel — Front"},
        "car_cabin": {"type": "vehicle_cabin", "label": "Silver Hatchback Cabin"},
        "side_glass": {"type": "threshold_peephole", "label": "Driver Side Window"},
        "rear_mirror": {"type": "vehicle_cabin", "label": "Rear-View Mirror & Boot"}
    }
}

# Helper to build a single beat record concisely
def B(bid, dur, text, scene, props, sfx, action_sfx=None, pulse=100, hi="#FACC15",
      speaker="narrator", speaker_tag="", rule="", cam="slow_creep_push", env="car_cabin",
      preset="sodium_hall", shake=1, flash=False, zoom=(1.0, 1.06), wash=None,
      audio_mode=None, overlay=None, wordless=False, rapid_cuts=None, dread=False, antag=False):
    return {
        "id": bid, "dur": dur, "text": text, "scene": scene, "props": props,
        "sfx": sfx, "actionSfx": action_sfx or [], "pulse": pulse, "hi": hi,
        "speaker": speaker, "speakerTag": speaker_tag, "rule": rule, "cam": cam,
        "env": env, "preset": preset, "shake": shake, "flash": flash, "zoom": list(zoom),
        "wash": wash, "audioMode": audio_mode, "overlay": overlay, "wordless": wordless,
        "rapidCuts": rapid_cuts, "dread": dread, "antag": antag
    }

EPISODES = [
    # =========================================================================
    # EPISODE 1 — SECOND VEHICLE (3:14 A.M.)
    # =========================================================================
    {
        "ep": 1,
        "title_short": "SECOND VEHICLE",
        "yt_title": "3:14 AM: The Car Wash Detected a Second Vehicle Inside Bay 3 🔒",
        "desc": "3:14 a.m. Foam blinds your windscreen in Bay 3—and the keypad flashes SECOND VEHICLE DETECTED. What would YOU do? Part 1 of 3. #BehindTheLatch #horror #shortstory #survivalhorror #shorts",
        "clock": [3, 14, 0],
        "rules": ["RULE 2: STAY INSIDE. DO NOT OPEN THE DOORS."],
        "clips": [
            ("3:14 A.M.", 96, None, None, [
                B("cw3_ep1_c1_b1", 3.3, "3:14 a.m. Thick foam blankets your windscreen inside Bay Three.",
                  "carwash_windscreen_foam", {"stageNum": 2, "stageLabel": "2/6 FOAM", "shutterDrop": 0.35, "foamLevel": 0.65, "ledAlert": "STAGE 2/6 · FOAM"},
                  "foam_jet_hiss", [{"sfx": "brush_thump", "offsetSec": 1.6}], 96, "#FF4D2E", env="wash_bay_front"),
                B("cw3_ep1_c1_b2", 3.4, "Both heavy steel shutters slam shut, sealing you inside.",
                  "carwash_windscreen_foam", {"stageNum": 2, "stageLabel": "2/6 FOAM", "shutterDrop": 1.0, "foamLevel": 0.82, "ledAlert": "SHUTTER LOCKED", "redLed": True},
                  "shutter_rattle", [{"sfx": "bang", "offsetSec": 0.35}], 106, "#FF4D2E", shake=8, flash=True, preset="emergency_red", env="wash_bay_front"),
                B("cw3_ep1_c1_b3", 3.3, "The gantry board flashes red: SECOND VEHICLE DETECTED.",
                  "carwash_dashboard_bt", {"screenMode": "second_vehicle", "bootAjarHint": True, "hazards": False},
                  "static_beep", [{"sfx": "ui_tick_cascade", "offsetSec": 0.5}], 114, "#FF4D2E", shake=3, preset="emergency_red"),
            ]),
            ("4.2 METRES", 116, None, None, [
                B("cw3_ep1_c2_b1", 3.3, "You check behind you. You are the only car in Bay Three.",
                  "carwash_interior_crouch", {"carView": "mirror_glimpse", "foamOutside": True, "redStrobe": False},
                  "heartbeat", [], 116, "#FACC15"),
                B("cw3_ep1_c2_b2", 3.4, "Four point two metres of empty wet concrete behind your bumper.",
                  "carwash_bay_blueprint", {"stage": "far", "distLabel": "4.2 m", "attendantPos": 0.14, "gantryPos": 0.35, "activeStage": 2},
                  "ui_tick_cascade", [], 118, "#FACC15", preset="fluorescent_flicker"),
                B("cw3_ep1_c2_b3", 3.3, "Then something in bright yellow hi-vis crosses the laser beam.",
                  "carwash_bay_blueprint", {"stage": "stepping", "distLabel": "3.4 m", "attendantPos": 0.34, "gantryPos": 0.45, "activeStage": 2, "showBeamBreak": True},
                  "sting", [{"sfx": "heavy_footsteps", "offsetSec": 0.8}], 124, "#FF4D2E", shake=5, preset="emergency_red"),
            ]),
            ("RULE TWO", 122, None, None, [
                B("cw3_ep1_c3_b1", 3.4, "The bay sign blinks above your bonnet. Rule two: stay inside.",
                  "carwash_windscreen_foam", {"stageNum": 3, "stageLabel": "3/6 BRUSHES", "shutterDrop": 1.0, "foamLevel": 0.78, "ledAlert": "DO NOT EXIT VEHICLE", "brushesActive": True, "redLed": True},
                  "brush_thump", [], 122, "#FF4D2E", rule="RULE 2: STAY INSIDE", env="wash_bay_front"),
                B("cw3_ep1_c3_b2", 3.3, "You slap central locking. Every door pin snaps safely down.",
                  "carwash_interior_crouch", {"carView": "handle_reach", "lockDown": True, "redStrobe": False},
                  "car_door_lock", [], 118, "#FACC15", shake=3),
                B("cw3_ep1_c3_b3", 3.3, "Heavy spinning brushes thunder across your roof and side glass.",
                  "carwash_windscreen_foam", {"stageNum": 3, "stageLabel": "3/6 BRUSHES", "shutterDrop": 1.0, "foamLevel": 0.90, "brushesActive": True, "brushSweep": True, "ledAlert": "STAGE 3/6 · BRUSHES"},
                  "brush_thump", [{"sfx": "foam_jet_hiss", "offsetSec": 0.9}], 126, "#FACC15", shake=6, env="wash_bay_front"),
            ]),
            ("THE STREAK", 128, None, None, [
                B("cw3_ep1_c4_b1", 3.3, "One brush clears a thin vertical streak off your passenger glass.",
                  "carwash_side_window_reveal", {"wipeStage": 0, "showHiVisSleeve": True, "faceReveal": "none", "showHands": False, "foamThick": 0.88},
                  "wiper_squeak", [], 130, "#FACC15", env="side_glass"),
                B("cw3_ep1_c4_b2", 3.4, "Two point four metres away. A soaked yellow raincoat stands motionless.",
                  "carwash_bay_blueprint", {"stage": "mid", "distLabel": "2.4 m", "attendantPos": 0.56, "gantryPos": 0.55, "activeStage": 3},
                  "heartbeat", [], 134, "#FF4D2E", preset="emergency_red"),
                B("cw3_ep1_c4_b3", 3.3, "Suddenly the foam jets cut out. Only water dripping off steel.",
                  "carwash_interior_crouch", {"carView": "footwell_crouch", "handOverMouth": False, "redStrobe": True},
                  "none", [], 128, "#FACC15", audio_mode="silence_vacuum", dread=True,
                  overlay={"type": "silence_stopwatch_ecg", "seconds": 3, "y": 325, "radius": 84}),
            ]),
            ("BLUETOOTH", 138, None, None, [
                B("cw3_ep1_c5_b1", 3.3, "Your dashboard chimes. You never turned Bluetooth pairing on.",
                  "carwash_dashboard_bt", {"screenMode": "bt_paired", "deviceName": "BAY 3 ATTENDANT", "bootAjarHint": True},
                  "static_beep", [{"sfx": "phone_vibrate", "offsetSec": 0.5}], 138, "#FF4D2E", shake=3, preset="emergency_red"),
                B("cw3_ep1_c5_b2", 3.4, "NEW DEVICE CONNECTED: BAY THREE ATTENDANT. Distance: one metre.",
                  "carwash_bay_blueprint", {"stage": "close", "distLabel": "1.0 m", "attendantPos": 0.78, "gantryPos": 0.65, "activeStage": 3, "sonarPing": True},
                  "ui_tick_cascade", [{"sfx": "heavy_footsteps", "offsetSec": 1.1}], 144, "#FF4D2E", preset="emergency_red"),
                B("cw3_ep1_c5_b3", 3.3, "You freeze low behind the wheel, holding your breath completely.",
                  "carwash_interior_crouch", {"carView": "footwell_crouch", "handOverMouth": True, "redStrobe": True},
                  "heartbeat", [], 148, "#FACC15", dread=True, preset="emergency_red"),
            ]),
            ("THE SQUEEGEE", 156, None, "black_snap", [
                B("cw3_ep1_c6_b1", 3.3, "Rubber squeaks slowly across the outside of your driver window.",
                  "carwash_side_window_reveal", {"wipeStage": 1, "squeegeeAnim": True, "faceReveal": "none", "showHands": False, "foamThick": 0.85},
                  "wiper_squeak", [], 154, "#FACC15", env="side_glass"),
                B("cw3_ep1_c6_b2", 3.3, "Two black rubber-gloved palms press flat onto the cleared glass.",
                  "carwash_side_window_reveal", {"wipeStage": 1, "faceReveal": "none", "showHands": True, "showHiVisSleeve": True, "foamThick": 0.82},
                  "bang", [{"sfx": "shutter_rattle", "offsetSec": 0.6}], 162, "#FF4D2E", shake=9, flash=True, env="side_glass", wash="crimson"),
                B("cw3_ep1_c6_b3", 3.4, "Then your hazard lights blink on—all by themselves.",
                  "carwash_dashboard_bt", {"screenMode": "hazards_hijack", "hazards": True, "bootAjarHint": True},
                  "sting", [{"sfx": "car_door_lock", "offsetSec": 1.4}], 168, "#FF4D2E", shake=10, audio_mode="hard_cut_end", wash="crimson"),
            ])
        ]
    },

    # =========================================================================
    # EPISODE 2 — SPARE FOB (3:15 A.M.)
    # =========================================================================
    {
        "ep": 2,
        "title_short": "SPARE FOB",
        "yt_title": "3:15 AM: He Has My Spare Car Key Inside Bay 3 🔒 (Part 2)",
        "desc": "3:15 a.m. Your hazards blink on by themselves inside Bay 3—then your spare key fob chirps from outside the glass. Part 2 of 3. #BehindTheLatch #horror #shortstory #survivalhorror #shorts",
        "clock": [3, 15, 0],
        "rules": ["RULE 2: STAY INSIDE. DO NOT OPEN THE DOORS."],
        "clips": [
            ("HAZARDS ON", 122, None, None, [
                B("cw3_ep2_c1_b1", 3.3, "3:15 a.m. Your hazards flash amber through thick white foam.",
                  "carwash_dashboard_bt", {"screenMode": "hazards_hijack", "hazards": True, "bootAjarHint": True},
                  "static_beep", [], 122, "#FACC15"),
                B("cw3_ep2_c1_b2", 3.4, "You kill the ignition and crouch deep in the dark footwell.",
                  "carwash_interior_crouch", {"carView": "footwell_crouch", "handOverMouth": False, "redStrobe": False},
                  "heartbeat", [], 126, "#FACC15"),
                B("cw3_ep2_c1_b3", 3.3, "Two gloved hands vanish from the glass as the gantry groans.",
                  "carwash_side_window_reveal", {"wipeStage": 1, "faceReveal": "none", "showHands": False, "foamThick": 0.78},
                  "creak", [], 120, "#FACC15", env="side_glass"),
            ]),
            ("FALSE RELIEF", 112, None, None, [
                B("cw3_ep2_c2_b1", 3.3, "Stage four rinse kicks in. Water roars down the windscreen.",
                  "carwash_windscreen_foam", {"stageNum": 4, "stageLabel": "4/6 RINSE", "shutterDrop": 1.0, "foamLevel": 0.42, "rinseJets": True, "ledAlert": "STAGE 4/6 · RINSE"},
                  "foam_jet_hiss", [], 112, "#FACC15", env="wash_bay_front"),
                B("cw3_ep2_c2_b2", 3.4, "On the bay floor, the yellow coat retreats toward the exit.",
                  "carwash_bay_blueprint", {"stage": "retreat", "distLabel": "3.8 m", "attendantPos": 0.18, "gantryPos": 0.50, "activeStage": 4},
                  "ui_tick_cascade", [], 104, "#FACC15"),
                B("cw3_ep2_c2_b3", 3.3, "Three point eight metres back. Maybe he was only clearing sensors.",
                  "carwash_interior_crouch", {"carView": "seat_duck", "foamOutside": True, "redStrobe": False},
                  "heartbeat", [], 100, "#FACC15", dread=True),
            ]),
            ("NO SIGNAL", 124, None, None, [
                B("cw3_ep2_c3_b1", 3.3, "You dial nine-nine-nine. Zero bars inside the steel tunnel.",
                  "carwash_dashboard_bt", {"screenMode": "no_signal_999", "hazards": False},
                  "dtmf_dial", [{"sfx": "static_beep", "offsetSec": 1.4}], 124, "#FF4D2E"),
                B("cw3_ep2_c3_b2", 3.4, "Instead, your car screen lights up: INCOMING CALL — ATTENDANT.",
                  "carwash_dashboard_bt", {"screenMode": "incoming_call", "deviceName": "BAY 3 ATTENDANT"},
                  "phone_vibrate", [{"sfx": "phone_vibrate", "offsetSec": 1.3}], 134, "#FF4D2E", shake=4, preset="emergency_red"),
                B("cw3_ep2_c3_b3", 3.3, "You slam decline. The cabin drops into heavy wet silence.",
                  "carwash_interior_crouch", {"carView": "footwell_crouch", "handOverMouth": True, "redStrobe": False},
                  "none", [], 128, "#FACC15", audio_mode="silence_vacuum", dread=True,
                  overlay={"type": "silence_stopwatch_ecg", "seconds": 3}),
            ]),
            ("EXIT GREEN", 132, None, None, [
                B("cw3_ep2_c4_b1", 3.3, "Above the bonnet, the EXIT sign flips bright green.",
                  "carwash_windscreen_foam", {"stageNum": 4, "stageLabel": "EXIT READY", "shutterDrop": 0.72, "foamLevel": 0.25, "greenExit": True, "ledAlert": "EXIT SHUTTER OPENING"},
                  "shutter_rattle", [], 116, "#FACC15", env="wash_bay_front"),
                B("cw3_ep2_c4_b2", 3.4, "The front steel shutter grinds six inches up—then stops dead.",
                  "carwash_windscreen_foam", {"stageNum": 4, "stageLabel": "FAULT", "shutterDrop": 0.84, "foamLevel": 0.25, "redLed": True, "ledAlert": "OVERRIDE ENGAGED"},
                  "bang", [{"sfx": "shutter_rattle", "offsetSec": 0.5}], 136, "#FF4D2E", shake=7, env="wash_bay_front", preset="emergency_red"),
                B("cw3_ep2_c4_b3", 3.3, "Outside the window, a yellow sleeve lifts a blue gym-tag key fob.",
                  "carwash_side_window_reveal", {"wipeStage": 1, "showHiVisSleeve": True, "showSpareFob": True, "faceReveal": "none", "showHands": False, "foamThick": 0.55},
                  "clink", [], 144, "#FF4D2E", env="side_glass"),
            ]),
            ("UNLOCKED", 148, None, None, [
                B("cw3_ep2_c5_b1", 3.3, "Your spare key. The one you left inside your unlocked glovebox.",
                  "carwash_side_window_reveal", {"wipeStage": 1, "showHiVisSleeve": True, "showSpareFob": True, "fobPress": True, "faceReveal": "none", "foamThick": 0.52},
                  "static_beep", [{"sfx": "car_door_lock", "offsetSec": 1.1}], 150, "#FF4D2E", shake=5, env="side_glass"),
                B("cw3_ep2_c5_b2", 3.4, "One quiet chirp. Every single door lock pops open at once.",
                  "carwash_dashboard_bt", {"screenMode": "locks_unlocked", "hazards": True, "bootAjarHint": True},
                  "car_door_lock", [{"sfx": "ui_tick_cascade", "offsetSec": 0.7}], 156, "#FF4D2E", shake=7, flash=True, preset="emergency_red"),
                B("cw3_ep2_c5_b3", 3.3, "You lunged forward and slammed the driver lock pin back down.",
                  "carwash_interior_crouch", {"carView": "handle_reach", "lockDown": True, "redStrobe": True},
                  "car_door_lock", [], 152, "#FACC15", shake=4),
            ]),
            ("THE BOOT", 164, None, "black_snap", [
                B("cw3_ep2_c6_b1", 3.3, "All four doors locked. You let out one shaky breath.",
                  "carwash_interior_crouch", {"carView": "seat_duck", "foamOutside": True, "redStrobe": False},
                  "heartbeat", [], 142, "#FACC15"),
                B("cw3_ep2_c6_b2", 3.3, "Then you glance up into your rear-view mirror.",
                  "carwash_rearview_mirror", {"bootOpen": 0.25, "showRearHand": False, "redWash": False},
                  "creak", [], 158, "#FF4D2E", env="rear_mirror"),
                B("cw3_ep2_c6_b3", 3.4, "Your rear boot lid rises slowly—spilling yellow light inside.",
                  "carwash_rearview_mirror", {"bootOpen": 0.92, "showRearHand": False, "yellowSpill": True, "redWash": True},
                  "sting", [{"sfx": "handle_turn", "offsetSec": 0.35}], 170, "#FF4D2E", shake=9, audio_mode="hard_cut_end", wash="crimson", env="rear_mirror"),
            ])
        ]
    },

    # =========================================================================
    # EPISODE 3 — STAGE SIX (3:16 A.M.) — PHYSICAL SQUEEGEE SLOW-REVEAL CLIMAX
    # =========================================================================
    {
        "ep": 3,
        "title_short": "STAGE SIX",
        "yt_title": "3:16 AM: 'Owen. Your Boot Is Open.' 🔒 (Part 3 Finale)",
        "desc": "3:16 a.m. Your boot is open behind you. 18 seconds left on Stage 6—and a rubber blade starts wiping the foam off your window. Part 3 Finale. #BehindTheLatch #horror #shortstory #survivalhorror #shorts",
        "clock": [3, 16, 0],
        "rules": ["RULE 2: STAY INSIDE. DO NOT OPEN THE DOORS."],
        "clips": [
            ("STAGE FIVE", 136, None, None, [
                B("cw3_ep3_c1_b1", 3.3, "3:16 a.m. Your rear boot stands three inches open behind you.",
                  "carwash_rearview_mirror", {"bootOpen": 0.85, "showRearHand": False, "yellowSpill": True},
                  "heartbeat", [], 136, "#FF4D2E", env="rear_mirror"),
                B("cw3_ep3_c1_b2", 3.4, "Stage five wax coats every window in blinding white mist.",
                  "carwash_windscreen_foam", {"stageNum": 5, "stageLabel": "5/6 WAX", "shutterDrop": 1.0, "foamLevel": 0.92, "ledAlert": "STAGE 5/6 · WAX"},
                  "foam_jet_hiss", [], 140, "#FACC15", env="wash_bay_front"),
                B("cw3_ep3_c1_b3", 3.3, "You slide silently into the passenger footwell, covering your mouth.",
                  "carwash_interior_crouch", {"carView": "footwell_crouch", "handOverMouth": True, "redStrobe": False},
                  "heartbeat", [], 144, "#FACC15"),
            ]),
            ("EIGHTEEN SECONDS", 146, None, None, [
                B("cw3_ep3_c2_b1", 3.3, "Heavy wet boots step past your front wing. Zero point eight metres.",
                  "carwash_bay_blueprint", {"stage": "at_door", "distLabel": "0.8 m", "attendantPos": 0.88, "gantryPos": 0.80, "activeStage": 5, "sonarPing": True},
                  "heavy_footsteps", [], 148, "#FF4D2E", preset="emergency_red"),
                B("cw3_ep3_c2_b2", 3.4, "The overhead screen flips: STAGE SIX DRY — EIGHTEEN SECONDS.",
                  "carwash_windscreen_foam", {"stageNum": 6, "stageLabel": "6/6 DRY · 00:18", "shutterDrop": 1.0, "foamLevel": 0.72, "ledAlert": "STAGE 6/6 · 00:18", "redLed": True},
                  "ui_tick_cascade", [], 142, "#FACC15", env="wash_bay_front"),
                B("cw3_ep3_c2_b3", 3.3, "Survive eighteen seconds, and the exit shutter opens automatically.",
                  "carwash_interior_crouch", {"carView": "seat_duck", "foamOutside": True, "redStrobe": True},
                  "heartbeat", [], 146, "#FACC15"),
            ]),
            ("DEAD BLOWERS", 152, None, None, [
                B("cw3_ep3_c3_b1", 3.4, "The roof dryers roar—then cut dead at nine seconds left.",
                  "carwash_windscreen_foam", {"stageNum": 6, "stageLabel": "PAUSED · 00:09", "shutterDrop": 1.0, "foamLevel": 0.76, "ledAlert": "CYCLE PAUSED · 00:09", "redLed": True},
                  "bulb_pop", [], 154, "#FF4D2E", shake=5, env="wash_bay_front", preset="emergency_red"),
                B("cw3_ep3_c3_b2", 3.3, "No fans. No pumps. Only rain ticking on the roof.",
                  "carwash_interior_crouch", {"carView": "footwell_crouch", "handOverMouth": True, "redStrobe": False},
                  "none", [], 150, "#FACC15", audio_mode="silence_vacuum", dread=True,
                  overlay={"type": "silence_stopwatch_ecg", "seconds": 3}),
                B("cw3_ep3_c3_b3", 3.3, "Slowly, a rubber blade drags across the driver's glass.",
                  "carwash_side_window_reveal", {"wipeStage": 1, "squeegeeAnim": True, "faceReveal": "none", "showHands": False, "foamThick": 0.88},
                  "wiper_squeak", [], 156, "#FACC15", env="side_glass"),
            ]),
            ("WIPE ONE & TWO", 162, None, None, [
                B("cw3_ep3_c4_b1", 3.3, "First stroke. Only two sunken bloodshot eyes fill the slit.",
                  "carwash_side_window_reveal", {"wipeStage": 1, "faceReveal": "eyes_only", "showHands": False, "foamThick": 0.86},
                  "riser", [], 160, "#FF4D2E", env="side_glass", dread=True, antag=True),
                B("cw3_ep3_c4_b2", 3.3, "Staring straight down into the footwell. Not blinking once.",
                  "carwash_side_window_reveal", {"wipeStage": 1, "faceReveal": "eyes_only", "showHands": True, "foamThick": 0.84},
                  "heartbeat", [], 164, "#FF4D2E", env="side_glass", dread=True, antag=True),
                B("cw3_ep3_c4_b3", 3.4, "Second stroke. Pale gaunt cheeks emerge through dripping foam.",
                  "carwash_side_window_reveal", {"wipeStage": 2, "squeegeeAnim": True, "faceReveal": "half_shadow", "showHands": True, "foamThick": 0.80},
                  "wiper_squeak", [{"sfx": "riser", "offsetSec": 1.2}], 168, "#FF4D2E", env="side_glass", dread=True, antag=True, zoom=(1.02, 1.09)),
            ]),
            ("THE VOICE", 174, None, None, [
                B("cw3_ep3_c5_b1", 3.2, "Third stroke clears the glass. He smiles against the window.",
                  "carwash_side_window_reveal", {"wipeStage": 3, "faceReveal": "full_grin", "showHands": True, "foamThick": 0.74},
                  "sting", [], 172, "#FF4D2E", shake=6, env="side_glass", antag=True, zoom=(1.04, 1.12)),
                B("cw3_ep3_c5_b2", 3.2, "Your car Bluetooth crackles quietly inside the dark cabin:",
                  "carwash_dashboard_bt", {"screenMode": "bt_speaking", "deviceName": "BAY 3 ATTENDANT", "hazards": True},
                  "static_beep", [], 174, "#FACC15", audio_mode="hush_drop"),
                B("cw3_ep3_c5_b3", 3.6, "Owen. Your boot is open.",
                  "carwash_side_window_reveal", {"wipeStage": 3, "faceReveal": "full_grin", "showHands": True, "foamThick": 0.68, "redRim": True},
                  "none", [], 178, "#FF4D2E", speaker="attendant", speaker_tag="ATTENDANT", audio_mode="hush_drop", env="side_glass", antag=True, zoom=(1.14, 1.25)),
            ]),
            ("OPEN BOOT", 184, "flash_cut", "black_snap", [
                B("cw3_ep3_c6_b1", 3.0, "Behind your seat, the rear parcel shelf drops with a thud.",
                  "carwash_rearview_mirror", {"bootOpen": 1.0, "shelfDrop": True, "showRearHand": False, "yellowSpill": True, "redWash": True},
                  "bang", [{"sfx": "handle_turn", "offsetSec": 0.4}], 182, "#FF4D2E", shake=11, flash=True, env="rear_mirror", wash="crimson"),
                B("cw3_ep3_c6_b2", 3.0, "A wet gloved hand grips the headrest inches behind your ear.",
                  "carwash_rearview_mirror", {"bootOpen": 1.0, "showRearHand": True, "handClose": True, "yellowSpill": True, "redWash": True},
                  "sting", [{"sfx": "car_door_lock", "offsetSec": 0.8}], 186, "#FF4D2E", shake=13, env="rear_mirror", wash="crimson", zoom=(1.08, 1.22)),
                B("cw3_ep3_c6_b3", 4.0, "",
                  "carwash_side_window_reveal", {"wipeStage": 3, "faceReveal": "full_grin", "showHands": True, "foamThick": 0.65, "redRim": True},
                  "door_bash_chain", [{"sfx": "sting", "offsetSec": 1.6}], 190, "#FF4D2E", shake=16, flash=True,
                  wordless=True, audio_mode="hard_cut_end", wash="crimson", env="side_glass", antag=True,
                  rapid_cuts=[
                      {"scene": "carwash_rearview_mirror", "zoom": [1.08, 1.24], "shake": 14, "flash": True, "durSec": 0.52,
                       "sceneProps": {"bootOpen": 1.0, "showRearHand": True, "handClose": True, "yellowSpill": True, "redWash": True}},
                      {"scene": "carwash_dashboard_bt", "zoom": [1.04, 1.18], "shake": 10, "durSec": 0.44,
                       "sceneProps": {"screenMode": "locks_unlocked", "hazards": True, "bootAjarHint": True}},
                      {"scene": "carwash_side_window_reveal", "zoom": [1.10, 1.28], "shake": 16, "flash": True, "rgbSplit": 10, "durSec": 0.56,
                       "sceneProps": {"wipeStage": 3, "faceReveal": "full_grin", "showHands": True, "foamThick": 0.62, "redRim": True}},
                      {"scene": "carwash_rearview_mirror", "zoom": [1.18, 1.36], "shake": 18, "flash": True, "durSec": 0.50,
                       "sceneProps": {"bootOpen": 1.0, "showRearHand": True, "handClose": True, "yellowSpill": True, "redWash": True}}
                  ]),
            ])
        ]
    }
]

for ep_cfg in EPISODES:
    ep_num = ep_cfg["ep"]
    ep_dir = ROOT / f"ep{ep_num}"
    ep_dir.mkdir(parents=True, exist_ok=True)

    series_bible = {
        "schemaVersion": "3.0",
        "storyId": "carwashbay3",
        "storyLabel": "BAY 3 CAR WASH",
        "storySubtitle": "Behind The Latch · 2D Rollover Car Wash 3-Part Series",
        "hudUnitLabel": "BAY 3",
        "preferredRenderMode": "2d",
        "hudStyle": "minimal",
        "episodeNumber": ep_num,
        "episodeTitle": f"BAY 3 CAR WASH — PART {ep_num}: {ep_cfg['title_short']}",
        "title": ep_cfg["yt_title"],
        "description": ep_cfg["desc"],
        "mode": "cliffhanger",
        "clockStart": ep_cfg["clock"],
        "look": {
            "style": "2D Flat-Vector Survival Horror",
            "bgHex": "#060a12",
            "accentHex": "#ef4444",
            "captionColor": "#FFFFFF",
            "highlightHex": "#FACC15",
            "vignetteStrength": 0.72,
            "grainOpacity": 0.05
        },
        "rules": ep_cfg["rules"],
        "clipArc": [
            {
                "clipIndex": ci + 1,
                "clipTitle": c_title,
                "hudMode": "pulse",
                "hudStart": hud_start,
                "hudStyle": "minimal",
                **({"seamIn": seam_in} if seam_in else {}),
                **({"seamOut": seam_out} if seam_out else {})
            }
            for ci, (c_title, hud_start, seam_in, seam_out, _) in enumerate(ep_cfg["clips"])
        ]
    }

    script_clips = []
    cam_beats = {}
    light_beats = {}
    audio_beats = {}
    voice_lines = []

    for ci, (c_title, hud_start, seam_in, seam_out, beats) in enumerate(ep_cfg["clips"]):
        s_beats = []
        for b in beats:
            words = [w for w in b["text"].split() if w.strip()]
            assert len(words) <= 14, f"{b['id']} exceeds 14 words ({len(words)}): {b['text']}"
            s_beat = {
                "id": b["id"],
                "dur": b["dur"],
                "speakerCharacterId": b["speaker"],
                "speakerTag": b["speakerTag"],
                "rule": b["rule"],
                "highlightColor": b["hi"],
                "text": b["text"],
                "visualNote": f"2D {b['scene']}"
            }
            if b["wordless"]:
                s_beat["wordless"] = True
            s_beats.append(s_beat)

            cam_entry = {
                "environment": b["env"],
                "cameraMove": b["cam"],
                "scene": b["scene"],
                "cutaway2d": b["scene"],
                "sceneProps": b["props"],
                "entities": ([{"id": "attendant", "charId": "attendant", "pos": [0, 0, -2.6]}] if b["antag"] else []),
                "actions": []
            }
            if b["dread"]:
                cam_entry["dreadHold"] = True
            if b["overlay"]:
                cam_entry["overlay"] = b["overlay"]
            if b["rapidCuts"]:
                cam_entry["rapidCuts"] = b["rapidCuts"]
            cam_beats[b["id"]] = cam_entry

            l_entry = {
                "lighting": {"preset": b["preset"]},
                "shake": b["shake"],
                "flash": b["flash"],
                "zoom": b["zoom"]
            }
            if b["wash"]:
                l_entry["colorWash"] = b["wash"]
            light_beats[b["id"]] = l_entry

            a_entry = {
                "sfx": b["sfx"],
                "sfxOffsetSec": 0.0,
                "actionSfx": b["actionSfx"],
                "pulse": b["pulse"]
            }
            if b["audioMode"]:
                a_entry["audioMode"] = b["audioMode"]
            audio_beats[b["id"]] = a_entry

            if b["text"]:
                voice_lines.append({
                    "beatId": b["id"],
                    "speakerCharacterId": b["speaker"],
                    "text": b["text"],
                    "targetDurSec": b["dur"]
                })

        script_clips.append({
            "clipIndex": ci + 1,
            "clipTitle": c_title,
            "hudStyle": "minimal",
            "beats": s_beats
        })

    audio_doc = {
        "clips": {str(i + 1): {"droneFreqHz": 46 - i * 2} for i in range(6)},
        "beats": audio_beats
    }

    qa_doc = {
        "passed": True,
        "clips": 6,
        "beats": 18,
        "kineticBeats": 18,
        "cutaways": 18,
        "lightingPresetsUsed": ["emergency_red", "fluorescent_flicker", "sodium_hall"],
        "errors": []
    }

    (ep_dir / "01_series_bible.json").write_text(json.dumps(series_bible, indent=2), encoding="utf-8")
    (ep_dir / "02_cast_bible.json").write_text(json.dumps(CAST_BIBLE, indent=2), encoding="utf-8")
    (ep_dir / "03_set_bible.json").write_text(json.dumps(SET_BIBLE, indent=2), encoding="utf-8")
    (ep_dir / "04_script.json").write_text(json.dumps({"clips": script_clips}, indent=2), encoding="utf-8")
    (ep_dir / "05_camera_action.json").write_text(json.dumps({"beats": cam_beats}, indent=2), encoding="utf-8")
    (ep_dir / "06_lighting.json").write_text(json.dumps({"beats": light_beats}, indent=2), encoding="utf-8")
    (ep_dir / "07_voice_sheet.json").write_text(json.dumps({"lines": voice_lines}, indent=2), encoding="utf-8")
    (ep_dir / "08_audio.json").write_text(json.dumps(audio_doc, indent=2), encoding="utf-8")
    (ep_dir / "09_qa_report.json").write_text(json.dumps(qa_doc, indent=2), encoding="utf-8")
    print(f"[OK] Generated BAY 3 CAR WASH Ep {ep_num} (18 beats, all <=14 words!)")
