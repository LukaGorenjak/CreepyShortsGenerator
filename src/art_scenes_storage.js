// ============================================================================
// BEHIND THE LATCH — LOCKER BAY 14 Bespoke 2D Flat-Vector Storage Scenes (v4.7.2)
// 6 gritty editorial 2D horror scenes (1080x1920, focal y:260..1020)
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

  // Horizontal corrugated steel roller-shutter ribs + subtle metallic highlight helper
  function drawCorrugatedPanel(ctx, x, y, w, h, baseHex, darkHex, ribSpacing) {
    const step = ribSpacing || 26;
    ctx.fillStyle = baseHex;
    ctx.fillRect(x, y, w, h);
    for (let ry = y; ry < y + h; ry += step) {
      ctx.fillStyle = darkHex;
      ctx.fillRect(x, ry, w, Math.max(4, step * 0.36));
      ctx.fillStyle = 'rgba(255,255,255,0.065)';
      ctx.fillRect(x, ry + Math.max(4, step * 0.36), w, 2.5);
    }
  }

  // Realistic tall gaunt trenchcoat auditor silhouette with striding boots & bolt-cutters
  function drawMenacingAuditorSilhouette(ctx, sx, feetY, scale, p, t, opts) {
    const o = opts || {};
    const stride = Math.sin(p * Math.PI * 3.2);
    const leftLift = Math.max(0, stride) * 10;
    const rightLift = Math.max(0, -stride) * 10;
    const bobY = Math.abs(stride) * 5;
    const rimCol = o.rimColor || 'rgba(186,230,253,0.34)';

    ctx.save();
    ctx.translate(sx, feetY);
    ctx.scale(scale, scale);

    // Grounded dark cast shadow + glistening wet floor reflection
    const castG = ctx.createLinearGradient(0, 0, 0, 270);
    castG.addColorStop(0, 'rgba(2,4,8,0.92)');
    castG.addColorStop(1, 'rgba(2,4,8,0)');
    ctx.fillStyle = castG;
    ctx.beginPath();
    ctx.moveTo(-46, 0); ctx.lineTo(46, 0);
    ctx.lineTo(138, 260); ctx.lineTo(-138, 260);
    ctx.closePath();
    ctx.fill();

    // Striding legs & heavy work boots (left leg forward/back, right counter-step)
    const lx = -22 + stride * 12;
    const rx = 22 - stride * 12;
    ctx.fillStyle = '#06090f';
    // Left trouser & boot
    ctx.beginPath();
    ctx.moveTo(-26, -165 - bobY); ctx.lineTo(-6, -165 - bobY);
    ctx.lineTo(lx + 11, -14 - leftLift); ctx.lineTo(lx - 13, -14 - leftLift);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.roundRect(lx - 18, -22 - leftLift, 34, 22, [8, 8, 3, 3]);
    ctx.fill();
    // Right trouser & boot
    ctx.beginPath();
    ctx.moveTo(6, -165 - bobY); ctx.lineTo(26, -165 - bobY);
    ctx.lineTo(rx + 13, -14 - rightLift); ctx.lineTo(rx - 11, -14 - rightLift);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.roundRect(rx - 16, -22 - rightLift, 34, 22, [8, 8, 3, 3]);
    ctx.fill();

    // Floor contact shadows under boots
    ctx.fillStyle = 'rgba(0,0,0,0.9)';
    ctx.beginPath();
    ctx.ellipse(lx, 2, 22, 6, 0, 0, Math.PI * 2);
    ctx.ellipse(rx, 2, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Structured long dark trenchcoat with angular broad shoulders & flared lower hem
    ctx.save();
    ctx.translate(0, -bobY);
    ctx.fillStyle = '#090d15';
    ctx.beginPath();
    ctx.moveTo(-64, -125); // lower hem flare left
    ctx.lineTo(-56, -240);
    ctx.lineTo(-76, -296); // sharp angular left shoulder
    ctx.lineTo(-28, -314); // upturned storm collar left
    ctx.lineTo(28, -314);  // upturned storm collar right
    ctx.lineTo(76, -296);  // sharp angular right shoulder
    ctx.lineTo(56, -240);
    ctx.lineTo(64, -125);  // lower hem flare right
    ctx.lineTo(6, -138);   // coat center slit
    ctx.lineTo(-6, -138);
    ctx.closePath();
    ctx.fill();

    // Subtle coat lapel & shoulder rim highlight catching overhead fluorescent / exit light
    ctx.strokeStyle = rimCol;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-75, -294); ctx.lineTo(-28, -313);
    ctx.moveTo(28, -313); ctx.lineTo(75, -294);
    ctx.stroke();

    // Left arm hanging stiffly at side
    ctx.fillStyle = '#070a12';
    ctx.beginPath();
    ctx.moveTo(-74, -292); ctx.lineTo(-86, -182); ctx.lineTo(-62, -180); ctx.lineTo(-54, -264);
    ctx.closePath(); ctx.fill();

    // Right arm holding recognizable heavy steel bolt-cutters low at hip
    ctx.beginPath();
    ctx.moveTo(74, -292); ctx.lineTo(86, -186); ctx.lineTo(64, -184); ctx.lineTo(54, -264);
    ctx.closePath(); ctx.fill();

    ctx.save();
    ctx.translate(76, -184);
    ctx.rotate(0.18 + Math.sin(p * Math.PI * 3.2) * 0.05);
    // Long forged handles (muted crimson-dark steel)
    ctx.strokeStyle = '#7f1d1d';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-4, -10); ctx.lineTo(-10, 62);
    ctx.moveTo(5, -10); ctx.lineTo(13, 62);
    ctx.stroke();
    // Heavy bolted steel cutting jaws silhouette catching cold glint
    ctx.fillStyle = '#64748b';
    ctx.beginPath();
    ctx.moveTo(-14, 58); ctx.lineTo(16, 58); ctx.lineTo(11, 86); ctx.lineTo(2, 102); ctx.lineTo(-7, 86);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#090d16'; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();

    // Gaunt angular head with slight eerie tilt (0.09 rad — NOT a bowling-pin oval!)
    ctx.save();
    ctx.translate(0, -348);
    ctx.rotate(0.09 + Math.sin(t * 1.4) * 0.02);
    ctx.fillStyle = '#0c111b';
    ctx.beginPath();
    ctx.moveTo(0, -38);
    ctx.bezierCurveTo(25, -38, 28, -14, 24, 6);
    ctx.lineTo(18, 26); // angular gaunt jawline
    ctx.lineTo(0, 35);  // sharp chin
    ctx.lineTo(-18, 26);
    ctx.lineTo(-24, 6);
    ctx.bezierCurveTo(-28, -14, -25, -38, 0, -38);
    ctx.closePath();
    ctx.fill();
    // Subtle cheek/skull rim glint
    ctx.strokeStyle = rimCol;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, -14, 24, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();

    // Faint pinpoint icy-cyan eyes when close
    if (o.showEyeGlint) {
      ctx.fillStyle = '#8EB4B2';
      ctx.beginPath();
      ctx.arc(-9, -6, 2.8, 0, Math.PI * 2);
      ctx.arc(9, -6, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // STRICTLY ONLY draw yellow lanyard if explicitly enabled (`props.yellowLanyard === true`)!
    if (o.yellowLanyard === true) {
      const lanSway = Math.sin(t * 3.4) * 5;
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(-42, -206);
      ctx.quadraticCurveTo(-56 + lanSway, -162, -46 + lanSway, -124);
      ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-56 + lanSway, -126, 20, 28);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(-54 + lanSway, -124, 16, 6);
    }

    ctx.restore(); // end bobY
    ctx.restore();
  }

  // ---- SCENE 1: storage_corridor_lights ----
  // 1-pt perspective steel corridor + animated sequential lights-off + lowAngleDark wet-floor variant
  function drawStorageCorridorLights(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const flick = flickerVal(t, props.flickerLight !== false);
    const targetBay = String(props.bayNumber || '14');

    // Animate tube-by-tube snap-off across beatProgress when lightsOffRange: [a, b] is supplied!
    let lightsOff;
    if (Array.isArray(props.lightsOffRange) && props.lightsOffRange.length >= 2) {
      lightsOff = clamp(Math.floor(lerp(props.lightsOffRange[0], props.lightsOffRange[1] + 0.99, p)), 0, 6);
    } else {
      lightsOff = clamp(Math.round(props.lightsOffCount ?? Math.floor(p * 4)), 0, 6);
    }

    // VARIANT B: Dramatic low floor-level dark corridor with glistening green EXIT reflection (c3_b3!)
    if (props.lowAngleDark) {
      ctx.fillStyle = '#04070c';
      ctx.fillRect(0, 0, W, H);

      const vx = 540, vy = 560;
      const farW = 180, farH = 225;
      const farX = vx - farW / 2, farY = vy - farH * 0.65;

      // Dark moody steel ceiling & flanking corrugated walls catching faint green exit bounce
      const ceilG = ctx.createLinearGradient(0, 0, 0, farY);
      ceilG.addColorStop(0, '#09101a');
      ceilG.addColorStop(1, '#04070c');
      ctx.fillStyle = ceilG;
      ctx.fillRect(0, 0, W, farY + 40);

      // Wet dark concrete floor filling lower 65% with green EXIT specular streak!
      const floorTop = farY + farH;
      const floorG = ctx.createLinearGradient(0, floorTop, 0, H);
      floorG.addColorStop(0, '#0a1418');
      floorG.addColorStop(0.35, '#0c181d');
      floorG.addColorStop(1, '#05080d');
      ctx.fillStyle = floorG;
      ctx.fillRect(0, floorTop, W, H - floorTop);

      // Perspective dark corrugated shutter walls on left & right with subtle cyan-green rim edges
      for (const side of [-1, 1]) {
        const outerX = side < 0 ? 0 : W;
        const innerX = side < 0 ? farX : farX + farW;
        ctx.fillStyle = '#0a111a';
        ctx.beginPath();
        ctx.moveTo(outerX, 40); ctx.lineTo(innerX, farY);
        ctx.lineTo(innerX, floorTop); ctx.lineTo(outerX, 1340);
        ctx.closePath(); ctx.fill();

        // Subtle perspective steel bay dividers & corrugated ribs catching faint emerald glow
        ctx.strokeStyle = 'rgba(52,211,153,0.14)';
        ctx.lineWidth = 3;
        for (const d of [0.22, 0.48, 0.76]) {
          const px = lerp(innerX, outerX, d);
          const pt = lerp(farY, 40, d);
          const pb = lerp(floorTop, 1340, d);
          ctx.beginPath(); ctx.moveTo(px, pt); ctx.lineTo(px, pb); ctx.stroke();
        }
      }

      // Glowing Green Fire EXIT Sign at far end + atmospheric emerald haze!
      const exitGlow = ctx.createRadialGradient(vx, farY + 34, 8, vx, farY + 80, 340);
      exitGlow.addColorStop(0, `rgba(74,222,128,${0.55 * flick})`);
      exitGlow.addColorStop(0.42, `rgba(16,185,129,${0.18 * flick})`);
      exitGlow.addColorStop(1, 'rgba(4,7,12,0)');
      ctx.fillStyle = exitGlow;
      ctx.fillRect(vx - 340, farY - 120, 680, 480);

      ctx.fillStyle = '#052e16';
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 3;
      ctx.fillRect(vx - 46, farY + 18, 92, 32);
      ctx.strokeRect(vx - 46, farY + 18, 92, 32);
      ctx.fillStyle = '#bbf7d0';
      ctx.font = '900 20px "Montserrat", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('EXIT', vx, farY + 35);

      // Glistening wet concrete reflection pool of the green EXIT sign down center aisle!
      const puddleG = ctx.createLinearGradient(0, floorTop, 0, 1180);
      puddleG.addColorStop(0, `rgba(52,211,153,${0.32 * flick})`);
      puddleG.addColorStop(0.45, `rgba(16,185,129,${0.18 * flick})`);
      puddleG.addColorStop(1, 'rgba(4,7,12,0)');
      ctx.fillStyle = puddleG;
      ctx.beginPath();
      ctx.moveTo(vx - 44, floorTop); ctx.lineTo(vx + 44, floorTop);
      ctx.lineTo(vx + 225, 1180); ctx.lineTo(vx - 225, 1180);
      ctx.closePath(); ctx.fill();

      // Horizontal glistening water-sheen shimmer streaks on concrete floor
      ctx.strokeStyle = 'rgba(110,231,183,0.18)';
      ctx.lineWidth = 3;
      for (let i = 0; i < 9; i++) {
        const ry = floorTop + 32 + i * 54;
        const rw = 42 + i * 26;
        ctx.beginPath(); ctx.moveTo(vx - rw, ry); ctx.lineTo(vx + rw, ry); ctx.stroke();
      }

      // Approaching menacing trenchcoat silhouette striding down wet corridor toward camera!
      const strideNear = lerp(0.54, 0.94, easeOutCubic(p));
      const silScale = lerp(0.68, 1.32, strideNear);
      const feetY = lerp(floorTop + 85, 1020, strideNear);
      drawMenacingAuditorSilhouette(ctx, vx, feetY, silScale, p, t, {
        rimColor: 'rgba(110,231,183,0.42)',
        showEyeGlint: true,
        yellowLanyard: props.yellowLanyard === true
      });

      drawDustMotes(ctx, t, 32, 200, 1020, 'rgba(110,231,183,0.22)');
      return;
    }

    // STANDARD 1-POINT PERSPECTIVE CORRIDOR
    ctx.fillStyle = '#05070c';
    ctx.fillRect(0, 0, W, H);

    const vx = 540;
    const vy = 640;

    const farW = 152, farH = 210;
    const farX = vx - farW / 2;
    const farY = vy - farH * 0.56;
    ctx.fillStyle = lightsOff >= 5 ? '#06080f' : '#121a28';
    ctx.fillRect(farX, farY, farW, farH);
    ctx.fillStyle = lightsOff >= 6 ? 'rgba(34,197,94,0.45)' : 'rgba(34,197,94,0.88)';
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

    // Concrete floor seam + yellow aisle boundary lines
    ctx.strokeStyle = 'rgba(2,6,14,0.55)';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(vx, farY + farH); ctx.lineTo(vx, H); ctx.stroke();

    ctx.strokeStyle = lightsOff >= 6 ? 'rgba(234,179,8,0.14)' : 'rgba(234,179,8,0.36)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(farX + 16, farY + farH); ctx.lineTo(135, H);
    ctx.moveTo(farX + farW - 16, farY + farH); ctx.lineTo(W - 135, H);
    ctx.stroke();

    // Perspective left & right corrugated roller-shutter bays (10..14)
    const bayNumsLeft = ['10', '11', '12', '13', '14'];
    const bayNumsRight = ['09', '11B', '12B', '13B', '15'];
    const depths = [0.0, 0.14, 0.30, 0.50, 0.74, 1.0];

    for (const side of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        const d0 = depths[i];
        const d1 = depths[i + 1];
        const x0 = side < 0 ? lerp(farX, 0, d0) : lerp(farX + farW, W, d0);
        const x1 = side < 0 ? lerp(farX, 0, d1) : lerp(farX + farW, W, d1);
        const topY0 = lerp(farY, 80, d0);
        const topY1 = lerp(farY, 80, d1);
        const botY0 = lerp(farY + farH, 1680, d0);
        const botY1 = lerp(farY + farH, 1680, d1);

        const isDarkBay = i < lightsOff;
        const lum = isDarkBay ? 0.22 : (0.54 + d1 * 0.46) * flick;
        const bayLabel = side < 0 ? bayNumsLeft[i] : bayNumsRight[i];
        const isTarget = bayLabel === targetBay;

        ctx.fillStyle = isDarkBay ? '#090d16' : (isTarget ? '#1c2b3a' : '#16212e');
        ctx.beginPath();
        ctx.moveTo(x0, topY0); ctx.lineTo(x1, topY1);
        ctx.lineTo(x1, botY1); ctx.lineTo(x0, botY0);
        ctx.closePath();
        ctx.fill();

        const padT = 0.14, padB = 0.03, padS = 0.10;
        const sx0 = lerp(x0, x1, padS);
        const sx1 = lerp(x0, x1, 1 - padS);
        const st0 = lerp(topY0, botY0, padT);
        const st1 = lerp(topY1, botY1, padT);
        const sb0 = lerp(topY0, botY0, 1 - padB);
        const sb1 = lerp(topY1, botY1, 1 - padB);

        const rBase = isTarget ? Math.round(186 * lum) : Math.round(52 * lum);
        const gBase = isTarget ? Math.round(92 * lum) : Math.round(84 * lum);
        const bBase = isTarget ? Math.round(36 * lum) : Math.round(108 * lum);
        ctx.fillStyle = `rgb(${rBase},${gBase},${bBase})`;
        ctx.beginPath();
        ctx.moveTo(sx0, st0); ctx.lineTo(sx1, st1);
        ctx.lineTo(sx1, sb1); ctx.lineTo(sx0, sb0);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = `rgba(4,7,14,${isDarkBay ? 0.72 : 0.48})`;
        ctx.lineWidth = Math.max(1.5, d1 * 4);
        for (let r = 1; r < 9; r++) {
          const rf = r / 9;
          ctx.beginPath();
          ctx.moveTo(sx0, lerp(st0, sb0, rf));
          ctx.lineTo(sx1, lerp(st1, sb1, rf));
          ctx.stroke();
        }

        ctx.strokeStyle = '#05070c';
        ctx.lineWidth = Math.max(2, d1 * 7);
        ctx.beginPath(); ctx.moveTo(x1, topY1); ctx.lineTo(x1, botY1); ctx.stroke();

        // Stenciled bay number plaque clearly below top-left Minimal HUD clock band
        const midX = (sx0 + sx1) * 0.5;
        const midTopY = (topY0 + topY1) * 0.5;
        const midStY = (st0 + st1) * 0.5;
        const midSbY = (sb0 + sb1) * 0.5;
        const lblY = isTarget ? lerp(midStY, midSbY, 0.16) : (midTopY + midStY) * 0.52;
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

    // 6 Sequential Overhead Ceiling Fluorescent Tubes snapping off tube-by-tube!
    for (let i = 0; i < 6; i++) {
      const df = i / 5.2;
      const ly = lerp(farY - 12, 135, df * df * 0.7 + df * 0.3);
      const lw = lerp(46, 360, df);
      const lh = lerp(6, 20, df);
      const isOff = i < lightsOff;

      ctx.fillStyle = '#0f172a';
      ctx.fillRect(vx - lw / 2 - 8, ly - lh / 2 - 4, lw + 16, lh + 8);

      if (!isOff) {
        const tubeFlick = i === lightsOff ? flick : 1.0;
        const coneR = lerp(120, 620, df);
        const glow = ctx.createRadialGradient(vx, ly, lw * 0.12, vx, ly + coneR * 0.48, coneR);
        glow.addColorStop(0, `rgba(224,242,254,${0.44 * tubeFlick})`);
        glow.addColorStop(0.45, `rgba(253,224,71,${0.12 * tubeFlick})`);
        glow.addColorStop(1, 'rgba(5,7,12,0)');
        ctx.fillStyle = glow;
        ctx.fillRect(vx - coneR, ly - 40, coneR * 2, coneR * 1.4);

        ctx.fillStyle = `rgba(240,249,255,${0.95 * tubeFlick})`;
        ctx.fillRect(vx - lw / 2, ly - lh / 2, lw, lh);
      } else {
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(vx - lw / 2, ly - lh / 2, lw, lh);
      }
    }

    // Approaching menacing trenchcoat silhouette striding forward across beatProgress!
    if (props.silhouetteNear === true || (props.silhouetteNear !== false && lightsOff >= 2)) {
      const nearFactor = props.silhouetteNear === true
        ? lerp(0.58, 0.96, easeOutCubic(p))
        : lerp(0.24, 0.48, p);
      const silScale = lerp(0.36, 1.08, nearFactor);
      const feetY = lerp(farY + farH + 28, 1020, nearFactor);
      drawMenacingAuditorSilhouette(ctx, vx, feetY, silScale, p, t, {
        rimColor: 'rgba(186,230,253,0.34)',
        showEyeGlint: props.silhouetteNear === true,
        yellowLanyard: props.yellowLanyard === true
      });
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
          lines.push(word);
          current = '';
        }
        if (lines.length >= limit - 1 && current) {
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
  // Sleek tall OLED smartphone (416x816) + full forearm extending past bottom edge + bold legible log
  function drawStorageKeypadPhone(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const mode = props.phoneMode || 'gate_alert';

    drawCorrugatedPanel(ctx, 0, 0, W, H, '#080c15', '#04060b', 44);

    const floorGlow = ctx.createLinearGradient(0, H - 360, 0, H);
    floorGlow.addColorStop(0, 'rgba(234,88,12,0)');
    floorGlow.addColorStop(1, 'rgba(234,88,12,0.16)');
    ctx.fillStyle = floorGlow;
    ctx.fillRect(0, H - 360, W, 360);

    const shakeX = Math.sin(t * 17) * 2.6 + Math.cos(t * 29) * 1.1;
    const shakeY = Math.cos(t * 15) * 2.4;
    const tilt = -0.032 + Math.sin(t * 2.2) * 0.004;

    const pw = 416;
    const ph = 816;
    const cx = 540 + shakeX;
    const cy = 623 + shakeY;

    const glowTint = mode === 'gate_alert'
      ? 'rgba(239,68,68,0.26)'
      : (mode === 'airtag_ping' ? 'rgba(56,189,248,0.28)' : 'rgba(148,163,184,0.20)');
    const rimTint = mode === 'gate_alert'
      ? 'rgba(248,113,113,0.58)'
      : (mode === 'airtag_ping' ? 'rgba(125,211,252,0.62)' : 'rgba(203,213,225,0.44)');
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

    // 1. REALISTIC HAND & FOREARM EXTENDING CLEANLY PAST BOTTOM CANVAS EDGE (NEVER severed mid-frame!)
    ctx.save();
    // Dark charcoal jacket sleeve & wrist extending down to y = +1450 (well past H=1920!)
    const sleeveG = ctx.createLinearGradient(px - 220, py + 520, px + 160, ph * 0.5 + 980);
    sleeveG.addColorStop(0, '#18202f');
    sleeveG.addColorStop(0.45, '#0f1521');
    sleeveG.addColorStop(1, '#070a10');
    ctx.fillStyle = sleeveG;
    ctx.strokeStyle = '#04060a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(px - 290, ph * 0.5 + 980);
    ctx.lineTo(px - 92, py + 495);
    ctx.quadraticCurveTo(px - 54, py + 435, px + 18, py + 460);
    ctx.lineTo(px + 205, py + ph + 30);
    ctx.lineTo(px + 250, ph * 0.5 + 980);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle ribbed jacket cuff seam near wrist
    ctx.strokeStyle = 'rgba(148,163,184,0.18)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(px - 102, py + 760);
    ctx.quadraticCurveTo(px + 60, py + 815, px + 215, py + 790);
    ctx.stroke();

    // Sculpted palm heel cupping bottom of phone
    ctx.fillStyle = '#332928';
    ctx.beginPath();
    ctx.moveTo(px - 58, py + 495);
    ctx.quadraticCurveTo(px - 72, py + 660, px - 12, py + ph + 32);
    ctx.quadraticCurveTo(px + 130, py + ph + 64, px + 245, py + ph + 16);
    ctx.quadraticCurveTo(px + 305, py + ph - 40, px + pw + 24, py + 530);
    ctx.lineTo(px + pw - 20, py + 420);
    ctx.lineTo(px - 20, py + 435);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 2. PHYSICAL HARDWARE SIDE BUTTONS
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.roundRect(px - 6, py + 138, 8, 34, 3);
    ctx.roundRect(px - 6, py + 196, 8, 64, 3);
    ctx.roundRect(px - 6, py + 274, 8, 64, 3);
    ctx.roundRect(px + pw - 2, py + 220, 8, 92, 3);
    ctx.fill();

    // 3. SLEEK BRUSHED-TITANIUM OUTER CHASSIS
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

    ctx.strokeStyle = 'rgba(226,232,240,0.34)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(px + 2, py + 2, pw - 4, ph - 4, 52);
    ctx.stroke();

    const sx = px + 12, sy = py + 12, sw = pw - 24, sh = ph - 24;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(sx, sy, sw, sh, 44);
    ctx.fillStyle = '#070d18';
    ctx.fill();
    ctx.clip();

    const scrG = ctx.createLinearGradient(sx, sy, sx, sy + sh);
    scrG.addColorStop(0, '#0d1628');
    scrG.addColorStop(1, '#060a13');
    ctx.fillStyle = scrG;
    ctx.fillRect(sx, sy, sw, sh);

    // Dynamic Island
    ctx.fillStyle = '#020409';
    ctx.beginPath(); ctx.roundRect(sx + sw / 2 - 56, sy + 14, 112, 26, 13); ctx.fill();
    ctx.fillStyle = 'rgba(56,189,248,0.28)';
    ctx.beginPath(); ctx.arc(sx + sw / 2 + 30, sy + 27, 4.5, 0, Math.PI * 2); ctx.fill();

    // iOS Status Bar
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '800 19px "Montserrat", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('2:47', sx + 28, sy + 28);

    for (let b = 0; b < 4; b++) {
      ctx.fillStyle = b === 0 ? (mode === 'dial_999' ? '#ef4444' : '#e2e8f0') : 'rgba(148,163,184,0.24)';
      ctx.fillRect(sx + sw - 102 + b * 8, sy + 32 - b * 3.5, 5, 6 + b * 3.5);
    }
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(sx + sw - 58, sy + 19, 32, 16, 4); ctx.stroke();
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(sx + sw - 25, sy + 24, 3, 6);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(sx + sw - 55, sy + 22, 7, 10);

    if (mode === 'gate_alert') {
      ctx.fillStyle = 'rgba(17,28,48,0.92)';
      ctx.fillRect(sx, sy + 54, sw, 58);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '800 16px monospace';
      ctx.textAlign = 'left';
      ctx.fillText('SELF-STORE GATE', sx + 20, sy + 84);

      const dotPulse = Math.sin(t * 7) > -0.2 ? 1 : 0.3;
      ctx.fillStyle = 'rgba(20,83,45,0.52)';
      ctx.beginPath(); ctx.roundRect(sx + sw - 144, sy + 68, 126, 30, 15); ctx.fill();
      ctx.fillStyle = `rgba(34,197,94,${dotPulse})`;
      ctx.beginPath(); ctx.arc(sx + sw - 129, sy + 83, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#4ade80';
      ctx.font = '800 13px monospace';
      ctx.fillText('OCCUPIED', sx + sw - 117, sy + 84);

      // Pulsing Crimson Alert Banner Card
      const cardPulse = 0.86 + 0.14 * Math.sin(t * 9);
      const cardX = sx + 18, cardY = sy + 132, cardW = sw - 36, cardH = 262;
      ctx.fillStyle = `rgba(127,29,29,${0.64 * cardPulse})`;
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.roundRect(cardX, cardY, cardW, cardH, 22); ctx.fill(); ctx.stroke();

      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.moveTo(sx + sw / 2, cardY + 22);
      ctx.lineTo(sx + sw / 2 - 24, cardY + 64);
      ctx.lineTo(sx + sw / 2 + 24, cardY + 64);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 26px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', sx + sw / 2, cardY + 50);

      const title = (props.phoneTitle || 'GATE CODE #14 USED').toUpperCase();
      const sub = (props.phoneSub || '12s AGO — MAIN ENTRY').toUpperCase();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 28px "Montserrat", "Arial Black", sans-serif';
      const nextY = drawWrappedCenterText(ctx, title, sx + sw / 2, cardY + 104, cardW - 28, 35, 3);
      ctx.fillStyle = '#fca5a5';
      ctx.font = '800 21px monospace';
      drawWrappedCenterText(ctx, sub, sx + sw / 2, Math.max(nextY + 10, cardY + 184), cardW - 28, 28, 2);

      // ENLARGED BOLD HIGH-CONTRAST ACCESS LOG (22-24px immediately readable on mobile!)
      const logY = cardY + cardH + 24;
      ctx.fillStyle = 'rgba(15,23,42,0.95)';
      ctx.strokeStyle = 'rgba(71,85,105,0.75)';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.roundRect(cardX, logY, cardW, 232, 18); ctx.fill(); ctx.stroke();
      ctx.textAlign = 'left';
      ctx.fillStyle = '#94a3b8';
      ctx.font = '900 18px monospace';
      ctx.fillText('ACCESS LOG', cardX + 20, logY + 34);

      ctx.fillStyle = '#f87171';
      ctx.font = '900 23px "Montserrat", monospace';
      ctx.fillText('02:47 · GATE #14', cardX + 20, logY + 86, cardW - 38);

      ctx.fillStyle = '#e2e8f0';
      ctx.font = '800 22px "Montserrat", monospace';
      ctx.fillText('02:41 · BAY 14 IN', cardX + 20, logY + 140, cardW - 38);

      ctx.fillStyle = '#fbbf24';
      ctx.font = '900 22px "Montserrat", monospace';
      ctx.fillText('2 ACTIVE SESSIONS', cardX + 20, logY + 194, cardW - 38);
    } else if (mode === 'dial_999') {
      const title = String(props.phoneTitle || '999').toUpperCase();
      const sub = String(props.phoneSub || 'EMERGENCY — WEAK SIGNAL').toUpperCase();

      ctx.fillStyle = '#ffffff';
      ctx.font = title.length <= 6
        ? '900 68px "Montserrat", sans-serif'
        : '900 34px "Montserrat", "Arial Black", sans-serif';
      const subY = drawWrappedCenterText(ctx, title, sx + sw / 2, sy + 124, sw - 48, 42, 2);

      ctx.fillStyle = '#ef4444';
      ctx.font = '800 18px monospace';
      drawWrappedCenterText(ctx, sub, sx + sw / 2, Math.max(subY + 18, sy + 178), sw - 48, 24, 2);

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

      const tapR = 24 + ((t * 1.8) % 1) * 38;
      const tapA = 1 - ((t * 1.8) % 1);
      ctx.strokeStyle = `rgba(250,204,21,${tapA * 0.85})`;
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(startKX + 2 * dx, startKY + 2 * dy, tapR, 0, Math.PI * 2); ctx.stroke();

      const callY = sy + sh - 102;
      ctx.fillStyle = '#16a34a';
      ctx.beginPath(); ctx.roundRect(sx + sw / 2 - 86, callY - 28, 172, 56, 28); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 22px "Montserrat", sans-serif';
      ctx.fillText('CALL 999', sx + sw / 2, callY + 1);
    } else {
      const title = String(props.phoneTitle || '"CALLUM\'S KEYS"').toUpperCase();
      const sub = String(props.phoneSub || 'PLAYING SOUND').toUpperCase();

      const cardX = sx + 22, cardY = sy + 96, cardW = sw - 44, cardH = 584;
      ctx.fillStyle = 'rgba(17,28,46,0.92)';
      ctx.strokeStyle = 'rgba(56,189,248,0.45)';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.roundRect(cardX, cardY, cardW, cardH, 30); ctx.fill(); ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = '#38bdf8';
      ctx.font = '800 16px monospace';
      ctx.fillText('FIND MY · TRACKER ALERT', sx + sw / 2, cardY + 38);

      const discX = sx + sw / 2;
      const discY = cardY + 185;
      for (let w = 0; w < 3; w++) {
        const phWave = ((t * 1.65 + w * 0.33) % 1);
        const rad = 46 + phWave * 102;
        ctx.strokeStyle = `rgba(56,189,248,${(1 - phWave) * 0.85})`;
        ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.arc(discX, discY, rad, 0, Math.PI * 2); ctx.stroke();
      }

      ctx.fillStyle = '#f8fafc';
      ctx.beginPath(); ctx.arc(discX, discY, 48, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 5.5;
      ctx.beginPath(); ctx.arc(discX - 11, discY, 11, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(discX, discY); ctx.lineTo(discX + 24, discY);
      ctx.moveTo(discX + 14, discY); ctx.lineTo(discX + 14, discY + 9);
      ctx.moveTo(discX + 22, discY); ctx.lineTo(discX + 22, discY + 9);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 26px "Montserrat", "Arial Black", sans-serif';
      const afterTitleY = drawWrappedCenterText(ctx, title, discX, cardY + 344, cardW - 36, 34, 2);

      const pillY = Math.max(afterTitleY + 24, cardY + 414);
      const pillPulse = 0.80 + 0.20 * Math.sin(t * 14);
      ctx.fillStyle = `rgba(220,38,38,${pillPulse})`;
      ctx.beginPath(); ctx.roundRect(cardX + 24, pillY - 24, cardW - 48, 48, 24); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 18px monospace';
      drawWrappedCenterText(ctx, sub, discX, pillY + 1, cardW - 72, 22, 1);

      const eqY = pillY + 56;
      for (let b = -2; b <= 2; b++) {
        const bh = 10 + Math.abs(Math.sin(t * 14 + b * 1.3)) * 26;
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath(); ctx.roundRect(discX + b * 16 - 4, eqY - bh / 2, 8, bh, 4); ctx.fill();
      }

      ctx.fillStyle = '#94a3b8';
      ctx.font = '800 16px monospace';
      ctx.fillText('TRIGGERED REMOTELY · 3m', discX, cardY + cardH - 34, cardW - 32);
    }

    ctx.fillStyle = 'rgba(226,232,240,0.45)';
    ctx.beginPath(); ctx.roundRect(sx + sw / 2 - 66, sy + sh - 18, 132, 5, 2.5); ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.038)';
    ctx.beginPath();
    ctx.moveTo(sx, sy); ctx.lineTo(sx + sw * 0.62, sy);
    ctx.lineTo(sx + sw * 0.14, sy + sh); ctx.lineTo(sx, sy + sh);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 4. CLEARLY SCULPTED THUMB + 3 CURLED FINGERTIPS WITH KNUCKLE SHADING & SCREEN RIM LIGHT
    ctx.save();
    // Tapered left thumb wrapping lower-left bezel
    const thumbG = ctx.createLinearGradient(px - 45, py + 520, px + 34, py + 520);
    thumbG.addColorStop(0, '#2a201f');
    thumbG.addColorStop(0.65, '#4c3a35');
    thumbG.addColorStop(1, '#6f554c');
    ctx.fillStyle = thumbG;
    ctx.strokeStyle = '#07090f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(px - 28, py + 472);
    ctx.bezierCurveTo(px + 28, py + 474, px + 42, py + 536, px + 24, py + 584);
    ctx.bezierCurveTo(px + 8, py + 622, px - 30, py + 638, px - 58, py + 598);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = rimTint;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(px + 6, py + 482);
    ctx.quadraticCurveTo(px + 34, py + 532, px + 18, py + 580);
    ctx.stroke();

    // 3 Sculpted curled fingertips gripping right metallic bezel clearly
    const fingerSpecs = [
      { y: py + 338, w: 46, h: 56, rot: -0.14 },
      { y: py + 412, w: 50, h: 60, rot: -0.07 },
      { y: py + 488, w: 44, h: 52, rot: 0.0 }
    ];
    for (const f of fingerSpecs) {
      ctx.save();
      ctx.translate(px + pw + 4, f.y);
      ctx.rotate(f.rot);
      const fg = ctx.createLinearGradient(-f.w, 0, 22, 0);
      fg.addColorStop(0, '#6a524a');
      fg.addColorStop(0.5, '#42332f');
      fg.addColorStop(1, '#1e191b');
      ctx.fillStyle = fg;
      ctx.strokeStyle = '#07090f';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(22, -f.h * 0.44);
      ctx.quadraticCurveTo(-f.w, -f.h * 0.42, -f.w * 0.94, 0);
      ctx.quadraticCurveTo(-f.w, f.h * 0.44, 22, f.h * 0.46);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Knuckle crease line + screen rim highlight on inner fingertip pad
      ctx.strokeStyle = 'rgba(7,9,15,0.45)';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(-f.w * 0.28, -f.h * 0.24); ctx.lineTo(-f.w * 0.24, f.h * 0.24); ctx.stroke();
      ctx.strokeStyle = rimTint;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(-f.w * 0.64, 0, f.h * 0.34, Math.PI * 0.62, Math.PI * 1.38);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    ctx.restore();
  }

  // ---- SCENE 3: storage_inside_unit (5 DISTINCT CINEMATIC CAMERA VARIANTS!) ----
  // unitView: 'wide_crouch' | 'sensor_look_up' | 'behind_boxes_dark' | 'pocket_check_cu' | 'box_shadow_tense'
  function drawStorageInsideUnit(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const view = props.unitView || 'wide_crouch';
    const lightsOut = !!props.lightsOut;
    const sensorBlink = props.sensorBlink !== false && !lightsOut ? true : !!props.sensorBlink;

    // ---- VARIANT 2: sensor_look_up (Grounded crouched Callum behind dark boxes looking UP at unobstructed ceiling red PIR dome) ----
    if (view === 'sensor_look_up') {
      // Seamless dark corrugated unit interior walls & steel ceiling beam
      drawCorrugatedPanel(ctx, 0, 0, W, H, '#0c121e', '#060910', 40);

      // Heavy Industrial Steel Ceiling I-Beam cleanly BELOW the y=335 RULE banner (y=465!)
      ctx.save();
      ctx.translate(540, 465);
      ctx.rotate(-0.04);
      ctx.fillStyle = '#182232';
      ctx.fillRect(-640, -48, 1280, 96);
      ctx.fillStyle = '#090e17';
      ctx.fillRect(-640, 34, 1280, 16);
      ctx.strokeStyle = 'rgba(148,163,184,0.22)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-640, -46); ctx.lineTo(640, -46); ctx.stroke();

      // Prominent Mounted White PIR Motion Sensor Dome (100% unobstructed below RULE banner!)
      const sx = 85, sy = 44;
      ctx.fillStyle = '#cbd5e1';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.roundRect(sx - 68, sy - 8, 136, 54, [8, 8, 26, 26]); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#334155';
      ctx.beginPath(); ctx.arc(sx, sy + 44, 42, 0, Math.PI); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(203,213,225,0.32)';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(sx, sy + 44, 28, 0.15, Math.PI - 0.15); ctx.stroke();

      const blinkOn = sensorBlink && (Math.sin(t * 5.2) > -0.25);
      if (blinkOn) {
        const cone = ctx.createRadialGradient(sx, sy + 44, 8, sx, sy + 240, 440);
        cone.addColorStop(0, 'rgba(239,68,68,0.88)');
        cone.addColorStop(0.28, 'rgba(239,68,68,0.26)');
        cone.addColorStop(1, 'rgba(239,68,68,0)');
        ctx.fillStyle = cone;
        ctx.beginPath();
        ctx.moveTo(sx - 35, sy + 44); ctx.lineTo(sx + 35, sy + 44);
        ctx.lineTo(sx + 280, sy + 520); ctx.lineTo(sx - 280, sy + 520);
        ctx.closePath(); ctx.fill();

        ctx.fillStyle = '#ff2a2a';
        ctx.shadowColor = '#ef4444';
        ctx.shadowBlur = 22;
        ctx.beginPath(); ctx.arc(sx, sy + 40, 12, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
      }
      ctx.restore();

      // Grounded dark stacked moving boxes across lower-right foreground for unit spatial context
      ctx.fillStyle = '#2d2014';
      ctx.strokeStyle = '#090704';
      ctx.lineWidth = 6;
      ctx.fillRect(670, 760, 420, 480);
      ctx.strokeRect(670, 760, 420, 480);
      ctx.fillStyle = '#3f2d1c';
      ctx.beginPath();
      ctx.moveTo(670, 760); ctx.lineTo(740, 710); ctx.lineTo(1090, 710); ctx.lineTo(1090, 760);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Solid dark floor shadow base across bottom so nothing floats
      ctx.fillStyle = '#070a10';
      ctx.fillRect(0, 1020, W, H - 1020);

      // Foreground Lower-Left: Realistic shaded 3/4 crouched Callum looking UP at sensor dome!
      const breath = Math.sin(t * 3.8) * 3;
      ctx.save();
      ctx.translate(310, 955 + breath);
      // Shaded hooded parka shoulders & back (realistic rounded anatomy, NO triangle tent!)
      const coatG = ctx.createLinearGradient(-220, -40, 180, 260);
      coatG.addColorStop(0, '#0b101a');
      coatG.addColorStop(0.65, '#192233');
      coatG.addColorStop(1, blinkOn ? '#3f2228' : '#243044');
      ctx.fillStyle = coatG;
      ctx.strokeStyle = '#04060b';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(-290, 320);
      ctx.bezierCurveTo(-275, 45, -170, -45, -20, -40);
      ctx.bezierCurveTo(115, -35, 195, 55, 225, 320);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Hood fold draped around neck catching crimson rim light
      ctx.fillStyle = '#151d2c';
      ctx.beginPath();
      ctx.ellipse(-36, -42, 102, 58, -0.22, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      // Natural adult head tilted up toward sensor (rounded cranium, realistic subtle nose & brow)
      ctx.save();
      ctx.translate(18, -142);
      ctx.rotate(-0.24);
      const faceG = ctx.createLinearGradient(-56, -70, 68, 45);
      faceG.addColorStop(0, '#141923');
      faceG.addColorStop(0.58, '#665047');
      faceG.addColorStop(1, blinkOn ? '#cf8377' : '#9c7d70');
      ctx.fillStyle = faceG;
      ctx.beginPath();
      ctx.ellipse(0, -6, 62, 76, 0.08, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      // Ribbed dark knit beanie seated cleanly over skull
      ctx.fillStyle = '#101520';
      ctx.beginPath();
      ctx.arc(-8, -32, 66, Math.PI * 0.78, Math.PI * 2.02);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1c2436';
      ctx.beginPath(); ctx.roundRect(-72, -52, 134, 24, 10); ctx.fill(); ctx.stroke();

      // Expressive narrow fearful eye + furrowed brow gazing up at sensor
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath(); ctx.ellipse(26, -12, 14, 7, -0.08, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#090d16';
      ctx.beginPath(); ctx.arc(31, -14, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = blinkOn ? '#fca5a5' : '#ffffff';
      ctx.beginPath(); ctx.arc(33, -15, 1.8, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#090d14'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(10, -25); ctx.lineTo(42, -21); ctx.stroke();
      ctx.restore();

      ctx.restore();
      drawDustMotes(ctx, t, 30, 320, 1000, blinkOn ? 'rgba(248,113,113,0.28)' : 'rgba(148,163,184,0.18)');
      return;
    }

    // ---- VARIANT 3: behind_boxes_dark (Tight dark CU tucked behind solid shaded cardboard box wall, raised forearm & curved hand over mouth!) ----
    if (view === 'behind_boxes_dark') {
      // Deep unlit steel locker interior backdrop (top half only — lower half covered cleanly by foreground boxes!)
      drawCorrugatedPanel(ctx, 0, 0, W, 860, '#070a11', '#030509', 42);

      // Narrow warm sodium-orange rim sliver from right shutter crack
      const sliver = ctx.createLinearGradient(W, 920, 260, 420);
      sliver.addColorStop(0, 'rgba(251,146,60,0.34)');
      sliver.addColorStop(0.5, 'rgba(234,88,12,0.12)');
      sliver.addColorStop(1, 'rgba(6,8,14,0)');
      ctx.fillStyle = sliver;
      ctx.fillRect(0, 220, W, 740);

      // Callum's tightly framed gritty half-face peeking over foreground boxes
      const breath = Math.sin(t * 4.5) * 2.5;
      const tremor = Math.sin(t * 24) * 1.2;
      ctx.save();
      ctx.translate(540 + tremor, 625 + breath);

      // Dark hooded shoulders behind boxes
      ctx.fillStyle = '#0c111b';
      ctx.beginPath();
      ctx.ellipse(0, 235, 290, 175, 0, Math.PI, Math.PI * 2);
      ctx.fill();

      // Realistic adult gaunt head split into deep shadow (left) & warm orange rim (right)
      const headG = ctx.createLinearGradient(-120, -140, 145, 80);
      headG.addColorStop(0, '#080c14');
      headG.addColorStop(0.48, '#1a212e');
      headG.addColorStop(0.80, '#6e4f40');
      headG.addColorStop(1, '#cf8d60');
      ctx.fillStyle = headG;
      ctx.strokeStyle = '#030408';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, -195);
      ctx.bezierCurveTo(116, -195, 134, -102, 122, -16);
      ctx.bezierCurveTo(112, 68, 66, 124, 0, 136);
      ctx.bezierCurveTo(-66, 124, -112, 68, -122, -16);
      ctx.bezierCurveTo(-134, -102, -116, -195, 0, -195);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Ribbed dark knit beanie pulled low over forehead
      ctx.fillStyle = '#0e131e';
      ctx.beginPath();
      ctx.arc(0, -102, 134, Math.PI * 0.94, Math.PI * 2.06);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#182030';
      ctx.beginPath(); ctx.roundRect(-135, -132, 270, 44, 14); ctx.fill(); ctx.stroke();

      // Sharp realistic narrow terrified eyes
      for (const [ex, lit] of [[-52, false], [52, true]]) {
        ctx.fillStyle = 'rgba(4,6,11,0.75)';
        ctx.beginPath(); ctx.ellipse(ex, -34, 42, 24, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = lit ? '#e5dfd5' : '#4a5260';
        ctx.beginPath(); ctx.ellipse(ex, -34, 30, 14, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#04060a'; ctx.lineWidth = 3.5; ctx.stroke();
        ctx.fillStyle = '#080c12';
        ctx.beginPath(); ctx.arc(ex + 6, -34, 9.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = lit ? '#fed7aa' : 'rgba(226,232,240,0.45)';
        ctx.beginPath(); ctx.arc(ex + 3, -37, 3.2, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#05070c'; ctx.lineWidth = 8; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(ex - (lit ? 30 : 34), lit ? -56 : -62);
        ctx.lineTo(ex + (lit ? 34 : 30), lit ? -62 : -56);
        ctx.stroke();
      }

      // Connected raised dark hoodie sleeve & anatomically curved hand pressing over mouth (ZERO floating harmonica!)
      ctx.fillStyle = '#131b29';
      ctx.strokeStyle = '#04060b';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-270, 320);
      ctx.lineTo(-108, 92);
      ctx.lineTo(-18, 138);
      ctx.lineTo(-140, 340);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Sculpted wrist, palm & gently curved fingers pressing across mouth & jaw
      const handG = ctx.createLinearGradient(-85, 35, 95, 130);
      handG.addColorStop(0, '#3a2b24');
      handG.addColorStop(0.55, '#7a5a48');
      handG.addColorStop(1, '#cb8a5e');
      ctx.fillStyle = handG;
      ctx.beginPath();
      ctx.moveTo(-98, 108);
      ctx.quadraticCurveTo(-72, 42, -8, 36);
      ctx.quadraticCurveTo(54, 34, 78, 62);
      ctx.quadraticCurveTo(86, 102, 48, 122);
      ctx.quadraticCurveTo(-18, 138, -74, 142);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Subtle curved knuckle creases
      ctx.strokeStyle = 'rgba(12,8,6,0.42)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-22, 64); ctx.quadraticCurveTo(22, 58, 66, 68);
      ctx.moveTo(-18, 92); ctx.quadraticCurveTo(20, 88, 60, 94);
      ctx.stroke();
      ctx.restore();

      // Solid Coherent Dark Foreground Cardboard Box Wall across ENTIRE lower frame (ZERO grey stairs/slats below!)
      ctx.fillStyle = '#120d08';
      ctx.fillRect(0, 825, W, H - 825);
      // Center lower hiding box directly in front of Callum's chest
      ctx.fillStyle = '#291d13';
      ctx.strokeStyle = '#070503';
      ctx.lineWidth = 6;
      ctx.fillRect(280, 835, 520, H - 825);
      ctx.strokeRect(280, 835, 520, H - 825);
      ctx.fillStyle = '#38281a';
      ctx.fillRect(280, 835, 520, 26); // top flap rim
      // Left tall foreground box
      ctx.fillStyle = '#20160e';
      ctx.beginPath();
      ctx.moveTo(-20, 735); ctx.lineTo(315, 785); ctx.lineTo(315, H); ctx.lineTo(-20, H);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Right tall foreground box catching warm orange rim
      ctx.fillStyle = '#2c1f14';
      ctx.beginPath();
      ctx.moveTo(765, 780); ctx.lineTo(W + 20, 720); ctx.lineTo(W + 20, H); ctx.lineTo(765, H);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(251,146,60,0.42)';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(765, 780); ctx.lineTo(765, 1180); ctx.stroke();

      drawDustMotes(ctx, t, 26, 280, 880, 'rgba(251,146,60,0.22)');
      return;
    }

    // ---- VARIANT 4: pocket_check_cu (Full-frame dark charcoal coat torso + attached sleeve/wrist pulling open an empty diagonal pocket!) ----
    if (view === 'pocket_check_cu') {
      // Full-bleed dark charcoal winter coat torso filling frame naturally (NO floating rectangle!)
      const coatG = ctx.createLinearGradient(0, 120, W, 1180);
      coatG.addColorStop(0, '#0d131f');
      coatG.addColorStop(0.5, '#192334');
      coatG.addColorStop(1, '#262f3e');
      ctx.fillStyle = coatG;
      ctx.fillRect(0, 0, W, H);

      // Subtle warm sodium rim light hitting right edge of jacket
      const rimGlow = ctx.createRadialGradient(900, 680, 60, 820, 680, 620);
      rimGlow.addColorStop(0, 'rgba(251,146,60,0.28)');
      rimGlow.addColorStop(1, 'rgba(13,19,31,0)');
      ctx.fillStyle = rimGlow;
      ctx.fillRect(0, 0, W, H);

      // Natural diagonal coat fabric creases & center heavy zipper storm-flap
      ctx.fillStyle = '#0e1522';
      ctx.fillRect(390, 0, 58, H);
      ctx.strokeStyle = '#05080f';
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(390, 0); ctx.lineTo(390, H); ctx.moveTo(448, 0); ctx.lineTo(448, H); ctx.stroke();
      // Subtle fabric fold shadows radiating across coat chest/waist
      ctx.strokeStyle = 'rgba(5,8,15,0.45)';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(450, 320); ctx.quadraticCurveTo(640, 390, 960, 340);
      ctx.moveTo(120, 460); ctx.quadraticCurveTo(260, 520, 385, 490);
      ctx.moveTo(452, 860); ctx.quadraticCurveTo(670, 910, 980, 870);
      ctx.stroke();

      // Pulled-Open EMPTY Angled Coat Pocket (x: 520..880, y: 515..835)
      const pullOpen = easeOutCubic(clamp(p * 1.4, 0, 1));
      ctx.save();
      // Deep black empty pocket interior cavity
      ctx.fillStyle = '#04060b';
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(525, 560);
      ctx.quadraticCurveTo(705, 505 - pullOpen * 32, 885, 585);
      ctx.lineTo(845, 835);
      ctx.lineTo(545, 835);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Pulled-out pale grey empty inner pocket fabric lining!
      ctx.fillStyle = '#2d3748';
      ctx.beginPath();
      ctx.moveTo(550, 575);
      ctx.quadraticCurveTo(695, 525 - pullOpen * 18, 845, 595);
      ctx.quadraticCurveTo(780, 685, 695, 705);
      ctx.quadraticCurveTo(605, 685, 550, 575);
      ctx.closePath(); ctx.fill();

      // Outer pocket flap pulled forward by hand
      ctx.fillStyle = '#243146';
      ctx.beginPath();
      ctx.moveTo(525, 560);
      ctx.quadraticCurveTo(705, 610 + pullOpen * 42, 885, 585);
      ctx.lineTo(855, 845);
      ctx.lineTo(545, 845);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(251,146,60,0.52)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(528, 562); ctx.quadraticCurveTo(705, 612 + pullOpen * 42, 882, 587);
      ctx.stroke();
      ctx.restore();

      // Attached Dark Forearm, Wrist, Thumb & Curved Fingers reaching from right edge to pull pocket open!
      const patX = Math.sin(t * 9) * 6;
      const patY = Math.cos(t * 7) * 5;
      ctx.save();
      ctx.translate(patX, patY);
      // Dark hoodie sleeve extending cleanly off right edge (x = W + 40)
      ctx.fillStyle = '#111826';
      ctx.strokeStyle = '#04060b';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(W + 40, 745);
      ctx.lineTo(820, 665);
      ctx.lineTo(790, 775);
      ctx.lineTo(W + 40, 910);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Natural sculpted wrist, back of hand, thumb & tapered curled fingers hooking the pocket lip!
      const handG = ctx.createLinearGradient(620, 580, 840, 770);
      handG.addColorStop(0, '#c89371');
      handG.addColorStop(0.55, '#916b56');
      handG.addColorStop(1, '#523c31');
      ctx.fillStyle = handG;
      ctx.strokeStyle = '#05070c';
      ctx.lineWidth = 5;
      // Hand & wrist contour
      ctx.beginPath();
      ctx.moveTo(815, 672);
      ctx.quadraticCurveTo(765, 635, 685, 622);
      ctx.quadraticCurveTo(632, 626, 625, 665);
      ctx.quadraticCurveTo(645, 735, 725, 762);
      ctx.quadraticCurveTo(780, 778, 800, 765);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Tapered curled thumb gripping upper-left edge of pocket lip
      ctx.beginPath();
      ctx.moveTo(735, 628);
      ctx.quadraticCurveTo(688, 575, 646, 586);
      ctx.quadraticCurveTo(630, 608, 672, 634);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Subtle knuckle & finger fold creases
      ctx.strokeStyle = 'rgba(15,10,8,0.48)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(648, 662); ctx.quadraticCurveTo(695, 658, 738, 676);
      ctx.moveTo(654, 694); ctx.quadraticCurveTo(698, 690, 736, 706);
      ctx.moveTo(668, 724); ctx.quadraticCurveTo(706, 722, 738, 734);
      ctx.stroke();
      ctx.restore();

      drawDustMotes(ctx, t, 22, 240, 1000, 'rgba(251,146,60,0.22)');
      return;
    }

    // ---- VARIANT 5: box_shadow_tense (SEAMLESS full-width corrugated wall + structured adult Callum profile + red LED rim!) ----
    if (view === 'box_shadow_tense') {
      // Seamless corrugated steel storage unit wall across 100% of frame (NO x=25% clipping seam!)
      drawCorrugatedPanel(ctx, 0, 0, W, H, '#101824', '#070b12', 40);

      // Subtle atmospheric depth vignette (keeping wall & boxes readable on mobile)
      const bgV = ctx.createRadialGradient(540, 640, 160, 540, 640, 960);
      bgV.addColorStop(0, 'rgba(15,23,42,0.10)');
      bgV.addColorStop(1, 'rgba(3,5,10,0.72)');
      ctx.fillStyle = bgV;
      ctx.fillRect(0, 0, W, H);

      // Stacked shaded cardboard boxes grounded on right side (with warm red LED rim light!)
      const ledPulse = sensorBlink ? (0.48 + 0.52 * Math.max(0, Math.sin(t * 5.6))) : 0.25;
      ctx.fillStyle = '#332417';
      ctx.strokeStyle = '#0a0704';
      ctx.lineWidth = 6;
      ctx.fillRect(745, 290, 345, 360);
      ctx.strokeRect(745, 290, 345, 360);
      ctx.fillStyle = '#291d12';
      ctx.fillRect(720, 650, 370, 560);
      ctx.strokeRect(720, 650, 370, 560);
      // Crimson rim highlight tracing left edges of boxes
      ctx.strokeStyle = `rgba(248,113,113,${0.48 * ledPulse})`;
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(745, 290); ctx.lineTo(745, 650); ctx.moveTo(720, 650); ctx.lineTo(720, 1140); ctx.stroke();

      // Directional crimson sensor LED glow from upper-right
      const redGlow = ctx.createRadialGradient(780, 340, 22, 620, 560, 520);
      redGlow.addColorStop(0, `rgba(239,68,68,${0.54 * ledPulse})`);
      redGlow.addColorStop(0.5, `rgba(185,28,28,${0.18 * ledPulse})`);
      redGlow.addColorStop(1, 'rgba(4,6,11,0)');
      ctx.fillStyle = redGlow;
      ctx.fillRect(0, 120, W, 1020);

      // Structured, anatomically believable adult side-profile Callum frozen dead still!
      const microBreath = Math.sin(t * 2.4) * 1.4;
      ctx.save();
      ctx.translate(455, 695 + microBreath);

      // Hooded jacket torso with clear shoulders, collar & bunched hood volume
      const torsoG = ctx.createLinearGradient(-220, 60, 180, 360);
      torsoG.addColorStop(0, '#0b101b');
      torsoG.addColorStop(0.7, '#182233');
      torsoG.addColorStop(1, `rgba(88,28,34,${0.55 + 0.35 * ledPulse})`);
      ctx.fillStyle = torsoG;
      ctx.strokeStyle = '#04060b';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(-250, 480);
      ctx.bezierCurveTo(-235, 165, -135, 78, -20, 74);
      ctx.bezierCurveTo(95, 76, 165, 165, 195, 480);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Bunched hoodie collar around neck
      ctx.fillStyle = '#151e2d';
      ctx.beginPath(); ctx.ellipse(-18, 72, 92, 46, 0.14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Sculpted neck & realistic adult side-profile head facing right
      const headG = ctx.createLinearGradient(-105, -180, 115, 50);
      headG.addColorStop(0, '#121824');
      headG.addColorStop(0.62, '#3d3336');
      headG.addColorStop(1, `rgba(196,118,110,${0.65 + 0.30 * ledPulse})`);
      ctx.fillStyle = headG;
      ctx.beginPath();
      ctx.moveTo(-64, 65);
      ctx.lineTo(-96, -32);
      ctx.bezierCurveTo(-112, -168, -14, -225, 68, -162);
      ctx.lineTo(86, -108); // brow
      ctx.lineTo(108, -58); // natural nose bridge
      ctx.lineTo(88, -46);  // under nose
      ctx.lineTo(94, -26);  // upper lip
      ctx.lineTo(86, -12);  // lower lip
      ctx.lineTo(88, 18);   // chin
      ctx.lineTo(36, 48);   // jawline
      ctx.lineTo(24, 78);   // neck front
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Ribbed dark knit beanie seated cleanly over cranium
      ctx.fillStyle = '#101521';
      ctx.beginPath();
      ctx.arc(-16, -118, 98, Math.PI * 0.86, Math.PI * 1.94);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1c2536';
      ctx.beginPath(); ctx.roundRect(-114, -148, 196, 36, 14); ctx.fill(); ctx.stroke();

      // Crisp crimson rim light along profile brow, nose & cheek
      ctx.strokeStyle = `rgba(248,113,113,${0.78 * ledPulse})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(68, -158); ctx.lineTo(86, -108); ctx.lineTo(108, -58);
      ctx.lineTo(94, -26); ctx.lineTo(88, 18);
      ctx.stroke();

      // Tense wide-awake side-profile eye
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath(); ctx.ellipse(64, -84, 18, 8.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#04060a';
      ctx.beginPath(); ctx.arc(72, -84, 5.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fca5a5';
      ctx.beginPath(); ctx.arc(74, -85, 2.0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#05070c'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(46, -98); ctx.lineTo(82, -94); ctx.stroke();
      ctx.restore();

      drawDustMotes(ctx, t, 28, 220, 1020, `rgba(248,113,113,${0.25 * ledPulse})`);
      return;
    }

    // ---- VARIANT 1 (DEFAULT): wide_crouch (Grounded 3/4 interior + aligned 2.5D boxes + gritty adult 3/4 Callum!) ----
    const wallLeft = 175;
    const wallRight = 905;
    const shutterTop = 275;
    const shutterBot = 955;
    const sideFloorOuterY = 1135;

    ctx.fillStyle = '#06080e';
    ctx.fillRect(0, 0, W, H);

    // Concrete floor plane
    const floorG = ctx.createLinearGradient(0, shutterBot, 0, H);
    floorG.addColorStop(0, lightsOut ? '#141210' : '#2a241f');
    floorG.addColorStop(0.18, lightsOut ? '#0c0e14' : '#1a1d24');
    floorG.addColorStop(0.55, '#0c0f15');
    floorG.addColorStop(1, '#05070b');
    ctx.fillStyle = floorG;
    ctx.fillRect(0, shutterBot, W, H - shutterBot);

    ctx.strokeStyle = 'rgba(3,5,10,0.68)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(W * 0.5, shutterBot); ctx.lineTo(W * 0.5, H);
    ctx.moveTo(355, shutterBot); ctx.lineTo(240, H);
    ctx.moveTo(725, shutterBot); ctx.lineTo(840, H);
    ctx.moveTo(0, 1055); ctx.lineTo(W, 1055);
    ctx.stroke();

    // Closed corrugated steel roller shutter
    drawCorrugatedPanel(ctx, wallLeft, shutterTop, wallRight - wallLeft, shutterBot - shutterTop,
      lightsOut ? '#111824' : '#1d2736', lightsOut ? '#090d14' : '#101723', 28);
    ctx.fillStyle = '#0c111b';
    ctx.fillRect(wallLeft, shutterTop, 22, shutterBot - shutterTop);
    ctx.fillRect(wallRight - 22, shutterTop, 22, shutterBot - shutterTop);
    ctx.fillStyle = '#334155';
    ctx.fillRect(wallRight - 142, shutterBot - 118, 120, 22);

    // Perspective Side Corrugated Walls + Dark Steel Floor-Track Baseboards
    for (const side of [-1, 1]) {
      const innerX = side < 0 ? wallLeft : wallRight;
      const outerX = side < 0 ? 0 : W;
      const wallGrad = ctx.createLinearGradient(outerX, 0, innerX, 0);
      wallGrad.addColorStop(0, lightsOut ? '#070a11' : '#0d131e');
      wallGrad.addColorStop(1, lightsOut ? '#0f1520' : '#182130');
      ctx.fillStyle = wallGrad;
      ctx.beginPath();
      ctx.moveTo(outerX, 0); ctx.lineTo(innerX, shutterTop);
      ctx.lineTo(innerX, shutterBot); ctx.lineTo(outerX, sideFloorOuterY);
      ctx.closePath(); ctx.fill();

      ctx.strokeStyle = '#06090f';
      ctx.lineWidth = 6;
      for (let k = 1; k <= 4; k++) {
        const f = k / 5;
        const rx = lerp(outerX, innerX, f);
        const rt = lerp(0, shutterTop, f);
        const rb = lerp(sideFloorOuterY, shutterBot, f);
        ctx.beginPath(); ctx.moveTo(rx, rt); ctx.lineTo(rx, rb); ctx.stroke();
      }

      // Floor-track baseboard strip
      ctx.fillStyle = '#070a10';
      ctx.beginPath();
      ctx.moveTo(innerX, shutterBot - 16);
      ctx.lineTo(outerX, sideFloorOuterY - 22);
      ctx.lineTo(outerX, sideFloorOuterY + 4);
      ctx.lineTo(innerX, shutterBot + 2);
      ctx.closePath(); ctx.fill();
    }

    // Sodium-orange hallway light spilling under shutter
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
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fed7aa';
    ctx.fillRect(wallLeft + 18, shutterBot - 3, wallRight - wallLeft - 36, 7);

    // Overhead Steel I-Beam & Ceiling PIR Motion Sensor Dome
    ctx.fillStyle = '#151d2b';
    ctx.fillRect(0, 232, W, 46);
    ctx.fillStyle = lightsOut ? '#475569' : '#cbd5e1';
    ctx.beginPath(); ctx.roundRect(W * 0.5 - 46, 272, 92, 34, [4, 4, 18, 18]); ctx.fill();
    ctx.fillStyle = '#334155';
    ctx.beginPath(); ctx.arc(W * 0.5, 304, 22, 0, Math.PI); ctx.fill();

    if (sensorBlink) {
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

    // Grounded 2.5D Boxes aligned cleanly to room vanishing point (vpX=540, vpY=620)!
    function drawGroundedBoxVP(opts) {
      const { x, baseY, w, h, side, depthFrac, label, glowing, onFloor } = opts;
      const vpX = 540, vpY = 620;
      const topY = baseY - h;
      const f = depthFrac || 0.22;

      // Project all 4 front corners cleanly toward the single room vanishing point!
      const bTLx = lerp(x, vpX, f), bTLy = lerp(topY, vpY, f);
      const bTRx = lerp(x + w, vpX, f), bTRy = lerp(topY, vpY, f);
      const bBLx = lerp(x, vpX, f), bBLy = lerp(baseY, vpY, f);
      const bBRx = lerp(x + w, vpX, f), bBRy = lerp(baseY, vpY, f);

      ctx.save();
      // Grounded dark contact AO shadow
      ctx.fillStyle = onFloor ? 'rgba(2,4,8,0.86)' : 'rgba(14,9,4,0.72)';
      ctx.beginPath();
      ctx.moveTo(x - 8, baseY + 9);
      ctx.lineTo(x + w + 8, baseY + 9);
      ctx.lineTo(bBRx + 8, bBRy + 10);
      ctx.lineTo(bBLx - 8, bBLy + 10);
      ctx.closePath(); ctx.fill();

      // Top lid (only visible when topY > vpY!)
      if (topY > vpY) {
        ctx.fillStyle = lightsOut ? '#4e3b27' : '#96724c';
        ctx.beginPath();
        ctx.moveTo(x, topY); ctx.lineTo(x + w, topY);
        ctx.lineTo(bTRx, bTRy); ctx.lineTo(bTLx, bTLy);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#24180d'; ctx.lineWidth = 3.5; ctx.stroke();

        // Center lid seam
        ctx.strokeStyle = 'rgba(36,24,13,0.6)';
        ctx.beginPath();
        ctx.moveTo((x + bTLx) * 0.5, (topY + bTLy) * 0.5);
        ctx.lineTo((x + w + bTRx) * 0.5, (topY + bTRy) * 0.5);
        ctx.stroke();
      }

      // Inner receding side face (aligned accurately to vanishing point!)
      ctx.fillStyle = lightsOut ? '#2d2014' : '#513922';
      ctx.beginPath();
      if (side < 0) {
        ctx.moveTo(x + w, topY); ctx.lineTo(bTRx, bTRy);
        ctx.lineTo(bBRx, bBRy); ctx.lineTo(x + w, baseY);
      } else {
        ctx.moveTo(x, topY); ctx.lineTo(bTLx, bTLy);
        ctx.lineTo(bBLx, bBLy); ctx.lineTo(x, baseY);
      }
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#20150b'; ctx.lineWidth = 3.5; ctx.stroke();

      // Front cardboard face
      const frontG = ctx.createLinearGradient(x, topY, x + w, baseY);
      frontG.addColorStop(0, lightsOut ? '#473422' : '#826140');
      frontG.addColorStop(1, lightsOut ? '#2e2115' : '#5e442a');
      ctx.fillStyle = frontG;
      ctx.fillRect(x, topY, w, h);
      ctx.fillStyle = 'rgba(214,178,125,0.28)';
      ctx.fillRect(x, topY, w, 14);
      ctx.strokeStyle = '#20150b'; ctx.lineWidth = 4; ctx.strokeRect(x, topY, w, h);

      if (label) {
        const lblW = Math.min(w - 24, 174);
        const lblX = x + (w - lblW) * 0.5;
        const lblY = topY + h * 0.44;
        ctx.fillStyle = lightsOut ? 'rgba(180,174,162,0.58)' : 'rgba(236,230,218,0.88)';
        ctx.fillRect(lblX, lblY - 19, lblW, 38);
        ctx.fillStyle = '#1c1917';
        ctx.font = '900 18px "Montserrat", monospace';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(label, x + w * 0.5, lblY + 1, lblW - 12);
      }

      if (glowing) {
        const gPulse = 0.45 + 0.55 * Math.abs(Math.sin(t * 7.5));
        const gx = (x + w * 0.5 + (bTLx + bTRx) * 0.5) * 0.5;
        const gy = (topY + bTLy) * 0.5;
        const bg = ctx.createRadialGradient(gx, gy, 8, gx, gy, 165);
        bg.addColorStop(0, `rgba(248,250,252,${0.86 * gPulse})`);
        bg.addColorStop(0.35, `rgba(239,68,68,${0.50 * gPulse})`);
        bg.addColorStop(1, 'rgba(239,68,68,0)');
        ctx.fillStyle = bg;
        ctx.beginPath(); ctx.arc(gx, gy, 165, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    // Left stack (base flush at 1120 below left baseboard; upper flush inside lower lid!)
    drawGroundedBoxVP({ x: 24, baseY: 1120, w: 226, h: 196, side: -1, depthFrac: 0.22, label: 'WINTER COATS', glowing: false, onFloor: true });
    drawGroundedBoxVP({ x: 46, baseY: 902, w: 186, h: 156, side: -1, depthFrac: 0.19, label: 'KITCHEN', glowing: false, onFloor: false });
    // Right stack (base flush at 1120 below right baseboard; upper flush inside lower lid!)
    drawGroundedBoxVP({ x: 830, baseY: 1120, w: 226, h: 196, side: 1, depthFrac: 0.22, label: 'BAY 14', glowing: false, onFloor: true });
    drawGroundedBoxVP({ x: 848, baseY: 902, w: 186, h: 152, side: 1, depthFrac: 0.19, label: 'SPARE KEYS', glowing: !!props.boxGlow, onFloor: false });

    // GRITTY REALISTICALLY PROPORTIONED 3/4 CROUCHED CALLUM (NO cute chibi frog proportions!)
    // Tucked tightly beside left box stack at feetY = 1040 (100% grounded above captions!)
    const feetY = 1040;
    const callumX = 425;
    const breath = Math.sin(t * 4.0) * 2.0;
    const tremor = Math.sin(t * 21) * 0.9;

    ctx.save();
    ctx.translate(callumX + tremor, feetY);

    // Dark floor ambient-occlusion shadow
    ctx.fillStyle = 'rgba(2,4,8,0.90)';
    ctx.beginPath();
    ctx.ellipse(6, 4, 118, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // 3/4 angled rubber-soled dark trainers planted solidly on concrete
    for (const [fx, fw] of [[-48, 60], [34, 66]]) {
      ctx.fillStyle = '#18202c';
      ctx.strokeStyle = '#06080e';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(fx - 20, 2); ctx.lineTo(fx - 16, -20);
      ctx.quadraticCurveTo(fx + 10, -26, fx + fw - 18, -10);
      ctx.lineTo(fx + fw - 14, 2);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(fx - 20, -3, fw + 4, 7);
    }

    // 3/4 crouched adult dark jeans & bent knees (angled right toward shutter!)
    ctx.save();
    ctx.translate(0, breath * 0.5);
    ctx.fillStyle = '#141c29';
    ctx.strokeStyle = '#05070d';
    ctx.lineWidth = 4;
    // Back leg crouched
    ctx.beginPath();
    ctx.moveTo(-66, -12); ctx.lineTo(-22, -126); ctx.lineTo(28, -102); ctx.lineTo(-24, -4);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Front leg tucked forward in 3/4 angle
    ctx.fillStyle = '#1b2434';
    ctx.beginPath();
    ctx.moveTo(-42, -56);
    ctx.quadraticCurveTo(28, -142, 74, -108);
    ctx.lineTo(66, -8);
    ctx.lineTo(20, -10);
    ctx.lineTo(26, -72);
    ctx.lineTo(-32, -32);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Realistic broad hunched charcoal hoodie torso & back (adult ratio: wide back, smaller head!)
    ctx.translate(0, breath * 0.5);
    const coatG = ctx.createLinearGradient(-95, -225, 80, -65);
    coatG.addColorStop(0, '#101622');
    coatG.addColorStop(0.58, '#1e2839');
    coatG.addColorStop(1, '#2b3648');
    ctx.fillStyle = coatG;
    ctx.beginPath();
    ctx.moveTo(-88, -32);
    ctx.quadraticCurveTo(-114, -122, -74, -196);
    ctx.quadraticCurveTo(-22, -228, 38, -206);
    ctx.quadraticCurveTo(68, -162, 54, -84);
    ctx.lineTo(-42, -36);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Warm sodium-orange rim light tracing hunched back & shoulder
    ctx.strokeStyle = 'rgba(251,146,60,0.62)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-76, -192);
    ctx.quadraticCurveTo(-14, -226, 44, -198);
    ctx.stroke();

    // Heavy folded arm hugging across knees + sleeve folds
    ctx.fillStyle = '#1b2433';
    ctx.beginPath();
    ctx.moveTo(-54, -172);
    ctx.quadraticCurveTo(-52, -102, 54, -96);
    ctx.lineTo(60, -68);
    ctx.quadraticCurveTo(-68, -68, -82, -138);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Tense hand gripping knee
    ctx.fillStyle = '#9c7b67';
    ctx.beginPath(); ctx.roundRect(42, -98, 26, 26, 8); ctx.fill(); ctx.stroke();

    // Gritty Adult 3/4 Head (proper adult head-to-shoulder proportion + half-face chiaroscuro shadow!)
    ctx.save();
    ctx.translate(14, -242);
    ctx.rotate(0.06);
    const faceG = ctx.createLinearGradient(-32, -32, 34, 24);
    faceG.addColorStop(0, '#12161f');
    faceG.addColorStop(0.52, '#695246');
    faceG.addColorStop(1, '#ba927c');
    ctx.fillStyle = faceG;
    ctx.beginPath();
    ctx.moveTo(-26, -34);
    ctx.bezierCurveTo(18, -38, 34, -16, 30, 8);
    ctx.lineTo(24, 30); // angular adult jaw
    ctx.lineTo(4, 38);
    ctx.lineTo(-24, 26);
    ctx.lineTo(-30, -4);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Dark ribbed knit beanie snug on adult skull
    ctx.fillStyle = '#141923';
    ctx.beginPath();
    ctx.arc(-4, -18, 32, Math.PI * 0.85, Math.PI * 2.02);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#202736';
    ctx.beginPath(); ctx.roundRect(-36, -28, 66, 14, 5); ctx.fill(); ctx.stroke();

    // Realistic narrow tense 3/4 eyes + sharp furrowed brow (NO oversized cute cartoon eyes!)
    for (const [ex, wEye] of [[4, 7.5], [21, 6.2]]) {
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath(); ctx.ellipse(ex, -4, wEye, 3.6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#090d16';
      ctx.beginPath(); ctx.arc(ex + 2, -4, 2.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = '#090d14';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-4, -11); ctx.lineTo(13, -10);
    ctx.moveTo(15, -10); ctx.lineTo(28, -11);
    ctx.stroke();
    // Tense clenched mouth line
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(6, 18); ctx.lineTo(21, 17); ctx.stroke();
    ctx.restore();

    ctx.restore(); // end breath
    ctx.restore(); // end Callum

    drawDustMotes(ctx, t, 30, 280, 1010, 'rgba(253,186,116,0.22)');
  }

  // ---- SCENE 4: storage_airtag_box ----
  // Taped CALLUM — SPARE KEYS box seated solidly atop stacked boxes inside corrugated bay (NO empty navy void!)
  function drawStorageAirtagBox(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const label = (props.boxLabel || 'CALLUM — SPARE KEYS').toUpperCase();
    const showRings = props.pulseRing !== false;

    // Dimly lit corrugated steel storage bay wall directly behind stacked boxes (wall stops cleanly at concrete floor y=1110!)
    drawCorrugatedPanel(ctx, 0, 0, W, 1110, '#101622', '#070b12', 42);
    // Solid perspective concrete floor plane (y=1110..H) so lower boxes sit 100% GROUNDED on concrete!
    const boxFloorG = ctx.createLinearGradient(0, 1110, 0, H);
    boxFloorG.addColorStop(0, '#22262f');
    boxFloorG.addColorStop(0.25, '#13161e');
    boxFloorG.addColorStop(1, '#05070b');
    ctx.fillStyle = boxFloorG;
    ctx.fillRect(0, 1110, W, H - 1110);
    ctx.fillStyle = '#070a10';
    ctx.fillRect(0, 1098, W, 16); // steel floor-wall baseboard strip
    // Vertical steel corner column on left
    ctx.fillStyle = '#090e17';
    ctx.fillRect(0, 0, 96, 1110);
    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    ctx.fillRect(94, 0, 4, 1110);

    // Faint crimson ceiling sensor rim wash from upper-left
    const sensorRim = ctx.createRadialGradient(220, 260, 40, 420, 460, 760);
    sensorRim.addColorStop(0, 'rgba(220,38,38,0.24)');
    sensorRim.addColorStop(0.55, 'rgba(127,29,29,0.08)');
    sensorRim.addColorStop(1, 'rgba(7,11,18,0)');
    ctx.fillStyle = sensorRim;
    ctx.fillRect(0, 0, W, 1100);

    // Heavy dark floor contact shadow under lower box stack (seated solidly on concrete at y=1135!)
    ctx.fillStyle = 'rgba(2,4,8,0.88)';
    ctx.beginPath(); ctx.ellipse(540, 1142, 515, 28, 0, 0, Math.PI * 2); ctx.fill();

    // Lower stacked cardboard support boxes resting solidly ON the concrete floor (y = 885 .. 1138)!
    ctx.fillStyle = '#533b24';
    ctx.strokeStyle = '#1f150c';
    ctx.lineWidth = 6;
    ctx.fillRect(45, 885, 515, 253);
    ctx.strokeRect(45, 885, 515, 253);
    ctx.fillStyle = '#47321e';
    ctx.fillRect(560, 885, 475, 253);
    ctx.strokeRect(560, 885, 475, 253);
    // Top lid edge of lower box stack
    ctx.fillStyle = '#6f5133';
    ctx.beginPath();
    ctx.moveTo(45, 885); ctx.lineTo(1035, 885);
    ctx.lineTo(960, 805); ctx.lineTo(120, 805);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Subtle vibration only when pulseRing / active chirp is enabled
    const chirpBurst = showRings ? Math.pow(Math.max(0, Math.sin(t * 7.5)), 6) : 0;
    const vx = showRings ? Math.sin(t * 82) * 5.0 * (0.25 + chirpBurst) : 0;
    const vy = showRings ? Math.cos(t * 74) * 3.0 * (0.25 + chirpBurst) : 0;

    // Top Hero Cardboard Box seated solidly on lower box stack (label centered at y ≈ 695!)
    const bx = 215 + vx;
    const by = 450 + vy;
    const bw = 650;
    const bh = 440;

    // Deep dark contact AO shadow directly between hero box and lower box stack!
    ctx.fillStyle = 'rgba(4,5,8,0.84)';
    ctx.fillRect(bx - 16, by + bh - 8, bw + 32, 28);

    // 3D Top flap face catching faint crimson sensor rim light
    ctx.fillStyle = '#a07950';
    ctx.beginPath();
    ctx.moveTo(bx + 64, by - 88);
    ctx.lineTo(bx + bw - 64, by - 88);
    ctx.lineTo(bx + bw, by);
    ctx.lineTo(bx, by);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#302113';
    ctx.lineWidth = 6;
    ctx.stroke();

    // Faint crimson rim along top-left flap edge
    ctx.strokeStyle = 'rgba(248,113,113,0.34)';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(bx + 66, by - 86); ctx.lineTo(bx + 4, by - 2); ctx.stroke();

    // Center top lid seam
    ctx.strokeStyle = '#47311b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(bx + 32, by - 44); ctx.lineTo(bx + bw - 32, by - 44);
    ctx.stroke();

    // Main front cardboard face
    const boxGrad = ctx.createLinearGradient(bx, by, bx + bw, by + bh);
    boxGrad.addColorStop(0, '#967048');
    boxGrad.addColorStop(0.68, '#785737');
    boxGrad.addColorStop(1, '#543c24');
    ctx.fillStyle = boxGrad;
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = '#261a0e';
    ctx.lineWidth = 6;
    ctx.strokeRect(bx, by, bw, bh);

    // Translucent tan packing tape across top & vertical front fold
    ctx.fillStyle = 'rgba(217,180,126,0.52)';
    ctx.fillRect(bx + bw * 0.5 - 48, by - 88, 96, 200);
    ctx.fillRect(bx, by - 12, bw, 30);

    // Crisp white masking-tape label centered at (540, 695) so red_marker_annotation frames cleanly around it!
    ctx.save();
    ctx.translate(bx + bw * 0.5, 695 + vy);
    ctx.rotate(-0.018);
    ctx.fillStyle = '#ede9df';
    ctx.strokeStyle = '#948b7a';
    ctx.lineWidth = 3;
    ctx.fillRect(-230, -58, 460, 116);
    ctx.strokeRect(-230, -58, 460, 116);

    ctx.fillStyle = '#0f172a';
    ctx.font = '900 33px "Montserrat", "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label.slice(0, 22), 0, -10);
    ctx.fillStyle = '#b91c1c';
    ctx.font = '800 21px monospace';
    ctx.fillText('UNIT 14 · DO NOT DISCARD', 0, 32);
    ctx.restore();

    // Optional heavy dark wool winter coat draped over top of box to muffle chirp
    if (props.smothered) {
      ctx.save();
      ctx.fillStyle = '#18202c';
      ctx.strokeStyle = '#070a10';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(bx - 38, by + 215);
      ctx.quadraticCurveTo(bx - 12, by - 110, bx + 170, by - 124);
      ctx.quadraticCurveTo(bx + bw * 0.5, by - 144, bx + bw - 145, by - 118);
      ctx.quadraticCurveTo(bx + bw + 28, by - 86, bx + bw + 44, by + 200);
      ctx.quadraticCurveTo(bx + bw * 0.72, by + 150, bx + bw * 0.52, by + 212);
      ctx.quadraticCurveTo(bx + bw * 0.25, by + 144, bx - 38, by + 215);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = 'rgba(148,163,184,0.16)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(bx + 90, by - 84); ctx.quadraticCurveTo(bx + 185, by + 20, bx + 145, by + 155);
      ctx.moveTo(bx + bw - 110, by - 74); ctx.quadraticCurveTo(bx + bw - 165, by + 30, bx + bw - 125, by + 145);
      ctx.stroke();
      ctx.restore();
    }

    // Concentric AirTag chirp waves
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
        ctx.beginPath(); ctx.arc(originX, originY, rad, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
    }
  }

  // ---- SCENE 5: storage_roller_gap ----
  // Low floor-level POV of shutter gap: rich corrugated shutter + independent showBoots & yellowLanyard + showClipboard + showEyes!
  function drawStorageRollerGap(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const flick = flickerVal(t, props.flickerLight);
    const gapPx = clamp(Number(props.gapPx) || 155, 65, 235);
    const floorY = 890;
    const shutterBottomY = floorY - gapPx;

    // 1. REAL CORRIDOR CONCRETE FLOOR & PERSPECTIVE HALLWAY DEPTH INSIDE THE SHUTTER GAP!
    const hallGrad = ctx.createLinearGradient(0, shutterBottomY, 0, floorY);
    hallGrad.addColorStop(0, `rgba(180,83,9,${0.95 * flick})`);
    hallGrad.addColorStop(0.42, `rgba(245,158,11,${0.96 * flick})`);
    hallGrad.addColorStop(1, `rgba(253,230,138,${0.94 * flick})`);
    ctx.fillStyle = hallGrad;
    ctx.fillRect(0, shutterBottomY - 6, W, gapPx + 12);
    // Corridor floor tile seams receding outside into hallway depth
    ctx.save();
    ctx.beginPath(); ctx.rect(0, shutterBottomY, W, gapPx); ctx.clip();
    ctx.strokeStyle = 'rgba(78,42,10,0.38)';
    ctx.lineWidth = 3;
    for (let tx = 140; tx <= W - 140; tx += 160) {
      ctx.beginPath(); ctx.moveTo(tx, floorY); ctx.lineTo(lerp(tx, W * 0.5, 0.35), shutterBottomY); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(0, shutterBottomY + gapPx * 0.45); ctx.lineTo(W, shutterBottomY + gapPx * 0.45); ctx.stroke();
    ctx.restore();

    // 2. Cold dark concrete floor inside Bay 14 (y = floorY .. H)
    const floorGrad = ctx.createLinearGradient(0, floorY, 0, H);
    floorGrad.addColorStop(0, '#3a2b1e');
    floorGrad.addColorStop(0.26, '#1a1b22');
    floorGrad.addColorStop(1, '#06080d');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, floorY, W, H - floorY);

    // Volumetric sodium-orange light fan pouring across concrete
    const lightFan = ctx.createLinearGradient(0, floorY, 0, floorY + 580);
    lightFan.addColorStop(0, `rgba(254,215,170,${0.72 * flick})`);
    lightFan.addColorStop(0.32, `rgba(245,158,11,${0.28 * flick})`);
    lightFan.addColorStop(1, 'rgba(6,8,13,0)');
    ctx.fillStyle = lightFan;
    ctx.beginPath();
    ctx.moveTo(45, floorY); ctx.lineTo(W - 45, floorY);
    ctx.lineTo(W + 140, floorY + 580); ctx.lineTo(-140, floorY + 580);
    ctx.closePath();
    ctx.fill();

    // 3. IF showBoots: Two unmistakable heavy wet dark work-boot toes standing right outside the glowing gap!
    if (props.showBoots) {
      const settle = easeOutCubic(clamp(p / 0.35, 0, 1));
      const bootShiftY = lerp(-14, 0, settle);

      ctx.save();
      // Long elongated dark boot shadows stretching straight into Bay 14's concrete light pool!
      for (const bx of [365, 635]) {
        const shG = ctx.createLinearGradient(0, floorY, 0, floorY + 480);
        shG.addColorStop(0, 'rgba(4,5,9,0.92)');
        shG.addColorStop(0.65, 'rgba(4,5,9,0.68)');
        shG.addColorStop(1, 'rgba(4,5,9,0)');
        ctx.fillStyle = shG;
        ctx.beginPath();
        ctx.moveTo(bx - 74, floorY - 4);
        ctx.lineTo(bx + 74, floorY - 4);
        ctx.lineTo(bx + (bx < 540 ? -60 : 120) + 125, floorY + 480);
        ctx.lineTo(bx + (bx < 540 ? -120 : 60) - 125, floorY + 480);
        ctx.closePath(); ctx.fill();

        // Wet specular puddle glint directly in front of each boot on concrete
        ctx.fillStyle = `rgba(254,240,138,${0.26 * flick})`;
        ctx.beginPath();
        ctx.ellipse(bx, floorY + 26, 86, 12, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Clip actual trouser cuffs & heavy wet dark work-boot toes inside the glowing hallway slit!
      ctx.beginPath();
      ctx.rect(0, shutterBottomY, W, gapPx + 10);
      ctx.clip();

      for (const [bx, toeSkew] of [[365, -8], [635, 8]]) {
        ctx.save();
        ctx.translate(bx, floorY + bootShiftY);

        // Dark trenchcoat lower hem & wet trouser legs descending into gap
        ctx.fillStyle = '#070a10';
        ctx.fillRect(-54, -gapPx - 10, 108, gapPx - 44);

        // Heavy sculpted wet dark leather work-boot toe cap + thick lugged sole!
        const bootG = ctx.createLinearGradient(0, -86, 0, 4);
        bootG.addColorStop(0, '#1e2530');
        bootG.addColorStop(0.55, '#0b0e15');
        bootG.addColorStop(1, '#04060a');
        ctx.fillStyle = bootG;
        ctx.strokeStyle = '#020306';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-64, -14);
        ctx.quadraticCurveTo(-68 + toeSkew, -78, 0 + toeSkew, -84);
        ctx.quadraticCurveTo(68 + toeSkew, -78, 64, -14);
        ctx.lineTo(68, 2);
        ctx.lineTo(-68, 2);
        ctx.closePath(); ctx.fill(); ctx.stroke();

        // Thick lugged rubber boot tread notches along floor line
        ctx.fillStyle = '#020305';
        ctx.fillRect(-70, -14, 140, 16);
        for (let lx = -58; lx <= 52; lx += 22) {
          ctx.fillStyle = 'rgba(254,215,170,0.34)';
          ctx.fillRect(lx, -2, 8, 4);
        }

        // Glistening wet specular streaks on dark leather boot toe
        ctx.strokeStyle = 'rgba(254,243,199,0.52)';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(toeSkew * 0.5, -48, 38, Math.PI * 1.15, Math.PI * 1.65);
        ctx.stroke();

        ctx.restore();
      }
      ctx.restore();
    }

    // 4. IF showEyes: Auditor crouched flat on hallway floor peering straight under shutter
    if (props.showEyes) {
      const auditor = getAuditorOrFallback(beat, clip);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, shutterBottomY, W, gapPx);
      ctx.clip();
      ctx.fillStyle = 'rgba(15,10,6,0.34)';
      ctx.fillRect(0, shutterBottomY, W, gapPx);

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
    }

    // 5. INDEPENDENT yellowLanyard — STRICTLY MASKED BEHIND SHUTTER LIP so thick vivid-yellow strap drops cleanly from beside his right boot/belt inside the orange corridor gap!
    if (props.yellowLanyard) {
      const sway = Math.sin(t * 4.2) * 14;
      const dropP = easeOutCubic(clamp(p / 0.40, 0, 1));
      const badgeX = (props.showEyes ? 740 : 515) + sway;
      const badgeY = lerp(shutterBottomY + 26, floorY - 32, dropP);

      ctx.save();
      // Clip strictly inside the glowing corridor gap + floor below so strap NEVER renders over closed steel shutter!
      ctx.beginPath();
      ctx.rect(0, shutterBottomY, W, H - shutterBottomY);
      ctx.clip();

      // Cast shadow of lanyard & badge on bright floor
      ctx.fillStyle = 'rgba(10,7,4,0.48)';
      ctx.beginPath(); ctx.ellipse(badgeX + 8, floorY + 14, 58, 12, 0, 0, Math.PI * 2); ctx.fill();

      // THICK vivid hazard-yellow fabric lanyard strap descending from beside right trouser cuff!
      const anchorX = props.showEyes ? 720 : 585;
      ctx.strokeStyle = '#090d14';
      ctx.lineWidth = 24;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(anchorX, shutterBottomY - 24);
      ctx.quadraticCurveTo(anchorX - 24 + sway * 0.4, (shutterBottomY + badgeY) * 0.52, badgeX, badgeY - 40);
      ctx.stroke();

      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 17;
      ctx.beginPath();
      ctx.moveTo(anchorX, shutterBottomY - 24);
      ctx.quadraticCurveTo(anchorX - 24 + sway * 0.4, (shutterBottomY + badgeY) * 0.52, badgeX, badgeY - 40);
      ctx.stroke();

      // Crisp metallic clip + Larger high-contrast laminated "BAY 14 · CALLUM" ID Badge!
      ctx.translate(badgeX, badgeY);
      ctx.rotate(sway * 0.012);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(-12, -48, 24, 18);

      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.roundRect(-78, -34, 156, 86, 9); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(-76, -32, 152, 26);
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 18px monospace';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('BAY 14', 0, -19);
      ctx.fillStyle = '#0f172a';
      ctx.font = '900 26px "Montserrat", "Arial Black", sans-serif';
      ctx.fillText('CALLUM', 0, 14);
      ctx.fillStyle = '#475569';
      for (let bx = -54; bx <= 54; bx += 9) {
        ctx.fillRect(bx, 32, bx % 18 === 0 ? 5 : 2.5, 12);
      }
      ctx.restore();
    }

    // 6. IF showClipboard: Gloved hand sliding aluminum clipboard with red stamp under gap
    if (props.showClipboard) {
      const slideP = easeOutCubic(clamp(p / 0.72, 0, 1));
      const boardY = lerp(floorY - 45, floorY + 75, slideP);
      const clipText = (props.clipboardText || 'ACCOUNT CLOSED — CALLUM').toUpperCase();

      ctx.save();
      ctx.translate(W * 0.5, boardY);
      ctx.rotate(-0.04);

      ctx.fillStyle = 'rgba(2,4,8,0.68)';
      ctx.beginPath(); ctx.roundRect(-225, -52, 466, 210, 14); ctx.fill();

      const metalG = ctx.createLinearGradient(-220, -60, 220, 150);
      metalG.addColorStop(0, '#94a3b8');
      metalG.addColorStop(0.5, '#cbd5e1');
      metalG.addColorStop(1, '#64748b');
      ctx.fillStyle = metalG;
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.roundRect(-220, -60, 440, 204, 12); ctx.fill(); ctx.stroke();

      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-198, -42, 396, 172);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(-176, -24, 180, 10);
      ctx.fillRect(-176, -4, 240, 8);
      ctx.fillRect(-176, 86, 320, 8);
      ctx.fillRect(-176, 104, 220, 8);

      ctx.save();
      ctx.translate(0, 40);
      ctx.rotate(-0.04);
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 5;
      ctx.strokeRect(-182, -30, 364, 60);
      ctx.fillStyle = '#dc2626';
      ctx.font = '900 24px "Montserrat", "Arial Black", sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(clipText.slice(0, 26), 0, 2);
      ctx.restore();

      ctx.fillStyle = '#475569';
      ctx.fillRect(-58, -70, 116, 28);

      ctx.fillStyle = '#141923';
      ctx.strokeStyle = '#05070c';
      ctx.lineWidth = 4;
      for (const fx of [-92, -32, 28, 86]) {
        ctx.beginPath(); ctx.roundRect(fx - 18, -94, 36, 56, 14); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    }

    // 7. RICH CORRUGATED STEEL ROLLER SHUTTER ABOVE GAP (NO empty flat dark upper half!)
    drawCorrugatedPanel(ctx, 0, 0, W, shutterBottomY, '#273549', '#141d2b', 40);
    // Warm upward sodium-orange bounce light illuminating the lower half of the shutter ribs!
    const upBounce = ctx.createLinearGradient(0, shutterBottomY, 0, shutterBottomY - 340);
    upBounce.addColorStop(0, `rgba(251,146,60,${0.38 * flick})`);
    upBounce.addColorStop(0.45, `rgba(234,88,12,${0.14 * flick})`);
    upBounce.addColorStop(1, 'rgba(39,53,73,0)');
    ctx.fillStyle = upBounce;
    ctx.fillRect(0, shutterBottomY - 340, W, 340);

    // Side roller guide tracks & structural vertical rivet seams
    ctx.fillStyle = '#101723';
    ctx.fillRect(0, 0, 62, shutterBottomY);
    ctx.fillRect(W - 62, 0, 62, shutterBottomY);
    ctx.strokeStyle = 'rgba(7,10,16,0.75)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(62, 0); ctx.lineTo(62, shutterBottomY);
    ctx.moveTo(W - 62, 0); ctx.lineTo(W - 62, shutterBottomY);
    ctx.stroke();

    // Heavy rusted bottom steel T-bar lock rail + hex rivets catching warm orange upward light!
    const barY = shutterBottomY - 68;
    const barG = ctx.createLinearGradient(0, barY, 0, shutterBottomY);
    barG.addColorStop(0, '#475569');
    barG.addColorStop(0.5, '#3b2c26'); // weathered rust tint
    barG.addColorStop(1, '#1e293b');
    ctx.fillStyle = barG;
    ctx.fillRect(0, barY, W, 62);
    ctx.strokeStyle = '#090d14';
    ctx.lineWidth = 5;
    ctx.strokeRect(0, barY, W, 62);

    // Dark industrial rivets along bottom steel lock bar
    for (let rx = 110; rx <= W - 110; rx += 120) {
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.arc(rx, barY + 31, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(251,146,60,0.42)';
      ctx.beginPath(); ctx.arc(rx, barY + 34, 4, 0, Math.PI); ctx.fill();
    }

    // Bottom rubber seal lip + bright orange rim edge
    ctx.fillStyle = '#070a10';
    ctx.fillRect(0, shutterBottomY - 8, W, 11);
    ctx.fillStyle = `rgba(254,215,170,${0.72 * flick})`;
    ctx.fillRect(0, shutterBottomY - 10, W, 3.5);

    // If showEyes: gloved fingertips curling around shutter bottom edge
    if (props.showEyes) {
      for (const handSide of [-1, 1]) {
        const hx = W * 0.5 + handSide * 265;
        ctx.fillStyle = '#18202c';
        ctx.strokeStyle = '#05070e';
        ctx.lineWidth = 4;
        for (let f = 0; f < 4; f++) {
          const fx = hx + (f - 1.5) * 28;
          ctx.beginPath(); ctx.roundRect(fx - 12, shutterBottomY - 28, 24, 42, 10); ctx.fill(); ctx.stroke();
        }
      }
    }

    drawDustMotes(ctx, t, 38, shutterBottomY, floorY + 260, 'rgba(254,240,138,0.34)');
  }

  // ---- SCENE 6: storage_padlock_breach ----
  // Bolted steel hasp + protruding curved U-staple eye with brass shackle THREADED THROUGH + testingTap & cuttersClamped!
  function drawStoragePadlockBreach(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const bayLabel = String(props.bayLabel || 'BAY 14').toUpperCase();
    const cuttersClamped = props.cuttersClamped !== false;
    const testingTap = !!props.testingTap && !cuttersClamped;
    const tension = clamp((typeof props.snapTension === 'number' ? props.snapTension * 0.55 : 0.35) + p * 0.65, 0, 1);

    // Tap pulse when testingTap: two distinct metallic clink hits across beatProgress!
    const tapWave = testingTap
      ? Math.max(0, Math.sin(clamp((p - 0.12) / 0.76, 0, 1) * Math.PI * 2))
      : 0;
    const tapImpact = testingTap && (Math.abs(p - 0.31) < 0.06 || Math.abs(p - 0.69) < 0.06);

    const shakeMag = cuttersClamped ? (3 + tension * 10) : (tapImpact ? 8 : 1.5);
    const jx = Math.sin(t * 78) * shakeMag;
    const jy = Math.cos(t * 69) * (shakeMag * 0.8);

    ctx.save();
    ctx.translate(jx, jy);

    // 1. Corrugated industrial dark-teal steel roller-shutter backdrop
    drawCorrugatedPanel(ctx, -30, -30, W + 60, H + 60, '#19353c', '#0e2228', 46);

    // 2. Heavy Bolted Galvanized Steel Hasp Backing Plate + Deep Cast Drop Shadow onto shutter ribs!
    const plateX = 115, plateY = 395, plateW = 850, plateH = 270;
    ctx.fillStyle = 'rgba(3,6,11,0.68)';
    ctx.beginPath(); ctx.roundRect(plateX + 14, plateY + 18, plateW, plateH, 16); ctx.fill();

    const steelG = ctx.createLinearGradient(plateX, plateY, plateX, plateY + plateH);
    steelG.addColorStop(0, '#64748b');
    steelG.addColorStop(0.45, '#475569');
    steelG.addColorStop(1, '#1e293b');
    ctx.fillStyle = steelG;
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.roundRect(plateX, plateY, plateW, plateH, 16); ctx.fill(); ctx.stroke();

    // Scratched brushed-metal weathering streaks across steel plate
    ctx.strokeStyle = 'rgba(226,232,240,0.08)';
    ctx.lineWidth = 2;
    for (let wy = plateY + 24; wy < plateY + plateH - 20; wy += 18) {
      ctx.beginPath(); ctx.moveTo(plateX + 20, wy); ctx.lineTo(plateX + plateW - 20, wy + 4); ctx.stroke();
    }

    // 4 Heavy Hex Mounting Bolts with washers
    for (const [bx, by] of [
      [plateX + 48, plateY + 48], [plateX + plateW - 48, plateY + 48],
      [plateX + 48, plateY + plateH - 48], [plateX + plateW - 48, plateY + plateH - 48]
    ]) {
      ctx.fillStyle = '#334155';
      ctx.beginPath(); ctx.arc(bx, by, 24, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath(); ctx.arc(bx, by, 16, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 4; ctx.stroke();
    }

    // Stenciled Bay Plate Label ("BAY 10" or "BAY 14")
    ctx.fillStyle = '#facc15';
    ctx.font = '900 48px "Montserrat", "Arial Black", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(bayLabel, plateX + 96, plateY + 86);

    // Heavy horizontal bolted steel hasp strap crossing the plate!
    const strapY = plateY + 142;
    ctx.fillStyle = 'rgba(3,6,11,0.58)';
    ctx.fillRect(plateX + 44, strapY + 10, plateW - 88, 66);
    const strapG = ctx.createLinearGradient(0, strapY, 0, strapY + 66);
    strapG.addColorStop(0, '#94a3b8');
    strapG.addColorStop(0.35, '#475569');
    strapG.addColorStop(1, '#1e293b');
    ctx.fillStyle = strapG;
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.roundRect(plateX + 42, strapY, plateW - 84, 66, 12); ctx.fill(); ctx.stroke();

    // Recessed vertical hasp slot where the curved steel U-staple eye protrudes!
    const lockCX = 540;
    const stapleY = strapY + 33;
    ctx.fillStyle = '#05080f';
    ctx.beginPath(); ctx.roundRect(lockCX - 34, strapY + 10, 68, 46, 10); ctx.fill();

    // 3. BACK HALF OF PROTRUDING STEEL U-STAPLE EYE (behind padlock shackle)
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 24;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(lockCX - 22, stapleY - 8);
    ctx.quadraticCurveTo(lockCX - 22, stapleY + 62, lockCX, stapleY + 68);
    ctx.stroke();

    // 4. PADLOCK GROUP (subtle rattle swing when tapped!)
    const swingAng = testingTap ? (tapImpact ? 0.085 : Math.sin(t * 28) * 0.03) : (Math.sin(t * 60) * 0.015 * tension);
    ctx.save();
    ctx.translate(lockCX, stapleY + 46);
    ctx.rotate(swingAng);
    ctx.translate(-lockCX, -(stapleY + 46));

    const lockY = 720;

    // Deep cast drop shadow of padlock body & shackle onto corrugated steel shutter ribs!
    ctx.fillStyle = 'rgba(2,5,10,0.72)';
    ctx.beginPath();
    ctx.roundRect(lockCX - 118, lockY + 20, 276, 250, 24);
    ctx.fill();

    // Hardened Chrome-Steel Padlock Shackle visibly arching THROUGH the protruding U-staple eye!
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 42;
    ctx.beginPath(); ctx.arc(lockCX, lockY + 2, 86, Math.PI, Math.PI * 2); ctx.stroke();

    const shackleG = ctx.createLinearGradient(lockCX - 90, lockY - 90, lockCX + 90, lockY);
    shackleG.addColorStop(0, '#e2e8f0');
    shackleG.addColorStop(0.5, '#94a3b8');
    shackleG.addColorStop(1, '#475569');
    ctx.strokeStyle = shackleG;
    ctx.lineWidth = 30;
    ctx.beginPath(); ctx.arc(lockCX, lockY + 2, 86, Math.PI, Math.PI * 2); ctx.stroke();
    // Specular ridge along top of steel shackle
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(lockCX, lockY + 2, 92, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();

    // Weathered Brushed-Brass Industrial Padlock Body (x: 406..674, y: 720..965)
    const brassG = ctx.createLinearGradient(lockCX - 135, lockY, lockCX + 135, lockY + 245);
    brassG.addColorStop(0, '#e5b832');
    brassG.addColorStop(0.32, '#b98316');
    brassG.addColorStop(0.70, '#8c5c10');
    brassG.addColorStop(1, '#57360b');
    ctx.fillStyle = brassG;
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.roundRect(lockCX - 134, lockY, 268, 244, 20); ctx.fill(); ctx.stroke();

    // Weathered scuff lines + brushed specular edge + recessed rivets + realistic brass cylinder keyhole
    ctx.fillStyle = 'rgba(254,249,195,0.22)';
    ctx.fillRect(lockCX - 112, lockY + 14, 30, 216);
    ctx.strokeStyle = 'rgba(30,20,8,0.28)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(lockCX - 95, lockY + 55); ctx.lineTo(lockCX + 80, lockY + 62);
    ctx.moveTo(lockCX - 70, lockY + 188); ctx.lineTo(lockCX + 98, lockY + 178);
    ctx.stroke();

    // Recessed steel cylinder plug + keyhole
    ctx.fillStyle = '#422c0c';
    ctx.beginPath(); ctx.arc(lockCX, lockY + 126, 44, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#090d16';
    ctx.beginPath(); ctx.arc(lockCX, lockY + 114, 18, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(lockCX - 8, lockY + 118, 16, 46);

    ctx.restore(); // end padlock swing

    // 5. FRONT HALF OF PROTRUDING STEEL U-STAPLE EYE (drawn OVER shackle to physically interlock them!)
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 32;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(lockCX + 22, stapleY - 6);
    ctx.quadraticCurveTo(lockCX + 26, stapleY + 62, lockCX - 2, stapleY + 68);
    ctx.stroke();
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 20;
    ctx.beginPath();
    ctx.moveTo(lockCX + 22, stapleY - 6);
    ctx.quadraticCurveTo(lockCX + 26, stapleY + 62, lockCX - 2, stapleY + 68);
    ctx.stroke();

    // 6. HEAVY CRIMSON-HANDLED BOLT-CUTTERS (Either testingTap OR cuttersClamped!)
    if (cuttersClamped || testingTap) {
      const enterOffset = testingTap ? lerp(-240, -16, tapWave) : 0;
      const biteX = lockCX - 86 + enterOffset;
      const biteY = 674;
      const squeeze = cuttersClamped ? lerp(0.18, 0.02, tension) : lerp(0.28, 0.16, tapWave);

      ctx.save();
      ctx.translate(biteX, biteY);

      for (const side of [-1, 1]) {
        ctx.save();
        ctx.rotate(side * (0.32 + squeeze));
        ctx.fillStyle = '#334155';
        ctx.strokeStyle = '#090d16';
        ctx.lineWidth = 6;
        ctx.beginPath(); ctx.roundRect(-240, -24, 245, 48, 12); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#b91c1c';
        ctx.beginPath(); ctx.roundRect(-520, -30, 310, 60, 26); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.14)';
        ctx.fillRect(-490, -18, 260, 12);
        ctx.restore();
      }

      // Forged cutting jaws
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(-48, -62); ctx.lineTo(36, -12); ctx.lineTo(-10, -2); ctx.lineTo(-74, -22);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-48, 62); ctx.lineTo(36, 12); ctx.lineTo(-10, 2); ctx.lineTo(-74, 22);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      ctx.fillStyle = '#94a3b8';
      ctx.beginPath(); ctx.arc(-44, -22, 13, 0, Math.PI * 2); ctx.arc(-44, 22, 13, 0, Math.PI * 2); ctx.fill();

      // Metallic clink glint on testingTap OR explosive fracture sparks on cuttersClamped!
      if (testingTap && tapImpact) {
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 4;
        for (let s = 0; s < 6; s++) {
          const ang = (s / 6) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(28 + Math.cos(ang) * 10, Math.sin(ang) * 10);
          ctx.lineTo(28 + Math.cos(ang) * 44, Math.sin(ang) * 44);
          ctx.stroke();
        }
      } else if (cuttersClamped && tension > 0.25) {
        ctx.strokeStyle = '#020617';
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(-4, -8); ctx.lineTo(18, 0); ctx.lineTo(-2, 10); ctx.stroke();

        const sparkCount = Math.round(6 + tension * 16);
        for (let s = 0; s < sparkCount; s++) {
          const ang = ((s * 2.399) + Math.floor(t * 24) * 0.7) % (Math.PI * 2);
          const dist = 18 + (((s * 37 + Math.floor(t * 30) * 19) % 100) / 100) * (120 + tension * 220);
          const len = 18 + tension * 34;
          ctx.strokeStyle = s % 3 === 0 ? '#ffffff' : (s % 2 === 0 ? '#fef08a' : '#fb923c');
          ctx.lineWidth = s % 3 === 0 ? 5 : 3.5;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * dist, Math.sin(ang) * dist);
          ctx.lineTo(Math.cos(ang) * (dist + len), Math.sin(ang) * (dist + len));
          ctx.stroke();
        }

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
