// ============================================================================
// BEHIND THE LATCH — v8.3.0 (Round 12) Unified US-LHD 2D Graphic-Novel Ink-Noir Engine
//   THE CURB RIDE (12:48 A.M.) — Intimate Domestic Cold-Paradox 50/50 Dilemma
//   - Zero HUD-on-Phone Collisions + Right-Hand Mirrored Macro (#08)
//   - Crisp Programmatic Call UI (#07 'RINGING...' / 'CANCEL', Zero Obscuring Droplets)
//   - Live Speech-Burst Equalizer Bars (#08, #11, #13)
//   - Continuous Wet-Lawn Framing (#13) & Receding Curb (#11) — Zero House Continuity Breaks
//   - Trembling Illustrated Gloved Hand -> Tumbling Keys -> Grounded Wet Turf (#12)
//   - 3-Point Perspective Wet Silver Front-Hinged Passenger Door + Warm Dome Reveal (#15 & #16)
//   - Pixel-Locked Dilemma Split (x=456) With Extra Right-Rail Safe Margin (#17)
// ============================================================================
(function (global) {
  'use strict';

  const W = 1080;
  const H = 1920;

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function easeOutCubic(u) { const c = clamp(u, 0, 1); return 1 - Math.pow(1 - c, 3); }
  function easeInOutCubic(u) {
    const c = clamp(u, 0, 1);
    return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
  }
  function hash(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123; return x - Math.floor(x); }

  const imgCache = {};
  (function preloadAll() {
    const map = global.HorrorCurbRideImages || {};
    Object.keys(map).forEach((k) => {
      const im = new Image();
      im.src = map[k];
      imgCache[k] = im;
    });
  })();

  function getPlate(key) {
    let im = imgCache[key];
    if (!im) {
      const map = global.HorrorCurbRideImages || {};
      if (map[key]) {
        im = new Image();
        im.src = map[key];
        imgCache[k] = im;
      }
    }
    return (im && im.complete && im.naturalWidth > 0) ? im : null;
  }

  function drawPlateCover(ctx, key, opts) {
    const im = getPlate(key);
    const o = opts || {};
    const zoom = Math.max(1.0, o.zoom ?? 1.0);
    const panX = o.panX ?? 0;
    const panY = o.panY ?? 0;
    const rot = o.rot ?? 0;
    const fx = o.focusX ?? W * 0.5;
    const fy = o.focusY ?? H * 0.44;
    const alpha = o.alpha ?? 1.0;

    if (!im) {
      ctx.fillStyle = '#060c18';
      ctx.fillRect(0, 0, W, H);
      return false;
    }

    const minOverscan = 1.0 + Math.abs(panX) / (W * 0.46) + Math.abs(panY) / (H * 0.46) + Math.abs(rot) * 1.4;
    const safeZoom = Math.max(zoom, minOverscan);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(fx + panX, fy + panY);
    if (rot) ctx.rotate(rot);
    ctx.scale(safeZoom, safeZoom);
    ctx.translate(-fx, -fy);
    ctx.drawImage(im, 0, 0, W, H);
    ctx.restore();
    return true;
  }

  function drawRainStreaks(ctx, t, count, alpha, slant) {
    const cnt = count || 95;
    const al = alpha ?? 0.28;
    const dx = slant ?? -24;
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 0; i < cnt; i++) {
      const depth = hash(i * 19.7);
      const speed = 1550 + depth * 1150;
      const len = 42 + depth * 62;
      const rx = ((hash(i * 7.3) * (W + 320) + t * (dx * 7.5)) % (W + 320) + (W + 320)) % (W + 320) - 160;
      const ry = ((hash(i * 13.1) * (H + 260) + t * speed) % (H + 260)) - 130;
      ctx.strokeStyle = `rgba(186,230,253,${(al * (0.35 + 0.65 * depth)).toFixed(3)})`;
      ctx.lineWidth = 1.2 + depth * 1.4;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx + dx * (len / 75), ry + len);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawRainRipples(ctx, t, yMin, yMax, count) {
    ctx.save();
    const cnt = count || 22;
    for (let pi = 0; pi < cnt; pi++) {
      const px = hash(pi * 17.1) * W;
      const py = yMin + hash(pi * 23.7) * (yMax - yMin);
      const cyc = ((t * 1.65 + hash(pi * 9.3)) % 1.0);
      if (cyc < 0.45) {
        const u = cyc / 0.45;
        ctx.strokeStyle = `rgba(186,230,253,${((1 - u) * 0.26).toFixed(3)})`;
        ctx.lineWidth = 2.0;
        ctx.beginPath(); ctx.ellipse(px, py, 9 + u * 28, 3.2 + u * 9, 0, 0, Math.PI * 2); ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawVignette(ctx, strength, crimson) {
    const s = strength ?? 0.44;
    const vg = ctx.createRadialGradient(W * 0.5, H * 0.44, W * 0.30, W * 0.5, H * 0.48, H * 0.66);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(0.72, crimson ? `rgba(26,4,10,${(s * 0.26).toFixed(3)})` : `rgba(2,6,14,${(s * 0.26).toFixed(3)})`);
    vg.addColorStop(1, crimson ? `rgba(14,2,6,${s.toFixed(3)})` : `rgba(2,4,10,${s.toFixed(3)})`);
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);
  }

  function drawCaptionScrim(ctx, strength) {
    const a = strength ?? 0.42;
    const g = ctx.createLinearGradient(0, 965, 0, 1265);
    g.addColorStop(0, 'rgba(3,6,12,0)');
    g.addColorStop(0.42, `rgba(3,6,12,${a.toFixed(3)})`);
    g.addColorStop(1, `rgba(3,6,12,${(a * 0.50).toFixed(3)})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 965, W, 300);
  }

  // ---- INKED HAND + SLEEVE + LIVE OLED SMARTPHONE (supports `flipHand: true` for right-hand visual variety!) ----
  function drawInkedHandPhone(ctx, opts, drawScreenFn) {
    const cx = opts.cx ?? 464;
    const cy = opts.cy ?? 720;
    const scale = opts.scale ?? 1.72;
    const tilt = opts.tilt ?? 0;
    const flipHand = !!opts.flipHand;
    const rimRgb = opts.rimRgb || '56,189,248';
    const bounceRgb = opts.bounceRgb || null;
    const dimGloveRim = !!opts.dimGloveRim;

    const sprite = getPlate('hand_phone');
    const sc = global.HorrorCurbRideHandScreen || {
      x: 0.6634, y: 0.0486, w: 0.223, h: 0.2237, imgW: 493, imgH: 859
    };
    const imgW = sc.imgW * scale;
    const imgH = sc.imgH * scale;
    const scCx = (sc.x + sc.w * 0.5) * imgW;
    const scCy = (sc.y + sc.h * 0.5) * imgH;
    const sw = sc.w * imgW;
    const sh = sc.h * imgH;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tilt);

    const halo = ctx.createRadialGradient(0, 0, 24, 0, 0, Math.max(sw, sh) * 0.90);
    halo.addColorStop(0, `rgba(${rimRgb},0.32)`);
    halo.addColorStop(0.55, `rgba(${rimRgb},0.09)`);
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(-380, -380, 760, 760);

    // Draw inked hand+sleeve (mirrored cleanly when `flipHand: true` for right-hand framing variety!)
    ctx.save();
    if (flipHand) ctx.scale(-1, 1);
    if (sprite) {
      ctx.drawImage(sprite, -scCx, -scCy, imgW, imgH);
    }

    if (bounceRgb) {
      ctx.save();
      if (dimGloveRim) {
        const dG = ctx.createRadialGradient(-sw * 0.62, sh * 0.06, 10, -sw * 0.58, sh * 0.14, sw * 0.95);
        dG.addColorStop(0, 'rgba(22,4,8,0.42)');
        dG.addColorStop(0.65, 'rgba(18,4,8,0.16)');
        dG.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = dG;
        ctx.beginPath(); ctx.ellipse(-sw * 0.55, sh * 0.10, sw * 0.62, sh * 0.58, 0.15, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalCompositeOperation = 'screen';
      const bL = ctx.createRadialGradient(-sw * 0.46, sh * 0.04, 6, -sw * 0.46, sh * 0.04, sw * 0.72);
      bL.addColorStop(0, `rgba(${bounceRgb},0.34)`);
      bL.addColorStop(0.55, `rgba(${bounceRgb},0.14)`);
      bL.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = bL;
      ctx.beginPath(); ctx.ellipse(-sw * 0.46, sh * 0.05, sw * 0.56, sh * 0.44, 0, 0, Math.PI * 2); ctx.fill();

      const bR = ctx.createRadialGradient(sw * 0.48, sh * 0.08, 6, sw * 0.48, sh * 0.08, sw * 0.54);
      bR.addColorStop(0, `rgba(${bounceRgb},0.28)`);
      bR.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = bR;
      ctx.beginPath(); ctx.ellipse(sw * 0.48, sh * 0.08, sw * 0.42, sh * 0.42, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // Draw OLED UI RIGHT-SIDE-UP & UNMIRRORED cleanly inside normalized virtual 188x326 screen space (ZERO bezel clipping at any scale!)
    const sx = -sw * 0.5;
    const sy = -sh * 0.5;
    const vw = 188, vh = 326;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(sx, sy, sw, sh, 12);
    ctx.clip();

    if (drawScreenFn) {
      ctx.save();
      ctx.scale(sw / vw, sh / vh);
      drawScreenFn(ctx, -vw * 0.5, -vh * 0.5, vw, vh);
      ctx.restore();
    }

    // Subtle glass sheen strictly off center text; tiny droplets tucked strictly in screen corners (ZERO text garbling!)
    ctx.strokeStyle = 'rgba(224,242,254,0.06)'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(sx + sw * 0.12, sy + sh * 0.92); ctx.lineTo(sx + sw * 0.92, sy + sh * 0.10); ctx.stroke();
    const cornerDrops = [
      [sx + 14, sy + 36, 2.3], [sx + sw - 16, sy + 44, 2.0],
      [sx + 16, sy + sh - 18, 2.4], [sx + sw - 14, sy + sh - 22, 2.1]
    ];
    for (const [dx, dy, dr] of cornerDrops) {
      ctx.fillStyle = 'rgba(224,242,254,0.28)';
      ctx.beginPath(); ctx.ellipse(dx, dy, dr * 0.72, dr * 1.15, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    ctx.strokeStyle = `rgba(${rimRgb},0.52)`;
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.roundRect(sx, sy, sw, sh, 12); ctx.stroke();

    ctx.restore();
  }

  // ---- SCENE 1: CONSISTENT US-LHD SEDAN PULL-UP (#01), BUMPER DENT (#03) & GROUNDED OPEN-DOOR SPLIT (#16) ----
  function drawCurbDrivewayCar(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const variant = props.variant || 'wide_pullup';

    if (variant === 'bumper_dent_macro') {
      const vibY = Math.sin(t * 42) * 0.9;
      const z = lerp(1.01, 1.045, easeOutCubic(p));
      // Dent sits at exact (623, 960) in p03_bumper_door -> keep focus right on dent so bracket tracks cleanly!
      drawPlateCover(ctx, 'p03_bumper_door', { zoom: z, panY: vibY, focusX: 623, focusY: 960 });

      const hlPulse = 0.10 + 0.035 * Math.sin(t * 6.5);
      const dg = ctx.createRadialGradient(440, 860, 14, 440, 880, 260);
      dg.addColorStop(0, `rgba(253,224,71,${hlPulse.toFixed(3)})`);
      dg.addColorStop(1, 'rgba(253,224,71,0)');
      ctx.fillStyle = dg; ctx.fillRect(160, 580, 580, 580);

      // Crisp pulsing amber forensic corner brackets centered squarely around (623, 960) crumpled bumper dent!
      if (p >= 0.35) {
        const a = easeOutCubic(clamp((p - 0.35) / 0.14, 0, 1));
        const pulse = 0.76 + 0.24 * Math.sin(t * 8.5);
        ctx.save();
        ctx.globalAlpha = a;
        ctx.strokeStyle = `rgba(250,204,21,${(0.92 * pulse).toFixed(3)})`;
        ctx.lineWidth = 4.0;
        ctx.lineCap = 'round';
        const bx1 = 516, bx2 = 730, by1 = 904, by2 = 1008, bl = 26;
        ctx.beginPath();
        ctx.moveTo(bx1 + bl, by1); ctx.lineTo(bx1, by1); ctx.lineTo(bx1, by1 + bl);
        ctx.moveTo(bx1 + bl, by2); ctx.lineTo(bx1, by2); ctx.lineTo(bx1, by2 - bl);
        ctx.moveTo(bx2 - bl, by1); ctx.lineTo(bx2, by1); ctx.lineTo(bx2, by1 + bl);
        ctx.moveTo(bx2 - bl, by2); ctx.lineTo(bx2, by2); ctx.lineTo(bx2, by2 - bl);
        ctx.stroke();

        // Crisp leader line connecting bracket up-right to SAME DENT stamp at (736, 792)
        ctx.strokeStyle = 'rgba(250,204,21,0.90)';
        ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.moveTo(732, 822); ctx.lineTo(718, 904); ctx.stroke();
        ctx.fillStyle = '#facc15';
        ctx.beginPath(); ctx.arc(718, 904, 5.2, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      drawRainStreaks(ctx, t, 108, 0.30, -22);
      drawRainRipples(ctx, t, 1140, 1840, 18);
      drawVignette(ctx, 0.42, false);
      drawCaptionScrim(ctx, 0.44);
      return;
    }

    if (variant === 'split_house_car') {
      // Beat 16 ("Car door left. Dark house right. Choose fast."):
      const sp = props.splitPhase === 1 ? (0.5 + p * 0.5) : (props.splitPhase === 0 ? (p * 0.5) : p);
      const panX = lerp(4, -2, easeOutCubic(sp));
      const z = lerp(1.01, 1.03, easeOutCubic(sp));
      drawPlateCover(ctx, 'p16_standoff', { zoom: z, panX, focusX: 480, focusY: 760 });

      const splitL = ctx.createRadialGradient(240, 860, 20, 240, 860, 380);
      splitL.addColorStop(0, 'rgba(56,189,248,0.14)'); splitL.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = splitL; ctx.fillRect(0, 420, 560, 760);

      const splitR = ctx.createRadialGradient(840, 620, 20, 840, 620, 420);
      splitR.addColorStop(0, 'rgba(220,38,38,0.08)'); splitR.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = splitR; ctx.fillRect(480, 260, 600, 760);

      // Clean subtle moonlight catchlight on the foreshortened dropped keys (relying on crisp top-right KEYS / ON LAWN HUD badge, zero clutter beside caption!)
      const glint = 0.55 + 0.45 * Math.sin(t * 7.5);
      const kx = 836 + panX * 0.5, ky = 1072;
      const kg = ctx.createRadialGradient(kx, ky, 2, kx, ky, 32);
      kg.addColorStop(0, `rgba(254,240,138,${(0.32 * glint).toFixed(3)})`);
      kg.addColorStop(1, 'rgba(254,240,138,0)');
      ctx.fillStyle = kg; ctx.fillRect(kx - 36, ky - 36, 72, 72);

      drawRainStreaks(ctx, t, 110, 0.30, -20);
      drawRainRipples(ctx, t, 1180, 1840, 20);
      drawVignette(ctx, 0.44, false);
      drawCaptionScrim(ctx, 0.46);
      return;
    }

    // Beat 01 ("Your best friend pulls up outside.")
    const settleX = lerp(-22, 0, easeOutCubic(clamp(p / 0.62, 0, 1)));
    const z = lerp(1.03, 1.07, easeOutCubic(p));
    drawPlateCover(ctx, 'p01_curb_wide', { zoom: z, panX: settleX, focusX: 540, focusY: 760 });

    const hl = 0.14 + 0.04 * Math.sin(t * 9);
    const hG = ctx.createRadialGradient(500 + settleX, 875, 14, 540 + settleX, 930, 280);
    hG.addColorStop(0, `rgba(254,240,138,${hl.toFixed(3)})`);
    hG.addColorStop(1, 'rgba(254,240,138,0)');
    ctx.fillStyle = hG; ctx.fillRect(220, 620, 640, 560);

    drawRainStreaks(ctx, t, 112, 0.30, -22);
    drawRainRipples(ctx, t, 1080, 1860, 24);
    drawVignette(ctx, 0.42, false);
    drawCaptionScrim(ctx, 0.44);
  }

  // ---- SCENE 2: CONSISTENT LEFT-HAND PHONE FRAMINGS (#02, #07, #08 URGENT PUSH-IN, #11 RECEDING CURB, #13 CONTINUOUS LAWN) ----
  function drawCurbPhoneText(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const st = props.state || 'text_20min';
    const isCalling = st === 'calling';
    const isHwy = st === 'connected_hwy';
    const isPassed = st === 'passed_test';
    const isKnew = st === 'knew_keys';
    const isDanger = isKnew && (typeof props.dangerPhase === 'boolean' ? props.dangerPhase : (p >= 0.42));

    // Beat #13 stays ONE continuous downward wet-lawn shot (`p13_bg_keys_dof`) from p=0..1 — ZERO background teleport!
    const bgKey = isKnew ? 'p13_bg_keys_dof'
      : (isHwy ? 'p08_bg_hwy_ots'
        : (isCalling ? 'p07_bg_stepback'
          : (isPassed ? 'p11_bg_home' : 'p02_bg_curb')));
    drawPlateCover(ctx, bgKey, {
      zoom: lerp(1.01, isHwy ? 1.07 : 1.05, easeOutCubic(p)),
      panX: isHwy ? lerp(4, -6, p) : (isCalling ? lerp(-6, 6, p) : 0),
      focusX: isKnew ? 660 : 540,
      focusY: isKnew ? 820 : 760
    });

    if (isDanger) {
      ctx.fillStyle = 'rgba(28, 4, 10, 0.14)';
      ctx.fillRect(0, 0, W, H);
    } else {
      ctx.fillStyle = 'rgba(4, 8, 16, 0.08)';
      ctx.fillRect(0, 0, W, H);
    }

    // Subtle metallic moonlight glint right on the dropped keys on right-center wet lawn in #13!
    if (isKnew) {
      const kGlint = 0.55 + 0.45 * Math.sin(t * 7.2);
      const kg = ctx.createRadialGradient(736, 836, 4, 736, 836, 66);
      kg.addColorStop(0, `rgba(254,240,138,${(0.28 * kGlint).toFixed(3)})`);
      kg.addColorStop(1, 'rgba(254,240,138,0)');
      ctx.fillStyle = kg; ctx.fillRect(660, 760, 152, 152);
    }

    // Distinct, visually varied LEFT-hand framings across ALL 5 phone beats (ZERO static PowerPoint repetition, ZERO mirror flip!):
    // - #02: Centered text reading (scale 1.70, cx 472, cy 732)
    // - #07: Stepped-back lower-left dialing beside idling car (scale 1.48, cx 318, cy 774, tilt -0.10)
    // - #08: TIGHT SPEAKERPHONE MACRO PUSH-IN (scale 1.92, cx 448, cy 762, tilt +0.045 — 30% punch-in on live voice!)
    // - #11: Low-left physical retreat across wet grass as sedan shrinks into distance (scale 1.46, cx 326, cy 788, tilt -0.075)
    // - #13: Lawn-grounded crimson/dark-green re-graded phone looking down past keys (scale 1.54, cx 296, cy 756, tilt +0.068)
    const phoneCx = isKnew ? 296 : (isHwy ? 448 : (isPassed ? 326 : (isCalling ? 318 : 472)));
    const phoneCy = isKnew ? 756 : (isHwy ? 762 : (isPassed ? 788 : (isCalling ? 774 : 732)));
    const phoneScale = isKnew ? 1.54 : (isHwy ? 1.92 : (isPassed ? 1.46 : (isCalling ? 1.48 : 1.70)));
    const tiltRad = isKnew ? 0.068 : (isHwy ? 0.045 : (isPassed ? -0.075 : (isCalling ? -0.10 : -0.025)));
    const flipHand = false;

    // Live animated speakerphone sound ripples radiating cleanly from phone earpiece during speech (#08, #11, #13)
    if (isHwy || isPassed || isDanger) {
      const rippleRgb = isDanger ? '239,68,68' : (isPassed ? '34,197,94' : '56,189,248');
      ctx.save();
      ctx.translate(phoneCx, phoneCy);
      for (let ri = 0; ri < 3; ri++) {
        const ru = ((t * (isDanger ? 1.7 : (isHwy ? 1.55 : 1.35)) + ri * 0.33) % 1.0);
        ctx.strokeStyle = `rgba(${rippleRgb},${((1 - ru) * (isDanger ? 0.56 : (isHwy ? 0.48 : 0.38))).toFixed(3)})`;
        ctx.lineWidth = isDanger ? 3.4 : (isHwy ? 3.0 : 2.6);
        const sideDir = flipHand ? -1 : 1;
        const arcA = sideDir > 0 ? -Math.PI * 0.32 : Math.PI * 0.68;
        const arcB = sideDir > 0 ? Math.PI * 0.32 : Math.PI * 1.32;
        ctx.beginPath();
        ctx.arc(sideDir * 94, 0, 34 + ru * 124, arcA, arcB);
        ctx.stroke();
      }
      ctx.restore();
    }

    drawRainStreaks(ctx, t, 86, 0.24, -18);

    const tremorX = isDanger ? Math.sin(t * 48) * 2.6 : (isHwy ? Math.sin(t * 26) * 2.1 : Math.sin(t * 4.5) * 1.0);
    const tremorY = isDanger ? Math.cos(t * 41) * 2.0 : (isHwy ? Math.cos(t * 22) * 1.6 : Math.cos(t * 3.2) * 1.1);
    const rimRgb = isDanger ? '239,68,68' : (isPassed ? '34,197,94' : '56,189,248');
    const bounceRgb = isDanger ? '239,68,68' : (isPassed ? '34,197,94' : (isHwy ? '56,189,248' : null));

    drawInkedHandPhone(ctx, {
      cx: phoneCx + tremorX,
      cy: phoneCy + tremorY,
      scale: phoneScale,
      tilt: tiltRad,
      flipHand,
      rimRgb,
      bounceRgb,
      dimGloveRim: isKnew
    }, (c, sx, sy, sw, sh) => {
      const screenG = c.createLinearGradient(0, sy, 0, sy + sh);
      if (isDanger) {
        screenG.addColorStop(0, '#2c0710'); screenG.addColorStop(1, '#090306');
      } else if (isPassed) {
        screenG.addColorStop(0, '#072419'); screenG.addColorStop(1, '#040e0b');
      } else {
        screenG.addColorStop(0, '#0b182e'); screenG.addColorStop(1, '#050a14');
      }
      c.fillStyle = screenG;
      c.fillRect(sx, sy, sw, sh);

      c.fillStyle = '#020617';
      c.beginPath(); c.roundRect(-28, sy + 7, 56, 13, 6); c.fill();
      c.fillStyle = '#cbd5e1';
      c.font = '900 13px Consolas, monospace';
      c.textAlign = 'left'; c.textBaseline = 'middle';
      c.fillText('12:48', sx + 10, sy + 14);
      c.textAlign = 'right';
      c.fillText('5G', sx + sw - 10, sy + 14);

      if (st === 'text_20min') {
        // +28% LARGER, ultra-readable mobile chat bubbles!
        c.fillStyle = 'rgba(15,23,42,0.96)';
        c.fillRect(sx, sy + 24, sw, 42);
        c.fillStyle = '#38bdf8';
        c.beginPath(); c.arc(sx + 26, sy + 45, 11, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#020617'; c.font = '900 14px sans-serif'; c.textAlign = 'center';
        c.fillText('D', sx + 26, sy + 46);
        c.fillStyle = '#f8fafc'; c.font = '900 19px "Montserrat", sans-serif'; c.textAlign = 'left';
        c.fillText('DEVON', sx + 46, sy + 46);

        c.fillStyle = '#2563eb';
        c.beginPath(); c.roundRect(sx + 24, sy + 76, sw - 32, 42, 14); c.fill();
        c.fillStyle = '#ffffff'; c.font = '900 20px "Montserrat", sans-serif'; c.textAlign = 'center';
        c.fillText('Almost here?', sx + 24 + (sw - 32) / 2, sy + 98, sw - 42);

        const pop = easeOutCubic(clamp(p / 0.22, 0, 1));
        c.save();
        c.translate(sx + 7, sy + 128);
        c.scale(0.95 + 0.05 * pop, 0.95 + 0.05 * pop);
        c.fillStyle = '#1e293b'; c.strokeStyle = '#38bdf8'; c.lineWidth = 2.8;
        c.beginPath(); c.roundRect(0, 0, sw - 14, 138, 15); c.fill(); c.stroke();
        c.fillStyle = '#f8fafc'; c.font = '900 22px "Montserrat", sans-serif'; c.textAlign = 'left';
        c.fillText("Traffic's dead.", 10, 30, sw - 32);
        c.fillStyle = '#38bdf8'; c.font = '900 26px "Montserrat", sans-serif';
        c.fillText('Still 20 mins', 10, 72, sw - 32);
        c.fillText('away.', 10, 110, sw - 32);
        c.restore();

        c.fillStyle = 'rgba(239,68,68,0.32)'; c.strokeStyle = '#ef4444'; c.lineWidth = 2.6;
        c.beginPath(); c.roundRect(sx + 8, sy + 276, sw - 16, 38, 10); c.fill(); c.stroke();
        c.fillStyle = '#ffffff'; c.font = '900 17px Consolas, monospace'; c.textAlign = 'center';
        c.fillText('10 SECONDS AGO', 0, sy + 296, sw - 26);
      } else {
        const acc = isDanger ? '#ef4444' : (isPassed ? '#22c55e' : '#38bdf8');
        c.fillStyle = isDanger ? 'rgba(239,68,68,0.26)' : (isPassed ? 'rgba(34,197,94,0.22)' : 'rgba(56,189,248,0.22)');
        c.strokeStyle = acc; c.lineWidth = 3.2;
        c.beginPath(); c.arc(0, sy + 64, 26, 0, Math.PI * 2); c.fill(); c.stroke();
        c.fillStyle = '#f8fafc'; c.font = '900 27px "Montserrat", sans-serif'; c.textAlign = 'center';
        c.fillText('D', 0, sy + 66);

        c.fillStyle = '#ffffff'; c.font = '900 24px "Montserrat", sans-serif';
        c.fillText('DEVON', 0, sy + 110);

        const subTxt = isDanger
          ? '00:16 · LIVE'
          : (props.subtitle || (isCalling ? 'RINGING...' : (isPassed ? '00:11 · VERIFIED' : '00:02 · LIVE')));
        c.fillStyle = acc;
        c.font = isCalling ? '900 20px "Montserrat", sans-serif' : '900 17px Consolas, monospace';
        c.fillText(subTxt, 0, sy + 140, sw - 14);

        if (isCalling) {
          // Crisp animated ringing arcs + red hang-up button + generously padded CANCEL pill inside virtual 188x326 OLED!
          for (let ri = 0; ri < 2; ri++) {
            const rU = ((t * 1.45 + ri * 0.5) % 1.0);
            c.strokeStyle = `rgba(56,189,248,${((1 - rU) * 0.72).toFixed(3)})`;
            c.lineWidth = 3.0;
            c.beginPath(); c.arc(0, sy + 206, 24 + rU * 30, 0, Math.PI * 2); c.stroke();
          }
          c.fillStyle = '#dc2626';
          c.beginPath(); c.arc(0, sy + 206, 24, 0, Math.PI * 2); c.fill();
          c.strokeStyle = '#ffffff'; c.lineWidth = 4.8; c.lineCap = 'round';
          c.beginPath(); c.arc(0, sy + 214, 13, Math.PI * 1.18, Math.PI * 1.82); c.stroke();

          c.fillStyle = 'rgba(15,23,42,0.95)'; c.strokeStyle = '#ef4444'; c.lineWidth = 2.4;
          c.beginPath(); c.roundRect(sx + 18, sy + 258, sw - 36, 40, 10); c.fill(); c.stroke();
          c.fillStyle = '#f8fafc'; c.font = '900 19px "Montserrat", sans-serif';
          c.fillText('CANCEL', 0, sy + 279, sw - 46);
        } else {
          // Dynamic multi-frequency speech-cadence equalizer waveform visibly dancing as Phone Devon talks!
          const barCount = 9;
          const bw = 10, gap = 6;
          const startX = -((barCount * (bw + gap) - gap) / 2);
          const speechBurst = 0.45 + 0.55 * Math.abs(Math.sin(t * (isDanger ? 5.8 : 7.4)) * Math.cos(t * 3.1));
          for (let bi = 0; bi < barCount; bi++) {
            const centerWeight = 1.0 - Math.abs(bi - 4) * 0.12;
            const waveA = Math.abs(Math.sin(t * (isDanger ? 16.5 : 13.5) + bi * 1.35));
            const waveB = Math.abs(Math.cos(t * 8.2 - bi * 0.92));
            const amp = clamp(0.14 + 0.86 * speechBurst * centerWeight * (0.55 * waveA + 0.45 * waveB), 0.12, 1.0);
            const bh = 10 + amp * 62;
            c.fillStyle = acc;
            c.beginPath(); c.roundRect(startX + bi * (bw + gap), sy + 198 - bh / 2, bw, bh, 5); c.fill();
          }

          const badgeText = isPassed ? 'VOICE MATCHED' : (isDanger ? 'LOCAL SIGNAL' : 'SPEAKER · ON');
          c.fillStyle = isDanger ? '#450a0a' : (isPassed ? '#063222' : 'rgba(15,23,42,0.95)');
          c.strokeStyle = acc; c.lineWidth = 2.8;
          c.beginPath(); c.roundRect(sx + 8, sy + 256, sw - 16, 44, 10); c.fill(); c.stroke();
          c.fillStyle = isDanger ? '#ffffff' : (isPassed ? '#dcfce7' : '#f1f5f9');
          c.font = '900 18px Consolas, monospace';
          c.fillText(badgeText, 0, sy + 279, sw - 22);
        }
      }
    });

    // Subtle dark-green/crimson environmental vignette over left forearm on #13 so gloved hand integrates organically into wet lawn!
    if (isKnew) {
      const fG = ctx.createRadialGradient(80, 1260, 40, 120, 1180, 420);
      fG.addColorStop(0, isDanger ? 'rgba(32,12,16,0.44)' : 'rgba(10,28,22,0.38)');
      fG.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = fG; ctx.fillRect(0, 740, 520, 880);
    }

    drawVignette(ctx, 0.40, isDanger);
    drawCaptionScrim(ctx, 0.42);
  }

  // ---- SCENE 3: HALF-OPEN SIDE WINDOW (#04), CANTED SILENT (#09), OPEN-MOUTH GLARE (#10) & 3PT DOOR SHOVE (#15) ----
  function drawCurbDriverSeat(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const st = props.state || 'waving_in';

    if (st === 'waving_in') {
      // Beat #04: Curbside passenger-side 3/4 window POV with half-rolled-down wet glass & open-mouth gaunt Devon calling out!
      const z = lerp(1.01, 1.05, easeOutCubic(p));
      drawPlateCover(ctx, 'p04_driver_wave', { zoom: z, panX: lerp(-5, 5, p), focusX: 560, focusY: 640 });
      // Keep exterior falling rain delicate & sparse so open upper half reads unmistakably as open air above half-down glass!
      drawRainStreaks(ctx, t, 46, 0.14, -16);
      drawVignette(ctx, 0.42, false);
      drawCaptionScrim(ctx, 0.44);
      return;
    }

    if (st === 'listening_test') {
      const z = lerp(1.01, 1.055, easeOutCubic(p));
      drawPlateCover(ctx, 'p09_driver_silent', { zoom: z, panX: lerp(-5, 5, p), focusX: 580, focusY: 740 });
      drawRainStreaks(ctx, t, 96, 0.26, -18);
      drawVignette(ctx, 0.46, false);
      drawCaptionScrim(ctx, 0.44);
      return;
    }

    if (st === 'freeze_dodge') {
      const z = lerp(1.01, 1.06, easeOutCubic(p));
      drawPlateCover(ctx, 'p10_driver_glare', { zoom: z, focusX: 540, focusY: 740 });
      const redA = p >= 0.45 ? lerp(0.06, 0.20, clamp((p - 0.45) / 0.25, 0, 1)) : 0.04;
      const rg = ctx.createRadialGradient(540, 740, 180, 540, 740, 640);
      rg.addColorStop(0, 'rgba(0,0,0,0)');
      rg.addColorStop(1, `rgba(220,38,38,${redA.toFixed(3)})`);
      ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
      drawRainStreaks(ctx, t, 98, 0.26, -18);
      drawVignette(ctx, 0.48, true);
      drawCaptionScrim(ctx, 0.46);
      return;
    }

    // Beat 15 ('door_shove'): "Inside the sedan, he shoves the door wide."
    // Exact unified cool sedan & pale jet-black-haired Devon across shut -> open; ONLY warm interior doorway
    // dome light turns on as the true 3-point horizon-fanned FRONT passenger door swings wide open!
    const bgShut = getPlate('p15_car_open_bg');
    const bgOpen = getPlate('p15_cabin_open_bg');
    const doorIm = getPlate('p15_door_wing');
    const meta = global.HorrorCurbRideDoorMeta || {
      hingeX: 0.3130, hingeY: 0.3899, wingW: 0.3077, wingH: 0.3211,
      hingeInSpriteX: 0.9397, hingeInSpriteY: 0.3857
    };

    const shoveStart = 0.26;
    const shoveRaw = clamp((p - shoveStart) / 0.22, 0, 1);
    const shoveEase = easeOutCubic(shoveRaw);
    const rebound = (p >= 0.47 && p < 0.60) ? Math.sin(((p - 0.47) / 0.13) * Math.PI) * 0.045 : 0;
    const openAmt = p < shoveStart ? 0 : clamp(shoveEase + rebound, 0, 1.05);
    const cabinReveal = p < shoveStart ? 0 : clamp((p - shoveStart) / 0.09, 0, 1);

    const camZoom = lerp(1.01, 1.05, easeOutCubic(p));
    const camPanX = lerp(6, -6, shoveEase);
    const joltX = (p >= 0.43 && p < 0.58) ? Math.sin(t * 62) * 5.5 * (1 - (p - 0.43) / 0.15) : 0;
    const joltY = (p >= 0.43 && p < 0.58) ? Math.cos(t * 54) * 3.0 * (1 - (p - 0.43) / 0.15) : 0;
    const fx = 500, fy = 780;

    ctx.save();
    ctx.translate(fx + camPanX + joltX, fy + joltY);
    ctx.scale(camZoom, camZoom);
    ctx.translate(-fx, -fy);

    if (bgShut) {
      ctx.drawImage(bgShut, 0, 0, W, H);
    }
    if (bgOpen && cabinReveal > 0.005) {
      ctx.save();
      ctx.globalAlpha = cabinReveal;
      ctx.drawImage(bgOpen, 0, 0, W, H);
      ctx.restore();
    }

    const hx = meta.hingeX * W;
    const hy = meta.hingeY * H;

    if (openAmt > 0.01) {
      // Smooth unclipped warm dome-light spill glowing outward from open front passenger doorway onto wet rain & sill
      const spillW = 42 + openAmt * 230;
      const cabG = ctx.createRadialGradient(hx - 24, hy + 18, 12, hx - spillW * 0.5, hy + 28, spillW + 105);
      cabG.addColorStop(0, `rgba(253,224,71,${(openAmt * 0.34).toFixed(3)})`);
      cabG.addColorStop(0.55, `rgba(251,191,36,${(openAmt * 0.15).toFixed(3)})`);
      cabG.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = cabG;
      ctx.fillRect(0, hy - 360, W, 780);

      if (doorIm) {
        const dw = meta.wingW * W;
        const dh = meta.wingH * H;
        const pivotX = meta.hingeInSpriteX * dw;
        const pivotY = meta.hingeInSpriteY * dh;
        const scaleX = lerp(0.08, 1.00, openAmt);
        const scaleY = lerp(0.95, 1.00, openAmt);
        const doorRot = lerp(0.05, 0.0, openAmt);

        ctx.save();
        ctx.globalAlpha = clamp(openAmt * 5.0, 0, 1);
        ctx.translate(hx, hy);
        ctx.rotate(doorRot);
        ctx.scale(scaleX, scaleY);
        ctx.drawImage(doorIm, -pivotX, -pivotY, dw, dh);
        ctx.restore();
      }
    }

    if (p >= 0.28 && p <= 0.58) {
      const spU = (p - 0.28) / 0.30;
      ctx.save();
      ctx.fillStyle = `rgba(186,230,253,${((1 - spU) * 0.60).toFixed(3)})`;
      for (let si = 0; si < 20; si++) {
        const ang = Math.PI - 0.45 + hash(si * 7.7) * 0.90;
        const spd = 75 + hash(si * 13.3) * 185;
        const sx = hx - 165 * openAmt + Math.cos(ang) * spd * spU;
        const sy = hy - 140 + hash(si * 5.1) * 240 + Math.sin(ang) * spd * spU + spU * spU * 85;
        ctx.beginPath(); ctx.ellipse(sx, sy, 2.4, 5.2, ang, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    ctx.restore();

    drawRainStreaks(ctx, t, 112, 0.30, -22);
    drawRainRipples(ctx, t, 1140, 1840, 18);
    drawVignette(ctx, 0.48, true);
    drawCaptionScrim(ctx, 0.46);
  }

  // ---- SCENE 4: PURE LOW-ANGLE WIPER-BLADE MACRO (#05, ZERO HUD-ON-FACE!) & CLEAR UNBLINKING EYES (#06) ----
  function drawCurbWindshieldMacro(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const isTight = props.framing === 'tight_eyes';

    if (isTight) {
      const z = lerp(1.01, 1.055, easeOutCubic(p));
      drawPlateCover(ctx, 'p06_eyes_windshield', { zoom: z, focusX: 540, focusY: 710 });
    } else {
      const z = lerp(1.0, 1.022, easeOutCubic(p));
      drawPlateCover(ctx, 'p05_windshield_wipers', { zoom: z, focusX: 540, focusY: 805 });

      ctx.save();
      ctx.lineCap = 'round';
      for (let ri = 0; ri < 24; ri++) {
        const rx = 80 + hash(ri * 17.3) * 920;
        const sy = 360 + ((hash(ri * 31.1) * 380 + t * (56 + hash(ri * 5.7) * 70)) % 390);
        const rLen = 36 + hash(ri * 9.9) * 76;
        const wob = Math.sin(t * 2.4 + ri) * 4;
        ctx.strokeStyle = `rgba(186,230,253,${(0.16 + hash(ri * 3.1) * 0.22).toFixed(3)})`;
        ctx.lineWidth = 2.0 + hash(ri * 13.7) * 2.2;
        ctx.beginPath();
        ctx.moveTo(rx, sy);
        ctx.quadraticCurveTo(rx + wob, sy + rLen * 0.5, rx + wob * 0.4, sy + rLen);
        ctx.stroke();
      }
      ctx.restore();

      // Forensic red brackets squarely around the GIANT LOW-ANGLE RIM-LIT PARKED WIPERS (y=706..896),
      // with leader line pointing UP-LEFT from `WIPERS: OFF` stamp (716, 968)!
      if (p >= 0.36) {
        const a = easeOutCubic(clamp((p - 0.36) / 0.14, 0, 1));
        const pulse = 0.76 + 0.24 * Math.sin(t * 9);
        ctx.save();
        ctx.globalAlpha = a;
        ctx.strokeStyle = `rgba(239,68,68,${(0.92 * pulse).toFixed(3)})`;
        ctx.lineWidth = 4.2;
        ctx.lineCap = 'round';
        const bx1 = 96, bx2 = 968, by1 = 706, by2 = 896, bl = 36;
        ctx.beginPath();
        ctx.moveTo(bx1 + bl, by1); ctx.lineTo(bx1, by1); ctx.lineTo(bx1, by1 + bl);
        ctx.moveTo(bx1 + bl, by2); ctx.lineTo(bx1, by2); ctx.lineTo(bx1, by2 - bl);
        ctx.moveTo(bx2 - bl, by1); ctx.lineTo(bx2, by1); ctx.lineTo(bx2, by1 + bl);
        ctx.moveTo(bx2 - bl, by2); ctx.lineTo(bx2, by2); ctx.lineTo(bx2, by2 - bl);
        ctx.stroke();

        // Crisp leader line from `WIPERS: OFF` stamp (716, 968) straight onto gleaming upper wiper blade (592, 814)!
        ctx.strokeStyle = 'rgba(239,68,68,0.92)';
        ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.moveTo(656, 944); ctx.lineTo(592, 814); ctx.stroke();
        ctx.fillStyle = '#ef4444';
        ctx.beginPath(); ctx.arc(592, 814, 6.0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.0;
        ctx.beginPath(); ctx.arc(592, 814, 6.0, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
    }

    drawRainStreaks(ctx, t, 114, 0.30, -16);
    drawVignette(ctx, 0.44, false);
    drawCaptionScrim(ctx, 0.46);
  }

  // ---- SCENE 5: TREMBLING ILLUSTRATED GLOVED HAND -> SMOOTH MOTION-BLUR TUMBLING KEYS -> GROUNDED WET GRASS (#12) ----
  function drawCurbGrassKeys(ctx, beat, clip, p, t) {
    const slipAt = 0.28;
    const dropAt = 0.44;
    const landed = p >= dropAt;
    const postU = landed ? easeOutCubic(clamp((p - dropAt) / 0.14, 0, 1)) : 0;
    const impact = (p >= dropAt && p < dropAt + 0.16) ? (1 - (p - dropAt) / 0.16) : 0;
    const trembleCam = !landed ? Math.sin(t * 36) * 2.2 : 0;
    const jx = trembleCam + Math.sin(t * 72) * 6.0 * impact;
    const jy = Math.cos(t * 64) * 5.0 * impact;
    const z = landed ? lerp(1.08, 1.02, postU) : lerp(1.01, 1.05, p / dropAt);

    if (!landed) {
      drawPlateCover(ctx, 'p12_lawn_empty', { zoom: z, panX: jx, panY: jy, focusX: 540, focusY: 758 });

      const handSpr = getPlate('p12_hand_keys');
      const keysSpr = getPlate('p12_keys_only');

      if (p < slipAt) {
        // Phase 1 (0.00..0.28, "Your hands shake."): Real wet black-gloved hand visibly shivering over wet grass gripping keys!
        const shX = Math.sin(t * 62) * 7.5 + Math.cos(t * 47) * 3.5;
        const shY = Math.cos(t * 55) * 6.0;
        const shRot = Math.sin(t * 58) * 0.045;
        if (handSpr) {
          const hw = 740;
          const hh = hw * (handSpr.naturalHeight / Math.max(1, handSpr.naturalWidth));
          ctx.save();
          // Soft dark drop shadow projected onto grass below trembling hand
          ctx.fillStyle = 'rgba(2,6,8,0.42)';
          ctx.beginPath(); ctx.ellipse(460 + shX * 0.5, 760 + shY * 0.4, 210, 88, -0.15, 0, Math.PI * 2); ctx.fill();
          ctx.translate(-36 + shX, 468 + shY);
          ctx.rotate(shRot);
          ctx.drawImage(handSpr, 0, 0, hw, hh);
          ctx.restore();
        }
      } else {
        // Phase 2 (0.28..0.44): Keys slip free and tumble downward with motion-blur trail into wet grass as startled hand lingers briefly pulling out!
        const fallU = clamp((p - slipAt) / (dropAt - slipAt), 0, 1);
        const fallEase = fallU * fallU; // gravity acceleration!
        if (handSpr) {
          const hw = 740;
          const hh = hw * (handSpr.naturalHeight / Math.max(1, handSpr.naturalWidth));
          ctx.save();
          ctx.globalAlpha = clamp(1 - fallU * 0.85, 0.14, 1);
          ctx.translate(-36 - fallU * 118, 468 - fallU * 96);
          ctx.rotate(-0.12 * fallU);
          ctx.drawImage(handSpr, 0, 0, hw, hh);
          ctx.restore();
        }
        if (keysSpr) {
          const ky = lerp(612, 758, fallEase);
          const kx = lerp(522, 540, fallEase);
          const kScale = lerp(1.08, 0.94, fallEase);
          const kRot = lerp(-0.14, 0.36, fallEase);
          const kw = 320 * kScale;
          const kh = kw * (keysSpr.naturalHeight / Math.max(1, keysSpr.naturalWidth));
          ctx.save();
          // Soft growing radial contact shadow beneath falling keys grounding them into the wet turf
          const shG = ctx.createRadialGradient(540, 770, 12, 540, 770, 148 * (0.68 + 0.32 * fallEase));
          shG.addColorStop(0, `rgba(2,6,8,${(0.32 + fallEase * 0.44).toFixed(3)})`);
          shG.addColorStop(0.65, `rgba(2,6,8,${(0.14 + fallEase * 0.22).toFixed(3)})`);
          shG.addColorStop(1, 'rgba(2,6,8,0)');
          ctx.fillStyle = shG;
          ctx.beginPath(); ctx.ellipse(540, 770, 152, 62, 0, 0, Math.PI * 2); ctx.fill();
          // Subtle motion-blur trailing echoes giving crisp falling speed readout!
          for (let tr = 2; tr >= 1; tr--) {
            const trU = Math.max(0, fallU - tr * 0.14);
            const trEase = trU * trU;
            const tx = lerp(522, 540, trEase);
            const ty = lerp(612, 758, trEase);
            const tRot = lerp(-0.14, 0.36, trEase);
            ctx.save();
            ctx.globalAlpha = tr === 1 ? 0.32 : 0.15;
            ctx.translate(tx, ty);
            ctx.rotate(tRot);
            ctx.drawImage(keysSpr, -kw * 0.5, -kh * 0.5, kw, kh);
            ctx.restore();
          }
          ctx.translate(kx, ky);
          ctx.rotate(kRot);
          ctx.drawImage(keysSpr, -kw * 0.5, -kh * 0.5, kw, kh);
          ctx.restore();
        }
      }
    } else {
      // Phase 3 (0.44..1.00, "Your keys hit wet grass."): Grounded natural-scale keys deeply nestled UNDER 26+ wet grass blades!
      drawPlateCover(ctx, 'p12_grass_keys', { zoom: z, panX: jx, panY: jy, focusX: 540, focusY: 758 });

      const glint = 0.55 + 0.45 * Math.sin(t * 6.5);
      const gg = ctx.createRadialGradient(552, 758, 8, 552, 758, 132);
      gg.addColorStop(0, `rgba(226,232,240,${(0.14 * glint).toFixed(3)})`);
      gg.addColorStop(1, 'rgba(226,232,240,0)');
      ctx.fillStyle = gg; ctx.fillRect(400, 610, 310, 310);

      // Quick crisp water-mist impact splash dissipating cleanly ~0.42s after touchdown
      if (p < dropAt + 0.14) {
        const spU = (p - dropAt) / 0.14;
        ctx.save();
        ctx.fillStyle = `rgba(186,230,253,${((1 - spU) * (1 - spU) * 0.56).toFixed(3)})`;
        for (let i = 0; i < 16; i++) {
          const ang = hash(i * 11.3) * Math.PI * 2;
          const rad = 22 + spU * (64 + hash(i * 5.7) * 78);
          const dx = 540 + Math.cos(ang) * rad;
          const dy = 758 + Math.sin(ang) * rad * 0.72 - spU * (1 - spU) * 48;
          ctx.beginPath(); ctx.arc(dx, dy, 2.2 + hash(i * 3.1) * 1.9, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }
    }

    drawRainStreaks(ctx, t, 92, 0.25, -14);
    drawRainRipples(ctx, t, 380, 1780, 14);
    drawVignette(ctx, 0.44, false);
    drawCaptionScrim(ctx, 0.44);
  }

  // ---- SCENE 6: FULL-BLEED GROUNDED TWO-STORY HOUSE — LIT SILHOUETTE HOLDS THROUGH 'YOUR BEDROOM WINDOW', SNAPS DARK AT p=0.72! ----
  function drawCurbHouseWindow(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const snapAt = props.snapAt ?? 0.72;
    const isLit = p < snapAt;
    const jolt = (snapAt > 0 && p >= snapAt && p < snapAt + 0.16) ? (1 - (p - snapAt) / 0.16) : 0;

    const zoom = lerp(1.01, 1.09, easeOutCubic(p));
    const sx = Math.sin(t * 64) * 5.5 * jolt;
    const sy = Math.cos(t * 52) * 3.5 * jolt;

    drawPlateCover(ctx, isLit ? 'p14_house_lit' : 'p14_house_dark', {
      zoom, panX: sx, panY: sy, focusX: 540, focusY: 640
    });

    drawRainRipples(ctx, t, 1280, 1860, 18);

    if (jolt > 0.02) {
      const fl = ctx.createRadialGradient(640, 615, 24, 640, 615, 340);
      fl.addColorStop(0, `rgba(239,68,68,${(0.18 * jolt).toFixed(3)})`);
      fl.addColorStop(1, 'rgba(239,68,68,0)');
      ctx.fillStyle = fl; ctx.fillRect(0, 280, W, 720);
    }

    drawRainStreaks(ctx, t, 108, 0.30, -18);
    drawVignette(ctx, 0.46, false);
    drawCaptionScrim(ctx, 0.46);
  }

  // ---- SCENE 7: PIXEL-LOCKED SYMMETRIC DILEMMA BACKDROP (LOCKED TO EXACT SAFE_CX=468 CARD GUTTER!) ----
  function drawCurbDilemmaBackdrop(ctx, beat, clip, p, t) {
    const SPLIT_X = 468;

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    // Atmospheric soft-blurred silhouettes of open car (LEFT) & dark house (RIGHT) echoing story world cleanly!
    ctx.save();
    ctx.filter = 'blur(6px)';
    drawPlateCover(ctx, 'p16_standoff', { zoom: lerp(1.02, 1.04, p), focusX: SPLIT_X, focusY: 740, alpha: 0.48 });
    ctx.filter = 'none';
    ctx.restore();

    // Smooth cyan-to-crimson atmospheric gradient centered strictly on exact card gutter SPLIT_X = 468 (ZERO harsh cut through cards!)
    const splitG = ctx.createLinearGradient(SPLIT_X - 180, 0, SPLIT_X + 180, 0);
    splitG.addColorStop(0, 'rgba(6,22,44,0.68)');
    splitG.addColorStop(0.46, 'rgba(8,26,48,0.62)');
    splitG.addColorStop(0.54, 'rgba(34,8,15,0.62)');
    splitG.addColorStop(1, 'rgba(28,6,12,0.70)');
    ctx.fillStyle = splitG;
    ctx.fillRect(0, 0, W, H);

    // Left cyan radial glow strictly behind Option A card (cx = 259)
    const hl = ctx.createRadialGradient(259, 732, 20, 259, 732, 410);
    hl.addColorStop(0, 'rgba(56,189,248,0.34)'); hl.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = hl; ctx.fillRect(0, 0, SPLIT_X, H);

    // Right crimson radial glow strictly behind Option B card (cx = 677)
    const wg = ctx.createRadialGradient(677, 732, 20, 677, 732, 420);
    wg.addColorStop(0, 'rgba(239,68,68,0.28)'); wg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = wg; ctx.fillRect(SPLIT_X, 0, W - SPLIT_X, H);

    drawRainStreaks(ctx, t, 88, 0.22, -16);
    drawRainRipples(ctx, t, 1280, 1840, 16);

    // Soft glowing center hairline strictly inside the gutter between Card A (x=454) and Card B (x=482) at SPLIT_X = 468!
    const lineG = ctx.createLinearGradient(0, 260, 0, 1180);
    lineG.addColorStop(0, 'rgba(226,232,240,0)');
    lineG.addColorStop(0.22, 'rgba(226,232,240,0.36)');
    lineG.addColorStop(0.78, 'rgba(226,232,240,0.36)');
    lineG.addColorStop(1, 'rgba(226,232,240,0)');
    ctx.strokeStyle = lineG;
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(SPLIT_X, 260); ctx.lineTo(SPLIT_X, 1180); ctx.stroke();

    drawVignette(ctx, 0.44, false);
    ctx.restore();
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

