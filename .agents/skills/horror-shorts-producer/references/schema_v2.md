# Schema v2.0 Reference — Modular 10s-Clip Horror Shorts

## Safe Zone & Pacing Hard Limits
- **Canvas:** `1080 × 1920` @ `30 fps` (`9:16` vertical).
- **TikTok / YouTube Shorts Safe Zone:** Keep all HUD pills, Rule banners, Speaker tags, progress bar, and captions strictly inside `x: 48..900, y: 290..1440`.
- **Clip Duration Lock:** Every clip's `beats[].dur` MUST sum to exact `10.0s` (`3` beats e.g. `3.0 + 3.5 + 3.5` or `3.2 + 3.4 + 3.4`; or `4` rapid beats e.g. `2.5 × 4`).
- **Beat IDs:** Deterministic `ep{episode}_c{clip}_b{beat}` (e.g. `ep2_c4_b1`) for zero-config bulk ElevenLabs MP3 auto-mapping.
- **Copy Limits:** Beat `text` `≤ 14 words`; `speakerTag` `≤ 14 chars` (`""` for narrator); episode `title` `≤ 70 chars` + 1 emoji.

## Allowed Enums
- **`scene` (29):**
  - Classic 20: `killer_peephole`, `killer_grin`, `killer_hatch`, `killer_behind`, `door_chain`, `peephole_pov`, `hallway_dark`, `letterbox_hand`, `door_breach`, `phone_ui`, `phone_alarm`, `bedroom_loft`, `bed_pov`, `bedroom_corner`, `stairwell_climb`, `stairwell_shadow`, `lift_broken`, `lift_arriving`, `flat_lock_snap`, `street_night`
  - Absurd / Claustrophobic 9: `tape_measure_slot`, `ceiling_drop`, `door_count_wall`, `sink_drain_pov`, `wardrobe_crack`, `mirror_lag`, `window_concrete_wall`, `two_cops_stool`, `box_peephole_inside`
- **`sfx` (16):** `none`, `knock`, `bang`, `creak`, `clink`, `buzz`, `ding`, `heartbeat`, `riser`, `sting`, `zip`, `plaster_groan`, `shutter`, `siren_tinny`, `static_beep`, `bolt_latch`
- **`hudMode`:** `countdown` | `pulse` | `police`
- **`voiceSlot`:** `narrator` | `stalker` | `companion` | `elder` | `operator`
- **`voiceFilter`:** `clean` | `door_muffle` | `telephone` | `pipe_echo` | `bluetooth_tinny`
- **`hairStyle`:** `short` | `long` | `bun` | `bald` | `hood_up` | `bob`
- **`outfitType`:** `puffer` | `hoodie` | `trenchcoat` | `cardigan` | `uniform` | `pajamas` | `hivis_over_coat`
- **`expression`:** `scared` | `neutral` | `wide_eyed` | `grin` | `stitched_grin` | `scowl`
- **`accessory`:** `none` | `knife` | `hammer` | `flashlight` | `key` | `glasses` | `tape_measure` | `clipboard_mug` | `bike_lamp` | `cardboard_badge`
- **`seamIn` / `seamOut`:** `hard_cut` | `flash_cut` | `match_zoom` | `black_snap` | `loop_seamless`

## Episode Bundle Shape (`episode{N}_bundle.json`)
```json
{
  "schemaVersion": "2.0",
  "seriesId": "my-series",
  "episodeNumber": 1,
  "episodeTitle": "EPISODE SUBTITLE",
  "title": "Hook title <=70 chars 📏",
  "description": "2-line hook\nWhat would YOU do? #tag1 #tag2 #tag3 #tag4",
  "totalDurationSec": 60.0,
  "episodeBundle": [
    {
      "schemaVersion": "2.0",
      "seriesId": "my-series",
      "episodeNumber": 1,
      "clipIndex": 1,
      "totalClips": 6,
      "clipTitle": "Short Clip Label",
      "clipDurationSec": 10.0,
      "mode": "cliffhanger",
      "seamIn": "hard_cut",
      "seamOut": "match_zoom",
      "look": {
        "style": "2D flat-vector horror",
        "bgHex": "#090d18",
        "accentHex": "#ef4444",
        "secondaryAccentHex": "#ca8a04",
        "captionColor": "#FFFFFF",
        "highlightHex": "#FACC15",
        "grainOpacity": 0.085,
        "vignetteStrength": 0.74
      },
      "clockStart": [3, 7, 0],
      "hudMode": "pulse",
      "hudStart": 98,
      "hudCustomLabel": "",
      "ceilingOffsetPx": [0, 14],
      "droneFreqHz": 42,
      "characters": [],
      "beats": [
        {
          "id": "ep1_c1_b1",
          "dur": 3.0,
          "scene": "tape_measure_slot",
          "fallbackScene": "letterbox_hand",
          "visualNote": "Concrete art direction note for Canvas compositor",
          "cast": [],
          "speakerCharacterId": "narrator",
          "speakerTag": "",
          "sfx": "sting",
          "sfxOffsetSec": 0.04,
          "shake": 12,
          "flash": false,
          "zoom": [1.0, 1.15],
          "pan": [0, 14],
          "rule": "",
          "pulse": 102,
          "highlightColor": "#FACC15",
          "sceneProps": {},
          "text": "3:07 a.m. Concrete hook under fourteen words."
        }
      ]
    }
  ]
}
```
