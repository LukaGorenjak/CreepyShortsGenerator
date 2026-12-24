# Viral Modern Short-Form Horror Arc DNA (`v6.0` Empirical Teardown)

> Extracted directly from 5 uploaded viral TikTok / Instagram Reels reference clips (`63s–90s`, analyzed frame-by-frame + audio/transcript on `2026-12-24`). Used as the empirical foundation for **Behind The Latch v6.0** (`Schema v4.0`).

---

## 1. Empirical Reference Benchmark Table

| # | Reference Archetype | Length | Detected Hard Cuts | Avg Shot | `0–4s` Opening Hook | Core Deduction / Engine | Ending Engine |
|---|---|---|---|---|---|---|---|
| **Ref 1** | *Night Bus 2:14 AM* | `75.0s` | Continuous multi-angle motion | `~2.4s` visual shifts | Sleeping → snaps awake at `2:14 AM`, route sign scrambles to `NOT IN SERVICE` | **3-Rule Contradiction:** *"Only get off where the light is on"* → Best friend knocks at a pitch-dark stop begging to escape; sleeping woman wakes to stop you | **`dilemma_ab`** — 5s split-screen countdown (`A: GET OFF` vs `B: STAY ON` — *"Comment A or B"*) |
| **Ref 2** | *Household Alert 7:04 PM* | `63.3s` | `24` cuts | **`2.64s`** | All 3 phones blare simultaneously: *"HOUSEHOLD ALERT. COUNT YOUR FAMILY. DO IT QUIETLY."* | **Live Counter + Logic Trap:** `IN THE HOUSE: 3` / `COATS: 2` → *"You only have ONE parent."* Implanted memories + neither knows your real name | **`dilemma_ab`** — 10s countdown (`MOM ["RUN"]` vs `DAD ["STAY"]` — *"Comment MOM or DAD"*) |
| **Ref 3** | *Who's Driving? 2:00 AM* | `90.0s` | Continuous smooth cuts | `~2.6s` visual shifts | **Cold Paradox:** *"My dad was driving me home at 2 AM… when I heard him snoring… in the back seat."* | **Double-Flip Impostor:** Clue #1 (`NO RING` on steering wheel) → Back-seat Dad wakes (*"Who's driving?"*) → Driver flips suspicion → Back-seat Dad smiles **`TOO WIDE`** | **`dilemma_ab`** — Visual clue recap (`NO RING` vs `TOO WIDE`) + binary choice (`1: STAY` vs `2: RUN`) |
| **Ref 4** | *4:04 AM Under Bed* | `72.2s` | `37` cuts | **`1.95s`** | **Visual Shock at `0:00`:** *"There's a man under the bed with you… and his mama just found you both."* (Horror face fills frame 1!) | **Action + PiP Inset Cards:** `HER GRIP: LOCKED → FREE`, `HOLD 3 SEC = 911`, `11 NIGHTS` photo wall, 3rd smaller mattress → False Relief (new apartment, 2 weeks pass) | **`twist_sting`** — Complete standalone dread sting (`4:04 AM` — *"someone is humming ABOVE YOU"*) |
| **Ref 5** | *Radium Girls 1917* | `67.1s` | `35` cuts | **`1.92s`** | *"In the 1920s, factory girls glowed in the dark. It was killing them."* (X-ray skull flash at `0:03`!) | **Visual Change Every `1.8s`:** Ultra-short `3–6 word` captions, clean explanatory cutaways (`Ca Ca Ca Ra`), zero dead air | **`twist_sting`** — Complete standalone haunting line (*"Her bones are still radioactive."*) |

---

## 2. The 5 Structural Laws of Modern Short-Form Horror (`v6.0`)

### Law 1 — Kill `0–8s` Setup Completely (`0–3.5s` Cold Paradox / Shock Gate)
- **Failure pattern (old):** *"10:44 p.m. Store shutters slam shut… Emergency strips flicker amber. Your coat hangs on hook six."* (Viewers swipe before the threat exists.)
- **Winning pattern (`v6.0`):** Frame `0.0s` lands **mid-paradox, mid-alarm, or face-to-face with the threat**, accompanied by an instant acoustic punch (`cold_open_boom` / `alert_siren`) and chamfered `cold_open_hook` kicker badge.
- Examples:
  - *"Your partner is banging on your front door at 1:42 a.m. …Right as they call you from the car."*
  - *"There's a man under the bed with you… and his mama just found you both."*

