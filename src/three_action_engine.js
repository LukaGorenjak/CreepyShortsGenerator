// ============================================================================
// HORROR SHORTS STUDIO — Schema v3.0 Story-Agnostic Kinetic Action 3D Engine
// Composable 3D environments + multi-event timed actions[] + dynamic cameraMoves
// + mid-beat 3D macro cutaways (works with 8-Bit Ditherpunk 3D & 3D PSX/VHS)
// ============================================================================
(function (global) {
  'use strict';

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function lerp(a, b, p) { return a + (b - a) * p; }
  function easeOutCubic(p) { const c = clamp(p, 0, 1); return 1 - Math.pow(1 - c, 3); }
  function easeInOutQuad(p) { const c = clamp(p, 0, 1); return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2; }
  function windowProg(p, at, dur) {
    const d = Math.max(0.02, dur || 0.25);
    return clamp((p - (at || 0)) / d, 0, 1);
  }
  function detNoise(seed) {
    const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
    return (x - Math.floor(x)) * 2 - 1;
  }

  // ---- LIGHTING PRESETS ----
  const LIGHTING_PRESETS = {
    bus_cabin_amber:    { bg: 0x050810, fog: 0x060912, fogDensity: 0.085, ambColor: 0x2a3444, ambInt: 0.62, tubeColor: 0xfde047, tubeInt: 2.35, accentColor: 0xef4444 },
    sodium_hall:        { bg: 0x090704, fog: 0x0b0805, fogDensity: 0.11,  ambColor: 0x3b2f1d, ambInt: 0.55, tubeColor: 0xf59e0b, tubeInt: 2.6,  accentColor: 0xfacc15 },
    fluorescent_flicker:{ bg: 0x050a0c, fog: 0x070e10, fogDensity: 0.095, ambColor: 0x263d3f, ambInt: 0.60, tubeColor: 0x99f6e4, tubeInt: 2.5,  accentColor: 0x38bdf8 },
    emergency_red:      { bg: 0x0d0304, fog: 0x120406, fogDensity: 0.11,  ambColor: 0x451218, ambInt: 0.55, tubeColor: 0xef4444, tubeInt: 2.9,  accentColor: 0xf87171 },
    moonlit_fog:        { bg: 0x040710, fog: 0x080f1d, fogDensity: 0.075, ambColor: 0x283852, ambInt: 0.62, tubeColor: 0xbae6fd, tubeInt: 2.8,  accentColor: 0x38bdf8 },
    ir_nightvision:     { bg: 0x020804, fog: 0x030c05, fogDensity: 0.09,  ambColor: 0x386641, ambInt: 0.85, tubeColor: 0xb7f7c4, tubeInt: 2.4,  accentColor: 0x4ade80, ir: true },
    pitch_flashlight:   { bg: 0x020306, fog: 0x020306, fogDensity: 0.14,  ambColor: 0x0d121d, ambInt: 0.24, tubeColor: 0xfef9c3, tubeInt: 0.45, accentColor: 0xfacc15, flashlight: true }
  };

  // ---- ENVIRONMENT BUILDERS ----
  function buildVehicleCabin(rootGroup, env, lightCfg, T, A) {
    const g = new THREE.Group();
    const w = 2.6, h = 2.45, len = 15.0;
    const cabinLights = [];
    const scrollers = [];
    const straps = [];

    // Ribbed transit rubber floor
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(w, len),
      new THREE.MeshStandardMaterial({ map: T.busFloorRubber, roughness: 0.82 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, -5.2);
    floor.receiveShadow = true;
    g.add(floor);

    // Dark industrial metal bus ceiling
    const ceil = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.2, 0.16, len),
      new THREE.MeshStandardMaterial({ map: T.metalPanel, color: 0x1b222d, roughness: 0.9 })
    );
    ceil.position.set(0, h + 0.08, -5.2);
    g.add(ceil);

    // Lower side panels + dark metal window mullions + rain-streaked glass panes!
    const panelMat = new THREE.MeshStandardMaterial({ map: T.metalPanel, roughness: 0.78 });
    const mullionMat = new THREE.MeshStandardMaterial({ color: 0x0e131c, roughness: 0.7 });
    const glassMat = new THREE.MeshStandardMaterial({
      map: T.rainGlass,
      transparent: true,
      opacity: 0.68,
      roughness: 0.22,
      metalness: 0.2,
      side: THREE.DoubleSide
    });

    for (const side of [-1, 1]) {
      const lower = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.94, len), panelMat);
      lower.position.set(side * (w / 2), 0.47, -5.2);
      g.add(lower);

      const header = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.40, len), panelMat);
      header.position.set(side * (w / 2), h - 0.20, -5.2);
      g.add(header);

      const winPane = new THREE.Mesh(new THREE.PlaneGeometry(len, 1.15), glassMat);
      winPane.position.set(side * (w / 2 - 0.02), 1.50, -5.2);
      winPane.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
      g.add(winPane);

      // Vertical window pillars every 2.0m
      for (let z = 1.5; z >= -12.0; z -= 2.0) {
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.10, 1.24, 0.11), mullionMat);
        pillar.position.set(side * (w / 2 - 0.03), 1.50, z);
        g.add(pillar);
      }
    }

    // Back bulkhead wall + rear dark window
    const backLower = new THREE.Mesh(new THREE.BoxGeometry(w, 1.05, 0.14), panelMat);
    backLower.position.set(0, 0.52, -12.6);
    g.add(backLower);
    const backWin = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.3, 1.1), glassMat);
    backWin.position.set(0, 1.6, -12.55);
    g.add(backWin);

    // Front bulkhead (behind camera when facing back, or in front when looking at driver!)
    const frontWall = new THREE.Mesh(new THREE.BoxGeometry(w, 0.95, 0.14), panelMat);
    frontWall.position.set(0, 0.48, 2.2);
    g.add(frontWall);

    // 6 Rows of 3D Transit Seats (left & right flanking central aisle!)
    const seatMat = new THREE.MeshStandardMaterial({ map: T.busSeatFabric, roughness: 0.9 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.72, roughness: 0.28 });
    const yellowPoleMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.42, metalness: 0.22 });

    const seatRowZ = [-1.4, -3.2, -5.0, -6.8, -8.6, -10.4];
    const qaObstacles = [];
    const qaSeats = [];
    for (let r = 0; r < seatRowZ.length; r++) {
      const rz = seatRowZ[r];
      for (const side of [-1, 1]) {
        const sx = side * 0.78;
        const sideLbl = side < 0 ? 'Left' : 'Right';
        const seatLabel = `Bus Seat Row ${r + 1} (${sideLbl})`;
        const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.13, 0.56), seatMat);
        cushion.position.set(sx, 0.48, rz);
        cushion.castShadow = true;
        cushion.receiveShadow = true;
        cushion.userData = { qaRole: 'obstacle', qaKind: 'seat', qaLabel: seatLabel, seatRow: r, seatSide: side };
        g.add(cushion);

        const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.72, 0.12), seatMat);
        backrest.position.set(sx, 0.86, rz - 0.24);
        backrest.castShadow = true;
        backrest.userData = { qaRole: 'obstacle', qaKind: 'seat_back', qaLabel: seatLabel, seatRow: r, seatSide: side };
        g.add(backrest);

        qaObstacles.push({ mesh: cushion, kind: 'seat', label: seatLabel, seatRow: r, seatSide: side, x: sx, z: rz });
        qaObstacles.push({ mesh: backrest, kind: 'seat_back', label: seatLabel, seatRow: r, seatSide: side, x: sx, z: rz - 0.24 });
        qaSeats.push({ row: r, side, x: sx, z: rz, label: seatLabel });

        // Chrome grab handle across top of seatback
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.82, 6), chromeMat);
        bar.rotation.z = Math.PI / 2;
        bar.position.set(sx, 1.24, rz - 0.24);
        g.add(bar);

        // Seat pedestal leg
        const ped = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.46, 0.12), mullionMat);
        ped.position.set(sx, 0.23, rz);
        g.add(ped);
      }

      // Alternating yellow vertical stanchion poles along aisle!
      if (r % 2 === 0) {
        for (const side of [-1, 1]) {
          const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, h, 7), yellowPoleMat);
          pole.position.set(side * 0.42, h / 2, rz + 0.28);
          pole.userData = { qaRole: 'obstacle', qaKind: 'pole', qaLabel: `Stanchion Pole Row ${r + 1}` };
          g.add(pole);
          qaObstacles.push({ mesh: pole, kind: 'pole', label: `Stanchion Pole Row ${r + 1}`, x: side * 0.42, z: rz + 0.28 });
        }
      }
    }

    // Overhead grab rails + swinging vinyl bus hand straps!
    for (const side of [-1, 1]) {
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, len - 2, 6), chromeMat);
      rail.rotation.x = Math.PI / 2;
      rail.position.set(side * 0.36, 2.08, -5.2);
      g.add(rail);

      for (let z = -1.1; z >= -9.5; z -= 1.8) {
        const strapPivot = new THREE.Group();
        strapPivot.position.set(side * 0.36, 2.08, z);
        const cord = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.22, 0.01), mullionMat);
        cord.position.y = -0.11;
        strapPivot.add(cord);
        const loop = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.012, 6, 10), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.6 }));
        loop.position.y = -0.25;
        strapPivot.add(loop);
        g.add(strapPivot);
        straps.push(strapPivot);
      }
    }

    // Illuminated Red STOP button mounted on foreground right yellow stanchion pole!
    const stopBox = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.18, 0.07), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 }));
    stopBox.position.set(0.42, 1.24, -1.10);
    g.add(stopBox);
    const stopBtnMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const stopBtn = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.075, 0.03), stopBtnMat);
    stopBtn.position.set(0.42, 1.24, -1.06);
    g.add(stopBtn);

    // Overhead Glowing Red LED Route Matrix Sign ("ROUTE 00 — NEXT STOP: ???")
    const signStr = env.signText || 'ROUTE 00  ·  NO STOPS';
    const ledTex = A.makeSignTexture(`busLed_${signStr}`, 512, 96, (ctx, cw, ch) => {
      ctx.fillStyle = '#07090f';
      ctx.fillRect(0, 0, cw, ch);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, cw - 6, ch - 6);
      ctx.fillStyle = '#ef4444';
      ctx.font = '900 38px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(signStr.slice(0, 22), cw / 2, ch / 2 + 2);
    });
    const ledSign = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.22, 0.08), new THREE.MeshBasicMaterial({ map: ledTex }));
    ledSign.position.set(0, 2.22, -3.55);
    g.add(ledSign);

    // Overhead wide driver rearview mirror up front!
    const mirrorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.14, 0.04), mullionMat);
    mirrorFrame.position.set(0, 2.12, -1.25);
    g.add(mirrorFrame);

    // 5 Sequential Ceiling Fluorescent Fixtures (ordered BACK -> FRONT for `light_cascade_off`!)
    const lightZ = [-10.8, -8.4, -6.0, -3.6, -1.0];
    for (let i = 0; i < lightZ.length; i++) {
      const lz = lightZ[i];
      const tubeMat = new THREE.MeshBasicMaterial({ color: lightCfg.tubeColor });
      const tubeMesh = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.05, 0.20), tubeMat);
      tubeMesh.position.set(0, h - 0.04, lz);
      g.add(tubeMesh);

      // Attach real PointLight to every fixture (3 active primary + 2 fill for zero GPU stall)
      const pt = new THREE.PointLight(lightCfg.tubeColor, lightCfg.tubeInt, 7.5);
      pt.position.set(0, h - 0.22, lz);
      if (i === 3 || i === 4) pt.castShadow = true;
      g.add(pt);
      cabinLights.push({ light: pt, mesh: tubeMesh, mat: tubeMat, baseIntensity: lightCfg.tubeInt, baseColor: lightCfg.tubeColor });
    }

    // Outside scrolling streetlight glow pillars rushing past dark rainy bus windows!
    const lampGlowMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
    const buildMat = new THREE.MeshBasicMaterial({ color: 0x080c15 });
    for (let i = 0; i < 10; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const z0 = 2.0 - i * 2.2;
      const postGroup = new THREE.Group();
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 4.2, 0.14), buildMat);
      post.position.set(side * 2.3, 1.5, 0);
      postGroup.add(post);
      const streak = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 1.6), lampGlowMat);
      streak.position.set(side * 2.15, 1.85, 0);
      streak.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
      postGroup.add(streak);
      postGroup.position.z = z0;
      g.add(postGroup);
      scrollers.push({ obj: postGroup, baseZ: z0, span: 22.0 });
    }

    // Pneumatic folding transit door panel on front-left for door_slam_open / door_rattle_violent
    const doorPivot = new THREE.Group();
    doorPivot.position.set(-1.26, 0, -0.4);
    const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.05, 0.85), panelMat);
    doorLeaf.position.set(0, 1.05, -0.42);
    doorPivot.add(doorLeaf);
    g.add(doorPivot);

    rootGroup.add(g);
    return {
      group: g,
      cabinLights,
      scrollers,
      straps,
      doorPivot,
      ceil,
      stopBtnMat,
      seatRowZ,
      qaObstacles,
      qaSeats
    };
  }

  function buildAlleyStreet(rootGroup, env, lightCfg, T, A) {
    const g = new THREE.Group();
    const cabinLights = [];

    // Wet asphalt road + sidewalks
    const road = new THREE.Mesh(
      new THREE.PlaneGeometry(9.0, 26.0),
      new THREE.MeshStandardMaterial({ map: T.wetAsphalt, roughness: 0.42, metalness: 0.25 })
    );
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0, -9.0);
    road.receiveShadow = true;
    g.add(road);

    const wallMat = new THREE.MeshStandardMaterial({ map: T.concreteWall, color: 0x262e3a, roughness: 0.92 });
    for (const side of [-1, 1]) {
      const bldg = new THREE.Mesh(new THREE.BoxGeometry(1.8, 7.0, 24.0), wallMat);
      bldg.position.set(side * 3.8, 3.5, -9.0);
      g.add(bldg);
    }

    // Glowing Night Bus Stop Shelter on right sidewalk!
    const shelterMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6, roughness: 0.4 });
    const shelterRoof = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.12, 2.8), shelterMat);
    shelterRoof.position.set(1.55, 2.38, -2.5);
    g.add(shelterRoof);
    for (const pz of [-1.2, -3.8]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.38, 6), shelterMat);
      post.position.set(0.88, 1.19, pz);
      g.add(post);
    }

    const signStr = env.signText || 'ROUTE 00\n02:14 AM';
    const signTex = A.makeSignTexture(`stopSign_${signStr}`, 256, 384, (ctx, cw, ch) => {
      ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, cw, ch);
      ctx.fillStyle = '#dc2626'; ctx.fillRect(0, 0, cw, 78);
      ctx.fillStyle = '#ffffff'; ctx.font = '900 36px Impact, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('NIGHT BUS', cw / 2, 54);
      ctx.fillStyle = '#facc15'; ctx.font = '900 44px monospace';
      const lines = signStr.split('\n');
      lines.forEach((ln, idx) => ctx.fillText(ln.slice(0, 11), cw / 2, 162 + idx * 62));
      ctx.fillStyle = '#94a3b8'; ctx.font = 'bold 22px monospace';
      ctx.fillText('LAST SERVICE', cw / 2, 336);
    });
    const signBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 1.15, 0.78),
      new THREE.MeshStandardMaterial({ map: signTex, emissiveMap: signTex, emissive: 0xffffff, emissiveIntensity: 0.55 })
    );
    signBox.position.set(0.86, 1.48, -2.25);
    g.add(signBox);

    // Streetlamps spaced back -> front
    for (const lz of [-13.5, -8.5, -3.5]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 4.4, 6), shelterMat);
      pole.position.set(-2.3, 2.2, lz);
      g.add(pole);
      const lampMat = new THREE.MeshBasicMaterial({ color: lightCfg.tubeColor });
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.12, 0.25), lampMat);
      head.position.set(-1.95, 4.35, lz);
      g.add(head);
      const pt = new THREE.PointLight(lightCfg.tubeColor, lightCfg.tubeInt * 1.4, 12.0);
      pt.position.set(-1.7, 3.85, lz);
      g.add(pt);
      cabinLights.push({ light: pt, mesh: head, mat: lampMat, baseIntensity: lightCfg.tubeInt * 1.4, baseColor: lightCfg.tubeColor });
    }

    // Optional approaching Night Bus silhouette with twin piercing headlights!
    let busObj = null;
    if (env.approachingVehicle !== false) {
      busObj = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(2.3, 2.75, 5.2),
        new THREE.MeshStandardMaterial({ color: 0x161d29, roughness: 0.75 })
      );
      body.position.y = 1.48;
      busObj.add(body);
      const destTex = A.makeSignTexture('busFrontDest', 256, 64, (ctx, cw, ch) => {
        ctx.fillStyle = '#05070d'; ctx.fillRect(0, 0, cw, ch);
        ctx.fillStyle = '#ef4444'; ctx.font = '900 40px monospace'; ctx.textAlign = 'center';
        ctx.fillText('00  VOID', cw / 2, 46);
      });
      const dest = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.36), new THREE.MeshBasicMaterial({ map: destTex }));
      dest.position.set(0, 2.52, 2.62);
      busObj.add(dest);

      for (const hx of [-0.82, 0.82]) {
        const hl = new THREE.Mesh(new THREE.CircleGeometry(0.18, 10), new THREE.MeshBasicMaterial({ color: 0xfef9c3 }));
        hl.position.set(hx, 0.72, 2.63);
        busObj.add(hl);
      }
      const headLight = new THREE.PointLight(0xfef9c3, 4.2, 14.0);
      headLight.position.set(0, 0.9, 3.4);
      busObj.add(headLight);
      busObj.position.set(-0.65, 0, -13.5);
      g.add(busObj);
    }

    rootGroup.add(g);
    return { group: g, cabinLights, busObj };
  }

  function buildCorridorOrStore(rootGroup, env, lightCfg, T, A, isStore) {
    const g = new THREE.Group();
    const w = isStore ? 2.8 : (env.width || 2.3);
    const h = isStore ? 3.0 : (env.height || 2.5);
    const len = 16.0;
    const cabinLights = [];

    const floorTex = isStore ? T.corridorTile : (env.floorTex === 'wood' ? T.floorboards : T.corridorTile);
    const wallTex = isStore ? T.shelfGrocery : (env.wallTex === 'concrete' ? T.concreteWall : T.plasterWall);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(w, len), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.84 }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, -6.5);
    floor.receiveShadow = true;
    g.add(floor);

    const ceil = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, 0.2, len), new THREE.MeshStandardMaterial({ color: 0x121722, roughness: 0.95 }));
    ceil.position.set(0, h + 0.1, -6.5);
    g.add(ceil);

    const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.88 });
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.24, h + 0.4, len), wallMat);
    leftWall.position.set(-w / 2 - 0.12, h / 2, -6.5);
    g.add(leftWall);
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.24, h + 0.4, len), wallMat);
    rightWall.position.set(w / 2 + 0.12, h / 2, -6.5);
    g.add(rightWall);

    // End hinged door
    const doorPivot = new THREE.Group();
    doorPivot.position.set(0.58, 0, -12.5);
    const endDoor = new THREE.Mesh(new THREE.BoxGeometry(1.16, 2.2, 0.09), new THREE.MeshStandardMaterial({ map: T.woodDoor, roughness: 0.72 }));
    endDoor.position.set(-0.58, 1.1, 0);
    doorPivot.add(endDoor);
    g.add(doorPivot);

    // Overhead fluorescent lights ordered BACK -> FRONT for cascade blowouts!
    for (const lz of [-11.5, -8.5, -5.5, -2.5, -0.5]) {
      const tubeMat = new THREE.MeshBasicMaterial({ color: lightCfg.tubeColor });
      const tube = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.06, 0.18), tubeMat);
      tube.position.set(0, h - 0.05, lz);
      g.add(tube);
      const pt = new THREE.PointLight(lightCfg.tubeColor, lightCfg.tubeInt, 7.8);
      pt.position.set(0, h - 0.24, lz);
      g.add(pt);
      cabinLights.push({ light: pt, mesh: tube, mat: tubeMat, baseIntensity: lightCfg.tubeInt, baseColor: lightCfg.tubeColor });
    }

    // Store aisle sign or corridor exit sign
    if (env.signText) {
      const sTex = A.makeSignTexture(`corrSign_${env.signText}`, 384, 96, (ctx, cw, ch) => {
        ctx.fillStyle = '#090d18'; ctx.fillRect(0, 0, cw, ch);
        ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 6; ctx.strokeRect(3, 3, cw - 6, ch - 6);
        ctx.fillStyle = '#facc15'; ctx.font = '900 38px Impact, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(env.signText.slice(0, 18), cw / 2, 60);
      });
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.28), new THREE.MeshBasicMaterial({ map: sTex }));
      sign.position.set(0, h - 0.34, -4.5);
      g.add(sign);
    }

    rootGroup.add(g);
    return { group: g, cabinLights, doorPivot, leftWall, rightWall, ceil, baseW: w };
  }

  function buildStairwellOrBox(rootGroup, env, lightCfg, T, A, kind) {
    const g = new THREE.Group();
    const cabinLights = [];
    const w = kind === 'enclosed_box' ? 1.25 : 2.5;
    const h = kind === 'enclosed_box' ? 2.1 : 3.2;
    const len = kind === 'enclosed_box' ? 2.6 : 9.0;
    const wTex = kind === 'enclosed_box' ? T.plywood : (kind === 'elevator' ? T.metalPanel : T.concreteWall);

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(w, len), new THREE.MeshStandardMaterial({ map: wTex, roughness: 0.9 }));
    floor.rotation.x = -Math.PI / 2; floor.position.z = -len / 2 + 1.0; g.add(floor);
    const ceil = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 0.2, len), new THREE.MeshStandardMaterial({ color: 0x10141e, roughness: 0.95 }));
    ceil.position.set(0, h + 0.1, -len / 2 + 1.0); g.add(ceil);
    const wallMat = new THREE.MeshStandardMaterial({ map: wTex, roughness: 0.88 });
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.18, h + 0.3, len), wallMat);
    leftWall.position.set(-w / 2 - 0.09, h / 2, -len / 2 + 1.0); g.add(leftWall);
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.18, h + 0.3, len), wallMat);
    rightWall.position.set(w / 2 + 0.09, h / 2, -len / 2 + 1.0); g.add(rightWall);
    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wallMat);
    backWall.position.set(0, h / 2, -len + 1.0); g.add(backWall);

    if (kind === 'stairwell') {
      const stepMat = new THREE.MeshStandardMaterial({ map: T.concreteWall, color: 0x3b4454, roughness: 0.9 });
      for (let i = 0; i < 10; i++) {
        const step = new THREE.Mesh(new THREE.BoxGeometry(w - 0.1, 0.24, 0.48), stepMat);
        step.position.set(0, 1.9 - i * 0.26, -5.8 + i * 0.44);
        g.add(step);
      }
    }

    const tubeMat = new THREE.MeshBasicMaterial({ color: lightCfg.tubeColor });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), tubeMat);
    bulb.position.set(0, h - 0.25, -2.0);
    g.add(bulb);
    const pt = new THREE.PointLight(lightCfg.tubeColor, lightCfg.tubeInt, 7.5);
    pt.position.set(0, h - 0.35, -2.0);
    g.add(pt);
    cabinLights.push({ light: pt, mesh: bulb, mat: tubeMat, baseIntensity: lightCfg.tubeInt, baseColor: lightCfg.tubeColor });

    rootGroup.add(g);
    return { group: g, cabinLights, leftWall, rightWall, ceil, baseW: w };
  }

  // ---- WEATHER PARTICLE BUILDER (Deterministic for MP4 export!) ----
  function buildWeather(rootGroup, weatherType, insideVehicle) {
    if (!weatherType || weatherType === 'none') return null;
    const g = new THREE.Group();
    const items = [];
    const count = weatherType === 'rain' ? 70 : 42;
    const col = weatherType === 'sparks' ? 0xfacc15 : (weatherType === 'rain' ? 0xbae6fd : 0xcbd5e1);
    const mat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: weatherType === 'rain' ? 0.48 : 0.65 });
    const geom = weatherType === 'rain'
      ? new THREE.BoxGeometry(0.014, 0.36, 0.014)
      : new THREE.BoxGeometry(0.025, 0.025, 0.025);

    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(geom, mat);
      const sx = insideVehicle
        ? ((i % 2 === 0 ? -1.42 : 1.42) + detNoise(i * 3.1) * 0.25)
        : detNoise(i * 5.7) * 3.2;
      const sy = 0.2 + Math.abs(detNoise(i * 9.3)) * 2.8;
      const sz = -0.5 - Math.abs(detNoise(i * 13.7)) * 10.5;
      m.position.set(sx, sy, sz);
      if (weatherType === 'rain') m.rotation.z = 0.14;
      g.add(m);
      items.push({ mesh: m, x0: sx, y0: sy, z0: sz, spd: 2.2 + (i % 5) * 0.45 });
    }
    rootGroup.add(g);
    return { group: g, items, type: weatherType };
  }

  // ---- 3D MID-BEAT MACRO CUTAWAY STAGE (Built off-axis at x = 30.0 — zero extra WebGL context!) ----
  function buildCutawayRig(rootGroup, cut, clip, T, A) {
    if (!cut || !cut.type) return null;
    const OX = 30.0;
    const g = new THREE.Group();
    g.position.set(OX, 0, 0);

    // Dark enclosed macro studio box (fog: false so close-up props stay razor-sharp & readable!)
    const bg = new THREE.Mesh(
      new THREE.BoxGeometry(3.6, 3.6, 3.6),
      new THREE.MeshStandardMaterial({ color: 0x070a12, roughness: 0.95, side: THREE.BackSide, fog: false })
    );
    bg.position.set(0, 1.32, -1.0);
    g.add(bg);

    const keyLight = new THREE.PointLight(0xfef08a, 4.2, 6.0);
    keyLight.position.set(0.32, 1.72, 0.05);
    g.add(keyLight);

    const fillLight = new THREE.PointLight(0x93c5fd, 1.8, 5.5);
    fillLight.position.set(-0.45, 1.15, 0.15);
    g.add(fillLight);

    const rig = { group: g, ox: OX, keyLight, anim: null };

    if (cut.type === 'stop_button_macro') {
      // Yellow transit pole + glowing red STOP button + frantic trembling pale finger mashing it!
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.11, 2.8, 12),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.38, metalness: 0.25, fog: false })
      );
      pole.position.set(-0.08, 1.32, -1.26);
      g.add(pole);

      const housing = new THREE.Mesh(
        new THREE.BoxGeometry(0.52, 0.92, 0.24),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5, fog: false })
      );
      housing.position.set(-0.04, 1.34, -1.12);
      g.add(housing);

      const labelTex = A.makeSignTexture(`stopMacro_${cut.text || 'STOP'}_${cut.subtext || ''}`, 256, 256, (ctx, cw, ch) => {
        ctx.fillStyle = '#dc2626'; ctx.fillRect(0, 0, cw, ch);
        ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 10; ctx.strokeRect(8, 8, cw - 16, ch - 16);
        ctx.fillStyle = '#ffffff'; ctx.font = '900 76px Impact, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText((cut.text || 'STOP').slice(0, 8), cw / 2, 134);
        ctx.fillStyle = '#fef08a'; ctx.font = '900 28px monospace';
        ctx.fillText((cut.subtext || 'DENIED').slice(0, 14), cw / 2, 208);
      });
      const btn = new THREE.Mesh(
        new THREE.BoxGeometry(0.40, 0.40, 0.14),
        new THREE.MeshStandardMaterial({ map: labelTex, emissiveMap: labelTex, emissive: 0xffffff, emissiveIntensity: 0.85, fog: false })
      );
      btn.position.set(-0.04, 1.34, -0.96);
      g.add(btn);

      // Trembling pale hand & extended index finger mashing button from right!
      const fingerGroup = new THREE.Group();
      const skinM = new THREE.MeshStandardMaterial({ color: 0xdbe4d8, roughness: 0.55, fog: false });
      const finger = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.068, 0.56, 8), skinM);
      finger.rotation.x = Math.PI / 2;
      finger.rotation.z = -0.35;
      fingerGroup.add(finger);
      const knuckle = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), skinM);
      knuckle.position.set(0.14, -0.04, 0.26);
      fingerGroup.add(knuckle);
      fingerGroup.position.set(0.20, 1.18, -0.52);
      g.add(fingerGroup);

      keyLight.color.setHex(0xfef08a);
      keyLight.intensity = 4.5;
      rig.anim = (cp, t, camera) => {
        const press = Math.abs(Math.sin(cp * Math.PI * 5));
        btn.position.z = -0.96 - press * 0.05;
        fingerGroup.position.z = -0.50 - press * 0.18;
        fingerGroup.position.y = 1.18 + Math.sin(t * 28) * 0.018;
        camera.fov = 52;
        camera.position.set(OX + Math.sin(t * 18) * 0.015, 1.34, 0.25);
        camera.lookAt(OX, 1.32, -1.05);
      };
    } else if (cut.type === 'led_sign_macro') {
      const txt1 = cut.text || 'ROUTE 00';
      const txt2 = cut.subtext || 'DO NOT LOOK BACK';
      const makeLed = (k, msg, col) => A.makeSignTexture(k, 512, 160, (ctx, cw, ch) => {
        ctx.fillStyle = '#05070c'; ctx.fillRect(0, 0, cw, ch);
        ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 10; ctx.strokeRect(6, 6, cw - 12, ch - 12);
        ctx.fillStyle = col; ctx.font = '900 44px "Courier New", monospace'; ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(msg.slice(0, 18), cw / 2, ch / 2 + 2);
      });
      const texA = makeLed(`ledA_${txt1}`, txt1, '#facc15');
      const texB = makeLed(`ledB_${txt2}`, txt2, '#ef4444');
      const signMat = new THREE.MeshBasicMaterial({ map: texA, fog: false });
      const signBox = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.38, 0.14), signMat);
      signBox.position.set(0, 1.36, -1.18);
      g.add(signBox);
      keyLight.color.setHex(0xef4444);
      rig.anim = (cp, t, camera) => {
        signMat.map = cp > 0.35 ? texB : texA;
        signMat.needsUpdate = true;
        camera.fov = 52;
        camera.position.set(OX + detNoise(Math.floor(t * 30)) * 0.016, 1.36, lerp(0.55, 0.30, easeOutCubic(cp)));
        camera.lookAt(OX, 1.36, -1.18);
      };
    } else if (cut.type === 'mirror_eyes_macro') {
      // Wide bus rearview mirror reflecting pale hollow-eyed face staring straight into lens!
      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(1.16, 0.56, 0.08),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.4, fog: false })
      );
      frame.position.set(0, 1.38, -1.38);
      g.add(frame);
      const glass = new THREE.Mesh(
        new THREE.PlaneGeometry(1.06, 0.46),
        new THREE.MeshStandardMaterial({ color: 0x050910, roughness: 0.25, fog: false })
      );
      glass.position.set(0, 1.38, -1.33);
      g.add(glass);

      const refHead = A.buildEntity3D({ appearance: { expression: cut.expression || 'hollow', outfitColor: '#1e293b', hairStyle: 'short' } }, { glowingEyes: true });
      refHead.position.set(0, -0.20, -1.06);
      refHead.traverse(n => { if (n.material) n.material.fog = false; });
      g.add(refHead);
      keyLight.color.setHex(0xbae6fd);
      keyLight.intensity = 4.6;
      keyLight.position.set(0.18, 1.52, -0.22);
      rig.anim = (cp, t, camera) => {
        if (refHead.userData.head) refHead.userData.head.rotation.z = Math.sin(t * 6) * 0.08;
        refHead.position.z = lerp(-1.12, -0.94, easeOutCubic(cp));
        camera.fov = 48;
        camera.position.set(OX, 1.38, lerp(0.50, 0.22, easeOutCubic(cp)));
        camera.lookAt(OX, 1.38, -1.10);
      };
    } else if (cut.type === 'window_reflection_macro') {
      // Wet night bus window with pale grinning face & giant splayed pale hand SLAMMING against the glass!
      const frameMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6, fog: false });
      for (const [fx, fy, fw, fh] of [[-0.68, 1.34, 0.12, 1.6], [0.68, 1.34, 0.12, 1.6], [0, 2.08, 1.48, 0.12], [0, 0.60, 1.48, 0.12]]) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(fw, fh, 0.12), frameMat);
        bar.position.set(fx, fy, -1.05);
        g.add(bar);
      }

      const pane = new THREE.Mesh(
        new THREE.PlaneGeometry(1.32, 1.44),
        new THREE.MeshStandardMaterial({ map: T.rainGlass, transparent: true, opacity: 0.42, roughness: 0.2, fog: false })
      );
      pane.position.set(0, 1.34, -1.04);
      g.add(pane);

      const faceEntity = A.buildEntity3D({ appearance: { expression: 'grin', outfitColor: '#7c2d12', hairStyle: 'hood_up' } }, { glowingEyes: true });
      faceEntity.position.set(-0.14, -0.20, -1.32);
      faceEntity.traverse(n => { if (n.material) n.material.fog = false; });
      g.add(faceEntity);

      const hand = A.buildPaleHand3D();
      hand.position.set(0.24, 1.24, -1.10);
      hand.scale.setScalar(1.22);
      hand.traverse(n => { if (n.material) n.material.fog = false; });
      g.add(hand);

      keyLight.color.setHex(0xe0f2fe);
      keyLight.intensity = 5.4;
      keyLight.position.set(0.15, 1.62, -0.15);
      rig.anim = (cp, t, camera) => {
        const slam = easeOutCubic(clamp(cp * 2.5, 0, 1));
        hand.position.z = lerp(-1.60, -1.06, slam);
        hand.position.y = 1.28 - Math.max(0, cp - 0.42) * 0.24;
        faceEntity.position.z = lerp(-1.50, -1.20, slam);
        camera.fov = 52;
        camera.position.set(OX + detNoise(Math.floor(t * 30)) * (cp < 0.3 ? 0.035 : 0.01), 1.34, lerp(0.55, 0.28, cp));
        camera.lookAt(OX, 1.34, -1.20);
      };
    } else if (cut.type === 'watch_clock_macro' || cut.type === 'phone_alert_macro' || cut.type === 'ticket_macro') {
      const isPhone = cut.type === 'phone_alert_macro';
      const isTicket = cut.type === 'ticket_macro';
      const tex = A.makeSignTexture(`cardMacro_${cut.type}_${cut.text || ''}_${cut.subtext || ''}`, 384, isPhone ? 640 : 384, (ctx, cw, ch) => {
        if (isTicket) {
          ctx.fillStyle = '#f5eed8'; ctx.fillRect(0, 0, cw, ch);
          ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 10; ctx.strokeRect(6, 6, cw - 12, ch - 12);
          ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, cw, 82);
          ctx.fillStyle = '#facc15'; ctx.font = '900 34px monospace'; ctx.textAlign = 'center';
          ctx.fillText('TRANSIT RECEIPT', cw / 2, 52);
          ctx.fillStyle = '#0f172a'; ctx.font = '900 34px monospace';
          ctx.fillText((cut.text || 'ROUTE 00').slice(0, 18), cw / 2, 152);
          ctx.fillStyle = '#dc2626'; ctx.font = '900 42px Impact, sans-serif';
          ctx.fillText((cut.subtext || 'PASSENGERS: 1 (2)').slice(0, 18), cw / 2, 240);
          ctx.fillStyle = '#0f172a'; ctx.font = '900 24px monospace';
          ctx.fillText('NO REFUND · NO EXIT', cw / 2, 326);
        } else if (isPhone) {
          ctx.fillStyle = '#050912'; ctx.fillRect(0, 0, cw, ch);
          ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 12; ctx.strokeRect(10, 10, cw - 20, ch - 20);
          ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 7;
          ctx.beginPath(); ctx.ellipse(cw / 2, 225, 110, 75, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(cw / 2 + 110, 225, 16, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#facc15'; ctx.font = '900 34px monospace'; ctx.textAlign = 'center';
          ctx.fillText((cut.text || 'GPS LOOP DETECTED').slice(0, 18), cw / 2, 392);
          ctx.fillStyle = '#ef4444'; ctx.font = '900 44px Impact, sans-serif';
          ctx.fillText((cut.subtext || '0.0 KM TO EXIT').slice(0, 18), cw / 2, 480);
          ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 26px monospace';
          ctx.fillText('SIGNAL: 0 BARS', cw / 2, 565);
        } else {
          ctx.fillStyle = '#090d16'; ctx.fillRect(0, 0, cw, ch);
          ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 16; ctx.strokeRect(16, 62, cw - 32, ch - 124);
          ctx.fillStyle = '#ef4444'; ctx.font = '900 68px "Courier New", monospace'; ctx.textAlign = 'center';
          ctx.fillText((cut.text || '02:13:59').slice(0, 10), cw / 2, 206);
          ctx.fillStyle = '#facc15'; ctx.font = '900 26px monospace';
          ctx.fillText((cut.subtext || '◀ TICKING BACKWARDS').slice(0, 20), cw / 2, 268);
        }
      });
      const card = new THREE.Mesh(
        new THREE.BoxGeometry(isPhone ? 0.68 : 0.84, isPhone ? 1.16 : 0.84, 0.05),
        new THREE.MeshBasicMaterial({ map: tex, fog: false })
      );
      card.position.set(0, 1.34, -1.18);
      g.add(card);
      rig.anim = (cp, t, camera) => {
        card.rotation.z = Math.sin(t * 14) * 0.035;
        card.rotation.y = Math.sin(t * 3) * 0.07;
        camera.fov = 50;
        camera.position.set(OX, 1.34, lerp(0.55, 0.28, easeOutCubic(cp)));
        camera.lookAt(OX, 1.34, -1.18);
      };
    } else {
      // door_handle_macro: red emergency exit release lever shuddering violently!
      const plateTex = A.makeSignTexture('emergLeverPlate', 256, 384, (ctx, cw, ch) => {
        ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 0, cw, ch);
        ctx.fillStyle = '#facc15'; ctx.fillRect(16, 18, cw - 32, 68);
        ctx.fillStyle = '#0f172a'; ctx.font = '900 30px Impact, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('EMERGENCY EXIT', cw / 2, 62);
        ctx.fillStyle = '#ef4444'; ctx.font = '900 32px monospace';
        ctx.fillText('JAMMED', cw / 2, 340);
      });
      const plate = new THREE.Mesh(
        new THREE.BoxGeometry(0.84, 1.24, 0.08),
        new THREE.MeshStandardMaterial({ map: plateTex, emissiveMap: plateTex, emissive: 0xffffff, emissiveIntensity: 0.4, fog: false })
      );
      plate.position.set(0, 1.34, -1.24);
      g.add(plate);
      const lever = new THREE.Mesh(
        new THREE.BoxGeometry(0.58, 0.14, 0.14),
        new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x450a0a, metalness: 0.4, roughness: 0.35, fog: false })
      );
      lever.position.set(0, 1.32, -1.12);
      g.add(lever);
      rig.anim = (cp, t, camera) => {
        lever.rotation.z = Math.sin(t * 52) * 0.24;
        camera.fov = 50;
        camera.position.set(OX + detNoise(Math.floor(t * 30)) * 0.015, 1.34, lerp(0.52, 0.25, cp));
        camera.lookAt(OX, 1.34, -1.18);
      };
    }

    rootGroup.add(g);
    return rig;
  }

  // ---- MAIN ENTRY: BUILD SCHEMA v3.0 ACTION SCENE GRAPH ONCE PER BEAT ----
  function buildActionScene(scene, camera, rootGroup, beat, clip) {
    const A = global.HorrorThreeAssets;
    const T = A.getTextures();
    const env = beat.environment || { type: 'corridor' };
    const lightSpec = beat.lighting || {};
    const presetName = lightSpec.preset || (env.type === 'vehicle_cabin' ? 'bus_cabin_amber' : 'sodium_hall');
    const lightCfg = { ...(LIGHTING_PRESETS[presetName] || LIGHTING_PRESETS.sodium_hall) };
    if (typeof lightSpec.fogDensity === 'number') lightCfg.fogDensity = lightSpec.fogDensity;

    scene.background = new THREE.Color(lightCfg.bg);
    scene.fog = new THREE.FogExp2(lightCfg.fog, lightCfg.fogDensity);
    camera.fov = Number(beat.fov) || 64;
    camera.rotation.set(0, 0, 0);

    const amb = new THREE.AmbientLight(lightCfg.ambColor, lightCfg.ambInt);
    rootGroup.add(amb);

    // Optional bobbing flashlight SpotLight cone!
    let flashlight = null;
    if (lightCfg.flashlight || lightSpec.flashlight) {
      flashlight = new THREE.SpotLight(0xfef9c3, 7.6, 16.0, Math.PI / 4.2, 0.42, 1.1);
      flashlight.position.set(0, 1.3, 0.5);
      flashlight.target.position.set(0, 1.2, -6.0);
      rootGroup.add(flashlight, flashlight.target);
    }

    // Dedicated scare-lunge rim key (stays 0 until `entity_lunge` activates so lunges stay horrifyingly readable even in blackouts!)
    const lungeKey = new THREE.PointLight(0xffccd5, 0, 5.5);
    lungeKey.position.set(0, 1.48, 0.35);
    rootGroup.add(lungeKey);

    // 1. Build Composable Environment Archetype
    let envData = null;
    const envType = env.type || 'corridor';
    if (envType === 'vehicle_cabin') envData = buildVehicleCabin(rootGroup, env, lightCfg, T, A);
    else if (envType === 'alley_street') envData = buildAlleyStreet(rootGroup, env, lightCfg, T, A);
    else if (envType === 'store_aisle') envData = buildCorridorOrStore(rootGroup, env, lightCfg, T, A, true);
    else if (envType === 'stairwell' || envType === 'elevator' || envType === 'enclosed_box') {
      envData = buildStairwellOrBox(rootGroup, env, lightCfg, T, A, envType);
    } else {
      envData = buildCorridorOrStore(rootGroup, env, lightCfg, T, A, false);
    }

    // 2. Build Weather Particles
    const weather = buildWeather(rootGroup, env.weather || 'none', envType === 'vehicle_cabin');

    // 3. Spawn Primary & Secondary 3D Entities from `beat.entities[]` (or auto from `beat.cast[]`)
    const charMap = {};
    (clip.characters || []).forEach(c => { charMap[c.id] = c; });

    const entitySpecs = Array.isArray(beat.entities) && beat.entities.length
      ? beat.entities
      : (beat.cast || []).map((cid, idx) => ({
          id: cid,
          charId: cid,
          pos: [idx === 0 ? 0 : (idx % 2 ? -0.75 : 0.75), 0, -4.6 - idx * 1.8],
          rotY: 0,
          seated: false
        }));

    const entities = [];
    const entityById = {};
    entitySpecs.forEach((es, idx) => {
      const charDef = charMap[es.charId || es.id] || charMap[es.id] || {};
      const rig = A.buildEntity3D(charDef, {
        seated: !!es.seated,
        tall: !!es.tall,
        expression: es.expression || charDef.appearance?.expression,
        accessory: es.accessory || charDef.appearance?.accessory,
        outfitColor: es.outfitColor || charDef.appearance?.outfitColor,
        glowingEyes: !!lightCfg.ir || !!es.glowingEyes
      });
      const p0 = es.pos || [0, 0, -4.5];
      rig.position.set(p0[0], p0[1], p0[2]);
      rig.rotation.y = typeof es.rotY === 'number' ? es.rotY : 0;
      rootGroup.add(rig);

      const entry = {
        id: es.id || `ent_${idx}`,
        charId: es.charId || es.id || `ent_${idx}`,
        rig,
        basePos: [...p0],
        baseRotY: rig.rotation.y,
        seated: !!es.seated
      };
      entities.push(entry);
      entityById[entry.id] = entry;
    });

    // Optional giant pale slamming hand (spawned if beat has `hand_slam_glass` action!)
    const actions = Array.isArray(beat.actions) ? beat.actions : [];
    let slamHand = null;
    if (actions.some(a => a.type === 'hand_slam_glass')) {
      slamHand = A.buildPaleHand3D();
      slamHand.scale.setScalar(1.35);
      slamHand.visible = false;
      rootGroup.add(slamHand);
    }

    // Optional sliding/falling prop (spawned if `object_slide_in` or `object_fall` action exists!)
    let dynamicProp = null;
    if (actions.some(a => a.type === 'object_slide_in' || a.type === 'object_fall')) {
      dynamicProp = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.24, 0.42),
        new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.7 })
      );
      dynamicProp.position.set(0.1, 0.12, -5.0);
      rootGroup.add(dynamicProp);
    }

    // 4. Build Optional Mid-Beat 3D Cutaway Macro Rig
    const cutawayRig = buildCutawayRig(rootGroup, beat.cutaway, clip, T, A);

    const camBase = Array.isArray(beat.cameraPos) ? beat.cameraPos : [0, 1.38, 0.35];
    const lookBase = Array.isArray(beat.cameraLookAt) ? beat.cameraLookAt : [0, 1.24, -6.5];
    const camMove = beat.cameraMove || 'handheld_walk';
    const baseFov = Number(beat.fov) || 64;

    // ---- PER-FRAME DETERMINISTIC KINETIC CHOREOGRAPHY UPDATER ----
    return (p, t, ceilPx) => {
      const fx = {
        subliminalGlitch: false,
        trackingRip: false,
        flashAlpha: 0,
        irNightVision: !!lightCfg.ir,
        extraShake: 0
      };

      // A. Environment continuous motion (bus road speed, rain, swaying straps, approaching headlights)
      const vehicleSpeed = typeof env.speed === 'number' ? env.speed : (envType === 'vehicle_cabin' ? 1.0 : 0);
      if (envData.scrollers && vehicleSpeed > 0) {
        envData.scrollers.forEach(s => {
          let nz = s.baseZ + ((t * 11.5 * vehicleSpeed) % s.span);
          if (nz > 3.5) nz -= s.span;
          s.obj.position.z = nz;
        });
      }
      if (envData.straps) {
        envData.straps.forEach((st, idx) => {
          st.rotation.z = Math.sin(t * 3.1 + idx * 0.7) * 0.09 * (0.4 + vehicleSpeed);
        });
      }
      if (envData.busObj) {
        envData.busObj.position.z = lerp(-15.5, -5.8, easeOutCubic(p));
      }
      if (weather) {
        weather.items.forEach(it => {
          if (weather.type === 'rain') {
            let y = it.y0 - ((t * it.spd * 2.2) % 3.0);
            if (y < 0.05) y += 3.0;
            it.mesh.position.y = y;
          } else {
            it.mesh.position.y = it.y0 + Math.sin(t * 1.4 + it.x0) * 0.22;
          }
        });
      }

      // Reset lights to baseline before applying action modifiers
      let globalLightMult = 1.0;
      if (lightSpec.flicker) {
        const wv = Math.sin(t * 27) * Math.cos(t * 11.3);
        globalLightMult = wv > 0.62 ? 0.18 : 1.0;
      }
      (envData.cabinLights || []).forEach(cl => {
        cl.light.intensity = cl.baseIntensity * globalLightMult;
        cl.mat.color.setHex(cl.baseColor);
      });

      // Reset entities to lifelike physical breathing + multi-joint arm/hand/jaw baseline!
      entities.forEach((e, idx) => {
        const u = e.rig.userData || {};
        const breath = Math.sin(t * 2.4 + idx * 1.3);
        const sway = Math.sin(t * 1.15 + idx * 0.9);
        const isSpeaking = beat.speakerCharacterId && (beat.speakerCharacterId === e.id || beat.speakerCharacterId === (e.charId || e.id));

        e.rig.position.set(e.basePos[0], e.basePos[1] + breath * 0.010, e.basePos[2]);
        e.rig.rotation.set(0, e.baseRotY, sway * 0.018);

        if (u.torsoGroup) {
          u.torsoGroup.position.y = e.seated ? -0.24 : 0;
          u.torsoGroup.rotation.x = e.seated ? 0.06 + breath * 0.025 : 0.03 + breath * 0.02;
          u.torsoGroup.rotation.y = sway * 0.04;
        }
        if (u.head) {
          u.head.rotation.set(
            e.seated ? -0.04 + breath * 0.03 : breath * 0.03,
            Math.sin(t * 0.8 + idx) * 0.06,
            Math.sin(t * 1.35 + idx) * 0.085
          );
        }
        if (u.skull) u.skull.scale.set(0.79, 1.24, 0.92);

        // Hinged 3D lower jaw: subtle eerie breathing parting, or active talking articulation when speaking!
        if (u.jaw) {
          if (isSpeaking) {
            const talk = Math.abs(Math.sin(t * 14.5) * Math.cos(t * 6.3));
            u.jaw.rotation.x = 0.08 + talk * 0.28;
          } else {
            u.jaw.rotation.x = 0.04 + Math.max(0, breath) * 0.05;
          }
        }

        // Multi-joint physical arms: NEVER frozen stiff at sides!
        if (e.seated) {
          // Seated posture: elbows bent forward resting on knees/umbrella with subtle finger drumming & speaking gestures!
          if (u.leftArm) u.leftArm.rotation.set(-0.52 + breath * 0.05, 0, -0.10);
          if (u.leftForearm) u.leftForearm.rotation.set(-0.78 + Math.sin(t * 3.2 + idx) * 0.06, 0, 0.14);
          if (u.rightArm) {
            u.rightArm.rotation.set(
              isSpeaking ? (-0.98 + Math.sin(t * 4.2) * 0.14) : (-0.58 + breath * 0.06),
              0,
              isSpeaking ? 0.18 : 0.10
            );
          }
          if (u.rightForearm) {
            u.rightForearm.rotation.set(
              isSpeaking ? (-0.92 + Math.cos(t * 5.6) * 0.18) : (-0.82 + Math.sin(t * 2.6) * 0.06),
              0,
              -0.14
            );
          }
          if (u.leftLeg) u.leftLeg.rotation.set(-Math.PI * 0.46, 0, 0);
          if (u.leftKnee) u.leftKnee.rotation.set(Math.PI * 0.45, 0, 0);
          if (u.rightLeg) u.rightLeg.rotation.set(-Math.PI * 0.46, 0, 0);
          if (u.rightKnee) u.rightKnee.rotation.set(Math.PI * 0.45, 0, 0);
        } else {
          // Standing posture: subtle hunched menace, elbows slightly bent, hands twitching/beckoning!
          if (u.leftArm) u.leftArm.rotation.set(-0.22 + sway * 0.14, 0, -0.12 - breath * 0.04);
          if (u.leftForearm) u.leftForearm.rotation.set(-0.46 + Math.sin(t * 2.8 + idx) * 0.10, 0, 0.08);
          if (u.rightArm) {
            u.rightArm.rotation.set(
              isSpeaking ? (-0.85 + Math.sin(t * 4.4) * 0.18) : (-0.34 - sway * 0.12),
              0,
              isSpeaking ? 0.22 : 0.12
            );
          }
          if (u.rightForearm) {
            u.rightForearm.rotation.set(
              isSpeaking ? (-0.75 + Math.cos(t * 5.2) * 0.22) : (-0.62 + Math.sin(t * 2.3) * 0.10),
              0,
              -0.10
            );
          }
          if (u.leftLeg) u.leftLeg.rotation.set(0, 0, 0);
          if (u.leftKnee) u.leftKnee.rotation.set(0, 0, 0);
          if (u.rightLeg) u.rightLeg.rotation.set(0, 0, 0);
          if (u.rightKnee) u.rightKnee.rotation.set(0, 0, 0);
        }

        // Subtle eerie finger curl & beckoning twitch
        if (u.leftFingers) u.leftFingers.rotation.x = 0.25 + Math.sin(t * 5.2 + idx) * 0.18;
        if (u.rightFingers) u.rightFingers.rotation.x = 0.28 + Math.cos(t * 4.6 + idx) * 0.22;

        e.rig.visible = true;
      });
      if (slamHand) slamHand.visible = false;
      lungeKey.intensity = 0;

      let joltY = 0, joltRoll = 0;

      // B. Execute ALL Timed Multi-Event Kinetic Actions!
      for (const act of actions) {
        const at = act.at ?? 0;
        const dur = act.dur ?? 0.35;
        const ap = windowProg(p, at, dur);
        const active = p >= at && p <= at + dur;
        const passed = p >= at;
        const targetEnt = (act.target && entityById[act.target]) || entities[0] || null;

        switch (act.type) {
          case 'light_cascade_off': {
            const lights = envData.cabinLights || [];
            if (passed && lights.length) {
              const blowCount = Math.floor(ap * (lights.length + 0.25));
              for (let i = 0; i < lights.length; i++) {
                if (i < blowCount) {
                  lights[i].light.intensity = 0.03;
                  lights[i].mat.color.setHex(0x11151d);
                } else if (i === blowCount && active) {
                  // Electrical surge flash right before shattering black!
                  lights[i].light.intensity = lights[i].baseIntensity * 2.8;
                  fx.extraShake = Math.max(fx.extraShake, 7);
                }
              }
            }
            break;
          }

          case 'light_shatter_blackout': {
            const lights = envData.cabinLights || [];
            if (passed) {
              if (ap < 0.16) {
                lights.forEach(cl => { cl.light.intensity = cl.baseIntensity * 3.2; });
                fx.flashAlpha = Math.max(fx.flashAlpha, 0.72 * (1 - ap / 0.16));
                fx.extraShake = Math.max(fx.extraShake, 12);
              } else {
                lights.forEach(cl => {
                  cl.light.intensity = 0.06;
                  cl.mat.color.setHex(0x0c1018);
                });
                // Make entity eyes glow eerily inside the blackout!
                entities.forEach(e => { if (e.rig.userData.eyeGlints) e.rig.userData.eyeGlints.visible = true; });
              }
            }
            break;
          }

          case 'power_surge': {
            if (active) {
              const pulse = Math.sin(ap * Math.PI * 6) > 0 ? 2.8 : 0.12;
              (envData.cabinLights || []).forEach(cl => { cl.light.intensity = cl.baseIntensity * pulse; });
              fx.trackingRip = true;
            }
            break;
          }

          case 'vehicle_jolt': {
            if (active) {
              const envWave = Math.sin(ap * Math.PI * 4) * (1 - ap);
              joltY += envWave * 0.14;
              joltRoll += envWave * 0.11;
              fx.extraShake = Math.max(fx.extraShake, 12 * (1 - ap));
              if (envData.straps) {
                envData.straps.forEach(st => { st.rotation.x = envWave * 0.65; });
              }
            }
            break;
          }

          case 'entity_seat_advance': {
            if (targetEnt && passed) {
              // Flicker lights black during the instant of advancement, then SNAP entity rows closer!
              const deltaZ = typeof act.deltaZ === 'number' ? act.deltaZ : 3.6;
              if (ap < 0.30) {
                (envData.cabinLights || []).forEach(cl => { cl.light.intensity = 0.05; });
              } else {
                targetEnt.rig.position.z = targetEnt.basePos[2] + deltaZ;
                if (typeof act.toX === 'number') targetEnt.rig.position.x = act.toX;
              }
            }
            break;
          }

          case 'entity_head_snap': {
            if (targetEnt && passed && targetEnt.rig.userData.head) {
              const u = targetEnt.rig.userData;
              const startYaw = typeof act.fromYaw === 'number' ? act.fromYaw : Math.PI;
              const endYaw = typeof act.toYaw === 'number' ? act.toYaw : 0;
              const snapP = easeOutCubic(ap);
              u.head.rotation.y = lerp(startYaw, endYaw, snapP);
              u.head.rotation.z = active ? Math.sin(ap * Math.PI * 6) * 0.20 : 0.14;
              if (u.jaw) u.jaw.rotation.x = Math.max(u.jaw.rotation.x, 0.26 * snapP);
              // Slow eerie raised right arm beckoning / pointing right after head snaps!
              if (u.rightArm) u.rightArm.rotation.set(lerp(-0.35, -1.28, snapP), 0, 0.22 * snapP);
              if (u.rightForearm) u.rightForearm.rotation.set(lerp(-0.55, -0.42 + Math.sin(t * 7) * 0.14, snapP), 0, -0.10);
              if (u.rightFingers) u.rightFingers.rotation.x = 0.55 + Math.sin(t * 12) * 0.35;
              if (u.eyeGlints) u.eyeGlints.visible = true;
            }
            break;
          }

          case 'entity_lunge': {
            if (targetEnt && passed) {
              const u = targetEnt.rig.userData;
              const lp = easeOutCubic(ap);
              const endZ = typeof act.endZ === 'number' ? act.endZ : (camBase[2] - 0.88);
              targetEnt.rig.position.z = lerp(targetEnt.basePos[2], endZ, lp);
              targetEnt.rig.position.x = lerp(targetEnt.basePos[0], camBase[0], lp);
              targetEnt.rig.position.y = targetEnt.basePos[1] + Math.sin(lp * Math.PI) * 0.10;
              // Violent grasping reach: upper arms throw forward, elbows flex wide, fingers clawing!
              if (u.leftArm) u.leftArm.rotation.set(-1.55 * lp, 0, -0.34 * lp);
              if (u.rightArm) u.rightArm.rotation.set(-1.55 * lp, 0, 0.34 * lp);
              if (u.leftForearm) u.leftForearm.rotation.set(-0.55 * lp, 0, 0.28 * lp);
              if (u.rightForearm) u.rightForearm.rotation.set(-0.55 * lp, 0, -0.28 * lp);
              if (u.leftFingers) u.leftFingers.rotation.x = 0.65 * lp;
              if (u.rightFingers) u.rightFingers.rotation.x = 0.65 * lp;
              // Unhinged 3D lower jaw drops wide open during lunge!
              if (u.jaw) u.jaw.rotation.x = lerp(0.10, 0.62, lp);
              if (u.skull) u.skull.scale.set(0.74, 1.38, 0.94);
              // Harsh under-chin chiaroscuro scare light so lunging gaunt face cuts violently through blackout!
              lungeKey.position.set(camBase[0] + 0.18, camBase[1] - 0.05, camBase[2] + 0.05);
              lungeKey.intensity = lerp(2.2, 6.0, lp);
              fx.extraShake = Math.max(fx.extraShake, 14 * lp);
            }
            break;
          }

          case 'entity_stand_up': {
            if (targetEnt && passed) {
              const u = targetEnt.rig.userData;
              // Stage 1 (ap 0..0.42): rise straight up & step into clear legroom in front of knees; Stage 2: step cleanly into center aisle!
              const riseP = easeOutCubic(clamp(ap / 0.42, 0, 1));
              const stepP = easeOutCubic(clamp((ap - 0.42) / 0.58, 0, 1));
              if (u.torsoGroup) u.torsoGroup.position.y = lerp(-0.24, 0.14, riseP);
              if (u.leftLeg) u.leftLeg.rotation.x = lerp(-Math.PI * 0.46, 0, riseP);
              if (u.leftKnee) u.leftKnee.rotation.x = lerp(Math.PI * 0.45, 0, riseP);
              if (u.rightLeg) u.rightLeg.rotation.x = lerp(-Math.PI * 0.46, 0, riseP);
              if (u.rightKnee) u.rightKnee.rotation.x = lerp(Math.PI * 0.45, 0, riseP);
              // Left arm reaches HIGH overhead to grip bus ceiling rail while right arm gestures forward!
              if (u.leftArm) u.leftArm.rotation.set(lerp(-0.5, -2.55, riseP), 0, -0.28 * riseP);
              if (u.leftForearm) u.leftForearm.rotation.set(lerp(-0.7, -0.35, riseP), 0, 0);
              if (u.rightArm) u.rightArm.rotation.set(lerp(-0.5, -1.15, stepP), 0, 0.18 * stepP);
              if (u.rightForearm) u.rightForearm.rotation.set(-0.62, 0, -0.12);
              const fwdZ = Math.cos(targetEnt.baseRotY || 0) * 0.68;
              targetEnt.rig.position.z = lerp(targetEnt.basePos[2], targetEnt.basePos[2] + fwdZ, riseP);
              targetEnt.rig.position.x = lerp(targetEnt.basePos[0], 0, stepP);
              if (u.head) u.head.rotation.x = 0.20 * riseP;
              if (u.jaw) u.jaw.rotation.x = 0.24 * riseP;
            }
            break;
          }

          case 'entity_peek_and_duck': {
            if (targetEnt) {
              const u = targetEnt.rig.userData;
              const peekDir = act.side === 'left' ? -1 : 1;
              if (active) {
                const curve = Math.sin(ap * Math.PI);
                targetEnt.rig.position.x = targetEnt.basePos[0] - peekDir * curve * 0.46;
                targetEnt.rig.rotation.z = peekDir * curve * 0.18;
                // Reach outer arm out to physically grip shelter post / seatback while leaning!
                const reachArm = peekDir > 0 ? u.leftArm : u.rightArm;
                const reachFore = peekDir > 0 ? u.leftForearm : u.rightForearm;
                if (reachArm) reachArm.rotation.set(-1.15 * curve, 0, -peekDir * 0.45 * curve);
                if (reachFore) reachFore.rotation.set(-0.55 * curve, 0, 0);
              } else {
                targetEnt.rig.position.x = targetEnt.basePos[0] + peekDir * 0.15;
              }
            }
            break;
          }

          case 'entity_walk_across': {
            if (targetEnt && passed) {
              const u = targetEnt.rig.userData;
              const fromX = typeof act.fromX === 'number' ? act.fromX : -0.32;
              const toX = typeof act.toX === 'number' ? act.toX : 0.32;
              const fromZ = typeof act.fromZ === 'number' ? act.fromZ : targetEnt.basePos[2];
              const toZ = typeof act.toZ === 'number' ? act.toZ : targetEnt.basePos[2];
              targetEnt.rig.position.x = lerp(fromX, toX, ap);
              targetEnt.rig.position.z = lerp(fromZ, toZ, ap);
              const stride = Math.sin(ap * Math.PI * 5);
              targetEnt.rig.position.y = targetEnt.basePos[1] + Math.abs(stride) * 0.06;
              // Face actual travel direction!
              const dx = toX - fromX, dz = toZ - fromZ;
              if (Math.hypot(dx, dz) > 0.05) targetEnt.rig.rotation.y = Math.atan2(dx, dz);
              // Physical counter-swinging arms, bent elbows & striding legs/knees!
              if (u.leftArm) u.leftArm.rotation.set(stride * 0.72 - 0.15, 0, -0.10);
              if (u.rightArm) u.rightArm.rotation.set(-stride * 0.72 - 0.15, 0, 0.10);
              if (u.leftForearm) u.leftForearm.rotation.set(-0.55 - Math.max(0, -stride) * 0.45, 0, 0);
              if (u.rightForearm) u.rightForearm.rotation.set(-0.55 - Math.max(0, stride) * 0.45, 0, 0);
              if (u.leftLeg) u.leftLeg.rotation.set(-stride * 0.58, 0, 0);
              if (u.rightLeg) u.rightLeg.rotation.set(stride * 0.58, 0, 0);
              if (u.leftKnee) u.leftKnee.rotation.set(Math.max(0, stride) * 0.65, 0, 0);
              if (u.rightKnee) u.rightKnee.rotation.set(Math.max(0, -stride) * 0.65, 0, 0);
            }
            break;
          }

          case 'entity_crawl_approach': {
            if (targetEnt && passed) {
              const u = targetEnt.rig.userData;
              const cp = easeOutCubic(ap);
              const crawlCycle = Math.sin(t * 13);
              targetEnt.rig.rotation.x = -1.25;
              targetEnt.rig.position.y = 0.34 + Math.abs(crawlCycle) * 0.06;
              targetEnt.rig.position.z = lerp(targetEnt.basePos[2], camBase[2] - 1.15, cp);
              if (u.head) u.head.rotation.x = 1.12;
              if (u.jaw) u.jaw.rotation.x = 0.34 + Math.abs(crawlCycle) * 0.18;
              // Alternating frantic reaching crawl strokes with arms & bent elbows!
              if (u.leftArm) u.leftArm.rotation.set(-1.35 + crawlCycle * 0.75, 0, -0.25);
              if (u.rightArm) u.rightArm.rotation.set(-1.35 - crawlCycle * 0.75, 0, 0.25);
              if (u.leftForearm) u.leftForearm.rotation.set(-0.65 - crawlCycle * 0.45, 0, 0);
              if (u.rightForearm) u.rightForearm.rotation.set(-0.65 + crawlCycle * 0.45, 0, 0);
            }
            break;
          }

          case 'hand_slam_glass': {
            if (slamHand && passed) {
              slamHand.visible = true;
              const side = act.side === 'left' ? -1 : 1;
              const sp = easeOutCubic(clamp(ap * 2.5, 0, 1));
              slamHand.position.set(
                side * lerp(1.65, 1.18, sp),
                1.44 - Math.max(0, ap - 0.35) * 0.34,
                typeof act.z === 'number' ? act.z : -1.15
              );
              slamHand.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
              if (ap < 0.22) fx.extraShake = Math.max(fx.extraShake, 15);
            }
            break;
          }

          case 'door_slam_open': {
            if (envData.doorPivot && passed) {
              envData.doorPivot.rotation.y = lerp(0, act.angle || -1.25, easeOutCubic(ap));
              if (ap < 0.25) fx.extraShake = Math.max(fx.extraShake, 10);
            }
            break;
          }

          case 'door_rattle_violent': {
            if (envData.doorPivot && active) {
              envData.doorPivot.rotation.y = Math.sin(t * 62) * 0.12;
              fx.extraShake = Math.max(fx.extraShake, 8);
            }
            break;
          }

          case 'walls_crush_in': {
            if (envData.leftWall && envData.rightWall && passed) {
              const sq = lerp(0, act.amount || 0.48, easeOutCubic(ap));
              const halfW = (envData.baseW || 2.4) / 2 + 0.12;
              envData.leftWall.position.x = -halfW + sq;
              envData.rightWall.position.x = halfW - sq;
            }
            break;
          }

          case 'object_slide_in': {
            if (dynamicProp && passed) {
              dynamicProp.position.z = lerp(-6.2, -1.25, easeOutCubic(ap));
              dynamicProp.rotation.y = ap * 1.4;
            }
            break;
          }

          case 'subliminal_face_flash': {
            if (active) {
              fx.subliminalGlitch = true;
              if (targetEnt && targetEnt.rig.userData.skull) {
                targetEnt.rig.userData.skull.scale.set(0.68, 1.52, 0.95);
              }
            }
            break;
          }

          case 'vhs_tracking_rip': {
            if (active) fx.trackingRip = true;
            break;
          }
        }
      }

      // C. Check Mid-Beat 3D Macro Cutaway Window!
      const cut = beat.cutaway;
      if (cutawayRig && cut && p >= (cut.at ?? 0.45) && p <= (cut.at ?? 0.45) + (cut.dur ?? 0.32)) {
        const cp = windowProg(p, cut.at ?? 0.45, cut.dur ?? 0.32);
        cutawayRig.anim(cp, t, camera);
        camera.updateProjectionMatrix();
        scene.userData.qaState = {
          beatId: beat.id,
          envType,
          activeCutaway: cut.type,
          entities,
          obstacles: envData.qaObstacles || [],
          seats: envData.qaSeats || [],
          camera
        };
        return fx;
      }

      // D. Dynamic Cinematic Camera Choreography (`beat.cameraMove`)
      let cx = camBase[0], cy = camBase[1], cz = camBase[2];
      let lx = lookBase[0], ly = lookBase[1], lz = lookBase[2];
      let fov = baseFov;
      let roll = joltRoll;

      switch (camMove) {
        case 'sprint_bob':
          cz = lerp(camBase[2], camBase[2] - 2.4, p);
          cx = camBase[0] + Math.sin(t * 11.5) * 0.11;
          cy = camBase[1] + Math.abs(Math.sin(t * 11.5)) * 0.14;
          roll += Math.sin(t * 11.5) * 0.055;
          break;

        case 'handheld_walk':
          cz = lerp(camBase[2], camBase[2] - 1.15, p);
          cx = camBase[0] + Math.sin(t * 3.8) * 0.055;
          cy = camBase[1] + Math.abs(Math.sin(t * 3.8)) * 0.05;
          roll += Math.sin(t * 1.9) * 0.02;
          break;

        case 'whip_pan_behind': {
          // Starts looking forward, WHIP-PANS fast to look straight down aisle / behind!
          const whipP = easeInOutQuad(windowProg(p, 0.18, 0.36));
          const ang = lerp(0, Math.PI, whipP);
          lx = cx + Math.sin(ang) * 4.5;
          lz = cz - Math.cos(ang) * 4.5;
          roll += Math.sin(whipP * Math.PI) * 0.12;
          break;
        }

        case 'window_pan_reflection': {
          // Turns from empty aisle/seat straight to the dark rainy right window glass!
          const panP = easeInOutQuad(windowProg(p, 0.15, 0.45));
          lx = lerp(lookBase[0], 1.85, panP);
          lz = lerp(lookBase[2], camBase[2] - 1.25, panP);
          ly = lerp(lookBase[1], 1.42, panP);
          break;
        }

        case 'dolly_zoom_vertigo':
          cz = lerp(camBase[2], camBase[2] + 1.15, easeOutCubic(p));
          fov = lerp(baseFov + 14, baseFov - 16, easeOutCubic(p));
          break;

        case 'snap_zoom_scare': {
          const snapP = easeOutCubic(windowProg(p, 0.42, 0.24));
          fov = lerp(baseFov + 6, baseFov - 22, snapP);
          cz = lerp(camBase[2], camBase[2] - 0.55, snapP);
          break;
        }

        case 'look_up_reveal': {
          const upP = easeOutCubic(windowProg(p, 0.12, 0.55));
          ly = lerp(0.32, 1.72, upP);
          cy = lerp(1.05, 1.38, upP);
          break;
        }

        case 'crouch_peek': {
          const peekP = easeInOutQuad(windowProg(p, 0.12, 0.50));
          cy = lerp(0.76, 1.02, peekP);
          cx = lerp(camBase[0] - 0.42, camBase[0] + 0.08, peekP);
          roll += lerp(-0.07, 0.04, peekP);
          break;
        }

        case 'driver_mirror_peek': {
          const mp = easeInOutQuad(windowProg(p, 0.14, 0.40));
          ly = lerp(1.22, 2.12, mp);
          fov = lerp(baseFov, baseFov - 18, mp);
          break;
        }

        default: // slow_creep_push
          cz = lerp(camBase[2], camBase[2] - 0.72, easeOutCubic(p));
          cx = camBase[0] + Math.sin(t * 1.6) * 0.04;
          roll += Math.sin(t * 1.1) * 0.025;
          break;
      }

      camera.fov = fov;
      camera.position.set(cx, cy + joltY, cz);
      camera.lookAt(lx, ly, lz);
      camera.rotation.z += roll;

      if (flashlight) {
        flashlight.position.set(cx + 0.15, cy - 0.12, cz + 0.1);
        flashlight.target.position.set(lx + Math.sin(t * 4.5) * 0.28, ly + Math.cos(t * 3.1) * 0.18, lz);
      }

      if (envData.ceil && ceilPx) {
        envData.ceil.position.y = Math.max(1.55, 2.5 - ceilPx * 0.003);
      }

      // Expose live world-space scene state for Automated Episode QA Inspector!
      scene.userData.qaState = {
        beatId: beat.id,
        envType,
        activeCutaway: null,
        entities,
        obstacles: envData.qaObstacles || [],
        seats: envData.qaSeats || [],
        camera
      };

      return fx;
    };
  }

  global.HorrorAction3D = {
    buildActionScene,
    isActionBeat: (beat) => !!(beat && (beat.environment || beat.cameraMove || (Array.isArray(beat.actions) && beat.actions.length) || beat.cutaway))
  };
})(window);
