# Recursive Learning Protocol — Self-Improving Horror Shorts Skill

This protocol turns `horror-shorts-producer` into a **closed-loop recursive learning system** that automatically evolves every time the user expresses taste, praise, or dissatisfaction.

## 1. Automatic Signal Detection
Trigger this protocol automatically—without waiting to be asked—whenever the user gives:
- **Positive Reinforcement (`--kind like`):** *"I like..."*, *"love how X looks"*, *"keep that"*, *"this is sick"*, *"more like this"*, *"great, do that again"*.
- **Negative Correction (`--kind avoid`):** *"I can't tell what X is"*, *"looks flat/cheap"*, *"too bright"*, *"don't do X"*, *"change Y"*.
- **Structural Upgrade (`--kind pattern`):** Approving a new architecture, aesthetic, or workflow rule (e.g., switching to Hybrid Three.js PS1/VHS 3D while preserving a 2D toggle).

## 2. Principle Extraction (Generalize Before Storing)
Never dump raw conversational quotes into the skill. Convert every piece of feedback into a **reusable, verifiable engineering or creative rule**:
- *Raw user quote:* "I can't really make out what the objects are."
- *Extracted rule:* "Build every foreground object from multi-part silhouettes + 3-tone shading/rim light + material micro-textures + contact shadows in `art_props.js`; reject plain box/ellipse placeholders and label crutches."

## 3. Atomic Persistence & Dual-Root Sync
Run `scripts/record_learning.py` to log the extracted rule into `references/learned_preferences.md`, auto-increment the skill version (`v1.x`), check promotion thresholds, and mirror changes to any active workspace `.agents/skills/horror-shorts-producer/` copy:

```sh
python "C:\Users\lukag\.gemini\config\skills\horror-shorts-producer\scripts\record_learning.py" \
  --kind like \
  --category visual \
  --title "Short descriptive principle title" \
  --rule "Concrete, actionable rule to enforce in all future renders/scripts." \
  --context "What triggered this learning" \
  --sync-workspace "<optional_workspace_root>"
```

After running the script, emit a single concise confirmation line in chat:
`🧠 Recursive Learning saved to horror-shorts-producer (vX.Y): <title>`

## 4. Recursive Promotion & Consolidation (Prevent Bloat)
When `record_learning.py` reports **`PROMOTION_READY`** (3+ confirmed rules in any category: `visual`, `story`, `audio`, `pipeline`):
1. Read all rules in that category inside `references/learned_preferences.md`.
2. Distill and **promote** the core principles upward into the authoritative reference spec (`SKILL.md`, `references/object_craft_standard.md`, or `references/studio_renderer_spec.md`).
3. Mark the promoted entries `[PROMOTED]` in `references/learned_preferences.md` so the skill becomes **sharper and higher-signal over time**, never an unstructured pile of notes.

## 5. Pre-Flight Recall & QA Verification
- **Before creating any new script, scene, or renderer:** Read `references/learned_preferences.md` and actively apply every `Confirmed Like` while guarding against every `Explicit Anti-Pattern`.
- **During Visual QA:** Treat every logged rule in `learned_preferences.md` as a pass/fail gate.
