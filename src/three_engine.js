// ============================================================================
// FLAT 4B HORROR STUDIO — Hybrid Three.js PS1/VHS Analog 3D Horror Engine
// Renders moody shadow-mapped 3D spaces at retro 360x640 -> crisp 1080x1920
// with cached per-beat scene graphs (zero GPU leak during 1800-frame MP4 export)
// ============================================================================
(function (global) {
  'use strict';

  const W = 1080;
  const H = 1920;
  const RW = 360;
  const RH = 640;
  // Exact 4x integer 8-bit pixel art divisor of 1080x1920!
  const DW = 270;
  const DH = 480;

  // Classic 4x4 Ordered Bayer Threshold Matrix normalized to [-0.5, +0.5]
  const BAYER4 = [
    -0.46875,  0.03125, -0.34375,  0.15625,
     0.28125, -0.21875,  0.40625, -0.09375,
    -0.28125,  0.21875, -0.40625,  0.09375,
     0.46875, -0.03125,  0.34375, -0.15625
  ];

  let renderer = null;
  let webglCanvas = null;
  let ditherCanvas = null;
  let ditherCtx = null;
  let scene = null;
  let camera = null;
  let rootGroup = null;
  let activeBeatKey = null;
  let updateBeatFn = null;
  let webglFailed = false;

  function ensureDitherCanvas() {
    if (ditherCanvas) return;
    ditherCanvas = document.createElement('canvas');
    ditherCanvas.width = DW;
    ditherCanvas.height = DH;
    ditherCtx = ditherCanvas.getContext('2d', { willReadFrequently: true });
  }

  // Blazing-fast 8-Bit Ditherpunk + Sickly Uncanny Chiaroscuro Post-Pass (~2ms/frame!)
  function renderDitherpunk8Bit(sourceWebGL, isSubliminalGlitch, frameBucket, isIrNightVision) {
    ensureDitherCanvas();
    ditherCtx.imageSmoothingEnabled = false;
    ditherCtx.drawImage(sourceWebGL, 0, 0, DW, DH);
    const img = ditherCtx.getImageData(0, 0, DW, DH);
    const data = img.data;

    // 8-bit limited color steps (6 levels/channel) + Bayer stipple spread
    const levels = 5;
    const invLevels = 255 / levels;
    const ditherSpread = 46;

    for (let y = 0; y < DH; y++) {
      const rowOff = (y & 3) << 2;
      // Occasional horizontal tear band during 2-frame subliminal glitch
      const tearShift = isSubliminalGlitch && ((y >> 4) % 3 === 1) ? 12 : 0;
      for (let x = 0; x < DW; x++) {
        const sx = tearShift ? (x + tearShift) % DW : x;
        const idx = (y * DW + x) << 2;
        const sIdx = tearShift ? (y * DW + sx) << 2 : idx;

        let r = data[sIdx];
        let g = data[sIdx + 1];
        let b = data[sIdx + 2];

        // 1. Chiaroscuro S-curve shadow crush (dark shadows drop to oppressive black!)
        r = r < 24 ? r * 0.45 : Math.min(255, (r - 14) * 1.18);
        g = g < 24 ? g * 0.48 : Math.min(255, (g - 12) * 1.18);
        b = b < 24 ? b * 0.42 : Math.min(255, (b - 18) * 1.06);

        // 2. Color grade: IR Night-Vision CCTV phosphor OR sickly corpse-olive/sodium-vapor horror grade!
        const lum = r * 0.299 + g * 0.587 + b * 0.114;
        if (isIrNightVision) {
          r = lum * 0.48;
          g = Math.min(255, lum * 1.24 + 8);
          b = lum * 0.52;
        } else {
          const satKeep = (r - g > 38) ? 0.85 : 0.62; // preserve crimson alerts/blood & yellow coat
          r = lum * (1 - satKeep) + r * satKeep;
          g = lum * (1 - satKeep) + g * satKeep + (lum > 28 && lum < 175 ? 6 : 0); // subtle sickly green midtone
          b = lum * (1 - satKeep) + b * satKeep - 7;
        }

        // 3. Subliminal 2-frame high-contrast negative flash on peak dread
        if (isSubliminalGlitch && lum > 110) {
          r = 255 - r * 0.7;
          g = 255 - g * 0.75;
          b = 255 - b * 0.75;
        }

        // 4. 4x4 Ordered Bayer Matrix Stipple Dither + 8-Bit Quantization!
        const bayer = BAYER4[rowOff + (x & 3)] * ditherSpread;
        r = Math.round(clamp((r + bayer) / invLevels, 0, levels)) * invLevels;
        g = Math.round(clamp((g + bayer) / invLevels, 0, levels)) * invLevels;
        b = Math.round(clamp((b + bayer) / invLevels, 0, levels)) * invLevels;

        data[idx] = r;
        data[idx + 1] = g;
        data[idx + 2] = b;
        data[idx + 3] = 255;
      }
    }
    ditherCtx.putImageData(img, 0, 0);
    return ditherCanvas;
  }

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function lerp(a, b, p) { return a + (b - a) * p; }
  function easeOutCubic(p) { return 1 - Math.pow(1 - clamp(p, 0, 1), 3); }
  function flickerVal(t, on) {
    if (!on) return 1.0;
    const w = Math.sin(t * 23) * Math.sin(t * 7.3) * Math.cos(t * 41);
    return w > 0.62 ? 0.25 : (w > 0.48 ? 0.72 : 1.0);
  }

  function ensureRenderer() {
    if (webglFailed) return false;
    if (renderer) return true;
    if (typeof THREE === 'undefined') {
      webglFailed = true;
      return false;
    }
    try {
      webglCanvas = document.createElement('canvas');
      webglCanvas.width = RW;
      webglCanvas.height = RH;
      renderer = new THREE.WebGLRenderer({
        canvas: webglCanvas,
        antialias: false,
        alpha: false,
        preserveDrawingBuffer: true,
        powerPreference: 'high-performance'
      });
      renderer.setSize(RW, RH, false);
      renderer.setPixelRatio(1);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;

      scene = new THREE.Scene();
      scene.background = new THREE.Color(0x060911);
      scene.fog = new THREE.FogExp2(0x060911, 0.14);

      camera = new THREE.PerspectiveCamera(62, RW / RH, 0.08, 40);
      rootGroup = new THREE.Group();
      scene.add(rootGroup);
      return true;
    } catch (e) {
      console.warn('Three.js WebGL init failed; falling back to 2D Canvas:', e);
      webglFailed = true;
      return false;
    }
  }

  function clearRoot() {
    if (!rootGroup) return;
    while (rootGroup.children.length > 0) {
      const obj = rootGroup.children[0];
      rootGroup.remove(obj);
      obj.traverse(node => {
        if (node.geometry) node.geometry.dispose();
        if (node.material) {
          const mats = Array.isArray(node.material) ? node.material : [node.material];
          mats.forEach(m => {
            // Keep shared cached textures alive; only dispose materials
            m.dispose();
          });
        }
      });
    }
  }

  // Helper: Build a real 3D claustrophobic room shell with optional open back wall (for doorway/window cutouts!)
  function buildRoomShell(w, h, d, wallTex, floorTex, openBack) {
    const g = new THREE.Group();
    const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.9, metalness: 0.05 });
    const floorMat = new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.85 });
    const ceilMat = new THREE.MeshStandardMaterial({ map: wallTex, color: 0x161b26, roughness: 0.96 });

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(w, d), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    g.add(floor);

    const ceil = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, 0.2, d + 0.4), ceilMat);
    ceil.position.y = h + 0.1;
    ceil.castShadow = true;
    ceil.receiveShadow = true;
    g.add(ceil);

    if (!openBack) {
      const backWall = new THREE.Mesh(new THREE.PlaneGeometry(w, h + 1.0), wallMat);
      backWall.position.set(0, (h + 1.0) / 2, -d / 2);
      backWall.receiveShadow = true;
      g.add(backWall);
    }

    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.16, h + 1.0, d), wallMat);
    leftWall.position.set(-w / 2 - 0.08, (h + 1.0) / 2, 0);
    leftWall.receiveShadow = true;
    g.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.16, h + 1.0, d), wallMat);
    rightWall.position.set(w / 2 + 0.08, (h + 1.0) / 2, 0);
    rightWall.receiveShadow = true;
    g.add(rightWall);

    g.userData = { ceil, leftWall, rightWall, baseW: w, baseH: h };
    return g;
  }

  // Builds a crisp 2D CanvasTexture on demand (for diegetic 3D phones, yellow notices, sticky notes, lift panels, welcome mats!)
  function render2DPropToTexture(key, w, h, drawFn) {
    return global.HorrorThreeAssets.makeSignTexture(key, w, h, drawFn);
  }

  // ---- BUILD SCENE GRAPH ONCE PER BEAT ----
  function buildSceneForBeat(beat, clip) {
    clearRoot();

    // Route Schema v3.0 story-agnostic Kinetic Action beats to HorrorAction3D!
    if (global.HorrorAction3D && global.HorrorAction3D.isActionBeat(beat)) {
      return global.HorrorAction3D.buildActionScene(scene, camera, rootGroup, beat, clip);
    }

    const A = global.HorrorThreeAssets;
    const T = A.getTextures();
    const props = beat.sceneProps || {};
    const sc = beat.scene || beat.fallbackScene || 'hallway_dark';

    scene.background = new THREE.Color(0x050810);
    scene.fog = new THREE.FogExp2(0x050810, 0.16);
    camera.fov = 62;
    camera.rotation.set(0, 0, 0);

    // Subtle horror ambient base so shadows stay pitch dark but never pure flat black
    const amb = new THREE.AmbientLight(0x22304a, 0.55);
    rootGroup.add(amb);

    // =========================================================================
    // 1. TAPE MEASURE AT THE LETTERBOX (Ep 1 C1/C4/C5 & Ep 7 Loop)
    // =========================================================================
    if (sc === 'tape_measure_slot') {
      const room = buildRoomShell(2.6, 2.5, 4.2, T.plasterWall, T.floorboards);
      rootGroup.add(room);

      // Detailed 3D wood front door at z = -2.05
      const door = new THREE.Mesh(
        new THREE.BoxGeometry(1.18, 2.15, 0.09),
        new THREE.MeshStandardMaterial({ map: T.woodDoor, roughness: 0.72 })
      );
      door.position.set(0, 1.08, -2.02);
      door.receiveShadow = true;
      rootGroup.add(door);

      // Glowing yellow hallway light slit directly beneath front door!
      const underGlow = new THREE.Mesh(
        new THREE.PlaneGeometry(1.18, 0.045),
        new THREE.MeshBasicMaterial({ color: 0xfef08a })
      );
      underGlow.position.set(0, 0.024, -1.96);
      rootGroup.add(underGlow);

      // 3D Brushed Brass Letterbox Plate + Open Hinged Flap + Light Spill!
      const brassMat = new THREE.MeshStandardMaterial({ map: T.brassMetal, roughness: 0.32, metalness: 0.72 });
      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.03), brassMat);
      plate.position.set(0, 0.84, -1.97);
      rootGroup.add(plate);
      const slotGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.048), new THREE.MeshBasicMaterial({ color: 0xfef9c3 }));
      slotGlow.position.set(0, 0.84, -1.95);
      rootGroup.add(slotGlow);
      const flap = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.06, 0.015), brassMat);
      flap.position.set(0, 0.88, -1.92);
      flap.rotation.x = -0.9;
      rootGroup.add(flap);

      const slotLight = new THREE.PointLight(0xfde047, 2.8, 5.2);
      slotLight.position.set(0, 0.84, -1.75);
      slotLight.castShadow = true;
      rootGroup.add(slotLight);

      // 3D Textured Coir Doormat + Bare Feet positioned cleanly inside camera framing!
      const matMesh = new THREE.Mesh(
        new THREE.BoxGeometry(1.05, 0.028, 0.65),
        new THREE.MeshStandardMaterial({ map: T.coirMat, roughness: 0.95 })
      );
      matMesh.position.set(0, 0.014, -0.68);
      matMesh.receiveShadow = true;
      rootGroup.add(matMesh);

      if (props.chalkBoundary) {
        const chalkTex = render2DPropToTexture('chalk3d', 256, 256, (ctx, w, h) => {
          ctx.clearRect(0, 0, w, h);
          ctx.strokeStyle = '#facc15';
          ctx.lineWidth = 8;
          ctx.setLineDash([18, 12]);
          ctx.strokeRect(18, 18, w - 36, h - 36);
          ctx.fillStyle = '#facc15';
          ctx.font = 'bold 20px monospace';
          ctx.textAlign = 'center';
          ctx.fillText('SECTOR 4B — DO NOT CROSS', w / 2, h - 24);
        });
        const chalkPlane = new THREE.Mesh(
          new THREE.PlaneGeometry(1.62, 1.18),
          new THREE.MeshBasicMaterial({ map: chalkTex, transparent: true })
        );
        chalkPlane.rotation.x = -Math.PI / 2;
        chalkPlane.position.set(0, 0.029, -0.68);
        rootGroup.add(chalkPlane);
      }

      // Sculpted 3D bare feet + protruding rounded toes + striped pajama cuffs standing squarely on the doormat!
      const skinM = new THREE.MeshStandardMaterial({ color: 0xdbe4ee, roughness: 0.55 });
      const pjM = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.85 });
      for (const fx of [-0.17, 0.17]) {
        const foot = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.055, 0.32), skinM);
        foot.position.set(fx, 0.052, -0.78);
        foot.castShadow = true;
        rootGroup.add(foot);
        // Distinct rounded toe ridge protruding forward toward the brass tape blade!
        for (let tIdx = -2; tIdx <= 2; tIdx++) {
          const toe = new THREE.Mesh(new THREE.SphereGeometry(tIdx === (fx < 0 ? 2 : -2) ? 0.022 : 0.016, 6, 5), skinM);
          toe.position.set(fx + tIdx * 0.024, 0.048, -0.95);
          rootGroup.add(toe);
        }
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.078, 0.36, 8), pjM);
        leg.position.set(fx, 0.24, -0.62);
        rootGroup.add(leg);
      }
      // Warm bounce light illuminating the doormat & bare feet clearly!
      const floorBounce = new THREE.PointLight(0xfef08a, 1.6, 3.8);
      floorBounce.position.set(0, 0.72, -0.45);
      rootGroup.add(floorBounce);

      // 3D Extruded Yellow Brass Tape Measure Ribbon sliding from letterbox right up to toes!
      const tapeGroup = new THREE.Group();
      const ribbon = new THREE.Mesh(
        new THREE.BoxGeometry(0.068, 0.008, 1.18),
        new THREE.MeshStandardMaterial({ map: T.tapeRibbon, roughness: 0.32, metalness: 0.35 })
      );
      ribbon.position.set(0, 0.04, 0.59);
      ribbon.castShadow = true;
      tapeGroup.add(ribbon);
      const hook = new THREE.Mesh(
        new THREE.BoxGeometry(0.078, 0.036, 0.026),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.8, roughness: 0.25 })
      );
      hook.position.set(0, 0.046, 1.18);
      tapeGroup.add(hook);
      tapeGroup.position.set(0, 0.0, -1.96);
      rootGroup.add(tapeGroup);

      return (p, t, ceilPx) => {
        const flick = flickerVal(t, props.flickerLight);
        slotLight.intensity = 3.2 * flick;
        room.userData.ceil.position.y = Math.max(1.55, 2.5 - (ceilPx || 0) * 0.004);

        let ext0 = 0.08, ext1 = 0.92;
        if (Array.isArray(props.tapeExtension)) { ext0 = props.tapeExtension[0]; ext1 = props.tapeExtension[1]; }
        else if (typeof props.tapeExtension === 'number') { ext0 = ext1 = props.tapeExtension; }
        const retract = ext1 < ext0;
        const ext = retract ? lerp(ext0, ext1, Math.min(1, Math.pow(p * 1.9, 2))) : lerp(ext0, ext1, easeOutCubic(p));
        tapeGroup.scale.z = Math.max(0.01, ext);

        if (props.chalkBoundary) {
          camera.position.set(Math.sin(t * 1.6) * 0.04, 1.85 - p * 0.14, 0.18);
          camera.lookAt(0, 0.04, -0.72);
        } else {
          camera.position.set(Math.sin(t * 1.3) * 0.04, lerp(1.02, 0.86, easeOutCubic(p)), lerp(0.88, 0.58, easeOutCubic(p)));
          camera.lookAt(0, lerp(0.38, 0.24, easeOutCubic(p)), -1.15);
        }
      };
    }

    // =========================================================================
    // 2. PEEPHOLE SCENES (peephole_pov, killer_peephole, killer_grin, two_cops_stool)
    // =========================================================================
    if (sc === 'peephole_pov' || sc === 'killer_peephole' || sc === 'killer_grin' || sc === 'two_cops_stool') {
      scene.fog = new THREE.FogExp2(0x090f1c, 0.09);
      camera.fov = sc === 'killer_grin' ? 52 : (sc === 'two_cops_stool' ? 92 : 88);
      const hall = buildRoomShell(2.4, 2.5, 8.0, T.plasterWall, T.corridorTile);
      hall.position.z = -3.4;
      rootGroup.add(hall);

      // Overhead fluorescent corridor tube placed cleanly above head height (no halo line behind skull!)
      const tube = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.05, 0.14),
        new THREE.MeshBasicMaterial({ color: 0xe0f2fe })
      );
      tube.position.set(0, 2.46, -1.9);
      rootGroup.add(tube);

      const hallLight = new THREE.PointLight(0xbae6fd, 3.2, 10.0);
      hallLight.position.set(0, 2.28, -1.0);
      hallLight.castShadow = true;
      rootGroup.add(hallLight);

      // Back corridor light so tiled walls & depth read unmistakably behind the Inspector!
      const backCorridorLight = new THREE.PointLight(0x93c5fd, 2.4, 9.0);
      backCorridorLight.position.set(0, 2.1, -4.1);
      rootGroup.add(backCorridorLight);

      // Warm rim key illuminating chest badge & held tape reel cleanly
      const fillLight = new THREE.PointLight(0xfef08a, 1.4, 5.0);
      fillLight.position.set(0.35, 1.25, 0.35);
      rootGroup.add(fillLight);

      let inspector = null;
      let cutoutRig = null;
      let strobeLight = null;
      let redStrobe = null;
      let pajamaTenant = null;

      if (props.reverseFlatInterior) {
        hallLight.color.setHex(0xfef08a);
        hallLight.intensity = 3.4;
        const sofa = A.buildSofa3D(0.95);
        sofa.position.set(-0.35, 0, -2.8);
        rootGroup.add(sofa);
        if (props.pajamaTenant || props.terrifiedEyesClose) {
          pajamaTenant = A.buildInspector3D({ scowl: false, accessory: 'none' });
          pajamaTenant.children[0].material = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.8 });
          pajamaTenant.position.set(0, 0, props.terrifiedEyesClose ? -0.68 : -2.2);
          rootGroup.add(pajamaTenant);
        }
      } else if (sc === 'two_cops_stool') {
        // Real 3D Inspector + FLAT 3D Corrugated Cardboard Twin on 4-legged wooden stool + Dual Blue/Red Strobe!
        inspector = A.buildInspector3D({ hivis: true, accessory: 'none' });
        inspector.position.set(-0.38, 0, -1.62);
        rootGroup.add(inspector);

        cutoutRig = A.buildCardboardCopOnStool();
        cutoutRig.position.set(0.38, 0, -1.56);
        rootGroup.add(cutoutRig);

        strobeLight = new THREE.PointLight(0x38bdf8, 4.4, 7.0);
        strobeLight.position.set(-0.24, 1.18, -1.1);
        rootGroup.add(strobeLight);
        redStrobe = new THREE.PointLight(0xef4444, 2.2, 6.0);
        redStrobe.position.set(0.45, 0.85, -1.1);
        rootGroup.add(redStrobe);
        hallLight.intensity = 1.2;
      } else {
        const charObj = (clip.characters || []).find(c => c.role === 'antagonist');
        const isScowl = props.expressionOverride === 'scowl' || charObj?.appearance?.expression === 'scowl';
        const acc = charObj?.appearance?.accessory || 'tape_measure';
        inspector = A.buildInspector3D({ scowl: isScowl, accessory: acc });
        inspector.position.set(0, 0, sc === 'peephole_pov' ? -2.35 : (sc === 'killer_grin' ? -0.82 : -1.55));
        rootGroup.add(inspector);
        if (isScowl) {
          hallLight.intensity = 1.1;
          hallLight.color.setHex(0x94a3b8);
          fillLight.color.setHex(0xef4444);
          fillLight.intensity = 1.6;
        }
      }

      return (p, t) => {
        const flick = flickerVal(t, props.flickerLight || sc === 'peephole_pov');
        if (!strobeLight) hallLight.intensity = (sc === 'killer_grin' && props.expressionOverride === 'scowl' ? 1.1 : 3.2) * flick;
        if (strobeLight) {
          if (props.blueStrobe) {
            const blue = Math.sin(t * 22) > 0;
            strobeLight.color.setHex(blue ? 0x38bdf8 : 0xef4444);
            strobeLight.intensity = 4.2;
            if (redStrobe) redStrobe.intensity = blue ? 1.6 : 3.4;
          } else {
            strobeLight.intensity = 0.5;
            if (redStrobe) redStrobe.intensity = 0.3;
          }
        }
        if (inspector) {
          inspector.position.y = Math.sin(t * 2.1) * 0.014;
          if (inspector.userData.head) inspector.userData.head.rotation.z = Math.sin(t * 0.9) * 0.065;
          // Subliminal 2-frame "Visitor" jaw stretch during sting/riser!
          const fb = Math.floor(t * 30);
          const stretch = (beat.sfx === 'sting' || beat.sfx === 'riser') && (fb % 47 === 11 || fb % 47 === 12);
          if (inspector.userData.skull) {
            inspector.userData.skull.scale.set(stretch ? 0.72 : 0.78, stretch ? 1.44 : 1.26, 0.92);
          }
          if (sc === 'peephole_pov') inspector.position.z = lerp(-2.55, -1.75, easeOutCubic(p));
        }
        if (cutoutRig && cutoutRig.userData.cutoutSlab && props.cutoutFallen) {
          cutoutRig.userData.cutoutSlab.rotation.z = -lerp(0, 1.38, easeOutCubic(p));
        }
        if (pajamaTenant && !props.terrifiedEyesClose) {
          pajamaTenant.position.z = lerp(-2.4, -1.35, easeOutCubic(p));
        }

        if (props.bikeLampZoom && inspector) {
          camera.position.set(-0.22, 1.25, -0.78);
          camera.lookAt(-0.34, 1.18, -1.62);
        } else if (sc === 'killer_grin') {
          // Pulled back cleanly so FULL gaunt uncanny face (both hollow eyes + scowl/grin jaw) fills peephole!
          camera.position.set(0, 1.54, lerp(0.32, 0.14, easeOutCubic(p)));
          camera.lookAt(0, 1.54, -0.82);
        } else if (sc === 'two_cops_stool') {
          // Shifted slightly lower & wider so Inspector + Cardboard Twin + 4-legged Wooden Stool all sit inside upper peephole!
          camera.position.set(Math.sin(t * 1.4) * 0.025, 0.88, lerp(1.18, 1.02, easeOutCubic(p)));
          camera.lookAt(0.02, 0.62, -1.6);
        } else {
          // Framed cleanly so head, shoulders, "NEW YOU" badge & "4B" tape reel all sit inside peephole above captions!
          camera.position.set(Math.sin(t * 1.4) * 0.025, 1.24, lerp(0.45, 0.25, easeOutCubic(p)));
          camera.lookAt(0, 1.16, -1.6);
        }
      };
    }

    // =========================================================================
    // 3. LOWERING CEILING & SHRINKING ROOM (ceiling_drop)
    // =========================================================================
    if (sc === 'ceiling_drop') {
      const room = buildRoomShell(2.4, 2.5, 3.8, T.plasterWall, T.floorboards);
      rootGroup.add(room);

      // Wooden right doorframe with crisp 8 FT / 7 FT / 6 FT height marks!
      const rulerTex = render2DPropToTexture('heightRuler3d', 128, 512, (ctx, w, h) => {
        ctx.fillStyle = '#2d1e15';
        ctx.fillRect(0, 0, w, h);
        for (const [lbl, y, col] of [['8 FT', 120, '#e2e8f0'], ['7 FT', 240, '#f8fafc'], ['6 FT', 360, '#ef4444']]) {
          ctx.fillStyle = col;
          ctx.fillRect(0, y, 42, 6);
          ctx.font = '900 28px monospace';
          ctx.fillText(lbl, 46, y + 10);
        }
      });
      const jamb = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 2.5, 0.14),
        new THREE.MeshStandardMaterial({ map: props.heightMarks ? rulerTex : T.woodDoor, roughness: 0.78 })
      );
      jamb.position.set(0.82, 1.25, -1.65);
      rootGroup.add(jamb);

      // Swinging bare Edison bulb suspended from descending 3D ceiling!
      const bulbGroup = new THREE.Group();
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.45, 5), new THREE.MeshBasicMaterial({ color: 0x090d18 }));
      cord.position.y = -0.225;
      bulbGroup.add(cord);
      const glass = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
      glass.position.y = -0.48;
      bulbGroup.add(glass);
      const bulbLight = new THREE.PointLight(0xfde047, 3.2, 6.5);
      bulbLight.position.y = -0.50;
      bulbLight.castShadow = true;
      bulbGroup.add(bulbLight);
      rootGroup.add(bulbGroup);

      // Foreground viewer silhouette head right underneath the descending bulb!
      const viewerHead = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 10, 8),
        new THREE.MeshStandardMaterial({ color: 0x0b101b, roughness: 0.9 })
      );
      viewerHead.scale.set(0.92, 1.08, 0.95);
      viewerHead.position.set(-0.08, 1.05, -0.52);
      rootGroup.add(viewerHead);
      const viewerShoulders = new THREE.Mesh(
        new THREE.BoxGeometry(0.75, 0.52, 0.28),
        new THREE.MeshStandardMaterial({ color: 0x0a0e18, roughness: 0.95 })
      );
      viewerShoulders.position.set(-0.08, 0.62, -0.52);
      rootGroup.add(viewerShoulders);

      return (p, t) => {
        const flick = flickerVal(t, props.flickerLight);
        bulbLight.intensity = 3.2 * flick;
        const dropY = props.extremeCrush ? lerp(1.62, 1.32, easeOutCubic(p)) : lerp(2.12, 1.66, easeOutCubic(p));
        room.userData.ceil.position.y = dropY + 0.1;
        bulbGroup.position.set(0, dropY, -0.68);
        bulbGroup.rotation.z = Math.sin(t * 2.4) * 0.12;
        if (props.wallsSqueeze) {
          const sq = lerp(0, props.extremeCrush ? 0.62 : 0.36, easeOutCubic(p));
          room.userData.leftWall.position.x = -1.28 + sq;
          room.userData.rightWall.position.x = 1.28 - sq;
        }
        camera.position.set(Math.sin(t * 1.1) * 0.03, 1.18, 0.72);
        camera.lookAt(0.05, dropY - 0.38, -1.2);
      };
    }

    // =========================================================================
    // 4. DOOR CHAIN & DOOR BREACH CLIMAX (door_chain, door_breach)
    // =========================================================================
    if (sc === 'door_chain' || sc === 'door_breach') {
      scene.fog = new THREE.FogExp2(0x050810, 0.09);
      // OPEN back wall so the actual doorway aperture reveals the lit corridor & Inspector!
      const room = buildRoomShell(2.5, 2.5, 3.8, T.plasterWall, T.floorboards, true);
      rootGroup.add(room);

      const wallMat = new THREE.MeshStandardMaterial({ map: T.plasterWall, roughness: 0.9 });
      // Doorway framing walls (left panel, right panel, top lintel leaving open 1.18m x 2.18m door aperture at z=-1.85!)
      const leftJambWall = new THREE.Mesh(new THREE.BoxGeometry(0.72, 2.6, 0.14), wallMat);
      leftJambWall.position.set(-0.95, 1.3, -1.85);
      rootGroup.add(leftJambWall);
      const rightJambWall = new THREE.Mesh(new THREE.BoxGeometry(0.72, 2.6, 0.14), wallMat);
      rightJambWall.position.set(0.95, 1.3, -1.85);
      rootGroup.add(rightJambWall);
      const topLintel = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.45, 0.14), wallMat);
      topLintel.position.set(0, 2.38, -1.85);
      rootGroup.add(topLintel);

      // Bright illuminated exterior corridor visible RIGHT THROUGH the open doorway gap!
      const hallBg = new THREE.Mesh(
        new THREE.PlaneGeometry(3.4, 2.8),
        new THREE.MeshBasicMaterial({
          map: props.stripedWallpaper ? T.stripedWallpaper : T.corridorTile,
          color: props.blueStrobe ? 0x7dd3fc : 0xfef3c7
        })
      );
      hallBg.position.set(0, 1.3, -3.15);
      rootGroup.add(hallBg);

      // Hinged 3D Front Door swung INWARD into the flat against the taut brass chain!
      const doorPivot = new THREE.Group();
      doorPivot.position.set(0.59, 0, -1.82);
      const doorMesh = new THREE.Mesh(
        new THREE.BoxGeometry(1.18, 2.18, 0.08),
        new THREE.MeshStandardMaterial({ map: T.woodDoor, roughness: 0.72 })
      );
      doorMesh.position.set(-0.59, 1.09, 0);
      doorPivot.add(doorMesh);
      rootGroup.add(doorPivot);

      // Taut 3D interlocking brass chain links bridging left jamb to cracked door!
      const brassMat = new THREE.MeshStandardMaterial({ map: T.brassMetal, emissive: 0x422006, metalness: 0.7, roughness: 0.28 });
      const chainGroup = new THREE.Group();
      for (let i = 0; i < 8; i++) {
        const link = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.008, 6, 10), brassMat);
        link.position.set(-0.56 + i * 0.044, 1.66, -1.75 + i * 0.018);
        link.rotation.y = i % 2 === 0 ? 0 : Math.PI / 2;
        chainGroup.add(link);
      }
      rootGroup.add(chainGroup);

      // Blazing hallway light illuminating the open doorway, Inspector face, yellow sleeve & chain!
      const breachLight = new THREE.PointLight(0xfef08a, 4.8, 7.5);
      breachLight.position.set(-0.32, 1.55, -2.05);
      rootGroup.add(breachLight);
      const interiorFill = new THREE.PointLight(0xbae6fd, 2.4, 5.5);
      interiorFill.position.set(-0.15, 1.45, -1.15);
      rootGroup.add(interiorFill);

      // Inspector looming directly inside the cracked doorway gap + yellow sleeve gripping door edge!
      let inspector = null;
      if (sc === 'door_breach' && !props.blindingHall) {
        inspector = A.buildInspector3D({ accessory: 'none' });
        inspector.position.set(-0.36, -0.02, -2.18);
        inspector.rotation.y = 0.22;
        rootGroup.add(inspector);
      }

      return (p, t) => {
        const openAngle = sc === 'door_breach' ? lerp(0.32, 0.56, easeOutCubic(p)) : (props.openDoors ? 0.34 : 0.18);
        doorPivot.rotation.y = -openAngle;
        if (props.blueStrobe) {
          const blue = Math.sin(t * 22) > 0;
          breachLight.color.setHex(blue ? 0x38bdf8 : 0xef4444);
          interiorFill.color.setHex(blue ? 0x38bdf8 : 0xef4444);
        }
        chainGroup.position.y = Math.sin(t * 52) * 0.006;
        camera.position.set(-0.15, 1.44, lerp(-0.48, -0.78, easeOutCubic(p)));
        camera.lookAt(-0.36, 1.38, -2.18);
      };
    }

    // =========================================================================
    // 5. CORRIDOR, LIFT, STAIRWELL & MIRROR (Ep 2 + Ep 1/4/5 Hallway)
    // =========================================================================
    if (sc === 'hallway_dark' || sc === 'lift_arriving' || sc === 'lift_broken' || sc === 'stairwell_climb' || sc === 'stairwell_shadow' || sc === 'killer_behind') {
      if (sc === 'lift_broken' && props.liftPanel) {
        // 3D macro on brushed steel lift panel casting crimson button glow!
        const panelTex = render2DPropToTexture('liftPanel3d', 512, 640, (ctx, w, h) => {
          ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = '#020617'; ctx.fillRect(48, 36, w - 96, 108);
          ctx.fillStyle = '#ef4444'; ctx.font = '900 54px monospace'; ctx.textAlign = 'center';
          ctx.fillText('FLOOR: 4B', w / 2, 108);
          const rows = [['4B', 235, false], ['4B (SMALLER)', 375, false], ['4B (FOLDED)', 515, true]];
          for (const [lbl, y, red] of rows) {
            ctx.fillStyle = red ? '#450a0a' : '#0f172a';
            ctx.strokeStyle = red ? '#ef4444' : '#facc15'; ctx.lineWidth = 6;
            ctx.fillRect(48, y - 50, w - 96, 100); ctx.strokeRect(48, y - 50, w - 96, 100);
            ctx.fillStyle = red ? '#ef4444' : '#facc15';
            ctx.beginPath(); ctx.arc(100, y, 22, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#ffffff'; ctx.font = '900 34px Impact, sans-serif'; ctx.textAlign = 'left';
            ctx.fillText(lbl, 142, y + 12);
          }
        });
        const panel = new THREE.Mesh(
          new THREE.BoxGeometry(1.1, 1.38, 0.08),
          new THREE.MeshStandardMaterial({ map: panelTex, emissiveMap: panelTex, emissive: 0xffffff, emissiveIntensity: 0.45, roughness: 0.4 })
        );
        panel.position.set(0, 1.3, -1.65);
        rootGroup.add(panel);
        const redGlow = new THREE.PointLight(0xef4444, 2.5, 4.5);
        redGlow.position.set(0, 1.0, -0.9);
        rootGroup.add(redGlow);
        return (p, t) => {
          camera.position.set(Math.sin(t * 1.4) * 0.03, 1.30, lerp(-0.18, -0.38, easeOutCubic(p)));
          camera.lookAt(0, 1.30, -1.65);
        };
      }

      if (sc === 'lift_arriving' || sc === 'lift_broken') {
        const lobby = buildRoomShell(2.8, 2.6, 5.0, T.plasterWall, T.corridorTile);
        rootGroup.add(lobby);
        const steelMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.65, roughness: 0.35 });
        const leftDoor = new THREE.Mesh(new THREE.BoxGeometry(0.75, 2.2, 0.08), steelMat);
        const rightDoor = new THREE.Mesh(new THREE.BoxGeometry(0.75, 2.2, 0.08), steelMat);
        leftDoor.position.set(-0.38, 1.1, -1.65);
        rightDoor.position.set(0.38, 1.1, -1.65);
        rootGroup.add(leftDoor, rightDoor);

        // Glowing crimson FLOOR 4B indicator above steel elevator doorway!
        const indTex = render2DPropToTexture('liftInd3d', 256, 64, (ctx, w, h) => {
          ctx.fillStyle = '#090d18'; ctx.fillRect(0, 0, w, h);
          ctx.strokeStyle = '#475569'; ctx.lineWidth = 6; ctx.strokeRect(3, 3, w - 6, h - 6);
          ctx.fillStyle = '#ef4444'; ctx.font = '900 34px monospace'; ctx.textAlign = 'center';
          ctx.fillText('▼ FLOOR 4B', w / 2, 44);
        });
        const indSign = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.16), new THREE.MeshBasicMaterial({ map: indTex }));
        indSign.position.set(0, 2.28, -1.60);
        rootGroup.add(indSign);

        const cabLight = new THREE.PointLight(0xfef08a, 3.2, 5.5);
        cabLight.position.set(0, 2.15, -2.25);
        cabLight.castShadow = true;
        rootGroup.add(cabLight);
        const sofa = A.buildSofa3D(0.52);
        sofa.position.set(0, 0, -2.35);
        rootGroup.add(sofa);
        const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.042, 0.10, 8), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2 }));
        mug.position.set(0.41, 0.41, -2.28);
        rootGroup.add(mug);

        return (p, t) => {
          // Keep brushed steel elevator doors clearly framing both sides of the opening!
          const open = sc === 'lift_broken' ? 0.44 : lerp(0.05, 0.44, easeOutCubic(p));
          leftDoor.position.x = -0.38 - open;
          rightDoor.position.x = 0.38 + open;
          cabLight.intensity = 3.2 * flickerVal(t, true);
          camera.position.set(Math.sin(t * 1.5) * 0.03, 1.15, lerp(0.85, 0.45, easeOutCubic(p)));
          camera.lookAt(0, 0.92, -2.35);
        };
      }

      if (sc === 'stairwell_climb' || sc === 'stairwell_shadow') {
        scene.fog = new THREE.FogExp2(0x060911, 0.08);
        const shaft = buildRoomShell(2.6, 4.4, 8.0, T.concreteWall, T.concreteWall);
        shaft.position.set(0, -1.2, -2.6);
        rootGroup.add(shaft);

        const stepMat = new THREE.MeshStandardMaterial({ map: T.concreteWall, color: 0x3b4454, roughness: 0.92 });
        const edgeMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0x713f12, roughness: 0.5 });
        for (let i = 0; i < 12; i++) {
          const step = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.24, 0.48), stepMat);
          step.position.set(0, 2.2 - i * 0.28, -5.2 + i * 0.44);
          step.receiveShadow = true;
          rootGroup.add(step);
          const nosing = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.035, 0.05), edgeMat);
          nosing.position.set(0, 2.32 - i * 0.28, -4.96 + i * 0.44);
          rootGroup.add(nosing);
        }

        const lamp = new THREE.PointLight(0xfef08a, 3.6, 8.5);
        lamp.position.set(0.3, 2.65, -2.2);
        lamp.castShadow = true;
        rootGroup.add(lamp);

        let crawler = null;
        if (sc === 'stairwell_shadow') {
          // Clear articulated 3D backwards crab-crawl on steps with arched yellow body, limbs, clipboard & white mug!
          crawler = new THREE.Group();
          const coatM = new THREE.MeshStandardMaterial({ color: 0xca8a04, roughness: 0.55 });
          const darkM = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85 });
          const skinM = new THREE.MeshStandardMaterial({ color: 0x8b959e, roughness: 0.65 });
          // Horizontal arched yellow trenchcoat torso
          const body = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.22, 0.68), coatM);
          body.position.set(0, 0.32, 0);
          body.castShadow = true;
          crawler.add(body);
          // Four splayed limbs planted downward on concrete steps!
          for (const [lx, lz, mat] of [[-0.32, 0.28, coatM], [0.32, 0.28, coatM], [-0.30, -0.28, darkM], [0.30, -0.28, darkM]]) {
            const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.52, 7), mat);
            limb.position.set(lx, 0.14, lz);
            limb.rotation.z = lx < 0 ? 0.28 : -0.28;
            crawler.add(limb);
          }
          // Sculpted upside-down horror skull hanging forward staring straight at camera!
          const skull = new THREE.Mesh(
            new THREE.SphereGeometry(0.18, 12, 10),
            new THREE.MeshStandardMaterial({ map: global.__HORROR_STALKER_LOOK__ === 'uncanny' ? T.faceUnhumanGrin : T.faceGrin, roughness: 0.6 })
          );
          skull.scale.set(0.88, 1.15, 0.94);
          skull.rotation.y = -Math.PI / 2;
          skull.rotation.z = Math.PI;
          skull.position.set(0, 0.24, 0.44);
          crawler.add(skull);
          // Wooden clipboard + bright white mug balanced IMPOSSIBLY LEVEL right on top of his stomach!
          const board = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.03, 0.44), new THREE.MeshStandardMaterial({ color: 0x78350f }));
          board.position.set(0, 0.45, 0.02);
          crawler.add(board);
          const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.058, 0.14, 10), new THREE.MeshStandardMaterial({ color: 0xf8fafc, emissive: 0x334155, roughness: 0.2 }));
          mug.position.set(0, 0.54, 0.02);
          crawler.add(mug);
          crawler.position.set(0, 1.32, -2.55);
          rootGroup.add(crawler);
        }

        return (p, t) => {
          lamp.intensity = 3.6 * flickerVal(t, true);
          const pinch = (props.funnelPinch || 0.25) * 0.52;
          shaft.userData.leftWall.position.x = -1.38 + pinch;
          shaft.userData.rightWall.position.x = 1.38 - pinch;
          if (crawler) {
            crawler.position.z = lerp(-3.15, -1.75, easeOutCubic(p));
            crawler.position.y = lerp(1.58, 0.92, easeOutCubic(p)) + Math.abs(Math.sin(t * 12)) * 0.05;
          }
          camera.position.set(Math.sin(t * 4) * 0.03, 0.92, 0.35);
          camera.lookAt(0, sc === 'stairwell_shadow' ? 1.28 : 0.45, -2.9);
        };
      }

      // Default 3D Hallway / Corridor / Landline / Mirror
      const corr = buildRoomShell(2.2, 2.4, 9.0, T.plasterWall, T.floorboards);
      corr.position.z = -3.4;
      rootGroup.add(corr);

      const endDoor = new THREE.Mesh(new THREE.BoxGeometry(1.12, 2.1, 0.1), new THREE.MeshStandardMaterial({ map: T.woodDoor, roughness: 0.72 }));
      endDoor.position.set(0, 1.05, -3.8);
      rootGroup.add(endDoor);

      const corrLight = new THREE.PointLight(0xfef08a, 2.6, 8.5);
      corrLight.position.set(0, 2.2, -2.4);
      corrLight.castShadow = true;
      rootGroup.add(corrLight);

      if (props.allDoors4B) {
        const plaqueTex = render2DPropToTexture('plaque4b', 128, 64, (ctx, w, h) => {
          ctx.fillStyle = '#ca8a04'; ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = '#090d18'; ctx.font = '900 42px monospace'; ctx.textAlign = 'center';
          ctx.fillText('4B', w / 2, 46);
        });
        for (let z = -1.2; z >= -3.6; z -= 1.2) {
          for (const sx of [-1.06, 1.06]) {
            const sd = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.05, 0.85), new THREE.MeshStandardMaterial({ map: T.woodDoor }));
            sd.position.set(sx, 1.02, z);
            rootGroup.add(sd);
            const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.11), new THREE.MeshBasicMaterial({ map: plaqueTex }));
            pl.position.set(sx > 0 ? sx - 0.04 : sx + 0.04, 1.55, z);
            pl.rotation.y = sx > 0 ? -Math.PI / 2 : Math.PI / 2;
            rootGroup.add(pl);
          }
        }
      }

      if (props.landlineDial) {
        const phoneTex = render2DPropToTexture(`landline3d_${props.lineOpen ? 1 : 0}`, 320, 420, (ctx, w, h) => {
          ctx.fillStyle = '#151e30'; ctx.fillRect(0, 0, w, h);
          global.HorrorProps.drawVintageLandline(ctx, w / 2, h / 2 + 12, 0.88, !!props.lineOpen, 0);
        });
        const phoneBox = new THREE.Mesh(
          new THREE.BoxGeometry(0.72, 0.95, 0.14),
          new THREE.MeshStandardMaterial({ map: phoneTex, roughness: 0.55 })
        );
        phoneBox.position.set(0, 1.22, -1.65);
        rootGroup.add(phoneBox);
        return (p, t) => {
          camera.position.set(Math.sin(t * 1.4) * 0.03, 1.22, lerp(-0.35, -0.58, easeOutCubic(p)));
          camera.lookAt(0, 1.22, -1.65);
        };
      }

      if (sc === 'killer_behind') {
        const inspector = A.buildInspector3D({ accessory: 'none' });
        inspector.position.set(0, 0, -2.5);
        rootGroup.add(inspector);
        return (p, t) => {
          if (inspector.userData.rightArm) {
            inspector.userData.rightArm.rotation.z = 2.4 + Math.sin(t * 10) * 0.35;
          }
          camera.position.set(0, 1.44, lerp(-0.55, -0.95, easeOutCubic(p)));
          camera.lookAt(0, 1.38, -2.5);
        };
      }

      return (p, t, ceilPx) => {
        corrLight.intensity = 2.6 * flickerVal(t, props.flickerLight);
        corr.userData.ceil.position.y = Math.max(1.48, 2.4 - (ceilPx || 0) * 0.003);
        camera.position.set(Math.sin(t * 1.5) * 0.04, 1.28, lerp(0.55, -0.25, easeOutCubic(p)));
        camera.lookAt(0, 1.15, -3.8);
      };
    }

    // =========================================================================
    // 6. BOX PEEPHOLE INSIDE (Ep 6 Climax & Ep 7 Finale!)
    // =========================================================================
    if (sc === 'box_peephole_inside') {
      scene.fog = new THREE.FogExp2(0x100a06, 0.12);
      const box = buildRoomShell(1.15, 2.0, 2.2, T.plywood, T.plywood);
      rootGroup.add(box);

      const brassMat = new THREE.MeshStandardMaterial({ map: T.brassMetal, metalness: 0.72, roughness: 0.32 });
      const peepRing = new THREE.Mesh(new THREE.TorusGeometry(0.10, 0.026, 8, 16), brassMat);
      peepRing.position.set(0, 1.36, -1.07);
      rootGroup.add(peepRing);
      const peepGlow = new THREE.Mesh(new THREE.CircleGeometry(0.082, 12), new THREE.MeshBasicMaterial({ color: 0xfef9c3 }));
      peepGlow.position.set(0, 1.36, -1.08);
      rootGroup.add(peepGlow);

      const slotMesh = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.078, 0.03), brassMat);
      slotMesh.position.set(0, 1.00, -1.07);
      rootGroup.add(slotMesh);
      const slotGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.03), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
      slotGlow.position.set(0, 1.00, -1.05);
      rootGroup.add(slotGlow);

      // Warm interior amber fill so raw wood-grain plywood crate walls clearly enclose the camera!
      const crateFill = new THREE.PointLight(0xf59e0b, props.pitchDark ? 0.45 : 2.6, 4.2);
      crateFill.position.set(0, 1.25, -0.35);
      rootGroup.add(crateFill);
      const pinholeLight = new THREE.PointLight(0xfef08a, props.pitchDark ? 0.35 : 3.2, 4.0);
      pinholeLight.position.set(0, 1.36, -0.92);
      rootGroup.add(pinholeLight);

      // Detailed multi-part 3D draped yellow raincoat hanging on wooden peg inside left crate wall!
      if (props.yellowCoatPeg || props.lanyardReveal) {
        const coatTex = render2DPropToTexture('hangingCoat3d', 256, 512, (ctx, w, h) => {
          ctx.clearRect(0, 0, w, h);
          global.HorrorProps.drawHangingRaincoat(ctx, w / 2, 48, 1.0, 0);
        });
        const coatMesh = new THREE.Mesh(
          new THREE.PlaneGeometry(0.46, 0.92),
          new THREE.MeshStandardMaterial({ map: coatTex, transparent: true, alphaTest: 0.1, side: THREE.DoubleSide, roughness: 0.55 })
        );
        if (props.lanyardReveal) {
          coatMesh.position.set(0, 1.05, -0.88);
        } else {
          coatMesh.position.set(-0.34, 1.08, -0.68);
          coatMesh.rotation.y = 0.65;
        }
        rootGroup.add(coatMesh);
      }

      if (props.lanyardReveal) {
        const badge = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.29), new THREE.MeshBasicMaterial({ map: T.badgeNewYou }));
        badge.position.set(0, 1.20, -0.72);
        rootGroup.add(badge);
      }

      if (props.tapeEngraved) {
        const engTex = render2DPropToTexture('tapeEngraved3d', 384, 384, (ctx, w, h) => {
          ctx.fillStyle = '#ca8a04'; ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = '#090d18'; ctx.fillRect(36, 56, w - 72, h - 112);
          ctx.fillStyle = '#facc15'; ctx.font = '900 40px Impact, sans-serif'; ctx.textAlign = 'center';
          ctx.fillText('MEASURE THEM', w / 2, 175);
          ctx.fillStyle = '#ef4444'; ctx.fillText('TO BREATHE.', w / 2, 232);
        });
        const reel = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.12), new THREE.MeshStandardMaterial({ map: engTex, roughness: 0.35, metalness: 0.4 }));
        reel.position.set(0, 1.18, -0.74);
        rootGroup.add(reel);
      }

      const bolt = props.boltLockedFlash
        ? new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.55, 8), new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.3 }))
        : null;
      if (bolt) {
        bolt.rotation.z = Math.PI / 2;
        bolt.position.set(-0.22, 1.12, -0.98);
        rootGroup.add(bolt);
      }

      return (p, t) => {
        const pinch = (props.boxPinch || 0.25) * 0.16;
        box.userData.leftWall.position.x = -0.64 + pinch;
        box.userData.rightWall.position.x = 0.64 - pinch;
        if (bolt) bolt.position.x = lerp(-0.25, 0.05, easeOutCubic(p));
        camera.position.set(Math.sin(t * 2.2) * 0.015, 1.24, lerp(0.28, 0.10, easeOutCubic(p)));
        camera.lookAt(0, props.lanyardReveal || props.tapeEngraved ? 1.18 : 1.22, -1.08);
      };
    }

    // =========================================================================
    // 7. WINDOW CONCRETE WALL (Ep 5 — Real Recessed Window Aperture + Concrete + Post-it!)
    // =========================================================================
    if (sc === 'window_concrete_wall') {
      scene.fog = new THREE.FogExp2(0x070b14, 0.09);
      // Open back wall so we build a REAL recessed window aperture looking onto the concrete slab!
      const room = buildRoomShell(2.6, 2.5, 3.6, T.plasterWall, T.floorboards, true);
      rootGroup.add(room);

      const wallMat = new THREE.MeshStandardMaterial({ map: T.plasterWall, roughness: 0.9 });
      // Bedroom back wall around window opening (1.28m wide x 1.32m tall centered at y=1.32)
      const wLeft = new THREE.Mesh(new THREE.BoxGeometry(0.75, 2.6, 0.16), wallMat);
      wLeft.position.set(-1.0, 1.3, -1.80); rootGroup.add(wLeft);
      const wRight = new THREE.Mesh(new THREE.BoxGeometry(0.75, 2.6, 0.16), wallMat);
      wRight.position.set(1.0, 1.3, -1.80); rootGroup.add(wRight);
      const wTop = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.6, 0.16), wallMat);
      wTop.position.set(0, 2.28, -1.80); rootGroup.add(wTop);
      const wBot = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.72, 0.16), wallMat);
      wBot.position.set(0, 0.36, -1.80); rootGroup.add(wBot);
      // White painted interior windowsill
      const sill = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.06, 0.24), new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.5 }));
      sill.position.set(0, 0.72, -1.75); rootGroup.add(sill);

      // Pulled-back dark 3D pleated curtains flanking window!
      const curtMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.9 });
      for (const cx of [-0.72, 0.72]) {
        const cMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 1.55, 8), curtMat);
        cMesh.position.set(cx, 1.35, -1.66);
        rootGroup.add(cMesh);
      }

      // Solid poured 3D concrete wall sitting just inches OUTSIDE the recessed window!
      const wall = new THREE.Mesh(
        new THREE.BoxGeometry(2.6, 2.4, 0.2),
        new THREE.MeshStandardMaterial({ map: T.concreteWall, roughness: 0.92 })
      );
      wall.position.set(0, 1.32, -2.35);
      wall.receiveShadow = true;
      rootGroup.add(wall);

      // White PVC window frame & thin cross-mullions
      const pvcMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4 });
      for (const [bx, by, bw, bh] of [[0, 1.35, 0.045, 1.28], [0, 1.35, 1.24, 0.045], [-0.62, 1.35, 0.07, 1.32], [0.62, 1.35, 0.07, 1.32], [0, 1.98, 1.30, 0.07], [0, 0.74, 1.30, 0.07]]) {
        const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.08), pvcMat);
        m.position.set(bx, by, -1.82);
        rootGroup.add(m);
      }

      // Bright glowing yellow sticky note taped in upper-left glass pane (completely clear of horizontal muntin bar!)
      const noteTex = render2DPropToTexture('postit3d', 256, 256, (ctx, w, h) => {
        ctx.fillStyle = '#facc15'; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(76, 0, 104, 26);
        ctx.fillStyle = '#0f172a'; ctx.font = '900 42px Impact, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('DO NOT TAP', w / 2, 118);
        ctx.fillText('THE GLASS.', w / 2, 170);
      });
      const note = new THREE.Mesh(
        new THREE.PlaneGeometry(0.46, 0.46),
        new THREE.MeshStandardMaterial({ map: noteTex, emissiveMap: noteTex, emissive: 0xffffff, emissiveIntensity: 0.35, roughness: 0.5 })
      );
      note.position.set(0.28, 1.66, -2.23);
      note.rotation.z = -0.05;
      rootGroup.add(note);

      const spot = new THREE.PointLight(0xe0f2fe, 3.8, 6.0);
      spot.position.set(0, 1.65, -1.1);
      rootGroup.add(spot);

      return (p, t) => {
        camera.position.set(Math.sin(t * 1.4) * 0.03, 1.34, lerp(0.55, 0.05, easeOutCubic(p)));
        camera.lookAt(0, 1.34, -2.23);
      };
    }

    // =========================================================================
    // 8. ALL OTHER DIEGETIC 3D ROOM + HIGH-CRAFT STAGE SCENES
    // (3D phone casting real glow, 3D downsizing card on floor, 3D sofa/sink/doors/smoke alarm!)
    // =========================================================================
    const room = buildRoomShell(2.6, 2.5, 4.0, T.plasterWall, T.floorboards);
    rootGroup.add(room);

    // Render our crisp illustrated 2D prop artwork directly onto an illuminated 3D diegetic display/stage mesh inside the 3D room!
    // This combines genuine 3D handheld camera sway, volumetric fog, and dynamic glow with 100% crisp object recognizability!
    const isPhone = sc === 'phone_ui' || sc === 'phone_alarm' || sc === 'mirror_lag';
    const propCanvas = document.createElement('canvas');
    propCanvas.width = 540;
    propCanvas.height = 960;
    const propCtx = propCanvas.getContext('2d');
    const dynTex = new THREE.CanvasTexture(propCanvas);
    dynTex.magFilter = THREE.NearestFilter;

    const planeMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(isPhone ? 1.15 : 1.85, isPhone ? 2.05 : 3.25),
      new THREE.MeshStandardMaterial({
        map: dynTex,
        emissiveMap: dynTex,
        emissive: 0xffffff,
        emissiveIntensity: isPhone ? 0.72 : 0.45,
        roughness: isPhone ? 0.25 : 0.75
      })
    );
    planeMesh.position.set(0, 1.25, isPhone ? -1.42 : -1.78);
    rootGroup.add(planeMesh);

    const moodColor = isPhone && beat.sceneProps?.phone?.mode === 'dispatch' ? 0x38bdf8 : (sc === 'letterbox_hand' ? 0xfacc15 : 0xef4444);
    const moodLight = new THREE.PointLight(moodColor, 2.6, 5.5);
    moodLight.position.set(0, 1.35, -0.8);
    rootGroup.add(moodLight);

    return (p, t, ceilPx) => {
      // Update live diegetic CanvasTexture cleanly at 540x960
      propCtx.save();
      propCtx.scale(0.5, 0.5);
      global.HorrorScenes.drawScene(propCtx, beat, clip, p, t);
      propCtx.restore();
      dynTex.needsUpdate = true;

      room.userData.ceil.position.y = Math.max(1.5, 2.5 - (ceilPx || 0) * 0.003);
      if (isPhone) {
        planeMesh.rotation.y = Math.sin(t * 1.3) * 0.08;
        planeMesh.rotation.x = Math.cos(t * 1.1) * 0.04;
      }
      camera.position.set(Math.sin(t * 1.4) * 0.035, 1.25 + Math.cos(t * 1.1) * 0.02, lerp(0.45, 0.24, easeOutCubic(p)));
      camera.lookAt(0, 1.25, -1.78);
    };
  }

  // ---- 8-BIT DITHERPUNK / PS1-VHS RETRO COMPOSITE PASS ONTO 1080x1920 2D STAGE ----
  function render3DFrame(targetCtx, beat, clip, beatProgress, globalTime, ceilOffsetPx, opts) {
    if (!ensureRenderer()) return false;

    const storyTag = clip.storyId || clip.hudUnitLabel || 's1';
    const key = `${storyTag}_${clip.episodeNumber}_${clip.clipIndex}_${beat.id}`;
    if (activeBeatKey !== key) {
      updateBeatFn = buildSceneForBeat(beat, clip);
      activeBeatKey = key;
    }

    const fx = (updateBeatFn ? updateBeatFn(beatProgress, globalTime, ceilOffsetPx) : null) || {};
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);

    const isDither8 = !!(opts && opts.dither8);
    const frameBucket = Math.floor(globalTime * 30);
    const isSubliminalGlitch = !!fx.subliminalGlitch || (isDither8 && (beat.sfx === 'sting' || beat.sfx === 'riser')
      && (frameBucket % 47 === 11 || frameBucket % 47 === 12));

    // 1. Crisp integer nearest-neighbor upscale (270x480 8-bit dithered OR 360x640 PSX -> 1080x1920)
    targetCtx.save();
    targetCtx.imageSmoothingEnabled = false;
    if (isDither8) {
      const dithered = renderDitherpunk8Bit(webglCanvas, isSubliminalGlitch, frameBucket, !!fx.irNightVision);
      targetCtx.drawImage(dithered, 0, 0, W, H);
    } else {
      targetCtx.drawImage(webglCanvas, 0, 0, W, H);
      if (fx.irNightVision) {
        targetCtx.fillStyle = 'rgba(34,197,94,0.18)';
        targetCtx.fillRect(0, 0, W, H);
      }
    }
    targetCtx.imageSmoothingEnabled = true;

    // 1b. Action-triggered flash & IR CCTV overlay
    if (fx.flashAlpha > 0.01) {
      targetCtx.fillStyle = `rgba(255,255,255,${Math.min(0.9, fx.flashAlpha)})`;
      targetCtx.fillRect(0, 0, W, H);
    }
    if (fx.irNightVision) {
      targetCtx.save();
      targetCtx.strokeStyle = 'rgba(74,222,128,0.45)';
      targetCtx.lineWidth = 4;
      targetCtx.strokeRect(36, 260, W - 72, H - 520);
      targetCtx.fillStyle = 'rgba(74,222,128,0.82)';
      targetCtx.font = '900 22px monospace';
      targetCtx.fillText('IR NIGHT VISION · CAM-02', 58, 422);
      targetCtx.restore();
    }

    // 2. Peephole circular brass barrel lens overlay for peephole camera scenes!
    const sc = beat.scene || '';
    if (sc === 'peephole_pov' || sc === 'killer_peephole' || sc === 'killer_grin' || sc === 'two_cops_stool') {
      const cx = 540, cy = sc === 'killer_grin' ? 910 : 805;
      const R = sc === 'killer_grin' ? 475 : 410;
      targetCtx.save();
      targetCtx.fillStyle = '#05070e';
      targetCtx.beginPath();
      targetCtx.rect(0, 0, W, H);
      targetCtx.arc(cx, cy, R, 0, Math.PI * 2, true);
      targetCtx.fill('evenodd');

      // Curved glass edge vignette + gleaming brass barrel ring
      const lensVig = targetCtx.createRadialGradient(cx, cy, R * 0.56, cx, cy, R);
      lensVig.addColorStop(0, 'rgba(0,0,0,0)');
      lensVig.addColorStop(1, 'rgba(2,4,10,0.85)');
      targetCtx.fillStyle = lensVig;
      targetCtx.beginPath(); targetCtx.arc(cx, cy, R, 0, Math.PI * 2); targetCtx.fill();

      targetCtx.strokeStyle = global.HorrorProps.fillBrassMetal(targetCtx, cx - R, cy - R, R * 2, R * 2);
      targetCtx.lineWidth = 30;
      targetCtx.beginPath(); targetCtx.arc(cx, cy, R + 14, 0, Math.PI * 2); targetCtx.stroke();

      // Breathing condensation fog on killer_grin
      if (beat.sceneProps?.condensation) {
        const fogA = clamp(0.22 + 0.24 * Math.sin(beatProgress * Math.PI * 2.2) + beatProgress * 0.16, 0, 0.54);
        const fog = targetCtx.createRadialGradient(cx, cy + 110, 20, cx, cy + 110, 180 + beatProgress * 160);
        fog.addColorStop(0, `rgba(226,232,240,${fogA})`);
        fog.addColorStop(1, 'rgba(148,163,184,0)');
        targetCtx.fillStyle = fog;
        targetCtx.beginPath(); targetCtx.arc(cx, cy, R, 0, Math.PI * 2); targetCtx.fill();
      }
      targetCtx.restore();
    }

    // 3. Subtle PSX/VHS Analog Scanlines + VHS tracking tear on high shake OR vhs_tracking_rip action!
    if (!(opts && opts.disableScanlines)) {
      targetCtx.fillStyle = 'rgba(0,0,0,0.16)';
      for (let y = 0; y < H; y += 6) targetCtx.fillRect(0, y, W, 2);

      // VHS tracking bar flash on heavy impact shake or explicit trackingRip action
      if (fx.trackingRip || ((beat.shake || 0) >= 11 && beatProgress < 0.35)) {
        const barY = ((globalTime * 1150) % (H - 180)) + 90;
        targetCtx.fillStyle = 'rgba(255,255,255,0.18)';
        targetCtx.fillRect(0, barY, W, 22);
        targetCtx.fillStyle = 'rgba(56,189,248,0.18)';
        targetCtx.fillRect(0, barY + 22, W, 8);
      }
    }

    targetCtx.restore();
    return true;
  }

  function resetCache() {
    activeBeatKey = null;
  }

  global.HorrorThreeEngine = {
    render3DFrame,
    resetCache,
    getQAState: () => (scene && scene.userData ? scene.userData.qaState : null),
    isAvailable: () => typeof THREE !== 'undefined' && !webglFailed
  };
})(window);
