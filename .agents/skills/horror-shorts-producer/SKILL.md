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

## Core Creative Formula (v4.7 Behind The Latch Blueprint)
- **Official Channel Brand (`v1.20`):** Always publish under **Behind The Latch** (`@BehindTheLatch` / `#BehindTheLatch`) across YouTube Shorts, TikTok, and Instagram Reels metadata, descriptions, and story bibles.
1. **Immediate Hook (0–3s):** Open on an uncanny close-up + concrete time anchor (`2:14 a.m.`, `2:47 a.m.`, `2:58 a.m.`) + instant spatial threat with a sharp delayed drop (*"He doesn't know which flat is yours. [pause] Yet."*) — zero intro or fade-in.
2. **Kinetic Pacing + Sanctioned Dread Holds (`v1.7` reconciled with `v1.13`):** NEVER reuse a lazy static zoom or duplicate angle back-to-back. Every beat MUST carry ≥1 timed kinetic action (`actions[]`), a mid-beat 3D `cutaway` / 2D spatial infographic (`cutaway2d`), `rapidCuts`, **OR** an intentional dread-hold / silence-vacuum beat (`audioMode: "silence_vacuum" | "hush_drop"`, `dreadHold: true`, or visual telemetry `overlay` like `silence_stopwatch_ecg`). Letting silence breathe for `2–5s` before snapping multiplies adrenaline.
3. **Spatial Countdown & Sequential Rules (`v1.25`):** Quantify shrinking distance/odds (`32 doors → Floor 5 / 2.7 m → door crack → chain`) using 2D blueprint/grid cutaways when helpful. Always introduce survival rules in **forward sequential order starting at Rule 1 in Episode 1** (`Rule 1` → `Rule 2` → `Rule 3` across a 3-part series; never start Episode 1 on Rule 3 or use reverse rule countdowns), paired with **2–3 stacked False Relief Dips**, **mundane tech betrayal**, and **silent visual breadcrumbs** planted 10–30s before payoff.
4. **Zero Gore / Platform-Safe:** Rely on 8-Bit Ditherpunk uncanny faces, pale icy-cyan pinhole eyes, dynamic shadows, grounded everyday foley (`phone_vibrate`, `dtmf_dial`, `handle_turn`, `door_bash_chain`, `ui_tick_cascade`), props, and cliffhangers—never gore or self-harm.
5. **Polite 1-Line Reveal & Wordless Hard-Cut Ending Contract:** Save antagonist speech for hushed, hyper-polite menace (≤6 words at peak proximity), optionally followed by a **4–5s wordless rapid-cut kinetic climax** (`wordless: true`, `rapidCuts[]`, `audioMode: "hard_cut_end"`). Episodes 1..N-1 end in `"cliffhanger"` (`seamOut: "black_snap"` on peak exposure); finales end in `"loop"`, grammatically and visually looping straight into Episode 1, Clip 1, Beat 1.
6. **Natural Voice Timing & High-Energy Expressive Narration Contract (`v1.17`, `v1.38`):** Always play ElevenLabs voiceovers at native `playbackRate = 1.0` (never pitch-shift), clamp voice playback strictly to beat end so consecutive lines never overlap. On legacy `v2.0`/`v3.0` clips, auto-fit to `voiceDur + 0.24s`; on **`v4.0` (`pacingMode: "snappy"`)**, snap spoken beats tightly to `voiceDur + 0.09s` (floor `0.85s`) with zero dead-air padding! NEVER default narrator ElevenLabs settings to sleepy low-style/high-stability audiobook values (`stability 0.44–0.58`, `style 0.15–0.24`): default narrator delivery to high-energy viral Shorts storytelling (`stability ~0.26`, `style ~0.72`, `speed ~1.10`), write beat-level `elevenLabsPromptText` with dynamic prosody punctuation (`!`, `?!`, `—`, stressed CAPS), and drive live Energy Presets + Style/Stability/Speed sliders with automatic Eleven v3 inline emotional tags (`[excited]`, `[dramatic]`, `[urgent]`, `[tense]`).
7. **Studio `v6.0` / Schema `v4.0` Modern Standalone Default (`45–75s`) & Domestic Cold-Paradox Rotation (`v1.29`, `v1.41`, `v1.44`):** Default all new stories to `"schemaVersion": "4.0"`, `"pacingMode": "snappy"`, `"captionMode": "punch"`, and flexible `42–78s` total runtime (`100–175` total spoken words, `<= 11` words/beat, `0–3.5s` Cold Paradox hook gate, `<= 2.7s` average visual shot duration via `beat.shots[]`). Prioritize instant `0–3s` **intimate domestic Cold-Paradox impostor dilemmas** featuring a trusted relationship (partner, parent, sibling, best friend), two competing voices, a human memory test, a double-flip betrayal exposing BOTH sides, and a true 50/50 A/B deduction war (avoiding slow 5s slot-machine menus on cold feeds). When producing consecutive pure 2D vector episodes, rotate BOTH the relationship and architectural threshold (front peephole, rainy curb car, wooden staircase, locked steamy bathroom/foyer) with completely fresh physical clues and camera macros. Equip stories with diegetic HUD elements (`hudCounters`, `hudRightBadge`, `cold_open_hook`, `pip_action_card`, `evidence_stamp`, `speech_bubble`) and pick **Ending Engine A (`dilemma_ab` + `dilemma_countdown` split-screen)** or **Ending Engine B (`twist_sting`)**. Legacy `v2.0`/`v3.0` `6 × 10.0s` series remain 100% supported.
8. **Promoted Character Craft & `v7.0–v8.1.1` Dual-Reel Casino Roulette Hybrid (`v1.23`, `v1.24`, `v1.30`, `v1.33`, `v1.35`, `v1.36`, `v1.39`):** In 2D stories, use the reusable Graphic-Novel Protagonist Rig (`src/art_characters.js`), stage antagonist reveals behind a slow-reveal ladder (`eyes_only → half_shadow → full_grin`), and keep both selectable Stalker Looks (`classic` Maniac + `uncanny` Unhuman) live via `#selStalkerLook`. For **`YOUR 3 A.M. SHIFT`** Roulette Horror (`shift_roulette_playbook.md`), pace each roulette reel beat at **`~2.5s`** (`0–5.0s` total; `lockP=0.64`, `1.60s` spin across `11` warm decelerating choices on `1 - (1 - u)^1.9` + `0.90s` locked hold) with a glowing `#facc15` pointer that physically flicks on every card seam, scored with **warm hollow bongo-drum slap/wood-pop hits per choice (`375–480 Hz` membrane pitch-bend + `2.18×` hollow wood shell + `1.45 kHz` palm slap, NEVER tinny `3.4–4.5 kHz` plastic clicks) → unmistakable shimmering two-note metallic `"ta-TING! / BLING!"` casino bell chime** (inharmonic bell partials + chorus shimmer, wide-open highs). **Lock Built-In Roulette Audio as Main (`v1.39`):** Keep `lockBuiltInRoulette = true` ON by default (`#chkLockRouletteAudio`) so the frame-synced built-in bongo + ta-ting/bling sound is skipped by bulk ElevenLabs SFX generation, never overridden by cached AI roulette stems, never muted by `Real Stems Only`, and balanced cleanly alongside simultaneous narrator voices; then hard-cut into dark photoreal/cinematic `9:16` plates animated live at `30fps` and a `5s` `A/B` survival dilemma ending.
9. **Promoted Camera Discipline, Real-Audio Directors & Mix Baseline (`v1.0`, `v1.18`, `v1.26`, `v1.28`, `v1.31`, `v1.32`):** NEVER stack dummy same-scene `shots[]` (which reset `renderBeatProgress` mid-beat and re-zoom 2–3× into the exact same subject) or double-stack outer canvas zoom on top of internal scene `drawCoverPlate` zoom — every beat gets ONE smooth motivated camera move unless cutting to a genuinely distinct angle/plate. Maintain continuous cross-seam ambience/sub-bass beds with character-specific DSP filters (`narrator_intimate`, `door_muffle`, `telephone`, `pipe_echo`, `bluetooth_tinny`, `letterbox_hush`) and the approved `FLAT 4B` Ep 1 natural `1.0x` voice + auto-ducking baseline. NEVER fire random synthetic Web Audio oscillator beeps or unmotivated filler SFX; split audio into dedicated **Director 08A (Ambience)** + **Director 08B (Diegetic Foley)** allowing quiet observation beats (`sfx: "none"`) and real audio samples (ElevenLabs Sound Effects `/v1/sound-generation` or custom `.mp3`/`.wav` stems cached in IndexedDB). Never paint unclipped rectangular shadow boxes around heads, and always export TikTok/IG social covers natively at `3:4` (`1080×1440`).

