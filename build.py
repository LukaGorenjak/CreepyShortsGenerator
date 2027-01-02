import json
import pathlib
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent
SRC = ROOT / 'src'
EP_DIR = ROOT / 'episodes'

JS_ORDER = [
    'art_props.js',
    'art_characters.js',
    'art_scenes_series.js',
    'art_scenes_storage.js',
    'art_scenes_carwash.js',
    'art_scenes_fitting.js',
    'art_scenes_frontdoor.js',
    'art_scenes_curbride.js',
    'art_scenes_staircase.js',
    'art_scenes_bathroom.js',
    'art_scenes_basement.js',
    'art_scenes_garage.js',
    'art_scenes_babymonitor.js',
    'art_scenes_floor19.js',
    'art_images_shift.js',
    'art_scenes_shift.js',
    'art_scenes.js',
    'three_textures_rig.js',
    'three_action_engine.js',
    'three_engine.js',
    'hud_postfx.js',
    'audio.js',
    'exporter.js',
    'auto_qa_inspector.js',
    'elevenlabs_ui.js',
    'app.js',
]

# Syntax-check every module with Node before bundling
for fname in JS_ORDER:
    fpath = SRC / fname
    res = subprocess.run(['node', '--check', str(fpath)], capture_output=True, text=True)
    if res.returncode != 0:
        print(f'SYNTAX ERROR in {fname}:\n{res.stderr}', file=sys.stderr)
        sys.exit(1)
print(f'All {len(JS_ORDER)} JS modules passed node --check!')

# Load FLAT 4B 7-part series (Schema v2.0)
ep_files = sorted(EP_DIR.glob('episode*_bundle.json'), key=lambda p: int(p.stem.split('_')[0].replace('episode', '')))
series_eps = [json.loads(p.read_text(encoding='utf-8')) for p in ep_files]
for ep in series_eps:
    ep.setdefault('storyId', 'flat4b')

# Auto-discover additional Schema v3.0 multi-story bundles (*_ep*_bundle.json)
stories_catalog = []
extra_by_story = {}
for p in sorted(EP_DIR.glob('*_ep*_bundle.json')):
    data = json.loads(p.read_text(encoding='utf-8'))
    sid = data.get('storyId') or p.stem.split('_ep')[0]
    data['storyId'] = sid
    extra_by_story.setdefault(sid, []).append(data)

for sid, eps in extra_by_story.items():
    eps.sort(key=lambda e: int(e.get('episodeNumber', 1)))
    first = eps[0]
    slabel = 'YOUR 3 A.M. SHIFT' if (sid == 'shift3am' and len(eps) > 1) else (first.get('storyLabel') or sid.upper())
    ssub = f'v8.2.0 Dual-Reel Roulette × Photoreal + Audio Directors ({len(eps)} Shifts)' if (sid == 'shift3am' and len(eps) > 1) else (first.get('storySubtitle') or f'Schema v3.0 Kinetic Action ({len(eps)} Ep)')
    stories_catalog.append({
        'id': sid,
        'label': slabel,
        'subtitle': ssub,
        'episodes': eps,
    })

if series_eps:
    stories_catalog.append({
        'id': 'flat4b',
        'label': 'FLAT 4B (3:07 A.M.)',
        'subtitle': f'Original 7-Part Series ({len(series_eps)} × 60s)',
        'episodes': series_eps,
    })

STORY_PRIORITY = {'floor19': 0, 'babymonitor241': 1, 'garage118': 2, 'basement312': 3, 'bathroom155': 4, 'staircase236': 5, 'curbride1248': 6, 'shift3am': 7, 'frontdoor142': 8, 'fittingroom6': 9, 'carwashbay3': 10, 'lockerbay14': 11, 'flat4b': 12, 'nightbus': 13}
stories_catalog.sort(key=lambda s: (STORY_PRIORITY.get(s['id'], 99), s['id']))

stories_embedded = json.dumps(stories_catalog).replace('</', '<\\/')
series_embedded = json.dumps(series_eps).replace('</', '<\\/')

js_bundle = '\n\n'.join(
    f'// >>> {fname}\n' + (SRC / fname).read_text(encoding='utf-8')
    for fname in JS_ORDER
).replace('</script>', '<\\/script>')

