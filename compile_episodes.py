"""
Compiles Episodes 2 through 7 of FLAT 4B (3:07 A.M.) into strict Schema v2.0
6-clip episode bundles (episodes/episode2_bundle.json .. episode7_bundle.json),
preserving exact 10.0s clip locks, locked character continuity, and rich per-beat
sceneProps for bespoke 2D flat-vector horror rendering.
"""
import copy
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent
EP_DIR = ROOT / "episodes"
EP_DIR.mkdir(exist_ok=True)

# ---- LOCKED SERIES CHARACTER BIBLE ----
CHAR_NARRATOR = {
    "id": "narrator",
    "name": "NARRATOR",
    "role": "narrator",
    "voiceSlot": "narrator",
    "voiceFilter": "clean",
    "elevenLabsPersona": "Calm, deadpan UK narrator, dry clinical cadence",
    "elevenLabsSettings": {"stability": 0.65, "similarity_boost": 0.78, "style": 0.15},
    "appearance": None,
}

def make_inspector(voice_filter="door_muffle", outfit="trenchcoat", expression="stitched_grin",
                   accessory="tape_measure", badge="NEW YOU"):
    return {
        "id": "inspector",
        "name": "INSPECTOR",
        "role": "antagonist",
        "voiceSlot": "stalker",
        "voiceFilter": voice_filter,
        "elevenLabsPersona": "Raspy, overly polite UK customer-service whisper",
        "elevenLabsSettings": {"stability": 0.42, "similarity_boost": 0.80, "style": 0.35},
        "appearance": {
            "skinTone": "#8b959e",
            "hairStyle": "bald",
            "hairColor": "#1f1a1c",
            "outfitType": outfit,
            "outfitColor": "#ca8a04",
            "expression": expression,
            "accessory": accessory,
            "badgeText": badge,
            "eyeBags": True,
            "bloodshot": True,
        },
    }

CHAR_OPERATOR = {
    "id": "operator",
    "name": "999 OPERATOR",
    "role": "supporting",
    "voiceSlot": "operator",
    "voiceFilter": "telephone",
    "elevenLabsPersona": "Rehearsed, soothing British emergency dispatcher, eerie bureaucratic calm",
    "elevenLabsSettings": {"stability": 0.72, "similarity_boost": 0.82, "style": 0.18},
    "appearance": None,
}

def make_neighbor(voice_filter="pipe_echo"):
    return {
        "id": "neighbor",
        "name": "MRS. VANE",
        "role": "supporting",
        "voiceSlot": "elder",
        "voiceFilter": voice_filter,
        "elevenLabsPersona": "Trembling elderly British woman whispering frantically",
        "elevenLabsSettings": {"stability": 0.38, "similarity_boost": 0.76, "style": 0.42},
        "appearance": None,
    }

CHAR_ECHO = {
    "id": "you_echo",
    "name": "YOU (3:06)",
    "role": "protagonist",
    "voiceSlot": "companion",
    "voiceFilter": "telephone",
    "elevenLabsPersona": "Breathless, panicked whisper through a crackling mobile speaker",
    "elevenLabsSettings": {"stability": 0.35, "similarity_boost": 0.75, "style": 0.45},
    "appearance": None,
}

def make_look(grain=0.09, vig=0.78, accent="#ef4444"):
    return {
        "style": "2D flat-vector horror",
        "bgHex": "#090d18",
        "accentHex": accent,
        "secondaryAccentHex": "#ca8a04",
        "captionColor": "#FFFFFF",
        "highlightHex": "#FACC15",
        "grainOpacity": grain,
        "vignetteStrength": vig,
    }

def beat(bid, dur, scene, fallback, visual, text, sfx="none", shake=6, zoom=(1.0, 1.14),
         pan=(0, 0), cast=None, speaker="narrator", tag="", rule="", pulse=120,
         hl="#FACC15", flash=False, sfx_off=0.05, props=None):
    base_props = {
        "darkOut": True,
        "flickerLight": False,
        "showKey": False,
        "unlocked": False,
        "openDoors": False,
        "shadowNear": False,
        "shadowOver": False,
        "dust": False,
        "phone": None,
        "signText": "",
        "blueStrobe": False,
    }
    if props:
        base_props.update(props)
    return {
        "id": bid,
        "dur": dur,
        "scene": scene,
        "fallbackScene": fallback,
        "visualNote": visual,
        "cast": cast or [],
        "speakerCharacterId": speaker,
        "speakerTag": tag,
        "sfx": sfx,
        "sfxOffsetSec": sfx_off,
        "shake": shake,
        "flash": flash,
        "zoom": list(zoom),
        "pan": list(pan),
        "rule": rule,
        "pulse": pulse,
        "highlightColor": hl,
        "sceneProps": base_props,
        "text": text,
    }

def clip(ep, idx, clip_title, title, desc, clock_start, hud_mode, hud_start, ceil_range,
         drone_hz, chars, beats, mode="cliffhanger", seam_in="hard_cut", seam_out="hard_cut",
         hud_label="", look=None):
    return {
        "schemaVersion": "2.0",
        "seriesId": "flat-4b",
        "episodeNumber": ep,
        "clipIndex": idx,
        "totalClips": 6,
        "clipTitle": clip_title,
        "clipDurationSec": 10.0,
        "title": title,
        "description": desc,
        "mode": mode,
        "seamIn": seam_in,
        "seamOut": seam_out,
        "look": look or make_look(),
        "clockStart": list(clock_start),
        "hudMode": hud_mode,
        "hudStart": hud_start,
        "hudCustomLabel": hud_label,
        "ceilingOffsetPx": list(ceil_range),
        "droneFreqHz": drone_hz,
        "characters": copy.deepcopy(chars),
        "beats": beats,
    }

def build_episode(ep_num, ep_title, title, desc, clips):
    return {
        "schemaVersion": "2.0",
        "seriesId": "flat-4b",
        "episodeNumber": ep_num,
        "episodeTitle": ep_title,
        "title": title,
        "description": desc,
        "totalDurationSec": 60.0,
        "episodeBundle": clips,
    }


# =============================================================================
# EPISODE 2 (3:08 a.m.) — "THE HALLWAY THAT ONLY GOES IN"
# =============================================================================
EP2_TITLE = "3:08 a.m. The lift only goes to Floor 4B (Folded) 🛗"
EP2_DESC = (
    "You escaped your flat—only to find your coat hooks bolted to the hallway.\n"
    "Would YOU take the lift or the shrinking stairs? #creepydilemmas #horrorshorts #animatedhorror #survivalrules"
)
ep2_chars_hall = [CHAR_NARRATOR, make_inspector(voice_filter="clean", accessory="clipboard_mug")]
ep2_chars_door = [CHAR_NARRATOR, make_inspector(voice_filter="door_muffle", accessory="none")]

