# FLAT 4B (3:07 A.M.) — Complete 7-Part Horror Shorts Video Studio

Self-contained **1080×1920 @ 30fps HTML5 Canvas + Web Audio + WebCodecs MP4** studio pre-loaded with all **7 episodes** (`42 × 10.0s` modular clips = `420.0s` / `126 beats`), ending in a seamless full-series loop back to Episode 1, Beat 1.

## Quick Start
1. Open **`index.html`** directly in Chrome or Edge (zero server needed), or run `python -m http.server 8742`.
2. Switch between **`EP 1`** through **`EP 7 ★`** at the top right, jump across any clip **`C1`–`C6`**, and preview live with procedural sub-bass drone + 16 synthesized horror SFX.
3. **(Optional) Voiceovers:** Use **`episodes/series_elevenlabs_lines.json`** (all 126 lines) or per-episode `ep{1..7}_elevenlabs_lines.json` to generate `ep{E}_c{C}_b{B}.mp3` files and drag-and-drop them onto the voiceover zone—character DSP filters (`door_muffle`, `telephone`, `pipe_echo`, `bluetooth_tinny`) apply automatically.
4. **Export:** Click **`Export Stitched 60s Episode (.mp4)`** or **`Batch Export All 6 × 10s Clips`**.

## Project Layout
- `index.html` — Complete 7-episode standalone video studio.
- `episodes/episode1_bundle.json` … `episode7_bundle.json` — Validated Schema v2.0 6-clip episode bundles.
- `episodes/ep{1..7}_clip{1..6}.json` — All 42 standalone 10.0s modular clip JSONs.
- `episodes/series_elevenlabs_lines.json` — Master 126-line ElevenLabs voiceover sheet (plus per-episode sheets).
- `src/` — Modular Canvas/Audio/Export engine (`art_characters.js`, `art_scenes_series.js`, `art_scenes.js`, `hud_postfx.js`, `audio.js`, `exporter.js`, `app.js`).
- `compile_episodes.py` & `build.py` — Series compiler and syntax-checked single-file HTML bundler.

## Reusable Antigravity Skill
A global Antigravity skill for creating future series in this exact format is installed at:
`C:\Users\lukag\.gemini\config\skills\horror-shorts-producer\SKILL.md`
