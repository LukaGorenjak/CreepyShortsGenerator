# 3-Pass Script Doctor Report — `YOUR 3 A.M. SHIFT` Ep 2 (`24H GAS STATION × SOMEONE ALREADY INSIDE`)

## Pass 1 — `0–3.5s` Hook & Micro-Loop Retention Audit
- **0.0–3.4s Dual-Reel Roulette:** Tightened to `1.7s + 1.7s = 3.4s` total (`shift_roulette_spin` Spin 1 → `24H GAS STATION`, Spin 2 → `SOMEONE INSIDE`, ALL 7×4 photoreal cards live with visible dimmed flanking cards + consistent `@BEHINDTHELATCH` footer). Live rain-slick gas station footage hits at **`3.4s`**, well inside scroll-stop patience.
- **Micro-Loop Rhythm (flip every `~6–8s`):**
  - `3.4s`: You lock the front doors at 3 A.M. (relatable night-shift anchor).
  - `8.6s`: **Clue #1** — Overhead door counter blinks `IN: 04 / OUT: 03 → INSIDE: 1`.
  - `14.0s`: **False Relief Dip** — You check the empty aisles & humming beverage coolers (`AISLES: EMPTY`).
  - `16.6s`: **Micro-Flip** — Motion chime rings *behind* you (`store_chime`) → CRT monitor flashes **`CAM 4 STOCKROOM: MOTION`**.
  - `24.8s`: **Clue #2 Dread Spike** — `silence_vacuum` on full-screen `CAM 4` revealing the drenched raincoat man staring straight up into the ceiling camera, followed by his wet palm on the frosted cooler glass.
  - `33.0s`: **Payoff Twist** — Steel stockroom handle turns slowly, door swings open, and he delivers the 6-word gut-punch tying back to `0:04`: *"Thanks for locking the front door."*
  - `37.7s–43.7s`: 5-second `A`/`B` survival vote (`SPRINT TO FRONT` vs `LOCK IN BOOTH`) with exact `5..0` ticks + booming `0` slam.

## Pass 2 — 2-Clue Clarity, Subtext & Staccato Word-Trim Audit
- **Total Words:** **`106 words`** across `16` beats (`maxWords = 8`, well under the `<= 11` Schema `v4.0` ceiling and engineered so native `1.0x` ElevenLabs voiceover lands cleanly at **`~46–52s`** with zero 90-second bloat!).
- **Subtext & Cliché Audit:** Zero banned AI horror phrases (*"shadows creeping"*, *"chills down your spine"*, *"dark figure in the corner"*). The single antagonist line (*"Thanks for locking the front door."*) passes the Said/Unsaid/Unsayable test — hyper-polite gratitude concealing the horrifying realization that you trapped yourself inside with him.

## Pass 3 — Fairness, Continuity & Audio-Swap Audit
- **Logic Tightness:** Unlike an unexplained lock failure, the threat is 100% physically grounded: the intruder entered at 1:00 A.M. (explaining `IN: 04 / OUT: 03`), hid inside the backroom walk-in cooler (which has no outside exit), and waited until the clerk engaged the 3:00 A.M. front night-lock.
- **Visual Continuity:** Every prop and threshold is continuity-locked via direct reference image edits (`gas_cooler_wall → gas_cooler_hand`; `gas_staff_door_closed → gas_staff_door_ajar → gas_staff_door_open`; `gas_cam4_figure → gas_staff_door_open`).
- **A vs B Comment-War Fairness:** Both `A: SPRINT TO FRONT` (`MAG-LOCK ON` / `PASSES AISLE 4`) and `B: LOCK IN BOOTH` (`ZERO BACK EXIT` / `3 HRS TIL 6 AM`) carry immediate, believable survival stakes.
- **Audio Swap Readiness:** Clean per-beat SFX table exported to `episodes/shift3am_ep2_sfx_cues.json` + modular gas-station ambient bed in `src/audio.js`.