EP2 = build_episode(2, "THE HALLWAY THAT ONLY GOES IN", EP2_TITLE, EP2_DESC, [
    clip(2, 1, "Bedroom Wallpaper Outside", EP2_TITLE, EP2_DESC, (3, 8, 0), "countdown", 60, (90, 100), 40, ep2_chars_door, [
        beat("ep2_c1_b1", 3.0, "door_chain", "hallway_dark",
             "You shoulder the door shut on the chain; through the crack, the communal hall has your striped bedroom wallpaper.",
             "3:08 a.m. You slam the chain—and freeze at the hallway.",
             sfx="bang", shake=14, flash=True, zoom=(1.0, 1.14), pulse=132,
             props={"flickerLight": True, "stripedWallpaper": True, "openDoors": True}),
        beat("ep2_c1_b2", 3.5, "door_chain", "letterbox_hand",
             "Through the gap, your coat hooks are bolted outside; Inspector calmly holds up your warm tied trainers.",
             "He's holding your trainers. Still tied. Still warm from your feet.",
             sfx="creak", shake=6, zoom=(1.14, 1.22), cast=["inspector"], pulse=136,
             props={"stripedWallpaper": True, "warmTrainers": True, "openDoors": True}),
        beat("ep2_c1_b3", 3.5, "killer_grin", "killer_peephole",
             "Inspector politely tilts his head through the crack, holding the trainers like a hotel butler.",
             "\"You left these in my corridor. Shall we inspect the stairs?\"",
             sfx="none", shake=4, zoom=(1.0, 1.12), cast=["inspector"], speaker="inspector", tag="OUTSIDE", hl="#F59E0B", pulse=138,
             props={"condensation": False}),
    ], seam_in="hard_cut", seam_out="flash_cut"),

    clip(2, 2, "The Breakout", EP2_TITLE, EP2_DESC, (3, 8, 10), "countdown", 60, (100, 112), 40, ep2_chars_hall, [
        beat("ep2_c2_b1", 3.0, "door_breach", "hallway_dark",
             "You rip the chain off, shove straight past his yellow shoulder, and sprint into the flickering corridor.",
             "You throw the door open, shove past him, and sprint.",
             sfx="bang", shake=15, flash=True, zoom=(1.0, 1.18), cast=["inspector"], pulse=142,
             props={"openDoors": True, "flickerLight": True}),
        beat("ep2_c2_b2", 3.5, "hallway_dark", "hallway_dark",
             "Long narrow corridor stretching ahead; flickering fluorescents reveal every flat door numbered 4B.",
             "Every door down the hall has the same brass number: 4B.",
             sfx="heartbeat", shake=10, zoom=(1.0, 1.20), pulse=144,
             props={"flickerLight": True, "allDoors4B": True}),
        beat("ep2_c2_b3", 3.5, "lift_arriving", "hallway_dark",
             "Crimson lift indicator glows right as you turn the corner; heavy steel doors grind smoothly open.",
             "The lift dings immediately—as if it was already waiting.",
             sfx="ding", shake=5, zoom=(1.0, 1.14), pulse=140,
             props={"flickerLight": True, "openDoors": True}),
    ], seam_in="flash_cut", seam_out="hard_cut"),

    clip(2, 3, "Lift Buttons of Madness", EP2_TITLE, EP2_DESC, (3, 8, 20), "countdown", 60, (112, 124), 39, ep2_chars_hall, [
        beat("ep2_c3_b1", 3.2, "lift_broken", "lift_arriving",
             "Inside the open lift sits a half-scale replica of your sofa with a steaming teacup on the armrest.",
             "Rule four: never take the lift. Your sofa is inside it.",
             sfx="sting", shake=11, zoom=(1.0, 1.15), rule="RULE 4: DO NOT TAKE THE LIFT", hl="#EF4444", pulse=146,
             props={"liftSofa": True, "flickerLight": True}),
        beat("ep2_c3_b2", 3.4, "lift_broken", "lift_arriving",
             "Close-up of illuminated lift panel: only three glowing buttons — 4B, 4B (SMALLER), and 4B (FOLDED).",
             "There's no ground floor button. Only 4B, Smaller, and Folded.",
             sfx="buzz", shake=6, zoom=(1.12, 1.24), pulse=148,
             props={"liftPanel": True, "flickerLight": True}),
        beat("ep2_c3_b3", 3.4, "stairwell_climb", "hallway_dark",
             "You slam through the heavy crimson fire exit door into the raw concrete stairwell and plunge downward.",
             "You kick the fire exit open and plunge down the stairs.",
             sfx="bang", shake=11, zoom=(1.0, 1.14), pulse=150,
             props={"stepCount": "12 STEPS", "flickerLight": True}),
    ]),

    clip(2, 4, "The Funnel Stairwell", EP2_TITLE, EP2_DESC, (3, 8, 30), "countdown", 60, (124, 134), 38, ep2_chars_hall, [
        beat("ep2_c4_b1", 3.2, "stairwell_climb", "hallway_dark",
             "Steep concrete zig-zag stairs with red painted landing number 3 and step count ruler 12.",
             "Rule five: count every step. Twelve steps per floor—always.",
             sfx="heartbeat", shake=9, zoom=(1.0, 1.14), rule="RULE 5: COUNT EVERY STEP", hl="#EF4444", pulse=152,
             props={"stepCount": "FL 3: 12", "funnelPinch": 0.25}),
        beat("ep2_c4_b2", 3.4, "stairwell_climb", "hallway_dark",
             "Concrete stairwell visibly narrows like a funnel; elbows scrape breeze-blocks as step count drops to 9.",
             "Floor three had twelve. Floor two only has nine. It's narrowing.",
             sfx="plaster_groan", shake=8, zoom=(1.12, 1.22), pulse=154,
             props={"stepCount": "FL 2: 09", "funnelPinch": 0.65, "dust": True}),
        beat("ep2_c4_b3", 3.4, "stairwell_shadow", "stairwell_climb",
             "Looking up the narrow stairwell shaft; rapid slapping shadow rhythms race down from above.",
             "Above you, hands slap concrete faster than anyone can run.",
             sfx="riser", shake=8, zoom=(1.0, 1.12), cast=["inspector"], pulse=158,
             props={"shadowOver": True, "flickerLight": True}),
    ]),

    clip(2, 5, "Backwards on All Fours", EP2_TITLE, EP2_DESC, (3, 8, 40), "countdown", 60, (134, 142), 37, ep2_chars_hall, [
        beat("ep2_c5_b1", 3.3, "stairwell_shadow", "stairwell_climb",
             "Absurd horror silhouette: Inspector crab-walks downstairs backwards on all fours balancing clipboard and steaming mug flat on his stomach.",
             "He's coming down backwards on all fours—without spilling his tea.",
             sfx="sting", shake=13, flash=True, zoom=(1.0, 1.18), cast=["inspector"], pulse=162,
             props={"backwardsCrawl": True, "flickerLight": True}),
        beat("ep2_c5_b2", 3.3, "stairwell_shadow", "killer_grin",
             "His upside-down grinning head swivels 180 degrees over the railing, bloodshot eyes locked onto you.",
             "\"Wonderful cardio! Your shoulders are shrinking nicely already!\"",
             sfx="none", shake=6, zoom=(1.16, 1.26), cast=["inspector"], speaker="inspector", tag="ABOVE YOU", hl="#F59E0B", pulse=164,
             props={"backwardsCrawl": True, "upsideDownZoom": True}),
        beat("ep2_c5_b3", 3.4, "stairwell_climb", "door_breach",
             "You clamp your hand over your mouth and throw yourself at the ground-floor EXIT push bar.",
             "Rule six: never answer his compliments. Slam the ground-floor exit.",
             sfx="bang", shake=12, zoom=(1.0, 1.14), rule="RULE 6: NEVER REPLY", hl="#EF4444", pulse=166,
             props={"exitPushBar": True}),
    ]),

    clip(2, 6, "No Outside Exists", EP2_TITLE, EP2_DESC, (3, 8, 50), "countdown", 60, (142, 152), 36, ep2_chars_hall, [
        beat("ep2_c6_b1", 3.0, "door_breach", "hallway_dark",
             "Heavy metal exit door blasts open into blinding cold white fluorescent hallway glare instead of night rain.",
             "You burst through the street door expecting cold night air.",
             sfx="bang", shake=14, flash=True, zoom=(1.0, 1.16), pulse=160,
             props={"openDoors": True, "blindingHall": True}),
        beat("ep2_c6_b2", 3.5, "hallway_dark", "ceiling_drop",
             "Reveal: straight back in your 4th-floor corridor facing open Flat 4B; lowered ceiling grazes your shoulders.",
             "Instead, you're facing Flat 4B—and the ceiling hits your shoulders.",
             sfx="plaster_groan", shake=9, zoom=(1.0, 1.12), pulse=164,
             props={"allDoors4B": True, "openDoors": True, "dust": True}),
        beat("ep2_c6_b3", 3.5, "killer_behind", "killer_peephole",
             "Hallway mirror reveals the Inspector already standing calmly inside your living room waving you home.",
             "Worse—the Inspector is already inside your flat, waving you home.",
             sfx="sting", shake=16, flash=True, zoom=(1.0, 1.24), cast=["inspector"], hl="#EF4444", pulse=170,
             props={"mirrorWave": True}),
    ], seam_out="black_snap"),
])


# =============================================================================
# EPISODE 3 (3:09 a.m.) — "COUNT YOUR DOORS"
# =============================================================================
EP3_TITLE = "3:09 a.m. A studio flat only has TWO doors 🚪"
EP3_DESC = (
    "You locked yourself back inside—and found a third half-size door beside the fridge.\n"
    "Would YOU listen to the voice coming from your kitchen sink? #creepydilemmas #scarystories #animatedhorror #backrooms"
)
ep3_chars = [CHAR_NARRATOR, make_inspector(voice_filter="door_muffle", accessory="none"), make_neighbor("pipe_echo")]

