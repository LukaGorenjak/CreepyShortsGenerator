// ============================================================================
// ELEVENLABS IN-BROWSER VOICE STUDIO — Direct API, IndexedDB Cache & ZIP Backup
// ============================================================================
(function (global) {
  'use strict';

  const API_BASE = 'https://api.elevenlabs.io/v1';
  const LS_KEY = 'csg_el_api_key';
  const LS_REMEMBER = 'csg_el_remember_key';
  const LS_MODEL = 'csg_el_model';
  const LS_ROLES = 'csg_el_role_voices';
  const LS_VOICES = 'csg_el_cached_voices';
  const LS_ENERGY = 'csg_el_energy';
  const LS_ENERGY_CUSTOM = 'csg_el_energy_custom';

  const IDB_NAME = 'CreepyShortsVoiceCache';
  const IDB_STORE = 'clips';

  const ENERGY_PRESETS = {
    enthusiastic: { stability: 0.26, similarity_boost: 0.78, style: 0.72, speed: 1.10, v3Tags: true, defaultTag: '[excited]' },
    hype_max: { stability: 0.22, similarity_boost: 0.76, style: 0.86, speed: 1.15, v3Tags: true, defaultTag: '[excited]' },
    intense: { stability: 0.32, similarity_boost: 0.78, style: 0.54, speed: 1.06, v3Tags: true, defaultTag: '[urgent]' },
    calm_dread: { stability: 0.52, similarity_boost: 0.80, style: 0.22, speed: 0.98, v3Tags: false, defaultTag: '' }
  };

  const ROLE_PRESETS = {
    narrator: {
      label: 'NARRATOR',
      hint: 'High-energy, enthusiastic viral Shorts narrator',
      stability: 0.26, similarity_boost: 0.78, style: 0.72, use_speaker_boost: true, speed: 1.10
    },
    stalker: {
      label: 'STALKER / MANIAC',
      hint: 'Calm, overly polite, hushed quiet menace (zero cartoon growl)',
      stability: 0.55, similarity_boost: 0.78, style: 0.18, use_speaker_boost: true, speed: 0.88
    },
    operator: {
      label: 'OPERATOR / INTERCOM',
      hint: 'Flat, clinical 999 / transit dispatcher',
      stability: 0.70, similarity_boost: 0.78, style: 0.10, use_speaker_boost: true, speed: 1.00
    },
    companion: {
      label: 'COMPANION / VICTIM',
      hint: 'Shaky, whispered urgency',
      stability: 0.45, similarity_boost: 0.75, style: 0.25, use_speaker_boost: true, speed: 1.02
    },
    elder: {
      label: 'ELDER / NEIGHBOR',
      hint: 'Raspy, quiet hallway warning',
      stability: 0.52, similarity_boost: 0.78, style: 0.20, use_speaker_boost: true, speed: 0.92
    }
  };

  const elState = {
    voices: [],
    roleVoiceMap: {},
    isGenerating: false,
    abortRequested: false,
    isGeneratingSfx: false,
    abortSfxRequested: false,
    customSfxPrompts: new Map(),
    previewAudio: null,
    dbPromise: null
  };

  // ---- SAFE LOCALSTORAGE HELPERS ----
  function lsGet(k, fallback) {
    try {
      const v = localStorage.getItem(k);
      return v === null ? fallback : v;
    } catch (_) {
      return fallback;
    }
  }
  function lsSet(k, v) {
    try { localStorage.setItem(k, v); } catch (_) {}
  }
  function lsDel(k) {
    try { localStorage.removeItem(k); } catch (_) {}
  }

  // ---- INDEXEDDB PERSISTENT AUDIO CACHE ----
  function openDB() {
    if (elState.dbPromise) return elState.dbPromise;
    elState.dbPromise = new Promise((resolve) => {
      try {
        if (!global.indexedDB) { resolve(null); return; }
        const req = global.indexedDB.open(IDB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(IDB_STORE)) {
            db.createObjectStore(IDB_STORE, { keyPath: 'key' });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch (_) {
        resolve(null);
      }
    });
    return elState.dbPromise;
  }

  async function cachePutClip(storyId, beatId, filename, arrayBuffer) {
    const db = await openDB();
    if (!db) return;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put({
          key: `${storyId}::${beatId}`,
          storyId,
          beatId,
          filename,
          bytes: arrayBuffer.slice(0),
          savedAt: Date.now()
        });
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch (_) {
        resolve(false);
      }
    });
  }

  async function cacheGetClip(storyId, beatId) {
    const db = await openDB();
    if (!db) return null;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE, 'readonly');
        const req = tx.objectStore(IDB_STORE).get(`${storyId}::${beatId}`);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      } catch (_) {
        resolve(null);
      }
    });
  }

  async function cacheDeleteClip(storyId, beatId) {
    const db = await openDB();
    if (!db) return;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).delete(`${storyId}::${beatId}`);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch (_) {
        resolve(false);
      }
    });
  }

  async function cachePutSoundStem(storyId, stemId, filename, arrayBuffer) {
    return cachePutClip(`stem::${storyId}`, stemId, filename, arrayBuffer);
  }

  async function cacheGetSoundStem(storyId, stemId) {
    return cacheGetClip(`stem::${storyId}`, stemId);
  }

  async function cacheDeleteSoundStem(storyId, stemId) {
    return cacheDeleteClip(`stem::${storyId}`, stemId);
  }

  // ---- ZERO-DEPENDENCY UNCOMPRESSED ZIP BUILDER (STORE / METHOD 0) ----
  const CRC_TABLE = (() => {
    const tbl = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      tbl[n] = c >>> 0;
    }
    return tbl;
  })();

  function crc32(bytes) {
    let c = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) {
      c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    }
    return (c ^ 0xffffffff) >>> 0;
  }

  function buildZipBlob(entries) {
    // entries: [{ name: string, bytes: Uint8Array }]
    const enc = new TextEncoder();
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    for (const entry of entries) {
      const nameBytes = enc.encode(entry.name);
      const data = entry.bytes;
      const crc = crc32(data);
      const size = data.length;

      // Local File Header (30 bytes + name)
      const lh = new ArrayBuffer(30 + nameBytes.length);
      const lv = new DataView(lh);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true); // version
      lv.setUint16(6, 0x0800, true); // UTF-8 flag
      lv.setUint16(8, 0, true); // STORE (no compression needed for MP3)
      lv.setUint16(10, 0, true);
      lv.setUint16(12, 0, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, size, true);
      lv.setUint32(22, size, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);
      new Uint8Array(lh, 30).set(nameBytes);

      localParts.push(new Uint8Array(lh), data);

      // Central Directory Header (46 bytes + name)
      const ch = new ArrayBuffer(46 + nameBytes.length);
      const cv = new DataView(ch);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, 0, true);
      cv.setUint16(14, 0, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, size, true);
      cv.setUint32(24, size, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      new Uint8Array(ch, 46).set(nameBytes);

      centralParts.push(new Uint8Array(ch));
      offset += lh.byteLength + size;
    }

    const centralSize = centralParts.reduce((s, p) => s + p.byteLength, 0);
    const eocd = new ArrayBuffer(22);
    const ev = new DataView(eocd);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, entries.length, true);
    ev.setUint16(10, entries.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    return new Blob([...localParts, ...centralParts, new Uint8Array(eocd)], { type: 'application/zip' });
  }

  // ---- HELPER: RESOLVE ROLE & TEXT FOR A BEAT ----
  function getBeatVoiceRole(item) {
    const ch = item.clipCharMap[item.beat.speakerCharacterId] || {};
    return (ch.voiceSlot || item.beat.voiceSlot || 'narrator').toLowerCase();
  }

  function getBeatSpokenText(item) {
    return String(item.beat.elevenLabsPromptText || item.beat.text || '').trim();
  }

  function getApiKeyFromUI() {
    const inp = document.getElementById('elApiKey');
    return inp ? inp.value.trim() : '';
  }

  function getModelFromUI() {
    const sel = document.getElementById('elModelSelect');
    return sel ? sel.value : 'eleven_multilingual_v2';
  }

  function setElStatus(msg, tone) {
    const el = document.getElementById('elStatus');
    if (!el) return;
    el.textContent = msg;
    el.className = 'el-status' + (tone ? ` ${tone}` : '');
  }

  function setElProgress(pct) {
    const fill = document.getElementById('elProgressFill');
    if (fill) fill.style.width = `${Math.max(0, Math.min(100, Math.round(pct * 100)))}%`;
  }

  // ---- ELEVENLABS REST API CALLS ----
  async function fetchAccountVoices(apiKey) {
    const resp = await fetch(`${API_BASE}/voices`, {
      method: 'GET',
      headers: {
        'xi-api-key': apiKey,
        'Accept': 'application/json'
      }
    });
    if (!resp.ok) {
      let detail = '';
      try { detail = await resp.text(); } catch (_) {}
      throw new Error(`HTTP ${resp.status}${detail ? ': ' + detail.slice(0, 180) : ''}`);
    }
    const data = await resp.json();
    return (data.voices || []).map(v => ({
      voice_id: v.voice_id,
      name: v.name || v.voice_id,
      category: v.category || '',
      labels: v.labels || {},
      preview_url: v.preview_url || ''
    }));
  }

  function getActiveNarratorEnergy() {
    const sel = document.getElementById('elEnergySelect');
    const styleEl = document.getElementById('elStyleSlider');
    const stabEl = document.getElementById('elStabilitySlider');
    const speedEl = document.getElementById('elSpeedSlider');
    const presetKey = (sel && sel.value) || lsGet(LS_ENERGY, 'enthusiastic');
    const base = ENERGY_PRESETS[presetKey] || ENERGY_PRESETS.enthusiastic;
    const style = styleEl ? Number(styleEl.value) : base.style;
    const stability = stabEl ? Number(stabEl.value) : base.stability;
    const speed = speedEl ? Number(speedEl.value) : base.speed;
    return {
      presetKey,
      stability: Number.isFinite(stability) ? Math.max(0.15, Math.min(0.85, stability)) : base.stability,
      similarity_boost: base.similarity_boost,
      style: Number.isFinite(style) ? Math.max(0, Math.min(1, style)) : base.style,
      speed: Number.isFinite(speed) ? Math.max(0.85, Math.min(1.20, speed)) : base.speed,
      v3Tags: presetKey === 'custom' ? true : !!base.v3Tags,
      defaultTag: presetKey === 'custom' ? '[excited]' : (base.defaultTag || '')
    };
  }

  function formatSpokenTextForModel(rawText, modelId, role, item, energy) {
    const txt = String(rawText || '').trim();
    if (!txt) return txt;
    if (modelId !== 'eleven_v3') {
      // Strip accidental leading [tag] so v2 / Turbo models never read emotional tags aloud
      return txt.replace(/^\s*\[[^\]]+\]\s*/, '');
    }
    if (/^\s*\[[^\]]+\]/.test(txt)) return txt;
    if (role === 'stalker') return `[whispering] ${txt}`;
    if (role === 'narrator' && energy && energy.v3Tags) {
      const beat = (item && item.beat) || {};
      const sp = beat.sceneProps || {};
      if (beat.scene === 'shift_roulette_spin' && sp.phase === 'job') return `[excited] ${txt}`;
      if (beat.scene === 'shift_roulette_spin' && sp.phase === 'event') return `[dramatic] ${txt}`;
      if (/five seconds/i.test(txt) || (Array.isArray(beat.overlay) && beat.overlay.some(o => o && o.type === 'dilemma_countdown'))) {
        return `[urgent] ${txt}`;
      }
      if (beat.dreadHold || Number(beat.pulse) >= 134 || txt.includes('!')) return `[tense] ${txt}`;
      return `${energy.defaultTag || '[excited]'} ${txt}`;
    }
    return txt;
  }

  async function synthesizeBeatMP3(apiKey, voiceId, modelId, role, item, prevText, nextText) {
    const preset = ROLE_PRESETS[role] || ROLE_PRESETS.narrator;
    const lineS = item.beat.elevenLabsSettings || {};
    const energy = getActiveNarratorEnergy();
    const isNarrator = role === 'narrator';
    let resolvedStability = isNarrator ? energy.stability : Number(lineS.stability ?? preset.stability);
    if (modelId === 'eleven_v3') {
      // Eleven v3 expects discrete stability values: 0.0 (Creative), 0.5 (Natural), or 1.0 (Robust)
      resolvedStability = resolvedStability <= 0.35 ? 0.0 : (resolvedStability <= 0.75 ? 0.5 : 1.0);
    }
    const voiceSettings = {
      stability: resolvedStability,
      similarity_boost: isNarrator ? energy.similarity_boost : Number(lineS.similarity_boost ?? preset.similarity_boost),
      style: isNarrator ? energy.style : Number(lineS.style ?? preset.style),
      use_speaker_boost: preset.use_speaker_boost
    };
    const rawSpeed = isNarrator
      ? energy.speed
      : (lineS.speed !== undefined && lineS.speed !== null ? Number(lineS.speed) : preset.speed);
    const resolvedSpeed = Number.isFinite(rawSpeed) ? Math.max(0.7, Math.min(1.2, rawSpeed)) : preset.speed;
    if (typeof resolvedSpeed === 'number' && modelId !== 'eleven_v3') {
      voiceSettings.speed = resolvedSpeed;
    }

    const spokenText = formatSpokenTextForModel(getBeatSpokenText(item), modelId, role, item, energy);
    const body = {
      text: spokenText,
      model_id: modelId,
      voice_settings: voiceSettings
    };
    if (modelId !== 'eleven_v3') {
      if (prevText) body.previous_text = prevText;
      if (nextText) body.next_text = nextText;
    }

    const url = `${API_BASE}/text-to-speech/${encodeURIComponent(voiceId)}?output_format=mp3_44100_128`;
    let resp = await fetch(url, {
      method: 'POST',
      headers: {
        'xi-api-key': apiKey,
        'Content-Type': 'application/json',
        'Accept': 'audio/mpeg'
      },
      body: JSON.stringify(body)
    });

    // Graceful fallback retry if a specific model rejects speed / context fields
    if (!resp.ok && (resp.status === 400 || resp.status === 422)) {
      const safeBody = {
        text: spokenText,
        model_id: modelId,
        voice_settings: {
          stability: voiceSettings.stability,
          similarity_boost: voiceSettings.similarity_boost,
          style: voiceSettings.style,
          use_speaker_boost: true
        }
      };
      resp = await fetch(url, {
        method: 'POST',
        headers: {
          'xi-api-key': apiKey,
          'Content-Type': 'application/json',
          'Accept': 'audio/mpeg'
        },
        body: JSON.stringify(safeBody)
      });
    }

    if (!resp.ok) {
      let detail = '';
      try { detail = await resp.text(); } catch (_) {}
      throw new Error(`HTTP ${resp.status}${detail ? ': ' + detail.slice(0, 180) : ''}`);
    }
    return await resp.arrayBuffer();
  }

  async function synthesizeSoundEffectMP3(apiKey, promptText, durationSec, promptInfluence) {
    const cleanPrompt = String(promptText || '').trim();
    if (!cleanPrompt) throw new Error('Sound prompt cannot be empty.');
    const dur = Math.max(0.5, Math.min(22.0, Number(durationSec) || 2.5));
    const body = {
      text: cleanPrompt,
      duration_seconds: Number(dur.toFixed(2)),
      prompt_influence: typeof promptInfluence === 'number' ? promptInfluence : 0.45
    };
    const resp = await fetch(`${API_BASE}/sound-generation`, {
      method: 'POST',
      headers: {
        'xi-api-key': apiKey,
        'Content-Type': 'application/json',
        'Accept': 'audio/mpeg'
      },
      body: JSON.stringify(body)
    });
    if (!resp.ok) {
      let detail = '';
      try { detail = await resp.text(); } catch (_) {}
      throw new Error(`HTTP ${resp.status}${detail ? ': ' + detail.slice(0, 180) : ''}`);
    }
    return await resp.arrayBuffer();
  }

  // ---- ROLE PICKER & COST SUMMARY UI ----
  function getActiveRolesSummary(timeline) {
    const map = new Map();
    if (!timeline) return [];
    timeline.beats.forEach(item => {
      const role = getBeatVoiceRole(item);
      const ch = item.clipCharMap[item.beat.speakerCharacterId] || {};
      if (!map.has(role)) {
        const preset = ROLE_PRESETS[role] || { label: role.toUpperCase(), hint: ch.elevenLabsPersona || '' };
        map.set(role, {
          role,
          label: preset.label,
          hint: ch.elevenLabsPersona || preset.hint || '',
          count: 0,
          chars: 0
        });
      }
      const entry = map.get(role);
      entry.count++;
      entry.chars += getBeatSpokenText(item).length;
    });
    return Array.from(map.values());
  }

  function autoPickDefaultVoices(roles) {
    if (!elState.voices.length) return;
    let changed = false;
    roles.forEach((r, idx) => {
      const cur = elState.roleVoiceMap[r.role];
      const stillExists = cur && elState.voices.some(v => v.voice_id === cur);
      if (!stillExists) {
        // Pick distinct voices by index when multiple voices exist
        const pick = elState.voices[idx % elState.voices.length];
        if (pick) {
          elState.roleVoiceMap[r.role] = pick.voice_id;
          changed = true;
        }
      }
    });
    if (changed) lsSet(LS_ROLES, JSON.stringify(elState.roleVoiceMap));
  }

  function auditionVoice(voiceId) {
    if (elState.previewAudio) {
      elState.previewAudio.pause();
      elState.previewAudio = null;
    }
    const v = elState.voices.find(x => x.voice_id === voiceId);
    if (!v || !v.preview_url) {
      setElStatus('No free preview sample available for this voice.', 'warn');
      return;
    }
    const audio = new Audio(v.preview_url);
    elState.previewAudio = audio;
    setElStatus(`▶ Playing free ElevenLabs preview for "${v.name}" (0 credits)...`, 'ok');
    audio.onended = () => setElStatus(`Preview finished: "${v.name}".`, '');
    audio.onerror = () => setElStatus(`Could not play preview URL for "${v.name}".`, 'err');
    audio.play().catch(err => setElStatus(`Preview blocked: ${err.message}`, 'err'));
  }

  function formatVoiceOptionLabel(v) {
    const bits = [];
    if (v.category) bits.push(v.category);
    if (v.labels) {
      if (v.labels.accent) bits.push(v.labels.accent);
      if (v.labels.gender) bits.push(v.labels.gender);
      if (v.labels.description) bits.push(v.labels.description);
    }
    return bits.length ? `${v.name} (${bits.slice(0, 3).join(' · ')})` : v.name;
  }

  function renderRoleRows(host) {
    const wrap = document.getElementById('elRoleRows');
    const summaryEl = document.getElementById('elCostSummary');
    if (!wrap || !host || !host.getTimeline) return;
    const tl = host.getTimeline();
    if (!tl) return;

    const roles = getActiveRolesSummary(tl);
    autoPickDefaultVoices(roles);

    const totalBeats = tl.beats.length;
    const voicedCount = tl.beats.filter(b => host.hasBeatAudio(b.beat.id)).length;
    const totalChars = tl.beats.reduce((s, b) => s + getBeatSpokenText(b).length, 0);
    const missingChars = tl.beats
      .filter(b => !host.hasBeatAudio(b.beat.id))
      .reduce((s, b) => s + getBeatSpokenText(b).length, 0);

    if (summaryEl) {
      summaryEl.textContent = `Episode ${tl.episodeNumber}: ${voicedCount}/${totalBeats} voiced · ${missingChars} chars left (${totalChars} total)`;
    }

    const btnGen = document.getElementById('btnElGenAll');
    if (btnGen && !elState.isGenerating) {
      const overwrite = document.getElementById('chkElOverwrite')?.checked;
      const countToGen = overwrite ? totalBeats : (totalBeats - voicedCount);
      btnGen.textContent = countToGen === 0
        ? `✅ All ${totalBeats} Beats Voiced (Check Overwrite to Redo)`
        : `🎙 Generate ${countToGen} Episode Voice${countToGen === 1 ? '' : 's'}`;
    }

    wrap.innerHTML = '';
    if (!elState.voices.length) {
      wrap.innerHTML = `<div class="el-empty">Paste your ElevenLabs API key above and click <strong>🔄 Load My Voices</strong> to pick voices for ${roles.map(r => r.label).join(' & ')}.</div>`;
      return;
    }

    roles.forEach(r => {
      const row = document.createElement('div');
      row.className = 'el-role-row';

      const selectedId = elState.roleVoiceMap[r.role] || (elState.voices[0] && elState.voices[0].voice_id) || '';
      const optionsHtml = elState.voices
        .map(v => `<option value="${v.voice_id}"${v.voice_id === selectedId ? ' selected' : ''}>${escapeHtml(formatVoiceOptionLabel(v))}</option>`)
        .join('');

      row.innerHTML = `
        <div class="el-role-meta">
          <strong>${escapeHtml(r.label)}</strong>
          <span>${r.count} lines · ${r.chars} chars</span>
        </div>
        <select class="el-voice-select" data-role="${escapeHtml(r.role)}">${optionsHtml}</select>
        <button type="button" class="mini-btn el-preview-btn" title="Free 0-credit voice preview">▶ Test</button>
      `;

      const sel = row.querySelector('select');
      sel.onchange = () => {
        elState.roleVoiceMap[r.role] = sel.value;
        lsSet(LS_ROLES, JSON.stringify(elState.roleVoiceMap));
      };
      row.querySelector('.el-preview-btn').onclick = () => auditionVoice(sel.value);
      wrap.appendChild(row);
    });
  }

  function escapeHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ---- PUBLIC MODULE ----
  let boundHost = null;

  function updateGenButtonsState() {
    const genBtn = document.getElementById('btnElGenAll');
    const cancelBtn = document.getElementById('btnElCancel');
    if (genBtn) genBtn.disabled = elState.isGenerating;
    if (cancelBtn) cancelBtn.style.display = elState.isGenerating ? 'inline-block' : 'none';
  }

  async function generateSingleBeat(beatId) {
    if (!boundHost) return;
    if (elState.isGenerating) {
      setElStatus('Wait for the current generation batch to finish or click Cancel.', 'warn');
      return;
    }
    const apiKey = getApiKeyFromUI();
    if (!apiKey) {
      setElStatus('Paste your ElevenLabs API key first!', 'err');
      document.getElementById('elApiKey')?.focus();
      return;
    }
    const tl = boundHost.getTimeline();
    const idx = tl.beats.findIndex(b => b.beat.id === beatId);
    if (idx < 0) return;

    const item = tl.beats[idx];
    const role = getBeatVoiceRole(item);
    const voiceId = elState.roleVoiceMap[role] || (elState.voices[0] && elState.voices[0].voice_id);
    if (!voiceId) {
      setElStatus('Click "🔄 Load My Voices" and choose a voice first!', 'err');
      return;
    }

    const modelId = getModelFromUI();
    const prevText = idx > 0 ? getBeatSpokenText(tl.beats[idx - 1]) : '';
    const nextText = idx + 1 < tl.beats.length ? getBeatSpokenText(tl.beats[idx + 1]) : '';

    elState.isGenerating = true;
    elState.abortRequested = false;
    updateGenButtonsState();
    setElProgress(0.25);
    setElStatus(`🎙 Generating ${beatId} (${role})...`, '');

    try {
      const mp3Bytes = await synthesizeBeatMP3(apiKey, voiceId, modelId, role, item, prevText, nextText);
      const fname = `${beatId}.mp3`;
      await boundHost.attachBeatAudioBytes(beatId, fname, mp3Bytes, true);
      setElProgress(1);
      setElStatus(`✅ Generated & synced ${fname} (${role}).`, 'ok');
    } catch (err) {
      console.error(err);
      setElProgress(0);
      setElStatus(`❌ Failed on ${beatId}: ${err.message}`, 'err');
    } finally {
      elState.isGenerating = false;
      updateGenButtonsState();
      renderRoleRows(boundHost);
    }
  }

  async function generateEpisodeBatch() {
    if (!boundHost || elState.isGenerating) return;
    const apiKey = getApiKeyFromUI();
    if (!apiKey) {
      setElStatus('Paste your ElevenLabs API key first!', 'err');
      document.getElementById('elApiKey')?.focus();
      return;
    }
    if (!elState.voices.length) {
      setElStatus('Click "🔄 Load My Voices" first so you can pick voices for each character!', 'err');
      return;
    }

    const tl = boundHost.getTimeline();
    if (!tl || !tl.beats.length) return;
    const overwrite = !!document.getElementById('chkElOverwrite')?.checked;
    const modelId = getModelFromUI();

    const queue = [];
    tl.beats.forEach((item, idx) => {
      if (!overwrite && boundHost.hasBeatAudio(item.beat.id)) return;
      const role = getBeatVoiceRole(item);
      const voiceId = elState.roleVoiceMap[role] || elState.voices[0].voice_id;
      const prevText = idx > 0 ? getBeatSpokenText(tl.beats[idx - 1]) : '';
      const nextText = idx + 1 < tl.beats.length ? getBeatSpokenText(tl.beats[idx + 1]) : '';
      queue.push({ item, role, voiceId, prevText, nextText });
    });

    if (!queue.length) {
      setElStatus('All beats in this episode are already voiced! Check "Overwrite" to regenerate them.', 'ok');
      return;
    }

    elState.isGenerating = true;
    elState.abortRequested = false;
    updateGenButtonsState();
    setElProgress(0.02);

    let done = 0;
    try {
      for (const job of queue) {
        if (elState.abortRequested) {
          setElStatus(`⏹ Cancelled after ${done}/${queue.length} beat(s). Already-generated beats are saved!`, 'warn');
          break;
        }
        setElStatus(`🎙 Generating ${done + 1}/${queue.length}: ${job.item.beat.id} (${job.role})...`, '');
        const mp3Bytes = await synthesizeBeatMP3(
          apiKey, job.voiceId, modelId, job.role, job.item, job.prevText, job.nextText
        );
        await boundHost.attachBeatAudioBytes(job.item.beat.id, `${job.item.beat.id}.mp3`, mp3Bytes, true);
        done++;
        setElProgress(done / queue.length);
        // Gentle pacing to avoid rate-limit bursts
        if (done < queue.length && !elState.abortRequested) {
          await new Promise(r => setTimeout(r, 250));
        }
      }
      if (!elState.abortRequested) {
        setElStatus(`✅ Done! Generated & synced ${done} MP3 voiceover(s) — saved in browser cache & ready to Play or Export MP4!`, 'ok');
      }
    } catch (err) {
      console.error(err);
      setElStatus(`❌ Error after ${done}/${queue.length}: ${err.message}`, 'err');
    } finally {
      elState.isGenerating = false;
      elState.abortRequested = false;
      updateGenButtonsState();
      renderRoleRows(boundHost);
    }
  }

  async function downloadEpisodeZip() {
    if (!boundHost) return;
    const tl = boundHost.getTimeline();
    if (!tl) return;
    const entries = [];
    for (const item of tl.beats) {
      const raw = boundHost.getBeatRawBytes(item.beat.id);
      if (raw && raw.byteLength > 0) {
        const fname = boundHost.getBeatFilename(item.beat.id) || `${item.beat.id}.mp3`;
        entries.push({ name: fname, bytes: new Uint8Array(raw) });
      }
    }
    if (!entries.length) {
      setElStatus('No voice MP3s loaded for this episode yet.', 'warn');
      return;
    }
    const zipBlob = buildZipBlob(entries);
    const outName = `${boundHost.getExportPrefix()}_ep${tl.episodeNumber}_voices.zip`;
    global.HorrorExporter.downloadBlob(zipBlob, outName);
    setElStatus(`💾 Downloaded ${outName} (${entries.length} MP3 files).`, 'ok');
  }

  async function clearEpisodeVoices() {
    if (!boundHost) return;
    const tl = boundHost.getTimeline();
    if (!tl) return;
    const storyId = boundHost.getStoryId();
    for (const item of tl.beats) {
      await cacheDeleteClip(storyId, item.beat.id);
    }
    boundHost.clearCurrentEpisodeAudio();
    renderRoleRows(boundHost);
    setElProgress(0);
    setElStatus(`🗑 Cleared cached voices for Episode ${tl.episodeNumber}.`, '');
  }

  async function restoreEpisodeCache(storyId, timeline) {
    if (!boundHost || !timeline) return 0;
    let restored = 0;
    for (const item of timeline.beats) {
      if (boundHost.hasBeatAudio(item.beat.id)) continue;
      const rec = await cacheGetClip(storyId, item.beat.id);
      if (rec && rec.bytes) {
        try {
          await boundHost.attachBeatAudioBytes(item.beat.id, rec.filename || `${item.beat.id}.mp3`, rec.bytes, false);
          restored++;
        } catch (_) {}
      }
    }
    renderRoleRows(boundHost);
    if (restored > 0) {
      setElStatus(`💾 Auto-restored ${restored}/${timeline.beats.length} saved voiceover MP3(s) from browser cache.`, 'ok');
    }
    return restored;
  }

  // ---- v8.0 AMBIENCE & MOTIVATED FOLEY STUDIO (DIRECTORS 08A + 08B) ----
  function setSfxStatus(msg, tone) {
    const el = document.getElementById('sfxStatus');
    if (!el) return;
    el.textContent = msg;
    el.className = 'el-status' + (tone ? ` ${tone}` : '');
  }

  function setSfxProgress(pct) {
    const fill = document.getElementById('sfxProgressFill');
    if (fill) fill.style.width = `${Math.max(0, Math.min(100, Math.round(pct * 100)))}%`;
  }

  function updateSfxButtonsState() {
    const genBtn = document.getElementById('btnSfxGenAll');
    const cancelBtn = document.getElementById('btnSfxCancel');
    if (genBtn) genBtn.disabled = elState.isGeneratingSfx;
    if (cancelBtn) cancelBtn.style.display = elState.isGeneratingSfx ? 'inline-block' : 'none';
  }

  function getSoundDesignEntries(timeline) {
    const sd = timeline && timeline.soundDesign;
    if (!sd) return { hasDesign: false, ostinatoEnabled: true, beds: [], foleyCues: [], all: [] };
    const beatMap = new Map();
    (timeline.beats || []).forEach(it => beatMap.set(it.beat.id, it));

    const beds = (Array.isArray(sd.beds) ? sd.beds : []).map(b => {
      let s = typeof b.startSec === 'number' ? b.startSec : 0;
      let e = typeof b.endSec === 'number' ? b.endSec : timeline.totalDuration;
      if (b.fromBeat && b.fromBeat !== 'all' && beatMap.has(b.fromBeat)) s = beatMap.get(b.fromBeat).globalStart;
      if (b.toBeat && b.toBeat !== 'all' && beatMap.has(b.toBeat)) e = beatMap.get(b.toBeat).globalEnd;
      if (b.fromBeat === 'all') { s = 0; e = timeline.totalDuration; }
      const span = Math.max(2.0, e - s);
      // ElevenLabs sound-generation max is 22s; loopable beds generate cleanly at 10-20s
      const genDurSec = Math.max(6.0, Math.min(20.0, Number(b.durationSec) || Math.ceil(span)));
      return Object.assign({}, b, {
        _kind: 'bed',
        _startSec: s,
        _endSec: e,
        _genDurSec: genDurSec,
        _promptInfluence: 0.35
      });
    });

    const foleyCues = (Array.isArray(sd.foleyCues) ? sd.foleyCues : []).map(c => {
      const bItem = c.beatId ? beatMap.get(c.beatId) : null;
      const hitSec = bItem
        ? bItem.globalStart + (Number(c.offsetSec) || 0)
        : (Number(c.globalStartSec) || 0);
      const genDurSec = Math.max(0.6, Math.min(12.0, Number(c.durationSec) || 1.8));
      return Object.assign({}, c, {
        _kind: 'foley',
        _hitSec: hitSec,
        _genDurSec: genDurSec,
        _promptInfluence: 0.50
      });
    });

    return {
      hasDesign: beds.length > 0 || foleyCues.length > 0,
      ostinatoEnabled: sd.ostinatoEnabled === true,
      beds,
      foleyCues,
      all: beds.concat(foleyCues)
    };
  }

  function getResolvedStemPrompt(storyId, stemObj) {
    const k = `${storyId}::${stemObj.id}`;
    if (elState.customSfxPrompts.has(k)) return elState.customSfxPrompts.get(k);
    return String(stemObj.soundPrompt || '').trim();
  }

  function updateSfxKeyHint() {
    const hint = document.getElementById('sfxApiHint');
    if (!hint) return;
    const hasKey = !!getApiKeyFromUI();
    if (hasKey) {
      hint.innerHTML = `<span class="audio-ok">🔑 Using ElevenLabs API key from Voices tab</span>`;
    } else {
      hint.innerHTML = `<span class="audio-none">No API key yet — </span><button type="button" class="mini-btn" id="btnSfxGotoKey" style="padding:2px 7px;font-size:10.5px;">Paste key in Voices tab</button><span class="audio-none"> or upload your own .mp3/.wav below</span>`;
      const goBtn = hint.querySelector('#btnSfxGotoKey');
      if (goBtn && boundHost && boundHost.switchToTab) {
        goBtn.onclick = () => {
          boundHost.switchToTab('voices');
          setTimeout(() => document.getElementById('elApiKey')?.focus(), 60);
        };
      }
    }
  }

  function renderSoundDesignPanel(host) {
    const sumEl = document.getElementById('sfxSummary');
    const bedsWrap = document.getElementById('sfxBedsList');
    const cuesWrap = document.getElementById('sfxCuesList');
    const btnGen = document.getElementById('btnSfxGenAll');
    if (!bedsWrap || !cuesWrap || !host || !host.getTimeline) return;

    updateSfxKeyHint();
    const tl = host.getTimeline();
    const storyId = host.getStoryId ? host.getStoryId() : 'default';
    if (!tl) return;

    const info = getSoundDesignEntries(tl);
    if (!info.hasDesign) {
      if (sumEl) sumEl.textContent = `Legacy audio (08_audio.json) — no 08A/08B stems`;
      if (btnGen && !elState.isGeneratingSfx) {
        btnGen.textContent = '✨ Generate Missing Ambience & SFX';
        btnGen.disabled = true;
      }
      bedsWrap.innerHTML = `<div class="el-empty">This legacy episode uses built-in procedural Web Audio (<code>08_audio.json</code>). Switch to <strong>YOUR 3 A.M. SHIFT</strong> (or compile a story with Directors <code>08A</code> + <code>08B</code>) to generate or drop real ambience beds and motivated foley stems.</div>`;
      cuesWrap.innerHTML = '';
      return;
    }

    const isRouletteBuiltInLocked = (entry) => {
      if (!entry || entry._kind !== 'foley') return false;
      const isR = entry.fallbackSfx === 'roulette_spin_lock' || entry.fallbackSfx === 'roulette_spin_lock_dark';
      if (!isR) return false;
      return !host.getLockBuiltInRoulette || !!host.getLockBuiltInRoulette();
    };

    const lockedEntries = info.all.filter(isRouletteBuiltInLocked);
    const eligibleEntries = info.all.filter(s => !isRouletteBuiltInLocked(s));
    const totalStems = eligibleEntries.length;
    const loadedCount = eligibleEntries.filter(s => host.hasSoundStem && host.hasSoundStem(s.id)).length;
    const missingCount = totalStems - loadedCount;
    const quietBeats = tl.beats.filter(b => !Array.isArray(b.beat.foleyCues) || b.beat.foleyCues.length === 0).length;

    if (sumEl) {
      const lockNote = lockedEntries.length ? ` · 🔒 ${lockedEntries.length} Built-In Roulette` : '';
      sumEl.textContent = `${info.beds.length} Beds · ${info.foleyCues.length} Foley (${quietBeats} quiet) · ${loadedCount}/${totalStems} Real${lockNote} · Ostinato ${info.ostinatoEnabled ? 'ON' : 'OFF'}`;
    }
    if (btnGen && !elState.isGeneratingSfx) {
      const overwrite = !!document.getElementById('chkSfxOverwrite')?.checked;
      const toGen = overwrite ? totalStems : missingCount;
      btnGen.disabled = false;
      btnGen.textContent = toGen === 0
        ? `✅ All ${totalStems} Stems Ready (Check Overwrite to Redo)`
        : `✨ Generate ${toGen} Real Ambience & SFX Stem${toGen === 1 ? '' : 's'}`;
    }

    const buildStemCard = (entry) => {
      const lockedRoulette = isRouletteBuiltInLocked(entry);
      const loaded = !!(host.hasSoundStem && host.hasSoundStem(entry.id));
      const fname = loaded && host.getSoundStemFilename ? host.getSoundStemFilename(entry.id) : '';
      const durLoaded = loaded && host.getSoundStemDuration ? host.getSoundStemDuration(entry.id) : null;
      const promptVal = getResolvedStemPrompt(storyId, entry);

      const row = document.createElement('div');
      row.className = 'sfx-row' + ((loaded || lockedRoulette) ? ' loaded' : '');
      row.dataset.stemId = entry.id;

      const isBed = entry._kind === 'bed';
      const timeLabel = isBed
        ? `${entry._startSec.toFixed(1)}s → ${entry._endSec.toFixed(1)}s (${entry.fromBeat || 'all'}${entry.toBeat && entry.toBeat !== entry.fromBeat ? ' → ' + entry.toBeat : ''})${entry.loop !== false ? ' · LOOP' : ''}`
        : `${entry.beatId || ''} @ t=${entry._hitSec.toFixed(2)}s · ${entry._genDurSec.toFixed(1)}s`;
      const fallbackLabel = isBed
        ? `Fallback: ${entry.fallbackPreset || 'room_air'}`
        : `Fallback: ${entry.fallbackSfx || 'none'}`;
      const statusBadge = lockedRoulette
        ? `<span class="audio-ok" style="background:rgba(16,185,129,0.16);border:1px solid rgba(16,185,129,0.45);padding:2px 7px;border-radius:999px;">🔒 BUILT-IN MAIN (Bongo + Ta-Ting)</span>`
        : (loaded
            ? `<span class="audio-ok">✅ ${escapeHtml(fname)}${durLoaded ? ` (${durLoaded.toFixed(1)}s)` : ''}</span>`
            : `<span class="sfx-chip">${escapeHtml(fallbackLabel)}</span>`);
      const hearBtn = lockedRoulette
        ? `<button type="button" class="mini-btn sfx-hear-builtin-btn" title="Audition the built-in frame-synced bongo + ta-ting/bling roulette sound">▶ Hear Built-In</button>`
        : (loaded ? `<button type="button" class="mini-btn sfx-hear-btn" title="Audition loaded audio stem">▶ Hear</button>` : '');
      const clearBtn = loaded
        ? `<button type="button" class="mini-btn sfx-clear-btn" title="${lockedRoulette ? 'Delete ignored cached AI stem from browser storage' : 'Remove this stem and revert to fallback'}">✕</button>`
        : '';
      const genBtnHtml = lockedRoulette
        ? `<button type="button" class="mini-btn sfx-gen-btn" disabled style="opacity:0.45;cursor:not-allowed;" title="Built-in roulette sound is locked as main — uncheck 'Keep Built-In Roulette (Main)' above to override with ElevenLabs">🔒 Protected</button>`
        : `<button type="button" class="mini-btn sfx-gen-btn" title="Generate with ElevenLabs Sound Effects API (POST /v1/sound-generation)">✨ Gen</button>`;
      const uploadHtml = lockedRoulette
        ? ''
        : `<label class="mini-btn" title="Upload your own local .mp3 or .wav file for this stem">📂 Upload<input type="file" accept="audio/*" style="display:none"></label>`;
      const jumpSec = isBed ? entry._startSec + 0.05 : entry._hitSec;
      const motiveHtml = entry.motivation
        ? `<div class="sfx-motivation">👁 <strong>Visible Trigger:</strong> ${escapeHtml(entry.motivation)}</div>`
        : '';
      const lockHintHtml = lockedRoulette
        ? `<div class="sfx-motivation" style="color:#86efac;">🔒 <strong>Locked as Main:</strong> Uses the built-in frame-synced bongo-slap + metallic ta-ting/bling audio (skipped by bulk SFX &amp; stays ON even with Real Stems Only).${loaded ? ' <em>(Old cached AI stem is ignored.)</em>' : ''}</div>`
        : '';

      row.innerHTML = `
        <div class="beat-top">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <button type="button" class="beat-jump sfx-jump-btn" title="Jump stage preview to this cue">${escapeHtml(entry.id)}</button>
            <span class="beat-meta">${escapeHtml(timeLabel)}</span>
          </div>
          ${statusBadge}
        </div>
        ${motiveHtml}
        ${lockHintHtml}
        <input type="text" class="sfx-prompt-input" value="${escapeHtml(promptVal)}" placeholder="ElevenLabs Sound Effects prompt..." ${lockedRoulette ? 'disabled style="opacity:0.5;"' : ''} />
        <div class="beat-actions">
          <span class="beat-meta">Gain ${Number(entry.gain ?? (isBed ? 0.42 : 0.85)).toFixed(2)} · Gen ${entry._genDurSec.toFixed(1)}s</span>
          <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;">
            ${hearBtn}
            ${genBtnHtml}
            ${uploadHtml}
            ${clearBtn}
          </div>
        </div>
      `;

      const promptInp = row.querySelector('.sfx-prompt-input');
      if (promptInp) {
        promptInp.oninput = () => {
          elState.customSfxPrompts.set(`${storyId}::${entry.id}`, promptInp.value);
        };
      }
      const jumpBtn = row.querySelector('.sfx-jump-btn');
      if (jumpBtn && host.seekToSec) {
        jumpBtn.onclick = () => host.seekToSec(jumpSec);
      }
      const hearBuiltInEl = row.querySelector('.sfx-hear-builtin-btn');
      if (hearBuiltInEl && host.playBuiltInSfx) {
        hearBuiltInEl.onclick = () => host.playBuiltInSfx(entry.fallbackSfx, entry._genDurSec, entry.gain);
      }
      const hearEl = row.querySelector('.sfx-hear-btn');
      if (hearEl && host.playSingleSoundStem) {
        hearEl.onclick = () => host.playSingleSoundStem(entry.id);
      }
      const genEl = row.querySelector('.sfx-gen-btn');
      if (genEl && !lockedRoulette) {
        genEl.onclick = () => generateSingleSoundStem(entry.id);
      }
      const upInp = row.querySelector('input[type="file"]');
      if (upInp && host.assignSingleSoundStem) {
        upInp.onchange = async (e) => {
          if (e.target.files && e.target.files[0]) {
            await host.assignSingleSoundStem(entry.id, e.target.files[0]);
            setSfxStatus(`✅ Uploaded real audio stem for ${entry.id}.`, 'ok');
          }
        };
      }
      const clrEl = row.querySelector('.sfx-clear-btn');
      if (clrEl && host.clearSoundStem) {
        clrEl.onclick = async () => {
          await host.clearSoundStem(entry.id, true);
          setSfxStatus(`Cleared stem ${entry.id} (reverted to clean built-in audio).`, '');
        };
      }
      return row;
    };

    bedsWrap.innerHTML = '';
    info.beds.forEach(b => bedsWrap.appendChild(buildStemCard(b)));
    cuesWrap.innerHTML = '';
    info.foleyCues.forEach(c => cuesWrap.appendChild(buildStemCard(c)));
  }

  function isEntryRouletteLocked(entry) {
    if (!entry || entry._kind !== 'foley') return false;
    const isR = entry.fallbackSfx === 'roulette_spin_lock' || entry.fallbackSfx === 'roulette_spin_lock_dark';
    if (!isR) return false;
    return !boundHost || !boundHost.getLockBuiltInRoulette || !!boundHost.getLockBuiltInRoulette();
  }

  async function generateSingleSoundStem(stemId) {
    if (!boundHost) return;
    if (elState.isGeneratingSfx) {
      setSfxStatus('Wait for the current SFX batch to finish or click Cancel.', 'warn');
      return;
    }
    const tl = boundHost.getTimeline();
    const storyId = boundHost.getStoryId();
    const info = getSoundDesignEntries(tl);
    const entry = info.all.find(s => s.id === stemId);
    if (!entry) return;
    if (isEntryRouletteLocked(entry)) {
      setSfxStatus('🔒 Built-In Roulette Sound is locked as main — uncheck "Keep Built-In Roulette (Main)" above to override it.', 'warn');
      return;
    }
    const apiKey = getApiKeyFromUI();
    if (!apiKey) {
      setSfxStatus('Paste your ElevenLabs API key in the Voices tab first (same key works for Sound Effects)!', 'err');
      if (boundHost.switchToTab) boundHost.switchToTab('voices');
      setTimeout(() => document.getElementById('elApiKey')?.focus(), 60);
      return;
    }

    const promptText = getResolvedStemPrompt(storyId, entry);
    elState.isGeneratingSfx = true;
    elState.abortSfxRequested = false;
    updateSfxButtonsState();
    setSfxProgress(0.25);
    setSfxStatus(`✨ Generating real ${entry._kind === 'bed' ? 'ambience bed' : 'foley SFX'}: ${entry.id} (${entry._genDurSec.toFixed(1)}s)...`, '');

    try {
      const mp3Bytes = await synthesizeSoundEffectMP3(apiKey, promptText, entry._genDurSec, entry._promptInfluence);
      const fname = `${entry.id}.mp3`;
      await boundHost.attachSoundStemBytes(entry.id, fname, mp3Bytes, true);
      setSfxProgress(1);
      setSfxStatus(`✅ Generated & cached real audio stem ${fname}! Click ▶ Hear or Play Full Episode.`, 'ok');
    } catch (err) {
      console.error(err);
      setSfxProgress(0);
      setSfxStatus(`❌ Failed on ${entry.id}: ${err.message}`, 'err');
    } finally {
      elState.isGeneratingSfx = false;
      updateSfxButtonsState();
      renderSoundDesignPanel(boundHost);
    }
  }

  async function generateAllSoundStems() {
    if (!boundHost || elState.isGeneratingSfx) return;
    const apiKey = getApiKeyFromUI();
    if (!apiKey) {
      setSfxStatus('Paste your ElevenLabs API key in the Voices tab first (same key powers Sound Effects)!', 'err');
      if (boundHost.switchToTab) boundHost.switchToTab('voices');
      setTimeout(() => document.getElementById('elApiKey')?.focus(), 60);
      return;
    }
    const tl = boundHost.getTimeline();
    const storyId = boundHost.getStoryId();
    const info = getSoundDesignEntries(tl);
    if (!info.hasDesign) return;

    const overwrite = !!document.getElementById('chkSfxOverwrite')?.checked;
    const skippedRouletteCount = info.all.filter(isEntryRouletteLocked).length;
    const queue = info.all.filter(entry =>
      !isEntryRouletteLocked(entry)
      && (overwrite || !(boundHost.hasSoundStem && boundHost.hasSoundStem(entry.id)))
    );
    if (!queue.length) {
      setSfxStatus(
        skippedRouletteCount
          ? `All eligible Ambience & Foley stems are already loaded (${skippedRouletteCount} built-in roulette cue(s) stayed locked as main). Check "Overwrite" to redo.`
          : 'All Ambience & Foley stems are already loaded! Check "Overwrite" to regenerate.',
        'ok'
      );
      return;
    }

    elState.isGeneratingSfx = true;
    elState.abortSfxRequested = false;
    updateSfxButtonsState();
    setSfxProgress(0.02);

    let done = 0;
    try {
      for (const entry of queue) {
        if (elState.abortSfxRequested) {
          setSfxStatus(`⏹ Cancelled after ${done}/${queue.length} stem(s). Generated stems are saved!`, 'warn');
          break;
        }
        const promptText = getResolvedStemPrompt(storyId, entry);
        setSfxStatus(`✨ Generating ${done + 1}/${queue.length}: ${entry.id} (${entry._genDurSec.toFixed(1)}s)...`, '');
        const mp3Bytes = await synthesizeSoundEffectMP3(apiKey, promptText, entry._genDurSec, entry._promptInfluence);
        await boundHost.attachSoundStemBytes(entry.id, `${entry.id}.mp3`, mp3Bytes, true);
        done++;
        setSfxProgress(done / queue.length);
        if (done < queue.length && !elState.abortSfxRequested) {
          await new Promise(r => setTimeout(r, 300));
        }
      }
      if (!elState.abortSfxRequested) {
        const lockTail = skippedRouletteCount ? ` (${skippedRouletteCount} built-in roulette sound(s) kept locked as main!)` : '';
        setSfxStatus(`✅ Done! Generated & cached ${done} real Ambience & Foley stem(s)${lockTail} — press Play or Export MP4!`, 'ok');
      }
    } catch (err) {
      console.error(err);
      setSfxStatus(`❌ Error after ${done}/${queue.length}: ${err.message}`, 'err');
    } finally {
      elState.isGeneratingSfx = false;
      elState.abortSfxRequested = false;
      updateSfxButtonsState();
      renderSoundDesignPanel(boundHost);
    }
  }

  async function downloadSoundStemsZip() {
    if (!boundHost) return;
    const tl = boundHost.getTimeline();
    if (!tl) return;
    const info = getSoundDesignEntries(tl);
    const entries = [];
    for (const s of info.all) {
      const raw = boundHost.getSoundStemRawBytes && boundHost.getSoundStemRawBytes(s.id);
      if (raw && raw.byteLength > 0) {
        const fname = (boundHost.getSoundStemFilename && boundHost.getSoundStemFilename(s.id)) || `${s.id}.mp3`;
        entries.push({ name: fname, bytes: new Uint8Array(raw) });
      }
    }
    if (!entries.length) {
      setSfxStatus('No real Ambience or Foley stems loaded for this episode yet.', 'warn');
      return;
    }
    const zipBlob = buildZipBlob(entries);
    const outName = `${boundHost.getExportPrefix()}_ep${tl.episodeNumber}_sfx_stems.zip`;
    global.HorrorExporter.downloadBlob(zipBlob, outName);
    setSfxStatus(`💾 Downloaded ${outName} (${entries.length} audio stem files).`, 'ok');
  }

  function downloadSfxCueSheet() {
    if (!boundHost) return;
    const tl = boundHost.getTimeline();
    const storyId = boundHost.getStoryId();
    const info = getSoundDesignEntries(tl);
    if (!info.hasDesign) {
      setSfxStatus('No Director 08A/08B soundDesign defined on this episode.', 'warn');
      return;
    }
    const payload = {
      storyId,
      episodeNumber: tl.episodeNumber,
      episodeTitle: tl.episodeTitle,
      ostinatoEnabled: info.ostinatoEnabled,
      beds: info.beds.map(b => ({
        id: b.id,
        filename: `${b.id}.mp3`,
        fromBeat: b.fromBeat,
        toBeat: b.toBeat,
        startSec: Number(b._startSec.toFixed(2)),
        endSec: Number(b._endSec.toFixed(2)),
        genDurationSec: b._genDurSec,
        gain: b.gain,
        fallbackPreset: b.fallbackPreset,
        soundPrompt: getResolvedStemPrompt(storyId, b)
      })),
      foleyCues: info.foleyCues.map(c => ({
        id: c.id,
        filename: `${c.id}.mp3`,
        beatId: c.beatId,
        hitSec: Number(c._hitSec.toFixed(2)),
        durationSec: c._genDurSec,
        gain: c.gain,
        fallbackSfx: c.fallbackSfx,
        motivation: c.motivation || '',
        soundPrompt: getResolvedStemPrompt(storyId, c)
      }))
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    global.HorrorExporter.downloadBlob(blob, `${boundHost.getExportPrefix()}_ep${tl.episodeNumber}_sfx_cues.json`);
    setSfxStatus('⬇ Downloaded Director 08A + 08B SFX cue prompts JSON.', 'ok');
  }

  async function clearEpisodeSoundStems() {
    if (!boundHost) return;
    const tl = boundHost.getTimeline();
    if (!tl) return;
    const storyId = boundHost.getStoryId();
    const info = getSoundDesignEntries(tl);
    for (const s of info.all) {
      await cacheDeleteSoundStem(storyId, s.id);
    }
    if (boundHost.clearCurrentEpisodeSoundStems) boundHost.clearCurrentEpisodeSoundStems();
    renderSoundDesignPanel(boundHost);
    setSfxProgress(0);
    setSfxStatus(`🗑 Cleared cached Ambience & Foley stems for Episode ${tl.episodeNumber}.`, '');
  }

  async function restoreSoundStemsCache(storyId, timeline) {
    if (!boundHost || !timeline) return 0;
    const info = getSoundDesignEntries(timeline);
    if (!info.hasDesign) {
      renderSoundDesignPanel(boundHost);
      return 0;
    }
    let restored = 0;
    for (const s of info.all) {
      if (boundHost.hasSoundStem && boundHost.hasSoundStem(s.id)) continue;
      const rec = await cacheGetSoundStem(storyId, s.id);
      if (rec && rec.bytes) {
        try {
          await boundHost.attachSoundStemBytes(s.id, rec.filename || `${s.id}.mp3`, rec.bytes, false);
          restored++;
        } catch (_) {}
      }
    }
    renderSoundDesignPanel(boundHost);
    if (restored > 0) {
      setSfxStatus(`💾 Auto-restored ${restored}/${info.all.length} saved Ambience & Foley stem(s) from browser cache.`, 'ok');
    }
    return restored;
  }

  function init(host) {
    boundHost = host;

    // Load saved preferences from localStorage
    try {
      const savedVoices = JSON.parse(lsGet(LS_VOICES, '[]'));
      if (Array.isArray(savedVoices)) elState.voices = savedVoices;
    } catch (_) {}
    try {
      const savedRoles = JSON.parse(lsGet(LS_ROLES, '{}'));
      if (savedRoles && typeof savedRoles === 'object') elState.roleVoiceMap = savedRoles;
    } catch (_) {}

    const keyInput = document.getElementById('elApiKey');
    const chkRemember = document.getElementById('chkElRemember');
    const btnToggleKey = document.getElementById('btnElToggleKey');
    const btnLoadVoices = document.getElementById('btnElLoadVoices');
    const selModel = document.getElementById('elModelSelect');
    const btnGenAll = document.getElementById('btnElGenAll');
    const btnCancel = document.getElementById('btnElCancel');
    const btnZip = document.getElementById('btnElDownloadZip');
    const btnClear = document.getElementById('btnElClearEp');
    const chkOverwrite = document.getElementById('chkElOverwrite');

    const btnSfxGenAll = document.getElementById('btnSfxGenAll');
    const btnSfxCancel = document.getElementById('btnSfxCancel');
    const btnSfxZip = document.getElementById('btnSfxDownloadZip');
    const btnSfxSheet = document.getElementById('btnSfxSheet');
    const btnSfxClear = document.getElementById('btnSfxClearEp');
    const chkSfxOverwrite = document.getElementById('chkSfxOverwrite');

    const rememberOn = lsGet(LS_REMEMBER, '1') !== '0';
    if (chkRemember) chkRemember.checked = rememberOn;
    if (keyInput && rememberOn) {
      keyInput.value = lsGet(LS_KEY, '');
    }
    if (selModel) {
      selModel.value = lsGet(LS_MODEL, 'eleven_multilingual_v2');
      selModel.onchange = () => lsSet(LS_MODEL, selModel.value);
    }

    const selEnergy = document.getElementById('elEnergySelect');
    const styleSlider = document.getElementById('elStyleSlider');
    const stabSlider = document.getElementById('elStabilitySlider');
    const speedSlider = document.getElementById('elSpeedSlider');
    const styleVal = document.getElementById('elStyleVal');
    const stabVal = document.getElementById('elStabilityVal');
    const speedVal = document.getElementById('elSpeedVal');

    const syncSliderReadouts = () => {
      if (styleSlider && styleVal) styleVal.textContent = Number(styleSlider.value).toFixed(2);
      if (stabSlider && stabVal) stabVal.textContent = Number(stabSlider.value).toFixed(2);
      if (speedSlider && speedVal) speedVal.textContent = Number(speedSlider.value).toFixed(2);
    };
    const applyEnergyPresetToSliders = (key) => {
      const p = ENERGY_PRESETS[key];
      if (!p) return;
      if (styleSlider) styleSlider.value = String(p.style);
      if (stabSlider) stabSlider.value = String(p.stability);
      if (speedSlider) speedSlider.value = String(p.speed);
      syncSliderReadouts();
    };

    if (selEnergy) {
      const savedEnergy = lsGet(LS_ENERGY, 'enthusiastic');
      selEnergy.value = (savedEnergy === 'custom' || ENERGY_PRESETS[savedEnergy]) ? savedEnergy : 'enthusiastic';
      if (selEnergy.value === 'custom') {
        try {
          const custom = JSON.parse(lsGet(LS_ENERGY_CUSTOM, '{}'));
          if (styleSlider && Number.isFinite(Number(custom.style))) styleSlider.value = String(custom.style);
          if (stabSlider && Number.isFinite(Number(custom.stability))) stabSlider.value = String(custom.stability);
          if (speedSlider && Number.isFinite(Number(custom.speed))) speedSlider.value = String(custom.speed);
        } catch (_) {
          applyEnergyPresetToSliders('enthusiastic');
        }
        syncSliderReadouts();
      } else {
        applyEnergyPresetToSliders(selEnergy.value);
      }
      selEnergy.onchange = () => {
        lsSet(LS_ENERGY, selEnergy.value);
        if (selEnergy.value !== 'custom') applyEnergyPresetToSliders(selEnergy.value);
      };
    }

    const onCustomSliderInput = () => {
      syncSliderReadouts();
      if (selEnergy) selEnergy.value = 'custom';
      lsSet(LS_ENERGY, 'custom');
      lsSet(LS_ENERGY_CUSTOM, JSON.stringify({
        style: styleSlider ? Number(styleSlider.value) : 0.72,
        stability: stabSlider ? Number(stabSlider.value) : 0.26,
        speed: speedSlider ? Number(speedSlider.value) : 1.10
      }));
    };
    if (styleSlider) styleSlider.oninput = onCustomSliderInput;
    if (stabSlider) stabSlider.oninput = onCustomSliderInput;
    if (speedSlider) speedSlider.oninput = onCustomSliderInput;

    if (keyInput) {
      keyInput.oninput = () => {
        if (chkRemember && chkRemember.checked) lsSet(LS_KEY, keyInput.value.trim());
        updateSfxKeyHint();
      };
    }
    if (chkRemember) {
      chkRemember.onchange = () => {
        lsSet(LS_REMEMBER, chkRemember.checked ? '1' : '0');
        if (chkRemember.checked && keyInput) lsSet(LS_KEY, keyInput.value.trim());
        else lsDel(LS_KEY);
      };
    }
    if (btnToggleKey && keyInput) {
      btnToggleKey.onclick = () => {
        const showing = keyInput.type === 'text';
        keyInput.type = showing ? 'password' : 'text';
        btnToggleKey.textContent = showing ? '👁' : '🙈';
      };
    }
    if (btnLoadVoices) {
      btnLoadVoices.onclick = async () => {
        const apiKey = getApiKeyFromUI();
        if (!apiKey) {
          setElStatus('Paste your ElevenLabs API key (starts with sk_...) first!', 'err');
          keyInput?.focus();
          return;
        }
        btnLoadVoices.disabled = true;
        setElStatus('🔄 Fetching voices from your ElevenLabs account...', '');
        try {
          const voices = await fetchAccountVoices(apiKey);
          elState.voices = voices;
          lsSet(LS_VOICES, JSON.stringify(voices));
          renderRoleRows(boundHost);
          setElStatus(`✅ Loaded ${voices.length} voice(s) from your ElevenLabs account! Pick your roles below & click ▶ Test.`, 'ok');
        } catch (err) {
          console.error(err);
          setElStatus(`❌ Could not load voices: ${err.message}`, 'err');
        } finally {
          btnLoadVoices.disabled = false;
        }
      };
    }
    if (btnGenAll) btnGenAll.onclick = generateEpisodeBatch;
    if (btnCancel) {
      btnCancel.onclick = () => {
        elState.abortRequested = true;
        setElStatus('Stopping after current beat finishes...', 'warn');
      };
    }
    if (btnZip) btnZip.onclick = downloadEpisodeZip;
    if (btnClear) btnClear.onclick = clearEpisodeVoices;
    if (chkOverwrite) chkOverwrite.onchange = () => renderRoleRows(boundHost);

    if (btnSfxGenAll) btnSfxGenAll.onclick = generateAllSoundStems;
    if (btnSfxCancel) {
      btnSfxCancel.onclick = () => {
        elState.abortSfxRequested = true;
        setSfxStatus('Stopping after current sound stem finishes...', 'warn');
      };
    }
    if (btnSfxZip) btnSfxZip.onclick = downloadSoundStemsZip;
    if (btnSfxSheet) btnSfxSheet.onclick = downloadSfxCueSheet;
    if (btnSfxClear) btnSfxClear.onclick = clearEpisodeSoundStems;
    if (chkSfxOverwrite) chkSfxOverwrite.onchange = () => renderSoundDesignPanel(boundHost);

    renderRoleRows(boundHost);
    renderSoundDesignPanel(boundHost);
  }

  global.HorrorElevenLabs = {
    init,
    refreshUI: () => {
      renderRoleRows(boundHost);
      renderSoundDesignPanel(boundHost);
    },
    generateSingleBeat,
    generateSingleSoundStem,
    generateAllSoundStems,
    cachePutClip,
    cacheDeleteClip,
    restoreEpisodeCache,
    cachePutSoundStem,
    cacheGetSoundStem,
    cacheDeleteSoundStem,
    restoreSoundStemsCache
  };
})(window);
