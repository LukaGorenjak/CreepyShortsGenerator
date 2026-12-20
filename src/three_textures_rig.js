// ============================================================================
// FLAT 4B HORROR STUDIO — Three.js PS1/VHS Procedural Grime Textures & 3D Rigs
// Zero flat "plastic 3D": every surface gets procedural grime + NearestFilter crunch
// ============================================================================
(function (global) {
  'use strict';

  const texCache = new Map();

  function makeCanvasTex(key, w, h, drawFn, repeatX, repeatY, nearest) {
    if (key && texCache.has(key)) return texCache.get(key);
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    drawFn(ctx, w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    if (repeatX || repeatY) tex.repeat.set(repeatX || 1, repeatY || 1);
    if (nearest !== false) {
      tex.magFilter = THREE.NearestFilter;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
    }
    tex.needsUpdate = true;
    if (key) texCache.set(key, tex);
    return tex;
  }

  function addGrimeNoise(ctx, w, h, alpha, seedStart) {
    let s = seedStart || 4211;
    const img = ctx.getImageData(0, 0, w, h);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      s = (s * 1664525 + 1013904223) >>> 0;
      const n = ((s >>> 24) - 128) * alpha;
      d[i] = Math.max(0, Math.min(255, d[i] + n));
      d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + n));
      d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + n));
    }
    ctx.putImageData(img, 0, 0);
  }

  function getTextures() {
    if (texCache.has('__bundle__')) return texCache.get('__bundle__');

    const plasterWall = makeCanvasTex('plasterWall', 256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#252c3b';
      ctx.fillRect(0, 0, w, h);
      // Damp water streaks descending from ceiling
      for (let i = 0; i < 18; i++) {
        const x = (i * 37) % w;
        const g = ctx.createLinearGradient(0, 0, 0, 120 + (i % 4) * 30);
        g.addColorStop(0, 'rgba(8,10,16,0.58)');
        g.addColorStop(1, 'rgba(8,10,16,0)');
        ctx.fillStyle = g;
        ctx.fillRect(x, 0, 14 + (i % 3) * 8, 160);
      }
      // Subtle hairline cracks
      ctx.strokeStyle = 'rgba(5,7,12,0.75)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(42, 0); ctx.lineTo(54, 48); ctx.lineTo(46, 98); ctx.lineTo(66, 145);
      ctx.moveTo(190, 256); ctx.lineTo(176, 200); ctx.lineTo(188, 152);
      ctx.stroke();
      addGrimeNoise(ctx, w, h, 0.22, 1001);
    }, 2, 1);

    const stripedWallpaper = makeCanvasTex('stripedWallpaper', 256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#2b394e';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#1d2738';
      for (let x = 0; x < w; x += 32) ctx.fillRect(x, 0, 14, h);
      ctx.fillStyle = 'rgba(202,138,4,0.12)';
      for (let x = 14; x < w; x += 32) ctx.fillRect(x, 0, 3, h);
      addGrimeNoise(ctx, w, h, 0.2, 2002);
    }, 3, 1);

    const floorboards = makeCanvasTex('floorboards', 256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#221811';
      ctx.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 32) {
        ctx.fillStyle = (x / 32) % 2 === 0 ? '#2a1e15' : '#1e150e';
        ctx.fillRect(x, 0, 30, h);
        ctx.fillStyle = '#090705';
        ctx.fillRect(x + 30, 0, 2, h);
      }
      ctx.strokeStyle = 'rgba(0,0,0,0.28)';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 40; i++) {
        ctx.beginPath();
        ctx.moveTo((i * 19) % w, 0);
        ctx.lineTo(((i * 19) % w) + 4, h);
        ctx.stroke();
      }
      addGrimeNoise(ctx, w, h, 0.22, 3003);
    }, 3, 4);

    const corridorTile = makeCanvasTex('corridorTile', 256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#262e3a';
      ctx.fillRect(0, 0, w, h);
      for (let gx = 0; gx < 4; gx++) {
        for (let gy = 0; gy < 4; gy++) {
          ctx.fillStyle = (gx + gy) % 2 === 0 ? '#2b3442' : '#1f2733';
          ctx.fillRect(gx * 64 + 2, gy * 64 + 2, 60, 60);
        }
      }
      addGrimeNoise(ctx, w, h, 0.22, 4004);
    }, 3, 5);

    const woodDoor = makeCanvasTex('woodDoor', 256, 512, (ctx, w, h) => {
      ctx.fillStyle = '#2b2019';
      ctx.fillRect(0, 0, w, h);
      // Recessed upper & lower door panels
      for (const [y, ph] of [[38, 180], [268, 200]]) {
        ctx.fillStyle = '#1c1510';
        ctx.fillRect(32, y, w - 64, ph);
        ctx.strokeStyle = '#3f3025';
        ctx.lineWidth = 4;
        ctx.strokeRect(32, y, w - 64, ph);
        ctx.strokeStyle = '#0b0806';
        ctx.lineWidth = 3;
        ctx.strokeRect(42, y + 10, w - 84, ph - 20);
      }
      addGrimeNoise(ctx, w, h, 0.18, 5005);
    }, 1, 1);

    const concreteWall = makeCanvasTex('concreteWall', 256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#525d6c';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(15,23,42,0.55)';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, 128); ctx.lineTo(w, 128); ctx.stroke();
      ctx.fillStyle = 'rgba(15,23,42,0.65)';
      for (const [hx, hy] of [[44, 54], [212, 54], [44, 198], [212, 198]]) {
        ctx.beginPath(); ctx.arc(hx, hy, 7, 0, Math.PI * 2); ctx.fill();
      }
      addGrimeNoise(ctx, w, h, 0.3, 6006);
    }, 2, 2);

    const plywood = makeCanvasTex('plywood', 256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#47301c';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(20,10,4,0.42)';
      ctx.lineWidth = 3;
      for (let x = 8; x < w; x += 22) {
        ctx.beginPath();
        ctx.moveTo(x, 0); ctx.bezierCurveTo(x + 8, 85, x - 8, 170, x, h); ctx.stroke();
      }
      // Wood knots
      ctx.fillStyle = 'rgba(18,10,4,0.55)';
      ctx.beginPath(); ctx.ellipse(76, 94, 14, 24, 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(196, 188, 12, 20, -0.1, 0, Math.PI * 2); ctx.fill();
      addGrimeNoise(ctx, w, h, 0.26, 7007);
    }, 2, 2);

    const cardboard = makeCanvasTex('cardboard', 256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#a97b49';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(66,32,6,0.34)';
      ctx.lineWidth = 2;
      for (let x = 0; x < w; x += 8) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      addGrimeNoise(ctx, w, h, 0.2, 8008);
    }, 1, 1);

    const coirMat = makeCanvasTex('coirMat', 256, 128, (ctx, w, h) => {
      ctx.fillStyle = '#5c3f24';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#2d1d0f';
      ctx.lineWidth = 10;
      ctx.strokeRect(8, 8, w - 16, h - 16);
      addGrimeNoise(ctx, w, h, 0.36, 9009);
    }, 1, 1);

    const tapeRibbon = makeCanvasTex('tapeRibbon', 128, 512, (ctx, w, h) => {
      ctx.fillStyle = '#facc15';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#ca8a04';
      ctx.fillRect(0, 0, 12, h);
      ctx.fillRect(w - 12, 0, 12, h);
      ctx.fillStyle = '#090d18';
      ctx.font = '900 26px monospace';
      ctx.textAlign = 'right';
      for (let y = 16; y < h; y += 16) {
        const major = y % 64 === 0;
        ctx.fillRect(0, y, major ? 54 : 28, major ? 5 : 3);
        if (major) ctx.fillText(`${y / 16}"`, w - 16, y + 9);
      }
    }, 1, 2);

    const brassMetal = makeCanvasTex('brassMetal', 128, 128, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#fde047');
      g.addColorStop(0.5, '#a16207');
      g.addColorStop(1, '#ca8a04');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      addGrimeNoise(ctx, w, h, 0.16, 1111);
    }, 1, 1);

    // Hand-painted UNCANNY STIPPLED CHIAROSCURO horror head texture ("No, I'm not a Human" x 8-Bit Ditherpunk!)
    // Deliberately asymmetrical eyes, pitch-black sunken orbital hollows, crosshatched gaunt cheeks, uneven yellowed grin!
    function makeUncannyHeadTex(key, isScowl) {
      return makeCanvasTex(key, 512, 256, (ctx, w, h) => {
        // Sickly pale corpse-olive / ash grey base (never clean flat cartoon grey!)
        ctx.fillStyle = isScowl ? '#636d6a' : '#7b847c';
        ctx.fillRect(0, 0, w, h);

        // Harsh chiaroscuro skull shadow: top/sides/chin plunge deep into pitch black!
        const rad = ctx.createRadialGradient(252, 118, 22, 256, 128, 128);
        rad.addColorStop(0, isScowl ? 'rgba(205,214,198,0.34)' : 'rgba(222,228,210,0.42)');
        rad.addColorStop(0.55, 'rgba(30,36,34,0.28)');
        rad.addColorStop(1, 'rgba(3,5,8,0.92)');
        ctx.fillStyle = rad;
        ctx.fillRect(0, 0, w, h);

        const cx = 256;
        // Deep hollow sunken cheekbones & gaunt temple trenches (stippled hatching!)
        ctx.fillStyle = 'rgba(4,6,10,0.72)';
        ctx.beginPath();
        ctx.ellipse(cx - 64, 152, 24, 42, 0.28, 0, Math.PI * 2);
        ctx.ellipse(cx + 66, 148, 25, 44, -0.25, 0, Math.PI * 2);
        ctx.fill();

        // Forehead worry creases & stark crosshatch ink lines
        ctx.strokeStyle = 'rgba(5,7,10,0.58)';
        ctx.lineWidth = 2;
        for (let fy = 66; fy <= 82; fy += 8) {
          ctx.beginPath();
          ctx.moveTo(cx - 46, fy + (fy % 16 === 0 ? 2 : -2));
          ctx.quadraticCurveTo(cx, fy - 5, cx + 48, fy + 1);
          ctx.stroke();
        }
        // Heavy vertical stipple hatch under cheekbones & temples
        for (let hx = cx - 88; hx <= cx + 88; hx += 6) {
          if (Math.abs(hx - cx) > 48) {
            ctx.beginPath(); ctx.moveTo(hx, 96); ctx.lineTo(hx + 2, 198); ctx.stroke();
          }
        }

        // ---- PITCH-BLACK SUNKEN ORBITAL HOLLOWS (No, I'm not a Human signature dread!) ----
        // Deliberately slightly asymmetrical left vs right socket!
        const leftEye = { x: cx - 38, y: 115, rx: 28, ry: 22 };
        const rightEye = { x: cx + 36, y: 111, rx: 31, ry: 25 }; // slightly wider & higher!

        for (const eye of [leftEye, rightEye]) {
          // Deep pitch-black bruised orbital cavity
          const orbG = ctx.createRadialGradient(eye.x, eye.y + 4, 8, eye.x, eye.y + 4, eye.rx + 18);
          orbG.addColorStop(0, 'rgba(2,3,6,0.96)');
          orbG.addColorStop(0.62, 'rgba(8,10,16,0.82)');
          orbG.addColorStop(1, 'rgba(8,10,16,0)');
          ctx.fillStyle = orbG;
          ctx.beginPath();
          ctx.ellipse(eye.x, eye.y + 5, eye.rx + 16, eye.ry + 15, 0, 0, Math.PI * 2);
          ctx.fill();

          // Sickly dull yellowed-grey sclera recessed deep inside dark shadow!
          ctx.fillStyle = isScowl ? '#d6d3c9' : '#c8ccb8';
          ctx.beginPath();
          ctx.ellipse(eye.x, eye.y, eye.rx * 0.78, eye.ry * 0.64, eye === leftEye ? -0.05 : 0.06, 0, Math.PI * 2);
          ctx.fill();

          // Dark bloodshot veins creeping from corners
          ctx.strokeStyle = 'rgba(153,27,27,0.88)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(eye.x - eye.rx * 0.74, eye.y); ctx.lineTo(eye.x - 8, eye.y + 2);
          ctx.moveTo(eye.x + eye.rx * 0.74, eye.y - 2); ctx.lineTo(eye.x + 8, eye.y + 1);
          ctx.stroke();

          // Uncanny MISMATCHED pinpoint dilated pupils + piercing cold white pinhole glint!
          const pr = eye === leftEye ? 4.2 : 6.0;
          const px = eye.x + (eye === leftEye ? 2 : -1);
          const py = eye.y + (eye === leftEye ? -1 : 1);
          ctx.fillStyle = '#010204';
          ctx.beginPath(); ctx.arc(px, py, pr + 2.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(px - 1.5, py - 1.5, 2.2, 0, Math.PI * 2); ctx.fill();

          // Heavy darkened upper/lower eyelid creases
          ctx.strokeStyle = '#020305';
          ctx.lineWidth = 4.5;
          ctx.beginPath();
          ctx.ellipse(eye.x, eye.y, eye.rx * 0.80, eye.ry * 0.66, eye === leftEye ? -0.05 : 0.06, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Sharp shadowed crooked nasal bridge + dark cavernous nostrils
        ctx.fillStyle = 'rgba(4,6,10,0.82)';
        ctx.beginPath();
        ctx.moveTo(cx - 2, 114); ctx.lineTo(cx - 12, 152); ctx.lineTo(cx + 3, 154);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#020306';
        ctx.beginPath();
        ctx.ellipse(cx - 7, 152, 5.5, 3.5, 0.25, 0, Math.PI * 2);
        ctx.ellipse(cx + 8, 151, 5.5, 3.5, -0.25, 0, Math.PI * 2);
        ctx.fill();

        // Deep nasolabial laugh/grimace trenches framing the mouth!
        ctx.strokeStyle = 'rgba(4,6,10,0.85)';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(cx - 24, 146); ctx.quadraticCurveTo(cx - 58, 168, cx - 52, 206);
        ctx.moveTo(cx + 22, 144); ctx.quadraticCurveTo(cx + 62, 162, cx + 56, 204);
        ctx.stroke();

        // ---- MOUTH: ASYMMETRICAL WIDE UNCANNY GRIN OR HOLLOW PREDATORY SCOWL ----
        if (isScowl) {
          // Hollow slightly parted jaw staring straight through you!
          ctx.fillStyle = '#010204';
          ctx.beginPath();
          ctx.ellipse(cx, 188, 34, 14, -0.04, 0, Math.PI * 2);
          ctx.fill();
          // Faint upper teeth glint inside pitch-black mouth
          ctx.fillStyle = '#9ea392';
          for (let tx = cx - 22; tx <= cx + 22; tx += 9) ctx.fillRect(tx, 176, 6, 8);
          // Harsh angled predatory brows
          ctx.strokeStyle = '#020305';
          ctx.lineWidth = 8;
          ctx.beginPath();
          ctx.moveTo(cx - 64, 86); ctx.lineTo(cx - 10, 104);
          ctx.moveTo(cx + 64, 84); ctx.lineTo(cx + 10, 102);
          ctx.stroke();
        } else {
          // Uncomfortably wide, slightly lopsided stretched smile exposing uneven yellowed teeth!
          ctx.fillStyle = '#010204';
          ctx.beginPath();
          ctx.moveTo(cx - 62, 172);
          ctx.bezierCurveTo(cx - 24, 214, cx + 28, 218, cx + 66, 162); // right corner pulled eerily higher!
          ctx.quadraticCurveTo(cx, 184, cx - 62, 172);
          ctx.closePath();
          ctx.fill();

          ctx.save();
          ctx.clip();
          // Uneven sickly yellowed-ivory teeth
          ctx.fillStyle = '#d4cfa8';
          ctx.fillRect(cx - 60, 164, 124, 48);
          ctx.fillStyle = 'rgba(20,18,12,0.52)';
          ctx.fillRect(cx - 60, 162, 124, 10); // dark gum shadow
          ctx.strokeStyle = '#090d10';
          ctx.lineWidth = 2.6;
          for (let tx = cx - 50; tx <= cx + 52; tx += 10.5) {
            ctx.beginPath(); ctx.moveTo(tx, 160); ctx.lineTo(tx + (tx % 2 === 0 ? 1 : -1), 214); ctx.stroke();
          }
          ctx.beginPath(); ctx.moveTo(cx - 60, 186); ctx.quadraticCurveTo(cx, 198, cx + 64, 178); ctx.stroke();
          ctx.restore();

          // Dark stretched corner folds
          ctx.strokeStyle = '#020305';
          ctx.lineWidth = 3.5;
          for (const [sx, sy] of [[cx - 64, 170], [cx - 56, 175], [cx + 60, 166], [cx + 68, 160]]) {
            ctx.beginPath(); ctx.moveTo(sx, sy - 10); ctx.lineTo(sx, sy + 10); ctx.stroke();
          }
        }

        // Heavy grainy stipple noise so face melts naturally into 8-bit Bayer dithering!
        addGrimeNoise(ctx, w, h, 0.34, isScowl ? 7713 : 6612);
      }, 1, 1);
    }

    // ---- STALKER LOOK #2 (3D TEXTURE): UNCANNY / UNHUMAN ("THE VISITOR") ----
    // Waxy mottled lard-grey skin, greasy plastered hair wisps, wide-set strabismic milky dead-doll eyes,
    // sparse patchy brows, bulbous flat-nostril nose, sagging marionette folds, overcrowded square teeth!
    function makeUncannyUnhumanHeadTex(key, isScowl) {
      return makeCanvasTex(key, 512, 256, (ctx, w, h) => {
        ctx.fillStyle = isScowl ? '#918e7e' : '#a3a08d';
        ctx.fillRect(0, 0, w, h);

        const rad = ctx.createRadialGradient(246, 110, 18, 256, 128, 134);
        rad.addColorStop(0, 'rgba(240,238,220,0.42)');
        rad.addColorStop(0.55, 'rgba(92,84,78,0.22)');
        rad.addColorStop(1, 'rgba(10,10,14,0.88)');
        ctx.fillStyle = rad;
        ctx.fillRect(0, 0, w, h);

        const cx = 256;
        // Mottled blotchy skin & puffy sagging jowl shading
        ctx.fillStyle = 'rgba(96,68,78,0.26)';
        ctx.beginPath();
        ctx.ellipse(cx - 56, 152, 28, 24, 0.2, 0, Math.PI * 2);
        ctx.ellipse(cx + 58, 148, 24, 26, -0.2, 0, Math.PI * 2);
        ctx.fill();

        // Stringy greasy damp hair strands plastered over shiny forehead
        ctx.strokeStyle = '#141418';
        ctx.lineCap = 'round';
        for (const [x0, y0, x1, y1, lw] of [
          [cx - 46, 46, cx - 26, 86, 3.2],
          [cx - 12, 42, cx + 2, 78, 2.4],
          [cx + 34, 48, cx + 54, 92, 3.0],
          [cx + 52, 54, cx + 68, 102, 2.2]
        ]) {
          ctx.lineWidth = lw;
          ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
        }

        // Wide-set, asymmetrical, heavy-lidded strabismic dead-doll eyes
        const eyes = [
          { x: cx - 44, y: 116, rx: 22, ry: 13, offX: 0, offY: 0, droop: 0.36 },
          { x: cx + 46, y: 109, rx: 25, ry: 18, offX: 4, offY: -2, droop: 0.14 }
        ];
        for (const eye of eyes) {
          // Swollen waxy lower pouch
          ctx.fillStyle = 'rgba(72,56,64,0.52)';
          ctx.beginPath(); ctx.ellipse(eye.x, eye.y + 8, eye.rx + 10, eye.ry + 10, 0, 0, Math.PI * 2); ctx.fill();

          ctx.fillStyle = '#dddcd0';
          ctx.beginPath(); ctx.ellipse(eye.x, eye.y, eye.rx, eye.ry, 0, 0, Math.PI * 2); ctx.fill();

          // Cloudy pale-grey iris + tiny pinprick off-axis pupil
          ctx.fillStyle = '#9aa39b';
          ctx.beginPath(); ctx.arc(eye.x + eye.offX, eye.y + eye.offY, 9.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#030508';
          ctx.beginPath(); ctx.arc(eye.x + eye.offX, eye.y + eye.offY, 3.0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(eye.x + eye.offX - 2.2, eye.y + eye.offY - 2.2, 2.0, 0, Math.PI * 2); ctx.fill();

          // Heavy drooping ptosis upper lid
          ctx.fillStyle = '#6f6c5e';
          ctx.fillRect(eye.x - eye.rx - 2, eye.y - eye.ry - 2, (eye.rx + 2) * 2, eye.ry * 2 * eye.droop);
          ctx.strokeStyle = '#07090f';
          ctx.lineWidth = 3.2;
          ctx.beginPath(); ctx.ellipse(eye.x, eye.y, eye.rx, eye.ry, 0, 0, Math.PI * 2); ctx.stroke();
        }

        // Bulbous flat-nostril nose
        ctx.fillStyle = 'rgba(20,18,24,0.36)';
        ctx.beginPath(); ctx.ellipse(cx - 1, 146, 17, 13, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#04060a';
        ctx.beginPath();
        ctx.ellipse(cx - 9, 148, 6.5, 4.4, 0.28, 0, Math.PI * 2);
        ctx.ellipse(cx + 9, 146, 6.0, 4.0, -0.22, 0, Math.PI * 2);
        ctx.fill();

        // Drooping marionette folds
        ctx.strokeStyle = 'rgba(10,12,18,0.66)';
        ctx.lineWidth = 3.0;
        ctx.beginPath();
        ctx.moveTo(cx - 20, 152); ctx.quadraticCurveTo(cx - 56, 174, cx - 54, 214);
        ctx.moveTo(cx + 20, 150); ctx.quadraticCurveTo(cx + 58, 170, cx + 52, 212);
        ctx.stroke();

        // Flat overly-wide imitation smile with overcrowded square human teeth (or slack parted breathing mouth)
        if (isScowl) {
          ctx.fillStyle = '#040509';
          ctx.beginPath(); ctx.ellipse(cx, 186, 36, 12, -0.02, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#d2cfb6';
          for (let tx = cx - 28; tx <= cx + 24; tx += 7.5) ctx.fillRect(tx, 176, 6.2, 8);
        } else {
          ctx.fillStyle = '#040509';
          ctx.beginPath();
          ctx.moveTo(cx - 60, 180);
          ctx.bezierCurveTo(cx - 24, 172, cx + 26, 170, cx + 62, 172);
          ctx.bezierCurveTo(cx + 28, 200, cx - 26, 202, cx - 60, 180);
          ctx.closePath(); ctx.fill();
          ctx.save(); ctx.clip();
          ctx.fillStyle = '#8b5e64';
          ctx.fillRect(cx - 62, 166, 126, 12);
          for (let i = 0; i < 14; i++) {
            if (i === 9) continue;
            const tx = cx - 56 + i * 8.2;
            ctx.fillStyle = i % 3 === 0 ? '#b7b28e' : '#d8d5be';
            ctx.fillRect(tx, 174, 7.2, 12);
            ctx.strokeStyle = '#141318'; ctx.lineWidth = 1.4;
            ctx.strokeRect(tx, 174, 7.2, 12);
          }
          ctx.restore();
          ctx.strokeStyle = '#755c62'; ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.moveTo(cx - 60, 180);
          ctx.bezierCurveTo(cx - 24, 172, cx + 26, 170, cx + 62, 172);
          ctx.bezierCurveTo(cx + 28, 200, cx - 26, 202, cx - 60, 180);
          ctx.stroke();
        }
        addGrimeNoise(ctx, w, h, 0.30, isScowl ? 8821 : 8819);
      }, 1, 1);
    }

    const faceGrin = makeUncannyHeadTex('faceGrinUncanny', false);
    const faceScowl = makeUncannyHeadTex('faceScowlUncanny', true);
    const faceUnhumanGrin = makeUncannyUnhumanHeadTex('faceUnhumanGrin', false);
    const faceUnhumanScowl = makeUncannyUnhumanHeadTex('faceUnhumanScowl', true);
    const faceCardboard = makeCanvasTex('faceCardboard', 256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#7b847c';
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(faceGrin.image, 152, 42, 208, 196, 12, 12, 232, 232);
    }, 1, 1);

    const badgeNewYou = makeCanvasTex('badgeNewYou', 256, 160, (ctx, w, h) => {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(0, 0, w, 40);
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 22px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('UNIT 4B', w / 2, 28);
      ctx.fillStyle = '#0f172a';
      ctx.font = '900 44px Impact, sans-serif';
      ctx.fillText('NEW YOU', w / 2, 104);
      ctx.fillStyle = '#334155';
      for (let x = 28; x < w - 28; x += 10) ctx.fillRect(x, 122, x % 20 === 0 ? 5 : 2, 24);
    }, 1, 1);

    const badgePolis = makeCanvasTex('badgePolis', 256, 160, (ctx, w, h) => {
      ctx.fillStyle = '#d6b482';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, w - 8, h - 8);
      ctx.fillStyle = '#1d4ed8';
      ctx.fillRect(10, 10, w - 20, 34);
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 20px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('OFFICER #2', w / 2, 34);
      ctx.fillStyle = '#0f172a';
      ctx.font = '900 38px Impact, sans-serif';
      ctx.fillText('POLIS (REAL)', w / 2, 108);
    }, 1, 1);

    // ---- SCHEMA v3.0 STORY-AGNOSTIC TRANSIT / RETAIL / STREET TEXTURES ----
    const busSeatFabric = makeCanvasTex('busSeatFabric', 256, 256, (ctx, w, h) => {
      // Grimy 1990s night-bus moquette pattern (teal/navy + ochre/rust flecks)
      ctx.fillStyle = '#182534';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 32) {
        for (let x = 0; x < w; x += 32) {
          ctx.fillStyle = ((x + y) / 32) % 2 === 0 ? '#1f3347' : '#15202e';
          ctx.fillRect(x + 2, y + 2, 28, 28);
          ctx.fillStyle = '#7c2d12';
          ctx.fillRect(x + 6, y + 10, 12, 4);
          ctx.fillStyle = '#a16207';
          ctx.fillRect(x + 14, y + 18, 10, 4);
          ctx.fillStyle = '#0f766e';
          ctx.fillRect(x + 18, y + 6, 6, 8);
        }
      }
      addGrimeNoise(ctx, w, h, 0.3, 4114);
    }, 1, 1);

    const busFloorRubber = makeCanvasTex('busFloorRubber', 256, 256, (ctx, w, h) => {
      // Ribbed dark grey industrial transit flooring with worn yellow aisle stripe
      ctx.fillStyle = '#141820';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#1e2430';
      for (let x = 0; x < w; x += 12) ctx.fillRect(x, 0, 5, h);
      // Faint dirty yellow edge strips
      ctx.fillStyle = 'rgba(202,138,4,0.45)';
      ctx.fillRect(20, 0, 10, h);
      ctx.fillRect(w - 30, 0, 10, h);
      addGrimeNoise(ctx, w, h, 0.28, 5115);
    }, 1, 6);

    const metalPanel = makeCanvasTex('metalPanel', 256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#2d3744';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 4;
      ctx.strokeRect(4, 4, w - 8, h - 8);
      // Rivets along seams
      ctx.fillStyle = '#475569';
      for (let i = 20; i < w; i += 36) {
        ctx.beginPath(); ctx.arc(i, 16, 4, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(i, h - 16, 4, 0, Math.PI * 2); ctx.fill();
      }
      addGrimeNoise(ctx, w, h, 0.24, 6116);
    }, 2, 2);

    const wetAsphalt = makeCanvasTex('wetAsphalt', 256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#11151d';
      ctx.fillRect(0, 0, w, h);
      // Subtle glossy rain puddles
      for (let i = 0; i < 6; i++) {
        const rx = (i * 47 + 30) % w;
        const ry = (i * 63 + 20) % h;
        const g = ctx.createRadialGradient(rx, ry, 4, rx, ry, 42);
        g.addColorStop(0, 'rgba(56,189,248,0.16)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(rx - 44, ry - 44, 88, 88);
      }
      // Dashed yellow road centerline
      ctx.fillStyle = 'rgba(202,138,4,0.65)';
      ctx.fillRect(w / 2 - 6, 16, 12, 86);
      ctx.fillRect(w / 2 - 6, 146, 12, 86);
      addGrimeNoise(ctx, w, h, 0.34, 7117);
    }, 2, 5);

    const shelfGrocery = makeCanvasTex('shelfGrocery', 256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#131822';
      ctx.fillRect(0, 0, w, h);
      const colors = ['#7f1d1d', '#713f12', '#1e3a5f', '#365314', '#475569'];
      for (let row = 0; row < 4; row++) {
        const y = row * 64;
        ctx.fillStyle = '#475569';
        ctx.fillRect(0, y + 54, w, 10);
        // Price strip
        ctx.fillStyle = '#facc15';
        ctx.fillRect(10, y + 56, 26, 5);
        ctx.fillRect(110, y + 56, 26, 5);
        ctx.fillRect(190, y + 56, 26, 5);
        for (let bx = 8; bx < w - 18; bx += 28) {
          ctx.fillStyle = colors[(row * 5 + bx) % colors.length];
          const bh = 28 + ((bx * 3 + row * 7) % 18);
          ctx.fillRect(bx, y + 54 - bh, 22, bh);
        }
      }
      addGrimeNoise(ctx, w, h, 0.28, 8118);
    }, 3, 1);

    const rainGlass = makeCanvasTex('rainGlass', 256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#070b14';
      ctx.fillRect(0, 0, w, h);
      // Condensation fog along bottom rim
      const g = ctx.createLinearGradient(0, h * 0.45, 0, h);
      g.addColorStop(0, 'rgba(148,163,184,0)');
      g.addColorStop(1, 'rgba(148,163,184,0.28)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      // Diagonal rain streaks & droplets
      ctx.strokeStyle = 'rgba(186,230,253,0.34)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 42; i++) {
        const x = (i * 29) % w;
        const y = (i * 53) % h;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 6, y + 26 + (i % 3) * 12); ctx.stroke();
      }
      addGrimeNoise(ctx, w, h, 0.16, 9119);
    }, 2, 1);

    // High-resolution weathered trenchcoat wool/canvas weave texture (eliminates plastic flat color!)
    const coatWeave = makeCanvasTex('coatWeave', 256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#c8c4bc';
      ctx.fillRect(0, 0, w, h);
      // Diagonal gabardine twill weave + damp rain darkening streaks
      ctx.strokeStyle = 'rgba(20,24,30,0.16)';
      ctx.lineWidth = 2;
      for (let i = -h; i < w + h; i += 6) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + h, h); ctx.stroke();
      }
      for (let i = 0; i < 14; i++) {
        const x = (i * 43) % w;
        const g = ctx.createLinearGradient(0, 0, 0, 140);
        g.addColorStop(0, 'rgba(12,16,22,0.42)');
        g.addColorStop(1, 'rgba(12,16,22,0)');
        ctx.fillStyle = g;
        ctx.fillRect(x, 0, 12 + (i % 3) * 8, 140);
      }
      addGrimeNoise(ctx, w, h, 0.24, 5531);
    }, 2, 2);

    // Dedicated 256x256 BLOODSHOT 3D EYEBALL texture (crimson capillary webs survive 8-Bit Bayer dithering!)
    const eyeballBloodshot = makeCanvasTex('eyeballBloodshot', 256, 256, (ctx, w, h) => {
      // Sickly yellow-ivory sclera
      ctx.fillStyle = '#dddac4';
      ctx.fillRect(0, 0, w, h);

      // Raw crimson bloodshot irritation tightly focused on the VISIBLE front hemisphere (r = 16..76px)!
      const cx = 128, cy = 128;
      const rim = ctx.createRadialGradient(cx, cy, 14, cx, cy, 78);
      rim.addColorStop(0, 'rgba(220,38,38,0)');
      rim.addColorStop(0.36, 'rgba(220,38,38,0.22)');
      rim.addColorStop(0.68, 'rgba(220,38,38,0.82)');
      rim.addColorStop(1, 'rgba(127,29,29,0.98)');
      ctx.fillStyle = rim;
      ctx.fillRect(0, 0, w, h);

      // Thick jagged crimson bloodshot capillary webs crawling right across front sclera toward pinpoint pupil!
      for (let i = 0; i < 18; i++) {
        const ang = (i / 18) * Math.PI * 2 + (i % 2 ? 0.12 : -0.09);
        const rStart = 76;
        const rMid = 44 + (i % 3) * 6;
        const rEnd = 17 + (i % 3) * 4;
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(239,68,68,0.98)' : 'rgba(185,28,28,0.96)';
        ctx.lineWidth = i % 3 === 0 ? 4.2 : 2.8;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * rStart, cy + Math.sin(ang) * rStart);
        ctx.lineTo(cx + Math.cos(ang + 0.14) * rMid, cy + Math.sin(ang + 0.14) * rMid);
        ctx.lineTo(cx + Math.cos(ang - 0.10) * rEnd, cy + Math.sin(ang - 0.10) * rEnd);
        ctx.stroke();
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang + 0.14) * rMid, cy + Math.sin(ang + 0.14) * rMid);
        ctx.lineTo(cx + Math.cos(ang + 0.36) * (rEnd + 10), cy + Math.sin(ang + 0.36) * (rEnd + 10));
        ctx.stroke();
      }

      // Thin uncanny muddy-amber iris ring + tiny manic pinpoint black pupil + cold wet glint!
      ctx.fillStyle = '#3b2c1a';
      ctx.beginPath(); ctx.arc(cx, cy, 17, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#010204';
      ctx.beginPath(); ctx.arc(cx, cy, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(cx - 4, cy - 4, 3.8, 0, Math.PI * 2); ctx.fill();
    }, 1, 1);

    // HIGH-DETAIL MANIAC HORROR FACE TEXTURE (1024x512!)
    // Deeply sunken black-plum eye sockets, bloodshot reddened rims, heavy sagging bruised eye bags,
    // and an uncomfortably WIDE cheek-to-cheek creepy smile packed with uneven JAGGED teeth!
    function makeUncannyVariantTex(key, opts) {
      return makeCanvasTex(key, 1024, 512, (ctx, w, h) => {
        ctx.fillStyle = opts.base || '#868d82';
        ctx.fillRect(0, 0, w, h);

        // Stark chiaroscuro cranial lighting
        const rad = ctx.createRadialGradient(512, 220, 42, 512, 256, 290);
        rad.addColorStop(0, 'rgba(232,235,220,0.46)');
        rad.addColorStop(0.46, 'rgba(138,144,132,0.16)');
        rad.addColorStop(0.75, 'rgba(16,20,18,0.56)');
        rad.addColorStop(1, 'rgba(2,4,6,0.97)');
        ctx.fillStyle = rad;
        ctx.fillRect(0, 0, w, h);

        const cx = 512;

        // Forehead creases & tension furrows
        ctx.strokeStyle = 'rgba(8,10,12,0.72)';
        for (let i = 0; i < 4; i++) {
          const fy = 122 + i * 16;
          ctx.lineWidth = i === 2 ? 4.0 : 2.5;
          ctx.beginPath();
          ctx.moveTo(cx - 112 + i * 6, fy + (i % 2 ? 4 : -2));
          ctx.bezierCurveTo(cx - 40, fy - 14, cx + 40, fy - 10, cx + 114 - i * 6, fy + 2);
          ctx.stroke();
        }
        ctx.lineWidth = 4.0;
        ctx.beginPath();
        ctx.moveTo(cx - 16, 166); ctx.lineTo(cx - 12, 212);
        ctx.moveTo(cx + 14, 164); ctx.lineTo(cx + 18, 210);
        ctx.stroke();

        // Gaunt hollowed cheeks emphasizing stretched wide grin
        for (const side of [-1, 1]) {
          const hg = ctx.createRadialGradient(cx + side * 144, 320, 14, cx + side * 144, 320, 86);
          hg.addColorStop(0, 'rgba(3,4,8,0.88)');
          hg.addColorStop(0.65, 'rgba(12,14,18,0.50)');
          hg.addColorStop(1, 'rgba(12,14,18,0)');
          ctx.fillStyle = hg;
          ctx.beginPath();
          ctx.ellipse(cx + side * 144, 320, 58, 92, side * -0.28, 0, Math.PI * 2);
          ctx.fill();
        }

        // ---- 1. VERY SUNKEN-IN EYE CAVITIES + BLOODSHOT RIMS + HEAVY BRUISED EYE BAGS ----
        const eyes = [
          { x: cx - 76, y: 214, rx: 66, ry: 48, side: -1 },
          { x: cx + 76, y: 208, rx: 70, ry: 52, side: 1 } // creepy asymmetry!
        ];
        for (const eye of eyes) {
          // HUGE deeply sunken dark bruised orbital cavern!
          const orbG = ctx.createRadialGradient(eye.x, eye.y + 12, 16, eye.x, eye.y + 14, eye.rx + 56);
          orbG.addColorStop(0, 'rgba(1,1,3,0.99)');
          orbG.addColorStop(0.45, 'rgba(14,8,18,0.94)');
          orbG.addColorStop(0.72, 'rgba(42,24,38,0.68)');
          orbG.addColorStop(1, 'rgba(12,14,18,0)');
          ctx.fillStyle = orbG;
          ctx.beginPath();
          ctx.ellipse(eye.x, eye.y + 14, eye.rx + 48, eye.ry + 48, 0, 0, Math.PI * 2);
          ctx.fill();

          // HEAVY SAGGING SWOLLEN EYE BAGS drooping far below each socket!
          const bagG = ctx.createRadialGradient(eye.x, eye.y + 52, 8, eye.x, eye.y + 54, 68);
          bagG.addColorStop(0, 'rgba(66,44,58,0.82)');
          bagG.addColorStop(0.62, 'rgba(28,18,30,0.72)');
          bagG.addColorStop(1, 'rgba(12,14,18,0)');
          ctx.fillStyle = bagG;
          ctx.beginPath();
          ctx.ellipse(eye.x, eye.y + 52, 66, 36, eye.side * -0.10, 0, Math.PI * 2);
          ctx.fill();

          // Deep stacked eye-bag fold creases (3 nested dark sagging arcs!)
          for (const [dy, lw, alpha] of [[34, 5.0, 0.90], [48, 4.2, 0.85], [64, 3.4, 0.78]]) {
            ctx.strokeStyle = `rgba(6,4,10,${alpha})`;
            ctx.lineWidth = lw;
            ctx.beginPath();
            ctx.arc(eye.x, eye.y + 6, eye.rx * 0.72 + dy * 0.52, 0.22, Math.PI - 0.22);
            ctx.stroke();
          }
          // Pale puffy ridge highlight directly between eye-bag folds
          ctx.strokeStyle = 'rgba(182,174,170,0.42)';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(eye.x, eye.y + 4, eye.rx * 0.72 + 21, 0.30, Math.PI - 0.30);
          ctx.stroke();

          // Bloodshot reddened raw inner/lower eyelid margin!
          ctx.strokeStyle = 'rgba(185,28,28,0.92)';
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.ellipse(eye.x, eye.y, eye.rx * 0.68, eye.ry * 0.50, eye.side * 0.04, 0, Math.PI * 2);
          ctx.stroke();

          // Crow's-feet wrinkles radiating from outer corners
          ctx.strokeStyle = 'rgba(6,8,12,0.80)';
          ctx.lineWidth = 2.6;
          for (let k = -1; k <= 1; k++) {
            ctx.beginPath();
            ctx.moveTo(eye.x + eye.side * (eye.rx * 0.82), eye.y + k * 9);
            ctx.lineTo(eye.x + eye.side * (eye.rx + 42), eye.y + k * 24);
            ctx.stroke();
          }

          // Harsh unkempt maniac eyebrows arched erratically
          ctx.strokeStyle = '#06080c';
          ctx.lineWidth = 10;
          ctx.beginPath();
          ctx.moveTo(eye.x - eye.side * 56, eye.y - 36 + (opts.mouth === 'scowl' ? 16 : -6));
          ctx.quadraticCurveTo(eye.x, eye.y - 58, eye.x + eye.side * 58, eye.y - 30);
          ctx.stroke();

          // Bloodshot sclera painted directly into recessed orbital floor too (backs up 3D eyeballs!)
          ctx.fillStyle = '#d4d1bc';
          ctx.beginPath();
          ctx.ellipse(eye.x, eye.y, eye.rx * 0.64, eye.ry * 0.46, eye.side * 0.04, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = 'rgba(220,38,38,0.95)';
          ctx.lineWidth = 3.2;
          for (let v = -2; v <= 2; v++) {
            ctx.beginPath();
            ctx.moveTo(eye.x - eye.rx * 0.62, eye.y + v * 6);
            ctx.lineTo(eye.x - 14, eye.y + v * 2);
            ctx.moveTo(eye.x + eye.rx * 0.62, eye.y + v * 6);
            ctx.lineTo(eye.x + 14, eye.y + v * 2);
            ctx.stroke();
          }
          // Pinpoint dilated black pupil
          ctx.fillStyle = '#010204';
          ctx.beginPath(); ctx.arc(eye.x, eye.y, eye.side < 0 ? 9 : 13, 0, Math.PI * 2); ctx.fill();
        }

        // Crooked nasal shadow & cavernous nostrils
        ctx.fillStyle = 'rgba(6,8,12,0.78)';
        ctx.beginPath();
        ctx.moveTo(cx - 4, 206); ctx.lineTo(cx - 26, 294); ctx.lineTo(cx + 8, 300);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#020306';
        ctx.beginPath();
        ctx.ellipse(cx - 14, 296, 12, 7.5, 0.28, 0, Math.PI * 2);
        ctx.ellipse(cx + 16, 294, 12, 7.5, -0.28, 0, Math.PI * 2);
        ctx.fill();

        // Deep stretched cheek-slash smile folds wrapping up toward outer cheekbones!
        ctx.strokeStyle = 'rgba(4,5,8,0.92)';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(cx - 38, 286); ctx.quadraticCurveTo(cx - 148, 304, cx - 176, 362);
        ctx.moveTo(cx + 38, 284); ctx.quadraticCurveTo(cx + 152, 298, cx + 182, 354);
        ctx.stroke();

        // Patchy dark stubble across lower jaw
        let stSeed = (opts.seed || 7331) + 99;
        ctx.fillStyle = 'rgba(12,14,18,0.44)';
        for (let i = 0; i < 650; i++) {
          stSeed = (stSeed * 1664525 + 1013904223) >>> 0;
          const rx = cx + (((stSeed >>> 16) % 280) - 140);
          stSeed = (stSeed * 1664525 + 1013904223) >>> 0;
          const ry = 320 + ((stSeed >>> 16) % 160);
          if (Math.hypot((rx - cx) / 145, (ry - 396) / 86) < 1.0) ctx.fillRect(rx, ry, 2.5, 2.5);
        }

        // ---- 2. VERY WIDE CREEPY CHEEK-TO-CHEEK SMILE WITH JAGGED UNEVEN TEETH ----
        if (opts.mouth === 'stitched') {
          ctx.strokeStyle = '#020306'; ctx.lineWidth = 10;
          ctx.beginPath(); ctx.moveTo(cx - 154, 344); ctx.quadraticCurveTo(cx, 424, cx + 160, 330); ctx.stroke();
          ctx.lineWidth = 5;
          for (let sx = cx - 134; sx <= cx + 140; sx += 22) {
            ctx.beginPath(); ctx.moveTo(sx, 334); ctx.lineTo(sx + 4, 408); ctx.stroke();
          }
        } else {
          const isWideOpen = opts.mouth === 'gaping';
          const leftX = cx - 168, leftY = 324;
          const rightX = cx + 174, rightY = 310; // lopsided maniac stretch!
          const botDip = isWideOpen ? 468 : 434;
          const topDip = isWideOpen ? 344 : 352;

          // Pitch-black wide stretched smile cavern!
          ctx.fillStyle = '#010204';
          ctx.beginPath();
          ctx.moveTo(leftX, leftY);
          ctx.bezierCurveTo(cx - 88, botDip, cx + 92, botDip + 6, rightX, rightY);
          ctx.quadraticCurveTo(cx, topDip, leftX, leftY);
          ctx.closePath();
          ctx.fill();

          ctx.save();
          ctx.clip();

          // Dark crimson-brown exposed gum lines along top & bottom of stretched smile!
          ctx.fillStyle = '#5c1418';
          ctx.beginPath();
          ctx.moveTo(leftX, leftY - 8);
          ctx.quadraticCurveTo(cx, topDip + 22, rightX, rightY - 8);
          ctx.lineTo(rightX, leftY - 40);
          ctx.lineTo(leftX, leftY - 40);
          ctx.closePath();
          ctx.fill();

          // Draw 16 JAGGED, POINTED, UNEVEN UPPER TEETH hanging down across the entire wide grin!
          const upperCount = 15;
          for (let i = 0; i < upperCount; i++) {
            const u = (i + 0.5) / upperCount;
            const tx = leftX + (rightX - leftX) * u;
            const archY = (1 - u) * (1 - u) * leftY + 2 * (1 - u) * u * topDip + u * u * rightY;
            const toothW = 14 + ((i * 7) % 7);
            const toothLen = 28 + ((i * 11) % 24); // wildly uneven jagged lengths!
            const lean = ((i % 3) - 1) * 4;
            ctx.fillStyle = i % 3 === 0 ? '#bfb57a' : '#e2dcb2';
            ctx.beginPath();
            ctx.moveTo(tx - toothW * 0.52, archY - 6);
            ctx.lineTo(tx + toothW * 0.52, archY - 6);
            ctx.lineTo(tx + lean + (i % 2 ? 2 : -3), archY + toothLen); // sharp jagged tapered point!
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = '#090b0f';
            ctx.lineWidth = 3;
            ctx.stroke();
          }

          // Draw 14 JAGGED, UNEVEN LOWER TEETH spiking upward from lower jaw!
          const lowerCount = 13;
          for (let i = 0; i < lowerCount; i++) {
            const u = (i + 0.5) / lowerCount;
            const tx = leftX + 16 + (rightX - leftX - 32) * u;
            const curveBot = leftY + 14 + Math.sin(u * Math.PI) * (botDip - leftY - 38);
            const toothW = 13 + ((i * 5) % 6);
            const toothLen = 24 + ((i * 13) % 22);
            const lean = ((i % 3) - 1) * -3;
            ctx.fillStyle = i % 2 === 0 ? '#d8d2a2' : '#b4aa70';
            ctx.beginPath();
            ctx.moveTo(tx - toothW * 0.50, curveBot + 14);
            ctx.lineTo(tx + toothW * 0.50, curveBot + 14);
            ctx.lineTo(tx + lean, curveBot - toothLen); // sharp jagged point!
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = '#090b0f';
            ctx.lineWidth = 3;
            ctx.stroke();
          }

          ctx.restore();

          // Chapped raw crimson-bruised stretched smile lip rim + corner tension creases!
          ctx.strokeStyle = '#4a1518';
          ctx.lineWidth = 6.5;
          ctx.beginPath();
          ctx.moveTo(leftX, leftY);
          ctx.bezierCurveTo(cx - 88, botDip, cx + 92, botDip + 6, rightX, rightY);
          ctx.quadraticCurveTo(cx, topDip, leftX, leftY);
          ctx.stroke();

          ctx.strokeStyle = '#050608';
          ctx.lineWidth = 4;
          for (const [sx, sy] of [[leftX - 8, leftY - 4], [leftX - 2, leftY + 4], [rightX + 8, rightY - 4], [rightX + 2, rightY + 4]]) {
            ctx.beginPath(); ctx.moveTo(sx, sy - 18); ctx.lineTo(sx, sy + 18); ctx.stroke();
          }
        }

        addGrimeNoise(ctx, w, h, 0.26, opts.seed || 7331);
      }, 1, 1);
    }

    const faceHollow = makeUncannyVariantTex('faceHollowManiac', { base: '#798278', mouth: 'gaping', seed: 9201 });
    const faceStitched = makeUncannyVariantTex('faceStitchedManiac', { base: '#81877b', mouth: 'stitched', seed: 9202 });
    const faceCommuter = makeUncannyVariantTex('faceCommuterManiac', { base: '#899184', mouth: 'wide_grin', seed: 9203 });

    const bundle = {
      plasterWall, stripedWallpaper, floorboards, corridorTile, woodDoor,
      concreteWall, plywood, cardboard, coirMat, tapeRibbon, brassMetal,
      faceGrin, faceScowl, faceUnhumanGrin, faceUnhumanScowl, faceCardboard, badgeNewYou, badgePolis,
      busSeatFabric, busFloorRubber, metalPanel, wetAsphalt, shelfGrocery, rainGlass,
      coatWeave, eyeballBloodshot, faceHollow, faceStitched, faceCommuter
    };
    texCache.set('__bundle__', bundle);
    return bundle;
  }

  // Dynamic diegetic CanvasTextures for signs, cards, phone UI, mats, lift panels!
  function makeSignTexture(cacheKey, w, h, drawFn) {
    return makeCanvasTex(cacheKey, w, h, drawFn, 1, 1, false);
  }

  // ---- ARTICULATED LOW-POLY PS1/PSX 3D INSPECTOR RIG ----
  function buildInspector3D(opts) {
    const o = opts || {};
    const tex = getTextures();
    const g = new THREE.Group();

    const coatMat = new THREE.MeshStandardMaterial({
      color: o.hivis ? 0xa3e635 : 0xca8a04,
      roughness: 0.52,
      metalness: 0.08
    });
    const trenchMat = new THREE.MeshStandardMaterial({
      color: 0x9e7316, // bruised sickly sodium-ochre raincoat (scarier than bright cartoon yellow!)
      roughness: 0.56,
      metalness: 0.08
    });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x090c12, roughness: 0.9 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0x767f78, roughness: 0.82 });
    const useUnhuman3D = global.__HORROR_STALKER_LOOK__ === 'uncanny';
    const faceTex = useUnhuman3D
      ? (o.scowl ? tex.faceUnhumanScowl : tex.faceUnhumanGrin)
      : (o.scowl ? tex.faceScowl : tex.faceGrin);

    // Tapered tall trenchcoat torso + tailored sloped shoulder cap + dark shirt V-neck & coat buttons!
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 1.02, 10), trenchMat);
    torso.position.y = 0.70;
    torso.castShadow = true;
    g.add(torso);
    const shoulders = new THREE.Mesh(new THREE.SphereGeometry(0.295, 10, 8), trenchMat);
    shoulders.scale.set(1.18, 0.45, 0.85);
    shoulders.position.y = 1.19;
    g.add(shoulders);
    // Dark shirt V-neck & horn buttons down front of trenchcoat
    const vneck = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 4), darkMat);
    vneck.rotation.x = Math.PI;
    vneck.position.set(0, 1.14, 0.235);
    g.add(vneck);
    for (const by of [0.68, 0.52]) {
      for (const bx of [-0.07, 0.07]) {
        const btn = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 5), darkMat);
        btn.position.set(bx, by, 0.29);
        g.add(btn);
      }
    }

    // Optional neon hi-vis vest layered awkwardly over coat (Ep 5 & Ep 6!)
    if (o.hivis) {
      const vest = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.29, 0.56, 8), coatMat);
      vest.position.y = 0.94;
      g.add(vest);
      const stripeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, emissive: 0x334155, roughness: 0.3 });
      for (const sy of [0.80, 0.96]) {
        const band = new THREE.Mesh(new THREE.CylinderGeometry(0.275, 0.28, 0.045, 8), stripeMat);
        band.position.y = sy;
        g.add(band);
      }
    }

    // Upturned storm collar & dark V-neck
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.25, 0.16, 8), trenchMat);
    collar.position.y = 1.24;
    g.add(collar);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.10, 0.18, 7), skinMat);
    neck.position.y = 1.32;
    g.add(neck);

    // Laminated ID Badge ("NEW YOU") hanging on chest!
    const badge = new THREE.Mesh(
      new THREE.PlaneGeometry(0.24, 0.15),
      new THREE.MeshStandardMaterial({
        map: o.polisBadge ? tex.badgePolis : tex.badgeNewYou,
        roughness: 0.35
      })
    );
    badge.position.set(0, 0.98, 0.275);
    g.add(badge);

    // Uncanny Gaunt Elongated Head ("No, I'm not a Human" slightly wrong narrow-stretched skull proportions!)
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.56, 0);
    const skull = new THREE.Mesh(
      new THREE.SphereGeometry(0.195, 14, 12),
      new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.74 })
    );
    skull.scale.set(0.78, 1.26, 0.92); // Uncomfortably long gaunt skull!
    skull.rotation.y = -Math.PI / 2;
    skull.castShadow = true;
    headGroup.add(skull);
    g.userData.skull = skull;

    // Sculpted low-poly ears & subtle projecting gaunt nose ridge for real 3D lighting depth!
    for (const sx of [-0.165, 0.165]) {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.036, 7, 6), skinMat);
      ear.scale.set(0.55, 1.35, 0.8);
      ear.position.set(sx, -0.01, -0.01);
      headGroup.add(ear);
    }
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.068, 4), skinMat);
    nose.position.set(0, -0.025, 0.185);
    nose.rotation.x = Math.PI * 0.42;
    headGroup.add(nose);

    g.add(headGroup);
    g.userData.head = headGroup;

    // Articulated trenchcoat arms & pale hands
    const leftArm = new THREE.Group();
    leftArm.position.set(-0.30, 1.16, 0);
    const lSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.068, 0.62, 7), trenchMat);
    lSleeve.position.y = -0.28;
    leftArm.add(lSleeve);
    const lHand = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.08), skinMat);
    lHand.position.y = -0.62;
    leftArm.add(lHand);
    g.add(leftArm);
    g.userData.leftArm = leftArm;

    const rightArm = new THREE.Group();
    rightArm.position.set(0.30, 1.16, 0);
    const rSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.068, 0.62, 7), trenchMat);
    rSleeve.position.y = -0.28;
    rightArm.add(rSleeve);
    const rHand = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.08), skinMat);
    rHand.position.y = -0.62;
    rightArm.add(rHand);

    // Held accessory (3D brass tape reel OR 3D clipboard + steaming mug!)
    if (o.accessory === 'tape_measure') {
      const reel = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.14, 0.06),
        new THREE.MeshStandardMaterial({ map: tex.brassMetal, roughness: 0.3, metalness: 0.6 })
      );
      reel.position.set(0, -0.64, 0.09);
      rightArm.add(reel);
      rightArm.rotation.x = -0.85;
      rightArm.rotation.z = 0.25;
    } else if (o.accessory === 'clipboard_mug') {
      const board = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.30, 0.02),
        new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 })
      );
      board.position.set(0, -0.58, 0.16);
      board.rotation.x = -0.45;
      leftArm.add(board);
      leftArm.rotation.x = -0.75;
      const mug = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.05, 0.12, 8),
        new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.2 })
      );
      mug.position.set(0, -0.58, 0.14);
      rightArm.add(mug);
      rightArm.rotation.x = -0.9;
    }
    g.add(rightArm);
    g.userData.rightArm = rightArm;

    // Legs & dark rubber boots
    for (const sx of [-0.12, 0.12]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.58, 7), darkMat);
      leg.position.set(sx, 0.28, 0);
      g.add(leg);
    }

    return g;
  }

  // ---- FLAT 3D CORRUGATED CARDBOARD CUTOUT TWIN ON 4-LEGGED WOODEN STOOL (EP 6!) ----
  function buildCardboardCopOnStool() {
    const tex = getTextures();
    const g = new THREE.Group();

    // 4-legged wooden kitchen stool
    const woodMat = new THREE.MeshStandardMaterial({ map: tex.plywood, roughness: 0.8 });
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.05, 0.42), woodMat);
    seat.position.y = 0.46;
    seat.castShadow = true;
    g.add(seat);
    for (const [lx, lz] of [[-0.18, -0.15], [0.18, -0.15], [-0.18, 0.15], [0.18, 0.15]]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.46, 0.045), woodMat);
      leg.position.set(lx, 0.23, lz);
      g.add(leg);
    }

    // Razor-thin flat corrugated cardboard slab cutout painted with Inspector + hi-vis + POLIS (REAL) + duct-taped speaker!
    const cutoutCanvasTex = makeSignTexture('cardboardCopTex', 256, 512, (ctx, w, h) => {
      ctx.fillStyle = '#b4834d';
      ctx.fillRect(0, 0, w, h);
      // Corrugated cardboard borders visible around printed cutout!
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 12;
      ctx.strokeRect(6, 6, w - 12, h - 12);
      // Printed yellow coat + neon hi-vis vest
      ctx.fillStyle = '#ca8a04';
      ctx.fillRect(24, 210, w - 48, 280);
      ctx.fillStyle = '#a3e635';
      ctx.fillRect(42, 224, w - 84, 210);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(42, 345, w - 84, 24);
      ctx.fillRect(42, 395, w - 84, 24);
      // Printed POLIS (REAL) badge
      ctx.drawImage(tex.badgePolis.image, 62, 260, 132, 82);
      // Printed smiling face on top
      ctx.drawImage(tex.faceCardboard.image, 44, 34, 168, 168);
      // Silver duct tape + black Bluetooth speaker taped beneath chin!
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(72, 212, 112, 14);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(92, 206, 72, 28);
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.arc(128, 220, 6, 0, Math.PI * 2); ctx.fill();
    });

    const slabGroup = new THREE.Group();
    slabGroup.position.set(0, 0.49, 0);
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 1.32, 0.025),
      [
        new THREE.MeshStandardMaterial({ map: tex.cardboard, roughness: 0.9 }),
        new THREE.MeshStandardMaterial({ map: tex.cardboard, roughness: 0.9 }),
        new THREE.MeshStandardMaterial({ map: tex.cardboard, roughness: 0.9 }),
        new THREE.MeshStandardMaterial({ map: tex.cardboard, roughness: 0.9 }),
        new THREE.MeshStandardMaterial({ map: cutoutCanvasTex, roughness: 0.78 }),
        new THREE.MeshStandardMaterial({ map: tex.cardboard, roughness: 0.9 })
      ]
    );
    board.position.y = 0.66;
    board.castShadow = true;
    slabGroup.add(board);
    g.add(slabGroup);
    g.userData.cutoutSlab = slabGroup;
    return g;
  }

  // ---- 3D TUFTED SOFA WITH WOODEN LEGS ----
  function buildSofa3D(scale) {
    const g = new THREE.Group();
    const s = scale || 1;
    const fab = new THREE.MeshStandardMaterial({ color: 0x8f3312, roughness: 0.88 });
    const fabDark = new THREE.MeshStandardMaterial({ color: 0x5c1f0a, roughness: 0.92 });
    const wood = new THREE.MeshStandardMaterial({ color: 0x3b1705, roughness: 0.75 });

    const base = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.24, 0.82), fabDark);
    base.position.y = 0.24;
    base.castShadow = true;
    g.add(base);

    const back = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.68, 0.22), fab);
    back.position.set(0, 0.64, -0.30);
    back.castShadow = true;
    g.add(back);

    for (const sx of [-0.42, 0.42]) {
      const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.80, 0.18, 0.66), fab);
      cushion.position.set(sx, 0.42, 0.06);
      cushion.castShadow = true;
      g.add(cushion);
    }
    for (const ax of [-0.84, 0.84]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.44, 0.84), fabDark);
      arm.position.set(ax, 0.48, 0);
      arm.castShadow = true;
      g.add(arm);
    }
    for (const [lx, lz] of [[-0.78, -0.34], [0.78, -0.34], [-0.78, 0.34], [0.78, 0.34]]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.022, 0.14, 6), wood);
      leg.position.set(lx, 0.07, lz);
      g.add(leg);
    }
    g.scale.setScalar(s);
    return g;
  }

  // ---- HIGH-DETAIL ANATOMICAL & PHYSICAL MULTI-JOINT 3D ENTITY RIG (Schema v3.0+) ----
  // Sculpted brow ridge, 3D recessed eyeballs, cheekbones, hinged lower jaw, weathered lapels/belt,
  // and 2-segment articulated arms (upperArm -> elbow -> forearm -> 5-fingered hand) + bending knees!
  function buildEntity3D(charDef, opts) {
    const o = opts || {};
    const app = (charDef && charDef.appearance) || {};
    const tex = getTextures();
    const g = new THREE.Group();

    const outfitHex = app.outfitColor || o.outfitColor || '#2c3645';
    const skinHex = app.skinTone || '#868d82';
    const hairHex = app.hairColor || '#151820';

    const outfitMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(outfitHex),
      map: tex.coatWeave,
      roughness: 0.78,
      metalness: 0.04
    });
    const lapelMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(outfitHex).multiplyScalar(0.68),
      map: tex.coatWeave,
      roughness: 0.85
    });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x0b0f16, roughness: 0.9 });
    const shirtMat = new THREE.MeshStandardMaterial({ color: 0x1c2430, roughness: 0.85 });
    const skinMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(skinHex), roughness: 0.72 });
    const skinShadowMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(skinHex).multiplyScalar(0.62), roughness: 0.84 });
    const hairMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(hairHex), roughness: 0.88 });
    const toothMat = new THREE.MeshStandardMaterial({ color: 0xd6d0ab, roughness: 0.45 });
    const cavityMat = new THREE.MeshBasicMaterial({ color: 0x020305 });

    const expr = o.expression || app.expression || 'grin';
    const useUnhuman3D = global.__HORROR_STALKER_LOOK__ === 'uncanny';
    let faceTex = useUnhuman3D ? tex.faceUnhumanGrin : tex.faceCommuter;
    if (useUnhuman3D) {
      faceTex = (expr === 'scowl' || expr === 'hollow' || expr === 'wide_eyed') ? tex.faceUnhumanScowl : tex.faceUnhumanGrin;
    } else {
      if (expr === 'scowl') faceTex = tex.faceScowl;
      else if (expr === 'hollow' || expr === 'wide_eyed') faceTex = tex.faceHollow;
      else if (expr === 'stitched_grin') faceTex = tex.faceStitched;
      else if (expr === 'grin') faceTex = tex.faceCommuter;
    }

    // ---- 1. DETAILED ANATOMICAL TORSO + TRENCHCOAT LAPELS & BELT ----
    const torsoGroup = new THREE.Group();
    // Upper ribcage/chest + tapered waist + lower coat hem skirt
    const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.21, 0.48, 12), outfitMat);
    chest.scale.set(1.12, 1.0, 0.78);
    chest.position.y = 0.96;
    chest.castShadow = true;
    torsoGroup.add(chest);

    const coatSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.30, 0.56, 12), outfitMat);
    coatSkirt.scale.set(1.08, 1.0, 0.80);
    coatSkirt.position.y = 0.48;
    coatSkirt.castShadow = true;
    torsoGroup.add(coatSkirt);

    // Coat waist belt + tarnished brass buckle
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.224, 0.228, 0.065, 12), darkMat);
    belt.scale.set(1.10, 1.0, 0.80);
    belt.position.y = 0.74;
    torsoGroup.add(belt);
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.062, 0.024), new THREE.MeshStandardMaterial({ map: tex.brassMetal, metalness: 0.65, roughness: 0.35 }));
    buckle.position.set(0, 0.74, 0.19);
    torsoGroup.add(buckle);

    // Tailored shoulders + upturned storm collar + wide folded trenchcoat lapels & shirt/tie!
    const shoulders = new THREE.Mesh(new THREE.SphereGeometry(0.285, 12, 8), outfitMat);
    shoulders.scale.set(1.22, 0.42, 0.78);
    shoulders.position.y = 1.20;
    torsoGroup.add(shoulders);

    const stormCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.14, 10, 1, true, Math.PI * 0.72, Math.PI * 1.56), lapelMat);
    stormCollar.material.side = THREE.DoubleSide;
    stormCollar.position.set(0, 1.27, -0.01);
    torsoGroup.add(stormCollar);

    // Inner dark shirt + narrow tie + folded coat lapels framing chest
    const shirtPanel = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.34, 0.06), shirtMat);
    shirtPanel.position.set(0, 1.06, 0.165);
    torsoGroup.add(shirtPanel);
    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.26, 0.02), new THREE.MeshStandardMaterial({ color: 0x3b0d0d, roughness: 0.8 }));
    tie.position.set(0, 1.02, 0.198);
    torsoGroup.add(tie);
    for (const side of [-1, 1]) {
      const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.34, 0.04), lapelMat);
      lapel.position.set(side * 0.105, 1.05, 0.185);
      lapel.rotation.z = side * -0.24;
      lapel.rotation.y = side * -0.18;
      torsoGroup.add(lapel);
    }
    // Horn buttons down coat front
    for (const by of [0.88, 0.64, 0.50]) {
      for (const bx of [-0.065, 0.065]) {
        const btn = new THREE.Mesh(new THREE.SphereGeometry(0.016, 6, 5), darkMat);
        btn.position.set(bx, by, 0.205);
        torsoGroup.add(btn);
      }
    }

    if (app.outfitType === 'uniform') {
      const badge = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.06, 0.02), new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.6, roughness: 0.3 }));
      badge.position.set(0.12, 1.04, 0.21);
      torsoGroup.add(badge);
    }

    // Anatomical sinewy neck + sternocleidomastoid tendons
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.088, 0.20, 8), skinMat);
    neck.position.set(0, 1.33, 0.01);
    torsoGroup.add(neck);
    for (const side of [-1, 1]) {
      const tendon = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.012, 0.16, 5), skinShadowMat);
      tendon.position.set(side * 0.042, 1.32, 0.062);
      tendon.rotation.z = side * 0.26;
      torsoGroup.add(tendon);
    }

    // ---- 2. ORGANIC SCULPTED ANATOMICAL 3D HORROR HEAD + RECESSED 3D EYES + HINGED JAW ----
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.56, 0.02);

    const skull = new THREE.Mesh(
      new THREE.SphereGeometry(0.188, 22, 18),
      new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.66 })
    );
    skull.scale.set(0.80, 1.24, 0.94);
    skull.rotation.y = -Math.PI / 2;
    skull.castShadow = true;
    headGroup.add(skull);

    // Subtle organically blended overhanging brow ridges (recessed into skull curvature — zero stuck-on blobs!)
    for (const side of [-1, 1]) {
      const browArch = new THREE.Mesh(new THREE.SphereGeometry(0.058, 12, 10), skinShadowMat);
      browArch.scale.set(1.18, 0.30, 0.44);
      browArch.position.set(side * 0.054, 0.074, 0.134);
      browArch.rotation.z = side * (expr === 'scowl' ? -0.22 : 0.10);
      headGroup.add(browArch);

      // Subtle sculpted zygomatic contour blended into gaunt cheeks
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.040, 10, 8), skinShadowMat);
      cheek.scale.set(0.84, 0.62, 0.38);
      cheek.position.set(side * 0.090, -0.022, 0.112);
      headGroup.add(cheek);

      // Sculpted ears tucked against skull
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), skinShadowMat);
      ear.scale.set(0.45, 1.32, 0.78);
      ear.position.set(side * 0.148, -0.005, -0.015);
      headGroup.add(ear);
    }

    // Organic sculpted crooked nasal bridge + tip
    const noseBridge = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.019, 0.078, 8), skinMat);
    noseBridge.position.set(0.002, 0.004, 0.164);
    noseBridge.rotation.x = -0.24;
    noseBridge.rotation.z = -0.05;
    headGroup.add(noseBridge);
    const noseTip = new THREE.Mesh(new THREE.SphereGeometry(0.019, 8, 7), skinMat);
    noseTip.scale.set(1.08, 0.80, 0.90);
    noseTip.position.set(0.004, -0.032, 0.178);
    headGroup.add(noseTip);

    // ---- DEEPLY SUNKEN 3D ORBITAL CAVERNS + BLOODSHOT EYEBALLS + BLENDED BRUISED EYE BAGS ----
    const eyeGlints = new THREE.Group();
    const bloodshotEyeMat = new THREE.MeshStandardMaterial({
      map: tex.eyeballBloodshot,
      emissiveMap: tex.eyeballBloodshot,
      emissive: 0x3b0f0f,
      emissiveIntensity: 0.42,
      roughness: 0.18
    });
    const eyeBagMat = new THREE.MeshStandardMaterial({ color: 0x3a323b, roughness: 0.90 });
    const rawRimMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.55 });
    const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

    const eyeSpecs = [
      { x: -0.056, y: 0.034, s: 1.00, side: -1 },
      { x:  0.057, y: 0.039, s: 1.12, side:  1 } // disturbing maniac asymmetry!
    ];
    for (const es of eyeSpecs) {
      // Deep wide pitch-black recessed orbital cavern framing the sunken eyeball!
      const socket = new THREE.Mesh(new THREE.SphereGeometry(0.048 * es.s, 12, 10), cavityMat);
      socket.scale.set(1.24, 1.02, 0.34);
      socket.position.set(es.x, es.y, 0.142);
      headGroup.add(socket);

      // Bloodshot 3D eyeball pushed DEEPLY BACK inside sunken cavity!
      const eyeball = new THREE.Mesh(new THREE.SphereGeometry(0.025 * es.s, 12, 10), bloodshotEyeMat);
      eyeball.rotation.y = -Math.PI / 2;
      eyeball.position.set(es.x, es.y, 0.146);
      headGroup.add(eyeball);

      // Raw reddened lower eyelid rim
      const redLid = new THREE.Mesh(new THREE.TorusGeometry(0.025 * es.s, 0.0042, 6, 12, Math.PI), rawRimMat);
      redLid.rotation.z = Math.PI;
      redLid.position.set(es.x, es.y - 0.004, 0.158);
      headGroup.add(redLid);

      // Blended sagging bruised dark eye-bag contour tucked seamlessly below sunken socket!
      const eyeBag = new THREE.Mesh(new THREE.SphereGeometry(0.034 * es.s, 12, 10), eyeBagMat);
      eyeBag.scale.set(1.24, 0.40, 0.34);
      eyeBag.position.set(es.x, es.y - 0.038, 0.136);
      eyeBag.rotation.z = es.side * -0.14;
      headGroup.add(eyeBag);

      // Sharp wet pinpoint reflection glint inside deeply sunken eye
      const glint = new THREE.Mesh(new THREE.SphereGeometry(0.0055, 6, 5), glintMat);
      glint.position.set(es.x - 0.005, es.y + 0.004, 0.173);
      eyeGlints.add(glint);
    }
    eyeGlints.visible = true;
    headGroup.add(eyeGlints);

    // ---- VERY WIDE CREEPY 3D SMILE CAVERN + INDIVIDUAL JAGGED UPPER & LOWER TEETH ----
    // Wide curved upper maxilla jagged fangs/teeth cleanly bounded inside pitch-black mouth cavern!
    const upperSmileGroup = new THREE.Group();
    upperSmileGroup.position.set(0, -0.072, 0.056);

    const wideCavity = new THREE.Mesh(new THREE.SphereGeometry(0.090, 14, 10), cavityMat);
    wideCavity.scale.set(1.42, 0.58, 0.68);
    wideCavity.position.set(0, -0.012, 0.052);
    upperSmileGroup.add(wideCavity);

    const toothMatAlt = new THREE.MeshStandardMaterial({ color: 0xb8ad74, roughness: 0.55 });
    for (let ti = -4; ti <= 4; ti++) {
      const ang = ti * 0.195; // wide cheek-to-cheek grin while keeping outer fangs strictly inside black mouth cavern!
      const cornerLift = Math.pow(Math.abs(ti) / 4, 2) * 0.032;
      const hTooth = 0.018 + ((Math.abs(ti * 7 + 3) % 4) * 0.0055);
      const fang = new THREE.Mesh(new THREE.ConeGeometry(0.009, hTooth, 5), ti % 2 === 0 ? toothMat : toothMatAlt);
      fang.rotation.x = Math.PI; // sharp jagged point downward!
      fang.rotation.z = ((ti % 3) - 1) * 0.14;
      fang.position.set(Math.sin(ang) * 0.098, 0.005 + cornerLift - hTooth * 0.4, 0.058 + Math.cos(ang) * 0.072);
      upperSmileGroup.add(fang);
    }
    headGroup.add(upperSmileGroup);

    // HINGED ARTICULATED 3D LOWER JAW lined with matching uneven JAGGED LOWER TEETH!
    const jawGroup = new THREE.Group();
    jawGroup.position.set(0, -0.082, 0.048);

    const lowerCavity = new THREE.Mesh(new THREE.SphereGeometry(0.076, 12, 8), cavityMat);
    lowerCavity.scale.set(1.30, 0.54, 0.68);
    lowerCavity.position.set(0, -0.016, 0.058);
    jawGroup.add(lowerCavity);

    // Tapered gaunt chin below the wide jagged smile
    const chinMesh = new THREE.Mesh(new THREE.SphereGeometry(0.078, 12, 10), skinMat);
    chinMesh.scale.set(0.96, 0.72, 1.00);
    chinMesh.position.set(0, -0.084, 0.056);
    jawGroup.add(chinMesh);

    for (let ti = -3; ti <= 3; ti++) {
      const ang = ti * 0.21;
      const cornerLift = Math.pow(Math.abs(ti) / 3, 2) * 0.026;
      const hTooth = 0.017 + ((Math.abs(ti * 5 + 2) % 4) * 0.005);
      const fang = new THREE.Mesh(new THREE.ConeGeometry(0.0085, hTooth, 5), ti % 2 === 0 ? toothMatAlt : toothMat);
      fang.rotation.z = ((ti % 3) - 1) * -0.15;
      fang.position.set(Math.sin(ang) * 0.090, -0.042 + cornerLift + hTooth * 0.4, 0.060 + Math.cos(ang) * 0.072);
      jawGroup.add(fang);
    }

    headGroup.add(jawGroup);

    // Hair / Open-Front Storm Hood / Driver Cap styles
    const hs = app.hairStyle || 'short';
    if (hs === 'hood_up') {
      const hoodMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(outfitHex),
        map: tex.coatWeave,
        roughness: 0.78,
        side: THREE.DoubleSide
      });
      const hood = new THREE.Mesh(
        new THREE.SphereGeometry(0.244, 14, 12, Math.PI * 0.80, Math.PI * 1.40, 0, Math.PI * 0.86),
        hoodMat
      );
      hood.scale.set(0.96, 1.24, 1.12);
      hood.position.set(0, 0.03, -0.05);
      headGroup.add(hood);
      // Natural shadowed dark hairline recessed cleanly under the hood crown (zero spiky geometric bars!)
      const hairline = new THREE.Mesh(
        new THREE.SphereGeometry(0.190, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.36),
        hairMat
      );
      hairline.scale.set(0.81, 1.22, 0.94);
      hairline.position.set(0, 0.02, -0.006);
      headGroup.add(hairline);
    } else if (hs === 'cap' || app.outfitType === 'uniform') {
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.168, 0.152, 0.10, 12), darkMat);
      crown.position.set(0, 0.21, -0.01);
      headGroup.add(crown);
      const brim = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.018, 0.19), darkMat);
      brim.position.set(0, 0.16, 0.12);
      brim.rotation.x = 0.15;
      headGroup.add(brim);
    } else if (hs === 'long' || hs === 'bob') {
      const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.195, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
      hairCap.scale.set(0.84, 1.18, 0.98);
      hairCap.position.set(0, 0.06, -0.02);
      headGroup.add(hairCap);
      const dropLen = hs === 'long' ? 0.56 : 0.30;
      for (const sx of [-0.145, 0.145]) {
        const strand = new THREE.Mesh(new THREE.BoxGeometry(0.065, dropLen, 0.18), hairMat);
        strand.position.set(sx, -dropLen * 0.42 + 0.04, -0.03);
        headGroup.add(strand);
      }
    } else if (hs === 'short') {
      const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.190, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.48), hairMat);
      hairCap.scale.set(0.83, 1.12, 0.96);
      hairCap.position.set(0, 0.08, -0.015);
      headGroup.add(hairCap);
    }

    torsoGroup.add(headGroup);

    // ---- 3. MULTI-JOINT PHYSICAL ARMS (Shoulder -> UpperArm -> Elbow -> Forearm -> 5-Fingered Hand!) ----
    function buildArticulatedArm(side) {
      const shoulder = new THREE.Group();
      shoulder.position.set(side * 0.295, 1.18, 0);

      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.074, 8, 6), outfitMat);
      shoulder.add(cap);

      const upperSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.060, 0.32, 8), outfitMat);
      upperSleeve.position.y = -0.16;
      upperSleeve.castShadow = true;
      shoulder.add(upperSleeve);

      // Articulated Elbow Pivot!
      const forearm = new THREE.Group();
      forearm.position.set(0, -0.32, 0);

      const elbowJoint = new THREE.Mesh(new THREE.SphereGeometry(0.058, 8, 6), outfitMat);
      forearm.add(elbowJoint);

      const lowerSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.052, 0.29, 8), outfitMat);
      lowerSleeve.position.y = -0.145;
      lowerSleeve.castShadow = true;
      forearm.add(lowerSleeve);

      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.058, 0.04, 8), lapelMat);
      cuff.position.y = -0.285;
      forearm.add(cuff);

      // Articulated 5-Fingered Pale Hand Pivot!
      const hand = new THREE.Group();
      hand.position.set(0, -0.32, 0);
      const palm = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.088, 0.032), skinMat);
      palm.position.y = -0.035;
      hand.add(palm);

      const fingersGroup = new THREE.Group();
      fingersGroup.position.set(0, -0.075, 0);
      for (let fi = 0; fi < 4; fi++) {
        const fx = -0.025 + fi * 0.017;
        const flen = (fi === 1 || fi === 2) ? 0.068 : 0.056;
        const finger = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.009, flen, 5), skinMat);
        finger.position.set(fx, -flen / 2, 0);
        fingersGroup.add(finger);
      }
      hand.add(fingersGroup);

      const thumb = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.010, 0.052, 5), skinMat);
      thumb.position.set(-side * 0.042, -0.032, 0.014);
      thumb.rotation.z = side * -0.58;
      hand.add(thumb);

      forearm.add(hand);
      shoulder.add(forearm);
      return { shoulder, forearm, hand, fingersGroup };
    }

    const lArmRig = buildArticulatedArm(-1);
    const rArmRig = buildArticulatedArm(1);
    const leftArm = lArmRig.shoulder;
    const rightArm = rArmRig.shoulder;
    torsoGroup.add(leftArm, rightArm);

    // Attach Accessories Directly to Articulated Right Hand!
    const acc = o.accessory || app.accessory || 'none';
    if (acc === 'umbrella') {
      const umb = new THREE.Group();
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.009, 6, 10, Math.PI), darkMat);
      handle.position.set(0, -0.05, 0.02);
      umb.add(handle);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.86, 6), darkMat);
      pole.position.set(0, -0.46, 0.04);
      umb.add(pole);
      const canopy = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.62, 8), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 }));
      canopy.position.set(0, -0.56, 0.04);
      umb.add(canopy);
      rArmRig.hand.add(umb);
    } else if (acc === 'briefcase') {
      const caseM = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.34, 0.44), new THREE.MeshStandardMaterial({ color: 0x291a10, roughness: 0.7 }));
      caseM.position.set(0, -0.24, 0);
      rArmRig.hand.add(caseM);
    } else if (acc === 'ticket_punch') {
      const punch = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.11, 0.15), new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.75, roughness: 0.3 }));
      punch.position.set(0, -0.06, 0.08);
      rArmRig.hand.add(punch);
    } else if (acc === 'flashlight') {
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.024, 0.22, 8), new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6 }));
      tube.rotation.x = Math.PI / 2;
      tube.position.set(0, -0.05, 0.11);
      rArmRig.hand.add(tube);
    } else if (acc === 'tape_measure') {
      const reel = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.13, 0.055), new THREE.MeshStandardMaterial({ map: tex.brassMetal, metalness: 0.6, roughness: 0.3 }));
      reel.position.set(0, -0.06, 0.07);
      rArmRig.hand.add(reel);
    }

    g.add(torsoGroup);

    // ---- 4. MULTI-JOINT ARTICULATED LEGS (Hip -> Thigh -> Knee -> Shin -> Boot!) ----
    function buildArticulatedLeg(side) {
      const hip = new THREE.Group();
      hip.position.set(side * 0.115, 0.56, 0);
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.068, 0.30, 8), darkMat);
      thigh.position.y = -0.15;
      hip.add(thigh);

      const knee = new THREE.Group();
      knee.position.set(0, -0.29, 0);
      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.054, 0.27, 8), darkMat);
      shin.position.y = -0.135;
      knee.add(shin);

      const boot = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.075, 0.20), new THREE.MeshStandardMaterial({ color: 0x05070c, roughness: 0.5 }));
      boot.position.set(0, -0.25, 0.05);
      knee.add(boot);

      hip.add(knee);
      return { hip, knee };
    }

    const lLegRig = buildArticulatedLeg(-1);
    const rLegRig = buildArticulatedLeg(1);
    g.add(lLegRig.hip, rLegRig.hip);

    if (o.seated) {
      torsoGroup.position.y = -0.24;
      lLegRig.hip.position.set(-0.125, 0.50, 0.04);
      lLegRig.hip.rotation.x = -Math.PI * 0.46;
      lLegRig.knee.rotation.x = Math.PI * 0.45;
      rLegRig.hip.position.set(0.125, 0.50, 0.04);
      rLegRig.hip.rotation.x = -Math.PI * 0.46;
      rLegRig.knee.rotation.x = Math.PI * 0.45;
    }

    if (o.tall) g.scale.set(0.96, 1.15, 0.96);

    g.userData = {
      qaRole: 'entity',
      seated: !!o.seated,
      torsoGroup,
      head: headGroup,
      skull,
      jaw: jawGroup,
      leftArm,
      rightArm,
      leftForearm: lArmRig.forearm,
      rightForearm: rArmRig.forearm,
      leftHand: lArmRig.hand,
      rightHand: rArmRig.hand,
      leftFingers: lArmRig.fingersGroup,
      rightFingers: rArmRig.fingersGroup,
      leftLeg: lLegRig.hip,
      rightLeg: rLegRig.hip,
      leftKnee: lLegRig.knee,
      rightKnee: rLegRig.knee,
      eyeGlints
    };
    return g;
  }

  // ---- SPLAYED PALE HORROR HAND FOR WINDOW / DOOR SLAM ACTIONS ----
  function buildPaleHand3D() {
    const g = new THREE.Group();
    const skinMat = new THREE.MeshStandardMaterial({ color: 0x9ca49b, roughness: 0.65 });
    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 0.06), skinMat);
    palm.castShadow = true;
    g.add(palm);

    const fingerSpecs = [
      [-0.12, 0.22, 0.24, 0.24],
      [-0.045, 0.27, 0.28, 0.06],
      [0.035, 0.28, 0.29, -0.05],
      [0.11, 0.23, 0.23, -0.20]
    ];
    for (const [fx, fy, len, rz] of fingerSpecs) {
      const f = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, len, 6), skinMat);
      f.position.set(fx, fy, 0);
      f.rotation.z = rz;
      g.add(f);
    }
    const thumb = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, 0.19, 6), skinMat);
    thumb.position.set(-0.17, 0.02, 0);
    thumb.rotation.z = 0.85;
    g.add(thumb);

    const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.42, 7), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 }));
    wrist.position.set(0, -0.32, -0.02);
    g.add(wrist);
    return g;
  }

  global.HorrorThreeAssets = {
    getTextures,
    makeSignTexture,
    buildInspector3D,
    buildCardboardCopOnStool,
    buildSofa3D,
    buildEntity3D,
    buildPaleHand3D
  };
})(window);