EP3 = build_episode(3, "COUNT YOUR DOORS", EP3_TITLE, EP3_DESC, [
    clip(3, 1, "The Third Door", EP3_TITLE, EP3_DESC, (3, 9, 0), "pulse", 122, (150, 162), 40, ep3_chars, [
        beat("ep3_c1_b1", 3.0, "door_count_wall", "hallway_dark",
             "Crouched inside Flat 4B: wide wall shows Front Door, Bathroom Door, and an eerie half-height third door beside the fridge.",
             "3:09 a.m. You bolt back inside—and count three doors.",
             sfx="sting", shake=12, zoom=(1.0, 1.12), pulse=126,
             props={"thirdDoorHighlight": False, "paintedKeyhole": False}),
        beat("ep3_c1_b2", 3.5, "door_count_wall", "hallway_dark",
             "Crimson dashed circle locks onto the miniature yellow-painted third door with its tiny brass latch.",
             "Rule seven: count your doors. A studio only has two.",
             sfx="heartbeat", shake=5, zoom=(1.10, 1.20), rule="RULE 7: COUNT YOUR DOORS", hl="#EF4444", pulse=130,
             props={"thirdDoorHighlight": True}),
        beat("ep3_c1_b3", 3.5, "door_count_wall", "hallway_dark",
             "Close focus on the original front door: faint brush strokes show a fake keyhole painted onto solid drywall.",
             "If a third appears, never open the original one again.",
             sfx="creak", shake=6, zoom=(1.18, 1.26), pan=(-30, 0), pulse=134,
             props={"paintedKeyhole": True}),
    ]),

    clip(3, 2, "The Voice in the Plughole", EP3_TITLE, EP3_DESC, (3, 9, 10), "pulse", 134, (162, 172), 39, ep3_chars, [
        beat("ep3_c2_b1", 3.0, "sink_drain_pov", "hallway_dark",
             "Top-down stainless kitchen sink basin; dark circular plughole grate vibrates with subtle concentric water rings.",
             "Then someone whispers your name—from inside your kitchen plughole.",
             sfx="clink", shake=7, zoom=(1.0, 1.14), pulse=138,
             props={"plugholeRipples": True}),
        beat("ep3_c2_b2", 3.5, "sink_drain_pov", "hallway_dark",
             "Extreme macro into dark drain perforations; pulsing cyan-white whisper waves rise from deep inside the pipe.",
             "\"Love, it's Mrs. Vane. Don't use your front door anymore.\"",
             sfx="none", shake=4, zoom=(1.14, 1.24), speaker="neighbor", tag="MRS. VANE (4A)", hl="#38BDF8", pulse=140,
             props={"plugholeRipples": True, "pipeEyeGlint": True}),
        beat("ep3_c2_b3", 3.5, "sink_drain_pov", "hallway_dark",
             "Heavy metallic pipe groan shudders the faucet; her frantic cramped whisper echoes up the drain.",
             "\"He already folded 4A into the pipes. He's downsizing you next.\"",
             sfx="plaster_groan", shake=9, zoom=(1.22, 1.32), speaker="neighbor", tag="MRS. VANE (4A)", hl="#38BDF8", pulse=144,
             props={"plugholeRipples": True, "pipeEyeGlint": True}),
    ]),

    clip(3, 3, "The Breathing Sofa", EP3_TITLE, EP3_DESC, (3, 9, 20), "pulse", 144, (172, 182), 39, ep3_chars, [
        beat("ep3_c3_b1", 3.2, "bedroom_corner", "hallway_dark",
             "Dim flat corner beneath the low ceiling; worn armchair sofa sits invitingly in shadow.",
             "Your knees buckle under the ceiling. You reach for your sofa.",
             sfx="heartbeat", shake=6, zoom=(1.0, 1.10), pulse=146,
             props={"sofaExhale": True}),
        beat("ep3_c3_b2", 3.4, "bedroom_corner", "hallway_dark",
             "Sofa cushion visibly deflates with a ghostly warm sigh cloud; faint human shoulder silhouette bulges under fabric.",
             "Rule eight: never sit on your sofa. It just exhaled.",
             sfx="creak", shake=11, zoom=(1.10, 1.20), rule="RULE 8: DON'T SIT DOWN", hl="#EF4444", pulse=150,
             props={"sofaExhale": True, "shoulderBulge": True}),
        beat("ep3_c3_b3", 3.4, "bedroom_corner", "hallway_dark",
             "Cushion seam unzips on its own, exposing a stiff warm cardboard spine cutout stitched inside.",
             "Beneath the cloth is a warm cutout traced to your spine.",
             sfx="zip", shake=9, zoom=(1.18, 1.28), pulse=152,
             props={"cushionZipper": True}),
    ]),

    clip(3, 4, "The Spirit Level in the Dark", EP3_TITLE, EP3_DESC, (3, 9, 30), "pulse", 152, (182, 192), 38, ep3_chars, [
        beat("ep3_c4_b1", 3.2, "bedroom_loft", "hallway_dark",
             "Dark bathroom threshold; dangling white pull-cord swings gently beside a crimson warning icon.",
             "Rule nine: keep the bathroom light off. Listen to your wardrobe.",
             sfx="clink", shake=7, zoom=(1.0, 1.12), rule="RULE 9: LIGHTS OFF", hl="#EF4444", pulse=152,
             props={"pullCord": True}),
        beat("ep3_c4_b2", 3.4, "wardrobe_crack", "hallway_dark",
             "Pitch-dark bedroom; vertical glowing amber slit between wooden wardrobe doors with soft tapping ripples.",
             "Someone inside your wardrobe is hanging shelves—using a spirit level.",
             sfx="knock", shake=6, zoom=(1.0, 1.16), pulse=154,
             props={"spiritLevel": True}),
        beat("ep3_c4_b3", 3.4, "wardrobe_crack", "killer_peephole",
             "Macro through the wardrobe slit: yellow-cuffed wrist holds a glowing neon-green bubble level dead centre.",
             "\"Bubble's dead centre. Shame to waste a perfectly good closet.\"",
             sfx="none", shake=5, zoom=(1.16, 1.24), cast=["inspector"], speaker="inspector", tag="WARDROBE", hl="#F59E0B", pulse=156,
             props={"spiritLevel": True, "yellowCuff": True}),
    ]),

    clip(3, 5, "The Rearranged Room", EP3_TITLE, EP3_DESC, (3, 9, 40), "pulse", 156, (192, 202), 37, ep3_chars, [
        beat("ep3_c5_b1", 3.0, "bed_pov", "hallway_dark",
             "Looking back across the cramped room: your entire bed frame is mysteriously bolted sideways across the front door.",
             "You turn around—and your bed is bolted across your front door.",
             sfx="plaster_groan", shake=10, zoom=(1.0, 1.14), pulse=156,
             props={"bedBlocked": True, "dust": True}),
        beat("ep3_c5_b2", 3.5, "bedroom_corner", "hallway_dark",
             "Your lamp, trainers, and coffee mugs stand lined up along the skirting board in eerie descending height order.",
             "Every mug and shoe is lined up by height—waiting for you.",
             sfx="riser", shake=8, zoom=(1.0, 1.16), pulse=158,
             props={"heightLineup": True}),
        beat("ep3_c5_b3", 3.5, "wardrobe_crack", "hallway_dark",
             "Wardrobe latch clicks; both dark doors drift smoothly open two inches into pitch silence.",
             "The wardrobe clicks open two inches. Nothing steps out.",
             sfx="creak", shake=9, zoom=(1.0, 1.14), pulse=158,
             props={"openDoors": True}),
    ]),

    clip(3, 6, "Please Wipe Your Knees", EP3_TITLE, EP3_DESC, (3, 9, 50), "pulse", 158, (202, 212), 36, ep3_chars, [
        beat("ep3_c6_b1", 3.2, "wardrobe_crack", "letterbox_hand",
             "A pale grey hand slides a miniature coir welcome mat smoothly out from underneath the wardrobe onto your carpet.",
             "Instead, a miniature welcome mat slides smoothly onto your carpet.",
             sfx="creak", shake=7, zoom=(1.0, 1.16), pulse=160,
             props={"welcomeMat": True, "signText": "PLEASE WIPE YOUR KNEES."}),
        beat("ep3_c6_b2", 3.4, "wardrobe_crack", "letterbox_hand",
             "Tight close-up on the miniature coir mat's neat red stencil text: PLEASE WIPE YOUR KNEES.",
             "Printed in neat red letters: \"PLEASE WIPE YOUR KNEES.\"",
             sfx="heartbeat", shake=9, zoom=(1.14, 1.26), pulse=162,
             props={"welcomeMatZoom": True, "signText": "PLEASE WIPE YOUR KNEES."}),
        beat("ep3_c6_b3", 3.4, "phone_alarm", "phone_ui",
             "Sudden crimson phone glow vibrates violently on dark floorboards under your bed: INCOMING CALL: YOU.",
             "Then your phone rings under the bed. The caller is YOU.",
             sfx="sting", shake=16, flash=True, zoom=(1.0, 1.22), hl="#EF4444", pulse=166,
             props={"phone": {"caller": "YOU", "sub": "03:06 AM · UNDER BED", "mode": "incoming"}}),
    ], seam_out="black_snap"),
])


