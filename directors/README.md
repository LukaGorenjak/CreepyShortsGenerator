# 9-Director Modular Horror Shorts Production System (Schema v3.0)

Instead of asking one giant prompt to invent a story, camera moves, 3D lighting, characters, voices, and audio all at once (which leads to repetitive, static clips), split production into **9 specialized Directors**:

| # | Director Prompt | JSON Layer Output | Responsibility |
|---|---|---|---|
| 01 | [01_showrunner_director.md](./01_showrunner_director.md) | `01_series_bible.json` | Premise, timestamp anchor, 2–3 inverting rules, 6-clip arc |
| 02 | [02_character_director.md](./02_character_director.md) | `02_cast_bible.json` | *No, I'm not a Human* gaunt 3D silhouettes, accessories, personas |
| 03 | [03_set_prop_director.md](./03_set_prop_director.md) | `03_set_bible.json` | Composable 3D environments, weather, signs, macro cutaway props |
| 04 | [04_script_director.md](./04_script_director.md) | `04_script.json` | Exact `6 × 10.0s` clips, `≤14` words/beat, hooks & rules |
| 05 | [05_camera_action_director.md](./05_camera_action_director.md) | `05_camera_action.json` | **Anti-Repetition Engine:** dynamic `cameraMove`, timed `actions[]`, mid-beat 3D `cutaway`s |
| 06 | [06_lighting_dread_director.md](./06_lighting_dread_director.md) | `06_lighting.json` | Lighting presets (`ir_nightvision`, `emergency_red`, `pitch_flashlight`), fog, claustrophobia, shakes |
| 07 | [07_voice_director.md](./07_voice_director.md) | `07_voice_sheet.json` | ElevenLabs delivery cues, stability sliders, spatial DSP filters |
| 08 | [08_sound_foley_director.md](./08_sound_foley_director.md) | `08_audio.json` | Continuous drone frequency curve, primary `sfx`, timed `actionSfx[]`, BPM curve |
| 09 | [09_critic_qa_director.md](./09_critic_qa_director.md) | `09_qa_report.json` | Audits narrative/pacing/anti-repetition laws against `learned_preferences.md` |
| 10 | [10_visual_physics_qa_director.md](./10_visual_physics_qa_director.md) | `auto_qa_inspector.js` | **Autonomous 3D Physics & Visual Inspector:** detects chair/wall clipping, floating seats, cropped faces & dead frames across the full 60s episode |

## How To Compile Any New Story Into The Studio
1. Save your Director JSON files (`01_series_bible.json` .. `08_audio.json`) inside `stories/<story_id>/ep<N>/`.
2. Compile, validate, and split clips + ElevenLabs voice sheet in one command:
   ```powershell
   py merge_directors.py stories/night_bus/ep1 --out episodes/nightbus_ep1_bundle.json --split
   ```
3. Rebuild `index.html` to auto-embed the new story in the Studio Story Switcher:
   ```powershell
   py build.py
   ```
