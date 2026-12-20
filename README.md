# CreepyShortsGenerator — Behind The Latch Horror Video Studio (v5.3)

Self-contained **1080×1920 @ 30fps Multi-Story Horror Shorts Studio** combining **8-Bit Ditherpunk Uncanny 3D** (*No, I'm not a Human* × 4×4 Ordered Bayer Dither), **Three.js PS1/VHS Analog 3D**, **2D Flat-Vector**, a **Schema v3.0 Story-Agnostic Kinetic Action 3D Engine**, a **9-Director Modular Prompt System**, synthesized Web Audio horror foley, ElevenLabs auto-sync, and deterministic WebCodecs `.mp4` export.

## What's Inside
- **3-Mode Live Renderer (`index.html`):**
  - **`💀 8-Bit Ditherpunk 3D` (default):** Real-time 4×4 Ordered Bayer dithering (`270×480` → crisp 4× `1080×1920`), gaunt *No, I'm not a Human* asymmetrical sunken-eye rigs, sickly sodium-olive chiaroscuro, IR Night-Vision CCTV mode, and 2-frame subliminal jaw glitches.
  - **`🎮 3D PSX/VHS`:** Shadow-mapped `360×640` Three.js PS1-era low-poly horror.
  - **`🎨 2D Flat-Vector`:** Illustrated 5-Part Object Craft renderer.
- **Schema v3.0 Story-Agnostic Kinetic Action 3D Engine (`src/three_action_engine.js`):**
  - 9 composable 3D environments (`vehicle_cabin`, `alley_street`, `corridor`, `store_aisle`, `stairwell`, `elevator`, `enclosed_box`, `small_room`, `threshold_peephole`).
  - 19 timed multi-event kinetic `actions[]` (`entity_lunge`, `entity_seat_advance`, `entity_head_snap`, `entity_stand_up`, `entity_crawl_approach`, `hand_slam_glass`, `light_cascade_off`, `light_shatter_blackout`, `vehicle_jolt`, `subliminal_face_flash`, `vhs_tracking_rip`, etc.).
  - 10 dynamic `cameraMove`s (`whip_pan_behind`, `dolly_zoom_vertigo`, `sprint_bob`, `window_pan_reflection`, `snap_zoom_scare`, etc.) + 8 off-axis 3D macro `cutaway` micro-shots (`stop_button_macro`, `ticket_macro`, `mirror_eyes_macro`, `window_reflection_macro`, `led_sign_macro`, `phone_alert_macro`, `watch_clock_macro`, `door_handle_macro`).
- **10-Director Modular Production System (`directors/` + `merge_directors.py` + `src/auto_qa_inspector.js`):**
  - 10 specialized reusable prompts (`01_showrunner_director.md` … `10_visual_physics_qa_director.md`) that split story, cast, set, script, kinetic action, lighting, voice, foley, narrative QA, and **3D spatial physics QA** into clean modular layers.
  - **Two-Stage Automated QA + Unbiased Dual Blind Critic Gate (`v4.8`):** Compile-time 3D spatial seat/chair collision audit in `merge_directors.py`, live in-studio **`🔍 Auto-QA Episode Inspector`** (`▶ Scan Full 60s Episode` / `HorrorStudioAPI.runFullEpisodeQA()`), PLUS **`🎞 Export Critic Sheets (18 Beats)`** (`HorrorStudioAPI.exportCriticSheets()`) feeding the **`horror-blind-critic`** skill (two fresh, zero-context read-only subagents auditing rendered PNG sheets + exported 60s `.mp4` in an iterative Creator auto-fix loop before delivery).
- **High-Detail Sculpted Anatomical 3D Rigs (`src/three_textures_rig.js`):**
  - High-res `1024×512` stippled skin topography, arched brow ridges, recessed 3D eyeballs with mismatched pupils, **articulated hinged 3D lower jaws** that move while speaking/lunging, textured wool coat lapels/belt/tie, and multi-joint physical arms (`upperArm → elbow → forearm → 5-fingered hand`) + bending knees.
- **Pre-Loaded Multi-Story Catalog (`episodes/`):**
  - **Flagship Series — `LOCKER BAY 14 (2:47 A.M.)` (`lockerbay14_ep1..3_bundle.json`, `3 × 60s = 180s`):** Brand-new `@BehindTheLatch` 2D Flat-Vector 3-part cliffhanger survival-horror flagship set in a 24-hour UK self-storage facility — showcasing 6 bespoke storage 2D scenes (`src/art_scenes_storage.js`), 3 storage foley SFX (`airtag_chime`, `shutter_rattle`, `bolt_cutter_snap`) + fluorescent-ballast room tone, `Minimal HUD`, `silence_vacuum` + `silence_stopwatch_ecg`, `sonar_ring`, `letterbox_hush`, and a wordless `rapidCuts` hard-cut climax.
  - **Series #2 — `FLAT 4B (3:07 A.M.)` (`episode1_bundle.json` … `episode7_bundle.json`, `7 × 60s = 420s`):** Complete 7-part apartment survival series with full-series seamless loop (Episode 1 approved gold-standard voice mix).
  - **Story #3 — `NIGHT BUS — ROUTE 00` (`nightbus_ep1_bundle.json`, `60.0s`):** Non-apartment Schema v3.0 kinetic action 3D showcase compiled from `stories/night_bus/ep1/` (`18/18` kinetic beats, `10` 3D macro cutaways, `5` lighting presets including IR Night Vision).
- **🎙 Built-In In-Browser ElevenLabs Voice Studio (`src/elevenlabs_ui.js` — Zero PowerShell Needed!):**
  - Open `index.html`, paste your ElevenLabs API key once (stored locally in `localStorage` only), click **`🔄 Load My Voices`**, audition any voice in your account for **0 credits (`▶ Test`)**, and click **`🎙 Generate Episode Voices`** (or **`🎙 Gen`** on any single beat).
  - Auto-syncs captions (`🎯 Synced`), persists all generated/uploaded MP3s in **IndexedDB** across browser reloads so you never lose paid audio, and packs all episode MP3s into a 1-click **`💾 Download MP3s (.zip)`** backup.
  - Optional CLI generator (`generate_elevenlabs_voices.py` + `voices_config.example.json`) is also included for headless batch runs.
- **Voice-Synced Captions, Minimal HUD, YouTube/TikTok Safe Zone & Pro Audio Mix (`src/app.js`, `src/hud_postfx.js`, `src/art_scenes.js`, `src/art_scenes_storage.js`, `src/audio.js`):**
  - Active karaoke word highlighting locks to the real uploaded `.mp3` duration (`🎯 Synced (X.XXs)` badge) with **native `1.0x` voice pitch ALWAYS** and **Auto-Fit Beat Timing (`+0.24s` gap, zero overlap)** enabled by default.
  - **`Minimal HUD` (ON by default via `#chkMinimalHud`)** + universal **YouTube Shorts / TikTok safe-zone captions** (`x: 48..888`, `y: 1018..1234`, well clear of YouTube's 192px right rail and 672px bottom UI), plus smart per-story default renderer switching (`lockerbay14`/`flat4b` → `2d`, `nightbus` → `dither8`).
  - **2D Spatial Infographic & Storage Cutaways + Rapid Climax Cuts:** 4 spatial infographic scenes (`building_grid_counter`, `wall_split_blueprint`, `vertical_floor_distance`, `under_door_shadows`) + 6 bespoke storage scenes (`storage_corridor_lights`, `storage_keypad_phone`, `storage_inside_unit`, `storage_airtag_box`, `storage_roller_gap`, `storage_padlock_breach`) with mid-episode `cutaway2d` 2D forcing, `rapidCuts` climax alternators, icy-cyan antagonist eyes (`#8EB4B2`), `colorWash: "crimson"` dread tint, and fast offscreen RGB split / DOF blur.
  - **`🎚 Pro Audio Mix`** (on by default in live preview and WebCodecs `.mp4` export) adds a tension-driven **~110 BPM thriller synth-bass ostinato**, smooth `-6 dB` auto-ducking, sustained `silence_vacuum` / `hush_drop` / `hard_cut_end` beat modes, warm close-mic `narrator_intimate` EQ + `letterbox_hush` DSP, 8 grounded everyday/storage foley SFX (`phone_vibrate`, `dtmf_dial`, `handle_turn`, `door_bash_chain`, `ui_tick_cascade`, `airtag_chime`, `shutter_rattle`, `bolt_cutter_snap`), and adaptive room tone (apartment fridge, night-bus rain, or 120 Hz storage fluorescent ballast).
- **Recursive Self-Learning Skill (`.agents/skills/horror-shorts-producer/` + `AGENTS.md`):**
  - Continuously records user likes and fixes via `record_learning.py`, auto-syncs global & workspace skill copies, and promotes recurring rules into core specs.

## Git Milestones
- `v1.0-2d-studio`: Verified 2D flat-vector 7-part studio baseline.
- `v2.0-threejs-psx`: Hybrid Three.js PS1/VHS Analog 3D upgrade.
- `v3.0-ditherpunk-uncanny`: 8-Bit Ditherpunk Uncanny 3D mode (*No, I'm not a Human* × 4×4 Bayer dithering).
- `v4.0-action-directors`: Schema v3.0 Story-Agnostic Kinetic Action 3D Engine + 9-Director Modular System + Multi-Story Switcher + **Night Bus — Route 00** Episode 1.
- `v4.1-sculpted-autoqa`: High-detail sculpted 3D faces with hinged jaws + physical multi-joint arm/hand/knee animation + **Director 10 & Live Auto-QA Episode Inspector** (`0 errors, 0 warnings` across 90 scanned frames).
- `v4.2-maniac-face`: 3D maniac face overhaul — deeply sunken bloodshot eyes, heavy eye bags & wide jagged-toothed smile.
- `v4.3-story-director-2d-face`: New **`horror-story-director`** skill (Verbalized Sampling, 3-part ~3-minute serialized cliffhanger arcs, suspense-by-delay, False Relief Dips, polite subtext dialogue, lore wiki & 3-pass Script Doctor) + upgraded high-detail **FLAT 4B 2D Flat-Vector** horror faces.
- `v4.4-voice-mix-polish`: 1-Click ElevenLabs batch voiceover generator (`generate_elevenlabs_voices.py` + `voices_config.example.json`), real voice-synced karaoke captions, and **`🎚 Pro Audio Mix`** (smooth `-6 dB` auto-ducking, pre-scare vacuum silence-drops, and adaptive 3 a.m. apartment/transit room-tone bed).
- `v4.5-in-ui-elevenlabs`: Full zero-PowerShell **In-Browser ElevenLabs Voice Studio** (`src/elevenlabs_ui.js`) inside `index.html` — paste API key, load & free-audition account voices per role, 1-click episode or per-beat generation, automatic **IndexedDB** persistence across reloads, and 1-click **`.zip` MP3 backup**.
- `v4.6-viral-horror-upgrades`: Full Tier 1 + Tier 2 + Tier 3 viral horror retention overhaul — **Audio & Voice** (~110 BPM thriller synth-bass ostinato bed, sustained `silence_vacuum`/`hush_drop`/`hard_cut_end` beat modes, 5 everyday foley SFX `phone_vibrate`/`dtmf_dial`/`handle_turn`/`door_bash_chain`/`ui_tick_cascade`, close-mic `narrator_intimate` EQ + `letterbox_hush` DSP, per-beat ElevenLabs speed overrides & brisk narrator / calm polite stalker presets), **Visuals & Studio** (4 schema-driven 2D spatial infographic/suspense cutaways `building_grid_counter`/`wall_split_blueprint`/`vertical_floor_distance`/`under_door_shadows` with mid-episode `cutaway2d` forcing in 3D/Ditherpunk, opt-in `#chkMinimalHud` / `HorrorStudioAPI.setMinimalHud` + cleaner geometric sans captions + `wordless` climax beats, sub-beat `rapidCuts` climax alternator, contextual `silence_stopwatch_ecg`/`sonar_ring`/`red_marker_annotation` overlays, icy-cyan antagonist eyes `#8EB4B2`, `colorWash: "crimson"` dread tint, and fast half-res offscreen RGB split / DOF blur), and **Compiler & Skills** (`merge_directors.py` preserving per-beat `elevenLabsSettings` + v4.6 fields + reconciling `v1.7`/`v1.13` silence-vacuum dread holds, plus updated `horror-story-director` & `horror-shorts-producer` skills synced to `.agents/skills/`).
- `v4.6.1-natural-voice-fix`: Hard-locked voice playback to native `1.0x` pitch (zero Web Audio pitch-shifting), enabled Auto-Fit beat timing (`+0.24s` breathing gap) by default, added strict beat-end voice clamp (`-0.03s` + `0.025s` tail fade) to eliminate overspeaking, warmed `narrator_intimate` EQ, and introduced living `HANDOFF.md`.
- `v4.7-locker-bay-14`: Launched official **`@BehindTheLatch`** (`#BehindTheLatch`) brand and flagship 3-part 2D survival-horror series **`LOCKER BAY 14 (2:47 A.M.)`** (`3 × 60s`, `stories/locker_bay_14/` + `episodes/lockerbay14_ep1..3_bundle.json`) with 6 bespoke self-storage 2D scenes (`src/art_scenes_storage.js`), 3 storage foley SFX (`airtag_chime`, `shutter_rattle`, `bolt_cutter_snap`) + 120 Hz fluorescent-ballast ambiance, **YouTube Shorts / TikTok universal safe-zone captions** (`x: 48..888`, `y: 1018..1234`), **`Minimal HUD` default ON**, smart per-story default render mode (`lockerbay14`/`flat4b` → `2d`, `nightbus` → `dither8`), flagship story ordering in `build.py`, and full `#creepydilemmas` → `#BehindTheLatch` brand cleanup.
- `v4.7.1-storage-visual-polish`: Grounded 2.5D interior perspective, editorial crouched protagonist anatomy, and sleek `416×816` OLED smartphone craft with zero mid-word truncation (`src/art_scenes_storage.js`), promoted permanently to `object_craft_standard.md` Section 6 (`v1.21`).
- `v4.8-blind-critic-gate`: Built the **Unbiased Dual Blind Critic -> Creator Auto-Fix Gate** (`horror-blind-critic` skill + `AGENTS.md` pre-delivery gate + `🎞 Export Critic Sheets (18 Beats)` in `src/auto_qa_inspector.js` + `v1.22` recursive learning) and executed a live 3-round blind-critic auto-fix test-drive on **`LOCKER BAY 14` Ep 1** (`3.5 -> 7.6` Visual, `4.0 -> 7.9` Viewer, `0 CRITICAL`, cinema-grade industrial audio rewrite, safe-zone caption spacing, and grounded 2.5D storage visuals).
- `v4.9-character-detail-slow-reveal`: Built reusable **Graphic-Novel 2D Protagonist Rig** (`src/art_characters.js`: ribbed knit beanie + hair wisps, sculpted 3/4/front/profile/look-up faces, crosshatching, layered parka folds/drawstrings, articulated 5-fingered hands, laced trainers, preserving grounded squatting poses) + **Stalker Slow-Reveal Escalation Ladder** (`faceReveal: 'eyes_only' -> 'half_shadow' -> 'full_grin'` with physically lifting shutter gap & shrouded Ep 1–2 trenchcoat silhouette), turned-out empty pocket macro, direct shackle bolt-cutter alignment, and recorded `v1.23` recursive learning.
- `v5.0-studio-ux-series-export`: Redesigned studio into the **Behind The Latch v5.0 Dark-Cinema Creator Cockpit** (`build.py`, `src/app.js`) — custom **Series Multi-Box Dropdown Picker**, 1-click **`⬇ Download All N Parts (.mp4)`** batch series exporter (auto-restores IndexedDB ElevenLabs voices per part + Cancel support), tabbed workspace (`Voices & Beats` | `Auto-QA & Critic` | `Storyboard JSON`), pill toggles, live stage badges, clip ticks on scrubber, live active-beat highlighting, toast notifications, and keyboard shortcuts.
- `v5.1-bay-3-car-wash`: Launched brand-new 3-part (`3 × 60s`) flagship 2D survival-horror series **`BAY 3 CAR WASH (3:14 A.M.)`** (`stories/car_wash_bay3/` → `episodes/carwashbay3_ep1..3_bundle.json`) with 6 bespoke 2D car-wash scenes (`src/art_scenes_carwash.js`), 4 car-wash foley SFX (`car_door_lock`, `foam_jet_hiss`, `brush_thump`, `wiper_squeak`), physical 3-stroke squeegee Stalker Slow-Reveal, dark-pill minimal speaker headers (`src/hud_postfx.js`), and 3-round Blind Critic visual verification (`4 stories, 14 episodes` in studio).
- `v5.2-dual-stalker-looks`: Added selectable **Dual Stalker Face Archetypes** (`#selStalkerLook` dropdown in `index.html`, `localStorage` persisted, `HorrorStudioAPI.setStalkerLook('classic' | 'uncanny')`, working across all 4 series & 2D/3D engines): preserved **Look 1 (`😈 Classic Maniac`)** and introduced **Look 2 (`👁 Uncanny Unhuman`)** — ugly, clammy corpse-olive asymmetric face with ptotic drooping left eye + strabismic staring right eye (asynchronous blink), almost-absent brows, crooked drooping nose, and flat lip-less overcrowded square-tooth imitation smile (**Blind Visual Critic `PASS 9.0/10`**, `0 CRITICAL`, `0 MAJOR`; both archetypes permanently documented in `object_craft_standard.md` Section 7 & `v1.24` recursive memory).
- `v5.3-fitting-room-6`: Created brand-new 60s (`18` beats) 2D survival-horror pilot **`FITTING ROOM 6 (10:44 P.M.) — PART 1: GARMENT CHECK`** (`stories/fitting_room_6/` → `episodes/fittingroom6_ep1_bundle.json`, default `classic` Maniac look) with 6 bespoke 2D fitting-room scenes (`src/art_scenes_fitting.js`), 4 cinema retail foley SFX (`rail_wheel_squeak`, `hanger_clink`, `store_chime`, `latch_unlock`), 3-way mirror breach climax, continuous-floor under-door slow-reveal, and 3-round Blind Critic visual verification (`5 stories, 15 episodes` in studio).

## Quick Start (100% In-Browser — No PowerShell Required)
1. Double-click **`index.html`** to open it in Chrome or Edge.
2. Pick **`FLAT 4B (3:07 A.M.)`** (or **`NIGHT BUS — ROUTE 00`**), choose **`🎨 2D Flat-Vector`** or **`💀 8-Bit Ditherpunk 3D`**, and select your Episode.
3. Inside the **🎙 ElevenLabs Voiceover Studio** panel:
   - Paste your ElevenLabs API key (`sk_...`) and click **`🔄 Load My Voices`**.
   - Pick voices for `NARRATOR` & `STALKER / MANIAC` (click **`▶ Test`** for a free 0-credit preview).
   - Click **`🎙 Generate Episode Voices`** — all MP3s auto-attach, sync captions (`🎯 Synced`), and persist in browser cache (`IndexedDB`). Click **`💾 Download MP3s (.zip)`** anytime for a local backup.
4. Keep **`🎚 Pro Audio Mix`** checked and click **`⬇ Export Stitched 60s Episode (.mp4)`**!

## ElevenLabs 1-Click Batch Voiceovers (FLAT 4B & Any Episode)
```powershell
# 1. Set your ElevenLabs API key for this PowerShell session:
$env:ELEVENLABS_API_KEY = "sk_your_key_here"

# 2. List the voices available in your ElevenLabs account and pick voice_ids:
py generate_elevenlabs_voices.py --list-voices

# 3. Copy voices_config.example.json -> voices_config.json and paste your chosen voice_ids
#    (voices_config.json and voices/ are gitignored so keys/audio are never committed).
Copy-Item voices_config.example.json voices_config.json

# 4. Preview beat count & character cost (Ep 1 is ~1,063 chars; all 7 FLAT 4B eps ~7,500 chars):
py generate_elevenlabs_voices.py --episode 1 --dry-run

# 5. Generate MP3s for Episode 1 (or use --all for Episodes 1–7):
py generate_elevenlabs_voices.py --episode 1
```
Then open **`index.html`**, select your Episode, drag all MP3s from `voices/ep1/` onto the Voiceover Drop Zone (they auto-map by `ep1_c1_b1.mp3` and show **`🎯 Synced`**), keep **`🎚 Pro Audio Mix`** checked, and click **`⬇ Export Stitched 60s Episode (.mp4)`**.

## Creating Unlimited New Stories (9-Director Pipeline)
```powershell
# 1. Generate 01_series_bible.json .. 08_audio.json using directors/*.md into stories/<story_id>/ep1/
# 2. Compile, validate anti-repetition rules, split 10s clips & emit ElevenLabs script:
py merge_directors.py stories/<story_id>/ep1 --out episodes/<story_id>_ep1_bundle.json --split
# 3. Rebuild self-contained index.html (auto-adds your new story to the Story Switcher!):
py build.py
```
