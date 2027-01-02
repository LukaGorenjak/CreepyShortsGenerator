// ============================================================================
// BEHIND THE LATCH v9.0.0 — Pure 2D Animated Graphic-Novel Vector Scenes
//   FLOOR 19 (11:58 P.M.) — Liminal High-Rise Elevator Cold-Paradox Thriller
//   Round 2 Master Upgrade:
//   - Full-bleed brushed-steel cab walls on ALL macros (zero floating floor grid!)
//   - Grounded anatomical hands & wool trenchcoat sleeves extending off-frame
//   - Tailored stranger silhouette, real dress shoes/contact shadow, gritty OTS
//   - Detailed perspective concrete stairwell CCTV feed (zero green-box icon!)
//   - Protruding 3D cylindrical red STOP pull-knob + beveled 12-button COP
//   - True POV/OTS #13 missing-phone reflection vs foreground pale hand
//   - Architectural #15/#16 parting doors with grooved sill, corridor depth,
//     swirling blue-white mist, stationary right jamb COP, & 4-arg uncanny grin
// ============================================================================
(function (global) {
  'use strict';

  const W = 1080;
  const H = 1920;
  const INK = '#05080f';

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function easeOutCubic(u) { const c = clamp(u, 0, 1); return 1 - Math.pow(1 - c, 3); }
  function hash(n) {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
  }
  function getStalkerLook() {
    return (global.HorrorCharacters && global.HorrorCharacters.getStalkerLook)
      ? global.HorrorCharacters.getStalkerLook()
      : (global.__HORROR_STALKER_LOOK__ === 'classic' ? 'classic' : 'uncanny');
  }

  // ---- BRUSHED STAINLESS STEEL & ANISOTROPIC WALL TEXTURE ----
  function drawBrushedSteel(ctx, x, y, w, h, c0, c1, c2, vertical) {
    ctx.save();
    const g = vertical !== false
      ? ctx.createLinearGradient(x, y, x + w, y)
      : ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, c0 || '#141c28');
    g.addColorStop(0.42, c1 || '#2c384b');
    g.addColorStop(0.75, c2 || '#182230');
    g.addColorStop(1, '#0c1119');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    const lines = Math.min(110, Math.max(22, Math.floor((vertical !== false ? w : h) / 11)));
    for (let i = 0; i < lines; i++) {
      const r = hash(i * 13.7 + x * 0.05 + y * 0.03);
      ctx.strokeStyle = i % 3 === 0 ? 'rgba(219,234,254,0.065)' : 'rgba(2,6,14,0.18)';
      ctx.lineWidth = 0.9 + r * 1.5;
      ctx.beginPath();
      if (vertical !== false) {
        const lx = x + (i / lines) * w + (r - 0.5) * 5;
        ctx.moveTo(lx, y); ctx.lineTo(lx, y + h);
      } else {
        const ly = y + (i / lines) * h + (r - 0.5) * 5;
        ctx.moveTo(x, ly); ctx.lineTo(x + w, ly);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  // Full-bleed interior cab wall surround for macro inserts (NO floating floor grid!)
  function drawMacroWallBg(ctx, tint, t) {
    drawBrushedSteel(ctx, 0, 0, W, H, '#0c111a', '#1e2838', '#0a0f18', true);
    // Vertical recessed architectural wall panel seams
    for (const sx of [96, 856]) {
      ctx.fillStyle = '#05080d'; ctx.fillRect(sx - 3, 0, 6, H);
      ctx.fillStyle = 'rgba(186,230,253,0.07)'; ctx.fillRect(sx + 3, 0, 2, H);
    }
    // Narrow overhead fluorescent falloff cone (NO hard white tangent bar!)
    const cone = ctx.createRadialGradient(468, 220, 40, 468, 640, 760);
    if (tint === 'crimson') {
      cone.addColorStop(0, 'rgba(239,68,68,0.28)');
      cone.addColorStop(0.55, 'rgba(127,29,29,0.10)');
    } else if (tint === 'green') {
      cone.addColorStop(0, 'rgba(74,222,128,0.16)');
      cone.addColorStop(0.55, 'rgba(15,40,28,0.08)');
    } else {
      cone.addColorStop(0, 'rgba(186,230,253,0.19)');
      cone.addColorStop(0.55, 'rgba(71,85,105,0.08)');
    }
    cone.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = cone; ctx.fillRect(0, 0, W, H);
    drawHatch(ctx, 0, 0, W, H, 0.12, 64);
    // Faint horizontal brushed-brass cab chair rail far below hero prop
    ctx.fillStyle = 'rgba(161,128,56,0.24)'; ctx.fillRect(0, 1280, W, 16);
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 1296, W, 8);
    // Anisotropic diagonal sheen moving gently with breath/lift motion
    const shX = (Math.sin(t * 0.65) * 60);
    const ag = ctx.createLinearGradient(120 + shX, 200, 780 + shX, 1300);
    ag.addColorStop(0.0, 'rgba(255,255,255,0)');
    ag.addColorStop(0.45, 'rgba(219,234,254,0.055)');
    ag.addColorStop(0.55, 'rgba(255,255,255,0)');
    ctx.fillStyle = ag; ctx.fillRect(0, 0, W, H);
  }

  function drawHatch(ctx, x, y, w, h, alpha, count) {
    ctx.save();
    ctx.strokeStyle = `rgba(0,0,0,${alpha || 0.14})`;
    ctx.lineWidth = 1.2;
    const n = count || 42;
    for (let i = 0; i < n; i++) {
      const rx = x + hash(i * 4.3 + x * 0.02) * w;
      const ry = y + hash(i * 8.7 + y * 0.02) * h;
      const len = 22 + hash(i * 6.1) * 58;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - len * 0.16, ry + len); ctx.stroke();
    }
    ctx.restore();
  }

  function drawFilmGrain(ctx, seed, alpha, tint) {
    ctx.save();
    ctx.fillStyle = tint || `rgba(226,232,240,${alpha || 0.032})`;
    for (let i = 0; i < 180; i++) {
      const gx = hash(i * 19.3 + seed * 3.1) * W;
      const gy = hash(i * 31.7 + seed * 5.7) * H;
      ctx.fillRect(gx, gy, 1.4 + hash(i * 5.9) * 1.4, 1.4 + hash(i * 3.7) * 1.4);
    }
    ctx.restore();
  }

  function drawVignette(ctx, strength, tint) {
    const s = strength ?? 0.50;
    const vg = ctx.createRadialGradient(W * 0.44, H * 0.40, 200, W * 0.47, H * 0.48, 1180);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    if (tint === 'crimson') {
      vg.addColorStop(0.58, `rgba(42,6,12,${(s * 0.44).toFixed(3)})`);
      vg.addColorStop(1, `rgba(10,2,5,${s.toFixed(3)})`);
    } else {
      vg.addColorStop(0.60, `rgba(3,6,14,${(s * 0.42).toFixed(3)})`);
      vg.addColorStop(1, `rgba(1,3,8,${s.toFixed(3)})`);
    }
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  }

  // ---- 7-SEGMENT LED DIGITS ----
  const LED_MAP = {
    '0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc',
    '5': 'afgcd', '6': 'afedcg', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg'
  };
  function drawLedDigit(ctx, x, y, w, h, segs, col) {
    const th = Math.max(4, w * 0.19), mid = y + h * 0.5;
    ctx.save();
    ctx.fillStyle = col;
    ctx.shadowColor = col;
    ctx.shadowBlur = Math.min(20, w * 0.36);
    if (segs.includes('a')) ctx.fillRect(x + th * 0.55, y, w - th * 1.1, th);
    if (segs.includes('g')) ctx.fillRect(x + th * 0.55, mid - th * 0.5, w - th * 1.1, th);
    if (segs.includes('d')) ctx.fillRect(x + th * 0.55, y + h - th, w - th * 1.1, th);
    if (segs.includes('f')) ctx.fillRect(x, y + th * 0.55, th, h * 0.5 - th * 0.85);
    if (segs.includes('b')) ctx.fillRect(x + w - th, y + th * 0.55, th, h * 0.5 - th * 0.85);
    if (segs.includes('e')) ctx.fillRect(x, mid + th * 0.3, th, h * 0.5 - th * 0.85);
    if (segs.includes('c')) ctx.fillRect(x + w - th, mid + th * 0.3, th, h * 0.5 - th * 0.85);
    ctx.restore();
  }
  function drawLedNumber(ctx, cx, y, numStr, dw, dh, col) {
    const s = String(numStr);
    const gap = Math.round(dw * 0.30);
    const totalW = s.length * dw + Math.max(0, s.length - 1) * gap;
    let x = cx - totalW / 2;
    for (const ch of s) {
      drawLedDigit(ctx, x, y, dw, dh, LED_MAP[ch] || '', col);
      x += dw + gap;
    }
  }

  // ---- GROOVED METALLIC DOOR SILL TRACK & CAB FLOOR ----
  function drawCabFloor(ctx, yTop, vpX, vpY, tintLeft, tintRight, sillGap) {
    const h = H - yTop;
    const g = ctx.createLinearGradient(0, yTop, 0, H);
    g.addColorStop(0, '#141b26'); g.addColorStop(0.5, '#0b1018'); g.addColorStop(1, '#04060b');
    ctx.fillStyle = g; ctx.fillRect(0, yTop, W, h);

    ctx.save(); ctx.beginPath(); ctx.rect(0, yTop, W, h); ctx.clip();
    for (let i = 0; i <= 10; i++) {
      const botX = lerp(-180, W + 180, i / 10);
      const topX = lerp(vpX, botX, (yTop - vpY) / (H - vpY));
      ctx.strokeStyle = 'rgba(0,0,0,0.70)'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(topX, yTop); ctx.lineTo(botX, H); ctx.stroke();
      ctx.strokeStyle = i < 5 ? (tintLeft || 'rgba(148,163,184,0.08)') : (tintRight || 'rgba(248,113,113,0.05)');
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(topX + 4, yTop); ctx.lineTo(botX + 10, H); ctx.stroke();
    }
    for (let r = 0; r < 6; r++) {
      const ry = yTop + 44 + r * r * 36;
      if (ry > H) break;
      ctx.strokeStyle = 'rgba(0,0,0,0.52)'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(0, ry); ctx.lineTo(W, ry); ctx.stroke();
    }
    ctx.restore();

    // Grooved extruded aluminum door sill track!
    const sillG = ctx.createLinearGradient(0, yTop - 16, 0, yTop + 14);
    sillG.addColorStop(0, '#64748b'); sillG.addColorStop(0.5, '#334155'); sillG.addColorStop(1, '#0f172a');
    ctx.fillStyle = sillG; ctx.fillRect(0, yTop - 16, W, 30);
    for (const gy of [yTop - 8, yTop - 1, yTop + 6]) {
      ctx.fillStyle = '#04060b'; ctx.fillRect(0, gy, W, 3.2);
    }
    if (sillGap) {
      // Cold frosty rim reflection across central doorway sill
      const fg = ctx.createLinearGradient(vpX - sillGap, 0, vpX + sillGap, 0);
      fg.addColorStop(0, 'rgba(186,230,253,0)');
      fg.addColorStop(0.5, 'rgba(186,230,253,0.42)');
      fg.addColorStop(1, 'rgba(186,230,253,0)');
      ctx.fillStyle = fg; ctx.fillRect(vpX - sillGap, yTop - 16, sillGap * 2, 34);
    }
    ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.strokeRect(0, yTop - 16, W, 30);
  }

  // ---- PROTRUDING 3D CYLINDRICAL RED EMERGENCY STOP PULL-KNOB ----
  function drawStopPullKnob(ctx, cx, cy, r, hot) {
    ctx.save();
    // Glowing crimson halo
    const rg = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r * 2.5);
    rg.addColorStop(0, hot ? 'rgba(239,68,68,0.72)' : 'rgba(239,68,68,0.36)');
    rg.addColorStop(1, 'rgba(239,68,68,0)');
    ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(cx, cy, r * 2.5, 0, Math.PI * 2); ctx.fill();

    // Recessed brushed steel mounting collar + deep cast drop-shadow showing physical protrusion!
    ctx.fillStyle = 'rgba(0,0,0,0.62)';
    ctx.beginPath(); ctx.ellipse(cx + r * 0.22, cy + r * 0.34, r * 1.18, r * 1.08, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0f172a'; ctx.strokeStyle = '#64748b'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, r * 1.14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Protruding metallic shaft collar extruded slightly forward-upward
    ctx.fillStyle = '#450a0a'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(cx + 3, cy + 8, r * 0.92, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Octagonal beveled crimson pull-cap shifted forward (-2, -4)
    const capX = cx - 2, capY = cy - 4;
    const oct = (rad) => {
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
        const px = capX + Math.cos(a) * rad, py = capY + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    const cg = ctx.createRadialGradient(capX - r * 0.28, capY - r * 0.28, r * 0.08, capX, capY, r);
    cg.addColorStop(0, '#ff6b6b'); cg.addColorStop(0.55, hot ? '#ef2a2a' : '#dc2626'); cg.addColorStop(1, '#7f1d1d');
    oct(r * 0.96); ctx.fillStyle = cg; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
    oct(r * 0.78); ctx.strokeStyle = 'rgba(254,202,202,0.45)'; ctx.lineWidth = 2; ctx.stroke();

    // Crisp engraved pull arrows + label
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `900 ${Math.round(r * 0.30)}px sans-serif`;
    ctx.fillText('PULL', capX, capY - r * 0.22);
    ctx.font = `900 ${Math.round(r * 0.38)}px sans-serif`;
    ctx.fillText('STOP', capX, capY + r * 0.16);
    ctx.restore();
  }

  // ---- ANATOMICAL PROTAGONIST / STRANGER HANDS (ZERO severed stumps or ruler sleeves!) ----
  function drawArticulatedArmHand(ctx, mode, opts) {
    const o = opts || {};
    const isStranger = !!o.pale;
    const skin = isStranger ? '#9ca4aa' : (o.skin || '#c89e84');
    const skinHi = isStranger ? '#cdd4d9' : (o.skinHi || '#e8c9b4');
    const skinSh = isStranger ? '#565d63' : (o.skinSh || '#6e4a38');
    const sleeve = isStranger ? '#0d131d' : (o.sleeve || '#1c2638');
    const rim = o.rim || 'rgba(186,230,253,0.44)';

    const pg = (x0, y0, x1, y1) => {
      const g = ctx.createLinearGradient(x0, y0, x1, y1);
      g.addColorStop(0, skinHi); g.addColorStop(0.55, skin); g.addColorStop(1, skinSh);
      return g;
    };

    ctx.save();
    ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.lineCap = 'round';

    if (mode === 'reach_stop' || mode === 'hover_stop' || mode === 'pull_back') {
      // Natural curved bent wrist + tapered sleeve extending smoothly off LOWER-RIGHT frame!
      const pull = o.pull || 0;
      ctx.translate(pull * 1.1, pull * 0.55);
      // Curved bent dark jacket sleeve
      ctx.fillStyle = sleeve; ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(640, 620);
      ctx.bezierCurveTo(460, 440, 260, 250, 146, 152);
      ctx.lineTo(54, 240);
      ctx.bezierCurveTo(156, 360, 310, 560, 490, 760);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Sleeve fabric folds + dark cuff
      ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(118, 224); ctx.quadraticCurveTo(190, 310, 244, 340); ctx.stroke();
      ctx.fillStyle = '#0e1420'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.moveTo(158, 142); ctx.lineTo(48, 246); ctx.lineTo(36, 228); ctx.lineTo(144, 126); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Anatomical wrist bridge connecting cuff directly into dorsal palm
      ctx.fillStyle = pg(10, 100, 150, 220); ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(132, 146); ctx.lineTo(52, 222); ctx.lineTo(14, 168); ctx.lineTo(86, 102); ctx.closePath(); ctx.fill(); ctx.stroke();
      // 4 natural tapered fingers drawn behind palm
      const spread = mode === 'hover_stop' ? 1.0 : 0.72;
      const fingers = [
        { x: 26, y: 80, len: 74, w: 20, ang: -2.42 },
        { x: 14, y: 106, len: 78, w: 19, ang: -2.56 - 0.08 * spread },
        { x: 14, y: 132, len: 68, w: 18, ang: -2.72 - 0.14 * spread },
        { x: 24, y: 158, len: 52, w: 16, ang: -2.86 - 0.18 * spread },
      ];
      for (const f of fingers) {
        ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.ang);
        ctx.fillStyle = pg(0, -f.w * 0.5, f.len, f.w * 0.5); ctx.lineWidth = 3.4;
        ctx.beginPath(); ctx.roundRect(-12, -f.w * 0.5, f.len + 12, f.w, f.w * 0.5); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = 'rgba(72,44,32,0.42)'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(f.len * 0.45, -f.w * 0.25); ctx.lineTo(f.len * 0.45, f.w * 0.25); ctx.stroke();
        ctx.fillStyle = skinHi; ctx.strokeStyle = skinSh; ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.ellipse(f.len - 9, -1.5, 6.8, 4.0, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      // Curved thumb behind palm
      ctx.save(); ctx.translate(58, 76); ctx.rotate(-1.90);
      ctx.fillStyle = pg(0, -10, 62, 10); ctx.lineWidth = 3.6;
      ctx.beginPath(); ctx.roundRect(-12, -10, 74, 20, 10); ctx.fill(); ctx.stroke();
      ctx.restore();
      // Sculpted dorsal palm cleanly sealing knuckles
      ctx.fillStyle = pg(10, 26, 150, 210); ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(140, 148); ctx.bezierCurveTo(110, 86, 66, 56, 26, 66);
      ctx.bezierCurveTo(-2, 74, -4, 118, 12, 156);
      ctx.bezierCurveTo(30, 198, 48, 214, 72, 232);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Subtle tendon ridges & directional rim highlight
      ctx.strokeStyle = 'rgba(72,44,32,0.30)'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(76, 152); ctx.lineTo(28, 92); ctx.moveTo(86, 168); ctx.lineTo(22, 118); ctx.stroke();
      ctx.strokeStyle = rim; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(32, 66); ctx.quadraticCurveTo(86, 76, 148, 138); ctx.stroke();
    } else if (mode === 'press_dead_1') {
      // Pressing index finger onto dead button '1' — curved forearm exits LOWER-RIGHT below caption!
      const press = o.press || 0;
      ctx.translate(-press * 6, -press * 4);
      ctx.fillStyle = sleeve; ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(640, 560); ctx.bezierCurveTo(440, 390, 250, 210, 140, 120);
      ctx.lineTo(44, 216); ctx.bezierCurveTo(160, 350, 330, 540, 510, 740);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0e1420'; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.moveTo(154, 108); ctx.lineTo(36, 222); ctx.lineTo(24, 202); ctx.lineTo(138, 92); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Curled supporting fingers underneath
      ctx.fillStyle = skinSh; ctx.lineWidth = 3.4;
      for (const [fx, fy, fw, fh] of [[12, 72, 46, 22], [24, 96, 44, 20], [36, 120, 40, 18]]) {
        ctx.beginPath(); ctx.roundRect(fx, fy, fw, fh, 9); ctx.fill(); ctx.stroke();
      }
      // Extended pressing index finger
      ctx.fillStyle = pg(-42, -8, 62, 56); ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(58, 48); ctx.quadraticCurveTo(22, -4, -10, -14); ctx.quadraticCurveTo(-30, -12, -34, 8); ctx.quadraticCurveTo(-24, 22, -6, 16); ctx.quadraticCurveTo(12, 22, 34, 68); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = skinHi; ctx.strokeStyle = skinSh; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(-22, 4, 8, 4.8, -0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Dorsal palm sealing fingers + wrist
      ctx.fillStyle = pg(10, 18, 144, 206); ctx.lineWidth = 4.4;
      ctx.beginPath(); ctx.moveTo(146, 128); ctx.bezierCurveTo(116, 62, 74, 34, 32, 38); ctx.lineTo(8, 104); ctx.bezierCurveTo(26, 158, 52, 194, 78, 214); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = rim; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(-24, -4); ctx.quadraticCurveTo(4, -14, 48, 32); ctx.stroke();
    } else if (mode === 'stranger_hold_phone_left') {
      // Full pale grey stranger arm/trenchcoat sleeve coming ALL THE WAY from lower-left edge!
      // Curled fingertips visible wrapping RIGHT outer edge + sculpted thumb on lower-left bezel!
      ctx.fillStyle = '#0c121b'; ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(-580, 540);
      ctx.bezierCurveTo(-380, 320, -210, 146, -98, 26);
      ctx.lineTo(28, 128);
      ctx.bezierCurveTo(-76, 268, -230, 480, -400, 720);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Heavy wool trenchcoat cuff
      ctx.fillStyle = '#182130'; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.moveTo(-108, 18); ctx.lineTo(36, 134); ctx.lineTo(14, 160); ctx.lineTo(-132, 42); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Pale corpse-grey wrist + full curved palm cradling bottom-left corner of phone
      ctx.fillStyle = pg(-90, -20, 40, 128); ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(-94, 34);
      ctx.bezierCurveTo(-78, -28, -42, -52, -10, -44);
      ctx.lineTo(18, -14);
      ctx.bezierCurveTo(22, 42, 4, 96, -24, 128);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Subtle bruised knuckle creases
      ctx.strokeStyle = 'rgba(40,46,52,0.45)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-52, 16); ctx.quadraticCurveTo(-24, -6, 0, -2); ctx.stroke();
      // Curved pale thumb resting strictly on OUTER left bezel edge (zero screen text blocked!)
      ctx.fillStyle = pg(-28, -68, 24, 24); ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect(-24, -84, 32, 86, 15); ctx.fill(); ctx.stroke();
      ctx.fillStyle = skinHi; ctx.strokeStyle = skinSh; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(-8, -70, 7.5, 9.5, 0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = rim; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(-88, 22); ctx.quadraticCurveTo(-56, -34, -18, -44); ctx.stroke();
    }
    ctx.restore();
  }

  // ---- STRANGER TRENCHCOAT HEAD (Consistent gritty graphic-novel shading + 4-arg uncanny hook!) ----
  function drawStrangerHead(ctx, cx, cy, sc, opts) {
    const o = opts || {};
    const look = o.look || getStalkerLook();
    const t = o.t || 0;
    const mode = o.mode || 'grin'; // 'shadow_collar' | 'half_turn' | 'grin' | 'steel_refl'
    const isSteel = mode === 'steel_refl';

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(sc, sc);
    if (o.rotRad) ctx.rotate(o.rotRad);

    // Organic folded wool trenchcoat collar (filled closed, stroked OPEN bottom seam!)
    const collarCol = isSteel ? '#131b26' : '#0e141f';
    ctx.fillStyle = collarCol;
    ctx.beginPath();
    ctx.moveTo(-116, 184);
    ctx.bezierCurveTo(-120, 126, -110, 78, -94, 54);
    ctx.quadraticCurveTo(-80, 44, -60, 78);
    ctx.quadraticCurveTo(-28, 114, 0, 126);
    ctx.quadraticCurveTo(28, 114, 60, 78);
    ctx.quadraticCurveTo(80, 44, 94, 54);
    ctx.bezierCurveTo(110, 78, 120, 126, 116, 184);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(-116, 184);
    ctx.bezierCurveTo(-120, 126, -110, 78, -94, 54);
    ctx.quadraticCurveTo(-80, 44, -60, 78);
    ctx.quadraticCurveTo(-28, 114, 0, 126);
    ctx.quadraticCurveTo(28, 114, 60, 78);
    ctx.quadraticCurveTo(80, 44, 94, 54);
    ctx.bezierCurveTo(110, 78, 120, 126, 116, 184);
    ctx.stroke();
    // Subtle collar lapel folds
    ctx.strokeStyle = isSteel ? 'rgba(186,230,253,0.20)' : 'rgba(148,163,184,0.18)'; ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-90, 62); ctx.quadraticCurveTo(-64, 96, -24, 124);
    ctx.moveTo(90, 62); ctx.quadraticCurveTo(64, 96, 24, 124);
    ctx.stroke();

    // Uncanny toggle (verified 4-arg drawUncannyUnhumanHead signature!)
    if ((mode === 'grin' || isSteel) && look === 'uncanny' && global.HorrorCharacters && global.HorrorCharacters.drawUncannyUnhumanHead) {
      // Messy irregular tousled hair mass behind head (zero smooth swimming-cap dome!)
      ctx.fillStyle = '#070a10'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-88, -28); ctx.quadraticCurveTo(-98, -92, -62, -130); ctx.quadraticCurveTo(-22, -148, 8, -140);
      ctx.quadraticCurveTo(44, -148, 76, -120); ctx.quadraticCurveTo(98, -88, 90, -24);
      ctx.lineTo(78, 86); ctx.lineTo(-78, 86); ctx.closePath(); ctx.fill(); ctx.stroke();

      ctx.save();
      ctx.translate(0, 62);
      ctx.scale(0.68, 0.72);
      global.HorrorCharacters.drawUncannyUnhumanHead(
        ctx,
        { appearance: { hairStyle: 'shoulder', hairColor: '#0c121e' } },
        {},
        { t, isCardboard: false, macroFace: true, expressionOverride: 'grin', coatDark: '#1c2430' }
      );
      ctx.restore();

      // Clipped brushed-steel reflection glaze (ZERO rectangular box!)
      ctx.save();
      ctx.beginPath(); ctx.ellipse(0, -12, 74, 108, 0, 0, Math.PI * 2); ctx.clip();
      const vg = ctx.createLinearGradient(-74, -20, 74, 20);
      if (isSteel) {
        vg.addColorStop(0, 'rgba(186,230,253,0.18)');
        vg.addColorStop(0.52, 'rgba(30,41,59,0.28)');
        vg.addColorStop(1, 'rgba(10,14,22,0.52)');
      } else {
        vg.addColorStop(0, 'rgba(22,4,8,0.28)');
        vg.addColorStop(1, 'rgba(8,2,5,0.56)');
      }
      ctx.fillStyle = vg; ctx.fillRect(-80, -130, 160, 240);
      if (isSteel) {
        ctx.fillStyle = 'rgba(226,232,240,0.15)';
        ctx.beginPath(); ctx.moveTo(-18, -130); ctx.lineTo(32, -130); ctx.lineTo(-24, 120); ctx.lineTo(-68, 120); ctx.closePath(); ctx.fill();
      }
      ctx.restore();

      // Jagged tousled hair bangs breaking up forehead silhouette
      ctx.fillStyle = '#070a10';
      ctx.beginPath();
      ctx.moveTo(-80, -26); ctx.quadraticCurveTo(-88, -104, -50, -128);
      ctx.lineTo(-26, -118); ctx.lineTo(-8, -136); ctx.lineTo(18, -122);
      ctx.lineTo(44, -132); ctx.quadraticCurveTo(84, -104, 82, -26);
      ctx.quadraticCurveTo(60, -70, 38, -50); ctx.lineTo(24, -76);
      ctx.quadraticCurveTo(4, -54, -16, -74); ctx.lineTo(-34, -46);
      ctx.quadraticCurveTo(-56, -74, -80, -26); ctx.closePath(); ctx.fill();
      ctx.restore();
      return;
    }

    // Neck + heavily shaded graphic-novel face (consistent gritty anatomy with #14 — zero cartoon egg!)
    ctx.fillStyle = '#3c434d'; ctx.strokeStyle = INK; ctx.lineWidth = 3.8;
    ctx.beginPath(); ctx.moveTo(-28, 72); ctx.lineTo(-44, 152); ctx.lineTo(44, 152); ctx.lineTo(28, 72); ctx.closePath(); ctx.fill(); ctx.stroke();

    // Irregular messy hair mass
    ctx.fillStyle = '#06090f'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-84, -26); ctx.quadraticCurveTo(-96, -104, -54, -136);
    ctx.lineTo(-24, -128); ctx.lineTo(4, -144); ctx.lineTo(36, -130);
    ctx.quadraticCurveTo(86, -118, 86, -24); ctx.lineTo(74, 70); ctx.lineTo(-74, 70);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Sculpted gaunt face shape (jawline & cheekbones)
    const fg = ctx.createRadialGradient(-20, -22, 8, 0, 14, 134);
    fg.addColorStop(0, isSteel ? '#8b96a3' : '#9aa3ad');
    fg.addColorStop(0.55, isSteel ? '#454f5d' : '#4a5360');
    fg.addColorStop(1, '#12161f');
    ctx.fillStyle = fg; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-66, -34); ctx.lineTo(-68, 12); ctx.lineTo(-56, 62);
    ctx.quadraticCurveTo(-36, 98, 0, 114); ctx.quadraticCurveTo(36, 98, 56, 62);
    ctx.lineTo(68, 12); ctx.lineTo(66, -34);
    ctx.bezierCurveTo(60, -104, 28, -118, 0, -118);
    ctx.bezierCurveTo(-28, -118, -60, -104, -66, -34);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Moody chiaroscuro shadow & hollow cheekbone hatching
    ctx.save(); ctx.clip();
    if (mode === 'half_turn' || mode === 'shadow_collar') {
      const sh = ctx.createLinearGradient(0, -125, 0, 42);
      sh.addColorStop(0, 'rgba(2,4,9,0.95)'); sh.addColorStop(0.58, 'rgba(2,4,9,0.78)'); sh.addColorStop(1, 'rgba(2,4,9,0.12)');
      ctx.fillStyle = sh; ctx.fillRect(-80, -128, 160, 185);
      // Side rim shadow
      const sr = ctx.createLinearGradient(-70, 0, 74, 0);
      sr.addColorStop(0, 'rgba(0,0,0,0.45)'); sr.addColorStop(0.35, 'rgba(0,0,0,0)'); sr.addColorStop(1, 'rgba(0,0,0,0.82)');
      ctx.fillStyle = sr; ctx.fillRect(-75, -125, 150, 260);
    } else {
      const sr = ctx.createLinearGradient(-12, 0, 74, 0);
      sr.addColorStop(0, 'rgba(0,0,0,0)'); sr.addColorStop(1, 'rgba(4,6,12,0.74)');
      ctx.fillStyle = sr; ctx.fillRect(-16, -125, 96, 250);
    }
    // Cheekbone & brow crosshatching lines (matches #14 grit!)
    ctx.strokeStyle = 'rgba(0,0,0,0.42)'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath(); ctx.moveTo(-58 + i * 6, 26); ctx.lineTo(-48 + i * 6, 52); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(28 + i * 6, 26); ctx.lineTo(38 + i * 6, 52); ctx.stroke();
    }
    ctx.restore();

    // Eyes — shadowed eerie slits during buildup (NEVER blank white cartoon eyeballs!)
    if (mode !== 'shadow_collar') {
      for (const sd of [-1, 1]) {
        const ex = sd * 26, ey = -6;
        ctx.fillStyle = 'rgba(4,4,8,0.88)';
        ctx.beginPath(); ctx.ellipse(ex, ey + 2, 24, 15, 0, 0, Math.PI * 2); ctx.fill();
        if (mode === 'half_turn') {
          // Subtle pale catchlight beneath heavy shadow brow!
          ctx.fillStyle = '#9aa8b8';
          ctx.beginPath(); ctx.ellipse(ex, ey + 3, 9, 4.2, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#05080f';
          ctx.beginPath(); ctx.arc(ex, ey + 3, 3.0, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.fillStyle = '#dde4ec'; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.moveTo(ex - 18, ey + 2); ctx.quadraticCurveTo(ex, ey - 11, ex + 18, ey + 2); ctx.quadraticCurveTo(ex, ey + 9, ex - 18, ey + 2); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#6d9496'; ctx.beginPath(); ctx.arc(ex, ey + 1, 6.4, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#020617'; ctx.beginPath(); ctx.arc(ex, ey + 1, 2.1, 0, Math.PI * 2); ctx.fill();
        }
      }
    }

    // Crooked shadowed nose bridge + nostrils
    ctx.strokeStyle = 'rgba(10,14,22,0.75)'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(-2, -4); ctx.quadraticCurveTo(-7, 22, -2, 34); ctx.lineTo(8, 30); ctx.stroke();
    // Nasolabial crease
    ctx.strokeStyle = 'rgba(8,10,16,0.52)'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(-18, 36); ctx.quadraticCurveTo(-30, 52, -32, 66); ctx.moveTo(18, 36); ctx.quadraticCurveTo(30, 52, 32, 66); ctx.stroke();

    // Mouth — calm thin tight line during buildup vs classic jagged grin
    if (mode === 'grin' || isSteel) {
      ctx.fillStyle = '#140508'; ctx.strokeStyle = INK; ctx.lineWidth = 3.6;
      ctx.beginPath(); ctx.moveTo(-48, 56); ctx.bezierCurveTo(-22, 92, 22, 92, 48, 54); ctx.quadraticCurveTo(0, 68, -48, 56); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.save(); ctx.clip();
      ctx.fillStyle = '#d4ccb8'; ctx.fillRect(-42, 57, 84, 16);
      ctx.strokeStyle = '#0e0708'; ctx.lineWidth = 1.5;
      for (let tx = -32; tx <= 32; tx += 11) { ctx.beginPath(); ctx.moveTo(tx, 56); ctx.lineTo(tx + 1, 76); ctx.stroke(); }
      ctx.restore();
    } else {
      ctx.strokeStyle = '#11161f'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-20, 64); ctx.quadraticCurveTo(0, 68, 22, 62); ctx.stroke();
    }

    // Jagged tousled forehead bangs
    ctx.fillStyle = '#06090f';
    ctx.beginPath();
    ctx.moveTo(-78, -28); ctx.quadraticCurveTo(-84, -104, -46, -128);
    ctx.lineTo(-22, -118); ctx.lineTo(0, -134); ctx.lineTo(24, -120);
    ctx.quadraticCurveTo(68, -112, 78, -26);
    ctx.quadraticCurveTo(56, -70, 32, -48); ctx.lineTo(14, -76);
    ctx.quadraticCurveTo(-6, -50, -24, -74); ctx.lineTo(-44, -46);
    ctx.quadraticCurveTo(-62, -70, -78, -28); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  // ---- DETAILED GRITTY LOW-LIGHT PERSPECTIVE STAIRWELL CCTV PHOTO (Used on #08, #12, #13!) ----
  function drawStairwellPhoto(ctx, sx, sy, sw, sh, isZoom) {
    ctx.save();
    ctx.beginPath(); ctx.roundRect(sx, sy, sw, sh, 20); ctx.clip();
    // Dark green-cast concrete ceiling/walls perspective
    const bg = ctx.createLinearGradient(sx, sy, sx, sy + sh);
    bg.addColorStop(0, '#07140d'); bg.addColorStop(0.55, '#122b1e'); bg.addColorStop(1, '#050e0a');
    ctx.fillStyle = bg; ctx.fillRect(sx, sy, sw, sh);

    // Overhead green cage emergency lamp casting downward light cone!
    const lx = sx + sw * 0.5, ly = sy + 72;
    const cone = ctx.createRadialGradient(lx, ly + 10, 6, lx, ly + 170, 220);
    cone.addColorStop(0, 'rgba(134,239,172,0.42)');
    cone.addColorStop(0.45, 'rgba(34,197,94,0.16)');
    cone.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = cone; ctx.fillRect(sx, sy, sw, sh);

    // Left/Right concrete angled stairwell walls + horizontal cinderblock seams
    ctx.fillStyle = '#0e2218';
    ctx.beginPath(); ctx.moveTo(sx, sy + 52); ctx.lineTo(sx + 68, sy + 124); ctx.lineTo(sx + 68, sy + sh - 120); ctx.lineTo(sx, sy + sh - 78); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(sx + sw, sy + 52); ctx.lineTo(sx + sw - 68, sy + 124); ctx.lineTo(sx + sw - 68, sy + sh - 120); ctx.lineTo(sx + sw, sy + sh - 78); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.42)'; ctx.lineWidth = 1.6;
    for (let r = 0; r < 6; r++) {
      const yL = sy + 132 + r * 36;
      ctx.beginPath(); ctx.moveTo(sx, yL - 18); ctx.lineTo(sx + 68, yL); ctx.lineTo(sx + sw - 68, yL); ctx.lineTo(sx + sw, yL - 18); ctx.stroke();
    }

    // Receding concrete floor landing & lower stairwell steps
    ctx.fillStyle = '#0a1811';
    ctx.beginPath(); ctx.moveTo(sx, sy + sh - 78); ctx.lineTo(sx + 68, sy + sh - 120); ctx.lineTo(sx + sw - 68, sy + sh - 120); ctx.lineTo(sx + sw, sy + sh - 78); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(74,222,128,0.16)'; ctx.lineWidth = 1.5;
    for (let st = 0; st < 3; st++) {
      const ry = sy + sh - 114 + st * 14;
      ctx.beginPath(); ctx.moveTo(sx + 56 - st * 14, ry); ctx.lineTo(sx + sw - 56 + st * 14, ry); ctx.stroke();
    }

    // Heavy steel fire-exit doorframe + hinged steel door + wire-mesh glass window + panic push-bar!
    const dx = sx + 74, dy = sy + 128, dw = sw - 148, dh = sh - 246;
    ctx.fillStyle = '#050c08'; ctx.fillRect(dx - 8, dy - 6, dw + 16, dh + 10);
    const dg = ctx.createLinearGradient(dx, dy, dx + dw, dy + dh);
    dg.addColorStop(0, '#2e493a'); dg.addColorStop(0.5, '#1e3328'); dg.addColorStop(1, '#0e1d15');
    ctx.fillStyle = dg; ctx.strokeStyle = '#030a06'; ctx.lineWidth = 3.5;
    ctx.fillRect(dx, dy, dw, dh); ctx.strokeRect(dx, dy, dw, dh);
    // Steel side hinges
    ctx.fillStyle = '#47594e';
    for (const hy of [dy + 34, dy + dh * 0.5, dy + dh - 44]) ctx.fillRect(dx - 5, hy, 8, 22);
    // Wire-mesh reinforced glass window near top of door
    ctx.fillStyle = '#091810'; ctx.strokeStyle = '#06100a'; ctx.lineWidth = 2.5;
    ctx.fillRect(dx + dw * 0.25, dy + 24, dw * 0.50, 72); ctx.strokeRect(dx + dw * 0.25, dy + 24, dw * 0.50, 72);
    ctx.strokeStyle = 'rgba(134,239,172,0.22)'; ctx.lineWidth = 0.8;
    for (let gx = dx + dw * 0.25 + 10; gx < dx + dw * 0.75; gx += 12) {
      ctx.beginPath(); ctx.moveTo(gx, dy + 24); ctx.lineTo(gx, dy + 96); ctx.stroke();
    }
    // Metallic angled panic push-bar + cast shadow
    ctx.fillStyle = 'rgba(0,0,0,0.52)'; ctx.fillRect(dx + 12, dy + dh * 0.58 + 8, dw - 24, 14);
    ctx.fillStyle = '#9aa8a0'; ctx.fillRect(dx + 10, dy + dh * 0.58, dw - 20, 12);
    ctx.fillStyle = '#dbe7df'; ctx.fillRect(dx + 10, dy + dh * 0.58, dw - 20, 4);

    // Glowing overhead green EXIT sign housing
    ctx.fillStyle = '#14532d'; ctx.strokeStyle = '#052e16'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.roundRect(lx - 44, sy + 72, 88, 32, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ecfdf5'; ctx.font = '900 20px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('EXIT', lx, sy + 89);

    // Subtle analog CCTV scanlines & dust grain across photo
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    for (let ly2 = sy; ly2 < sy + sh; ly2 += 5) ctx.fillRect(sx, ly2, sw, 1.5);
    ctx.fillStyle = 'rgba(209,250,229,0.08)';
    for (let i = 0; i < 40; i++) ctx.fillRect(sx + hash(i * 9.1) * sw, sy + hash(i * 17.3) * sh, 2, 2);

    // Glass screen diagonal reflection sheen
    const gs = ctx.createLinearGradient(sx, sy, sx + sw, sy + sh * 0.7);
    gs.addColorStop(0.28, 'rgba(255,255,255,0)');
    gs.addColorStop(0.42, 'rgba(255,255,255,0.08)');
    gs.addColorStop(0.56, 'rgba(255,255,255,0)');
    ctx.fillStyle = gs; ctx.fillRect(sx, sy, sw, sh);

    // Top bar: fake "LIVE · FL 19" vs unmistakable static Photo Gallery header!
    ctx.fillStyle = 'rgba(2,6,14,0.90)'; ctx.fillRect(sx, sy, sw, 52);
    if (isZoom) {
      ctx.fillStyle = '#f87171'; ctx.font = '900 17px Consolas, monospace'; ctx.textAlign = 'left';
      ctx.fillText('◀  PHOTOS · IMG_412', sx + 16, sy + 27);
    } else {
      ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(sx + 26, sy + 26, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f8fafc'; ctx.font = '900 18px Consolas, monospace'; ctx.textAlign = 'left';
      ctx.fillText('LIVE · FL 19', sx + 44, sy + 27);
    }

    // Bottom timestamp bar (Clue 2 hero — static gallery bar, ZERO video || pause icon!)
    const ty = sy + sh - 92;
    ctx.fillStyle = isZoom ? 'rgba(69,10,10,0.96)' : 'rgba(2,6,14,0.92)';
    ctx.fillRect(sx, ty, sw, 92);
    if (isZoom) {
      // Static photo-roll scrubber line + warning red border around timestamp!
      ctx.fillStyle = 'rgba(248,113,113,0.35)'; ctx.fillRect(sx + 22, ty + 10, sw - 44, 5);
      ctx.fillStyle = '#ef4444'; ctx.fillRect(sx + 22, ty + 10, (sw - 44) * 0.24, 5);
      ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect(sx + 10, ty + 20, sw - 20, 64, 10); ctx.stroke();
      ctx.fillStyle = '#fecaca'; ctx.font = '900 28px Consolas, monospace'; ctx.textAlign = 'center';
      ctx.fillText('11:51 P.M.', sx + sw * 0.5, ty + 43);
      ctx.fillStyle = '#fca5a5'; ctx.font = '900 16px Consolas, monospace';
      ctx.fillText('STATIC PHOTO · 7 MIN AGO', sx + sw * 0.5, ty + 70);
    } else {
      ctx.fillStyle = '#86efac'; ctx.font = '900 26px Consolas, monospace'; ctx.textAlign = 'center';
      ctx.fillText('11:51 P.M.', sx + sw * 0.5, ty + 34);
      ctx.fillStyle = '#cbd5e1'; ctx.font = '900 17px Consolas, monospace';
      ctx.fillText('CAM · STAIRWELL B', sx + sw * 0.5, ty + 64);
    }
    ctx.restore();
  }

  // ---- SHARED RECESSED 12-BUTTON ELEVATOR PANEL (Used in #05, #11, AND #16 jamb continuity!) ----
  function drawButtonGrid12(ctx, px, py, pw, rBtn, rowGap, fontPx, showBraille) {
    const nums = ['11', '12', '9', '10', '7', '8', '5', '6', '3', '4', '1', '2'];
    for (let i = 0; i < nums.length; i++) {
      const col = i % 2, row = Math.floor(i / 2);
      const bx = px + pw * (col === 0 ? 0.31 : 0.69);
      const by = py + row * rowGap;
      // Metallic chamfered bezel recess + brushed button cap
      ctx.fillStyle = '#070b12'; ctx.strokeStyle = '#64748b'; ctx.lineWidth = Math.max(2, rBtn * 0.14);
      ctx.beginPath(); ctx.arc(bx, by, rBtn, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      const capG = ctx.createRadialGradient(bx - rBtn * 0.25, by - rBtn * 0.25, 1, bx, by, rBtn * 0.85);
      capG.addColorStop(0, '#334155'); capG.addColorStop(1, '#0f172a');
      ctx.fillStyle = capG; ctx.beginPath(); ctx.arc(bx, by, rBtn * 0.80, 0, Math.PI * 2); ctx.fill();
      if (fontPx > 0) {
        ctx.fillStyle = '#cbd5e1'; ctx.font = `900 ${fontPx}px Consolas, monospace`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(nums[i], bx, by + 1);
      }
      if (showBraille) {
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath(); ctx.arc(bx - rBtn - 12, by - 4, 2.2, 0, Math.PI * 2); ctx.arc(bx - rBtn - 12, by + 5, 2.2, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  // ============================================================================
  // SCENE 1: el_header_climb (#01s1, #01s2, #02, #11s2)
  // ============================================================================
  function drawHeaderClimb(ctx, beat, clip, p, t) {
    const sp = (beat && beat.sceneProps) || {};
    const state = sp.state || 'climb_12_14';
    const isArrived = state === 'arrived_19';
    const is16 = state === 'climb_16';
    const isClimb = state === 'climb_12_14';
    const flicker = is16 ? (Math.sin(t * 28) > -0.25 ? 0.92 : 0.35) : (isArrived ? 0.44 : 0.90);

    drawBrushedSteel(ctx, 0, 0, W, H, '#101722', '#263244', '#0b0f17', true);
    drawHatch(ctx, 0, 0, W, 1300, 0.12, 48);

    // Subtle overhead ambient glow cone (no stark white bar tangenting HUD!)
    const ov = ctx.createRadialGradient(468, 280, 30, 468, 600, 740);
    ov.addColorStop(0, `rgba(219,234,254,${(0.24 * flicker).toFixed(3)})`);
    ov.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = ov; ctx.fillRect(0, 0, W, 980);

    // Red-tinted danger spill when past max floors
    const rg = ctx.createRadialGradient(468, 668, 40, 468, 700, 620);
    rg.addColorStop(0, isArrived ? 'rgba(220,38,38,0.52)' : 'rgba(239,68,68,0.30)');
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg; ctx.fillRect(0, 380, W, 900);

    ctx.save();
    if (isClimb) {
      ctx.translate(468, 684); ctx.scale(1.14, 1.14); ctx.translate(-468, -684);
    } else if (is16) {
      ctx.translate(468, 660); ctx.scale(1.26, 1.26); ctx.translate(-468, -660);
    }
    ctx.fillStyle = '#0d121a'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.roundRect(108, 494, 720, 418, 22); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#a18038'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(126, 512, 684, 382, 16); ctx.stroke();
    ctx.fillStyle = '#04060a'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(228, 548, 480, 212, 14); ctx.fill(); ctx.stroke();

    let shown = sp.floor || '12';
    if (state === 'plaque_12_wide') shown = p > 0.72 ? '13' : '12';
    else if (isClimb) shown = sp.floor || '14';
    else if (is16) shown = p < 0.35 ? '15' : '16';
    else if (isArrived) shown = '19';

    const arrOn = Math.sin(t * 10) > -0.2 && !isArrived;
    ctx.fillStyle = arrOn ? '#facc15' : '#334155';
    ctx.beginPath(); ctx.moveTo(318, 608); ctx.lineTo(286, 658); ctx.lineTo(350, 658); ctx.closePath(); ctx.fill();
    ctx.fillRect(306, 656, 24, 34);
    drawLedNumber(ctx, 518, 578, shown, 74, 152, (shown === '12' ? '#fbbf24' : '#ff3b3b'));

    const plG = ctx.createLinearGradient(236, 790, 700, 868);
    plG.addColorStop(0, '#c8a248'); plG.addColorStop(0.5, '#f0d278'); plG.addColorStop(1, '#8c6922');
    ctx.fillStyle = plG; ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.roundRect(236, 790, 464, 78, 8); ctx.fill(); ctx.stroke();
    for (const [rx, ry] of [[254, 808], [682, 808], [254, 850], [682, 850]]) {
      ctx.fillStyle = '#3b2b0d'; ctx.beginPath(); ctx.arc(rx, ry, 5.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#181004'; ctx.font = '900 38px Consolas, monospace';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('MAX FLOORS: 12', 468, 830);
    ctx.restore();

    // Closed brushed-steel doors + motion streak
    const dy = 974;
    drawBrushedSteel(ctx, 64, dy, 404, 960, '#182130', '#314056', '#101722', true);
    drawBrushedSteel(ctx, 474, dy, 404, 960, '#101722', '#2b384d', '#182130', true);
    ctx.fillStyle = '#04060b'; ctx.fillRect(466, dy, 10, 960);
    ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.strokeRect(64, dy, 814, 960);
    if (!isArrived) {
      const streakY = dy + ((t * 760) % 960);
      const sg = ctx.createLinearGradient(0, streakY - 40, 0, streakY + 80);
      sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(219,234,254,0.12)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sg; ctx.fillRect(68, dy, 806, 940);
    }

    drawFilmGrain(ctx, Math.floor(t * 24), 0.032);
    drawVignette(ctx, isArrived ? 0.54 : 0.44, (isArrived || is16) ? 'crimson' : null);
  }

  // ============================================================================
  // SCENE 2: el_cab_wide (#03 — Foreshortened panel + grounded stranger facing corner!)
  // ============================================================================
  function drawCabWide(ctx, beat, clip, p, t) {
    const flicker = Math.sin(t * 17) > -0.7 ? 0.92 : 0.58;
    drawBrushedSteel(ctx, 0, 0, W, H, '#0f1622', '#1c2636', '#090d14', true);
    drawHatch(ctx, 0, 0, W, 1180, 0.14, 46);

    // Overhead fluorescent falloff (soft shadow falloff, zero white line touching HUD!)
    const ov = ctx.createRadialGradient(468, 320, 40, 468, 660, 680);
    ov.addColorStop(0, `rgba(219,234,254,${(0.24 * flicker).toFixed(3)})`);
    ov.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = ov; ctx.fillRect(0, 0, W, 1180);

    // Back steel panel wall + perspective side walls
    drawBrushedSteel(ctx, 164, 452, 608, 728, '#192232', '#2f3d52', '#121a26', true);
    ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.strokeRect(164, 452, 608, 728);
    ctx.fillStyle = '#101724';
    ctx.beginPath(); ctx.moveTo(0, 320); ctx.lineTo(164, 452); ctx.lineTo(164, 1180); ctx.lineTo(0, 1460); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W, 320); ctx.lineTo(772, 452); ctx.lineTo(772, 1180); ctx.lineTo(W, 1460); ctx.closePath(); ctx.fill(); ctx.stroke();

    // Brushed brass wrap-around handrail grounded along back & side walls
    ctx.fillStyle = '#b89138'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.fillRect(164, 868, 608, 22); ctx.strokeRect(164, 868, 608, 22);
    ctx.beginPath(); ctx.moveTo(0, 964); ctx.lineTo(164, 868); ctx.lineTo(164, 890); ctx.lineTo(0, 990); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W, 964); ctx.lineTo(772, 868); ctx.lineTo(772, 890); ctx.lineTo(W, 990); ctx.closePath(); ctx.fill(); ctx.stroke();

    // Foreshortened left-wall COP panel receding to vanishing point (468, 560)!
    const copG = ctx.createLinearGradient(14, 580, 126, 1080);
    copG.addColorStop(0, '#334155'); copG.addColorStop(1, '#141c28');
    ctx.fillStyle = copG; ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(14, 578); ctx.lineTo(122, 628); ctx.lineTo(122, 1068); ctx.lineTo(14, 1168); ctx.closePath(); ctx.fill(); ctx.stroke();
    for (let r = 0; r < 5; r++) {
      const yL = 640 + r * 62;
      ctx.fillStyle = '#090e16';
      ctx.beginPath(); ctx.ellipse(48, yL, 8, 12, 0.08, 0, Math.PI * 2); ctx.ellipse(86, yL + 16, 7, 10, 0.08, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#dc2626'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(68, 1018, 17, 26, 0.08, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    drawCabFloor(ctx, 1180, 468, 560, 'rgba(186,230,253,0.08)', 'rgba(248,113,113,0.05)');

    // Grounded corner stranger facing AWAY (tailored trenchcoat, waist belt, trousers, shoes & AO shadow!)
    const sx = 636, footY = 1236;
    ctx.fillStyle = 'rgba(0,0,0,0.72)';
    ctx.beginPath(); ctx.ellipse(sx, footY + 6, 94, 22, 0, 0, Math.PI * 2); ctx.fill();
    // Leather dress shoes planted flat on floor
    ctx.fillStyle = '#070a0f'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(sx - 56, footY - 18, 44, 24, 8); ctx.roundRect(sx + 12, footY - 18, 44, 24, 8); ctx.fill(); ctx.stroke();
    // Dark wool trousers
    ctx.fillStyle = '#111620';
    ctx.fillRect(sx - 50, footY - 210, 40, 198); ctx.strokeRect(sx - 50, footY - 210, 40, 198);
    ctx.fillRect(sx + 10, footY - 210, 40, 198); ctx.strokeRect(sx + 10, footY - 210, 40, 198);
    // Tailored belted trenchcoat (sloped shoulders, back vent seam, sleeves hanging rigid at sides!)
    const cg = ctx.createLinearGradient(sx - 98, footY - 520, sx + 98, footY - 150);
    cg.addColorStop(0, '#0f1622'); cg.addColorStop(0.55, '#1d2738'); cg.addColorStop(1, '#080c13');
    ctx.fillStyle = cg; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(sx - 38, footY - 522); ctx.lineTo(sx - 96, footY - 490);
    ctx.lineTo(sx - 110, footY - 300); ctx.lineTo(sx - 82, footY - 294);
    ctx.lineTo(sx - 86, footY - 144); ctx.lineTo(sx + 86, footY - 144);
    ctx.lineTo(sx + 82, footY - 294); ctx.lineTo(sx + 110, footY - 300);
    ctx.lineTo(sx + 96, footY - 490); ctx.lineTo(sx + 38, footY - 522);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Coat back-vent seam, waist belt & shoulder storm flap
    ctx.fillStyle = '#0a0e16'; ctx.fillRect(sx - 86, footY - 344, 172, 20); ctx.strokeRect(sx - 86, footY - 344, 172, 20);
    ctx.strokeStyle = 'rgba(0,0,0,0.60)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(sx, footY - 324); ctx.lineTo(sx, footY - 144); ctx.stroke();
    ctx.strokeStyle = 'rgba(219,234,254,0.28)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(sx - 92, footY - 488); ctx.quadraticCurveTo(sx, footY - 520, sx + 92, footY - 488); ctx.stroke();
    // Turned collar + irregular messy back of head pressed inches from steel seam
    ctx.fillStyle = '#090d14'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.ellipse(sx + 4, footY - 570, 48, 56, 0.08, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    drawFilmGrain(ctx, Math.floor(t * 24), 0.032);
    drawVignette(ctx, 0.50);
  }

  // ============================================================================
  // SCENE 3: el_intercom_grille (#04 full grille, #06 EXTREME dead LED macro, #10 full-frame tilt!)
  // ============================================================================
  function drawIntercomGrille(ctx, beat, clip, p, t) {
    const sp = (beat && beat.sceneProps) || {};
    const state = sp.state || 'dispatch_speaking';
    const isSpeaking = state === 'dispatch_speaking' || state === 'dispatch_frantic';
    const isFrantic = state === 'dispatch_frantic';
    const isDeadMacro = state === 'dead_led_macro';

    ctx.save();
    // #10 tilts the ENTIRE camera frame (walls, seams, glow & intercom together!)
    if (isFrantic) {
      ctx.translate(W * 0.5, H * 0.45);
      ctx.rotate(-0.085);
      ctx.scale(1.16, 1.16);
      ctx.translate(-W * 0.5, -H * 0.45);
    }

    // Full-bleed brushed-steel cab wall background (ZERO floating floor grid!)
    drawMacroWallBg(ctx, isFrantic ? 'crimson' : null, t);

    if (isDeadMacro) {
      // #06: EXTREME CLOSE-UP MACRO onto dark dead glass CALL LED socket!
      const gx = 92, gy = 480, gw = 752, gh = 420;
      const brassG = ctx.createLinearGradient(gx, gy, gx + gw, gy + gh);
      brassG.addColorStop(0, '#785e24'); brassG.addColorStop(0.5, '#c29f4e'); brassG.addColorStop(1, '#584112');
      ctx.fillStyle = brassG; ctx.strokeStyle = INK; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.roundRect(gx, gy, gw, gh, 26); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0c1018'; ctx.strokeStyle = '#3b2b0d'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.roundRect(gx + 34, gy + 34, gw - 68, gh - 68, 16); ctx.fill(); ctx.stroke();
      // Subtle top peek of perforated speaker slots linking back to #04
      for (let r = 0; r < 2; r++) {
        ctx.fillStyle = '#04060a'; ctx.beginPath(); ctx.roundRect(gx + 148, gy + 58 + r * 26, gw - 296, 12, 6); ctx.fill();
      }
      // Giant dead dark smoked-glass diode cavity (ZERO glow!)
      const lx = gx + 206, ly = gy + 242;
      ctx.fillStyle = '#1f2937'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(lx, ly, 74, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#05080d'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(lx, ly, 56, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Tiny dull slate curved reflection arc (shows unlit glass, never lit LED!)
      ctx.strokeStyle = 'rgba(148,163,184,0.22)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(lx, ly, 40, Math.PI * 1.15, Math.PI * 1.55); ctx.stroke();
      // Engraved steel plate reading CALL LED: DEAD
      ctx.fillStyle = '#e2e8f0'; ctx.font = '900 44px Consolas, monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText('CALL LED', lx + 104, ly - 24);
      ctx.fillStyle = '#ef4444'; ctx.font = '900 50px Consolas, monospace';
      ctx.fillText('UNLIT / OFF', lx + 104, ly + 28);
      ctx.restore();
      drawFilmGrain(ctx, Math.floor(t * 24), 0.036);
      drawVignette(ctx, 0.52);
      return;
    }

    // Standard full brass perforated intercom box (#04 & tilted #10)
    const gx = 178, gy = 456, gw = 580, gh = 488;
    const brassG = ctx.createLinearGradient(gx, gy, gx + gw, gy + gh);
    brassG.addColorStop(0, '#8a6c28'); brassG.addColorStop(0.48, '#d2b05a'); brassG.addColorStop(1, '#5d4414');
    ctx.fillStyle = brassG; ctx.strokeStyle = INK; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.roundRect(gx, gy, gw, gh, 26); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#0c1018'; ctx.strokeStyle = '#3b2b0d'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(gx + 32, gy + 32, gw - 64, gh - 64, 16); ctx.fill(); ctx.stroke();

    // Dense perforated honeycomb speaker mesh
    const spCx = gx + gw * 0.5, spCy = gy + 194;
    ctx.fillStyle = '#151b24'; ctx.beginPath(); ctx.arc(spCx, spCy, 134, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    for (let r = -5; r <= 5; r++) {
      for (let c = -5; c <= 5; c++) {
        const hx = spCx + c * 22 + (r % 2 === 0 ? 0 : 11);
        const hy = spCy + r * 20;
        if (Math.hypot(hx - spCx, hy - spCy) > 118) continue;
        ctx.fillStyle = '#03050a'; ctx.beginPath(); ctx.arc(hx, hy, 5.5, 0, Math.PI * 2); ctx.fill();
      }
    }

    if (isSpeaking) {
      for (let wi = 0; wi < 4; wi++) {
        const ph = (t * 2.8 + wi * 0.25) % 1.0;
        const rad = 54 + ph * 158;
        ctx.strokeStyle = isFrantic
          ? `rgba(248,113,113,${((1 - ph) * 0.85).toFixed(2)})`
          : `rgba(250,204,21,${((1 - ph) * 0.68).toFixed(2)})`;
        ctx.lineWidth = 5.5; ctx.beginPath(); ctx.arc(spCx, spCy, rad, 0, Math.PI * 2); ctx.stroke();
      }
    }

    // Dead dark unlit glass CALL LED bar below speaker mesh
    const ledY = gy + 382;
    ctx.fillStyle = '#11161f'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(gx + 76, ledY - 36, gw - 152, 72, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#05080d'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(gx + 138, ledY, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(148,163,184,0.22)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(gx + 138, ledY, 12, Math.PI * 1.15, Math.PI * 1.55); ctx.stroke();
    ctx.fillStyle = '#cbd5e1'; ctx.font = '900 30px Consolas, monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('CALL LED: OFF', gx + 180, ledY + 2);

    for (const [sx, sy] of [[gx + 22, gy + 22], [gx + gw - 22, gy + 22], [gx + 22, gy + gh - 22], [gx + gw - 22, gy + gh - 22]]) {
      ctx.fillStyle = '#785a1c'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(sx, sy, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(sx - 5, sy - 3); ctx.lineTo(sx + 5, sy + 3); ctx.stroke();
    }
    ctx.restore();

    drawFilmGrain(ctx, Math.floor(t * 24), 0.032);
    drawVignette(ctx, isFrantic ? 0.56 : 0.46, isFrantic ? 'crimson' : null);
  }

  // ============================================================================
  // SCENE 4: el_panel_macro (#05s1 reach_stop, #05s2 dead_buttons, #11 hand_pull_back)
  // ============================================================================
  function drawPanelMacro(ctx, beat, clip, p, t) {
    const sp = (beat && beat.sceneProps) || {};
    const state = sp.state || 'dead_buttons';
    const isReach = state === 'reach_stop_first';
    const isPullBack = state === 'hand_pull_back';
    const isCallZoom = state === 'call_led_dead_zoom';

    // Full-bleed brushed-steel wall background (ZERO floating floor grid!)
    drawMacroWallBg(ctx, (isReach || isPullBack) ? 'crimson' : null, t);

    ctx.save();
    if (isPullBack) {
      // #11: Angled close-up focused on protruding red STOP pull-knob as hand withdraws!
      ctx.translate(468, 720); ctx.scale(1.36, 1.36); ctx.rotate(0.035); ctx.translate(-560, -880);
    } else if (isCallZoom) {
      ctx.translate(468, 720); ctx.scale(1.22, 1.22); ctx.translate(-400, -880);
    }

    const px = 186, py = 408, pw = 564, ph = 602;
    drawBrushedSteel(ctx, px, py, pw, ph, '#273244', '#52627a', '#1b2432', true);
    ctx.strokeStyle = INK; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 22); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(px + 14, py + 14, pw - 28, ph - 28, 14); ctx.stroke();

    ctx.fillStyle = '#0d121a'; ctx.fillRect(px + 54, py + 28, pw - 108, 48); ctx.strokeRect(px + 54, py + 28, pw - 108, 48);
    ctx.fillStyle = '#cbd5e1'; ctx.font = '900 26px Consolas, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('CAB 2 · MAX 12', px + pw * 0.5, py + 53);

    // Recessed beveled 12-button grid + braille dots
    drawButtonGrid12(ctx, px, py + 122, pw, 22, 54, 21, true);

    // Mini utility keys (DOOR OPEN / CLOSE / ALARM)
    const uy = py + 432;
    for (const [ux, lbl] of [[px + 114, '◀|▶'], [px + 206, '▶|◀'], [px + 306, 'BELL']]) {
      ctx.fillStyle = '#151c28'; ctx.strokeStyle = '#475569'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.roundRect(ux - 38, uy - 16, 76, 32, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#94a3b8'; ctx.font = '900 14px Consolas, monospace'; ctx.textAlign = 'center';
      ctx.fillText(lbl, ux, uy + 1);
    }

    // Emergency CALL button + dead unlit dark glass diode
    const cyCall = py + 514;
    ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#475569'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(px + 60, cyCall - 30, 224, 60, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#cbd5e1'; ctx.font = '900 26px Consolas, monospace';
    ctx.fillText('CALL', px + 150, cyCall + 2);
    ctx.fillStyle = '#05080d'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(px + 242, cyCall, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Protruding 3D octagonal crimson STOP pull-knob!
    const sxStop = px + 408, syStop = py + 506;
    drawStopPullKnob(ctx, sxStop, syStop, 48, isReach || isPullBack);

    // Anatomically grounded arm/sleeve extending strictly off LOWER-RIGHT frame!
    if (isReach) {
      const surge = easeOutCubic(clamp(p, 0, 1)) * 28;
      ctx.save(); ctx.translate(sxStop + 84 - surge, syStop + 26 - surge * 0.3); ctx.scale(0.84, 0.84);
      drawArticulatedArmHand(ctx, 'reach_stop', { rim: 'rgba(248,113,113,0.72)' });
      ctx.restore();
    } else if (state === 'dead_buttons') {
      const press = Math.sin(clamp(p / 0.55, 0, 1) * Math.PI);
      ctx.save(); ctx.translate(px + 216, py + 412); ctx.scale(0.80, 0.80);
      drawArticulatedArmHand(ctx, 'press_dead_1', { press, rim: 'rgba(186,230,253,0.52)' });
      ctx.restore();
    } else if (isPullBack) {
      const pull = easeOutCubic(clamp(p / 0.85, 0, 1)) * 120;
      ctx.save(); ctx.translate(sxStop + 64, syStop + 18); ctx.scale(0.80, 0.80);
      drawArticulatedArmHand(ctx, 'pull_back', { pull, rim: 'rgba(248,113,113,0.48)' });
      ctx.restore();
    }
    ctx.restore();

    drawFilmGrain(ctx, Math.floor(t * 24), 0.032);
    drawVignette(ctx, 0.48, (isReach || isPullBack) ? 'crimson' : null);
  }

  // ============================================================================
  // SCENE 5: el_passenger_ots (#07 & #09 TRUE Over-The-Shoulder dread framing!)
  // ============================================================================
  function drawPassengerOTS(ctx, beat, clip, p, t) {
    const sp = (beat && beat.sceneProps) || {};
    const isPoint = sp.state === 'pointing_door';

    drawBrushedSteel(ctx, 0, 0, W, H, '#0f1622', '#202b3c', '#090d15', true);
    drawHatch(ctx, 0, 0, W, 1320, 0.14, 46);
    // Soft overhead pool (no white horizontal bar tangenting HUD!)
    const ov = ctx.createRadialGradient(540, 320, 30, 540, 620, 680);
    ov.addColorStop(0, 'rgba(186,230,253,0.20)'); ov.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = ov; ctx.fillRect(0, 0, W, 1180);
    // Brass handrail behind stranger
    ctx.fillStyle = '#9c7c34'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.fillRect(0, 888, W, 22); ctx.strokeRect(0, 888, W, 22);

    // Stranger positioned off-center RIGHT inside cramped cab with tailored sloped wool trenchcoat!
    const sx = isPoint ? 524 : 566;
    const coatG = ctx.createLinearGradient(sx - 230, 720, sx + 230, 1500);
    coatG.addColorStop(0, '#0c121d'); coatG.addColorStop(0.50, '#1a2436'); coatG.addColorStop(1, '#06090f');
    ctx.fillStyle = coatG; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(sx - 244, 1680); ctx.lineTo(sx - 224, 960);
    ctx.quadraticCurveTo(sx - 208, 792, sx - 82, 742);
    ctx.lineTo(sx + 82, 742);
    ctx.quadraticCurveTo(sx + 208, 792, sx + 224, 960);
    ctx.lineTo(sx + 244, 1680); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Tailored lapel V & chest seam creases + crosshatch
    ctx.strokeStyle = 'rgba(0,0,0,0.65)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(sx - 78, 746); ctx.lineTo(sx - 6, 980); ctx.moveTo(sx + 78, 746); ctx.lineTo(sx + 6, 980); ctx.lineTo(sx, 1620); ctx.stroke();
    drawHatch(ctx, sx - 180, 800, 360, 480, 0.20, 34);

    // Shadowed gritty face (matches #14 style — ZERO blank white cartoon eyes!)
    drawStrangerHead(ctx, sx, 628, 1.38, { mode: 'half_turn', t, rotRad: isPoint ? 0.08 : -0.06 });

    // Connected shoulder -> bent elbow -> draped forearm sleeve -> gloved pointing hand (#09)
    if (isPoint) {
      ctx.save();
      ctx.fillStyle = '#151e2e'; ctx.strokeStyle = INK; ctx.lineWidth = 5.5; ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(sx + 132, 822); ctx.quadraticCurveTo(sx + 204, 868, sx + 236, 922);
      ctx.lineTo(sx + 208, 978); ctx.quadraticCurveTo(sx + 148, 944, sx + 124, 902);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Forearm angled upward-right toward split steel door jamb
      ctx.fillStyle = '#1b2638';
      ctx.beginPath(); ctx.moveTo(sx + 206, 916); ctx.lineTo(808, 774); ctx.lineTo(828, 832); ctx.lineTo(sx + 224, 976); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Gloved hand & pointing finger
      ctx.fillStyle = '#0e141f';
      ctx.beginPath(); ctx.roundRect(804, 766, 62, 58, 16); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(852, 772, 62, 18, 9); ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    // TRUE OTS foreground dark blurred protagonist shoulder + hair edge framing lower-LEFT corner!
    ctx.save();
    ctx.fillStyle = '#05080f';
    ctx.beginPath(); ctx.moveTo(-40, H); ctx.lineTo(-40, 880); ctx.bezierCurveTo(60, 880, 190, 960, 240, 1260); ctx.lineTo(290, H); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.ellipse(90, 800, 110, 140, -0.18, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(186,230,253,0.18)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(156, 700); ctx.bezierCurveTo(212, 820, 180, 940, 224, 1080); ctx.stroke();
    ctx.restore();

    drawFilmGrain(ctx, Math.floor(t * 24), 0.036);
    drawVignette(ctx, 0.54);
  }

  // ============================================================================
  // SCENE 6: el_phone_clue (#08 angled mid-shot, #12 macro gallery, #13s1 tighter timestamp)
  // ============================================================================
  function drawPhoneClue(ctx, beat, clip, p, t) {
    const sp = (beat && beat.sceneProps) || {};
    const isTight = sp.state === 'paused_photo_closeup';
    const isZoom = sp.state === 'frozen_timestamp_zoom' || isTight;

    drawMacroWallBg(ctx, isZoom ? 'crimson' : 'green', t);

    ctx.save();
    ctx.translate(isTight ? 468 : 494, isTight ? 726 : (isZoom ? 746 : 708));
    ctx.rotate(isZoom ? 0.0 : 0.055);
    const sc = isTight ? 1.24 : (isZoom ? 1.08 : 0.96);
    ctx.scale(sc, sc);
    const pw = 336, ph = 564;
    const px = -pw / 2, py = -ph / 2;

    ctx.shadowColor = isZoom ? 'rgba(239,68,68,0.46)' : 'rgba(34,197,94,0.42)';
    ctx.shadowBlur = 32;
    ctx.fillStyle = '#0f172a'; ctx.strokeStyle = isZoom ? '#ef4444' : '#475569'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 36); ctx.fill();
    ctx.shadowBlur = 0; ctx.stroke();

    // Detailed gritty perspective concrete stairwell photo (ZERO flat green rectangle!)
    drawStairwellPhoto(ctx, px + 14, py + 16, pw - 28, ph - 32, isZoom);

    // FULL pale stranger arm & dark wool trenchcoat sleeve coming from lower-left off-frame!
    ctx.save(); ctx.translate(px + 2, py + ph - 120); ctx.scale(0.90, 0.90);
    drawArticulatedArmHand(ctx, 'stranger_hold_phone_left', {
      pale: true, rim: isZoom ? 'rgba(248,113,113,0.45)' : 'rgba(74,222,128,0.45)'
    });
    ctx.restore();
    ctx.restore();

    drawFilmGrain(ctx, Math.floor(t * 24), 0.036);
    drawVignette(ctx, isZoom ? 0.54 : 0.46, isZoom ? 'crimson' : null);
  }

  // ============================================================================
  // SCENE 7: el_door_reflection (#13 TRUE POV phone-vs-empty-reflection!, #14 steel grin!)
  // ============================================================================
  function drawDoorReflection(ctx, beat, clip, p, t) {
    const sp = (beat && beat.sceneProps) || {};
    const isGrin = sp.state === 'reflection_grin_climax';

    // Polished brushed-steel elevator doors with crisp vertical seam & diagonal sheen
    drawBrushedSteel(ctx, 0, 0, W, H, '#172233', '#364860', '#0e1520', true);
    drawHatch(ctx, 0, 0, W, H, 0.08, 40);
    ctx.fillStyle = '#04060b'; ctx.fillRect(464, 300, 9, H - 300);

    // Restrained crimson emergency rim wash on #14 (keeps metallic steel texture visible!)
    if (isGrin) {
      const rg = ctx.createRadialGradient(488, 660, 60, 488, 700, 640);
      rg.addColorStop(0, 'rgba(220,38,38,0.38)');
      rg.addColorStop(0.55, 'rgba(127,29,29,0.18)');
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
    }

    // Protagonist silhouette slightly lower-left in steel reflection
    ctx.save(); ctx.globalAlpha = 0.62;
    ctx.fillStyle = '#0d1420';
    ctx.beginPath(); ctx.ellipse(276, 868, 76, 94, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(118, 1600); ctx.bezierCurveTo(126, 1020, 186, 956, 276, 956); ctx.bezierCurveTo(366, 956, 426, 1020, 434, 1600); ctx.closePath(); ctx.fill();
    ctx.restore();

    // Reflected STRANGER behind you — BOTH empty trenchcoat arms hanging straight down (NO PHONE!)
    ctx.save(); ctx.globalAlpha = isGrin ? 0.86 : 0.78;
    const sx = isGrin ? 500 : 548, sy = isGrin ? 658 : 706, sc = isGrin ? 1.48 : 1.08;
    ctx.fillStyle = '#0c121d';
    ctx.beginPath();
    ctx.moveTo(sx - 180 * sc * 0.82, 1600);
    ctx.lineTo(sx - 166 * sc * 0.82, sy + 132 * sc);
    ctx.quadraticCurveTo(sx - 116 * sc * 0.82, sy + 88, sx - 38 * sc * 0.8, sy + 84);
    ctx.lineTo(sx + 38 * sc * 0.8, sy + 84);
    ctx.quadraticCurveTo(sx + 116 * sc * 0.82, sy + 88, sx + 166 * sc * 0.82, sy + 132 * sc);
    ctx.lineTo(sx + 180 * sc * 0.82, 1600);
    ctx.closePath(); ctx.fill();
    drawStrangerHead(ctx, sx, sy, sc, { mode: isGrin ? 'steel_refl' : 'half_turn', t });
    ctx.restore();

    // Diagonal cool-silver brushed-steel reflection sheen OVER both reflections
    const diag = ctx.createLinearGradient(0, 420, W, 1180);
    diag.addColorStop(0.18, 'rgba(219,234,254,0)');
    diag.addColorStop(0.42, 'rgba(226,232,240,0.18)');
    diag.addColorStop(0.56, 'rgba(219,234,254,0)');
    ctx.fillStyle = diag; ctx.fillRect(0, 320, W, 1380);
    for (let i = 0; i < 48; i++) {
      const rx = hash(i * 11.7) * W;
      ctx.strokeStyle = 'rgba(226,232,240,0.08)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(rx, 360); ctx.lineTo(rx, 1600); ctx.stroke();
    }

    // #13 TRUE POV COMPARISON: REAL glowing phone held in lower-LEFT foreground by pale hand!
    // Proves in 0.2s: phone is right in front of you, ZERO phone in his steel reflection!
    if (!isGrin) {
      ctx.save();
      ctx.translate(154, 1080); ctx.rotate(0.14); ctx.scale(0.54, 0.54);
      ctx.shadowColor = 'rgba(34,197,94,0.52)'; ctx.shadowBlur = 24;
      ctx.fillStyle = '#0f172a'; ctx.strokeStyle = '#64748b'; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.roundRect(-168, -282, 336, 564, 36); ctx.fill(); ctx.shadowBlur = 0; ctx.stroke();
      drawStairwellPhoto(ctx, -154, -266, 308, 532, false);
      ctx.save(); ctx.translate(-166, 160);
      drawArticulatedArmHand(ctx, 'stranger_hold_phone_left', { pale: true, rim: 'rgba(74,222,128,0.5)' });
      ctx.restore();
      ctx.restore();

      // Clean diegetic badge inside safe zone confirming empty hands
      ctx.save();
      ctx.fillStyle = 'rgba(69,10,10,0.92)'; ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.roundRect(496, 466, 260, 48, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fecaca'; ctx.font = '900 22px Consolas, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('NO PHONE IN STEEL', 626, 491);
      ctx.restore();
    }

    drawFilmGrain(ctx, Math.floor(t * 26), 0.044);
    drawVignette(ctx, isGrin ? 0.52 : 0.48, isGrin ? 'crimson' : null);
  }

  // ============================================================================
  // SCENE 8: el_doors_parting_standoff (#15 parting fog void! #16 architectural jamb standoff!)
  // ============================================================================
  function drawDoorsPartingStandoff(ctx, beat, clip, p, t) {
    const sp = (beat && beat.sceneProps) || {};
    const isCrack = sp.state === 'crack_fog_macro';
    const gapHalf = isCrack ? (54 + easeOutCubic(p) * 48) : (104 + Math.sin(t * 1.4) * 5);

    drawBrushedSteel(ctx, 0, 0, W, H, '#121822', '#202b3c', '#0b0f17', true);
    // Soft overhead ambient pool (no tangent white line!)
    const ov = ctx.createRadialGradient(468, 300, 30, 468, 560, 620);
    ov.addColorStop(0, 'rgba(186,230,253,0.20)'); ov.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = ov; ctx.fillRect(0, 0, W, 920);

    // Red "19" LED transom housing
    ctx.fillStyle = '#070a10'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.roundRect(356, 412, 224, 96, 12); ctx.fill(); ctx.stroke();
    drawLedNumber(ctx, 468, 432, '19', 32, 56, '#ff3b3b');

    // Architectural parted doorway revealing RECEDING DARK CONCRETE FLOOR 19 CORRIDOR + ICY MIST!
    const doorTop = 532, doorBot = 1236, doorCx = 468;
    const vx0 = doorCx - gapHalf - 8, vw = gapHalf * 2 + 16;
    const vG = ctx.createLinearGradient(0, doorTop, 0, doorBot);
    vG.addColorStop(0, '#02060e'); vG.addColorStop(0.55, '#07111e'); vG.addColorStop(1, '#0e2438');
    ctx.fillStyle = vG; ctx.fillRect(vx0, doorTop, vw, doorBot - doorTop);
    // Faint receding corridor walls/floor/ceiling lines inside Floor 19 gap (physical depth!)
    ctx.save(); ctx.beginPath(); ctx.rect(vx0, doorTop, vw, doorBot - doorTop); ctx.clip();
    ctx.strokeStyle = 'rgba(148,163,184,0.16)'; ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(vx0, doorTop); ctx.lineTo(doorCx - 22, 820);
    ctx.moveTo(vx0 + vw, doorTop); ctx.lineTo(doorCx + 22, 820);
    ctx.moveTo(vx0, doorBot); ctx.lineTo(doorCx - 22, 920);
    ctx.moveTo(vx0 + vw, doorBot); ctx.lineTo(doorCx + 22, 920);
    ctx.stroke();
    // Swirling cold cyan-white frost mist drifting OUT from Floor 19 gap!
    for (let mi = 0; mi < 6; mi++) {
      const ph = ((t * 0.42 + mi * 0.17) % 1.0);
      const my = lerp(doorBot - 150, doorBot + 170, ph);
      const mw = 86 + ph * 220;
      const mg = ctx.createRadialGradient(doorCx, my, 12, doorCx, my, mw);
      mg.addColorStop(0, `rgba(186,230,253,${(Math.sin(ph * Math.PI) * 0.38).toFixed(3)})`);
      mg.addColorStop(1, 'rgba(186,230,253,0)');
      ctx.fillStyle = mg; ctx.beginPath(); ctx.ellipse(doorCx, my, mw, 58, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    // LEFT SLIDING BRUSHED-STEEL DOOR (x: 56..364): clearly reflects grinning stranger INSIDE cab!
    const lDoorX = 56, lDoorW = (doorCx - gapHalf) - lDoorX;
    drawBrushedSteel(ctx, lDoorX, doorTop, lDoorW, doorBot - doorTop, '#162030', '#314156', '#0e151f', true);
    if (!isCrack && lDoorW > 140) {
      ctx.save(); ctx.beginPath(); ctx.rect(lDoorX + 6, doorTop + 6, lDoorW - 12, doorBot - doorTop - 12); ctx.clip();
      ctx.globalAlpha = 0.80;
      const rx = lDoorX + lDoorW * 0.50;
      const rCoat = ctx.createLinearGradient(rx, 800, rx, doorBot);
      rCoat.addColorStop(0, '#0b111c'); rCoat.addColorStop(0.50, '#070b13'); rCoat.addColorStop(1, 'rgba(5,8,14,0.88)');
      ctx.fillStyle = rCoat;
      ctx.beginPath();
      ctx.moveTo(rx - 134, doorBot);
      ctx.bezierCurveTo(rx - 138, 960, rx - 130, 862, rx - 102, 822);
      ctx.quadraticCurveTo(rx - 62, 796, rx, 792);
      ctx.quadraticCurveTo(rx + 62, 796, rx + 102, 822);
      ctx.bezierCurveTo(rx + 130, 862, rx + 138, 960, rx + 134, doorBot);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(2,5,10,0.68)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(rx, 836); ctx.lineTo(rx, doorBot); ctx.stroke();
      drawStrangerHead(ctx, rx, 728, 0.86, { mode: 'steel_refl', t });
      ctx.globalAlpha = 1.0;
      const reflSheen = ctx.createLinearGradient(lDoorX, doorTop + 80, lDoorX + lDoorW, doorBot - 160);
      reflSheen.addColorStop(0.0, 'rgba(203,213,225,0)');
      reflSheen.addColorStop(0.32, 'rgba(219,234,254,0.18)');
      reflSheen.addColorStop(0.46, 'rgba(255,255,255,0.06)');
      reflSheen.addColorStop(0.62, 'rgba(203,213,225,0)');
      ctx.fillStyle = reflSheen; ctx.fillRect(lDoorX, doorTop, lDoorW, doorBot - doorTop);
      for (let si = 0; si < 24; si++) {
        const sxLine = lDoorX + hash(si * 7.3 + 4) * lDoorW;
        ctx.strokeStyle = 'rgba(226,232,240,0.08)'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(sxLine, doorTop); ctx.lineTo(sxLine, doorBot); ctx.stroke();
      }
      ctx.restore();
    }
    ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.strokeRect(lDoorX, doorTop, lDoorW, doorBot - doorTop);

    // RIGHT SLIDING BRUSHED-STEEL DOOR (ends at stationary jamb x: 688!)
    const rDoorX = doorCx + gapHalf, rDoorEnd = isCrack ? 876 : 688;
    drawBrushedSteel(ctx, rDoorX, doorTop, Math.max(0, rDoorEnd - rDoorX), doorBot - doorTop, '#0e151f', '#28364a', '#162030', true);
    ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.strokeRect(rDoorX, doorTop, Math.max(0, rDoorEnd - rDoorX), doorBot - doorTop);

    // Cab floor with grooved aluminum sill track & cold frost rim
    drawCabFloor(ctx, doorBot, doorCx, 540, 'rgba(186,230,253,0.16)', 'rgba(248,113,113,0.08)', gapHalf + 24);

    // Stationary RIGHT INTERIOR DOOR JAMB (x: 688..864 — clearly SEPARATE from sliding door!)
    // Houses consistent 12-BUTTON panel matching #05/#11 + protruding red STOP pull-knob!
    if (!isCrack) {
      drawBrushedSteel(ctx, 688, doorTop - 16, 176, doorBot - doorTop + 16, '#1a2332', '#2e3c52', '#101622', true);
      ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.strokeRect(688, doorTop - 16, 176, doorBot - doorTop + 16);
      // Recessed vertical metal COP plate mounted firmly on jamb wall
      drawBrushedSteel(ctx, 712, 650, 128, 466, '#263245', '#4b5d76', '#161f2d', true);
      ctx.strokeStyle = INK; ctx.lineWidth = 4.5; ctx.strokeRect(712, 650, 128, 466);
      // Consistent 12 circular floor buttons (ALL 12!)
      drawButtonGrid12(ctx, 712, 690, 128, 12, 42, 0, false);
      // Protruding crimson STOP pull-knob on stationary jamb
      const kCx = 776, kCy = 1020;
      drawStopPullKnob(ctx, kCx, kCy, 36, true);
      // Grounded curved protagonist arm/wrist entering from lower-right edge poised beside STOP!
      const tx = Math.sin(t * 28) * 3.0;
      ctx.save(); ctx.translate(kCx + 48 + tx, kCy + 18); ctx.scale(0.68, 0.68);
      drawArticulatedArmHand(ctx, 'hover_stop', { rim: 'rgba(248,113,113,0.72)' });
      ctx.restore();
    }

    drawFilmGrain(ctx, Math.floor(t * 24), 0.036);
    drawVignette(ctx, 0.48);
  }

  // ============================================================================
  // SCENE 9: el_dilemma_backdrop (#17 — Atmospheric silhouette behind split A/B cards!)
  // ============================================================================
  function drawDilemmaBackdrop(ctx, beat, clip, p, t) {
    const SPLIT_X = 468;
    // Left half: warm-crimson glowing STOP pull-knob silhouette
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, SPLIT_X + 24, H); ctx.clip();
    const lg = ctx.createLinearGradient(0, 0, SPLIT_X, H);
    lg.addColorStop(0, '#1e060b'); lg.addColorStop(0.55, '#3b0b16'); lg.addColorStop(1, '#090205');
    ctx.fillStyle = lg; ctx.fillRect(0, 0, SPLIT_X + 24, H);
    const rg = ctx.createRadialGradient(234, 700, 18, 234, 700, 260);
    rg.addColorStop(0, 'rgba(239,68,68,0.28)'); rg.addColorStop(1, 'rgba(239,68,68,0)');
    ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(234, 700, 260, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(234, 700, 96, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();

    // Right half: icy cobalt parted Floor 19 doorway silhouette & mist
    ctx.save(); ctx.beginPath(); ctx.rect(SPLIT_X - 24, 0, W - (SPLIT_X - 24), H); ctx.clip();
    const rGrad = ctx.createLinearGradient(SPLIT_X, 0, W, H);
    rGrad.addColorStop(0, '#050c18'); rGrad.addColorStop(0.55, '#0c2038'); rGrad.addColorStop(1, '#02050a');
    ctx.fillStyle = rGrad; ctx.fillRect(SPLIT_X - 24, 0, W - (SPLIT_X - 24), H);
    ctx.fillStyle = 'rgba(2,6,14,0.45)'; ctx.fillRect(610, 420, 180, 920);
    const fg = ctx.createRadialGradient(700, 880, 20, 700, 880, 260);
    fg.addColorStop(0, 'rgba(186,230,253,0.22)'); fg.addColorStop(1, 'rgba(186,230,253,0)');
    ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(700, 880, 260, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    const seam = ctx.createLinearGradient(SPLIT_X - 36, 0, SPLIT_X + 36, 0);
    seam.addColorStop(0, 'rgba(5,8,15,0)'); seam.addColorStop(0.5, 'rgba(5,8,15,0.82)'); seam.addColorStop(1, 'rgba(5,8,15,0)');
    ctx.fillStyle = seam; ctx.fillRect(SPLIT_X - 36, 0, 72, H);
    drawVignette(ctx, 0.50);
  }

  const SCENE_MAP = {
    el_header_climb: drawHeaderClimb,
    el_cab_wide: drawCabWide,
    el_intercom_grille: drawIntercomGrille,
    el_panel_macro: drawPanelMacro,
    el_passenger_ots: drawPassengerOTS,
    el_phone_clue: drawPhoneClue,
    el_door_reflection: drawDoorReflection,
    el_doors_parting_standoff: drawDoorsPartingStandoff,
    el_dilemma_backdrop: drawDilemmaBackdrop,
  };

  function drawFloor19Scene(ctx, scene, beat, clip, p, t) {
    const fn = SCENE_MAP[scene];
    if (!fn) return false;
    fn(ctx, beat, clip, p, t);
    return true;
  }

  global.HorrorFloor19Scenes = { drawFloor19Scene };
})(window);
