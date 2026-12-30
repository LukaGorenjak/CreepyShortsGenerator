// ============================================================================
// BEHIND THE LATCH v8.8.0 — Pure 2D Animated Graphic-Novel Vector Scenes
//   THE GARAGE DOOR (1:18 A.M.) — Intimate Domestic Cold-Paradox 50/50 Dilemma
//   MASTER VISUAL PASS (v8.8.1):
//     - Consistent door hardware across ALL shots: hinges LEFT, keypad + lever RIGHT
//     - True 3D foreshortened open garage door slab preserved in BOTH #15 and #16,
//       with perspective-skewed keypad + glowing green LED strip
//     - Parked sedan (roof/fender/taillight/side-mirror + cobwebs) visibly inside
//       the garage behind Garage Marcus (#01, #04, #05s2, #06, #09, #10, #15, #16)
//     - Sculpted adult proportions (foreground protagonist LARGER than Marcus),
//       grounded boots, long directional cast shadows, real ceiling pendant fixture
//     - Beat-specific Marcus acting: frantic shout (#04/#07/#11), cobweb mirror (#06),
//       darting sweat-bead freeze (#09), slammed shadow (#10), uncanny stare (#13/#15)
//     - Hardware-grade 3/4 LiftMaster wall console w/ EMT conduit & green LCD bounce
//     - Tight hand-on-lever deadbolt macro (#08) matching "ON THE KNOB."
//     - Unmistakable high-angle unbroken snowbank w/ window light projection (#12)
//     - Sculpted gloved hands & cuffs prying rising sash w/ brass cam lock & fog (#14)
//     - Lowered window/door lintels (y >= 436) clearing top HUD boxes cleanly
//     - Live #selStalkerLook ('classic' vs 'uncanny') toggle support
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
    ctx.fillStyle = baseHex;
    ctx.fillRect(x, y, w, h);
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    const n = count || 22;
    for (let i = 0; i < n; i++) {
      const r = hash(i * 11.3 + x * 0.1 + y * 0.07);
      const r2 = hash(i * 23.7 + 4.1);
      ctx.strokeStyle = i % 3 === 0 ? lightLine : darkLine;
      ctx.lineWidth = 1.2 + r * 2.1;
      ctx.beginPath();
      if (vertical !== false) {
        const lx = x + (i / n) * w + (r - 0.5) * 16;
        ctx.moveTo(lx, y);
        ctx.bezierCurveTo(lx + (r2 - 0.5) * 18, y + h * 0.33, lx - (r - 0.5) * 16, y + h * 0.66, lx + (r2 - 0.5) * 12, y + h);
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
    ctx.strokeStyle = `rgba(0,0,0,${alpha || 0.18})`;
    ctx.lineWidth = 1.5;
    const n = count || 72;
    for (let i = 0; i < n; i++) {
      const rx = x + hash(i * 3.7 + 1.3 + x * 0.03) * w;
      const ry = y + hash(i * 9.1 + 0.7 + y * 0.03) * h;
      const len = 24 + hash(i * 5.3) * 68;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - len * 0.24, ry + len);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawFilmGrain(ctx, seed, alpha) {
    ctx.save();
    const a = alpha || 0.038;
    ctx.fillStyle = `rgba(226,232,240,${a})`;
    for (let i = 0; i < 160; i++) {
      const gx = hash(i * 17.3 + seed * 3.1) * W;
      const gy = hash(i * 29.7 + seed * 5.7) * 1280;
      const s = 1 + hash(i * 7.9) * 2.2;
      ctx.fillRect(gx, gy, s, s);
    }
    ctx.restore();
  }

  function drawScrew(ctx, sx, sy, r, angle) {
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(angle || 0.4);
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(1.8, r * 0.24);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = Math.max(1.4, r * 0.22);
    ctx.beginPath();
    ctx.moveTo(-r * 0.62, 0);
    ctx.lineTo(r * 0.62, 0);
    ctx.stroke();
    ctx.restore();
  }

  // Sharp graphic-novel percussive knock arcs + lintel dust flecks (NO soap-bubble circles!)
  function drawKnockImpactFX(ctx, cx, cy, t, crimson, hard) {
    ctx.save();
    const cycle = (t * (hard ? 4.4 : 3.2)) % 1.0;
    const col = crimson ? '#f87171' : '#fef08a';
    if (cycle < 0.72) {
      const fade = 1 - cycle / 0.72;
      ctx.strokeStyle = col;
      ctx.globalAlpha = fade * (hard ? 0.92 : 0.78);
      ctx.lineWidth = hard ? 6 : 4.5;
      ctx.lineCap = 'round';
      for (const sd of [-1, 1]) {
        const baseX = cx + sd * (242 + cycle * 28);
        for (let k = 0; k < 3; k++) {
          const ang = (k - 1) * 0.42;
          const r1 = 18 + k * 8;
          const r2 = r1 + 26 + cycle * 30;
          const yOff = (k - 1) * 44;
          ctx.beginPath();
          ctx.moveTo(baseX + sd * Math.cos(ang) * r1, cy + yOff + Math.sin(ang) * r1);
          ctx.lineTo(baseX + sd * Math.cos(ang) * r2, cy + yOff + Math.sin(ang) * r2);
          ctx.stroke();
        }
      }
    }
    // Fine falling plaster/dust flakes shaken loose from door top lintel
    for (let i = 0; i < 14; i++) {
      const ft = (t * 0.9 + hash(i * 11.7)) % 1.0;
      const fx = cx - 230 + hash(i * 21.3) * 460;
      const fy = 434 + ft * 165;
      const a = Math.sin(ft * Math.PI) * 0.55;
      ctx.fillStyle = crimson ? `rgba(252,165,165,${a.toFixed(3)})` : `rgba(226,232,240,${a.toFixed(3)})`;
      ctx.fillRect(fx, fy, 3 + hash(i * 3.1) * 3, 2 + hash(i * 5.9) * 3);
    }
    ctx.restore();
  }

  function drawSnowflakes(ctx, t, x0, y0, w, h, count, alpha, driftX) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, y0, w, h);
    ctx.clip();
    const n = count || 72;
    const al = alpha ?? 0.72;
    const dx = driftX ?? -68;
    for (let i = 0; i < n; i++) {
      const depth = hash(i * 19.7 + 0.4);
      const spd = 115 + depth * 185;
      const sx = x0 + ((hash(i * 7.3) * (w + 180) + t * dx * (0.45 + depth * 0.95) + Math.sin(t * 2.1 + i) * 14) % (w + 180) + (w + 180)) % (w + 180) - 90;
      const sy = y0 + ((hash(i * 13.1) * (h + 120) + t * spd) % (h + 120)) - 60;
      ctx.globalAlpha = al * (0.28 + 0.72 * depth);
      if (depth > 0.62) {
        // Wind-blown streak flake for cold storm speed
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 1.6 + depth * 2.1;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx - dx * 0.14, sy - 10 * depth);
        ctx.stroke();
      } else {
        ctx.fillStyle = '#f1f5f9';
        ctx.beginPath();
        ctx.arc(sx, sy, 1.5 + depth * 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawBreathPlume(ctx, x, y, t, scale, dirX) {
    ctx.save();
    const sc = scale || 1.0;
    const dx = dirX || 0;
    for (let i = 0; i < 4; i++) {
      const phase = ((t * 0.78 + i * 0.25) % 1.0);
      const alpha = Math.sin(phase * Math.PI) * 0.34;
      if (alpha <= 0.01) continue;
      const px = x + dx * phase * 28 + Math.sin(t * 2.2 + i) * 10 * sc;
      const py = y - phase * 22 * sc;
      const r = (14 + phase * 38) * sc;
      const bg = ctx.createRadialGradient(px, py, 2, px, py, r);
      bg.addColorStop(0, `rgba(224,242,254,${alpha.toFixed(3)})`);
      bg.addColorStop(1, 'rgba(224,242,254,0)');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Creeping crystalline frost fractals around glass corners (replaces generic mist circles!)
  function drawCornerFrost(ctx, x, y, w, h) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    for (const [cx, cy, sx, sy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) {
      const fg = ctx.createRadialGradient(cx, cy, 4, cx, cy, 138);
      fg.addColorStop(0, 'rgba(224,242,254,0.52)');
      fg.addColorStop(0.55, 'rgba(186,230,253,0.16)');
      fg.addColorStop(1, 'rgba(186,230,253,0)');
      ctx.fillStyle = fg;
      ctx.fillRect(cx - 145, cy - 145, 290, 290);
      // Fine branching ice needles
      ctx.strokeStyle = 'rgba(240,249,255,0.44)';
      ctx.lineWidth = 1.6;
      for (let b = 0; b < 5; b++) {
        const ang = (0.18 + b * 0.30);
        const len = 38 + hash(b * 13.7 + cx * 0.01) * 58;
        const ex = cx + sx * Math.cos(ang) * len;
        const ey = cy + sy * Math.sin(ang) * len;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(ex, ey);
        const mx = lerp(cx, ex, 0.56), my = lerp(cy, ey, 0.56);
        ctx.moveTo(mx, my);
        ctx.lineTo(mx + sx * 14, my - sy * 8);
        ctx.moveTo(mx, my);
        ctx.lineTo(mx - sx * 6, my + sy * 16);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawPerspectiveFloor(ctx, yTop, vpX, vpY, leftHex, rightHex, planks) {
    const h = H - yTop;
    const fg = ctx.createLinearGradient(0, yTop, W, yTop);
    fg.addColorStop(0, leftHex || '#241a13');
    fg.addColorStop(0.5, '#191618');
    fg.addColorStop(1, rightHex || '#162433');
    ctx.fillStyle = fg;
    ctx.fillRect(0, yTop, W, h);

    const dg = ctx.createLinearGradient(0, yTop, 0, H);
    dg.addColorStop(0, 'rgba(0,0,0,0.06)');
    dg.addColorStop(0.55, 'rgba(4,5,10,0.34)');
    dg.addColorStop(1, 'rgba(2,3,7,0.82)');
    ctx.fillStyle = dg;
    ctx.fillRect(0, yTop, W, h);

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, yTop, W, h);
    ctx.clip();
    const n = planks || 14;
    for (let i = 0; i <= n; i++) {
      const botX = lerp(-260, W + 260, i / n);
      const tTop = (yTop - vpY) / (H - vpY);
      const topX = lerp(vpX, botX, tTop);
      ctx.strokeStyle = 'rgba(4,5,9,0.82)';
      ctx.lineWidth = 2.6 + Math.abs(i - n * 0.5) * 0.14;
      ctx.beginPath();
      ctx.moveTo(topX, yTop);
      ctx.lineTo(botX, H);
      ctx.stroke();
      ctx.strokeStyle = i < n * 0.5 ? 'rgba(251,191,36,0.10)' : 'rgba(186,230,253,0.09)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(topX + 4, yTop);
      ctx.lineTo(botX + 10, H);
      ctx.stroke();
    }
    let y = yTop + 20, step = 30, row = 0;
    while (y < H) {
      ctx.strokeStyle = 'rgba(4,5,9,0.52)';
      ctx.lineWidth = 2;
      for (let j = 0; j < n; j++) {
        if ((j + row) % 3 !== 0) continue;
        const bx0 = lerp(-260, W + 260, j / n), bx1 = lerp(-260, W + 260, (j + 1) / n);
        const u = (y - vpY) / (H - vpY);
        ctx.beginPath();
        ctx.moveTo(lerp(vpX, bx0, u), y);
        ctx.lineTo(lerp(vpX, bx1, u), y);
        ctx.stroke();
      }
      y += step;
      step *= 1.38;
      row++;
    }
    ctx.restore();
    // Baseboard trim
    ctx.fillStyle = '#140f0c';
    ctx.fillRect(0, yTop - 18, W, 20);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, yTop - 18);
    ctx.lineTo(W, yTop - 18);
    ctx.moveTo(0, yTop);
    ctx.lineTo(W, yTop);
    ctx.stroke();
  }

  function drawVignette(ctx, strength, crimson) {
    const s = strength ?? 0.48;
    const vg = ctx.createRadialGradient(W * 0.44, H * 0.40, 240, W * 0.48, H * 0.48, 1220);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(0.66, crimson ? `rgba(52,6,12,${(s * 0.36).toFixed(3)})` : `rgba(3,6,14,${(s * 0.36).toFixed(3)})`);
    vg.addColorStop(1, crimson ? `rgba(32,4,8,${s.toFixed(3)})` : `rgba(2,4,10,${s.toFixed(3)})`);
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);
  }

  function drawForensicBrackets(ctx, x, y, w, h, color, pulseAlpha) {
    const a = pulseAlpha ?? 0.92;
    const len = Math.min(38, w * 0.25, h * 0.25);
    ctx.save();
    ctx.strokeStyle = color || '#ef4444';
    ctx.globalAlpha = a;
    ctx.lineWidth = 5.5;
    ctx.lineCap = 'square';
    ctx.shadowColor = color || '#ef4444';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.moveTo(x, y + len); ctx.lineTo(x, y); ctx.lineTo(x + len, y);
    ctx.moveTo(x + w - len, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + len);
    ctx.moveTo(x, y + h - len); ctx.lineTo(x, y + h); ctx.lineTo(x + len, y + h);
    ctx.moveTo(x + w - len, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w, y + h - len);
    ctx.stroke();
    ctx.restore();
  }

  // Sculpted 5-finger hand / knit glove (thumb + knuckle crease + wrist cuff!)
  function drawDetailedHand(ctx, hx, hy, sc, rotDeg, fillHex, knitCuff, thumbSide) {
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate((rotDeg || 0) * Math.PI / 180);
    ctx.scale(sc, sc);
    const ts = thumbSide || 1;
    // Thumb
    ctx.fillStyle = fillHex || '#c89b82';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.ellipse(ts * 17, 2, 7.5, 13, ts * 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Palm & 4 tapered fingers
    ctx.beginPath();
    ctx.moveTo(-14, -18);
    ctx.lineTo(14, -18);
    ctx.lineTo(16, 4);
    ctx.quadraticCurveTo(16, 18, 10, 20);
    ctx.lineTo(-10, 20);
    ctx.quadraticCurveTo(-16, 18, -16, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Finger divider lines + knuckles
    ctx.strokeStyle = 'rgba(0,0,0,0.48)';
    ctx.lineWidth = 2.0;
    for (const fx of [-7, 0, 7]) {
      ctx.beginPath();
      ctx.moveTo(fx, 18);
      ctx.lineTo(fx, 2);
      ctx.stroke();
    }
    if (knitCuff) {
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.roundRect(-16, -24, 32, 12, 4);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(148,163,184,0.34)';
      ctx.lineWidth = 1.6;
      for (let kx = -11; kx <= 11; kx += 5.5) {
        ctx.beginPath();
        ctx.moveTo(kx, -23);
        ctx.lineTo(kx, -13);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawCobweb(ctx, cx, cy, r, strands) {
    ctx.save();
    ctx.strokeStyle = 'rgba(241,245,249,0.46)';
    ctx.lineWidth = 1.6;
    const n = strands || 8;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      ctx.stroke();
    }
    for (let ring = 0.28; ring <= 0.96; ring += 0.22) {
      ctx.beginPath();
      for (let i = 0; i <= n; i++) {
        const a = (i / n) * Math.PI * 2;
        const nextA = ((i + 1) / n) * Math.PI * 2;
        const rr = r * ring;
        const px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr;
        const nx = cx + Math.cos(nextA) * rr, ny = cy + Math.sin(nextA) * rr;
        const mx = (px + nx) * 0.5 + (cx - (px + nx) * 0.5) * 0.14;
        const my = (py + ny) * 0.5 + (cy - (py + ny) * 0.5) * 0.14;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.quadraticCurveTo(mx, my, nx, ny);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  // Electronic PIN-pad deadbolt w/ optional perspective skew for swung-open door leaf!
  function drawElectronicKeypad(ctx, x, y, sc, unlocked, skewY) {
    ctx.save();
    ctx.translate(x, y);
    if (skewY) ctx.transform(Math.max(0.45, 1 - Math.abs(skewY) * 1.4), skewY, 0, 1, 0, 0);
    ctx.scale(sc, sc);
    // Cast bezel shadow
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.roundRect(-24, -58, 56, 126, 9);
    ctx.fill();
    // Brushed slate aluminum body
    const bg = ctx.createLinearGradient(-28, -62, 28, 62);
    bg.addColorStop(0, '#334155');
    bg.addColorStop(0.5, '#1e293b');
    bg.addColorStop(1, '#0f172a');
    ctx.fillStyle = bg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(-28, -62, 56, 124, 9);
    ctx.fill();
    ctx.stroke();
    // HIGH-VISIBILITY LED status bar (big & unmistakable at phone scale!)
    const ledCol = unlocked ? '#22c55e' : '#ef4444';
    ctx.fillStyle = ledCol;
    ctx.shadowColor = ledCol;
    ctx.shadowBlur = unlocked ? 26 : 16;
    ctx.fillRect(-19, -50, 38, 16);
    ctx.shadowBlur = 0;
    ctx.fillStyle = unlocked ? '#bbf7d0' : '#fecaca';
    ctx.fillRect(-14, -46, 28, 4);
    // Crisp backlit numeric keys
    ctx.fillStyle = unlocked ? '#86efac' : '#94a3b8';
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 3; c++) {
        ctx.fillRect(-17 + c * 13, -24 + r * 14, 9, 9);
      }
    }
    // Brushed-nickel door lever handle extending inward (LEFT toward door center)
    ctx.fillStyle = '#cbd5e1';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.roundRect(-50, 38, 64, 15, 6);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Reusable Garage Interior w/ rafters, hanging bulb, concrete floor, metal shelves,
  // AND unmistakable parked dark sedan (fender, roofline, side-mirror, red taillight, cobwebs!)
  function drawGarageInterior(ctx, x, y, w, h, opts) {
    const o = opts || {};
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();

    // Warm sodium-amber overhead light pool inside dark garage
    const bg = ctx.createRadialGradient(x + w * 0.56, y + h * 0.14, 16, x + w * 0.50, y + h * 0.44, Math.max(w, h) * 0.85);
    bg.addColorStop(0, '#fef08a');
    bg.addColorStop(0.28, '#d97706');
    bg.addColorStop(0.68, '#451a03');
    bg.addColorStop(1, '#120804');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);

    // Overhead dark rafter beams + hanging bare ceiling bulb
    ctx.fillStyle = 'rgba(20,10,4,0.52)';
    ctx.fillRect(x, y, w, h * 0.11);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.56, y);
    ctx.lineTo(x + w * 0.56, y + h * 0.08);
    ctx.stroke();
    ctx.fillStyle = '#fef9c3';
    ctx.shadowColor = '#facc15';
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.arc(x + w * 0.56, y + h * 0.09, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Metal utility storage rack silhouette on far wall
    ctx.fillStyle = 'rgba(24,18,16,0.68)';
    const shx = x + w * 0.06, shy = y + h * 0.24, shw = w * 0.28, shh = h * 0.52;
    ctx.fillRect(shx, shy, 5, shh);
    ctx.fillRect(shx + shw, shy, 5, shh);
    for (let s = 0; s < 4; s++) {
      ctx.fillRect(shx, shy + s * (shh * 0.27), shw, 5);
    }

    // Concrete garage floor slab
    ctx.fillStyle = '#262930';
    ctx.fillRect(x, y + h * 0.84, w, h * 0.16);
    ctx.strokeStyle = '#0f1116';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y + h * 0.84);
    ctx.lineTo(x + w, y + h * 0.84);
    ctx.stroke();

    // PARKED DARK SEDAN (curved roofline, rear/side body, tire, red taillight, side mirror!)
    if (o.showCar !== false) {
      const cx = x + w * (o.carShiftX ?? 0.56);
      const cy = y + h * (o.carShiftY ?? 0.72);
      const cw = w * (o.carScale ?? 0.86);
      const ch = cw * 0.44;
      // Tire resting on concrete slab
      ctx.fillStyle = '#0b0e14';
      ctx.beginPath();
      ctx.ellipse(cx + cw * 0.04, cy + ch * 0.36, cw * 0.11, cw * 0.11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.arc(cx + cw * 0.04, cy + ch * 0.36, cw * 0.055, 0, Math.PI * 2);
      ctx.fill();
      // Sedan body & greenhouse roof
      ctx.fillStyle = '#18212f';
      ctx.strokeStyle = INK;
      ctx.lineWidth = Math.max(3, w * 0.008);
      ctx.beginPath();
      ctx.moveTo(cx - cw * 0.52, cy + ch * 0.34);
      ctx.lineTo(cx - cw * 0.48, cy - ch * 0.06);
      ctx.lineTo(cx - cw * 0.24, cy - ch * 0.48);
      ctx.lineTo(cx + cw * 0.18, cy - ch * 0.48);
      ctx.lineTo(cx + cw * 0.42, cy - ch * 0.04);
      ctx.lineTo(cx + cw * 0.50, cy + ch * 0.04);
      ctx.lineTo(cx + cw * 0.46, cy + ch * 0.34);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Rear window amber reflection
      ctx.fillStyle = 'rgba(253,224,71,0.22)';
      ctx.beginPath();
      ctx.moveTo(cx - cw * 0.22, cy - ch * 0.40);
      ctx.lineTo(cx + cw * 0.14, cy - ch * 0.40);
      ctx.lineTo(cx + cw * 0.30, cy - ch * 0.08);
      ctx.lineTo(cx - cw * 0.34, cy - ch * 0.08);
      ctx.closePath();
      ctx.fill();
      // Red taillight reflector glint!
      ctx.fillStyle = '#dc2626';
      ctx.shadowColor = '#ef4444';
      ctx.shadowBlur = 10;
      ctx.fillRect(cx + cw * 0.35, cy + ch * 0.01, cw * 0.12, ch * 0.11);
      ctx.shadowBlur = 0;
      // Side-view mirror jutting out clearly
      ctx.fillStyle = '#253142';
      ctx.beginPath();
      ctx.roundRect(cx - cw * 0.44, cy - ch * 0.12, cw * 0.15, ch * 0.14, 6);
      ctx.fill();
      ctx.stroke();
      if (o.showCobweb) {
        drawCobweb(ctx, cx - cw * 0.38, cy - ch * 0.08, Math.max(36, cw * 0.22), 9);
      }
    }
    ctx.restore();
  }

  // ---- MID-20s BROTHER MARCUS PORTRAIT (Chiaroscuro, Dramatic Beat-Specific Acting!) ----
  function drawMarcusPortrait(ctx, fx, fy, sc, state, t, look, variant) {
    ctx.save();
    const shiver = (state === 'pleading' || state === 'relief_urgent') ? Math.sin(t * 26) * 1.3 : 0;
    ctx.translate(fx + shiver, fy);
    ctx.scale(sc, sc);

    const isCreepy = state === 'climax_stare' || state === 'unblinking' || state === 'caught_cold';
    if (isCreepy && look === 'uncanny' && global.HorrorCharacters && global.HorrorCharacters.drawUncannyUnhumanHead) {
      global.HorrorCharacters.drawUncannyUnhumanHead(ctx, 0, 2, 1.0, {
        t, eyeState: 'wide', mouthState: state === 'climax_stare' ? 'grin' : 'tense',
        rimColor: variant === 'vest' ? '#f59e0b' : '#38bdf8'
      });
      ctx.restore();
      return;
    }

    if (state === 'listening_freeze') ctx.rotate(-0.065);
    else if (state === 'climax_stare') ctx.rotate(0.045);

    const isVest = variant === 'vest';
    const skinLit = isCreepy ? '#c6a797' : '#e0b79c';
    const skinMid = isCreepy ? '#967b6c' : '#be9072';
    const skinDark = isCreepy ? '#4e3932' : '#734b36';

    // Muscular neck & collarbone shadow
    ctx.fillStyle = skinDark;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-34, 68);
    ctx.lineTo(-46, 152);
    ctx.lineTo(46, 152);
    ctx.lineTo(34, 68);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.beginPath();
    ctx.ellipse(0, 86, 36, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    // Sculpted ears with inner rim shadow
    for (const side of [-1, 1]) {
      ctx.fillStyle = skinMid;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(side * 68, -2, 12, 24, side * 0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = isVest ? 'rgba(253,224,71,0.52)' : 'rgba(186,230,253,0.46)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(side * 68, -2, 11, side < 0 ? Math.PI * 0.65 : -Math.PI * 0.35, side < 0 ? Math.PI * 1.45 : Math.PI * 0.35);
      ctx.stroke();
    }

    // Angular graphic-novel jaw & cheekbones
    const fg = ctx.createRadialGradient(-20, -34, 10, 0, 12, 126);
    fg.addColorStop(0, skinLit);
    fg.addColorStop(0.62, skinMid);
    fg.addColorStop(1, skinDark);
    ctx.fillStyle = fg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.4;
    ctx.beginPath();
    ctx.moveTo(-66, -40);
    ctx.bezierCurveTo(-72, 10, -60, 62, -36, 94);
    ctx.lineTo(-14, 108);
    ctx.lineTo(14, 108);
    ctx.lineTo(36, 94);
    ctx.bezierCurveTo(60, 62, 72, 10, 66, -40);
    ctx.bezierCurveTo(62, -108, 36, -122, 0, -122);
    ctx.bezierCurveTo(-36, -122, -62, -108, -66, -40);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Coherent rim-lit cheekbone & brow-plane shadow (ZERO muddy oval chin patch!)
    ctx.save();
    ctx.clip();
    ctx.fillStyle = isVest ? 'rgba(28,12,8,0.28)' : 'rgba(10,20,38,0.24)';
    ctx.beginPath();
    ctx.moveTo(-72, 24);
    ctx.quadraticCurveTo(-48, 32, -36, 104);
    ctx.lineTo(-72, 114);
    ctx.closePath();
    ctx.moveTo(72, 24);
    ctx.quadraticCurveTo(48, 32, 36, 104);
    ctx.lineTo(72, 114);
    ctx.closePath();
    ctx.fill();
    // Crisp directional backlight edge tracing cheeks/jaw!
    ctx.strokeStyle = isVest ? 'rgba(253,224,71,0.58)' : 'rgba(186,230,253,0.52)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-64, -36);
    ctx.bezierCurveTo(-68, 12, -56, 58, -34, 92);
    ctx.moveTo(64, -36);
    ctx.bezierCurveTo(68, 12, 56, 58, 34, 92);
    ctx.stroke();
    // Cold rosy chill tint on Window Marcus cheeks
    if (!isVest && !isCreepy) {
      ctx.fillStyle = 'rgba(239,68,68,0.16)';
      ctx.beginPath();
      ctx.ellipse(-34, 24, 18, 11, 0, 0, Math.PI * 2);
      ctx.ellipse(34, 24, 18, 11, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Nervous sweat bead on temple for listening_freeze (#09)!
    if (state === 'listening_freeze') {
      const sy = -22 + ((t * 18) % 24);
      ctx.fillStyle = '#bae6fd';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(46, sy - 9);
      ctx.quadraticCurveTo(54, sy + 5, 46, sy + 9);
      ctx.quadraticCurveTo(38, sy + 5, 46, sy - 9);
      ctx.fill();
      ctx.stroke();
    }

    // Hair OR snow-dusted wool ribbed knit beanie
    if (variant === 'beanie') {
      ctx.fillStyle = '#1f1714';
      ctx.fillRect(-62, -54, 124, 20);
      const hg = ctx.createLinearGradient(-74, -142, 74, -46);
      hg.addColorStop(0, '#334155');
      hg.addColorStop(0.55, '#1e293b');
      hg.addColorStop(1, '#0b1220');
      ctx.fillStyle = hg;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4.6;
      ctx.beginPath();
      ctx.moveTo(-76, -46);
      ctx.bezierCurveTo(-82, -120, -44, -152, 0, -152);
      ctx.bezierCurveTo(44, -152, 82, -120, 76, -46);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Thick ribbed cuff
      ctx.fillStyle = '#1a2538';
      ctx.beginPath();
      ctx.roundRect(-80, -70, 160, 32, 10);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(148,163,184,0.34)';
      ctx.lineWidth = 2.4;
      for (let rx = -66; rx <= 66; rx += 12) {
        ctx.beginPath();
        ctx.moveTo(rx, -68);
        ctx.lineTo(rx, -40);
        ctx.stroke();
      }
      // Piled crisp white snow dusting atop beanie!
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.moveTo(-58, -110);
      ctx.quadraticCurveTo(-24, -144, 0, -146);
      ctx.quadraticCurveTo(32, -144, 58, -108);
      ctx.quadraticCurveTo(22, -118, 0, -112);
      ctx.quadraticCurveTo(-28, -118, -58, -110);
      ctx.fill();
    } else {
      ctx.fillStyle = '#1d1512';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(-74, -22);
      ctx.bezierCurveTo(-80, -106, -46, -134, 0, -134);
      ctx.bezierCurveTo(46, -134, 80, -106, 74, -22);
      ctx.lineTo(64, -2);
      ctx.lineTo(54, -48);
      ctx.quadraticCurveTo(24, -84, -8, -68);
      ctx.quadraticCurveTo(-40, -78, -58, -36);
      ctx.lineTo(-64, -2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(253,224,71,0.52)';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(0, -48, 81, Math.PI * 1.18, Math.PI * 1.82);
      ctx.stroke();
      // Subtle tousled hair strokes
      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.lineWidth = 2;
      for (const hx of [-28, -8, 14, 34]) {
        ctx.beginPath();
        ctx.moveTo(hx, -118);
        ctx.quadraticCurveTo(hx - 10, -96, hx - 4, -76);
        ctx.stroke();
      }
    }

    // Expressive sunken sockets + almond eyes + beat-matched gaze
    const eyeY = -8;
    const glanceX = state === 'listening_freeze' ? 7 : state === 'pane_glimpse' ? -3 : 0;
    const isPlead = state === 'pleading' || state === 'relief_urgent' || state === 'shouting';
    for (const side of [-1, 1]) {
      const ex = side * 26;
      const sg = ctx.createRadialGradient(ex, eyeY + 3, 2, ex, eyeY + 3, 28);
      sg.addColorStop(0, isCreepy ? 'rgba(24,6,14,0.62)' : 'rgba(54,28,22,0.34)');
      sg.addColorStop(1, 'rgba(24,8,14,0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.ellipse(ex, eyeY + 3, 26, 18, 0, 0, Math.PI * 2);
      ctx.fill();

      const eh = isCreepy ? 11.5 : isPlead ? 10.5 : 8.5;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(ex - 19, eyeY + 1);
      ctx.quadraticCurveTo(ex, eyeY - eh - 2, ex + 19, eyeY + 1);
      ctx.quadraticCurveTo(ex, eyeY + eh, ex - 19, eyeY + 1);
      ctx.closePath();
      ctx.fillStyle = isCreepy ? '#e5e7eb' : '#f1f5f9';
      ctx.fill();
      ctx.clip();
      if (isCreepy) {
        ctx.strokeStyle = 'rgba(220,38,38,0.72)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(ex - 17, eyeY + 1); ctx.lineTo(ex - 8, eyeY - 2);
        ctx.moveTo(ex + 17, eyeY + 2); ctx.lineTo(ex + 8, eyeY);
        ctx.stroke();
      }
      ctx.fillStyle = isCreepy ? '#5e8886' : '#3d5e66';
      ctx.beginPath();
      ctx.arc(ex + glanceX, eyeY + 1, isCreepy ? 6.8 : 7.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#04060c';
      ctx.beginPath();
      ctx.arc(ex + glanceX, eyeY + 1, isCreepy ? 2.2 : 3.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.beginPath();
      ctx.arc(ex + glanceX - 2, eyeY - 2, 1.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = INK;
      ctx.lineWidth = 4.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ex - 20, eyeY + 1);
      ctx.quadraticCurveTo(ex, eyeY - eh - 2, ex + 20, eyeY + 1);
      ctx.stroke();
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(ex - 16, eyeY + 4);
      ctx.quadraticCurveTo(ex, eyeY + eh + 1, ex + 16, eyeY + 4);
      ctx.stroke();

      // Heavy tired eye bag crease under lower lid
      ctx.strokeStyle = isCreepy ? 'rgba(30,10,16,0.58)' : 'rgba(64,34,26,0.34)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(ex - 15, eyeY + 12);
      ctx.quadraticCurveTo(ex, eyeY + 17, ex + 15, eyeY + 12);
      ctx.stroke();

      // Expressive brows matched to dialogue emotion
      ctx.strokeStyle = '#1b1411';
      ctx.lineWidth = 5.4;
      ctx.beginPath();
      if (state === 'shouting') {
        ctx.moveTo(ex - side * 18, eyeY - 22);
        ctx.lineTo(ex + side * 18, eyeY - 13);
      } else if (state === 'pleading' || state === 'relief_urgent') {
        ctx.moveTo(ex - side * 18, eyeY - 28);
        ctx.quadraticCurveTo(ex, eyeY - 21, ex + side * 18, eyeY - 14);
      } else if (state === 'climax_stare') {
        ctx.moveTo(ex - side * 19, eyeY - 15);
        ctx.quadraticCurveTo(ex, eyeY - 28, ex + side * 17, eyeY - 24);
      } else if (state === 'listening_freeze') {
        ctx.moveTo(ex - 18, eyeY - 24);
        ctx.lineTo(ex + 18, eyeY - 20);
      } else {
        ctx.moveTo(ex - 18, eyeY - 22);
        ctx.lineTo(ex + 18, eyeY - 18);
      }
      ctx.stroke();
    }

    // Bridge, shadowed underside & nostrils
    ctx.strokeStyle = skinDark;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-2, -6);
    ctx.quadraticCurveTo(-7, 18, -3, 28);
    ctx.lineTo(5, 29);
    ctx.stroke();
    ctx.fillStyle = 'rgba(42,20,14,0.48)';
    ctx.beginPath();
    ctx.ellipse(-5, 32, 4.4, 2.3, 0.2, 0, Math.PI * 2);
    ctx.ellipse(6, 32, 4.4, 2.3, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // Beat-specific mouth acting (NO closed mouth while shouting/pleading!)
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.4;
    if (state === 'climax_stare') {
      // Uncanny wide tense tooth-baring grin
      ctx.fillStyle = '#1f080e';
      ctx.beginPath();
      ctx.moveTo(-34, 54);
      ctx.quadraticCurveTo(0, 78, 34, 54);
      ctx.quadraticCurveTo(0, 62, -34, 54);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ded6c8';
      ctx.fillRect(-24, 56.5, 48, 5.5);
      ctx.strokeStyle = '#1f080e';
      ctx.lineWidth = 1.4;
      for (let tx = -18; tx <= 18; tx += 6) {
        ctx.beginPath(); ctx.moveTo(tx, 56); ctx.lineTo(tx, 62); ctx.stroke();
      }
    } else if (state === 'shouting' || state === 'relief_urgent' || state === 'pleading') {
      const mOpen = state === 'shouting' ? (16 + Math.abs(Math.sin(t * 12)) * 6)
        : state === 'relief_urgent' ? (13 + Math.abs(Math.sin(t * 10)) * 5)
        : (10 + Math.abs(Math.sin(t * 11)) * 5);
      ctx.fillStyle = '#2d0d12';
      ctx.beginPath();
      ctx.moveTo(-24, 58);
      ctx.quadraticCurveTo(0, 48 - mOpen * 0.25, 24, 58);
      ctx.quadraticCurveTo(0, 64 + mOpen, -24, 58);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(-16, 52.5, 32, 4.5);
      ctx.fillStyle = '#991b1b';
      ctx.beginPath();
      ctx.ellipse(0, 64 + mOpen * 0.35, 11, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (state === 'listening_freeze') {
      // Slightly parted frozen shock mouth
      ctx.fillStyle = '#2b1216';
      ctx.beginPath();
      ctx.ellipse(0, 62, 14, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.strokeStyle = '#381a16';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-22, 60);
      ctx.quadraticCurveTo(0, 56, 22, 60);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Garage Marcus full body: quilted vest over thermal henley, jeans & grounded work boots!
  function drawQuiltedVestTorso(ctx, cx, baseY, sc) {
    ctx.save();
    ctx.translate(cx, baseY);
    ctx.scale(sc, sc);
    // Floor contact shadow
    ctx.fillStyle = 'rgba(0,0,0,0.62)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 92, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    // Grounded leather work boots
    ctx.fillStyle = '#181414';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.6;
    for (const sd of [-1, 1]) {
      ctx.beginPath();
      ctx.roundRect(sd * 40 - 30, -26, 60, 28, 8);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(sd * 40 - 24, -6);
      ctx.lineTo(sd * 40 + 24, -6);
      ctx.stroke();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4.6;
    }
    // Dark denim trousers w/ natural leg taper
    ctx.fillStyle = '#24354c';
    ctx.beginPath();
    ctx.moveTo(-66, -228);
    ctx.lineTo(66, -228);
    ctx.lineTo(68, -22);
    ctx.lineTo(14, -22);
    ctx.lineTo(0, -138);
    ctx.lineTo(-14, -22);
    ctx.lineTo(-68, -22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Charcoal thermal henley sleeves + sculpted 5-finger hands
    ctx.fillStyle = '#374151';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-98, -372);
    ctx.quadraticCurveTo(-130, -296, -112, -214);
    ctx.lineTo(-82, -212);
    ctx.quadraticCurveTo(-90, -282, -74, -326);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(98, -372);
    ctx.quadraticCurveTo(130, -296, 112, -214);
    ctx.lineTo(82, -212);
    ctx.quadraticCurveTo(90, -282, 74, -326);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawDetailedHand(ctx, -98, -198, 0.96, 8, '#c89b82', false, 1);
    drawDetailedHand(ctx, 98, -198, 0.96, -8, '#c89b82', false, -1);

    // Broad-shouldered quilted dark-slate vest w/ amber rim highlight
    const vg = ctx.createLinearGradient(-102, -418, 102, -210);
    vg.addColorStop(0, '#334155');
    vg.addColorStop(0.55, '#1e293b');
    vg.addColorStop(1, '#0f172a');
    ctx.fillStyle = vg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(-76, -218);
    ctx.lineTo(-104, -364);
    ctx.quadraticCurveTo(-84, -418, -30, -424);
    ctx.lineTo(30, -424);
    ctx.quadraticCurveTo(84, -418, 104, -364);
    ctx.lineTo(76, -218);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(253,224,71,0.44)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-100, -360);
    ctx.quadraticCurveTo(-82, -414, -30, -422);
    ctx.moveTo(100, -360);
    ctx.quadraticCurveTo(82, -414, 30, -422);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(148,163,184,0.22)';
    ctx.lineWidth = 2.6;
    for (const qy of [-362, -314, -268]) {
      ctx.beginPath();
      ctx.moveTo(-88, qy);
      ctx.lineTo(88, qy);
      ctx.stroke();
    }
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -420);
    ctx.lineTo(0, -220);
    ctx.stroke();
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.moveTo(-24, -424);
    ctx.lineTo(0, -378);
    ctx.lineTo(24, -424);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Window Marcus waist-up baffled navy winter puffer parka + snow-dusted shoulders + realistic gloved pose!
  function drawPufferParkaWaistUp(ctx, cx, sillY, sc, pose) {
    ctx.save();
    ctx.translate(cx, sillY);
    ctx.scale(sc, sc);
    // Natural sleeves + knit-gloved hands (pose: 'tap' | 'plead' | 'flat_palm' | 'down')
    ctx.fillStyle = '#1e3a5f';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    if (pose === 'tap') {
      // Forearm bent naturally from elbow to tap pane
      ctx.beginPath();
      ctx.moveTo(-98, -158);
      ctx.lineTo(-142, -96);
      ctx.lineTo(-124, -242);
      ctx.lineTo(-92, -240);
      ctx.lineTo(-104, -138);
      ctx.lineTo(-76, -128);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawDetailedHand(ctx, -109, -256, 1.15, -6, '#334155', true, 1);
      // Right arm down
      ctx.beginPath();
      ctx.moveTo(98, -158); ctx.quadraticCurveTo(126, -86, 114, 0); ctx.lineTo(80, 0); ctx.quadraticCurveTo(86, -68, 74, -112); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (pose === 'plead' || pose === 'flat_palm') {
      // Both forearms lifted against cold glass sill pleading!
      for (const sd of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(sd * 98, -156);
        ctx.lineTo(sd * 124, -92);
        ctx.lineTo(sd * 102, -48);
        ctx.lineTo(sd * 74, -56);
        ctx.lineTo(sd * 84, -114);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        drawDetailedHand(ctx, sd * 88, -32, 1.18, sd * 12, '#334155', true, -sd);
      }
    } else {
      for (const sd of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(sd * 98, -158); ctx.quadraticCurveTo(sd * 126, -86, sd * 114, 0); ctx.lineTo(sd * 80, 0); ctx.quadraticCurveTo(sd * 86, -68, sd * 74, -112); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
    }

    const pg = ctx.createLinearGradient(-108, -214, 108, 0);
    pg.addColorStop(0, '#2a4a75');
    pg.addColorStop(0.55, '#193252');
    pg.addColorStop(1, '#0c1a2c');
    ctx.fillStyle = pg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(-88, 0);
    ctx.lineTo(-108, -150);
    ctx.quadraticCurveTo(-88, -208, -32, -216);
    ctx.lineTo(32, -216);
    ctx.quadraticCurveTo(88, -208, 108, -150);
    ctx.lineTo(88, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Puffer horizontal baffle seams
    ctx.strokeStyle = 'rgba(186,230,253,0.22)';
    ctx.lineWidth = 2.6;
    for (const py of [-152, -102, -52]) {
      ctx.beginPath();
      ctx.moveTo(-96, py);
      ctx.quadraticCurveTo(0, py + 8, 96, py);
      ctx.stroke();
    }
    // Snow accumulation patches on shoulders
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.moveTo(-98, -162);
    ctx.quadraticCurveTo(-66, -206, -32, -214);
    ctx.quadraticCurveTo(-56, -186, -92, -154);
    ctx.closePath();
    ctx.moveTo(98, -162);
    ctx.quadraticCurveTo(66, -206, 32, -214);
    ctx.quadraticCurveTo(56, -186, 92, -154);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#09111e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -214);
    ctx.lineTo(0, 0);
    ctx.stroke();
    // Storm flap zipper snap buttons
    ctx.fillStyle = '#94a3b8';
    for (const zy of [-174, -124, -74, -24]) {
      ctx.beginPath();
      ctx.arc(10, zy, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Sculpted ADULT back-view protagonist (broad shoulders, real neck, jeans, grounded boots!)
  function drawMudroomProtagonistOTS(ctx, cx, baseY, sc, headTurnDeg, stepRight) {
    ctx.save();
    ctx.translate(cx, baseY);
    ctx.scale(sc, sc);
    // Floor contact shadow beneath BOTH boots
    ctx.fillStyle = 'rgba(0,0,0,0.68)';
    ctx.beginPath();
    ctx.ellipse(0, 8, 108, 24, 0, 0, Math.PI * 2);
    ctx.fill();

    const sx = stepRight ? 22 : 0;
    // Grounded leather/canvas boots with rubber soles!
    ctx.fillStyle = '#0f141e';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.roundRect(-78, -22, 62, 28, 9);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(18 + sx * 0.6, -22, 62, 28, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#334155';
    ctx.fillRect(-74, -6, 54, 6);
    ctx.fillRect(22 + sx * 0.6, -6, 54, 6);

    // Tapered adult jeans legs
    ctx.fillStyle = '#1a273a';
    ctx.beginPath();
    ctx.moveTo(-72, -238);
    ctx.lineTo(72, -238);
    ctx.lineTo(76 + sx, -20);
    ctx.lineTo(20 + sx * 0.6, -20);
    ctx.lineTo(8, -138);
    ctx.lineTo(-8, -138);
    ctx.lineTo(-20, -20);
    ctx.lineTo(-76, -20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Natural hanging sleeves + detailed 5-finger hands
    ctx.fillStyle = '#192538';
    ctx.lineWidth = 5;
    for (const sd of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(sd * 98, -396);
      ctx.quadraticCurveTo(sd * 130, -322, sd * 116, -238);
      ctx.lineTo(sd * 84, -234);
      ctx.quadraticCurveTo(sd * 92, -304, sd * 74, -348);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawDetailedHand(ctx, sd * 100, -220, 0.94, sd * -6, '#cfa289', false, -sd);
    }

    // Broad sculpted hoodie/jacket back torso w/ warm-LEFT / cold-RIGHT bounce rims!
    const tg = ctx.createLinearGradient(-112, -438, 112, -210);
    tg.addColorStop(0, '#36271e');
    tg.addColorStop(0.45, '#171f2f');
    tg.addColorStop(1, '#152a3f');
    ctx.fillStyle = tg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(-80, -224);
    ctx.lineTo(-108, -384);
    ctx.quadraticCurveTo(-88, -440, -32, -448);
    ctx.lineTo(32, -448);
    ctx.quadraticCurveTo(88, -440, 108, -384);
    ctx.lineTo(80, -224);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Dual opposing rim highlights (amber garage LEFT, icy window RIGHT!)
    ctx.strokeStyle = 'rgba(251,191,36,0.70)';
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(-104, -382);
    ctx.quadraticCurveTo(-86, -436, -32, -444);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(186,230,253,0.62)';
    ctx.beginPath();
    ctx.moveTo(104, -382);
    ctx.quadraticCurveTo(86, -436, 32, -444);
    ctx.stroke();

    // Real neck + folded hoodie collar (NO bowling-pin sphere on dome!)
    ctx.fillStyle = '#a07964';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.fillRect(-20, -478, 40, 34);
    ctx.strokeRect(-20, -478, 40, 34);
    ctx.fillStyle = '#1b2434';
    ctx.beginPath();
    ctx.ellipse(0, -436, 48, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Proportional adult head (back of messy dark hair + dual rim lights!)
    ctx.save();
    ctx.translate(0, -504);
    ctx.rotate((headTurnDeg || 0) * Math.PI / 180);
    ctx.fillStyle = '#1b1514';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 44, 52, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(251,191,36,0.48)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(0, 0, 42, Math.PI * 0.85, Math.PI * 1.48);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(186,230,253,0.44)';
    ctx.beginPath();
    ctx.arc(0, 0, 42, -Math.PI * 0.48, Math.PI * 0.16);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  // ============================================================================
  // SCENE 1: garage_mudroom_door (#01, #05 shot2, #10, #15)
  // ============================================================================
  function drawGarageMudroomDoor(ctx, beat, clip, p, t) {
    const sp = (beat && beat.sceneProps) || {};
    const state = sp.state || 'pounding_wide';

    if (state === 'cobweb_car_pane') {
      // Tight close-up straight onto parked sedan mirror draped in cobwebs inside garage!
      drawWoodGrainRect(ctx, 0, 0, W, H, '#1e242c', 'rgba(0,0,0,0.42)', 'rgba(251,191,36,0.06)', 24, true);
      const px = 128, py = 448, pw = 680, ph = 520;
      drawGarageInterior(ctx, px, py, pw, ph, { showCar: true, showCobweb: true, carShiftX: 0.48, carShiftY: 0.68, carScale: 1.06 });
      ctx.strokeStyle = INK;
      ctx.lineWidth = 10;
      ctx.strokeRect(px, py, pw, ph);
      drawFilmGrain(ctx, Math.floor(t * 24), 0.04);
      drawVignette(ctx, 0.46, false);
      return;
    }

    const crimson = state === 'slam_rattle' || state === 'keypad_unlock_open';
    const unlocked = state === 'keypad_unlock_open' && p > 0.14;
    const zoom = state === 'slam_rattle' ? 1.08 : 1.0;
    ctx.save();
    if (zoom > 1.0) {
      ctx.translate(468, 720);
      ctx.scale(zoom, zoom);
      ctx.translate(-468, -720);
    }

    const wg = ctx.createLinearGradient(0, 0, 0, 1240);
    if (crimson) {
      wg.addColorStop(0, '#1e060b'); wg.addColorStop(0.55, '#340b16'); wg.addColorStop(1, '#100307');
    } else {
      wg.addColorStop(0, '#121b28'); wg.addColorStop(0.55, '#1d2738'); wg.addColorStop(1, '#0d121c');
    }
    ctx.fillStyle = wg;
    ctx.fillRect(0, 0, W, 1240);
    drawWallHatching(ctx, 0, 0, W, 1240, 0.18, 84);
    const lg = ctx.createRadialGradient(468, 360, 30, 468, 520, 760);
    lg.addColorStop(0, crimson ? 'rgba(239,68,68,0.34)' : 'rgba(245,158,11,0.26)');
    lg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(0, 0, W, 1240);

    drawPerspectiveFloor(ctx, 1240, 468, 520, crimson ? '#2e0d12' : '#2a1c12', '#121822', 14);

    // Tall mudroom door lowered slightly so casing top (y=436) clears top HUD boxes!
    const dx = 200, dy = 436, dw = 536, dh = 804;
    const shakeX = (state === 'pounding_wide' || state === 'slam_rattle')
      ? Math.sin(t * 72) * (state === 'slam_rattle' ? 12 : 6.5) : 0;
    const swing = state === 'keypad_unlock_open' ? easeOutCubic(clamp((p - 0.28) / 0.56, 0, 1)) * 0.68 : 0;

    // Warm orange light spill underneath closed door crack / wide open doorway!
    const spillW = swing > 0.08 ? dw * 1.15 : dw - 16;
    const spg = ctx.createLinearGradient(0, 1240, 0, 1520);
    spg.addColorStop(0, swing > 0.08 ? 'rgba(251,191,36,0.48)' : 'rgba(253,224,71,0.32)');
    spg.addColorStop(1, 'rgba(251,191,36,0)');
    ctx.fillStyle = spg;
    ctx.beginPath();
    ctx.moveTo(dx + (swing > 0.08 ? -40 : 12), 1240);
    ctx.lineTo(dx + spillW, 1240);
    ctx.lineTo(dx + spillW + 140, 1520);
    ctx.lineTo(dx - 160, 1520);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(253,224,71,0.82)';
    ctx.fillRect(dx + 8, 1230, dw - 16, 12);

    ctx.save();
    ctx.translate(shakeX, 0);
    // Heavy outer wooden door trim casing + threshold strip
    ctx.fillStyle = '#18110c';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7;
    ctx.fillRect(dx - 24, dy - 20, dw + 48, dh + 22);
    ctx.strokeRect(dx - 24, dy - 20, dw + 48, dh + 22);
    ctx.fillStyle = '#475569';
    ctx.fillRect(dx - 16, dy + dh - 8, dw + 32, 12); // aluminum weatherstrip threshold

    // REAL garage interior w/ parked dark sedan, rafters, bare bulb & concrete slab!
    drawGarageInterior(ctx, dx, dy, dw, dh, { showCar: true, showCobweb: true, carShiftX: 0.42, carShiftY: 0.72, carScale: 0.88 });
    if (swing > 0.08) {
      // Long dramatic dark shadow cast forward across concrete step onto mudroom floor!
      ctx.fillStyle = 'rgba(6,4,10,0.46)';
      ctx.beginPath();
      ctx.moveTo(dx + dw * 0.56, dy + dh - 10);
      ctx.lineTo(dx + dw * 0.80, dy + dh - 10);
      ctx.lineTo(dx + dw * 0.92, dy + dh + 220);
      ctx.lineTo(dx + dw * 0.24, dy + dh + 220);
      ctx.closePath();
      ctx.fill();
      const chX = dx + dw * 0.68;
      drawQuiltedVestTorso(ctx, chX, dy + dh - 18, 1.06);
      drawMarcusPortrait(ctx, chX, dy + dh - 524, 0.66, 'climax_stare', t, getStalkerLook(), 'vest');
    }

    // Swinging 3D painted mudroom door slab w/ consistent LEFT hinges & RIGHT keypad!
    const leafW = Math.max(24, dw * (1 - swing * 0.86));
    if (leafW > 22) {
      const tiltY = swing * 22;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(dx, dy);
      ctx.lineTo(dx + leafW, dy + tiltY);
      ctx.lineTo(dx + leafW, dy + dh - tiltY);
      ctx.lineTo(dx, dy + dh);
      ctx.closePath();
      ctx.fillStyle = '#2d3748';
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.clip();

      // Lightly frosted amber glass window pane revealing distorted silhouette + car roofline!
      if (leafW > 170) {
        const lx = dx + 62, ly = dy + 58, lw = leafW - 124, lh = 286;
        drawGarageInterior(ctx, lx, ly, lw, lh, { showCar: true, showCobweb: true, carShiftX: 0.45, carShiftY: 0.72, carScale: 0.92 });
        // Translucent frosted condensation film so interior stays dimly readable across ALL closed shots!
        ctx.fillStyle = state === 'slam_rattle' ? 'rgba(180,45,32,0.42)' : 'rgba(245,175,68,0.34)';
        ctx.fillRect(lx, ly, lw, lh);
        // Dark slamming silhouette hand + head pressed hard against glass in #10!
        if (state === 'slam_rattle') {
          ctx.fillStyle = 'rgba(18,6,8,0.72)';
          ctx.beginPath();
          ctx.ellipse(lx + lw * 0.48, ly + lh * 0.56, 56, 72, -0.06, 0, Math.PI * 2);
          ctx.ellipse(lx + lw * 0.48, ly + lh + 20, 128, 86, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.ellipse(lx + lw * 0.74, ly + lh * 0.52, 26, 36, 0.25, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = 'rgba(24,12,6,0.42)';
          ctx.beginPath();
          ctx.ellipse(lx + lw * 0.52, ly + lh * 0.62, 44, 58, 0, 0, Math.PI * 2);
          ctx.ellipse(lx + lw * 0.52, ly + lh + 24, 108, 72, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.strokeStyle = INK;
        ctx.lineWidth = 6;
        ctx.strokeRect(lx, ly, lw, lh);
        // Lower recessed Shaker door panel
        ctx.strokeStyle = 'rgba(0,0,0,0.48)';
        ctx.lineWidth = 5;
        ctx.strokeRect(dx + 62, dy + 432, lw, 304);
      }
      ctx.restore();

      // Door slab edge bevel thickness visible when swung inward!
      if (swing > 0.12) {
        ctx.fillStyle = '#141a24';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(dx + leafW, dy + tiltY);
        ctx.lineTo(dx + leafW + 18, dy + tiltY + 4);
        ctx.lineTo(dx + leafW + 18, dy + dh - tiltY - 4);
        ctx.lineTo(dx + leafW, dy + dh - tiltY);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      // 3 heavy mortise hinges on LEFT stile
      ctx.fillStyle = '#64748b';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.5;
      for (const hy of [dy + 116, dy + 404, dy + 680]) {
        ctx.fillRect(dx - 8, hy, 16, 46);
        ctx.strokeRect(dx - 8, hy, 16, 46);
      }
      // Electronic PIN-pad deadbolt on RIGHT stile w/ real perspective skew when open!
      if (leafW > 90) {
        drawElectronicKeypad(ctx, dx + leafW - Math.min(58, leafW * 0.25), dy + 412, 0.96, unlocked, swing * 0.14);
      }
    }
    ctx.restore();

    if (state === 'pounding_wide' || state === 'slam_rattle') {
      drawKnockImpactFX(ctx, dx + dw * 0.5, dy + 312, t, crimson, state === 'slam_rattle');
    }
    ctx.restore();
    drawFilmGrain(ctx, Math.floor(t * 24), 0.036);
    drawVignette(ctx, crimson ? 0.56 : 0.46, crimson);
  }

  // ============================================================================
  // SCENE 2: garage_window_face (#01 shot2, #04, #06, #09 shot2)
  // Rectangular recessed garage door window lite showing parked sedan + cobwebs!
  // ============================================================================
  function drawGarageWindowFace(ctx, beat, clip, p, t) {
    const sp = (beat && beat.sceneProps) || {};
    const state = sp.state || 'pleading_pane';
    const look = getStalkerLook();

    ctx.fillStyle = '#1b2432';
    ctx.fillRect(0, 0, W, H);
    drawWallHatching(ctx, 0, 0, W, H, 0.18, 72);

    // Lowered frame (y=446..950) so HUD cards NEVER touch frame trim!
    const lx = 176, ly = 446, lw = 584, lh = 504;
    ctx.fillStyle = '#10151f';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 10;
    ctx.fillRect(lx - 26, ly - 24, lw + 52, lh + 48);
    ctx.strokeRect(lx - 26, ly - 24, lw + 52, lh + 48);

    ctx.save();
    ctx.beginPath();
    ctx.rect(lx, ly, lw, lh);
    ctx.clip();

    // REAL garage interior behind Marcus including parked sedan side-mirror + cobwebs!
    drawGarageInterior(ctx, lx, ly, lw, lh, {
      showCar: true,
      showCobweb: true,
      carShiftX: state === 'unblinking_pane' ? 0.28 : 0.72,
      carShiftY: 0.76,
      carScale: state === 'unblinking_pane' ? 0.82 : 0.68
    });

    // Progressive optical push-in & distinct expressions across #04 -> #09 -> #06
    const faceSc = state === 'pane_glimpse' ? 1.38
      : state === 'unblinking_pane' ? 1.24
      : state === 'listening_freeze' ? 1.20
      : 1.16;
    const faceX = state === 'unblinking_pane' ? lx + lw * 0.64 : lx + lw * 0.50;
    const pState = state === 'pleading_pane' ? 'shouting'
      : state === 'unblinking_pane' ? 'unblinking'
      : state === 'listening_freeze' ? 'listening_freeze'
      : 'pane_glimpse';

    // Broad quilted vest shoulders framing the head
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(faceX, ly + lh + 26, 206, 146, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    drawMarcusPortrait(ctx, faceX, ly + lh * 0.54, faceSc, pState, t, look, 'vest');

    // Light diagonal glass sheen + condensation smudge + cobweb
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.beginPath();
    ctx.moveTo(lx + 40, ly); ctx.lineTo(lx + 180, ly); ctx.lineTo(lx + 40, ly + lh); ctx.lineTo(lx - 40, ly + lh); ctx.closePath(); ctx.fill();
    if (state === 'unblinking_pane') {
      // Prominent backlit cobweb stretching across car mirror corner matching HUD "MIRROR: COBWEBS"!
      drawCobweb(ctx, lx + 82, ly + 178, 134, 10);
    } else {
      drawCobweb(ctx, lx + 48, ly + 48, 86, 8);
    }
    ctx.restore();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 8;
    ctx.strokeRect(lx, ly, lw, lh);
    drawFilmGrain(ctx, Math.floor(t * 24), 0.036);
    drawVignette(ctx, state === 'listening_freeze' ? 0.56 : 0.46, state === 'unblinking_pane');
  }

  // ============================================================================
  // SCENE 3: garage_snow_window (#02, #07, #11 shot1, #13)
  // Frost-rimmed double-hung wooden window over solid cabinet (y >= 442!)
  // ============================================================================
  function drawGarageSnowWindow(ctx, beat, clip, p, t) {
    const sp = (beat && beat.sceneProps) || {};
    const state = sp.state || 'pleading_snow';
    const crimson = state === 'caught_cold' && !!sp.dangerPhase;
    const look = getStalkerLook();
    const camZoom = state === 'caught_cold' ? (crimson ? 1.18 : 1.12)
      : state === 'pleading_snow' ? 1.07
      : state === 'passed_relief' ? 1.04 : 1.0;

    const wg = ctx.createLinearGradient(0, 0, 0, 1240);
    if (crimson) { wg.addColorStop(0, '#22070d'); wg.addColorStop(0.55, '#300b15'); wg.addColorStop(1, '#120408'); }
    else { wg.addColorStop(0, '#0f1826'); wg.addColorStop(0.55, '#19273b'); wg.addColorStop(1, '#0b121c'); }
    ctx.fillStyle = wg;
    ctx.fillRect(0, 0, W, 1240);
    drawWallHatching(ctx, 0, 0, W, 1240, 0.18, 68);
    drawPerspectiveFloor(ctx, 1240, 468, 520, '#141b26', crimson ? '#2a0d12' : '#1b2b3d', 14);

    // Lowered kitchen window casing (y=442..938) — ZERO collision w/ top HUD cards!
    const gx = 166, gy = 442, gw = 604, gh = 496;
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7;
    ctx.fillRect(0, 938, W, 34);
    ctx.strokeRect(0, 938, W, 34);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 972, W, 268);
    ctx.strokeStyle = 'rgba(0,0,0,0.44)';
    ctx.lineWidth = 5;
    ctx.strokeRect(120, 1004, 300, 200);
    ctx.strokeRect(470, 1004, 300, 200);

    ctx.fillStyle = '#cbd5e1';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 8;
    ctx.fillRect(gx - 22, gy - 18, gw + 44, gh + 20);
    ctx.strokeRect(gx - 22, gy - 18, gw + 44, gh + 20);

    ctx.save();
    ctx.beginPath();
    ctx.rect(gx, gy, gw, gh);
    ctx.clip();

    // Rich winter backyard depth: moonlight sky, pine trees, cedar fence, snow drifts!
    const sky = ctx.createLinearGradient(gx, gy, gx, gy + gh);
    sky.addColorStop(0, crimson ? '#1b070e' : '#061326');
    sky.addColorStop(0.58, '#173250');
    sky.addColorStop(1, '#223e5c');
    ctx.fillStyle = sky;
    ctx.fillRect(gx, gy, gw, gh);
    // Faint winter moon glow through storm haze
    const mg = ctx.createRadialGradient(gx + gw * 0.22, gy + 86, 12, gx + gw * 0.22, gy + 86, 148);
    mg.addColorStop(0, 'rgba(224,242,254,0.34)');
    mg.addColorStop(1, 'rgba(224,242,254,0)');
    ctx.fillStyle = mg;
    ctx.fillRect(gx, gy, gw, 260);
    // Distant evergreen pine silhouettes
    ctx.fillStyle = '#091524';
    for (const [px, ph] of [[gx + 84, 210], [gx + 150, 175], [gx + 468, 224], [gx + 542, 180]]) {
      ctx.beginPath();
      ctx.moveTo(px, gy + 390 - ph);
      ctx.lineTo(px + 56, gy + 390);
      ctx.lineTo(px - 56, gy + 390);
      ctx.closePath();
      ctx.fill();
    }
    // Cedar backyard fence + drifted snow mound
    ctx.fillStyle = '#0f1c2b';
    ctx.fillRect(gx, gy + 368, gw, 128);
    for (let fx = gx; fx < gx + gw; fx += 44) {
      ctx.strokeStyle = 'rgba(0,0,0,0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(fx, gy + 368);
      ctx.lineTo(fx, gy + 458);
      ctx.stroke();
    }
    ctx.fillStyle = '#94b8d8';
    ctx.beginPath();
    ctx.moveTo(gx, gy + 448);
    ctx.quadraticCurveTo(gx + gw * 0.5, gy + 420, gx + gw, gy + 444);
    ctx.lineTo(gx + gw, gy + gh);
    ctx.lineTo(gx, gy + gh);
    ctx.closePath();
    ctx.fill();

    drawSnowflakes(ctx, t, gx, gy, gw, gh, 68, 0.72, -52);

    ctx.save();
    if (camZoom > 1.0) {
      ctx.translate(gx + gw * 0.5, gy + 248);
      ctx.scale(camZoom, camZoom);
      ctx.translate(-(gx + gw * 0.5), -(gy + 248));
    }
    const pose = state === 'tap_arrive' ? 'tap'
      : state === 'pleading_snow' ? 'plead'
      : state === 'passed_relief' ? 'flat_palm'
      : 'down';
    const faceState = state === 'tap_arrive' ? 'pleading'
      : state === 'pleading_snow' ? 'shouting'
      : state === 'passed_relief' ? 'relief_urgent'
      : (crimson ? 'climax_stare' : 'caught_cold');

    drawPufferParkaWaistUp(ctx, gx + gw * 0.50, gy + gh + 10, 1.15, pose);
    drawMarcusPortrait(ctx, gx + gw * 0.50, gy + gh - 324, 0.78, faceState, t, look, 'beanie');

    // Cold visible animated breath fog rising right off his mouth!
    drawBreathPlume(ctx, gx + gw * 0.50, gy + gh - 266, t, state === 'pleading_snow' ? 1.18 : 0.85, 0.3);
    ctx.restore();

    // Double-hung wooden window meeting rail + diagonal sheen + corner frost crystals
    ctx.fillStyle = '#cbd5e1';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.fillRect(gx, gy + gh * 0.44, gw, 16);
    ctx.strokeRect(gx, gy + gh * 0.44, gw, 16);
    // Piled exterior snow resting across bottom sash sill
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.moveTo(gx, gy + gh - 8);
    ctx.quadraticCurveTo(gx + gw * 0.25, gy + gh - 26, gx + gw * 0.52, gy + gh - 14);
    ctx.quadraticCurveTo(gx + gw * 0.80, gy + gh - 28, gx + gw, gy + gh - 8);
    ctx.lineTo(gx + gw, gy + gh);
    ctx.lineTo(gx, gy + gh);
    ctx.closePath();
    ctx.fill();
    drawCornerFrost(ctx, gx, gy, gw, gh);
    ctx.restore();
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 8;
    ctx.strokeRect(gx, gy, gw, gh);

    // Emerald relief badge cleanly tucked INSIDE upper-right wall space BELOW right HUD (y=462)!
    if (state === 'passed_relief') {
      ctx.save();
      ctx.fillStyle = 'rgba(6,44,32,0.95)';
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 3.5;
      ctx.shadowColor = '#22c55e';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.roundRect(536, 462, 224, 46, 11);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#86efac';
      ctx.font = '900 22px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('✓ "RIGHT KNEE"', 648, 486);
      ctx.restore();
    }
    drawFilmGrain(ctx, Math.floor(t * 24), 0.036);
    drawVignette(ctx, crimson ? 0.58 : 0.46, crimson);
  }

  // ============================================================================
  // SCENE 4: garage_mudroom_ots (#03, #08 MACRO KNOB, #09 shot1, #11 shot2, #16)
  // ============================================================================
  function drawGarageMudroomOTS(ctx, beat, clip, p, t) {
    const sp = (beat && beat.sceneProps) || {};
    const variant = sp.variant || 'ots_split';

    // #08: Tight dramatic macro insert matching "Your hand stops on the knob." (NO puppet reach!)
    if (variant === 'ots_hand_knob') {
      drawWoodGrainRect(ctx, 0, 0, W, H, '#252d3b', 'rgba(0,0,0,0.42)', 'rgba(251,191,36,0.06)', 28, true);
      // Door jamb right vertical crack leaking thin intense amber glow!
      ctx.fillStyle = '#11161f';
      ctx.fillRect(686, 0, W - 686, H);
      ctx.fillStyle = '#fde047';
      ctx.shadowColor = '#f59e0b';
      ctx.shadowBlur = 22;
      ctx.fillRect(674, 0, 12, H);
      ctx.shadowBlur = 0;
      // Right-stile brushed-nickel deadbolt thumbturn + heavy horizontal lever handle!
      const lx = 576, ly = 640;
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.roundRect(lx - 58, ly - 154, 116, 308, 18);
      ctx.fill();
      ctx.stroke();
      // Vertical deadbolt thumbturn knob above lever
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.arc(lx, ly - 88, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.roundRect(lx - 11, ly - 122, 22, 68, 8);
      ctx.fill();
      ctx.stroke();
      // Brushed-nickel curved lever handle
      const lg = ctx.createLinearGradient(lx - 160, ly + 42, lx, ly + 92);
      lg.addColorStop(0, '#f1f5f9');
      lg.addColorStop(0.55, '#94a3b8');
      lg.addColorStop(1, '#475569');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.roundRect(lx - 186, ly + 44, 212, 46, 18);
      ctx.fill();
      ctx.stroke();
      // Trembling human forearm + 5-finger sculpted hand stopping millimeters away!
      const trem = Math.sin(t * 28) * 2.2;
      ctx.save();
      ctx.translate(trem, 0);
      ctx.fillStyle = '#192538';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(0, 740);
      ctx.lineTo(298, 700);
      ctx.lineTo(318, 822);
      ctx.lineTo(0, 888);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawDetailedHand(ctx, 356, 746, 2.35, 84, '#d3a58c', false, -1);
      ctx.restore();
      drawFilmGrain(ctx, Math.floor(t * 24), 0.04);
      drawVignette(ctx, 0.50, false);
      return;
    }

    const isStandoff = variant === 'split_standoff';
    const splitPhase = sp.splitPhase || 0;

    // Unified room walls & ceiling with warm-LEFT / ice-RIGHT bounce light
    const wg = ctx.createLinearGradient(0, 0, W, 1140);
    wg.addColorStop(0, '#2a1a12');
    wg.addColorStop(0.50, '#181d26');
    wg.addColorStop(1, isStandoff && splitPhase === 1 ? '#290c15' : '#122436');
    ctx.fillStyle = wg;
    ctx.fillRect(0, 0, W, 1140);
    ctx.fillStyle = '#090c13';
    ctx.fillRect(0, 0, W, 316);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 316);
    ctx.lineTo(W, 316);
    ctx.stroke();
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.fillRect(0, 888, W, 14);
    drawWallHatching(ctx, 0, 316, W, 824, 0.18, 66);

    // Physical industrial pendant dome light + feathered cone with dust motes!
    ctx.fillStyle = '#1f2937';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.fillRect(444, 316, 48, 12);
    ctx.strokeRect(444, 316, 48, 12);
    ctx.beginPath();
    ctx.moveTo(468, 328);
    ctx.lineTo(468, 378);
    ctx.stroke();
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.moveTo(432, 408);
    ctx.lineTo(454, 376);
    ctx.lineTo(482, 376);
    ctx.lineTo(504, 408);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.shadowColor = '#facc15';
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(468, 408, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    const pg = ctx.createLinearGradient(468, 408, 468, 1140);
    pg.addColorStop(0, 'rgba(253,224,71,0.24)');
    pg.addColorStop(0.65, 'rgba(253,224,71,0.08)');
    pg.addColorStop(1, 'rgba(253,224,71,0)');
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.moveTo(434, 408);
    ctx.lineTo(502, 408);
    ctx.lineTo(790, 1140);
    ctx.lineTo(146, 1140);
    ctx.closePath();
    ctx.fill();

    drawPerspectiveFloor(ctx, 1140, 468, 520, isStandoff ? '#342014' : '#2a1c13', isStandoff ? '#251016' : '#16293d', 14);

    // Warm orange bounce corridor across floor from open garage door + cyan moonlight from right window!
    if (isStandoff) {
      const amberSpill = ctx.createLinearGradient(180, 1140, 520, 1520);
      amberSpill.addColorStop(0, 'rgba(251,191,36,0.44)');
      amberSpill.addColorStop(1, 'rgba(251,191,36,0)');
      ctx.fillStyle = amberSpill;
      ctx.beginPath();
      ctx.moveTo(74, 1140); ctx.lineTo(364, 1140); ctx.lineTo(590, 1520); ctx.lineTo(40, 1520); ctx.closePath(); ctx.fill();
      const blueSpill = ctx.createLinearGradient(710, 1140, 620, 1480);
      blueSpill.addColorStop(0, 'rgba(125,211,252,0.24)');
      blueSpill.addColorStop(1, 'rgba(125,211,252,0)');
      ctx.fillStyle = blueSpill;
      ctx.beginPath();
      ctx.moveTo(568, 1140); ctx.lineTo(858, 1140); ctx.lineTo(940, 1480); ctx.lineTo(520, 1480); ctx.closePath(); ctx.fill();
    }

    // LEFT: Tall garage mudroom door (swung open on #16 w/ REAL foreshortened door slab + parked sedan!)
    const ldx = 74, ldy = 452, ldw = 290, ldh = 688;
    ctx.fillStyle = '#18110c';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.fillRect(ldx - 16, ldy - 16, ldw + 32, ldh + 18);
    ctx.strokeRect(ldx - 16, ldy - 16, ldw + 32, ldh + 18);
    drawGarageInterior(ctx, ldx, ldy, ldw, ldh, { showCar: true, showCobweb: false, carShiftX: 0.42, carShiftY: 0.72, carScale: 0.88 });
    if (isStandoff) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(ldx, ldy, ldw, ldh);
      ctx.clip();
      drawQuiltedVestTorso(ctx, ldx + ldw * 0.62, ldy + ldh - 16, 0.88);
      drawMarcusPortrait(ctx, ldx + ldw * 0.62, ldy + ldh - 438, 0.54, 'caught_cold', t, getStalkerLook(), 'vest');
      ctx.restore();
      // CONTINUITY FIX: Swung-open foreshortened door leaf hinged cleanly inside LEFT jamb!
      ctx.fillStyle = '#242f3f';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(ldx, ldy);
      ctx.lineTo(ldx + 76, ldy + 22);
      ctx.lineTo(ldx + 76, ldy + ldh - 22);
      ctx.lineTo(ldx, ldy + ldh);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawElectronicKeypad(ctx, ldx + 52, ldy + 356, 0.56, true, 0.16);
    } else {
      drawWoodGrainRect(ctx, ldx, ldy, ldw, ldh, '#2d3748', 'rgba(0,0,0,0.42)', 'rgba(251,191,36,0.08)', 10, true);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5;
      ctx.strokeRect(ldx, ldy, ldw, ldh);
      // Lightly frosted amber glass window w/ parked car silhouette
      drawGarageInterior(ctx, ldx + 40, ldy + 42, ldw - 80, 184, { showCar: true, showCobweb: false, carShiftX: 0.48, carShiftY: 0.72, carScale: 0.90 });
      ctx.fillStyle = 'rgba(245,175,68,0.34)';
      ctx.fillRect(ldx + 40, ldy + 42, ldw - 80, 184);
      ctx.strokeRect(ldx + 40, ldy + 42, ldw - 80, 184);
      // ALWAYS on RIGHT stile matching #01, #10, #15!
      drawElectronicKeypad(ctx, ldx + ldw - 42, ldy + 344, 0.66, false, 0);
    }

    // RIGHT: Waist-high frosted winter kitchen window over solid paneled cabinet!
    const rdx = 568, rdy = 452, rdw = 290, rdh = 398;
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.fillRect(rdx - 16, rdy + rdh, rdw + 32, 290);
    ctx.strokeRect(rdx - 16, rdy + rdh, rdw + 32, 290);
    ctx.strokeStyle = 'rgba(0,0,0,0.46)';
    ctx.lineWidth = 4;
    ctx.strokeRect(rdx + 12, rdy + rdh + 36, rdw - 24, 204);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(rdx - 16, rdy - 16, rdw + 32, rdh + 18);
    ctx.strokeRect(rdx - 16, rdy - 16, rdw + 32, rdh + 18);
    ctx.save();
    ctx.beginPath();
    ctx.rect(rdx, rdy, rdw, rdh);
    ctx.clip();
    const rsky = ctx.createLinearGradient(rdx, rdy, rdx, rdy + rdh);
    rsky.addColorStop(0, '#07162a');
    rsky.addColorStop(1, '#1a3654');
    ctx.fillStyle = rsky;
    ctx.fillRect(rdx, rdy, rdw, rdh);
    drawSnowflakes(ctx, t, rdx, rdy, rdw, rdh, 32, 0.72, -32);
    drawPufferParkaWaistUp(ctx, rdx + rdw * 0.50, rdy + rdh + 8, 0.86, isStandoff ? 'flat_palm' : 'down');
    drawMarcusPortrait(ctx, rdx + rdw * 0.50, rdy + rdh - 246, 0.55, isStandoff ? 'caught_cold' : 'pleading', t, getStalkerLook(), 'beanie');
    if (isStandoff) {
      // Lifted window sash 4" gap with snow blowing in!
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(rdx, rdy + rdh - 78, rdw, 14);
      drawSnowflakes(ctx, t * 2.0, rdx, rdy + rdh - 64, rdw, 64, 14, 0.88, 45);
    }
    drawCornerFrost(ctx, rdx, rdy, rdw, rdh);
    ctx.restore();
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 6;
    ctx.strokeRect(rdx, rdy, rdw, rdh);

    // Tall foreground ADULT protagonist (LARGER than both Marcuses behind him!)
    const turn = variant === 'ots_step_window' ? 9 : Math.sin(t * 1.9) * 4;
    const sc = isStandoff ? 1.12 : 1.16;
    const px = variant === 'ots_step_window' ? 498 : 464;
    drawMudroomProtagonistOTS(ctx, px, 1344, sc, turn, variant === 'ots_step_window');
    drawFilmGrain(ctx, Math.floor(t * 24), 0.036);
    drawVignette(ctx, isStandoff ? 0.52 : 0.46, isStandoff && splitPhase === 1);
  }

  // ============================================================================
  // SCENE 5: garage_console_macro (#05 shot1, console_9hrs)
  // Weathered 3/4 LiftMaster-style diagnostic keypad w/ EMT steel conduit!
  // ============================================================================
  function drawGarageConsoleMacro(ctx, beat, clip, p, t) {
    // Scuffed garage mudroom drywall
    const wg = ctx.createLinearGradient(0, 0, W, H);
    wg.addColorStop(0, '#222b38');
    wg.addColorStop(1, '#0d121a');
    ctx.fillStyle = wg;
    ctx.fillRect(0, 0, W, H);
    drawWallHatching(ctx, 0, 0, W, H, 0.22, 92);

    // Galvanized EMT electrical conduit pipe heading straight up from console!
    ctx.fillStyle = '#64748b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.fillRect(468, 0, 32, 444);
    ctx.strokeRect(468, 0, 32, 444);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(474, 0, 8, 444);
    // Steel mounting clamp strap
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.roundRect(454, 290, 60, 22, 6);
    ctx.fill();
    ctx.stroke();

    // Sculpted chamfered toggle light switch plate on LEFT w/ shadow
    ctx.fillStyle = 'rgba(0,0,0,0.44)';
    ctx.beginPath();
    ctx.roundRect(108, 566, 86, 138, 10);
    ctx.fill();
    ctx.fillStyle = '#cbd5e1';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(98, 558, 86, 138, 10);
    ctx.fill();
    ctx.stroke();
    drawScrew(ctx, 141, 578, 5, 0.5);
    drawScrew(ctx, 141, 676, 5, 1.1);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(128, 608, 26, 40);
    ctx.strokeRect(128, 608, 26, 40);

    // Extruded 3/4 weathered plastic LiftMaster wall diagnostic console!
    const cx = 248, cy = 436, cw = 468, ch = 466;
    ctx.fillStyle = 'rgba(0,0,0,0.58)';
    ctx.beginPath();
    ctx.roundRect(cx + 24, cy + 20, cw, ch, 24);
    ctx.fill();
    // Side extruded bevel edge (shows real physical wall depth!)
    ctx.fillStyle = '#475569';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(cx + 12, cy + 8, cw, ch, 22);
    ctx.fill();
    ctx.stroke();
    const pg = ctx.createLinearGradient(cx, cy, cx + cw, cy + ch);
    pg.addColorStop(0, '#c2c8ce');
    pg.addColorStop(0.55, '#919ba8');
    pg.addColorStop(1, '#586475');
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.roundRect(cx, cy, cw, ch, 22);
    ctx.fill();
    ctx.stroke();
    drawScrew(ctx, cx + 26, cy + 26, 7, 0.2);
    drawScrew(ctx, cx + cw - 26, cy + 26, 7, 1.0);
    drawScrew(ctx, cx + 26, cy + ch - 26, 7, 0.6);
    drawScrew(ctx, cx + cw - 26, cy + ch - 26, 7, 1.4);

    // Ambient LCD emerald-amber glow bleeding onto surrounding molded plastic bezel!
    const lglow = ctx.createRadialGradient(cx + cw * 0.5, cy + 162, 40, cx + cw * 0.5, cy + 162, 260);
    lglow.addColorStop(0, 'rgba(74,222,128,0.22)');
    lglow.addColorStop(1, 'rgba(74,222,128,0)');
    ctx.fillStyle = lglow;
    ctx.fillRect(cx + 8, cy + 20, cw - 16, 300);

    // Recessed dark-emerald backlit LCD panel
    ctx.fillStyle = '#061a14';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(cx + 42, cy + 56, cw - 84, 198, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#4ade80';
    ctx.font = '900 32px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('BAY DOOR: CLOSED', cx + cw * 0.5, cy + 122);
    ctx.fillStyle = '#fef08a';
    ctx.font = '900 46px Consolas, monospace';
    ctx.fillText('9h 42m AGO', cx + cw * 0.5, cy + 188);

    // Glass-bezel red LOCK LED + small tactile secondary switches
    ctx.fillStyle = '#ef4444';
    ctx.shadowColor = '#ef4444';
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(cx + 82, cy + 306, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#0f172a';
    ctx.font = '900 21px Consolas, monospace';
    ctx.textAlign = 'left';
    ctx.fillText('LOCK ACTIVE', cx + 108, cy + 313);
    // Rubberized tactile LIGHT / LOCK side buttons
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(cx + 316, cy + 286, 50, 38, 6);
    ctx.roundRect(cx + 374, cy + 286, 50, 38, 6);
    ctx.fill();
    ctx.stroke();

    // Recessed molded rubber push-bar (tactile, NOT flat web button!)
    const bg2 = ctx.createLinearGradient(0, cy + 354, 0, cy + 432);
    bg2.addColorStop(0, '#e2e8f0');
    bg2.addColorStop(1, '#94a3b8');
    ctx.fillStyle = bg2;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(cx + 48, cy + 354, cw - 96, 78, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1e293b';
    ctx.font = '900 22px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('GARAGE  ·  HOLD', cx + cw * 0.5, cy + 400);

    if (p >= 0.36) {
      const pulse = 0.72 + 0.28 * Math.sin(t * 14);
      drawForensicBrackets(ctx, cx + 30, cy + 46, cw - 60, 220, '#ef4444', pulse);
      ctx.save();
      ctx.strokeStyle = '#ef4444';
      ctx.globalAlpha = pulse;
      ctx.lineWidth = 4.5;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(cx + cw - 30, cy + 266);
      ctx.lineTo(682, 902);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
    drawFilmGrain(ctx, Math.floor(t * 24), 0.042);
    drawVignette(ctx, 0.46, false);
  }

  // ============================================================================
  // SCENE 6: garage_snow_prints_macro (#12, untouched_snow_reveal)
  // High-angle POV peering over frosted exterior sill onto wind-rippled snowbank!
  // ============================================================================
  function drawGarageSnowPrintsMacro(ctx, beat, clip, p, t) {
    // Deep night winter sky + pine ridge
    const sky = ctx.createLinearGradient(0, 0, 0, 490);
    sky.addColorStop(0, '#040d1b');
    sky.addColorStop(1, '#122640');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, 490);
    ctx.fillStyle = '#07111f';
    for (const [tx, tw, th] of [[90, 120, 190], [260, 140, 230], [720, 130, 210], [880, 150, 250]]) {
      ctx.beginPath();
      ctx.moveTo(tx, 480 - th);
      ctx.lineTo(tx + tw * 0.5, 480);
      ctx.lineTo(tx - tw * 0.5, 480);
      ctx.closePath();
      ctx.fill();
    }

    // Receding wooden cedar backyard fence with snow caps!
    ctx.fillStyle = '#181414';
    ctx.fillRect(0, 444, W, 118);
    for (let fx = 0; fx < W; fx += 68) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(fx, 434);
      ctx.lineTo(fx, 562);
      ctx.stroke();
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.roundRect(fx - 2, 430, 68, 16, 6);
      ctx.fill();
    }

    // Sloped, wind-rippled deep snowbank right outside the kitchen window!
    const sg = ctx.createLinearGradient(0, 528, 0, 1020);
    sg.addColorStop(0, '#94b8d8');
    sg.addColorStop(0.35, '#cbd5e1');
    sg.addColorStop(0.75, '#7c9ec2');
    sg.addColorStop(1, '#314c6b');
    ctx.fillStyle = sg;
    ctx.fillRect(0, 528, W, H - 528);

    // Sculpted blue-shadowed wind-drift snow curves (makes surface depth unmistakable!)
    ctx.fillStyle = 'rgba(255,255,255,0.52)';
    ctx.beginPath();
    ctx.moveTo(0, 594); ctx.bezierCurveTo(220, 558, 490, 622, 820, 582); ctx.lineTo(W, 566); ctx.lineTo(W, 636); ctx.bezierCurveTo(720, 646, 360, 608, 0, 650); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(30,58,95,0.22)';
    ctx.beginPath();
    ctx.moveTo(0, 720); ctx.bezierCurveTo(280, 680, 580, 756, W, 690); ctx.lineTo(W, 742); ctx.bezierCurveTo(600, 796, 300, 724, 0, 768); ctx.closePath(); ctx.fill();
    // Fallen twigs sticking gently out of untouched side drifts (contrast against empty center!)
    ctx.strokeStyle = '#33241a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(148, 696); ctx.lineTo(188, 668); ctx.moveTo(170, 681); ctx.lineTo(174, 652);
    ctx.moveTo(762, 654); ctx.lineTo(808, 636); ctx.stroke();

    // SHARP warm amber rectangular kitchen window-light projection across pristine ZERO-footprint patch!
    ctx.save();
    const lpg = ctx.createLinearGradient(468, 610, 468, 940);
    lpg.addColorStop(0, 'rgba(254,240,138,0.46)');
    lpg.addColorStop(0.55, 'rgba(254,240,138,0.34)');
    lpg.addColorStop(1, 'rgba(254,240,138,0.08)');
    ctx.fillStyle = lpg;
    ctx.beginPath();
    ctx.moveTo(234, 618);
    ctx.lineTo(702, 618);
    ctx.lineTo(796, 944);
    ctx.lineTo(140, 944);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Foreground peeling exterior wooden windowsill + brick edge at bottom!
    ctx.fillStyle = '#33231d';
    ctx.fillRect(0, 944, W, 160);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    for (let bx = 0; bx < W; bx += 116) {
      ctx.strokeRect(bx, 954, 116, 46);
      ctx.strokeRect(bx - 58, 1000, 116, 46);
    }
    ctx.fillStyle = '#cbd5e1';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7;
    ctx.fillRect(0, 916, W, 38);
    ctx.strokeRect(0, 916, W, 38);
    drawSnowflakes(ctx, t, 0, 0, W, 1080, 74, 0.78, -46);
    drawCornerFrost(ctx, 0, 0, W, 916);

    if (p >= 0.44) {
      const pulse = 0.72 + 0.28 * Math.sin(t * 14);
      drawForensicBrackets(ctx, 206, 634, 524, 248, '#ef4444', pulse);
      ctx.save();
      ctx.strokeStyle = '#ef4444';
      ctx.globalAlpha = pulse;
      ctx.lineWidth = 4.5;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(730, 882);
      ctx.lineTo(714, 908);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
    drawFilmGrain(ctx, Math.floor(t * 24), 0.036);
    drawVignette(ctx, 0.44, false);
  }

  // ============================================================================
  // SCENE 7: garage_sash_pry_macro (#14, sash_push_open)
  // Full 3/4 vertical window channels, brass cam lock, sculpted gloved hands & mist!
  // ============================================================================
  function drawGarageSashPryMacro(ctx, beat, clip, p, t) {
    // Deep snowy winter night beyond pane
    ctx.fillStyle = '#071426';
    ctx.fillRect(0, 0, W, H);
    drawSnowflakes(ctx, t, 0, 0, W, H, 76, 0.80, -56);

    const liftU = easeInOutCubic(clamp((p - 0.06) / 0.46, 0, 1));
    const liftPx = Math.max(24, liftU * 168); // always clearly cracked open even at early beat sample!
    const sashBot = 860 - liftPx;

    // Vertical dark wooden left & right window casing channels (grounds the whole macro!)
    ctx.fillStyle = '#1f2937';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 8;
    ctx.fillRect(0, 0, 96, H);
    ctx.strokeRect(0, 0, 96, H);
    ctx.fillRect(852, 0, W - 852, H);
    ctx.strokeRect(852, 0, W - 852, H);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(96, 0, 26, H);
    ctx.fillRect(826, 0, 26, H);

    // Cold icy cyan vapor plumes pouring inward straight through the gap!
    if (liftPx > 14) {
      for (let i = 0; i < 6; i++) {
        const vx = 180 + i * 116 + Math.sin(t * 2.5 + i) * 28;
        const vg = ctx.createRadialGradient(vx, sashBot + liftPx * 0.55, 8, vx, sashBot + liftPx * 0.85, 118);
        vg.addColorStop(0, 'rgba(186,230,253,0.44)');
        vg.addColorStop(1, 'rgba(186,230,253,0)');
        ctx.fillStyle = vg;
        ctx.fillRect(vx - 120, sashBot - 10, 240, 220);
      }
      drawSnowflakes(ctx, t * 2.6, 122, sashBot, 704, liftPx + 140, 38, 0.90, 92);
    }

    // Exterior frosted blue puffer sleeves reaching UP from dark gap beneath rising sash!
    for (const fx of [296, 616]) {
      ctx.fillStyle = '#1a3454';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(fx - 52, 1020);
      ctx.lineTo(fx - 38, sashBot + 24);
      ctx.lineTo(fx + 38, sashBot + 24);
      ctx.lineTo(fx + 52, 1020);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Knitted dark-charcoal glove gripping UNDER the bottom wooden lip w/ 4 curled fingers + thumb!
      drawDetailedHand(ctx, fx, sashBot + 10, 1.88, 180, '#2a3342', true, fx < 460 ? -1 : 1);
    }

    // FIXED lower painted wooden windowsill
    ctx.fillStyle = '#cbd5e1';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 8;
    ctx.fillRect(0, 860, W, 62);
    ctx.strokeRect(0, 860, W, 62);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 922, W, H - 922);

    // Rising thick beveled double-hung wooden lower sash rail + glass pane!
    ctx.fillStyle = 'rgba(148,184,216,0.16)';
    ctx.fillRect(122, 0, 704, sashBot - 92);
    const sg = ctx.createLinearGradient(0, sashBot - 92, 0, sashBot);
    sg.addColorStop(0, '#f1f5f9');
    sg.addColorStop(0.65, '#cbd5e1');
    sg.addColorStop(1, '#94a3b8');
    ctx.fillStyle = sg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 8;
    ctx.fillRect(114, sashBot - 92, 720, 92);
    ctx.strokeRect(114, sashBot - 92, 720, 92);

    // Detailed metallic brass cam sash lock baseplate + screws + unlatched swinging lever!
    const bx = 474, by = sashBot - 92;
    ctx.fillStyle = '#ca8a04';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(bx - 56, by - 30, 112, 34, 8);
    ctx.fill();
    ctx.stroke();
    drawScrew(ctx, bx - 38, by - 13, 5, 0.3);
    drawScrew(ctx, bx + 38, by - 13, 5, 1.2);
    ctx.save();
    ctx.translate(bx, by - 22);
    ctx.rotate(-0.62); // swung clearly OPEN!
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.roundRect(-10, -48, 20, 52, 9);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    if (liftPx > 20) {
      const pulse = 0.72 + 0.28 * Math.sin(t * 14);
      drawForensicBrackets(ctx, 146, sashBot - 4, 656, Math.max(40, liftPx + 8), '#ef4444', pulse);
    }
    drawCornerFrost(ctx, 122, 220, 704, Math.max(120, sashBot - 312));
    drawFilmGrain(ctx, Math.floor(t * 24), 0.04);
    drawVignette(ctx, 0.52, true);
  }

  // ============================================================================
  // SCENE 8: garage_dilemma_backdrop (#17, SPLIT_X = 468, color-matched!)
  // ============================================================================
  function drawGarageDilemmaBackdrop(ctx, beat, clip, p, t) {
    const SPLIT_X = 468;
    // LEFT: Warm amber mudroom doorway + faint parked sedan silhouette!
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, SPLIT_X, H);
    ctx.clip();
    const lg = ctx.createLinearGradient(0, 0, SPLIT_X, H);
    lg.addColorStop(0, '#1e1006');
    lg.addColorStop(0.55, '#451f08');
    lg.addColorStop(1, '#120804');
    ctx.fillStyle = lg;
    ctx.fillRect(0, 0, SPLIT_X, H);
    drawGarageInterior(ctx, 108, 380, 260, 660, { showCar: true, showCobweb: true, carShiftX: 0.48, carShiftY: 0.72, carScale: 0.90 });
    ctx.fillStyle = 'rgba(18,8,4,0.52)';
    ctx.fillRect(0, 0, SPLIT_X, H);
    const ag = ctx.createRadialGradient(259, 680, 20, 259, 680, 380);
    ag.addColorStop(0, 'rgba(245,158,11,0.34)');
    ag.addColorStop(1, 'rgba(18,8,4,0.72)');
    ctx.fillStyle = ag;
    ctx.fillRect(0, 0, SPLIT_X, H);
    ctx.restore();

    // RIGHT: Icy frosted kitchen window + untouched snowbank + falling flakes!
    ctx.save();
    ctx.beginPath();
    ctx.rect(SPLIT_X, 0, W - SPLIT_X, H);
    ctx.clip();
    const rg = ctx.createLinearGradient(SPLIT_X, 0, W, H);
    rg.addColorStop(0, '#071424');
    rg.addColorStop(0.55, '#132d48');
    rg.addColorStop(1, '#08101c');
    ctx.fillStyle = rg;
    ctx.fillRect(SPLIT_X, 0, W - SPLIT_X, H);
    ctx.strokeStyle = 'rgba(186,230,253,0.28)';
    ctx.lineWidth = 4;
    ctx.strokeRect(558, 412, 244, 480);
    ctx.fillStyle = 'rgba(203,213,225,0.16)';
    ctx.beginPath();
    ctx.moveTo(SPLIT_X, 920);
    ctx.quadraticCurveTo(680, 880, W, 932);
    ctx.lineTo(W, H);
    ctx.lineTo(SPLIT_X, H);
    ctx.closePath();
    ctx.fill();
    drawSnowflakes(ctx, t, SPLIT_X, 0, W - SPLIT_X, H, 46, 0.56, -24);
    const cg = ctx.createRadialGradient(677, 680, 20, 677, 680, 420);
    cg.addColorStop(0, 'rgba(56,189,248,0.32)');
    cg.addColorStop(1, 'rgba(8,16,28,0.72)');
    ctx.fillStyle = cg;
    ctx.fillRect(SPLIT_X, 0, W - SPLIT_X, H);
    ctx.restore();

    const lineG = ctx.createLinearGradient(0, 260, 0, 1180);
    lineG.addColorStop(0, 'rgba(226,232,240,0)');
    lineG.addColorStop(0.22, 'rgba(226,232,240,0.44)');
    lineG.addColorStop(0.78, 'rgba(226,232,240,0.44)');
    lineG.addColorStop(1, 'rgba(226,232,240,0)');
    ctx.strokeStyle = lineG;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(SPLIT_X, 260);
    ctx.lineTo(SPLIT_X, 1180);
    ctx.stroke();
    drawVignette(ctx, 0.44, false);
  }

  const SCENE_MAP = {
    garage_mudroom_door: drawGarageMudroomDoor,
    garage_window_face: drawGarageWindowFace,
    garage_snow_window: drawGarageSnowWindow,
    garage_mudroom_ots: drawGarageMudroomOTS,
    garage_console_macro: drawGarageConsoleMacro,
    garage_snow_prints_macro: drawGarageSnowPrintsMacro,
    garage_sash_pry_macro: drawGarageSashPryMacro,
    garage_dilemma_backdrop: drawGarageDilemmaBackdrop,
  };

  function drawGarageScene(ctx, scene, beat, clip, p, t) {
    const fn = SCENE_MAP[scene];
    if (!fn) return false;
    fn(ctx, beat, clip, p, t);
    return true;
  }

  global.HorrorGarageScenes = { drawGarageScene };
})(window);
