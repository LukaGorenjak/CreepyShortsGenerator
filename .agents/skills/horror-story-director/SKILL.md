---
name: horror-story-director
description: >-
  Specialized Story Director skill for crafting original, adrenaline-filled, genuinely creepy
  3-part (~3-minute: 3 × 60s) serialized survival-horror Shorts series with cliffhanger act-outs.
  Combines Verbalized Sampling anti-cliché ideation, suspense-by-delay & value turns, False Relief
  Dips, information asymmetry, polite/subtext maniac dialogue, per-series continuity wikis, and a
  3-pass Script Doctor workflow. Use whenever brainstorming, outlining, writing, or revising horror
  Shorts stories before compiling them into studio JSON.
---

# Horror Story Director (3-Part × 60s Serialized Cliffhanger Craft)

Turns a rough horror seed into a tight, suffocating, adrenaline-filled **3-part (~3-minute) serialized horror Shorts series** where every 60-second part lands a killer cliffhanger and Part 3 delivers a recontextualization twist (or seamless loop). Tension is allowed to **breathe** through dread, delay, and uncanny mundane details — never hollow nonstop chaos every 10 seconds.

## End-to-End Story Direction Workflow

### Stage 1 — Verbalized Sampling Ideation (Kill AI Clichés First)
Read [Verbalized Sampling & Cliché Ban](./references/verbalized_sampling_cliche_ban.md).
- NEVER take the first obvious horror idea. Generate **5 distinct low-probability premises (`p < 0.15`)** anchored in a hyper-specific mundane setting, timestamp, and weird physical rule or bureaucratic/domestic anomaly.
- Audit every candidate against the **Banned AI Horror Cliché List** (no *"shadows creeping"*, *"everything went dead silent"*, *"it was all a dream"*, *"a dark figure in the corner"*).
- Select the most original, unsettling premise with the sharpest **built-in dilemma** (`What would YOU do?`).

### Stage 2 — Architect the 3-Part (~3-Minute) Cliffhanger Arc
Read [3-Part Serialized Cliffhanger Arc](./references/three_part_cliffhanger_arc.md).
Map the entire 3-minute story across **3 × 60-second parts** (`6 × 10s` clips each, `18` beats/part):
- **Part 1 (0:00–1:00) — Hook, Spatial Countdown & First Breach:**
  - *Enter late, leave early:* Drop mid-anomaly at `0–3s` (zero backstory; open on an immediate spatial threat + delayed turn like *"...Yet."*).
  - Quantify **Spatial Countdown Math** (`32 doors → Floor 5 / 2.7 m → door crack → chain`) so the viewer feels the margin physically shrinking.
  - Build dread via **suspense-by-delay** and **precise physical props**, introduce **1 sharp in-media-res rule** (e.g., `Rule 4: Not a sound` — or `Rule 1` + `Rule 2`), let tension breathe with intentional `silence_vacuum` / `dreadHold` beats, and snap-cut on a **high-stakes Cliffhanger #1** (unresolved physical reveal).
- **Part 2 (1:00–2:00) — Escalation, False Relief Dips & Mundane Tech Betrayal:**
  - Pick up cleanly from Cliffhanger #1 (`0–3s` immediate consequence).
  - Stack **2–3 False Relief Dips** (brief 2–5s windows where hope/escape genuinely seems to work — footprints stop, dead phone boots to `3%`, footsteps freeze for 10s — then rip it away).
  - Trigger betrayal via **Mundane Tech / Everyday Friction** (e.g., gig-app support call overriding `999` and buzzing *once* on floorboards) rather than making the protagonist act stupid.
  - Invert or weaponize the rule (e.g., normal neighbors snore/watch TV, so unnatural stillness marks you) and snap-cut on **Cliffhanger #2** (point of no return).
- **Part 3 (2:00–3:00) — Full Inversion, 1-Line Polite Reveal & Wordless Kinetic Climax:**
  - Compress sentence cadence (**staccato rhythm**: `11 words → 7 words → 3 words`) as panic peaks.
  - Withhold the antagonist's voice for a **single ≤6-word hushed, polite personal reveal** (*"Reece. You forgot your bag."*), then drop narration completely for a **4–5s wordless rapid-cut kinetic hard-cut climax** (`wordless: true`, `audioMode: "hard_cut_end"`) — OR deliver a **Recontextualization Twist** in the final 6 seconds that flips Part 1, Beat 1 into a `black_snap` or grammatical seamless `loop`.

### Stage 3 — Write Subtext Dialogue & Information Asymmetry
Read [Subtext Dialogue & Information Asymmetry](./references/subtext_dialogue_and_asymmetry.md).
- Apply **Said / Unsaid / Unsayable**: make antagonists polite, helpful, bureaucratic, or eerily calm on the surface while the subtext is terrifying. Zero on-the-nose threats.
- Pass the **Cover-the-Names Test**: every speaker (`NARRATOR`, `MANIAC`, `OPERATOR`) has an unmistakable cadence without speaker tags.
- Plant at least **2–3 Silent Visual Breadcrumbs / Information Asymmetry beats per part** — un-narrated clues planted **10–30s before payoff** (e.g., ripped sleeve, order number, antagonist carrying the victim's named bag before speaking their name) to reward rewatches and spark comment debate.
- Respect hard platform limits: **`≤ 14 words/beat`** (except `wordless: true` kinetic climax beats), **`speakerTag ≤ 14 chars`**, **zero gore / zero self-harm**.

### Stage 4 — Continuity Lore Sheet & 3-Pass Script Doctor
Read [Critic & Continuity Revision Passes](./references/critic_and_continuity_passes.md).
1. Maintain a compact **Series Lore & Continuity Sheet** (`stories/<story_id>/lore_wiki.md`) tracking exact timestamps, planted props, rules introduced/broken, character states, and open mysteries across Parts 1 → 2 → 3.
2. NEVER ship a first draft. Run **3 Named Script-Doctor Passes** before handing off to `horror-shorts-producer` / `directors/04_script_director.md`:
   - **Pass 1 — Tension, Value Turns & Delay Audit** (verify each part flips emotional charge and lets key dread moments linger before snapping)
   - **Pass 2 — Subtext, Cliché Kill & Staccato Rhythm Audit** (cut flat exposition, sharpen uncanny phrasing, tighten escalation sentences)
   - **Pass 3 — Multi-Part Continuity & Cliffhanger Snap Audit** (verify zero contradictions across Parts 1–3 and razor-sharp Part 1/2/3 endings)