## Standard Production Procedure (Schema v4.0 Standalone Default + Legacy v3.0)

### 1. Recall Learned Preferences & Run the 9-Director Pipeline
- Read [Learned Preferences](./references/learned_preferences.md), [Schema v3.0 Action Spec](./references/schema_v3_action.md), and [9-Director Workflow](./references/directors_room_workflow.md).
- Author the 8 modular JSON layers (`01_series_bible.json` .. `08_audio.json`) inside `stories/<story_id>/ep<N>/`.
- For **Schema `v4.0`**: flexible `4–7` thematic acts totaling `42–78s`, **`<= 11 words/beat`**, **`100–175` total words**, `0–3.5s` Beat 1 hook punch, `<= 2.7s` avg shot cadence via `shots[]`, and new SFX (`cold_open_boom`, `alert_siren`, `stamp_slam`, `countdown_tick`).
- For **legacy Schema `v3.0`**: `6 clips × exact 10.0s`, **`<= 14 words/beat`** (`wordless: true` exempt), and **`speakerTag ≤ 14 chars`**.

### 2. Compile, Audit & Split Clips (`merge_directors.py` + `validate_bundle.py`)
Compile any new Schema `v3.0` or `v4.0` story directly from its 9-Director layers:
```sh
python3 merge_directors.py stories/<story_id>/ep1 --out episodes/<story_id>_ep1_bundle.json --split
```
Or validate any Schema `v2.0`, `v3.0`, or `v4.0` bundle directly:
```sh
python3 .agents/skills/horror-shorts-producer/scripts/validate_bundle.py episodes/<bundle>.json
```
Verify **0 violations** (for `v4.0`: `42–78s`, `100–175` words, `<=11w/beat`, `0–3.5s` hook gate, `<=2.7s` avg shot cadence; for `v3.0`: exact `10.0s`/clip, `<=14w/beat`).

