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
    stories_catalog.append({
        'id': sid,
        'label': first.get('storyLabel') or sid.upper(),
        'subtitle': first.get('storySubtitle') or f'Schema v3.0 Kinetic Action ({len(eps)} Ep)',
        'episodes': eps,
    })

if series_eps:
    stories_catalog.append({
        'id': 'flat4b',
        'label': 'FLAT 4B (3:07 A.M.)',
        'subtitle': f'Original 7-Part Series ({len(series_eps)} × 60s)',
        'episodes': series_eps,
    })

STORY_PRIORITY = {'lockerbay14': 0, 'flat4b': 1, 'nightbus': 2}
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
  <title>HORROR SHORTS STUDIO v4.8 — Behind The Latch Studio &amp; Blind Critic QA</title>
  <style>
    :root {{
      --bg: #080b13;
      --panel: #0f1524;
      --panel-2: #151e32;
      --border: #24304a;
      --text: #e2e8f0;
      --muted: #94a3b8;
      --red: #ef4444;
      --yellow: #facc15;
      --green: #22c55e;
    }}
    * {{ box-sizing: border-box; }}
    html, body {{
      margin: 0; padding: 0; height: 100%;
      background: var(--bg); color: var(--text);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      overflow: hidden;
    }}
    .layout {{
      display: grid;
      grid-template-columns: minmax(340px, 460px) 1fr;
      height: 100vh;
    }}
    @media (max-width: 960px) {{
      html, body {{ overflow: auto; }}
      .layout {{ grid-template-columns: 1fr; height: auto; }}
    }}
    .stage-col {{
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      background: radial-gradient(circle at 50% 35%, #111829, #05070d 80%);
      border-right: 1px solid var(--border);
      padding: 14px 16px;
      gap: 10px;
    }}
    .canvas-shell {{
      position: relative;
      height: min(76vh, 760px);
      aspect-ratio: 9 / 16;
      border-radius: 16px;
      overflow: hidden;
      border: 2px solid #26334f;
      box-shadow: 0 20px 60px rgba(0,0,0,0.75), 0 0 0 1px rgba(239,68,68,0.18);
      background: #000;
    }}
    #stageCanvas {{
      width: 100%; height: 100%; display: block;
    }}
    .scrub-wrap {{
      width: min(100%, 428px);
      display: flex; flex-direction: column; gap: 6px;
    }}
    #scrubber {{
      width: 100%; accent-color: var(--red); cursor: pointer;
    }}
    .scrub-meta {{
      display: flex; justify-content: space-between;
      font-size: 12px; font-family: monospace; color: var(--muted);
    }}
    .transport-row {{
      display: flex; gap: 8px; flex-wrap: wrap; justify-content: center;
    }}

    .inspector-col {{
      display: flex; flex-direction: column; height: 100vh; overflow-y: auto;
      padding: 16px 22px 28px; gap: 12px;
    }}
    header {{
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px;
      border-bottom: 1px solid var(--border); padding-bottom: 10px;
    }}
    .brand {{
      display: flex; align-items: center; gap: 10px;
    }}
    .dot {{
      width: 12px; height: 12px; border-radius: 50%; background: var(--red);
      box-shadow: 0 0 12px var(--red);
    }}
    h1 {{ margin: 0; font-size: 18px; letter-spacing: 0.4px; }}
    .sub {{ font-size: 12px; color: var(--muted); font-family: monospace; }}

    .card {{
      background: var(--panel); border: 1px solid var(--border);
      border-radius: 12px; padding: 13px; display: flex; flex-direction: column; gap: 9px;
    }}
    .card h2 {{
      margin: 0; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; color: var(--yellow);
      display: flex; justify-content: space-between; align-items: center;
    }}

    .btn {{
      background: var(--panel-2); color: var(--text); border: 1px solid var(--border);
      border-radius: 8px; padding: 9px 13px; font-size: 13px; font-weight: 600;
      cursor: pointer; transition: background 0.15s, border-color 0.15s, transform 0.08s;
    }}
    .btn:hover {{ background: #1e2942; border-color: #3b4f78; }}
    .btn:active {{ transform: scale(0.98); }}
    .btn-primary {{ background: #dc2626; border-color: #ef4444; color: #fff; }}
    .btn-primary:hover {{ background: #b91c1c; }}
    .btn-accent {{ background: #ca8a04; border-color: #eab308; color: #090d18; }}
    .btn-accent:hover {{ background: #eab308; }}

    .story-tabs {{
      display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 7px;
      margin-bottom: 4px;
    }}
    .story-pill {{
      background: #0a0f1c; border: 1px solid var(--border); border-radius: 9px;
      padding: 8px 10px; color: var(--muted); cursor: pointer; text-align: left;
      display: flex; flex-direction: column; gap: 2px; font-size: 11px;
    }}
    .story-pill strong {{ color: var(--text); font-size: 12px; letter-spacing: 0.4px; }}
    .story-pill.active {{
      border-color: var(--red); background: rgba(239,68,68,0.16); color: #fff;
      box-shadow: 0 0 0 1px rgba(239,68,68,0.35);
    }}
    .story-pill.active strong {{ color: #fca5a5; }}

    .ep-tabs {{
      display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 6px;
    }}
    .ep-pill {{
      background: #0b101d; border: 1px solid var(--border); border-radius: 8px;
      padding: 7px 6px; color: var(--muted); cursor: pointer; text-align: left;
      display: flex; flex-direction: column; gap: 2px; font-size: 10px; overflow: hidden;
    }}
    .ep-pill strong {{ color: var(--text); font-size: 12px; font-family: monospace; }}
    .ep-pill span {{ white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }}
    .ep-pill.active {{
      border-color: var(--yellow); background: rgba(250,204,21,0.14); color: #fff;
    }}
    .ep-pill.active strong {{ color: var(--yellow); }}

    .clip-tabs {{
      display: grid; grid-template-columns: repeat(auto-fit, minmax(110px, 1fr)); gap: 7px;
    }}
    .clip-pill {{
      background: #0b101d; border: 1px solid var(--border); border-radius: 8px;
      padding: 7px 9px; color: var(--muted); cursor: pointer; text-align: left;
      display: flex; flex-direction: column; gap: 2px; font-size: 11px;
    }}
    .clip-pill strong {{ color: var(--text); font-size: 12px; font-family: monospace; }}
    .clip-pill.active {{
      border-color: var(--red); background: rgba(239,68,68,0.14); color: #fff;
    }}

    .export-grid {{
      display: flex; flex-wrap: wrap; gap: 8px;
    }}
    .progress-track {{
      height: 8px; border-radius: 99px; background: #090d18; overflow: hidden; border: 1px solid var(--border);
    }}
    .progress-fill {{
      height: 100%; width: 0%; background: linear-gradient(90deg, #dc2626, #facc15); transition: width 0.1s;
    }}
    .status-line {{ font-size: 12px; font-family: monospace; color: var(--muted); }}

    .toggle-row {{
      display: flex; flex-wrap: wrap; gap: 16px; font-size: 12px; color: var(--muted);
    }}
    .toggle-row label {{ display: flex; align-items: center; gap: 6px; cursor: pointer; }}

    .drop-zone {{
      border: 2px dashed #334155; border-radius: 10px; padding: 12px; text-align: center;
      font-size: 12px; color: var(--muted); cursor: pointer; background: rgba(9,13,24,0.6);
    }}
    .drop-zone.dragover {{ border-color: var(--yellow); color: var(--yellow); background: rgba(250,204,21,0.08); }}

    .el-studio {{
      background: #090e1a; border: 1px solid #263554; border-radius: 10px;
      padding: 10px 11px; display: flex; flex-direction: column; gap: 8px;
    }}
    .el-row {{
      display: flex; flex-wrap: wrap; align-items: center; gap: 7px;
    }}
    .el-input {{
      flex: 1 1 200px; min-width: 170px; background: #050811; color: #f8fafc;
      border: 1px solid #2d3e61; border-radius: 7px; padding: 7px 9px;
      font-family: Consolas, monospace; font-size: 12px;
    }}
    .el-input:focus {{ outline: none; border-color: var(--yellow); }}
    .el-select {{
      background: #050811; color: #e2e8f0; border: 1px solid #2d3e61;
      border-radius: 7px; padding: 6px 8px; font-size: 12px;
    }}
    .el-role-list {{
      display: flex; flex-direction: column; gap: 6px;
    }}
    .el-role-row {{
      display: grid; grid-template-columns: minmax(120px, 155px) 1fr auto; gap: 7px;
      align-items: center; background: #0c1324; border: 1px solid #1e2c48;
      border-radius: 7px; padding: 6px 8px;
    }}
    .el-role-meta {{ display: flex; flex-direction: column; gap: 1px; }}
    .el-role-meta strong {{ font-size: 11px; color: var(--yellow); font-family: monospace; }}
    .el-role-meta span {{ font-size: 10.5px; color: var(--muted); font-family: monospace; }}
    .el-voice-select {{
      width: 100%; background: #060a14; color: #f1f5f9; border: 1px solid #2b3c5e;
      border-radius: 6px; padding: 5px 7px; font-size: 11.5px;
    }}
    .el-empty {{
      font-size: 11.5px; color: var(--muted); background: #0b1120;
      border: 1px dashed #2b3c5e; border-radius: 7px; padding: 8px 10px;
    }}
    .el-status {{
      font-size: 11.5px; font-family: monospace; color: var(--muted);
    }}
    .el-status.ok {{ color: #86efac; }}
    .el-status.warn {{ color: #fde047; }}
    .el-status.err {{ color: #fca5a5; }}
    .el-cost {{
      font-size: 11px; font-family: monospace; color: #93c5fd; margin-left: auto;
    }}

    .beat-list {{
      display: flex; flex-direction: column; gap: 7px; max-height: 270px; overflow-y: auto; padding-right: 4px;
    }}
    .beat-row {{
      background: #0a0f1c; border: 1px solid #1d2840; border-radius: 8px; padding: 8px 10px;
      display: flex; flex-direction: column; gap: 5px;
    }}
    .beat-top {{ display: flex; justify-content: space-between; align-items: center; gap: 8px; }}
    .beat-jump {{
      background: rgba(239,68,68,0.16); color: #fca5a5; border: 1px solid rgba(239,68,68,0.4);
      border-radius: 5px; padding: 2px 7px; font-family: monospace; font-size: 11px; font-weight: 700; cursor: pointer;
    }}
    .beat-meta {{ font-size: 11px; font-family: monospace; color: var(--muted); }}
    .beat-text {{ font-size: 13px; color: #f1f5f9; }}
    .beat-actions {{ display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }}
    .audio-ok {{ font-size: 11px; color: var(--green); font-family: monospace; }}
    .audio-none {{ font-size: 11px; color: #64748b; font-family: monospace; }}
    .mini-btn {{
      background: #172036; color: #cbd5e1; border: 1px solid #2b3a59; border-radius: 5px;
      padding: 4px 8px; font-size: 11px; cursor: pointer;
    }}
    .mini-btn:hover {{ background: #22304f; color: #fff; }}

    .qa-summary {{
      font-size: 12px; font-family: monospace; padding: 8px 10px; border-radius: 8px;
      background: #0a0f1c; border: 1px solid var(--border); color: var(--muted);
    }}
    .qa-summary.pass {{ border-color: #22c55e; color: #86efac; background: rgba(34,197,94,0.1); }}
    .qa-summary.fail {{ border-color: #ef4444; color: #fca5a5; background: rgba(239,68,68,0.12); }}
    .qa-list {{ display: flex; flex-direction: column; gap: 6px; max-height: 220px; overflow-y: auto; }}
    .qa-item {{
      background: #0b101d; border: 1px solid #26334f; border-left: 4px solid var(--red);
      border-radius: 7px; padding: 7px 9px; font-size: 11px; display: flex; flex-direction: column; gap: 4px;
    }}
    .qa-item.warn {{ border-left-color: var(--yellow); }}
    .qa-item-top {{ display: flex; justify-content: space-between; align-items: center; gap: 8px; font-family: monospace; }}
    .qa-fix {{ color: #93c5fd; font-family: monospace; font-size: 10.5px; }}

    details summary {{
      cursor: pointer; font-size: 12px; font-weight: 700; color: var(--muted); text-transform: uppercase; letter-spacing: 0.8px;
    }}
    #jsonEditor {{
      width: 100%; height: 220px; margin-top: 8px; background: #070a12; color: #93c5fd;
      border: 1px solid var(--border); border-radius: 8px; padding: 10px;
      font-family: Consolas, "Courier New", monospace; font-size: 11px; resize: vertical;
    }}
  </style>
</head>
<body>
  <div class="layout">
    <!-- LEFT: 9:16 STAGE -->
    <section class="stage-col">
      <div class="canvas-shell">
        <canvas id="stageCanvas" width="1080" height="1920"></canvas>
      </div>
      <div class="scrub-wrap">
        <input id="scrubber" type="range" min="0" max="1000" value="0" />
        <div class="scrub-meta">
          <span id="timeReadout">0.00s / 60.0s</span>
          <span id="beatReadout">Clip 1/6 · ep1_c1_b1</span>
        </div>
      </div>
      <div class="transport-row">
        <button id="btnPlayFull" class="btn btn-primary">▶ Play Full 60s Episode</button>
        <button id="btnPlayClip" class="btn">▶ Play Active 10s Clip</button>
        <button id="btnExportPng" class="btn">📷 Save PNG Frame</button>
      </div>
    </section>

    <!-- RIGHT: STUDIO CONTROLS -->
    <section class="inspector-col">
      <header>
        <div class="brand">
          <span class="dot"></span>
          <div>
            <h1>HORROR SHORTS STUDIO — Multi-Story Action 3D</h1>
            <div id="projectTitle" class="sub">Loading story bundle...</div>
          </div>
        </div>
        <div class="toggle-row">
          <label>Engine:
            <select id="selRenderMode" style="background:#0b101d;color:#facc15;border:1px solid #334155;border-radius:6px;padding:3px 7px;font-size:12px;font-weight:700;">
              <option value="dither8" selected>💀 8-Bit Ditherpunk 3D</option>
              <option value="3d">🎮 3D PSX/VHS</option>
              <option value="2d">🎨 2D Flat-Vector</option>
            </select>
          </label>
          <label><input id="chkScanlines" type="checkbox" checked /> VHS Scanlines</label>
          <label><input id="chkProMix" type="checkbox" checked /> Pro Audio Mix</label>
          <label><input id="chkMinimalHud" type="checkbox" checked /> Minimal HUD</label>
          <label><input id="chkSafeZone" type="checkbox" /> Safe-Zone Guide</label>
          <label title="Keep clips locked to exact 10.0s (may trim long voice lines without pitch-shifting)"><input id="chkStrictLock" type="checkbox" /> Strict 10s Lock</label>
        </div>
      </header>

      <!-- MULTI-STORY + EPISODE SWITCHER -->
      <div class="card">
        <h2>Select Horror Series / Story & Episode</h2>
        <div id="storyTabs" class="story-tabs"></div>
        <div id="episodeTabs" class="ep-tabs"></div>
      </div>

      <!-- CLIP SELECTOR -->
      <div class="card">
        <h2>6 Modular 10-Second Clips (Click to Jump)</h2>
        <div id="clipTabs" class="clip-tabs"></div>
      </div>

      <!-- AUTOMATED FULL-EPISODE QA INSPECTOR -->
      <div class="card">
        <h2>
          <span>🔍 Auto-QA &amp; Blind Critic Inspector</span>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button id="btnExportCriticSheets" class="mini-btn" style="background:#ca8a04;color:#090d18;border-color:#eab308;font-weight:700;">🎞 Export Critic Sheets (18 Beats)</button>
            <button id="btnRunAutoQA" class="mini-btn" style="background:#dc2626;color:#fff;border-color:#ef4444;">▶ Scan Full 60s Episode</button>
          </div>
        </h2>
        <div id="qaSummary" class="qa-summary">Click "Scan Full 60s Episode" to detect chair/wall clipping, seat misalignment, dark frames, or cropped faces.</div>
        <div id="qaFindingsList" class="qa-list"></div>
      </div>

      <!-- EXPORT ENGINE -->
      <div class="card">
        <h2>Deterministic 1080×1920 @ 30fps Export (WebCodecs MP4 / WebM Fallback)</h2>
        <div class="export-grid">
          <button id="btnExportFull" class="btn btn-primary">⬇ Export Stitched 60s Episode (.mp4)</button>
          <button id="btnExportClip" class="btn btn-accent">⬇ Export Active 10s Clip (.mp4)</button>
          <button id="btnBatchClips" class="btn">⬇ Batch Export All 6 × 10s Clips</button>
        </div>
        <div class="progress-track"><div id="progressFill" class="progress-fill"></div></div>
        <div id="exportStatus" class="status-line">Ready. Switch episodes above or click Play to preview.</div>
      </div>

      <!-- ELEVENLABS IN-UI VOICE STUDIO + MANUAL MAPPER -->
      <div class="card">
        <h2>
          <span>🎙 ElevenLabs Voiceover Studio (1-Click In-Browser — No PowerShell Needed)</span>
          <button id="btnVoiceSheet" class="mini-btn">⬇ Script JSON</button>
        </h2>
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
                <option value="eleven_multilingual_v2" selected>Multilingual v2 (Best Horror Tone)</option>
                <option value="eleven_turbo_v2_5">Turbo v2.5 (Fast / Half Credits)</option>
                <option value="eleven_v3">Eleven v3 (Expressive)</option>
              </select>
            </label>
            <label style="font-size:11.5px;color:var(--muted);display:flex;align-items:center;gap:4px;cursor:pointer;">
              <input id="chkElOverwrite" type="checkbox" /> Overwrite existing
            </label>
            <span id="elCostSummary" class="el-cost">0/18 voiced</span>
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
          Or drop existing <code>.mp3</code> / <code>.wav</code> files here (click to browse) — auto-maps by beat ID (e.g. <code>ep1_c1_b1.mp3</code>).
          <input id="bulkVoiceInput" type="file" accept="audio/*" multiple style="display:none" />
        </div>
        <div id="beatList" class="beat-list"></div>
      </div>

      <!-- LIVE JSON EDITOR -->
      <div class="card">
        <details>
          <summary>Storyboard JSON Editor / Load Custom Episode Bundle</summary>
          <textarea id="jsonEditor" spellcheck="false"></textarea>
          <div class="export-grid" style="margin-top:8px;">
            <button id="btnApplyJson" class="btn btn-accent">Apply JSON to Stage</button>
            <label class="btn" style="display:inline-flex;align-items:center;">
              📂 Load JSON File
              <input id="jsonFileInput" type="file" accept=".json,application/json" style="display:none" />
            </label>
          </div>
        </details>
      </div>
    </section>
  </div>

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
