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

  // ---- SCENE 2: storage_keypad_phone ----
  // Dark unit interior POV of shaking smartphone ('gate_alert' | 'dial_999' | 'airtag_ping')
  function drawStorageKeypadPhone(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const mode = props.phoneMode || 'gate_alert';

    // Pitch dark corrugated storage unit background
    drawCorrugatedPanel(ctx, 0, 0, W, H, '#080c15', '#04060b', 44);

    // Subtle orange hallway light bleed along bottom edge
    const floorGlow = ctx.createLinearGradient(0, H - 360, 0, H);
    floorGlow.addColorStop(0, 'rgba(234,88,12,0)');
    floorGlow.addColorStop(1, 'rgba(234,88,12,0.16)');
    ctx.fillStyle = floorGlow;
    ctx.fillRect(0, H - 360, W, 360);

    // Nervous handheld phone tremor
    const shakeX = Math.sin(t * 17) * 3.2 + Math.cos(t * 29) * 1.4;
    const shakeY = Math.cos(t * 15) * 3.0;

    // Phone centered squarely in y: 295..995 (zero overlap with elevated captions y: 1070..1234!)
    const px = 250 + shakeX;
    const py = 295 + shakeY;
    const pw = 580;
    const ph = 700;

    // Screen-cast ambient glow onto surrounding darkness
    const ambGlow = ctx.createRadialGradient(px + pw / 2, py + ph / 2, 120, px + pw / 2, py + ph / 2, 540);
    ambGlow.addColorStop(0, mode === 'gate_alert' ? 'rgba(239,68,68,0.24)' : (mode === 'airtag_ping' ? 'rgba(56,189,248,0.24)' : 'rgba(148,163,184,0.18)'));
    ambGlow.addColorStop(1, 'rgba(5,7,12,0)');
    ctx.fillStyle = ambGlow;
    ctx.fillRect(0, 120, W, 1120);

    // Gripping gloved/cold-lit thumb & fingers wrapping phone edges
    ctx.fillStyle = '#1b2230';
    ctx.strokeStyle = '#05070e';
    ctx.lineWidth = 6;
    // Left gripping palm & thumb
    ctx.beginPath(); ctx.roundRect(px - 62, py + 240, 88, 390, 38); ctx.fill(); ctx.stroke();
    // Right fingers curled around bezel
    for (let f = 0; f < 3; f++) {
      ctx.beginPath(); ctx.roundRect(px + pw - 20, py + 280 + f * 96, 76, 74, 30); ctx.fill(); ctx.stroke();
    }

    // Phone outer titanium bezel
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(px, py, pw, ph, 52);
    ctx.fill();
    ctx.stroke();

    // Inner dark-mode OLED glass screen
    const sx = px + 18, sy = py + 18, sw = pw - 36, sh = ph - 36;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(sx, sy, sw, sh, 38);
    ctx.fillStyle = '#0b1220';
    ctx.fill();
    ctx.clip();

    // Dynamic island notch + status bar (2:47, 1-bar signal, 8% red battery)
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.roundRect(sx + sw / 2 - 68, sy + 14, 136, 26, 13);
    ctx.fill();

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '800 22px "Montserrat", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('2:47', sx + 26, sy + 36);

    // 1-bar weak cellular signal bars
    for (let b = 0; b < 4; b++) {
      ctx.fillStyle = b === 0 ? (mode === 'dial_999' ? '#ef4444' : '#e2e8f0') : 'rgba(148,163,184,0.25)';
      ctx.fillRect(sx + sw - 118 + b * 11, sy + 34 - b * 4, 7, 8 + b * 4);
    }
    // Red low battery icon (8%)
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(sx + sw - 64, sy + 20, 38, 18);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(sx + sw - 61, sy + 23, 8, 12);

    if (mode === 'gate_alert') {
      // SELF-STORE GATE APP header
      ctx.fillStyle = '#111c30';
      ctx.fillRect(sx, sy + 56, sw, 68);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '800 22px monospace';
      ctx.textAlign = 'left';
      ctx.fillText('SELF-STORE GATE APP', sx + 24, sy + 98);

      // Blinking green UNIT OCCUPIED dot
      const dotPulse = Math.sin(t * 7) > -0.2 ? 1 : 0.3;
      ctx.fillStyle = `rgba(34,197,94,${dotPulse})`;
      ctx.beginPath(); ctx.arc(sx + sw - 165, sy + 90, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#4ade80';
      ctx.font = '800 17px monospace';
      ctx.fillText('UNIT OCCUPIED', sx + sw - 150, sy + 96);

      // Pulsing Crimson Alert Banner Card
      const cardPulse = 0.86 + 0.14 * Math.sin(t * 9);
      const cardY = sy + 158;
      ctx.fillStyle = `rgba(127,29,29,${0.62 * cardPulse})`;
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(sx + 24, cardY, sw - 48, 220, 20);
      ctx.fill();
      ctx.stroke();

      // Warning icon badge
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.moveTo(sx + sw / 2, cardY + 24);
      ctx.lineTo(sx + sw / 2 - 26, cardY + 68);
      ctx.lineTo(sx + sw / 2 + 26, cardY + 68);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 30px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', sx + sw / 2, cardY + 61);

      // Alert Title & Subtitle
      const title = (props.phoneTitle || 'GATE CODE #14 USED').toUpperCase();
      const sub = (props.phoneSub || '12s AGO — MAIN ENTRY').toUpperCase();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 32px "Montserrat", "Arial Black", sans-serif';
      ctx.fillText(title.slice(0, 24), sx + sw / 2, cardY + 124);
      ctx.fillStyle = '#fca5a5';
      ctx.font = '800 24px monospace';
      ctx.fillText(sub.slice(0, 26), sx + sw / 2, cardY + 174);

      // Access History Log Rows underneath
      const logY = cardY + 258;
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.roundRect(sx + 24, logY, sw - 48, 178, 16); ctx.fill();
      ctx.textAlign = 'left';
      ctx.fillStyle = '#64748b';
      ctx.font = '700 18px monospace';
      ctx.fillText('RECENT KEYPAD LOG', sx + 44, logY + 34);
      ctx.fillStyle = '#ef4444';
      ctx.font = '800 21px monospace';
      ctx.fillText('• 02:47  CODE #14  MAIN GATE', sx + 44, logY + 82);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '700 21px monospace';
      ctx.fillText('• 02:41  CODE #14  BAY 14 IN', sx + 44, logY + 124);
      ctx.fillStyle = '#64748b';
      ctx.fillText('• STATUS: 2 ACTIVE SESSIONS', sx + 44, logY + 158);
    } else if (mode === 'dial_999') {
      // Glowing 999 Emergency Dialpad + weak 1-bar signal warning
      const title = props.phoneTitle || '999';
      const sub = (props.phoneSub || 'EMERGENCY — WEAK SIGNAL').toUpperCase();

      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 76px "Montserrat", sans-serif';
      ctx.fillText(title.slice(0, 12), sx + sw / 2, sy + 148);

      ctx.fillStyle = '#ef4444';
      ctx.font = '800 22px monospace';
      ctx.fillText(sub.slice(0, 28), sx + sw / 2, sy + 194);

      // 3x4 Keypad Buttons
      const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
      const startKX = sx + 122;
      const startKY = sy + 266;
      const dx = 150, dy = 96;
      for (let k = 0; k < keys.length; k++) {
        const col = k % 3, row = Math.floor(k / 3);
        const kx = startKX + col * dx;
        const ky = startKY + row * dy;
        const isNine = keys[k] === '9';
        ctx.fillStyle = isNine ? 'rgba(239,68,68,0.28)' : 'rgba(30,41,59,0.88)';
        ctx.strokeStyle = isNine ? '#ef4444' : 'rgba(148,163,184,0.25)';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(kx, ky, 38, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f8fafc';
        ctx.font = '800 36px "Montserrat", sans-serif';
        ctx.textBaseline = 'middle';
        ctx.fillText(keys[k], kx, ky + 2);
      }

      // Pulsing tap ripple on 9 key or Call button
      const tapR = 26 + ((t * 1.8) % 1) * 44;
      const tapA = 1 - ((t * 1.8) % 1);
      ctx.strokeStyle = `rgba(250,204,21,${tapA * 0.85})`;
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(startKX + 2 * dx, startKY + 2 * dy, tapR, 0, Math.PI * 2); ctx.stroke();

      // Green emergency Call pill at bottom
      ctx.fillStyle = '#16a34a';
      ctx.beginPath(); ctx.roundRect(sx + sw / 2 - 96, sy + sh - 78, 192, 54, 27); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 24px "Montserrat", sans-serif';
      ctx.fillText('CALL 999', sx + sw / 2, sy + sh - 50);
    } else {
      // 'airtag_ping' — Apple-style tracker chime notification + pulsing concentric sound arcs
      const title = props.phoneTitle || '"CALLUM\'S KEYS"';
      const sub = (props.phoneSub || 'PLAYING SOUND').toUpperCase();

      ctx.fillStyle = '#131d31';
      ctx.strokeStyle = 'rgba(56,189,248,0.45)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(sx + 28, sy + 108, sw - 56, 488, 30);
      ctx.fill();
      ctx.stroke();

      // Concentric glowing sound arcs radiating from white AirTag disc
      const cx = sx + sw / 2;
      const cy = sy + 286;
      for (let w = 0; w < 3; w++) {
        const phWave = ((t * 1.65 + w * 0.33) % 1);
        const rad = 52 + phWave * 118;
        ctx.strokeStyle = `rgba(56,189,248,${(1 - phWave) * 0.85})`;
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.stroke();
      }

      // Glossy white AirTag disc icon
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath(); ctx.arc(cx, cy, 52, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 6;
      ctx.stroke();
      // Key silhouette inside disc
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(cx - 12, cy, 12, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + 26, cy); ctx.moveTo(cx + 16, cy); ctx.lineTo(cx + 16, cy + 10); ctx.moveTo(cx + 24, cy); ctx.lineTo(cx + 24, cy + 10); ctx.stroke();

      // Bold Item Name & PLAYING SOUND crimson status pill
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 34px "Montserrat", "Arial Black", sans-serif';
      ctx.fillText(title.slice(0, 22), cx, sy + 444);

      const pillPulse = 0.78 + 0.22 * Math.sin(t * 14);
      ctx.fillStyle = `rgba(220,38,38,${pillPulse})`;
      ctx.beginPath(); ctx.roundRect(cx - 165, sy + 474, 330, 52, 26); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 23px monospace';
      ctx.fillText(`🔊 ${sub.slice(0, 20)}`, cx, sy + 508);

      // Subtle footer triggered-from-outside note
      ctx.fillStyle = '#94a3b8';
      ctx.font = '700 18px monospace';
      ctx.fillText('TRIGGERED REMOTELY · 3m AWAY', cx, sy + 566);
    }

    // Crisp diagonal OLED glass reflection overlay
    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    ctx.beginPath();
    ctx.moveTo(sx, sy); ctx.lineTo(sx + sw * 0.58, sy);
    ctx.lineTo(sx + sw * 0.16, sy + sh); ctx.lineTo(sx, sy + sh);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // ---- SCENE 3: storage_inside_unit ----
  // Dark corrugated locker interior packed with moving boxes, blinking ceiling PIR sensor, orange gap glow
  function drawStorageInsideUnit(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const shutterTop = 315;
    const shutterBot = 905;
    const wallLeft = 165;
    const wallRight = W - 165;

    // Pitch dark ceiling + floor backdrop
    ctx.fillStyle = '#06080e';
    ctx.fillRect(0, 0, W, H);

    // Perspective concrete floor below shutter
    const floorG = ctx.createLinearGradient(0, shutterBot, 0, H);
    floorG.addColorStop(0, '#1e1c1a');
    floorG.addColorStop(0.35, '#12141a');
    floorG.addColorStop(1, '#06080d');
    ctx.fillStyle = floorG;
    ctx.fillRect(0, shutterBot, W, H - shutterBot);

    // Concrete floor seam lines
    ctx.strokeStyle = 'rgba(2,4,8,0.65)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(W * 0.5, shutterBot); ctx.lineTo(W * 0.5, H);
    ctx.moveTo(0, shutterBot + 170); ctx.lineTo(W, shutterBot + 170);
    ctx.stroke();

    // Closed corrugated steel roller shutter in back
    drawCorrugatedPanel(ctx, wallLeft, shutterTop, wallRight - wallLeft, shutterBot - shutterTop, '#1c2533', '#101621', 28);
    // Steel side roller guide tracks
    ctx.fillStyle = '#0d131d';
    ctx.fillRect(wallLeft, shutterTop, 22, shutterBot - shutterTop);
    ctx.fillRect(wallRight - 22, shutterTop, 22, shutterBot - shutterTop);
    // Interior steel slide latch bar
    ctx.fillStyle = '#334155';
    ctx.fillRect(wallRight - 140, shutterBot - 115, 118, 22);

    // Perspective Left & Right corrugated steel partition walls
    for (const side of [-1, 1]) {
      const innerX = side < 0 ? wallLeft : wallRight;
      const outerX = side < 0 ? 0 : W;
      ctx.fillStyle = '#111824';
      ctx.beginPath();
      ctx.moveTo(outerX, 0); ctx.lineTo(innerX, shutterTop);
      ctx.lineTo(innerX, shutterBot); ctx.lineTo(outerX, 1520);
      ctx.closePath();
      ctx.fill();
      // Vertical corrugated steel shadow ribs along side walls
      ctx.strokeStyle = '#070b12';
      ctx.lineWidth = 6;
      for (let k = 1; k <= 4; k++) {
        const rx = lerp(outerX, innerX, k / 5);
        const rt = lerp(0, shutterTop, k / 5);
        const rb = lerp(1520, shutterBot, k / 5);
        ctx.beginPath(); ctx.moveTo(rx, rt); ctx.lineTo(rx, rb); ctx.stroke();
      }
    }

    // Ominous sodium-orange hallway light seeping under the closed steel shutter!
    const underLight = ctx.createLinearGradient(0, shutterBot, 0, shutterBot + 310);
    underLight.addColorStop(0, 'rgba(251,146,60,0.68)');
    underLight.addColorStop(0.28, 'rgba(234,88,12,0.22)');
    underLight.addColorStop(1, 'rgba(6,8,14,0)');
    ctx.fillStyle = underLight;
    ctx.beginPath();
    ctx.moveTo(wallLeft + 16, shutterBot);
    ctx.lineTo(wallRight - 16, shutterBot);
    ctx.lineTo(W, shutterBot + 320);
    ctx.lineTo(0, shutterBot + 320);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fed7aa';
    ctx.fillRect(wallLeft + 18, shutterBot - 3, wallRight - wallLeft - 36, 7);

    // Overhead steel I-beam & Blinking Red PIR Motion Sensor Dome!
    ctx.fillStyle = '#151d2b';
    ctx.fillRect(0, 265, W, 50);
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.roundRect(W * 0.5 - 46, 305, 92, 34, [4, 4, 18, 18]);
    ctx.fill();
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.arc(W * 0.5, 336, 22, 0, Math.PI);
    ctx.fill();

    if (props.sensorBlink !== false) {
      const blinkOn = Math.sin(t * 5.6) > 0.15;
      if (blinkOn) {
        const sGlow = ctx.createRadialGradient(W * 0.5, 336, 4, W * 0.5, 336, 150);
        sGlow.addColorStop(0, 'rgba(239,68,68,0.88)');
        sGlow.addColorStop(0.35, 'rgba(239,68,68,0.22)');
        sGlow.addColorStop(1, 'rgba(239,68,68,0)');
        ctx.fillStyle = sGlow;
        ctx.beginPath(); ctx.arc(W * 0.5, 336, 150, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ef4444';
        ctx.beginPath(); ctx.arc(W * 0.5, 332, 7, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Stacked 3D-shaded cardboard moving boxes (Left stack & Right stack)
    function drawBox(bx, by, bw, bh, label, glowing) {
      ctx.save();
      ctx.fillStyle = '#7b5b3b';
      ctx.fillRect(bx, by, bw, bh);
      // Darker side shadow
      ctx.fillStyle = '#563e26';
      ctx.fillRect(bx + bw * 0.78, by, bw * 0.22, bh);
      // Top packing tape seam
      ctx.fillStyle = '#a3825c';
      ctx.fillRect(bx, by, bw, 16);
      ctx.strokeStyle = '#2e2012';
      ctx.lineWidth = 4;
      ctx.strokeRect(bx, by, bw, bh);

      if (label) {
        ctx.fillStyle = '#1c1917';
        ctx.font = '900 22px "Montserrat", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(label, bx + bw * 0.40, by + bh * 0.56);
      }

      if (glowing) {
        const gPulse = 0.45 + 0.55 * Math.abs(Math.sin(t * 7.5));
        const bg = ctx.createRadialGradient(bx + bw * 0.5, by + 10, 8, bx + bw * 0.5, by + 10, 170);
        bg.addColorStop(0, `rgba(248,250,252,${0.85 * gPulse})`);
        bg.addColorStop(0.35, `rgba(239,68,68,${0.48 * gPulse})`);
        bg.addColorStop(1, 'rgba(239,68,68,0)');
        ctx.fillStyle = bg;
        ctx.beginPath(); ctx.arc(bx + bw * 0.5, by + 10, 170, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    // Left box stack
    drawBox(75, 760, 245, 225, 'WINTER COATS', false);
    drawBox(95, 570, 210, 190, 'KITCHEN', false);
    // Right box stack (with optional pulsing AirTag box!)
    drawBox(755, 755, 250, 230, 'BAY 14', false);
    drawBox(735, 585, 215, 170, 'SPARE KEYS', !!props.boxGlow);

    // Crouching terrified protagonist tucked tightly beside left box stack
    const breath = Math.sin(t * 4.2) * 2.5;
    const tremor = Math.sin(t * 21) * 1.4;
    ctx.save();
    ctx.translate(415 + tremor, 855 + breath);
    // Dark floor shadow
    ctx.fillStyle = 'rgba(2,4,8,0.72)';
    ctx.beginPath(); ctx.ellipse(0, 118, 92, 20, 0, 0, Math.PI * 2); ctx.fill();
    // Pulled-up knees & dark jacket
    ctx.fillStyle = '#18202c';
    ctx.beginPath(); ctx.roundRect(-62, -45, 124, 155, 34); ctx.fill();
    // Subtle orange rim light from shutter crack along back/knees
    ctx.strokeStyle = 'rgba(251,146,60,0.42)';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 15, 62, -0.7, 0.9); ctx.stroke();
    // Head + dark hoodie/beanie + wide terrified eyes staring toward shutter/sensor
    ctx.fillStyle = '#b4947e';
    ctx.beginPath(); ctx.ellipse(4, -76, 36, 42, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.arc(4, -86, 38, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
    for (const ex of [-9, 17]) {
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath(); ctx.ellipse(ex, -74, 7.5, 8.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#020617';
      ctx.beginPath(); ctx.arc(ex + 1, -74, 3.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    drawDustMotes(ctx, t, 32, 320, 960, 'rgba(253,186,116,0.22)');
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
