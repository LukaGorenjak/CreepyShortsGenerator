---
name: horror-shorts-producer
description: >-
  End-to-end production workflow with recursive self-learning for serialized 9:16
  suffocating, creepy, and absurd survival-horror TikTok/YouTube Shorts (Creepy Dilemmas
  & PS1/VHS Analog 3D style). Use this skill when the user asks to write, storyboard,
  compile to Schema v2.0 JSON, build or upgrade an HTML5 Canvas / Hybrid Three.js
  (1080x1920, 30fps) + Web Audio + WebCodecs MP4 studio, OR whenever the user gives
  likes/feedback to continuously evolve the horror Shorts system.
---

# Horror Shorts Producer (9:16 Modular 10s-Clip Pipeline + 9-Director Action 3D + Recursive Learning)

Produces multi-story 60-second vertical horror dilemmas composed of **6 × 10.0-second modular clips** rendered procedurally at **`1080×1920 @ 30fps`** (**8-Bit Ditherpunk Uncanny 3D** default — *No, I'm not a Human* × 4×4 Ordered Bayer Dither — plus **3D PSX/VHS** and **2D Flat-Vector** modes) with Story-Agnostic Kinetic Action 3D choreography, synthesized Web Audio horror foley, ElevenLabs auto-sync, deterministic WebCodecs `.mp4` export, and a **closed-loop recursive learning memory**.

## Mandatory Recursive Learning Loop (ALWAYS ACTIVE)
Follow [Recursive Learning Protocol](./references/recursive_learning_protocol.md):
1. **Pre-Flight Recall:** Before designing any new script, scene, prop, or renderer change, ALWAYS read [Learned Preferences](./references/learned_preferences.md) and apply every confirmed like while avoiding every logged anti-pattern.
2. **Automatic Capture on User Feedback:** Whenever the user says they **like** something (*"I like..."*, *"love that"*, *"keep doing..."*) OR **corrects/dislikes** something (*"can't tell what it is"*, *"too static"*, *"fix that"*), immediately distill the underlying reusable principle and record it with:
   ```sh
   py "C:\Users\lukag\.gemini\config\skills\horror-shorts-producer\scripts\record_learning.py" \
     --kind like|avoid|pattern --category visual|story|audio|pipeline \
     --title "<Principle Title>" --rule "<Actionable rule>" --context "<Why>" \
     --sync-workspace "<workspace_root_if_applicable>"
   ```
   Confirm briefly in chat: `🧠 Recursive Learning saved to horror-shorts-producer (vX.Y): <Principle Title>`.
3. **Recursive Consolidation:** When `record_learning.py` emits `PROMOTION_READY` (≥3 unpromoted items in a category), promote those distilled rules into the core reference docs (`object_craft_standard.md`, `studio_renderer_spec.md`, `schema_v3_action.md`, or this `SKILL.md`) and mark them `[PROMOTED]` so the skill stays concise and gets sharper every iteration.

## Core Creative Formula
1. **Immediate Hook (0–3s):** Open on an uncanny close-up + concrete time anchor (`2:14 a.m.`, `3:07 a.m.`) with zero intro or fade-in.
2. **Relentless Kinetic Pacing (`v1.7`):** NEVER hold a beat on a static zoom or reuse the same angle back-to-back. Every beat MUST carry ≥1 timed kinetic action (`actions[]`) OR a mid-beat 3D `cutaway`, aiming for visible visual/lighting/action shifts every `1.0–1.5s`.
3. **Rule Escalation:** Embed **2–3 numbered survival rules per 60s episode** (`RULE X: ...`) that sound tactically sound before getting inverted or weaponized.
4. **Zero Gore / Platform-Safe:** Rely on 8-Bit Ditherpunk uncanny faces, sunken pinhole eyes, dynamic shadows, audio foley, props, and cliffhangers—never gore or self-harm.
5. **Ending Contract:** Episodes 1..N-1 end in `"cliffhanger"` (`seamOut: "black_snap"` on peak exposure); finales end in `"loop"`, grammatically and visually looping straight into Episode 1, Clip 1, Beat 1.

## Standard Production Procedure (Schema v3.0 + 9-Director Room)

### 1. Recall Learned Preferences & Run the 9-Director Pipeline
- Read [Learned Preferences](./references/learned_preferences.md), [Schema v3.0 Action Spec](./references/schema_v3_action.md), and [9-Director Workflow](./references/directors_room_workflow.md).
- Author the 8 modular JSON layers (`01_series_bible.json` .. `08_audio.json`) inside `stories/<story_id>/ep<N>/` using the prompt templates in `directors/`.
- Enforce `6 clips × exact 10.0s`, **`≤ 14 words/beat`**, **`speakerTag ≤ 14 chars`**, and **zero consecutive static/duplicate angles**.

### 2. Compile, Audit & Split Clips (`merge_directors.py` + `validate_bundle.py`)
Compile any new Schema v3.0 story directly from its 9-Director layers:
```sh
py merge_directors.py stories/<story_id>/ep1 --out episodes/<story_id>_ep1_bundle.json --split
```
Or validate any Schema v2.0 or v3.0 bundle directly:
```sh
py "C:\Users\lukag\.gemini\config\skills\horror-shorts-producer\scripts\validate_bundle.py" episodes/<bundle>.json --split
```
Verify **0 violations** (exact `10.0s`/clip, `≤14` words/beat, valid enums, and Schema v3.0 kinetic action & anti-repetition audit).

### 3. Build / Upgrade the Multi-Story Video Studio
- Follow [Studio Renderer & QA Spec](./references/studio_renderer_spec.md) and [5-Part Illustrated Object Craft Standard](./references/object_craft_standard.md).
- Before any major renderer upgrade, archive a rendered `.mp4` baseline and tag the Git milestone.
- Run `py build.py` to syntax-check all JS modules via `node --check` and auto-embed every story bundle into the zero-CORS `index.html` Story Switcher.

### 4. Mandatory Automated Episode-Wide Physics/Visual QA & Export Verification
Before delivering any new story or renderer upgrade:
1. **Compile-Time Spatial Check (`merge_directors.py`):** Confirm **0 violations** (exact `10.0s`/clip, anti-repetition, and zero seat/chair clipping or seat misalignment).
2. **Runtime Full-Episode Auto-QA (`▶ Scan Full 60s Episode` / `HorrorStudioAPI.runFullEpisodeQA()`):** Serve locally via a Node static server bound to `127.0.0.1` on a fresh port (`8748+`) and run the automated 90-frame inspector to confirm **0 errors** (`CHAIR_CLIPPING`, `SEAT_MISALIGNED`, `CAMERA_CLIPPING`, `TOO_DARK`, `FLAT_FRAME`, `FACE_CROPPED`).
3. **Live Browser Visual & Safe-Zone Audit:** Visually inspect key close-ups, physical arm/jaw gestures, macro cutaways, and TikTok Safe-Zone bounds (`x: 48..900, y: 290..1440`) with `hasRule` clearance below `y = 515`.
4. Confirm **0 uncaught JS/WebGL errors**, verify WebCodecs H.264/AAC `.mp4` export, and cleanly stop the temporary Node QA server afterward.
