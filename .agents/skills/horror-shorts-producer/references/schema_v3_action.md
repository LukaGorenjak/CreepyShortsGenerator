# Schema v3.0 — Story-Agnostic Kinetic Action 3D Specification

Schema v3.0 extends Schema v2.0 (100% backwards-compatible) so ANY horror story — night bus, 24h supermarket, rainy alley, hotel corridor, elevator, stairwell, or crate — renders with relentless kinetic motion and **zero repetitive static beats**.

## Top-Level Bundle Metadata Additions
```json
{
  "schemaVersion": "3.0",
  "storyId": "nightbus",
  "storyLabel": "NIGHT BUS — ROUTE 00",
  "storySubtitle": "Schema v3.0 Kinetic Action · 60s",
  "hudUnitLabel": "ROUTE 00",
  "episodeNumber": 1,
  "episodeTitle": "THE 2:14 A.M. NIGHT BUS — ROUTE 00",
  "title": "2:14 AM: NEVER press STOP on Bus 00 🚌",
  "mode": "cliffhanger",
  "episodeBundle": [ /* 6 x 10.0s clips */ ]
}
```
- `hudUnitLabel` (<= 10 chars) replaces `"FLAT 4B"` in the top-left REC telemetry pill.

## Composable Beat Fields (`src/three_action_engine.js`)
Any beat carrying `environment`, `cameraMove`, `actions[]`, or `cutaway` routes automatically through the **Kinetic Action 3D Engine** and renders through **8-Bit Ditherpunk 3D** (4×4 Ordered Bayer dithering at `270×480` → crisp `1080×1920`) or **3D PSX/VHS**:

- **`environment`:** `{ type, weather, speed, signText, approachingVehicle, width, height, floorTex, wallTex }`
  - `type`: `"vehicle_cabin"` | `"alley_street"` | `"corridor"` | `"store_aisle"` | `"stairwell"` | `"elevator"` | `"enclosed_box"` | `"small_room"` | `"threshold_peephole"`
  - `weather`: `"none"` | `"rain"` | `"snow"` | `"dust"` | `"sparks"`
- **`lighting`:** `{ preset, fogDensity, flicker, flashlight }`
  - `preset`: `"bus_cabin_amber"` | `"sodium_hall"` | `"fluorescent_flicker"` | `"emergency_red"` | `"moonlit_fog"` | `"ir_nightvision"` | `"pitch_flashlight"`
- **`cameraMove`:** `"sprint_bob"` | `"handheld_walk"` | `"whip_pan_behind"` | `"window_pan_reflection"` | `"dolly_zoom_vertigo"` | `"snap_zoom_scare"` | `"look_up_reveal"` | `"crouch_peek"` | `"driver_mirror_peek"` | `"slow_creep_push"`
- **`cameraPos` / `cameraLookAt` / `fov`:** 3D camera anchor `[x, y, z]`, target `[x, y, z]`, and vertical FOV (`44..78`).
- **`entities[]`:** `[{ id, charId, pos: [x,y,z], rotY, seated, tall, expression, accessory, glowingEyes }]`
- **`actions[]` (MANDATORY: ≥1 per beat OR a `cutaway`):**
  - Each action `{ type, at: 0.0..0.95, dur: 0.08..0.9, ...params }`:
  - Entity: `entity_lunge`, `entity_seat_advance`, `entity_head_snap`, `entity_stand_up`, `entity_peek_and_duck`, `entity_walk_across`, `entity_crawl_approach`, `hand_slam_glass`
  - Environment: `light_cascade_off`, `light_shatter_blackout`, `power_surge`, `vehicle_jolt`, `door_slam_open`, `door_rattle_violent`, `walls_crush_in`, `object_slide_in`, `object_fall`
  - Disruption: `subliminal_face_flash`, `vhs_tracking_rip`
- **`cutaway` (Mid-Beat 3D Macro Insert):** `{ at, dur, type, text, subtext, expression }`
  - `type`: `"stop_button_macro"` | `"led_sign_macro"` | `"mirror_eyes_macro"` | `"window_reflection_macro"` | `"watch_clock_macro"` | `"ticket_macro"` | `"phone_alert_macro"` | `"door_handle_macro"`
- **`actionSfx[]`:** Secondary timed foley triggers `[{ sfx, offsetSec }]` supporting both classic SFX and Schema v3.0 foley (`bus_brakes`, `bus_bell`, `glass_slam`, `bulb_pop`, `pneumatic_door`, `heavy_footsteps`, `whisper_burst`, `rain_thunder`).

## Anti-Repetition Contract (`v1.7`)
1. Every Schema v3.0 beat MUST contain `actions.length >= 1` OR a mid-beat `cutaway`.
2. No two consecutive beats may share the identical `(environment.type, cameraMove)` pair without a mid-beat `cutaway`.
3. Target ≥ 6 distinct mid-beat macro cutaways and ≥ 3 lighting presets per 60-second episode.
