# CreepyShortsGenerator — Living Session Handoff

> **Last Updated:** `2026-12-20` | **Current Version / Tag:** `v5.3-fitting-room-6` | **Memory:** `v1.24` | **Brand:** `@BehindTheLatch` (`#BehindTheLatch`) | **Repo:** `https://github.com/LukaGorenjak/CreepyShortsGenerator.git`

---

## 1. Quick Start for the Next Agent
Before writing stories, editing code, or building episodes:
1. Read **`AGENTS.md`** (repo rules, workflow, and build verification).
2. Read **`.agents/skills/horror-story-director/SKILL.md`** (original 3-part serialized cliffhanger story craft).
3. Read **`.agents/skills/horror-shorts-producer/SKILL.md`**, **`.agents/skills/horror-shorts-producer/references/object_craft_standard.md`** (including **Section 6** Grounded 2.5D/Phone craft & **Section 7** Dual Selectable Stalker Looks), **`.agents/skills/horror-shorts-producer/references/learned_preferences.md`** (currently at **`v1.24`** — captures all confirmed user likes/avoids), and **`.agents/skills/horror-blind-critic/SKILL.md`** (**Mandatory Pre-Delivery Gate** before presenting any new or visually edited episode to the user).
4. **Brand Lock:** Always use **`@BehindTheLatch`** / **`#BehindTheLatch`** — **NEVER** `#creepydilemmas`.
5. **Session-End Rule (`v1.19`):** Always update this **`HANDOFF.md`** (date, version/tag, what changed, confirmed preferences, and next steps) at the end of every session or milestone before pushing to GitHub.

---

## 2. Confirmed Gold-Standard Formula (`@BehindTheLatch`)

### Visuals, Safe Zone & HUD (`src/art_characters.js`, `src/art_scenes*.js`, `src/hud_postfx.js`, `src/app.js`)
- **Primary Flagship Style:** `🎨 2D Flat-Vector` (`lockerbay14` and `flat4b` auto-select `'2d'` on load/story switch; `nightbus` auto-selects `'dither8'`; manual engine toggles stick within the same story).
- **Reusable Graphic-Novel 2D Protagonist Rig & Stalker Slow-Reveal Ladder (`v1.23` / `v4.9`, `src/art_characters.js`, `src/art_scenes_storage.js`, `src/art_scenes.js`):**
  - Protagonists across all 2D scenes use the reusable graphic-novel rig (`drawProtagonistCrouch`, `drawProtagonistHead`, `drawProtagonistTorsoBust`, `drawArticulatedHand`, `drawRibbedBeanie`) matching v1.14 ink contour, chiaroscuro, and crosshatching while preserving grounded squatting/hiding poses.
  - Antagonists keep 100% of the approved v1.14 horror face detail, but **NEVER show the stalker's face immediately**: Ep 1–2 shroud the Auditor in upturned storm collar & backlit trenchcoat shadow (`showEyeGlint` off by default), and Ep 3 stages a physical shutter-lifting **Slow-Reveal Ladder** (`faceReveal: 'eyes_only'` → gloved fingers prying shutter upward → `'half_shadow'` → `'full_grin'` climax + padlock snap cut).
