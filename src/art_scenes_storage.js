// ============================================================================
// BEHIND THE LATCH — LOCKER BAY 14 Bespoke 2D Flat-Vector Storage Scenes
// 6 claustrophobic industrial self-storage scenes (1080x1920, focal y:260..1020)
// ============================================================================
(function (global) {
  'use strict';

  const W = 1080;
  const H = 1920;

  const STORAGE_SCENES = [
    'storage_corridor_lights',
    'storage_keypad_phone',
    'storage_inside_unit',
    'storage_airtag_box',
    'storage_roller_gap',
    'storage_padlock_breach'
  ];

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function lerp(a, b, p) { return a + (b - a) * p; }
  function easeOutCubic(p) { return 1 - Math.pow(1 - clamp(p, 0, 1), 3); }

  function flickerVal(t, enabled) {
    if (!enabled) return 1.0;
    const w = Math.sin(t * 27) * Math.sin(t * 8.1) * Math.cos(t * 43);
    return w > 0.60 ? 0.36 : (w > 0.44 ? 0.74 : 1.0);
  }

  function drawDustMotes(ctx, t, count, minY, maxY, tint) {
    ctx.save();
    for (let i = 0; i < count; i++) {
      const seed = i * 83.17;
      const x = ((Math.sin(seed) * 43758.54 % 1 + 1) % 1) * W + Math.sin(t * 0.9 + i) * 22;
      const y = minY + (((Math.cos(seed) * 29311.17 % 1 + 1) % 1) * (maxY - minY)) + Math.cos(t * 0.65 + i) * 14;
      const r = 1.6 + (i % 4) * 1.1;
      ctx.fillStyle = tint || 'rgba(253,230,138,0.28)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function getAuditorOrFallback(beat, clip) {
    const chars = (clip && clip.characters) || [];
    const found = chars.find(c => (beat.cast || []).includes(c.id))
      || chars.find(c => c.role === 'antagonist');
    if (found) return found;
    return {
      id: 'auditor_fallback',
      role: 'antagonist',
      appearance: {
        skinTone: '#9fa6a8',
        outfitColor: '#1e293b',
        outfitType: 'trenchcoat',
        hairStyle: 'short',
        hairColor: '#181a1f',
        expression: 'grin',
        bloodshot: true,
        eyeBags: true,
        irisHex: '#8EB4B2'
      }
    };
  }

  // Subtle horizontal corrugated steel roller-shutter ribs helper
  function drawCorrugatedPanel(ctx, x, y, w, h, baseHex, darkHex, ribSpacing) {
    const step = ribSpacing || 26;
    ctx.fillStyle = baseHex;
    ctx.fillRect(x, y, w, h);
    for (let ry = y; ry < y + h; ry += step) {
      ctx.fillStyle = darkHex;
      ctx.fillRect(x, ry, w, Math.max(4, step * 0.36));
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fillRect(x, ry + Math.max(4, step * 0.36), w, 2.5);
    }
  }

  // ---- SCENE 1: storage_corridor_lights ----
  // 1-point perspective industrial self-storage corridor; motion lights clicking off bay-by-bay
  function drawStorageCorridorLights(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const flick = flickerVal(t, props.flickerLight !== false);
    const lightsOff = clamp(Math.round(props.lightsOffCount ?? Math.floor(p * 4)), 0, 6);
    const targetBay = String(props.bayNumber || '14');

    // Deep pitch steel corridor base
    ctx.fillStyle = '#05070c';
    ctx.fillRect(0, 0, W, H);

    // Vanishing point positioned cleanly in upper-middle focal sweet spot (y: 260..1020)
    const vx = 540;
    const vy = 640;

    // Far end bulkhead wall (small centered rectangle around vanishing point)
    const farW = 152, farH = 210;
    const farX = vx - farW / 2;
    const farY = vy - farH * 0.56;
    ctx.fillStyle = lightsOff >= 5 ? '#06080f' : '#121a28';
    ctx.fillRect(farX, farY, farW, farH);
    // Faint glowing green fire-exit sign at far end
    ctx.fillStyle = lightsOff >= 6 ? 'rgba(34,197,94,0.35)' : 'rgba(34,197,94,0.85)';
    ctx.fillRect(vx - 26, farY + 14, 52, 16);

    // Perspective ceiling trapezoid
    const ceilGrad = ctx.createLinearGradient(0, 0, 0, farY);
    ceilGrad.addColorStop(0, lightsOff >= 6 ? '#070a10' : '#182130');
    ceilGrad.addColorStop(1, '#060911');
    ctx.fillStyle = ceilGrad;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(W, 0);
    ctx.lineTo(farX + farW, farY); ctx.lineTo(farX, farY);
    ctx.closePath();
    ctx.fill();

    // Perspective concrete floor trapezoid
    const floorGrad = ctx.createLinearGradient(0, farY + farH, 0, H);
    floorGrad.addColorStop(0, lightsOff >= 4 ? '#07090f' : '#1b222e');
    floorGrad.addColorStop(0.45, lightsOff >= 6 ? '#080b12' : '#252c38');
    floorGrad.addColorStop(1, '#0b0e14');
    ctx.fillStyle = floorGrad;
    ctx.beginPath();
    ctx.moveTo(farX, farY + farH); ctx.lineTo(farX + farW, farY + farH);
    ctx.lineTo(W, H); ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    // Central concrete floor expansion seam + warning yellow aisle stripes
    ctx.strokeStyle = 'rgba(2,6,14,0.55)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(vx, farY + farH); ctx.lineTo(vx, H);
    ctx.stroke();

    ctx.strokeStyle = lightsOff >= 6 ? 'rgba(234,179,8,0.14)' : 'rgba(234,179,8,0.36)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(farX + 16, farY + farH); ctx.lineTo(135, H);
    ctx.moveTo(farX + farW - 16, farY + farH); ctx.lineTo(W - 135, H);
    ctx.stroke();

    // Perspective left & right corrugated roller-shutter bays (5 bays receding: 10..14!)
    const bayNumsLeft = ['10', '11', '12', '13', '14'];
    const bayNumsRight = ['09', '11B', '12B', '13B', '15'];
    // Depth fractions from far (0) to near (1)
    const depths = [0.0, 0.14, 0.30, 0.50, 0.74, 1.0];

    for (let side of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        const d0 = depths[i];
        const d1 = depths[i + 1];
        // Interpolate perspective corners
        const x0 = side < 0 ? lerp(farX, 0, d0) : lerp(farX + farW, W, d0);
        const x1 = side < 0 ? lerp(farX, 0, d1) : lerp(farX + farW, W, d1);
        const topY0 = lerp(farY, 80, d0);
        const topY1 = lerp(farY, 80, d1);
        const botY0 = lerp(farY + farH, 1680, d0);
        const botY1 = lerp(farY + farH, 1680, d1);

        // Is the ceiling light over this bay turned off? (back lights click off first: i=0..4)
        const isDarkBay = i < lightsOff;
        const lum = isDarkBay ? 0.24 : (0.52 + d1 * 0.48) * flick;
        const bayLabel = side < 0 ? bayNumsLeft[i] : bayNumsRight[i];
        const isTarget = bayLabel === targetBay;

        // Industrial steel frame partition
        ctx.fillStyle = isDarkBay ? '#090d16' : (isTarget ? '#1c2b3a' : '#16212e');
        ctx.beginPath();
        ctx.moveTo(x0, topY0); ctx.lineTo(x1, topY1);
        ctx.lineTo(x1, botY1); ctx.lineTo(x0, botY0);
        ctx.closePath();
        ctx.fill();

        // Recessed corrugated roller-shutter door inside bay frame
        const padT = 0.14, padB = 0.03, padS = 0.10;
        const sx0 = lerp(x0, x1, padS);
        const sx1 = lerp(x0, x1, 1 - padS);
        const st0 = lerp(topY0, botY0, padT);
        const st1 = lerp(topY1, botY1, padT);
        const sb0 = lerp(topY0, botY0, 1 - padB);
        const sb1 = lerp(topY1, botY1, 1 - padB);

        // Shutter base paint (industrial burnt orange/rust for Bay 14, cold steel blue-grey for others)
        const rBase = isTarget ? Math.round(186 * lum) : Math.round(52 * lum);
        const gBase = isTarget ? Math.round(92 * lum) : Math.round(84 * lum);
        const bBase = isTarget ? Math.round(36 * lum) : Math.round(108 * lum);
        ctx.fillStyle = `rgb(${rBase},${gBase},${bBase})`;
        ctx.beginPath();
        ctx.moveTo(sx0, st0); ctx.lineTo(sx1, st1);
        ctx.lineTo(sx1, sb1); ctx.lineTo(sx0, sb0);
        ctx.closePath();
        ctx.fill();

        // Horizontal perspective corrugation rib lines
        ctx.strokeStyle = `rgba(4,7,14,${isDarkBay ? 0.72 : 0.48})`;
        ctx.lineWidth = Math.max(1.5, d1 * 4);
        const ribCount = 9;
        for (let r = 1; r < ribCount; r++) {
          const rf = r / ribCount;
          ctx.beginPath();
          ctx.moveTo(sx0, lerp(st0, sb0, rf));
          ctx.lineTo(sx1, lerp(st1, sb1, rf));
          ctx.stroke();
        }

        // Steel pillar divider seam
        ctx.strokeStyle = '#05070c';
        ctx.lineWidth = Math.max(2, d1 * 7);
        ctx.beginPath();
        ctx.moveTo(x1, topY1); ctx.lineTo(x1, botY1);
        ctx.stroke();

        // Stenciled bay number plaque above shutter
        const midX = (sx0 + sx1) * 0.5;
        const midTopY = (topY0 + topY1) * 0.5;
        const midStY = (st0 + st1) * 0.5;
        const lblY = (midTopY + midStY) * 0.52;
        const fontSize = Math.round(14 + d1 * 28);
        ctx.save();
        ctx.fillStyle = isTarget
          ? (isDarkBay ? 'rgba(250,204,21,0.55)' : '#facc15')
          : (isDarkBay ? 'rgba(148,163,184,0.30)' : 'rgba(226,232,240,0.82)');
        ctx.font = `900 ${fontSize}px "Montserrat", "Arial Black", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(bayLabel, midX, lblY);
        ctx.restore();
      }
    }

    // 6 Sequential Overhead Ceiling Fluorescent Tubes (i=0 farthest -> i=5 nearest!)
    for (let i = 0; i < 6; i++) {
      const df = i / 5.2;
      const ly = lerp(farY - 12, 135, df * df * 0.7 + df * 0.3);
      const lw = lerp(46, 360, df);
      const lh = lerp(6, 20, df);
      const isOff = i < lightsOff;

      // Fixture housing
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(vx - lw / 2 - 8, ly - lh / 2 - 4, lw + 16, lh + 8);

      if (!isOff) {
        const tubeFlick = i === lightsOff ? flick : 1.0;
        // Cold fluorescent / sodium-tinted ceiling glow cone
        const coneR = lerp(120, 620, df);
        const glow = ctx.createRadialGradient(vx, ly, lw * 0.12, vx, ly + coneR * 0.48, coneR);
        glow.addColorStop(0, `rgba(224,242,254,${0.42 * tubeFlick})`);
        glow.addColorStop(0.45, `rgba(253,224,71,${0.12 * tubeFlick})`);
        glow.addColorStop(1, 'rgba(5,7,12,0)');
        ctx.fillStyle = glow;
        ctx.fillRect(vx - coneR, ly - 40, coneR * 2, coneR * 1.4);

        // Bright glowing tube core
        ctx.fillStyle = `rgba(240,249,255,${0.95 * tubeFlick})`;
        ctx.fillRect(vx - lw / 2, ly - lh / 2, lw, lh);
      } else {
        // Dead grey glass tube
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(vx - lw / 2, ly - lh / 2, lw, lh);
      }
    }

    // Optional looming distant/mid-corridor Facility Auditor silhouette!
    if (props.silhouetteNear !== false && (props.silhouetteNear || lightsOff >= 2)) {
      const nearFactor = props.silhouetteNear ? lerp(0.72, 0.96, easeOutCubic(p)) : lerp(0.32, 0.44, p);
      const silScale = lerp(0.38, 1.05, nearFactor);
      const feetY = lerp(farY + farH + 35, 1020, nearFactor);
      const swayX = Math.sin(t * 2.1) * 4 * silScale;
      const sx = vx + swayX;

      ctx.save();
      ctx.translate(sx, feetY);
      ctx.scale(silScale, silScale);

      // Long cast shadow stretching down corridor toward camera
      const castG = ctx.createLinearGradient(0, 0, 0, 260);
      castG.addColorStop(0, 'rgba(2,4,8,0.86)');
      castG.addColorStop(1, 'rgba(2,4,8,0)');
      ctx.fillStyle = castG;
      ctx.beginPath();
      ctx.moveTo(-48, 0); ctx.lineTo(48, 0);
      ctx.lineTo(135, 250); ctx.lineTo(-135, 250);
      ctx.closePath();
      ctx.fill();

      // Legs & boots
      ctx.fillStyle = '#070a11';
      ctx.fillRect(-34, -155, 24, 155);
      ctx.fillRect(10, -155, 24, 155);

      // Long dark trench/facility coat torso
      ctx.fillStyle = '#0a0e17';
      ctx.beginPath();
      ctx.moveTo(-58, -135);
      ctx.lineTo(-68, -285);
      ctx.quadraticCurveTo(0, -312, 68, -285);
      ctx.lineTo(58, -135);
      ctx.closePath();
      ctx.fill();

      // Subtle overhead rim highlight on shoulders
      ctx.strokeStyle = 'rgba(186,230,253,0.28)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-66, -282); ctx.quadraticCurveTo(0, -310, 66, -282);
      ctx.stroke();

      // Pale gaunt head silhouette + pinpoint eerie icy-cyan glint eyes
      ctx.fillStyle = '#0d121c';
      ctx.beginPath();
      ctx.ellipse(0, -342, 32, 42, 0, 0, Math.PI * 2);
      ctx.fill();
      if (props.silhouetteNear) {
        ctx.fillStyle = '#8EB4B2';
        ctx.beginPath();
        ctx.arc(-11, -344, 3.2, 0, Math.PI * 2);
        ctx.arc(11, -344, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Heavy steel bolt-cutters hanging low in right hand (crimson handles!)
      ctx.save();
      ctx.translate(64, -172);
      ctx.rotate(0.14);
      ctx.strokeStyle = '#991b1b';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(-4, 0); ctx.lineTo(-10, 68);
      ctx.moveTo(6, 0); ctx.lineTo(14, 68);
      ctx.stroke();
      ctx.fillStyle = '#64748b';
      ctx.beginPath();
      ctx.moveTo(-12, 66); ctx.lineTo(16, 66); ctx.lineTo(4, 102); ctx.closePath();
      ctx.fill();
      ctx.restore();

      // SILENT BREADCRUMB: Bright yellow lanyard dangling out of left coat pocket!
      if (props.yellowLanyard) {
        const lanSway = Math.sin(t * 3.4) * 6;
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(-38, -210);
        ctx.quadraticCurveTo(-52 + lanSway, -162, -40 + lanSway, -126);
        ctx.stroke();
        // Tiny white gate-code card on end of lanyard
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(-50 + lanSway, -128, 20, 28);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(-48 + lanSway, -126, 16, 6);
      }

      ctx.restore();
    }

    drawDustMotes(ctx, t, 36, 180, 1020, 'rgba(224,242,254,0.22)');
  }

  // Word-boundary text wrapper for crisp smartphone UI (ZERO mid-word truncation!)
  function drawWrappedCenterText(ctx, text, cx, startY, maxW, lineH, maxLines) {
    const words = String(text || '').trim().split(/\s+/).filter(Boolean);
    if (!words.length) return startY;
    const limit = maxLines || 3;
    const lines = [];
    let current = '';

    for (let wi = 0; wi < words.length; wi++) {
      const word = words[wi];
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxW) {
        current = candidate;
      } else {
        if (current) {
          lines.push(current);
          current = word;
        } else {
          // Single token wider than maxW: shrink-fit on its own line rather than slicing mid-word
          lines.push(word);
          current = '';
        }
        if (lines.length >= limit - 1 && current) {
          // Collect remaining words into final line (shrink-drawn via maxWidth arg if needed)
          const rest = words.slice(wi).join(' ');
          lines.push(rest);
          current = '';
          break;
        }
      }
    }
    if (current && lines.length < limit) lines.push(current);

    ctx.textAlign = 'center';
    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], cx, startY + i * lineH, maxW);
    }
    return startY + lines.length * lineH;
  }

  // ---- SCENE 2: storage_keypad_phone ----
  // Sleek tall modern OLED smartphone (416x816, ~1:1.96) + realistic hand grip + auto-wrapped UI
  function drawStorageKeypadPhone(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const mode = props.phoneMode || 'gate_alert';

    // Pitch dark corrugated storage unit wall behind phone
    drawCorrugatedPanel(ctx, 0, 0, W, H, '#080c15', '#04060b', 44);

    // Subtle orange hallway light bleed along bottom edge
    const floorGlow = ctx.createLinearGradient(0, H - 360, 0, H);
    floorGlow.addColorStop(0, 'rgba(234,88,12,0)');
    floorGlow.addColorStop(1, 'rgba(234,88,12,0.16)');
    ctx.fillStyle = floorGlow;
    ctx.fillRect(0, H - 360, W, 360);

    // Light nervous handheld tremor + natural wrist tilt (-0.032 rad)
    const shakeX = Math.sin(t * 17) * 2.6 + Math.cos(t * 29) * 1.1;
    const shakeY = Math.cos(t * 15) * 2.4;
    const tilt = -0.032 + Math.sin(t * 2.2) * 0.004;

    // Sleek modern flagship proportions (pw=416, ph=816 -> y=215..1031, cleanly above y=1070 captions!)
    const pw = 416;
    const ph = 816;
    const cx = 540 + shakeX;
    const cy = 623 + shakeY;

    // Screen-cast ambient glow spilling onto dark corrugated unit wall behind phone
    const glowTint = mode === 'gate_alert'
      ? 'rgba(239,68,68,0.26)'
      : (mode === 'airtag_ping' ? 'rgba(56,189,248,0.28)' : 'rgba(148,163,184,0.20)');
    const rimTint = mode === 'gate_alert'
      ? 'rgba(248,113,113,0.48)'
      : (mode === 'airtag_ping' ? 'rgba(125,211,252,0.52)' : 'rgba(203,213,225,0.36)');
    const ambGlow = ctx.createRadialGradient(cx, cy, 90, cx, cy, 560);
    ambGlow.addColorStop(0, glowTint);
    ambGlow.addColorStop(0.55, 'rgba(15,23,42,0.12)');
    ambGlow.addColorStop(1, 'rgba(5,7,12,0)');
    ctx.fillStyle = ambGlow;
    ctx.fillRect(0, 60, W, 1200);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tilt);

    const px = -pw / 2;
    const py = -ph / 2;

    // 1. REALISTIC SILHOUETTED HAND & FOREARM (behind phone chassis)
    // Dark jacket sleeve & wrist rising naturally from bottom-left
    ctx.save();
    ctx.fillStyle = '#0d121c';
    ctx.strokeStyle = '#04060a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(px - 195, ph * 0.5 + 390);
    ctx.lineTo(px - 88, py + 470);
    ctx.quadraticCurveTo(px - 54, py + 415, px + 8, py + 440);
    ctx.lineTo(px + 95, ph * 0.5 + 390);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Palm & lower hand heel cupping the lower-left and bottom of phone
    ctx.fillStyle = '#252125';
    ctx.beginPath();
    ctx.moveTo(px - 58, py + 495);
    ctx.quadraticCurveTo(px - 72, py + 660, px - 12, py + ph + 32);
    ctx.quadraticCurveTo(px + 130, py + ph + 64, px + 245, py + ph + 16);
    ctx.quadraticCurveTo(px + 305, py + ph - 40, px + pw + 18, py + 530);
    ctx.lineTo(px + pw - 20, py + 420);
    ctx.lineTo(px - 20, py + 435);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 2. PHYSICAL HARDWARE SIDE BUTTONS (left silent + volume rockers, right power button)
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.roundRect(px - 6, py + 138, 8, 34, 3); // action switch
    ctx.roundRect(px - 6, py + 196, 8, 64, 3); // vol up
    ctx.roundRect(px - 6, py + 274, 8, 64, 3); // vol down
    ctx.roundRect(px + pw - 2, py + 220, 8, 92, 3); // right power button
    ctx.fill();

    // 3. SLEEK BRUSHED-TITANIUM OUTER CHASSIS + CHAMFERED METALLIC RIM
    // Soft contact drop shadow behind phone
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.78)';
    ctx.shadowBlur = 34;
    ctx.shadowOffsetY = 14;
    const chassisG = ctx.createLinearGradient(px, py, px + pw, py + ph);
    chassisG.addColorStop(0, '#475569');
    chassisG.addColorStop(0.28, '#1e293b');
    chassisG.addColorStop(0.68, '#0f172a');
    chassisG.addColorStop(1, '#334155');
    ctx.fillStyle = chassisG;
    ctx.beginPath();
    ctx.roundRect(px, py, pw, ph, 54);
    ctx.fill();
    ctx.restore();

    // Thin crisp chamfered metallic rim highlight
    ctx.strokeStyle = 'rgba(226,232,240,0.34)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(px + 2, py + 2, pw - 4, ph - 4, 52);
    ctx.stroke();

    // Ultra-thin dark OLED glass bezel inset (12px)
    const sx = px + 12, sy = py + 12, sw = pw - 24, sh = ph - 24;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(sx, sy, sw, sh, 44);
    ctx.fillStyle = '#070d18';
    ctx.fill();
    ctx.clip();

    // Subtle OLED dark-mode backdrop gradient
    const scrG = ctx.createLinearGradient(sx, sy, sx, sy + sh);
    scrG.addColorStop(0, '#0d1628');
    scrG.addColorStop(1, '#060a13');
    ctx.fillStyle = scrG;
    ctx.fillRect(sx, sy, sw, sh);

    // Sleek Dynamic Island pill + subtle sapphire camera lens glint
    ctx.fillStyle = '#020409';
    ctx.beginPath();
    ctx.roundRect(sx + sw / 2 - 56, sy + 14, 112, 26, 13);
    ctx.fill();
    ctx.fillStyle = 'rgba(56,189,248,0.28)';
    ctx.beginPath(); ctx.arc(sx + sw / 2 + 30, sy + 27, 4.5, 0, Math.PI * 2); ctx.fill();

    // Clean iOS Status Bar (2:47 left, 1-bar cellular + red low battery right)
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '800 19px "Montserrat", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('2:47', sx + 28, sy + 28);

    // 4-bar cellular signal (1 bar active, red in dial_999)
    for (let b = 0; b < 4; b++) {
      ctx.fillStyle = b === 0 ? (mode === 'dial_999' ? '#ef4444' : '#e2e8f0') : 'rgba(148,163,184,0.24)';
      ctx.fillRect(sx + sw - 102 + b * 8, sy + 32 - b * 3.5, 5, 6 + b * 3.5);
    }
    // Red low battery icon (8%) + terminal nub
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(sx + sw - 58, sy + 19, 32, 16, 4); ctx.stroke();
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(sx + sw - 25, sy + 24, 3, 6);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(sx + sw - 55, sy + 22, 7, 10);

    if (mode === 'gate_alert') {
      // SELF-STORE GATE APP header bar
      ctx.fillStyle = 'rgba(17,28,48,0.92)';
      ctx.fillRect(sx, sy + 54, sw, 58);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '800 15px monospace';
      ctx.textAlign = 'left';
      ctx.fillText('SELF-STORE GATE', sx + 20, sy + 84);

      // Blinking green UNIT OCCUPIED pill
      const dotPulse = Math.sin(t * 7) > -0.2 ? 1 : 0.3;
      ctx.fillStyle = 'rgba(20,83,45,0.52)';
      ctx.beginPath(); ctx.roundRect(sx + sw - 144, sy + 68, 126, 30, 15); ctx.fill();
      ctx.fillStyle = `rgba(34,197,94,${dotPulse})`;
      ctx.beginPath(); ctx.arc(sx + sw - 129, sy + 83, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#4ade80';
      ctx.font = '800 13px monospace';
      ctx.fillText('OCCUPIED', sx + sw - 117, sy + 84);

      // Pulsing Crimson Alert Banner Card (auto-wrapped, zero truncation!)
      const cardPulse = 0.86 + 0.14 * Math.sin(t * 9);
      const cardX = sx + 20, cardY = sy + 136, cardW = sw - 40, cardH = 268;
      ctx.fillStyle = `rgba(127,29,29,${0.62 * cardPulse})`;
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.roundRect(cardX, cardY, cardW, cardH, 22); ctx.fill(); ctx.stroke();

      // Warning triangle badge
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.moveTo(sx + sw / 2, cardY + 24);
      ctx.lineTo(sx + sw / 2 - 24, cardY + 66);
      ctx.lineTo(sx + sw / 2 + 24, cardY + 66);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 26px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', sx + sw / 2, cardY + 52);

      // Auto-wrapped Title & Subtitle (never truncated mid-word!)
      const title = (props.phoneTitle || 'GATE CODE #14 USED').toUpperCase();
      const sub = (props.phoneSub || '12s AGO — MAIN ENTRY').toUpperCase();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 26px "Montserrat", "Arial Black", sans-serif';
      const nextY = drawWrappedCenterText(ctx, title, sx + sw / 2, cardY + 108, cardW - 32, 34, 3);
      ctx.fillStyle = '#fca5a5';
      ctx.font = '800 19px monospace';
      drawWrappedCenterText(ctx, sub, sx + sw / 2, Math.max(nextY + 12, cardY + 186), cardW - 32, 26, 2);

      // Access History Log Card underneath
      const logY = cardY + cardH + 26;
      ctx.fillStyle = 'rgba(15,23,42,0.92)';
      ctx.strokeStyle = 'rgba(51,65,85,0.65)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(cardX, logY, cardW, 206, 18); ctx.fill(); ctx.stroke();
      ctx.textAlign = 'left';
      ctx.fillStyle = '#64748b';
      ctx.font = '800 14px monospace';
      ctx.fillText('RECENT KEYPAD LOG', cardX + 18, logY + 30);

      ctx.fillStyle = '#f87171';
      ctx.font = '800 16px monospace';
      ctx.fillText('• 02:47  CODE #14  MAIN GATE', cardX + 18, logY + 74, cardW - 36);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '700 16px monospace';
      ctx.fillText('• 02:41  CODE #14  BAY 14 IN', cardX + 18, logY + 114, cardW - 36);
      ctx.fillStyle = '#64748b';
      ctx.fillText('• ALERT: 2 ACTIVE SESSIONS', cardX + 18, logY + 154, cardW - 36);
      ctx.fillStyle = '#475569';
      ctx.font = '700 13px monospace';
      ctx.fillText('UNIT 14 · NIGHT SECURITY LIVE', cardX + 18, logY + 186, cardW - 36);
    } else if (mode === 'dial_999') {
      // Glowing 999 Emergency Dialpad + weak 1-bar signal warning
      const title = String(props.phoneTitle || '999').toUpperCase();
      const sub = String(props.phoneSub || 'EMERGENCY — WEAK SIGNAL').toUpperCase();

      ctx.fillStyle = '#ffffff';
      ctx.font = title.length <= 6
        ? '900 68px "Montserrat", sans-serif'
        : '900 34px "Montserrat", "Arial Black", sans-serif';
      const subY = drawWrappedCenterText(ctx, title, sx + sw / 2, sy + 124, sw - 48, 42, 2);

      ctx.fillStyle = '#ef4444';
      ctx.font = '800 17px monospace';
      drawWrappedCenterText(ctx, sub, sx + sw / 2, Math.max(subY + 18, sy + 178), sw - 48, 24, 2);

      // Sleek iOS 3x4 Circular Keypad with sub-letters
      const keys = [
        ['1', ''], ['2', 'ABC'], ['3', 'DEF'],
        ['4', 'GHI'], ['5', 'JKL'], ['6', 'MNO'],
        ['7', 'PQRS'], ['8', 'TUV'], ['9', 'WXYZ'],
        ['*', ''], ['0', '+'], ['#', '']
      ];
      const startKX = sx + sw / 2 - 102;
      const startKY = sy + 266;
      const dx = 102, dy = 92;
      for (let k = 0; k < keys.length; k++) {
        const col = k % 3, row = Math.floor(k / 3);
        const kx = startKX + col * dx;
        const ky = startKY + row * dy;
        const isNine = keys[k][0] === '9';
        ctx.fillStyle = isNine ? 'rgba(239,68,68,0.28)' : 'rgba(30,41,59,0.88)';
        ctx.strokeStyle = isNine ? '#ef4444' : 'rgba(148,163,184,0.24)';
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(kx, ky, 36, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        ctx.textAlign = 'center';
        ctx.fillStyle = '#f8fafc';
        ctx.font = '700 32px "Montserrat", sans-serif';
        ctx.fillText(keys[k][0], kx, keys[k][1] ? ky - 5 : ky + 2);
        if (keys[k][1]) {
          ctx.fillStyle = '#94a3b8';
          ctx.font = '700 10px monospace';
          ctx.fillText(keys[k][1], kx, ky + 18);
        }
      }

      // Pulsing gold tap ripple on 9 key
      const tapR = 24 + ((t * 1.8) % 1) * 38;
      const tapA = 1 - ((t * 1.8) % 1);
      ctx.strokeStyle = `rgba(250,204,21,${tapA * 0.85})`;
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(startKX + 2 * dx, startKY + 2 * dy, tapR, 0, Math.PI * 2); ctx.stroke();

      // Vibrant green Call button
      const callY = sy + sh - 102;
      ctx.fillStyle = '#16a34a';
      ctx.beginPath(); ctx.roundRect(sx + sw / 2 - 86, callY - 28, 172, 56, 28); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 22px "Montserrat", sans-serif';
      ctx.fillText('CALL 999', sx + sw / 2, callY + 1);
    } else {
      // 'airtag_ping' — Sleek Find My tracker alert + pulsing concentric sound arcs
      const title = String(props.phoneTitle || '"CALLUM\'S KEYS"').toUpperCase();
      const sub = String(props.phoneSub || 'PLAYING SOUND').toUpperCase();

      const cardX = sx + 22, cardY = sy + 96, cardW = sw - 44, cardH = 584;
      ctx.fillStyle = 'rgba(17,28,46,0.92)';
      ctx.strokeStyle = 'rgba(56,189,248,0.45)';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.roundRect(cardX, cardY, cardW, cardH, 30); ctx.fill(); ctx.stroke();

      // Header tag
      ctx.textAlign = 'center';
      ctx.fillStyle = '#38bdf8';
      ctx.font = '800 15px monospace';
      ctx.fillText('FIND MY · TRACKER ALERT', sx + sw / 2, cardY + 38);

      // Concentric glowing cyan sound arcs radiating from white AirTag disc
      const discX = sx + sw / 2;
      const discY = cardY + 185;
      for (let w = 0; w < 3; w++) {
        const phWave = ((t * 1.65 + w * 0.33) % 1);
        const rad = 46 + phWave * 102;
        ctx.strokeStyle = `rgba(56,189,248,${(1 - phWave) * 0.85})`;
        ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.arc(discX, discY, rad, 0, Math.PI * 2); ctx.stroke();
      }

      // Glossy silver-white AirTag disc
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath(); ctx.arc(discX, discY, 48, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 5;
      ctx.stroke();
      // Key icon inside disc
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 5.5;
      ctx.beginPath(); ctx.arc(discX - 11, discY, 11, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(discX, discY); ctx.lineTo(discX + 24, discY);
      ctx.moveTo(discX + 14, discY); ctx.lineTo(discX + 14, discY + 9);
      ctx.moveTo(discX + 22, discY); ctx.lineTo(discX + 22, discY + 9);
      ctx.stroke();

      // Auto-wrapped Item Title (zero truncation!)
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 26px "Montserrat", "Arial Black", sans-serif';
      const afterTitleY = drawWrappedCenterText(ctx, title, discX, cardY + 344, cardW - 36, 34, 2);

      // Pulsing Crimson PLAYING SOUND status pill
      const pillY = Math.max(afterTitleY + 24, cardY + 414);
      const pillPulse = 0.80 + 0.20 * Math.sin(t * 14);
      ctx.fillStyle = `rgba(220,38,38,${pillPulse})`;
      ctx.beginPath(); ctx.roundRect(cardX + 24, pillY - 24, cardW - 48, 48, 24); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 18px monospace';
      drawWrappedCenterText(ctx, sub, discX, pillY + 1, cardW - 72, 22, 1);

      // Animated 5-bar live sound equalizer
      const eqY = pillY + 56;
      for (let b = -2; b <= 2; b++) {
        const bh = 10 + Math.abs(Math.sin(t * 14 + b * 1.3)) * 26;
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath(); ctx.roundRect(discX + b * 16 - 4, eqY - bh / 2, 8, bh, 4); ctx.fill();
      }

      // Clean footer note
      ctx.fillStyle = '#94a3b8';
      ctx.font = '700 15px monospace';
      ctx.fillText('TRIGGERED REMOTELY · 3m AWAY', discX, cardY + cardH - 34, cardW - 32);
    }

    // Sleek iOS Bottom Home Indicator Bar
    ctx.fillStyle = 'rgba(226,232,240,0.45)';
    ctx.beginPath();
    ctx.roundRect(sx + sw / 2 - 66, sy + sh - 18, 132, 5, 2.5);
    ctx.fill();

    // Soft diagonal OLED glass specular reflection
    ctx.fillStyle = 'rgba(255,255,255,0.038)';
    ctx.beginPath();
    ctx.moveTo(sx, sy); ctx.lineTo(sx + sw * 0.62, sy);
    ctx.lineTo(sx + sw * 0.14, sy + sh); ctx.lineTo(sx, sy + sh);
    ctx.closePath();
    ctx.fill();
    ctx.restore(); // end OLED screen clip

    // 4. REALISTIC TAPERED THUMB & 3 CURLED FINGERTIPS WRAPPING FRONT BEZEL
    // Tapered left thumb resting naturally on lower-left rail with screen rim-light
    ctx.save();
    ctx.fillStyle = '#2d2629';
    ctx.strokeStyle = '#07090f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(px - 22, py + 478);
    ctx.bezierCurveTo(px + 24, py + 480, px + 36, py + 536, px + 20, py + 576);
    ctx.bezierCurveTo(px + 6, py + 610, px - 28, py + 628, px - 52, py + 592);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Subtle screen rim-light catching inner thumb pad
    ctx.strokeStyle = rimTint;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(px + 4, py + 488);
    ctx.quadraticCurveTo(px + 28, py + 530, px + 14, py + 574);
    ctx.stroke();

    // 3 natural tapered curled fingertips gripping right metallic frame
    const fingerSpecs = [
      { y: py + 345, w: 34, h: 52, rot: -0.14 },
      { y: py + 414, w: 38, h: 56, rot: -0.08 },
      { y: py + 486, w: 32, h: 48, rot: -0.02 }
    ];
    for (const f of fingerSpecs) {
      ctx.save();
      ctx.translate(px + pw + 2, f.y);
      ctx.rotate(f.rot);
      ctx.fillStyle = '#2b2528';
      ctx.strokeStyle = '#07090f';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(14, -f.h * 0.45);
      ctx.quadraticCurveTo(-f.w, -f.h * 0.42, -f.w * 0.92, 0);
      ctx.quadraticCurveTo(-f.w, f.h * 0.44, 14, f.h * 0.46);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Subtle screen rim-light on fingertip inner edge
      ctx.strokeStyle = rimTint;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(-f.w * 0.65, 0, f.h * 0.32, Math.PI * 0.65, Math.PI * 1.35);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    ctx.restore(); // end phone tilt transform
  }

  // ---- SCENE 3: storage_inside_unit ----
  // Grounded 2.5D perspective storage interior + grounded stacked boxes + detailed crouched Callum!
  function drawStorageInsideUnit(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const wallLeft = 175;
    const wallRight = 905;
    const shutterTop = 275;
    const shutterBot = 955;
    const sideFloorOuterY = 1135; // clean natural wall-floor baseboard seam: (175,955)->(0,1135) & (905,955)->(1080,1135)

    // 1. Pitch dark ceiling backdrop
    ctx.fillStyle = '#06080e';
    ctx.fillRect(0, 0, W, H);

    // 2. Concrete floor plane (y = shutterBot .. H) with perspective expansion seams!
    const floorG = ctx.createLinearGradient(0, shutterBot, 0, H);
    floorG.addColorStop(0, '#2a241f');
    floorG.addColorStop(0.18, '#1a1d24');
    floorG.addColorStop(0.55, '#10131a');
    floorG.addColorStop(1, '#06080d');
    ctx.fillStyle = floorG;
    ctx.fillRect(0, shutterBot, W, H - shutterBot);

    // Perspective concrete slab seams radiating cleanly from back shutter
    ctx.strokeStyle = 'rgba(3,5,10,0.68)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(W * 0.5, shutterBot); ctx.lineTo(W * 0.5, H);
    ctx.moveTo(355, shutterBot); ctx.lineTo(240, H);
    ctx.moveTo(725, shutterBot); ctx.lineTo(840, H);
    ctx.moveTo(0, 1055); ctx.lineTo(W, 1055);
    ctx.moveTo(0, 1290); ctx.lineTo(W, 1290);
    ctx.stroke();

    // 3. Closed corrugated steel roller shutter on back wall
    drawCorrugatedPanel(ctx, wallLeft, shutterTop, wallRight - wallLeft, shutterBot - shutterTop, '#1d2736', '#101723', 28);
    // Heavy side steel guide tracks
    ctx.fillStyle = '#0c111b';
    ctx.fillRect(wallLeft, shutterTop, 22, shutterBot - shutterTop);
    ctx.fillRect(wallRight - 22, shutterTop, 22, shutterBot - shutterTop);
    // Interior steel slide latch bar
    ctx.fillStyle = '#334155';
    ctx.fillRect(wallRight - 142, shutterBot - 118, 120, 22);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(wallRight - 46, shutterBot - 122, 16, 30);

    // 4. Perspective Left & Right Corrugated Partition Walls + Dark Steel Floor-Track Baseboards!
    for (const side of [-1, 1]) {
      const innerX = side < 0 ? wallLeft : wallRight;
      const outerX = side < 0 ? 0 : W;

      // Side partition wall trapezoid
      const wallGrad = ctx.createLinearGradient(outerX, 0, innerX, 0);
      wallGrad.addColorStop(0, '#0d131e');
      wallGrad.addColorStop(1, '#182130');
      ctx.fillStyle = wallGrad;
      ctx.beginPath();
      ctx.moveTo(outerX, 0); ctx.lineTo(innerX, shutterTop);
      ctx.lineTo(innerX, shutterBot); ctx.lineTo(outerX, sideFloorOuterY);
      ctx.closePath();
      ctx.fill();

      // Vertical corrugated steel shadow ribs along side wall
      ctx.strokeStyle = '#070a11';
      ctx.lineWidth = 6;
      for (let k = 1; k <= 4; k++) {
        const f = k / 5;
        const rx = lerp(outerX, innerX, f);
        const rt = lerp(0, shutterTop, f);
        const rb = lerp(sideFloorOuterY, shutterBot, f);
        ctx.beginPath(); ctx.moveTo(rx, rt); ctx.lineTo(rx, rb); ctx.stroke();
      }

      // Dark steel floor-track baseboard molding strip along wall-floor seam!
      ctx.fillStyle = '#070a10';
      ctx.beginPath();
      ctx.moveTo(innerX, shutterBot - 16);
      ctx.lineTo(outerX, sideFloorOuterY - 22);
      ctx.lineTo(outerX, sideFloorOuterY + 4);
      ctx.lineTo(innerX, shutterBot + 2);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(148,163,184,0.16)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(innerX, shutterBot - 16);
      ctx.lineTo(outerX, sideFloorOuterY - 22);
      ctx.stroke();
    }

    // 5. Ominous sodium-orange hallway light spilling under the closed shutter onto concrete floor!
    const underLight = ctx.createLinearGradient(0, shutterBot, 0, shutterBot + 340);
    underLight.addColorStop(0, 'rgba(251,146,60,0.72)');
    underLight.addColorStop(0.28, 'rgba(234,88,12,0.24)');
    underLight.addColorStop(1, 'rgba(6,8,14,0)');
    ctx.fillStyle = underLight;
    ctx.beginPath();
    ctx.moveTo(wallLeft + 16, shutterBot);
    ctx.lineTo(wallRight - 16, shutterBot);
    ctx.lineTo(W + 40, shutterBot + 350);
    ctx.lineTo(-40, shutterBot + 350);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fed7aa';
    ctx.fillRect(wallLeft + 18, shutterBot - 3, wallRight - wallLeft - 36, 7);

    // 6. Overhead Steel I-Beam & Blinking Red PIR Motion Sensor Dome!
    ctx.fillStyle = '#151d2b';
    ctx.fillRect(0, 232, W, 46);
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.roundRect(W * 0.5 - 46, 272, 92, 34, [4, 4, 18, 18]);
    ctx.fill();
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.arc(W * 0.5, 304, 22, 0, Math.PI);
    ctx.fill();

    if (props.sensorBlink !== false) {
      const blinkOn = Math.sin(t * 5.6) > 0.15;
      if (blinkOn) {
        const sGlow = ctx.createRadialGradient(W * 0.5, 304, 4, W * 0.5, 304, 165);
        sGlow.addColorStop(0, 'rgba(239,68,68,0.90)');
        sGlow.addColorStop(0.35, 'rgba(239,68,68,0.24)');
        sGlow.addColorStop(1, 'rgba(239,68,68,0)');
        ctx.fillStyle = sGlow;
        ctx.beginPath(); ctx.arc(W * 0.5, 304, 165, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ef4444';
        ctx.beginPath(); ctx.arc(W * 0.5, 300, 7, 0, Math.PI * 2); ctx.fill();
      }
    }

    // 7. GROUNDED 2.5D PERSPECTIVE CARDBOARD BOXES (front + receding inner side + visible top lid + AO contact shadow!)
    function drawGroundedBox25D(opts) {
      const { x, baseY, w, h, side, depthX, depthY, label, glowing, onFloor } = opts;
      const topY = baseY - h;
      // Inner receding side points toward room center (side < 0 => right side visible; side > 0 => left side visible)
      const dir = side < 0 ? 1 : -1;
      const dx = dir * depthX;
      const dy = -depthY; // receding upward/back into room perspective

      ctx.save();

      // Heavy dark ambient-occlusion contact shadow directly beneath bottom footprint!
      if (onFloor) {
        ctx.fillStyle = 'rgba(2,4,8,0.86)';
        ctx.beginPath();
        ctx.moveTo(x - 10, baseY + 12);
        ctx.lineTo(x + w + 12, baseY + 12);
        ctx.lineTo(x + w + dx + dir * 24, baseY + dy + 14);
        ctx.lineTo(x + dx - dir * 8, baseY + dy + 14);
        ctx.closePath();
        ctx.fill();
      } else {
        // Crisp dark contact shadow band directly on top of lower box's lid!
        ctx.fillStyle = 'rgba(18,11,5,0.68)';
        ctx.beginPath();
        ctx.moveTo(x - 6, baseY + 8);
        ctx.lineTo(x + w + 6, baseY + 8);
        ctx.lineTo(x + w + dx + 6, baseY + dy + 8);
        ctx.lineTo(x + dx - 6, baseY + dy + 8);
        ctx.closePath();
        ctx.fill();
      }

      // A. Top Lid Face (visible angled top with center flap seam + tan packing tape!)
      ctx.fillStyle = '#99754d';
      ctx.beginPath();
      ctx.moveTo(x, topY);
      ctx.lineTo(x + w, topY);
      ctx.lineTo(x + w + dx, topY + dy);
      ctx.lineTo(x + dx, topY + dy);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#2c1e10';
      ctx.lineWidth = 3.5;
      ctx.stroke();

      // Center lid seam + translucent packing tape strip across top lid
      ctx.strokeStyle = 'rgba(44,30,16,0.58)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + dx * 0.5, topY + dy * 0.5);
      ctx.lineTo(x + w + dx * 0.5, topY + dy * 0.5);
      ctx.stroke();

      ctx.fillStyle = 'rgba(217,180,126,0.42)';
      ctx.beginPath();
      ctx.moveTo(x + w * 0.38, topY);
      ctx.lineTo(x + w * 0.62, topY);
      ctx.lineTo(x + w * 0.62 + dx, topY + dy);
      ctx.lineTo(x + w * 0.38 + dx, topY + dy);
      ctx.closePath();
      ctx.fill();

      // B. Receding Inner Side Face (darker value for strong 2.5D volume)
      const sideEdgeX = side < 0 ? x + w : x;
      ctx.fillStyle = '#533b24';
      ctx.beginPath();
      ctx.moveTo(sideEdgeX, topY);
      ctx.lineTo(sideEdgeX + dx, topY + dy);
      ctx.lineTo(sideEdgeX + dx, baseY + dy);
      ctx.lineTo(sideEdgeX, baseY);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#24180d';
      ctx.lineWidth = 3.5;
      ctx.stroke();

      // Subtle warm orange bounce rim from shutter along inner recessed edge
      ctx.strokeStyle = 'rgba(251,146,60,0.22)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(sideEdgeX + dx, topY + dy + 4);
      ctx.lineTo(sideEdgeX + dx, baseY + dy - 4);
      ctx.stroke();

      // C. Front Face (3-tone shaded cardboard + top packing tape lip + masking tape label)
      const frontG = ctx.createLinearGradient(x, topY, x + w, baseY);
      frontG.addColorStop(0, '#856442');
      frontG.addColorStop(1, '#664a2e');
      ctx.fillStyle = frontG;
      ctx.fillRect(x, topY, w, h);
      // Top tape fold overhanging front face
      ctx.fillStyle = 'rgba(214,178,125,0.36)';
      ctx.fillRect(x, topY, w, 14);
      ctx.fillRect(x + w * 0.38, topY, w * 0.24, 34);
      ctx.strokeStyle = '#24180d';
      ctx.lineWidth = 4;
      ctx.strokeRect(x, topY, w, h);

      // Masking tape label strip + dark marker stencil
      if (label) {
        const lblW = Math.min(w - 26, 176);
        const lblX = x + (w - lblW) * 0.5;
        const lblY = topY + h * 0.44;
        ctx.fillStyle = 'rgba(236,230,218,0.88)';
        ctx.fillRect(lblX, lblY - 20, lblW, 40);
        ctx.fillStyle = '#1c1917';
        ctx.font = '900 18px "Montserrat", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, x + w * 0.5, lblY + 1, lblW - 14);
      }

      // Optional AirTag box pulsing white/crimson glow leaking from top lid seam
      if (glowing) {
        const gPulse = 0.45 + 0.55 * Math.abs(Math.sin(t * 7.5));
        const gx = x + w * 0.5 + dx * 0.35;
        const gy = topY + dy * 0.35;
        const bg = ctx.createRadialGradient(gx, gy, 8, gx, gy, 165);
        bg.addColorStop(0, `rgba(248,250,252,${0.86 * gPulse})`);
        bg.addColorStop(0.35, `rgba(239,68,68,${0.50 * gPulse})`);
        bg.addColorStop(1, 'rgba(239,68,68,0)');
        ctx.fillStyle = bg;
        ctx.beginPath(); ctx.arc(gx, gy, 165, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    // LEFT STACK — Bottom box base sits FLUSH on concrete floor at baseY = 1120 (below left baseboard!)
    drawGroundedBox25D({
      x: 24, baseY: 1120, w: 226, h: 196,
      side: -1, depthX: 60, depthY: 56,
      label: 'WINTER COATS', glowing: false, onFloor: true
    });
    // Upper left box sits FLUSH directly inside WINTER COATS's top lid parallelogram!
    drawGroundedBox25D({
      x: 44, baseY: 910, w: 192, h: 158,
      side: -1, depthX: 44, depthY: 40,
      label: 'KITCHEN', glowing: false, onFloor: false
    });

    // RIGHT STACK — Bottom box base sits FLUSH on concrete floor at baseY = 1120 (below right baseboard!)
    drawGroundedBox25D({
      x: 830, baseY: 1120, w: 226, h: 196,
      side: 1, depthX: 60, depthY: 56,
      label: 'BAY 14', glowing: false, onFloor: true
    });
    // Upper right box sits FLUSH directly inside BAY 14's top lid parallelogram!
    drawGroundedBox25D({
      x: 844, baseY: 910, w: 192, h: 154,
      side: 1, depthX: 44, depthY: 40,
      label: 'SPARE KEYS', glowing: !!props.boxGlow, onFloor: false
    });

    // 8. GROUNDED EDITORIAL 2D FLAT-VECTOR PROTAGONIST (CALLUM) CROUCHED SOLIDLY ON CONCRETE FLOOR!
    // Feet planted solidly at feetY = 1040 (cleanly above y=1070..1234 YouTube/TikTok caption band!)
    const feetY = 1040;
    const callumX = 485;
    const breath = Math.sin(t * 4.2) * 2.2;
    const tremor = Math.sin(t * 21) * 1.1;

    ctx.save();
    ctx.translate(callumX + tremor, feetY);

    // A. Heavy dark ambient-occlusion contact shadow anchored directly under trainers & crouched body
    ctx.fillStyle = 'rgba(2,4,8,0.88)';
    ctx.beginPath();
    ctx.ellipse(2, 4, 118, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // B. Rubber-soled trainers planted flat on concrete floor (left & right feet)
    for (const [fx, dir] of [[-46, -1], [46, 1]]) {
      ctx.save();
      ctx.translate(fx, -4);
      // Dark canvas sneaker upper
      ctx.fillStyle = '#1b2331';
      ctx.strokeStyle = '#070a10';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-26, 2);
      ctx.lineTo(-22, -20);
      ctx.quadraticCurveTo(0, -28, 26, -14);
      ctx.quadraticCurveTo(32, -4, 28, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Off-white vulcanized rubber sole flush on floor
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath(); ctx.roundRect(-28, -2, 58, 9, 4); ctx.fill();
      ctx.strokeStyle = '#070a10'; ctx.lineWidth = 2.5; ctx.stroke();
      // Subtle warm sodium bounce glint on toe cap
      ctx.fillStyle = 'rgba(251,146,60,0.28)';
      ctx.fillRect(dir > 0 ? 12 : -22, -10, 12, 5);
      ctx.restore();
    }

    // C. Folded dark denim jeans / tucked knees rising cleanly from ankles
    ctx.save();
    ctx.translate(0, breath * 0.5);
    ctx.fillStyle = '#182130';
    ctx.strokeStyle = '#070a10';
    ctx.lineWidth = 4;
    // Left & right folded trouser legs + knees tucked tightly to chest
    ctx.beginPath();
    ctx.roundRect(-78, -118, 66, 108, 26);
    ctx.roundRect(12, -118, 66, 108, 26);
    ctx.fill();
    ctx.stroke();
    // Inner thigh/knee fold shadow creases
    ctx.fillStyle = 'rgba(5,8,15,0.58)';
    ctx.beginPath();
    ctx.roundRect(-18, -98, 36, 86, 12);
    ctx.fill();
    // Subtle knee fabric highlight catching faint hallway bounce light
    ctx.fillStyle = 'rgba(148,163,184,0.12)';
    ctx.beginPath();
    ctx.ellipse(-46, -98, 22, 11, -0.15, 0, Math.PI * 2);
    ctx.ellipse(46, -98, 22, 11, 0.15, 0, Math.PI * 2);
    ctx.fill();

    // D. Layered Charcoal Hooded Jacket Torso (behind knees & rising to hunched shoulders)
    ctx.translate(0, breath * 0.5);
    const jacketG = ctx.createLinearGradient(-84, -200, 84, -55);
    jacketG.addColorStop(0, '#2a3548');
    jacketG.addColorStop(0.55, '#1d2636');
    jacketG.addColorStop(1, '#121824');
    ctx.fillStyle = jacketG;
    ctx.strokeStyle = '#060910';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(-76, -80);
    ctx.quadraticCurveTo(-92, -148, -68, -184);
    ctx.quadraticCurveTo(0, -210, 68, -184);
    ctx.quadraticCurveTo(92, -148, 76, -80);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Raised folded hood collar bunched behind neck
    ctx.fillStyle = '#192130';
    ctx.beginPath();
    ctx.ellipse(0, -182, 54, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Warm sodium-orange rim light tracing back/shoulders & hood from shutter gap!
    ctx.strokeStyle = 'rgba(251,146,60,0.62)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-74, -172);
    ctx.quadraticCurveTo(0, -206, 74, -172);
    ctx.stroke();

    // E. Articulated Jacket Sleeves & Arms Hugging Tightly Around Knees
    // Left arm wrapping across knees
    ctx.fillStyle = '#253042';
    ctx.strokeStyle = '#060910';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-74, -162);
    ctx.quadraticCurveTo(-102, -118, -76, -78);
    ctx.lineTo(44, -64);
    ctx.lineTo(46, -94);
    ctx.lineTo(-48, -104);
    ctx.quadraticCurveTo(-56, -132, -48, -158);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Right forearm tucking over opposite wrist + tense pale fingers gripping sleeve
    ctx.fillStyle = '#1f293b';
    ctx.beginPath();
    ctx.moveTo(74, -162);
    ctx.quadraticCurveTo(98, -120, 74, -84);
    ctx.lineTo(-22, -74);
    ctx.lineTo(-22, -102);
    ctx.lineTo(48, -108);
    ctx.quadraticCurveTo(56, -134, 48, -158);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Pale tense gripping hands
    ctx.fillStyle = '#c2a089';
    ctx.beginPath();
    ctx.roundRect(-36, -100, 24, 26, 8);
    ctx.roundRect(34, -92, 24, 26, 8);
    ctx.fill();
    ctx.stroke();

    // F. Sculpted Neck, Ears & Expressive Anxious Face (glancing nervously up toward PIR sensor!)
    ctx.fillStyle = '#9e7d68';
    ctx.fillRect(-16, -202, 32, 24);
    // Ears
    ctx.fillStyle = '#b18f78';
    ctx.strokeStyle = '#070a10';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(-41, -228, 8, 15, -0.1, 0, Math.PI * 2);
    ctx.ellipse(41, -228, 8, 15, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Sculpted jaw & cheekbones
    const skinG = ctx.createRadialGradient(-6, -238, 8, 0, -226, 52);
    skinG.addColorStop(0, '#cfaea0');
    skinG.addColorStop(0.65, '#b9937e');
    skinG.addColorStop(1, '#856452');
    ctx.fillStyle = skinG;
    ctx.beginPath();
    ctx.moveTo(0, -276);
    ctx.bezierCurveTo(38, -276, 44, -244, 40, -222);
    ctx.bezierCurveTo(36, -198, 22, -184, 0, -180);
    ctx.bezierCurveTo(-22, -184, -36, -198, -40, -222);
    ctx.bezierCurveTo(-44, -244, -38, -276, 0, -276);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#070a10';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    // Ribbed Dark Knit Beanie with folded cuff brim
    ctx.fillStyle = '#1b202a';
    ctx.beginPath();
    ctx.arc(0, -246, 44, Math.PI * 0.96, Math.PI * 2.04);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Folded ribbed beanie brim
    ctx.fillStyle = '#29303f';
    ctx.beginPath(); ctx.roundRect(-45, -258, 90, 20, 8); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(15,23,42,0.72)';
    ctx.lineWidth = 2;
    for (let rx = -32; rx <= 32; rx += 12) {
      ctx.beginPath(); ctx.moveTo(rx, -256); ctx.lineTo(rx, -240); ctx.stroke();
    }

    // Wide Terrified Eyes glancing up toward ceiling PIR sensor & shutter crack
    for (const [ex, side] of [[-16, -1], [16, 1]]) {
      // Subtle anxious under-eye shadow
      ctx.fillStyle = 'rgba(30,22,38,0.28)';
      ctx.beginPath(); ctx.ellipse(ex, -219, 12, 6, 0, 0, Math.PI * 2); ctx.fill();
      // Crisp white sclera
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath(); ctx.ellipse(ex, -225, 10.5, 9.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2.2; ctx.stroke();
      // Contracted anxious pupils shifted slightly upward-right toward sensor
      ctx.fillStyle = '#1e293b';
      ctx.beginPath(); ctx.arc(ex + 2, -228, 4.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#020617';
      ctx.beginPath(); ctx.arc(ex + 2, -228, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(ex + 0.5, -229.5, 1.4, 0, Math.PI * 2); ctx.fill();

      // Furrowed anxious knit eyebrows (angled upward toward center glabella!)
      ctx.strokeStyle = '#1b1d24';
      ctx.lineWidth = 3.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ex - side * 12, -238);
      ctx.lineTo(ex + side * 10, -234);
      ctx.stroke();
    }

    // Subtle nose shadow + tight tense mouth
    ctx.strokeStyle = 'rgba(58,38,28,0.65)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, -226); ctx.lineTo(-3, -210); ctx.lineTo(4, -208);
    ctx.stroke();

    ctx.strokeStyle = '#3b2420';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-11, -196);
    ctx.quadraticCurveTo(0, -199, 11, -195);
    ctx.stroke();

    ctx.restore(); // end Callum group
    ctx.restore();

    drawDustMotes(ctx, t, 32, 280, 1010, 'rgba(253,186,116,0.22)');
  }

  // ---- SCENE 4: storage_airtag_box ----
  // Tight macro close-up of taped cardboard box vibrating & chirping on concrete (+ optional wool coat smothering it)
  function drawStorageAirtagBox(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const label = (props.boxLabel || 'CALLUM — SPARE KEYS').toUpperCase();
    const showRings = props.pulseRing !== false;

    // Cold dark concrete floor backdrop
    const bg = ctx.createRadialGradient(W * 0.5, 680, 120, W * 0.5, 760, 1080);
    bg.addColorStop(0, '#272c36');
    bg.addColorStop(0.55, '#131720');
    bg.addColorStop(1, '#06080d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Concrete expansion joint seams
    ctx.strokeStyle = 'rgba(4,6,10,0.72)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 790); ctx.lineTo(W, 880);
    ctx.moveTo(310, 0); ctx.lineTo(240, H);
    ctx.stroke();

    // High-frequency chirp vibration tremor
    const chirpBurst = Math.pow(Math.max(0, Math.sin(t * 7.5)), 6);
    const vx = Math.sin(t * 82) * 5.5 * (0.25 + chirpBurst);
    const vy = Math.cos(t * 74) * 3.5 * (0.25 + chirpBurst);

    const bx = 215 + vx;
    const by = 455 + vy;
    const bw = 650;
    const bh = 460;

    // Heavy cast shadow under box
    ctx.fillStyle = 'rgba(2,4,8,0.76)';
    ctx.beginPath();
    ctx.ellipse(W * 0.5, by + bh + 18, 365, 48, 0, 0, Math.PI * 2);
    ctx.fill();

    // 3D Top flap face of cardboard box
    ctx.fillStyle = '#a67f54';
    ctx.beginPath();
    ctx.moveTo(bx + 68, by - 95);
    ctx.lineTo(bx + bw - 68, by - 95);
    ctx.lineTo(bx + bw, by);
    ctx.lineTo(bx, by);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#362616';
    ctx.lineWidth = 6;
    ctx.stroke();

    // Center top lid seam + packing tape strip running over top & down front!
    ctx.strokeStyle = '#47311b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(bx + 34, by - 48); ctx.lineTo(bx + bw - 34, by - 48);
    ctx.stroke();

    // Main front cardboard face
    const boxGrad = ctx.createLinearGradient(bx, by, bx + bw, by + bh);
    boxGrad.addColorStop(0, '#967048');
    boxGrad.addColorStop(0.68, '#7a5938');
    boxGrad.addColorStop(1, '#583f26');
    ctx.fillStyle = boxGrad;
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = '#2d1f11';
    ctx.lineWidth = 6;
    ctx.strokeRect(bx, by, bw, bh);

    // Translucent tan packing tape across top & vertical front fold
    ctx.fillStyle = 'rgba(217,180,126,0.52)';
    ctx.fillRect(bx + bw * 0.5 - 48, by - 95, 96, 225);
    ctx.fillRect(bx, by - 14, bw, 32);

    // Crisp white masking-tape shipping label with bold marker text!
    ctx.save();
    ctx.translate(bx + bw * 0.5, by + bh * 0.56);
    ctx.rotate(-0.025);
    ctx.fillStyle = '#ede9df';
    ctx.strokeStyle = '#948b7a';
    ctx.lineWidth = 3;
    ctx.fillRect(-235, -62, 470, 124);
    ctx.strokeRect(-235, -62, 470, 124);

    // Bold black Sharpie handwriting
    ctx.fillStyle = '#0f172a';
    ctx.font = '900 34px "Montserrat", "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label.slice(0, 22), 0, -10);
    ctx.fillStyle = '#b91c1c';
    ctx.font = '800 22px monospace';
    ctx.fillText('UNIT 14 · DO NOT DISCARD', 0, 34);
    ctx.restore();

    // Optional heavy dark wool winter coat draped desperately over top of box to muffle sound!
    if (props.smothered) {
      ctx.save();
      ctx.fillStyle = '#18202c';
      ctx.strokeStyle = '#070a10';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(bx - 38, by + 230);
      ctx.quadraticCurveTo(bx - 12, by - 115, bx + 170, by - 128);
      ctx.quadraticCurveTo(bx + bw * 0.5, by - 148, bx + bw - 145, by - 122);
      ctx.quadraticCurveTo(bx + bw + 28, by - 90, bx + bw + 44, by + 210);
      ctx.quadraticCurveTo(bx + bw * 0.72, by + 160, bx + bw * 0.52, by + 225);
      ctx.quadraticCurveTo(bx + bw * 0.25, by + 150, bx - 38, by + 230);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Heavy folded wool crease lines + dark coat buttons
      ctx.strokeStyle = 'rgba(148,163,184,0.16)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(bx + 90, by - 88); ctx.quadraticCurveTo(bx + 185, by + 20, bx + 145, by + 165);
      ctx.moveTo(bx + bw - 110, by - 78); ctx.quadraticCurveTo(bx + bw - 165, by + 30, bx + bw - 125, by + 155);
      ctx.stroke();
      ctx.fillStyle = '#090d14';
      for (const [cx, cy] of [[bx + 295, by + 34], [bx + 355, by + 94]]) {
        ctx.beginPath(); ctx.arc(cx, cy, 12, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    // Sharp concentric AirTag chirp sound-wave rings piercing out of box!
    if (showRings) {
      const originX = bx + bw * 0.5;
      const originY = by + 70;
      ctx.save();
      for (let i = 0; i < 3; i++) {
        const phase = ((t * 1.6 + i * 0.33) % 1);
        const rad = 44 + phase * 420;
        const alpha = Math.pow(1 - phase, 1.25) * 0.92;
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(239,68,68,${alpha})`
          : `rgba(125,211,252,${alpha * 0.88})`;
        ctx.lineWidth = Math.max(3, 11 * (1 - phase));
        ctx.beginPath();
        ctx.arc(originX, originY, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // ---- SCENE 5: storage_roller_gap ----
  // Low floor-level POV of shutter raised gapPx above concrete: sodium light, clipboard slide OR crouched icy-cyan eyes + yellow lanyard!
  function drawStorageRollerGap(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const flick = flickerVal(t, props.flickerLight);
    const gapPx = clamp(Number(props.gapPx) || 155, 50, 235);
    const floorY = 875;
    const shutterBottomY = floorY - gapPx;

    // 1. Blazing sodium-orange hallway backdrop seen directly through the gap!
    const hallGrad = ctx.createLinearGradient(0, shutterBottomY, 0, floorY);
    hallGrad.addColorStop(0, `rgba(245,158,11,${0.95 * flick})`);
    hallGrad.addColorStop(0.55, `rgba(254,240,138,${0.95 * flick})`);
    hallGrad.addColorStop(1, `rgba(217,119,6,${0.9 * flick})`);
    ctx.fillStyle = hallGrad;
    ctx.fillRect(0, shutterBottomY - 6, W, gapPx + 12);

    // 2. Cold dark concrete floor inside Bay 14 (y = floorY .. H)
    const floorGrad = ctx.createLinearGradient(0, floorY, 0, H);
    floorGrad.addColorStop(0, '#3a2c20');
    floorGrad.addColorStop(0.28, '#1a1b22');
    floorGrad.addColorStop(1, '#06080d');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, floorY, W, H - floorY);

    // Volumetric sodium-orange light fan pouring from gap onto concrete floor
    const lightFan = ctx.createLinearGradient(0, floorY, 0, floorY + 560);
    lightFan.addColorStop(0, `rgba(254,215,170,${0.66 * flick})`);
    lightFan.addColorStop(0.32, `rgba(245,158,11,${0.26 * flick})`);
    lightFan.addColorStop(1, 'rgba(6,8,13,0)');
    ctx.fillStyle = lightFan;
    ctx.beginPath();
    ctx.moveTo(45, floorY); ctx.lineTo(W - 45, floorY);
    ctx.lineTo(W + 140, floorY + 560); ctx.lineTo(-140, floorY + 560);
    ctx.closePath();
    ctx.fill();

    // 3. IF showEyes: Auditor crouched flat on hallway concrete peering straight under the roller shutter!
    if (props.showEyes) {
      const auditor = getAuditorOrFallback(beat, clip);
      ctx.save();
      // Clip strictly inside the bright roller-shutter gap!
      ctx.beginPath();
      ctx.rect(0, shutterBottomY, W, gapPx);
      ctx.clip();

      // Subtle dark backlit hallway contrast behind face
      ctx.fillStyle = 'rgba(15,10,6,0.34)';
      ctx.fillRect(0, shutterBottomY, W, gapPx);

      // Reuse our approved v1.14 HorrorCharacters face (sunken plum hollows + icy-cyan #8EB4B2 eyes + wide grin!)
      const faceScale = clamp(gapPx / 120, 1.05, 1.65);
      const peekShiftY = lerp(24, 0, easeOutCubic(p));
      global.HorrorCharacters.drawCharacterRig(ctx, auditor, {
        x: W * 0.5,
        y: shutterBottomY + gapPx * 0.72 + peekShiftY,
        scale: faceScale,
        t,
        macroFace: true,
        expressionOverride: 'grin'
      });
      ctx.restore();

      // Bright hazard-yellow lanyard dangling off his collar onto the concrete floor inside the light pool!
      if (props.yellowLanyard) {
        const sway = Math.sin(t * 3.8) * 8;
        ctx.save();
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 10;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(745, shutterBottomY + gapPx * 0.45);
        ctx.quadraticCurveTo(775 + sway, floorY + 26, 720 + sway, floorY + 95);
        ctx.stroke();
        // Laminated white ID tag with red header resting on concrete
        ctx.translate(712 + sway, floorY + 106);
        ctx.rotate(0.24);
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 3;
        ctx.fillRect(-30, -20, 60, 42);
        ctx.strokeRect(-30, -20, 60, 42);
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(-28, -18, 56, 11);
        ctx.fillStyle = '#0f172a';
        ctx.font = '900 13px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('BAY 14', 0, 11);
        ctx.restore();
      }
    }

    // 4. IF showClipboard: Bruised gloved hand sliding metallic clipboard with red stamp under the gap!
    if (props.showClipboard) {
      const slideP = easeOutCubic(clamp(p / 0.72, 0, 1));
      const boardY = lerp(floorY - 45, floorY + 75, slideP);
      const clipText = (props.clipboardText || 'ACCOUNT CLOSED — CALLUM').toUpperCase();

      ctx.save();
      ctx.translate(W * 0.5, boardY);
      ctx.rotate(-0.04);

      // Cast floor shadow under clipboard
      ctx.fillStyle = 'rgba(2,4,8,0.68)';
      ctx.beginPath(); ctx.roundRect(-225, -52, 466, 210, 14); ctx.fill();

      // Brushed aluminum clipboard plate
      const metalG = ctx.createLinearGradient(-220, -60, 220, 150);
      metalG.addColorStop(0, '#94a3b8');
      metalG.addColorStop(0.5, '#cbd5e1');
      metalG.addColorStop(1, '#64748b');
      ctx.fillStyle = metalG;
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.roundRect(-220, -60, 440, 204, 12); ctx.fill(); ctx.stroke();

      // White paper audit sheet
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-198, -42, 396, 172);

      // Faint audit table rows
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(-176, -24, 180, 10);
      ctx.fillRect(-176, -4, 240, 8);
      ctx.fillRect(-176, 86, 320, 8);
      ctx.fillRect(-176, 104, 220, 8);

      // Crisp bold crimson ink rubber stamp ("ACCOUNT CLOSED — CALLUM")
      ctx.save();
      ctx.translate(0, 40);
      ctx.rotate(-0.04);
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 5;
      ctx.strokeRect(-182, -30, 364, 60);
      ctx.fillStyle = '#dc2626';
      ctx.font = '900 24px "Montserrat", "Arial Black", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(clipText.slice(0, 26), 0, 2);
      ctx.restore();

      // Metal top spring clip
      ctx.fillStyle = '#475569';
      ctx.fillRect(-58, -70, 116, 28);

      // Dark gloved fingertips pushing top edge of clipboard from under shutter
      ctx.fillStyle = '#141923';
      ctx.strokeStyle = '#05070c';
      ctx.lineWidth = 4;
      for (const fx of [-92, -32, 28, 86]) {
        ctx.beginPath(); ctx.roundRect(fx - 18, -94, 36, 56, 14); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    }

    // 5. Heavy Corrugated Steel Roller Shutter ABOVE the gap (drawn ON TOP so it frames the gap sharply!)
    drawCorrugatedPanel(ctx, 0, 0, W, shutterBottomY, '#232e3f', '#141c28', 36);
    // Heavy steel bottom angle bar & rubber floor seal lip
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, shutterBottomY - 26, W, 20);
    ctx.fillStyle = '#090d14';
    ctx.fillRect(0, shutterBottomY - 6, W, 10);
    // Subtle warm sodium bounce light rim on bottom lip
    ctx.fillStyle = `rgba(253,224,71,${0.55 * flick})`;
    ctx.fillRect(0, shutterBottomY - 8, W, 3);

    // If showEyes: gloved fingertips curling around & gripping the corrugated shutter bottom edge!
    if (props.showEyes) {
      for (const handSide of [-1, 1]) {
        const hx = W * 0.5 + handSide * 265;
        ctx.fillStyle = '#18202c';
        ctx.strokeStyle = '#05070e';
        ctx.lineWidth = 4;
        for (let f = 0; f < 4; f++) {
          const fx = hx + (f - 1.5) * 28;
          ctx.beginPath();
          ctx.roundRect(fx - 12, shutterBottomY - 28, 24, 42, 10);
          ctx.fill();
          ctx.stroke();
        }
      }
    }

    drawDustMotes(ctx, t, 38, shutterBottomY, floorY + 260, 'rgba(254,240,138,0.34)');
  }

  // ---- SCENE 6: storage_padlock_breach ----
  // High-adrenaline macro close-up of brass padlock & BAY 14 slide-bolt latch under crimson bolt-cutters + sparks!
  function drawStoragePadlockBreach(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const tension = clamp((typeof props.snapTension === 'number' ? props.snapTension * 0.55 : 0.35) + p * 0.65, 0, 1);
    const cuttersClamped = props.cuttersClamped !== false;

    // Violent metallic vibration tremor scaling with tension
    const jx = Math.sin(t * 78) * (3 + tension * 10);
    const jy = Math.cos(t * 69) * (2.5 + tension * 8);

    ctx.save();
    ctx.translate(jx, jy);

    // Corrugated industrial dark-teal steel roller-shutter backdrop
    drawCorrugatedPanel(ctx, -30, -30, W + 60, H + 60, '#19353c', '#0e2228', 46);

    // Heavy galvanized steel slide-bolt hasp plate centered at y: 390..690
    const plateX = 120, plateY = 405, plateW = 840, plateH = 260;
    const steelG = ctx.createLinearGradient(plateX, plateY, plateX, plateY + plateH);
    steelG.addColorStop(0, '#64748b');
    steelG.addColorStop(0.5, '#475569');
    steelG.addColorStop(1, '#1e293b');
    ctx.fillStyle = steelG;
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.roundRect(plateX, plateY, plateW, plateH, 16); ctx.fill(); ctx.stroke();

    // 4 Corner hex mounting bolts
    for (const [bx, by] of [
      [plateX + 46, plateY + 46], [plateX + plateW - 46, plateY + 46],
      [plateX + 46, plateY + plateH - 46], [plateX + plateW - 46, plateY + plateH - 46]
    ]) {
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath(); ctx.arc(bx, by, 18, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 4; ctx.stroke();
    }

    // Crisp stenciled "BAY 14" stamp on steel hasp plate
    ctx.fillStyle = '#facc15';
    ctx.font = '900 46px "Montserrat", "Arial Black", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('BAY 14', plateX + 94, plateY + 106);

    // Heavy horizontal steel slide-bolt bar + staple loop
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 7;
    ctx.fillRect(plateX + 55, plateY + 148, plateW - 110, 62);
    ctx.strokeRect(plateX + 55, plateY + 148, plateW - 110, 62);

    // Hardened Steel Padlock Shackle (centered at x: 540, y: 605..740)
    const lockCX = 540;
    const lockY = 720;
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 34;
    ctx.beginPath();
    ctx.arc(lockCX, lockY - 6, 86, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(lockCX, lockY - 6, 72, Math.PI, Math.PI * 2);
    ctx.stroke();

    // Heavy Brushed-Brass Industrial Padlock Body (x: 410..670, y: 710..960 — cleanly above captions!)
    const brassG = ctx.createLinearGradient(lockCX - 135, lockY, lockCX + 135, lockY + 245);
    brassG.addColorStop(0, '#facc15');
    brassG.addColorStop(0.35, '#ca8a04');
    brassG.addColorStop(0.72, '#a16207');
    brassG.addColorStop(1, '#713f12');
    ctx.fillStyle = brassG;
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.roundRect(lockCX - 134, lockY, 268, 245, 22);
    ctx.fill();
    ctx.stroke();

    // Specular brass highlight strip + dark steel keyhole
    ctx.fillStyle = 'rgba(254,249,195,0.28)';
    ctx.fillRect(lockCX - 108, lockY + 14, 34, 215);
    ctx.fillStyle = '#090d16';
    ctx.beginPath(); ctx.arc(lockCX, lockY + 106, 22, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(lockCX - 10, lockY + 112, 20, 56);

    // Heavy Crimson-Handled Steel Bolt-Cutters clamped onto left shackle leg!
    if (cuttersClamped) {
      const biteX = lockCX - 86;
      const biteY = lockY - 46;
      const squeeze = lerp(0.18, 0.02, tension); // handles visibly squeeze closer as snapTension rises!

      ctx.save();
      ctx.translate(biteX, biteY);

      // Upper & Lower Heavy Crimson Rubberized Handles extending off left edge
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.rotate(side * (0.32 + squeeze));
        // Forged steel pivot arm
        ctx.fillStyle = '#334155';
        ctx.strokeStyle = '#090d16';
        ctx.lineWidth = 6;
        ctx.beginPath(); ctx.roundRect(-240, -24, 245, 48, 12); ctx.fill(); ctx.stroke();
        // Thick crimson grip sleeve
        ctx.fillStyle = '#dc2626';
        ctx.beginPath(); ctx.roundRect(-520, -30, 310, 60, 26); ctx.fill(); ctx.stroke();
        // Grip rib highlights
        ctx.fillStyle = 'rgba(255,255,255,0.16)';
        ctx.fillRect(-490, -18, 260, 12);
        ctx.restore();
      }

      // Hardened steel cutting jaws biting deep into the brass/steel shackle!
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(-48, -62); ctx.lineTo(36, -12); ctx.lineTo(-10, -2); ctx.lineTo(-74, -22);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-48, 62); ctx.lineTo(36, 12); ctx.lineTo(-10, 2); ctx.lineTo(-74, 22);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Heavy steel hinge bolts
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath(); ctx.arc(-44, -22, 13, 0, Math.PI * 2); ctx.arc(-44, 22, 13, 0, Math.PI * 2); ctx.fill();

      // Shackle fracture notch + explosive high-tension metallic sparks!
      if (tension > 0.25) {
        ctx.strokeStyle = '#020617';
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(-4, -8); ctx.lineTo(18, 0); ctx.lineTo(-2, 10); ctx.stroke();

        const sparkCount = Math.round(6 + tension * 16);
        for (let s = 0; s < sparkCount; s++) {
          const ang = ((s * 2.399) + Math.floor(t * 24) * 0.7) % (Math.PI * 2);
          const dist = 18 + (((s * 37 + Math.floor(t * 30) * 19) % 100) / 100) * (120 + tension * 220);
          const len = 18 + tension * 34;
          const x1 = Math.cos(ang) * dist;
          const y1 = Math.sin(ang) * dist;
          const x2 = Math.cos(ang) * (dist + len);
          const y2 = Math.sin(ang) * (dist + len);
          ctx.strokeStyle = s % 3 === 0 ? '#ffffff' : (s % 2 === 0 ? '#fef08a' : '#fb923c');
          ctx.lineWidth = s % 3 === 0 ? 5 : 3.5;
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
        }

        // White-hot stress flash core right at cutter bite
        const hotG = ctx.createRadialGradient(8, 0, 4, 8, 0, 75 + tension * 80);
        hotG.addColorStop(0, `rgba(255,255,255,${0.88 * tension})`);
        hotG.addColorStop(0.35, `rgba(250,204,21,${0.55 * tension})`);
        hotG.addColorStop(1, 'rgba(239,68,68,0)');
        ctx.fillStyle = hotG;
        ctx.beginPath(); ctx.arc(8, 0, 75 + tension * 80, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  function drawStorageScene(ctx, sceneName, beat, clip, p, t) {
    switch (sceneName) {
      case 'storage_corridor_lights':
        drawStorageCorridorLights(ctx, beat, clip, p, t);
        return true;
      case 'storage_keypad_phone':
        drawStorageKeypadPhone(ctx, beat, clip, p, t);
        return true;
      case 'storage_inside_unit':
        drawStorageInsideUnit(ctx, beat, clip, p, t);
        return true;
      case 'storage_airtag_box':
        drawStorageAirtagBox(ctx, beat, clip, p, t);
        return true;
      case 'storage_roller_gap':
        drawStorageRollerGap(ctx, beat, clip, p, t);
        return true;
      case 'storage_padlock_breach':
        drawStoragePadlockBreach(ctx, beat, clip, p, t);
        return true;
      default:
        return false;
    }
  }

  global.HorrorStorageScenes = {
    drawStorageScene,
    STORAGE_SCENES
  };
})(window);
