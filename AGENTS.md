# Project Rules — CreepyShortsGenerator (Recursive Learning Active)

This repository uses the **`horror-shorts-producer`** skill (`.agents/skills/horror-shorts-producer/` mirrored with `~/.gemini/config/skills/horror-shorts-producer/`).

## Automatic Recursive Learning Rule (ALWAYS ON)
1. **Whenever the user expresses approval or praise** (*"I like..."*, *"love that..."*, *"keep doing..."*, *"looks sick"*, *"more like this"*) **OR gives a visual/story/audio correction** (*"can't tell what that is"*, *"too dark"*, *"fix..."*):
   - Automatically extract the generalizable design/engineering principle (never store raw chat filler).
   - Run `record_learning.py` immediately with `--sync-workspace` pointing to this repository root so BOTH the global skill and `.agents/skills/horror-shorts-producer/` update together:
     ```sh
     python "C:\Users\lukag\.gemini\config\skills\horror-shorts-producer\scripts\record_learning.py" \
       --kind like|avoid|pattern --category visual|story|audio|pipeline \
       --title "<Principle Title>" --rule "<Actionable rule>" --context "<Trigger>" \
       --sync-workspace "C:\Users\lukag\.gemini\antigravity\scratch\flat-4b-studio"
     ```
   - Confirm in one brief line: `🧠 Recursive Learning saved to horror-shorts-producer (vX.Y): <Principle Title>`.
   - If the script outputs `PROMOTION_READY`, consolidate the category's rules into `SKILL.md` / reference specs and mark them `[PROMOTED]`.
2. **Pre-Flight Check:** Before modifying scenes, scripts, or rendering code, always read `.agents/skills/horror-shorts-producer/references/learned_preferences.md` so all previously liked patterns are preserved and all logged anti-patterns are prevented.
3. **Baseline Preservation:** Before major rendering engine upgrades, save a rendered `.mp4` sample in `exports/` and tag the current Git commit.

## Living Session Handoff (`HANDOFF.md`)
- **Session Start:** Read `HANDOFF.md` at the repo root together with `.agents/skills/horror-shorts-producer/references/learned_preferences.md` so you immediately know the current studio version, approved audio/visual baseline, and where we left off.
- **Session End (Mandatory before every GitHub push / milestone wrap-up):** Update `HANDOFF.md` at the repository root with the latest version/tag, recent changes, confirmed user preferences, and next steps (never store API keys or secrets) so Remote Projects and future sessions pick up cleanly.
