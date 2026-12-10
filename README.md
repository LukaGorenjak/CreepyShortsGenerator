# CreepyShortsGenerator — FLAT 4B (3:07 A.M.) 7-Part Horror Video Studio

Self-contained **1080×1920 @ 30fps Hybrid Three.js (PS1/VHS Analog 3D) + 2D Flat-Vector HTML5 Canvas + Web Audio + WebCodecs MP4** studio pre-loaded with all **7 episodes** (`42 × 10.0s` modular clips = `420.0s` / `126 beats`), ending in a seamless full-series loop back to Episode 1, Beat 1.

## What's Inside
- **Live Dual-Engine Renderer (`index.html`):** Switch effortlessly between **`🎮 Three.js 3D PSX/VHS`** (retro `360×640` shadow-mapped WebGL upscaled crisp to `1080×1920` with procedural grime `CanvasTexture`s, dynamic shadows, volumetric lighting, sculpted PS1 character rigs, VHS scanlines & crisp 1080p Safe-Zone HUD/captions) and **`🎨 2D Flat-Vector`** (5-Part Illustrated Object Craft Standard).
- **Complete 7-Part Series (`episodes/`):**
  - `episode1_bundle.json` … `episode7_bundle.json` (`60.0s` each, Schema v2.0 validated with 0 violations)
  - `ep{1..7}_clip{1..6}.json` (all 42 modular `10.0s` clips)
  - `series_elevenlabs_lines.json` (master 126-line ElevenLabs voiceover script + character DSP filters)
- **Recursive Learning Skill (`.agents/skills/horror-shorts-producer/` + `AGENTS.md`):**
  - Automatically captures user likes/corrections via `scripts/record_learning.py`, updates `references/learned_preferences.md`, syncs global & workspace skill copies, and promotes recurring patterns (`>=3` items) into core specs.
- **Git Milestones:**
  - Tag `v1.0-2d-studio`: Verified 2D flat-vector 7-part studio baseline (paired with locally archived `exports/flat4b_ep1_full_60s_2d.mp4`).
  - Tag `v2.0-threejs-psx`: Hybrid Three.js PS1/VHS Analog 3D upgrade with live 3D↔2D switcher.

## Quick Start
1. Open **`index.html`** in Chrome or Edge (double-click directly or serve via `npx serve` / `python -m http.server`).
2. Choose **`EP 1`** through **`EP 7 ★`** and toggle **`🎮 Three.js 3D PSX/VHS`** or **`🎨 2D Flat-Vector`**.
3. *(Optional)* Drag-and-drop ElevenLabs `.mp3` clips named `ep{E}_c{C}_b{B}.mp3` onto the voiceover drop zone.
4. Click **`⬇ Export Stitched 60s Episode (.mp4)`** or **`⬇ Batch Export All 6 × 10s Clips`**.
