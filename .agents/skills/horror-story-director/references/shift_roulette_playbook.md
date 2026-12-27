# `YOUR 3 A.M. SHIFT` — Dual-Reel Roulette Horror Playbook (`v7.0`)

> **Why a separate playbook?** Previous pure-vector narrative openings (`v4–v6`) struggled for cold-feed swipe retention on TikTok & Instagram Reels. This playbook codifies the **gamified dual-reel containment roulette + cinematic AI-plate hybrid** inspired by `@nullnuclear.de` (`328.9K` likes, `45.8K` shares, `31.2K` saves — **`14%` share-to-like ratio**).

---

## 1. Empirical Teardown — Why `@nullnuclear.de` Stops the Scroll
- **Creator observed:** `@nullnuclear.de` (`NULL Nuclear v2`, `HORRORLORE / ESCAPED.` Chupacabra clip — `328.9K` likes, `2,971` comments, `31.2K` bookmarks, `45.8K` shares).
- **Hook Architecture (`0.0–3.5s` — Containment Pod Roulette):**
  - Opens straight inside a dark, **red-lit underground monitoring room** lined with tall cylindrical/rectangular **glass containment pods** (`BUNYIP`, `BABA YAGA`, etc.) glowing with uppercase white sans-serif labels.
  - A thin **bright yellow vertical selector needle** (`#facc15`) with top & bottom inward-pointing yellow triangles locks the viewer's eyes dead-center as cards whip past and decelerate smoothly.
  - High-contrast **red/coral outlined uppercase typography** stamps the stakes (`HORRORLORE` top / `ESCAPED.` bottom) with zero setup monologue.
  - **Psychological trigger:** Hijacks CS:GO case-opening / slot-machine anticipation. Viewers literally *cannot* swipe away before seeing where the needle stops.
  - **Free comment bait:** Neighboring pods scrolling past (`NIGHT MORGUE`, `LIGHTHOUSE`, `SUBWAY CLEANER`) turn the comments into a free episode request engine (*"Do Night Morgue next!"*, *"Imagine getting Cell Tower + Power Out"*).
- **Payoff Cut (`4.0s+` — Dark Cinematic Horror Dramatization):**
  - Hard-cuts straight out of the lab into moody, grounded, photorealistic/cinematic horror scenes (NOT cartoon filler!) with vivid sensory detail (cracking wood, wet steel, amber radio glow, red flashlight beams, sunken eyes).
- **Share Trigger (`14%` Share-to-Like Ratio):**
  - Everyday shift work + hyper-specific dread makes viewers instantly DM coworkers & friends (*"bro this is literally your overnight shift"*).

---

## 2. `YOUR 3 A.M. SHIFT` Two-Reel Combo Blueprint (`42–52s`, `105–135` words)

| Act | Time Window | Scene / Visual | Pacing & Hook Function |
|---|---|---|---|
| **Spin 1 — JOB** | `0.0–2.5s` | `shift_roulette_spin` (`phase: "job"`, 7 Job pods) | Instant scroll-stop! Smooth `1.70s` cubic ease-out deceleration across `13` card strides past spring-flicking yellow casino pointer + addicting ivory/brass casino wheel peg ticks → locks at `1.70s` (`lockP=0.68`) with glossy casino lock chime + `0.80s` readable hold on **`FIRE WATCHTOWER`**. Corner HUD & captions hidden. |
| **Spin 2 — ANOMALY** | `2.5–5.0s` | `shift_roulette_spin` (`phase: "event"`, 4 Event pods) | Double dopamine hit! Decelerates `1.70s` to **`RADIO USES YOUR VOICE`** → casino lock chime + crimson lock-on sub-boom (`<=0.16` alpha flash!) + **`LOCKED IN.`** combo pill (`WATCHTOWER × RADIO VOICE`). |
| **Act 1 — Anchor & Clue #1** | `5.0–15.0s` | Hard cut to dark cinematic `9:16` plates (`ext`, `desk`, `radio`) | Establish height/isolation (`120 feet up`) + immediate paradox: your own voice transmits over Channel 4 while you haven't touched the mic. |
| **Act 2 — Escalation & Breadcrumb** | `15.0–25.5s` | `window`, `trapdoor`, `radio` (`signal_max` FX) | Show **Clue #1** (only one flashlight pinpoint / distant mist) and **Clue #2** (radio says *"check the floor hatch"* — and `SIGNAL: 5/5 · <20 FT`). |
| **Act 3 — False Relief → Gut Punch** | `25.5–42.5s` | `stairs`, `trapdoor_breach`, `eyes_slit` | Brief pause / check down the ladder → shadowy silhouette holding a walkie-talkie with glowing red LED → trapdoor slams violently with crimson light shafts → sunken eyes stare straight up through 2-inch gap. |
| **Act 4 — Survival Vote** | `42.5–48.5s` | `shift_dilemma_backdrop` + `dilemma_countdown` (`topLabel: "DO YOU SURVIVE YOUR SHIFT?"`) | 5-second crimson countdown (`A: HOLD THE HATCH` vs `B: CLIMB THE CATWALK`), both genuinely terrifying! CTA: **`COMMENT A OR B` / `SPIN NEXT SHIFT IN COMMENTS`**. |

