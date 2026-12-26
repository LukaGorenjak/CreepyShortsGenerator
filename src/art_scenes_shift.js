// ============================================================================
// BEHIND THE LATCH v7.0 — YOUR 3 A.M. SHIFT (Round 3 Final Polish Pass)
// Dual-Reel Containment Roulette (@nullnuclear.de style) + Photoreal A24 Hybrid
// Pure photoreal plates + diegetic perspective-masked radio LCD + zero cartoon
// vector overlays + corner selector brackets + shut-to-open door continuity.
// ============================================================================
(function (global) {
  'use strict';

  const W = 1080;
  const H = 1920;

  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeOutCubic(x) { const u = clamp(x, 0, 1); return 1 - Math.pow(1 - u, 3); }
  function easeOutQuart(x) { const u = clamp(x, 0, 1); return 1 - Math.pow(1 - u, 4); }
  function easeInOut(x) { const u = clamp(x, 0, 1); return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; }

  // --------------------------------------------------------------------------
  // 1. PRELOAD & DECODE ALL EMBEDDED PHOTOREAL A24 ASSETS
  // --------------------------------------------------------------------------
  const images = {};
  const imgData = global.HorrorShiftImages || {};
  const readyPromises = [];

  Object.keys(imgData).forEach((key) => {
    const img = new Image();
    img.decoding = 'async';
    const pr = new Promise((resolve) => {
      img.onload = () => {
        if (typeof img.decode === 'function') {
          img.decode().catch(() => {}).finally(resolve);
        } else {
          resolve();
        }
      };
      img.onerror = () => resolve();
    });
    img.src = imgData[key];
    images[key] = img;
    readyPromises.push(pr);
  });

  const allReadyPromise = Promise.all(readyPromises);
  function whenReady() {
    return allReadyPromise;
  }

  const JOB_CARDS = [
    { id: 'hotel_desk', key: 'job_hotel_desk', label: 'HOTEL FRONT DESK', sub: 'NIGHT AUDIT' },
    { id: 'night_morgue', key: 'job_night_morgue', label: 'NIGHT MORGUE', sub: 'COLD STORAGE' },
    { id: 'cell_tower', key: 'job_cell_tower', label: 'CELL TOWER', sub: '300 FT CLIMB' },
    { id: 'lighthouse', key: 'job_lighthouse', label: 'LIGHTHOUSE', sub: 'STORM WATCH' },
    { id: 'gas_station', key: 'job_gas_station', label: '24H GAS STATION', sub: 'HIGHWAY 19' },
    { id: 'subway_cleaner', key: 'job_subway_cleaner', label: 'SUBWAY CLEANER', sub: 'LINE 4 TUNNEL' },
    { id: 'fire_watchtower', key: 'job_fire_watchtower', label: 'FIRE WATCHTOWER', sub: '120 FT LOOKOUT' },
  ].filter(c => !!images[c.key]);

  const EVENT_CARDS = [
    { id: 'door_unlocks', key: 'evt_door_unlocks', label: 'DOOR UNLOCKS', sub: 'FROM OUTSIDE' },
    { id: 'power_out', key: 'evt_power_out', label: 'POWER OUT', sub: 'ZERO BACKUP' },
    { id: 'someone_inside', key: 'evt_someone_inside', label: 'SOMEONE INSIDE', sub: 'UNACCOUNTED FOR' },
    { id: 'radio_voice', key: 'evt_radio_voice', label: 'RADIO VOICE', sub: 'USES YOUR VOICE' },
  ].filter(c => !!images[c.key]);

  // --------------------------------------------------------------------------
  // 2. COVER-CROP PLATE DRAW HELPER (WITH FLIP & EXACT IMAGE-SPACE PROJECTION)
  // --------------------------------------------------------------------------
  function drawCoverPlate(ctx, imgKey, opts) {
    const o = opts || {};
    const img = images[imgKey];
    const zoom = o.zoom ?? 1.08;
    const focusX = o.focusX ?? 0.5;
    const focusY = o.focusY ?? 0.5;
    const panX = o.panX ?? 0;
    const panY = o.panY ?? 0;
    const shakeX = o.shakeX ?? 0;
    const shakeY = o.shakeY ?? 0;
    const bright = o.brightness ?? 1.0;
    const flipY = !!o.flipY;
    const flipX = !!o.flipX;
    const rot = o.rotateRad ?? 0;

    if (!img || !img.complete || !img.naturalWidth) {
      const fg = ctx.createLinearGradient(0, 0, 0, H);
      fg.addColorStop(0, '#0a0f1c');
      fg.addColorStop(0.5, '#130b10');
      fg.addColorStop(1, '#04060a');
      ctx.fillStyle = fg;
      ctx.fillRect(0, 0, W, H);
      return { toCanvas: (u, v) => ({ x: u * W, y: v * H }), drawW: W, drawH: H, dx: 0, dy: 0 };
    }

    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const baseScale = Math.max(W / iw, H / ih);
    const scale = baseScale * zoom;
    const drawW = iw * scale;
    const drawH = ih * scale;

    let dx = W * 0.5 - focusX * drawW + panX + shakeX;
    let dy = H * 0.5 - focusY * drawH + panY + shakeY;
    dx = clamp(dx, W - drawW, 0);
    dy = clamp(dy, H - drawH, 0);

    ctx.save();
    if (rot) {
      ctx.translate(W * 0.5, H * 0.5);
      ctx.rotate(rot);
      ctx.scale(1.10, 1.10);
      ctx.translate(-W * 0.5, -H * 0.5);
    }
    if (bright !== 1.0 || o.contrast || o.saturate !== undefined) {
      const ctr = o.contrast ?? 1.0;
      const sat = o.saturate ?? 1.0;
      ctx.filter = `brightness(${bright}) contrast(${ctr}) saturate(${sat})`;
    }
    if (flipX || flipY) {
      ctx.translate(flipX ? W : 0, flipY ? H : 0);
      ctx.scale(flipX ? -1 : 1, flipY ? -1 : 1);
      ctx.drawImage(img, flipX ? (W - (dx + drawW)) : dx, flipY ? (H - (dy + drawH)) : dy, drawW, drawH);
    } else {
      ctx.drawImage(img, dx, dy, drawW, drawH);
    }
    ctx.filter = 'none';
    ctx.restore();

    return {
      toCanvas: (u, v) => ({
        x: flipX ? (dx + (1 - u) * drawW) : (dx + u * drawW),
        y: flipY ? (dy + (1 - v) * drawH) : (dy + v * drawH),
      }),
      drawW, drawH, dx, dy,
    };
  }

  function drawImageCoverInRect(ctx, img, rx, ry, rw, rh, alpha) {
    if (!img || !img.complete || !img.naturalWidth) {
      ctx.fillStyle = '#0c1018';
      ctx.fillRect(rx, ry, rw, rh);
      return;
    }
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const sc = Math.max(rw / iw, rh / ih);
    const dw = iw * sc;
    const dh = ih * sc;
    const dx = rx + (rw - dw) * 0.5;
    const dy = ry + (rh - dh) * 0.5;
    ctx.save();
    if (alpha !== undefined) ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.rect(rx, ry, rw, rh);
    ctx.clip();
    ctx.drawImage(img, dx, dy, dw, dh);
    ctx.restore();
  }

  function hash(n) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }

  function drawDarkVignette(ctx, strength, redTint) {
    const st = strength ?? 0.65;
    const vg = ctx.createRadialGradient(W * 0.5, H * 0.44, 240, W * 0.5, H * 0.5, 1140);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(0.68, `rgba(4,5,10,${st * 0.42})`);
    vg.addColorStop(1, redTint ? `rgba(28,4,6,${st})` : `rgba(3,5,10,${st})`);
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);
  }

  // Soft dark lower scrim strictly behind punch captions so text pops cleanly over switches/cables
  function drawCaptionScrim(ctx, alpha) {
    const g = ctx.createLinearGradient(0, 960, 0, 1280);
    g.addColorStop(0, 'rgba(3,5,10,0)');
    g.addColorStop(0.42, `rgba(3,5,10,${(alpha ?? 0.48).toFixed(3)})`);
    g.addColorStop(0.75, `rgba(3,5,10,${(alpha ?? 0.48).toFixed(3)})`);
    g.addColorStop(1, 'rgba(3,5,10,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 960, W, 320);
  }

  function drawDriftingMist(ctx, gt, yBase, bandH, alpha, tintRgb) {
    const rgb = tintRgb || '148,163,184';
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const drift = ((gt * (24 + i * 9) + i * 290) % (W + 840)) - 420;
      const wy = yBase + Math.sin(gt * 0.6 + i * 1.9) * 26 + (i % 2) * (bandH * 0.35);
      const rad = 380 + i * 50;
      const rg = ctx.createRadialGradient(drift, wy, 30, drift, wy, rad);
      rg.addColorStop(0, `rgba(${rgb},${alpha})`);
      rg.addColorStop(0.55, `rgba(${rgb},${alpha * 0.42})`);
      rg.addColorStop(1, `rgba(${rgb},0)`);
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();
  }

  function drawRisingEmbers(ctx, gt, count, maxAlpha, colorRgb) {
    const rgb = colorRgb || '251,146,60';
    ctx.save();
    for (let i = 0; i < count; i++) {
      const sp = 42 + hash(i * 3.1) * 78;
      const life = ((gt * sp + hash(i * 7.3) * 1600) % 1500) / 1500;
      const x = hash(i * 11.7) * W + Math.sin(gt * 1.6 + i) * 32;
      const y = H * 0.92 - life * (H * 0.85);
      const r = 1.6 + hash(i * 5.9) * 3.2;
      const a = Math.sin(life * Math.PI) * maxAlpha;
      ctx.fillStyle = `rgba(${rgb},${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawGlassRainStreaks(ctx, gt, count, alpha) {
    ctx.save();
    ctx.strokeStyle = `rgba(186,230,253,${alpha})`;
    ctx.lineCap = 'round';
    for (let i = 0; i < count; i++) {
      const x = 40 + hash(i * 9.3) * (W - 80);
      const sp = 340 + hash(i * 4.7) * 420;
      const y = ((gt * sp + hash(i * 13.1) * 2100) % (H + 200)) - 100;
      const len = 36 + hash(i * 2.3) * 68;
      ctx.lineWidth = 1.4 + hash(i * 6.1) * 1.6;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 10, y + len);
      ctx.stroke();
    }
    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // 3. @nullnuclear.de DUAL-REEL CONTAINMENT ROULETTE (Perimeter brackets!)
  // --------------------------------------------------------------------------
  function drawRouletteSpin(ctx, beat, clip, p, gt) {
    const sp = beat.sceneProps || {};
    const phase = sp.phase === 'event' ? 'event' : 'job';
    const deck = phase === 'event' ? EVENT_CARDS : JOB_CARDS;
    const targetId = sp.target || (phase === 'event' ? 'radio_voice' : 'fire_watchtower');
    let targetIdx = deck.findIndex(c => c.id === targetId);
    if (targetIdx < 0) targetIdx = deck.length - 1;

    // 1. Rich atmospheric red-lit monitoring room with concrete floor depth
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#040509');
    bg.addColorStop(0.20, '#0d0912');
    bg.addColorStop(0.50, '#18090e');
    bg.addColorStop(0.76, '#12080d');
    bg.addColorStop(1, '#060508');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    for (const sx of [190, 540, 890]) {
      const sg = ctx.createRadialGradient(sx, 260, 20, sx, 680, 460);
      sg.addColorStop(0, 'rgba(220,38,38,0.22)');
      sg.addColorStop(0.6, 'rgba(127,29,29,0.08)');
      sg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sg;
      ctx.fillRect(0, 0, W, H);
    }

    ctx.fillStyle = 'rgba(255,255,255,0.028)';
    for (let rx = 36; rx < W; rx += 120) ctx.fillRect(rx, 0, 12, H);

    // Reflective dark-concrete floor perspective lines beneath bay
    const floorGlow = ctx.createRadialGradient(540, 1180, 40, 540, 1340, 620);
    floorGlow.addColorStop(0, 'rgba(185,28,28,0.18)');
    floorGlow.addColorStop(0.5, 'rgba(88,28,36,0.08)');
    floorGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = floorGlow;
    ctx.fillRect(0, 1020, W, 900);
    ctx.strokeStyle = 'rgba(148,163,184,0.09)';
    ctx.lineWidth = 2;
    for (let k = -3; k <= 3; k++) {
      ctx.beginPath();
      ctx.moveTo(540 + k * 115, 1028);
      ctx.lineTo(540 + k * 290, H);
      ctx.stroke();
    }
    drawDriftingMist(ctx, gt, 1220, 200, 0.08, '220,38,38');

    // 2. Pod bay vertically balanced so locked banner + combo pill + footer all stay cleanly above y=1220!
    const railTopY = 382;
    const railBotY = 984;
    const cardW = 412;
    const cardH = 536;
    const gap = 30;
    const stride = cardW + gap;
    const bayCenterX = 540;
    const cardY = 414;

    const railG = ctx.createLinearGradient(0, railTopY - 8, 0, railTopY + 12);
    railG.addColorStop(0, '#090c14');
    railG.addColorStop(0.5, '#475569');
    railG.addColorStop(1, '#0b0e16');
    ctx.fillStyle = railG;
    ctx.fillRect(0, railTopY - 8, W, 18);
    ctx.fillRect(0, railBotY - 8, W, 18);
    ctx.fillStyle = 'rgba(239,68,68,0.18)';
    ctx.fillRect(0, railTopY - 12, W, 5);
    ctx.fillRect(0, railBotY + 8, W, 5);

    const lockP = 0.62;
    const locked = p >= lockP;
    const u = clamp(p / lockP, 0, 1);
    const eased = easeOutQuart(u);
    const totalStrides = 9;
    const startOffset = targetIdx - totalStrides;
    const curSlot = startOffset + totalStrides * eased;

    // 3. Draw scrolling containment glass pods
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, railTopY + 10, W, railBotY - railTopY - 18);
    ctx.clip();

    const firstSlot = Math.floor(curSlot) - 2;
    const lastSlot = Math.ceil(curSlot) + 2;
    const speedBlur = u < 0.48 ? (1 - u / 0.48) : 0;

    for (let si = firstSlot; si <= lastSlot; si++) {
      const idx = ((si % deck.length) + deck.length) % deck.length;
      const card = deck[idx];
      const cx = bayCenterX + (si - curSlot) * stride;
      const rx = cx - cardW * 0.5;
      if (rx > W + 40 || rx + cardW < -40) continue;

      const distFromNeedle = Math.abs(cx - bayCenterX);
      const isCenterLocked = locked && distFromNeedle < 18;
      const centerFocus = clamp(1 - distFromNeedle / (stride * 1.15), 0, 1);
      const img = images[card.key];

      if (speedBlur > 0.10) {
        drawImageCoverInRect(ctx, img, rx - speedBlur * 38, cardY, cardW, cardH, 0.24 * speedBlur);
        drawImageCoverInRect(ctx, img, rx - speedBlur * 18, cardY, cardW, cardH, 0.36 * speedBlur);
      }

      ctx.save();
      ctx.fillStyle = '#0b0e15';
      ctx.strokeStyle = isCenterLocked
        ? `rgba(239,68,68,${0.90 + 0.10 * Math.sin(gt * 18)})`
        : (centerFocus > 0.6 ? 'rgba(250,204,21,0.38)' : 'rgba(148,163,184,0.34)');
      ctx.lineWidth = isCenterLocked ? 7 : 4;
      if (isCenterLocked) {
        ctx.shadowColor = 'rgba(239,68,68,0.88)';
        ctx.shadowBlur = 28;
      }
      ctx.beginPath();
      ctx.roundRect(rx, cardY, cardW, cardH, 14);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.stroke();

      ctx.beginPath();
      ctx.roundRect(rx + 6, cardY + 6, cardW - 12, cardH - 12, 10);
      ctx.clip();

      // Dimmed flanking pod photography stays visibly textured inside glass without ever clipping mid-word text!
      const podAlpha = 0.72 + 0.28 * centerFocus;
      drawImageCoverInRect(ctx, img, rx + 6, cardY + 6, cardW - 12, cardH - 12, podAlpha);

      if (centerFocus < 0.85) {
        ctx.fillStyle = `rgba(6,9,18,${(1 - centerFocus) * 0.46})`;
        ctx.fillRect(rx + 6, cardY + 6, cardW - 12, cardH - 12);
      }

      const sheenG = ctx.createLinearGradient(rx, cardY, rx + cardW * 0.7, cardY + cardH * 0.65);
      sheenG.addColorStop(0, 'rgba(255,255,255,0.10)');
      sheenG.addColorStop(0.32, 'rgba(255,255,255,0.02)');
      sheenG.addColorStop(0.36, 'rgba(255,255,255,0.0)');
      sheenG.addColorStop(1, 'rgba(255,255,255,0.0)');
      ctx.fillStyle = sheenG;
      ctx.fillRect(rx + 6, cardY + 6, cardW - 12, cardH - 12);

      // Render card title ONLY when card sits safely inside viewport (eliminates clipped 'IGHTHOUSE' / 'RADIO VOIC'!)
      const titleAlpha = clamp((centerFocus - 0.34) / 0.38, 0, 1);
      if (titleAlpha > 0.02) {
        const hdrG = ctx.createLinearGradient(0, cardY + 6, 0, cardY + 132);
        hdrG.addColorStop(0, `rgba(3,5,10,${(0.95 * titleAlpha).toFixed(3)})`);
        hdrG.addColorStop(0.72, `rgba(3,5,10,${(0.74 * titleAlpha).toFixed(3)})`);
        hdrG.addColorStop(1, 'rgba(3,5,10,0)');
        ctx.fillStyle = hdrG;
        ctx.fillRect(rx + 6, cardY + 6, cardW - 12, 128);

        ctx.save();
        ctx.globalAlpha = titleAlpha;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = isCenterLocked ? 'rgba(239,68,68,0.85)' : 'rgba(255,255,255,0.42)';
        ctx.shadowBlur = isCenterLocked ? 14 : 8;
        ctx.fillStyle = '#ffffff';
        ctx.font = '900 32px "Montserrat", "Poppins", "Arial Black", sans-serif';
        ctx.fillText(card.label, cx, cardY + 42, cardW - 30);
        ctx.shadowBlur = 0;

        if (card.sub) {
          ctx.shadowColor = 'rgba(0,0,0,0.92)';
          ctx.shadowBlur = 6;
          ctx.fillStyle = isCenterLocked ? '#fef08a' : '#f1f5f9';
          ctx.font = '900 25px Consolas, "Courier New", monospace';
          ctx.fillText(card.sub, cx, cardY + 84, cardW - 30);
          ctx.shadowBlur = 0;
        }
        ctx.restore();
      }

      const btmG = ctx.createLinearGradient(0, cardY + cardH - 86, 0, cardY + cardH);
      btmG.addColorStop(0, 'rgba(0,0,0,0)');
      btmG.addColorStop(1, 'rgba(3,4,8,0.82)');
      ctx.fillStyle = btmG;
      ctx.fillRect(rx + 6, cardY + cardH - 86, cardW - 12, 86);

      ctx.fillStyle = isCenterLocked ? '#ef4444' : '#f59e0b';
      ctx.beginPath();
      ctx.arc(cx, cardY + cardH - 24, isCenterLocked ? 7 : 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Smooth 240px horizontal edge fade masks so flanking pods dissolve naturally into dark containment bay
    const leftEdge = ctx.createLinearGradient(0, 0, 240, 0);
    leftEdge.addColorStop(0, 'rgba(4,5,9,1.0)');
    leftEdge.addColorStop(0.42, 'rgba(4,5,9,0.86)');
    leftEdge.addColorStop(0.75, 'rgba(4,5,9,0.34)');
    leftEdge.addColorStop(1, 'rgba(4,5,9,0)');
    ctx.fillStyle = leftEdge;
    ctx.fillRect(0, railTopY, 240, railBotY - railTopY);

    const rightEdge = ctx.createLinearGradient(W - 240, 0, W, 0);
    rightEdge.addColorStop(0, 'rgba(4,5,9,0)');
    rightEdge.addColorStop(0.25, 'rgba(4,5,9,0.34)');
    rightEdge.addColorStop(0.58, 'rgba(4,5,9,0.86)');
    rightEdge.addColorStop(1, 'rgba(4,5,9,1.0)');
    ctx.fillStyle = rightEdge;
    ctx.fillRect(W - 240, railTopY, 240, railBotY - railTopY);
    ctx.restore();

    // 4. Crisp outer yellow L-shaped corner selector brackets + top/bottom triangle notches
    const bx0 = bayCenterX - cardW * 0.5 - 10;
    const bx1 = bayCenterX + cardW * 0.5 + 10;
    const by0 = cardY - 8;
    const by1 = cardY + cardH + 8;
    const blen = 42;
    ctx.save();
    ctx.strokeStyle = locked ? '#ef4444' : '#facc15';
    ctx.shadowColor = locked ? '#ef4444' : '#facc15';
    ctx.shadowBlur = locked ? 20 : 14;
    ctx.lineWidth = 6;
    ctx.lineCap = 'square';
    ctx.beginPath();
    ctx.moveTo(bx0, by0 + blen); ctx.lineTo(bx0, by0); ctx.lineTo(bx0 + blen, by0);
    ctx.moveTo(bx1 - blen, by0); ctx.lineTo(bx1, by0); ctx.lineTo(bx1, by0 + blen);
    ctx.moveTo(bx0, by1 - blen); ctx.lineTo(bx0, by1); ctx.lineTo(bx0 + blen, by1);
    ctx.moveTo(bx1 - blen, by1); ctx.lineTo(bx1, by1); ctx.lineTo(bx1, by1 - blen);
    ctx.stroke();

    ctx.fillStyle = '#facc15';
    ctx.globalAlpha = locked ? (0.88 + 0.12 * Math.sin(gt * 18)) : 1.0;
    ctx.beginPath();
    ctx.moveTo(bayCenterX - 20, railTopY - 8);
    ctx.lineTo(bayCenterX + 20, railTopY - 8);
    ctx.lineTo(bayCenterX, railTopY + 18);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(bayCenterX - 20, railBotY + 8);
    ctx.lineTo(bayCenterX + 20, railBotY + 8);
    ctx.lineTo(bayCenterX, railBotY - 18);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 5. Subtle crimson lock-on flash (<= 0.16 alpha)
    if (locked) {
      const fAge = clamp((p - lockP) / 0.16, 0, 1);
      const flashA = (1 - fAge) * 0.16;
      if (flashA > 0.005) {
        ctx.fillStyle = `rgba(239,68,68,${flashA.toFixed(3)})`;
        ctx.fillRect(0, 0, W, H);
      }
    }

    // 6. Bold coral-red outlined headers + unified safe-zone footer cleanly above y=1215!
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';

    const topText = sp.headerText || (phase === 'event' ? 'WHAT GOES WRONG' : 'YOUR 3 A.M. SHIFT');
    ctx.font = '900 58px "Montserrat", "Poppins", "Arial Black", sans-serif';
    ctx.lineWidth = 12;
    ctx.strokeStyle = '#030408';
    ctx.strokeText(topText, bayCenterX, 326, 680);
    ctx.shadowColor = 'rgba(239,68,68,0.65)';
    ctx.shadowBlur = 18;
    ctx.fillStyle = '#ff4b4b';
    ctx.fillText(topText, bayCenterX, 326, 680);
    ctx.shadowBlur = 0;

    for (let pi = 0; pi < 2; pi++) {
      const px = bayCenterX + (pi === 0 ? -18 : 18);
      const on = (phase === 'job' && pi === 0) || phase === 'event';
      ctx.fillStyle = on ? '#ef4444' : 'rgba(148,163,184,0.35)';
      ctx.beginPath(); ctx.arc(px, 364, 6, 0, Math.PI * 2); ctx.fill();
    }

    const botY = 1054;
    if (!locked) {
      const statusTxt = p >= 0.38 ? 'LOCKING IN...' : 'SPINNING...';
      ctx.globalAlpha = 0.78 + 0.22 * Math.sin(gt * 18);
      ctx.font = '900 44px Consolas, "Courier New", monospace';
      ctx.lineWidth = 9;
      ctx.strokeStyle = '#030408';
      ctx.strokeText(statusTxt, bayCenterX, botY, 600);
      ctx.fillStyle = '#facc15';
      ctx.fillText(statusTxt, bayCenterX, botY, 600);
      ctx.globalAlpha = 1;
    } else {
      const slamP = clamp((p - lockP) / 0.14, 0, 1);
      const sc = 1.30 - 0.30 * easeOutCubic(slamP);
      const lockText = sp.lockText || (phase === 'event' ? 'LOCKED IN.' : deck[targetIdx].label);
      ctx.save();
      ctx.translate(bayCenterX, botY);
      ctx.scale(sc, sc);
      ctx.font = '900 58px "Montserrat", "Poppins", "Arial Black", sans-serif';
      ctx.lineWidth = 13;
      ctx.strokeStyle = '#030408';
      ctx.strokeText(lockText, 0, 0, 620);
      ctx.shadowColor = 'rgba(239,68,68,0.85)';
      ctx.shadowBlur = 22;
      ctx.fillStyle = '#ff4b4b';
      ctx.fillText(lockText, 0, 0, 620);
      ctx.restore();

      if (phase === 'event' && sp.comboLabel) {
        const cw = 670;
        ctx.fillStyle = 'rgba(6,9,17,0.92)';
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(bayCenterX - cw / 2, 1096, cw, 52, 26);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.font = '900 26px Consolas, "Courier New", monospace';
        ctx.fillText(sp.comboLabel, bayCenterX, 1123, cw - 32);
      }
    }

    // Unified crisp branded footer cleanly inside safe zone (y = 1190 = 62.0%, 58px above y=1248!)
    const footerTxt = sp.footerText || '3 A.M. SHIFT ROULETTE · @BEHINDTHELATCH';
    ctx.fillStyle = 'rgba(226,232,240,0.78)';
    ctx.font = '800 26px Consolas, "Courier New", monospace';
    ctx.fillText(footerTxt, bayCenterX, 1190, 740);
    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // 4. PHOTOREAL CINEMATIC STORY SCENES (ZERO CARTOON OVERLAYS!)
  // --------------------------------------------------------------------------
  function drawWatchtowerExt(ctx, beat, p, gt) {
    const preset = (beat.sceneProps && beat.sceneProps.preset) || 'wide_tower';
    const isCab = preset === 'cab_zoom';
    // Even tighter unobstructed framing focused cleanly on summit lookout cab & steel legs
    const zoom = isCab ? lerp(2.05, 2.26, p) : lerp(1.78, 1.94, p);
    const focusY = isCab ? lerp(0.21, 0.18, p) : lerp(0.27, 0.23, p);
    const proj = drawCoverPlate(ctx, 'job_fire_watchtower', {
      zoom,
      focusX: 0.50,
      focusY,
      panX: Math.sin(gt * 0.9) * 8,
      panY: Math.cos(gt * 0.7) * 5,
      brightness: isCab ? 1.18 : 1.12,
      contrast: 1.16,
    });

    const bp = proj.toCanvas(0.531, 0.125);
    const blink = Math.pow(Math.max(0, Math.sin(gt * 3.8)), 4);
    if (blink > 0.05) {
      const rg = ctx.createRadialGradient(bp.x, bp.y, 2, bp.x, bp.y, isCab ? 120 : 95);
      rg.addColorStop(0, `rgba(255,90,90,${(0.95 * blink).toFixed(3)})`);
      rg.addColorStop(0.35, `rgba(239,68,68,${(0.48 * blink).toFixed(3)})`);
      rg.addColorStop(1, 'rgba(239,68,68,0)');
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, W, H);
    }

    const cp = proj.toCanvas(0.51, 0.194);
    const flicker = 0.16 + 0.08 * Math.sin(gt * 17.0) * Math.sin(gt * 5.3);
    const cg = ctx.createRadialGradient(cp.x, cp.y, 12, cp.x, cp.y, isCab ? 260 : 190);
    cg.addColorStop(0, `rgba(251,191,36,${flicker.toFixed(3)})`);
    cg.addColorStop(1, 'rgba(251,146,60,0)');
    ctx.fillStyle = cg;
    ctx.fillRect(0, 0, W, H);

    drawDriftingMist(ctx, gt, H * 0.68, 170, 0.13, '148,163,184');
    drawGlassRainStreaks(ctx, gt, 28, 0.14);
    drawRisingEmbers(ctx, gt, 18, 0.58, '251,146,60');
    drawDarkVignette(ctx, 0.80, false);
    drawCaptionScrim(ctx, 0.42);
  }

  // Strictly clipped & perspective-aligned inside the recessed orange glass bezel!
  // Zero spillover onto metal rivets/switches, zero overlap between signal bars and text!
  function drawRadioDialFX(ctx, proj, gt, mode) {
    // Tight inner bezel bounds measured directly from evt_radio_voice.jpg (u:[0.522..0.774], v:[0.384..0.475])
    const pTL = proj.toCanvas(0.542, 0.402);
    const pBR = proj.toCanvas(0.752, 0.463);
    const rx = pTL.x;
    const ry = pTL.y;
    const rw = Math.max(40, pBR.x - pTL.x);
    const rh = Math.max(24, pBR.y - pTL.y);
    const cx = rx + rw * 0.5;
    const cy = ry + rh * 0.5;

    ctx.save();
    ctx.translate(cx, cy);
    // Subtle match to the radio's slight perspective slant
    ctx.transform(1, -0.022, 0, 1, 0, 0);
    ctx.beginPath();
    ctx.roundRect(-rw * 0.5, -rh * 0.5, rw, rh, 6);
    ctx.clip();

    const isMax = mode === 'signal_max';
    const isTx = mode === 'tx';
    const bgGlow = isMax
      ? `rgba(200,24,24,${0.26 + 0.18 * Math.sin(gt * 20)})`
      : (isTx ? `rgba(250,204,21,${0.18 + 0.08 * Math.sin(gt * 10)})` : `rgba(251,146,60,${0.08 + 0.06 * Math.sin(gt * 9)})`);
    ctx.fillStyle = bgGlow;
    ctx.fillRect(-rw * 0.5, -rh * 0.5, rw, rh);

    if (isMax) {
      // Strictly separated two-column layout inside glass bezel: LEFT 42% = bars 1-5, RIGHT 48% = MAX / OVERLOAD text!
      const lx0 = -rw * 0.44;
      const barColW = rw * 0.38;
      const barGap = 4;
      const bw = Math.max(4, (barColW - barGap * 4) / 5);
      const pulse = 0.78 + 0.22 * Math.sin(gt * 18);
      for (let bi = 0; bi < 5; bi++) {
        const bx = lx0 + bi * (bw + barGap);
        const bh = rh * (0.24 + bi * 0.13);
        ctx.fillStyle = bi === 4 ? (pulse > 0.85 ? '#fef08a' : '#ff3b3b') : '#ef4444';
        ctx.fillRect(bx, rh * 0.38 - bh, bw, bh);
      }

      // Dedicated RIGHT text column — guaranteed ZERO overlap with bars 4 & 5!
      const txR = rw * 0.44;
      ctx.fillStyle = '#fef08a';
      ctx.font = `900 ${Math.max(13, Math.round(rh * 0.27))}px Consolas, "Courier New", monospace`;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText('5/5 MAX', txR, -rh * 0.15, rw * 0.44);
      ctx.fillStyle = '#ffe4e6';
      ctx.font = `900 ${Math.max(11, Math.round(rh * 0.22))}px Consolas, "Courier New", monospace`;
      ctx.fillText('<20 FT', txR, rh * 0.20, rw * 0.44);
    } else {
      const col = isTx ? '#fef08a' : '#fed7aa';
      const bars = 16;
      const innerW = rw * 0.84;
      const bw = innerW / bars;
      ctx.fillStyle = col;
      for (let i = 0; i < bars; i++) {
        const env = mode === 'static'
          ? 0.18 + 0.20 * hash(i + Math.floor(gt * 20))
          : 0.15 + 0.72 * Math.abs(Math.sin(gt * (isTx ? 16 : 13) + i * 0.65) * Math.cos(gt * 6.3 - i * 0.31));
        const bh = Math.max(4, env * (rh * 0.72));
        ctx.globalAlpha = mode === 'static' ? 0.50 : 0.84;
        ctx.fillRect(-innerW * 0.5 + i * bw + 1, -bh * 0.5, Math.max(2, bw - 3), bh);
      }
    }

    // Subtle vintage CRT glass scanlines + warm top bevel shadow
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = '#000000';
    for (let sy = -rh * 0.5; sy < rh * 0.5; sy += 4) ctx.fillRect(-rw * 0.5, sy, rw, 1);
    ctx.restore();

    // Small physical LED glow on chassis edge
    const led = proj.toCanvas(0.425, 0.398);
    const ledOn = Math.sin(gt * (isMax ? 16 : 9)) > -0.25;
    if (ledOn) {
      const lCol = isTx ? '250,204,21' : '239,68,68';
      const lg = ctx.createRadialGradient(led.x, led.y, 1, led.x, led.y, isMax ? 42 : 28);
      lg.addColorStop(0, `rgba(${lCol},0.92)`);
      lg.addColorStop(0.35, `rgba(${lCol},0.42)`);
      lg.addColorStop(1, `rgba(${lCol},0)`);
      ctx.fillStyle = lg;
      ctx.fillRect(led.x - 50, led.y - 50, 100, 100);
    }
  }

  function drawCabDesk(ctx, beat, p, gt) {
    const preset = (beat.sceneProps && beat.sceneProps.preset) || 'wide_desk';
    if (preset === 'cab_window_dread') {
      // Warm amber/crimson interior console reflection across wet lookout glass (clearly distinct from cool blue #07!)
      drawCoverPlate(ctx, 'job_fire_watchtower', {
        zoom: lerp(1.94, 2.12, p),
        focusX: 0.72,
        focusY: 0.60,
        panX: Math.sin(gt * 0.8) * 12,
        brightness: 1.04,
        contrast: 1.24,
        saturate: 0.82,
      });
      const warmRefl = ctx.createLinearGradient(0, 0, W, H);
      warmRefl.addColorStop(0, 'rgba(120,28,16,0.34)');
      warmRefl.addColorStop(0.55, 'rgba(180,68,24,0.22)');
      warmRefl.addColorStop(1, 'rgba(16,8,10,0.52)');
      ctx.fillStyle = warmRefl;
      ctx.fillRect(0, 0, W, H);
      drawGlassRainStreaks(ctx, gt, 48, 0.24);
      drawRisingEmbers(ctx, gt, 14, 0.34, '251,146,60');
      drawDarkVignette(ctx, 0.64, true);
      drawCaptionScrim(ctx, 0.44);
      return;
    }

    const zoom = lerp(1.02, 1.12, p);
    const proj = drawCoverPlate(ctx, 'evt_radio_voice', {
      zoom,
      focusX: 0.46,
      focusY: 0.52,
      panX: Math.sin(gt * 1.0) * 8,
      panY: Math.cos(gt * 0.75) * 5,
      brightness: 1.08,
      contrast: 1.14,
    });
    drawRadioDialFX(ctx, proj, gt, 'static');
    drawDriftingMist(ctx, gt, H * 0.56, 120, 0.08, '251,146,60');
    drawDarkVignette(ctx, 0.62, false);
    drawCaptionScrim(ctx, 0.46);
  }

  function drawRadioMacro(ctx, beat, p, gt) {
    const preset = (beat.sceneProps && beat.sceneProps.preset) || 'dial_extreme_macro';
    let zoom, fx, fy, mode = 'rx', shakeX = 0, redTint = false;
    if (preset === 'tx_cord_macro') {
      // Reframed up & right onto metal toggle switches, dial knobs & warm glowing TX panel (NOT just dangling cable!)
      zoom = lerp(1.48, 1.64, p);
      fx = 0.44; fy = 0.49;
      mode = 'tx';
    } else if (preset === 'signal_max') {
      zoom = lerp(1.78, 1.98, p);
      fx = 0.635; fy = 0.435;
      mode = 'signal_max';
      shakeX = Math.sin(gt * 52) * 3.5;
      redTint = true;
    } else if (preset === 'rx_crimson_macro') {
      zoom = lerp(1.46, 1.64, p);
      fx = 0.60; fy = 0.44;
      mode = 'rx';
      redTint = true;
    } else {
      zoom = lerp(1.94, 2.12, p);
      fx = 0.635; fy = 0.435;
      mode = 'rx';
    }

    const proj = drawCoverPlate(ctx, 'evt_radio_voice', {
      zoom,
      focusX: fx,
      focusY: fy,
      panX: Math.sin(gt * 1.2) * 6,
      shakeX,
      brightness: preset === 'tx_cord_macro' ? 1.16 : 1.14,
      contrast: 1.18,
    });
    drawRadioDialFX(ctx, proj, gt, mode);

    if (redTint) {
      const rA = preset === 'signal_max' ? (0.10 + 0.08 * Math.sin(gt * 15)) : 0.06;
      ctx.fillStyle = `rgba(220,38,38,${rA.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
    }
    drawDarkVignette(ctx, 0.56, redTint);
    drawCaptionScrim(ctx, 0.48);
  }

  function drawNorthWindow(ctx, beat, p, gt) {
    // Pure misty moonlit dark pine canopy — ZERO flat black sine hills, ZERO floating dot orbs, ZERO second cabin!
    const zoom = lerp(2.05, 2.26, p);
    drawCoverPlate(ctx, 'job_fire_watchtower', {
      zoom,
      focusX: 0.28,
      focusY: lerp(0.70, 0.74, p),
      panX: Math.sin(gt * 0.65) * 14,
      brightness: 1.18,
      contrast: 1.24,
      saturate: 0.70,
    });

    const mw = ctx.createLinearGradient(0, 0, 0, H);
    mw.addColorStop(0, 'rgba(8,22,42,0.48)');
    mw.addColorStop(0.55, 'rgba(12,30,50,0.22)');
    mw.addColorStop(1, 'rgba(4,9,18,0.56)');
    ctx.fillStyle = mw;
    ctx.fillRect(0, 0, W, H);

    // Subtle sweeping volumetric pale searchlight cone cutting faintly across empty foggy pines
    const sweepX = lerp(300, 740, easeInOut(p));
    ctx.save();
    const cone = ctx.createLinearGradient(sweepX - 90, 260, sweepX + 80, 1480);
    cone.addColorStop(0, 'rgba(186,230,253,0.16)');
    cone.addColorStop(0.65, 'rgba(148,163,184,0.06)');
    cone.addColorStop(1, 'rgba(148,163,184,0)');
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(sweepX - 35, 240);
    ctx.lineTo(sweepX + 45, 240);
    ctx.lineTo(sweepX + 260, 1520);
    ctx.lineTo(sweepX - 240, 1520);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    drawDriftingMist(ctx, gt, H * 0.56, 200, 0.14, '148,163,184');
    drawGlassRainStreaks(ctx, gt, 54, 0.24);
    drawDarkVignette(ctx, 0.62, false);
    drawCaptionScrim(ctx, 0.40);
  }

  function drawCabDoor(ctx, beat, p, gt) {
    // Calm cool-amber False Relief deadbolt lock beat — REAL brass cylinder only (ZERO flat yellow bar!)
    const zoom = lerp(1.06, 1.22, p);
    const proj = drawCoverPlate(ctx, 'evt_door_unlocks', {
      zoom,
      focusX: 0.56,
      focusY: 0.48,
      panX: Math.sin(gt * 0.8) * 5,
      brightness: 1.08,
      contrast: 1.14,
    });

    // Darken & seal the right crimson jamb gap completely so the door reads truly SHUT & BOLTED
    const seamL = proj.toCanvas(0.72, 0).x;
    const seamR = proj.toCanvas(0.85, 0).x;
    ctx.save();
    const sg = ctx.createLinearGradient(seamL, 0, seamR, 0);
    sg.addColorStop(0, 'rgba(4,7,14,0)');
    sg.addColorStop(0.24, 'rgba(4,7,14,0.92)');
    sg.addColorStop(0.78, 'rgba(4,7,14,0.92)');
    sg.addColorStop(1, 'rgba(4,7,14,0)');
    ctx.fillStyle = sg;
    ctx.fillRect(seamL, 0, seamR - seamL, H);
    ctx.restore();

    ctx.fillStyle = 'rgba(12,22,38,0.26)';
    ctx.fillRect(0, 0, W, H);

    // Subtle specular metallic sheen glint sweeping across real brass cylinder as bolt snaps shut
    const dp = proj.toCanvas(0.558, 0.412);
    const glint = Math.max(0, Math.sin(clamp((p - 0.16) / 0.55, 0, 1) * Math.PI));
    if (glint > 0.02) {
      const gg = ctx.createRadialGradient(dp.x, dp.y, 4, dp.x, dp.y, 105);
      gg.addColorStop(0, `rgba(254,240,138,${(0.36 * glint).toFixed(3)})`);
      gg.addColorStop(1, 'rgba(254,240,138,0)');
      ctx.fillStyle = gg;
      ctx.fillRect(0, 0, W, H);
    }

    drawRisingEmbers(ctx, gt, 12, 0.24, '226,232,240');
    drawDarkVignette(ctx, 0.60, false);
    drawCaptionScrim(ctx, 0.42);
  }

  function drawWatchtowerStairs(ctx, beat, p, gt) {
    // FLIPPED DOWNWARD POV down wet iron watchtower ladder cage — NO floating red center orb!
    const zoom = lerp(1.48, 1.74, easeInOut(p));
    drawCoverPlate(ctx, 'job_cell_tower', {
      zoom,
      focusX: 0.50,
      focusY: lerp(0.58, 0.46, p),
      panX: Math.sin(gt * 1.4) * 9,
      shakeY: Math.sin(gt * 28) * 2.5,
      brightness: 1.08,
      contrast: 1.24,
      saturate: 0.58,
      flipY: true,
    });

    // Warm amber lookout-cab spill from TOP looking downward into eerie crimson storm fog far below!
    const topLight = ctx.createLinearGradient(0, 0, 0, 560);
    topLight.addColorStop(0, 'rgba(245,158,11,0.34)');
    topLight.addColorStop(0.5, 'rgba(180,83,9,0.10)');
    topLight.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = topLight;
    ctx.fillRect(0, 0, W, 620);

    const botFog = ctx.createLinearGradient(0, H * 0.62, 0, H);
    botFog.addColorStop(0, 'rgba(153,27,27,0)');
    botFog.addColorStop(1, 'rgba(127,29,29,0.38)');
    ctx.fillStyle = botFog;
    ctx.fillRect(0, H * 0.62, W, H * 0.38);

    drawDriftingMist(ctx, gt, H * 0.68, 220, 0.16, '148,163,184');
    drawGlassRainStreaks(ctx, gt, 32, 0.18);
    drawDarkVignette(ctx, 0.64, false);
    drawCaptionScrim(ctx, 0.44);
  }

  function drawDoorBreach(ctx, beat, p, gt) {
    const preset = (beat.sceneProps && beat.sceneProps.preset) || 'wide_knock';
    let jolt = 0;
    for (const kt of [0.04, 0.34, 0.65]) {
      const d = p - kt;
      if (d >= 0 && d < 0.15) {
        jolt = Math.max(jolt, (1 - d / 0.15) * (0.72 + kt * 0.35));
      }
    }
    const sx = Math.sin(gt * 72) * 20 * jolt;
    const sy = Math.cos(gt * 64) * 14 * jolt;
    const isRattle = preset === 'deadbolt_rattle';
    const zoom = (isRattle ? lerp(1.38, 1.56, p) : lerp(1.12, 1.28, p)) + jolt * 0.05;

    const proj = drawCoverPlate(ctx, 'evt_door_unlocks', {
      zoom,
      focusX: isRattle ? 0.60 : 0.64,
      focusY: isRattle ? 0.42 : 0.48,
      shakeX: sx,
      shakeY: sy,
      brightness: 1.12 + jolt * 0.18,
      contrast: 1.20,
    });

    // Keep door SEALED during knocks (dark jamb mask); flash hairline crimson rattle ONLY on knock impact!
    const seamL = proj.toCanvas(0.73, 0).x;
    const seamR = proj.toCanvas(0.84, 0).x;
    ctx.save();
    const maskA = clamp(0.88 - jolt * 0.42, 0.46, 0.90);
    const sg = ctx.createLinearGradient(seamL, 0, seamR, 0);
    sg.addColorStop(0, 'rgba(4,7,14,0)');
    sg.addColorStop(0.24, `rgba(4,7,14,${maskA.toFixed(3)})`);
    sg.addColorStop(0.78, `rgba(4,7,14,${maskA.toFixed(3)})`);
    sg.addColorStop(1, 'rgba(4,7,14,0)');
    ctx.fillStyle = sg;
    ctx.fillRect(seamL, 0, seamR - seamL, H);
    ctx.restore();

    if (jolt > 0.04) {
      const seam = proj.toCanvas(0.768, 0.42);
      const lg = ctx.createRadialGradient(seam.x, seam.y, 4, seam.x - 90, seam.y, 380);
      lg.addColorStop(0, `rgba(255,60,60,${(0.36 * jolt).toFixed(3)})`);
      lg.addColorStop(1, 'rgba(220,38,38,0)');
      ctx.fillStyle = lg;
      ctx.fillRect(0, 0, W, H);
    }

    drawRisingEmbers(ctx, gt, 22, 0.48, '252,165,165');
    drawDarkVignette(ctx, 0.60, true);
    drawCaptionScrim(ctx, 0.44);
  }

  function drawDoorEyes(ctx, beat, p, gt) {
    // 100% REAL photoreal A24 ajar door + shadowed figure + leather-gloved hand!
    // ZERO cartoon white vector eyes, ZERO stray orange smudge circles!
    const preset = (beat.sceneProps && beat.sceneProps.preset) || 'wide_reveal';
    const isSnap = preset === 'snap_eyes';
    const zoom = isSnap ? lerp(1.36, 1.50, easeOutCubic(p)) : lerp(1.22, 1.34, p);
    const jitterX = isSnap ? Math.sin(gt * 48) * 2.5 : 0;

    const proj = drawCoverPlate(ctx, 'evt_someone_inside', {
      zoom,
      focusX: 0.49,
      focusY: isSnap ? 0.51 : 0.55,
      shakeX: jitterX,
      brightness: isSnap ? 1.88 : 1.70,
      contrast: 1.24,
    });

    // Subtle cool dark-slate steel glaze on left door slab so it visually matches #10/#13 steel finish
    const edgeX = proj.toCanvas(0.435, 0).x;
    ctx.save();
    ctx.fillStyle = 'rgba(12,20,34,0.40)';
    ctx.fillRect(0, 0, Math.max(0, edgeX), H);
    ctx.restore();

    // Subtle deep crimson exterior catwalk fog glow bleeding behind the inner doorway slit (matches #13 lighting!)
    const slitC = proj.toCanvas(0.515, 0.42);
    const fogP = 0.80 + 0.20 * Math.sin(gt * 7);
    ctx.save();
    const fg = ctx.createRadialGradient(slitC.x, slitC.y, 24, slitC.x, slitC.y, isSnap ? 340 : 280);
    fg.addColorStop(0, `rgba(220,38,38,${(0.20 * fogP).toFixed(3)})`);
    fg.addColorStop(0.55, `rgba(127,29,29,${(0.12 * fogP).toFixed(3)})`);
    fg.addColorStop(1, 'rgba(127,29,29,0)');
    ctx.fillStyle = fg;
    ctx.fillRect(Math.max(0, edgeX), 0, 310, H);
    ctx.restore();

    drawDarkVignette(ctx, 0.50, true);
    drawCaptionScrim(ctx, 0.40);
  }

  function drawDilemmaBackdrop(ctx, beat, p, gt) {
    drawCoverPlate(ctx, 'job_fire_watchtower', {
      zoom: lerp(1.56, 1.66, p),
      focusX: 0.50,
      focusY: 0.28,
      brightness: 0.88,
      contrast: 1.22,
    });
    const wash = ctx.createLinearGradient(0, 0, 0, H);
    wash.addColorStop(0, 'rgba(8,12,24,0.58)');
    wash.addColorStop(0.5, 'rgba(38,10,16,0.44)');
    wash.addColorStop(1, 'rgba(6,8,16,0.68)');
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, W, H);
    drawDriftingMist(ctx, gt, H * 0.65, 220, 0.14, '148,163,184');
    drawRisingEmbers(ctx, gt, 28, 0.78, '248,113,113');
    drawDarkVignette(ctx, 0.64, true);
  }

  // --------------------------------------------------------------------------
  // 5. EPISODE 2 — 24H GAS STATION × SOMEONE ALREADY INSIDE (11 BESPOKE PLATES)
  // --------------------------------------------------------------------------
  function drawGasExt(ctx, beat, p, gt) {
    const preset = (beat.sceneProps && beat.sceneProps.preset) || 'wide_doors';
    const isLock = preset === 'lock_close';
    const zoom = isLock ? lerp(1.16, 1.26, p) : lerp(1.03, 1.12, p);
    const proj = drawCoverPlate(ctx, 'gas_ext_rain', {
      zoom,
      focusX: isLock ? 0.52 : 0.49,
      focusY: isLock ? 0.56 : 0.48,
      panX: Math.sin(gt * 0.85) * 6,
      brightness: 1.06,
      contrast: 1.12,
    });

    // Subtle neon red forecourt glow pulsing on wet glass & asphalt
    const neonPt = proj.toCanvas(0.24, 0.28);
    const pulse = 0.78 + 0.22 * Math.sin(gt * 5.2);
    const ng = ctx.createRadialGradient(neonPt.x, neonPt.y, 12, neonPt.x, neonPt.y, 340);
    ng.addColorStop(0, `rgba(239,68,68,${(0.18 * pulse).toFixed(3)})`);
    ng.addColorStop(1, 'rgba(239,68,68,0)');
    ctx.fillStyle = ng;
    ctx.fillRect(0, 0, W, H);

    // Subtle metallic lock sheen on center door latch during lock beat
    if (isLock) {
      const lp = proj.toCanvas(0.56, 0.58);
      const glint = Math.max(0, Math.sin(clamp((p - 0.15) / 0.55, 0, 1) * Math.PI));
      if (glint > 0.02) {
        const lg = ctx.createRadialGradient(lp.x, lp.y, 4, lp.x, lp.y, 120);
        lg.addColorStop(0, `rgba(250,204,21,${(0.32 * glint).toFixed(3)})`);
        lg.addColorStop(1, 'rgba(250,204,21,0)');
        ctx.fillStyle = lg;
        ctx.fillRect(0, 0, W, H);
      }
    }

    drawGlassRainStreaks(ctx, gt, 42, 0.22);
    drawDarkVignette(ctx, 0.62, false);
    drawCaptionScrim(ctx, 0.44);
  }

  function drawGasCounter(ctx, beat, p, gt) {
    const preset = (beat.sceneProps && beat.sceneProps.preset) || 'wide_store';
    const isChime = preset === 'chime_snap';
    const flick = Math.sin(gt * 29) * Math.sin(gt * 7.3) > 0.86 ? 0.88 : 1.06;

    if (isChime) {
      // Grounded whip-turn look back toward dark rear corner / night windows & ceiling chime sensor (ZERO recycled aisle, ZERO flat 2D radar rings!)
      const jolt = Math.max(0, 1 - p / 0.26);
      const ballastDip = (p > 0.08 && p < 0.24) ? 0.80 : flick * 0.94;
      const proj = drawCoverPlate(ctx, 'gas_counter_wide', {
        zoom: lerp(1.94, 2.16, easeOutCubic(p)),
        focusX: lerp(0.80, 0.74, easeOutCubic(p)),
        focusY: lerp(0.35, 0.39, easeOutCubic(p)),
        rotateRad: lerp(-0.048, -0.018, easeOutCubic(p)),
        shakeX: Math.sin(gt * 72) * 14 * jolt,
        shakeY: Math.cos(gt * 60) * 9 * jolt,
        brightness: ballastDip,
        contrast: 1.24,
        saturate: 0.82,
      });

      // Subtle practical crimson overhead motion-sensor LED glow on the upper-right ceiling bulkhead (photoreal light spill only!)
      const ledPt = proj.toCanvas(0.84, 0.26);
      const ledPulse = 0.65 + 0.35 * Math.sin(gt * 18);
      const lg = ctx.createRadialGradient(ledPt.x, ledPt.y, 2, ledPt.x, ledPt.y, 180);
      lg.addColorStop(0, `rgba(255,95,95,${(0.75 * ledPulse).toFixed(3)})`);
      lg.addColorStop(0.18, `rgba(239,68,68,${(0.34 * ledPulse).toFixed(3)})`);
      lg.addColorStop(1, 'rgba(220,38,38,0)');
      ctx.fillStyle = lg;
      ctx.fillRect(0, 0, W, H);

      // Subtle directional crimson edge tension from behind/right (reinforces "rings behind you")
      const backSpill = ctx.createLinearGradient(W, 0, W * 0.38, H * 0.55);
      backSpill.addColorStop(0, `rgba(185,28,28,${(0.24 + 0.14 * jolt).toFixed(3)})`);
      backSpill.addColorStop(0.55, 'rgba(127,29,29,0.08)');
      backSpill.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = backSpill;
      ctx.fillRect(0, 0, W, H);

      drawDarkVignette(ctx, 0.66, true);
      drawCaptionScrim(ctx, 0.46);
      return;
    }

    drawCoverPlate(ctx, 'gas_counter_wide', {
      zoom: lerp(1.03, 1.12, p),
      focusX: 0.48,
      focusY: 0.50,
      panX: Math.sin(gt * 0.75) * 6,
      brightness: flick * 1.05,
      contrast: 1.14,
    });
    drawDriftingMist(ctx, gt, H * 0.54, 140, 0.06, '186,230,253');
    drawDarkVignette(ctx, 0.60, false);
    drawCaptionScrim(ctx, 0.44);
  }

  function drawGasDoorSensor(ctx, beat, p, gt) {
    // Optically centered over safe-zone caption axis (x~468) and shifted slightly lower to clear top HUD boxes cleanly
    const zoom = lerp(1.13, 1.20, easeOutCubic(p));
    const proj = drawCoverPlate(ctx, 'gas_door_sensor', {
      zoom,
      focusX: 0.545,
      focusY: 0.425,
      panX: Math.sin(gt * 0.9) * 3,
      brightness: 1.08,
      contrast: 1.14,
    });

    // Dead-straight frontal glass readout bounds measured directly from gas_door_sensor.jpg
    const pTL = proj.toCanvas(0.288, 0.332);
    const pBR = proj.toCanvas(0.718, 0.476);
    const rx = pTL.x;
    const ry = pTL.y;
    const rw = Math.max(60, pBR.x - pTL.x);
    const rh = Math.max(40, pBR.y - pTL.y);
    const cx = rx + rw * 0.5;

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(rx, ry, rw, rh, 6);
    ctx.clip();

    // Recessed dark glass interior & subtle crimson backlight bleed
    ctx.fillStyle = 'rgba(6,5,8,0.68)';
    ctx.fillRect(rx, ry, rw, rh);
    const pulse = 0.80 + 0.20 * Math.sin(gt * 9.5);
    const bgGlow = ctx.createRadialGradient(cx, ry + rh * 0.72, 10, cx, ry + rh * 0.65, rw * 0.55);
    bgGlow.addColorStop(0, `rgba(220,38,38,${(0.24 * pulse).toFixed(3)})`);
    bgGlow.addColorStop(1, 'rgba(220,38,38,0)');
    ctx.fillStyle = bgGlow;
    ctx.fillRect(rx, ry, rw, rh);

    // Top row: IN:05  |  OUT:03 (ironclad math: solo clerk + 1 hidden intruder = INSIDE: 2!)
    ctx.textBaseline = 'middle';
    const topY = ry + rh * 0.28;
    const topFs = Math.max(15, Math.round(rh * 0.165));
    ctx.font = `900 ${topFs}px Consolas, "Courier New", monospace`;
    ctx.shadowColor = 'rgba(251,191,36,0.55)';
    ctx.shadowBlur = 8;
    ctx.fillStyle = '#fbbf24';
    ctx.textAlign = 'left';
    ctx.fillText('IN:05', rx + rw * 0.08, topY, rw * 0.36);
    ctx.textAlign = 'right';
    ctx.fillText('OUT:03', rx + rw * 0.92, topY, rw * 0.38);
    ctx.shadowBlur = 0;

    // Fine subtle vertical divider between IN and OUT + horizontal hairline separator
    ctx.fillStyle = 'rgba(148,163,184,0.22)';
    ctx.fillRect(cx - 1, ry + rh * 0.14, 2, rh * 0.26);
    ctx.fillRect(rx + rw * 0.06, ry + rh * 0.47, rw * 0.88, 2);

    // Bottom row: INSIDE: 2 (bright pulsing crimson LED)
    const botY = ry + rh * 0.74;
    const botFs = Math.max(24, Math.round(rh * 0.285));
    ctx.font = `900 ${botFs}px Consolas, "Courier New", monospace`;
    ctx.textAlign = 'center';
    ctx.shadowColor = `rgba(239,68,68,${(0.90 * pulse).toFixed(3)})`;
    ctx.shadowBlur = 16;
    ctx.fillStyle = pulse > 0.88 ? '#fecaca' : '#ff3b3b';
    ctx.fillText('INSIDE: 2', cx, botY, rw * 0.84);
    ctx.shadowBlur = 0;

    // Fine horizontal LCD scanlines + inner bezel shadow + smudged glass specular sheen OVER digits!
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    for (let sy = ry; sy < ry + rh; sy += 4) ctx.fillRect(rx, sy, rw, 1);

    const sheen = ctx.createLinearGradient(rx, ry, rx + rw * 0.8, ry + rh);
    sheen.addColorStop(0, 'rgba(255,255,255,0.14)');
    sheen.addColorStop(0.28, 'rgba(255,255,255,0.03)');
    sheen.addColorStop(0.55, 'rgba(255,255,255,0)');
    sheen.addColorStop(0.85, 'rgba(186,230,253,0.05)');
    sheen.addColorStop(1, 'rgba(255,255,255,0.10)');
    ctx.fillStyle = sheen;
    ctx.fillRect(rx, ry, rw, rh);

    ctx.strokeStyle = 'rgba(0,0,0,0.68)';
    ctx.lineWidth = 10;
    ctx.strokeRect(rx, ry, rw, rh);
    ctx.restore();

    // Pulse the real red power LED on left metal bezel (u=0.170, v=0.405)
    const led = proj.toCanvas(0.170, 0.405);
    const lg = ctx.createRadialGradient(led.x, led.y, 1, led.x, led.y, 26);
    lg.addColorStop(0, `rgba(255,90,90,${(0.85 * pulse).toFixed(3)})`);
    lg.addColorStop(1, 'rgba(239,68,68,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(led.x - 30, led.y - 30, 60, 60);

    drawDarkVignette(ctx, 0.62, true);
    drawCaptionScrim(ctx, 0.46);
  }

  function drawGasAisle(ctx, beat, p, gt) {
    const flick = Math.sin(gt * 34) * Math.sin(gt * 11) > 0.88 ? 0.88 : 1.07;
    const walkBob = Math.sin(gt * 4.8) * 6;
    drawCoverPlate(ctx, 'gas_aisle_empty', {
      zoom: lerp(1.03, 1.17, p),
      focusX: 0.50,
      focusY: 0.50,
      panX: Math.sin(gt * 1.1) * 8,
      panY: walkBob,
      brightness: flick,
      contrast: 1.14,
    });
    drawDriftingMist(ctx, gt, H * 0.55, 160, 0.06, '186,230,253');
    drawDarkVignette(ctx, 0.64, false);
    drawCaptionScrim(ctx, 0.46);
  }

  function drawGasCoolerWall(ctx, beat, p, gt) {
    const zoom = lerp(1.04, 1.13, p);
    drawCoverPlate(ctx, 'gas_cooler_wall', {
      zoom,
      focusX: lerp(0.46, 0.54, easeInOut(p)),
      focusY: 0.48,
      brightness: 1.08,
      contrast: 1.12,
    });
    drawDriftingMist(ctx, gt, H * 0.70, 180, 0.11, '165,243,252');
    drawDarkVignette(ctx, 0.56, false);
    drawCaptionScrim(ctx, 0.44);
  }

  function drawGasCctvMonitor(ctx, beat, p, gt) {
    const preset = (beat.sceneProps && beat.sceneProps.preset) || 'quad_alert';
    const isAlert = preset === 'quad_alert';
    const zoom = isAlert ? lerp(1.00, 1.04, easeOutCubic(p)) : lerp(1.00, 1.03, p);
    const img = images['gas_cctv_monitor'];

    // External HUD is hidden on gs_b09; shift CRT monitor cleanly up so screen glass sits strictly at y=375..1035
    // leaving >= 25-75px dark lower bezel gap completely clear above captions (y >= 1060)!
    ctx.fillStyle = '#05080d';
    ctx.fillRect(0, 0, W, H);
    let rx = 180, ry = 375, rw = 716, rh = 660;
    if (img && img.complete && img.naturalWidth) {
      const iw = img.naturalWidth, ih = img.naturalHeight;
      const sc = Math.max(W / iw, H / ih) * zoom;
      const drawW = iw * sc;
      const drawH = ih * sc;
      const dx = W * 0.5 - 0.5 * drawW + Math.sin(gt * 0.8) * 3;
      const dy = -270 - (drawH - H) * 0.35;
      ctx.save();
      ctx.filter = 'brightness(1.08) contrast(1.14)';
      ctx.drawImage(img, dx, dy, drawW, drawH);
      ctx.filter = 'none';
      ctx.restore();

      // Seamless dark wooden counter shadow fill below bottom edge of shifted monitor plate
      const botEdge = dy + drawH;
      if (botEdge < H) {
        const fillG = ctx.createLinearGradient(0, botEdge - 36, 0, H);
        fillG.addColorStop(0, 'rgba(6,9,14,0)');
        fillG.addColorStop(0.16, 'rgba(5,8,12,0.96)');
        fillG.addColorStop(1, '#04060a');
        ctx.fillStyle = fillG;
        ctx.fillRect(0, botEdge - 36, W, H - botEdge + 36);
      }
      rx = dx + 0.168 * drawW;
      ry = dy + 0.336 * drawH;
      rw = (0.832 - 0.168) * drawW;
      rh = (0.680 - 0.336) * drawH;
    }
    const qw = rw * 0.5;
    const qh = rh * 0.5;

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(rx, ry, rw, rh, 22);
    ctx.clip();

    ctx.fillStyle = '#060c0a';
    ctx.fillRect(rx, ry, rw, rh);

    // Logically & architecturally accurate 4-cam quad feeds:
    // CAM 1 = Locked Front Doors, CAM 2 = High Store View, CAM 3 = Empty Snack Aisle,
    // CAM 4 = EXACT high-angle overhead wire-shelf stockroom from #11 (gas_cam4_figure) with face obscured in shadow so room continuity is 100% intact without spoiling his pale stare!
    const quads = [
      { key: 'gas_ext_rain', x: rx, y: ry, lbl: 'CAM 1', status: 'LOCKED', alert: false, topCrop: true },
      { key: 'gas_counter_wide', x: rx + qw, y: ry, lbl: 'CAM 2', status: 'CLEAR', alert: false, topCrop: true },
      { key: 'gas_aisle_empty', x: rx, y: ry + qh, lbl: 'CAM 3', status: 'CLEAR', alert: false, topCrop: false },
      { key: 'gas_cam4_figure', x: rx + qw, y: ry + qh, lbl: 'CAM 4', status: isAlert ? 'MOTION' : 'LIVE', alert: isAlert, topCrop: false, maskFace: true },
    ];

    quads.forEach((q) => {
      const qImg = images[q.key];
      ctx.save();
      ctx.beginPath();
      ctx.rect(q.x + 2, q.y + 2, qw - 4, qh - 4);
      ctx.clip();

      ctx.filter = q.alert
        ? 'grayscale(1) contrast(1.42) brightness(0.66)'
        : 'grayscale(1) contrast(1.18) brightness(0.84)';
      if (q.topCrop && qImg && qImg.complete && qImg.naturalWidth) {
        const sc = Math.max((qw - 4) / qImg.naturalWidth, (qh - 4) / (qImg.naturalHeight * 0.58));
        const dw = qImg.naturalWidth * sc;
        const dh = qImg.naturalHeight * sc;
        ctx.drawImage(qImg, q.x + (qw - dw) * 0.5, q.y + 2, dw, dh);
      } else {
        drawImageCoverInRect(ctx, qImg, q.x + 2, q.y + 2, qw - 4, qh - 4, 0.94);
      }
      ctx.filter = 'none';

      // On CAM 4: preserve exact overhead wire-rack stockroom geometry while cloaking the intruder's face in dark hood shadow + red motion brackets (no early face spoiler before #11!)
      if (q.alert) {
        ctx.fillStyle = 'rgba(220,38,38,0.14)';
        ctx.fillRect(q.x + 2, q.y + 2, qw - 4, qh - 4);

        if (q.maskFace) {
          // Soft dark shadow hood veil strictly over center face region so silhouette stays eerie & unreadable on small quad
          const fx = q.x + qw * 0.51;
          const fy = q.y + qh * 0.44;
          const veil = ctx.createRadialGradient(fx, fy, 4, fx, fy + 6, qw * 0.22);
          veil.addColorStop(0, 'rgba(3,5,8,0.96)');
          veil.addColorStop(0.52, 'rgba(4,6,10,0.82)');
          veil.addColorStop(1, 'rgba(4,6,10,0)');
          ctx.fillStyle = veil;
          ctx.fillRect(q.x + 2, q.y + 2, qw - 4, qh - 4);
        }

        // Crisp subtle CCTV motion-detector corner brackets around the standing hooded figure between racks
        const sx = q.x + qw * 0.51 + Math.sin(gt * 3.0) * 2;
        const sy = q.y + qh * 0.54;
        const bw = qw * 0.36, bh = qh * 0.50;
        const bx0 = sx - bw * 0.5, by0 = sy - bh * 0.5, bx1 = sx + bw * 0.5, by1 = sy + bh * 0.5, cl = 14;
        const aPulse = 0.62 + 0.38 * Math.sin(gt * 14);
        ctx.strokeStyle = `rgba(255,82,82,${aPulse.toFixed(3)})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(bx0, by0 + cl); ctx.lineTo(bx0, by0); ctx.lineTo(bx0 + cl, by0);
        ctx.moveTo(bx1 - cl, by0); ctx.lineTo(bx1, by0); ctx.lineTo(bx1, by0 + cl);
        ctx.moveTo(bx0, by1 - cl); ctx.lineTo(bx0, by1); ctx.lineTo(bx0 + cl, by1);
        ctx.moveTo(bx1 - cl, by1); ctx.lineTo(bx1, by1); ctx.lineTo(bx1, by1 - cl);
        ctx.stroke();
      } else {
        ctx.fillStyle = 'rgba(134,239,172,0.07)';
        ctx.fillRect(q.x + 2, q.y + 2, qw - 4, qh - 4);
      }

      // Unified monochrome/phosphor CRT quadrant OSD headers (rendered UNDER scanlines & glass vignette!)
      const fs = Math.max(13, Math.round(qh * 0.084));
      ctx.fillStyle = 'rgba(2,6,10,0.72)';
      ctx.fillRect(q.x + 10, q.y + 10, qw - 20, fs + 10);
      ctx.font = `800 ${fs}px Consolas, "Courier New", monospace`;
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.shadowColor = q.alert ? 'rgba(255,90,90,0.55)' : 'rgba(134,239,172,0.35)';
      ctx.shadowBlur = 5;
      ctx.fillStyle = q.alert ? '#fca5a5' : '#cbd5e1';
      ctx.fillText(q.lbl, q.x + 16, q.y + 15 + fs * 0.5, qw * 0.38);

      ctx.textAlign = 'right';
      const blink = !q.alert || Math.sin(gt * 14) > -0.25;
      if (blink) {
        ctx.fillStyle = q.alert ? '#ff6b6b' : '#a7f3d0';
        ctx.fillText(q.status, q.x + qw - 16, q.y + 15 + fs * 0.5, qw * 0.42);
      }
      ctx.shadowBlur = 0;

      // Subtle inset crimson alert frame inside CAM 4
      if (q.alert) {
        const aPulse = 0.55 + 0.45 * Math.sin(gt * 14);
        ctx.strokeStyle = `rgba(239,68,68,${aPulse.toFixed(3)})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(q.x + 8, q.y + 8, qw - 20, qh - 20, 8);
        ctx.stroke();
      }
      ctx.restore();
    });

    // CRT quad divider crosshairs, scanlines, snow grain, curved tube vignette & glass sheen OVER all labels
    ctx.fillStyle = 'rgba(203,213,225,0.42)';
    ctx.fillRect(rx + qw - 1, ry, 2, rh);
    ctx.fillRect(rx, ry + qh - 1, rw, 2);

    ctx.fillStyle = 'rgba(0,0,0,0.24)';
    for (let sy = ry; sy < ry + rh; sy += 4) ctx.fillRect(rx, sy, rw, 1);

    ctx.fillStyle = 'rgba(226,232,240,0.16)';
    for (let i = 0; i < 30; i++) {
      const sx = rx + hash(i * 17.3 + Math.floor(gt * 18)) * rw;
      const sy = ry + hash(i * 31.1 + Math.floor(gt * 18)) * rh;
      ctx.fillRect(sx, sy, 3, 2);
    }

    const crtVig = ctx.createRadialGradient(rx + rw * 0.5, ry + rh * 0.5, rw * 0.28, rx + rw * 0.5, ry + rh * 0.5, rw * 0.65);
    crtVig.addColorStop(0, 'rgba(0,0,0,0)');
    crtVig.addColorStop(0.78, 'rgba(0,0,0,0.28)');
    crtVig.addColorStop(1, 'rgba(0,0,0,0.78)');
    ctx.fillStyle = crtVig;
    ctx.fillRect(rx, ry, rw, rh);

    const glassRefl = ctx.createLinearGradient(rx, ry, rx + rw * 0.85, ry + rh * 0.75);
    glassRefl.addColorStop(0, 'rgba(255,255,255,0.13)');
    glassRefl.addColorStop(0.24, 'rgba(255,255,255,0.03)');
    glassRefl.addColorStop(0.50, 'rgba(255,255,255,0)');
    glassRefl.addColorStop(1, 'rgba(186,230,253,0.06)');
    ctx.fillStyle = glassRefl;
    ctx.fillRect(rx, ry, rw, rh);
    ctx.restore();

    drawDarkVignette(ctx, 0.54, isAlert);
    drawCaptionScrim(ctx, 0.42);
  }

  function drawGasStaffDoor(ctx, beat, p, gt) {
    const preset = (beat.sceneProps && beat.sceneProps.preset) || 'wide_closed';
    const isRattle = preset === 'handle_rattle';
    if (isRattle) {
      // Restrained ominous slow-lever-depress & latch-click micro-jolts (consistent with door smoothly opening in #14!)
      let turnJolt = 0;
      for (const kt of [0.16, 0.46, 0.78]) {
        const d = p - kt;
        if (d >= 0 && d < 0.14) turnJolt = Math.max(turnJolt, (1 - d / 0.14) * 0.85);
      }
      const proj = drawCoverPlate(ctx, 'gas_staff_door_closed', {
        zoom: lerp(2.10, 2.36, easeInOut(p)) + turnJolt * 0.03,
        focusX: 0.67,
        focusY: 0.535,
        rotateRad: lerp(-0.055, -0.072, p) + Math.sin(gt * 48) * 0.008 * turnJolt,
        shakeX: Math.sin(gt * 54) * 7 * turnJolt,
        shakeY: Math.cos(gt * 46) * 5 * turnJolt,
        brightness: 1.12 + turnJolt * 0.10,
        contrast: 1.18,
      });

      // Red overhead spill glinting sharply across the silver lever handle as the latch clicks
      const hp = proj.toCanvas(0.67, 0.545);
      const rg = ctx.createRadialGradient(hp.x, hp.y - 120, 18, hp.x, hp.y, 400);
      rg.addColorStop(0, `rgba(255,75,75,${(0.20 + 0.22 * turnJolt).toFixed(3)})`);
      rg.addColorStop(1, 'rgba(220,38,38,0)');
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, W, H);

      drawRisingEmbers(ctx, gt, 14, 0.32, '226,232,240');
      drawDarkVignette(ctx, 0.62, true);
      drawCaptionScrim(ctx, 0.44);
      return;
    }

    // Wide establishing hallway view of the sealed blue-grey steel door, pipes, bulkhead & kickplate
    const proj = drawCoverPlate(ctx, 'gas_staff_door_closed', {
      zoom: lerp(1.00, 1.05, p),
      focusX: 0.50,
      focusY: 0.50,
      brightness: 1.06,
      contrast: 1.14,
    });
    const lamp = proj.toCanvas(0.50, 0.175);
    const lPulse = 0.72 + 0.28 * Math.sin(gt * 4.5);
    const lg = ctx.createRadialGradient(lamp.x, lamp.y, 12, lamp.x, lamp.y, 280);
    lg.addColorStop(0, `rgba(255,70,70,${(0.26 * lPulse).toFixed(3)})`);
    lg.addColorStop(0.5, `rgba(220,38,38,${(0.11 * lPulse).toFixed(3)})`);
    lg.addColorStop(1, 'rgba(220,38,38,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(0, 0, W, H);

    drawDarkVignette(ctx, 0.56, false);
    drawCaptionScrim(ctx, 0.44);
  }

  function drawGasCam4Figure(ctx, beat, p, gt) {
    const zoom = lerp(1.02, 1.15, easeOutCubic(p));
    drawCoverPlate(ctx, 'gas_cam4_figure', {
      zoom,
      focusX: 0.50,
      focusY: lerp(0.49, 0.45, p),
      shakeX: Math.sin(gt * 38) * 1.4,
      brightness: 1.08,
      contrast: 1.18,
    });

    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    for (let sy = 0; sy < H; sy += 6) ctx.fillRect(0, sy, W, 1.5);

    ctx.fillStyle = 'rgba(220,252,231,0.12)';
    for (let i = 0; i < 36; i++) {
      const sx = hash(i * 13.7 + Math.floor(gt * 16)) * W;
      const sy = hash(i * 29.3 + Math.floor(gt * 16)) * H;
      ctx.fillRect(sx, sy, 4, 2);
    }

    ctx.strokeStyle = 'rgba(203,213,225,0.34)';
    ctx.lineWidth = 3;
    const x0 = 64, x1 = 872, y0 = 472, y1 = 1040, len = 26;
    ctx.beginPath();
    ctx.moveTo(x0, y0 + len); ctx.lineTo(x0, y0); ctx.lineTo(x0 + len, y0);
    ctx.moveTo(x1 - len, y0); ctx.lineTo(x1, y0); ctx.lineTo(x1, y0 + len);
    ctx.moveTo(x0, y1 - len); ctx.lineTo(x0, y1); ctx.lineTo(x0 + len, y1);
    ctx.moveTo(x1 - len, y1); ctx.lineTo(x1, y1); ctx.lineTo(x1, y1 - len);
    ctx.stroke();
    ctx.restore();

    drawDarkVignette(ctx, 0.52, false);
    drawCaptionScrim(ctx, 0.42);
  }

  function drawGasCoolerHand(ctx, beat, p, gt) {
    // Shifted cleanly upward (focusY=0.65 at zoom 1.16..1.24 -> wrist ends ~y=963, 97px clear ABOVE captions!)
    // plus kinetic palm-slap micro-shake on impact & blooming cold condensation halo around pressed hand!
    const slapJolt = Math.max(0, 1 - p / 0.18);
    const zoom = lerp(1.16, 1.24, p) + slapJolt * 0.025;
    const proj = drawCoverPlate(ctx, 'gas_cooler_hand', {
      zoom,
      focusX: 0.50,
      focusY: 0.65,
      panX: Math.sin(gt * 1.1) * 4,
      shakeX: Math.sin(gt * 68) * 10 * slapJolt,
      shakeY: Math.cos(gt * 58) * 8 * slapJolt,
      brightness: 1.12,
      contrast: 1.18,
    });

    // Subtle expanding cold-frost condensation ring blooming around the wet palm after contact
    const palmPt = proj.toCanvas(0.50, 0.50);
    const frostP = clamp((p - 0.05) / 0.85, 0, 1);
    const frostRad = 90 + easeOutCubic(frostP) * 140;
    const frostG = ctx.createRadialGradient(palmPt.x, palmPt.y, 18, palmPt.x, palmPt.y, frostRad);
    frostG.addColorStop(0, `rgba(224,242,254,${(0.14 * (1 - frostP * 0.4)).toFixed(3)})`);
    frostG.addColorStop(0.55, `rgba(186,230,253,${(0.08 * frostP).toFixed(3)})`);
    frostG.addColorStop(1, 'rgba(186,230,253,0)');
    ctx.fillStyle = frostG;
    ctx.fillRect(0, 0, W, H);

    // Subtle cold-cyan specular glint lifting the hooded shadow lurking behind the cans
    const fig = proj.toCanvas(0.66, 0.43);
    const fg = ctx.createRadialGradient(fig.x, fig.y, 12, fig.x, fig.y, 160);
    fg.addColorStop(0, 'rgba(186,230,253,0.20)');
    fg.addColorStop(1, 'rgba(186,230,253,0)');
    ctx.fillStyle = fg;
    ctx.fillRect(0, 0, W, H);

    drawDriftingMist(ctx, gt, H * 0.64, 180, 0.12, '165,243,252');
    drawGlassRainStreaks(ctx, gt, 20, 0.14);
    drawDarkVignette(ctx, 0.56, false);
    drawCaptionScrim(ctx, 0.44);
  }

  function drawGasDoorAjar(ctx, beat, p, gt) {
    // Live multi-stage door-opening transition: starts sealed (gas_staff_door_closed) and smoothly creaks open
    // into gas_staff_door_ajar (eliminating static freeze-frame feel while keeping fingers/handle 150px+ ABOVE captions!)
    const openAlpha = clamp((p - 0.08) / 0.34, 0, 1);
    const easedOpen = easeInOut(openAlpha);
    const zoom = lerp(1.06, 1.18, easeOutCubic(p));
    const camOpts = {
      zoom,
      focusX: 0.50,
      focusY: 0.56,
      panX: Math.sin(gt * 1.1) * 2.5,
      shakeX: (openAlpha > 0 && openAlpha < 1) ? Math.sin(gt * 42) * 2.2 : 0,
      brightness: 1.10,
      contrast: 1.16,
    };

    let proj;
    if (easedOpen < 0.995) {
      proj = drawCoverPlate(ctx, 'gas_staff_door_closed', camOpts);
    }
    if (easedOpen > 0.005) {
      ctx.save();
      ctx.globalAlpha = easedOpen;
      proj = drawCoverPlate(ctx, 'gas_staff_door_ajar', camOpts);
      ctx.restore();
    }
    if (!proj) proj = drawCoverPlate(ctx, 'gas_staff_door_ajar', camOpts);

    // Expanding crimson bulkhead spill as the gap widens
    const lamp = proj.toCanvas(0.50, 0.175);
    const pulse = 0.78 + 0.22 * Math.sin(gt * 8.0);
    const lg = ctx.createRadialGradient(lamp.x, lamp.y, 10, lamp.x, lamp.y, 280 + easedOpen * 70);
    lg.addColorStop(0, `rgba(255,65,65,${((0.20 + 0.08 * easedOpen) * pulse).toFixed(3)})`);
    lg.addColorStop(1, 'rgba(220,38,38,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(0, 0, W, H);

    drawDarkVignette(ctx, 0.54, true);
    drawCaptionScrim(ctx, 0.42);
  }

  function drawGasDoorOpen(ctx, beat, p, gt) {
    // Dramatic imposing push-in on the wide-open threshold + crimson top-edge rim separation along glossy wet raincoat!
    const zoom = lerp(1.22, 1.36, easeOutCubic(p));
    const proj = drawCoverPlate(ctx, 'gas_staff_door_open', {
      zoom,
      focusX: 0.55,
      focusY: 0.48,
      shakeX: Math.sin(gt * 46) * 2.0,
      brightness: 1.16,
      contrast: 1.16,
    });
    const lamp = proj.toCanvas(0.50, 0.175);
    const pulse = 0.80 + 0.20 * Math.sin(gt * 11.0);
    const lg = ctx.createRadialGradient(lamp.x, lamp.y, 12, lamp.x, lamp.y, 380);
    lg.addColorStop(0, `rgba(255,70,70,${(0.30 * pulse).toFixed(3)})`);
    lg.addColorStop(1, 'rgba(220,38,38,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(0, 0, W, H);

    // Subtle crimson practical top-rim spill separating his wet hood, shoulders & slicker from the black doorway void
    const hoodPt = proj.toCanvas(0.60, 0.40);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const rim = ctx.createRadialGradient(hoodPt.x, hoodPt.y, 20, hoodPt.x, hoodPt.y + 80, 310);
    rim.addColorStop(0, `rgba(248,113,113,${(0.22 * pulse).toFixed(3)})`);
    rim.addColorStop(0.55, 'rgba(185,28,28,0.10)');
    rim.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rim;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();

    drawDarkVignette(ctx, 0.52, true);
    drawCaptionScrim(ctx, 0.42);
  }

  function drawGasDilemmaBackdrop(ctx, beat, p, gt) {
    // Rich atmospheric rain-lit forecourt & glowing red neon visible behind the crisp A/B cards (ZERO crushed mud!)
    const proj = drawCoverPlate(ctx, 'gas_ext_rain', {
      zoom: lerp(1.10, 1.20, p),
      focusX: 0.50,
      focusY: 0.44,
      brightness: 1.16,
      contrast: 1.14,
    });
    const neonPt = proj.toCanvas(0.28, 0.30);
    const ng = ctx.createRadialGradient(neonPt.x, neonPt.y, 16, neonPt.x, neonPt.y, 480);
    ng.addColorStop(0, 'rgba(239,68,68,0.28)');
    ng.addColorStop(1, 'rgba(239,68,68,0)');
    ctx.fillStyle = ng;
    ctx.fillRect(0, 0, W, H);

    const wash = ctx.createLinearGradient(0, 0, 0, H);
    wash.addColorStop(0, 'rgba(6,10,18,0.34)');
    wash.addColorStop(0.5, 'rgba(28,8,14,0.22)');
    wash.addColorStop(1, 'rgba(4,7,14,0.42)');
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, W, H);
    drawGlassRainStreaks(ctx, gt, 36, 0.22);
    drawDriftingMist(ctx, gt, H * 0.68, 220, 0.14, '148,163,184');
    drawDarkVignette(ctx, 0.46, true);
  }

  function drawShiftScene(ctx, scene, beat, clip, beatProgress, globalTime) {
    const p = clamp(beatProgress || 0, 0, 1);
    const gt = globalTime || 0;
    switch (scene) {
      case 'shift_roulette_spin':
        drawRouletteSpin(ctx, beat, clip, p, gt);
        return true;
      case 'shift_watchtower_ext':
        drawWatchtowerExt(ctx, beat, p, gt);
        return true;
      case 'shift_cab_desk':
        drawCabDesk(ctx, beat, p, gt);
        return true;
      case 'shift_radio_macro':
        drawRadioMacro(ctx, beat, p, gt);
        return true;
      case 'shift_north_window':
        drawNorthWindow(ctx, beat, p, gt);
        return true;
      case 'shift_cab_door':
        drawCabDoor(ctx, beat, p, gt);
        return true;
      case 'shift_watchtower_stairs':
        drawWatchtowerStairs(ctx, beat, p, gt);
        return true;
      case 'shift_door_breach':
        drawDoorBreach(ctx, beat, p, gt);
        return true;
      case 'shift_door_eyes':
        drawDoorEyes(ctx, beat, p, gt);
        return true;
      case 'shift_dilemma_backdrop':
        drawDilemmaBackdrop(ctx, beat, p, gt);
        return true;
      // Episode 2: 24H Gas Station x Someone Already Inside
      case 'shift_gas_ext':
        drawGasExt(ctx, beat, p, gt);
        return true;
      case 'shift_gas_counter':
        drawGasCounter(ctx, beat, p, gt);
        return true;
      case 'shift_gas_door_sensor':
        drawGasDoorSensor(ctx, beat, p, gt);
        return true;
      case 'shift_gas_aisle':
        drawGasAisle(ctx, beat, p, gt);
        return true;
      case 'shift_gas_cooler_wall':
        drawGasCoolerWall(ctx, beat, p, gt);
        return true;
      case 'shift_gas_cctv_monitor':
        drawGasCctvMonitor(ctx, beat, p, gt);
        return true;
      case 'shift_gas_staff_door':
        drawGasStaffDoor(ctx, beat, p, gt);
        return true;
      case 'shift_gas_cam4_figure':
        drawGasCam4Figure(ctx, beat, p, gt);
        return true;
      case 'shift_gas_cooler_hand':
        drawGasCoolerHand(ctx, beat, p, gt);
        return true;
      case 'shift_gas_door_ajar':
        drawGasDoorAjar(ctx, beat, p, gt);
        return true;
      case 'shift_gas_door_open':
        drawGasDoorOpen(ctx, beat, p, gt);
        return true;
      case 'shift_gas_dilemma_backdrop':
        drawGasDilemmaBackdrop(ctx, beat, p, gt);
        return true;
      default:
        return false;
    }
  }

  global.HorrorShiftScenes = {
    drawShiftScene,
    whenReady,
    JOB_CARDS,
    EVENT_CARDS,
  };
})(window);
