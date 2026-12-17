# CreepyShortsGenerator — Living Session Handoff

> **Last Updated:** `2026-12-17` | **Current Version / Tag:** `v4.6.1-natural-voice-fix` | **Repo:** `https://github.com/LukaGorenjak/CreepyShortsGenerator.git`

---

## 1. Quick Start for the Next Agent
Before writing stories, editing code, or building episodes:
1. Read **`AGENTS.md`** (repo rules, workflow, and build verification).
2. Read **`.agents/skills/horror-story-director/SKILL.md`** (original 3-part serialized cliffhanger story craft).
3. Read **`.agents/skills/horror-shorts-producer/SKILL.md`** and **`.agents/skills/horror-shorts-producer/references/learned_preferences.md`** (currently at **`v1.19`** — captures all confirmed user likes/avoids).
4. **Session-End Rule (`v1.19`):** Always update this **`HANDOFF.md`** (date, version/tag, what changed, confirmed preferences, and next steps) at the end of every session or milestone before pushing to GitHub.

---

## 2. Confirmed Gold-Standard Formula (Approved on FLAT 4B Ep 1)

### Visuals & HUD (`src/art_characters.js`, `src/art_scenes.js`, `src/hud_postfx.js`, `src/app.js`)
- **Primary Style:** `🎨 2D Flat-Vector` (plus `💀 8-Bit Ditherpunk 3D` and `🎮 3D PSX/VHS` modes).
- **Approved Face (`v1.14` + `v4.6`):** Preserve the user-approved v1.14 2D horror face anatomy — deeply sunken bloodshot eyes with pale icy-cyan **`#8EB4B2`** iris pop & pinpoint pupils, heavy eye bags, and wide jagged smile.
- **Minimal HUD & Captions:** Opt-in **`Minimal HUD`** (`#chkMinimalHud` / `clip.hudStyle: "minimal"` / `HorrorStudioAPI.setMinimalHud`) with borderless glowing red top-left clock, cleaner geometric sans captions, borderless speaker headers, and `wordless: true` caption suppression for kinetic climaxes.
- **Viral Spatial Infographics & Climax FX (`v4.6`):**
  - 4 reusable 2D cutaway scenes (`building_grid_counter`, `wall_split_blueprint`, `vertical_floor_distance`, `under_door_shadows`) callable mid-episode via `beat.cutaway2d` even during 3D/Ditherpunk episodes.
  - Beat-triggered contextual overlays (`silence_stopwatch_ecg`, `sonar_ring`, `red_marker_annotation`), `colorWash: "crimson"` / `"cold_blue"` dread tint, fast offscreen `rgbSplit` & `dofBlur`, and sub-beat `rapidCuts` climax alternator.

### Audio & Voice (`src/audio.js`, `src/elevenlabs_ui.js`, `src/app.js`)
- **100% In-Browser Voice Studio (`index.html`):** Zero PowerShell required — user pastes ElevenLabs API key locally in browser (`localStorage` only, never committed), auditions voices for 0 credits, generates per-beat or full-episode MP3s, persists them in **IndexedDB**, and downloads **`.zip`** backups.
- **Zero Pitch-Shifting & Zero Beat Overlap (`v1.17` / `v4.6.1`):**
  - Voice playback is **hard-locked to native `1.0x` `playbackRate` ALWAYS** — never speed up / pitch-shift voices.
  - **Auto-Fit Beat Timing is ON by default** (`state.strictClipLock = false`, `#chkStrictLock` unchecked): beat durations automatically expand to `Math.max(beat.dur, voiceDur + 0.24s)` for a crisp breathing gap.
  - `src/audio.js` strictly clamps every voice clip to `(bEnd - bStart) - 0.03s` with a smooth `0.025s` tail fade-out so consecutive lines can never overlap even if Strict 10s Lock is toggled on.
- **Pro Audio Mix (ON by default):**
  - Tension-driven **~110 BPM dark thriller synth-bass ostinato**, `-6 dB` auto-ducking under narration, adaptive 3 a.m. room tone, warm close-mic `narrator_intimate` EQ (`65 Hz` HPF, `+3.0 dB @ 160 Hz`, `+1.2 dB @ 3000 Hz`), and `letterbox_hush` hallway-slapback DSP.
  - Beat `audioMode` support: `silence_vacuum` (2–5s stripped void + faint 1Hz timer/heartbeat), `hush_drop` (`-16 dB` intimate reveal), and `hard_cut_end` (zero-fade cliffhanger snap).
  - 5 grounded everyday foley SFX: `phone_vibrate`, `dtmf_dial`, `handle_turn`, `door_bash_chain`, `ui_tick_cascade`.

