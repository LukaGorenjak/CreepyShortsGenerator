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

  const IDB_NAME = 'CreepyShortsVoiceCache';
  const IDB_STORE = 'clips';

  const ROLE_PRESETS = {
    narrator: {
      label: 'NARRATOR',
      hint: 'Calm, crisp, close-mic 3 a.m. narrator (brisk viral cadence)',
      stability: 0.58, similarity_boost: 0.80, style: 0.15, use_speaker_boost: true, speed: 1.03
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

  async function synthesizeBeatMP3(apiKey, voiceId, modelId, role, item, prevText, nextText) {
    const preset = ROLE_PRESETS[role] || ROLE_PRESETS.narrator;
    const lineS = item.beat.elevenLabsSettings || {};
    const voiceSettings = {
      stability: Number(lineS.stability ?? preset.stability),
      similarity_boost: Number(lineS.similarity_boost ?? preset.similarity_boost),
      style: Number(lineS.style ?? preset.style),
      use_speaker_boost: preset.use_speaker_boost
    };
    const rawSpeed = lineS.speed !== undefined && lineS.speed !== null ? Number(lineS.speed) : preset.speed;
    const resolvedSpeed = Number.isFinite(rawSpeed) ? Math.max(0.7, Math.min(1.2, rawSpeed)) : preset.speed;
    if (typeof resolvedSpeed === 'number' && modelId !== 'eleven_v3') {
      voiceSettings.speed = resolvedSpeed;
    }

    const body = {
      text: getBeatSpokenText(item),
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
        text: getBeatSpokenText(item),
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

    const rememberOn = lsGet(LS_REMEMBER, '1') !== '0';
    if (chkRemember) chkRemember.checked = rememberOn;
    if (keyInput && rememberOn) {
      keyInput.value = lsGet(LS_KEY, '');
    }
    if (selModel) {
      selModel.value = lsGet(LS_MODEL, 'eleven_multilingual_v2');
      selModel.onchange = () => lsSet(LS_MODEL, selModel.value);
    }

    if (keyInput) {
      keyInput.oninput = () => {
        if (chkRemember && chkRemember.checked) lsSet(LS_KEY, keyInput.value.trim());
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

    renderRoleRows(boundHost);
  }

  global.HorrorElevenLabs = {
    init,
    refreshUI: () => renderRoleRows(boundHost),
    generateSingleBeat,
    cachePutClip,
    cacheDeleteClip,
    restoreEpisodeCache
  };
})(window);
