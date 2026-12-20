// ============================================================================
// FLAT 4B HORROR STUDIO — Articulated 2D Flat-Vector Character Rig Renderer
// ============================================================================
(function (global) {
  'use strict';

  function shadeHex(hex, percent) {
    const clean = (hex || '#888888').replace('#', '');
    const num = parseInt(clean.length === 3
      ? clean.split('').map(c => c + c).join('')
      : clean, 16);
    const r = Math.min(255, Math.max(0, ((num >> 16) & 255) + Math.round(2.55 * percent)));
    const g = Math.min(255, Math.max(0, ((num >> 8) & 255) + Math.round(2.55 * percent)));
    const b = Math.min(255, Math.max(0, (num & 255) + Math.round(2.55 * percent)));
    return `rgb(${r},${g},${b})`;
  }

  function deterministicHash(n) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }

  // ---- STALKER LOOK #2: UNCANNY / UNHUMAN ("THE VISITOR") ----
  // Deeply unsettling, ugly, asymmetric, slightly unhuman analog-horror face:
  // subtly elongated wrong-proportion skull (narrow pinched temples, too-tall dome,
  // weak lopsided receding chin), clammy mottled waxy chiaroscuro skin, damp organic
  // receding hair wisps, wide-set strabismic glass-doll eyes with asynchronous blink &
  // heavy ptosis droop, fleshy asymmetric drooping nose, almost-absent wispy brows,
  // and a lip-less stretched deadpan imitation smile packed with overcrowded uneven
  // square human teeth (zero cartoon fangs, zero ventriloquist seams).
  function drawUncannyUnhumanHead(ctx, charObj, opts, state) {
    const app = charObj.appearance || {};
    const t = state.t;
    const isCardboard = state.isCardboard;
    const macroFace = state.macroFace;
    const expressionOverride = state.expressionOverride;
    const coatDark = state.coatDark;

    // Clammy dead-putty / sickly lard-grey skin palette with deep chiaroscuro shadow
    const waxyBase = '#989584';
    const waxyDark = '#5c594e';
    const waxyShadow = '#292724';

    // Asynchronous unhuman blink (left eye lags right eye by ~0.12s!)
    const blinkCycleR = (t * 0.29 + 0.14) % 1.0;
    const blinkCycleL = (t * 0.29 + 0.105) % 1.0;
    const blinkR = isCardboard ? 0 : (blinkCycleR > 0.95 ? Math.sin(((blinkCycleR - 0.95) / 0.05) * Math.PI) : 0);
    const blinkL = isCardboard ? 0 : (blinkCycleL > 0.95 ? Math.sin(((blinkCycleL - 0.95) / 0.05) * Math.PI) : 0);

    // Subtle stiff unhuman micro-twitch in gaze
    const dartBucket = Math.floor(t * 0.9);
    const dartX = isCardboard ? 0 : (deterministicHash(dartBucket + 19) - 0.5) * 3.0;
    const dartY = isCardboard ? 0 : (deterministicHash(dartBucket + 83) - 0.5) * 1.8;

    // 1. Uncomfortably thin, slightly too-long sinewy neck with protruding larynx
    if (!macroFace) {
      ctx.fillStyle = waxyDark;
      ctx.strokeStyle = '#05070e';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-34, 24);
      ctx.lineTo(-40, 120);
      ctx.lineTo(42, 120);
      ctx.lineTo(32, 24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Deep under-chin cast shadow on neck + gaunt tendons & sharp Adam's apple
      const neckSh = ctx.createLinearGradient(0, 42, 0, 118);
      neckSh.addColorStop(0, 'rgba(4,6,12,0.82)');
      neckSh.addColorStop(0.55, 'rgba(4,6,12,0.22)');
      neckSh.addColorStop(1, 'rgba(4,6,12,0.48)');
      ctx.fillStyle = neckSh;
      ctx.fill();

      ctx.fillStyle = 'rgba(218,216,196,0.20)';
      ctx.beginPath(); ctx.ellipse(-1, 78, 10, 13, 0.06, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(6,8,14,0.58)';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(-20, 48); ctx.lineTo(-28, 116);
      ctx.moveTo(19, 50); ctx.lineTo(26, 116);
      ctx.stroke();
    }

    // 2. Subtly mismatched ears (both clearly readable at close-up scale; right slightly lower & wider)
    const earSpecs = [
      { x: -99, y: -62, rx: 14.5, ry: 33, rot: -0.09, side: -1 },
      { x: 102, y: -48, rx: 16.5, ry: 36, rot: 0.18, side: 1 }
    ];
    for (const er of earSpecs) {
      ctx.fillStyle = waxyDark;
      ctx.strokeStyle = '#05070e';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(er.x, er.y, er.rx, er.ry, er.rot, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(5,7,14,0.72)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(er.x - er.side * 2, er.y, er.rx * 0.54, er.side < 0 ? -0.95 : Math.PI - 0.95, er.side < 0 ? 0.95 : Math.PI + 0.95);
      ctx.stroke();
    }

    // 3. Eerily elongated, subtly asymmetric skull (tight vertical envelope [-222..+67] so chin NEVER clips!)
    ctx.fillStyle = waxyBase;
    ctx.beginPath();
    ctx.moveTo(-3, -222); // subtly off-center high clammy dome
    ctx.bezierCurveTo(76, -224, 102, -162, 93, -94);    // gaunt pinched right temple
    ctx.bezierCurveTo(103, -58, 101, -20, 88, 8);       // protruding lumpy right cheek
    ctx.bezierCurveTo(72, 40, 42, 61, 4, 67);           // weak narrow asymmetric chin (clears shutter/floor cleanly!)
    ctx.bezierCurveTo(-38, 69, -74, 49, -87, 16);       // heavier sagging ugly left jowl
    ctx.bezierCurveTo(-99, -18, -98, -56, -94, -96);
    ctx.bezierCurveTo(-103, -162, -82, -218, -3, -222);
    ctx.closePath();
    ctx.fill();

    // Dramatic dark chiaroscuro horror lighting (clammy wet overhead shine + deep shadowed cheeks/edges!)
    const faceG = ctx.createRadialGradient(-10, -146, 16, 0, -48, 212);
    faceG.addColorStop(0, 'rgba(242,240,222,0.34)');
    faceG.addColorStop(0.36, 'rgba(155,152,130,0.02)');
    faceG.addColorStop(0.72, 'rgba(20,20,28,0.52)');
    faceG.addColorStop(1, 'rgba(4,6,12,0.86)');
    ctx.fillStyle = faceG;
    ctx.fill();

    // Crisp dark ink skull contour
    ctx.strokeStyle = '#05070e';
    ctx.lineWidth = 4.6;
    ctx.stroke();

    // 4. Soft radial mottled skin discoloration, sunken temples, waxy brow ridge & pitted texture
    for (const [tx, ty, trx, tryR, trot] of [[-80, -122, 17, 40, -0.16], [80, -120, 17, 40, 0.16]]) {
      const tG = ctx.createRadialGradient(tx, ty, 3, tx, ty, tryR);
      tG.addColorStop(0, 'rgba(8,10,18,0.62)');
      tG.addColorStop(1, 'rgba(8,10,18,0)');
      ctx.fillStyle = tG;
      ctx.beginPath(); ctx.ellipse(tx, ty, trx, tryR, trot, 0, Math.PI * 2); ctx.fill();
    }

    // Soft organic radial skin mottling (subtle clammy bruised flush — ZERO flat sticker circles!)
    const blotches = [
      [-55, -20, 36, 'rgba(92,58,68,0.28)'],
      [60, -16, 32, 'rgba(76,66,56,0.30)'],
      [-48, 34, 34, 'rgba(34,30,42,0.40)'],
      [46, 30, 30, 'rgba(38,32,44,0.34)'],
      [26, -152, 30, 'rgba(84,72,58,0.22)'],
      [-36, -140, 26, 'rgba(62,56,72,0.22)']
    ];
    for (const [bx, by, br, bcol] of blotches) {
      const mG = ctx.createRadialGradient(bx, by, 2, bx, by, br);
      mG.addColorStop(0, bcol);
      mG.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = mG;
      ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
    }

    // Damp waxy sheen on high shiny forehead & overhanging lumpy brow ridge
    const shineG = ctx.createRadialGradient(-16, -168, 4, -16, -168, 52);
    shineG.addColorStop(0, 'rgba(246,244,228,0.28)');
    shineG.addColorStop(1, 'rgba(246,244,228,0)');
    ctx.fillStyle = shineG;
    ctx.beginPath(); ctx.ellipse(-16, -168, 50, 26, -0.14, 0, Math.PI * 2); ctx.fill();

    // Heavy overhanging shadow beneath lumpy brow bone
    const browG = ctx.createLinearGradient(0, -134, 0, -96);
    browG.addColorStop(0, 'rgba(232,228,205,0.20)');
    browG.addColorStop(0.42, 'rgba(18,16,24,0.0)');
    browG.addColorStop(1, 'rgba(8,8,16,0.68)');
    ctx.fillStyle = browG;
    ctx.beginPath(); ctx.ellipse(2, -114, 80, 20, -0.04, 0, Math.PI * 2); ctx.fill();

    // Subtle uneven forehead creases
    ctx.strokeStyle = 'rgba(10,12,18,0.40)';
    ctx.lineCap = 'round';
    for (let fi = 0; fi < 3; fi++) {
      const fy = -166 + fi * 13;
      ctx.lineWidth = fi === 2 ? 2.2 : 1.5;
      ctx.beginPath();
      ctx.moveTo(-52 + fi * 5, fy + (fi === 0 ? 3 : -1));
      ctx.quadraticCurveTo(-6, fy - 7 + fi * 2, 48 - fi * 6, fy + 4);
      ctx.stroke();
    }

    // Fine pitted pore texture on outer cheeks (kept cleanly clear of mouth corners!)
    ctx.fillStyle = 'rgba(12,12,18,0.28)';
    for (let pi = 0; pi < 40; pi++) {
      const px = (deterministicHash(pi * 17 + 5) - 0.5) * 144;
      const py = -42 + deterministicHash(pi * 29 + 11) * 76;
      if (Math.hypot(px / 76, (py - 2) / 52) < 0.92 && Math.abs(px) > 26) {
        ctx.fillRect(px, py, 1.9, 1.9);
      }
    }

    // 5. Clean receding greasy hairline or soft mottled scalp (ZERO harsh black stray wedges!)
    if (app.hairStyle === 'hood_up') {
      ctx.strokeStyle = coatDark;
      ctx.lineWidth = 34;
      ctx.beginPath();
      ctx.arc(0, -86, 120, Math.PI * 0.85, Math.PI * 2.15);
      ctx.stroke();
    } else {
      const hairCol = app.hairColor || '#15161a';
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-3, -226);
      ctx.bezierCurveTo(80, -228, 106, -164, 96, -94);
      ctx.lineTo(100, -40);
      ctx.lineTo(-100, -40);
      ctx.lineTo(-98, -96);
      ctx.bezierCurveTo(-108, -164, -84, -222, -3, -226);
      ctx.closePath();
      ctx.clip();

      if (app.hairStyle === 'short' || app.hairStyle === 'bob') {
        // High receding greasy wet hairline hugging the dome & temples cleanly
        ctx.fillStyle = hairCol;
        ctx.beginPath();
        ctx.moveTo(-100, -90);
        ctx.bezierCurveTo(-108, -176, -76, -226, -3, -226);
        ctx.bezierCurveTo(76, -226, 106, -174, 98, -90);
        ctx.bezierCurveTo(90, -140, 72, -178, 40, -190);
        ctx.bezierCurveTo(8, -182, -16, -196, -50, -186);
        ctx.bezierCurveTo(-78, -172, -90, -138, -100, -90);
        ctx.closePath();
        ctx.fill();
      } else {
        // Bald/thinning: soft shaded side-temple hair fringe ONLY at very outer edges (never random wedges on dome!)
        const fringeG = ctx.createRadialGradient(-94, -124, 6, -94, -124, 34);
        fringeG.addColorStop(0, 'rgba(20,22,26,0.55)');
        fringeG.addColorStop(1, 'rgba(20,22,26,0)');
        ctx.fillStyle = fringeG;
        ctx.beginPath(); ctx.ellipse(-92, -122, 18, 42, 0.08, 0, Math.PI * 2); ctx.fill();

        const fringeG2 = ctx.createRadialGradient(93, -122, 6, 93, -122, 34);
        fringeG2.addColorStop(0, 'rgba(20,22,26,0.55)');
        fringeG2.addColorStop(1, 'rgba(20,22,26,0)');
        ctx.fillStyle = fringeG2;
        ctx.beginPath(); ctx.ellipse(91, -120, 18, 42, -0.08, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    // 6. UNCANNY WIDE-SET, SUBTLY MISMATCHED DEAD-DOLL EYES (restrained right-eye scale + subtle bloodshot irritation!)
    const eyes = [
      {
        side: -1, ex: -47, ey: -84,
        ew: expressionOverride === 'wide_eyed' ? 28 : 25.5,
        eh: (expressionOverride === 'wide_eyed' ? 20.5 : 16.5) * (1 - blinkL * 0.92),
        rot: -0.08, lidDroop: 0.34, // sluggish ptosis droop on left eye
        offX: 0.5, offY: 0.0, ir: 10.6, pr: 2.9
      },
      {
        side: 1, ex: 48, ey: -89, // subtly higher & slightly wider (restrained so NEVER derpy!)
        ew: expressionOverride === 'wide_eyed' ? 29.5 : 27,
        eh: (expressionOverride === 'wide_eyed' ? 22.5 : 19.2) * (1 - blinkR * 0.92),
        rot: 0.06, lidDroop: 0.14, // unblinking staring right eye
        offX: 3.8, offY: -1.2, ir: 11.4, pr: 3.3 // subtle eerie outward strabismic drift
      }
    ];

    for (const es of eyes) {
      const { side, ex, ey, ew, eh, rot, lidDroop, offX, offY, ir, pr } = es;

      // Deep sleepless plum-grey orbital shadow + swollen waxy fatty lower pouch
      const sockG = ctx.createRadialGradient(ex, ey + 5, 6, ex, ey + 8, ew + 24);
      sockG.addColorStop(0, 'rgba(12,10,18,0.88)');
      sockG.addColorStop(0.55, 'rgba(42,32,44,0.56)');
      sockG.addColorStop(1, 'rgba(42,32,44,0)');
      ctx.fillStyle = sockG;
      ctx.beginPath();
      ctx.ellipse(ex, ey + 8, ew + 21, eh + 22, rot, 0, Math.PI * 2);
      ctx.fill();

      const pouchG = ctx.createRadialGradient(ex, ey + eh + 9, 2, ex, ey + eh + 9, ew * 1.05);
      pouchG.addColorStop(0, 'rgba(176,168,152,0.42)');
      pouchG.addColorStop(1, 'rgba(176,168,152,0)');
      ctx.fillStyle = pouchG;
      ctx.beginPath(); ctx.ellipse(ex, ey + eh + 9, ew, 11, rot, 0, Math.PI * 2); ctx.fill();

      ctx.strokeStyle = 'rgba(14,12,18,0.68)';
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(ex, ey + 5, ew * 0.96, 0.22, Math.PI - 0.22); ctx.stroke();
      ctx.strokeStyle = 'rgba(14,12,18,0.40)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(ex, ey + 11, ew * 1.15, 0.28, Math.PI - 0.28); ctx.stroke();

      // Recessed bulging eyeball with watery milky sclera & restrained realistic bloodshot corners
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(ex, ey, ew, Math.max(2, eh), rot, 0, Math.PI * 2);
      ctx.fillStyle = '#d7d5c6';
      ctx.fill();
      ctx.clip();

      // Restrained dull-crimson outer sclera irritation (realistic sleepless bloodshot, NOT comic spiderwebs!)
      const rimG = ctx.createRadialGradient(ex, ey, ew * 0.36, ex, ey, ew * 1.04);
      rimG.addColorStop(0, 'rgba(220,218,206,0)');
      rimG.addColorStop(0.60, 'rgba(166,104,104,0.28)');
      rimG.addColorStop(1, 'rgba(154,48,54,0.82)');
      ctx.fillStyle = rimG;
      ctx.fillRect(ex - ew - 4, ey - eh - 4, (ew + 4) * 2, (eh + 4) * 2);

      // Fine broken realistic crimson capillaries at eye corners (matches "BLOODSHOT EYES" narrations cleanly!)
      ctx.strokeStyle = 'rgba(176,46,52,0.74)';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(ex - ew, ey - 2); ctx.lineTo(ex - ew * 0.56, ey + 1); ctx.lineTo(ex - ew * 0.38, ey - 2);
      ctx.moveTo(ex - ew, ey + 4); ctx.lineTo(ex - ew * 0.52, ey + 5);
      ctx.moveTo(ex + ew, ey - 3); ctx.lineTo(ex + ew * 0.54, ey + 1); ctx.lineTo(ex + ew * 0.36, ey - 1);
      ctx.moveTo(ex + ew, ey + 3); ctx.lineTo(ex + ew * 0.52, ey + 4);
      ctx.stroke();

      // Oversized cloudy pale-grey dead-fish iris + tiny off-axis pinprick pupil
      const px = ex + offX + dartX;
      const py = ey + offY + dartY;
      const irisG = ctx.createRadialGradient(px, py, 2, px, py, ir);
      irisG.addColorStop(0, '#727e78');
      irisG.addColorStop(0.68, '#aab4ac');
      irisG.addColorStop(1, '#4f5753');
      ctx.fillStyle = irisG;
      ctx.beginPath(); ctx.arc(px, py, ir, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(26,32,30,0.62)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.fillStyle = '#020408';
      ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();

      // Wet glassy double specular catchlight
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.beginPath(); ctx.arc(px - 3.0, py - 3.0, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.52)';
      ctx.beginPath(); ctx.arc(px + 3.8, py + 2.6, 1.2, 0, Math.PI * 2); ctx.fill();

      // Heavy waxy drooping fleshy upper eyelid (ptosis) + shadow cast onto eyeball
      const lidBotY = ey - eh + eh * 2 * lidDroop;
      ctx.fillStyle = waxyDark;
      ctx.fillRect(ex - ew - 6, ey - eh - 6, (ew + 6) * 2, Math.max(0, lidBotY - (ey - eh - 6)));
      const lidSh = ctx.createLinearGradient(0, lidBotY, 0, lidBotY + 12);
      lidSh.addColorStop(0, 'rgba(3,5,10,0.72)');
      lidSh.addColorStop(1, 'rgba(3,5,10,0)');
      ctx.fillStyle = lidSh;
      ctx.fillRect(ex - ew - 6, lidBotY, (ew + 6) * 2, 12);
      ctx.strokeStyle = '#05070e';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(ex - ew - 4, lidBotY);
      ctx.quadraticCurveTo(ex, lidBotY + (side < 0 ? 3.5 : -1.5), ex + ew + 4, lidBotY + 1);
      ctx.stroke();
      ctx.restore();

      // Raw wet pinkish-red lower waterline + crisp dark ink outline
      ctx.strokeStyle = 'rgba(176,72,80,0.86)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(ex, ey + 1.5, ew, Math.max(2, eh), rot, 0.14, Math.PI - 0.14);
      ctx.stroke();

      ctx.strokeStyle = '#05070e';
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.ellipse(ex, ey, ew, Math.max(2, eh), rot, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(10,12,18,0.64)';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.ellipse(ex, ey - 5, ew * 1.05, Math.max(4, eh * 0.90), rot, Math.PI + 0.25, Math.PI * 2 - 0.25);
      ctx.stroke();

      // Almost-absent, wispy faded uneven eyebrows
      const browY = ey - (side < 0 ? 26 : 31);
      const bG = ctx.createRadialGradient(ex, browY, 4, ex, browY, 30);
      bG.addColorStop(0, 'rgba(34,30,28,0.44)');
      bG.addColorStop(0.65, 'rgba(34,30,28,0.18)');
      bG.addColorStop(1, 'rgba(34,30,28,0)');
      ctx.fillStyle = bG;
      ctx.beginPath();
      ctx.ellipse(ex + side * 2, browY, 28, 6, side < 0 ? 0.06 : -0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(22,20,20,0.44)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(ex - 20, browY + 2);
      ctx.quadraticCurveTo(ex, browY - (side < 0 ? 2 : 5), ex + 17, browY + (side < 0 ? 3 : -1));
      ctx.stroke();
    }

    // 7. CROOKED, LONG, SLIGHTLY DROOPING FLESHY NOSE (uncanny stretched-human)
    ctx.fillStyle = 'rgba(8,10,16,0.48)';
    ctx.beginPath();
    ctx.moveTo(-2, -90);
    ctx.quadraticCurveTo(-15, -54, -17, -25);
    ctx.quadraticCurveTo(-2, -12, 15, -25);
    ctx.quadraticCurveTo(9, -50, 5, -88);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(236,232,216,0.34)';
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.moveTo(2, -84);
    ctx.quadraticCurveTo(4, -54, -1, -27);
    ctx.stroke();

    ctx.strokeStyle = '#070910';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-15, -31); ctx.quadraticCurveTo(-21, -23, -11, -19);
    ctx.moveTo(14, -32); ctx.quadraticCurveTo(20, -24, 11, -20);
    ctx.moveTo(-9, -19); ctx.quadraticCurveTo(-1, -14, 9, -20);
    ctx.stroke();

    ctx.fillStyle = '#05070c';
    ctx.beginPath();
    ctx.ellipse(-8.5, -21, 5.4, 2.8, 0.20, 0, Math.PI * 2);
    ctx.ellipse(8.0, -22, 5.0, 2.6, -0.20, 0, Math.PI * 2);
    ctx.fill();

    // 8. SEPARATE ASYMMETRIC NASOLABIAL FOLDS (NO MUZZLE ARCH!) + UNCANNY OVERCROWDED-SQUARE-TEETH MOUTH
    const mouthY = 13;
    const twitch = isCardboard ? 0 : Math.sin(t * 4.0) * 0.7;
    ctx.save();

    // Two cleanly separated, faded outer nasolabial creases leaving philtrum completely open!
    ctx.strokeStyle = 'rgba(8,10,16,0.46)';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-26, -16); ctx.quadraticCurveTo(-56, -2, -62, 22);
    ctx.moveTo(26, -18); ctx.quadraticCurveTo(56, -6, 61, 16);
    ctx.stroke();

    // Subtle soft philtrum indentation
    ctx.strokeStyle = 'rgba(10,12,18,0.28)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-4, -12); ctx.lineTo(-4.5, mouthY - 9);
    ctx.moveTo(4, -12); ctx.lineTo(4.5, mouthY - 9);
    ctx.stroke();

    if (expressionOverride === 'grin' || expressionOverride === 'stitched_grin') {
      // Uncomfortably wide, taut, flat/lopsided "imitation smile" that NEVER reaches the dead eyes!
      const lx = -64, ly = mouthY + 1 + twitch;
      const rx = 68, ry = mouthY - 9 - twitch;
      const topMidY = mouthY - 7;
      const botMidY = mouthY + 23;

      ctx.fillStyle = '#040509';
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.bezierCurveTo(-34, topMidY - 2, 36, topMidY - 5, rx, ry);
      ctx.bezierCurveTo(38, botMidY + 2, -34, botMidY + 5, lx, ly);
      ctx.closePath();
      ctx.fill();

      ctx.save();
      ctx.clip();

      // Pale damp grey-pink upper gum shelf peeking uncomfortably above crowded teeth
      ctx.fillStyle = '#7c5058';
      ctx.fillRect(lx - 4, topMidY - 14, (rx - lx) + 8, 16);

      // 14 OVERCROWDED, SLIGHTLY TOO-SMALL, UNEVEN FLAT SQUARE HUMAN TEETH!
      const uCount = 14;
      for (let i = 0; i < uCount; i++) {
        if (i === 9) continue; // unsettling dark tooth gap!
        const u = i / uCount;
        const tx = lx + 4 + (rx - lx - 8) * u;
        const tw = ((rx - lx - 8) / uCount) * (0.94 + (i % 3) * 0.04);
        const th = 11 + ((i * 5 + 2) % 3.5);
        const ty = topMidY + 1 - u * 4 + (i % 2 ? 0.6 : -0.4);
        const edgeDark = Math.abs(u - 0.5) > 0.36;
        ctx.fillStyle = edgeDark ? '#8a866d' : (i % 4 === 0 ? '#b4af8c' : (i % 2 === 0 ? '#d6d3bc' : '#c6c2a3'));
        ctx.beginPath();
        ctx.roundRect(tx, ty, tw - 0.7, th, 1.6);
        ctx.fill();
        ctx.strokeStyle = '#121116';
        ctx.lineWidth = 1.25;
        ctx.stroke();
      }

      // Slightly misaligned dull lower square teeth peeking from bottom
      const lCount = 12;
      for (let i = 0; i < lCount; i++) {
        const u = i / lCount;
        const tx = lx + 11 + (rx - lx - 22) * u;
        const tw = ((rx - lx - 22) / lCount);
        const th = 9 + (i % 3) * 1.2;
        const ty = botMidY - th + 4;
        ctx.fillStyle = Math.abs(u - 0.5) > 0.36 ? '#7b775e' : (i % 3 === 0 ? '#a8a380' : '#c4c0a2');
        ctx.beginPath();
        ctx.roundRect(tx, ty, tw - 0.7, th, 1.6);
        ctx.fill();
        ctx.strokeStyle = '#121116';
        ctx.lineWidth = 1.15;
        ctx.stroke();
      }
      ctx.restore();

      // Very thin, chapped, almost lip-less pale-mauve/putty skin rim stretched taut
      ctx.strokeStyle = '#6c555a';
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.bezierCurveTo(-34, topMidY - 2, 36, topMidY - 5, rx, ry);
      ctx.bezierCurveTo(38, botMidY + 2, -34, botMidY + 5, lx, ly);
      ctx.stroke();

      ctx.strokeStyle = '#06080e';
      ctx.lineWidth = 2.3;
      ctx.stroke();

      // Clean subtle curved mouth-corner dimple shadows (zero scratchy lines!)
      ctx.strokeStyle = 'rgba(8,10,16,0.48)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(lx - 2, ly + 1, 7, Math.PI * 0.72, Math.PI * 1.28);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(rx + 2, ry + 1, 7, -Math.PI * 0.28, Math.PI * 0.28);
      ctx.stroke();
    } else {
      // Slack, slightly parted mouth-breathing vacant expression
      const lx = -42, rx = 44;
      ctx.fillStyle = '#040509';
      ctx.beginPath();
      ctx.moveTo(lx, mouthY + 4);
      ctx.quadraticCurveTo(0, mouthY - 8, rx, mouthY + 1);
      ctx.quadraticCurveTo(2, mouthY + 24, lx, mouthY + 4);
      ctx.closePath();
      ctx.fill();

      ctx.save();
      ctx.clip();
      for (let i = 0; i < 9; i++) {
        const tx = -34 + i * 7.8;
        ctx.fillStyle = i % 3 === 0 ? '#b2ad8a' : '#d2cfba';
        ctx.fillRect(tx, mouthY - 3, 6.8, 9.5 + (i % 2) * 1.8);
        ctx.strokeStyle = '#121116';
        ctx.lineWidth = 1.15;
        ctx.strokeRect(tx, mouthY - 3, 6.8, 9.5 + (i % 2) * 1.8);
      }
      ctx.restore();

      ctx.strokeStyle = '#6c555a';
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.moveTo(lx, mouthY + 4);
      ctx.quadraticCurveTo(0, mouthY - 8, rx, mouthY + 1);
      ctx.quadraticCurveTo(2, mouthY + 24, lx, mouthY + 4);
      ctx.stroke();

      ctx.strokeStyle = '#06080e';
      ctx.lineWidth = 2.3;
      ctx.stroke();
    }

    // Soft under-lip cleft shadow & weak chin contour (cleanly clearing floor/gap seam!)
    const chinSh = ctx.createRadialGradient(0, mouthY + 31, 4, 0, mouthY + 33, 28);
    chinSh.addColorStop(0, 'rgba(8,10,16,0.44)');
    chinSh.addColorStop(1, 'rgba(8,10,16,0)');
    ctx.fillStyle = chinSh;
    ctx.beginPath(); ctx.ellipse(0, mouthY + 32, 26, 10, 0, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = 'rgba(10,12,18,0.46)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-20, mouthY + 35);
    ctx.quadraticCurveTo(0, mouthY + 40, 20, mouthY + 34);
    ctx.stroke();

    ctx.restore(); // end mouth
  }

  function drawCharacterRig(ctx, charObj, opts) {
    if (!charObj || !charObj.appearance) return;
    const app = charObj.appearance;
    const x = opts.x ?? 540;
    const y = opts.y ?? 980;
    const scale = opts.scale ?? 1.0;
    const t = opts.t ?? 0;
    const rimColor = opts.rimColor || 'rgba(186,230,253,0.28)';
    const accessoryOverride = opts.accessoryOverride || app.accessory || 'none';
    const expressionOverride = opts.expressionOverride || app.expression || 'grin';
    const macroFace = !!opts.macroFace;
    const isCardboard = !!opts.isCardboard;

    const breathe = isCardboard ? 0 : Math.sin(t * 2.15) * 4.5;
    const headTilt = isCardboard ? 0.04 : Math.sin(t * 0.9) * 0.032 + (macroFace ? Math.sin(t * 1.9) * 0.014 : 0);

    // Uncanny slow blink & nervous pupil dart
    const blinkCycle = (t * 0.37) % 1.0;
    const blinkAmt = isCardboard ? 0 : (blinkCycle > 0.94 ? Math.sin(((blinkCycle - 0.94) / 0.06) * Math.PI) : 0);
    const dartBucket = Math.floor(t * 1.4);
    const pupilDartX = isCardboard ? 0 : (deterministicHash(dartBucket) - 0.5) * 5.0;
    const pupilDartY = isCardboard ? 0 : (deterministicHash(dartBucket + 71) - 0.5) * 2.5;

    ctx.save();
    ctx.translate(x, y + breathe);
    ctx.scale(scale, scale);

    if (isCardboard) {
      // Flat cardboard slab backing edge
      ctx.fillStyle = '#a16207';
      ctx.beginPath();
      ctx.roundRect(-198, -330, 396, 680, 14);
      ctx.fill();
      ctx.strokeStyle = '#713f12';
      ctx.lineWidth = 8;
      ctx.stroke();
    }

    const coatColor = app.outfitColor || '#ca8a04';
    const coatDark = shadeHex(coatColor, -22);
    const coatDeep = shadeHex(coatColor, -38);
    const coatLight = shadeHex(coatColor, 14);
    const skin = app.skinTone || '#8b959e';
    const skinDark = shadeHex(skin, -18);
    const skinLight = shadeHex(skin, 12);

    // ---- TORSO & OUTFIT ----
    if (!macroFace) {
      ctx.save();
      // Main torso silhouette
      ctx.fillStyle = coatColor;
      ctx.beginPath();
      ctx.moveTo(-220, 420);
      ctx.quadraticCurveTo(-235, 195, -168, 125);
      ctx.quadraticCurveTo(-85, 88, 0, 88);
      ctx.quadraticCurveTo(85, 88, 168, 125);
      ctx.quadraticCurveTo(235, 195, 220, 420);
      ctx.closePath();
      ctx.fill();

      // Side shadow volume
      const torsoGrad = ctx.createLinearGradient(-220, 110, 220, 110);
      torsoGrad.addColorStop(0, 'rgba(5,8,16,0.55)');
      torsoGrad.addColorStop(0.28, 'rgba(5,8,16,0.08)');
      torsoGrad.addColorStop(0.72, 'rgba(5,8,16,0.08)');
      torsoGrad.addColorStop(1, 'rgba(5,8,16,0.58)');
      ctx.fillStyle = torsoGrad;
      ctx.fill();

      // Rim highlight along shoulders
      ctx.strokeStyle = rimColor;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-175, 138);
      ctx.quadraticCurveTo(-90, 92, 0, 90);
      ctx.quadraticCurveTo(90, 92, 175, 138);
      ctx.stroke();

      // Inner dark shirt V-neck
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.moveTo(-64, 92);
      ctx.lineTo(0, 255);
      ctx.lineTo(64, 92);
      ctx.closePath();
      ctx.fill();

      // Trenchcoat upturned storm lapels
      if (app.outfitType === 'trenchcoat' || app.outfitType === 'hivis_over_coat' || !app.outfitType) {
        ctx.fillStyle = coatDark;
        ctx.beginPath();
        ctx.moveTo(-64, 92);
        ctx.lineTo(-118, 150);
        ctx.lineTo(-82, 232);
        ctx.lineTo(0, 255);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(64, 92);
        ctx.lineTo(118, 150);
        ctx.lineTo(82, 232);
        ctx.lineTo(0, 255);
        ctx.closePath();
        ctx.fill();

        // Center overlap & dark horn buttons
        ctx.strokeStyle = coatDeep;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(0, 248);
        ctx.lineTo(0, 420);
        ctx.stroke();

        ctx.fillStyle = '#1f2937';
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.arc(-28, 285 + i * 52, 8, 0, Math.PI * 2);
          ctx.arc(28, 285 + i * 52, 8, 0, Math.PI * 2);
          ctx.fill();
        }

        // Damp rain sheen strokes on trenchcoat shoulders
        ctx.strokeStyle = coatLight;
        ctx.globalAlpha = 0.25;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-150, 170);
        ctx.lineTo(-165, 255);
        ctx.moveTo(148, 165);
        ctx.lineTo(164, 248);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // Hi-vis vest layered awkwardly over yellow coat (Ep 6)
      if (app.outfitType === 'hivis_over_coat') {
        ctx.fillStyle = '#a3e635';
        ctx.beginPath();
        ctx.moveTo(-125, 118);
        ctx.lineTo(-142, 390);
        ctx.lineTo(142, 390);
        ctx.lineTo(125, 118);
        ctx.lineTo(68, 108);
        ctx.lineTo(0, 245);
        ctx.lineTo(-68, 108);
        ctx.closePath();
        ctx.fill();

        // Silver reflective horizontal bands
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(-135, 275, 270, 22);
        ctx.fillRect(-138, 332, 276, 22);
      }

      // Lanyard & Badge ("NEW YOU" / "POLIS (REAL)")
      if (app.badgeText) {
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(-48, 96);
        ctx.quadraticCurveTo(-18, 185, 0, 232);
        ctx.quadraticCurveTo(18, 185, 48, 96);
        ctx.stroke();

        // Laminated ID card
        const sway = isCardboard ? 0 : Math.sin(t * 1.9 + 0.6) * 0.04;
        ctx.save();
        ctx.translate(0, 234);
        ctx.rotate(sway);

        // Metal clip
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(-10, -8, 20, 14);

        // Card body
        ctx.fillStyle = isCardboard ? '#d6b482' : '#f8fafc';
        ctx.strokeStyle = isCardboard ? '#78350f' : '#334155';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(-62, 4, 124, 78, 8);
        ctx.fill();
        ctx.stroke();

        // Crimson top stripe
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(-60, 6, 120, 20);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('UNIT 4B', 0, 20);

        // Badge label
        ctx.fillStyle = '#0f172a';
        ctx.font = '900 22px Impact, "Arial Black", sans-serif';
        ctx.fillText(app.badgeText.slice(0, 12), 0, 56);

        // Subtle barcode lines
        ctx.fillStyle = '#475569';
        for (let k = -44; k <= 44; k += 8) {
          ctx.fillRect(k, 65, (k % 16 === 0 ? 4 : 2), 10);
        }
        ctx.restore();
      }
      ctx.restore();
    }

    // ---- NECK & HEAD ----
    const activeStalkerLook = opts.stalkerLook || global.__HORROR_STALKER_LOOK__ || app.stalkerLook || 'classic';
    const useUncannyLook = activeStalkerLook === 'uncanny' && charObj.role !== 'protagonist';
    ctx.save();
    ctx.rotate(useUncannyLook ? (headTilt + (isCardboard ? 0.03 : 0.042)) : headTilt);

    if (useUncannyLook) {
      drawUncannyUnhumanHead(ctx, charObj, opts, {
        t,
        isCardboard,
        macroFace,
        expressionOverride,
        coatDark
      });
    } else {
    // Neck + tendons
    if (!macroFace) {
      ctx.fillStyle = skinDark;
      ctx.beginPath();
      ctx.roundRect(-42, 18, 84, 92, 20);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.28)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-16, 48);
      ctx.lineTo(-22, 102);
      ctx.moveTo(16, 48);
      ctx.lineTo(22, 102);
      ctx.stroke();
    }

    // Ears with inner concha dark fold & crisp ink outline
    for (const side of [-1, 1]) {
      ctx.fillStyle = skinDark;
      ctx.strokeStyle = '#05070e';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(side * 105, -56, 17, 35, side * 0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(5,7,14,0.65)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(side * 103, -56, 9, side < 0 ? -0.9 : Math.PI - 0.9, side < 0 ? 0.9 : Math.PI + 0.9);
      ctx.stroke();
    }

    // Sculpted gaunt angular skull & pinched hollow jawline (graphic flat-vector horror silhouette!)
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.moveTo(0, -214);
    ctx.bezierCurveTo(96, -214, 114, -142, 104, -76);
    ctx.bezierCurveTo(108, -46, 102, -22, 92, -6); // protruding gaunt zygomatic cheek plane!
    ctx.bezierCurveTo(84, 24, 58, 56, 0, 72);
    ctx.bezierCurveTo(-58, 56, -84, 24, -92, -6);
    ctx.bezierCurveTo(-102, -22, -108, -46, -104, -76);
    ctx.bezierCurveTo(-114, -142, -96, -214, 0, -214);
    ctx.closePath();
    ctx.fill();

    // Directional top-down chiaroscuro face lighting (crisp graphic shadow falloff!)
    const faceShade = ctx.createRadialGradient(-8, -148, 22, 0, -45, 205);
    faceShade.addColorStop(0, 'rgba(255,255,245,0.20)');
    faceShade.addColorStop(0.48, 'rgba(0,0,0,0.0)');
    faceShade.addColorStop(0.82, 'rgba(8,10,20,0.44)');
    faceShade.addColorStop(1, 'rgba(3,5,12,0.72)');
    ctx.fillStyle = faceShade;
    ctx.fill();

    // Crisp dark graphic-novel ink contour around skull
    ctx.strokeStyle = '#05070e';
    ctx.lineWidth = 4.5;
    ctx.stroke();

    // Hollow sunken temples, pale cheekbone planes & deep dark buccal hollows + graphic crosshatch shading!
    for (const side of [-1, 1]) {
      // Sunken temple shade
      ctx.fillStyle = 'rgba(7,9,18,0.42)';
      ctx.beginPath();
      ctx.ellipse(side * 86, -118, 16, 36, side * -0.18, 0, Math.PI * 2);
      ctx.fill();

      // Pale sharp cheekbone rim highlight catching corridor lamp
      ctx.fillStyle = 'rgba(235,240,232,0.20)';
      ctx.beginPath();
      ctx.ellipse(side * 66, -42, 24, 13, side * -0.22, 0, Math.PI * 2);
      ctx.fill();

      // Deep gaunt buccal hollow below cheekbone
      const bucG = ctx.createRadialGradient(side * 68, -6, 4, side * 68, -6, 38);
      bucG.addColorStop(0, 'rgba(5,7,14,0.68)');
      bucG.addColorStop(0.65, 'rgba(10,13,24,0.34)');
      bucG.addColorStop(1, 'rgba(10,13,24,0)');
      ctx.fillStyle = bucG;
      ctx.beginPath();
      ctx.ellipse(side * 68, -6, 26, 42, side * -0.32, 0, Math.PI * 2);
      ctx.fill();

      // Fine graphic-novel ink hatch strokes inside cheek hollow
      ctx.strokeStyle = 'rgba(5,7,14,0.42)';
      ctx.lineWidth = 1.6;
      for (let hi = 0; hi < 5; hi++) {
        ctx.beginPath();
        ctx.moveTo(side * (56 + hi * 5), -24 + hi * 5);
        ctx.lineTo(side * (66 + hi * 5), -6 + hi * 6);
        ctx.stroke();
      }
    }

    // Forehead tension creases & glabella frown furrows
    ctx.strokeStyle = 'rgba(8,10,18,0.58)';
    ctx.lineCap = 'round';
    for (let fi = 0; fi < 3; fi++) {
      const fy = -164 + fi * 13;
      ctx.lineWidth = fi === 2 ? 2.8 : 2.0;
      ctx.beginPath();
      ctx.moveTo(-58 + fi * 6, fy + (fi % 2 ? 3 : -1));
      ctx.quadraticCurveTo(0, fy - 7, 58 - fi * 6, fy + 1);
      ctx.stroke();
    }
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-9, -124); ctx.lineTo(-7, -96);
    ctx.moveTo(8, -125); ctx.lineTo(10, -98);
    ctx.stroke();

    // Overhead bald skull sheen or hair
    if (app.hairStyle === 'bald' || !app.hairStyle) {
      ctx.fillStyle = skinLight;
      ctx.globalAlpha = 0.24;
      ctx.beginPath();
      ctx.ellipse(-18, -172, 46, 20, -0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    } else if (app.hairStyle === 'short' || app.hairStyle === 'bob') {
      ctx.fillStyle = app.hairColor || '#1f1a1c';
      ctx.beginPath();
      ctx.arc(0, -125, 106, Math.PI * 0.95, Math.PI * 2.05);
      ctx.fill();
    } else if (app.hairStyle === 'hood_up') {
      ctx.strokeStyle = coatDark;
      ctx.lineWidth = 34;
      ctx.beginPath();
      ctx.arc(0, -86, 122, Math.PI * 0.85, Math.PI * 2.15);
      ctx.stroke();
    }

    // ---- VERY SUNKEN-IN BLOODSHOT EYES + HEAVY BRUISED EYE BAGS ----
    const eyeSpecs = [
      { side: -1, ex: -45, ey: -84, ew: expressionOverride === 'wide_eyed' ? 32 : 28, eh: (expressionOverride === 'wide_eyed' ? 23 : 19) * (1 - blinkAmt * 0.92), pr: 4.5, ir: 8.5 },
      { side:  1, ex:  45, ey: -87, ew: expressionOverride === 'wide_eyed' ? 35 : 31, eh: (expressionOverride === 'wide_eyed' ? 25 : 21) * (1 - blinkAmt * 0.92), pr: 6.2, ir: 10.2 } // subtle uncanny asymmetry!
    ];

    for (const es of eyeSpecs) {
      const { side, ex, ey, ew, eh, pr, ir } = es;

      // 1. HUGE deeply sunken black/plum-charcoal orbital hollow!
      const cavG = ctx.createRadialGradient(ex, ey + 4, 8, ex, ey + 6, ew + 28);
      cavG.addColorStop(0, 'rgba(2,3,8,0.96)');
      cavG.addColorStop(0.52, 'rgba(18,12,28,0.86)');
      cavG.addColorStop(0.80, 'rgba(34,24,46,0.48)');
      cavG.addColorStop(1, 'rgba(15,18,30,0)');
      ctx.fillStyle = cavG;
      ctx.beginPath();
      ctx.ellipse(ex, ey + 6, ew + 24, eh + 28, side * -0.08, 0, Math.PI * 2);
      ctx.fill();

      // 2. Heavy sagging bruised eye bags + 3 nested ink fold creases + crow's-feet!
      if (app.eyeBags !== false) {
        const bagG = ctx.createRadialGradient(ex, ey + 26, 4, ex, ey + 28, ew + 14);
        bagG.addColorStop(0, 'rgba(58,36,64,0.74)');
        bagG.addColorStop(0.65, 'rgba(24,18,36,0.52)');
        bagG.addColorStop(1, 'rgba(15,18,30,0)');
        ctx.fillStyle = bagG;
        ctx.beginPath();
        ctx.ellipse(ex, ey + 27, ew + 12, 18, side * -0.10, 0, Math.PI * 2);
        ctx.fill();

        // Pale puffy ridge highlight sitting between eye-bag folds
        ctx.strokeStyle = 'rgba(205,198,200,0.32)';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(ex, ey + 4, ew * 0.92, 0.25, Math.PI - 0.25);
        ctx.stroke();

        // 3 stacked dark sagging eye-bag ink creases!
        for (const [radAdd, lw, alpha] of [[0.82, 3.2, 0.88], [1.06, 2.6, 0.80], [1.28, 1.9, 0.65]]) {
          ctx.strokeStyle = `rgba(6,8,16,${alpha})`;
          ctx.lineWidth = lw;
          ctx.beginPath();
          ctx.arc(ex, ey + 3, ew * radAdd, 0.20, Math.PI - 0.20);
          ctx.stroke();
        }
      }

      // Crow's-feet wrinkles radiating from outer eye corners
      ctx.strokeStyle = 'rgba(8,10,18,0.68)';
      ctx.lineWidth = 1.8;
      for (let k = -1; k <= 1; k++) {
        ctx.beginPath();
        ctx.moveTo(ex + side * (ew + 4), ey + k * 5);
        ctx.lineTo(ex + side * (ew + 22), ey + k * 12);
        ctx.stroke();
      }

      // 3. Recessed Bloodshot Eyeball (sickly ivory sclera + heavy crimson veins + brow cast shadow!)
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(ex, ey, ew, Math.max(2, eh), side * 0.04, 0, Math.PI * 2);
      ctx.fillStyle = '#dad8c8';
      ctx.fill();
      ctx.clip();

      // Raw crimson bloodshot outer-rim flush!
      const redFlush = ctx.createRadialGradient(ex, ey, ew * 0.35, ex, ey, ew * 1.05);
      redFlush.addColorStop(0, 'rgba(220,38,38,0)');
      redFlush.addColorStop(0.65, 'rgba(185,28,28,0.28)');
      redFlush.addColorStop(1, 'rgba(153,27,27,0.88)');
      ctx.fillStyle = redFlush;
      ctx.fillRect(ex - ew - 4, ey - eh - 4, (ew + 4) * 2, (eh + 4) * 2);

      // Thick jagged crimson bloodshot capillary branches crawling toward pupil!
      if (app.bloodshot !== false) {
        ctx.strokeStyle = 'rgba(220,38,38,0.92)';
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.moveTo(ex - ew, ey - 6); ctx.lineTo(ex - ew * 0.50, ey - 2); ctx.lineTo(ex - ew * 0.26, ey - 7);
        ctx.moveTo(ex - ew, ey + 6); ctx.lineTo(ex - ew * 0.45, ey + 3); ctx.lineTo(ex - ew * 0.22, ey + 9);
        ctx.moveTo(ex + ew, ey - 5); ctx.lineTo(ex + ew * 0.52, ey - 1); ctx.lineTo(ex + ew * 0.25, ey - 6);
        ctx.moveTo(ex + ew, ey + 7); ctx.lineTo(ex + ew * 0.46, ey + 4); ctx.lineTo(ex + ew * 0.24, ey + 8);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(153,27,27,0.85)';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(ex - ew * 0.50, ey - 2); ctx.lineTo(ex - ew * 0.30, ey + 3);
        ctx.moveTo(ex + ew * 0.52, ey - 1); ctx.lineTo(ex + ew * 0.32, ey + 4);
        ctx.stroke();
      }

      // Contracted uncanny iris (icy-cyan default for bloodshot antagonists for high phone-screen pop!) + pinpoint black pupil
      const px = ex + pupilDartX;
      const py = ey + pupilDartY;
      const isBloodshotAntag = app.bloodshot !== false && charObj.role !== 'protagonist';
      const irisColor = app.irisHex || (isBloodshotAntag ? '#8EB4B2' : '#2e241b');
      const irisRad = (isBloodshotAntag || app.irisHex) ? ir * 1.18 : ir;
      const pupilRad = (isBloodshotAntag || app.irisHex) ? Math.max(2.8, pr * 0.68) : pr;
      ctx.fillStyle = irisColor;
      ctx.beginPath(); ctx.arc(px, py, irisRad, 0, Math.PI * 2); ctx.fill();
      if (isBloodshotAntag || app.irisHex) {
        // Subtle dark limbal ring sharpens pale icy-cyan iris contrast at mobile viewing scale
        ctx.strokeStyle = 'rgba(15,23,30,0.78)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
      ctx.fillStyle = '#02040a';
      ctx.beginPath(); ctx.arc(px, py, pupilRad, 0, Math.PI * 2); ctx.fill();

      // Piercing cold pinhole specular glint
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(px - 2.6, py - 2.6, 2.2, 0, Math.PI * 2); ctx.fill();

      // Deep sunken overhanging upper-eyelid shadow cast directly over top of eyeball!
      const lidShade = ctx.createLinearGradient(0, ey - eh, 0, ey + 2);
      lidShade.addColorStop(0, 'rgba(3,5,12,0.86)');
      lidShade.addColorStop(0.55, 'rgba(3,5,12,0.34)');
      lidShade.addColorStop(1, 'rgba(3,5,12,0)');
      ctx.fillStyle = lidShade;
      ctx.fillRect(ex - ew - 4, ey - eh - 4, (ew + 4) * 2, eh + 8);
      ctx.restore();

      // Raw reddened lower waterline + heavy dark upper eyelid ink outline
      ctx.strokeStyle = 'rgba(185,28,28,0.85)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(ex, ey + 1.5, ew, Math.max(2, eh), side * 0.04, 0.15, Math.PI - 0.15);
      ctx.stroke();

      ctx.strokeStyle = '#05070e';
      ctx.lineWidth = 4.6;
      ctx.beginPath();
      ctx.ellipse(ex, ey, ew, Math.max(2, eh), side * 0.04, 0, Math.PI * 2);
      ctx.stroke();

      // Heavy asymmetrical unkempt maniac eyebrows
      ctx.strokeStyle = '#090c14';
      ctx.lineWidth = 7.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (expressionOverride === 'scowl') {
        ctx.moveTo(ex - side * 30, ey - 20);
        ctx.lineTo(ex + side * 30, ey - 38);
      } else {
        ctx.moveTo(ex - side * 28, ey - 28);
        ctx.quadraticCurveTo(ex, ey - 45 - (side > 0 ? 4 : 0), ex + side * 32, ey - 26);
      }
      ctx.stroke();
    }

    // ---- SCULPTED CROOKED NOSE RIDGE + DIRECTIONAL SHADOW + DARK NOSTRILS ----
    ctx.fillStyle = 'rgba(6,8,18,0.44)';
    ctx.beginPath();
    ctx.moveTo(-2, -88);
    ctx.lineTo(-16, -24);
    ctx.lineTo(4, -20);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#090d18';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(2, -86);
    ctx.lineTo(-3, -36);
    ctx.lineTo(12, -26);
    ctx.stroke();

    // Subtle bridge rim highlight
    ctx.strokeStyle = 'rgba(240,244,238,0.34)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(4, -82);
    ctx.lineTo(3, -38);
    ctx.stroke();

    // Dark cavernous asymmetrical nostrils
    ctx.fillStyle = '#05070e';
    ctx.beginPath();
    ctx.ellipse(-9, -24, 6.2, 3.8, 0.28, 0, Math.PI * 2);
    ctx.ellipse(9, -25, 6.2, 3.8, -0.28, 0, Math.PI * 2);
    ctx.fill();

    // ---- VERY WIDE CREEPY SMILE WITH JAGGED UNEVEN TEETH ----
    const mouthY = 14;
    const twitch = isCardboard ? 0 : Math.sin(t * 6.5) * (expressionOverride === 'stitched_grin' ? 1.6 : 0.7);
    ctx.save();

    // Deep stretched nasolabial cheek-slash folds wrapping around wide smile
    ctx.strokeStyle = 'rgba(6,8,16,0.78)';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(-24, -22); ctx.quadraticCurveTo(-82, -6, -86, 22);
    ctx.moveTo(24, -22); ctx.quadraticCurveTo(84, -10, 88, 18);
    ctx.stroke();

    // Subtle graphic stubble dots along lower chin & jaw
    ctx.fillStyle = 'rgba(8,10,18,0.35)';
    for (let si = 0; si < 38; si++) {
      const sx = (deterministicHash(si * 13 + 7) - 0.5) * 110;
      const sy = 30 + deterministicHash(si * 29 + 3) * 32;
      if (Math.hypot(sx / 62, (sy - 40) / 30) < 1.0) ctx.fillRect(sx, sy, 2, 2);
    }

    if (expressionOverride === 'stitched_grin' || expressionOverride === 'grin' || expressionOverride === 'wide_eyed') {
      const lx = -82, ly = mouthY - 22 + twitch;
      const rx =  84, ry = mouthY - 28 - twitch; // lopsided maniac cheek-to-cheek pull!
      const topMidY = mouthY - 2;
      const botMidY = mouthY + 46;

      // Wide pitch-black stretched mouth cavern
      ctx.fillStyle = '#04060c';
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.bezierCurveTo(-44, botMidY, 46, botMidY + 3, rx, ry);
      ctx.quadraticCurveTo(0, topMidY, lx, ly);
      ctx.closePath();
      ctx.fill();

      ctx.save();
      ctx.clip();

      // Dark raw crimson exposed gum strip along top of smile!
      ctx.fillStyle = '#5c1418';
      ctx.beginPath();
      ctx.moveTo(lx, ly - 4);
      ctx.quadraticCurveTo(0, topMidY + 12, rx, ry - 4);
      ctx.lineTo(rx, ly - 24);
      ctx.lineTo(lx, ly - 24);
      ctx.closePath();
      ctx.fill();

      // 13 UNEVEN JAGGED POINTED UPPER TEETH stretching corner-to-corner!
      const uCount = 13;
      for (let i = 0; i < uCount; i++) {
        const u = (i + 0.5) / uCount;
        const tx = lx + (rx - lx) * u;
        const archY = (1 - u) * (1 - u) * ly + 2 * (1 - u) * u * topMidY + u * u * ry;
        const tw = 9.5 + ((i * 5) % 4);
        const tl = 15 + ((i * 9 + 3) % 13); // sharp uneven jagged lengths!
        const lean = ((i % 3) - 1) * 2.4;
        ctx.fillStyle = i % 3 === 0 ? '#bfb57a' : '#e4dfb4';
        ctx.beginPath();
        ctx.moveTo(tx - tw * 0.52, archY - 3);
        ctx.lineTo(tx + tw * 0.52, archY - 3);
        ctx.lineTo(tx + lean, archY + tl);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#070910';
        ctx.lineWidth = 2.0;
        ctx.stroke();
      }

      // 11 UNEVEN JAGGED LOWER TEETH spiking upward from lower jaw!
      const lCount = 11;
      for (let i = 0; i < lCount; i++) {
        const u = (i + 0.5) / lCount;
        const tx = lx + 10 + (rx - lx - 20) * u;
        const botY = ly + 10 + Math.sin(u * Math.PI) * (botMidY - ly - 18);
        const tw = 8.8 + ((i * 3) % 4);
        const tl = 13 + ((i * 7 + 5) % 11);
        const lean = ((i % 3) - 1) * -2.2;
        ctx.fillStyle = i % 2 === 0 ? '#dad4a4' : '#b2a86e';
        ctx.beginPath();
        ctx.moveTo(tx - tw * 0.52, botY + 8);
        ctx.lineTo(tx + tw * 0.52, botY + 8);
        ctx.lineTo(tx + lean, botY - tl);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#070910';
        ctx.lineWidth = 2.0;
        ctx.stroke();
      }
      ctx.restore();

      // Raw chapped dark-red bruised lip border + crisp ink outer contour!
      ctx.strokeStyle = '#4a1518';
      ctx.lineWidth = 5.0;
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.bezierCurveTo(-44, botMidY, 46, botMidY + 3, rx, ry);
      ctx.quadraticCurveTo(0, topMidY, lx, ly);
      ctx.stroke();

      ctx.strokeStyle = '#05070e';
      ctx.lineWidth = 3.2;
      ctx.stroke();

      // Stretched cheek corner creases (or stitches on stitched_grin)
      ctx.strokeStyle = '#05070e';
      ctx.lineWidth = 2.8;
      for (const [sx, sy] of [[lx - 4, ly - 2], [lx + 2, ly + 4], [rx + 4, ry - 2], [rx - 2, ry + 4]]) {
        ctx.beginPath(); ctx.moveTo(sx, sy - 11); ctx.lineTo(sx, sy + 11); ctx.stroke();
      }
    } else if (expressionOverride === 'scowl') {
      // Tense hollow parted scowl exposing clenched jagged upper teeth!
      ctx.fillStyle = '#04060c';
      ctx.beginPath();
      ctx.moveTo(-48, mouthY + 14);
      ctx.quadraticCurveTo(0, mouthY - 8, 48, mouthY + 14);
      ctx.quadraticCurveTo(0, mouthY + 26, -48, mouthY + 14);
      ctx.closePath();
      ctx.fill();
      ctx.save();
      ctx.clip();
      for (let i = -3; i <= 3; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#dfd9a8' : '#b8ae72';
        ctx.beginPath();
        ctx.moveTo(i * 12 - 5, mouthY - 2);
        ctx.lineTo(i * 12 + 5, mouthY - 2);
        ctx.lineTo(i * 12, mouthY + 12 + (Math.abs(i) % 2) * 4);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      ctx.strokeStyle = '#05070e';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(-48, mouthY + 14);
      ctx.quadraticCurveTo(0, mouthY - 8, 48, mouthY + 14);
      ctx.quadraticCurveTo(0, mouthY + 26, -48, mouthY + 14);
      ctx.closePath();
      ctx.stroke();
    } else {
      ctx.strokeStyle = '#090d18';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-36, mouthY + 4);
      ctx.lineTo(36, mouthY + 4);
      ctx.stroke();
    }
    ctx.restore();
    } // end classic vs uncanny head
    ctx.restore(); // end head

    // ---- ACCESSORIES (held in foreground) ----
    if (!macroFace && accessoryOverride && accessoryOverride !== 'none') {
      const trembleX = isCardboard ? 0 : Math.sin(t * 17) * 1.4;
      const trembleY = isCardboard ? 0 : Math.cos(t * 13) * 1.4;
      ctx.save();
      ctx.translate(trembleX, trembleY);

      if (accessoryOverride === 'tape_measure') {
        // Pale hand gripping coiled brass/yellow tape measure reel
        ctx.save();
        ctx.translate(128, 255);
        // Yellow steel blade feeding downward toward viewer
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = '#090d18';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-8, 28);
        ctx.lineTo(-24, 170);
        ctx.lineTo(14, 170);
        ctx.lineTo(22, 28);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        for (let ty = 42; ty < 164; ty += 14) {
          ctx.beginPath();
          ctx.moveTo(-14, ty);
          ctx.lineTo(-2, ty);
          ctx.stroke();
        }
        // Brass tape reel casing
        ctx.fillStyle = '#eab308';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.roundRect(-42, -38, 84, 80, 18);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.arc(0, 2, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#facc15';
        ctx.font = 'bold 14px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('4B', 0, 7);
        // Pale gripping fingers
        ctx.fillStyle = skin;
        ctx.strokeStyle = '#090d18';
        ctx.lineWidth = 3;
        for (let f = 0; f < 3; f++) {
          ctx.beginPath();
          ctx.roundRect(22, -22 + f * 20, 34, 16, 7);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      } else if (accessoryOverride === 'clipboard_mug') {
        // Left hand holds wooden clipboard, balancing steaming ceramic mug on top!
        ctx.save();
        ctx.translate(-118, 240);
        // Clipboard
        ctx.fillStyle = '#78350f';
        ctx.strokeStyle = '#090d18';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(-62, -48, 124, 152, 8);
        ctx.fill();
        ctx.stroke();
        // Paper sheet
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(-50, -32, 100, 124);
        // Red checkmarks & lines
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 3;
        for (let row = 0; row < 4; row++) {
          const ry = -12 + row * 26;
          ctx.beginPath();
          ctx.moveTo(-38, ry);
          ctx.lineTo(-32, ry + 6);
          ctx.lineTo(-22, ry - 6);
          ctx.stroke();
          ctx.fillStyle = '#334155';
          ctx.fillRect(-12, ry - 2, 52, 5);
        }
        // Metal clip
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(-26, -54, 52, 18);

        // Steaming mug balanced calmly on right hand / clipboard edge
        ctx.translate(225, -4);
        ctx.fillStyle = '#e2e8f0';
        ctx.strokeStyle = '#090d18';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(-26, -34, 52, 62, 6);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(26, -4, 16, -Math.PI * 0.5, Math.PI * 0.5);
        ctx.stroke();
        // Curling steam wisps
        ctx.strokeStyle = 'rgba(248,250,252,0.45)';
        ctx.lineWidth = 3;
        for (let s = -1; s <= 1; s++) {
          const sx = s * 11;
          const phase = t * 2.5 + s;
          ctx.beginPath();
          ctx.moveTo(sx, -40);
          ctx.quadraticCurveTo(sx + Math.sin(phase) * 8, -62, sx - Math.sin(phase) * 6, -86);
          ctx.stroke();
        }
        ctx.restore();
      } else if (accessoryOverride === 'key') {
        ctx.save();
        ctx.translate(122, 235);
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = '#090d18';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillRect(-5, 18, 10, 58);
        ctx.fillRect(5, 52, 14, 8);
        ctx.fillRect(5, 65, 18, 8);
        ctx.restore();
      } else if (accessoryOverride === 'hammer') {
        ctx.save();
        ctx.translate(140, 250);
        ctx.rotate(-0.35);
        ctx.fillStyle = '#78350f';
        ctx.fillRect(-9, -60, 18, 170);
        ctx.fillStyle = '#64748b';
        ctx.fillRect(-46, -84, 92, 30);
        ctx.restore();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  // ============================================================================
  // REUSABLE GRAPHIC-NOVEL PROTAGONIST RIG (v4.9)
  // Matches v1.14 graphic-novel ink contour, chiaroscuro & crosshatch detail
  // while keeping realistic, relatable human proportions & grounded poses.
  // ============================================================================

  function drawInkHatch(ctx, x0, y0, dx, dy, count, stepX, stepY, alpha, lw) {
    ctx.save();
    ctx.strokeStyle = `rgba(5,7,14,${alpha ?? 0.42})`;
    ctx.lineWidth = lw || 1.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const sx = x0 + i * stepX;
      const sy = y0 + i * stepY;
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + dx, sy + dy);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawRibbedBeanie(ctx, opts) {
    const o = opts || {};
    const view = o.view || 'three_quarter'; // 'front' | 'three_quarter' | 'profile' | 'look_up'
    const baseCol = o.color || '#141b28';
    const cuffCol = o.cuffColor || '#1e283a';
    const rimCol = o.rimColor || 'rgba(251,146,60,0.45)';
    const hairCol = o.hairColor || '#141112';

    ctx.save();
    if (view === 'front') {
      // Stray messy dark hair wisps peeking out at temples & forehead under beanie rim
      ctx.fillStyle = hairCol;
      ctx.strokeStyle = '#05070e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-116, -98); ctx.quadraticCurveTo(-124, -68, -108, -48);
      ctx.quadraticCurveTo(-98, -72, -92, -92);
      ctx.moveTo(116, -98); ctx.quadraticCurveTo(124, -68, 108, -48);
      ctx.quadraticCurveTo(98, -72, 92, -92);
      ctx.moveTo(-48, -102); ctx.quadraticCurveTo(-38, -76, -24, -84); ctx.lineTo(-14, -104);
      ctx.moveTo(18, -102); ctx.quadraticCurveTo(32, -74, 48, -86); ctx.lineTo(54, -102);
      ctx.closePath();
      ctx.fill();

      // Knit beanie crown with directional shading
      const crownG = ctx.createLinearGradient(-125, -230, 125, -105);
      crownG.addColorStop(0, '#0a0e17');
      crownG.addColorStop(0.55, baseCol);
      crownG.addColorStop(1, shadeHex(baseCol, 14));
      ctx.fillStyle = crownG;
      ctx.strokeStyle = '#05070e';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(-128, -108);
      ctx.bezierCurveTo(-136, -198, -78, -242, 0, -244);
      ctx.bezierCurveTo(78, -242, 136, -198, 128, -108);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Crown knit darts / seam panels
      ctx.strokeStyle = 'rgba(5,7,14,0.52)';
      ctx.lineWidth = 2.6;
      for (const sx of [-58, 0, 58]) {
        ctx.beginPath();
        ctx.moveTo(sx * 0.25, -242);
        ctx.quadraticCurveTo(sx * 1.15, -188, sx * 1.35, -124);
        ctx.stroke();
      }

      // Folded ribbed cuff
      const cuffG = ctx.createLinearGradient(-136, -138, 136, -92);
      cuffG.addColorStop(0, '#0d131f');
      cuffG.addColorStop(0.58, cuffCol);
      cuffG.addColorStop(1, shadeHex(cuffCol, 16));
      ctx.fillStyle = cuffG;
      ctx.beginPath();
      ctx.roundRect(-136, -142, 272, 46, 15);
      ctx.fill();
      ctx.stroke();

      // Individual vertical knit-rib stitch lines across cuff
      ctx.strokeStyle = 'rgba(4,6,12,0.55)';
      ctx.lineWidth = 2.4;
      for (let rx = -118; rx <= 118; rx += 16) {
        ctx.beginPath();
        ctx.moveTo(rx, -138);
        ctx.quadraticCurveTo(rx + (rx > 0 ? 2 : -2), -119, rx, -98);
        ctx.stroke();
      }
      // Subtle rim highlight along right crown & cuff edge
      ctx.strokeStyle = rimCol;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(74, -228);
      ctx.bezierCurveTo(116, -204, 134, -162, 134, -104);
      ctx.stroke();
    } else if (view === 'profile' || view === 'look_up') {
      // Hair wisps peeking at temple & nape of neck
      ctx.fillStyle = hairCol;
      ctx.strokeStyle = '#05070e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-98, -110);
      ctx.quadraticCurveTo(-118, -74, -96, -34);
      ctx.quadraticCurveTo(-82, -52, -74, -84);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(42, -122);
      ctx.quadraticCurveTo(58, -102, 54, -84);
      ctx.quadraticCurveTo(38, -96, 30, -118);
      ctx.closePath();
      ctx.fill();

      // Slouched knit crown tilted slightly back
      const crownG = ctx.createLinearGradient(-118, -212, 82, -105);
      crownG.addColorStop(0, '#090d16');
      crownG.addColorStop(0.62, baseCol);
      crownG.addColorStop(1, shadeHex(baseCol, 15));
      ctx.fillStyle = crownG;
      ctx.strokeStyle = '#05070e';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(-112, -104);
      ctx.bezierCurveTo(-132, -172, -88, -224, -12, -224);
      ctx.bezierCurveTo(46, -224, 86, -184, 78, -126);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Crown knit seam lines
      ctx.strokeStyle = 'rgba(4,6,12,0.52)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-26, -222); ctx.quadraticCurveTo(-76, -184, -86, -128);
      ctx.moveTo(-4, -222); ctx.quadraticCurveTo(18, -184, 24, -132);
      ctx.stroke();

      // Angled folded ribbed cuff
      ctx.save();
      ctx.rotate(-0.14);
      const cuffG = ctx.createLinearGradient(-110, -138, 102, -110);
      cuffG.addColorStop(0, '#0c121e');
      cuffG.addColorStop(0.62, cuffCol);
      cuffG.addColorStop(1, shadeHex(cuffCol, 16));
      ctx.fillStyle = cuffG;
      ctx.beginPath();
      ctx.roundRect(-108, -148, 204, 38, 14);
      ctx.fill();
      ctx.stroke();

      // Knit rib lines on cuff
      ctx.strokeStyle = 'rgba(4,6,12,0.58)';
      ctx.lineWidth = 2.3;
      for (let rx = -92; rx <= 82; rx += 15) {
        ctx.beginPath();
        ctx.moveTo(rx, -145);
        ctx.lineTo(rx - 2, -112);
        ctx.stroke();
      }
      ctx.restore();

      // Rim highlight tracing front brow edge of beanie
      ctx.strokeStyle = rimCol;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(18, -218);
      ctx.bezierCurveTo(64, -204, 84, -168, 82, -128);
      ctx.stroke();
    } else {
      // 'three_quarter' facing right (mirror canvas scale(-1,1) to face left!)
      // Messy dark hair wisps at nape & temple
      ctx.fillStyle = hairCol;
      ctx.strokeStyle = '#05070e';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-78, -62); ctx.quadraticCurveTo(-92, -26, -74, 8);
      ctx.lineTo(-56, -12); ctx.lineTo(-58, -56);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(14, -76); ctx.quadraticCurveTo(28, -54, 42, -62);
      ctx.lineTo(44, -78);
      ctx.closePath();
      ctx.fill();

      // Knit crown
      const crownG = ctx.createLinearGradient(-90, -155, 76, -64);
      crownG.addColorStop(0, '#090d16');
      crownG.addColorStop(0.58, baseCol);
      crownG.addColorStop(1, shadeHex(baseCol, 14));
      ctx.fillStyle = crownG;
      ctx.strokeStyle = '#05070e';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-88, -64);
      ctx.bezierCurveTo(-102, -126, -64, -164, -6, -164);
      ctx.bezierCurveTo(46, -164, 80, -126, 74, -74);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Knit darts
      ctx.strokeStyle = 'rgba(4,6,12,0.52)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-14, -162); ctx.quadraticCurveTo(-54, -132, -62, -84);
      ctx.moveTo(4, -162); ctx.quadraticCurveTo(26, -130, 32, -84);
      ctx.stroke();

      // Folded ribbed cuff
      ctx.save();
      ctx.rotate(-0.10);
      const cuffG = ctx.createLinearGradient(-90, -96, 82, -68);
      cuffG.addColorStop(0, '#0c121e');
      cuffG.addColorStop(0.60, cuffCol);
      cuffG.addColorStop(1, shadeHex(cuffCol, 16));
      ctx.fillStyle = cuffG;
      ctx.beginPath();
      ctx.roundRect(-88, -104, 168, 34, 12);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = 'rgba(4,6,12,0.58)';
      ctx.lineWidth = 2.2;
      for (let rx = -74; rx <= 68; rx += 14) {
        ctx.beginPath();
        ctx.moveTo(rx, -102);
        ctx.lineTo(rx - 1.5, -72);
        ctx.stroke();
      }
      ctx.restore();

      // Warm rim catchlight
      ctx.strokeStyle = rimCol;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(14, -160);
      ctx.bezierCurveTo(56, -148, 76, -118, 76, -78);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawProtagonistHead(ctx, opts) {
    const o = opts || {};
    const view = o.view || 'three_quarter'; // 'front' | 'three_quarter' | 'profile' | 'look_up'
    const t = o.t || 0;
    const rimHex = o.rimColor || 'rgba(251,146,60,0.75)';
    const rimLightSkin = o.rimLightSkin || '#d59d78';
    const midSkin = o.midSkin || '#9b7662';
    const darkSkin = o.darkSkin || '#2a2226';
    const catchlight = o.catchlight || '#fed7aa';
    const lookX = o.lookX || 0;
    const lookY = o.lookY || 0;
    const blinkCycle = (t * 0.28 + 0.35) % 1.0;
    const blinkAmt = blinkCycle > 0.95 ? Math.sin(((blinkCycle - 0.95) / 0.05) * Math.PI) : 0;

    ctx.save();

    if (view === 'front') {
      // ---- FRONT CLOSE-UP HEAD (for behind_boxes_dark) ----
      // Ears
      for (const side of [-1, 1]) {
        ctx.fillStyle = side > 0 ? midSkin : '#161b26';
        ctx.strokeStyle = '#05070e';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(side * 116, -24, 18, 38, side * 0.1, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.strokeStyle = 'rgba(5,7,14,0.65)';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(side * 114, -24, 9, side < 0 ? -0.9 : Math.PI - 0.9, side < 0 ? 0.9 : Math.PI + 0.9);
        ctx.stroke();
      }

      // Sculpted angular adult skull & jaw (chiaroscuro split: cool shadow left, warm sodium rim right)
      const headG = ctx.createLinearGradient(-122, -135, 134, 85);
      headG.addColorStop(0, '#0a0e17');
      headG.addColorStop(0.38, darkSkin);
      headG.addColorStop(0.74, midSkin);
      headG.addColorStop(1, rimLightSkin);
      ctx.fillStyle = headG;
      ctx.strokeStyle = '#05070e';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, -196);
      ctx.bezierCurveTo(106, -196, 122, -122, 114, -46);
      ctx.bezierCurveTo(116, -16, 108, 12, 96, 36);   // angular cheekbone
      ctx.bezierCurveTo(84, 82, 54, 118, 0, 134);     // structured adult jaw & chin
      ctx.bezierCurveTo(-54, 118, -84, 82, -96, 36);
      ctx.bezierCurveTo(-108, 12, -116, -16, -114, -46);
      ctx.bezierCurveTo(-122, -122, -106, -196, 0, -196);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Cheekbone plane highlight & gaunt shadow hollow + graphic crosshatching
      ctx.fillStyle = 'rgba(254,215,170,0.22)';
      ctx.beginPath();
      ctx.ellipse(72, 2, 26, 16, -0.25, 0, Math.PI * 2);
      ctx.fill();
      drawInkHatch(ctx, -96, -10, 16, 14, 6, 4, 8, 0.48, 2.0);
      drawInkHatch(ctx, -84, 48, 14, 14, 4, 5, 7, 0.42, 1.8);

      // Subtle forehead tension creases + glabella frown lines
      ctx.strokeStyle = 'rgba(6,8,16,0.52)';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-54, -84); ctx.quadraticCurveTo(0, -92, 54, -84);
      ctx.moveTo(-42, -72); ctx.quadraticCurveTo(0, -78, 42, -72);
      ctx.moveTo(-10, -64); ctx.lineTo(-8, -42);
      ctx.moveTo(10, -64); ctx.lineTo(8, -42);
      ctx.stroke();

      // Detailed Sleepless Terrified Eyes
      for (const [side, ex, lit] of [[-1, -48, false], [1, 48, true]]) {
        const ey = -34;
        const ew = 31;
        const eh = Math.max(2.5, 16.5 * (1 - blinkAmt * 0.9));

        // Tired 2:47 a.m. orbital shadow & soft under-eye crease (realistic, NOT monstrous)
        const orbG = ctx.createRadialGradient(ex, ey + 4, 6, ex, ey + 6, 44);
        orbG.addColorStop(0, 'rgba(6,8,16,0.72)');
        orbG.addColorStop(0.65, 'rgba(20,16,28,0.42)');
        orbG.addColorStop(1, 'rgba(20,16,28,0)');
        ctx.fillStyle = orbG;
        ctx.beginPath(); ctx.ellipse(ex, ey + 6, 42, 28, side * -0.06, 0, Math.PI * 2); ctx.fill();

        // Lower tired lid fold crease
        ctx.strokeStyle = 'rgba(8,10,18,0.62)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(ex, ey + 2, 26, 0.28, Math.PI - 0.28);
        ctx.stroke();

        // Eyeball clipped
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(ex, ey, ew, eh, side * 0.03, 0, Math.PI * 2);
        ctx.fillStyle = lit ? '#ebe6dc' : '#808896';
        ctx.fill();
        ctx.clip();

        // Hazel-slate iris + dark limbal ring + contracted fearful pupil
        const px = ex + 6 + lookX;
        const py = ey + lookY;
        ctx.fillStyle = lit ? '#4f5d66' : '#2a3340';
        ctx.beginPath(); ctx.arc(px, py, 12, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(8,12,20,0.85)'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#05070c';
        ctx.beginPath(); ctx.arc(px, py, 6.2, 0, Math.PI * 2); ctx.fill();
        // Crisp warm catchlight
        ctx.fillStyle = lit ? catchlight : 'rgba(226,232,240,0.58)';
        ctx.beginPath(); ctx.arc(px - 3.5, py - 3.5, 3.2, 0, Math.PI * 2); ctx.fill();

        // Upper eyelid cast shadow over top of sclera
        const lidG = ctx.createLinearGradient(0, ey - eh, 0, ey + 2);
        lidG.addColorStop(0, 'rgba(4,6,12,0.72)');
        lidG.addColorStop(1, 'rgba(4,6,12,0)');
        ctx.fillStyle = lidG;
        ctx.fillRect(ex - ew - 4, ey - eh - 4, (ew + 4) * 2, eh + 6);
        ctx.restore();

        // Crisp upper & lower eyelid ink contour
        ctx.strokeStyle = '#05070e';
        ctx.lineWidth = 4.2;
        ctx.beginPath(); ctx.ellipse(ex, ey, ew, eh, side * 0.03, 0, Math.PI * 2); ctx.stroke();
        // Upper eyelid crease line
        ctx.strokeStyle = 'rgba(5,7,14,0.68)';
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(ex, ey + 4, ew * 0.94, Math.PI * 1.14, Math.PI * 1.86); ctx.stroke();

        // Anxious knitted human eyebrows (raised inner corners!)
        ctx.strokeStyle = '#0a0d14';
        ctx.lineWidth = 7.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(ex - side * 28, ey - 28);
        ctx.quadraticCurveTo(ex + side * 2, ey - 33, ex + side * 32, ey - 18);
        ctx.stroke();
      }

      // Sculpted realistic nose bridge + side cast shadow + nostrils
      ctx.fillStyle = 'rgba(6,8,16,0.44)';
      ctx.beginPath();
      ctx.moveTo(-4, -36); ctx.lineTo(-18, 22); ctx.lineTo(-4, 28); ctx.lineTo(2, -32);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#05070e';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(6, -34); ctx.lineTo(10, 18);
      ctx.quadraticCurveTo(18, 28, 24, 22);
      ctx.moveTo(-18, 24); ctx.quadraticCurveTo(0, 32, 18, 24);
      ctx.stroke();
      // Subtle nose bridge rim highlight
      ctx.strokeStyle = 'rgba(254,215,170,0.42)';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(8, -26); ctx.lineTo(12, 12); ctx.stroke();

      // Warm rim edge along right cheek & temple
      ctx.strokeStyle = rimHex;
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.moveTo(112, -88);
      ctx.bezierCurveTo(118, -32, 112, 18, 92, 54);
      ctx.stroke();

      // Ribbed Knit Beanie + Hair Wisps
      drawRibbedBeanie(ctx, { view: 'front', rimColor: rimHex });

    } else if (view === 'profile' || view === 'look_up') {
      // ---- PROFILE / LOOK-UP HEAD (for box_shadow_tense & sensor_look_up) ----
      // Longer anatomical neck descending cleanly INSIDE the parka hood collar (ZERO gap!)
      const neckG = ctx.createLinearGradient(-72, -10, 38, 125);
      neckG.addColorStop(0, '#1f191e');
      neckG.addColorStop(0.62, darkSkin);
      neckG.addColorStop(1, midSkin);
      ctx.fillStyle = neckG;
      ctx.strokeStyle = '#05070e';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(-66, 138); ctx.lineTo(-76, -18); ctx.lineTo(24, -10); ctx.lineTo(36, 142);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Tendon highlight & neck shadow hatch
      ctx.strokeStyle = 'rgba(255,215,195,0.22)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-22, -2); ctx.lineTo(10, 96); ctx.stroke();
      drawInkHatch(ctx, -64, 24, 16, 10, 4, 2, 12, 0.50, 2.2);

      // Sculpted realistic adult side-profile head facing right (rich warm chiaroscuro!)
      const faceG = ctx.createLinearGradient(-102, -172, 116, 44);
      faceG.addColorStop(0, '#231d24');
      faceG.addColorStop(0.36, darkSkin);
      faceG.addColorStop(0.70, midSkin);
      faceG.addColorStop(1, rimLightSkin);
      ctx.fillStyle = faceG;
      ctx.strokeStyle = '#05070e';
      ctx.lineWidth = 4.8;
      ctx.beginPath();
      ctx.moveTo(-58, 48);
      ctx.bezierCurveTo(-96, 18, -108, -46, -102, -106);
      ctx.bezierCurveTo(-98, -182, -16, -214, 58, -164); // forehead
      ctx.bezierCurveTo(72, -142, 78, -118, 76, -102);   // brow ridge
      ctx.lineTo(72, -92);                                // bridge dip
      ctx.bezierCurveTo(92, -74, 106, -54, 104, -44);    // natural curved nose tip
      ctx.quadraticCurveTo(96, -34, 80, -34);             // under nose
      ctx.lineTo(88, -20);                                // upper lip
      ctx.lineTo(76, -12);                                // parted mouth
      ctx.lineTo(84, -2);                                 // lower lip
      ctx.quadraticCurveTo(78, 8, 82, 22);                // chin curve
      ctx.bezierCurveTo(74, 42, 46, 52, 14, 52);          // crisp angular jawline
      ctx.lineTo(-58, 48);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Detailed side ear tucked naturally below temple + sideburn hair lock
      ctx.fillStyle = '#141112';
      ctx.beginPath();
      ctx.moveTo(-58, -106); ctx.lineTo(-32, -104); ctx.lineTo(-38, -56); ctx.lineTo(-58, -64);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = midSkin;
      ctx.beginPath();
      ctx.ellipse(-46, -42, 16, 26, -0.14, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(5,7,14,0.72)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(-45, -42, 9, -1.2, 1.3);
      ctx.stroke();

      // Cheekbone contour, jaw shadow & crosshatch + subtle stubble along jaw
      ctx.fillStyle = 'rgba(8,10,18,0.34)';
      ctx.beginPath();
      ctx.moveTo(-26, -16); ctx.quadraticCurveTo(22, 6, 46, 44);
      ctx.lineTo(-18, 48); ctx.closePath(); ctx.fill();
      drawInkHatch(ctx, -30, 8, 12, 14, 5, 9, 4, 0.42, 1.8);

      // Subtle jaw stubble dots
      ctx.fillStyle = 'rgba(8,10,18,0.42)';
      for (let s = 0; s < 14; s++) {
        const sx = 8 + deterministicHash(s * 13 + 3) * 66;
        const sy = 4 + deterministicHash(s * 17 + 9) * 34;
        ctx.fillRect(sx, sy, 2.2, 2.2);
      }

      // Nostril wing & subtle lip crease
      ctx.strokeStyle = '#080b12';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(82, -40, 5.5, 0.2, Math.PI * 0.95);
      ctx.moveTo(64, -12); ctx.lineTo(78, -12);
      ctx.stroke();

      // Tense wide-awake side-profile eye with tired lower lid & expressive brow
      const ex = 56, ey = -80;
      ctx.fillStyle = 'rgba(8,10,18,0.52)';
      ctx.beginPath(); ctx.ellipse(ex - 4, ey + 4, 24, 16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(ex - 16, ey);
      ctx.quadraticCurveTo(ex + 2, ey - 12 * (1 - blinkAmt * 0.85), ex + 16, ey - 2);
      ctx.quadraticCurveTo(ex + 2, ey + 10 * (1 - blinkAmt * 0.85), ex - 16, ey);
      ctx.closePath();
      ctx.fillStyle = '#e8e4da';
      ctx.fill();
      ctx.clip();
      ctx.fillStyle = '#475569';
      ctx.beginPath(); ctx.arc(ex + 8 + lookX * 0.5, ey - 1 + lookY * 0.5, 7.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#04060a';
      ctx.beginPath(); ctx.arc(ex + 10 + lookX * 0.5, ey - 1 + lookY * 0.5, 4.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = catchlight;
      ctx.beginPath(); ctx.arc(ex + 11 + lookX * 0.5, ey - 3 + lookY * 0.5, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = '#05070e'; ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.moveTo(ex - 16, ey);
      ctx.quadraticCurveTo(ex + 2, ey - 12 * (1 - blinkAmt * 0.85), ex + 16, ey - 2);
      ctx.stroke();
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(ex, ey + 3, 17, 0.25, Math.PI - 0.35); ctx.stroke();

      // Furrowed anxious brow
      ctx.strokeStyle = '#070a12'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ex - 20, ey - 16);
      ctx.quadraticCurveTo(ex + 2, ey - 22, ex + 20, ey - 13);
      ctx.stroke();

      // Sharp directional rim light tracing forehead, brow, nose & chin
      ctx.strokeStyle = rimHex;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(58, -162); ctx.lineTo(76, -102);
      ctx.bezierCurveTo(92, -74, 106, -54, 104, -44);
      ctx.moveTo(88, -20); ctx.lineTo(84, -2); ctx.lineTo(82, 22);
      ctx.stroke();

      // Ribbed Knit Beanie + Hair Wisps
      drawRibbedBeanie(ctx, { view: 'profile', rimColor: rimHex });

    } else {
      // ---- THREE-QUARTER HEAD (for wide_crouch & wall_split_blueprint, facing right) ----
      // Neck
      ctx.fillStyle = '#251f22';
      ctx.strokeStyle = '#05070e';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-36, 52); ctx.lineTo(-34, 14); ctx.lineTo(24, 18); ctx.lineTo(20, 56);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Back Ear with inner fold
      ctx.fillStyle = darkSkin;
      ctx.beginPath();
      ctx.ellipse(-66, -18, 14, 24, -0.14, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(5,7,14,0.7)'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(-65, -18, 7, -1.1, 1.2); ctx.stroke();

      // Angular adult 3/4 skull & jaw
      const faceG = ctx.createLinearGradient(-74, -84, 72, 46);
      faceG.addColorStop(0, '#101521');
      faceG.addColorStop(0.42, darkSkin);
      faceG.addColorStop(0.74, midSkin);
      faceG.addColorStop(1, rimLightSkin);
      ctx.fillStyle = faceG;
      ctx.strokeStyle = '#05070e';
      ctx.lineWidth = 4.4;
      ctx.beginPath();
      ctx.moveTo(-66, -68);
      ctx.bezierCurveTo(-56, -124, 34, -128, 62, -74);
      ctx.bezierCurveTo(72, -46, 70, -14, 62, 16);
      ctx.lineTo(48, 48);    // angular jaw corner
      ctx.lineTo(14, 60);    // structured chin
      ctx.lineTo(-36, 44);   // shadowed left jaw
      ctx.lineTo(-64, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Cheek shadow hollow + ink crosshatch
      ctx.fillStyle = 'rgba(6,8,16,0.34)';
      ctx.beginPath();
      ctx.ellipse(-28, 12, 22, 28, -0.24, 0, Math.PI * 2);
      ctx.fill();
      drawInkHatch(ctx, -46, -4, 11, 12, 4, 6, 6, 0.45, 1.8);

      // Subtle jaw stubble
      ctx.fillStyle = 'rgba(8,10,18,0.38)';
      for (let s = 0; s < 10; s++) {
        const sx = -14 + deterministicHash(s * 11 + 5) * 58;
        const sy = 22 + deterministicHash(s * 19 + 2) * 26;
        ctx.fillRect(sx, sy, 2.2, 2.2);
      }

      // Detailed 3/4 Fearful Eyes (left nearer-center eye + right edge eye)
      for (const [ex, ew, eh] of [[8, 15, 8.2], [46, 12.5, 7.6]]) {
        const ey = -22;
        const ch = Math.max(2, eh * (1 - blinkAmt * 0.9));
        // Tired orbital shadow
        ctx.fillStyle = 'rgba(6,8,16,0.50)';
        ctx.beginPath(); ctx.ellipse(ex, ey + 3, ew + 7, eh + 6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.save();
        ctx.beginPath(); ctx.ellipse(ex, ey, ew, ch, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#e8e4da'; ctx.fill(); ctx.clip();
        ctx.fillStyle = '#475569';
        ctx.beginPath(); ctx.arc(ex + 4 + lookX, ey + lookY, 5.4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#04060a';
        ctx.beginPath(); ctx.arc(ex + 5 + lookX, ey + lookY, 3.0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = catchlight;
        ctx.beginPath(); ctx.arc(ex + 3.5 + lookX, ey - 1.5 + lookY, 1.7, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        ctx.strokeStyle = '#05070e'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(ex, ey, ew, ch, 0, 0, Math.PI * 2); ctx.stroke();
        // Lower lid bag crease
        ctx.strokeStyle = 'rgba(6,8,16,0.58)'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(ex, ey + 2, ew * 0.92, 0.25, Math.PI - 0.25); ctx.stroke();
      }
      // Worried knitted eyebrows
      ctx.strokeStyle = '#070a12'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-9, -36); ctx.quadraticCurveTo(8, -42, 24, -34);
      ctx.moveTo(32, -34); ctx.quadraticCurveTo(46, -40, 60, -34);
      ctx.stroke();

      // Sculpted 3/4 Nose Bridge + shadow + nostril
      ctx.fillStyle = 'rgba(6,8,16,0.38)';
      ctx.beginPath();
      ctx.moveTo(26, -24); ctx.lineTo(18, 10); ctx.lineTo(34, 14); ctx.lineTo(36, -18);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#05070e'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(32, -24); ctx.lineTo(42, 8); ctx.quadraticCurveTo(36, 15, 24, 12);
      ctx.stroke();

      // Tense slightly parted human mouth
      ctx.strokeStyle = '#120c0c'; ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(14, 30); ctx.quadraticCurveTo(30, 27, 44, 31);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(235,190,165,0.28)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(18, 35); ctx.quadraticCurveTo(29, 38, 39, 35); ctx.stroke();

      // Warm rim edge along right brow & cheek
      ctx.strokeStyle = rimHex; ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(60, -72); ctx.bezierCurveTo(72, -40, 70, -10, 60, 22);
      ctx.stroke();

      // Ribbed Knit Beanie + Hair Wisps
      drawRibbedBeanie(ctx, { view: 'three_quarter', rimColor: rimHex });
    }

    ctx.restore();
  }

  function drawArticulatedHand(ctx, opts) {
    const o = opts || {};
    const pose = o.pose || 'over_mouth'; // 'over_mouth' | 'pull_pocket' | 'grip_knee'
    const rimCol = o.rimColor || 'rgba(251,146,60,0.65)';

    ctx.save();
    if (pose === 'over_mouth') {
      // Organically curved 5-fingered hand angled diagonally across mouth & cheek (ZERO stacked rectangular bars!)
      const palmG = ctx.createLinearGradient(-115, 45, 78, 125);
      palmG.addColorStop(0, '#3a2922');
      palmG.addColorStop(0.55, '#8c6652');
      palmG.addColorStop(1, '#d79a70');

      ctx.strokeStyle = '#05070e';
      ctx.lineWidth = 4.2;
      ctx.lineJoin = 'round';

      // Sculpted wrist & outer heel of palm rising cleanly from sleeve
      ctx.fillStyle = palmG;
      ctx.beginPath();
      ctx.moveTo(-116, 122);
      ctx.bezierCurveTo(-98, 72, -56, 46, -16, 42);
      ctx.lineTo(14, 124);
      ctx.bezierCurveTo(-32, 144, -76, 152, -104, 148);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Clearly articulated thumb wrapping naturally beneath chin/jawline
      const thumbG = ctx.createLinearGradient(-72, 110, 32, 146);
      thumbG.addColorStop(0, '#4d362c');
      thumbG.addColorStop(0.65, '#8f6753');
      thumbG.addColorStop(1, '#c88c64');
      ctx.fillStyle = thumbG;
      ctx.beginPath();
      ctx.moveTo(-74, 126);
      ctx.bezierCurveTo(-40, 152, 6, 158, 36, 142);
      ctx.quadraticCurveTo(46, 130, 26, 120);
      ctx.bezierCurveTo(-4, 118, -36, 116, -62, 110);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // 4 organically curved, diagonally angled tapered fingers wrapping around right cheek!
      const fingers = [
        { x0: -26, y0: 46, x1: 68, y1: 30, w: 19, tilt: -0.14, lit: 1.0 },
        { x0: -24, y0: 66, x1: 80, y1: 52, w: 20, tilt: -0.11, lit: 0.96 },
        { x0: -20, y0: 87, x1: 72, y1: 76, w: 19, tilt: -0.08, lit: 0.88 },
        { x0: -16, y0: 106, x1: 54, y1: 100, w: 17, tilt: -0.05, lit: 0.78 }
      ];
      for (const f of fingers) {
        const mx = (f.x0 + f.x1) * 0.52;
        const my = (f.y0 + f.y1) * 0.5 - 7;
        const fg = ctx.createLinearGradient(f.x0, f.y0, f.x1, f.y1);
        fg.addColorStop(0, '#5a4034');
        fg.addColorStop(0.58, f.lit > 0.9 ? '#a67a62' : '#8d6753');
        fg.addColorStop(1, f.lit > 0.9 ? '#e0a276' : '#c28760');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.moveTo(f.x0, f.y0);
        ctx.quadraticCurveTo(mx, my, f.x1, f.y1);
        ctx.quadraticCurveTo(f.x1 + 12, f.y1 + f.w * 0.45, f.x1 - 2, f.y1 + f.w);
        ctx.quadraticCurveTo(mx, my + f.w + 2, f.x0 - 2, f.y0 + f.w);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Knuckle fold creases & subtle fingernail rim highlight
        ctx.strokeStyle = 'rgba(12,8,6,0.42)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(mx - 6, my + 4); ctx.lineTo(mx - 8, my + f.w - 3);
        ctx.moveTo(mx + 22, my + 2); ctx.lineTo(mx + 20, my + f.w - 4);
        ctx.stroke();

        ctx.fillStyle = 'rgba(254,215,170,0.34)';
        ctx.beginPath();
        ctx.ellipse(f.x1 - 7, f.y1 + f.w * 0.48, 7, 4.5, f.tilt, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4.2;
      }

      // Warm rim edge across outer finger tips
      ctx.strokeStyle = rimCol;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(72, 34); ctx.quadraticCurveTo(88, 62, 72, 96);
      ctx.stroke();
    } else if (pose === 'pull_pocket') {
      // Natural angled 3/4 hand with sculpted palm, articulated thumb & tapered curled fingers hooking pocket lip
      const handG = ctx.createLinearGradient(615, 575, 845, 780);
      handG.addColorStop(0, '#d8a07c');
      handG.addColorStop(0.55, '#9b715a');
      handG.addColorStop(1, '#4c362c');
      ctx.strokeStyle = '#05070e';
      ctx.lineWidth = 4.4;
      ctx.lineJoin = 'round';

      // Sculpted wrist & back of hand tapering naturally from sleeve cuff
      ctx.fillStyle = handG;
      ctx.beginPath();
      ctx.moveTo(824, 672);
      ctx.bezierCurveTo(792, 628, 756, 616, 718, 622);
      ctx.lineTo(706, 744);
      ctx.bezierCurveTo(748, 774, 784, 782, 808, 764);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Subtle dorsal tendons & knuckle highlights
      ctx.strokeStyle = 'rgba(254,215,170,0.24)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(796, 688); ctx.lineTo(732, 650);
      ctx.moveTo(796, 708); ctx.lineTo(726, 686);
      ctx.moveTo(792, 728); ctx.lineTo(726, 720);
      ctx.stroke();

      // Articulated opposing thumb hooking over the upper pocket welt!
      ctx.fillStyle = handG;
      ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4.4;
      ctx.beginPath();
      ctx.moveTo(754, 634);
      ctx.bezierCurveTo(722, 580, 678, 566, 646, 580);
      ctx.quadraticCurveTo(630, 598, 654, 624);
      ctx.bezierCurveTo(682, 644, 712, 648, 738, 654);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(254,226,200,0.44)';
      ctx.beginPath(); ctx.ellipse(654, 592, 9, 5.5, -0.45, 0, Math.PI * 2); ctx.fill();

      // 4 organically staggered curled fingers hooking around the outer pocket flap!
      const fSpecs = [
        { y: 632, xTip: 622, h: 25, arc: -6 },
        { y: 660, xTip: 614, h: 26, arc: -4 },
        { y: 689, xTip: 626, h: 25, arc: -2 },
        { y: 718, xTip: 648, h: 23, arc: 0 }
      ];
      for (const fs of fSpecs) {
        ctx.fillStyle = handG;
        ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4.3;
        ctx.beginPath();
        ctx.moveTo(724, fs.y);
        ctx.quadraticCurveTo(674, fs.y + fs.arc, fs.xTip + 8, fs.y + 4);
        ctx.quadraticCurveTo(fs.xTip - 8, fs.y + fs.h * 0.5, fs.xTip + 12, fs.y + fs.h);
        ctx.quadraticCurveTo(676, fs.y + fs.h + 2, 722, fs.y + fs.h - 2);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Middle phalange crease & fingertip highlight
        ctx.strokeStyle = 'rgba(10,7,5,0.48)'; ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(678, fs.y + 4); ctx.lineTo(676, fs.y + fs.h - 4);
        ctx.stroke();
      }
    } else {
      // 'grip_knee' (for wide_crouch)
      ctx.fillStyle = '#b4876e';
      ctx.strokeStyle = '#05070e';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.roundRect(-4, -14, 24, 28, 7);
      ctx.fill(); ctx.stroke();
      // 3 visible gripping fingers wrapping knee
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = i === 0 ? '#c4967b' : '#a87d65';
        ctx.beginPath();
        ctx.roundRect(12, -12 + i * 9, 18, 8.5, 4);
        ctx.fill(); ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawProtagonistTorsoBust(ctx, opts) {
    // Clean, Anatomically Proportioned Medium Close-Up Parka Bust (natural adult shoulders, arm descending cleanly off-frame — ZERO cape or bloated belly!)
    const o = opts || {};
    const rimCol = o.rimColor || 'rgba(248,113,113,0.72)';
    const jacketDark = o.jacketDark || '#0b101b';
    const jacketMid = o.jacketMid || '#1b2638';
    const jacketLit = o.jacketLit || '#33303a';
    const bottomY = o.bottomY || 1150;

    ctx.save();
    // 1. Clean Tapered Adult Parka Chest & Upper Back (realistic human proportions, NO bulging dome or bell cape!)
    const coatG = ctx.createLinearGradient(-220, 68, 175, 480);
    coatG.addColorStop(0, jacketDark);
    coatG.addColorStop(0.56, jacketMid);
    coatG.addColorStop(1, jacketLit);
    ctx.fillStyle = coatG;
    ctx.strokeStyle = '#04060b';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-210, bottomY);
    ctx.bezierCurveTo(-228, 360, -220, 172, -124, 78);   // realistic hunched back shoulder line
    ctx.quadraticCurveTo(-22, 56, 74, 86);               // collar top
    ctx.bezierCurveTo(138, 132, 162, 232, 146, 370);     // natural chest taper (NO belly bulge!)
    ctx.lineTo(134, bottomY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Contoured front storm-flap zipper track & zipped chest pocket
    ctx.strokeStyle = 'rgba(4,6,12,0.72)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(86, 102); ctx.quadraticCurveTo(132, 224, 118, bottomY);
    ctx.moveTo(22, 212); ctx.lineTo(94, 218); // slanted chest pocket welt
    ctx.stroke();
    ctx.strokeStyle = 'rgba(148,163,184,0.34)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 6]);
    ctx.beginPath(); ctx.moveTo(92, 112); ctx.quadraticCurveTo(138, 224, 124, Math.min(bottomY, 640)); ctx.stroke();
    ctx.setLineDash([]);

    // 2. Natural Full-Scale Adult Upper Arm & Forearm Sleeve descending cleanly off lower-left edge!
    const armG = ctx.createLinearGradient(-235, 130, -10, 560);
    armG.addColorStop(0, '#0a0f1a');
    armG.addColorStop(0.58, shadeHex(jacketMid, 6));
    armG.addColorStop(1, shadeHex(jacketMid, -4));
    ctx.fillStyle = armG;
    ctx.strokeStyle = '#04060b';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-114, 124);
    ctx.bezierCurveTo(-188, 142, -224, 265, -214, 440);
    ctx.lineTo(-195, bottomY);
    ctx.lineTo(-18, bottomY);
    ctx.bezierCurveTo(-30, 410, -28, 278, -46, 152);
    ctx.quadraticCurveTo(-72, 126, -114, 124);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sleeve fabric tension creases & subtle graphic ink crosshatching
    ctx.strokeStyle = 'rgba(4,6,12,0.72)';
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(-186, 280); ctx.quadraticCurveTo(-124, 304, -52, 286);
    ctx.moveTo(-182, 365); ctx.quadraticCurveTo(-118, 390, -44, 372);
    ctx.moveTo(-168, 468); ctx.quadraticCurveTo(-108, 488, -38, 472);
    ctx.stroke();
    drawInkHatch(ctx, -192, 200, 18, 14, 5, 4, 18, 0.42, 2.2);

    // 3. Bunched heavy hood collar wrapping snugly OVER the lower neck (ZERO floating neck seam!)
    const hoodG = ctx.createLinearGradient(-136, 26, 114, 128);
    hoodG.addColorStop(0, '#0e1420');
    hoodG.addColorStop(0.62, '#223047');
    hoodG.addColorStop(1, jacketLit);
    ctx.fillStyle = hoodG;
    ctx.strokeStyle = '#04060b';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(-132, 86);
    ctx.bezierCurveTo(-148, 30, -72, 18, 18, 34);
    ctx.bezierCurveTo(90, 46, 118, 76, 98, 114);
    ctx.bezierCurveTo(54, 136, -72, 138, -132, 86);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.strokeStyle = 'rgba(4,6,12,0.68)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-92, 84); ctx.quadraticCurveTo(-18, 108, 68, 92);
    ctx.stroke();

    // Hanging hoodie drawstrings + metallic aglets
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 3.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(58, 112); ctx.quadraticCurveTo(72, 168, 66, 224);
    ctx.moveTo(86, 106); ctx.quadraticCurveTo(104, 158, 98, 206);
    ctx.stroke();
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(62, 222, 8, 14);
    ctx.fillRect(94, 204, 8, 14);

    // 4. Crisp practical rim highlight tracing hood & front chest contour
    ctx.strokeStyle = rimCol;
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(32, 36);
    ctx.bezierCurveTo(96, 52, 118, 84, 102, 114);
    ctx.moveTo(96, 104);
    ctx.bezierCurveTo(148, 156, 162, 245, 146, 370);
    ctx.stroke();
    ctx.restore();
  }

  function drawProtagonistCrouch(ctx, opts) {
    // High-detail 3/4 squatting/crouched adult protagonist (preserves the exact grounded squatting pose!)
    // Origin (0, 0) is center of floor contact point under trainers. Faces RIGHT by default (pass facing:-1 to face LEFT).
    const o = opts || {};
    const scale = o.scale ?? 1.0;
    const facing = o.facing === -1 ? -1 : 1;
    const t = o.t || 0;
    const rimCol = o.rimColor || 'rgba(251,146,60,0.68)';
    const jacketHex = o.jacketColor || '#1f2b3d';
    const handToMouth = !!o.handToMouth;
    const breath = Math.sin(t * 4.0) * 2.2;

    ctx.save();
    ctx.scale(facing * scale, scale);

    // 1. Tight Grounded Concrete AO Contact Shadow
    ctx.fillStyle = 'rgba(2,4,8,0.90)';
    ctx.beginPath();
    ctx.ellipse(8, 5, 116, 20, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. Detailed Lace-Up Trainers (stitched toe cap, heel counter, 3 lace bars, rubber midsole)
    for (const [fx, fw, back] of [[-54, 64, true], [32, 70, false]]) {
      ctx.save();
      const upperCol = back ? '#141c28' : '#1e293b';
      ctx.fillStyle = upperCol;
      ctx.strokeStyle = '#05070e';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(fx - 22, 0);
      ctx.lineTo(fx - 18, -24);
      ctx.quadraticCurveTo(fx + 4, -30, fx + fw - 20, -14);
      ctx.quadraticCurveTo(fx + fw - 8, -10, fx + fw - 10, 0);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Heel counter panel + stitched toe box
      ctx.fillStyle = '#0e141f';
      ctx.beginPath(); ctx.roundRect(fx - 20, -20, 18, 18, 4); ctx.fill();
      ctx.strokeStyle = 'rgba(203,213,225,0.65)';
      ctx.lineWidth = 2.2;
      // 3 crisp trainer laces
      for (let li = 0; li < 3; li++) {
        const lx = fx + 2 + li * 8;
        const ly = -21 + li * 3;
        ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + 7, ly + 4); ctx.stroke();
      }
      // Textured slate-white rubber midsole + dark tread base
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(fx - 22, -6, fw + 12, 7);
      ctx.strokeStyle = '#05070e'; ctx.lineWidth = 2.5;
      ctx.strokeRect(fx - 22, -6, fw + 12, 7);
      ctx.fillStyle = '#090d14';
      ctx.fillRect(fx - 22, 0, fw + 12, 3);
      ctx.restore();
    }

    // 3. Articulated Crouched Dark Denim Jeans (back leg + tucked front leg with knee creases & ankle cuff)
    ctx.save();
    ctx.translate(0, breath * 0.45);
    ctx.strokeStyle = '#05070e';
    ctx.lineWidth = 4;

    // Back leg crouched low
    ctx.fillStyle = '#121926';
    ctx.beginPath();
    ctx.moveTo(-66, -14);
    ctx.lineTo(-28, -132);
    ctx.lineTo(28, -108);
    ctx.lineTo(-22, -8);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Front leg tucked tightly up with distinct thigh & shin volume
    const jeanG = ctx.createLinearGradient(-44, -142, 74, -10);
    jeanG.addColorStop(0, '#162030');
    jeanG.addColorStop(0.62, '#223047');
    jeanG.addColorStop(1, '#121a28');
    ctx.fillStyle = jeanG;
    ctx.beginPath();
    ctx.moveTo(-46, -54);
    ctx.bezierCurveTo(10, -148, 68, -146, 78, -104); // bent knee cap
    ctx.lineTo(66, -12);                              // front shin
    ctx.lineTo(22, -12);                              // ankle cuff
    ctx.lineTo(28, -76);                              // back of calf
    ctx.lineTo(-32, -32);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Denim stretch crease lines at knee & ankle cuff seam
    ctx.strokeStyle = 'rgba(5,7,14,0.68)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(28, -76); ctx.lineTo(48, -94);
    ctx.moveTo(24, -64); ctx.lineTo(44, -76);
    ctx.moveTo(22, -22); ctx.lineTo(66, -22); // rolled cuff
    ctx.stroke();
    drawInkHatch(ctx, -18, -56, 12, 10, 4, 4, 8, 0.45, 1.8);

    // 4. Layered Heavy Charcoal Parka / Zip-Hoodie Torso (keeping exact hunched silhouette + real detail!)
    ctx.translate(0, breath * 0.55);
    const coatG = ctx.createLinearGradient(-102, -234, 78, -56);
    coatG.addColorStop(0, shadeHex(jacketHex, -18));
    coatG.addColorStop(0.56, jacketHex);
    coatG.addColorStop(1, shadeHex(jacketHex, 14));
    ctx.fillStyle = coatG;
    ctx.strokeStyle = '#05070e';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(-88, -32);
    ctx.bezierCurveTo(-116, -112, -88, -186, -48, -214);
    ctx.quadraticCurveTo(-8, -232, 42, -206);
    ctx.bezierCurveTo(68, -168, 62, -104, 46, -68);
    ctx.lineTo(-44, -34);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Parka back creases, shoulder seam, side pocket welt & ink crosshatch
    ctx.strokeStyle = 'rgba(4,6,12,0.65)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-64, -184); ctx.quadraticCurveTo(-32, -158, -16, -112);
    ctx.moveTo(-88, -118); ctx.quadraticCurveTo(-56, -108, -34, -92);
    ctx.moveTo(-68, -78); ctx.quadraticCurveTo(-36, -68, -8, -60);
    ctx.stroke();
    drawInkHatch(ctx, -96, -142, 14, 12, 5, 3, 12, 0.42, 1.8);

    // Bunched heavy hood resting behind neck + hanging drawstring
    ctx.fillStyle = shadeHex(jacketHex, 6);
    ctx.strokeStyle = '#05070e';
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(-76, -196);
    ctx.bezierCurveTo(-92, -228, -46, -242, -2, -222);
    ctx.quadraticCurveTo(18, -208, 6, -192);
    ctx.quadraticCurveTo(-36, -184, -76, -196);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Drawstring cord hanging down chest
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(32, -194); ctx.quadraticCurveTo(44, -168, 40, -142); ctx.stroke();

    // Warm sodium-orange rim highlight tracing hood, hunched back & knee cap
    ctx.strokeStyle = rimCol;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(-74, -208); ctx.quadraticCurveTo(-24, -234, 42, -202);
    ctx.moveTo(54, -124); ctx.quadraticCurveTo(78, -122, 76, -98);
    ctx.stroke();

    // 5. Articulated Arm (either hugging/bracing front knee OR raising cuff to mouth!)
    if (handToMouth) {
      ctx.fillStyle = shadeHex(jacketHex, 8);
      ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-44, -178);
      ctx.quadraticCurveTo(-18, -146, 38, -214);
      ctx.lineTo(54, -196);
      ctx.quadraticCurveTo(-8, -110, -68, -152);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Ribbed sleeve cuff & hand over mouth
      ctx.fillStyle = '#0f1624';
      ctx.fillRect(28, -214, 18, 12);
      ctx.fillStyle = '#b98b72';
      ctx.beginPath(); ctx.roundRect(38, -224, 20, 18, 6); ctx.fill(); ctx.stroke();
    } else {
      ctx.fillStyle = shadeHex(jacketHex, 6);
      ctx.strokeStyle = '#05070e'; ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-46, -176);
      ctx.quadraticCurveTo(-50, -112, 48, -104);
      ctx.lineTo(52, -74);
      ctx.quadraticCurveTo(-72, -74, -78, -146);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Elbow fold crease & ribbed cuff
      ctx.strokeStyle = 'rgba(4,6,12,0.62)'; ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-58, -122); ctx.lineTo(-34, -112);
      ctx.moveTo(-52, -104); ctx.lineTo(-28, -98);
      ctx.stroke();
      ctx.fillStyle = '#0e1522';
      ctx.fillRect(36, -104, 14, 30);
      ctx.strokeRect(36, -104, 14, 30);
      // Articulated hand gripping knee!
      ctx.save();
      ctx.translate(48, -90);
      drawArticulatedHand(ctx, { pose: 'grip_knee', rimColor: rimCol });
      ctx.restore();
    }

    // 6. High-Detail Adult 3/4 Head (scaled cleanly to realistic adult head-to-body ratio!)
    ctx.save();
    ctx.translate(16, -252);
    ctx.rotate(0.05);
    ctx.scale(0.56, 0.56);
    drawProtagonistHead(ctx, {
      view: 'three_quarter',
      t,
      rimColor: rimCol,
      rimLightSkin: o.rimLightSkin || '#d59d78',
      midSkin: o.midSkin || '#9b7662',
      darkSkin: o.darkSkin || '#2a2226',
      catchlight: o.catchlight || '#fed7aa'
    });
    ctx.restore();

    ctx.restore(); // end breath
    ctx.restore(); // end facing/scale
  }

  function getStalkerLook() {
    return global.__HORROR_STALKER_LOOK__ === 'uncanny' ? 'uncanny' : 'classic';
  }

  global.HorrorCharacters = {
    drawCharacterRig,
    drawUncannyUnhumanHead,
    getStalkerLook,
    drawRibbedBeanie,
    drawProtagonistHead,
    drawArticulatedHand,
    drawProtagonistTorsoBust,
    drawProtagonistCrouch,
    drawInkHatch,
    shadeHex,
    deterministicHash
  };
})(window);
