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
