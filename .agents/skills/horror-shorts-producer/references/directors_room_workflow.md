# 9-Director Modular Production Workflow

To prevent single-prompt collapse (repetitive angles, flat scripts, or mismatched sound cues), generate every new horror Shorts story via the **9-Director Pipeline** (`directors/01_showrunner_director.md` .. `09_critic_qa_director.md`):

## Pipeline Flow
1. **Director 01 — Showrunner (`01_series_bible.json`):** Lock timestamp hook, concrete setting (`hudUnitLabel`), 2–3 inverting rules, and 6-clip escalation arc.
2. **Director 02 — Character (`02_cast_bible.json`):** Design *No, I'm not a Human* gaunt 3D silhouettes, high-contrast coat colors, signature props, and voice personas.
3. **Director 03 — Set & Prop (`03_set_bible.json`):** Choose composable 3D environments (`vehicle_cabin`, `alley_street`, `store_aisle`, `corridor`, etc.), weather, diegetic signage, and macro cutaway objects.
4. **Director 04 — Script (`04_script.json`):** Write `6 × 10.0s` clips (`18` beats, `≤14` words/beat, action-cuing sentences).
5. **Director 05 — Camera & Kinetic Action (`05_camera_action.json`):** Choreograph unique `cameraMove`s, timed multi-event `actions[]`, and mid-beat 3D `cutaway`s so something shifts every `1.0–1.5s`.
6. **Director 06 — Lighting & Dread (`06_lighting.json`):** Sculpt lighting preset progression (`moonlit_fog` → `bus_cabin_amber` → `emergency_red` → `ir_nightvision` → `pitch_flashlight`), claustrophobia compression, shakes, and flashes.
7. **Director 07 — Voice (`07_voice_sheet.json`):** Add ElevenLabs v3 delivery notes, stability/style sliders, and spatial DSP filters (`door_muffle`, `pipe_echo`, `telephone`, `bluetooth_tinny`).
8. **Director 08 — Sound & Foley (`08_audio.json`):** Score descending `droneFreqHz`, live ECG `pulse`, primary `sfx`, and action-synced `actionSfx[]`.
9. **Director 09 — Critic & QA (`merge_directors.py` + `09_critic_qa_director.md`):** Compile layers, enforce strict anti-repetition & kinetic-action audits, emit standalone 10s clips + ElevenLabs lines, and write `09_qa_report.json`.

## Compile & Embed Commands (Windows)
```powershell
py merge_directors.py stories/<story_id>/ep1 --out episodes/<story_id>_ep1_bundle.json --split
py build.py
```
`build.py` automatically discovers every `*_ep*_bundle.json` in `episodes/` alongside `FLAT 4B` and embeds it into the Multi-Story Switcher inside `index.html`.