### 3. Build / Upgrade the Multi-Story Video Studio
- Follow [Studio Renderer & QA Spec](./references/studio_renderer_spec.md) and [5-Part Illustrated Object Craft Standard](./references/object_craft_standard.md).
- Before any major renderer upgrade, archive a rendered `.mp4` baseline and tag the Git milestone.
- Run `py build.py` to syntax-check all JS modules via `node --check` and auto-embed every story bundle into the zero-CORS `index.html` Story Switcher.

### 4. Mandatory Automated Episode-Wide Physics/Visual QA & Export Verification
Before delivering any new story or renderer upgrade:
1. **Compile-Time Spatial Check (`merge_directors.py`):** Confirm **0 violations** (exact `10.0s`/clip, anti-repetition, and zero seat/chair clipping or seat misalignment).
2. **Runtime Full-Episode Auto-QA (`▶ Scan Full 60s Episode` / `HorrorStudioAPI.runFullEpisodeQA()`):** Serve locally via a Node static server bound to `127.0.0.1` on a fresh port (`8748+`) and run the automated 90-frame inspector to confirm **0 errors** (`CHAIR_CLIPPING`, `SEAT_MISALIGNED`, `CAMERA_CLIPPING`, `TOO_DARK`, `FLAT_FRAME`, `FACE_CROPPED`).
3. **Live Browser Visual & Safe-Zone Audit:** Visually inspect key close-ups, grounded 2.5D interior props/characters & sleek `~1:2` smartphones (`object_craft_standard.md` Section 6), physical arm/jaw gestures, macro cutaways, and universal YouTube Shorts / TikTok Safe-Zone bounds (`x: 48..888, y: 288..1248`; captions cleanly inside `y: 1070..1234`) with `hasRule` clearance below `y = 515`. Keep routine voice/export workflows 100% 1-click inside `index.html` (`v1.15`, zero PowerShell required for the user).
4. **Dual Blind Critic Pre-Delivery Gate (`horror-blind-critic`, `v1.22`, `v1.40`) — ACTIVE (MANDATORY):** Export the beat contact sheets (`#btnExportCriticSheets`) + full stitched `.mp4` (`#btnExportFull`), then launch **2 fresh isolated Blind Critics in parallel** (`blind-visual-critic` on PNG sheets + `blind-viewer-critic` on `.mp4` + `.mp3`, zero prior code/chat context), auto-fix all `CRITICAL`/`MAJOR` defects, and re-verify with brand-new Critics up to 3 rounds until BOTH pass (`0 CRITICAL`, `0 MAJOR`, `>= 8.5/10`), delivering a concise **"What the Blind Critics Caught & Fixed"** changelog.
5. Confirm **0 uncaught JS/WebGL errors**, verify WebCodecs H.264/Opus `.mp4` export, stop the temporary QA server afterward, update `HANDOFF.md`, and **auto-commit, tag, and push to `origin/main` (`v1.37`)** without stopping to ask.

## Living Session Handoff (`HANDOFF.md`)
- **Start of Session:** Read `HANDOFF.md` at the repository root alongside `AGENTS.md` and `references/learned_preferences.md` to pick up exact version state, confirmed user preferences, and open next steps.
- **End of Every Session / Milestone (before pushing to GitHub):** Update `HANDOFF.md` at the repository root with the current version/tag, recent changes, confirmed gold-standard preferences, and clear next steps (zero secrets/API keys) so Remote Projects and future sessions resume seamlessly.
