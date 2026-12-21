# RESUME — FITTING ROOM 6 Parts 2 & 3 (paused at Dual Blind Critic Round 3)

> Paused 2026-12-21 because the agent quota ran out. Everything is committed. Read `AGENTS.md`, `HANDOFF.md`, and `.agents/skills/horror-shorts-producer/references/learned_preferences.md` first, then follow this file.

## State at pause
- Part 2 `THE FOURTH ITEM` and Part 3 `CLOSING COUNT` are fully written, compiled, and built into `index.html`
  (source: `stories/fitting_room_6/generate_directors.py`; bundles: `episodes/fittingroom6_ep{2,3}_bundle.json`).
- All Round 1 + Round 2 blind-critic feedback has been applied; all Round 3 code fixes are applied (audio, HUD, 2D scenes, script/SFX sync).
- Round 2 scores (all FAIL, which triggered the Round 3 overhaul): Ep2 visual 4.3 / viewer 5.4; Ep3 visual 4.4 / viewer 5.6.
- Round 3 pre-check Auto-QA found one `FLAT_FRAME` on the last beat of each part (`fr6_ep2_c6_b3`, `fr6_ep3_c6_b3`).
  Already fixed in code (Part 2 cut #4 `flash: False`; `empty_booth_finale` got a ceiling strip light + brighter counter), rebuilt, **but NOT yet re-verified in the browser**.
- Opus audio export (`src/exporter.js`, AAC to Opus fallback) works in Linux Chromium (verified with ffprobe: opus, 48 kHz stereo, 60.02 s).
- The Round 3 export already on disk is STALE (made before the FLAT_FRAME fix). Do not send it to critics.

## What is left (in order)
1. Serve the repo: `python3 -m http.server 8754 --bind 127.0.0.1` (daemon), open `http://127.0.0.1:8754/index.html?r3c=1` with the browser subagent.
   Select story `FITTING ROOM 6 (10:44 P.M.)`.
2. For Part 2 AND Part 3: run Auto-QA (target `0 errors, 0 warnings`, 90 frames), click `#btnExportCriticSheets` (2 PNGs) and `#btnExportFull` (60 s mp4). Confirm 0 JS console errors and that both Stalker Looks (`classic` / `uncanny`) toggle cleanly.
   Note: the browser subagent cannot use `page.evaluate`; have it click the UI buttons.
3. Stage files in `<brain>/scratch/ep{2,3}_critic_r3/` (`sheet1.png`, `sheet2.png`, `full_60s.mp4`), then transcode for the viewer critic:
   `ffmpeg -i full_60s.mp4 -vf scale=540:960 -r 24 -crf 28 review_60s.mp4` and `ffmpeg -i full_60s.mp4 -vn -c:a libmp3lame -b:a 128k review_audio.mp3`.
4. Launch 4 brand-new isolated critics in parallel (never reuse old ones): 2 x `blind-visual-critic` (sheets only) + 2 x `blind-viewer-critic` (review mp4 + mp3 only).
   Subagent definitions are in `.agents/skills/horror-blind-critic/SKILL.md`. Pass bar: 0 CRITICAL, 0 MAJOR, both PASS, score >= 8.5.
5. Round 3 is the protocol maximum. If still not passing, present honestly with the remaining items listed; do not loop forever.
6. Final: update `lore_wiki.md`, `script_doctor_report.md`, `HANDOFF.md` (version `v5.4-fitting-room-6-trilogy`), commit, and tag. Present with a "What the Blind Critics Caught & Fixed" table.

## Known remaining weak spots to watch (from Round 2 critics)
- Hannah anatomy consistency across all angles; Floorwalker scale/torso; HUD overlap with desk hands (under-desk lip now at y=496).
- Audio: no cartoon whistles/beeps; silence on "Not a single sound."; single resonant chime at the end.
- Stopwatch overlay must reach `3 SEC` and match the spoken count.
