#!/usr/bin/env python3
"""
1-Click ElevenLabs Batch Voiceover Generator for CreepyShortsGenerator Studio.
Zero external pip packages required (uses Python stdlib urllib).

Generates beat-synced MP3s pre-named by exact beat ID (e.g. ep1_c1_b1.mp3)
with context stitching (previous_text / next_text) so delivery flows naturally
across beats. Drag-and-drop the generated folder straight into index.html!

Quick Start (Windows PowerShell):
  1. Set your API key once:
       $env:ELEVENLABS_API_KEY = "sk_..."
     (or create a local `.env` file containing: ELEVENLABS_API_KEY=sk_...)
  2. List voices in your ElevenLabs account to grab Voice IDs:
       py generate_elevenlabs_voices.py --list-voices
  3. Copy voices_config.example.json -> voices_config.json and paste your Voice IDs.
  4. Preview character count without spending credits:
       py generate_elevenlabs_voices.py --episode 1 --dry-run
  5. Generate Episode 1 (18 MP3s) or the whole 7-part FLAT 4B series (126 MP3s):
       py generate_elevenlabs_voices.py --episode 1
       py generate_elevenlabs_voices.py --all
     Or any custom story voice sheet (e.g. Night Bus):
       py generate_elevenlabs_voices.py --file episodes/nightbus_ep1_elevenlabs_lines.json --out voices/nightbus_ep1
"""
import argparse
import json
import os
import pathlib
import sys
import time
import urllib.error
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent
API_BASE = "https://api.elevenlabs.io/v1"


def load_api_key(cli_key: str | None) -> str:
    if cli_key:
        return cli_key.strip()
    env_key = os.environ.get("ELEVENLABS_API_KEY", "").strip()
    if env_key:
        return env_key
    dot_env = ROOT / ".env"
    if dot_env.exists():
        for raw in dot_env.read_text(encoding="utf-8").splitlines():
            line = raw.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            if k.strip() == "ELEVENLABS_API_KEY":
                return v.strip().strip('"').strip("'")
    return ""


def api_request(method: str, path: str, api_key: str, body: dict | None = None, accept: str = "application/json") -> bytes:
    url = f"{API_BASE}{path}"
    headers = {
        "xi-api-key": api_key,
        "Accept": accept,
    }
    data = None
    if body is not None:
        headers["Content-Type"] = "application/json"
        data = json.dumps(body).encode("utf-8")
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            return resp.read()
    except urllib.error.HTTPError as e:
        err_body = e.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"ElevenLabs API HTTP {e.code} on {path}: {err_body}") from e


def list_voices(api_key: str):
    raw = api_request("GET", "/voices", api_key)
    payload = json.loads(raw.decode("utf-8"))
    voices = payload.get("voices", [])
    print(f"Found {len(voices)} voice(s) in your ElevenLabs account:\n")
    print(f"{'VOICE ID':<26} | {'NAME':<24} | {'CATEGORY':<12} | LABELS")
    print("-" * 92)
    for v in voices:
        labels = v.get("labels") or {}
        lbl_str = ", ".join(f"{k}={val}" for k, val in list(labels.items())[:4])
        print(f"{v.get('voice_id', ''):<26} | {v.get('name', '')[:24]:<24} | {v.get('category', ''):<12} | {lbl_str}")


def generate_lines(lines: list[dict], cfg: dict, out_dir: pathlib.Path, api_key: str,
                   model_override: str | None, overwrite: bool, dry_run: bool, delay_sec: float):
    roles_cfg = cfg.get("roles", {})
    model_id = model_override or cfg.get("model_id", "eleven_multilingual_v2")
    output_format = cfg.get("output_format", "mp3_44100_128")

    total_chars = 0
    to_generate = []

    for idx, row in enumerate(lines):
        beat_id = row["beatId"]
        fname = row.get("filename") or f"{beat_id}.mp3"
        ep_num = row.get("episodeNumber", 1)
        target_path = out_dir / f"ep{ep_num}" / fname if len({r.get("episodeNumber", 1) for r in lines}) > 1 else out_dir / fname

        role = row.get("voiceSlot") or "narrator"
        role_cfg = roles_cfg.get(role) or roles_cfg.get("narrator") or {}
        voice_id = (role_cfg.get("voice_id") or "").strip()

        # Prefer elevenLabsPromptText if Director 07 provided one, else plain text
        spoken_text = (row.get("elevenLabsPromptText") or row.get("text") or "").strip()
        if not dry_run and (not voice_id or voice_id.startswith("PASTE_")):
            raise ValueError(
                f"Role '{role}' has no valid voice_id in voices_config.json! "
                "Run --list-voices and paste your Voice IDs into voices_config.json."
            )

        if target_path.exists() and not overwrite:
            print(f"  [SKIP] {target_path.name} (already exists; pass --overwrite to regenerate)")
            continue

        prev_text = lines[idx - 1].get("text", "") if idx > 0 and lines[idx - 1].get("episodeNumber") == ep_num else ""
        next_text = lines[idx + 1].get("text", "") if idx + 1 < len(lines) and lines[idx + 1].get("episodeNumber") == ep_num else ""

        total_chars += len(spoken_text)
        to_generate.append((row, role, role_cfg, voice_id, spoken_text, prev_text, next_text, target_path))

    print(f"\nPlan: {len(to_generate)} MP3 file(s) | {total_chars} total characters | model={model_id} | out={out_dir}")
    if dry_run:
        for row, role, _, voice_id, txt, _, _, tpath in to_generate:
            print(f"  [DRY-RUN] {tpath.name:<18} | role={role:<9} | target={row.get('targetDurSec', 3.0):.1f}s | {txt}")
        print("\nDry run complete (0 ElevenLabs credits spent).")
        return

    generated = 0
    for row, role, role_cfg, voice_id, txt, prev_txt, next_txt, tpath in to_generate:
        tpath.parent.mkdir(parents=True, exist_ok=True)
        # Merge per-line settings with role defaults cleanly
        line_s = row.get("elevenLabsSettings") or {}
        voice_settings = {
            "stability": float(role_cfg.get("stability", line_s.get("stability", 0.55))),
            "similarity_boost": float(role_cfg.get("similarity_boost", line_s.get("similarity_boost", 0.78))),
            "style": float(role_cfg.get("style", line_s.get("style", 0.18))),
            "use_speaker_boost": bool(role_cfg.get("use_speaker_boost", True)),
        }
        if "speed" in role_cfg:
            voice_settings["speed"] = float(role_cfg["speed"])

        body = {
            "text": txt,
            "model_id": model_id,
            "voice_settings": voice_settings,
        }
        # Context stitching works cleanly on multilingual_v2 / turbo_v2_5
        if model_id != "eleven_v3":
            if prev_txt:
                body["previous_text"] = prev_txt
            if next_txt:
                body["next_text"] = next_txt

        print(f"  [GEN {generated + 1}/{len(to_generate)}] {tpath.name:<18} ({role}) -> {txt}")
        audio_bytes = api_request(
            "POST",
            f"/text-to-speech/{voice_id}?output_format={output_format}",
            api_key,
            body=body,
            accept="audio/mpeg",
        )
        tpath.write_bytes(audio_bytes)
        generated += 1
        if delay_sec > 0 and generated < len(to_generate):
            time.sleep(delay_sec)

    print(f"\nDone! Generated {generated} MP3 file(s) in {out_dir}")
    print("Next step: Open index.html and drag-and-drop all MP3s from that folder onto the Voiceover Drop Zone!")


