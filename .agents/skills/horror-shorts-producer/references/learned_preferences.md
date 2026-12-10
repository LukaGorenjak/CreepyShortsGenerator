# Learned Preferences & Recursive Taste Memory

<!-- SKILL_META: {"version": "1.8", "totalLearnings": 12, "lastUpdated": "2026-12-10"} -->

> Auto-maintained by `scripts/record_learning.py`. Read this file **before** designing any new episode, scene, or renderer upgrade.

## Confirmed Likes (Reinforce & Reuse)

### Visual (`visual`)
- **[2026-12-06 | v1.1 | PROMOTED] Illustrated Multi-Part Object Detail (`src/art_props.js`)**: Every object in a scene must read unmistakably in <0.5s without text labels using multi-part silhouettes, 3-tone directional shading + rim highlights, dark ink outlines, material micro-textures, and contact shadows. *(Context: User flagged early blocky props and requested real illustration quality before adding to skill.)*
- **[2026-12-10 | v1.2 | PROMOTED] Hybrid Three.js PS1/VHS Analog 3D + Crisp 2D HUD**: Render 3D claustrophobic environments at retro low-res upscaled crisp (Bayer dithering, dynamic point-light shadows, volumetric fog, subtle handheld sway & diegetic `CanvasTexture` props) composited underneath crisp 1080x1920 2D Safe-Zone HUD and karaoke captions, keeping a live 3D/2D mode toggle. *(Context: User approved upgrading from 2D Canvas to stylized Three.js while preserving 2D video output.)*
- **[2026-12-10 | v1.4 | PROMOTED] PS1/VHS 3D Mesh Craft (Organic Heads & Real Doorway/Window Cutouts)**: In Three.js PSX/VHS horror scenes, always map character faces onto sculpted oval SphereGeometry with sloped shoulders (never open cylinders), cut true open doorway/window apertures in back walls (openBack: true) so exterior props and lights are never occluded, and cache scene graphs per beat.id for zero-leak 1800-frame WebCodecs MP4 export. *(Context: Verified during Three.js PSX/VHS 7-episode visual QA and 3D MP4 export)*
- **[2026-12-10 | v1.5 | PROMOTED] Push Horror Intensity Scarier Beyond Clean Low-Poly**: User likes the current Hybrid Three.js PSX/VHS + 2D studio foundation, but wants visuals pushed significantly scarier: darker oppressive shadows, deeper uncanny facial distortion, harsher contrast, and genuinely disturbing atmosphere rather than friendly or cartoon-like proportions. *(Context: User said 'I like it quite a lot, but I think we can make it scarier' after reviewing v2.0 studio)*
- **[2026-12-10 | v1.6] 8-Bit Ditherpunk Uncanny Horror (No, I'm not a Human + Retro 3D)**: Combine No, I'm not a Human's asymmetrical, sunken-eyed, stippled chiaroscuro peephole faces and gaunt stretched proportions with 8-bit ordered 4x4 Bayer dithering, limited crushed color quantization, sickly sodium-green shadows, and 2-frame subliminal jaw/contrast glitches inside Three.js 3D scenes. *(Context: User liked No, I'm not a Human face style and requested fusing it into the existing 8-bit/retro 3D theme)*
- **[2026-12-10 | v1.8] Action 3D Cutaways, Open-Front Hoods & Blackout Scare Rim-Lighting**: In Schema v3.0 Three.js Action scenes: build off-axis macro cutaways at OX with camera.position.x centered on OX and fog:false so text/props stay razor-sharp; wrap hood_up SphereGeometry around back/sides (phiStart=0.80*PI, phiLength=1.40*PI, DoubleSide) so gaunt faces stay 100% unobstructed; and activate an under-chin scare rim light (lungeKey) during entity_lunge so blackout climaxes remain terrifyingly readable. *(Context: Caught and verified across 7/7 Night Bus Route 00 keyframes during v4.0 live browser visual QA.)*