- **Dual Selectable Stalker Face Archetypes (`v1.24` / `v5.2` — Both Preserved & Switchable Live in UI):**
  - Switchable anytime via `#selStalkerLook` in `index.html` (persisted per-story in `localStorage`), `HorrorStudioAPI.setStalkerLook('classic' | 'uncanny')`, or JSON `appearance.stalkerLook` across **ALL 4 series** and **ALL 3 engines** (2D `src/art_characters.js` + 3D `src/three_textures_rig.js`).
  - **Per-Story Defaults:** **`BAY 3 CAR WASH`** defaults automatically to **`uncanny`** (`👁 Uncanny Unhuman`); **`LOCKER BAY 14`**, **`FLAT 4B`**, and **`NIGHT BUS`** default to **`classic`** (`😈 Classic Maniac`) — and manual picks are remembered per story!
  - **Look 1 — `classic` (`😈 Stalker: Classic Maniac`, `v1.14`):** Deeply sunken dark-plum bloodshot eyes with pale icy-cyan `#8EB4B2` iris pop, heavy bruised eye bags, and wide jagged-tooth smile.
  - **Look 2 — `uncanny` (`👁 Stalker: Uncanny Unhuman`, `v5.2`, `9.0/10` Blind Critic PASS):** Ugly, clammy corpse-olive asymmetric skull (`[-222..+67]`), offset ears, heavy ptotic drooping left eye + wider staring strabismic right eye with asynchronous blink & restrained outer bloodshot capillaries, almost-absent wispy brows, crooked drooping fleshy nose, separated nasolabial creases, and a flat lip-less deadpan imitation smile packed with 14 overcrowded uneven square human teeth + missing gap.
- **Grounded 2.5D Interiors, Editorial Characters & Sleek OLED Smartphone Standard (`v1.21` — Promoted permanently into `object_craft_standard.md` Section 6):**
  - Every floor prop and stacked box MUST use true 2.5D perspective (front + receding inner side + top lid) seated strictly below visible wall-floor baseboards with dark ambient-occlusion contact shadows (**ZERO floating props**).
  - Crouched/standing protagonists in 2D scenes MUST use full editorial flat-vector anatomy anchored with floor contact shadows & practical rim light (never flat rounded blobs).
  - Smartphones MUST use tall ~`1:2` modern OLED proportions (`~416×816`) with brushed bezel, Dynamic Island, natural angled forearm/thumb/fingers grip, and word-boundary auto-wrapping (**ZERO mid-word truncation**).
  - Permanently active for ALL future stories and scenes!