# =============================================================================
# EPISODE 4 (3:10 a.m.) — "THE CALL FROM 4 MINUTES AGO"
# =============================================================================
EP4_TITLE = "3:10 a.m. Your own number is calling from under the bed 📱"
EP4_DESC = (
    "You answered a call from yourself four minutes in the past—and your battery hit 104%.\n"
    "Would YOU hang up or look under the bed? #creepydilemmas #horrorstories #timeloop #animatedhorror"
)
ep4_chars = [CHAR_NARRATOR, make_inspector(), CHAR_ECHO, CHAR_OPERATOR]

EP4 = build_episode(4, "THE CALL FROM 4 MINUTES AGO", EP4_TITLE, EP4_DESC, [
    clip(4, 1, "Caller ID: You", EP4_TITLE, EP4_DESC, (3, 10, 0), "pulse", 134, (210, 220), 40, ep4_chars, [
        beat("ep4_c1_b1", 3.0, "phone_ui", "phone_alarm",
             "Glowing mobile phone on floorboards under bed skirt; screen displays INCOMING: MY MOBILE · 03:06 AM.",
             "3:10 a.m. Your own number is calling from under your bed.",
             sfx="buzz", shake=12, zoom=(1.0, 1.14), pulse=138,
             props={"phone": {"caller": "MY MOBILE", "sub": "03:06 AM", "battery": 100, "mode": "incoming"}}),
        beat("ep4_c1_b2", 3.5, "bed_pov", "phone_ui",
             "You drag the phone out from under the bed with a bent wire coat hanger without looking underneath.",
             "You drag it out with a hanger and hit speakerphone.",
             sfx="heartbeat", shake=6, zoom=(1.0, 1.12), pulse=142,
             props={"coatHangerPhone": True}),
        beat("ep4_c1_b3", 3.5, "phone_ui", "phone_alarm",
             "Cracked glass screen glows crimson; frantic jagged voice waveform spikes across the speaker call.",
             "\"Stop! Don't look through the peephole! It's 3:06—don't look!\"",
             sfx="static_beep", shake=8, zoom=(1.08, 1.18), speaker="you_echo", tag="YOU (3:06)", hl="#EF4444", pulse=146,
             props={"phone": {"caller": "YOU (3:06 AM)", "sub": "SPEAKER ON", "battery": 101, "mode": "call"}}),
    ]),

    clip(4, 2, "Measuring Your Pupils", EP4_TITLE, EP4_DESC, (3, 10, 10), "pulse", 146, (220, 230), 39, ep4_chars, [
        beat("ep4_c2_b1", 3.3, "phone_ui", "phone_alarm",
             "Voice waveform spikes wildly as the phone battery readout ticks upward to 101% in crimson.",
             "\"The tape isn't for your feet—the peephole measures your pupils!\"",
             sfx="riser", shake=7, zoom=(1.0, 1.14), speaker="you_echo", tag="YOU (3:06)", hl="#EF4444", pulse=148,
             props={"phone": {"caller": "YOU (3:06 AM)", "sub": "BATTERY OVERCHARGING", "battery": 101, "mode": "call"}}),
        beat("ep4_c2_b2", 3.3, "peephole_pov", "killer_peephole",
             "Flashback glitch of Episode 1's brass peephole—with glowing red optical laser calipers scanning a human pupil.",
             "Four minutes ago, you looked right into his glass lens.",
             sfx="shutter", shake=11, flash=True, zoom=(1.0, 1.20), cast=["inspector"], pulse=152,
             props={"pupilCalipers": True, "flickerLight": True}),
        beat("ep4_c2_b3", 3.4, "phone_ui", "phone_alarm",
             "Macro on phone status bar: battery climbs 101% -> 102% -> 104% with rising crimson heat shimmer.",
             "Your phone burns your palm. The battery is charging UP: 104%.",
             sfx="buzz", shake=9, zoom=(1.12, 1.24), pulse=154,
             props={"phone": {"caller": "THERMAL WARNING", "sub": "CHARGING WITHOUT CABLE", "battery": 104, "mode": "battery"}}),
    ]),

    clip(4, 3, "Never Hang Up", EP4_TITLE, EP4_DESC, (3, 10, 20), "pulse", 154, (230, 238), 38, ep4_chars, [
        beat("ep4_c3_b1", 3.2, "mirror_lag", "phone_ui",
             "Dark glossy phone glass reflects your silhouette face—eyes blinking half a second out of sync.",
             "Rule ten: never hang up on yourself. Watch your black screen.",
             sfx="sting", shake=10, zoom=(1.0, 1.15), rule="RULE 10: DON'T HANG UP", hl="#EF4444", pulse=156,
             props={"lagSmile": False}),
        beat("ep4_c3_b2", 3.4, "mirror_lag", "phone_ui",
             "Your reflection stays staring unblinking while its head tilts slower and curves into a calm grin without you.",
             "Your reflection blinks half a second late—and smiles without you.",
             sfx="heartbeat", shake=7, zoom=(1.14, 1.24), pulse=158,
             props={"lagSmile": True}),
        beat("ep4_c3_b3", 3.4, "phone_ui", "phone_alarm",
             "Through the crackling speaker, a distant metallic tape-slide rings out before the call cuts mid-word.",
             "\"Wait—something's sliding through my letterbox. Don't hang u—\"",
             sfx="static_beep", shake=8, zoom=(1.0, 1.12), speaker="you_echo", tag="YOU (3:06)", hl="#EF4444", pulse=160,
             props={"phone": {"caller": "YOU (3:06 AM)", "sub": "SIGNAL LOST", "battery": 105, "mode": "call"}}),
    ]),

    clip(4, 4, "GPS Inside a Cardboard Box", EP4_TITLE, EP4_DESC, (3, 10, 30), "pulse", 160, (238, 246), 38, ep4_chars, [
        beat("ep4_c4_b1", 3.2, "phone_ui", "phone_alarm",
             "Maps screen flashes open: your pulsing blue GPS dot sits inside a brown cardboard shipping parcel labelled 4B.",
             "Rule eleven: never call 999 on mobile. Check your GPS.",
             sfx="buzz", shake=9, zoom=(1.0, 1.15), rule="RULE 11: USE THE LANDLINE", hl="#EF4444", pulse=160,
             props={"phone": {"caller": "GPS LOCATION", "sub": "4B — RETURN TO SENDER", "battery": 106, "mode": "gps"}}),
        beat("ep4_c4_b2", 3.4, "phone_ui", "phone_alarm",
             "Map zooms out: zero streets exist—only neatly stacked warehouse squares labelled 4A, 4B, 4C, 4D.",
             "Your blue dot isn't on a street. It's in a shipping parcel.",
             sfx="riser", shake=7, zoom=(1.14, 1.26), pulse=162,
             props={"phone": {"caller": "WAREHOUSE GRID", "sub": "4A · 4B · 4C · 4D", "battery": 106, "mode": "gps_grid"}}),
        beat("ep4_c4_b3", 3.4, "ceiling_drop", "hallway_dark",
             "Ceiling groans down to chest height with falling dust; you drop to your knees crawling for the beige wall phone.",
             "The ceiling groans lower. You crawl toward the hallway landline.",
             sfx="plaster_groan", shake=11, zoom=(1.0, 1.12), pulse=164,
             props={"dust": True, "bulbLow": True, "heightMarks": False}),
    ]),

    clip(4, 5, "Dialling on Your Knees", EP4_TITLE, EP4_DESC, (3, 10, 40), "pulse", 164, (246, 254), 37, ep4_chars, [
        beat("ep4_c5_b1", 3.3, "hallway_dark", "phone_ui",
             "Kneeling in the cramped corridor, fingers punch glowing 9-9-9 keys on the vintage beige wall landline.",
             "On your knees, you punch 9-9-9 into the cold wall phone.",
             sfx="clink", shake=6, zoom=(1.0, 1.12), pulse=164,
             props={"landlineDial": True}),
        beat("ep4_c5_b2", 3.3, "hallway_dark", "phone_alarm",
             "Zero rings—the receiver clicks open immediately with an eerie warm static glow.",
             "It doesn't even ring once. Someone was already on the line.",
             sfx="ding", shake=4, zoom=(1.12, 1.20), pulse=162,
             props={"landlineDial": True, "lineOpen": True}),
        beat("ep4_c5_b3", 3.4, "killer_hatch", "hallway_dark",
             "Beside the coiled phone cord, fresh yellow pencil marks count down remaining ceiling height: 6... 5... 4...",
             "Fresh pencil marks beside the cord count down your remaining feet.",
             sfx="creak", shake=7, zoom=(1.0, 1.12), pulse=164,
             props={"tallyMarks": True}),
    ]),

    clip(4, 6, "The Operator's Question", EP4_TITLE, EP4_DESC, (3, 10, 50), "pulse", 164, (254, 262), 36, ep4_chars, [
        beat("ep4_c6_b1", 3.0, "phone_alarm", "phone_ui",
             "Cold cyan 999 dispatcher oscilloscope pulses smoothly across the dark handset screen.",
             "\"Emergency services. Flat 4B, fourth floor. Please hold still.\"",
             sfx="none", shake=5, zoom=(1.0, 1.12), speaker="operator", tag="999 OPERATOR", hl="#38BDF8", pulse=164,
             props={"phone": {"caller": "999 DISPATCH", "sub": "FLAT 4B · VERIFIED", "mode": "dispatch"}}),
        beat("ep4_c6_b2", 3.5, "phone_alarm", "phone_ui",
             "Your silent line registers 00:04 elapsed—you haven't spoken a single word yet.",
             "Your throat locks dry. You never gave her your address.",
             sfx="heartbeat", shake=9, zoom=(1.12, 1.22), pulse=166,
             props={"phone": {"caller": "999 DISPATCH", "sub": "MIC MUTED · ID KNOWN", "mode": "dispatch"}}),
        beat("ep4_c6_b3", 3.5, "ceiling_drop", "phone_alarm",
             "Ceiling snaps downward another two inches in a shower of plaster dust; cut to black.",
             "\"Confirm for our log: are you upright, or has folding started?\"",
             sfx="sting", shake=16, flash=True, zoom=(1.0, 1.24), speaker="operator", tag="999 OPERATOR", hl="#38BDF8", pulse=172,
             props={"dust": True, "bulbLow": True, "heightMarks": True}),
    ], seam_out="black_snap"),
])


