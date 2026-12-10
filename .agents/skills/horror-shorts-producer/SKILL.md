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

# Horror Shorts Producer (9:16 Modular 10s-Clip Pipeline + Recursive Learning)

Produces multi-part 60-second vertical horror dilemmas composed of **6 × 10.0-second modular clips** rendered procedurally at **`1080×1920 @ 30fps`** (Hybrid **Three.js PS1/VHS Analog 3D** + **2D Flat-Vector** toggleable studio) with synthesized Web Audio horror soundscapes, ElevenLabs auto-sync, deterministic WebCodecs `.mp4` export, and a **closed-loop recursive learning memory**.

## Mandatory Recursive Learning Loop (ALWAYS ACTIVE)
Follow [Recursive Learning Protocol](./references/recursive_learning_protocol.md):
1. **Pre-Flight Recall:** Before designing any new script, scene, prop, or renderer change, ALWAYS read [Learned Preferences](./references/learned_preferences.md) and apply every confirmed like while avoiding every logged anti-pattern.
2. **Automatic Capture on User Feedback:** Whenever the user says they **like** something (*"I like..."*, *"love that"*, *"keep doing..."*) OR **corrects/dislikes** something (*"can't tell what it is"*, *"fix that"*), immediately distill the underlying reusable principle and record it with:
   ```sh
   python "C:\Users\lukag\.gemini\config\skills\horror-shorts-producer\scripts\record_learning.py" \
     --kind like|avoid|pattern --category visual|story|audio|pipeline \
     --title "<Principle Title>" --rule "<Actionable rule>" --context "<Why>" \
     --sync-workspace "<workspace_root_if_applicable>"
   ```
   Confirm briefly in chat: `🧠 Recursive Learning saved to horror-shorts-producer (vX.Y): <Principle Title>`.
3. **Recursive Consolidation:** When `record_learning.py` emits `PROMOTION_READY` (≥3 unpromoted items in a category), promote those distilled rules into the core reference docs (`object_craft_standard.md`, `studio_renderer_spec.md`, or this `SKILL.md`) and mark them `[PROMOTED]` so the skill stays concise and gets sharper every iteration.

## Core Creative Formula
1. **Immediate Hook (0–3s):** Open on an uncanny close-up + concrete time anchor (`3:07 a.m.`) with zero intro or fade-in.
2. **Suffocating Claustrophobia + Absurdity:** Anchor dread in mundane apartment/domestic survival rules, then escalate physical enclosure (`ceilingOffsetPx`) and polite, bureaucratic, or spatially impossible absurdities.
3. **Rule Escalation:** Embed **2–3 numbered survival rules per 60s episode** (`RULE X: ...`) that sound tactically sound before getting inverted or weaponized.
4. **Zero Gore / Platform-Safe:** Rely on uncanny framing, eye contact, dynamic shadows, audio cues, props, and cliffhangers—never gore or self-harm.
5. **Ending Contract:** Episodes 1..N-1 end in `"cliffhanger"` (`seamOut: "black_snap"` on peak exposure); the finale ends in `"loop"`, grammatically and visually looping straight into Episode 1, Clip 1, Beat 1.

## Standard Production Procedure

### 1. Recall Learned Preferences & Write the Modular Script
- Read [Learned Preferences](./references/learned_preferences.md) first.
- Break each ~60s episode into **6 clips × exact `10.0s`** (`3` or `4` beats per clip).
- Keep every spoken beat strictly **`≤ 14 words`** (~2.4–3.5s) and every `speakerTag` **`≤ 14 chars`** (`""` for narrator).
- Lock a consistent Series Character Bible (`characters[]` IDs, voices, `voiceFilter`, and `appearance`) across all clips and episodes.

### 2. Compile to Schema v2.0 JSON
- Follow [Schema v2.0 & Enums Reference](./references/schema_v2.md) for strict field names, allowed `scene` / `sfx` / `voiceFilter` enums, deterministic beat IDs (`ep{E}_c{C}_b{B}`), and `ceilingOffsetPx` progression.
- Save episode bundles as `episodes/episode{N}_bundle.json`.

### 3. Validate, Split Clips & Emit ElevenLabs Voice Sheets
Run the validator script on every generated episode bundle:
```sh
python "C:\Users\lukag\.gemini\config\skills\horror-shorts-producer\scripts\validate_bundle.py" episodes/episode1_bundle.json --split
```
Verify **0 violations**: exact `10.0s` per clip, `≤ 14 words/beat`, valid `scene` & `sfx` enums, `speakerTag ≤ 14 chars`, and title `≤ 70 chars`.

### 4. Build / Upgrade the Video Studio (Hybrid Three.js 3D PSX/VHS + 2D Canvas)
- Follow [Studio Renderer & QA Spec](./references/studio_renderer_spec.md) and the mandatory [5-Part Illustrated Object Craft Standard](./references/object_craft_standard.md).
- Before any major renderer upgrade, archive a rendered `.mp4` baseline and tag the Git milestone.
- Keep modular JS sources under `src/`, syntax-check every module with `node --check`, and bundle all episodes + scripts into a single zero-CORS `index.html` (`build.py`).

### 5. Mandatory Visual, Object-Recognizability & Export QA
Before delivering a new episode or renderer upgrade:
1. Serve locally via a Node static server bound to `127.0.0.1` on a fresh port and inspect representative keyframes across every episode in a live browser.
2. **Strict Object-Recognizability & Lighting Audit:** Verify every object reads unmistakably in <0.5s without label crutches (and in 3D mode, verify retro PS1/VHS dithering, shadow depth, volumetric mood, and legible `CanvasTexture` props—never plastic smooth default 3D).
3. Toggle **Show TikTok Safe-Zone Guide** and confirm all HUD elements, `RULE X` banners (`hasRule` clearance below `y = 515`), speaker tags, and karaoke captions sit cleanly inside `x: 48..900, y: 290..1440`.
4. Confirm **0 uncaught JS errors** and verify WebCodecs H.264/AAC `.mp4` export produces a valid non-empty file.
