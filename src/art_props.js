// ============================================================================
// FLAT 4B HORROR STUDIO — Illustrated 2D Vector Prop & Material Library
// Enforces the 5-Part Object Craft Standard:
//   1. Unmistakable multi-part silhouette (zero box/circle crutches)
//   2. 3-tone directional shading (base + shadow plane + bright rim highlight)
//   3. Hierarchical dark ink contours (5-6px outer, 2-3px inner seams)
//   4. Material cues (wood grain, metallic sheen, fabric folds, glass, cardboard)
//   5. Contact / ambient occlusion shadows grounding every object
// ============================================================================
(function (global) {
  'use strict';

  const INK = '#060911';

  // ---- MATERIAL HELPERS ----
  function fillWoodRect(ctx, x, y, w, h, baseCol, darkCol, vertical) {
    const g = vertical
      ? ctx.createLinearGradient(x, y, x + w, y)
      : ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, darkCol);
    g.addColorStop(0.25, baseCol);
    g.addColorStop(0.75, baseCol);
    g.addColorStop(1, darkCol);
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);

    // Subtle organic wood grain lines
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    ctx.strokeStyle = 'rgba(0,0,0,0.22)';
    ctx.lineWidth = 2;
    const step = 18;
    if (vertical) {
      for (let gx = x + 8; gx < x + w; gx += step) {
        ctx.beginPath();
        ctx.moveTo(gx, y);
        ctx.bezierCurveTo(gx + 5, y + h * 0.33, gx - 5, y + h * 0.66, gx + 2, y + h);
        ctx.stroke();
      }
    } else {
      for (let gy = y + 8; gy < y + h; gy += step) {
        ctx.beginPath();
        ctx.moveTo(x, gy);
        ctx.bezierCurveTo(x + w * 0.33, gy + 4, x + w * 0.66, gy - 4, x + w, gy + 1);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function fillBrassMetal(ctx, x, y, w, h) {
    const g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, '#fde047');
    g.addColorStop(0.28, '#ca8a04');
    g.addColorStop(0.55, '#fef08a');
    g.addColorStop(0.82, '#854d0e');
    g.addColorStop(1, '#422006');
    return g;
  }

  function drawScrewHead(ctx, x, y, r, angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle || 0.4);
    ctx.fillStyle = '#713f12';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#090d18';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-r * 0.72, 0);
    ctx.lineTo(r * 0.72, 0);
    ctx.stroke();
    ctx.restore();
  }

  // ---- ANATOMICAL BARE FEET + PAJAMA HEMS ----
  function drawBareFoot(ctx, x, y, scale, isRight, topDown) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale((isRight ? 1 : -1) * (scale || 1), scale || 1);

    // Contact shadow on floor/mat
    ctx.fillStyle = 'rgba(0,0,0,0.48)';
    ctx.beginPath();
    ctx.ellipse(6, 12, 54, 118, 0.04, 0, Math.PI * 2);
    ctx.fill();

    // Sculpted foot sole & arch contour
    const skinG = ctx.createLinearGradient(-48, -110, 48, 100);
    skinG.addColorStop(0, '#cbd5e1');
    skinG.addColorStop(0.55, '#94a3b8');
    skinG.addColorStop(1, '#64748b');
    ctx.fillStyle = skinG;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;

    ctx.beginPath();
    // Big toe ball (left/inner side when isRight=true -> -x)
    ctx.moveTo(-36, -86);
    ctx.bezierCurveTo(-50, -35, -34, 15, -36, 78);
    ctx.bezierCurveTo(-36, 114, 24, 118, 34, 82);
    ctx.bezierCurveTo(44, 30, 52, -32, 42, -74);
    ctx.bezierCurveTo(22, -104, -18, -106, -36, -86);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle ankle/tendon highlight lines
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-18, -72); ctx.lineTo(-10, 12);
    ctx.moveTo(4, -68); ctx.lineTo(6, 14);
    ctx.moveTo(22, -62); ctx.lineTo(18, 10);
    ctx.stroke();

    // Five sculpted toes with toenails!
    const toes = [
      { tx: -30, ty: -112, rx: 16, ry: 20, rot: -0.06 },
      { tx: -6,  ty: -116, rx: 11, ry: 17, rot: 0.0 },
      { tx: 14,  ty: -111, rx: 10, ry: 15, rot: 0.05 },
      { tx: 31,  ty: -102, rx: 9,  ry: 13, rot: 0.1 },
      { tx: 44,  ty: -88,  rx: 8,  ry: 11, rot: 0.18 }
    ];
    for (const toe of toes) {
      ctx.save();
      ctx.translate(toe.tx, toe.ty);
      ctx.rotate(toe.rot);
      ctx.fillStyle = skinG;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(0, 0, toe.rx, toe.ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Subtle nail plate
      ctx.fillStyle = 'rgba(241,245,249,0.52)';
      ctx.beginPath();
      ctx.roundRect(-toe.rx * 0.55, -toe.ry * 0.72, toe.rx * 1.1, toe.ry * 0.65, 4);
      ctx.fill();
      ctx.restore();
    }

    // Pajama trouser cuff at ankle when viewed from low perspective
    if (!topDown) {
      ctx.fillStyle = '#1e3a5f';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.roundRect(-52, 58, 104, 78, 14);
      ctx.fill();
      ctx.stroke();
      // Subtle pajama stripes
      ctx.strokeStyle = 'rgba(148,163,184,0.28)';
      ctx.lineWidth = 4;
      for (let sx = -34; sx <= 34; sx += 17) {
        ctx.beginPath(); ctx.moveTo(sx, 62); ctx.lineTo(sx, 132); ctx.stroke();
      }
    }
    ctx.restore();
  }

  // ---- REALISTIC DETAILED TRAINER / SNEAKER (with sole, laces, heel tab) ----
  function drawTrainerShoe(ctx, x, y, scale, flipX, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot || 0);
    ctx.scale((flipX ? -1 : 1) * (scale || 1), scale || 1);

    // Contact shadow
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.beginPath();
    ctx.ellipse(0, 44, 96, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    // Sculpted upper shoe body
    const upperG = ctx.createLinearGradient(-80, -45, 80, 30);
    upperG.addColorStop(0, '#cbd5e1');
    upperG.addColorStop(0.55, '#94a3b8');
    upperG.addColorStop(1, '#475569');
    ctx.fillStyle = upperG;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-88, 22);
    ctx.lineTo(-82, -26); // heel counter
    ctx.quadraticCurveTo(-55, -44, -26, -16); // ankle collar dip
    ctx.lineTo(-4, -46);  // tongue top
    ctx.quadraticCurveTo(22, -48, 36, -18);
    ctx.bezierCurveTo(68, -14, 96, -2, 96, 22); // toe box
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Dark side accent stripe
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.moveTo(-58, 12);
    ctx.lineTo(-10, -8);
    ctx.lineTo(24, 12);
    ctx.lineTo(-28, 18);
    ctx.closePath();
    ctx.fill();

    // Chunky white rubber outsole + tread notches
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(-94, 18, 194, 24, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#334155';
    ctx.fillRect(-90, 34, 186, 8);

    // Criss-cross shoelaces & eyelets
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const lx = -2 + i * 14;
      const ly = -32 + i * 9;
      ctx.beginPath();
      ctx.moveTo(lx - 7, ly - 5);
      ctx.lineTo(lx + 9, ly + 4);
      ctx.stroke();
    }
    // Tied bow loop
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(-8, -48, 16, 8, -0.4, 0, Math.PI * 2);
    ctx.ellipse(12, -52, 16, 8, 0.35, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // ---- REALISTIC TUFTED SOFA (wooden legs, piped cushions, optional bulge/zipper) ----
  function drawDetailedSofa(ctx, cx, cy, scale, opts) {
    const o = opts || {};
    const breathe = o.breathe || 0;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale || 1, scale || 1);

    // Ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.beginPath();
    ctx.ellipse(0, 152, 345, 36, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tapered wooden legs
    ctx.fillStyle = '#451a03';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    for (const [lx, tilt] of [[-285, -10], [285, 10]]) {
      ctx.beginPath();
      ctx.moveTo(lx - 14, 92);
      ctx.lineTo(lx + 14, 92);
      ctx.lineTo(lx + 8 + tilt, 156);
      ctx.lineTo(lx - 8 + tilt, 156);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Backrest with directional upholstery gradient
    const backG = ctx.createLinearGradient(0, -245, 0, 10);
    backG.addColorStop(0, '#9a3412');
    backG.addColorStop(0.55, '#7c2d12');
    backG.addColorStop(1, '#431407');
    ctx.fillStyle = backG;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.roundRect(-305, -245 - breathe * 0.4, 610, 240 + breathe * 0.4, 28);
    ctx.fill();
    ctx.stroke();

    // Tufted button indentations & diamond crease folds
    ctx.strokeStyle = 'rgba(20,8,4,0.48)';
    ctx.lineWidth = 3;
    for (const bx of [-175, 0, 175]) {
      const by = -142 - breathe * 0.2;
      ctx.beginPath();
      ctx.moveTo(bx - 22, by - 18); ctx.lineTo(bx + 22, by + 18);
      ctx.moveTo(bx + 22, by - 18); ctx.lineTo(bx - 22, by + 18);
      ctx.stroke();
      ctx.fillStyle = '#431407';
      ctx.beginPath();
      ctx.arc(bx, by, 8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Eerie human shoulder/head bulge pushing out from INSIDE sofa upholstery!
    if (o.shoulderBulge) {
      const bg = ctx.createRadialGradient(0, -140, 12, 0, -135, 185);
      bg.addColorStop(0, 'rgba(254,215,170,0.34)');
      bg.addColorStop(0.55, 'rgba(180,83,9,0.22)');
      bg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.ellipse(0, -125, 190, 95, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, -210, 56, 0, Math.PI * 2);
      ctx.fill();
      // Fabric stress wrinkles stretching over the shape
      ctx.strokeStyle = 'rgba(255,237,213,0.25)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -210, 54, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    }

    // Two piped seat cushions
    const seatG = ctx.createLinearGradient(0, -30, 0, 88);
    seatG.addColorStop(0, '#c2410c');
    seatG.addColorStop(0.45, '#9a3412');
    seatG.addColorStop(1, '#5c1d0c');
    ctx.fillStyle = seatG;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    for (const sx of [-265, 2]) {
      ctx.beginPath();
      ctx.roundRect(sx, -35 - breathe * 0.35, 263, 112 + breathe * 0.35, 16);
      ctx.fill();
      ctx.stroke();
      // Top piped highlight
      ctx.strokeStyle = 'rgba(254,215,170,0.26)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(sx + 16, -27 - breathe * 0.35);
      ctx.lineTo(sx + 247, -27 - breathe * 0.35);
      ctx.stroke();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
    }

    // Base apron frame
    ctx.fillStyle = '#431407';
    ctx.beginPath();
    ctx.roundRect(-305, 68, 610, 44, 10);
    ctx.fill();
    ctx.stroke();

    // Sculpted rolled armrests (left & right)
    for (const ax of [-336, 268]) {
      ctx.fillStyle = backG;
      ctx.beginPath();
      ctx.roundRect(ax, -135, 68, 232, 24);
      ctx.fill();
      ctx.stroke();
      // Armrest front face roll highlight
      ctx.fillStyle = '#9a3412';
      ctx.beginPath();
      ctx.arc(ax + 34, -104, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Full-width brass zipper & peeled-back upholstery flap exposing unmistakable corrugated cardboard torso/spine cutout!
    if (o.zipperProgress > 0) {
      const zp = 0.48 + o.zipperProgress * 0.52;
      const zipLeft = -248;
      const zipRight = -248 + zp * 496;
      const tearH = 92 + zp * 58;

      // Dark hollowed cavity beneath peeled cushion fabric
      ctx.fillStyle = '#060911';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(zipLeft, -110);
      ctx.lineTo(zipRight, -110);
      ctx.quadraticCurveTo((zipLeft + zipRight) / 2, -110 + tearH * 1.35, zipLeft, -110);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Unmistakable corrugated cardboard HUMAN HEAD/SHOULDERS/SPINE CUTOUT stitched inside!
      ctx.save();
      ctx.clip();
      ctx.fillStyle = '#c89d66';
      ctx.strokeStyle = '#5c280b';
      ctx.lineWidth = 5;
      // Cutout silhouette lying horizontally across cushion interior (head left, shoulders & ribs right)
      ctx.beginPath();
      ctx.arc(-145, -52, 42, 0, Math.PI * 2); // head cutout
      ctx.roundRect(-95, -96, 255, 92, 26);   // shoulders & back cutout
      ctx.fill();
      ctx.stroke();
      // Corrugated cardboard vertical rib texture
      ctx.strokeStyle = 'rgba(92,40,11,0.34)';
      ctx.lineWidth = 2.5;
      for (let rx = -195; rx < 175; rx += 11) {
        ctx.beginPath(); ctx.moveTo(rx, -110); ctx.lineTo(rx, 45); ctx.stroke();
      }
      // Realistic hand-drawn red vertebral spine & rib notches down the center of the cutout!
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(-102, -52); ctx.lineTo(148, -52);
      ctx.stroke();
      for (let vx = -72; vx <= 120; vx += 24) {
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(vx - 5, -62, 10, 20);
      }
      ctx.restore();

      // Peeled-down orange upholstery fabric flap hanging forward below the opening!
      ctx.fillStyle = '#7c2d12';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(zipLeft, -110);
      ctx.quadraticCurveTo((zipLeft + zipRight) / 2, -110 + tearH * 1.15, zipRight, -110);
      ctx.quadraticCurveTo((zipLeft + zipRight) / 2, -110 + tearH * 1.55, zipLeft, -110);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Full-width horizontal brass zipper track + individual metallic teeth + dangling zipper pull tab!
      ctx.strokeStyle = '#ca8a04';
      ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(-252, -110); ctx.lineTo(252, -110); ctx.stroke();
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 5;
      ctx.setLineDash([6, 6]);
      ctx.beginPath(); ctx.moveTo(-252, -110); ctx.lineTo(252, -110); ctx.stroke();
      ctx.setLineDash([]);

      // Metal zipper slider & angled pull tab at zipRight
      ctx.fillStyle = '#eab308';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect(zipRight - 14, -124, 28, 28, 6); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(zipRight - 8, -98, 18, 42, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#090d18';
      ctx.beginPath(); ctx.arc(zipRight + 1, -68, 4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // ---- REALISTIC CERAMIC MUG WITH HANDLE, TEA SURFACE & STEAM ----
  function drawSteamingMug(ctx, x, y, scale, t) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale || 1, scale || 1);

    // Handle
    ctx.strokeStyle = INK;
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(32, 0, 22, -Math.PI * 0.48, Math.PI * 0.48);
    ctx.stroke();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(32, 0, 22, -Math.PI * 0.48, Math.PI * 0.48);
    ctx.stroke();

    // Cylindrical body with ceramic shading
    const mugG = ctx.createLinearGradient(-34, 0, 34, 0);
    mugG.addColorStop(0, '#94a3b8');
    mugG.addColorStop(0.32, '#f8fafc');
    mugG.addColorStop(0.75, '#cbd5e1');
    mugG.addColorStop(1, '#64748b');
    ctx.fillStyle = mugG;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(-34, -38, 68, 78, [6, 6, 14, 14]);
    ctx.fill();
    ctx.stroke();

    // Top oval rim + dark amber tea surface
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.ellipse(0, -36, 34, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.ellipse(0, -35, 26, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Gloss specular streak
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.fillRect(-20, -22, 8, 48);

    // Curling steam wisps
    ctx.strokeStyle = 'rgba(248,250,252,0.58)';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    for (let s = -1; s <= 1; s++) {
      const sx = s * 13;
      const ph = (t || 0) * 2.8 + s * 1.4;
      ctx.beginPath();
      ctx.moveTo(sx, -48);
      ctx.bezierCurveTo(sx + Math.sin(ph) * 12, -74, sx - Math.sin(ph) * 10, -98, sx + Math.cos(ph) * 7, -124);
      ctx.stroke();
    }
    ctx.restore();
  }

  // ---- REALISTIC TABLE LAMP (base, brass stem, conical pleated shade + glow) ----
  function drawTableLamp(ctx, x, y, scale, lit) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale || 1, scale || 1);

    if (lit) {
      const glow = ctx.createRadialGradient(0, -145, 20, 0, -90, 220);
      glow.addColorStop(0, 'rgba(254,240,138,0.52)');
      glow.addColorStop(1, 'rgba(254,240,138,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, -120, 220, 0, Math.PI * 2);
      ctx.fill();
    }

    // Weighted ceramic base
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 56, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Turned stem
    ctx.fillStyle = '#ca8a04';
    ctx.fillRect(-10, -130, 20, 130);
    ctx.strokeRect(-10, -130, 20, 130);
    ctx.beginPath();
    ctx.arc(0, -52, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Conical fabric lampshade with inner light spill
    const shadeG = ctx.createLinearGradient(-85, -240, 85, -120);
    shadeG.addColorStop(0, '#fef08a');
    shadeG.addColorStop(0.5, '#eab308');
    shadeG.addColorStop(1, '#854d0e');
    ctx.fillStyle = shadeG;
    ctx.beginPath();
    ctx.moveTo(-54, -245);
    ctx.lineTo(54, -245);
    ctx.lineTo(86, -118);
    ctx.lineTo(-86, -118);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Shade pleat lines
    ctx.strokeStyle = 'rgba(66,32,6,0.38)';
    ctx.lineWidth = 3;
    for (const f of [-0.6, -0.2, 0.2, 0.6]) {
      ctx.beginPath();
      ctx.moveTo(f * 50, -243);
      ctx.lineTo(f * 80, -120);
      ctx.stroke();
    }
    ctx.restore();
  }

  // ---- REALISTIC RAIN BOOT (calf shaft, lugged rubber sole, heel) ----
  function drawRubberBoot(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale || 1, scale || 1);

    const g = ctx.createLinearGradient(-50, -180, 60, 0);
    g.addColorStop(0, '#475569');
    g.addColorStop(0.45, '#334155');
    g.addColorStop(1, '#0f172a');
    ctx.fillStyle = g;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;

    ctx.beginPath();
    ctx.moveTo(-48, -195);
    ctx.lineTo(28, -195);
    ctx.lineTo(32, -55);
    ctx.quadraticCurveTo(78, -42, 86, -10);
    ctx.lineTo(86, 8);
    ctx.lineTo(-54, 8);
    ctx.lineTo(-54, -195);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Top trim cuff & specular wet sheen
    ctx.fillStyle = '#ca8a04';
    ctx.fillRect(-50, -198, 82, 16);
    ctx.strokeRect(-50, -198, 82, 16);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(-34, -168, 12, 130);

    // Thick lugged sole + heel
    ctx.fillStyle = '#090d18';
    ctx.fillRect(-56, 4, 146, 18);
    ctx.restore();
  }

  // ---- REALISTIC VINTAGE WALL LANDLINE PHONE (Handset, Coiled Cord, 12-Key Keypad) ----
  function drawVintageLandline(ctx, cx, cy, scale, lineOpen, t) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale || 1, scale || 1);

    // Wall shadow
    ctx.fillStyle = 'rgba(0,0,0,0.48)';
    ctx.beginPath();
    ctx.roundRect(-145, -210, 310, 445, 28);
    ctx.fill();

    // Main beige molded body
    const bodyG = ctx.createLinearGradient(-150, -220, 150, 220);
    bodyG.addColorStop(0, '#e7e5e4');
    bodyG.addColorStop(0.55, '#d6d3d1');
    bodyG.addColorStop(1, '#78716c');
    ctx.fillStyle = bodyG;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(-150, -215, 300, 430, 26);
    ctx.fill();
    ctx.stroke();

    // Recessed cradle at top
    ctx.fillStyle = '#57534e';
    ctx.beginPath();
    ctx.roundRect(-115, -185, 230, 82, 12);
    ctx.fill();
    ctx.stroke();

    // Sculpted beige telephone handset (lifted/tilted off cradle when lineOpen!)
    ctx.save();
    if (lineOpen) {
      ctx.translate(88, -245);
      ctx.rotate(0.45 + Math.sin((t || 0) * 3) * 0.03);
    } else {
      ctx.translate(0, -172);
    }
    ctx.fillStyle = '#d6d3d1';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(-175, -34, 350, 56, 26);
    ctx.fill();
    ctx.stroke();
    // Ear & mouth cups
    ctx.beginPath();
    ctx.arc(-145, 10, 40, 0, Math.PI * 2);
    ctx.arc(145, 10, 40, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Coiled spiral telephone cord hanging on left side
    ctx.strokeStyle = '#a8a29e';
    ctx.lineWidth = 8;
    ctx.beginPath();
    for (let cy0 = -100; cy0 <= 230; cy0 += 20) {
      ctx.arc(-172, cy0, 20, -Math.PI * 0.65, Math.PI * 0.65);
    }
    ctx.stroke();

    // Status LCD strip
    ctx.fillStyle = '#090d18';
    ctx.fillRect(-112, -84, 224, 52);
    ctx.fillStyle = lineOpen ? '#22c55e' : '#ef4444';
    ctx.font = '900 30px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(lineOpen ? 'LINE OPEN' : 'DIAL: 999', 0, -49);

    // 3x4 tactile push-button keypad (with '9' glowing crimson!)
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
    for (let i = 0; i < 12; i++) {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const kx = -76 + col * 76;
      const ky = 10 + row * 52;
      const is9 = keys[i] === '9';
      ctx.fillStyle = is9 ? '#ef4444' : '#f5f5f4';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(kx - 28, ky - 19, 56, 38, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = is9 ? '#ffffff' : '#1c1917';
      ctx.font = '900 22px monospace';
      ctx.fillText(keys[i], kx, ky + 8);
    }
    ctx.restore();
  }

  // ---- REALISTIC BARE EDISON LIGHT BULB (braided cord, brass socket, glass + glowing coil) ----
  function drawEdisonBulb(ctx, x, y, scale, flick) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale || 1, scale || 1);

    // Brass screw socket
    ctx.fillStyle = fillBrassMetal(ctx, -20, -68, 40, 42);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(-20, -68, 40, 38, 6);
    ctx.fill();
    ctx.stroke();
    // Screw threads
    ctx.strokeStyle = '#422006';
    ctx.lineWidth = 2.5;
    for (let ty = -58; ty <= -38; ty += 8) {
      ctx.beginPath(); ctx.moveTo(-18, ty); ctx.lineTo(18, ty); ctx.stroke();
    }

    // Translucent glass pear envelope
    const bulbG = ctx.createRadialGradient(0, 6, 4, 0, 4, 42);
    bulbG.addColorStop(0, `rgba(255,253,230,${0.98 * flick})`);
    bulbG.addColorStop(0.55, `rgba(254,240,138,${0.86 * flick})`);
    bulbG.addColorStop(1, `rgba(234,179,8,${0.32 * flick})`);
    ctx.fillStyle = bulbG;
    ctx.strokeStyle = 'rgba(254,249,195,0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-16, -30);
    ctx.bezierCurveTo(-20, -14, -38, -2, -36, 16);
    ctx.arc(0, 16, 36, Math.PI, 0, true);
    ctx.bezierCurveTo(38, -2, 20, -14, 16, -30);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing tungsten filament coil inside glass!
    ctx.strokeStyle = `rgba(255,255,255,${flick})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-9, -24);
    ctx.lineTo(-10, 12);
    ctx.lineTo(-4, 4);
    ctx.lineTo(0, 16);
    ctx.lineTo(4, 4);
    ctx.lineTo(10, 12);
    ctx.lineTo(9, -24);
    ctx.stroke();

    // Curved glass specular reflection
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 16, 26, Math.PI * 1.05, Math.PI * 1.42);
    ctx.stroke();
    ctx.restore();
  }

  // ---- REALISTIC HEAVY IRON SLIDE-BOLT (plate, U-staples, sliding barrel & handle) ----
  function drawHeavySlideBolt(ctx, cx, cy, scale, lockedProgress) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale || 1, scale || 1);

    // Backplate (left door side)
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(-210, -58, 280, 116, 10);
    ctx.fill();
    ctx.stroke();

    // Keeper staple plate (right jamb side)
    ctx.beginPath();
    ctx.roundRect(88, -58, 122, 116, 10);
    ctx.fill();
    ctx.stroke();

    // Hex bolts on corners
    for (const [bx, by] of [[-188, -36], [-188, 36], [46, -36], [46, 36], [186, -36], [186, 36]]) {
      drawScrewHead(ctx, bx, by, 9, bx * 0.1);
    }

    // Sliding steel rod moving smoothly into keeper!
    const slideX = -65 + (lockedProgress ?? 1) * 95;
    const rodG = ctx.createLinearGradient(0, -18, 0, 18);
    rodG.addColorStop(0, '#e2e8f0');
    rodG.addColorStop(0.5, '#94a3b8');
    rodG.addColorStop(1, '#334155');
    ctx.fillStyle = rodG;
    ctx.beginPath();
    ctx.roundRect(slideX - 135, -18, 295, 36, 14);
    ctx.fill();
    ctx.stroke();

    // U-shaped metal guide bridges over rod
    ctx.fillStyle = '#475569';
    for (const ux of [-125, 4, 126]) {
      ctx.beginPath();
      ctx.roundRect(ux - 18, -32, 36, 64, 6);
      ctx.fill();
      ctx.stroke();
    }

    // Heavy round bolt knob handle
    ctx.fillStyle = '#64748b';
    ctx.beginPath();
    ctx.roundRect(slideX - 92, -16, 22, 74, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.arc(slideX - 81, 56, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // ---- REALISTIC HANGING YELLOW TRENCHCOAT ON WOODEN WALL PEG ----
  function drawHangingRaincoat(ctx, x, y, scale, t) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale || 1, scale || 1);
    const sway = Math.sin((t || 0) * 1.4) * 0.025;
    ctx.rotate(sway);

    // Turned wooden wall peg
    ctx.fillStyle = '#78350f';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Draped mustard trenchcoat silhouette with storm collar, folds & pocket flap!
    const coatG = ctx.createLinearGradient(-75, 0, 85, 340);
    coatG.addColorStop(0, '#eab308');
    coatG.addColorStop(0.55, '#ca8a04');
    coatG.addColorStop(1, '#713f12');
    ctx.fillStyle = coatG;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.bezierCurveTo(-55, 40, -82, 160, -72, 415);
    ctx.quadraticCurveTo(-18, 435, 22, 408);
    ctx.quadraticCurveTo(68, 432, 86, 395);
    ctx.bezierCurveTo(96, 200, 64, 52, 0, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Deep vertical fabric fold shadows
    ctx.strokeStyle = 'rgba(66,32,6,0.55)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-12, 54); ctx.quadraticCurveTo(-36, 210, -28, 398);
    ctx.moveTo(16, 62); ctx.quadraticCurveTo(38, 225, 32, 392);
    ctx.stroke();

    // Draped sleeve & pocket flap + dark horn buttons
    ctx.fillStyle = '#a16207';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(-24, 225, 68, 24, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1f2937';
    for (const by of [115, 168, 285]) {
      ctx.beginPath(); ctx.arc(14, by, 7, 0, Math.PI * 2); ctx.fill();
    }

    // Wet specular rain droplets glistening on yellow rubberized fabric
    ctx.fillStyle = 'rgba(254,249,195,0.45)';
    for (const [dx, dy] of [[-28, 120], [22, 190], [-14, 310], [42, 275]]) {
      ctx.beginPath(); ctx.ellipse(dx, dy, 4, 9, 0.1, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // ---- REALISTIC WIRE COAT HANGER ----
  function drawWireCoatHanger(ctx, x, y, angle, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle || 0);
    ctx.scale(scale || 1, scale || 1);

    ctx.strokeStyle = INK;
    ctx.lineWidth = 11;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const trace = () => {
      ctx.beginPath();
      // Twisted hook reaching right
      ctx.moveTo(175, -18);
      ctx.arc(192, -6, 18, -Math.PI * 0.85, Math.PI * 0.45);
      ctx.moveTo(174, -4);
      ctx.lineTo(136, -4);
      // Bent elongated wire triangle
      ctx.lineTo(-140, -52);
      ctx.lineTo(-140, 44);
      ctx.lineTo(136, -4);
    };
    trace(); ctx.stroke();
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 5;
    trace(); ctx.stroke();
    ctx.restore();
  }

  // ---- REALISTIC DETAILED DOOR PANEL WITH MOLDING, HANDLE & DEADBOLT ----
  function drawDetailedDoor(ctx, x, y, w, h, opts) {
    const o = opts || {};
    ctx.save();
    // Outer frame casing
    ctx.fillStyle = '#0c111d';
    ctx.fillRect(x - 12, y - 12, w + 24, h + 12);

    // Door leaf with wood grain
    fillWoodRect(ctx, x, y, w, h, o.baseCol || '#1d273b', o.darkCol || '#111827', true);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.strokeRect(x, y, w, h);

    // Beveled recessed upper & lower molding panels
    const padX = Math.max(18, w * 0.14);
    const panW = w - padX * 2;
    const panels = [
      [x + padX, y + h * 0.08, panW, h * 0.34],
      [x + padX, y + h * 0.50, panW, h * 0.40]
    ];
    for (const [px, py, pw, ph] of panels) {
      ctx.fillStyle = 'rgba(5,8,16,0.34)';
      ctx.fillRect(px, py, pw, ph);
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(px, py + ph); ctx.lineTo(px + pw, py + ph); ctx.lineTo(px + pw, py);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(0,0,0,0.65)';
      ctx.beginPath();
      ctx.moveTo(px + pw, py); ctx.lineTo(px, py); ctx.lineTo(px, py + ph);
      ctx.stroke();
    }

    // Brass peephole (if front door)
    if (o.peephole) {
      ctx.fillStyle = '#eab308';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x + w * 0.5, y + h * 0.30, Math.max(7, w * 0.032), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Brass handle & deadbolt (left or right side)
    const hx = o.handleLeft ? x + w * 0.14 : x + w * 0.86;
    const hy = y + h * 0.52;
    ctx.fillStyle = fillBrassMetal(ctx, hx - 12, hy - 34, 24, 68);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(hx - 10, hy - 30, 20, 62, 6);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(hx, hy + 8, Math.max(10, w * 0.05), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Brass door plaque ("4B")
    if (o.plaque) {
      ctx.fillStyle = '#ca8a04';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(x + w * 0.5 - 32, y + h * 0.14, 64, 34, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#090d18';
      ctx.font = '900 22px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(o.plaque, x + w * 0.5, y + h * 0.14 + 24);
    }
    ctx.restore();
  }

  // ---- REALISTIC REFRIGERATOR (freezer split, steel handles, sticky notes & magnets) ----
  function drawDetailedFridge(ctx, x, y, w, h) {
    ctx.save();
    // Side shadow
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(x + 12, y + 12, w, h);

    const fG = ctx.createLinearGradient(x, y, x + w, y);
    fG.addColorStop(0, '#64748b');
    fG.addColorStop(0.25, '#94a3b8');
    fG.addColorStop(0.7, '#475569');
    fG.addColorStop(1, '#1e293b');
    ctx.fillStyle = fG;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 10);
    ctx.fill();
    ctx.stroke();

    // Freezer split seam
    const splitY = y + h * 0.34;
    ctx.fillStyle = '#090d18';
    ctx.fillRect(x, splitY, w, 8);

    // Chrome vertical handles
    ctx.fillStyle = '#e2e8f0';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(x + 16, splitY - 88, 12, 72, 5);
    ctx.roundRect(x + 16, splitY + 22, 12, 118, 5);
    ctx.fill();
    ctx.stroke();

    // Tiny fridge magnets & yellow note
    ctx.fillStyle = '#facc15';
    ctx.fillRect(x + w * 0.45, y + 36, 42, 46);
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(x + w * 0.45 + 21, y + 40, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // ---- REALISTIC CORRUGATED SHIPPING PARCEL WITH FLAPS & BARCODE ----
  function drawShippingParcel(ctx, cx, cy, w, h, label, is4B) {
    ctx.save();
    ctx.translate(cx, cy);
    // Drop shadow
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(-w / 2 + 10, -h / 2 + 10, w, h);

    // Cardboard box body
    const boxG = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
    boxG.addColorStop(0, is4B ? '#b45309' : '#78350f');
    boxG.addColorStop(0.5, is4B ? '#92400e' : '#5c280b');
    boxG.addColorStop(1, '#451a03');
    ctx.fillStyle = boxG;
    ctx.strokeStyle = is4B ? '#facc15' : '#090d18';
    ctx.lineWidth = is4B ? 5 : 4;
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.strokeRect(-w / 2, -h / 2, w, h);

    // Center flap seam + translucent tan packing tape strip
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.lineTo(w / 2, 0); ctx.stroke();
    ctx.fillStyle = 'rgba(254,240,138,0.28)';
    ctx.fillRect(-w / 2, -16, w, 32);

    // White shipping sticker with barcode lines
    const sw = Math.min(w * 0.72, 230);
    const sh = Math.min(h * 0.36, 68);
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.fillRect(-sw / 2, h / 2 - sh - 12, sw, sh);
    ctx.strokeRect(-sw / 2, h / 2 - sh - 12, sw, sh);

    ctx.fillStyle = '#090d18';
    ctx.font = `900 ${w > 240 ? 20 : 15}px monospace`;
    ctx.textAlign = 'center';
    ctx.fillText(label, 0, h / 2 - sh + 12);

    // Mini barcode bars
    for (let bx = -sw * 0.38; bx < sw * 0.38; bx += 7) {
      ctx.fillRect(bx, h / 2 - 30, (Math.abs(Math.round(bx)) % 2 === 0 ? 3 : 1.5), 14);
    }
    ctx.restore();
  }

  global.HorrorProps = {
    INK,
    fillWoodRect,
    fillBrassMetal,
    drawScrewHead,
    drawBareFoot,
    drawTrainerShoe,
    drawDetailedSofa,
    drawSteamingMug,
    drawTableLamp,
    drawRubberBoot,
    drawVintageLandline,
    drawEdisonBulb,
    drawHeavySlideBolt,
    drawHangingRaincoat,
    drawWireCoatHanger,
    drawDetailedDoor,
    drawDetailedFridge,
    drawShippingParcel
  };
})(window);