# =============================================================================
# EPISODE 5 (3:11 a.m.) — "THE 999 DISPATCHER KNOWS YOUR MEASUREMENTS"
# =============================================================================
EP5_TITLE = "3:11 a.m. The 999 operator asked if I'd been folded yet ☎️"
EP5_DESC = (
    "You opened the curtains to scream for help—and found a wall two feet outside your window.\n"
    "Would YOU answer her 'routine height check'? #creepydilemmas #horrorstories #claustrophobia #animatedhorror"
)
ep5_chars = [CHAR_NARRATOR, make_inspector(voice_filter="door_muffle", outfit="hivis_over_coat"), CHAR_OPERATOR]

EP5 = build_episode(5, "THE 999 DISPATCHER KNOWS YOUR MEASUREMENTS", EP5_TITLE, EP5_DESC, [
    clip(5, 1, "The Compliant Storage Sleeve", EP5_TITLE, EP5_DESC, (3, 11, 0), "police", 0, (260, 270), 39, ep5_chars, [
        beat("ep5_c1_b1", 3.2, "phone_alarm", "phone_ui",
             "Dispatcher HUD displays your exact biometric card: HEIGHT 5'10, RADIATOR 21°C, STATUS: DOWNSIZING.",
             "3:11 a.m. The 999 operator reads your exact height and weight.",
             sfx="sting", shake=11, zoom=(1.0, 1.12), pulse=150,
             props={"phone": {"caller": "999 DISPATCH", "sub": "HEIGHT: 5'10 · RAD: 21C", "mode": "dispatch"}}),
        beat("ep5_c1_b2", 3.4, "phone_alarm", "phone_ui",
             "Calm green compliance checkmark pulses softly beside her steady cyan voice wave.",
             "\"Please relax. Flat 4B is becoming a compliant storage sleeve.\"",
             sfx="none", shake=4, zoom=(1.10, 1.18), speaker="operator", tag="999 OPERATOR", hl="#38BDF8", pulse=152,
             props={"phone": {"caller": "STORAGE SLEEVE 4B", "sub": "COMPLIANCE ACTIVE", "mode": "approved"}}),
        beat("ep5_c1_b3", 3.4, "bedroom_corner", "hallway_dark",
             "You drop the swaying receiver and crawl low across the floorboards toward the curtained bedroom window.",
             "You drop the phone and crawl straight for your bedroom window.",
             sfx="heartbeat", shake=8, zoom=(1.0, 1.12), pulse=154,
             props={"curtainWindow": True}),
    ], hud_label="ETA: ALREADY HERE"),

    clip(5, 2, "Do Not Tap the Glass", EP5_TITLE, EP5_DESC, (3, 11, 10), "police", 0, (270, 280), 39, ep5_chars, [
        beat("ep5_c2_b1", 3.0, "window_concrete_wall", "hallway_dark",
             "Curtains yank open expecting night sky—instead a solid matte-grey concrete slab sits two feet outside the glass.",
             "You rip open the curtains. The street outside is gone.",
             sfx="bang", shake=13, flash=True, zoom=(1.0, 1.15), pulse=158,
             props={"stickyTap": False}),
        beat("ep5_c2_b2", 3.5, "window_concrete_wall", "hallway_dark",
             "Close-up on the concrete wall inches from glass: a bright yellow Post-it note faces directly into your room.",
             "A solid grey wall sits two feet away with a sticky note.",
             sfx="riser", shake=7, zoom=(1.14, 1.24), pulse=160,
             props={"signText": "DO NOT TAP THE GLASS."}),
        beat("ep5_c2_b3", 3.5, "window_concrete_wall", "hallway_dark",
             "Crimson acoustic tap ripples bloom from behind the solid concrete right behind the yellow sticky note.",
             "\"DO NOT TAP THE GLASS.\" Something taps back from behind it.",
             sfx="knock", shake=10, zoom=(1.22, 1.32), pulse=164,
             props={"stickyTap": True, "signText": "DO NOT TAP THE GLASS."}),
    ], hud_label="ETA: ALREADY HERE"),

    clip(5, 3, "Routine Height Check", EP5_TITLE, EP5_DESC, (3, 11, 20), "police", 0, (280, 294), 38, ep5_chars, [
        beat("ep5_c3_b1", 3.2, "phone_alarm", "phone_ui",
             "Dangling landline speaker pulses politely on the carpet in the cramped room.",
             "\"Tenant? Say 'Yes' three times to confirm your routine height check.\"",
             sfx="buzz", shake=6, zoom=(1.0, 1.10), speaker="operator", tag="999 OPERATOR", hl="#38BDF8", pulse=160,
             props={"phone": {"caller": "HEIGHT CHECK", "sub": "SAY 'YES' (0/3)", "mode": "dispatch"}}),
        beat("ep5_c3_b2", 3.4, "ceiling_drop", "hallway_dark",
             "Both side walls visibly press inward with crumbling plaster dust as the room narrows like a vise.",
             "Rule twelve: never say yes. Every syllable shrinks the room.",
             sfx="plaster_groan", shake=12, zoom=(1.0, 1.16), rule="RULE 12: NEVER SAY YES", hl="#EF4444", pulse=164,
             props={"wallsSqueeze": True, "dust": True, "bulbLow": True}),
        beat("ep5_c3_b3", 3.4, "phone_alarm", "phone_ui",
             "Green confirmation chime: SILENCE ACCEPTED AS 'YES' — UPDATING WALL WIDTH.",
             "\"Silence counts as 'Yes'. Thank you. Updating wall width now.\"",
             sfx="none", shake=5, zoom=(1.10, 1.18), speaker="operator", tag="999 OPERATOR", hl="#38BDF8", pulse=166,
             props={"phone": {"caller": "HEIGHT CHECK", "sub": "SILENCE = YES (3/3)", "mode": "approved"}}),
    ], hud_label="ETA: ALREADY HERE"),

    clip(5, 4, "The Smoke Alarm Eye", EP5_TITLE, EP5_DESC, (3, 11, 30), "police", 0, (294, 306), 37, ep5_chars, [
        beat("ep5_c4_b1", 3.2, "ceiling_drop", "hallway_dark",
             "Room walls pinch narrow; camera tilts upward toward the white plastic smoke alarm tucked in the ceiling corner.",
             "Rule thirteen: stop watching the door. Check your ceiling corners.",
             sfx="clink", shake=7, zoom=(1.0, 1.14), rule="RULE 13: WATCH THE CORNERS", hl="#EF4444", pulse=166,
             props={"smokeAlarmCorner": True, "wallsSqueeze": True}),
        beat("ep5_c4_b2", 3.4, "killer_hatch", "killer_peephole",
             "Macro on the plastic smoke alarm housing: its vents conceal a miniature recessed brass peephole ring.",
             "Inside your smoke alarm vent sits a tiny brass peephole.",
             sfx="riser", shake=10, zoom=(1.12, 1.26), cast=["inspector"], pulse=168,
             props={"smokeAlarmEye": True}),
        beat("ep5_c4_b3", 3.4, "killer_peephole", "killer_hatch",
             "Inside the ceiling peephole ring, a giant bloodshot eye stares straight down at you—and slowly winks.",
             "A bloodshot eye stares straight down at you—and winks.",
             sfx="sting", shake=14, flash=True, zoom=(1.0, 1.22), cast=["inspector"], pulse=172,
             props={"giantEyeWink": True}),
    ], hud_label="ETA: ALREADY HERE"),

    clip(5, 5, "Not a Fire Chirp", EP5_TITLE, EP5_DESC, (3, 11, 40), "police", 0, (306, 316), 37, ep5_chars, [
        beat("ep5_c5_b1", 3.0, "killer_hatch", "ceiling_drop",
             "Blinding white camera shutter burst flashes straight out of the ceiling smoke alarm lens.",
             "Your smoke alarm doesn't chirp. It fires a camera shutter.",
             sfx="shutter", shake=12, flash=True, zoom=(1.0, 1.15), pulse=170,
             props={"smokeAlarmEye": True, "cameraFlash": True}),
        beat("ep5_c5_b2", 3.5, "hallway_dark", "door_chain",
             "On the front door, the brass peephole slowly melts/slides downward along the wood grain until it stops at knee height.",
             "Your door's peephole slides down the wood to knee height.",
             sfx="plaster_groan", shake=8, zoom=(1.0, 1.12), pulse=170,
             props={"slidingPeephole": True, "dust": True}),
        beat("ep5_c5_b3", 3.5, "phone_alarm", "phone_ui",
             "Phone screen flashes green: INSPECTION PHOTO APPROVED — OFFICERS AT DOOR.",
             "\"Lovely posture. Two officers are knocking now. Do let them in.\"",
             sfx="ding", shake=6, zoom=(1.0, 1.14), speaker="operator", tag="999 OPERATOR", hl="#38BDF8", pulse=172,
             props={"phone": {"caller": "PHOTO APPROVED", "sub": "2 OFFICERS OUTSIDE", "mode": "approved"}}),
    ], hud_label="OFFICERS: AT DOOR"),

    clip(5, 6, "Blue Lights Under the Door", EP5_TITLE, EP5_DESC, (3, 11, 50), "police", 0, (316, 324), 36, ep5_chars, [
        beat("ep5_c6_b1", 3.2, "door_chain", "hallway_dark",
             "Alternating blue and crimson strobe light flashes wildly through the door crack across cramped floorboards.",
             "Flashing blue lights bleed under your door. Sirens echo outside.",
             sfx="siren_tinny", shake=9, zoom=(1.0, 1.14), pulse=172,
             props={"blueStrobe": True}),
        beat("ep5_c6_b2", 3.4, "door_chain", "hallway_dark",
             "Two sharp authoritative knocks rattle the brass chain and shake plaster dust down from overhead.",
             "\"Police! Open up, 4B! Just two officers here to help!\"",
             sfx="knock", shake=11, zoom=(1.12, 1.22), speaker="inspector", tag="\"POLICE\"", hl="#38BDF8", pulse=174,
             props={"blueStrobe": True, "dust": True}),
        beat("ep5_c6_b3", 3.4, "two_cops_stool", "killer_peephole",
             "Knee-height peephole reveal: TWO hi-vis 'policemen' stand outside with the Inspector's exact grinning face, one slightly taller.",
             "You look through the glass. Both policemen have HIS face.",
             sfx="sting", shake=17, flash=True, zoom=(1.0, 1.20), cast=["inspector"], hl="#EF4444", pulse=178,
             props={"blueStrobe": True, "showCutoutHint": True}),
    ], hud_label="OFFICERS: 2 (?)", seam_out="black_snap"),
])


