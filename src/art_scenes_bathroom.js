// ============================================================================
// BEHIND THE LATCH v8.6.0 — Pure 2D Animated Graphic-Novel Vector Scenes
//   THE LOCKED BATHROOM (1:55 A.M.) — Intimate Domestic Cold-Paradox 50/50 Dilemma
//   100% hand-crafted inked 2D canvas animation (ZERO static AI JPEG plates):
//     - Bold #06080f ink contours, wood-grain planks, wall crosshatching
//     - Full-bleed 9:16 narrow apartment hallway (zero black void bands)
//     - True 1-point perspective converging oak floors & feathered radial glow
//     - Almond-eyed graphic-novel character rigs w/ full articulated arms, hands,
//       shoes, & dh-proportional doorway scaling (ZERO clipping / ZERO floating props!)
//     - Live #selStalkerLook ('classic' vs 'uncanny') toggle support
//     - Safe-zone locked (primary subjects strictly inside x: 80..850, y: 440..960)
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

  // ---- TEXTURE, WOODGRAIN, PERSPECTIVE FLOOR, STEAM & OVERLAY HELPERS ----
  function drawWoodGrainRect(ctx, x, y, w, h, baseHex, darkLine, lightLine, count, vertical) {
    ctx.save();
    ctx.fillStyle = baseHex;
    ctx.fillRect(x, y, w, h);
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    const n = count || 18;
    for (let i = 0; i < n; i++) {
      const r = hash(i * 11.3 + x * 0.1 + y * 0.07);
      const r2 = hash(i * 23.7 + 4.1);
      ctx.strokeStyle = i % 3 === 0 ? lightLine : darkLine;
      ctx.lineWidth = 1.2 + r * 2.2;
      ctx.beginPath();
      if (vertical !== false) {
        const lx = x + (i / n) * w + (r - 0.5) * 16;
        ctx.moveTo(lx, y);
        ctx.bezierCurveTo(
          lx + (r2 - 0.5) * 20, y + h * 0.33,
          lx - (r - 0.5) * 18, y + h * 0.66,
          lx + (r2 - 0.5) * 12, y + h
        );
      } else {
        const ly = y + (i / n) * h + (r - 0.5) * 14;
        ctx.moveTo(x, ly);
        ctx.bezierCurveTo(
          x + w * 0.33, ly + (r2 - 0.5) * 12,
          x + w * 0.66, ly - (r - 0.5) * 10,
          x + w, ly + (r2 - 0.5) * 8
        );
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawWallHatching(ctx, x, y, w, h, alpha, count) {
    ctx.save();
    ctx.strokeStyle = `rgba(0,0,0,${alpha || 0.16})`;
    ctx.lineWidth = 1.5;
    const n = count || 52;
    for (let i = 0; i < n; i++) {
      const rx = x + hash(i * 3.7 + 1.3 + x * 0.03) * w;
      const ry = y + hash(i * 9.1 + 0.7 + y * 0.03) * h;
      const len = 26 + hash(i * 5.3) * 62;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - len * 0.22, ry + len);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawPerspectiveOakFloor(ctx, yTop, vpX, vpY, tintHexLeft, tintHexRight, plankCount) {
    const h = H - yTop;
    const fg = ctx.createLinearGradient(0, yTop, W, yTop);
    fg.addColorStop(0, tintHexLeft || '#1c2a3a');
    fg.addColorStop(0.5, '#1d1716');
    fg.addColorStop(1, tintHexRight || '#2e1f17');
    ctx.fillStyle = fg;
    ctx.fillRect(0, yTop, W, h);

    const dg = ctx.createLinearGradient(0, yTop, 0, H);
    dg.addColorStop(0, 'rgba(0,0,0,0.06)');
    dg.addColorStop(0.52, 'rgba(4,5,10,0.34)');
    dg.addColorStop(1, 'rgba(2,3,7,0.78)');
    ctx.fillStyle = dg;
    ctx.fillRect(0, yTop, W, h);

    ctx.save();
    ctx.beginPath(); ctx.rect(0, yTop, W, h); ctx.clip();
    const n = plankCount || 14;
    for (let i = 0; i <= n; i++) {
      const botX = lerp(-240, W + 240, i / n);
      const tTop = (yTop - vpY) / (H - vpY);
      const topX = lerp(vpX, botX, tTop);
      ctx.strokeStyle = 'rgba(4,5,9,0.72)';
      ctx.lineWidth = 2.6 + Math.abs(i - n * 0.5) * 0.14;
      ctx.beginPath(); ctx.moveTo(topX, yTop); ctx.lineTo(botX, H); ctx.stroke();

      ctx.strokeStyle = i < n * 0.5 ? 'rgba(186,230,253,0.08)' : 'rgba(251,191,36,0.07)';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(topX + 4, yTop); ctx.lineTo(botX + 10, H); ctx.stroke();
    }

    let y = yTop + 18;
    let step = 28;
    let row = 0;
    while (y < H) {
      ctx.strokeStyle = 'rgba(4,5,9,0.42)';
      ctx.lineWidth = 2;
      for (let j = 0; j < n; j++) {
        if ((j + row) % 3 !== 0) continue;
        const bx0 = lerp(-240, W + 240, j / n);
        const bx1 = lerp(-240, W + 240, (j + 1) / n);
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

    ctx.fillStyle = 'rgba(0,0,0,0.48)';
    ctx.fillRect(0, yTop, W, 12);
    ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, yTop); ctx.lineTo(W, yTop); ctx.stroke();
  }

  function drawSteamClouds(ctx, t, x0, y0, w, h, count, alpha, speedY, cyanTint) {
    ctx.save();
    for (let i = 0; i < count; i++) {
      const r1 = hash(i * 13.7 + 1.1);
      const r2 = hash(i * 29.3 + 2.7);
      const cycle = ((t * (0.20 + r1 * 0.22) * (speedY || 1) + r2) % 1.0);
      const px = x0 + r1 * w + Math.sin(t * (0.9 + r2 * 0.8) + i * 2.1) * 34;
      const py = y0 + h - cycle * (h + 90);
      const rad = 46 + r2 * 78 + cycle * 38;
      const fade = Math.sin(cycle * Math.PI) * (alpha ?? 0.22);
      if (fade <= 0.005) continue;
      const sg = ctx.createRadialGradient(px, py, rad * 0.12, px, py, rad);
      if (cyanTint !== false) {
        sg.addColorStop(0, `rgba(214,240,255,${fade.toFixed(3)})`);
        sg.addColorStop(0.55, `rgba(148,205,235,${(fade * 0.55).toFixed(3)})`);
        sg.addColorStop(1, 'rgba(148,205,235,0)');
      } else {
        sg.addColorStop(0, `rgba(226,232,240,${fade.toFixed(3)})`);
        sg.addColorStop(1, 'rgba(226,232,240,0)');
      }
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(px, py, rad, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawVignette(ctx, strength, crimson) {
    const s = strength ?? 0.48;
    const vg = ctx.createRadialGradient(W * 0.46, H * 0.39, 250, W * 0.5, H * 0.48, 1220);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(0.68, crimson ? `rgba(52,6,12,${(s * 0.36).toFixed(3)})` : `rgba(3,6,14,${(s * 0.34).toFixed(3)})`);
    vg.addColorStop(1, crimson ? `rgba(38,4,8,${s.toFixed(3)})` : `rgba(2,4,10,${s.toFixed(3)})`);
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);
  }

  function drawForensicBrackets(ctx, x, y, w, h, color, pulseAlpha) {
    const a = pulseAlpha ?? 0.92;
    const len = Math.min(34, w * 0.26, h * 0.26);
    ctx.save();
    ctx.strokeStyle = color || '#ef4444';
    ctx.globalAlpha = a;
    ctx.lineWidth = 5;
    ctx.lineCap = 'square';
    ctx.shadowColor = color || '#ef4444';
    ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.moveTo(x, y + len); ctx.lineTo(x, y); ctx.lineTo(x + len, y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + w - len, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + len); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y + h - len); ctx.lineTo(x, y + h); ctx.lineTo(x + len, y + h); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + w - len, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w, y + h - len); ctx.stroke();
    ctx.restore();
  }

  function drawAcousticRings(ctx, cx, cy, t, color, maxR, count) {
    ctx.save();
    const n = count || 3;
    for (let i = 0; i < n; i++) {
      const u = ((t * 1.45 + i / n) % 1.0);
      const r = 24 + u * (maxR || 150);
      ctx.strokeStyle = color || '#38bdf8';
      ctx.globalAlpha = (1 - u) * 0.72;
      ctx.lineWidth = 4 - u * 2;
      ctx.beginPath(); ctx.arc(cx, cy, r, -0.75, 0.75); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI - 0.75, Math.PI + 0.75); ctx.stroke();
    }
    ctx.restore();
  }

  // Sculpted athletic white-and-navy lace-up sneaker (front / 3/4 view)
  function drawSneakerFront(ctx, cx, cy, sc, tiltDeg) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((tiltDeg || 0) * Math.PI / 180);
    ctx.scale(sc, sc);

    // Ground contact shadow
    ctx.fillStyle = 'rgba(4,12,24,0.52)';
    ctx.beginPath(); ctx.ellipse(0, 26, 62, 13, 0, 0, Math.PI * 2); ctx.fill();

    // Dark gum outsole + white foxing band
    ctx.fillStyle = '#0f172a'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.roundRect(-52, 8, 104, 18, 7); ctx.fill(); ctx.stroke();

    // Curved canvas upper + raised tongue
    const ug = ctx.createLinearGradient(-48, -42, 48, 14);
    ug.addColorStop(0, '#f8fafc'); ug.addColorStop(0.65, '#cbd5e1'); ug.addColorStop(1, '#94a3b8');
    ctx.fillStyle = ug;
    ctx.beginPath();
    ctx.moveTo(-48, 10);
    ctx.quadraticCurveTo(-50, -34, -20, -44);
    ctx.lineTo(20, -44);
    ctx.quadraticCurveTo(50, -34, 48, 10);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Navy ankle collar + raised shoe tongue
    ctx.fillStyle = '#1e3a8a';
    ctx.beginPath(); ctx.roundRect(-28, -56, 56, 22, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath(); ctx.roundRect(-16, -46, 32, 24, 6); ctx.fill(); ctx.stroke();

    // Side navy stripe accents
    ctx.fillStyle = '#1e3a8a';
    ctx.beginPath(); ctx.moveTo(-48, -2); ctx.lineTo(-26, -14); ctx.lineTo(-26, 6); ctx.lineTo(-48, 8); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(48, -2); ctx.lineTo(26, -14); ctx.lineTo(26, 6); ctx.lineTo(48, 8); ctx.closePath(); ctx.fill();

    // Rubber white toe-cap dome + seam
    ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = '#64748b'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(0, 8, 30, Math.PI, 0, false); ctx.closePath(); ctx.fill(); ctx.stroke();

    // Eyelets & crisp criss-cross laces
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
    for (const ly of [-34, -24, -14]) {
      ctx.beginPath(); ctx.moveTo(-14, ly); ctx.lineTo(14, ly + 8); ctx.moveTo(14, ly); ctx.lineTo(-14, ly + 8); ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.arc(-16, ly, 2.5, 0, Math.PI * 2); ctx.arc(16, ly, 2.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // ---- REFINED GRAPHIC-NOVEL 22yo SISTER CHLOE FACE (Almond Eyes + Natural Shading) ----
  function drawChloeFace(ctx, fx, fy, sc, expr, t, look, outfit) {
    const uncanny = look === 'uncanny';
    const isReveal = expr === 'reveal_stare' || expr === 'caught_cold';
    ctx.save();
    ctx.translate(fx, fy);
    ctx.scale(sc, sc);

    // Messy low ponytail hanging behind neck
    ctx.fillStyle = '#1b110f'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(26, 12);
    ctx.quadraticCurveTo(66, 36, 58 + Math.sin(t * 2.1) * 3, 108);
    ctx.quadraticCurveTo(44, 96, 32, 56);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Back hair volume
    ctx.beginPath();
    ctx.ellipse(0, -8, 60, 72, 0, Math.PI * 0.85, Math.PI * 2.15);
    ctx.lineTo(52, 40); ctx.lineTo(-52, 40); ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Neck with under-chin cast shadow
    const skinBase = uncanny && isReveal ? '#b3b89d' : '#cfa289';
    const skinShade = uncanny && isReveal ? '#858a72' : '#a87a62';
    ctx.fillStyle = skinShade; ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
    ctx.fillRect(-19, 46, 38, 50); ctx.strokeRect(-19, 46, 38, 50);
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath(); ctx.ellipse(0, 56, 20, 11, 0, 0, Math.PI * 2); ctx.fill();

    // Sculpted jaw & cheekbones
    const faceG = ctx.createRadialGradient(-14, -22, 12, 0, 10, 86);
    faceG.addColorStop(0, uncanny && isReveal ? '#c4c7ad' : '#e4be9f');
    faceG.addColorStop(0.66, skinBase);
    faceG.addColorStop(1, skinShade);
    ctx.fillStyle = faceG;
    ctx.beginPath();
    ctx.moveTo(-46, -22);
    ctx.bezierCurveTo(-48, 22, -32, 62, 0, 70);
    ctx.bezierCurveTo(32, 62, 48, 22, 46, -22);
    ctx.bezierCurveTo(44, -64, 24, -74, 0, -74);
    ctx.bezierCurveTo(-24, -74, -44, -64, -46, -22);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Clipped subtle chiaroscuro cheek hatch + damp sheen
    ctx.save();
    ctx.clip();
    ctx.fillStyle = 'rgba(42,20,16,0.14)';
    ctx.beginPath(); ctx.ellipse(-44, 16, 22, 46, 0.14, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(44, 16, 22, 46, -0.14, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.14)'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(-44 + i * 3, 20 + i * 4); ctx.lineTo(-32 + i * 3, 30 + i * 4);
      ctx.moveTo(44 - i * 3, 20 + i * 4); ctx.lineTo(32 - i * 3, 30 + i * 4);
      ctx.stroke();
    }
    if (outfit === 'sage_hoodie' && !uncanny) {
      ctx.fillStyle = 'rgba(214,240,255,0.22)';
      ctx.beginPath(); ctx.ellipse(-26, 12, 8, 18, 0.25, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(25, 8, 7, 16, -0.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    // Parted hair bangs + subtle highlight strands
    ctx.fillStyle = '#211613'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-52, -8);
    ctx.bezierCurveTo(-54, -64, -20, -80, 2, -79);
    ctx.bezierCurveTo(26, -80, 54, -62, 52, -4);
    ctx.quadraticCurveTo(36, -42, 4, -46);
    ctx.quadraticCurveTo(-18, -42, -52, -8);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(180,140,120,0.22)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(-10, -54, 24, Math.PI * 1.1, Math.PI * 1.55); ctx.stroke();

    // Loose cheek strands
    ctx.strokeStyle = '#1b110f'; ctx.lineWidth = 4.6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-42, -22); ctx.quadraticCurveTo(-36, 12, -39, 44);
    ctx.moveTo(41, -24); ctx.quadraticCurveTo(35, 6, 37, 30);
    ctx.stroke();

    // Almond-shaped graphic-novel eyes (NO startled O-rings!)
    const blink = (expr === 'pleading' || expr === 'relief_urgent')
      ? (Math.sin(t * 2.4) > 0.965 ? 0.14 : 1.0) : 1.0;

    for (const side of [-1, 1]) {
      const ex = side * 20;
      const ey = -10 + (uncanny && side < 0 ? 3 : 0);
      const eh = (uncanny && side < 0 ? 5.2 : isReveal ? 7.6 : 6.8) * blink;

      // Soft recessed orbital cavity shadow
      ctx.fillStyle = isReveal ? 'rgba(48,26,34,0.42)' : 'rgba(64,42,38,0.22)';
      ctx.beginPath(); ctx.ellipse(ex, ey + 2, 16, 11, 0, 0, Math.PI * 2); ctx.fill();

      // Almond sclera clipped cleanly
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(ex - 14.5, ey);
      ctx.quadraticCurveTo(ex, ey - eh * 1.45, ex + 14.5, ey);
      ctx.quadraticCurveTo(ex, ey + eh * 1.15, ex - 14.5, ey);
      ctx.closePath();
      ctx.fillStyle = isReveal ? '#e6ebf2' : '#f1f5f9';
      ctx.fill();
      ctx.clip();

      if (eh > 2.2) {
        const pxShift = (expr === 'pleading' || expr === 'relief_urgent') ? Math.sin(t * 1.4) * 1.1 : 0;
        const pyShift = isReveal ? 0 : -0.4;
        if (isReveal) {
          ctx.strokeStyle = 'rgba(220,38,38,0.52)'; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(ex + side * 13, ey - 1); ctx.lineTo(ex + side * 6, ey + 1); ctx.stroke();
        }
        ctx.fillStyle = uncanny && isReveal ? '#738e88' : '#3d6368';
        ctx.beginPath(); ctx.arc(ex + pxShift + (uncanny && side > 0 ? 2 : 0), ey + pyShift, 5.4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#05070c';
        ctx.beginPath(); ctx.arc(ex + pxShift + (uncanny && side > 0 ? 2 : 0), ey + pyShift, isReveal ? 2.3 : 3.0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(ex + pxShift - 1.8, ey + pyShift - 1.6, 1.3, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();

      // Thick dark graphic-novel upper lashline + subtle lower rim
      ctx.strokeStyle = INK; ctx.lineWidth = 3.8; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ex - 15, ey + 0.5);
      ctx.quadraticCurveTo(ex, ey - eh * 1.45, ex + 15, ey + 0.5);
      ctx.stroke();
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(ex - 12, ey + 2);
      ctx.quadraticCurveTo(ex, ey + eh * 1.15, ex + 12, ey + 2);
      ctx.stroke();

      // Furrowed worried inner eyebrows for pleading/relief
      ctx.strokeStyle = '#1b110e';
      ctx.lineWidth = uncanny ? 2.4 : 4.0;
      ctx.beginPath();
      if (expr === 'pleading' || expr === 'relief_urgent') {
        ctx.moveTo(ex - side * 14, ey - 20);
        ctx.quadraticCurveTo(ex, ey - 18, ex + side * 14, ey - 12);
      } else if (expr === 'caught_cold') {
        ctx.moveTo(ex - side * 14, ey - 17); ctx.lineTo(ex + side * 14, ey - 15);
      } else {
        ctx.moveTo(ex - side * 14, ey - 19); ctx.lineTo(ex + side * 14, ey - 16);
      }
      ctx.stroke();
    }

    // Subtle shadowed nose ridge & tip
    ctx.strokeStyle = 'rgba(42,24,18,0.56)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-1, -4); ctx.lineTo(uncanny ? -4 : -2, 18); ctx.lineTo(5, 22); ctx.stroke();

    // Mouth (downturned urgent trembling — NEVER grinning!)
    const talk = (expr === 'relief_urgent' || expr === 'pleading') ? Math.max(0, Math.sin(t * 14)) * 5 : 0;
    ctx.strokeStyle = INK; ctx.lineWidth = 3.0;
    if (uncanny && isReveal) {
      ctx.fillStyle = '#12080a';
      ctx.beginPath(); ctx.roundRect(-24, 34, 48, 12, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#dcd7c5';
      for (let ti = 0; ti < 6; ti++) {
        if (ti === 4) continue;
        ctx.fillRect(-20 + ti * 7, 35.5, 5.5, 8.5);
      }
    } else if (expr === 'pleading' || expr === 'relief_urgent') {
      ctx.fillStyle = '#2d0d12';
      ctx.beginPath();
      ctx.moveTo(-16, 42);
      ctx.quadraticCurveTo(0, 33 - talk * 0.4, 16, 42);
      ctx.quadraticCurveTo(0, 44 + talk * 1.4, -16, 42);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ece6df'; ctx.fillRect(-9, 37, 18, 3.0);
    } else if (expr === 'caught_cold') {
      ctx.beginPath(); ctx.moveTo(-14, 39); ctx.lineTo(14, 39); ctx.stroke();
    } else {
      ctx.fillStyle = '#2a1216';
      ctx.beginPath(); ctx.ellipse(0, 40, 12, 4.0, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  // Realistic tapered kraft paper takeout bag w/ unified attached gusseted mouth!
  function drawKraftTakeoutBag(ctx, x, y, sc, rotDeg, openAmount) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((rotDeg || 0) * Math.PI / 180);
    ctx.scale(sc, sc);
    const open = clamp(openAmount || 0, 0, 1);

    const bg = ctx.createLinearGradient(-44, -64, 44, 64);
    bg.addColorStop(0, '#be915e'); bg.addColorStop(0.55, '#966b3f'); bg.addColorStop(1, '#684524');
    ctx.fillStyle = bg; ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(-36 - open * 6, -64);
    ctx.lineTo(36 + open * 6, -64);
    ctx.lineTo(44, 62);
    ctx.lineTo(-44, 62);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Gusset crease folds & side depth shading
    ctx.strokeStyle = 'rgba(42,24,10,0.48)'; ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-32, -60); ctx.lineTo(-36, 58);
    ctx.moveTo(32, -60); ctx.lineTo(36, 58);
    ctx.moveTo(-6, -24); ctx.lineTo(-14, 58);
    ctx.stroke();

    if (open > 0.05) {
      // Unified attached hollow mouth opening right out of top rim!
      const rx = 36 + open * 6;
      const ry = 12 + open * 16;
      ctx.fillStyle = '#1b1107'; ctx.strokeStyle = INK; ctx.lineWidth = 4.2;
      ctx.beginPath(); ctx.ellipse(0, -64, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Spotless pale inner paper wall proving completely EMPTY!
      ctx.fillStyle = '#d4ad7d';
      ctx.beginPath(); ctx.ellipse(0, -64 + ry * 0.14, rx * 0.78, ry * 0.65, 0, 0, Math.PI); ctx.fill();
      ctx.strokeStyle = 'rgba(62,38,18,0.5)'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-16, -64 - ry * 0.3); ctx.lineTo(-10, -64 + ry * 0.45);
      ctx.moveTo(16, -64 - ry * 0.3); ctx.lineTo(10, -64 + ry * 0.45); ctx.stroke();
    } else {
      // Folded-down top crease + handle fold
      ctx.fillStyle = '#ab7d4d'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect(-39, -76, 78, 22, 4); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(0,0,0,0.34)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-34, -65); ctx.lineTo(34, -65); ctx.stroke();
    }
    ctx.restore();
  }

  // Reusable full-body Foyer Chloe rig (articulated arms + hands + sneakers!)
  function drawFoyerChloeStanding(ctx, cx, baseY, sc, expr, t, mode, look) {
    ctx.save();
    ctx.translate(cx, baseY);
    ctx.scale(sc, sc);
    const breathe = mode === 'caught_deadbolt' || mode === 'standoff' ? 0 : Math.sin(t * 2.4) * 3;

    // Ground contact shadow
    ctx.fillStyle = 'rgba(0,0,0,0.50)';
    ctx.beginPath(); ctx.ellipse(0, 8, 86, 18, 0, 0, Math.PI * 2); ctx.fill();

    // Boots/shoes anchored cleanly on floor
    ctx.fillStyle = '#18181b'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    for (const sd of [-1, 1]) {
      ctx.beginPath(); ctx.roundRect(sd * 36 - 24, -18, 48, 22, 8); ctx.fill(); ctx.stroke();
    }

    // Dark jeans legs w/ seam & knee crease
    ctx.fillStyle = '#1b2638'; ctx.strokeStyle = INK; ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(-54, -206); ctx.lineTo(54, -206);
    ctx.lineTo(58, -14); ctx.lineTo(14, -14);
    ctx.lineTo(0, -118); ctx.lineTo(-14, -14);
    ctx.lineTo(-58, -14); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(148,163,184,0.16)'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(-36, -166); ctx.lineTo(-38, -28); ctx.moveTo(36, -166); ctx.lineTo(38, -28); ctx.stroke();

    // Burgundy/wine rain jacket torso
    const jg = ctx.createLinearGradient(-92, -384, 92, -196);
    jg.addColorStop(0, '#8f2e43'); jg.addColorStop(0.55, '#691e2f'); jg.addColorStop(1, '#3d101b');
    ctx.fillStyle = jg; ctx.strokeStyle = INK; ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(-66, -186);
    ctx.lineTo(-84, -328 + breathe);
    ctx.quadraticCurveTo(-70, -380 + breathe, -22, -384 + breathe);
    ctx.lineTo(22, -384 + breathe);
    ctx.quadraticCurveTo(70, -380 + breathe, 84, -328 + breathe);
    ctx.lineTo(66, -186);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Zipper placket & charcoal tee V-neck
    ctx.fillStyle = '#1e293b';
    ctx.beginPath(); ctx.moveTo(-22, -384 + breathe); ctx.lineTo(0, -342 + breathe); ctx.lineTo(22, -384 + breathe); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#3b0f19'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -342 + breathe); ctx.lineTo(0, -188); ctx.stroke();

    if (mode === 'caught_deadbolt') {
      // Left arm hanging stiffly straight down at her side (ignoring the empty bag!)
      ctx.fillStyle = '#631c2c'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-80, -328); ctx.lineTo(-104, -220); ctx.lineTo(-76, -214); ctx.lineTo(-60, -296);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#cfa289';
      ctx.beginPath(); ctx.ellipse(-90, -206, 15, 20, 0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Right forearm reaching slyly behind hip toward brass deadbolt!
      ctx.fillStyle = '#5c1828';
      ctx.beginPath();
      ctx.moveTo(78, -322);
      ctx.quadraticCurveTo(126, -294, 166, -268);
      ctx.lineTo(156, -244);
      ctx.quadraticCurveTo(112, -268, 70, -284);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#cfa289';
      ctx.beginPath(); ctx.arc(166, -256, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (mode === 'standoff') {
      // Left arm stiff down, right arm curving smoothly behind her hip toward locked deadbolt (NO stump!)
      ctx.fillStyle = '#631c2c'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-78, -328); ctx.lineTo(-102, -216); ctx.lineTo(-74, -210); ctx.lineTo(-58, -292);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#cfa289';
      ctx.beginPath(); ctx.ellipse(-88, -200, 14, 18, 0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Tapered right sleeve bending cleanly behind torso toward back lock
      ctx.fillStyle = '#561625';
      ctx.beginPath();
      ctx.moveTo(78, -326); ctx.quadraticCurveTo(106, -290, 96, -242);
      ctx.lineTo(64, -216); ctx.lineTo(54, -242);
      ctx.quadraticCurveTo(78, -268, 62, -296);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#cfa289';
      ctx.beginPath(); ctx.ellipse(58, -226, 13, 15, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (mode === 'holding_bag') {
      // Both full arms + continuous folded kraft takeout bag visible in wide shots BEFORE br_b12!
      ctx.fillStyle = '#631c2c'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-78, -328); ctx.lineTo(-102, -216); ctx.lineTo(-74, -210); ctx.lineTo(-58, -292);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#cfa289';
      ctx.beginPath(); ctx.ellipse(-88, -200, 14, 18, 0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      ctx.fillStyle = '#631c2c';
      ctx.beginPath();
      ctx.moveTo(78, -328); ctx.lineTo(106, -254); ctx.lineTo(84, -220);
      ctx.lineTo(54, -242); ctx.lineTo(74, -262); ctx.lineTo(58, -304);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      drawKraftTakeoutBag(ctx, 72, -224, 0.88, -6, 0);
      ctx.fillStyle = '#cfa289'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.roundRect(66, -268, 34, 18, 8); ctx.fill(); ctx.stroke();
    } else {
      // Left warning/beckoning raised arm & palm
      const wave = mode === 'passed_relief' ? Math.sin(t * 10) * 14 : Math.sin(t * 5) * 4;
      ctx.fillStyle = '#732134'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-80, -326 + breathe);
      ctx.lineTo(-132, -356 + wave);
      ctx.lineTo(-116, -382 + wave);
      ctx.lineTo(-66, -342 + breathe);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#cfa289';
      ctx.beginPath(); ctx.arc(-126, -372 + wave, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Right arm visibly bent holding & cradling the folded kraft takeout bag!
      ctx.fillStyle = '#631c2c';
      ctx.beginPath();
      ctx.moveTo(78, -328 + breathe);
      ctx.lineTo(106, -254 + breathe);
      ctx.lineTo(84, -220 + breathe);
      ctx.lineTo(54, -242 + breathe);
      ctx.lineTo(74, -262 + breathe);
      ctx.lineTo(58, -304 + breathe);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      drawKraftTakeoutBag(ctx, 72, -224 + breathe, 0.88, -6, 0);

      // Gripping fingers curled across top edge of kraft bag!
      ctx.fillStyle = '#cfa289'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.roundRect(66, -268 + breathe, 34, 18, 8); ctx.fill(); ctx.stroke();
    }

    drawChloeFace(ctx, 0, -430 + breathe, 0.90, expr, t, look, 'burgundy_jacket');
    ctx.restore();
  }

  // Sculpted back-view OTS protagonist (beanie/hoodie + hanging sleeves + shoes + SOLID pelvis!)
  function drawHallProtagonistOTS(ctx, cx, baseY, sc, headTurnDeg, stepRight) {
    ctx.save();
    ctx.translate(cx, baseY);
    ctx.scale(sc, sc);

    ctx.fillStyle = 'rgba(0,0,0,0.52)';
    ctx.beginPath(); ctx.ellipse(0, 12, 96, 22, 0, 0, Math.PI * 2); ctx.fill();

    // Sneakers anchored cleanly beneath sweatpants cuffs
    const sx = stepRight ? 18 : 0;
    ctx.fillStyle = '#0f172a'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.roundRect(-72, -8, 52, 20, 8); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(22 + sx * 0.6, -8, 52, 20, 8); ctx.fill(); ctx.stroke();

    // Sweatpants legs + SOLID continuous pelvis polygon
    ctx.fillStyle = '#182132'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-64, -198);
    ctx.lineTo(64, -198);
    ctx.lineTo(74 + sx, -10);
    ctx.lineTo(24 + sx * 0.6, -10);
    ctx.lineTo(8, -110);
    ctx.lineTo(-8, -110);
    ctx.lineTo(-24, -10);
    ctx.lineTo(-74, -10);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.strokeStyle = 'rgba(148,163,184,0.16)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-48, -162); ctx.lineTo(-50, -28); ctx.moveTo(46, -162); ctx.lineTo(52 + sx * 0.8, -28); ctx.stroke();

    // Hanging left & right jacket sleeves + fists (NO armless torso!)
    ctx.fillStyle = '#192231'; ctx.strokeStyle = INK; ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(-88, -326); ctx.lineTo(-116, -214); ctx.lineTo(-84, -206); ctx.lineTo(-68, -290);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(88, -326); ctx.lineTo(116, -214); ctx.lineTo(84, -206); ctx.lineTo(68, -290);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#cfa289';
    ctx.beginPath(); ctx.arc(-98, -196, 14, 0, Math.PI * 2); ctx.arc(98, -196, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Dark slate hooded jacket torso
    const tg = ctx.createLinearGradient(-102, -370, 102, -172);
    tg.addColorStop(0, '#222d40'); tg.addColorStop(0.5, '#161e2b'); tg.addColorStop(1, '#2b2326');
    ctx.fillStyle = tg; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-74, -182);
    ctx.lineTo(-96, -310);
    ctx.quadraticCurveTo(-84, -366, -30, -372);
    ctx.lineTo(30, -372);
    ctx.quadraticCurveTo(84, -366, 96, -310);
    ctx.lineTo(74, -182);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Cool left / warm right rim light tying protagonist seamlessly into dual-door hall!
    ctx.strokeStyle = 'rgba(56,189,248,0.48)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-90, -308); ctx.quadraticCurveTo(-78, -358, -30, -368); ctx.stroke();
    ctx.strokeStyle = 'rgba(251,191,36,0.40)';
    ctx.beginPath(); ctx.moveTo(90, -308); ctx.quadraticCurveTo(78, -358, 30, -368); ctx.stroke();

    // Draped hoodie back hood mound
    ctx.fillStyle = '#1b2434'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(0, -348, 48, 24, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Sculpted back of head + knit beanie ridge
    ctx.save();
    ctx.translate(0, -408);
    ctx.rotate((headTurnDeg || 0) * Math.PI / 180);
    ctx.fillStyle = '#181416'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.ellipse(0, 0, 48, 56, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(186,230,253,0.35)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, 45, Math.PI * 0.9, Math.PI * 1.48); ctx.stroke();
    ctx.strokeStyle = 'rgba(251,191,36,0.32)';
    ctx.beginPath(); ctx.arc(0, 0, 45, -Math.PI * 0.45, Math.PI * 0.12); ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  // Reusable bathroom door leaf (dh-proportional scaling + full arms/sneakers on open reveal!)
  function drawBathroomDoorUnit(ctx, dx, dy, dw, dh, opts, t) {
    const o = opts || {};
    const swing = clamp(o.swing || 0, 0, 1);
    const crimson = !!o.crimson;
    const leverDeg = o.leverDeg || 0;
    const figSc = (dh / 552) * 0.88; // ALWAYS fits cleanly inside doorway with headroom!

    // Outer door casing & jamb
    ctx.fillStyle = crimson ? '#2b1318' : '#232f3d';
    ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.fillRect(dx - 22, dy - 20, dw + 44, dh + 22);
    ctx.strokeRect(dx - 22, dy - 20, dw + 44, dh + 22);

    ctx.save();
    ctx.beginPath(); ctx.rect(dx, dy, dw, dh); ctx.clip();

    // Bright steamy cyan-tiled bathroom wall inside
    const bg = ctx.createLinearGradient(dx, dy, dx + dw, dy + dh);
    bg.addColorStop(0, '#143347'); bg.addColorStop(0.55, '#0e2230'); bg.addColorStop(1, '#08131d');
    ctx.fillStyle = bg; ctx.fillRect(dx, dy, dw, dh);

    const tile = Math.max(36, 52 * (dh / 552));
    ctx.strokeStyle = 'rgba(186,230,253,0.12)'; ctx.lineWidth = 2;
    for (let tx = dx; tx < dx + dw; tx += tile) { ctx.beginPath(); ctx.moveTo(tx, dy); ctx.lineTo(tx, dy + dh); ctx.stroke(); }
    for (let ty = dy; ty < dy + dh; ty += tile) { ctx.beginPath(); ctx.moveTo(dx, ty); ctx.lineTo(dx + dw, ty); ctx.stroke(); }

    // Porcelain shower tub rim, half-drawn curtain & overhead pouring showerhead!
    ctx.fillStyle = '#94a3b8'; ctx.fillRect(dx, dy + dh * 0.72, dw, dh * 0.28);
    ctx.fillStyle = '#142b3b'; ctx.fillRect(dx, dy + dh * 0.72, dw, 10);
    // Perspective bathroom floor tiles inside doorway threshold
    ctx.strokeStyle = 'rgba(186,230,253,0.18)'; ctx.lineWidth = 2;
    for (let fx = dx + 30; fx < dx + dw; fx += 64) {
      ctx.beginPath(); ctx.moveTo(fx, dy + dh * 0.72); ctx.lineTo(fx + (fx - (dx + dw * 0.5)) * 0.35, dy + dh); ctx.stroke();
    }
    // Half-drawn white vinyl shower curtain hanging on back-right rod
    ctx.fillStyle = 'rgba(203,213,225,0.22)';
    ctx.fillRect(dx + dw * 0.84, dy + dh * 0.14, dw * 0.16, dh * 0.58);
    // Overhead empty chrome showerhead pouring steady water streaks into EMPTY tub!
    const shX = dx + dw * 0.76, shY = dy + dh * 0.16;
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = Math.max(5, 8 * figSc);
    ctx.beginPath(); ctx.moveTo(dx + dw, shY - 10 * figSc); ctx.lineTo(shX, shY - 10 * figSc); ctx.lineTo(shX, shY + 6 * figSc); ctx.stroke();
    ctx.fillStyle = '#cbd5e1'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(shX, shY + 12 * figSc, 18 * figSc, Math.PI, 0, false); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(186,230,253,0.52)'; ctx.lineWidth = 2.6;
    for (let s = 0; s < 10; s++) {
      const sx = shX - 20 * figSc + s * 4.6 * figSc + Math.sin(t * 9 + s) * 1.4;
      const off = ((t * 520 + s * 44) % (dh * 0.54));
      ctx.beginPath(); ctx.moveTo(sx, shY + 22 * figSc + off * 0.55); ctx.lineTo(sx - 5, shY + 86 * figSc + off * 0.55); ctx.stroke();
    }

    // Fully dressed Bathroom Chloe revealed cleanly inside doorway!
    if (swing > 0.08) {
      const look = getStalkerLook();
      const chX = dx + dw * (swing > 0.72 ? 0.50 : 0.62);
      const chY = dy + dh - 4;
      ctx.save();
      ctx.translate(chX, chY);
      ctx.scale(figSc, figSc);

      // Unmistakable enlarged white-and-navy laced sneakers matching br_b05!
      drawSneakerFront(ctx, -38, -28, 0.78, -5);
      drawSneakerFront(ctx, 38, -28, 0.78, 5);

      // Dark jeans legs
      ctx.fillStyle = '#1b2638'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-54, -226); ctx.lineTo(54, -226);
      ctx.lineTo(60, -28); ctx.lineTo(12, -28);
      ctx.lineTo(0, -134); ctx.lineTo(-12, -28);
      ctx.lineTo(-60, -28); ctx.closePath(); ctx.fill(); ctx.stroke();

      // Damp hanging left & right hoodie sleeves + bare hands!
      ctx.fillStyle = '#3c5546'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-82, -348); ctx.lineTo(-108, -234); ctx.lineTo(-78, -226); ctx.lineTo(-60, -306);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(82, -348); ctx.lineTo(108, -234); ctx.lineTo(78, -226); ctx.lineTo(60, -306);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#cfa289';
      ctx.beginPath(); ctx.arc(-90, -214, 15, 0, Math.PI * 2); ctx.arc(90, -214, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Damp sage-green fleece zip hoodie torso
      const hg = ctx.createLinearGradient(-88, -418, 88, -210);
      hg.addColorStop(0, '#5a7a67'); hg.addColorStop(0.55, '#435e4e'); hg.addColorStop(1, '#26382e');
      ctx.fillStyle = hg; ctx.strokeStyle = INK; ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.moveTo(-66, -206);
      ctx.lineTo(-86, -348);
      ctx.quadraticCurveTo(-72, -404, -22, -410);
      ctx.lineTo(22, -410);
      ctx.quadraticCurveTo(72, -404, 86, -348);
      ctx.lineTo(66, -206);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Center zip line, pocket seam & wet dark shoulder patches
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, -406); ctx.lineTo(0, -208); ctx.stroke();
      ctx.fillStyle = 'rgba(18,34,26,0.46)';
      ctx.beginPath(); ctx.ellipse(-34, -382, 22, 13, 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(34, -382, 22, 13, -0.2, 0, Math.PI * 2); ctx.fill();

      // Damp Chloe face staring straight into hallway
      drawChloeFace(ctx, 0, -458, 0.86, 'reveal_stare', t, look, 'sage_hoodie');
      ctx.restore();
      drawSteamClouds(ctx, t, dx + 14, dy + dh * 0.25, dw - 28, dh * 0.72, 10, 0.20, 1.0, true);
    }
    ctx.restore();

    // Door leaf foreshortened cleanly as it swings inward/left!
    const leafW = Math.max(18, dw * (1 - swing * 0.88));
    if (leafW > 20) {
      ctx.save();
      ctx.fillStyle = crimson ? '#3b2429' : '#313d4c';
      ctx.strokeStyle = INK; ctx.lineWidth = 6;
      ctx.fillRect(dx, dy, leafW, dh); ctx.strokeRect(dx, dy, leafW, dh);
      ctx.fillStyle = 'rgba(255,255,255,0.04)';
      ctx.fillRect(dx + 6, dy + 6, leafW * 0.16, dh - 12);

      // Upper ribbed frosted glass transom window
      const gx = dx + leafW * 0.12;
      const gy = dy + dh * 0.098;
      const gw = leafW * 0.76;
      const gh = dh * 0.482;
      const gg = ctx.createRadialGradient(gx + gw * 0.5, gy + gh * 0.45, 18, gx + gw * 0.5, gy + gh * 0.5, Math.max(24, gw * 0.88));
      if (o.lightOn !== false) {
        gg.addColorStop(0, o.waterOff ? '#7ca5bf' : '#cceefe');
        gg.addColorStop(0.52, o.waterOff ? '#3d637b' : '#5aa6cc');
        gg.addColorStop(1, '#1b384d');
      } else {
        gg.addColorStop(0, '#2a3c4d'); gg.addColorStop(1, '#0f1722');
      }
      ctx.fillStyle = gg; ctx.fillRect(gx, gy, gw, gh);

      // Silhouette behind ribbed glass ONLY when closed (swing < 0.08 — NEVER double-draw next to revealed Chloe!)
      if (o.showSilhouette !== false && swing < 0.08) {
        ctx.save();
        ctx.beginPath(); ctx.rect(gx, gy, gw, gh); ctx.clip();
        const bob = o.still ? 0 : Math.sin(t * 2.8) * 5;
        ctx.fillStyle = o.waterOff ? 'rgba(6,13,22,0.82)' : 'rgba(10,24,38,0.68)';
        const headSc = Math.min(1, dh / 552);
        ctx.save();
        ctx.translate(gx + gw * 0.5, gy + gh * 0.54 + bob);
        ctx.scale(headSc, headSc);
        ctx.rotate((o.headTilt || 0) * Math.PI / 180);
        // Tapered human jawline + uneven wet hair + hunched shoulders (NO avatar egg / stray pill!)
        ctx.beginPath();
        ctx.moveTo(-36, -34);
        ctx.bezierCurveTo(-40, 10, -24, 34, -14, 42);
        ctx.lineTo(14, 42);
        ctx.bezierCurveTo(24, 34, 40, 10, 36, -34);
        ctx.bezierCurveTo(32, -68, -32, -68, -36, -34);
        ctx.closePath(); ctx.fill();
        // Flowing wet hair shadow strands along cheeks/shoulders
        ctx.beginPath();
        ctx.moveTo(-36, -24); ctx.quadraticCurveTo(-48, 22, -40, 62); ctx.lineTo(-22, 46); ctx.closePath(); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(36, -24); ctx.quadraticCurveTo(48, 20, 42, 64); ctx.lineTo(22, 46); ctx.closePath(); ctx.fill();
        ctx.restore();
        ctx.beginPath();
        ctx.moveTo(gx + gw * 0.14, gy + gh + 10);
        ctx.quadraticCurveTo(gx + gw * 0.20, gy + gh * 0.67 + bob, gx + gw * 0.5, gy + gh * 0.63 + bob);
        ctx.quadraticCurveTo(gx + gw * 0.80, gy + gh * 0.67 + bob, gx + gw * 0.86, gy + gh + 10);
        ctx.closePath(); ctx.fill();

        if (o.palmPress) {
          const px = gx + gw * 0.70 + (o.slapShake || 0);
          const py = gy + gh * 0.52;
          ctx.fillStyle = 'rgba(10,24,38,0.86)';
          // Forearm shadow sloping inward into shoulder
          ctx.beginPath(); ctx.moveTo(px - 10, py + 24); ctx.lineTo(px - 36, py + 128); ctx.lineTo(px + 2, py + 128); ctx.lineTo(px + 18, py + 20); ctx.closePath(); ctx.fill();
          ctx.beginPath(); ctx.ellipse(px, py, 20, 25, -0.15, 0, Math.PI * 2); ctx.fill();
          for (const [fx, fy, ang, fh] of [[-19, -12, -0.58, 26], [-11, -30, -0.22, 34], [0, -35, 0, 38], [11, -30, 0.22, 34], [20, -17, 0.48, 26]]) {
            ctx.save(); ctx.translate(px + fx, py + fy); ctx.rotate(ang);
            ctx.beginPath(); ctx.roundRect(-3.8, -fh * 0.5, 7.6, fh, 4); ctx.fill(); ctx.restore();
          }
          if (o.slapRipple) {
            ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.arc(px, py, 26 + o.slapRipple * 44, 0, Math.PI * 2); ctx.stroke();
          }
        }
        ctx.restore();
      }
      // Ribbed vertical frosted glass lines
      ctx.save();
      ctx.beginPath(); ctx.rect(gx, gy, gw, gh); ctx.clip();
      ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 2;
      for (let rx = gx + 10; rx < gx + gw; rx += 12) { ctx.beginPath(); ctx.moveTo(rx, gy); ctx.lineTo(rx, gy + gh); ctx.stroke(); }
      ctx.restore();
      ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.strokeRect(gx, gy, gw, gh);

      // Recessed lower wood panel
      const px0 = dx + leafW * 0.14, pw0 = leafW * 0.72, py0 = dy + dh * 0.65, ph0 = dh * 0.27;
      ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 5; ctx.strokeRect(px0, py0, pw0, ph0);
      ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineWidth = 2; ctx.strokeRect(px0 + 6, py0 + 6, Math.max(4, pw0 - 12), Math.max(4, ph0 - 12));

      if (leafW > 80) {
        const hx = dx + leafW - Math.max(30, leafW * 0.11);
        const hy = dy + dh * 0.635;
        ctx.fillStyle = '#c2922a'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.roundRect(hx - 14, hy - 22, 28, 48, 8); ctx.fill(); ctx.stroke();
        ctx.save(); ctx.translate(hx, hy); ctx.rotate(leverDeg * Math.PI / 180);
        ctx.fillStyle = '#eab308';
        const lLen = Math.min(62, leafW * 0.18);
        ctx.beginPath(); ctx.roundRect(-lLen + 10, -8, lLen, 16, 7); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }

    ctx.fillStyle = '#64748b'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.fillRect(dx - 8, dy + dh * 0.16, 14, 34); ctx.strokeRect(dx - 8, dy + dh * 0.16, 14, 34);
    ctx.fillRect(dx - 8, dy + dh * 0.74, 14, 34); ctx.strokeRect(dx - 8, dy + dh * 0.74, 14, 34);
  }

  // ============================================================================
  // SCENE 1: bathroom_door_frost (#01, #04, #06, #09 shot2, #10, #15)
  // ============================================================================
  function drawBathroomDoorFrost(ctx, beat, clip, p, t) {
    const sp = (beat && beat.sceneProps) || {};
    const state = sp.state || 'steam_calling';
    const crimson = state === 'rattle_slap' || (state === 'swing_open_reveal' && p > 0.25);

    const wg = ctx.createLinearGradient(0, 0, W, 948);
    if (crimson) { wg.addColorStop(0, '#2a0b12'); wg.addColorStop(0.52, '#3d0e19'); wg.addColorStop(1, '#18060a'); }
    else { wg.addColorStop(0, '#13202f'); wg.addColorStop(0.55, '#192a3d'); wg.addColorStop(1, '#0d1520'); }
    ctx.fillStyle = wg; ctx.fillRect(0, 0, W, 948);
    drawWallHatching(ctx, 0, 0, W, 948, 0.16, 56);

    const halo = ctx.createRadialGradient(440, 620, 60, 440, 620, 520);
    halo.addColorStop(0, crimson ? 'rgba(239,68,68,0.28)' : 'rgba(56,189,248,0.28)');
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo; ctx.fillRect(0, 0, W, 1180);

    drawPerspectiveOakFloor(ctx, 948, 440, 520, crimson ? '#210c10' : '#182636', '#1c1616', 14);

    // Hand towel hook & thermostat
    ctx.fillStyle = '#64748b'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.fillRect(752, 602, 26, 18); ctx.strokeRect(752, 602, 26, 18);
    ctx.fillStyle = '#334155';
    ctx.beginPath(); ctx.moveTo(760, 620); ctx.lineTo(796, 626); ctx.lineTo(790, 796); ctx.lineTo(754, 788); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#cbd5e1'; ctx.beginPath(); ctx.roundRect(108, 690, 42, 66, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#64748b'; ctx.fillRect(123, 712, 12, 22);

    let swing = 0, leverDeg = 0, palmPress = false, still = false, waterOff = false, headTilt = 0;
    let slapShake = 0, slapRipple = 0, doorOffX = 0;
    if (state === 'palm_press_talk') palmPress = true;
    else if (state === 'still_silhouette') still = true;
    else if (state === 'water_stops_freeze') { still = true; waterOff = true; headTilt = 7 * easeOutCubic(clamp(p / 0.45, 0, 1)); }
    else if (state === 'rattle_slap') {
      palmPress = true; waterOff = true;
      leverDeg = Math.sin(t * 46) * 19; slapShake = Math.sin(t * 32) * 8;
      slapRipple = (t * 2.8) % 1.0; doorOffX = Math.sin(t * 54) * 5;
    } else if (state === 'swing_open_reveal') {
      waterOff = true; swing = easeOutCubic(clamp((p - 0.14) / 0.56, 0, 1));
    }

    ctx.save(); ctx.translate(doorOffX, 0);
    drawBathroomDoorUnit(ctx, 206, 396, 468, 552, { swing, crimson, leverDeg, palmPress, still, waterOff, headTilt, slapShake, slapRipple }, t);
    ctx.restore();

    if (state === 'steam_calling' || state === 'palm_press_talk' || state === 'still_silhouette') {
      drawSteamClouds(ctx, t, 175, 420, 520, 520, 14, 0.20, 1.0, true);
      const stripG = ctx.createLinearGradient(206, 948, 206, 1140);
      stripG.addColorStop(0, 'rgba(186,230,253,0.48)'); stripG.addColorStop(1, 'rgba(56,189,248,0)');
      ctx.fillStyle = stripG; ctx.fillRect(190, 948, 500, 192);
    } else if (state === 'swing_open_reveal') {
      drawSteamClouds(ctx, t, 190, 740, 500, 320, 16, 0.24, 0.8, true);
    }
    if (state === 'palm_press_talk') drawAcousticRings(ctx, 440, 584, t, '#38bdf8', 165, 3);

    drawVignette(ctx, crimson ? 0.52 : 0.44, crimson);
  }

  // ============================================================================
  // SCENE 2: bathroom_foyer_sis (#02, #07, #11 shot1, #13)
  // ============================================================================
  function drawBathroomFoyerSis(ctx, beat, clip, p, t) {
    const sp = (beat && beat.sceneProps) || {};
    const state = sp.state || 'pleading_foyer';
    const crimson = state === 'caught_deadbolt' && !!sp.dangerPhase;
    const look = getStalkerLook();

    const wg = ctx.createLinearGradient(0, 0, W, 948);
    if (crimson) { wg.addColorStop(0, '#290a10'); wg.addColorStop(0.5, '#3b0e18'); wg.addColorStop(1, '#150408'); }
    else { wg.addColorStop(0, '#241b17'); wg.addColorStop(0.55, '#1b1615'); wg.addColorStop(1, '#0f0e11'); }
    ctx.fillStyle = wg; ctx.fillRect(0, 0, W, 948);
    drawWallHatching(ctx, 0, 0, W, 948, 0.16, 48);

    const sg = ctx.createRadialGradient(440, 420, 40, 440, 560, 540);
    sg.addColorStop(0, crimson ? 'rgba(239,68,68,0.32)' : 'rgba(251,191,36,0.30)');
    sg.addColorStop(0.55, crimson ? 'rgba(185,28,28,0.10)' : 'rgba(217,119,6,0.10)');
    sg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sg; ctx.fillRect(0, 0, W, 1180);

    drawPerspectiveOakFloor(ctx, 948, 440, 520, '#1a1515', crimson ? '#2e0f14' : '#312319', 14);

    // Solid oak front entry door frame
    const dx = 204, dy = 398, dw = 456, dh = 550;
    ctx.fillStyle = '#2c1f19'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.fillRect(dx - 24, dy - 22, dw + 48, dh + 24); ctx.strokeRect(dx - 24, dy - 22, dw + 48, dh + 24);
    const doorSwing = state === 'enter_takeout' ? easeOutCubic(clamp(p / 0.48, 0, 1)) * 0.62 : 0;
    ctx.fillStyle = '#071122'; ctx.fillRect(dx, dy, dw, dh);
    const leafW = dw * (1 - doorSwing * 0.72);
    drawWoodGrainRect(ctx, dx, dy, leafW, dh, '#4c3221', 'rgba(0,0,0,0.40)', 'rgba(251,191,36,0.08)', 14, true);
    ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.strokeRect(dx, dy, leafW, dh);
    ctx.strokeStyle = 'rgba(0,0,0,0.42)'; ctx.lineWidth = 5;
    if (leafW > 220) {
      ctx.strokeRect(dx + 48, dy + 54, leafW - 96, 200);
      ctx.strokeRect(dx + 48, dy + 290, leafW - 96, 200);
    }
    if (leafW > 260) {
      ctx.fillStyle = '#d4a02c'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(dx + leafW * 0.5, dy + 168, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(dx + leafW - 52, dy + 296, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.save(); ctx.translate(dx + leafW - 52, dy + 296);
      ctx.rotate((state === 'caught_deadbolt' ? 90 : 0) * Math.PI / 180);
      ctx.fillRect(-13, -4, 26, 8); ctx.restore();
    }

    // Small key hook rack on right wall
    ctx.fillStyle = '#3b281d'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.fillRect(722, 558, 96, 30); ctx.strokeRect(722, 558, 96, 30);
    for (const kx of [744, 770, 796]) {
      ctx.fillStyle = '#d4a02c'; ctx.beginPath(); ctx.arc(kx, 588, 4.5, 0, Math.PI * 2); ctx.fill();
    }

    const enterShift = state === 'enter_takeout' ? lerp(96, 0, easeOutCubic(clamp((p - 0.12) / 0.48, 0, 1))) : 0;
    const expr = state === 'pleading_foyer' ? 'pleading'
      : state === 'passed_relief' ? 'relief_urgent'
      : state === 'caught_deadbolt' ? 'caught_cold'
      : 'pleading';

    if (state === 'caught_deadbolt') {
      drawKraftTakeoutBag(ctx, 214, 934, 0.72, -82, 0.92);
    }

    drawFoyerChloeStanding(ctx, 426 + enterShift, 956, 1.0, expr, t, state, look);

    // Emerald relief badge cleanly BELOW right HUD badge (y=464 — ZERO overlap!)
    if (state === 'passed_relief') {
      ctx.save();
      ctx.fillStyle = 'rgba(6,44,32,0.94)';
      ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 3.5;
      ctx.shadowColor = '#22c55e'; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.roundRect(560, 456, 224, 48, 11); ctx.fill(); ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#86efac'; ctx.font = '900 22px sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('✓ "LEFT WRIST"', 672, 481);
      ctx.restore();
    }

    drawVignette(ctx, crimson ? 0.56 : 0.44, crimson);
  }

  // ============================================================================
  // SCENE 3: bathroom_hall_ots (#01 shot2, #03, #08, #09 shot1, #11 shot2, #16)
  // ============================================================================
  function drawBathroomHallOTS(ctx, beat, clip, p, t) {
    const sp = (beat && beat.sceneProps) || {};
    const variant = sp.variant || 'ots_split';
    const isStandoff = variant === 'split_standoff';
    const splitPhase = sp.splitPhase || 0;

    // Unified dark apartment hallway wall (ZERO razor-sharp split panel cut!)
    const hg = ctx.createLinearGradient(0, 0, W, 920);
    hg.addColorStop(0, '#102031');
    hg.addColorStop(0.48, '#171922');
    hg.addColorStop(1, isStandoff && splitPhase === 1 ? '#300c16' : '#231715');
    ctx.fillStyle = hg; ctx.fillRect(0, 0, W, 920);
    // Subtle ceiling molding line tying BOTH doors into ONE continuous room
    ctx.fillStyle = '#0a0e16'; ctx.fillRect(0, 0, W, 326);
    ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, 326); ctx.lineTo(W, 326); ctx.stroke();
    drawWallHatching(ctx, 0, 326, W, 594, 0.16, 48);

    const cg = ctx.createRadialGradient(212, 620, 30, 212, 620, 380);
    cg.addColorStop(0, 'rgba(56,189,248,0.32)'); cg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = cg; ctx.fillRect(0, 0, 560, 1120);
    const ag = ctx.createRadialGradient(712, 620, 30, 712, 620, 380);
    ag.addColorStop(0, isStandoff && splitPhase === 1 ? 'rgba(239,68,68,0.36)' : 'rgba(251,191,36,0.30)');
    ag.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = ag; ctx.fillRect(380, 0, 700, 1120);

    drawPerspectiveOakFloor(ctx, 920, 468, 510, '#162739', isStandoff ? '#2b0f16' : '#2d2018', 14);

    // LEFT DOOR: Steamy locked bathroom door (cracked ajar on split_standoff, dh-proportional!)
    drawBathroomDoorUnit(ctx, 76, 444, 274, 476, {
      swing: isStandoff ? 0.62 : 0,
      crimson: false,
      still: true,
      waterOff: isStandoff
    }, t);
    drawSteamClouds(ctx, t, 64, 460, 300, 460, 10, isStandoff ? 0.22 : 0.17, 1.0, true);

    // RIGHT DOOR: Apartment oak front entry door
    const rdx = 578, rdy = 444, rdw = 274, rdh = 476;
    ctx.fillStyle = '#241812'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.fillRect(rdx - 16, rdy - 16, rdw + 32, rdh + 18); ctx.strokeRect(rdx - 16, rdy - 16, rdw + 32, rdh + 18);
    drawWoodGrainRect(ctx, rdx, rdy, rdw, rdh, '#4c3221', 'rgba(0,0,0,0.4)', 'rgba(251,191,36,0.08)', 10, true);
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.strokeRect(rdx, rdy, rdw, rdh);
    ctx.fillStyle = '#d4a02c'; ctx.beginPath(); ctx.arc(rdx + rdw - 36, rdy + 252, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fde047'; ctx.fillRect(rdx + rdw - 40, rdy + 240, 8, 24);

    // Adult-proportioned Foyer Chloe (~78% door height!) holding takeout bag prior to br_b12!
    drawFoyerChloeStanding(
      ctx,
      rdx + 124,
      926,
      0.74,
      isStandoff ? 'caught_cold' : 'pleading',
      t,
      isStandoff ? 'standoff' : 'holding_bag',
      getStalkerLook()
    );

    // Empty tipped paper takeout bag lying beside her feet (continuity from br_b12!)
    if (isStandoff) {
      drawKraftTakeoutBag(ctx, rdx + 44, 916, 0.52, -84, 0.92);
    }

    // Center protagonist OTS rig w/ hanging arms & shoes
    const turn = variant === 'hall_wide_listen' ? -7 : variant === 'ots_step_foyer' ? 8 : Math.sin(t * 1.9) * 5;
    const sc = variant === 'ots_hall_close' ? 1.12 : isStandoff ? 0.92 : 0.98;
    const px = variant === 'ots_step_foyer' ? 506 : 458;
    drawHallProtagonistOTS(ctx, px, 1084, sc, turn, variant === 'ots_step_foyer');

    if (variant === 'ots_shout_test') drawAcousticRings(ctx, 458, 676, t, '#facc15', 220, 3);

    drawVignette(ctx, isStandoff ? 0.50 : 0.44, isStandoff && splitPhase === 1);
  }

  // ============================================================================
  // SCENE 4: bathroom_under_door (#05, 2 shots: sneakers_gap & dry_tile_shower)
  // ============================================================================
  function drawBathroomUnderDoor(ctx, beat, clip, p, t) {
    const sp = (beat && beat.sceneProps) || {};
    const framing = sp.framing || 'sneakers_gap';

    if (framing === 'dry_tile_shower') {
      // Solid overhead bathroom door bottom slab framing low worm's-eye peek (NO floating bar!)
      ctx.fillStyle = '#0d1a26'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#182b3b'; ctx.fillRect(0, 560, W, H - 560);
      ctx.save(); ctx.beginPath(); ctx.rect(0, 560, W, H - 560); ctx.clip();
      for (let i = 0; i <= 10; i++) {
        const bx = lerp(-200, W + 200, i / 10);
        ctx.strokeStyle = 'rgba(186,230,253,0.22)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(lerp(468, bx, 0.25), 560); ctx.lineTo(bx, H); ctx.stroke();
      }
      for (const gy of [620, 700, 810, 960, 1160]) {
        ctx.strokeStyle = 'rgba(186,230,253,0.20)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
      }
      ctx.restore();

      ctx.fillStyle = '#cbd5e1'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
      ctx.fillRect(140, 460, 620, 130); ctx.strokeRect(140, 460, 620, 130);
      ctx.strokeStyle = 'rgba(186,230,253,0.48)'; ctx.lineWidth = 3;
      for (let s = 0; s < 14; s++) {
        const sx = 240 + s * 32;
        const off = ((t * 540 + s * 38) % 200);
        ctx.beginPath(); ctx.moveTo(sx, 360 + off); ctx.lineTo(sx - 6, 440 + off); ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(186,230,253,0.52)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(446, 520, 54 + Math.sin(t * 7) * 14, 14, 0, 0, Math.PI * 2); ctx.stroke();

      // Grounded jeans cuffs + sculpted sneakers foreground
      for (const [fx, tilt] of [[318, -6], [552, 6]]) {
        ctx.fillStyle = '#1b2638'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
        ctx.fillRect(fx - 42, 706, 84, 108); ctx.strokeRect(fx - 42, 706, 84, 108);
        drawSneakerFront(ctx, fx, 836, 1.15, tilt);
      }
      drawVignette(ctx, 0.44, false);
      return;
    }

    // Closed bathroom door painted lower panel + bottom sweep molding
    const dg = ctx.createLinearGradient(0, 0, 0, 650);
    dg.addColorStop(0, '#1e2835'); dg.addColorStop(1, '#313f50');
    ctx.fillStyle = dg; ctx.fillRect(0, 0, W, 650);
    drawWallHatching(ctx, 0, 0, W, 650, 0.14, 42);
    // Subtle recessed door panel molding above gap so it reads immediately as a DOOR!
    ctx.strokeStyle = 'rgba(0,0,0,0.42)'; ctx.lineWidth = 6;
    ctx.strokeRect(160, 420, 620, 170);
    ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineWidth = 2.5;
    ctx.strokeRect(168, 428, 604, 154);
    ctx.fillStyle = INK; ctx.fillRect(0, 646, W, 14);

    // Bright cyan glowing under-door gap (y: 660..792) revealing bone-dry tile & sculpted sneakers!
    const gapG = ctx.createLinearGradient(0, 660, 0, 792);
    gapG.addColorStop(0, '#5aabc9'); gapG.addColorStop(0.45, '#c8eeff'); gapG.addColorStop(1, '#79bad4');
    ctx.fillStyle = gapG; ctx.fillRect(60, 660, 828, 132);
    // Crisp perspective ceramic square tile grid + grout lines proving BONE DRY floor!
    ctx.strokeStyle = 'rgba(18,46,68,0.52)'; ctx.lineWidth = 3.2;
    for (let tx = 96; tx < 890; tx += 92) {
      ctx.beginPath(); ctx.moveTo(tx, 660); ctx.lineTo(tx + (tx - 468) * 0.32, 792); ctx.stroke();
    }
    for (const ty of [692, 730, 768]) {
      ctx.beginPath(); ctx.moveTo(60, ty); ctx.lineTo(888, ty); ctx.stroke();
    }

    // Left & right door casing jamb blocks
    ctx.fillStyle = '#18212d'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.fillRect(0, 0, 76, 804); ctx.fillRect(884, 0, 196, 804);

    // Jeans cuffs & sculpted white-and-navy lace-up sneakers standing dead-still inside!
    const settle = Math.sin(t * 2.1) * 1.4;
    for (const [fx, tilt] of [[348, -5], [562, 5]]) {
      ctx.fillStyle = '#1b2638'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
      ctx.fillRect(fx - 36, 660, 72, 48); ctx.strokeRect(fx - 36, 660, 72, 48);
      drawSneakerFront(ctx, fx, 742 + settle, 1.05, tilt);
    }

    ctx.fillStyle = '#64748b'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.fillRect(0, 790, W, 24); ctx.strokeRect(0, 790, W, 24);
    drawPerspectiveOakFloor(ctx, 814, 468, 520, '#182838', '#171b26', 14);

    const spG = ctx.createLinearGradient(0, 814, 0, 1120);
    spG.addColorStop(0, 'rgba(186,230,253,0.38)'); spG.addColorStop(1, 'rgba(56,189,248,0)');
    ctx.fillStyle = spG; ctx.fillRect(88, 814, 782, 306);

    if (p >= 0.36) {
      const pulse = 0.72 + 0.28 * Math.sin(t * 14);
      drawForensicBrackets(ctx, 258, 654, 396, 134, '#ef4444', pulse);
      ctx.save(); ctx.strokeStyle = '#ef4444'; ctx.globalAlpha = pulse; ctx.lineWidth = 4.5;
      ctx.setLineDash([8, 6]);
      ctx.beginPath(); ctx.moveTo(654, 786); ctx.lineTo(688, 902); ctx.stroke();
      ctx.setLineDash([]); ctx.restore();
    }

    drawVignette(ctx, 0.44, false);
  }

  // ============================================================================
  // SCENE 5: bathroom_empty_bag (#12, tip_open_empty)
  // ============================================================================
  function drawBathroomEmptyBag(ctx, beat, clip, p, t) {
    drawPerspectiveOakFloor(ctx, 360, 468, 220, '#1e1613', '#2e1e15', 14);
    ctx.fillStyle = '#201815'; ctx.fillRect(0, 0, W, 380);
    ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(0, 380); ctx.lineTo(W, 380); ctx.stroke();

    // Foyer Chloe's grounded jeans legs & dark boots standing rigid upper-right!
    ctx.fillStyle = 'rgba(0,0,0,0.48)';
    ctx.beginPath(); ctx.ellipse(656, 616, 86, 26, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#18181b'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.roundRect(584, 578, 62, 42, 12); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(664, 578, 62, 42, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1b2638'; ctx.lineWidth = 6;
    ctx.fillRect(584, 340, 62, 248); ctx.strokeRect(584, 340, 62, 248);
    ctx.fillRect(664, 340, 62, 248); ctx.strokeRect(664, 340, 62, 248);
    ctx.fillStyle = '#691e2f';
    ctx.beginPath(); ctx.roundRect(558, 290, 192, 138, 12); ctx.fill(); ctx.stroke();

    // Realistic shoe-scaled kraft takeout bag tipping smoothly onto dark oak floor w/ tight contact shadow!
    const tipU = easeOutCubic(clamp((p - 0.08) / 0.36, 0, 1));
    const bagX = lerp(476, 456, tipU);
    const bagY = lerp(692, 742, tipU);
    const rot = lerp(-10, -76, tipU);
    ctx.fillStyle = 'rgba(0,0,0,0.54)';
    ctx.beginPath(); ctx.ellipse(bagX + 2, bagY + 46, 96, 26, -0.06, 0, Math.PI * 2); ctx.fill();
    drawKraftTakeoutBag(ctx, bagX, bagY, 1.48, rot, tipU);

    // Recognizable white-and-navy laced sneaker & dark trouser cuff entering from bottom-left!
    const footU = easeOutCubic(clamp(p / 0.32, 0, 1));
    const fy = lerp(1140, 842, footU);
    ctx.fillStyle = '#182132'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.roundRect(184, fy + 24, 118, 320, 20); ctx.fill(); ctx.stroke();
    drawSneakerFront(ctx, 250, fy + 8, 1.12, 26);

    if (p >= 0.44) {
      const pulse = 0.72 + 0.28 * Math.sin(t * 14);
      drawForensicBrackets(ctx, 240, 606, 360, 240, '#ef4444', pulse);
      ctx.save(); ctx.strokeStyle = '#ef4444'; ctx.globalAlpha = pulse; ctx.lineWidth = 4.5;
      ctx.setLineDash([8, 6]);
      ctx.beginPath(); ctx.moveTo(600, 822); ctx.lineTo(682, 902); ctx.stroke();
      ctx.setLineDash([]); ctx.restore();
    }

    drawVignette(ctx, 0.46, false);
  }

  // ============================================================================
  // SCENE 6: bathroom_deadbolt_macro (#14, bolt_turn_lock)
  // ============================================================================
  function drawBathroomDeadboltMacro(ctx, beat, clip, p, t) {
    // Oak front entry door wood slab closer to jamb (x: 0..692) so bolt visibly shoots into jamb!
    drawWoodGrainRect(ctx, 0, 0, 692, H, '#442b1c', 'rgba(0,0,0,0.44)', 'rgba(251,191,36,0.08)', 22, true);
    ctx.fillStyle = '#1b110d'; ctx.fillRect(692, 0, 388, H);
    ctx.strokeStyle = INK; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(692, 0); ctx.lineTo(692, H); ctx.stroke();

    const cg = ctx.createRadialGradient(540, 680, 40, 540, 680, 580);
    cg.addColorStop(0, 'rgba(239,68,68,0.30)'); cg.addColorStop(1, 'rgba(0,0,0,0.36)');
    ctx.fillStyle = cg; ctx.fillRect(0, 0, W, H);

    // Metallic strike plate recess on door jamb
    ctx.fillStyle = '#8b6a1e'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.fillRect(698, 594, 52, 172); ctx.strokeRect(698, 594, 52, 172);

    // Start rotating earlier (p: 0.04..0.44) so mid-beat frames unmistakably show vertical LOCKED deadbolt!
    const lockU = easeInOutCubic(clamp((p - 0.04) / 0.40, 0, 1));
    const boltW = lerp(12, 74, lockU);
    ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
    ctx.fillRect(666, 650, boltW, 60); ctx.strokeRect(666, 650, boltW, 60);

    // Brushed brass circular deadbolt escutcheon plate
    const bx = 540, by = 680;
    const bg = ctx.createRadialGradient(bx - 24, by - 28, 14, bx, by, 108);
    bg.addColorStop(0, '#fde047'); bg.addColorStop(0.55, '#ca8a04'); bg.addColorStop(1, '#713f12');
    ctx.fillStyle = bg; ctx.strokeStyle = INK; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(bx, by, 98, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    for (const sx of [-62, 62]) {
      ctx.fillStyle = '#78350f';
      ctx.beginPath(); ctx.arc(bx + sx, by, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(bx + sx - 7, by - 4); ctx.lineTo(bx + sx + 7, by + 4); ctx.stroke();
    }

    // Rotating thumbturn bar (0° -> 90° vertical LOCKED!)
    const rotDeg = lockU * 90;
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(rotDeg * Math.PI / 180);
    ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.roundRect(-64, -18, 128, 36, 14); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fillRect(-44, -10, 88, 7);
    ctx.restore();

    // Tapered burgundy sleeve + anatomically slender wrist & pinching fingers twisting brass thumbturn!
    ctx.save();
    ctx.translate(lerp(-34, 0, easeOutCubic(clamp(p / 0.22, 0, 1))), 0);
    ctx.fillStyle = '#5c1828'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(0, 260); ctx.quadraticCurveTo(210, 360, 240, 456); ctx.lineTo(204, 1020); ctx.lineTo(0, 1080);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#6f2232';
    ctx.beginPath();
    ctx.moveTo(192, 646); ctx.quadraticCurveTo(324, 650, 424, 664);
    ctx.lineTo(422, 720); ctx.quadraticCurveTo(318, 724, 186, 738);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Tapered wrist + sculpted palm & slender thumb/index/middle fingers w/ fingernail highlights
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate((rotDeg * 0.65) * Math.PI / 180);
    ctx.fillStyle = '#cfa289'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-116, -24); ctx.quadraticCurveTo(-76, -34, -44, -22);
    ctx.lineTo(-42, 26); ctx.quadraticCurveTo(-78, 34, -116, 24);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Thumb pinching upper bar
    ctx.beginPath();
    ctx.moveTo(-54, -22); ctx.quadraticCurveTo(-18, -32, 10, -24);
    ctx.lineTo(8, -8); ctx.quadraticCurveTo(-22, -8, -50, -4);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Curled index + middle fingers pinching lower bar
    ctx.beginPath();
    ctx.moveTo(-48, 8); ctx.quadraticCurveTo(-16, 6, 12, 12);
    ctx.lineTo(10, 28); ctx.quadraticCurveTo(-18, 28, -48, 26);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Knuckle lines & subtle pale fingernail highlights
    ctx.strokeStyle = 'rgba(42,20,16,0.45)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-36, -18); ctx.lineTo(-32, -8); ctx.moveTo(-32, 12); ctx.lineTo(-30, 24); ctx.stroke();
    ctx.fillStyle = 'rgba(248,236,226,0.68)';
    ctx.beginPath(); ctx.ellipse(2, -16, 6, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(4, 20, 6, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.restore();

    if (p >= 0.44) {
      const pulse = 0.72 + 0.28 * Math.sin(t * 15);
      ctx.save(); ctx.strokeStyle = '#ef4444'; ctx.globalAlpha = pulse; ctx.lineWidth = 6;
      ctx.shadowColor = '#ef4444'; ctx.shadowBlur = 18;
      ctx.beginPath(); ctx.arc(bx, by, 122 + (1 - pulse) * 20, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
    drawVignette(ctx, 0.50, true);
  }

  // ============================================================================
  // SCENE 7: bathroom_dilemma_backdrop (#17)
  // ============================================================================
  function drawBathroomDilemmaBackdrop(ctx, beat, clip, p, t) {
    const SPLIT_X = 468;

    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, SPLIT_X, H); ctx.clip();
    const lg = ctx.createLinearGradient(0, 0, SPLIT_X, H);
    lg.addColorStop(0, '#071728'); lg.addColorStop(0.55, '#13314a'); lg.addColorStop(1, '#08101c');
    ctx.fillStyle = lg; ctx.fillRect(0, 0, SPLIT_X, H);
    drawBathroomDoorUnit(ctx, 118, 446, 270, 520, { swing: 0.48, waterOff: true }, t);
    drawSteamClouds(ctx, t, 80, 420, 340, 560, 10, 0.24, 1.0, true);
    const cg = ctx.createRadialGradient(259, 732, 20, 259, 732, 380);
    cg.addColorStop(0, 'rgba(56,189,248,0.34)'); cg.addColorStop(1, 'rgba(6,18,38,0.72)');
    ctx.fillStyle = cg; ctx.fillRect(0, 0, SPLIT_X, H);
    ctx.restore();

    ctx.save();
    ctx.beginPath(); ctx.rect(SPLIT_X, 0, W - SPLIT_X, H); ctx.clip();
    const rg = ctx.createLinearGradient(SPLIT_X, 0, W, H);
    rg.addColorStop(0, '#1e070d'); rg.addColorStop(0.55, '#2b0912'); rg.addColorStop(1, '#0d0306');
    ctx.fillStyle = rg; ctx.fillRect(SPLIT_X, 0, W - SPLIT_X, H);
    ctx.fillStyle = '#361a14'; ctx.fillRect(558, 420, 252, 580);
    ctx.strokeStyle = 'rgba(239,68,68,0.44)'; ctx.lineWidth = 4; ctx.strokeRect(558, 420, 252, 580);
    ctx.fillStyle = 'rgba(250,204,21,0.22)';
    ctx.beginPath(); ctx.arc(684, 680, 62, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(250,204,21,0.38)'; ctx.fillRect(674, 636, 20, 88);
    const wg = ctx.createRadialGradient(677, 732, 20, 677, 732, 420);
    wg.addColorStop(0, 'rgba(239,68,68,0.32)'); wg.addColorStop(1, 'rgba(20,4,8,0.72)');
    ctx.fillStyle = wg; ctx.fillRect(SPLIT_X, 0, W - SPLIT_X, H);
    ctx.restore();

    const lineG = ctx.createLinearGradient(0, 260, 0, 1180);
    lineG.addColorStop(0, 'rgba(226,232,240,0)');
    lineG.addColorStop(0.22, 'rgba(226,232,240,0.42)');
    lineG.addColorStop(0.78, 'rgba(226,232,240,0.42)');
    lineG.addColorStop(1, 'rgba(226,232,240,0)');
    ctx.strokeStyle = lineG; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(SPLIT_X, 260); ctx.lineTo(SPLIT_X, 1180); ctx.stroke();

    drawVignette(ctx, 0.44, false);
  }

  const SCENE_MAP = {
    bathroom_door_frost: drawBathroomDoorFrost,
    bathroom_foyer_sis: drawBathroomFoyerSis,
    bathroom_hall_ots: drawBathroomHallOTS,
    bathroom_under_door: drawBathroomUnderDoor,
    bathroom_empty_bag: drawBathroomEmptyBag,
    bathroom_deadbolt_macro: drawBathroomDeadboltMacro,
    bathroom_dilemma_backdrop: drawBathroomDilemmaBackdrop,
  };

  function drawBathroomScene(ctx, scene, beat, clip, p, t) {
    const fn = SCENE_MAP[scene];
    if (!fn) return false;
    fn(ctx, beat, clip, p, t);
    return true;
  }

  global.HorrorBathroomScenes = { drawBathroomScene };
})(window);
