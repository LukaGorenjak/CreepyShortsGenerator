---
name: horror-blind-critic
description: >-
  Unbiased Dual Blind Critic -> Creator Auto-Fix Gate for Behind The Latch horror Shorts.
  Captures real rendered 18-beat contact sheets + full exported 60s MP4, dispatches TWO
  completely fresh, isolated adversarial Critics in parallel (Visual Art Director + Ruthless
  First-Time Viewer) with zero prior context or code access, loops Creator auto-fixes until
  BOTH critics sign off PASS (0 CRITICAL, 0 MAJOR, score >= 8.5/10, up to 3 rounds), and
  delivers a verified video + "What the Critics Caught & Fixed" changelog. Use before
  presenting ANY newly created or visually modified horror episode to the user.
---

# Horror Blind Critic — Unbiased Pre-Delivery Quality Gate

**Core Rule:** NEVER present a newly created or visually upgraded horror Short to the user until it passes the **Dual Blind Critic Panel**. Self-review by the Creator is inherently biased — real defects (floating props, blocky UI, truncated text, stiff silhouettes, muddy lighting, flat pacing) must be caught by **isolated fresh eyes** that know nothing about how the episode was built.

## Mandatory Pass Bar (Ruthless Gate)
- **Panel:** 2 independent, freshly spawned read-only Critics running in parallel each round:
  1. **`blind-visual-critic`** (Visual Art Director) — inspects ONLY the rendered 18-beat high-res contact sheets (`sheet1.png`, `sheet2.png`). See [references/visual_art_director_rubric.md](./references/visual_art_director_rubric.md).
  2. **`blind-viewer-critic`** (Ruthless First-Time Viewer) — watches ONLY the full exported `.mp4` (`full_60s.mp4`). See [references/first_time_viewer_rubric.md](./references/first_time_viewer_rubric.md).
- **Strict Blindness Protocol (Zero Bias):**
  - Spawn a **brand-new subagent conversation** on every round (`invoke_subagent`, NEVER reuse a Critic from Round 1 for Round 2 so it cannot anchor on its own prior approval!).
  - Give Critics **ONLY** the absolute paths to the rendered PNG contact sheets / MP4 video — **NEVER** show them source code, git diffs, our chat history, or what the Creator is proud of.
  - Explicitly forbid reading any `.js`, `.py`, `.json`, or `.md` workspace files.
- **Pass Criteria:**
  - `CRITICAL` defects = **`0`**
  - `MAJOR` defects = **`0`**
  - BOTH Critics return `verdict: "PASS"` with `overallScore >= 8.5` (out of `10.0`).
- **Auto-Fix Cap:** Up to **3 auto-fix rounds** per episode. If Round 3 still has unresolved defects, show the remaining tickets transparently to the user for a decision.

## End-to-End Execution Protocol

### Step 1 — Capture Real Rendered Evidence
1. Ensure `py build.py` passes cleanly (`node --check` on all JS modules + fresh `index.html`).
2. Start a temporary local static HTTP server serving `index.html` and use the `browser` subagent to:
   - Load the target story & episode in its intended render mode (`2D Flat-Vector` + `Minimal HUD` + `Pro Audio Mix`).
   - Click **`🎞 Export Critic Sheets (18 Beats)`** (`#btnExportCriticSheets`) → downloads `<story>_ep<N>_critic_sheet1.png` (Beats 1–9) & `sheet2.png` (Beats 10–18).
   - Click **`⬇ Export Stitched 60s Episode (.mp4)`** (`#btnExportFull`) → downloads `<story>_ep<N>_full_60s.mp4`.
3. Copy those 3 rendered files into `<Artifact Directory>/scratch/critic_r<round>/` so they are clean, immutable round snapshots.

### Step 2 — Launch the Dual Blind Critic Panel (In Parallel)
Define (once per conversation via `define_subagent`, `EnableWriteTools: false`) and invoke **both** critics simultaneously:
- **`blind-visual-critic`**: Prompt with the rubric from [references/visual_art_director_rubric.md](./references/visual_art_director_rubric.md) + ONLY the paths to `sheet1.png` and `sheet2.png`.
- **`blind-viewer-critic`**: Prompt with the rubric from [references/first_time_viewer_rubric.md](./references/first_time_viewer_rubric.md) + ONLY the path to `full_60s.mp4`.

Both MUST return strict structured JSON:
```json
{
  "criticRole": "visual_art_director",
  "overallScore": 7.6,
  "verdict": "FAIL",
  "categoryScores": {
    "grounding_perspective": 6.5,
    "prop_ui_craft": 7.0,
    "character_quality": 8.0,
    "safe_zone_captions": 9.0,
    "visual_variety": 8.0,
    "atmosphere_lighting": 8.5
  },
  "defects": [
    {
      "severity": "MAJOR",
      "timestampSec": 22.5,
      "beatId": "lb14_ep1_c3_b1",
      "category": "grounding_perspective",
      "whatIsWrong": "Left cardboard box hovers above the floor-wall seam with no contact shadow.",
      "viewerImpact": "Looks cheap/broken and pulls viewer out of the horror tension.",
      "concreteFix": "Seat box flush on the concrete floor plane below the baseboard with a dark contact shadow."
    }
  ]
}
```

### Step 3 — Creator Auto-Fix & Re-Verify Loop
1. Merge all `CRITICAL` and `MAJOR` defects from both Critics into one prioritized fix list (also opportunistically fix quick `MINOR` wins).
2. Fix the root causes in `src/art_scenes*.js`, `src/art_characters.js`, `src/hud_postfx.js`, `src/audio.js`, or the episode JSON/director files.
3. Rebuild via `py build.py`, re-export fresh `sheet1.png`, `sheet2.png`, and `full_60s.mp4` into `scratch/critic_r<round+1>/`, and invoke **two brand-new fresh Blind Critics**!
4. Repeat until **BOTH** critics return `verdict: "PASS"` (`0 CRITICAL`, `0 MAJOR`, `overallScore >= 8.5`) or Round 3 completes.

### Step 4 — User Delivery Report
Only AFTER passing the gate (and stopping the temporary QA server):
- Present the finished episode to the user along with a concise **"What the Blind Critics Caught & Fixed"** table (Round 1 scores → defects caught → fixes applied → Final Pass scores).
- Record any recurring craft defects via `record_learning.py` so future episodes avoid them automatically!