def main():
    ap = argparse.ArgumentParser(description="Batch-generate ElevenLabs MP3 voiceovers for CreepyShortsGenerator.")
    ap.add_argument("--list-voices", action="store_true", help="List available voices & Voice IDs in your ElevenLabs account.")
    ap.add_argument("--episode", type=int, default=None, help="Generate FLAT 4B Episode N (1..7).")
    ap.add_argument("--all", action="store_true", help="Generate all 7 FLAT 4B episodes (126 lines).")
    ap.add_argument("--file", type=pathlib.Path, default=None, help="Path to any *_elevenlabs_lines.json voice sheet.")
    ap.add_argument("--config", type=pathlib.Path, default=ROOT / "voices_config.json", help="Voice ID & slider config JSON.")
    ap.add_argument("--out", type=pathlib.Path, default=None, help="Output folder for MP3 files.")
    ap.add_argument("--model", type=str, default=None, help="Override model_id (e.g. eleven_multilingual_v2, eleven_v3).")
    ap.add_argument("--api-key", type=str, default=None, help="ElevenLabs API key (or set ELEVENLABS_API_KEY env var / .env).")
    ap.add_argument("--overwrite", action="store_true", help="Regenerate MP3s even if they already exist.")
    ap.add_argument("--dry-run", action="store_true", help="Preview lines & character count without calling ElevenLabs.")
    ap.add_argument("--delay", type=float, default=0.35, help="Pause between API requests in seconds (default 0.35s).")
    args = ap.parse_args()

    api_key = load_api_key(args.api_key)
    if args.list_voices:
        if not api_key:
            print("ERROR: Set ELEVENLABS_API_KEY env var (or add to .env) first.", file=sys.stderr)
            sys.exit(1)
        list_voices(api_key)
        return

    # Resolve input voiceover script JSON
    if args.file:
        sheet_path = args.file
        default_out = ROOT / "voices" / sheet_path.stem.replace("_elevenlabs_lines", "")
    elif args.all:
        sheet_path = ROOT / "episodes" / "series_elevenlabs_lines.json"
        default_out = ROOT / "voices" / "flat4b_series"
    elif args.episode is not None:
        sheet_path = ROOT / "episodes" / f"ep{args.episode}_elevenlabs_lines.json"
        default_out = ROOT / "voices" / f"flat4b_ep{args.episode}"
    else:
        ap.print_help()
        sys.exit(1)

    if not sheet_path.exists():
        print(f"ERROR: Voice sheet not found: {sheet_path}", file=sys.stderr)
        sys.exit(1)

    cfg_path = args.config if args.config.exists() else (ROOT / "voices_config.example.json")
    cfg = json.loads(cfg_path.read_text(encoding="utf-8"))
    lines = json.loads(sheet_path.read_text(encoding="utf-8"))

    if not args.dry_run and not api_key:
        print("ERROR: Missing ElevenLabs API key. Set $env:ELEVENLABS_API_KEY='sk_...' or put it in .env", file=sys.stderr)
        sys.exit(1)

    generate_lines(
        lines=lines,
        cfg=cfg,
        out_dir=args.out or default_out,
        api_key=api_key,
        model_override=args.model,
        overwrite=args.overwrite,
        dry_run=args.dry_run,
        delay_sec=args.delay,
    )


if __name__ == "__main__":
    main()
