// ============================================================================
// BEHIND THE LATCH v8.7.0 — Pure 2D Animated Graphic-Novel Vector Scenes
//   THE BASEMENT DOOR (3:12 A.M.) — Visual-Critic Master Pass
//     - Realistic adult proportions (tapered neck, broad shoulders, natural elbows,
//       sculpted hands, wet denim legs + grounded boots/shoes w/ contact shadows)
//     - Draped olive parka hood merging smoothly into shoulders (zero egg dome!)
//     - Contoured shaded stubble (zero speckled dots), softer recessed eye sockets
//     - Unified 1-point perspective kitchen w/ baseboards & downward pendant light cone
//     - 3D foreshortened opening cellar door w/ thickness edge + landing slab
//     - Flush drywall breaker box w/ EMT conduits, 120V/240V decal & molded 15A/20A levers
//     - Unmistakable rain-lit empty gravel driveway w/ window mullions, mailbox & apron
//     - Recessed aluminum patio mortise latch + rubber weatherstrip + silver shim pry
//     - True optical fisheye keyhole barrel + overhead bulb glare + varied push-in angles
//     - Pixel-locked SPLIT_X = 468 amber-vs-slate dilemma backdrop matching #01-#16
// ============================================================================
(function (global) {
  'use strict';

  const W = 1080;
  const H = 1920;
  const INK = '#06080f';

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function easeOutCubic(u) { const c = clamp(u, 0, 1); return 1 - Math.pow(1 - c, 3); }
  function easeInOutCubic(u) {
    const c = clamp(u, 0, 1);
    return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
  }
  function hash(n) {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
  }

  function getStalkerLook() {
    return (global.HorrorCharacters && global.HorrorCharacters.getStalkerLook)
      ? global.HorrorCharacters.getStalkerLook()
      : (global.__HORROR_STALKER_LOOK__ === 'uncanny' ? 'uncanny' : 'classic');
  }

  function drawWoodGrainRect(ctx, x, y, w, h, baseHex, darkLine, lightLine, count, vertical) {
    ctx.save();
    ctx.fillStyle = baseHex; ctx.fillRect(x, y, w, h);
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    const n = count || 20;
    for (let i = 0; i < n; i++) {
      const r = hash(i * 11.3 + x * 0.1 + y * 0.07);
      const r2 = hash(i * 23.7 + 4.1);
      ctx.strokeStyle = i % 3 === 0 ? lightLine : darkLine;
      ctx.lineWidth = 1.2 + r * 2.2;
      ctx.beginPath();
      if (vertical !== false) {
        const lx = x + (i / n) * w + (r - 0.5) * 16;
        ctx.moveTo(lx, y);
        ctx.bezierCurveTo(lx + (r2 - 0.5) * 20, y + h * 0.33, lx - (r - 0.5) * 18, y + h * 0.66, lx + (r2 - 0.5) * 12, y + h);
      } else {
        const ly = y + (i / n) * h + (r - 0.5) * 14;
        ctx.moveTo(x, ly);
        ctx.bezierCurveTo(x + w * 0.33, ly + (r2 - 0.5) * 12, x + w * 0.66, ly - (r - 0.5) * 10, x + w, ly + (r2 - 0.5) * 8);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawWallHatching(ctx, x, y, w, h, alpha, count) {
    ctx.save();
    ctx.strokeStyle = `rgba(0,0,0,${alpha || 0.16})`;
    ctx.lineWidth = 1.5;
    const n = count || 58;
    for (let i = 0; i < n; i++) {
      const rx = x + hash(i * 3.7 + 1.3 + x * 0.03) * w;
      const ry = y + hash(i * 9.1 + 0.7 + y * 0.03) * h;
      const len = 28 + hash(i * 5.3) * 64;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - len * 0.22, ry + len); ctx.stroke();
    }
    ctx.restore();
  }

  function drawScrew(ctx, sx, sy, r, angle) {
    ctx.save(); ctx.translate(sx, sy); ctx.rotate(angle || 0.4);
    ctx.fillStyle = '#3d2817'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.8, r * 0.24);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = Math.max(1.4, r * 0.22);
    ctx.beginPath(); ctx.moveTo(-r * 0.64, 0); ctx.lineTo(r * 0.64, 0); ctx.stroke();
    ctx.restore();
  }

  function drawDustPuffs(ctx, cx, cy, t, count, color) {
    ctx.save();
    for (let i = 0; i < (count || 8); i++) {
      const cycle = ((t * 2.1 + hash(i * 17.3)) % 1.0);
      const side = i % 2 === 0 ? -1 : 1;
      const px = cx + side * (160 + cycle * 110);
      const py = cy + (hash(i * 7.1) - 0.5) * 280 + cycle * 40;
      const r = 8 + cycle * 26;
      const a = Math.sin(cycle * Math.PI) * 0.34;
      if (a <= 0.01) continue;
      ctx.fillStyle = color ? `rgba(252,165,165,${a.toFixed(3)})` : `rgba(226,232,240,${a.toFixed(3)})`;
      ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawPerspectiveFloor(ctx, yTop, vpX, vpY, leftHex, rightHex, planks) {
    const h = H - yTop;
    const fg = ctx.createLinearGradient(0, yTop, W, yTop);
    fg.addColorStop(0, leftHex || '#241a13');
    fg.addColorStop(0.5, '#1b1411');
    fg.addColorStop(1, rightHex || '#16202b');
    ctx.fillStyle = fg; ctx.fillRect(0, yTop, W, h);

    const dg = ctx.createLinearGradient(0, yTop, 0, H);
    dg.addColorStop(0, 'rgba(0,0,0,0.06)');
    dg.addColorStop(0.56, 'rgba(4,5,10,0.36)');
    dg.addColorStop(1, 'rgba(2,3,7,0.82)');
    ctx.fillStyle = dg; ctx.fillRect(0, yTop, W, h);

    ctx.save(); ctx.beginPath(); ctx.rect(0, yTop, W, h); ctx.clip();
    const n = planks || 14;
    for (let i = 0; i <= n; i++) {
      const botX = lerp(-260, W + 260, i / n);
      const tTop = (yTop - vpY) / (H - vpY);
      const topX = lerp(vpX, botX, tTop);
      ctx.strokeStyle = 'rgba(4,5,9,0.74)'; ctx.lineWidth = 2.6 + Math.abs(i - n * 0.5) * 0.14;
      ctx.beginPath(); ctx.moveTo(topX, yTop); ctx.lineTo(botX, H); ctx.stroke();
      ctx.strokeStyle = i < n * 0.5 ? 'rgba(251,191,36,0.08)' : 'rgba(148,210,248,0.07)';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(topX + 4, yTop); ctx.lineTo(botX + 10, H); ctx.stroke();
    }
    let y = yTop + 20, step = 30, row = 0;
    while (y < H) {
      ctx.strokeStyle = 'rgba(4,5,9,0.44)'; ctx.lineWidth = 2;
      for (let j = 0; j < n; j++) {
        if ((j + row) % 3 !== 0) continue;
        const bx0 = lerp(-260, W + 260, j / n), bx1 = lerp(-260, W + 260, (j + 1) / n);
        const u = (y - vpY) / (H - vpY);
        ctx.beginPath(); ctx.moveTo(lerp(vpX, bx0, u), y); ctx.lineTo(lerp(vpX, bx1, u), y); ctx.stroke();
      }
      y += step; step *= 1.38; row++;
    }
    ctx.restore();
    ctx.fillStyle = '#140f0c'; ctx.fillRect(0, yTop - 16, W, 18);
    ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, yTop - 16); ctx.lineTo(W, yTop - 16); ctx.moveTo(0, yTop); ctx.lineTo(W, yTop); ctx.stroke();
  }

  function drawRainStreaks(ctx, t, x0, y0, w, h, count, alpha, slant) {
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, w, h); ctx.clip();
    const cnt = count || 48, al = alpha ?? 0.34, dx = slant ?? -22;
    ctx.lineCap = 'round';
    for (let i = 0; i < cnt; i++) {
      const depth = hash(i * 19.7 + 0.4);
      const speed = 1320 + depth * 920;
      const len = 32 + depth * 58;
      const rx = x0 + ((hash(i * 7.3) * (w + 180) + t * (dx * 6.0)) % (w + 180) + (w + 180)) % (w + 180) - 90;
      const ry = y0 + ((hash(i * 13.1) * (h + 160) + t * speed) % (h + 160)) - 80;
      ctx.strokeStyle = `rgba(186,230,253,${(al * (0.35 + 0.65 * depth)).toFixed(3)})`;
      ctx.lineWidth = 1.2 + depth * 1.4;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx + dx * (len / 70), ry + len); ctx.stroke();
    }
    ctx.restore();
  }

  function drawGlassDroplets(ctx, x0, y0, w, h, count) {
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, w, h); ctx.clip();
    for (let i = 0; i < count; i++) {
      const dx = x0 + hash(i * 17.3 + 0.2) * w;
      const dy = y0 + hash(i * 31.1 + 0.8) * h;
      const r = 2.2 + hash(i * 9.7) * 4.2;
      ctx.fillStyle = 'rgba(203,234,255,0.28)';
      ctx.beginPath(); ctx.ellipse(dx, dy, r * 0.72, r * 1.35, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.52)';
      ctx.beginPath(); ctx.arc(dx - r * 0.2, dy - r * 0.4, r * 0.28, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawVignette(ctx, strength, crimson) {
    const s = strength ?? 0.48;
    const vg = ctx.createRadialGradient(W * 0.46, H * 0.40, 260, W * 0.5, H * 0.48, 1260);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(0.68, crimson ? `rgba(52,6,12,${(s * 0.36).toFixed(3)})` : `rgba(3,6,14,${(s * 0.34).toFixed(3)})`);
    vg.addColorStop(1, crimson ? `rgba(36,4,8,${s.toFixed(3)})` : `rgba(2,4,10,${s.toFixed(3)})`);
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  }

  function drawForensicBrackets(ctx, x, y, w, h, color, pulseAlpha) {
    const a = pulseAlpha ?? 0.92;
    const len = Math.min(38, w * 0.25, h * 0.25);
    ctx.save();
    ctx.strokeStyle = color || '#ef4444'; ctx.globalAlpha = a;
    ctx.lineWidth = 5.5; ctx.lineCap = 'square';
    ctx.shadowColor = color || '#ef4444'; ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.moveTo(x, y + len); ctx.lineTo(x, y); ctx.lineTo(x + len, y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + w - len, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + len); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y + h - len); ctx.lineTo(x, y + h); ctx.lineTo(x + len, y + h); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + w - len, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w, y + h - len); ctx.stroke();
    ctx.restore();
  }

  function drawSculptedHand(ctx, hx, hy, sc, rotDeg, skinHex) {
    ctx.save(); ctx.translate(hx, hy); ctx.rotate((rotDeg || 0) * Math.PI / 180); ctx.scale(sc, sc);
    ctx.fillStyle = skinHex || '#c5967b'; ctx.strokeStyle = INK; ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(-12, -16); ctx.lineTo(12, -16); ctx.lineTo(15, 6);
    ctx.quadraticCurveTo(10, 20, 0, 20); ctx.quadraticCurveTo(-12, 18, -14, 6);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Subtle thumb & knuckle crease
    ctx.strokeStyle = 'rgba(42,20,14,0.48)'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(-6, 12); ctx.lineTo(-6, 2); ctx.moveTo(2, 14); ctx.lineTo(2, 2); ctx.moveTo(9, 12); ctx.lineTo(9, 3); ctx.stroke();
    ctx.restore();
  }

  // ---- REFINED LATE-40s FATHER PORTRAIT (Realistic Jaw, Shaded Stubble, Soft Sockets!) ----
  function drawDadPortrait(ctx, fx, fy, sc, state, t, look, outfit) {
    ctx.save();
    const shiver = state === 'pleading' ? Math.sin(t * 24) * 1.1 : 0;
    ctx.translate(fx + shiver, fy);
    ctx.scale(sc, sc);

    const isCreepy = state === 'climax_stare' || state === 'unblinking_glare' || state === 'caught_cold';
    if (isCreepy && look === 'uncanny' && global.HorrorCharacters && global.HorrorCharacters.drawUncannyUnhumanHead) {
      global.HorrorCharacters.drawUncannyUnhumanHead(ctx, 0, 2, 1.0, {
        t, eyeState: 'wide', mouthState: state === 'climax_stare' ? 'grin' : 'tense',
        rimColor: outfit === 'flannel' ? '#f59e0b' : '#ef4444'
      });
      ctx.restore();
      return;
    }

    if (state === 'listening_freeze') ctx.rotate(-0.045);
    else if (state === 'climax_stare') ctx.rotate(0.04);

    const skinLit = isCreepy ? '#c0a292' : '#d8ae93';
    const skinMid = isCreepy ? '#93776a' : '#b7876b';
    const skinDark = isCreepy ? '#523e36' : '#744b37';

    // 1. Tapered adult neck + trapezius collar slopes
    ctx.fillStyle = skinDark; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-34, 78); ctx.lineTo(-44, 150); ctx.lineTo(44, 150); ctx.lineTo(34, 78); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(0,0,0,0.38)'; ctx.beginPath(); ctx.ellipse(0, 94, 34, 16, 0, 0, Math.PI * 2); ctx.fill();

    // 2. Sculpted ears
    for (const side of [-1, 1]) {
      ctx.fillStyle = skinMid; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.ellipse(side * 72, -2, 13, 25, side * 0.14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    // 3. Defined angular adult jawline & skull
    const fg = ctx.createRadialGradient(-20, -34, 14, 0, 12, 126);
    fg.addColorStop(0, skinLit); fg.addColorStop(0.68, skinMid); fg.addColorStop(1, skinDark);
    ctx.fillStyle = fg; ctx.strokeStyle = INK; ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(-70, -40);
    ctx.bezierCurveTo(-74, 16, -62, 68, -36, 98);
    ctx.quadraticCurveTo(0, 118, 36, 98);
    ctx.bezierCurveTo(62, 68, 74, 16, 70, -40);
    ctx.bezierCurveTo(66, -110, 38, -124, 0, -124);
    ctx.bezierCurveTo(-38, -124, -66, -110, -70, -40);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Clipped chiaroscuro planes + SMOOTH contoured shaded stubble (ZERO speckly rash dots!)
    ctx.save(); ctx.clip();
    // Smooth dark shaded jaw/beard gradient
    const bg = ctx.createLinearGradient(0, 34, 0, 118);
    bg.addColorStop(0, 'rgba(32,26,24,0)');
    bg.addColorStop(0.32, 'rgba(36,28,26,0.34)');
    bg.addColorStop(1, 'rgba(24,20,20,0.62)');
    ctx.fillStyle = bg; ctx.fillRect(-74, 34, 148, 92);
    // Cheek hollows
    ctx.fillStyle = isCreepy ? 'rgba(26,10,16,0.34)' : 'rgba(68,36,26,0.20)';
    ctx.beginPath(); ctx.ellipse(-60, 26, 20, 56, 0.14, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(60, 26, 20, 56, -0.14, 0, Math.PI * 2); ctx.fill();
    // Tension forehead & nasolabial lines
    ctx.strokeStyle = 'rgba(42,20,14,0.32)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-30, -60); ctx.quadraticCurveTo(0, -66, 30, -60);
    ctx.moveTo(-26, 20); ctx.quadraticCurveTo(-40, 44, -42, 72);
    ctx.moveTo(26, 20); ctx.quadraticCurveTo(40, 44, 42, 72); ctx.stroke();
    // Subtle directional rim highlight across bridge/forehead
    ctx.fillStyle = outfit === 'flannel' ? 'rgba(254,240,138,0.12)' : 'rgba(186,230,253,0.14)';
    ctx.beginPath(); ctx.ellipse(-18, -56, 28, 16, -0.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // 4. Short layered dark-brown hair w/ silver temple rim
    ctx.fillStyle = '#241d19'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-76, -24);
    ctx.bezierCurveTo(-82, -104, -46, -134, 0, -134);
    ctx.bezierCurveTo(46, -134, 82, -104, 76, -24);
    ctx.lineTo(68, -4); ctx.lineTo(60, -46);
    ctx.quadraticCurveTo(26, -82, -12, -72);
    ctx.quadraticCurveTo(-46, -78, -62, -40);
    ctx.lineTo(-68, -4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = outfit === 'flannel' ? 'rgba(253,224,71,0.44)' : 'rgba(186,230,253,0.44)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, -46, 84, Math.PI * 1.24, Math.PI * 1.76); ctx.stroke();

    // 5. Restrained recessed eye sockets + crisp almond eyes (NO panda rings!)
    const eyeY = -10;
    const glanceX = state === 'listening_freeze' ? -4 : (state === 'crack_glimpse' ? -2 : 0);
    const isPlead = state === 'pleading' || state === 'relief_urgent';
    for (const side of [-1, 1]) {
      const ex = side * 28;
      const sg = ctx.createRadialGradient(ex, eyeY + 3, 4, ex, eyeY + 3, 28);
      sg.addColorStop(0, isCreepy ? 'rgba(24,8,14,0.48)' : 'rgba(62,32,26,0.32)');
      sg.addColorStop(1, 'rgba(24,8,14,0)');
      ctx.fillStyle = sg; ctx.beginPath(); ctx.ellipse(ex, eyeY + 3, 26, 18, 0, 0, Math.PI * 2); ctx.fill();

      const eh = isCreepy ? 10.5 : isPlead ? 10 : 8.8;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(ex - 19, eyeY + 1);
      ctx.quadraticCurveTo(ex, eyeY - eh - 2, ex + 19, eyeY + 1);
      ctx.quadraticCurveTo(ex, eyeY + eh, ex - 19, eyeY + 1);
      ctx.closePath();
      ctx.fillStyle = '#eef2f6'; ctx.fill(); ctx.clip();
      if (isCreepy) {
        ctx.strokeStyle = 'rgba(220,38,38,0.65)'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(ex - 17, eyeY + 1); ctx.lineTo(ex - 8, eyeY - 1); ctx.stroke();
      }
      ctx.fillStyle = isCreepy ? '#6e9491' : '#4a6868';
      ctx.beginPath(); ctx.arc(ex + glanceX, eyeY + 1, isCreepy ? 7.2 : 7.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#04060c';
      ctx.beginPath(); ctx.arc(ex + glanceX, eyeY + 1, isCreepy ? 2.6 : 3.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      ctx.beginPath(); ctx.arc(ex + glanceX - 2.2, eyeY - 2, 1.8, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      ctx.strokeStyle = INK; ctx.lineWidth = 4.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(ex - 20, eyeY + 1); ctx.quadraticCurveTo(ex, eyeY - eh - 2, ex + 20, eyeY + 1); ctx.stroke();
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(ex - 16, eyeY + 3); ctx.quadraticCurveTo(ex, eyeY + eh, ex + 16, eyeY + 3); ctx.stroke();

      ctx.strokeStyle = '#1f1714'; ctx.lineWidth = 5.4;
      ctx.beginPath();
      if (isPlead) { ctx.moveTo(ex - side * 18, eyeY - 29); ctx.quadraticCurveTo(ex, eyeY - 22, ex + side * 18, eyeY - 16); }
      else if (state === 'climax_stare') { ctx.moveTo(ex - side * 20, eyeY - 18); ctx.quadraticCurveTo(ex, eyeY - 28, ex + side * 16, eyeY - 24); }
      else { ctx.moveTo(ex - 19, eyeY - 23); ctx.lineTo(ex + 19, eyeY - 20); }
      ctx.stroke();
    }

    // 6. Straight nose & nostril shadows
    ctx.strokeStyle = skinDark; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-2, -6); ctx.quadraticCurveTo(-7, 20, -4, 30); ctx.stroke();
    ctx.fillStyle = 'rgba(42,20,14,0.48)';
    ctx.beginPath(); ctx.ellipse(-6, 33, 4.6, 2.5, 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(6, 33, 4.6, 2.5, -0.2, 0, Math.PI * 2); ctx.fill();

    // 7. Grounded mouth acting (subtle grimace/tense line — NO meme tooth-strip!)
    ctx.strokeStyle = INK; ctx.lineWidth = 3.2;
    if (state === 'climax_stare') {
      ctx.fillStyle = '#240b10';
      ctx.beginPath(); ctx.moveTo(-30, 58); ctx.quadraticCurveTo(0, 74, 30, 58); ctx.quadraticCurveTo(0, 62, -30, 58); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#dcd4c6'; ctx.fillRect(-19, 59.5, 38, 4.5);
    } else if (isPlead) {
      const mOpen = 6 + Math.abs(Math.sin(t * 11)) * 5;
      ctx.fillStyle = '#361216';
      ctx.beginPath(); ctx.moveTo(-20, 62); ctx.quadraticCurveTo(0, 53 - mOpen * 0.3, 20, 62); ctx.quadraticCurveTo(0, 66 + mOpen, -20, 62); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e5e7eb'; ctx.fillRect(-12, 57, 24, 3.2);
    } else {
      ctx.strokeStyle = '#3d1e19'; ctx.lineWidth = 3.8;
      ctx.beginPath(); ctx.moveTo(-20, 62); ctx.lineTo(20, 62); ctx.stroke();
    }
    ctx.restore();
  }

  // Broad-shouldered Basement Dad plaid flannel torso w/ grounded denim legs & boots!
  function drawPlaidFlannelTorso(ctx, cx, baseY, sc) {
    ctx.save(); ctx.translate(cx, baseY); ctx.scale(sc, sc);
    // Ground contact shadow
    ctx.fillStyle = 'rgba(0,0,0,0.52)'; ctx.beginPath(); ctx.ellipse(0, 2, 86, 16, 0, 0, Math.PI * 2); ctx.fill();
    // Boots grounded cleanly at baseY=0
    ctx.fillStyle = '#18181b'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.roundRect(sd * 38 - 28, -22, 56, 24, 8); ctx.fill(); ctx.stroke(); }
    // Lighter blue-grey denim jeans w/ knee crease rim
    ctx.fillStyle = '#2d415a'; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-64, -226); ctx.lineTo(64, -226); ctx.lineTo(66, -16); ctx.lineTo(14, -16);
    ctx.lineTo(0, -132); ctx.lineTo(-14, -16); ctx.lineTo(-66, -16); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(203,213,225,0.18)'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(-46, -190); ctx.lineTo(-48, -32); ctx.moveTo(46, -190); ctx.lineTo(48, -32); ctx.stroke();

    // Articulated curved flannel sleeves + sculpted hands
    ctx.fillStyle = '#6b1c22'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-98, -372); ctx.quadraticCurveTo(-132, -298, -116, -222); ctx.lineTo(-84, -218); ctx.quadraticCurveTo(-92, -284, -76, -326); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(98, -372); ctx.quadraticCurveTo(132, -298, 116, -222); ctx.lineTo(84, -218); ctx.quadraticCurveTo(92, -284, 76, -326); ctx.closePath(); ctx.fill(); ctx.stroke();
    drawSculptedHand(ctx, -100, -206, 0.92, 6, '#c5967b');
    drawSculptedHand(ctx, 100, -206, 0.92, -6, '#c5967b');

    // Broad flannel torso clipped w/ irregular fabric-wrapped plaid
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-80, -214); ctx.lineTo(-108, -360);
    ctx.quadraticCurveTo(-88, -416, -32, -424); ctx.lineTo(32, -424);
    ctx.quadraticCurveTo(88, -416, 108, -360); ctx.lineTo(80, -214);
    ctx.closePath();
    const fg = ctx.createLinearGradient(-108, -420, 108, -214);
    fg.addColorStop(0, '#962830'); fg.addColorStop(0.5, '#7a2027'); fg.addColorStop(1, '#4a1217');
    ctx.fillStyle = fg; ctx.fill(); ctx.clip();
    ctx.strokeStyle = 'rgba(14,10,14,0.54)'; ctx.lineWidth = 10;
    for (let px = -100; px <= 100; px += 38) { ctx.beginPath(); ctx.moveTo(px, -430); ctx.quadraticCurveTo(px * 0.92, -320, px * 0.85, -205); ctx.stroke(); }
    for (let py = -402; py <= -220; py += 38) { ctx.beginPath(); ctx.moveTo(-115, py); ctx.quadraticCurveTo(0, py + 8, 115, py); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(250,204,21,0.16)'; ctx.lineWidth = 2;
    for (let px = -80; px <= 100; px += 38) { ctx.beginPath(); ctx.moveTo(px, -430); ctx.quadraticCurveTo(px * 0.92, -320, px * 0.85, -205); ctx.stroke(); }
    ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(-80, -214); ctx.lineTo(-108, -360);
    ctx.quadraticCurveTo(-88, -416, -32, -424); ctx.lineTo(32, -424);
    ctx.quadraticCurveTo(88, -416, 108, -360); ctx.lineTo(80, -214);
    ctx.closePath(); ctx.stroke();
    ctx.fillStyle = '#e5e7eb';
    ctx.beginPath(); ctx.moveTo(-26, -424); ctx.lineTo(0, -376); ctx.lineTo(26, -424); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  // Broad-shouldered Patio Dad wet olive rain parka w/ draped hood + grounded legs!
  function drawOliveParkaTorso(ctx, cx, baseY, sc, holdFlashlight, pressPalm) {
    ctx.save(); ctx.translate(cx, baseY); ctx.scale(sc, sc);
    // Ground contact shadow on porch deck
    ctx.fillStyle = 'rgba(0,0,0,0.56)'; ctx.beginPath(); ctx.ellipse(0, 2, 86, 16, 0, 0, Math.PI * 2); ctx.fill();
    // Boots grounded cleanly at baseY=0
    ctx.fillStyle = '#18181b'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.roundRect(sd * 38 - 28, -22, 56, 24, 8); ctx.fill(); ctx.stroke(); }
    // Visible wet slate-blue denim legs against dark porch!
    ctx.fillStyle = '#2d415a'; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-64, -226); ctx.lineTo(64, -226); ctx.lineTo(66, -16); ctx.lineTo(14, -16);
    ctx.lineTo(0, -132); ctx.lineTo(-14, -16); ctx.lineTo(-66, -16); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(186,230,253,0.22)'; ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.moveTo(-46, -190); ctx.lineTo(-48, -32); ctx.moveTo(46, -190); ctx.lineTo(48, -32); ctx.stroke();

    // Draped rain parka hood merging smoothly straight into shoulders (ZERO floating egg!)
    ctx.fillStyle = '#293728'; ctx.strokeStyle = INK; ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(-104, -366);
    ctx.bezierCurveTo(-112, -456, -88, -562, 0, -566);
    ctx.bezierCurveTo(88, -562, 112, -456, 104, -366);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Hood rim sheen
    ctx.strokeStyle = 'rgba(186,230,253,0.34)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, -478, 86, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();

    // Left arm (raised wet palm pressing glass on bd_b07 OR hanging down)
    ctx.fillStyle = '#2d3b2c'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    if (pressPalm) {
      ctx.beginPath(); ctx.moveTo(-98, -372); ctx.quadraticCurveTo(-152, -396, -142, -462); ctx.lineTo(-108, -462); ctx.quadraticCurveTo(-112, -398, -76, -346); ctx.closePath(); ctx.fill(); ctx.stroke();
      drawSculptedHand(ctx, -124, -476, 1.15, -8, '#c5967b');
    } else {
      ctx.beginPath(); ctx.moveTo(-98, -372); ctx.quadraticCurveTo(-132, -298, -116, -222); ctx.lineTo(-84, -218); ctx.quadraticCurveTo(-92, -284, -76, -326); ctx.closePath(); ctx.fill(); ctx.stroke();
      drawSculptedHand(ctx, -100, -206, 0.92, 6, '#c5967b');
    }

    // Right arm holding aluminum flashlight OR hanging
    if (holdFlashlight) {
      ctx.fillStyle = '#2d3b2c';
      ctx.beginPath(); ctx.moveTo(98, -372); ctx.quadraticCurveTo(148, -324, 126, -286); ctx.lineTo(94, -280); ctx.quadraticCurveTo(106, -318, 76, -334); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.roundRect(102, -304, 52, 22, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fef08a'; ctx.fillRect(144, -301, 10, 16);
      drawSculptedHand(ctx, 112, -290, 0.90, -14, '#c5967b');
    } else {
      ctx.fillStyle = '#2d3b2c';
      ctx.beginPath(); ctx.moveTo(98, -372); ctx.quadraticCurveTo(132, -298, 116, -222); ctx.lineTo(84, -218); ctx.quadraticCurveTo(92, -284, 76, -326); ctx.closePath(); ctx.fill(); ctx.stroke();
      drawSculptedHand(ctx, 100, -206, 0.92, -6, '#c5967b');
    }

    const pg = ctx.createLinearGradient(-108, -420, 108, -206);
    pg.addColorStop(0, '#445740'); pg.addColorStop(0.55, '#2b3829'); pg.addColorStop(1, '#192218');
    ctx.fillStyle = pg; ctx.strokeStyle = INK; ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(-80, -208); ctx.lineTo(-108, -360);
    ctx.quadraticCurveTo(-88, -418, -32, -424); ctx.lineTo(32, -424);
    ctx.quadraticCurveTo(88, -418, 108, -360); ctx.lineTo(80, -208);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Zipper storm flap & white drawstrings!
    ctx.strokeStyle = '#141c13'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -420); ctx.lineTo(0, -210); ctx.stroke();
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(-24, -416); ctx.lineTo(-26, -356); ctx.moveTo(24, -416); ctx.lineTo(28, -352); ctx.stroke();
    ctx.restore();
  }

  // Sculpted adult back-view OTS protagonist (tapered shoulders, bent elbow reach, shoes!)
  function drawKitchenProtagonistOTS(ctx, cx, baseY, sc, headTurnDeg, stepRight, reachLeft) {
    ctx.save(); ctx.translate(cx, baseY); ctx.scale(sc, sc);
    ctx.fillStyle = 'rgba(0,0,0,0.58)'; ctx.beginPath(); ctx.ellipse(0, 6, 98, 22, 0, 0, Math.PI * 2); ctx.fill();

    const sx = stepRight ? 20 : 0;
    ctx.fillStyle = '#0f172a'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.roundRect(-72, -14, 54, 22, 8); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(22 + sx * 0.6, -14, 54, 22, 8); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#1a273a'; ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(-68, -204); ctx.lineTo(68, -204);
    ctx.lineTo(76 + sx, -14); ctx.lineTo(24 + sx * 0.6, -14);
    ctx.lineTo(8, -116); ctx.lineTo(-8, -116);
    ctx.lineTo(-24, -14); ctx.lineTo(-76, -14);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Bent adult elbow reaching toward brass cellar bolt on bd_b08!
    ctx.fillStyle = '#192538'; ctx.lineWidth = 5;
    if (reachLeft) {
      ctx.beginPath();
      ctx.moveTo(-98, -334);
      ctx.quadraticCurveTo(-150, -330, -148, -372);
      ctx.lineTo(-162, -412); ctx.lineTo(-132, -422);
      ctx.quadraticCurveTo(-116, -376, -108, -356);
      ctx.lineTo(-74, -304); ctx.closePath(); ctx.fill(); ctx.stroke();
      drawSculptedHand(ctx, -146, -426, 1.0, -24, '#cfa289');
    } else {
      ctx.beginPath(); ctx.moveTo(-96, -332); ctx.quadraticCurveTo(-126, -270, -112, -214); ctx.lineTo(-82, -210); ctx.quadraticCurveTo(-88, -264, -72, -296); ctx.closePath(); ctx.fill(); ctx.stroke();
      drawSculptedHand(ctx, -98, -198, 0.88, 6, '#cfa289');
    }
    ctx.fillStyle = '#192538';
    ctx.beginPath(); ctx.moveTo(96, -332); ctx.quadraticCurveTo(126, -270, 112, -214); ctx.lineTo(82, -210); ctx.quadraticCurveTo(88, -264, 72, -296); ctx.closePath(); ctx.fill(); ctx.stroke();
    drawSculptedHand(ctx, 98, -198, 0.88, -6, '#cfa289');

    const tg = ctx.createLinearGradient(-108, -378, 108, -176);
    tg.addColorStop(0, '#2a2622'); tg.addColorStop(0.5, '#151d2e'); tg.addColorStop(1, '#182738');
    ctx.fillStyle = tg; ctx.strokeStyle = INK; ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(-80, -190); ctx.lineTo(-104, -322);
    ctx.quadraticCurveTo(-88, -376, -32, -382); ctx.lineTo(32, -382);
    ctx.quadraticCurveTo(88, -376, 104, -322); ctx.lineTo(80, -190);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.strokeStyle = 'rgba(251,191,36,0.48)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-98, -320); ctx.quadraticCurveTo(-82, -368, -32, -378); ctx.stroke();
    ctx.strokeStyle = 'rgba(56,189,248,0.45)';
    ctx.beginPath(); ctx.moveTo(98, -320); ctx.quadraticCurveTo(82, -368, 32, -378); ctx.stroke();

    // Draped hoodie back fold + proportional adult head/ears
    ctx.fillStyle = '#1b2434'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.ellipse(0, -358, 46, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.translate(0, -408); ctx.rotate((headTurnDeg || 0) * Math.PI / 180);
    ctx.fillStyle = '#181416'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(0, 0, 42, 48, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(251,191,36,0.34)'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(0, 0, 40, Math.PI * 0.88, Math.PI * 1.48); ctx.stroke();
    ctx.strokeStyle = 'rgba(186,230,253,0.34)';
    ctx.beginPath(); ctx.arc(0, 0, 40, -Math.PI * 0.48, Math.PI * 0.14); ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  function drawBrassSlideBolt(ctx, x, y, sc, openU, motionGhost) {
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
    ctx.fillStyle = '#8d6418'; ctx.strokeStyle = INK; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.roundRect(72, -26, 34, 52, 6); ctx.fill(); ctx.stroke();
    drawScrew(ctx, 89, -15, 3.8, 0.3); drawScrew(ctx, 89, 15, 3.8, 1.1);
    const pg = ctx.createLinearGradient(-84, -24, 62, 24);
    pg.addColorStop(0, '#ca982e'); pg.addColorStop(0.5, '#7c5514'); pg.addColorStop(1, '#3d2408');
    ctx.fillStyle = pg; ctx.beginPath(); ctx.roundRect(-84, -26, 148, 52, 7); ctx.fill(); ctx.stroke();
    drawScrew(ctx, -66, -15, 3.8, 0.7); drawScrew(ctx, -66, 15, 3.8, 1.4);
    drawScrew(ctx, 46, -15, 3.8, 0.2); drawScrew(ctx, 46, 15, 3.8, 0.9);
    const shift = -lerp(0, 74, clamp(openU, 0, 1));
    if (motionGhost && openU > 0.05 && openU < 0.95) {
      for (let g = 1; g <= 3; g++) {
        ctx.fillStyle = `rgba(250,204,21,${0.18 - g * 0.04})`;
        ctx.beginPath(); ctx.roundRect(-60 + shift + g * 18, -10, 154, 20, 7); ctx.fill();
      }
    }
    const sg = ctx.createLinearGradient(0, -11, 0, 11);
    sg.addColorStop(0, '#fef08a'); sg.addColorStop(0.45, '#ca8a04'); sg.addColorStop(1, '#451a03');
    ctx.fillStyle = sg; ctx.strokeStyle = INK; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.roundRect(-60 + shift, -10, 154, 20, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(-22 + shift, -20, 18, 40, 6); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  // ============================================================================
  // SCENE 1: basement_cellar_door (#01, #05 shot2, #10, #15)
  // ============================================================================
  function drawBasementCellarDoor(ctx, beat, clip, p, t) {
    const sp = (beat && beat.sceneProps) || {};
    const state = sp.state || 'pounding_wide';

    if (state === 'bright_seam_macro') {
      drawWoodGrainRect(ctx, 0, 0, W, 650, '#2e2119', 'rgba(0,0,0,0.42)', 'rgba(251,191,36,0.06)', 22, true);
      ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 6; ctx.strokeRect(140, 390, 660, 210);
      ctx.fillStyle = '#090708'; ctx.fillRect(0, 646, W, 16);
      const gg = ctx.createLinearGradient(0, 662, 0, 742);
      gg.addColorStop(0, '#fef08a'); gg.addColorStop(0.55, '#f59e0b'); gg.addColorStop(1, '#92400e');
      ctx.fillStyle = gg; ctx.fillRect(88, 662, 796, 80);
      ctx.fillStyle = '#18110c'; ctx.fillRect(0, 0, 88, 760); ctx.fillRect(884, 0, 196, 760);
      ctx.strokeStyle = 'rgba(62,32,8,0.42)'; ctx.lineWidth = 4;
      for (const rx of [220, 440, 660]) { ctx.beginPath(); ctx.moveTo(rx, 662); ctx.lineTo(rx, 742); ctx.stroke(); }
      drawPerspectiveFloor(ctx, 742, 468, 420, '#2a1c12', '#171314', 14);
      const spill = ctx.createLinearGradient(0, 742, 0, 1280);
      spill.addColorStop(0, 'rgba(253,224,71,0.52)'); spill.addColorStop(0.45, 'rgba(245,158,11,0.18)'); spill.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = spill; ctx.fillRect(88, 742, 796, 538);
      drawVignette(ctx, 0.42, false);
      return;
    }

    const crimson = state === 'slam_rattle' || state === 'bolt_sliding_open';
    const zoom = state === 'slam_rattle' ? 1.06 : 1.0;
    ctx.save();
    if (zoom > 1.0) { ctx.translate(468, 700); ctx.scale(zoom, zoom); ctx.translate(-468, -700); }

    const wg = ctx.createLinearGradient(0, 0, 0, 1240);
    if (crimson) { wg.addColorStop(0, '#1e080d'); wg.addColorStop(0.55, '#2b0c15'); wg.addColorStop(1, '#100408'); }
    else { wg.addColorStop(0, '#161b26'); wg.addColorStop(0.55, '#1e2433'); wg.addColorStop(1, '#0e1118'); }
    ctx.fillStyle = wg; ctx.fillRect(0, 0, W, 1240);
    drawWallHatching(ctx, 0, 0, W, 1240, 0.16, 62);
    const lg = ctx.createRadialGradient(468, 220, 30, 468, 420, 720);
    lg.addColorStop(0, crimson ? 'rgba(239,68,68,0.30)' : 'rgba(245,158,11,0.28)'); lg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = lg; ctx.fillRect(0, 0, W, 1240);

    drawPerspectiveFloor(ctx, 1240, 468, 520, crimson ? '#280e12' : '#261a12', '#121319', 14);

    const dx = 196, dy = 342, dw = 536, dh = 898;
    const shakeX = (state === 'pounding_wide' || state === 'slam_rattle') ? Math.sin(t * 68) * (state === 'slam_rattle' ? 10 : 6) : 0;
    const boltU = state === 'bolt_sliding_open' ? easeInOutCubic(clamp(p / 0.34, 0, 1)) : 0;
    const swing = state === 'bolt_sliding_open' ? easeOutCubic(clamp((p - 0.30) / 0.54, 0, 1)) * 0.68 : 0;

    ctx.fillStyle = 'rgba(253,224,71,0.88)'; ctx.fillRect(dx + 10, 1230, dw - 20, 14);
    const flGlow = ctx.createRadialGradient(dx + dw * 0.5, 1240, 40, dx + dw * 0.5, 1380, 480);
    flGlow.addColorStop(0, 'rgba(245,158,11,0.48)'); flGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = flGlow; ctx.fillRect(0, 1228, W, 620);

    ctx.save(); ctx.translate(shakeX, 0);
    ctx.fillStyle = '#18110c'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
    ctx.fillRect(dx - 24, dy - 22, dw + 48, dh + 24); ctx.strokeRect(dx - 24, dy - 22, dw + 48, dh + 24);

    ctx.save(); ctx.beginPath(); ctx.rect(dx, dy, dw, dh); ctx.clip();
    const bg = ctx.createRadialGradient(dx + dw * 0.54, dy + 170, 20, dx + dw * 0.52, dy + 420, 560);
    bg.addColorStop(0, '#fef08a'); bg.addColorStop(0.32, '#d97706'); bg.addColorStop(0.76, '#451a03'); bg.addColorStop(1, '#120804');
    ctx.fillStyle = bg; ctx.fillRect(dx, dy, dw, dh);
    ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(dx + dw * 0.66, dy); ctx.lineTo(dx + dw * 0.66, dy + 128); ctx.stroke();
    ctx.fillStyle = '#fef9c3'; ctx.beginPath(); ctx.arc(dx + dw * 0.66, dy + 148, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Wooden top landing slab + descending steps grounding Basement Dad!
    ctx.fillStyle = '#331d10'; ctx.fillRect(dx, dy + dh - 60, dw, 60);
    for (let s = 0; s < 4; s++) {
      ctx.fillStyle = `rgba(38,18,8,${0.48 + s * 0.08})`;
      ctx.fillRect(dx + 12, dy + dh - 260 + s * 52, dw - 24, 22);
    }
    if (swing > 0.08) {
      const chX = dx + dw * 0.64;
      drawPlaidFlannelTorso(ctx, chX, dy + dh - 24, 1.12, 'hanging');
      drawDadPortrait(ctx, chX, dy + dh - 564, 0.72, 'climax_stare', t, getStalkerLook(), 'flannel');
    }
    ctx.restore();

    // True 3D perspective swinging door leaf w/ edge thickness!
    const leafW = Math.max(20, dw * (1 - swing * 0.88));
    if (leafW > 22) {
      const tiltY = swing * 22;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(dx, dy);
      ctx.lineTo(dx + leafW, dy + tiltY);
      ctx.lineTo(dx + leafW, dy + dh - tiltY);
      ctx.lineTo(dx, dy + dh);
      ctx.closePath();
      ctx.fillStyle = '#493021'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
      ctx.clip();
      drawWoodGrainRect(ctx, dx, dy, leafW, dh, '#493021', 'rgba(0,0,0,0.40)', 'rgba(251,191,36,0.08)', 18, true);
      if (leafW > 240) {
        ctx.strokeStyle = 'rgba(0,0,0,0.44)'; ctx.lineWidth = 6;
        ctx.strokeRect(dx + 58, dy + 72, leafW - 116, 332);
        ctx.strokeRect(dx + 58, dy + 476, leafW - 116, 344);
        ctx.fillStyle = '#fef08a'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(dx + leafW * 0.5, dy + 318, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
      // Door slab edge thickness when swung ajar!
      if (swing > 0.12) {
        ctx.fillStyle = '#26170e'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(dx + leafW, dy + tiltY); ctx.lineTo(dx + leafW + 16, dy + tiltY + 4);
        ctx.lineTo(dx + leafW + 16, dy + dh - tiltY - 4); ctx.lineTo(dx + leafW, dy + dh - tiltY); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = '#475569'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
      for (const hy of [dy + 132, dy + 448, dy + 748]) { ctx.fillRect(dx - 8, hy, 16, 46); ctx.strokeRect(dx - 8, hy, 16, 46); }
      if (leafW > 180) drawBrassSlideBolt(ctx, dx + leafW - 88, dy + 442, 0.84, boltU, state === 'bolt_sliding_open');
    }
    ctx.restore();

    // Door-jamb dust puffs dislodging during pounding (NO Wi-Fi parentheses!)
    if (state === 'pounding_wide' || state === 'slam_rattle') {
      drawDustPuffs(ctx, dx + dw * 0.5, dy + 340, t, 10, crimson);
    }
    ctx.restore();
    drawVignette(ctx, crimson ? 0.52 : 0.44, crimson);
  }

  // ============================================================================
  // SCENE 2: basement_keyhole_face (#01 shot2, #04, #06, #09 shot2)
  // Optical brass barrel peephole w/ overhead bare-bulb glare & varied push-ins!
  // ============================================================================
  function drawBasementKeyholeFace(ctx, beat, clip, p, t) {
    const sp = (beat && beat.sceneProps) || {};
    const state = sp.state || 'pleading_dark';
    const look = getStalkerLook();

    drawWoodGrainRect(ctx, 0, 0, W, H, '#24160f', 'rgba(0,0,0,0.44)', 'rgba(251,191,36,0.06)', 28, true);
    drawWallHatching(ctx, 0, 0, W, H, 0.16, 60);

    const cx = 468, cy = 678, R = 256;
    const bg = ctx.createRadialGradient(cx - 50, cy - 50, 40, cx, cy, R + 44);
    bg.addColorStop(0, '#eab308'); bg.addColorStop(0.55, '#8c6018'); bg.addColorStop(1, '#261705');
    ctx.fillStyle = bg; ctx.strokeStyle = INK; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(cx, cy, R + 34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
    // Dark smoky stairwell walls + harsh TOP-DOWN bare tungsten light (NO saint halo!)
    const ig = ctx.createLinearGradient(cx, cy - R, cx, cy + R);
    ig.addColorStop(0, '#fef08a'); ig.addColorStop(0.24, '#b45309'); ig.addColorStop(0.58, '#2d1406'); ig.addColorStop(1, '#090503');
    ctx.fillStyle = ig; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

    // Subtle bare overhead bulb cord right near top rim
    ctx.strokeStyle = '#18100a'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(cx + 120, cy - R); ctx.lineTo(cx + 120, cy - 178); ctx.stroke();
    ctx.fillStyle = '#fef9c3'; ctx.beginPath(); ctx.arc(cx + 120, cy - 166, 16, 0, Math.PI * 2); ctx.fill();

    // Progressive optical push-in scales across #04 (1.18) -> #09 (1.26) -> #06 (1.36)!
    const faceSc = state === 'crack_glimpse' ? 1.48 : state === 'unblinking_glare' ? 1.36 : state === 'listening_freeze' ? 1.26 : 1.18;
    ctx.fillStyle = '#6b1c22'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.ellipse(cx, cy + 258, 178, 120, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    drawDadPortrait(ctx, cx, cy + 22, faceSc, state, t, look, 'flannel');

    // Deep optical fisheye rubber/brass inner barrel falloff + glass scratches!
    const lv = ctx.createRadialGradient(cx, cy, R * 0.44, cx, cy, R);
    lv.addColorStop(0, 'rgba(0,0,0,0)'); lv.addColorStop(0.75, 'rgba(8,6,6,0.48)'); lv.addColorStop(1, 'rgba(2,2,4,0.92)');
    ctx.fillStyle = lv; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(cx, cy, R - 18, Math.PI * 1.12, Math.PI * 1.48); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(cx - 120, cy - 40); ctx.lineTo(cx - 56, cy - 18); ctx.moveTo(cx + 42, cy + 88); ctx.lineTo(cx + 114, cy + 56); ctx.stroke();
    ctx.restore();

    drawScrew(ctx, cx, cy - R - 18, 7, 0.3); drawScrew(ctx, cx, cy + R + 18, 7, 1.2);
    drawVignette(ctx, 0.46, state === 'unblinking_glare');
  }

  // ============================================================================
  // SCENE 3: basement_patio_glass (#02, #07, #11 shot1, #13)
  // Full-height wet sliding glass door w/ grounded Dad, draped hood & beam cone!
  // ============================================================================
  function drawBasementPatioGlass(ctx, beat, clip, p, t) {
    const sp = (beat && beat.sceneProps) || {};
    const state = sp.state || 'pleading_porch';
    const crimson = state === 'caught_cold' && !!sp.dangerPhase;
    const look = getStalkerLook();
    const camZoom = state === 'caught_cold' ? (crimson ? 1.12 : 1.06) : state === 'pleading_porch' ? 1.04 : 1.0;

    const wg = ctx.createLinearGradient(0, 0, 0, 1240);
    if (crimson) { wg.addColorStop(0, '#22070d'); wg.addColorStop(0.55, '#300b15'); wg.addColorStop(1, '#120408'); }
    else { wg.addColorStop(0, '#0f1722'); wg.addColorStop(0.55, '#172333'); wg.addColorStop(1, '#0b1018'); }
    ctx.fillStyle = wg; ctx.fillRect(0, 0, W, 1240);
    drawWallHatching(ctx, 0, 0, W, 1240, 0.16, 54);
    drawPerspectiveFloor(ctx, 1240, 468, 520, '#141822', crimson ? '#2a0d12' : '#1b2634', 14);

    const gx = 166, gy = 342, gw = 604, gh = 898;
    ctx.fillStyle = '#06101c'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
    ctx.fillRect(gx - 22, gy - 20, gw + 44, gh + 22); ctx.strokeRect(gx - 22, gy - 20, gw + 44, gh + 22);

    ctx.save(); ctx.beginPath(); ctx.rect(gx, gy, gw, gh); ctx.clip();
    const sky = ctx.createLinearGradient(gx, gy, gx, gy + gh);
    sky.addColorStop(0, crimson ? '#1b070e' : '#081426'); sky.addColorStop(0.65, '#162c47'); sky.addColorStop(1, '#101c2b');
    ctx.fillStyle = sky; ctx.fillRect(gx, gy, gw, gh);

    // Wet wooden porch decking & railing behind Patio Dad!
    ctx.fillStyle = '#1f2836'; ctx.fillRect(gx, gy + gh - 96, gw, 96);
    ctx.strokeStyle = 'rgba(186,230,253,0.18)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(gx, gy + gh - 96); ctx.lineTo(gx + gw, gy + gh - 96); ctx.stroke();
    ctx.fillStyle = '#141923'; ctx.fillRect(gx, gy + 560, gw, 26);
    for (let rx = gx + 36; rx < gx + gw; rx += 74) ctx.fillRect(rx, gy + 586, 14, 216);

    ctx.save();
    if (camZoom > 1.0) { ctx.translate(gx + gw * 0.5, gy + 360); ctx.scale(camZoom, camZoom); ctx.translate(-(gx + gw * 0.5), -(gy + 360)); }
    const dadX = gx + gw * 0.50;
    const dadY = gy + gh - 18;
    drawOliveParkaTorso(ctx, dadX, dadY, 1.18, state === 'flashlight_sweep' || state === 'caught_cold', state === 'pleading_porch');
    drawDadPortrait(
      ctx, dadX, dadY - 564, 0.78,
      state === 'flashlight_sweep' ? 'pleading'
        : state === 'passed_relief' ? 'relief_urgent'
        : state === 'caught_cold' ? (crimson ? 'climax_stare' : 'caught_cold')
        : 'pleading',
      t, look, 'parka'
    );
    ctx.restore();

    // Expanding volumetric flashlight beam cone sweeping from Dad's hand across rain streaks!
    if (state === 'flashlight_sweep') {
      const fx0 = dadX + 160, fy0 = dadY - 350;
      const aimX = lerp(gx + 160, gx + 540, easeInOutCubic(clamp(p / 0.65, 0, 1)));
      const bg = ctx.createLinearGradient(fx0, fy0, aimX, gy + 260);
      bg.addColorStop(0, 'rgba(240,249,255,0.68)'); bg.addColorStop(0.55, 'rgba(125,211,252,0.22)'); bg.addColorStop(1, 'rgba(125,211,252,0)');
      ctx.fillStyle = bg;
      ctx.beginPath(); ctx.moveTo(fx0, fy0); ctx.lineTo(aimX - 180, gy + 120); ctx.lineTo(aimX + 180, gy + 540); ctx.closePath(); ctx.fill();
    }

    drawRainStreaks(ctx, t, gx, gy, gw, gh, 54, 0.36, -24);
    drawGlassDroplets(ctx, gx, gy, gw, gh, 36);
    ctx.restore();

    ctx.strokeStyle = '#475569'; ctx.lineWidth = 10; ctx.strokeRect(gx, gy, gw, gh);
    ctx.fillStyle = '#334155'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(gx + gw - 38, gy + 412, 24, 152, 6); ctx.fill(); ctx.stroke();

    // Emerald relief badge cleanly tucked BELOW top-right HUD (y=382 — ZERO hood collision!)
    if (state === 'passed_relief') {
      ctx.save();
      ctx.fillStyle = 'rgba(6,44,32,0.94)'; ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 3.5;
      ctx.shadowColor = '#22c55e'; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.roundRect(560, 382, 224, 46, 11); ctx.fill(); ctx.stroke();
      ctx.shadowBlur = 0; ctx.fillStyle = '#86efac'; ctx.font = '900 22px sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('✓ "LAKE DOCK"', 672, 406);
      ctx.restore();
    }
    drawVignette(ctx, crimson ? 0.56 : 0.44, crimson);
  }

  // ============================================================================
  // SCENE 4: basement_kitchen_ots (#03, #08, #09 shot1, #11 shot2, #16)
  // ============================================================================
  function drawBasementKitchenOTS(ctx, beat, clip, p, t) {
    const sp = (beat && beat.sceneProps) || {};
    const variant = sp.variant || 'ots_split';
    const isStandoff = variant === 'split_standoff';
    const splitPhase = sp.splitPhase || 0;

    const wg = ctx.createLinearGradient(0, 0, W, 1140);
    wg.addColorStop(0, '#231814'); wg.addColorStop(0.50, '#181a24'); wg.addColorStop(1, isStandoff && splitPhase === 1 ? '#2d0c16' : '#121d2d');
    ctx.fillStyle = wg; ctx.fillRect(0, 0, W, 1140);
    ctx.fillStyle = '#0a0d14'; ctx.fillRect(0, 0, W, 316);
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 316); ctx.lineTo(W, 316); ctx.stroke();
    ctx.fillStyle = 'rgba(0,0,0,0.34)'; ctx.fillRect(0, 860, W, 14);
    drawWallHatching(ctx, 0, 316, W, 824, 0.16, 52);

    // Conical downward light pool cast by overhead pendant fixture!
    const pg = ctx.createLinearGradient(468, 404, 468, 1140);
    pg.addColorStop(0, 'rgba(253,224,71,0.22)'); pg.addColorStop(1, 'rgba(253,224,71,0)');
    ctx.fillStyle = pg;
    ctx.beginPath(); ctx.moveTo(436, 404); ctx.lineTo(500, 404); ctx.lineTo(760, 1140); ctx.lineTo(176, 1140); ctx.closePath(); ctx.fill();

    drawPerspectiveFloor(ctx, 1140, 468, 520, '#2a1c13', isStandoff ? '#240f15' : '#162534', 14);

    // LEFT: Tall cellar door (open on split_standoff revealing balanced Basement Dad!)
    const ldx = 74, ldy = 434, ldw = 290, ldh = 706;
    ctx.fillStyle = '#18110c'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.fillRect(ldx - 16, ldy - 16, ldw + 32, ldh + 18); ctx.strokeRect(ldx - 16, ldy - 16, ldw + 32, ldh + 18);
    ctx.save(); ctx.beginPath(); ctx.rect(ldx, ldy, ldw, ldh); ctx.clip();
    const cbg = ctx.createRadialGradient(ldx + ldw * 0.55, ldy + 140, 20, ldx + ldw * 0.5, ldy + 380, 420);
    cbg.addColorStop(0, '#fef08a'); cbg.addColorStop(0.42, '#d97706'); cbg.addColorStop(1, '#1c0c04');
    ctx.fillStyle = cbg; ctx.fillRect(ldx, ldy, ldw, ldh);
    ctx.fillStyle = '#331d10'; ctx.fillRect(ldx, ldy + ldh - 44, ldw, 44);
    if (isStandoff) {
      drawPlaidFlannelTorso(ctx, ldx + ldw * 0.62, ldy + ldh - 16, 0.90, 'hanging');
      // Balanced tense stare on #16 / cover (true 50/50 toss-up!)
      drawDadPortrait(ctx, ldx + ldw * 0.62, ldy + ldh - 450, 0.58, 'caught_cold', t, getStalkerLook(), 'flannel');
    }
    ctx.restore();
    const lLeafW = isStandoff ? ldw * 0.30 : ldw;
    drawWoodGrainRect(ctx, ldx, ldy, lLeafW, ldh, '#493021', 'rgba(0,0,0,0.40)', 'rgba(251,191,36,0.08)', 10, true);
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.strokeRect(ldx, ldy, lLeafW, ldh);
    if (!isStandoff) {
      ctx.fillStyle = 'rgba(253,224,71,0.88)'; ctx.fillRect(ldx + 8, ldy + ldh - 10, ldw - 16, 12);
      drawBrassSlideBolt(ctx, ldx + ldw - 68, ldy + 350, 0.68, 0, false);
    }

    // RIGHT: Tall sliding glass patio door w/ porch deck + full-length Patio Dad!
    const rdx = 568, rdy = 434, rdw = 290, rdh = 706;
    ctx.fillStyle = '#071220'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.fillRect(rdx - 16, rdy - 16, rdw + 32, rdh + 18); ctx.strokeRect(rdx - 16, rdy - 16, rdw + 32, rdh + 18);
    ctx.save(); ctx.beginPath(); ctx.rect(rdx, rdy, rdw, rdh); ctx.clip();
    const rsky = ctx.createLinearGradient(rdx, rdy, rdx, rdy + rdh);
    rsky.addColorStop(0, '#091628'); rsky.addColorStop(1, '#182f46');
    ctx.fillStyle = rsky; ctx.fillRect(rdx, rdy, rdw, rdh);
    ctx.fillStyle = '#202b3a'; ctx.fillRect(rdx, rdy + rdh - 54, rdw, 54);
    drawOliveParkaTorso(ctx, rdx + rdw * 0.50, rdy + rdh - 16, 0.90, !isStandoff, false);
    drawDadPortrait(ctx, rdx + rdw * 0.50, rdy + rdh - 450, 0.58, isStandoff ? 'caught_cold' : 'pleading', t, getStalkerLook(), 'parka');
    drawRainStreaks(ctx, t, rdx, rdy, rdw, rdh, 30, 0.30, -18);
    ctx.restore();
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 8; ctx.strokeRect(rdx, rdy, rdw, rdh);

    ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(468, 316); ctx.lineTo(468, 376); ctx.stroke();
    ctx.fillStyle = '#1f2937'; ctx.beginPath(); ctx.moveTo(436, 404); ctx.lineTo(454, 374); ctx.lineTo(482, 374); ctx.lineTo(500, 404); ctx.closePath(); ctx.fill(); ctx.stroke();

    const turn = variant === 'ots_step_patio' ? 8 : Math.sin(t * 1.9) * 4;
    const sc = isStandoff ? 0.92 : variant === 'ots_hand_on_latch' ? 1.04 : 0.98;
    const px = variant === 'ots_step_patio' ? 508 : variant === 'ots_hand_on_latch' ? 436 : 464;
    drawKitchenProtagonistOTS(ctx, px, 1218, sc, turn, variant === 'ots_step_patio', variant === 'ots_hand_on_latch');
    drawVignette(ctx, isStandoff ? 0.50 : 0.44, isStandoff && splitPhase === 1);
  }

  // ============================================================================
  // SCENE 5: basement_breaker_macro (#05 shot1, panel_green_on)
  // Flush wall-mounted steel breaker panel w/ EMT conduits, 120V decal & molded levers!
  // ============================================================================
  function drawBasementBreakerMacro(ctx, beat, clip, p, t) {
    const wg = ctx.createLinearGradient(0, 0, W, H);
    wg.addColorStop(0, '#1e2736'); wg.addColorStop(1, '#0e131c');
    ctx.fillStyle = wg; ctx.fillRect(0, 0, W, H);
    // Faint cinderblock horizontal mortar courses grounding the utility wall!
    ctx.strokeStyle = 'rgba(0,0,0,0.34)'; ctx.lineWidth = 3;
    for (let my = 120; my < H; my += 112) { ctx.beginPath(); ctx.moveTo(0, my); ctx.lineTo(W, my); ctx.stroke(); }
    drawWallHatching(ctx, 0, 0, W, H, 0.16, 60);

    const cx = 244, cy = 416, cw = 484, ch = 504;
    // Two vertical galvanized EMT metal conduit pipes entering top knockouts!
    for (const px of [cx + 126, cx + 328]) {
      const pg = ctx.createLinearGradient(px, 0, px + 36, 0);
      pg.addColorStop(0, '#475569'); pg.addColorStop(0.45, '#94a3b8'); pg.addColorStop(1, '#1e293b');
      ctx.fillStyle = pg; ctx.strokeStyle = INK; ctx.lineWidth = 4;
      ctx.fillRect(px, 0, 34, cy + 8); ctx.strokeRect(px, 0, 34, cy + 8);
    }
    // Panel wall drop shadow
    ctx.fillStyle = 'rgba(0,0,0,0.52)'; ctx.fillRect(cx + 18, cy + 16, cw, ch);
    // Swung-open cabinet door leaf hinged LEFT + yellow 120/240V hazard decal!
    ctx.fillStyle = '#334155'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx - 122, cy + 28); ctx.lineTo(cx - 122, cy + ch - 28); ctx.lineTo(cx, cy + ch); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.fillRect(cx - 94, cy + 120, 68, 52); ctx.strokeRect(cx - 94, cy + 120, 68, 52);
    ctx.fillStyle = '#0f172a'; ctx.font = '900 13px Consolas, monospace'; ctx.textAlign = 'center';
    ctx.fillText('120/240V', cx - 60, cy + 150);

    const sg = ctx.createLinearGradient(cx, cy, cx + cw, cy + ch);
    sg.addColorStop(0, '#475569'); sg.addColorStop(1, '#1e293b');
    ctx.fillStyle = sg; ctx.fillRect(cx, cy, cw, ch); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.strokeRect(cx, cy, cw, ch);
    drawScrew(ctx, cx + 22, cy + 22, 7, 0.2); drawScrew(ctx, cx + cw - 22, cy + 22, 7, 1.1);
    drawScrew(ctx, cx + 22, cy + ch - 22, 7, 0.6); drawScrew(ctx, cx + cw - 22, cy + ch - 22, 7, 1.4);

    ctx.fillStyle = '#0b1018'; ctx.fillRect(cx + 42, cy + 68, cw - 84, ch - 116); ctx.strokeRect(cx + 42, cy + 68, cw - 84, ch - 116);

    const rows = [
      { label: 'MAIN', amp: '100A', hi: false },
      { label: 'KITCHEN', amp: '20A', hi: false },
      { label: 'PORCH', amp: '15A', hi: false },
      { label: 'BASEMENT', amp: '15A', hi: true },
    ];
    rows.forEach((row, idx) => {
      const ry = cy + 98 + idx * 88;
      // Masking-tape handwritten label style on BASEMENT strip!
      ctx.fillStyle = row.hi ? '#fef3c7' : '#1f2937';
      ctx.fillRect(cx + 60, ry, 186, 62);
      ctx.strokeStyle = row.hi ? '#22c55e' : '#334155'; ctx.lineWidth = 3;
      ctx.strokeRect(cx + 60, ry, 186, 62);
      ctx.fillStyle = row.hi ? '#0f172a' : '#cbd5e1';
      ctx.font = '900 25px Consolas, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(row.label, cx + 153, ry + 32);

      // Molded heavy black breaker lever w/ metallic pivot & amperage stamp
      ctx.fillStyle = '#111827'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect(cx + 264, ry + 6, 132, 50, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#94a3b8'; ctx.font = '900 15px Consolas, monospace'; ctx.fillText(row.amp, cx + 298, ry + 32);
      ctx.fillStyle = row.hi ? '#16a34a' : '#334155';
      ctx.beginPath(); ctx.roundRect(cx + 336, ry + 12, 52, 38, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f8fafc'; ctx.font = '900 17px Consolas, monospace'; ctx.fillText('ON', cx + 362, ry + 32);
    });

    if (p >= 0.36) {
      const pulse = 0.72 + 0.28 * Math.sin(t * 14);
      drawForensicBrackets(ctx, cx + 52, cy + 354, cw - 104, 80, '#ef4444', pulse);
      ctx.save(); ctx.strokeStyle = '#ef4444'; ctx.globalAlpha = pulse; ctx.lineWidth = 4.5;
      ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.moveTo(cx + cw - 52, cy + 434); ctx.lineTo(682, 902); ctx.stroke();
      ctx.setLineDash([]); ctx.restore();
    }
    drawVignette(ctx, 0.44, false);
  }

  // ============================================================================
  // SCENE 6: basement_driveway_macro (#12, empty_drive_reveal)
  // Recognizable empty suburban gravel/asphalt driveway framed through window!
  // ============================================================================
  function drawBasementDrivewayMacro(ctx, beat, clip, p, t) {
    const sky = ctx.createLinearGradient(0, 0, 0, 560);
    sky.addColorStop(0, '#050b16'); sky.addColorStop(1, '#122238');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 560);
    ctx.fillStyle = '#040912';
    ctx.beginPath(); ctx.moveTo(0, 560);
    for (let tx = 0; tx <= W; tx += 72) ctx.lineTo(tx + 36, 440 + hash(tx * 0.3) * 70);
    ctx.lineTo(W, 560); ctx.closePath(); ctx.fill();

    // Wet dark-green grass borders flanking curved gravel/asphalt driveway!
    ctx.fillStyle = '#0c1d18'; ctx.fillRect(0, 560, W, H - 560);
    const dg = ctx.createLinearGradient(0, 560, 0, 1140);
    dg.addColorStop(0, '#27313f'); dg.addColorStop(0.55, '#19212d'); dg.addColorStop(1, '#0b0e14');
    ctx.fillStyle = dg;
    ctx.beginPath(); ctx.moveTo(390, 560); ctx.lineTo(640, 560); ctx.lineTo(960, 1140); ctx.lineTo(100, 1140); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(148,163,184,0.28)'; ctx.lineWidth = 4; ctx.stroke();

    // Distant mailbox post along driveway edge + garage apron seam
    ctx.fillStyle = '#1e293b'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.fillRect(676, 514, 14, 108); ctx.beginPath(); ctx.roundRect(664, 496, 42, 24, 6); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(226,232,240,0.16)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(270, 824); ctx.lineTo(790, 824); ctx.stroke();

    // Feathered overhead porch floodlight pool reflecting on wet empty asphalt
    const fg = ctx.createRadialGradient(518, 738, 30, 518, 748, 390);
    fg.addColorStop(0, 'rgba(226,232,240,0.44)'); fg.addColorStop(0.55, 'rgba(148,163,184,0.14)'); fg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = fg; ctx.fillRect(100, 500, 880, 560);
    ctx.strokeStyle = 'rgba(186,230,253,0.28)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(520, 768, 92 + Math.sin(t * 6) * 8, 18, 0, 0, Math.PI * 2); ctx.stroke();

    // Subtle rain-beaded windowpane aluminum mullions grounding interior viewpoint!
    ctx.fillStyle = '#0f1622'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.fillRect(0, 916, W, 38); ctx.strokeRect(0, 916, W, 38);
    ctx.fillStyle = 'rgba(15,23,34,0.72)'; ctx.fillRect(884, 0, 196, 1280);
    drawRainStreaks(ctx, t, 0, 0, W, 1100, 64, 0.36, -24);
    drawGlassDroplets(ctx, 0, 0, W, 1100, 32);

    if (p >= 0.44) {
      const pulse = 0.72 + 0.28 * Math.sin(t * 14);
      drawForensicBrackets(ctx, 290, 636, 460, 224, '#ef4444', pulse);
      ctx.save(); ctx.strokeStyle = '#ef4444'; ctx.globalAlpha = pulse; ctx.lineWidth = 4.5;
      ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.moveTo(750, 860); ctx.lineTo(714, 908); ctx.stroke();
      ctx.setLineDash([]); ctx.restore();
    }
    drawVignette(ctx, 0.48, false);
  }

  // ============================================================================
  // SCENE 7: basement_patio_latch_macro (#14, shim_pry_open)
  // ============================================================================
  function drawBasementPatioLatchMacro(ctx, beat, clip, p, t) {
    ctx.fillStyle = '#091524'; ctx.fillRect(0, 0, 420, H);
    drawRainStreaks(ctx, t, 0, 0, 420, H, 38, 0.34, -20);
    drawGlassDroplets(ctx, 0, 0, 420, H, 22);

    // Beveled brushed dark-aluminum sliding patio stile + rubber weatherstrip seam!
    const ag = ctx.createLinearGradient(420, 0, 650, 0);
    ag.addColorStop(0, '#334155'); ag.addColorStop(0.5, '#64748b'); ag.addColorStop(1, '#1e293b');
    ctx.fillStyle = ag; ctx.fillRect(420, 0, 230, H);
    ctx.fillStyle = '#070a10'; ctx.fillRect(646, 0, 14, H); // recessed rubber gasket seam!
    ctx.fillStyle = '#182230'; ctx.fillRect(660, 0, 420, H);
    ctx.strokeStyle = INK; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(420, 0); ctx.lineTo(420, H); ctx.moveTo(660, 0); ctx.lineTo(660, H); ctx.stroke();

    const lx = 536, ly = 682;
    ctx.fillStyle = '#1e293b'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.roundRect(lx - 66, ly - 150, 132, 300, 16); ctx.fill(); ctx.stroke();
    drawScrew(ctx, lx, ly - 118, 9, 0.4); drawScrew(ctx, lx, ly + 118, 9, 1.2);

    // Steel hook latch physically rotating UP from locked (+55 deg) to unlocked (-55 deg)!
    const pryU = easeInOutCubic(clamp((p - 0.06) / 0.42, 0, 1));
    const handY = lerp(890, 774, pryU);
    ctx.save();
    ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(396, handY + 12); ctx.lineTo(652, lerp(760, ly - 18, pryU));
    ctx.lineTo(660, lerp(780, ly + 2, pryU)); ctx.lineTo(402, handY + 34); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();

    const rotDeg = lerp(55, -55, pryU);
    ctx.save(); ctx.translate(lx, ly); ctx.rotate(rotDeg * Math.PI / 180);
    ctx.fillStyle = pryU > 0.7 ? '#ef4444' : '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.roundRect(-22, -16, 126, 32, 12); ctx.fill(); ctx.stroke();
    ctx.restore();

    // Wet olive sleeve & sculpted fingers pinching metal shim!
    ctx.save(); ctx.translate(0, lerp(110, 0, pryU));
    ctx.fillStyle = '#2d3b2c'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(0, 886); ctx.lineTo(278, 768); ctx.lineTo(300, 846); ctx.lineTo(0, 1006); ctx.closePath(); ctx.fill(); ctx.stroke();
    drawSculptedHand(ctx, 356, 804, 1.8, -14, '#c5967b');
    ctx.restore();

    if (p >= 0.46) {
      const pulse = 0.72 + 0.28 * Math.sin(t * 15);
      ctx.save(); ctx.strokeStyle = '#ef4444'; ctx.globalAlpha = pulse; ctx.lineWidth = 6;
      ctx.shadowColor = '#ef4444'; ctx.shadowBlur = 18;
      ctx.beginPath(); ctx.arc(lx, ly, 128 + (1 - pulse) * 18, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
    drawVignette(ctx, 0.50, true);
  }

  // ============================================================================
  // SCENE 8: basement_dilemma_backdrop (#17, SPLIT_X = 468, color-matched!)
  // ============================================================================
  function drawBasementDilemmaBackdrop(ctx, beat, clip, p, t) {
    const SPLIT_X = 468;
    // LEFT (0..468): Warm deep amber glowing cellar doorway matching #01-#16!
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, SPLIT_X, H); ctx.clip();
    const lg = ctx.createLinearGradient(0, 0, SPLIT_X, H);
    lg.addColorStop(0, '#1e1006'); lg.addColorStop(0.55, '#451f08'); lg.addColorStop(1, '#120804');
    ctx.fillStyle = lg; ctx.fillRect(0, 0, SPLIT_X, H);
    ctx.fillStyle = 'rgba(253,224,71,0.16)'; ctx.fillRect(148, 380, 198, 660);
    const ag = ctx.createRadialGradient(259, 680, 20, 259, 680, 380);
    ag.addColorStop(0, 'rgba(245,158,11,0.40)'); ag.addColorStop(1, 'rgba(18,8,4,0.74)');
    ctx.fillStyle = ag; ctx.fillRect(0, 0, SPLIT_X, H);
    ctx.restore();

    // RIGHT (468..1080): Icy slate-blue rain-streaked glass patio matching #02-#13!
    ctx.save(); ctx.beginPath(); ctx.rect(SPLIT_X, 0, W - SPLIT_X, H); ctx.clip();
    const rg = ctx.createLinearGradient(SPLIT_X, 0, W, H);
    rg.addColorStop(0, '#071424'); rg.addColorStop(0.55, '#132a42'); rg.addColorStop(1, '#08101c');
    ctx.fillStyle = rg; ctx.fillRect(SPLIT_X, 0, W - SPLIT_X, H);
    ctx.strokeStyle = 'rgba(148,210,248,0.22)'; ctx.lineWidth = 4; ctx.strokeRect(560, 380, 240, 660);
    drawRainStreaks(ctx, t, SPLIT_X, 0, W - SPLIT_X, H, 40, 0.30, -18);
    const cg = ctx.createRadialGradient(677, 680, 20, 677, 680, 420);
    cg.addColorStop(0, 'rgba(56,189,248,0.32)'); cg.addColorStop(1, 'rgba(8,16,28,0.74)');
    ctx.fillStyle = cg; ctx.fillRect(SPLIT_X, 0, W - SPLIT_X, H);
    ctx.restore();

    const lineG = ctx.createLinearGradient(0, 260, 0, 1180);
    lineG.addColorStop(0, 'rgba(226,232,240,0)'); lineG.addColorStop(0.22, 'rgba(226,232,240,0.42)');
    lineG.addColorStop(0.78, 'rgba(226,232,240,0.42)'); lineG.addColorStop(1, 'rgba(226,232,240,0)');
    ctx.strokeStyle = lineG; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(SPLIT_X, 260); ctx.lineTo(SPLIT_X, 1180); ctx.stroke();
    drawVignette(ctx, 0.44, false);
  }

  const SCENE_MAP = {
    basement_cellar_door: drawBasementCellarDoor,
    basement_keyhole_face: drawBasementKeyholeFace,
    basement_patio_glass: drawBasementPatioGlass,
    basement_kitchen_ots: drawBasementKitchenOTS,
    basement_breaker_macro: drawBasementBreakerMacro,
    basement_driveway_macro: drawBasementDrivewayMacro,
    basement_patio_latch_macro: drawBasementPatioLatchMacro,
    basement_dilemma_backdrop: drawBasementDilemmaBackdrop,
  };

  function drawBasementScene(ctx, scene, beat, clip, p, t) {
    const fn = SCENE_MAP[scene];
    if (!fn) return false;
    fn(ctx, beat, clip, p, t);
    return true;
  }

  global.HorrorBasementScenes = { drawBasementScene };
})(window);