### Law 2 — Primal Human Clarity (1 Fear + Max 2 Trackable Clues)
- Viewers scrolling on mobile at 11 p.m. need to grasp the threat in **2 seconds with zero mental math**:
  - `3 people / 2 coats` (Ref 2)
  - `Snoring in the back seat / no ring` (Ref 3)
  - `Dry coat in pouring rain / knew the hallway light went out` (Pilot: *The Front Door 1:42 A.M.*)
- Avoid sprawling multi-gadget hardware chains (PIR sensor → Wi-Fi chime → RFID tag → fire shutter override → closing log) inside a single 60s slot.

### Law 3 — Staccato `3–9 Word` Beats + Zero Dead-Air Gaps + `1.5–2.5s` Visual Shifts
- **Nominal Runtime:** **`45–75s`** standalone complete video (target sweet spot: `58–70s`).
- **Word Budget:** `100–175` total spoken words (target `125–155`); **max `11` words per beat** (aim for `4–9`).
- **Snappy Voice Pacing (`pacingMode: "snappy"`):** Lock native `1.0x` ElevenLabs pitch (no speed-up distortion), and fit each spoken beat to **`voiceDur + 0.09s`** (hard floor `0.85s`) — **never** pad short punch lines out to `3.3s` of dead air.
- **Visual Cut Cadence:** Use sequential `beat.shots[]` sub-beat camera cuts so visual framing changes every **`1.5–2.5s`** (hard ceiling: `<= 2.7s` average shot duration).

### Law 4 — Diegetic Visual Storytelling HUD (Mute-Readable)
Carry clue tracking right on screen so even muted scrollers understand every turn instantly (all strictly inside YT Shorts / TikTok safe zone `x: 48..888, y: 288..1248`):
- **Live Mystery Counters (`hudCounters`):** Compact top-left obsidian card rows underneath the red clock (e.g., `KEYS: 1`, `VOICES: 2`).
- **Top-Right Threat Pill (`hudRightBadge`):** Compact status badge (`DEADBOLT: TURNING`, `RAIN: HEAVY`).
- **PiP Action Inset Cards (`pip_action_card`):** Framed zoom box with mini-visual + status progress bar (`DOOR LOCK: TURNING`, `SIGNAL: 0 BARS`).
- **Kinetic Evidence Stamps (`evidence_stamp`):** Slammed tilted stamp reinforcing clues (`COAT: DRY`, `DODGED`, `KNEW THE LIGHT`, `FAKE`).
- **Comic-Noir Speech Bubbles (`speech_bubble`):** Instant mute-readable spoken lines for short urgent dialogue.
- **Punch Pop Captions (`captionMode: "punch"`):** `2–3` words per pop burst, `70px` bold condensed sans, `1.07×` active-word pop scale.

### Law 5 — Two Proven Ending Engines (Retire Passive *"Part 2 on Profile"*)
1. **Engine A — `dilemma_ab` (Impossible 50/50 Deduction Dilemma · Refs 1–3):**
   - End on a **`5–7s` split-screen countdown ring (`6..0`)** pitting **`A` (cyan)** against **`B` (crimson)**, each displaying 2 crisp visual evidence pills recapping the clues, plus pulsing **`COMMENT A OR B`** CTA.
   - Make **BOTH** sides genuinely suspicious so viewers argue in comments and rewatch to check the clues! Optional Part 2 *only* if Part 1 performs strongly.
2. **Engine B — `twist_sting` (Complete Standalone + Chilling Sting · Refs 4–5):**
   - Deliver a full emotional arc (hook → escalation → brief False Relief → brutal final 4-second recontextualization or haunting line) with **zero cliffhanger homework**.

---

## 3. POV & Rules Policy (`v6.0`)
- **Flexible POV per premise:**
  - Use **2nd-person (`"You..."`)** for immediate trap/dilemma immediacy (Refs 1, 2, 4).
  - Use **1st-person (`"I..."`)** for chilling memory/paradox confessions (Ref 3).
- **Optional Rules / Alerts:** Never force `RULE 1 / 2 / 3` banners into every story. Introduce in-world rules or phone alerts *only* when they sharpen a concrete deduction trap (if numbered, still count forward `Rule 1 → Rule 2 → Rule 3` per `v1.25`).
