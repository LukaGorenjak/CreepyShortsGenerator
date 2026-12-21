# FITTING ROOM 6 (10:44 P.M.) — 3-Part Series Continuity Lore Wiki

> **Channel Brand:** `@BehindTheLatch` (`#BehindTheLatch`) | **Series ID:** `fittingroom6` | **Format:** 3-Part Serialized Survival-Horror Shorts (`3 × 60s = 180s`, `6 × 10s` clips / `18` beats per part) | **Engine:** `2D Flat-Vector` (`preferredRenderMode: "2d"`, `Minimal HUD: ON`) | **Default Stalker Look:** `classic` (`😈 Classic Maniac`, switchable anytime live to `👁 Uncanny Unhuman`)

---

## 1. Premise & Geography
- **Location:** **Alder & Finch Department Store — Level 2 Womenswear** (`10:44 p.m. – 10:47 p.m.`).
- **Spatial Layout (`BOOTHS → SALES FLOOR → CASH DESK → FIRE EXIT`):**
  1. **Fitting Corridor:** Six numbered oak-louvered booths (`01` through `06`) facing a pale oak parquet corridor lit by warm amber emergency strips. Every booth door has an **11-inch bottom gap** above continuous floorboards and an exterior coin-slot privacy latch (`OCCUPIED` red / `VACANT` green).
  2. **Inside Booth 6:** Angled **3-way brass-framed tri-fold mirror** with vertical vanity tubes, grounded oak bench holding Hannah's laminated garment tag (`ITEMS: 3` → `ITEMS: 4` → `ITEMS: 0`), Brass Wall Hook **`6`** holding her **burgundy wool coat**, and overhead ceiling PIR motion sensor.
  3. **Level 2 Womenswear Sales Floor (`18 m` run to Fire Exit):** Darkened parquet floor lined with chrome garment racks and **four** pale featureless plaster mannequins on weighted chrome bases (quietly joined by a **5th figure** in Part 2!).
  4. **Unmanned Cash Desk (`4 m` from Fire Exit):** Grounded 2.5D dark oak checkout counter holding the **Alder & Finch Closing Terminal / CCTV Monitor**, magnetic tag detacher dock, green **`EXIT OVERRIDE`** button, and the Floorwalker's brass **`STAFF SHUTTER FOB`** (used as bait in Part 3).
  5. **Level 2 Fire Exit Gate (`0 m`):** Twin brushed-chrome **EAS Anti-Theft Security Pedestals** flanking a heavy corrugated **steel fire shutter** opening onto cold rainy street pavement.

---

## 2. Characters & Voice Signatures
- **NARRATOR (`narrator`):** Dry, close-mic UK late-night survival narrator (`narrator_intimate` EQ, native `1.0x` pitch, zero melodrama).
- **HANNAH (Protagonist):** Late 20s, dark charcoal ribbed turtleneck beneath structured dark-navy tailored jacket, dark denim jeans, laced white-soled trainers, straight shoulder-length **jet-black hair** across all angles (`drawHannahHead`, `drawHannahBust`, `drawHannahSeated`, `drawHannahRunningBack`, `drawHannahCrouchedCoat`, `drawHannahForegroundSilhouette`).
  - **Apparel Continuity:** Wears her **burgundy wool coat** from Part 2 Clip 1 (`10:45:03`) until Part 3 Clip 1 (`10:46:00`), when she rips it off and flings it over the Floorwalker's face so she runs **coatless** through the EAS gate!
- **THE FLOORWALKER (`floorwalker`, `speakerTag: "FLOORWALKER"`):**
  - Tailored dark-navy store blazer over crisp white dress shirt & dark silk tie, spotless white cotton inspection gloves, polished black leather brogues.
  - **Voice Restraint:** Hushed, overly polite British department-store floor-manager cadence (`letterbox_hush`, `speed: 0.88`). Speaks **EXACTLY ONE ≤6-word line per part**:
    - Part 1 (`0:52`): `"Did that coat fit, Hannah?"` *(5 words)*
    - Part 2 (`0:52`): `"Unpaid merchandise can't leave, Hannah."` *(5 words)*
    - Part 3 (`0:52`): `"All six booths accounted for, Hannah."` *(6 words)*
  - **Slow-Reveal Protocol (`v1.23`):** Face stays 100% hidden through Clips 1–5 of every part (only chrome coat-rail casters, brogues, white-gloved hands, or backlit silhouette). Revealed strictly in Clip 6 via graduated reveal (`eyes_only` / `half_shadow` → `full_grin`) honoring both `classic` and `uncanny` Stalker Looks live!

---