HTML = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <link rel="icon" href="data:," />
  <title>BEHIND THE LATCH — Horror Shorts Studio v9.0.0</title>
  <style>
    :root {{
      --bg: #060911;
      --surface: #0c1220;
      --surface-2: #121a2d;
      --surface-3: #19243d;
      --border: rgba(148, 163, 184, 0.16);
      --border-hi: rgba(148, 163, 184, 0.34);
      --text: #f1f5f9;
      --muted: #94a3b8;
      --dim: #64748b;
      --red: #ef4444;
      --red-deep: #dc2626;
      --amber: #facc15;
      --green: #22c55e;
      --emerald: #10b981;
      --cyan: #38bdf8;
    }}
    * {{ box-sizing: border-box; }}
    html, body {{
      margin: 0; padding: 0; height: 100%;
      background: var(--bg); color: var(--text);
      font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      overflow: hidden;
      -webkit-font-smoothing: antialiased;
    }}

    /* Sleek thin dark scrollbars */
    ::-webkit-scrollbar {{ width: 7px; height: 7px; }}
    ::-webkit-scrollbar-track {{ background: transparent; }}
    ::-webkit-scrollbar-thumb {{ background: rgba(148,163,184,0.22); border-radius: 99px; }}
    ::-webkit-scrollbar-thumb:hover {{ background: rgba(148,163,184,0.38); }}

    .layout {{
      display: grid;
      grid-template-columns: minmax(360px, 470px) 1fr;
      height: 100vh;
    }}
    @media (max-width: 1020px) {{
      html, body {{ overflow: auto; }}
      .layout {{ grid-template-columns: 1fr; height: auto; }}
    }}

    /* ---- LEFT STAGE COLUMN ---- */
    .stage-col {{
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      background:
        radial-gradient(circle at 50% 28%, rgba(239,68,68,0.08), transparent 55%),
        radial-gradient(circle at 50% 35%, #11192c, #05070d 82%);
      border-right: 1px solid var(--border);
      padding: 14px 18px;
      gap: 10px;
      position: relative;
    }}
    .stage-badges {{
      width: min(100%, 424px);
      display: flex; align-items: center; justify-content: space-between; gap: 6px;
      flex-wrap: wrap;
    }}
    .stage-chip {{
      display: inline-flex; align-items: center; gap: 6px;
      background: rgba(15, 23, 42, 0.85);
      border: 1px solid var(--border);
      border-radius: 999px;
      padding: 4px 10px;
      font-size: 11px; font-weight: 700; font-family: Consolas, monospace;
      color: var(--text);
      letter-spacing: 0.3px;
    }}
    .stage-chip .live-dot {{
      width: 7px; height: 7px; border-radius: 50%; background: var(--red);
      box-shadow: 0 0 8px var(--red);
    }}
    .stage-chip.amber {{ color: var(--amber); border-color: rgba(250,204,21,0.32); }}
    .stage-chip.green {{ color: #86efac; border-color: rgba(34,197,94,0.35); }}

    .canvas-shell {{
      position: relative;
      height: min(72vh, 725px);
      aspect-ratio: 9 / 16;
      border-radius: 18px;
      overflow: hidden;
      border: 1.5px solid rgba(148,163,184,0.24);
      box-shadow:
        0 24px 64px rgba(0,0,0,0.82),
        0 0 0 1px rgba(239,68,68,0.16),
        inset 0 1px 0 rgba(255,255,255,0.08);
      background: #000;
    }}
    #stageCanvas {{ width: 100%; height: 100%; display: block; cursor: pointer; }}

    .scrub-wrap {{
      width: min(100%, 424px);
      display: flex; flex-direction: column; gap: 5px;
      background: rgba(12, 18, 32, 0.72);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 9px 12px;
    }}
    .scrub-track-box {{
      position: relative; display: flex; align-items: center;
    }}
    #scrubber {{
      width: 100%; accent-color: var(--red); cursor: pointer; margin: 0; position: relative; z-index: 2;
    }}
    .scrub-ticks {{
      position: absolute; left: 6px; right: 6px; top: 50%; height: 12px; transform: translateY(-50%);
      pointer-events: none; z-index: 1;
    }}
    .scrub-tick {{
      position: absolute; top: 0; bottom: 0; width: 1.5px;
      background: rgba(250, 204, 21, 0.42);
    }}
    .scrub-meta {{
      display: flex; justify-content: space-between; align-items: center; gap: 8px;
      font-size: 11px; font-family: Consolas, monospace; color: var(--muted);
    }}
    #timeReadout {{ color: var(--text); font-weight: 700; white-space: nowrap; flex-shrink: 0; }}
    #beatReadout {{ white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }}

    .transport-row {{
      width: min(100%, 424px);
      display: grid; grid-template-columns: 1.35fr 1fr auto; gap: 7px;
    }}
    .kbd-hint {{
      width: min(100%, 424px);
      display: flex; justify-content: center; gap: 12px; flex-wrap: wrap;
      font-size: 10.5px; color: var(--dim); font-family: Consolas, monospace;
    }}
    .kbd-hint kbd {{
      background: rgba(30,41,59,0.75); border: 1px solid var(--border);
      border-radius: 4px; padding: 1px 5px; color: var(--muted); font-size: 10px;
    }}

    /* ---- RIGHT INSPECTOR COLUMN ---- */
    .inspector-col {{
      display: flex; flex-direction: column; height: 100vh; overflow-y: auto;
      padding: 16px 22px 30px; gap: 12px;
      background: linear-gradient(180deg, #070b14 0%, #050810 100%);
    }}

    header {{
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px;
      padding-bottom: 11px;
      border-bottom: 1px solid var(--border);
    }}
    .brand {{
      display: flex; align-items: center; gap: 11px;
    }}
    .brand-icon {{
      width: 34px; height: 34px; border-radius: 10px;
      background: linear-gradient(135deg, #dc2626 0%, #7f1d1d 100%);
      border: 1px solid rgba(252,165,165,0.35);
      box-shadow: 0 0 18px rgba(239,68,68,0.35);
      display: flex; align-items: center; justify-content: center;
      font-size: 16px; font-weight: 900; color: #fff;
    }}
    h1 {{
      margin: 0; font-size: 16px; font-weight: 800; letter-spacing: 0.4px;
      display: flex; align-items: center; gap: 7px;
    }}
    .ver-pill {{
      font-size: 10px; font-family: Consolas, monospace; font-weight: 700;
      padding: 2px 6px; border-radius: 99px;
      background: rgba(250,204,21,0.14); color: var(--amber);
      border: 1px solid rgba(250,204,21,0.3);
    }}
    .sub {{ font-size: 11.5px; color: var(--muted); font-family: Consolas, monospace; margin-top: 2px; }}

    /* Sleek Pill Toggles Bar */
    .settings-bar {{
      display: flex; flex-wrap: wrap; align-items: center; gap: 7px;
    }}
    .engine-select {{
      background: var(--surface-2); color: var(--amber);
      border: 1px solid rgba(250,204,21,0.35); border-radius: 8px;
      padding: 5px 9px; font-size: 12px; font-weight: 700; cursor: pointer;
    }}
    .engine-select:focus {{ outline: none; border-color: var(--amber); }}
    .toggle-pill {{
      display: inline-flex; align-items: center; gap: 5px;
      background: var(--surface); border: 1px solid var(--border);
      border-radius: 999px; padding: 4px 10px; font-size: 11.5px; color: var(--muted);
      cursor: pointer; user-select: none; transition: all 0.15s;
    }}
    .toggle-pill:hover {{ border-color: var(--border-hi); color: var(--text); }}
    .toggle-pill input {{ accent-color: var(--red); margin: 0; cursor: pointer; }}
    .toggle-pill:has(input:checked) {{
      background: rgba(239,68,68,0.13); border-color: rgba(239,68,68,0.45); color: #fecaca;
    }}

    /* Cards */
    .card {{
      background: linear-gradient(180deg, rgba(16,24,42,0.92), rgba(11,17,30,0.95));
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 14px 15px;
      display: flex; flex-direction: column; gap: 11px;
      box-shadow: 0 8px 28px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.04);
    }}
    .card-head {{
      display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap;
    }}
    .card h2 {{
      margin: 0; font-size: 11.5px; font-weight: 800; text-transform: uppercase;
      letter-spacing: 1px; color: var(--amber);
      display: flex; align-items: center; gap: 7px;
    }}

    /* Buttons */
    .btn {{
      background: var(--surface-2); color: var(--text);
      border: 1px solid var(--border); border-radius: 9px;
      padding: 9px 13px; font-size: 12.5px; font-weight: 700;
      cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 6px;
      transition: background 0.15s, border-color 0.15s, transform 0.08s, box-shadow 0.15s;
    }}
    .btn:hover {{ background: var(--surface-3); border-color: var(--border-hi); }}
    .btn:active {{ transform: scale(0.98); }}
    .btn:disabled {{ opacity: 0.48; cursor: not-allowed; }}
    .btn-primary {{
      background: linear-gradient(135deg, #ef4444, #b91c1c);
      border-color: rgba(252,165,165,0.4); color: #fff;
      box-shadow: 0 4px 16px rgba(220,38,38,0.32);
    }}
    .btn-primary:hover {{ background: linear-gradient(135deg, #f87171, #dc2626); border-color: #fca5a5; }}
    .btn-series {{
      background: linear-gradient(135deg, #10b981, #047857);
      border-color: rgba(110,231,183,0.45); color: #ecfdf5;
      box-shadow: 0 4px 16px rgba(16,185,129,0.28);
    }}
    .btn-series:hover {{ background: linear-gradient(135deg, #34d399, #059669); border-color: #6ee7b7; }}
    .btn-accent {{
      background: linear-gradient(135deg, #eab308, #ca8a04);
      border-color: #fde047; color: #090d18;
    }}
    .btn-accent:hover {{ background: linear-gradient(135deg, #facc15, #eab308); }}
    .btn-danger-ghost {{
      background: rgba(239,68,68,0.14); color: #fca5a5; border-color: rgba(239,68,68,0.45);
    }}
    .btn-danger-ghost:hover {{ background: rgba(239,68,68,0.26); color: #fff; }}

    /* ---- CUSTOM MULTI-BOX SERIES DROPDOWN PICKER ---- */
    .series-bar {{
      display: flex; align-items: stretch; gap: 9px; flex-wrap: wrap; position: relative;
    }}
    .series-picker {{
      position: relative; flex: 1 1 310px;
    }}
    .series-trigger {{
      width: 100%;
      background: linear-gradient(135deg, #111a2e, #0b1120);
      border: 1.5px solid rgba(239,68,68,0.42);
      border-radius: 11px;
      padding: 10px 14px;
      color: var(--text);
      cursor: pointer;
      display: flex; align-items: center; justify-content: space-between; gap: 12px;
      text-align: left;
      transition: all 0.16s;
      box-shadow: 0 4px 18px rgba(0,0,0,0.32);
    }}
    .series-trigger:hover {{
      border-color: #f87171;
      background: linear-gradient(135deg, #16223c, #0f172a);
    }}
    .series-picker.open .series-trigger {{
      border-color: var(--amber);
      box-shadow: 0 0 0 2px rgba(250,204,21,0.22);
    }}
    .series-trigger-left {{
      display: flex; flex-direction: column; gap: 3px; min-width: 0;
    }}
    .series-kicker {{
      font-size: 10px; font-family: Consolas, monospace; text-transform: uppercase;
      letter-spacing: 0.9px; color: #fca5a5; display: flex; align-items: center; gap: 6px;
    }}
    .series-name-row {{
      display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
    }}
    .series-name {{
      font-size: 14.5px; font-weight: 800; color: #fff; letter-spacing: 0.2px;
    }}
    .series-meta-pills {{
      display: inline-flex; align-items: center; gap: 5px;
    }}
    .meta-tag {{
      font-size: 10px; font-family: Consolas, monospace; font-weight: 700;
      padding: 2px 7px; border-radius: 99px;
      background: rgba(148,163,184,0.14); color: #cbd5e1;
      border: 1px solid rgba(148,163,184,0.2);
    }}
    .meta-tag.parts {{ background: rgba(250,204,21,0.14); color: var(--amber); border-color: rgba(250,204,21,0.32); }}
    .meta-tag.mode {{ background: rgba(56,189,248,0.14); color: #7dd3fc; border-color: rgba(56,189,248,0.3); }}
    .series-chevron {{
      width: 28px; height: 28px; border-radius: 8px;
      background: rgba(255,255,255,0.06); border: 1px solid var(--border);
      display: flex; align-items: center; justify-content: center;
      font-size: 13px; color: var(--amber); flex-shrink: 0;
      transition: transform 0.18s;
    }}
    .series-picker.open .series-chevron {{ transform: rotate(180deg); background: rgba(250,204,21,0.16); }}

    /* Floating Multi-Box Popover Menu */
    .series-menu {{
      display: none;
      position: absolute; left: 0; right: 0; top: calc(100% + 7px);
      z-index: 60;
      background: rgba(10, 15, 28, 0.98);
      backdrop-filter: blur(14px);
      border: 1px solid rgba(250,204,21,0.38);
      border-radius: 13px;
      padding: 10px;
      box-shadow: 0 22px 60px rgba(0,0,0,0.85), 0 0 0 1px rgba(255,255,255,0.05);
    }}
    .series-picker.open .series-menu {{ display: block; }}
    .series-menu-header {{
      display: flex; justify-content: space-between; align-items: center;
      padding: 2px 4px 8px; font-size: 10.5px; font-family: Consolas, monospace;
      color: var(--muted); text-transform: uppercase; letter-spacing: 0.8px;
    }}
    .series-box-grid {{
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
      gap: 8px;
    }}
    .series-box {{
      background: #0e1628;
      border: 1.5px solid var(--border);
      border-radius: 10px;
      padding: 10px 11px;
      color: var(--muted);
      cursor: pointer;
      text-align: left;
      display: flex; flex-direction: column; gap: 6px;
      transition: all 0.14s;
      position: relative;
    }}
    .series-box:hover {{
      background: #16223b; border-color: rgba(250,204,21,0.55); transform: translateY(-1px);
    }}
    .series-box.active {{
      background: linear-gradient(135deg, rgba(239,68,68,0.18), rgba(15,23,42,0.95));
      border-color: var(--red);
      box-shadow: 0 0 0 1px rgba(239,68,68,0.35);
    }}
    .series-box-top {{
      display: flex; justify-content: space-between; align-items: flex-start; gap: 6px;
    }}
    .series-box strong {{ color: #fff; font-size: 13px; line-height: 1.25; }}
    .series-box.active strong {{ color: #fecaca; }}
    .series-box-sub {{ font-size: 11px; color: var(--muted); line-height: 1.3; }}
    .series-box-foot {{
      display: flex; align-items: center; justify-content: space-between; gap: 6px; margin-top: auto; padding-top: 2px;
    }}
    .active-check {{
      font-size: 10px; font-family: Consolas, monospace; font-weight: 800;
      color: #86efac; background: rgba(34,197,94,0.16); border: 1px solid rgba(34,197,94,0.4);
      padding: 1px 6px; border-radius: 99px;
    }}

    /* Episode & Clip Strips */
    .ep-nav-row {{
      display: flex; align-items: center; gap: 6px;
    }}
    .ep-arrow {{
      background: var(--surface-2); border: 1px solid var(--border); color: var(--muted);
      border-radius: 8px; width: 30px; height: 42px; cursor: pointer; font-size: 16px; font-weight: 700;
      display: flex; align-items: center; justify-content: center; flex-shrink: 0;
    }}
    .ep-arrow:hover {{ background: var(--surface-3); color: #fff; border-color: var(--border-hi); }}
    .ep-tabs {{
      flex: 1; display: grid; grid-template-columns: repeat(auto-fit, minmax(96px, 1fr)); gap: 6px;
    }}
    .ep-pill {{
      background: #0a101f; border: 1px solid var(--border); border-radius: 9px;
      padding: 7px 9px; color: var(--muted); cursor: pointer; text-align: left;
      display: flex; flex-direction: column; gap: 2px; font-size: 10.5px; overflow: hidden;
      transition: all 0.14s;
    }}
    .ep-pill:hover {{ background: #131d33; border-color: var(--border-hi); }}
    .ep-pill strong {{ color: var(--text); font-size: 11.5px; font-family: Consolas, monospace; }}
    .ep-pill span {{ white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }}
    .ep-pill.active {{
      border-color: var(--amber); background: rgba(250,204,21,0.14); color: #fff;
      box-shadow: 0 0 0 1px rgba(250,204,21,0.22);
    }}
    .ep-pill.active strong {{ color: var(--amber); }}

    .clip-tabs {{
      display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 6px;
    }}
    @media (max-width: 720px) {{
      .clip-tabs {{ grid-template-columns: repeat(3, minmax(0, 1fr)); }}
    }}
    .clip-pill {{
      background: #090e1c; border: 1px solid var(--border); border-radius: 8px;
      padding: 6px 8px; color: var(--muted); cursor: pointer; text-align: left;
      display: flex; flex-direction: column; gap: 1px; font-size: 10px; overflow: hidden;
      transition: all 0.14s;
    }}
    .clip-pill:hover {{ background: #121c31; border-color: var(--border-hi); }}
    .clip-pill strong {{ color: var(--text); font-size: 11px; font-family: Consolas, monospace; }}
    .clip-pill span {{ white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }}
    .clip-pill.active {{
      border-color: var(--red); background: rgba(239,68,68,0.16); color: #fff;
    }}
    .clip-pill.active strong {{ color: #fca5a5; }}

    /* Export Grid & Progress */
    .export-grid {{
      display: flex; flex-wrap: wrap; gap: 8px; align-items: center;
    }}
    .progress-track {{
      height: 8px; border-radius: 99px; background: #070b14; overflow: hidden; border: 1px solid var(--border);
    }}
    .progress-fill {{
      height: 100%; width: 0%;
      background: linear-gradient(90deg, #dc2626, #facc15, #10b981);
      transition: width 0.12s ease-out;
    }}
    .status-line {{ font-size: 11.5px; font-family: Consolas, monospace; color: var(--muted); }}

    /* ---- STUDIO WORKSPACE TABS ---- */
    .workspace-tabs {{
      display: flex; gap: 6px;
      background: var(--surface); border: 1px solid var(--border);
      border-radius: 11px; padding: 4px;
    }}
    .ws-tab {{
      flex: 1; background: transparent; border: 1px solid transparent; color: var(--muted);
      border-radius: 8px; padding: 8px 10px; font-size: 12px; font-weight: 700;
      cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 6px;
      transition: all 0.15s;
    }}
    .ws-tab:hover {{ color: var(--text); background: rgba(255,255,255,0.04); }}
    .ws-tab.active {{
      background: var(--surface-3); color: #fff;
      border-color: rgba(250,204,21,0.35);
      box-shadow: 0 2px 10px rgba(0,0,0,0.3);
    }}
    .ws-panel {{ display: none; flex-direction: column; gap: 11px; }}
    .ws-panel.active {{ display: flex; }}

    /* ElevenLabs Studio & Beats */
    .drop-zone {{
      border: 1.5px dashed rgba(148,163,184,0.32); border-radius: 10px; padding: 11px; text-align: center;
      font-size: 12px; color: var(--muted); cursor: pointer; background: rgba(7,11,20,0.65);
      transition: all 0.15s;
    }}
    .drop-zone:hover {{ border-color: var(--amber); color: var(--text); }}
    .drop-zone.dragover {{ border-color: var(--amber); color: var(--amber); background: rgba(250,204,21,0.08); }}

    .el-studio {{
      background: #080d19; border: 1px solid rgba(148,163,184,0.18); border-radius: 11px;
      padding: 11px 12px; display: flex; flex-direction: column; gap: 8px;
    }}
    .el-row {{ display: flex; flex-wrap: wrap; align-items: center; gap: 7px; }}
    .el-input {{
      flex: 1 1 200px; min-width: 170px; background: #04070f; color: #f8fafc;
      border: 1px solid #2d3e61; border-radius: 7px; padding: 7px 9px;
      font-family: Consolas, monospace; font-size: 12px;
    }}
    .el-input:focus {{ outline: none; border-color: var(--amber); }}
    .el-select {{
      background: #04070f; color: #e2e8f0; border: 1px solid #2d3e61;
      border-radius: 7px; padding: 6px 8px; font-size: 12px;
    }}
    .el-role-list {{ display: flex; flex-direction: column; gap: 6px; }}
    .el-role-row {{
      display: grid; grid-template-columns: minmax(120px, 155px) 1fr auto; gap: 7px;
      align-items: center; background: #0c1324; border: 1px solid #1e2c48;
      border-radius: 8px; padding: 6px 8px;
    }}
    .el-role-meta {{ display: flex; flex-direction: column; gap: 1px; }}
    .el-role-meta strong {{ font-size: 11px; color: var(--amber); font-family: Consolas, monospace; }}
    .el-role-meta span {{ font-size: 10.5px; color: var(--muted); font-family: Consolas, monospace; }}
    .el-voice-select {{
      width: 100%; background: #060a14; color: #f1f5f9; border: 1px solid #2b3c5e;
      border-radius: 6px; padding: 5px 7px; font-size: 11.5px;
    }}
    .el-empty {{
      font-size: 11.5px; color: var(--muted); background: #0b1120;
      border: 1px dashed #2b3c5e; border-radius: 7px; padding: 8px 10px;
    }}
    .el-status {{ font-size: 11.5px; font-family: Consolas, monospace; color: var(--muted); }}
    .el-status.ok {{ color: #86efac; }}
    .el-status.warn {{ color: #fde047; }}
    .el-status.err {{ color: #fca5a5; }}
    .el-cost {{ font-size: 11px; font-family: Consolas, monospace; color: #93c5fd; margin-left: auto; }}

    .beat-list {{
      display: flex; flex-direction: column; gap: 7px; max-height: 360px; overflow-y: auto; padding-right: 4px;
    }}
    .beat-row {{
      background: #090e1b; border: 1px solid rgba(148,163,184,0.14); border-radius: 9px; padding: 9px 11px;
      display: flex; flex-direction: column; gap: 5px; transition: border-color 0.14s, background 0.14s;
    }}
    .beat-row.playing-now {{
      border-color: rgba(239,68,68,0.62);
      background: linear-gradient(135deg, rgba(239,68,68,0.12), #0b1120);
    }}
    .beat-top {{ display: flex; justify-content: space-between; align-items: center; gap: 8px; }}
    .beat-jump {{
      background: rgba(239,68,68,0.16); color: #fca5a5; border: 1px solid rgba(239,68,68,0.4);
      border-radius: 6px; padding: 2px 8px; font-family: Consolas, monospace; font-size: 11px; font-weight: 700; cursor: pointer;
    }}
    .beat-jump:hover {{ background: rgba(239,68,68,0.32); color: #fff; }}
    .beat-meta {{ font-size: 10.5px; font-family: Consolas, monospace; color: var(--muted); }}
    .beat-text {{ font-size: 13px; color: #f8fafc; line-height: 1.35; }}
    .beat-actions {{ display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }}
    .audio-ok {{ font-size: 11px; color: #86efac; font-family: Consolas, monospace; }}
    .audio-none {{ font-size: 11px; color: #64748b; font-family: Consolas, monospace; }}
    .mini-btn {{
      background: #152038; color: #cbd5e1; border: 1px solid rgba(148,163,184,0.24); border-radius: 6px;
      padding: 4px 8px; font-size: 11px; font-weight: 600; cursor: pointer;
    }}
    .mini-btn:hover {{ background: #213052; color: #fff; border-color: var(--border-hi); }}

    .sfx-section-title {{
      font-size: 11px; font-family: Consolas, monospace; font-weight: 800;
      text-transform: uppercase; letter-spacing: 0.8px; color: #93c5fd;
      margin-top: 4px; display: flex; align-items: center; justify-content: space-between;
    }}
    .sfx-list {{
      display: flex; flex-direction: column; gap: 7px; max-height: 290px; overflow-y: auto; padding-right: 4px;
    }}
    .sfx-row {{
      background: #090e1b; border: 1px solid rgba(148,163,184,0.16); border-radius: 9px;
      padding: 9px 11px; display: flex; flex-direction: column; gap: 6px;
    }}
    .sfx-row.loaded {{
      border-color: rgba(34,197,94,0.42);
      background: linear-gradient(135deg, rgba(16,185,129,0.08), #090e1b);
    }}
    .sfx-motivation {{
      font-size: 11.5px; color: #cbd5e1; line-height: 1.3;
    }}
    .sfx-prompt-input {{
      width: 100%; background: #04070f; color: #e2e8f0;
      border: 1px solid #243352; border-radius: 6px; padding: 6px 8px;
      font-family: Consolas, monospace; font-size: 11px;
    }}
    .sfx-prompt-input:focus {{ outline: none; border-color: var(--amber); }}
    .sfx-chip {{
      font-size: 10.5px; font-family: Consolas, monospace; color: var(--muted);
      background: rgba(148,163,184,0.1); border: 1px solid rgba(148,163,184,0.2);
      border-radius: 99px; padding: 2px 7px;
    }}

    .qa-summary {{
      font-size: 12px; font-family: Consolas, monospace; padding: 9px 11px; border-radius: 9px;
      background: #080d19; border: 1px solid var(--border); color: var(--muted);
    }}
    .qa-summary.pass {{ border-color: #22c55e; color: #86efac; background: rgba(34,197,94,0.1); }}
    .qa-summary.fail {{ border-color: #ef4444; color: #fca5a5; background: rgba(239,68,68,0.12); }}
    .qa-list {{ display: flex; flex-direction: column; gap: 6px; max-height: 300px; overflow-y: auto; }}
    .qa-item {{
      background: #0a101f; border: 1px solid var(--border); border-left: 4px solid var(--red);
      border-radius: 8px; padding: 8px 10px; font-size: 11.5px; display: flex; flex-direction: column; gap: 4px;
    }}
    .qa-item.warn {{ border-left-color: var(--amber); }}
    .qa-item-top {{ display: flex; justify-content: space-between; align-items: center; gap: 8px; font-family: Consolas, monospace; }}
    .qa-fix {{ color: #93c5fd; font-family: Consolas, monospace; font-size: 10.5px; }}

    #jsonEditor {{
      width: 100%; height: 280px; background: #050810; color: #93c5fd;
      border: 1px solid var(--border); border-radius: 9px; padding: 11px;
      font-family: Consolas, "Courier New", monospace; font-size: 11.5px; resize: vertical;
    }}

    /* Subtle Toast Notification */
    .studio-toast {{
      position: fixed; right: 20px; bottom: 20px; z-index: 90;
      background: rgba(12, 18, 32, 0.96); color: #f8fafc;
      border: 1px solid rgba(250,204,21,0.45);
      border-radius: 10px; padding: 10px 14px;
      font-size: 12.5px; font-weight: 600;
      box-shadow: 0 14px 38px rgba(0,0,0,0.7);
      opacity: 0; transform: translateY(10px); pointer-events: none;
      transition: opacity 0.2s, transform 0.2s;
    }}
    .studio-toast.show {{ opacity: 1; transform: translateY(0); }}
  </style>
</head>
<body>
  <div class="layout">
    <!-- LEFT: 9:16 CINEMA PREVIEW STAGE -->
    <section class="stage-col">
      <div class="stage-badges">
        <span id="stagePartBadge" class="stage-chip"><span class="live-dot"></span>YOUR 3 A.M. SHIFT · PART 1/2</span>
        <span id="stageEngineBadge" class="stage-chip amber">2D VECTOR</span>
        <span id="stageVoiceBadge" class="stage-chip">0/18 VOICED</span>
        <span id="stageSfxBadge" class="stage-chip" style="display:none;">0/0 STEMS</span>
      </div>

      <div class="canvas-shell">
        <canvas id="stageCanvas" width="1080" height="1920" title="Click to Play / Pause"></canvas>
      </div>

      <div class="scrub-wrap">
        <div class="scrub-track-box">
          <div id="scrubTicks" class="scrub-ticks"></div>
          <input id="scrubber" type="range" min="0" max="1000" value="0" />
        </div>
        <div class="scrub-meta">
          <span id="timeReadout">0.00s / 60.0s</span>
          <span id="beatReadout">Clip 1/6 · lb14_ep1_c1_b1</span>
        </div>
      </div>

      <div class="transport-row">
        <button id="btnPlayFull" class="btn btn-primary">▶ Play Full 60s</button>
        <button id="btnPlayClip" class="btn">▶ Play 10s Clip</button>
        <button id="btnExportPng" class="btn" title="Save current frame as 1080×1920 PNG">📷 PNG</button>
      </div>

      <div class="kbd-hint">
        <span><kbd>Space</kbd> Play/Pause</span>
        <span><kbd>←</kbd><kbd>→</kbd> ±1s</span>
        <span><kbd>Shift</kbd>+<kbd>←</kbd><kbd>→</kbd> Beat</span>
        <span><kbd>[</kbd><kbd>]</kbd> Part</span>
      </div>
    </section>

    <!-- RIGHT: CREATOR STUDIO COCKPIT -->
    <section class="inspector-col">
      <header>
        <div class="brand">
          <div class="brand-icon">🔒</div>
          <div>
            <h1>BEHIND THE LATCH STUDIO <span class="ver-pill">v9.0.0</span></h1>
            <div id="projectTitle" class="sub">Loading story bundle...</div>
          </div>
        </div>
        <div class="settings-bar">
          <select id="selRenderMode" class="engine-select" title="Choose Renderer Engine">
            <option value="2d" selected>🎨 2D Flat-Vector</option>
            <option value="dither8">💀 8-Bit Ditherpunk 3D</option>
            <option value="3d">🎮 3D PSX/VHS</option>
          </select>
          <select id="selStalkerLook" class="engine-select" title="Choose Stalker Face Archetype (applies live across preview &amp; MP4 exports)">
            <option value="classic" selected>😈 Stalker: Classic Maniac</option>
            <option value="uncanny">👁 Stalker: Uncanny Unhuman</option>
          </select>
          <label class="toggle-pill"><input id="chkMinimalHud" type="checkbox" checked /> Minimal HUD</label>
          <label class="toggle-pill"><input id="chkProMix" type="checkbox" checked /> Pro Audio</label>
          <label class="toggle-pill" title="Mute all built-in Web Audio synth fallbacks so only your real Voices, Ambience &amp; Foley stems play (Built-In Roulette stays active while locked)"><input id="chkMuteSynthFallback" type="checkbox" /> Real Stems Only</label>
          <label class="toggle-pill"><input id="chkScanlines" type="checkbox" checked /> VHS</label>
          <label class="toggle-pill"><input id="chkSafeZone" type="checkbox" /> Safe Zone</label>
          <label class="toggle-pill" title="Keep clips locked to exact 10.0s without auto-fitting long voice lines"><input id="chkStrictLock" type="checkbox" /> 10s Lock</label>
        </div>
      </header>

      <!-- HERO HUB: SERIES MULTI-BOX DROPDOWN + PARTS + CLIPS + EXPORT -->
      <div class="card">
        <div class="card-head">
          <h2>📺 Series, Parts &amp; 1080×1920 Export</h2>
          <span id="seriesSummaryMeta" class="sub">3 Series Loaded</span>
        </div>

        <!-- Series Multi-Box Pick Dropdown Button + Download All Parts Action -->
        <div class="series-bar">
          <div id="seriesPicker" class="series-picker">
            <button id="seriesPickerBtn" type="button" class="series-trigger" aria-haspopup="listbox" aria-expanded="false">
              <div class="series-trigger-left">
                <span class="series-kicker">● ACTIVE SERIES — CLICK TO SWITCH</span>
                <div class="series-name-row">
                  <span id="seriesPickerName" class="series-name">YOUR 3 A.M. SHIFT</span>
                  <span class="series-meta-pills">
                    <span id="seriesPickerParts" class="meta-tag parts">2 PARTS</span>
                    <span id="seriesPickerMode" class="meta-tag mode">2D VECTOR</span>
                  </span>
                </div>
              </div>
              <span class="series-chevron">▾</span>
            </button>
            <div id="seriesPickerMenu" class="series-menu" role="listbox">
              <div class="series-menu-header">
                <span>Choose a Horror Series</span>
                <span id="seriesMenuCount">3 Series</span>
              </div>
              <div id="storyTabs" class="series-box-grid"></div>
            </div>
          </div>

          <button id="btnExportAllParts" type="button" class="btn btn-series" title="Export &amp; download every episode part in the currently selected series as 1080×1920 MP4s">
            ⬇ Download All Parts (.mp4)
          </button>
          <button id="btnCancelSeriesExport" type="button" class="btn btn-danger-ghost" style="display:none;">
            ⏹ Cancel Series
          </button>
        </div>

        <!-- Episode Parts Bar with Prev/Next Arrows -->
        <div class="ep-nav-row">
          <button id="btnPrevEp" type="button" class="ep-arrow" title="Previous Part ([)">‹</button>
          <div id="episodeTabs" class="ep-tabs"></div>
          <button id="btnNextEp" type="button" class="ep-arrow" title="Next Part (])">›</button>
        </div>

        <!-- Compact 6-Clip Timeline Jump Strip -->
        <div id="clipTabs" class="clip-tabs"></div>

        <!-- Primary Export Row + Progress -->
        <div class="export-grid">
          <button id="btnExportFull" class="btn btn-primary">⬇ Export This Part (.mp4)</button>
          <button id="btnExportClip" class="btn btn-accent">⬇ Active 10s Clip</button>
          <button id="btnBatchClips" class="btn">⬇ All 6 × 10s Clips</button>
        </div>
        <div class="progress-track"><div id="progressFill" class="progress-fill"></div></div>
        <div id="exportStatus" class="status-line">Ready. Pick a series above, voice your beats, generate real Ambience &amp; SFX stems, or export MP4.</div>
      </div>

      <!-- ORGANIZED STUDIO WORKSPACE TABS -->
      <div class="workspace-tabs" role="tablist">
        <button type="button" class="ws-tab active" data-tab="voices">🎙 Voices &amp; Beats</button>
        <button type="button" class="ws-tab" data-tab="sfx">🔊 Ambience &amp; SFX</button>
        <button type="button" class="ws-tab" data-tab="qa">🔍 Auto-QA &amp; Critic</button>
        <button type="button" class="ws-tab" data-tab="json">⚙ Storyboard JSON</button>
      </div>

      <!-- TAB 1: ELEVENLABS VOICE STUDIO + BEAT TIMELINE -->
      <div id="wsPanel-voices" class="ws-panel active">
        <div class="card">
          <div class="card-head">
            <h2>🎙 ElevenLabs Voiceover Studio (1-Click In-Browser)</h2>
            <button id="btnVoiceSheet" class="mini-btn">⬇ Script JSON</button>
          </div>
          <div class="el-studio">
            <div class="el-row">
              <input id="elApiKey" class="el-input" type="password" autocomplete="off" placeholder="Paste ElevenLabs API Key (sk_...) — stays in your browser only" />
              <button id="btnElToggleKey" type="button" class="mini-btn" title="Show / hide API key">👁</button>
              <label style="font-size:11.5px;color:var(--muted);display:flex;align-items:center;gap:4px;cursor:pointer;">
                <input id="chkElRemember" type="checkbox" checked /> Remember
              </label>
              <button id="btnElLoadVoices" type="button" class="btn btn-accent" style="padding:6px 10px;font-size:12px;">🔄 Load My Voices</button>
            </div>
            <div class="el-row">
              <label style="font-size:11.5px;color:var(--muted);display:flex;align-items:center;gap:5px;">
                Model:
                <select id="elModelSelect" class="el-select">
                  <option value="eleven_multilingual_v2" selected>Multilingual v2 (Punchy w/ Style Slider)</option>
                  <option value="eleven_v3">Eleven v3 (Most Expressive + Audio Tags!)</option>
                  <option value="eleven_turbo_v2_5">Turbo v2.5 (Fast / Half Credits)</option>
                </select>
              </label>
              <label style="font-size:11.5px;color:var(--muted);display:flex;align-items:center;gap:4px;cursor:pointer;">
                <input id="chkElOverwrite" type="checkbox" /> Overwrite existing
              </label>
              <span id="elCostSummary" class="el-cost">0/18 voiced</span>
            </div>
            <div class="el-row" style="gap:8px;flex-wrap:wrap;align-items:center;">
              <label style="font-size:11.5px;color:var(--muted);display:flex;align-items:center;gap:5px;">
                Energy:
                <select id="elEnergySelect" class="el-select">
                  <option value="enthusiastic" selected>🔥 Viral Enthusiastic (High Energy)</option>
                  <option value="hype_max">🚀 Max Hype / Fast Hook</option>
                  <option value="intense">⚡ High-Stakes Thriller</option>
                  <option value="calm_dread">🌑 Calm 3 A.M. Dread</option>
                  <option value="custom">🎛 Custom (Sliders)</option>
                </select>
              </label>
              <div id="elEnergySliders" style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;font-size:11px;color:var(--muted);">
                <label style="display:flex;align-items:center;gap:4px;" title="Higher = more enthusiastic/expressive voice acting">
                  Style <input id="elStyleSlider" type="range" min="0" max="1" step="0.02" value="0.72" style="width:64px;" /> <strong id="elStyleVal" style="color:var(--text);min-width:28px;">0.72</strong>
                </label>
                <label style="display:flex;align-items:center;gap:4px;" title="Lower = more dynamic pitch variation & emotion">
                  Stability <input id="elStabilitySlider" type="range" min="0.15" max="0.85" step="0.01" value="0.26" style="width:64px;" /> <strong id="elStabilityVal" style="color:var(--text);min-width:28px;">0.26</strong>
                </label>
                <label style="display:flex;align-items:center;gap:4px;" title="Slightly faster = punchier Shorts retention">
                  Speed <input id="elSpeedSlider" type="range" min="0.85" max="1.20" step="0.01" value="1.10" style="width:64px;" /> <strong id="elSpeedVal" style="color:var(--text);min-width:28px;">1.10</strong>
                </label>
              </div>
            </div>
            <div id="elRoleRows" class="el-role-list"></div>
            <div class="el-row">
              <button id="btnElGenAll" type="button" class="btn btn-primary" style="padding:7px 12px;font-size:12px;">🎙 Generate Episode Voices</button>
              <button id="btnElCancel" type="button" class="btn" style="display:none;padding:7px 10px;font-size:12px;">⏹ Cancel</button>
              <button id="btnElDownloadZip" type="button" class="btn" style="padding:7px 10px;font-size:12px;">💾 Download MP3s (.zip)</button>
              <button id="btnElClearEp" type="button" class="mini-btn" style="margin-left:auto;">🗑 Clear Episode</button>
            </div>
            <div class="progress-track"><div id="elProgressFill" class="progress-fill"></div></div>
            <div id="elStatus" class="el-status">Ready. Paste your ElevenLabs API key → Load My Voices → Generate Episode Voices (auto-saved in browser cache!).</div>
          </div>
          <div id="voiceDropZone" class="drop-zone">
            Or drop existing <code>.mp3</code> / <code>.wav</code> files here (click to browse) — auto-maps by beat ID (e.g. <code>lb14_ep1_c1_b1.mp3</code>).
            <input id="bulkVoiceInput" type="file" accept="audio/*" multiple style="display:none" />
          </div>
          <div id="beatList" class="beat-list"></div>
        </div>
      </div>

      <!-- TAB 2: AMBIENCE & MOTIVATED FOLEY STUDIO (DIRECTORS 08A + 08B) -->
      <div id="wsPanel-sfx" class="ws-panel">
        <div class="card">
          <div class="card-head">
            <h2>🔊 Ambience &amp; Motivated Foley Studio (Directors 08A + 08B)</h2>
            <button id="btnSfxSheet" type="button" class="mini-btn">⬇ SFX Prompts JSON</button>
          </div>
          <div class="el-studio">
            <div class="el-row">
              <div id="sfxApiHint" style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;"></div>
              <span id="sfxSummary" class="el-cost">Loading sound design...</span>
            </div>
            <div class="el-row">
              <button id="btnSfxGenAll" type="button" class="btn btn-primary" style="padding:7px 12px;font-size:12px;">✨ Generate Real Ambience &amp; SFX</button>
              <button id="btnSfxCancel" type="button" class="btn" style="display:none;padding:7px 10px;font-size:12px;">⏹ Cancel</button>
              <button id="btnSfxDownloadZip" type="button" class="btn" style="padding:7px 10px;font-size:12px;">💾 Download Stems (.zip)</button>
              <label style="font-size:11.5px;color:#86efac;font-weight:700;display:flex;align-items:center;gap:4px;cursor:pointer;" title="Always use the built-in frame-synced bongo-slap + ta-ting/bling roulette sound as the main audio (skips ElevenLabs override &amp; stays ON even with Real Stems Only)">
                <input id="chkLockRouletteAudio" type="checkbox" checked /> 🔒 Keep Built-In Roulette (Main)
              </label>
              <label style="font-size:11.5px;color:var(--muted);display:flex;align-items:center;gap:4px;cursor:pointer;">
                <input id="chkSfxOverwrite" type="checkbox" /> Overwrite
              </label>
              <button id="btnSfxClearEp" type="button" class="mini-btn" style="margin-left:auto;">🗑 Clear Stems</button>
            </div>
            <div class="progress-track"><div id="sfxProgressFill" class="progress-fill"></div></div>
            <div id="sfxStatus" class="el-status">Ready. Uses your ElevenLabs key for Sound Effects — built-in roulette bongo + ta-ting/bling stays locked as main by default!</div>
          </div>
          <div id="sfxDropZone" class="drop-zone">
            Drop real <code>.mp3</code> / <code>.wav</code> ambience or foley files here (click to browse) — auto-maps by stem ID (e.g. <code>amb_gas_interior_3am.mp3</code>, <code>sfx_b12_cooler_palm.mp3</code>).
            <input id="bulkSfxInput" type="file" accept="audio/*" multiple style="display:none" />
          </div>
          <div class="sfx-section-title">
            <span>🌫 Director 08A — Continuous Ambience Beds</span>
            <span style="color:var(--muted);font-weight:400;">Crossfaded per location · auto-ducks under narration</span>
          </div>
          <div id="sfxBedsList" class="sfx-list"></div>
          <div class="sfx-section-title">
            <span>🎬 Director 08B — Motivated Physical Foley Cues</span>
            <span style="color:var(--muted);font-weight:400;">No Sight, No Sound · quiet beats stay genuinely quiet</span>
          </div>
          <div id="sfxCuesList" class="sfx-list"></div>
        </div>
      </div>

      <!-- TAB 2: AUTO-QA & BLIND CRITIC INSPECTOR -->
      <div id="wsPanel-qa" class="ws-panel">
        <div class="card">
          <div class="card-head">
            <h2>🔍 Auto-QA &amp; Blind Critic Inspector</h2>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button id="btnExportCriticSheets" class="mini-btn" style="background:#ca8a04;color:#090d18;border-color:#eab308;font-weight:700;">🎞 Export Critic Sheets (18 Beats)</button>
              <button id="btnRunAutoQA" class="mini-btn" style="background:#dc2626;color:#fff;border-color:#ef4444;">▶ Scan Full 60s Episode</button>
            </div>
          </div>
          <div id="qaSummary" class="qa-summary">Click "Scan Full 60s Episode" to detect clipping, alignment, dark frames, or cropped faces — or export 18-beat PNG Critic Contact Sheets.</div>
          <div id="qaFindingsList" class="qa-list"></div>
        </div>
      </div>

      <!-- TAB 3: LIVE JSON EDITOR & IMPORT -->
      <div id="wsPanel-json" class="ws-panel">
        <div class="card">
          <div class="card-head">
            <h2>⚙ Storyboard JSON Editor &amp; Custom Import</h2>
            <div style="display:flex;gap:7px;flex-wrap:wrap;">
              <button id="btnApplyJson" class="btn btn-accent" style="padding:6px 11px;font-size:12px;">Apply JSON to Stage</button>
              <label class="btn" style="padding:6px 11px;font-size:12px;display:inline-flex;align-items:center;">
                📂 Load JSON File
                <input id="jsonFileInput" type="file" accept=".json,application/json" style="display:none" />
              </label>
            </div>
          </div>
          <textarea id="jsonEditor" spellcheck="false"></textarea>
        </div>
      </div>
    </section>
  </div>

  <div id="studioToast" class="studio-toast" role="status" aria-live="polite"></div>

  <script src="./vendor/three.min.js"></script>
  <script>
    window.__EMBEDDED_STORIES__ = {stories_embedded};
    window.__EMBEDDED_SERIES_EPISODES__ = {series_embedded};
  </script>
  <script>
{js_bundle}
  </script>
</body>
</html>
"""

out_path = ROOT / 'index.html'
out_path.write_text(HTML, encoding='utf-8')
total_eps = sum(len(s['episodes']) for s in stories_catalog)
print(f'Built self-contained multi-story studio {out_path} ({out_path.stat().st_size / 1024:.1f} KB, {len(stories_catalog)} stories, {total_eps} episodes)')
