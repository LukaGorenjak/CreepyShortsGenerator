// ============================================================================
// BEHIND THE LATCH v8.5.0 — Pure 2D Animated Graphic-Novel Vector Scenes
//   THE STAIRCASE (2:36 A.M.) — Intimate Domestic Cold-Paradox 50/50 Dilemma
//   100% hand-crafted inked 2D canvas animation (ZERO static AI JPEG plates):
//     - Bold #06080f ink contours, wood-grain planks, wall crosshatching
//     - Full-bleed 9:16 two-story suburban house (zero black void bands)
//     - Real 30fps character/prop/environment animation on EVERY beat:
//         #01 Warm amber glow up oak stairs + living shadow -> Kitchen Mom glimpse
//         #02 Master bedroom door physically creaking 7" ajar + trembling fingers
//         #03 Sculpted back-view OTS protagonist trapped between stairs & bedroom
//         #04 Kitchen Mom calling up w/ waving hand, speaking mouth & groceries
//         #05 Taut locked brass security chain macro + groceries beside door cut
//         #06 Unblinking Kitchen Mom staring straight UP beneath swinging pendant
//         #07 Bedroom Mom pleading through cracked door w/ animated mouth & hand
//         #08 Close OTS protagonist gripping oak banister rail before dog test
//         #09 Acoustic shout rings calling test -> Kitchen Mom freezing silent
//         #10 Crimson-lit Kitchen Mom gripping newel post snarling dodge
//         #11 Emerald relief "Biscuit!" -> OTS protagonist stepping toward bedroom
//         #12 Socked foot stepping forward -> dripping muddy rubber rain boots!
//         #13 Caught Bedroom Mom snapping cold & unblinking under crimson wash
//         #14 Wide-open 2nd-floor window w/ whipping sheer curtains & boot trail
//         #15 Dropped grocery bag + spilling milk -> Mom climbing stairs step-by-step
//         #16 Split landing standoff: warm stairs LEFT vs cracked crimson door RIGHT
//         #17 Pure vector split backdrop pixel-locked to SPLIT_X = 468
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

  // ---- TEXTURE, WOODGRAIN, HATCHING & OVERLAY HELPERS ----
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
      ctx.lineWidth = 1.2 + r * 2.4;
      ctx.beginPath();
      if (vertical !== false) {
        const lx = x + (i / n) * w + (r - 0.5) * 16;
        ctx.moveTo(lx, y);
        ctx.bezierCurveTo(
          lx + (r2 - 0.5) * 24, y + h * 0.33,
          lx - (r - 0.5) * 22, y + h * 0.66,
          lx + (r2 - 0.5) * 12, y + h
        );
      } else {
        const ly = y + (i / n) * h + (r - 0.5) * 14;
        ctx.moveTo(x, ly);
        ctx.bezierCurveTo(
          x + w * 0.33, ly + (r2 - 0.5) * 14,
          x + w * 0.66, ly - (r - 0.5) * 12,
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
    ctx.lineWidth = 1.6;
    const n = count || 58;
    for (let i = 0; i < n; i++) {
      const rx = x + hash(i * 3.7 + 1.3 + x * 0.03) * w;
      const ry = y + hash(i * 9.1 + 0.7 + y * 0.03) * h;
      const len = 28 + hash(i * 5.3) * 66;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - len * 0.24, ry + len);
      ctx.stroke();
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

  function drawRainStreaks(ctx, t, x0, y0, w, h, count, alpha, slant) {
    ctx.save();
    ctx.beginPath(); ctx.rect(x0, y0, w, h); ctx.clip();
    const cnt = count || 54;
    const al = alpha ?? 0.34;
    const dx = slant ?? -22;
    ctx.lineCap = 'round';
    for (let i = 0; i < cnt; i++) {
      const depth = hash(i * 19.7 + 0.4);
      const speed = 1350 + depth * 980;
      const len = 34 + depth * 56;
      const rx = x0 + ((hash(i * 7.3) * (w + 180) + t * (dx * 6.5)) % (w + 180) + (w + 180)) % (w + 180) - 90;
      const ry = y0 + ((hash(i * 13.1) * (h + 160) + t * speed) % (h + 160)) - 80;
      ctx.strokeStyle = `rgba(186,230,253,${(al * (0.35 + 0.65 * depth)).toFixed(3)})`;
      ctx.lineWidth = 1.2 + depth * 1.4;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx + dx * (len / 70), ry + len);
      ctx.stroke();
    }
    ctx.restore();
  }

  // ---- CONSISTENT 40s MOTHER FACE & BUST RIG ----
  // outfit: 'cardigan' (warm mustard Kitchen Mom) | 'robe' (slate-navy Bedroom Mom)
  function drawVectorMomFace(ctx, fx, fy, sc, state, t, look, outfit) {
    ctx.save();
    const shudder = (state === 'snarl_dodge' || state === 'caught_freeze') ? Math.sin(t * 28) * 1.2 : 0;
    ctx.translate(fx + shudder, fy);
    ctx.scale(sc, sc);

    const isUnsettling = state === 'snarl_dodge' || state === 'bag_drop_climb';
    if (isUnsettling && look === 'uncanny' && global.HorrorCharacters && global.HorrorCharacters.drawUncannyUnhumanHead) {
      global.HorrorCharacters.drawUncannyUnhumanHead(ctx, 0, 2, 1.0, {
        t, eyeState: 'wide', mouthState: 'grin', rimColor: '#ef4444'
      });
      ctx.restore();
      return;
    }

    const isRobe = outfit === 'robe';
    const isRed = state === 'snarl_dodge' || state === 'caught_danger';
    const isGrin = state === 'bag_drop_climb';
    const isOk = state === 'passed_relief';
    const isSpeaking = state === 'calling_up' || state === 'calling_glimpse' || state === 'pleading_mom' || state === 'passed_relief' || state === 'snarl_dodge';
    const isFrozen = state === 'listening_freeze' || state === 'unblinking_below' || state === 'caught_freeze' || state === 'caught_danger';

    if (isGrin) ctx.rotate(0.05);
    else if (isRed) ctx.rotate(-0.035);

    // 1. Wavy layered auburn-brown shoulder-length hair BEHIND head & shoulders
    ctx.fillStyle = isRed ? '#2a1210' : (isRobe ? '#241819' : '#3a2217');
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(-88, -28);
    ctx.bezierCurveTo(-112, 34, -108, 118, -88, 168);
    ctx.lineTo(-56, 154);
    ctx.lineTo(56, 154);
    ctx.lineTo(88, 168);
    ctx.bezierCurveTo(108, 118, 112, 34, 88, -28);
    ctx.bezierCurveTo(84, -112, 46, -134, 0, -134);
    ctx.bezierCurveTo(-46, -134, -84, -112, -88, -28);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // 2. Grounded shoulders + mustard knit cardigan OR slate-navy quilted bathrobe
    const clothG = ctx.createLinearGradient(-150, 96, 150, 260);
    if (isRobe) {
      clothG.addColorStop(0, '#3b5272'); clothG.addColorStop(0.55, '#25364f'); clothG.addColorStop(1, '#121b2b');
    } else {
      clothG.addColorStop(0, '#d49a35'); clothG.addColorStop(0.55, '#a8701d'); clothG.addColorStop(1, '#5c3c0e');
    }
    ctx.fillStyle = clothG;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-162, 248);
    ctx.quadraticCurveTo(-148, 122, -54, 96);
    ctx.lineTo(54, 96);
    ctx.quadraticCurveTo(148, 122, 162, 248);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Cream inner tee / quilted robe lapels
    ctx.fillStyle = isRobe ? '#1e2c42' : '#e5dfd3';
    ctx.beginPath();
    ctx.moveTo(-36, 96); ctx.lineTo(0, 178); ctx.lineTo(36, 96); ctx.closePath();
    ctx.fill(); ctx.stroke();

    if (!isRobe) {
      // Subtle cardigan buttons & vertical knit ribbing
      ctx.fillStyle = '#452b0a';
      ctx.beginPath(); ctx.arc(0, 190, 5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(0, 222, 5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(69,43,10,0.28)'; ctx.lineWidth = 2.4;
      for (const sx of [-98, -72, 72, 98]) {
        ctx.beginPath(); ctx.moveTo(sx, 118); ctx.lineTo(sx * 1.08, 240); ctx.stroke();
      }
    } else {
      // Soft padded collar fold
      ctx.strokeStyle = 'rgba(186,230,253,0.26)'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(-48, 102); ctx.quadraticCurveTo(-22, 150, 0, 184); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(48, 102); ctx.quadraticCurveTo(22, 150, 0, 184); ctx.stroke();
    }

    // Neck + soft collarbone shadow
    ctx.fillStyle = isGrin ? '#8c949e' : (isRed ? '#a87d68' : '#c0937a');
    ctx.fillRect(-26, 56, 52, 56);
    ctx.fillStyle = 'rgba(0,0,0,0.36)';
    ctx.beginPath(); ctx.ellipse(0, 74, 28, 14, 0, 0, Math.PI * 2); ctx.fill();

    // 3. Sculpted oval-heart 40s face (no harsh cheek bruise ovals!)
    const fg = ctx.createRadialGradient(-18, -22, 14, 0, 8, 118);
    if (isGrin) {
      fg.addColorStop(0, '#d6b6a5'); fg.addColorStop(0.68, '#9f7667'); fg.addColorStop(1, '#4f2c2a');
    } else if (isRed) {
      fg.addColorStop(0, '#e0a28d'); fg.addColorStop(0.68, '#a46458'); fg.addColorStop(1, '#54262a');
    } else if (isRobe) {
      fg.addColorStop(0, '#d9baa9'); fg.addColorStop(0.7, '#b58d7a'); fg.addColorStop(1, '#6f5147');
    } else {
      fg.addColorStop(0, '#e6be9e'); fg.addColorStop(0.7, '#c29272'); fg.addColorStop(1, '#7c533c');
    }
    ctx.fillStyle = fg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(-66, -34);
    ctx.bezierCurveTo(-70, 18, -56, 68, -28, 94);
    ctx.quadraticCurveTo(0, 110, 28, 94);
    ctx.bezierCurveTo(56, 68, 70, 18, 66, -34);
    ctx.bezierCurveTo(64, -96, 34, -112, 0, -112);
    ctx.bezierCurveTo(-34, -112, -64, -96, -66, -34);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Delicate cheekbone contours
    ctx.strokeStyle = isGrin ? 'rgba(20,10,18,0.28)' : 'rgba(92,48,36,0.22)';
    ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-50, 18); ctx.quadraticCurveTo(-44, 42, -28, 58);
    ctx.moveTo(50, 18); ctx.quadraticCurveTo(44, 42, 28, 58);
    ctx.stroke();

    // 4. Layered wavy side-parted auburn-brown hair framing forehead & cheeks
    ctx.fillStyle = isRed ? '#2a1210' : (isRobe ? '#241819' : '#3a2217');
    ctx.strokeStyle = INK; ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(-76, -12);
    ctx.bezierCurveTo(-80, -88, -44, -126, 4, -126);
    ctx.bezierCurveTo(50, -126, 82, -88, 76, -12);
    ctx.lineTo(66, 26); ctx.quadraticCurveTo(58, -36, 34, -56);
    ctx.quadraticCurveTo(10, -72, -16, -54);
    ctx.quadraticCurveTo(-50, -36, -66, 28);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Rim sheen highlight separating hair cleanly from dark backgrounds
    ctx.strokeStyle = isOk ? 'rgba(110,231,183,0.44)' : (isRed || isGrin ? 'rgba(252,165,165,0.40)' : (isRobe ? 'rgba(186,230,253,0.34)' : 'rgba(254,240,138,0.36)'));
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, -44, 78, Math.PI * 1.16, Math.PI * 1.84); ctx.stroke();

    // 5. Eyes (natural single blink ONLY on warm calling beats; zero blink on creepy/caught states!)
    const blinkWave = (state === 'calling_up' || state === 'calling_glimpse') ? ((t * 0.42) % 1.0) : 0;
    const isBlinking = blinkWave > 0.94;
    const dartX = state === 'listening_freeze' ? Math.sin(t * 2.5) * 4.5 : 0;
    const eyeY = -12;

    for (const side of [-1, 1]) {
      const ex = side * 27;
      const creepy = isGrin || state === 'unblinking_below' || isRed || state === 'caught_freeze';
      const sg = ctx.createRadialGradient(ex, eyeY, 2, ex, eyeY, 26);
      sg.addColorStop(0, creepy ? 'rgba(20,6,18,0.78)' : 'rgba(55,28,22,0.32)');
      sg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.ellipse(ex, eyeY + 2, 25, 16, 0, 0, Math.PI * 2); ctx.fill();

      if (isBlinking) {
        ctx.strokeStyle = INK; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(ex - 17, eyeY + 2); ctx.quadraticCurveTo(ex, eyeY + 7, ex + 17, eyeY + 2); ctx.stroke();
      } else {
        const eh = (isGrin || state === 'unblinking_below' || state === 'caught_danger' || state === 'pleading_mom') ? 12.2 : 9.6;
        ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(ex - 18, eyeY + 1);
        ctx.quadraticCurveTo(ex, eyeY - eh - 2, ex + 18, eyeY + 1);
        ctx.quadraticCurveTo(ex, eyeY + eh + 1, ex - 18, eyeY + 1);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        if (creepy) {
          ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(ex - 16, eyeY + 1); ctx.lineTo(ex - 8, eyeY - 1); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(ex + 16, eyeY + 2); ctx.lineTo(ex + 8, eyeY - 1); ctx.stroke();
          ctx.fillStyle = '#94c0be';
          ctx.beginPath(); ctx.arc(ex + dartX, eyeY, 8.2, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#020617';
          ctx.beginPath(); ctx.arc(ex + dartX, eyeY, 2.6, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(ex + dartX - 2.4, eyeY - 2.4, 2.0, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.fillStyle = '#3c2519';
          ctx.beginPath(); ctx.arc(ex + dartX, eyeY + 1, 7.2, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#020617';
          ctx.beginPath(); ctx.arc(ex + dartX, eyeY + 1, 3.8, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(ex + dartX - 2.0, eyeY - 1.8, 2.0, 0, Math.PI * 2); ctx.fill();
        }

        // Crisp upper lash line
        ctx.strokeStyle = INK; ctx.lineWidth = 4.6; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(ex - 19, eyeY + 1);
        ctx.quadraticCurveTo(ex, eyeY - eh - 3, ex + 19, eyeY + 1);
        ctx.stroke();
      }

      // Expressive brows
      ctx.strokeStyle = '#24140e'; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
      ctx.beginPath();
      if (state === 'pleading_mom' || state === 'passed_relief') {
        ctx.moveTo(ex - side * 17, eyeY - 30); ctx.quadraticCurveTo(ex, eyeY - 24, ex + side * 16, eyeY - 19);
      } else if (isRed) {
        ctx.moveTo(ex - side * 18, eyeY - 19); ctx.lineTo(ex + side * 17, eyeY - 29);
      } else if (isGrin) {
        ctx.moveTo(ex - side * 18, eyeY - 23); ctx.quadraticCurveTo(ex, eyeY - 34, ex + side * 16, eyeY - 29);
      } else if (isFrozen) {
        ctx.moveTo(ex - 17, eyeY - 23); ctx.lineTo(ex + 17, eyeY - 23);
      } else {
        ctx.moveTo(ex - 17, eyeY - 25); ctx.quadraticCurveTo(ex, eyeY - 30, ex + 17, eyeY - 25);
      }
      ctx.stroke();
    }

    // 6. Nose
    ctx.strokeStyle = isGrin ? '#4b5563' : '#734b3a'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(-1, -6); ctx.quadraticCurveTo(-6, 18, -2, 28); ctx.stroke();
    ctx.fillStyle = 'rgba(30,14,12,0.44)';
    ctx.beginPath(); ctx.ellipse(-4.5, 30, 3.8, 2.0, 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(4.5, 30, 3.8, 2.0, -0.2, 0, Math.PI * 2); ctx.fill();

    // 7. Animated Mouth
    if (isGrin) {
      ctx.fillStyle = '#20070c'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-48, 48); ctx.quadraticCurveTo(0, 96, 48, 48); ctx.quadraticCurveTo(0, 62, -48, 48);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      for (let ti = -4; ti <= 4; ti++) {
        const tx = ti * 8.6;
        ctx.fillStyle = Math.abs(ti) === 4 ? '#c7b897' : '#efe7d2';
        ctx.strokeStyle = '#3b201b'; ctx.lineWidth = 1.2;
        ctx.fillRect(tx - 4.0, 54 + Math.abs(ti) * 1.0, 8.0, 14 - Math.abs(ti) * 0.8);
        ctx.strokeRect(tx - 4.0, 54 + Math.abs(ti) * 1.0, 8.0, 14 - Math.abs(ti) * 0.8);
      }
      ctx.strokeStyle = 'rgba(18,8,12,0.62)'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(-32, 22); ctx.quadraticCurveTo(-48, 42, -52, 60); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(32, 22); ctx.quadraticCurveTo(48, 42, 52, 60); ctx.stroke();
    } else if (state === 'pleading_mom' || state === 'passed_relief') {
      // Worried downturned trembling mouth (clearly panicked & pleading, never smiling!)
      const open = 4 + Math.abs(Math.sin(t * 21)) * 9;
      ctx.fillStyle = '#2b0d13'; ctx.strokeStyle = INK; ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(-22, 60);
      ctx.quadraticCurveTo(0, 44, 22, 60);
      ctx.quadraticCurveTo(0, 58 + open * 0.9, -22, 60);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    } else if (isSpeaking) {
      const open = 4 + Math.abs(Math.sin(t * 20.5)) * (isRed ? 15 : 12);
      ctx.fillStyle = '#2b0d13'; ctx.strokeStyle = INK; ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(-24, 52);
      ctx.quadraticCurveTo(0, 52 - open * 0.35, 24, 52);
      ctx.quadraticCurveTo(0, 52 + open * 1.25, -24, 52);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(-16, 49, 32, Math.min(6, open * 0.44));
    } else if (isFrozen) {
      ctx.strokeStyle = INK; ctx.lineWidth = 3.8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-22, 54); ctx.quadraticCurveTo(0, 52, 22, 54); ctx.stroke();
    } else {
      ctx.strokeStyle = INK; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-22, 52); ctx.quadraticCurveTo(0, 64, 22, 52); ctx.stroke();
    }

    ctx.restore();
  }

  // ---- GROCERY BAG & MILK JUG PROP ----
  function drawGroceryBagAndMilk(ctx, x, y, sc, tipped, spillAmt) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sc || 1, sc || 1);

    // Contact shadow
    ctx.fillStyle = 'rgba(0,0,0,0.52)';
    ctx.beginPath(); ctx.ellipse(0, 58, tipped ? 102 : 64, 18, 0, 0, Math.PI * 2); ctx.fill();

    // Spreading spilled white milk puddle!
    if (spillAmt && spillAmt > 0.02) {
      const sw = 34 + spillAmt * 110;
      const sh = 12 + spillAmt * 28;
      ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(72 + spillAmt * 28, 60, sw, sh, 0.05, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    ctx.save();
    if (tipped) {
      ctx.translate(18, 32);
      ctx.rotate(1.22);
    }

    // White plastic milk jug peeking out of top
    ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(6, -98, 42, 64, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2563eb'; ctx.fillRect(14, -108, 22, 12); ctx.strokeRect(14, -108, 22, 12);
    // Green celery leaves
    ctx.fillStyle = '#15803d';
    ctx.beginPath(); ctx.ellipse(-22, -78, 12, 26, -0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Folded kraft brown paper grocery bag
    const bg = ctx.createLinearGradient(-46, -54, 48, 56);
    bg.addColorStop(0, '#c08e5a'); bg.addColorStop(0.55, '#926234'); bg.addColorStop(1, '#593718');
    ctx.fillStyle = bg; ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(-48, -56); ctx.lineTo(48, -56); ctx.lineTo(42, 56); ctx.lineTo(-42, 56);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Crumple fold creases
    ctx.strokeStyle = 'rgba(40,22,8,0.45)'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(-22, -46); ctx.lineTo(-10, 48); ctx.moveTo(18, -50); ctx.lineTo(8, 36); ctx.stroke();

    ctx.restore();
    ctx.restore();
  }

  // ---- SCULPTED BACK-VIEW OTS PROTAGONIST ----
  function drawVectorOtsProtagonist(ctx, opts, p, t) {
    const o = opts || {};
    const stepRight = !!o.stepRight;
    const shoutTest = !!o.shoutTest;
    const sc = o.scale ?? 1.0;
    const px = (o.x ?? 380) + (stepRight ? easeOutCubic(p) * 110 : 0);
    const py = (o.y ?? 778) + Math.sin(t * 3.6) * 3.5;

    ctx.save();
    ctx.translate(px, py);
    ctx.scale(sc, sc);

    // Sculpted waist-tapered navy sleep-hoodie w/ distinct sleeves & pants transition!
    const tg = ctx.createLinearGradient(-160, 90, 160, 560);
    tg.addColorStop(0, '#263857'); tg.addColorStop(0.45, '#131d31'); tg.addColorStop(1, '#0a101d');
    ctx.fillStyle = tg; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-138, 520);
    ctx.lineTo(-152, 218);
    ctx.quadraticCurveTo(-154, 116, -76, 102);
    ctx.lineTo(76, 102);
    ctx.quadraticCurveTo(154, 116, 152, 218);
    ctx.lineTo(138, 520);
    ctx.quadraticCurveTo(0, 540, -138, 520);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Solid filled dark sweatpants pelvis & legs (ZERO background cutout gap between thighs!)
    ctx.fillStyle = '#0b1120'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-132, 504);
    ctx.lineTo(132, 504);
    ctx.lineTo(148, 1300);
    ctx.lineTo(16, 1300);
    ctx.lineTo(0, 680);
    ctx.lineTo(-16, 1300);
    ctx.lineTo(-148, 1300);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Subtle center seam highlight & fabric folds
    ctx.strokeStyle = 'rgba(148,163,184,0.14)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 520); ctx.lineTo(0, 680); ctx.stroke();

    // Hoodie fold creases & ribbed waist hem
    ctx.strokeStyle = 'rgba(0,0,0,0.48)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-82, 148); ctx.quadraticCurveTo(-74, 340, -86, 512); ctx.moveTo(82, 148); ctx.quadraticCurveTo(74, 340, 86, 512); ctx.stroke();
    ctx.fillStyle = '#0e1627'; ctx.fillRect(-138, 494, 276, 28); ctx.strokeRect(-138, 494, 276, 28);

    // Warm left amber rim (from stairs) + cool right blue rim (from bedroom)
    ctx.strokeStyle = 'rgba(253,224,71,0.34)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-144, 206); ctx.quadraticCurveTo(-138, 124, -74, 106); ctx.stroke();
    ctx.strokeStyle = 'rgba(186,230,253,0.32)';
    ctx.beginPath(); ctx.moveTo(74, 106); ctx.quadraticCurveTo(138, 124, 144, 206); ctx.stroke();

    // Draped hood on back
    ctx.fillStyle = '#1c2b45'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-88, 112); ctx.quadraticCurveTo(0, 178, 88, 112);
    ctx.quadraticCurveTo(50, 72, 0, 76); ctx.quadraticCurveTo(-50, 72, -88, 112);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Neck & messy dark back-of-head hair
    ctx.fillStyle = '#8d6451'; ctx.fillRect(-28, 40, 56, 48);
    ctx.fillStyle = '#090d17'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, -14, 70, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(253,224,71,0.28)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, -14, 66, Math.PI * 1.12, Math.PI * 1.56); ctx.stroke();

    // Shout acoustic wave arcs down stairs when calling out dog test!
    if (shoutTest) {
      ctx.strokeStyle = `rgba(250,204,21,${(0.45 + 0.35 * Math.sin(t * 14)).toFixed(3)})`;
      ctx.lineWidth = 4; ctx.lineCap = 'round';
      for (let i = 1; i <= 3; i++) {
        const rad = 28 + i * 24 + ((t * 50) % 20);
        ctx.beginPath(); ctx.arc(-90, -12, rad, Math.PI * 0.72, Math.PI * 1.28); ctx.stroke();
      }
    }

    ctx.restore();
  }

  // ---- REALISTIC BRASS SECURITY CHAIN (latch-mounted, ZERO '00' glyphs!) ----
  function drawBrassSecurityChain(ctx, x, y, locked, sc) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sc || 1, sc || 1);

    // Wall jamb mounting plate (left side)
    ctx.fillStyle = '#926215'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.roundRect(-170, -24, 52, 68, 8); ctx.fill(); ctx.stroke();
    // 2 brass screw heads
    for (const sy of [-8, 28]) {
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.arc(-144, sy, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    // Long horizontal brass slide track mounted on oak door (right side)
    const tg = ctx.createLinearGradient(0, -22, 0, 22);
    tg.addColorStop(0, '#fef08a'); tg.addColorStop(0.5, '#b45309'); tg.addColorStop(1, '#451a03');
    ctx.fillStyle = tg;
    ctx.beginPath(); ctx.roundRect(-36, -24, 240, 48, 12); ctx.fill(); ctx.stroke();
    // Dark recessed slide slot inside rail
    ctx.fillStyle = '#090b10';
    ctx.beginPath(); ctx.roundRect(-14, -7, 196, 14, 7); ctx.fill();

    // Realistic brass chain links drooping naturally under gravity across closed/cracked seam!
    const endX = locked ? 12 : 88;
    const dipY = locked ? 34 : 76;
    ctx.strokeStyle = INK; ctx.lineWidth = 18; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-124, 2); ctx.quadraticCurveTo((-124 + endX) / 2, dipY, endX, 2); ctx.stroke();
    ctx.strokeStyle = '#d9b44a'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(-124, 2); ctx.quadraticCurveTo((-124 + endX) / 2, dipY, endX, 2); ctx.stroke();
    // Subtle dark inner link separators (alternating dash = crisp welded links!)
    ctx.strokeStyle = '#3b2406'; ctx.lineWidth = 4; ctx.setLineDash([7, 11]);
    ctx.beginPath(); ctx.moveTo(-118, 2); ctx.quadraticCurveTo((-124 + endX) / 2, dipY, endX - 6, 2); ctx.stroke();
    ctx.setLineDash([]);

    // Slide pin knob seated in slot
    ctx.fillStyle = '#fde047'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(endX, 0, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    ctx.restore();
  }

  // ---- STAIRWELL PERSPECTIVE HELPER (shared across #01, #03, #08, #09, #11, #16) ----
  function drawStairwellLeft(ctx, t, opts) {
    const o = opts || {};
    const amber = o.amber ?? 0.52;
    const showMomShadow = !!o.momShadow;
    const climbU = o.climbU ?? 0;

    // Soft feathered warm amber glow spilling upward from downstairs kitchen (ZERO hard rectangle edge!)
    const wg = ctx.createRadialGradient(220, 960, 40, 250, 790, 520);
    wg.addColorStop(0, `rgba(253,224,71,${(amber * 0.72).toFixed(2)})`);
    wg.addColorStop(0.48, `rgba(180,105,28,${(amber * 0.36).toFixed(2)})`);
    wg.addColorStop(1, 'rgba(15,23,40,0)');
    ctx.fillStyle = wg;
    ctx.fillRect(0, 180, 680, 1080);
    drawWallHatching(ctx, 0, 0, 520, 960, 0.14, 38);

    // Oak stair treads descending steeply from landing
    for (let i = 0; i < 8; i++) {
      const y = 696 + i * 56;
      const w = 310 + i * 28;
      const x0 = 60 - i * 8;
      drawWoodGrainRect(ctx, x0, y, w, 46, i % 2 === 0 ? '#4d2f1b' : '#3a2213', 'rgba(0,0,0,0.42)', 'rgba(253,224,71,0.08)', 6, false);
      ctx.strokeStyle = INK; ctx.lineWidth = 4;
      ctx.strokeRect(x0, y, w, 46);
    }

    // Kitchen amber floor bounce & animated shadow crossing below!
    if (showMomShadow) {
      const sx = 240 + Math.sin(t * 2.2) * 32;
      ctx.fillStyle = 'rgba(12,6,4,0.68)';
      ctx.beginPath(); ctx.ellipse(sx, 835 - climbU * 140, 42, 92, 0.1, 0, Math.PI * 2); ctx.fill();
    }

    // Turned oak wooden banister rail & spindles framing right side of stairwell
    ctx.strokeStyle = INK; ctx.lineWidth = 18; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(410, 620); ctx.lineTo(140, 1080); ctx.stroke();
    ctx.strokeStyle = '#6c3f20'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(410, 620); ctx.lineTo(140, 1080); ctx.stroke();

    // Newel post at top landing
    drawWoodGrainRect(ctx, 396, 560, 38, 420, '#4f2c17', 'rgba(0,0,0,0.45)', 'rgba(254,240,138,0.12)', 6, true);
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.strokeRect(396, 560, 38, 420);
    ctx.fillStyle = '#6e4022';
    ctx.beginPath(); ctx.roundRect(388, 540, 54, 28, 8); ctx.fill(); ctx.stroke();
  }

  // ============================================================================
  // SCENE 1: staircase_landing_view
  // Variants: 'wide_glow' | 'ots_split' | 'ots_railing_close' | 'ots_shouting_test' | 'ots_step_bedroom' | 'split_standoff'
  // ============================================================================
  function drawStaircaseLandingView(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const v = props.variant || 'wide_glow';
    const look = getStalkerLook();

    // Upper hallway plaster wall + dark wainscot baseboard full-bleed
    const bg = ctx.createLinearGradient(0, 0, W, 1180);
    bg.addColorStop(0, '#101827'); bg.addColorStop(0.55, '#192234'); bg.addColorStop(1, '#0c111d');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    drawWallHatching(ctx, 0, 0, W, 1100, 0.16, 48);

    // Hardwood landing floor & patterned runner rug
    drawWoodGrainRect(ctx, 0, 960, W, H - 960, '#2a1a12', 'rgba(0,0,0,0.42)', 'rgba(255,210,160,0.06)', 20, false);
    ctx.fillStyle = '#3f1920'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(430, 960); ctx.lineTo(860, 960); ctx.lineTo(960, H); ctx.lineTo(360, H); ctx.closePath(); ctx.fill(); ctx.stroke();

    // LEFT: warm amber oak stairwell descending downward
    const phase = props.splitPhase || 0;
    const flick = 0.48 + 0.08 * Math.sin(t * 9);
    drawStairwellLeft(ctx, t, {
      amber: v === 'split_standoff' && phase === 0 ? 0.68 : flick,
      momShadow: v === 'wide_glow' || v === 'ots_split',
      climbU: v === 'split_standoff' ? 0.35 + p * 0.25 : 0
    });

    // If split_standoff (#16), show ascending Kitchen Mom grounded cleanly ON the stairs behind the solid oak rail!
    if (v === 'split_standoff') {
      ctx.save();
      // Clip cleanly at the oak stair floor edge (y=960) & beside the newel post (x=396) — zero floating cut torso!
      ctx.beginPath(); ctx.rect(0, 440, 396, 520); ctx.clip();
      const mY = lerp(845, 790, p);
      drawVectorMomFace(ctx, 214, mY, 0.76, 'bag_drop_climb', t, look, 'cardigan');
      // Draw wooden spindles connecting strictly BELOW the handrail down to floor line y=960 (exact rail slope!)
      ctx.fillStyle = '#4e2c17'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
      for (const sx of [210, 265, 320, 372]) {
        const u = (sx - 140) / (410 - 140);
        const railY = lerp(1080, 620, u);
        if (railY < 955) {
          ctx.fillRect(sx - 5, railY + 4, 10, 960 - (railY + 4));
          ctx.strokeRect(sx - 5, railY + 4, 10, 960 - (railY + 4));
        }
      }
      // Redraw clean diagonal oak handrail OVER top of spindles & Mom's torso
      ctx.strokeStyle = INK; ctx.lineWidth = 18; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(410, 620); ctx.lineTo(140, 1080); ctx.stroke();
      ctx.strokeStyle = '#6c3f20'; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.moveTo(410, 620); ctx.lineTo(140, 1080); ctx.stroke();
      ctx.restore();
      // Solid dark oak lower landing lip so Mom's silhouette descends cleanly behind the top stair edge
      drawWoodGrainRect(ctx, 0, 956, 434, 42, '#2a1810', 'rgba(0,0,0,0.45)', 'rgba(253,224,71,0.06)', 6, false);
      ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.strokeRect(0, 956, 434, 42);
    }

    // RIGHT: Paneled dark master bedroom door + cracked edge & brass handle
    const doorOpenPx = (v === 'wide_glow') ? 0 : 76;
    drawWoodGrainRect(ctx, 560, 420, 290, 540, '#362118', 'rgba(0,0,0,0.38)', 'rgba(186,230,253,0.06)', 12, true);
    ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.strokeRect(560, 420, 290, 540);
    // Cracked dark doorway interior slit
    if (doorOpenPx > 0) {
      ctx.fillStyle = (v === 'split_standoff' && phase === 1) ? '#26080f' : '#080e1a';
      ctx.fillRect(560, 420, doorOpenPx, 540);
      ctx.strokeStyle = (v === 'split_standoff') ? 'rgba(239,68,68,0.68)' : 'rgba(125,211,252,0.45)';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(560 + doorOpenPx, 420); ctx.lineTo(560 + doorOpenPx, 960); ctx.stroke();
      // Subtle curtain edge fluttering inside bedroom on split_standoff
      if (v === 'split_standoff') {
        ctx.fillStyle = 'rgba(226,232,240,0.22)';
        ctx.beginPath();
        ctx.moveTo(562, 460); ctx.quadraticCurveTo(585 + Math.sin(t * 7) * 10, 620, 564, 780);
        ctx.lineTo(562, 460); ctx.fill();
        // Faint dark muddy footprints on hall rug directly outside cracked door!
        ctx.fillStyle = 'rgba(38,24,14,0.82)';
        ctx.beginPath(); ctx.ellipse(602, 986, 16, 8, -0.2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(646, 1004, 15, 8, 0.15, 0, Math.PI * 2); ctx.fill();
      }
    }
    // Raised door panels & brass knob
    ctx.fillStyle = '#25150e';
    ctx.fillRect(664, 468, 146, 184); ctx.strokeRect(664, 468, 146, 184);
    ctx.fillRect(664, 694, 146, 214); ctx.strokeRect(664, 694, 146, 214);
    ctx.fillStyle = '#eab308';
    ctx.beginPath(); ctx.arc(650 + doorOpenPx * 0.12, 720, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Protagonist OTS foreground (hidden on wide_glow & split_standoff!)
    if (v !== 'wide_glow' && v !== 'split_standoff') {
      drawVectorOtsProtagonist(ctx, {
        x: v === 'ots_railing_close' ? 350 : 395,
        y: v === 'ots_railing_close' ? 742 : 792,
        scale: v === 'ots_railing_close' ? 1.12 : 0.96,
        shoutTest: v === 'ots_shouting_test',
        stepRight: v === 'ots_step_bedroom'
      }, p, t);
    }

    // Focus shift wash on split_standoff
    if (v === 'split_standoff') {
      const wash = ctx.createRadialGradient(phase === 0 ? 230 : 690, 680, 40, phase === 0 ? 230 : 690, 680, 420);
      wash.addColorStop(0, phase === 0 ? 'rgba(253,224,71,0.22)' : 'rgba(239,68,68,0.28)');
      wash.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = wash; ctx.fillRect(0, 0, W, H);
    }

    drawVignette(ctx, 0.46, v === 'split_standoff' && phase === 1);
  }

  // ============================================================================
  // SCENE 2: staircase_bedroom_door
  // States: 'crack_open' | 'pleading_mom' | 'passed_relief' | 'caught_freeze'
  // ============================================================================
  function drawStaircaseBedroomDoor(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const st = props.state || 'crack_open';
    const isDanger = st === 'caught_freeze' && !!props.dangerPhase;
    const isOk = st === 'passed_relief';
    const look = getStalkerLook();

    // Hallway plaster wall surrounding doorway
    const wallG = ctx.createLinearGradient(0, 0, W, H);
    if (isDanger) { wallG.addColorStop(0, '#1e060b'); wallG.addColorStop(1, '#090306'); }
    else if (isOk) { wallG.addColorStop(0, '#0f2d24'); wallG.addColorStop(1, '#06120f'); }
    else { wallG.addColorStop(0, '#182235'); wallG.addColorStop(1, '#0a0f1b'); }
    ctx.fillStyle = wallG; ctx.fillRect(0, 0, W, H);
    drawWallHatching(ctx, 0, 0, W, 1260, 0.18, 54);
    drawWoodGrainRect(ctx, 0, 1180, W, H - 1180, '#23150f', 'rgba(0,0,0,0.45)', 'rgba(186,230,253,0.05)', 12, false);

    // Door frame molding
    const dx = 180, dy = 380, dw = 610, dh = 820;
    ctx.fillStyle = '#070b14'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
    ctx.fillRect(dx, dy, dw, dh); ctx.strokeRect(dx, dy, dw, dh);

    // Real bedroom interior visible inside cracked door gap (dresser + moonlight window edge!)
    ctx.save();
    ctx.beginPath(); ctx.rect(dx, dy, dw, dh); ctx.clip();
    const roomG = ctx.createRadialGradient(dx + 140, dy + 220, 20, dx + 180, dy + 360, 560);
    roomG.addColorStop(0, isDanger ? '#3b0a12' : '#1b314c');
    roomG.addColorStop(1, '#050810');
    ctx.fillStyle = roomG; ctx.fillRect(dx, dy, dw, dh);
    // Faint dresser silhouette inside room behind Mom
    ctx.fillStyle = '#0c1320'; ctx.fillRect(dx + 40, dy + 420, 190, 260);

    // Bedroom Mom peeking out (hidden while door still closed at start of crack_open)
    if (st !== 'crack_open') {
      const mState = isDanger ? 'caught_danger' : (isOk ? 'passed_relief' : (st === 'caught_freeze' ? 'caught_freeze' : 'pleading_mom'));
      drawVectorMomFace(ctx, dx + 228, 678, 1.48, mState, t, look, 'robe');
    } else {
      // Trembling pale hand & fingers curled visibly around the moving oak door edge!
      if (p > 0.16) {
        const crackEdge = dx + dw * lerp(0.06, 0.36, easeOutCubic(clamp(p / 0.56, 0, 1)));
        const jitY = Math.sin(t * 28) * 1.6;
        ctx.fillStyle = '#c89e88'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
        // Faint wrist behind door edge inside shadow
        ctx.beginPath(); ctx.roundRect(crackEdge - 48, 666 + jitY, 52, 108, 18); ctx.fill(); ctx.stroke();
        // 4 knuckles wrapping cleanly over the vertical edge of the door!
        for (let i = 0; i < 4; i++) {
          const fy = 668 + i * 26 + jitY;
          ctx.beginPath(); ctx.roundRect(crackEdge - 14, fy, 46, 21, 9); ctx.fill(); ctx.stroke();
          ctx.fillStyle = 'rgba(255,235,220,0.42)';
          ctx.beginPath(); ctx.roundRect(crackEdge + 16, fy + 4, 11, 13, 4); ctx.fill();
          ctx.fillStyle = '#c89e88';
        }
      }
    }

    // Swinging oak bedroom door slab (opens from shut to crack on #02, held cracked open on #07/#11/#13!)
    const crackFrac = st === 'crack_open' ? lerp(0.06, 0.36, easeOutCubic(clamp(p / 0.56, 0, 1))) : 0.62;
    const doorLeft = dx + dw * crackFrac;
    drawWoodGrainRect(ctx, doorLeft, dy, dw, dh, isDanger ? '#2c1214' : '#3d2417', 'rgba(0,0,0,0.4)', 'rgba(186,230,253,0.08)', 16, true);
    ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.strokeRect(doorLeft, dy, dw, dh);
    // Brass handle
    ctx.fillStyle = '#eab308';
    ctx.beginPath(); ctx.arc(doorLeft + 54, 772, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();

    // Crisp emerald verified badge tucked cleanly above doorway away from speaker tag (#11)!
    if (isOk) {
      ctx.save();
      ctx.fillStyle = 'rgba(22,163,74,0.90)'; ctx.strokeStyle = '#86efac'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(574, 446, 212, 44, 22); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = '900 20px Consolas, monospace';
      ctx.fillText('✓ "BISCUIT"', 680, 475);
      ctx.restore();
    }

    drawVignette(ctx, isDanger ? 0.58 : 0.44, isDanger);
  }

  // ============================================================================
  // SCENE 3: staircase_kitchen_mom
  // States: 'calling_glimpse' | 'calling_up' | 'unblinking_below' | 'listening_freeze' | 'snarl_dodge' | 'bag_drop_climb'
  // ============================================================================
  function drawStaircaseKitchenMom(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const st = props.state || 'calling_up';
    const isRed = st === 'snarl_dodge' || st === 'bag_drop_climb';
    const isClimb = st === 'bag_drop_climb';
    const look = getStalkerLook();

    // Warm amber kitchen walls + checkered tile floor full-bleed!
    const bg = ctx.createRadialGradient(480, 440, 40, 480, 680, 960);
    if (isRed) {
      bg.addColorStop(0, '#5a1619'); bg.addColorStop(0.55, '#260b10'); bg.addColorStop(1, '#090306');
    } else {
      bg.addColorStop(0, '#85581d'); bg.addColorStop(0.52, '#3d2814'); bg.addColorStop(1, '#120d0a');
    }
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    drawWallHatching(ctx, 0, 0, W, 940, 0.14, 48);

    // Kitchen paneled cabinets w/ center door seam & brass knobs + backsplash tile grid
    ctx.fillStyle = '#291a10'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    for (const [cx, cw] of [[92, 224], [674, 232]]) {
      ctx.fillRect(cx, 468, cw, 180); ctx.strokeRect(cx, 468, cw, 180);
      ctx.beginPath(); ctx.moveTo(cx + cw / 2, 468); ctx.lineTo(cx + cw / 2, 648); ctx.stroke();
      ctx.fillStyle = '#ca8a04';
      ctx.beginPath(); ctx.arc(cx + cw / 2 - 14, 608, 6, 0, Math.PI * 2); ctx.arc(cx + cw / 2 + 14, 608, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#291a10';
    }
    ctx.fillStyle = '#1b140f'; ctx.fillRect(0, 824, W, 110); ctx.strokeRect(0, 824, W, 110);

    // True 1-point perspective checkered kitchen tile floor converging toward vanishing point!
    ctx.fillStyle = '#161312'; ctx.fillRect(0, 934, W, H - 934);
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 934, W, H - 934); ctx.clip();
    for (let r = 0; r < 9; r++) {
      const y0 = 934 + Math.pow(r / 9, 1.55) * (H - 934);
      const y1 = 934 + Math.pow((r + 1) / 9, 1.55) * (H - 934);
      const s0 = 1 + (y0 - 934) * 0.0028;
      const s1 = 1 + (y1 - 934) * 0.0028;
      for (let c = -6; c <= 6; c++) {
        if ((r + c + 12) % 2 === 0) {
          ctx.fillStyle = isRed ? '#331618' : '#3b2c1e';
          ctx.beginPath();
          ctx.moveTo(W * 0.5 + c * 96 * s0, y0);
          ctx.lineTo(W * 0.5 + (c + 1) * 96 * s0, y0);
          ctx.lineTo(W * 0.5 + (c + 1) * 96 * s1, y1);
          ctx.lineTo(W * 0.5 + c * 96 * s1, y1);
          ctx.closePath();
          ctx.fill();
        }
      }
    }
    ctx.restore();

    // Swinging amber kitchen pendant light above Mom
    const swingX = Math.sin(t * 2.2) * (isClimb ? 22 : 8);
    ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(476, 0); ctx.lineTo(476 + swingX, 412); ctx.stroke();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath(); ctx.moveTo(432 + swingX, 434); ctx.lineTo(520 + swingX, 434); ctx.lineTo(494 + swingX, 408); ctx.lineTo(458 + swingX, 408); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = isRed ? '#fca5a5' : '#fef08a';
    ctx.beginPath(); ctx.arc(476 + swingX, 438, 16, 0, Math.PI * 2); ctx.fill();

    // Kitchen Mom character scale & climbing physics on #15!
    const climbU = isClimb ? clamp((p - 0.28) / 0.72, 0, 1) : 0;
    const stepBob = isClimb && p >= 0.28 ? Math.abs(Math.sin(climbU * Math.PI * 4)) * 22 : 0;
    const momSc = isClimb ? lerp(1.22, 1.88, easeInOutCubic(climbU)) : (st === 'unblinking_below' || st === 'snarl_dodge' ? 1.62 : 1.40);
    const momY = isClimb ? lerp(708, 650, easeInOutCubic(climbU)) - stepBob : 684;

    drawVectorMomFace(ctx, 476, momY, momSc, st, t, look, 'cardigan');

    // Waving beckoning hand on calling_up (#04)!
    if (st === 'calling_up' || st === 'calling_glimpse') {
      const ang = Math.sin(t * 9) * 0.25;
      ctx.save();
      ctx.translate(296, 796); ctx.rotate(ang - 0.16);
      ctx.fillStyle = '#a8701d'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.roundRect(-24, 42, 60, 150, 18); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#d9b098';
      ctx.beginPath(); ctx.roundRect(-30, -18, 62, 74, 18); ctx.fill(); ctx.stroke();
      for (let i = 0; i < 4; i++) {
        ctx.beginPath(); ctx.roundRect(-28 + i * 15, -62 + Math.abs(i - 1.5) * 6, 13, 48, 7); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    }

    // Persistent grocery bag on counter across #04/#06/#09/#10, tipping & spilling cleanly onto counter/floor on #15!
    if (isClimb) {
      const dropU = clamp(p / 0.28, 0, 1);
      const bagY = lerp(760, 886, dropU * dropU);
      const spill = p >= 0.26 ? clamp((p - 0.26) / 0.35, 0, 1) : 0;
      // Organic translucent milk spill pooling onto kitchen counter/floor (zero plate outline!)
      if (spill > 0.02) {
        ctx.fillStyle = 'rgba(226,232,240,0.88)';
        ctx.beginPath(); ctx.ellipse(738, 922, 28 + spill * 92, 8 + spill * 18, 0.02, 0, Math.PI * 2); ctx.fill();
      }
      drawGroceryBagAndMilk(ctx, 666, bagY, 0.96, p >= 0.24, 0);
    } else {
      drawGroceryBagAndMilk(ctx, 668, 786, 0.96, false, 0);
    }

    // Consistent horizontal dark oak staircase landing parapet bar (clean separation above speaker tag & captions!)
    drawWoodGrainRect(ctx, 0, 1004, W, 30, '#442614', 'rgba(0,0,0,0.45)', 'rgba(253,224,71,0.06)', 8, false);
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.strokeRect(0, 1004, W, 30);

    drawVignette(ctx, isRed ? 0.56 : 0.42, isRed);
  }

  // ============================================================================
  // SCENE 4: staircase_front_chain (#05)
  // Framings: 'chain_locked_macro' | 'groceries_beside_door'
  // ============================================================================
  function drawStaircaseFrontChain(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const framing = props.framing || 'chain_locked_macro';

    if (framing === 'groceries_beside_door') {
      // Wide cutaway: brown grocery bag on kitchen counter beside clearly LOCKED oak front door!
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#1f1610'); bg.addColorStop(1, '#090706');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      drawWoodGrainRect(ctx, 430, 320, 420, 860, '#3e2518', 'rgba(0,0,0,0.4)', 'rgba(254,240,138,0.06)', 16, true);
      ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.strokeRect(430, 320, 420, 860);
      drawBrassSecurityChain(ctx, 560, 620, true, 0.72);
      // Kitchen counter foreground left
      ctx.fillStyle = '#281f1a'; ctx.fillRect(0, 796, 480, 120); ctx.strokeRect(0, 796, 480, 120);
      drawGroceryBagAndMilk(ctx, 250, 738, 1.38, false, 0);
      drawVignette(ctx, 0.46, false);
      return;
    }

    // Default: 'chain_locked_macro' — rich wood-grain oak front door + TAUT LOCKED BRASS CHAIN!
    drawWoodGrainRect(ctx, 0, 0, 260, H, '#171d2c', 'rgba(0,0,0,0.34)', 'rgba(186,230,253,0.05)', 12, true);
    drawWoodGrainRect(ctx, 260, 0, W - 260, H, '#442819', 'rgba(0,0,0,0.42)', 'rgba(254,240,138,0.08)', 24, true);
    ctx.strokeStyle = 'rgba(0,0,0,0.34)'; ctx.lineWidth = 8;
    ctx.strokeRect(360, 180, 560, 380);
    ctx.strokeRect(360, 840, 560, 620);
    ctx.strokeStyle = INK; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(260, 0); ctx.lineTo(260, H); ctx.stroke();

    // Faint storm shudder vibration on door edge
    const jit = Math.sin(t * 28) * 1.6;
    drawBrassSecurityChain(ctx, 412 + jit, 694, true, 1.48);

    // Pulsing crimson forensic brackets synced w/ CHAIN: LOCKED stamp (x:702, y:944)!
    if (p >= 0.48) {
      const pulse = 0.70 + 0.30 * Math.sin(t * 14);
      drawForensicBrackets(ctx, 138, 616, 618, 152, '#ef4444', pulse);
      ctx.save();
      ctx.strokeStyle = '#ef4444'; ctx.globalAlpha = pulse; ctx.lineWidth = 4.5;
      ctx.setLineDash([8, 6]);
      ctx.beginPath(); ctx.moveTo(646, 768); ctx.lineTo(688, 902); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    drawVignette(ctx, 0.48, false);
  }

  // ============================================================================
  // SCENE 5: staircase_muddy_boots (#12)
  // Socked foot stepping forward -> dripping muddy rain boots beneath bathrobe hem!
  // ============================================================================
  function drawStaircaseMuddyBoots(ctx, beat, clip, p, t) {
    // Receding perspective oak hallway planks below threshold
    const flG = ctx.createLinearGradient(0, 820, 0, H);
    flG.addColorStop(0, '#2a1a12'); flG.addColorStop(1, '#0e0908');
    ctx.fillStyle = flG; ctx.fillRect(0, 820, W, H - 820);
    ctx.strokeStyle = 'rgba(0,0,0,0.52)'; ctx.lineWidth = 3;
    for (let i = -5; i <= 5; i++) {
      ctx.beginPath(); ctx.moveTo(470 + i * 92, 820); ctx.lineTo(470 + i * 240, H); ctx.stroke();
    }
    const rugG = ctx.createLinearGradient(0, 0, 0, 820);
    rugG.addColorStop(0, '#18202c'); rugG.addColorStop(0.65, '#3f4859'); rugG.addColorStop(1, '#2d3442');
    ctx.fillStyle = rugG; ctx.fillRect(0, 0, W, 820);
    // Vertical oak doorway jambs framing the bedroom threshold unmistakably!
    drawWoodGrainRect(ctx, 0, 0, 148, 828, '#261710', 'rgba(0,0,0,0.45)', 'rgba(186,230,253,0.05)', 8, true);
    drawWoodGrainRect(ctx, 792, 0, W - 792, 828, '#261710', 'rgba(0,0,0,0.45)', 'rgba(186,230,253,0.05)', 8, true);
    ctx.strokeStyle = INK; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(148, 0); ctx.lineTo(148, 828); ctx.moveTo(792, 0); ctx.lineTo(792, 828); ctx.stroke();
    // Brass doorway threshold strip spanning doorway
    ctx.fillStyle = '#926215'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.fillRect(148, 804, 644, 24); ctx.strokeRect(148, 804, 644, 24);

    // Wet muddy footprints leading from deeper bedroom toward boots!
    ctx.fillStyle = 'rgba(26,18,12,0.72)';
    for (const [fx, fy, rot] of [[410, 456, -0.1], [492, 514, 0.12], [430, 578, -0.08], [508, 636, 0.08]]) {
      ctx.save(); ctx.translate(fx, fy); ctx.rotate(rot);
      ctx.beginPath(); ctx.ellipse(0, 0, 22, 42, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Thick dark wet puddle spreading around boots on pale carpet
    const pudG = ctx.createRadialGradient(470, 772, 20, 470, 772, 210);
    pudG.addColorStop(0, 'rgba(18,12,8,0.88)'); pudG.addColorStop(1, 'rgba(18,12,8,0)');
    ctx.fillStyle = pudG; ctx.beginPath(); ctx.ellipse(470, 772, 210, 62, 0, 0, Math.PI * 2); ctx.fill();

    // Pair of soaking muddy olive-black rubber outdoor rain boots!
    for (const bx of [376, 560]) {
      // Dark contact shadow
      ctx.fillStyle = 'rgba(0,0,0,0.72)';
      ctx.beginPath(); ctx.ellipse(bx, 780, 72, 22, 0, 0, Math.PI * 2); ctx.fill();
      // Boot shaft & chunky sole
      const bg = ctx.createLinearGradient(bx - 48, 560, bx + 54, 776);
      bg.addColorStop(0, '#27352c'); bg.addColorStop(0.55, '#16201a'); bg.addColorStop(1, '#090d0b');
      ctx.fillStyle = bg; ctx.strokeStyle = INK; ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(bx - 46, 560, 92, 194, 18);
      ctx.fill(); ctx.stroke();
      // Boot toe box
      ctx.beginPath();
      ctx.ellipse(bx + (bx < 470 ? -8 : 8), 750, 64, 34, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      // Mud splatters along sole & lower ankle
      ctx.fillStyle = '#3f2918';
      for (let m = 0; m < 5; m++) {
        ctx.beginPath(); ctx.ellipse(bx - 36 + m * 18, 742 - (m % 2) * 18, 13, 9, m * 0.4, 0, Math.PI * 2); ctx.fill();
      }
      // Glossy wet rain highlight
      ctx.strokeStyle = 'rgba(186,230,253,0.42)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(bx - 22, 588); ctx.lineTo(bx - 26, 702); ctx.stroke();
    }

    // Blue quilted bathrobe hem w/ soft draped fabric pleats overhanging boot shafts!
    const rg = ctx.createLinearGradient(0, 380, 0, 610);
    rg.addColorStop(0, '#2d4466'); rg.addColorStop(0.65, '#1e2f4a'); rg.addColorStop(1, '#101829');
    ctx.fillStyle = rg; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(290, 360); ctx.lineTo(650, 360); ctx.lineTo(674, 598);
    ctx.quadraticCurveTo(590, 616, 510, 600);
    ctx.quadraticCurveTo(430, 620, 350, 598);
    ctx.quadraticCurveTo(300, 614, 266, 596);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.36)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(378, 380); ctx.lineTo(362, 598); ctx.moveTo(472, 380); ctx.lineTo(486, 602); ctx.moveTo(576, 380); ctx.lineTo(590, 598); ctx.stroke();

    // Animated falling water droplet dripping from boot onto carpet!
    const dropU = (t * 1.45) % 1.0;
    if (dropU < 0.72) {
      const dy = lerp(696, 774, dropU / 0.72);
      ctx.fillStyle = 'rgba(148,163,184,0.85)';
      ctx.beginPath(); ctx.ellipse(422, dy, 5, 8, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      const ru = (dropU - 0.72) / 0.28;
      ctx.strokeStyle = `rgba(186,230,253,${((1 - ru) * 0.65).toFixed(3)})`; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(422, 774, 8 + ru * 34, 3 + ru * 10, 0, 0, Math.PI * 2); ctx.stroke();
    }

    // Protagonist's grounded trouser leg & socked foot entering from bottom-left edge!
    const stepY = lerp(1180, 916, easeOutCubic(clamp(p / 0.34, 0, 1)));
    ctx.fillStyle = 'rgba(0,0,0,0.48)';
    ctx.beginPath(); ctx.ellipse(222, stepY + 26, 60, 108, -0.22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#334155'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(156, stepY + 280);
    ctx.lineTo(148, stepY - 40);
    ctx.quadraticCurveTo(186, stepY - 96, 236, stepY - 56);
    ctx.quadraticCurveTo(268, stepY + 12, 248, stepY + 90);
    ctx.lineTo(278, stepY + 280);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Dark pajama pant cuff
    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.roundRect(142, stepY + 86, 126, 204, 18); ctx.fill(); ctx.stroke();

    // Pulsing crimson forensic brackets synced w/ BOOTS: MUDDY stamp!
    if (p >= 0.44) {
      const pulse = 0.70 + 0.30 * Math.sin(t * 14);
      drawForensicBrackets(ctx, 294, 588, 356, 206, '#ef4444', pulse);
      ctx.save();
      ctx.strokeStyle = '#ef4444'; ctx.globalAlpha = pulse; ctx.lineWidth = 4.5;
      ctx.setLineDash([8, 6]);
      ctx.beginPath(); ctx.moveTo(650, 776); ctx.lineTo(686, 900); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    drawVignette(ctx, 0.48, false);
  }

  // ============================================================================
  // SCENE 6: staircase_open_window (#14)
  // Wide-open 2nd-floor bedroom window w/ whipping sheer curtains & muddy boot trail!
  // ============================================================================
  function drawStaircaseOpenWindow(ctx, beat, clip, p, t) {
    // Dark storm-lit bedroom wall & floor
    const wg = ctx.createLinearGradient(0, 0, W, H);
    wg.addColorStop(0, '#0e1626'); wg.addColorStop(0.55, '#190a10'); wg.addColorStop(1, '#090408');
    ctx.fillStyle = wg; ctx.fillRect(0, 0, W, H);
    drawWallHatching(ctx, 0, 0, W, 940, 0.2, 54);
    ctx.fillStyle = '#212633'; ctx.fillRect(0, 940, W, H - 940);

    // Grounded wooden dresser w/ drawer seams & brass knobs left of window
    drawWoodGrainRect(ctx, 48, 728, 168, 224, '#1b1615', 'rgba(0,0,0,0.45)', 'rgba(186,230,253,0.05)', 8, false);
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.strokeRect(48, 728, 168, 224);
    for (const dy of [768, 828, 888]) {
      ctx.strokeRect(62, dy, 140, 46);
      ctx.fillStyle = '#926215';
      ctx.beginPath(); ctx.arc(106, dy + 23, 5, 0, Math.PI * 2); ctx.arc(158, dy + 23, 5, 0, Math.PI * 2); ctx.fill();
    }

    // Muddy boot trail leading straight from under the open windowsill down across carpet!
    ctx.fillStyle = 'rgba(26,16,10,0.84)';
    for (const [fx, fy, rot] of [[420, 962, 0.12], [506, 1018, -0.1], [438, 1084, 0.16], [520, 1146, -0.06]]) {
      ctx.save(); ctx.translate(fx, fy); ctx.rotate(rot);
      ctx.beginPath(); ctx.ellipse(0, 0, 26, 44, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Hero wide-open 2nd-floor double-hung window inside safe zone (x: 248..668, y: 446..848)!
    const wx = 248, wy = 446, ww = 420, wh = 402;
    ctx.save();
    ctx.beginPath(); ctx.rect(wx, wy, ww, wh); ctx.clip();
    // Night storm sky + dark swaying treetops
    const sky = ctx.createLinearGradient(wx, wy, wx, wy + wh);
    sky.addColorStop(0, '#071122'); sky.addColorStop(1, '#1a2f4c');
    ctx.fillStyle = sky; ctx.fillRect(wx, wy, ww, wh);
    const sway = Math.sin(t * 3.8) * 14;
    ctx.fillStyle = '#050a14';
    ctx.beginPath();
    ctx.moveTo(wx, wy + wh); ctx.lineTo(wx + 90 + sway, wy + 180); ctx.lineTo(wx + 210 + sway * 0.7, wy + 250);
    ctx.lineTo(wx + 340 + sway, wy + 160); ctx.lineTo(wx + ww, wy + wh); ctx.closePath(); ctx.fill();
    drawRainStreaks(ctx, t, wx, wy, ww, wh, 52, 0.42, -26);
    ctx.restore();

    // Raised lower window sash pushed ALL THE WAY UP to top!
    ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.strokeRect(wx, wy, ww, wh);
    ctx.fillStyle = 'rgba(186,230,253,0.12)';
    ctx.fillRect(wx + 6, wy + 6, ww - 12, wh * 0.44);
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(wx, wy + wh * 0.44); ctx.lineTo(wx + ww, wy + wh * 0.44); ctx.stroke();

    // Windowsill with dark wet mud smear!
    ctx.fillStyle = '#283142'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.fillRect(wx - 22, wy + wh, ww + 44, 30); ctx.strokeRect(wx - 22, wy + wh, ww + 44, 30);
    ctx.fillStyle = '#3f2918';
    ctx.beginPath(); ctx.ellipse(wx + 190, wy + wh + 6, 48, 12, 0, 0, Math.PI * 2); ctx.fill();

    // Dark brass curtain rod & finials anchoring sheer curtains above open window
    ctx.fillStyle = '#64748b'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.fillRect(wx - 44, wy - 20, ww + 88, 14); ctx.strokeRect(wx - 44, wy - 20, ww + 88, 14);
    ctx.beginPath(); ctx.arc(wx - 46, wy - 13, 12, 0, Math.PI * 2); ctx.arc(wx + ww + 46, wy - 13, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Animated billowing sheer white curtains whipping inward dramatically!
    for (const side of [-1, 1]) {
      const cx0 = side < 0 ? wx : wx + ww;
      const whip = (side < 0 ? 1 : -1) * (58 + Math.sin(t * 7.2 + side) * 26);
      ctx.fillStyle = 'rgba(226,232,240,0.44)';
      ctx.strokeStyle = 'rgba(248,250,252,0.58)'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx0, wy - 10);
      ctx.bezierCurveTo(cx0 + whip * 0.9, wy + 130, cx0 + whip * 1.45, wy + 290, cx0 + whip * 1.15, wy + wh + 38);
      ctx.lineTo(cx0 - side * 26, wy + wh + 38);
      ctx.quadraticCurveTo(cx0 + whip * 0.45, wy + 210, cx0, wy - 10);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    drawVignette(ctx, 0.54, true);
  }

  // ============================================================================
  // SCENE 7: staircase_dilemma_backdrop (#17)
  // Pure 2D graphic-novel split backdrop pixel-locked to exact gutter SPLIT_X = 468!
  // ============================================================================
  function drawStaircaseDilemmaBackdrop(ctx, beat, clip, p, t) {
    const SPLIT_X = 468;

    // LEFT HALF (0..468): Warm amber/storm-blue staircase & climbing Kitchen Mom silhouette
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, SPLIT_X, H); ctx.clip();
    const lg = ctx.createLinearGradient(0, 0, SPLIT_X, H);
    lg.addColorStop(0, '#071529'); lg.addColorStop(0.55, '#1d2d44'); lg.addColorStop(1, '#090d16');
    ctx.fillStyle = lg; ctx.fillRect(0, 0, SPLIT_X, H);
    drawStairwellLeft(ctx, t, { amber: 0.45, momShadow: true, climbU: 0.3 });
    const cg = ctx.createRadialGradient(259, 732, 20, 259, 732, 380);
    cg.addColorStop(0, 'rgba(56,189,248,0.34)'); cg.addColorStop(1, 'rgba(6,18,38,0.68)');
    ctx.fillStyle = cg; ctx.fillRect(0, 0, SPLIT_X, H);
    ctx.restore();

    // RIGHT HALF (468..1080): Deep crimson dark bedroom doorway + fluttering curtain
    ctx.save();
    ctx.beginPath(); ctx.rect(SPLIT_X, 0, W - SPLIT_X, H); ctx.clip();
    const rg = ctx.createLinearGradient(SPLIT_X, 0, W, H);
    rg.addColorStop(0, '#1e070d'); rg.addColorStop(0.55, '#2b0912'); rg.addColorStop(1, '#0d0306');
    ctx.fillStyle = rg; ctx.fillRect(SPLIT_X, 0, W - SPLIT_X, H);
    ctx.fillStyle = '#080306'; ctx.fillRect(590, 320, 180, 1180);
    ctx.strokeStyle = 'rgba(239,68,68,0.42)'; ctx.lineWidth = 4;
    ctx.strokeRect(590, 320, 180, 1180);
    const wg = ctx.createRadialGradient(677, 732, 20, 677, 732, 420);
    wg.addColorStop(0, 'rgba(239,68,68,0.32)'); wg.addColorStop(1, 'rgba(20,4,8,0.72)');
    ctx.fillStyle = wg; ctx.fillRect(SPLIT_X, 0, W - SPLIT_X, H);
    ctx.restore();

    // Soft glowing center hairline strictly inside card gutter (SPLIT_X = 468)!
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
    staircase_landing_view: drawStaircaseLandingView,
    staircase_bedroom_door: drawStaircaseBedroomDoor,
    staircase_kitchen_mom: drawStaircaseKitchenMom,
    staircase_front_chain: drawStaircaseFrontChain,
    staircase_muddy_boots: drawStaircaseMuddyBoots,
    staircase_open_window: drawStaircaseOpenWindow,
    staircase_dilemma_backdrop: drawStaircaseDilemmaBackdrop,
  };

  function drawStaircaseScene(ctx, scene, beat, clip, p, t) {
    const fn = SCENE_MAP[scene];
    if (!fn) return false;
    fn(ctx, beat, clip, p, t);
    return true;
  }

  global.HorrorStaircaseScenes = { drawStaircaseScene };
})(window);
