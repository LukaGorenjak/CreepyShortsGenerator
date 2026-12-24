// ============================================================================
// BEHIND THE LATCH v6.0 — Bespoke 2D Graphic-Novel Scenes: THE FRONT DOOR (1:42 A.M.)
// Round 3 Master Pass:
//   - Right-side latch-mounted realistic 5-inch brass security chain (zero '00' glyphs!)
//   - Consistent SPARE KEY plaque & right-hand phone continuity across every shot
//   - Hardware-matched deadbolt macro (45-58 deg mid-turn + chain track + lever handle)
//   - Sculpted human OTS protagonist in navy hoodie + articulated phone grip/hands
//   - Full-bleed textured 9:16 backdrops (zero black void bands, incl. dilemma screen)
//   - Varied camera angles/dutch tilts/crops across every peephole, phone, OTS & closet beat
//   - Optical fisheye Maya with animated pleading_dodge & thumb-index side-pinch key grip
//   - Recessed shadowed human closet eyes locked at y=640 + pale fingers gripping crack
// ============================================================================
(function (global) {
  'use strict';

  const W = 1080;
  const H = 1920;
  const INK = '#06080f';

  function getStalkerLook() {
    return (global.HorrorCharacters && global.HorrorCharacters.getStalkerLook)
      ? global.HorrorCharacters.getStalkerLook()
      : (global.__HORROR_STALKER_LOOK__ === 'uncanny' ? 'uncanny' : 'classic');
  }

  function hash(n) {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
  }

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
      ctx.lineWidth = 1.2 + r * 2.6;
      ctx.beginPath();
      if (vertical !== false) {
        const lx = x + (i / n) * w + (r - 0.5) * 18;
        ctx.moveTo(lx, y);
        ctx.bezierCurveTo(
          lx + (r2 - 0.5) * 26, y + h * 0.33,
          lx - (r - 0.5) * 24, y + h * 0.66,
          lx + (r2 - 0.5) * 12, y + h
        );
      } else {
        const ly = y + (i / n) * h + (r - 0.5) * 14;
        ctx.moveTo(x, ly);
        ctx.bezierCurveTo(
          x + w * 0.33, ly + (r2 - 0.5) * 16,
          x + w * 0.66, ly - (r - 0.5) * 14,
          x + w, ly + (r2 - 0.5) * 8
        );
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawWoodPlankFloor(ctx, yTop, baseCol, lightCol, stripeCol) {
    const grad = ctx.createLinearGradient(0, yTop, 0, H);
    grad.addColorStop(0, baseCol);
    grad.addColorStop(0.55, lightCol);
    grad.addColorStop(1, '#070910');
    ctx.fillStyle = grad;
    ctx.fillRect(0, yTop, W, H - yTop);

    ctx.strokeStyle = stripeCol;
    ctx.lineWidth = 2.5;
    for (let i = -5; i <= 5; i++) {
      const topX = 480 + i * 95;
      const botX = 480 + i * 245;
      ctx.beginPath();
      ctx.moveTo(topX, yTop);
      ctx.lineTo(botX, H);
      ctx.stroke();
    }
    for (let row = 0; row < 7; row++) {
      const ry = yTop + 40 + row * row * 22;
      if (ry > H) break;
      ctx.strokeStyle = 'rgba(0,0,0,0.34)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, ry);
      ctx.lineTo(W, ry);
      ctx.stroke();
    }
  }

  function drawWallHatching(ctx, x, y, w, h, alpha) {
    ctx.save();
    ctx.strokeStyle = `rgba(0,0,0,${alpha || 0.16})`;
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 64; i++) {
      const rx = x + hash(i * 3.7 + 1.3) * w;
      const ry = y + hash(i * 9.1 + 0.7) * h;
      const len = 32 + hash(i * 5.3) * 66;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - len * 0.25, ry + len);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawBrassKey(ctx, x, y, scale, rotRad) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotRad || 0);
    ctx.scale(scale || 1, scale || 1);

    ctx.shadowColor = 'rgba(0,0,0,0.68)';
    ctx.shadowBlur = 10;
    const bowG = ctx.createLinearGradient(-22, -56, 22, -12);
    bowG.addColorStop(0, '#fef08a');
    bowG.addColorStop(0.5, '#d97706');
    bowG.addColorStop(1, '#713f12');
    ctx.fillStyle = bowG;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.arc(0, -34, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.stroke();
    ctx.fillStyle = '#181310';
    ctx.beginPath();
    ctx.arc(0, -36, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = bowG;
    ctx.beginPath();
    ctx.moveTo(-6.5, -14);
    ctx.lineTo(6.5, -14);
    ctx.lineTo(6.5, 44);
    ctx.lineTo(18, 44);
    ctx.lineTo(18, 35);
    ctx.lineTo(10, 35);
    ctx.lineTo(10, 26);
    ctx.lineTo(22, 26);
    ctx.lineTo(22, 16);
    ctx.lineTo(11, 16);
    ctx.lineTo(11, 9);
    ctx.lineTo(6.5, 9);
    ctx.lineTo(-6.5, 9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255,251,235,0.88)';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(-2.5, -10);
    ctx.lineTo(-2.5, 39);
    ctx.stroke();
    ctx.restore();
  }

  function drawScrew(ctx, sx, sy, r, angle) {
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(angle || 0.4);
    ctx.fillStyle = '#3b1d07';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#d6b26a';
    ctx.lineWidth = Math.max(1.5, r * 0.24);
    ctx.beginPath();
    ctx.moveTo(-r * 0.65, 0);
    ctx.lineTo(r * 0.65, 0);
    ctx.stroke();
    ctx.restore();
  }

  // Realistic solid-shaded antique brass chain link (zero hollow white '00' glyph artifacts!)
  function drawSolidBrassLink(ctx, lx, ly, rx, ry, ang) {
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(ang);
    ctx.fillStyle = '#7c5a18';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Thin interior darker slot (very subtle, reads as solid metal)
    ctx.fillStyle = '#241706';
    ctx.beginPath();
    ctx.ellipse(0, 0, rx * 0.44, ry * 0.34, 0, 0, Math.PI * 2);
    ctx.fill();
    // Top specular brass glint
    ctx.strokeStyle = '#f3d068';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, rx * 0.68, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.restore();
  }

  // Right-side (LATCH-SIDE) realistic ~5-inch brass security chain!
  // jambX: right door casing plate X; slide track mounts immediately LEFT on the door edge!
  function drawSecurityChainRight(ctx, jambX, y, latched, scale) {
    const s = scale || 1;
    const trackLen = 108;
    const trackX = jambX - trackLen - 22;

    ctx.save();
    ctx.translate(jambX, y);
    ctx.scale(s, s);
    const txLocal = trackX - jambX;

    // 1. Short ~5-inch brass slide track on RIGHT edge of door
    const trG = ctx.createLinearGradient(txLocal, -16, txLocal, 16);
    trG.addColorStop(0, '#d4af37');
    trG.addColorStop(0.5, '#7c5c1f');
    trG.addColorStop(1, '#3b2408');
    ctx.fillStyle = trG;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.roundRect(txLocal, -16, trackLen, 32, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#120d0a';
    ctx.beginPath();
    ctx.roundRect(txLocal + 12, -5, trackLen - 24, 10, 4);
    ctx.fill();
    drawScrew(ctx, txLocal + 7, 0, 3.3, 0.4);
    drawScrew(ctx, txLocal + trackLen - 7, 0, 3.3, 1.1);

    // 2. Brass anchor plate mounted on RIGHT wall casing jamb
    const plateG = ctx.createLinearGradient(-18, -26, 22, 26);
    plateG.addColorStop(0, '#eab308');
    plateG.addColorStop(0.55, '#8f6418');
    plateG.addColorStop(1, '#451a03');
    ctx.fillStyle = plateG;
    ctx.beginPath();
    ctx.roundRect(-14, -26, 36, 52, 6);
    ctx.fill();
    ctx.stroke();
    drawScrew(ctx, 4, -16, 3.8, 0.2);
    drawScrew(ctx, 4, 16, 3.8, 1.0);

    // Anchor staple loop facing left toward slide track
    ctx.fillStyle = '#e5b83e';
    ctx.beginPath();
    ctx.roundRect(-22, -7, 14, 14, 4);
    ctx.fill();
    ctx.stroke();

    if (latched) {
      // Locked brass pin seated at the left-inner end of the short track, taut 5-link bridge!
      const pinX = txLocal + 24;
      const startX = -18;
      const count = 5;
      for (let i = 0; i <= count; i++) {
        const u = i / count;
        const lx = startX + (pinX - startX) * u;
        const ly = Math.sin(u * Math.PI) * 9;
        drawSolidBrassLink(ctx, lx, ly, i % 2 === 0 ? 10 : 8, i % 2 === 0 ? 5.2 : 3.2, 0.05);
      }
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(pinX, 0, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      // Short compact brass chain tucked cleanly downward along the right jamb (subtle dark gold, zero '0' glyphs!)
      const hangPts = [
        [-14, 8, 0.9], [-9, 20, 1.3], [-5, 32, 1.45],
        [-3, 44, 1.55], [-5, 55, 1.4], [-9, 64, 1.2], [-14, 72, 0.9]
      ];
      hangPts.forEach(([hx, hy, ang], idx) => {
        drawSolidBrassLink(ctx, hx, hy, idx % 2 === 0 ? 6.8 : 4.2, idx % 2 === 0 ? 4.2 : 6.4, ang);
      });
      // Brass end-tab resting against casing
      ctx.fillStyle = '#ca8a04';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(-15, 76, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawKeyHookWall(ctx, hx, hy, keyOnHook, macro) {
    ctx.save();
    ctx.translate(hx, hy);
    const sc = macro ? 2.15 : 1.05;
    ctx.scale(sc, sc);

    ctx.fillStyle = 'rgba(0,0,0,0.52)';
    ctx.beginPath();
    ctx.roundRect(-64, -40, 140, 118, 10);
    ctx.fill();

    drawWoodGrainRect(ctx, -70, -48, 140, 114, '#311d13', 'rgba(0,0,0,0.38)', 'rgba(255,210,160,0.09)', 10, false);
    ctx.strokeStyle = '#6b4228';
    ctx.lineWidth = 4;
    ctx.strokeRect(-68, -46, 136, 110);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(-70, -48, 140, 114, 8);
    ctx.stroke();

    drawScrew(ctx, -54, -32, 3.8, 0.6);
    drawScrew(ctx, 54, -32, 3.8, 1.4);

    // Enlarged high-contrast engraved label plate for crisp phone readability
    ctx.fillStyle = '#140f0b';
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-48, -38, 96, 26, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fef3c7';
    ctx.font = '900 15px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SPARE KEY', 0, -24.5);

    if (!keyOnHook) {
      // Clear dust shadow showing the lone key is MISSING
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.44)';
      ctx.beginPath(); ctx.arc(0, 18, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(-4.5, 29, 9, 28);
      ctx.fillRect(4.5, 41, 10, 5.5);
      ctx.fillRect(4.5, 50, 8, 5.5);
      ctx.restore();
    }

    ctx.strokeStyle = INK;
    ctx.lineWidth = 8.5;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(0, 22); ctx.arc(7, 22, 7, Math.PI, 0, true); ctx.stroke();
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 4.2;
    ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(0, 22); ctx.arc(7, 22, 7, Math.PI, 0, true); ctx.stroke();

    if (keyOnHook) {
      drawBrassKey(ctx, 5, 42, 0.72, 0.06);
    }
    ctx.restore();
  }

  // ---- SCENE 1: APARTMENT FRONT DOOR (wide / empty hook / chain_latch macro / hardware-matched deadbolt macro) ----
  function drawFrontdoorApartmentDoor(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const dark = !!props.darkHall;
    const shaking = !!props.shaking;
    const macro = props.macro || null;

    if (macro === 'chain_latch') {
      // Dynamic close-up of right hand sliding the brass chain pin into the RIGHT door edge track!
      drawWoodGrainRect(ctx, 0, 0, 680, H, '#321e14', 'rgba(0,0,0,0.36)', 'rgba(255,200,145,0.07)', 22, true);
      // Right door frame casing & drywall
      ctx.fillStyle = '#18100c'; ctx.fillRect(680, 0, 56, H);
      ctx.fillStyle = '#1b2232'; ctx.fillRect(736, 0, W - 736, H);
      drawWallHatching(ctx, 736, 0, W - 736, H, 0.18);
      // Warm amber doorway light pool
      const lg = ctx.createRadialGradient(540, 680, 40, 540, 720, 620);
      lg.addColorStop(0, 'rgba(253,224,71,0.28)'); lg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H);
      // Crisp hard shadow seam between door edge and jamb
      ctx.fillStyle = '#07060a'; ctx.fillRect(674, 0, 10, H);

      // Enlarged right-side security chain & slide track mid-latch!
      drawSecurityChainRight(ctx, 706, 708, true, 2.35);

      // Grounded angled right hand & navy hoodie sleeve extending past bottom edge
      const slideOff = (1 - Math.min(1, p * 1.4)) * 96;
      const hx = 432 - slideOff, hy = 720;
      ctx.save();
      ctx.fillStyle = '#131e33'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(hx - 240, H + 160);
      ctx.lineTo(hx - 96, hy + 168);
      ctx.lineTo(hx + 76, hy + 186);
      ctx.lineTo(hx - 16, H + 160);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Subtle sleeve cuff seam & fabric fold
      ctx.strokeStyle = 'rgba(148,163,184,0.20)'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(hx - 92, hy + 186); ctx.lineTo(hx + 72, hy + 202); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(hx - 54, hy + 220); ctx.quadraticCurveTo(hx - 90, hy + 520, hx - 122, H + 100); ctx.stroke();

      // Tapered wrist & palm gripping brass slide pin
      const sg = ctx.createLinearGradient(hx - 60, hy - 20, hx + 80, hy + 180);
      sg.addColorStop(0, '#d6a98e'); sg.addColorStop(1, '#8c5f4b');
      ctx.fillStyle = sg; ctx.strokeStyle = INK; ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.moveTo(hx - 78, hy + 178);
      ctx.quadraticCurveTo(hx - 68, hy + 68, hx - 22, hy + 18);
      ctx.lineTo(hx + 52, hy + 28);
      ctx.quadraticCurveTo(hx + 86, hy + 96, hx + 66, hy + 186);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Pinched thumb + index finger gripping the brass slide pin
      ctx.fillStyle = '#dfb59a';
      ctx.beginPath(); ctx.roundRect(hx - 18, hy - 24, 34, 72, 16); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#c9987d';
      ctx.beginPath(); ctx.roundRect(hx + 16, hy - 14, 32, 62, 15); ctx.fill(); ctx.stroke();
      ctx.restore();
      return;
    }

    if (macro === 'deadbolt') {
      // Hardware-matched close-up shifted UP so lever handle clears THE DEADBOLT caption (y=1094..1144)!
      drawWoodGrainRect(ctx, 0, 0, 684, H, '#25150e', 'rgba(0,0,0,0.34)', 'rgba(255,190,130,0.06)', 26, true);
      const doorSh = ctx.createLinearGradient(0, 0, 684, 0);
      doorSh.addColorStop(0, 'rgba(0,0,0,0.62)');
      doorSh.addColorStop(0.55, 'rgba(0,0,0,0.08)');
      doorSh.addColorStop(1, 'rgba(0,0,0,0.44)');
      ctx.fillStyle = doorSh; ctx.fillRect(0, 0, 684, H);

      // Right jamb casing & dark drywall
      ctx.fillStyle = '#120c09'; ctx.fillRect(684, 0, 74, H);
      ctx.fillStyle = '#0d1018'; ctx.fillRect(758, 0, W - 758, H);
      drawWallHatching(ctx, 758, 0, W - 758, H, 0.22);

      // Realistic sharp-edged crimson hallway light slit (NO neon laser bloom!)
      ctx.fillStyle = '#050304'; ctx.fillRect(674, 0, 14, H);
      ctx.fillStyle = 'rgba(220,38,38,0.88)'; ctx.fillRect(680, 0, 5, H);
      const spill = ctx.createLinearGradient(680, 0, 560, 0);
      spill.addColorStop(0, 'rgba(185,28,28,0.30)'); spill.addColorStop(1, 'rgba(185,28,28,0)');
      ctx.fillStyle = spill; ctx.fillRect(560, 0, 120, H);

      // Visible lower edge of the latched RIGHT-SIDE brass chain track above deadbolt!
      drawSecurityChainRight(ctx, 706, 444, true, 1.75);

      // Vertical brushed-brass escutcheon backplate housing BOTH deadbolt + lever handle (y=532..1022!)
      const plateG = ctx.createLinearGradient(342, 0, 578, 0);
      plateG.addColorStop(0, '#c89e3c');
      plateG.addColorStop(0.42, '#8d6418');
      plateG.addColorStop(1, '#3b2408');
      ctx.fillStyle = 'rgba(0,0,0,0.52)';
      ctx.beginPath(); ctx.roundRect(334, 544, 250, 490, 26); ctx.fill();
      ctx.fillStyle = plateG;
      ctx.strokeStyle = INK; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.roundRect(344, 532, 240, 490, 24); ctx.fill(); ctx.stroke();
      drawScrew(ctx, 464, 564, 10, 0.4);
      drawScrew(ctx, 464, 994, 10, 1.2);

      // Extended brass latch bar engaging strike plate at jamb seam
      const cx = 464, cy = 708;
      const boltExtend = props.boltTurning ? Math.max(0.18, 1 - p * 0.85) : 1;
      ctx.fillStyle = '#c89b32'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
      ctx.fillRect(666, cy - 28, 14 + boltExtend * 10, 56);
      ctx.strokeRect(666, cy - 28, 14 + boltExtend * 10, 56);

      // Brushed brass deadbolt rosette
      const outerG = ctx.createRadialGradient(cx - 38, cy - 38, 16, cx, cy, 122);
      outerG.addColorStop(0, '#f3d068');
      outerG.addColorStop(0.45, '#9d7222');
      outerG.addColorStop(1, '#261705');
      ctx.fillStyle = outerG;
      ctx.beginPath(); ctx.arc(cx, cy, 118, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,248,200,0.18)'; ctx.lineWidth = 1.6;
      for (let rr = 56; rr < 110; rr += 8) {
        ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = '#181006';
      ctx.beginPath(); ctx.arc(cx, cy, 42, 0, Math.PI * 2); ctx.fill();

      // Clearly rotated ~45-58 deg MID-TURN thumb-turn lever with directional motion sweep!
      const turnAng = props.boltTurning ? (0.48 + p * 0.82 + Math.sin(t * 28) * 0.03) : -0.22;
      ctx.save();
      ctx.translate(cx, cy);
      if (props.boltTurning) {
        for (let gi = 1; gi <= 4; gi++) {
          ctx.save();
          ctx.rotate(turnAng - gi * 0.14);
          ctx.fillStyle = `rgba(250,204,21,${0.16 - gi * 0.03})`;
          ctx.beginPath(); ctx.roundRect(-22, -84, 44, 168, 15); ctx.fill();
          ctx.restore();
        }
        ctx.strokeStyle = 'rgba(254,240,138,0.62)'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(0, 0, 134, -Math.PI * 0.65, -Math.PI * 0.18); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, 134, Math.PI * 0.35, Math.PI * 0.82); ctx.stroke();
      }
      ctx.rotate(turnAng);
      ctx.shadowColor = 'rgba(0,0,0,0.75)'; ctx.shadowBlur = 14; ctx.shadowOffsetX = -6; ctx.shadowOffsetY = 8;
      const thumbG = ctx.createLinearGradient(-24, 0, 24, 0);
      thumbG.addColorStop(0, '#fef08a'); thumbG.addColorStop(0.36, '#ca8a04'); thumbG.addColorStop(1, '#261705');
      ctx.fillStyle = thumbG; ctx.strokeStyle = INK; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.roundRect(-22, -86, 44, 172, 15); ctx.fill();
      ctx.shadowBlur = 0; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0; ctx.stroke();
      ctx.fillStyle = 'rgba(255,251,235,0.72)'; ctx.fillRect(-9, -70, 6, 140);
      ctx.restore();

      // Lever door handle visible at y=918..968 (>120px above THE DEADBOLT caption!)
      const handleG = ctx.createLinearGradient(0, 916, 0, 968);
      handleG.addColorStop(0, '#fde68a'); handleG.addColorStop(0.55, '#a16207'); handleG.addColorStop(1, '#451a03');
      ctx.fillStyle = handleG; ctx.strokeStyle = INK; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.roundRect(272, 918, 224, 50, 22); ctx.fill(); ctx.stroke();
      return;
    }

    // Full-bleed interior plaster wall background with wainscoting texture
    const wallGrad = ctx.createLinearGradient(0, 0, 0, 1280);
    wallGrad.addColorStop(0, dark ? '#080a14' : '#182030');
    wallGrad.addColorStop(0.55, dark ? '#101422' : '#242f44');
    wallGrad.addColorStop(1, '#0c101a');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, W, 1280);
    drawWallHatching(ctx, 0, 0, W, 1250, 0.16);

    const ceilGlow = ctx.createRadialGradient(480, 120, 26, 480, 340, 760);
    ceilGlow.addColorStop(0, dark ? 'rgba(239,68,68,0.34)' : 'rgba(245,158,11,0.36)');
    ceilGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = ceilGlow;
    ctx.fillRect(0, 0, W, 1280);

    // Baseboard & rich full-bleed oak floor
    ctx.fillStyle = '#19110d';
    ctx.fillRect(0, 1252, W, 44);
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.strokeRect(0, 1252, W, 44);
    drawWoodPlankFloor(ctx, 1296, '#1f140f', dark ? '#2c1317' : '#38251a', 'rgba(0,0,0,0.46)');

    if (macro === 'hook_empty') {
      const hl = ctx.createRadialGradient(468, 690, 40, 468, 700, 460);
      hl.addColorStop(0, 'rgba(245,158,11,0.30)'); hl.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = hl; ctx.fillRect(0, 240, W, 980);
      drawKeyHookWall(ctx, 468, 680, false, true);

      ctx.save();
      ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 5;
      const bx = 294, by = 548, bw = 348, bh = 298, arm = 38;
      [[bx, by + arm, bx, by, bx + arm, by], [bx + bw - arm, by, bx + bw, by, bx + bw, by + arm],
       [bx, by + bh - arm, bx, by + bh, bx + arm, by + bh], [bx + bw - arm, by + bh, bx + bw, by + bh, bx + bw, by + bh - arm]]
        .forEach(([x1, y1, x2, y2, x3, y3]) => {
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.stroke();
        });
      ctx.fillStyle = '#fca5a5';
      ctx.font = '900 30px "Montserrat", "Arial Black", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('ONLY KEY · MISSING', 468, 898);
      ctx.restore();
      return;
    }

    // Wide shuddering interior front door (consistent hinges LEFT, lock/chain RIGHT, SPARE KEY LEFT wall!)
    const jx = shaking ? Math.sin(t * 72) * 9 : 0;
    const jy = shaking ? Math.cos(t * 58) * 4 : 0;

    // Crimson hallway light under sill
    ctx.fillStyle = 'rgba(239,68,68,0.58)'; ctx.fillRect(216, 1284, 520, 12);
    const floorGlow = ctx.createRadialGradient(476, 1300, 30, 476, 1460, 480);
    floorGlow.addColorStop(0, dark ? 'rgba(239,68,68,0.58)' : 'rgba(239,68,68,0.34)');
    floorGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = floorGlow; ctx.fillRect(0, 1270, W, 650);

    // Outer recessed casing molding
    ctx.fillStyle = '#18100b'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.fillRect(190, 338, 572, 960); ctx.strokeRect(190, 338, 572, 960);
    ctx.strokeStyle = 'rgba(255,220,180,0.08)'; ctx.lineWidth = 3;
    ctx.strokeRect(202, 350, 548, 936);

    ctx.save();
    ctx.translate(jx, jy);

    drawWoodGrainRect(ctx, 220, 366, 512, 924, dark ? '#1f130f' : '#422719', 'rgba(0,0,0,0.35)', 'rgba(255,205,155,0.06)', 18, true);
    ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.strokeRect(220, 366, 512, 924);

    // Beveled raised panels
    [[272, 424, 408, 250], [272, 742, 188, 466], [492, 742, 188, 466]].forEach(([px, py, pw, ph]) => {
      ctx.fillStyle = dark ? '#150e0a' : '#2f1c12';
      ctx.fillRect(px, py, pw, ph);
      ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.strokeRect(px, py, pw, ph);
      ctx.strokeStyle = 'rgba(255,220,180,0.14)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(px + 10, py + ph - 10); ctx.lineTo(px + 10, py + 10); ctx.lineTo(px + pw - 10, py + 10); ctx.stroke();
      ctx.strokeStyle = 'rgba(0,0,0,0.48)';
      ctx.beginPath(); ctx.moveTo(px + pw - 10, py + 10); ctx.lineTo(px + pw - 10, py + ph - 10); ctx.lineTo(px + 10, py + ph - 10); ctx.stroke();
    });

    // Subtle dark-bronze hinges flush on LEFT seam (removed low bright yellow hinge!)
    [448, 760, 1020].forEach(hy => {
      ctx.fillStyle = '#4e3b1b'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.fillRect(214, hy - 22, 12, 44); ctx.strokeRect(214, hy - 22, 12, 44);
    });

    // Brass interior peephole lens
    ctx.fillStyle = '#926d24'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(476, 548, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = dark ? '#991b1b' : '#fde68a';
    ctx.beginPath(); ctx.arc(476, 548, 10, 0, Math.PI * 2); ctx.fill();

    // Brushed brass interior lockset, deadbolt thumb-turn & lever handle (RIGHT latch edge)
    const lkG = ctx.createLinearGradient(626, 822, 690, 990);
    lkG.addColorStop(0, '#eab308'); lkG.addColorStop(0.6, '#8f6418'); lkG.addColorStop(1, '#4a3109');
    ctx.fillStyle = lkG; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(626, 818, 66, 174, 10); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(659, 864, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fde047'; ctx.fillRect(655, 849, 8, 30);
    ctx.beginPath(); ctx.roundRect(606, 932, 82, 22, 8); ctx.fill(); ctx.stroke();

    // Realistic RIGHT-SIDE latch-mounted brass chain directly above deadbolt!
    drawSecurityChainRight(ctx, 738, 742, props.chainState === 'latched', 0.98);

    if (shaking) {
      ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      for (const side of [-1, 1]) {
        const bx = side < 0 ? 174 : 782;
        for (let k = 0; k < 2; k++) {
          const rad = 32 + k * 24 + Math.sin(t * 32) * 5;
          ctx.beginPath();
          ctx.arc(bx, 668, rad, side < 0 ? Math.PI * 0.72 : -Math.PI * 0.28, side < 0 ? Math.PI * 1.28 : Math.PI * 0.28);
          ctx.stroke();
        }
      }
    }
    ctx.restore();

    // Consistent SPARE KEY wall plaque on left apartment wall
    drawKeyHookWall(ctx, 108, 706, !!props.keyOnHook, false);
  }

  // ---- SCENE 2: VARIED TILTED OLED SMARTPHONE (grounded 100% opaque RIGHT hand + curved fingers!) ----
  function drawPhoneRightHandOpaque(ctx, px, py, pw, ph) {
    ctx.save();
    // 1. 100% OPAQUE navy hoodie sleeve & cuff extending well past bottom-right frame!
    ctx.fillStyle = '#131e33';
    ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(px + pw - 8, py + ph - 12);
    ctx.bezierCurveTo(px + pw + 78, py + ph + 32, px + pw + 220, py + ph + 520, px + pw + 340, py + ph + 1400);
    ctx.lineTo(px + pw + 64, py + ph + 1440);
    ctx.bezierCurveTo(px + pw - 14, py + ph + 540, px + pw - 96, py + ph + 86, px + pw - 118, py + ph - 8);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Subtle fabric sleeve crease shading
    ctx.strokeStyle = 'rgba(148,163,184,0.16)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(px + pw + 28, py + ph + 90); ctx.quadraticCurveTo(px + pw + 110, py + ph + 460, px + pw + 178, py + ph + 1100); ctx.stroke();

    // 2. Anatomical rounded wrist & back palm hugging behind right/bottom bezel
    const palmG = ctx.createLinearGradient(px + pw - 112, py + ph - 10, px + pw + 66, py + ph + 40);
    palmG.addColorStop(0, '#c89b7e'); palmG.addColorStop(1, '#7c523f');
    ctx.fillStyle = palmG;
    ctx.beginPath();
    ctx.moveTo(px + pw - 114, py + ph - 4);
    ctx.quadraticCurveTo(px + pw - 74, py + ph + 64, px + pw + 18, py + ph + 52);
    ctx.bezierCurveTo(px + pw + 76, py + ph + 24, px + pw + 78, py + ph - 120, px + pw + 22, py + ph - 208);
    ctx.lineTo(px + pw - 10, py + ph - 178);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // 3. Soft contact shadow behind the phone bezel on palm
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath(); ctx.roundRect(px + pw - 16, py + ph - 180, 20, 184, 8); ctx.fill();
    ctx.restore();
  }

  function drawPhoneThumbAndFingers(ctx, px, py, pw, ph) {
    ctx.save();
    // 1. Cast shadows on titanium bezel beneath fingertips
    ctx.fillStyle = 'rgba(0,0,0,0.44)';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.roundRect(px - 4, py + 194 + i * 52, 16, 40, 8); ctx.fill();
    }
    ctx.beginPath(); ctx.roundRect(px + pw - 22, py + ph - 216, 20, 96, 10); ctx.fill();

    // 2. 4 continuous anatomical fingertips wrapping snugly OVER left bezel edge
    for (let i = 0; i < 4; i++) {
      const fy = py + 190 + i * 52;
      const fh = i === 3 ? 40 : 44;
      const fw = i === 1 ? 34 : (i === 3 ? 28 : 31);
      const fg = ctx.createLinearGradient(px - fw, fy, px + 14, fy + fh);
      fg.addColorStop(0, '#a8765f');
      fg.addColorStop(0.55, '#d2a387');
      fg.addColorStop(1, '#c49378');
      ctx.fillStyle = fg; ctx.strokeStyle = INK; ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.moveTo(px - fw + 10, fy);
      ctx.lineTo(px + 8, fy + 2);
      ctx.quadraticCurveTo(px + 18, fy + fh / 2, px + 8, fy + fh - 2);
      ctx.lineTo(px - fw + 10, fy + fh);
      ctx.quadraticCurveTo(px - fw, fy + fh / 2, px - fw + 10, fy);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Subtle fingernail highlight
      ctx.fillStyle = 'rgba(255,238,225,0.42)';
      ctx.beginPath(); ctx.roundRect(px - 2, fy + 9, 10, fh - 18, 4); ctx.fill();
    }

    // 3. Natural bent 2-joint thumb resting along lower-right bezel
    const tg = ctx.createLinearGradient(px + pw - 26, py + ph - 224, px + pw + 34, py + ph - 110);
    tg.addColorStop(0, '#dfb398'); tg.addColorStop(1, '#8c5f4a');
    ctx.fillStyle = tg; ctx.strokeStyle = INK; ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(px + pw - 16, py + ph - 216);
    ctx.bezierCurveTo(px + pw - 28, py + ph - 184, px + pw - 18, py + ph - 126, px + pw + 10, py + ph - 102);
    ctx.quadraticCurveTo(px + pw + 34, py + ph - 134, px + pw + 26, py + ph - 196);
    ctx.quadraticCurveTo(px + pw + 4, py + ph - 226, px + pw - 16, py + ph - 216);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,240,228,0.45)';
    ctx.beginPath(); ctx.roundRect(px + pw - 15, py + ph - 208, 15, 24, 6); ctx.fill();
    ctx.restore();
  }

  function drawFrontdoorPhoneCall(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const st = props.state || 'incoming';
    const angle = props.angle || 'low_left';
    const isDanger = st === 'knew_light' || st === 'static_watch';
    const isOk = st === 'thai';
    const showClosetBehind = !!props.closetBehind || st === 'static_watch';

    // 1. Full-bleed richly textured room background (NO indoor rain on #02, NO black void bands!)
    if (showClosetBehind) {
      // Dark louvered bedroom closet blurred softly behind foreground opaque phone!
      const wallG = ctx.createLinearGradient(0, 0, W, H);
      wallG.addColorStop(0, '#141a2b'); wallG.addColorStop(0.5, '#250c13'); wallG.addColorStop(1, '#0d060a');
      ctx.fillStyle = wallG; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#2d1a20';
      ctx.fillRect(140, 260, 290, 1180); ctx.fillRect(520, 260, 320, 1180);
      ctx.fillStyle = '#040205'; ctx.fillRect(430, 260, 90, 1180);
      ctx.save();
      ctx.fillStyle = 'rgba(186,214,228,0.58)';
      ctx.beginPath(); ctx.ellipse(456, 640, 9, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(494, 640, 9, 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.arc(456, 640, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(494, 640, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = 'rgba(239,68,68,0.48)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(430, 260); ctx.lineTo(430, 1440); ctx.moveTo(520, 260); ctx.lineTo(520, 1440); ctx.stroke();
      drawWoodPlankFloor(ctx, 1320, '#160d11', '#210c11', 'rgba(0,0,0,0.4)');
    } else if (st === 'knew_light') {
      const bg = ctx.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, '#0e0508'); bg.addColorStop(0.55, '#1d080e'); bg.addColorStop(1, '#090306');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      drawWallHatching(ctx, 0, 0, W, 1320, 0.2);
      ctx.fillStyle = 'rgba(220,38,38,0.72)'; ctx.fillRect(722, 0, 6, 1340);
      drawWoodPlankFloor(ctx, 1320, '#1a0a0d', '#240b10', 'rgba(0,0,0,0.44)');
    } else {
      const bg = ctx.createRadialGradient(340, 560, 80, 480, 820, 1080);
      bg.addColorStop(0, isOk ? '#123a30' : '#2d241e');
      bg.addColorStop(0.6, isOk ? '#0a1e1a' : '#181c28');
      bg.addColorStop(1, '#0b0e17');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      drawWallHatching(ctx, 0, 0, W, 1280, 0.14);

      drawWoodGrainRect(ctx, 152, 240, 520, 1040, isOk ? '#1c2b26' : '#2e1d15', 'rgba(0,0,0,0.2)', 'rgba(255,215,175,0.04)', 10, true);
      ctx.fillStyle = 'rgba(0,0,0,0.26)';
      ctx.fillRect(196, 310, 432, 240);
      ctx.fillStyle = isOk ? 'rgba(110,231,183,0.20)' : 'rgba(253,224,71,0.26)';
      ctx.beginPath(); ctx.arc(412, 438, 28, 0, Math.PI * 2); ctx.fill();
      if (angle === 'ots_angled' || angle === 'tilted_right') {
        ctx.fillStyle = 'rgba(212,175,55,0.34)';
        ctx.fillRect(540, 620, 118, 20);
      }
      drawWoodPlankFloor(ctx, 1280, '#18120e', isOk ? '#13241f' : '#261a14', 'rgba(0,0,0,0.42)');
    }

    // 2. Varied dynamic angle, lifted upward cleanly above — MAYA (PHONE) — speaker pill!
    const presets = {
      low_left:           { cx: 486, cy: 702, deg: -4.5, sc: 1.00 },
      tilted_right:       { cx: 458, cy: 700, deg:  3.6, sc: 1.04 },
      ots_angled:         { cx: 522, cy: 710, deg: -5.4, sc: 0.94 },
      relief_green:       { cx: 468, cy: 714, deg:  4.0, sc: 0.96 },
      crimson_dutch:      { cx: 472, cy: 700, deg: -6.0, sc: 1.04 },
      split_over_shoulder:{ cx: 432, cy: 716, deg:  3.4, sc: 0.94 },
    };
    const pr = presets[angle] || presets.low_left;
    const shakeX = st === 'incoming' ? Math.sin(t * 64) * 4 : 0;
    const pw = 312, ph = 504;
    const px = -pw / 2, py = -ph / 2;

    ctx.save();
    ctx.translate(pr.cx + shakeX, pr.cy);
    ctx.rotate((pr.deg * Math.PI) / 180);
    ctx.scale(pr.sc, pr.sc);

    // 3. 100% opaque right hand & sleeve behind phone
    ctx.globalAlpha = 1;
    drawPhoneRightHandOpaque(ctx, px, py, pw, ph);

    if (st === 'incoming') {
      ctx.strokeStyle = 'rgba(125,211,252,0.62)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      for (const side of [-1, 1]) {
        const vx = side * (pw / 2 + 28);
        ctx.beginPath();
        ctx.arc(vx, -40, 22, side < 0 ? Math.PI * 0.72 : -Math.PI * 0.28, side < 0 ? Math.PI * 1.28 : Math.PI * 0.28);
        ctx.stroke();
      }
    }

    // Phone bezel (100% solid opaque!)
    ctx.shadowColor = isDanger ? 'rgba(239,68,68,0.68)' : (isOk ? 'rgba(34,197,94,0.48)' : 'rgba(56,189,248,0.52)');
    ctx.shadowBlur = 38;
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = isDanger ? '#991b1b' : '#64748b';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.roundRect(px - 10, py - 10, pw + 20, ph + 20, 44); ctx.fill();
    ctx.shadowBlur = 0; ctx.stroke();

    const screenG = ctx.createLinearGradient(px, py, px, py + ph);
    if (isDanger) { screenG.addColorStop(0, '#2b0910'); screenG.addColorStop(1, '#090306'); }
    else if (isOk) { screenG.addColorStop(0, '#08271c'); screenG.addColorStop(1, '#040e0a'); }
    else { screenG.addColorStop(0, '#0c203d'); screenG.addColorStop(1, '#040914'); }
    ctx.fillStyle = screenG;
    ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 36); ctx.fill();

    // Dynamic Island & high-contrast status bar
    ctx.fillStyle = '#020617';
    ctx.beginPath(); ctx.roundRect(-42, py + 12, 84, 20, 10); ctx.fill();
    ctx.fillStyle = '#f1f5f9'; ctx.font = '900 18px Consolas, monospace';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('1:42', px + 20, py + 23);
    ctx.textAlign = 'right';
    ctx.fillStyle = st === 'static_watch' ? '#fca5a5' : '#e2e8f0';
    ctx.fillText(st === 'static_watch' ? 'NO GPS' : '5G', px + pw - 20, py + 23);

    // Sleek glowing 'M' monogram badge
    const acy = py + 126;
    ctx.fillStyle = isDanger ? '#5b1116' : (isOk ? '#0f3d21' : '#132d4a');
    ctx.strokeStyle = isDanger ? '#ef4444' : (isOk ? '#22c55e' : '#38bdf8');
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, acy, 50, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f8fafc'; ctx.font = '900 54px "Montserrat", "Arial Black", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(props.caller || 'MAYA').charAt(0).toUpperCase(), 0, acy + 3);

    ctx.fillStyle = '#f8fafc'; ctx.font = '900 38px "Montserrat", "Arial Black", sans-serif';
    ctx.fillText(String(props.caller || 'MAYA').toUpperCase(), 0, py + 216);
    ctx.fillStyle = isDanger ? '#fca5a5' : (isOk ? '#86efac' : '#7dd3fc');
    ctx.font = '900 19px Consolas, monospace';
    ctx.fillText(String(props.subtitle || (st === 'incoming' ? 'MOBILE' : 'CONNECTED')).toUpperCase(), 0, py + 249, pw - 24);

    // Unanswered incoming call shows pulsing cyan ring ripples; answered call shows live voice waveform!
    if (st === 'incoming') {
      ctx.save();
      for (let ri = 0; ri < 3; ri++) {
        const phase = (t * 1.15 + ri * 0.33) % 1;
        const rr = 14 + phase * 38;
        ctx.strokeStyle = `rgba(56,189,248,${(1 - phase) * 0.82})`;
        ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(0, py + 318, rr, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = `rgba(186,230,253,${0.62 + 0.38 * Math.sin(t * 7)})`;
      ctx.font = '900 16px Consolas, monospace';
      ctx.fillText('INCOMING CALL...', 0, py + 366);
      ctx.restore();
    } else {
      const barCount = 13;
      for (let i = 0; i < barCount; i++) {
        const bx = -((barCount * 16) / 2) + i * 16 + 4;
        const dist = Math.abs(i - (barCount - 1) / 2) / (barCount / 2);
        const bh = 12 + (1 - dist * 0.62) * 52 * Math.abs(Math.sin(t * 11 + i * 0.85));
        ctx.fillStyle = isDanger ? '#ef4444' : (isOk ? '#22c55e' : '#38bdf8');
        ctx.beginPath(); ctx.roundRect(bx, py + 324 - bh / 2, 8, bh, 4); ctx.fill();
      }
    }

    if (st === 'incoming') {
      ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(-74, py + 420, 30, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#22c55e'; ctx.beginPath(); ctx.arc(74, py + 420, 30, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f8fafc'; ctx.font = '900 16px "Montserrat", sans-serif';
      ctx.fillText('DECLINE', -74, py + 468); ctx.fillText('ANSWER', 74, py + 468);
    } else {
      ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(0, py + 416, 28, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, py + 422, 12, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      ctx.fillStyle = isDanger ? '#fca5a5' : (isOk ? '#86efac' : '#e2e8f0');
      ctx.font = '900 16px Consolas, monospace';
      ctx.fillText('SPEAKER · ON', 0, py + 468);
    }

    // 4. Connected anatomical fingertips & bent thumb wrapping bezel
    drawPhoneThumbAndFingers(ctx, px, py, pw, ph);
    ctx.restore();
  }

  // ---- SCENE 3: OPTICAL FISHEYE PEEPHOLE OF MAYA (varied framings, animated acting, side-pinch key grip!) ----
  function drawPeepholeMayaFace(ctx, fx, fy, scale, state, t, look) {
    ctx.save();
    const shiver = state === 'pleading_dodge' ? Math.sin(t * 28) * 1.6 : 0;
    ctx.translate(fx + shiver, fy);
    ctx.scale(scale, scale);

    if (state === 'grin' && look === 'uncanny' && global.HorrorCharacters && global.HorrorCharacters.drawUncannyUnhumanHead) {
      global.HorrorCharacters.drawUncannyUnhumanHead(ctx, 0, 2, 1.0, {
        t, eyeState: 'wide', mouthState: 'grin', rimColor: '#ef4444'
      });
      ctx.restore();
      return;
    }

    const isGrin = state === 'grin';
    const isPlead = state === 'begging' || state === 'banging' || state === 'pleading_dodge';
    if (isGrin) ctx.rotate(0.06);
    else if (state === 'freeze' || state === 'listening') ctx.rotate(-0.04);

    // 1. Separated layered dark hair behind shoulders (warm sheen rim prevents merging into collar!)
    ctx.fillStyle = '#0c111d'; ctx.strokeStyle = INK; ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(-102, -32);
    ctx.bezierCurveTo(-126, 34, -122, 118, -94, 192);
    ctx.lineTo(-54, 178); ctx.lineTo(-38, 196); ctx.lineTo(38, 196); ctx.lineTo(54, 178); ctx.lineTo(94, 192);
    ctx.bezierCurveTo(122, 118, 126, 34, 102, -32);
    ctx.bezierCurveTo(96, -126, 56, -150, 0, -150);
    ctx.bezierCurveTo(-56, -150, -96, -126, -102, -32);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Hallway crown & side strand rim highlights separating hair from dark coat!
    ctx.strokeStyle = isGrin ? 'rgba(252,165,165,0.42)' : 'rgba(203,213,225,0.42)';
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(0, -40, 104, Math.PI * 1.18, Math.PI * 1.82); ctx.stroke();
    ctx.strokeStyle = 'rgba(148,163,184,0.32)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-82, -52); ctx.quadraticCurveTo(-98, 42, -80, 134); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(82, -48); ctx.quadraticCurveTo(98, 44, 80, 130); ctx.stroke();

    // 2. Clear warm neck + collarbone highlight separating head/hair from dark coat collar!
    ctx.fillStyle = isGrin ? '#79818c' : '#b28269';
    ctx.beginPath(); ctx.moveTo(-29, 86); ctx.lineTo(-35, 152); ctx.lineTo(35, 152); ctx.lineTo(29, 86); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.beginPath(); ctx.ellipse(0, 102, 32, 16, 0, 0, Math.PI * 2); ctx.fill();

    // 3. Sculpted oval-heart face with rich chiaroscuro shading
    const skin = isGrin ? '#a4acb6' : '#d8ad93';
    const skinShade = isGrin ? '#49515d' : '#8d5e49';
    const fg = ctx.createRadialGradient(-22, -32, 14, 0, 10, 132);
    fg.addColorStop(0, skin); fg.addColorStop(0.72, isGrin ? '#7d8591' : '#bd8a70'); fg.addColorStop(1, skinShade);
    ctx.fillStyle = fg; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-74, -38);
    ctx.bezierCurveTo(-78, 22, -62, 76, -34, 106);
    ctx.quadraticCurveTo(0, 126, 34, 106);
    ctx.bezierCurveTo(62, 76, 78, 22, 74, -38);
    ctx.bezierCurveTo(68, -108, 36, -122, 0, -122);
    ctx.bezierCurveTo(-36, -122, -68, -108, -74, -38);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Subtle cheek & nasolabial shading
    ctx.fillStyle = isGrin ? 'rgba(30,10,20,0.42)' : 'rgba(110,56,42,0.18)';
    ctx.beginPath(); ctx.ellipse(-50, 42, 15, 30, 0.25, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(50, 42, 15, 30, -0.25, 0, Math.PI * 2); ctx.fill();
    if (isGrin) {
      ctx.strokeStyle = 'rgba(20,8,14,0.72)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-36, 22); ctx.quadraticCurveTo(-56, 48, -62, 74); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(36, 22); ctx.quadraticCurveTo(56, 48, 62, 74); ctx.stroke();
    }

    // 4. Recessed under-eye fatigue shading
    for (const sx of [-31, 31]) {
      const sg = ctx.createRadialGradient(sx, -8, 4, sx, -8, isGrin ? 36 : 28);
      sg.addColorStop(0, isGrin ? 'rgba(22,7,20,0.86)' : 'rgba(65,30,28,0.40)');
      sg.addColorStop(1, 'rgba(24,8,22,0)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.ellipse(sx, -5, isGrin ? 34 : 26, isGrin ? 24 : 18, 0, 0, Math.PI * 2); ctx.fill();
    }

    // 5. Detailed eyes with subtle glance shift on listening/freeze!
    const eyeY = -10;
    const glanceX = state === 'listening' ? -4 : (state === 'freeze' ? 3 : 0);
    for (const side of [-1, 1]) {
      const ex = side * 31;
      const eh = (isPlead || state === 'freeze' || isGrin) ? 14 : 11;
      ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(ex - 21, eyeY + 1);
      ctx.quadraticCurveTo(ex, eyeY - eh - 2, ex + 21, eyeY + 1);
      ctx.quadraticCurveTo(ex, eyeY + eh + 1, ex - 21, eyeY + 1);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      if (isGrin) {
        ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(ex - 19, eyeY + 1); ctx.lineTo(ex - 9, eyeY - 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(ex + 19, eyeY + 2); ctx.lineTo(ex + 10, eyeY - 1); ctx.stroke();
        ctx.fillStyle = '#8EB4B2'; ctx.beginPath(); ctx.arc(ex, eyeY, 9.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#020617'; ctx.beginPath(); ctx.arc(ex, eyeY, 2.8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.arc(ex - 3, eyeY - 3, 2, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = '#2d1c13'; ctx.beginPath(); ctx.arc(ex + glanceX, eyeY + 1, 8.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#020617'; ctx.beginPath(); ctx.arc(ex + glanceX, eyeY + 1, 4.4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex + glanceX - 2.6, eyeY - 2.4, 2.3, 0, Math.PI * 2); ctx.fill();
      }

      ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ex - 22, eyeY + 1);
      ctx.quadraticCurveTo(ex, eyeY - eh - 3, ex + 22, eyeY + 1);
      ctx.stroke();

      ctx.strokeStyle = '#0a0d16'; ctx.lineWidth = 4.8;
      ctx.beginPath();
      if (isPlead) {
        ctx.moveTo(ex - side * 19, eyeY - 33); ctx.quadraticCurveTo(ex, eyeY - 25, ex + side * 19, eyeY - 20);
      } else if (isGrin) {
        ctx.moveTo(ex - side * 22, eyeY - 22); ctx.quadraticCurveTo(ex, eyeY - 36, ex + side * 18, eyeY - 32);
      } else if (state === 'freeze' || state === 'listening') {
        ctx.moveTo(ex - 20, eyeY - 29); ctx.lineTo(ex + 20, eyeY - 26);
      } else {
        ctx.moveTo(ex - 19, eyeY - 25); ctx.quadraticCurveTo(ex, eyeY - 29, ex + 19, eyeY - 25);
      }
      ctx.stroke();
    }

    // 6. Nose bridge & tip shadows
    ctx.strokeStyle = skinShade; ctx.lineWidth = 2.8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-1, -4); ctx.quadraticCurveTo(-7, 24, -4, 34); ctx.stroke();
    ctx.fillStyle = 'rgba(40,18,14,0.45)';
    ctx.beginPath(); ctx.ellipse(-5, 36, 4.5, 2.4, 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(5, 36, 4.5, 2.4, -0.2, 0, Math.PI * 2); ctx.fill();

    // 7. Layered wispy bangs
    ctx.fillStyle = '#0b0f1a';
    ctx.beginPath();
    ctx.moveTo(-82, -32);
    ctx.bezierCurveTo(-84, -108, -42, -132, 0, -132);
    ctx.bezierCurveTo(42, -132, 84, -108, 82, -32);
    ctx.lineTo(74, 22); ctx.quadraticCurveTo(64, -44, 42, -62);
    ctx.lineTo(32, -38); ctx.quadraticCurveTo(18, -68, -6, -42);
    ctx.lineTo(-18, -64); ctx.quadraticCurveTo(-48, -56, -74, 26);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(203,213,225,0.28)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-36, -110); ctx.quadraticCurveTo(-18, -76, -8, -56); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(22, -112); ctx.quadraticCurveTo(38, -78, 44, -58); ctx.stroke();

    // 8. Expressions — animated mouth on begging/banging AND pleading_dodge!
    if (isGrin) {
      ctx.fillStyle = '#24070e'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-58, 56); ctx.quadraticCurveTo(0, 114, 58, 56); ctx.quadraticCurveTo(0, 72, -58, 56);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      for (let ti = -5; ti <= 5; ti++) {
        const tx = ti * 8.6;
        const archY = 63 + Math.abs(ti) * 1.15;
        ctx.fillStyle = Math.abs(ti) === 5 ? '#cbbd9d' : '#efe7d2';
        ctx.strokeStyle = '#3a221c'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.roundRect(tx - 4.1, archY, 8.2, 13 - Math.abs(ti) * 0.55, 2); ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(220,210,190,0.48)'; ctx.fillRect(-30, 82, 60, 7);
    } else if (state === 'pleading_dodge') {
      const mOpen = 8 + Math.abs(Math.sin(t * 9.5)) * 6;
      ctx.fillStyle = '#47181d'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, 68, 22, mOpen, 0.04, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e2e8f0'; ctx.fillRect(-13, 68 - mOpen + 2, 26, 4.5);
    } else if (state === 'begging' || state === 'banging') {
      ctx.fillStyle = '#4a181c'; ctx.strokeStyle = INK; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.ellipse(0, 68, 21, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f1f5f9'; ctx.fillRect(-13, 57, 26, 6);
    } else {
      ctx.strokeStyle = '#552421'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-17, 67); ctx.lineTo(17, 67); ctx.stroke();
    }
    ctx.restore();
  }

  function drawMayaKeyHandPinch(ctx, cx, cy, look) {
    // Anatomical side-pinch hand: thumb & bent forefinger gripping brass key bow upright, 3 fingers curled!
    ctx.save();
    const skin = look === 'uncanny' ? '#9aa592' : '#d2a186';
    const skinSh = look === 'uncanny' ? '#6c7666' : '#8f604b';

    // Burgundy wool sleeve emerging from lower-right edge
    ctx.fillStyle = '#5c1721'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx + 150, cy + 320);
    ctx.lineTo(cx + 124, cy + 128);
    ctx.lineTo(cx + 214, cy + 132);
    ctx.lineTo(cx + 266, cy + 320);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Wrist & angled palm
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.moveTo(cx + 128, cy + 136);
    ctx.bezierCurveTo(cx + 122, cy + 92, cx + 138, cy + 62, cx + 174, cy + 60);
    ctx.bezierCurveTo(cx + 206, cy + 64, cx + 220, cy + 102, cx + 206, cy + 144);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Key pinched between thumb & index right beside bow! (Blade rises visibly, shaft anchored!)
    drawBrassKey(ctx, cx + 162, cy + 14, 1.38, -0.14);

    // Bent forefinger curling across FRONT of key bow
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.moveTo(cx + 134, cy + 74);
    ctx.quadraticCurveTo(cx + 154, cy + 44, cx + 188, cy + 56);
    ctx.quadraticCurveTo(cx + 194, cy + 74, cx + 166, cy + 78);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Opposed thumb pressing against lower-right edge of key bow
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.moveTo(cx + 192, cy + 112);
    ctx.quadraticCurveTo(cx + 202, cy + 66, cx + 172, cy + 66);
    ctx.quadraticCurveTo(cx + 164, cy + 88, cx + 178, cy + 114);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // 3 tucked lower fingers shaded softly underneath pinch
    for (let fi = 0; fi < 3; fi++) {
      ctx.fillStyle = fi === 0 ? skinSh : (look === 'uncanny' ? '#586054' : '#7a4e3c');
      ctx.beginPath();
      ctx.roundRect(cx + 136 + fi * 4, cy + 88 + fi * 17, 42 - fi * 3, 16, 8);
      ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  function drawMayaGlassPalm(ctx, cx, cy) {
    // Tapered burgundy sleeve + realistic palm & spread fingers pressed against fisheye glass
    ctx.save();
    // Subtle condensation fog halo around palm pressing on cool glass
    const fog = ctx.createRadialGradient(cx - 170, cy + 100, 12, cx - 170, cy + 100, 96);
    fog.addColorStop(0, 'rgba(226,232,240,0.22)'); fog.addColorStop(1, 'rgba(226,232,240,0)');
    ctx.fillStyle = fog; ctx.beginPath(); ctx.arc(cx - 170, cy + 100, 96, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#5c1721'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(cx - 252, cy + 324); ctx.lineTo(cx - 210, cy + 144);
    ctx.lineTo(cx - 130, cy + 158); ctx.lineTo(cx - 158, cy + 324);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    const pg = ctx.createRadialGradient(cx - 172, cy + 114, 10, cx - 168, cy + 118, 52);
    pg.addColorStop(0, '#dfb398'); pg.addColorStop(1, '#9c6e56');
    ctx.fillStyle = pg;
    ctx.beginPath(); ctx.ellipse(cx - 170, cy + 120, 34, 42, -0.18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Properly spaced & tapered 4 fingers + thumb
    const fingers = [
      [-204, 88, -0.34, 7.5, 22],
      [-186, 62, -0.14, 8, 28],
      [-164, 58, 0.04, 8, 29],
      [-142, 74, 0.24, 7, 23]
    ];
    fingers.forEach(([fx, fy, ang, rx, ry]) => {
      ctx.save(); ctx.translate(cx + fx, cy + fy); ctx.rotate(ang);
      ctx.beginPath(); ctx.roundRect(-rx, -ry, rx * 2, ry * 2, rx); ctx.fill(); ctx.stroke();
      ctx.restore();
    });
    ctx.save(); ctx.translate(cx - 122, cy + 122); ctx.rotate(0.76);
    ctx.beginPath(); ctx.roundRect(-7.5, -20, 15, 40, 7.5); ctx.fill(); ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  function drawFrontdoorPeepholeMaya(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const st = props.state || 'begging';
    const framing = props.framing || 'standard';
    const dutchDeg = props.dutchDeg || 0;
    const look = getStalkerLook();
    const isCrimson = st === 'grin' || props.dryHighlight;

    // 1. FULL-BLEED rich oak interior door top-to-bottom (ZERO black voids!)
    drawWoodGrainRect(ctx, 0, 0, W, H, isCrimson ? '#2d1414' : '#311d13', 'rgba(0,0,0,0.40)', 'rgba(255,205,155,0.08)', 30, true);
    const doorShade = ctx.createRadialGradient(468, 688, 260, 468, 760, 980);
    doorShade.addColorStop(0, isCrimson ? 'rgba(239,68,68,0.16)' : 'rgba(253,224,71,0.10)');
    doorShade.addColorStop(0.7, 'rgba(0,0,0,0.34)');
    doorShade.addColorStop(1, 'rgba(0,0,0,0.72)');
    ctx.fillStyle = doorShade; ctx.fillRect(0, 0, W, H);

    // Tall full-bleed raised oak panel moldings framing peephole
    ctx.strokeStyle = 'rgba(0,0,0,0.48)'; ctx.lineWidth = 8;
    ctx.strokeRect(86, 120, 784, 1660);
    ctx.strokeStyle = 'rgba(255,215,175,0.10)'; ctx.lineWidth = 3;
    ctx.strokeRect(102, 136, 752, 1628);

    const cx = 468, cy = 688;
    const R = framing === 'wide_ring' ? 300 : (framing === 'macro_grin' ? 326 : 312);

    // Mounting brass collar & 4 screws
    ctx.fillStyle = 'rgba(0,0,0,0.58)';
    ctx.beginPath(); ctx.arc(cx, cy + 14, R + 48, 0, Math.PI * 2); ctx.fill();
    const collarG = ctx.createRadialGradient(cx - 80, cy - 80, R - 40, cx, cy, R + 48);
    collarG.addColorStop(0, '#c89e3c'); collarG.addColorStop(0.6, '#765115'); collarG.addColorStop(1, '#261705');
    ctx.fillStyle = collarG; ctx.strokeStyle = INK; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(cx, cy, R + 44, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    [0.78, 2.35, 3.92, 5.5].forEach(ang => drawScrew(ctx, cx + Math.cos(ang) * (R + 30), cy + Math.sin(ang) * (R + 30), 7.5, ang));

    const bzG = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
    bzG.addColorStop(0, '#fef08a'); bzG.addColorStop(0.5, '#a16207'); bzG.addColorStop(1, '#451a03');
    ctx.fillStyle = bzG;
    ctx.beginPath(); ctx.arc(cx, cy, R + 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // 2. Clipped optical fisheye exterior hallway
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
    ctx.translate(cx, cy);
    if (dutchDeg) ctx.rotate((dutchDeg * Math.PI) / 180);

    const hGrad = ctx.createRadialGradient(0, -30, 26, 0, 0, R);
    if (isCrimson) { hGrad.addColorStop(0, '#62131c'); hGrad.addColorStop(0.72, '#23080e'); hGrad.addColorStop(1, '#080306'); }
    else { hGrad.addColorStop(0, '#5a4932'); hGrad.addColorStop(0.72, '#241f19'); hGrad.addColorStop(1, '#09070b'); }
    ctx.fillStyle = hGrad; ctx.fillRect(-R - 40, -R - 40, (R + 40) * 2, (R + 40) * 2);

    // Barrel-distorted hallway wall arcs & side doorframe curves (unmistakable peephole optics!)
    ctx.strokeStyle = 'rgba(0,0,0,0.48)'; ctx.lineWidth = 5;
    for (const sx of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(sx * 172, -R); ctx.quadraticCurveTo(sx * 282, 0, sx * 165, R); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(sx * 218, -R); ctx.quadraticCurveTo(sx * 308, 0, sx * 212, R); ctx.stroke();
    }
    // Curved ceiling/floor arc lines
    ctx.strokeStyle = 'rgba(0,0,0,0.34)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 440, 620, Math.PI * 1.25, Math.PI * 1.75); ctx.stroke();
    const topWash = ctx.createLinearGradient(0, -R, 0, -110);
    topWash.addColorStop(0, isCrimson ? 'rgba(239,68,68,0.50)' : 'rgba(253,224,71,0.34)');
    topWash.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = topWash; ctx.fillRect(-R, -R, R * 2, 200);

    // 3. Apply shot-specific framing transforms (kills 6-panel template recycling!)
    let offX = 0, coatY = 126, coatScale = 1.04, headY = -52, headScale = 1.15;
    if (framing === 'shoulder_macro') {
      offX = 56; coatY = -8; coatScale = 1.38; headY = -172; headScale = 1.02;
    } else if (framing === 'tight_eyes') {
      coatY = 198; coatScale = 1.26; headY = 10; headScale = 1.50;
    } else if (framing === 'dutch_close') {
      coatY = 152; coatScale = 1.14; headY = -36; headScale = 1.26;
    } else if (framing === 'macro_grin') {
      coatY = 148; coatScale = 1.18; headY = -28; headScale = 1.30;
    }

    // Textured matte burgundy wool trench coat (crisp pale knit collar rim separates dark hair!)
    ctx.save();
    ctx.translate(offX, coatY);
    ctx.scale(coatScale, coatScale);
    const coatG = ctx.createLinearGradient(-180, -40, 180, 180);
    coatG.addColorStop(0, '#852230'); coatG.addColorStop(0.55, '#5e1620'); coatG.addColorStop(1, '#340b11');
    ctx.fillStyle = coatG; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-210, 240); ctx.lineTo(-172, 22);
    ctx.quadraticCurveTo(-132, -38, -50, -44); ctx.lineTo(50, -44);
    ctx.quadraticCurveTo(132, -38, 172, 22); ctx.lineTo(210, 240);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Matte wool crosshatch proving completely DRY coat!
    ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 1.8;
    for (let wi = -158; wi <= 158; wi += 16) {
      ctx.beginPath(); ctx.moveTo(wi, -14); ctx.lineTo(wi - 14, 150); ctx.stroke();
    }
    ctx.fillStyle = '#471018';
    ctx.beginPath(); ctx.moveTo(-50, -44); ctx.lineTo(-12, 118); ctx.lineTo(-98, 52); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(50, -44); ctx.lineTo(12, 118); ctx.lineTo(98, 52); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Lighter heather-grey knit collar separating hair cleanly from burgundy lapels
    ctx.fillStyle = '#475569';
    ctx.beginPath(); ctx.moveTo(-36, -44); ctx.lineTo(0, 74); ctx.lineTo(36, -44); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(254,226,226,0.52)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-152, 22); ctx.quadraticCurveTo(-102, -18, -58, -24); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(152, 22); ctx.quadraticCurveTo(102, -18, 58, -24); ctx.stroke();
    ctx.restore();

    // 4. Maya's head
    drawPeepholeMayaFace(ctx, offX, headY, headScale, st, t, look);

    if (props.dryHighlight) {
      ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 6; ctx.setLineDash([12, 9]);
      ctx.beginPath(); ctx.arc(offX - 118, 62, 82, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    }

    // 5. Connected hands
    if (props.holdKey) {
      drawMayaKeyHandPinch(ctx, offX, 0, look);
    } else if (st === 'banging' || st === 'begging') {
      drawMayaGlassPalm(ctx, offX, 0);
    }

    // 6. Outer glass rain condensation beads + convex lens flare + chromatic rim edge tint
    ctx.fillStyle = 'rgba(224,242,254,0.38)';
    for (let i = 0; i < 16; i++) {
      const ang = i * 0.41 + 0.15;
      const rad = R - 16 - (i % 3) * 14;
      ctx.beginPath(); ctx.ellipse(Math.cos(ang) * rad, Math.sin(ang) * rad, 3.4, 6.2, 0, 0, Math.PI * 2); ctx.fill();
    }
    const fv = ctx.createRadialGradient(0, 0, R * 0.58, 0, 0, R);
    fv.addColorStop(0, 'rgba(0,0,0,0)'); fv.addColorStop(0.88, 'rgba(0,0,0,0.48)'); fv.addColorStop(1, 'rgba(0,0,0,0.84)');
    ctx.fillStyle = fv; ctx.fillRect(-R - 40, -R - 40, (R + 40) * 2, (R + 40) * 2);
    // Faint optical glass chromatic edge rim
    ctx.strokeStyle = 'rgba(56,189,248,0.20)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, 0, R - 4, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(0, 0, R - 26, Math.PI * 1.10, Math.PI * 1.44); ctx.stroke();
    ctx.restore();
  }

  // ---- SCENE 4: FULL-BLEED STORM WINDOW (deep casing, atmospheric lamp fog, wetMacro rain zoom!) ----
  function drawFrontdoorRainWindow(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const bolt = props.lightning && Math.sin(t * 9.5) > 0.72;
    const wetMacro = !!props.wetMacro;

    // Full-bleed midnight bedroom wall w/ wainscoting & baseboard (no blank void!)
    const wallG = ctx.createLinearGradient(0, 0, 0, H);
    wallG.addColorStop(0, '#091122'); wallG.addColorStop(0.65, '#121d33'); wallG.addColorStop(1, '#080c17');
    ctx.fillStyle = wallG; ctx.fillRect(0, 0, W, H);
    drawWallHatching(ctx, 0, 0, W, H, 0.16);
    // Subtle wainscot dado rail + lower wood paneling below window
    ctx.fillStyle = '#182235'; ctx.fillRect(0, 1218, W, 18);
    ctx.fillStyle = '#0d1526'; ctx.fillRect(0, 1236, W, H - 1236);
    for (let px = 40; px < W; px += 200) {
      ctx.strokeStyle = 'rgba(255,255,255,0.05)'; ctx.lineWidth = 3;
      ctx.strokeRect(px, 1272, 160, 460);
    }

    const wx = wetMacro ? 64 : 124, wy = wetMacro ? 300 : 368;
    const ww = wetMacro ? 812 : 692, wh = wetMacro ? 880 : 752;

    const skyG = ctx.createLinearGradient(0, wy, 0, wy + wh);
    skyG.addColorStop(0, bolt ? '#475c7e' : '#060f22');
    skyG.addColorStop(0.62, bolt ? '#2a3e5c' : '#0f213d');
    skyG.addColorStop(1, '#0a1527');
    ctx.fillStyle = skyG; ctx.fillRect(wx, wy, ww, wh);

    ctx.save();
    ctx.beginPath(); ctx.rect(wx, wy, ww, wh); ctx.clip();

    // Distant wet skyline apartments with warm specks
    [[wx - 10, wy + 310, 146], [wx + 138, wy + 240, 158], [wx + 304, wy + 290, 134],
     [wx + 444, wy + 228, 162], [wx + 610, wy + 278, 180]].forEach(([bx, by, bw], idx) => {
      ctx.fillStyle = '#050912'; ctx.fillRect(bx, by, bw, wy + wh - by);
      ctx.fillStyle = 'rgba(253,224,71,0.28)';
      for (let wi = 0; wi < 4; wi++) {
        if ((idx + wi) % 2 === 0) ctx.fillRect(bx + 18 + (wi % 3) * 38, by + 30 + Math.floor(wi / 2) * 44, 15, 22);
      }
    });

    // Empty wet asphalt street + misty atmospheric streetlamp fog cones extending all way down to sill!
    ctx.fillStyle = '#080e19'; ctx.fillRect(wx, wy + wh - 196, ww, 200);
    [wx + ww * 0.22, wx + ww * 0.78].forEach(lx => {
      ctx.fillStyle = '#182130';
      ctx.fillRect(lx - 6, wy + wh - 340, 12, 340);
      ctx.fillRect(lx - 6, wy + wh - 344, 48, 10);
      const lg = ctx.createRadialGradient(lx + 36, wy + wh - 332, 6, lx + 36, wy + wh - 140, 290);
      lg.addColorStop(0, 'rgba(253,224,71,0.88)');
      lg.addColorStop(0.35, 'rgba(253,224,71,0.24)');
      lg.addColorStop(1, 'rgba(253,224,71,0)');
      ctx.fillStyle = lg; ctx.fillRect(lx - 220, wy + wh - 420, 520, 440);
      ctx.fillStyle = 'rgba(253,224,71,0.24)';
      ctx.beginPath(); ctx.ellipse(lx + 24, wy + wh - 90, 98, 20, 0, 0, Math.PI * 2); ctx.fill();
    });

    // Heavy diagonal rain streaks
    ctx.strokeStyle = 'rgba(186,230,253,0.78)'; ctx.lineWidth = wetMacro ? 3.8 : 2.8;
    for (let i = 0; i < (wetMacro ? 96 : 74); i++) {
      const rx = wx + ((i * 47 + t * 320) % (ww + 140)) - 70;
      const ry = wy + ((i * 71 + t * 840) % (wh + 120)) - 60;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 28, ry + 78); ctx.stroke();
    }
    // Streaming droplets on outer glass
    ctx.fillStyle = 'rgba(224,242,254,0.58)';
    for (let i = 0; i < (wetMacro ? 48 : 34); i++) {
      const dx = wx + hash(i * 3.1) * ww;
      const dy = wy + ((hash(i * 7.7) * wh + t * (36 + hash(i) * 52)) % wh);
      ctx.beginPath(); ctx.ellipse(dx, dy, wetMacro ? 6 : 4, wetMacro ? 15 : 10, 0, 0, Math.PI * 2); ctx.fill();
    }
    if (bolt) {
      ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 6;
      ctx.shadowColor = '#7dd3fc'; ctx.shadowBlur = 16;
      ctx.beginPath(); ctx.moveTo(490, wy); ctx.lineTo(445, wy + 122); ctx.lineTo(506, wy + 206); ctx.lineTo(462, wy + 344); ctx.stroke();
      ctx.shadowBlur = 0;
    }
    ctx.restore();

    // Recessed window casing shadow + thick wood mullions + sill
    ctx.strokeStyle = '#070b14'; ctx.lineWidth = 34; ctx.strokeRect(wx, wy, ww, wh);
    ctx.strokeStyle = '#1f2b3d'; ctx.lineWidth = 22; ctx.strokeRect(wx, wy, ww, wh);
    if (!wetMacro) {
      ctx.lineWidth = 16;
      ctx.beginPath();
      ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh);
      ctx.moveTo(wx, wy + wh * 0.48); ctx.lineTo(wx + ww, wy + wh * 0.48);
      ctx.stroke();
    }
    for (const side of [-1, 1]) {
      const cx0 = side < 0 ? wx - 38 : wx + ww - 22;
      ctx.fillStyle = '#101829'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx0, wy - 28); ctx.lineTo(cx0 + 60, wy - 28);
      ctx.quadraticCurveTo(cx0 + (side < 0 ? 40 : 18), wy + 400, cx0 + (side < 0 ? 66 : -8), wy + wh + 62);
      ctx.lineTo(cx0 + (side < 0 ? -12 : 70), wy + wh + 62);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    drawWoodGrainRect(ctx, wx - 42, wy + wh, ww + 84, 44, '#241812', 'rgba(0,0,0,0.4)', 'rgba(255,210,160,0.08)', 8, false);
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.strokeRect(wx - 42, wy + wh, ww + 84, 44);
  }

  // ---- SCENE 5: SCULPTED HUMAN OTS HALLWAY (right-hand phone continuity + right-side chain + SPARE KEY!) ----
  function drawFrontdoorHallwayOts(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const flick = props.lightFlicker && Math.sin(t * 28) > 0.15;
    const bulbOn = !flick;
    const framing = props.framing || 'mid_shoulder';
    const isLookUp = framing === 'bulb_look_up';

    // 1. Perspective apartment hallway walls & ceiling
    const wallG = ctx.createLinearGradient(0, 0, 0, 1220);
    wallG.addColorStop(0, bulbOn ? '#1b2436' : '#080b14');
    wallG.addColorStop(1, bulbOn ? '#111826' : '#060810');
    ctx.fillStyle = wallG; ctx.fillRect(0, 0, W, 1220);
    drawWallHatching(ctx, 0, 0, W, 1220, 0.16);

    const doorShiftY = isLookUp ? 78 : 0;
    ctx.strokeStyle = 'rgba(0,0,0,0.52)'; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 210 + doorShiftY); ctx.lineTo(256, 354 + doorShiftY);
    ctx.moveTo(W, 190 + doorShiftY); ctx.lineTo(718, 354 + doorShiftY);
    ctx.moveTo(0, 1360 + doorShiftY); ctx.lineTo(256, 1178 + doorShiftY);
    ctx.moveTo(W, 1360 + doorShiftY); ctx.lineTo(718, 1178 + doorShiftY);
    ctx.stroke();

    drawWoodPlankFloor(ctx, 1178 + doorShiftY, '#1c130e', bulbOn ? '#2d1e15' : '#140b0e', 'rgba(0,0,0,0.48)');

    // 2. Ceiling pendant flush at y=0
    const bulbY = isLookUp ? 276 : 214;
    if (bulbOn) {
      const bg = ctx.createRadialGradient(488, bulbY, 18, 488, bulbY + 140, isLookUp ? 720 : 620);
      bg.addColorStop(0, 'rgba(253,224,71,0.42)'); bg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, 1220);
    }
    ctx.fillStyle = '#0f172a'; ctx.fillRect(456, 0, 64, 18);
    ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(488, 18); ctx.lineTo(488, bulbY - 32); ctx.stroke();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath(); ctx.moveTo(448, bulbY - 8); ctx.lineTo(528, bulbY - 8); ctx.lineTo(506, bulbY - 32); ctx.lineTo(470, bulbY - 32); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = bulbOn ? '#fef08a' : '#334155';
    ctx.beginPath(); ctx.arc(488, bulbY, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // 3. Paneled oak front door + consistent RIGHT-SIDE chain + left wall SPARE KEY plaque!
    ctx.fillStyle = '#120b08'; ctx.fillRect(256, 352 + doorShiftY, 462, 830);
    drawWoodGrainRect(ctx, 276, 372 + doorShiftY, 422, 804, bulbOn ? '#422719' : '#1d120e', 'rgba(0,0,0,0.34)', 'rgba(255,205,155,0.06)', 14, true);
    ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.strokeRect(276, 372 + doorShiftY, 422, 804);
    ctx.fillStyle = bulbOn ? '#2f1c12' : '#150e0b';
    ctx.fillRect(320, 418 + doorShiftY, 334, 210); ctx.strokeRect(320, 418 + doorShiftY, 334, 210);
    ctx.fillRect(320, 682 + doorShiftY, 152, 412); ctx.strokeRect(320, 682 + doorShiftY, 152, 412);
    ctx.fillRect(502, 682 + doorShiftY, 152, 412); ctx.strokeRect(502, 682 + doorShiftY, 152, 412);
    ctx.fillStyle = '#eab308'; ctx.beginPath(); ctx.arc(487, 520 + doorShiftY, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(239,68,68,0.52)'; ctx.fillRect(280, 1172 + doorShiftY, 414, 12);
    drawSecurityChainRight(ctx, 696, 686 + doorShiftY, props.chainState === 'latched', 0.88);
    // Consistent empty SPARE KEY wall plaque on left wall!
    drawKeyHookWall(ctx, 138, 698 + doorShiftY, false, false);

    // 4. Grounded sculpted HUMAN back-view protagonist (NO bell/cape blob! Tight mid-torso framing!)
    const px = framing === 'close_ots' ? 378 : (props.stepBack ? 352 : 362);
    const py = framing === 'close_ots' ? 684 : (isLookUp ? 786 : (props.stepBack ? 752 : 716));
    const sc = framing === 'close_ots' ? 1.12 : (props.stepBack ? 0.90 : 1.0);
    const breatheY = Math.sin(t * 3.8) * 3.5;

    ctx.save();
    ctx.translate(px, py + breatheY);
    ctx.scale(sc, sc);

    // Sculpted waist-tapered hoodie torso extending completely past bottom edge (y>1920, NEVER floating!)
    const torsoG = ctx.createLinearGradient(-220, 100, 220, 620);
    torsoG.addColorStop(0, '#24344f'); torsoG.addColorStop(0.45, '#151e31'); torsoG.addColorStop(1, '#090d18');
    ctx.fillStyle = torsoG; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-174, 1450);
    ctx.lineTo(-162, 232);
    ctx.quadraticCurveTo(-164, 134, -84, 118);
    ctx.lineTo(84, 118);
    ctx.quadraticCurveTo(164, 134, 162, 232);
    ctx.lineTo(174, 1450);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Seam folds & draped hoodie collar around natural neck
    ctx.strokeStyle = 'rgba(148,163,184,0.18)'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(-88, 132); ctx.quadraticCurveTo(-96, 320, -88, 720); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(88, 132); ctx.quadraticCurveTo(96, 320, 88, 720); ctx.stroke();
    ctx.fillStyle = '#1d2b45'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-98, 128); ctx.quadraticCurveTo(0, 186, 98, 128);
    ctx.quadraticCurveTo(60, 84, 0, 88); ctx.quadraticCurveTo(-60, 84, -98, 128);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Natural neck transition
    ctx.fillStyle = '#9c715c';
    ctx.fillRect(-34, 48, 68, 56);

    // Bent RIGHT forearm + hand visibly emerging outward to hold glowing smartphone in RIGHT hand!
    const phoneY = props.phoneUp ? -18 : 66;
    const phoneX = props.phoneUp ? 196 : 212;
    ctx.fillStyle = '#1f2e47'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(122, 148);
    ctx.quadraticCurveTo(212, 198, 226, 276);
    ctx.lineTo(phoneX + 34, phoneY + 130);
    ctx.lineTo(phoneX - 24, phoneY + 114);
    ctx.lineTo(148, 254);
    ctx.lineTo(94, 214);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Soft radial cyan screen-light spill across right shoulder & forearm (NO hard pointer line!)
    const screenSpill = ctx.createRadialGradient(phoneX, phoneY + 60, 12, phoneX - 40, phoneY + 90, 180);
    screenSpill.addColorStop(0, 'rgba(56,189,248,0.34)');
    screenSpill.addColorStop(0.5, 'rgba(56,189,248,0.12)');
    screenSpill.addColorStop(1, 'rgba(56,189,248,0)');
    ctx.fillStyle = screenSpill;
    ctx.beginPath(); ctx.arc(phoneX - 40, phoneY + 90, 180, 0, Math.PI * 2); ctx.fill();

    // Glowing phone held firmly in RIGHT hand!
    ctx.save();
    ctx.shadowColor = 'rgba(56,189,248,0.92)'; ctx.shadowBlur = 34;
    ctx.fillStyle = '#0f172a'; ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(phoneX - 36, phoneY, 72, 134, 14); ctx.fill(); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath(); ctx.roundRect(phoneX - 28, phoneY + 12, 56, 108, 8); ctx.fill();
    // Curled right hand & fingers wrapping right side & base of phone
    ctx.fillStyle = '#c89b7e'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.roundRect(phoneX - 18, phoneY + 104, 58, 38, 12); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(phoneX + 26, phoneY + 56, 18, 52, 8); ctx.fill(); ctx.stroke();

    // Left resting upper arm extending cleanly beside torso past jacket hem
    ctx.fillStyle = '#18243a'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-124, 142); ctx.quadraticCurveTo(-206, 224, -196, 620);
    ctx.lineTo(-144, 620); ctx.lineTo(-128, 232); ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Head with layered messy dark-brown hair catching right cyan phone rim + top warm bulb rim!
    ctx.fillStyle = '#c4987c';
    ctx.beginPath(); ctx.ellipse(76, -10, 12, 20, 0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1d1512';
    ctx.beginPath();
    ctx.ellipse(0, -18, 82, 98, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(120,90,72,0.42)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-42, -96); ctx.quadraticCurveTo(-24, -40, -34, 48); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(24, -100); ctx.quadraticCurveTo(44, -44, 34, 44); ctx.stroke();
    ctx.strokeStyle = 'rgba(56,189,248,0.72)'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.arc(0, -18, 80, -0.55, 0.85); ctx.stroke();
    if (bulbOn) {
      ctx.strokeStyle = 'rgba(253,224,71,0.48)';
      ctx.beginPath(); ctx.arc(0, -18, 80, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    }
    ctx.restore();
  }

  // ---- SCENE 6: BEDROOM CLOSET (shadowed recessed human eyes LOCKED at y=640 + pale gripping fingers!) ----
  function drawFrontdoorClosetSplit(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const crack = Math.max(0.16, Math.min(1.0, props.crack ?? 0.55));
    const framing = props.framing || 'wide_dark';
    const look = getStalkerLook();

    const wallG = ctx.createLinearGradient(0, 0, W, 1260);
    wallG.addColorStop(0, '#131f38'); wallG.addColorStop(0.5, '#1d1019'); wallG.addColorStop(1, '#2d0c13');
    ctx.fillStyle = wallG; ctx.fillRect(0, 0, W, 1260);
    drawWallHatching(ctx, 0, 0, W, 1260, 0.16);

    const rg = ctx.createRadialGradient(472, 700, 40, 472, 740, 680);
    rg.addColorStop(0, 'rgba(220,38,38,0.48)'); rg.addColorStop(0.55, 'rgba(127,29,29,0.22)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#181014'; ctx.fillRect(0, 1222, W, 38);
    drawWoodPlankFloor(ctx, 1260, '#1c1824', '#31151d', 'rgba(0,0,0,0.46)');
    const floorLight = ctx.createRadialGradient(220, 1460, 40, 480, 1520, 660);
    floorLight.addColorStop(0, 'rgba(125,211,252,0.22)'); floorLight.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = floorLight; ctx.fillRect(0, 1260, W, 660);

    ctx.save();
    if (framing === 'tight_crack') {
      ctx.translate(472, 640); ctx.scale(1.24, 1.24); ctx.translate(-472, -640);
    }

    ctx.fillStyle = '#22151a'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
    ctx.fillRect(198, 344, 548, 912); ctx.strokeRect(198, 344, 548, 912);
    ctx.fillStyle = '#030307'; ctx.fillRect(224, 370, 496, 874);
    ctx.fillStyle = '#171522';
    ctx.fillRect(224, 466, 496, 14);
    ctx.fillRect(262, 492, 92, 420); ctx.fillRect(592, 492, 96, 440);

    const gapW = 40 + crack * 144;
    const midX = 472;
    if (props.showEyes) {
      const headG = ctx.createRadialGradient(midX, 648, 12, midX, 650, 72);
      headG.addColorStop(0, 'rgba(42,24,28,0.68)'); headG.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = headG;
      ctx.beginPath(); ctx.ellipse(midX, 648, 56, 76, 0, 0, Math.PI * 2); ctx.fill();

      [[-24, look === 'uncanny' ? 3 : 0, 11, look === 'uncanny' ? 4.5 : 5.5],
       [24, 0, 11, look === 'uncanny' ? 7 : 5.5]].forEach(([ox, oy, rx, ry]) => {
        ctx.fillStyle = 'rgba(182,202,216,0.52)';
        ctx.beginPath(); ctx.ellipse(midX + ox, 640 + oy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0b1220';
        ctx.beginPath(); ctx.arc(midX + ox, 640 + oy, ry * 0.72, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = `rgba(255,90,90,${0.72 + 0.25 * Math.sin(t * 9)})`;
        ctx.beginPath(); ctx.arc(midX + ox - 1.5, 640 + oy - 1, 2.0, 0, Math.PI * 2); ctx.fill();
      });
    }

    // Louvered bi-fold closet door leaves (BOTH left & right brass knobs drawn consistently!)
    const leftEdge = midX - gapW / 2;
    const rightEdge = midX + gapW / 2;
    [[224, leftEdge - 224, 'left'], [rightEdge, 720 - rightEdge, 'right']].forEach(([dx, dw, side]) => {
      if (dw <= 6) return;
      drawWoodGrainRect(ctx, dx, 370, dw, 874, '#362328', 'rgba(0,0,0,0.3)', 'rgba(255,210,190,0.08)', 8, true);
      ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.strokeRect(dx, 370, dw, 874);
      ctx.save(); ctx.beginPath(); ctx.rect(dx + 16, 424, Math.max(0, dw - 32), 750); ctx.clip();
      for (let sy = 438; sy < 1150; sy += 26) {
        ctx.fillStyle = 'rgba(0,0,0,0.44)'; ctx.fillRect(dx + 16, sy, dw - 32, 9);
        ctx.fillStyle = 'rgba(255,215,205,0.08)'; ctx.fillRect(dx + 16, sy + 9, dw - 32, 4);
      }
      ctx.restore();
      const kx = side === 'left' ? (dx + dw - 24) : (dx + 24);
      if (dw > 36) {
        ctx.fillStyle = '#d4af37'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(kx, 804, 11.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    });

    // Tapered anatomical curved pale fingers curling around inner RIGHT louvered door edge (y=688..768!)
    if (crack >= 0.55) {
      const fBase = look === 'uncanny' ? '#8c9684' : '#be9f91';
      const fShade = look === 'uncanny' ? '#586054' : '#7a5c50';
      const lengths = [26, 32, 30, 23];
      const yOffsets = [688, 709, 731, 753];
      // Cast shadow on louvered wood beneath fingers
      ctx.fillStyle = 'rgba(0,0,0,0.52)';
      lengths.forEach((len, fi) => {
        ctx.beginPath(); ctx.roundRect(rightEdge - 4, yOffsets[fi] + 4, len + 2, 14, [3, 8, 8, 3]); ctx.fill();
      });
      lengths.forEach((len, fi) => {
        const fy = yOffsets[fi];
        const fg = ctx.createLinearGradient(rightEdge - 8, fy, rightEdge + len, fy);
        fg.addColorStop(0, fShade); fg.addColorStop(0.55, fBase); fg.addColorStop(1, '#d8c2b6');
        ctx.fillStyle = fg; ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(rightEdge - 6, fy + 1);
        ctx.lineTo(rightEdge + len - 7, fy + 2);
        ctx.quadraticCurveTo(rightEdge + len + 2, fy + 7.5, rightEdge + len - 7, fy + 13);
        ctx.lineTo(rightEdge - 6, fy + 14);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Knuckle crease & faint fingernail
        ctx.strokeStyle = 'rgba(40,20,18,0.48)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(rightEdge + len * 0.45, fy + 3); ctx.lineTo(rightEdge + len * 0.45, fy + 12); ctx.stroke();
        ctx.fillStyle = 'rgba(248,238,232,0.55)';
        ctx.beginPath(); ctx.roundRect(rightEdge + len - 13, fy + 4, 6, 7, 2); ctx.fill();
      });
    }

    ctx.strokeStyle = 'rgba(239,68,68,0.82)'; ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(leftEdge, 370); ctx.lineTo(leftEdge, 1244);
    ctx.moveTo(rightEdge, 370); ctx.lineTo(rightEdge, 1244);
    ctx.stroke();
    ctx.restore();

    // Grounded protagonist shoulder silhouette turning back in shock on turning_ots
    if (framing === 'turning_ots') {
      ctx.fillStyle = '#10182a'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(-20, 1920); ctx.lineTo(-20, 990);
      ctx.quadraticCurveTo(108, 1004, 184, 1218); ctx.lineTo(258, 1920);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(239,68,68,0.62)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(92, 1020); ctx.quadraticCurveTo(154, 1110, 184, 1218); ctx.stroke();
    }
  }

  // ---- SCENE 7: FULL-BLEED ATMOSPHERIC DILEMMA BACKDROP (blurred door/peephole vs crimson closet!) ----
  function drawFrontdoorDilemmaBackdrop(ctx, beat, clip, p, t) {
    // Left half: storm-blue full-bleed woodgrain apartment door + glowing peephole + under-door glow
    drawWoodGrainRect(ctx, 0, 0, W / 2, H, '#122138', 'rgba(0,0,0,0.34)', 'rgba(125,211,252,0.06)', 16, true);
    const lg = ctx.createRadialGradient(220, 560, 40, 220, 740, 720);
    lg.addColorStop(0, 'rgba(56,189,248,0.28)'); lg.addColorStop(1, 'rgba(4,9,18,0.78)');
    ctx.fillStyle = lg; ctx.fillRect(0, 0, W / 2, H);
    ctx.strokeStyle = 'rgba(56,189,248,0.36)'; ctx.lineWidth = 6;
    ctx.strokeRect(58, 320, 412, 1060);
    ctx.beginPath(); ctx.arc(264, 540, 56, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(253,224,71,0.22)'; ctx.beginPath(); ctx.arc(264, 540, 40, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(125,211,252,0.20)'; ctx.lineWidth = 2;
    for (let i = 0; i < 26; i++) {
      const rx = (i * 29 + t * 96) % (W / 2);
      const ry = (i * 83 + t * 340) % H;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 14, ry + 48); ctx.stroke();
    }

    // Right half: dark crimson louvered closet doors parted along glowing red crack w/ faint eyes
    drawWoodGrainRect(ctx, W / 2, 0, W / 2, H, '#240b12', 'rgba(0,0,0,0.36)', 'rgba(239,68,68,0.06)', 16, true);
    const rg = ctx.createRadialGradient(740, 660, 40, 740, 760, 720);
    rg.addColorStop(0, 'rgba(220,38,38,0.34)'); rg.addColorStop(1, 'rgba(8,3,6,0.82)');
    ctx.fillStyle = rg; ctx.fillRect(W / 2, 0, W / 2, H);
    // Faint louvers
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    for (let sy = 260; sy < 1520; sy += 34) {
      ctx.fillRect(W / 2 + 24, sy, 130, 10);
      ctx.fillRect(W / 2 + 318, sy, 180, 10);
    }
    ctx.fillStyle = '#040205'; ctx.fillRect(W * 0.65, 220, 96, 1380);
    const pulse = 0.42 + 0.18 * Math.sin(t * 5);
    ctx.strokeStyle = `rgba(239,68,68,${pulse + 0.25})`; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(W * 0.65, 220); ctx.lineTo(W * 0.65, 1600); ctx.moveTo(W * 0.65 + 96, 220); ctx.lineTo(W * 0.65 + 96, 1600); ctx.stroke();
    ctx.fillStyle = `rgba(186,214,228,${pulse})`;
    ctx.beginPath(); ctx.ellipse(W * 0.65 + 30, 640, 10, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(W * 0.65 + 66, 640, 10, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `rgba(255,90,90,${pulse + 0.2})`;
    ctx.beginPath(); ctx.arc(W * 0.65 + 30, 640, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(W * 0.65 + 66, 640, 2.2, 0, Math.PI * 2); ctx.fill();

    // Subtle split divider line
    ctx.strokeStyle = 'rgba(248,250,252,0.16)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.stroke();
  }

  function drawFrontDoorScene(ctx, scene, beat, clip, beatProgress, globalTime) {
    switch (scene) {
      case 'frontdoor_apartment_door':
        drawFrontdoorApartmentDoor(ctx, beat, clip, beatProgress, globalTime);
        return true;
      case 'frontdoor_phone_call':
        drawFrontdoorPhoneCall(ctx, beat, clip, beatProgress, globalTime);
        return true;
      case 'frontdoor_peephole_maya':
        drawFrontdoorPeepholeMaya(ctx, beat, clip, beatProgress, globalTime);
        return true;
      case 'frontdoor_rain_window':
        drawFrontdoorRainWindow(ctx, beat, clip, beatProgress, globalTime);
        return true;
      case 'frontdoor_hallway_ots':
        drawFrontdoorHallwayOts(ctx, beat, clip, beatProgress, globalTime);
        return true;
      case 'frontdoor_closet_split':
        drawFrontdoorClosetSplit(ctx, beat, clip, beatProgress, globalTime);
        return true;
      case 'frontdoor_dilemma_backdrop':
        drawFrontdoorDilemmaBackdrop(ctx, beat, clip, beatProgress, globalTime);
        return true;
      default:
        return false;
    }
  }

  global.HorrorFrontDoorScenes = { drawFrontDoorScene };
})(window);
