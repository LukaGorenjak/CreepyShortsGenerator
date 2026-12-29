// ============================================================================
// BEHIND THE LATCH v8.4.0 — Pure 2D Animated Graphic-Novel Vector Scenes
//   THE CURB RIDE (12:48 A.M.) — Intimate Domestic Cold-Paradox 50/50 Dilemma
//   Zero raster JPEGs — 100% hand-crafted inked 2D canvas animation matching
//   THE FRONT DOOR (1:42 A.M.) standard:
//     - Bold #06080f ink contours, directional gradients, crosshatching
//     - Full-bleed 9:16 night-rain suburban world (zero black void bands)
//     - Real 30fps character/prop/environment animation on EVERY beat:
//         #01 Rolling sedan + spinning spokes + brake nose-dip + headlight sweep
//         #02 Animated incoming text bubble + crimson alert pill on OLED phone
//         #03 Vibrating idling bumper-dent macro + forensic brackets + OTS cut
//         #04 Tempered wet window rolling halfway down + waving & speaking Devon
//         #05 Dead-flat frozen wipers under pouring rain + glass rivulets macro
//         #06 Asymmetric US-LHD windshield close-up w/ unblinking staring eyes
//         #07 Stepping-back OTS protagonist + thumb tap dial & sonar ring waves
//         #08 Dancing cyan speech equalizer + acoustic arcs + silent Devon cut
//         #09 Close OTS raising glowing phone + Devon's frozen darting stare
//         #10 Crimson dash close-up leaning forward + snarling mouth + uncanny hook
//         #11 Emerald verified voice UI + retreating OTS onto wet lawn
//         #12 Trembling hand -> tumbling spinning brass keys -> splash & turf bounce
//         #13 Grass/keys backdrop flipping from live call to crimson LOCAL SIGNAL
//         #14 Two-story house lit bedroom phone silhouette -> SNAP TO PITCH BLACK
//         #15 Passenger door shoved violently wide w/ rain spray & golden dome spill
//         #16 Split wide standoff: open golden car left vs dark house right + keys
//         #17 Pure vector split backdrop pixel-locked to SPLIT_X = 468
//     - Live #selStalkerLook ('classic' vs 'uncanny') toggle support
//     - Safe-zone locked (focal subjects inside x: 80..850, y: 440..960)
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
  function easeOutBack(u) {
    const c = clamp(u, 0, 1);
    const s = 1.45;
    return 1 + (s + 1) * Math.pow(c - 1, 3) + s * Math.pow(c - 1, 2);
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

  // ---- ATMOSPHERIC TEXTURE, HATCHING & RAIN HELPERS ----
  function drawWallHatching(ctx, x, y, w, h, alpha, count) {
    ctx.save();
    ctx.strokeStyle = `rgba(0,0,0,${alpha || 0.16})`;
    ctx.lineWidth = 1.6;
    const n = count || 58;
    for (let i = 0; i < n; i++) {
      const rx = x + hash(i * 3.7 + 1.3 + x * 0.03) * w;
      const ry = y + hash(i * 9.1 + 0.7 + y * 0.03) * h;
      const len = 28 + hash(i * 5.3) * 68;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - len * 0.24, ry + len);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawRainStreaks(ctx, t, count, alpha, slant) {
    const cnt = count || 95;
    const al = alpha ?? 0.28;
    const dx = slant ?? -24;
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 0; i < cnt; i++) {
      const depth = hash(i * 19.7 + 0.4);
      const speed = 1500 + depth * 1180;
      const len = 38 + depth * 66;
      const rx = ((hash(i * 7.3) * (W + 340) + t * (dx * 7.4)) % (W + 340) + (W + 340)) % (W + 340) - 170;
      const ry = ((hash(i * 13.1) * (H + 280) + t * speed) % (H + 280)) - 140;
      ctx.strokeStyle = `rgba(186,230,253,${(al * (0.34 + 0.66 * depth)).toFixed(3)})`;
      ctx.lineWidth = 1.15 + depth * 1.45;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx + dx * (len / 72), ry + len);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawRainRipples(ctx, t, yMin, yMax, count, tint) {
    ctx.save();
    const cnt = count || 22;
    const rgb = tint || '186,230,253';
    for (let i = 0; i < cnt; i++) {
      const px = hash(i * 17.1 + 1.1) * W;
      const py = yMin + hash(i * 23.7 + 0.5) * (yMax - yMin);
      const cyc = (t * (1.45 + hash(i * 4.3) * 0.65) + hash(i * 9.3)) % 1.0;
      if (cyc < 0.52) {
        const u = cyc / 0.52;
        ctx.strokeStyle = `rgba(${rgb},${((1 - u) * 0.30).toFixed(3)})`;
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.ellipse(px, py, 8 + u * 30, 2.8 + u * 9.5, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawGlassRivulets(ctx, t, x0, y0, w, h, count, alpha) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, y0, w, h);
    ctx.clip();
    const n = count || 18;
    const al = alpha ?? 0.38;
    for (let i = 0; i < n; i++) {
      const base = x0 + hash(i * 11.7 + 0.8) * w;
      const speed = 135 + hash(i * 15.1) * 195;
      const len = 95 + hash(i * 6.9) * 160;
      const sy = y0 - len + ((t * speed + hash(i * 31.3) * (h + len * 2)) % (h + len * 2));
      const wig = hash(i * 8.3) * 16 + 4;
      const pts = [];
      for (let k = 0; k <= 6; k++) {
        const u = k / 6;
        const px = base + Math.sin(u * 5.2 + i * 2.1 + t * 2.2) * wig * (0.4 + 0.6 * u);
        pts.push([px, sy + u * len]);
      }
      ctx.strokeStyle = `rgba(186,230,253,${(al * (0.45 + 0.55 * hash(i * 2.9))).toFixed(3)})`;
      ctx.lineWidth = 2.0 + hash(i * 4.7) * 3.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let k = 1; k < pts.length; k++) ctx.lineTo(pts[k][0], pts[k][1]);
      ctx.stroke();
      // Leading droplet bead
      const last = pts[pts.length - 1];
      ctx.fillStyle = `rgba(224,242,254,${(al * 1.15).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(last[0], last[1], 3.2 + hash(i * 5.1) * 2.6, 5.2 + hash(i * 7.7) * 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Static scattered rain beads on glass
    for (let i = 0; i < n * 2; i++) {
      const bx = x0 + hash(i * 29.1 + 3.2) * w;
      const by = y0 + hash(i * 41.3 + 1.9) * h;
      const br = 2.2 + hash(i * 19.3) * 4.2;
      ctx.fillStyle = `rgba(15,23,42,${(al * 0.45).toFixed(3)})`;
      ctx.beginPath(); ctx.ellipse(bx, by + 1.2, br, br * 1.22, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = `rgba(224,242,254,${(al * 0.92).toFixed(3)})`;
      ctx.beginPath(); ctx.ellipse(bx - br * 0.25, by - br * 0.2, br * 0.42, br * 0.34, -0.3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawVignette(ctx, strength, crimson) {
    const s = strength ?? 0.48;
    const vg = ctx.createRadialGradient(W * 0.46, H * 0.40, 260, W * 0.5, H * 0.48, 1220);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(0.68, crimson ? `rgba(48,6,12,${(s * 0.36).toFixed(3)})` : `rgba(3,6,14,${(s * 0.34).toFixed(3)})`);
    vg.addColorStop(1, crimson ? `rgba(36,4,8,${s.toFixed(3)})` : `rgba(2,4,10,${s.toFixed(3)})`);
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);
  }

  function drawForensicBrackets(ctx, x, y, w, h, color, pulseAlpha) {
    const a = pulseAlpha ?? 0.92;
    const len = Math.min(34, w * 0.28, h * 0.28);
    ctx.save();
    ctx.strokeStyle = color || '#facc15';
    ctx.globalAlpha = a;
    ctx.lineWidth = 5;
    ctx.lineCap = 'square';
    ctx.shadowColor = color || '#facc15';
    ctx.shadowBlur = 14;
    // TL
    ctx.beginPath(); ctx.moveTo(x, y + len); ctx.lineTo(x, y); ctx.lineTo(x + len, y); ctx.stroke();
    // TR
    ctx.beginPath(); ctx.moveTo(x + w - len, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + len); ctx.stroke();
    // BL
    ctx.beginPath(); ctx.moveTo(x, y + h - len); ctx.lineTo(x, y + h); ctx.lineTo(x + len, y + h); ctx.stroke();
    // BR
    ctx.beginPath(); ctx.moveTo(x + w - len, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w, y + h - len); ctx.stroke();
    ctx.restore();
  }

  // ---- MIDNIGHT SUBURBAN WORLD BACKDROP HELPERS ----
  function drawMidnightRainSky(ctx, t, opts) {
    const o = opts || {};
    const crimson = !!o.crimson;
    const horizonY = o.horizonY ?? 760;

    const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
    if (crimson) {
      sky.addColorStop(0, '#09040a');
      sky.addColorStop(0.55, '#1e0b14');
      sky.addColorStop(1, '#2a121b');
    } else {
      sky.addColorStop(0, '#050a14');
      sky.addColorStop(0.52, '#0d1b30');
      sky.addColorStop(1, '#192b45');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, horizonY + 8);

    // Subtle drifting storm cloud bands
    ctx.save();
    for (let i = 0; i < 6; i++) {
      const cx = ((i * 290 + t * (12 + i * 2.5)) % (W + 460)) - 230;
      const cy = 90 + i * 86;
      const cg = ctx.createRadialGradient(cx, cy, 20, cx, cy, 260);
      cg.addColorStop(0, crimson ? 'rgba(90,22,36,0.22)' : 'rgba(56,104,158,0.18)');
      cg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 280, 74, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Distant suburban treeline silhouettes
    ctx.fillStyle = crimson ? '#0b060a' : '#08101c';
    ctx.beginPath();
    ctx.moveTo(0, horizonY + 10);
    for (let x = 0; x <= W + 60; x += 58) {
      const th = 72 + hash(x * 0.13) * 115;
      ctx.lineTo(x, horizonY - th);
      ctx.quadraticCurveTo(x + 28, horizonY - th - 26, x + 58, horizonY - th * 0.65);
    }
    ctx.lineTo(W, horizonY + 10);
    ctx.closePath();
    ctx.fill();

    // Streetlamp pole & warm volumetric rain cone
    if (o.streetlamp !== false) {
      const lx = o.lampX ?? 168;
      const ly = o.lampY ?? 378;
      const cone = ctx.createLinearGradient(lx, ly, lx + 40, horizonY + 260);
      cone.addColorStop(0, crimson ? 'rgba(248,113,113,0.28)' : 'rgba(253,224,71,0.26)');
      cone.addColorStop(0.55, crimson ? 'rgba(185,28,28,0.08)' : 'rgba(250,204,21,0.08)');
      cone.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = cone;
      ctx.beginPath();
      ctx.moveTo(lx - 12, ly);
      ctx.lineTo(lx + 18, ly);
      ctx.lineTo(lx + 260, horizonY + 280);
      ctx.lineTo(lx - 210, horizonY + 280);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = INK;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(lx - 66, horizonY + 24);
      ctx.lineTo(lx - 66, ly - 10);
      ctx.quadraticCurveTo(lx - 66, ly - 48, lx - 12, ly - 32);
      ctx.lineTo(lx + 10, ly - 22);
      ctx.stroke();

      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(lx - 66, horizonY + 24);
      ctx.lineTo(lx - 66, ly - 10);
      ctx.stroke();

      const halo = ctx.createRadialGradient(lx + 6, ly - 10, 4, lx + 6, ly - 10, 96);
      halo.addColorStop(0, '#fef9c3');
      halo.addColorStop(0.3, crimson ? 'rgba(248,113,113,0.55)' : 'rgba(253,224,71,0.50)');
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(lx + 6, ly - 10, 96, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.ellipse(lx + 6, ly - 10, 16, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawWetAsphaltAndCurb(ctx, yCurb, t, opts) {
    const o = opts || {};
    const grassTop = o.grassTop ?? (yCurb - 78);

    // Wet dark front-yard lawn band behind curb
    const grassG = ctx.createLinearGradient(0, grassTop, 0, yCurb);
    grassG.addColorStop(0, '#091815');
    grassG.addColorStop(1, '#0e2820');
    ctx.fillStyle = grassG;
    ctx.fillRect(0, grassTop, W, yCurb - grassTop + 14);

    // Inked grass blades along curb edge
    ctx.strokeStyle = '#153e31';
    ctx.lineWidth = 2.6;
    for (let i = 0; i < 42; i++) {
      const gx = (i / 41) * W + (hash(i * 5.7) - 0.5) * 18;
      const sway = Math.sin(t * 2.4 + i) * 3;
      ctx.beginPath();
      ctx.moveTo(gx, yCurb);
      ctx.quadraticCurveTo(gx + sway, yCurb - 18, gx + sway * 1.4 + (hash(i * 2.3) - 0.5) * 10, yCurb - 22 - hash(i * 3.1) * 14);
      ctx.stroke();
    }

    // Concrete curb lip
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.fillRect(0, yCurb, W, 22);
    ctx.beginPath(); ctx.moveTo(0, yCurb); ctx.lineTo(W, yCurb); ctx.stroke();
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, yCurb + 20, W, 20);
    ctx.beginPath(); ctx.moveTo(0, yCurb + 40); ctx.lineTo(W, yCurb + 40); ctx.stroke();

    // Wet asphalt road foreground
    const roadG = ctx.createLinearGradient(0, yCurb + 40, 0, H);
    roadG.addColorStop(0, '#0f172a');
    roadG.addColorStop(0.45, '#0b1220');
    roadG.addColorStop(1, '#04070e');
    ctx.fillStyle = roadG;
    ctx.fillRect(0, yCurb + 40, W, H - (yCurb + 40));

    // Faint wet specular sheen lines & road hatching
    ctx.strokeStyle = 'rgba(148,163,184,0.08)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 24; i++) {
      const ry = yCurb + 60 + i * 38;
      if (ry > H) break;
      const rx = hash(i * 12.1) * W * 0.6;
      const rw = 160 + hash(i * 4.9) * 320;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx + rw, ry); ctx.stroke();
    }

    drawRainRipples(ctx, t, yCurb + 54, Math.min(H - 60, yCurb + 560), 24);
  }

  function drawClapboardHouse(ctx, x, y, sc, opts) {
    const o = opts || {};
    const mode = o.windowMode || 'dark_snap'; // 'subtle_glow' | 'bright_silhouette' | 'dark_snap'
    const darkWash = o.darkWash ?? 0;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sc, sc);

    // Pitched roof & eaves
    ctx.fillStyle = '#111622';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-250, -90);
    ctx.lineTo(0, -245);
    ctx.lineTo(250, -90);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Subtle shingle rows
    ctx.strokeStyle = 'rgba(148,163,184,0.12)';
    ctx.lineWidth = 2;
    for (let sy = -225; sy < -96; sy += 22) {
      const frac = (sy + 245) / 155;
      const hw = frac * 240;
      ctx.beginPath(); ctx.moveTo(-hw, sy); ctx.lineTo(hw, sy); ctx.stroke();
    }

    // Two-story clapboard siding body
    const bodyG = ctx.createLinearGradient(-220, -90, 220, 260);
    bodyG.addColorStop(0, '#273449');
    bodyG.addColorStop(0.55, '#1b2435');
    bodyG.addColorStop(1, '#0f1522');
    ctx.fillStyle = bodyG;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.fillRect(-218, -90, 436, 355);
    ctx.strokeRect(-218, -90, 436, 355);

    // Horizontal siding planks
    ctx.strokeStyle = 'rgba(0,0,0,0.42)';
    ctx.lineWidth = 2.4;
    for (let py = -68; py < 260; py += 20) {
      ctx.beginPath(); ctx.moveTo(-216, py); ctx.lineTo(216, py); ctx.stroke();
    }

    // Chimney
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(118, -222, 46, 86);
    ctx.strokeRect(118, -222, 46, 86);

    // Downstairs dark porch & porch overhang (ALWAYS DARK across #01, #14, #16!)
    ctx.fillStyle = '#0d131f';
    ctx.fillRect(-236, 82, 472, 24);
    ctx.strokeRect(-236, 82, 472, 24);
    // Porch columns
    for (const px of [-196, -78, 78, 196]) {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(px - 8, 106, 16, 158);
      ctx.strokeRect(px - 8, 106, 16, 158);
    }
    // Dark front door
    ctx.fillStyle = '#090d16';
    ctx.fillRect(-44, 134, 88, 130);
    ctx.strokeRect(-44, 134, 88, 130);
    // Dark downstairs windows
    for (const wx of [-144, 144]) {
      ctx.fillStyle = '#080e1a';
      ctx.fillRect(wx - 34, 134, 68, 78);
      ctx.strokeRect(wx - 34, 134, 68, 78);
      ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(wx, 134); ctx.lineTo(wx, 212); ctx.moveTo(wx - 34, 173); ctx.lineTo(wx + 34, 173); ctx.stroke();
      ctx.strokeStyle = INK; ctx.lineWidth = 6;
    }

    // Porch railing & steps
    ctx.fillStyle = '#172030';
    ctx.fillRect(-218, 226, 154, 10);
    ctx.fillRect(64, 226, 154, 10);
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(-56, 250, 112, 18);
    ctx.strokeRect(-56, 250, 112, 18);

    // 2nd-floor side dark windows
    for (const wx of [-144, 144]) {
      ctx.fillStyle = '#070b14';
      ctx.fillRect(wx - 28, -46, 56, 82);
      ctx.strokeRect(wx - 28, -46, 56, 82);
    }

    // 2nd-floor center shuttered bedroom window (THE CLUE WINDOW!)
    // Shutters
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-76, -50, 26, 92); ctx.strokeRect(-76, -50, 26, 92);
    ctx.fillRect(50, -50, 26, 92); ctx.strokeRect(50, -50, 26, 92);

    if (mode === 'subtle_glow' || mode === 'bright_silhouette') {
      const strong = mode === 'bright_silhouette';
      const wg = ctx.createRadialGradient(0, -4, 10, 0, -4, strong ? 155 : 95);
      wg.addColorStop(0, strong ? 'rgba(253,224,71,0.58)' : 'rgba(253,224,71,0.28)');
      wg.addColorStop(1, 'rgba(253,224,71,0)');
      ctx.fillStyle = wg;
      ctx.beginPath(); ctx.arc(0, -4, strong ? 155 : 95, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = strong ? '#fef08a' : '#ca8a04';
    } else {
      ctx.fillStyle = '#060a14';
    }
    ctx.fillRect(-48, -48, 96, 88);
    ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.strokeRect(-48, -48, 96, 88);

    // Optional dark phone-holding silhouette inside lit bedroom window
    if (mode === 'bright_silhouette') {
      ctx.fillStyle = '#09070a';
      ctx.beginPath(); ctx.arc(-4, -14, 13, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.roundRect(-22, -2, 36, 42, 10); ctx.fill();
    }

    // Window mullions
    ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -48); ctx.lineTo(0, 40);
    ctx.moveTo(-48, -4); ctx.lineTo(48, -4);
    ctx.stroke();

    if (darkWash > 0) {
      ctx.fillStyle = `rgba(12,4,8,${darkWash.toFixed(3)})`;
      ctx.fillRect(-252, -250, 504, 520);
    }

    ctx.restore();
  }

  // ---- CONSISTENT GAUNT JET-BLACK-HAIRED DEVON FACE RIG ----
  function drawVectorDevonFace(ctx, fx, fy, sc, state, t, look) {
    ctx.save();
    const shudder = (state === 'freeze_dodge') ? Math.sin(t * 28) * 1.4 : 0;
    ctx.translate(fx + shudder, fy);
    ctx.scale(sc, sc);

    const isUnsettling = state === 'freeze_dodge' || state === 'door_shove';
    if (isUnsettling && look === 'uncanny' && global.HorrorCharacters && global.HorrorCharacters.drawUncannyUnhumanHead) {
      global.HorrorCharacters.drawUncannyUnhumanHead(ctx, 0, 2, 1.0, {
        t, eyeState: 'wide', mouthState: 'grin', rimColor: '#ef4444'
      });
      ctx.restore();
      return;
    }

    const isRed = state === 'freeze_dodge';
    const isGrin = state === 'door_shove';
    const isSpeaking = state === 'waving_in' || state === 'freeze_dodge';
    const isFrozen = state === 'listening_test' || state === 'listening_outside' || state === 'tight_eyes';

    if (isGrin) ctx.rotate(0.05);
    else if (isRed) ctx.rotate(-0.04);

    // 1. Wide dark rain jacket collar & shoulders extending solidly down
    ctx.fillStyle = '#111827';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(-168, 220);
    ctx.quadraticCurveTo(-152, 118, -56, 94);
    ctx.lineTo(56, 94);
    ctx.quadraticCurveTo(152, 118, 168, 220);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Subtle rain-rim highlights along shoulder crest
    ctx.strokeStyle = isRed ? 'rgba(252,165,165,0.28)' : 'rgba(186,230,253,0.24)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-136, 146); ctx.quadraticCurveTo(-96, 108, -52, 98);
    ctx.moveTo(52, 98); ctx.quadraticCurveTo(96, 108, 136, 146);
    ctx.stroke();

    // Jacket lapel seams + inner heather-grey hoodie collar
    ctx.fillStyle = '#3b4a5e';
    ctx.beginPath();
    ctx.moveTo(-40, 94); ctx.lineTo(0, 162); ctx.lineTo(40, 94); ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Neck with strong chin shadow
    ctx.fillStyle = isGrin ? '#828b96' : (isRed ? '#a87d68' : '#b28368');
    ctx.fillRect(-30, 56, 60, 62);
    ctx.fillStyle = 'rgba(0,0,0,0.44)';
    ctx.beginPath(); ctx.ellipse(0, 74, 31, 15, 0, 0, Math.PI * 2); ctx.fill();

    // 2. Sculpted gaunt male face
    const fg = ctx.createRadialGradient(-18, -22, 14, 0, 8, 122);
    if (isGrin) {
      fg.addColorStop(0, '#b5bfc9'); fg.addColorStop(0.68, '#838d99'); fg.addColorStop(1, '#444e5c');
    } else if (isRed) {
      fg.addColorStop(0, '#e3a58f'); fg.addColorStop(0.68, '#a86759'); fg.addColorStop(1, '#58282b');
    } else {
      fg.addColorStop(0, '#deb49a'); fg.addColorStop(0.7, '#bb8b70'); fg.addColorStop(1, '#79523f');
    }
    ctx.fillStyle = fg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(-68, -36);
    ctx.bezierCurveTo(-72, 16, -60, 66, -32, 92);
    ctx.quadraticCurveTo(0, 108, 32, 92);
    ctx.bezierCurveTo(60, 66, 72, 16, 68, -36);
    ctx.bezierCurveTo(66, -98, 36, -114, 0, -114);
    ctx.bezierCurveTo(-36, -114, -66, -98, -68, -36);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Ears
    for (const sx of [-1, 1]) {
      ctx.fillStyle = isGrin ? '#7c8590' : '#b28268';
      ctx.beginPath(); ctx.ellipse(sx * 68, -4, 10, 22, sx * 0.14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    // Soft sculpted cheekbone contours (subtle graphic-novel shading — zero harsh bruise ovals!)
    ctx.strokeStyle = isGrin ? 'rgba(20,10,18,0.28)' : 'rgba(92,48,36,0.22)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-54, 16); ctx.quadraticCurveTo(-48, 42, -32, 62);
    ctx.moveTo(54, 16); ctx.quadraticCurveTo(48, 42, 32, 62);
    ctx.stroke();

    // 3. Messy wet jet-black hair (rim highlight keeps hair legible against dark cabin!)
    ctx.fillStyle = '#0a0e18';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-76, -16);
    ctx.bezierCurveTo(-84, -84, -52, -132, -4, -134);
    ctx.bezierCurveTo(48, -134, 86, -90, 76, -14);
    ctx.lineTo(66, -34);
    ctx.lineTo(50, -56);
    ctx.lineTo(36, -42);
    ctx.lineTo(18, -68);
    ctx.lineTo(4, -44);
    ctx.lineTo(-14, -70);
    ctx.lineTo(-32, -44);
    ctx.lineTo(-48, -58);
    ctx.lineTo(-66, -32);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.strokeStyle = isRed ? 'rgba(252,165,165,0.44)' : 'rgba(186,230,253,0.34)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, -48, 86, Math.PI * 1.18, Math.PI * 1.82); ctx.stroke();

    // 4. Eyes (animated natural blink ONLY on casual waving_in; ZERO blink on creepy states!)
    const blinkWave = (state === 'waving_in' || state === 'pullup_glimpse') ? ((t * 0.45) % 1.0) : 0;
    const isBlinking = blinkWave > 0.94;
    const dartX = (state === 'listening_test' || state === 'listening_outside') ? Math.sin(t * 2.3) * 4.5 : 0;
    const eyeY = -12;

    for (const side of [-1, 1]) {
      const ex = side * 28;
      // Sunken lid shadow
      const sg = ctx.createRadialGradient(ex, eyeY, 2, ex, eyeY, 28);
      sg.addColorStop(0, (isGrin || state === 'tight_eyes' || isRed) ? 'rgba(18,6,18,0.82)' : 'rgba(40,22,18,0.38)');
      sg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.ellipse(ex, eyeY + 2, 26, 17, 0, 0, Math.PI * 2); ctx.fill();

      if (isBlinking) {
        ctx.strokeStyle = INK; ctx.lineWidth = 4.6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(ex - 18, eyeY + 2); ctx.quadraticCurveTo(ex, eyeY + 7, ex + 18, eyeY + 2); ctx.stroke();
      } else {
        const eh = (isGrin || state === 'tight_eyes' || isRed) ? 12.5 : 9.5;
        ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(ex - 19, eyeY + 1);
        ctx.quadraticCurveTo(ex, eyeY - eh - 2, ex + 19, eyeY + 1);
        ctx.quadraticCurveTo(ex, eyeY + eh + 1, ex - 19, eyeY + 1);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        const creepyEyes = isGrin || state === 'tight_eyes' || isRed;
        if (creepyEyes) {
          ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 1.3;
          ctx.beginPath(); ctx.moveTo(ex - 17, eyeY + 1); ctx.lineTo(ex - 8, eyeY - 1); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(ex + 17, eyeY + 2); ctx.lineTo(ex + 9, eyeY - 1); ctx.stroke();
          ctx.fillStyle = '#94c0be';
          ctx.beginPath(); ctx.arc(ex + dartX, eyeY, 8.6, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#020617';
          ctx.beginPath(); ctx.arc(ex + dartX, eyeY, 2.7, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(ex + dartX - 2.6, eyeY - 2.6, 2.1, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.fillStyle = '#2d1c13';
          ctx.beginPath(); ctx.arc(ex + dartX, eyeY + 1, 7.2, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#020617';
          ctx.beginPath(); ctx.arc(ex + dartX, eyeY + 1, 3.8, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(ex + dartX - 2.2, eyeY - 1.8, 2.1, 0, Math.PI * 2); ctx.fill();
        }

        // Bold upper eyelid ink
        ctx.strokeStyle = INK; ctx.lineWidth = 4.6; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(ex - 20, eyeY + 1);
        ctx.quadraticCurveTo(ex, eyeY - eh - 3, ex + 20, eyeY + 1);
        ctx.stroke();
      }

      // Expressive brow acting
      ctx.strokeStyle = '#0b0e16'; ctx.lineWidth = 5.4; ctx.lineCap = 'round';
      ctx.beginPath();
      if (isRed) {
        ctx.moveTo(ex - side * 20, eyeY - 20); ctx.lineTo(ex + side * 18, eyeY - 31);
      } else if (isGrin) {
        ctx.moveTo(ex - side * 20, eyeY - 24); ctx.quadraticCurveTo(ex, eyeY - 35, ex + side * 18, eyeY - 30);
      } else if (isFrozen) {
        ctx.moveTo(ex - 18, eyeY - 24); ctx.lineTo(ex + 18, eyeY - 24);
      } else {
        ctx.moveTo(ex - 18, eyeY - 26); ctx.quadraticCurveTo(ex, eyeY - 32, ex + 18, eyeY - 26);
      }
      ctx.stroke();
    }

    // 5. Nose bridge & nostrils
    ctx.strokeStyle = isGrin ? '#4b5563' : '#6c4534';
    ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.moveTo(-2, -6); ctx.quadraticCurveTo(-8, 20, -3, 30); ctx.stroke();
    ctx.fillStyle = 'rgba(30,14,12,0.52)';
    ctx.beginPath(); ctx.ellipse(-5, 32, 4.2, 2.2, 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(5, 32, 4.2, 2.2, -0.2, 0, Math.PI * 2); ctx.fill();

    // 6. Mouth animation (speaking on waving_in/freeze_dodge, dead shut on listening/tight_eyes, wide grin on door_shove!)
    if (isGrin) {
      ctx.fillStyle = '#20070c'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-50, 48); ctx.quadraticCurveTo(0, 96, 50, 48); ctx.quadraticCurveTo(0, 62, -50, 48);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      for (let ti = -4; ti <= 4; ti++) {
        const tx = ti * 9;
        ctx.fillStyle = Math.abs(ti) === 4 ? '#c7b897' : '#efe7d2';
        ctx.strokeStyle = '#3b201b'; ctx.lineWidth = 1.2;
        ctx.fillRect(tx - 4.2, 54 + Math.abs(ti) * 1.1, 8.4, 15 - Math.abs(ti) * 0.9);
        ctx.strokeRect(tx - 4.2, 54 + Math.abs(ti) * 1.1, 8.4, 15 - Math.abs(ti) * 0.9);
      }
      // Creepy smile crease lines
      ctx.strokeStyle = 'rgba(18,8,12,0.68)'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(-34, 22); ctx.quadraticCurveTo(-52, 42, -56, 62); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(34, 22); ctx.quadraticCurveTo(52, 42, 56, 62); ctx.stroke();
    } else if (isSpeaking) {
      const talkOpen = 5 + Math.abs(Math.sin(t * 21.5)) * (isRed ? 16 : 13);
      ctx.fillStyle = '#230b10'; ctx.strokeStyle = INK; ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.moveTo(-28, 54);
      ctx.quadraticCurveTo(0, 54 - talkOpen * 0.35, 28, 54);
      ctx.quadraticCurveTo(0, 54 + talkOpen * 1.25, -28, 54);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Upper teeth flash
      ctx.fillStyle = '#e5e7eb';
      ctx.fillRect(-19, 51, 38, Math.min(7, talkOpen * 0.45));
    } else if (isFrozen) {
      ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-24, 56); ctx.quadraticCurveTo(0, 54, 24, 56); ctx.stroke();
    } else {
      ctx.strokeStyle = INK; ctx.lineWidth = 3.6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-24, 54); ctx.quadraticCurveTo(0, 66, 24, 54); ctx.stroke();
    }

    ctx.restore();
  }

  // ---- CONSISTENT 4-DOOR US-LHD SILVER SEDAN RIG ----
  function drawVectorSedan3Q(ctx, cx, cy, sc, t, opts) {
    const o = opts || {};
    const wheelRot = o.wheelRot ?? 0;
    const idleVib = o.idle ? Math.sin(t * 42) * 1.5 : 0;
    const noseDip = o.noseDip ?? 0;
    const doorOpen = clamp(o.doorOpen ?? 0, 0, 1.08);
    const showDevon = o.showDevon !== false;
    const headlights = o.headlights !== false;
    const showDent = o.showDent !== false;

    ctx.save();
    ctx.translate(cx, cy + idleVib);
    ctx.scale(sc, sc);
    if (noseDip) ctx.rotate(noseDip * 0.032);

    // Exhaust wisps drifting from rear tailpipe
    if (o.idle !== false) {
      for (let i = 0; i < 4; i++) {
        const u = ((t * 0.9 + i * 0.25) % 1.0);
        const ex = -286 - u * 68 + Math.sin(t * 3 + i) * 8;
        const ey = 66 - u * 44;
        ctx.fillStyle = `rgba(203,213,225,${((1 - u) * 0.22).toFixed(3)})`;
        ctx.beginPath(); ctx.arc(ex, ey, 10 + u * 22, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Contact shadow on wet asphalt
    ctx.fillStyle = 'rgba(0,0,0,0.68)';
    ctx.beginPath(); ctx.ellipse(0, 112, 315, 34, 0, 0, Math.PI * 2); ctx.fill();

    // Volumetric golden headlight cones pointing RIGHT (car faces viewer's RIGHT!)
    if (headlights) {
      const beam = ctx.createLinearGradient(250, 26, 720, 118);
      beam.addColorStop(0, 'rgba(254,240,138,0.62)');
      beam.addColorStop(0.35, 'rgba(253,224,71,0.22)');
      beam.addColorStop(1, 'rgba(253,224,71,0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(270, 22);
      ctx.lineTo(740, -14);
      ctx.lineTo(780, 185);
      ctx.lineTo(260, 82);
      ctx.closePath();
      ctx.fill();

      // Wet pavement reflection pool
      const refl = ctx.createRadialGradient(445, 132, 20, 445, 132, 230);
      refl.addColorStop(0, 'rgba(254,240,138,0.34)');
      refl.addColorStop(1, 'rgba(254,240,138,0)');
      ctx.fillStyle = refl;
      ctx.beginPath(); ctx.ellipse(445, 132, 230, 42, 0, 0, Math.PI * 2); ctx.fill();
    }

    // Warm dome light glow spilling out onto wet asphalt when door opens!
    if (doorOpen > 0.08) {
      const spill = ctx.createRadialGradient(78, 128, 12, 78, 128, 195 * Math.min(1, doorOpen));
      spill.addColorStop(0, `rgba(253,224,71,${(0.46 * Math.min(1, doorOpen)).toFixed(3)})`);
      spill.addColorStop(1, 'rgba(253,224,71,0)');
      ctx.fillStyle = spill;
      ctx.beginPath(); ctx.ellipse(78, 128, 195, 58, 0, 0, Math.PI * 2); ctx.fill();
    }

    // Upper cabin shell & glass (US-LHD: car facing right, so viewer sees CURBSIDE PASSENGER side!)
    const bodyG = ctx.createLinearGradient(0, -120, 0, 102);
    bodyG.addColorStop(0, '#cbd5e1');
    bodyG.addColorStop(0.42, '#64748b');
    bodyG.addColorStop(0.75, '#334155');
    bodyG.addColorStop(1, '#1e293b');

    // Roofline & pillars
    ctx.fillStyle = bodyG;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(-225, -18);
    ctx.lineTo(-148, -104);
    ctx.quadraticCurveTo(10, -118, 108, -96);
    ctx.lineTo(188, -12);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Side cabin windows (rear passenger + front passenger)
    ctx.fillStyle = doorOpen > 0.08 ? '#2b1c12' : '#0b1424';
    ctx.beginPath();
    ctx.moveTo(-194, -18);
    ctx.lineTo(-136, -88);
    ctx.lineTo(-22, -96);
    ctx.lineTo(-22, -16);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Front passenger cabin opening (dark recessed cabin w/ warm golden dome glow & real seats!)
    if (doorOpen > 0.08) {
      const domeG = ctx.createRadialGradient(54, -74, 6, 54, -8, 128);
      domeG.addColorStop(0, '#fef08a');
      domeG.addColorStop(0.35, 'rgba(202,138,4,0.68)');
      domeG.addColorStop(0.75, '#1f1614');
      domeG.addColorStop(1, '#09090f');
      ctx.fillStyle = domeG;
    } else {
      ctx.fillStyle = '#0c182c';
    }
    ctx.beginPath();
    ctx.moveTo(-10, -96);
    ctx.lineTo(94, -84);
    ctx.lineTo(164, -14);
    ctx.lineTo(-10, -14);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Driver Devon seated behind wheel visible inside front window
    if (showDevon) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-10, -96); ctx.lineTo(94, -84); ctx.lineTo(164, -14); ctx.lineTo(-10, -14);
      ctx.closePath(); ctx.clip();
      if (doorOpen > 0.08) {
        // Interior ceiling dome light fixture glowing bright downward
        ctx.fillStyle = '#fef9c3';
        ctx.beginPath(); ctx.ellipse(54, -86, 18, 6, 0, 0, Math.PI * 2); ctx.fill();
        // Steering wheel arc right-side cabin
        ctx.strokeStyle = '#111827'; ctx.lineWidth = 7;
        ctx.beginPath(); ctx.arc(118, -2, 26, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
        // Sculpted driver seat headrest behind Devon
        ctx.fillStyle = '#5c3c24'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(42, -52, 46, 36, 8); ctx.fill(); ctx.stroke();
      }
      // Devon staring straight out from driver seat (larger & sharper when door opens!)
      const dSc = doorOpen > 0.08 ? 0.34 : 0.28;
      drawVectorDevonFace(ctx, 64, -36, dSc, doorOpen > 0.25 ? 'door_shove' : 'listening_outside', t, o.look || 'classic');
      ctx.restore();
    }

    // Lower silver sedan body
    ctx.fillStyle = bodyG;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(-278, 14);
    ctx.lineTo(-274, -18);
    ctx.lineTo(-225, -18);
    ctx.lineTo(188, -12);
    ctx.quadraticCurveTo(268, 2, 286, 26);
    ctx.lineTo(286, 76);
    ctx.lineTo(256, 86);
    ctx.lineTo(-258, 86);
    ctx.lineTo(-282, 68);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Specular rain sheen line along hood/beltline
    ctx.strokeStyle = 'rgba(226,232,240,0.45)';
    ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(-244, -6); ctx.lineTo(192, 0); ctx.quadraticCurveTo(252, 8, 272, 24); ctx.stroke();

    // Open passenger cabin cutaway interior when doorOpen > 0.08 (real dark footwell + tan bucket seat!)
    if (doorOpen > 0.08) {
      // Dark doorway recess frame
      const cabG = ctx.createLinearGradient(-10, -14, -10, 82);
      cabG.addColorStop(0, '#1e1410');
      cabG.addColorStop(0.55, '#120b09');
      cabG.addColorStop(1, '#070506');
      ctx.fillStyle = cabG;
      ctx.strokeStyle = INK; ctx.lineWidth = 5;
      ctx.fillRect(-10, -14, 152, 92);
      ctx.strokeRect(-10, -14, 152, 92);

      // Lit dashboard nose edge on right side of doorway opening
      ctx.fillStyle = '#1f2937';
      ctx.beginPath(); ctx.moveTo(92, -14); ctx.lineTo(142, -14); ctx.lineTo(142, 34); ctx.lineTo(106, 26); ctx.closePath(); ctx.fill(); ctx.stroke();

      // Empty curved tan passenger bucket seat (cushion + angled backrest + floor spill)
      const seatG = ctx.createLinearGradient(0, -8, 86, 54);
      seatG.addColorStop(0, '#c08448'); seatG.addColorStop(1, '#5e3819');
      ctx.fillStyle = seatG;
      // Backrest
      ctx.beginPath(); ctx.roundRect(4, -12, 30, 56, 8); ctx.fill(); ctx.stroke();
      // Cushion
      ctx.beginPath(); ctx.roundRect(14, 32, 68, 22, 8); ctx.fill(); ctx.stroke();
      // Golden dome floor glow inside threshold
      const fg = ctx.createLinearGradient(20, 46, 128, 78);
      fg.addColorStop(0, 'rgba(253,224,71,0.34)'); fg.addColorStop(1, 'rgba(253,224,71,0)');
      ctx.fillStyle = fg; ctx.fillRect(-6, 46, 144, 30);
    }

    // Door seam lines & chrome handles
    ctx.strokeStyle = 'rgba(6,8,15,0.82)'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(-16, -16); ctx.lineTo(-16, 78); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-152, -16); ctx.lineTo(-144, 78); ctx.stroke();
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(-98, 4, 24, 6);

    // Side-view mirror on front door corner
    ctx.fillStyle = '#334155'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.roundRect(128, -22, 26, 18, 6); ctx.fill(); ctx.stroke();

    // Front-hinged swinging passenger door (swings outward toward viewer & right w/ dark hinge gap!)
    if (doorOpen <= 0.04) {
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(14, 4, 26, 6);
    } else {
      const ang = Math.min(1.08, doorOpen) * 1.15;
      ctx.save();
      // Cast shadow under open door edge (tight beside door hinge)
      ctx.fillStyle = 'rgba(0,0,0,0.48)';
      ctx.beginPath(); ctx.ellipse(166, 108, 48, 16, 0.18, 0, Math.PI * 2); ctx.fill();

      // Properly hinged sedan front passenger door swinging outward TOWARD the viewer!
      // Front hinge stays firmly at B/A-pillar (x=140), outer edge sweeps outward-right only slightly past A-pillar!
      const sw = 38 + Math.sin(ang) * 44;   // realistic foreshortened horizontal reach (never hits front tire!)
      const sy = 14 + Math.sin(ang) * 26;   // strong downward perspective drop toward viewer
      const dg = ctx.createLinearGradient(140, 0, 140 + sw, 40);
      dg.addColorStop(0, '#0f172a');
      dg.addColorStop(0.28, '#29221d');     // dark interior door card visible to viewer!
      dg.addColorStop(0.84, '#475569');     // silver edge thickness
      dg.addColorStop(1, '#cbd5e1');
      ctx.fillStyle = dg; ctx.strokeStyle = INK; ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(140, -14);
      ctx.lineTo(140 + sw, -14 + sy);
      ctx.lineTo(136 + sw, 82 + sy);
      ctx.lineTo(140, 78);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Inner tan leather armrest & door pocket detail!
      ctx.fillStyle = '#7c502e'; ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.roundRect(148, 22 + sy * 0.35, Math.max(12, sw - 22), 14, 4); ctx.fill(); ctx.stroke();
      // Upper open door hollow window frame (matches car roof slope cleanly!)
      ctx.strokeStyle = '#64748b'; ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(140, -14);
      ctx.lineTo(140 + sw, -14 + sy);
      ctx.lineTo(118 + sw * 0.85, -80 + sy);
      ctx.lineTo(94, -84);
      ctx.stroke();
      ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(140, -14);
      ctx.lineTo(140 + sw, -14 + sy);
      ctx.lineTo(118 + sw * 0.85, -80 + sy);
      ctx.lineTo(94, -84);
      ctx.stroke();
      ctx.restore();
    }

    // Crumpled metallic bumper dent on front-right corner!
    if (showDent) {
      ctx.save();
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(228, 36);
      ctx.lineTo(248, 32);
      ctx.lineTo(260, 46);
      ctx.lineTo(246, 66);
      ctx.lineTo(224, 58);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(250,204,21,0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(232, 42); ctx.lineTo(250, 56); ctx.stroke();
      ctx.restore();
    }

    // Taillight & glowing golden headlight lens
    ctx.fillStyle = '#dc2626';
    ctx.beginPath(); ctx.roundRect(-282, 0, 20, 24, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = headlights ? '#fef9c3' : '#94a3b8';
    ctx.beginPath(); ctx.roundRect(248, 12, 34, 20, 6); ctx.fill(); ctx.stroke();

    // Animated spinning alloy wheels
    for (const wx of [-174, 178]) {
      // Wheel well shadow
      ctx.fillStyle = '#04060c';
      ctx.beginPath(); ctx.arc(wx, 78, 52, Math.PI, 0); ctx.fill();
      // Tire
      ctx.fillStyle = '#111827';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.arc(wx, 78, 44, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Alloy rim
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath(); ctx.arc(wx, 78, 28, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Rotating spokes
      ctx.save();
      ctx.translate(wx, 78);
      ctx.rotate(wheelRot);
      ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 5;
      for (let s = 0; s < 5; s++) {
        const a = (s / 5) * Math.PI * 2;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 26, Math.sin(a) * 26); ctx.stroke();
      }
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  // ---- SCULPTED HUMAN BACK-VIEW OTS PROTAGONIST (matches art_scenes_frontdoor.js!) ----
  function drawVectorOtsProtagonist(ctx, opts, p, t) {
    const o = opts || {};
    const stepBack = !!o.stepBack;
    const phoneUp = !!o.phoneUp;
    const glowMode = o.phoneGlow || 'cyan'; // 'cyan' | 'green' | 'crimson'
    const speakingTest = !!o.speakingTest;

    const scBase = o.framing === 'close_ots' ? 1.12 : (o.onGrass ? 0.88 : 1.0);
    const sc = stepBack ? lerp(scBase * 1.06, scBase * 0.86, easeOutCubic(p)) : scBase;
    const px = (o.x ?? 272) - (stepBack ? easeOutCubic(p) * 34 : 0);
    const py = (o.y ?? 778) + (stepBack ? easeOutCubic(p) * 56 : 0) + Math.sin(t * 3.8) * 3.5;

    ctx.save();
    ctx.translate(px, py);
    ctx.scale(sc, sc);

    // Waist-tapered wet dark-navy hoodie extending completely off-screen bottom (never floating!)
    const torsoG = ctx.createLinearGradient(-170, 80, 170, 600);
    torsoG.addColorStop(0, '#253857');
    torsoG.addColorStop(0.45, '#131d30');
    torsoG.addColorStop(1, '#080c16');
    ctx.fillStyle = torsoG;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-168, 1280);
    ctx.lineTo(-154, 210);
    ctx.quadraticCurveTo(-156, 118, -78, 102);
    ctx.lineTo(78, 102);
    ctx.quadraticCurveTo(156, 118, 154, 210);
    ctx.lineTo(168, 1280);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Rain-slick shoulder rim highlight
    ctx.strokeStyle = glowMode === 'green' ? 'rgba(110,231,183,0.42)' : 'rgba(186,230,253,0.38)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-148, 200);
    ctx.quadraticCurveTo(-142, 124, -76, 106);
    ctx.moveTo(76, 106);
    ctx.quadraticCurveTo(142, 124, 148, 200);
    ctx.stroke();

    // Draped hood down the back
    ctx.fillStyle = '#1d2d49';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-92, 112);
    ctx.quadraticCurveTo(0, 182, 92, 112);
    ctx.quadraticCurveTo(54, 72, 0, 76);
    ctx.quadraticCurveTo(-54, 72, -92, 112);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Neck & wet messy dark hair back-of-head
    ctx.fillStyle = '#8a624f';
    ctx.fillRect(-30, 38, 60, 52);
    ctx.fillStyle = '#090d17';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, -14, 72, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // Hair rim highlight
    ctx.strokeStyle = 'rgba(186,230,253,0.32)';
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(0, -14, 68, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();

    // Bent RIGHT forearm holding glowing OLED smartphone!
    const phoneX = phoneUp ? 174 : 188;
    const phoneY = phoneUp ? 14 : 92;
    ctx.fillStyle = '#1f2e47';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(118, 126);
    ctx.quadraticCurveTo(176, 134, phoneX - 8, phoneY + 46);
    ctx.lineTo(phoneX + 24, phoneY + 34);
    ctx.quadraticCurveTo(214, 178, 148, 224);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Phone screen glow color
    const glowHex = glowMode === 'green' ? '34,197,94' : (glowMode === 'crimson' ? '239,68,68' : '56,189,248');
    const sg = ctx.createRadialGradient(phoneX + 10, phoneY, 6, phoneX + 10, phoneY, 118);
    sg.addColorStop(0, `rgba(${glowHex},0.55)`);
    sg.addColorStop(1, `rgba(${glowHex},0)`);
    ctx.fillStyle = sg;
    ctx.beginPath(); ctx.arc(phoneX + 10, phoneY, 118, 0, Math.PI * 2); ctx.fill();

    // Hand gripping phone
    ctx.fillStyle = '#c49378';
    ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.roundRect(phoneX - 10, phoneY + 12, 34, 42, 10); ctx.fill(); ctx.stroke();

    // Smartphone slab
    ctx.fillStyle = glowMode === 'green' ? '#86efac' : (glowMode === 'crimson' ? '#fca5a5' : '#7dd3fc');
    ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.save();
    ctx.translate(phoneX + 12, phoneY - 6);
    ctx.rotate(0.14);
    ctx.beginPath(); ctx.roundRect(-16, -34, 34, 62, 6); ctx.fill(); ctx.stroke();
    ctx.restore();

    // Acoustic speaker arcs when asking "Name our playlist."
    if (speakingTest) {
      ctx.strokeStyle = `rgba(250,204,21,${(0.45 + 0.35 * Math.sin(t * 14)).toFixed(3)})`;
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      for (let i = 1; i <= 3; i++) {
        const rad = 22 + i * 20 + ((t * 48) % 18);
        ctx.beginPath();
        ctx.arc(phoneX + 26, phoneY - 22, rad, -0.85, 0.25);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  // ---- 100% OPAQUE RIGHT HAND & THUMB PHONE RIG (matches art_scenes_frontdoor.js!) ----
  function drawCurbPhoneRightHandOpaque(ctx, px, py, pw, ph) {
    ctx.save();
    const sg = ctx.createLinearGradient(px + 20, py + ph - 30, px + pw + 260, py + ph + 440);
    sg.addColorStop(0, '#1f2e47');
    sg.addColorStop(0.55, '#111a2d');
    sg.addColorStop(1, '#070b14');
    ctx.fillStyle = sg; ctx.strokeStyle = INK; ctx.lineWidth = 6.5;
    // Natural anatomically tapered forearm & sleeve angling softly to bottom-right shoulder
    ctx.beginPath();
    ctx.moveTo(px + pw - 42, py + ph - 52);
    ctx.quadraticCurveTo(px + pw + 34, py + ph + 16, px + pw + 118, py + ph + 210);
    ctx.quadraticCurveTo(px + pw + 186, py + ph + 380, px + pw + 240, py + ph + 620);
    ctx.lineTo(px + 56, py + ph + 620);
    ctx.quadraticCurveTo(px + 42, py + ph + 340, px + 74, py + ph + 128);
    ctx.quadraticCurveTo(px + 72, py + ph + 28, px + 62, py + ph - 18);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Subtle rain-lit outer sleeve rim & natural inner fabric fold crease
    ctx.strokeStyle = 'rgba(186,230,253,0.18)'; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(px + pw + 24, py + ph + 18);
    ctx.quadraticCurveTo(px + pw + 112, py + ph + 205, px + pw + 178, py + ph + 460);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.44)'; ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(px + 112, py + ph + 38);
    ctx.quadraticCurveTo(px + 152, py + ph + 230, px + 168, py + ph + 480);
    ctx.stroke();

    // Tighter contoured ribbed hoodie cuff wrapping wrist naturally
    ctx.fillStyle = '#0f172a'; ctx.strokeStyle = INK; ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.roundRect(px + 54, py + ph - 24, 240, 38, 18); ctx.fill(); ctx.stroke();

    // Anatomical palm & wrist behind phone
    const pg = ctx.createLinearGradient(px + 14, py + ph - 170, px + pw + 48, py + ph + 28);
    pg.addColorStop(0, '#c8987d');
    pg.addColorStop(0.65, '#9d6c56');
    pg.addColorStop(1, '#714738');
    ctx.fillStyle = pg; ctx.strokeStyle = INK; ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(px + 42, py + ph - 14);
    ctx.lineTo(px + pw - 24, py + ph + 16);
    ctx.quadraticCurveTo(px + pw + 56, py + ph - 110, px + pw + 26, py + ph - 248);
    ctx.quadraticCurveTo(px + pw - 16, py + ph - 266, px + 44, py + ph - 14);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function drawCurbPhoneThumbAndFingers(ctx, px, py, pw, ph, thumbTap) {
    ctx.save();
    // 4 fingertips wrapping OVER left bezel
    for (let i = 0; i < 4; i++) {
      const fy = py + 190 + i * 52;
      const fh = i === 3 ? 40 : 44;
      const fw = i === 1 ? 34 : (i === 3 ? 28 : 31);
      const fg = ctx.createLinearGradient(px - fw, fy, px + 14, fy + fh);
      fg.addColorStop(0, '#a8765f'); fg.addColorStop(0.55, '#d2a387'); fg.addColorStop(1, '#c49378');
      ctx.fillStyle = fg; ctx.strokeStyle = INK; ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.moveTo(px - fw + 10, fy);
      ctx.lineTo(px + 8, fy + 2);
      ctx.quadraticCurveTo(px + 18, fy + fh / 2, px + 8, fy + fh - 2);
      ctx.lineTo(px - fw + 10, fy + fh);
      ctx.quadraticCurveTo(px - fw, fy + fh / 2, px - fw + 10, fy);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,238,225,0.42)';
      ctx.beginPath(); ctx.roundRect(px - 2, fy + 9, 10, fh - 18, 4); ctx.fill();
    }

    // Animated thumb (taps inward when dialing!)
    const txOff = (thumbTap || 0) * -28;
    const tyOff = (thumbTap || 0) * -12;
    const tg = ctx.createLinearGradient(px + pw - 26 + txOff, py + ph - 224 + tyOff, px + pw + 34, py + ph - 110);
    tg.addColorStop(0, '#dfb398'); tg.addColorStop(1, '#8c5f4a');
    ctx.fillStyle = tg; ctx.strokeStyle = INK; ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(px + pw - 16 + txOff, py + ph - 216 + tyOff);
    ctx.bezierCurveTo(px + pw - 28 + txOff, py + ph - 184 + tyOff, px + pw - 18 + txOff * 0.4, py + ph - 126, px + pw + 10, py + ph - 102);
    ctx.quadraticCurveTo(px + pw + 34, py + ph - 134, px + pw + 26, py + ph - 196);
    ctx.quadraticCurveTo(px + pw + 4 + txOff * 0.5, py + ph - 226 + tyOff, px + pw - 16 + txOff, py + ph - 216 + tyOff);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,240,228,0.45)';
    ctx.beginPath(); ctx.roundRect(px + pw - 15 + txOff, py + ph - 208 + tyOff, 15, 24, 6); ctx.fill();
    ctx.restore();
  }

  function drawBrassKeysCluster(ctx, x, y, sc, rot, glintAlpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot || 0);
    ctx.scale(sc || 1, sc || 1);

    // Silver split keyring
    ctx.strokeStyle = INK; ctx.lineWidth = 8.5;
    ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.stroke();

    // 3 detailed inked brass keys fanning off ring
    const angles = [-0.65, 0.08, 0.72];
    const lens = [78, 92, 70];
    angles.forEach((a, idx) => {
      ctx.save();
      ctx.rotate(a);
      const kg = ctx.createLinearGradient(16, -12, 16 + lens[idx], 12);
      kg.addColorStop(0, '#fef08a');
      kg.addColorStop(0.55, '#ca8a04');
      kg.addColorStop(1, '#713f12');
      ctx.fillStyle = kg;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      // Bow
      ctx.beginPath(); ctx.ellipse(26, 0, 18, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.arc(20, 0, 4.5, 0, Math.PI * 2); ctx.fill();
      // Blade + teeth
      ctx.fillStyle = kg;
      ctx.beginPath();
      ctx.moveTo(42, -6);
      ctx.lineTo(42 + lens[idx] * 0.62, -6);
      ctx.lineTo(42 + lens[idx] * 0.72, 0);
      ctx.lineTo(42 + lens[idx] * 0.62, 6);
      ctx.lineTo(42 + lens[idx] * 0.45, 6);
      ctx.lineTo(42 + lens[idx] * 0.40, 12);
      ctx.lineTo(42 + lens[idx] * 0.30, 6);
      ctx.lineTo(42 + lens[idx] * 0.22, 12);
      ctx.lineTo(42 + lens[idx] * 0.14, 6);
      ctx.lineTo(42, 6);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();
    });

    if (glintAlpha && glintAlpha > 0.05) {
      ctx.fillStyle = `rgba(254,249,195,${glintAlpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(52, -16); ctx.lineTo(56, -2); ctx.lineTo(70, 0); ctx.lineTo(56, 3);
      ctx.lineTo(52, 18); ctx.lineTo(48, 3); ctx.lineTo(34, 0); ctx.lineTo(48, -2);
      ctx.closePath(); ctx.fill();
    }

    ctx.restore();
  }

  // ============================================================================
  // SCENE 1: curbride_driveway_car
  // Variants: 'wide_pullup' | 'bumper_dent_macro' | 'sidewalk_ots' | 'split_house_car'
  // ============================================================================
  function drawCurbDrivewayCar(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const variant = props.variant || 'wide_pullup';

    if (variant === 'bumper_dent_macro') {
      // Close 3/4 front-corner macro of the idling silver sedan + unmistakable bumper dent!
      drawMidnightRainSky(ctx, t, { horizonY: 620, lampX: 180, lampY: 320 });
      drawWetAsphaltAndCurb(ctx, 710, t, { grassTop: 650 });

      const vibY = Math.sin(t * 42) * 1.8;
      ctx.save();
      ctx.translate(0, vibY);

      // Ambient exhaust drift curving up from right-back
      for (let i = 0; i < 4; i++) {
        const u = (t * 0.8 + i * 0.25) % 1;
        ctx.fillStyle = `rgba(203,213,225,${((1 - u) * 0.16).toFixed(3)})`;
        ctx.beginPath(); ctx.arc(140 - u * 45, 740 - u * 90, 26 + u * 48, 0, Math.PI * 2); ctx.fill();
      }

      // Shadow under bumper
      ctx.fillStyle = 'rgba(0,0,0,0.74)';
      ctx.beginPath(); ctx.ellipse(430, 922, 430, 48, 0, 0, Math.PI * 2); ctx.fill();

      // Volumetric golden headlight beam sweeping across wet road
      const beam = ctx.createLinearGradient(585, 620, 1020, 780);
      beam.addColorStop(0, 'rgba(254,240,138,0.68)');
      beam.addColorStop(0.45, 'rgba(253,224,71,0.22)');
      beam.addColorStop(1, 'rgba(253,224,71,0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(575, 636); ctx.lineTo(1080, 520); ctx.lineTo(1080, 960); ctx.lineTo(560, 720);
      ctx.closePath(); ctx.fill();

      // Sloped windshield glass & A-pillar upper-left (unmistakable sedan nose!)
      ctx.fillStyle = '#0c182c'; ctx.strokeStyle = INK; ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(-40, 444); ctx.lineTo(168, 464); ctx.lineTo(286, 560); ctx.lineTo(-40, 578);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(186,230,253,0.28)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-20, 472); ctx.lineTo(240, 548); ctx.stroke();

      // Sleek curved silver sedan hood + tapered front fender
      const hoodG = ctx.createLinearGradient(120, 510, 620, 900);
      hoodG.addColorStop(0, '#cbd5e1');
      hoodG.addColorStop(0.32, '#94a3b8');
      hoodG.addColorStop(0.68, '#475569');
      hoodG.addColorStop(1, '#1e293b');
      ctx.fillStyle = hoodG; ctx.strokeStyle = INK; ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(-40, 568);
      ctx.lineTo(298, 548);
      ctx.quadraticCurveTo(548, 558, 668, 632);
      ctx.quadraticCurveTo(706, 686, 686, 808);
      ctx.lineTo(648, 868);
      ctx.lineTo(332, 900);
      ctx.lineTo(270, 882);
      ctx.lineTo(94, 864);
      ctx.lineTo(-40, 842);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Hood shut seam & fender character crease
      ctx.strokeStyle = INK; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(276, 554); ctx.quadraticCurveTo(476, 588, 650, 648); ctx.stroke();
      ctx.strokeStyle = 'rgba(241,245,249,0.52)'; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.moveTo(64, 594); ctx.quadraticCurveTo(340, 578, 592, 626); ctx.stroke();
      // Shut passenger door vertical seam far left
      ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.moveTo(32, 570); ctx.lineTo(28, 850); ctx.stroke();

      // Dark front wheel arch flare & grounded alloy tire resting cleanly on road
      ctx.fillStyle = '#04070e';
      ctx.beginPath(); ctx.ellipse(186, 834, 128, 124, 0, Math.PI * 0.96, Math.PI * 2.04); ctx.fill();
      ctx.fillStyle = '#111827'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(186, 848, 96, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath(); ctx.arc(186, 848, 56, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 8;
      for (let s = 0; s < 5; s++) {
        const a = (s / 5) * Math.PI * 2 + 0.3;
        ctx.beginPath(); ctx.moveTo(186, 848); ctx.lineTo(186 + Math.cos(a) * 52, 848 + Math.sin(a) * 52); ctx.stroke();
      }

      // Sleek wrap-around amber/white headlight housing
      ctx.fillStyle = '#fef9c3'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(476, 628);
      ctx.lineTo(662, 650);
      ctx.lineTo(656, 696);
      ctx.lineTo(486, 672);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(251,146,60,0.68)';
      ctx.beginPath(); ctx.moveTo(476, 628); ctx.lineTo(524, 634); ctx.lineTo(528, 678); ctx.lineTo(486, 672); ctx.closePath(); ctx.fill();

      // Slatted front sedan grille & lower bumper lip
      ctx.fillStyle = '#0f172a'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(616, 718); ctx.lineTo(688, 714); ctx.lineTo(676, 788); ctx.lineTo(604, 792);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#64748b'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(614, 738); ctx.lineTo(684, 734);
      ctx.moveTo(610, 760); ctx.lineTo(680, 756);
      ctx.stroke();

      // Lower bumper spoiler chin
      ctx.fillStyle = '#090f1d';
      ctx.beginPath();
      ctx.moveTo(392, 858); ctx.lineTo(652, 832); ctx.lineTo(646, 868); ctx.lineTo(384, 892);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // UNMISTAKABLE HAND-INKED CRUMPLED BUMPER DENT at (478, 756)!
      const dentG = ctx.createRadialGradient(480, 756, 8, 480, 756, 78);
      dentG.addColorStop(0, '#04060d');
      dentG.addColorStop(0.55, '#1e293b');
      dentG.addColorStop(1, '#475569');
      ctx.fillStyle = dentG; ctx.strokeStyle = INK; ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.moveTo(416, 712); ctx.lineTo(486, 694); ctx.lineTo(552, 728); ctx.lineTo(532, 804);
      ctx.lineTo(458, 810); ctx.lineTo(408, 768);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Shaded metallic crease folds + subtle pale silver paint scrape (zero jagged comic lines!)
      ctx.strokeStyle = 'rgba(203,213,225,0.58)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(430, 726); ctx.quadraticCurveTo(486, 762, 536, 732); ctx.stroke();
      ctx.strokeStyle = 'rgba(241,245,249,0.42)'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(442, 754); ctx.quadraticCurveTo(488, 774, 524, 760); ctx.stroke();

      // Animated water droplets splashing off hood
      for (let i = 0; i < 12; i++) {
        const dx = 120 + hash(i * 19.3) * 490;
        const dy = 492 + hash(i * 11.1) * 145;
        const cyc = (t * 2.2 + hash(i * 7.7)) % 1;
        if (cyc < 0.35) {
          ctx.strokeStyle = `rgba(224,242,254,${((1 - cyc / 0.35) * 0.58).toFixed(3)})`;
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(dx, dy, 4 + cyc * 24, Math.PI, 0); ctx.stroke();
        }
      }
      ctx.restore();

      // Pulsing amber forensic brackets synced with SAME DENT stamp!
      if (p >= 0.45) {
        const pulse = 0.68 + 0.32 * Math.sin(t * 14);
        drawForensicBrackets(ctx, 400, 676, 162, 134, '#facc15', pulse);
        // Clean leader line toward evidence_stamp at (736, 792)
        ctx.save();
        ctx.strokeStyle = '#facc15';
        ctx.globalAlpha = pulse;
        ctx.lineWidth = 4;
        ctx.setLineDash([8, 7]);
        ctx.beginPath(); ctx.moveTo(562, 742); ctx.lineTo(648, 782); ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      drawRainStreaks(ctx, t, 108, 0.32, -26);
      drawVignette(ctx, 0.46, false);
      return;
    }

    if (variant === 'sidewalk_ots') {
      // Sculpted back-view protagonist on rain-slick sidewalk/lawn facing idling silver sedan!
      drawMidnightRainSky(ctx, t, { horizonY: 700, lampX: 158, lampY: 320 });
      drawClapboardHouse(ctx, 738, 560, 0.58, { windowMode: 'subtle_glow' });
      drawWetAsphaltAndCurb(ctx, 712, t, { grassTop: 642 });

      const carScale = props.onGrass ? 0.64 : 0.78;
      const carX = props.onGrass ? 556 : 510;
      const carY = props.onGrass ? 706 : 728;
      drawVectorSedan3Q(ctx, carX, carY, carScale, t, {
        idle: true, headlights: true, showDevon: true, look: getStalkerLook()
      });

      drawVectorOtsProtagonist(ctx, {
        framing: props.framing,
        stepBack: props.stepBack,
        onGrass: props.onGrass,
        phoneInRightHand: props.phoneInRightHand !== false,
        phoneUp: props.phoneUp,
        phoneGlow: props.phoneGlow || 'cyan',
        speakingTest: props.speakingTest,
        x: 242, y: 800
      }, p, t);

      drawRainStreaks(ctx, t, 96, 0.28, -22);
      drawVignette(ctx, 0.44, false);
      return;
    }

    if (variant === 'split_house_car') {
      // Dramatic wide standoff: open golden car LEFT vs pitch-dark house RIGHT + brass keys center!
      const phase = props.splitPhase || 0;
      drawMidnightRainSky(ctx, t, { horizonY: 690, lampX: 142, lampY: 340, crimson: phase === 1 });
      drawWetAsphaltAndCurb(ctx, 720, t, { grassTop: 632 });

      // Subtle atmospheric focus shift from left car (phase 0) to dark right house (phase 1)
      const carGlow = ctx.createRadialGradient(255, 760, 30, 255, 760, 340);
      carGlow.addColorStop(0, phase === 0 ? 'rgba(56,189,248,0.28)' : 'rgba(56,189,248,0.12)');
      carGlow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = carGlow; ctx.fillRect(0, 0, W / 2, H);

      const houseGlow = ctx.createRadialGradient(690, 620, 30, 690, 640, 360);
      houseGlow.addColorStop(0, phase === 1 ? 'rgba(239,68,68,0.34)' : 'rgba(239,68,68,0.12)');
      houseGlow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = houseGlow; ctx.fillRect(W * 0.42, 0, W * 0.58, H);

      // RIGHT: pitch-dark two-story house with completely dark upstairs bedroom window
      drawClapboardHouse(ctx, 690, 574, 0.88, { windowMode: 'dark_snap', darkWash: phase === 1 ? 0.20 : 0.06 });

      // LEFT: silver sedan with front passenger door WIDE OPEN spilling warm golden dome light!
      drawVectorSedan3Q(ctx, 266, 758, 0.80, t, {
        idle: true, headlights: true, doorOpen: 0.98, showDevon: true, look: getStalkerLook()
      });

      // CENTER LAWN STRIP (behind curb on wet grass, realistic scale w/ subtle glint!)
      ctx.fillStyle = 'rgba(0,0,0,0.52)';
      ctx.beginPath(); ctx.ellipse(490, 694, 22, 7, 0.1, 0, Math.PI * 2); ctx.fill();
      drawBrassKeysCluster(ctx, 488, 690, 0.24, 0.48, 0.45 + 0.55 * Math.sin(t * 7));

      drawRainStreaks(ctx, t, 108, 0.30, -24);
      drawVignette(ctx, 0.46, phase === 1);
      return;
    }

    // Default: 'wide_pullup' (#01) — Silver sedan rolls in from left & brakes with nose-dip!
    drawMidnightRainSky(ctx, t, { horizonY: 702, lampX: 162, lampY: 325 });
    // Same tall 2-story house behind right (porch & dark downstairs clearly visible, dim upstairs glow Easter egg!)
    drawClapboardHouse(ctx, 682, 540, 0.86, { windowMode: 'subtle_glow' });
    drawWetAsphaltAndCurb(ctx, 720, t, { grassTop: 642 });

    const driveU = clamp(p / 0.68, 0, 1);
    const carX = lerp(-340, 398, easeOutCubic(driveU));
    const wheelRot = easeOutCubic(driveU) * Math.PI * 5.2;
    const brakeWave = p > 0.56 ? Math.sin(clamp((p - 0.56) / 0.32, 0, 1) * Math.PI) * (1 - clamp((p - 0.56) / 0.32, 0, 1)) * 1.45 : 0;

    drawVectorSedan3Q(ctx, carX, 756, 0.86, t, {
      wheelRot,
      idle: true,
      noseDip: brakeWave,
      headlights: true,
      doorOpen: 0,
      showDevon: true,
      look: getStalkerLook()
    });

    drawRainStreaks(ctx, t, 110, 0.32, -26);
    drawVignette(ctx, 0.42, false);
  }

  // ============================================================================
  // SCENE 2: curbride_phone_text
  // States: 'text_20min' | 'calling' | 'connected_hwy' | 'passed_test' | 'knew_keys'
  // ============================================================================
  function drawCurbPhoneText(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const st = props.state || 'text_20min';
    const isDanger = st === 'knew_keys' && !!props.dangerPhase;
    const isOk = st === 'passed_test';
    const isGrass = st === 'knew_keys' || st === 'passed_test';

    // 1. Full-bleed animated vector outdoor backdrop (NO generic black void!)
    if (isGrass) {
      const bg = ctx.createRadialGradient(460, 820, 40, 460, 740, 1080);
      if (isDanger) {
        bg.addColorStop(0, '#3f0c14'); bg.addColorStop(0.55, '#19060b'); bg.addColorStop(1, '#080306');
      } else if (isOk) {
        bg.addColorStop(0, '#0f3327'); bg.addColorStop(0.55, '#091f19'); bg.addColorStop(1, '#040c0a');
      } else {
        bg.addColorStop(0, '#132a24'); bg.addColorStop(0.55, '#0a1916'); bg.addColorStop(1, '#050b0a');
      }
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      // Distant smaller sedan headlights behind lawn
      const hl = ctx.createRadialGradient(200, 420, 10, 200, 420, 260);
      hl.addColorStop(0, isDanger ? 'rgba(239,68,68,0.28)' : 'rgba(253,224,71,0.28)');
      hl.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = hl; ctx.fillRect(0, 140, 520, 540);
      // Wet lawn blades along lower background
      ctx.strokeStyle = isDanger ? '#311018' : '#164234';
      ctx.lineWidth = 4;
      for (let i = 0; i < 62; i++) {
        const gx = hash(i * 13.7) * W;
        const gy = 840 + hash(i * 7.1) * 760;
        const sw = Math.sin(t * 2.5 + i) * 5;
        ctx.beginPath(); ctx.moveTo(gx, gy + 48); ctx.quadraticCurveTo(gx + sw, gy + 10, gx + sw * 1.4, gy - 26); ctx.stroke();
      }
      // Soft blurred ground grass depth cue (zero floating mid-air key sticker beside phone!)
      if (st === 'knew_keys') {
        ctx.fillStyle = 'rgba(250,204,21,0.16)';
        ctx.beginPath(); ctx.ellipse(158, 944, 18, 6, 0.2, 0, Math.PI * 2); ctx.fill();
      }
    } else {
      drawMidnightRainSky(ctx, t, { horizonY: 760, lampX: 162, lampY: 320 });
      drawWetAsphaltAndCurb(ctx, 790, t, { grassTop: 710 });
      // Blurred soft glowing sedan headlights in street behind hand
      ctx.save();
      const hl1 = ctx.createRadialGradient(188, 650, 12, 188, 650, 240);
      hl1.addColorStop(0, 'rgba(254,240,138,0.45)'); hl1.addColorStop(1, 'rgba(254,240,138,0)');
      ctx.fillStyle = hl1; ctx.beginPath(); ctx.arc(188, 650, 240, 0, Math.PI * 2); ctx.fill();
      const hl2 = ctx.createRadialGradient(786, 636, 12, 786, 636, 220);
      hl2.addColorStop(0, 'rgba(254,240,138,0.34)'); hl2.addColorStop(1, 'rgba(254,240,138,0)');
      ctx.fillStyle = hl2; ctx.beginPath(); ctx.arc(786, 636, 220, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    drawRainStreaks(ctx, t, 82, 0.22, -20);

    // 2. Varied angle presets (100% safe inside y: 440..960 clear of HUD & speaker pill!)
    const presets = {
      low_left:      { cx: 478, cy: 702, deg: -4.2, sc: 1.00 },
      dial_right:    { cx: 458, cy: 700, deg:  3.8, sc: 1.02 },
      speaker_left:  { cx: 492, cy: 704, deg: -5.0, sc: 0.98 },
      relief_green:  { cx: 464, cy: 706, deg:  4.0, sc: 0.98 },
      crimson_dutch: { cx: 472, cy: 702, deg: -5.6, sc: 1.02 },
    };
    const defaultAngle = st === 'calling' ? 'dial_right' : (st === 'connected_hwy' ? 'speaker_left' : (st === 'passed_test' ? 'relief_green' : (st === 'knew_keys' ? 'crimson_dutch' : 'low_left')));
    const pr = presets[props.angle || defaultAngle] || presets.low_left;
    const trembleX = isDanger ? Math.sin(t * 48) * 4.2 : (st === 'calling' ? Math.sin(t * 58) * 1.4 : 0);
    const thumbTap = st === 'calling' ? Math.sin(clamp(p / 0.26, 0, 1) * Math.PI) : 0;

    const pw = 312, ph = 504;
    const px = -pw / 2, py = -ph / 2;

    ctx.save();
    ctx.translate(pr.cx + trembleX, pr.cy);
    ctx.rotate((pr.deg * Math.PI) / 180);
    ctx.scale(pr.sc, pr.sc);

    // Solid opaque hand & hoodie cuff behind phone
    drawCurbPhoneRightHandOpaque(ctx, px, py, pw, ph);

    // Acoustic sound arcs radiating from top speaker during live call!
    if (st === 'connected_hwy' || st === 'passed_test' || st === 'knew_keys') {
      const arcCol = isDanger ? 'rgba(248,113,113,' : (isOk ? 'rgba(74,222,128,' : 'rgba(56,189,248,');
      ctx.lineWidth = 4; ctx.lineCap = 'round';
      for (const side of [-1, 1]) {
        for (let i = 0; i < 2; i++) {
          const rad = 24 + i * 18 + ((t * 36) % 14);
          ctx.strokeStyle = arcCol + (0.62 - i * 0.22).toFixed(2) + ')';
          ctx.beginPath();
          ctx.arc(side * (pw / 2 + 24), -145, rad, side < 0 ? Math.PI * 0.68 : -Math.PI * 0.32, side < 0 ? Math.PI * 1.32 : Math.PI * 0.32);
          ctx.stroke();
        }
      }
    }

    // Sleek OLED Smartphone Bezel
    ctx.shadowColor = isDanger ? 'rgba(239,68,68,0.72)' : (isOk ? 'rgba(34,197,94,0.52)' : 'rgba(56,189,248,0.52)');
    ctx.shadowBlur = 40;
    ctx.fillStyle = '#070b14';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.roundRect(px - 10, py - 10, pw + 20, ph + 20, 38); ctx.fill(); ctx.stroke();
    ctx.shadowBlur = 0;

    // Screen gradient
    const scr = ctx.createLinearGradient(0, py, 0, py + ph);
    if (isDanger) { scr.addColorStop(0, '#360910'); scr.addColorStop(1, '#120408'); }
    else if (isOk) { scr.addColorStop(0, '#072a20'); scr.addColorStop(1, '#04120e'); }
    else { scr.addColorStop(0, '#0b182e'); scr.addColorStop(1, '#060c18'); }
    ctx.fillStyle = scr;
    ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 28); ctx.fill();

    // Dynamic Island & status bar
    ctx.fillStyle = '#02040a';
    ctx.beginPath(); ctx.roundRect(-48, py + 12, 96, 20, 10); ctx.fill();
    ctx.fillStyle = '#cbd5e1'; ctx.font = '700 14px Consolas, monospace';
    ctx.textAlign = 'left'; ctx.fillText(st === 'text_20min' ? '12:47' : '12:48', px + 24, py + 28);
    ctx.textAlign = 'right'; ctx.fillText('LTE', px + pw - 24, py + 28);

    // Subtle rain sheen diagonal across screen glass
    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    ctx.beginPath(); ctx.moveTo(px, py + 180); ctx.lineTo(px + pw, py + 60); ctx.lineTo(px + pw, py + 120); ctx.lineTo(px, py + 240); ctx.closePath(); ctx.fill();

    if (st === 'text_20min') {
      // Messages UI Header
      ctx.fillStyle = '#1e293b';
      ctx.beginPath(); ctx.arc(0, py + 76, 26, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e2e8f0'; ctx.textAlign = 'center'; ctx.font = '900 26px Inter, sans-serif';
      ctx.fillText('D', 0, py + 85);
      ctx.fillStyle = '#f8fafc'; ctx.font = '800 20px Inter, sans-serif';
      ctx.fillText('DEVON', 0, py + 124);
      ctx.fillStyle = '#94a3b8'; ctx.font = '600 13px Consolas, monospace';
      ctx.fillText('SMS · 12:47 AM', 0, py + 144);

      // Divider
      ctx.strokeStyle = 'rgba(148,163,184,0.22)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(px + 20, py + 162); ctx.lineTo(px + pw - 20, py + 162); ctx.stroke();

      // Animated incoming message bubbles!
      const b1 = easeOutCubic(clamp(p / 0.25, 0, 1));
      ctx.save(); ctx.globalAlpha = b1; ctx.translate(0, (1 - b1) * 18);
      ctx.fillStyle = '#1e293b';
      ctx.beginPath(); ctx.roundRect(px + 20, py + 186, 212, 46, 18); ctx.fill();
      ctx.fillStyle = '#e2e8f0'; ctx.textAlign = 'left'; ctx.font = '600 18px Inter, sans-serif';
      ctx.fillText('Traffic is dead.', px + 36, py + 215);
      ctx.restore();

      const b2 = easeOutCubic(clamp((p - 0.14) / 0.26, 0, 1));
      ctx.save(); ctx.globalAlpha = b2; ctx.translate(0, (1 - b2) * 20);
      ctx.fillStyle = '#2563eb';
      ctx.beginPath(); ctx.roundRect(px + 20, py + 246, 250, 74, 18); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.textAlign = 'left'; ctx.font = '800 22px Inter, sans-serif';
      ctx.fillText('Still 20 mins away.', px + 36, py + 291);
      ctx.restore();

      // Pulsing crimson alert badge proving 10 SECONDS AGO paradox!
      const alertPulse = 0.72 + 0.28 * Math.sin(t * 10);
      ctx.fillStyle = `rgba(220,38,38,${alertPulse.toFixed(3)})`;
      ctx.beginPath(); ctx.roundRect(-118, py + 370, 236, 46, 23); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = '900 17px Consolas, monospace';
      ctx.fillText('SENT 10 SEC AGO', 0, py + 399);

      ctx.fillStyle = '#e2e8f0'; ctx.font = '800 15px Consolas, monospace';
      ctx.fillText('READ · OUTSIDE NOW', 0, py + 442);
    } else if (st === 'calling') {
      // Crisp Programmatic Outgoing Call UI + expanding sonar ring waves!
      for (let i = 0; i < 3; i++) {
        const u = ((t * 1.15 + i * 0.33) % 1.0);
        ctx.strokeStyle = `rgba(56,189,248,${((1 - u) * 0.52).toFixed(3)})`;
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, py + 150, 48 + u * 62, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = '#1e3a5f'; ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, py + 150, 46, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f8fafc'; ctx.textAlign = 'center'; ctx.font = '900 44px Inter, sans-serif';
      ctx.fillText('D', 0, py + 166);
      ctx.font = '900 28px Inter, sans-serif'; ctx.fillText('DEVON', 0, py + 236);
      ctx.fillStyle = '#7dd3fc'; ctx.font = '700 18px Consolas, monospace';
      ctx.fillText('RINGING' + '.'.repeat(1 + (Math.floor(t * 3) % 3)), 0, py + 268);

      // Bold red CANCEL button
      ctx.fillStyle = '#dc2626';
      ctx.beginPath(); ctx.arc(0, py + 402, 34, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = '900 26px Inter, sans-serif';
      ctx.fillText('✕', 0, py + 412);
      ctx.fillStyle = '#fca5a5'; ctx.font = '800 14px Consolas, monospace';
      ctx.fillText('CANCEL', 0, py + 458);
    } else {
      // Live Connected / Verified / Crimson Alert Call UI w/ Dancing Speech Equalizer!
      const accent = isDanger ? '#ef4444' : (isOk ? '#22c55e' : '#38bdf8');
      ctx.fillStyle = isDanger ? '#450a0a' : (isOk ? '#14532d' : '#1e3a5f');
      ctx.strokeStyle = accent; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, py + 114, 38, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = '900 36px Inter, sans-serif';
      ctx.fillText('D', 0, py + 128);

      ctx.fillStyle = '#f8fafc'; ctx.font = '900 28px Inter, sans-serif';
      ctx.fillText('DEVON', 0, py + 186);
      ctx.fillStyle = accent; ctx.font = '800 15px Consolas, monospace';
      ctx.fillText(props.subtitle || (isDanger ? '00:16 · LIVE' : (isOk ? '00:11 · VERIFIED' : '00:02 · LIVE')), 0, py + 214);

      // 11-bar live dancing speech equalizer waveform!
      const bars = 11;
      for (let i = 0; i < bars; i++) {
        const amp = isDanger
          ? 24 + Math.abs(Math.sin(t * 24 + i * 1.4)) * 58
          : 14 + Math.abs(Math.sin(t * 14 + i * 0.9)) * 46;
        const bx = -100 + i * 20;
        ctx.fillStyle = accent;
        ctx.beginPath(); ctx.roundRect(bx - 5, py + 292 - amp / 2, 10, amp, 5); ctx.fill();
      }

      // Status pill badge
      const pillText = isDanger ? '⚠ LOCAL SIGNAL' : (isOk ? '✓ VOICE MATCHED' : 'SPEAKER · ON');
      ctx.fillStyle = isDanger ? 'rgba(220,38,38,0.88)' : (isOk ? 'rgba(22,163,74,0.86)' : 'rgba(14,116,144,0.82)');
      ctx.beginPath(); ctx.roundRect(-114, py + 368, 228, 44, 22); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.font = '900 17px Consolas, monospace';
      ctx.fillText(pillText, 0, py + 396);

      if (isOk) {
        ctx.fillStyle = '#bbf7d0'; ctx.font = '900 17px Consolas, monospace';
        ctx.fillText('"MIDNIGHT STATIC"', 0, py + 446);
      } else if (isDanger) {
        ctx.fillStyle = '#fecaca'; ctx.font = '900 17px Consolas, monospace';
        ctx.fillText('SAW KEYS DROP', 0, py + 446);
      } else {
        ctx.fillStyle = '#bae6fd'; ctx.font = '800 16px Consolas, monospace';
        ctx.fillText('HWY 9 · LIVE AUDIO', 0, py + 446);
      }
    }

    // Connected anatomical fingertips & animated thumb wrapping bezel
    drawCurbPhoneThumbAndFingers(ctx, px, py, pw, ph, thumbTap);
    ctx.restore();

    drawVignette(ctx, isDanger ? 0.56 : 0.40, isDanger);
  }

  // ============================================================================
  // SCENE 3: curbride_driver_seat
  // States: 'pullup_glimpse' | 'waving_in' | 'listening_outside' | 'listening_test' | 'freeze_dodge' | 'door_shove'
  // ============================================================================
  function drawCurbDriverSeat(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const st = props.state || 'waving_in';
    const look = getStalkerLook();

    if (st === 'door_shove') {
      // Dramatic 3/4 exterior view: passenger door SHOVED VIOLENTLY WIDE OPEN w/ flying rain spray & dome spill!
      drawMidnightRainSky(ctx, t, { horizonY: 640, lampX: 168, lampY: 290, crimson: true });
      drawWetAsphaltAndCurb(ctx, 730, t, { grassTop: 650 });

      const rawOpen = clamp((p - 0.22) / 0.28, 0, 1);
      const openAmt = p < 0.22 ? 0 : easeOutBack(rawOpen);

      // Large hero sedan centered cleanly in safe zone (y: 480..950)
      drawVectorSedan3Q(ctx, 390, 742, 1.38, t, {
        idle: true, headlights: true, doorOpen: openAmt, showDevon: true, look
      });

      // Burst of flying rain droplets arcing off swinging passenger door edge!
      if (p >= 0.24 && p <= 0.62) {
        const sp = (p - 0.24) / 0.38;
        ctx.save();
        for (let i = 0; i < 16; i++) {
          const ang = -0.6 + hash(i * 4.3) * 1.4;
          const dist = sp * (90 + hash(i * 9.7) * 185);
          const dx = 610 + Math.cos(ang) * dist;
          const dy = 700 + Math.sin(ang) * dist + sp * sp * 65;
          ctx.fillStyle = `rgba(224,242,254,${((1 - sp) * 0.85).toFixed(3)})`;
          ctx.beginPath(); ctx.ellipse(dx, dy, 5, 3, ang, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }

      drawRainStreaks(ctx, t, 110, 0.30, -24);
      drawVignette(ctx, 0.50, p > 0.30);
      return;
    }

    if (st === 'freeze_dodge') {
      // Full-width asymmetric US-LHD driver windshield close-up (crimson dash glow, leaning forward, snarling mouth!)
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#18060c'); bg.addColorStop(0.55, '#110409'); bg.addColorStop(1, '#060306');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      drawWallHatching(ctx, 0, 0, W, 1200, 0.22);

      // Cabin roof & rearview mirror upper-left
      ctx.fillStyle = '#090d16'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W, 390); ctx.lineTo(0, 412); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#1f2937'; ctx.fillRect(246, 396, 22, 62);
      ctx.beginPath(); ctx.roundRect(156, 444, 198, 56, 12); ctx.fill(); ctx.stroke();

      // Asymmetric driver A-pillar right edge & empty dark passenger cabin left
      ctx.fillStyle = '#1e0b11';
      ctx.beginPath(); ctx.moveTo(818, 380); ctx.lineTo(W, 380); ctx.lineTo(W, H); ctx.lineTo(762, H); ctx.closePath(); ctx.fill();

      // Crimson interior dread glow
      const glow = ctx.createRadialGradient(508, 690, 40, 508, 690, 420);
      glow.addColorStop(0, 'rgba(239,68,68,0.34)'); glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow; ctx.fillRect(0, 390, W, 760);

      // Devon leans aggressively forward gripping the steering wheel!
      const leanSc = lerp(1.62, 1.84, easeOutCubic(p));
      const leanY = lerp(690, 668, easeOutCubic(p));
      drawVectorDevonFace(ctx, 508, leanY, leanSc, 'freeze_dodge', t, look);

      // Wide dashboard across bottom & gripping hands on wheel rim (clearly visible steering wheel!)
      const dashG = ctx.createLinearGradient(0, 868, 0, H);
      dashG.addColorStop(0, '#2c1016'); dashG.addColorStop(0.5, '#12070a'); dashG.addColorStop(1, '#040204');
      ctx.fillStyle = dashG; ctx.strokeStyle = INK; ctx.lineWidth = 6;
      ctx.fillRect(0, 892, W, H - 892); ctx.strokeRect(0, 892, W, H - 892);

      // Steering wheel upper arc & clenched knuckles gripping 10-and-2
      ctx.strokeStyle = '#1f2937'; ctx.lineWidth = 34;
      ctx.beginPath(); ctx.arc(508, 1054, 214, Math.PI * 1.14, Math.PI * 1.86); ctx.stroke();
      ctx.strokeStyle = INK; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(508, 1054, 231, Math.PI * 1.14, Math.PI * 1.86); ctx.stroke();
      ctx.beginPath(); ctx.arc(508, 1054, 197, Math.PI * 1.14, Math.PI * 1.86); ctx.stroke();

      for (const hx of [376, 640]) {
        ctx.fillStyle = '#c48f79'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.roundRect(hx - 34, 850, 68, 52, 18); ctx.fill(); ctx.stroke();
      }

      drawGlassRivulets(ctx, t, 0, 405, W, 520, 14, 0.28);
      drawRainStreaks(ctx, t, 76, 0.22, -18);
      drawVignette(ctx, 0.54, true);
      return;
    }

    // Exterior curbside passenger-window POVs: 'pullup_glimpse' | 'waving_in' | 'listening_outside' | 'listening_test'
    const isCanted = st === 'listening_test' || st === 'listening_outside';
    const isWaving = st === 'waving_in';
    const isClosed = st === 'pullup_glimpse';

    ctx.save();
    if (isCanted) {
      ctx.translate(W / 2, H / 2);
      ctx.rotate(-0.068);
      ctx.scale(1.09, 1.09);
      ctx.translate(-W / 2, -H / 2);
    }

    // Dark tan cabin interior behind window
    const cabG = ctx.createRadialGradient(512, 640, 30, 512, 700, 620);
    cabG.addColorStop(0, '#3a3028'); cabG.addColorStop(0.58, '#171c29'); cabG.addColorStop(1, '#070a12');
    ctx.fillStyle = cabG; ctx.fillRect(0, 0, W, H);
    drawWallHatching(ctx, 0, 380, W, 620, 0.16);

    // Subtle rain street visible through far driver-side window
    ctx.fillStyle = '#0e1b30';
    ctx.fillRect(80, 460, 290, 270);
    drawRainStreaks(ctx, t, 28, 0.16, -12);

    // Devon leaning gently toward open passenger window!
    const devonX = isWaving ? lerp(528, 496, easeOutCubic(p)) : 510;
    const devonY = isWaving ? 696 + Math.sin(t * 7) * 3 : 696;
    // Centered sculpted car headrest & seatback directly BEHIND Devon (zero floating ear-box!)
    ctx.fillStyle = '#4d3726'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.roundRect(devonX - 88, 536, 176, 134, 34); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#38271a';
    ctx.beginPath(); ctx.roundRect(devonX - 122, 666, 244, 210, 44); ctx.fill(); ctx.stroke();

    drawVectorDevonFace(ctx, devonX, devonY, 1.38, st, t, look);

    // Articulated waving hand beckoning you in on #04!
    if (isWaving) {
      const waveAng = Math.sin(t * 9.5) * 0.28;
      ctx.save();
      ctx.translate(332, 772);
      ctx.rotate(waveAng - 0.18);
      // Forearm dark jacket sleeve
      ctx.fillStyle = '#131c2e'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.roundRect(-24, 42, 62, 160, 18); ctx.fill(); ctx.stroke();
      // Palm & waving fingers
      ctx.fillStyle = '#d4a386';
      ctx.beginPath(); ctx.roundRect(-34, -22, 66, 78, 18); ctx.fill(); ctx.stroke();
      for (let i = 0; i < 4; i++) {
        ctx.beginPath(); ctx.roundRect(-32 + i * 16, -68 + Math.abs(i - 1.5) * 7, 14, 54, 7); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    }

    // Dashboard & foreground A-pillar frame
    ctx.fillStyle = '#111827'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.fillRect(0, 882, W, H - 882);
    // Silver car exterior door panel below window sill!
    const sillG = ctx.createLinearGradient(0, 845, 0, H);
    sillG.addColorStop(0, '#64748b'); sillG.addColorStop(0.22, '#334155'); sillG.addColorStop(1, '#0f172a');
    ctx.fillStyle = sillG;
    ctx.fillRect(0, 858, W, H - 858);
    ctx.fillStyle = '#090d16'; ctx.fillRect(0, 836, W, 28); // black rubber weatherstrip

    // Tempered wet glass pane rolls all the way DOWN near the rubber sill (clears chin/mouth completely even when canted!)
    const glassDrop = isClosed ? 0 : (isWaving ? easeOutCubic(clamp(p / 0.36, 0, 1)) * 0.94 : 0.94);
    const glassTopY = lerp(392, 834, glassDrop);
    if (glassTopY < 832) {
      ctx.save();
      const paneG = ctx.createLinearGradient(0, glassTopY, 0, 836);
      paneG.addColorStop(0, 'rgba(125,211,252,0.22)');
      paneG.addColorStop(1, 'rgba(30,58,95,0.28)');
      ctx.fillStyle = paneG;
      ctx.fillRect(46, glassTopY, W - 92, 836 - glassTopY);
      // Glistening polished top glass edge
      ctx.strokeStyle = 'rgba(224,242,254,0.72)'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(46, glassTopY); ctx.lineTo(W - 46, glassTopY); ctx.stroke();
      drawGlassRivulets(ctx, t, 46, glassTopY, W - 92, 836 - glassTopY, 12, 0.34);
      ctx.restore();
    }

    // Thick black window frame pillars & silver car roof arch
    ctx.fillStyle = '#475569'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.fillRect(0, 0, W, 396);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 392, 54, 468);
    ctx.fillRect(W - 76, 392, 76, 468);
    ctx.fillRect(0, 378, W, 24);
    ctx.strokeRect(0, 378, W, 480);

    ctx.restore();
    drawRainStreaks(ctx, t, 92, 0.25, -22);
    drawVignette(ctx, 0.44, false);
  }

  // ============================================================================
  // SCENE 4: curbride_windshield_macro
  // Framings: 'rain_blind' | 'glass_rivulets_macro' | 'tight_eyes'
  // ============================================================================
  function drawCurbWindshieldMacro(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const framing = props.framing || 'rain_blind';

    if (framing === 'tight_eyes') {
      // Full-width asymmetric US-LHD driver windshield close-up w/ unblinking eyes & rain rivulets!
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#070f1e'); bg.addColorStop(0.55, '#0b182c'); bg.addColorStop(1, '#040812');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

      // Cabin roof header + rearview mirror upper-left
      ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 0, W, 404);
      ctx.fillStyle = '#0b1220'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
      ctx.fillRect(216, 404, 18, 56);
      ctx.beginPath(); ctx.roundRect(130, 448, 188, 52, 10); ctx.fill(); ctx.stroke();

      // Driver A-pillar on right
      ctx.fillStyle = '#101829';
      ctx.beginPath(); ctx.moveTo(824, 398); ctx.lineTo(W, 398); ctx.lineTo(W, H); ctx.lineTo(780, H); ctx.closePath(); ctx.fill();

      // Driver seat headrest & diagonal seatbelt behind Devon so torso reads seated in real cabin!
      ctx.fillStyle = '#1b202e'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.roundRect(388, 524, 254, 190, 42); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 22;
      ctx.beginPath(); ctx.moveTo(682, 740); ctx.lineTo(440, 916); ctx.stroke();

      // Devon's pale unblinking eyes centered cleanly in safe zone (515, 682)!
      drawVectorDevonFace(ctx, 515, 682, 1.78, 'tight_eyes', t, getStalkerLook());

      // Motionless flat wiper blade along bottom windshield edge
      ctx.fillStyle = '#080c14'; ctx.fillRect(0, 912, W, H - 912);
      ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 22; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(118, 926); ctx.lineTo(788, 912); ctx.stroke();
      ctx.strokeStyle = INK; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(118, 916); ctx.lineTo(788, 902); ctx.stroke();

      // Heavy foreground liquid rivulets streaming right across the glass over Devon's face!
      drawGlassRivulets(ctx, t, 0, 404, W, 520, 26, 0.44);
      drawRainStreaks(ctx, t, 88, 0.24, -18);
      drawVignette(ctx, 0.50, false);
      return;
    }

    if (framing === 'glass_rivulets_macro') {
      // Extreme rain-blurred windshield glass close-up w/ shadowy silhouette behind dead wipers!
      const bg = ctx.createRadialGradient(480, 620, 30, 480, 640, 680);
      bg.addColorStop(0, '#1a2f4d'); bg.addColorStop(0.6, '#0a1526'); bg.addColorStop(1, '#040812');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

      // Ghostly dark silhouette of unblinking eyes softened behind torrential glass
      ctx.save();
      ctx.globalAlpha = 0.34;
      drawVectorDevonFace(ctx, 490, 640, 1.65, 'tight_eyes', t, getStalkerLook());
      ctx.restore();

      // Heavy translucent rain sheet veil
      ctx.fillStyle = 'rgba(14,28,48,0.46)'; ctx.fillRect(0, 0, W, H);

      // Dead-flat wiper bar across lower glass
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 34; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(86, 864); ctx.lineTo(824, 836); ctx.stroke();
      ctx.strokeStyle = 'rgba(186,230,253,0.42)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(96, 848); ctx.lineTo(814, 822); ctx.stroke();

      drawGlassRivulets(ctx, t, 0, 240, W, 1180, 38, 0.56);
      drawRainStreaks(ctx, t, 130, 0.36, -24);
      drawVignette(ctx, 0.52, false);
      return;
    }

    // Default: 'rain_blind' (#05 shot 1) — Low-angle hood & cowl macro showing TWO DEAD-FLAT MOTIONLESS WIPERS!
    drawMidnightRainSky(ctx, t, { horizonY: 420, streetlamp: false });
    const glassG = ctx.createLinearGradient(0, 320, 0, 860);
    glassG.addColorStop(0, '#091426');
    glassG.addColorStop(0.5, '#132742');
    glassG.addColorStop(1, '#08101e');
    ctx.fillStyle = glassG;
    ctx.fillRect(0, 290, W, 560);

    // Subtle shadowed cabin interior (ZERO face behind top HUD y<=424!)
    ctx.fillStyle = 'rgba(0,0,0,0.48)';
    ctx.fillRect(0, 290, W, 540);
    // Subtle curved streetlight reflection streak + dim shadowed driver silhouette inside cabin!
    ctx.fillStyle = 'rgba(8,14,26,0.68)';
    ctx.beginPath(); ctx.arc(540, 610, 56, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.roundRect(454, 658, 172, 130, 42); ctx.fill();
    ctx.fillStyle = 'rgba(186,230,253,0.10)';
    ctx.beginPath(); ctx.moveTo(120, 340); ctx.lineTo(290, 340); ctx.lineTo(190, 760); ctx.lineTo(70, 760); ctx.closePath(); ctx.fill();

    // Heavy glass rivulets streaming down the windshield
    drawGlassRivulets(ctx, t, 0, 360, W, 480, 24, 0.42);

    // Dark plastic cowl vent strip
    ctx.fillStyle = '#070b14'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.fillRect(0, 804, W, 64); ctx.strokeRect(0, 804, W, 64);

    // Silver wet curved hood foreground
    const hoodG = ctx.createLinearGradient(0, 860, 0, H);
    hoodG.addColorStop(0, '#64748b');
    hoodG.addColorStop(0.18, '#334155');
    hoodG.addColorStop(0.65, '#0f172a');
    hoodG.addColorStop(1, '#050810');
    ctx.fillStyle = hoodG;
    ctx.beginPath();
    ctx.moveTo(0, 868); ctx.quadraticCurveTo(W * 0.5, 838, W, 868);
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
    ctx.fill(); ctx.stroke();

    // TWO COMPLETELY MOTIONLESS, DEAD-FLAT BLACK RUBBER WIPER BLADES parked flat!
    const drawWiperArm = (px, py, ex, ey) => {
      ctx.save();
      ctx.strokeStyle = INK; ctx.lineWidth = 24; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.strokeStyle = '#1f2937'; ctx.lineWidth = 14;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.strokeStyle = 'rgba(186,230,253,0.45)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(px + 20, py - 8); ctx.lineTo(ex - 20, ey - 8); ctx.stroke();
      // Pivot cap
      ctx.fillStyle = '#0f172a'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(px, py, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    };
    drawWiperArm(110, 822, 466, 782);
    drawWiperArm(494, 820, 842, 778);

    // Raindrop bounce splashes hitting frozen wiper rubber
    for (let i = 0; i < 10; i++) {
      const cyc = (t * 2.8 + hash(i * 11.7)) % 1;
      if (cyc < 0.35) {
        const bx = 135 + i * 74;
        const by = 786 + (i % 2) * 10;
        ctx.strokeStyle = `rgba(224,242,254,${((1 - cyc / 0.35) * 0.72).toFixed(3)})`;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(bx, by, 3 + cyc * 16, Math.PI, 0); ctx.stroke();
      }
    }

    // Pulsing crimson forensic brackets around frozen blades synced w/ WIPERS: OFF stamp (x:716, y:968)
    if (p >= 0.48) {
      const pulse = 0.70 + 0.30 * Math.sin(t * 14);
      drawForensicBrackets(ctx, 94, 744, 766, 108, '#ef4444', pulse);
      ctx.save();
      ctx.strokeStyle = '#ef4444'; ctx.globalAlpha = pulse; ctx.lineWidth = 4.5;
      ctx.setLineDash([8, 6]);
      ctx.beginPath(); ctx.moveTo(716, 852); ctx.lineTo(716, 926); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    drawRainStreaks(ctx, t, 126, 0.36, -26);
    drawVignette(ctx, 0.48, false);
  }

  // ============================================================================
  // SCENE 5: curbride_grass_keys (#12)
  // 3-Phase 30fps Physics: trembling hand -> tumbling keys -> splash & turf bounce!
  // ============================================================================
  function drawCurbGrassKeys(ctx, beat, clip, p, t) {
    // 1. Top-down wet dark front-yard lawn & earth base
    const turf = ctx.createRadialGradient(465, 735, 60, 480, 820, 1180);
    turf.addColorStop(0, '#133126');
    turf.addColorStop(0.55, '#091b16');
    turf.addColorStop(1, '#040a08');
    ctx.fillStyle = turf;
    ctx.fillRect(0, 0, W, H);

    // Subtle warm headlight spill from upper-left curb
    const spill = ctx.createRadialGradient(140, 260, 20, 140, 260, 620);
    spill.addColorStop(0, 'rgba(253,224,71,0.16)');
    spill.addColorStop(1, 'rgba(253,224,71,0)');
    ctx.fillStyle = spill; ctx.fillRect(0, 0, W, H);

    // Background swaying inked grass blades (100 blades)
    const drawBlades = (startIdx, count, thick) => {
      ctx.save();
      ctx.lineCap = 'round';
      for (let i = startIdx; i < startIdx + count; i++) {
        const bx = hash(i * 19.3 + 0.5) * W;
        const by = hash(i * 11.7 + 0.8) * H;
        const len = 46 + hash(i * 7.3) * 74;
        const ang = (hash(i * 23.1) - 0.5) * 1.9 + Math.sin(t * 2.4 + i) * 0.08;
        ctx.strokeStyle = i % 3 === 0 ? '#1b4f3d' : (i % 2 === 0 ? '#103428' : '#0a221a');
        ctx.lineWidth = thick ? 5.2 + hash(i * 3.9) * 3 : 3.2 + hash(i * 2.1) * 2.5;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.quadraticCurveTo(bx + Math.sin(ang) * len * 0.55, by - Math.cos(ang) * len * 0.55, bx + Math.sin(ang) * len, by - Math.cos(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    };
    drawBlades(0, 100, false);
    drawRainRipples(ctx, t, 360, 1280, 18);

    // 2. 3-Phase Key-Drop Physics synced strictly to sfx_cr_b12_keys_grass at p = 0.44!
    let kx = 468, ky = 735, ksc = 1.0, krot = 0.35;
    let handX = 560, handY = 580, handAlpha = 1, openAmt = 0;

    if (p < 0.28) {
      // Phase 1: Trembling hand gripping brass keyring
      const vib = Math.sin(t * 50) * 6.5;
      handX = 510 + vib;
      handY = 574 + Math.cos(t * 42) * 3.5;
      kx = handX - 42;
      ky = handY + 52;
      krot = 0.22 + Math.sin(t * 36) * 0.14;
      ksc = 1.24;
    } else if (p < 0.44) {
      // Phase 2: Fingers slip open -> keys tumble downward while hand recoils!
      const u = (p - 0.28) / 0.16;
      const e = u * u;
      openAmt = easeOutCubic(u);
      handX = lerp(510, 680, easeOutCubic(u));
      handY = lerp(574, 490, easeOutCubic(u));
      handAlpha = 1 - u * 0.35;
      kx = lerp(468, 468, u);
      ky = lerp(626, 735, e);
      krot = lerp(0.22, 1.95, u);
      ksc = lerp(1.24, 0.98, e);
    } else {
      // Phase 3: Touchdown bounce + settle into wet turf!
      const post = clamp((p - 0.44) / 0.12, 0, 1);
      const bounce = post < 1 ? Math.sin(post * Math.PI) * (1 - post) * 24 : 0;
      handX = 680 + (p - 0.44) * 380;
      handY = 490 - (p - 0.44) * 220;
      handAlpha = clamp(1 - (p - 0.44) / 0.20, 0, 1);
      kx = 468;
      ky = 735 - bounce;
      krot = 0.55;
      ksc = 0.96;
    }

    // Contact shadow shrinking and sharpening as keys hit turf
    const shScale = p < 0.44 ? lerp(0.6, 1.0, clamp(p / 0.44, 0, 1)) : 1.0;
    ctx.fillStyle = `rgba(0,0,0,${(p < 0.44 ? 0.38 : 0.68).toFixed(2)})`;
    ctx.beginPath(); ctx.ellipse(474, 756, 76 * shScale, 32 * shScale, 0.12, 0, Math.PI * 2); ctx.fill();

    // Motion-blur echo ring during fall
    if (p >= 0.28 && p < 0.44) {
      ctx.save(); ctx.globalAlpha = 0.26;
      drawBrassKeysCluster(ctx, kx, ky - 26, ksc * 1.04, krot - 0.42, 0);
      ctx.restore();
    }

    const glint = p >= 0.44 ? Math.max(0, Math.sin(t * 6.5) * 0.48) : 0.14;
    drawBrassKeysCluster(ctx, kx, ky, ksc * 1.08, krot, glint);

    // Radial water-droplet splash burst at touchdown (p=0.44..0.72)!
    if (p >= 0.44 && p <= 0.72) {
      const su = (p - 0.44) / 0.28;
      ctx.save();
      for (let i = 0; i < 14; i++) {
        const ang = (i / 14) * Math.PI * 2;
        const dist = 28 + su * 105;
        ctx.fillStyle = `rgba(224,242,254,${((1 - su) * 0.82).toFixed(3)})`;
        ctx.beginPath(); ctx.ellipse(468 + Math.cos(ang) * dist, 735 + Math.sin(ang) * dist * 0.75, 5, 3, ang, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    // Foreground overlapping grass blades nestling settled keys!
    drawBlades(100, 44, true);

    // Trembling sleeve cuff & anatomical hand
    if (handAlpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = handAlpha;
      ctx.translate(handX, handY);
      ctx.rotate(-0.35 + openAmt * 0.28);
      // Rain jacket cuff extending out right/up
      ctx.fillStyle = '#152036'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.roundRect(44, -46, 360, 96, 22); ctx.fill(); ctx.stroke();
      // Palm
      ctx.fillStyle = '#c8987d'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.roundRect(-24, -42, 86, 84, 24); ctx.fill(); ctx.stroke();
      // 4 fingers opening as keys slip!
      for (let i = 0; i < 4; i++) {
        const fang = openAmt * (0.45 + i * 0.14);
        ctx.save();
        ctx.translate(-16, -28 + i * 19);
        ctx.rotate(fang);
        ctx.beginPath(); ctx.roundRect(-52, -9, 58, 17, 8); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }

    drawRainStreaks(ctx, t, 88, 0.22, -20);
    drawVignette(ctx, 0.46, false);
  }

  // ============================================================================
  // SCENE 6: curbride_house_window (#14)
  // Two-story house lit 2nd-floor bedroom phone silhouette -> SNAP TO PITCH BLACK at p = 0.72!
  // ============================================================================
  function drawCurbHouseWindow(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const snapAt = props.snapAt ?? 0.72;
    const isDark = p >= snapAt;

    drawMidnightRainSky(ctx, t, { horizonY: 520, streetlamp: false, crimson: isDark });

    // Full-bleed two-story clapboard siding wall behind hero window
    const wallG = ctx.createLinearGradient(0, 260, 0, H);
    if (isDark) {
      wallG.addColorStop(0, '#090b12'); wallG.addColorStop(0.5, '#0f0a10'); wallG.addColorStop(1, '#050408');
    } else {
      wallG.addColorStop(0, '#1e2b3e'); wallG.addColorStop(0.45, '#192232'); wallG.addColorStop(1, '#0b101b');
    }
    ctx.fillStyle = wallG; ctx.fillRect(0, 260, W, H - 260);

    // Pitched roof eave across top edge
    ctx.fillStyle = '#070a12'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(0, 326); ctx.lineTo(W * 0.45, 224); ctx.lineTo(W, 336); ctx.lineTo(W, 368); ctx.lineTo(0, 368); ctx.closePath(); ctx.fill(); ctx.stroke();

    // Horizontal wet clapboard siding planks
    ctx.strokeStyle = 'rgba(0,0,0,0.48)'; ctx.lineWidth = 3;
    for (let sy = 382; sy < H; sy += 34) {
      ctx.beginPath(); ctx.moveTo(0, sy); ctx.lineTo(W, sy); ctx.stroke();
    }

    // Dark downstairs porch roof & shuttered ground windows at bottom (consistent with #01 & #16!)
    ctx.fillStyle = '#090d16'; ctx.fillRect(0, 996, W, 38); ctx.strokeRect(0, 996, W, 38);
    ctx.fillStyle = '#05080f';
    ctx.fillRect(140, 1086, 198, 220); ctx.strokeRect(140, 1086, 198, 220);
    ctx.fillRect(580, 1086, 198, 220); ctx.strokeRect(580, 1086, 198, 220);

    // Hero 2nd-floor shuttered bedroom window strictly inside safe zone (x: 295..645, y: 458..838)!
    const wx = 295, wy = 458, ww = 350, wh = 380;

    // Exterior golden wall bounce & lit golden rain streaks BEFORE snap!
    if (!isDark) {
      const wg = ctx.createRadialGradient(wx + ww / 2, wy + wh / 2, 40, wx + ww / 2, wy + wh / 2, 560);
      wg.addColorStop(0, 'rgba(253,224,71,0.56)');
      wg.addColorStop(0.55, 'rgba(202,138,4,0.20)');
      wg.addColorStop(1, 'rgba(202,138,4,0)');
      ctx.fillStyle = wg; ctx.fillRect(0, 260, W, 940);
      ctx.strokeStyle = 'rgba(254,249,195,0.28)'; ctx.lineWidth = 2.4;
      for (let i = 0; i < 24; i++) {
        const rx = wx - 80 + hash(i * 19.3) * (ww + 160);
        const ry = wy - 40 + ((t * 920 + hash(i * 11.7) * (wh + 220)) % (wh + 220));
        ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 12, ry + 42); ctx.stroke();
      }
    }

    // Wooden louvered shutters flanking window
    ctx.fillStyle = isDark ? '#0b0a10' : '#121b2b'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.fillRect(wx - 74, wy, 68, wh); ctx.strokeRect(wx - 74, wy, 68, wh);
    ctx.fillRect(wx + ww + 6, wy, 68, wh); ctx.strokeRect(wx + ww + 6, wy, 68, wh);
    for (let ly = wy + 18; ly < wy + wh - 16; ly += 22) {
      ctx.fillStyle = 'rgba(0,0,0,0.42)';
      ctx.fillRect(wx - 62, ly, 44, 7);
      ctx.fillRect(wx + ww + 18, ly, 44, 7);
    }

    // Window pane interior
    ctx.save();
    ctx.beginPath(); ctx.rect(wx, wy, ww, wh); ctx.clip();

    if (!isDark) {
      const ig = ctx.createLinearGradient(wx, wy, wx, wy + wh);
      ig.addColorStop(0, '#fef08a');
      ig.addColorStop(0.6, '#facc15');
      ig.addColorStop(1, '#a16207');
      ctx.fillStyle = ig;
      ctx.fillRect(wx, wy, ww, wh);

      // Curtain edges
      ctx.fillStyle = 'rgba(120,53,15,0.42)';
      ctx.fillRect(wx, wy, 48, wh);
      ctx.fillRect(wx + ww - 48, wy, 48, wh);

      // Dark human silhouette holding glowing phone to ear (p<0.60), then dropping arm toward wall switch!
      const dropU = clamp((p - 0.60) / 0.12, 0, 1);
      const bodyX = wx + ww * 0.5 + dropU * 26;
      const bodyY = wy + 148;
      ctx.fillStyle = '#09070a';
      // Head tilted slightly down watching you in the yard!
      ctx.beginPath(); ctx.arc(bodyX, bodyY, 44, 0, Math.PI * 2); ctx.fill();
      // Shoulders / torso
      ctx.beginPath();
      ctx.moveTo(bodyX - 96, wy + wh + 20);
      ctx.lineTo(bodyX - 78, bodyY + 62);
      ctx.quadraticCurveTo(bodyX, bodyY + 34, bodyX + 78, bodyY + 62);
      ctx.lineTo(bodyX + 96, wy + wh + 20);
      ctx.closePath(); ctx.fill();

      // Arm raising glowing smartphone to ear (lowers as light switches off!)
      ctx.strokeStyle = '#09070a'; ctx.lineWidth = 34; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(bodyX - 64, bodyY + 90);
      ctx.lineTo(lerp(bodyX - 46, bodyX - 104, dropU), lerp(bodyY + 8, bodyY + 120, dropU));
      ctx.stroke();

      // Tiny glowing cyan phone rectangle against ear!
      const phX = lerp(bodyX - 46, bodyX - 112, dropU);
      const phY = lerp(bodyY + 4, bodyY + 114, dropU);
      ctx.fillStyle = '#7dd3fc';
      ctx.shadowColor = '#38bdf8'; ctx.shadowBlur = 14;
      ctx.fillRect(phX - 7, phY - 14, 14, 24);
      ctx.shadowBlur = 0;
    } else {
      // INSTANT PITCH-BLACK SNAP!
      const dg = ctx.createLinearGradient(wx, wy, wx + ww, wy + wh);
      dg.addColorStop(0, '#04060d'); dg.addColorStop(0.5, '#0b0a14'); dg.addColorStop(1, '#020308');
      ctx.fillStyle = dg; ctx.fillRect(wx, wy, ww, wh);
      // Faint diagonal glass sheen
      ctx.fillStyle = 'rgba(186,230,253,0.06)';
      ctx.beginPath(); ctx.moveTo(wx + 30, wy); ctx.lineTo(wx + 120, wy); ctx.lineTo(wx, wy + 180); ctx.closePath(); ctx.fill();
    }

    // Window mullions & frame sash
    ctx.strokeStyle = INK; ctx.lineWidth = 10;
    ctx.strokeRect(wx, wy, ww, wh);
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh);
    ctx.moveTo(wx, wy + wh * 0.48); ctx.lineTo(wx + ww, wy + wh * 0.48);
    ctx.stroke();
    ctx.restore();

    // Window sill
    ctx.fillStyle = isDark ? '#14111a' : '#263347';
    ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.fillRect(wx - 22, wy + wh, ww + 44, 26); ctx.strokeRect(wx - 22, wy + wh, ww + 44, 26);

    // Subtle sharp flash border at exact snap frame
    if (isDark && p < snapAt + 0.06) {
      ctx.fillStyle = `rgba(239,68,68,${((1 - (p - snapAt) / 0.06) * 0.28).toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
    }

    drawRainStreaks(ctx, t, 118, 0.32, -24);
    drawVignette(ctx, isDark ? 0.62 : 0.42, isDark);
  }

  // ============================================================================
  // SCENE 7: curbride_dilemma_backdrop (#17)
  // Pure 2D split vector backdrop pixel-locked to exact card gutter SPLIT_X = 468!
  // ============================================================================
  function drawCurbDilemmaBackdrop(ctx, beat, clip, p, t) {
    const SPLIT_X = 468;

    // LEFT HALF (0..468): Storm-blue graphic-novel open sedan & glowing headlights
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, SPLIT_X, H); ctx.clip();
    const lg = ctx.createLinearGradient(0, 0, SPLIT_X, H);
    lg.addColorStop(0, '#071529'); lg.addColorStop(0.55, '#0d2642'); lg.addColorStop(1, '#040a14');
    ctx.fillStyle = lg; ctx.fillRect(0, 0, SPLIT_X, H);
    drawVectorSedan3Q(ctx, 210, 790, 0.72, t, { idle: true, headlights: true, doorOpen: 0.94, showDevon: true, look: getStalkerLook() });
    const cg = ctx.createRadialGradient(259, 732, 20, 259, 732, 380);
    cg.addColorStop(0, 'rgba(56,189,248,0.34)'); cg.addColorStop(1, 'rgba(6,18,38,0.68)');
    ctx.fillStyle = cg; ctx.fillRect(0, 0, SPLIT_X, H);
    ctx.restore();

    // RIGHT HALF (468..1080): Deep crimson graphic-novel dark two-story house
    ctx.save();
    ctx.beginPath(); ctx.rect(SPLIT_X, 0, W - SPLIT_X, H); ctx.clip();
    const rg = ctx.createLinearGradient(SPLIT_X, 0, W, H);
    rg.addColorStop(0, '#1e070d'); rg.addColorStop(0.55, '#2b0912'); rg.addColorStop(1, '#0d0306');
    ctx.fillStyle = rg; ctx.fillRect(SPLIT_X, 0, W - SPLIT_X, H);
    drawClapboardHouse(ctx, 730, 700, 0.88, { windowMode: 'dark_snap', darkWash: 0.25 });
    const wg = ctx.createRadialGradient(677, 732, 20, 677, 732, 420);
    wg.addColorStop(0, 'rgba(239,68,68,0.30)'); wg.addColorStop(1, 'rgba(20,4,8,0.72)');
    ctx.fillStyle = wg; ctx.fillRect(SPLIT_X, 0, W - SPLIT_X, H);
    ctx.restore();

    drawRainStreaks(ctx, t, 88, 0.22, -16);
    drawRainRipples(ctx, t, 1280, 1840, 16);

    // Soft glowing center hairline strictly inside card gutter (SPLIT_X = 468)!
    const lineG = ctx.createLinearGradient(0, 260, 0, 1180);
    lineG.addColorStop(0, 'rgba(226,232,240,0)');
    lineG.addColorStop(0.22, 'rgba(226,232,240,0.42)');
    lineG.addColorStop(0.78, 'rgba(226,232,240,0.42)');
    lineG.addColorStop(1, 'rgba(226,232,240,0)');
    ctx.strokeStyle = lineG;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(SPLIT_X, 260); ctx.lineTo(SPLIT_X, 1180); ctx.stroke();

    drawVignette(ctx, 0.44, false);
  }

  const SCENE_MAP = {
    curbride_driveway_car: drawCurbDrivewayCar,
    curbride_phone_text: drawCurbPhoneText,
    curbride_driver_seat: drawCurbDriverSeat,
    curbride_windshield_macro: drawCurbWindshieldMacro,
    curbride_grass_keys: drawCurbGrassKeys,
    curbride_house_window: drawCurbHouseWindow,
    curbride_dilemma_backdrop: drawCurbDilemmaBackdrop,
  };

  function drawCurbRideScene(ctx, scene, beat, clip, p, t) {
    const fn = SCENE_MAP[scene];
    if (!fn) return false;
    fn(ctx, beat, clip, p, t);
    return true;
  }

  global.HorrorCurbRideScenes = { drawCurbRideScene };
})(window);
