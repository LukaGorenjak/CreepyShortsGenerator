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

    const faceGrin = makeUncannyHeadTex('faceGrinUncanny', false);
    const faceScowl = makeUncannyHeadTex('faceScowlUncanny', true);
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

    const bundle = {
      plasterWall, stripedWallpaper, floorboards, corridorTile, woodDoor,
      concreteWall, plywood, cardboard, coirMat, tapeRibbon, brassMetal,
      faceGrin, faceScowl, faceCardboard, badgeNewYou, badgePolis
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
    const faceTex = o.scowl ? tex.faceScowl : tex.faceGrin;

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

  global.HorrorThreeAssets = {
    getTextures,
    makeSignTexture,
    buildInspector3D,
    buildCardboardCopOnStool,
    buildSofa3D
  };
})(window);
