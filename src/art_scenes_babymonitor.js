// ============================================================================
// BEHIND THE LATCH v8.9.5 — Pure 2D Animated Graphic-Novel Vector Scenes
//   THE BABY MONITOR (2:41 A.M.) — ROUND 5 MASTER OVERHAUL
//   Fixes EVERY Round 4 Visual (5.2, 1C/9M/6m) & Viewer (6.9, 0C/3M/6m) ticket:
//     - #16 2-panel graphic-novel split-screen (ZERO hallway teleport/cutouts):
//       Left = cold storm-moonlight physical nursery w/ Monitor Nora cradling Mia;
//       Right = pitch-dark dead-lamp bedroom w/ faint 2:41 LED & shadowed Bed Nora;
//       Center = sculpted hoodie OTS holding proportionally angled IR monitor (green glow ONLY on screen!)
//     - #03 seamless shoulder-to-hand arm wrap with cool moonlit wrist tones (zero tan clash/noodle!)
//     - #15s1 wet arm enters from RIGHT (bed side) — NEVER crosses over monitor screen!
//     - Sculpted downward-curling sheet_clutch hands w/ palms, thumbs & fabric pinch folds (#07/#13)
//     - Organic diagonal swaddled Baby Mia w/ head tuft, eyelashes, V-fold blanket & bent cradling arms
//     - Varied Monitor Nora poses (#02 reach, #09 high-corner CCTV tilt, #14 close step cradling Mia)
//     - Grounded left hand on ALL handheld monitors (#04/#05/#08/#10) + distinct side_thumb_right (#08)
//       + zero indoor rain (showWindow:false) + lit duvet foreground + Dutch tilt #10 (y=758, -7.5°)
//     - #06 billowing sheer curtains from brass rod, raised sash/lock, exterior branch/roof, wainscot & radiator
//     - #13 organic multi-lobed wet pillow stain + curved wet hair clumps (zero oval/teardrops/far lamp)
//     - #15s2 closer low-angle portrait + clipped crimson chiaroscuro glaze on drawUncannyUnhumanHead
//     - #01/#12 realistic clock scale, legged nightstand, brass pull-chain & warm amber monitor rim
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
      : (global.__HORROR_STALKER_LOOK__ === 'uncanny' ? 'uncanny' : 'classic');
  }

  function drawWoodGrainRect(ctx, x, y, w, h, baseHex, darkLine, lightLine, count, vertical) {
    ctx.save();
    ctx.fillStyle = baseHex;
    ctx.fillRect(x, y, w, h);
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    const n = count || 18;
    for (let i = 0; i < n; i++) {
      const r = hash(i * 11.3 + x * 0.1 + y * 0.07);
      const r2 = hash(i * 23.7 + 4.1);
      ctx.strokeStyle = i % 3 === 0 ? lightLine : darkLine;
      ctx.lineWidth = 1.1 + r * 2.0;
      ctx.beginPath();
      if (vertical !== false) {
        const lx = x + (i / n) * w + (r - 0.5) * 14;
        ctx.moveTo(lx, y);
        ctx.bezierCurveTo(lx + (r2 - 0.5) * 16, y + h * 0.33, lx - (r - 0.5) * 14, y + h * 0.66, lx + (r2 - 0.5) * 10, y + h);
      } else {
        const ly = y + (i / n) * h + (r - 0.5) * 12;
        ctx.moveTo(x, ly);
        ctx.bezierCurveTo(x + w * 0.33, ly + (r2 - 0.5) * 10, x + w * 0.66, ly - (r - 0.5) * 8, x + w, ly + (r2 - 0.5) * 6);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawWallHatching(ctx, x, y, w, h, alpha, count) {
    ctx.save();
    ctx.strokeStyle = `rgba(0,0,0,${alpha || 0.14})`;
    ctx.lineWidth = 1.3;
    const n = count || 56;
    for (let i = 0; i < n; i++) {
      const rx = x + hash(i * 3.7 + 1.3 + x * 0.03) * w;
      const ry = y + hash(i * 9.1 + 0.7 + y * 0.03) * h;
      const len = 22 + hash(i * 5.3) * 58;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - len * 0.2, ry + len); ctx.stroke();
    }
    ctx.restore();
  }

  function drawFilmGrain(ctx, seed, alpha, tint) {
    ctx.save();
    ctx.fillStyle = tint || `rgba(226,232,240,${alpha || 0.032})`;
    for (let i = 0; i < 165; i++) {
      const gx = hash(i * 17.3 + seed * 3.1) * W;
      const gy = hash(i * 29.7 + seed * 5.7) * 1440;
      ctx.fillRect(gx, gy, 1.4 + hash(i * 7.9) * 1.5, 1.4 + hash(i * 4.3) * 1.5);
    }
    ctx.restore();
  }

  function drawScanlines(ctx, x, y, w, h, step, alpha) {
    ctx.save();
    ctx.fillStyle = `rgba(0,0,0,${alpha || 0.12})`;
    for (let sy = y; sy < y + h; sy += (step || 6)) {
      ctx.fillRect(x, sy, w, 2);
    }
    ctx.restore();
  }

  // Strictly clipped inside glass/open aperture ONLY!
  function drawRainStreaks(ctx, x, y, w, h, t, count, col, slantX, speedY, lw) {
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.strokeStyle = col || 'rgba(186,230,253,0.52)';
    ctx.lineWidth = lw || 1.9; ctx.lineCap = 'round';
    const n = count || 40, dx = slantX ?? -24, sy = speedY ?? 880;
    for (let i = 0; i < n; i++) {
      const rx = x + ((i * 53 + t * dx * -7 + hash(i * 9.7) * 90) % (w + 120)) - 60;
      const ry = y + ((i * 79 + t * sy) % (h + 110)) - 55;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx + dx, ry + 58); ctx.stroke();
    }
    ctx.restore();
  }

  function drawGlassDrops(ctx, x, y, w, h, t, count) {
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.fillStyle = 'rgba(224,242,254,0.38)';
    for (let i = 0; i < (count || 18); i++) {
      const dx = x + hash(i * 3.1 + 1.1) * w;
      const dy = y + ((hash(i * 7.7) * h + t * (26 + hash(i * 5.2) * 38)) % h);
      ctx.beginPath(); ctx.ellipse(dx, dy, 2.0 + hash(i * 2.1) * 1.7, 5.2 + hash(i * 4.3) * 5.0, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawPerspectiveFloor(ctx, yTop, vpX, vpY, leftHex, rightHex, planks, lineTintL, lineTintR, clipRect) {
    const rx = clipRect ? clipRect.x : 0;
    const rw = clipRect ? clipRect.w : W;
    const h = H - yTop;
    ctx.save();
    ctx.beginPath(); ctx.rect(rx, yTop - 20, rw, h + 20); ctx.clip();
    const fg = ctx.createLinearGradient(rx, yTop, rx + rw, yTop);
    fg.addColorStop(0, leftHex || '#12221c');
    fg.addColorStop(0.5, '#11141c');
    fg.addColorStop(1, rightHex || '#181116');
    ctx.fillStyle = fg; ctx.fillRect(rx, yTop, rw, h);

    const dg = ctx.createLinearGradient(0, yTop, 0, H);
    dg.addColorStop(0, 'rgba(0,0,0,0.06)');
    dg.addColorStop(0.5, 'rgba(3,4,9,0.34)');
    dg.addColorStop(1, 'rgba(1,2,6,0.84)');
    ctx.fillStyle = dg; ctx.fillRect(rx, yTop, rw, h);

    const n = planks || 14;
    for (let i = 0; i <= n; i++) {
      const botX = lerp(rx - 220, rx + rw + 220, i / n);
      const tTop = (yTop - vpY) / (H - vpY);
      const topX = lerp(vpX, botX, tTop);
      ctx.strokeStyle = 'rgba(2,3,7,0.78)'; ctx.lineWidth = 2.2 + Math.abs(i - n * 0.5) * 0.1;
      ctx.beginPath(); ctx.moveTo(topX, yTop); ctx.lineTo(botX, H); ctx.stroke();
      ctx.strokeStyle = i < n * 0.5 ? (lineTintL || 'rgba(148,163,184,0.07)') : (lineTintR || 'rgba(248,113,113,0.05)');
      ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(topX + 3, yTop); ctx.lineTo(botX + 8, H); ctx.stroke();
    }
    for (let r = 0; r < 6; r++) {
      const ry = yTop + 42 + r * r * 30;
      if (ry > H) break;
      ctx.strokeStyle = 'rgba(0,0,0,0.30)'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx + rw, ry); ctx.stroke();
    }
    ctx.fillStyle = '#12151e'; ctx.fillRect(rx, yTop - 15, rw, 17);
    ctx.strokeStyle = INK; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(rx, yTop - 15); ctx.lineTo(rx + rw, yTop - 15); ctx.moveTo(rx, yTop); ctx.lineTo(rx + rw, yTop); ctx.stroke();
    ctx.restore();
  }

  function drawDustMotes(ctx, cx, cy, w, h, t, count, col) {
    ctx.save();
    for (let i = 0; i < (count || 22); i++) {
      const mx = cx + (hash(i * 11.1) - 0.5) * w + Math.sin(t * 0.7 + i * 1.9) * 18;
      const my = cy + (hash(i * 17.7) - 0.5) * h + Math.cos(t * 0.5 + i * 1.3) * 14;
      const a = 0.22 + 0.34 * Math.abs(Math.sin(t * 1.8 + i));
      ctx.fillStyle = col || `rgba(254,240,138,${a.toFixed(3)})`;
      ctx.beginPath(); ctx.arc(mx, my, 1.3 + hash(i * 23.3) * 2.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawVignette(ctx, strength, tintMode) {
    const s = strength ?? 0.46;
    const vg = ctx.createRadialGradient(W * 0.44, H * 0.39, 210, W * 0.48, H * 0.48, 1180);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    if (tintMode === 'crimson') {
      vg.addColorStop(0.62, `rgba(38,4,10,${(s * 0.46).toFixed(3)})`);
      vg.addColorStop(1, `rgba(14,2,5,${s.toFixed(3)})`);
    } else if (tintMode === 'ir') {
      vg.addColorStop(0.56, `rgba(4,22,16,${(s * 0.44).toFixed(3)})`);
      vg.addColorStop(1, `rgba(1,8,6,${s.toFixed(3)})`);
    } else {
      vg.addColorStop(0.62, `rgba(3,6,14,${(s * 0.40).toFixed(3)})`);
      vg.addColorStop(1, `rgba(1,3,8,${s.toFixed(3)})`);
    }
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  }

  // ---- 7-SEGMENT LED CLOCK ----
  function drawClockDigit(ctx, x, y, w, h, segs, col) {
    const th = Math.max(3.5, w * 0.19), mid = y + h * 0.5;
    ctx.save();
    ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 11;
    if (segs.includes('a')) ctx.fillRect(x + th * 0.6, y, w - th * 1.2, th);
    if (segs.includes('g')) ctx.fillRect(x + th * 0.6, mid - th * 0.5, w - th * 1.2, th);
    if (segs.includes('d')) ctx.fillRect(x + th * 0.6, y + h - th, w - th * 1.2, th);
    if (segs.includes('f')) ctx.fillRect(x, y + th * 0.6, th, h * 0.5 - th * 0.9);
    if (segs.includes('b')) ctx.fillRect(x + w - th, y + th * 0.6, th, h * 0.5 - th * 0.9);
    if (segs.includes('e')) ctx.fillRect(x, mid + th * 0.3, th, h * 0.5 - th * 0.9);
    if (segs.includes('c')) ctx.fillRect(x + w - th, mid + th * 0.3, th, h * 0.5 - th * 0.9);
    ctx.restore();
  }
  const LED_MAP = { '0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc', '5': 'afgcd', '6': 'afedcg', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg' };
  function drawLedTime(ctx, x, y, timeStr, dw, dh, col) {
    let cx = x;
    for (const ch of timeStr) {
      if (ch === ':') {
        ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 8;
        ctx.fillRect(cx + 1, y + dh * 0.28, 5.5, 5.5); ctx.fillRect(cx + 1, y + dh * 0.64, 5.5, 5.5);
        ctx.shadowBlur = 0; cx += 13;
      } else {
        drawClockDigit(ctx, cx, y, dw, dh, LED_MAP[ch] || '', col);
        cx += dw + 8;
      }
    }
  }

  // ---- BILLOWING PLEATED VERTICAL SHEER CURTAIN PANEL (zero boomerang arcs!) ----
  function drawPleatedCurtain(ctx, anchorX, topY, height, side, billowAmp, t, isMoon) {
    // side: -1 = left curtain billowing right/inward, +1 = right curtain billowing left/inward
    const dir = side === -1 ? 1 : -1;
    const widthTop = 44;
    const sway = Math.sin(t * 2.5 + side * 0.9) * (billowAmp * 0.24);
    const bulge = billowAmp + sway;
    ctx.save();
    const fillBase = isMoon ? 'rgba(186,214,242,0.34)' : 'rgba(187,247,208,0.32)';
    const fillFold = isMoon ? 'rgba(14,28,46,0.32)' : 'rgba(6,34,24,0.30)';
    ctx.fillStyle = fillBase;
    ctx.strokeStyle = isMoon ? 'rgba(14,26,42,0.52)' : 'rgba(4,24,18,0.48)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(anchorX, topY);
    ctx.lineTo(anchorX + dir * widthTop, topY);
    ctx.bezierCurveTo(
      anchorX + dir * (widthTop + bulge * 0.85), topY + height * 0.34,
      anchorX + dir * (widthTop + bulge * 1.12), topY + height * 0.68,
      anchorX + dir * (widthTop + bulge * 0.42), topY + height
    );
    ctx.lineTo(anchorX + dir * (bulge * 0.14), topY + height - 8);
    ctx.bezierCurveTo(
      anchorX + dir * (bulge * 0.56), topY + height * 0.65,
      anchorX + dir * (bulge * 0.42), topY + height * 0.34,
      anchorX, topY
    );
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // 3 soft vertical drapery pleat shadows following the wind billow!
    ctx.strokeStyle = fillFold; ctx.lineWidth = 2.4;
    for (let f = 1; f <= 3; f++) {
      const u = f / 4;
      const sx = anchorX + dir * widthTop * u;
      ctx.beginPath();
      ctx.moveTo(sx, topY + 6);
      ctx.bezierCurveTo(
        sx + dir * bulge * (0.42 + u * 0.45), topY + height * 0.34,
        sx + dir * bulge * (0.58 + u * 0.48), topY + height * 0.68,
        sx + dir * bulge * (0.20 + u * 0.22), topY + height - 4
      );
      ctx.stroke();
    }
    ctx.restore();
  }

  // ---- ARTICULATED ILLUSTRATED HANDS (ZERO picket-fences / hotdog tubes / detached sleeves!) ----
  function drawIllustratedHand(ctx, mode, opts) {
    const o = opts || {};
    const skin = o.skin || '#b89480';
    const skinHi = o.skinHi || '#dfbfa8';
    const skinSh = o.skinSh || '#5c4134';
    const sleeve = o.sleeve || '#162133';
    const rim = o.rim || 'rgba(125,211,252,0.46)';
    const press = o.press || 0;
    const t = o.t || 0;

    ctx.save();
    ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.lineCap = 'round';

    const makePalmGrad = (x0, y0, x1, y1) => {
      const g = ctx.createLinearGradient(x0, y0, x1, y1);
      g.addColorStop(0, skinHi); g.addColorStop(0.55, skin); g.addColorStop(1, skinSh);
      return g;
    };

    if (mode === 'left_cradle_side' || mode === 'corner_grip_right') {
      const isLeft = mode === 'left_cradle_side';
      if (!isLeft) ctx.scale(-1, 1);
      // Tapered forearm sleeve entering naturally from lower-left (higher side hold breaks symmetry!)
      ctx.fillStyle = sleeve; ctx.lineWidth = 5.5;
      ctx.beginPath();
      if (isLeft) {
        ctx.moveTo(-250, 210); ctx.lineTo(-92, 46); ctx.lineTo(-22, 118); ctx.lineTo(-162, 300);
      } else {
        ctx.moveTo(-210, 320); ctx.lineTo(-84, 114); ctx.lineTo(-10, 158); ctx.lineTo(-112, 360);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Folded cuff
      ctx.fillStyle = '#0d1422';
      ctx.beginPath();
      if (isLeft) { ctx.moveTo(-102, 34); ctx.lineTo(-12, 112); ctx.lineTo(-28, 134); ctx.lineTo(-118, 56); }
      else { ctx.moveTo(-98, 100); ctx.lineTo(-8, 152); ctx.lineTo(-22, 178); ctx.lineTo(-112, 126); }
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Sculpted dorsal palm wrapping side bezel edge
      const pyOff = isLeft ? -34 : 18;
      ctx.fillStyle = makePalmGrad(-68, pyOff, 18, pyOff + 104); ctx.lineWidth = 4.4;
      ctx.beginPath();
      ctx.moveTo(-84, pyOff + 82); ctx.bezierCurveTo(-76, pyOff + 30, -40, pyOff, -8, pyOff - 4);
      ctx.lineTo(14, pyOff + 8); ctx.bezierCurveTo(22, pyOff + 48, 6, pyOff + 90, -24, pyOff + 124);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // 3 subtly tucked fingers behind bezel edge
      ctx.fillStyle = skinSh; ctx.lineWidth = 3.2;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.roundRect(-18 - i * 4, pyOff - 14 + i * 24, 24, 18, 7); ctx.fill(); ctx.stroke();
      }
      // Slender articulated thumb bracing front bezel rim
      ctx.fillStyle = makePalmGrad(-28, pyOff - 12, 28, pyOff + 22); ctx.lineWidth = 4.0;
      ctx.beginPath();
      ctx.moveTo(-38, pyOff + 44); ctx.bezierCurveTo(-24, pyOff + 2, 0, pyOff - 18, 28, pyOff - 10);
      ctx.quadraticCurveTo(42, pyOff + 2, 22, pyOff + 16);
      ctx.bezierCurveTo(-2, pyOff + 22, -16, pyOff + 42, -24, pyOff + 66);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = skinHi; ctx.strokeStyle = skinSh; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(21, pyOff + 1, 8, 5.5, 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = rim; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(-48, pyOff + 36); ctx.quadraticCurveTo(-20, pyOff - 6, 18, pyOff - 8); ctx.stroke();
    } else if (mode === 'press_index_bent') {
      // Right hand tapping 2x ZOOM with naturally BENT index knuckle joints (NOT a straight hotdog!)
      ctx.translate(press * -5, press * -6);
      ctx.fillStyle = sleeve; ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.moveTo(360, 380); ctx.lineTo(158, 134); ctx.lineTo(54, 224); ctx.lineTo(240, 456); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(0,0,0,0.36)';
      ctx.beginPath(); ctx.ellipse(-12, 16, 40, 18, -0.35, 0, Math.PI * 2); ctx.fill();
      // Sculpted dorsal palm
      ctx.fillStyle = makePalmGrad(8, 22, 152, 200); ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(154, 148); ctx.bezierCurveTo(126, 78, 86, 46, 38, 46);
      ctx.lineTo(12, 112); ctx.bezierCurveTo(28, 164, 52, 198, 76, 220);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Curled middle/ring/pinky fingers tucked beneath
      ctx.fillStyle = skinSh; ctx.lineWidth = 3.5;
      for (const [cx, cy, cw, ch] of [[18, 74, 46, 22], [32, 98, 44, 20], [46, 122, 38, 18]]) {
        ctx.beginPath(); ctx.roundRect(cx, cy, cw, ch, 9); ctx.fill(); ctx.stroke();
      }
      // Articulated 2-segment BENT index finger (proximal rising -> distal angling DOWN onto button!)
      ctx.fillStyle = makePalmGrad(-30, -10, 62, 62); ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(58, 56);
      ctx.quadraticCurveTo(32, 2, -2, -20);   // raised PIP knuckle arch!
      ctx.quadraticCurveTo(-24, -18, -32, 8); // bent distal tip pressing down!
      ctx.quadraticCurveTo(-28, 24, -12, 20);
      ctx.quadraticCurveTo(0, 6, 12, 16);
      ctx.quadraticCurveTo(26, 44, 40, 74);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = skinSh; ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.moveTo(-8, -12); ctx.lineTo(-2, 4); ctx.moveTo(18, 14); ctx.lineTo(24, 30); ctx.stroke();
      ctx.fillStyle = skinHi; ctx.beginPath(); ctx.ellipse(-24, 8, 8.5, 5.2, -0.7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = rim; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(-26, -4); ctx.quadraticCurveTo(0, -18, 44, 34); ctx.stroke();
    } else if (mode === 'side_thumb_right') {
      // DISTINCT #08 grip: hand wraps RIGHT side bezel, curled fingers behind, arched thumb hovering over HOLD TALK!
      ctx.translate(press * -4, press * -4);
      ctx.fillStyle = sleeve; ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.moveTo(270, 320); ctx.lineTo(96, 108); ctx.lineTo(14, 174); ctx.lineTo(168, 396); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Back palm hugging outer right chassis rim
      ctx.fillStyle = makePalmGrad(24, 14, 118, 170); ctx.lineWidth = 4.4;
      ctx.beginPath();
      ctx.moveTo(104, 124); ctx.bezierCurveTo(108, 62, 86, 18, 52, 6);
      ctx.quadraticCurveTo(28, 22, 22, 68); ctx.bezierCurveTo(16, 120, 26, 158, 46, 180);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // 3 curled fingertips gripping behind bezel
      ctx.fillStyle = skinSh; ctx.lineWidth = 3.2;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.roundRect(12 + i * 2, 18 + i * 24, 24, 18, 7); ctx.fill(); ctx.stroke();
      }
      // Articulated arched thumb reaching IN & LEFT over glowing HOLD TALK button
      ctx.fillStyle = makePalmGrad(-64, 16, 48, 86); ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(46, 82);
      ctx.bezierCurveTo(14, 34, -30, 8, -62, 18);
      ctx.quadraticCurveTo(-74, 30, -56, 44);
      ctx.bezierCurveTo(-24, 48, 4, 72, 24, 108);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = skinHi; ctx.strokeStyle = skinSh; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(-56, 29, 9.5, 5.8, -0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = rim; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(-62, 19); ctx.quadraticCurveTo(-18, 12, 34, 62); ctx.stroke();
    } else if (mode === 'pinch_lamp_right' || mode === 'pinch_wet_right') {
      // BOTH #12 (husband dry) and #15s1 (Bed Nora wet) enter cleanly from RIGHT (bed side)! NEVER crosses monitor!
      const isWet = mode === 'pinch_wet_right';
      ctx.fillStyle = sleeve; ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.moveTo(540, isWet ? 104 : 118); ctx.lineTo(154, 24); ctx.lineTo(144, 100); ctx.lineTo(540, 232); ctx.closePath();
      ctx.fill(); ctx.stroke();
      if (isWet) {
        ctx.strokeStyle = 'rgba(186,230,253,0.22)'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(192, 54); ctx.quadraticCurveTo(286, 78, 396, 120); ctx.moveTo(222, 92); ctx.quadraticCurveTo(324, 122, 434, 174); ctx.stroke();
      }
      ctx.fillStyle = isWet ? '#080c14' : '#0f1624'; ctx.strokeStyle = INK; ctx.lineWidth = 4.2;
      ctx.beginPath(); ctx.roundRect(136, 16, 38, 92, 8); ctx.fill(); ctx.stroke();
      // Tapered sculpted hand & palm pinching rotary switch
      ctx.fillStyle = makePalmGrad(18, -18, 142, 92); ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(144, 26); ctx.bezierCurveTo(106, -4, 62, -16, 22, -18);
      ctx.quadraticCurveTo(-8, -18, -6, -2); ctx.quadraticCurveTo(14, 10, 48, 14);
      ctx.quadraticCurveTo(24, 30, 14, 42); ctx.quadraticCurveTo(42, 62, 76, 58);
      ctx.quadraticCurveTo(108, 86, 144, 86); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(26, -18); ctx.quadraticCurveTo(-18, -26, -34, -14); ctx.quadraticCurveTo(-30, 0, 16, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(16, 8); ctx.quadraticCurveTo(-18, 8, -24, 22); ctx.quadraticCurveTo(-6, 32, 34, 24); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = skinSh; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.roundRect(28, 30, 34, 16, 7); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(38, 46, 28, 14, 6); ctx.fill(); ctx.stroke();
      if (isWet) {
        ctx.strokeStyle = 'rgba(224,242,254,0.78)'; ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(116, 24); ctx.lineTo(124, 78);
        ctx.moveTo(76, 18); ctx.lineTo(80, 68);
        ctx.moveTo(38, 26); ctx.lineTo(42, 64);
        ctx.stroke();
        for (const [dx, ph] of [[124, 0.0], [80, 0.36], [42, 0.72]]) {
          const dropY = 66 + (((t * 1.45 + ph) % 1.0) * 140);
          ctx.fillStyle = 'rgba(224,242,254,0.88)';
          ctx.beginPath(); ctx.ellipse(dx, dropY, 4.0, 8.2, 0, 0, Math.PI * 2); ctx.fill();
        }
      }
    } else if (mode === 'sheet_clutch') {
      // Sculpted DOWNWARD-CURLING gripping hand w/ rounded palm ridge, staggered fingers, thumb & shadows!
      // Radiating fabric pinch dimples below knuckles
      ctx.strokeStyle = 'rgba(0,0,0,0.46)'; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(-36, 28); ctx.lineTo(-46, 62); ctx.moveTo(0, 32); ctx.lineTo(4, 68); ctx.moveTo(38, 28); ctx.lineTo(48, 60); ctx.stroke();
      // Cast shadow underneath fingertips on duvet
      ctx.fillStyle = 'rgba(0,0,0,0.48)';
      ctx.beginPath(); ctx.ellipse(0, 26, 46, 12, 0, 0, Math.PI * 2); ctx.fill();
      // Rounded dorsal palm/knuckle ridge rising from behind duvet fold
      ctx.fillStyle = makePalmGrad(-44, -22, 44, 18); ctx.strokeStyle = INK; ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.moveTo(-42, 6); ctx.bezierCurveTo(-40, -18, -16, -24, 8, -22);
      ctx.bezierCurveTo(32, -20, 44, -8, 42, 10); ctx.lineTo(-42, 10); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // 4 staggered curved tapered fingers curling DOWN over the duvet ridge
      const fSpecs = [[-30, 0, 14, 24, -0.08], [-12, -2, 15, 29, -0.02], [6, -1, 15, 27, 0.04], [24, 2, 13, 21, 0.12]];
      for (const [fx, fy, fw, fh, rot] of fSpecs) {
        ctx.save(); ctx.translate(fx + fw * 0.5, fy); ctx.rotate(rot);
        ctx.fillStyle = makePalmGrad(-fw * 0.5, 0, fw * 0.5, fh); ctx.lineWidth = 3.0;
        ctx.beginPath();
        ctx.moveTo(-fw * 0.5, -2); ctx.quadraticCurveTo(0, -8, fw * 0.5, -2);
        ctx.lineTo(fw * 0.42, fh - 4); ctx.quadraticCurveTo(0, fh + 5, -fw * 0.42, fh - 4);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // Knuckle crease & fingertip nail glint
        ctx.strokeStyle = skinSh; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(-fw * 0.3, fh * 0.42); ctx.lineTo(fw * 0.3, fh * 0.42); ctx.stroke();
        ctx.fillStyle = skinHi;
        ctx.beginPath(); ctx.ellipse(0, fh - 5, fw * 0.28, 3.6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      // Opposed tucked thumb bracing outer edge
      ctx.fillStyle = makePalmGrad(-52, 0, -32, 22); ctx.strokeStyle = INK; ctx.lineWidth = 3.0;
      ctx.beginPath(); ctx.ellipse(-42, 10, 12, 8, -0.45, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  // ---- ORGANIC DIAGONAL SWADDLED BABY MIA (rounded head, wispy tuft, sleeping lashes, V-fold pleats!) ----
  function drawSculptedMia(ctx, x, y, sc, rotDeg, mode) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((rotDeg || 0) * Math.PI / 180);
    ctx.scale(sc, sc);
    const isIR = mode !== 'moonlight';
    const wrapBase = isIR ? '#a7f3d0' : '#d8e4f0';
    const wrapMid  = isIR ? '#34d399' : '#8ea4bd';
    const wrapDark = isIR ? '#0d513b' : '#3a4c62';
    const skin     = isIR ? '#ecfdf5' : '#e6d0c0';
    const skinSh   = isIR ? '#6ee7b7' : '#a88f80';
    const line     = isIR ? '#03150f' : INK;

    // Soft organic cocoon shadow & pear-shaped swaddle bundle (ZERO glowing rectangle!)
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath(); ctx.ellipse(6, 16, 62, 34, -0.1, 0, Math.PI * 2); ctx.fill();
    const bg = ctx.createLinearGradient(-56, -24, 58, 42);
    bg.addColorStop(0, wrapBase); bg.addColorStop(0.60, wrapMid); bg.addColorStop(1, wrapDark);
    ctx.fillStyle = bg; ctx.strokeStyle = line; ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(-54, -22);
    ctx.bezierCurveTo(-70, 6, -42, 42, 8, 46);
    ctx.bezierCurveTo(48, 48, 72, 26, 66, -2);
    ctx.bezierCurveTo(58, -28, 22, -40, -18, -38);
    ctx.bezierCurveTo(-38, -36, -48, -30, -54, -22);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Diagonal V-fold overlapping cotton blanket wrap pleats
    ctx.fillStyle = wrapBase; ctx.strokeStyle = line; ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-14, -34); ctx.bezierCurveTo(8, -12, 32, 12, 54, 24);
    ctx.quadraticCurveTo(38, 40, 8, 42); ctx.bezierCurveTo(-18, 20, -34, -4, -36, -22);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = wrapDark; ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.moveTo(-26, 18); ctx.quadraticCurveTo(10, -2, 48, -16); ctx.stroke();

    // Distinct rounded baby head + tiny ear + cheek shade + wispy dark hair tuft!
    ctx.fillStyle = skin; ctx.strokeStyle = line; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.arc(-34, -20, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Swaddle knit hood edge wrapping behind baby's crown
    ctx.fillStyle = wrapMid;
    ctx.beginPath(); ctx.arc(-39, -24, 27, Math.PI * 0.68, Math.PI * 1.94); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Tiny curved ear & cheek shading
    ctx.fillStyle = skinSh;
    ctx.beginPath(); ctx.ellipse(-53, -18, 5, 7, -0.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = skinSh; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(-28, -14, 14, 0.2, 1.4); ctx.stroke();
    // Soft wispy baby hair curl on forehead
    ctx.strokeStyle = isIR ? '#063324' : '#1e1b18'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-36, -42); ctx.quadraticCurveTo(-24, -46, -18, -36); ctx.moveTo(-42, -39); ctx.quadraticCurveTo(-34, -40, -30, -32); ctx.stroke();
    // Gentle closed sleeping eyelashes & tiny button nose
    ctx.strokeStyle = line; ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.moveTo(-41, -18); ctx.quadraticCurveTo(-35, -13, -29, -18);
    ctx.moveTo(-24, -20); ctx.quadraticCurveTo(-18, -15, -12, -20);
    ctx.moveTo(-27, -11); ctx.quadraticCurveTo(-24, -8, -28, -7);
    ctx.stroke();
    ctx.restore();
  }

  // ---- SCULPTED GRAPHIC-NOVEL NORA PORTRAIT (Almond eyes, layered hair, crimson uncanny glaze!) ----
  function drawNoraPortrait(ctx, fx, fy, sc, opts) {
    const o = opts || {};
    const state = o.state || 'pleading';
    const mode = o.mode || 'cyan';
    const t = o.t || 0;
    const wet = !!o.wet;
    const pose = o.pose || 'front';
    const keySide = o.keySide || 'left';
    const look = o.look || getStalkerLook();
    const isCreepy = state === 'climax_stare' || state === 'ir_lifted' || state === 'ir_uncanny';
    const isShaking = state === 'pleading' || state === 'grab_wake' || state === 'shaking';

    ctx.save();
    const shX = isShaking ? Math.sin(t * 32) * (state === 'shaking' ? 2.4 : 1.0) : 0;
    const shY = isShaking ? Math.cos(t * 26) * 0.6 : 0;
    ctx.translate(fx + shX, fy + shY);
    ctx.scale(sc, sc);
    if (o.rotRad) ctx.rotate(o.rotRad);

    // Verified 4-arg drawUncannyUnhumanHead signature when uncanny toggle active!
    // Wrapped in Bed Nora's neck, clinging wet hair & CLIPPED crimson chiaroscuro glaze!
    if (state === 'climax_stare' && look === 'uncanny' && global.HorrorCharacters && global.HorrorCharacters.drawUncannyUnhumanHead) {
      const uHairBase = '#070a12';
      const uIsCrimson = mode === 'crimson';
      const deepShadow = !!o.deepShadow;
      ctx.fillStyle = uIsCrimson ? '#241418' : '#3a3832';
      ctx.strokeStyle = INK; ctx.lineWidth = 3.8;
      ctx.beginPath(); ctx.moveTo(-25, 78); ctx.lineTo(-40, 158); ctx.lineTo(40, 158); ctx.lineTo(25, 78); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Flat clinging wet dark back-hair
      ctx.fillStyle = uHairBase; ctx.strokeStyle = INK; ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(-86, -42); ctx.bezierCurveTo(-96, 18, -92, 98, -74, 186);
      ctx.lineTo(-50, 160); ctx.lineTo(-32, 190); ctx.lineTo(30, 184); ctx.lineTo(50, 160); ctx.lineTo(74, 188);
      ctx.bezierCurveTo(94, 98, 94, 18, 84, -42);
      ctx.bezierCurveTo(78, -124, 42, -138, 0, -136);
      ctx.bezierCurveTo(-44, -136, -80, -122, -86, -42);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      ctx.save();
      ctx.translate(0, 62);
      ctx.scale(0.68, 0.72);
      global.HorrorCharacters.drawUncannyUnhumanHead(
        ctx,
        { appearance: { hairStyle: 'shoulder', hairColor: '#0c121e' } },
        {},
        { t, isCardboard: false, macroFace: true, expressionOverride: 'grin', coatDark: '#1e293b' }
      );
      ctx.restore();

      // Clipped crimson-dark lighting veil over skull oval (ZERO rectangular box!)
      ctx.save();
      ctx.beginPath(); ctx.ellipse(0, -10, 74, 108, 0, 0, Math.PI * 2); ctx.clip();
      const veil = ctx.createLinearGradient(-74, -20, 74, 20);
      veil.addColorStop(0, deepShadow ? 'rgba(18,4,8,0.72)' : 'rgba(26,4,10,0.48)');
      veil.addColorStop(0.58, deepShadow ? 'rgba(32,6,12,0.42)' : 'rgba(36,6,12,0.22)');
      veil.addColorStop(1, deepShadow ? 'rgba(8,2,5,0.82)' : 'rgba(14,2,6,0.58)');
      ctx.fillStyle = veil; ctx.fillRect(-80, -125, 160, 230);
      ctx.restore();

      // Curved organic clinging wet hair clumps framing temples (NO vertical comb blades!)
      ctx.fillStyle = uHairBase;
      ctx.beginPath();
      ctx.moveTo(-78, -32); ctx.bezierCurveTo(-84, -110, -44, -128, -2, -126);
      ctx.bezierCurveTo(44, -126, 82, -108, 78, -32);
      ctx.bezierCurveTo(76, 16, 68, 56, 60, 82); ctx.bezierCurveTo(60, 24, 52, -26, 40, -56);
      ctx.bezierCurveTo(28, -76, 12, -52, -4, -46);
      ctx.bezierCurveTo(-22, -62, -42, -52, -52, -24);
      ctx.bezierCurveTo(-60, 8, -64, 46, -68, 78); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = deepShadow ? 'rgba(220,38,38,0.34)' : 'rgba(248,180,180,0.30)';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(-58, -62); ctx.bezierCurveTo(-68, -16, -62, 26, -56, 56);
      ctx.moveTo(52, -56); ctx.bezierCurveTo(62, -14, 58, 28, 54, 58);
      ctx.stroke();
      ctx.restore();
      return;
    }

    const isIR = mode === 'ir';
    const isWarm = mode === 'warm';
    const isCrimson = mode === 'crimson';
    const isMoon = mode === 'moon' || mode === 'moonlight';
    const skinLit = isIR ? '#a6e6c4' : isCrimson ? '#946e78' : isWarm ? '#eac19e' : isMoon ? '#a3b8d0' : '#96b4d2';
    const skinMid = isIR ? '#4d9270' : isCrimson ? '#492b36' : isWarm ? '#b37f5d' : isMoon ? '#556e88' : '#4a6786';
    const skinShade = isIR ? '#133526' : isCrimson ? '#14070c' : isWarm ? '#563122' : isMoon ? '#1a283a' : '#162538';
    const rimCol = isIR ? 'rgba(134,239,172,0.74)' : isCrimson ? 'rgba(239,68,68,0.68)' : isWarm ? 'rgba(254,240,138,0.72)' : isMoon ? 'rgba(186,230,253,0.72)' : 'rgba(56,189,248,0.76)';
    const hairBase = isIR ? '#061811' : '#080c14';
    const turnX = (pose === 'three_quarter_right' || pose === 'lying_side') ? 10 : 0;

    // 1. Layered organic hair silhouette (natural asymmetry & volume, clinging when wet)
    ctx.fillStyle = hairBase; ctx.strokeStyle = INK; ctx.lineWidth = 4.0;
    ctx.beginPath();
    if (wet) {
      ctx.moveTo(-80, -48); ctx.bezierCurveTo(-92, 12, -88, 96, -70, 184);
      ctx.lineTo(-48, 158); ctx.lineTo(-28, 188); ctx.lineTo(30, 184); ctx.lineTo(50, 160); ctx.lineTo(72, 190);
      ctx.bezierCurveTo(92, 94, 90, 10, 82, -48);
      ctx.bezierCurveTo(78, -124, 38, -138, -4, -136);
      ctx.bezierCurveTo(-46, -134, -78, -118, -80, -48);
    } else {
      const sway = Math.sin(t * 2.2) * (isIR ? 6 : 2);
      ctx.moveTo(-94, -44); ctx.bezierCurveTo(-120 - sway, 18, -112 - sway, 98, -82, 188);
      ctx.lineTo(-54, 156); ctx.lineTo(-26, 188); ctx.lineTo(28, 182); ctx.lineTo(54, 154); ctx.lineTo(82 + sway, 182);
      ctx.bezierCurveTo(108 + sway, 100, 104, 18, 86, -48);
      ctx.bezierCurveTo(72, -128, 28, -142, -14, -140);
      ctx.bezierCurveTo(-56, -136, -86, -112, -94, -44);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Subtle rim/sheen hair wave strokes
    ctx.strokeStyle = wet ? (isWarm ? 'rgba(255,246,196,0.44)' : 'rgba(186,230,253,0.34)') : 'rgba(255,255,255,0.13)';
    ctx.lineWidth = wet ? 2.2 : 1.7;
    ctx.beginPath();
    ctx.moveTo(-72, -58); ctx.bezierCurveTo(-86, 12, -78, 72, -68, 128);
    ctx.moveTo(66, -50); ctx.bezierCurveTo(80, 14, 74, 74, 66, 124);
    ctx.stroke();

    // 2. Slender neck + chin cast shadow
    ctx.fillStyle = skinShade; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(-24 + turnX * 0.2, 82); ctx.lineTo(-36, 156); ctx.lineTo(36, 156); ctx.lineTo(24 + turnX * 0.2, 82); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(0,0,0,0.48)';
    ctx.beginPath(); ctx.ellipse(turnX * 0.3, 96, 25, 12, 0, 0, Math.PI * 2); ctx.fill();

    // 3. Sculpted asymmetric jaw/cheekbone face contour
    const keyOff = keySide === 'right' ? 28 : keySide === 'top' ? 0 : -28;
    const fg = ctx.createRadialGradient(keyOff + turnX, -34, 8, 0, 14, 134);
    fg.addColorStop(0, skinLit); fg.addColorStop(0.56, skinMid); fg.addColorStop(1, skinShade);
    ctx.fillStyle = fg; ctx.strokeStyle = INK; ctx.lineWidth = 4.0;
    ctx.beginPath();
    ctx.moveTo(-64 + turnX * 0.3, -40);
    ctx.bezierCurveTo(-70 + turnX * 0.3, 18, -54 + turnX * 0.5, 72, -26 + turnX * 0.8, 102);
    ctx.quadraticCurveTo(turnX, 120, 30 + turnX * 0.5, 100);
    ctx.bezierCurveTo(54, 72, 68, 18, 65, -40);
    ctx.bezierCurveTo(60, -106, 28, -118, -2, -117);
    ctx.bezierCurveTo(-36, -116, -62, -102, -64 + turnX * 0.3, -40);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // 4. Directional chiaroscuro shadow + subtle cheekbone crosshatching
    ctx.save(); ctx.clip();
    if (keySide === 'left') {
      const shG = ctx.createLinearGradient(-12 + turnX, 0, 78, 0);
      shG.addColorStop(0, 'rgba(0,0,0,0)'); shG.addColorStop(0.55, 'rgba(3,7,18,0.48)'); shG.addColorStop(1, 'rgba(2,5,14,0.82)');
      ctx.fillStyle = shG; ctx.fillRect(-14 + turnX, -128, 100, 260);
      ctx.strokeStyle = rimCol; ctx.lineWidth = 4.8;
      ctx.beginPath(); ctx.moveTo(-62 + turnX * 0.3, -38); ctx.bezierCurveTo(-68 + turnX * 0.3, 20, -52 + turnX * 0.5, 72, -22 + turnX * 0.8, 100); ctx.stroke();
    } else if (keySide === 'right') {
      const shG = ctx.createLinearGradient(-78, 0, 12, 0);
      shG.addColorStop(0, 'rgba(2,6,14,0.82)'); shG.addColorStop(0.45, 'rgba(3,8,18,0.44)'); shG.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = shG; ctx.fillRect(-86, -128, 100, 260);
      ctx.strokeStyle = rimCol; ctx.lineWidth = 4.6;
      ctx.beginPath(); ctx.moveTo(63, -38); ctx.bezierCurveTo(66, 20, 50, 72, 24, 100); ctx.stroke();
    }
    // Delicate hollow cheekbone lines (graphic-novel horror craft!)
    ctx.strokeStyle = 'rgba(10,8,14,0.34)'; ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-48 + turnX * 0.5, 24); ctx.quadraticCurveTo(-34 + turnX * 0.5, 42, -24 + turnX * 0.5, 58);
    ctx.moveTo(46, 24); ctx.quadraticCurveTo(32, 42, 22, 58);
    ctx.stroke();
    if (o.deepShadow) {
      ctx.fillStyle = 'rgba(8,2,5,0.42)'; ctx.fillRect(-80, -130, 160, 260);
    }
    ctx.restore();

    // 5. Sculpted almond eyes (shadowed sockets, asymmetric brows — NO flat circles!)
    const eyeY = -10;
    const glanceX = state === 'listening' ? 4 : state === 'grab_wake' ? -3 : pose === 'lying_side' ? 4 : 0;
    for (const side of [-1, 1]) {
      const ex = side * 26 + turnX * 0.85;
      const sg = ctx.createRadialGradient(ex, eyeY + 3, 2, ex, eyeY + 3, isCreepy ? 34 : 26);
      sg.addColorStop(0, isCreepy ? 'rgba(6,3,8,0.88)' : 'rgba(14,12,24,0.56)');
      sg.addColorStop(1, 'rgba(6,3,8,0)');
      ctx.fillStyle = sg; ctx.beginPath(); ctx.ellipse(ex, eyeY + 3, 30, isCreepy ? 20 : 15, side * -0.06, 0, Math.PI * 2); ctx.fill();

      const eh = (state === 'climax_stare' || state === 'grab_wake' || state === 'shaking' || state === 'urgent_shout') ? 10.6 : 8.6;
      const innerTilt = side === -1 ? 2.5 : -2.5;
      ctx.fillStyle = isIR ? '#c6f6dc' : '#dce3ea'; ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(ex - 19, eyeY + 2 + (side === 1 ? innerTilt : 0));
      ctx.quadraticCurveTo(ex, eyeY - eh - 3, ex + 19, eyeY + 2 + (side === -1 ? innerTilt : 0));
      ctx.quadraticCurveTo(ex, eyeY + eh * 0.82, ex - 19, eyeY + 2 + (side === 1 ? innerTilt : 0));
      ctx.closePath(); ctx.fill(); ctx.stroke();

      if (isIR) {
        ctx.fillStyle = '#041912'; ctx.beginPath(); ctx.arc(ex + glanceX, eyeY + 1, 7.6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = isCreepy ? '#ffffff' : '#bbf7d0';
        ctx.shadowColor = '#86efac'; ctx.shadowBlur = isCreepy ? 14 : 8;
        ctx.beginPath(); ctx.arc(ex + glanceX, eyeY + 1, isCreepy ? 3.8 : 3.0, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
      } else if (state === 'climax_stare') {
        ctx.strokeStyle = 'rgba(200,40,40,0.62)'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(ex - 16, eyeY + 2); ctx.lineTo(ex - 8, eyeY); ctx.moveTo(ex + 16, eyeY + 2); ctx.lineTo(ex + 8, eyeY); ctx.stroke();
        ctx.fillStyle = '#6f8f92'; ctx.beginPath(); ctx.arc(ex, eyeY, 7.4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#020617'; ctx.beginPath(); ctx.arc(ex, eyeY, 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,225,225,0.85)'; ctx.beginPath(); ctx.arc(ex - 2, eyeY - 2, 1.4, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = '#2d1c14'; ctx.beginPath(); ctx.arc(ex + glanceX, eyeY + 1, 7.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#020617'; ctx.beginPath(); ctx.arc(ex + glanceX, eyeY + 1, 3.6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.arc(ex + glanceX - 2, eyeY - 2, 1.8, 0, Math.PI * 2); ctx.fill();
      }
      // Upper almond lash line + crease
      ctx.strokeStyle = INK; ctx.lineWidth = 4.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(ex - 20, eyeY + 2 + (side === 1 ? innerTilt : 0)); ctx.quadraticCurveTo(ex, eyeY - eh - 4, ex + 20, eyeY + 2 + (side === -1 ? innerTilt : 0)); ctx.stroke();
      ctx.strokeStyle = 'rgba(10,8,16,0.45)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(ex - 14, eyeY - eh - 8); ctx.quadraticCurveTo(ex, eyeY - eh - 12, ex + 14, eyeY - eh - 7); ctx.stroke();
      // Expressive asymmetric brows
      ctx.strokeStyle = isIR ? '#061c14' : '#0b0e17'; ctx.lineWidth = 3.6;
      ctx.beginPath();
      if (state === 'pleading' || state === 'grab_wake' || state === 'shaking' || state === 'urgent_shout') {
        ctx.moveTo(ex - side * 16, eyeY - 28); ctx.quadraticCurveTo(ex, eyeY - 21, ex + side * 17, eyeY - 15);
      } else if (state === 'climax_stare') {
        ctx.moveTo(ex - side * 18, eyeY - 19); ctx.quadraticCurveTo(ex, eyeY - 27, ex + side * 16, eyeY - 24);
      } else {
        ctx.moveTo(ex - 17, eyeY - 22 - (side === 1 ? 2 : 0)); ctx.quadraticCurveTo(ex, eyeY - 26, ex + 17, eyeY - 21);
      }
      ctx.stroke();
    }

    // 6. Refined nose bridge
    ctx.strokeStyle = skinShade; ctx.lineWidth = 2.3;
    ctx.beginPath(); ctx.moveTo(-1 + turnX * 0.8, -5); ctx.quadraticCurveTo(-5 + turnX, 18, -2 + turnX * 0.9, 30); ctx.stroke();
    ctx.fillStyle = 'rgba(18,8,12,0.42)';
    ctx.beginPath(); ctx.ellipse(-5 + turnX * 0.9, 32, 3.5, 1.8, 0.2, 0, Math.PI * 2); ctx.ellipse(5 + turnX * 0.9, 32, 3.5, 1.8, -0.2, 0, Math.PI * 2); ctx.fill();

    // 7. Curved organic side-swept bangs OR clinging wet strands hugging temples/collarbone!
    ctx.fillStyle = hairBase;
    if (wet) {
      ctx.beginPath();
      ctx.moveTo(-76, -34); ctx.bezierCurveTo(-80, -108, -42, -126, -4, -124);
      ctx.bezierCurveTo(42, -124, 78, -104, 76, -34);
      ctx.bezierCurveTo(72, 16, 62, 58, 54, 88); ctx.bezierCurveTo(54, 24, 46, -24, 34, -52);
      ctx.bezierCurveTo(22, -74, 8, -44, -6, -36);
      ctx.bezierCurveTo(-20, -64, -36, -56, -46, -20);
      ctx.bezierCurveTo(-54, 18, -58, 56, -66, 86);
      ctx.closePath(); ctx.fill();
      // Subtle glossy wet sheen curved along clumps (NO floating cartoon teardrops!)
      ctx.strokeStyle = isWarm ? 'rgba(255,248,205,0.46)' : 'rgba(204,232,252,0.34)';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(-54, -58); ctx.bezierCurveTo(-64, -12, -58, 30, -52, 62);
      ctx.moveTo(-20, -76); ctx.quadraticCurveTo(-28, -48, -16, -26);
      ctx.moveTo(26, -72); ctx.quadraticCurveTo(36, -42, 30, -18);
      ctx.moveTo(50, -52); ctx.bezierCurveTo(60, -10, 56, 30, 50, 62);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(-74, -34); ctx.bezierCurveTo(-78, -106, -46, -124, -16, -122);
      ctx.bezierCurveTo(30, -122, 74, -100, 74, -34);
      ctx.bezierCurveTo(72, 8, 66, 36, 58, 56); ctx.bezierCurveTo(56, 4, 44, -46, 26, -66);
      ctx.quadraticCurveTo(8, -44, -12, -62);
      ctx.bezierCurveTo(-34, -48, -50, -40, -62, 46);
      ctx.closePath(); ctx.fill();
    }

    // 8. Subtle chilling human expression (ZERO brick-grid shark demon!)
    if (state === 'climax_stare') {
      // Closed cold slight asymmetric knowing smile — haunting & ambiguous 50/50!
      ctx.strokeStyle = INK; ctx.lineWidth = 4.0; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-36, 62); ctx.bezierCurveTo(-12, 78, 18, 76, 38, 56); ctx.stroke();
      ctx.fillStyle = 'rgba(28,8,14,0.42)';
      ctx.beginPath(); ctx.moveTo(-24, 66); ctx.quadraticCurveTo(4, 74, 24, 64); ctx.quadraticCurveTo(2, 68, -24, 66); ctx.fill();
    } else if (state === 'ir_lifted' || state === 'ir_uncanny') {
      ctx.strokeStyle = isMoon ? '#0f172a' : '#072419'; ctx.lineWidth = 3.6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-26, 64); ctx.quadraticCurveTo(0, 72, 26, 62); ctx.stroke();
    } else if (state === 'pleading' || state === 'urgent_shout' || state === 'shaking') {
      const mOpen = (state === 'urgent_shout' ? 11 : 7) + Math.abs(Math.sin(t * 11)) * 4;
      ctx.fillStyle = isIR ? '#062018' : '#3a121a'; ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.ellipse(turnX * 0.8, 65, 18, mOpen, 0.03, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = isIR ? '#d1fae5' : '#e2e8f0'; ctx.fillRect(-10 + turnX * 0.8, 65 - mOpen + 2, 20, 3.6);
    } else if (state === 'grab_wake') {
      ctx.fillStyle = '#361018'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(turnX * 0.8, 65, 14, 8.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e2e8f0'; ctx.fillRect(-8 + turnX * 0.8, 57, 16, 3.4);
    } else {
      ctx.strokeStyle = isIR ? '#0b3526' : '#421c22'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-15 + turnX * 0.8, 66); ctx.quadraticCurveTo(turnX * 0.8, 68, 15 + turnX * 0.8, 66); ctx.stroke();
    }
    ctx.restore();
  }

  // ---- ELONGATED 1:6.5 ADULT MONITOR NORA (supports mode: 'ir' | 'moonlight' + varied poses!) ----
  function drawTallMonitorNora(ctx, footX, footY, totalH, state, t, opts) {
    const o = opts || {};
    const isLifted = state === 'baby_lifted';
    const isMoon = o.mode === 'moonlight';
    const isReach = state === 'crib_reach';
    const sc = totalH / 410;
    ctx.save();
    ctx.translate(footX, footY);
    ctx.scale(sc, sc);

    // Long forward projected floor shadow cast by window backlighting!
    ctx.fillStyle = 'rgba(0,0,0,0.58)';
    ctx.beginPath(); ctx.ellipse(2, 4, 52, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-40, 2); ctx.lineTo(42, 2); ctx.lineTo(-10, 96); ctx.lineTo(-110, 96); ctx.closePath(); ctx.fill();

    // Grounded slippers + ankles
    ctx.fillStyle = isMoon ? '#0c1626' : '#09241a'; ctx.strokeStyle = INK; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.ellipse(-18, 0, 14, 7, 0, 0, Math.PI * 2); ctx.ellipse(18, 0, 14, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = isMoon ? '#7b93ad' : '#589c7c';
    ctx.fillRect(-23, -44, 11, 44); ctx.fillRect(12, -44, 11, 44);

    // Long draped nightgown w/ window rim backlight edge!
    const gownG = ctx.createLinearGradient(-46, -320, 48, -40);
    if (isMoon) { gownG.addColorStop(0, '#101d30'); gownG.addColorStop(0.55, '#1b304d'); gownG.addColorStop(1, '#09121e'); }
    else { gownG.addColorStop(0, '#0a291f'); gownG.addColorStop(0.55, '#134434'); gownG.addColorStop(1, '#071b14'); }
    ctx.fillStyle = gownG; ctx.strokeStyle = INK; ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(-18, -328);
    ctx.bezierCurveTo(-48, -324, -56, -296, -54, -264);
    ctx.quadraticCurveTo(-44, -196, -52, -42);
    ctx.lineTo(52, -42);
    ctx.quadraticCurveTo(44, -196, 54, -264);
    ctx.bezierCurveTo(56, -296, 48, -324, 18, -328);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Cool window rim highlight along right shoulder/hem
    ctx.strokeStyle = isMoon ? 'rgba(186,230,253,0.62)' : 'rgba(134,239,172,0.52)'; ctx.lineWidth = 3.6;
    ctx.beginPath(); ctx.moveTo(26, -322); ctx.bezierCurveTo(52, -310, 56, -278, 52, -238); ctx.quadraticCurveTo(46, -158, 50, -48); ctx.stroke();
    ctx.strokeStyle = isMoon ? 'rgba(186,230,253,0.14)' : 'rgba(134,239,172,0.14)'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(-24, -290); ctx.quadraticCurveTo(-18, -170, -28, -46); ctx.moveTo(22, -286); ctx.quadraticCurveTo(16, -166, 26, -46); ctx.stroke();

    // Varied arm poses: reaching left gently toward crib (#02), hanging w/ slight bend (#09), OR bent elbows cradling Mia!
    if (!isLifted) {
      const armCol = isMoon ? '#14243a' : '#0d3426';
      const handCol = isMoon ? '#a3bcd6' : '#8ad4b0';
      ctx.fillStyle = armCol; ctx.strokeStyle = INK; ctx.lineWidth = 3.8;
      // Left arm (reaches left over crib on #02!)
      ctx.beginPath();
      if (isReach) {
        ctx.moveTo(-46, -296); ctx.quadraticCurveTo(-76, -258, -110, -240);
        ctx.lineTo(-104, -222); ctx.quadraticCurveTo(-66, -234, -36, -276);
      } else {
        ctx.moveTo(-48, -296); ctx.quadraticCurveTo(-66, -240, -56, -178);
        ctx.lineTo(-40, -178); ctx.quadraticCurveTo(-48, -236, -36, -282);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = handCol;
      ctx.beginPath(); ctx.ellipse(isReach ? -114 : -48, isReach ? -231 : -170, isReach ? 11 : 7, isReach ? 7 : 12, isReach ? -0.35 : -0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Right arm
      ctx.fillStyle = armCol;
      const wave = state === 'urgent_wave' ? Math.sin(t * 9) * 18 : 0;
      ctx.beginPath();
      ctx.moveTo(48, -296); ctx.quadraticCurveTo(66, -238, 56 + wave * 0.4, -176 - wave);
      ctx.lineTo(40 + wave * 0.4, -176 - wave); ctx.quadraticCurveTo(46, -234, 36, -282);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = handCol;
      ctx.beginPath(); ctx.ellipse(48 + wave * 0.4, -168 - wave, 7, 12, 0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    const headTilt = state === 'crib_high_tilt' ? -0.28 : state === 'listening_tilt' ? -0.18 : isReach ? -0.10 : isLifted ? 0.08 : 0;
    drawNoraPortrait(ctx, 0, -356, 0.36, {
      state: (isLifted || o.uncanny) ? 'ir_lifted' : state === 'urgent_wave' ? 'urgent_shout' : state === 'crib_high_tilt' ? 'listening' : 'pleading',
      mode: isMoon ? 'moonlight' : 'ir', t, wet: false, keySide: 'right', rotRad: headTilt
    });

    // Cradled organic diagonal Mia + bent elbow cradling arms drawn strictly IN FRONT!
    if (isLifted) {
      const armCol = isMoon ? '#14243a' : '#0e3628';
      const handCol = isMoon ? '#b4cce4' : '#9ee8c0';
      // Back upper arm curve wrapping under Mia's head
      ctx.fillStyle = armCol; ctx.strokeStyle = INK; ctx.lineWidth = 3.8;
      ctx.beginPath(); ctx.moveTo(-48, -298); ctx.quadraticCurveTo(-76, -250, -48, -214); ctx.lineTo(-28, -226); ctx.quadraticCurveTo(-50, -250, -34, -284); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(48, -298); ctx.quadraticCurveTo(78, -246, 46, -206); ctx.lineTo(28, -222); ctx.quadraticCurveTo(52, -248, 34, -284); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Diagonal organic swaddled infant nestled high across Nora's chest!
      drawSculptedMia(ctx, -4, -244 + Math.sin(t * 2.2) * 1.4, 0.78, -22, isMoon ? 'moonlight' : 'ir');
      // Foreground bent forearms & curved fingers cradling Mia securely!
      ctx.fillStyle = armCol;
      ctx.beginPath(); ctx.moveTo(-50, -224); ctx.quadraticCurveTo(-22, -206, 12, -224); ctx.lineTo(8, -240); ctx.quadraticCurveTo(-22, -224, -44, -238); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(48, -216); ctx.quadraticCurveTo(18, -198, -22, -214); ctx.lineTo(-18, -230); ctx.quadraticCurveTo(16, -216, 42, -232); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = handCol; ctx.lineWidth = 2.0;
      for (let fi = 0; fi < 3; fi++) {
        ctx.beginPath(); ctx.roundRect(-24 + fi * 6, -224 + fi * 2, 13, 5, 2.5); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.roundRect(10 - fi * 6, -236 + fi * 2, 13, 5, 2.5); ctx.fill(); ctx.stroke();
      }
    }
    ctx.restore();
  }

  // ---- 3/4 PERSPECTIVE SLATTED CRIB (obeying floor VP & mode: 'ir' | 'moonlight'!) ----
  function drawCrib3D(ctx, x, y, w, h, t, hasBaby, isBillow, highlightEmpty, mode) {
    const isMoon = mode === 'moonlight';
    const cDark = isMoon ? '#0f1f32' : '#0c2f23';
    const cMid  = isMoon ? '#1e3652' : '#144936';
    const cLit  = isMoon ? '#2a4a6e' : '#1e5f48';
    const mCol  = isMoon ? (highlightEmpty ? '#263c54' : '#4a6b8c') : (highlightEmpty ? '#1c4d3c' : '#317a5e');
    const mobCol = isMoon ? '#bae6fd' : '#86efac';
    ctx.save();
    // Converge depth toward upper-right vanishing point (real perspective matching floor!)
    const dx = w * 0.22, dy = -h * 0.26;
    ctx.fillStyle = 'rgba(0,0,0,0.52)';
    for (const [lx, ly] of [[x + 8, y + h + 4], [x + w - 8, y + h + 4], [x + dx + 8, y + h + dy + 4], [x + w + dx - 8, y + h + dy + 4]]) {
      ctx.beginPath(); ctx.ellipse(lx, ly, 20, 7, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath(); ctx.ellipse(x + w * 0.56, y + h - 4, w * 0.56, 18, 0, 0, Math.PI * 2); ctx.fill();

    // Back wall rail
    ctx.fillStyle = cDark; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2.6, w * 0.007);
    ctx.fillRect(x + dx, y + dy, w, h * 0.08); ctx.strokeRect(x + dx, y + dy, w, h * 0.08);
    for (let sx = x + dx + w * 0.10; sx < x + dx + w * 0.92; sx += w * 0.10) {
      ctx.fillStyle = '#07141e'; ctx.fillRect(sx - 3, y + dy + h * 0.08, 6, h * 0.60);
    }

    // Recessed fitted mattress slab w/ thickness
    ctx.fillStyle = mCol;
    ctx.beginPath();
    ctx.moveTo(x + 10, y + h * 0.58); ctx.lineTo(x + w - 10, y + h * 0.58);
    ctx.lineTo(x + w + dx - 10, y + h * 0.58 + dy); ctx.lineTo(x + dx + 10, y + h * 0.58 + dy);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    if (hasBaby) {
      drawSculptedMia(ctx, x + w * 0.50 + dx * 0.35, y + h * 0.44 + dy * 0.35 + Math.sin(t * 2.2) * 1.4, w / 290, -10, mode);
    } else {
      // Crumpled kicked-back empty blanket on mattress
      ctx.fillStyle = isMoon ? '#94b2d0' : '#86efac'; ctx.globalAlpha = 0.56;
      ctx.beginPath(); ctx.moveTo(x + w * 0.24, y + h * 0.52); ctx.quadraticCurveTo(x + w * 0.46, y + h * 0.38, x + w * 0.72, y + h * 0.50); ctx.lineTo(x + w * 0.56, y + h * 0.60); ctx.lineTo(x + w * 0.18, y + h * 0.56); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 1;
    }

    // Angled right side rail
    ctx.fillStyle = cMid;
    ctx.beginPath(); ctx.moveTo(x + w, y + h * 0.36); ctx.lineTo(x + w + dx, y + h * 0.36 + dy); ctx.lineTo(x + w + dx, y + h + dy); ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill(); ctx.stroke();

    // Front corner posts + slats
    ctx.fillStyle = cLit;
    ctx.fillRect(x, y + h * 0.36, 14, h * 0.64 + 4); ctx.strokeRect(x, y + h * 0.36, 14, h * 0.64 + 4);
    ctx.fillRect(x + w - 14, y + h * 0.36, 14, h * 0.64 + 4); ctx.strokeRect(x + w - 14, y + h * 0.36, 14, h * 0.64 + 4);
    ctx.fillRect(x, y + h * 0.36, w, h * 0.08);
    ctx.fillRect(x, y + h * 0.80, w, h * 0.10);
    for (let sx = x + w * 0.10; sx < x + w * 0.92; sx += w * 0.105) {
      ctx.fillStyle = cMid; ctx.fillRect(sx - 3, y + h * 0.44, 6, h * 0.36);
    }
    ctx.strokeRect(x, y + h * 0.36, w, h * 0.54);

    // Spinning wind-up mobile
    const sway = Math.sin(t * (isBillow ? 3.2 : 1.3)) * (isBillow ? 0.18 : 0.06);
    ctx.save(); ctx.translate(x + w * 0.50 + dx * 0.4, y - h * 0.24); ctx.rotate(sway);
    ctx.strokeStyle = mobCol; ctx.lineWidth = Math.max(1.8, w * 0.006);
    ctx.beginPath(); ctx.moveTo(0, -h * 0.28); ctx.lineTo(0, 0); ctx.moveTo(-w * 0.22, 0); ctx.lineTo(w * 0.22, 0); ctx.stroke();
    for (let i = -1; i <= 1; i++) {
      const mx = i * w * 0.20 + Math.sin(t * 1.4 + i) * 5;
      ctx.beginPath(); ctx.moveTo(mx, 0); ctx.lineTo(mx, h * 0.13); ctx.stroke();
      ctx.fillStyle = i === 0 ? '#fef08a' : mobCol;
      ctx.beginPath(); ctx.arc(mx, h * 0.17, Math.max(4, w * 0.020), 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    ctx.restore();
  }

  // ---- PERSISTENT BEDROOM BACKGROUND (showWindow=false on handheld/macro shots -> ZERO indoor rain!) ----
  function drawPersistentBedroomBg(ctx, mode, t, opts) {
    const o = opts || {};
    const ox = o.offsetX || 0;
    const showWindow = o.showWindow !== false;
    const showLamp = o.showLamp !== false;
    const isWarm = mode === 'warm';
    const isCrimson = mode === 'crimson';
    const isMoon = mode === 'moon';

    const wg = ctx.createLinearGradient(0, 0, W, H);
    if (isWarm) { wg.addColorStop(0, '#442b14'); wg.addColorStop(0.55, '#1e1208'); wg.addColorStop(1, '#090603'); }
    else if (isCrimson) { wg.addColorStop(0, '#2a060e'); wg.addColorStop(0.52, '#100207'); wg.addColorStop(1, '#040103'); }
    else if (isMoon) { wg.addColorStop(0, '#0a1628'); wg.addColorStop(0.55, '#050b16'); wg.addColorStop(1, '#020408'); }
    else { wg.addColorStop(0, '#09182c'); wg.addColorStop(0.55, '#040a16'); wg.addColorStop(1, '#020408'); }
    ctx.fillStyle = wg; ctx.fillRect(0, 0, W, H);
    drawWallHatching(ctx, 0, 0, W, 1280, 0.12, 48);

    // Off-screen warm golden tungsten spill when showLamp=false (#13 matches nightstand lamp proximity!)
    if (isWarm && !showLamp) {
      const wgRight = ctx.createRadialGradient(980, 560, 40, 620, 680, 760);
      wgRight.addColorStop(0, 'rgba(254,240,138,0.42)'); wgRight.addColorStop(0.55, 'rgba(217,119,6,0.16)'); wgRight.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = wgRight; ctx.fillRect(0, 0, W, H);
    }

    ctx.save();
    ctx.translate(ox, 0);
    if (showWindow) {
      ctx.fillStyle = isWarm ? '#101520' : '#050d1a'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
      ctx.fillRect(10, 420, 146, 356); ctx.strokeRect(10, 420, 146, 356);
      drawRainStreaks(ctx, 14, 424, 138, 348, t, 20, isWarm ? 'rgba(254,240,138,0.24)' : 'rgba(186,230,253,0.38)', -14, 660, 1.8);
    }
    // Persistent paneled walnut headboard
    drawWoodGrainRect(ctx, 178, 460, 588, 420, isWarm ? '#3d2818' : isCrimson ? '#1f0e13' : '#141720', 'rgba(0,0,0,0.48)', isWarm ? 'rgba(254,240,138,0.09)' : 'rgba(125,211,252,0.06)', 16, true);
    ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.strokeRect(178, 460, 588, 420);
    if (showLamp) {
      ctx.fillStyle = isWarm ? '#785a28' : '#161b26';
      ctx.fillRect(838, 636, 16, 180);
      ctx.fillStyle = isWarm ? '#fef08a' : '#1a1c24';
      ctx.beginPath(); ctx.moveTo(784, 640); ctx.lineTo(812, 534); ctx.lineTo(880, 534); ctx.lineTo(908, 640); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  // ---- UNIFIED BEDROOM NIGHTSTAND (tapered legs, realistic 2:41 clock, pull-chain, amber monitor rim!) ----
  function drawUnifiedNightstandRoom(ctx, lit, p, t, opts) {
    const o = opts || {};
    const zoomToLamp = !!o.zoomToLamp;
    const isKill = !!o.isKill;

    const wg = ctx.createLinearGradient(0, 0, W, 1200);
    if (lit) { wg.addColorStop(0, '#fef08a'); wg.addColorStop(0.28, '#92400e'); wg.addColorStop(0.72, '#241308'); wg.addColorStop(1, '#090503'); }
    else if (isKill) { wg.addColorStop(0, '#300711'); wg.addColorStop(0.55, '#100307'); wg.addColorStop(1, '#040103'); }
    else { wg.addColorStop(0, '#081224'); wg.addColorStop(0.55, '#0e192e'); wg.addColorStop(1, '#050912'); }
    ctx.fillStyle = wg; ctx.fillRect(0, 0, W, H);
    drawWallHatching(ctx, 0, 0, W, 1180, 0.13, 56);

    ctx.save();
    if (zoomToLamp) {
      if (isKill) {
        // Distinct tighter Dutch-tilted kill shot (visibly different angle from #12!)
        ctx.translate(W * 0.5, H * 0.44); ctx.rotate(-0.036); ctx.translate(-W * 0.5, -H * 0.44);
        ctx.translate(-194, -276); ctx.scale(1.26, 1.26);
      } else {
        ctx.translate(-156, -258); ctx.scale(1.21, 1.21);
      }
    }

    ctx.strokeStyle = 'rgba(0,0,0,0.48)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(106, 0); ctx.lineTo(106, 1120); ctx.stroke();
    drawPerspectiveFloor(ctx, 1120, 468, 520, '#141016', '#0c1018', 12);

    // Rain window left (STRICTLY clipped inside glass!)
    ctx.fillStyle = '#050d1a'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
    ctx.fillRect(128, 496, 268, 308); ctx.strokeRect(128, 496, 268, 308);
    drawRainStreaks(ctx, 132, 500, 260, 300, t, 28, lit ? 'rgba(254,240,138,0.24)' : 'rgba(186,230,253,0.48)', -16, 700, 1.9);
    drawGlassDrops(ctx, 132, 500, 260, 300, t, 14);
    ctx.fillStyle = '#121b2c';
    ctx.beginPath(); ctx.moveTo(104, 486); ctx.lineTo(170, 486); ctx.quadraticCurveTo(144, 650, 166, 846); ctx.lineTo(94, 846); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(364, 486); ctx.lineTo(426, 486); ctx.quadraticCurveTo(404, 650, 420, 846); ctx.lineTo(352, 846); ctx.closePath(); ctx.fill(); ctx.stroke();

    if (lit) {
      const cone = ctx.createLinearGradient(714, 540, 714, 1180);
      cone.addColorStop(0, 'rgba(254,249,195,0.50)'); cone.addColorStop(1, 'rgba(251,191,36,0)');
      ctx.fillStyle = cone;
      ctx.beginPath(); ctx.moveTo(570, 662); ctx.lineTo(858, 662); ctx.lineTo(1060, 1180); ctx.lineTo(320, 1180); ctx.closePath(); ctx.fill();
      drawDustMotes(ctx, 714, 820, 360, 320, t, 22);
    }

    // LEGGED 3/4 OAK NIGHTSTAND (tapered legs + recessed side apron + grounded shadows!)
    ctx.fillStyle = 'rgba(0,0,0,0.62)';
    ctx.beginPath(); ctx.ellipse(478, 1300, 384, 24, 0, 0, Math.PI * 2); ctx.fill();
    // Tapered front & recessed rear wooden legs
    ctx.fillStyle = lit ? '#362115' : '#21140e'; ctx.strokeStyle = INK; ctx.lineWidth = 5.5;
    for (const [lx, lw] of [[186, 36], [738, 36]]) {
      ctx.beginPath(); ctx.moveTo(lx, 1170); ctx.lineTo(lx + lw, 1170); ctx.lineTo(lx + lw - 6, 1296); ctx.lineTo(lx + 6, 1296); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    drawWoodGrainRect(ctx, 162, 868, 636, 306, lit ? '#4f3321' : '#322016', 'rgba(0,0,0,0.44)', 'rgba(255,210,165,0.08)', 16, true);
    ctx.strokeStyle = INK; ctx.lineWidth = 6.5; ctx.strokeRect(162, 868, 636, 306);
    drawWoodGrainRect(ctx, 128, 832, 704, 38, lit ? '#68432b' : '#4a3122', 'rgba(0,0,0,0.42)', 'rgba(255,218,175,0.12)', 10, false);
    ctx.strokeRect(128, 832, 704, 38);
    // Double drawer molding & brushed brass pulls
    for (const dy of [900, 1036]) {
      ctx.fillStyle = 'rgba(0,0,0,0.38)'; ctx.fillRect(194, dy, 572, 10);
      ctx.strokeStyle = 'rgba(0,0,0,0.58)'; ctx.lineWidth = 4.2; ctx.strokeRect(194, dy, 572, 118);
      const pullG = ctx.createLinearGradient(0, dy + 46, 0, dy + 68);
      pullG.addColorStop(0, '#fef08a'); pullG.addColorStop(0.45, '#b88a28'); pullG.addColorStop(1, '#583b0e');
      ctx.fillStyle = pullG; ctx.strokeStyle = INK; ctx.lineWidth = 3.0;
      ctx.beginPath(); ctx.roundRect(430, dy + 48, 100, 18, 6); ctx.fill(); ctx.stroke();
    }

    // Realistic-scale 2:41 LED digital clock (158x74 — ~58% of monitor height!)
    const cg = ctx.createRadialGradient(288, 808, 10, 288, 822, 146);
    cg.addColorStop(0, 'rgba(239,68,68,0.46)'); cg.addColorStop(1, 'rgba(239,68,68,0)');
    ctx.fillStyle = cg; ctx.fillRect(140, 706, 290, 180);
    ctx.fillStyle = 'rgba(0,0,0,0.62)'; ctx.beginPath(); ctx.ellipse(294, 832, 86, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0b0f17'; ctx.strokeStyle = INK; ctx.lineWidth = 5.0;
    ctx.beginPath(); ctx.roundRect(210, 756, 158, 74, 10); ctx.fill(); ctx.stroke();
    drawLedTime(ctx, 228, 772, '2:41', 25, 42, '#ff4d4d');

    // Baby monitor resting beside lamp — catches warm amber rim glow along right bezel & antenna when LIT!
    const wakeOn = o.forceMonitorOn ? true : (p > 0.08);
    const pulse = wakeOn ? (o.forceMonitorOn ? 1 : Math.min(1, (p - 0.08) / 0.20)) : 0;
    const mg = ctx.createRadialGradient(508, 742, 18, 508, 756, 260);
    mg.addColorStop(0, `rgba(56,189,248,${0.54 * pulse})`); mg.addColorStop(0.5, `rgba(16,185,129,${0.22 * pulse})`); mg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = mg; ctx.fillRect(240, 500, 540, 400);
    ctx.fillStyle = 'rgba(0,0,0,0.62)'; ctx.beginPath(); ctx.ellipse(518, 832, 104, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1e293b'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.roundRect(434, 564, 18, 86, 8); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(416, 636, 200, 194, 20); ctx.fill(); ctx.stroke();
    if (wakeOn) {
      drawNurseryIRContent(ctx, 434, 654, 164, 122, 'crib_overview', o.temp || '70°F', t, { hideHudText: true, sashClosed: !o.forceMonitorOn });
    } else {
      ctx.fillStyle = '#05080f'; ctx.fillRect(434, 654, 164, 122);
    }
    ctx.strokeStyle = wakeOn ? '#38bdf8' : '#334155'; ctx.lineWidth = 3; ctx.strokeRect(434, 654, 164, 122);
    if (lit) {
      // Warm amber edge highlight reflected from lit bedside lamp!
      ctx.strokeStyle = 'rgba(254,240,138,0.82)'; ctx.lineWidth = 4.2;
      ctx.beginPath(); ctx.moveTo(614, 646); ctx.lineTo(614, 822); ctx.moveTo(451, 566); ctx.lineTo(451, 634); ctx.stroke();
    }

    // Grounded stepped brass lamp + beaded brass pull-chain + rotary knob!
    ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.beginPath(); ctx.ellipse(714, 832, 62, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = lit ? '#ca8a04' : '#684e22'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.ellipse(714, 826, 56, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillRect(702, 654, 24, 168); ctx.strokeRect(702, 654, 24, 168);
    ctx.fillStyle = lit ? '#facc15' : '#856528';
    ctx.beginPath(); ctx.roundRect(692, 668, 44, 38, 8); ctx.fill(); ctx.stroke();
    // Pleated shade
    const sg = ctx.createLinearGradient(628, 534, 800, 662);
    if (lit) { sg.addColorStop(0, '#fef9c3'); sg.addColorStop(0.5, '#fde047'); sg.addColorStop(1, '#ca8a04'); }
    else { sg.addColorStop(0, '#363b45'); sg.addColorStop(0.5, '#242832'); sg.addColorStop(1, '#12151d'); }
    ctx.fillStyle = sg;
    ctx.beginPath(); ctx.moveTo(628, 662); ctx.lineTo(664, 534); ctx.lineTo(764, 534); ctx.lineTo(800, 662); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (lit) {
      const bg = ctx.createRadialGradient(714, 622, 8, 714, 622, 74);
      bg.addColorStop(0, 'rgba(255,255,255,0.88)'); bg.addColorStop(1, 'rgba(254,240,138,0)');
      ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(714, 622, 74, 0, Math.PI * 2); ctx.fill();
    }
    // Distinct beaded brass pull-chain dangling right side + rotary knob!
    const pullDrop = Math.sin(clamp(p / 0.5, 0, 1) * Math.PI) * (zoomToLamp ? 10 : 0);
    ctx.strokeStyle = '#d4af37'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(748, 658); ctx.lineTo(748, 716 + pullDrop); ctx.stroke();
    ctx.fillStyle = '#fde047'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
    for (let bi = 0; bi < 4; bi++) {
      ctx.beginPath(); ctx.arc(748, 670 + bi * 13 + pullDrop * 0.6, 3.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.beginPath(); ctx.ellipse(748, 722 + pullDrop, 7, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.translate(714, 686); ctx.rotate(lit ? 0.5 : -0.45);
    ctx.fillStyle = '#fde047'; ctx.strokeStyle = INK; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.roundRect(0, -8, 38, 16, 5); ctx.fill(); ctx.stroke();
    ctx.restore();
    ctx.restore();

    // Instant 0-2s anomaly in #01: pale waking hand stirring cleanly below nightstand / clear of captions!
    if (o.bedHandStir) {
      const bedG = ctx.createLinearGradient(540, 1000, W, H);
      bedG.addColorStop(0, '#1e304c'); bedG.addColorStop(0.55, '#111b2d'); bedG.addColorStop(1, '#050810');
      ctx.fillStyle = bedG; ctx.strokeStyle = INK; ctx.lineWidth = 6.5;
      ctx.beginPath(); ctx.moveTo(548, H); ctx.quadraticCurveTo(604, 1084, 832, 1008); ctx.lineTo(W, 984); ctx.lineTo(W, H); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(186,230,253,0.16)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(618, 1138); ctx.quadraticCurveTo(758, 1054, 948, 1022); ctx.stroke();

      const stir = easeOutCubic(clamp((p - 0.10) / 0.50, 0, 1));
      ctx.save();
      ctx.translate(792 - stir * 16, 1018 - stir * 14);
      ctx.rotate(-0.22 + Math.sin(t * 4.5) * 0.04);
      ctx.fillStyle = '#0f172a'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.moveTo(118, 18); ctx.lineTo(208, 48); ctx.lineTo(186, 112); ctx.lineTo(96, 78); ctx.closePath(); ctx.fill(); ctx.stroke();
      const hG = ctx.createLinearGradient(-48, -28, 110, 62);
      hG.addColorStop(0, '#dcebf8'); hG.addColorStop(0.58, '#9bb8d4'); hG.addColorStop(1, '#44586e');
      ctx.fillStyle = hG; ctx.strokeStyle = INK; ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.moveTo(106, 20); ctx.bezierCurveTo(64, -12, 14, -22, -26, -10);
      ctx.quadraticCurveTo(-40, 2, -28, 18);
      ctx.bezierCurveTo(8, 36, 56, 62, 100, 74); ctx.closePath(); ctx.fill(); ctx.stroke();
      for (const [bx, by, tx, ty] of [[-18, -14, -56, -8], [-12, 0, -62, 12], [-2, 14, -52, 32], [12, 26, -34, 48]]) {
        ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo((bx + tx) * 0.5, by - 7, tx, ty);
        ctx.quadraticCurveTo(tx + 4, ty + 13, bx + 10, by + 13); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.beginPath(); ctx.moveTo(34, -14); ctx.quadraticCurveTo(10, -40, -18, -34); ctx.quadraticCurveTo(-22, -18, 14, -4); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    // BOTH #12 AND #15s1 enter strictly from the RIGHT (bed side)! Zero crossing over monitor screen!
    if (zoomToLamp) {
      const reach = Math.sin(clamp(p / (isKill ? 0.78 : 0.55), 0, 1) * Math.PI) * 26;
      if (isKill) {
        ctx.save(); ctx.translate(766 - reach, 566); ctx.scale(0.94, 0.94);
        drawIllustratedHand(ctx, 'pinch_wet_right', { skin: '#9db4cb', skinHi: '#d4e6f8', skinSh: '#3d5166', sleeve: '#0e1726', t });
        ctx.restore();
      } else {
        ctx.save(); ctx.translate(756 - reach, 572); ctx.scale(0.92, 0.92);
        drawIllustratedHand(ctx, 'pinch_lamp_right', { skin: '#c89b7f', skinHi: '#ebd0b8', skinSh: '#724c38' });
        ctx.restore();
      }
    }
  }

  // ---- FULL NURSERY IR CONTENT (Aligned VP crib, rug lower half, billowing sheer curtains, bunting y=562!) ----
  function drawNurseryIRContent(ctx, x, y, w, h, state, tempStr, t, opts) {
    const o = opts || {};
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();

    const bg = ctx.createRadialGradient(x + w * 0.46, y + h * 0.34, w * 0.05, x + w * 0.5, y + h * 0.42, Math.max(w, h) * 0.85);
    bg.addColorStop(0, '#1e5f49'); bg.addColorStop(0.50, '#09241b'); bg.addColorStop(1, '#020c08');
    ctx.fillStyle = bg; ctx.fillRect(x, y, w, h);

    ctx.fillStyle = 'rgba(134,239,172,0.03)';
    for (let wx = x; wx < x + w; wx += Math.max(24, w * 0.06)) ctx.fillRect(wx, y, Math.max(10, w * 0.024), h);

    const isFull = !!o.fullBleed;
    const isLifted = state === 'baby_lifted';
    const isHighTilt = state === 'crib_high_tilt';
    const floorY = isFull ? (isHighTilt ? 966 : 936) : (y + h * 0.78);

    // High-angle ceiling security-cam tilt for #09!
    ctx.save();
    if (isFull && isHighTilt) {
      ctx.translate(W * 0.5, 620); ctx.rotate(0.036); ctx.scale(1.06, 1.06); ctx.translate(-W * 0.5, -620);
    }

    // Hardwood floor converging to VP (520, 560) + woven circular nursery rug & toy block shadow filling lower 40%!
    const flG = ctx.createLinearGradient(0, floorY, 0, y + h);
    flG.addColorStop(0, '#144232'); flG.addColorStop(0.32, '#082118'); flG.addColorStop(1, '#030d09');
    ctx.fillStyle = flG; ctx.fillRect(x, floorY, w, (y + h) - floorY);
    if (isFull) {
      ctx.save(); ctx.beginPath(); ctx.rect(x, floorY, w, (y + h) - floorY); ctx.clip();
      for (let i = 0; i <= 10; i++) {
        const botX = lerp(-180, W + 180, i / 10);
        const topX = lerp(520, botX, (floorY - 560) / (H - 560));
        ctx.strokeStyle = 'rgba(2,8,6,0.72)'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(topX, floorY); ctx.lineTo(botX, H); ctx.stroke();
      }
      // Subtle woven oval nursery rug grounding the lower 40% frame (low contrast behind captions!)
      ctx.fillStyle = 'rgba(22,74,56,0.44)'; ctx.strokeStyle = 'rgba(134,239,172,0.14)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(460, floorY + 210, 320, 118, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(460, floorY + 210, 260, 92, 0, 0, Math.PI * 2); ctx.stroke();
      // Diagonal moonlight/storm beam cast across floorboards when window is open
      if (!o.sashClosed) {
        const ml = ctx.createLinearGradient(680, floorY, 220, floorY + 340);
        ml.addColorStop(0, 'rgba(186,230,253,0.22)'); ml.addColorStop(1, 'rgba(186,230,253,0)');
        ctx.fillStyle = ml;
        ctx.beginPath(); ctx.moveTo(576, floorY); ctx.lineTo(860, floorY); ctx.lineTo(480, floorY + 360); ctx.lineTo(140, floorY + 360); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }
    ctx.fillStyle = '#1b5a44'; ctx.fillRect(x, floorY - 12, w, 14);
    ctx.strokeStyle = '#03120c'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(x, floorY); ctx.lineTo(x + w, floorY); ctx.stroke();

    // Wall pennant bunting dropped to y=562 strictly CLEAR BELOW top HUD cards!
    const buntY = isFull ? 562 : (y + h * 0.16);
    ctx.strokeStyle = 'rgba(134,239,172,0.28)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + w * 0.05, buntY); ctx.quadraticCurveTo(x + w * 0.24, buntY + (isFull ? 32 : 10), x + w * 0.44, buntY + 4); ctx.stroke();
    for (let bi = 0; bi < 4; bi++) {
      const bx = x + w * (0.10 + bi * 0.088);
      const by = buntY + (bi === 1 || bi === 2 ? (isFull ? 20 : 6) : 4);
      ctx.fillStyle = 'rgba(110,231,183,0.26)';
      ctx.beginPath(); ctx.moveTo(bx - 10, by); ctx.lineTo(bx + 10, by); ctx.lineTo(bx, by + (isFull ? 26 : 10)); ctx.closePath(); ctx.fill();
    }

    // Window coordinates
    const winX = isFull ? 576 : (x + w * 0.56);
    const winY = isFull ? 512 : (y + h * 0.18);
    const winW = isFull ? 286 : (w * 0.34);
    const winH = isFull ? 320 : (h * 0.42);
    const isClosed = !!o.sashClosed;

    ctx.save();
    if (state === 'window_zoom_2x') {
      if (isFull) {
        ctx.translate(W * 0.44, 670); ctx.scale(1.82, 1.82); ctx.translate(-(winX + winW * 0.46), -(winY + winH * 0.54));
      } else {
        ctx.translate(x + w * 0.52, y + h * 0.52); ctx.scale(1.92, 1.92); ctx.translate(-(winX + winW * 0.48), -(winY + winH * 0.52));
      }
    }

    // Recessed window wall jamb depth + exterior branch silhouette
    ctx.fillStyle = '#0c3326'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(3, w * 0.006);
    if (isFull) { ctx.fillRect(winX - 16, winY - 8, winW + 24, winH + 16); ctx.strokeRect(winX - 16, winY - 8, winW + 24, winH + 16); }
    ctx.fillStyle = isClosed ? '#081a18' : '#010506'; ctx.fillRect(winX, winY, winW, winH);
    const rainY = isClosed ? winY : (winY + winH * 0.24);
    const rainH = isClosed ? winH : (winH * 0.76);
    drawRainStreaks(ctx, winX + 4, rainY, winW - 8, rainH - 4, t, 40, isClosed ? 'rgba(134,239,172,0.24)' : 'rgba(186,230,253,0.72)', -22, 920, Math.max(1.4, w * 0.0034));
    if (isClosed) drawGlassDrops(ctx, winX + 4, winY + 4, winW - 8, winH - 8, t, 14);
    else {
      // Dark exterior branch silhouette swaying past open window
      ctx.strokeStyle = 'rgba(12,32,26,0.92)'; ctx.lineWidth = Math.max(3, w * 0.007);
      ctx.beginPath(); ctx.moveTo(winX + winW, winY + winH * 0.42); ctx.quadraticCurveTo(winX + winW * 0.68 + Math.sin(t * 2.4) * 6, winY + winH * 0.56, winX + winW * 0.44, winY + winH * 0.68); ctx.stroke();
    }

    // Raised sash & consistent billowing pleated sheer curtains across #05s2, #09, #14!
    ctx.strokeStyle = '#03100b'; ctx.lineWidth = Math.max(3.5, w * 0.008);
    ctx.strokeRect(winX, winY, winW, winH);
    const sashH = isClosed ? winH : winH * 0.24;
    ctx.fillStyle = isClosed ? 'rgba(45,123,96,0.22)' : '#2d7b60';
    ctx.fillRect(winX, winY + 4, winW, sashH); ctx.strokeRect(winX, winY + 4, winW, sashH);
    ctx.fillStyle = '#154736'; ctx.fillRect(winX + winW * 0.48, winY + 4, Math.max(3, w * 0.007), sashH);
    if (isClosed) {
      ctx.fillRect(winX, winY + winH * 0.50, winW, Math.max(4, w * 0.009));
    } else {
      ctx.fillStyle = '#33886a'; ctx.fillRect(winX - 10, winY + winH - 6, winW + 20, 14); ctx.strokeRect(winX - 10, winY + winH - 6, winW + 20, 14);
      ctx.fillStyle = 'rgba(186,230,253,0.44)'; ctx.beginPath(); ctx.ellipse(winX + winW * 0.46, winY + winH + 1, winW * 0.34, 6, 0, 0, Math.PI * 2); ctx.fill();
      if (isFull) {
        drawPleatedCurtain(ctx, winX - 6, winY - 2, winH + 54, -1, 46, t, false);
        drawPleatedCurtain(ctx, winX + winW + 6, winY - 2, winH + 54, 1, 56, t, false);
      }
    }

    // Grounded changing table beneath window
    const ctH = isFull ? 82 : h * 0.12;
    ctx.fillStyle = '#0d3325'; ctx.strokeStyle = '#03100b'; ctx.lineWidth = Math.max(2.5, w * 0.005);
    ctx.fillRect(winX - 6, floorY - ctH, winW + 12, ctH); ctx.strokeRect(winX - 6, floorY - ctH, winW + 12, ctH);

    // 3/4 slatted crib aligned to VP (520,560)!
    const cribX = isFull ? (isHighTilt ? 64 : 62) : (x + w * 0.05);
    const cribW = isFull ? (isHighTilt ? 350 : 310) : (w * 0.42);
    const cribH = isFull ? (isHighTilt ? 204 : 182) : (h * 0.25);
    drawCrib3D(ctx, cribX, floorY - cribH + 18, cribW, cribH, t, !isLifted, !isClosed, isLifted && isFull, 'ir');

    // Varied Monitor Nora pose per beat!
    if (!o.skipNora) {
      const nPose = state === 'crib_overview' ? 'crib_reach' : state;
      const nX = isFull ? (isLifted ? 506 : isHighTilt ? 520 : 478) : (x + w * 0.44);
      const nFootY = isFull ? (isLifted ? floorY + 54 : floorY + 32) : (y + h * 0.88);
      const nH = isFull ? (isLifted ? 430 : isHighTilt ? 404 : 386) : (h * 0.66);
      drawTallMonitorNora(ctx, nX, nFootY, nH, nPose, t, { uncanny: isLifted || isHighTilt, mode: 'ir' });
    }
    ctx.restore();
    ctx.restore();

    if (o.intercomActive) {
      ctx.save();
      const ix = isFull ? 68 : (x + 14);
      const iy = isFull ? 506 : (y + h - 42);
      ctx.fillStyle = 'rgba(24,18,4,0.94)'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.roundRect(ix, iy, isFull ? 196 : 112, isFull ? 40 : 26, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fde047'; ctx.font = `900 ${isFull ? 18 : 11}px Consolas, monospace`;
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText('TALK LIVE', ix + (isFull ? 14 : 8), iy + (isFull ? 21 : 14));
      const baseX = ix + (isFull ? 144 : 82), cy = iy + (isFull ? 20 : 13);
      for (let wi = 0; wi < 3; wi++) {
        const wa = 0.28 + 0.72 * Math.abs(Math.sin(t * 9 - wi * 0.9));
        ctx.strokeStyle = `rgba(250,204,21,${wa.toFixed(2)})`; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.arc(baseX, cy, 5 + wi * 8, -0.7, 0.7); ctx.stroke();
      }
      ctx.restore();
    }

    drawScanlines(ctx, x, y, w, h, Math.max(4, Math.floor(h / 100)), 0.12);

    if (!o.hideHudText) {
      const padL = isFull ? 68 : Math.max(12, w * 0.036);
      const topY = o.hudTopY ?? (y + (isFull ? 458 : Math.max(10, w * 0.032)));
      const fSize = isFull ? 26 : Math.max(16, Math.round(w * 0.042));
      ctx.font = `900 ${fSize}px Consolas, monospace`; ctx.textBaseline = 'middle';
      if (Math.sin(t * 5) > -0.3) {
        ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(x + padL + fSize * 0.36, topY + fSize * 0.5, fSize * 0.28, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#bbf7d0'; ctx.textAlign = 'left';
      ctx.fillText('CAM 1 · NURSERY', x + padL + fSize * 0.92, topY + fSize * 0.52);

      const isCold = String(tempStr || '49°F').startsWith('49');
      const tw = fSize * 3.8, th = fSize * 1.54;
      const rightEdge = isFull ? 858 : (x + w - Math.max(12, w * 0.032));
      const tbx = rightEdge - tw;
      ctx.fillStyle = isCold ? 'rgba(69,10,10,0.96)' : 'rgba(4,28,20,0.94)';
      ctx.strokeStyle = isCold ? '#ef4444' : '#4ade80'; ctx.lineWidth = Math.max(2.2, w * 0.004);
      ctx.beginPath(); ctx.roundRect(tbx, topY - 4, tw, th, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = isCold ? '#fecaca' : '#86efac'; ctx.textAlign = 'center';
      ctx.fillText(tempStr || '49°F', tbx + tw * 0.5, topY - 4 + th * 0.52);
    }
    ctx.restore();
  }

  // ---- BESPOKE #06: 3/4 OPEN-WINDOW STORM MACRO (brass rod, billowing curtains, wainscot, radiator & floor!) ----
  function drawWindowStormMacro(ctx, p, t) {
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#09241b'); bg.addColorStop(0.55, '#0b2d22'); bg.addColorStop(1, '#020b08');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    drawWallHatching(ctx, 0, 0, 320, 1280, 0.14, 42);

    // Rich lower-45% nursery architecture: paneled wainscot + cast-iron radiator + moonlit floor planks!
    const wLineY = 1004;
    ctx.fillStyle = '#0c3024'; ctx.fillRect(0, wLineY, W, 320);
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.strokeRect(-4, wLineY, W + 8, 320);
    for (let px = 40; px < W; px += 140) {
      ctx.strokeStyle = 'rgba(0,0,0,0.38)'; ctx.lineWidth = 4; ctx.strokeRect(px, wLineY + 28, 108, 224);
    }
    drawPerspectiveFloor(ctx, 1300, 520, 560, '#0a291f', '#071d16', 12, 'rgba(186,230,253,0.08)', 'rgba(134,239,172,0.06)');

    // Huge 3/4 recessed double-hung open storm window
    const wx = 250, wy = 458, ww = 576, wh = 492;
    ctx.fillStyle = '#0c3326'; ctx.strokeStyle = '#020b08'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(wx - 44, wy - 20); ctx.lineTo(wx, wy); ctx.lineTo(wx, wy + wh); ctx.lineTo(wx - 44, wy + wh + 24); ctx.closePath(); ctx.fill(); ctx.stroke();

    // Storm sky + dark neighbor roofline + swaying tree branch + STRICTLY CLIPPED rain!
    ctx.fillStyle = '#02070b'; ctx.fillRect(wx, wy, ww, wh);
    ctx.fillStyle = '#06131c';
    ctx.beginPath(); ctx.moveTo(wx, wy + wh - 110); ctx.lineTo(wx + 240, wy + wh - 150); ctx.lineTo(wx + 460, wy + wh - 88); ctx.lineTo(wx + ww, wy + wh - 110); ctx.lineTo(wx + ww, wy + wh); ctx.lineTo(wx, wy + wh); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(10,24,22,0.94)'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(wx + ww + 10, wy + 204); ctx.quadraticCurveTo(wx + 410 + Math.sin(t * 2.5) * 14, wy + 250, wx + 292, wy + 332); ctx.stroke();
    drawRainStreaks(ctx, wx + 4, wy + wh * 0.25, ww - 8, wh * 0.75 - 4, t, 68, 'rgba(186,230,253,0.78)', -32, 960, 2.4);

    // Raised wooden sash w/ frosted glass & brass sash lock
    ctx.strokeStyle = '#03100b'; ctx.lineWidth = 8; ctx.strokeRect(wx, wy, ww, wh);
    ctx.fillStyle = '#2d7b60'; ctx.fillRect(wx, wy + 6, ww, wh * 0.25); ctx.strokeRect(wx, wy + 6, ww, wh * 0.25);
    ctx.fillStyle = 'rgba(209,250,229,0.22)'; ctx.fillRect(wx + 12, wy + 16, ww - 24, wh * 0.20);
    ctx.fillStyle = '#154736'; ctx.fillRect(wx + ww * 0.48, wy + 6, 12, wh * 0.25);
    ctx.fillStyle = '#ca8a04'; ctx.beginPath(); ctx.roundRect(wx + ww * 0.48 - 10, wy + wh * 0.25 - 12, 32, 10, 3); ctx.fill(); ctx.stroke();

    // Wet glossy sill puddle & rain ripples
    ctx.fillStyle = '#33886a'; ctx.fillRect(wx - 48, wy + wh - 8, ww + 64, 32); ctx.strokeRect(wx - 48, wy + wh - 8, ww + 64, 32);
    ctx.fillStyle = 'rgba(186,230,253,0.48)'; ctx.beginPath(); ctx.ellipse(wx + ww * 0.46, wy + wh + 6, ww * 0.42, 11, 0, 0, Math.PI * 2); ctx.fill();
    for (const [rx, off] of [[wx + 180, 0], [wx + 390, 0.5]]) {
      const ru = (t * 2.2 + off) % 1.0;
      ctx.strokeStyle = `rgba(224,242,254,${(1 - ru) * 0.85})`; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(rx, wy + wh + 6, 10 + ru * 32, 3 + ru * 7, 0, 0, Math.PI * 2); ctx.stroke();
    }

    // Cast-iron radiator grounded beneath sill (fills lower-mid frame naturally!)
    ctx.fillStyle = '#163c2f'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
    ctx.fillRect(wx + 24, wy + wh + 46, ww - 48, 26); ctx.strokeRect(wx + 24, wy + wh + 46, ww - 48, 26);
    for (let r = 0; r < 11; r++) {
      ctx.fillStyle = r % 2 === 0 ? '#1e4f3e' : '#133529';
      ctx.beginPath(); ctx.roundRect(wx + 42 + r * 45, wy + wh + 40, 26, 224, 9); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = '#163c2f'; ctx.fillRect(wx + 20, wy + wh + 236, ww - 40, 18); ctx.strokeRect(wx + 20, wy + wh + 236, ww - 40, 18);

    // Brass curtain rod strictly below top HUD (y=440) + billowing vertical pleated sheer curtains!
    ctx.fillStyle = '#b88a28'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
    ctx.fillRect(wx - 76, wy - 18, ww + 148, 12); ctx.strokeRect(wx - 76, wy - 18, ww + 148, 12);
    drawPleatedCurtain(ctx, wx - 42, wy - 12, wh + 140, -1, 118, t, false);
    drawPleatedCurtain(ctx, wx + ww - 8, wy - 12, wh + 140, 1, 134, t, false);

    // Subtle cold 49°F vapor wisps curling over wet sill
    for (let mi = 0; mi < 3; mi++) {
      const phase = ((t * 0.52 + mi * 0.33) % 1.0);
      const mx = lerp(wx + 240, 40, phase);
      const my = wy + wh - 42 - mi * 58 + Math.sin(t * 2 + mi) * 16;
      const mg = ctx.createRadialGradient(mx, my, 12, mx, my, 120);
      mg.addColorStop(0, `rgba(207,250,254,${(Math.sin(phase * Math.PI) * 0.22).toFixed(3)})`);
      mg.addColorStop(1, 'rgba(207,250,254,0)');
      ctx.fillStyle = mg; ctx.beginPath(); ctx.ellipse(mx, my, 130, 48, -0.08, 0, Math.PI * 2); ctx.fill();
    }

    // Foreground-left crib rail edge
    ctx.fillStyle = '#0c2c20'; ctx.strokeStyle = '#020b08'; ctx.lineWidth = 5;
    ctx.fillRect(0, 742, 118, 22); ctx.strokeRect(0, 742, 118, 22);
    for (let sx = 18; sx < 110; sx += 28) { ctx.fillRect(sx, 764, 12, 260); ctx.strokeRect(sx, 764, 12, 260); }

    drawScanlines(ctx, 0, 0, W, H, 6, 0.12);
    ctx.font = '900 26px Consolas, monospace'; ctx.textBaseline = 'middle';
    if (Math.sin(t * 5) > -0.3) { ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(76, 470, 8, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#bbf7d0'; ctx.textAlign = 'left'; ctx.fillText('CAM 1 · 2× ZOOM', 94, 471);
    drawFilmGrain(ctx, Math.floor(t * 28), 0.05, 'rgba(134,239,172,0.06)');
    drawVignette(ctx, 0.44, 'ir');
  }

  // ============================================================================
  // SCENE 1: bm_nightstand_wake (#01s1)
  // ============================================================================
  function drawNightstandWake(ctx, beat, clip, p, t) {
    const sp = (beat && beat.sceneProps) || {};
    drawUnifiedNightstandRoom(ctx, false, p, t, { temp: sp.temp || '70°F', bedHandStir: !!sp.bedHandStir });
    drawFilmGrain(ctx, Math.floor(t * 24), 0.032);
    drawVignette(ctx, 0.44);
  }

  // ============================================================================
  // SCENE 2: bm_monitor_handheld (#01s2, #04, #05s1, #08, #10)
  // showWindow:false (ZERO indoor rain!), grounded left hand ALWAYS, distinct right grips!
  // ============================================================================
  function drawMonitorHandheld(ctx, beat, clip, p, t) {
    const sp = (beat && beat.sceneProps) || {};
    const state = sp.state || 'crib_rocking';
    const angle = sp.angle || 'over_shoulder_tilt';
    const isDanger = state === 'dodged_glare';
    const isHookSplit = angle === 'hook_split_glance';
    const isZoomTap = angle === 'macro_zoom_tap';
    const isThumbMacro = angle === 'thumb_macro';
    const temp = sp.temp || '49°F';

    // ZERO rain leaking across bedroom walls / HUD cards!
    drawPersistentBedroomBg(ctx, isDanger ? 'crimson' : 'cyan', t, { offsetX: 80, showWindow: false, showLamp: false });

    // Lit rumpled bedsheet folds across lower 35% (eliminates dead void behind lower bezel & hands!)
    const sheetG = ctx.createLinearGradient(0, 940, 0, H);
    sheetG.addColorStop(0, isDanger ? '#1c0b12' : '#0f1c2e');
    sheetG.addColorStop(0.5, isDanger ? '#0d0408' : '#070c16');
    sheetG.addColorStop(1, '#020408');
    ctx.fillStyle = sheetG; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-40, 980); ctx.bezierCurveTo(280, 916, 620, 1020, W + 40, 948); ctx.lineTo(W + 40, H); ctx.lineTo(-40, H); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = isDanger ? 'rgba(248,113,113,0.12)' : 'rgba(125,211,252,0.12)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(80, 1068); ctx.quadraticCurveTo(420, 996, 860, 1054); ctx.stroke();

    // Instant 0-2s paradox on #01s2: Bed Nora grounded cleanly on her right pillow (NO floating lampshade/fingertips!)
    if (isHookSplit) {
      ctx.fillStyle = '#2a3c52'; ctx.strokeStyle = INK; ctx.lineWidth = 5.5;
      ctx.beginPath(); ctx.roundRect(574, 520, 310, 300, 38); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#101828';
      ctx.beginPath(); ctx.moveTo(574, 880); ctx.bezierCurveTo(580, 740, 660, 720, 738, 720); ctx.bezierCurveTo(816, 720, 896, 740, 902, 880); ctx.closePath(); ctx.fill(); ctx.stroke();
      drawNoraPortrait(ctx, 738, 636, 0.84, { state: 'grab_wake', mode: 'cyan', t, keySide: 'left' });
    }

    const presets = {
      hook_split_glance:  { cx: 344, cy: 734, deg: -3.0, sc: 0.90 },
      over_shoulder_tilt: { cx: 454, cy: 694, deg:  3.8, sc: 1.00 },
      macro_zoom_tap:     { cx: 516, cy: 702, deg: -1.6, sc: 1.08 },
      thumb_macro:        { cx: 434, cy: 706, deg: -1.4, sc: 1.08 },
      crimson_dutch:      { cx: 472, cy: 758, deg: -7.5, sc: 0.95 }, // lowered & tilted >=20px clear below DODGED TEST!
    };
    const pr = presets[angle] || presets.over_shoulder_tilt;
    const shakeX = isDanger ? Math.sin(t * 58) * 4.2 : 0;
    const pw = 468, ph = 408;
    const px = -pw / 2, py = -ph / 2;

    // Shot-local sync for #05s1: beatProg=0.34 -> shotP=0.60!
    const flipped = isZoomTap ? (p >= 0.60) : false;
    const liveTemp = isZoomTap ? (flipped ? '49°F' : '70°F') : temp;

    ctx.save();
    ctx.translate(pr.cx + shakeX, pr.cy);
    ctx.rotate((pr.deg * Math.PI) / 180);
    ctx.scale(pr.sc, pr.sc);

    // Compact stubby antenna (right edge on #10 to clear DODGED TEST!)
    const antX = isDanger ? (px + pw - 52) : (px + 26);
    ctx.fillStyle = '#1e293b'; ctx.strokeStyle = INK; ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.roundRect(antX, py - (isDanger ? 42 : 84), 22, isDanger ? 50 : 92, 9); ctx.fill(); ctx.stroke();

    // Matte-slate chassis + strong screen spill glow
    ctx.shadowColor = (isDanger || flipped) ? 'rgba(239,68,68,0.58)' : 'rgba(52,211,153,0.46)';
    ctx.shadowBlur = 28;
    const cg = ctx.createLinearGradient(px, py, px + pw, py + ph);
    cg.addColorStop(0, '#334155'); cg.addColorStop(0.55, '#1e293b'); cg.addColorStop(1, '#0f172a');
    ctx.fillStyle = cg; ctx.strokeStyle = (isDanger || flipped) ? '#dc2626' : '#64748b'; ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.roundRect(px - 12, py - 12, pw + 24, ph + 24, 30); ctx.fill();
    ctx.shadowBlur = 0; ctx.stroke();

    const lcdX = px + 14, lcdY = py + 14, lcdW = pw - 28, lcdH = 262;
    const irState = flipped ? 'window_zoom_2x'
      : state === 'urgent_wave' ? 'urgent_wave'
      : state === 'dodged_glare' ? 'listening_tilt' : 'crib_overview';
    drawNurseryIRContent(ctx, lcdX, lcdY, lcdW, lcdH, irState, liveTemp, t, { sashClosed: isHookSplit || (isZoomTap && !flipped) || state === 'urgent_wave' });
    if (isDanger) {
      const gy = lcdY + ((t * 180) % (lcdH - 18));
      ctx.fillStyle = 'rgba(248,113,113,0.22)'; ctx.fillRect(lcdX, gy, lcdW, 10);
    }
    ctx.strokeStyle = '#020617'; ctx.lineWidth = 5; ctx.strokeRect(lcdX, lcdY, lcdW, lcdH);

    // Bottom control grid (larger 16px readable status labels!)
    const by = py + 298;
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i < 3 ? '#22c55e' : '#334155';
      ctx.beginPath(); ctx.arc(px + 26 + i * 18, by + 2, 5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#cbd5e1'; ctx.font = '900 16px Consolas, monospace'; ctx.textAlign = 'left';
    ctx.fillText(flipped ? '2× LIVE · CH1' : 'CH1 · 2.4GHz', px + 16, by + 26);

    const talking = state === 'urgent_wave' || state === 'dodged_glare';
    for (let i = 0; i < 11; i++) {
      const bx = -58 + i * 11;
      const bh = talking ? (8 + Math.abs(Math.sin(t * 14 + i * 0.9)) * 26) : 5;
      ctx.fillStyle = (isDanger || flipped) ? '#ef4444' : '#4ade80';
      ctx.beginPath(); ctx.roundRect(bx, by + 64 - bh * 0.5, 6, bh, 3); ctx.fill();
    }

    ctx.fillStyle = flipped ? '#38bdf8' : '#334155'; ctx.strokeStyle = INK; ctx.lineWidth = 3.8;
    ctx.beginPath(); ctx.roundRect(px + 18, by + 42, 128, 48, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = flipped ? '#020617' : '#e2e8f0'; ctx.font = '900 18px Consolas, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('2× ZOOM', px + 82, by + 66);

    ctx.fillStyle = isThumbMacro ? '#facc15' : '#334155';
    if (isThumbMacro) { ctx.shadowColor = '#facc15'; ctx.shadowBlur = 18; }
    ctx.beginPath(); ctx.roundRect(px + pw - 146, by + 42, 128, 48, 10); ctx.fill(); ctx.shadowBlur = 0; ctx.stroke();
    ctx.fillStyle = isThumbMacro ? '#020617' : '#e2e8f0';
    ctx.fillText('HOLD TALK', px + pw - 82, by + 66);

    // ALWAYS grounded left holding hand on EVERY handheld beat (ZERO floating tablets!)
    ctx.save(); ctx.translate(px + 8, py + ph - 52); ctx.scale(0.92, 0.92);
    drawIllustratedHand(ctx, 'left_cradle_side', { rim: isDanger ? 'rgba(248,113,113,0.48)' : 'rgba(74,222,128,0.52)' });
    ctx.restore();

    // Distinct right-hand interaction per beat!
    if (isZoomTap) {
      const press = clamp(p / 0.65, 0, 1);
      ctx.save(); ctx.translate(px + 114, by + 84); ctx.scale(0.66, 0.66);
      drawIllustratedHand(ctx, 'press_index_bent', { press, rim: flipped ? 'rgba(56,189,248,0.68)' : 'rgba(134,239,172,0.48)' });
      ctx.restore();
    } else if (isThumbMacro) {
      const trem = Math.sin(t * 28) * 2.2;
      ctx.save(); ctx.translate(px + pw - 22 + trem, by + 44 + trem * 0.4); ctx.scale(0.72, 0.72);
      drawIllustratedHand(ctx, 'side_thumb_right', { press: 0.10, rim: 'rgba(250,204,21,0.66)' });
      ctx.restore();
    } else if (!isHookSplit) {
      ctx.save(); ctx.translate(px + pw - 10, py + ph - 12); ctx.scale(0.90, 0.90);
      drawIllustratedHand(ctx, 'corner_grip_right', { rim: isDanger ? 'rgba(248,113,113,0.48)' : 'rgba(74,222,128,0.48)' });
      ctx.restore();
    }
    ctx.restore();
    drawFilmGrain(ctx, Math.floor(t * 24), 0.034);
    drawVignette(ctx, isDanger ? 0.52 : 0.44, isDanger ? 'crimson' : null);
  }

  // ============================================================================
  // SCENE 3: bm_nursery_window_ir (#02, #05s2, #06, #09, #14)
  // ============================================================================
  function drawNurseryWindowIR(ctx, beat, clip, p, t) {
    const sp = (beat && beat.sceneProps) || {};
    const state = sp.state || 'crib_overview';
    if (state === 'window_storm_macro') {
      drawWindowStormMacro(ctx, p, t);
      return;
    }
    const temp = sp.temp || '49°F';
    drawNurseryIRContent(ctx, 0, 0, W, H, state, temp, t, {
      fullBleed: true, hudTopY: 458,
      intercomActive: !!sp.intercomActive,
      sashClosed: state === 'crib_overview',
      beatP: p
    });
    drawFilmGrain(ctx, Math.floor(t * 28), 0.048, 'rgba(134,239,172,0.06)');
    drawVignette(ctx, sp.dangerPhase ? 0.50 : 0.44, sp.dangerPhase ? 'crimson' : 'ir');
  }

  // ============================================================================
  // SCENE 4: bm_bed_wife_cu (#03, #07, #11s1, #13, #15s2)
  // ============================================================================
  function drawBedWifeCU(ctx, beat, clip, p, t) {
    const sp = (beat && beat.sceneProps) || {};
    const state = sp.state || 'bed_grab_wake';
    const lighting = sp.lighting || 'cyan_monitor';
    const framing = sp.framing || 'grab_wide';
    const mode = lighting === 'warm_tungsten' ? 'warm'
      : lighting === 'crimson_dark' ? 'crimson'
      : lighting === 'bedroom_moon' ? 'moon' : 'cyan';
    const isWet = state === 'wet_hair_reveal' || state === 'climax_stare';

    // Hide mismatched far-right background lampshade on #13 (matches nightstand proximity!)
    const ox = framing === 'grab_wide' ? -80 : framing === 'tight_side' ? 20 : 0;
    drawPersistentBedroomBg(ctx, mode, t, {
      offsetX: ox,
      showWindow: framing !== 'pillow_macro' && framing !== 'dutch_tight',
      showLamp: framing !== 'pillow_macro'
    });

    const tilt = framing === 'dutch_tight' ? -0.10 : framing === 'tight_side' ? 0.04 : 0;
    ctx.save();
    if (tilt) { ctx.translate(468, 700); ctx.rotate(tilt); ctx.translate(-468, -700); }

    // Creased pillow
    const pLit = mode === 'warm' ? '#ecdac0' : mode === 'crimson' ? '#362127' : mode === 'moon' ? '#3a4a5e' : '#354a62';
    const pShd = mode === 'warm' ? '#9e825f' : mode === 'crimson' ? '#160b10' : '#141f30';
    const pilG = ctx.createLinearGradient(180, 520, 740, 860);
    pilG.addColorStop(0, pLit); pilG.addColorStop(1, pShd);
    const pilX = framing === 'grab_wide' ? 76 : framing === 'pillow_macro' ? 76 : 124;
    const pilW = framing === 'grab_wide' ? 520 : framing === 'pillow_macro' ? 784 : 684;
    const pilY = framing === 'pillow_macro' ? 464 : 504;
    const pilH = framing === 'pillow_macro' ? 488 : 390;

    ctx.fillStyle = pilG; ctx.strokeStyle = INK; ctx.lineWidth = 6.5;
    ctx.beginPath(); ctx.roundRect(pilX, pilY, pilW, pilH, 54); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(pilX + 44, pilY + 56); ctx.quadraticCurveTo(pilX + 120, pilY + 180, pilX + 66, pilY + pilH - 48); ctx.stroke();

    // CLUE 2 HERO: Organic multi-lobed dark wet cotton saturation patches following pillow folds (ZERO symmetrical egg oval!)
    if (isWet) {
      ctx.save(); ctx.beginPath(); ctx.roundRect(pilX + 6, pilY + 6, pilW - 12, pilH - 12, 48); ctx.clip();
      const drawWetLobe = (cx, cy, rOuter, rInner) => {
        const lg = ctx.createRadialGradient(cx, cy, rInner, cx, cy, rOuter);
        lg.addColorStop(0, 'rgba(6,12,24,0.92)'); lg.addColorStop(0.60, 'rgba(18,28,46,0.78)');
        lg.addColorStop(0.88, 'rgba(34,48,68,0.44)'); lg.addColorStop(1, 'rgba(34,48,68,0)');
        ctx.fillStyle = lg;
      };
      drawWetLobe(378, 706, 200, 34);
      ctx.beginPath(); ctx.moveTo(220, 620); ctx.bezierCurveTo(256, 514, 398, 526, 466, 610);
      ctx.bezierCurveTo(498, 706, 462, 856, 336, 892); ctx.bezierCurveTo(212, 882, 168, 744, 220, 620); ctx.closePath(); ctx.fill();
      drawWetLobe(556, 738, 196, 30);
      ctx.beginPath(); ctx.moveTo(476, 566); ctx.bezierCurveTo(562, 502, 686, 568, 728, 696);
      ctx.bezierCurveTo(758, 822, 646, 906, 514, 880); ctx.bezierCurveTo(436, 838, 434, 668, 476, 566); ctx.closePath(); ctx.fill();
      // Subtle irregular capillary dark cotton borders following creases
      ctx.strokeStyle = 'rgba(10,18,32,0.52)'; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(222, 636); ctx.bezierCurveTo(260, 540, 378, 538, 446, 608);
      ctx.moveTo(524, 548); ctx.bezierCurveTo(616, 522, 704, 588, 722, 706); ctx.stroke();
      ctx.restore();
    }

    // Nora shoulders & collarbone contours pressing beneath blanket (tighter low-angle on #15s2!)
    const nX = framing === 'grab_wide' ? 324 : 468;
    const nY = framing === 'grab_wide' ? 626 : framing === 'pillow_macro' ? 684 : framing === 'dutch_tight' ? 668 : 676;
    const nSc = framing === 'grab_wide' ? 0.96 : framing === 'dutch_tight' ? 1.32 : framing === 'pillow_macro' ? 1.16 : 1.08;
    const fabric = mode === 'warm' ? '#243146' : mode === 'crimson' ? '#1c0f16' : '#101828';
    ctx.fillStyle = fabric; ctx.strokeStyle = INK; ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(nX - 200, nY + 280);
    ctx.bezierCurveTo(nX - 190, nY + 138, nX - 122, nY + 102, nX - 42, nY + 96);
    ctx.lineTo(nX + 42, nY + 96);
    ctx.bezierCurveTo(nX + 122, nY + 102, nX + 190, nY + 138, nX + 200, nY + 280);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    if (isWet) {
      ctx.fillStyle = 'rgba(4,8,16,0.68)';
      ctx.beginPath(); ctx.ellipse(nX + 42, nY + 136, 48, 22, 0.25, 0, Math.PI * 2); ctx.fill();
    }

    const pState = state === 'bed_grab_wake' ? 'grab_wake'
      : state === 'pleading_whisper' ? 'shaking'
      : state === 'wet_hair_reveal' ? 'wet_shock'
      : state === 'climax_stare' ? 'climax_stare' : 'relief';
    drawNoraPortrait(ctx, nX, nY, nSc, {
      state: pState, mode, t, wet: isWet,
      pose: framing === 'tight_side' ? 'lying_side' : framing === 'grab_wide' ? 'three_quarter_right' : 'front',
      keySide: mode === 'warm' ? 'top' : 'left'
    });

    // Rumpled heavy dark duvet w/ sculpted highlight creases filling lower 45% frame!
    const dTop = framing === 'grab_wide' ? 842 : framing === 'pillow_macro' ? 918 : framing === 'dutch_tight' ? 896 : 864;
    const dG = ctx.createLinearGradient(0, dTop - 40, 0, 1520);
    dG.addColorStop(0, mode === 'warm' ? '#1c283b' : mode === 'crimson' ? '#1c0a11' : '#0b1424');
    dG.addColorStop(0.55, mode === 'crimson' ? '#0d0408' : '#050912');
    dG.addColorStop(1, '#020306');
    ctx.fillStyle = dG; ctx.strokeStyle = INK; ctx.lineWidth = 6.5;
    ctx.beginPath(); ctx.moveTo(-40, dTop); ctx.bezierCurveTo(280, dTop - 44, 620, dTop + 42, W + 40, dTop - 16); ctx.lineTo(W + 40, H); ctx.lineTo(-40, H); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Diagonal fabric fold ridges across duvet (eliminates flat maroon/black lower void!)
    ctx.strokeStyle = mode === 'crimson' ? 'rgba(239,68,68,0.16)' : mode === 'warm' ? 'rgba(254,240,138,0.14)' : 'rgba(125,211,252,0.10)';
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(40, dTop + 130); ctx.bezierCurveTo(320, dTop + 56, 620, dTop + 178, 980, dTop + 98);
    ctx.moveTo(120, dTop + 266); ctx.bezierCurveTo(420, dTop + 196, 700, dTop + 298, 1020, dTop + 230);
    ctx.stroke();

    // Sculpted downward-curling sheet_clutch hands on #07 & #13!
    if (framing === 'tight_side' || framing === 'pillow_macro') {
      const trem = framing === 'tight_side' ? Math.sin(t * 28) * 2.0 : 0;
      const hSkin = mode === 'warm' ? '#e5b898' : '#8da8c4';
      const hHi = mode === 'warm' ? '#f8dec8' : '#c0d6ec';
      const hSh = mode === 'warm' ? '#7a523c' : '#3d5168';
      ctx.save(); ctx.translate(366 + trem, dTop - 10); ctx.rotate(0.08);
      drawIllustratedHand(ctx, 'sheet_clutch', { skin: hSkin, skinHi: hHi, skinSh: hSh });
      ctx.restore();
      ctx.save(); ctx.translate(572 - trem, dTop - 2); ctx.rotate(-0.08);
      drawIllustratedHand(ctx, 'sheet_clutch', { skin: hSkin, skinHi: hHi, skinSh: hSh });
      ctx.restore();
    }

    // #03: Seamless shoulder-attached arm wrap! Protagonist sleeve + cool moonlit bare wrist, Bed Nora's pale fingers OVER top!
    if (framing === 'grab_wide') {
      const shakeG = Math.sin(t * 36) * 2.2;
      // Protagonist forearm entering bottom-right w/ cool moonlit wrist (NO clashing warm tan!)
      ctx.fillStyle = '#101828'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(1080, 996); ctx.lineTo(628, 902); ctx.lineTo(604, 1018); ctx.lineTo(1080, 1138); ctx.closePath(); ctx.fill(); ctx.stroke();
      const wG = ctx.createLinearGradient(500, 876, 628, 1004);
      wG.addColorStop(0, '#9cb6d0'); wG.addColorStop(0.55, '#6e88a4'); wG.addColorStop(1, '#3b4f66');
      ctx.fillStyle = wG; ctx.strokeStyle = INK; ctx.lineWidth = 4.6;
      ctx.beginPath(); ctx.moveTo(626, 906); ctx.lineTo(486, 874); ctx.quadraticCurveTo(458, 916, 480, 968); ctx.lineTo(606, 1010); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Bed Nora's dark nightgown sleeve emerging seamlessly out of her right shoulder (324+42, 626+114)
      ctx.fillStyle = '#142033'; ctx.strokeStyle = INK; ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.moveTo(nX + 38, nY + 114);
      ctx.bezierCurveTo(nX + 104, nY + 132, 502, 796, 540 + shakeG * 0.3, 868 + shakeG * 0.3);
      ctx.lineTo(474 + shakeG * 0.3, 892 + shakeG * 0.3);
      ctx.bezierCurveTo(448, 822, nX + 52, nY + 188, nX + 8, nY + 172);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(125,211,252,0.40)'; ctx.lineWidth = 3.0;
      ctx.beginPath(); ctx.moveTo(nX + 52, nY + 122); ctx.quadraticCurveTo(466, 780, 534 + shakeG * 0.3, 864 + shakeG * 0.3); ctx.stroke();
      // Bed Nora's sculpted 5-fingered pale moonlit hand wrapping DOWN over the protagonist's wrist!
      ctx.save(); ctx.translate(544 + shakeG * 0.3, 888 + shakeG * 0.3); ctx.rotate(0.24);
      drawIllustratedHand(ctx, 'sheet_clutch', { skin: '#9cb8d4', skinHi: '#d4e6f8', skinSh: '#3d526a' });
      ctx.restore();
    }
    ctx.restore();

    if (state === 'relief_passed') {
      ctx.save();
      ctx.fillStyle = 'rgba(6,44,32,0.96)'; ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.roundRect(452, 428, 240, 48, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#86efac'; ctx.font = '900 22px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('✓ "BLACKBIRD"', 572, 453);
      ctx.restore();
    }
    drawFilmGrain(ctx, Math.floor(t * 24), 0.036);
    drawVignette(ctx, mode === 'crimson' ? 0.54 : mode === 'warm' ? 0.36 : 0.48, mode === 'crimson' ? 'crimson' : null);
  }

  // ============================================================================
  // SCENE 5 & 6: bm_lamp_switch_macro (#12) & bm_lamp_kill_macro (#15s1)
  // SHOT-LOCAL p FIXED: lit = p < 0.80 -> snaps dark right on 1.24s!
  // ============================================================================
  function drawLampMacro(ctx, isKill, p, t) {
    const lit = isKill ? (p < 0.80) : (p >= 0.36);
    drawUnifiedNightstandRoom(ctx, lit, p, t, { zoomToLamp: true, isKill, forceMonitorOn: true, temp: '49°F' });
    drawFilmGrain(ctx, Math.floor(t * 24), 0.034);
    drawVignette(ctx, lit ? 0.34 : 0.56, isKill && !lit ? 'crimson' : null);
  }

  // ============================================================================
  // SCENE 7: bm_hallway_ots (#11s2 deadbolt + #16 CINEMATIC 2-PANEL SPLIT-SCREEN!)
  // ============================================================================
  function drawHallwayOTS(ctx, beat, clip, p, t) {
    const sp = (beat && beat.sceneProps) || {};
    const variant = sp.variant || 'split_standoff';

    if (variant === 'bedroom_door_deadbolt') {
      const wg = ctx.createLinearGradient(0, 0, W, 1200);
      wg.addColorStop(0, '#081020'); wg.addColorStop(1, '#04060c');
      ctx.fillStyle = wg; ctx.fillRect(0, 0, W, H);
      drawWallHatching(ctx, 0, 0, W, 1180, 0.16, 56);
      drawPerspectiveFloor(ctx, 1140, 468, 520, '#0d1320', '#0a0e18', 12);

      ctx.fillStyle = '#191b22'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
      ctx.fillRect(160, 430, 616, 712); ctx.strokeRect(160, 430, 616, 712);
      drawWoodGrainRect(ctx, 190, 456, 556, 684, '#241a16', 'rgba(0,0,0,0.46)', 'rgba(186,230,253,0.04)', 18, true);
      ctx.strokeRect(190, 456, 556, 684);
      ctx.strokeStyle = 'rgba(0,0,0,0.52)'; ctx.lineWidth = 5;
      ctx.strokeRect(244, 502, 448, 250); ctx.strokeRect(244, 804, 448, 286);

      const gl = ctx.createLinearGradient(468, 1138, 468, 1280);
      gl.addColorStop(0, 'rgba(148,163,184,0.20)'); gl.addColorStop(1, 'rgba(148,163,184,0)');
      ctx.fillStyle = gl; ctx.beginPath(); ctx.moveTo(190, 1140); ctx.lineTo(746, 1140); ctx.lineTo(820, 1280); ctx.lineTo(116, 1280); ctx.closePath(); ctx.fill();

      const lockU = easeOutCubic(clamp((p - 0.20) / 0.46, 0, 1));
      ctx.fillStyle = '#c89e32'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(668, 764, 34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.save(); ctx.translate(668, 764); ctx.rotate(lockU * Math.PI * 0.5);
      ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.roundRect(-11, -28, 22, 56, 6); ctx.fill(); ctx.stroke();
      ctx.restore();
      if (lockU >= 0.92) {
        ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(682, 742); ctx.lineTo(712, 728); ctx.moveTo(692, 764); ctx.lineTo(724, 764); ctx.stroke();
      }
      ctx.fillStyle = '#b48a28'; ctx.beginPath(); ctx.arc(668, 868, 28, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(574, 856, 98, 24, 10); ctx.fill(); ctx.stroke();

      drawFilmGrain(ctx, Math.floor(t * 24), 0.036);
      drawVignette(ctx, 0.48);
      return;
    }

    // ---- #16: CINEMATIC 2-PANEL GRAPHIC-NOVEL SPLIT-SCREEN (NO hallway teleport, NO neon IR nursery, NO glowing dead lamp!) ----
    const SPLIT_X = 468;

    // LEFT PANEL (0..464): PHYSICAL NURSERY IN COLD STORM MOONLIGHT (NOT neon IR green!)
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, SPLIT_X - 4, H); ctx.clip();
    const nBg = ctx.createLinearGradient(0, 0, SPLIT_X, 1100);
    nBg.addColorStop(0, '#091525'); nBg.addColorStop(0.50, '#142a44'); nBg.addColorStop(1, '#040a14');
    ctx.fillStyle = nBg; ctx.fillRect(0, 0, SPLIT_X, H);
    drawWallHatching(ctx, 0, 0, SPLIT_X, 1080, 0.14, 34);
    drawPerspectiveFloor(ctx, 1068, 260, 560, '#0c1d30', '#0a1626', 8, 'rgba(186,230,253,0.11)', 'rgba(148,163,184,0.06)', { x: 0, w: SPLIT_X });

    // Wide-open storm window upper-right of left panel w/ raised sash, rain strictly outside & billowing pale curtains!
    const lwx = 250, lwy = 492, lww = 190, lwh = 286;
    ctx.fillStyle = '#02070d'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.fillRect(lwx, lwy, lww, lwh); ctx.strokeRect(lwx, lwy, lww, lwh);
    drawRainStreaks(ctx, lwx + 4, lwy + lwh * 0.25, lww - 8, lwh * 0.75 - 4, t, 30, 'rgba(186,230,253,0.72)', -20, 880, 1.8);
    ctx.fillStyle = '#1e3a58'; ctx.fillRect(lwx, lwy + 4, lww, lwh * 0.25); ctx.strokeRect(lwx, lwy + 4, lww, lwh * 0.25);
    drawPleatedCurtain(ctx, lwx - 6, lwy - 2, lwh + 44, -1, 34, t, true);
    drawPleatedCurtain(ctx, lwx + lww + 4, lwy - 2, lwh + 44, 1, 38, t, true);
    // Moonlight shaft across floorboards
    const mShaft = ctx.createLinearGradient(340, 1068, 80, 1460);
    mShaft.addColorStop(0, 'rgba(186,230,253,0.22)'); mShaft.addColorStop(1, 'rgba(186,230,253,0)');
    ctx.fillStyle = mShaft;
    ctx.beginPath(); ctx.moveTo(250, 1068); ctx.lineTo(440, 1068); ctx.lineTo(240, 1480); ctx.lineTo(0, 1480); ctx.closePath(); ctx.fill();

    // Grounded 3/4 slatted empty crib & tall Monitor Nora in COLD MOONLIGHT visibly cradling diagonal Baby Mia!
    drawCrib3D(ctx, 28, 916, 174, 152, t, false, true, true, 'moonlight');
    drawTallMonitorNora(ctx, 288, 1094, 466, 'baby_lifted', t, { mode: 'moonlight' });
    ctx.restore();

    // RIGHT PANEL (472..1080): PITCH-DARK MASTER BEDROOM (LAMP COMPLETELY DEAD — ONLY faint red 2:41 LED!)
    ctx.save();
    ctx.beginPath(); ctx.rect(SPLIT_X + 4, 0, W - SPLIT_X, H); ctx.clip();
    const bBg = ctx.createLinearGradient(SPLIT_X, 0, W, 1140);
    bBg.addColorStop(0, '#0b0810'); bBg.addColorStop(0.55, '#07050b'); bBg.addColorStop(1, '#020204');
    ctx.fillStyle = bBg; ctx.fillRect(SPLIT_X, 0, W - SPLIT_X, H);
    drawWallHatching(ctx, SPLIT_X, 0, W - SPLIT_X, 1080, 0.16, 36);
    drawPerspectiveFloor(ctx, 1068, 680, 560, '#0c0910', '#09070c', 8, 'rgba(248,113,113,0.04)', 'rgba(148,163,184,0.03)', { x: SPLIT_X, w: W - SPLIT_X });

    // Receding angled 3/4 walnut headboard & bed deeper inside right bedroom!
    drawWoodGrainRect(ctx, 514, 704, 240, 176, '#140e12', 'rgba(0,0,0,0.52)', 'rgba(248,113,113,0.03)', 10, true);
    ctx.strokeStyle = INK; ctx.lineWidth = 4.5; ctx.strokeRect(514, 704, 240, 176);

    // Shadowed wet Bed Nora rising dimly behind bed edge (subtle crimson chiaroscuro dread — BALANCED 50/50!)
    ctx.fillStyle = '#120c10';
    ctx.beginPath(); ctx.moveTo(568, 960); ctx.bezierCurveTo(568, 824, 602, 804, 646, 804); ctx.bezierCurveTo(690, 804, 724, 824, 724, 960); ctx.closePath(); ctx.fill(); ctx.stroke();
    drawNoraPortrait(ctx, 646, 738, 0.62, { state: 'climax_stare', mode: 'crimson', t, wet: true, keySide: 'right', deepShadow: true });

    // Receding angled bed mattress & organic dark wet pillow stain
    ctx.fillStyle = '#141016'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(504, 876); ctx.lineTo(768, 876); ctx.lineTo(806, 1084); ctx.lineTo(486, 1106); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#404652'; ctx.beginPath(); ctx.roundRect(536, 846, 128, 38, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(8,10,16,0.88)'; ctx.beginPath(); ctx.ellipse(598, 864, 42, 12, 0.12, 0, Math.PI * 2); ctx.fill();

    // Far-right nightstand w/ COMPLETELY DEAD UNLIT BLACK LAMPSHADE (ZERO red glow around shade!) + faint red 2:41 LED!
    ctx.fillStyle = '#110d0d'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.fillRect(776, 858, 118, 232); ctx.strokeRect(776, 858, 118, 232);
    ctx.fillStyle = '#1c1816'; ctx.fillRect(838, 760, 12, 98); ctx.strokeRect(838, 760, 12, 98);
    ctx.fillStyle = '#09090d';
    ctx.beginPath(); ctx.moveTo(804, 764); ctx.lineTo(820, 694); ctx.lineTo(868, 694); ctx.lineTo(884, 764); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Tiny faint 2:41 red LED clock low on nightstand surface casting subtle crimson wood edge
    const cGlow = ctx.createRadialGradient(808, 848, 4, 808, 854, 46);
    cGlow.addColorStop(0, 'rgba(220,38,38,0.44)'); cGlow.addColorStop(1, 'rgba(220,38,38,0)');
    ctx.fillStyle = cGlow; ctx.beginPath(); ctx.arc(808, 850, 46, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#07080d'; ctx.beginPath(); ctx.roundRect(784, 832, 52, 26, 4); ctx.fill(); ctx.stroke();
    drawLedTime(ctx, 791, 838, '2:41', 7, 13, '#ef4444');
    ctx.restore();

    // Bold comic panel gutter at SPLIT_X = 468
    ctx.fillStyle = INK; ctx.fillRect(SPLIT_X - 4, 0, 8, H);

    // Center foreground adult OTS protagonist (sculpted hoodie + pants, angled monitor held inward w/ IR glow EXCLUSIVELY on screen!)
    const breatheY = Math.sin(t * 3.8) * 3.0;
    ctx.save();
    ctx.translate(458, 804 + breatheY);
    const pantsG = ctx.createLinearGradient(-136, 480, 136, 1080);
    pantsG.addColorStop(0, '#0a1420'); pantsG.addColorStop(0.5, '#090c14'); pantsG.addColorStop(1, '#12080b');
    ctx.fillStyle = pantsG; ctx.strokeStyle = INK; ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(-132, 476); ctx.lineTo(-144, 1380); ctx.lineTo(-18, 1380);
    ctx.lineTo(-8, 608); ctx.lineTo(8, 608); ctx.lineTo(18, 1380);
    ctx.lineTo(144, 1380); ctx.lineTo(132, 476); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.68)'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(0, 604); ctx.lineTo(0, 1380); ctx.stroke();

    const tg = ctx.createLinearGradient(-170, 118, 170, 496);
    tg.addColorStop(0, '#16283c'); tg.addColorStop(0.50, '#111826'); tg.addColorStop(1, '#221016');
    ctx.fillStyle = tg; ctx.strokeStyle = INK; ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(-140, 494); ctx.bezierCurveTo(-152, 378, -174, 256, -164, 178);
    ctx.bezierCurveTo(-156, 140, -130, 122, -96, 114);
    ctx.lineTo(-32, 96); ctx.lineTo(32, 96); ctx.lineTo(96, 114);
    ctx.bezierCurveTo(130, 122, 156, 140, 164, 178);
    ctx.bezierCurveTo(174, 256, 152, 378, 140, 494);
    ctx.quadraticCurveTo(0, 514, -140, 494); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Ribbed hoodie hem + drapery folds + dual moonlight-blue / faint crimson edge rims
    ctx.fillStyle = '#0d1422'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-140, 470); ctx.quadraticCurveTo(0, 490, 140, 470); ctx.lineTo(140, 496); ctx.quadraticCurveTo(0, 516, -140, 496); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-98, 152); ctx.quadraticCurveTo(-72, 290, -106, 456); ctx.moveTo(96, 152); ctx.quadraticCurveTo(72, 290, 102, 454); ctx.stroke();
    ctx.strokeStyle = 'rgba(186,230,253,0.42)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-164, 184); ctx.bezierCurveTo(-172, 266, -150, 384, -140, 484); ctx.stroke();
    ctx.strokeStyle = 'rgba(239,68,68,0.22)'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(164, 184); ctx.bezierCurveTo(172, 266, 150, 384, 140, 484); ctx.stroke();

    // Bunched hoodie collar & neck
    ctx.fillStyle = '#182336'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-84, 118); ctx.quadraticCurveTo(0, 168, 84, 118); ctx.quadraticCurveTo(50, 82, 0, 86); ctx.quadraticCurveTo(-50, 82, -84, 118); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#9c715c'; ctx.fillRect(-24, 46, 48, 48);

    // Natural forward-angled forearm holding proportionally scaled 3/4 baby monitor (IR emerald ONLY on monitor!)
    const spill = ctx.createRadialGradient(148, 224, 10, 134, 224, 142);
    spill.addColorStop(0, 'rgba(52,211,153,0.42)'); spill.addColorStop(1, 'rgba(52,211,153,0)');
    ctx.fillStyle = spill; ctx.beginPath(); ctx.arc(134, 224, 142, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#162235'; ctx.strokeStyle = INK; ctx.lineWidth = 5.2;
    ctx.beginPath();
    ctx.moveTo(126, 150); ctx.quadraticCurveTo(188, 198, 178, 272);
    ctx.lineTo(148, 278); ctx.quadraticCurveTo(148, 224, 96, 192); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.save(); ctx.translate(152, 240); ctx.rotate(-0.22);
    ctx.fillStyle = '#1e293b'; ctx.strokeStyle = INK; ctx.lineWidth = 3.8;
    ctx.beginPath(); ctx.roundRect(-22, -92, 10, 38, 4); ctx.fill(); ctx.stroke();
    ctx.shadowColor = 'rgba(52,211,153,0.72)'; ctx.shadowBlur = 16;
    ctx.beginPath(); ctx.roundRect(-34, -62, 68, 60, 10); ctx.fill(); ctx.shadowBlur = 0; ctx.stroke();
    ctx.fillStyle = '#063122'; ctx.fillRect(-26, -54, 46, 42);
    ctx.fillStyle = '#4ade80'; ctx.fillRect(-22, -50, 38, 34);
    ctx.fillStyle = '#042218'; ctx.fillRect(-16, -32, 14, 10); ctx.fillRect(2, -44, 7, 22);
    ctx.fillStyle = '#a87d68'; ctx.strokeStyle = INK; ctx.lineWidth = 3.0;
    ctx.beginPath(); ctx.roundRect(-28, -14, 54, 26, 9); ctx.fill(); ctx.stroke();
    ctx.restore();

    // Sculpted rear ears + tousled dark hair w/ cool left / subtle red right rim
    ctx.fillStyle = '#8b614e'; ctx.strokeStyle = INK; ctx.lineWidth = 3.8;
    ctx.beginPath(); ctx.ellipse(-62, -12, 10, 19, -0.1, 0, Math.PI * 2); ctx.ellipse(62, -12, 10, 19, 0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#141214'; ctx.strokeStyle = INK; ctx.lineWidth = 4.8;
    ctx.beginPath();
    ctx.moveTo(-60, -22); ctx.bezierCurveTo(-72, -94, -30, -110, 4, -106);
    ctx.bezierCurveTo(44, -102, 72, -80, 62, -18);
    ctx.lineTo(52, 42); ctx.quadraticCurveTo(0, 58, -52, 42); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(186,230,253,0.44)'; ctx.lineWidth = 3.0;
    ctx.beginPath(); ctx.moveTo(-58, -22); ctx.quadraticCurveTo(-50, -82, -14, -102); ctx.stroke();
    ctx.strokeStyle = 'rgba(248,113,113,0.28)'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(58, -18); ctx.quadraticCurveTo(52, -76, 16, -102); ctx.stroke();
    ctx.restore();

    drawFilmGrain(ctx, Math.floor(t * 24), 0.036);
    drawVignette(ctx, 0.46);
  }

  // ============================================================================
  // SCENE 8: bm_dilemma_backdrop (#17, SPLIT_X = 468, SMOKY BLEND)
  // ============================================================================
  function drawDilemmaBackdrop(ctx, beat, clip, p, t) {
    const SPLIT_X = 468;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, SPLIT_X + 24, H); ctx.clip();
    const lg = ctx.createLinearGradient(0, 0, SPLIT_X, H);
    lg.addColorStop(0, '#091829'); lg.addColorStop(0.55, '#122c46'); lg.addColorStop(1, '#040a14');
    ctx.fillStyle = lg; ctx.fillRect(0, 0, SPLIT_X + 24, H);
    drawCrib3D(ctx, 48, 720, 260, 190, t, false, true, true, 'moonlight');
    ctx.fillStyle = 'rgba(4,12,24,0.58)'; ctx.fillRect(0, 0, SPLIT_X + 24, H);
    ctx.restore();

    ctx.save(); ctx.beginPath(); ctx.rect(SPLIT_X - 24, 0, W - (SPLIT_X - 24), H); ctx.clip();
    const rg = ctx.createLinearGradient(SPLIT_X, 0, W, H);
    rg.addColorStop(0, '#14050a'); rg.addColorStop(0.55, '#2b0913'); rg.addColorStop(1, '#060205');
    ctx.fillStyle = rg; ctx.fillRect(SPLIT_X - 24, 0, W - (SPLIT_X - 24), H);
    ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(536, 560, 360, 260, 40); ctx.fill();
    ctx.fillStyle = 'rgba(8,3,6,0.62)'; ctx.beginPath(); ctx.ellipse(716, 690, 128, 92, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    const seamG = ctx.createLinearGradient(SPLIT_X - 36, 0, SPLIT_X + 36, 0);
    seamG.addColorStop(0, 'rgba(5,8,15,0)'); seamG.addColorStop(0.5, 'rgba(5,8,15,0.78)'); seamG.addColorStop(1, 'rgba(5,8,15,0)');
    ctx.fillStyle = seamG; ctx.fillRect(SPLIT_X - 36, 0, 72, H);
    drawVignette(ctx, 0.48);
  }

  const SCENE_MAP = {
    bm_nightstand_wake: drawNightstandWake,
    bm_monitor_handheld: drawMonitorHandheld,
    bm_nursery_window_ir: drawNurseryWindowIR,
    bm_bed_wife_cu: drawBedWifeCU,
    bm_lamp_switch_macro: (ctx, beat, clip, p, t) => drawLampMacro(ctx, false, p, t),
    bm_lamp_kill_macro: (ctx, beat, clip, p, t) => drawLampMacro(ctx, true, p, t),
    bm_hallway_ots: drawHallwayOTS,
    bm_dilemma_backdrop: drawDilemmaBackdrop,
  };

  function drawBabyMonitorScene(ctx, scene, beat, clip, p, t) {
    const fn = SCENE_MAP[scene];
    if (!fn) return false;
    fn(ctx, beat, clip, p, t);
    return true;
  }

  global.HorrorBabyMonitorScenes = { drawBabyMonitorScene };
})(window);
