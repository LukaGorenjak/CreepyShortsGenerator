# BAY 3 CAR WASH (3:14 A.M.) — Series Continuity & Lore Wiki

- **Channel Brand:** `@BehindTheLatch` (`#BehindTheLatch`)
- **Series ID:** `carwashbay3`
- **Format:** 3-Part Serialized Survival-Horror Shorts (`3 × 60s = 180s`, `6 × 10s` clips / `18` beats per part)
- **Default Engine:** `2D Flat-Vector` (`preferredRenderMode: "2d"`, `Minimal HUD: ON`)
- **Setting:** Automated 24-hour UK motorway petrol-station rollover car wash — **Bay 3**, `3:14 a.m. – 3:16 a.m.`

## Cast Bible
1. **NARRATOR (`narrator`)** — Calm, dry, close-mic UK late-night voice (`narrator_intimate` EQ, native `1.0x` pitch).
2. **OWEN (`owen`, protagonist)** — Late 20s, dark charcoal hooded parka, ribbed knit beanie, driving a dark silver hatchback. Uses the **v4.9 Graphic-Novel Protagonist Rig** (`drawProtagonistCrouch`, `drawProtagonistHead`, `drawProtagonistTorsoBust`, `drawArticulatedHand`).
3. **THE ATTENDANT (`attendant`, antagonist)** — Tall, gaunt night-shift wash attendant in a soaked **yellow hi-vis raincoat** over dark trenchcoat, black rubber gloves, carrying a long-handled windscreen squeegee and Owen's stolen spare key fob (with faded blue gym tag).
   - **Slow-Reveal Lock (`v1.23`):** Face is **NEVER shown in Part 1 or Part 2** (shrouded behind foam, yellow collar, wet glass, and gloved hands). Revealed ONLY in Part 3 via **3 physical squeegee wipes** across the foaming side window (`wipeStage: 0 -> 1 [eyes_only] -> 2 [half_shadow] -> 3 [full_grin]`).
   - **Voice Discipline:** Speaks **ONE polite 5-word line** in the entire 3-minute series over the car's Bluetooth speakers in Part 3 (`"Owen. Your boot is open."`, `letterbox_hush` EQ + `hush_drop`).

## Continuity & Planted Visual Breadcrumbs
| Timestamp | Planted Detail | Payoff |
| :--- | :--- | :--- |
| Part 1 · `0:08` (`c1_b3`) | Dashboard warning shows `REAR BOOT: AJAR` in small amber font beneath `SECOND VEHICLE DETECTED` | Part 2 climax (`0:55`): rear boot pops open 3 inches; Part 3 climax: gloved hand reaches over back seat from inside boot |
| Part 1 · `0:35` (`c4_b2`) | Brief foam-wiped strip shows yellow hi-vis cuff holding a rubber squeegee (`2.4 m`) | Part 1 cliffhanger (`0:52`) & Part 3 slow-reveal squeegee strokes |
| Part 2 · `0:35` (`c4_b2`) | Attendant's yellow cuff holds a car key fob with a **blue gym tag** | Part 2 (`0:42`): central locks chirp open remotely (`CAR LOCKS: UNLOCKED`) |
| Part 1 · `0:20` (`c3_b1`) | **`RULE 2: STAY INSIDE. DO NOT EXIT VEHICLE.`** | Following the safety rule keeps Owen trapped inside the cabin while the shutters seal both ends |

## Monotonic Wash-Stage & Distance Continuity
- **Part 1 (`3:14 A.M.`):** Stage `1/6 PRE-WASH` → `2/6 FOAM` → `3/6 BRUSHES` | Distance: `4.2 m` → `2.4 m` → `AT DRIVER GLASS` (hazards blink on).
- **Part 2 (`3:15 A.M.`):** Stage `4/6 RINSE` | Distance: retreats to `3.8 m` (False Relief #1) → front shutter lifts 6 in & jams (False Relief #2) → remote key fob unlocks central locks → **rear boot unlatches 3 inches**.
- **Part 3 (`3:16 A.M.`):** Stage `5/6 WAX` → `6/6 DRY (00:18)` | Blowers cut out (`silence_vacuum`) → **3 physical squeegee wipes** widen clear strip across side glass (`eyes_only` → `half_shadow` → `full_grin`) → Bluetooth speaker whisper (*"Owen. Your boot is open."*) → wordless rapid-cut climax (`black_snap`).
