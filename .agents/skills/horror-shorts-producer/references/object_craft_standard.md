# 5-Part Illustrated Object Craft Standard (2D Flat-Vector Horror)

Every physical object rendered on the `1080×1920` Canvas MUST read unmistakably in **< 0.5 seconds on a mobile screen** without relying on text labels. Never ship primitive placeholder shapes (plain boxes, ellipses, or bare strokes with a word printed on top).

## The 5 Mandatory Craft Pillars

1. **Unmistakable Multi-Part Silhouette (Zero Primitive Placeholders)**
   - Construct every prop from its defining real-world silhouette parts:
     - **Shoes / Trainers:** sculpted upper + heel counter + tongue + chunky contrast rubber outsole + tread strip + criss-cross shoelaces + tied bow.
     - **Furniture (Sofas / Beds):** tapered wooden legs, tufted backrest with diamond creases, piped cushions, rolled armrests; beds with slatted headboards, plump pillows, and draped folded duvets.
     - **Appliances / Fixtures:** kitchen sinks with curved stainless rim, gooseneck chrome tap + red/blue hot/cold handles, and **radial kidney-slotted strainer openings + circular perforations** (never a 4-quadrant crosshair reticle); fridges with freezer seam, chrome vertical handles & magnets; vintage wall phones with curved handset, coiled cord & 3×4 tactile keypad.
     - **Hardware & Props:** brass letterboxes & slide-bolts with slotted screw heads, U-staples, beveled borders & sliding handles; Edison bulbs with threaded brass screw sockets, pear glass envelope & glowing tungsten filament coil; wire coat hangers with twisted hook & elongated triangular frame; draped raincoats with collar folds, pocket flaps & wet droplets.
     - **Anatomy:** sculpted feet with arch/heel contour, 5 proportional toes with nail plates & pajama trouser hems; hands with palm volume, knuckles & separate fingers.

2. **3-Tone Directional Shading + Bright Rim Light**
   - Avoid flat single-color fills on dark `#090d18` backgrounds.
   - Give every foreground prop: (a) a directional linear/radial base-to-shadow gradient, (b) a darker shadow plane away from the hallway/bulb light, and (c) a crisp `2–4px` bright rim highlight edge or specular streak so objects pop clearly in dark horror scenes.

3. **Hierarchical Dark Ink Contours**
   - Outer silhouette outline: `5–6px` deep ink (`#060911`) with clean joins.
   - Interior structural details (seams, moldings, buttons, folds, screws, zipper teeth): `2–3.5px` darker tone or ink.

4. **Material Micro-Textures**
   - **Wood / Doors / Crates:** organic wavy grain lines + beveled recessed panel light/shadow rims + slotted screws.
   - **Brass / Chrome / Steel:** multi-stop diagonal metallic gradients (`#fde047 → #ca8a04 → #fef08a → #854d0e`) + brushed horizontal sheen lines.
   - **Cardboard / Parcels:** corrugated rib shading, center flap seam, translucent tan packing tape strip, and white barcode shipping label.
   - **Concrete / Plaster:** weathered gradient + horizontal form seam + circular form-tie dimples + hairline cracks & exposed joists.
   - **Fabric / Drapery / Coir:** alternating pleated fold gradients on curtains/bed skirts; tufted creases on upholstery; dark speckle grain on coir mats.

5. **Ambient Occlusion & Contact Grounding**
   - Ground every standing or resting object with a soft dark elliptical contact shadow (`rgba(0,0,0,0.45–0.58)`) so props never float unnaturally.

## Anti-Patterns to Reject in Visual QA
- **The Label Crutch:** Printing `"BOOT"`, `"MUG"`, `"LAMP"`, or `"BED"` on a rectangle. Only diegetic story copy (badges, sticky notes, welcome mats, door numbers, phone UI, height marks) belongs on props.
- **Hidden Animated Reveals at Frame 0:** When a beat reveals an unzipped seam, sliding card, or extending prop, start at a readable initial opening (e.g., `0.45 → 1.0` instead of a tiny `0.02` dot) so even early frames read immediately.
- **Rule-Banner Collision on Tall Props:** Whenever `beat.rule` is non-empty, dynamically shift tall focal props (smartphones, elevator headers, mirrors) below `y = 515` (`const hasRule = !!(beat && beat.rule)`) so the crimson `RULE X` banner (`y = 456`) never clips focal headers.
- **Generic Reticle / Stick Geometry:** Never draw single straight lines for chains (draw interlocking metallic links + mounting plates) or 4-quadrant crossbars for drains (draw radial strainer slots + circular holes).

## Recommended Module Architecture (`src/art_props.js`)
Always isolate reusable illustrated prop & material helpers (`fillWoodRect`, `fillBrassMetal`, `drawScrewHead`, `drawDetailedDoor`, plus series-specific hero props) into `src/art_props.js` and load it **first** before `art_characters.js` and scene modules so every episode shares consistent graphic-novel craft.