- **Minimal HUD (Default ON in v4.7) & Universal YouTube Shorts / TikTok Safe Zone:**
  - `#chkMinimalHud` is **checked by default** (`state.minimalHud = true`, `clip.hudStyle: "minimal"`): borderless glowing red top-left clock, geometric sans captions, borderless `— SPEAKER —` headers, and `wordless: true` caption suppression for kinetic climaxes.
  - **YouTube Shorts / TikTok Safe-Zone Captions (`v4.7`):** Strictly inside `x: 48..888` (`SAFE_W = 840`, clear of YouTube's 192px right rail) and elevated to **`y = 1070..1234`** (1-line `y = 1155`; 2-line `y = 1110 / 1194`; speaker header `y = 1018..1038`) — 100% clear of YouTube Shorts' 672px bottom overlay (`y = 1248..1920`).
- **2D Spatial Infographics & Bespoke Storage Scenes (`src/art_scenes.js`, `src/art_scenes_storage.js`):**
  - 4 reusable viral spatial cutaways: `building_grid_counter` (supports `unitWord` e.g. `BAYS` / `DOORS`), `wall_split_blueprint`, `vertical_floor_distance`, `under_door_shadows`.
  - 6 bespoke self-storage scenes for **LOCKER BAY 14**: `storage_corridor_lights`, `storage_keypad_phone`, `storage_inside_unit`, `storage_airtag_box`, `storage_roller_gap`, `storage_padlock_breach` (all registered in `CUTAWAY_2D_SCENES`).
  - Contextual overlays (`silence_stopwatch_ecg`, `sonar_ring`, `red_marker_annotation`), `colorWash: "crimson"` / `"cold_blue"`, fast offscreen `rgbSplit` & `dofBlur`, and sub-beat `rapidCuts` climax alternator.

### Audio & Voice (`src/audio.js`, `src/elevenlabs_ui.js`, `src/app.js`)
- **100% In-Browser Voice Studio (`index.html`):** Zero PowerShell required — user pastes ElevenLabs API key locally in browser (`localStorage` only, never committed), auditions voices for 0 credits, generates per-beat or full-episode MP3s, persists them in **IndexedDB**, and downloads **`.zip`** backups.
- **Zero Pitch-Shifting & Zero Beat Overlap (`v1.17` / `v4.6.1`):**
  - Voice playback is **hard-locked to native `1.0x` `playbackRate` ALWAYS** — never speed up / pitch-shift voices.
  - **Auto-Fit Beat Timing is ON by default** (`state.strictClipLock = false`, `#chkStrictLock` unchecked): beat durations expand to `Math.max(beat.dur, voiceDur + 0.24s)` + strict `(bEnd - bStart) - 0.03s` clamp with `0.025s` tail fade in `src/audio.js`.
- **Pro Audio Mix (ON by default):**
  - Tension-driven **~110 BPM dark thriller synth-bass ostinato**, `-6 dB` auto-ducking, warm close-mic `narrator_intimate` EQ (`65 Hz` HPF, `+3.0 dB @ 160 Hz`, `+1.2 dB @ 3000 Hz`), `letterbox_hush` hallway-slapback DSP, and adaptive room tone (apartment fridge, night-bus rain, or **120 Hz storage fluorescent ballast buzz**).
  - Beat `audioMode` support: `silence_vacuum` (2–5s stripped void + faint 1Hz timer/heartbeat), `hush_drop` (`-16 dB` intimate reveal), `hard_cut_end` (zero-fade cliffhanger snap).
  - 8 grounded foley SFX: `phone_vibrate`, `dtmf_dial`, `handle_turn`, `door_bash_chain`, `ui_tick_cascade`, **`airtag_chime`**, **`shutter_rattle`**, **`bolt_cutter_snap`**.

### Storytelling (`horror-story-director`)
- **Format:** 3-part (~3-minute: `3 × 60s`) serialized survival-horror cliffhanger arcs (zero gore / zero self-harm; dry UK late-night voice).
- **Core Rules (`v1.16`):** Verbalized Sampling anti-cliché ideation, shrinking **spatial countdown math**, **2–3 False Relief Dips**, **mundane tech betrayal** (AirTag chime, gate code app, charging phone), **1 sharp in-media-res inverted rule**, **silent visual breadcrumbs** planted 10–30s before payoff, and a **1-line polite antagonist reveal** (`≤6` hushed words) followed by a **4–5s wordless rapid-cut hard-cut climax**.

---

## 3. What's Already Built & Verified (5 Stories · 15 Episodes)
1. **`FITTING ROOM 6 (10:44 P.M.)`** *(NEW Pilot — `episodes/fittingroom6_ep1_bundle.json`, `stories/fitting_room_6/`)* — Brand-new 60s (`18` beats) `@BehindTheLatch` 2D department-store lock-in survival-horror pilot (`PART 1: GARMENT CHECK`, default `classic` Maniac look, switchable to `uncanny`): `lore_wiki.md`, 3-pass `script_doctor_report.md`, 6 bespoke 2D fitting-room scenes (`src/art_scenes_fitting.js`), 4 cinema retail foley SFX (`rail_wheel_squeak`, `hanger_clink`, `store_chime`, `latch_unlock`), 3-way mirror reflections, continuous-floor under-door slow-reveal, and 3-round Blind Visual Critic polish.
2. **`BAY 3 CAR WASH (3:14 A.M.)`** *(Series #2 — `episodes/carwashbay3_ep1..3_bundle.json`, `stories/car_wash_bay3/`)* — 3-part (`3 × 60s`) UK motorway automated rollover car-wash survival-horror series (defaults automatically to **`uncanny`** Stalker Look #2!) with 6 bespoke 2D car-wash scenes (`src/art_scenes_carwash.js`) and 4 car-wash foley SFX.
3. **`LOCKER BAY 14 (2:47 A.M.)`** *(Series #3 — `episodes/lockerbay14_ep1..3_bundle.json`, `stories/locker_bay_14/`)* — 3-part (`3 × 60s`) UK 24-hour self-storage survival-horror series with 6 bespoke 2D storage scenes, v4.9 Graphic-Novel Protagonist Rig, and physical shutter-lift slow-reveal.
4. **`FLAT 4B (3:07 A.M.)`** *(Series #4 — `episodes/episode1..7_bundle.json`)* — Complete 7-part apartment survival series (`7 × 60s`, seamless loop). **Episode 1 is user-approved** with v4.6.1 natural voices + Pro Audio Mix.
5. **`NIGHT BUS — ROUTE 00`** *(Story #5 — `episodes/nightbus_ep1_bundle.json`)* — Schema v3.0 kinetic action 3D showcase (`60s`, `dither8` default).
- **Self-Contained Studio (`index.html`):** Built via `py build.py` (16 JS modules, `node --check` verified, v5.3 Creator Cockpit with Series Multi-Box Dropdown Picker, Dual Stalker Look Selector, & 1-click **`⬇ Download All N Parts (.mp4)`** batch series export).

---

## 4. Next Up (Where We Left Off)
0. **FIRST: finish FITTING ROOM 6 Parts 2 & 3** — paused at Dual Blind Critic Round 3 (quota limit). Follow **`RESUME_FITTING_ROOM_6.md`** step by step (re-run Auto-QA, export, launch 4 fresh critics, then finalize and tag `v5.4-fitting-room-6-trilogy`).
1. **Test Both Stalker Looks Live in `index.html`:** Open `index.html` (defaults to `BAY 3 CAR WASH` Part 1 in `2D Flat-Vector`) and toggle **`😈 Stalker: Classic Maniac`** vs **`👁 Stalker: Uncanny Unhuman`** in the top bar across `BAY 3 CAR WASH` Part 3, `LOCKER BAY 14` Part 3, and `FLAT 4B` Part 1.
2. **Voice & Export Series:** Generate British Narrator & Stalker voices in the built-in ElevenLabs Voice Studio and use 1-click **`⬇ Download All N Parts (.mp4)`** with your chosen Stalker Look active.
3. **Launch `@BehindTheLatch` on YouTube Shorts, TikTok & Instagram Reels:** Publish `BAY 3 CAR WASH`, `LOCKER BAY 14`, and `FLAT 4B` with universal YouTube/TikTok safe-zone captions (`y = 1070..1234`, `>=22%` right-rail clearance) and `#BehindTheLatch` metadata.

---

## 5. Session Log (Latest Entries)
- **`2026-12-20` (`v5.3-fitting-room-6`):**
  - Created brand-new 60s (`18` beats) `@BehindTheLatch` 2D survival-horror pilot **`FITTING ROOM 6 (10:44 P.M.) — PART 1: GARMENT CHECK`** (`stories/fitting_room_6/` with `lore_wiki.md` + 3-pass `script_doctor_report.md` → `episodes/fittingroom6_ep1_bundle.json`, default `classic` Maniac look, switchable to `uncanny`).
  - Built 6 bespoke 2D fitting-room scenes (`src/art_scenes_fitting.js`: `fitting_booth_interior`, `fitting_threeway_mirror`, `fitting_door_gap`, `fitting_corridor_blueprint`, `fitting_phone_alarm`, `fitting_latch_hook_macro`) + 4 cinema retail foley SFX (`rail_wheel_squeak`, `hanger_clink`, `store_chime`, `latch_unlock` in `src/audio.js` & `merge_directors.py`).
  - Upgraded minimal top-left HUD unit sub-label legibility (`22px` bold monospace in `src/hud_postfx.js`) and wired `fittingroom6` first in `build.py` (`16` JS modules, `5 stories, 15 episodes`).
  - Executed 3 Blind Visual Art Director audit & auto-fix rounds (`4.0 -> 6.1 -> 6.8` + final surgical pass verified in `fr6_ep1_final_verify.png`): fixed Hannah's grounded seated/bust proportions & apparel, full-height louvered door top/bottom perspective, continuous corridor floorboards under the door gap with floor-planted white-gloved hands, proper Z-order behind the chrome coat rail, `OCCUPIED -> VACANT` latch unlock animation, opaque broad-shouldered tailored-suit Floorwalker, and airtight coat-hook continuity.
- **`2026-12-20` (`v5.2-dual-stalker-looks`):**
  - Added selectable **Stalker Look #2: `👁 Uncanny Unhuman`** (`drawUncannyUnhumanHead` in `src/art_characters.js` + 3D `makeUncannyUnhumanHeadTex` in `src/three_textures_rig.js` & `src/three_engine.js`) while preserving **Stalker Look #1: `😈 Classic Maniac`** (`v1.14`) 100% intact.
  - Added live **`#selStalkerLook`** dropdown selector in the v5.2 Studio Cockpit (`build.py`, `src/app.js`, `localStorage` persisted, live stage badge readout, `HorrorStudioAPI.setStalkerLook('classic' | 'uncanny')`) working seamlessly across all 4 series, 14 episodes, 2D/3D engines, live preview, single `.mp4`, and 1-click **`⬇ Download All N Parts (.mp4)`** batch exports.
  - Audited across `BAY 3 CAR WASH` Ep 3, `FLAT 4B` Ep 1, and `LOCKER BAY 14` Ep 3 via 2 fresh isolated Blind Visual Art Director rounds (**Round 1 `7.6/10` → Round 2 `PASS 9.0/10`, `0 CRITICAL`, `0 MAJOR`**, `uncanny_unhuman_success: 9.3`).
  - Documented both Stalker Look archetypes permanently in `object_craft_standard.md` Section 7 (global + workspace synced), `learned_preferences.md` (`v1.24`), `HANDOFF.md`, and `README.md`.
- **`2026-12-20` (`v5.1-bay-3-car-wash`):**
  - Created brand-new flagship 3-part (`3 × 60s`) `@BehindTheLatch` 2D survival-horror series **`BAY 3 CAR WASH (3:14 A.M.)`** (`stories/car_wash_bay3/` with `lore_wiki.md` + 3-pass `script_doctor_report.md` → `episodes/carwashbay3_ep1..3_bundle.json`, 54 beats all `<=14` words).
  - Built 6 bespoke 2D car-wash scenes (`src/art_scenes_carwash.js`: `carwash_windscreen_foam`, `carwash_side_window_reveal`, `carwash_dashboard_bt`, `carwash_interior_crouch`, `carwash_bay_blueprint`, `carwash_rearview_mirror`) + 4 cinema car-wash foley SFX (`car_door_lock`, `foam_jet_hiss`, `brush_thump`, `wiper_squeak` in `src/audio.js` & `merge_directors.py`).
  - Added dark obsidian pill backing to minimal `— SPEAKER —` headers in `src/hud_postfx.js` so antagonist tags pop crisply even over bright foam.
  - Executed 3 Blind Visual Critic audit & auto-fix rounds (`5.7 -> 6.6 -> 6.9+` with `0 CRITICAL`, followed by final surgical polish): fixed real trailing-edge squeegee wipe physics, broad adult hood-down hi-vis Attendant proportions with connected sleeves & silver reflective stripes, full 3D car door cards & headrests, continuous tipped parcel shelf & tapered wet gloved fingers in rear-view mirror, and clean upper-window stopwatch clearance.
- **`2026-12-20` (`v5.0-studio-ux-series-export`):**
  - Overhauled the studio UI (`build.py`, `src/app.js`) into the **Behind The Latch v5.0 Dark-Cinema Creator Cockpit**:
    - Added custom **Series Multi-Box Pick Dropdown Button** (`#seriesPickerBtn` → floating card-grid popover with episode counts, default render-mode badges, and `✓ ACTIVE` state).
    - Added 1-click **`⬇ Download All N Parts (.mp4)`** series batch exporter (`exportAllSeriesParts()` + `HorrorStudioAPI.exportAllSeriesParts()` + Cancel button) that steps through every part of the active series, auto-restores cached IndexedDB ElevenLabs voices per part, renders & downloads each full 60s `.mp4`, and returns cleanly to your open part.
    - Upgraded overall studio UX: tabbed workspace (`🎙 Voices & Beats` | `🔍 Auto-QA & Critic` | `⚙ Storyboard JSON`), sleek toggle pills, live stage badges (`PART`, `ENGINE`, `VOICED`), scrubber clip-boundary ticks, prev/next part arrows (`‹`/`›`), click-canvas play/pause, live active-beat highlighting, toast notifications, and keyboard shortcuts (`Space`, `←`/`→`, `Shift+←/→`, `[`/`]`).
- **`2026-12-20` (`v4.9-character-detail-slow-reveal`):**
  - Built a reusable **Graphic-Novel 2D Protagonist Rig** in `src/art_characters.js` (`drawProtagonistCrouch`, `drawProtagonistHead`, `drawProtagonistTorsoBust`, `drawArticulatedHand`, `drawRibbedBeanie`) matching v1.14 ink/chiaroscuro/crosshatch detail while keeping Callum's exact grounded squatting pose across `wide_crouch`, `sensor_look_up`, `behind_boxes_dark`, `pocket_check_cu` (turned-out empty pocket lining), `box_shadow_tense`, and `wall_split_blueprint`.
  - Built the **Stalker Slow-Reveal Escalation Ladder** (`faceReveal: 'eyes_only' -> 'half_shadow' -> 'full_grin'` + gated `showFingers` + physically lifting shutter `gapPx: 132 -> 252`): Ep 1–2 now shroud the Auditor's face in an upturned trenchcoat collar & backlit corridor shadow (no premature face/eye reveal), while Ep 3 builds from dangling yellow lanyard → sunken bloodshot eyes only → gloved fingers prying shutter higher → cheekbones emerging → full v1.14 horror grin → hard cut to sparking `BAY 14` padlock snap.
  - Also resolved all remaining Round 3–4 Blind Critic items: `c6_b1` `bootApproach: 0.0` unbroken golden floor strip, `storage_padlock_breach` bolt-cutters tapping directly on the brass shackle, widened `red_marker_annotation` circle around `CALLUM — SPARE KEYS`, continuous concrete floor & cast shadow under shutter gap, foreground crate framing on `sensor_look_up`/`box_shadow_tense`, and recorded **`v1.23`** recursive learning.
- **`2026-12-20` (`v4.8-blind-critic-gate`):**
  - Built the **Unbiased Dual Blind Critic -> Creator Auto-Fix Gate** (`horror-blind-critic` skill synced to `.agents/skills/horror-blind-critic/`, mandatory pre-delivery gate in `AGENTS.md` + `horror-shorts-producer/SKILL.md`, and **`v1.22`** recursive learning entry).
  - Added 18-beat high-res PNG contact-sheet exporter (`exportCriticContactSheets()` in `src/auto_qa_inspector.js`, `#btnExportCriticSheets` button, `HorrorStudioAPI.exportCriticSheets()`).
  - Live-tested **3 full blind-critic rounds** on **`LOCKER BAY 14` Episode 1** with two fresh isolated read-only subagents (`blind-visual-critic` on PNG contact sheets + `blind-viewer-critic` on the exported 60s `.mp4`):
    - **Round 1 -> Round 3 Scores:** Visual Art Director **`3.5 -> 5.0 -> 7.6 / 10`** (`5 CRITICAL -> 0 CRITICAL`; `safe_zone_captions: 9.0`, `visual_variety: 8.4`, `atmosphere_lighting: 8.2`); First-Time Viewer **`4.0 -> 6.8 -> 7.9 / 10`** (`3 CRITICAL -> 0 CRITICAL`; `audio_sfx_mix: 8.9`, `cliffhanger_payoff: 8.8`, `creepiness_dread: 8.4`, `motion_cut_rhythm: 8.3`).
    - **Major Auto-Fixes Shipped:** Replaced goofy `creak`/siren `riser`/arcade `ui_tick_cascade` with cinema industrial foley & dark `<=215 Hz` ostinato (`src/audio.js`); fixed empty climax reveal, decoupled early yellow lanyard spoiler, added bolted U-staple + 5 distinct inside-unit camera angles + single-floor `corridor_floorplan` + grounded `storage_airtag_box` concrete floor + monotonic bay continuity (`Bay 10 -> 11 -> 13 -> 14`) (`src/art_scenes_storage.js`, `src/art_scenes.js`, `stories/locker_bay_14/ep1/`); raised Minimal HUD pill (`y=212`), moved `RULE` banner to `y=332`, widened caption spacing (`spaceW=28`, `maxLineW=720`, `>=22%` right-rail margin) (`src/hud_postfx.js`); rebuilt `index.html` (`14/14` modules `node --check` clean).
    - Capped at 3 rounds per protocol with 4 transparent non-critical polish items logged above for user decision.
- **`2026-12-20` (`v4.7.1-storage-visual-polish`):**
  - Overhauled `drawStorageKeypadPhone` (sleek `416×816` ~`1:2` OLED smartphone with Dynamic Island, brushed titanium bezel, natural forearm/hand/finger grip, and word-boundary `drawWrappedCenterText()` zero-truncation wrapping) and `drawStorageInsideUnit` (true 2.5D perspective floor/stacked boxes seated flush below baseboards with dark ambient-occlusion shadows + editorial grounded crouched Callum) in `src/art_scenes_storage.js`.
  - User approved the overhaul (*"alright remember that from now on"*): recorded **`v1.21`** and permanently promoted the **Grounded 2.5D Interiors, Characters & Modern Smartphone Craft** standard into `object_craft_standard.md` (Section 6) across global & workspace skills so all future stories follow it automatically.
- **`2026-12-20` (`v4.7-locker-bay-14`):**
  - Locked official channel brand **`@BehindTheLatch`** (`#BehindTheLatch`) and scrubbed every `#creepydilemmas` occurrence across `compile_episodes.py`, `directors/01_showrunner_director.md`, and all episode bundles.
  - Wrote & compiled our first original 3-part (`3 × 60s`) flagship 2D series **`LOCKER BAY 14 (2:47 A.M.)`** (`stories/locker_bay_14/` with `lore_wiki.md` + 3-pass `script_doctor_report.md` → `episodes/lockerbay14_ep1..3_bundle.json`).
  - Built 6 bespoke 2D self-storage scenes (`src/art_scenes_storage.js`) and 3 storage foley SFX (`airtag_chime`, `shutter_rattle`, `bolt_cutter_snap`) + 120 Hz fluorescent-ballast room tone (`src/audio.js`).
  - Upgraded `src/hud_postfx.js` captions to universal **YouTube Shorts / TikTok safe zone** (`x: 48..888`, `y: 1070..1234`, speaker headers `y: 1018..1038`), enabled **`Minimal HUD` by default**, prioritized `LOCKER BAY 14` first in `build.py`, and added smart per-story default render-mode switching (`lockerbay14`/`flat4b` → `2d`, `nightbus` → `dither8`) in `src/app.js`.
- **`2026-12-17` (`v4.3` → `v4.6.1-natural-voice-fix`):**
  - Built `horror-story-director`, v1.14 2D horror faces, in-browser ElevenLabs Voice Studio + IndexedDB + `.zip` backup (`v4.5`), full viral Tier 1–3 engine/audio/skill upgrades (`v4.6`), and natural `1.0x` pitch + Auto-Fit anti-overlap voice fix (`v4.6.1`); user approved finished FLAT 4B Episode 1 (`v1.18`) and living `HANDOFF.md` (`v1.19`).