# =============================================================================
# EPISODE 6 (3:12 a.m.) — "NEVER OPEN THE DOOR FOR TWO POLICEMEN"
# =============================================================================
EP6_TITLE = "3:12 a.m. The second policeman is standing on a stool 🚔"
EP6_DESC = (
    "Flashing blue lights outside your door—until you see the cheap bike lamp on his collar.\n"
    "What would YOU do when the smiling stops? #creepydilemmas #animatedhorror #scarystories #plottwist"
)
ep6_chars_cop = [
    CHAR_NARRATOR,
    make_inspector(voice_filter="door_muffle", outfit="hivis_over_coat", accessory="bike_lamp"),
    make_neighbor("bluetooth_tinny"),
]
ep6_chars_mad = [
    CHAR_NARRATOR,
    make_inspector(voice_filter="clean", outfit="trenchcoat", expression="scowl", accessory="none"),
    make_neighbor("bluetooth_tinny"),
]

EP6 = build_episode(6, "NEVER OPEN THE DOOR FOR TWO POLICEMEN", EP6_TITLE, EP6_DESC, [
    clip(6, 1, "The Stool & The Cardboard Badge", EP6_TITLE, EP6_DESC, (3, 12, 0), "police", 0, (320, 336), 39, ep6_chars_cop, [
        beat("ep6_c1_b1", 3.2, "two_cops_stool", "killer_peephole",
             "Peephole fisheye: Inspector in awkward hi-vis vest beside a visibly flat 2D cardboard cutout of himself propped on a kitchen stool.",
             "3:12 a.m. Look closer at the second policeman outside your door.",
             sfx="sting", shake=12, zoom=(1.0, 1.14), cast=["inspector"], pulse=158,
             props={"blueStrobe": True, "showCutoutDetail": True}),
        beat("ep6_c1_b2", 3.4, "two_cops_stool", "killer_peephole",
             "Tight zoom on the cutout: crooked cardboard badge reads POLIS (REAL) with a tiny Bluetooth speaker taped under its chin.",
             "He's a flat cardboard cutout propped on your kitchen stool.",
             sfx="siren_tinny", shake=6, zoom=(1.12, 1.24), pan=(35, 10), cast=["inspector"], pulse=160,
             props={"blueStrobe": True, "showCutoutDetail": True}),
        beat("ep6_c1_b3", 3.4, "two_cops_stool", "killer_peephole",
             "Inspector reaches behind the cutout's stiff shoulder to cheerfully puppet-wave its cardboard arm.",
             "\"Evening, citizen! My partner here agrees you're terribly overdue!\"",
             sfx="none", shake=5, zoom=(1.18, 1.26), cast=["inspector"], speaker="inspector", tag="\"POLICE\"", hl="#38BDF8", pulse=162,
             props={"blueStrobe": True, "showCutoutDetail": True, "waveCutoutArm": True}),
    ], hud_label="OFFICERS: 1.5"),

    clip(6, 2, "The Cycling Lamp", EP6_TITLE, EP6_DESC, (3, 12, 10), "police", 0, (336, 352), 38, ep6_chars_cop, [
        beat("ep6_c2_b1", 3.2, "letterbox_hand", "door_chain",
             "Low letterbox slit view: alternating blue LED strobe bounces awkwardly off the bottom hem of a wet yellow raincoat.",
             "Rule fourteen: check the floor under flashing blue police lights.",
             sfx="siren_tinny", shake=7, zoom=(1.0, 1.14), rule="RULE 14: CHECK THE FLOOR", hl="#EF4444", pulse=162,
             props={"blueStrobe": True, "coatHemFloor": True}),
        beat("ep6_c2_b2", 3.4, "two_cops_stool", "killer_peephole",
             "Close-up on a cheap black plastic cycling strobe clipped crookedly onto his yellow trenchcoat collar.",
             "There is no patrol car. That's a bike lamp on his collar.",
             sfx="clink", shake=8, zoom=(1.0, 1.18), cast=["inspector"], pulse=164,
             props={"blueStrobe": True, "bikeLampZoom": True}),
        beat("ep6_c2_b3", 3.4, "two_cops_stool", "killer_peephole",
             "Inspector taps the tiny taped Bluetooth speaker with one pale grey thumb; blue LED blinks PLAY.",
             "He taps a tiny Bluetooth speaker—and plays a familiar voice.",
             sfx="riser", shake=9, zoom=(1.14, 1.24), cast=["inspector"], pulse=166,
             props={"blueStrobe": True, "showCutoutDetail": True}),
    ], hud_label="OFFICERS: 1.5"),

    clip(6, 3, "The Scratched Voice Loop", EP6_TITLE, EP6_DESC, (3, 12, 20), "police", 0, (352, 366), 38, ep6_chars_cop, [
        beat("ep6_c3_b1", 3.2, "door_chain", "hallway_dark",
             "Blue cycling strobe flickers across the door chain as Mrs. Vane's tinny voice rattles through the gap.",
             "\"Please, love, it's Mrs. Vane! Open the door for the police!\"",
             sfx="static_beep", shake=6, zoom=(1.0, 1.12), speaker="neighbor", tag="SPEAKER (4A)", hl="#38BDF8", pulse=166,
             props={"blueStrobe": True}),
        beat("ep6_c3_b2", 3.4, "door_chain", "hallway_dark",
             "Audio glitches sharply; synthetic warning text BEEP — LOW BATTERY flashes across the doorway gap.",
             "Rule fifteen: never trust familiar voices. Her recording just said \"low battery.\"",
             sfx="static_beep", shake=10, zoom=(1.12, 1.22), rule="RULE 15: TRUST NO VOICE", hl="#EF4444", pulse=168,
             props={"blueStrobe": True, "lowBatterySkip": True}),
        beat("ep6_c3_b3", 3.4, "two_cops_stool", "killer_peephole",
             "Inspector freezes completely; beside him, the flat cardboard policeman tips sideways off the stool and crashes flat.",
             "You let out a tiny breath. The cardboard policeman falls over.",
             sfx="heartbeat", shake=8, zoom=(1.0, 1.16), cast=["inspector"], pulse=170,
             props={"blueStrobe": False, "cutoutFallen": True}),
    ], hud_label="OFFICERS: 1.0"),

    clip(6, 4, "When the Smiling Stops", EP6_TITLE, EP6_DESC, (3, 12, 30), "police", 0, (366, 382), 36, ep6_chars_mad, [
        beat("ep6_c4_b1", 3.2, "killer_grin", "killer_peephole",
             "Bone-chilling tonal snap: the Inspector's fixed grin vanishes into a hollow furious scowl as the bike lamp clicks dead.",
             "Rule sixteen: if he stops smiling, leave the hallway immediately.",
             sfx="sting", shake=14, flash=True, zoom=(1.0, 1.20), cast=["inspector"], rule="RULE 16: RUN IF HE STOPS", hl="#EF4444", pulse=176,
             props={"expressionOverride": "scowl"}),
        beat("ep6_c4_b2", 3.4, "killer_grin", "killer_peephole",
             "Pitch-black corridor except his wide dilated bloodshot eyes glaring straight through the glass.",
             "\"You broke the inspection script. Now we skip the tape measure.\"",
             sfx="bang", shake=13, zoom=(1.18, 1.28), cast=["inspector"], speaker="inspector", tag="OUTSIDE", hl="#EF4444", pulse=180,
             props={"expressionOverride": "scowl"}),
        beat("ep6_c4_b3", 3.4, "letterbox_hand", "door_breach",
             "Letterbox flap blasts inward; BOTH pale grey arms shove through up to the yellow cuffs, clawing up for the chain.",
             "Both arms slam through your letterbox, clawing straight for the chain.",
             sfx="bang", shake=16, zoom=(1.0, 1.18), cast=["inspector"], pulse=184,
             props={"twoArmsReach": True}),
    ], hud_label="SIGNAL LOST"),

    clip(6, 5, "Nowhere Left to Stand", EP6_TITLE, EP6_DESC, (3, 12, 40), "police", 0, (382, 398), 35, ep6_chars_mad, [
        beat("ep6_c5_b1", 3.0, "flat_lock_snap", "door_chain",
             "Brass chain screws rip clean out of the splintered wood frame in a burst of debris.",
             "The chain tears clean off the wood. Your flat is open.",
             sfx="bang", shake=18, flash=True, zoom=(1.0, 1.16), pulse=186,
             props={"chainRip": True, "unlocked": True, "dust": True}),
        beat("ep6_c5_b2", 3.5, "ceiling_drop", "hallway_dark",
             "Extreme suffocation: cracked plaster ceiling sits three feet high, walls crushed inward to the width of a cupboard.",
             "Your room is now three feet high—barely wider than a coffin.",
             sfx="plaster_groan", shake=12, zoom=(1.0, 1.14), pulse=188,
             props={"wallsSqueeze": True, "extremeCrush": True, "dust": True, "bulbLow": True}),
        beat("ep6_c5_b3", 3.5, "door_count_wall", "hallway_dark",
             "On your belly staring at the only opening that still fits your shoulders: the miniature third door standing ajar.",
             "Only one opening fits your body: that tiny third door.",
             sfx="heartbeat", shake=10, zoom=(1.0, 1.18), pulse=186,
             props={"thirdDoorHighlight": True, "thirdDoorOpen": True}),
    ], hud_label="BREACH"),

    clip(6, 6, "The Crawl Into the Box", EP6_TITLE, EP6_DESC, (3, 12, 50), "police", 0, (398, 412), 34, ep6_chars_mad, [
        beat("ep6_c6_b1", 3.2, "door_count_wall", "door_breach",
             "Yellow trenchcoat hem and wet boots step across your splintered threshold; you dive headfirst into the tiny hatch.",
             "Yellow boots step inside behind you. You dive into the hatch.",
             sfx="riser", shake=14, zoom=(1.0, 1.24), pulse=188,
             props={"thirdDoorOpen": True, "yellowBootsShadow": True}),
        beat("ep6_c6_b2", 3.4, "box_peephole_inside", "hallway_dark",
             "Pitch-black raw plywood walls press against both elbows as you yank the miniature door shut behind your heels.",
             "You slam it shut in pitch black—walls brushing both elbows.",
             sfx="bang", shake=16, flash=True, zoom=(1.0, 1.14), pulse=184,
             props={"pitchDark": True}),
        beat("ep6_c6_b3", 3.4, "box_peephole_inside", "hallway_dark",
             "Heavy iron slide-bolt clangs locked from outside; a thin pale beam pierces a single brass peephole right ahead.",
             "\"Perfect fit. Enjoy your shift, 4B.\" A heavy bolt locks outside.",
             sfx="bolt_latch", shake=15, zoom=(1.14, 1.24), speaker="inspector", tag="OUTSIDE BOX", hl="#F59E0B", pulse=182,
             props={"boltLockedFlash": True}),
    ], hud_label="LOCKED IN", seam_out="black_snap"),
])