## Approved Graphic Horror Face Standard (`src/art_characters.js` & `src/three_textures_rig.js` — Promoted `v1.11`–`v1.14`)
In **both** the 2D Flat-Vector engine (kept as a first-class production mode alongside 3D) and 3D modes, render horror antagonists with this verified uncanny signature:
- **Deeply Sunken Eyes:** Wide dark plum-black recessed orbital cavities beneath overhanging brow/eyelid shadows, forehead furrows, and subtle left/right eye asymmetry.
- **Bloodshot Sclera:** Sickly ivory sclera webbed with branching crimson capillaries, raw reddened lower waterlines, and tiny asymmetrical contracted pinpoint pupils with sharp white pinhole glints.
- **Heavy Bruised Eye Bags:** Layered sagging dark violet-slate pouches with 3 nested crease arcs and radiating outer crow's-feet lines.
- **Wide Cheek-to-Cheek Jagged Smile:** Stretched manic grin lined with uneven pointed yellowed upper & lower teeth, dark crimson gums, hollow crosshatched cheekbones, and crooked shadowed nostrils — lifted cleanly above speaker tag pills in macro close-ups.

## Section 6: Grounded 2.5D Interiors, Characters & Modern Smartphone Craft (Promoted `v1.21`)
Every 2D Flat-Vector interior scene, character, and hero smartphone MUST obey these permanent spatial & UI craft laws:
1. **True 2.5D Perspective & Zero Floating Props:** Every floor prop, moving box, crate, and furniture piece MUST render in true 2.5D perspective (**front face + receding inner side plane + top lid/lip**, with corrugated shading & packing tape/labels) and sit **strictly below visible wall-floor baseboard/skirting seams**, anchored to the floor with dark ambient-occlusion contact shadows (`rgba(0,0,0,0.48–0.65)`). NEVER float boxes or props above the floor line or against mid-wall coordinates.
2. **Grounded Editorial Character Anatomy (Zero Bean-Blobs):** Crouched or standing protagonists in 2D scenes MUST be drawn with full editorial flat-vector anatomy (hood/beanie contour, neck/collar folds, shoulders, folded arms/sleeve tucking, knees, trousers, sculpted boots/shoes), directional rim lighting from practical corridor/shutter light sources, and solid dark floor contact shadows — NEVER flat rounded blobs or amorphous silhouettes.
3. **Sleek ~1:2 Modern OLED Smartphone Craft (Zero Truncation):** Hero smartphones MUST use authentic tall modern proportions (**~`1:2` aspect ratio, e.g., `~416×816` px** on `1080×1920`), featuring a brushed titanium/aluminum outer bezel, crisp recessed OLED screen glass specular, Dynamic Island / status bar, natural angled forearm + palm + thumb + curled finger grip, and **word-boundary auto-wrapping** on every banner/alert/subtext so text NEVER clips or truncates mid-word.

## 7. Dual Selectable Stalker Face Archetypes (`v1.24` / `v5.2` — Always Preserve Both!)
The studio permanently maintains **TWO selectable antagonist face archetypes** in both 2D (`src/art_characters.js`) and 3D (`src/three_textures_rig.js`), switchable anytime in `index.html` (`#selStalkerLook`, persisted in `localStorage` under `behindTheLatch_stalkerLook`), via `HorrorStudioAPI.setStalkerLook('classic' | 'uncanny')`, or per-character JSON (`appearance.stalkerLook`):

1. **Look 1 — `classic` (`😈 Stalker: Classic Maniac`, `v1.14` Approved):**
   - **Vibe:** Classic terrifying slasher/maniac dread.
   - **Anatomy:** Angular gaunt pale skull, deeply sunken dark-plum orbital hollows, bright crimson-veined bloodshot sclera with pale icy-cyan (`#8EB4B2`) iris pop & contracted pinpoint pupils, heavy 3-crease bruised eye bags, thick asymmetrical brows, crooked shadowed nose, and a wide cheek-to-cheek smile lined with uneven jagged triangular teeth.
2. **Look 2 — `uncanny` (`👁 Stalker: Uncanny Unhuman`, `v5.2` — 9.0/10 Blind Critic PASS):**
   - **Vibe:** Deeply unsettling, ugly, wrong, and subtly **unhuman** (*"something wearing a bad human face"*, analog-horror uncanny valley rather than Halloween monster-scary).
   - **Anatomy:**
     - **Skull & Envelope:** Clammy corpse-olive/dead-putty sallow chiaroscuro skull (`#989584`) kept strictly within tight vertical bounds `[-222 .. +67]` (so the chin clears peepholes, window slits, and under-shutter floor gaps cleanly), gaunt pinched temples, heavy sagging left jowl, weak narrow asymmetric chin, and subtly offset readable ears.
     - **Eyes:** Wide-set, mismatched dead-doll eyes — heavy ptotic drooping left eyelid vs slightly wider unblinking staring right eye with subtle outward strabismic gaze drift, **asynchronous unhuman blink** (left lags right by ~0.12s), cloudy pale-grey irises with tiny pinprick pupils + wet double catchlights, restrained realistic outer-corner bloodshot irritation (matching `"bloodshot eyes"` narrations without comic spiderwebs), and almost-absent smoky wispy eyebrows.
     - **Nose & Hair:** Long slightly crooked drooping fleshy nose with tucked shadowed nostrils; clean receding greasy hairline on `short`/`bob` or soft temple fringe shadow on `bald` (zero stray polygon scalp wedges).
     - **Mouth:** Two cleanly separated soft nasolabial creases (never a continuous muzzle arch), and a **flat, lip-less, overly wide deadpan imitation smile** that never reaches the dead eyes, exposing **14 overcrowded, uneven, dull square human teeth** with a single unsettling dark tooth gap (or slack mouth-breathing expression on `wide_eyed`/`scowl`) — zero cartoon shark fangs.
