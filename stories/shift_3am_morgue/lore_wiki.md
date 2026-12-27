# Episode 3 Lore Wiki — YOUR 3 A.M. SHIFT: NIGHT MORGUE × DOOR UNLOCKS FROM OUTSIDE

- **Series:** YOUR 3 A.M. SHIFT (`storyId: "shift3am"`, Episode 3)
- **Combo Spin:** `NIGHT MORGUE` × `DOOR UNLOCKS FROM OUTSIDE`
- **Brand:** `@BehindTheLatch`
- **Studio Engine:** v8.1 Dual-Reel Casino Roulette × Photoreal A24 Hybrid + Dedicated Audio Directors (`08A` Ambience + `08B` Motivated Foley) + Expressive ElevenLabs Narration (`Style 0.72 / Stability 0.26 / Speed 1.10`)
- **Runtime:** ~45.5s (`16` beats across `5` clips, `109` words, `2.63s` non-dilemma cut cadence)

## Core Grounded Paradox (2 Crystal-Clear Clues)
1. **Clue 1 (`mg_b04`–`mg_b05`):** The basement cold-storage morgue (`UNIT B2`) is sealed behind a mag-locked teal-steel door with only **two active RFID badges** on shift (yours + Night Guard R. Miller, Badge `#0204`). At 3:01 A.M., the outer corridor reader beeps green for **Badge `#0204`**.
2. **False Relief Dip (`mg_b06`):** Looking through the diamond wired-glass slit shows an empty flickering white-tiled basement ramp — you assume Guard Miller started his rounds early.
3. **Clue 2 (`mg_b07`–`mg_b08`):** Checking tonight's cold-storage intake log on the stainless desk reveals `BAY 03 · MILLER, R. · #0204 · 01:15`. The frosted metal tag clipped to **Drawer 03** confirms it: **Miller has been inside Drawer 03 since 1:15 A.M.**
4. **Escalation & Reveal (`mg_b09`–`mg_b14b`):** Heavy boots echo down the ramp; the inner door RFID scanner flips green (`MAG-LOCK OFF · #0204`); a pale, gaunt stranger in an oversized dark navy security jacket presses Miller's cracked blue ID badge against the wired glass; the brushed-steel lever pushes down `36°`; the heavy steel door groans wide into cold mist; and from the open threshold he speaks softly: *"Miller didn't need his badge."*

## Balanced 50/50 Survival Dilemma (`mg_b15`, 5-Second Countdown)
Both escape options are visually foreshadowed in `mg_b12` (`shift_morgue_vault_escape`):
- **Option A (`lock`): HIDE IN DRAWER 04** — *Risk:* `LOCKS FROM OUTSIDE` · `-4°C NO HANDLE`
- **Option B (`door`): BOLT FOR ELEVATOR** — *Risk:* `18 SEC WAIT TIME` · `HE BLOCKS DOOR`

## Visual & Continuity Locks (12 Bespoke Plates)
- Palette: Sterile icy stainless cyan (`#bae6fd`) + cold weathered basement tile + dark muted teal-steel door + glowing crimson caged emergency bulkhead lamp (`#ef4444`) + emerald RFID unlock LED (`#34d399`).
- Pixel-locked continuity chain 1 (`morgue_hall_window` → `morgue_hall_steps` → `morgue_glass_face`): identical dark-framed vertical diamond wired-glass window slit & white-tiled basement ramp.
- Pixel-locked continuity chain 2 (`morgue_door_closed` → `morgue_door_ajar` → `morgue_door_open`): identical teal-steel door, crimson caged bulkhead lamp, black right-wall RFID box (red → emerald green), and identical pale gaunt stranger in oversized navy security jacket holding Miller's cracked blue badge.
- Mechanical 30fps lever rotation (`morgue_handle_bg` + `morgue_handle_lever` cropped RGBA): real brushed-steel lever rotating `0° → -36°` around rosette spindle `(u=0.74603, v=0.50149)`.
- Zero gore, zero blood, 100% platform-safe psychological dread.
