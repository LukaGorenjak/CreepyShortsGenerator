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
    const baseH = (clockStart && clockStart[0]) || 3;
    const baseM = (clockStart && clockStart[1]) || 7;
    const baseS = (clockStart && clockStart[2]) || 0;
    const totalSec = Math.floor(baseH * 3600 + baseM * 60 + baseS + elapsedSec);
    const hh = Math.floor(totalSec / 3600) % 24;
    const mm = Math.floor((totalSec % 3600) / 60);
    const ss = totalSec % 60;
    return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')} AM`;
  }

  function formatClockMinimal(clockStart, elapsedSec) {
    const baseH = (clockStart && clockStart[0]) || 3;
    const baseM = (clockStart && clockStart[1]) || 7;
    const baseS = (clockStart && clockStart[2]) || 0;
    const totalSec = Math.floor(baseH * 3600 + baseM * 60 + baseS + elapsedSec);
    const hh = Math.floor(totalSec / 3600) % 24;
    const mm = Math.floor((totalSec % 3600) / 60);
    return `${hh}:${String(mm).padStart(2, '0')}`;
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
      const endsSentence = /[.!?]["']?$/.test(w.word);
      const endsClause = /[,;:—–-]["']?$/.test(w.word);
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

    // White impact flash decay
    if (beat.flash && beatProgress < 0.24) {
      const flashA = Math.pow(1 - beatProgress / 0.24, 2) * 0.85;
      ctx.fillStyle = `rgba(255,255,255,${flashA})`;
      ctx.fillRect(0, 0, W, H);
    }
  }

  // ---- BEAT-TRIGGERED CONTEXTUAL IN-SCENE OVERLAYS (`beat.overlay`) ----
  function drawContextualOverlay(ctx, state) {
    const { beat, beatProgress, globalTime } = state;
    if (!beat || !beat.overlay) return;
    const raw = beat.overlay;
    const cfg = typeof raw === 'string' ? { type: raw } : raw;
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

    // ---- 1. TOP-LEFT CLOCK + REC INDICATOR ----
    if (isMinimal) {
      // Minimal viral HUD cleanly inside y=286..356 universal YT Shorts/TikTok safe zone!
      ctx.save();
      const clockStr = formatClockMinimal(clip.clockStart, clipLocalTime);
      const unitLbl = ((beat && beat.hudUnitLabel) || clip.hudUnitLabel || '').toUpperCase().slice(0, 14);
      const pillH = unitLbl ? 70 : 50;
      const pillW = unitLbl.length > 9 ? 252 : 220;
      const pillX = 52;
      const pillY = 286;

      ctx.fillStyle = 'rgba(5,7,14,0.84)';
      ctx.strokeStyle = 'rgba(239,68,68,0.40)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(pillX, pillY, pillW, pillH, 13);
      ctx.fill();
      ctx.stroke();

      // Subtle blinking REC LED dot
      const recPulse = Math.sin(globalTime * 4.8) > -0.25 ? 0.95 : 0.30;
      ctx.fillStyle = `rgba(239,68,68,${recPulse})`;
      ctx.shadowColor = 'rgba(239,68,68,0.85)';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(pillX + 22, pillY + 25, 7, 0, Math.PI * 2);
      ctx.fill();

      // Glowing red digital time centered cleanly at pillY + 26
      ctx.fillStyle = '#ef4444';
      ctx.font = '900 36px "Courier New", monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(clockStr, pillX + 40, pillY + 26);
      ctx.shadowBlur = 0;

      if (unitLbl) {
        ctx.fillStyle = 'rgba(241,245,249,0.92)';
        ctx.font = '900 19px Consolas, "Courier New", monospace';
        ctx.fillText(unitLbl, pillX + 40, pillY + 53);
      }
      ctx.restore();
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

    // ---- 4 & 5. SPEAKER TAG + KARAOKE CAPTIONS (suppressed cleanly on wordless climax beats!) ----
    // Constrained strictly inside x: 64..824 (maxLineW=720, center=444 -> >=22% right-rail clearance!) & y: 1070..1234!
    if (!isWordless) {
      const CAPTION_CX = 444;
      const capP = typeof state.captionProgress === 'number' ? state.captionProgress : beatProgress;
      const weighted = splitWordsWeighted(beat.text);
      const baseFontSize = isMinimal ? 64 : 68;
      const captionFont = isMinimal
        ? `900 ${baseFontSize}px "Montserrat", "Poppins", "Segoe UI Black", "Arial Black", sans-serif`
        : `900 ${baseFontSize}px Impact, "Arial Black", "Segoe UI Black", sans-serif`;
      const spaceW = isMinimal ? 28 : 26;

      let activeWordIdx = -1;
      const lines = [];
      if (weighted.length) {
        const chunks = groupWordChunks(weighted, 3);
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
        const maxLineW = 720;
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
        ctx.restore();
      }

      // ---- 4. SPEAKER TAG (lifted cleanly above captions: y=1038 for 1-line, y=1018 for 2-line) ----
      if (beat.speakerTag) {
        const speakerY = lines.length >= 2 ? 1018 : 1038;
        ctx.save();
        const label = beat.speakerTag.toUpperCase().slice(0, 18);
        if (isMinimal) {
          ctx.font = '900 28px "Montserrat", "Poppins", "Arial Black", sans-serif';
          const tagTxt = `— ${label} —`;
          const tw = ctx.measureText(tagTxt).width + 40;
          ctx.fillStyle = 'rgba(6,10,18,0.86)';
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

      // ---- 5. BOLD KARAOKE CAPTIONS (strictly inside x: 64..824, y: 1070..1234!) ----
      if (lines.length) {
        ctx.save();
        ctx.font = captionFont;
        ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round';
        ctx.miterLimit = 2;

        const startY = lines.length === 1 ? 1155 : 1110;
        const lineH = 84;
        const maxLineW = 720;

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
            const popScale = isActive ? (isMinimal ? 1.05 : 1.07) : 1.0;

            ctx.save();
            ctx.translate(curX + w.width / 2, 0);
            ctx.scale(popScale, popScale);
            ctx.textAlign = 'center';

            // Hard black drop shadow
            ctx.shadowColor = 'rgba(0,0,0,0.92)';
            ctx.shadowBlur = isMinimal ? 12 : 14;
            ctx.shadowOffsetY = isMinimal ? 6 : 8;

            // Thick black rounded stroke (tighter 11px in minimal mode)
            ctx.strokeStyle = '#020617';
            ctx.lineWidth = isMinimal ? 11 : 16;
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
