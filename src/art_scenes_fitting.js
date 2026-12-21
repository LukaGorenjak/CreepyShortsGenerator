// ============================================================================
// BEHIND THE LATCH — FITTING ROOM 6 (10:44 P.M.) Bespoke 2D Scene Renderer (v5.3c)
// 6 Grounded 2.5D Graphic-Novel Scenes + Continuous Floor Under-Door Slow-Reveal
// ============================================================================
(function (global) {
  'use strict';

  const W = 1080;
  const H = 1920;

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function lerp(a, b, p) { return a + (b - a) * p; }
  function easeOutCubic(p) { return 1 - Math.pow(1 - clamp(p, 0, 1), 3); }

  function getFloorwalkerOrFallback(beat, clip) {
    if (clip && Array.isArray(clip.characters)) {
      const found = clip.characters.find(c => c && (c.role === 'antagonist' || c.id === 'floorwalker'));
      if (found && found.appearance) return found;
    }
    return {
      id: 'floorwalker_fallback',
      name: 'FLOORWALKER',
      role: 'antagonist',
      appearance: {
        skinTone: '#9ca3af',
        hairStyle: 'bald',
        hairColor: '#111827',
        outfitType: 'trenchcoat',
        outfitColor: '#1e293b',
        expression: 'grin',
        accessory: 'none',
        eyeBags: true,
        bloodshot: true,
        irisHex: '#8EB4B2',
        stalkerLook: 'classic'
      }
    };
  }

  function drawWrappedCenterText(ctx, text, cx, startY, maxW, lineH, maxLines) {
    const words = String(text || '').trim().split(/\s+/).filter(Boolean);
    if (!words.length) return startY;
    const lines = [];
    let cur = words[0];
    for (let i = 1; i < words.length; i++) {
      const cand = cur + ' ' + words[i];
      if (ctx.measureText(cand).width <= maxW) cur = cand;
      else { lines.push(cur); cur = words[i]; }
    }
    lines.push(cur);
    const out = lines.slice(0, maxLines || 4);
    let y = startY;
    for (const ln of out) { ctx.fillText(ln, cx, y, maxW); y += lineH; }
    return y;
  }

  // Continuous grounded 1-point perspective oak parquet floorboards (y0..H, zero horizon cliffs!)
  function drawOakParquetFloor(ctx, y0, lightColor, spillStrength, vpYOffset) {
    const fg = ctx.createLinearGradient(0, y0, 0, H);
    fg.addColorStop(0, '#36271c');
    fg.addColorStop(0.26, '#261b13');
    fg.addColorStop(0.68, '#17100c');
    fg.addColorStop(1, '#0c0907');
    ctx.fillStyle = fg;
    ctx.fillRect(0, y0, W, H - y0);

    const vpX = W * 0.5;
    const spreadStart = vpYOffset ?? 0.24;
    for (let i = -9; i < 9; i++) {
      const bx0 = vpX + i * 150;
      const bx1 = vpX + (i + 1) * 150;
      if (i % 2 === 0) {
        ctx.fillStyle = 'rgba(255,222,178,0.028)';
        ctx.beginPath();
        ctx.moveTo(lerp(vpX, bx0, spreadStart), y0);
        ctx.lineTo(lerp(vpX, bx1, spreadStart), y0);
        ctx.lineTo(bx1, H);
        ctx.lineTo(bx0, H);
        ctx.closePath(); ctx.fill();
      }
      ctx.strokeStyle = 'rgba(6,4,3,0.72)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(lerp(vpX, bx0, spreadStart), y0);
      ctx.lineTo(bx0, H);
      ctx.stroke();
    }
    for (let row = 0; row < 12; row++) {
      const f = Math.pow(row / 12, 1.55);
      const py = lerp(y0 + 10, H - 10, f);
      ctx.strokeStyle = 'rgba(6,4,3,0.56)';
      ctx.lineWidth = 1.5 + f * 1.7;
      ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(W, py); ctx.stroke();
    }

    if (spillStrength > 0.01) {
      const spG = ctx.createRadialGradient(W * 0.5, y0 + 90, 20, W * 0.5, y0 + 300, 620);
      spG.addColorStop(0, lightColor || `rgba(245,158,11,${spillStrength})`);
      spG.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = spG;
      ctx.fillRect(0, y0, W, H - y0);
    }
  }

  // Reusable tailored burgundy wool coat
  function drawBurgundyCoat(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    ctx.fillStyle = 'rgba(4,5,10,0.48)';
    ctx.beginPath(); ctx.ellipse(14, 152, 74, 150, 0.04, 0, Math.PI * 2); ctx.fill();

    const cg = ctx.createLinearGradient(-75, 0, 75, 280);
    cg.addColorStop(0, '#7f1d1d');
    cg.addColorStop(0.42, '#991b1b');
    cg.addColorStop(0.85, '#5b1318');
    cg.addColorStop(1, '#3b0a0e');
    ctx.fillStyle = cg; ctx.strokeStyle = '#06070c'; ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(-24, 6);
    ctx.quadraticCurveTo(0, -10, 24, 6);
    ctx.bezierCurveTo(64, 24, 82, 118, 72, 288);
    ctx.quadraticCurveTo(0, 306, -74, 284);
    ctx.bezierCurveTo(-82, 122, -62, 24, -24, 6);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#450a0a';
    ctx.beginPath();
    ctx.moveTo(-26, 8); ctx.lineTo(-42, 68); ctx.lineTo(-4, 52);
    ctx.lineTo(42, 66); ctx.lineTo(26, 8); ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.strokeStyle = 'rgba(10,6,8,0.68)'; ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-4, 52); ctx.lineTo(-8, 294);
    ctx.moveTo(-46, 112); ctx.quadraticCurveTo(-52, 188, -44, 266);
    ctx.moveTo(46, 114); ctx.quadraticCurveTo(50, 186, 40, 262);
    ctx.stroke();

    ctx.fillStyle = '#1c1917';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.arc(10, 108 + i * 52, 5.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(253,230,138,0.32)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-54, 40); ctx.quadraticCurveTo(-66, 112, -62, 190); ctx.stroke();
    ctx.restore();
  }

  // Reusable Brass Wall Hook #6 plaque
  function drawBrassHook6(ctx, x, y, scale, showCoat, highlight) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    if (highlight) {
      const hg = ctx.createRadialGradient(0, 14, 10, 0, 14, 115);
      hg.addColorStop(0, 'rgba(250,204,21,0.36)');
      hg.addColorStop(1, 'rgba(250,204,21,0)');
      ctx.fillStyle = hg;
      ctx.beginPath(); ctx.arc(0, 14, 115, 0, Math.PI * 2); ctx.fill();
    }

    const bg = ctx.createLinearGradient(-34, -42, 34, 42);
    bg.addColorStop(0, '#fde68a');
    bg.addColorStop(0.5, '#b45309');
    bg.addColorStop(1, '#78350f');
    ctx.fillStyle = bg; ctx.strokeStyle = '#070910'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(-34, -44, 68, 92, 10); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#1c1208';
    ctx.font = '900 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('6', 0, -4);

    if (showCoat) drawBurgundyCoat(ctx, 0, 32, 1.0);

    ctx.strokeStyle = '#070910'; ctx.lineWidth = 13; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 14); ctx.quadraticCurveTo(0, 46, 0, 36); ctx.stroke();
    ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(0, 14); ctx.quadraticCurveTo(0, 46, 0, 36); ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath(); ctx.arc(0, 34, 7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#070910'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.restore();
  }

  // Grounded Department-Store Garment Tag on Dark Acrylic Bench Stand (ZERO tilted sticker!)
  function drawGarmentTagStand(ctx, x, y, count, highlight, scale, customLabel) {
    ctx.save();
    ctx.translate(x, y);
    if (scale) ctx.scale(scale, scale);

    const hw = customLabel ? 92 : 70;
    // Flat grounded contact shadow directly on wooden bench surface
    ctx.fillStyle = 'rgba(4,4,8,0.68)';
    ctx.beginPath(); ctx.ellipse(0, 46, hw + 12, 14, 0, 0, Math.PI * 2); ctx.fill();

    // Grounded dark acrylic stand base sitting flush on bench
    ctx.fillStyle = '#141925'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.roundRect(-hw - 2, 34, (hw + 2) * 2, 16, 5); ctx.fill(); ctx.stroke();

    // Upright laminated plastic garment card slotted cleanly into stand
    ctx.fillStyle = highlight ? '#fef3c7' : '#e7e0d0';
    ctx.strokeStyle = highlight ? '#ef4444' : '#090c14';
    ctx.lineWidth = highlight ? 4.2 : 3.5;
    ctx.beginPath(); ctx.roundRect(-hw, -34, hw * 2, 72, 8); ctx.fill(); ctx.stroke();

    const isAlert = count >= 4 || count === 0;
    ctx.fillStyle = isAlert ? '#991b1b' : '#1e293b';
    ctx.fillRect(-hw + 2, -32, hw * 2 - 4, 23);
    if ((scale || 1) >= 1.15) {
      ctx.fillStyle = '#f8fafc';
      ctx.font = '800 13px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('ALDER & FINCH', 0, -16);
    } else {
      ctx.fillStyle = 'rgba(248,250,252,0.45)';
      ctx.fillRect(-44, -22, 88, 4);
    }

    ctx.fillStyle = isAlert ? '#b91c1c' : '#0f172a';
    ctx.font = customLabel ? '900 22px Consolas, monospace' : '900 24px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(customLabel || `ITEMS: ${count}`, 0, 22);
    ctx.restore();
  }

  // Bespoke Graphic-Novel Hannah (clearly female, clean soft-lit jaw with zero beard shadow, sleek dark hair!)
  function drawHannahHead(ctx, opts) {
    const o = opts || {};
    const view = o.view || 'front'; // 'front' | 'look_up' | 'three_quarter' | 'over_shoulder_left'
    const rimCol = o.rimColor || 'rgba(251,191,36,0.52)';
    const catchlight = o.catchlight || '#fef08a';
    const t = o.t || 0;
    const terror = !!o.terror;
    const blink = terror ? 0 : (((t * 0.31 + 0.2) % 1.0) > 0.95 ? 1 : 0);

    ctx.save();
    // Back layer of sleek shoulder-length jet-black hair (consistent across EVERY close-up, crouched & running shot!)
    ctx.fillStyle = '#0e0c14'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(-78, -58);
    ctx.bezierCurveTo(-96, -150, -60, -198, 0, -198);
    ctx.bezierCurveTo(64, -198, 98, -148, 86, -54);
    ctx.bezierCurveTo(96, 22, 92, 92, 74, 146);
    ctx.lineTo(-74, 146);
    ctx.bezierCurveTo(-92, 86, -94, 18, -78, -58);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Slender neck with clean warm directional shadow
    ctx.fillStyle = '#b48772'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 3.8;
    ctx.beginPath(); ctx.roundRect(-23, 18, 46, 66, 14); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(28,18,22,0.46)';
    ctx.beginPath(); ctx.ellipse(0, 32, 23, 18, 0, 0, Math.PI * 2); ctx.fill();

    // Sculpted feminine oval head & clean jawline with dramatic chiaroscuro cheek falloff
    const skinG = ctx.createRadialGradient(view === 'over_shoulder_left' ? -22 : 18, -88, 12, 0, -56, 130);
    skinG.addColorStop(0, '#deb29b');
    skinG.addColorStop(0.55, '#bc8f79');
    skinG.addColorStop(1, '#755143');
    ctx.fillStyle = skinG; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(0, -176);
    ctx.bezierCurveTo(62, -176, 72, -122, 66, -62);
    ctx.bezierCurveTo(62, -12, 34, 26, 0, 34);
    ctx.bezierCurveTo(-34, 26, -62, -12, -66, -62);
    ctx.bezierCurveTo(-72, -122, -62, -176, 0, -176);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Subtle ear peeking past hair
    const earX = view === 'over_shoulder_left' ? 66 : -66;
    ctx.fillStyle = '#b0826c';
    ctx.beginPath(); ctx.ellipse(earX, -58, 9, 19, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Editorial almond horror eyes (natural adult ratio — ZERO googly cartoon ovals!)
    const lookDx = view === 'over_shoulder_left' ? -13 : (view === 'three_quarter' ? 12 : 0);
    const lookDy = view === 'look_up' ? -10 : 0;
    const eyeY = -74 + (view === 'look_up' ? -7 : 0);
    const eyePair = view === 'over_shoulder_left'
      ? [{ x: -33, w: 18, h: 10.5 }, { x: 13, w: 20, h: 11 }]
      : (view === 'three_quarter'
        ? [{ x: -13, w: 20, h: 11 }, { x: 33, w: 18, h: 10.5 }]
        : [{ x: -27, w: 19, h: 11 }, { x: 27, w: 19, h: 11 }]);

    for (const e of eyePair) {
      // Soft sleepless lower socket shadow
      ctx.fillStyle = 'rgba(34,20,28,0.42)';
      ctx.beginPath(); ctx.ellipse(e.x, eyeY + 7, e.w + 4, 8, 0, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = '#e8edf2'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 3;
      const eh = blink ? 2.2 : (terror ? e.h * 1.16 : e.h);
      ctx.beginPath();
      ctx.moveTo(e.x - e.w, eyeY);
      ctx.quadraticCurveTo(e.x, eyeY - eh * 1.35, e.x + e.w, eyeY);
      ctx.quadraticCurveTo(e.x, eyeY + eh * 1.15, e.x - e.w, eyeY);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      if (!blink) {
        ctx.save(); ctx.clip();
        const px = e.x + lookDx * 0.35;
        const py = eyeY + lookDy * 0.45;
        ctx.fillStyle = '#36261d';
        ctx.beginPath(); ctx.arc(px, py, terror ? 5.8 : 7.8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#05070e';
        ctx.beginPath(); ctx.arc(px, py, terror ? 2.6 : 4.0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = catchlight;
        ctx.beginPath(); ctx.arc(px - 2.1, py - 2.1, 2.0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      // Upper lash contour & expressive worried/terrified angled brow
      ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(e.x - e.w - 2, eyeY);
      ctx.quadraticCurveTo(e.x, eyeY - eh * 1.42, e.x + e.w + 2, eyeY);
      ctx.stroke();
      ctx.strokeStyle = '#120e16'; ctx.lineWidth = 3.6;
      const innerLift = (e.x < 0 ? 1 : -1) * (terror ? 6 : 3);
      ctx.beginPath();
      ctx.moveTo(e.x - e.w + 1, eyeY - (terror ? 19 : 16) + (e.x < 0 ? 3 : -innerLift));
      ctx.quadraticCurveTo(e.x, eyeY - (terror ? 27 : 22), e.x + e.w - 1, eyeY - (terror ? 19 : 16) + (e.x > 0 ? 3 : innerLift));
      ctx.stroke();
    }

    // Delicate nose bridge & worried slightly parted lips
    const nx = lookDx * 0.55;
    ctx.strokeStyle = '#2e1d19'; ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(nx, eyeY + 8);
    ctx.lineTo(nx + (lookDx < 0 ? -5 : 4), eyeY + 38);
    ctx.lineTo(nx + (lookDx < 0 ? 4 : -4), eyeY + 42);
    ctx.stroke();

    ctx.fillStyle = terror ? '#3b151a' : '#8d4f4f'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(nx, eyeY + 72, terror ? 14 : 15, terror ? 9 : 5.5, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Front hair bangs & sleek side locks framing cheekbones with rim-light highlight!
    ctx.fillStyle = '#14101c'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(-72, -108);
    ctx.bezierCurveTo(-76, -172, -40, -198, 2, -196);
    ctx.bezierCurveTo(56, -194, 78, -158, 74, -96);
    ctx.quadraticCurveTo(56, -138, 22, -148);
    ctx.quadraticCurveTo(-8, -124, -44, -142);
    ctx.quadraticCurveTo(-64, -128, -72, -108);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Rim highlight catching emergency light along crown & hair edge
    ctx.strokeStyle = rimCol; ctx.lineWidth = 3.6;
    ctx.beginPath(); ctx.arc(0, -110, 82, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
    ctx.restore();
  }

  function drawHannahBust(ctx, x, y, scale, opts) {
    const o = opts || {};
    const rimCol = o.rimColor || 'rgba(251,191,36,0.48)';
    const botY = o.extendBottom ? 1350 : 540;
    const coatMode = o.coatMode || 'default'; // 'default' | 'burgundy' | 'coatless'
    const isBurg = coatMode === 'burgundy';
    const isCoatless = coatMode === 'coatless';
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Structured graphic-novel torso with natural sloped shoulders, separated upper arms & tapered waist (ZERO rigid vertical plank!)
    const slvG = ctx.createLinearGradient(-195, 75, 195, 420);
    if (isBurg) {
      slvG.addColorStop(0, '#4f1014');
      slvG.addColorStop(0.5, '#8b1c20');
      slvG.addColorStop(1, '#3e0b0f');
    } else if (isCoatless) {
      slvG.addColorStop(0, '#181c24');
      slvG.addColorStop(0.5, '#2b313e');
      slvG.addColorStop(1, '#14171f');
    } else {
      slvG.addColorStop(0, '#111622');
      slvG.addColorStop(0.5, '#242d40');
      slvG.addColorStop(1, '#0e131e');
    }

    // Outer sloped arms & sleeves curving naturally past waist
    ctx.fillStyle = isBurg ? '#5c1216' : (isCoatless ? '#1c202a' : '#141a28');
    ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4.6;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * 96, 86);
      ctx.bezierCurveTo(side * 164, 96, side * 198, 178, side * 204, 335);
      ctx.lineTo(side * 196, botY);
      ctx.lineTo(side * 108, botY);
      ctx.lineTo(side * 106, 260);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Tapered torso / tailored coat body sitting cleanly between arms
    ctx.fillStyle = slvG;
    ctx.beginPath();
    ctx.moveTo(-124, botY);
    ctx.bezierCurveTo(-116, 460, -104, 315, -112, 165);
    ctx.quadraticCurveTo(-114, 98, -50, 66);
    ctx.lineTo(50, 66);
    ctx.quadraticCurveTo(114, 98, 112, 165);
    ctx.bezierCurveTo(104, 315, 116, 460, 124, botY);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    if (isCoatless) {
      // Unmistakable coatless ribbed charcoal knit turtleneck sweater
      ctx.strokeStyle = 'rgba(148,163,184,0.16)'; ctx.lineWidth = 2.2;
      for (let rx = -92; rx <= 92; rx += 16) {
        ctx.beginPath(); ctx.moveTo(rx, 82 + Math.abs(rx) * 0.12); ctx.lineTo(rx * 1.06, Math.min(botY, 520)); ctx.stroke();
      }
      ctx.fillStyle = '#1d222d'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 3.8;
      ctx.beginPath(); ctx.roundRect(-44, 38, 88, 44, 14); ctx.fill(); ctx.stroke();
    } else {
      // Inner ribbed dark-charcoal turtleneck panel & structured coat lapels!
      ctx.fillStyle = '#0f141e';
      ctx.beginPath(); ctx.moveTo(-48, 66); ctx.lineTo(-34, Math.min(botY, 620)); ctx.lineTo(34, Math.min(botY, 620)); ctx.lineTo(48, 66); ctx.closePath(); ctx.fill(); ctx.stroke();

      ctx.strokeStyle = 'rgba(148,163,184,0.22)'; ctx.lineWidth = 2.2;
      for (let rx = -30; rx <= 30; rx += 10) {
        ctx.beginPath(); ctx.moveTo(rx, 68); ctx.lineTo(rx * 0.88, 112); ctx.stroke();
      }

      // Sculpted notched lapels, collar shadow & horn buttons
      ctx.fillStyle = isBurg ? '#6b1419' : '#1c2436'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-48, 68); ctx.lineTo(-98, 138); ctx.lineTo(-68, 212); ctx.lineTo(-38, 188); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(48, 68); ctx.lineTo(98, 138); ctx.lineTo(68, 212); ctx.lineTo(38, 188); ctx.closePath(); ctx.fill(); ctx.stroke();
      if (isBurg) {
        ctx.fillStyle = '#1c1210';
        for (const by of [245, 315]) {
          ctx.beginPath(); ctx.arc(52, by, 7, 0, Math.PI * 2); ctx.fill();
        }
      }
    }

    // Subtle directional cloth drapery folds & shoulder rim light
    ctx.strokeStyle = 'rgba(5,7,14,0.48)'; ctx.lineWidth = 2.4;
    for (let fi = 0; fi < 4; fi++) {
      ctx.beginPath(); ctx.moveTo(-162, 165 + fi * 42); ctx.lineTo(-124, 184 + fi * 42); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(162, 165 + fi * 42); ctx.lineTo(124, 184 + fi * 42); ctx.stroke();
    }
    ctx.strokeStyle = rimCol; ctx.lineWidth = 4.2;
    ctx.beginPath(); ctx.moveTo(-174, 168); ctx.quadraticCurveTo(-128, 90, -52, 68); ctx.stroke();

    // Hannah's sculpted graphic-novel head
    ctx.save();
    ctx.translate(0, o.terror ? 14 : 6);
    drawHannahHead(ctx, o);
    ctx.restore();

    const sleeveFill = isBurg ? '#7a191d' : (isCoatless ? '#242934' : '#1b2335');
    if (o.handToMouth) {
      // Natural bent elbow & tapered forearm rising smoothly from shoulder/elbow to press fingers over mouth!
      ctx.fillStyle = sleeveFill; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4.4;
      ctx.beginPath();
      ctx.moveTo(-174, 295);
      ctx.quadraticCurveTo(-188, 365, -126, 368);
      ctx.quadraticCurveTo(-68, 225, -40, 48);
      ctx.lineTo(10, 62);
      ctx.quadraticCurveTo(-36, 220, -68, 392);
      ctx.quadraticCurveTo(-152, 415, -192, 335);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Sleeve cuff crease
      ctx.strokeStyle = 'rgba(254,240,138,0.22)'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(-42, 54); ctx.lineTo(6, 68); ctx.stroke();

      // Articulated 5-fingered hand pressed tightly over mouth & lower cheek
      ctx.save();
      ctx.translate(-12, 22); ctx.rotate(-0.20);
      const hG = ctx.createLinearGradient(-32, -20, 34, 26);
      hG.addColorStop(0, '#d8aa92'); hG.addColorStop(1, '#9c6f5c');
      ctx.fillStyle = hG; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-34, 6); ctx.quadraticCurveTo(-28, -22, 2, -20);
      ctx.lineTo(14, 18); ctx.quadraticCurveTo(-14, 30, -34, 6);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      const fSpecs = [
        { x: -2, y: -22, w: 36, h: 10, rot: -0.10 },
        { x: 2,  y: -11, w: 42, h: 10.5, rot: -0.02 },
        { x: 0,  y: 0,   w: 39, h: 10, rot: 0.06 },
        { x: -4, y: 10,  w: 31, h: 9,  rot: 0.14 }
      ];
      for (const f of fSpecs) {
        ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot);
        ctx.fillStyle = hG; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 2.8;
        ctx.beginPath(); ctx.roundRect(0, -f.h * 0.5, f.w, f.h, 5); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      // Distinct thumb tucked beneath jawline
      ctx.save(); ctx.translate(-16, 16); ctx.rotate(0.55);
      ctx.fillStyle = hG; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.roundRect(0, -6, 28, 12, 6); ctx.fill(); ctx.stroke();
      ctx.restore();
      ctx.restore();
    } else if (o.handNearCollar) {
      ctx.fillStyle = sleeveFill; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4.4;
      ctx.beginPath();
      ctx.moveTo(-158, 315); ctx.quadraticCurveTo(-132, 195, -56, 112);
      ctx.lineTo(-14, 134); ctx.quadraticCurveTo(-68, 214, -92, 335);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      ctx.save();
      ctx.translate(-32, 108); ctx.rotate(0.28);
      ctx.fillStyle = '#c89b84'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.roundRect(-18, -12, 38, 34, 10); ctx.fill(); ctx.stroke();
      for (let fi = 0; fi < 4; fi++) {
        ctx.beginPath(); ctx.roundRect(-14 + fi * 9, -28, 8.5, 22, 4); ctx.fill(); ctx.stroke();
      }
      ctx.beginPath(); ctx.roundRect(14, -4, 18, 10, 5); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  // Adult 6.5-head-height seated Hannah with foreshortened thighs resting squarely ON bench top & grounded sneakers!
  function drawHannahSeated(ctx, x, y, scale, opts) {
    const o = opts || {};
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Grounded contact shadow directly beneath sneakers on oak floorboards
    ctx.fillStyle = 'rgba(4,4,6,0.78)';
    ctx.beginPath(); ctx.ellipse(-44, 188, 96, 22, 0, 0, Math.PI * 2); ctx.fill();

    // Foreshortened thighs resting horizontally ON top of wooden bench seat (y = -8..+32) + bent knees angling forward!
    ctx.fillStyle = '#182336'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4.2;
    // Far leg (thigh on bench -> knee -> lower leg down to trainer)
    ctx.beginPath();
    ctx.moveTo(14, -10); ctx.lineTo(-56, 2); ctx.lineTo(-82, 162); ctx.lineTo(-34, 162); ctx.lineTo(-12, 38); ctx.lineTo(42, 24);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Near leg (thigh resting firmly on bench -> bent knee -> shin to trainer)
    ctx.fillStyle = '#1f2d45';
    ctx.beginPath();
    ctx.moveTo(32, -8); ctx.lineTo(-34, 6); ctx.lineTo(-42, 166); ctx.lineTo(8, 166); ctx.lineTo(18, 42); ctx.lineTo(66, 26);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Grounded white-soled trainers planted squarely on oak floorboards
    for (const [tx, ty] of [[-62, 160], [-20, 164]]) {
      ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 3.8;
      ctx.beginPath(); ctx.roundRect(tx - 34, ty - 8, 68, 30, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(tx - 36, ty + 14, 72, 9); ctx.strokeRect(tx - 36, ty + 14, 72, 9);
    }

    // Broad structured adult torso & layered dark jacket leaning slightly forward
    ctx.fillStyle = '#242d40'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(-54, 14); ctx.bezierCurveTo(-68, -62, -56, -158, 12, -166);
    ctx.bezierCurveTo(74, -158, 86, -64, 68, 16);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Inner dark turtleneck V & folded jacket lapel
    ctx.fillStyle = '#0f141e';
    ctx.beginPath(); ctx.moveTo(-16, -162); ctx.lineTo(4, -52); ctx.lineTo(28, -162); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Arm resting tensely across bent knee
    ctx.fillStyle = '#1c2436';
    ctx.beginPath();
    ctx.moveTo(46, -138); ctx.quadraticCurveTo(56, -54, -22, -4);
    ctx.lineTo(-34, -26); ctx.quadraticCurveTo(22, -62, 18, -124); ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Adult-proportioned head (0.48 scale = realistic ~6.5-head adult proportions!)
    ctx.save();
    ctx.translate(10, -172);
    ctx.scale(0.48, 0.48);
    drawHannahHead(ctx, { view: 'three_quarter', t: o.t, rimColor: o.rimColor, catchlight: o.catchlight });
    ctx.restore();
    ctx.restore();
  }

  // Sculpted White Cotton-Gloved Hand (floor-planted palms OR expressive reach-over coat hanger pinch!)
  function drawSculptedGlovedHand(ctx, x, y, scale, pose, flipX) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(flipX ? -scale : scale, scale);

    const gGrad = ctx.createLinearGradient(-60, -50, 60, 70);
    gGrad.addColorStop(0, '#f8fafc');
    gGrad.addColorStop(0.5, '#cbd5e1');
    gGrad.addColorStop(1, '#64748b');

    if (pose === 'floor_palm') {
      // Grounded flat-palmed white-gloved hand resting directly ON the oak floorboards!
      ctx.fillStyle = 'rgba(4,4,8,0.78)';
      ctx.beginPath(); ctx.ellipse(0, 26, 76, 20, 0, 0, Math.PI * 2); ctx.fill();

      // Tailored navy blazer cuff & white shirt sleeve receding smoothly back into corridor
      ctx.fillStyle = '#111827'; ctx.strokeStyle = '#04060b'; ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-52, -46); ctx.lineTo(44, -46); ctx.lineTo(36, -6); ctx.lineTo(-42, -6);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(-38, -10, 72, 10); ctx.strokeRect(-38, -10, 72, 10);

      // Foreshortened cotton-gloved palm pressed firmly on floorboards
      ctx.fillStyle = gGrad; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-40, -2); ctx.lineTo(38, -2);
      ctx.quadraticCurveTo(54, 10, 48, 28);
      ctx.lineTo(-48, 28);
      ctx.quadraticCurveTo(-54, 10, -40, -2);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      const fingers = [
        { x: -38, y: 18, w: 17, h: 30, rot: 0.16 },
        { x: -14, y: 20, w: 18, h: 35, rot: 0.05 },
        { x: 11,  y: 20, w: 18, h: 34, rot: -0.05 },
        { x: 35,  y: 18, w: 16, h: 28, rot: -0.18 }
      ];
      for (const f of fingers) {
        ctx.save();
        ctx.translate(f.x, f.y); ctx.rotate(f.rot);
        ctx.fillStyle = gGrad; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.roundRect(-f.w * 0.5, 0, f.w, f.h, [5, 5, 9, 9]); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = 'rgba(51,65,85,0.52)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(-f.w * 0.32, f.h * 0.45); ctx.lineTo(f.w * 0.32, f.h * 0.45); ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = gGrad; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.ellipse(52, 22, 16, 10, 0.32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (pose === 'hang_coat_over') {
      ctx.save();
      ctx.rotate(-0.18);
      ctx.fillStyle = '#141c2e'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-64, -270); ctx.lineTo(54, -270);
      ctx.quadraticCurveTo(50, -140, 38, -72);
      ctx.lineTo(-34, -64);
      ctx.quadraticCurveTo(-56, -145, -64, -270);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      ctx.strokeStyle = 'rgba(226,232,240,0.22)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-36, -240); ctx.lineTo(-22, -92); ctx.stroke();
      ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect(-34, -74, 72, 18, 4); ctx.fill(); ctx.stroke();

      ctx.fillStyle = gGrad;
      ctx.beginPath();
      ctx.moveTo(-32, -56); ctx.lineTo(36, -58);
      ctx.quadraticCurveTo(50, -24, 34, 8);
      ctx.lineTo(-22, 18);
      ctx.quadraticCurveTo(-44, -12, -32, -56);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      ctx.strokeStyle = 'rgba(71,85,105,0.52)'; ctx.lineWidth = 2.2;
      for (const rx of [-12, 2, 16]) {
        ctx.beginPath(); ctx.moveTo(rx - 2, -44); ctx.lineTo(rx + 2, -10); ctx.stroke();
      }
      for (const [fx, fy, fw, fh, rot] of [[24, 2, 14, 36, 0.34], [10, 6, 15, 44, 0.16], [-7, 9, 15, 42, -0.02]]) {
        ctx.save();
        ctx.translate(fx, fy); ctx.rotate(rot);
        ctx.fillStyle = gGrad; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.roundRect(-fw * 0.5, 0, fw, fh, 7); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      ctx.save();
      ctx.translate(-24, -4); ctx.rotate(-0.52);
      ctx.fillStyle = gGrad; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 3.6;
      ctx.beginPath(); ctx.roundRect(-10, 0, 18, 46, 8); ctx.fill(); ctx.stroke();
      ctx.restore();
      ctx.restore();
    }
    ctx.restore();
  }

  // ---- SCENE 1: fitting_booth_interior ----
  function drawFittingBoothInterior(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const pose = props.pose || 'wide_crouch';
    const coatOnHook = props.coatOnHook !== false;
    const itemsCount = props.itemsCount !== undefined ? Number(props.itemsCount) : 3;
    const pirArmed = !!props.pirArmed;
    const pirPulse = !!props.pirPulse;
    const blink = pirArmed ? (0.45 + 0.55 * Math.sin(t * (pirPulse ? 10 : 5))) : 0;

    // VARIANT 0 (Part 3): Unmistakably COATLESS Hannah Curled Tight With Knees Drawn Up Under Oak Cash Desk Cavity!
    if (pose === 'desk_hide_breath') {
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#07080d');
      bg.addColorStop(0.50, '#170d10');
      bg.addColorStop(1, '#070609');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

      // Tight claustrophobic under-desk oak knee-cavity (low ceiling overhang y=395 + wood joists + side drawer pedestals!)
      ctx.fillStyle = '#140d0a'; ctx.strokeStyle = '#050403'; ctx.lineWidth = 4;
      ctx.fillRect(118, 395, W - 236, 715); ctx.strokeRect(118, 395, W - 236, 715);
      // Warm crimson spill light seeping under the outer kickplate gap along the floor!
      drawOakParquetFloor(ctx, 1085, 'rgba(239,68,68,0.44)', 0.42, 0.28);
      const kickGlow = ctx.createLinearGradient(0, 995, 0, 1145);
      kickGlow.addColorStop(0, 'rgba(239,68,68,0)'); kickGlow.addColorStop(0.75, 'rgba(239,68,68,0.34)'); kickGlow.addColorStop(1, 'rgba(239,68,68,0.08)');
      ctx.fillStyle = kickGlow; ctx.fillRect(118, 995, W - 236, 150);

      // Left & right oak drawer pedestals framing the tight knee well
      ctx.fillStyle = '#20140e'; ctx.strokeStyle = '#050403'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(0, 350); ctx.lineTo(126, 395); ctx.lineTo(126, 1100); ctx.lineTo(0, 1340); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(W, 350); ctx.lineTo(W - 126, 395); ctx.lineTo(W - 126, 1100); ctx.lineTo(W, 1340); ctx.closePath(); ctx.fill(); ctx.stroke();

      // Low heavy dark-oak underside of cash desk + structural wooden joists & coiled POS cables overhead!
      ctx.fillStyle = '#18100b'; ctx.strokeStyle = '#050403'; ctx.lineWidth = 6;
      ctx.fillRect(0, 0, W, 355); ctx.strokeRect(0, 0, W, 355);
      ctx.fillStyle = '#2e1d13';
      ctx.beginPath(); ctx.moveTo(0, 355); ctx.lineTo(W, 355); ctx.lineTo(W - 118, 415); ctx.lineTo(118, 415); ctx.closePath(); ctx.fill(); ctx.stroke();
      for (const jx of [240, 480, 720]) {
        ctx.fillStyle = '#1c120c'; ctx.fillRect(jx - 16, 358, 32, 56); ctx.strokeRect(jx - 16, 358, 32, 56);
      }
      ctx.strokeStyle = '#0a0d16'; ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(155, 412); ctx.quadraticCurveTo(132, 620, 178, 860);
      ctx.moveTo(188, 412); ctx.quadraticCurveTo(168, 565, 204, 770);
      ctx.moveTo(W - 170, 412); ctx.quadraticCurveTo(W - 148, 600, W - 185, 815);
      ctx.stroke();

      // GENUINELY CROUCHED & CURLED COATLESS HANNAH (knees drawn tight to chest on floorboards, hand clamping mouth!)
      const hx = 468, footY = 1135;
      ctx.save();
      ctx.translate(hx, footY);
      // Solid grounded contact shadow under shoes & tucked knees
      ctx.fillStyle = 'rgba(3,4,8,0.86)';
      ctx.beginPath(); ctx.ellipse(0, 10, 210, 36, 0, 0, Math.PI * 2); ctx.fill();

      // Back curled torso in coatless dark charcoal ribbed turtleneck jumper
      ctx.fillStyle = '#1e2430'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-115, -245);
      ctx.quadraticCurveTo(-20, -295, 118, -242);
      ctx.bezierCurveTo(170, -175, 178, -58, 128, -8);
      ctx.lineTo(-125, -8);
      ctx.bezierCurveTo(-176, -64, -172, -178, -115, -245);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(148,163,184,0.16)'; ctx.lineWidth = 2.4;
      for (let rx = -90; rx <= 90; rx += 18) {
        ctx.beginPath(); ctx.moveTo(rx, -255); ctx.lineTo(rx * 1.1, -60); ctx.stroke();
      }

      // Bent knees pulled tightly UP in front of chest (dark denim jeans + grounded trainers!)
      for (const side of [-1, 1]) {
        ctx.fillStyle = side < 0 ? '#162033' : '#1c2940'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4.8;
        ctx.beginPath();
        ctx.moveTo(side * 124, -16);
        ctx.bezierCurveTo(side * 168, -95, side * 155, -212, side * 86, -222);
        ctx.quadraticCurveTo(side * 22, -220, side * 12, -142);
        ctx.lineTo(side * 24, -16);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // Grounded laced sneaker pressed flat on oak floor
        ctx.fillStyle = '#1e293b';
        ctx.beginPath(); ctx.roundRect(side * 68 - 44, -22, 88, 30, 10); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(side * 68 - 45, 2, 90, 9); ctx.strokeRect(side * 68 - 45, 2, 90, 9);
      }

      // Left arm hugging knees tight + right arm bent sharply up pressing hand over mouth!
      ctx.fillStyle = '#252b38'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4.6;
      ctx.beginPath();
      ctx.moveTo(-140, -182); ctx.quadraticCurveTo(-165, -92, -62, -98);
      ctx.lineTo(72, -112); ctx.lineTo(68, -150); ctx.lineTo(-92, -148);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Head tucked tightly above knees with crimson under-glow rim light
      ctx.save();
      ctx.translate(0, -285); ctx.scale(0.86, 0.86);
      drawHannahHead(ctx, {
        view: 'front', terror: true, t,
        rimColor: 'rgba(239,68,68,0.68)', catchlight: '#fca5a5'
      });
      ctx.restore();

      // Raised bent forearm + 5-fingered bare hand clamping over mouth
      ctx.fillStyle = '#272e3c'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4.4;
      ctx.beginPath();
      ctx.moveTo(132, -172); ctx.quadraticCurveTo(154, -222, 26, -246);
      ctx.lineTo(8, -282); ctx.quadraticCurveTo(118, -264, 158, -198);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      drawArticulatedHand5(ctx, 4, -278, 0.56, { rot: -0.78, flipX: true, extendArm: false });
      ctx.restore();
      return;
    }

    // VARIANT A: Moody Spotlight Macro on Empty Brass Hook #6 + Grounded Acrylic Stand "ITEMS: 4" (t=35)!
    if (pose === 'missing_hook_cu') {
      const wallG = ctx.createLinearGradient(0, 0, 0, H);
      wallG.addColorStop(0, '#140f0c');
      wallG.addColorStop(0.55, '#271e17');
      wallG.addColorStop(1, '#100c09');
      ctx.fillStyle = wallG;
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(7,5,4,0.58)'; ctx.lineWidth = 4;
      for (let vx = 90; vx < W; vx += 140) { ctx.beginPath(); ctx.moveTo(vx, 0); ctx.lineTo(vx, 1140); ctx.stroke(); }

      // Dramatic overhead booth spotlight beam isolating the EMPTY Hook #6 (no cartoonish '?'!)
      const spotG = ctx.createRadialGradient(305, 555, 24, 305, 555, 310);
      spotG.addColorStop(0, 'rgba(250,204,21,0.24)');
      spotG.addColorStop(0.55, 'rgba(239,68,68,0.08)');
      spotG.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = spotG;
      ctx.fillRect(0, 180, W, 860);

      drawOakParquetFloor(ctx, 1140, 'rgba(239,68,68,0.16)', 0.16);
      ctx.fillStyle = '#120d0a'; ctx.fillRect(0, 1114, W, 30);

      // Grounded Oak Bench + Acrylic Stand holding "ITEMS: 4" cleanly above captions!
      ctx.fillStyle = '#4e3521'; ctx.strokeStyle = '#050403'; ctx.lineWidth = 5;
      ctx.fillRect(435, 895, 580, 44); ctx.strokeRect(435, 895, 580, 44);
      ctx.fillStyle = '#291b11';
      ctx.fillRect(480, 939, 42, 310); ctx.strokeRect(480, 939, 42, 310);
      ctx.fillRect(920, 939, 42, 310); ctx.strokeRect(920, 939, 42, 310);

      drawBrassHook6(ctx, 305, 555, 1.56, false, true);
      drawGarmentTagStand(ctx, 725, 848, itemsCount, true, 1.44);
      return;
    }

    // VARIANT B: Startled Recoil Pose Away From Outside Knock on Grounded Full-Height Louvered Door (t=15)!
    if (pose === 'ear_to_door') {
      const bg = ctx.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, '#130e0b');
      bg.addColorStop(0.55, '#201711');
      bg.addColorStop(1, '#0b0908');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Full-height grounded oak louvered booth door extending cleanly to H (ZERO mid-air cutoff!)
      ctx.fillStyle = '#2a1e15'; ctx.strokeStyle = '#060504'; ctx.lineWidth = 5;
      ctx.fillRect(0, 0, 390, H); ctx.strokeRect(0, 0, 390, H);
      for (let sy = 140; sy < H - 40; sy += 42) {
        ctx.fillStyle = '#110b08'; ctx.fillRect(42, sy, 312, 14);
        ctx.fillStyle = 'rgba(251,191,36,0.22)'; ctx.fillRect(42, sy + 14, 312, 4);
      }

      // Exterior knock ripples isolated cleanly on the wooden louvered door!
      for (let k = 0; k < 3; k++) {
        const kr = 42 + ((t * 115 + k * 55) % 160);
        ctx.strokeStyle = `rgba(250,204,21,${Math.max(0, 1 - (kr - 42) / 160) * 0.58})`;
        ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.arc(365, 580, kr, -0.85, 0.85); ctx.stroke();
      }

      // Hannah recoiling sharply to the right with hand pulled back at collarbone & torso extending past H=1920!
      drawHannahBust(ctx, 725, 765, 1.24, {
        view: 'over_shoulder_left',
        handNearCollar: true,
        extendBottom: true,
        t,
        rimColor: 'rgba(251,191,36,0.58)',
        catchlight: '#fef08a'
      });
      return;
    }

    // VARIANT C: Tight Front Close-Up Holding Breath — Torso Extends Past H=1920, Head Between ECG & Captions!
    if (pose === 'hand_over_mouth') {
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#0a0d14');
      bg.addColorStop(0.5, '#191412');
      bg.addColorStop(1, '#07090e');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(6,5,4,0.65)'; ctx.lineWidth = 4;
      for (let vx = 110; vx < W; vx += 120) { ctx.beginPath(); ctx.moveTo(vx, 0); ctx.lineTo(vx, H); ctx.stroke(); }

      drawHannahBust(ctx, W * 0.5, 925, 1.04, {
        view: 'front',
        handToMouth: true,
        extendBottom: true,
        t,
        rimColor: 'rgba(239,68,68,0.50)',
        catchlight: '#fca5a5'
      });
      return;
    }

    // VARIANT D: Dramatic Low-to-High Close-Up Looking UP at Blinking Red Ceiling PIR Sensor (t=8.4)!
    if (pose === 'sensor_look_up') {
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#100a0c');
      bg.addColorStop(0.42, '#241915');
      bg.addColorStop(1, '#0b090a');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      const pirX = 760, pirY = 485;
      ctx.fillStyle = '#0c0b0e';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W, 450); ctx.lineTo(0, 540); ctx.closePath(); ctx.fill();

      const coneG = ctx.createLinearGradient(pirX, pirY + 20, 320, 1250);
      coneG.addColorStop(0, `rgba(239,68,68,${0.36 * blink})`);
      coneG.addColorStop(1, 'rgba(239,68,68,0)');
      ctx.fillStyle = coneG;
      ctx.beginPath();
      ctx.moveTo(pirX - 14, pirY + 18); ctx.lineTo(pirX + 14, pirY + 18);
      ctx.lineTo(W, 1340); ctx.lineTo(120, 1280);
      ctx.closePath(); ctx.fill();

      ctx.fillStyle = '#1e2430'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.roundRect(pirX - 58, pirY - 30, 116, 60, 14); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#334155';
      ctx.beginPath(); ctx.arc(pirX, pirY + 4, 21, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = `rgba(239,68,68,${0.55 + blink * 0.45})`;
      ctx.beginPath(); ctx.arc(pirX, pirY + 4, 10, 0, Math.PI * 2); ctx.fill();

      drawHannahBust(ctx, 415, 855, 1.24, {
        view: 'look_up',
        extendBottom: true,
        t,
        rimColor: 'rgba(239,68,68,0.58)',
        catchlight: '#fca5a5'
      });
      return;
    }

    // VARIANT E (Opening Hook t=1.8): Grounded Wide 2.5D Fitting Room 6 With Adult-Proportioned Hannah Seated on Bench!
    const wallG = ctx.createLinearGradient(0, 160, 0, 1120);
    wallG.addColorStop(0, '#191310');
    wallG.addColorStop(0.45, '#2b211a');
    wallG.addColorStop(1, '#1a130f');
    ctx.fillStyle = wallG;
    ctx.fillRect(0, 0, W, 1120);

    ctx.fillStyle = '#1d1510';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(148, 175); ctx.lineTo(148, 1120); ctx.lineTo(0, 1310); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(W - 148, 175); ctx.lineTo(W - 148, 1120); ctx.lineTo(W, 1310); ctx.closePath(); ctx.fill();

    ctx.strokeStyle = 'rgba(7,5,4,0.62)'; ctx.lineWidth = 3;
    for (let vx = 180; vx <= W - 180; vx += 110) {
      ctx.beginPath(); ctx.moveTo(vx, 175); ctx.lineTo(vx, 1115); ctx.stroke();
    }
    ctx.strokeStyle = '#090706'; ctx.lineWidth = 5;
    ctx.strokeRect(148, 175, W - 296, 940);

    ctx.fillStyle = '#0d0b0c';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W - 148, 175); ctx.lineTo(148, 175); ctx.closePath(); ctx.fill();

    const pirX = 765, pirY = 148;
    ctx.fillStyle = '#1e2430'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(pirX - 42, pirY - 22, 84, 44, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#334155';
    ctx.beginPath(); ctx.arc(pirX, pirY + 4, 15, 0, Math.PI * 2); ctx.fill();
    if (pirArmed) {
      ctx.fillStyle = `rgba(239,68,68,${0.45 + blink * 0.55})`;
      ctx.beginPath(); ctx.arc(pirX, pirY + 4, 7, 0, Math.PI * 2); ctx.fill();
      const coneG = ctx.createLinearGradient(pirX, pirY + 18, pirX - 180, 900);
      coneG.addColorStop(0, `rgba(239,68,68,${0.26 * blink})`);
      coneG.addColorStop(1, 'rgba(239,68,68,0)');
      ctx.fillStyle = coneG;
      ctx.beginPath();
      ctx.moveTo(pirX - 8, pirY + 16); ctx.lineTo(pirX + 8, pirY + 16);
      ctx.lineTo(pirX + 180, 900); ctx.lineTo(pirX - 420, 900);
      ctx.closePath(); ctx.fill();
    }

    drawOakParquetFloor(ctx, 1120, 'rgba(245,158,11,0.20)', 0.20);
    ctx.fillStyle = '#120d0a'; ctx.strokeStyle = '#050403'; ctx.lineWidth = 4;
    ctx.fillRect(148, 1094, W - 296, 30); ctx.strokeRect(148, 1094, W - 296, 30);

    // Left Wall Brass Hook #6 + Burgundy Coat (~160cm realistic height!)
    drawBrassHook6(ctx, 250, 455, 0.90, coatOnHook, !coatOnHook);

    // Grounded ~45cm Oak Fitting Bench spanning right-center (y = 975..1210)
    const bx = 420, by = 985, bw = 490, bh = 36;
    ctx.fillStyle = 'rgba(4,4,6,0.74)';
    ctx.beginPath(); ctx.ellipse(bx + bw * 0.5, 1222, 260, 28, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1c140e'; ctx.strokeStyle = '#050403'; ctx.lineWidth = 4;
    ctx.fillRect(bx + 24, by + bh, 26, 200); ctx.strokeRect(bx + 24, by + bh, 26, 200);
    ctx.fillRect(bx + bw - 50, by + bh, 26, 200); ctx.strokeRect(bx + bw - 50, by + bh, 26, 200);
    ctx.fillStyle = '#5c4028';
    ctx.beginPath();
    ctx.moveTo(bx - 14, by); ctx.lineTo(bx + bw + 8, by);
    ctx.lineTo(bx + bw - 10, by - 38); ctx.lineTo(bx + 12, by - 38);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#3d291a';
    ctx.fillRect(bx - 14, by, bw + 22, bh); ctx.strokeRect(bx - 14, by, bw + 22, bh);

    const isEmptyFinale = pose === 'empty_booth_finale';
    if (isEmptyFinale) {
      // Dramatic overhead booth emergency strip light (visual bookend to Ep 1!) + downlight cone for crisp cinematic chiaroscuro!
      const stripGlow = ctx.createRadialGradient(540, 215, 25, 540, 560, 580);
      stripGlow.addColorStop(0, 'rgba(254,240,138,0.42)');
      stripGlow.addColorStop(0.45, 'rgba(245,158,11,0.18)');
      stripGlow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = stripGlow;
      ctx.fillRect(148, 175, W - 296, 1140);
      ctx.fillStyle = '#0f172a'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4;
      ctx.fillRect(290, 184, 500, 24); ctx.strokeRect(290, 184, 500, 24);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(306, 190, 468, 12);

      // Crisp oak bench top highlight & burgundy coat rim accent under spotlight
      ctx.strokeStyle = 'rgba(253,224,71,0.44)'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(bx + 14, by - 36); ctx.lineTo(bx + bw - 12, by - 36); ctx.stroke();

      // Wall-mounted glowing digital store occupancy counter mounted cleanly on booth back wall (x:345..765, y:365..475 — leaving bench chillingly bare!)
      const ledX = 555, ledY = 420;
      const ledGlow = ctx.createRadialGradient(ledX, ledY, 22, ledX, ledY, 310);
      ledGlow.addColorStop(0, `rgba(239,68,68,${0.48 + blink * 0.28})`);
      ledGlow.addColorStop(1, 'rgba(239,68,68,0)');
      ctx.fillStyle = ledGlow; ctx.fillRect(ledX - 310, ledY - 160, 620, 320);

      ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#64748b'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect(ledX - 198, ledY - 54, 396, 112, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#060a12'; ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.roundRect(ledX - 182, ledY - 38, 364, 80, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#cbd5e1'; ctx.font = '800 18px Consolas, monospace'; ctx.textAlign = 'center';
      ctx.fillText('ALDER & FINCH · FLOOR STATUS', ledX, ledY - 14);
      ctx.fillStyle = '#ff4d4d'; ctx.font = '900 38px Consolas, monospace';
      ctx.fillText('CUSTOMERS: 0', ledX, ledY + 28);
    } else {
      drawGarmentTagStand(ctx, bx + bw - 95, by - 46, itemsCount, false, 0.94);
      // Adult-Proportioned Hannah Seated Tensley on Oak Bench (head cleanly at y=690 ABOVE captions, trainers on floor!)
      drawHannahSeated(ctx, 560, 985, 1.34, {
        t,
        rimColor: pirArmed ? 'rgba(239,68,68,0.48)' : 'rgba(251,191,36,0.40)',
        catchlight: '#fde68a'
      });
    }
  }

  // ---- SCENE 2: fitting_threeway_mirror ----
  // Grounded 3-Way Brass Mirror: Opaque Tailored Suit Intruder, Airtight Coat Continuity & Zero Caption Overlap!
  function drawFittingThreewayMirror(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const coatOnHook = props.coatOnHook !== false;
    const coatOnDoor = !!props.coatOnDoor;
    const itemsCount = Number(props.itemsCount) || 3;
    const doorCrack = clamp(Number(props.doorCrack) || 0, 0, 1);
    const latchVacant = !!props.latchVacant;
    const alarmGlow = !!props.alarmGlow;
    const highlightHook = !!props.highlightHook;
    const intruderSilhouette = !!props.intruderSilhouette;
    const intruderClose = !!props.intruderClose;

    ctx.fillStyle = '#15100d';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#0d0a08';
    ctx.fillRect(0, 0, W, 230);

    const mTop = 235, mBot = 1315, mH = mBot - mTop;
    const panels = [
      { id: 'left',   x: 42,  w: 230 },
      { id: 'center', x: 294, w: 492 },
      { id: 'right',  x: 808, w: 230 }
    ];

    for (const pan of panels) {
      ctx.save();
      ctx.fillStyle = '#854d0e';
      ctx.strokeStyle = '#05060b'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.roundRect(pan.x - 10, mTop - 10, pan.w + 20, mH + 20, 8); ctx.fill(); ctx.stroke();

      ctx.beginPath(); ctx.rect(pan.x, mTop, pan.w, mH); ctx.clip();

      const mg = ctx.createLinearGradient(pan.x, mTop, pan.x, mBot);
      mg.addColorStop(0, alarmGlow ? '#331118' : '#1b1d24');
      mg.addColorStop(0.5, alarmGlow ? '#220d14' : '#151820');
      mg.addColorStop(1, '#0b0d12');
      ctx.fillStyle = mg;
      ctx.fillRect(pan.x, mTop, pan.w, mH);

      if (pan.id === 'left') {
        ctx.fillStyle = '#251c16';
        ctx.fillRect(pan.x, mTop + 40, pan.w, mH - 250);
        ctx.fillStyle = '#17110d';
        ctx.fillRect(pan.x, mBot - 210, pan.w, 210);
        ctx.fillStyle = '#0f0b09';
        ctx.fillRect(pan.x, mBot - 222, pan.w, 16);

        drawBrassHook6(ctx, pan.x + pan.w * 0.52, mTop + 260, 0.84, coatOnHook, highlightHook);

        const rby = mTop + 748;
        ctx.fillStyle = '#1e150e'; ctx.strokeStyle = '#050403'; ctx.lineWidth = 3.5;
        ctx.fillRect(pan.x + 28, rby + 22, 22, 175); ctx.strokeRect(pan.x + 28, rby + 22, 22, 175);
        ctx.fillRect(pan.x + pan.w - 44, rby + 22, 22, 175); ctx.strokeRect(pan.x + pan.w - 44, rby + 22, 22, 175);
        ctx.fillStyle = '#5c4028';
        ctx.beginPath();
        ctx.moveTo(pan.x + 10, rby); ctx.lineTo(pan.x + pan.w - 8, rby);
        ctx.lineTo(pan.x + pan.w - 18, rby - 28); ctx.lineTo(pan.x + 24, rby - 28);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#3d291a';
        ctx.fillRect(pan.x + 10, rby, pan.w - 18, 24); ctx.strokeRect(pan.x + 10, rby, pan.w - 18, 24);
        drawGarmentTagStand(ctx, pan.x + pan.w * 0.52, rby - 34, itemsCount, highlightHook || itemsCount >= 4, 0.86);
      } else if (pan.id === 'center') {
        // 1. Back booth doorway opening & crimson corridor backlight
        ctx.fillStyle = '#221a15';
        ctx.fillRect(pan.x + 56, mTop + 65, pan.w - 112, mH - 165);
        ctx.strokeStyle = '#090706'; ctx.lineWidth = 4;
        ctx.strokeRect(pan.x + 56, mTop + 65, pan.w - 112, mH - 165);

        const openPx = doorCrack * 220;
        if (doorCrack > 0.02) {
          const gapG = ctx.createLinearGradient(pan.x + 56, mTop + 65, pan.x + 56 + openPx + 30, mTop + 65);
          gapG.addColorStop(0, '#ef4444');
          gapG.addColorStop(0.55, '#991b1b');
          gapG.addColorStop(1, '#1a090d');
          ctx.fillStyle = gapG;
          ctx.fillRect(pan.x + 56, mTop + 65, openPx + 30, mH - 165);
        }

        // 2. Wooden louvered booth door leaf swinging inward (drawn BEFORE Floorwalker so he is 100% SOLID OPAQUE!)
        ctx.fillStyle = '#2d2119'; ctx.strokeStyle = '#070605'; ctx.lineWidth = 4;
        ctx.fillRect(pan.x + 56 + openPx, mTop + 65, Math.max(40, pan.w - 112 - openPx * 0.45), mH - 185);
        ctx.strokeRect(pan.x + 56 + openPx, mTop + 65, Math.max(40, pan.w - 112 - openPx * 0.45), mH - 185);
        ctx.strokeStyle = 'rgba(8,6,4,0.65)'; ctx.lineWidth = 3;
        for (let sy = mTop + 125; sy < mBot - 210; sy += 28) {
          ctx.beginPath();
          ctx.moveTo(pan.x + 76 + openPx, sy);
          ctx.lineTo(pan.x + pan.w - 76, sy);
          ctx.stroke();
        }
        // Continuity: Burgundy coat draped over the swinging door edge after Beat 15!
        if (coatOnDoor) {
          drawBurgundyCoat(ctx, pan.x + 115 + openPx, mTop + 130, 0.72);
        }

        // 3. SOLID OPAQUE FLOORWALKER stepping inside open doorway (tailored navy suit + crisp white shirt & tie!)
        if (doorCrack > 0.02 && (intruderSilhouette || intruderClose)) {
          const fw = getFloorwalkerOrFallback(beat, clip);
          if (intruderClose) {
            const fx = pan.x + 178, fy = mTop + 435;
            // Broad looming adult dark-navy suit shoulders (~1.6x wider than head — ZERO bobblehead!)
            ctx.fillStyle = '#111827'; ctx.strokeStyle = '#04060b'; ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.moveTo(fx - 196, mBot);
            ctx.lineTo(fx - 188, fy + 142);
            ctx.quadraticCurveTo(fx - 166, fy + 74, fx - 54, fy + 62);
            ctx.lineTo(fx + 54, fy + 62);
            ctx.quadraticCurveTo(fx + 166, fy + 74, fx + 188, fy + 142);
            ctx.lineTo(fx + 196, mBot);
            ctx.closePath(); ctx.fill(); ctx.stroke();

            // Crisp White Dress Shirt V-neck + Dark Silk Tie + Tailored Jacket Lapels!
            ctx.fillStyle = '#e2e8f0';
            ctx.beginPath(); ctx.moveTo(fx - 40, fy + 64); ctx.lineTo(fx, fy + 235); ctx.lineTo(fx + 40, fy + 64); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#090d16';
            ctx.beginPath(); ctx.moveTo(fx - 12, fy + 86); ctx.lineTo(fx + 12, fy + 86); ctx.lineTo(fx + 16, fy + 225); ctx.lineTo(fx, fy + 250); ctx.lineTo(fx - 16, fy + 225); ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#1e293b';
            ctx.beginPath(); ctx.moveTo(fx - 42, fy + 64); ctx.lineTo(fx - 92, fy + 132); ctx.lineTo(fx - 56, fy + 162); ctx.lineTo(fx, fy + 235); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(fx + 42, fy + 64); ctx.lineTo(fx + 92, fy + 132); ctx.lineTo(fx + 56, fy + 162); ctx.lineTo(fx, fy + 235); ctx.closePath(); ctx.fill(); ctx.stroke();

            // Realistic adult head scale (0.82 vs broad 390px suit shoulders!)
            const fwHeadOnly = Object.assign({}, fw, { appearance: Object.assign({}, fw.appearance, { hairStyle: 'bald' }) });
            global.HorrorCharacters.drawCharacterRig(ctx, fwHeadOnly, {
              x: fx, y: fy - 12, scale: 0.82, t, macroFace: true, expressionOverride: 'grin'
            });
          } else {
            // Crisp angular tailored-suit backlit silhouette (clean white collar glint, zero stray dots!)
            const sx = pan.x + 150, sy = mTop + 365;
            ctx.fillStyle = '#090d16'; ctx.strokeStyle = 'rgba(239,68,68,0.72)'; ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(sx - 104, mBot);
            ctx.lineTo(sx - 98, sy + 72);
            ctx.lineTo(sx - 76, sy + 20);
            ctx.lineTo(sx - 28, sy + 4);
            ctx.lineTo(sx + 28, sy + 4);
            ctx.lineTo(sx + 76, sy + 20);
            ctx.lineTo(sx + 98, sy + 72);
            ctx.lineTo(sx + 104, mBot);
            ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = 'rgba(226,232,240,0.55)';
            ctx.beginPath(); ctx.moveTo(sx - 18, sy + 6); ctx.lineTo(sx, sy + 52); ctx.lineTo(sx + 18, sy + 6); ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#090d16';
            ctx.beginPath();
            ctx.moveTo(sx, sy - 118);
            ctx.bezierCurveTo(sx + 38, sy - 118, sx + 42, sy - 64, sx + 32, sy - 22);
            ctx.lineTo(sx, sy - 4); ctx.lineTo(sx - 32, sy - 22);
            ctx.bezierCurveTo(sx - 42, sy - 64, sx - 38, sy - 118, sx, sy - 118);
            ctx.closePath(); ctx.fill(); ctx.stroke();
          }
        }

        // 4. 100% SOLID OPAQUE HANNAH REFLECTION (terror reaction on intruderClose, extending cleanly to mBot!)
        ctx.save();
        ctx.globalAlpha = 1.0;
        drawHannahBust(ctx, pan.x + pan.w * (doorCrack > 0.1 ? 0.72 : 0.52), mTop + 605, 0.96, {
          view: doorCrack > 0.1 ? 'three_quarter' : 'front',
          handToMouth: doorCrack > 0.1 || !coatOnHook,
          terror: intruderClose,
          extendBottom: true,
          t,
          rimColor: alarmGlow ? 'rgba(239,68,68,0.58)' : 'rgba(253,224,71,0.42)',
          catchlight: alarmGlow ? '#fca5a5' : '#fef08a'
        });
        ctx.restore();
      } else {
        ctx.fillStyle = '#2b2018';
        ctx.fillRect(pan.x + 10, mTop + 60, pan.w - 20, mH - 160);
        ctx.strokeStyle = 'rgba(8,6,4,0.68)'; ctx.lineWidth = 3;
        for (let sy = mTop + 110; sy < mBot - 210; sy += 26) {
          ctx.beginPath(); ctx.moveTo(pan.x + 22, sy); ctx.lineTo(pan.x + pan.w - 22, sy); ctx.stroke();
        }
        const lx = pan.x + pan.w * 0.5, ly = mTop + 470;
        ctx.fillStyle = '#b45309'; ctx.strokeStyle = '#06070c'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(lx, ly, 44, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = latchVacant ? '#16a34a' : '#dc2626';
        ctx.beginPath(); ctx.roundRect(lx - 36, ly - 16, 72, 32, 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.font = '900 13px Consolas, monospace'; ctx.textAlign = 'center';
        ctx.fillText(latchVacant ? 'VACANT' : 'OCCUPIED', lx, ly + 5);
      }

      ctx.fillStyle = 'rgba(226,238,255,0.06)';
      ctx.beginPath();
      ctx.moveTo(pan.x + pan.w * 0.12, mTop); ctx.lineTo(pan.x + pan.w * 0.34, mTop);
      ctx.lineTo(pan.x + pan.w * 0.04, mBot); ctx.lineTo(pan.x - pan.w * 0.14, mBot);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    for (const tx of [283, 797]) {
      const tubeG = ctx.createRadialGradient(tx, mTop + mH * 0.5, 6, tx, mTop + mH * 0.5, 95);
      tubeG.addColorStop(0, alarmGlow ? 'rgba(239,68,68,0.44)' : 'rgba(253,224,71,0.34)');
      tubeG.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = tubeG;
      ctx.fillRect(tx - 95, mTop, 190, mH);
      ctx.fillStyle = alarmGlow ? '#fecaca' : '#fef9c3';
      ctx.strokeStyle = '#070910'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(tx - 8, mTop + 24, 16, mH - 48, 8); ctx.fill(); ctx.stroke();
    }

    const ledgeG = ctx.createLinearGradient(0, 1320, 0, H);
    ledgeG.addColorStop(0, '#3e2b1d');
    ledgeG.addColorStop(0.06, '#261a12');
    ledgeG.addColorStop(0.45, '#160f0b');
    ledgeG.addColorStop(1, '#090706');
    ctx.fillStyle = ledgeG;
    ctx.fillRect(0, 1320, W, H - 1320);
    ctx.strokeStyle = '#050403'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(0, 1320); ctx.lineTo(W, 1320); ctx.stroke();
    ctx.strokeStyle = 'rgba(7,5,4,0.75)'; ctx.lineWidth = 4;
    for (const dx of [75, 560]) {
      ctx.strokeRect(dx, 1410, 445, 220);
      ctx.fillStyle = '#92400e';
      ctx.beginPath(); ctx.roundRect(dx + 165, 1495, 115, 22, 8); ctx.fill(); ctx.stroke();
    }
  }

  // ---- SCENE 3: fitting_door_gap ----
  // CONTINUOUS 1-Point Perspective Floor Plane (ZERO horizontal cliff!) + Tight Low Door Framing!
  function drawFittingDoorGap(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const railProgress = clamp(Number(props.railProgress) || 0, 0, 1);
    const showShoes = !!props.showShoes;
    const shoesSide = !!props.shoesSide;
    const shoesFacing = !!props.shoesFacing;
    const faceReveal = props.faceReveal || 'none';
    const glovedFingers = !!props.glovedFingers;
    const redLamp = !!props.redLamp;
    const lungeClose = !!props.lungeClose;

    const isDeskKick = props.mode === 'desk_kickplate';
    // Tight realistic 11-inch gap bottom edge (worm's-eye closer framing on desk_kickplate filling y:480..1035!)
    const doorBottomY = faceReveal !== 'none' ? 655 : (isDeskKick ? 505 : 565);
    const corridorBackY = doorBottomY + (isDeskKick ? 95 : 75);

    // 1. CONTINUOUS OAK PARQUET FLOOR FROM CORRIDOR BACK WALL STRAIGHT DOWN TO BOTTOM OF FRAME (ZERO CLIFF!)
    ctx.fillStyle = redLamp ? '#26080d' : '#19120c';
    ctx.fillRect(0, doorBottomY, W, corridorBackY - doorBottomY);
    drawOakParquetFloor(ctx, corridorBackY, redLamp ? 'rgba(239,68,68,0.44)' : 'rgba(251,191,36,0.38)', 0.42, 0.30);

    // Opposite corridor baseboard strip cleanly separating back wall from oak parquet floor
    ctx.fillStyle = '#0e0a08';
    ctx.fillRect(0, corridorBackY - 14, W, 16);
    ctx.strokeStyle = '#050403'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, corridorBackY); ctx.lineTo(W, corridorBackY); ctx.stroke();

    // Soft feathered corridor light spill framed by left/right booth door jambs!
    const spillG = ctx.createLinearGradient(0, doorBottomY, 0, H - 120);
    spillG.addColorStop(0, redLamp ? 'rgba(239,68,68,0.48)' : 'rgba(251,191,36,0.42)');
    spillG.addColorStop(0.48, redLamp ? 'rgba(239,68,68,0.16)' : 'rgba(251,191,36,0.12)');
    spillG.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = spillG;
    ctx.beginPath();
    ctx.moveTo(96, doorBottomY); ctx.lineTo(W - 96, doorBottomY);
    ctx.lineTo(W + 60, H); ctx.lineTo(-60, H);
    ctx.closePath(); ctx.fill();

    // 2. FLOORWALKER LEGS & BROGUES DRAWN *BEHIND* ROLLING CLOTHES RAIL (Proper 2.5D Z-order, ZERO bar overlap!)
    const walkP = isDeskKick ? easeOutCubic(clamp(p / 0.72, 0, 1)) : 1;
    if (showShoes && faceReveal === 'none') {
      const sx = isDeskKick ? lerp(175, 295, walkP) : (shoesSide ? 295 : 540);
      const sy = isDeskKick ? 965 : 855; // worm's-eye closer foreground shoes on desk_kickplate!
      ctx.fillStyle = 'rgba(4,4,6,0.82)';
      ctx.beginPath(); ctx.ellipse(sx, sy + 32, isDeskKick ? 175 : 152, isDeskKick ? 30 : 24, 0, 0, Math.PI * 2); ctx.fill();

      for (const side of [-1, 1]) {
        const stride = isDeskKick ? Math.sin(p * Math.PI * 4) * (1 - walkP) * 26 * side : 0;
        const stepLift = isDeskKick ? Math.max(0, Math.sin(p * Math.PI * 4 + (side < 0 ? 0 : Math.PI)) * (1 - walkP) * 18) : 0;
        const staggerY = isDeskKick ? (side < 0 ? -14 : 16) : 0;
        const fx = sx + side * (shoesSide ? 54 : (isDeskKick ? 76 : 74)) + stride;
        const fyFoot = sy + staggerY - stepLift;
        const legW = isDeskKick ? 46 : 38;
        ctx.fillStyle = '#151b28'; ctx.strokeStyle = '#04060b'; ctx.lineWidth = 4.8;
        ctx.beginPath();
        ctx.moveTo(fx - legW, doorBottomY - 10);
        ctx.lineTo(fx + legW, doorBottomY - 10);
        ctx.quadraticCurveTo(fx + legW * 0.85, fyFoot - 70, fx + legW * 0.76, fyFoot + 2);
        ctx.lineTo(fx - legW * 0.76, fyFoot + 2);
        ctx.quadraticCurveTo(fx - legW * 0.85, fyFoot - 70, fx - legW, doorBottomY - 10);
        ctx.closePath(); ctx.fill(); ctx.stroke();

        // Tailored trouser crease & cuff fold
        ctx.strokeStyle = 'rgba(148,163,184,0.24)'; ctx.lineWidth = 2.8;
        ctx.beginPath(); ctx.moveTo(fx, doorBottomY); ctx.lineTo(fx, fyFoot - 4); ctx.stroke();

        const shoeS = isDeskKick ? 1.18 : 1.0;
        ctx.fillStyle = '#090b10'; ctx.strokeStyle = '#030408'; ctx.lineWidth = 4.2;
        ctx.beginPath();
        if (shoesFacing) {
          ctx.moveTo(fx - 30 * shoeS, fyFoot - 8); ctx.lineTo(fx + 30 * shoeS, fyFoot - 8);
          ctx.bezierCurveTo(fx + 38 * shoeS, fyFoot + 20 * shoeS, fx + 32 * shoeS, fyFoot + 46 * shoeS, fx, fyFoot + 48 * shoeS);
          ctx.bezierCurveTo(fx - 32 * shoeS, fyFoot + 46 * shoeS, fx - 38 * shoeS, fyFoot + 20 * shoeS, fx - 30 * shoeS, fyFoot - 8);
        } else {
          ctx.moveTo(fx - 32, fyFoot - 10); ctx.lineTo(fx + 28, fyFoot - 6);
          ctx.quadraticCurveTo(fx + 86, fyFoot + 4, fx + 82, fyFoot + 26);
          ctx.lineTo(fx - 32, fyFoot + 26);
        }
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = 'rgba(241,245,249,0.42)'; ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(shoesFacing ? fx : fx + 54, fyFoot + 12, 15 * shoeS, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
      }
    }

    // 3. ROLLING CHROME CLOTHES RAIL DRAWN IN FRONT OF LEGS (cleanly separated from shoes on desk_kickplate!)
    if (railProgress > 0.05 && faceReveal === 'none') {
      const rx = isDeskKick ? lerp(515, 675, walkP) : (shoesFacing ? 730 : lerp(-120, W * 0.56, easeOutCubic(railProgress)));
      const ry = isDeskKick ? 988 : 876;
      const rw = isDeskKick ? 228 : 205;
      ctx.fillStyle = 'rgba(5,4,6,0.74)';
      ctx.beginPath(); ctx.ellipse(rx, ry + 42, rw + 25, 26, -0.02, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = '#cbd5e1'; ctx.strokeStyle = '#070910'; ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(rx - rw, ry + 4); ctx.lineTo(rx + rw, ry - 10);
      ctx.lineTo(rx + rw, ry + 6); ctx.lineTo(rx - rw, ry + 20);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      ctx.fillRect(rx - rw + 15, doorBottomY - 10, 16, ry - doorBottomY + 22); ctx.strokeRect(rx - rw + 15, doorBottomY - 10, 16, ry - doorBottomY + 22);
      ctx.fillRect(rx + rw - 31, doorBottomY - 10, 16, ry - doorBottomY + 6); ctx.strokeRect(rx + rw - 31, doorBottomY - 10, 16, ry - doorBottomY + 6);

      const wr = isDeskKick ? 26 : 21;
      for (const [wx, wy] of [[rx - rw + 22, ry + 34], [rx + rw - 22, ry + 20]]) {
        ctx.fillStyle = '#64748b'; ctx.fillRect(wx - 8, wy - 22, 16, 20); ctx.strokeRect(wx - 8, wy - 22, 16, 20);
        ctx.fillStyle = '#111827';
        ctx.beginPath(); ctx.arc(wx, wy, wr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath(); ctx.arc(wx, wy, 8, 0, Math.PI * 2); ctx.fill();
      }

      const sway = Math.sin(t * 5.2) * 6;
      const coatCols = isDeskKick
        ? ['#1e293b', '#27272a', '#1f2937', '#292524', '#1c2434', '#991b1b']
        : ['#1e293b', '#3b1c22', '#292524', '#7f1d1d', '#1c2434'];
      const nCoats = coatCols.length;
      for (let idx = 0; idx < nCoats; idx++) {
        const u = idx - (nCoats - 1) * 0.5;
        const cx = rx + u * (isDeskKick ? 64 : 66) + sway;
        const ch = (isDeskKick ? 295 : 190) + (idx % 2) * 28;
        const cw = isDeskKick ? 36 : 28;
        ctx.fillStyle = coatCols[idx]; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cx - cw * 0.85, doorBottomY - 10); ctx.lineTo(cx + cw * 0.85, doorBottomY - 10);
        ctx.quadraticCurveTo(cx + cw * 1.15, doorBottomY + ch * 0.5, cx + cw, doorBottomY + ch);
        ctx.quadraticCurveTo(cx, doorBottomY + ch + 18, cx - cw, doorBottomY + ch);
        ctx.quadraticCurveTo(cx - cw * 1.15, doorBottomY + ch * 0.5, cx - cw * 0.85, doorBottomY - 10);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // Draped fabric fold crease
        ctx.strokeStyle = 'rgba(4,5,10,0.48)'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(cx + 4, doorBottomY + 12); ctx.quadraticCurveTo(cx + 10, doorBottomY + ch * 0.5, cx + 2, doorBottomY + ch - 8); ctx.stroke();
        if (isDeskKick && idx === nCoats - 1) {
          // Rim highlight on Hannah's burgundy coat hem
          ctx.strokeStyle = 'rgba(254,240,138,0.52)'; ctx.lineWidth = 3.2;
          ctx.beginPath(); ctx.moveTo(cx - 22, doorBottomY + 25); ctx.lineTo(cx - 26, doorBottomY + ch - 18); ctx.stroke();
        }
      }
    }

    // 4. STALKER SLOW-REVEAL LYING FLAT *ON* THE CONTINUOUS OAK FLOORBOARDS LOOKING UNDER THE TIGHT GAP!
    if (faceReveal !== 'none') {
      const fw = getFloorwalkerOrFallback(beat, clip);
      const fwClean = Object.assign({}, fw, { appearance: Object.assign({}, fw.appearance, { hairStyle: 'bald' }) });
      const floorContactY = 935;

      // Deep contact shadow directly underneath his chin, shoulders & arms pressed against the oak planks!
      ctx.fillStyle = 'rgba(3,4,8,0.82)';
      ctx.beginPath(); ctx.ellipse(W * 0.5, floorContactY + 12, 365, 42, 0, 0, Math.PI * 2); ctx.fill();

      // Tailored navy suit shoulders pressed low on corridor floor behind head
      ctx.fillStyle = '#0e1524'; ctx.strokeStyle = '#04060b'; ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(150, floorContactY + 4);
      ctx.quadraticCurveTo(195, doorBottomY + 55, 395, doorBottomY + 42);
      ctx.lineTo(W - 395, doorBottomY + 42);
      ctx.quadraticCurveTo(W - 195, doorBottomY + 55, W - 150, floorContactY + 4);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Grounded flat-palmed white-gloved hands resting ON the continuous oak floorboards flanking his face!
      if (glovedFingers) {
        drawSculptedGlovedHand(ctx, 215, floorContactY - 22, 1.14, 'floor_palm', false);
        drawSculptedGlovedHand(ctx, W - 215, floorContactY - 22, 1.14, 'floor_palm', true);
      }

      // Face pressed right down onto the oak floorboards (eyes_only: door bottom tightly crops upper head; full_grin: chin rests on floor!)
      const fScale = lungeClose ? 1.38 : (faceReveal === 'eyes_only' ? 1.30 : 1.24);
      const fy = faceReveal === 'eyes_only'
        ? doorBottomY + 265 // tight eyes peering straight out from under the door shadow!
        : floorContactY - 82; // chin sits cleanly ON floorContactY=935 while door edge crops right above his brow!
      ctx.save();
      if (faceReveal === 'eyes_only') {
        // Mask lower half softly into floor shadow so only his bloodshot eyes lock onto Hannah!
        ctx.beginPath(); ctx.rect(0, doorBottomY, W, 245); ctx.clip();
      }
      global.HorrorCharacters.drawCharacterRig(ctx, fwClean, {
        x: W * 0.5, y: fy, scale: fScale, t, macroFace: true,
        expressionOverride: faceReveal === 'eyes_only' ? 'wide_eyed' : 'grin'
      });
      ctx.restore();

      // Hard dark door-bottom cast shadow falling across his upper brow & cheeks!
      const browSh = ctx.createLinearGradient(0, doorBottomY, 0, doorBottomY + 92);
      browSh.addColorStop(0, 'rgba(3,4,8,0.88)');
      browSh.addColorStop(0.55, 'rgba(3,4,8,0.34)');
      browSh.addColorStop(1, 'rgba(3,4,8,0)');
      ctx.fillStyle = browSh;
      ctx.fillRect(0, doorBottomY, W, 92);
    }

    // 5. HEAVY OAK LOUVERED FITTING-ROOM DOOR OR CASH-DESK TOE-KICK ABOVE GAP!
    if (props.mode === 'desk_kickplate') {
      const deskG = ctx.createLinearGradient(0, 0, 0, doorBottomY);
      deskG.addColorStop(0, '#120c09');
      deskG.addColorStop(0.7, '#221711');
      deskG.addColorStop(1, '#140d09');
      ctx.fillStyle = deskG;
      ctx.fillRect(0, 0, W, doorBottomY);

      // Recessed dark-oak counter paneling + brushed-brass retail kick-plate lip
      ctx.strokeStyle = '#060504'; ctx.lineWidth = 5;
      for (const px of [96, 405, 714]) {
        ctx.fillStyle = '#1b120d';
        ctx.fillRect(px, 60, 270, doorBottomY - 145);
        ctx.strokeRect(px, 60, 270, doorBottomY - 145);
      }
      ctx.fillStyle = '#120c09';
      ctx.fillRect(0, 0, 72, H); ctx.strokeRect(0, 0, 72, H);
      ctx.fillRect(W - 72, 0, 72, H); ctx.strokeRect(W - 72, 0, 72, H);

      const brassG = ctx.createLinearGradient(0, doorBottomY - 52, W, doorBottomY);
      brassG.addColorStop(0, '#78350f');
      brassG.addColorStop(0.5, '#b45309');
      brassG.addColorStop(1, '#78350f');
      ctx.fillStyle = brassG;
      ctx.fillRect(72, doorBottomY - 48, W - 144, 34); ctx.strokeRect(72, doorBottomY - 48, W - 144, 34);
      ctx.fillStyle = '#0c0806';
      ctx.fillRect(72, doorBottomY - 14, W - 144, 16);
      ctx.strokeStyle = redLamp ? 'rgba(239,68,68,0.52)' : 'rgba(251,191,36,0.42)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(72, doorBottomY); ctx.lineTo(W - 72, doorBottomY); ctx.stroke();
      return;
    }

    const doorG = ctx.createLinearGradient(0, 0, 0, doorBottomY);
    doorG.addColorStop(0, '#160f0b');
    doorG.addColorStop(0.65, '#2b1e16');
    doorG.addColorStop(1, '#1c130d');
    ctx.fillStyle = doorG;
    ctx.fillRect(0, 0, W, doorBottomY);

    // Side booth door jambs descending down to the floor (framing the light spill naturally!)
    ctx.fillStyle = '#18110c'; ctx.strokeStyle = '#060504'; ctx.lineWidth = 5;
    ctx.fillRect(0, 0, 98, H); ctx.strokeRect(0, 0, 98, H);
    ctx.fillRect(W - 98, 0, 98, H); ctx.strokeRect(W - 98, 0, 98, H);

    for (let sy = 36; sy < doorBottomY - 76; sy += 36) {
      ctx.fillStyle = '#110b08'; ctx.fillRect(108, sy, W - 216, 15);
      ctx.fillStyle = '#33241a'; ctx.fillRect(108, sy + 15, W - 216, 13);
    }

    ctx.fillStyle = '#2c221b'; ctx.strokeStyle = '#060504'; ctx.lineWidth = 5;
    ctx.fillRect(102, doorBottomY - 62, W - 204, 48); ctx.strokeRect(102, doorBottomY - 62, W - 204, 48);
    ctx.fillStyle = '#100b08';
    ctx.fillRect(96, doorBottomY - 16, W - 192, 18);
    ctx.strokeStyle = redLamp ? 'rgba(239,68,68,0.42)' : 'rgba(251,191,36,0.34)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(96, doorBottomY); ctx.lineTo(W - 96, doorBottomY); ctx.stroke();
  }

  // ---- SCENE 4: fitting_corridor_blueprint ----
  function drawFittingCorridorBlueprint(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const activeBooth = clamp(Number(props.activeBooth) || 1, 1, 6);
    const sensorSweep = !!props.sensorSweep;
    const callLight6 = !!props.callLight6;
    const retreating = !!props.retreating;
    const sprintBack = !!props.sprintBack;

    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, W, H);

    // Rich continuous architectural blueprint grid & faint lower telemetry scanlines (ZERO dead empty void!)
    ctx.strokeStyle = 'rgba(56,189,248,0.10)'; ctx.lineWidth = 1.6;
    for (let gx = 40; gx < W; gx += 54) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke(); }
    for (let gy = 40; gy < H; gy += 54) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(148,163,184,0.08)'; ctx.lineWidth = 2;
    ctx.strokeRect(56, 1280, W - 112, 540);
    ctx.setLineDash([14, 12]);
    ctx.beginPath(); ctx.moveTo(56, 1550); ctx.lineTo(W - 56, 1550); ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = callLight6 ? 'rgba(127,29,29,0.52)' : 'rgba(15,23,42,0.92)';
    ctx.strokeStyle = callLight6 ? '#ef4444' : 'rgba(148,163,184,0.42)';
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.roundRect(56, 286, W - 112, 90, 14); ctx.fill(); ctx.stroke();

    ctx.fillStyle = callLight6 ? '#fecaca' : '#f1f5f9';
    ctx.font = '900 28px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(callLight6 ? '⚠ BOOTH 06 CALL LAMP ACTIVE' : 'FITTING CORRIDOR · BOOTHS 01–06', W * 0.5, 342);

    const planX = 56, planY = 400, planW = W - 112, planH = 610;
    ctx.fillStyle = '#0b1220';
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(planX, planY, planW, planH, 16); ctx.fill(); ctx.stroke();

    const boothW = (planW - 36) / 6;
    const boothY = planY + 24;
    const boothH = 225;

    for (let i = 1; i <= 6; i++) {
      const bx = planX + 18 + (i - 1) * boothW;
      const isYou = i === 6;
      const isChecked = !retreating && i < activeBooth;
      const isCurrent = i === activeBooth;

      ctx.fillStyle = isYou
        ? (callLight6 ? 'rgba(239,68,68,0.28)' : 'rgba(56,189,248,0.18)')
        : (isCurrent ? 'rgba(250,204,21,0.22)' : (isChecked ? 'rgba(148,163,184,0.08)' : '#0f172a'));
      ctx.strokeStyle = isYou ? (callLight6 ? '#ef4444' : '#38bdf8') : (isCurrent ? '#facc15' : '#475569');
      ctx.lineWidth = isYou || isCurrent ? 4.5 : 2.5;
      ctx.fillRect(bx + 4, boothY, boothW - 8, boothH);
      ctx.strokeRect(bx + 4, boothY, boothW - 8, boothH);

      ctx.fillStyle = isYou ? '#ffffff' : (isCurrent ? '#fde047' : '#cbd5e1');
      ctx.font = '900 36px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`0${i}`, bx + boothW * 0.5, boothY + 62);

      if (isYou) {
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath(); ctx.arc(bx + boothW * 0.5, boothY + 132, 20, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e0f2fe'; ctx.font = '900 24px Consolas, monospace';
        ctx.fillText('YOU', bx + boothW * 0.5, boothY + 190);
        if (callLight6) {
          const pulseR = 26 + ((t * 75) % 88);
          ctx.strokeStyle = `rgba(239,68,68,${1 - (pulseR - 26) / 88})`;
          ctx.lineWidth = 4.5;
          ctx.beginPath(); ctx.arc(bx + boothW * 0.5, boothY + boothH, pulseR, 0, Math.PI * 2); ctx.stroke();
        }
      } else if (isChecked) {
        ctx.fillStyle = '#94a3b8'; ctx.font = '900 22px Consolas, monospace';
        ctx.fillText('✓', bx + boothW * 0.5, boothY + 150);
      }
    }

    const aisleY = boothY + boothH + 22;
    const aisleH = 235;
    ctx.fillStyle = 'rgba(15,23,42,0.78)';
    ctx.fillRect(planX + 18, aisleY, planW - 36, aisleH);

    if (sensorSweep) {
      const sweepAng = Math.sin(t * 2.1) * 0.35;
      const sx = W * 0.5, sy = aisleY + aisleH;
      const sg = ctx.createRadialGradient(sx, sy, 10, sx, sy, 290);
      sg.addColorStop(0, 'rgba(239,68,68,0.34)');
      sg.addColorStop(1, 'rgba(239,68,68,0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.arc(sx, sy, 290, -Math.PI * 0.5 + sweepAng - 0.36, -Math.PI * 0.5 + sweepAng + 0.36);
      ctx.closePath(); ctx.fill();
    }

    const fromBooth = retreating ? 5 : (sprintBack ? 3 : Math.max(1, activeBooth - 0.85));
    const curBooth = lerp(fromBooth, activeBooth, easeOutCubic(p));
    const markerX = clamp(planX + 18 + (curBooth - 0.5) * boothW, planX + 135, planX + planW - 135);
    const markerY = aisleY + 72;

    ctx.strokeStyle = retreating ? 'rgba(56,189,248,0.55)' : 'rgba(239,68,68,0.72)';
    ctx.lineWidth = 5; ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.moveTo(planX + 18 + (fromBooth - 0.5) * boothW, markerY);
    ctx.lineTo(markerX, markerY);
    ctx.stroke(); ctx.setLineDash([]);

    ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.roundRect(markerX - 50, markerY - 14, 100, 28, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath(); ctx.arc(markerX, markerY + 38, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    ctx.fillStyle = retreating ? '#7dd3fc' : '#fecaca';
    ctx.font = '900 28px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(retreating ? '← ROLLING AWAY' : (sprintBack ? 'APPROACHING →' : 'COAT RAIL'), markerX, markerY + 95);

    ctx.fillStyle = 'rgba(7,11,20,0.92)';
    ctx.strokeStyle = callLight6 ? '#ef4444' : '#334155'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(planX + 18, planY + planH - 80, planW - 36, 60, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = callLight6 ? '#fca5a5' : '#facc15';
    ctx.font = '900 24px Consolas, monospace';
    ctx.fillText(callLight6 ? 'ALERT: BOOTH 06 BEACON LIT · LOCKED IN' : `ZONE: BOOTH 0${activeBooth} OF 06 · PIR MOTION ARMED`, W * 0.5, planY + planH - 42);
  }

  // ---- SCENE 5: fitting_phone_alarm ----
  // Sleek OLED Phone + Crisp Large Mobile-Legible Headers + Natural Curved Hand Grip!
  function drawFittingPhoneAlarm(ctx, beat, clip, p, t) {
    const pulse = 0.5 + 0.5 * Math.sin(t * 11);

    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#2a0b10');
    bg.addColorStop(0.5, '#120d10');
    bg.addColorStop(1, '#07090f');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(6,5,4,0.55)'; ctx.lineWidth = 4;
    for (let vx = 120; vx < W; vx += 140) { ctx.beginPath(); ctx.moveTo(vx, 0); ctx.lineTo(vx, H); ctx.stroke(); }

    // Crisp single-line bold Overhead Booth 6 Assistance Call Lamp (zero tiny illegible subtext!)
    const lx = W * 0.5, ly = 295;
    const lg = ctx.createRadialGradient(lx, ly, 16, lx, ly, 290);
    lg.addColorStop(0, `rgba(239,68,68,${0.48 + pulse * 0.30})`);
    lg.addColorStop(1, 'rgba(239,68,68,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(0, 120, W, 380);

    ctx.fillStyle = '#1e2430'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(lx - 210, ly - 38, 420, 76, 16); ctx.fill(); ctx.stroke();
    ctx.fillStyle = `rgba(239,68,68,${0.68 + pulse * 0.32})`;
    ctx.beginPath(); ctx.arc(lx - 156, ly, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.font = '900 26px Consolas, monospace'; ctx.textAlign = 'left';
    ctx.fillText('BOOTH 6 CHIME ON', lx - 120, ly + 9);

    const pw = 356, ph = 608;
    const px = -pw * 0.5, py = -ph * 0.5;

    ctx.save();
    ctx.translate(W * 0.5, 672);
    ctx.rotate(-0.035);

    // Sculpted forearm, cuff & wrist gripping phone naturally from bottom-right
    const sleeveG = ctx.createLinearGradient(px - 180, py + 430, px + 180, py + 1250);
    sleeveG.addColorStop(0, '#1e2638');
    sleeveG.addColorStop(0.5, '#121826');
    sleeveG.addColorStop(1, '#070a11');
    ctx.fillStyle = sleeveG; ctx.strokeStyle = '#04060b'; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(px - 185, py + 1320);
    ctx.quadraticCurveTo(px - 95, py + 760, px - 56, py + 480);
    ctx.lineTo(px + 188, py + 530);
    ctx.quadraticCurveTo(px + 230, py + 860, px + 265, py + 1320);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#b48772'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(px - 36, py + 460);
    ctx.quadraticCurveTo(px - 44, py + 585, px + 10, py + ph + 28);
    ctx.quadraticCurveTo(px + 115, py + ph + 52, px + 204, py + ph + 8);
    ctx.quadraticCurveTo(px + 240, py + ph - 44, px + pw + 18, py + 435);
    ctx.lineTo(px + pw - 16, py + 365);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Titanium Phone Chassis & Recessed OLED Screen
    ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#64748b'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 42); ctx.fill(); ctx.stroke();

    const sx = px + 12, sy = py + 12, sw = pw - 24, sh = ph - 24;
    ctx.fillStyle = '#070b14';
    ctx.beginPath(); ctx.roundRect(sx, sy, sw, sh, 32); ctx.fill();

    ctx.fillStyle = '#020408';
    ctx.beginPath(); ctx.roundRect(-44, sy + 12, 88, 22, 11); ctx.fill();
    ctx.fillStyle = '#e2e8f0'; ctx.font = '800 18px Consolas, monospace'; ctx.textAlign = 'left';
    ctx.fillText('22:44', sx + 18, sy + 30);
    ctx.textAlign = 'right';
    ctx.fillText('WiFi', sx + sw - 18, sy + 30);

    // Crisp legible 20px WiFi header + Bold 999
    ctx.fillStyle = '#cbd5e1'; ctx.font = '800 20px Consolas, monospace'; ctx.textAlign = 'center';
    ctx.fillText('STORE STAFF WIFI', 0, sy + 82);
    ctx.fillStyle = '#ffffff'; ctx.font = '900 58px Consolas, monospace';
    ctx.fillText('999', 0, sy + 148);

    ctx.fillStyle = 'rgba(220,38,38,0.26)';
    ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.roundRect(sx + 16, sy + 178, sw - 32, 204, 16); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#fca5a5'; ctx.font = '900 22px Consolas, monospace';
    drawWrappedCenterText(ctx, 'NO CELL SIGNAL', 0, sy + 220, sw - 54, 28, 2);
    ctx.fillStyle = '#ffffff'; ctx.font = '800 24px Inter, sans-serif';
    drawWrappedCenterText(ctx, 'ROUTED TO BOOTH 6 INTERCOM', 0, sy + 276, sw - 54, 32, 3);

    ctx.fillStyle = '#dc2626';
    ctx.beginPath(); ctx.arc(0, sy + 462, 36, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.font = '900 20px Consolas, monospace';
    ctx.fillText('END', 0, sy + 469);

    // Naturally curled tapered graphic-novel fingertips & angled thumb wrapping bezel!
    for (let f = 0; f < 3; f++) {
      const fy = py + 246 + f * 52;
      ctx.save();
      ctx.translate(px + 6, fy); ctx.rotate(-0.14);
      ctx.fillStyle = '#c89b84'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 3.8;
      ctx.beginPath(); ctx.roundRect(-24, -18, 44, 36, 16); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(239,68,68,0.45)'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(-16, -10); ctx.lineTo(10, -10); ctx.stroke();
      ctx.restore();
    }
    ctx.save();
    ctx.translate(px + pw - 2, py + 412); ctx.rotate(-0.42);
    ctx.fillStyle = '#c89b84'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(-34, -46, 52, 108, 24); ctx.fill(); ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  // ---- SCENE 6: fitting_latch_hook_macro ----
  // Mode A: Unmistakable Oak Louvered Door Top Rail + Transom Gap + Arm Reaching Physically OVER Door!
  // Mode B: Hard-Inked 2D Graphic-Novel Brass Privacy Latch Turning OCCUPIED -> VACANT!
  function drawFittingLatchHookMacro(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const mode = props.mode || 'coat_return';
    const easeP = easeOutCubic(p);

    if (mode === 'latch_turn' || mode === 'latch_lock_red') {
      const isRelock = mode === 'latch_lock_red';
      ctx.fillStyle = '#1d140f';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#2a1d15'; ctx.fillRect(0, 0, 810, H);
      ctx.fillStyle = '#18110c'; ctx.fillRect(838, 0, W - 838, H);
      ctx.fillStyle = '#040509'; ctx.fillRect(810, 0, 28, H);

      ctx.strokeStyle = 'rgba(6,4,3,0.62)'; ctx.lineWidth = 3.5;
      for (let gx = 75; gx < 790; gx += 78) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke(); }

      const crG = ctx.createLinearGradient(760, 0, 890, 0);
      crG.addColorStop(0, 'rgba(239,68,68,0)');
      crG.addColorStop(0.5, 'rgba(239,68,68,0.62)');
      crG.addColorStop(1, 'rgba(239,68,68,0)');
      ctx.fillStyle = crG; ctx.fillRect(760, 0, 130, H);

      const cx = 435, cy = 770;
      const turned = clamp((p - 0.14) / 0.64, 0, 1);
      const u = isRelock ? (1 - turned) : turned;
      const boltSlide = lerp(0, -148, easeOutCubic(u));
      const knobRot = lerp(0, Math.PI * 0.5, easeOutCubic(u));
      const isNowVacant = u > 0.50;

      ctx.fillStyle = '#92400e'; ctx.strokeStyle = '#05060b'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.roundRect(844, cy - 115, 132, 230, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#05060b'; ctx.fillRect(850, cy - 44, 52, 88);

      ctx.fillStyle = '#d97706'; ctx.strokeStyle = '#05060b'; ctx.lineWidth = 6;
      ctx.fillRect(cx + 125 + boltSlide, cy - 32, 315, 64); ctx.strokeRect(cx + 125 + boltSlide, cy - 32, 315, 64);
      ctx.fillStyle = '#fde68a'; ctx.fillRect(cx + 132 + boltSlide, cy - 22, 298, 12);

      ctx.fillStyle = '#b45309'; ctx.strokeStyle = '#05060b'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(cx, cy, 205, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#78350f';
      ctx.beginPath(); ctx.arc(cx, cy, 198, 0.25, Math.PI * 1.08); ctx.fill();
      ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(cx, cy, 186, Math.PI * 1.15, Math.PI * 1.72); ctx.stroke();

      ctx.fillStyle = isNowVacant ? '#16a34a' : '#dc2626';
      ctx.strokeStyle = '#05060b'; ctx.lineWidth = 5.5;
      ctx.beginPath(); ctx.roundRect(cx - 122, cy - 124, 244, 66, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.font = '900 36px Consolas, monospace'; ctx.textAlign = 'center';
      ctx.fillText(isNowVacant ? 'VACANT' : 'OCCUPIED', cx, cy - 80);

      ctx.save();
      ctx.translate(cx, cy + 52); ctx.rotate(knobRot);
      ctx.fillStyle = '#eab308'; ctx.strokeStyle = '#05060b'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.roundRect(-92, -26, 184, 52, 22); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.roundRect(-68, -12, 136, 12, 6); ctx.fill();
      ctx.restore();

      ctx.fillStyle = '#140e0a'; ctx.strokeStyle = '#b45309'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.roundRect(cx - 185, cy + 235, 370, 56, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fde68a'; ctx.font = '900 24px Consolas, monospace'; ctx.textAlign = 'center';
      ctx.fillText(isRelock ? 'BOOTH 06 · LOCKED' : 'EXTERIOR OVERRIDE', cx, cy + 271);
      return;
    }

    if (mode === 'six_coats_rail') {
      // Part 3 Macro: Horizontal Chrome Coat Rail cleanly below HUD (barY=458) with overlapping sculpted coats & Coat #06 strictly inside x:56..830!
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#0a0d16');
      bg.addColorStop(0.45, '#191418');
      bg.addColorStop(1, '#08090e');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

      const glow = ctx.createRadialGradient(660, 590, 40, 660, 620, 480);
      glow.addColorStop(0, 'rgba(239,68,68,0.32)');
      glow.addColorStop(0.6, 'rgba(250,204,21,0.12)');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow; ctx.fillRect(0, 260, W, 1080);

      // Brushed-chrome horizontal garment rail bar generously BELOW Minimal HUD (y=286..356 -> barY=458!)
      const barY = 458;
      const barG = ctx.createLinearGradient(0, barY - 14, 0, barY + 14);
      barG.addColorStop(0, '#f8fafc'); barG.addColorStop(0.45, '#94a3b8'); barG.addColorStop(1, '#334155');
      ctx.fillStyle = barG; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4.5;
      ctx.fillRect(-10, barY - 13, W + 20, 26); ctx.strokeRect(-10, barY - 13, W + 20, 26);

      // 6 sculpted overlapping draped coats pushed close together (Coat #06 + card strictly inside x:56..824!)
      const items = [
        { x: 98,  num: '01', col: '#1e293b', dark: '#0f172a', storeTag: true },
        { x: 196, num: '02', col: '#27272a', dark: '#18181b', storeTag: true },
        { x: 294, num: '03', col: '#312e45', dark: '#1c192b', storeTag: true },
        { x: 392, num: '04', col: '#292524', dark: '#1c1917', storeTag: true },
        { x: 492, num: '05', col: '#1f2937', dark: '#111827', storeTag: true },
        { x: 672, num: '06', col: '#991b1b', dark: '#450a0a', storeTag: false }
      ];

      for (const it of items) {
        const isSix = !it.storeTag;
        const sway = Math.sin(t * 2.4 + it.x * 0.01) * (isSix ? 4 : 2);
        ctx.save();
        ctx.translate(it.x + sway, barY);

        // Chrome hanger hook curving over rail
        ctx.strokeStyle = '#05070e'; ctx.lineWidth = 9; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(0, 2, 18, Math.PI, Math.PI * 2.05); ctx.stroke();
        ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(0, 2, 18, Math.PI, Math.PI * 2.05); ctx.stroke();

        // Brass numbered booth disc hanging cleanly on hanger neck
        ctx.fillStyle = isSix ? '#fde047' : '#b45309';
        ctx.strokeStyle = '#05070e'; ctx.lineWidth = 3.8;
        ctx.beginPath(); ctx.arc(0, 52, isSix ? 32 : 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#0f172a';
        ctx.font = isSix ? '900 26px Consolas, monospace' : '900 18px Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(it.num, 0, 61);

        // Contoured wooden hanger shoulder bar (wider overlapping coats 01-05 so they read as real wool coats, NOT thin strips!)
        const hw = isSix ? 124 : 92;
        ctx.fillStyle = '#78350f'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 3.8;
        ctx.beginPath();
        ctx.moveTo(0, 82); ctx.lineTo(-hw, 122); ctx.lineTo(-hw + 12, 138);
        ctx.lineTo(0, 102); ctx.lineTo(hw - 12, 138); ctx.lineTo(hw, 122);
        ctx.closePath(); ctx.fill(); ctx.stroke();

        // Sculpted draped wool coat with broad overlapping shoulders, pleated sleeve folds & cel shadows
        const cg = ctx.createLinearGradient(-hw, 118, hw, 1180);
        cg.addColorStop(0, it.col); cg.addColorStop(0.65, it.dark); cg.addColorStop(1, '#08090e');
        ctx.fillStyle = cg; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4.6;
        ctx.beginPath();
        ctx.moveTo(-hw + 16, 120);
        ctx.quadraticCurveTo(0, 96, hw - 16, 120);
        ctx.bezierCurveTo(hw + 20, 180, hw + 24, 420, hw + 14, H - barY + 20);
        ctx.lineTo(-hw - 14, H - barY + 20);
        ctx.bezierCurveTo(-hw - 24, 420, -hw - 20, 180, -hw + 16, 120);
        ctx.closePath(); ctx.fill(); ctx.stroke();

        // Tailored collar V, draped pleat shadows & sleeve contour seams
        ctx.fillStyle = 'rgba(6,8,14,0.52)';
        ctx.beginPath(); ctx.moveTo(-28, 112); ctx.lineTo(0, 206); ctx.lineTo(28, 112); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(5,7,14,0.68)'; ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, 202); ctx.lineTo(-4, 1200);
        ctx.moveTo(-hw * 0.56, 162); ctx.quadraticCurveTo(-hw * 0.70, 460, -hw * 0.60, 1100);
        ctx.moveTo(hw * 0.56, 162); ctx.quadraticCurveTo(hw * 0.70, 460, hw * 0.60, 1100);
        ctx.stroke();

        if (it.storeTag) {
          ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(0, 200); ctx.lineTo(0, 236); ctx.stroke();
          ctx.fillStyle = '#f1f5f9'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 2.8;
          ctx.beginPath(); ctx.roundRect(-27, 236, 54, 76, 5); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#0f172a';
          for (let bx = -17; bx <= 15; bx += 6) ctx.fillRect(bx, 250, 3, 26);
          ctx.font = '900 17px Consolas, monospace';
          ctx.fillText('TAG', 0, 300);
        } else {
          ctx.strokeStyle = 'rgba(254,240,138,0.58)'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.moveTo(-hw + 14, 148); ctx.quadraticCurveTo(-hw - 8, 420, -hw + 2, 720); ctx.stroke();

          ctx.fillStyle = 'rgba(3,4,8,0.62)';
          ctx.beginPath(); ctx.roundRect(-94, 236, 198, 146, 12); ctx.fill();
          ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.roundRect(-100, 228, 198, 146, 12); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#991b1b';
          ctx.fillRect(-98, 230, 194, 38);
          ctx.fillStyle = '#ffffff'; ctx.font = '900 20px Consolas, monospace';
          ctx.fillText('NO STORE TAG', -1, 255);
          ctx.fillStyle = '#0f172a'; ctx.font = '900 34px Consolas, monospace';
          ctx.fillText('HANNAH', -1, 308);
          ctx.fillStyle = '#b91c1c'; ctx.font = '900 25px Consolas, monospace';
          ctx.fillText('10:44 P.M.', -1, 352);
        }
        ctx.restore();
      }
      return;
    }

    // MODE A (t=48.4): Unmistakable Oak Louvered Fitting-Room Door Top Rail + Bright Corridor Transom Above!
    const doorTopY = 445;

    // Bright warm amber/crimson store corridor ceiling transom OPEN ABOVE the wooden booth door (y = 0 .. doorTopY)!
    const transG = ctx.createLinearGradient(0, 0, 0, doorTopY);
    transG.addColorStop(0, '#120d0c');
    transG.addColorStop(0.55, '#3b2012');
    transG.addColorStop(1, '#6b3416');
    ctx.fillStyle = transG;
    ctx.fillRect(0, 0, W, doorTopY);

    ctx.fillStyle = 'rgba(253,224,71,0.34)';
    ctx.fillRect(190, 260, W - 380, 14);
    ctx.fillStyle = 'rgba(251,191,36,0.22)';
    ctx.beginPath(); ctx.ellipse(W * 0.5, doorTopY - 12, 460, 140, 0, Math.PI, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#1a120d'; ctx.strokeStyle = '#060504'; ctx.lineWidth = 6;
    ctx.fillRect(0, 0, 108, H); ctx.strokeRect(0, 0, 108, H);
    ctx.fillRect(W - 108, 0, 108, H); ctx.strokeRect(W - 108, 0, 108, H);

    ctx.fillStyle = '#2d1f16'; ctx.strokeStyle = '#060504'; ctx.lineWidth = 6;
    ctx.fillRect(108, doorTopY, W - 216, H - doorTopY); ctx.strokeRect(108, doorTopY, W - 216, H - doorTopY);

    const railG = ctx.createLinearGradient(0, doorTopY, 0, doorTopY + 62);
    railG.addColorStop(0, '#85583a');
    railG.addColorStop(0.35, '#4e3321');
    railG.addColorStop(1, '#2b1b12');
    ctx.fillStyle = railG;
    ctx.fillRect(108, doorTopY, W - 216, 62); ctx.strokeRect(108, doorTopY, W - 216, 62);
    ctx.strokeStyle = 'rgba(254,240,138,0.52)'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(110, doorTopY + 4); ctx.lineTo(W - 110, doorTopY + 4); ctx.stroke();

    ctx.fillStyle = '#b45309'; ctx.strokeStyle = '#05060b'; ctx.lineWidth = 4;
    ctx.fillRect(92, doorTopY + 95, 36, 98); ctx.strokeRect(92, doorTopY + 95, 36, 98);
    for (let sy = doorTopY + 92; sy < H; sy += 44) {
      ctx.fillStyle = '#120c08'; ctx.fillRect(168, sy, W - 336, 18);
      ctx.fillStyle = '#3c291d'; ctx.fillRect(168, sy + 18, W - 336, 16);
      ctx.strokeStyle = '#060504'; ctx.lineWidth = 2.5;
      ctx.strokeRect(168, sy, W - 336, 34);
    }

    ctx.fillStyle = 'rgba(4,5,10,0.48)';
    ctx.beginPath(); ctx.ellipse(W * 0.5 + 32, doorTopY + 260, 125, 220, 0.08, 0, Math.PI * 2); ctx.fill();

    drawBrassHook6(ctx, W * 0.5, doorTopY + 148, 1.24, false, true);

    const dropY = lerp(-75, 0, easeP);
    ctx.save();
    ctx.translate(W * 0.5, doorTopY + 148 + dropY);
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, 38, 16, Math.PI, Math.PI * 2.15); ctx.stroke();
    ctx.fillStyle = '#78350f'; ctx.strokeStyle = '#060504'; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 52); ctx.lineTo(-102, 96); ctx.lineTo(-88, 112);
    ctx.lineTo(0, 70); ctx.lineTo(88, 112); ctx.lineTo(102, 96);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    drawBurgundyCoat(ctx, 0, 86, 1.06);
    drawSculptedGlovedHand(ctx, 6, 8, 1.12, 'hang_coat_over', false);
    ctx.restore();
  }

  // ============================================================================
  // SHARED PART 2 & PART 3 GRAPHIC-NOVEL HELPERS (Round 3 Masterpiece Pass!)
  // ============================================================================

  // Consistent 3D-Beveled Brass Staff Shutter Fob (identical asset across ALL Cash Desk shots!)
  function drawBrassShutterFob(ctx, x, y, rot, scale, opts) {
    const o = opts || {};
    const s = scale || 1.0;
    const ledHot = o.ledHot !== false;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot || -0.06);
    ctx.scale(s, s);
    if (o.shadow !== false) {
      ctx.fillStyle = 'rgba(3,4,8,0.74)';
      ctx.beginPath(); ctx.ellipse(12, 48, 126, 30, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#78350f'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.roundRect(-114, -40, 228, 118, 22); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ca8a04';
    ctx.beginPath(); ctx.roundRect(-114, -56, 228, 116, 22); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.roundRect(-96, -40, 192, 84, 14); ctx.fill(); ctx.stroke();
    ctx.fillStyle = ledHot ? '#dc2626' : '#7f1d1d'; ctx.strokeStyle = '#fde047'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(-46, 2, 23, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fde68a'; ctx.font = '900 22px Consolas, monospace'; ctx.textAlign = 'left';
    ctx.fillText('SHUTTER', -8, -4);
    ctx.fillStyle = '#cbd5e1'; ctx.font = '800 18px Consolas, monospace';
    ctx.fillText('STAFF FOB', -8, 22);
    ctx.restore();
  }

  // Consistent Realistic-Scale Vintage Brass & Emerald-Glass Banker's Desk Lamp (with tangible brass pull-chain!)
  function drawBankersDeskLamp(ctx, x, y, scale, lampOn, chainPull) {
    const s = scale || 1.0;
    const pullDy = (chainPull || 0) * 18;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    if (lampOn) {
      const coneG = ctx.createRadialGradient(48, -110, 24, 115, 65, 520);
      coneG.addColorStop(0, 'rgba(254,240,138,0.60)');
      coneG.addColorStop(0.50, 'rgba(245,158,11,0.22)');
      coneG.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = coneG;
      ctx.fillRect(-260, -340, 860, 740);
    }
    // Grounded contact shadow on oak desk surface
    ctx.fillStyle = 'rgba(3,4,8,0.72)';
    ctx.beginPath(); ctx.ellipse(8, 18, 108, 28, 0, 0, Math.PI * 2); ctx.fill();
    // Weighted stepped brass base
    const baseG = ctx.createLinearGradient(-96, 0, 96, 0);
    baseG.addColorStop(0, '#78350f'); baseG.addColorStop(0.45, '#d97706'); baseG.addColorStop(1, '#451a03');
    ctx.fillStyle = baseG; ctx.strokeStyle = '#050403'; ctx.lineWidth = 4.6;
    ctx.beginPath(); ctx.ellipse(0, 10, 96, 26, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -4, 72, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Curved sculpted brass stem
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.moveTo(-16, -6); ctx.quadraticCurveTo(-24, -108, -12, -196);
    ctx.lineTo(18, -196); ctx.quadraticCurveTo(6, -108, 16, -6);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Classic curved emerald banker's glass shade
    const shadeG = ctx.createLinearGradient(-115, -245, 130, -115);
    if (lampOn) {
      shadeG.addColorStop(0, '#166534'); shadeG.addColorStop(0.45, '#22c55e'); shadeG.addColorStop(1, '#14532d');
    } else {
      shadeG.addColorStop(0, '#0a1f14'); shadeG.addColorStop(0.5, '#133121'); shadeG.addColorStop(1, '#07140d');
    }
    ctx.fillStyle = shadeG;
    ctx.beginPath();
    ctx.moveTo(-116, -158);
    ctx.quadraticCurveTo(18, -288, 134, -168);
    ctx.lineTo(110, -118);
    ctx.lineTo(-96, -108);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    if (lampOn) {
      ctx.fillStyle = '#fef9c3';
      ctx.beginPath(); ctx.ellipse(22, -118, 66, 18, 0, 0, Math.PI * 2); ctx.fill();
    }
    // Beaded brass pull-chain with finial acorn hanging cleanly under shade
    ctx.strokeStyle = '#eab308'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(52, -114); ctx.lineTo(52, -36 + pullDy); ctx.stroke();
    ctx.fillStyle = '#fde047'; ctx.strokeStyle = '#050403'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(52, -26 + pullDy, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  // Detailed Foreground Silhouette of Hannah's Head & Flowing Jet-Black Hair Looking Up (ZERO featureless black mound!)
  function drawHannahForegroundSilhouette(ctx, cx, baseY, rimCol) {
    ctx.save();
    ctx.translate(cx, baseY);
    // Shoulders in dark coatless knit silhouette
    ctx.fillStyle = '#0b0e16'; ctx.strokeStyle = '#020408'; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-360, 260);
    ctx.quadraticCurveTo(-285, 85, -135, 36);
    ctx.lineTo(135, 36);
    ctx.quadraticCurveTo(285, 85, 360, 260);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Flowing dark hair silhouette with distinct loose strands framing head & shoulder!
    ctx.fillStyle = '#08070d';
    ctx.beginPath();
    ctx.moveTo(-148, 92);
    ctx.bezierCurveTo(-182, -28, -148, -155, -24, -172);
    ctx.bezierCurveTo(118, -184, 178, -68, 158, 72);
    ctx.quadraticCurveTo(92, 138, 0, 126);
    ctx.quadraticCurveTo(-98, 136, -148, 92);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Crisp rim light catching crown, hair strands & shoulders from the crimson desk spill above!
    ctx.strokeStyle = rimCol || 'rgba(239,68,68,0.65)'; ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(-148, -42); ctx.bezierCurveTo(-124, -148, -22, -174, 88, -144);
    ctx.moveTo(-270, 96); ctx.quadraticCurveTo(-202, 54, -128, 38);
    ctx.moveTo(132, 38); ctx.quadraticCurveTo(212, 58, 274, 102);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(239,68,68,0.34)'; ctx.lineWidth = 2.6;
    for (const sx of [-112, -62, 52, 108]) {
      ctx.beginPath(); ctx.moveTo(sx, -115); ctx.quadraticCurveTo(sx * 1.25, -15, sx * 1.12, 85); ctx.stroke();
    }
    ctx.restore();
  }

  // Foreshortened 5-fingered human OR crisp white-gloved hand (supports 'open', 'clamp', 'pull_chain', cast shadow & bent cuffs!)
  function drawArticulatedHand5(ctx, x, y, scale, opts) {
    const o = opts || {};
    const flipX = !!o.flipX;
    const rot = o.rot || 0;
    const isGloved = !!o.gloved;
    const sleeveCol = o.sleeveCol || (isGloved ? '#131b2b' : '#242936');
    const extendArm = o.extendArm !== false;
    const gripPose = o.gripPose || 'open'; // 'open' | 'clamp' | 'pull_chain'

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(flipX ? -scale : scale, scale);

    if (o.floorShadow) {
      ctx.fillStyle = 'rgba(3,4,8,0.66)';
      ctx.beginPath(); ctx.ellipse(16, 42, 68, 128, 0.08, 0, Math.PI * 2); ctx.fill();
    }

    if (extendArm) {
      // Natural curved forearm sleeve with subtle cloth creases & cuff taper (ZERO ruler tube!)
      const slG = ctx.createLinearGradient(-64, 52, 64, 720);
      slG.addColorStop(0, sleeveCol); slG.addColorStop(1, '#080b12');
      ctx.fillStyle = slG; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4.6;
      ctx.beginPath();
      ctx.moveTo(-36, 48);
      ctx.bezierCurveTo(-52, 165, -82, 420, -122, 1280);
      ctx.lineTo(102, 1280);
      ctx.bezierCurveTo(68, 420, 48, 165, 36, 48);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(5,7,14,0.52)'; ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-18, 92); ctx.quadraticCurveTo(-30, 320, -52, 760);
      ctx.moveTo(16, 120); ctx.quadraticCurveTo(26, 340, 42, 780);
      ctx.stroke();
      if (isGloved) {
        ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 3.4;
        ctx.beginPath(); ctx.roundRect(-36, 36, 72, 18, 4); ctx.fill(); ctx.stroke();
      } else {
        ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(-34, 54); ctx.lineTo(34, 54); ctx.stroke();
      }
    }

    const skinG = ctx.createLinearGradient(-44, -60, 48, 56);
    if (isGloved) {
      skinG.addColorStop(0, '#f1f5f9'); skinG.addColorStop(0.55, '#cbd5e1'); skinG.addColorStop(1, '#64748b');
    } else {
      skinG.addColorStop(0, '#dfb39b'); skinG.addColorStop(0.55, '#bd8f78'); skinG.addColorStop(1, '#7a5444');
    }

    if (gripPose === 'clamp') {
      // Visceral 3D clamping hand: curved knuckles & fingers wrapping TIGHTLY around a wrist with compression shadow!
      ctx.fillStyle = 'rgba(3,4,8,0.55)';
      ctx.beginPath(); ctx.ellipse(0, 6, 56, 34, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = skinG; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.moveTo(-34, 48); ctx.quadraticCurveTo(-48, 12, -44, -18);
      ctx.quadraticCurveTo(0, -34, 44, -16); ctx.quadraticCurveTo(48, 14, 34, 48);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Four curved gripping fingers hooking tightly downward over wrist
      for (const f of [
        { x: -30, y: -16, w: 16, h: 32, r: 0.14 },
        { x: -10, y: -22, w: 17, h: 36, r: 0.06 },
        { x: 11,  y: -20, w: 16, h: 34, r: -0.05 },
        { x: 30,  y: -12, w: 14, h: 28, r: -0.14 }
      ]) {
        ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.r);
        ctx.fillStyle = skinG; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.roundRect(-f.w * 0.5, -f.h, f.w, f.h + 12, 7); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = 'rgba(30,41,59,0.58)'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(-f.w * 0.35, -f.h * 0.55); ctx.lineTo(f.w * 0.35, -f.h * 0.55); ctx.stroke();
        ctx.restore();
      }
      // Opposing thumb clamping firmly across the opposite side of wrist!
      ctx.save(); ctx.translate(-38, 18); ctx.rotate(0.55);
      ctx.fillStyle = skinG; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.roundRect(-10, -44, 21, 52, 9); ctx.fill(); ctx.stroke();
      ctx.restore();
      ctx.restore();
      return;
    }

    if (gripPose === 'pull_chain') {
      // Precise pinching index finger + thumb pulling the lamp brass chain!
      ctx.fillStyle = skinG; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.moveTo(-30, 46); ctx.quadraticCurveTo(-40, 8, -32, -16);
      ctx.quadraticCurveTo(0, -28, 34, -12); ctx.quadraticCurveTo(40, 14, 28, 46);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Extended pinching index finger + opposing thumb meeting at (0, -48)
      ctx.beginPath(); ctx.moveTo(-24, -12); ctx.quadraticCurveTo(-24, -46, -4, -52); ctx.lineTo(4, -36); ctx.quadraticCurveTo(-8, -32, -8, -10); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-36, 12); ctx.quadraticCurveTo(-50, -24, -14, -44); ctx.lineTo(-4, -32); ctx.quadraticCurveTo(-28, -18, -20, 14); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Curled remaining 3 fingers tucked cleanly in palm
      for (const fx of [4, 18, 30]) {
        ctx.beginPath(); ctx.roundRect(fx - 7, -18, 14, 28, 6); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
      return;
    }

    // Standard open articulated 5-fingered hand (sleeker tapered digits & shaded palm)
    ctx.fillStyle = skinG; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(-32, 48);
    ctx.quadraticCurveTo(-44, 10, -40, -20);
    ctx.quadraticCurveTo(-2, -34, 38, -16);
    ctx.quadraticCurveTo(44, 14, 32, 48);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    const fingers = [
      { x: -31, y: -17, w: 13.5, h: 46, r: -0.11 },
      { x: -12, y: -24, w: 14.5, h: 54, r: -0.03 },
      { x: 8,   y: -21, w: 14,   h: 48, r: 0.05 },
      { x: 26,  y: -12, w: 12.5, h: 36, r: 0.14 }
    ];
    for (const f of fingers) {
      ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.r);
      ctx.fillStyle = skinG; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-f.w * 0.5, 4);
      ctx.lineTo(-f.w * 0.42, -f.h + 7);
      ctx.quadraticCurveTo(0, -f.h - 4, f.w * 0.42, -f.h + 7);
      ctx.lineTo(f.w * 0.5, 4);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = isGloved ? 'rgba(51,65,85,0.45)' : 'rgba(60,34,26,0.45)'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(-f.w * 0.3, -f.h * 0.46); ctx.lineTo(f.w * 0.3, -f.h * 0.46); ctx.stroke();
      if (!isGloved) {
        ctx.fillStyle = 'rgba(248,225,215,0.50)';
        ctx.beginPath(); ctx.ellipse(0, -f.h + 7, f.w * 0.26, 4.5, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    ctx.save();
    ctx.translate(-39, 16); ctx.rotate(-0.62);
    ctx.fillStyle = skinG; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-8.5, 10); ctx.lineTo(-9, -32);
    ctx.quadraticCurveTo(0, -44, 10, -32);
    ctx.lineTo(9.5, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  // KINETIC Editorial Rear-3/4 Sprinting Hannah (asymmetrical forward stride, lifted bent heel, pumping bent elbows, flaring coat & streaming hair!)
  function drawHannahRunningBack(ctx, x, y, scale, t, wearingBurgundyCoat) {
    const ph = t * 14.5 + 0.9; // start clearly mid-stride even on static sample frames!
    const stride = Math.sin(ph);
    const bob = Math.abs(stride) * 14;
    const lean = 0.09 + stride * 0.05;
    ctx.save();
    ctx.translate(x, y - bob);
    ctx.scale(scale, scale);

    // Dynamic oval sprint shadow stretched forward along floor
    ctx.fillStyle = 'rgba(3,4,8,0.74)';
    ctx.beginPath(); ctx.ellipse(6, 138 + bob, 98, 22, 0, 0, Math.PI * 2); ctx.fill();

    // Subtle directional speed air-streaks flanking sprinting figure
    ctx.strokeStyle = wearingBurgundyCoat ? 'rgba(254,240,138,0.16)' : 'rgba(134,239,172,0.22)';
    ctx.lineWidth = 3;
    for (const [sx, sy, sh] of [[-105, -145, 78], [110, -110, 68], [-92, 15, 58]]) {
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx - 10, sy + sh); ctx.stroke();
    }

    // Asymmetrical sprinting legs: one extended push-off leg, opposite leg bent UP showing raised trainer sole!
    const leftRaised = stride >= 0;
    for (const side of [-1, 1]) {
      const isLifted = (side < 0) === leftRaised;
      const lx = side * 30;
      ctx.fillStyle = side < 0 ? '#162033' : '#1f2e47';
      ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4;
      if (isLifted) {
        // Bent knee thrusting forward + lifted lower calf & angled sneaker sole!
        ctx.beginPath();
        ctx.moveTo(lx - 18, -4); ctx.lineTo(lx + 18, -4);
        ctx.lineTo(lx + 24, 64); ctx.lineTo(lx - 10, 74);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // Lifted trainer showing dark treaded sole mid-air!
        ctx.save(); ctx.translate(lx + 8, 76); ctx.rotate(side * -0.28);
        ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.roundRect(-22, -16, 44, 30, 9); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath(); ctx.roundRect(-18, -12, 36, 20, 6); ctx.fill();
        ctx.restore();
      } else {
        // Planted push-off leg angled diagonally behind stride!
        ctx.beginPath();
        ctx.moveTo(lx - 18, -2); ctx.lineTo(lx + 18, -2);
        ctx.lineTo(lx + 12, 118); ctx.lineTo(lx - 16, 118);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#1e293b';
        ctx.beginPath(); ctx.roundRect(lx - 22, 112, 44, 22, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(lx - 23, 128, 46, 7); ctx.strokeRect(lx - 23, 128, 46, 7);
      }
    }

    ctx.save();
    ctx.rotate(lean);
    const bodyCol = wearingBurgundyCoat ? '#8b1a1e' : '#262d3b';
    const shadeCol = wearingBurgundyCoat ? '#530e12' : '#161b24';

    // Dynamically pumping BENT elbows (upper arm angled out + bent forearm swinging forward/back!)
    for (const side of [-1, 1]) {
      const pumpingBack = (side < 0) !== leftRaised;
      ctx.save();
      ctx.translate(side * 64, -166);
      ctx.rotate(side * (pumpingBack ? 0.56 : 0.24));
      ctx.fillStyle = shadeCol; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect(-17, -8, 34, 72, 12); ctx.fill(); ctx.stroke();
      ctx.translate(0, 60);
      ctx.rotate(side * (pumpingBack ? -0.82 : -0.45));
      ctx.fillStyle = bodyCol;
      ctx.beginPath(); ctx.roundRect(-15, -6, 30, 62, 11); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#c89b84';
      ctx.beginPath(); ctx.arc(0, 58, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    // Dynamic leaning shoulders & flaring trench coat hem (or coatless knit jumper!)
    const tg = ctx.createLinearGradient(-74, -195, 74, 24);
    tg.addColorStop(0, bodyCol); tg.addColorStop(1, shadeCol);
    ctx.fillStyle = tg; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4.4;
    if (wearingBurgundyCoat) {
      const flare = 14 + Math.abs(stride) * 18;
      ctx.beginPath();
      ctx.moveTo(-64, -182); ctx.quadraticCurveTo(0, -204, 64, -182);
      ctx.lineTo(52, -70); ctx.lineTo(86 + flare, 36);
      ctx.quadraticCurveTo(0, 58, -86 - flare * 0.6, 40);
      ctx.lineTo(-52, -70);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#4a0c10';
      ctx.fillRect(-54, -78, 108, 16); ctx.strokeRect(-54, -78, 108, 16);
      ctx.strokeStyle = 'rgba(10,5,6,0.58)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, -62); ctx.lineTo(stride * 12, 46); ctx.stroke();
      ctx.strokeStyle = 'rgba(254,240,138,0.44)'; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(-60, -172); ctx.lineTo(-48, -76); ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(-60, -182); ctx.quadraticCurveTo(0, -200, 60, -182);
      ctx.lineTo(50, 8); ctx.quadraticCurveTo(0, 18, -50, 8);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(148,163,184,0.22)'; ctx.lineWidth = 2.2;
      for (let rx = -38; rx <= 38; rx += 13) { ctx.beginPath(); ctx.moveTo(rx, -182); ctx.lineTo(rx * 0.85, 10); ctx.stroke(); }
    }

    // Long straight jet-black hair streaming dynamically behind shoulders!
    const hairSwing = stride * 14;
    ctx.fillStyle = '#0e0c14'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(-46, -242);
    ctx.bezierCurveTo(-54, -304, 54, -304, 46, -242);
    ctx.bezierCurveTo(58 + hairSwing, -185, 52 + hairSwing, -135, 38 + hairSwing, -112);
    ctx.quadraticCurveTo(hairSwing * 0.5, -100, -38 + hairSwing * 0.7, -112);
    ctx.bezierCurveTo(-52 + hairSwing * 0.5, -135, -56, -185, -46, -242);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = wearingBurgundyCoat ? 'rgba(254,240,138,0.42)' : 'rgba(134,239,172,0.52)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, -252, 46, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  // UNIFIED ADULT CROUCHED HANNAH (EXACT SAME long straight jet-black hair, adult proportions, open burgundy trench coat over dark turtleneck/denim, anatomical bent knees — ZERO chibi gremlin!)
  function drawHannahCrouchedCoat(ctx, x, footY, scale, opts) {
    const o = opts || {};
    const flipX = !!o.flipX;
    ctx.save();
    ctx.translate(x, footY);
    ctx.scale(flipX ? -scale : scale, scale);

    // Solid elliptical floor contact shadow directly under grounded trainers
    ctx.fillStyle = 'rgba(3,4,8,0.84)';
    ctx.beginPath(); ctx.ellipse(0, 6, 134, 24, 0, 0, Math.PI * 2); ctx.fill();

    // Anatomical crouching adult legs (long angled thigh -> bent knee -> angled shin -> grounded sneakers!)
    ctx.fillStyle = '#141e30'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4.2;
    // Back kneeling leg
    ctx.beginPath();
    ctx.moveTo(42, -162); ctx.lineTo(106, -112); ctx.lineTo(94, -14); ctx.lineTo(54, -14); ctx.lineTo(56, -98); ctx.lineTo(10, -124);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Front bent knee planted forward
    ctx.fillStyle = '#1c2a42';
    ctx.beginPath();
    ctx.moveTo(32, -168); ctx.lineTo(-56, -164); ctx.lineTo(-76, -16); ctx.lineTo(-34, -16); ctx.lineTo(-14, -122); ctx.lineTo(48, -118);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Grounded adult laced trainers
    for (const [tx, ty] of [[-54, -14], [74, -10]]) {
      ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 3.6;
      ctx.beginPath(); ctx.roundRect(tx - 34, ty - 12, 68, 22, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#cbd5e1'; ctx.fillRect(tx - 35, ty + 5, 70, 7); ctx.strokeRect(tx - 35, ty + 5, 70, 7);
    }

    // Sleek open tailored burgundy trench coat draping naturally over crouched torso & dark charcoal turtleneck!
    const cg = ctx.createLinearGradient(-64, -355, 118, -42);
    cg.addColorStop(0, '#991b1b'); cg.addColorStop(0.55, '#7f1d1d'); cg.addColorStop(1, '#450a0a');
    ctx.fillStyle = cg; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(-22, -326);
    ctx.quadraticCurveTo(36, -346, 86, -300);
    ctx.bezierCurveTo(124, -225, 136, -118, 126, -38);
    ctx.quadraticCurveTo(64, -24, 18, -48);
    ctx.lineTo(14, -165);
    ctx.lineTo(-36, -182);
    ctx.bezierCurveTo(-56, -248, -50, -296, -22, -326);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Visible dark charcoal turtleneck chest inside open burgundy coat collar!
    ctx.fillStyle = '#141923';
    ctx.beginPath();
    ctx.moveTo(-24, -322); ctx.lineTo(24, -322); ctx.lineTo(12, -185); ctx.lineTo(-30, -196);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Tailored burgundy coat lapel fold & belt sash
    ctx.fillStyle = '#6b1419';
    ctx.beginPath(); ctx.moveTo(22, -322); ctx.lineTo(54, -258); ctx.lineTo(14, -214); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#3b090d'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(18, -196); ctx.quadraticCurveTo(72, -184, 112, -198); ctx.stroke();

    // Sculpted bent coat sleeve & bare 5-fingered hand bracing knee cleanly
    ctx.fillStyle = '#6b1419'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(54, -288); ctx.quadraticCurveTo(78, -216, 16, -184);
    ctx.lineTo(-46, -164); ctx.lineTo(-50, -192); ctx.lineTo(26, -214); ctx.lineTo(22, -280);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#c89b84'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(-72, -192, 28, 24, 8); ctx.fill(); ctx.stroke();

    // Rim light catching coat shoulder & back
    ctx.strokeStyle = o.rimColor || 'rgba(251,191,36,0.56)'; ctx.lineWidth = 3.8;
    ctx.beginPath(); ctx.moveTo(82, -296); ctx.quadraticCurveTo(122, -210, 124, -95); ctx.stroke();

    // UNIFIED ADULT HANNAH HEAD with LONG STRAIGHT JET-BLACK HAIR draping cleanly past shoulders!
    ctx.save();
    ctx.translate(0, -365);
    ctx.scale(flipX ? -0.64 : 0.64, 0.64);
    drawHannahHead(ctx, {
      view: o.view || 'over_shoulder_left',
      terror: !!o.terror,
      t: o.t || 0,
      rimColor: o.rimColor || 'rgba(251,191,36,0.58)',
      catchlight: o.catchlight || '#fef08a'
    });
    ctx.restore();
    ctx.restore();
  }

  // Grounded pale featureless plaster mannequin OR uncanny shadowed Floorwalker (realistic angular horror head + genuine dark-coat camouflage + connected bent forearms!)
  function drawPlasterMannequin(ctx, x, footY, scale, opts) {
    const o = opts || {};
    const isFloorwalker = !!o.isFloorwalker;
    const camouflage = clamp(Number(o.camouflage ?? 0), 0, 1);
    const broguesHint = !!o.broguesHint;
    const dressCol = o.dressCol || '#1f2636';
    const rimCol = o.rimCol || 'rgba(253,224,71,0.34)';
    const blockPose = o.blockPose || 'none'; // 'none' | 'rail' | 'coat'
    const castDir = o.castShadowDir || 0;

    ctx.save();
    ctx.translate(x, footY);
    ctx.scale(scale, scale);

    // Grounded contact shadow + optional directional cast shadow on floorboards
    ctx.fillStyle = 'rgba(3,4,8,0.82)';
    ctx.beginPath(); ctx.ellipse(0, 6, 76, 18, 0, 0, Math.PI * 2); ctx.fill();
    if (castDir) {
      ctx.fillStyle = 'rgba(3,4,8,0.44)';
      ctx.beginPath();
      ctx.moveTo(-42, 4); ctx.lineTo(42, 4);
      ctx.lineTo(castDir * 195 + 52, 82); ctx.lineTo(castDir * 195 - 52, 82);
      ctx.closePath(); ctx.fill();
    }

    if (isFloorwalker) {
      // When camouflage >= 0.55 (five_figures early frames), hide bright shirt/tie/gloves & cast heavy shadow so he GENUINELY blends into the mannequin row!
      const revealAlpha = clamp(1 - camouflage * 1.1, 0, 1);

      if (camouflage > 0.52) {
        // Dark narrow shadowed stance blending with mannequin poles until red sweep reveals two brogues!
        for (const sx of [-16, 16]) {
          ctx.fillStyle = '#090d16'; ctx.strokeStyle = '#03050a'; ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.roundRect(sx - 12, -190, 24, 184, 5); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#05070c';
          ctx.beginPath(); ctx.ellipse(sx, -2, 19, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
      } else {
        for (const sx of [-22, 22]) {
          ctx.fillStyle = '#111827'; ctx.strokeStyle = '#04060b'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.roundRect(sx - 14, -208, 28, 198, 6); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#06080d';
          ctx.beginPath(); ctx.ellipse(sx, -2, 22, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = `rgba(241,245,249,${0.22 + revealAlpha * 0.35})`; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.arc(sx, -4, 10, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
        }
      }

      // Gaunt slender tailored dark overcoat / suit torso (matching mannequin height & width when camouflaged!)
      const coatG = ctx.createLinearGradient(-64, -405, 64, -120);
      coatG.addColorStop(0, camouflage > 0.52 ? '#111622' : '#172033');
      coatG.addColorStop(1, '#080b12');
      ctx.fillStyle = coatG; ctx.strokeStyle = '#04060b'; ctx.lineWidth = 4.4;
      ctx.beginPath();
      ctx.moveTo(-60, -124); ctx.lineTo(-68, -342);
      ctx.quadraticCurveTo(-60, -396, -22, -406);
      ctx.lineTo(22, -406);
      ctx.quadraticCurveTo(60, -396, 68, -342);
      ctx.lineTo(60, -124);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Tailored suit lapels & white shirt V (ONLY visible once camouflage drops — never giving him away early!)
      if (revealAlpha > 0.25) {
        ctx.fillStyle = `rgba(218,226,238,${revealAlpha * 0.85})`;
        ctx.beginPath(); ctx.moveTo(-14, -404); ctx.lineTo(0, -338); ctx.lineTo(14, -404); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#090d16';
        ctx.beginPath(); ctx.moveTo(-5, -392); ctx.lineTo(5, -392); ctx.lineTo(6, -336); ctx.lineTo(0, -324); ctx.lineTo(-6, -336); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#04060b'; ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-14, -404); ctx.lineTo(-30, -366); ctx.lineTo(0, -334);
        ctx.moveTo(14, -404); ctx.lineTo(30, -366); ctx.lineTo(0, -334);
        ctx.stroke();
      }

      // Connected articulated suit arms + realistic human-scale off-white gloved hands (NEVER floating jazz hands!)
      if (blockPose === 'rail' || blockPose === 'coat') {
        // Left arm bent forward bracing/shielding with connected upper arm + forearm + proportional shaded white glove!
        ctx.fillStyle = '#111827'; ctx.strokeStyle = '#04060b'; ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-64, -366); ctx.lineTo(-104, -320); ctx.lineTo(-124, -364); ctx.lineTo(-98, -378); ctx.lineTo(-82, -344); ctx.lineTo(-56, -342);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        drawArticulatedHand5(ctx, -118, -372, 0.42, { gloved: true, rot: -0.75, extendArm: false });

        if (blockPose === 'coat') {
          // Right arm raised defensively catching the thrown burgundy coat!
          ctx.fillStyle = '#111827';
          ctx.beginPath();
          ctx.moveTo(64, -366); ctx.lineTo(106, -334); ctx.lineTo(94, -384); ctx.lineTo(68, -380); ctx.lineTo(74, -352); ctx.lineTo(56, -342);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          drawArticulatedHand5(ctx, 84, -392, 0.42, { gloved: true, flipX: true, rot: 0.42, extendArm: false });
        } else {
          // Right arm naturally lowered behind torso balance
          ctx.fillStyle = '#0f1624';
          ctx.beginPath(); ctx.roundRect(54, -356, 24, 146, 10); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#cbd5e1';
          ctx.beginPath(); ctx.roundRect(56, -214, 20, 30, 8); ctx.fill(); ctx.stroke();
        }
      } else {
        for (const side of [-1, 1]) {
          ctx.save();
          ctx.translate(side * 62, -356); ctx.rotate(side * -0.04);
          ctx.fillStyle = '#101624'; ctx.strokeStyle = '#04060b'; ctx.lineWidth = 3.6;
          ctx.beginPath(); ctx.roundRect(-12, 0, 24, 150, 9); ctx.fill(); ctx.stroke();
          if (revealAlpha > 0.35) {
            ctx.fillStyle = `rgba(218,226,238,${revealAlpha * 0.82})`;
            ctx.beginPath(); ctx.roundRect(-10, 144, 20, 30, 8); ctx.fill(); ctx.stroke();
          }
          ctx.restore();
        }
      }

      // Shaded anatomical neck connecting cleanly into angular gaunt head
      ctx.fillStyle = '#5c6068'; ctx.strokeStyle = '#04060b'; ctx.lineWidth = 3.2;
      ctx.fillRect(-13, -430, 26, 30); ctx.strokeRect(-13, -430, 26, 30);

      // Menacing angular gaunt Floorwalker horror head with deep brow shadow & sunken eye glints (ZERO cartoon egg/bowling pin!)
      ctx.save();
      ctx.translate(0, -464); ctx.rotate(o.headTilt ?? 0.06);
      const hG = ctx.createLinearGradient(0, -48, 0, 46);
      if (camouflage > 0.52) {
        hG.addColorStop(0, '#5a5a58'); hG.addColorStop(0.55, '#30323a'); hG.addColorStop(1, '#12151e');
      } else {
        hG.addColorStop(0, '#96948c'); hG.addColorStop(0.55, '#4e525c'); hG.addColorStop(1, '#181c26');
      }
      ctx.fillStyle = hG; ctx.strokeStyle = '#04060b'; ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.moveTo(0, -48);
      ctx.bezierCurveTo(30, -48, 34, -22, 30, 2);
      ctx.bezierCurveTo(28, 22, 16, 40, 0, 46);
      ctx.bezierCurveTo(-16, 40, -28, 22, -30, 2);
      ctx.bezierCurveTo(-34, -22, -30, -48, 0, -48);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Heavy grim brow shadow across upper eyes + hollow gaunt cheekbone hollows!
      ctx.fillStyle = 'rgba(5,7,14,0.74)';
      ctx.beginPath(); ctx.roundRect(-27, -20, 54, 18, 6); ctx.fill();
      ctx.fillStyle = 'rgba(5,7,14,0.44)';
      ctx.beginPath(); ctx.ellipse(-16, 16, 8, 12, -0.25, 0, Math.PI * 2); ctx.ellipse(16, 16, 8, 12, 0.25, 0, Math.PI * 2); ctx.fill();

      // Eerie recessed pinpoint pale eye glints (emerge as spotlight hits OR always visible in active attack!)
      const eyeGlint = o.eyeGlint !== undefined ? o.eyeGlint : (revealAlpha > 0.3 ? revealAlpha : 0);
      if (eyeGlint > 0.12) {
        for (const ex of [-12, 12]) {
          ctx.fillStyle = `rgba(226,232,240,${Math.min(1, eyeGlint * 1.05)})`;
          ctx.beginPath(); ctx.arc(ex, -10, 2.8, 0, Math.PI * 2); ctx.fill();
        }
        // Subtle grim shadowed grin line
        if (revealAlpha > 0.45) {
          ctx.strokeStyle = 'rgba(5,7,14,0.85)'; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.moveTo(-14, 24); ctx.quadraticCurveTo(0, 31, 14, 24); ctx.stroke();
        }
      }
      ctx.strokeStyle = rimCol; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, -4, 31, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
      ctx.restore();
    } else {
      if (broguesHint) {
        for (const sx of [-19, 19]) {
          ctx.fillStyle = '#090b10'; ctx.strokeStyle = '#030408'; ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.ellipse(sx, -2, 20, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
      } else {
        const baseG = ctx.createLinearGradient(-52, -12, 52, 12);
        baseG.addColorStop(0, '#475569'); baseG.addColorStop(0.5, '#cbd5e1'); baseG.addColorStop(1, '#334155');
        ctx.fillStyle = baseG; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 3.8;
        ctx.beginPath(); ctx.ellipse(0, 0, 50, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(-7, -185, 14, 185); ctx.strokeRect(-7, -185, 14, 185);
      }

      // Varied draped dress/trench silhouette
      const flareW = o.hemFlare ?? 72;
      const dg = ctx.createLinearGradient(-64, -395, 64, -120);
      dg.addColorStop(0, dressCol); dg.addColorStop(1, '#0c1018');
      ctx.fillStyle = dg; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(-24, -402); ctx.lineTo(24, -402);
      ctx.quadraticCurveTo(62, -392, 58, -335);
      ctx.lineTo(flareW, -110);
      ctx.quadraticCurveTo(0, -92, -flareW, -110);
      ctx.lineTo(-58, -335);
      ctx.quadraticCurveTo(-62, -392, -24, -402);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Rim bounce along mannequin coat edge
      ctx.strokeStyle = rimCol; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(-56, -345); ctx.lineTo(-flareW + 6, -120); ctx.stroke();

      ctx.save();
      ctx.translate(0, -456); ctx.rotate(o.headTilt || 0);
      const pG = ctx.createRadialGradient(-10, -16, 6, 0, 0, 56);
      pG.addColorStop(0, '#e5e0d6'); pG.addColorStop(0.62, '#aea99d'); pG.addColorStop(1, '#58544d');
      ctx.fillStyle = pG; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 3.8;
      ctx.fillRect(-12, 30, 24, 28); ctx.strokeRect(-12, 30, 24, 28);
      ctx.beginPath(); ctx.ellipse(0, -4, 31, 44, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = rimCol; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, -4, 31, Math.PI * 1.12, Math.PI * 1.85); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  // Gaunt Slender Tailored Floorwalker Suit Shoulders + Shaded Neck + Folded Collar (ZERO refrigerator/tombstone torso!)
  function drawFloorwalkerSuitShoulders(ctx, fx, headCenterY, botY, headScale, rimCol) {
    const s = headScale || 1.25;
    const collarY = headCenterY + 74 * s;
    ctx.save();
    ctx.translate(fx, collarY);
    ctx.scale(s, s);
    const localBot = Math.max(460, (botY - collarY) / s);

    // 1. Gaunt, eerily slender sloped dark-navy wool suit jacket with tapered waist & separate hanging sleeves!
    const jG = ctx.createLinearGradient(-225, 0, 225, 360);
    jG.addColorStop(0, '#0a101d'); jG.addColorStop(0.48, '#1a253a'); jG.addColorStop(1, '#080c17');
    ctx.fillStyle = jG; ctx.strokeStyle = '#04060b'; ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(-212, localBot);
    ctx.lineTo(-220, 185);
    ctx.bezierCurveTo(-216, 102, -172, 46, -110, 28);
    ctx.lineTo(-56, 10);
    ctx.lineTo(56, 10);
    ctx.lineTo(110, 28);
    ctx.bezierCurveTo(172, 46, 216, 102, 220, 185);
    ctx.lineTo(212, localBot);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Tailored armhole / sleeve separation creases, tapered waist shading & crimson rim highlight
    ctx.strokeStyle = '#04060b'; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-132, 40); ctx.bezierCurveTo(-152, 165, -148, 310, -142, localBot);
    ctx.moveTo(132, 40); ctx.bezierCurveTo(152, 165, 148, 310, 142, localBot);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-116, 240); ctx.lineTo(-104, 420);
    ctx.moveTo(116, 240); ctx.lineTo(104, 420);
    ctx.stroke();
    ctx.strokeStyle = rimCol || 'rgba(239,68,68,0.52)'; ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(-210, 145); ctx.quadraticCurveTo(-168, 50, -64, 14);
    ctx.moveTo(210, 145); ctx.quadraticCurveTo(168, 50, 64, 14);
    ctx.stroke();

    // 2. Crisp white dress-shirt V + dark silk tie + sharp peaked tailored lapels
    ctx.fillStyle = '#dbe3ee'; ctx.strokeStyle = '#04060b'; ctx.lineWidth = 3.8;
    ctx.beginPath(); ctx.moveTo(-48, 12); ctx.lineTo(0, 232); ctx.lineTo(48, 12); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.moveTo(-13, 24); ctx.lineTo(13, 24); ctx.lineTo(18, 218); ctx.lineTo(0, 248); ctx.lineTo(-18, 218);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#1e2c44';
    ctx.beginPath(); ctx.moveTo(-48, 12); ctx.lineTo(-108, 86); ctx.lineTo(-68, 126); ctx.lineTo(0, 232); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(48, 12); ctx.lineTo(108, 86); ctx.lineTo(68, 126); ctx.lineTo(0, 232); ctx.closePath(); ctx.fill(); ctx.stroke();

    // 3. ANATOMICAL SHADED NECK rising solidly behind chin with tendon lines & folded dress-shirt collar!
    const neckG = ctx.createLinearGradient(-44, -50, 44, 20);
    neckG.addColorStop(0, '#5e626b'); neckG.addColorStop(0.45, '#92959b'); neckG.addColorStop(1, '#474b54');
    ctx.fillStyle = neckG; ctx.strokeStyle = '#04060b'; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-38, -62); ctx.lineTo(38, -62);
    ctx.quadraticCurveTo(42, -12, 50, 22);
    ctx.lineTo(-50, 22);
    ctx.quadraticCurveTo(-42, -12, -38, -62);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.fillStyle = 'rgba(5,7,14,0.62)';
    ctx.beginPath(); ctx.ellipse(0, -34, 42, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(10,12,20,0.52)'; ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-22, -22); ctx.lineTo(-11, 18);
    ctx.moveTo(22, -22); ctx.lineTo(11, 18);
    ctx.stroke();

    ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = '#04060b'; ctx.lineWidth = 3.8;
    ctx.beginPath(); ctx.moveTo(-50, 6); ctx.lineTo(-14, 46); ctx.lineTo(0, 22); ctx.lineTo(-38, -6); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(50, 6); ctx.lineTo(14, 46); ctx.lineTo(0, 22); ctx.lineTo(38, -6); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#0b101d';
    ctx.beginPath(); ctx.moveTo(-13, 20); ctx.lineTo(13, 20); ctx.lineTo(10, 44); ctx.lineTo(-10, 44); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  // ---- SCENE 7: fitting_sales_floor (Part 2: rail_shove, sprint_floor, rack_hide, breath_hold, lights_cascade_dark | Part 3: lights_cascade_red) ----
  function drawFittingSalesFloor(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const mode = props.mode || 'sprint_floor';
    const ep = easeOutCubic(p);

    if (mode === 'lights_cascade_dark' || mode === 'lights_cascade_red') {
      const isRed = mode === 'lights_cascade_red';
      // 5 receding ceiling light strips snapping sequentially from back to front toward camera!
      const prog = clamp((p - 0.06) / 0.80, 0, 1);
      const changedCount = Math.floor(prog * 5.2); // 0 -> 5 banks flipped!
      const bg = ctx.createLinearGradient(0, 0, 0, 920);
      bg.addColorStop(0, isRed ? (changedCount >= 2 ? '#1f060a' : '#090e18') : '#050810');
      bg.addColorStop(0.55, isRed ? (changedCount >= 1 ? '#260a0e' : '#141922') : '#12151e');
      bg.addColorStop(1, '#090a0f');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, 920);

      // Converging 1-point perspective boutique corridor walls & overhead ceiling rafters
      ctx.fillStyle = '#120e0d'; ctx.strokeStyle = '#040508'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(350, 390); ctx.lineTo(350, 920); ctx.lineTo(0, 1140); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(W - 350, 390); ctx.lineTo(W - 350, 920); ctx.lineTo(W, 1140); ctx.closePath(); ctx.fill(); ctx.stroke();

      drawOakParquetFloor(
        ctx,
        920,
        isRed ? (changedCount >= 2 ? 'rgba(239,68,68,0.40)' : 'rgba(186,230,253,0.18)') : 'rgba(250,204,21,0.18)',
        0.30,
        0.22
      );

      const banks = [
        { y: 418, w: 185, h: 9 },
        { y: 376, w: 290, h: 11 },
        { y: 326, w: 430, h: 13 },
        { y: 266, w: 610, h: 15 },
        { y: 192, w: 820, h: 18 }
      ];
      banks.forEach((b, idx) => {
        const flipped = idx < changedCount; // cascades from back (idx=0) toward viewer (idx=4)!
        if (isRed) {
          // Transitions LIVE from cold dim white retail strips -> blinding crimson strips!
          const glowCol = flipped ? 'rgba(239,68,68,0.52)' : 'rgba(226,232,240,0.22)';
          const lg = ctx.createRadialGradient(W * 0.5, b.y, 12, W * 0.5, b.y + 85, b.w * 0.65);
          lg.addColorStop(0, glowCol); lg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = lg; ctx.fillRect(W * 0.5 - b.w * 0.7, b.y - 40, b.w * 1.4, 380);
          ctx.fillStyle = flipped ? '#ef4444' : '#cbd5e1';
        } else {
          // Transitions LIVE from warm amber light -> pitch black dead strips!
          if (!flipped) {
            const lg = ctx.createRadialGradient(W * 0.5, b.y, 12, W * 0.5, b.y + 80, b.w * 0.65);
            lg.addColorStop(0, 'rgba(253,224,71,0.36)'); lg.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = lg; ctx.fillRect(W * 0.5 - b.w * 0.7, b.y - 40, b.w * 1.4, 380);
            ctx.fillStyle = '#fef9c3';
          } else {
            ctx.fillStyle = '#181c26';
          }
        }
        ctx.strokeStyle = '#05070e'; ctx.lineWidth = 3;
        ctx.fillRect(W * 0.5 - b.w * 0.5, b.y, b.w, b.h); ctx.strokeRect(W * 0.5 - b.w * 0.5, b.y, b.w, b.h);
      });

      // Grounded mannequins & shadowed Floorwalker silhouette (Part 2 stays deeper shadowed so Part 2 Beat 15 reveal still lands!)
      drawPlasterMannequin(ctx, 240, 1020, 0.68, { dressCol: '#1b2232', castShadowDir: -0.6, rimCol: isRed ? 'rgba(239,68,68,0.55)' : 'rgba(253,224,71,0.28)' });
      drawPlasterMannequin(ctx, 840, 1020, 0.68, { dressCol: '#241c24', castShadowDir: 0.6, rimCol: isRed ? 'rgba(239,68,68,0.55)' : 'rgba(253,224,71,0.28)' });
      if (isRed) {
        drawPlasterMannequin(ctx, W * 0.5, lerp(928, 975, ep), lerp(0.42, 0.58, ep), {
          isFloorwalker: true, camouflage: 0.25, castShadowDir: 0.2, rimCol: 'rgba(239,68,68,0.75)'
        });
      } else {
        // Part 2 Beat 14: eerie distant rolling coat rail loaded with draped coats receding into the blackout (preserves Beat 15's mannequin twist!)
        const rx = W * 0.5;
        ctx.fillStyle = 'rgba(3,4,8,0.80)';
        ctx.beginPath(); ctx.ellipse(rx, 948, 134, 18, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 6;
        ctx.strokeRect(rx - 98, 725, 196, 208);
        // Bottom caster wheels
        ctx.fillStyle = '#0f172a'; ctx.strokeStyle = '#64748b'; ctx.lineWidth = 3;
        for (const wx of [rx - 86, rx + 86]) {
          ctx.beginPath(); ctx.arc(wx, 941, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        // 4 layered draped dark wool coats with shoulders & chrome hanger glints
        const coatCols = ['#1e293b', '#26202e', '#1a242f', '#2b1e22'];
        for (let ci = 0; ci < 4; ci++) {
          const cx = rx - 72 + ci * 48;
          ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.moveTo(cx, 725); ctx.lineTo(cx, 740); ctx.stroke();
          ctx.fillStyle = coatCols[ci]; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(cx - 22, 756); ctx.quadraticCurveTo(cx, 738, cx + 22, 756);
          ctx.lineTo(cx + 26, 906); ctx.lineTo(cx - 26, 906); ctx.closePath();
          ctx.fill(); ctx.stroke();
        }
      }
      return;
    }

    if (mode === 'breath_hold') {
      // Part 2 Silence Vacuum: Sculpted Burgundy-Coat Hannah crouched between dark hanging coats with clearly visible dimming ceiling PIR sensor!
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#090c14'); bg.addColorStop(0.5, '#191414'); bg.addColorStop(1, '#06080d');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

      // Visible dark ceiling beam + mounted crimson PIR motion sensor housing dimming across the 3-second hold!
      const pirGlow = Math.max(0.06, 1 - p * 0.94);
      const pirX = 720, pirY = 335;
      ctx.fillStyle = '#0c0f18'; ctx.strokeStyle = '#04060b'; ctx.lineWidth = 4;
      ctx.fillRect(0, 240, W, 86);
      // Soft red PIR sensor sweep beam visibly dimming down!
      const coneG = ctx.createLinearGradient(pirX, pirY, 468, 920);
      coneG.addColorStop(0, `rgba(239,68,68,${0.36 * pirGlow})`);
      coneG.addColorStop(1, 'rgba(239,68,68,0)');
      ctx.fillStyle = coneG;
      ctx.beginPath(); ctx.moveTo(pirX - 18, pirY + 12); ctx.lineTo(pirX + 18, pirY + 12); ctx.lineTo(860, 960); ctx.lineTo(240, 960); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect(pirX - 52, pirY - 22, 104, 46, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = `rgba(239,68,68,${0.22 + pirGlow * 0.78})`;
      ctx.beginPath(); ctx.arc(pirX, pirY + 3, 12, 0, Math.PI * 2); ctx.fill();

      // Brushed chrome garment rail + thick draped coats flanking Hannah
      ctx.fillStyle = '#64748b'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4;
      ctx.fillRect(0, 395, W, 16); ctx.strokeRect(0, 395, W, 16);
      for (const [cx, cw, col] of [[68, 165, '#18202f'], [185, 118, '#231820'], [W - 185, 118, '#1a2232'], [W - 68, 165, '#201918']]) {
        ctx.fillStyle = col; ctx.strokeStyle = '#04060b'; ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(cx - cw * 0.45, 420); ctx.lineTo(cx + cw * 0.45, 420);
        ctx.lineTo(cx + cw * 0.55, H); ctx.lineTo(cx - cw * 0.55, H);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }

      drawHannahBust(ctx, 468, 922, 0.98, {
        view: 'front',
        coatMode: 'burgundy',
        handToMouth: true,
        terror: true,
        extendBottom: true,
        t,
        rimColor: `rgba(239,68,68,${0.18 + pirGlow * 0.54})`,
        catchlight: '#fca5a5'
      });
      return;
    }

    if (mode === 'rail_shove') {
      // Part 2 Opening Hook (0-3s): Visceral slam of 3D chrome rolling coat rail with draped coats into menacing shadowed Floorwalker!
      const wallG = ctx.createLinearGradient(0, 0, 0, 960);
      wallG.addColorStop(0, '#1e080d'); wallG.addColorStop(0.55, '#2b1e16'); wallG.addColorStop(1, '#140e0b');
      ctx.fillStyle = wallG; ctx.fillRect(0, 0, W, 960);

      drawOakParquetFloor(ctx, 960, 'rgba(239,68,68,0.40)', 0.38, 0.28);
      ctx.fillStyle = '#120c09'; ctx.fillRect(0, 934, W, 30);

      // Open Booth 6 oak louvered door flung wide on left + glowing BOOTH 6 red alarm beacon!
      ctx.fillStyle = '#2d1f16'; ctx.strokeStyle = '#060504'; ctx.lineWidth = 5;
      ctx.fillRect(0, 210, 195, 765); ctx.strokeRect(0, 210, 195, 765);
      for (let sy = 265; sy < 910; sy += 38) {
        ctx.fillStyle = '#120b08'; ctx.fillRect(20, sy, 152, 15);
      }
      const lg = ctx.createRadialGradient(255, 290, 14, 255, 290, 300);
      lg.addColorStop(0, 'rgba(239,68,68,0.62)'); lg.addColorStop(1, 'rgba(239,68,68,0)');
      ctx.fillStyle = lg; ctx.fillRect(0, 100, 620, 480);

      // Menacing shadowed Floorwalker staggering backward with connected bent suit arm & realistic human-scale glove (ZERO giant jazz hand!)
      const fx = lerp(675, 785, ep);
      ctx.save();
      ctx.translate(fx, 1060);
      ctx.rotate(lerp(0.02, 0.16, ep));
      drawPlasterMannequin(ctx, 0, 0, 1.12, {
        isFloorwalker: true, camouflage: 0.0, headTilt: -0.14, blockPose: 'rail', castShadowDir: 0.7, rimCol: 'rgba(239,68,68,0.78)'
      });
      ctx.restore();

      // True 3D perspective chrome rolling coat rail with crossbars, 4 grounded casters, wire hangers & sculpted draped wool coats!
      const rx = lerp(260, 520, ep);
      const ry = 995;
      ctx.save();
      ctx.translate(rx, ry);
      ctx.rotate(lerp(0.0, 0.08, ep));
      // Subtle kinetic speed streaks showing violent ramming push!
      ctx.strokeStyle = 'rgba(226,232,240,0.40)'; ctx.lineWidth = 4;
      for (const [sx, sy, sw] of [[-245, -360, 62], [-235, -210, 88], [-225, -45, 72]]) {
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + sw, sy); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(3,4,8,0.78)';
      ctx.beginPath(); ctx.ellipse(10, 66, 245, 32, 0, 0, Math.PI * 2); ctx.fill();

      // Far-side base rail & caster wheels (3D depth perspective)
      ctx.strokeStyle = '#64748b'; ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(-165, 16); ctx.lineTo(185, 6);
      ctx.moveTo(-188, 42); ctx.lineTo(-165, 16);
      ctx.moveTo(176, 30); ctx.lineTo(185, 6);
      ctx.stroke();
      for (const [wx, wy] of [[-155, 26], [175, 16]]) {
        ctx.fillStyle = '#0f172a'; ctx.strokeStyle = '#04060b'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(wx, wy, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }

      // Open tubular brushed-chrome frame
      ctx.strokeStyle = '#05070e'; ctx.lineWidth = 22; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-188, 42); ctx.lineTo(-168, -455); ctx.lineTo(196, -472); ctx.lineTo(176, 30);
      ctx.moveTo(-195, 42); ctx.lineTo(182, 30);
      ctx.stroke();
      ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 13;
      ctx.beginPath();
      ctx.moveTo(-188, 42); ctx.lineTo(-168, -455); ctx.lineTo(196, -472); ctx.lineTo(176, 30);
      ctx.moveTo(-195, 42); ctx.lineTo(182, 30);
      ctx.stroke();

      // Near-side heavy rubber caster wheels seated squarely on floor
      for (const [wx, wy] of [[-186, 56], [174, 46]]) {
        ctx.fillStyle = '#111827'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(wx, wy, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#94a3b8'; ctx.beginPath(); ctx.arc(wx, wy, 7, 0, Math.PI * 2); ctx.fill();
      }

      // Wire coat hangers + sculpted draped wool coats with shoulders, collars & folds swaying dynamically!
      const coatSpecs = [
        { cx: -115, col: '#1e293b', dark: '#0f172a' },
        { cx: -38,  col: '#2d252b', dark: '#18141a' },
        { cx: 40,   col: '#262320', dark: '#141210' },
        { cx: 118,  col: '#1f2937', dark: '#111827' }
      ];
      for (let i = 0; i < coatSpecs.length; i++) {
        const cs = coatSpecs[i];
        ctx.save();
        ctx.translate(cs.cx, -460 + i * -3);
        ctx.rotate(lerp(-0.22, -0.08, ep));
        // Wire hanger hook & wooden shoulder bar
        ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 4.2;
        ctx.beginPath(); ctx.arc(0, 0, 11, Math.PI, Math.PI * 2.1); ctx.stroke();
        ctx.fillStyle = '#78350f'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(0, 14); ctx.lineTo(-42, 34); ctx.lineTo(42, 34); ctx.closePath(); ctx.fill(); ctx.stroke();
        // Draped coat shoulders, lapels, sleeves & fabric folds!
        const cg = ctx.createLinearGradient(-44, 30, 44, 365);
        cg.addColorStop(0, cs.col); cg.addColorStop(1, cs.dark);
        ctx.fillStyle = cg; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-36, 30); ctx.quadraticCurveTo(0, 18, 36, 30);
        ctx.bezierCurveTo(50, 115, 48, 250, 44, 358);
        ctx.quadraticCurveTo(0, 376, -44, 358);
        ctx.bezierCurveTo(-48, 250, -50, 115, -36, 30);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // Collar V & vertical cloth pleats
        ctx.fillStyle = 'rgba(4,6,12,0.58)';
        ctx.beginPath(); ctx.moveTo(-16, 26); ctx.lineTo(0, 74); ctx.lineTo(16, 26); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(4,6,12,0.55)'; ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(0, 74); ctx.lineTo(-4, 355);
        ctx.moveTo(-24, 64); ctx.quadraticCurveTo(-30, 195, -24, 348);
        ctx.moveTo(24, 64); ctx.quadraticCurveTo(30, 195, 24, 348);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
      return;
    }

    if (mode === 'rack_hide') {
      // GENUINE CONCEALMENT: Unified adult crouched Hannah half-hidden BEHIND foreground hanging coats (aligned floor contact plane!) while recognizable shadowed rolling coat rail glides down the aisle!
      const wallG = ctx.createLinearGradient(0, 0, 0, 915);
      wallG.addColorStop(0, '#090c14'); wallG.addColorStop(0.55, '#1b1716'); wallG.addColorStop(1, '#120e0c');
      ctx.fillStyle = wallG; ctx.fillRect(0, 0, W, 915);

      drawOakParquetFloor(ctx, 915, 'rgba(251,191,36,0.28)', 0.28, 0.24);
      ctx.fillStyle = '#100c0a'; ctx.fillRect(0, 892, W, 26);

      // 4 staggered perspective mannequins along left aisle
      drawPlasterMannequin(ctx, 128, 1020, 0.78, { dressCol: '#242b3d', castShadowDir: 0.4 });
      drawPlasterMannequin(ctx, 272, 978, 0.68, { dressCol: '#2c2228', castShadowDir: 0.4 });
      drawPlasterMannequin(ctx, 400, 948, 0.58, { dressCol: '#1e2836', castShadowDir: 0.4 });
      drawPlasterMannequin(ctx, 508, 928, 0.50, { dressCol: '#141c2c', broguesHint: true });

      // Recognizable shadowed rolling chrome garment rail + dark coats & brogues gliding past mid-aisle!
      const stalkX = lerp(95, 390, ep);
      ctx.save();
      ctx.fillStyle = 'rgba(3,4,8,0.68)';
      ctx.beginPath(); ctx.ellipse(stalkX, 926, 124, 16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 7;
      ctx.strokeRect(stalkX - 96, 610, 192, 298);
      for (const wx of [stalkX - 88, stalkX + 88]) {
        ctx.fillStyle = '#05070e'; ctx.beginPath(); ctx.arc(wx, 916, 13, 0, Math.PI * 2); ctx.fill();
      }
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#0d1320' : '#17141c';
        ctx.strokeStyle = '#04050a'; ctx.lineWidth = 3;
        const gcx = stalkX - 66 + i * 44;
        ctx.beginPath(); ctx.roundRect(gcx - 19, 622, 38, 226, 8); ctx.fill(); ctx.stroke();
      }
      ctx.restore();

      // 1. UNIFIED ADULT CROUCHED HANNAH planted squarely on the rack floor plane (footY=1095) tucked behind the right foreground rack coats!
      drawHannahCrouchedCoat(ctx, 645, 1095, 0.94, {
        view: 'over_shoulder_left',
        terror: true,
        t,
        rimColor: 'rgba(251,191,36,0.58)',
        catchlight: '#fef08a'
      });

      // 2. FOREGROUND GARMENT RACK & DRAPED COATS OCCLUDING RIGHT HALF OF HER BODY (true physical cover + matching floor contact at y=1105!)
      ctx.fillStyle = 'rgba(4,4,8,0.74)';
      ctx.beginPath(); ctx.ellipse(815, 1112, 315, 28, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#94a3b8'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4.5;
      ctx.fillRect(508, 418, 590, 18); ctx.strokeRect(508, 418, 590, 18);
      ctx.fillRect(516, 434, 16, 674); ctx.strokeRect(516, 434, 16, 674);
      // Heavy foreground coats covering right half of Hannah's body (x=685..1080) + thin front coat edge on left pole so she peeks tightly between fabric!
      for (const [cx, cw, col] of [[552, 62, '#1b2232'], [765, 165, '#281e24'], [918, 152, '#192232'], [1040, 125, '#1e1c24']]) {
        ctx.fillStyle = col; ctx.strokeStyle = '#04060b'; ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(cx - cw * 0.45, 444); ctx.lineTo(cx + cw * 0.45, 444);
        ctx.lineTo(cx + cw * 0.54, 1068); ctx.lineTo(cx - cw * 0.54, 1068);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = 'rgba(4,5,10,0.52)'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(cx, 456); ctx.lineTo(cx - 8, 1055); ctx.stroke();
      }
      return;
    }

    // Default mode: 'sprint_floor' — 1-Point Perspective Dark Level 2 Womenswear Floor + Kinetic Asymmetrical Sprinting Hannah!
    const bg = ctx.createLinearGradient(0, 0, 0, 860);
    bg.addColorStop(0, '#070a12'); bg.addColorStop(0.5, '#191412'); bg.addColorStop(1, '#100c0a');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, 860);

    ctx.fillStyle = '#18120e'; ctx.strokeStyle = '#050403'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(310, 340); ctx.lineTo(310, 860); ctx.lineTo(0, 1080); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(W - 310, 340); ctx.lineTo(W - 310, 860); ctx.lineTo(W, 1080); ctx.closePath(); ctx.fill(); ctx.stroke();

    // Distant steel fire exit shutter + glowing green FIRE EXIT 18M sign!
    ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4;
    ctx.fillRect(410, 520, 230, 340); ctx.strokeRect(410, 520, 230, 340);
    for (let sy = 548; sy < 855; sy += 26) {
      ctx.strokeStyle = 'rgba(7,10,18,0.72)'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(414, sy); ctx.lineTo(636, sy); ctx.stroke();
    }
    const exG = ctx.createRadialGradient(525, 465, 16, 525, 465, 220);
    exG.addColorStop(0, 'rgba(34,197,94,0.52)'); exG.addColorStop(1, 'rgba(34,197,94,0)');
    ctx.fillStyle = exG; ctx.fillRect(265, 260, 520, 420);
    ctx.fillStyle = '#15803d'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(395, 434, 260, 62, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f0fdf4'; ctx.font = '900 28px Consolas, monospace'; ctx.textAlign = 'center';
    ctx.fillText('FIRE EXIT · 18M', 525, 475);

    drawOakParquetFloor(ctx, 860, 'rgba(34,197,94,0.22)', 0.24, 0.20);
    ctx.fillStyle = '#0e0a08'; ctx.fillRect(310, 842, W - 620, 22);

    drawPlasterMannequin(ctx, 240, 975, 0.64, { dressCol: '#242c3e', castShadowDir: -0.4 });
    drawPlasterMannequin(ctx, 805, 975, 0.64, { dressCol: '#2e2228', castShadowDir: 0.4 });
    drawPlasterMannequin(ctx, 345, 902, 0.44, { dressCol: '#1e2736' });
    drawPlasterMannequin(ctx, 705, 902, 0.44, { dressCol: '#1c2432' });

    // Kinetic asymmetrical forward-sprinting Hannah rushing down aisle (feet cleanly ABOVE captions!)
    drawHannahRunningBack(ctx, 488, lerp(902, 836, ep), lerp(0.94, 0.78, ep), t, true);
  }

  // ---- SCENE 8: fitting_exit_gate (Continuous EAS Pedestals, Synced Shutter Slams, Volumetric Rain, Realistic Scale!) ----
  function drawFittingExitGate(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const mode = props.mode || 'rule_armed';
    const hasRule = !!(beat && beat.rule);
    const ep = easeOutCubic(p);
    const pulse = 0.5 + 0.5 * Math.sin(t * 14);

    // LOW-FLOOR CLOSE-UP MODES (Part 3: crawl_gap & shutter_slam — alternating shadowed hands + tightly synced slam at p=0.46!)
    if (mode === 'crawl_gap' || mode === 'shutter_slam') {
      const isSlam = mode === 'shutter_slam';
      // CRITICAL SYNC: keep shutter RAISED with pouring blue rain during "A brass click echoes behind." (p=0..0.46), then SLAM violently shut from p=0.46..0.62 on "Heavy steel slams the floor."!
      const slamT = easeOutCubic(clamp((p - 0.46) / 0.16, 0, 1));
      const shutterBotY = isSlam ? lerp(675, 958, slamT) : 675;
      const floorY = 960;

      // Wet rain-swept night street opening visible underneath shutter!
      if (shutterBotY < floorY - 6) {
        const nightG = ctx.createLinearGradient(0, shutterBotY, 0, floorY);
        nightG.addColorStop(0, '#0a1c36'); nightG.addColorStop(0.55, '#173862'); nightG.addColorStop(1, '#10243d');
        ctx.fillStyle = nightG; ctx.fillRect(0, shutterBotY, W, floorY - shutterBotY);
        // Wet asphalt street plane + distant amber/cyan streetlight reflections
        ctx.fillStyle = '#0d1a2c'; ctx.fillRect(0, floorY - 68, W, 68);
        for (const [lx, lr] of [[270, 165], [740, 145]]) {
          const sg = ctx.createRadialGradient(lx, shutterBotY + 95, 10, lx, shutterBotY + 95, lr);
          sg.addColorStop(0, 'rgba(186,230,253,0.52)'); sg.addColorStop(1, 'rgba(56,189,248,0)');
          ctx.fillStyle = sg; ctx.fillRect(lx - lr, shutterBotY, lr * 2, floorY - shutterBotY);
        }
        ctx.strokeStyle = 'rgba(186,230,253,0.44)'; ctx.lineWidth = 2.4;
        for (let ri = 0; ri < 34; ri++) {
          const rx = ((ri * 79 + t * 280) % (W + 120)) - 60;
          const ry = shutterBotY + ((ri * 43 + t * 560) % Math.max(40, floorY - shutterBotY));
          ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 14, ry + 38); ctx.stroke();
        }
      }

      drawOakParquetFloor(ctx, floorY, (isSlam && slamT > 0.7) ? 'rgba(239,68,68,0.46)' : 'rgba(56,189,248,0.42)', 0.40, 0.28);
      ctx.fillStyle = '#334155'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 5;
      ctx.fillRect(0, floorY - 12, W, 30); ctx.strokeRect(0, floorY - 12, W, 30);

      // Corrugated steel shutter leaf
      const shG = ctx.createLinearGradient(0, 0, W, 0);
      shG.addColorStop(0, '#1e293b'); shG.addColorStop(0.5, '#334155'); shG.addColorStop(1, '#1e293b');
      ctx.fillStyle = shG; ctx.fillRect(0, 0, W, shutterBotY);
      for (let sy = 40; sy < shutterBotY - 38; sy += 42) {
        ctx.fillStyle = '#0f172a'; ctx.fillRect(0, sy, W, 14);
        ctx.fillStyle = '#475569'; ctx.fillRect(0, sy + 14, W, 8);
      }
      ctx.fillStyle = (isSlam && slamT > 0.5) ? '#991b1b' : '#475569'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 6;
      ctx.fillRect(0, shutterBotY - 34, W, 34); ctx.strokeRect(0, shutterBotY - 34, W, 34);

      if (isSlam && slamT > 0.82) {
        ctx.strokeStyle = '#fde047'; ctx.lineWidth = 4;
        for (const sx of [190, 390, 620, 810]) {
          ctx.beginPath(); ctx.moveTo(sx, floorY); ctx.lineTo(sx + (sx > 480 ? 34 : -34), floorY - 26); ctx.stroke();
        }
        ctx.fillStyle = 'rgba(127,29,29,0.94)'; ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.roundRect(124, 472, 640, 80, 12); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fecaca'; ctx.font = '900 32px Consolas, monospace'; ctx.textAlign = 'center';
        ctx.fillText('SHUTTER: MANUAL HOLD', 444, 522);
      }

      // Alternating hand-over-hand crawling motion with grounded dark floor contact shadows (strictly below captions y>=1315!)
      const crawlPhase = t * 6.8 + 0.6;
      const crawlL = isSlam ? lerp(-34, 88, slamT) : (-48 * Math.sin(crawlPhase) - 24);
      const crawlR = isSlam ? lerp(28, 92, slamT) : (48 * Math.sin(crawlPhase) + 24);
      drawArticulatedHand5(ctx, 215, 1345 + crawlL, 1.36, { flipX: true, rot: 0.22, sleeveCol: '#242936', floorShadow: true });
      drawArticulatedHand5(ctx, 725, 1345 + crawlR, 1.36, { flipX: false, rot: -0.22, sleeveCol: '#242936', floorShadow: true });
      return;
    }

    // PART 2 BEAT 10 ('shutter_lift'): CONTINUOUS TWIN EAS PEDESTALS + RECESSED DOORWAY JAMBS + VOLUMETRIC RAIN + UNIFIED ADULT CROUCHED HANNAH!
    if (mode === 'shutter_lift') {
      const floorY = 985;
      const openH = lerp(95, 265, ep);
      const wg = ctx.createLinearGradient(0, 0, 0, floorY);
      wg.addColorStop(0, '#0a1424'); wg.addColorStop(1, '#182230');
      ctx.fillStyle = wg; ctx.fillRect(0, 0, W, floorY);

      // Wet rain mist spilling from exterior doorway across oak parquet floor!
      drawOakParquetFloor(ctx, floorY, 'rgba(56,189,248,0.48)', 0.46, 0.26);

      // Recessed dark steel fire-exit doorway jambs & exterior wet asphalt plane!
      const shX = 188, shW = 540, shTop = 408, shH = floorY - shTop;
      ctx.fillStyle = '#0e1420'; ctx.strokeStyle = '#04060b'; ctx.lineWidth = 5;
      ctx.fillRect(shX - 24, shTop - 16, shW + 48, shH + 16); ctx.strokeRect(shX - 24, shTop - 16, shW + 48, shH + 16);

      const gapY = floorY - openH;
      const ng = ctx.createLinearGradient(0, gapY, 0, floorY);
      ng.addColorStop(0, '#091d38'); ng.addColorStop(0.55, '#194678'); ng.addColorStop(1, '#0e2847');
      ctx.fillStyle = ng; ctx.fillRect(shX, gapY, shW, openH);
      // Wet glistening exterior asphalt threshold & streetlight shimmer
      ctx.fillStyle = '#0c1b30'; ctx.fillRect(shX, floorY - 56, shW, 56);
      const mistG = ctx.createRadialGradient(shX + shW * 0.5, floorY - 24, 18, shX + shW * 0.5, floorY - 20, 300);
      mistG.addColorStop(0, 'rgba(186,230,253,0.46)'); mistG.addColorStop(1, 'rgba(56,189,248,0)');
      ctx.fillStyle = mistG; ctx.fillRect(shX, gapY, shW, openH + 120);
      // Layered atmospheric volumetric diagonal rain streaks!
      for (let ri = 0; ri < 38; ri++) {
        ctx.strokeStyle = ri % 2 === 0 ? 'rgba(186,230,253,0.52)' : 'rgba(125,211,252,0.28)';
        ctx.lineWidth = ri % 2 === 0 ? 2.4 : 1.5;
        const rx = shX + ((ri * 37 + t * 210) % shW);
        const ry = gapY + ((ri * 29 + t * 410) % openH);
        ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 12, Math.min(floorY, ry + 32)); ctx.stroke();
      }
      // Lifting corrugated steel shutter leaf + bottom rubber seal bar
      const leafH = Math.max(54, shH - openH);
      const shGrad = ctx.createLinearGradient(shX, 0, shX + shW, 0);
      shGrad.addColorStop(0, '#1e293b'); shGrad.addColorStop(0.5, '#475569'); shGrad.addColorStop(1, '#1e293b');
      ctx.fillStyle = shGrad; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 5;
      ctx.fillRect(shX, shTop, shW, leafH); ctx.strokeRect(shX, shTop, shW, leafH);
      for (let sy = shTop + 26; sy < shTop + leafH - 18; sy += 28) {
        ctx.fillStyle = '#0f172a'; ctx.fillRect(shX + 6, sy, shW - 12, 10);
      }
      // Wall-mounted glowing green OVERRIDE ON indicator above shutter cleanly inside safe zone!
      ctx.fillStyle = '#14532d'; ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect(450, 344, 265, 50, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f0fdf4'; ctx.font = '900 22px Consolas, monospace'; ctx.textAlign = 'center';
      ctx.fillText('OVERRIDE ACTIVE', 582, 377);

      // Unified adult crouched Hannah (long black hair, open burgundy trench coat, cyan rain rim light!) ducking toward gap!
      drawHannahCrouchedCoat(ctx, 315, 1022, 0.88, {
        flipX: true, view: 'three_quarter', t, rimColor: 'rgba(125,211,252,0.78)', catchlight: '#bae6fd'
      });

      // CONTINUOUS TWIN EAS PEDESTALS anchored at exact same x=116 & x=800 (chest height ~305px — ZERO disappearing gates!)
      for (const px of [116, 800]) {
        ctx.fillStyle = 'rgba(3,4,8,0.82)';
        ctx.beginPath(); ctx.ellipse(px, floorY + 52, 68, 18, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.roundRect(px - 48, floorY + 22, 96, 36, 9); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#334155';
        ctx.beginPath(); ctx.roundRect(px - 28, floorY - 285, 66, 310, 18); ctx.fill(); ctx.stroke();
        const pg = ctx.createLinearGradient(px - 36, 0, px + 30, 0);
        pg.addColorStop(0, '#64748b'); pg.addColorStop(0.45, '#e2e8f0'); pg.addColorStop(1, '#475569');
        ctx.fillStyle = pg;
        ctx.beginPath(); ctx.roundRect(px - 36, floorY - 290, 66, 314, 18); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#0c1220';
        ctx.beginPath(); ctx.roundRect(px - 18, floorY - 266, 30, 265, 10); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath(); ctx.roundRect(px - 8, floorY - 252, 10, 236, 5); ctx.fill();
      }
      return;
    }

    // PART 2 BEAT 11 ('eas_alarm'): SHUTTER STARTS OPEN 2 FT WITH BLUE RAIN (p<0.38) THEN SLAMS SHUT AS CRIMSON EAS PEDESTAL SCREAMS! (ZERO HUD COLLISION!)
    if (mode === 'eas_alarm') {
      ctx.save();
      ctx.translate(W * 0.5, H * 0.5); ctx.rotate(-0.042); ctx.translate(-W * 0.5, -H * 0.5);
      const floorY = 1025;
      const wg = ctx.createLinearGradient(0, 0, 0, floorY);
      wg.addColorStop(0, '#2c070c'); wg.addColorStop(1, '#14070b');
      ctx.fillStyle = wg; ctx.fillRect(-100, -100, W + 200, floorY + 100);
      drawOakParquetFloor(ctx, floorY, 'rgba(239,68,68,0.55)', 0.52, 0.25);

      // Shutter stays visibly RAISED 2 feet exposing pouring blue rain until p=0.38, then slams down onto floor synced to bang SFX!
      const dropP = easeOutCubic(clamp((p - 0.38) / 0.28, 0, 1));
      const openH = lerp(245, 0, dropP);
      const shX = 405, shW = 540, shTop = 365;
      if (openH > 6) {
        const gapY = floorY - openH;
        const ng = ctx.createLinearGradient(0, gapY, 0, floorY);
        ng.addColorStop(0, '#0a2142'); ng.addColorStop(1, '#2563a6');
        ctx.fillStyle = ng; ctx.fillRect(shX, gapY, shW, openH);
        ctx.strokeStyle = 'rgba(186,230,253,0.55)'; ctx.lineWidth = 2.4;
        for (let ri = 0; ri < 18; ri++) {
          const rx = shX + ((ri * 41 + t * 200) % shW);
          const ry = gapY + ((ri * 29 + t * 380) % openH);
          ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 10, Math.min(floorY, ry + 28)); ctx.stroke();
        }
      }
      ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 5;
      ctx.fillRect(shX, shTop, shW, floorY - shTop - openH); ctx.strokeRect(shX, shTop, shW, floorY - shTop - openH);
      for (let sy = shTop + 30; sy < floorY - openH - 18; sy += 34) {
        ctx.fillStyle = '#0f172a'; ctx.fillRect(shX + 6, sy, shW - 12, 12);
      }

      // Hero Foreground 3D-Beveled Brushed-Chrome EAS Pedestal cleanly BELOW & RIGHT of top-left 22:45 HUD (topY=442, px=275)!
      const px = 275, pedTop = 442;
      ctx.fillStyle = 'rgba(3,4,8,0.85)';
      ctx.beginPath(); ctx.ellipse(px, floorY + 108, 128, 28, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#334155'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.roundRect(px - 84, floorY + 52, 188, 58, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#475569';
      ctx.beginPath(); ctx.roundRect(px - 52, pedTop + 4, 126, floorY + 54 - pedTop, 30); ctx.fill(); ctx.stroke();
      const pg = ctx.createLinearGradient(px - 68, 0, px + 50, 0);
      pg.addColorStop(0, '#64748b'); pg.addColorStop(0.5, '#e2e8f0'); pg.addColorStop(1, '#475569');
      ctx.fillStyle = pg;
      ctx.beginPath(); ctx.roundRect(px - 68, pedTop, 118, floorY + 56 - pedTop, 28); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0c1220';
      ctx.beginPath(); ctx.roundRect(px - 40, pedTop + 36, 62, floorY - pedTop - 16, 16); ctx.fill(); ctx.stroke();
      ctx.fillStyle = `rgba(239,68,68,${0.62 + pulse * 0.38})`;
      ctx.beginPath(); ctx.roundRect(px - 19, pedTop + 56, 20, floorY - pedTop - 58, 9); ctx.fill();

      // Wall-mounted steel EAS Security Alarm Display Box cleanly inside x:425..835, y:452..588!
      const ringR = 45 + ((t * 155) % 145);
      ctx.strokeStyle = `rgba(239,68,68,${Math.max(0, 1 - (ringR - 45) / 145)})`; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(px - 8, pedTop + 88, ringR, 0, Math.PI * 2); ctx.stroke();

      ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.roundRect(422, 448, 412, 146, 14); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#7f1d1d'; ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect(436, 462, 384, 118, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.font = '900 32px Consolas, monospace'; ctx.textAlign = 'center';
      ctx.fillText('⚠ EAS ALARM', 628, 512);
      ctx.fillStyle = '#fde047'; ctx.font = '900 26px Consolas, monospace';
      ctx.fillText('ITEM #4 DETECTED', 628, 558);
      ctx.restore();
      return;
    }

    // WIDE EXIT GATE MODES: 'rule_armed' (Part 2 Beat 3 — clean breathing space below RULE 2!) & 'gate_clear' (Part 3 Beat 3 — realistic 1.5m pedestals + kinetic sprinting Hannah!)
    const isClear = mode === 'gate_clear';
    const floorY = 985;
    // Generous 32px vertical breathing room below RULE 2 banner (y=374..438 -> signY=470!)
    const signY = hasRule ? 470 : 408;
    const shTop = signY + 78;
    const shX = 188, shW = 540, shH = floorY - shTop;
    const openH = isClear ? 255 : 0;

    const wg = ctx.createLinearGradient(0, 0, 0, floorY);
    wg.addColorStop(0, isClear ? '#0b1420' : '#1b090e');
    wg.addColorStop(0.55, isClear ? '#18222c' : '#241418');
    wg.addColorStop(1, '#10141c');
    ctx.fillStyle = wg; ctx.fillRect(0, 0, W, floorY);

    drawOakParquetFloor(ctx, floorY, isClear ? 'rgba(34,197,94,0.34)' : 'rgba(239,68,68,0.34)', 0.34, 0.24);
    ctx.fillStyle = '#0e1118'; ctx.fillRect(0, floorY - 22, W, 24);

    // Diegetic LED steel header plate strictly inside x:205..705 (ZERO right-rail breach!)
    ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.roundRect(198, signY - 6, 514, 72, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = isClear ? '#14532d' : '#7f1d1d';
    ctx.strokeStyle = isClear ? '#22c55e' : '#ef4444'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.roundRect(210, signY + 2, 490, 56, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.font = '900 26px Consolas, monospace'; ctx.textAlign = 'center';
    ctx.fillText(isClear ? 'EAS CLEAR · 0 TAGS' : 'EXIT SHUTTER · EAS ARMED', 455, signY + 39);

    ctx.fillStyle = '#0a1628'; ctx.fillRect(shX, shTop, shW, shH);
    if (openH > 5) {
      const gapY = floorY - openH;
      const ng = ctx.createLinearGradient(0, gapY, 0, floorY);
      ng.addColorStop(0, '#0f294a'); ng.addColorStop(1, '#1d4d7c');
      ctx.fillStyle = ng; ctx.fillRect(shX, gapY, shW, openH);
      ctx.strokeStyle = 'rgba(186,230,253,0.50)'; ctx.lineWidth = 2.4;
      for (let ri = 0; ri < 20; ri++) {
        const rx = shX + ((ri * 41 + t * 165) % shW);
        const ry = gapY + ((ri * 31 + t * 310) % openH);
        ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 10, Math.min(floorY, ry + 28)); ctx.stroke();
      }
    }

    const leafH = Math.max(48, shH - openH);
    const sg = ctx.createLinearGradient(shX, 0, shX + shW, 0);
    sg.addColorStop(0, '#1e293b'); sg.addColorStop(0.5, '#475569'); sg.addColorStop(1, '#1e293b');
    ctx.fillStyle = sg; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 5;
    ctx.fillRect(shX, shTop, shW, leafH); ctx.strokeRect(shX, shTop, shW, leafH);
    for (let sy = shTop + 26; sy < shTop + leafH - 18; sy += 28) {
      ctx.fillStyle = '#0f172a'; ctx.fillRect(shX + 6, sy, shW - 12, 10);
    }

    // Kinetic sprinting coatless Hannah darting urgently THROUGH the gates at full realistic adult scale!
    if (isClear) {
      drawHannahRunningBack(ctx, 458, lerp(940, 865, ep), lerp(0.98, 0.80, ep), t, false);
    }

    // Twin Realistic Chest-Height (~1.5m -> 305px) 3D-Beveled EAS Pedestals strictly inside x:64..840!
    for (const px of [118, 798]) {
      ctx.fillStyle = 'rgba(3,4,8,0.82)';
      ctx.beginPath(); ctx.ellipse(px, floorY + 56, 70, 18, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4.2;
      ctx.beginPath(); ctx.roundRect(px - 50, floorY + 24, 100, 36, 9); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#334155';
      ctx.beginPath(); ctx.roundRect(px - 28, floorY - 288, 66, 316, 18); ctx.fill(); ctx.stroke();
      const pg = ctx.createLinearGradient(px - 36, 0, px + 30, 0);
      pg.addColorStop(0, '#64748b'); pg.addColorStop(0.45, '#e2e8f0'); pg.addColorStop(1, '#475569');
      ctx.fillStyle = pg;
      ctx.beginPath(); ctx.roundRect(px - 36, floorY - 294, 66, 320, 18); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0c1220';
      ctx.beginPath(); ctx.roundRect(px - 18, floorY - 268, 30, 268, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = isClear ? '#22c55e' : `rgba(239,68,68,${0.62 + pulse * 0.38})`;
      ctx.beginPath(); ctx.roundRect(px - 8, floorY - 254, 10, 238, 5); ctx.fill();
    }
  }

  // ---- SCENE 9: fitting_floor_blueprint (Strictly Inside x:56..824 & y:392..998 — ZERO Right-Rail Overflow & ZERO Blank Placeholder Box!) ----
  function drawFittingFloorBlueprint(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const youPos = clamp(Number(props.youPos ?? 0.25), 0.05, 0.94);
    const fwPos = clamp(Number(props.fwPos ?? 0.08), 0.04, 0.92);
    const distM = props.distM !== undefined ? Number(props.distM) : 18;
    const lockdown = !!props.lockdown;
    const relief = !!props.relief;
    const ep = easeOutCubic(p);

    ctx.fillStyle = '#070b14'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = lockdown ? 'rgba(239,68,68,0.10)' : 'rgba(56,189,248,0.09)';
    ctx.lineWidth = 1.6;
    for (let gx = 40; gx < W; gx += 54) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke(); }
    for (let gy = 40; gy < H; gy += 54) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke(); }

    // Diegetic security tablet frame strictly inside x: 52..788 (100px margin to x=888 even under zoom!) and y: 392..1002 (36px clean below HUD!)
    const px = 52, pw = 736; // right edge = 788 << 888!
    const hdrY = 392;

    // Header Banner (y: 392..460)
    ctx.fillStyle = lockdown ? 'rgba(127,29,29,0.62)' : (relief ? 'rgba(12,74,110,0.62)' : 'rgba(15,23,42,0.94)');
    ctx.strokeStyle = lockdown ? '#ef4444' : (relief ? '#38bdf8' : '#64748b'); ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.roundRect(px, hdrY, pw, 66, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = lockdown ? '#fecaca' : (relief ? '#bae6fd' : '#f8fafc');
    ctx.font = '900 26px Consolas, monospace'; ctx.textAlign = 'center';
    ctx.fillText(
      lockdown ? '⚠ LEVEL 2 LOCKDOWN · SEALED' : `LEVEL 2 FLOOR · ${distM}M TO EXIT`,
      px + pw * 0.5,
      hdrY + 42
    );

    // Main Tactical Floorplan Box (y: 472..1002)
    const py = 472, ph = 530;
    ctx.fillStyle = '#0b1220'; ctx.strokeStyle = '#475569'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 14); ctx.fill(); ctx.stroke();

    const zones = [
      { label: 'BOOTHS', sub: '01–06', x: px + 16, w: 158 },
      { label: 'AISLE B', sub: '4 MANN.', x: px + 184, w: 184 },
      { label: 'DESK', sub: 'OVERRIDE', x: px + 378, w: 168 },
      { label: 'EXIT', sub: lockdown ? 'SEALED' : `${distM}M`, x: px + 556, w: 164 }
    ];
    zones.forEach((z, idx) => {
      const isExit = idx === 3;
      ctx.fillStyle = isExit ? (lockdown ? 'rgba(239,68,68,0.24)' : 'rgba(34,197,94,0.18)') : '#0f172a';
      ctx.strokeStyle = isExit ? (lockdown ? '#ef4444' : '#22c55e') : '#475569';
      ctx.lineWidth = isExit ? 4 : 2.5;
      ctx.fillRect(z.x, py + 18, z.w, 408); ctx.strokeRect(z.x, py + 18, z.w, 408);

      ctx.fillStyle = '#f8fafc'; ctx.font = '900 28px Consolas, monospace'; ctx.textAlign = 'center';
      ctx.fillText(z.label, z.x + z.w * 0.5, py + 60);
      ctx.fillStyle = isExit ? (lockdown ? '#fca5a5' : '#86efac') : '#cbd5e1';
      ctx.font = '900 23px Consolas, monospace';
      ctx.fillText(z.sub, z.x + z.w * 0.5, py + 94);
    });

    // Architectural details inside zones
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 2;
    for (let b = 0; b < 6; b++) ctx.strokeRect(px + 28, py + 120 + b * 46, 56, 38);
    for (let m = 0; m < 4; m++) {
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath(); ctx.arc(px + 206 + m * 42, py + 178, 11, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#334155'; ctx.fillRect(px + 404, py + 132, 114, 74);

    // Animated YOU & FLOORWALKER tracking dots strictly inside their clean zone lanes!
    const trackL = px + 62, trackR = px + pw - 62, trackY = py + 318;
    const curYouX = lerp(Math.max(trackL, lerp(trackL, trackR, youPos) - 64), lerp(trackL, trackR, youPos), ep);
    const curFwX = lerp(Math.max(trackL, lerp(trackL, trackR, fwPos) - 72), lerp(trackL, trackR, fwPos), ep);

    ctx.strokeStyle = 'rgba(239,68,68,0.75)'; ctx.lineWidth = 5; ctx.setLineDash([12, 8]);
    ctx.beginPath(); ctx.moveTo(trackL, trackY); ctx.lineTo(curFwX, trackY); ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#ef4444'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(curFwX, trackY, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    const fwLblX = clamp(curFwX, px + 118, px + pw - 118);
    ctx.fillStyle = 'rgba(5,7,14,0.90)'; ctx.beginPath(); ctx.roundRect(fwLblX - 96, trackY + 26, 192, 36, 8); ctx.fill();
    ctx.fillStyle = '#fca5a5'; ctx.font = '900 22px Consolas, monospace'; ctx.textAlign = 'center';
    ctx.fillText('FLOORWALKER', fwLblX, trackY + 51);

    ctx.fillStyle = '#38bdf8'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(curYouX, trackY - 62, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e0f2fe'; ctx.font = '900 24px Consolas, monospace';
    ctx.fillText('YOU', clamp(curYouX, px + 58, px + pw - 58), trackY - 88);

    // Bottom Floorplan Status Strip
    ctx.fillStyle = 'rgba(7,11,20,0.94)'; ctx.strokeStyle = lockdown ? '#ef4444' : '#475569'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(px + 16, py + ph - 76, pw - 32, 56, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = lockdown ? '#fca5a5' : (relief ? '#7dd3fc' : '#fde047');
    ctx.font = '900 24px Consolas, monospace'; ctx.textAlign = 'center';
    ctx.fillText(
      lockdown ? 'EXIT SEALED · RETURN TO AISLE' : (relief ? `${distM}M TO RAIN · OVERRIDE AHEAD` : `${distM}M TO SHUTTER · 4 MANNEQUINS`),
      px + pw * 0.5,
      py + ph - 39
    );
  }

  // ---- SCENE 10: fitting_mannequin_row (Staggered 3D Depth, Genuine 5th Figure Camouflage, Animated Head Turn & Extended Grounded Suit!) ----
  function drawFittingMannequinRow(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const mode = props.mode || 'aisle_dread';
    const ep = easeOutCubic(p);

    // Helper: Architectural dark department-store ceiling beams, track lighting rails & hanging aisle signage (ZERO 40% pitch-black void!)
    const drawStoreCeiling = (tintCol) => {
      ctx.fillStyle = '#0c0f18'; ctx.strokeStyle = '#04060b'; ctx.lineWidth = 4;
      for (const by of [185, 315]) {
        ctx.fillRect(0, by, W, 22); ctx.strokeRect(0, by, W, 22);
      }
      // Subtle angled overhead track-light rails & fixture canisters
      ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(85, 0); ctx.lineTo(320, 425); ctx.moveTo(W - 85, 0); ctx.lineTo(W - 320, 425); ctx.stroke();
      for (const [fx, fy] of [[185, 185], [265, 315], [W - 185, 185], [W - 265, 315]]) {
        ctx.fillStyle = '#141a28'; ctx.beginPath(); ctx.roundRect(fx - 18, fy - 12, 36, 26, 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = tintCol; ctx.beginPath(); ctx.arc(fx, fy + 10, 6, 0, Math.PI * 2); ctx.fill();
      }
      // Dim hanging boutique aisle placard well inside safe zone
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(465, 207); ctx.lineTo(465, 258); ctx.moveTo(685, 207); ctx.lineTo(685, 258); ctx.stroke();
      ctx.fillStyle = '#101622'; ctx.strokeStyle = 'rgba(148,163,184,0.28)'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.roundRect(435, 258, 280, 46, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(203,213,225,0.58)'; ctx.font = '800 20px Consolas, monospace'; ctx.textAlign = 'center';
      ctx.fillText('WOMENSWEAR · B', 575, 288);
    };

    // PART 2 BEAT 16 ('head_turn_ots'): OVER-THE-SHOULDER BEHIND HANNAH — EXTENDED GAUNT SUIT + REAL ANIMATED HEAD TURN FROM PROFILE TO EYE-LOCK!
    if (mode === 'head_turn_ots') {
      const floorY = 985;
      const bg = ctx.createLinearGradient(0, 0, 0, floorY);
      bg.addColorStop(0, '#14080d'); bg.addColorStop(0.55, '#1d1414'); bg.addColorStop(1, '#0e0b0c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, floorY);
      drawStoreCeiling('rgba(239,68,68,0.55)');
      drawOakParquetFloor(ctx, floorY, 'rgba(239,68,68,0.36)', 0.36, 0.25);

      // Soft background plaster mannequins standing firmly on floor
      drawPlasterMannequin(ctx, 180, floorY + 28, 0.72, { dressCol: '#1b2232', castShadowDir: -0.5 });
      drawPlasterMannequin(ctx, 895, floorY + 28, 0.72, { dressCol: '#241c24', castShadowDir: 0.5 });

      // Right-center Floorwalker: GAUNT SUIT EXTENDED CLEANLY PAST H+240 (ZERO floating jacket cutoff!)
      const fx = 595, fy = 625;
      drawFloorwalkerSuitShoulders(ctx, fx, fy, H + 260, 1.06, 'rgba(239,68,68,0.62)');

      // ANIMATED HEAD TURN: starts turned away in shadowed profile (p<0.28), rotating smoothly into a cold 3/4 dead-eyed lock (grin saved for Beat 17!)
      const turnP = easeOutCubic(clamp((p - 0.10) / 0.72, 0, 1));
      const fw = getFloorwalkerOrFallback(beat, clip);
      const fwClean = Object.assign({}, fw, { appearance: Object.assign({}, fw.appearance, { hairStyle: 'bald' }) });
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(lerp(-0.22, -0.02, turnP));
      ctx.scale(lerp(0.68, 0.94, turnP), 1.0); // physical horizontal turn out of profile!
      global.HorrorCharacters.drawCharacterRig(ctx, fwClean, {
        x: lerp(-28, -4, turnP), y: 0, scale: 1.06, t, macroFace: true, expressionOverride: 'scowl'
      });
      // Receding side shadow revealing his bloodshot eyes as his head rotates into crimson light!
      const shG = ctx.createLinearGradient(-170, -180, lerp(155, -25, turnP), 140);
      shG.addColorStop(0, 'rgba(5,7,14,0.94)'); shG.addColorStop(0.60, 'rgba(5,7,14,0.52)'); shG.addColorStop(1, 'rgba(5,7,14,0)');
      ctx.fillStyle = shG; ctx.fillRect(-190, -240, 380, 390);
      ctx.restore();

      // Foreground-left editorial silhouette of Hannah's burgundy coat shoulder & flowing black hair (kept cleanly clear of captions!)
      ctx.fillStyle = '#4f1014'; ctx.strokeStyle = '#040509'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-40, H); ctx.lineTo(-40, 1215); ctx.quadraticCurveTo(165, 1185, 255, 1385); ctx.lineTo(275, H); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0c0912';
      ctx.beginPath(); ctx.ellipse(95, 1110, 108, 128, -0.08, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(239,68,68,0.52)'; ctx.lineWidth = 3.6;
      ctx.beginPath(); ctx.arc(95, 1110, 106, -0.7, 0.7); ctx.stroke();
      return;
    }

    // PART 2 BEAT 17 ('head_turn_grin') & BEAT 18 ('mannequin_lunge'): DUTCH-TILT MEDIUM CLOSE-UP & AGGRESSIVE LUNGE (GAUNT SUIT + REAL EYE-LEVEL BACKGROUND MANNEQUINS!)
    if (mode === 'head_turn_grin' || mode === 'mannequin_lunge') {
      const isLunge = mode === 'mannequin_lunge';
      ctx.save();
      ctx.translate(W * 0.5, H * 0.5); ctx.rotate(isLunge ? 0.055 : -0.045); ctx.translate(-W * 0.5, -H * 0.5);

      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, isLunge ? '#2a070c' : '#140b0e');
      bg.addColorStop(0.55, isLunge ? '#1c080d' : '#1d1516');
      bg.addColorStop(1, '#07090f');
      ctx.fillStyle = bg; ctx.fillRect(-120, -120, W + 240, H + 240);

      // Tall eye-level soft-shadowed background mannequin silhouettes behind him (realistic depth scale — ZERO tiny doll heads!)
      ctx.save(); ctx.globalAlpha = 0.42;
      drawPlasterMannequin(ctx, 115, 1340, 1.48, { dressCol: '#0d121d', rimCol: 'rgba(239,68,68,0.28)' });
      drawPlasterMannequin(ctx, W - 115, 1340, 1.48, { dressCol: '#130e16', rimCol: 'rgba(239,68,68,0.34)' });
      ctx.restore();

      const fx = 468;
      const fy = isLunge ? lerp(645, 705, ep) : 635;
      const headScale = isLunge ? lerp(1.42, 1.72, ep) : 1.20;
      drawFloorwalkerSuitShoulders(ctx, fx, fy, H + 260, headScale, 'rgba(239,68,68,0.58)');

      const fw = getFloorwalkerOrFallback(beat, clip);
      const fwClean = Object.assign({}, fw, { appearance: Object.assign({}, fw.appearance, { hairStyle: 'bald' }) });
      const jawTalk = isLunge ? 0 : Math.sin(t * 16) * 2.5;
      global.HorrorCharacters.drawCharacterRig(ctx, fwClean, {
        x: fx,
        y: fy + jawTalk,
        scale: headScale,
        t: isLunge ? 0.35 : t,
        macroFace: true,
        expressionOverride: 'grin'
      });
      ctx.restore();
      return;
    }

    // PART 3 OPENING HOOK ('coat_throw'): Dramatic billowing burgundy coat whipping from foreground POV into menacing shadowed Floorwalker with connected bent suit arms!
    if (mode === 'coat_throw') {
      const floorY = 985;
      const bg = ctx.createLinearGradient(0, 0, 0, floorY);
      bg.addColorStop(0, '#24080d'); bg.addColorStop(1, '#120d10');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, floorY);
      drawStoreCeiling('rgba(239,68,68,0.58)');
      drawOakParquetFloor(ctx, floorY, 'rgba(239,68,68,0.44)', 0.40, 0.25);
      ctx.fillStyle = '#0e0a09'; ctx.fillRect(0, floorY - 20, W, 22);

      // Grounded plaster mannequins with directional floor cast shadows
      drawPlasterMannequin(ctx, 135, floorY + 75, 0.78, { dressCol: '#1e2536', castShadowDir: -0.6, rimCol: 'rgba(239,68,68,0.45)' });
      drawPlasterMannequin(ctx, 885, floorY + 72, 0.78, { dressCol: '#281e24', castShadowDir: 0.6, rimCol: 'rgba(239,68,68,0.45)' });

      // Menacing shadowed Floorwalker staggering backward with connected bent suit forearms & realistic proportional gloves (ZERO giant jazz hand!)
      const fwX = lerp(590, 668, ep);
      ctx.save();
      ctx.translate(fwX, floorY + 125);
      ctx.rotate(lerp(0.0, 0.12, ep));
      drawPlasterMannequin(ctx, 0, 0, 1.12, {
        isFloorwalker: true, camouflage: 0.0, headTilt: -0.16, blockPose: 'coat', castShadowDir: 0.8, rimCol: 'rgba(239,68,68,0.82)'
      });
      ctx.restore();

      // Dynamic billowing burgundy coat flying in an arc FROM bottom-left foreground straight into his face (with floor shadow & flapping sleeve!)
      const coatX = lerp(225, 565, ep);
      const coatY = lerp(895, 595, ep);
      ctx.fillStyle = 'rgba(3,4,8,0.46)';
      ctx.beginPath(); ctx.ellipse(coatX, floorY + 115, lerp(135, 95, ep), 22, 0, 0, Math.PI * 2); ctx.fill();

      // Subtle foreground bare throwing forearm entering bottom-left corner launching the coat!
      if (p < 0.72) {
        drawArticulatedHand5(ctx, lerp(145, 210, ep), lerp(1110, 1020, ep), 1.05, { rot: 0.55, sleeveCol: '#242936' });
      }

      ctx.save();
      ctx.translate(coatX, coatY);
      ctx.rotate(lerp(-0.42, 0.18, ep));
      ctx.scale(lerp(1.22, 0.94, ep), lerp(1.06, 0.88, ep));
      // Dynamic curved wool drapery folds & billowing trailing sleeves (NOT a rigid backpack!)
      ctx.strokeStyle = 'rgba(239,68,68,0.28)'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(-145, 55); ctx.quadraticCurveTo(-80, 12, -15, -8); ctx.stroke();
      const bG = ctx.createLinearGradient(-115, -95, 115, 125);
      bG.addColorStop(0, '#a82024'); bG.addColorStop(0.55, '#7a1519'); bG.addColorStop(1, '#3b090d');
      ctx.fillStyle = bG; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4.6;
      ctx.beginPath();
      ctx.moveTo(-98, -72);
      ctx.bezierCurveTo(-18, -112, 74, -82, 112, -24);
      ctx.bezierCurveTo(138, 36, 98, 124, 48, 148);
      ctx.quadraticCurveTo(-24, 102, -88, 128);
      ctx.bezierCurveTo(-142, 76, -138, -28, -98, -72);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Flapping collar, interior dark satin lining & blinking red RFID tag peeking from open pocket!
      ctx.fillStyle = '#2a080d';
      ctx.beginPath(); ctx.moveTo(-42, -52); ctx.quadraticCurveTo(22, -20, 48, 65); ctx.quadraticCurveTo(-12, 58, -58, 22); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#64748b'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.roundRect(-24, 24, 52, 30, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(12, 39, 8, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      return;
    }

    // AISLE VIEWS: 'aisle_dread' (4 staggered 3D mannequins + ceiling architecture) OR 'five_figures' (GENUINE dark-coat 5th figure camouflage + Hannah looking BACK in terror!)
    const isFive = mode === 'five_figures';
    const floorY = 985;
    const wg = ctx.createLinearGradient(0, 0, 0, floorY);
    wg.addColorStop(0, isFive ? '#16070b' : '#090d16'); wg.addColorStop(0.55, '#1d1714'); wg.addColorStop(1, '#110d0b');
    ctx.fillStyle = wg; ctx.fillRect(0, 0, W, floorY);
    drawStoreCeiling(isFive ? 'rgba(239,68,68,0.55)' : 'rgba(251,191,36,0.45)');

    drawOakParquetFloor(ctx, floorY, isFive ? 'rgba(239,68,68,0.36)' : 'rgba(251,191,36,0.28)', 0.32, 0.24);
    ctx.fillStyle = '#0f0b09'; ctx.fillRect(0, floorY - 22, W, 24);

    // Subtle feathered atmospheric floor light pool (NEVER exposing the 5th figure early!)
    const spotTargetX = isFive ? lerp(280, 745, easeOutCubic(clamp((p - 0.32) / 0.65, 0, 1))) : (440 + Math.sin(t * 1.6) * 210);
    const poolG = ctx.createRadialGradient(spotTargetX, floorY + 75, 22, spotTargetX, floorY + 75, 285);
    poolG.addColorStop(0, 'rgba(239,68,68,0.38)');
    poolG.addColorStop(0.55, 'rgba(239,68,68,0.14)');
    poolG.addColorStop(1, 'rgba(239,68,68,0)');
    ctx.fillStyle = poolG;
    ctx.beginPath(); ctx.ellipse(spotTargetX, floorY + 75, 285, 110, 0, 0, Math.PI * 2); ctx.fill();

    // 4 Staggered 3D-Depth Plaster Mannequins (varied heights, dress colors, head angles, crimson bounce & directional floor cast shadows!)
    drawPlasterMannequin(ctx, 138, floorY + 86, 0.84, { dressCol: '#242c3e', hemFlare: 78, headTilt: -0.06, castShadowDir: -0.6, rimCol: 'rgba(239,68,68,0.44)' });
    drawPlasterMannequin(ctx, 355, floorY + 26, 0.68, { dressCol: '#2e2228', hemFlare: 64, headTilt: 0.05, castShadowDir: -0.3, rimCol: 'rgba(239,68,68,0.36)' });
    drawPlasterMannequin(ctx, 565, floorY + 12, 0.62, { dressCol: '#1e2736', hemFlare: 70, headTilt: -0.04, castShadowDir: 0.3, rimCol: 'rgba(239,68,68,0.36)' });
    drawPlasterMannequin(ctx, 848, floorY + 74, 0.80, { dressCol: '#262129', hemFlare: 76, headTilt: 0.06, castShadowDir: 0.6, rimCol: 'rgba(239,68,68,0.44)' });

    if (isFive) {
      // GENUINE CAMOUFLAGE: 5th figure blends almost identically in deep dark overcoat silhouette at mannequin spacing/depth (scale 0.72), ONLY betraying subtle eye glints & slight tilt after p=0.52!
      const camVal = clamp(0.95 - Math.max(0, p - 0.48) * 0.85, 0.56, 0.95);
      const glintVal = clamp((p - 0.52) * 2.2, 0, 1);
      drawPlasterMannequin(ctx, 718, floorY + 46, 0.74, {
        isFloorwalker: true,
        camouflage: camVal,
        eyeGlint: glintVal,
        headTilt: lerp(0.0, -0.11, clamp((p - 0.48) / 0.52, 0, 1)),
        castShadowDir: 0.45,
        rimCol: 'rgba(239,68,68,0.52)'
      });

      // Foreground-left dark garment rack cover edge + Unified Adult Crouched Hannah looking BACK toward the 5th figure in genuine terror!
      ctx.fillStyle = '#181e2c'; ctx.strokeStyle = '#04060b'; ctx.lineWidth = 4.5;
      ctx.fillRect(-10, 445, 138, 690); ctx.strokeRect(-10, 445, 138, 690);
      ctx.fillStyle = '#64748b'; ctx.fillRect(118, 435, 14, 715); ctx.strokeRect(118, 435, 14, 715);

      drawHannahCrouchedCoat(ctx, 255, floorY + 128, 0.92, {
        flipX: true, view: 'three_quarter', terror: true, t, rimColor: 'rgba(239,68,68,0.68)', catchlight: '#fca5a5'
      });
    } else {
      ctx.fillStyle = 'rgba(3,4,8,0.72)';
      ctx.beginPath();
      ctx.moveTo(0, floorY + 115); ctx.lineTo(lerp(220, 540, ep), floorY + 175);
      ctx.lineTo(lerp(185, 490, ep), floorY + 285); ctx.lineTo(0, floorY + 260);
      ctx.closePath(); ctx.fill();
    }
  }

  // ---- SCENE 11: fitting_cash_desk (Unified Desk/Lamp/Fob Props, True 1-Point Perspective, Pull-Chain Click-Out & Distinct Under-Desk Climax!) ----
  function drawFittingCashDesk(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const mode = props.mode || 'overview';
    const ep = easeOutCubic(p);

    // PART 3 BEAT 14 ('lean_over_lamp'): CONSISTENT REALISTIC BANKER'S LAMP + IDENTICAL HORIZONTAL BRASS FOB — LEFT HAND PULLS CHAIN CLICKING LAMP OUT!
    if (mode === 'lean_over_lamp') {
      const lampOn = p < 0.48; // exact visual match to "THE DESK LAMP CLICKS OUT."!
      const chainPull = p >= 0.36 ? clamp((p - 0.36) / 0.14, 0, 1) : 0;
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, lampOn ? '#1a120a' : '#060305');
      bg.addColorStop(0.5, lampOn ? '#2c1e12' : '#0f0407');
      bg.addColorStop(1, '#040407');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

      // Consistent Dark-Oak Cash Desk Countertop + Recessed Front Wood Paneling & Oak Floor
      const deskY = 795;
      const topG = ctx.createLinearGradient(0, deskY - 210, 0, deskY);
      topG.addColorStop(0, lampOn ? '#3f291a' : '#160e0a'); topG.addColorStop(1, lampOn ? '#64432a' : '#22150f');
      ctx.fillStyle = topG; ctx.strokeStyle = '#050403'; ctx.lineWidth = 5.5;
      ctx.beginPath(); ctx.moveTo(-20, deskY); ctx.lineTo(W + 20, deskY); ctx.lineTo(W - 85, deskY - 225); ctx.lineTo(85, deskY - 225); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = lampOn ? '#261810' : '#100a07'; ctx.fillRect(0, deskY, W, H - deskY); ctx.strokeRect(0, deskY, W, H - deskY);
      ctx.strokeStyle = '#0b0705'; ctx.lineWidth = 5;
      for (const px of [58, 410, 762]) {
        ctx.fillStyle = lampOn ? '#1d120c' : '#0c0706'; ctx.fillRect(px, deskY + 46, 302, 540); ctx.strokeRect(px, deskY + 46, 302, 540);
      }
      drawOakParquetFloor(ctx, 1480, lampOn ? 'rgba(251,191,36,0.14)' : 'rgba(239,68,68,0.14)', 0.14, 0.28);

      if (!lampOn) {
        // Sudden darkness blackout wash + crimson emergency rim light after lamp plunges pitch dark!
        ctx.fillStyle = 'rgba(3,4,9,0.44)';
        ctx.fillRect(0, 0, W, H);
        const rG = ctx.createRadialGradient(468, 635, 30, 468, 660, 480);
        rG.addColorStop(0, 'rgba(239,68,68,0.28)'); rG.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = rG; ctx.fillRect(0, 260, W, 960);
      }

      // IDENTICAL Realistic-Scale Brass & Emerald-Glass Banker's Desk Lamp on Left-Center!
      drawBankersDeskLamp(ctx, 255, 680, 1.0, lampOn, chainPull);

      // LEFT white-gloved hand cleanly pinching the hanging brass pull-chain tassel (clear of the emerald shade!)
      drawArticulatedHand5(ctx, lerp(368, 336, easeOutCubic(clamp(p / 0.45, 0, 1))), 632 + chainPull * 18, 0.86, {
        gloved: true, gripPose: 'pull_chain', rot: Math.PI + 0.28, flipX: false
      });

      // IDENTICAL Horizontal 3D Brass SHUTTER / STAFF FOB unmistakably LIFTED UP off the desk!
      const fobY = lerp(680, 475, ep);
      drawBrassShutterFob(ctx, 645, fobY, -0.05, 0.94, { ledHot: true, shadow: p < 0.25 });
      drawArticulatedHand5(ctx, 715, fobY - 52, 0.96, {
        gloved: true, gripPose: 'clamp', rot: Math.PI - 0.16, flipX: true
      });
      return;
    }

    // UNDER-DESK POV LOOKING UP AS FLOORWALKER BENDS PROPERLY *UPSIDE-DOWN* OVER THE OAK COUNTER (Part 3 Beats 15-18!)
    // deskLipY = 496 -> Floorwalker's hands sit at y=512+, 140px+ cleanly BELOW Minimal HUD (y=286..356) even under tilt & zoom!
    if (mode.startsWith('lean_over_')) {
      const stage = mode.replace('lean_over_', ''); // 'eyes' | 'half' | 'grin' | 'lunge'
      const isLunge = stage === 'lunge';
      const isGrin = stage === 'grin';
      const isHalf = stage === 'half';
      const isEyes = stage === 'eyes';

      ctx.save();
      // DISTINCT camera angles & tilts across all 4 under-desk stages (ZERO twin/static frames!)
      if (isEyes) {
        ctx.translate(W * 0.5, H * 0.5); ctx.rotate(0.032); ctx.translate(-W * 0.5, -H * 0.5);
      } else if (isHalf) {
        ctx.translate(W * 0.5, H * 0.5); ctx.rotate(-0.044); ctx.scale(1.08, 1.08); ctx.translate(-W * 0.5, -H * 0.5);
      } else if (isGrin) {
        ctx.translate(W * 0.5, H * 0.5); ctx.rotate(-0.062); ctx.translate(-W * 0.5, -H * 0.5);
      } else if (isLunge) {
        ctx.translate(W * 0.5, H * 0.5); ctx.rotate(0.06); ctx.translate(-W * 0.5, -H * 0.5);
      }

      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, isHalf ? '#050204' : (isLunge ? '#2c060c' : '#18070c'));
      bg.addColorStop(0.50, isHalf ? '#070407' : '#120a0d');
      bg.addColorStop(1, '#040407');
      ctx.fillStyle = bg; ctx.fillRect(-160, -160, W + 320, H + 320);

      // Rich under-desk woodwork side cabinets, recessed oak joists, hanging cords & crimson light spill!
      ctx.fillStyle = isHalf ? '#0e0908' : '#1a110c'; ctx.strokeStyle = '#050403'; ctx.lineWidth = 6;
      ctx.fillRect(-60, -60, 148, H + 160); ctx.strokeRect(-60, -60, 148, H + 160);
      ctx.fillRect(W - 88, -60, 148, H + 160); ctx.strokeRect(W - 88, -60, 148, H + 160);
      ctx.strokeStyle = 'rgba(239,68,68,0.12)'; ctx.lineWidth = 3;
      ctx.strokeRect(118, 520, W - 236, 940);
      ctx.strokeStyle = '#0a0d16'; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.moveTo(116, 480); ctx.quadraticCurveTo(96, 780, 142, 1090); ctx.stroke();

      // Overhead crimson spill radiating around Floorwalker's inverted silhouette
      const spillG = ctx.createRadialGradient(468, 560, 35, 468, 720, isHalf ? 360 : 540);
      spillG.addColorStop(0, isHalf ? 'rgba(239,68,68,0.18)' : 'rgba(239,68,68,0.36)');
      spillG.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = spillG; ctx.fillRect(88, 480, W - 176, 920);

      // Detailed rim-lit silhouette of Hannah's head & flowing hair looking up (remains visibly readable in lean_over_half!)
      drawHannahForegroundSilhouette(ctx, isEyes ? 395 : 468, isHalf ? 1565 : 1495, isHalf ? 'rgba(239,68,68,0.52)' : 'rgba(239,68,68,0.68)');

      // Lowered oak overhang lip cleanly below Minimal HUD (deskLipY=496 -> hands sit at y=512+, 140px+ below HUD!)
      const deskLipY = 496;
      const fx = isEyes ? 530 : 468;
      const slideIn = easeOutCubic(p);

      // PROGRESSIVE INVERTED HORROR ESCALATION:
      //   1. lean_over_eyes: ONLY forehead + gleaming pale bloodshot eyes slide below deskLipY (mouth hidden above oak lip!)
      //   2. lean_over_half: deeper closed-mouth dead-eyed face emerging from pitch-black darkness (silent dread!)
      //   3. lean_over_grin: FULL inverted face + neck/collar/tie drop visibly BELOW deskLipY with wide bloodshot jagged grin!
      //   4. lean_over_lunge: explosive forward lunge into camera!
      const headY = isEyes
        ? lerp(420, 464, slideIn)
        : (isHalf
          ? lerp(486, 534, slideIn)
          : (isLunge ? lerp(642, 705, slideIn) : 648));
      const hScale = isLunge ? lerp(1.40, 1.58, slideIn) : (isEyes ? 1.16 : (isHalf ? 1.24 : 1.28));
      const speakJiggle = isGrin ? Math.sin(t * 15) * 3 : 0;

      ctx.save();
      ctx.beginPath(); ctx.rect(88, deskLipY - 2, W - 176, H - deskLipY + 120); ctx.clip();
      ctx.save();
      ctx.translate(fx, headY + speakJiggle);
      ctx.rotate(Math.PI); // PROPERLY UPSIDE-DOWN OVER THE DESK LIP!
      drawFloorwalkerSuitShoulders(ctx, 0, 0, 560, hScale, 'rgba(239,68,68,0.62)');
      const fw = getFloorwalkerOrFallback(beat, clip);
      const fwClean = Object.assign({}, fw, { appearance: Object.assign({}, fw.appearance, { hairStyle: 'bald' }) });
      global.HorrorCharacters.drawCharacterRig(ctx, fwClean, {
        x: 0, y: 0, scale: hScale, t: isLunge ? 0.35 : t, macroFace: true,
        expressionOverride: (isEyes || isHalf) ? 'scowl' : 'grin'
      });
      ctx.restore();

      // Deep darkness veil on Beat 16 ('lean_over_half' — "In the dark. Not a single sound.") leaving eerie eyes & Hannah rim readable!
      if (isHalf) {
        const darkV = ctx.createRadialGradient(fx, headY + 100 * hScale, 68, fx, headY + 75, 440);
        darkV.addColorStop(0, 'rgba(0,0,0,0.08)');
        darkV.addColorStop(0.52, 'rgba(4,4,8,0.58)');
        darkV.addColorStop(1, 'rgba(2,3,6,0.78)');
        ctx.fillStyle = darkV; ctx.fillRect(88, deskLipY, W - 176, H - deskLipY);
      }

      // Soft desk-overhang cast shadow falling across inverted collar & neck below deskLipY
      const lipSh = ctx.createLinearGradient(0, deskLipY, 0, deskLipY + 86);
      lipSh.addColorStop(0, 'rgba(3,4,8,0.86)');
      lipSh.addColorStop(0.55, 'rgba(3,4,8,0.32)');
      lipSh.addColorStop(1, 'rgba(3,4,8,0)');
      ctx.fillStyle = lipSh;
      ctx.fillRect(88, deskLipY, W - 176, 86);
      ctx.restore();

      // Heavy overhead dark-oak Cash Desk counter overhang sealing y = -160..deskLipY
      const topG = ctx.createLinearGradient(0, 0, 0, deskLipY);
      topG.addColorStop(0, '#0e0906'); topG.addColorStop(0.75, '#2b1c13'); topG.addColorStop(1, '#442d1e');
      ctx.fillStyle = topG; ctx.strokeStyle = '#050403'; ctx.lineWidth = 6;
      ctx.fillRect(-160, -160, W + 320, deskLipY + 160); ctx.strokeRect(-160, -160, W + 320, deskLipY + 160);
      ctx.strokeStyle = 'rgba(239,68,68,0.62)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(88, deskLipY); ctx.lineTo(W - 88, deskLipY); ctx.stroke();

      // CONNECTED full-length suited forearms + gripping white-gloved hands clamping BOTH sides of the desk lip (140px+ cleanly below HUD!)
      const lxH = isEyes ? 245 : 215;
      const rxH = isEyes ? 810 : 755;
      for (const [hx, flip, rOff] of [[lxH, false, 0.14], [rxH, true, -0.14]]) {
        ctx.fillStyle = '#111827'; ctx.strokeStyle = '#04060b'; ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.roundRect(hx - 36, -180, 72, deskLipY + 186, 10); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath(); ctx.roundRect(hx - 28, deskLipY - 6, 56, 16, 4); ctx.fill(); ctx.stroke();
        drawArticulatedHand5(ctx, hx, deskLipY + 28, 0.94, { gloved: true, gripPose: 'clamp', rot: Math.PI + rOff, flipX: flip, extendArm: false });
      }
      ctx.restore();
      return;
    }

    // MACRO MODES ON OAK DESK EDGE: 'fob_bait' (hand places fob & COMPLETELY WITHDRAWS OFF-SCREEN!) & 'fob_grab' (3D curved wrist clamp + yank back!)
    if (mode === 'fob_bait' || mode === 'fob_grab') {
      const isGrab = mode === 'fob_grab';
      ctx.save();
      if (isGrab) {
        // Dynamic tense Dutch-angle macro on wrist clamp!
        ctx.translate(W * 0.5, H * 0.5); ctx.rotate(-0.045); ctx.translate(-W * 0.5, -H * 0.5);
      }

      const bg = ctx.createLinearGradient(0, 0, 0, 740);
      bg.addColorStop(0, isGrab ? '#23080d' : '#0a0e18'); bg.addColorStop(1, '#191310');
      ctx.fillStyle = bg; ctx.fillRect(-100, -100, W + 200, 860);

      // Consistent 3/4 Oak Desk Countertop + Recessed Wood Paneling & Parquet Floor
      const deskY = 795;
      const topG = ctx.createLinearGradient(0, deskY - 220, 0, deskY);
      topG.addColorStop(0, '#3a2618'); topG.addColorStop(1, '#5c3e28');
      ctx.fillStyle = topG; ctx.strokeStyle = '#050403'; ctx.lineWidth = 5.5;
      ctx.beginPath(); ctx.moveTo(-40, deskY); ctx.lineTo(W + 40, deskY); ctx.lineTo(W - 85, deskY - 225); ctx.lineTo(85, deskY - 225); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#241710'; ctx.fillRect(-40, deskY, W + 80, H - deskY + 120); ctx.strokeRect(-40, deskY, W + 80, H - deskY + 120);
      ctx.strokeStyle = '#100a06'; ctx.lineWidth = 5;
      for (const px of [58, 410, 762]) {
        ctx.fillStyle = '#1b110b'; ctx.fillRect(px, deskY + 46, 302, 540); ctx.strokeRect(px, deskY + 46, 302, 540);
      }
      ctx.fillStyle = '#130c08'; ctx.fillRect(-40, 1420, W + 80, H - 1420 + 120);
      drawOakParquetFloor(ctx, 1480, 'rgba(239,68,68,0.16)', 0.16, 0.28);

      // IDENTICAL Realistic-Scale Brass Banker's Desk Lamp seated cleanly on left-center of countertop!
      drawBankersDeskLamp(ctx, 215, 650, 0.94, true, 0);

      // IDENTICAL Horizontal 3D Brass SHUTTER / STAFF FOB seated cleanly in warm lamp light!
      drawBrassShutterFob(ctx, 565, 675, -0.06, 0.96, { ledHot: true });

      if (isGrab) {
        // Phase 1 (0..0.38): Hannah creeps up toward lonely fob; Phase 2 (0.38..0.64): Floorwalker SNAPS down clamping wrist; Phase 3 (0.66..1.0): she yanks back!
        const reachP = easeOutCubic(clamp(p / 0.38, 0, 1));
        const clampP = easeOutCubic(clamp((p - 0.34) / 0.22, 0, 1));
        const yankP = easeOutCubic(clamp((p - 0.68) / 0.32, 0, 1));
        const hY = lerp(960, 760, reachP) + yankP * 115;
        drawArticulatedHand5(ctx, 430, hY, 1.15, { rot: 0.22, sleeveCol: '#242936', floorShadow: true });
        if (p > 0.30) {
          // 100% SOLID WHITE-GLOVED FLOORWALKER HAND snapping down fast & VISIBLY WRAPPING curved fingers tightly around her wrist!
          const fwY = lerp(310, hY + 26, clampP);
          drawArticulatedHand5(ctx, 442, fwY, 1.24, {
            gloved: true, gripPose: 'clamp', rot: Math.PI - 0.16, flipX: true
          });
        }
      } else {
        // Bait beat ('fob_bait'): White-gloved hand places fob (0..0.28) then COMPLETELY WITHDRAWS OFF-SCREEN (0.28..0.62) so the fob sits temptingly ALONE!
        const wP = easeOutCubic(clamp((p - 0.24) / 0.42, 0, 1));
        if (wP < 0.98) {
          drawArticulatedHand5(ctx, lerp(610, 890, wP), lerp(615, -180, wP), 1.06, {
            gloved: true, rot: Math.PI - 0.26, flipX: true
          });
        }
      }
      ctx.restore();
      return;
    }

    // STANDING TRUE 1-POINT PERSPECTIVE CASH DESK MODES: 'overview' (Part 2) & 'vault_override' (Part 3)
    const isVault = mode === 'vault_override';
    ctx.save();
    if (isVault) {
      // Dynamic low forward-vaulting motion tilt across counter toward override switch!
      ctx.translate(W * 0.5, H * 0.5); ctx.rotate(-0.036); ctx.scale(lerp(1.0, 1.09, ep), lerp(1.0, 1.09, ep)); ctx.translate(-W * 0.5, -H * 0.5);
    }
    const floorY = 1045;
    const bg = ctx.createLinearGradient(0, 0, 0, floorY);
    bg.addColorStop(0, '#090d16'); bg.addColorStop(0.55, '#191513'); bg.addColorStop(1, '#100d0b');
    ctx.fillStyle = bg; ctx.fillRect(-100, -100, W + 200, floorY + 100);

    // Recessed background Fire Exit doorway & shutter cleanly mounted in back wall
    ctx.fillStyle = '#0f172a'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4.5;
    ctx.fillRect(632, 465, 200, 320); ctx.strokeRect(632, 465, 200, 320);
    for (let sy = 492; sy < 780; sy += 24) { ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(636, sy); ctx.lineTo(828, sy); ctx.stroke(); }
    ctx.fillStyle = '#15803d'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(632, 408, 200, 48, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f0fdf4'; ctx.font = '900 22px Consolas, monospace'; ctx.textAlign = 'center';
    ctx.fillText('EXIT · 4M', 732, 440);

    drawOakParquetFloor(ctx, floorY, 'rgba(251,191,36,0.16)', 0.16, 0.25);

    // TRUE 1-POINT PERSPECTIVE DARK-OAK CASH DESK aligned cleanly with floor planks & grounded base shadow (ZERO skewed hovering trapezoid!)
    const deskL = 78, deskR = 824, deskTopY = 748, deskBotY = 1055;
    ctx.fillStyle = 'rgba(3,4,8,0.86)';
    ctx.fillRect(deskL - 12, deskBotY - 12, deskR - deskL + 24, 34);

    // Receding 1-point perspective oak desktop converging toward vanishing center (468, 520)
    const slabG = ctx.createLinearGradient(0, deskTopY - 96, 0, deskTopY);
    slabG.addColorStop(0, '#3a2517'); slabG.addColorStop(1, '#5d3e28');
    ctx.fillStyle = slabG; ctx.strokeStyle = '#050403'; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(deskL, deskTopY); ctx.lineTo(deskR, deskTopY);
    ctx.lineTo(deskR - 64, deskTopY - 92); ctx.lineTo(deskL + 64, deskTopY - 92);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Front paneled oak desk facade + recessed wood moldings + dark kickplate (cleanly ABOVE captions y=1070!)
    ctx.fillStyle = '#2d1e14';
    ctx.fillRect(deskL, deskTopY, deskR - deskL, deskBotY - deskTopY);
    ctx.strokeRect(deskL, deskTopY, deskR - deskL, deskBotY - deskTopY);
    ctx.strokeStyle = '#120b07'; ctx.lineWidth = 4;
    for (const px of [104, 342, 580]) {
      ctx.fillStyle = '#21150d'; ctx.fillRect(px, deskTopY + 26, 214, deskBotY - deskTopY - 76); ctx.strokeRect(px, deskTopY + 26, 214, deskBotY - deskTopY - 76);
    }
    ctx.fillStyle = '#0c0806';
    ctx.fillRect(deskL, deskBotY - 34, deskR - deskL, 34);

    // CONSISTENT BANKER'S DESK LAMP on far-left corner of counter (matches Beats 12-14 continuity!)
    drawBankersDeskLamp(ctx, 165, deskTopY - 42, 0.42, true, 0);

    // Center-Left Prop: Angled POS Monitor on Swivel Stand (CONSISTENT status 'BOOTH 06: LOCKED' matching Part 3 audit log!)
    ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4.2;
    ctx.beginPath(); ctx.ellipse(375, deskTopY - 40, 48, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillRect(356, deskTopY - 98, 38, 58); ctx.strokeRect(356, deskTopY - 98, 38, 58);
    ctx.beginPath(); ctx.roundRect(238, deskTopY - 268, 274, 184, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#06111d';
    ctx.beginPath(); ctx.roundRect(250, deskTopY - 256, 250, 160, 7); ctx.fill();
    ctx.fillStyle = '#fde047'; ctx.font = '900 20px Consolas, monospace'; ctx.textAlign = 'center';
    ctx.fillText('CLOSING COUNT', 375, deskTopY - 216);
    ctx.fillStyle = '#ef4444'; ctx.font = '900 24px Consolas, monospace';
    ctx.fillText('1 ITEM MISSING', 375, deskTopY - 170);
    ctx.fillStyle = '#fca5a5'; ctx.font = '800 18px Consolas, monospace';
    ctx.fillText('BOOTH 06 · LOCKED', 375, deskTopY - 126);

    // Right Counter Prop: Realistic Brushed-Steel Recessed Green Shutter Override Switch Plate (ZERO toy gumdrop!)
    const btnX = 665, btnY = deskTopY - 56;
    const bgG = ctx.createRadialGradient(btnX, btnY, 10, btnX, btnY, 110);
    bgG.addColorStop(0, 'rgba(34,197,94,0.44)'); bgG.addColorStop(1, 'rgba(34,197,94,0)');
    ctx.fillStyle = bgG; ctx.beginPath(); ctx.ellipse(btnX, btnY + 6, 110, 48, 0, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#334155'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(btnX - 84, btnY - 38, 168, 72, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#0f172a'; ctx.fillRect(btnX - 68, btnY - 26, 136, 30);
    ctx.fillStyle = '#16a34a'; ctx.strokeStyle = '#86efac'; ctx.lineWidth = 3;
    ctx.fillRect(btnX - 46, btnY - 22, 92, 22); ctx.strokeRect(btnX - 46, btnY - 22, 92, 22);
    ctx.fillStyle = '#dcfce7'; ctx.font = '900 17px Consolas, monospace'; ctx.textAlign = 'center';
    ctx.fillText('SHUTTER OVERRIDE', btnX, btnY + 22);

    if (isVault) {
      // Dynamic foreground vaulting arm reaching from lower-right across desktop to slap override + green trigger pulse!
      drawArticulatedHand5(ctx, lerp(785, btnX + 8, ep), lerp(955, btnY + 26, ep), 1.16, {
        rot: -0.34, sleeveCol: '#242936', floorShadow: true
      });
      if (p > 0.42) {
        const rr = 26 + ((p - 0.42) * 210);
        ctx.strokeStyle = `rgba(34,197,94,${Math.max(0, 1 - (rr - 26) / 120)})`; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(btnX, btnY - 10, rr, 0, Math.PI * 2); ctx.stroke();
      }
    }
    ctx.restore();
  }

  // ---- SCENE 12: fitting_tag_macro (Pocket Reveal with Burgundy Cuffs, Off-Center Held-Pocket Realization & Unique Coat-Yank Cliffhanger!) ----
  function drawFittingTagMacro(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const mode = props.mode || 'pocket_reveal';
    const pulse = 0.5 + 0.5 * Math.sin(t * 14);
    const ep = easeOutCubic(p);

    // PART 2 BEAT 18 NEW FINALE ('coat_yank_cliffhanger'): UNIQUE HIGH-IMPACT STINGER — FLOORWALKER'S GLOVED HAND GRABBING HER BURGUNDY COLLAR AS SHUTTER SLAMS!
    if (mode === 'coat_yank_cliffhanger') {
      ctx.save();
      ctx.translate(W * 0.5, H * 0.5); ctx.rotate(0.052); ctx.translate(-W * 0.5, -H * 0.5);
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#2a060b'); bg.addColorStop(0.55, '#16070c'); bg.addColorStop(1, '#060509');
      ctx.fillStyle = bg; ctx.fillRect(-120, -120, W + 240, H + 240);

      // Strobing crimson EAS corridor glare behind Hannah
      const strobeG = ctx.createRadialGradient(240, 560, 40, 468, 680, 620);
      strobeG.addColorStop(0, `rgba(239,68,68,${0.48 + pulse * 0.34})`); strobeG.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = strobeG; ctx.fillRect(-120, -120, W + 240, H + 240);

      // Hannah yanked sharply leftward in terror (3/4 profile looking back toward the attacking hand!)
      drawHannahBust(ctx, lerp(545, 485, ep), 785, 1.18, {
        view: 'over_shoulder_left',
        coatMode: 'burgundy',
        terror: true,
        extendBottom: true,
        t,
        rimColor: 'rgba(239,68,68,0.88)',
        catchlight: '#fca5a5'
      });

      // Floorwalker's massive white-gloved hand & tailored navy sleeve lunging in from frame-left clamping directly onto her burgundy coat collar/shoulder!
      drawArticulatedHand5(ctx, lerp(175, 405, ep), 925, 1.48, {
        gloved: true, gripPose: 'clamp', rot: 1.56, flipX: false, extendArm: true
      });
      ctx.restore();
      return;
    }

    // PART 2 BEAT 13 ('face_red_realization'): ZERO CHEST NAMETAG! Dramatic 3/4 portrait lit harsh crimson from below as her hand holds up the open pocket lining + blinking tag!
    if (mode === 'face_red_realization') {
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#0a080c'); bg.addColorStop(0.55, '#1d0a0f'); bg.addColorStop(1, '#080507');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

      // Dramatic side-angled crimson alarm lighting from lower-right pocket tag!
      const redUp = ctx.createRadialGradient(640, 960, 28, 520, 740, 580);
      redUp.addColorStop(0, `rgba(239,68,68,${0.54 + pulse * 0.30})`);
      redUp.addColorStop(1, 'rgba(239,68,68,0)');
      ctx.fillStyle = redUp; ctx.fillRect(0, 260, W, 1020);

      // Off-center sculpted 3/4 Hannah staring horrified toward the aisle (ZERO floating chest badge!)
      drawHannahBust(ctx, 415, 765, 1.14, {
        view: 'three_quarter',
        coatMode: 'burgundy',
        terror: true,
        extendBottom: true,
        t,
        rimColor: `rgba(239,68,68,${0.62 + pulse * 0.34})`,
        catchlight: '#ef4444'
      });

      // Foreground-right pulled-out burgundy wool coat pocket held up in her trembling bare hand — blinking red RFID tag pinned inside!
      const jitter = Math.sin(t * 28) * 3.5;
      ctx.save();
      ctx.translate(685 + jitter, 935);
      // Folded burgundy wool pocket corner
      ctx.fillStyle = '#5b1116'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4.6;
      ctx.beginPath();
      ctx.moveTo(-125, 160); ctx.quadraticCurveTo(-135, -35, -45, -72);
      ctx.quadraticCurveTo(85, -82, 138, 12); ctx.lineTo(148, 220); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Hard plastic RFID security tag pinned visibly inside pocket lining (matches Beat 12 scale!)
      ctx.rotate(-0.14);
      ctx.fillStyle = '#64748b';
      ctx.beginPath(); ctx.roundRect(-84, -38, 168, 76, 14); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e2e8f0'; ctx.beginPath(); ctx.arc(-44, 0, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = `rgba(239,68,68,${0.65 + pulse * 0.35})`;
      ctx.beginPath(); ctx.arc(54, -12, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f8fafc'; ctx.font = '900 18px Consolas, monospace'; ctx.textAlign = 'center';
      ctx.fillText('ITEM 4/4', 14, 10);
      ctx.restore();
      drawArticulatedHand5(ctx, 635 + jitter, 1008, 0.94, { rot: 0.44, flipX: false, sleeveCol: '#6b1419' });
      return;
    }

    // PART 2 BEAT 12 ('pocket_reveal') & BEAT 18 CUT ('gloved_grab'): Shifted cleanly BELOW top-left HUD (y=470..990), BURGUNDY wool cuffs (ZERO beige!), 3D pinned RFID tag!
    const wg = ctx.createLinearGradient(0, 0, W, H);
    wg.addColorStop(0, '#5b1116'); wg.addColorStop(0.45, '#8b1c20'); wg.addColorStop(1, '#3b0a0e');
    ctx.fillStyle = wg; ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = 'rgba(20,4,6,0.58)'; ctx.lineWidth = 6;
    for (const fx of [145, 340, 770, 935]) {
      ctx.beginPath(); ctx.moveTo(fx, 0); ctx.quadraticCurveTo(fx - 32, H * 0.45, fx + 24, H); ctx.stroke();
    }
    const liningG = ctx.createLinearGradient(160, 470, 780, 990);
    liningG.addColorStop(0, '#360a10'); liningG.addColorStop(0.5, '#4c0f18'); liningG.addColorStop(1, '#22060a');
    ctx.fillStyle = liningG; ctx.strokeStyle = '#050406'; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(125, 488);
    ctx.bezierCurveTo(320, 430, 610, 438, 820, 512);
    ctx.bezierCurveTo(835, 710, 790, 920, 710, 985);
    ctx.bezierCurveTo(505, 1025, 295, 1005, 175, 935);
    ctx.bezierCurveTo(105, 790, 100, 610, 125, 488);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Stitched pocket seam along rim
    ctx.strokeStyle = 'rgba(254,202,202,0.28)'; ctx.lineWidth = 3; ctx.setLineDash([12, 8]);
    ctx.beginPath(); ctx.moveTo(152, 506); ctx.quadraticCurveTo(465, 456, 792, 526); ctx.stroke();
    ctx.setLineDash([]);

    // Sculpted 3D Grey Magnetic EAS RFID Security Tag riveted through burgundy wool with visible steel pin clutch!
    const tx = 468, ty = 720;
    const ledGlow = ctx.createRadialGradient(tx + 125, ty - 38, 12, tx + 125, ty - 38, 250);
    ledGlow.addColorStop(0, `rgba(239,68,68,${0.55 + pulse * 0.42})`); ledGlow.addColorStop(1, 'rgba(239,68,68,0)');
    ctx.fillStyle = ledGlow; ctx.fillRect(tx - 160, ty - 280, 540, 540);

    ctx.save();
    ctx.translate(tx, ty); ctx.rotate(-0.06);
    ctx.fillStyle = 'rgba(4,4,8,0.74)';
    ctx.beginPath(); ctx.ellipse(12, 34, 210, 98, 0, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.roundRect(-194, -72, 388, 174, 34); ctx.fill(); ctx.stroke();
    const tg = ctx.createLinearGradient(-194, -88, 194, 84);
    tg.addColorStop(0, '#cbd5e1'); tg.addColorStop(0.5, '#64748b'); tg.addColorStop(1, '#334155');
    ctx.fillStyle = tg;
    ctx.beginPath(); ctx.roundRect(-194, -88, 388, 172, 34); ctx.fill(); ctx.stroke();

    // Raised metallic pin clutch dome on left
    ctx.fillStyle = '#e2e8f0'; ctx.beginPath(); ctx.arc(-114, -2, 58, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#475569'; ctx.beginPath(); ctx.arc(-114, -2, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.arc(-122, -10, 8, 0, Math.PI * 2); ctx.fill();

    // Blinking crimson LED
    ctx.fillStyle = `rgba(239,68,68,${0.62 + pulse * 0.38})`;
    ctx.beginPath(); ctx.arc(148, -44, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Crisp mobile-legible high-contrast Alder & Finch tag sticker
    ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(-38, -58, 166, 118, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#991b1b'; ctx.fillRect(-36, -56, 162, 35);
    ctx.fillStyle = '#ffffff'; ctx.font = '900 20px Consolas, monospace'; ctx.textAlign = 'center';
    ctx.fillText('RFID TAG', 45, -31);
    ctx.fillStyle = '#0f172a'; ctx.font = '900 32px Consolas, monospace';
    ctx.fillText('ITEM 4/4', 45, 11);
    ctx.fillStyle = '#b91c1c'; ctx.font = '900 24px Consolas, monospace';
    ctx.fillText('BOOTH 6', 45, 46);
    ctx.restore();

    if (mode === 'gloved_grab') {
      drawArticulatedHand5(ctx, lerp(855, 610, ep), 725, 1.44, {
        gloved: true, gripPose: 'clamp', rot: -1.42, flipX: true, extendArm: true
      });
    } else {
      // Articulated bare hands with nervous tremor emerging from BURGUNDY wool coat sleeves (ZERO beige cuffs!)
      const tug = Math.sin(t * 16) * 5;
      drawArticulatedHand5(ctx, 148 - tug, 725, 1.06, { rot: 1.38, flipX: true, sleeveCol: '#6b1419' });
      drawArticulatedHand5(ctx, 795 + tug, 745, 1.06, { rot: -1.32, flipX: false, sleeveCol: '#6b1419' });
    }
  }

  // ---- SCENE 13: fitting_cctv_monitor (Strictly Inside x:56..824 Safe Zone, True 1-Point Perspective Keyboard on Horizontal Oak Desk, Punchy Large Typography!) ----
  function drawFittingCctvMonitor(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const mode = props.mode || 'roster_log';
    const hasRule = !!(beat && beat.rule);
    const pulse = 0.5 + 0.5 * Math.sin(t * 10);
    const isTwist = mode === 'timestamp_twist';

    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#070a12'); bg.addColorStop(0.55, '#12151f'); bg.addColorStop(1, '#090706');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    // Visible Horizontal Oak Cash Desk Top receding in 1-point perspective (y=965..1140) + Front Facade!
    const topY = 965, frontY = 1235;
    const dG = ctx.createLinearGradient(0, topY, 0, frontY);
    dG.addColorStop(0, '#362316'); dG.addColorStop(1, '#583a25');
    ctx.fillStyle = dG; ctx.strokeStyle = '#050403'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-20, frontY); ctx.lineTo(W + 20, frontY); ctx.lineTo(W - 60, topY); ctx.lineTo(60, topY); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1e130c'; ctx.fillRect(0, frontY, W, H - frontY); ctx.strokeRect(0, frontY, W, H - frontY);

    // Monitor Swivel Base seated firmly ON the horizontal oak countertop
    ctx.fillStyle = 'rgba(3,4,8,0.72)';
    ctx.beginPath(); ctx.ellipse(440, 1022, 138, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.ellipse(440, 1014, 124, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(394, 912, 92, 102); ctx.strokeRect(394, 912, 92, 102);

    // TRUE 1-POINT PERSPECTIVE FORESHORTENED KEYBOARD lying FLAT on the oak desk surface (ZERO vertical wall-nailed Escher rectangle!)
    const kbTopY = 1045, kbBotY = 1175;
    ctx.fillStyle = 'rgba(3,4,8,0.68)';
    ctx.beginPath(); ctx.moveTo(118, kbBotY + 14); ctx.lineTo(762, kbBotY + 14); ctx.lineTo(724, kbTopY + 8); ctx.lineTo(156, kbTopY + 8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#111827'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(112, kbBotY); ctx.lineTo(768, kbBotY); ctx.lineTo(722, kbTopY); ctx.lineTo(158, kbTopY); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Foreshortened trapezoidal keycap rows with subtle blue/red monitor bounce sheen!
    for (let row = 0; row < 4; row++) {
      const r0 = row / 4, r1 = (row + 0.78) / 4;
      const y0 = lerp(kbTopY + 12, kbBotY - 10, r0);
      const y1 = lerp(kbTopY + 12, kbBotY - 10, r1);
      const xl0 = lerp(176, 132, r0), xr0 = lerp(704, 748, r0);
      const xl1 = lerp(176, 132, r1), xr1 = lerp(704, 748, r1);
      for (let col = 0; col < 11; col++) {
        const c0 = col / 11 + 0.012, c1 = (col + 0.86) / 11;
        ctx.fillStyle = (row === 0 && col === 10) ? '#991b1b' : '#1e293b';
        ctx.strokeStyle = '#05070e'; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(lerp(xl0, xr0, c0), y0); ctx.lineTo(lerp(xl0, xr0, c1), y0);
        ctx.lineTo(lerp(xl1, xr1, c1), y1); ctx.lineTo(lerp(xl1, xr1, c0), y1);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
    }

    // Monitor Chassis STRICTLY INSIDE x: 56..824 (64px right-rail safety margin even under zoom!) and y: 468..918 (30px clean below RULE 1!)
    const mX = 56, mW = 768;
    const mY = hasRule ? 468 : 404;
    const mH = hasRule ? 462 : 526;
    ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.roundRect(mX, mY, mW, mH, 16); ctx.fill(); ctx.stroke();

    const sX = mX + 18, sY = mY + 18, sW = mW - 36, sH = mH - 44;
    ctx.fillStyle = '#050c14'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(sX, sY, sW, sH, 10); ctx.fill(); ctx.stroke();

    // Animated subtle CRT phosphor scanline sweep
    ctx.fillStyle = 'rgba(56,189,248,0.04)';
    const scanOff = Math.floor(t * 28) % 8;
    for (let ly = sY + scanOff; ly < sY + sH; ly += 8) ctx.fillRect(sX, ly, sW, 2);

    // Live-advancing POS clock matching actual video elapsed seconds!
    const liveSec = Math.min(59, Math.max(0, Math.floor(t)));
    const liveClockStr = mode === 'all_six_cleared' ? '22:47:00' : `22:46:${String(liveSec).padStart(2, '0')}`;

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(sX + 2, sY + 2, sW - 4, 48);
    ctx.fillStyle = '#38bdf8'; ctx.font = '900 22px Consolas, monospace'; ctx.textAlign = 'left';
    ctx.fillText('ALDER & FINCH · SECURITY POS', sX + 16, sY + 33);
    ctx.fillStyle = '#ef4444'; ctx.textAlign = 'right';
    ctx.fillText(liveClockStr, sX + sW - 16, sY + 33);

    if (mode === 'roster_log') {
      const rows = [
        ['BOOTHS 01–04', '4 COATS LOGGED ✓', false],
        ['BOOTH 05', 'COAT LOGGED ✓', false],
        ['BOOTH 06', 'HANNAH · LOCKED', true]
      ];
      rows.forEach(([bName, status, isSix], idx) => {
        const ry = sY + 72 + idx * 124;
        const scanHighlight = Math.floor(p * 3) === idx;
        ctx.fillStyle = isSix ? `rgba(220,38,38,${0.34 + pulse * 0.24})` : (scanHighlight ? 'rgba(56,189,248,0.18)' : 'rgba(15,23,42,0.78)');
        ctx.strokeStyle = isSix ? '#ef4444' : (scanHighlight ? '#38bdf8' : '#334155'); ctx.lineWidth = isSix ? 4 : 2.5;
        ctx.beginPath(); ctx.roundRect(sX + 18, ry, sW - 36, 98, 10); ctx.fill(); ctx.stroke();
        ctx.fillStyle = isSix ? '#ffffff' : '#cbd5e1';
        ctx.font = '900 32px Consolas, monospace'; ctx.textAlign = 'left';
        ctx.fillText(bName, sX + 36, ry + 60);
        ctx.fillStyle = isSix ? '#fca5a5' : '#86efac';
        ctx.font = '900 28px Consolas, monospace'; ctx.textAlign = 'right';
        ctx.fillText(status, sX + sW - 36, ry + 60);
      });
    } else if (isTwist) {
      // ENLARGED 1.6x SINGLE-GLANCE AUDIT LOG (ZERO microscopic text — instant phone readability!)
      const ambFlash = 0.55 + 0.45 * Math.sin(t * 14);
      ctx.fillStyle = `rgba(245,158,11,${0.24 + ambFlash * 0.24})`;
      ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.roundRect(sX + 16, sY + 62, sW - 32, 52, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fde68a'; ctx.font = '900 25px Consolas, monospace'; ctx.textAlign = 'center';
      ctx.fillText('⚠ STORE CLOSED: 22:30', sX + sW * 0.5, sY + 96);

      const cards = [
        { y: sY + 132, time: '22:44', msg: 'STAFF FOB -> LOCKED SHUTTERS', hot: true },
        { y: sY + 272, time: '22:46', msg: 'OVERRIDE CANCELLED (BOOTH 6)', hot: true }
      ];
      for (const c of cards) {
        ctx.fillStyle = `rgba(220,38,38,${0.30 + pulse * 0.22})`;
        ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.roundRect(sX + 16, c.y, sW - 32, 118, 10); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fde047';
        ctx.font = '900 38px Consolas, monospace'; ctx.textAlign = 'left';
        ctx.fillText(c.time, sX + 32, c.y + 48);
        ctx.fillStyle = '#ffffff'; ctx.font = '900 26px Consolas, monospace';
        ctx.fillText(c.msg, sX + 32, c.y + 94);
      }
    } else {
      // 'all_six_cleared' (Part 3 Beat 18 Rapid-Cut — high-impact green/crimson monitor stinger!)
      ctx.fillStyle = 'rgba(22,163,74,0.24)'; ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.roundRect(sX + 24, sY + 86, sW - 48, 226, 16); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#86efac'; ctx.font = '900 32px Consolas, monospace'; ctx.textAlign = 'center';
      ctx.fillText('CLOSING COUNT COMPLETE', sX + sW * 0.5, sY + 158);
      ctx.fillStyle = '#ffffff'; ctx.font = '900 76px Consolas, monospace';
      ctx.fillText('6 / 6', sX + sW * 0.5, sY + 258);
      ctx.fillStyle = '#fca5a5'; ctx.font = '900 28px Consolas, monospace';
      ctx.fillText('BOOTH 06: HANNAH — LOCKED ✓', sX + sW * 0.5, sY + 382);
    }
  }

  function drawFittingScene(ctx, scene, beat, clip, p, t) {
    switch (scene) {
      case 'fitting_booth_interior':
        drawFittingBoothInterior(ctx, beat, clip, p, t);
        return true;
      case 'fitting_threeway_mirror':
        drawFittingThreewayMirror(ctx, beat, clip, p, t);
        return true;
      case 'fitting_door_gap':
        drawFittingDoorGap(ctx, beat, clip, p, t);
        return true;
      case 'fitting_corridor_blueprint':
        drawFittingCorridorBlueprint(ctx, beat, clip, p, t);
        return true;
      case 'fitting_phone_alarm':
        drawFittingPhoneAlarm(ctx, beat, clip, p, t);
        return true;
      case 'fitting_latch_hook_macro':
        drawFittingLatchHookMacro(ctx, beat, clip, p, t);
        return true;
      case 'fitting_sales_floor':
        drawFittingSalesFloor(ctx, beat, clip, p, t);
        return true;
      case 'fitting_exit_gate':
        drawFittingExitGate(ctx, beat, clip, p, t);
        return true;
      case 'fitting_floor_blueprint':
        drawFittingFloorBlueprint(ctx, beat, clip, p, t);
        return true;
      case 'fitting_mannequin_row':
        drawFittingMannequinRow(ctx, beat, clip, p, t);
        return true;
      case 'fitting_cash_desk':
        drawFittingCashDesk(ctx, beat, clip, p, t);
        return true;
      case 'fitting_tag_macro':
        drawFittingTagMacro(ctx, beat, clip, p, t);
        return true;
      case 'fitting_cctv_monitor':
        drawFittingCctvMonitor(ctx, beat, clip, p, t);
        return true;
      default:
        return false;
    }
  }

  global.HorrorFittingScenes = {
    drawFittingScene,
    drawFittingBoothInterior,
    drawFittingThreewayMirror,
    drawFittingDoorGap,
    drawFittingCorridorBlueprint,
    drawFittingPhoneAlarm,
    drawFittingLatchHookMacro,
    drawFittingSalesFloor,
    drawFittingExitGate,
    drawFittingFloorBlueprint,
    drawFittingMannequinRow,
    drawFittingCashDesk,
    drawFittingTagMacro,
    drawFittingCctvMonitor
  };
})(window);
