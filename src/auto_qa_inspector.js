// ============================================================================
// HORROR SHORTS STUDIO — Automated Full-Episode 3D Physics & Visual QA Inspector
// Scans every beat/frame of an episode to catch:
//   1. 3D Mesh Clipping / Collision (entity walking through chairs, poles, walls)
//   2. Misaligned / Floating Seated Characters (not aligned on an actual seat)
//   3. Camera Clipping / Obstruction
//   4. Cropped / Out-of-Frame Speaking or Lunging Faces
//   5. Pitch-Black Unreadable Frames or Flat Blank Cutaways
//   6. Frozen / Low-Motion Static Beats
// ============================================================================
(function (global) {
  'use strict';

  const SAMPLE_PROGS = [0.10, 0.32, 0.54, 0.74, 0.90];
  let qaCanvas = null;
  let qaCtx = null;
  let prevSampleRgb = null;

  function ensureCanvas() {
    if (qaCanvas) return;
    qaCanvas = document.createElement('canvas');
    qaCanvas.width = 1080;
    qaCanvas.height = 1920;
    qaCtx = qaCanvas.getContext('2d', { alpha: false, willReadFrequently: true });
  }

  // Sample visual stage viewport (x:140..940, y:430..1120 — strictly excluding HUD & captions!)
  function measureViewportPixels(ctx) {
    const sx = 140, sy = 430, sw = 800, sh = 690;
    const img = ctx.getImageData(sx, sy, sw, sh).data;
    const step = 16; // sample grid every 16px (~2,150 pixels -> blazingly fast!)
    let sum = 0, sumSq = 0, count = 0;
    const rgbVec = [];

    for (let y = 0; y < sh; y += step) {
      for (let x = 0; x < sw; x += step) {
        const idx = (y * sw + x) << 2;
        const r = img[idx], g = img[idx + 1], b = img[idx + 2];
        const lum = r * 0.299 + g * 0.587 + b * 0.114;
        sum += lum;
        sumSq += lum * lum;
        rgbVec.push(lum);
        count++;
      }
    }
    const meanLum = count ? sum / count : 0;
    const variance = count ? Math.max(0, sumSq / count - meanLum * meanLum) : 0;
    return { meanLum, stdDev: Math.sqrt(variance), vec: rgbVec };
  }

  function calcVecDiff(a, b) {
    if (!a || !b || a.length !== b.length) return 99;
    let sum = 0;
    for (let i = 0; i < a.length; i++) sum += Math.abs(a[i] - b[i]);
    return sum / a.length;
  }

  function boxOverlapDepth(a, b) {
    const ox = Math.min(a.max.x, b.max.x) - Math.max(a.min.x, b.min.x);
    const oy = Math.min(a.max.y, b.max.y) - Math.max(a.min.y, b.min.y);
    const oz = Math.min(a.max.z, b.max.z) - Math.max(a.min.z, b.min.z);
    if (ox <= 0 || oy <= 0 || oz <= 0) return 0;
    return Math.min(ox, oy, oz);
  }

  function isIntentionalBlinkBlack(beat, p) {
    const acts = beat.actions || [];
    for (const a of acts) {
      if (a.type === 'entity_seat_advance') {
        const at = a.at ?? 0, dur = a.dur ?? 0.35;
        const ap = (p - at) / Math.max(0.02, dur);
        if (ap >= 0 && ap < 0.34) return true;
      }
      if (a.type === 'light_shatter_blackout') {
        const at = a.at ?? 0, dur = a.dur ?? 0.35;
        if (p >= at && p <= at + dur + 0.15 && !acts.some(x => x.type === 'entity_lunge')) return true;
      }
    }
    return false;
  }

  function isEntityCurrentlyStanding(entry, beat, p) {
    if (!entry.seated) return true;
    const acts = beat.actions || [];
    for (const a of acts) {
      if (a.type === 'entity_stand_up' && (!a.target || a.target === entry.id)) {
        const at = a.at ?? 0, dur = a.dur ?? 0.4;
        if (p >= at + dur * 0.25) return true;
      }
    }
    return false;
  }

  function auditThreeSceneGeometry(qaState, beat, p, globalTime, pushFinding) {
    if (!qaState || qaState.activeCutaway || typeof THREE === 'undefined') return;
    const { entities, obstacles, seats, camera, envType } = qaState;
    if (!camera) return;

    camera.updateMatrixWorld(true);
    const camPos = new THREE.Vector3();
    camera.getWorldPosition(camPos);

    // Precompute world boxes for obstacles
    const obsBoxes = (obstacles || []).map(ob => {
      ob.mesh.updateMatrixWorld(true);
      return {
        ...ob,
        box: new THREE.Box3().setFromObject(ob.mesh)
      };
    });

    // 1. Check Camera Clipping Inside Any Obstacle
    const camBox = new THREE.Box3(
      new THREE.Vector3(camPos.x - 0.08, camPos.y - 0.08, camPos.z - 0.08),
      new THREE.Vector3(camPos.x + 0.08, camPos.y + 0.08, camPos.z + 0.08)
    );
    for (const ob of obsBoxes) {
      if (ob.kind !== 'pole' && camBox.intersectsBox(ob.box)) {
        pushFinding('ERROR', 'CAMERA_CLIPPING', beat.id, globalTime, ob.label,
          `Camera is positioned inside ${ob.label} (x=${camPos.x.toFixed(2)}, z=${camPos.z.toFixed(2)}).`,
          'Shift cameraPos into open aisle x∈[-0.30, 0.30] or raise y above seat backrest.');
      }
    }

    // 2. Audit Every Visible Entity (Mesh Clipping, Seated Alignment, Face Framing!)
    for (const ent of (entities || [])) {
      if (!ent.rig || !ent.rig.visible) continue;
      ent.rig.updateMatrixWorld(true);
      const pos = new THREE.Vector3();
      ent.rig.getWorldPosition(pos);

      // Skip figures intentionally staged OUTSIDE the vehicle windows (reflection / exterior)
      if (envType === 'vehicle_cabin' && Math.abs(pos.x) > 1.32) continue;

      const standing = isEntityCurrentlyStanding(ent, beat, p);
      const isCrawling = (beat.actions || []).some(a => a.type === 'entity_crawl_approach' && (!a.target || a.target === ent.id) && p >= (a.at ?? 0));

      // Compact torso/leg collision cylinder core around entity position
      const halfW = isCrawling ? 0.16 : 0.18;
      const halfD = isCrawling ? 0.20 : 0.15;
      const entCore = new THREE.Box3(
        new THREE.Vector3(pos.x - halfW, isCrawling ? 0.08 : 0.14, pos.z - halfD),
        new THREE.Vector3(pos.x + halfW, isCrawling ? 0.65 : 1.50, pos.z + halfD)
      );

      // A. Seated Entity Alignment Check (Must sit ON an actual bus seat, not floating in air or half-in-aisle!)
      if (!standing && seats && seats.length) {
        let bestSeat = null;
        let bestDist = 999;
        for (const s of seats) {
          const d = Math.hypot(pos.x - s.x, pos.z - s.z);
          if (d < bestDist) { bestDist = d; bestSeat = s; }
        }
        if (bestSeat && (Math.abs(pos.x - bestSeat.x) > 0.28 || Math.abs(pos.z - bestSeat.z) > 0.26)) {
          pushFinding('ERROR', 'SEAT_MISALIGNED', beat.id, globalTime, ent.id,
            `Seated "${ent.id}" at (${pos.x.toFixed(2)}, ${pos.z.toFixed(2)}) is misaligned from nearest ${bestSeat.label} (${bestSeat.x.toFixed(2)}, ${bestSeat.z.toFixed(2)}).`,
            `Snap entity pos to [${bestSeat.x.toFixed(2)}, 0, ${bestSeat.z.toFixed(2)}] or set seated:false in open aisle x=0.`);
        }
      }

      // B. 3D Mesh Clipping / Interpenetration Check (Catches walking through chairs/poles!)
      for (const ob of obsBoxes) {
        if (!entCore.intersectsBox(ob.box)) continue;
        const pen = boxOverlapDepth(entCore, ob.box);
        if (standing) {
          if ((ob.kind === 'seat' || ob.kind === 'seat_back') && pen > 0.05) {
            pushFinding('ERROR', 'CHAIR_CLIPPING', beat.id, globalTime, `${ent.id}->${ob.label}`,
              `Standing "${ent.id}" at (${pos.x.toFixed(2)}, ${pos.z.toFixed(2)}) clips directly through ${ob.label} (overlap=${(pen * 100).toFixed(0)}cm)!`,
              'Keep standing/walking paths inside central aisle x∈[-0.28, 0.28] or clear cross-row gap z∈{-2.3, -4.1, -5.9, -7.7, -9.5}.');
          } else if (ob.kind === 'pole' && pen > 0.04) {
            pushFinding('WARN', 'POLE_CLIPPING', beat.id, globalTime, `${ent.id}->${ob.label}`,
              `"${ent.id}" clips into ${ob.label} at (${pos.x.toFixed(2)}, ${pos.z.toFixed(2)}).`,
              'Offset entity X away from stanchion pole at x=±0.42.');
          }
        } else {
          // Seated character shouldn't clip through an ADJACENT row's seat back or pole!
          if (ob.kind === 'seat_back' && Math.abs(pos.z - ob.z) < 0.16 && Math.abs(pos.x - ob.x) < 0.42 && pen > 0.09) {
            pushFinding('ERROR', 'CHAIR_CLIPPING', beat.id, globalTime, `${ent.id}->${ob.label}`,
              `Seated "${ent.id}" penetrates ${ob.label} backrest (z=${pos.z.toFixed(2)} vs backrest z=${ob.z.toFixed(2)}).`,
              `Move entity forward +0.16m onto seat cushion center (z=${(ob.z + 0.24).toFixed(2)}).`);
          }
        }
      }

      // C. Speaking / Lunging Face Framing Visibility Check
      const isFocus = (beat.speakerCharacterId && (beat.speakerCharacterId === ent.id || beat.speakerCharacterId === ent.charId))
        || (beat.actions || []).some(a => a.type === 'entity_lunge' && (!a.target || a.target === ent.id) && p >= (a.at ?? 0) + 0.15);

      if (isFocus && ent.rig.userData && ent.rig.userData.head) {
        const headPos = new THREE.Vector3();
        ent.rig.userData.head.getWorldPosition(headPos);
        const proj = headPos.clone().project(camera);
        if (proj.z > 1.0 || Math.abs(proj.x) > 0.90 || proj.y > 0.85 || proj.y < -0.50) {
          pushFinding('WARN', 'FACE_CROPPED', beat.id, globalTime, ent.id,
            `Focal face of "${ent.id}" falls near/outside safe framing (ndc=${proj.x.toFixed(2)}, ${proj.y.toFixed(2)}).`,
            'Adjust cameraLookAt Y or pull cameraPos Z slightly back.');
        }
      }
    }
  }

  function scanEpisode(timeline, renderFrameAt, onProgress) {
    ensureCanvas();
    const findingsMap = new Map();
    const allFindings = [];
    let framesScanned = 0;

    function pushFinding(severity, code, beatId, timeSec, targetKey, message, suggestion) {
      const dedupKey = `${beatId}|${code}|${targetKey}`;
      if (findingsMap.has(dedupKey)) return;
      const entry = {
        severity,
        code,
        beatId,
        timeSec: Number(timeSec.toFixed(2)),
        target: targetKey,
        message,
        suggestion
      };
      findingsMap.set(dedupKey, entry);
      allFindings.push(entry);
    }

    const totalBeats = timeline.beats.length;
    for (let bi = 0; bi < totalBeats; bi++) {
      const item = timeline.beats[bi];
      const { beat, clip } = item;
      let firstFrameStats = null;
      let maxMotionDelta = 0;

      for (let si = 0; si < SAMPLE_PROGS.length; si++) {
        const p = SAMPLE_PROGS[si];
        const t = item.globalStart + item.dur * p;

        // Skip intentional final cliffhanger black_snap cut
        const isFinalBlackSnap = (bi === totalBeats - 1) && clip.seamOut === 'black_snap' && (timeline.totalDuration - t) <= 0.25;
        if (isFinalBlackSnap) continue;

        renderFrameAt(qaCtx, t, { exportMode: true });
        framesScanned++;

        // 1. Pixel Readability & Contrast Audit (on actual rendered 2D canvas!)
        const stats = measureViewportPixels(qaCtx);
        if (!firstFrameStats) {
          firstFrameStats = stats;
        } else {
          maxMotionDelta = Math.max(maxMotionDelta, calcVecDiff(firstFrameStats.vec, stats.vec));
        }

        const qaState = global.HorrorThreeEngine && global.HorrorThreeEngine.getQAState
          ? global.HorrorThreeEngine.getQAState()
          : null;

        const isBlink = isIntentionalBlinkBlack(beat, p);
        const isPitchFlashlight = beat.lighting && beat.lighting.preset === 'pitch_flashlight';
        const darkThreshold = isPitchFlashlight ? 5.5 : 10.5;

        if (!isBlink && stats.meanLum < darkThreshold) {
          pushFinding('ERROR', 'TOO_DARK', beat.id, t, qaState?.activeCutaway || 'frame',
            `Frame at t=${t.toFixed(2)}s is nearly pitch-black/unreadable (meanLum=${stats.meanLum.toFixed(1)}).`,
            'Add fill light, increase flashlight intensity, or add scare rim lighting.');
        } else if (!isBlink && stats.stdDev < 9.5) {
          pushFinding('ERROR', 'FLAT_FRAME', beat.id, t, qaState?.activeCutaway || 'frame',
            `Frame at t=${t.toFixed(2)}s looks blank or extremely flat (contrast=${stats.stdDev.toFixed(1)}).`,
            'Verify cutaway camera OX alignment or check if camera is staring at a blank wall.');
        }

        // 2. 3D Scene Geometry & Spatial Collision Audit!
        if (qaState && qaState.beatId === beat.id) {
          auditThreeSceneGeometry(qaState, beat, p, t, pushFinding);
        }
      }

      // 3. Motion / Anti-Stagnation Pixel Check across beat (skip intentional dreadHold / dilemma_countdown beats!)
      const ovArr = Array.isArray(beat.overlay) ? beat.overlay : (beat.overlay ? [beat.overlay] : []);
      const isIntentionalHold = !!beat.dreadHold || ovArr.some(o => o && o.type === 'dilemma_countdown');
      if (!isIntentionalHold && maxMotionDelta < 3.2) {
        pushFinding('WARN', 'LOW_MOTION', beat.id, item.globalStart + item.dur * 0.5, 'motion',
          `Beat ${beat.id} shows very low visual change across frames (delta=${maxMotionDelta.toFixed(1)}).`,
          'Increase cameraMove amplitude, add a kinetic action, or insert a mid-beat cutaway.');
      }

      if (onProgress) onProgress((bi + 1) / totalBeats);
    }

    const errors = allFindings.filter(f => f.severity === 'ERROR');
    const warnings = allFindings.filter(f => f.severity === 'WARN');

    return {
      passed: errors.length === 0,
      storyId: timeline.clips[0]?.storyId || 'story',
      episodeNumber: timeline.episodeNumber,
      beatsScanned: totalBeats,
      framesScanned,
      errorCount: errors.length,
      warningCount: warnings.length,
      findings: allFindings
    };
  }

  // Render high-res labeled 3x3 Beat Contact Sheets (9 beats/sheet -> 2 sheets for 18-beat ep)
  // Designed specifically for unbiased Dual Blind Critic multimodal inspection!
  async function exportCriticContactSheets(timeline, renderFrameAt, prefix) {
    ensureCanvas();
    if (global.HorrorShiftScenes && global.HorrorShiftScenes.whenReady) {
      await global.HorrorShiftScenes.whenReady();
    }
    const beats = timeline.beats || [];
    const cols = 3, rows = 3;
    const perSheet = cols * rows;
    const tileW = 540, tileH = 960;
    const headerH = 38;
    const pad = 12;
    const sheetW = pad + cols * (tileW + pad);
    const sheetH = pad + rows * (tileH + headerH + pad);

    const sheetCanvas = document.createElement('canvas');
    sheetCanvas.width = sheetW;
    sheetCanvas.height = sheetH;
    const sctx = sheetCanvas.getContext('2d', { alpha: false });

    const sheetCount = Math.max(1, Math.ceil(beats.length / perSheet));
    const filenames = [];

    for (let si = 0; si < sheetCount; si++) {
      sctx.fillStyle = '#05070d';
      sctx.fillRect(0, 0, sheetW, sheetH);

      for (let ti = 0; ti < perSheet; ti++) {
        const bi = si * perSheet + ti;
        if (bi >= beats.length) break;
        const item = beats[bi];
        const beat = item.beat;
        const sampleP = 0.56;
        const sampleT = Math.min(timeline.totalDuration - 0.05, item.globalStart + item.dur * sampleP);

        renderFrameAt(qaCtx, sampleT, { exportMode: true });

        const col = ti % cols;
        const row = Math.floor(ti / cols);
        const x = pad + col * (tileW + pad);
        const y = pad + row * (tileH + headerH + pad);

        // Labeled top bar for exact critic citation (beat # + timestamp + beat ID + scene)
        sctx.fillStyle = '#0f172a';
        sctx.fillRect(x, y, tileW, headerH);
        sctx.strokeStyle = '#334155';
        sctx.lineWidth = 2;
        sctx.strokeRect(x, y, tileW, tileH + headerH);

        const sceneLbl = beat.cutaway2d || beat.scene || (beat.environment && beat.environment.type) || 'scene';
        const tag = `#${String(bi + 1).padStart(2, '0')} | t=${sampleT.toFixed(2)}s | ${beat.id} | ${sceneLbl}`;
        sctx.fillStyle = '#facc15';
        sctx.font = '700 17px Consolas, monospace';
        sctx.textAlign = 'left';
        sctx.textBaseline = 'middle';
        sctx.fillText(tag.slice(0, 56), x + 10, y + headerH / 2);

        // Draw crisp 0.5x downscaled real 1080x1920 frame
        sctx.drawImage(qaCanvas, 0, 0, 1080, 1920, x, y + headerH, tileW, tileH);
      }

      const fname = `${prefix}_ep${timeline.episodeNumber}_critic_sheet${si + 1}.png`;
      const blob = await new Promise(resolve => sheetCanvas.toBlob(resolve, 'image/png'));
      if (blob && global.HorrorExporter) {
        global.HorrorExporter.downloadBlob(blob, fname);
        filenames.push(fname);
      }
      if (si + 1 < sheetCount) {
        await new Promise(r => setTimeout(r, 260));
      }
    }

    return { sheetsExported: filenames.length, filenames, beatsCaptured: beats.length };
  }

  global.HorrorAutoQA = {
    scanEpisode,
    exportCriticContactSheets
  };
})(window);
