#!/usr/bin/env python3
"""
Recursive Learning Recorder for the `horror-shorts-producer` Antigravity skill.
Appends generalized user likes/corrections to references/learned_preferences.md,
bumps the skill version, detects categories ready for promotion (>=3 unpromoted items),
and optionally mirrors the updated global skill into a workspace `.agents/skills/` folder.
"""
import argparse
import datetime
import json
import pathlib
import re
import shutil
import sys

SKILL_ROOT = pathlib.Path(__file__).resolve().parent.parent
PREFS_FILE = SKILL_ROOT / "references" / "learned_preferences.md"

CAT_HEADERS = {
    "visual": "### Visual (`visual`)",
    "story": "### Story & Pacing (`story`)",
    "audio": "### Audio (`audio`)",
    "pipeline": "### Pipeline (`pipeline`)",
}
AVOID_HEADER = "## Explicit Corrections & Anti-Patterns (Never Repeat)"
LOG_HEADER = "## Versioned Evolution Log"


def parse_meta(text: str) -> dict:
    m = re.search(r"<!-- SKILL_META: (\{.*?\}) -->", text)
    if not m:
        return {"version": "1.2", "totalLearnings": 0, "lastUpdated": ""}
    return json.loads(m.group(1))


def bump_minor(version: str) -> str:
    parts = version.split(".")
    major = int(parts[0])
    minor = int(parts[1]) + 1 if len(parts) > 1 else 1
    return f"{major}.{minor}"


def insert_under_header(text: str, header: str, bullet: str) -> str:
    idx = text.find(header)
    if idx == -1:
        raise ValueError(f"Header not found in learned_preferences.md: {header}")
    line_end = text.find("\n", idx)
    if line_end == -1:
        return text + "\n" + bullet + "\n"
    # Find end of section (next ## or ### header)
    next_sec = re.search(r"\n#{2,3} ", text[line_end + 1:])
    if next_sec:
        insert_pos = line_end + 1 + next_sec.start()
        prefix = text[:insert_pos].rstrip("\n")
        suffix = text[insert_pos:]
        return f"{prefix}\n{bullet}\n{suffix}"
    return text.rstrip("\n") + "\n" + bullet + "\n"


def count_unpromoted(text: str, header: str) -> int:
    idx = text.find(header)
    if idx == -1:
        return 0
    sub = text[idx + len(header):]
    next_sec = re.search(r"\n#{2,3} ", sub)
    block = sub[:next_sec.start()] if next_sec else sub
    bullets = [ln for ln in block.splitlines() if ln.strip().startswith("- **[")]
    return sum(1 for b in bullets if "| PROMOTED]" not in b)


def sync_to_workspace(workspace_root: pathlib.Path):
    dest = workspace_root / ".agents" / "skills" / "horror-shorts-producer"
    dest.mkdir(parents=True, exist_ok=True)
    for item in SKILL_ROOT.rglob("*"):
        if "__pycache__" in item.parts:
            continue
        rel = item.relative_to(SKILL_ROOT)
        target = dest / rel
        if item.is_dir():
            target.mkdir(parents=True, exist_ok=True)
        else:
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(item, target)
    return dest


def main():
    ap = argparse.ArgumentParser(description="Record a recursive learning rule into horror-shorts-producer.")
    ap.add_argument("--kind", choices=["like", "avoid", "pattern"], required=True)
    ap.add_argument("--category", choices=["visual", "story", "audio", "pipeline"], required=True)
    ap.add_argument("--title", required=True, help="Short descriptive principle name")
    ap.add_argument("--rule", required=True, help="Reusable actionable engineering/creative rule")
    ap.add_argument("--context", default="User feedback", help="Short context of what triggered the learning")
    ap.add_argument("--sync-workspace", type=pathlib.Path, default=None, help="Optional workspace root to mirror skill into")
    args = ap.parse_args()

    text = PREFS_FILE.read_text(encoding="utf-8")

    # Deduplicate by normalized title
    if args.title.strip().lower() in text.lower():
        print(f"SKIP_DUPLICATE: '{args.title}' is already recorded in learned_preferences.md")
        if args.sync_workspace:
            dest = sync_to_workspace(args.sync_workspace)
            print(f"SYNCED_WORKSPACE: {dest}")
        return

    meta = parse_meta(text)
    new_ver = bump_minor(meta["version"])
    today = datetime.date.today().isoformat()
    meta["version"] = new_ver
    meta["totalLearnings"] = int(meta.get("totalLearnings", 0)) + 1
    meta["lastUpdated"] = today

    text = re.sub(
        r"<!-- SKILL_META: \{.*?\} -->",
        f"<!-- SKILL_META: {json.dumps(meta)} -->",
        text,
        count=1,
    )

    bullet = f"- **[{today} | v{new_ver}] {args.title.strip()}**: {args.rule.strip()} *(Context: {args.context.strip()})*"
    target_header = AVOID_HEADER if args.kind == "avoid" else CAT_HEADERS[args.category]
    text = insert_under_header(text, target_header, bullet)

    log_entry = f"- `v{new_ver}` ({today}): [{args.kind.upper()}/{args.category}] {args.title.strip()}."
    text = insert_under_header(text, LOG_HEADER, log_entry)

    PREFS_FILE.write_text(text, encoding="utf-8")

    unpromoted = count_unpromoted(text, target_header)
    print(f"RECORDED: v{new_ver} [{args.kind}/{args.category}] {args.title}")
    if unpromoted >= 3:
        print(f"PROMOTION_READY: '{target_header}' now has {unpromoted} unpromoted rules — consolidate into core skill docs!")

    if args.sync_workspace:
        dest = sync_to_workspace(args.sync_workspace)
        print(f"SYNCED_WORKSPACE: {dest}")


if __name__ == "__main__":
    main()
