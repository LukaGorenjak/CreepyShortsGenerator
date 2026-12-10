// ============================================================================
// FLAT 4B HORROR STUDIO — 2D Flat-Vector Horror Scene Library (All 29 Enums)
// ============================================================================
(function (global) {
  'use strict';

  const W = 1080;
  const H = 1920;

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function lerp(a, b, p) { return a + (b - a) * p; }
  function easeOutCubic(p) { return 1 - Math.pow(1 - clamp(p, 0, 1), 3); }
  function easeInOutQuad(p) {
    const x = clamp(p, 0, 1);
    return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
  }

  function flickerFactor(t, enabled) {
    if (!enabled) return 1.0;
    const wave = Math.sin(t * 23) * Math.sin(t * 7.3) * Math.cos(t * 41);
    return wave > 0.62 ? 0.42 : (wave > 0.48 ? 0.78 : 1.0);
  }

  function drawDustMotes(ctx, t, count, falling) {
    ctx.save();
    for (let i = 0; i < count; i++) {
      const seed = i * 97.31;
      const x = ((Math.sin(seed) * 43758.54 % 1 + 1) % 1) * W + Math.sin(t * 1.1 + i) * 28;
      let y;
      if (falling) {
        y = (((Math.cos(seed) * 29311.17 % 1 + 1) % 1) * H + t * (95 + (i % 5) * 28)) % H;
      } else {
        y = ((Math.cos(seed) * 29311.17 % 1 + 1) % 1) * H + Math.cos(t * 0.7 + i) * 18;
      }
      const r = 1.8 + (i % 4) * 1.2;
      ctx.fillStyle = falling ? 'rgba(226,232,240,0.45)' : 'rgba(226,232,240,0.22)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawDoorWoodBackdrop(ctx, bgHex) {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, bgHex || '#090d18');
    grad.addColorStop(0.55, '#111827');
    grad.addColorStop(1, '#070a12');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
  }

  // ---- SCENE 1: tape_measure_slot (Clips 1, 4, 5) ----
  function drawTapeMeasureSlot(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const flick = flickerFactor(t, props.flickerLight);

    if (props.chalkBoundary) {
      // Overhead / high-angle floor view: bare feet trapped inside rectangular doormat surrounded by yellow chalk marks!
      ctx.fillStyle = '#0b101d';
      ctx.fillRect(0, 0, W, H);

      // Floor tiles grid
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 5;
      for (let gx = 0; gx <= W; gx += 180) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
      }
      for (let gy = 0; gy <= H; gy += 180) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
      }

      // Eerie yellow surveyor chalk boundaries & crosshairs drawn outside mat
      ctx.save();
      ctx.strokeStyle = `rgba(250,204,21,${0.72 * flick})`;
      ctx.lineWidth = 6;
      ctx.setLineDash([22, 14]);
      ctx.strokeRect(140, 620, 800, 560);
      ctx.setLineDash([]);

      // Corner surveyor brackets
      ctx.lineWidth = 9;
      const corners = [[115, 595, 1, 1], [965, 595, -1, 1], [115, 1205, 1, -1], [965, 1205, -1, -1]];
      for (const [cx, cy, dx, dy] of corners) {
        ctx.beginPath();
        ctx.moveTo(cx + dx * 65, cy);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx, cy + dy * 65);
        ctx.stroke();
      }

      // Chalk labels on surrounding tiles
      ctx.fillStyle = `rgba(250,204,21,${0.62 * flick})`;
      ctx.font = 'bold 34px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('SECTOR 4B — RECLAIMED', 540, 555);
      ctx.fillText('DO NOT CROSS LINE', 540, 1275);
      ctx.restore();

      // Textured coir doormat
      ctx.fillStyle = '#5c4028';
      ctx.strokeStyle = '#291c11';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.roundRect(195, 675, 690, 450, 14);
      ctx.fill();
      ctx.stroke();

      // Inner mat border & fiber lines
      ctx.strokeStyle = '#3b2718';
      ctx.lineWidth = 5;
      ctx.strokeRect(222, 702, 636, 396);
      ctx.fillStyle = 'rgba(20,12,6,0.22)';
      for (let i = 0; i < 160; i++) {
        const fx = 225 + ((i * 83) % 630);
        const fy = 708 + ((i * 47) % 382);
        ctx.fillRect(fx, fy, 12, 3);
      }

      // Yellow steel tape still resting right up to the mat edge from top
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#090d18';
      ctx.lineWidth = 4;
      ctx.fillRect(512, 0, 56, 745);
      ctx.strokeRect(512, 0, 56, 745);
      ctx.fillStyle = '#090d18';
      for (let ty = 30; ty < 730; ty += 26) {
        ctx.fillRect(512, ty, ty % 52 === 0 ? 28 : 16, 4);
      }

      // Two sculpted bare feet standing tightly on the doormat (slight nervous tremor)
      const shift = Math.sin(t * 9) * 1.8;
      global.HorrorProps.drawBareFoot(ctx, 425 - shift, 935, 1.05, false, true);
      global.HorrorProps.drawBareFoot(ctx, 655 + shift, 935, 1.05, true, true);
      return;
    }

    // ---- LOW-ANGLE LETTERBOX + EXTENDING BRASS TAPE MEASURE ----
    drawDoorWoodBackdrop(ctx, clip.look?.bgHex);

    // Rich wood-grained dark flat door face (upper 60%)
    global.HorrorProps.fillWoodRect(ctx, 85, 0, W - 170, 1080, '#1b2436', '#0f1625', true);

    // Beveled recessed door panels
    for (const [py, ph] of [[80, 460], [760, 260]]) {
      ctx.fillStyle = 'rgba(6,9,18,0.48)';
      ctx.fillRect(150, py, W - 300, ph);
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(150, py + ph); ctx.lineTo(W - 150, py + ph); ctx.lineTo(W - 150, py);
      ctx.stroke();
      ctx.strokeStyle = '#060911';
      ctx.lineWidth = 6;
      ctx.strokeRect(150, py, W - 300, ph);
    }

    // Door frame side trims + baseboard molding
    global.HorrorProps.fillWoodRect(ctx, 0, 0, 85, 1090, '#121928', '#080c15', true);
    global.HorrorProps.fillWoodRect(ctx, W - 85, 0, 85, 1090, '#121928', '#080c15', true);

    // Cold hallway light bleeding under the door gap
    const underLight = ctx.createLinearGradient(0, 1068, 0, 1420);
    underLight.addColorStop(0, `rgba(250,204,21,${0.48 * flick})`);
    underLight.addColorStop(0.2, `rgba(186,230,253,${0.22 * flick})`);
    underLight.addColorStop(1, 'rgba(9,13,24,0)');
    ctx.fillStyle = underLight;
    ctx.beginPath();
    ctx.moveTo(85, 1080);
    ctx.lineTo(W - 85, 1080);
    ctx.lineTo(W, 1920);
    ctx.lineTo(0, 1920);
    ctx.closePath();
    ctx.fill();

    // Perspective dark floorboards
    ctx.fillStyle = '#0d121f';
    ctx.fillRect(0, 1080, W, H - 1080);
    ctx.fillStyle = underLight;
    ctx.fillRect(0, 1080, W, 520);

    ctx.strokeStyle = 'rgba(2,6,23,0.85)';
    ctx.lineWidth = 5;
    for (let i = -4; i <= 4; i++) {
      ctx.beginPath();
      ctx.moveTo(540 + i * 115, 1080);
      ctx.lineTo(540 + i * 310, H);
      ctx.stroke();
    }

    // Bright threshold light crack directly under door
    ctx.fillStyle = `rgba(254,240,138,${0.85 * flick})`;
    ctx.fillRect(85, 1075, W - 170, 9);

    // ---- BRUSHED BRASS LETTERBOX ASSEMBLY WITH SLOTTED SCREWS ----
    const slotY = 632;
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.beginPath(); ctx.roundRect(285, slotY - 36, 530, 112, 14); ctx.fill();
    ctx.fillStyle = global.HorrorProps.fillBrassMetal(ctx, 275, slotY - 46, 530, 108);
    ctx.strokeStyle = '#060911';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(275, slotY - 46, 530, 108, 12);
    ctx.fill();
    ctx.stroke();

    // Inner beveled frame & slotted brass screws
    ctx.strokeStyle = 'rgba(66,32,6,0.65)';
    ctx.lineWidth = 4;
    ctx.strokeRect(292, slotY - 34, 496, 84);
    global.HorrorProps.drawScrewHead(ctx, 306, slotY + 8, 11, 0.35);
    global.HorrorProps.drawScrewHead(ctx, 774, slotY + 8, 11, -0.5);

    // Glowing interior mail slot opening
    ctx.fillStyle = `rgba(254,249,195,${0.92 * flick})`;
    ctx.fillRect(335, slotY - 12, 410, 44);
    ctx.strokeStyle = '#060911';
    ctx.lineWidth = 4;
    ctx.strokeRect(335, slotY - 12, 410, 44);

    // Pushed-up inner brass flap with underside shadow
    ctx.fillStyle = global.HorrorProps.fillBrassMetal(ctx, 335, slotY - 58, 410, 48);
    ctx.strokeStyle = '#060911';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(335, slotY - 12);
    ctx.lineTo(745, slotY - 12);
    ctx.lineTo(725, slotY - 58);
    ctx.lineTo(355, slotY - 58);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Light shaft pouring down from open letterbox
    const slotBeam = ctx.createLinearGradient(0, slotY, 0, 1650);
    slotBeam.addColorStop(0, `rgba(250,204,21,${0.34 * flick})`);
    slotBeam.addColorStop(1, 'rgba(250,204,21,0)');
    ctx.fillStyle = slotBeam;
    ctx.beginPath();
    ctx.moveTo(335, slotY + 32);
    ctx.lineTo(745, slotY + 32);
    ctx.lineTo(930, 1680);
    ctx.lineTo(150, 1680);
    ctx.closePath();
    ctx.fill();

    // Textured coir doormat + sculpted bare feet & striped pajama cuffs at bottom!
    ctx.fillStyle = '#47311e';
    ctx.strokeStyle = '#060911';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.roundRect(175, 1525, 730, 345, 14);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#2d1e12';
    ctx.lineWidth = 4;
    ctx.strokeRect(198, 1546, 684, 304);
    global.HorrorProps.drawBareFoot(ctx, 415, 1745, 1.15, false, false);
    global.HorrorProps.drawBareFoot(ctx, 665, 1745, 1.15, true, false);

    // ---- EXTENDING / WHIPPING YELLOW BRASS TAPE MEASURE BLADE ----
    let extStart = 0.08, extEnd = 0.92;
    if (Array.isArray(props.tapeExtension)) {
      extStart = props.tapeExtension[0];
      extEnd = props.tapeExtension[1];
    } else if (typeof props.tapeExtension === 'number') {
      extStart = extEnd = props.tapeExtension;
    }
    const isRetracting = extEnd < extStart;
    const ext = isRetracting
      ? lerp(extStart, extEnd, Math.min(1, Math.pow(p * 1.9, 2)))
      : lerp(extStart, extEnd, easeOutCubic(p));

    if (ext > 0.01) {
      const tipY = lerp(slotY + 38, 1605, ext);
      const halfTop = 26;
      const halfBot = lerp(28, 66, ext);

      // Blade drop shadow
      ctx.fillStyle = 'rgba(0,0,0,0.58)';
      ctx.beginPath();
      ctx.moveTo(540 - halfTop + 14, slotY + 28);
      ctx.lineTo(540 + halfTop + 14, slotY + 28);
      ctx.lineTo(540 + halfBot + 22, tipY + 12);
      ctx.lineTo(540 - halfBot + 22, tipY + 12);
      ctx.closePath();
      ctx.fill();

      // Main yellow curved steel tape body
      const tapeGrad = ctx.createLinearGradient(540 - halfBot, 0, 540 + halfBot, 0);
      tapeGrad.addColorStop(0, '#ca8a04');
      tapeGrad.addColorStop(0.28, '#facc15');
      tapeGrad.addColorStop(0.5, '#fef08a');
      tapeGrad.addColorStop(0.75, '#eab308');
      tapeGrad.addColorStop(1, '#a16207');
      ctx.fillStyle = tapeGrad;
      ctx.strokeStyle = '#090d18';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(540 - halfTop, slotY + 18);
      ctx.lineTo(540 + halfTop, slotY + 18);
      ctx.lineTo(540 + halfBot, tipY);
      ctx.lineTo(540 - halfBot, tipY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Graduated inch tick marks & numbers along blade
      ctx.fillStyle = '#090d18';
      ctx.font = '900 22px monospace';
      ctx.textAlign = 'center';
      const steps = 18;
      for (let i = 1; i < steps; i++) {
        const frac = i / steps;
        if (frac > ext) break;
        const y = lerp(slotY + 28, 1600, frac);
        const hw = lerp(halfTop, halfBot, frac);
        const major = i % 3 === 0;
        ctx.fillRect(540 - hw + 2, y, major ? hw * 0.72 : hw * 0.4, major ? 5 : 3);
        if (major && frac > 0.25) {
          ctx.fillText(String(i * 4) + '"', 540 + hw * 0.34, y + 7);
        }
      }

      // Riveted silver L-hook at tip
      ctx.fillStyle = '#cbd5e1';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(540 - halfBot - 4, tipY - 14, halfBot * 2 + 8, 22, 4);
      ctx.fill();
      ctx.stroke();

      // Speed streaks during fast retraction (Clip 5 Beat 1)
      if (isRetracting && p < 0.6) {
        ctx.strokeStyle = 'rgba(254,240,138,0.85)';
        ctx.lineWidth = 5;
        for (let s = -2; s <= 2; s++) {
          ctx.beginPath();
          ctx.moveTo(540 + s * 22, tipY + 15);
          ctx.lineTo(540 + s * 36, Math.min(1650, tipY + 260));
          ctx.stroke();
        }
      }
    }
  }

  // ---- SCENE 2: peephole_pov & SCENE 3: killer_peephole ----
  function drawPeepholeScene(ctx, beat, clip, p, t, closeInspector) {
    const props = beat.sceneProps || {};
    const flick = flickerFactor(t, props.flickerLight);
    const cx = 540, cy = 805, R = closeInspector ? 405 : 395;

    // Dark door surrounding the peephole
    ctx.fillStyle = '#070a12';
    ctx.fillRect(0, 0, W, H);

    // Subtle brushed door wood grain
    ctx.strokeStyle = 'rgba(30,41,59,0.22)';
    ctx.lineWidth = 4;
    for (let x = 40; x < W; x += 64) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }

    // Clip inside convex circular peephole glass
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.clip();

    // Cold flickering apartment corridor perspective behind glass
    const hallGrad = ctx.createRadialGradient(cx, cy - 160, 40, cx, cy, R);
    hallGrad.addColorStop(0, `rgba(186,230,253,${0.42 * flick})`);
    hallGrad.addColorStop(0.55, `rgba(30,41,59,${0.92 * flick})`);
    hallGrad.addColorStop(1, '#090d18');
    ctx.fillStyle = hallGrad;
    ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

    // Curved fisheye hallway perspective lines
    ctx.strokeStyle = 'rgba(15,23,42,0.75)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(cx - R, cy - 280);
    ctx.quadraticCurveTo(cx - 120, cy - 120, cx - 90, cy + 40);
    ctx.moveTo(cx + R, cy - 280);
    ctx.quadraticCurveTo(cx + 120, cy - 120, cx + 90, cy + 40);
    ctx.moveTo(cx - R, cy + 320);
    ctx.quadraticCurveTo(cx - 130, cy + 120, cx - 90, cy + 40);
    ctx.moveTo(cx + R, cy + 320);
    ctx.quadraticCurveTo(cx + 130, cy + 120, cx + 90, cy + 40);
    ctx.stroke();

    // Overhead fluorescent ceiling bar
    ctx.fillStyle = `rgba(224,242,254,${0.88 * flick})`;
    ctx.fillRect(cx - 130, cy - 350, 260, 22);

    // Draw Inspector inside peephole (or reverse flat interior / pupil calipers for Ep 4 & Ep 7!)
    if (props.reverseFlatInterior) {
      // Bright full-size Flat 4B interior viewed from inside the wall box!
      const flatGrad = ctx.createRadialGradient(cx, cy - 80, 40, cx, cy, R);
      flatGrad.addColorStop(0, '#fef08a');
      flatGrad.addColorStop(0.55, '#334155');
      flatGrad.addColorStop(1, '#0f172a');
      ctx.fillStyle = flatGrad;
      ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

      if (props.terrifiedEyesClose) {
        // Pair of wide terrified eyes pressing straight against the glass from inside!
        for (const sx of [-95, 95]) {
          ctx.fillStyle = '#f8fafc';
          ctx.strokeStyle = '#090d18';
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.ellipse(cx + sx, cy, 68, 48, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#090d18';
          ctx.beginPath();
          ctx.arc(cx + sx, cy, 18, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (props.pajamaTenant) {
        // Bare-footed pajama silhouette walking drowsily toward the front door!
        const s = 0.75 + easeOutCubic(p) * 0.25;
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.roundRect(cx - 72 * s, cy - 10, 144 * s, 260 * s, 24);
        ctx.fill();
        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath();
        ctx.arc(cx, cy - 72 * s, 58 * s, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (props.giantEyeWink) {
      // Giant bloodshot ceiling eye staring straight down and winking!
      const wink = p > 0.55 ? Math.sin(clamp((p - 0.55) / 0.35, 0, 1) * Math.PI) : 0;
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.ellipse(cx, cy, 240, Math.max(10, 170 * (1 - wink * 0.9)), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#090d18';
      ctx.beginPath();
      ctx.arc(cx, cy, 64 * (1 - wink * 0.8), 0, Math.PI * 2);
      ctx.fill();
    } else {
      const charObj = (clip.characters || []).find(c => (beat.cast || []).includes(c.id))
        || (clip.characters || []).find(c => c.role === 'antagonist');

      if (charObj) {
        if (closeInspector) {
          global.HorrorCharacters.drawCharacterRig(ctx, charObj, {
            x: cx,
            y: cy - 10 - easeOutCubic(p) * 12,
            scale: 1.08 + easeOutCubic(p) * 0.05,
            t
          });
        } else {
          ctx.save();
          ctx.globalAlpha = 0.85;
          global.HorrorCharacters.drawCharacterRig(ctx, charObj, {
            x: cx,
            y: cy + 125 - easeOutCubic(p) * 45,
            scale: 0.72 + easeOutCubic(p) * 0.24,
            t
          });
          ctx.restore();
        }
      }
    }

    // Optical crimson laser pupil-measuring calipers (Ep 4 Flashback!)
    if (props.pupilCalipers) {
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, cy, 130, 0, Math.PI * 2);
      ctx.moveTo(cx - 210, cy); ctx.lineTo(cx + 210, cy);
      ctx.moveTo(cx, cy - 210); ctx.lineTo(cx, cy + 210);
      ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 26px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('PUPIL WIDTH: 6.4 MM — LOCKED', cx, cy + 195);
    }

    // Fisheye optical edge darkening + curved glass reflection
    const lensVig = ctx.createRadialGradient(cx, cy, R * 0.52, cx, cy, R);
    lensVig.addColorStop(0, 'rgba(0,0,0,0)');
    lensVig.addColorStop(0.82, 'rgba(5,8,18,0.48)');
    lensVig.addColorStop(1, 'rgba(2,4,10,0.94)');
    ctx.fillStyle = lensVig;
    ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(cx, cy, R - 28, Math.PI * 1.12, Math.PI * 1.46);
    ctx.stroke();
    ctx.restore();

    // Heavy concentric brass peephole barrel ring
    const brassGrad = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
    brassGrad.addColorStop(0, '#eab308');
    brassGrad.addColorStop(0.5, '#713f12');
    brassGrad.addColorStop(1, '#ca8a04');
    ctx.strokeStyle = brassGrad;
    ctx.lineWidth = 34;
    ctx.beginPath();
    ctx.arc(cx, cy, R + 16, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#090d18';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(cx, cy, R + 33, 0, Math.PI * 2);
    ctx.stroke();
  }

  // ---- SCENE 4: killer_grin (Macro face + breath condensation) ----
  function drawKillerGrin(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const cx = 540, cy = 920, R = 480;

    ctx.fillStyle = '#050810';
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

    const charObj = (clip.characters || []).find(c => (beat.cast || []).includes(c.id))
      || (clip.characters || []).find(c => c.role === 'antagonist');
    if (charObj) {
      global.HorrorCharacters.drawCharacterRig(ctx, charObj, {
        x: cx,
        y: cy + 165,
        scale: 2.55 + easeOutCubic(p) * 0.22,
        t,
        macroFace: true,
        expressionOverride: props.expressionOverride || charObj.appearance?.expression
      });
    }

    // Warm expanding breath condensation fog on the inside of the lens!
    if (props.condensation) {
      const fogPulse = 0.24 + 0.26 * Math.sin(p * Math.PI * 2.2) + p * 0.18;
      const fogR = 160 + p * 170;
      const fog = ctx.createRadialGradient(cx, cy + 120, 20, cx, cy + 120, fogR);
      fog.addColorStop(0, `rgba(226,232,240,${clamp(fogPulse, 0, 0.58)})`);
      fog.addColorStop(0.65, `rgba(148,163,184,${clamp(fogPulse * 0.45, 0, 0.3)})`);
      fog.addColorStop(1, 'rgba(148,163,184,0)');
      ctx.fillStyle = fog;
      ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    }

    const vig = ctx.createRadialGradient(cx, cy, R * 0.45, cx, cy, R);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(2,4,10,0.92)');
    ctx.fillStyle = vig;
    ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    ctx.restore();

    ctx.strokeStyle = '#713f12';
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.arc(cx, cy, R + 10, 0, Math.PI * 2);
    ctx.stroke();
  }

  // ---- SCENE 5: door_chain (Rattling brass slide chain + falling plaster dust) ----
  function drawDoorChain(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const flick = flickerFactor(t, props.flickerLight);

    // Deep pitch interior left + bright narrow gap + dark wooden door right
    ctx.fillStyle = '#090d18';
    ctx.fillRect(0, 0, W, H);

    // Door jamb (left)
    ctx.fillStyle = '#182032';
    ctx.fillRect(0, 0, 315, H);
    ctx.fillStyle = '#0d1320';
    ctx.fillRect(285, 0, 30, H);

    // Cold bright vertical hallway gap (or bedroom striped wallpaper + warm trainers for Ep 2!)
    const gapW = props.openDoors ? 210 : 58;
    const gapGrad = ctx.createLinearGradient(315, 0, 315 + gapW, 0);
    gapGrad.addColorStop(0, props.blueStrobe ? (Math.sin(t * 24) > 0 ? '#38bdf8' : '#ef4444') : `rgba(224,242,254,${0.85 * flick})`);
    gapGrad.addColorStop(1, `rgba(250,204,21,${0.35 * flick})`);
    ctx.fillStyle = gapGrad;
    ctx.fillRect(315, 0, gapW, H);

    if (props.stripedWallpaper) {
      // Unmistakable striped bedroom wallpaper + bolted brass coat rack outside your flat!
      ctx.fillStyle = 'rgba(30,58,95,0.42)';
      for (let sx = 325; sx < 315 + gapW; sx += 26) ctx.fillRect(sx, 0, 12, H);
      // Wooden coat hook rack bolted to hallway wall
      ctx.fillStyle = '#78350f';
      ctx.fillRect(320, 620, gapW - 10, 44);
      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(385, 654, 14, 0, Math.PI); ctx.stroke();
    }
    if (props.warmTrainers) {
      // Pale fingers dangling TWO detailed laced trainers by their shoelaces through the chain crack!
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(415, 790); ctx.lineTo(395, 925);
      ctx.moveTo(425, 790); ctx.lineTo(445, 1020);
      ctx.stroke();
      // Pale hand gripping laces at top
      ctx.fillStyle = '#8b959e';
      ctx.strokeStyle = '#060911';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect(378, 748, 86, 52, 16); ctx.fill(); ctx.stroke();
      // Detailed laced trainers!
      global.HorrorProps.drawTrainerShoe(ctx, 405, 955, 0.88, false, 0.14);
      global.HorrorProps.drawTrainerShoe(ctx, 435, 1065, 0.88, true, -0.18);
    }
    if (props.lowBatterySkip) {
      ctx.fillStyle = '#090d18';
      ctx.fillRect(260, 745, 560, 74);
      ctx.fillStyle = '#ef4444';
      ctx.font = '900 34px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('[BEEP] LOW BATTERY', 540, 795);
    }

    // Wooden front door face (right)
    const doorX = 315 + gapW;
    ctx.fillStyle = '#141b2b';
    ctx.fillRect(doorX, 0, W - doorX, H);
    ctx.strokeStyle = '#090d18';
    ctx.lineWidth = 8;
    ctx.strokeRect(doorX + 55, 340, 520, 480);
    ctx.strokeRect(doorX + 55, 1020, 520, 580);

    // Heavy brass chain lock assembly across gap
    const cy = 910;
    const rattle = Math.sin(t * 48) * (1 - p * 0.5) * 7;

    // Jamb plate (left)
    ctx.fillStyle = '#b45309';
    ctx.strokeStyle = '#090d18';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(145, cy - 75, 115, 150, 12);
    ctx.fill();
    ctx.stroke();

    // Door slide track (right)
    ctx.beginPath();
    ctx.roundRect(doorX + 45, cy - 54, 340, 108, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#090d18';
    ctx.beginPath();
    ctx.roundRect(doorX + 75, cy - 16, 275, 32, 16);
    ctx.fill();

    // Individual metallic chain links stretched taut across the bright gap
    const linkCount = 7;
    for (let i = 0; i < linkCount; i++) {
      const f = i / (linkCount - 1);
      const lx = lerp(225, doorX + 125, f);
      const ly = cy + Math.sin(f * Math.PI) * (18 + rattle);
      ctx.strokeStyle = i % 2 === 0 ? '#facc15' : '#eab308';
      ctx.lineWidth = 11;
      ctx.beginPath();
      ctx.ellipse(lx, ly, 26, 15, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#090d18';
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    if (props.dust) drawDustMotes(ctx, t, 55, true);
  }

  // ---- SCENE 6: ceiling_drop (Lowering plaster ceiling + low bulb + height marks) ----
  function drawCeilingDrop(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const flick = flickerFactor(t, props.flickerLight);

    drawDoorWoodBackdrop(ctx, clip.look?.bgHex);

    // Narrow hallway walls
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#1a2234';
    ctx.fillRect(120, 0, W - 240, H);

    // Wooden doorframe on the right edge (wide enough for crisp height marks inside safe margin!)
    const frameX = W - 295;
    ctx.fillStyle = '#291d16';
    ctx.fillRect(frameX, 0, W - frameX, H);
    ctx.strokeStyle = '#090d18';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(frameX, 0);
    ctx.lineTo(frameX, H);
    ctx.stroke();

    // Heavy descending plaster ceiling slab + optional side-wall vise squeeze (Ep 5 & Ep 6)!
    const dropY = props.extremeCrush
      ? lerp(820, 995, easeOutCubic(p))
      : (props.heightMarks ? lerp(730, 905, easeOutCubic(p)) : lerp(560, 740, easeOutCubic(p)));

    if (props.wallsSqueeze) {
      const sq = lerp(70, props.extremeCrush ? 265 : 175, easeOutCubic(p));
      ctx.fillStyle = '#090d18';
      ctx.fillRect(0, 0, sq, H);
      ctx.fillRect(W - sq, 0, sq, H);
    }

    // Bare tungsten bulb hanging on dark cord right above viewer's head
    const swing = Math.sin(t * 2.4) * 18;
    const cordLen = props.bulbLow ? 275 : 210;
    const bulbX = 510 + swing;
    const bulbY = dropY + cordLen;

    // Warm eerie downward cone of light from bare bulb
    const cone = ctx.createRadialGradient(bulbX, bulbY, 18, bulbX, bulbY + 260, 560);
    cone.addColorStop(0, `rgba(254,240,138,${0.65 * flick})`);
    cone.addColorStop(0.35, `rgba(234,179,8,${0.22 * flick})`);
    cone.addColorStop(1, 'rgba(9,13,24,0)');
    ctx.fillStyle = cone;
    ctx.fillRect(0, dropY, W, H - dropY);

    // Detailed viewer silhouette with textured tousled hair & sweatshirt collar right beneath hot bulb!
    ctx.fillStyle = '#0a0f1c';
    ctx.strokeStyle = '#05070e';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(510, 1465, 295, 215, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(215, 1465, 590, 480);
    // Hoodie collar seam
    ctx.strokeStyle = 'rgba(148,163,184,0.22)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(510, 1300, 118, 0.25, Math.PI - 0.25);
    ctx.stroke();
    // Sculpted neck + head crown grazing the bulb!
    const headY = props.bulbLow ? 1165 : 1220;
    ctx.fillStyle = '#0c111e';
    ctx.fillRect(465, headY + 95, 90, 115);
    ctx.beginPath();
    ctx.ellipse(510, headY, 118, 136, 0, 0, Math.PI * 2);
    ctx.fill();
    // Ears
    ctx.beginPath();
    ctx.ellipse(390, headY + 12, 16, 28, -0.1, 0, Math.PI * 2);
    ctx.ellipse(630, headY + 12, 16, 28, 0.1, 0, Math.PI * 2);
    ctx.fill();
    // Warm golden rim-lit hair tufts grazing the glass bulb
    ctx.strokeStyle = `rgba(254,240,138,${0.82 * flick})`;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(510, headY, 120, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    for (let h = -3; h <= 3; h++) {
      ctx.beginPath();
      ctx.moveTo(510 + h * 26, headY - 116 + Math.abs(h) * 6);
      ctx.lineTo(510 + h * 30 + 6, headY - 134 + Math.abs(h) * 8);
      ctx.stroke();
    }

    // Braided cord + realistic Edison tungsten filament light bulb!
    ctx.strokeStyle = '#090d18';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(510, dropY - 10);
    ctx.quadraticCurveTo(510 + swing * 0.4, dropY + cordLen * 0.5, bulbX, bulbY - 58);
    ctx.stroke();
    global.HorrorProps.drawEdisonBulb(ctx, bulbX, bulbY, 1.08, flick);

    // Massive dark cracked plaster ceiling with exposed timber joist splintering down!
    ctx.fillStyle = '#0c111d';
    ctx.fillRect(0, 0, W, dropY);
    // Exposed wooden joist peeking through cracked plaster edge
    global.HorrorProps.fillWoodRect(ctx, 180, dropY - 46, 360, 26, '#451a03', '#270e02', false);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, dropY - 26, W, 26);
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, dropY);
    ctx.lineTo(W, dropY);
    ctx.stroke();

    // Hairline structural stress cracks in plaster
    ctx.strokeStyle = 'rgba(2,6,23,0.9)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(220, dropY - 140);
    ctx.lineTo(270, dropY - 82);
    ctx.lineTo(255, dropY - 35);
    ctx.lineTo(310, dropY);
    ctx.moveTo(740, dropY - 110);
    ctx.lineTo(710, dropY - 48);
    ctx.lineTo(760, dropY);
    ctx.stroke();

    // High-contrast doorframe height ruler overlay (8 FT / 7 FT / 6 FT) kept cleanly visible with right margin
    if (props.heightMarks) {
      ctx.save();
      const marks = [
        { label: '8 FT', y: 500, col: '#cbd5e1', bg: 'rgba(15,23,42,0.86)' },
        { label: '7 FT', y: 705, col: '#f8fafc', bg: 'rgba(15,23,42,0.90)' },
        { label: '6 FT', y: 910, col: '#ef4444', bg: 'rgba(127,29,29,0.75)' }
      ];
      // Vertical ruler spine on doorframe
      ctx.strokeStyle = 'rgba(226,232,240,0.45)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(frameX + 8, 460);
      ctx.lineTo(frameX + 8, 960);
      ctx.stroke();

      for (const m of marks) {
        ctx.strokeStyle = m.col;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(frameX + 8, m.y);
        ctx.lineTo(frameX + 54, m.y);
        ctx.stroke();

        ctx.fillStyle = m.bg;
        ctx.strokeStyle = m.col;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(frameX + 62, m.y - 26, 126, 52, 8);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = m.col;
        ctx.font = '900 32px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(m.label, frameX + 125, m.y + 11);
      }

      // Glowing crimson marker tracking the live descending ceiling edge!
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.moveTo(frameX + 2, dropY);
      ctx.lineTo(frameX - 42, dropY - 22);
      ctx.lineTo(frameX - 42, dropY + 22);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    if (props.dust) drawDustMotes(ctx, t, 70, true);
  }

  // ---- SCENE 7: hallway_dark (Knocking ripples OR Missing Hinges close-up) ----
  function drawHallwayDark(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const flick = flickerFactor(t, props.flickerLight);

    if (props.missingHinges) {
      // Dramatic close-up of inside door edge: EMPTY unscrewed brass hinge recesses!
      ctx.fillStyle = '#0b101b';
      ctx.fillRect(0, 0, W, H);

      // Wall left + door jamb center + door right
      ctx.fillStyle = '#141c2c';
      ctx.fillRect(0, 0, 420, H);
      ctx.fillStyle = '#1e273a';
      ctx.fillRect(420, 0, 120, H);
      ctx.fillStyle = '#111827';
      ctx.fillRect(540, 0, W - 540, H);

      // Vertical door seam
      ctx.fillStyle = '#020617';
      ctx.fillRect(534, 0, 12, H);

      // Three chiselled empty hinge mortise cutouts with empty dark screw holes!
      for (const hy of [540, 960, 1380]) {
        ctx.fillStyle = '#090d18';
        ctx.strokeStyle = '#ca8a04';
        ctx.lineWidth = 4;
        ctx.fillRect(458, hy - 78, 76, 156);
        ctx.strokeRect(458, hy - 78, 76, 156);
        // Empty black screw holes
        ctx.fillStyle = '#020617';
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 3;
        for (const sy of [hy - 46, hy, hy + 46]) {
          ctx.beginPath();
          ctx.arc(496, sy, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        // Dashed red callout ring around middle missing hinge
        if (hy === 960) {
          ctx.strokeStyle = 'rgba(239,68,68,0.85)';
          ctx.lineWidth = 5;
          ctx.setLineDash([14, 10]);
          ctx.beginPath();
          ctx.arc(496, hy, 128 + Math.sin(t * 7) * 5, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      }

      // Backwards mounted light switch plate on left wall
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#090d18';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.roundRect(145, 870, 118, 175, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(190, 922, 28, 70);
      if (props.dust) drawDustMotes(ctx, t, 35, true);
      return;
    }

    // ---- ONE-POINT PERSPECTIVE FLAT CORRIDOR FACING LOCKED DOOR ----
    ctx.fillStyle = '#090d18';
    ctx.fillRect(0, 0, W, H);

    // Perspective side walls
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(310, 440); ctx.lineTo(310, 1420); ctx.lineTo(0, H);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(W, 0); ctx.lineTo(770, 440); ctx.lineTo(770, 1420); ctx.lineTo(W, H);
    ctx.closePath(); ctx.fill();

    // Perspective floor
    ctx.fillStyle = '#0d1322';
    ctx.beginPath();
    ctx.moveTo(310, 1420); ctx.lineTo(770, 1420); ctx.lineTo(W, H); ctx.lineTo(0, H);
    ctx.closePath(); ctx.fill();

    // Detailed wood-grained Locked Front Door at end of hallway!
    global.HorrorProps.drawDetailedDoor(ctx, 345, 515, 390, 905, {
      baseCol: '#1f293d',
      darkCol: '#111827',
      peephole: !props.slidingPeephole,
      plaque: props.allDoors4B ? '4B' : ''
    });

    // Sliding melting brass peephole (Ep 5)
    if (props.slidingPeephole) {
      const peepY = lerp(725, 1185, easeOutCubic(p));
      ctx.fillStyle = 'rgba(202,138,4,0.45)';
      ctx.fillRect(533, 725, 14, peepY - 725);
      ctx.fillStyle = global.HorrorProps.fillBrassMetal(ctx, 520, peepY - 20, 40, 40);
      ctx.strokeStyle = '#060911';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(540, peepY, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    if (props.allDoors4B) {
      // Side perspective doors along left and right corridor walls, ALL numbered 4B!
      for (const [side, x0, x1] of [[-1, 55, 245], [1, 835, 1025]]) {
        ctx.fillStyle = '#192234';
        ctx.strokeStyle = '#060911';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(x0, side < 0 ? 410 : 540);
        ctx.lineTo(x1, side < 0 ? 540 : 410);
        ctx.lineTo(x1, side < 0 ? 1420 : 1560);
        ctx.lineTo(x0, side < 0 ? 1560 : 1420);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Brass 4B plaque on side door
        const px = (x0 + x1) / 2;
        ctx.fillStyle = '#ca8a04';
        ctx.fillRect(px - 34, 710, 68, 42);
        ctx.strokeRect(px - 34, 710, 68, 42);
        ctx.fillStyle = '#090d18';
        ctx.font = '900 28px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('4B', px, 741);
      }
    }
    if (props.landlineDial) {
      // Realistic vintage beige UK wall telephone with sculpted handset, coiled cord & 12-button keypad!
      global.HorrorProps.drawVintageLandline(ctx, 540, 825, 1.15, !!props.lineOpen, t);
    }
    // Bright light crack under front door
    ctx.fillStyle = `rgba(254,240,138,${0.8 * flick})`;
    ctx.fillRect(345, 1414, 390, 9);

    // Expanding acoustic knock ripples synced to 3 polite knocks!
    if (props.knockRipples) {
      const knockTimes = [0.14, 0.52, 0.90];
      const beatSec = p * (beat.dur || 3.4);
      for (const kt of knockTimes) {
        const dt = beatSec - kt;
        if (dt >= 0 && dt < 0.75) {
          const r = 30 + dt * 440;
          const alpha = (1 - dt / 0.75) * 0.8;
          ctx.strokeStyle = `rgba(239,68,68,${alpha})`;
          ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.arc(540, 825, r, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    }

    if (props.dust) drawDustMotes(ctx, t, 45, true);
  }

  // ---- SCENE 8: letterbox_hand (Yellow Downsizing Notice Card + Handwritten Signature) ----
  function drawLetterboxHand(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    ctx.fillStyle = '#090d18';
    ctx.fillRect(0, 0, W, H);

    // Dark door background + brass letterbox at top
    ctx.fillStyle = '#141c2c';
    ctx.fillRect(70, 0, W - 140, H);

    const slotY = props.showSignature ? 360 : 540;
    ctx.fillStyle = '#a16207';
    ctx.strokeStyle = '#090d18';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(210, slotY - 45, 660, 95, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#020617';
    ctx.fillRect(260, slotY - 12, 560, 36);

    // Bright yellow notice card sliding out and dropping slightly
    const slideY = props.showSignature ? 560 : lerp(slotY + 12, 650, easeOutCubic(p));
    const cardW = props.showSignature ? 760 : 620;
    const cardH = props.showSignature ? 620 : 480;
    const cardX = (W - cardW) / 2;

    // Pale grey gloved fingertips pushing card through slot (Beat 2 only)
    if (!props.showSignature) {
      ctx.fillStyle = '#8b959e';
      ctx.strokeStyle = '#090d18';
      ctx.lineWidth = 5;
      for (const fx of [395, 445, 635, 685]) {
        ctx.beginPath();
        ctx.roundRect(fx - 18, slotY - 8, 36, 95 - p * 30, 16);
        ctx.fill();
        ctx.stroke();
      }
    }

    // Two pale grey arms slamming through letterbox clawing up toward chain (Ep 6 Beat 4c!)
    if (props.twoArmsReach) {
      ctx.fillStyle = '#090d18';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#141c2c';
      ctx.fillRect(70, 0, W - 140, H);
      ctx.fillStyle = '#a16207';
      ctx.fillRect(210, 960, 660, 95);
      ctx.fillStyle = '#020617';
      ctx.fillRect(260, 988, 560, 42);
      const reach = lerp(120, 420, easeOutCubic(p));
      for (const ax of [375, 705]) {
        ctx.fillStyle = '#ca8a04';
        ctx.fillRect(ax - 55, 990 - reach * 0.45, 110, reach * 0.45 + 20);
        ctx.fillStyle = '#8b959e';
        ctx.strokeStyle = '#090d18';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.roundRect(ax - 44, 990 - reach, 88, reach * 0.65, 22);
        ctx.fill();
        ctx.stroke();
        // Clawing fingers reaching upward
        for (let f = -1.5; f <= 1.5; f += 1) {
          ctx.beginPath();
          ctx.roundRect(ax + f * 22 - 9, 990 - reach - 54, 18, 66, 8);
          ctx.fill();
          ctx.stroke();
        }
      }
      return;
    }

    if (props.coatHemFloor) {
      // Narrow letterbox slit POV looking out at floor: flashing blue bike lamp illuminating wet yellow raincoat hem & rubber boots!
      const blueOn = Math.sin(t * 22) > 0;
      ctx.fillStyle = '#04060c';
      ctx.fillRect(0, 0, W, H);
      // Horizontal brass letterbox aperture frame
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(90, 560, 900, 460, 18);
      ctx.clip();
      const strobeG = ctx.createRadialGradient(540, 600, 40, 540, 790, 520);
      strobeG.addColorStop(0, blueOn ? 'rgba(56,189,248,0.85)' : 'rgba(239,68,68,0.68)');
      strobeG.addColorStop(0.65, '#1e293b');
      strobeG.addColorStop(1, '#090d18');
      ctx.fillStyle = strobeG;
      ctx.fillRect(90, 560, 900, 460);
      // Hallway tiles
      ctx.strokeStyle = 'rgba(0,0,0,0.45)';
      ctx.lineWidth = 4;
      for (let gx = 120; gx < 960; gx += 120) {
        ctx.beginPath(); ctx.moveTo(gx, 860); ctx.lineTo(gx + (gx - 540) * 0.4, 1020); ctx.stroke();
      }
      // Realistic rubber boots standing just outside door!
      global.HorrorProps.drawRubberBoot(ctx, 430, 935, 0.85);
      global.HorrorProps.drawRubberBoot(ctx, 640, 935, 0.85);
      // Wet yellow trenchcoat bottom hem overhanging boots
      ctx.fillStyle = '#ca8a04';
      ctx.strokeStyle = '#060911';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(320, 540); ctx.lineTo(760, 540);
      ctx.lineTo(790, 815); ctx.quadraticCurveTo(540, 838, 290, 815);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Vertical blue strobe reflection stripe on damp raincoat hem
      ctx.fillStyle = blueOn ? 'rgba(125,211,252,0.42)' : 'rgba(252,165,165,0.35)';
      ctx.fillRect(490, 545, 95, 275);
      ctx.restore();
      ctx.strokeStyle = '#a16207';
      ctx.lineWidth = 24;
      ctx.beginPath(); ctx.roundRect(90, 560, 900, 460, 18); ctx.stroke();
      return;
    }

    // Notice Card
    ctx.save();
    ctx.translate(W / 2, slideY + cardH / 2);
    ctx.rotate(props.showSignature ? -0.02 : lerp(0.04, -0.02, easeOutCubic(p)));
    ctx.fillStyle = '#fef08a';
    ctx.strokeStyle = '#854d0e';
    ctx.lineWidth = 8;
    ctx.shadowColor = 'rgba(0,0,0,0.65)';
    ctx.shadowBlur = 32;
    ctx.beginPath();
    ctx.roundRect(-cardW / 2, -cardH / 2, cardW, cardH, 10);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.stroke();

    // Header band
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-cardW / 2 + 24, -cardH / 2 + 24, cardW - 48, 62);
    ctx.fillStyle = '#facc15';
    ctx.font = '900 30px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('UNIT 4B — OFFICIAL NOTICE', 0, -cardH / 2 + 65);

    // Card body message
    ctx.fillStyle = '#0f172a';
    ctx.font = '900 44px Impact, "Arial Black", sans-serif';
    ctx.fillText('THANK YOU FOR', 0, -cardH / 2 + 165);
    ctx.fillText('CONSENTING TO', 0, -cardH / 2 + 225);
    ctx.fillStyle = '#dc2626';
    ctx.fillText('DOWNSIZING.', 0, -cardH / 2 + 288);

    // Signature line + eerie cursive signature + future timestamp
    const sigY = cardH / 2 - 112;
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-cardW / 2 + 56, sigY);
    ctx.lineTo(cardW / 2 - 56, sigY);
    ctx.stroke();

    ctx.fillStyle = '#475569';
    ctx.font = 'bold 21px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('TENANT SIGNATURE:', -cardW / 2 + 56, sigY - 58);

    if (props.showSignature) {
      // Animated ink stroke of YOUR OWN signature cleanly between label & line!
      ctx.save();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-220, sigY - 12);
      ctx.bezierCurveTo(-190, sigY - 48, -155, sigY + 4, -118, sigY - 26);
      ctx.bezierCurveTo(-86, sigY - 50, -60, sigY + 2, -20, sigY - 22);
      ctx.bezierCurveTo(18, sigY - 42, 54, sigY, 118, sigY - 14);
      ctx.stroke();

      // Crimson future-dated stamp: 03:08 A.M.
      ctx.translate(155, sigY + 44);
      ctx.rotate(-0.14);
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 6;
      ctx.strokeRect(-145, -34, 290, 68);
      ctx.fillStyle = '#dc2626';
      ctx.font = '900 32px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('DATED: 03:08 AM', 0, 11);
      ctx.restore();
    }
    ctx.restore();
  }

  // ---- SCENE 9: flat_lock_snap (Deadbolt rotating + Empty Key Hook) ----
  function drawFlatLockSnap(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    ctx.fillStyle = '#090d18';
    ctx.fillRect(0, 0, W, H);

    // Wall left + dark timber door right
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 0, 340, H);
    ctx.fillStyle = '#182133';
    ctx.fillRect(340, 0, W - 340, H);
    ctx.fillStyle = '#020617';
    ctx.fillRect(334, 0, 12, H);

    // Empty Key Hook on left wall
    const hx = 178, hy = 855;
    ctx.fillStyle = '#451a03';
    ctx.strokeStyle = '#090d18';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(hx - 62, hy - 86, 124, 172, 12);
    ctx.fill();
    ctx.stroke();

    // Faded dashed outline where your spare key used to hang
    if (props.emptyHook) {
      ctx.strokeStyle = 'rgba(239,68,68,0.75)';
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.arc(hx, hy + 18, 22, 0, Math.PI * 2);
      ctx.moveTo(hx, hy + 40);
      ctx.lineTo(hx, hy + 96);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Brass wall peg hook
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(hx, hy - 25);
    ctx.lineTo(hx, hy + 12);
    ctx.arc(hx, hy + 20, 14, -Math.PI * 0.5, Math.PI * 0.75);
    ctx.stroke();

    // ---- SPLINTERED WOOD + RIPPED CHAIN SCREWS (Ep 6 Beat 5a) ----
    if (props.chainRip) {
      global.HorrorProps.fillWoodRect(ctx, 0, 0, 360, H, '#241a14', '#120d0a', true);
      global.HorrorProps.fillWoodRect(ctx, 470, 0, W - 470, H, '#1b2436', '#0e1422', true);
      // Blazing light blasting through breached gap
      ctx.fillStyle = 'rgba(224,242,254,0.85)';
      ctx.fillRect(360, 0, 110, H);

      // Jagged torn wood splinters bursting off door jamb!
      ctx.fillStyle = '#b45309';
      ctx.strokeStyle = '#060911';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(285, 760); ctx.lineTo(395, 805); ctx.lineTo(315, 845);
      ctx.lineTo(415, 905); ctx.lineTo(305, 965); ctx.lineTo(385, 1020);
      ctx.lineTo(275, 1055); ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Torn brass jamb plate ripped sideways with bent protruding silver screws!
      ctx.save();
      ctx.translate(450, 880);
      ctx.rotate(0.42 + p * 0.25);
      ctx.fillStyle = global.HorrorProps.fillBrassMetal(ctx, -55, -75, 110, 150);
      ctx.beginPath(); ctx.roundRect(-55, -75, 110, 150, 10); ctx.fill(); ctx.stroke();
      // Ripped bent screws sticking out back of bracket
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(-55, -40); ctx.lineTo(-105, -24);
      ctx.moveTo(-55, 40); ctx.lineTo(-102, 54);
      ctx.stroke();
      ctx.restore();

      // Dangling broken brass chain links whipping downward!
      for (let i = 0; i < 6; i++) {
        const lx = 530 + Math.sin(t * 25 + i) * 14 + i * 26;
        const ly = 910 + i * 48;
        ctx.strokeStyle = i % 2 === 0 ? '#facc15' : '#ca8a04';
        ctx.lineWidth = 10;
        ctx.beginPath(); ctx.ellipse(lx, ly, 16, 26, 0.2, 0, Math.PI * 2); ctx.stroke();
      }
      if (props.dust) drawDustMotes(ctx, t, 80, true);
      return;
    }

    // ---- HEAVY BRASS DEADBOLT ASSEMBLY (Center-Right) ----
    const lx = 685, ly = 910;
    const brassGrad = ctx.createRadialGradient(lx - 40, ly - 40, 20, lx, ly, 195);
    brassGrad.addColorStop(0, '#fef08a');
    brassGrad.addColorStop(0.5, '#ca8a04');
    brassGrad.addColorStop(1, '#713f12');

    ctx.fillStyle = brassGrad;
    ctx.strokeStyle = '#090d18';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(lx, ly, 185, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#422006';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(lx, ly, 145, 0, Math.PI * 2);
    ctx.stroke();

    // Status indicators
    ctx.font = '900 24px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = props.unlocked ? '#64748b' : '#22c55e';
    ctx.fillText('LOCKED', lx, ly - 154);
    ctx.fillStyle = props.unlocked ? '#ef4444' : '#64748b';
    ctx.fillText('OPEN', lx + 150, ly + 8);

    // Rotating deadbolt thumb-turn!
    const angle = props.unlocked
      ? lerp(0, Math.PI * 0.5, easeInOutQuad(clamp(p * 1.35, 0, 1)))
      : Math.sin(t * 24) * 0.05; // jittering as key slides in!

    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(angle);
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#090d18';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.roundRect(-28, -118, 56, 236, 24);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#854d0e';
    ctx.fillRect(-10, -96, 20, 192);
    ctx.restore();

    // Metallic glint when key enters / bolt snaps open
    if (props.showKey) {
      const glintAlpha = 0.35 + 0.55 * Math.abs(Math.sin(t * 9));
      ctx.strokeStyle = `rgba(254,249,195,${glintAlpha})`;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(lx - 45, ly); ctx.lineTo(lx + 45, ly);
      ctx.moveTo(lx, ly - 45); ctx.lineTo(lx, ly + 45);
      ctx.stroke();
    }

    if (props.dust) drawDustMotes(ctx, t, 40, true);
  }

  // ---- SCENE 10: door_breach (Climax Cliffhanger: Light wedge + yellow sleeve + glaring eye) ----
  function drawDoorBreach(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const flick = flickerFactor(t, props.flickerLight);

    // Pitch-dark interior
    ctx.fillStyle = '#050810';
    ctx.fillRect(0, 0, W, H);

    // Door swings open against taut chain across beat
    const openW = lerp(115, 290, easeOutCubic(p));
    const doorLeft = 240;
    const doorRight = doorLeft + openW;

    // Blinding cold hallway light blasting through the vertical gap
    const beam = ctx.createLinearGradient(doorLeft, 0, doorRight + 240, 0);
    beam.addColorStop(0, `rgba(224,242,254,${0.95 * flick})`);
    beam.addColorStop(0.55, `rgba(250,204,21,${0.55 * flick})`);
    beam.addColorStop(1, 'rgba(5,8,16,0)');
    ctx.fillStyle = beam;
    ctx.fillRect(doorLeft, 0, openW + 240, H);

    // Clip Inspector inside the vertical breach slit!
    ctx.save();
    ctx.beginPath();
    ctx.rect(doorLeft, 0, openW, H);
    ctx.clip();

    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(doorLeft, 0, openW, H);

    const charObj = (clip.characters || []).find(c => (beat.cast || []).includes(c.id))
      || (clip.characters || []).find(c => c.role === 'antagonist');
    if (charObj) {
      global.HorrorCharacters.drawCharacterRig(ctx, charObj, {
        x: doorLeft + openW * 0.25,
        y: 940,
        scale: 2.05 + p * 0.2,
        t,
        expressionOverride: 'stitched_grin'
      });
    }
    ctx.restore();

    // Dark door jamb on left
    ctx.fillStyle = '#090d18';
    ctx.fillRect(0, 0, doorLeft, H);

    // Heavy door slab pushed open on right
    ctx.fillStyle = '#0f1624';
    ctx.fillRect(doorRight, 0, W - doorRight, H);

    // Mustard yellow trenchcoat cuff + pale grey fingers wrapping tightly around the door edge!
    ctx.save();
    const handY = 1020 + Math.sin(t * 14) * 3;
    ctx.fillStyle = '#ca8a04';
    ctx.strokeStyle = '#090d18';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(doorRight - 52, handY - 45, 72, 130, 14);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#8b959e';
    for (let f = 0; f < 4; f++) {
      ctx.beginPath();
      ctx.roundRect(doorRight - 6, handY - 38 + f * 30, 88, 22, 10);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    // Straining taut interlocking brass chain links + mounting plates above Inspector's skull!
    const chainY = 555;
    const rattle = Math.sin(t * 58) * 3.5;
    ctx.fillStyle = '#b45309';
    ctx.strokeStyle = '#090d18';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(doorLeft - 76, chainY - 42, 68, 84, 10);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(doorRight + 8, chainY - 34, 140, 68, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#090d18';
    ctx.beginPath();
    ctx.roundRect(doorRight + 28, chainY - 11, 102, 22, 11);
    ctx.fill();

    const breachLinks = 8;
    for (let i = 0; i < breachLinks; i++) {
      const f = i / (breachLinks - 1);
      const lx = lerp(doorLeft - 24, doorRight + 48, f);
      const ly = chainY + Math.sin(f * Math.PI) * (10 + rattle);
      ctx.strokeStyle = i % 2 === 0 ? '#facc15' : '#ca8a04';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.ellipse(lx, ly, 22, 11, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#090d18';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }

    if (props.dust) drawDustMotes(ctx, t, 65, true);
  }

  // ---- SERIES SCENES FOR EPISODES 2-7 (so the Studio runs the whole 7-part series!) ----
  function drawSeriesFallbackScene(ctx, scene, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    drawDoorWoodBackdrop(ctx, clip.look?.bgHex);

    if (scene === 'two_cops_stool') {
      // Peephole view of Inspector + flat cardboard cutout on wooden stool!
      drawPeepholeScene(ctx, beat, clip, p, t, false);
      const charObj = (clip.characters || []).find(c => c.role === 'antagonist');
      if (charObj) {
        ctx.save();
        ctx.beginPath(); ctx.arc(540, 910, 415, 0, Math.PI * 2); ctx.clip();
        // Wooden stool under cutout
        ctx.fillStyle = '#78350f';
        ctx.fillRect(625, 1185, 145, 22);
        ctx.fillRect(640, 1207, 16, 130);
        ctx.fillRect(738, 1207, 16, 130);
        // Cardboard twin cutout
        global.HorrorCharacters.drawCharacterRig(ctx, {
          ...charObj,
          appearance: { ...charObj.appearance, outfitType: 'hivis_over_coat', badgeText: 'POLIS (REAL)' }
        }, { x: 698, y: 925, scale: 0.72, t, isCardboard: true });
        // Real Inspector beside cutout
        global.HorrorCharacters.drawCharacterRig(ctx, {
          ...charObj,
          appearance: { ...charObj.appearance, outfitType: 'hivis_over_coat' }
        }, { x: 405, y: 955, scale: 0.85, t });
        ctx.restore();
      }
      return;
    }

    if (scene === 'box_peephole_inside') {
      // Suffocating plywood box pinching both sides + brass peephole light + yellow sleeve
      ctx.fillStyle = '#06080f';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#291c11';
      ctx.fillRect(0, 0, 210, H);
      ctx.fillRect(W - 210, 0, 210, H);
      // Hanging yellow sleeve on left wall peg
      ctx.fillStyle = '#ca8a04';
      ctx.beginPath();
      ctx.roundRect(145, 620, 95, 490, 24);
      ctx.fill();
      // Single glowing brass peephole straight ahead
      const glow = ctx.createRadialGradient(540, 820, 8, 540, 820, 220);
      glow.addColorStop(0, 'rgba(254,249,195,0.95)');
      glow.addColorStop(0.25, 'rgba(250,204,21,0.3)');
      glow.addColorStop(1, 'rgba(6,8,15,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(210, 560, W - 420, 560);
      ctx.strokeStyle = '#ca8a04';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(540, 820, 42, 0, Math.PI * 2);
      ctx.stroke();
      // Horizontal brass slot beneath peephole
      ctx.fillStyle = '#a16207';
      ctx.fillRect(365, 1080, 350, 44);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(390, 1094, 300, 14);
      return;
    }

    if (scene === 'window_concrete_wall') {
      ctx.fillStyle = '#475569';
      ctx.fillRect(140, 360, 800, 980);
      // Curtains pulled back
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 0, 185, H);
      ctx.fillRect(W - 185, 0, 185, H);
      // Sticky note facing viewer
      ctx.save();
      ctx.translate(540, 820);
      ctx.rotate(-0.04);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-170, -145, 340, 290);
      ctx.fillStyle = '#0f172a';
      ctx.font = '900 40px Impact, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('DO NOT TAP', 0, -15);
      ctx.fillText('THE GLASS.', 0, 45);
      ctx.restore();
      return;
    }

    if (scene === 'door_count_wall') {
      ctx.fillStyle = '#141c2c';
      ctx.fillRect(0, 450, W, 1100);
      // Door 1 (Front) & Door 2 (Bath)
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(95, 580, 260, 860);
      ctx.fillRect(410, 580, 260, 860);
      // Absurd Miniature 3rd Door beside fridge!
      ctx.fillStyle = '#ca8a04';
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 7;
      ctx.fillRect(755, 1010, 210, 430);
      ctx.strokeRect(755, 1010, 210, 430);
      return;
    }

    if (scene === 'phone_ui' || scene === 'phone_alarm') {
      ctx.fillStyle = '#070a12';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.roundRect(210, 430, 660, 1080, 54);
      ctx.fill();
      ctx.stroke();
      // Pulsing audio waveform
      ctx.strokeStyle = scene === 'phone_alarm' ? '#38bdf8' : '#ef4444';
      ctx.lineWidth = 7;
      ctx.beginPath();
      for (let x = 270; x <= 810; x += 12) {
        const amp = Math.sin(x * 0.05 + t * 14) * Math.sin((x - 270) / 540 * Math.PI) * 95;
        if (x === 270) ctx.moveTo(x, 960 + amp);
        else ctx.lineTo(x, 960 + amp);
      }
      ctx.stroke();
      return;
    }

    // Clean atmospheric hallway fallback for remaining architectural enums
    drawHallwayDark(ctx, beat, clip, p, t);
  }

  function drawScene(ctx, beat, clip, beatProgress, globalTime) {
    const scene = beat.scene || beat.fallbackScene || 'hallway_dark';
    switch (scene) {
      case 'tape_measure_slot':
        drawTapeMeasureSlot(ctx, beat, clip, beatProgress, globalTime);
        break;
      case 'peephole_pov':
        drawPeepholeScene(ctx, beat, clip, beatProgress, globalTime, false);
        break;
      case 'killer_peephole':
        drawPeepholeScene(ctx, beat, clip, beatProgress, globalTime, true);
        break;
      case 'killer_grin':
        drawKillerGrin(ctx, beat, clip, beatProgress, globalTime);
        break;
      case 'door_chain':
        drawDoorChain(ctx, beat, clip, beatProgress, globalTime);
        break;
      case 'ceiling_drop':
        drawCeilingDrop(ctx, beat, clip, beatProgress, globalTime);
        break;
      case 'hallway_dark':
        drawHallwayDark(ctx, beat, clip, beatProgress, globalTime);
        break;
      case 'letterbox_hand':
        drawLetterboxHand(ctx, beat, clip, beatProgress, globalTime);
        break;
      case 'flat_lock_snap':
        drawFlatLockSnap(ctx, beat, clip, beatProgress, globalTime);
        break;
      case 'door_breach':
        drawDoorBreach(ctx, beat, clip, beatProgress, globalTime);
        break;
      default:
        if (!global.HorrorSeriesScenes || !global.HorrorSeriesScenes.drawSeriesScene(ctx, scene, beat, clip, beatProgress, globalTime)) {
          drawSeriesFallbackScene(ctx, scene, beat, clip, beatProgress, globalTime);
        }
        break;
    }
  }

  global.HorrorScenes = {
    drawScene,
    easeOutCubic,
    lerp,
    clamp
  };
})(window);