### Combo Bank (`7 × 4 = 28` Reusable Episodes From 11 Shared Cards)
- **Reel 1 — `YOUR JOB` (`7` cards):**
  1. `FIRE WATCHTOWER`
  2. `24H GAS STATION`
  3. `LIGHTHOUSE`
  4. `NIGHT MORGUE`
  5. `HOTEL FRONT DESK`
  6. `CELL TOWER`
  7. `SUBWAY CLEANER`
- **Reel 2 — `WHAT GOES WRONG` (`4` cards):**
  1. `RADIO USES YOUR VOICE`
  2. `POWER OUT`
  3. `DOOR UNLOCKS OUTSIDE`
  4. `SOMEONE ALREADY INSIDE`

> **Production Velocity:** Once the 11 containment cards live in `src/art_images_shift.js`, every new episode only needs **6–8 new `9:16` dark cinematic story plates**, a `generate_directors.py` script (`~115` words, `<= 10` words/beat), and a `3:4` cover — zero roulette rebuilds required!

---

## 3. Visual, Typography & Safe-Zone Laws (`v7.0–v8.0`)
1. **ZERO Baked AI Text:** Never ask `generate_image` to bake labels inside roulette cards or story plates. Render ALL pod headers (`FIRE WATCHTOWER`, `NIGHT MORGUE`, etc.), top/bottom banners, `RX/TX` meters, signal bars, and countdown labels crisply via HTML5 Canvas (`Montserrat`/`Arial Black`, heavy outline).
2. **Dark A24 / Red-Lit Film Still Grading:** Deep obsidian `#05070e` shadows, high-contrast crimson `#ef4444` and warm tungsten amber `#f59e0b` practicals, wet steel / timber textures, zero gore, zero cheap neon gradients.
3. **Live Procedural Motion Over Every Plate (`30fps`):** Never show a frozen JPEG! Layer smooth camera zoom/pan, handheld breathing sway, impact shakes on knocks, drifting fog/mist bands, rising embers, rain streaks on glass, live VHF audio waveforms, blinking red aviation/radio LEDs, and oscillating under-crack light shafts.
4. **Universal Safe-Zone Discipline (`1080 × 1920`):**
   - Keep all roulette headers, lock banners, `dilemma_countdown` `topLabel`, HUD counters, and punch captions strictly inside **`x: 48..888, y: 288..1248`** (clear of TikTok/YouTube Shorts right rail & bottom caption bar).
   - Suppress corner HUD (`hideCornerHud: true`) and captions (`hideCaptions: true`) during the `0.0–5.0s` dual-reel roulette spin so nothing competes with the yellow selector pointer.
   - Cap all crimson lock-on / impact flashes to **`<= 0.16` alpha** (never blinding whiteouts).

---

## 4. Audio Design Spec (`v8.0.4`)
- **`roulette_spin_lock` / `roulette_spin_lock_dark` (`2.5s` each reel, `lockP=0.64`):** Schedules `11` warm hollow **bongo-drum hand-slap / wood-pop** hits synced 1:1 on `1 - (1 - u)^1.9` to every choice passing the spring-flicking yellow pointer (`0.0 .. 1.60s`, `375–480 Hz` relaxing membrane pitch-bend + `2.18×` hollow wood shell + `1.45 kHz` palm slap behind a `3600 Hz` LP bus — zero harsh plastic clicks or muddy whir), landing at `1.60s` (`lockP=0.64`) into a shimmering **metallic two-note `"ta-TING! / BLING!"` casino bell chime** (inharmonic `2.756×` bell partials + chorus shimmer; Spin 1: `A5 → E6`, Spin 2 ascending: `B5 → F#6`). Live beat duration (`remDur`) is always used when voices stretch beats.
- **`radio_squelch`:** Crisp `0.16s` VHF static burst (`1400 Hz` bandpass, `Q=2.2`) + `1180 Hz` tail click.
- **Location-Locked Ambience:** Continuous subtle night wind bed (filtered noise sweeping `220–420 Hz`, `0.036` gain) for high-altitude watchtower/cell-tower interiors.
- **Natural Voice Pacing (`v1.17` + `v6.0`):** ElevenLabs native `1.0x` pitch (zero pitch-shifting), `pacingMode: "snappy"` (`voiceDur + 0.09s`, floor `0.85s`).

---

## 5. Social Launch & Shareability Playbook (TikTok + Instagram Reels)
- **Cover Thumbnail (`v1.28`):** Native **`3:4` (`1080 × 1440` RGB PNG)** with `YOUR 3 A.M. SHIFT` badge + distressed location title + anomaly subtitle.
- **Caption Rule:** Open with the exact combo + `3:00 a.m.` hook, tag `#BehindTheLatch`, **NO `#shorts`**, **NO `#creepydilemmas`**.
- **Pinned Comment Formula (Double Engine):**
  1. Force `A` vs `B` argument (*"A — Hold the hatch OR B — Climb the catwalk?"*)
  2. Ask viewers to **spin the next shift** (*"Comment a JOB + WHAT GOES WRONG combo — most liked gets made next"*) + tag a friend who works night shift.