# =============================================================================
# EPISODE 7 FINALE (3:13 -> 3:07 a.m.) — "WHO WAS LOOKING THROUGH THE PEEPHOLE?"
# =============================================================================
EP7_TITLE = "3:13 a.m. You were NEVER inside Flat 4B... (Finale) 👁️"
EP7_DESC = (
    "You hid inside the third door—only to find a yellow coat and a brass tape measure waiting.\n"
    "Watch how the ending loops straight back into Part 1. #creepydilemmas #horrorfinale #plottwist #animatedhorror"
)
ep7_chars = [
    CHAR_NARRATOR,
    make_inspector(voice_filter="clean", outfit="trenchcoat", expression="stitched_grin", accessory="tape_measure"),
    CHAR_ECHO,
]

EP7 = build_episode(7, "WHO WAS LOOKING THROUGH THE PEEPHOLE?", EP7_TITLE, EP7_DESC, [
    clip(7, 1, "Shoulder-Wide Box", EP7_TITLE, EP7_DESC, (3, 13, 0), "countdown", 60, (120, 135), 38, ep7_chars, [
        beat("ep7_c1_b1", 3.2, "box_peephole_inside", "hallway_dark",
             "First-person POV inside a raw wooden box barely wider than your shoulders; single pinhole beam ahead.",
             "3:13 a.m. You're locked inside a wooden box beside your kitchen.",
             sfx="sting", shake=11, zoom=(1.0, 1.12), pulse=156,
             props={"boxPinch": 0.25}),
        beat("ep7_c1_b2", 3.4, "box_peephole_inside", "hallway_dark",
             "Rough plywood presses both elbows; directly at eye level sits a reverse gleaming brass peephole lens.",
             "You can't turn around. Just a brass peephole at eye level.",
             sfx="heartbeat", shake=5, zoom=(1.12, 1.20), pulse=158,
             props={"boxPinch": 0.35}),
        beat("ep7_c1_b3", 3.4, "box_peephole_inside", "hallway_dark",
             "Below the peephole sits a horizontal brass mail slot—and hanging on a side peg brushes a damp yellow coat.",
             "Below it sits a brass slot. Beside you hangs a yellow coat.",
             sfx="creak", shake=6, zoom=(1.18, 1.26), pulse=160,
             props={"boxPinch": 0.4, "yellowCoatPeg": True}),
    ], mode="loop"),

    clip(7, 2, "Looking Into the Full-Size Flat", EP7_TITLE, EP7_DESC, (3, 13, 10), "countdown", 60, (135, 150), 38, ep7_chars, [
        beat("ep7_c2_b1", 3.2, "peephole_pov", "box_peephole_inside",
             "Reverse brass peephole view looking INTO a brightly lit, full-size, normal-height Flat 4B interior.",
             "You press your eye to glass—expecting your crushed, dark kitchen.",
             sfx="riser", shake=6, zoom=(1.0, 1.14), pulse=162,
             props={"reverseFlatInterior": True}),
        beat("ep7_c2_b2", 3.4, "peephole_pov", "box_peephole_inside",
             "Inside the full-size flat, a drowsy bare-footed silhouette in pajamas walks straight toward the front door.",
             "Instead, you see a full-size flat—and someone wearing your pajamas.",
             sfx="heartbeat", shake=8, zoom=(1.12, 1.22), pulse=164,
             props={"reverseFlatInterior": True, "pajamaTenant": True}),
        beat("ep7_c2_b3", 3.4, "box_peephole_inside", "peephole_pov",
             "Plywood box walls groan visibly inward, squeezing your chest forward against the brass glass.",
             "The box behind your spine groans inward—crushing your ribs forward.",
             sfx="plaster_groan", shake=11, zoom=(1.10, 1.24), pulse=168,
             props={"boxPinch": 0.72, "dust": True}),
    ], mode="loop"),

    clip(7, 3, "The Voice Comes Out Wrong", EP7_TITLE, EP7_DESC, (3, 13, 20), "countdown", 60, (150, 165), 37, ep7_chars, [
        beat("ep7_c3_b1", 3.2, "box_peephole_inside", "hallway_dark",
             "Impact shockwaves rattle the plywood walls as the lid drops another inch onto your head.",
             "Rule seventeen: never bang the glass. It only tightens the lid.",
             sfx="bang", shake=12, zoom=(1.0, 1.14), rule="RULE 17: DON'T BANG GLASS", hl="#EF4444", pulse=170,
             props={"boxPinch": 0.85, "dust": True}),
        beat("ep7_c3_b2", 3.4, "box_peephole_inside", "hallway_dark",
             "Tight plywood walls compress your throat toward the thin brass slot as breath fogs the lens.",
             "You try to scream \"RUN!\"—but your voice comes out polite.",
             sfx="creak", shake=7, zoom=(1.14, 1.22), pulse=168,
             props={"boxPinch": 0.90}),
        beat("ep7_c3_b3", 3.4, "killer_grin", "killer_peephole",
             "Reflection inside the brass lens: your terrified wide bloodshot eyes above cheeks pulled into a breathless grin.",
             "\"Lovely ankles...\" Your own throat whispers it without your permission.",
             sfx="sting", shake=10, zoom=(1.0, 1.16), cast=["inspector"], speaker="inspector", tag="YOUR VOICE", hl="#F59E0B", pulse=172,
             props={"condensation": True}),
    ], mode="loop"),

    clip(7, 4, "The Badge Around Your Neck", EP7_TITLE, EP7_DESC, (3, 13, 30), "countdown", 60, (165, 175), 37, ep7_chars, [
        beat("ep7_c4_b1", 3.2, "box_peephole_inside", "hallway_dark",
             "Red glow from the peephole washes down over your own chest inside the suffocating box.",
             "Rule eighteen: look down. Check the lanyard around your neck.",
             sfx="clink", shake=8, zoom=(1.0, 1.14), rule="RULE 18: CHECK YOUR BADGE", hl="#EF4444", pulse=170,
             props={"lanyardReveal": True}),
        beat("ep7_c4_b2", 3.4, "box_peephole_inside", "killer_peephole",
             "POV looking straight down at your own yellow trenchcoat lapels and white badge: NEW YOU — UNIT 4B.",
             "You're already in the yellow coat. Your badge says \"NEW YOU\".",
             sfx="riser", shake=10, zoom=(1.12, 1.24), pulse=172,
             props={"lanyardReveal": True, "yellowCoatWorn": True}),
        beat("ep7_c4_b3", 3.4, "box_peephole_inside", "tape_measure_slot",
             "Your trembling fingers hold a coiled brass tape measure engraved in black: MEASURE THEM TO BREATHE.",
             "A brass tape sits in your palm: \"MEASURE THEM TO BREATHE.\"",
             sfx="zip", shake=11, zoom=(1.20, 1.30), pulse=174,
             props={"tapeEngraved": True}),
    ], mode="loop"),

    clip(7, 5, "The Rules of the Shift", EP7_TITLE, EP7_DESC, (3, 13, 40), "countdown", 60, (175, 110), 39, ep7_chars, [
        beat("ep7_c5_b1", 3.2, "box_peephole_inside", "tape_measure_slot",
             "Box walls crush painfully close—then freeze the instant your hand feeds the yellow brass tip into the slot.",
             "The walls stop crushing your lungs the second you feed the blade.",
             sfx="plaster_groan", shake=13, zoom=(1.0, 1.16), pulse=168,
             props={"boxPinch": 0.92, "feedTape": True}),
        beat("ep7_c5_b2", 3.4, "tape_measure_slot", "box_peephole_inside",
             "Through the slot, the yellow tape glides across the new tenant's floor toward bare toes as the box widens.",
             "One inch out—one gasp of air. You finally understand him.",
             sfx="creak", shake=7, zoom=(1.0, 1.16), pulse=148,
             props={"tapeExtension": [0.15, 0.72], "flickerLight": True}),
        beat("ep7_c5_b3", 3.4, "phone_alarm", "peephole_pov",
             "Inside the flat ahead, the clock glitches violently backward: 03:13 -> 03:07 AM.",
             "The clock snaps back to 3:07. The tenant steps toward your eye.",
             sfx="static_beep", shake=9, zoom=(1.0, 1.15), speaker="you_echo", tag="INSIDE FLAT", hl="#EF4444", pulse=132,
             props={"phone": {"caller": "TIME RESET", "sub": "03:13 AM -> 03:07 AM", "mode": "glitch307"}}),
    ], mode="loop"),

    clip(7, 6, "Seamless Full-Series Loop", EP7_TITLE, EP7_DESC, (3, 7, 0), "countdown", 60, (60, 0), 42, ep7_chars, [
        beat("ep7_c6_b1", 3.2, "peephole_pov", "killer_peephole",
             "Through the circular brass lens, a pair of terrified eyes presses straight up to yours from inside the flat.",
             "Every inspector was a tenant who crawled into the third door.",
             sfx="heartbeat", shake=8, zoom=(1.0, 1.14), pulse=118,
             props={"reverseFlatInterior": True, "terrifiedEyesClose": True}),
        beat("ep7_c6_b2", 3.4, "killer_peephole", "peephole_pov",
             "Camera pulls outside through the peephole revealing YOU in the yellow trenchcoat, holding the 4B reel, forced to smile.",
             "If you don't fold the next tenant, the box finishes you.",
             sfx="riser", shake=11, zoom=(1.10, 1.22), cast=["inspector"], pulse=108,
             props={"flickerLight": True}),
        beat("ep7_c6_b3", 3.4, "tape_measure_slot", "letterbox_hand",
             "Identical opening frame to Episode 1 Clip 1 Beat 1: brass tape slides smoothly through letterbox toward bare feet.",
             "So you keep smiling, push the blade forward—and wait for...",
             sfx="sting", shake=12, flash=False, zoom=(1.0, 1.08), pulse=98,
             props={"tapeExtension": [0.02, 0.14], "flickerLight": True}),
    ], mode="loop", seam_out="loop_seamless"),
])


for ep_obj in (EP2, EP3, EP4, EP5, EP6, EP7):
    out_file = EP_DIR / f"episode{ep_obj['episodeNumber']}_bundle.json"
    out_file.write_text(json.dumps(ep_obj, indent=2), encoding="utf-8")
    print(f"Wrote {out_file.name}")