### Storytelling (`horror-story-director`)
- **Format:** 3-part (~3-minute: `3 × 60s`) serialized survival-horror cliffhanger arcs.
- **Core Rules (`v1.16`):** Verbalized Sampling anti-cliché ideation, shrinking **spatial countdown math** (`32 doors → Floor 5 / 2.7m → under-door crack → chain`), **2–3 False Relief Dips**, **mundane tech / everyday friction betrayal** (e.g., charging phone / automated call buzz), **1 sharp in-media-res inverted rule**, **silent visual breadcrumbs** planted 10–30s before payoff, and a **1-line polite antagonist reveal** (`≤6` hushed words) followed by a **4–5s wordless rapid-cut hard-cut climax**.

---

## 3. What's Already Built & Verified
- **`FLAT 4B (3:07 A.M.)`** — Full 7-part apartment survival series (`episodes/episode1_bundle.json` … `episode7_bundle.json`). **Episode 1 is user-approved** with v4.6.1 natural voices + Pro Audio Mix.
- **`NIGHT BUS — ROUTE 00` (Ep 1)** — Schema v3.0 kinetic action 3D showcase (`episodes/nightbus_ep1_bundle.json`, compiled from `stories/night_bus/ep1/`).
- **10-Director Modular Pipeline & Auto-QA:** `directors/01..10`, `merge_directors.py` (now preserving per-beat `elevenLabsSettings` + all v4.6 fields and exempting `silence_vacuum` dread holds), and live in-studio `🔍 Auto-QA Episode Inspector` (`src/auto_qa_inspector.js`).
- **Self-Contained Studio (`index.html`):** Built cleanly with `py build.py` (all 13 JS modules pass `node --check`; verified WebCodecs `1080×1920 @ 30fps` `.mp4` export).

---

## 4. Next Up (Where We Left Off)
1. **Finish FLAT 4B Series:** User can voice & export **FLAT 4B Episodes 2–7** directly in `index.html` using the in-browser ElevenLabs Voice Studio + `Pro Audio Mix` + Auto-Fit timing.
2. **New Original 3-Part Series (Next Big Creative Milestone):** Brainstorm, write, and produce our **first original 3-part (~3-minute) cliffhanger horror series** using `horror-story-director` and showcasing the full v4.6.1 feature set (spatial infographics, ~110 BPM ostinato, `silence_vacuum` holds, everyday foley, `Minimal HUD`, and a wordless `rapidCuts` hard-cut climax).

---

## 5. Session Log (Latest Entry)
- **`2026-12-17` (`v4.3` → `v4.6.1-natural-voice-fix`):**
  - Built `horror-story-director` skill & upgraded v1.14 2D horror faces (`v4.3`).
  - Added voice-synced captions, `Pro Audio Mix` (`v4.4`), and the full zero-PowerShell in-browser ElevenLabs Voice Studio with IndexedDB persistence & `.zip` backup (`v4.5`).
  - Teardown of viral UK tower-block horror reference led to full Tier 1 + 2 + 3 upgrade (`v4.6`): ~110 BPM thriller ostinato, `silence_vacuum`/`hush_drop`/`hard_cut_end`, 5 everyday foley SFX, close-mic/letterbox voice DSP, 4 reusable 2D spatial infographic cutaways (`cutaway2d`), `Minimal HUD`, `rapidCuts`, `wordless` beats, contextual overlays, icy-cyan eyes, crimson wash, fast offscreen RGB split/DOF blur, and `merge_directors.py` + skill updates (`v1.16`).
  - Fixed voice pitch-shifting & beat overlap in `v4.6.1`: locked `playbackRate` to `1.0`, enabled Auto-Fit beat timing (`+0.24s`) by default, added strict beat-end audio clamp with `0.025s` tail fade, and warmed narrator EQ (`v1.17`).
  - User approved finished **FLAT 4B Episode 1** (`v1.18`) and established this living **`HANDOFF.md`** session-end workflow (`v1.19`).