### Story & Pacing (`story`)
- **[2026-12-06 | v1.0 | PROMOTED] Suffocating Absurdity + Survival Rules (*Creepy Dilemmas* DNA)**: Pair hyper-specific mundane time/flat anchors (`3:07 a.m.`, Flat 4B) with escalating physical claustrophobia, 2–3 numbered survival rules per episode that invert, surreal bureaucratic absurdity, and a full-series seamless loop finale. *(Context: User selected Creepy Dilemmas reference and approved 7-part FLAT 4B series arc.)*

### Audio (`audio`)
- **[2026-12-06 | v1.0] Continuous Cross-Seam Horror Drone + Diegetic Voice Filters**: Run a continuous detuned sub-bass drone seamlessly across all 6 × 10s clip boundaries with zero pops, paired with character-specific DSP filters (`door_muffle`, `telephone`, `pipe_echo`, `bluetooth_tinny`) and bulk ElevenLabs MP3 auto-mapping by beat ID. *(Context: Approved in Episode 1–7 production pipeline.)*

### Pipeline (`pipeline`)
- **[2026-12-10 | v1.2] Archive Baseline Video Before Major Renderer Upgrades**: Always render and save a verified `.mp4` snapshot (and tag the git milestone) before replacing or upgrading the rendering engine, so previous outputs are never lost. *(Context: User requested saving the 2D Episode 1 video before upgrading to Three.js.)*
- **[2026-12-10 | v1.3] Automatic Recursive Learning on User Praise/Corrections**: Whenever the user likes or corrects a visual, narrative, audio, or workflow element, distill it into a reusable rule via record_learning.py, auto-sync global and workspace skill roots, and consolidate categories at >=3 items. *(Context: User requested automatic recursive skill evolution whenever they say they like something)*

## Explicit Corrections & Anti-Patterns (Never Repeat)
- **[2026-12-06 | v1.1 | PROMOTED] Reject Primitive Box/Circle Placeholders & Label Crutches**: Never represent props (trainers, lamps, mugs, beds, phones, coats, drains) as plain rectangles/ellipses with text labels pasted on top, and never allow `RULE X` banners to overlap tall focal UIs (`hasRule` dynamic clearance below `y = 515`). *(Context: Visual QA + user feedback on object recognizability.)*
- **[2026-12-10 | v1.7] No Repetitive Static 3.5s Clips — Require Kinetic Action Every Beat**: Never hold a beat on a single slow zoom or reuse the same static room angles back-to-back. Every 3s beat must include kinetic horror action (e.g., entity lunge, peek-and-duck, head-snap, lights cascading off toward camera, door slam/rattle, whip-pan behind, sprint bob, or mid-beat cutaway) using story-agnostic composable 3D environments and timed actions[] rather than hardcoded single-story scene enums. *(Context: User flagged that current reels feel repetitive with too little action happening and wants the system built for many unique stories)*

## Versioned Evolution Log
- `v1.0` (2026-12-06): Initial 9:16 modular 6×10s-clip horror Shorts skill (`SKILL.md`, Schema v2.0, validator script).
- `v1.1` (2026-12-06): Promoted 5-Part Illustrated Object Craft Standard (`references/object_craft_standard.md`) after strict 14-scene object-recognizability QA.
- `v1.2` (2026-12-10): Implemented closed-loop Recursive Learning System (`recursive_learning_protocol.md`, `learned_preferences.md`, `record_learning.py`) and logged Hybrid Three.js PS1/VHS 3D upgrade preference.
- `v1.3` (2026-12-10): [PATTERN/pipeline] Automatic Recursive Learning on User Praise/Corrections.
- `v1.4` (2026-12-10): [PATTERN/visual] PS1/VHS 3D Mesh Craft (Organic Heads & Real Doorway/Window Cutouts).
- `v1.5` (2026-12-10): [LIKE/visual] Push Horror Intensity Scarier Beyond Clean Low-Poly.
- `v1.6` (2026-12-10): [LIKE/visual] 8-Bit Ditherpunk Uncanny Horror (No, I'm not a Human + Retro 3D).
- `v1.7` (2026-12-10): [AVOID/visual] No Repetitive Static 3.5s Clips — Require Kinetic Action Every Beat.
- `v1.8` (2026-12-10): [PATTERN/visual] Action 3D Cutaways, Open-Front Hoods & Blackout Scare Rim-Lighting.
