// ============================================================================
// FLAT 4B HORROR STUDIO — Post-FX, Claustrophobia Compression, Safe-Zone HUD &
// Karaoke Captions (Strictly bounded inside YT Shorts/TikTok Safe Zone x:48..888, y:288..1248)
// ============================================================================
(function (global) {
  'use strict';

  const W = 1080;
  const H = 1920;

  // Reusable cached quarter-res (270x480) offscreen canvases for blazing-fast GPU full-frame RGB chromatic split (NO getImageData!)
  let rgbSrcCanvas = null;
  let rgbSrcCtx = null;
  let rgbTintCanvas = null;
  let rgbTintCtx = null;
  function getRgbSplitBuffers() {
    if (!rgbSrcCanvas) {
      rgbSrcCanvas = document.createElement('canvas');
      rgbSrcCanvas.width = 270;
      rgbSrcCanvas.height = 480;
      rgbSrcCtx = rgbSrcCanvas.getContext('2d');
      rgbTintCanvas = document.createElement('canvas');
      rgbTintCanvas.width = 270;
      rgbTintCanvas.height = 480;
      rgbTintCtx = rgbTintCanvas.getContext('2d');
    }
    return { src: rgbSrcCanvas, sctx: rgbSrcCtx, tint: rgbTintCanvas, tctx: rgbTintCtx };
  }

  function drawFastFullFrameRgbSplit(ctx, shiftPx, alpha) {
    if (!ctx || !ctx.canvas || shiftPx < 1 || alpha <= 0.01) return;
    const { src, sctx, tint, tctx } = getRgbSplitBuffers();
    const rw = src.width, rh = src.height;

    // Snapshot current rendered 1080x1920 frame into tiny 270x480 buffer
    sctx.clearRect(0, 0, rw, rh);
    sctx.drawImage(ctx.canvas, 0, 0, rw, rh);

    // 1. Red channel pass shifted left (-shiftPx)
    tctx.save();
    tctx.globalCompositeOperation = 'source-over';
    tctx.clearRect(0, 0, rw, rh);
    tctx.drawImage(src, 0, 0);
    tctx.globalCompositeOperation = 'multiply';
    tctx.fillStyle = '#ff1e27';
    tctx.fillRect(0, 0, rw, rh);
    tctx.restore();

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha;
    ctx.drawImage(tint, -shiftPx, 0, W, H);

    // 2. Cyan channel pass shifted right (+shiftPx)
    tctx.save();
    tctx.globalCompositeOperation = 'source-over';
    tctx.clearRect(0, 0, rw, rh);
    tctx.drawImage(src, 0, 0);
    tctx.globalCompositeOperation = 'multiply';
    tctx.fillStyle = '#14e8ff';
    tctx.fillRect(0, 0, rw, rh);
    tctx.restore();

    ctx.drawImage(tint, shiftPx, 0, W, H);
    ctx.restore();
  }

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
    const baseH = (clockStart && clockStart[0] != null) ? clockStart[0] : 3;
    const baseM = (clockStart && clockStart[1] != null) ? clockStart[1] : 7;
    const baseS = (clockStart && clockStart[2] != null) ? clockStart[2] : 0;
    const totalSec = Math.floor(baseH * 3600 + baseM * 60 + baseS + elapsedSec);
    const hh = Math.floor(totalSec / 3600) % 24;
    const mm = Math.floor((totalSec % 3600) / 60);
    const ss = totalSec % 60;
    return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')} AM`;
  }

  function formatClockMinimal(clockStart, elapsedSec) {
    const baseH = (clockStart && clockStart[0] != null) ? clockStart[0] : 3;
    const baseM = (clockStart && clockStart[1] != null) ? clockStart[1] : 7;
    const baseS = (clockStart && clockStart[2] != null) ? clockStart[2] : 0;
    const totalSec = Math.floor(baseH * 3600 + baseM * 60 + baseS + elapsedSec);
    const hh = Math.floor(totalSec / 3600) % 24;
    const dispH = hh === 0 ? 12 : hh;
    const mm = Math.floor((totalSec % 3600) / 60);
    return `${dispH}:${String(mm).padStart(2, '0')}`;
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
    for (let i = 0; i < weightedWords.length; i++) {
      const w = weightedWords[i];
      current.push(w);
      const endsSentence = /[.!?]["']?$/.test(w.word);
      const endsClause = /[,;:—–-]["']?$/.test(w.word);

      // Keep compact 3-4 word standalone sentences (e.g. "Eyes locked on you.", "Get in right now.")
      // intact as ONE readable 2-line chunk instead of flashing sub-second 2+2 fragments!
      if (!endsSentence && current.length >= maxPerChunk && current.length <= 3) {
        let sentEnd = -1;
        let charLen = current.map(x => x.word).join(' ').length;
        for (let j = i + 1; j < Math.min(weightedWords.length, i + (5 - current.length)); j++) {
          charLen += 1 + weightedWords[j].word.length;
          if (/[.!?]["']?$/.test(weightedWords[j].word)) {
            sentEnd = j;
            break;
          }
          if (/[,;:—–-]["']?$/.test(weightedWords[j].word)) break;
        }
        const totalWords = sentEnd >= 0 ? (current.length + (sentEnd - i)) : 0;
        if (sentEnd >= 0 && totalWords <= 4 && charLen <= 22) {
          for (let j = i + 1; j <= sentEnd; j++) current.push(weightedWords[j]);
          chunks.push(current);
          current = [];
          i = sentEnd;
          continue;
        }
      }

      if (endsSentence) {
        if (current.length === 1 && chunks.length > 0 && chunks[chunks.length - 1].length >= 2) {
          const prev = chunks[chunks.length - 1];
          // Only steal from prev if prev does NOT itself end a sentence
          if (!/[.!?]["']?$/.test(prev[prev.length - 1].word)) {
            if (prev.length >= 3) {
              current.unshift(prev.pop()); // rebalance 3 + 1 -> 2 + 2
              chunks.push(current);
            } else {
              prev.push(current[0]); // merge 2 + 1 -> 3
            }
          } else {
            chunks.push(current);
          }
        } else {
          chunks.push(current);
        }
        current = [];
      } else if (current.length >= maxPerChunk || (endsClause && current.length >= 2)) {
        chunks.push(current);
        current = [];
      }
    }
    if (current.length) chunks.push(current);

    // Eliminate any trailing 1-word orphan chunk (only if previous chunk doesn't end a different sentence!)
    if (chunks.length >= 2 && chunks[chunks.length - 1].length === 1) {
      const prev = chunks[chunks.length - 2];
      const last = chunks[chunks.length - 1];
      if (!/[.!?]["']?$/.test(prev[prev.length - 1].word)) {
        if (prev.length >= 3) {
          last.unshift(prev.pop());
        } else {
          prev.push(last[0]);
          chunks.pop();
        }
      }
    }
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
    const look = (clip && clip.look) || {};

    // Optional crimson / cold-blue radial dread color wash (`beat.colorWash`)
    const colorWash = (beat && beat.colorWash) || look.colorWash;
    if (colorWash === 'crimson') {
      const pulse = 0.88 + 0.12 * Math.sin(globalTime * 4.4);
      const cw = ctx.createRadialGradient(W * 0.5, H * 0.45, 140, W * 0.5, H * 0.5, 1140);
      cw.addColorStop(0, `rgba(127,17,17,${0.26 * pulse})`);
      cw.addColorStop(0.55, `rgba(145,20,24,${0.40 * pulse})`);
      cw.addColorStop(1, `rgba(92,8,12,${0.64 * pulse})`);
      ctx.save();
      ctx.fillStyle = cw;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    } else if (colorWash === 'cold_blue') {
      const pulse = 0.90 + 0.10 * Math.sin(globalTime * 3.1);
      const cw = ctx.createRadialGradient(W * 0.5, H * 0.46, 160, W * 0.5, H * 0.5, 1140);
      cw.addColorStop(0, `rgba(14,44,78,${0.22 * pulse})`);
      cw.addColorStop(0.58, `rgba(12,38,70,${0.38 * pulse})`);
      cw.addColorStop(1, `rgba(5,18,40,${0.60 * pulse})`);
      ctx.save();
      ctx.fillStyle = cw;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    // Subtle radial dark horror vignette
    const vigStr = look.vignetteStrength ?? 0.74;
    const vig = ctx.createRadialGradient(W * 0.5, H * 0.48, 300, W * 0.5, H * 0.5, 1180);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(0.62, `rgba(4,6,12,${vigStr * 0.36})`);
    vig.addColorStop(1, `rgba(2,4,8,${vigStr})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);

    // Impact chromatic aberration: fast full-frame RGB split on heavy shake (>=14) or explicit beat.rgbSplit!
    const forceSplit = !!(beat && beat.rgbSplit);
    if (shakeAmt >= 14 || forceSplit) {
      const strength = typeof (beat && beat.rgbSplit) === 'number'
        ? Math.max(0.25, Math.min(1.5, beat.rgbSplit))
        : Math.min(1.4, Math.max(0.55, (shakeAmt - 10) * 0.08));
      const decay = forceSplit ? (0.72 + 0.28 * Math.abs(Math.sin(globalTime * 28))) : (1 - beatProgress * 0.45);
      const shiftPx = Math.round((8 + strength * 8) * decay);
      const splitAlpha = Math.min(0.46, (0.24 + strength * 0.14) * decay);
      drawFastFullFrameRgbSplit(ctx, shiftPx, splitAlpha);
    } else if (shakeAmt >= 10) {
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

    // Crisp subtle impact flash (capped <= 0.18 over <= 0.08 progress — never washes out night scenes!)
    if (beat.flash && beatProgress < 0.08) {
      const flashA = Math.pow(1 - beatProgress / 0.08, 2) * 0.18;
      ctx.fillStyle = `rgba(255,255,255,${flashA})`;
      ctx.fillRect(0, 0, W, H);
    }
  }

  // Helper: wrap text cleanly on word boundaries for speech bubbles & cards
  function wrapHudLines(ctx, text, maxW) {
    const words = String(text || '').trim().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    const lines = [];
    let cur = words[0];
    for (let i = 1; i < words.length; i++) {
      const test = cur + ' ' + words[i];
      if (ctx.measureText(test).width <= maxW) cur = test;
      else { lines.push(cur); cur = words[i]; }
    }
    lines.push(cur);
    return lines;
  }

  function hasCountdownOverlay(beat) {
    if (!beat || !beat.overlay) return false;
    const arr = Array.isArray(beat.overlay) ? beat.overlay : [beat.overlay];
    return arr.some(o => o && o.type === 'dilemma_countdown');
  }

  function drawPipMiniVisual(ctx, visual, x, y, w, h, p, t) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 8);
    ctx.clip();

    if (visual === 'rain_street') {
      const g = ctx.createLinearGradient(x, y, x, y + h);
      g.addColorStop(0, '#070f1e'); g.addColorStop(1, '#152238');
      ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
      // Wet streetlamp cone
      const lg = ctx.createRadialGradient(x + w * 0.68, y + h * 0.25, 6, x + w * 0.68, y + h * 0.55, w * 0.5);
      lg.addColorStop(0, 'rgba(253,224,71,0.55)'); lg.addColorStop(1, 'rgba(253,224,71,0)');
      ctx.fillStyle = lg; ctx.fillRect(x, y, w, h);
      // Distant car headlights in rain
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.arc(x + w * 0.30, y + h * 0.72, 6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + w * 0.42, y + h * 0.72, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(254,240,138,0.18)';
      ctx.fillRect(x + w * 0.14, y + h * 0.76, w * 0.46, h * 0.24);
      // Slanted pouring rain streaks
      ctx.strokeStyle = 'rgba(186,230,253,0.68)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 24; i++) {
        const rx = x + ((i * 37 + t * 180) % (w + 60)) - 30;
        const ry = y + ((i * 53 + t * 420) % (h + 40)) - 20;
        ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 12, ry + 32); ctx.stroke();
      }
    } else if (visual === 'deadbolt_turn') {
      ctx.fillStyle = '#141926'; ctx.fillRect(x, y, w, h);
      const cx = x + w * 0.5, cy = y + h * 0.52;
      ctx.fillStyle = '#785a28';
      ctx.strokeStyle = '#d4af37'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(cx, cy, Math.min(w, h) * 0.34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      const ang = -0.35 + p * 1.45 + Math.sin(t * 14) * 0.04;
      ctx.save();
      ctx.translate(cx, cy); ctx.rotate(ang);
      ctx.fillStyle = '#facc15'; ctx.strokeStyle = '#422006'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(-14, -Math.min(w, h) * 0.26, 28, Math.min(w, h) * 0.52, 8);
      ctx.fill(); ctx.stroke();
      ctx.restore();
    } else if (visual === 'phone_signal') {
      ctx.fillStyle = '#070b14'; ctx.fillRect(x, y, w, h);
      // Waveform line + glowing dot
      const cy = y + h * 0.52;
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4;
      ctx.beginPath();
      for (let ix = 0; ix <= w - 32; ix += 6) {
        const u = ix / (w - 32);
        const env = Math.sin(u * Math.PI);
        const amp = Math.sin(u * 26 + t * 14) * env * 28 * (0.55 + 0.45 * Math.sin(t * 6));
        if (ix === 0) ctx.moveTo(x + 16 + ix, cy + amp);
        else ctx.lineTo(x + 16 + ix, cy + amp);
      }
      ctx.stroke();
    } else if (visual === 'closet_crack') {
      ctx.fillStyle = '#05060b'; ctx.fillRect(x, y, w, h);
      // Vertical closet door gap widening slightly with glowing eyes
      const gap = 14 + p * 28;
      ctx.fillStyle = '#1e1b24';
      ctx.fillRect(x, y, w * 0.5 - gap / 2, h);
      ctx.fillRect(x + w * 0.5 + gap / 2, y, w * 0.5 - gap / 2, h);
      ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + w * 0.5 - gap / 2, y); ctx.lineTo(x + w * 0.5 - gap / 2, y + h);
      ctx.moveTo(x + w * 0.5 + gap / 2, y); ctx.lineTo(x + w * 0.5 + gap / 2, y + h);
      ctx.stroke();
      const ea = 0.55 + 0.45 * p;
      ctx.fillStyle = `rgba(224,242,254,${ea})`;
      ctx.beginPath(); ctx.ellipse(x + w * 0.5 - 7, y + h * 0.48, 3.2, 4.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x + w * 0.5 + 7, y + h * 0.48, 3.2, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = '#0f172a'; ctx.fillRect(x, y, w, h);
    }
    ctx.restore();
  }

  function drawDilemmaIcon(ctx, icon, cx, cy, col) {
    ctx.save();
    // Subtle dark circular emblem medallion grounding the icon inside the card
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.strokeStyle = col;
    ctx.globalAlpha = 0.28;
    ctx.beginPath(); ctx.arc(cx, cy, 40, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 2.5; ctx.stroke();
    ctx.globalAlpha = 1;

    ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 4.5; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (icon === 'door') {
      // Bold duotone open exit door silhouette + motion arrow
      ctx.globalAlpha = 0.24;
      ctx.fillRect(cx - 18, cy - 26, 36, 52);
      ctx.globalAlpha = 1;
      ctx.strokeRect(cx - 18, cy - 26, 36, 52);
      ctx.beginPath();
      ctx.moveTo(cx - 18, cy - 26);
      ctx.lineTo(cx + 8, cy - 17);
      ctx.lineTo(cx + 8, cy + 21);
      ctx.lineTo(cx - 18, cy + 26);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#020617';
      ctx.beginPath(); ctx.arc(cx + 1, cy + 2, 3.8, 0, Math.PI * 2); ctx.fill();
    } else if (icon === 'lock') {
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(cx, cy - 10, 12, Math.PI, 0, false); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(cx - 20, cy - 10, 40, 32, 6); ctx.fill();
      ctx.fillStyle = '#020617';
      ctx.beginPath(); ctx.arc(cx, cy + 4, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(cx - 2, cy + 6, 4, 9);
    } else if (icon === 'ladder') {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(0.20);
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(-14, -26); ctx.lineTo(-14, 26);
      ctx.moveTo(14, -26); ctx.lineTo(14, 26);
      for (const ry of [-16, -5, 6, 17]) {
        ctx.moveTo(-14, ry); ctx.lineTo(14, ry);
      }
      ctx.stroke();
      ctx.restore();
    } else if (icon === 'phone') {
      ctx.beginPath(); ctx.roundRect(cx - 16, cy - 26, 32, 52, 6); ctx.fill();
      ctx.fillStyle = '#020617';
      ctx.fillRect(cx - 11, cy - 19, 22, 33);
      ctx.beginPath(); ctx.arc(cx, cy + 20, 3, 0, Math.PI * 2); ctx.fill();
    } else if (icon === 'eye') {
      ctx.beginPath();
      ctx.moveTo(cx - 28, cy);
      ctx.quadraticCurveTo(cx, cy - 22, cx + 28, cy);
      ctx.quadraticCurveTo(cx, cy + 22, cx - 28, cy);
      ctx.globalAlpha = 0.25; ctx.fill(); ctx.globalAlpha = 1; ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, 9, 0, Math.PI * 2); ctx.fill();
    } else if (icon === 'alarm') {
      // Bold solid commercial panic switch housing + prominent glowing push button
      ctx.globalAlpha = 0.22;
      ctx.beginPath(); ctx.roundRect(cx - 24, cy - 24, 48, 48, 9); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.roundRect(cx - 24, cy - 24, 48, 48, 9); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.arc(cx - 3, cy - 3, 4, 0, Math.PI * 2); ctx.fill();
    } else if (icon === 'elevator') {
      // Crisp vintage brass elevator cab doors + tiny up/down floor indicator triangles above
      ctx.globalAlpha = 0.22;
      ctx.beginPath(); ctx.roundRect(cx - 24, cy - 22, 48, 50, 6); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.roundRect(cx - 24, cy - 22, 48, 50, 6); ctx.stroke();
      // Center vertical sliding doors split seam + inner jamb panels
      ctx.beginPath();
      ctx.moveTo(cx, cy - 20); ctx.lineTo(cx, cy + 28);
      ctx.stroke();
      ctx.lineWidth = 2.5;
      ctx.strokeRect(cx - 17, cy - 13, 12, 32);
      ctx.strokeRect(cx + 5, cy - 13, 12, 32);
      // Up / down floor triangles above lintel
      ctx.beginPath();
      ctx.moveTo(cx - 12, cy - 28); ctx.lineTo(cx - 6, cy - 36); ctx.lineTo(cx, cy - 28);
      ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx + 2, cy - 35); ctx.lineTo(cx + 14, cy - 35); ctx.lineTo(cx + 8, cy - 27);
      ctx.closePath(); ctx.fill();
    } else if (icon === 'car') {
      // Crisp front-view sedan silhouette with glowing headlights & dead flat wipers
      ctx.globalAlpha = 0.22;
      ctx.beginPath();
      ctx.moveTo(cx - 24, cy + 12); ctx.lineTo(cx - 24, cy - 2);
      ctx.lineTo(cx - 16, cy - 20); ctx.lineTo(cx + 16, cy - 20);
      ctx.lineTo(cx + 24, cy - 2); ctx.lineTo(cx + 24, cy + 12);
      ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.stroke();
      // Windshield cutout
      ctx.fillStyle = '#020617';
      ctx.beginPath();
      ctx.moveTo(cx - 13, cy - 16); ctx.lineTo(cx + 13, cy - 16);
      ctx.lineTo(cx + 18, cy - 3); ctx.lineTo(cx - 18, cy - 3);
      ctx.closePath(); ctx.fill();
      // Headlights & tires
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(cx - 15, cy + 5, 4.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + 15, cy + 5, 4.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(cx - 22, cy + 12, 9, 8);
      ctx.fillRect(cx + 13, cy + 12, 9, 8);
    } else if (icon === 'house') {
      // Crisp gabled two-story house with dark upstairs bedroom window & front door
      ctx.globalAlpha = 0.22;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 27);
      ctx.lineTo(cx + 26, cy - 6);
      ctx.lineTo(cx + 21, cy - 6);
      ctx.lineTo(cx + 21, cy + 23);
      ctx.lineTo(cx - 21, cy + 23);
      ctx.lineTo(cx - 21, cy - 6);
      ctx.lineTo(cx - 26, cy - 6);
      ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.stroke();
      // Upstairs bedroom window + front door cutouts
      ctx.fillStyle = '#020617';
      ctx.fillRect(cx - 8, cy - 11, 16, 11);
      ctx.fillRect(cx - 6, cy + 6, 12, 17);
      ctx.strokeStyle = col; ctx.lineWidth = 2.2;
      ctx.strokeRect(cx - 8, cy - 11, 16, 11);
    } else if (icon === 'stairs') {
      // Crisp stepped wooden staircase silhouette with angled handrail
      ctx.globalAlpha = 0.24;
      ctx.beginPath();
      ctx.moveTo(cx - 24, cy + 20);
      ctx.lineTo(cx - 24, cy + 8);
      ctx.lineTo(cx - 10, cy + 8);
      ctx.lineTo(cx - 10, cy - 4);
      ctx.lineTo(cx + 4, cy - 4);
      ctx.lineTo(cx + 4, cy - 16);
      ctx.lineTo(cx + 22, cy - 16);
      ctx.lineTo(cx + 22, cy + 20);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.stroke();
      // Handrail sloping alongside steps
      ctx.strokeStyle = col;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(cx - 24, cy - 8);
      ctx.lineTo(cx + 12, cy - 28);
      ctx.stroke();
    } else if (icon === 'shower') {
      // Crisp overhead showerhead arc + pipe stem + slanted falling water drops
      ctx.strokeStyle = col;
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 18, cy - 24);
      ctx.lineTo(cx + 4, cy - 24);
      ctx.lineTo(cx + 4, cy - 16);
      ctx.stroke();
      ctx.globalAlpha = 0.28;
      ctx.beginPath();
      ctx.moveTo(cx - 12, cy - 8);
      ctx.arc(cx + 4, cy - 8, 16, Math.PI, 0, false);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.moveTo(cx - 12, cy - 8);
      ctx.arc(cx + 4, cy - 8, 16, Math.PI, 0, false);
      ctx.closePath();
      ctx.stroke();
      // 3 crisp falling water droplet streaks
      ctx.lineWidth = 2.6;
      for (const [dx, dy0, dy1] of [[-9, 2, 16], [4, 5, 21], [17, 2, 16]]) {
        ctx.beginPath();
        ctx.moveTo(cx + dx, cy + dy0);
        ctx.lineTo(cx + dx + (dx === 4 ? 0 : dx > 0 ? 4 : -4), cy + dy1);
        ctx.stroke();
      }
    } else if (icon === 'bulb') {
      // Crisp hanging tungsten basement bulb + screw socket + subtle glow rays
      ctx.strokeStyle = col;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 28);
      ctx.lineTo(cx, cy - 18);
      ctx.stroke();
      ctx.globalAlpha = 0.28;
      ctx.beginPath();
      ctx.arc(cx, cy - 2, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(cx, cy - 2, 15, Math.PI * 0.72, Math.PI * 2.28, false);
      ctx.lineTo(cx + 8, cy + 16);
      ctx.lineTo(cx - 8, cy + 16);
      ctx.closePath();
      ctx.stroke();
      ctx.strokeRect(cx - 7, cy + 16, 14, 8);
      ctx.lineWidth = 2.2;
      for (const [x1, y1, x2, y2] of [[-24, -2, -19, -2], [19, -2, 24, -2], [-18, -18, -14, -14], [14, -14, 18, -18]]) {
        ctx.beginPath(); ctx.moveTo(cx + x1, cy + y1); ctx.lineTo(cx + x2, cy + y2); ctx.stroke();
      }
    } else if (icon === 'garage') {
      // Crisp gabled attached garage silhouette with sectional roll-up door slats
      ctx.globalAlpha = 0.24;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 26);
      ctx.lineTo(cx + 26, cy - 6);
      ctx.lineTo(cx + 22, cy - 6);
      ctx.lineTo(cx + 22, cy + 22);
      ctx.lineTo(cx - 22, cy + 22);
      ctx.lineTo(cx - 22, cy - 6);
      ctx.lineTo(cx - 26, cy - 6);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.stroke();
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.4;
      ctx.strokeRect(cx - 14, cy - 1, 28, 23);
      for (const dy of [5, 11, 17]) {
        ctx.beginPath(); ctx.moveTo(cx - 14, cy + dy); ctx.lineTo(cx + 14, cy + dy); ctx.stroke();
      }
    } else if (icon === 'snow') {
      // Crisp 6-branch geometric winter snowflake crystal
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.8;
      ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        const ang = (i * Math.PI) / 3;
        const dx = Math.cos(ang) * 22, dy = Math.sin(ang) * 22;
        ctx.beginPath(); ctx.moveTo(cx - dx, cy - dy); ctx.lineTo(cx + dx, cy + dy); ctx.stroke();
      }
      for (let i = 0; i < 6; i++) {
        const ang = (i * Math.PI) / 3;
        const px = cx + Math.cos(ang) * 14, py = cy + Math.sin(ang) * 14;
        for (const s of [-0.65, 0.65]) {
          ctx.beginPath(); ctx.moveTo(px, py);
          ctx.lineTo(px + Math.cos(ang + Math.PI + s) * 7, py + Math.sin(ang + Math.PI + s) * 7);
          ctx.stroke();
        }
      }
    } else if (icon === 'crib') {
      // Crisp wooden slatted baby crib + hanging nursery star
      ctx.strokeStyle = col;
      ctx.fillStyle = col;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 26); ctx.lineTo(cx, cy - 12);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy - 11, 5, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.22;
      ctx.fillRect(cx - 22, cy - 2, 44, 24);
      ctx.globalAlpha = 1;
      ctx.strokeRect(cx - 22, cy - 2, 44, 24);
      ctx.lineWidth = 2.6;
      for (const sx of [-13, -4, 4, 13]) {
        ctx.beginPath(); ctx.moveTo(cx + sx, cy - 2); ctx.lineTo(cx + sx, cy + 20); ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(cx - 22, cy + 22); ctx.lineTo(cx - 22, cy + 27);
      ctx.moveTo(cx + 22, cy + 22); ctx.lineTo(cx + 22, cy + 27);
      ctx.stroke();
    } else if (icon === 'bed') {
      // Bold unmistakable headboard + duvet mattress + pillow icon
      ctx.strokeStyle = col;
      ctx.fillStyle = col;
      ctx.lineWidth = 4.2;
      ctx.globalAlpha = 0.26;
      ctx.beginPath(); ctx.roundRect(cx - 22, cy + 0, 44, 16, 5); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.moveTo(cx - 24, cy - 18); ctx.lineTo(cx - 24, cy + 22);
      ctx.moveTo(cx - 24, cy + 15); ctx.lineTo(cx + 24, cy + 15);
      ctx.moveTo(cx + 24, cy + 1); ctx.lineTo(cx + 24, cy + 22);
      ctx.stroke();
      ctx.beginPath(); ctx.roundRect(cx - 18, cy - 10, 18, 12, 5); ctx.fill();
      ctx.globalAlpha = 0.72;
      ctx.beginPath(); ctx.roundRect(cx + 2, cy - 2, 18, 12, 4); ctx.fill();
      ctx.globalAlpha = 1;
    } else if (icon === 'stop') {
      // Bold chamfered octagonal elevator emergency STOP plate + recessed push-knob
      ctx.strokeStyle = col;
      ctx.fillStyle = col;
      ctx.lineWidth = 4.0;
      const r = 24, k = 10;
      ctx.beginPath();
      ctx.moveTo(cx - k, cy - r); ctx.lineTo(cx + k, cy - r);
      ctx.lineTo(cx + r, cy - k); ctx.lineTo(cx + r, cy + k);
      ctx.lineTo(cx + k, cy + r); ctx.lineTo(cx - k, cy + r);
      ctx.lineTo(cx - r, cy + k); ctx.lineTo(cx - r, cy - k);
      ctx.closePath();
      ctx.globalAlpha = 0.22; ctx.fill();
      ctx.globalAlpha = 1; ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, 12, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#020617'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(cx, cy, 7, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }

  // ---- BEAT-TRIGGERED CONTEXTUAL IN-SCENE OVERLAYS (`beat.overlay` object OR array) ----
  function drawContextualOverlay(ctx, state) {
    const { beat } = state;
    if (!beat || !beat.overlay) return;
    const list = Array.isArray(beat.overlay) ? beat.overlay : [beat.overlay];
    for (let i = 0; i < list.length; i++) {
      const raw = list[i];
      if (!raw) continue;
      const cfg = typeof raw === 'string' ? { type: raw } : raw;
      if (cfg && cfg.type) drawSingleOverlay(ctx, state, cfg);
    }
  }

  function drawSingleOverlay(ctx, state, cfg) {
    const { beat, beatProgress, globalTime } = state;
    const type = cfg.type;
    if (!type) return;

    if (type === 'silence_stopwatch_ecg') {
      const cx = cfg.x ?? 468;
      const cy = cfg.y ?? 540;
      const R = cfg.radius ?? 108;
      const maxSec = cfg.maxSec ?? 4;
      const curSec = Math.min(maxSec, Math.max(1, Math.floor(beatProgress * (maxSec + 0.85)) + 1));

      ctx.save();
      // Subtle crimson aura behind stopwatch
      const glow = ctx.createRadialGradient(cx, cy, 18, cx, cy, R + 85);
      glow.addColorStop(0, 'rgba(220,38,38,0.28)');
      glow.addColorStop(1, 'rgba(220,38,38,0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(cx, cy, R + 85, 0, Math.PI * 2); ctx.fill();

      // Dark translucent dial face
      ctx.fillStyle = 'rgba(10,12,18,0.68)';
      ctx.beginPath(); ctx.arc(cx, cy, R - 10, 0, Math.PI * 2); ctx.fill();

      // 36 radial perimeter ticks sweeping bright crimson with elapsed progress
      const ticks = 36;
      const litTicks = Math.floor(beatProgress * ticks);
      for (let i = 0; i < ticks; i++) {
        const ang = -Math.PI / 2 + (i / ticks) * Math.PI * 2;
        const isMajor = i % 3 === 0;
        const rIn = R - (isMajor ? 22 : 14);
        const rOut = R + (isMajor ? 10 : 4);
        ctx.strokeStyle = i <= litTicks ? '#ef4444' : 'rgba(239,68,68,0.28)';
        ctx.lineWidth = isMajor ? 5 : 3;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * rIn, cy + Math.sin(ang) * rIn);
        ctx.lineTo(cx + Math.cos(ang) * rOut, cy + Math.sin(ang) * rOut);
        ctx.stroke();
      }

      // Live counting seconds integer + SEC subtitle
      ctx.fillStyle = '#ef4444';
      ctx.shadowColor = 'rgba(239,68,68,0.75)';
      ctx.shadowBlur = 18;
      ctx.font = '900 94px "Montserrat", "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(curSec), cx, cy - 10);
      ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(252,165,165,0.88)';
      ctx.font = '800 26px monospace';
      ctx.fillText(cfg.unit || 'SEC', cx, cy + 56);

      // Full-width live glowing red ECG flatline + nervous heartbeat spike right beneath dial
      const ecgY = cy + R + 48;
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 4.5;
      ctx.shadowColor = 'rgba(239,68,68,0.8)';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      const leftX = 64, rightX = 856;
      const sweepPos = ((globalTime * 0.85) % 1);
      for (let x = leftX; x <= rightX; x += 6) {
        const u = (x - leftX) / (rightX - leftX);
        const d = u - sweepPos;
        let dy = 0;
        if (Math.abs(d) < 0.045) {
          const k = (d + 0.045) / 0.09; // 0..1
          if (k < 0.25) dy = -12 * Math.sin(k * Math.PI * 4);
          else if (k < 0.42) dy = 20;
          else if (k < 0.60) dy = -58;
          else if (k < 0.78) dy = 28;
          else dy = -10;
        }
        if (x === leftX) ctx.moveTo(x, ecgY + dy);
        else ctx.lineTo(x, ecgY + dy);
      }
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (type === 'sonar_ring') {
      const cx = cfg.x ?? 540;
      const cy = cfg.y ?? 920;
      const waves = cfg.waves ?? 3;
      ctx.save();
      for (let i = 0; i < waves; i++) {
        const phase = ((beatProgress * 1.45 + i / waves) % 1);
        const r = 45 + phase * (cfg.maxRadius ?? 520);
        const alpha = Math.pow(1 - phase, 1.35) * 0.9;
        ctx.strokeStyle = `rgba(239,68,68,${alpha})`;
        ctx.lineWidth = Math.max(3, 12 * (1 - phase));
        ctx.shadowColor = 'rgba(239,68,68,0.65)';
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.shadowBlur = 0;

      // Optional kinetic popText ("BZZZ", "CLICK", "THUD") + vibration arcs
      if (cfg.popText) {
        const tx = cx + Math.sin(globalTime * 75) * 6;
        const ty = (cfg.textY ?? (cy - 270)) + Math.cos(globalTime * 68) * 5;
        const popScale = beatProgress < 0.14 ? (0.75 + (beatProgress / 0.14) * 0.35) : 1.0;
        ctx.translate(tx, ty);
        ctx.scale(popScale, popScale);
        ctx.font = '900 96px "Montserrat", "Arial Black", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#020617';
        ctx.lineWidth = 16;
        const txt = String(cfg.popText).toUpperCase();
        ctx.strokeText(txt, 0, 0);
        ctx.fillStyle = cfg.textColor || '#f8fafc';
        ctx.fillText(txt, 0, 0);

        // Vibration parentheses flanking text
        const tw = ctx.measureText(txt).width * 0.5 + 34;
        ctx.strokeStyle = 'rgba(248,250,252,0.8)';
        ctx.lineWidth = 6;
        for (const side of [-1, 1]) {
          for (let k = 0; k < 2; k++) {
            const rad = 28 + k * 20;
            ctx.beginPath();
            ctx.arc(side * tw, 0, rad, side < 0 ? Math.PI * 0.72 : -Math.PI * 0.28, side < 0 ? Math.PI * 1.28 : Math.PI * 0.28);
            ctx.stroke();
          }
        }
      }
      ctx.restore();
      return;
    }

    if (type === 'red_marker_annotation') {
      const cx = cfg.x ?? 540;
      const cy = cfg.y ?? 695;
      const rx = cfg.rx ?? (cfg.radius ? cfg.radius * 1.55 : 318);
      const ry = cfg.ry ?? (cfg.radius ? cfg.radius * 0.84 : 98);
      const label = cfg.label || '?';
      const drawP = Math.min(1, Math.max(0, (beatProgress - 0.06) / 0.38));
      if (drawP <= 0) return;

      ctx.save();
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.shadowColor = 'rgba(239,68,68,0.68)';
      ctx.shadowBlur = 14;

      // Wide hand-drawn crimson ellipse framing box labels cleanly without slicing through text!
      const segs = 42;
      const maxSeg = Math.max(1, Math.floor(segs * drawP));
      ctx.beginPath();
      for (let i = 0; i <= maxSeg; i++) {
        const u = i / segs;
        const ang = -Math.PI * 0.65 + u * Math.PI * 2.12;
        const wob = 1 + Math.sin(u * Math.PI * 5) * 0.032;
        const px = cx + Math.cos(ang) * rx * wob;
        const py = cy + Math.sin(ang) * ry * wob;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Animated "?" or label cleanly ABOVE the crimson ellipse (cy - ry - 26)
      if (drawP > 0.42) {
        const lblAlpha = Math.min(1, (drawP - 0.42) / 0.35);
        ctx.globalAlpha = lblAlpha;
        ctx.fillStyle = '#ef4444';
        ctx.font = label.length <= 2
          ? '900 96px "Montserrat", "Arial Black", sans-serif'
          : '900 42px "Montserrat", "Arial Black", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.shadowColor = 'rgba(0,0,0,0.92)';
        ctx.shadowBlur = 10;
        ctx.fillText(String(label).toUpperCase(), cfg.labelX ?? cx, cfg.labelY ?? (cy - ry - 26));
      }
      ctx.restore();
      return;
    }

    if (type === 'cliffhanger_cta') {
      const startP = cfg.startProg ?? 0.72;
      if (!state.blackSnap && beatProgress < startP) return;
      const localP = state.blackSnap
        ? 1
        : Math.max(0, Math.min(1, (beatProgress - startP) / Math.max(0.05, 1 - startP)));
      const enter = 1 - Math.pow(1 - Math.min(1, localP * 3.8), 3);
      const slideY = (1 - enter) * 34;
      const alpha = Math.min(1, enter * 1.15);

      // Universal YT Shorts + TikTok safe zone: x: 48..888, y: 288..1248
      const bw = 744, bh = 188, cx = 444, cy = (cfg.y ?? 1136) + slideY;
      const left = cx - bw / 2;
      const top = cy - bh / 2;

      ctx.save();
      ctx.globalAlpha = alpha;

      // Obsidian card body with deep shadow & crimson frame
      ctx.shadowColor = 'rgba(0,0,0,0.88)';
      ctx.shadowBlur = 28;
      ctx.shadowOffsetY = 10;
      ctx.fillStyle = 'rgba(6, 9, 16, 0.94)';
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(left, top, bw, bh, 16);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      ctx.stroke();

      // Subtle crimson inner top glow clipped cleanly to card
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(left, top, bw, bh, 16);
      ctx.clip();
      const glow = ctx.createRadialGradient(cx, top, 16, cx, top + 20, bw * 0.56);
      glow.addColorStop(0, 'rgba(239,68,68,0.22)');
      glow.addColorStop(1, 'rgba(239,68,68,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(left, top, bw, bh);
      ctx.restore();

      // Solid crimson left accent tab
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.roundRect(left, top, 14, bh, [16, 0, 0, 16]);
      ctx.fill();

      // Top eyebrow row with blinking red REC dot + kicker text
      const kicker = String(cfg.kicker || '').toUpperCase();
      ctx.font = '800 22px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const kickerW = ctx.measureText(kicker).width;
      const dotX = (cx + 8) - kickerW / 2 - 18;
      const recOn = Math.sin(globalTime * 7.5) > -0.35 ? 1 : 0.35;
      ctx.fillStyle = `rgba(239,68,68,${recOn})`;
      ctx.shadowColor = 'rgba(239,68,68,0.9)';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(dotX, cy - 54, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#fca5a5';
      ctx.fillText(kicker, cx + 8, cy - 54, bw - 88);

      // Main bold headline
      const headline = String(cfg.headline || '').toUpperCase();
      ctx.font = '900 44px "Montserrat", "Poppins", "Segoe UI Black", "Arial Black", sans-serif';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 6;
      ctx.strokeText(headline, cx + 6, cy + 2, bw - 64);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(headline, cx + 6, cy + 2, bw - 64);

      // Bottom amber subline
      const subline = String(cfg.subline || '').toUpperCase();
      ctx.font = '800 23px Consolas, monospace';
      ctx.fillStyle = '#facc15';
      ctx.fillText(subline, cx + 6, cy + 58, bw - 64);

      ctx.restore();
      return;
    }

    if (type === 'cold_open_hook') {
      // High-impact 0-2.5s upper-stage shock kicker badge (chamfered crimson/obsidian matching cover thumbnails!)
      const startP = cfg.startProg ?? 0.0;
      const endP = cfg.endProg ?? 1.01;
      if (beatProgress < startP || beatProgress > endP) return;
      const slamP = Math.min(1, (beatProgress - startP) / 0.14);
      const scale = slamP < 1 ? 1.16 - 0.16 * (1 - Math.pow(1 - slamP, 3)) : 1.0;
      const bw = cfg.w ?? 740, bh = 66;
      const cx = cfg.x ?? 464, cy = cfg.y ?? 462;
      const ch = 16;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(scale, scale);

      ctx.shadowColor = 'rgba(0,0,0,0.9)';
      ctx.shadowBlur = 22;
      ctx.fillStyle = 'rgba(7, 11, 20, 0.94)';
      ctx.strokeStyle = cfg.borderColor || '#ef4444';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-bw / 2 + ch, -bh / 2);
      ctx.lineTo(bw / 2 - ch, -bh / 2);
      ctx.lineTo(bw / 2, -bh / 2 + ch);
      ctx.lineTo(bw / 2, bh / 2 - ch);
      ctx.lineTo(bw / 2 - ch, bh / 2);
      ctx.lineTo(-bw / 2 + ch, bh / 2);
      ctx.lineTo(-bw / 2, bh / 2 - ch);
      ctx.lineTo(-bw / 2, -bh / 2 + ch);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.stroke();

      ctx.fillStyle = cfg.textColor || '#f8fafc';
      ctx.font = '900 30px "Montserrat", "Poppins", "Segoe UI Black", "Arial Black", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(cfg.text || '').toUpperCase(), 0, 1, bw - 48);
      ctx.restore();
      return;
    }

    if (type === 'pip_action_card') {
      // Ref 4-style framed Picture-in-Picture inset action card + optional bottom meter bar
      const w = cfg.w ?? 388, h = cfg.h ?? 272;
      const cx = cfg.x ?? 468, cy = cfg.y ?? 615;
      const left = cx - w / 2, top = cy - h / 2;
      const enterP = Math.min(1, beatProgress / 0.16);
      const scale = 0.88 + 0.12 * (1 - Math.pow(1 - enterP, 3));
      const borderCol = cfg.tone === 'danger' ? '#ef4444' : (cfg.tone === 'info' ? '#38bdf8' : '#f59e0b');

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(scale, scale);
      ctx.translate(-cx, -cy);

      ctx.shadowColor = 'rgba(0,0,0,0.88)';
      ctx.shadowBlur = 24;
      ctx.fillStyle = 'rgba(6, 9, 17, 0.96)';
      ctx.strokeStyle = borderCol;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(left, top, w, h, 14);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.stroke();

      // Header band
      ctx.fillStyle = borderCol;
      ctx.beginPath();
      ctx.roundRect(left + 14, top + 12, Math.min(w - 28, Math.max(150, String(cfg.title || '').length * 14 + 26)), 30, 6);
      ctx.fill();
      ctx.fillStyle = '#020617';
      ctx.font = '900 18px Consolas, "Courier New", monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(cfg.title || 'LIVE CAM').toUpperCase(), left + 26, top + 28, w - 52);

      // Inner procedural visual
      const hasBar = !!cfg.barLabel;
      const visH = hasBar ? h - 102 : h - 66;
      drawPipMiniVisual(ctx, cfg.visual || 'rain_street', left + 14, top + 50, w - 28, visH, beatProgress, globalTime);

      // Optional bottom progress / status bar (e.g. "DEADBOLT: TURNING")
      if (hasBar) {
        const barY = top + h - 42;
        ctx.fillStyle = 'rgba(15,23,42,0.95)';
        ctx.beginPath(); ctx.roundRect(left + 14, barY, w - 28, 28, 6); ctx.fill();
        const fillRatio = Math.max(0.08, Math.min(1, typeof cfg.barFill === 'number' ? cfg.barFill : beatProgress));
        ctx.fillStyle = borderCol;
        ctx.globalAlpha = 0.28;
        ctx.beginPath(); ctx.roundRect(left + 14, barY, (w - 28) * fillRatio, 28, 6); ctx.fill();
        ctx.globalAlpha = 1;
        ctx.font = '900 16px Consolas, monospace';
        ctx.fillStyle = '#e2e8f0';
        ctx.textAlign = 'left';
        ctx.fillText(String(cfg.barLabel).toUpperCase(), left + 24, barY + 15);
        if (cfg.barValue) {
          ctx.fillStyle = borderCol;
          ctx.textAlign = 'right';
          ctx.fillText(String(cfg.barValue).toUpperCase(), left + w - 24, barY + 15);
        }
      }
      ctx.restore();
      return;
    }

    if (type === 'evidence_stamp') {
      // Ref 2/3-style tilted kinetic slamming stamp (COAT: DRY, DODGED, KNEW LIGHT, FAKE)
      const startP = cfg.startProg ?? 0.06;
      const endP = cfg.endProg ?? 1.01;
      if (beatProgress < startP || beatProgress > endP) return;
      const localP = Math.min(1, (beatProgress - startP) / 0.14);
      const scaleBase = cfg.scale ?? 0.88;
      const scale = (localP < 1 ? 1.55 - 0.55 * (1 - Math.pow(1 - localP, 3)) : 1.0) * scaleBase;
      const alpha = Math.min(1, localP * 2.6);
      const tone = cfg.tone || 'danger';
      const col = tone === 'warn' ? '#facc15' : (tone === 'ok' ? '#22c55e' : (tone === 'info' ? '#38bdf8' : '#ef4444'));
      const txt = String(cfg.text || 'CLUE').toUpperCase();
      const tilt = ((cfg.angleDeg ?? -5) * Math.PI) / 180;

      ctx.save();
      ctx.translate(cfg.x ?? 468, cfg.y ?? 432);
      ctx.rotate(tilt);
      ctx.scale(scale, scale);
      ctx.globalAlpha = alpha;
      ctx.font = '900 40px "Montserrat", "Poppins", "Arial Black", sans-serif';
      const tw = ctx.measureText(txt).width;
      const bw = Math.min(620, tw + 52), bh = 68;

      ctx.shadowColor = 'rgba(0,0,0,0.92)';
      ctx.shadowBlur = 18;
      ctx.fillStyle = 'rgba(6, 9, 16, 0.94)';
      ctx.strokeStyle = col;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(-bw / 2, -bh / 2, bw, bh, 10);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.stroke();

      ctx.lineWidth = 2;
      ctx.globalAlpha = alpha * 0.65;
      ctx.beginPath();
      ctx.roundRect(-bw / 2 + 8, -bh / 2 + 8, bw - 16, bh - 16, 6);
      ctx.stroke();

      ctx.globalAlpha = alpha;
      ctx.fillStyle = col;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(txt, 0, 2, bw - 34);
      ctx.restore();
      return;
    }

    if (type === 'speech_bubble') {
      // Comic-noir rounded speech bubble with startProg/endProg gating so it clears instantly on shot cuts!
      const startP = cfg.startProg ?? 0.0;
      const endP = cfg.endProg ?? 1.01;
      if (beatProgress < startP || beatProgress > endP) return;
      const cx = cfg.x ?? 468, cy = cfg.y ?? 420;
      const maxW = Math.min(540, cfg.maxW ?? 480);
      const tone = cfg.tone || 'dark';
      const bg = tone === 'light' ? '#f8fafc' : (tone === 'danger' ? '#1c0a0e' : 'rgba(7,11,20,0.96)');
      const border = tone === 'danger' ? '#ef4444' : (tone === 'light' ? '#0f172a' : '#f8fafc');
      const fg = tone === 'light' ? '#0f172a' : (tone === 'danger' ? '#fecaca' : '#f8fafc');
      const tail = cfg.tail || 'down';
      const enterP = Math.min(1, (beatProgress - startP) / 0.12);
      const scale = 0.88 + 0.12 * (1 - Math.pow(1 - enterP, 3));

      ctx.save();
      ctx.font = '900 26px "Montserrat", "Poppins", "Arial Black", sans-serif';
      const lines = wrapHudLines(ctx, cfg.text || '', maxW - 44);
      const lineH = 33;
      const longestW = lines.reduce((m, s) => Math.max(m, ctx.measureText(s).width), 110);
      const bw = Math.min(maxW, longestW + 46);
      const bh = Math.max(54, lines.length * lineH + 26);
      const left = cx - bw / 2, top = cy - bh / 2;

      ctx.translate(cx, cy);
      ctx.scale(scale, scale);
      ctx.translate(-cx, -cy);

      ctx.shadowColor = 'rgba(0,0,0,0.88)';
      ctx.shadowBlur = 16;
      ctx.fillStyle = bg;
      ctx.strokeStyle = border;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(left, top, bw, bh, 16);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.stroke();

      if (tail !== 'none') {
        ctx.fillStyle = bg;
        ctx.strokeStyle = border;
        ctx.lineWidth = 4;
        ctx.beginPath();
        if (tail === 'down') {
          ctx.moveTo(cx - 13, top + bh - 2);
          ctx.lineTo(cx, top + bh + 18);
          ctx.lineTo(cx + 13, top + bh - 2);
        } else if (tail === 'left') {
          ctx.moveTo(left + 2, cy - 10);
          ctx.lineTo(left - 20, cy + 4);
          ctx.lineTo(left + 2, cy + 14);
        } else if (tail === 'right') {
          ctx.moveTo(left + bw - 2, cy - 10);
          ctx.lineTo(left + bw + 20, cy + 4);
          ctx.lineTo(left + bw - 2, cy + 14);
        }
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = bg;
        if (tail === 'down') ctx.fillRect(cx - 11, top + bh - 5, 22, 7);
        else if (tail === 'left') ctx.fillRect(left - 2, cy - 8, 7, 19);
        else if (tail === 'right') ctx.fillRect(left + bw - 5, cy - 8, 7, 19);
      }

      ctx.fillStyle = fg;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const startY = cy - ((lines.length - 1) * lineH) / 2 + 1;
      lines.forEach((ln, idx) => ctx.fillText(ln, cx, startY + idx * lineH, bw - 28));
      ctx.restore();
      return;
    }

    if (type === 'dilemma_countdown') {
      // Ending Engine A — Strictly inside x: 48..844, y: 294..1176 (72px clear above y=1248 bottom danger zone!)
      const totalSec = cfg.seconds ?? 5;
      const beatDurSec = (beat && beat.dur) ? Number(beat.dur) : (totalSec + 1.0);
      const elapsedSec = beatProgress * beatDurSec;
      const rawLeft = totalSec - Math.floor(elapsedSec);
      const secsLeft = elapsedSec >= totalSec ? 0 : Math.max(0, Math.min(totalSec, rawLeft));
      const frac = Math.max(0, Math.min(1, 1 - (elapsedSec / Math.max(0.5, totalSec))));
      const urgent = secsLeft <= 2;
      const isZero = secsLeft === 0;
      const tickPulse = isZero
        ? (1.10 + 0.06 * Math.sin(globalTime * 22))
        : (1 + (urgent ? 0.12 : 0.08) * Math.pow(Math.max(0, Math.cos((elapsedSec % 1) * Math.PI * 2)), 4));
      const centerX = 468;

      ctx.save();
      // Subtle localized dim only — preserve atmospheric background art!
      ctx.fillStyle = 'rgba(3, 6, 12, 0.16)';
      ctx.fillRect(0, 0, W, H);

      // 1. Bold mobile-legible topLabel banner + countdown ring strictly inside TikTok/Reels safe zone (x: 64..872, 16px clear inside x=48..888!)
      const hasTopLabel = !!cfg.topLabel;
      if (hasTopLabel) {
        const lblW = 808, lblH = 54;
        ctx.save();
        ctx.fillStyle = 'rgba(7, 11, 20, 0.96)';
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.roundRect(centerX - lblW / 2, 288, lblW, lblH, 13);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ff6b6b';
        ctx.font = '900 30px "Montserrat", "Arial Black", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(cfg.topLabel).toUpperCase(), centerX, 316, lblW - 44);
        ctx.restore();
      }
      const rCy = hasTopLabel ? 392 : 356;
      const rR = hasTopLabel ? 38 : 44;
      ctx.save();
      ctx.translate(centerX, rCy);
      ctx.scale(tickPulse, tickPulse);
      ctx.fillStyle = isZero ? 'rgba(127, 29, 29, 0.97)' : 'rgba(7, 11, 20, 0.97)';
      ctx.beginPath(); ctx.arc(0, 0, rR, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = isZero ? '#ef4444' : 'rgba(239,68,68,0.34)';
      ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(0, 0, rR - 5, 0, Math.PI * 2); ctx.stroke();
      if (frac > 0.005) {
        ctx.strokeStyle = urgent ? '#ef4444' : '#facc15';
        ctx.lineWidth = 8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 0, rR - 5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
        ctx.stroke();
      }
      ctx.fillStyle = isZero ? '#fef08a' : '#ffffff';
      ctx.font = hasTopLabel ? '900 38px "Montserrat", "Arial Black", sans-serif' : '900 44px "Montserrat", "Arial Black", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(secsLeft), 0, 2);
      ctx.restore();

      // Center vertical divider cleanly between countdown ring bottom (430) and card top
      ctx.strokeStyle = 'rgba(248,250,252,0.22)';
      const maxBadges = Math.max(
        Array.isArray(cfg.left && cfg.left.badges) ? cfg.left.badges.length : 0,
        Array.isArray(cfg.right && cfg.right.badges) ? cfg.right.badges.length : 0
      );
      const hasThree = maxBadges >= 3;
      const cardY = hasThree ? 454 : 468;
      const cardH = hasThree ? 556 : 508;

      ctx.lineWidth = 3;
      ctx.setLineDash([12, 10]);
      ctx.beginPath(); ctx.moveTo(centerX, cardY); ctx.lineTo(centerX, cardY + cardH); ctx.stroke();
      ctx.setLineDash([]);

      // 2. Symmetrically balanced Side-by-Side Cards strictly inside safe span x: 64..872 (center = 468, 16px clear inside x=48..888!)
      const cards = [
        { side: cfg.left || {}, x: 64, w: 390, accent: '#38bdf8', keyDef: 'A' },
        { side: cfg.right || {}, x: 482, w: 390, accent: '#ef4444', keyDef: 'B' },
      ];
      cards.forEach(({ side, x, w, accent, keyDef }) => {
        const y = cardY, h = cardH, cx = x + w / 2;
        ctx.save();
        ctx.fillStyle = 'rgba(7, 11, 20, 0.94)';
        ctx.strokeStyle = accent;
        ctx.lineWidth = urgent ? 5.2 : 4.5;
        ctx.shadowColor = accent;
        ctx.shadowBlur = urgent ? 18 : 14;
        ctx.beginPath(); ctx.roundRect(x, y, w, h, 20); ctx.fill();
        ctx.shadowBlur = 0;
        ctx.stroke();
        ctx.restore();

        // Key circle badge (A / B)
        ctx.fillStyle = accent;
        ctx.beginPath(); ctx.arc(cx, y + 48, 34, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#020617';
        ctx.font = '900 42px "Montserrat", "Arial Black", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(side.key || keyDef).toUpperCase(), cx, y + 50);

        // Crisp duotone emblem icon
        drawDilemmaIcon(ctx, side.icon || (keyDef === 'A' ? 'door' : 'lock'), cx, y + 128, accent);

        // Bold choice title with generous horizontal padding
        ctx.fillStyle = '#ffffff';
        ctx.font = '900 30px "Montserrat", "Poppins", "Arial Black", sans-serif';
        const titleLines = wrapHudLines(ctx, String(side.title || '').toUpperCase(), w - 44);
        const titleBaseY = titleLines.length >= 2 ? (y + 196) : (y + 214);
        titleLines.slice(0, 2).forEach((ln, li) => {
          ctx.fillText(ln, cx, titleBaseY + li * 34, w - 42);
        });

        // Clean high-contrast header + divider
        const hdrY = hasThree ? (y + 272) : (y + 292);
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '900 23px Consolas, "Courier New", monospace';
        ctx.fillText(String(side.riskLabel || 'RISK:').toUpperCase(), cx, hdrY, w - 44);
        ctx.fillStyle = 'rgba(148,163,184,0.30)';
        ctx.fillRect(x + 20, hdrY + 20, w - 40, 2);

        // Crisp mobile-legible stacked clue pills (1 clue per row, 28px bold, balanced horizontal margins!)
        const badges = Array.isArray(side.badges) ? side.badges.slice(0, 3) : [];
        const rowStart = hasThree ? (y + 340) : (y + 362);
        const rowStep = hasThree ? 74 : 78;
        const pillH = hasThree ? 60 : 62;
        const pillFont = hasThree ? '900 27px Consolas, "Courier New", monospace' : '900 26px Consolas, "Courier New", monospace';
        badges.forEach((bTxt, bi) => {
          const raw = String(bTxt || '').trim();
          const isPro = raw.startsWith('✓') || raw.startsWith('+');
          const isCon = raw.startsWith('✗') || raw.startsWith('✕') || raw.startsWith('-');
          const labelTxt = (isPro || isCon) ? raw.slice(1).trim().toUpperCase() : raw.toUpperCase();
          const barCol = isPro ? '#22c55e' : (isCon ? '#ef4444' : accent);
          const txtCol = isPro ? '#bbf7d0' : (isCon ? '#fecaca' : '#fef08a');
          const by = rowStart + bi * rowStep;
          ctx.fillStyle = isPro ? 'rgba(12, 34, 26, 0.94)' : (isCon ? 'rgba(42, 11, 18, 0.94)' : 'rgba(15, 23, 42, 0.92)');
          ctx.beginPath(); ctx.roundRect(x + 16, by - pillH / 2, w - 32, pillH, 10); ctx.fill();
          ctx.fillStyle = barCol;
          ctx.beginPath(); ctx.roundRect(x + 16, by - pillH / 2, 9, pillH, [10, 0, 0, 10]); ctx.fill();

          if (isPro || isCon) {
            const icX = x + 46;
            const icY = by;
            ctx.save();
            ctx.strokeStyle = barCol;
            ctx.lineWidth = 4.4;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.beginPath();
            if (isPro) {
              ctx.moveTo(icX - 9, icY + 1);
              ctx.lineTo(icX - 2, icY + 8);
              ctx.lineTo(icX + 10, icY - 8);
            } else {
              ctx.moveTo(icX - 8, icY - 8);
              ctx.lineTo(icX + 8, icY + 8);
              ctx.moveTo(icX + 8, icY - 8);
              ctx.lineTo(icX - 8, icY + 8);
            }
            ctx.stroke();
            ctx.restore();

            ctx.fillStyle = txtCol;
            ctx.font = pillFont;
            ctx.textAlign = 'left';
            ctx.fillText(labelTxt, x + 68, by + 1, w - 92);
            ctx.textAlign = 'center';
          } else {
            ctx.fillStyle = txtCol;
            ctx.font = pillFont;
            ctx.fillText(labelTxt, cx + 6, by + 1, w - 48);
          }
        });
      });

      // 3. Bottom-center pulsing Comment CTA Pill spanning x: 52..860 (center = 456, 28px clear inside x=888 rail & 96px clear above y=1248!)
      const ctaY = hasThree ? 1094 : 1054;
      ctx.save();
      ctx.translate(centerX, ctaY);
      ctx.scale(1 + 0.022 * Math.sin(globalTime * 8), 1 + 0.022 * Math.sin(globalTime * 8));
      ctx.fillStyle = 'rgba(6, 9, 17, 0.96)';
      ctx.strokeStyle = urgent ? '#ef4444' : '#facc15';
      ctx.lineWidth = 4.5;
      ctx.shadowColor = urgent ? 'rgba(239,68,68,0.55)' : 'rgba(250,204,21,0.45)';
      ctx.shadowBlur = 18;
      ctx.beginPath(); ctx.roundRect(-404, -54, 808, 108, 18); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 42px "Montserrat", "Poppins", "Arial Black", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(cfg.prompt || 'COMMENT A OR B').toUpperCase(), 0, -14, 710);

      ctx.fillStyle = '#fef08a';
      ctx.font = '900 26px Consolas, monospace';
      ctx.fillText(String(cfg.subprompt || '@BEHINDTHELATCH').toUpperCase(), 0, 28, 710);
      ctx.restore();

      ctx.restore();
      return;
    }
  }

  function drawSafeZoneHudAndCaptions(ctx, state) {
    const { beat, clip, beatProgress, clipLocalTime, globalTime, totalDuration, liveBpm, showSafeZoneGuide } = state;
    const look = (clip && clip.look) || {};
    const accent = look.accentHex || '#ef4444';
    const isMinimal = !!(state.minimalHud || (clip && clip.hudStyle === 'minimal'));
    const isWordless = !!(state.wordless || (beat && beat.wordless));

    // UNIVERSAL YT SHORTS + TIKTOK SAFE ZONE: x = 48..888 (width 840, center 468), y = 288..1248
    const SAFE_X = 48;
    const SAFE_W = 840;
    const SAFE_CX = SAFE_X + SAFE_W / 2;

    if (showSafeZoneGuide) {
      ctx.save();
      ctx.strokeStyle = 'rgba(34,197,94,0.75)';
      ctx.lineWidth = 3;
      ctx.setLineDash([12, 8]);
      ctx.strokeRect(48, 288, 840, 960);
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(34,197,94,0.85)';
      ctx.font = 'bold 20px monospace';
      ctx.textAlign = 'left';
      ctx.fillText('YT SHORTS / TIKTOK SAFE ZONE (x:48..888, y:288..1248)', 58, 276);
      // Faded right-rail (192px YT buttons) & bottom (672px YT/TikTok overlay) hazard preview
      ctx.fillStyle = 'rgba(239,68,68,0.12)';
      ctx.fillRect(888, 288, 192, 960);
      ctx.fillRect(0, 1248, W, 672);
      ctx.restore();
    }

    // ---- 1. TOP-LEFT CLOCK + REC INDICATOR (+ optional v6.0 live hudCounters) ----
    const isVoteScreen = hasCountdownOverlay(beat);
    const hideCornerHud = isVoteScreen || !!(beat && beat.hideCornerHud);
    const midSw = beat && beat.sceneProps && beat.sceneProps.hudMidSwitch;
    const useMid = !!(midSw && typeof midSw.at === 'number' && beatProgress >= midSw.at);
    const liveCounters = (useMid && Array.isArray(midSw.hudCounters) && midSw.hudCounters.length)
      ? midSw.hudCounters.slice(0, 2)
      : ((beat && Array.isArray(beat.hudCounters) && beat.hudCounters.length)
        ? beat.hudCounters.slice(0, 2)
        : ((clip && Array.isArray(clip.hudCounters) && clip.hudCounters.length) ? clip.hudCounters.slice(0, 2) : null));
    const liveRightBadge = (useMid && midSw.hudRightBadge)
      ? midSw.hudRightBadge
      : ((beat && beat.hudRightBadge) || (clip && clip.hudRightBadge) || null);

    if (!hideCornerHud) {
      if (isMinimal) {
        // Compact mobile-readable Minimal HUD anchored cleanly at y=286..424 inside universal safe zone (ZERO face/hair clipping!)
        ctx.save();
        const clockStr = formatClockMinimal(clip.clockStart, clipLocalTime);
        const unitLbl = ((beat && beat.hudUnitLabel) || clip.hudUnitLabel || '').toUpperCase().slice(0, 18);
        const baseH = unitLbl ? 68 : 50;
        const counterRowsH = liveCounters ? (liveCounters.length * 30 + 10) : 0;
        const pillH = baseH + counterRowsH;
        const longestCounter = liveCounters
          ? liveCounters.reduce((m, c) => Math.max(m, `${c.label || ''}: ${c.value || ''}`.length), 0)
          : 0;
        const pillW = Math.max(296, longestCounter > 11 || unitLbl.length > 12 ? 338 : 306);
        const pillX = 52;
        const pillY = 286;

        ctx.fillStyle = 'rgba(5,7,14,0.95)';
        ctx.strokeStyle = 'rgba(239,68,68,0.62)';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.roundRect(pillX, pillY, pillW, pillH, 13);
        ctx.fill();
        ctx.stroke();

        // Subtle blinking REC LED dot
        const recPulse = Math.sin(globalTime * 4.8) > -0.25 ? 0.95 : 0.30;
        ctx.fillStyle = `rgba(239,68,68,${recPulse})`;
        ctx.shadowColor = 'rgba(239,68,68,0.85)';
        ctx.shadowBlur = 9;
        ctx.beginPath();
        ctx.arc(pillX + 22, pillY + 24, 7, 0, Math.PI * 2);
        ctx.fill();

        // Glowing red digital time centered cleanly at pillY + 25
        ctx.fillStyle = '#ff4b4b';
        ctx.font = '900 35px "Courier New", monospace';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(clockStr, pillX + 40, pillY + 25);
        ctx.shadowBlur = 0;

        if (unitLbl) {
          ctx.fillStyle = '#f8fafc';
          ctx.font = '900 21px Consolas, "Courier New", monospace';
          ctx.fillText(unitLbl, pillX + 40, pillY + 52, pillW - 54);
        }

        // Crisp mobile-legible mystery counter rows (22px bold labels + 24px bold values!)
        if (liveCounters) {
          ctx.strokeStyle = 'rgba(148,163,184,0.30)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(pillX + 14, pillY + baseH + 1);
          ctx.lineTo(pillX + pillW - 14, pillY + baseH + 1);
          ctx.stroke();

          liveCounters.forEach((ctr, ci) => {
            const ry = pillY + baseH + 20 + ci * 30;
            ctx.font = '900 22px Consolas, "Courier New", monospace';
            ctx.textAlign = 'left';
            ctx.fillStyle = '#f1f5f9';
            ctx.fillText(String(ctr.label || '').toUpperCase(), pillX + 16, ry, pillW * 0.46);
            ctx.textAlign = 'right';
            const vCol = ctr.tone === 'danger' ? '#ff6b72'
              : (ctr.tone === 'warn' ? '#facc15' : (ctr.tone === 'ok' ? '#4ade80' : '#38bdf8'));
            ctx.fillStyle = vCol;
            ctx.font = '900 24px Consolas, "Courier New", monospace';
            ctx.fillText(String(ctr.value ?? '').toUpperCase(), pillX + pillW - 16, ry, pillW * 0.49);
          });
        }
        ctx.restore();

        // Crisp compact top-right threat badge (x: 576..852, y: 286..358 — well clear of close-up hair/ears!)
        if (liveRightBadge && !(beat && beat.showTelemetry === true)) {
          const rbW = 276, rbH = 72, rbX = 852 - rbW, rbY = 286;
          const rbCol = liveRightBadge.tone === 'danger' ? '#ff646e'
            : (liveRightBadge.tone === 'warn' ? '#facc15' : (liveRightBadge.tone === 'ok' ? '#4ade80' : '#38bdf8'));
          ctx.save();
          ctx.fillStyle = 'rgba(5,7,14,0.95)';
          ctx.strokeStyle = rbCol;
          ctx.lineWidth = 2.8;
          ctx.beginPath();
          ctx.roundRect(rbX, rbY, rbW, rbH, 13);
          ctx.fill();
          ctx.stroke();

          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = '#f1f5f9';
          ctx.font = '900 20px Consolas, "Courier New", monospace';
          ctx.fillText(String(liveRightBadge.top || '').toUpperCase(), rbX + rbW / 2, rbY + 22, rbW - 24);

          const blink = liveRightBadge.tone === 'danger' ? (0.86 + 0.14 * Math.sin(globalTime * 9)) : 1;
          ctx.globalAlpha = blink;
          ctx.fillStyle = rbCol;
          ctx.font = '900 27px "Montserrat", "Courier New", monospace';
          ctx.fillText(String(liveRightBadge.value || '').toUpperCase(), rbX + rbW / 2, rbY + 50, rbW - 24);
          ctx.restore();
        }
      } else {
        // Classic boxed TOP-LEFT CLOCK + REC PILL (x: 56, y: 300)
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

        // Subtle unit badge (story-agnostic: uses beat.hudUnitLabel or clip.hudUnitLabel!)
        const unitLbl = ((beat && beat.hudUnitLabel) || clip.hudUnitLabel || 'FLAT 4B').toUpperCase().slice(0, 12);
        ctx.fillStyle = 'rgba(226,232,240,0.76)';
        ctx.font = 'bold 20px monospace';
        ctx.fillText(`${unitLbl}  ·  PART ${clip.episodeNumber || 1}  ·  C${clip.clipIndex || 1}/${clip.totalClips || 6}`, 80, 378);
        ctx.restore();
      }

      // ---- 2. TOP-RIGHT TELEMETRY BOX (hidden in Minimal HUD unless beat.showTelemetry === true) ----
      if (!isMinimal || (beat && beat.showTelemetry === true)) {
        ctx.save();
        const boxW = 312;
        const boxX = (SAFE_X + SAFE_W - 6) - boxW;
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
      }
    }

    // ---- 2b. BEAT-TRIGGERED CONTEXTUAL IN-SCENE OVERLAYS ----
    drawContextualOverlay(ctx, state);

    // ---- 3. SLAMMING RULE ALERT BANNER (strictly inside x: 64..824, y: 374..438 with generous margin below HUD & left of right rail!) ----
    if (beat.rule) {
      const slamP = Math.min(1, beatProgress / 0.14);
      const scale = slamP < 1 ? 1.18 - 0.18 * (1 - Math.pow(1 - slamP, 3)) : 1.0;
      ctx.save();
      ctx.translate(444, isMinimal ? 406 : 444);
      ctx.scale(scale, scale);

      const bw = 752, bh = 64;
      ctx.fillStyle = '#090d18';
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 4;
      ctx.shadowColor = 'rgba(239,68,68,0.45)';
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.roundRect(-bw / 2, -bh / 2, bw, bh, 11);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.stroke();

      // Crimson left hazard tab
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.roundRect(-bw / 2, -bh / 2, 16, bh, [11, 0, 0, 11]);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = isMinimal
        ? '900 28px "Montserrat", "Poppins", "Segoe UI Black", "Arial Black", sans-serif'
        : '900 30px Impact, "Arial Black", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(beat.rule.toUpperCase(), 6, 1, bw - 48);
      ctx.restore();
    }

    // ---- 4 & 5. SPEAKER TAG + KARAOKE CAPTIONS (suppressed cleanly on wordless climax, roulette & dilemma_countdown beats!) ----
    // Centered squarely at true 50% horizontal center (CAPTION_CX=540) with maxLineW=640 -> x: 220..860 (28px inside x<=888 right rail!)
    if (!isWordless && !hasCountdownOverlay(beat) && !(beat && beat.hideCaptions)) {
      const isPunch = (beat && beat.captionMode === 'punch') || (clip && clip.captionMode === 'punch');
      const CAPTION_CX = 540;
      const capP = typeof state.captionProgress === 'number' ? state.captionProgress : beatProgress;
      const weighted = splitWordsWeighted(beat.text);
      const baseFontSize = isPunch ? 66 : (isMinimal ? 64 : 68);
      const captionFont = (isMinimal || isPunch)
        ? `900 ${baseFontSize}px "Montserrat", "Poppins", "Segoe UI Black", "Arial Black", sans-serif`
        : `900 ${baseFontSize}px Impact, "Arial Black", "Segoe UI Black", sans-serif`;
      const spaceW = isPunch ? 23 : (isMinimal ? 26 : 26);

      let activeWordIdx = -1;
      const lines = [];
      if (weighted.length) {
        const beatDur = (beat && beat.dur) || 2.5;
        const estTwoWordChunks = Math.max(1, Math.ceil(weighted.length / 2));
        const maxPerChunk = isPunch
          ? ((weighted.length >= 5 && (beatDur / estTwoWordChunks) < 0.96) ? 3 : 2)
          : 3;
        const chunks = groupWordChunks(weighted, maxPerChunk);
        let activeChunk = chunks[chunks.length - 1];
        activeWordIdx = weighted[weighted.length - 1].idx;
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
        ctx.font = captionFont;
        const maxLineW = 640;
        let line = [];
        let lineW = 0;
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
        if (lines.length === 2 && activeChunk.length === 4 && lines[0].words.length === 3 && lines[1].words.length === 1) {
          const moved = lines[0].words[2];
          const w1 = lines[0].words[0].width + spaceW + lines[0].words[1].width;
          const w2 = moved.width + spaceW + lines[1].words[0].width;
          if (w1 <= maxLineW && w2 <= maxLineW) {
            lines[0] = { words: [lines[0].words[0], lines[0].words[1]], width: w1 };
            lines[1] = { words: [moved, lines[1].words[0]], width: w2 };
          }
        }
        ctx.restore();
      }

      // Compute optional captionYOffset once so speakerTag and karaoke lines stay tightly paired!
      const maxCapOff = lines.length === 1 ? 88 : 76;
      const capYOff = (beat && beat.sceneProps && typeof beat.sceneProps.captionYOffset === 'number')
        ? Math.max(-40, Math.min(maxCapOff, beat.sceneProps.captionYOffset))
        : 0;

      // ---- 4. SPEAKER TAG (lifted cleanly above locked caption band: y=986 for 2-line, y=1012 for 1-line) ----
      if (beat.speakerTag) {
        const speakerY = (lines.length >= 2 ? 986 : 1012) + capYOff;
        ctx.save();
        const label = beat.speakerTag.toUpperCase().slice(0, 18);
        if (isMinimal) {
          ctx.font = '900 28px "Montserrat", "Poppins", "Arial Black", sans-serif';
          const tagTxt = `— ${label} —`;
          const tw = ctx.measureText(tagTxt).width + 40;
          ctx.fillStyle = 'rgba(6,10,18,0.88)';
          ctx.strokeStyle = 'rgba(239,68,68,0.55)';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.roundRect(CAPTION_CX - tw / 2, speakerY - 22, tw, 44, 22);
          ctx.fill();
          ctx.stroke();
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = '#fca5a5';
          ctx.fillText(tagTxt, CAPTION_CX, speakerY + 1);
        } else {
          ctx.font = '900 26px monospace';
          const tw = Math.max(150, ctx.measureText(label.slice(0, 14)).width + 44);
          ctx.fillStyle = 'rgba(9,13,24,0.92)';
          ctx.strokeStyle = beat.highlightColor || '#f59e0b';
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.roundRect(CAPTION_CX - tw / 2, speakerY - 23, tw, 46, 23);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = beat.highlightColor || '#f59e0b';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(label.slice(0, 14), CAPTION_CX, speakerY);
        }
        ctx.restore();
      }

      // ---- 5. BOLD KARAOKE CAPTIONS (locked consistent band: y: 1054..1160 — 88px clear above y=1248!) ----
      if (lines.length) {
        ctx.save();
        ctx.font = captionFont;
        ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round';
        ctx.miterLimit = 2;

        const startY = (lines.length === 1 ? 1094 : 1058) + capYOff;
        const lineH = 70;
        const maxLineW = 640;

        lines.forEach((ln, li) => {
          const lnScale = ln.width > maxLineW ? (maxLineW / ln.width) : 1.0;
          const cy = startY + li * lineH;

          ctx.save();
          ctx.translate(CAPTION_CX, cy);
          ctx.scale(lnScale, lnScale);
          let curX = -ln.width / 2;

          for (const w of ln.words) {
            const isActive = w.idx === activeWordIdx;
            const isPast = w.idx < activeWordIdx;
            const popScale = isActive ? (isPunch ? 1.07 : (isMinimal ? 1.05 : 1.07)) : 1.0;

            ctx.save();
            ctx.translate(curX + w.width / 2, 0);
            ctx.scale(popScale, popScale);
            ctx.textAlign = 'center';

            // Hard black drop shadow
            ctx.shadowColor = 'rgba(0,0,0,0.92)';
            ctx.shadowBlur = isMinimal ? 12 : 14;
            ctx.shadowOffsetY = isMinimal ? 6 : 8;

            // Thick black rounded stroke (14px punch, 11px minimal, 16px classic)
            ctx.strokeStyle = '#020617';
            ctx.lineWidth = isPunch ? 14 : (isMinimal ? 11 : 16);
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
          ctx.restore();
        });
        ctx.restore();
      }
    }

    // Subtle thin bottom timeline progress bar inside safe zone (hidden in Minimal HUD unless beat.showProgressBar === true)
    if (!isMinimal || (beat && beat.showProgressBar === true)) {
      ctx.save();
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      ctx.fillRect(56, 1240, SAFE_W - 16, 5);
      ctx.fillStyle = accent;
      ctx.fillRect(56, 1240, (SAFE_W - 16) * Math.min(1, globalTime / Math.max(0.1, totalDuration)), 5);
      ctx.restore();
    }
  }

  global.HorrorPostHUD = {
    drawClaustrophobiaFrame,
    drawPostFx,
    drawSafeZoneHudAndCaptions,
    drawContextualOverlay,
    deterministicNoise
  };
})(window);
