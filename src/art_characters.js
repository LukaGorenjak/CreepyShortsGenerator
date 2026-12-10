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

    // Ears
    ctx.fillStyle = skinDark;
    ctx.beginPath();
    ctx.ellipse(-104, -58, 18, 34, -0.1, 0, Math.PI * 2);
    ctx.ellipse(104, -58, 18, 34, 0.1, 0, Math.PI * 2);
    ctx.fill();

    // Sculpted angular skull & narrow gaunt jaw
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.moveTo(0, -210);
    ctx.bezierCurveTo(96, -210, 112, -135, 104, -55);
    ctx.bezierCurveTo(98, 2, 62, 54, 0, 68);
    ctx.bezierCurveTo(-62, 54, -98, 2, -104, -55);
    ctx.bezierCurveTo(-112, -135, -96, -210, 0, -210);
    ctx.closePath();
    ctx.fill();

    // Directional dramatic face shadow (top-down corridor lamp)
    const faceShade = ctx.createRadialGradient(0, -145, 25, 0, -45, 190);
    faceShade.addColorStop(0, 'rgba(255,255,255,0.14)');
    faceShade.addColorStop(0.55, 'rgba(0,0,0,0.0)');
    faceShade.addColorStop(1, 'rgba(5,8,18,0.52)');
    ctx.fillStyle = faceShade;
    ctx.fill();

    // Cheekbone hollows
    ctx.fillStyle = 'rgba(15,23,42,0.22)';
    ctx.beginPath();
    ctx.ellipse(-64, -18, 22, 34, 0.35, 0, Math.PI * 2);
    ctx.ellipse(64, -18, 22, 34, -0.35, 0, Math.PI * 2);
    ctx.fill();

    // Overhead bald skull sheen or hair
    if (app.hairStyle === 'bald' || !app.hairStyle) {
      ctx.fillStyle = skinLight;
      ctx.globalAlpha = 0.25;
      ctx.beginPath();
      ctx.ellipse(-18, -162, 46, 22, -0.22, 0, Math.PI * 2);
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

    // ---- EYES (Bloodshot, heavy bags, contracted pupils) ----
    const eyeY = -82;
    const eyeOffsetX = 44;
    const eyeW = expressionOverride === 'wide_eyed' ? 34 : 30;
    const eyeH = (expressionOverride === 'wide_eyed' ? 25 : 21) * (1 - blinkAmt * 0.92);

    // Sunken eye sockets + heavy bags
    if (app.eyeBags !== false) {
      ctx.fillStyle = 'rgba(30,27,54,0.48)';
      ctx.beginPath();
      ctx.ellipse(-eyeOffsetX, eyeY + 8, 38, 26, 0.1, 0, Math.PI * 2);
      ctx.ellipse(eyeOffsetX, eyeY + 8, 38, 26, -0.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(15,23,42,0.52)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(-eyeOffsetX, eyeY + 6, 30, 0.2, Math.PI - 0.2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(eyeOffsetX, eyeY + 6, 30, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }

    for (const side of [-1, 1]) {
      const ex = side * eyeOffsetX;
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, eyeW, Math.max(2, eyeH), 0, 0, Math.PI * 2);
      ctx.fillStyle = '#f1f5f9';
      ctx.fill();
      ctx.clip();

      // Crimson bloodshot veins
      if (app.bloodshot) {
        ctx.strokeStyle = 'rgba(220,38,38,0.68)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(ex - eyeW, eyeY - 4);
        ctx.lineTo(ex - eyeW * 0.45, eyeY - 2);
        ctx.lineTo(ex - eyeW * 0.28, eyeY - 8);
        ctx.moveTo(ex + eyeW, eyeY + 3);
        ctx.lineTo(ex + eyeW * 0.48, eyeY + 1);
        ctx.lineTo(ex + eyeW * 0.3, eyeY + 7);
        ctx.moveTo(ex - eyeW * 0.85, eyeY + 9);
        ctx.lineTo(ex - eyeW * 0.42, eyeY + 5);
        ctx.stroke();
      }

      // Small unnerving contracted iris + pinpoint pupil
      const px = ex + pupilDartX;
      const py = eyeY + pupilDartY;
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(px, py, 9.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#020617';
      ctx.beginPath();
      ctx.arc(px, py, 5.2, 0, Math.PI * 2);
      ctx.fill();

      // Cold pinhole specular glint
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(px - 3, py - 3, 2.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // Crisp dark eyelid outline
      ctx.strokeStyle = '#090d18';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, eyeW, Math.max(2, eyeH), 0, 0, Math.PI * 2);
      ctx.stroke();

      // Eyebrows driven by expression
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (expressionOverride === 'scowl') {
        ctx.moveTo(ex - side * 26, eyeY - 22);
        ctx.lineTo(ex + side * 28, eyeY - 36);
      } else {
        // Politely arched uncanny brows
        ctx.moveTo(ex - 26, eyeY - 28);
        ctx.quadraticCurveTo(ex, eyeY - 40, ex + 26, eyeY - 28);
      }
      ctx.stroke();
    }

    // Gaunt sharp nose ridge
    ctx.strokeStyle = 'rgba(15,23,42,0.55)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(0, -80);
    ctx.lineTo(-4, -34);
    ctx.lineTo(10, -28);
    ctx.stroke();

    // ---- MOUTH / EXPRESSION ----
    const mouthY = 12;
    const twitch = isCardboard ? 0 : Math.sin(t * 6.5) * (expressionOverride === 'stitched_grin' ? 1.2 : 0.4);
    ctx.save();
    if (expressionOverride === 'stitched_grin' || expressionOverride === 'grin') {
      // Wide stretched calm grin
      ctx.fillStyle = '#090d18';
      ctx.beginPath();
      ctx.moveTo(-66, mouthY - 12 + twitch);
      ctx.quadraticCurveTo(0, mouthY + 34, 66, mouthY - 12 - twitch);
      ctx.quadraticCurveTo(0, mouthY + 8, -66, mouthY - 12 + twitch);
      ctx.closePath();
      ctx.fill();

      // Pale clenched teeth strip
      ctx.save();
      ctx.clip();
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(-62, mouthY - 8, 124, 30);
      // Individual tooth dividers
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2.4;
      for (let tx = -48; tx <= 48; tx += 12) {
        ctx.beginPath();
        ctx.moveTo(tx, mouthY - 10);
        ctx.lineTo(tx, mouthY + 28);
        ctx.stroke();
      }
      // Horizontal bite line
      ctx.beginPath();
      ctx.moveTo(-62, mouthY + 6);
      ctx.quadraticCurveTo(0, mouthY + 18, 62, mouthY + 6);
      ctx.stroke();
      ctx.restore();

      // Outer smile crease & stitched cheek pulls
      ctx.strokeStyle = '#090d18';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(-72, mouthY - 16 + twitch);
      ctx.quadraticCurveTo(0, mouthY + 36, 72, mouthY - 16 - twitch);
      ctx.stroke();

      if (expressionOverride === 'stitched_grin') {
        ctx.strokeStyle = 'rgba(15,23,42,0.72)';
        ctx.lineWidth = 2.5;
        for (const sx of [-72, -62, 62, 72]) {
          ctx.beginPath();
          ctx.moveTo(sx, mouthY - 24);
          ctx.lineTo(sx, mouthY - 2);
          ctx.stroke();
        }
      }
    } else if (expressionOverride === 'scowl') {
      ctx.strokeStyle = '#090d18';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(-42, mouthY + 12);
      ctx.quadraticCurveTo(0, mouthY - 4, 42, mouthY + 12);
      ctx.stroke();
    } else {
      ctx.strokeStyle = '#090d18';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-34, mouthY + 4);
      ctx.lineTo(34, mouthY + 4);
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
