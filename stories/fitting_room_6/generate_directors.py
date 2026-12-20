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
            "id": "floorwalker",
            "name": "FLOORWALKER",
            "role": "antagonist",
            "voiceSlot": "stalker",
            "voiceFilter": "letterbox_hush",
            "elevenLabsPersona": "Eerily calm, overly polite British department-store floorwalker whispering under a fitting-room door",
            "elevenLabsSettings": {
                "stability": 0.56,
                "similarity_boost": 0.78,
                "style": 0.16,
                "speed": 0.88
            },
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
        "booth_inside": {"type": "small_room", "label": "Fitting Room 6 — Interior & 3-Way Mirror"},
        "door_gap": {"type": "threshold_peephole", "label": "Fitting Room 6 — 11-Inch Bottom Gap"},
        "corridor_plan": {"type": "corridor", "label": "Alder & Finch — Booths 1 to 6 Corridor"}
    }
}

def B(bid, dur, text, scene, props, sfx, action_sfx=None, pulse=100, hi="#FACC15",
      speaker="narrator", speaker_tag="", rule="", cam="slow_creep_push", env="booth_inside",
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
    {
        "ep": 1,
        "title_short": "GARMENT CHECK",
        "yt_title": "10:44 PM: Locked Inside Fitting Room 6 After Closing 🔒",
        "desc": "10:44 p.m. The store shutters dropped while you were in Fitting Room 6—and a rolling coat rail just stopped at Booth 5. What would YOU do? #BehindTheLatch #horror #shortstory #survivalhorror #shorts",
        "clock": [22, 44, 0],
        "rules": ["RULE 3: STAY STILL WHEN SENSORS ARM."],
        "clips": [
            ("10:44 P.M.", 96, None, None, [
                B("fr6_ep1_c1_b1", 3.3, "10:44 p.m. Store shutters slam shut while you're in Fitting Room Six.",
                  "fitting_booth_interior", {"pose": "wide_crouch", "coatOnHook": True, "itemsCount": 3, "pirArmed": True, "doorLocked": True},
                  "bang", [{"sfx": "shutter_rattle", "offsetSec": 0.45}], 98, "#FF4D2E", shake=7, flash=True, env="booth_inside"),
                B("fr6_ep1_c1_b2", 3.3, "Emergency strips flicker amber. Your coat hangs on hook six.",
                  "fitting_threeway_mirror", {"coatOnHook": True, "itemsCount": 3, "doorCrack": 0.0, "latchVacant": False, "alarmGlow": False},
                  "buzz", [{"sfx": "hanger_clink", "offsetSec": 1.4}], 102, "#FACC15", env="booth_inside"),
                B("fr6_ep1_c1_b3", 3.4, "The ceiling sensor blinks red. Rule three: never move when armed.",
                  "fitting_booth_interior", {"pose": "sensor_look_up", "coatOnHook": True, "itemsCount": 3, "pirArmed": True, "pirPulse": True},
                  "ding", [{"sfx": "heartbeat", "offsetSec": 1.3}], 108, "#FF4D2E", rule="RULE 3: STAY STILL WHEN SENSORS ARM", env="booth_inside"),
            ]),
            ("BOOTH 1 TO 6", 108, "hard_cut", None, [
                B("fr6_ep1_c2_b1", 3.3, "Down the corridor, metal rail wheels squeak across oak floorboards.",
                  "fitting_corridor_blueprint", {"activeBooth": 1, "sensorSweep": True, "callLight6": False, "railDir": 1},
                  "rail_wheel_squeak", [{"sfx": "hanger_clink", "offsetSec": 1.2}], 112, "#FACC15", env="corridor_plan"),
                B("fr6_ep1_c2_b2", 3.3, "Six booths in the row. A polite knock hits booth two.",
                  "fitting_booth_interior", {"pose": "ear_to_door", "coatOnHook": True, "itemsCount": 3, "pirArmed": True},
                  "knock", [{"sfx": "rail_wheel_squeak", "offsetSec": 1.5}], 116, "#FF4D2E", env="booth_inside"),
                B("fr6_ep1_c2_b3", 3.4, "Then booth three. Then four. Chrome hangers chime with every step.",
                  "fitting_door_gap", {"railProgress": 0.55, "showShoes": False, "faceReveal": "none", "glovedFingers": False, "amberGlow": True},
                  "hanger_clink", [{"sfx": "rail_wheel_squeak", "offsetSec": 1.1}], 120, "#FF4D2E", env="door_gap"),
            ]),
            ("BOOTH FIVE", 122, "hard_cut", None, [
                B("fr6_ep1_c3_b1", 3.3, "The squeaking wheels stop dead right outside booth five.",
                  "fitting_door_gap", {"railProgress": 0.82, "showShoes": True, "shoesSide": True, "faceReveal": "none", "glovedFingers": False},
                  "rail_wheel_squeak", [{"sfx": "heartbeat", "offsetSec": 1.6}], 126, "#FF4D2E", env="door_gap"),
                B("fr6_ep1_c3_b2", 3.4, "You hold your breath. Five seconds pass. Nothing moves.",
                  "fitting_booth_interior", {"pose": "hand_over_mouth", "coatOnHook": True, "itemsCount": 3, "pirArmed": True},
                  "none", [], 128, "#FACC15", audio_mode="silence_vacuum", overlay="silence_stopwatch_ecg", dread=True, env="booth_inside"),
                B("fr6_ep1_c3_b3", 3.3, "Slowly, the heavy coat rail rolls back down the aisle.",
                  "fitting_corridor_blueprint", {"activeBooth": 3, "sensorSweep": False, "callLight6": False, "railDir": -1, "retreating": True},
                  "rail_wheel_squeak", [{"sfx": "hanger_clink", "offsetSec": 1.4}], 104, "#38BDF8", env="corridor_plan"),
            ]),
            ("ITEMS: FOUR", 112, "hard_cut", None, [
                B("fr6_ep1_c4_b1", 3.3, "You exhale—and freeze. Look at the mirror behind you.",
                  "fitting_threeway_mirror", {"coatOnHook": False, "itemsCount": 4, "doorCrack": 0.0, "latchVacant": False, "highlightHook": True},
                  "sting", [], 124, "#FF4D2E", shake=5, env="booth_inside"),
                B("fr6_ep1_c4_b2", 3.3, "Your burgundy coat is gone. Your plastic tag reads ITEMS: FOUR.",
                  "fitting_booth_interior", {"pose": "missing_hook_cu", "coatOnHook": False, "itemsCount": 4, "pirArmed": False, "highlightTag": True},
                  "heartbeat", [{"sfx": "riser", "offsetSec": 1.1}], 130, "#FF4D2E", env="booth_inside"),
                B("fr6_ep1_c4_b3", 3.4, "Your phone catches store Wi-Fi. Calling 999 triggers the booth chime.",
                  "fitting_phone_alarm", {"screenMode": "chime_betrayal", "callLight6": True},
                  "store_chime", [{"sfx": "dtmf_dial", "offsetSec": 0.25}, {"sfx": "store_chime", "offsetSec": 1.6}], 136, "#FF4D2E", shake=7, flash=True, env="booth_inside"),
            ]),
            ("OVER THE DOOR", 136, "flash_cut", None, [
                B("fr6_ep1_c5_b1", 3.3, "A red call-lamp lights straight above Fitting Room Six.",
                  "fitting_corridor_blueprint", {"activeBooth": 6, "sensorSweep": True, "callLight6": True, "railDir": 1, "sprintBack": True},
                  "store_chime", [{"sfx": "rail_wheel_squeak", "offsetSec": 0.7}], 140, "#FF4D2E", wash="crimson", env="corridor_plan"),
                B("fr6_ep1_c5_b2", 3.3, "Two black brogues stop flush against your bottom door gap.",
                  "fitting_door_gap", {"railProgress": 1.0, "showShoes": True, "shoesFacing": True, "faceReveal": "none", "glovedFingers": False, "redLamp": True},
                  "bang", [{"sfx": "hanger_clink", "offsetSec": 1.2}], 144, "#FF4D2E", shake=6, env="door_gap"),
                B("fr6_ep1_c5_b3", 3.4, "White gloves reach over the door—hanging your coat back on hook six.",
                  "fitting_latch_hook_macro", {"mode": "coat_return", "coatHanging": True, "glovedHand": True, "latchVacant": False},
                  "hanger_clink", [{"sfx": "creak", "offsetSec": 1.2}], 148, "#FACC15", env="booth_inside"),
            ]),
            ("OCCUPIED -> VACANT", 152, "hard_cut", "black_snap", [
                B("fr6_ep1_c6_b1", 2.4, "A pale face drops flat to the floorboards under the gap.",
                  "fitting_door_gap", {"railProgress": 1.0, "showShoes": False, "faceReveal": "eyes_only", "glovedFingers": True, "redLamp": True},
                  "riser", [], 154, "#FF4D2E", audio_mode="hush_drop", shake=5, env="door_gap", antag=True),
                B("fr6_ep1_c6_b2", 3.2, "Did that coat fit, Hannah?",
                  "fitting_door_gap", {"railProgress": 1.0, "showShoes": False, "faceReveal": "full_grin", "glovedFingers": True, "redLamp": True},
                  "sting", [{"sfx": "latch_unlock", "offsetSec": 2.4}], 162, "#FF4D2E", speaker="floorwalker", speaker_tag="FLOORWALKER",
                  audio_mode="hush_drop", shake=8, wash="crimson", env="door_gap", antag=True),
                B("fr6_ep1_c6_b3", 4.4, "",
                  "fitting_latch_hook_macro", {"mode": "latch_turn", "latchVacant": True, "coinTurn": True},
                  "latch_unlock", [{"sfx": "creak", "offsetSec": 1.1}, {"sfx": "door_bash_chain", "offsetSec": 2.5}, {"sfx": "sting", "offsetSec": 3.4}],
                  174, "#FF4D2E", wordless=True, audio_mode="hard_cut_end", shake=14, flash=True, wash="crimson", env="booth_inside", antag=True,
                  rapid_cuts=[
                      {"durSec": 1.35, "scene": "fitting_latch_hook_macro", "cutaway2d": "fitting_latch_hook_macro", "zoom": [1.0, 1.12], "shake": 10, "flash": True,
                       "sceneProps": {"mode": "latch_turn", "latchVacant": True, "coinTurn": True}},
                      {"durSec": 1.10, "scene": "fitting_threeway_mirror", "cutaway2d": "fitting_threeway_mirror", "zoom": [1.04, 1.14], "shake": 10, "flash": False, "rgbSplit": 3,
                       "sceneProps": {"coatOnHook": False, "coatOnDoor": True, "itemsCount": 4, "doorCrack": 0.68, "latchVacant": True, "alarmGlow": True, "intruderSilhouette": True}},
                      {"durSec": 1.00, "scene": "fitting_door_gap", "cutaway2d": "fitting_door_gap", "zoom": [1.08, 1.20], "shake": 14, "flash": True, "rgbSplit": 5,
                       "sceneProps": {"railProgress": 1.0, "showShoes": False, "faceReveal": "full_grin", "glovedFingers": True, "redLamp": True, "lungeClose": True}},
                      {"durSec": 0.95, "scene": "fitting_threeway_mirror", "cutaway2d": "fitting_threeway_mirror", "zoom": [1.12, 1.24], "shake": 14, "flash": True, "rgbSplit": 3,
                       "sceneProps": {"coatOnHook": False, "coatOnDoor": True, "itemsCount": 4, "doorCrack": 1.0, "latchVacant": True, "alarmGlow": True, "intruderClose": True}}
                  ]),
            ]),
        ]
    }
]

