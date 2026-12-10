// ============================================================================
// FLAT 4B HORROR STUDIO — High-Detail Illustrated 2D Vector Scenes (Ep 2 - Ep 7)
// Uses HorrorProps for unmistakable silhouettes, 3-tone shading & micro-textures
// ============================================================================
(function (global) {
  'use strict';

  const W = 1080;
  const H = 1920;

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function lerp(a, b, p) { return a + (b - a) * p; }
  function easeOutCubic(p) { return 1 - Math.pow(1 - clamp(p, 0, 1), 3); }
  function flicker(t, on) {
    if (!on) return 1.0;
    const w = Math.sin(t * 23) * Math.sin(t * 7.3) * Math.cos(t * 41);
    return w > 0.62 ? 0.42 : (w > 0.48 ? 0.78 : 1.0);
  }

  function bgWash(ctx, bgHex) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, bgHex || '#090d18');
    g.addColorStop(0.55, '#111827');
    g.addColorStop(1, '#060911');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  // ---- EP 2: lift_arriving & lift_broken (Half-size tufted sofa + steaming teacup + 4B FOLDED panel) ----
  function drawLiftScene(ctx, scene, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const P = global.HorrorProps;
    const flick = flicker(t, props.flickerLight);
    bgWash(ctx, clip.look?.bgHex);

    if (props.liftPanel) {
      // Brushed stainless steel elevator button plate with corner hex screws
      const plateG = ctx.createLinearGradient(160, 415, 920, 1185);
      plateG.addColorStop(0, '#334155');
      plateG.addColorStop(0.5, '#1e293b');
      plateG.addColorStop(1, '#0f172a');
      ctx.fillStyle = plateG;
      ctx.strokeStyle = P.INK;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.roundRect(160, 415, 760, 770, 22);
      ctx.fill();
      ctx.stroke();

      for (const [sx, sy] of [[192, 447], [888, 447], [192, 1153], [888, 1153]]) {
        P.drawScrewHead(ctx, sx, sy, 10, sx * 0.02);
      }
      ctx.fillStyle = 'rgba(255,255,255,0.04)';
      for (let y = 435; y < 1165; y += 14) ctx.fillRect(174, y, 732, 2.5);

      // LED dot-matrix floor display
      ctx.fillStyle = '#020617';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.roundRect(230, 465, 620, 122, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.font = '900 58px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('FLOOR: 4B', 540, 545);

      const btns = [
        { label: '4B', sub: 'STANDARD UNIT', y: 690, glow: false },
        { label: '4B (SMALLER)', sub: 'COMPRESSED', y: 865, glow: false },
        { label: '4B (FOLDED)', sub: 'EXPRESS DROP', y: 1040, glow: true }
      ];
      for (const b of btns) {
        const pulse = b.glow ? (0.7 + 0.3 * Math.sin(t * 10)) : 0.35;
        ctx.fillStyle = b.glow ? `rgba(239,68,68,${0.25 * pulse})` : '#0f172a';
        ctx.strokeStyle = b.glow ? '#ef4444' : '#eab308';
        ctx.lineWidth = b.glow ? 7 : 5;
        ctx.beginPath();
        ctx.roundRect(235, b.y - 58, 610, 116, 18);
        ctx.fill();
        ctx.stroke();

        // Beveled circular backlit button with inner metal ring
        ctx.fillStyle = '#1e293b';
        ctx.beginPath(); ctx.arc(305, b.y, 33, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = b.glow ? '#ef4444' : '#facc15';
        ctx.beginPath(); ctx.arc(305, b.y, 24, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.beginPath(); ctx.arc(298, b.y - 7, 7, 0, Math.PI * 2); ctx.fill();

        ctx.fillStyle = b.glow ? '#fef2f2' : '#f8fafc';
        ctx.font = '900 40px Impact, "Arial Black", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(b.label, 355, b.y + 4);
        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 20px monospace';
        ctx.fillText(b.sub, 355, b.y + 34);
      }
      return;
    }

    // Steel elevator lobby wall + tiled floor (drop indicator below RULE banner when beat.rule is active!)
    const hasRule = !!(beat && beat.rule);
    const indY = hasRule ? 514 : 395;
    const doorTop = hasRule ? 595 : 475;
    const doorH = 1430 - doorTop;
    ctx.fillStyle = '#182234';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#090d18';
    ctx.fillRect(145, doorTop, 790, doorH);

    // Top crimson digital floor indicator cleanly below any RULE alert banner
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(395, indY, 290, 66, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.font = '900 36px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('▼ FLOOR 4B', 540, indY + 45);

    const openFrac = scene === 'lift_broken' ? 0.94 : lerp(0.08, 0.86, easeOutCubic(p));
    ctx.save();
    ctx.beginPath();
    ctx.rect(145, doorTop, 790, doorH);
    ctx.clip();

    const cabGrad = ctx.createRadialGradient(540, doorTop + 90, 40, 540, 920, 560);
    cabGrad.addColorStop(0, `rgba(254,240,138,${0.48 * flick})`);
    cabGrad.addColorStop(0.6, '#1e293b');
    cabGrad.addColorStop(1, '#090d18');
    ctx.fillStyle = cabGrad;
    ctx.fillRect(145, doorTop, 790, doorH);

    // Elevator ceiling light panel, wood-grain back wall & chrome handrail
    ctx.fillStyle = `rgba(254,249,195,${0.88 * flick})`;
    ctx.fillRect(310, doorTop + 18, 460, 24);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 6;
    ctx.strokeRect(205, doorTop + 62, 670, 560);
    // Chrome elevator safety handrail across back wall
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(205, 865, 670, 18);
    ctx.strokeRect(205, 865, 670, 18);
    // Cab floor perspective
    ctx.fillStyle = '#0c1220';
    ctx.fillRect(145, 1145, 790, 285);

    if (props.liftSofa) {
      // Detailed half-scale replica of your tufted sofa + steaming ceramic mug inside lift!
      P.drawDetailedSofa(ctx, 540, 1065, 0.62, { breathe: 0 });
      P.drawSteamingMug(ctx, 725, 965, 0.62, t);
    }

    // Parting brushed steel elevator doors with vertical highlight strips
    const halfW = 395 * (1 - openFrac);
    const doorG = ctx.createLinearGradient(145, 0, 935, 0);
    doorG.addColorStop(0, '#475569');
    doorG.addColorStop(0.5, '#334155');
    doorG.addColorStop(1, '#1e293b');
    ctx.fillStyle = doorG;
    ctx.strokeStyle = P.INK;
    ctx.lineWidth = 8;
    ctx.fillRect(145, doorTop, halfW, doorH);
    ctx.strokeRect(145, doorTop, halfW, doorH);
    ctx.fillRect(935 - halfW, doorTop, halfW, doorH);
    ctx.strokeRect(935 - halfW, doorTop, halfW, doorH);
    ctx.restore();
  }

  // ---- EP 2: stairwell_climb & stairwell_shadow (Funnel Stairs + Articulated Backwards Crab-Walk!) ----
  function drawStairwellScene(ctx, scene, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const P = global.HorrorProps;
    const flick = flicker(t, props.flickerLight);
    bgWash(ctx, clip.look?.bgHex);

    if (props.exitPushBar) {
      // Detailed crimson steel fire exit door with reinforced glass porthole, glowing EXIT box & chrome panic bar
      ctx.fillStyle = '#450a0a';
      ctx.fillRect(120, 420, 840, 1250);
      ctx.strokeStyle = P.INK;
      ctx.lineWidth = 10;
      ctx.strokeRect(120, 420, 840, 1250);
      // Wired safety-glass window pane
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(365, 580, 350, 240);
      ctx.strokeRect(365, 580, 350, 240);
      ctx.strokeStyle = 'rgba(148,163,184,0.22)';
      ctx.lineWidth = 2;
      for (let wx = 385; wx < 715; wx += 28) {
        ctx.beginPath(); ctx.moveTo(wx, 580); ctx.lineTo(wx, 820); ctx.stroke();
      }
      // Illuminated green FIRE EXIT sign
      ctx.fillStyle = '#052e16';
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(340, 452, 400, 92, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#4ade80';
      ctx.font = '900 54px Impact, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('FIRE EXIT', 540, 518);
      // Steel mounting brackets + chrome panic push bar
      ctx.fillStyle = '#475569';
      ctx.strokeStyle = P.INK;
      ctx.lineWidth = 6;
      ctx.fillRect(175, 892, 65, 110); ctx.strokeRect(175, 892, 65, 110);
      ctx.fillRect(840, 892, 65, 110); ctx.strokeRect(840, 892, 65, 110);
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.roundRect(215, 910, 650, 74, 14);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#dc2626';
      ctx.font = '900 32px monospace';
      ctx.fillText('PUSH BAR TO ESCAPE', 540, 958);
      return;
    }

    // Concrete breeze-block funnel stairwell walls pinching inward!
    const pinch = (props.funnelPinch || 0.25) * 195;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, W, H);
    // Painted breeze-block mortar joints on side walls
    ctx.strokeStyle = 'rgba(9,13,24,0.45)';
    ctx.lineWidth = 3;
    for (let y = 360; y < 1520; y += 54) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    // Inner deep shaft trapezoid
    ctx.fillStyle = '#090d18';
    ctx.beginPath();
    ctx.moveTo(140 + pinch, 360);
    ctx.lineTo(W - 140 - pinch, 360);
    ctx.lineTo(W - 60 - pinch * 0.5, 1520);
    ctx.lineTo(60 + pinch * 0.5, 1520);
    ctx.closePath();
    ctx.fill();

    // Concrete descending steps with yellow safety nosing strips!
    const steps = props.stepCount === 'FL 2: 09' ? 9 : 12;
    for (let i = 0; i < steps; i++) {
      const f = i / steps;
      const sy = lerp(520, 1440, f);
      const sw = lerp(W - 290 - pinch * 2, W - 140 - pinch, f);
      ctx.fillStyle = i % 2 === 0 ? '#334155' : '#1e293b';
      ctx.fillRect(540 - sw / 2, sy, sw, 52);
      ctx.fillStyle = 'rgba(250,204,21,0.45)';
      ctx.fillRect(540 - sw / 2, sy, sw, 6);
      ctx.strokeStyle = P.INK;
      ctx.lineWidth = 4;
      ctx.strokeRect(540 - sw / 2, sy, sw, 52);
    }

    // Steel tubular handrail along left stairwell wall
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(165 + pinch, 480);
    ctx.lineTo(95 + pinch * 0.5, 1480);
    ctx.stroke();

    const lamp = ctx.createRadialGradient(540, 440, 15, 540, 620, 460);
    lamp.addColorStop(0, `rgba(224,242,254,${0.55 * flick})`);
    lamp.addColorStop(1, 'rgba(9,13,24,0)');
    ctx.fillStyle = lamp;
    ctx.fillRect(0, 340, W, 800);

    if (props.stepCount) {
      ctx.fillStyle = 'rgba(239,68,68,0.92)';
      ctx.font = '900 44px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(props.stepCount, 540, 475);
    }

    // ---- ARTICULATED ABSURD SHOT: INSPECTOR BACKWARDS ON ALL FOURS BALANCING CLIPBOARD & STEAMING MUG! ----
    if (scene === 'stairwell_shadow') {
      const crawlY = lerp(585, 860, easeOutCubic(p));
      const stride = Math.sin(t * 14) * 16;
      ctx.save();
      ctx.translate(540, crawlY);

      if (props.backwardsCrawl) {
        // Contact shadow beneath crab-walk
        ctx.fillStyle = 'rgba(0,0,0,0.58)';
        ctx.beginPath();
        ctx.ellipse(0, 128, 220, 42, 0, 0, Math.PI * 2);
        ctx.fill();

        // Rear legs (dark trousers + bent knees + laced dress shoes planted on upper steps)
        ctx.strokeStyle = P.INK;
        ctx.lineWidth = 44;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(-100, -18); ctx.lineTo(-165, -48 - stride * 0.4); ctx.lineTo(-195, 78 + stride);
        ctx.moveTo(100, -18); ctx.lineTo(165, -48 + stride * 0.4); ctx.lineTo(195, 78 - stride);
        ctx.stroke();
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 32;
        ctx.stroke();

        // Detailed yellow trenchcoat arms bent downward slapping steps with splayed pale fingers!
        ctx.strokeStyle = P.INK;
        ctx.lineWidth = 42;
        ctx.beginPath();
        ctx.moveTo(-78, 8); ctx.lineTo(-125, 92 - stride * 0.6);
        ctx.moveTo(78, 8); ctx.lineTo(125, 92 + stride * 0.6);
        ctx.stroke();
        ctx.strokeStyle = '#ca8a04';
        ctx.lineWidth = 30;
        ctx.stroke();

        // Splayed pale fingers slapping concrete steps
        ctx.fillStyle = '#8b959e';
        ctx.strokeStyle = P.INK;
        ctx.lineWidth = 4;
        for (const [hx, hy] of [[-128, 102 - stride * 0.6], [128, 102 + stride * 0.6]]) {
          ctx.beginPath(); ctx.ellipse(hx, hy, 26, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          for (let f = -1.5; f <= 1.5; f++) {
            ctx.beginPath(); ctx.roundRect(hx + f * 12 - 4, hy + 6, 8, 20, 4); ctx.fill(); ctx.stroke();
          }
        }
        // Dark polished leather shoes planted wide
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.roundRect(-225, 72 + stride, 60, 28, 10);
        ctx.roundRect(165, 72 - stride, 60, 28, 10);
        ctx.fill(); ctx.stroke();

        // Arched mustard yellow trenchcoat torso bridge
        ctx.fillStyle = '#ca8a04';
        ctx.strokeStyle = P.INK;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.roundRect(-122, -46, 244, 72, 28);
        ctx.fill();
        ctx.stroke();

        // Wooden masonite clipboard with metal spring clip + steaming ceramic mug balanced IMPOSSIBLY LEVEL!
        ctx.fillStyle = '#78350f';
        ctx.beginPath(); ctx.roundRect(-92, -68, 184, 24, 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(-74, -74, 148, 8);
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(-22, -80, 44, 14);
        P.drawSteamingMug(ctx, 0, -112, 0.85, t);

        // Upside-down smiling Inspector head hanging down staring directly at viewer!
        const charObj = (clip.characters || []).find(c => c.role === 'antagonist');
        if (charObj) {
          ctx.save();
          ctx.translate(0, 74);
          ctx.rotate(Math.PI + Math.sin(t * 5) * 0.05);
          global.HorrorCharacters.drawCharacterRig(ctx, charObj, {
            x: 0,
            y: 45,
            scale: props.upsideDownZoom ? 1.15 : 0.78,
            t,
            macroFace: true
          });
          ctx.restore();
        }
      } else {
        // Looming dark overhead shadow silhouette with pale grasping hands on railing
        ctx.fillStyle = 'rgba(2,6,23,0.9)';
        ctx.beginPath();
        ctx.arc(0, -40, 145, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(-36, -32, 11, 0, Math.PI * 2);
        ctx.arc(36, -32, 11, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // ---- EP 2 CLIMAX: killer_behind (Ornate hallway mirror showing Inspector waving inside flat!) ----
  function drawKillerBehind(ctx, beat, clip, p, t) {
    const P = global.HorrorProps;
    bgWash(ctx, clip.look?.bgHex);
    const mx = 165, my = 430, mw = 750, mh = 710;

    // Beveled brass & mahogany mirror frame
    ctx.fillStyle = '#451a03';
    ctx.strokeStyle = P.fillBrassMetal(ctx, mx, my, mw, mh);
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.roundRect(mx, my, mw, mh, 18);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(mx + 14, my + 14, mw - 28, mh - 28, 10);
    ctx.clip();

    // Lit living room reflected behind you (with silhouette of your lamp & sofa!)
    const roomGrad = ctx.createRadialGradient(540, 620, 40, 540, 820, 460);
    roomGrad.addColorStop(0, 'rgba(254,240,138,0.48)');
    roomGrad.addColorStop(0.65, '#1e293b');
    roomGrad.addColorStop(1, '#090d18');
    ctx.fillStyle = roomGrad;
    ctx.fillRect(mx, my, mw, mh);

    P.drawTableLamp(ctx, 290, 1020, 0.72, true);

    const charObj = (clip.characters || []).find(c => c.role === 'antagonist');
    if (charObj) {
      global.HorrorCharacters.drawCharacterRig(ctx, charObj, {
        x: 540,
        y: 830 - easeOutCubic(p) * 18,
        scale: 1.05 + easeOutCubic(p) * 0.08,
        t
      });
      // Detailed waving yellow cuff + pale 5-fingered hand!
      const wave = Math.sin(t * 11) * 0.26;
      ctx.save();
      ctx.translate(715, 790);
      ctx.rotate(wave);
      ctx.fillStyle = '#ca8a04';
      ctx.strokeStyle = P.INK;
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.roundRect(-28, 18, 56, 130, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#8b959e';
      ctx.beginPath(); ctx.roundRect(-30, -34, 60, 58, 14); ctx.fill(); ctx.stroke();
      for (let f = -1.5; f <= 1.5; f++) {
        ctx.beginPath(); ctx.roundRect(f * 15 - 6, -78 + Math.abs(f) * 6, 12, 48, 6); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    }

    // Diagonal mirror reflection highlight streaks
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 42;
    ctx.beginPath();
    ctx.moveTo(mx + 40, my + 480); ctx.lineTo(mx + 480, my + 40);
    ctx.stroke();
    ctx.restore();
  }

  // ---- EP 3 & EP 6: door_count_wall (Detailed Paneled Doors + Chrome Fridge + Miniature 3rd Door!) ----
  function drawDoorCountWall(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const P = global.HorrorProps;
    bgWash(ctx, clip.look?.bgHex);

    // Wainscoted apartment wall, skirting baseboard & dark floorboards
    ctx.fillStyle = '#182235';
    ctx.fillRect(0, 440, W, 740);
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 960, W, 200);
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, 1152, W, 28);
    ctx.fillStyle = '#0b101b';
    ctx.fillRect(0, 1180, W, H - 1180);

    // Door 1: Detailed Paneled Front Door (with peephole, brass knob & moldings)
    P.drawDetailedDoor(ctx, 72, 520, 232, 652, {
      baseCol: '#1f2b40', darkCol: '#111827', peephole: true, plaque: '4B'
    });
    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 22px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('1: FRONT', 188, 496);

    if (props.paintedKeyhole) {
      // Dripping painted fake keyhole on solid wall + paintbrush smear!
      ctx.fillStyle = '#020617';
      ctx.beginPath();
      ctx.arc(262, 865, 16, 0, Math.PI * 2);
      ctx.fillRect(254, 875, 16, 36);
      ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(260, 910, 5, 48);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 5;
      ctx.setLineDash([12, 8]);
      ctx.beginPath();
      ctx.arc(262, 882, 54, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Door 2: Detailed Bathroom Door
    P.drawDetailedDoor(ctx, 344, 520, 232, 652, {
      baseCol: '#243148', darkCol: '#151e30', handleLeft: false
    });
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText('2: BATH', 460, 496);

    // Detailed Brushed Steel Fridge (freezer split, chrome handles, yellow note & red magnet!)
    P.drawDetailedFridge(ctx, 608, 610, 166, 562);

    // DOOR 3: Uncanny miniature half-height yellow-painted paneled door beside the fridge!
    const d3x = 800, d3y = 825, d3w = 200, d3h = 347;
    if (props.thirdDoorOpen) {
      ctx.fillStyle = '#020408';
      ctx.fillRect(d3x, d3y, d3w, d3h);
      ctx.strokeStyle = P.INK;
      ctx.lineWidth = 6;
      ctx.strokeRect(d3x, d3y, d3w, d3h);
      // Half-height yellow wooden door swung ajar into dark
      ctx.fillStyle = '#ca8a04';
      ctx.beginPath();
      ctx.moveTo(d3x + d3w, d3y);
      ctx.lineTo(d3x + d3w + 56, d3y + 22);
      ctx.lineTo(d3x + d3w + 56, d3y + d3h + 22);
      ctx.lineTo(d3x + d3w, d3y + d3h);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      P.drawDetailedDoor(ctx, d3x, d3y, d3w, d3h, {
        baseCol: '#ca8a04', darkCol: '#854d0e', handleLeft: true
      });
    }
    ctx.fillStyle = '#ef4444';
    ctx.font = '900 26px monospace';
    ctx.fillText('3: ???', d3x + d3w / 2, d3y - 20);

    if (props.thirdDoorHighlight) {
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 7;
      ctx.setLineDash([16, 10]);
      ctx.beginPath();
      ctx.arc(d3x + d3w / 2, d3y + d3h / 2, 168 + Math.sin(t * 8) * 8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    if (props.yellowBootsShadow) {
      // Wet yellow trenchcoat hem + realistic rubber boots stepping in from left!
      P.drawRubberBoot(ctx, 118, 1175, 0.85);
      P.drawRubberBoot(ctx, 222, 1155, 0.85);
      ctx.fillStyle = '#ca8a04';
      ctx.strokeStyle = P.INK;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(35, 725); ctx.lineTo(275, 725); ctx.lineTo(295, 1055); ctx.lineTo(25, 1055);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  }

  // ---- EP 3: sink_drain_pov (Gooseneck Chrome Faucet + Brushed Steel Basin + Perforated Plughole!) ----
  function drawSinkDrain(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const P = global.HorrorProps;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, W, H);

    // Brushed stainless steel basin with realistic curved rim & specular highlights
    const cx = 540, cy = 860;
    const basin = ctx.createRadialGradient(cx - 80, cy - 120, 45, cx, cy, 650);
    basin.addColorStop(0, '#64748b');
    basin.addColorStop(0.32, '#334155');
    basin.addColorStop(0.7, '#475569');
    basin.addColorStop(1, '#0f172a');
    ctx.fillStyle = basin;
    ctx.fillRect(0, 0, W, H);

    // Outer rolled stainless steel sink rim
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.roundRect(75, 425, 930, 815, 64);
    ctx.stroke();
    ctx.strokeStyle = P.INK;
    ctx.lineWidth = 5;
    ctx.stroke();

    // ---- GOOSENECK CHROME KITCHEN TAP & HOT/COLD HANDLES AT TOP OF SINK ----
    // Tap base deck plate
    ctx.fillStyle = '#cbd5e1';
    ctx.strokeStyle = P.INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(350, 415, 380, 62, 24);
    ctx.fill();
    ctx.stroke();
    // Hot (red) & Cold (blue) crosshead taps
    for (const [tx, dotCol] of [[415, '#ef4444'], [665, '#38bdf8']]) {
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath(); ctx.arc(tx, 446, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = dotCol;
      ctx.beginPath(); ctx.arc(tx, 446, 9, 0, Math.PI * 2); ctx.fill();
    }
    // Curved chrome gooseneck spout overhanging sink!
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.roundRect(516, 425, 48, 175, 22);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath(); ctx.arc(540, 588, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Glistening water droplets clinging to stainless basin
    ctx.fillStyle = 'rgba(224,242,254,0.48)';
    for (const [dx, dy, dr] of [[240, 680, 9], [810, 740, 12], [295, 1040, 8], [765, 1020, 10], [360, 620, 6]]) {
      ctx.beginPath(); ctx.arc(dx, dy, dr, 0, Math.PI * 2); ctx.fill();
    }

    // ---- REALISTIC STAINLESS KITCHEN SINK PLUGHOLE STRAINER (Radial Slots + Circular Perforations!) ----
    const rimG = ctx.createLinearGradient(cx - 225, cy - 225, cx + 225, cy + 225);
    rimG.addColorStop(0, '#f8fafc');
    rimG.addColorStop(0.48, '#64748b');
    rimG.addColorStop(1, '#cbd5e1');
    ctx.fillStyle = rimG;
    ctx.strokeStyle = P.INK;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(cx, cy, 228, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Recessed brushed-steel strainer basket saucer
    const basketG = ctx.createRadialGradient(cx, cy, 24, cx, cy, 178);
    basketG.addColorStop(0, '#94a3b8');
    basketG.addColorStop(0.7, '#475569');
    basketG.addColorStop(1, '#1e293b');
    ctx.fillStyle = basketG;
    ctx.beginPath();
    ctx.arc(cx, cy, 176, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Ring of 8 authentic radial kidney-shaped kitchen sink strainer slots (pitch-dark pipe behind!)
    for (let i = 0; i < 8; i++) {
      const a0 = (i * Math.PI) / 4 + 0.14;
      const a1 = ((i + 1) * Math.PI) / 4 - 0.14;
      ctx.fillStyle = '#020617';
      ctx.strokeStyle = P.INK;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, cy, 152, a0, a1);
      ctx.arc(cx, cy, 88, a1, a0, true);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Inner ring of 8 circular plughole drainage perforations
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.fillStyle = '#020617';
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * 62, cy + Math.sin(a) * 62, 13, 0, Math.PI * 2);
      ctx.fill();
    }

    // Center chrome strainer pin knob
    ctx.fillStyle = '#e2e8f0';
    ctx.strokeStyle = P.INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx - 14, cy); ctx.lineTo(cx + 14, cy); ctx.stroke();

    // Eerie pale glinting eye peering up right through the lower-right curved strainer slot!
    if (props.pipeEyeGlint) {
      const ex = cx + 82, ey = cy + 84;
      ctx.fillStyle = 'rgba(241,245,249,0.94)';
      ctx.beginPath();
      ctx.ellipse(ex, ey, 28, 15, -0.75, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#020617';
      ctx.beginPath();
      ctx.arc(ex, ey, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex - 3, ey - 3, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Concentric acoustic whisper rings rising from plughole
    if (props.plugholeRipples) {
      for (let i = 0; i < 4; i++) {
        const phase = (t * 1.15 + i * 0.25) % 1;
        const r = 85 + phase * 395;
        ctx.strokeStyle = `rgba(56,189,248,${(1 - phase) * 0.72})`;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }

  // ---- EP 3 & EP 5: bedroom_corner (Tufted Breathing Sofa / Illustrated Height Lineup / Pleated Curtains) ----
  function drawBedroomCorner(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const P = global.HorrorProps;
    bgWash(ctx, clip.look?.bgHex);

    if (props.heightLineup) {
      // Real wainscoted flat wall + skirting board with ILLUSTRATED Lamp, Rain Boot, Laced Trainer, Steaming Mug & Red Chalk Outline!
      ctx.fillStyle = '#182235';
      ctx.fillRect(0, 440, W, 695);
      ctx.fillStyle = '#334155';
      ctx.fillRect(0, 1120, W, 30);
      ctx.fillStyle = '#0b101b';
      ctx.fillRect(0, 1150, W, H - 1150);

      // Floorboard perspective lines
      ctx.strokeStyle = 'rgba(2,6,23,0.75)';
      ctx.lineWidth = 4;
      for (let x = 90; x < W; x += 140) {
        ctx.beginPath(); ctx.moveTo(x, 1150); ctx.lineTo(x + (x - 540) * 0.5, H); ctx.stroke();
      }

      // Obsessive diagonal yellow surveyor height-order alignment line!
      ctx.strokeStyle = 'rgba(250,204,21,0.82)';
      ctx.lineWidth = 5;
      ctx.setLineDash([16, 10]);
      ctx.beginPath();
      ctx.moveTo(95, 650);
      ctx.lineTo(975, 1065);
      ctx.stroke();
      ctx.setLineDash([]);

      // 1. Real pleated table lamp (tallest!)
      P.drawTableLamp(ctx, 185, 1142, 1.45, true);
      // 2. Real tall rain boot
      P.drawRubberBoot(ctx, 395, 1130, 1.38);
      // 3. Real laced trainer sneaker
      P.drawTrainerShoe(ctx, 600, 1110, 0.92, false, 0);
      // 4. Real glossy ceramic steaming mug
      P.drawSteamingMug(ctx, 775, 1105, 1.05, t);
      // 5. Eerie crimson chalk outline of a tiny folded person waiting at the end!
      ctx.save();
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 5;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(918, 1068, 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(884, 1094, 68, 48, 14);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#ef4444';
      ctx.font = '900 22px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('NEXT', 918, 1032);
      ctx.restore();
      return;
    }

    if (props.curtainWindow) {
      // Closed pleated bedroom curtains hanging from brass rod with rings!
      ctx.fillStyle = '#151e30';
      ctx.fillRect(0, 420, W, 760);
      // Brass curtain pole & finials
      ctx.fillStyle = P.fillBrassMetal(ctx, 130, 442, 820, 22);
      ctx.strokeStyle = P.INK;
      ctx.lineWidth = 4;
      ctx.fillRect(140, 446, 800, 16);
      ctx.strokeRect(140, 446, 800, 16);
      ctx.beginPath(); ctx.arc(135, 454, 20, 0, Math.PI * 2); ctx.arc(945, 454, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Heavy pleated fabric drapery folds
      for (let x = 185; x < 895; x += 72) {
        const foldG = ctx.createLinearGradient(x, 0, x + 72, 0);
        foldG.addColorStop(0, '#0f172a');
        foldG.addColorStop(0.5, '#25334d');
        foldG.addColorStop(1, '#0b101b');
        ctx.fillStyle = foldG;
        ctx.fillRect(x, 464, 72, 685);
      }
      // Subtle cold center seam sliver between closed curtains
      ctx.fillStyle = 'rgba(186,230,253,0.45)';
      ctx.fillRect(536, 464, 8, 685);
      return;
    }

    // ---- DETAILED TUFTED BREATHING SOFA + SHOULDER BULGE + METALLIC ZIPPER CUTOUT ----
    const breathe = Math.sin(t * 2.8) * (props.sofaExhale ? 18 : 4);
    ctx.fillStyle = '#151e30';
    ctx.fillRect(0, 420, W, 670);
    ctx.fillStyle = '#0b101b';
    ctx.fillRect(0, 1090, W, H - 1090);

    P.drawDetailedSofa(ctx, 540, 935, 1.05, {
      breathe,
      shoulderBulge: !!props.shoulderBulge,
      zipperProgress: props.cushionZipper ? easeOutCubic(p) : 0
    });

    if (props.shoulderBulge) {
      // Ghostly exhaled sigh vapor rising off the sofa backrest
      ctx.fillStyle = `rgba(226,232,240,${0.18 + 0.14 * Math.sin(t * 2.8)})`;
      ctx.beginPath();
      ctx.ellipse(540, 620 - p * 45, 135 + p * 60, 46, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // ---- EP 3: wardrobe_crack (Wood-Grained Doors + Detailed Spirit Level / Woven Welcome Mat!) ----
  function drawWardrobeCrack(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const P = global.HorrorProps;
    ctx.fillStyle = '#060911';
    ctx.fillRect(0, 0, W, H);

    // Tall rich wood-grained wardrobe doors with recessed molding & brass handles
    const slitW = props.openDoors ? lerp(32, 145, easeOutCubic(p)) : 82;
    const leftW = 540 - slitW / 2 - 80;
    P.fillWoodRect(ctx, 80, 320, leftW, 880, '#2c1e16', '#170f0b', true);
    P.fillWoodRect(ctx, 540 + slitW / 2, 320, leftW, 880, '#2c1e16', '#170f0b', true);
    ctx.strokeStyle = P.INK;
    ctx.lineWidth = 6;
    ctx.strokeRect(80, 320, leftW, 880);
    ctx.strokeRect(540 + slitW / 2, 320, leftW, 880);
    // Brass vertical pulls on wardrobe doors
    ctx.fillStyle = '#ca8a04';
    ctx.beginPath();
    ctx.roundRect(540 - slitW / 2 - 42, 710, 18, 120, 8);
    ctx.roundRect(540 + slitW / 2 + 24, 710, 18, 120, 8);
    ctx.fill();
    ctx.stroke();

    // Warm eerie amber slit light pouring out between wardrobe doors
    const slitGrad = ctx.createLinearGradient(540 - slitW / 2, 0, 540 + slitW / 2, 0);
    slitGrad.addColorStop(0, '#ca8a04');
    slitGrad.addColorStop(0.5, '#fef08a');
    slitGrad.addColorStop(1, '#ca8a04');
    ctx.fillStyle = slitGrad;
    ctx.fillRect(540 - slitW / 2, 330, slitW, 860);

    if (props.spiritLevel) {
      // Detailed carpenter's spirit level (black rubber end-caps, metallic rim, ruled edge, neon bubble vial)
      const lx = 540, ly = 790;
      if (props.yellowCuff) {
        ctx.fillStyle = '#ca8a04';
        ctx.strokeStyle = P.INK;
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.roundRect(lx + 125, ly - 38, 195, 82, 14); ctx.fill(); ctx.stroke();
        // Articulated pale fingers adjusting the spirit level
        ctx.fillStyle = '#8b959e';
        for (let f = 0; f < 3; f++) {
          ctx.beginPath(); ctx.roundRect(lx + 80, ly - 30 + f * 22, 54, 18, 8); ctx.fill(); ctx.stroke();
        }
      }
      ctx.fillStyle = '#eab308';
      ctx.strokeStyle = P.INK;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(lx - 235, ly - 38, 470, 76, 8);
      ctx.fill();
      ctx.stroke();
      // Black shock-absorbing rubber end caps
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(lx - 235, ly - 38, 36, 76);
      ctx.fillRect(lx + 199, ly - 38, 36, 76);
      // Millimeter ruler ticks along top edge
      ctx.fillStyle = P.INK;
      for (let rx = lx - 185; rx <= lx + 185; rx += 16) {
        ctx.fillRect(rx, ly - 36, 2.5, rx % 32 === 0 ? 12 : 7);
      }

      // Glowing neon-green glass spirit vial + dead-center air bubble!
      ctx.fillStyle = '#84cc16';
      ctx.strokeStyle = P.INK;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(lx - 78, ly - 21, 156, 42, 18);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(lx - 22, ly - 21); ctx.lineTo(lx - 22, ly + 21);
      ctx.moveTo(lx + 22, ly - 21); ctx.lineTo(lx + 22, ly + 21);
      ctx.stroke();

      const bubbleX = lx + Math.sin(t * 2.5) * (1 - p) * 24;
      ctx.fillStyle = '#ecfccb';
      ctx.beginPath();
      ctx.ellipse(bubbleX, ly, 16, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    if (props.welcomeMat || props.welcomeMatZoom) {
      // Textured woven coir welcome mat sliding out onto carpet: "PLEASE WIPE YOUR KNEES."
      const my = props.welcomeMatZoom ? 840 : lerp(930, 995, easeOutCubic(p));
      const mw = props.welcomeMatZoom ? 740 : 580;
      const mh = props.welcomeMatZoom ? 330 : 230;

      // Drop shadow
      ctx.fillStyle = 'rgba(0,0,0,0.58)';
      ctx.beginPath(); ctx.roundRect(540 - mw / 2 + 12, my - mh / 2 + 12, mw, mh, 12); ctx.fill();

      ctx.fillStyle = '#784e2c';
      ctx.strokeStyle = '#3b2412';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.roundRect(540 - mw / 2, my - mh / 2, mw, mh, 12);
      ctx.fill();
      ctx.stroke();

      // Woven coir bristle grain
      ctx.fillStyle = 'rgba(30,15,6,0.24)';
      for (let i = 0; i < 120; i++) {
        ctx.fillRect(540 - mw / 2 + 24 + (i * 67) % (mw - 48), my - mh / 2 + 24 + (i * 41) % (mh - 48), 14, 3);
      }

      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 6;
      ctx.strokeRect(540 - mw / 2 + 24, my - mh / 2 + 24, mw - 48, mh - 48);

      ctx.fillStyle = '#dc2626';
      ctx.font = props.welcomeMatZoom ? '900 54px Impact, sans-serif' : '900 40px Impact, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('PLEASE WIPE', 540, my - 12);
      ctx.fillText('YOUR KNEES.', 540, my + 48);
    }
  }

  // ---- EP 3, 4, 5, 7: phone_ui & phone_alarm (Realistic Bezel, Cracked Glass, Detailed Corrugated Parcels!) ----
  function drawPhoneScene(ctx, scene, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const P = global.HorrorProps;
    const ph = props.phone || { caller: 'INCOMING CALL', sub: 'FLAT 4B', mode: 'call' };
    bgWash(ctx, clip.look?.bgHex);

    const hasRule = !!(beat && beat.rule);
    const px = 205, py = hasRule ? 515 : 415, pw = 670, phH = hasRule ? 625 : 700;

    // Metallic phone chassis + side power & volume buttons!
    ctx.fillStyle = '#334155';
    ctx.fillRect(px - 10, py + 110, 12, 62);
    ctx.fillRect(px - 10, py + 190, 12, 62);
    ctx.fillRect(px + pw - 2, py + 145, 12, 84);

    ctx.fillStyle = '#090d18';
    ctx.strokeStyle = ph.mode === 'dispatch' || ph.mode === 'approved' ? '#38bdf8' : '#ef4444';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.roundRect(px, py, pw, phH, 46);
    ctx.fill();
    ctx.stroke();

    // Top earpiece speaker notch & selfie lens
    ctx.fillStyle = '#1e293b';
    ctx.beginPath(); ctx.roundRect(455, py + 14, 170, 22, 11); ctx.fill();
    ctx.fillStyle = '#020617';
    ctx.beginPath(); ctx.arc(592, py + 25, 6, 0, Math.PI * 2); ctx.fill();

    // Top status bar with overcharging battery!
    const batt = ph.battery || 100;
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 23px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('NO SERVICE · 4B', px + 34, py + 62);
    ctx.fillStyle = batt > 100 ? '#ef4444' : '#e2e8f0';
    ctx.textAlign = 'right';
    ctx.fillText(`⚡ ${batt}%`, px + pw - 34, py + 62);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 44px Impact, "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(ph.caller || 'UNKNOWN', 540, py + 132);
    ctx.fillStyle = ph.mode === 'dispatch' || ph.mode === 'approved' ? '#38bdf8' : '#facc15';
    ctx.font = 'bold 23px monospace';
    ctx.fillText(ph.sub || '', 540, py + 170);

    if (ph.mode === 'gps' || ph.mode === 'gps_grid') {
      const mapY = py + 198;
      const mapH = phH - 236;
      const mapCy = mapY + mapH / 2;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(px + 36, mapY, pw - 72, mapH);
      // Faint dark radar map grid lines
      ctx.strokeStyle = 'rgba(56,189,248,0.12)';
      ctx.lineWidth = 2;
      for (let gx = px + 80; gx < px + pw - 40; gx += 64) {
        ctx.beginPath(); ctx.moveTo(gx, mapY); ctx.lineTo(gx, mapY + mapH); ctx.stroke();
      }

      if (ph.mode === 'gps_grid') {
        P.drawShippingParcel(ctx, 325, mapCy - 62, 175, 134, 'UNIT 4A', false);
        P.drawShippingParcel(ctx, 540, mapCy - 62, 175, 134, 'UNIT 4B', true);
        P.drawShippingParcel(ctx, 755, mapCy - 62, 175, 134, 'UNIT 4C', false);
        P.drawShippingParcel(ctx, 540, mapCy + 106, 175, 134, 'UNIT 4D', false);
      } else {
        P.drawShippingParcel(ctx, 540, mapCy, 420, 232, '4B — RETURN TO SENDER', true);
      }

      const gx = 540, gy = ph.mode === 'gps_grid' ? mapCy - 62 : mapCy;
      ctx.fillStyle = `rgba(56,189,248,${0.25 + 0.2 * Math.sin(t * 7)})`;
      ctx.beginPath(); ctx.arc(gx, gy, 44 + Math.sin(t * 7) * 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(gx, gy, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (ph.mode === 'battery') {
      const livePct = Math.min(104, Math.floor(101 + p * 3.8));
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.roundRect(330, 725, 420, 210, 20);
      ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(750, 785, 26, 90);
      ctx.fillStyle = 'rgba(239,68,68,0.45)';
      ctx.fillRect(344, 739, 392, 182);
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 84px monospace';
      ctx.fillText(`${livePct}%`, 540, 860);
    } else if (ph.mode === 'approved') {
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(540, 845, 115, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(485, 845); ctx.lineTo(525, 892); ctx.lineTo(605, 800);
      ctx.stroke();
    } else if (ph.mode === 'glitch307') {
      const show307 = p > 0.45 || Math.sin(t * 36) > 0.3;
      ctx.fillStyle = '#ef4444';
      ctx.font = '900 96px "Courier New", monospace';
      ctx.fillText(show307 ? '03:07 AM' : '03:13 AM', 540 + Math.sin(t * 60) * 8, 860);
    } else {
      ctx.strokeStyle = ph.mode === 'dispatch' ? '#38bdf8' : '#ef4444';
      ctx.lineWidth = 8;
      ctx.beginPath();
      for (let x = px + 55; x <= px + pw - 55; x += 10) {
        const env = Math.sin(((x - (px + 55)) / (pw - 110)) * Math.PI);
        const y = 835 + Math.sin(x * 0.055 + t * 18) * env * 110;
        if (x === px + 55) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      // Phone accept/decline call icons at bottom of phone glass
      if (ph.mode === 'incoming') {
        ctx.fillStyle = '#22c55e'; ctx.beginPath(); ctx.arc(380, py + phH - 82, 42, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(700, py + phH - 82, 42, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Subtle spiderweb screen crack on upper-right glass corner!
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(px + pw - 22, py + 32); ctx.lineTo(px + pw - 110, py + 115); ctx.lineTo(px + pw - 145, py + 195);
    ctx.moveTo(px + pw - 110, py + 115); ctx.lineTo(px + pw - 42, py + 185);
    ctx.stroke();
  }

  // ---- EP 4: mirror_lag (Glossy black screen reflection blinking late & smiling!) ----
  function drawMirrorLag(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const P = global.HorrorProps;
    bgWash(ctx, clip.look?.bgHex);

    const hasRule = !!(beat && beat.rule);
    const py = hasRule ? 515 : 420;
    const ph = hasRule ? 625 : 720;

    ctx.fillStyle = '#050810';
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.roundRect(175, py, 730, ph, 44);
    ctx.fill();
    ctx.stroke();

    // Reflected shoulders + gaunt head silhouette inside dark glass
    const cx = 540, cy = py + ph * 0.48;
    ctx.fillStyle = '#141c2c';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 215, 220, 125, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 134, 170, props.lagSmile ? 0.08 : 0, 0, Math.PI * 2);
    ctx.fill();

    // Unblinking reflected eyes with subtle ghost lag trail
    for (const sx of [-50, 50]) {
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath(); ctx.ellipse(cx + sx, cy - 26, 28, 17, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#020617';
      ctx.beginPath(); ctx.arc(cx + sx, cy - 26, 8, 0, Math.PI * 2); ctx.fill();
    }

    ctx.strokeStyle = props.lagSmile ? '#ef4444' : '#64748b';
    ctx.lineWidth = 6;
    ctx.beginPath();
    if (props.lagSmile) {
      const curve = lerp(4, 48, easeOutCubic(p));
      ctx.moveTo(cx - 64, cy + 52);
      ctx.quadraticCurveTo(cx, cy + 52 + curve, cx + 64, cy + 52);
    } else {
      ctx.moveTo(cx - 38, cy + 60);
      ctx.lineTo(cx + 38, cy + 60);
    }
    ctx.stroke();

    // Red End-Call button with phone icon
    ctx.fillStyle = '#dc2626';
    ctx.strokeStyle = P.INK;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(540, py + ph - 78, 42, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(540, py + ph - 66, 22, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  }

  // ---- EP 4 & EP 5: killer_hatch (Pencil Tally Marks OR Detailed Smoke Alarm Peephole Eye!) ----
  function drawKillerHatch(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const P = global.HorrorProps;
    bgWash(ctx, clip.look?.bgHex);

    if (props.tallyMarks) {
      ctx.fillStyle = '#1e2636';
      ctx.fillRect(0, 0, W, H);
      // Coiled landline cord & wall jack plate on left
      ctx.fillStyle = '#d6d3d1';
      ctx.strokeStyle = P.INK;
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.roundRect(145, 420, 120, 165, 10); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 10;
      ctx.beginPath();
      for (let y = 580; y < 1160; y += 22) {
        ctx.arc(205, y, 26, -Math.PI * 0.5, Math.PI * 0.5);
      }
      ctx.stroke();

      // Fresh yellow pencilled height countdown + hand-drawn ruler ticks on plaster!
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#facc15';
      ctx.font = '900 72px monospace';
      ctx.textAlign = 'left';
      for (const [txt, y] of [['6 FT', 540], ['5 FT', 760], ['4 FT...', 980]]) {
        ctx.fillText(txt, 405, y);
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(385, y + 18); ctx.lineTo(845, y + 18);
        ctx.stroke();
      }
      return;
    }

    // ---- CEILING SMOKE ALARM WITH TEST BUTTON, LED & RECESSED BRASS PEEPHOLE EYE ----
    const cx = 540, cy = 790;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, W, H);

    // Outer white molded plastic alarm base with shadow
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath(); ctx.arc(cx + 12, cy + 16, 322, 0, Math.PI * 2); ctx.fill();
    const alarmG = ctx.createRadialGradient(cx - 75, cy - 75, 40, cx, cy, 320);
    alarmG.addColorStop(0, '#f8fafc');
    alarmG.addColorStop(0.7, '#cbd5e1');
    alarmG.addColorStop(1, '#64748b');
    ctx.fillStyle = alarmG;
    ctx.strokeStyle = P.INK;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(cx, cy, 315, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Recessed plastic louver smoke vents
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 9;
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 10) {
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 195, cy + Math.sin(a) * 195);
      ctx.lineTo(cx + Math.cos(a) * 280, cy + Math.sin(a) * 280);
      ctx.stroke();
    }
    // Red LED & TEST button on plastic bezel
    ctx.fillStyle = '#ef4444';
    ctx.beginPath(); ctx.arc(cx - 185, cy + 165, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath(); ctx.roundRect(cx + 135, cy + 145, 78, 34, 8); ctx.fill(); ctx.stroke();

    // Center recessed brass peephole inside smoke alarm!
    ctx.fillStyle = P.fillBrassMetal(ctx, cx - 138, cy - 138, 276, 276);
    ctx.beginPath();
    ctx.arc(cx, cy, 138, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Giant bloodshot eye peering straight DOWN!
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(cx, cy, 108, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(220,38,38,0.75)';
    ctx.lineWidth = 3;
    for (let a = 0; a < Math.PI * 2; a += 0.55) {
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 106, cy + Math.sin(a) * 106);
      ctx.lineTo(cx + Math.cos(a + 0.1) * 52, cy + Math.sin(a + 0.1) * 52);
      ctx.stroke();
    }
    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.arc(cx, cy, 42, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(cx - 14, cy - 14, 12, 0, Math.PI * 2); ctx.fill();

    if (props.cameraFlash && p < 0.35) {
      const a = 1 - p / 0.35;
      ctx.fillStyle = `rgba(255,255,255,${a * 0.92})`;
      ctx.beginPath();
      ctx.arc(cx, cy, 480 * (1 - a * 0.4), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // ---- EP 5: window_concrete_wall (Pleated Curtains + PVC Window Lock + Weathered Concrete + Taped Post-it!) ----
  function drawWindowConcreteWall(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const P = global.HorrorProps;
    ctx.fillStyle = '#0b101b';
    ctx.fillRect(0, 0, W, H);

    // Solid poured concrete slab two feet outside glass (horizontal joint + form-tie holes + rain streaks)
    const concG = ctx.createLinearGradient(150, 390, 930, 1160);
    concG.addColorStop(0, '#64748b');
    concG.addColorStop(0.5, '#475569');
    concG.addColorStop(1, '#334155');
    ctx.fillStyle = concG;
    ctx.fillRect(150, 390, 780, 770);
    ctx.strokeStyle = 'rgba(15,23,42,0.45)';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(150, 720); ctx.lineTo(930, 720); ctx.stroke();
    // Form-tie circular concrete dimples
    ctx.fillStyle = 'rgba(15,23,42,0.52)';
    for (const [hx, hy] of [[255, 510], [825, 510], [255, 1020], [825, 1020]]) {
      ctx.beginPath(); ctx.arc(hx, hy, 12, 0, Math.PI * 2); ctx.fill();
    }

    // Double-glazed PVC window frame, cross-mullions & metallic window lock handle!
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 24;
    ctx.strokeRect(150, 390, 780, 770);
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 8;
    ctx.strokeRect(162, 402, 756, 746);
    ctx.beginPath();
    ctx.moveTo(540, 390); ctx.lineTo(540, 1160);
    ctx.moveTo(150, 775); ctx.lineTo(930, 775);
    ctx.stroke();
    // White PVC window latch handle on center mullion
    ctx.fillStyle = '#e2e8f0';
    ctx.strokeStyle = P.INK;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(528, 865, 24, 92, 8); ctx.fill(); ctx.stroke();

    // Diagonal glass reflection streaks
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 28;
    ctx.beginPath();
    ctx.moveTo(200, 680); ctx.lineTo(460, 420);
    ctx.moveTo(640, 1090); ctx.lineTo(890, 840);
    ctx.stroke();

    // Pulled-back heavy pleated curtains on left & right + top brass curtain rod
    ctx.fillStyle = P.fillBrassMetal(ctx, 0, 372, W, 18);
    ctx.fillRect(0, 372, W, 18);
    for (const sideX of [0, W - 175]) {
      for (let fx = 0; fx < 175; fx += 35) {
        ctx.fillStyle = fx % 70 === 0 ? '#1e293b' : '#0f172a';
        ctx.fillRect(sideX + fx, 388, 35, H - 388);
      }
    }

    // Bright yellow Post-it note stuck to concrete with translucent glossy tape strip!
    ctx.save();
    ctx.translate(540, 775);
    ctx.rotate(-0.04);
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#854d0e';
    ctx.lineWidth = 6;
    ctx.shadowColor = 'rgba(0,0,0,0.58)';
    ctx.shadowBlur = 24;
    ctx.fillRect(-190, -155, 380, 310);
    ctx.shadowBlur = 0;
    ctx.strokeRect(-190, -155, 380, 310);
    // Translucent Scotch tape across top center!
    ctx.fillStyle = 'rgba(241,245,249,0.52)';
    ctx.fillRect(-58, -178, 116, 42);

    ctx.fillStyle = '#0f172a';
    ctx.font = '900 48px Impact, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('DO NOT TAP', 0, -16);
    ctx.fillText('THE GLASS.', 0, 48);
    ctx.restore();

    if (props.stickyTap) {
      const beatSec = p * (beat.dur || 3.5);
      for (const kt of [0.15, 0.55, 0.95]) {
        const dt = beatSec - kt;
        if (dt > 0 && dt < 0.7) {
          ctx.strokeStyle = `rgba(239,68,68,${(1 - dt / 0.7) * 0.85})`;
          ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.arc(540, 775, 70 + dt * 380, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    }
  }

  // ---- EP 5 & EP 6: two_cops_stool (Inspector + Cardboard Cutout Twin on Wooden Stool + Duct-Taped Speaker + Bike Lamp!) ----
  function drawTwoCopsStool(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const P = global.HorrorProps;
    const cx = 540, cy = 805, R = 405;
    const blueOn = props.blueStrobe && Math.sin(t * 22) > 0;

    ctx.fillStyle = '#060911';
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.clip();

    const bg = ctx.createRadialGradient(cx, cy - 120, 40, cx, cy, R);
    bg.addColorStop(0, props.blueStrobe
      ? (blueOn ? 'rgba(56,189,248,0.68)' : 'rgba(239,68,68,0.52)')
      : 'rgba(148,163,184,0.28)');
    bg.addColorStop(1, '#090d18');
    ctx.fillStyle = bg;
    ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

    const charObj = (clip.characters || []).find(c => c.role === 'antagonist');
    if (props.bikeLampZoom) {
      // Macro on cheap plastic handlebar bicycle strobe lamp clipped crookedly to yellow raincoat collar!
      ctx.fillStyle = '#ca8a04';
      ctx.fillRect(cx - 320, cy - 90, 640, 520);
      // Black rubber strap & mounting clip
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = P.INK;
      ctx.lineWidth = 7;
      ctx.beginPath(); ctx.roundRect(cx - 175, cy - 45, 350, 70, 16); ctx.fill(); ctx.stroke();
      // Molded plastic bike lamp housing
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.roundRect(cx - 130, cy - 108, 260, 162, 28); ctx.fill(); ctx.stroke();
      // Faceted glowing strobe LED lens!
      const ledCol = blueOn ? '#38bdf8' : '#ef4444';
      const ledG = ctx.createRadialGradient(cx, cy - 26, 8, cx, cy - 26, 62);
      ledG.addColorStop(0, '#ffffff');
      ledG.addColorStop(0.45, ledCol);
      ledG.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = ledG;
      ctx.beginPath(); ctx.arc(cx, cy - 26, 58, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(cx, cy - 26, 36, 0, Math.PI * 2); ctx.stroke();
      // Tiny rubber power button on top
      ctx.fillStyle = '#475569';
      ctx.fillRect(cx - 28, cy - 122, 56, 18);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 26px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('BIKE LED — £4.99', cx, cy + 115);
    } else if (charObj) {
      // Detailed 4-legged wooden kitchen stool with cross-braces!
      P.fillWoodRect(ctx, 608, 1018, 162, 26, '#92400e', '#451a03', false);
      ctx.strokeStyle = P.INK;
      ctx.lineWidth = 4;
      ctx.strokeRect(608, 1018, 162, 26);
      ctx.fillStyle = '#78350f';
      for (const lx of [624, 738]) {
        ctx.fillRect(lx, 1044, 18, 165); ctx.strokeRect(lx, 1044, 18, 165);
      }
      ctx.fillRect(624, 1110, 132, 14); ctx.strokeRect(624, 1110, 132, 14);

      // Second "Officer" = visibly flat corrugated cardboard cutout taped onto wooden stool!
      ctx.save();
      if (props.cutoutFallen) {
        ctx.translate(690, 1040);
        ctx.rotate(lerp(0.05, 1.38, easeOutCubic(p)));
        ctx.translate(-690, -1040);
      }
      global.HorrorCharacters.drawCharacterRig(ctx, {
        ...charObj,
        appearance: { ...charObj.appearance, outfitType: 'hivis_over_coat', badgeText: 'POLIS (REAL)', accessory: 'none' }
      }, { x: 688, y: 780, scale: 0.68, t, isCardboard: true });

      // Silver duct-tape strips + black pill Bluetooth speaker taped under cutout's chin!
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(646, 842, 84, 10);
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = P.INK;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(664, 834, 48, 26, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.arc(688, 847, 5, 0, Math.PI * 2); ctx.fill();

      if (props.waveCutoutArm) {
        ctx.save();
        ctx.translate(775, 865);
        ctx.rotate(-0.4 + Math.sin(t * 10) * 0.25);
        ctx.fillStyle = '#d6b482';
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 5;
        ctx.fillRect(-16, -95, 32, 105);
        ctx.strokeRect(-16, -95, 32, 105);
        ctx.restore();
      }
      ctx.restore();

      // Real Inspector on left with blinking cycling lamp clipped to yellow collar
      global.HorrorCharacters.drawCharacterRig(ctx, {
        ...charObj,
        appearance: { ...charObj.appearance, outfitType: 'hivis_over_coat', badgeText: 'NEW YOU', accessory: 'none' }
      }, { x: 405, y: 808, scale: 0.78, t });

      if (props.blueStrobe) {
        ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.roundRect(428, 874, 34, 34, 8); ctx.fill();
        ctx.fillStyle = blueOn ? '#38bdf8' : '#ef4444';
        ctx.beginPath(); ctx.arc(445, 891, 13, 0, Math.PI * 2); ctx.fill();
      }
    }

    const vig = ctx.createRadialGradient(cx, cy, R * 0.52, cx, cy, R);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(2,4,10,0.92)');
    ctx.fillStyle = vig;
    ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    ctx.restore();

    ctx.strokeStyle = P.fillBrassMetal(ctx, cx - R, cy - R, R * 2, R * 2);
    ctx.lineWidth = 30;
    ctx.beginPath();
    ctx.arc(cx, cy, R + 14, 0, Math.PI * 2);
    ctx.stroke();
  }

  // ---- EP 6 CLIMAX & EP 7 FINALE: box_peephole_inside (Raw Plywood Box, Draped Raincoat, Iron Slide-Bolt!) ----
  function drawBoxPeepholeInside(ctx, beat, clip, p, t) {
    const props = beat.sceneProps || {};
    const P = global.HorrorProps;
    ctx.fillStyle = '#05070e';
    ctx.fillRect(0, 0, W, H);

    if (props.lanyardReveal) {
      // POV looking straight down inside box at YOUR OWN yellow trenchcoat lapels, metal clip & "NEW YOU" badge!
      ctx.fillStyle = '#ca8a04';
      ctx.fillRect(140, 380, 800, 880);
      // Folded storm lapels + dark shirt collar
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.moveTo(395, 380); ctx.lineTo(540, 685); ctx.lineTo(685, 380); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#a16207';
      ctx.strokeStyle = P.INK;
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(395, 380); ctx.lineTo(310, 520); ctx.lineTo(395, 650); ctx.lineTo(540, 685); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(685, 380); ctx.lineTo(770, 520); ctx.lineTo(685, 650); ctx.lineTo(540, 685); ctx.closePath(); ctx.fill(); ctx.stroke();

      // Woven black lanyard strap + chrome alligator clip
      ctx.strokeStyle = '#090d18';
      ctx.lineWidth = 16;
      ctx.beginPath(); ctx.moveTo(440, 380); ctx.lineTo(540, 635); ctx.lineTo(640, 380); ctx.stroke();
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(524, 616, 32, 34); ctx.strokeRect(524, 616, 32, 34);

      // Laminated badge card
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 8;
      ctx.beginPath(); ctx.roundRect(350, 645, 380, 240, 16); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(354, 649, 372, 58);
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 30px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('UNIT 4B — INSPECTOR', 540, 688);
      ctx.fillStyle = '#0f172a';
      ctx.font = '900 66px Impact, sans-serif';
      ctx.fillText('NEW YOU', 540, 795);
      // Barcode strip
      ctx.fillStyle = '#334155';
      for (let bx = 405; bx < 675; bx += 14) ctx.fillRect(bx, 825, bx % 28 === 0 ? 7 : 3, 36);
      return;
    }

    if (props.tapeEngraved) {
      // Macro on heavy coiled brass tape measure casing (lock thumb-switch, screw rivets, protruding yellow blade + engraved plate!)
      // Protruding yellow blade tip at bottom
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = P.INK;
      ctx.lineWidth = 6;
      ctx.fillRect(465, 1015, 150, 150);
      ctx.strokeRect(465, 1015, 150, 150);
      // Red thumb lock switch on top-right
      ctx.fillStyle = '#dc2626';
      ctx.beginPath(); ctx.roundRect(755, 585, 76, 130, 16); ctx.fill(); ctx.stroke();

      // Main brushed brass casing
      ctx.fillStyle = P.fillBrassMetal(ctx, 210, 480, 660, 560);
      ctx.lineWidth = 10;
      ctx.beginPath(); ctx.roundRect(210, 480, 660, 560, 88); ctx.fill(); ctx.stroke();
      for (const [sx, sy] of [[275, 545], [805, 545], [275, 975], [805, 975]]) {
        P.drawScrewHead(ctx, sx, sy, 14, sx * 0.05);
      }

      ctx.fillStyle = '#090d18';
      ctx.beginPath(); ctx.roundRect(285, 585, 510, 355, 32); ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.font = '900 46px Impact, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('MEASURE THEM', 540, 740);
      ctx.fillStyle = '#ef4444';
      ctx.fillText('TO BREATHE.', 540, 810);
      return;
    }

    // Pinching raw wood-grained plywood crate walls left & right with corner nail heads!
    const pinchW = 195 + (props.boxPinch || 0.25) * 145;
    P.fillWoodRect(ctx, 0, 0, pinchW, H, props.pitchDark ? '#1a110a' : '#3b2819', '#120b06', true);
    P.fillWoodRect(ctx, W - pinchW, 0, pinchW, H, props.pitchDark ? '#1a110a' : '#3b2819', '#120b06', true);
    ctx.strokeStyle = P.INK;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(pinchW, 0); ctx.lineTo(pinchW, H);
    ctx.moveTo(W - pinchW, 0); ctx.lineTo(W - pinchW, H);
    ctx.stroke();

    // Realistic draped yellow raincoat hanging on turned wooden wall peg inside box!
    if (props.yellowCoatPeg) {
      P.drawHangingRaincoat(ctx, pinchW + 10, 540, 0.96, t);
    }

    if (!props.pitchDark) {
      const glow = ctx.createRadialGradient(540, 745, 10, 540, 745, 250);
      glow.addColorStop(0, 'rgba(254,249,195,0.95)');
      glow.addColorStop(0.28, 'rgba(250,204,21,0.34)');
      glow.addColorStop(1, 'rgba(5,7,14,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(pinchW, 480, W - pinchW * 2, 540);

      ctx.strokeStyle = P.fillBrassMetal(ctx, 490, 695, 100, 100);
      ctx.lineWidth = 16;
      ctx.beginPath();
      ctx.arc(540, 745, 48, 0, Math.PI * 2);
      ctx.stroke();

      // Horizontal brushed brass mail slot below peephole
      ctx.fillStyle = P.fillBrassMetal(ctx, 365, 975, 350, 48);
      ctx.strokeStyle = P.INK;
      ctx.lineWidth = 5;
      ctx.fillRect(365, 975, 350, 48);
      ctx.strokeRect(365, 975, 350, 48);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(390, 990, 300, 18);

      if (props.feedTape) {
        ctx.fillStyle = '#facc15';
        ctx.fillRect(512, 996, 56, 175);
        ctx.strokeRect(512, 996, 56, 175);
      }
    }

    if (props.boltLockedFlash) {
      // Heavy realistic iron slide-bolt slamming shut with U-staples, hex bolts & knob handle!
      P.drawHeavySlideBolt(ctx, 540, 860, 1.05, easeOutCubic(p));
      ctx.fillStyle = '#ef4444';
      ctx.font = '900 32px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('BOLT LOCKED', 540, 978);
    }
  }

  function drawSeriesScene(ctx, scene, beat, clip, p, t) {
    const P = global.HorrorProps;
    switch (scene) {
      case 'lift_arriving':
      case 'lift_broken':
        drawLiftScene(ctx, scene, beat, clip, p, t);
        return true;
      case 'stairwell_climb':
      case 'stairwell_shadow':
        drawStairwellScene(ctx, scene, beat, clip, p, t);
        return true;
      case 'killer_behind':
        drawKillerBehind(ctx, beat, clip, p, t);
        return true;
      case 'door_count_wall':
        drawDoorCountWall(ctx, beat, clip, p, t);
        return true;
      case 'sink_drain_pov':
        drawSinkDrain(ctx, beat, clip, p, t);
        return true;
      case 'bedroom_corner':
        drawBedroomCorner(ctx, beat, clip, p, t);
        return true;
      case 'bedroom_loft': {
        // Detailed tiled dark bathroom threshold + mirror glimpse + brass ceiling rose + braided pull-cord with acorn handle!
        bgWash(ctx, clip.look?.bgHex);
        // Dark ceramic bathroom tiles inside open doorway
        ctx.fillStyle = '#0b1220';
        ctx.fillRect(220, 420, 640, 820);
        ctx.strokeStyle = 'rgba(148,163,184,0.12)';
        ctx.lineWidth = 3;
        for (let tx = 220; tx <= 860; tx += 80) { ctx.beginPath(); ctx.moveTo(tx, 420); ctx.lineTo(tx, 1240); ctx.stroke(); }
        for (let ty = 420; ty <= 1240; ty += 80) { ctx.beginPath(); ctx.moveTo(220, ty); ctx.lineTo(860, ty); ctx.stroke(); }
        // Glimpse of bathroom mirror & white porcelain basin on right
        ctx.fillStyle = '#1e293b'; ctx.strokeStyle = P.INK; ctx.lineWidth = 6;
        ctx.fillRect(615, 565, 195, 290); ctx.strokeRect(615, 565, 195, 290);
        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath(); ctx.roundRect(595, 935, 235, 78, [12, 12, 38, 38]); ctx.fill(); ctx.stroke();
        // Doorframe wood jambs
        P.fillWoodRect(ctx, 165, 400, 58, 860, '#2a1d15', '#140d09', true);
        P.fillWoodRect(ctx, 857, 400, 58, 860, '#2a1d15', '#140d09', true);
        // Ceiling rose + swaying white braided pull-cord + turned chrome acorn toggle!
        const sw = Math.sin(t * 2.5) * 20;
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath(); ctx.ellipse(540, 428, 42, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = 7;
        ctx.beginPath(); ctx.moveTo(540, 440); ctx.quadraticCurveTo(540 + sw * 0.4, 640, 540 + sw, 825); ctx.stroke();
        ctx.fillStyle = '#e2e8f0';
        ctx.strokeStyle = P.INK;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.ellipse(540 + sw, 865, 22, 42, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ca8a04';
        ctx.fillRect(524 + sw, 824, 32, 16);
        return true;
      }
      case 'bed_pov': {
        bgWash(ctx, clip.look?.bgHex);
        if (beat.sceneProps?.coatHangerPhone) {
          // Under-bed POV: pleated hanging bed valance curtain at top, dark wood floorboards below,
          // realistic wire coat hanger hooking a glowing cracked smartphone!
          ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 405, W, 315);
          // Pleated scalloped bed skirt folds
          for (let fx = 0; fx < W; fx += 90) {
            ctx.fillStyle = fx % 180 === 0 ? '#27354f' : '#182235';
            ctx.fillRect(fx, 405, 90, 315);
          }
          ctx.fillStyle = '#05070e'; ctx.fillRect(0, 720, W, 560);
          // Floorboard perspective cracks
          ctx.strokeStyle = 'rgba(30,41,59,0.55)'; ctx.lineWidth = 4;
          for (let fx = 120; fx < W; fx += 180) { ctx.beginPath(); ctx.moveTo(fx, 720); ctx.lineTo(fx + (fx - 540) * 0.5, 1280); ctx.stroke(); }

          const pullX = lerp(740, 520, easeOutCubic(p));
          // Glowing smartphone pulled across dusty floorboards!
          ctx.fillStyle = 'rgba(239,68,68,0.32)';
          ctx.beginPath(); ctx.arc(pullX + 35, 945, 130, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#090d18'; ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.roundRect(pullX - 35, 855, 132, 195, 18); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ef4444'; ctx.font = '900 22px monospace'; ctx.textAlign = 'center';
          ctx.fillText('YOU', pullX + 31, 935);
          ctx.fillStyle = '#22c55e'; ctx.beginPath(); ctx.arc(pullX + 31, 1005, 16, 0, Math.PI * 2); ctx.fill();

          // Real bent silver wire coat hanger reaching in from left hooking phone!
          P.drawWireCoatHanger(ctx, pullX - 220, 955, -0.08, 1.05);
        } else {
          // Detailed paneled Front Door blocked sideways by a realistic wooden slatted bed with mattress, pillows & folded duvet!
          ctx.fillStyle = '#151e30'; ctx.fillRect(0, 420, W, 760);
          ctx.fillStyle = '#0b101b'; ctx.fillRect(0, 1180, W, H - 1180);
          P.drawDetailedDoor(ctx, 295, 465, 490, 715, { baseCol: '#1f293d', darkCol: '#111827', peephole: true, plaque: '4B' });

          // Wooden slatted bed headboard + frame bolted sideways across the doorway!
          P.fillWoodRect(ctx, 135, 735, 810, 385, '#78350f', '#451a03', false);
          ctx.strokeStyle = P.INK; ctx.lineWidth = 7; ctx.strokeRect(135, 735, 810, 385);
          // Wooden headboard vertical slats on left
          for (let sy = 760; sy < 1095; sy += 44) {
            ctx.fillStyle = '#451a03'; ctx.fillRect(158, sy, 85, 22);
          }
          // Quilted mattress + folded blue duvet blanket + two plump white pillows!
          ctx.fillStyle = '#e2e8f0';
          ctx.beginPath(); ctx.roundRect(245, 765, 665, 325, 18); ctx.fill(); ctx.stroke();
          // Two plump pillows
          ctx.fillStyle = '#f8fafc';
          ctx.beginPath();
          ctx.roundRect(268, 790, 135, 125, 24);
          ctx.roundRect(268, 935, 135, 125, 24);
          ctx.fill(); ctx.stroke();
          // Folded rumpled duvet blanket
          ctx.fillStyle = '#1e3a5f';
          ctx.beginPath(); ctx.roundRect(425, 770, 480, 315, 14); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.moveTo(455, 775); ctx.lineTo(455, 1080); ctx.stroke();
          // Steel bolts pinning the bed frame straight into the doorframe!
          for (const [bx, by] of [[165, 760], [915, 760], [165, 1095], [915, 1095]]) {
            P.drawScrewHead(ctx, bx, by, 13, 0.5);
          }
        }
        return true;
      }
      case 'wardrobe_crack':
        drawWardrobeCrack(ctx, beat, clip, p, t);
        return true;
      case 'phone_ui':
      case 'phone_alarm':
        drawPhoneScene(ctx, scene, beat, clip, p, t);
        return true;
      case 'mirror_lag':
        drawMirrorLag(ctx, beat, clip, p, t);
        return true;
      case 'killer_hatch':
        drawKillerHatch(ctx, beat, clip, p, t);
        return true;
      case 'window_concrete_wall':
        drawWindowConcreteWall(ctx, beat, clip, p, t);
        return true;
      case 'two_cops_stool':
        drawTwoCopsStool(ctx, beat, clip, p, t);
        return true;
      case 'box_peephole_inside':
        drawBoxPeepholeInside(ctx, beat, clip, p, t);
        return true;
      default:
        return false;
    }
  }

  global.HorrorSeriesScenes = { drawSeriesScene };
})(window);
