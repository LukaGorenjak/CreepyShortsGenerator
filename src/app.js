// ============================================================================
// FLAT 4B HORROR STUDIO — Timeline Engine, Preview Player, Audio Mapper & API
// ============================================================================
(function (global) {
  'use strict';

  const W = 1080;
  const H = 1920;

  const CUTAWAY_2D_SCENES = new Set([
    'building_grid_counter',
    'wall_split_blueprint',
    'vertical_floor_distance',
    'under_door_shadows',
    'storage_corridor_lights',
    'storage_keypad_phone',
    'storage_inside_unit',
    'storage_airtag_box',
    'storage_roller_gap',
    'storage_padlock_breach',
    'carwash_windscreen_foam',
    'carwash_side_window_reveal',
    'carwash_dashboard_bt',
    'carwash_interior_crouch',
    'carwash_bay_blueprint',
    'carwash_rearview_mirror',
    'fitting_booth_interior',
    'fitting_threeway_mirror',
    'fitting_door_gap',
    'fitting_corridor_blueprint',
    'fitting_phone_alarm',
    'fitting_latch_hook_macro',
    'fitting_sales_floor',
    'fitting_exit_gate',
    'fitting_floor_blueprint',
    'fitting_mannequin_row',
    'fitting_cash_desk',
    'fitting_tag_macro',
    'fitting_cctv_monitor',
    'frontdoor_apartment_door',
    'frontdoor_phone_call',
    'frontdoor_peephole_maya',
    'frontdoor_rain_window',
    'frontdoor_hallway_ots',
    'frontdoor_closet_split',
    'frontdoor_dilemma_backdrop',
    'shift_roulette_spin',
    'shift_watchtower_ext',
    'shift_cab_desk',
    'shift_radio_macro',
    'shift_north_window',
    'shift_cab_door',
    'shift_watchtower_stairs',
    'shift_door_breach',
    'shift_door_eyes',
    'shift_dilemma_backdrop',
    'shift_gas_ext',
    'shift_gas_counter',
    'shift_gas_door_sensor',
    'shift_gas_aisle',
    'shift_gas_cooler_wall',
    'shift_gas_motion_chime',
    'shift_gas_cctv_monitor',
    'shift_gas_staff_door',
    'shift_gas_cam4_figure',
    'shift_gas_cooler_hand',
    'shift_gas_door_ajar',
    'shift_gas_door_open',
    'shift_gas_dilemma_backdrop',
    'curbride_driveway_car',
    'curbride_phone_text',
    'curbride_driver_seat',
    'curbride_windshield_macro',
    'curbride_grass_keys',
    'curbride_house_window',
    'curbride_dilemma_backdrop',
    'staircase_landing_view',
    'staircase_bedroom_door',
    'staircase_kitchen_mom',
    'staircase_front_chain',
    'staircase_muddy_boots',
    'staircase_open_window',
    'staircase_dilemma_backdrop',
    'bathroom_door_frost',
    'bathroom_foyer_sis',
    'bathroom_hall_ots',
    'bathroom_under_door',
    'bathroom_empty_bag',
    'bathroom_deadbolt_macro',
    'bathroom_dilemma_backdrop',
    'basement_cellar_door',
    'basement_keyhole_face',
    'basement_patio_glass',
    'basement_kitchen_ots',
    'basement_breaker_macro',
    'basement_driveway_macro',
    'basement_patio_latch_macro',
    'basement_dilemma_backdrop',
    'garage_mudroom_door',
    'garage_window_face',
    'garage_snow_window',
    'garage_mudroom_ots',
    'garage_console_macro',
    'garage_snow_prints_macro',
    'garage_sash_pry_macro',
    'garage_dilemma_backdrop',
    'bm_nightstand_wake',
    'bm_monitor_handheld',
    'bm_nursery_window_ir',
    'bm_bed_wife_cu',
    'bm_lamp_switch_macro',
    'bm_lamp_kill_macro',
    'bm_hallway_ots',
    'bm_dilemma_backdrop'
  ]);

  const VALID_RENDER_MODES = ['dither8', '3d', '2d'];
  const STORY_DEFAULT_RENDER_MODE = {
    floor19: '2d',
    babymonitor241: '2d',
    garage118: '2d',
    basement312: '2d',
    bathroom155: '2d',
    staircase236: '2d',
    curbride1248: '2d',
    shift3am: '2d',
    frontdoor142: '2d',
    fittingroom6: '2d',
    carwashbay3: '2d',
    lockerbay14: '2d',
    flat4b: '2d',
    nightbus: 'dither8'
  };
  const STORY_DEFAULT_STALKER_LOOK = {
    floor19: 'uncanny',
    babymonitor241: 'classic',
    garage118: 'classic',
    basement312: 'classic',
    bathroom155: 'classic',
    staircase236: 'classic',
    curbride1248: 'classic',
    shift3am: 'classic',
    frontdoor142: 'classic',
    fittingroom6: 'classic',
    carwashbay3: 'uncanny',
    lockerbay14: 'classic',
    flat4b: 'classic',
    nightbus: 'classic'
  };

  const state = {
    activeStoryId: 'floor19',
    lastLoadedStoryId: null,
    rawJson: null,
    timeline: null,
    currentTime: 0,
    isPlaying: false,
    playRange: null, // [start, end]
    playWallStart: 0,
    playTimelineStart: 0,
    liveAudioCtx: null,
    rafId: null,
    voiceBuffers: new Map(), // beatId -> AudioBuffer
    voiceNames: new Map(),   // beatId -> filename
    voiceRawBytes: new Map(), // beatId -> ArrayBuffer (for ZIP export & cache)
    soundStemBuffers: new Map(), // stemId -> AudioBuffer (Director 08A beds + 08B foley)
    soundStemNames: new Map(),   // stemId -> filename
    soundStemRawBytes: new Map(), // stemId -> ArrayBuffer (for ZIP export & cache)
    muteSynthFallback: false,
    lockBuiltInRoulette: (() => {
      try { return localStorage.getItem('btl_lock_builtin_roulette') !== '0'; } catch (_) { return true; }
    })(),
    singleAuditionCtx: null,
    strictClipLock: false,
    showSafeZoneGuide: false,
    renderMode: '2d', // '2d' (Flat-Vector), 'dither8' (8-Bit Ditherpunk 3D), or '3d' (PSX/VHS)
    stalkerLook: 'classic', // 'classic' (v1.14 Sunken Jagged Maniac) or 'uncanny' (v1.24 Ugly/Unhuman Visitor)
    vhsScanlines: true,
    proMix: true,
    minimalHud: true,
    droneVolume: 0.28,
    sfxVolume: 0.85,
    voiceVolume: 1.0,
    isExporting: false,
    seriesExportCancelled: false,
    activeClipIdx: 0,
    activeBeatId: null,
    activeWsTab: 'voices'
  };

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('studioToast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  function getRenderModeShortLabel(mode) {
    if (mode === '2d') return '🎨 2D VECTOR';
    if (mode === '3d') return '🎮 3D PSX/VHS';
    return '💀 DITHERPUNK 3D';
  }

  function getStalkerLookLabel(look) {
    return look === 'uncanny' ? '👁 UNCANNY' : '😈 CLASSIC';
  }

  function applyStalkerLook(look, announce, persistForStory) {
    const valid = look === 'uncanny' ? 'uncanny' : 'classic';
    state.stalkerLook = valid;
    global.__HORROR_STALKER_LOOK__ = valid;
    if (persistForStory !== false) {
      try {
        const sid = state.activeStoryId || 'carwashbay3';
        localStorage.setItem(`behindTheLatch_stalkerLook_${sid}`, valid);
      } catch (_) {}
    }
    const sel = document.getElementById('selStalkerLook');
    if (sel && sel.value !== valid) sel.value = valid;
    if (global.HorrorThreeEngine) global.HorrorThreeEngine.resetCache();
    renderPreview();
    updateStageBadges();
    if (announce) {
      const desc = valid === 'uncanny'
        ? 'Uncanny Unhuman (ugly, asymmetric, dead-doll eyes & square teeth)'
        : 'Classic Maniac (sunken bloodshot eyes & wide jagged grin)';
      setStatus(`Stalker look switched to ${desc}.`, 0);
      showToast(`Stalker Look: ${valid === 'uncanny' ? 'Uncanny Unhuman' : 'Classic Maniac'}`);
    }
    return valid;
  }

  function updateStageBadges() {
    const story = getActiveStory();
    const totalEps = story && story.episodes ? story.episodes.length : 1;
    const epNum = state.timeline ? state.timeline.episodeNumber : 1;
    const partEl = document.getElementById('stagePartBadge');
    if (partEl) {
      const sLabel = story ? story.label : 'SERIES';
      partEl.innerHTML = `<span class="live-dot"></span>${sLabel} · PART ${epNum}/${totalEps}`;
    }
    const engEl = document.getElementById('stageEngineBadge');
    if (engEl) engEl.textContent = `${getRenderModeShortLabel(state.renderMode)} · ${getStalkerLookLabel(state.stalkerLook)}`;
    const voiceEl = document.getElementById('stageVoiceBadge');
    if (voiceEl && state.timeline) {
      const totalB = state.timeline.beats.length;
      let voiced = 0;
      state.timeline.beats.forEach(b => { if (state.voiceBuffers.has(b.beat.id)) voiced++; });
      voiceEl.textContent = `${voiced}/${totalB} VOICED`;
      voiceEl.className = 'stage-chip' + (voiced === totalB && totalB > 0 ? ' green' : '');
    }
    const sfxEl = document.getElementById('stageSfxBadge');
    if (sfxEl && state.timeline) {
      const sd = state.timeline.soundDesign;
      const beds = (sd && Array.isArray(sd.beds)) ? sd.beds : [];
      const cues = (sd && Array.isArray(sd.foleyCues)) ? sd.foleyCues : [];
      const totalStems = beds.length + cues.length;
      if (totalStems > 0) {
        let loaded = 0;
        beds.forEach(b => { if (state.soundStemBuffers.has(b.id)) loaded++; });
        cues.forEach(c => { if (state.soundStemBuffers.has(c.id)) loaded++; });
        sfxEl.style.display = 'inline-flex';
        sfxEl.textContent = `${loaded}/${totalStems} STEMS`;
        sfxEl.className = 'stage-chip' + (loaded === totalStems ? ' green' : '');
      } else {
        sfxEl.style.display = 'none';
      }
    }
  }

  function rebuildScrubTicks() {
    const wrap = document.getElementById('scrubTicks');
    if (!wrap || !state.timeline) return;
    wrap.innerHTML = '';
    const dur = state.timeline.totalDuration || 60;
    state.timeline.clipsMeta.forEach((cm, idx) => {
      if (idx === 0) return;
      const tick = document.createElement('span');
      tick.className = 'scrub-tick';
      tick.style.left = `${(cm.start / dur) * 100}%`;
      wrap.appendChild(tick);
    });
  }

  function getStoriesCatalog() {
    if (Array.isArray(global.__EMBEDDED_STORIES__) && global.__EMBEDDED_STORIES__.length) {
      return global.__EMBEDDED_STORIES__;
    }
    const legacy = global.__EMBEDDED_SERIES_EPISODES__ || [];
    return legacy.length ? [{ id: 'flat4b', label: 'FLAT 4B', subtitle: '7-Part Series (v2.0)', episodes: legacy }] : [];
  }

  function getActiveStory() {
    const stories = getStoriesCatalog();
    return stories.find(s => s.id === state.activeStoryId) || stories[0] || null;
  }

  function getExportPrefix() {
    const slug = (state.rawJson && state.rawJson.storyId) || state.activeStoryId || 'horror';
    return String(slug).replace(/[^a-z0-9_-]/gi, '').toLowerCase() || 'horror';
  }

  let previewCanvas = null;
  let previewCtx = null;

  function hasCountdownOverlay(beat) {
    if (!beat || !beat.overlay) return false;
    const arr = Array.isArray(beat.overlay) ? beat.overlay : [beat.overlay];
    return arr.some(o => o && o.type === 'dilemma_countdown');
  }

  function normalizeProjectJson(input) {
    if (!input || typeof input !== 'object') throw new Error('JSON must be an object.');
    if (Array.isArray(input.episodeBundle) && input.episodeBundle.length) {
      return {
        episodeTitle: input.episodeTitle || input.title || 'EPISODE',
        episodeNumber: input.episodeNumber || input.episodeBundle[0].episodeNumber || 1,
        schemaVersion: input.schemaVersion || input.episodeBundle[0].schemaVersion || '3.0',
        pacingMode: input.pacingMode || input.episodeBundle[0].pacingMode || null,
        captionMode: input.captionMode || input.episodeBundle[0].captionMode || null,
        endingType: input.endingType || input.episodeBundle[0].endingType || null,
        soundDesign: input.soundDesign || input.episodeBundle[0].soundDesign || null,
        clips: input.episodeBundle
      };
    }
    if (Array.isArray(input.beats)) {
      return {
        episodeTitle: input.clipTitle || input.title || 'SINGLE CLIP',
        episodeNumber: input.episodeNumber || 1,
        schemaVersion: input.schemaVersion || '3.0',
        pacingMode: input.pacingMode || null,
        captionMode: input.captionMode || null,
        endingType: input.endingType || null,
        soundDesign: input.soundDesign || null,
        clips: [input]
      };
    }
    throw new Error('JSON must contain either `episodeBundle: [...]` or `beats: [...]`.');
  }

  function buildTimeline(rawJson) {
    const norm = normalizeProjectJson(rawJson);
    const clipsMeta = [];
    const beatsFlat = [];
    let cursor = 0;

    norm.clips.forEach((clip, ci) => {
      const clipStart = cursor;
      const charMap = {};
      (clip.characters || []).forEach(c => { charMap[c.id] = c; });

      const isSnappy = (
        clip.pacingMode === 'snappy'
        || norm.pacingMode === 'snappy'
        || String(clip.schemaVersion || norm.schemaVersion || '').startsWith('4.')
      );

      let clipDur = 0;
      const clipBeats = [];
      (clip.beats || []).forEach((beat, bi) => {
        let dur = Number(beat.dur) || 3.0;
        // Never pitch-shift voices: always play at native 1.0x rate in all modes
        const audioPlaybackRate = 1.0;

        const vBuf = state.voiceBuffers.get(beat.id);
        if (vBuf && !state.strictClipLock) {
          if (isSnappy && !beat.dreadHold && !beat.wordless && !hasCountdownOverlay(beat)) {
            const gap = typeof beat.voiceGapSec === 'number' ? beat.voiceGapSec : 0.09;
            dur = Math.max(0.85, Number((vBuf.duration + gap).toFixed(2)));
          } else {
            // Legacy Auto-Fit: voice length + crisp 0.24s breathing gap
            dur = Math.max(Number(beat.dur) || 3.0, Number((vBuf.duration + 0.24).toFixed(2)));
          }
        }

        const item = {
          beat,
          clip,
          clipIndex: ci,
          beatIndex: bi,
          clipCharMap: charMap,
          dur,
          audioPlaybackRate,
          voiceDurSec: vBuf ? Math.min(dur, vBuf.duration) : null,
          globalStart: cursor,
          globalEnd: cursor + dur
        };
        beatsFlat.push(item);
        clipBeats.push(item);
        cursor += dur;
        clipDur += dur;
      });

      clipsMeta.push({
        clip,
        index: ci,
        start: clipStart,
        end: cursor,
        duration: clipDur,
        beats: clipBeats
      });
    });

    return {
      episodeTitle: norm.episodeTitle,
      episodeNumber: norm.episodeNumber,
      schemaVersion: norm.schemaVersion,
      pacingMode: norm.pacingMode,
      captionMode: norm.captionMode,
      endingType: norm.endingType,
      soundDesign: norm.soundDesign || null,
      clips: norm.clips,
      clipsMeta,
      beats: beatsFlat,
      totalDuration: Math.max(0.1, cursor)
    };
  }

  function findBeatAtTime(timeline, t) {
    const clamped = Math.max(0, Math.min(timeline.totalDuration - 0.0001, t));
    for (let i = 0; i < timeline.beats.length; i++) {
      const b = timeline.beats[i];
      if (clamped >= b.globalStart && clamped < b.globalEnd) return { item: b, index: i };
    }
    const lastIdx = timeline.beats.length - 1;
    return { item: timeline.beats[lastIdx], index: lastIdx };
  }

  // ---- PURE DETERMINISTIC FRAME RENDERER ----
  function renderFrameAt(ctx, globalTimeSec, opts) {
    const tl = state.timeline;
    if (!tl || !tl.beats.length) return;

    const t = Math.max(0, Math.min(tl.totalDuration, globalTimeSec));
    const { item, index } = findBeatAtTime(tl, t);
    const { beat, clip } = item;
    const clipMeta = tl.clipsMeta[item.clipIndex];
    const beatLocalT = Math.max(0, t - item.globalStart);
    const beatProgress = Math.max(0, Math.min(1, beatLocalT / Math.max(0.01, item.dur)));
    const clipLocalT = Math.max(0, t - clipMeta.start);
    const clipProgress = Math.max(0, Math.min(1, clipLocalT / Math.max(0.01, clipMeta.duration)));

    // Hard smash-cut to black on final 0.22s of a black_snap cliffhanger ending!
    const isFinalBeat = index === tl.beats.length - 1;
    if (isFinalBeat && clip.seamOut === 'black_snap' && (tl.totalDuration - t) <= 0.22) {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, W, H);
      if (beat && beat.overlay && !Array.isArray(beat.overlay) && beat.overlay.type === 'cliffhanger_cta' && global.HorrorPostHUD && global.HorrorPostHUD.drawContextualOverlay) {
        global.HorrorPostHUD.drawContextualOverlay(ctx, { beat, clip, beatProgress: 1.0, globalTime: t, blackSnap: true });
      }
      return;
    }

    // Optional v6.0 sequential sub-beat shots[] (1.5-2.2s visual cuts inside one spoken line)
    // or cyclic climax rapidCuts[] (default 0.48s per sub-cut)
    let activeBeat = beat;
    let renderBeatProgress = beatProgress;
    if (Array.isArray(beat.shots) && beat.shots.length > 0) {
      const sorted = beat.shots.slice().sort((a, b) => (Number(a && a.at) || 0) - (Number(b && b.at) || 0));
      let sIdx = 0;
      for (let i = 0; i < sorted.length; i++) {
        if (beatProgress >= (Number(sorted[i] && sorted[i].at) || 0)) sIdx = i;
      }
      const sub = sorted[sIdx] || {};
      const sStart = Math.max(0, Math.min(0.98, Number(sub.at) || 0));
      const nextSub = sIdx + 1 < sorted.length ? sorted[sIdx + 1] : null;
      const sEnd = nextSub ? Math.max(sStart + 0.02, Math.min(1.0, Number(nextSub.at) || 1.0)) : 1.0;
      renderBeatProgress = Math.max(0, Math.min(1, (beatProgress - sStart) / Math.max(0.02, sEnd - sStart)));
      let mergedOverlay = beat.overlay;
      if (sub.overlay !== undefined) {
        const baseArr = Array.isArray(beat.overlay) ? beat.overlay : (beat.overlay ? [beat.overlay] : []);
        const subArr = Array.isArray(sub.overlay) ? sub.overlay : (sub.overlay ? [sub.overlay] : []);
        mergedOverlay = baseArr.concat(subArr);
      }
      activeBeat = Object.assign({}, beat, {
        scene: sub.scene || beat.scene,
        cutaway2d: sub.cutaway2d !== undefined ? sub.cutaway2d : beat.cutaway2d,
        zoom: sub.zoom !== undefined ? sub.zoom : beat.zoom,
        pan: sub.pan !== undefined ? sub.pan : beat.pan,
        shake: sub.shake !== undefined ? sub.shake : beat.shake,
        flash: sub.flash !== undefined ? sub.flash : (sIdx === 0 ? beat.flash : false),
        rgbSplit: sub.rgbSplit !== undefined ? sub.rgbSplit : beat.rgbSplit,
        speakerTag: sub.speakerTag !== undefined ? sub.speakerTag : beat.speakerTag,
        overlay: mergedOverlay,
        hudCounters: sub.hudCounters !== undefined ? sub.hudCounters : beat.hudCounters,
        hudRightBadge: sub.hudRightBadge !== undefined ? sub.hudRightBadge : beat.hudRightBadge,
        sceneProps: sub.sceneProps ? Object.assign({}, beat.sceneProps || {}, sub.sceneProps) : beat.sceneProps
      });
    } else if (Array.isArray(beat.rapidCuts) && beat.rapidCuts.length > 0) {
      const segDurs = beat.rapidCuts.map(rc => Math.max(0.08, Number(rc && rc.durSec) || 0.48));
      const cycleDur = segDurs.reduce((a, b) => a + b, 0);
      let rem = beatLocalT % cycleDur;
      let subIdx = 0;
      for (let i = 0; i < segDurs.length; i++) {
        if (rem < segDurs[i] || i === segDurs.length - 1) {
          subIdx = i;
          break;
        }
        rem -= segDurs[i];
      }
      const sub = beat.rapidCuts[subIdx] || {};
      const segDur = segDurs[subIdx];
      renderBeatProgress = Math.max(0, Math.min(1, rem / segDur));
      activeBeat = Object.assign({}, beat, {
        scene: sub.scene || beat.scene,
        cutaway2d: sub.cutaway2d !== undefined ? sub.cutaway2d : beat.cutaway2d,
        zoom: sub.zoom !== undefined ? sub.zoom : beat.zoom,
        shake: sub.shake !== undefined ? sub.shake : beat.shake,
        flash: sub.flash !== undefined ? sub.flash : beat.flash,
        rgbSplit: sub.rgbSplit !== undefined ? sub.rgbSplit : beat.rgbSplit,
        sceneProps: sub.sceneProps ? Object.assign({}, beat.sceneProps || {}, sub.sceneProps) : beat.sceneProps
      });
    }

    // Camera Zoom, Pan & Deterministic Spring-Damped Shake
    const z0 = (activeBeat.zoom && activeBeat.zoom[0]) || 1.0;
    const z1 = (activeBeat.zoom && activeBeat.zoom[1]) || 1.08;
    const zoom = z0 + (z1 - z0) * global.HorrorScenes.easeOutCubic(renderBeatProgress);
    const panX = ((activeBeat.pan && activeBeat.pan[0]) || 0) * renderBeatProgress;
    const panY = ((activeBeat.pan && activeBeat.pan[1]) || 0) * renderBeatProgress;

    const rawShake = Number(activeBeat.shake) || 0;
    const shakeDecay = Math.exp(-renderBeatProgress * 2.4) * 0.7 + 0.3;
    const shakeAmt = rawShake * shakeDecay;
    const frameBucket = Math.floor(t * 30);
    const sx = global.HorrorPostHUD.deterministicNoise(frameBucket * 1.37 + 11) * shakeAmt;
    const sy = global.HorrorPostHUD.deterministicNoise(frameBucket * 2.91 + 47) * shakeAmt;

    // 1. Draw Scene (Hybrid Three.js 3D PSX/VHS default, 2D Flat-Vector toggle, or forced 2D cutaway!)
    const cRange = Array.isArray(clip.ceilingOffsetPx) ? clip.ceilingOffsetPx : [0, 0];
    const ceilPx = cRange[0] + (cRange[1] - cRange[0]) * clipProgress;

    const cutaway2dScene = (typeof activeBeat.cutaway2d === 'string' && activeBeat.cutaway2d.trim())
      ? activeBeat.cutaway2d.trim()
      : (CUTAWAY_2D_SCENES.has(activeBeat.scene) ? activeBeat.scene : null);
    const force2DCutaway = !!cutaway2dScene;

    ctx.save();
    ctx.fillStyle = clip.look?.bgHex || '#090d18';
    ctx.fillRect(0, 0, W, H);
    ctx.translate(W / 2 + sx + panX, H / 2 + sy + panY);
    const isSelfFramedShift = typeof activeBeat.scene === 'string' && activeBeat.scene.startsWith('shift_');
    const use3D = !force2DCutaway
      && (state.renderMode === 'dither8' || state.renderMode === '3d')
      && global.HorrorThreeEngine && global.HorrorThreeEngine.isAvailable();
    const effectiveZoom = isSelfFramedShift ? 1.0 : (use3D ? (1 + (zoom - 1) * 0.35) : zoom);
    ctx.scale(effectiveZoom, effectiveZoom);
    ctx.translate(-W / 2, -H / 2);

    let drew3D = false;
    if (use3D) {
      drew3D = global.HorrorThreeEngine.render3DFrame(ctx, activeBeat, clip, renderBeatProgress, t, ceilPx, {
        disableScanlines: !state.vhsScanlines,
        dither8: state.renderMode === 'dither8'
      });
    }
    if (!drew3D) {
      const sceneBeat = (cutaway2dScene && activeBeat.scene !== cutaway2dScene)
        ? Object.assign({}, activeBeat, { scene: cutaway2dScene })
        : activeBeat;
      global.HorrorScenes.drawScene(ctx, sceneBeat, clip, renderBeatProgress, t);
    }
    ctx.restore();

    // 2. Physical claustrophobia ceiling compression interpolated smoothly across clip
    global.HorrorPostHUD.drawClaustrophobiaFrame(ctx, drew3D ? ceilPx * 0.55 : ceilPx);

    // 3. Post-FX (vignette, chromatic edge/RGB split on heavy shake, crimson wash, procedural grain, flash decay)
    global.HorrorPostHUD.drawPostFx(ctx, activeBeat, clip, renderBeatProgress, t, rawShake);

    // 4. Seam flash transition at clip boundary if seamIn === 'flash_cut'
    if (clip.seamIn === 'flash_cut' && clipLocalT < 0.14) {
      const a = Math.pow(1 - clipLocalT / 0.14, 2) * 0.72;
      ctx.fillStyle = `rgba(255,255,255,${a})`;
      ctx.fillRect(0, 0, W, H);
    }

    // 5. Smooth interpolated BPM for live ECG pulse HUD
    const prevBeat = index > 0 ? tl.beats[index - 1].beat : null;
    const startBpm = prevBeat ? (prevBeat.pulse || clip.hudStart || 100) : (clip.hudStart || 98);
    const targetBpm = beat.pulse || startBpm;
    const liveBpm = startBpm + (targetBpm - startBpm) * beatProgress;

    // 6. Safe-Zone HUD & Voice-Synced Karaoke Captions (Safe-zone guide auto-disabled on export!)
    const captionProgress = item.voiceDurSec
      ? Math.max(0, Math.min(1, beatLocalT / Math.max(0.25, item.voiceDurSec)))
      : beatProgress;
    global.HorrorPostHUD.drawSafeZoneHudAndCaptions(ctx, {
      beat: activeBeat,
      clip,
      beatProgress,
      captionProgress,
      clipLocalTime: clipLocalT,
      globalTime: t,
      totalDuration: tl.totalDuration,
      liveBpm,
      minimalHud: state.minimalHud || clip.hudStyle === 'minimal',
      wordless: !!activeBeat.wordless,
      showSafeZoneGuide: !(opts && opts.exportMode) && state.showSafeZoneGuide
    });
  }

  // ---- LIVE PREVIEW PLAYBACK ----
  function stopPlayback() {
    state.isPlaying = false;
    if (state.rafId) cancelAnimationFrame(state.rafId);
    state.rafId = null;
    if (state.liveAudioCtx) {
      state.liveAudioCtx.close().catch(() => {});
      state.liveAudioCtx = null;
    }
    updateTransportUI();
  }

  function startPlayback(rangeStart, rangeEnd) {
    stopPlayback();
    const tl = state.timeline;
    if (!tl) return;
    const start = Math.max(0, Math.min(tl.totalDuration - 0.05, rangeStart));
    const end = Math.max(start + 0.1, Math.min(tl.totalDuration, rangeEnd));

    state.isPlaying = true;
    state.playRange = [start, end];
    state.playTimelineStart = start;
    state.currentTime = start;

    try {
      const actx = new (window.AudioContext || window.webkitAudioContext)();
      state.liveAudioCtx = actx;
      global.HorrorAudio.scheduleAudioSegment(actx, actx.destination, tl, start, end, state.voiceBuffers, {
        ctxStartOffset: actx.currentTime + 0.03,
        proMix: state.proMix,
        droneVolume: state.droneVolume,
        sfxVolume: state.sfxVolume,
        voiceVolume: state.voiceVolume,
        soundStemMap: state.soundStemBuffers,
        muteSynthFallback: state.muteSynthFallback,
        lockBuiltInRoulette: state.lockBuiltInRoulette
      });
    } catch (e) {
      console.warn('Live audio could not start:', e);
    }

    state.playWallStart = performance.now();
    updateTransportUI();

    function loop() {
      if (!state.isPlaying) return;
      const elapsed = (performance.now() - state.playWallStart) / 1000;
      const nextT = state.playTimelineStart + elapsed;
      if (nextT >= end) {
        state.currentTime = end - 0.01;
        renderPreview();
        stopPlayback();
        return;
      }
      state.currentTime = nextT;
      renderPreview();
      state.rafId = requestAnimationFrame(loop);
    }
    state.rafId = requestAnimationFrame(loop);
  }

  function renderPreview() {
    if (!previewCtx || !state.timeline) return;
    renderFrameAt(previewCtx, state.currentTime, { exportMode: false });

    const scrub = document.getElementById('scrubber');
    const timeReadout = document.getElementById('timeReadout');
    const beatReadout = document.getElementById('beatReadout');
    if (scrub) scrub.value = (state.currentTime / state.timeline.totalDuration) * 1000;
    const { item } = findBeatAtTime(state.timeline, state.currentTime);
    state.activeClipIdx = item.clipIndex;
    state.activeBeatId = item.beat.id;

    if (timeReadout) {
      timeReadout.textContent = `${state.currentTime.toFixed(2)}s / ${state.timeline.totalDuration.toFixed(1)}s`;
    }
    if (beatReadout) {
      const envTag = item.beat.cutaway2d
        ? `2D:${item.beat.cutaway2d}`
        : (item.beat.environment ? item.beat.environment.type : item.beat.scene);
      const actN = Array.isArray(item.beat.actions) ? item.beat.actions.length : 0;
      const cutN = Array.isArray(item.beat.rapidCuts) ? item.beat.rapidCuts.length : 0;
      beatReadout.textContent = `Clip ${item.clipIndex + 1}/${state.timeline.clips.length} · ${item.beat.id} (${envTag}${actN ? ` · ⚡${actN}` : ''}${cutN ? ` · 🎞${cutN}` : ''})`;
    }
    highlightActiveClipTab();
    document.querySelectorAll('.beat-row[data-beat-id]').forEach(el => {
      el.classList.toggle('playing-now', el.dataset.beatId === state.activeBeatId);
    });
  }

  function highlightActiveClipTab() {
    document.querySelectorAll('.clip-pill').forEach((el, idx) => {
      el.classList.toggle('active', idx === state.activeClipIdx);
    });
  }

  function updateTransportUI() {
    const playBtn = document.getElementById('btnPlayFull');
    const clipBtn = document.getElementById('btnPlayClip');
    if (playBtn) playBtn.textContent = state.isPlaying ? '⏹ Stop Preview' : '▶ Play Full 60s';
    if (clipBtn) clipBtn.textContent = state.isPlaying ? '⏹ Stop Clip' : '▶ Play 10s Clip';
  }

  function setStatus(msg, pct) {
    const lbl = document.getElementById('exportStatus');
    const bar = document.getElementById('progressFill');
    if (lbl) lbl.textContent = msg;
    if (bar && typeof pct === 'number') bar.style.width = `${Math.round(pct * 100)}%`;
  }

  // ---- AUDIO FILE DECODER & BULK AUTO-MAPPER ----
  async function decodeAudioArrayBuffer(arrayBuffer) {
    const tmpCtx = new (window.AudioContext || window.webkitAudioContext)();
    try {
      return await tmpCtx.decodeAudioData(arrayBuffer.slice(0));
    } finally {
      await tmpCtx.close().catch(() => {});
    }
  }

  async function attachBeatAudioBytes(beatId, filename, arrayBuffer, persistToCache) {
    const copy = arrayBuffer.slice(0);
    const buf = await decodeAudioArrayBuffer(copy);
    state.voiceBuffers.set(beatId, buf);
    state.voiceNames.set(beatId, filename);
    state.voiceRawBytes.set(beatId, copy);
    if (persistToCache && global.HorrorElevenLabs) {
      await global.HorrorElevenLabs.cachePutClip(state.activeStoryId, beatId, filename, copy);
    }
    state.timeline = buildTimeline(state.rawJson);
    rebuildBeatListUI();
    renderPreview();
    updateStageBadges();
    if (global.HorrorElevenLabs) global.HorrorElevenLabs.refreshUI();
    return buf;
  }

  function playSingleBeatVoice(beatId) {
    const buf = state.voiceBuffers.get(beatId);
    if (!buf) return;
    if (state.singleAuditionCtx) {
      state.singleAuditionCtx.close().catch(() => {});
      state.singleAuditionCtx = null;
    }
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      state.singleAuditionCtx = ctx;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(ctx.destination);
      src.onended = () => {
        if (state.singleAuditionCtx === ctx) {
          ctx.close().catch(() => {});
          state.singleAuditionCtx = null;
        }
      };
      src.start(0);
    } catch (e) {
      console.warn('Single-beat audition failed:', e);
    }
  }

  async function mapVoiceFiles(fileList) {
    if (!state.timeline) return;
    const files = Array.from(fileList || []);
    let matched = 0;

    for (const file of files) {
      const stem = file.name.replace(/\.[^.]+$/, '').toLowerCase();
      let targetBeat = state.timeline.beats.find(b => b.beat.id.toLowerCase() === stem);
      if (!targetBeat) {
        targetBeat = state.timeline.beats.find(b => stem.includes(b.beat.id.toLowerCase()));
      }
      if (!targetBeat) {
        // Fallback match like "b1" -> first matching beat ending with _b1
        targetBeat = state.timeline.beats.find(b => b.beat.id.toLowerCase().endsWith('_' + stem));
      }
      if (targetBeat) {
        const ab = await file.arrayBuffer();
        const buf = await decodeAudioArrayBuffer(ab);
        state.voiceBuffers.set(targetBeat.beat.id, buf);
        state.voiceNames.set(targetBeat.beat.id, file.name);
        state.voiceRawBytes.set(targetBeat.beat.id, ab.slice(0));
        if (global.HorrorElevenLabs) {
          await global.HorrorElevenLabs.cachePutClip(state.activeStoryId, targetBeat.beat.id, file.name, ab);
        }
        matched++;
      }
    }

    state.timeline = buildTimeline(state.rawJson);
    rebuildBeatListUI();
    renderPreview();
    if (global.HorrorElevenLabs) global.HorrorElevenLabs.refreshUI();
    setStatus(`Mapped ${matched}/${files.length} voiceover file(s) automatically (saved in browser cache).`, 0);
  }

  async function assignSingleBeatAudio(beatId, file) {
    const ab = await file.arrayBuffer();
    const buf = await attachBeatAudioBytes(beatId, file.name, ab, true);
    setStatus(`Attached ${file.name} (${buf.duration.toFixed(2)}s) to ${beatId}.`, 0);
  }

  // ---- v8.0 REAL AMBIENCE & FOLEY STEM HELPERS (DIRECTORS 08A + 08B) ----
  function getActiveSoundStemDefs() {
    const sd = state.timeline && state.timeline.soundDesign;
    const beds = (sd && Array.isArray(sd.beds)) ? sd.beds : [];
    const foleyCues = (sd && Array.isArray(sd.foleyCues)) ? sd.foleyCues : [];
    return { beds, foleyCues, all: beds.concat(foleyCues) };
  }

  async function attachSoundStemBytes(stemId, filename, arrayBuffer, persistToCache) {
    const copy = arrayBuffer.slice(0);
    const buf = await decodeAudioArrayBuffer(copy);
    state.soundStemBuffers.set(stemId, buf);
    state.soundStemNames.set(stemId, filename);
    state.soundStemRawBytes.set(stemId, copy);
    if (persistToCache && global.HorrorElevenLabs && global.HorrorElevenLabs.cachePutSoundStem) {
      await global.HorrorElevenLabs.cachePutSoundStem(state.activeStoryId, stemId, filename, copy);
    }
    updateStageBadges();
    if (global.HorrorElevenLabs) global.HorrorElevenLabs.refreshUI();
    return buf;
  }

  async function clearSoundStem(stemId, deleteFromCache) {
    state.soundStemBuffers.delete(stemId);
    state.soundStemNames.delete(stemId);
    state.soundStemRawBytes.delete(stemId);
    if (deleteFromCache && global.HorrorElevenLabs && global.HorrorElevenLabs.cacheDeleteSoundStem) {
      await global.HorrorElevenLabs.cacheDeleteSoundStem(state.activeStoryId, stemId);
    }
    updateStageBadges();
    if (global.HorrorElevenLabs) global.HorrorElevenLabs.refreshUI();
  }

  function playSingleSoundStem(stemId) {
    const buf = state.soundStemBuffers.get(stemId);
    if (!buf) return;
    if (state.singleAuditionCtx) {
      state.singleAuditionCtx.close().catch(() => {});
      state.singleAuditionCtx = null;
    }
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      state.singleAuditionCtx = ctx;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(ctx.destination);
      src.onended = () => {
        if (state.singleAuditionCtx === ctx) {
          ctx.close().catch(() => {});
          state.singleAuditionCtx = null;
        }
      };
      src.start(0);
    } catch (e) {
      console.warn('Sound stem audition failed:', e);
    }
  }

  function playBuiltInSfx(sfx, durSec, gainVal) {
    if (!sfx || !global.HorrorAudio || !global.HorrorAudio.playBuiltInSfxPreview) return;
    if (state.singleAuditionCtx) {
      state.singleAuditionCtx.close().catch(() => {});
      state.singleAuditionCtx = null;
    }
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      state.singleAuditionCtx = ctx;
      const totalSec = global.HorrorAudio.playBuiltInSfxPreview(ctx, sfx, durSec, gainVal);
      setTimeout(() => {
        if (state.singleAuditionCtx === ctx) {
          ctx.close().catch(() => {});
          state.singleAuditionCtx = null;
        }
      }, Math.ceil((totalSec + 0.2) * 1000));
    } catch (e) {
      console.warn('Built-in SFX audition failed:', e);
    }
  }

  async function assignSingleSoundStem(stemId, file) {
    const ab = await file.arrayBuffer();
    const buf = await attachSoundStemBytes(stemId, file.name, ab, true);
    setStatus(`Attached real stem ${file.name} (${buf.duration.toFixed(2)}s) to ${stemId}.`, 0);
  }

  async function mapSoundStemFiles(fileList) {
    if (!state.timeline) return;
    const { all } = getActiveSoundStemDefs();
    if (!all.length) {
      setStatus('This episode has no Director 08A/08B soundDesign stems defined.', 0);
      return;
    }
    const files = Array.from(fileList || []);
    let matched = 0;
    for (const file of files) {
      const cleanStem = file.name.replace(/\.[^.]+$/, '').toLowerCase();
      let target = all.find(d => d && d.id && d.id.toLowerCase() === cleanStem);
      if (!target) {
        target = all.find(d => d && d.id && cleanStem.includes(d.id.toLowerCase()));
      }
      if (!target) {
        target = all.find(d => d && d.id && d.id.toLowerCase().includes(cleanStem));
      }
      if (target) {
        const ab = await file.arrayBuffer();
        await attachSoundStemBytes(target.id, file.name, ab, true);
        matched++;
      }
    }
    setStatus(`Mapped ${matched}/${files.length} ambience/foley stem file(s) automatically (saved in browser cache).`, 0);
  }

  // ---- UI BUILDERS ----
  function rebuildClipTabsUI() {
    const wrap = document.getElementById('clipTabs');
    if (!wrap || !state.timeline) return;
    wrap.innerHTML = '';
    state.timeline.clipsMeta.forEach((cm, idx) => {
      const btn = document.createElement('button');
      btn.className = 'clip-pill' + (idx === state.activeClipIdx ? ' active' : '');
      btn.innerHTML = `<strong>C${idx + 1}</strong> <span>${cm.clip.clipTitle || `${cm.duration.toFixed(0)}s`}</span>`;
      btn.onclick = () => {
        stopPlayback();
        state.activeClipIdx = idx;
        state.currentTime = cm.start + 0.05;
        renderPreview();
      };
      wrap.appendChild(btn);
    });
  }

  function rebuildBeatListUI() {
    const wrap = document.getElementById('beatList');
    if (!wrap || !state.timeline) return;
    wrap.innerHTML = '';

    state.timeline.beats.forEach(item => {
      const row = document.createElement('div');
      row.className = 'beat-row' + (item.beat.id === state.activeBeatId ? ' playing-now' : '');
      row.dataset.beatId = item.beat.id;
      const mappedName = state.voiceNames.get(item.beat.id);
      const badge = mappedName
        ? `<span class="audio-ok">🔊 ${mappedName} · 🎯 Synced (${item.voiceDurSec ? item.voiceDurSec.toFixed(2) + 's' : ''})</span>`
        : `<span class="audio-none">No voice MP3</span>`;

      const sceneLbl = item.beat.environment ? `${item.beat.environment.type}/${item.beat.cameraMove || 'cam'}` : item.beat.scene;
      const actCount = Array.isArray(item.beat.actions) ? item.beat.actions.length : 0;
      const cutBadge = item.beat.cutaway
        ? ` · ✂ ${item.beat.cutaway.type}`
        : (item.beat.cutaway2d ? ` · 📐 2D:${item.beat.cutaway2d}` : '');
      const rapidBadge = (Array.isArray(item.beat.rapidCuts) && item.beat.rapidCuts.length)
        ? ` · 🎞 ${item.beat.rapidCuts.length} cuts`
        : '';
      const wordlessBadge = item.beat.wordless ? ' · 🔇 wordless' : '';
      const kineticBadge = actCount ? ` · ⚡${actCount} act` : '';

      const hearBtn = mappedName
        ? `<button class="mini-btn hear-beat-btn" title="Listen to this beat voiceover">▶ Hear</button>`
        : '';

      row.innerHTML = `
        <div class="beat-top">
          <button class="beat-jump" data-t="${item.globalStart}">${item.beat.id}</button>
          <span class="beat-meta">${item.dur.toFixed(1)}s · ${sceneLbl}${kineticBadge}${cutBadge}${rapidBadge}${wordlessBadge} · ${item.beat.sfx}</span>
        </div>
        <div class="beat-text">${item.beat.text || (item.beat.wordless ? '[WORDLESS CLIMAX]' : '')}</div>
        <div class="beat-actions">
          ${badge}
          <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;">
            ${hearBtn}
            <button class="mini-btn gen-beat-btn" title="Generate just this 1 line with ElevenLabs">🎙 Gen</button>
            <label class="mini-btn">Upload MP3<input type="file" accept="audio/*" style="display:none"></label>
            <button class="mini-btn export-beat-btn">Export Beat</button>
          </div>
        </div>
      `;

      row.querySelector('.beat-jump').onclick = () => {
        stopPlayback();
        state.currentTime = item.globalStart + 0.08;
        renderPreview();
      };

      const hearEl = row.querySelector('.hear-beat-btn');
      if (hearEl) hearEl.onclick = () => playSingleBeatVoice(item.beat.id);

      const genEl = row.querySelector('.gen-beat-btn');
      if (genEl) {
        genEl.onclick = () => {
          if (global.HorrorElevenLabs) global.HorrorElevenLabs.generateSingleBeat(item.beat.id);
        };
      }

      const fileInput = row.querySelector('input[type="file"]');
      fileInput.onchange = async (e) => {
        if (e.target.files && e.target.files[0]) {
          await assignSingleBeatAudio(item.beat.id, e.target.files[0]);
        }
      };

      row.querySelector('.export-beat-btn').onclick = async () => {
        if (state.isExporting) return;
        await runExport(item.globalStart, item.globalEnd, `${getExportPrefix()}_${item.beat.id}`);
      };

      wrap.appendChild(row);
    });
  }

  async function runExport(startSec, endSec, filename, progressMapper) {
    if (!state.timeline || state.isExporting) return null;
    stopPlayback();
    state.isExporting = true;
    try {
      return await global.HorrorExporter.exportSegment({
        timeline: state.timeline,
        startSec,
        endSec,
        filename,
        renderFrameAt,
        voiceMap: state.voiceBuffers,
        audioOpts: {
          proMix: state.proMix,
          droneVolume: state.droneVolume,
          sfxVolume: state.sfxVolume,
          voiceVolume: state.voiceVolume,
          soundStemMap: state.soundStemBuffers,
          muteSynthFallback: state.muteSynthFallback,
          lockBuiltInRoulette: state.lockBuiltInRoulette
        },
        onProgress: (p, txt) => {
          if (typeof progressMapper === 'function') progressMapper(p, txt);
          else setStatus(txt, p);
        }
      });
    } catch (err) {
      console.error(err);
      setStatus(`Export error: ${err.message}`, 0);
      return null;
    } finally {
      state.isExporting = false;
    }
  }

  async function exportAllSeriesParts() {
    const story = getActiveStory();
    const episodes = (story && story.episodes) || [];
    if (!episodes.length || state.isExporting) return null;

    stopPlayback();
    state.seriesExportCancelled = false;

    const savedEpNum = state.timeline ? state.timeline.episodeNumber : episodes[0].episodeNumber;
    const allBtn = document.getElementById('btnExportAllParts');
    const cancelBtn = document.getElementById('btnCancelSeriesExport');
    if (allBtn) allBtn.disabled = true;
    if (cancelBtn) cancelBtn.style.display = 'inline-flex';

    const exported = [];
    const total = episodes.length;
    try {
      for (let i = 0; i < total; i++) {
        if (state.seriesExportCancelled) break;
        const ep = episodes[i];
        const epNum = ep.episodeNumber || (i + 1);
        setStatus(`Series Export (${i + 1}/${total}): Loading ${story.label} Part ${epNum} & restoring cached voices/stems...`, i / total);
        loadProjectJSON(ep, { skipAsyncRestore: true });
        if (global.HorrorElevenLabs) {
          if (global.HorrorElevenLabs.restoreEpisodeCache) {
            await global.HorrorElevenLabs.restoreEpisodeCache(state.activeStoryId, state.timeline);
          }
          if (global.HorrorElevenLabs.restoreSoundStemsCache) {
            await global.HorrorElevenLabs.restoreSoundStemsCache(state.activeStoryId, state.timeline);
          }
        }
        updateStageBadges();
        if (state.seriesExportCancelled) break;

        const outName = `${getExportPrefix()}_ep${epNum}_full_60s`;
        const res = await runExport(0, state.timeline.totalDuration, outName, (p, txt) => {
          const overall = (i + p) / total;
          setStatus(`Series Export · Part ${i + 1}/${total} (${ep.episodeTitle || 'EP ' + epNum}): ${txt}`, overall);
        });
        if (res) exported.push(res.filename);
        if (i < total - 1 && !state.seriesExportCancelled) {
          await new Promise(r => setTimeout(r, 600));
        }
      }

      // Restore user's originally open episode cleanly
      const origEp = episodes.find(e => e.episodeNumber === savedEpNum) || episodes[0];
      if (origEp) loadProjectJSON(origEp);

      if (state.seriesExportCancelled) {
        const msg = `⏹ Cancelled series export after ${exported.length}/${total} part(s).`;
        setStatus(msg, exported.length / total);
        showToast(msg);
      } else {
        const msg = `✅ Downloaded all ${exported.length}/${total} part(s) of ${story.label}!`;
        setStatus(msg, 1);
        showToast(msg);
      }
      return { storyId: story.id, total, exported, cancelled: state.seriesExportCancelled };
    } finally {
      if (allBtn) allBtn.disabled = false;
      if (cancelBtn) cancelBtn.style.display = 'none';
      state.seriesExportCancelled = false;
    }
  }

  function downloadVoiceSheet() {
    if (!state.timeline) return;
    const rows = state.timeline.beats.map(item => {
      const ch = item.clipCharMap[item.beat.speakerCharacterId] || {};
      return {
        beatId: item.beat.id,
        filename: `${item.beat.id}.mp3`,
        clipIndex: item.clipIndex + 1,
        targetDurSec: item.dur,
        speaker: ch.name || 'NARRATOR',
        voiceFilter: ch.voiceFilter || 'clean',
        elevenLabsPersona: ch.elevenLabsPersona || '',
        text: item.beat.text || ''
      };
    });
    const blob = new Blob([JSON.stringify(rows, null, 2)], { type: 'application/json' });
    global.HorrorExporter.downloadBlob(blob, `${getExportPrefix()}_ep${state.timeline.episodeNumber}_elevenlabs_lines.json`);
    setStatus('Downloaded ElevenLabs batch voiceover sheet JSON.', 0);
  }

  function closeSeriesDropdown() {
    const picker = document.getElementById('seriesPicker');
    const trigger = document.getElementById('seriesPickerBtn');
    if (picker) picker.classList.remove('open');
    if (trigger) trigger.setAttribute('aria-expanded', 'false');
  }

  function rebuildStoryTabsUI() {
    const wrap = document.getElementById('storyTabs');
    const stories = getStoriesCatalog();
    if (!wrap || !stories.length) return;
    wrap.innerHTML = '';

    const active = getActiveStory();
    const totalEpsAll = stories.reduce((acc, s) => acc + ((s.episodes && s.episodes.length) || 0), 0);
    const sumEl = document.getElementById('seriesSummaryMeta');
    if (sumEl) sumEl.textContent = `${stories.length} Series · ${totalEpsAll} Total Parts`;
    const menuCnt = document.getElementById('seriesMenuCount');
    if (menuCnt) menuCnt.textContent = `${stories.length} Series Available`;

    // Update Series Dropdown Trigger Button & "Download All Parts" Button label dynamically!
    if (active) {
      const nParts = (active.episodes && active.episodes.length) || 1;
      const prefMode = (active.episodes && active.episodes[0] && active.episodes[0].preferredRenderMode)
        || STORY_DEFAULT_RENDER_MODE[active.id] || '2d';
      const nameEl = document.getElementById('seriesPickerName');
      const partsEl = document.getElementById('seriesPickerParts');
      const modeEl = document.getElementById('seriesPickerMode');
      if (nameEl) nameEl.textContent = active.label;
      if (partsEl) partsEl.textContent = `${nParts} ${nParts === 1 ? 'PART' : 'PARTS'}`;
      if (modeEl) modeEl.textContent = getRenderModeShortLabel(prefMode);

      const dlAllBtn = document.getElementById('btnExportAllParts');
      if (dlAllBtn) {
        dlAllBtn.textContent = nParts > 1
          ? `⬇ Download All ${nParts} Parts (.mp4)`
          : `⬇ Download Series (1 Part .mp4)`;
      }
    }

    // Populate Multi-Box Pick Cards inside the Dropdown Menu
    stories.forEach(st => {
      const isAct = st.id === state.activeStoryId;
      const nParts = (st.episodes && st.episodes.length) || 1;
      const prefMode = (st.episodes && st.episodes[0] && st.episodes[0].preferredRenderMode)
        || STORY_DEFAULT_RENDER_MODE[st.id] || '2d';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'series-box' + (isAct ? ' active' : '');
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', isAct ? 'true' : 'false');
      btn.innerHTML = `
        <div class="series-box-top">
          <strong>${st.label}</strong>
          ${isAct ? '<span class="active-check">✓ ACTIVE</span>' : ''}
        </div>
        <div class="series-box-sub">${st.subtitle || ''}</div>
        <div class="series-box-foot">
          <span class="meta-tag parts">${nParts} ${nParts === 1 ? 'PART' : 'PARTS'}</span>
          <span class="meta-tag mode">${getRenderModeShortLabel(prefMode)}</span>
        </div>
      `;
      btn.onclick = () => {
        closeSeriesDropdown();
        state.activeStoryId = st.id;
        if (st.episodes && st.episodes.length) {
          loadProjectJSON(st.episodes[0]);
          showToast(`Switched series → ${st.label} (${nParts} ${nParts === 1 ? 'part' : 'parts'})`);
        }
      };
      wrap.appendChild(btn);
    });
  }

  function rebuildEpisodeTabsUI() {
    const wrap = document.getElementById('episodeTabs');
    const story = getActiveStory();
    const list = (story && story.episodes) || global.__EMBEDDED_SERIES_EPISODES__ || [];
    if (!wrap || !list.length) return;
    wrap.innerHTML = '';
    wrap.style.gridTemplateColumns = `repeat(${Math.min(7, Math.max(1, list.length))}, minmax(0, 1fr))`;
    const activeEp = state.timeline ? state.timeline.episodeNumber : 1;
    list.forEach(ep => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ep-pill' + (ep.episodeNumber === activeEp ? ' active' : '');
      const label = ep.episodeNumber === 7 && list.length === 7 ? 'PART 7 ★' : `PART ${ep.episodeNumber}`;
      const shortTitle = (ep.episodeTitle || '').replace(/^.*?(?:PART\s*\d+|EPISODE\s*\d+)\s*[:—-]\s*/i, '').trim() || ep.episodeTitle || '';
      btn.title = `${label}: ${ep.episodeTitle || ''}`;
      btn.innerHTML = `<strong>${label}</strong><span>${shortTitle.slice(0, 26)}</span>`;
      btn.onclick = () => loadProjectJSON(ep);
      wrap.appendChild(btn);
    });
  }

  function loadProjectJSON(obj, opts) {
    stopPlayback();
    state.rawJson = obj;
    const nextStoryId = (obj && obj.storyId) || state.activeStoryId || 'unknown';
    const isStoryChange = !state.lastLoadedStoryId || nextStoryId !== state.lastLoadedStoryId;
    if (obj && obj.storyId) state.activeStoryId = obj.storyId;
    if (isStoryChange) {
      const preferred = (obj && VALID_RENDER_MODES.includes(obj.preferredRenderMode))
        ? obj.preferredRenderMode
        : STORY_DEFAULT_RENDER_MODE[nextStoryId];
      if (preferred) {
        state.renderMode = preferred;
        const sel = document.getElementById('selRenderMode');
        if (sel) sel.value = state.renderMode;
      }
      // Smart per-story Stalker Look default (honors saved per-story user pick, else story/character default)
      let savedStoryLook = null;
      try {
        const stored = localStorage.getItem(`behindTheLatch_stalkerLook_${nextStoryId}`);
        if (stored === 'uncanny' || stored === 'classic') savedStoryLook = stored;
      } catch (_) {}
      const jsonCharLook = (() => {
        if (obj && (obj.preferredStalkerLook === 'uncanny' || obj.preferredStalkerLook === 'classic')) return obj.preferredStalkerLook;
        const firstClip = (obj && Array.isArray(obj.episodeBundle) && obj.episodeBundle[0]) || obj;
        const antag = firstClip && Array.isArray(firstClip.characters)
          ? firstClip.characters.find(c => c && c.role === 'antagonist' && c.appearance && c.appearance.stalkerLook)
          : null;
        return antag ? antag.appearance.stalkerLook : null;
      })();
      const resolvedLook = savedStoryLook || jsonCharLook || STORY_DEFAULT_STALKER_LOOK[nextStoryId] || 'classic';
      state.stalkerLook = resolvedLook === 'uncanny' ? 'uncanny' : 'classic';
      global.__HORROR_STALKER_LOOK__ = state.stalkerLook;
      const selLook = document.getElementById('selStalkerLook');
      if (selLook) selLook.value = state.stalkerLook;
    }
    state.lastLoadedStoryId = nextStoryId;
    if (global.HorrorThreeEngine) global.HorrorThreeEngine.resetCache();
    state.timeline = buildTimeline(obj);
    state.currentTime = 0;
    state.activeClipIdx = 0;
    const editor = document.getElementById('jsonEditor');
    if (editor) editor.value = JSON.stringify(obj, null, 2);
    const story = getActiveStory();
    const totalEps = story && story.episodes ? story.episodes.length : 1;
    const isStandalone = totalEps === 1 && (
      String(state.timeline.schemaVersion || '').startsWith('4.')
      || Boolean(state.timeline.endingType)
    );
    const titleEl = document.getElementById('projectTitle');
    if (titleEl) {
      titleEl.textContent = isStandalone
        ? `STANDALONE · ${state.timeline.episodeTitle} (${state.timeline.totalDuration.toFixed(1)}s)`
        : `PART ${state.timeline.episodeNumber}/${totalEps}: ${state.timeline.episodeTitle} (${state.timeline.clips.length} Clips · ${state.timeline.totalDuration.toFixed(1)}s)`;
    }
    rebuildStoryTabsUI();
    rebuildEpisodeTabsUI();
    rebuildClipTabsUI();
    rebuildScrubTicks();
    rebuildBeatListUI();
    renderPreview();
    updateStageBadges();
    if (global.HorrorElevenLabs) {
      global.HorrorElevenLabs.refreshUI();
      if (!(opts && opts.skipAsyncRestore)) {
        Promise.all([
          Promise.resolve(global.HorrorElevenLabs.restoreEpisodeCache(state.activeStoryId, state.timeline)),
          global.HorrorElevenLabs.restoreSoundStemsCache
            ? Promise.resolve(global.HorrorElevenLabs.restoreSoundStemsCache(state.activeStoryId, state.timeline))
            : Promise.resolve(0)
        ])
          .then(() => updateStageBadges())
          .catch(() => {});
      }
    }
    const qaSum = document.getElementById('qaSummary');
    const qaList = document.getElementById('qaFindingsList');
    if (qaSum) { qaSum.className = 'qa-summary'; qaSum.textContent = 'Click "Scan Full 60s Episode" to detect clipping, alignment, dark frames, or cropped faces — or export PNG Critic Contact Sheets.'; }
    if (qaList) qaList.innerHTML = '';
    setStatus(
      isStandalone
        ? `Loaded ${story ? story.label : 'Story'} (STANDALONE · ${state.timeline.beats.length} beats, ${state.timeline.totalDuration.toFixed(1)}s). Ready.`
        : `Loaded ${story ? story.label : 'Story'} Part ${state.timeline.episodeNumber}/${totalEps}: ${state.timeline.clips.length} clips (${state.timeline.beats.length} beats, ${state.timeline.totalDuration.toFixed(1)}s). Ready.`,
      0
    );
  }

  function runAutoQAUI() {
    if (!state.timeline || !global.HorrorAutoQA) return null;
    stopPlayback();
    const sumEl = document.getElementById('qaSummary');
    const listEl = document.getElementById('qaFindingsList');
    if (sumEl) { sumEl.className = 'qa-summary'; sumEl.textContent = 'Scanning all beats & 3D bounding boxes...'; }
    if (listEl) listEl.innerHTML = '';

    const savedTime = state.currentTime;
    const report = global.HorrorAutoQA.scanEpisode(state.timeline, renderFrameAt);
    state.currentTime = savedTime;
    renderPreview();

    if (sumEl) {
      sumEl.className = 'qa-summary ' + (report.passed ? 'pass' : 'fail');
      sumEl.textContent = report.passed
        ? `✅ PASS — Scanned ${report.beatsScanned} beats (${report.framesScanned} frames): 0 errors, ${report.warningCount} warning(s).`
        : `⚠ ${report.errorCount} ERROR(S), ${report.warningCount} WARNING(S) across ${report.framesScanned} frames — click any item to inspect!`;
    }
    if (listEl) {
      report.findings.forEach(f => {
        const row = document.createElement('div');
        row.className = 'qa-item' + (f.severity === 'WARN' ? ' warn' : '');
        row.innerHTML = `
          <div class="qa-item-top">
            <strong style="color:${f.severity === 'ERROR' ? '#fca5a5' : '#fde047'}">[${f.severity}] ${f.code} · ${f.beatId}</strong>
            <button class="beat-jump">Jump t=${f.timeSec.toFixed(2)}s</button>
          </div>
          <div>${f.message}</div>
          <div class="qa-fix">Fix: ${f.suggestion}</div>
        `;
        row.querySelector('.beat-jump').onclick = () => {
          stopPlayback();
          state.currentTime = f.timeSec;
          renderPreview();
        };
        listEl.appendChild(row);
      });
    }
    setStatus(`Auto-QA finished: ${report.errorCount} error(s), ${report.warningCount} warning(s) across ${report.framesScanned} frames.`, 0);
    return report;
  }

  function bindUI() {
    previewCanvas = document.getElementById('stageCanvas');
    previewCanvas.width = W;
    previewCanvas.height = H;
    previewCtx = previewCanvas.getContext('2d', { alpha: false });

    document.getElementById('btnPlayFull').onclick = () => {
      if (state.isPlaying) stopPlayback();
      else startPlayback(0, state.timeline.totalDuration);
    };

    document.getElementById('btnPlayClip').onclick = () => {
      if (state.isPlaying) { stopPlayback(); return; }
      const cm = state.timeline.clipsMeta[state.activeClipIdx];
      if (cm) startPlayback(cm.start, cm.end);
    };

    document.getElementById('btnExportFull').onclick = async () => {
      await runExport(0, state.timeline.totalDuration, `${getExportPrefix()}_ep${state.timeline.episodeNumber}_full_60s`);
    };

    const allPartsBtn = document.getElementById('btnExportAllParts');
    if (allPartsBtn) {
      allPartsBtn.onclick = async () => {
        await exportAllSeriesParts();
      };
    }

    const cancelSeriesBtn = document.getElementById('btnCancelSeriesExport');
    if (cancelSeriesBtn) {
      cancelSeriesBtn.onclick = () => {
        state.seriesExportCancelled = true;
        setStatus('Cancelling after current part finishes...', 0);
      };
    }

    // Series Multi-Box Dropdown Picker Toggle + Outside Click / Escape Close
    const picker = document.getElementById('seriesPicker');
    const pickerBtn = document.getElementById('seriesPickerBtn');
    if (picker && pickerBtn) {
      pickerBtn.onclick = (e) => {
        e.stopPropagation();
        const willOpen = !picker.classList.contains('open');
        picker.classList.toggle('open', willOpen);
        pickerBtn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      };
      document.addEventListener('click', (e) => {
        if (!picker.contains(e.target)) closeSeriesDropdown();
      });
    }

    // Prev / Next Episode Part arrows
    function stepEpisode(delta) {
      const story = getActiveStory();
      const list = (story && story.episodes) || [];
      if (list.length <= 1 || !state.timeline) return;
      const curIdx = list.findIndex(e => e.episodeNumber === state.timeline.episodeNumber);
      const nextIdx = (curIdx + delta + list.length) % list.length;
      loadProjectJSON(list[nextIdx]);
    }
    const prevEpBtn = document.getElementById('btnPrevEp');
    const nextEpBtn = document.getElementById('btnNextEp');
    if (prevEpBtn) prevEpBtn.onclick = () => stepEpisode(-1);
    if (nextEpBtn) nextEpBtn.onclick = () => stepEpisode(1);

    // Studio Workspace Tabs (Voices & Beats | Auto-QA & Critic | Storyboard JSON)
    document.querySelectorAll('.ws-tab').forEach(tabBtn => {
      tabBtn.onclick = () => {
        const target = tabBtn.dataset.tab;
        state.activeWsTab = target;
        document.querySelectorAll('.ws-tab').forEach(b => b.classList.toggle('active', b === tabBtn));
        document.querySelectorAll('.ws-panel').forEach(p => p.classList.toggle('active', p.id === `wsPanel-${target}`));
      };
    });

    // Click Canvas to Play / Pause
    previewCanvas.onclick = () => {
      if (state.isPlaying) stopPlayback();
      else startPlayback(state.currentTime >= state.timeline.totalDuration - 0.1 ? 0 : state.currentTime, state.timeline.totalDuration);
    };

    // Global Creator Keyboard Shortcuts (ignored inside inputs/textareas/selects)
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { closeSeriesDropdown(); return; }
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (!state.timeline) return;
      if (e.code === 'Space') {
        e.preventDefault();
        if (state.isPlaying) stopPlayback();
        else startPlayback(state.currentTime >= state.timeline.totalDuration - 0.1 ? 0 : state.currentTime, state.timeline.totalDuration);
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        stopPlayback();
        const dir = e.key === 'ArrowRight' ? 1 : -1;
        if (e.shiftKey) {
          const { index } = findBeatAtTime(state.timeline, state.currentTime);
          const nextBeat = state.timeline.beats[Math.max(0, Math.min(state.timeline.beats.length - 1, index + dir))];
          if (nextBeat) state.currentTime = nextBeat.globalStart + 0.05;
        } else {
          state.currentTime = Math.max(0, Math.min(state.timeline.totalDuration - 0.02, state.currentTime + dir * 1.0));
        }
        renderPreview();
      } else if (e.key === '[') {
        stepEpisode(-1);
      } else if (e.key === ']') {
        stepEpisode(1);
      }
    });

    document.getElementById('btnExportClip').onclick = async () => {
      const cm = state.timeline.clipsMeta[state.activeClipIdx];
      if (cm) await runExport(cm.start, cm.end, `${getExportPrefix()}_ep${state.timeline.episodeNumber}_clip${cm.index + 1}`);
    };

    document.getElementById('btnBatchClips').onclick = async () => {
      if (state.isExporting) return;
      for (let i = 0; i < state.timeline.clipsMeta.length; i++) {
        const cm = state.timeline.clipsMeta[i];
        setStatus(`Batch exporting Clip ${i + 1}/${state.timeline.clipsMeta.length}...`, i / state.timeline.clipsMeta.length);
        await runExport(cm.start, cm.end, `${getExportPrefix()}_ep${state.timeline.episodeNumber}_clip${i + 1}`);
        await new Promise(r => setTimeout(r, 350));
      }
      setStatus(`Batch complete: exported all ${state.timeline.clipsMeta.length} clips!`, 1);
    };

    document.getElementById('btnExportPng').onclick = () => {
      const fname = `${getExportPrefix()}_ep${state.timeline.episodeNumber}_t${state.currentTime.toFixed(1)}.png`;
      global.HorrorExporter.exportFramePng(renderFrameAt, state.currentTime, fname);
      showToast(`📷 Saved ${fname}`);
    };

    const qaBtn = document.getElementById('btnRunAutoQA');
    if (qaBtn) qaBtn.onclick = () => runAutoQAUI();

    const criticSheetsBtn = document.getElementById('btnExportCriticSheets');
    if (criticSheetsBtn) {
      criticSheetsBtn.onclick = async () => {
        if (!state.timeline || !global.HorrorAutoQA || !global.HorrorAutoQA.exportCriticContactSheets) return;
        stopPlayback();
        const savedTime = state.currentTime;
        setStatus('Rendering 18-beat Blind Critic contact sheets...', 0.25);
        const res = await global.HorrorAutoQA.exportCriticContactSheets(state.timeline, renderFrameAt, getExportPrefix());
        state.currentTime = savedTime;
        renderPreview();
        setStatus(`Exported ${res.sheetsExported} Blind Critic contact sheets (${res.beatsCaptured} beats): ${res.filenames.join(', ')}`, 1);
      };
    }

    document.getElementById('btnVoiceSheet').onclick = downloadVoiceSheet;

    const scrubber = document.getElementById('scrubber');
    scrubber.oninput = () => {
      stopPlayback();
      state.currentTime = (Number(scrubber.value) / 1000) * state.timeline.totalDuration;
      renderPreview();
    };

    document.getElementById('chkSafeZone').onchange = (e) => {
      state.showSafeZoneGuide = e.target.checked;
      renderPreview();
    };

    const chkStrictLock = document.getElementById('chkStrictLock');
    if (chkStrictLock) {
      chkStrictLock.checked = state.strictClipLock;
      chkStrictLock.onchange = (e) => {
        state.strictClipLock = e.target.checked;
        state.timeline = buildTimeline(state.rawJson);
        rebuildClipTabsUI();
        rebuildBeatListUI();
        renderPreview();
      };
    }

    const modeSelect = document.getElementById('selRenderMode');
    if (modeSelect) {
      modeSelect.value = state.renderMode;
      modeSelect.onchange = (e) => {
        state.renderMode = e.target.value;
        if (global.HorrorThreeEngine) global.HorrorThreeEngine.resetCache();
        renderPreview();
        updateStageBadges();
        const modeNames = {
          dither8: '8-Bit Ditherpunk Uncanny 3D',
          '3d': 'Three.js 3D PSX/VHS Horror',
          '2d': '2D Flat-Vector Horror'
        };
        setStatus(`Switched renderer to ${modeNames[state.renderMode] || state.renderMode}.`, 0);
      };
    }

    const stalkerSelect = document.getElementById('selStalkerLook');
    if (stalkerSelect) {
      stalkerSelect.value = state.stalkerLook;
      stalkerSelect.onchange = (e) => applyStalkerLook(e.target.value, true, true);
    }

    const chkScan = document.getElementById('chkScanlines');
    if (chkScan) {
      chkScan.onchange = (e) => {
        state.vhsScanlines = e.target.checked;
        renderPreview();
      };
    }

    const chkProMix = document.getElementById('chkProMix');
    if (chkProMix) {
      chkProMix.onchange = (e) => {
        state.proMix = e.target.checked;
        setStatus(`Pro Audio Mix (auto-ducking, silence drops & room tone) ${state.proMix ? 'enabled' : 'disabled'}.`, 0);
      };
    }

    const chkMuteSynth = document.getElementById('chkMuteSynthFallback');
    if (chkMuteSynth) {
      chkMuteSynth.checked = state.muteSynthFallback;
      chkMuteSynth.onchange = (e) => {
        state.muteSynthFallback = e.target.checked;
        setStatus(
          state.muteSynthFallback
            ? (state.lockBuiltInRoulette
                ? 'Real Stems Only ON — built-in synth fallbacks muted (Built-In Roulette stays active while locked).'
                : 'Real Stems Only ON — built-in Web Audio synth fallbacks muted.')
            : 'Real Stems Only OFF — missing stems use clean built-in fallbacks.',
          0
        );
      };
    }

    const chkLockRoulette = document.getElementById('chkLockRouletteAudio');
    if (chkLockRoulette) {
      chkLockRoulette.checked = state.lockBuiltInRoulette;
      chkLockRoulette.onchange = (e) => {
        state.lockBuiltInRoulette = e.target.checked;
        try { localStorage.setItem('btl_lock_builtin_roulette', state.lockBuiltInRoulette ? '1' : '0'); } catch (_) {}
        if (global.HorrorElevenLabs) global.HorrorElevenLabs.refreshUI();
        setStatus(
          state.lockBuiltInRoulette
            ? '🔒 Built-In Roulette Sound LOCKED as main (bongo + ta-ting/bling protected from bulk SFX & Real Stems Only).'
            : '🔓 Built-In Roulette unlocked — custom or ElevenLabs roulette stems will now override the built-in sound.',
          0
        );
      };
    }

    const chkMinimalHud = document.getElementById('chkMinimalHud');
    if (chkMinimalHud) {
      chkMinimalHud.checked = state.minimalHud;
      chkMinimalHud.onchange = (e) => {
        state.minimalHud = e.target.checked;
        renderPreview();
        setStatus(`Minimal HUD ${state.minimalHud ? 'enabled' : 'disabled'}.`, 0);
      };
    }

    document.getElementById('btnApplyJson').onclick = () => {
      try {
        const parsed = JSON.parse(document.getElementById('jsonEditor').value);
        loadProjectJSON(parsed);
      } catch (err) {
        setStatus(`Invalid JSON: ${err.message}`, 0);
      }
    };

    document.getElementById('jsonFileInput').onchange = async (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      try {
        const parsed = JSON.parse(await f.text());
        loadProjectJSON(parsed);
      } catch (err) {
        setStatus(`Failed to load JSON file: ${err.message}`, 0);
      }
    };

    // Bulk ElevenLabs voice drop zone
    const dropZone = document.getElementById('voiceDropZone');
    const bulkInput = document.getElementById('bulkVoiceInput');
    if (dropZone && bulkInput) {
      dropZone.onclick = () => bulkInput.click();
      bulkInput.onchange = (e) => mapVoiceFiles(e.target.files);
      dropZone.ondragover = (e) => { e.preventDefault(); dropZone.classList.add('dragover'); };
      dropZone.ondragleave = () => dropZone.classList.remove('dragover');
      dropZone.ondrop = (e) => {
        e.preventDefault();
        dropZone.classList.remove('dragover');
        if (e.dataTransfer && e.dataTransfer.files) mapVoiceFiles(e.dataTransfer.files);
      };
    }

    // Bulk Ambience & Foley stem drop zone (Directors 08A + 08B)
    const sfxDropZone = document.getElementById('sfxDropZone');
    const bulkSfxInput = document.getElementById('bulkSfxInput');
    if (sfxDropZone && bulkSfxInput) {
      sfxDropZone.onclick = () => bulkSfxInput.click();
      bulkSfxInput.onchange = (e) => mapSoundStemFiles(e.target.files);
      sfxDropZone.ondragover = (e) => { e.preventDefault(); sfxDropZone.classList.add('dragover'); };
      sfxDropZone.ondragleave = () => sfxDropZone.classList.remove('dragover');
      sfxDropZone.ondrop = (e) => {
        e.preventDefault();
        sfxDropZone.classList.remove('dragover');
        if (e.dataTransfer && e.dataTransfer.files) mapSoundStemFiles(e.dataTransfer.files);
      };
    }

    // Initialize built-in ElevenLabs Browser Voice + Sound Effects Studio (zero PowerShell needed!)
    if (global.HorrorElevenLabs) {
      global.HorrorElevenLabs.init({
        getTimeline: () => state.timeline,
        getStoryId: () => state.activeStoryId,
        getExportPrefix,
        hasBeatAudio: (beatId) => state.voiceBuffers.has(beatId),
        getBeatRawBytes: (beatId) => state.voiceRawBytes.get(beatId) || null,
        getBeatFilename: (beatId) => state.voiceNames.get(beatId) || `${beatId}.mp3`,
        attachBeatAudioBytes,
        clearCurrentEpisodeAudio: () => {
          if (!state.timeline) return;
          state.timeline.beats.forEach(item => {
            state.voiceBuffers.delete(item.beat.id);
            state.voiceNames.delete(item.beat.id);
            state.voiceRawBytes.delete(item.beat.id);
          });
          state.timeline = buildTimeline(state.rawJson);
          rebuildBeatListUI();
          renderPreview();
          updateStageBadges();
        },
        hasSoundStem: (stemId) => state.soundStemBuffers.has(stemId),
        getSoundStemRawBytes: (stemId) => state.soundStemRawBytes.get(stemId) || null,
        getSoundStemFilename: (stemId) => state.soundStemNames.get(stemId) || `${stemId}.mp3`,
        getSoundStemDuration: (stemId) => {
          const b = state.soundStemBuffers.get(stemId);
          return b ? b.duration : null;
        },
        getLockBuiltInRoulette: () => state.lockBuiltInRoulette,
        playBuiltInSfx,
        attachSoundStemBytes,
        assignSingleSoundStem,
        clearSoundStem,
        playSingleSoundStem,
        seekToSec: (sec) => {
          if (!state.timeline) return;
          stopPlayback();
          state.currentTime = Math.max(0, Math.min(state.timeline.totalDuration - 0.02, Number(sec) || 0));
          renderPreview();
        },
        switchToTab: (tabName) => {
          const tabBtn = document.querySelector(`.ws-tab[data-tab="${tabName}"]`);
          if (tabBtn) tabBtn.click();
        },
        clearCurrentEpisodeSoundStems: () => {
          const { all } = getActiveSoundStemDefs();
          all.forEach(d => {
            if (!d || !d.id) return;
            state.soundStemBuffers.delete(d.id);
            state.soundStemNames.delete(d.id);
            state.soundStemRawBytes.delete(d.id);
          });
          updateStageBadges();
        }
      });
    }

    // Load default featured story (Schema v4.0 YOUR 3 A.M. SHIFT if present, else FLAT 4B Ep 1)
    const stories = getStoriesCatalog();
    if (stories.length && stories[0].episodes.length) {
      state.activeStoryId = stories[0].id;
      loadProjectJSON(stories[0].episodes[0]);
    } else if (Array.isArray(global.__EMBEDDED_SERIES_EPISODES__) && global.__EMBEDDED_SERIES_EPISODES__.length) {
      loadProjectJSON(global.__EMBEDDED_SERIES_EPISODES__[0]);
    } else if (global.__EMBEDDED_EPISODE_JSON__) {
      loadProjectJSON(global.__EMBEDDED_EPISODE_JSON__);
    }
    if (global.HorrorShiftScenes && global.HorrorShiftScenes.whenReady) {
      global.HorrorShiftScenes.whenReady().then(() => renderPreview());
    }
  }

  // Expose scriptable Automation API for headless Playwright/Puppeteer pipelines
  global.HorrorStudioAPI = {
    loadJSON: (obj) => loadProjectJSON(obj),
    loadStory: (storyId, epNum) => {
      const stories = getStoriesCatalog();
      const st = stories.find(s => s.id === storyId);
      if (!st) throw new Error(`Story ${storyId} not found`);
      state.activeStoryId = st.id;
      const found = st.episodes.find(e => e.episodeNumber === Number(epNum || 1)) || st.episodes[0];
      loadProjectJSON(found);
      return { storyId: st.id, episodeNumber: found.episodeNumber };
    },
    loadEpisode: (epNum) => {
      const st = getActiveStory();
      const list = (st && st.episodes) || global.__EMBEDDED_SERIES_EPISODES__ || [];
      const found = list.find(e => e.episodeNumber === Number(epNum));
      if (!found) throw new Error(`Episode ${epNum} not found`);
      loadProjectJSON(found);
      return found.episodeNumber;
    },
    seek: (sec) => {
      stopPlayback();
      state.currentTime = Math.max(0, Math.min(state.timeline.totalDuration, Number(sec) || 0));
      renderPreview();
      return state.currentTime;
    },
    setSafeZoneGuide: (flag) => {
      state.showSafeZoneGuide = !!flag;
      const chk = document.getElementById('chkSafeZone');
      if (chk) chk.checked = state.showSafeZoneGuide;
      renderPreview();
    },
    setMinimalHud: (flag) => {
      state.minimalHud = !!flag;
      const chk = document.getElementById('chkMinimalHud');
      if (chk) chk.checked = state.minimalHud;
      renderPreview();
      return state.minimalHud;
    },
    setMuteSynthFallback: (flag) => {
      state.muteSynthFallback = !!flag;
      const chk = document.getElementById('chkMuteSynthFallback');
      if (chk) chk.checked = state.muteSynthFallback;
      return state.muteSynthFallback;
    },
    setLockBuiltInRoulette: (flag) => {
      state.lockBuiltInRoulette = !!flag;
      try { localStorage.setItem('btl_lock_builtin_roulette', state.lockBuiltInRoulette ? '1' : '0'); } catch (_) {}
      const chk = document.getElementById('chkLockRouletteAudio');
      if (chk) chk.checked = state.lockBuiltInRoulette;
      if (global.HorrorElevenLabs) global.HorrorElevenLabs.refreshUI();
      return state.lockBuiltInRoulette;
    },
    setRenderMode: (mode) => {
      state.renderMode = ['dither8', '3d', '2d'].includes(mode) ? mode : 'dither8';
      const sel = document.getElementById('selRenderMode');
      if (sel) sel.value = state.renderMode;
      if (global.HorrorThreeEngine) global.HorrorThreeEngine.resetCache();
      renderPreview();
      return state.renderMode;
    },
    setStalkerLook: (look) => applyStalkerLook(look, false, false),
    setBeatAudio: async (beatId, arrayBuffer) => {
      await attachBeatAudioBytes(beatId, `${beatId}.mp3`, arrayBuffer, true);
    },
    setSoundStem: async (stemId, arrayBuffer) => {
      await attachSoundStemBytes(stemId, `${stemId}.mp3`, arrayBuffer, true);
    },
    exportClip: async (clipIdxZeroBased) => {
      const cm = state.timeline.clipsMeta[clipIdxZeroBased];
      if (!cm) throw new Error(`Clip index ${clipIdxZeroBased} not found`);
      return await runExport(cm.start, cm.end, `${getExportPrefix()}_ep${state.timeline.episodeNumber}_clip${clipIdxZeroBased + 1}`);
    },
    exportStitchedEpisode: async () => {
      return await runExport(0, state.timeline.totalDuration, `${getExportPrefix()}_ep${state.timeline.episodeNumber}_full_60s`);
    },
    exportAllSeriesParts: async () => {
      return await exportAllSeriesParts();
    },
    runFullEpisodeQA: () => runAutoQAUI(),
    exportCriticSheets: async () => {
      if (!state.timeline || !global.HorrorAutoQA || !global.HorrorAutoQA.exportCriticContactSheets) return null;
      stopPlayback();
      const savedTime = state.currentTime;
      const res = await global.HorrorAutoQA.exportCriticContactSheets(state.timeline, renderFrameAt, getExportPrefix());
      state.currentTime = savedTime;
      renderPreview();
      return res;
    },
    getStateSummary: () => {
      const { beds, foleyCues, all } = getActiveSoundStemDefs();
      let loadedStems = 0;
      all.forEach(d => { if (d && d.id && state.soundStemBuffers.has(d.id)) loadedStems++; });
      return {
        storyId: state.activeStoryId,
        episodeNumber: state.timeline?.episodeNumber,
        clips: state.timeline?.clips.length,
        beats: state.timeline?.beats.length,
        totalDuration: state.timeline?.totalDuration,
        currentTime: state.currentTime,
        minimalHud: state.minimalHud,
        stalkerLook: state.stalkerLook,
        muteSynthFallback: state.muteSynthFallback,
        lockBuiltInRoulette: state.lockBuiltInRoulette,
        hasSoundDesign: !!(state.timeline && state.timeline.soundDesign),
        soundBeds: beds.length,
        soundFoleyCues: foleyCues.length,
        soundStemsLoaded: loadedStems
      };
    }
  };

  window.addEventListener('DOMContentLoaded', bindUI);
})(window);
