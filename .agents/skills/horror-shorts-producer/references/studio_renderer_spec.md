# Studio Renderer & Visual QA Spec (HTML5 Canvas + Web Audio + WebCodecs)

## 1. Deterministic Frame-Stepping Architecture
- Never couple animation to `requestAnimationFrame` delta jitter. Implement a pure function `renderFrameAt(ctx, globalTimeSec, { exportMode })` so preview scrubbing and offline MP4 export generate pixel-identical frames.
- Seed all noise/grain/camera-shake/pupil-dart randomness from `Math.floor(t * 30)` or deterministic hash functions.
- Support both single-clip JSON (`beats: [...]`) and full 6-clip episode bundles (`episodeBundle: [...]`), plus multi-episode switching when a whole series is embedded.

## 2. 6-Layer 2D Flat-Vector Horror Compositor
Enforce [object_craft_standard.md](./object_craft_standard.md) across every prop and scene—load `src/art_props.js` first so all scenes share illustrated multi-part silhouettes, 3-tone directional shading, ink contour hierarchy, and material micro-textures.
1. **Environment & Architectural Geometry:** High-contrast vector backdrops (`#090d18` void navy base, dramatic directional light cones, flickering fluorescent tubes, perspective lines, wood-grained beveled panels).
2. **Articulated Character Rigs:** Dynamic traits from `characters[].appearance` (skull shading, bruised eyebags, crimson bloodshot sclera veins, contracted darting pupils, stitched grin vs scowl, storm-collar trenchcoats, hi-vis overlay, lanyard `badgeText`, held accessories) + idle breathing & slow blink.
3. **Physical Claustrophobia (`ceilingOffsetPx`):** Smoothly interpolate an encroaching overhead plaster shadow & side pinch across each clip without encroaching on the Safe-Zone HUD.
4. **Post-FX:** Radial dark vignette, cached `256×256` offscreen grain shifted deterministically per frame, subtle RGB edge split when `shake >= 10`, and exponential white flash decay (`flash: true`).
5. **Safe-Zone HUD (`x: 48..900, y: 290..1440`):**
   - Top-left: pulsing red dot + advancing monospace red digital clock (`HH:MM:SS AM`) + unit/part/clip badge.
   - Top-right: live scrolling ECG pulse monitor (`pulse`), ticking timer (`countdown`), or alternating red/blue dispatch pill (`police`).
   - Mid-upper (`y: 456`): spring-slammed crimson/black `RULE X` banner.
   - Lower (`y: 1146..1435`): speaker tag pill, 2–4 word syllable-weighted uppercase karaoke captions (thick black rounded stroke + shadow + `1.09x` highlighted active word), and bottom thin progress line.
6. **Preview-Only Safe-Zone Guide:** Dashed green safe-zone outline + faded TikTok right/bottom hazard masks (`exportMode: false` only—never burned into exported video).

## 3. Unified Procedural Web Audio + ElevenLabs Auto-Sync
- Build a single scheduler `scheduleAudioSegment(ctx, dest, timeline, startSec, endSec, voiceMap, opts)` feeding BOTH live `AudioContext` preview and `OfflineAudioContext` (48kHz stereo + `DynamicsCompressorNode` master limiter) export.
- Run the dual-detuned sub-bass horror drone continuously across all 6 clip seams so stitched 60s episodes have zero clicks or pops.
- Auto-map bulk dropped `.mp3`/`.wav` files by matching filename stem to `beat.id` (`ep1_c1_b1.mp3`), routing each voice through its character's `voiceFilter` DSP (`clean`, `door_muffle`, `telephone`, `pipe_echo`, `bluetooth_tinny`).
- Support toggling **Strict 10.0s Clip Lock** (gentle playbackRate fit if voice slightly exceeds beat duration) vs **Auto-Fit Beat Duration**.

## 4. Export Engine & Automation Hook
- **Primary:** WebCodecs (`VideoEncoder` probing `['avc1.64002a','avc1.4d002a','avc1.42002a','avc1.640028']` @ 7.5 Mbps + `AudioEncoder` `mp4a.40.2` @ 48kHz stereo 160 kbps) muxed via ESM `mp4-muxer`.
- **Fallback:** `MediaRecorder` (`video/webm;codecs=vp9,opus` → `video/webm`) when WebCodecs/CDN is unavailable.
- Expose `window.HorrorStudioAPI = { loadJSON, loadEpisode, seek, setSafeZoneGuide, setBeatAudio, exportClip, exportStitchedEpisode, getStateSummary }`.

## 5. Known Visual Pitfalls to Catch in QA
- **Peephole / Focal Props vs Captions:** Keep circular peepholes centered near `y ≈ 805` (`R ≈ 405`) so character chest badges and held props stay cleanly above captions (`y ≈ 1250+`).
- **Right-Edge Overlays:** Keep rulers, tags, or doorframe props inset at least `80px` from `x = 1080` so nothing clips at the right edge or gets buried beneath descending ceiling slabs.
- **Door Chains & Hardware:** Always render multi-link brass chains and mounting plates rather than single flat strokes.
## 6. Hybrid Three.js PS1/VHS Analog 3D Horror Mode (`src/three_textures_rig.js`, `src/three_engine.js`)
- Bundle local `vendor/three.min.js` (classic UMD build r147) so `index.html` works offline via `file://` or local HTTP with zero ESM import-map friction.
- Render WebGL at retro `360×640` (`antialias: false`, `preserveDrawingBuffer: true`, `PCFShadowMap`, `FogExp2`), upscale crisp (`imageSmoothingEnabled = false`) onto the `1080×1920` 2D canvas, add optional VHS scanlines & peephole barrel mask, then draw crisp 1080p Safe-Zone HUD & karaoke captions on top.
- **Zero GPU Leaks on Export:** Cache the Three.js scene graph per `beat.id` and dispose old geometries/materials only on beat transitions—never allocate meshes inside the 30fps frame loop.
- **Avoid Plastic 3D & Push True Dread (Promoted v1.5):** Apply procedural grime/wood/concrete/plaster `CanvasTexture`s (`THREE.NearestFilter`) on every surface; map character faces seamlessly onto sculpted oval `SphereGeometry` skulls (`rotation.y = -Math.PI/2`) with sloped shoulder caps (never open cylinders); cut true open doorway/window apertures in room walls (`openBack: true`) so exterior lighting & props are never occluded behind a solid back wall; avoid cute/clean cartoon proportions—favor oppressive chiaroscuro shadows, uncanny facial asymmetry, sickly fluorescent or infrared night-vision palettes, Bayer dithering, and subliminal micro-glitches.
- **Zero-CORS Standalone Delivery:** Embed episode JSON and bundled JS directly in `index.html` (with local `./vendor/three.min.js`) via `build.py` (`node --check` on every module first) so users can open `index.html` offline or over local HTTP.
- Keep a live header selector toggling **Three.js 3D PSX/VHS** ↔ **2D Flat-Vector** at any time.

