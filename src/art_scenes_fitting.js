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
  function drawGarmentTagStand(ctx, x, y, count, highlight, scale) {
    ctx.save();
    ctx.translate(x, y);
    if (scale) ctx.scale(scale, scale);

    // Flat grounded contact shadow directly on wooden bench surface
    ctx.fillStyle = 'rgba(4,4,8,0.68)';
    ctx.beginPath(); ctx.ellipse(0, 46, 82, 14, 0, 0, Math.PI * 2); ctx.fill();

    // Grounded dark acrylic stand base sitting flush on bench
    ctx.fillStyle = '#141925'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.roundRect(-72, 34, 144, 16, 5); ctx.fill(); ctx.stroke();

    // Upright laminated plastic garment card slotted cleanly into stand
    ctx.fillStyle = highlight ? '#fef3c7' : '#e7e0d0';
    ctx.strokeStyle = highlight ? '#ef4444' : '#090c14';
    ctx.lineWidth = highlight ? 4.2 : 3.5;
    ctx.beginPath(); ctx.roundRect(-70, -34, 140, 72, 8); ctx.fill(); ctx.stroke();

    ctx.fillStyle = count >= 4 ? '#991b1b' : '#1e293b';
    ctx.fillRect(-68, -32, 136, 23);
    if ((scale || 1) >= 1.2) {
      ctx.fillStyle = '#f8fafc';
      ctx.font = '800 13px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('ALDER & FINCH', 0, -16);
    } else {
      ctx.fillStyle = 'rgba(248,250,252,0.45)';
      ctx.fillRect(-44, -22, 88, 4);
    }

    ctx.fillStyle = count >= 4 ? '#b91c1c' : '#0f172a';
    ctx.font = '900 24px Consolas, monospace';
    ctx.fillText(`ITEMS: ${count}`, 0, 22);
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
    // Back layer of sleek shoulder-length dark chestnut hair!
    ctx.fillStyle = '#18131a'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(-78, -58);
    ctx.bezierCurveTo(-96, -150, -60, -198, 0, -198);
    ctx.bezierCurveTo(64, -198, 98, -148, 86, -54);
    ctx.bezierCurveTo(96, 18, 90, 82, 72, 128);
    ctx.lineTo(-74, 128);
    ctx.bezierCurveTo(-92, 76, -94, 14, -78, -58);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Slender neck with clean warm directional shadow (zero masculine thick neck!)
    ctx.fillStyle = '#b48772'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 3.8;
    ctx.beginPath(); ctx.roundRect(-24, 18, 48, 64, 14); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(28,18,22,0.42)';
    ctx.beginPath(); ctx.ellipse(0, 32, 24, 18, 0, 0, Math.PI * 2); ctx.fill();

    // Sculpted feminine oval head & clean jawline (ZERO 5-o'clock beard shadow!)
    const skinG = ctx.createRadialGradient(view === 'over_shoulder_left' ? -22 : 18, -88, 12, 0, -56, 130);
    skinG.addColorStop(0, '#deb29b');
    skinG.addColorStop(0.58, '#bc8f79');
    skinG.addColorStop(1, '#7c584a');
    ctx.fillStyle = skinG; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(0, -176);
    ctx.bezierCurveTo(64, -176, 74, -122, 68, -62);
    ctx.bezierCurveTo(64, -12, 36, 26, 0, 34);
    ctx.bezierCurveTo(-36, 26, -64, -12, -68, -62);
    ctx.bezierCurveTo(-74, -122, -64, -176, 0, -176);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Subtle ear peeking past hair
    const earX = view === 'over_shoulder_left' ? 68 : -68;
    ctx.fillStyle = '#b0826c';
    ctx.beginPath(); ctx.ellipse(earX, -58, 10, 20, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Expressive wide-eyed worried graphic-novel eyes (shifted smoothly by gaze view!)
    const lookDx = view === 'over_shoulder_left' ? -14 : (view === 'three_quarter' ? 12 : 0);
    const lookDy = view === 'look_up' ? -12 : 0;
    const eyeY = -74 + (view === 'look_up' ? -8 : 0);
    const eyePair = view === 'over_shoulder_left'
      ? [{ x: -34, w: 19, h: 14 }, { x: 12, w: 22, h: 15 }]
      : (view === 'three_quarter'
        ? [{ x: -12, w: 22, h: 15 }, { x: 34, w: 19, h: 14 }]
        : [{ x: -28, w: 21, h: 14.5 }, { x: 28, w: 21, h: 14.5 }]);

    for (const e of eyePair) {
      // Soft sleepless lower rim shadow
      ctx.fillStyle = 'rgba(42,26,34,0.34)';
      ctx.beginPath(); ctx.ellipse(e.x, eyeY + 8, e.w + 4, 9, 0, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = '#eef2f6'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 3.2;
      const eh = blink ? 2.5 : (terror ? e.h * 1.24 : e.h);
      ctx.beginPath(); ctx.ellipse(e.x, eyeY, terror ? e.w * 1.08 : e.w, eh, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (!blink) {
        ctx.save(); ctx.clip();
        const px = e.x + lookDx * 0.35;
        const py = eyeY + lookDy * 0.45;
        ctx.fillStyle = '#3b2b22';
        ctx.beginPath(); ctx.arc(px, py, terror ? 6.2 : 9.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#05070e';
        ctx.beginPath(); ctx.arc(px, py, terror ? 2.8 : 4.6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = catchlight;
        ctx.beginPath(); ctx.arc(px - 2.4, py - 2.4, 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      // Subtle expressive curved upper lashes & worried/terrified raised brow
      ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.ellipse(e.x, eyeY - 1, e.w + 2, eh, 0, Math.PI + 0.15, Math.PI * 2 - 0.15); ctx.stroke();
      ctx.strokeStyle = '#1b141a'; ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.moveTo(e.x - e.w + 2, eyeY - (terror ? 28 : 22));
      ctx.quadraticCurveTo(e.x, eyeY - (terror ? 36 : 30), e.x + e.w - 2, eyeY - (terror ? 26 : 24));
      ctx.stroke();
    }

    // Delicate nose bridge & worried slightly parted mouth
    const nx = lookDx * 0.55;
    ctx.strokeStyle = '#2e1d19'; ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(nx, eyeY + 8);
    ctx.lineTo(nx + (lookDx < 0 ? -6 : 4), eyeY + 38);
    ctx.lineTo(nx + (lookDx < 0 ? 4 : -4), eyeY + 42);
    ctx.stroke();

    ctx.fillStyle = '#8d4f4f'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(nx, eyeY + 72, 16, 6.5, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Front hair bangs & sleek side locks framing cheekbones with rim-light highlight!
    ctx.fillStyle = '#1c1620'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(-72, -108);
    ctx.bezierCurveTo(-76, -172, -40, -198, 2, -196);
    ctx.bezierCurveTo(56, -194, 78, -158, 74, -96);
    ctx.quadraticCurveTo(56, -138, 22, -148);
    ctx.quadraticCurveTo(-8, -124, -44, -142);
    ctx.quadraticCurveTo(-64, -128, -72, -108);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Rim highlight catching emergency booth light along crown & hair edge
    ctx.strokeStyle = rimCol; ctx.lineWidth = 3.6;
    ctx.beginPath(); ctx.arc(0, -110, 82, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
    ctx.restore();
  }

  function drawHannahBust(ctx, x, y, scale, opts) {
    const o = opts || {};
    const rimCol = o.rimColor || 'rgba(251,191,36,0.48)';
    const botY = o.extendBottom ? 1350 : 540;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Structured graphic-novel tailored jacket over dark ribbed turtleneck (ZERO flat bell-poncho!)
    // Outer separated sleeves extending cleanly past bottom frame edge
    const slvG = ctx.createLinearGradient(-195, 75, 195, 420);
    slvG.addColorStop(0, '#111622');
    slvG.addColorStop(0.5, '#242d40');
    slvG.addColorStop(1, '#0e131e');
    ctx.fillStyle = slvG; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(-184, botY);
    ctx.lineTo(-188, 225);
    ctx.quadraticCurveTo(-184, 108, -112, 82);
    ctx.lineTo(-52, 62);
    ctx.lineTo(52, 62);
    ctx.lineTo(112, 82);
    ctx.quadraticCurveTo(184, 108, 188, 225);
    ctx.lineTo(184, botY);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Inner ribbed dark-charcoal turtleneck panel & structured jacket lapels/zipper!
    ctx.fillStyle = '#0f141e';
    ctx.beginPath(); ctx.moveTo(-54, 62); ctx.lineTo(-42, botY); ctx.lineTo(42, botY); ctx.lineTo(54, 62); ctx.closePath(); ctx.fill(); ctx.stroke();

    // Ribbed turtleneck collar lines
    ctx.strokeStyle = 'rgba(148,163,184,0.22)'; ctx.lineWidth = 2.2;
    for (let rx = -34; rx <= 34; rx += 11) {
      ctx.beginPath(); ctx.moveTo(rx, 64); ctx.lineTo(rx * 0.9, 108); ctx.stroke();
    }

    // Defined jacket shoulder seams, lapel folds & sleeve separation creases
    ctx.fillStyle = '#1c2436'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-54, 64); ctx.lineTo(-104, 140); ctx.lineTo(-74, 210); ctx.lineTo(-44, 195); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(54, 64); ctx.lineTo(104, 140); ctx.lineTo(74, 210); ctx.lineTo(44, 195); ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.strokeStyle = '#05070e'; ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(-114, 86); ctx.quadraticCurveTo(-128, 215, -124, botY);
    ctx.moveTo(114, 86); ctx.quadraticCurveTo(128, 215, 124, botY);
    ctx.stroke();

    // Subtle directional cel-shadow folds & warm/red shoulder rim light
    ctx.strokeStyle = 'rgba(5,7,14,0.45)'; ctx.lineWidth = 2.2;
    for (let fi = 0; fi < 4; fi++) {
      ctx.beginPath(); ctx.moveTo(-152, 165 + fi * 38); ctx.lineTo(-126, 182 + fi * 38); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(152, 165 + fi * 38); ctx.lineTo(126, 182 + fi * 38); ctx.stroke();
    }
    ctx.strokeStyle = rimCol; ctx.lineWidth = 4.2;
    ctx.beginPath(); ctx.moveTo(-170, 148); ctx.quadraticCurveTo(-122, 82, -56, 66); ctx.stroke();

    // Hannah's sculpted graphic-novel head
    ctx.save();
    ctx.translate(0, o.terror ? 16 : 8);
    drawHannahHead(ctx, o);
    ctx.restore();

    if (o.handToMouth) {
      // Raised jacket sleeve & articulated 5-fingered hand pressed tightly over mouth!
      ctx.fillStyle = '#1b2335'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4.4;
      ctx.beginPath();
      ctx.moveTo(-162, 310); ctx.quadraticCurveTo(-122, 160, -34, 22);
      ctx.lineTo(16, 44); ctx.quadraticCurveTo(-52, 174, -80, 325);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      ctx.save();
      ctx.translate(-8, 18); ctx.rotate(-0.18);
      ctx.fillStyle = '#c89b84'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.roundRect(-28, -18, 56, 40, 14); ctx.fill(); ctx.stroke();
      for (const fy of [-7, 4, 14]) {
        ctx.beginPath(); ctx.moveTo(-22, fy); ctx.lineTo(24, fy); ctx.stroke();
      }
      ctx.restore();
    } else if (o.handNearCollar) {
      // Startled recoil hand pulled back tensely against her own collarbone (NEVER touching the door!)
      ctx.fillStyle = '#1b2335'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4.4;
      ctx.beginPath();
      ctx.moveTo(-158, 315); ctx.quadraticCurveTo(-132, 195, -56, 112);
      ctx.lineTo(-14, 134); ctx.quadraticCurveTo(-68, 214, -92, 335);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Articulated tense hand with distinct thumb & curled fingers clutching collarbone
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
    const itemsCount = Number(props.itemsCount) || 3;
    const pirArmed = !!props.pirArmed;
    const pirPulse = !!props.pirPulse;
    const blink = pirArmed ? (0.45 + 0.55 * Math.sin(t * (pirPulse ? 10 : 5))) : 0;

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

    // Grounded Acrylic Stand Tag ("ITEMS: 3") resting cleanly on right side of bench!
    drawGarmentTagStand(ctx, bx + bw - 95, by - 46, itemsCount, false, 0.94);

    // Adult-Proportioned Hannah Seated Tensley on Oak Bench (head cleanly at y=690 ABOVE captions, trainers on floor!)
    drawHannahSeated(ctx, 560, 985, 1.34, {
      t,
      rimColor: pirArmed ? 'rgba(239,68,68,0.48)' : 'rgba(251,191,36,0.40)',
      catchlight: '#fde68a'
    });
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

    // Tight realistic 11-inch gap bottom edge (y = 655 on face reveals, 565 on rail/shoe reveals)!
    const doorBottomY = faceReveal !== 'none' ? 655 : 565;
    const corridorBackY = doorBottomY + 75;

    // 1. CONTINUOUS OAK PARQUET FLOOR FROM CORRIDOR BACK WALL STRAIGHT DOWN TO BOTTOM OF FRAME (ZERO CLIFF!)
    ctx.fillStyle = redLamp ? '#26080d' : '#19120c';
    ctx.fillRect(0, doorBottomY, W, corridorBackY - doorBottomY);
    drawOakParquetFloor(ctx, corridorBackY, redLamp ? 'rgba(239,68,68,0.40)' : 'rgba(251,191,36,0.38)', 0.38, 0.30);

    // Opposite corridor baseboard line cleanly behind the subjects
    ctx.strokeStyle = '#050403'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, corridorBackY); ctx.lineTo(W, corridorBackY); ctx.stroke();

    // Soft feathered corridor light spill framed by left/right booth door jambs!
    const spillG = ctx.createLinearGradient(0, doorBottomY, 0, H - 120);
    spillG.addColorStop(0, redLamp ? 'rgba(239,68,68,0.46)' : 'rgba(251,191,36,0.42)');
    spillG.addColorStop(0.45, redLamp ? 'rgba(239,68,68,0.14)' : 'rgba(251,191,36,0.12)');
    spillG.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = spillG;
    ctx.beginPath();
    ctx.moveTo(96, doorBottomY); ctx.lineTo(W - 96, doorBottomY);
    ctx.lineTo(W + 60, H); ctx.lineTo(-60, H);
    ctx.closePath(); ctx.fill();

    // 2. FLOORWALKER LEGS & BROGUES DRAWN *BEHIND* ROLLING CLOTHES RAIL (Proper 2.5D Z-order, ZERO bar overlap!)
    if (showShoes && faceReveal === 'none') {
      const sx = shoesSide ? 295 : 540;
      const sy = 855; // resting cleanly behind the chrome rail crossbar!
      ctx.fillStyle = 'rgba(4,4,6,0.78)';
      ctx.beginPath(); ctx.ellipse(sx, sy + 28, 145, 24, 0, 0, Math.PI * 2); ctx.fill();

      for (const side of [-1, 1]) {
        const fx = sx + side * (shoesSide ? 54 : 74);
        ctx.fillStyle = '#151b28'; ctx.strokeStyle = '#04060b'; ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(fx - 38, doorBottomY - 10);
        ctx.lineTo(fx + 38, doorBottomY - 10);
        ctx.quadraticCurveTo(fx + 32, sy - 60, fx + 28, sy + 2);
        ctx.lineTo(fx - 28, sy + 2);
        ctx.quadraticCurveTo(fx - 32, sy - 60, fx - 38, doorBottomY - 10);
        ctx.closePath(); ctx.fill(); ctx.stroke();

        ctx.strokeStyle = 'rgba(148,163,184,0.22)'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(fx, doorBottomY); ctx.lineTo(fx, sy - 4); ctx.stroke();

        ctx.fillStyle = '#090b10'; ctx.strokeStyle = '#030408'; ctx.lineWidth = 4;
        ctx.beginPath();
        if (shoesFacing) {
          ctx.moveTo(fx - 30, sy - 8); ctx.lineTo(fx + 30, sy - 8);
          ctx.bezierCurveTo(fx + 38, sy + 18, fx + 32, sy + 44, fx, sy + 46);
          ctx.bezierCurveTo(fx - 32, sy + 44, fx - 38, sy + 18, fx - 30, sy - 8);
        } else {
          ctx.moveTo(fx - 32, sy - 10); ctx.lineTo(fx + 28, sy - 6);
          ctx.quadraticCurveTo(fx + 86, sy + 4, fx + 82, sy + 26);
          ctx.lineTo(fx - 32, sy + 26);
        }
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = 'rgba(241,245,249,0.40)'; ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(shoesFacing ? fx : fx + 54, sy + 10, 14, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
      }
    }

    // 3. ROLLING CHROME CLOTHES RAIL DRAWN IN FRONT OF LEGS (or offset cleanly beside shoes on t=45!)
    if (railProgress > 0.05 && faceReveal === 'none') {
      const rx = shoesFacing ? 730 : lerp(-120, W * 0.56, easeOutCubic(railProgress));
      const ry = 876;
      ctx.fillStyle = 'rgba(5,4,6,0.68)';
      ctx.beginPath(); ctx.ellipse(rx, ry + 36, 225, 22, -0.02, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = '#cbd5e1'; ctx.strokeStyle = '#070910'; ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(rx - 205, ry + 4); ctx.lineTo(rx + 205, ry - 10);
      ctx.lineTo(rx + 205, ry + 4); ctx.lineTo(rx - 205, ry + 18);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      ctx.fillRect(rx - 190, doorBottomY - 10, 14, ry - doorBottomY + 20); ctx.strokeRect(rx - 190, doorBottomY - 10, 14, ry - doorBottomY + 20);
      ctx.fillRect(rx + 176, doorBottomY - 10, 14, ry - doorBottomY + 4); ctx.strokeRect(rx + 176, doorBottomY - 10, 14, ry - doorBottomY + 4);

      for (const [wx, wy] of [[rx - 183, ry + 30], [rx + 183, ry + 16]]) {
        ctx.fillStyle = '#64748b'; ctx.fillRect(wx - 7, wy - 20, 14, 18); ctx.strokeRect(wx - 7, wy - 20, 14, 18);
        ctx.fillStyle = '#111827';
        ctx.beginPath(); ctx.arc(wx, wy, 21, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath(); ctx.arc(wx, wy, 7, 0, Math.PI * 2); ctx.fill();
      }

      const sway = Math.sin(t * 5.2) * 5;
      const coatCols = ['#1e293b', '#3b1c22', '#292524', '#7f1d1d', '#1c2434'];
      for (let hi = -2; hi <= 2; hi++) {
        const cx = rx + hi * 66 + sway;
        const ch = 190 + (Math.abs(hi) % 2) * 26;
        ctx.fillStyle = coatCols[hi + 2];
        ctx.beginPath();
        ctx.moveTo(cx - 26, doorBottomY - 10); ctx.lineTo(cx + 26, doorBottomY - 10);
        ctx.quadraticCurveTo(cx + 34, doorBottomY + ch * 0.5, cx + 30, doorBottomY + ch);
        ctx.quadraticCurveTo(cx, doorBottomY + ch + 14, cx - 30, doorBottomY + ch);
        ctx.quadraticCurveTo(cx - 34, doorBottomY + ch * 0.5, cx - 26, doorBottomY - 10);
        ctx.closePath(); ctx.fill(); ctx.stroke();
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

    // 5. HEAVY OAK LOUVERED FITTING-ROOM DOOR ABOVE GAP + MATCHING LEFT/RIGHT DOOR JAMBS!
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

    if (mode === 'latch_turn') {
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
      const boltSlide = lerp(0, -148, easeOutCubic(turned));
      const knobRot = lerp(0, Math.PI * 0.5, easeOutCubic(turned));
      const isNowVacant = turned > 0.50;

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
      ctx.fillText('EXTERIOR OVERRIDE', cx, cy + 271);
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

    // Subtle store corridor ceiling strip lights & dark transom beams behind the door
    ctx.fillStyle = 'rgba(253,224,71,0.34)';
    ctx.fillRect(190, 260, W - 380, 14);
    ctx.fillStyle = 'rgba(251,191,36,0.22)';
    ctx.beginPath(); ctx.ellipse(W * 0.5, doorTopY - 12, 460, 140, 0, Math.PI, Math.PI * 2); ctx.fill();

    // Tall oak side partition jambs rising up into the ceiling on left & right!
    ctx.fillStyle = '#1a120d'; ctx.strokeStyle = '#060504'; ctx.lineWidth = 6;
    ctx.fillRect(0, 0, 108, H); ctx.strokeRect(0, 0, 108, H);
    ctx.fillRect(W - 108, 0, 108, H); ctx.strokeRect(W - 108, 0, 108, H);

    // HEAVY OAK LOUVERED FITTING-ROOM DOOR (y = doorTopY .. H) with crisp beveled top edge & high-contrast horizontal slats!
    ctx.fillStyle = '#2d1f16'; ctx.strokeStyle = '#060504'; ctx.lineWidth = 6;
    ctx.fillRect(108, doorTopY, W - 216, H - doorTopY); ctx.strokeRect(108, doorTopY, W - 216, H - doorTopY);

    // Brightly rim-lit beveled top wooden rail of the door (y = doorTopY .. doorTopY + 62)!
    const railG = ctx.createLinearGradient(0, doorTopY, 0, doorTopY + 62);
    railG.addColorStop(0, '#85583a');
    railG.addColorStop(0.35, '#4e3321');
    railG.addColorStop(1, '#2b1b12');
    ctx.fillStyle = railG;
    ctx.fillRect(108, doorTopY, W - 216, 62); ctx.strokeRect(108, doorTopY, W - 216, 62);
    ctx.strokeStyle = 'rgba(254,240,138,0.52)'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(110, doorTopY + 4); ctx.lineTo(W - 110, doorTopY + 4); ctx.stroke();

    // Brass hinge mounted on left jamb + high-contrast horizontal oak louver slats!
    ctx.fillStyle = '#b45309'; ctx.strokeStyle = '#05060b'; ctx.lineWidth = 4;
    ctx.fillRect(92, doorTopY + 95, 36, 98); ctx.strokeRect(92, doorTopY + 95, 36, 98);
    for (let sy = doorTopY + 92; sy < H; sy += 44) {
      ctx.fillStyle = '#120c08'; ctx.fillRect(168, sy, W - 336, 18);
      ctx.fillStyle = '#3c291d'; ctx.fillRect(168, sy + 18, W - 336, 16);
      ctx.strokeStyle = '#060504'; ctx.lineWidth = 2.5;
      ctx.strokeRect(168, sy, W - 336, 34);
    }

    // Cast shadow of the reaching arm falling onto the wooden door slats
    ctx.fillStyle = 'rgba(4,5,10,0.48)';
    ctx.beginPath(); ctx.ellipse(W * 0.5 + 32, doorTopY + 260, 125, 220, 0.08, 0, Math.PI * 2); ctx.fill();

    // Brass Wall Hook #6 mounted cleanly on upper inside face of booth door!
    drawBrassHook6(ctx, W * 0.5, doorTopY + 148, 1.24, false, true);

    // Tailored navy blazer arm physically curving OVER the top door rail from the corridor behind & lowering coat!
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
    drawFittingLatchHookMacro
  };
})(window);
