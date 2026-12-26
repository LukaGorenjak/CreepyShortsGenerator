---
name: horror-story-director
description: >-
  Specialized Story Director skill (v2.0 / Studio v6.0) for crafting original, high-retention
  45-75s standalone survival-horror Shorts using Cold Paradox 0-3.5s hooks, primal 2-clue
  mysteries, staccato 3-9 word punch pacing, diegetic HUD storytelling, and dual ending engines
  (Impossible 50/50 A/B Countdown Dilemmas or Complete Twist Stings). Also supports optional
  3-part serialized cliffhanger sequel arcs. Use whenever brainstorming, outlining, writing, or
  revising horror Shorts stories before compiling them into studio JSON.
---

# Horror Story Director (v2.0 — Modern 45–75s Cold-Paradox & Micro-Loop Craft)

Turns a rough horror seed into a **razor-sharp, high-retention `45–75s` standalone vertical horror Short** built directly from our 5-video viral teardown ([Viral Modern Arc DNA](./references/viral_modern_arc_dna.md)). Every story stops the scroll in **`0–3.5s`** with a Cold Paradox or visual shock, chains micro-loops with `1.5–2.5s` visual cuts, tracks at most **2 crystal-clear visual clues**, and ends on either an **Impossible 50/50 A/B Countdown Dilemma (`dilemma_ab`)** or a **Complete Twist Sting (`twist_sting`)**.

> **Alternate Viral Format (`v7.0` — Dual-Reel Roulette + Cinematic Plates):** For **`YOUR 3 A.M. SHIFT`** slot-machine combo Shorts (`@nullnuclear.de`-style `0–4.8s` dual-reel spin + dark photoreal animated plates), follow [Shift Roulette Playbook](./references/shift_roulette_playbook.md).
>
> **Optional Legacy / Sequel Mode:** If the user explicitly asks for a multi-part trilogy (or a winning `dilemma_ab` short warrants a Part 2 sequel), switch to [3-Part Serialized Cliffhanger Arc](./references/three_part_cliffhanger_arc.md).

## End-to-End Story Direction Workflow (`v6.0` Default — Standalone `45–75s`)

### Stage 1 — Verbalized Sampling Ideation (Kill AI Clichés First)
Read [Verbalized Sampling & Cliché Ban](./references/verbalized_sampling_cliche_ban.md) and [Viral Modern Arc DNA](./references/viral_modern_arc_dna.md).
- Generate **5 distinct low-probability premises (`p < 0.15`)** anchored in a **primal everyday fear** (front door, car ride, bed/closet, train car, phone call) with **1 impossible contradiction** understandable in 2 seconds.
- Audit every candidate against the **Banned AI Horror Cliché List** (zero *"shadows creeping"*, *"everything went dead silent"*, *"it was all a dream"*, *"dark figure in the corner"*).
- Reject over-complicated multi-gadget plots: max **2 concrete visual clues** per episode!

### Stage 2 — Architect the `45–75s` Cold-Paradox + Micro-Loop Arc
Choose **POV per premise** (`"You..."` 2nd-person for trap/dilemma immediacy OR `"I..."` 1st-person for paradox confessions) and **Ending Engine** (`dilemma_ab` or `twist_sting`). Introduce in-world rules/alerts *only* when they sharpen a deduction trap (never forced `RULE 1/2/3`; if numbered, always forward starting at `Rule 1` per `v1.25`).

Map across **4–6 thematic acts** totaling **`45–75s`** (`58–70s` sweet spot; **`100–175` total spoken words**, **`<= 11 words/beat`**, **`<= 2.6s` average shot cadence**):
1. **Act 1 (`0:00–0:07`) — Cold Paradox / Visual Shock Hook:**
   - **`0–3.5s` Hard Gate:** Beat 1 MUST hit immediately with an impossible contradiction, alarm, or face-to-face shock + `cold_open_boom` / `alert_siren` + chamfered `cold_open_hook` kicker badge. **ZERO** weather/lighting setup intros!
   - Establish live top-left `hudCounters` (`KEYS: 1`, `VOICES: 2`).
2. **Act 2 (`0:07–0:22`) — Clue #1 Plant & Escalation:**
   - Drop the first obvious visual contradiction and stamp it diegetically (`evidence_stamp`, e.g., `COAT: DRY`), using `speech_bubble` for short urgent lines so it reads on mute.
3. **Act 3 (`0:22–0:38`) — Mini-Test / Micro-Loop Flip:**
   - Protagonist asks a human test question or checks a second sensor (`pip_action_card` zoom inset). First suspect stumbles (`DODGED`) — viewer thinks they solved it (**False Relief Dip**).
4. **Act 4 (`0:38–0:54`) — Double-Flip / Clue #2 Reveal:**
   - Shatter certainty! The "safe" voice reveals impossible knowledge (`KNEW THE LIGHT`, `TOO WIDE`, 3rd mattress), flipping suspicion onto *both* sides with tight staccato beats (`3–7 words` each) and `beat.shots[]` sub-cuts every `1.5–2.2s`.
5. **Act 5 (`0:54–1:05+`) — Ending Engine:**
   - **`dilemma_ab` (Engine A):** Hold `5–7s` on `dilemma_countdown` (`6..0` crimson ring, side-by-side `A` cyan vs `B` crimson evidence cards, pulsing `COMMENT A OR B`). Both options MUST look defensible and terrifying!
   - **`twist_sting` (Engine B):** Deliver a sharp False Relief snap followed by a chilling 3–5s closing line / visual reveal (`black_snap`).

### Stage 3 — Write Subtext Dialogue & Diegetic Visual Storytelling
Read [Subtext Dialogue & Information Asymmetry](./references/subtext_dialogue_and_asymmetry.md).
- Apply **Said / Unsaid / Unsayable**: polite, affectionate, or calm surface phrasing hiding terrifying wrongness.
- Pass the **Cover-the-Names Test**: narrator, real voice, and impostor each have distinct rhythm.
- Respect hard `v6.0` platform limits: **`<= 11 words/beat`** (aim for `4–9`), **`speakerTag <= 14 chars`**, **100% mute-readable via HUD/stamps/bubbles**, **zero gore / zero weapons / zero self-harm**.

### Stage 4 — Continuity Lore Sheet & 3-Pass Script Doctor
Read [Critic & Continuity Revision Passes](./references/critic_and_continuity_passes.md).
1. Maintain `stories/<story_id>/lore_wiki.md` tracking exact timestamps, the 2 clues, visual props, live counters, and fairness balance for `A vs B` (or twist setup/payoff).
2. Run **3 Named Script-Doctor Passes** before handing off to `horror-shorts-producer` / `merge_directors.py`:
   - **Pass 1 — `0–3.5s` Hook & Micro-Loop Retention Audit** (would a half-asleep scroller freeze at `0.8s`? Does something flip every `7–10s`?)
   - **Pass 2 — 2-Clue Clarity, Subtext & Staccato Word-Trim Audit** (cut filler adjectives, trim every beat `<= 11` words, total `100–175` words)
   - **Pass 3 — Fairness / Continuity / Ending Punch Audit** (zero contradictions; for `dilemma_ab`, confirm *both* `A` and `B` have credible red flags so comment wars ignite!)
