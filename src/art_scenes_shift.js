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

  function drawImageCoverInRect(ctx, img, rx, ry, rw, rh, alpha, filterStr) {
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
    if (filterStr) ctx.filter = filterStr;
    ctx.beginPath();
    ctx.rect(rx, ry, rw, rh);
    ctx.clip();
    ctx.drawImage(img, dx, dy, dw, dh);
    ctx.filter = 'none';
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
    const floorGlow = ctx.createRadialGradient(540, 1280, 40, 540, 1460, 660);
    floorGlow.addColorStop(0, 'rgba(185,28,28,0.20)');
    floorGlow.addColorStop(0.5, 'rgba(88,28,36,0.09)');
    floorGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = floorGlow;
    ctx.fillRect(0, 1120, W, 800);
    ctx.strokeStyle = 'rgba(148,163,184,0.10)';
    ctx.lineWidth = 2;
    for (let k = -3; k <= 3; k++) {
      ctx.beginPath();
      ctx.moveTo(540 + k * 118, 1084);
      ctx.lineTo(540 + k * 295, H);
      ctx.stroke();
    }
    drawDriftingMist(ctx, gt, 1340, 220, 0.09, '220,38,38');

    // 2. Symmetrically centered casino roulette viewport (x: 60..1020, center 540; vertical y: 472..1028 cleanly above TikTok bottom/right UI!)
    const safeLeft = 60;
    const safeRight = 1020;
    const safeW = safeRight - safeLeft;
    const bayCenterX = 540;
    const railTopY = 472;
    const railBotY = 1028;
    const cardW = 356;
    const cardH = 508;
    const gap = 24;
    const stride = cardW + gap;
    const cardY = 496;

    // Recessed dark casino bay housing backdrop
    ctx.fillStyle = '#07080d';
    ctx.fillRect(safeLeft, railTopY + 8, safeW, railBotY - railTopY - 16);

    const railG = ctx.createLinearGradient(0, railTopY - 8, 0, railTopY + 12);
    railG.addColorStop(0, '#090c14');
    railG.addColorStop(0.5, '#475569');
    railG.addColorStop(1, '#0b0e16');
    ctx.fillStyle = railG;
    ctx.fillRect(safeLeft, railTopY - 8, safeW, 18);
    ctx.fillRect(safeLeft, railBotY - 8, safeW, 18);
    ctx.fillStyle = 'rgba(239,68,68,0.22)';
    ctx.fillRect(safeLeft, railTopY - 12, safeW, 5);
    ctx.fillRect(safeLeft, railBotY + 8, safeW, 5);

    const lockP = 0.64;
    const locked = p >= lockP;
    const u = clamp(p / lockP, 0, 1);
    const eased = 1 - Math.pow(1 - u, 1.9);
    const totalStrides = 11;
    const startOffset = targetIdx - totalStrides;
    const curSlot = startOffset + totalStrides * eased;
    // Tactile casino spring-flipper kick whenever a card seam passes the center yellow pointer!
    const slotFrac = ((curSlot % 1) + 1) % 1;
    const seamKick = !locked ? Math.pow(Math.max(0, 1 - Math.abs(slotFrac - 0.5) / 0.22), 2) : 0;

    // 3. Draw seamlessly wrapped scrolling containment glass pods clipped strictly inside safeLeft..safeRight
    ctx.save();
    ctx.beginPath();
    ctx.rect(safeLeft + 4, railTopY + 10, safeW - 8, railBotY - railTopY - 18);
    ctx.clip();

    const firstSlot = Math.floor(curSlot) - 2;
    const lastSlot = Math.ceil(curSlot) + 2;
    const speedBlur = u < 0.42 ? (1 - u / 0.42) : 0;

    for (let si = firstSlot; si <= lastSlot; si++) {
      const idx = ((si % deck.length) + deck.length) % deck.length;
      const card = deck[idx];
      const cx = bayCenterX + (si - curSlot) * stride;
      const rx = cx - cardW * 0.5;
      if (rx > safeRight + 40 || rx + cardW < safeLeft - 40) continue;

      const distFromNeedle = Math.abs(cx - bayCenterX);
      const isCenterLocked = locked && distFromNeedle < 18;
      const centerFocus = clamp(1 - distFromNeedle / (stride * 1.15), 0, 1);
      const img = images[card.key];
      const cardFilter = card.id === 'someone_inside'
        ? 'brightness(1.42) contrast(1.16)'
        : (card.id === 'power_out' || card.id === 'door_unlocks' ? 'brightness(1.16) contrast(1.08)' : '');

      if (speedBlur > 0.10) {
        drawImageCoverInRect(ctx, img, rx - speedBlur * 36, cardY, cardW, cardH, 0.24 * speedBlur, cardFilter);
        drawImageCoverInRect(ctx, img, rx - speedBlur * 16, cardY, cardW, cardH, 0.36 * speedBlur, cardFilter);
      }

      ctx.save();
      ctx.fillStyle = '#0b0e15';
      ctx.strokeStyle = isCenterLocked
        ? `rgba(239,68,68,${0.90 + 0.10 * Math.sin(gt * 18)})`
        : (centerFocus > 0.65 ? 'rgba(250,204,21,0.52)' : 'rgba(148,163,184,0.36)');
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

      const podAlpha = 0.78 + 0.22 * centerFocus;
      drawImageCoverInRect(ctx, img, rx + 6, cardY + 6, cardW - 12, cardH - 12, podAlpha, cardFilter);

      if (centerFocus < 0.85) {
        ctx.fillStyle = `rgba(6,9,18,${(1 - centerFocus) * 0.40})`;
        ctx.fillRect(rx + 6, cardY + 6, cardW - 12, cardH - 12);
      }

      const sheenG = ctx.createLinearGradient(rx, cardY, rx + cardW * 0.7, cardY + cardH * 0.65);
      sheenG.addColorStop(0, 'rgba(255,255,255,0.11)');
      sheenG.addColorStop(0.32, 'rgba(255,255,255,0.02)');
      sheenG.addColorStop(0.36, 'rgba(255,255,255,0.0)');
      sheenG.addColorStop(1, 'rgba(255,255,255,0.0)');
      ctx.fillStyle = sheenG;
      ctx.fillRect(rx + 6, cardY + 6, cardW - 12, cardH - 12);

      // Brief glossy golden casino glint sweeping diagonally across locked card on lock-in
      if (isCenterLocked) {
        const gP = clamp((p - lockP) / 0.18, 0, 1);
        if (gP < 1) {
          const gx = lerp(rx - 140, rx + cardW + 140, gP);
          const glG = ctx.createLinearGradient(gx - 70, cardY, gx + 70, cardY + cardH);
          glG.addColorStop(0, 'rgba(254,240,138,0)');
          glG.addColorStop(0.5, `rgba(254,240,138,${(0.28 * (1 - gP)).toFixed(3)})`);
          glG.addColorStop(1, 'rgba(254,240,138,0)');
          ctx.fillStyle = glG;
          ctx.fillRect(rx + 6, cardY + 6, cardW - 12, cardH - 12);
        }
      }

      // Only draw typography on cards cleanly inside the center display window (zero sliced text on peeking edge cards!)
      const titleAlpha = clamp((centerFocus - 0.68) / 0.24, 0, 1);
      if (titleAlpha > 0.02) {
        const hdrG = ctx.createLinearGradient(0, cardY + 6, 0, cardY + 132);
        hdrG.addColorStop(0, `rgba(3,5,10,${(0.96 * titleAlpha).toFixed(3)})`);
        hdrG.addColorStop(0.74, `rgba(3,5,10,${(0.78 * titleAlpha).toFixed(3)})`);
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
        ctx.font = '900 31px "Montserrat", "Poppins", "Arial Black", sans-serif';
        ctx.fillText(card.label, cx, cardY + 40, cardW - 28);
        ctx.shadowBlur = 0;

        if (card.sub) {
          ctx.shadowColor = 'rgba(0,0,0,0.94)';
          ctx.shadowBlur = 6;
          ctx.fillStyle = isCenterLocked ? '#fef08a' : '#f1f5f9';
          ctx.font = '900 25px Consolas, "Courier New", monospace';
          ctx.fillText(card.sub, cx, cardY + 82, cardW - 28);
          ctx.shadowBlur = 0;
        }
        ctx.restore();
      }

      const btmG = ctx.createLinearGradient(0, cardY + cardH - 82, 0, cardY + cardH);
      btmG.addColorStop(0, 'rgba(0,0,0,0)');
      btmG.addColorStop(1, 'rgba(3,4,8,0.82)');
      ctx.fillStyle = btmG;
      ctx.fillRect(rx + 6, cardY + cardH - 82, cardW - 12, 82);

      ctx.fillStyle = isCenterLocked ? '#ef4444' : '#f59e0b';
      ctx.beginPath();
      ctx.arc(cx, cardY + cardH - 22, isCenterLocked ? 7 : 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Smooth symmetric 128px dark horizontal edge-fade masks inside safeLeft..safeRight
    const leftEdge = ctx.createLinearGradient(safeLeft, 0, safeLeft + 128, 0);
    leftEdge.addColorStop(0, 'rgba(7,8,13,0.98)');
    leftEdge.addColorStop(0.45, 'rgba(7,8,13,0.68)');
    leftEdge.addColorStop(1, 'rgba(7,8,13,0)');
    ctx.fillStyle = leftEdge;
    ctx.fillRect(safeLeft, railTopY + 10, 128, railBotY - railTopY - 18);

    const rightEdge = ctx.createLinearGradient(safeRight - 128, 0, safeRight, 0);
    rightEdge.addColorStop(0, 'rgba(7,8,13,0)');
    rightEdge.addColorStop(0.55, 'rgba(7,8,13,0.68)');
    rightEdge.addColorStop(1, 'rgba(7,8,13,0.98)');
    ctx.fillStyle = rightEdge;
    ctx.fillRect(safeRight - 128, railTopY + 10, 128, railBotY - railTopY - 18);
    ctx.restore();

    // Symmetric metallic left & right bezel walls framing the recessed casino window
    const sideWallG = ctx.createLinearGradient(0, railTopY, 0, railBotY);
    sideWallG.addColorStop(0, '#334155');
    sideWallG.addColorStop(0.5, '#64748b');
    sideWallG.addColorStop(1, '#1e293b');
    ctx.fillStyle = sideWallG;
    ctx.fillRect(safeLeft - 4, railTopY - 8, 8, railBotY - railTopY + 18);
    ctx.fillRect(safeRight - 4, railTopY - 8, 8, railBotY - railTopY + 18);

    // 4. Crisp outer yellow L-shaped corner selector brackets + spring-flicking casino pointer triangles!
    const bx0 = bayCenterX - cardW * 0.5 - 10;
    const bx1 = bayCenterX + cardW * 0.5 + 10;
    const by0 = cardY - 8;
    const by1 = cardY + cardH + 8;
    const blen = 40;
    ctx.save();
    ctx.strokeStyle = locked ? '#ef4444' : (seamKick > 0.35 ? '#fef08a' : '#facc15');
    ctx.shadowColor = locked ? '#ef4444' : '#facc15';
    ctx.shadowBlur = locked ? 20 : (14 + seamKick * 12);
    ctx.lineWidth = 6;
    ctx.lineCap = 'square';
    ctx.beginPath();
    ctx.moveTo(bx0, by0 + blen); ctx.lineTo(bx0, by0); ctx.lineTo(bx0 + blen, by0);
    ctx.moveTo(bx1 - blen, by0); ctx.lineTo(bx1, by0); ctx.lineTo(bx1, by0 + blen);
    ctx.moveTo(bx0, by1 - blen); ctx.lineTo(bx0, by1); ctx.lineTo(bx0 + blen, by1);
    ctx.moveTo(bx1 - blen, by1); ctx.lineTo(bx1, by1); ctx.lineTo(bx1, by1 - blen);
    ctx.stroke();

    const flickRad = seamKick * 0.22; // ~12.6 deg spring-loaded flipper kick as each card passes!
    ctx.fillStyle = seamKick > 0.35 ? '#fef08a' : '#facc15';
    ctx.globalAlpha = locked ? (0.88 + 0.12 * Math.sin(gt * 18)) : 1.0;

    ctx.save();
    ctx.translate(bayCenterX, railTopY - 6);
    ctx.rotate(flickRad);
    ctx.beginPath();
    ctx.moveTo(-18, -2);
    ctx.lineTo(18, -2);
    ctx.lineTo(0, 22);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(bayCenterX, railBotY + 6);
    ctx.rotate(-flickRad);
    ctx.beginPath();
    ctx.moveTo(-18, 2);
    ctx.lineTo(18, 2);
    ctx.lineTo(0, -22);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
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

    // 6. Bold coral-red outlined headers + generously spaced combo pill & footer cleanly centered inside safe zone!
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';

    const topText = sp.headerText || (phase === 'event' ? 'WHAT GOES WRONG' : 'YOUR 3 A.M. SHIFT');
    ctx.font = '900 56px "Montserrat", "Poppins", "Arial Black", sans-serif';
    ctx.lineWidth = 12;
    ctx.strokeStyle = '#030408';
    ctx.strokeText(topText, bayCenterX, 412, 780);
    ctx.shadowColor = 'rgba(239,68,68,0.65)';
    ctx.shadowBlur = 18;
    ctx.fillStyle = '#ff4b4b';
    ctx.fillText(topText, bayCenterX, 412, 780);
    ctx.shadowBlur = 0;

    for (let pi = 0; pi < 2; pi++) {
      const px = bayCenterX + (pi === 0 ? -18 : 18);
      const on = (phase === 'job' && pi === 0) || phase === 'event';
      ctx.fillStyle = on ? '#ef4444' : 'rgba(148,163,184,0.35)';
      ctx.beginPath(); ctx.arc(px, 449, 6, 0, Math.PI * 2); ctx.fill();
    }

    const botY = 1102;
    if (!locked) {
      const statusTxt = p >= 0.36 ? 'LOCKING IN...' : 'SPINNING...';
      ctx.globalAlpha = 0.78 + 0.22 * Math.sin(gt * 18);
      ctx.font = '900 44px Consolas, "Courier New", monospace';
      ctx.lineWidth = 9;
      ctx.strokeStyle = '#030408';
      ctx.strokeText(statusTxt, bayCenterX, botY, 640);
      ctx.fillStyle = '#facc15';
      ctx.fillText(statusTxt, bayCenterX, botY, 640);
      ctx.globalAlpha = 1;
    } else {
      const slamP = clamp((p - lockP) / 0.14, 0, 1);
      const sc = 1.26 - 0.26 * easeOutCubic(slamP);
      const lockText = sp.lockText || (phase === 'event' ? 'LOCKED IN.' : deck[targetIdx].label);
      ctx.save();
      ctx.translate(bayCenterX, botY);
      ctx.scale(sc, sc);
      ctx.font = '900 56px "Montserrat", "Poppins", "Arial Black", sans-serif';
      ctx.lineWidth = 13;
      ctx.strokeStyle = '#030408';
      ctx.strokeText(lockText, 0, 0, 680);
      ctx.shadowColor = 'rgba(239,68,68,0.85)';
      ctx.shadowBlur = 22;
      ctx.fillStyle = '#ff4b4b';
      ctx.fillText(lockText, 0, 0, 680);
      ctx.restore();

      if (phase === 'event' && sp.comboLabel) {
        const cw = 680;
        const pillY = 1164;
        ctx.fillStyle = 'rgba(6,9,17,0.94)';
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(bayCenterX - cw / 2, pillY, cw, 54, 27);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.font = '900 26px Consolas, "Courier New", monospace';
        ctx.fillText(sp.comboLabel, bayCenterX, pillY + 28, cw - 36);
      }
    }

    // Unified crisp branded footer cleanly above TikTok bottom caption zone (y = 1266 = 65.9%)
    const footerTxt = sp.footerText || '3 A.M. SHIFT ROULETTE · @BEHINDTHELATCH';
    ctx.fillStyle = 'rgba(226,232,240,0.82)';
    ctx.font = '800 26px Consolas, "Courier New", monospace';
    ctx.fillText(footerTxt, bayCenterX, 1266, 760);
    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // 4. PHOTOREAL CINEMATIC STORY SCENES (ZERO CARTOON OVERLAYS!)
  // --------------------------------------------------------------------------
  function drawWatchtowerExt(ctx, beat, p, gt) {
    const preset = (beat.sceneProps && beat.sceneProps.preset) || 'wide_tower';
    const isCab = preset === 'cab_zoom';
    // Calm unobstructed framing focused cleanly on summit lookout cab & steel legs
    const zoom = isCab ? lerp(2.08, 2.15, p) : lerp(1.80, 1.87, p);
    const focusY = isCab ? lerp(0.20, 0.185, p) : lerp(0.26, 0.24, p);
    const proj = drawCoverPlate(ctx, 'job_fire_watchtower', {
      zoom,
      focusX: 0.50,
      focusY,
      panX: Math.sin(gt * 0.7) * 5,
      panY: Math.cos(gt * 0.55) * 3,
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
        zoom: lerp(1.96, 2.03, p),
        focusX: 0.72,
        focusY: 0.60,
        panX: Math.sin(gt * 0.65) * 6,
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

    const zoom = lerp(1.03, 1.07, p);
    const proj = drawCoverPlate(ctx, 'evt_radio_voice', {
      zoom,
      focusX: 0.46,
      focusY: 0.52,
      panX: Math.sin(gt * 0.7) * 5,
      panY: Math.cos(gt * 0.55) * 3,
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
      zoom = lerp(1.50, 1.56, p);
      fx = 0.44; fy = 0.49;
      mode = 'tx';
    } else if (preset === 'signal_max') {
      zoom = lerp(1.82, 1.89, p);
      fx = 0.635; fy = 0.435;
      mode = 'signal_max';
      shakeX = Math.sin(gt * 48) * 2.5;
      redTint = true;
    } else if (preset === 'rx_crimson_macro') {
      zoom = lerp(1.48, 1.54, p);
      fx = 0.60; fy = 0.44;
      mode = 'rx';
      redTint = true;
    } else {
      zoom = lerp(1.96, 2.02, p);
      fx = 0.635; fy = 0.435;
      mode = 'rx';
    }

    const proj = drawCoverPlate(ctx, 'evt_radio_voice', {
      zoom,
      focusX: fx,
      focusY: fy,
      panX: Math.sin(gt * 0.8) * 4,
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
    // Pure misty moonlit dark pine canopy — calm slow horizontal drift
    const zoom = lerp(2.08, 2.14, p);
    drawCoverPlate(ctx, 'job_fire_watchtower', {
      zoom,
      focusX: lerp(0.27, 0.30, p),
      focusY: 0.72,
      panX: Math.sin(gt * 0.55) * 6,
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
    // Calm cool-amber False Relief deadbolt lock beat — tripod steady
    const zoom = lerp(1.08, 1.13, p);
    const proj = drawCoverPlate(ctx, 'evt_door_unlocks', {
      zoom,
      focusX: 0.56,
      focusY: 0.48,
      panX: Math.sin(gt * 0.65) * 3,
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
    // FLIPPED DOWNWARD POV down wet iron watchtower ladder cage — subtle vertical tilt
    const zoom = lerp(1.52, 1.60, easeInOut(p));
    drawCoverPlate(ctx, 'job_cell_tower', {
      zoom,
      focusX: 0.50,
      focusY: lerp(0.56, 0.49, p),
      panX: Math.sin(gt * 1.0) * 5,
      shakeY: Math.sin(gt * 24) * 2.0,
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
    const sx = Math.sin(gt * 72) * 18 * jolt;
    const sy = Math.cos(gt * 64) * 12 * jolt;
    const isRattle = preset === 'deadbolt_rattle';
    const zoom = (isRattle ? lerp(1.40, 1.46, p) : lerp(1.14, 1.19, p)) + jolt * 0.03;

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
    const preset = (beat.sceneProps && beat.sceneProps.preset) || 'wide_reveal';
    const isSnap = preset === 'snap_eyes';
    const zoom = isSnap ? lerp(1.38, 1.44, easeOutCubic(p)) : lerp(1.23, 1.28, p);
    const jitterX = isSnap ? Math.sin(gt * 48) * 2.0 : 0;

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
      zoom: lerp(1.58, 1.62, p),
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
    const zoom = isLock ? lerp(1.14, 1.19, p) : lerp(1.02, 1.06, p);
    const proj = drawCoverPlate(ctx, 'gas_ext_rain', {
      zoom,
      focusX: isLock ? 0.52 : 0.49,
      focusY: isLock ? 0.56 : 0.48,
      panX: Math.sin(gt * 0.65) * 4,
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
      // Grounded whip-turn look back toward dark rear corner / night windows & ceiling chime sensor (single smooth camera whip!)
      const jolt = Math.max(0, 1 - p / 0.26);
      const ballastDip = (p > 0.08 && p < 0.24) ? 0.80 : flick * 0.94;
      const proj = drawCoverPlate(ctx, 'gas_counter_wide', {
        zoom: lerp(1.94, 2.04, easeOutCubic(p)),
        focusX: lerp(0.80, 0.75, easeOutCubic(p)),
        focusY: lerp(0.35, 0.38, easeOutCubic(p)),
        rotateRad: lerp(-0.044, -0.016, easeOutCubic(p)),
        shakeX: Math.sin(gt * 72) * 12 * jolt,
        shakeY: Math.cos(gt * 60) * 7 * jolt,
        brightness: ballastDip,
        contrast: 1.24,
        saturate: 0.82,
      });

      const ledPt = proj.toCanvas(0.84, 0.26);
      const ledPulse = 0.65 + 0.35 * Math.sin(gt * 18);
      const lg = ctx.createRadialGradient(ledPt.x, ledPt.y, 2, ledPt.x, ledPt.y, 180);
      lg.addColorStop(0, `rgba(255,95,95,${(0.75 * ledPulse).toFixed(3)})`);
      lg.addColorStop(0.18, `rgba(239,68,68,${(0.34 * ledPulse).toFixed(3)})`);
      lg.addColorStop(1, 'rgba(220,38,38,0)');
      ctx.fillStyle = lg;
      ctx.fillRect(0, 0, W, H);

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
      zoom: lerp(1.02, 1.055, p),
      focusX: 0.48,
      focusY: 0.50,
      panX: Math.sin(gt * 0.65) * 4,
      brightness: flick * 1.05,
      contrast: 1.14,
    });
    drawDriftingMist(ctx, gt, H * 0.54, 140, 0.06, '186,230,253');
    drawDarkVignette(ctx, 0.60, false);
    drawCaptionScrim(ctx, 0.44);
  }

  // Helper: authentic hardware 7-segment LED digit renderer (with unlit ghost segments!)
  const SEVEN_SEG_MAP = {
    '0': [1, 1, 1, 1, 1, 1, 0],
    '1': [0, 1, 1, 0, 0, 0, 0],
    '2': [1, 1, 0, 1, 1, 0, 1],
    '3': [1, 1, 1, 1, 0, 0, 1],
    '4': [0, 1, 1, 0, 0, 1, 1],
    '5': [1, 0, 1, 1, 0, 1, 1],
    '6': [1, 0, 1, 1, 1, 1, 1],
    '7': [1, 1, 1, 0, 0, 0, 0],
    '8': [1, 1, 1, 1, 1, 1, 1],
    '9': [1, 1, 1, 1, 0, 1, 1],
  };

  function drawSevenSegDigit(ctx, ch, x, y, dw, dh, litCol, ghostCol, glowCol) {
    const segs = SEVEN_SEG_MAP[ch] || [0, 0, 0, 0, 0, 0, 0];
    const t = Math.max(3, Math.round(dw * 0.19));
    const g = Math.max(1.5, t * 0.28);
    const half = dh * 0.5;
    // 7 segments: [a:top, b:tr, c:br, d:bot, e:bl, f:tl, g:mid]
    const rects = [
      [x + t * 0.65, y, dw - t * 1.3, t],
      [x + dw - t, y + t * 0.7, t, half - t * 1.0 - g],
      [x + dw - t, y + half + g, t, half - t * 1.0 - g],
      [x + t * 0.65, y + dh - t, dw - t * 1.3, t],
      [x, y + half + g, t, half - t * 1.0 - g],
      [x, y + t * 0.7, t, half - t * 1.0 - g],
      [x + t * 0.7, y + half - t * 0.5, dw - t * 1.4, t],
    ];
    ctx.save();
    for (let i = 0; i < 7; i++) {
      const [rx, ry, rw, rh] = rects[i];
      ctx.fillStyle = ghostCol;
      ctx.shadowBlur = 0;
      ctx.beginPath(); ctx.roundRect(rx, ry, rw, rh, t * 0.35); ctx.fill();
      if (segs[i]) {
        ctx.fillStyle = litCol;
        ctx.shadowColor = glowCol;
        ctx.shadowBlur = Math.max(6, t * 2.2);
        ctx.beginPath(); ctx.roundRect(rx, ry, rw, rh, t * 0.35); ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawGasDoorSensor(ctx, beat, p, gt) {
    // Shifted cleanly upward (focusY=0.53) so entire metal box clears captions below AND top HUD above!
    const zoom = lerp(1.16, 1.185, easeOutCubic(p));
    const proj = drawCoverPlate(ctx, 'gas_door_sensor', {
      zoom,
      focusX: 0.545,
      focusY: 0.53,
      panX: Math.sin(gt * 0.7) * 2,
      brightness: 1.08,
      contrast: 1.14,
    });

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

    // Recessed matte dark-smoked acrylic LED filter backing
    ctx.fillStyle = '#080507';
    ctx.fillRect(rx, ry, rw, rh);
    const pulse = 0.80 + 0.20 * Math.sin(gt * 9.5);
    const bgGlow = ctx.createRadialGradient(cx, ry + rh * 0.70, 12, cx, ry + rh * 0.64, rw * 0.56);
    bgGlow.addColorStop(0, `rgba(220,38,38,${(0.26 * pulse).toFixed(3)})`);
    bgGlow.addColorStop(1, 'rgba(220,38,38,0)');
    ctx.fillStyle = bgGlow;
    ctx.fillRect(rx, ry, rw, rh);

    // Printed silk-screen hardware legends on the dark acrylic faceplate
    ctx.textBaseline = 'middle';
    const lblFs = Math.max(12, Math.round(rh * 0.088));
    ctx.font = `800 ${lblFs}px Consolas, "Courier New", monospace`;
    ctx.fillStyle = 'rgba(203,213,225,0.62)';
    ctx.textAlign = 'left';
    ctx.fillText('IN', rx + rw * 0.09, ry + rh * 0.14);
    ctx.textAlign = 'right';
    ctx.fillText('OUT', rx + rw * 0.91, ry + rh * 0.14);

    // Top row authentic 7-segment amber LED counters: [0][5] and [0][3]
    const smW = rw * 0.085, smH = rh * 0.24, smGap = rw * 0.022;
    const smY = ry + rh * 0.21;
    drawSevenSegDigit(ctx, '0', rx + rw * 0.11, smY, smW, smH, '#f59e0b', 'rgba(245,158,11,0.11)', 'rgba(251,191,36,0.65)');
    drawSevenSegDigit(ctx, '5', rx + rw * 0.11 + smW + smGap, smY, smW, smH, '#f59e0b', 'rgba(245,158,11,0.11)', 'rgba(251,191,36,0.65)');

    const outX0 = rx + rw * 0.89 - (smW * 2 + smGap);
    drawSevenSegDigit(ctx, '0', outX0, smY, smW, smH, '#f59e0b', 'rgba(245,158,11,0.11)', 'rgba(251,191,36,0.65)');
    drawSevenSegDigit(ctx, '3', outX0 + smW + smGap, smY, smW, smH, '#f59e0b', 'rgba(245,158,11,0.11)', 'rgba(251,191,36,0.65)');

    // Subtle etched faceplate divider
    ctx.fillStyle = 'rgba(148,163,184,0.18)';
    ctx.fillRect(cx - 1, ry + rh * 0.10, 2, rh * 0.36);
    ctx.fillRect(rx + rw * 0.07, ry + rh * 0.50, rw * 0.86, 2);

    // Bottom row: silk-screen "INSIDE" legend + unmistakably BLINKING red 7-segment "02" (OFF/ON synced with relay beeps!)
    ctx.font = `900 ${Math.max(15, Math.round(rh * 0.125))}px Consolas, "Courier New", monospace`;
    ctx.fillStyle = 'rgba(248,113,113,0.78)';
    ctx.textAlign = 'left';
    ctx.fillText('INSIDE', rx + rw * 0.10, ry + rh * 0.74);

    // Distinct blink cycle (OFF -> ON -> OFF -> ON -> LOCKED ON) so viewer literally sees '02' blink!
    const blinkOn = p < 0.08 ? true
      : (p < 0.20 ? false
        : (p < 0.36 ? true
          : (p < 0.48 ? false : true)));
    const lgW = rw * 0.125, lgH = rh * 0.34, lgGap = rw * 0.032;
    const lgY = ry + rh * 0.57;
    const lgX0 = rx + rw * 0.54;
    const redLit = blinkOn ? (pulse > 0.86 ? '#ff7b7b' : '#ef233c') : 'rgba(239,68,68,0.12)';
    const redGlow = blinkOn ? `rgba(239,68,68,${(0.92 * pulse).toFixed(3)})` : 'rgba(239,68,68,0)';
    drawSevenSegDigit(ctx, '0', lgX0, lgY, lgW, lgH, redLit, 'rgba(239,68,68,0.12)', redGlow);
    drawSevenSegDigit(ctx, '2', lgX0 + lgW + lgGap, lgY, lgW, lgH, redLit, 'rgba(239,68,68,0.12)', redGlow);

    // Fine smoked-acrylic dot matrix scanlines & micro-scratches + dust specks
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    for (let sy = ry; sy < ry + rh; sy += 3) ctx.fillRect(rx, sy, rw, 1);

    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(rx + rw * 0.14, ry + rh * 0.12); ctx.lineTo(rx + rw * 0.36, ry + rh * 0.44);
    ctx.moveTo(rx + rw * 0.68, ry + rh * 0.58); ctx.lineTo(rx + rw * 0.84, ry + rh * 0.82);
    ctx.stroke();

    // Diagonal glass reflection + deep recessed inner-bezel drop shadow
    const sheen = ctx.createLinearGradient(rx, ry, rx + rw * 0.8, ry + rh);
    sheen.addColorStop(0, 'rgba(255,255,255,0.14)');
    sheen.addColorStop(0.26, 'rgba(255,255,255,0.03)');
    sheen.addColorStop(0.55, 'rgba(255,255,255,0)');
    sheen.addColorStop(1, 'rgba(186,230,253,0.06)');
    ctx.fillStyle = sheen;
    ctx.fillRect(rx, ry, rw, rh);

    const topBezel = ctx.createLinearGradient(0, ry, 0, ry + 26);
    topBezel.addColorStop(0, 'rgba(0,0,0,0.85)');
    topBezel.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = topBezel;
    ctx.fillRect(rx, ry, rw, 26);

    ctx.strokeStyle = 'rgba(0,0,0,0.78)';
    ctx.lineWidth = 12;
    ctx.strokeRect(rx, ry, rw, rh);
    ctx.restore();

    const led = proj.toCanvas(0.170, 0.405);
    const lg = ctx.createRadialGradient(led.x, led.y, 1, led.x, led.y, 26);
    lg.addColorStop(0, `rgba(255,90,90,${(blinkOn ? 0.90 * pulse : 0.15).toFixed(3)})`);
    lg.addColorStop(1, 'rgba(239,68,68,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(led.x - 30, led.y - 30, 60, 60);

    drawDarkVignette(ctx, 0.60, true);
    drawCaptionScrim(ctx, 0.42);
  }

  function drawGasAisle(ctx, beat, p, gt) {
    // Authentic overhead fluorescent ballast flicker dip (p=0.40..0.62) breaks mid-beat lull with subtle unease!
    const ballastDip = (p > 0.42 && p < 0.47) || (p > 0.51 && p < 0.54) || (p > 0.58 && p < 0.61) ? 0.62 : 1.07;
    const walkBob = Math.sin(gt * 4.4) * 4.5;
    drawCoverPlate(ctx, 'gas_aisle_empty', {
      zoom: lerp(1.02, 1.08, p),
      focusX: 0.50,
      focusY: 0.50,
      panX: Math.sin(gt * 0.9) * 5,
      panY: walkBob,
      brightness: ballastDip,
      contrast: ballastDip < 0.9 ? 1.24 : 1.14,
    });
    if (ballastDip < 0.9) {
      ctx.fillStyle = 'rgba(8,14,26,0.22)';
      ctx.fillRect(0, 0, W, H);
    }
    drawDriftingMist(ctx, gt, H * 0.55, 160, 0.06, '186,230,253');
    drawDarkVignette(ctx, 0.64, false);
    drawCaptionScrim(ctx, 0.46);
  }

  function drawGasCoolerWall(ctx, beat, p, gt) {
    // Calm horizontal gaze pan across beverage cooler doors + subtle fluorescent stutter & eerie shadow drift behind frosted glass!
    const tubeDip = (p > 0.18 && p < 0.22) || (p > 0.25 && p < 0.28) || (p > 0.52 && p < 0.56) ? 0.72 : 1.08;
    drawCoverPlate(ctx, 'gas_cooler_wall', {
      zoom: 1.06,
      focusX: lerp(0.45, 0.55, easeInOut(p)),
      focusY: 0.48,
      brightness: tubeDip,
      contrast: tubeDip < 0.9 ? 1.22 : 1.12,
    });
    // Subtle fleeting dark silhouette movement drifting behind the far-right frosted beverage cooler glass (p=0.45..0.88)
    if (p > 0.42 && p < 0.92) {
      const sp = clamp((p - 0.42) / 0.50, 0, 1);
      const sAlpha = Math.sin(sp * Math.PI) * 0.26;
      const sx = lerp(820, 690, sp);
      const sg = ctx.createRadialGradient(sx, 780, 18, sx, 820, 190);
      sg.addColorStop(0, `rgba(3,6,12,${sAlpha.toFixed(3)})`);
      sg.addColorStop(0.6, `rgba(5,10,18,${(sAlpha * 0.55).toFixed(3)})`);
      sg.addColorStop(1, 'rgba(3,6,12,0)');
      ctx.fillStyle = sg;
      ctx.fillRect(460, 520, 480, 560);
    }
    drawDriftingMist(ctx, gt, H * 0.70, 180, 0.12, '165,243,252');
    drawDarkVignette(ctx, 0.56, false);
    drawCaptionScrim(ctx, 0.44);
  }

  function drawGasMotionChime(ctx, beat, p, gt) {
    // Bespoke over-the-shoulder glance back down empty aisle toward wall-mounted motion-sensor chime box above dark back corridor!
    const jolt = Math.max(0, 1 - p / 0.24);
    const proj = drawCoverPlate(ctx, 'gas_motion_chime', {
      zoom: lerp(1.03, 1.08, easeOutCubic(p)),
      focusX: 0.50,
      focusY: 0.46,
      panX: Math.sin(gt * 0.8) * 3,
      shakeX: Math.sin(gt * 62) * 9 * jolt,
      shakeY: Math.cos(gt * 52) * 5 * jolt,
      brightness: 1.06,
      contrast: 1.16,
    });

    // Subtle dark upper ceiling scrim so top HUD pills stay super sharp
    const topDim = ctx.createLinearGradient(0, 0, 0, 480);
    topDim.addColorStop(0, 'rgba(3,5,10,0.45)');
    topDim.addColorStop(0.7, 'rgba(3,5,10,0.18)');
    topDim.addColorStop(1, 'rgba(3,5,10,0)');
    ctx.fillStyle = topDim;
    ctx.fillRect(0, 0, W, 480);

    // Pulsing red trigger LED physically anchored inside the plastic wall sensor lens (u=0.501, v=0.312)
    const led = proj.toCanvas(0.501, 0.312);
    const ledPulse = 0.62 + 0.38 * Math.sin(gt * 18);
    const lg = ctx.createRadialGradient(led.x, led.y, 2, led.x, led.y, 130);
    lg.addColorStop(0, `rgba(255,95,95,${(0.72 * ledPulse).toFixed(3)})`);
    lg.addColorStop(0.24, `rgba(239,68,68,${(0.30 * ledPulse).toFixed(3)})`);
    lg.addColorStop(1, 'rgba(220,38,38,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(0, 0, W, H);

    drawDarkVignette(ctx, 0.58, true);
    drawCaptionScrim(ctx, 0.44);
  }

  function drawGasCctvMonitor(ctx, beat, p, gt) {
    const preset = (beat.sceneProps && beat.sceneProps.preset) || 'quad_alert';
    const isAlert = preset === 'quad_alert';

    // Lifted cleanly (zoom 1.08->1.11, focusY=0.60) so entire 4-cam CRT sits cleanly between top HUD (y<=468) and shifted captions (y>=1086)!
    const proj = drawCoverPlate(ctx, 'gas_cctv_monitor', {
      zoom: lerp(1.08, 1.11, p),
      focusX: 0.53,
      focusY: 0.60,
      panX: Math.sin(gt * 0.55) * 2,
      brightness: 1.06,
      contrast: 1.14,
    });

    // Exact 4 inner glass corners measured from gas_cctv_desk_full_1798303223756.jpg
    const tl = proj.toCanvas(0.295, 0.335);
    const tr = proj.toCanvas(0.778, 0.322);
    const br = proj.toCanvas(0.766, 0.533);
    const bl = proj.toCanvas(0.305, 0.567);

    // Barrel-curved CRT glass clip path following the real molded plastic bezel
    const bulge = 10;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(tl.x, tl.y);
    ctx.quadraticCurveTo((tl.x + tr.x) * 0.5, (tl.y + tr.y) * 0.5 - bulge, tr.x, tr.y);
    ctx.quadraticCurveTo((tr.x + br.x) * 0.5 + bulge * 0.8, (tr.y + br.y) * 0.5, br.x, br.y);
    ctx.quadraticCurveTo((br.x + bl.x) * 0.5, (br.y + bl.y) * 0.5 + bulge, bl.x, bl.y);
    ctx.quadraticCurveTo((bl.x + tl.x) * 0.5 - bulge * 0.8, (bl.y + tl.y) * 0.5, tl.x, tl.y);
    ctx.closePath();
    ctx.clip();

    // Map local [0..W_LOC, 0..H_LOC] onto the perspective-tilted CRT glass plane via affine transform
    const rw = Math.hypot(tr.x - tl.x, tr.y - tl.y);
    const rh = Math.hypot(bl.x - tl.x, bl.y - tl.y);
    const a = (tr.x - tl.x) / rw;
    const b = (tr.y - tl.y) / rw;
    const c = (bl.x - tl.x) / rh;
    const d = (bl.y - tl.y) / rh;
    ctx.transform(a, b, c, d, tl.x, tl.y);

    const qw = rw * 0.5;
    const qh = rh * 0.5;

    ctx.fillStyle = '#060c0a';
    ctx.fillRect(-16, -16, rw + 32, rh + 32);

    const quads = [
      { key: 'gas_ext_rain', x: 0, y: 0, lbl: 'CAM 1', status: 'LOCK', alert: false, topCrop: true },
      { key: 'gas_counter_wide', x: qw, y: 0, lbl: 'CAM 2', status: 'OK', alert: false, topCrop: true },
      { key: 'gas_aisle_empty', x: 0, y: qh, lbl: 'CAM 3', status: 'OK', alert: false, topCrop: false },
      { key: 'gas_cam4_figure', x: qw, y: qh, lbl: 'CAM 4', status: isAlert ? 'ALERT' : 'LIVE', alert: isAlert, topCrop: false },
    ];

    quads.forEach((q) => {
      const qImg = images[q.key];
      ctx.save();
      ctx.beginPath();
      ctx.rect(q.x + 3, q.y + 3, qw - 6, qh - 6);
      ctx.clip();

      ctx.filter = q.alert
        ? 'grayscale(1) contrast(1.26) brightness(1.08)'
        : 'grayscale(1) contrast(1.16) brightness(0.86)';
      if (q.topCrop && qImg && qImg.complete && qImg.naturalWidth) {
        const sc = Math.max((qw - 6) / qImg.naturalWidth, (qh - 6) / (qImg.naturalHeight * 0.58));
        const dw = qImg.naturalWidth * sc;
        const dh = qImg.naturalHeight * sc;
        ctx.drawImage(qImg, q.x + (qw - dw) * 0.5, q.y + 3, dw, dh);
      } else {
        drawImageCoverInRect(ctx, qImg, q.x + 3, q.y + 3, qw - 6, qh - 6, 0.96);
      }
      ctx.filter = 'none';

      if (q.alert) {
        ctx.fillStyle = 'rgba(220,38,38,0.12)';
        ctx.fillRect(q.x + 3, q.y + 3, qw - 6, qh - 6);

        const sx = q.x + qw * 0.51 + Math.sin(gt * 3.0) * 1.5;
        const sy = q.y + qh * 0.50;
        const bw = qw * 0.42, bh = qh * 0.56;
        const bx0 = sx - bw * 0.5, by0 = sy - bh * 0.5, bx1 = sx + bw * 0.5, by1 = sy + bh * 0.5, cl = 14;
        const aPulse = 0.70 + 0.30 * Math.sin(gt * 14);
        ctx.strokeStyle = `rgba(255,90,90,${aPulse.toFixed(3)})`;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(bx0, by0 + cl); ctx.lineTo(bx0, by0); ctx.lineTo(bx0 + cl, by0);
        ctx.moveTo(bx1 - cl, by0); ctx.lineTo(bx1, by0); ctx.lineTo(bx1, by0 + cl);
        ctx.moveTo(bx0, by1 - cl); ctx.lineTo(bx0, by1); ctx.lineTo(bx0 + cl, by1);
        ctx.moveTo(bx1 - cl, by1); ctx.lineTo(bx1, by1); ctx.lineTo(bx1, by1 - cl);
        ctx.stroke();
      } else {
        ctx.fillStyle = 'rgba(134,239,172,0.06)';
        ctx.fillRect(q.x + 3, q.y + 3, qw - 6, qh - 6);
      }

      // Generously padded bold CRT OSD headers — guaranteed wide clearance from center vertical divider!
      const fs = Math.max(14, Math.round(qh * 0.092));
      const padX = 20;
      ctx.fillStyle = 'rgba(2,6,10,0.84)';
      ctx.fillRect(q.x + padX - 4, q.y + 12, qw - (padX - 4) * 2, fs + 12);
      ctx.font = `900 ${fs}px Consolas, "Courier New", monospace`;
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.shadowColor = q.alert ? 'rgba(255,90,90,0.55)' : 'rgba(134,239,172,0.35)';
      ctx.shadowBlur = 5;
      ctx.fillStyle = q.alert ? '#fecaca' : '#e2e8f0';
      ctx.fillText(q.lbl, q.x + padX + 4, q.y + 18 + fs * 0.5, qw * 0.38);

      ctx.textAlign = 'right';
      const statusAlpha = q.alert ? (0.76 + 0.24 * Math.sin(gt * 12)) : 1.0;
      ctx.save();
      ctx.globalAlpha = statusAlpha;
      ctx.fillStyle = q.alert ? '#ff6b6b' : '#a7f3d0';
      ctx.fillText(q.status, q.x + qw - padX - 4, q.y + 18 + fs * 0.5, qw * 0.34);
      ctx.restore();
      ctx.shadowBlur = 0;

      if (q.alert) {
        const aPulse = 0.62 + 0.38 * Math.sin(gt * 14);
        ctx.strokeStyle = `rgba(239,68,68,${aPulse.toFixed(3)})`;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.roundRect(q.x + 8, q.y + 8, qw - 16, qh - 16, 6);
        ctx.stroke();
      }
      ctx.restore();
    });

    // Soft phosphor CRT quad crosshairs
    ctx.strokeStyle = 'rgba(203,213,225,0.34)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(qw, -12); ctx.quadraticCurveTo(qw + 4, qh, qw, rh + 12);
    ctx.moveTo(-12, qh); ctx.quadraticCurveTo(qw, qh - 3, rw + 12, qh);
    ctx.stroke();

    // Fine CRT horizontal phosphor scanlines & analog grain
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    for (let sy = -10; sy < rh + 10; sy += 4) ctx.fillRect(-12, sy, rw + 24, 1.3);

    ctx.fillStyle = 'rgba(226,232,240,0.14)';
    for (let i = 0; i < 28; i++) {
      const sx = hash(i * 17.3 + Math.floor(gt * 18)) * rw;
      const sy = hash(i * 31.1 + Math.floor(gt * 18)) * rh;
      ctx.fillRect(sx, sy, 3, 2);
    }

    // Curved CRT tube inner bezel shadow + soft diagonal glass specular reflection
    const crtVig = ctx.createRadialGradient(qw, qh, rw * 0.24, qw, qh, rw * 0.64);
    crtVig.addColorStop(0, 'rgba(0,0,0,0)');
    crtVig.addColorStop(0.74, 'rgba(0,0,0,0.32)');
    crtVig.addColorStop(1, 'rgba(0,0,0,0.86)');
    ctx.fillStyle = crtVig;
    ctx.fillRect(-16, -16, rw + 32, rh + 32);

    const glassRefl = ctx.createLinearGradient(0, 0, rw * 0.85, rh * 0.72);
    glassRefl.addColorStop(0, 'rgba(255,255,255,0.16)');
    glassRefl.addColorStop(0.22, 'rgba(255,255,255,0.04)');
    glassRefl.addColorStop(0.48, 'rgba(255,255,255,0)');
    glassRefl.addColorStop(1, 'rgba(186,230,253,0.06)');
    ctx.fillStyle = glassRefl;
    ctx.fillRect(-16, -16, rw + 32, rh + 32);
    ctx.restore();

    // Subtle green-red CRT glow spill bouncing onto desk keyboard directly beneath monitor
    const deskBounce = proj.toCanvas(0.54, 0.64);
    const dbG = ctx.createRadialGradient(deskBounce.x, deskBounce.y, 18, deskBounce.x, deskBounce.y + 80, 320);
    dbG.addColorStop(0, isAlert ? 'rgba(220,38,38,0.14)' : 'rgba(134,239,172,0.10)');
    dbG.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = dbG;
    ctx.fillRect(0, 0, W, H);

    drawDarkVignette(ctx, 0.50, isAlert);
    // Shifted lower dark scrim cleanly behind y=1086..1240 caption band (ZERO darkening over CRT screen!)
    const capG = ctx.createLinearGradient(0, 1050, 0, 1300);
    capG.addColorStop(0, 'rgba(3,5,10,0)');
    capG.addColorStop(0.35, 'rgba(3,5,10,0.58)');
    capG.addColorStop(0.82, 'rgba(3,5,10,0.58)');
    capG.addColorStop(1, 'rgba(3,5,10,0)');
    ctx.fillStyle = capG;
    ctx.fillRect(0, 1050, W, 250);
  }

  function drawGasStaffDoor(ctx, beat, p, gt) {
    const preset = (beat.sceneProps && beat.sceneProps.preset) || 'wide_closed';
    const isRattle = preset === 'handle_rattle';
    if (isRattle) {
      // Single unbroken continuity-locked dark slate-blue steel door close-up (ZERO mid-beat image teleport!)
      // Deadbolt sits cleanly centered below HUD gap (~y=420px, x=553px) and rotating brushed-steel lever sits strictly above captions (~y=790..955px)!
      let turnDeg = 0;
      if (p < 0.16) {
        turnDeg = 0;
      } else if (p < 0.28) {
        // Slow tense creep downward (-10 deg)
        turnDeg = lerp(0, -10, easeInOut((p - 0.16) / 0.12));
      } else if (p < 0.48) {
        // Decisive mechanical lever turn (-10 -> -36 deg) synced dead-on to latch click SFX at 0.72s (p=0.26..0.48)!
        turnDeg = lerp(-10, -36, easeOutCubic((p - 0.28) / 0.20));
      } else {
        // Held fully depressed under torque with subtle metal tension tremor
        turnDeg = -36 + Math.sin(gt * 38) * 1.4;
      }

      let turnJolt = 0;
      for (const kt of [0.27, 0.47]) {
        const d = p - kt;
        if (d >= 0 && d < 0.14) turnJolt = Math.max(turnJolt, (1 - d / 0.14) * 0.85);
      }

      const proj = drawCoverPlate(ctx, 'gas_handle_turning', {
        zoom: lerp(1.22, 1.25, easeOutCubic(p)),
        focusX: 0.68,
        focusY: 0.555,
        shakeX: Math.sin(gt * 58) * 5.0 * turnJolt,
        shakeY: Math.cos(gt * 48) * 3.5 * turnJolt,
        brightness: 1.08 + turnJolt * 0.05,
        contrast: 1.15,
      });

      // Composite REAL photoreal brushed-steel lever PNG rotating cleanly around exact circular rosette pivot (u=0.62169, v=0.50818)!
      const leverImg = images['gas_handle_lever'];
      if (leverImg && leverImg.complete && leverImg.naturalWidth) {
        const piv = proj.toCanvas(0.62169, 0.50818);
        const lvW = proj.drawW * 0.25397;
        const lvH = proj.drawH * 0.04464;
        const pivOffX = lvW * 0.85417;
        const pivOffY = lvH * 0.48333;
        const canvasRad = (turnDeg) * Math.PI / 180; // Left-pointing lever rotated CCW (-36 deg) depresses cleanly DOWNWARD!

        // Dynamic soft overhead-lit cast shadow rotating on the matte dark blue steel door beneath the lever
        ctx.save();
        ctx.translate(piv.x + 5, piv.y + 22);
        ctx.rotate(canvasRad);
        ctx.fillStyle = 'rgba(2,5,10,0.52)';
        ctx.shadowColor = 'rgba(0,0,0,0.85)';
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.roundRect(-pivOffX + 4, -pivOffY + 6, lvW - 14, lvH * 0.72, 12);
        ctx.fill();
        ctx.restore();

        // Crisp photographic brushed-steel lever rotated cleanly around circular hub center
        ctx.save();
        ctx.translate(piv.x, piv.y);
        ctx.rotate(canvasRad);
        ctx.drawImage(leverImg, -pivOffX, -pivOffY, lvW, lvH);
        ctx.restore();
      }

      // Natural subtle overhead crimson corridor falloff
      const topRed = ctx.createLinearGradient(0, 0, 0, H * 0.42);
      topRed.addColorStop(0, `rgba(185,28,28,${(0.16 + 0.07 * turnJolt).toFixed(3)})`);
      topRed.addColorStop(1, 'rgba(185,28,28,0)');
      ctx.fillStyle = topRed;
      ctx.fillRect(0, 0, W, H * 0.42);

      drawDarkVignette(ctx, 0.56, true);
      drawCaptionScrim(ctx, 0.44);
      return;
    }

    // gs_b10 wide_closed: framed cleanly so the centered red caged bulkhead lamp sits safely between the top HUD boxes!
    const proj = drawCoverPlate(ctx, 'gas_staff_door_closed', {
      zoom: lerp(1.12, 1.15, p),
      focusX: 0.52,
      focusY: 0.54,
      brightness: 1.06,
      contrast: 1.14,
    });
    const lamp = proj.toCanvas(0.50, 0.175);
    const lPulse = 0.74 + 0.26 * Math.sin(gt * 4.5);
    const lg = ctx.createRadialGradient(lamp.x, lamp.y, 12, lamp.x, lamp.y, 260);
    lg.addColorStop(0, `rgba(255,70,70,${(0.24 * lPulse).toFixed(3)})`);
    lg.addColorStop(0.5, `rgba(220,38,38,${(0.10 * lPulse).toFixed(3)})`);
    lg.addColorStop(1, 'rgba(220,38,38,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(0, 0, W, H);

    drawDarkVignette(ctx, 0.56, false);
    drawCaptionScrim(ctx, 0.44);
  }

  function drawGasCam4Figure(ctx, beat, p, gt) {
    // Locked ceiling surveillance camera — ultra-subtle creep (1.00->1.03) feels genuinely like fixed CCTV!
    const zoom = lerp(1.00, 1.03, p);
    drawCoverPlate(ctx, 'gas_cam4_figure', {
      zoom,
      focusX: 0.50,
      focusY: lerp(0.49, 0.47, p),
      shakeX: Math.sin(gt * 38) * 1.0,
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
    // Single calm framing (1.16->1.20) keeping wrist clear above captions + initial impact shake & frost bloom
    const slapJolt = Math.max(0, 1 - p / 0.18);
    const zoom = lerp(1.16, 1.20, p);
    const proj = drawCoverPlate(ctx, 'gas_cooler_hand', {
      zoom,
      focusX: 0.50,
      focusY: 0.65,
      panX: Math.sin(gt * 0.9) * 3,
      shakeX: Math.sin(gt * 68) * 10 * slapJolt,
      shakeY: Math.cos(gt * 58) * 8 * slapJolt,
      brightness: 1.12,
      contrast: 1.18,
    });

    const palmPt = proj.toCanvas(0.50, 0.50);
    const frostP = clamp((p - 0.05) / 0.85, 0, 1);
    const frostRad = 90 + easeOutCubic(frostP) * 140;
    const frostG = ctx.createRadialGradient(palmPt.x, palmPt.y, 18, palmPt.x, palmPt.y, frostRad);
    frostG.addColorStop(0, `rgba(224,242,254,${(0.14 * (1 - frostP * 0.4)).toFixed(3)})`);
    frostG.addColorStop(0.55, `rgba(186,230,253,${(0.08 * frostP).toFixed(3)})`);
    frostG.addColorStop(1, 'rgba(186,230,253,0)');
    ctx.fillStyle = frostG;
    ctx.fillRect(0, 0, W, H);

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
    // Pixel-locked v3 olive-gray cinderblock hallway matching gs_b10 & gs_b14b identically — grounded flat linoleum floor + wet black vinyl raincoat cuff gripping ajar steel door!
    const creakTremor = Math.max(0, 1 - p / 0.45);
    const proj = drawCoverPlate(ctx, 'gas_staff_door_ajar', {
      zoom: lerp(1.13, 1.18, easeOutCubic(p)),
      focusX: 0.52,
      focusY: 0.54,
      panX: Math.sin(gt * 0.8) * 2.0,
      shakeX: Math.sin(gt * 38) * 1.8 * creakTremor,
      brightness: 1.07,
      contrast: 1.15,
    });

    // Subtle organic shadow creep along the right doorway opening gap (makes the door feel actively opening during the steel hinge groan!)
    const gapEdge = proj.toCanvas(0.665, 0.24);
    const gapBot = proj.toCanvas(0.735, 0.82);
    const creepW = lerp(10, 42, easeInOut(p));
    ctx.save();
    const gShade = ctx.createLinearGradient(gapEdge.x - creepW, 0, gapEdge.x + 28, 0);
    gShade.addColorStop(0, 'rgba(2,4,8,0)');
    gShade.addColorStop(0.55, `rgba(2,4,8,${(0.28 + 0.24 * p).toFixed(3)})`);
    gShade.addColorStop(1, 'rgba(2,4,8,0)');
    ctx.fillStyle = gShade;
    ctx.fillRect(gapEdge.x - creepW, gapEdge.y, creepW + 28, gapBot.y - gapEdge.y);
    ctx.restore();

    const lamp = proj.toCanvas(0.50, 0.175);
    const pulse = 0.78 + 0.22 * Math.sin(gt * 8.0);
    const lg = ctx.createRadialGradient(lamp.x, lamp.y, 10, lamp.x, lamp.y, 260);
    lg.addColorStop(0, `rgba(255,65,65,${(0.24 * pulse).toFixed(3)})`);
    lg.addColorStop(1, 'rgba(220,38,38,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(0, 0, W, H);

    drawDarkVignette(ctx, 0.54, true);
    drawCaptionScrim(ctx, 0.42);
  }

  function drawGasDoorOpen(ctx, beat, p, gt) {
    // Pixel-locked v3 olive-gray cinderblock hallway matching gs_b10 & gs_b14a identically — tighter dread push-in as hooded intruder steps into threshold!
    const hitJolt = Math.max(0, 1 - p / 0.16);
    const proj = drawCoverPlate(ctx, 'gas_staff_door_open', {
      zoom: lerp(1.18, 1.26, easeOutCubic(p)),
      focusX: 0.51,
      focusY: 0.53,
      shakeX: Math.sin(gt * 52) * 6 * hitJolt,
      shakeY: Math.cos(gt * 44) * 3 * hitJolt,
      brightness: 1.08 + 0.04 * Math.sin(gt * 3.2),
      contrast: 1.16,
    });
    const lamp = proj.toCanvas(0.50, 0.175);
    const pulse = 0.80 + 0.20 * Math.sin(gt * 11.0);
    const lg = ctx.createRadialGradient(lamp.x, lamp.y, 12, lamp.x, lamp.y, 290);
    lg.addColorStop(0, `rgba(255,70,70,${(0.25 * pulse).toFixed(3)})`);
    lg.addColorStop(1, 'rgba(220,38,38,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(0, 0, W, H);

    drawDarkVignette(ctx, 0.52, true);
    drawCaptionScrim(ctx, 0.42);
  }

  function drawGasDilemmaBackdrop(ctx, beat, p, gt) {
    // Tension-graded gas station interior register & locked exit perspective (NOT recycling gs_b03!)
    drawCoverPlate(ctx, 'gas_counter_wide', {
      zoom: lerp(1.08, 1.12, p),
      focusX: 0.44,
      focusY: 0.52,
      brightness: 0.84,
      contrast: 1.20,
      saturate: 0.78,
    });

    // Split cold-blue (Option A: Front Door) vs crimson (Option B: Counter Panic Button) tension wash
    const split = ctx.createLinearGradient(0, 0, W, 0);
    split.addColorStop(0, 'rgba(14,116,144,0.28)');
    split.addColorStop(0.5, 'rgba(6,9,18,0.44)');
    split.addColorStop(1, 'rgba(153,27,27,0.34)');
    ctx.fillStyle = split;
    ctx.fillRect(0, 0, W, H);

    drawDriftingMist(ctx, gt, H * 0.68, 220, 0.12, '148,163,184');
    drawRisingEmbers(ctx, gt, 20, 0.45, '248,113,113');
    drawDarkVignette(ctx, 0.58, true);
  }

  // --------------------------------------------------------------------------
  // 6. EPISODE 3 — NIGHT MORGUE × DOOR UNLOCKS FROM OUTSIDE (12 BESPOKE PLATES)
  // --------------------------------------------------------------------------
  function drawMorgueVault(ctx, beat, p, gt) {
    const flick = Math.sin(gt * 31) * Math.sin(gt * 6.7) > 0.88 ? 0.86 : 1.07;
    const proj = drawCoverPlate(ctx, 'morgue_vault', {
      zoom: lerp(1.02, 1.06, p),
      focusX: 0.50,
      focusY: 0.50,
      panX: Math.sin(gt * 0.6) * 4,
      brightness: flick,
      contrast: 1.14,
    });

    // Subtle crimson emergency doorway spill pulsing gently from left exit
    const exitPt = proj.toCanvas(0.06, 0.48);
    const pulse = 0.78 + 0.22 * Math.sin(gt * 3.8);
    const eg = ctx.createRadialGradient(exitPt.x, exitPt.y, 12, exitPt.x + 120, exitPt.y + 40, 420);
    eg.addColorStop(0, `rgba(220,38,38,${(0.20 * pulse).toFixed(3)})`);
    eg.addColorStop(1, 'rgba(220,38,38,0)');
    ctx.fillStyle = eg;
    ctx.fillRect(0, 0, W, H);

    // Chilled drifting refrigerated vapor curling out from ajar morgue drawer
    drawDriftingMist(ctx, gt, H * 0.54, 190, 0.15, '186,230,253');
    drawDarkVignette(ctx, 0.58, false);
    drawCaptionScrim(ctx, 0.44);
  }

  function drawMorgueDoorClosed(ctx, beat, p, gt) {
    const proj = drawCoverPlate(ctx, 'morgue_door_closed', {
      zoom: lerp(1.03, 1.07, p),
      focusX: 0.50,
      focusY: 0.52,
      panX: Math.sin(gt * 0.65) * 3,
      brightness: 1.06,
      contrast: 1.14,
    });

    // Overhead crimson caged bulkhead lamp subtle glow (stays cleanly centered between top HUD boxes!)
    const lamp = proj.toCanvas(0.50, 0.12);
    const lPulse = 0.76 + 0.24 * Math.sin(gt * 4.2);
    const lg = ctx.createRadialGradient(lamp.x, lamp.y, 10, lamp.x, lamp.y, 260);
    lg.addColorStop(0, `rgba(255,70,70,${(0.24 * lPulse).toFixed(3)})`);
    lg.addColorStop(0.5, `rgba(220,38,38,${(0.09 * lPulse).toFixed(3)})`);
    lg.addColorStop(1, 'rgba(220,38,38,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(0, 0, W, H);

    // Subtle red locked LED on wall-mounted RFID reader to the right of door (u=0.848, v=0.453)
    const led = proj.toCanvas(0.848, 0.453);
    const rG = ctx.createRadialGradient(led.x, led.y, 1, led.x, led.y, 44);
    rG.addColorStop(0, `rgba(255,80,80,${(0.75 * lPulse).toFixed(3)})`);
    rG.addColorStop(1, 'rgba(239,68,68,0)');
    ctx.fillStyle = rG;
    ctx.fillRect(led.x - 50, led.y - 50, 100, 100);

    drawDriftingMist(ctx, gt, H * 0.76, 150, 0.08, '186,230,253');
    drawDarkVignette(ctx, 0.56, false);
    drawCaptionScrim(ctx, 0.44);
  }

  function drawMorgueBadgeReaderCore(ctx, p, gt, isInner) {
    // Shared precision RFID LCD + LED renderer for mg_b05 (outer door) and mg_b10 (inner door)
    const unlockAt = isInner ? 0.20 : 0.22;
    const isUnlocked = p >= unlockAt;
    const snapJolt = isUnlocked ? Math.max(0, 1 - (p - unlockAt) / 0.18) : 0;

    const proj = drawCoverPlate(ctx, 'morgue_badge_reader', {
      zoom: isInner ? lerp(1.16, 1.19, easeOutCubic(p)) : lerp(1.13, 1.16, easeOutCubic(p)),
      focusX: 0.50,
      focusY: isInner ? 0.565 : 0.56,
      panX: Math.sin(gt * 0.75) * 2.5,
      shakeX: Math.sin(gt * 62) * (isInner ? 7.5 : 3.5) * snapJolt,
      shakeY: Math.cos(gt * 54) * (isInner ? 4.5 : 2.0) * snapJolt,
      brightness: isInner ? 1.02 : 1.06,
      contrast: isInner ? 1.22 : 1.16,
    });

    // Recessed matte-black LCD panel bounds measured from morgue_badge_reader (u:[0.308..0.692], v:[0.352..0.644])
    const pTL = proj.toCanvas(0.312, 0.356);
    const pBR = proj.toCanvas(0.688, 0.640);
    const rx = pTL.x;
    const ry = pTL.y;
    const rw = Math.max(80, pBR.x - pTL.x);
    const rh = Math.max(80, pBR.y - pTL.y);
    const cx = rx + rw * 0.5;

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(rx, ry, rw, rh, 10);
    ctx.clip();

    // Dark recessed LCD backing
    ctx.fillStyle = isUnlocked ? '#031510' : '#120608';
    ctx.fillRect(rx, ry, rw, rh);

    const pulse = 0.84 + 0.16 * Math.sin(gt * 14);
    const scrGlow = ctx.createRadialGradient(cx, ry + rh * 0.44, 14, cx, ry + rh * 0.48, rw * 0.66);
    scrGlow.addColorStop(0, isUnlocked
      ? `rgba(16,185,129,${(0.30 * pulse).toFixed(3)})`
      : `rgba(239,68,68,${(0.22 * pulse).toFixed(3)})`);
    scrGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = scrGlow;
    ctx.fillRect(rx, ry, rw, rh);

    // Crisp clinical RFID terminal UI inside glass screen
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Top zone banner strip
    ctx.fillStyle = isUnlocked ? 'rgba(16,185,129,0.20)' : 'rgba(239,68,68,0.18)';
    ctx.fillRect(rx, ry, rw, rh * 0.17);
    ctx.fillStyle = isUnlocked ? '#6ee7b7' : '#fca5a5';
    ctx.font = `900 ${Math.max(16, Math.round(rw * 0.080))}px Consolas, "Courier New", monospace`;
    ctx.fillText(isInner ? 'INNER MORGUE DOOR' : 'OUTER CORRIDOR DOOR', cx, ry + rh * 0.09, rw * 0.90);

    // Primary status pill
    const statusTxt = isUnlocked ? (isInner ? 'MAG-LOCK OFF' : 'UNLOCKED') : 'MAG-LOCKED';
    ctx.fillStyle = isUnlocked ? '#34d399' : '#f87171';
    ctx.shadowColor = isUnlocked ? 'rgba(52,211,153,0.80)' : 'rgba(248,113,113,0.75)';
    ctx.shadowBlur = 14;
    ctx.font = `900 ${Math.max(24, Math.round(rw * 0.130))}px Consolas, "Courier New", monospace`;
    ctx.fillText(statusTxt, cx, ry + rh * 0.32, rw * 0.88);
    ctx.shadowBlur = 0;

    // Subtle divider line
    ctx.fillStyle = isUnlocked ? 'rgba(52,211,153,0.32)' : 'rgba(248,113,113,0.24)';
    ctx.fillRect(rx + rw * 0.10, ry + rh * 0.44, rw * 0.80, 2);

    if (isUnlocked) {
      ctx.fillStyle = 'rgba(209,250,229,0.76)';
      ctx.font = `800 ${Math.max(14, Math.round(rw * 0.068))}px Consolas, "Courier New", monospace`;
      ctx.fillText('ACTIVE CREDENTIAL', cx, ry + rh * 0.54, rw * 0.86);

      ctx.fillStyle = '#fef08a';
      ctx.shadowColor = 'rgba(250,204,21,0.70)';
      ctx.shadowBlur = 12;
      ctx.font = `900 ${Math.max(28, Math.round(rw * 0.152))}px Consolas, "Courier New", monospace`;
      ctx.fillText('BADGE #0204', cx, ry + rh * 0.68, rw * 0.88);
      ctx.shadowBlur = 0;

      ctx.fillStyle = '#a7f3d0';
      ctx.font = `800 ${Math.max(14, Math.round(rw * 0.068))}px Consolas, "Courier New", monospace`;
      ctx.fillText(isInner ? '03:02:19 · ACCESS OK' : '03:01:08 · ACCESS OK', cx, ry + rh * 0.83, rw * 0.88);
    } else {
      ctx.fillStyle = 'rgba(254,202,202,0.74)';
      ctx.font = `800 ${Math.max(16, Math.round(rw * 0.078))}px Consolas, "Courier New", monospace`;
      ctx.fillText('SCAN KEYCARD', cx, ry + rh * 0.62, rw * 0.86);
      ctx.fillStyle = 'rgba(248,113,113,0.62)';
      ctx.font = `800 ${Math.max(13, Math.round(rw * 0.065))}px Consolas, "Courier New", monospace`;
      ctx.fillText('UNIT B2 · RESTRICTED', cx, ry + rh * 0.79, rw * 0.86);
    }

    // Crisp recessed LCD scanlines + diagonal glass sheen + inner bezel shadow
    ctx.fillStyle = 'rgba(0,0,0,0.20)';
    for (let sy = ry; sy < ry + rh; sy += 4) ctx.fillRect(rx, sy, rw, 1);

    const sheen = ctx.createLinearGradient(rx, ry, rx + rw * 0.85, ry + rh * 0.8);
    sheen.addColorStop(0, 'rgba(255,255,255,0.13)');
    sheen.addColorStop(0.28, 'rgba(255,255,255,0.03)');
    sheen.addColorStop(0.55, 'rgba(255,255,255,0)');
    sheen.addColorStop(1, 'rgba(186,230,253,0.06)');
    ctx.fillStyle = sheen;
    ctx.fillRect(rx, ry, rw, rh);

    ctx.strokeStyle = 'rgba(0,0,0,0.82)';
    ctx.lineWidth = 14;
    ctx.strokeRect(rx, ry, rw, rh);
    ctx.restore();

    // Physical circular glass LED dome directly above LCD (u=0.500, v=0.301)
    const led = proj.toCanvas(0.500, 0.301);
    const ledRgb = isUnlocked ? '52,211,153' : '239,68,68';
    const ledCore = isUnlocked ? '#a7f3d0' : '#fca5a5';
    const ledRad = isUnlocked ? (125 + snapJolt * 70) : 72;
    const lg = ctx.createRadialGradient(led.x, led.y, 4, led.x, led.y, ledRad);
    lg.addColorStop(0, `rgba(255,255,255,${(isUnlocked ? 0.96 : 0.78).toFixed(3)})`);
    lg.addColorStop(0.16, `rgba(${ledRgb},${(isUnlocked ? 0.92 : 0.72).toFixed(3)})`);
    lg.addColorStop(0.45, `rgba(${ledRgb},${(isUnlocked ? 0.34 : 0.22).toFixed(3)})`);
    lg.addColorStop(1, `rgba(${ledRgb},0)`);
    ctx.fillStyle = lg;
    ctx.fillRect(led.x - ledRad, led.y - ledRad, ledRad * 2, ledRad * 2);

    ctx.beginPath();
    ctx.arc(led.x, led.y, 11, 0, Math.PI * 2);
    ctx.fillStyle = ledCore;
    ctx.fill();

    if (isInner) {
      // Escalated crimson emergency spill from ceiling bulkhead on inner reader beat
      const rSpill = ctx.createLinearGradient(0, 0, 0, H * 0.48);
      rSpill.addColorStop(0, `rgba(185,28,28,${(0.24 + 0.14 * snapJolt).toFixed(3)})`);
      rSpill.addColorStop(1, 'rgba(185,28,28,0)');
      ctx.fillStyle = rSpill;
      ctx.fillRect(0, 0, W, H * 0.48);
    }

    drawDarkVignette(ctx, 0.56, isInner);
    drawCaptionScrim(ctx, 0.44);
  }

  function drawMorgueBadgeReader(ctx, beat, p, gt) {
    drawMorgueBadgeReaderCore(ctx, p, gt, false);
  }

  function drawMorgueInnerReader(ctx, beat, p, gt) {
    drawMorgueBadgeReaderCore(ctx, p, gt, true);
  }

  function drawMorgueHallWindow(ctx, beat, p, gt) {
    // False Relief Dip: empty white-tiled basement corridor through wired-glass window slit + subtle tube flicker
    const tubeDip = (p > 0.34 && p < 0.39) || (p > 0.43 && p < 0.46) ? 0.74 : 1.07;
    drawCoverPlate(ctx, 'morgue_hall_window', {
      zoom: lerp(1.02, 1.06, p),
      focusX: 0.50,
      focusY: 0.48,
      panX: Math.sin(gt * 0.65) * 3,
      brightness: tubeDip,
      contrast: tubeDip < 0.9 ? 1.22 : 1.12,
    });
    if (tubeDip < 0.9) {
      ctx.fillStyle = 'rgba(8,14,24,0.18)';
      ctx.fillRect(0, 0, W, H);
    }
    drawDriftingMist(ctx, gt, H * 0.58, 160, 0.06, '186,230,253');
    drawDarkVignette(ctx, 0.58, false);
    drawCaptionScrim(ctx, 0.44);
  }

  function drawMorgueDeskLog(ctx, beat, p, gt) {
    // Stainless intake clipboard lifted cleanly (focusY=0.63) so ALL 4 rows sit cleanly above captions!
    const proj = drawCoverPlate(ctx, 'morgue_desk_log', {
      zoom: lerp(1.22, 1.26, easeOutCubic(p)),
      focusX: 0.46,
      focusY: 0.63,
      panX: Math.sin(gt * 0.55) * 2,
      brightness: 1.04,
      contrast: 1.14,
    });

    // Perspective-aligned printed hospital intake log mapped directly onto the tilted clipboard paper below the metal clip
    const tl = proj.toCanvas(0.205, 0.442);
    const tr = proj.toCanvas(0.600, 0.376);
    const bl = proj.toCanvas(0.365, 0.692);

    const rw = Math.hypot(tr.x - tl.x, tr.y - tl.y);
    const rh = Math.hypot(bl.x - tl.x, bl.y - tl.y);
    const a = (tr.x - tl.x) / rw;
    const b = (tr.y - tl.y) / rw;
    const c = (bl.x - tl.x) / rh;
    const d = (bl.y - tl.y) / rh;

    ctx.save();
    ctx.transform(a, b, c, d, tl.x, tl.y);
    ctx.beginPath();
    ctx.rect(-8, -8, rw + 16, rh + 16);
    ctx.clip();

    // Multiply-style dark ink look directly on the real paper texture
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';

    const hdrFs = Math.max(13, Math.round(rw * 0.056));
    ctx.fillStyle = 'rgba(15,23,42,0.88)';
    ctx.font = `900 ${hdrFs}px Consolas, "Courier New", monospace`;
    ctx.fillText('MORGUE COLD-STORAGE LOG · B2', rw * 0.03, rh * 0.07, rw * 0.94);

    ctx.fillStyle = 'rgba(15,23,42,0.55)';
    ctx.fillRect(rw * 0.03, rh * 0.13, rw * 0.94, 2);

    const rows = [
      { bay: 'BAY 01', name: 'DOE, J.', badge: 'EXT', time: '22:40', hot: false },
      { bay: 'BAY 02', name: 'VANCE, K.', badge: 'EXT', time: '23:55', hot: false },
      { bay: 'BAY 03', name: 'MILLER, R.', badge: '#0204', time: '01:15', hot: true },
      { bay: 'BAY 04', name: '[ EMPTY ]', badge: '----', time: 'OPEN', hot: false },
    ];

    const rowFs = Math.max(12, Math.round(rw * 0.050));
    const revealP = clamp((p - 0.18) / 0.42, 0, 1);

    rows.forEach((r, idx) => {
      const ry = rh * (0.24 + idx * 0.185);
      if (r.hot) {
        // Subtle chilling red highlighter band + ink underline on Miller's #0204 row!
        ctx.fillStyle = `rgba(220,38,38,${(0.14 + 0.10 * revealP).toFixed(3)})`;
        ctx.fillRect(rw * 0.015, ry - rh * 0.07, rw * 0.97 * easeOutCubic(Math.max(0.25, revealP)), rh * 0.145);

        ctx.strokeStyle = `rgba(185,28,28,${(0.82 * revealP).toFixed(3)})`;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(rw * 0.03, ry + rh * 0.062);
        ctx.lineTo(rw * 0.03 + rw * 0.93 * easeOutCubic(revealP), ry + rh * 0.062);
        ctx.stroke();
      }
      ctx.font = `${r.hot ? '900' : '700'} ${rowFs}px Consolas, "Courier New", monospace`;
      ctx.fillStyle = r.hot ? 'rgba(153,27,27,0.96)' : 'rgba(30,41,59,0.74)';
      ctx.fillText(`${r.bay}  ${r.name}`, rw * 0.04, ry, rw * 0.56);

      ctx.textAlign = 'right';
      ctx.fillStyle = r.hot ? 'rgba(185,28,28,0.98)' : 'rgba(51,65,85,0.68)';
      ctx.fillText(`${r.badge} · ${r.time}`, rw * 0.96, ry, rw * 0.38);
      ctx.textAlign = 'left';
    });

    ctx.restore();

    drawDarkVignette(ctx, 0.56, false);
    drawCaptionScrim(ctx, 0.44);
  }

  function drawMorgueDrawerTag(ctx, beat, p, gt) {
    // Tight frosted stainless Drawer 03 reveal lifted cleanly above captions!
    const dreadJolt = Math.max(0, 1 - p / 0.16);
    const proj = drawCoverPlate(ctx, 'morgue_drawer_tag', {
      zoom: lerp(1.16, 1.21, easeOutCubic(p)),
      focusX: 0.50,
      focusY: 0.60,
      shakeX: Math.sin(gt * 58) * 4.5 * dreadJolt,
      shakeY: Math.cos(gt * 46) * 2.5 * dreadJolt,
      brightness: 1.06,
      contrast: 1.16,
    });

    // Exact blank off-white card interior inside riveted stainless frame: u:[0.264..0.734], v:[0.382..0.552]
    const pTL = proj.toCanvas(0.264, 0.382);
    const pBR = proj.toCanvas(0.734, 0.552);
    const rx = pTL.x;
    const ry = pTL.y;
    const rw = Math.max(100, pBR.x - pTL.x);
    const rh = Math.max(60, pBR.y - pTL.y);
    const cx = rx + rw * 0.5;

    ctx.save();
    ctx.beginPath();
    ctx.rect(rx, ry, rw, rh);
    ctx.clip();

    // Stamped hospital cold-storage mortuary card ink (blended naturally onto cardboard texture)
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Top dark clinical header strip
    ctx.fillStyle = 'rgba(15,23,42,0.88)';
    ctx.fillRect(rx, ry, rw, rh * 0.24);
    ctx.fillStyle = 'rgba(226,232,240,0.92)';
    ctx.font = `900 ${Math.max(15, Math.round(rw * 0.064))}px Consolas, "Courier New", monospace`;
    ctx.fillText('COLD STORAGE · DRAWER 03', cx, ry + rh * 0.125, rw * 0.90);

    // Stamped name in bold weathered charcoal ink
    ctx.fillStyle = 'rgba(15,23,42,0.92)';
    ctx.font = `900 ${Math.max(26, Math.round(rw * 0.128))}px Consolas, "Courier New", monospace`;
    ctx.fillText('MILLER, R.', cx, ry + rh * 0.48, rw * 0.88);

    // Subtle hairline divider
    ctx.fillStyle = 'rgba(15,23,42,0.28)';
    ctx.fillRect(rx + rw * 0.08, ry + rh * 0.66, rw * 0.84, 2);

    // Chilling crimson stamped badge number & intake time
    ctx.fillStyle = 'rgba(185,28,28,0.94)';
    ctx.font = `900 ${Math.max(18, Math.round(rw * 0.082))}px Consolas, "Courier New", monospace`;
    ctx.fillText('ID #0204  ·  01:15 A.M.', cx, ry + rh * 0.83, rw * 0.90);

    // Subtle inner shadow from overhanging riveted stainless metal frame lips
    const topSh = ctx.createLinearGradient(0, ry, 0, ry + 18);
    topSh.addColorStop(0, 'rgba(0,0,0,0.42)');
    topSh.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = topSh;
    ctx.fillRect(rx, ry, rw, 18);

    const botSh = ctx.createLinearGradient(0, ry + rh - 14, 0, ry + rh);
    botSh.addColorStop(0, 'rgba(0,0,0,0)');
    botSh.addColorStop(1, 'rgba(0,0,0,0.34)');
    ctx.fillStyle = botSh;
    ctx.fillRect(rx, ry + rh - 14, rw, 14);
    ctx.restore();

    drawDriftingMist(ctx, gt, H * 0.54, 180, 0.14, '186,230,253');
    drawDarkVignette(ctx, 0.56, false);
    drawCaptionScrim(ctx, 0.44);
  }

  function drawMorgueHallSteps(ctx, beat, p, gt) {
    // Wired-glass hallway POV: distant figure walking straight down the ramp synced to heavy boot thuds!
    let stepJolt = 0;
    for (const st of [0.10, 0.38, 0.66, 0.90]) {
      const d = p - st;
      if (d >= 0 && d < 0.11) stepJolt = Math.max(stepJolt, (1 - d / 0.11));
    }
    const tubeDip = (p > 0.48 && p < 0.53) ? 0.72 : 1.07;
    drawCoverPlate(ctx, 'morgue_hall_steps', {
      zoom: lerp(1.03, 1.11, easeOutCubic(p)),
      focusX: 0.50,
      focusY: 0.50,
      shakeY: stepJolt * 5.0,
      shakeX: Math.sin(gt * 48) * 1.8 * stepJolt,
      brightness: tubeDip,
      contrast: 1.18,
    });
    drawDarkVignette(ctx, 0.58, false);
    drawCaptionScrim(ctx, 0.44);
  }

  function drawMorgueGlassFace(ctx, beat, p, gt) {
    // Continuity-locked stranger lifted cleanly so Miller's cracked blue ID card sits well above captions!
    const thumpJolt = Math.max(0, 1 - p / 0.18);
    const proj = drawCoverPlate(ctx, 'morgue_glass_face', {
      zoom: lerp(1.14, 1.20, easeOutCubic(p)),
      focusX: 0.50,
      focusY: 0.60,
      shakeX: Math.sin(gt * 66) * 9.0 * thumpJolt,
      shakeY: Math.cos(gt * 54) * 6.0 * thumpJolt,
      brightness: 1.06,
      contrast: 1.16,
    });

    // Subtle expanding cold breath fog behind glass near mouth/chin
    const breathPt = proj.toCanvas(0.495, 0.465);
    const fogP = clamp((p - 0.15) / 0.75, 0, 1);
    const fogR = 55 + easeOutCubic(fogP) * 95;
    const fg = ctx.createRadialGradient(breathPt.x, breathPt.y, 8, breathPt.x, breathPt.y, fogR);
    fg.addColorStop(0, `rgba(224,242,254,${(0.11 * Math.sin(fogP * Math.PI * 0.85)).toFixed(3)})`);
    fg.addColorStop(1, 'rgba(224,242,254,0)');
    ctx.fillStyle = fg;
    ctx.fillRect(0, 0, W, H);

    // Subtle crisp metallic glint across Miller's cracked blue ID card (u=0.645, v=0.525)
    const badgePt = proj.toCanvas(0.645, 0.525);
    const bGlint = Math.max(0, Math.sin(clamp((p - 0.12) / 0.55, 0, 1) * Math.PI));
    if (bGlint > 0.02) {
      const bg = ctx.createRadialGradient(badgePt.x, badgePt.y, 4, badgePt.x, badgePt.y, 90);
      bg.addColorStop(0, `rgba(186,230,253,${(0.28 * bGlint).toFixed(3)})`);
      bg.addColorStop(1, 'rgba(186,230,253,0)');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);
    }

    drawDarkVignette(ctx, 0.54, true);
    drawCaptionScrim(ctx, 0.42);
  }

  function drawMorgueVaultEscape(ctx, beat, p, gt) {
    // Foreshadows BOTH Dilemma Options A & B clearly: open frosty empty Drawer 04 tray (right) + crimson elevator exit (left)!
    const proj = drawCoverPlate(ctx, 'morgue_vault_escape', {
      zoom: lerp(1.03, 1.07, p),
      focusX: lerp(0.53, 0.47, easeInOut(p)),
      focusY: 0.50,
      brightness: 1.07,
      contrast: 1.15,
    });

    // Pulsing crimson spill from left exit corridor toward basement elevator
    const exitPt = proj.toCanvas(0.06, 0.48);
    const pulse = 0.78 + 0.22 * Math.sin(gt * 6.5);
    const eg = ctx.createRadialGradient(exitPt.x, exitPt.y, 12, exitPt.x + 120, exitPt.y + 40, 420);
    eg.addColorStop(0, `rgba(239,68,68,${(0.28 * pulse).toFixed(3)})`);
    eg.addColorStop(1, 'rgba(220,38,38,0)');
    ctx.fillStyle = eg;
    ctx.fillRect(0, 0, W, H);

    drawDriftingMist(ctx, gt, H * 0.54, 210, 0.18, '186,230,253');
    drawDarkVignette(ctx, 0.56, false);
    drawCaptionScrim(ctx, 0.44);
  }

  function drawMorgueHandleTurn(ctx, beat, p, gt) {
    // Single unbroken dark teal-steel morgue door macro lifted cleanly so rotating lever swings strictly above captions!
    let turnDeg = 0;
    if (p < 0.14) {
      turnDeg = 0;
    } else if (p < 0.28) {
      turnDeg = lerp(0, -10, easeInOut((p - 0.14) / 0.14));
    } else if (p < 0.52) {
      turnDeg = lerp(-10, -36, easeOutCubic((p - 0.28) / 0.24));
    } else {
      turnDeg = -36 + Math.sin(gt * 40) * 1.4;
    }

    let turnJolt = 0;
    for (const kt of [0.27, 0.51]) {
      const d = p - kt;
      if (d >= 0 && d < 0.14) turnJolt = Math.max(turnJolt, (1 - d / 0.14) * 0.85);
    }

    const proj = drawCoverPlate(ctx, 'morgue_handle_bg', {
      zoom: lerp(1.16, 1.20, easeOutCubic(p)),
      focusX: 0.50,
      focusY: 0.62,
      shakeX: Math.sin(gt * 58) * 5.0 * turnJolt,
      shakeY: Math.cos(gt * 48) * 3.5 * turnJolt,
      brightness: 1.08 + turnJolt * 0.05,
      contrast: 1.15,
    });

    // Composite REAL photoreal brushed-steel lever PNG rotating smoothly around exact rosette spindle (u=0.74603, v=0.50149)
    const leverImg = images['morgue_handle_lever'];
    if (leverImg && leverImg.complete && leverImg.naturalWidth) {
      const piv = proj.toCanvas(0.74603, 0.50149);
      const lvW = proj.drawW * 0.75926;
      const lvH = proj.drawH * 0.08110;
      const pivOffX = lvW * 0.88850;
      const pivOffY = lvH * 0.48624;
      const canvasRad = (turnDeg) * Math.PI / 180; // Left-pointing lever rotated CCW (-36 deg) depresses DOWNWARD!

      // Live rotating overhead-lit soft cast shadow on the dark teal-steel door
      ctx.save();
      ctx.translate(piv.x + 6, piv.y + 30);
      ctx.rotate(canvasRad);
      ctx.fillStyle = 'rgba(2,5,8,0.52)';
      ctx.shadowColor = 'rgba(0,0,0,0.85)';
      ctx.shadowBlur = 24;
      ctx.beginPath();
      ctx.roundRect(-pivOffX + 10, -pivOffY + 12, lvW - 28, lvH * 0.70, 18);
      ctx.fill();
      ctx.restore();

      // Photographic brushed-steel lever rotating smoothly around circular hub spindle
      ctx.save();
      ctx.translate(piv.x, piv.y);
      ctx.rotate(canvasRad);
      ctx.drawImage(leverImg, -pivOffX, -pivOffY, lvW, lvH);
      ctx.restore();
    }

    const topRed = ctx.createLinearGradient(0, 0, 0, H * 0.42);
    topRed.addColorStop(0, `rgba(185,28,28,${(0.16 + 0.08 * turnJolt).toFixed(3)})`);
    topRed.addColorStop(1, 'rgba(185,28,28,0)');
    ctx.fillStyle = topRed;
    ctx.fillRect(0, 0, W, H * 0.42);

    drawDarkVignette(ctx, 0.56, true);
    drawCaptionScrim(ctx, 0.44);
  }

  function drawMorgueDoorAjar(ctx, beat, p, gt) {
    // Continuity-locked ajar teal-steel morgue door with pale fingers gripping edge + green RFID light + crimson spill
    const creakTremor = Math.max(0, 1 - p / 0.45);
    const proj = drawCoverPlate(ctx, 'morgue_door_ajar', {
      zoom: lerp(1.04, 1.09, easeOutCubic(p)),
      focusX: 0.51,
      focusY: 0.52,
      panX: Math.sin(gt * 0.8) * 2.0,
      shakeX: Math.sin(gt * 38) * 1.8 * creakTremor,
      brightness: 1.07,
      contrast: 1.15,
    });

    // Subtle organic shadow creep along the right doorway opening gap as steel hinges groan inward
    const gapTop = proj.toCanvas(0.685, 0.21);
    const gapBot = proj.toCanvas(0.755, 0.84);
    const creepW = lerp(10, 36, easeInOut(p));
    ctx.save();
    const gShade = ctx.createLinearGradient(gapTop.x - creepW, 0, gapTop.x + 26, 0);
    gShade.addColorStop(0, 'rgba(2,4,8,0)');
    gShade.addColorStop(0.55, `rgba(2,4,8,${(0.24 + 0.22 * p).toFixed(3)})`);
    gShade.addColorStop(1, 'rgba(2,4,8,0)');
    ctx.fillStyle = gShade;
    ctx.fillRect(gapTop.x - creepW, gapTop.y, creepW + 26, gapBot.y - gapTop.y);
    ctx.restore();

    const lamp = proj.toCanvas(0.50, 0.12);
    const pulse = 0.78 + 0.22 * Math.sin(gt * 8.0);
    const lg = ctx.createRadialGradient(lamp.x, lamp.y, 10, lamp.x, lamp.y, 260);
    lg.addColorStop(0, `rgba(255,65,65,${(0.24 * pulse).toFixed(3)})`);
    lg.addColorStop(1, 'rgba(220,38,38,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(0, 0, W, H);

    // Emerald green unlocked RFID glow on right wall
    const led = proj.toCanvas(0.848, 0.453);
    const eg = ctx.createRadialGradient(led.x, led.y, 2, led.x, led.y, 58);
    eg.addColorStop(0, 'rgba(52,211,153,0.72)');
    eg.addColorStop(1, 'rgba(16,185,129,0)');
    ctx.fillStyle = eg;
    ctx.fillRect(led.x - 60, led.y - 60, 120, 120);

    drawDriftingMist(ctx, gt, H * 0.76, 170, 0.12, '186,230,253');
    drawDarkVignette(ctx, 0.54, true);
    drawCaptionScrim(ctx, 0.42);
  }

  function drawMorgueDoorOpen(ctx, beat, p, gt) {
    // Climax wide-open morgue doorway with pale gaunt stranger holding Miller's badge calmly on the threshold!
    const hitJolt = Math.max(0, 1 - p / 0.16);
    const proj = drawCoverPlate(ctx, 'morgue_door_open', {
      zoom: lerp(1.05, 1.13, easeOutCubic(p)),
      focusX: 0.50,
      focusY: 0.49,
      shakeX: Math.sin(gt * 52) * 6 * hitJolt,
      shakeY: Math.cos(gt * 44) * 3 * hitJolt,
      brightness: 1.07 + 0.04 * Math.sin(gt * 3.2),
      contrast: 1.16,
    });

    const lamp = proj.toCanvas(0.50, 0.12);
    const pulse = 0.80 + 0.20 * Math.sin(gt * 11.0);
    const lg = ctx.createRadialGradient(lamp.x, lamp.y, 12, lamp.x, lamp.y, 290);
    lg.addColorStop(0, `rgba(255,70,70,${(0.25 * pulse).toFixed(3)})`);
    lg.addColorStop(1, 'rgba(220,38,38,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(0, 0, W, H);

    drawDriftingMist(ctx, gt, H * 0.78, 180, 0.12, '186,230,253');
    drawDarkVignette(ctx, 0.52, true);
    drawCaptionScrim(ctx, 0.42);
  }

  function drawMorgueDilemmaBackdrop(ctx, beat, p, gt) {
    // Split icy-cyan (Option A: Hide in Drawer 04) vs crimson (Option B: Bolt for Elevator) tension wash
    drawCoverPlate(ctx, 'morgue_vault_escape', {
      zoom: lerp(1.06, 1.10, p),
      focusX: 0.50,
      focusY: 0.50,
      brightness: 0.80,
      contrast: 1.20,
      saturate: 0.78,
    });

    const split = ctx.createLinearGradient(0, 0, W, 0);
    split.addColorStop(0, 'rgba(14,116,144,0.30)');
    split.addColorStop(0.5, 'rgba(6,9,18,0.46)');
    split.addColorStop(1, 'rgba(153,27,27,0.34)');
    ctx.fillStyle = split;
    ctx.fillRect(0, 0, W, H);

    drawDriftingMist(ctx, gt, H * 0.64, 220, 0.16, '186,230,253');
    drawRisingEmbers(ctx, gt, 18, 0.42, '248,113,113');
    drawDarkVignette(ctx, 0.58, true);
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
      case 'shift_gas_motion_chime':
        drawGasMotionChime(ctx, beat, p, gt);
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
      // Episode 3: Night Morgue x Door Unlocks From Outside
      case 'shift_morgue_vault':
        drawMorgueVault(ctx, beat, p, gt);
        return true;
      case 'shift_morgue_door_closed':
        drawMorgueDoorClosed(ctx, beat, p, gt);
        return true;
      case 'shift_morgue_badge_reader':
        drawMorgueBadgeReader(ctx, beat, p, gt);
        return true;
      case 'shift_morgue_hall_window':
        drawMorgueHallWindow(ctx, beat, p, gt);
        return true;
      case 'shift_morgue_desk_log':
        drawMorgueDeskLog(ctx, beat, p, gt);
        return true;
      case 'shift_morgue_drawer_tag':
        drawMorgueDrawerTag(ctx, beat, p, gt);
        return true;
      case 'shift_morgue_hall_steps':
        drawMorgueHallSteps(ctx, beat, p, gt);
        return true;
      case 'shift_morgue_inner_reader':
        drawMorgueInnerReader(ctx, beat, p, gt);
        return true;
      case 'shift_morgue_glass_face':
        drawMorgueGlassFace(ctx, beat, p, gt);
        return true;
      case 'shift_morgue_vault_escape':
        drawMorgueVaultEscape(ctx, beat, p, gt);
        return true;
      case 'shift_morgue_handle_turn':
        drawMorgueHandleTurn(ctx, beat, p, gt);
        return true;
      case 'shift_morgue_door_ajar':
        drawMorgueDoorAjar(ctx, beat, p, gt);
        return true;
      case 'shift_morgue_door_open':
        drawMorgueDoorOpen(ctx, beat, p, gt);
        return true;
      case 'shift_morgue_dilemma_backdrop':
        drawMorgueDilemmaBackdrop(ctx, beat, p, gt);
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