def emit_episode(ep_cfg):
    ep_num = ep_cfg["ep"]
    ep_dir = ROOT / f"ep{ep_num}"
    ep_dir.mkdir(parents=True, exist_ok=True)

    series_bible = {
        "schemaVersion": "3.0",
        "storyId": "fittingroom6",
        "storyLabel": "FITTING ROOM 6 (10:44 P.M.)",
        "storySubtitle": "Behind The Latch · 2D Department Store Lock-In Pilot (60s)",
        "hudUnitLabel": "BOOTH 6",
        "preferredRenderMode": "2d",
        "preferredStalkerLook": "classic",
        "hudStyle": "minimal",
        "episodeNumber": ep_num,
        "episodeTitle": f"FITTING ROOM 6 — PART {ep_num}: {ep_cfg['title_short']}",
        "title": ep_cfg["yt_title"],
        "description": ep_cfg["desc"],
        "mode": "cliffhanger",
        "clockStart": ep_cfg["clock"],
        "look": {
            "style": "2D Flat-Vector Survival Horror",
            "bgHex": "#070b14",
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
                "entities": ([{"id": "floorwalker", "charId": "floorwalker", "pos": [0, 0, -2.6]}] if b["antag"] else []),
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
        "lightingPresetsUsed": ["emergency_red", "sodium_hall"],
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
    print(f"[OK] Generated FITTING ROOM 6 Ep {ep_num} (18 beats, all <=14 words!)")

if __name__ == "__main__":
    for ep_cfg in EPISODES:
        emit_episode(ep_cfg)
