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
    ctx.save();
    ctx.rotate(headTilt);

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

  global.HorrorCharacters = {
    drawCharacterRig,
    shadeHex,
    deterministicHash
  };
})(window);