## 3. Reverse Survival Rule Countdown (Parts 1 → 2 → 3)
| Part | Rule | Exact Wording | Tactical Function & Inversion |
| :--- | :--- | :--- | :--- |
| Part 1 | **Rule 3** | `RULE 3: STAY STILL WHEN SENSORS ARM` | Freezes Hannah inside Booth 6 while he steals her coat from Hook 6 & slips Item #4 into her lining |
| Part 2 | **Rule 2** | `RULE 2: RETURN ALL TAGGED ITEMS` | Turns mundane retail EAS anti-theft pedestals into a shutter-locking trap via the planted RFID tag |
| Part 3 | **Rule 1** | `RULE 1: NEVER LEAVE A BOOTH UNLOCKED` | Reveals the chilling closing-count protocol: the store wasn't locked by accident at closing — he locked it at `22:44` (`10:44 p.m.`) the instant Booth 6 latched `OCCUPIED`! |

---

## 4. Planted Breadcrumbs, False Relief Dips & Cross-Part Payoffs
| Part & Time | Planted Element | Type | Payoff |
| :--- | :--- | :--- | :--- |
| **Pt 1 · `0:03`** | Burgundy coat on Brass Hook #6; bench tag reads `ITEMS: 3` | Silent Breadcrumb | Coat vanishes & tag flips to `ITEMS: 4` at `0:33`; returned over door at `0:46` |
| **Pt 1 · `0:37`** | Store Wi-Fi `999` call trips overhead Booth 6 Assistance Chime | Tech Betrayal #1 | Red beacon calls Floorwalker straight back to Booth 6 |
| **Pt 2 · `0:14`** | Four pale plaster mannequins line the sales floor aisle; far figure wears black brogues | Silent Breadcrumb | At `0:47`, Hannah hides behind them and realizes there are now **FIVE** figures |
| **Pt 2 · `0:20–0:33`** | **3-second** PIR `silence_vacuum` hold (`0:20`) → green `EXIT OVERRIDE` lifts fire shutter 2 ft to wet night street! | False Relief #1 & #2 | EAS anti-theft gate screams (`ALARM · ITEM #4`) and slams steel shutter back down |
| **Pt 2 · `0:37`** | Hannah rips open burgundy coat pocket: blinking grey **RFID Security Tag (`ITEM 4/4 · BOOTH 6`)** | Pt 1 Mystery Payoff | Explains *why* he took & returned her coat AND why her tag flipped from `3` to `4`! |
| **Pt 3 · `0:00–0:10`** | Hannah rips coat off, throws it over his head, runs **coatless** through EAS gates → **ZERO ALARM! Shutter rises 3 ft into rain!** | False Relief #3 | Solves *"why not drop the coat?"* — then a calm metallic **brass fob click** slams the shutter shut 6 inches from the street! |
| **Pt 3 · `0:23–0:44`** | Cash Desk Closing Log (`22:30 STORE CLOSED`, `22:44 STAFF FOB -> LOCKED SHUTTERS`, `22:46 OVERRIDE CANCELLED`, `BOOTH 01–05 LOGGED ✓`, `BOOTH 06: HANNAH · LOCKED`) + 6 coats on chrome rail (`NO STORE TAG / HANNAH / 10:44 P.M.`) | Recontextualization Twist | Flips Part 1 Beat 1 completely: she wasn't accidentally locked in after closing — **he locked the store specifically for Booth 6 (`22:44`)!** |
| **Pt 3 · `0:59`** | Final empty Booth 6 flash: overhead amber emergency strip light bookending Part 1, wall-mounted **`ALDER & FINCH · FLOOR STATUS: CUSTOMERS: 0`** LED counter, bare oak bench, burgundy coat neatly hung on Hook #6 | Loop-Echo Finale | Zero gore, haunting full-circle visual echo straight back to Part 1 Beat 1 (`black_snap`) |

---

## 5. Cross-Part State Tracker (Airtight Continuity)
| Part | Clock Window | Start State | End State | Ending Mode |
| :--- | :--- | :--- | :--- | :--- |
| **Part 1** (`GARMENT CHECK`) | `10:44:00–10:45:00` | Seated inside locked Booth 6 (`ITEMS: 3`, coat on Hook 6) | Booth 6 latch turned `VACANT`, door swinging open, coat draped over door, tag `ITEMS: 4` | `cliffhanger` (`black_snap`) |
| **Part 2** (`THE FOURTH ITEM`) | `10:45:00–10:46:00` | Shoves rolling coat rail into Floorwalker, grabs burgundy coat, flees onto Level 2 floor | Trapped at sealed EAS Exit Gate (`ITEM 4/4` RFID blinking in coat pocket), 5th "mannequin" turns its head, shutter slams, **`coat_yank_cliffhanger`** lapel grab + lunge | `cliffhanger` (`black_snap`) |
| **Part 3** (`CLOSING COUNT`) | `10:46:00–10:47:00` | Rips coat off into Floorwalker's face, runs coatless past Cash Desk toward street | Wrist clamp -> yank free, Floorwalker lifts brass fob & clicks banker's lamp out via pull-chain -> upside-down eyes slide under desk -> pure silence vacuum (`"Not a single sound."`) -> `"All six booths accounted for, Hannah."` -> lunge -> red latch lock -> `CLOSING COUNT COMPLETE 6 / 6` -> empty Booth 6 (`CUSTOMERS: 0` LED, bare bench, coat on Hook 6) | `cliffhanger` (`black_snap` loop-echo) |
