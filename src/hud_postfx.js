// ============================================================================
// FLAT 4B HORROR STUDIO — Post-FX, Claustrophobia Compression, Safe-Zone HUD &
// Karaoke Captions (Strictly bounded inside TikTok/Shorts Safe Zone x:48..900, y:290..1440)
// ============================================================================
(function (global) {
  'use strict';

  const W = 1080;
  const H = 1920;

  let cachedGrainCanvas = null;
  function getGrainCanvas() {
    if (cachedGrainCanvas) return cachedGrainCanvas;
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const gctx = c.getContext('2d');
    const img = gctx.createImageData(256, 256);
    let seed = 88421;
    for (let i = 0; i < img.data.length; i += 4) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const v = (seed >>> 24) & 255;
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    gctx.putImageData(img, 0, 0);
    cachedGrainCanvas = c;
    return c;
  }

  function deterministicNoise(seed) {
    const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
    return (x - Math.floor(x)) * 2 - 1;
  }

  function formatClock(clockStart, elapsedSec) {
    const baseH = (clockStart && clockStart[0]) || 3;
    const baseM = (clockStart && clockStart[1]) || 7;
    const baseS = (clockStart && clockStart[2]) || 0;
    const totalSec = Math.floor(baseH * 3600 + baseM * 60 + baseS + elapsedSec);
    const hh = Math.floor(totalSec / 3600) % 24;
    const mm = Math.floor((totalSec % 3600) / 60);
    const ss = totalSec % 60;
    return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')} AM`;
  }

  function splitWordsWeighted(text) {
    const words = (text || '').trim().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    const weights = words.map(w => {
      let wt = Math.max(2.4, w.replace(/[^a-zA-Z0-9]/g, '').length);
      if (/[.!?]["']?$/.test(w)) wt += 4.2;
      else if (/[,;:—–-]["']?$/.test(w)) wt += 2.2;
      return wt;
    });
    const sum = weights.reduce((a, b) => a + b, 0);
    let acc = 0;
    return words.map((word, idx) => {
      const start = acc / sum;
      acc += weights[idx];
      const end = acc / sum;
      return { word, start, end, idx };
    });
  }

  function groupWordChunks(weightedWords, maxPerChunk) {
    const chunks = [];
    let current = [];
    for (const w of weightedWords) {
      current.push(w);
      const endsClause = /[.!?—–:]["']?$/.test(w.word);
      if (current.length >= maxPerChunk || (endsClause && current.length >= 2)) {
        chunks.push(current);
        current = [];
      }
    }
    if (current.length) chunks.push(current);
    return chunks;
  }

  function drawClaustrophobiaFrame(ctx, ceilingOffsetPx) {
    if (!ceilingOffsetPx || ceilingOffsetPx <= 1) return;
    const h = Math.min(245, ceilingOffsetPx * 1.45);
    const grad = ctx.createLinearGradient(0, 0, 0, h + 95);
    grad.addColorStop(0, 'rgba(3,5,10,0.96)');
    grad.addColorStop(0.68, 'rgba(6,9,18,0.88)');
    grad.addColorStop(1, 'rgba(6,9,18,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, h + 95);

    // Subtle compressing side walls
    const sideW = Math.min(44, ceilingOffsetPx * 0.35);
    if (sideW > 4) {
      ctx.fillStyle = 'rgba(3,5,10,0.72)';
      ctx.fillRect(0, 0, sideW, H);
      ctx.fillRect(W - sideW, 0, sideW, H);
    }
  }

  function drawPostFx(ctx, beat, clip, beatProgress, globalTime, shakeAmt) {
    const look = clip.look || {};

    // Subtle radial dark horror vignette
    const vigStr = look.vignetteStrength ?? 0.74;
    const vig = ctx.createRadialGradient(W * 0.5, H * 0.48, 300, W * 0.5, H * 0.5, 1180);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(0.62, `rgba(4,6,12,${vigStr * 0.36})`);
    vig.addColorStop(1, `rgba(2,4,8,${vigStr})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);

    // Subtle chromatic edge tint on high camera shake
    if (shakeAmt >= 10) {
      const splitAlpha = Math.min(0.16, (shakeAmt - 8) * 0.015) * (1 - beatProgress * 0.5);
      ctx.fillStyle = `rgba(239,68,68,${splitAlpha})`;
      ctx.fillRect(0, 0, 26, H);
      ctx.fillStyle = `rgba(56,189,248,${splitAlpha})`;
      ctx.fillRect(W - 26, 0, 26, H);
    }

    // Cached deterministic procedural film grain
    const grainAlpha = look.grainOpacity ?? 0.085;
    if (grainAlpha > 0) {
      const grain = getGrainCanvas();
      const ox = Math.floor(Math.abs(deterministicNoise(Math.floor(globalTime * 30) * 1.7)) * 128);
      const oy = Math.floor(Math.abs(deterministicNoise(Math.floor(globalTime * 30) * 3.1)) * 128);
      ctx.save();
      ctx.globalAlpha = grainAlpha;
      for (let gx = -ox; gx < W; gx += 256) {
        for (let gy = -oy; gy < H; gy += 256) {
          ctx.drawImage(grain, gx, gy);
        }
      }
      ctx.restore();
    }

    // White impact flash decay
    if (beat.flash && beatProgress < 0.24) {
      const flashA = Math.pow(1 - beatProgress / 0.24, 2) * 0.85;
      ctx.fillStyle = `rgba(255,255,255,${flashA})`;
      ctx.fillRect(0, 0, W, H);
    }
  }

  function drawSafeZoneHudAndCaptions(ctx, state) {
    const { beat, clip, beatProgress, clipLocalTime, globalTime, totalDuration, liveBpm, showSafeZoneGuide } = state;
    const look = clip.look || {};
    const accent = look.accentHex || '#ef4444';

    // SAFE ZONE: x = 48..900 (width 852, center 474), y = 290..1440
    const SAFE_X = 48;
    const SAFE_W = 852;
    const SAFE_CX = SAFE_X + SAFE_W / 2;

    if (showSafeZoneGuide) {
      ctx.save();
      ctx.strokeStyle = 'rgba(34,197,94,0.75)';
      ctx.lineWidth = 3;
      ctx.setLineDash([12, 8]);
      ctx.strokeRect(48, 290, 852, 1150);
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(34,197,94,0.85)';
      ctx.font = 'bold 20px monospace';
      ctx.textAlign = 'left';
      ctx.fillText('TIKTOK / SHORTS SAFE ZONE (x:48..900, y:290..1440)', 58, 278);
      // Faded right-rail & bottom TikTok UI hazard preview
      ctx.fillStyle = 'rgba(239,68,68,0.12)';
      ctx.fillRect(910, 290, 170, 1150);
      ctx.fillRect(0, 1445, W, 475);
      ctx.restore();
    }

    // ---- 1. TOP-LEFT CLOCK + REC PILL (x: 56, y: 300) ----
    ctx.save();
    ctx.fillStyle = 'rgba(7,10,18,0.84)';
    ctx.strokeStyle = 'rgba(239,68,68,0.72)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(56, 300, 344, 92, 14);
    ctx.fill();
    ctx.stroke();

    // Blinking REC dot
    const recPulse = Math.sin(globalTime * 5.2) > -0.25 ? 1 : 0.25;
    ctx.fillStyle = `rgba(239,68,68,${recPulse})`;
    ctx.beginPath();
    ctx.arc(86, 333, 10, 0, Math.PI * 2);
    ctx.fill();

    // Advancing red digital clock
    const clockStr = formatClock(clip.clockStart, clipLocalTime);
    ctx.fillStyle = accent;
    ctx.font = '900 34px "Courier New", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(clockStr, 108, 345);

    // Subtle unit badge (story-agnostic: uses clip.hudUnitLabel or defaults to FLAT 4B!)
    const unitLbl = (clip.hudUnitLabel || 'FLAT 4B').toUpperCase().slice(0, 10);
    ctx.fillStyle = 'rgba(226,232,240,0.76)';
    ctx.font = 'bold 20px monospace';
    ctx.fillText(`${unitLbl}  ·  PART ${clip.episodeNumber || 1}  ·  C${clip.clipIndex || 1}/${clip.totalClips || 6}`, 80, 378);
    ctx.restore();

    // ---- 2. TOP-RIGHT TELEMETRY BOX (right-aligned inside x: 900, y: 300) ----
    ctx.save();
    const boxW = 312;
    const boxX = 894 - boxW;
    ctx.fillStyle = 'rgba(7,10,18,0.84)';
    ctx.strokeStyle = clip.hudMode === 'police'
      ? (Math.sin(globalTime * 12) > 0 ? '#38bdf8' : '#ef4444')
      : 'rgba(239,68,68,0.72)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(boxX, 300, boxW, 92, 14);
    ctx.fill();
    ctx.stroke();

    if (clip.hudMode === 'countdown') {
      const rem = Math.max(0, (clip.hudStart ?? 60) - globalTime);
      ctx.fillStyle = 'rgba(226,232,240,0.72)';
      ctx.font = 'bold 18px monospace';
      ctx.textAlign = 'left';
      ctx.fillText('TIME REMAINING', boxX + 20, 328);
      ctx.fillStyle = accent;
      ctx.font = '900 42px "Courier New", monospace';
      ctx.fillText(`00:${rem.toFixed(1).padStart(4, '0')}s`, boxX + 20, 376);
    } else if (clip.hudMode === 'police') {
      const isBlue = Math.sin(globalTime * 12) > 0;
      ctx.fillStyle = isBlue ? '#38bdf8' : '#ef4444';
      ctx.font = '900 22px monospace';
      ctx.textAlign = 'left';
      ctx.fillText((clip.hudCustomHeader || '999 DISPATCH').slice(0, 16), boxX + 20, 332);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 24px monospace';
      ctx.fillText((clip.hudCustomLabel || 'ETA: 00:00').slice(0, 18), boxX + 20, 372);
    } else {
      // Live scrolling ECG heartbeat monitor!
      const bpm = Math.round(liveBpm || beat.pulse || clip.hudStart || 105);
      ctx.fillStyle = '#ef4444';
      ctx.font = '900 40px "Courier New", monospace';
      ctx.textAlign = 'right';
      ctx.fillText(`${bpm}`, boxX + boxW - 18, 355);
      ctx.fillStyle = 'rgba(226,232,240,0.75)';
      ctx.font = 'bold 18px monospace';
      ctx.fillText('BPM', boxX + boxW - 18, 380);

      // Scrolling ECG trace inside left half of telemetry box
      ctx.save();
      ctx.beginPath();
      ctx.rect(boxX + 14, 310, 178, 72);
      ctx.clip();
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      const freq = bpm / 60;
      for (let ix = 0; ix <= 178; ix += 3) {
        const phase = ((ix / 90) - globalTime * freq) % 1;
        const norm = phase < 0 ? phase + 1 : phase;
        let ecg = 0;
        if (norm > 0.12 && norm < 0.18) ecg = -8;
        else if (norm >= 0.18 && norm < 0.22) ecg = 10;
        else if (norm >= 0.22 && norm < 0.26) ecg = -30;
        else if (norm >= 0.26 && norm < 0.30) ecg = 16;
        else if (norm >= 0.36 && norm < 0.44) ecg = -7;
        const px = boxX + 14 + ix;
        const py = 352 + ecg;
        if (ix === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    // ---- 3. SLAMMING RULE ALERT BANNER (y: 432) ----
    if (beat.rule) {
      const slamP = Math.min(1, beatProgress / 0.14);
      const scale = slamP < 1 ? 1.32 - 0.32 * (1 - Math.pow(1 - slamP, 3)) : 1.0;
      ctx.save();
      ctx.translate(SAFE_CX, 456);
      ctx.scale(scale, scale);

      const bw = 790, bh = 84;
      ctx.fillStyle = '#090d18';
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 5;
      ctx.shadowColor = 'rgba(239,68,68,0.5)';
      ctx.shadowBlur = 24;
      ctx.beginPath();
      ctx.roundRect(-bw / 2, -bh / 2, bw, bh, 12);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.stroke();

      // Crimson left hazard tab
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.roundRect(-bw / 2, -bh / 2, 18, bh, [12, 0, 0, 12]);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 36px Impact, "Arial Black", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(beat.rule.toUpperCase(), 6, 2);
      ctx.restore();
    }

    // ---- 4. SPEAKER TAG PILL (y: 1170) ----
    if (beat.speakerTag) {
      ctx.save();
      ctx.font = '900 26px monospace';
      const label = beat.speakerTag.toUpperCase().slice(0, 14);
      const tw = Math.max(150, ctx.measureText(label).width + 44);
      ctx.fillStyle = 'rgba(9,13,24,0.92)';
      ctx.strokeStyle = beat.highlightColor || '#f59e0b';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(SAFE_CX - tw / 2, 1146, tw, 46, 23);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = beat.highlightColor || '#f59e0b';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, SAFE_CX, 1170);
      ctx.restore();
    }

    // ---- 5. BOLD KARAOKE CAPTIONS (2-4 word bursts strictly inside safe zone y: 1230..1420) ----
    // Uses real voice-synced progress (`captionProgress`) when an ElevenLabs MP3 is mapped!
    const capP = typeof state.captionProgress === 'number' ? state.captionProgress : beatProgress;
    const weighted = splitWordsWeighted(beat.text);
    if (weighted.length) {
      const chunks = groupWordChunks(weighted, 3);
      let activeChunk = chunks[chunks.length - 1];
      let activeWordIdx = weighted[weighted.length - 1].idx;
      for (const ch of chunks) {
        if (capP >= ch[0].start && capP <= ch[ch.length - 1].end + 0.001) {
          activeChunk = ch;
          break;
        }
      }
      for (const w of activeChunk) {
        if (capP >= w.start && capP <= w.end + 0.001) {
          activeWordIdx = w.idx;
          break;
        }
      }

      ctx.save();
      const baseFontSize = 72;
      ctx.font = `900 ${baseFontSize}px Impact, "Arial Black", "Segoe UI Black", sans-serif`;
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.miterLimit = 2;

      // Wrap activeChunk onto 1 or 2 lines inside SAFE_W - 40
      const maxLineW = SAFE_W - 44;
      const lines = [];
      let line = [];
      let lineW = 0;
      const spaceW = 20;
      for (const w of activeChunk) {
        const txt = w.word.toUpperCase();
        const ww = ctx.measureText(txt).width;
        if (line.length > 0 && lineW + spaceW + ww > maxLineW) {
          lines.push({ words: line, width: lineW });
          line = [{ ...w, upper: txt, width: ww }];
          lineW = ww;
        } else {
          if (line.length > 0) lineW += spaceW;
          line.push({ ...w, upper: txt, width: ww });
          lineW += ww;
        }
      }
      if (line.length) lines.push({ words: line, width: lineW });

      const startY = lines.length === 1 ? 1315 : 1272;
      const lineH = 88;

      lines.forEach((ln, li) => {
        let curX = SAFE_CX - ln.width / 2;
        const cy = startY + li * lineH;

        for (const w of ln.words) {
          const isActive = w.idx === activeWordIdx;
          const isPast = w.idx < activeWordIdx;
          const popScale = isActive ? 1.09 : 1.0;

          ctx.save();
          ctx.translate(curX + w.width / 2, cy);
          ctx.scale(popScale, popScale);
          ctx.textAlign = 'center';

          // Hard black drop shadow
          ctx.shadowColor = 'rgba(0,0,0,0.92)';
          ctx.shadowBlur = 14;
          ctx.shadowOffsetY = 8;

          // Thick black rounded stroke
          ctx.strokeStyle = '#020617';
          ctx.lineWidth = 16;
          ctx.strokeText(w.upper, 0, 0);

          ctx.shadowBlur = 0;
          ctx.shadowOffsetY = 0;

          // Active word highlight color vs crisp white
          if (isActive) {
            ctx.fillStyle = beat.highlightColor || look.highlightHex || '#FACC15';
          } else {
            ctx.fillStyle = isPast ? 'rgba(255,255,255,0.92)' : (look.captionColor || '#FFFFFF');
          }
          ctx.fillText(w.upper, 0, 0);
          ctx.restore();

          curX += w.width + spaceW;
        }
      });
      ctx.restore();
    }

    // Subtle thin bottom timeline progress bar at very bottom of safe zone (y: 1432)
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fillRect(56, 1430, SAFE_W - 16, 5);
    ctx.fillStyle = accent;
    ctx.fillRect(56, 1430, (SAFE_W - 16) * Math.min(1, globalTime / Math.max(0.1, totalDuration)), 5);
    ctx.restore();
  }

  global.HorrorPostHUD = {
    drawClaustrophobiaFrame,
    drawPostFx,
    drawSafeZoneHudAndCaptions,
    deterministicNoise
  };
})(window);
