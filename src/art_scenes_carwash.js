// ============================================================================
// BEHIND THE LATCH — BAY 3 CAR WASH (3:14 A.M.) Bespoke 2D Scene Renderer (v5.1b)
// 6 Grounded 2D Graphic-Novel Scenes + Physical 3-Stroke Squeegee Slow-Reveal
// ============================================================================
(function (global) {
  'use strict';

  const W = 1080;
  const H = 1920;

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function lerp(a, b, p) { return a + (b - a) * p; }
  function easeOutCubic(p) { return 1 - Math.pow(1 - clamp(p, 0, 1), 3); }

  function deterministicHash(n) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }

  function getAttendantOrFallback(beat, clip) {
    if (clip && Array.isArray(clip.characters)) {
      const found = clip.characters.find(c => c && (c.role === 'antagonist' || c.id === 'attendant'));
      if (found && found.appearance) return found;
    }
    return {
      id: 'attendant_fallback',
      name: 'ATTENDANT',
      role: 'antagonist',
      appearance: {
        skinTone: '#b4afa4',
        hairStyle: 'short',
        hairColor: '#141820',
        outfitType: 'trenchcoat',
        outfitColor: '#eab308',
        expression: 'grin',
        accessory: 'none',
        eyeBags: true,
        bloodshot: true,
        irisHex: '#8EB4B2',
        stalkerLook: 'uncanny'
      }
    };
  }

  function drawWrappedText(ctx, text, cx, startY, maxW, lineH, maxLines) {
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

  function drawWaterDrops(ctx, t, count, x0, y0, w, h, alpha) {
    ctx.save();
    for (let i = 0; i < count; i++) {
      const rx = x0 + deterministicHash(i * 19 + 3) * w;
      const baseY = y0 + deterministicHash(i * 31 + 7) * h;
      const speed = 18 + deterministicHash(i * 43 + 11) * 44;
      const ry = y0 + ((baseY - y0 + t * speed) % h);
      const r = 2.4 + deterministicHash(i * 53 + 17) * 4.8;
      ctx.fillStyle = `rgba(226,242,255,${alpha ?? 0.34})`;
      ctx.beginPath(); ctx.ellipse(rx, ry, r * 0.72, r * 1.45, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = `rgba(255,255,255,${(alpha ?? 0.34) * 1.4})`;
      ctx.beginPath(); ctx.arc(rx - r * 0.2, ry - r * 0.4, r * 0.26, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // Realistic layered wet soap-foam suds with diagonal wet glass sheen (avoiding giant cartoon circles!)
  function drawFoamLayer(ctx, x0, y0, w, h, thickness, t, clearCenterBox) {
    if (thickness <= 0.02) return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, y0, w, h);
    ctx.clip();

    const baseA = clamp(thickness * 0.84, 0.16, 0.88);
    const g = ctx.createLinearGradient(x0, y0, x0 + w * 0.35, y0 + h);
    g.addColorStop(0, `rgba(218,232,246,${baseA})`);
    g.addColorStop(0.5, `rgba(176,196,218,${baseA * 0.92})`);
    g.addColorStop(1, `rgba(116,138,164,${baseA * 0.88})`);
    ctx.fillStyle = g;
    ctx.fillRect(x0, y0, w, h);

    // Subtle wet glass diagonal specular reflection
    ctx.fillStyle = `rgba(255,255,255,${baseA * 0.14})`;
    ctx.beginPath();
    ctx.moveTo(x0 + w * 0.12, y0); ctx.lineTo(x0 + w * 0.30, y0);
    ctx.lineTo(x0 + w * 0.06, y0 + h); ctx.lineTo(x0 - w * 0.10, y0 + h);
    ctx.closePath(); ctx.fill();

    // Organic vertical soap drip streaks & small clustered bubbles (skip optional clearCenterBox so LED signage stays 100% legible!)
    const dripY = (t * 22) % 180;
    for (let i = 0; i < 28; i++) {
      const sx = x0 + deterministicHash(i * 17 + 3) * w;
      const sy = y0 + ((deterministicHash(i * 29 + 7) * h + dripY) % (h + 140)) - 70;
      if (clearCenterBox && sx > clearCenterBox.x && sx < clearCenterBox.x + clearCenterBox.w && sy > clearCenterBox.y - 60 && sy < clearCenterBox.y + clearCenterBox.h) continue;
      const sw = 8 + deterministicHash(i * 41) * 20;
      const sh = 55 + deterministicHash(i * 53) * 140;
      ctx.fillStyle = `rgba(244,250,255,${baseA * 0.38})`;
      ctx.beginPath(); ctx.roundRect(sx - sw * 0.5, sy, sw, sh, sw * 0.5); ctx.fill();
    }
    for (let i = 0; i < 48; i++) {
      const fx = x0 + deterministicHash(i * 13 + 9) * w;
      const fy = y0 + ((deterministicHash(i * 31 + 5) * h + dripY * 0.65) % (h + 70)) - 35;
      if (clearCenterBox && fx > clearCenterBox.x && fx < clearCenterBox.x + clearCenterBox.w && fy > clearCenterBox.y && fy < clearCenterBox.y + clearCenterBox.h) continue;
      const fr = 7 + deterministicHash(i * 47) * 18;
      ctx.fillStyle = `rgba(248,252,255,${baseA * 0.44})`;
      ctx.beginPath(); ctx.arc(fx, fy, fr, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = `rgba(92,114,140,${baseA * 0.26})`;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    ctx.restore();
  }

  // Reusable Grounded 3D Interior Car Door Panel (fills y = sillY .. H with armrest, switches, handle & speaker — ZERO black void!)
  function drawDetailedCarDoorCard(ctx, sillY, accentGlowCol) {
    const doorG = ctx.createLinearGradient(0, sillY, 0, H);
    doorG.addColorStop(0, '#1e293b');
    doorG.addColorStop(0.08, '#131b2b');
    doorG.addColorStop(0.48, '#0c121e');
    doorG.addColorStop(1, '#05080f');
    ctx.fillStyle = doorG;
    ctx.fillRect(0, sillY, W, H - sillY);

    // Rubber weatherstrip seal + practical rim reflection along window sill
    ctx.fillStyle = '#05080f';
    ctx.fillRect(0, sillY - 12, W, 24);
    ctx.strokeStyle = accentGlowCol || 'rgba(148,163,184,0.28)';
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(0, sillY + 14); ctx.lineTo(W, sillY + 14); ctx.stroke();

    // Sculpted upper door contour seam & chrome interior pull handle
    ctx.strokeStyle = 'rgba(3,5,10,0.82)';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, sillY + 84); ctx.quadraticCurveTo(W * 0.5, sillY + 62, W, sillY + 96); ctx.stroke();

    // Chrome door release handle recess (left-center)
    ctx.fillStyle = '#080c15';
    ctx.strokeStyle = '#24304a';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(140, sillY + 108, 220, 74, 14); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#64748b';
    ctx.beginPath(); ctx.roundRect(162, sillY + 128, 152, 32, 8); ctx.fill(); ctx.stroke();

    // Sculpted padded leather armrest ledge + illuminated power-window switch pod!
    const armY = sillY + 235;
    const armG = ctx.createLinearGradient(0, armY, 0, armY + 125);
    armG.addColorStop(0, '#222f46');
    armG.addColorStop(0.45, '#131b2b');
    armG.addColorStop(1, '#070b14');
    ctx.fillStyle = armG;
    ctx.strokeStyle = '#04060b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, armY + 18);
    ctx.quadraticCurveTo(W * 0.45, armY - 14, W, armY + 28);
    ctx.lineTo(W, armY + 135);
    ctx.lineTo(0, armY + 135);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Leatherette double-stitch seam across armrest
    ctx.strokeStyle = 'rgba(148,163,184,0.22)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([10, 8]);
    ctx.beginPath(); ctx.moveTo(20, armY + 34); ctx.quadraticCurveTo(W * 0.45, armY + 6, W - 20, armY + 44); ctx.stroke();
    ctx.setLineDash([]);

    // Window switch cluster with faint glowing amber indicator dots
    ctx.fillStyle = '#080c15';
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(580, armY + 18, 210, 56, 10); ctx.fill(); ctx.stroke();
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(600 + i * 46, armY + 30, 32, 30);
      ctx.fillStyle = 'rgba(250,204,21,0.55)';
      ctx.fillRect(610 + i * 46, armY + 42, 12, 4);
    }

    // Lower door speaker grille & map pocket
    const spkY = armY + 245;
    ctx.fillStyle = '#070a12';
    ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(215, spkY, 92, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(148,163,184,0.12)'; ctx.lineWidth = 2;
    for (let r = 24; r <= 78; r += 18) { ctx.beginPath(); ctx.arc(215, spkY, r, 0, Math.PI * 2); ctx.stroke(); }

    // Recessed lower map pocket
    ctx.fillStyle = '#060910';
    ctx.beginPath(); ctx.roundRect(355, spkY - 48, 660, 128, 18); ctx.fill(); ctx.stroke();
  }

  // Realistic Tailored Yellow Hi-Vis Raincoat Upper Body (100% consistent across Ep 1, Ep 2 & Ep 3!)
  function drawHiVisRaincoatTorso(ctx, cx, shoulderY, scale, opts) {
    const o = opts || {};
    ctx.save();
    ctx.translate(cx, shoulderY);
    ctx.scale(scale, scale);

    // Shrouded dark rain hood / upturned storm collar behind neck
    if (o.drawHoodedHead) {
      ctx.fillStyle = '#a16207';
      ctx.strokeStyle = '#05070e'; ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-88, -12);
      ctx.bezierCurveTo(-96, -128, -56, -182, 0, -184);
      ctx.bezierCurveTo(56, -182, 96, -128, 88, -12);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Deep shadow void inside rain hood (face 100% obscured in Ep 1 & 2!)
      ctx.fillStyle = '#060910';
      ctx.beginPath(); ctx.ellipse(0, -82, 52, 68, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(254,240,138,0.45)'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(0, -92, 74, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
    }

    // Structured sloped yellow hi-vis parka shoulders & draped sleeves (NOT a flat rounded arch!)
    const coatG = ctx.createLinearGradient(-220, -10, 220, 320);
    coatG.addColorStop(0, '#854d0e');
    coatG.addColorStop(0.32, '#ca8a04');
    coatG.addColorStop(0.68, '#eab308');
    coatG.addColorStop(1, '#713f12');
    ctx.fillStyle = coatG;
    ctx.strokeStyle = '#05070e';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(-228, 360);
    ctx.bezierCurveTo(-232, 130, -206, 22, -104, -14);
    ctx.lineTo(-42, -32);
    ctx.lineTo(42, -32);
    ctx.lineTo(104, -14);
    ctx.bezierCurveTo(206, 22, 232, 130, 228, 360);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Upturned dark inner storm collar & center snap storm-flap
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.moveTo(-54, -34); ctx.lineTo(0, 36); ctx.lineTo(54, -34);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#713f12';
    ctx.fillRect(-18, 22, 36, 335);
    ctx.strokeRect(-18, 22, 36, 335);
    // Metallic rain-coat snap studs
    for (let sy = 56; sy <= 290; sy += 64) {
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath(); ctx.arc(0, sy, 6, 0, Math.PI * 2); ctx.fill();
    }

    // Two Continuous Silver Hi-Vis Reflective Safety Stripes (costume continuity across Ep 1-3!)
    for (const ry of [108, 186]) {
      const refG = ctx.createLinearGradient(-210, ry, 210, ry);
      refG.addColorStop(0, '#64748b');
      refG.addColorStop(0.45, '#e2e8f0');
      refG.addColorStop(0.75, '#f8fafc');
      refG.addColorStop(1, '#475569');
      ctx.fillStyle = refG;
      ctx.fillRect(-208, ry, 188, 28);
      ctx.fillRect(20, ry, 188, 28);
      ctx.strokeStyle = 'rgba(5,7,14,0.55)'; ctx.lineWidth = 2.5;
      ctx.strokeRect(-208, ry, 188, 28);
      ctx.strokeRect(20, ry, 188, 28);
    }

    // Raglan sleeve seams & wet shoulder folds
    ctx.strokeStyle = 'rgba(5,7,14,0.65)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-98, -10); ctx.quadraticCurveTo(-136, 110, -148, 280);
    ctx.moveTo(98, -10); ctx.quadraticCurveTo(136, 110, 148, 280);
    ctx.stroke();

    // Wet overhead sheen along shoulders
    ctx.strokeStyle = 'rgba(254,249,195,0.45)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-180, 26); ctx.quadraticCurveTo(-136, -8, -76, -24);
    ctx.moveTo(76, -24); ctx.quadraticCurveTo(136, -8, 180, 26);
    ctx.stroke();

    ctx.restore();
  }

  // Anatomically Slender Wet Black Rubber-Gloved Hand Pressed Flat on Glass (ZERO bear-paw / target-ring!)
  function drawWetGlovedGlassHand(ctx, x, y, side, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale((side || 1) * (scale || 1), scale || 1);

    // Subtle soft foggy condensation smudge on glass (organic irregular blur, NOT a circle ring!)
    const fogG = ctx.createRadialGradient(0, -10, 12, 0, -10, 92);
    fogG.addColorStop(0, 'rgba(226,232,240,0.22)');
    fogG.addColorStop(0.65, 'rgba(148,163,184,0.08)');
    fogG.addColorStop(1, 'rgba(148,163,184,0)');
    ctx.fillStyle = fogG;
    ctx.beginPath(); ctx.ellipse(0, -10, 88, 108, 0, 0, Math.PI * 2); ctx.fill();

    // Wet black nitrile/rubber glove wrist & tapered palm
    const glvG = ctx.createLinearGradient(-44, -95, 48, 80);
    glvG.addColorStop(0, '#273142');
    glvG.addColorStop(0.45, '#111622');
    glvG.addColorStop(1, '#05080f');
    ctx.fillStyle = glvG;
    ctx.strokeStyle = '#03050a';
    ctx.lineWidth = 4;
    ctx.lineJoin = 'round';

    // Palm + wrist extending downward
    ctx.beginPath();
    ctx.moveTo(-34, 96);
    ctx.lineTo(-42, 16);
    ctx.quadraticCurveTo(-44, -22, -26, -34);
    ctx.lineTo(30, -30);
    ctx.quadraticCurveTo(46, -12, 38, 32);
    ctx.lineTo(28, 96);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Opposing natural thumb angled inward toward center
    ctx.beginPath();
    ctx.moveTo(-36, 28);
    ctx.quadraticCurveTo(-68, 4, -74, -28);
    ctx.quadraticCurveTo(-74, -46, -56, -42);
    ctx.quadraticCurveTo(-44, -22, -26, -2);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // 4 anatomically slender tapered fingers pressed flat against wet glass
    const fSpecs = [
      { bx: -24, by: -30, ang: -0.18, len: 74, w: 17 },
      { bx: -6,  by: -33, ang: -0.04, len: 86, w: 18 },
      { bx: 12,  by: -31, ang: 0.08,  len: 80, w: 17 },
      { bx: 28,  by: -24, ang: 0.22,  len: 64, w: 15 }
    ];
    for (const f of fSpecs) {
      ctx.save();
      ctx.translate(f.bx, f.by);
      ctx.rotate(f.ang);
      ctx.fillStyle = glvG;
      ctx.beginPath();
      ctx.moveTo(-f.w * 0.5, 6);
      ctx.lineTo(-f.w * 0.42, -f.len + 10);
      ctx.quadraticCurveTo(0, -f.len - 6, f.w * 0.42, -f.len + 10);
      ctx.lineTo(f.w * 0.5, 6);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Flattened pale fingertip pressure pad against glass
      ctx.fillStyle = 'rgba(203,213,225,0.22)';
      ctx.beginPath(); ctx.ellipse(0, -f.len + 14, f.w * 0.26, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  // ---- SCENE 1: carwash_windscreen_foam ----
  function drawCarWashWindscreenFoam(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const shutterDrop = clamp(typeof props.shutterDrop === 'number' ? props.shutterDrop : 0.8, 0, 1);
    const foamLevel = clamp(typeof props.foamLevel === 'number' ? props.foamLevel : 0.72, 0, 1);
    const brushesActive = !!props.brushesActive;
    const redLed = !!props.redLed;
    const greenExit = !!props.greenExit;
    const ledAlert = String(props.ledAlert || 'STAGE 2/6 · FOAM').toUpperCase();

    const bayBg = ctx.createLinearGradient(0, 0, 0, 1280);
    bayBg.addColorStop(0, '#070c16');
    bayBg.addColorStop(0.55, '#122033');
    bayBg.addColorStop(1, '#09101c');
    ctx.fillStyle = bayBg;
    ctx.fillRect(0, 0, W, H);

    // Perspective tiled wash-bay side walls & wet reflections
    for (const side of [-1, 1]) {
      const outerX = side < 0 ? 0 : W;
      const innerX = side < 0 ? 195 : W - 195;
      const wg = ctx.createLinearGradient(outerX, 0, innerX, 0);
      wg.addColorStop(0, '#0c1524');
      wg.addColorStop(1, '#1a2c44');
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.moveTo(outerX, 120); ctx.lineTo(innerX, 340);
      ctx.lineTo(innerX, 1080); ctx.lineTo(outerX, 1320);
      ctx.closePath(); ctx.fill();

      ctx.strokeStyle = 'rgba(5,9,18,0.52)';
      ctx.lineWidth = 3;
      for (let ty = 0; ty < 7; ty++) {
        const f = ty / 6;
        ctx.beginPath();
        ctx.moveTo(outerX, lerp(180, 1240, f));
        ctx.lineTo(innerX, lerp(360, 1060, f));
        ctx.stroke();
      }
      const bx = side < 0 ? 155 : W - 185;
      ctx.fillStyle = '#ca8a04';
      ctx.fillRect(bx, 820, 30, 260);
      ctx.fillStyle = '#090d14';
      for (let sy = 840; sy < 1060; sy += 44) ctx.fillRect(bx, sy, 30, 18);
    }

    // Front Exit Portal + Dropping Corrugated Steel Shutter
    const portalL = 195, portalR = W - 195, portalTop = 365, portalBot = 1080;
    const portalW = portalR - portalL, portalH = portalBot - portalTop;

    const extG = ctx.createLinearGradient(0, portalTop, 0, portalBot);
    extG.addColorStop(0, greenExit ? '#064e3b' : '#101826');
    extG.addColorStop(1, greenExit ? '#10b981' : '#334155');
    ctx.fillStyle = extG;
    ctx.fillRect(portalL, portalTop, portalW, portalH);

    const animDrop = shutterDrop >= 0.95 ? 1.0 : lerp(Math.max(0.1, shutterDrop - 0.28), shutterDrop, easeOutCubic(p));
    const shutH = Math.round(portalH * animDrop);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(portalL, portalTop, portalW, shutH);
    for (let ry = portalTop; ry < portalTop + shutH; ry += 32) {
      ctx.fillStyle = '#101826';
      ctx.fillRect(portalL, ry, portalW, 12);
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fillRect(portalL, ry + 12, portalW, 2);
    }
    ctx.fillStyle = '#090d14';
    ctx.fillRect(portalL, portalTop + shutH - 12, portalW, 14);
    if (animDrop < 0.96) {
      ctx.fillStyle = greenExit ? 'rgba(52,211,153,0.75)' : 'rgba(254,240,138,0.65)';
      ctx.fillRect(portalL, portalTop + shutH + 2, portalW, 18);
    }

    // Heavy Overhead Rollover Gantry Arch & Glowing LED Matrix Sign (cleanly BELOW RULE banner!)
    const ledY = 478;
    ctx.fillStyle = '#162235';
    ctx.strokeStyle = '#050810';
    ctx.lineWidth = 6;
    ctx.fillRect(140, ledY, W - 280, 122);
    ctx.strokeRect(140, ledY, W - 280, 122);
    ctx.fillStyle = '#05080f';
    ctx.fillRect(178, ledY + 18, W - 356, 86);
    ctx.strokeStyle = redLed ? '#ef4444' : (greenExit ? '#22c55e' : '#38bdf8');
    ctx.lineWidth = 3.5;
    ctx.strokeRect(178, ledY + 18, W - 356, 86);

    const ledCol = redLed ? '#ff3b30' : (greenExit ? '#4ade80' : '#38bdf8');
    ctx.save();
    ctx.fillStyle = ledCol;
    ctx.shadowColor = ledCol;
    ctx.shadowBlur = 18;
    ctx.font = '900 38px "Montserrat", Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ledAlert, W * 0.5, ledY + 62, W - 390);
    ctx.restore();

    // Twin Spinning Vertical Bristle Brush Drums
    if (brushesActive) {
      const sweep = props.brushSweep ? Math.sin(p * Math.PI) * 140 : 40;
      const spinPhase = (t * 28) % 36;
      for (const side of [-1, 1]) {
        const bx = side < 0 ? (210 + sweep) : (W - 210 - sweep);
        const bw = 215;
        const brG = ctx.createLinearGradient(bx - bw * 0.5, 0, bx + bw * 0.5, 0);
        brG.addColorStop(0, '#0a192f');
        brG.addColorStop(0.5, '#1d4ed8');
        brG.addColorStop(1, '#0a192f');
        ctx.fillStyle = brG;
        ctx.strokeStyle = '#04070f';
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.roundRect(bx - bw * 0.5, 535, bw, 700, 44); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = 'rgba(147,197,253,0.34)';
        ctx.lineWidth = 5;
        for (let by = 555 + spinPhase; by < 1210; by += 36) {
          ctx.beginPath(); ctx.moveTo(bx - bw * 0.44, by); ctx.lineTo(bx + bw * 0.44, by); ctx.stroke();
        }
      }
    }

    if (props.rinseJets) {
      ctx.strokeStyle = 'rgba(186,230,253,0.38)';
      ctx.lineWidth = 4;
      for (let i = 0; i < 16; i++) {
        const jx = 120 + i * 56;
        const jy = 560 + ((t * 480 + i * 90) % 620);
        ctx.beginPath(); ctx.moveTo(jx, jy); ctx.lineTo(jx + (i - 8) * 3, jy + 95); ctx.stroke();
      }
    }

    // Layered Soap Foam on Windscreen (keeps central LED strip semi-clear so signage never vanishes!)
    drawFoamLayer(ctx, 60, 220, W - 120, 1080, foamLevel * 0.85, t, { x: 170, y: ledY, w: W - 340, h: 130 });
    drawWaterDrops(ctx, t, 36, 80, 240, W - 160, 980, 0.34);

    // Interior Car A-Pillars, Roof Headliner, Wipers, Dashboard Cowl & Steering Wheel + Glowing Instrument Cluster!
    ctx.fillStyle = '#070a12';
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W, 190);
    ctx.quadraticCurveTo(W * 0.5, 165, 0, 190);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, 175); ctx.lineTo(135, 175); ctx.lineTo(68, 1280); ctx.lineTo(0, 1280); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(W, 175); ctx.lineTo(W - 135, 175); ctx.lineTo(W - 68, 1280); ctx.lineTo(W, 1280); ctx.closePath(); ctx.fill();

    ctx.strokeStyle = '#0c111b'; ctx.lineWidth = 14; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(150, 1255); ctx.lineTo(560, 1218); ctx.moveTo(540, 1255); ctx.lineTo(920, 1222); ctx.stroke();

    const dashG = ctx.createLinearGradient(0, 1225, 0, H);
    dashG.addColorStop(0, '#182336');
    dashG.addColorStop(0.16, '#0d1320');
    dashG.addColorStop(1, '#04060b');
    ctx.fillStyle = dashG;
    ctx.strokeStyle = '#03050a'; ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 1275); ctx.quadraticCurveTo(W * 0.5, 1205, W, 1275);
    ctx.lineTo(W, H); ctx.lineTo(0, H);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.strokeStyle = redLed ? 'rgba(239,68,68,0.52)' : (greenExit ? 'rgba(52,211,153,0.45)' : 'rgba(56,189,248,0.36)');
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(68, 1265); ctx.quadraticCurveTo(W * 0.5, 1208, W - 68, 1265); ctx.stroke();

    // Glowing Speedometer Cluster & Steering Wheel Rim
    ctx.fillStyle = '#060a13';
    ctx.strokeStyle = '#24304a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(585, 1340, 300, 145, 22); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = redLed ? '#ef4444' : '#38bdf8'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(668, 1416, 46, Math.PI * 0.8, Math.PI * 2.2); ctx.stroke();
    ctx.beginPath(); ctx.arc(802, 1416, 46, Math.PI * 0.8, Math.PI * 2.2); ctx.stroke();

    ctx.strokeStyle = '#0b1019'; ctx.lineWidth = 42;
    ctx.beginPath(); ctx.arc(735, 1545, 225, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
    ctx.strokeStyle = 'rgba(148,163,184,0.24)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(735, 1545, 240, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  }

  // ---- SCENE 2: carwash_side_window_reveal ----
  // Physical 3-Stroke Squeegee Slow-Reveal with Real Gripping Arm, Tailored Hi-Vis Coat & Detailed Door Interior!
  function drawCarWashSideWindowReveal(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const wipeStage = clamp(Number(props.wipeStage) || 0, 0, 3);
    const faceReveal = props.faceReveal || 'none';
    const foamThick = clamp(typeof props.foamThick === 'number' ? props.foamThick : 0.85, 0.2, 1.0);
    const showHands = !!props.showHands;
    const showHiVisSleeve = !!props.showHiVisSleeve;
    const showSpareFob = !!props.showSpareFob;
    const squeegeeAnim = !!props.squeegeeAnim;
    const redRim = !!props.redRim;

    // 1. Dark wet wash-bay backdrop seen OUTSIDE through cleared glass
    const outG = ctx.createLinearGradient(0, 220, 0, 1180);
    outG.addColorStop(0, '#0a111d');
    outG.addColorStop(0.5, redRim ? '#2b0e14' : '#132032');
    outG.addColorStop(1, '#080c15');
    ctx.fillStyle = outG;
    ctx.fillRect(0, 0, W, H);

    const bayLight = ctx.createRadialGradient(W * 0.5, 420, 30, W * 0.5, 520, 480);
    bayLight.addColorStop(0, redRim ? 'rgba(239,68,68,0.38)' : 'rgba(250,204,21,0.30)');
    bayLight.addColorStop(1, 'rgba(8,12,21,0)');
    ctx.fillStyle = bayLight;
    ctx.fillRect(0, 220, W, 940);

    // 2. PHYSICALLY WIPED CLEAR GLASS BAND (dynamically masked strictly up to sqX when squeegeeAnim is active!)
    const winTop = 260, winBot = 1140;
    const slitTop = wipeStage === 0 ? 290 : 480;
    const slitBot = wipeStage === 0 ? 1090 : (wipeStage === 1 ? 650 : (wipeStage === 2 ? 720 : 945));
    const slitLeft = wipeStage === 0 ? 355 : 98;
    const fullSlitRight = wipeStage === 0 ? 725 : (W - 98);
    const sqX = squeegeeAnim ? lerp(slitLeft + 110, fullSlitRight - 95, easeOutCubic(p)) : fullSlitRight;
    // TRUE SQUEEGEE PHYSICS: foam stays 100% intact to the RIGHT of the blade until the rubber blade physically passes!
    const slitRight = squeegeeAnim ? sqX : fullSlitRight;

    ctx.save();
    ctx.beginPath();
    ctx.rect(slitLeft, slitTop, Math.max(4, slitRight - slitLeft), slitBot - slitTop);
    ctx.clip();

    // Subject A: Tailored Hooded Yellow Hi-Vis Raincoat Figure outside (Ep 1 & Ep 2 — face 100% shrouded!)
    if (showHiVisSleeve && faceReveal === 'none') {
      const sway = Math.sin(t * 2.2) * 5;
      drawHiVisRaincoatTorso(ctx, W * 0.5 + sway, 650, 0.96, { drawHoodedHead: true });

      if (showSpareFob) {
        const press = props.fobPress ? (0.5 + 0.5 * Math.sin(t * 9)) : 0;
        ctx.save();
        ctx.translate(W * 0.5 + sway + 10, 610);
        // Dark rubber gloved hand lifting car spare key fob + faded blue GYM tag
        ctx.fillStyle = '#141a24'; ctx.strokeStyle = '#04060b'; ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.roundRect(-48, -22, 92, 98, 22); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#0f172a'; ctx.strokeStyle = '#64748b'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.roundRect(-24, -84, 52, 92, 12); ctx.fill(); ctx.stroke();
        ctx.fillStyle = press > 0.4 ? '#ef4444' : '#334155';
        ctx.beginPath(); ctx.arc(2, -62, 7, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(2, 10, 12, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#2563eb'; ctx.strokeStyle = '#0a0f1d'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.roundRect(-18, 20, 40, 64, 8); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#e0f2fe'; ctx.font = '900 13px Consolas, monospace'; ctx.textAlign = 'center';
        ctx.fillText('GYM', 2, 56);
        ctx.restore();
      }
    }

    // Subject B: STALKER SLOW-REVEAL LADDER (Hood pushed back around neck collar + broad menacing adult shoulders + v1.14 face!)
    if (faceReveal !== 'none') {
      const att = getAttendantOrFallback(beat, clip);
      // Broad menacing adult hi-vis shoulders + pushed-back yellow rain hood collar behind neck (ZERO "yellow bob wig"!)
      drawHiVisRaincoatTorso(ctx, W * 0.5, 815, 1.24, { drawHoodedHead: false });
      ctx.fillStyle = '#a16207'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(W * 0.5, 805, 148, 42, 0, Math.PI * 0.92, Math.PI * 2.08);
      ctx.fill(); ctx.stroke();

      // Connected bent yellow hi-vis forearms rising from broad shoulders to pressed glass hands!
      if (showHands) {
        const armSides = squeegeeAnim ? [-1] : [-1, 1];
        for (const side of armSides) {
          const hx = W * 0.5 + side * 325;
          const shX = W * 0.5 + side * 235;
          ctx.fillStyle = '#b47806'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(shX - side * 28, 965);
          ctx.quadraticCurveTo(shX + side * 55, 875, hx - side * 32, 748);
          ctx.lineTo(hx + side * 34, 756);
          ctx.quadraticCurveTo(shX + side * 105, 885, shX + side * 66, 980);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#e2e8f0';
          ctx.beginPath();
          ctx.moveTo(hx - side * 32, 778); ctx.lineTo(hx + side * 34, 786);
          ctx.lineTo(hx + side * 38, 810); ctx.lineTo(hx - side * 28, 802);
          ctx.closePath(); ctx.fill(); ctx.stroke();
        }
      }

      // Realistic adult head-to-shoulder ratio (1.30..1.42 vs broad 1.24 shoulders — ZERO bobblehead!)
      const faceScale = faceReveal === 'eyes_only' ? 1.36 : (faceReveal === 'half_shadow' ? 1.38 : 1.42);
      const lean = lerp(12, 0, easeOutCubic(p));
      global.HorrorCharacters.drawCharacterRig(ctx, att, {
        x: W * 0.5,
        y: 688 + lean,
        scale: faceScale,
        t,
        macroFace: true,
        expressionOverride: faceReveal === 'eyes_only' ? 'wide_eyed' : 'grin'
      });

      // Soft foam-edge shadow along top & bottom edges of wiped clear streak
      const topRimS = ctx.createLinearGradient(0, slitTop, 0, slitTop + 44);
      topRimS.addColorStop(0, 'rgba(6,10,18,0.72)');
      topRimS.addColorStop(1, 'rgba(6,10,18,0)');
      ctx.fillStyle = topRimS;
      ctx.fillRect(slitLeft, slitTop, slitRight - slitLeft, 44);

      if (faceReveal === 'eyes_only' || faceReveal === 'half_shadow') {
        const botRimS = ctx.createLinearGradient(0, slitBot - 48, 0, slitBot);
        botRimS.addColorStop(0, 'rgba(6,10,18,0)');
        botRimS.addColorStop(1, 'rgba(6,10,18,0.82)');
        ctx.fillStyle = botRimS;
        ctx.fillRect(slitLeft, slitBot - 48, slitRight - slitLeft, 48);
      }
    }

    // Subject C: Realistic Slender Wet Rubber-Gloved Palms on Glass (connected to yellow sleeves when full-body!)
    if (showHands) {
      const sides = squeegeeAnim ? [-1] : [-1, 1];
      for (const side of sides) {
        const hx = W * 0.5 + side * (faceReveal === 'none' ? 175 : 325);
        const hy = faceReveal === 'none' ? 605 : 705;
        if (faceReveal === 'none') {
          ctx.fillStyle = '#b47806'; ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4.5;
          ctx.beginPath();
          ctx.moveTo(hx - side * 26, hy + 42); ctx.lineTo(hx + side * 28, hy + 42);
          ctx.lineTo(hx + side * 44, hy + 190); ctx.lineTo(hx - side * 22, hy + 190);
          ctx.closePath(); ctx.fill(); ctx.stroke();
        }
        drawWetGlovedGlassHand(ctx, hx, hy, side, 1.0);
      }
    }
    ctx.restore(); // end clear slit clip

    // 3. FOAM COVERING EVERYTHING OUTSIDE THE WIPED CLEAR SLIT
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, winTop, W, winBot - winTop);
    ctx.rect(slitLeft, slitTop, slitRight - slitLeft, slitBot - slitTop);
    ctx.clip('evenodd');
    drawFoamLayer(ctx, 0, winTop, W, winBot - winTop, foamThick, t);
    ctx.restore();

    // Soft Feathered Wet Squeegee Foam Smear along wiped edges (ZERO pearl-necklace circles!)
    ctx.save();
    if (wipeStage === 0) {
      for (const ex of [slitLeft, slitRight]) {
        const dir = ex === slitLeft ? -1 : 1;
        const smG = ctx.createLinearGradient(ex, 0, ex + dir * 24, 0);
        smG.addColorStop(0, 'rgba(241,248,255,0.78)');
        smG.addColorStop(0.55, 'rgba(218,232,246,0.34)');
        smG.addColorStop(1, 'rgba(218,232,246,0)');
        ctx.fillStyle = smG;
        ctx.fillRect(Math.min(ex, ex + dir * 24), slitTop, 24, slitBot - slitTop);
      }
    } else {
      const topSm = ctx.createLinearGradient(0, slitTop - 22, 0, slitTop + 8);
      topSm.addColorStop(0, 'rgba(226,238,250,0)');
      topSm.addColorStop(0.68, 'rgba(244,250,255,0.78)');
      topSm.addColorStop(1, 'rgba(244,250,255,0)');
      ctx.fillStyle = topSm;
      ctx.fillRect(slitLeft, slitTop - 22, slitRight - slitLeft, 30);

      const botSm = ctx.createLinearGradient(0, slitBot - 6, 0, slitBot + 24);
      botSm.addColorStop(0, 'rgba(244,250,255,0)');
      botSm.addColorStop(0.32, 'rgba(244,250,255,0.82)');
      botSm.addColorStop(1, 'rgba(226,238,250,0)');
      ctx.fillStyle = botSm;
      ctx.fillRect(slitLeft, slitBot - 6, slitRight - slitLeft, 30);
    }
    ctx.restore();

    // Animated Wet Rubber Squeegee PHYSICALLY HELD BY A GLOVED HAND & YELLOW HI-VIS SLEEVE (aligned strictly to sqX!)
    if (squeegeeAnim) {
      const bladeH = Math.max(130, slitBot - slitTop);
      const midY = slitTop + bladeH * 0.5;
      ctx.save();
      ctx.beginPath(); ctx.rect(92, winTop, W - 184, winBot - winTop); ctx.clip();
      // Rubber blade pressing onto glass
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#03050a'; ctx.lineWidth = 4;
      ctx.fillRect(sqX - 10, slitTop - 8, 20, bladeH + 16);
      ctx.strokeRect(sqX - 10, slitTop - 8, 20, bladeH + 16);
      // Chrome squeegee channel & black handle
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(sqX + 8, midY - 22, 26, 44);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(sqX + 30, midY - 14, 105, 28);
      ctx.strokeRect(sqX + 30, midY - 14, 105, 28);
      // Black rubber-gloved fist gripping the squeegee handle + yellow hi-vis forearm extending off right edge!
      ctx.fillStyle = '#111622';
      ctx.beginPath(); ctx.roundRect(sqX + 64, midY - 34, 68, 68, 18); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ca8a04';
      ctx.beginPath();
      ctx.moveTo(sqX + 126, midY - 38); ctx.lineTo(W + 20, midY - 24);
      ctx.lineTo(W + 20, midY + 58); ctx.lineTo(sqX + 126, midY + 38);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Silver reflective cuff stripe on squeegee arm!
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(sqX + 148, midY - 36, 26, 74);
      ctx.restore();
    }

    drawWaterDrops(ctx, t, 28, slitLeft, slitTop, slitRight - slitLeft, slitBot - slitTop, 0.36);

    // 4. Interior Car Window Frame + Full Rich 3D Door Card (y = winBot .. H — ZERO black void!)
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, W, winTop);
    ctx.fillRect(0, 0, 92, winBot);
    ctx.fillRect(W - 92, 0, 92, winBot);
    ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 6;
    ctx.strokeRect(92, winTop, W - 184, winBot - winTop);

    drawDetailedCarDoorCard(ctx, winBot, redRim ? 'rgba(239,68,68,0.48)' : 'rgba(147,197,253,0.28)');

    // Door Lock Pin cleanly at far-right sill (ZERO collision with left caption edge!)
    ctx.fillStyle = '#0b101b'; ctx.strokeStyle = '#475569'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(W - 186, winBot - 32, 34, 42, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(W - 178, winBot - 24, 18, 8);
  }

  // ---- SCENE 3: carwash_dashboard_bt ----
  function drawCarWashDashboardBt(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const mode = props.screenMode || 'second_vehicle';
    const hazards = !!props.hazards;
    const bootAjarHint = !!props.bootAjarHint;
    const devName = String(props.deviceName || 'BAY 3 ATTENDANT').toUpperCase();

    const conG = ctx.createLinearGradient(0, 0, 0, H);
    conG.addColorStop(0, '#070b14');
    conG.addColorStop(0.24, '#141d2e');
    conG.addColorStop(0.65, '#0d1320');
    conG.addColorStop(1, '#05070d');
    ctx.fillStyle = conG;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = 'rgba(148,163,184,0.22)'; ctx.lineWidth = 3; ctx.setLineDash([12, 10]);
    ctx.beginPath(); ctx.moveTo(40, 290); ctx.quadraticCurveTo(W * 0.5, 255, W - 40, 290); ctx.stroke();
    ctx.setLineDash([]);

    for (const vx of [62, W - 122]) {
      ctx.fillStyle = '#070a12'; ctx.strokeStyle = '#24304a'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect(vx, 420, 60, 340, 10); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#1e293b';
      for (let vy = 450; vy < 740; vy += 28) { ctx.beginPath(); ctx.moveTo(vx + 8, vy); ctx.lineTo(vx + 52, vy); ctx.stroke(); }
    }

    const sx = 150, sy = 350, sw = 780, sh = 525;
    ctx.fillStyle = 'rgba(0,0,0,0.68)';
    ctx.beginPath(); ctx.roundRect(sx - 10, sy + 14, sw + 20, sh + 10, 26); ctx.fill();

    const bezG = ctx.createLinearGradient(sx, sy, sx + sw, sy + sh);
    bezG.addColorStop(0, '#334155'); bezG.addColorStop(0.5, '#1e293b'); bezG.addColorStop(1, '#0f172a');
    ctx.fillStyle = bezG; ctx.strokeStyle = '#03050a'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.roundRect(sx, sy, sw, sh, 24); ctx.fill(); ctx.stroke();

    const ix = sx + 22, iy = sy + 22, iw = sw - 44, ih = sh - 44;
    ctx.fillStyle = '#060a13';
    ctx.beginPath(); ctx.roundRect(ix, iy, iw, ih, 14); ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(ix, iy, iw, 56);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '800 24px Consolas, monospace';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('0 MPH · PARK', ix + 22, iy + 29);
    ctx.textAlign = 'right';
    ctx.fillStyle = mode === 'no_signal_999' ? '#ef4444' : '#38bdf8';
    ctx.fillText(mode === 'no_signal_999' ? '✕ NO SERVICE' : 'ᛒ BT ACTIVE', ix + iw - 22, iy + 29);

    const isDanger = mode !== 'no_signal_999';
    ctx.fillStyle = isDanger ? 'rgba(127,29,29,0.52)' : 'rgba(30,41,59,0.75)';
    ctx.strokeStyle = isDanger ? '#ef4444' : '#facc15';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(ix + 28, iy + 78, iw - 56, 286, 14); ctx.fill(); ctx.stroke();

    let kicker = 'BAY 3 TELEMETRY ALERT';
    let headline = 'SECOND VEHICLE DETECTED';
    let subline = 'BAY 3 SHUTTER LOCK ACTIVE';
    if (mode === 'bt_paired') { kicker = 'BLUETOOTH AUTO-PAIRED'; headline = devName; subline = 'AUDIO STREAMING OVERRIDE'; }
    else if (mode === 'incoming_call') { kicker = 'INCOMING BLUETOOTH CALL'; headline = devName; subline = 'RINGING... [ PRESS TO DECLINE ]'; }
    else if (mode === 'no_signal_999') { kicker = 'EMERGENCY CALL FAILED'; headline = '999 — NO SIGNAL'; subline = 'STEEL ENCLOSURE BLOCKING CELL'; }
    else if (mode === 'locks_unlocked') { kicker = 'REMOTE KEY FOB SIGNAL'; headline = 'CENTRAL LOCKS: UNLOCKED'; subline = 'SPARE KEY #2 DETECTED OUTSIDE'; }
    else if (mode === 'hazards_hijack') { kicker = 'VEHICLE BODY CONTROL'; headline = 'HAZARD LIGHTS ACTIVE'; subline = 'TRIGGERED EXTERNALLY'; }
    else if (mode === 'bt_speaking') { kicker = 'BLUETOOTH AUDIO · LIVE MIC'; headline = devName; subline = 'SPEAKING THROUGH CABIN SPEAKERS'; }

    ctx.textAlign = 'center';
    ctx.fillStyle = '#fca5a5'; ctx.font = '800 23px Consolas, monospace';
    ctx.fillText(kicker, W * 0.5, iy + 128);
    ctx.fillStyle = '#ffffff'; ctx.font = '900 42px "Montserrat", "Arial Black", sans-serif';
    drawWrappedText(ctx, headline, W * 0.5, iy + 204, iw - 104, 48, 2);
    ctx.fillStyle = '#facc15'; ctx.font = '800 24px Consolas, monospace';
    ctx.fillText(subline, W * 0.5, iy + 322, iw - 96);

    if (bootAjarHint) {
      ctx.fillStyle = 'rgba(245,158,11,0.20)';
      ctx.strokeStyle = 'rgba(250,204,21,0.75)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(ix + 130, iy + ih - 74, iw - 260, 52, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fde047'; ctx.font = '900 25px Consolas, monospace';
      ctx.fillText('⚠ REAR BOOT: AJAR', W * 0.5, iy + ih - 47);
    }

    const hazOn = hazards && (Math.sin(t * 9.5) > -0.1);
    ctx.fillStyle = hazOn ? '#dc2626' : '#2a1216';
    ctx.strokeStyle = hazOn ? '#fca5a5' : '#475569'; ctx.lineWidth = 4;
    if (hazOn) { ctx.shadowColor = '#ef4444'; ctx.shadowBlur = 28; }
    ctx.beginPath(); ctx.roundRect(W * 0.5 - 56, 916, 112, 74, 12); ctx.fill(); ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(W * 0.5, 933); ctx.lineTo(W * 0.5 + 22, 972); ctx.lineTo(W * 0.5 - 22, 972); ctx.closePath(); ctx.stroke();

    for (const dx of [310, 770]) {
      ctx.fillStyle = '#0c121e'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(dx, 952, 42, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#64748b'; ctx.beginPath(); ctx.arc(dx, 952, 26, 0, Math.PI * 2); ctx.fill();
    }

    // Center gear-shifter console & cupholders grounding lower half cleanly (y = 1320 .. H)
    ctx.fillStyle = '#090e18';
    ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.roundRect(220, 1310, 640, 620, 32); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.roundRect(455, 1380, 170, 220, 26); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#334155';
    ctx.beginPath(); ctx.roundRect(495, 1410, 90, 64, 18); ctx.fill(); ctx.stroke();

    if (hazOn) {
      const hg = ctx.createRadialGradient(W * 0.5, 950, 40, W * 0.5, 760, 780);
      hg.addColorStop(0, 'rgba(245,158,11,0.34)');
      hg.addColorStop(1, 'rgba(245,158,11,0)');
      ctx.fillStyle = hg;
      ctx.fillRect(0, 0, W, H);
    }
  }

  // ---- SCENE 4: carwash_interior_crouch ----
  function drawCarWashInteriorCrouch(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const view = props.carView || 'footwell_crouch';
    const redStrobe = !!props.redStrobe;
    const pulseOn = redStrobe && (Math.sin(t * 5.8) > -0.2);

    // ---- VARIANT A: handle_reach (Rich 3D door panel + lock pin slamming down cleanly!) ----
    if (view === 'handle_reach') {
      ctx.fillStyle = '#090e18';
      ctx.fillRect(0, 0, W, H);
      drawFoamLayer(ctx, 0, 0, W, 455, 0.88, t);
      drawDetailedCarDoorCard(ctx, 455, pulseOn ? 'rgba(239,68,68,0.48)' : 'rgba(147,197,253,0.32)');

      // Chrome door lock bezel & lock pin slamming down cleanly
      const slamP = easeOutCubic(clamp(p * 1.8, 0, 1));
      const pinY = props.lockDown ? lerp(404, 444, slamP) : 404;
      ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#475569'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect(455, 450, 130, 36, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0f172a'; ctx.strokeStyle = '#03050a'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.roundRect(496, pinY, 48, 70, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = props.lockDown && slamP > 0.7 ? '#22c55e' : '#ef4444';
      ctx.fillRect(504, pinY + 14, 32, 12);

      // Natural angled parka forearm & articulated palm pressing straight DOWN on the lock pin!
      ctx.save();
      ctx.translate(520, pinY - 12);
      ctx.rotate(-0.18 + slamP * 0.14);
      // Parka sleeve reaching cleanly off right edge
      ctx.fillStyle = '#162235'; ctx.strokeStyle = '#04060b'; ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(110, -52); ctx.lineTo(660, -145); ctx.lineTo(660, 12); ctx.lineTo(100, 38);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0e1522';
      ctx.beginPath(); ctx.roundRect(84, -54, 34, 94, 8); ctx.fill(); ctx.stroke();
      // Anatomically contoured pressing hand (palm + thumb + arched fingers pressing lock pin!)
      const hG = ctx.createLinearGradient(-48, -42, 92, 34);
      hG.addColorStop(0, '#d79e7a'); hG.addColorStop(0.6, '#9a715a'); hG.addColorStop(1, '#583f34');
      ctx.fillStyle = hG;
      ctx.beginPath();
      ctx.moveTo(86, -42); ctx.quadraticCurveTo(22, -56, -34, -22);
      ctx.quadraticCurveTo(-52, 4, -24, 18); ctx.lineTo(84, 32);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Extended index/middle finger pad pressing top of lock pin
      ctx.beginPath(); ctx.roundRect(-42, -16, 62, 22, 10); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(-24, 4, 54, 20, 9); ctx.fill(); ctx.stroke();
      ctx.restore();
      return;
    }

    // ---- VARIANT B: footwell_crouch (Owen crouched cleanly INSIDE the driver/passenger seat footwell — NOT between two seats!) ----
    if (view === 'footwell_crouch') {
      ctx.fillStyle = '#070a12';
      ctx.fillRect(0, 0, W, H);
      drawFoamLayer(ctx, 20, 120, W - 40, 560, 0.85, t);
      ctx.fillStyle = '#080c15';
      ctx.fillRect(0, 0, W, 165); // car roof headliner

      // Single Wide Contoured Front Seat Backrest directly BEHIND Owen (grounds him cleanly inside his seat/footwell!)
      const seatG = ctx.createLinearGradient(255, 360, 825, 880);
      seatG.addColorStop(0, '#1e293b'); seatG.addColorStop(0.5, '#121a2b'); seatG.addColorStop(1, '#070a12');
      ctx.fillStyle = seatG; ctx.strokeStyle = '#03050a'; ctx.lineWidth = 5.5;
      ctx.beginPath(); ctx.roundRect(245, 445, 590, 440, 56); ctx.fill(); ctx.stroke();
      // Left interior B-pillar & right side window frame
      ctx.fillStyle = '#0b101c';
      ctx.fillRect(0, 155, 118, 720);
      ctx.fillRect(W - 96, 155, 96, 720);

      // Practical cabin cyan/crimson strobe wash
      const glow = ctx.createLinearGradient(W, 380, 240, 860);
      glow.addColorStop(0, pulseOn ? 'rgba(239,68,68,0.48)' : 'rgba(56,189,248,0.34)');
      glow.addColorStop(1, 'rgba(7,10,18,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 140, W, 920);

      // Owen crouched low — positioned at y=710 so upper window stays 100% clear for stopwatch overlay!
      const breath = Math.sin(t * 4.5) * 2.5;
      const tremor = Math.sin(t * 22) * 1.1;
      ctx.save();
      ctx.translate(540 + tremor, 710 + breath);

      ctx.fillStyle = '#141e2e'; ctx.strokeStyle = '#04060b'; ctx.lineWidth = 5.5;
      ctx.beginPath(); ctx.ellipse(0, 235, 310, 180, 0, Math.PI, Math.PI * 2); ctx.fill(); ctx.stroke();

      if (global.HorrorCharacters && global.HorrorCharacters.drawProtagonistHead) {
        global.HorrorCharacters.drawProtagonistHead(ctx, {
          view: 'front', t,
          rimColor: pulseOn ? 'rgba(248,113,113,0.85)' : 'rgba(125,211,252,0.78)',
          rimLightSkin: pulseOn ? '#e49f8e' : '#d2ad9c',
          midSkin: '#947062',
          darkSkin: '#2d252e',
          catchlight: pulseOn ? '#fecaca' : '#e0f2fe',
          lookX: 2, lookY: -2
        });
      }

      if (props.handOverMouth) {
        ctx.fillStyle = '#152031'; ctx.strokeStyle = '#04060b'; ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(-278, 320); ctx.lineTo(-112, 92); ctx.lineTo(-22, 138); ctx.lineTo(-142, 340);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        if (global.HorrorCharacters && global.HorrorCharacters.drawArticulatedHand) {
          global.HorrorCharacters.drawArticulatedHand(ctx, {
            pose: 'over_mouth',
            rimColor: pulseOn ? 'rgba(248,113,113,0.78)' : 'rgba(125,211,252,0.68)'
          });
        }
      }
      ctx.restore();

      // Detailed foreground dark dashboard underside, glovebox latch & footwell lighting (y = 895 .. H)
      const dashG = ctx.createLinearGradient(0, 895, 0, H);
      dashG.addColorStop(0, '#182336'); dashG.addColorStop(0.14, '#0d1320'); dashG.addColorStop(1, '#04060b');
      ctx.fillStyle = dashG; ctx.strokeStyle = '#03050a'; ctx.lineWidth = 6;
      ctx.fillRect(-10, 895, W + 20, H - 885); ctx.strokeRect(-10, 895, W + 20, H - 885);
      ctx.strokeStyle = 'rgba(148,163,184,0.22)'; ctx.lineWidth = 3;
      ctx.strokeRect(110, 945, 860, 240);
      ctx.fillStyle = '#334155';
      ctx.beginPath(); ctx.roundRect(455, 965, 170, 32, 8); ctx.fill();
      ctx.strokeStyle = pulseOn ? 'rgba(248,113,113,0.48)' : 'rgba(125,211,252,0.34)';
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(0, 898); ctx.lineTo(W, 898); ctx.stroke();
      return;
    }

    // ---- VARIANT C: seat_duck / mirror_glimpse (Detailed Car Interior + Sculpted Seat + Seatbelt + Door Trim!) ----
    ctx.fillStyle = '#080c15';
    ctx.fillRect(0, 0, W, H);
    drawFoamLayer(ctx, 0, 200, W, 710, 0.80, t);
    ctx.fillStyle = '#090e18';
    ctx.fillRect(0, 0, W, 210);
    // Window B-pillar divider & roof grab handle
    ctx.fillStyle = '#0c121e';
    ctx.fillRect(620, 195, 76, 725);
    ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 4;
    ctx.strokeRect(620, 195, 76, 725);

    // Far-side lower car door trim strictly BEHIND Owen (below side window, NO door panel layered in front of his torso!)
    const trimG = ctx.createLinearGradient(0, 905, 0, H);
    trimG.addColorStop(0, '#162032'); trimG.addColorStop(0.25, '#0c121e'); trimG.addColorStop(1, '#04060b');
    ctx.fillStyle = trimG; ctx.fillRect(0, 905, W, H - 905);
    ctx.fillStyle = '#05080f'; ctx.fillRect(0, 898, W, 18);

    if (pulseOn) {
      const rg = ctx.createRadialGradient(820, 420, 40, 620, 560, 580);
      rg.addColorStop(0, 'rgba(239,68,68,0.52)');
      rg.addColorStop(1, 'rgba(8,12,21,0)');
      ctx.fillStyle = rg;
      ctx.fillRect(0, 180, W, 940);
    }

    // Sculpted 3D Charcoal Driver's Seat Backrest, Bolster Seam, Headrest Posts & Diagonal Seatbelt!
    const seatG = ctx.createLinearGradient(55, 360, 365, 1180);
    seatG.addColorStop(0, '#1e293b'); seatG.addColorStop(0.5, '#111827'); seatG.addColorStop(1, '#060910');
    ctx.fillStyle = seatG; ctx.strokeStyle = '#03050a'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.roundRect(55, 560, 295, 780, 48); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(115, 380, 185, 158, 36); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#64748b';
    ctx.fillRect(160, 534, 14, 30); ctx.fillRect(236, 534, 14, 30);
    ctx.strokeStyle = 'rgba(148,163,184,0.18)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.roundRect(82, 590, 240, 620, 34); ctx.stroke();

    const breath = Math.sin(t * 3.4) * 2.5;
    ctx.save();
    ctx.translate(345, 925 + breath);
    ctx.scale(1.12, 1.12);
    if (global.HorrorCharacters && global.HorrorCharacters.drawProtagonistHead) {
      global.HorrorCharacters.drawProtagonistHead(ctx, {
        view: view === 'mirror_glimpse' ? 'three_quarter' : 'profile', t,
        rimColor: pulseOn ? 'rgba(248,113,113,0.88)' : 'rgba(147,197,253,0.72)',
        rimLightSkin: pulseOn ? '#e49e8d' : '#d4aa92',
        midSkin: '#997364',
        darkSkin: '#44353a',
        catchlight: pulseOn ? '#fecaca' : '#e0f2fe',
        lookX: 2, lookY: view === 'mirror_glimpse' ? -3 : 0
      });
    }
    if (global.HorrorCharacters && global.HorrorCharacters.drawProtagonistTorsoBust) {
      global.HorrorCharacters.drawProtagonistTorsoBust(ctx, {
        rimColor: pulseOn ? 'rgba(248,113,113,0.82)' : 'rgba(147,197,253,0.56)',
        jacketDark: '#0b101b',
        jacketMid: '#182438',
        jacketLit: pulseOn ? '#54252e' : '#283954',
        bottomY: 460
      });
    }
    ctx.restore();

    // Foreground Seat Cushion / Armrest Bolster grounding Owen cleanly inside the seat (ZERO floating coat cutoff!)
    ctx.fillStyle = '#0d1422'; ctx.strokeStyle = '#04060b'; ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-10, 1265); ctx.quadraticCurveTo(W * 0.45, 1235, W + 10, 1275);
    ctx.lineTo(W + 10, H); ctx.lineTo(-10, H);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(148,163,184,0.22)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 1268); ctx.quadraticCurveTo(W * 0.45, 1238, W, 1278); ctx.stroke();
  }

  // ---- SCENE 5: carwash_bay_blueprint ----
  function drawCarWashBayBlueprint(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const distLabel = String(props.distLabel || '4.2 m');
    const attPos = clamp(typeof props.attendantPos === 'number' ? props.attendantPos : 0.2, 0.08, 0.92);
    const gantryPos = clamp(typeof props.gantryPos === 'number' ? props.gantryPos : 0.4, 0.15, 0.85);
    const activeStage = clamp(Number(props.activeStage) || 2, 1, 6);

    const bg = ctx.createRadialGradient(W * 0.5, 680, 80, W * 0.5, 680, 1080);
    bg.addColorStop(0, '#142642'); bg.addColorStop(1, '#070f1d');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = 'rgba(96,165,250,0.09)'; ctx.lineWidth = 1.5;
    for (let x = 0; x <= W; x += 36) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y <= H; y += 36) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    ctx.textAlign = 'center';
    ctx.fillStyle = '#facc15'; ctx.font = '900 48px "Montserrat", monospace';
    ctx.fillText(`BAY 3 · ${distLabel}`, W * 0.5, 342);
    ctx.fillStyle = 'rgba(191,219,254,0.85)'; ctx.font = '800 22px Consolas, monospace';
    ctx.fillText('AUTOMATED ROLLOVER TUNNEL — TOP VIEW', W * 0.5, 386);

    const bx = 220, by = 425, bw = 640, bh = 530;
    ctx.fillStyle = 'rgba(10,18,34,0.84)'; ctx.strokeStyle = '#93c5fd'; ctx.lineWidth = 5;
    ctx.fillRect(bx, by, bw, bh); ctx.strokeRect(bx, by, bw, bh);

    ctx.fillStyle = '#dc2626';
    ctx.fillRect(bx + 36, by - 14, bw - 72, 28);
    ctx.fillRect(bx + 36, by + bh - 14, bw - 72, 28);
    ctx.fillStyle = '#ffffff'; ctx.font = '900 20px Consolas, monospace';
    ctx.fillText('EXIT SHUTTER [LOCKED]', W * 0.5, by + 6);
    ctx.fillText('ENTRY SHUTTER [LOCKED]', W * 0.5, by + bh + 6);

    const carX = W * 0.5, carY = 585;
    ctx.fillStyle = '#334155'; ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(carX - 88, carY - 115, 176, 230, 32); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.roundRect(carX - 68, carY - 68, 136, 48, 10); ctx.fill();
    ctx.beginPath(); ctx.roundRect(carX - 64, carY + 46, 128, 36, 8); ctx.fill();
    ctx.fillStyle = '#f8fafc'; ctx.font = '900 22px Consolas, monospace';
    ctx.fillText('YOU', carX, carY + 6);

    const gy = lerp(by + 45, by + bh - 45, gantryPos);
    ctx.strokeStyle = 'rgba(56,189,248,0.68)'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(bx + 10, gy); ctx.lineTo(bx + bw - 10, gy); ctx.stroke();

    const beamY = by + bh - 110;
    ctx.strokeStyle = props.showBeamBreak ? '#ef4444' : 'rgba(239,68,68,0.45)';
    ctx.lineWidth = 3.5; ctx.setLineDash([12, 8]);
    ctx.beginPath(); ctx.moveTo(bx + 12, beamY); ctx.lineTo(bx + bw - 12, beamY); ctx.stroke();
    ctx.setLineDash([]);

    const attY = lerp(by + bh - 46, carY + 115, easeOutCubic(lerp(Math.max(0.05, attPos - 0.12), attPos, p)));
    const attX = attPos > 0.7 ? carX - 122 : carX;
    const ringP = (t * 1.8) % 1;
    ctx.strokeStyle = `rgba(239,68,68,${(1 - ringP) * 0.9})`; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(attX, attY, 24 + ringP * 52, 0, Math.PI * 2); ctx.stroke();

    ctx.fillStyle = '#facc15'; ctx.strokeStyle = '#090d14'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(attX, attY, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#090d14'; ctx.font = '900 18px monospace';
    ctx.fillText('?', attX, attY + 2);

    ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 4; ctx.setLineDash([10, 8]);
    ctx.beginPath(); ctx.moveTo(attX, attY - 24); ctx.lineTo(carX, carY + 118); ctx.stroke();
    ctx.setLineDash([]);

    const stages = ['1 PRE', '2 FOAM', '3 BRUSH', '4 RINSE', '5 WAX', '6 DRY'];
    const sw = 132, sh = 48, gap = 12;
    const sx0 = (W - (6 * sw + 5 * gap)) * 0.5;
    for (let i = 0; i < 6; i++) {
      const x = sx0 + i * (sw + gap);
      const isCur = (i + 1) === activeStage;
      const isDone = (i + 1) < activeStage;
      ctx.fillStyle = isCur ? '#ef4444' : (isDone ? 'rgba(56,189,248,0.28)' : 'rgba(15,23,42,0.78)');
      ctx.strokeStyle = isCur ? '#fca5a5' : 'rgba(148,163,184,0.38)';
      ctx.lineWidth = isCur ? 3.5 : 2;
      ctx.beginPath(); ctx.roundRect(x, 990, sw, sh, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = isCur ? '#ffffff' : '#e2e8f0';
      ctx.font = '900 20px Consolas, monospace';
      ctx.fillText(stages[i], x + sw * 0.5, 1016);
    }
  }

  // ---- SCENE 6: carwash_rearview_mirror ----
  // Grounded Full Car Cabin Frame + Sculpted Rear-View Mirror + Tailored Yellow Hi-Vis Arm & Realistic Gloved Fingers over Headrest!
  function drawCarWashRearviewMirror(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const bootOpen = clamp(typeof props.bootOpen === 'number' ? props.bootOpen : 0.85, 0, 1);
    const showRearHand = !!props.showRearHand;
    const handClose = !!props.handClose;
    const yellowSpill = !!props.yellowSpill;

    // 1. Grounded Car Windscreen & Cabin Interior Backdrop (NO blank maroon void!)
    const bgG = ctx.createLinearGradient(0, 0, 0, H);
    bgG.addColorStop(0, '#090e18'); bgG.addColorStop(0.5, '#121b2b'); bgG.addColorStop(1, '#05080f');
    ctx.fillStyle = bgG; ctx.fillRect(0, 0, W, H);
    drawFoamLayer(ctx, 68, 220, W - 136, 1060, 0.42, t);
    ctx.fillStyle = 'rgba(5,8,15,0.62)';
    ctx.fillRect(0, 220, W, 1060);

    // Roof headliner, twin folded sun-visors & angled A-pillars
    ctx.fillStyle = '#0b101c';
    ctx.fillRect(0, 0, W, 240);
    ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(65, 128, 355, 86, 16); ctx.roundRect(W - 420, 128, 355, 86, 16); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#070a12';
    ctx.beginPath(); ctx.moveTo(0, 220); ctx.lineTo(120, 220); ctx.lineTo(54, 1300); ctx.lineTo(0, 1300); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(W, 220); ctx.lineTo(W - 120, 220); ctx.lineTo(W - 54, 1300); ctx.lineTo(W, 1300); ctx.closePath(); ctx.fill();

    // Lower dashboard silhouette grounding bottom of frame cleanly!
    const dashG = ctx.createLinearGradient(0, 1265, 0, H);
    dashG.addColorStop(0, '#182336'); dashG.addColorStop(0.18, '#0c121e'); dashG.addColorStop(1, '#04060b');
    ctx.fillStyle = dashG; ctx.strokeStyle = '#03050a'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(0, 1305); ctx.quadraticCurveTo(W * 0.5, 1245, W, 1305); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill(); ctx.stroke();

    // Mirror mounting stalk & ball-joint housing
    ctx.fillStyle = '#162032'; ctx.strokeStyle = '#03050a'; ctx.lineWidth = 5;
    ctx.fillRect(W * 0.5 - 24, 195, 48, 175); ctx.strokeRect(W * 0.5 - 24, 195, 48, 175);

    // 2. Sculpted Interior Rear-View Mirror Housing
    const mx = 86, my = 355, mw = 908, mh = 445;
    ctx.fillStyle = 'rgba(0,0,0,0.74)';
    ctx.beginPath(); ctx.roundRect(mx - 8, my + 16, mw + 16, mh + 8, 52); ctx.fill();
    ctx.fillStyle = '#162032'; ctx.strokeStyle = '#03050a'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.roundRect(mx, my, mw, mh, 48); ctx.fill(); ctx.stroke();

    ctx.save();
    ctx.beginPath(); ctx.roundRect(mx + 22, my + 22, mw - 44, mh - 44, 34); ctx.clip();

    const mirG = ctx.createLinearGradient(0, my, 0, my + mh);
    mirG.addColorStop(0, '#0a101d'); mirG.addColorStop(0.55, '#141d2e'); mirG.addColorStop(1, '#060910');
    ctx.fillStyle = mirG; ctx.fillRect(mx, my, mw, mh);

    const liftAmt = lerp(Math.max(0.08, bootOpen - 0.35), bootOpen, easeOutCubic(p));
    const crackH = Math.round(150 * liftAmt);
    const shelfY = my + 260;

    if (crackH > 4) {
      const bootGlow = ctx.createLinearGradient(0, shelfY - crackH, 0, my + mh);
      bootGlow.addColorStop(0, yellowSpill ? 'rgba(254,240,138,0.96)' : 'rgba(251,146,60,0.82)');
      bootGlow.addColorStop(0.45, yellowSpill ? 'rgba(234,179,8,0.48)' : 'rgba(234,88,12,0.32)');
      bootGlow.addColorStop(1, 'rgba(6,9,16,0)');
      ctx.fillStyle = bootGlow;
      ctx.fillRect(mx + 74, shelfY - crackH, mw - 148, crackH + 220);

      // Rising rear boot lid underside + hydraulic struts
      ctx.fillStyle = '#0c121e'; ctx.strokeStyle = '#03050a'; ctx.lineWidth = 5;
      ctx.fillRect(mx + 64, my, mw - 128, Math.max(20, (shelfY - crackH) - my));
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(mx + 140, shelfY); ctx.lineTo(mx + 120, shelfY - crackH);
      ctx.moveTo(mx + mw - 140, shelfY); ctx.lineTo(mx + mw - 120, shelfY - crackH);
      ctx.stroke();
    }

    // Keep tilted dropped parcel shelf visible in continuity across both mirror climax beats!
    if (props.shelfDrop || showRearHand) {
      ctx.save();
      ctx.translate(mx + mw * 0.5, shelfY - 10);
      ctx.rotate(props.shelfDrop ? lerp(0.02, 0.22, easeOutCubic(p)) : 0.22);
      ctx.fillStyle = '#090e18'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 4;
      ctx.fillRect(-mw * 0.36, -22, mw * 0.72, 32); ctx.strokeRect(-mw * 0.36, -22, mw * 0.72, 32);
      ctx.restore();
    }

    // Yellow Hi-Vis Arm rising UPWARD FROM BEHIND THE REAR SEAT / OPEN BOOT FLOOR (100% physically grounded — NEVER descending from ceiling!)
    if (showRearHand) {
      const reachP = easeOutCubic(clamp(p * 1.4, 0, 1));
      const hx = mx + mw - 250;
      const armTopY = handClose ? lerp(shelfY - 56, shelfY - 82, reachP) : lerp(shelfY - 38, shelfY - 68, reachP);
      // Yellow hi-vis forearm rising UP from behind the seat back into the bright open boot gap!
      ctx.save();
      const armG = ctx.createLinearGradient(hx - 60, armTopY, hx + 80, shelfY + 28);
      armG.addColorStop(0, '#eab308'); armG.addColorStop(0.55, '#ca8a04'); armG.addColorStop(1, '#713f12');
      ctx.fillStyle = armG; ctx.strokeStyle = '#04060b'; ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(hx - 48, shelfY + 25);
      ctx.lineTo(hx - 44, armTopY);
      ctx.lineTo(hx + 52, armTopY - 8);
      ctx.lineTo(hx + 76, shelfY + 25);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Silver reflective hi-vis cuff stripe right below the gloved wrist!
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(hx - 45, armTopY + 14, 98, 18);
      ctx.strokeRect(hx - 45, armTopY + 14, 98, 18);
      ctx.restore();
    }

    // Rear Bench Seat Backrest & Twin Headrests drawn IN FRONT of the boot floor & rising forearm!
    ctx.fillStyle = '#0f1624'; ctx.strokeStyle = '#04060b'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.roundRect(mx + 90, shelfY + 14, mw - 180, 185, 22); ctx.fill(); ctx.stroke();
    for (const hx of [mx + 250, mx + mw - 250]) {
      ctx.fillStyle = '#151f31';
      ctx.beginPath(); ctx.roundRect(hx - 78, shelfY - 70, 156, 100, 26); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(148,163,184,0.18)'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.roundRect(hx - 62, shelfY - 56, 124, 72, 18); ctx.stroke();
      ctx.strokeStyle = '#04060b'; ctx.lineWidth = 5;
    }

    // Wet Black Rubber-Gloved Fingers clamping DOWN OVER THE TOP EDGE of the right headrest (with deep cast shadow & separated tapered fingers!)
    if (showRearHand) {
      const reachP = easeOutCubic(clamp(p * 1.4, 0, 1));
      const hx = mx + mw - 250;
      const hy = handClose ? lerp(shelfY - 72, shelfY - 58, reachP) : lerp(shelfY - 82, shelfY - 68, reachP);
      const sc = handClose ? lerp(1.16, 1.32, reachP) : 1.04;

      ctx.save();
      ctx.translate(hx, hy);
      ctx.scale(sc, sc);
      // Deep contact shadow under gripping fingers on headrest leather
      ctx.fillStyle = 'rgba(2,4,8,0.68)';
      ctx.beginPath(); ctx.ellipse(0, 18, 68, 34, 0, 0, Math.PI * 2); ctx.fill();
      // Sculpted dark rubber-gloved knuckles & 4 distinctly separated tapered fingers gripping downward!
      const fSpecs = [
        { x: -46, ang: 0.14, len: 50, w: 20 },
        { x: -16, ang: 0.04, len: 64, w: 21 },
        { x:  16, ang: -0.04, len: 60, w: 21 },
        { x:  44, ang: -0.14, len: 46, w: 19 }
      ];
      for (const fs of fSpecs) {
        ctx.save();
        ctx.translate(fs.x, -16);
        ctx.rotate(fs.ang);
        const fg = ctx.createLinearGradient(0, 0, 0, fs.len);
        fg.addColorStop(0, '#273142'); fg.addColorStop(0.5, '#111622'); fg.addColorStop(1, '#05080f');
        ctx.fillStyle = fg; ctx.strokeStyle = '#03050a'; ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-fs.w * 0.5, 0);
        ctx.lineTo(-fs.w * 0.42, fs.len - 12);
        ctx.quadraticCurveTo(0, fs.len + 4, fs.w * 0.42, fs.len - 12);
        ctx.lineTo(fs.w * 0.5, 0);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // Wet specular knuckle highlight catching yellow boot light
        ctx.strokeStyle = 'rgba(254,240,138,0.48)'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(-fs.w * 0.25, fs.len * 0.42); ctx.lineTo(fs.w * 0.25, fs.len * 0.42); ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }

    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.beginPath();
    ctx.moveTo(mx + 140, my); ctx.lineTo(mx + 290, my);
    ctx.lineTo(mx + 130, my + mh); ctx.lineTo(mx - 20, my + mh);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function drawCarWashScene(ctx, sceneName, beat, clip, p, t) {
    switch (sceneName) {
      case 'carwash_windscreen_foam':
        drawCarWashWindscreenFoam(ctx, beat, clip, p, t);
        return true;
      case 'carwash_side_window_reveal':
        drawCarWashSideWindowReveal(ctx, beat, clip, p, t);
        return true;
      case 'carwash_dashboard_bt':
        drawCarWashDashboardBt(ctx, beat, clip, p, t);
        return true;
      case 'carwash_interior_crouch':
        drawCarWashInteriorCrouch(ctx, beat, clip, p, t);
        return true;
      case 'carwash_bay_blueprint':
        drawCarWashBayBlueprint(ctx, beat, clip, p, t);
        return true;
      case 'carwash_rearview_mirror':
        drawCarWashRearviewMirror(ctx, beat, clip, p, t);
        return true;
      default:
        return false;
    }
  }

  global.HorrorCarWashScenes = {
    drawCarWashScene
  };
})(window);
