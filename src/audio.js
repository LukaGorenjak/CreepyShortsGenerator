// ============================================================================
// FLAT 4B HORROR STUDIO — Unified Procedural Web Audio + ElevenLabs DSP Engine
// Works identically on live AudioContext (preview) and OfflineAudioContext (export)
// ============================================================================
(function (global) {
  'use strict';

  function createNoiseBuffer(ctx, durSec) {
    const len = Math.max(1, Math.floor(ctx.sampleRate * durSec));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    // Seeded LCG deterministic noise for reproducible exports
    let seed = 133791;
    for (let i = 0; i < len; i++) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      data[i] = (seed / 0xffffffff) * 2 - 1;
    }
    return buf;
  }

  function connectWithVoiceFilter(ctx, source, dest, filterType, gainVal, proMix) {
    const outGain = ctx.createGain();
    outGain.gain.value = gainVal ?? 1.0;

    // In Pro Mix, automatically elevate clean/unspecified narration through broadcast close-mic EQ
    const resolvedFilter = (!filterType || filterType === 'clean') && proMix
      ? 'narrator_intimate'
      : (filterType || 'clean');

    if (resolvedFilter === 'narrator_intimate') {
      // Warm deep broadcast close-mic chain: 65Hz HPF preserves baritone chest lows, +3.0dB 160Hz warmth, gentle +1.2dB 3kHz clarity
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 65;
      hp.Q.value = 0.7;

      const warmth = ctx.createBiquadFilter();
      warmth.type = 'peaking';
      warmth.frequency.value = 160;
      warmth.Q.value = 0.9;
      warmth.gain.value = 3.0;

      const presence = ctx.createBiquadFilter();
      presence.type = 'peaking';
      presence.frequency.value = 3000;
      presence.Q.value = 1.1;
      presence.gain.value = 1.2;

      source.connect(hp);
      hp.connect(warmth);
      warmth.connect(presence);
      presence.connect(outGain);
      outGain.connect(dest);
    } else if (resolvedFilter === 'letterbox_hush') {
      // Quiet polite menace through a door slot: 280-2400Hz band-limit + subtle 18ms concrete hallway slapback
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 280;
      hp.Q.value = 0.8;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 2400;
      lp.Q.value = 0.9;

      const dryG = ctx.createGain();
      dryG.gain.value = 0.86;

      const slap1 = ctx.createDelay(0.1);
      slap1.delayTime.value = 0.018;
      const slapLp = ctx.createBiquadFilter();
      slapLp.type = 'lowpass';
      slapLp.frequency.value = 1800;
      const wet1 = ctx.createGain();
      wet1.gain.value = 0.22;

      const slap2 = ctx.createDelay(0.1);
      slap2.delayTime.value = 0.036;
      const wet2 = ctx.createGain();
      wet2.gain.value = 0.09;

      source.connect(hp);
      hp.connect(lp);
      lp.connect(dryG);
      dryG.connect(outGain);

      lp.connect(slap1);
      slap1.connect(slapLp);
      slapLp.connect(wet1);
      wet1.connect(outGain);

      slap1.connect(slap2);
      slap2.connect(wet2);
      wet2.connect(outGain);

      outGain.connect(dest);
    } else if (resolvedFilter === 'door_muffle') {
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 720;
      lp.Q.value = 0.9;

      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 110;

      source.connect(hp);
      hp.connect(lp);
      lp.connect(outGain);
      outGain.connect(dest);
    } else if (resolvedFilter === 'telephone' || resolvedFilter === 'bluetooth_tinny') {
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = resolvedFilter === 'telephone' ? 1350 : 1900;
      bp.Q.value = 1.6;
      source.connect(bp);
      bp.connect(outGain);
      outGain.connect(dest);
    } else if (resolvedFilter === 'pipe_echo') {
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 680;
      bp.Q.value = 2.4;
      const delay = ctx.createDelay(0.5);
      delay.delayTime.value = 0.065;
      const fb = ctx.createGain();
      fb.gain.value = 0.42;
      source.connect(bp);
      bp.connect(outGain);
      bp.connect(delay);
      delay.connect(fb);
      fb.connect(delay);
      delay.connect(outGain);
      outGain.connect(dest);
    } else {
      source.connect(outGain);
      outGain.connect(dest);
    }
  }

  function triggerSfx(ctx, dest, noiseBuf, sfx, startTime, beatDur) {
    if (!sfx || sfx === 'none') return;
    const t = Math.max(0.001, startTime);

    switch (sfx) {
      case 'sting': {
        // Heavy industrial metallic sub-slam blackout stinger (zero bright chimes!)
        const sub = ctx.createOscillator();
        const subG = ctx.createGain();
        sub.type = 'sine';
        sub.frequency.setValueAtTime(115, t);
        sub.frequency.exponentialRampToValueAtTime(28, t + 0.52);
        subG.gain.setValueAtTime(0.001, t);
        subG.gain.linearRampToValueAtTime(0.92, t + 0.008);
        subG.gain.exponentialRampToValueAtTime(0.001, t + 1.10);
        sub.connect(subG); subG.connect(dest);
        sub.start(t); sub.stop(t + 1.15);

        const sub2 = ctx.createOscillator();
        const sub2G = ctx.createGain();
        sub2.type = 'triangle';
        sub2.frequency.setValueAtTime(78, t);
        sub2.frequency.exponentialRampToValueAtTime(24, t + 0.45);
        const sub2Lp = ctx.createBiquadFilter();
        sub2Lp.type = 'lowpass'; sub2Lp.frequency.value = 140;
        sub2G.gain.setValueAtTime(0.001, t);
        sub2G.gain.linearRampToValueAtTime(0.42, t + 0.01);
        sub2G.gain.exponentialRampToValueAtTime(0.001, t + 0.85);
        sub2.connect(sub2Lp); sub2Lp.connect(sub2G); sub2G.connect(dest);
        sub2.start(t); sub2.stop(t + 0.90);

        // Heavy dark metallic door-slam noise impact
        const slam = ctx.createBufferSource();
        slam.buffer = noiseBuf;
        const slamLp = ctx.createBiquadFilter();
        slamLp.type = 'lowpass';
        slamLp.frequency.setValueAtTime(1150, t);
        slamLp.frequency.exponentialRampToValueAtTime(240, t + 0.34);
        const slamG = ctx.createGain();
        slamG.gain.setValueAtTime(0.72, t);
        slamG.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
        slam.connect(slamLp); slamLp.connect(slamG); slamG.connect(dest);
        slam.start(t); slam.stop(t + 0.40);

        // Dark iron-sheet body slap
        const iron = ctx.createBufferSource();
        iron.buffer = noiseBuf;
        const ironBp = ctx.createBiquadFilter();
        ironBp.type = 'bandpass'; ironBp.frequency.value = 520; ironBp.Q.value = 2.0;
        const ironG = ctx.createGain();
        ironG.gain.setValueAtTime(0.44, t);
        ironG.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
        iron.connect(ironBp); ironBp.connect(ironG); ironG.connect(dest);
        iron.start(t); iron.stop(t + 0.30);

        // Brief dissonant low brass/iron cluster (C2 + C#2 + F#2, heavily low-passed)
        const brassLp = ctx.createBiquadFilter();
        brassLp.type = 'lowpass';
        brassLp.frequency.setValueAtTime(640, t);
        brassLp.frequency.exponentialRampToValueAtTime(175, t + 0.85);
        brassLp.Q.value = 1.6;
        brassLp.connect(dest);

        for (const freq of [65.4, 69.3, 92.5]) {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(freq, t);
          osc.frequency.exponentialRampToValueAtTime(freq * 0.96, t + 0.85);
          g.gain.setValueAtTime(0.001, t);
          g.gain.linearRampToValueAtTime(0.16, t + 0.015);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.85);
          osc.connect(g); g.connect(brassLp);
          osc.start(t); osc.stop(t + 0.90);
        }
        break;
      }

      case 'creak': {
        // Single dark, subtle slow wood/metal stress groan (zero repeating laugh rhythm!)
        const dur = Math.min(1.45, Math.max(0.75, (beatDur || 1.2) * 0.65));

        // Dark filtered brown-ish friction noise sweeping 180 -> 390 -> 240 Hz
        const n = ctx.createBufferSource();
        n.buffer = noiseBuf;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass'; lp.frequency.value = 460;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(180, t);
        bp.frequency.linearRampToValueAtTime(390, t + dur * 0.52);
        bp.frequency.linearRampToValueAtTime(230, t + dur);
        bp.Q.value = 3.2;
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.001, t);
        ng.gain.linearRampToValueAtTime(0.24, t + dur * 0.28);
        ng.gain.linearRampToValueAtTime(0.19, t + dur * 0.68);
        ng.gain.exponentialRampToValueAtTime(0.001, t + dur);
        n.connect(lp); lp.connect(bp); bp.connect(ng); ng.connect(dest);
        n.start(t); n.stop(t + dur + 0.04);

        // Subtle low structural weight groan
        const groan = ctx.createOscillator();
        const glp = ctx.createBiquadFilter();
        const gg = ctx.createGain();
        groan.type = 'triangle';
        groan.frequency.setValueAtTime(76, t);
        groan.frequency.exponentialRampToValueAtTime(56, t + dur);
        glp.type = 'lowpass'; glp.frequency.value = 150;
        gg.gain.setValueAtTime(0.001, t);
        gg.gain.linearRampToValueAtTime(0.15, t + dur * 0.30);
        gg.gain.exponentialRampToValueAtTime(0.001, t + dur);
        groan.connect(glp); glp.connect(gg); gg.connect(dest);
        groan.start(t); groan.stop(t + dur + 0.04);

        // Faint dark resonant metal/wood friction undertone
        const grit = ctx.createBufferSource();
        grit.buffer = noiseBuf;
        const gbp = ctx.createBiquadFilter();
        gbp.type = 'bandpass';
        gbp.frequency.setValueAtTime(310, t);
        gbp.frequency.linearRampToValueAtTime(490, t + dur * 0.65);
        gbp.Q.value = 5.0;
        const gritG = ctx.createGain();
        gritG.gain.setValueAtTime(0.001, t);
        gritG.gain.linearRampToValueAtTime(0.075, t + dur * 0.42);
        gritG.gain.exponentialRampToValueAtTime(0.001, t + dur * 0.92);
        grit.connect(gbp); gbp.connect(gritG); gritG.connect(dest);
        grit.start(t); grit.stop(t + dur + 0.04);
        break;
      }

      case 'heartbeat': {
        const count = Math.max(2, Math.floor((beatDur || 3.0) / 0.85));
        for (let i = 0; i < count; i++) {
          const bt = t + i * 0.82;
          for (const [offset, f0, amp] of [[0, 72, 0.65], [0.2, 58, 0.45]]) {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(f0, bt + offset);
            osc.frequency.exponentialRampToValueAtTime(30, bt + offset + 0.16);
            g.gain.setValueAtTime(0.001, bt + offset);
            g.gain.linearRampToValueAtTime(amp, bt + offset + 0.02);
            g.gain.exponentialRampToValueAtTime(0.001, bt + offset + 0.22);
            osc.connect(g); g.connect(dest);
            osc.start(bt + offset); osc.stop(bt + offset + 0.24);
          }
        }
        break;
      }

      case 'riser': {
        // Dark cinema sub-bass pressure swell + dark low-passed air/metal rush (zero UFO siren!)
        const dur = Math.min(3.2, Math.max(1.4, (beatDur || 3.0) - 0.1));

        // 1. Deep sub-bass pressure swell (42 -> 58 Hz sine + beating triangle)
        const subLp = ctx.createBiquadFilter();
        subLp.type = 'lowpass'; subLp.frequency.value = 135;
        subLp.connect(dest);

        for (const [type, f0, f1, amp] of [['sine', 42, 58, 0.42], ['triangle', 42.8, 59.2, 0.18]]) {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = type;
          osc.frequency.setValueAtTime(f0, t);
          osc.frequency.exponentialRampToValueAtTime(f1, t + dur);
          g.gain.setValueAtTime(0.001, t);
          g.gain.exponentialRampToValueAtTime(amp, t + dur * 0.93);
          g.gain.linearRampToValueAtTime(0.001, t + dur);
          osc.connect(g); g.connect(subLp);
          osc.start(t); osc.stop(t + dur + 0.04);
        }

        // 2. Dark low-passed air/metal tension rush (strictly 140 -> 880 Hz, capped <960 Hz)
        const n = ctx.createBufferSource();
        n.buffer = noiseBuf;
        n.loop = true;
        const nbp = ctx.createBiquadFilter();
        nbp.type = 'bandpass';
        nbp.frequency.setValueAtTime(140, t);
        nbp.frequency.exponentialRampToValueAtTime(880, t + dur);
        nbp.Q.value = 1.6;
        const nCeil = ctx.createBiquadFilter();
        nCeil.type = 'lowpass'; nCeil.frequency.value = 960;
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.001, t);
        ng.gain.exponentialRampToValueAtTime(0.26, t + dur * 0.94);
        ng.gain.linearRampToValueAtTime(0.001, t + dur);
        n.connect(nbp); nbp.connect(nCeil); nCeil.connect(ng); ng.connect(dest);
        n.start(t); n.stop(t + dur + 0.04);

        // 3. Ominous low minor-2nd pressure undertone (55Hz + 58.3Hz heavily low-passed)
        const darkLp = ctx.createBiquadFilter();
        darkLp.type = 'lowpass';
        darkLp.frequency.setValueAtTime(150, t);
        darkLp.frequency.linearRampToValueAtTime(300, t + dur);
        darkLp.connect(dest);
        for (const freq of [55, 58.3]) {
          const d = ctx.createOscillator();
          const dg = ctx.createGain();
          d.type = 'sawtooth';
          d.frequency.value = freq;
          dg.gain.setValueAtTime(0.001, t);
          dg.gain.exponentialRampToValueAtTime(0.085, t + dur * 0.92);
          dg.gain.linearRampToValueAtTime(0.001, t + dur);
          d.connect(dg); dg.connect(darkLp);
          d.start(t); d.stop(t + dur + 0.04);
        }
        break;
      }

      case 'clink': {
        // Cold, gritty, short damped industrial steel foley (zero musical keychain chime!)
        // 1. Short crisp metallic noise burst (1200-2800 Hz)
        const n = ctx.createBufferSource();
        n.buffer = noiseBuf;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass'; bp.frequency.value = 1850; bp.Q.value = 2.4;
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.36, t);
        ng.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
        n.connect(bp); bp.connect(ng); ng.connect(dest);
        n.start(t); n.stop(t + 0.06);

        // 2. Low damped steel body thud (220 -> 95 Hz)
        const body = ctx.createOscillator();
        const bg = ctx.createGain();
        body.type = 'sine';
        body.frequency.setValueAtTime(220, t);
        body.frequency.exponentialRampToValueAtTime(95, t + 0.06);
        bg.gain.setValueAtTime(0.34, t);
        bg.gain.exponentialRampToValueAtTime(0.001, t + 0.075);
        body.connect(bg); bg.connect(dest);
        body.start(t); body.stop(t + 0.09);

        // 3. Tiny 35ms inharmonic brass/steel tick (zero long ringing)
        for (const [freq, amp] of [[1410, 0.07], [2190, 0.055]]) {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.value = freq;
          g.gain.setValueAtTime(0.001, t);
          g.gain.linearRampToValueAtTime(amp, t + 0.003);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.035);
          osc.connect(g); g.connect(dest);
          osc.start(t); osc.stop(t + 0.045);
        }
        break;
      }

      case 'plaster_groan': {
        // Deep structural wall/ceiling compression groan
        const dur = Math.min(2.6, beatDur || 2.4);
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(54, t);
        osc.frequency.exponentialRampToValueAtTime(31, t + dur);
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(240, t);
        lp.frequency.linearRampToValueAtTime(110, t + dur);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.36, t + 0.25);
        g.gain.exponentialRampToValueAtTime(0.001, t + dur);
        osc.connect(lp); lp.connect(g); g.connect(dest);
        osc.start(t); osc.stop(t + dur + 0.05);

        // Plaster crackles
        for (let k = 0; k < 6; k++) {
          const kt = t + 0.15 + k * 0.32;
          const n = ctx.createBufferSource();
          n.buffer = noiseBuf;
          const nf = ctx.createBiquadFilter();
          nf.type = 'bandpass'; nf.frequency.value = 1200 + k * 220; nf.Q.value = 4;
          const ng = ctx.createGain();
          ng.gain.setValueAtTime(0.12, kt);
          ng.gain.exponentialRampToValueAtTime(0.001, kt + 0.09);
          n.connect(nf); nf.connect(ng); ng.connect(dest);
          n.start(kt); n.stop(kt + 0.1);
        }
        break;
      }

      case 'knock': {
        // Three eerie, polite evenly spaced knocks
        for (let i = 0; i < 3; i++) {
          const kt = t + i * 0.38;
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(185, kt);
          osc.frequency.exponentialRampToValueAtTime(68, kt + 0.08);
          g.gain.setValueAtTime(0.55, kt);
          g.gain.exponentialRampToValueAtTime(0.001, kt + 0.12);
          osc.connect(g); g.connect(dest);
          osc.start(kt); osc.stop(kt + 0.14);

          const n = ctx.createBufferSource();
          n.buffer = noiseBuf;
          const nf = ctx.createBiquadFilter();
          nf.type = 'bandpass'; nf.frequency.value = 620; nf.Q.value = 2.5;
          const ng = ctx.createGain();
          ng.gain.setValueAtTime(0.32, kt);
          ng.gain.exponentialRampToValueAtTime(0.001, kt + 0.05);
          n.connect(nf); nf.connect(ng); ng.connect(dest);
          n.start(kt); n.stop(kt + 0.07);
        }
        break;
      }

      case 'buzz': {
        const dur = Math.min(1.6, beatDur || 1.4);
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.value = 118;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass'; bp.frequency.value = 340; bp.Q.value = 3;
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.18, t + 0.05);
        g.gain.exponentialRampToValueAtTime(0.001, t + dur);
        osc.connect(bp); bp.connect(g); g.connect(dest);
        osc.start(t); osc.stop(t + dur + 0.05);
        break;
      }

      case 'zip': {
        // High-speed brass tape measure whipping back through letterbox + latch clack
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(320, t);
        osc.frequency.exponentialRampToValueAtTime(3400, t + 0.36);
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(900, t);
        bp.frequency.exponentialRampToValueAtTime(4200, t + 0.36);
        bp.Q.value = 3;
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.32, t + 0.03);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
        osc.connect(bp); bp.connect(g); g.connect(dest);
        osc.start(t); osc.stop(t + 0.45);

        // Metallic stop impact at t + 0.36
        const hitT = t + 0.36;
        const n = ctx.createBufferSource();
        n.buffer = noiseBuf;
        const nf = ctx.createBiquadFilter();
        nf.type = 'highpass'; nf.frequency.value = 1600;
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.45, hitT);
        ng.gain.exponentialRampToValueAtTime(0.001, hitT + 0.14);
        n.connect(nf); nf.connect(ng); ng.connect(dest);
        n.start(hitT); n.stop(hitT + 0.16);
        break;
      }

      case 'bang': {
        const sub = ctx.createOscillator();
        const sg = ctx.createGain();
        sub.type = 'sine';
        sub.frequency.setValueAtTime(140, t);
        sub.frequency.exponentialRampToValueAtTime(34, t + 0.25);
        sg.gain.setValueAtTime(0.85, t);
        sg.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
        sub.connect(sg); sg.connect(dest);
        sub.start(t); sub.stop(t + 0.45);

        const n = ctx.createBufferSource();
        n.buffer = noiseBuf;
        const nf = ctx.createBiquadFilter();
        nf.type = 'lowpass'; nf.frequency.value = 1100;
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.55, t);
        ng.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
        n.connect(nf); nf.connect(ng); ng.connect(dest);
        n.start(t); n.stop(t + 0.3);
        break;
      }

      case 'ding': {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = 1046.5;
        g.gain.setValueAtTime(0.28, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.85);
        osc.connect(g); g.connect(dest);
        osc.start(t); osc.stop(t + 0.9);
        break;
      }

      case 'shutter': {
        for (const off of [0, 0.045]) {
          const n = ctx.createBufferSource();
          n.buffer = noiseBuf;
          const nf = ctx.createBiquadFilter();
          nf.type = 'highpass'; nf.frequency.value = 2400;
          const ng = ctx.createGain();
          ng.gain.setValueAtTime(0.45, t + off);
          ng.gain.exponentialRampToValueAtTime(0.001, t + off + 0.035);
          n.connect(nf); nf.connect(ng); ng.connect(dest);
          n.start(t + off); n.stop(t + off + 0.05);
        }
        break;
      }

      case 'siren_tinny': {
        const dur = Math.min(2.4, beatDur || 2.2);
        const osc = ctx.createOscillator();
        const bp = ctx.createBiquadFilter();
        const g = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(760, t);
        osc.frequency.linearRampToValueAtTime(1120, t + dur * 0.5);
        osc.frequency.linearRampToValueAtTime(760, t + dur);
        bp.type = 'bandpass'; bp.frequency.value = 1400; bp.Q.value = 3;
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.12, t + 0.1);
        g.gain.exponentialRampToValueAtTime(0.001, t + dur);
        osc.connect(bp); bp.connect(g); g.connect(dest);
        osc.start(t); osc.stop(t + dur + 0.05);
        break;
      }

      case 'static_beep': {
        // Twin subtle infrared door-counter hardware relay clicks + muted LED blink pips (synced to blinking '02' LED!)
        for (const off of [0.0, 0.56]) {
          const ct = t + off;
          const click = ctx.createBufferSource();
          click.buffer = noiseBuf;
          const cbp = ctx.createBiquadFilter();
          cbp.type = 'bandpass'; cbp.frequency.value = 1680; cbp.Q.value = 3.0;
          const cg = ctx.createGain();
          cg.gain.setValueAtTime(0.001, ct);
          cg.gain.linearRampToValueAtTime(0.20, ct + 0.004);
          cg.gain.exponentialRampToValueAtTime(0.001, ct + 0.032);
          click.connect(cbp); cbp.connect(cg); cg.connect(dest);
          click.start(ct); click.stop(ct + 0.045);

          const osc = ctx.createOscillator();
          const lp = ctx.createBiquadFilter();
          const g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(1180, ct + 0.025);
          lp.type = 'lowpass'; lp.frequency.value = 1650;
          g.gain.setValueAtTime(0.001, ct + 0.025);
          g.gain.linearRampToValueAtTime(0.10, ct + 0.038);
          g.gain.exponentialRampToValueAtTime(0.001, ct + 0.14);
          osc.connect(lp); lp.connect(g); g.connect(dest);
          osc.start(ct + 0.025); osc.stop(ct + 0.16);
        }
        break;
      }

      case 'dread_sub_drop': {
        // Unmistakable A24 dark realization gut-drop: deep 74->28Hz sub + phone-audible 138->56Hz warm octave punch + faint cold glass/brass chill!
        const dur = Math.min(2.1, Math.max(1.2, beatDur || 1.7));
        const sub = ctx.createOscillator();
        const sg = ctx.createGain();
        sub.type = 'sine';
        sub.frequency.setValueAtTime(74, t);
        sub.frequency.exponentialRampToValueAtTime(28, t + dur * 0.78);
        sg.gain.setValueAtTime(0.001, t);
        sg.gain.linearRampToValueAtTime(0.72, t + 0.025);
        sg.gain.exponentialRampToValueAtTime(0.001, t + dur);
        sub.connect(sg); sg.connect(dest);
        sub.start(t); sub.stop(t + dur + 0.05);

        // Phone-speaker audible upper-bass punch (138Hz -> 54Hz warm lowpass triangle)
        const up = ctx.createOscillator();
        const upLp = ctx.createBiquadFilter();
        upLp.type = 'lowpass'; upLp.frequency.setValueAtTime(340, t); upLp.frequency.exponentialRampToValueAtTime(110, t + 0.9);
        const upG = ctx.createGain();
        up.type = 'triangle';
        up.frequency.setValueAtTime(138, t);
        up.frequency.exponentialRampToValueAtTime(54, t + dur * 0.68);
        upG.gain.setValueAtTime(0.001, t);
        upG.gain.linearRampToValueAtTime(0.42, t + 0.018);
        upG.gain.exponentialRampToValueAtTime(0.001, t + dur * 0.85);
        up.connect(upLp); upLp.connect(upG); upG.connect(dest);
        up.start(t); up.stop(t + dur + 0.05);

        // Restrained cold dissonant horror shimmer (311Hz + 330Hz soft bowed swell)
        for (const [hz, amp] of [[311.1, 0.075], [329.6, 0.065]]) {
          const ch = ctx.createOscillator();
          const chLp = ctx.createBiquadFilter(); chLp.type = 'lowpass'; chLp.frequency.value = 820;
          const chG = ctx.createGain();
          ch.type = 'sine';
          ch.frequency.setValueAtTime(hz, t + 0.06);
          ch.frequency.linearRampToValueAtTime(hz * 0.96, t + dur);
          chG.gain.setValueAtTime(0.001, t + 0.05);
          chG.gain.linearRampToValueAtTime(amp, t + 0.35);
          chG.gain.exponentialRampToValueAtTime(0.001, t + dur);
          ch.connect(chLp); chLp.connect(chG); chG.connect(dest);
          ch.start(t + 0.05); ch.stop(t + dur + 0.05);
        }

        const air = ctx.createBufferSource();
        air.buffer = noiseBuf;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass'; lp.frequency.setValueAtTime(340, t); lp.frequency.exponentialRampToValueAtTime(90, t + 0.65);
        const ag = ctx.createGain();
        ag.gain.setValueAtTime(0.001, t);
        ag.gain.linearRampToValueAtTime(0.32, t + 0.018);
        ag.gain.exponentialRampToValueAtTime(0.001, t + 0.72);
        air.connect(lp); lp.connect(ag); ag.connect(dest);
        air.start(t); air.stop(t + 0.76);
        break;
      }

      case 'fluorescent_flicker': {
        // Warm, subtle overhead 60Hz/120Hz store ballast hum + crisp short starter sputter ticks (ZERO harsh electric-shaver buzz!)
        const dur = Math.min(2.1, Math.max(0.55, beatDur || 1.8));
        const fi = Math.min(0.32, dur * 0.30);
        const fo = Math.min(0.38, dur * 0.35);
        const bus = ctx.createGain();
        bus.gain.setValueAtTime(0.001, t);
        bus.gain.linearRampToValueAtTime(1.0, t + fi);
        bus.gain.setValueAtTime(1.0, Math.max(t + fi, t + dur - fo));
        bus.gain.linearRampToValueAtTime(0.001, t + dur);
        bus.connect(dest);

        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass'; lp.frequency.value = 240; lp.Q.value = 0.7;
        lp.connect(bus);

        for (const [hz, amp] of [[60, 0.068], [120, 0.042]]) {
          const osc = ctx.createOscillator();
          const og = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.value = hz;
          og.gain.value = amp;
          osc.connect(og); og.connect(lp);
          osc.start(t); osc.stop(t + dur + 0.04);
        }

        // Brief realistic electrical fluorescent starter micro-ticks synced to tube dim
        const tickOffsets = dur < 0.9 ? [0.06, 0.24] : [0.32, 0.43, 1.08];
        for (const off of tickOffsets) {
          if (off >= dur - 0.08) continue;
          const ft = t + off;
          const sp = ctx.createBufferSource();
          sp.buffer = noiseBuf;
          const bp = ctx.createBiquadFilter();
          bp.type = 'bandpass'; bp.frequency.value = 3600; bp.Q.value = 3.2;
          const sg = ctx.createGain();
          sg.gain.setValueAtTime(0.001, ft);
          sg.gain.linearRampToValueAtTime(0.11, ft + 0.004);
          sg.gain.exponentialRampToValueAtTime(0.001, ft + 0.026);
          sp.connect(bp); bp.connect(sg); sg.connect(dest);
          sp.start(ft); sp.stop(ft + 0.036);
        }
        break;
      }

      case 'bolt_latch': {
        // Cold industrial steel bolt slide + dull heavy lock engage (zero bright double-beep!)
        const slide = ctx.createBufferSource();
        slide.buffer = noiseBuf;
        const sbp = ctx.createBiquadFilter();
        sbp.type = 'bandpass';
        sbp.frequency.setValueAtTime(950, t);
        sbp.frequency.linearRampToValueAtTime(1550, t + 0.09);
        sbp.Q.value = 2.6;
        const sg = ctx.createGain();
        sg.gain.setValueAtTime(0.001, t);
        sg.gain.linearRampToValueAtTime(0.24, t + 0.015);
        sg.gain.exponentialRampToValueAtTime(0.001, t + 0.095);
        slide.connect(sbp); sbp.connect(sg); sg.connect(dest);
        slide.start(t); slide.stop(t + 0.11);

        const seatT = t + 0.085;
        const thud = ctx.createOscillator();
        const tg = ctx.createGain();
        thud.type = 'sine';
        thud.frequency.setValueAtTime(195, seatT);
        thud.frequency.exponentialRampToValueAtTime(62, seatT + 0.095);
        tg.gain.setValueAtTime(0.54, seatT);
        tg.gain.exponentialRampToValueAtTime(0.001, seatT + 0.12);
        thud.connect(tg); tg.connect(dest);
        thud.start(seatT); thud.stop(seatT + 0.14);

        const snap = ctx.createBufferSource();
        snap.buffer = noiseBuf;
        const snbp = ctx.createBiquadFilter();
        snbp.type = 'bandpass'; snbp.frequency.value = 1650; snbp.Q.value = 2.5;
        const sng = ctx.createGain();
        sng.gain.setValueAtTime(0.36, seatT);
        sng.gain.exponentialRampToValueAtTime(0.001, seatT + 0.040);
        snap.connect(snbp); snbp.connect(sng); sng.connect(dest);
        snap.start(seatT); snap.stop(seatT + 0.055);

        for (const [freq, amp] of [[1320, 0.065], [2080, 0.05]]) {
          const tk = ctx.createOscillator();
          const tkg = ctx.createGain();
          tk.type = 'triangle';
          tk.frequency.value = freq;
          tkg.gain.setValueAtTime(0.001, seatT);
          tkg.gain.linearRampToValueAtTime(amp, seatT + 0.003);
          tkg.gain.exponentialRampToValueAtTime(0.001, seatT + 0.032);
          tk.connect(tkg); tkg.connect(dest);
          tk.start(seatT); tk.stop(seatT + 0.042);
        }
        break;
      }

      // ---- SCHEMA v3.0 KINETIC ACTION & TRANSIT HORROR SFX ----
      case 'bus_brakes': {
        // Pneumatic air-brake hiss + high metallic brake squeal
        const n = ctx.createBufferSource();
        n.buffer = noiseBuf;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass'; bp.frequency.setValueAtTime(2400, t); bp.frequency.exponentialRampToValueAtTime(900, t + 0.85); bp.Q.value = 1.8;
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.001, t);
        ng.gain.linearRampToValueAtTime(0.42, t + 0.06);
        ng.gain.exponentialRampToValueAtTime(0.001, t + 0.9);
        n.connect(bp); bp.connect(ng); ng.connect(dest);
        n.start(t); n.stop(t + 0.95);

        const sq = ctx.createOscillator();
        const sqg = ctx.createGain();
        sq.type = 'sawtooth';
        sq.frequency.setValueAtTime(1680, t);
        sq.frequency.linearRampToValueAtTime(1420, t + 0.65);
        const sqf = ctx.createBiquadFilter(); sqf.type = 'bandpass'; sqf.frequency.value = 1600; sqf.Q.value = 8;
        sqg.gain.setValueAtTime(0.001, t);
        sqg.gain.linearRampToValueAtTime(0.11, t + 0.08);
        sqg.gain.exponentialRampToValueAtTime(0.001, t + 0.7);
        sq.connect(sqf); sqf.connect(sqg); sqg.connect(dest);
        sq.start(t); sq.stop(t + 0.72);
        break;
      }

      case 'bus_bell': {
        // Double-chime night bus STOP bell (or eerie flat dissonant twin ring)
        for (const [off, freq] of [[0, 1180], [0.16, 940]]) {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.value = freq;
          g.gain.setValueAtTime(0.32, t + off);
          g.gain.exponentialRampToValueAtTime(0.001, t + off + 0.55);
          osc.connect(g); g.connect(dest);
          osc.start(t + off); osc.stop(t + off + 0.58);
        }
        break;
      }

      case 'glass_slam': {
        // Heavy meaty wet palm slam + vibrating glass pane rattle
        triggerSfx(ctx, dest, noiseBuf, 'bang', t, 0.35);
        for (const freq of [1320, 1890, 2740]) {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, t);
          osc.frequency.exponentialRampToValueAtTime(freq * 0.97, t + 0.45);
          g.gain.setValueAtTime(0.16, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.46);
          osc.connect(g); g.connect(dest);
          osc.start(t); osc.stop(t + 0.5);
        }
        break;
      }

      case 'bulb_pop': {
        // Sequential overhead fluorescent blowout pops + electrical crackle!
        const pops = 4;
        for (let i = 0; i < pops; i++) {
          const pt = t + i * 0.24;
          const n = ctx.createBufferSource();
          n.buffer = noiseBuf;
          const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2100 - i * 240;
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.46, pt);
          g.gain.exponentialRampToValueAtTime(0.001, pt + 0.09);
          n.connect(hp); hp.connect(g); g.connect(dest);
          n.start(pt); n.stop(pt + 0.11);

          const th = ctx.createOscillator();
          const tg = ctx.createGain();
          th.type = 'sine';
          th.frequency.setValueAtTime(190 + i * 25, pt);
          th.frequency.exponentialRampToValueAtTime(48, pt + 0.08);
          tg.gain.setValueAtTime(0.32, pt);
          tg.gain.exponentialRampToValueAtTime(0.001, pt + 0.09);
          th.connect(tg); tg.connect(dest);
          th.start(pt); th.stop(pt + 0.1);
        }
        break;
      }

      case 'pneumatic_door': {
        const n = ctx.createBufferSource();
        n.buffer = noiseBuf;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass'; bp.frequency.setValueAtTime(1400, t); bp.frequency.linearRampToValueAtTime(520, t + 0.55); bp.Q.value = 2.2;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.36, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
        n.connect(bp); bp.connect(g); g.connect(dest);
        n.start(t); n.stop(t + 0.62);
        triggerSfx(ctx, dest, noiseBuf, 'bang', t + 0.42, 0.25);
        break;
      }

      case 'heavy_footsteps': {
        for (let i = 0; i < 4; i++) {
          const ft = t + i * 0.34;
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(115 + i * 8, ft);
          osc.frequency.exponentialRampToValueAtTime(34, ft + 0.14);
          g.gain.setValueAtTime(0.45 + i * 0.1, ft);
          g.gain.exponentialRampToValueAtTime(0.001, ft + 0.18);
          osc.connect(g); g.connect(dest);
          osc.start(ft); osc.stop(ft + 0.2);
        }
        break;
      }

      case 'whisper_burst': {
        const dur = Math.min(1.4, beatDur || 1.1);
        const n = ctx.createBufferSource();
        n.buffer = noiseBuf;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1850, t);
        bp.frequency.exponentialRampToValueAtTime(3200, t + dur * 0.6);
        bp.frequency.exponentialRampToValueAtTime(1200, t + dur);
        bp.Q.value = 6.5;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.28, t + 0.12);
        g.gain.exponentialRampToValueAtTime(0.001, t + dur);
        n.connect(bp); bp.connect(g); g.connect(dest);
        n.start(t); n.stop(t + dur + 0.05);
        break;
      }

      case 'rain_thunder': {
        const dur = Math.min(3.1, Math.max(1.6, beatDur || 2.2));
        // 1. Warm distant low-passed thunder roll
        const n = ctx.createBufferSource();
        n.buffer = noiseBuf;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass'; lp.frequency.setValueAtTime(260, t); lp.frequency.exponentialRampToValueAtTime(75, t + dur);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.46, t + 0.14);
        g.gain.exponentialRampToValueAtTime(0.001, t + dur);
        n.connect(lp); lp.connect(g); g.connect(dest);
        n.start(t); n.stop(t + dur + 0.05);

        // 2. Warm window-muffled rain ambience bed (lowpass 1450Hz, smooth fades, zero static hiss!)
        const r = ctx.createBufferSource();
        r.buffer = noiseBuf;
        r.loop = true;
        const rlp = ctx.createBiquadFilter();
        rlp.type = 'lowpass'; rlp.frequency.value = 1450; rlp.Q.value = 0.7;
        const rhp = ctx.createBiquadFilter();
        rhp.type = 'highpass'; rhp.frequency.value = 260; rhp.Q.value = 0.7;
        const rg = ctx.createGain();
        const fadeIn = Math.min(0.24, dur * 0.2);
        const fadeOut = Math.min(0.36, dur * 0.25);
        rg.gain.setValueAtTime(0.001, t);
        rg.gain.linearRampToValueAtTime(0.085, t + fadeIn);
        rg.gain.setValueAtTime(0.080, Math.max(t + fadeIn, t + dur - fadeOut));
        rg.gain.exponentialRampToValueAtTime(0.001, t + dur);
        r.connect(rhp); rhp.connect(rlp); rlp.connect(rg); rg.connect(dest);
        r.start(t); r.stop(t + dur + 0.05);

        // 3. Soft glass raindrop patter taps (gentle 1400-2500 Hz, low gain)
        const taps = Math.max(8, Math.floor(dur * 8));
        for (let k = 0; k < taps; k++) {
          const dt = t + 0.12 + ((k * 0.137) % Math.max(0.2, dur - 0.28));
          const tap = ctx.createBufferSource();
          tap.buffer = noiseBuf;
          const thp = ctx.createBiquadFilter();
          thp.type = 'bandpass'; thp.frequency.value = 1400 + ((k * 317) % 1100); thp.Q.value = 2.6;
          const tg = ctx.createGain();
          tg.gain.setValueAtTime(0.055 + (k % 3) * 0.012, dt);
          tg.gain.exponentialRampToValueAtTime(0.001, dt + 0.026);
          tap.connect(thp); thp.connect(tg); tg.connect(dest);
          tap.start(dt); tap.stop(dt + 0.036);
        }
        break;
      }

      // ---- SCHEMA v4.6 GROUNDED EVERYDAY TACTICAL FOLEY ----
      case 'phone_vibrate': {
        // Visceral hardwood-surface smartphone vibration: AM-modulated 140Hz + 280Hz buzz + wood rattle
        const dur = Math.min(1.05, Math.max(0.45, (beatDur || 0.85) * 0.65));
        const bus = ctx.createGain();
        bus.gain.setValueAtTime(0.001, t);
        bus.gain.linearRampToValueAtTime(0.52, t + 0.018);
        bus.gain.setValueAtTime(0.48, t + Math.max(0.05, dur - 0.08));
        bus.gain.exponentialRampToValueAtTime(0.001, t + dur + 0.06);

        // 26Hz AM motor rattle
        const amNode = ctx.createGain();
        amNode.gain.value = 0.72;
        const amLfo = ctx.createOscillator();
        const amDepth = ctx.createGain();
        amLfo.type = 'sine';
        amLfo.frequency.value = 26;
        amDepth.gain.value = 0.28;
        amLfo.connect(amDepth);
        amDepth.connect(amNode.gain);
        amLfo.start(t);
        amLfo.stop(t + dur + 0.08);

        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 260;
        bp.Q.value = 1.4;

        for (const [type, freq, amp] of [['sawtooth', 140, 0.58], ['triangle', 280, 0.42], ['sine', 420, 0.16]]) {
          const osc = ctx.createOscillator();
          const og = ctx.createGain();
          osc.type = type;
          osc.frequency.setValueAtTime(freq, t);
          osc.frequency.linearRampToValueAtTime(freq * 0.96, t + dur);
          og.gain.value = amp;
          osc.connect(og);
          og.connect(bp);
          osc.start(t);
          osc.stop(t + dur + 0.08);
        }

        // Subtle hardwood surface contact buzz noise
        const n = ctx.createBufferSource();
        n.buffer = noiseBuf;
        const nbp = ctx.createBiquadFilter();
        nbp.type = 'bandpass'; nbp.frequency.value = 520; nbp.Q.value = 3.2;
        const ng = ctx.createGain();
        ng.gain.value = 0.22;
        n.connect(nbp); nbp.connect(ng); ng.connect(bp);
        n.start(t); n.stop(t + dur + 0.08);

        bp.connect(amNode);
        amNode.connect(bus);
        bus.connect(dest);
        break;
      }

      case 'dtmf_dial': {
        // Authentic UK emergency 9-9-9 dual-tone keypad beeps (DTMF '9' = 852Hz + 1477Hz)
        const spacing = 0.22;
        const toneDur = 0.11;
        for (let i = 0; i < 3; i++) {
          const dt = t + i * spacing;
          for (const freq of [852, 1477]) {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.value = freq;
            g.gain.setValueAtTime(0.001, dt);
            g.gain.linearRampToValueAtTime(0.18, dt + 0.006);
            g.gain.setValueAtTime(0.18, dt + toneDur - 0.008);
            g.gain.exponentialRampToValueAtTime(0.001, dt + toneDur);
            osc.connect(g); g.connect(dest);
            osc.start(dt); osc.stop(dt + toneDur + 0.01);
          }
          // Subtle screen finger-tap transient
          const tap = ctx.createBufferSource();
          tap.buffer = noiseBuf;
          const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2600;
          const tg = ctx.createGain();
          tg.gain.setValueAtTime(0.12, dt);
          tg.gain.exponentialRampToValueAtTime(0.001, dt + 0.015);
          tap.connect(hp); hp.connect(tg); tg.connect(dest);
          tap.start(dt); tap.stop(dt + 0.02);
        }
        break;
      }

      case 'handle_turn': {
        // Slow metallic door lever depressing + internal spring tension + sharp latch click
        const turnDur = Math.min(0.85, Math.max(0.45, (beatDur || 1.2) * 0.45));
        // Phase 1: metallic spring tension & lever friction
        const spring = ctx.createOscillator();
        const sf = ctx.createBiquadFilter();
        const sg = ctx.createGain();
        spring.type = 'triangle';
        spring.frequency.setValueAtTime(340, t);
        spring.frequency.linearRampToValueAtTime(245, t + turnDur);
        sf.type = 'bandpass'; sf.frequency.value = 1050; sf.Q.value = 6.5;
        sg.gain.setValueAtTime(0.001, t);
        sg.gain.linearRampToValueAtTime(0.13, t + 0.08);
        sg.gain.exponentialRampToValueAtTime(0.001, t + turnDur);
        spring.connect(sf); sf.connect(sg); sg.connect(dest);
        spring.start(t); spring.stop(t + turnDur + 0.04);

        const scrape = ctx.createBufferSource();
        scrape.buffer = noiseBuf;
        const scf = ctx.createBiquadFilter();
        scf.type = 'bandpass';
        scf.frequency.setValueAtTime(1100, t);
        scf.frequency.linearRampToValueAtTime(1950, t + turnDur);
        scf.Q.value = 7.0;
        const scg = ctx.createGain();
        scg.gain.setValueAtTime(0.001, t);
        scg.gain.linearRampToValueAtTime(0.14, t + 0.12);
        scg.gain.exponentialRampToValueAtTime(0.001, t + turnDur);
        scrape.connect(scf); scf.connect(scg); scg.connect(dest);
        scrape.start(t); scrape.stop(t + turnDur + 0.04);

        // Phase 2: crisp metallic latch bolt click at end of turn
        const clickT = t + turnDur * 0.92;
        for (const freq of [2240, 3860]) {
          const cOsc = ctx.createOscillator();
          const cg = ctx.createGain();
          cOsc.type = 'triangle';
          cOsc.frequency.value = freq;
          cg.gain.setValueAtTime(0.001, clickT);
          cg.gain.linearRampToValueAtTime(0.16, clickT + 0.004);
          cg.gain.exponentialRampToValueAtTime(0.001, clickT + 0.09);
          cOsc.connect(cg); cg.connect(dest);
          cOsc.start(clickT); cOsc.stop(clickT + 0.11);
        }
        const cn = ctx.createBufferSource();
        cn.buffer = noiseBuf;
        const chp = ctx.createBiquadFilter(); chp.type = 'highpass'; chp.frequency.value = 2100;
        const cng = ctx.createGain();
        cng.gain.setValueAtTime(0.38, clickT);
        cng.gain.exponentialRampToValueAtTime(0.001, clickT + 0.032);
        cn.connect(chp); chp.connect(cng); cng.connect(dest);
        cn.start(clickT); cn.stop(clickT + 0.045);

        const body = ctx.createOscillator();
        const bg = ctx.createGain();
        body.type = 'sine';
        body.frequency.setValueAtTime(150, clickT);
        body.frequency.exponentialRampToValueAtTime(58, clickT + 0.06);
        bg.gain.setValueAtTime(0.28, clickT);
        bg.gain.exponentialRampToValueAtTime(0.001, clickT + 0.08);
        body.connect(bg); bg.connect(dest);
        body.start(clickT); body.stop(clickT + 0.09);
        break;
      }

      case 'door_bash_chain': {
        // Climax barrage: heavy escalating door slams + straining metallic security chain rattle + wood splinter
        const totalSpan = Math.max(0.9, Math.min(5.5, beatDur || 3.2));
        const stepSec = 0.50;
        const hits = Math.max(2, Math.floor(totalSpan / stepSec));
        for (let i = 0; i < hits; i++) {
          const ht = t + i * stepSec;
          const intensity = Math.min(1.0, 0.76 + (i / Math.max(1, hits - 1)) * 0.24);

          // Heavy door impact sub-thud
          const sub = ctx.createOscillator();
          const sg = ctx.createGain();
          sub.type = 'sine';
          sub.frequency.setValueAtTime(132 - (i % 2) * 10, ht);
          sub.frequency.exponentialRampToValueAtTime(32, ht + 0.22);
          sg.gain.setValueAtTime(0.85 * intensity, ht);
          sg.gain.exponentialRampToValueAtTime(0.001, ht + 0.34);
          sub.connect(sg); sg.connect(dest);
          sub.start(ht); sub.stop(ht + 0.36);

          // Door panel noise slam
          const n = ctx.createBufferSource();
          n.buffer = noiseBuf;
          const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 980;
          const ng = ctx.createGain();
          ng.gain.setValueAtTime(0.56 * intensity, ht);
          ng.gain.exponentialRampToValueAtTime(0.001, ht + 0.20);
          n.connect(lp); lp.connect(ng); ng.connect(dest);
          n.start(ht); n.stop(ht + 0.22);

          // Straining metallic chain links rattling right after slam
          const chainBase = ht + 0.035;
          for (let c = 0; c < 4; c++) {
            const ct = chainBase + c * 0.048;
            const freq = 2680 + ((i * 5 + c * 3) % 7) * 390;
            const co = ctx.createOscillator();
            const cg = ctx.createGain();
            co.type = 'triangle';
            co.frequency.value = freq;
            cg.gain.setValueAtTime(0.001, ct);
            cg.gain.linearRampToValueAtTime(0.14 * intensity * (1 - c * 0.16), ct + 0.004);
            cg.gain.exponentialRampToValueAtTime(0.001, ct + 0.11);
            co.connect(cg); cg.connect(dest);
            co.start(ct); co.stop(ct + 0.12);
          }
          const cn = ctx.createBufferSource();
          cn.buffer = noiseBuf;
          const cbp = ctx.createBiquadFilter(); cbp.type = 'bandpass'; cbp.frequency.value = 3450; cbp.Q.value = 3.2;
          const cng = ctx.createGain();
          cng.gain.setValueAtTime(0.24 * intensity, chainBase);
          cng.gain.exponentialRampToValueAtTime(0.001, chainBase + 0.22);
          cn.connect(cbp); cbp.connect(cng); cng.connect(dest);
          cn.start(chainBase); cn.stop(chainBase + 0.24);

          // Wood-frame splinter crack on alternate heavy impacts
          if (i % 2 === 1) {
            const sp = ctx.createBufferSource();
            sp.buffer = noiseBuf;
            const spf = ctx.createBiquadFilter(); spf.type = 'bandpass'; spf.frequency.value = 1850; spf.Q.value = 4.0;
            const spg = ctx.createGain();
            spg.gain.setValueAtTime(0.22 * intensity, ht + 0.02);
            spg.gain.exponentialRampToValueAtTime(0.001, ht + 0.09);
            sp.connect(spf); spf.connect(spg); spg.connect(dest);
            sp.start(ht + 0.02); sp.stop(ht + 0.11);
          }
        }
        break;
      }

      case 'ui_tick_cascade': {
        // Subtle crisp mechanical electrical relay / breaker clicks (zero arcade melody!)
        const span = Math.min(1.5, Math.max(0.55, (beatDur || 1.5) * 0.65));
        const count = 11;
        const relayBandHz = [740, 860, 680, 920, 780, 1020, 710, 890, 760, 960, 840];
        for (let i = 0; i < count; i++) {
          const frac = i / Math.max(1, count - 1);
          const tt = t + Math.pow(frac, 0.92) * span;
          const isFinal = i === count - 1;

          // Tiny 10ms filtered dark mechanical switch click
          const n = ctx.createBufferSource();
          n.buffer = noiseBuf;
          const bp = ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.value = relayBandHz[i % relayBandHz.length];
          bp.Q.value = 2.8;
          const ng = ctx.createGain();
          ng.gain.setValueAtTime(isFinal ? 0.24 : 0.15, tt);
          ng.gain.exponentialRampToValueAtTime(0.001, tt + (isFinal ? 0.022 : 0.011));
          n.connect(bp); bp.connect(ng); ng.connect(dest);
          n.start(tt); n.stop(tt + (isFinal ? 0.030 : 0.018));

          // Subtle damped solenoid body thump
          const sol = ctx.createOscillator();
          const sg = ctx.createGain();
          sol.type = 'sine';
          sol.frequency.setValueAtTime(isFinal ? 135 : 155, tt);
          sol.frequency.exponentialRampToValueAtTime(isFinal ? 52 : 76, tt + (isFinal ? 0.038 : 0.018));
          sg.gain.setValueAtTime(isFinal ? 0.24 : 0.11, tt);
          sg.gain.exponentialRampToValueAtTime(0.001, tt + (isFinal ? 0.045 : 0.022));
          sol.connect(sg); sg.connect(dest);
          sol.start(tt); sol.stop(tt + (isFinal ? 0.055 : 0.028));
        }
        break;
      }

      // ---- SCHEMA v4.7 SELF-STORAGE SURVIVAL FOLEY (LOCKER BAY 14) ----
      case 'airtag_chime': {
        // Unmistakable AirTag-style sparkling high-pitched 2-tone/arpeggio tracker chirp inside cardboard box
        const bursts = (beatDur || 1.6) >= 1.25 ? 2 : 1;
        const chirpBus = ctx.createGain();
        chirpBus.gain.value = 1.0;

        // Subtle cardboard-box resonance + crisp phone-speaker clarity
        const boxLp = ctx.createBiquadFilter();
        boxLp.type = 'lowpass';
        boxLp.frequency.value = 4600;
        boxLp.Q.value = 1.4;

        const boxDry = ctx.createGain();
        boxDry.gain.value = 0.88;
        const boxDelay = ctx.createDelay(0.05);
        boxDelay.delayTime.value = 0.009;
        const boxWet = ctx.createGain();
        boxWet.gain.value = 0.22;

        chirpBus.connect(boxLp);
        boxLp.connect(boxDry);
        boxDry.connect(dest);
        boxLp.connect(boxDelay);
        boxDelay.connect(boxWet);
        boxWet.connect(dest);

        // Sparkling upward tracker motif: C7 (2093) -> E7 (2637) -> G7 (3136) -> E7 shimmer
        const notes = [
          [0.00, 2093, 0.070, 0.24],
          [0.068, 2637, 0.072, 0.26],
          [0.136, 3136, 0.095, 0.28],
          [0.230, 2637, 0.085, 0.18]
        ];
        for (let b = 0; b < bursts; b++) {
          const bt = t + b * 0.68;
          for (const [off, freq, ndur, amp] of notes) {
            const nt = bt + off;
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, nt);
            osc.frequency.exponentialRampToValueAtTime(freq * 1.008, nt + ndur);
            g.gain.setValueAtTime(0.001, nt);
            g.gain.linearRampToValueAtTime(amp, nt + 0.004);
            g.gain.exponentialRampToValueAtTime(0.001, nt + ndur);
            osc.connect(g); g.connect(chirpBus);
            osc.start(nt); osc.stop(nt + ndur + 0.015);

            // Delicate triangle sparkle overtone
            const ov = ctx.createOscillator();
            const ovg = ctx.createGain();
            ov.type = 'triangle';
            ov.frequency.value = freq;
            ovg.gain.setValueAtTime(0.001, nt);
            ovg.gain.linearRampToValueAtTime(amp * 0.28, nt + 0.004);
            ovg.gain.exponentialRampToValueAtTime(0.001, nt + ndur * 0.85);
            ov.connect(ovg); ovg.connect(chirpBus);
            ov.start(nt); ov.stop(nt + ndur + 0.01);
          }
        }
        break;
      }

      case 'shutter_rattle': {
        // Hollow corrugated sheet-metal roller door impact/scrape + rattling side-track clatter
        // 1. Low sheet-metal panel thump (95 -> 45Hz)
        const thump = ctx.createOscillator();
        const tg = ctx.createGain();
        thump.type = 'sine';
        thump.frequency.setValueAtTime(95, t);
        thump.frequency.exponentialRampToValueAtTime(45, t + 0.24);
        tg.gain.setValueAtTime(0.001, t);
        tg.gain.linearRampToValueAtTime(0.58, t + 0.012);
        tg.gain.exponentialRampToValueAtTime(0.001, t + 0.30);
        thump.connect(tg); tg.connect(dest);
        thump.start(t); thump.stop(t + 0.32);

        const panel2 = ctx.createOscillator();
        const p2g = ctx.createGain();
        panel2.type = 'triangle';
        panel2.frequency.setValueAtTime(118, t);
        panel2.frequency.exponentialRampToValueAtTime(52, t + 0.20);
        p2g.gain.setValueAtTime(0.24, t);
        p2g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
        panel2.connect(p2g); p2g.connect(dest);
        panel2.start(t); panel2.stop(t + 0.26);

        // 2. Metallic bandpass scrape/impact burst (750 -> 2400Hz)
        const scrape = ctx.createBufferSource();
        scrape.buffer = noiseBuf;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(750, t);
        bp.frequency.exponentialRampToValueAtTime(2400, t + 0.22);
        bp.frequency.exponentialRampToValueAtTime(1150, t + 0.42);
        bp.Q.value = 2.2;
        const sg = ctx.createGain();
        sg.gain.setValueAtTime(0.001, t);
        sg.gain.linearRampToValueAtTime(0.46, t + 0.015);
        sg.gain.exponentialRampToValueAtTime(0.001, t + 0.44);
        scrape.connect(bp); bp.connect(sg); sg.connect(dest);
        scrape.start(t); scrape.stop(t + 0.46);

        // Hollow corrugated sheet resonance partials
        for (const [freq, amp] of [[640, 0.11], [1120, 0.09], [1890, 0.07]]) {
          const ro = ctx.createOscillator();
          const rg = ctx.createGain();
          ro.type = 'triangle';
          ro.frequency.setValueAtTime(freq, t);
          ro.frequency.exponentialRampToValueAtTime(freq * 0.96, t + 0.32);
          rg.gain.setValueAtTime(amp, t);
          rg.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
          ro.connect(rg); rg.connect(dest);
          ro.start(t); ro.stop(t + 0.36);
        }

        // 3. Diminishing side-track metallic clatter
        const clatterOffsets = [0.07, 0.15, 0.24, 0.35, 0.47];
        clatterOffsets.forEach((off, idx) => {
          const ct = t + off;
          const decay = 1 - idx * 0.16;
          const cn = ctx.createBufferSource();
          cn.buffer = noiseBuf;
          const cbp = ctx.createBiquadFilter();
          cbp.type = 'bandpass';
          cbp.frequency.value = 1650 + (idx % 3) * 480;
          cbp.Q.value = 4.8;
          const cng = ctx.createGain();
          cng.gain.setValueAtTime(0.28 * decay, ct);
          cng.gain.exponentialRampToValueAtTime(0.001, ct + 0.075);
          cn.connect(cbp); cbp.connect(cng); cng.connect(dest);
          cn.start(ct); cn.stop(ct + 0.09);

          const co = ctx.createOscillator();
          const cog = ctx.createGain();
          co.type = 'triangle';
          co.frequency.value = 2150 + idx * 240;
          cog.gain.setValueAtTime(0.09 * decay, ct);
          cog.gain.exponentialRampToValueAtTime(0.001, ct + 0.065);
          co.connect(cog); cog.connect(dest);
          co.start(ct); co.stop(ct + 0.08);
        });
        break;
      }

      case 'bolt_cutter_snap': {
        // Heavy steel jaws clamping brass padlock -> strained creak -> explosive brass shackle PING/SNAP!
        // Phase 1 (t+0.00): heavy metallic jaw clank
        for (const [freq, amp] of [[1650, 0.18], [2740, 0.14]]) {
          const cl = ctx.createOscillator();
          const clg = ctx.createGain();
          cl.type = 'triangle';
          cl.frequency.value = freq;
          clg.gain.setValueAtTime(0.001, t);
          clg.gain.linearRampToValueAtTime(amp, t + 0.004);
          clg.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
          cl.connect(clg); clg.connect(dest);
          cl.start(t); cl.stop(t + 0.13);
        }
        const jawThud = ctx.createOscillator();
        const jtg = ctx.createGain();
        jawThud.type = 'sine';
        jawThud.frequency.setValueAtTime(165, t);
        jawThud.frequency.exponentialRampToValueAtTime(68, t + 0.07);
        jtg.gain.setValueAtTime(0.32, t);
        jtg.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
        jawThud.connect(jtg); jtg.connect(dest);
        jawThud.start(t); jawThud.stop(t + 0.10);

        // Phase 2 (t+0.13): strained brass/steel bite creak building tension
        const creakStart = t + 0.13;
        const creakDur = 0.32;
        const cr = ctx.createOscillator();
        const crf = ctx.createBiquadFilter();
        const crg = ctx.createGain();
        cr.type = 'sawtooth';
        cr.frequency.setValueAtTime(310, creakStart);
        cr.frequency.exponentialRampToValueAtTime(510, creakStart + creakDur);
        crf.type = 'bandpass';
        crf.frequency.setValueAtTime(1350, creakStart);
        crf.frequency.exponentialRampToValueAtTime(2350, creakStart + creakDur);
        crf.Q.value = 8.0;
        crg.gain.setValueAtTime(0.001, creakStart);
        crg.gain.linearRampToValueAtTime(0.18, creakStart + creakDur * 0.85);
        crg.gain.exponentialRampToValueAtTime(0.001, creakStart + creakDur);
        cr.connect(crf); crf.connect(crg); crg.connect(dest);
        cr.start(creakStart); cr.stop(creakStart + creakDur + 0.02);

        // Phase 3 (t+0.46): EXPLOSIVE high-tension brass shackle PING/SNAP + 3800/5400Hz steel ring-out
        const snapT = t + 0.46;
        // Punchy sub-shock impulse
        const snapSub = ctx.createOscillator();
        const ssg = ctx.createGain();
        snapSub.type = 'sine';
        snapSub.frequency.setValueAtTime(185, snapT);
        snapSub.frequency.exponentialRampToValueAtTime(42, snapT + 0.14);
        ssg.gain.setValueAtTime(0.76, snapT);
        ssg.gain.exponentialRampToValueAtTime(0.001, snapT + 0.22);
        snapSub.connect(ssg); ssg.connect(dest);
        snapSub.start(snapT); snapSub.stop(snapT + 0.24);

        // Razor-sharp crack transient
        const crack = ctx.createBufferSource();
        crack.buffer = noiseBuf;
        const chp = ctx.createBiquadFilter();
        chp.type = 'highpass'; chp.frequency.value = 2300;
        const crkg = ctx.createGain();
        crkg.gain.setValueAtTime(0.72, snapT);
        crkg.gain.exponentialRampToValueAtTime(0.001, snapT + 0.085);
        crack.connect(chp); chp.connect(crkg); crkg.connect(dest);
        crack.start(snapT); crack.stop(snapT + 0.10);

        // High-tension brass/steel ring-out (3800Hz, 4620Hz, 5400Hz)
        for (const [freq, amp, decay] of [[3800, 0.24, 0.52], [5400, 0.20, 0.48], [4620, 0.12, 0.36]]) {
          const ring = ctx.createOscillator();
          const rg = ctx.createGain();
          ring.type = freq === 3800 ? 'sine' : 'triangle';
          ring.frequency.setValueAtTime(freq, snapT);
          ring.frequency.exponentialRampToValueAtTime(freq * 0.992, snapT + decay);
          rg.gain.setValueAtTime(0.001, snapT);
          rg.gain.linearRampToValueAtTime(amp, snapT + 0.002);
          rg.gain.exponentialRampToValueAtTime(0.001, snapT + decay);
          ring.connect(rg); rg.connect(dest);
          ring.start(snapT); ring.stop(snapT + decay + 0.03);
        }

        // Detached brass shackle clinking onto concrete 0.14s later
        const dropT = snapT + 0.14;
        for (const freq of [3120, 4480]) {
          const dr = ctx.createOscillator();
          const drg = ctx.createGain();
          dr.type = 'triangle';
          dr.frequency.value = freq;
          drg.gain.setValueAtTime(0.001, dropT);
          drg.gain.linearRampToValueAtTime(0.11, dropT + 0.003);
          drg.gain.exponentialRampToValueAtTime(0.001, dropT + 0.14);
          dr.connect(drg); drg.connect(dest);
          dr.start(dropT); dr.stop(dropT + 0.16);
        }
        break;
      }

      case 'car_door_lock': {
        // Crisp automotive central-locking solenoid CLACK-CLACK (double mechanical latch pulse)
        for (const [off, f0, f1, amp] of [[0.0, 290, 88, 0.52], [0.068, 360, 108, 0.44]]) {
          const st = t + off;
          const th = ctx.createOscillator();
          const thg = ctx.createGain();
          th.type = 'triangle';
          th.frequency.setValueAtTime(f0, st);
          th.frequency.exponentialRampToValueAtTime(f1, st + 0.048);
          thg.gain.setValueAtTime(0.001, st);
          thg.gain.linearRampToValueAtTime(amp, st + 0.003);
          thg.gain.exponentialRampToValueAtTime(0.001, st + 0.058);
          th.connect(thg); thg.connect(dest);
          th.start(st); th.stop(st + 0.07);

          const clk = ctx.createBufferSource();
          clk.buffer = noiseBuf;
          const bp = ctx.createBiquadFilter();
          bp.type = 'bandpass'; bp.frequency.value = 1850; bp.Q.value = 3.2;
          const cg = ctx.createGain();
          cg.gain.setValueAtTime(amp * 0.72, st);
          cg.gain.exponentialRampToValueAtTime(0.001, st + 0.032);
          clk.connect(bp); bp.connect(cg); cg.connect(dest);
          clk.start(st); clk.stop(st + 0.04);
        }
        break;
      }

      case 'foam_jet_hiss': {
        // Muffled high-pressure car-wash water/foam jet spraying across steel roof & glass
        const dur = Math.min(2.2, Math.max(0.8, beatDur * 0.72));
        const ns = ctx.createBufferSource();
        ns.buffer = noiseBuf;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(720, t);
        bp.frequency.linearRampToValueAtTime(1240, t + dur * 0.45);
        bp.frequency.linearRampToValueAtTime(640, t + dur);
        bp.Q.value = 1.1;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.32, t + 0.14);
        g.gain.setValueAtTime(0.28, t + dur * 0.78);
        g.gain.exponentialRampToValueAtTime(0.001, t + dur);
        ns.connect(bp); bp.connect(g); g.connect(dest);
        ns.start(t); ns.stop(t + dur + 0.05);
        break;
      }

      case 'brush_thump': {
        // Heavy wet rotating bristle drums thumping rhythmically against car roof (4 muffled impacts)
        for (let k = 0; k < 4; k++) {
          const st = t + k * 0.34;
          const sub = ctx.createOscillator();
          const sg = ctx.createGain();
          sub.type = 'sine';
          sub.frequency.setValueAtTime(98 + (k % 2) * 10, st);
          sub.frequency.exponentialRampToValueAtTime(42, st + 0.16);
          sg.gain.setValueAtTime(0.001, st);
          sg.gain.linearRampToValueAtTime(0.46, st + 0.012);
          sg.gain.exponentialRampToValueAtTime(0.001, st + 0.21);
          sub.connect(sg); sg.connect(dest);
          sub.start(st); sub.stop(st + 0.24);

          const slap = ctx.createBufferSource();
          slap.buffer = noiseBuf;
          const lp = ctx.createBiquadFilter();
          lp.type = 'lowpass'; lp.frequency.value = 540;
          const slg = ctx.createGain();
          slg.gain.setValueAtTime(0.24, st);
          slg.gain.exponentialRampToValueAtTime(0.001, st + 0.14);
          slap.connect(lp); lp.connect(slg); slg.connect(dest);
          slap.start(st); slap.stop(st + 0.16);
        }
        break;
      }

      case 'wiper_squeak': {
        // Tense slow wet rubber squeegee dragging across damp window glass (dark resonant friction, NOT cartoonish!)
        const dur = 0.78;
        const osc = ctx.createOscillator();
        const filt = ctx.createBiquadFilter();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(520, t);
        osc.frequency.linearRampToValueAtTime(640, t + 0.28);
        osc.frequency.linearRampToValueAtTime(470, t + dur);
        filt.type = 'bandpass';
        filt.frequency.setValueAtTime(780, t);
        filt.Q.value = 7.5;
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.14, t + 0.08);
        g.gain.setValueAtTime(0.11, t + dur * 0.75);
        g.gain.exponentialRampToValueAtTime(0.001, t + dur);
        osc.connect(filt); filt.connect(g); g.connect(dest);
        osc.start(t); osc.stop(t + dur + 0.04);

        const rub = ctx.createBufferSource();
        rub.buffer = noiseBuf;
        const rbp = ctx.createBiquadFilter();
        rbp.type = 'bandpass'; rbp.frequency.value = 920; rbp.Q.value = 2.5;
        const rg = ctx.createGain();
        rg.gain.setValueAtTime(0.001, t);
        rg.gain.linearRampToValueAtTime(0.10, t + 0.10);
        rg.gain.exponentialRampToValueAtTime(0.001, t + dur);
        rub.connect(rbp); rbp.connect(rg); rg.connect(dest);
        rub.start(t); rub.stop(t + dur + 0.04);
        break;
      }

      case 'rail_wheel_squeak': {
        // Heavy steel clothes-rail casters rolling across oak floorboards + dry metallic friction rasp (ZERO cartoon whistle!)
        const dur = 1.05;
        const roll = ctx.createBufferSource();
        roll.buffer = noiseBuf;
        const rlp = ctx.createBiquadFilter();
        rlp.type = 'bandpass'; rlp.frequency.value = 145; rlp.Q.value = 1.4;
        const rg = ctx.createGain();
        rg.gain.setValueAtTime(0.001, t);
        rg.gain.linearRampToValueAtTime(0.28, t + 0.14);
        rg.gain.linearRampToValueAtTime(0.22, t + 0.65);
        rg.gain.exponentialRampToValueAtTime(0.001, t + dur);
        roll.connect(rlp); rlp.connect(rg); rg.connect(dest);
        roll.start(t); roll.stop(t + dur + 0.05);

        // Gritty steel axle friction & plank-seam thuds (100% noise-based dry metal rasp, never tonal!)
        for (let k = 0; k < 3; k++) {
          const st = t + 0.12 + k * 0.28;
          const grit = ctx.createBufferSource();
          grit.buffer = noiseBuf;
          const gbp = ctx.createBiquadFilter();
          gbp.type = 'bandpass'; gbp.frequency.value = 1950 + k * 140; gbp.Q.value = 9.0;
          const gg = ctx.createGain();
          gg.gain.setValueAtTime(0.001, st);
          gg.gain.linearRampToValueAtTime(0.055, st + 0.025);
          gg.gain.exponentialRampToValueAtTime(0.001, st + 0.14);
          grit.connect(gbp); gbp.connect(gg); gg.connect(dest);
          grit.start(st); grit.stop(st + 0.16);
        }
        break;
      }

      case 'hanger_clink': {
        // Dry metallic wire coat-hangers rattling softly along a chrome bar (short inharmonic pings + metallic brush, zero checkout beep!)
        const clanks = [
          [0.0, 2940, 0.052], [0.055, 4180, 0.038], [0.12, 3420, 0.044]
        ];
        clanks.forEach(([off, f, amp]) => {
          const ct = t + off;
          const n = ctx.createBufferSource();
          n.buffer = noiseBuf;
          const bp = ctx.createBiquadFilter();
          bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = 14;
          const ng = ctx.createGain();
          ng.gain.setValueAtTime(0.001, ct);
          ng.gain.linearRampToValueAtTime(amp, ct + 0.004);
          ng.gain.exponentialRampToValueAtTime(0.0008, ct + 0.075);
          n.connect(bp); bp.connect(ng); ng.connect(dest);
          n.start(ct); n.stop(ct + 0.09);
        });
        break;
      }

      case 'store_chime': {
        // Uncanny polite 2-tone UK department-store assistance bell (G5 -> E5 hollow PA reverb)
        const notes = [[784, 0.0, 0.42], [659.25, 0.28, 0.68]];
        notes.forEach(([freq, off, dur]) => {
          const nt = t + off;
          const osc = ctx.createOscillator();
          const osc2 = ctx.createOscillator();
          const lp = ctx.createBiquadFilter();
          const g = ctx.createGain();
          osc.type = 'sine'; osc.frequency.value = freq;
          osc2.type = 'triangle'; osc2.frequency.value = freq * 2.003;
          lp.type = 'lowpass'; lp.frequency.value = 2100;
          g.gain.setValueAtTime(0.001, nt);
          g.gain.linearRampToValueAtTime(0.22, nt + 0.015);
          g.gain.exponentialRampToValueAtTime(0.001, nt + dur);
          osc.connect(lp); osc2.connect(lp); lp.connect(g); g.connect(dest);
          osc.start(nt); osc.stop(nt + dur + 0.05);
          osc2.start(nt); osc2.stop(nt + dur + 0.05);
        });
        break;
      }

      case 'latch_unlock': {
        // Distinct brass key-in-cylinder sequence: insert click -> 2 pin-tumbler scrapes -> heavy deadbolt clunk!
        // 1. Key insertion click at t
        const ins = ctx.createBufferSource();
        ins.buffer = noiseBuf;
        const ibp = ctx.createBiquadFilter();
        ibp.type = 'bandpass'; ibp.frequency.value = 2850; ibp.Q.value = 3.2;
        const ig = ctx.createGain();
        ig.gain.setValueAtTime(0.001, t);
        ig.gain.linearRampToValueAtTime(0.24, t + 0.01);
        ig.gain.exponentialRampToValueAtTime(0.001, t + 0.065);
        ins.connect(ibp); ibp.connect(ig); ig.connect(dest);
        ins.start(t); ins.stop(t + 0.08);

        // 2. Two gritty brass pin-tumbler grinding turns (t+0.32, t+0.72)
        [0.32, 0.72].forEach((off, idx) => {
          const st = t + off;
          const sc = ctx.createBufferSource();
          sc.buffer = noiseBuf;
          const sbp = ctx.createBiquadFilter();
          sbp.type = 'bandpass';
          sbp.frequency.setValueAtTime(1750 + idx * 240, st);
          sbp.frequency.linearRampToValueAtTime(2900, st + 0.16);
          sbp.Q.value = 6.2;
          const sg = ctx.createGain();
          sg.gain.setValueAtTime(0.001, st);
          sg.gain.linearRampToValueAtTime(0.22, st + 0.03);
          sg.gain.exponentialRampToValueAtTime(0.001, st + 0.21);
          sc.connect(sbp); sbp.connect(sg); sg.connect(dest);
          sc.start(st); sc.stop(st + 0.23);

          const pin = ctx.createOscillator();
          const pg = ctx.createGain();
          pin.type = 'triangle';
          pin.frequency.value = 1920 + idx * 520;
          pg.gain.setValueAtTime(0.001, st + 0.05);
          pg.gain.linearRampToValueAtTime(0.11, st + 0.055);
          pg.gain.exponentialRampToValueAtTime(0.001, st + 0.12);
          pin.connect(pg); pg.connect(dest);
          pin.start(st + 0.05); pin.stop(st + 0.14);
        });

        // 3. Heavy mechanical deadbolt bolt-throw clunk at t+1.15
        const ct = t + 1.15;
        const thud = ctx.createOscillator();
        const tg = ctx.createGain();
        thud.type = 'sine';
        thud.frequency.setValueAtTime(170, ct);
        thud.frequency.exponentialRampToValueAtTime(48, ct + 0.11);
        tg.gain.setValueAtTime(0.46, ct);
        tg.gain.exponentialRampToValueAtTime(0.001, ct + 0.15);
        thud.connect(tg); tg.connect(dest);
        thud.start(ct); thud.stop(ct + 0.17);

        const cl = ctx.createOscillator();
        const cg = ctx.createGain();
        cl.type = 'triangle';
        cl.frequency.setValueAtTime(580, ct);
        cl.frequency.exponentialRampToValueAtTime(160, ct + 0.045);
        cg.gain.setValueAtTime(0.28, ct);
        cg.gain.exponentialRampToValueAtTime(0.001, ct + 0.075);
        cl.connect(cg); cg.connect(dest);
        cl.start(ct); cl.stop(ct + 0.09);
        break;
      }

      case 'eas_alarm': {
        // Retail EAS anti-theft pedestal rapid dual-tone alert pulses (warm-filtered <2400 Hz, zero piercing harshness)
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass'; lp.frequency.value = 2350;
        lp.connect(dest);
        for (let k = 0; k < 5; k++) {
          const bt = t + k * 0.24;
          for (const [off, freq] of [[0, 1480], [0.095, 1180]]) {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, bt + off);
            g.gain.setValueAtTime(0.001, bt + off);
            g.gain.linearRampToValueAtTime(0.20, bt + off + 0.012);
            g.gain.exponentialRampToValueAtTime(0.001, bt + off + 0.088);
            osc.connect(g); g.connect(lp);
            osc.start(bt + off); osc.stop(bt + off + 0.10);
          }
        }
        break;
      }

      case 'fob_click': {
        // Crisp tactile brass shutter fob switch click + distant heavy steel shutter relay clunk
        const snap = ctx.createBufferSource();
        snap.buffer = noiseBuf;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass'; bp.frequency.value = 2600; bp.Q.value = 3.5;
        const sg = ctx.createGain();
        sg.gain.setValueAtTime(0.28, t);
        sg.gain.exponentialRampToValueAtTime(0.001, t + 0.032);
        snap.connect(bp); bp.connect(sg); sg.connect(dest);
        snap.start(t); snap.stop(t + 0.045);

        const tk = ctx.createOscillator();
        const tg = ctx.createGain();
        tk.type = 'square';
        tk.frequency.setValueAtTime(1650, t);
        tk.frequency.exponentialRampToValueAtTime(640, t + 0.028);
        tg.gain.setValueAtTime(0.16, t);
        tg.gain.exponentialRampToValueAtTime(0.001, t + 0.035);
        tk.connect(tg); tg.connect(dest);
        tk.start(t); tk.stop(t + 0.045);

        // Distant heavy motorized shutter relay engage 0.14s later
        const rt = t + 0.14;
        const rel = ctx.createOscillator();
        const rg = ctx.createGain();
        rel.type = 'sine';
        rel.frequency.setValueAtTime(135, rt);
        rel.frequency.exponentialRampToValueAtTime(48, rt + 0.16);
        rg.gain.setValueAtTime(0.001, rt);
        rg.gain.linearRampToValueAtTime(0.36, rt + 0.014);
        rg.gain.exponentialRampToValueAtTime(0.001, rt + 0.19);
        rel.connect(rg); rg.connect(dest);
        rel.start(rt); rel.stop(rt + 0.21);
        break;
      }

      case 'cold_open_boom': {
        // Instant 0.0s attention-lock cinema sub-drop + metallic scrape transient
        const sub = ctx.createOscillator();
        const subG = ctx.createGain();
        sub.type = 'sine';
        sub.frequency.setValueAtTime(118, t);
        sub.frequency.exponentialRampToValueAtTime(34, t + 0.42);
        subG.gain.setValueAtTime(0.001, t);
        subG.gain.linearRampToValueAtTime(0.62, t + 0.012);
        subG.gain.exponentialRampToValueAtTime(0.001, t + 0.56);
        sub.connect(subG); subG.connect(dest);
        sub.start(t); sub.stop(t + 0.6);

        const scrape = ctx.createBufferSource();
        scrape.buffer = noiseBuf;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1900, t);
        bp.frequency.exponentialRampToValueAtTime(420, t + 0.24);
        bp.Q.value = 1.6;
        const sg = ctx.createGain();
        sg.gain.setValueAtTime(0.28, t);
        sg.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
        scrape.connect(bp); bp.connect(sg); sg.connect(dest);
        scrape.start(t); scrape.stop(t + 0.3);
        break;
      }

      case 'roulette_spin_lock':
      case 'roulette_spin_lock_dark': {
        // Warm hollow bongo-drum clap/slap pops per choice + shimmering metallic two-note "ta-TING! / BLING!" lock-in chime
        // Synced 1:1 to drawRouletteSpin (lockP=0.54, 11 card strides, ease power 1.9)
        const isSpin2 = sfx === 'roulette_spin_lock_dark';
        const dur = Math.max(1.2, beatDur || 2.5);
        const lockP = 0.54;
        const totalStrides = 11;
        const spinDur = lockP * dur;
        const lt = t + Math.min(dur - 0.18, spinDur);

        // Shared warm bongo bus (lowpass 3600 Hz, Q=0.7) for thick, woody, organic drum slaps — zero harsh tinny hiss!
        const bongoBus = ctx.createBiquadFilter();
        bongoBus.type = 'lowpass';
        bongoBus.frequency.value = 3600;
        bongoBus.Q.value = 0.7;
        bongoBus.connect(dest);

        // 1. 11 warm hollow bongo-drum slap/pop hits synced 1:1 to each choice passing the center pointer
        for (let ci = 0; ci < totalStrides; ci++) {
          const targetFrac = (ci + 0.5) / totalStrides;
          const u = 1 - Math.pow(Math.max(0.0001, 1 - targetFrac), 1 / 1.9);
          const ct = t + u * spinDur;
          const prog = ci / Math.max(1, totalStrides - 1); // 0 -> 1
          const baseHz = (isSpin2 ? 410 : 375) + prog * 75;

          // Layer A — Hollow bongo membrane fundamental (relaxing skin pitch-drop)
          const mem = ctx.createOscillator();
          const memG = ctx.createGain();
          mem.type = 'sine';
          mem.frequency.setValueAtTime(baseHz * 1.58, ct);
          mem.frequency.exponentialRampToValueAtTime(baseHz, ct + 0.016);
          mem.frequency.exponentialRampToValueAtTime(baseHz * 0.90, ct + 0.055);
          memG.gain.setValueAtTime(0.001, ct);
          memG.gain.linearRampToValueAtTime(0.42 + prog * 0.14, ct + 0.002);
          memG.gain.exponentialRampToValueAtTime(0.001, ct + 0.060);
          mem.connect(memG); memG.connect(bongoBus);
          mem.start(ct); mem.stop(ct + 0.066);

          // Layer B — Hollow wood shell / rim mode
          const shell = ctx.createOscillator();
          const shBp = ctx.createBiquadFilter();
          shBp.type = 'bandpass';
          shBp.frequency.value = baseHz * 2.18;
          shBp.Q.value = 2.0;
          const shG = ctx.createGain();
          shell.type = 'triangle';
          shell.frequency.setValueAtTime(baseHz * 2.45, ct);
          shell.frequency.exponentialRampToValueAtTime(baseHz * 2.08, ct + 0.020);
          shG.gain.setValueAtTime(0.001, ct);
          shG.gain.linearRampToValueAtTime(0.24 + prog * 0.08, ct + 0.0015);
          shG.gain.exponentialRampToValueAtTime(0.001, ct + 0.034);
          shell.connect(shBp); shBp.connect(shG); shG.connect(bongoBus);
          shell.start(ct); shell.stop(ct + 0.040);

          // Layer C — Palm-on-skin slap ("clap on the bongo")
          const slap = ctx.createBufferSource();
          slap.buffer = noiseBuf;
          const slBp = ctx.createBiquadFilter();
          slBp.type = 'bandpass';
          slBp.frequency.value = 1450 + prog * 350;
          slBp.Q.value = 1.5;
          const slG = ctx.createGain();
          slG.gain.setValueAtTime(0.001, ct);
          slG.gain.linearRampToValueAtTime(0.36 + prog * 0.10, ct + 0.0012);
          slG.gain.exponentialRampToValueAtTime(0.001, ct + 0.016);
          slap.connect(slBp); slBp.connect(slG); slG.connect(bongoBus);
          slap.start(ct); slap.stop(ct + 0.022);
        }

        // 2. Lush shimmering metallic two-note "TA-TING! / BLING!" lock-in chime at lt
        // Tiny muted bongo-stop pop arresting the wheel right on the lock
        const stopPop = ctx.createOscillator();
        const stopG = ctx.createGain();
        stopPop.type = 'sine';
        stopPop.frequency.setValueAtTime(280, lt);
        stopPop.frequency.exponentialRampToValueAtTime(160, lt + 0.026);
        stopG.gain.setValueAtTime(0.001, lt);
        stopG.gain.linearRampToValueAtTime(0.20, lt + 0.002);
        stopG.gain.exponentialRampToValueAtTime(0.001, lt + 0.028);
        stopPop.connect(stopG); stopG.connect(bongoBus);
        stopPop.start(lt); stopPop.stop(lt + 0.034);

        // On Spin 2 (What Goes Wrong), anchor the casino "ta-TING! / BLING!" with a deep midnight horror sub-thump!
        if (isSpin2) {
          const subHit = ctx.createOscillator();
          const subHitG = ctx.createGain();
          subHit.type = 'sine';
          subHit.frequency.setValueAtTime(76, lt + 0.075);
          subHit.frequency.exponentialRampToValueAtTime(34, lt + 0.42);
          subHitG.gain.setValueAtTime(0.001, lt + 0.075);
          subHitG.gain.linearRampToValueAtTime(0.42, lt + 0.09);
          subHitG.gain.exponentialRampToValueAtTime(0.001, lt + 0.56);
          subHit.connect(subHitG); subHitG.connect(dest);
          subHit.start(lt + 0.075); subHit.stop(lt + 0.60);
        }

        // Bright crystalline bell bus (highpass 280 Hz — wide open highs!)
        const blingBus = ctx.createBiquadFilter();
        blingBus.type = 'highpass';
        blingBus.frequency.value = 280;
        blingBus.connect(dest);

        // Note 1 — "TA-" lead-in at lt (90ms before "-TING!!")
        const graceNotes = isSpin2
          ? [[987.77, 0.30, 0.15], [1975.53, 0.15, 0.13], [2722.3, 0.085, 0.09]] // B5 + octave + 2.756x bell partial
          : [[880.0, 0.28, 0.15], [1760.0, 0.14, 0.13], [2425.3, 0.08, 0.09]];   // A5 + octave + 2.756x bell partial
        for (const [hz, amp, dec] of graceNotes) {
          const gOsc = ctx.createOscillator();
          const gEnv = ctx.createGain();
          gOsc.type = 'sine';
          gOsc.frequency.setValueAtTime(hz, lt);
          gEnv.gain.setValueAtTime(0.001, lt);
          gEnv.gain.linearRampToValueAtTime(amp, lt + 0.0025);
          gEnv.gain.exponentialRampToValueAtTime(0.001, lt + dec);
          gOsc.connect(gEnv); gEnv.connect(blingBus);
          gOsc.start(lt); gOsc.stop(lt + dec + 0.02);
        }

        // Crisp 4600 Hz metallic mallet ping on "TA-"
        const mallet1 = ctx.createBufferSource();
        mallet1.buffer = noiseBuf;
        const m1Bp = ctx.createBiquadFilter();
        m1Bp.type = 'bandpass'; m1Bp.frequency.value = 4600; m1Bp.Q.value = 2.2;
        const m1G = ctx.createGain();
        m1G.gain.setValueAtTime(0.001, lt);
        m1G.gain.linearRampToValueAtTime(0.18, lt + 0.0012);
        m1G.gain.exponentialRampToValueAtTime(0.001, lt + 0.007);
        mallet1.connect(m1Bp); m1Bp.connect(m1G); m1G.connect(blingBus);
        mallet1.start(lt); mallet1.stop(lt + 0.013);

        // Note 2 — "-TING!! / BLING!!" with micro-detuned chorus shimmer + true metallic bell/coin partials
        const t2 = lt + 0.090;
        const blingChord = isSpin2
          ? [[1479.98, 0.32, 0.85], [1483.8, 0.17, 0.78], [2959.96, 0.19, 0.64], [2964.5, 0.10, 0.56], [4078.8, 0.11, 0.36], [6023.5, 0.06, 0.22]] // F#6 ascending jackpot bling
          : [[1318.51, 0.30, 0.80], [1322.0, 0.16, 0.74], [2637.02, 0.18, 0.60], [2641.5, 0.09, 0.54], [3633.8, 0.10, 0.34], [5366.3, 0.055, 0.20]]; // E6 golden casino bling
        for (const [hz, amp, dec] of blingChord) {
          const bOsc = ctx.createOscillator();
          const bEnv = ctx.createGain();
          bOsc.type = 'sine';
          bOsc.frequency.setValueAtTime(hz, t2);
          bEnv.gain.setValueAtTime(0.001, t2);
          bEnv.gain.linearRampToValueAtTime(amp, t2 + 0.0025);
          bEnv.gain.exponentialRampToValueAtTime(0.001, t2 + dec);
          bOsc.connect(bEnv); bEnv.connect(blingBus);
          bOsc.start(t2); bOsc.stop(t2 + dec + 0.03);
        }

        // Crisp metallic bell-clapper strike at t2 (5400 Hz)
        const clapper = ctx.createBufferSource();
        clapper.buffer = noiseBuf;
        const clBp = ctx.createBiquadFilter();
        clBp.type = 'bandpass'; clBp.frequency.value = 5400; clBp.Q.value = 2.4;
        const clG = ctx.createGain();
        clG.gain.setValueAtTime(0.001, t2);
        clG.gain.linearRampToValueAtTime(0.22, t2 + 0.0015);
        clG.gain.exponentialRampToValueAtTime(0.001, t2 + 0.008);
        clapper.connect(clBp); clBp.connect(clG); clG.connect(blingBus);
        clapper.start(t2); clapper.stop(t2 + 0.015);

        // Gentle warm body anchor underneath at t2 (never burying the bling)
        const sub = ctx.createOscillator();
        const subG = ctx.createGain();
        sub.type = 'sine';
        sub.frequency.setValueAtTime(112, t2);
        sub.frequency.exponentialRampToValueAtTime(46, t2 + 0.25);
        subG.gain.setValueAtTime(0.001, t2);
        subG.gain.linearRampToValueAtTime(isSpin2 ? 0.30 : 0.22, t2 + 0.005);
        subG.gain.exponentialRampToValueAtTime(0.001, t2 + 0.28);
        sub.connect(subG); subG.connect(dest);
        sub.start(t2); sub.stop(t2 + 0.32);
        break;
      }

      case 'cam4_dread_drop': {
        // Restrained A24 horror face-reveal cue: deep muted sub-bass drop + unsettling faint bowed-metal harmonic swell
        const dur = Math.min(2.6, Math.max(1.5, beatDur || 2.4));
        const sub = ctx.createOscillator();
        const subG = ctx.createGain();
        sub.type = 'sine';
        sub.frequency.setValueAtTime(62, t);
        sub.frequency.exponentialRampToValueAtTime(27, t + dur * 0.72);
        subG.gain.setValueAtTime(0.001, t);
        subG.gain.linearRampToValueAtTime(0.68, t + 0.025);
        subG.gain.exponentialRampToValueAtTime(0.001, t + dur);
        sub.connect(subG); subG.connect(dest);
        sub.start(t); sub.stop(t + dur + 0.05);

        // Low room pressure puff on impact
        const puff = ctx.createBufferSource();
        puff.buffer = noiseBuf;
        const pLp = ctx.createBiquadFilter();
        pLp.type = 'lowpass'; pLp.frequency.setValueAtTime(340, t); pLp.frequency.exponentialRampToValueAtTime(95, t + 0.45);
        const pg = ctx.createGain();
        pg.gain.setValueAtTime(0.001, t);
        pg.gain.linearRampToValueAtTime(0.26, t + 0.015);
        pg.gain.exponentialRampToValueAtTime(0.001, t + 0.48);
        puff.connect(pLp); pLp.connect(pg); pg.connect(dest);
        puff.start(t); puff.stop(t + 0.52);

        // Eerie quiet bowed-steel dissonant overtone shimmer (554 Hz + 587 Hz minor-second tension breath)
        for (const [f0, f1, amp] of [[554, 542, 0.055], [587, 594, 0.048], [1108, 1094, 0.022]]) {
          const osc = ctx.createOscillator();
          const bp = ctx.createBiquadFilter();
          const og = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f0, t + 0.04);
          osc.frequency.linearRampToValueAtTime(f1, t + dur);
          bp.type = 'bandpass'; bp.frequency.value = f0; bp.Q.value = 3.5;
          og.gain.setValueAtTime(0.001, t + 0.04);
          og.gain.linearRampToValueAtTime(amp, t + 0.48);
          og.gain.exponentialRampToValueAtTime(0.001, t + dur);
          osc.connect(bp); bp.connect(og); og.connect(dest);
          osc.start(t + 0.04); osc.stop(t + dur + 0.05);
        }
        break;
      }

      case 'glass_thump': {
        // Muffled wet palm slap against thick cold glass cooler door + hollow cooler cavity thud + damp skin-on-glass slide
        const body = ctx.createOscillator();
        const bg = ctx.createGain();
        body.type = 'sine';
        body.frequency.setValueAtTime(108, t);
        body.frequency.exponentialRampToValueAtTime(48, t + 0.18);
        bg.gain.setValueAtTime(0.001, t);
        bg.gain.linearRampToValueAtTime(0.62, t + 0.008);
        bg.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
        body.connect(bg); bg.connect(dest);
        body.start(t); body.stop(t + 0.27);

        // Thick plate-glass resonant mid knock (380 Hz damped ring)
        const pane = ctx.createOscillator();
        const pg = ctx.createGain();
        pane.type = 'triangle';
        pane.frequency.setValueAtTime(390, t);
        pane.frequency.exponentialRampToValueAtTime(260, t + 0.11);
        pg.gain.setValueAtTime(0.001, t);
        pg.gain.linearRampToValueAtTime(0.22, t + 0.005);
        pg.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
        pane.connect(pg); pg.connect(dest);
        pane.start(t); pane.stop(t + 0.16);

        // Sharp wet palm contact slap smack against cold glass
        const slap = ctx.createBufferSource();
        slap.buffer = noiseBuf;
        const sbp = ctx.createBiquadFilter();
        sbp.type = 'bandpass';
        sbp.frequency.setValueAtTime(1250, t);
        sbp.frequency.exponentialRampToValueAtTime(560, t + 0.055);
        sbp.Q.value = 1.4;
        const sg = ctx.createGain();
        sg.gain.setValueAtTime(0.56, t);
        sg.gain.exponentialRampToValueAtTime(0.001, t + 0.070);
        slap.connect(sbp); sbp.connect(sg); sg.connect(dest);
        slap.start(t); slap.stop(t + 0.085);

        // Damp skin-on-cold-glass condensation drag squeak (t+0.14..0.68)
        const drag = ctx.createBufferSource();
        drag.buffer = noiseBuf;
        const dbp = ctx.createBiquadFilter();
        dbp.type = 'bandpass';
        dbp.frequency.setValueAtTime(1480, t + 0.14);
        dbp.frequency.linearRampToValueAtTime(860, t + 0.64);
        dbp.Q.value = 8.5;
        const dg = ctx.createGain();
        dg.gain.setValueAtTime(0.001, t + 0.14);
        dg.gain.linearRampToValueAtTime(0.11, t + 0.26);
        dg.gain.exponentialRampToValueAtTime(0.001, t + 0.68);
        drag.connect(dbp); dbp.connect(dg); dg.connect(dest);
        drag.start(t + 0.14); drag.stop(t + 0.72);
        break;
      }

      case 'crt_alert_buzz': {
        // Realistic CRT security monitor channel-switch click + crisp analog tape static burst + eerie Cam 4 discovery tension swell!
        const rel = ctx.createBufferSource();
        rel.buffer = noiseBuf;
        const rbp = ctx.createBiquadFilter();
        rbp.type = 'bandpass'; rbp.frequency.value = 1520; rbp.Q.value = 2.6;
        const rg = ctx.createGain();
        rg.gain.setValueAtTime(0.001, t);
        rg.gain.linearRampToValueAtTime(0.28, t + 0.004);
        rg.gain.exponentialRampToValueAtTime(0.001, t + 0.050);
        rel.connect(rbp); rbp.connect(rg); rg.connect(dest);
        rel.start(t); rel.stop(t + 0.065);

        const thump = ctx.createOscillator();
        const tg = ctx.createGain();
        thump.type = 'sine';
        thump.frequency.setValueAtTime(110, t);
        thump.frequency.exponentialRampToValueAtTime(38, t + 0.28);
        tg.gain.setValueAtTime(0.001, t);
        tg.gain.linearRampToValueAtTime(0.38, t + 0.012);
        tg.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
        thump.connect(tg); tg.connect(dest);
        thump.start(t); thump.stop(t + 0.46);

        const stN = ctx.createBufferSource();
        stN.buffer = noiseBuf;
        const stBp = ctx.createBiquadFilter();
        stBp.type = 'bandpass'; stBp.frequency.value = 2100; stBp.Q.value = 1.4;
        const stG = ctx.createGain();
        stG.gain.setValueAtTime(0.001, t);
        stG.gain.linearRampToValueAtTime(0.14, t + 0.025);
        stG.gain.exponentialRampToValueAtTime(0.001, t + 0.46);
        stN.connect(stBp); stBp.connect(stG); stG.connect(dest);
        stN.start(t); stN.stop(t + 0.50);

        // Chilling low dissonant Cam 4 discovery swell (73.4 Hz + 77.8 Hz minor-2nd tension)
        const sDur = Math.min(2.0, Math.max(1.1, beatDur || 1.7));
        const sLp = ctx.createBiquadFilter();
        sLp.type = 'lowpass';
        sLp.frequency.setValueAtTime(220, t + 0.06);
        sLp.frequency.linearRampToValueAtTime(420, t + sDur * 0.65);
        sLp.frequency.exponentialRampToValueAtTime(150, t + sDur);
        sLp.connect(dest);
        for (const [hz, amp] of [[73.4, 0.14], [77.8, 0.12], [293.6, 0.032]]) {
          const osc = ctx.createOscillator();
          const og = ctx.createGain();
          osc.type = hz < 100 ? 'sawtooth' : 'sine';
          osc.frequency.setValueAtTime(hz, t + 0.06);
          og.gain.setValueAtTime(0.001, t + 0.06);
          og.gain.linearRampToValueAtTime(amp, t + 0.34);
          og.gain.exponentialRampToValueAtTime(0.001, t + sDur);
          osc.connect(og); og.connect(sLp);
          osc.start(t + 0.06); osc.stop(t + sDur + 0.05);
        }
        break;
      }

      case 'metal_hinge_creak': {
        // Dry, gritty, ominous heavy steel stockroom door hinge groan (filtered metallic friction noise + hollow steel slab weight — ZERO warbly sawtooth vibrato!)
        const dur = Math.min(1.80, Math.max(1.05, (beatDur || 2.1) * 0.76));
        const masterG = ctx.createGain();
        masterG.gain.setValueAtTime(0.001, t);
        masterG.gain.linearRampToValueAtTime(0.95, t + 0.14);
        // Natural two-stage heavy steel door push (initial heave -> brief catch -> slower final drag)
        masterG.gain.linearRampToValueAtTime(0.82, t + dur * 0.44);
        masterG.gain.linearRampToValueAtTime(0.28, t + dur * 0.54);
        masterG.gain.linearRampToValueAtTime(0.92, t + dur * 0.72);
        masterG.gain.exponentialRampToValueAtTime(0.001, t + dur);
        masterG.connect(dest);

        // 1. Primary dry rusty iron knuckle friction scrape (pure band-limited noise, slow monotonic tension drag 380 -> 510 -> 340 Hz)
        const scrape = ctx.createBufferSource();
        scrape.buffer = noiseBuf; scrape.loop = true;
        const sBp = ctx.createBiquadFilter();
        sBp.type = 'bandpass';
        sBp.frequency.setValueAtTime(380, t);
        sBp.frequency.linearRampToValueAtTime(510, t + dur * 0.45);
        sBp.frequency.linearRampToValueAtTime(440, t + dur * 0.65);
        sBp.frequency.linearRampToValueAtTime(320, t + dur);
        sBp.Q.value = 3.2;
        const sLp = ctx.createBiquadFilter();
        sLp.type = 'lowpass'; sLp.frequency.value = 980;
        const sG = ctx.createGain();
        sG.gain.value = 0.48;
        scrape.connect(sBp); sBp.connect(sLp); sLp.connect(sG); sG.connect(masterG);
        scrape.start(t); scrape.stop(t + dur + 0.04);

        // 2. Dry high-grit steel pin whisper (filtered friction noise ONLY, zero oscillator vibrato!)
        const grit = ctx.createBufferSource();
        grit.buffer = noiseBuf; grit.loop = true;
        const gBp = ctx.createBiquadFilter();
        gBp.type = 'bandpass';
        gBp.frequency.setValueAtTime(840, t);
        gBp.frequency.linearRampToValueAtTime(1060, t + dur * 0.48);
        gBp.frequency.linearRampToValueAtTime(760, t + dur);
        gBp.Q.value = 6.2;
        const gG = ctx.createGain();
        gG.gain.setValueAtTime(0.001, t);
        gG.gain.linearRampToValueAtTime(0.24, t + dur * 0.22);
        gG.gain.linearRampToValueAtTime(0.10, t + dur * 0.54);
        gG.gain.linearRampToValueAtTime(0.26, t + dur * 0.74);
        gG.gain.exponentialRampToValueAtTime(0.001, t + dur);
        grit.connect(gBp); gBp.connect(gG); gG.connect(masterG);
        grit.start(t); grit.stop(t + dur + 0.04);

        // 3. Heavy hollow steel door-frame & floor-sweep structural groan (dark low-passed friction + 68->48Hz door mass)
        const bodyN = ctx.createBufferSource();
        bodyN.buffer = noiseBuf; bodyN.loop = true;
        const bLp = ctx.createBiquadFilter();
        bLp.type = 'lowpass'; bLp.frequency.value = 240; bLp.Q.value = 1.6;
        const bG = ctx.createGain();
        bG.gain.value = 0.34;
        bodyN.connect(bLp); bLp.connect(bG); bG.connect(masterG);
        bodyN.start(t); bodyN.stop(t + dur + 0.04);

        const weight = ctx.createOscillator();
        const wLp = ctx.createBiquadFilter();
        const wG = ctx.createGain();
        weight.type = 'triangle';
        weight.frequency.setValueAtTime(74, t);
        weight.frequency.linearRampToValueAtTime(52, t + dur);
        wLp.type = 'lowpass'; wLp.frequency.value = 135;
        wG.gain.setValueAtTime(0.001, t);
        wG.gain.linearRampToValueAtTime(0.22, t + 0.20);
        wG.gain.exponentialRampToValueAtTime(0.001, t + dur);
        weight.connect(wLp); wLp.connect(wG); wG.connect(masterG);
        weight.start(t); weight.stop(t + dur + 0.04);
        break;
      }

      case 'radio_squelch': {
        // Crisp VHF emergency radio static burst + squelch tail click
        const stat = ctx.createBufferSource();
        stat.buffer = noiseBuf;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1400, t);
        bp.Q.value = 2.2;
        const sg = ctx.createGain();
        sg.gain.setValueAtTime(0.001, t);
        sg.gain.linearRampToValueAtTime(0.22, t + 0.012);
        sg.gain.setValueAtTime(0.18, t + 0.13);
        sg.gain.exponentialRampToValueAtTime(0.001, t + 0.175);
        stat.connect(bp); bp.connect(sg); sg.connect(dest);
        stat.start(t); stat.stop(t + 0.19);

        const tail = ctx.createOscillator();
        const tg = ctx.createGain();
        tail.type = 'sine';
        tail.frequency.setValueAtTime(1180, t + 0.15);
        tail.frequency.exponentialRampToValueAtTime(760, t + 0.19);
        tg.gain.setValueAtTime(0.001, t + 0.15);
        tg.gain.linearRampToValueAtTime(0.11, t + 0.156);
        tg.gain.exponentialRampToValueAtTime(0.001, t + 0.195);
        tail.connect(tg); tg.connect(dest);
        tail.start(t + 0.15); tail.stop(t + 0.21);
        break;
      }

      case 'alert_siren': {
        // Realistic muffled late-night smartphone vibration + soft two-note warm chime (zero harsh synth buzz!)
        for (let k = 0; k < 2; k++) {
          const st = t + k * 0.42;
          // Muffled table buzz
          const buzz = ctx.createOscillator();
          const bLp = ctx.createBiquadFilter();
          const bg = ctx.createGain();
          buzz.type = 'sawtooth';
          buzz.frequency.setValueAtTime(118, st);
          bLp.type = 'lowpass'; bLp.frequency.value = 340;
          bg.gain.setValueAtTime(0.001, st);
          bg.gain.linearRampToValueAtTime(0.11, st + 0.02);
          bg.gain.setValueAtTime(0.09, st + 0.24);
          bg.gain.exponentialRampToValueAtTime(0.001, st + 0.30);
          buzz.connect(bLp); bLp.connect(bg); bg.connect(dest);
          buzz.start(st); buzz.stop(st + 0.32);

          // Soft warm marimba-like call tone
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.type = 'sine';
          o.frequency.setValueAtTime(k === 0 ? 523.25 : 659.25, st + 0.02);
          g.gain.setValueAtTime(0.001, st + 0.02);
          g.gain.linearRampToValueAtTime(0.11, st + 0.04);
          g.gain.exponentialRampToValueAtTime(0.001, st + 0.34);
          o.connect(g); g.connect(dest);
          o.start(st + 0.02); o.stop(st + 0.36);
        }
        break;
      }

      case 'stamp_slam': {
        // Deep 62Hz muffled cinema sub-thump + dark minor piano-like low dissonance (zero white-noise static puff!)
        const th = ctx.createOscillator();
        const thg = ctx.createGain();
        th.type = 'sine';
        th.frequency.setValueAtTime(125, t);
        th.frequency.exponentialRampToValueAtTime(44, t + 0.22);
        thg.gain.setValueAtTime(0.001, t);
        thg.gain.linearRampToValueAtTime(0.46, t + 0.008);
        thg.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
        th.connect(thg); thg.connect(dest);
        th.start(t); th.stop(t + 0.30);

        for (const [hz, amp] of [[110, 0.10], [116.5, 0.08]]) {
          const d = ctx.createOscillator();
          const lp = ctx.createBiquadFilter();
          const dg = ctx.createGain();
          d.type = 'triangle';
          d.frequency.setValueAtTime(hz, t);
          lp.type = 'lowpass'; lp.frequency.value = 480;
          dg.gain.setValueAtTime(0.001, t);
          dg.gain.linearRampToValueAtTime(amp, t + 0.01);
          dg.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
          d.connect(lp); lp.connect(dg); dg.connect(dest);
          d.start(t); d.stop(t + 0.40);
        }
        break;
      }

      case 'countdown_tick': {
        // Crisp loud mechanical stopwatch click + punchy double-heartbeat thump for urgent countdown tension!
        const tk = ctx.createOscillator();
        const tkg = ctx.createGain();
        tk.type = 'square';
        tk.frequency.setValueAtTime(2100, t);
        tk.frequency.exponentialRampToValueAtTime(760, t + 0.022);
        const tkLp = ctx.createBiquadFilter();
        tkLp.type = 'bandpass'; tkLp.frequency.value = 1950; tkLp.Q.value = 2.0;
        tkg.gain.setValueAtTime(0.001, t);
        tkg.gain.linearRampToValueAtTime(0.32, t + 0.003);
        tkg.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
        tk.connect(tkLp); tkLp.connect(tkg); tkg.connect(dest);
        tk.start(t); tk.stop(t + 0.055);

        const click = ctx.createBufferSource();
        click.buffer = noiseBuf;
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass'; hp.frequency.value = 3400;
        const cg = ctx.createGain();
        cg.gain.setValueAtTime(0.24, t);
        cg.gain.exponentialRampToValueAtTime(0.001, t + 0.018);
        click.connect(hp); hp.connect(cg); cg.connect(dest);
        click.start(t); click.stop(t + 0.025);

        for (const [off, f0, amp] of [[0, 92, 0.38], [0.22, 76, 0.24]]) {
          const hb = ctx.createOscillator();
          const hbg = ctx.createGain();
          hb.type = 'sine';
          hb.frequency.setValueAtTime(f0, t + off);
          hb.frequency.exponentialRampToValueAtTime(36, t + off + 0.14);
          hbg.gain.setValueAtTime(0.001, t + off);
          hbg.gain.linearRampToValueAtTime(amp, t + off + 0.01);
          hbg.gain.exponentialRampToValueAtTime(0.001, t + off + 0.17);
          hb.connect(hbg); hbg.connect(dest);
          hb.start(t + off); hb.stop(t + off + 0.19);
        }
        // Subtle low-end resonant tension tail so the 5-second countdown carries eerie weight
        const tail = ctx.createOscillator();
        const tg = ctx.createGain();
        tail.type = 'sine';
        tail.frequency.setValueAtTime(64, t + 0.12);
        tail.frequency.exponentialRampToValueAtTime(40, t + 0.48);
        tg.gain.setValueAtTime(0.001, t + 0.12);
        tg.gain.linearRampToValueAtTime(0.08, t + 0.15);
        tg.gain.exponentialRampToValueAtTime(0.001, t + 0.48);
        tail.connect(tg); tg.connect(dest);
        tail.start(t + 0.12); tail.stop(t + 0.50);
        break;
      }

      case 'badge_beep_unlock': {
        // Authentic hospital RFID card-reader dual access beep (2640Hz -> 3120Hz) + heavy electromagnetic mag-lock bolt release thunk!
        const beepLp = ctx.createBiquadFilter();
        beepLp.type = 'lowpass';
        beepLp.frequency.value = 3800;
        beepLp.connect(dest);

        for (const [off, hz, durB, amp] of [[0.0, 2640, 0.068, 0.24], [0.095, 3120, 0.095, 0.28]]) {
          const bt = t + off;
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(hz, bt);
          g.gain.setValueAtTime(0.001, bt);
          g.gain.linearRampToValueAtTime(amp, bt + 0.004);
          g.gain.setValueAtTime(amp * 0.9, bt + durB * 0.72);
          g.gain.exponentialRampToValueAtTime(0.001, bt + durB);
          osc.connect(g); g.connect(beepLp);
          osc.start(bt); osc.stop(bt + durB + 0.015);
        }

        // Heavy electromagnetic steel mag-lock solenoid release clunk (0.24s after swipe)
        const mt = t + 0.24;
        const thud = ctx.createOscillator();
        const thudG = ctx.createGain();
        thud.type = 'sine';
        thud.frequency.setValueAtTime(128, mt);
        thud.frequency.exponentialRampToValueAtTime(42, mt + 0.16);
        thudG.gain.setValueAtTime(0.001, mt);
        thudG.gain.linearRampToValueAtTime(0.56, mt + 0.006);
        thudG.gain.exponentialRampToValueAtTime(0.001, mt + 0.22);
        thud.connect(thudG); thudG.connect(dest);
        thud.start(mt); thud.stop(mt + 0.25);

        const clack = ctx.createBufferSource();
        clack.buffer = noiseBuf;
        const cBp = ctx.createBiquadFilter();
        cBp.type = 'bandpass'; cBp.frequency.value = 1180; cBp.Q.value = 2.4;
        const cG = ctx.createGain();
        cG.gain.setValueAtTime(0.46, mt);
        cG.gain.exponentialRampToValueAtTime(0.001, mt + 0.085);
        clack.connect(cBp); cBp.connect(cG); cG.connect(dest);
        clack.start(mt); clack.stop(mt + 0.11);

        // Short tiled concrete hallway metallic tail on mag-lock drop
        const tail = ctx.createBufferSource();
        tail.buffer = noiseBuf;
        const tBp = ctx.createBiquadFilter();
        tBp.type = 'bandpass'; tBp.frequency.value = 640; tBp.Q.value = 3.0;
        const tG = ctx.createGain();
        tG.gain.setValueAtTime(0.001, mt + 0.025);
        tG.gain.linearRampToValueAtTime(0.14, mt + 0.05);
        tG.gain.exponentialRampToValueAtTime(0.001, mt + 0.34);
        tail.connect(tBp); tBp.connect(tG); tG.connect(dest);
        tail.start(mt + 0.02); tail.stop(mt + 0.38);
        break;
      }

      case 'power_breaker_drop': {
        // Heavy hotel main-panel breaker slam + descending fluorescent/HVAC power-down wind-down + distant emergency relay click!
        const bt = t + 0.14;
        // 1. Heavy metallic switchgear slam + deep chest contactor thump
        const thump = ctx.createOscillator();
        const thG = ctx.createGain();
        thump.type = 'sine';
        thump.frequency.setValueAtTime(148, bt);
        thump.frequency.exponentialRampToValueAtTime(38, bt + 0.22);
        thG.gain.setValueAtTime(0.001, bt);
        thG.gain.linearRampToValueAtTime(0.68, bt + 0.006);
        thG.gain.exponentialRampToValueAtTime(0.001, bt + 0.28);
        thump.connect(thG); thG.connect(dest);
        thump.start(bt); thump.stop(bt + 0.31);

        const clack = ctx.createBufferSource();
        clack.buffer = noiseBuf;
        const cBp = ctx.createBiquadFilter();
        cBp.type = 'bandpass'; cBp.frequency.value = 1320; cBp.Q.value = 2.0;
        const cG = ctx.createGain();
        cG.gain.setValueAtTime(0.56, bt);
        cG.gain.exponentialRampToValueAtTime(0.001, bt + 0.095);
        clack.connect(cBp); cBp.connect(cG); cG.connect(dest);
        clack.start(bt); clack.stop(bt + 0.12);

        // 2. Smooth descending lobby HVAC & ballast power-down whine (310Hz -> 52Hz)
        const wdLp = ctx.createBiquadFilter();
        wdLp.type = 'lowpass'; wdLp.frequency.value = 460;
        wdLp.connect(dest);
        for (const [type, f0, f1, amp] of [['triangle', 295, 52, 0.22], ['sine', 148, 36, 0.26]]) {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = type;
          osc.frequency.setValueAtTime(f0, bt + 0.01);
          osc.frequency.exponentialRampToValueAtTime(f1, bt + 0.88);
          g.gain.setValueAtTime(0.001, bt);
          g.gain.linearRampToValueAtTime(amp, bt + 0.03);
          g.gain.exponentialRampToValueAtTime(0.001, bt + 0.94);
          osc.connect(g); g.connect(wdLp);
          osc.start(bt); osc.stop(bt + 0.98);
        }

        // 3. Distant emergency exit-lamp relay click (+0.52s)
        const rt = bt + 0.52;
        const rel = ctx.createBufferSource();
        rel.buffer = noiseBuf;
        const rBp = ctx.createBiquadFilter();
        rBp.type = 'bandpass'; rBp.frequency.value = 2100; rBp.Q.value = 4.0;
        const rG = ctx.createGain();
        rG.gain.setValueAtTime(0.24, rt);
        rG.gain.exponentialRampToValueAtTime(0.001, rt + 0.032);
        rel.connect(rBp); rBp.connect(rG); rG.connect(dest);
        rel.start(rt); rel.stop(rt + 0.045);
        break;
      }

      case 'phone_ring_desk': {
        // Authentic hotel PBX single ring -> mechanical handset pickup clack (+0.82s) -> eerie open telephone line static & subtle crackle!
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass'; bp.frequency.value = 1120; bp.Q.value = 1.4;
        bp.connect(dest);

        // 1. Crisp vintage commercial hotel PBX ring burst (0.04s -> 0.64s)
        {
          const rt = t + 0.04;
          const ringDur = 0.60;
          const burstBus = ctx.createGain();
          burstBus.gain.setValueAtTime(0.001, rt);
          burstBus.gain.linearRampToValueAtTime(0.46, rt + 0.018);
          burstBus.gain.setValueAtTime(0.44, rt + ringDur - 0.04);
          burstBus.gain.exponentialRampToValueAtTime(0.001, rt + ringDur);

          const amGain = ctx.createGain();
          amGain.gain.value = 0.62;
          const lfo = ctx.createOscillator();
          const lfoG = ctx.createGain();
          lfo.type = 'sine';
          lfo.frequency.value = 20;
          lfoG.gain.value = 0.36;
          lfo.connect(lfoG); lfoG.connect(amGain.gain);
          amGain.connect(burstBus);
          burstBus.connect(bp);
          lfo.start(rt); lfo.stop(rt + ringDur + 0.04);

          for (const [hz, amp, type] of [[440, 0.34, 'sine'], [480, 0.32, 'sine'], [1340, 0.16, 'triangle'], [1820, 0.09, 'sine']]) {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = type;
            osc.frequency.value = hz;
            g.gain.value = amp;
            osc.connect(g); g.connect(amGain);
            osc.start(rt); osc.stop(rt + ringDur + 0.04);
          }
        }

        // 2. Crisp physical plastic/cradle handset pickup clack at +0.80s
        const pt = t + 0.80;
        const pk = ctx.createBufferSource();
        pk.buffer = noiseBuf;
        const pkBp = ctx.createBiquadFilter();
        pkBp.type = 'bandpass'; pkBp.frequency.value = 1650; pkBp.Q.value = 2.2;
        const pkG = ctx.createGain();
        pkG.gain.setValueAtTime(0.56, pt);
        pkG.gain.exponentialRampToValueAtTime(0.001, pt + 0.048);
        pk.connect(pkBp); pkBp.connect(pkG); pkG.connect(dest);
        pk.start(pt); pk.stop(pt + 0.065);

        const pkThud = ctx.createOscillator();
        const pkThG = ctx.createGain();
        pkThud.type = 'sine';
        pkThud.frequency.setValueAtTime(220, pt);
        pkThud.frequency.exponentialRampToValueAtTime(85, pt + 0.04);
        pkThG.gain.setValueAtTime(0.32, pt);
        pkThG.gain.exponentialRampToValueAtTime(0.001, pt + 0.045);
        pkThud.connect(pkThG); pkThG.connect(dest);
        pkThud.start(pt); pkThud.stop(pt + 0.055);

        // 3. Eerie open telephone line static hiss + subtle analog crackle (smooth 2350Hz telephone roll-off & clean fade-out)
        const st0 = t + 0.85;
        const stDur = 1.50;
        const stat = ctx.createBufferSource();
        stat.buffer = noiseBuf; stat.loop = true;
        const stHp = ctx.createBiquadFilter(); stHp.type = 'highpass'; stHp.frequency.value = 520;
        const stLp = ctx.createBiquadFilter(); stLp.type = 'lowpass'; stLp.frequency.value = 2350; stLp.Q.value = 1.1;
        const stG = ctx.createGain();
        stG.gain.setValueAtTime(0.001, st0);
        stG.gain.linearRampToValueAtTime(0.17, st0 + 0.08);
        stG.gain.setValueAtTime(0.155, st0 + stDur - 0.22);
        stG.gain.exponentialRampToValueAtTime(0.001, st0 + stDur);
        stat.connect(stHp); stHp.connect(stLp); stLp.connect(stG); stG.connect(dest);
        stat.start(st0); stat.stop(st0 + stDur + 0.04);

        // Subtle intermittent analog phone-line crackle spikes inside the static
        for (const crOff of [0.18, 0.56, 0.94, 1.24]) {
          const ct = st0 + crOff;
          const cr = ctx.createBufferSource();
          cr.buffer = noiseBuf;
          const crBp = ctx.createBiquadFilter(); crBp.type = 'bandpass'; crBp.frequency.value = 2200; crBp.Q.value = 3.2;
          const crG = ctx.createGain();
          crG.gain.setValueAtTime(0.34, ct);
          crG.gain.exponentialRampToValueAtTime(0.001, ct + 0.024);
          cr.connect(crBp); crBp.connect(crG); crG.connect(dest);
          cr.start(ct); cr.stop(ct + 0.032);
        }
        break;
      }

      case 'elevator_bell_ding': {
        // Mechanical cable hum + soft shaft descent -> warm vintage brass hotel elevator arrival chime "DING!" synced to needle landing on L!
        // 1. Subtle mechanical elevator motor/cable descent (0.0s -> 1.55s)
        const cabLp = ctx.createBiquadFilter();
        cabLp.type = 'lowpass'; cabLp.frequency.value = 340;
        cabLp.connect(dest);
        const motor = ctx.createOscillator();
        const mG = ctx.createGain();
        motor.type = 'triangle';
        motor.frequency.setValueAtTime(98, t);
        motor.frequency.linearRampToValueAtTime(72, t + 1.48);
        mG.gain.setValueAtTime(0.001, t);
        mG.gain.linearRampToValueAtTime(0.16, t + 0.18);
        mG.gain.setValueAtTime(0.14, t + 1.32);
        mG.gain.exponentialRampToValueAtTime(0.001, t + 1.56);
        motor.connect(mG); mG.connect(cabLp);
        motor.start(t); motor.stop(t + 1.62);

        // 2. Mechanical relay clunk right before arrival bell (+1.48s)
        const clt = t + 1.48;
        const cl = ctx.createBufferSource();
        cl.buffer = noiseBuf;
        const clBp = ctx.createBiquadFilter();
        clBp.type = 'bandpass'; clBp.frequency.value = 820; clBp.Q.value = 2.6;
        const clG = ctx.createGain();
        clG.gain.setValueAtTime(0.28, clt);
        clG.gain.exponentialRampToValueAtTime(0.001, clt + 0.065);
        cl.connect(clBp); clBp.connect(clG); clG.connect(dest);
        cl.start(clt); cl.stop(clt + 0.08);

        // 3. Authentic resonant brass hotel lobby tubular bell "DING!" (+1.58s)
        const dt = t + 1.58;
        const bellLp = ctx.createBiquadFilter();
        bellLp.type = 'lowpass'; bellLp.frequency.value = 4600;
        bellLp.connect(dest);
        for (const [hz, amp, decay] of [
          [880, 0.34, 1.05],
          [1318.5, 0.16, 0.72],
          [2217.5, 0.08, 0.42],
          [3520, 0.035, 0.22],
        ]) {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(hz, dt);
          g.gain.setValueAtTime(0.001, dt);
          g.gain.linearRampToValueAtTime(amp, dt + 0.005);
          g.gain.exponentialRampToValueAtTime(0.001, dt + decay);
          osc.connect(g); g.connect(bellLp);
          osc.start(dt); osc.stop(dt + decay + 0.05);
        }
        break;
      }

      case 'car_pullup_brakes': {
        // Wet tires rolling on midnight rain asphalt slowing to a stop + damped hydraulic brake settle + soft sedan idle purr
        const dur = Math.min(1.85, Math.max(0.95, beatDur || 1.4));
        const tire = ctx.createBufferSource();
        tire.buffer = noiseBuf; tire.loop = true;
        const tireHp = ctx.createBiquadFilter(); tireHp.type = 'highpass'; tireHp.frequency.value = 340;
        const tireLp = ctx.createBiquadFilter(); tireLp.type = 'lowpass';
        tireLp.frequency.setValueAtTime(1680, t);
        tireLp.frequency.exponentialRampToValueAtTime(420, t + dur * 0.78);
        const tireG = ctx.createGain();
        tireG.gain.setValueAtTime(0.001, t);
        tireG.gain.linearRampToValueAtTime(0.32, t + 0.14);
        tireG.gain.linearRampToValueAtTime(0.24, t + dur * 0.56);
        tireG.gain.exponentialRampToValueAtTime(0.001, t + dur * 0.85);
        tire.connect(tireHp); tireHp.connect(tireLp); tireLp.connect(tireG); tireG.connect(dest);
        tire.start(t); tire.stop(t + dur + 0.05);

        // Restrained damp brake-pad groan right as sedan halts at curb
        const brkT = t + dur * 0.44;
        const brkOsc = ctx.createOscillator();
        const brkBp = ctx.createBiquadFilter();
        const brkG = ctx.createGain();
        brkOsc.type = 'triangle';
        brkOsc.frequency.setValueAtTime(310, brkT);
        brkOsc.frequency.exponentialRampToValueAtTime(185, brkT + 0.34);
        brkBp.type = 'bandpass'; brkBp.frequency.value = 260; brkBp.Q.value = 2.4;
        brkG.gain.setValueAtTime(0.001, brkT);
        brkG.gain.linearRampToValueAtTime(0.16, brkT + 0.05);
        brkG.gain.exponentialRampToValueAtTime(0.001, brkT + 0.36);
        brkOsc.connect(brkBp); brkBp.connect(brkG); brkG.connect(dest);
        brkOsc.start(brkT); brkOsc.stop(brkT + 0.40);

        // Low suspension settle thump + brief warm idling exhaust hum
        const thump = ctx.createOscillator();
        const thG = ctx.createGain();
        thump.type = 'sine';
        thump.frequency.setValueAtTime(76, brkT + 0.24);
        thump.frequency.exponentialRampToValueAtTime(34, brkT + 0.48);
        thG.gain.setValueAtTime(0.001, brkT + 0.24);
        thG.gain.linearRampToValueAtTime(0.36, brkT + 0.26);
        thG.gain.exponentialRampToValueAtTime(0.001, brkT + 0.52);
        thump.connect(thG); thG.connect(dest);
        thump.start(brkT + 0.24); thump.stop(brkT + 0.56);
        break;
      }

      case 'car_door_open': {
        // Automotive exterior handle unlatch click + rubber weatherstrip seal release + damped heavy sedan door swing
        const click = ctx.createBufferSource();
        click.buffer = noiseBuf;
        const cBp = ctx.createBiquadFilter(); cBp.type = 'bandpass'; cBp.frequency.value = 1480; cBp.Q.value = 3.6;
        const cG = ctx.createGain();
        cG.gain.setValueAtTime(0.46, t);
        cG.gain.exponentialRampToValueAtTime(0.001, t + 0.048);
        click.connect(cBp); cBp.connect(cG); cG.connect(dest);
        click.start(t); click.stop(t + 0.06);

        // Mechanical latch unhook secondary clack (+0.075s)
        const unhook = ctx.createBufferSource();
        unhook.buffer = noiseBuf;
        const uBp = ctx.createBiquadFilter(); uBp.type = 'bandpass'; uBp.frequency.value = 760; uBp.Q.value = 2.4;
        const uG = ctx.createGain();
        uG.gain.setValueAtTime(0.42, t + 0.075);
        uG.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
        unhook.connect(uBp); uBp.connect(uG); uG.connect(dest);
        unhook.start(t + 0.075); unhook.stop(t + 0.18);

        // Heavy hollow door body thump + weatherstrip air peel (+0.11s -> +0.58s)
        const body = ctx.createOscillator();
        const bG = ctx.createGain();
        body.type = 'sine';
        body.frequency.setValueAtTime(118, t + 0.08);
        body.frequency.exponentialRampToValueAtTime(44, t + 0.26);
        bG.gain.setValueAtTime(0.001, t + 0.08);
        bG.gain.linearRampToValueAtTime(0.38, t + 0.095);
        bG.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
        body.connect(bG); bG.connect(dest);
        body.start(t + 0.08); body.stop(t + 0.30);

        const swing = ctx.createBufferSource();
        swing.buffer = noiseBuf;
        const sBp = ctx.createBiquadFilter(); sBp.type = 'bandpass';
        sBp.frequency.setValueAtTime(340, t + 0.12);
        sBp.frequency.linearRampToValueAtTime(560, t + 0.44);
        sBp.Q.value = 2.8;
        const sG = ctx.createGain();
        sG.gain.setValueAtTime(0.001, t + 0.12);
        sG.gain.linearRampToValueAtTime(0.18, t + 0.24);
        sG.gain.exponentialRampToValueAtTime(0.001, t + 0.56);
        swing.connect(sBp); sBp.connect(sG); sG.connect(dest);
        swing.start(t + 0.12); swing.stop(t + 0.60);

        // Warm muffled sedan engine idle rumble audible once door cracks ajar (+0.18s -> +1.55s)
        const idleDur = Math.min(1.65, Math.max(0.95, beatDur || 1.25));
        const idleBus = ctx.createGain();
        idleBus.gain.setValueAtTime(0.001, t + 0.16);
        idleBus.gain.linearRampToValueAtTime(0.32, t + 0.34);
        idleBus.gain.setValueAtTime(0.28, t + idleDur * 0.72);
        idleBus.gain.exponentialRampToValueAtTime(0.001, t + idleDur + 0.25);
        const idleLp = ctx.createBiquadFilter();
        idleLp.type = 'lowpass'; idleLp.frequency.value = 180;
        const idleLfo = ctx.createOscillator();
        const idleLfoG = ctx.createGain();
        idleLfo.type = 'sine'; idleLfo.frequency.value = 13.5;
        idleLfoG.gain.value = 0.08;
        idleLfo.connect(idleLfoG); idleLfoG.connect(idleBus.gain);
        idleLfo.start(t + 0.16); idleLfo.stop(t + idleDur + 0.30);
        for (const [itype, ihz, iamp] of [['sawtooth', 54, 0.36], ['triangle', 108, 0.22]]) {
          const io = ctx.createOscillator();
          const iog = ctx.createGain();
          io.type = itype; io.frequency.value = ihz;
          iog.gain.value = iamp;
          io.connect(iog); iog.connect(idleLp);
          io.start(t + 0.16); io.stop(t + idleDur + 0.30);
        }
        idleLp.connect(idleBus); idleBus.connect(dest);
        break;
      }

      case 'car_door_shove': {
        // Interior passenger door shove: crisp latch pop (0.00s) -> wet metallic hinge creak & air sweep (0.06s..0.44s) -> crisp hollow door-check stop clunk (0.45s)!
        const pop = ctx.createBufferSource();
        pop.buffer = noiseBuf;
        const pBp = ctx.createBiquadFilter(); pBp.type = 'bandpass'; pBp.frequency.value = 1650; pBp.Q.value = 4.2;
        const pG = ctx.createGain();
        pG.gain.setValueAtTime(0.38, t);
        pG.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
        pop.connect(pBp); pBp.connect(pG); pG.connect(dest);
        pop.start(t); pop.stop(t + 0.055);

        // Wet metallic door hinge creak-groan sweeping smoothly across 0.06s..0.42s
        const crk = ctx.createOscillator();
        const crkFm = ctx.createOscillator();
        const crkFmG = ctx.createGain();
        const crkBp = ctx.createBiquadFilter();
        const crkG = ctx.createGain();
        crk.type = 'sawtooth';
        crk.frequency.setValueAtTime(225, t + 0.06);
        crk.frequency.linearRampToValueAtTime(340, t + 0.24);
        crk.frequency.linearRampToValueAtTime(270, t + 0.43);
        crkFm.type = 'sine'; crkFm.frequency.value = 31;
        crkFmG.gain.value = 26;
        crkFm.connect(crkFmG); crkFmG.connect(crk.frequency);
        crkBp.type = 'bandpass'; crkBp.frequency.value = 620; crkBp.Q.value = 4.5;
        crkG.gain.setValueAtTime(0.001, t + 0.06);
        crkG.gain.linearRampToValueAtTime(0.16, t + 0.14);
        crkG.gain.exponentialRampToValueAtTime(0.001, t + 0.44);
        crk.connect(crkBp); crkBp.connect(crkG); crkG.connect(dest);
        crk.start(t + 0.06); crk.stop(t + 0.46);
        crkFm.start(t + 0.06); crkFm.stop(t + 0.46);

        // Fast swinging wet rain/air whoosh (0.08s..0.44s)
        const sw = ctx.createBufferSource();
        sw.buffer = noiseBuf;
        const swBp = ctx.createBiquadFilter(); swBp.type = 'bandpass';
        swBp.frequency.setValueAtTime(320, t + 0.08);
        swBp.frequency.linearRampToValueAtTime(720, t + 0.42);
        swBp.Q.value = 2.4;
        const swG = ctx.createGain();
        swG.gain.setValueAtTime(0.001, t + 0.08);
        swG.gain.linearRampToValueAtTime(0.24, t + 0.24);
        swG.gain.exponentialRampToValueAtTime(0.001, t + 0.46);
        sw.connect(swBp); swBp.connect(swG); swG.connect(dest);
        sw.start(t + 0.08); sw.stop(t + 0.48);

        // Crisp metallic door-check full-open stop clunk at +0.44s (hollow chassis stop, NOT heavy closing slam!)
        const chk = ctx.createBufferSource();
        chk.buffer = noiseBuf;
        const chkBp = ctx.createBiquadFilter(); chkBp.type = 'bandpass'; chkBp.frequency.value = 920; chkBp.Q.value = 5.5;
        const chkG = ctx.createGain();
        chkG.gain.setValueAtTime(0.46, t + 0.44);
        chkG.gain.exponentialRampToValueAtTime(0.001, t + 0.56);
        chk.connect(chkBp); chkBp.connect(chkG); chkG.connect(dest);
        chk.start(t + 0.44); chk.stop(t + 0.58);

        const stopBody = ctx.createOscillator();
        const sbG = ctx.createGain();
        stopBody.type = 'triangle';
        stopBody.frequency.setValueAtTime(148, t + 0.44);
        stopBody.frequency.exponentialRampToValueAtTime(66, t + 0.58);
        sbG.gain.setValueAtTime(0.32, t + 0.44);
        sbG.gain.exponentialRampToValueAtTime(0.001, t + 0.60);
        stopBody.connect(sbG); sbG.connect(dest);
        stopBody.start(t + 0.44); stopBody.stop(t + 0.62);
        break;
      }

      case 'car_idle_rumble': {
        // Warm realistic outdoor low-end idling sedan engine purr audible beneath midnight rain (Beat #03 'Engine still idling.')
        const dur = Math.min(2.6, Math.max(1.4, beatDur || 2.2));
        const bus = ctx.createGain();
        bus.gain.setValueAtTime(0.001, t);
        bus.gain.linearRampToValueAtTime(0.46, t + 0.25);
        bus.gain.setValueAtTime(0.42, t + dur * 0.78);
        bus.gain.exponentialRampToValueAtTime(0.001, t + dur);
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass'; lp.frequency.value = 165;
        const lfo = ctx.createOscillator();
        const lfoG = ctx.createGain();
        lfo.type = 'sine'; lfo.frequency.value = 13.8; // ~830 RPM 4-cyl firing cadence
        lfoG.gain.value = 0.11;
        lfo.connect(lfoG); lfoG.connect(bus.gain);
        lfo.start(t); lfo.stop(t + dur + 0.05);
        for (const [otype, hz, amp] of [['sawtooth', 55, 0.42], ['triangle', 110, 0.26], ['sine', 38, 0.34]]) {
          const o = ctx.createOscillator();
          const og = ctx.createGain();
          o.type = otype; o.frequency.value = hz;
          og.gain.value = amp;
          o.connect(og); og.connect(lp);
          o.start(t); o.stop(t + dur + 0.05);
        }
        lp.connect(bus); bus.connect(dest);
        break;
      }

      case 'keys_drop_grass': {
        // Authentic dampened metallic house-key cluster slipping from trembling fingers into soft wet midnight grass (muted metallic clink + deep wet turf thud!)
        const bursts = [
          [0.00, 0.026, 0.24, [3840, 5420, 7910]],       // brief slip clink
          [0.06, 0.020, 0.18, [4120, 6180]],             // mid-air key click
          [0.18, 0.036, 0.36, [3420, 4880, 6950]],       // dampened landing in wet grass
          [0.24, 0.024, 0.20, [3950, 5620]],             // muted settle tick
        ];
        const keyBp = ctx.createBiquadFilter();
        keyBp.type = 'bandpass'; keyBp.frequency.value = 4600; keyBp.Q.value = 1.2;
        keyBp.connect(dest);
        for (const [off, dec, amp, freqs] of bursts) {
          const ht = t + off;
          const n = ctx.createBufferSource();
          n.buffer = noiseBuf;
          const bp = ctx.createBiquadFilter();
          bp.type = 'bandpass'; bp.frequency.value = freqs[1] || 5200; bp.Q.value = 4.2;
          const ng = ctx.createGain();
          ng.gain.setValueAtTime(0.001, ht);
          ng.gain.linearRampToValueAtTime(amp * 0.52, ht + 0.002);
          ng.gain.exponentialRampToValueAtTime(0.001, ht + dec * 0.68);
          n.connect(bp); bp.connect(ng); ng.connect(keyBp);
          n.start(ht); n.stop(ht + dec + 0.02);

          freqs.forEach((hz, idx) => {
            const osc = ctx.createOscillator();
            const og = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(hz, ht);
            const pAmp = (amp * 0.22) / (1 + idx * 0.60);
            og.gain.setValueAtTime(0.001, ht);
            og.gain.linearRampToValueAtTime(pAmp, ht + 0.0015);
            og.gain.exponentialRampToValueAtTime(0.001, ht + dec * (1 - idx * 0.16));
            osc.connect(og); og.connect(keyBp);
            osc.start(ht); osc.stop(ht + dec + 0.02);
          });
        }
        // Distinct soft damp wet-grass turf thud + wet blade rustle at landing (+0.17s)
        const turf = ctx.createBufferSource();
        turf.buffer = noiseBuf;
        const tLp = ctx.createBiquadFilter(); tLp.type = 'lowpass'; tLp.frequency.value = 420;
        const tG = ctx.createGain();
        tG.gain.setValueAtTime(0.001, t + 0.16);
        tG.gain.linearRampToValueAtTime(0.62, t + 0.18);
        tG.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
        turf.connect(tLp); tLp.connect(tG); tG.connect(dest);
        turf.start(t + 0.16); turf.stop(t + 0.38);

        const bodyThud = ctx.createOscillator();
        const btG = ctx.createGain();
        bodyThud.type = 'sine';
        bodyThud.frequency.setValueAtTime(115, t + 0.17);
        bodyThud.frequency.exponentialRampToValueAtTime(48, t + 0.28);
        btG.gain.setValueAtTime(0.34, t + 0.17);
        btG.gain.exponentialRampToValueAtTime(0.001, t + 0.30);
        bodyThud.connect(btG); btG.connect(dest);
        bodyThud.start(t + 0.17); bodyThud.stop(t + 0.32);
        break;
      }

      case 'phone_ringback': {
        // Subtle modern smartphone screen tap followed by authentic muted speakerphone cellular ringback (440+480 Hz bandpassed, zero shrill DTMF!)
        const tap = ctx.createBufferSource();
        tap.buffer = noiseBuf;
        const tapBp = ctx.createBiquadFilter(); tapBp.type = 'bandpass'; tapBp.frequency.value = 1850; tapBp.Q.value = 3.2;
        const tapG = ctx.createGain();
        tapG.gain.setValueAtTime(0.32, t + 0.02);
        tapG.gain.exponentialRampToValueAtTime(0.001, t + 0.055);
        tap.connect(tapBp); tapBp.connect(tapG); tapG.connect(dest);
        tap.start(t + 0.02); tap.stop(t + 0.07);

        // Speakerphone telephone bandpass for realistic muted ringback cadence (0.45s -> 1.95s)
        const spkHp = ctx.createBiquadFilter(); spkHp.type = 'highpass'; spkHp.frequency.value = 380;
        const spkLp = ctx.createBiquadFilter(); spkLp.type = 'lowpass'; spkLp.frequency.value = 1950;
        spkHp.connect(spkLp); spkLp.connect(dest);

        const rt = t + 0.42;
        const rDur = Math.min(1.65, Math.max(0.95, (beatDur || 2.2) - 0.55));
        for (const hz of [440, 480]) {
          const osc = ctx.createOscillator();
          const og = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(hz, rt);
          og.gain.setValueAtTime(0.001, rt);
          og.gain.linearRampToValueAtTime(0.14, rt + 0.03);
          og.gain.setValueAtTime(0.14, rt + rDur - 0.05);
          og.gain.exponentialRampToValueAtTime(0.001, rt + rDur);
          osc.connect(og); og.connect(spkHp);
          osc.start(rt); osc.stop(rt + rDur + 0.04);
        }
        break;
      }

      case 'light_switch_snap': {
        // Single crisp bedroom light-switch CLACK + subtle quick Venetian blind rustle + cold A24 sub-bass drop (ZERO repeating knocking!)
        const sw = ctx.createBufferSource();
        sw.buffer = noiseBuf;
        const swBp = ctx.createBiquadFilter(); swBp.type = 'bandpass'; swBp.frequency.value = 2350; swBp.Q.value = 2.8;
        const swG = ctx.createGain();
        swG.gain.setValueAtTime(0.68, t);
        swG.gain.exponentialRampToValueAtTime(0.001, t + 0.032);
        sw.connect(swBp); swBp.connect(swG); swG.connect(dest);
        sw.start(t); sw.stop(t + 0.045);

        // Plastic toggle body click
        const body = ctx.createOscillator();
        const bG = ctx.createGain();
        body.type = 'triangle';
        body.frequency.setValueAtTime(420, t);
        body.frequency.exponentialRampToValueAtTime(140, t + 0.028);
        bG.gain.setValueAtTime(0.42, t);
        bG.gain.exponentialRampToValueAtTime(0.001, t + 0.032);
        body.connect(bG); bG.connect(dest);
        body.start(t); body.stop(t + 0.04);

        // Soft brief window blind drop whisper (+0.08s..+0.34s)
        const blind = ctx.createBufferSource();
        blind.buffer = noiseBuf;
        const blBp = ctx.createBiquadFilter(); blBp.type = 'bandpass'; blBp.frequency.value = 920; blBp.Q.value = 1.6;
        const blG = ctx.createGain();
        blG.gain.setValueAtTime(0.001, t + 0.08);
        blG.gain.linearRampToValueAtTime(0.18, t + 0.14);
        blG.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
        blind.connect(blBp); blBp.connect(blG); blG.connect(dest);
        blind.start(t + 0.08); blind.stop(t + 0.40);

        // Instant chilling A24 sub-bass drop (+0.02s..+1.10s)
        const sub = ctx.createOscillator();
        const sG = ctx.createGain();
        sub.type = 'sine';
        sub.frequency.setValueAtTime(68, t + 0.02);
        sub.frequency.exponentialRampToValueAtTime(28, t + 0.85);
        sG.gain.setValueAtTime(0.001, t + 0.02);
        sG.gain.linearRampToValueAtTime(0.62, t + 0.045);
        sG.gain.exponentialRampToValueAtTime(0.001, t + 1.15);
        sub.connect(sG); sG.connect(dest);
        sub.start(t + 0.02); sub.stop(t + 1.20);
        break;
      }

      case 'phone_confirm_soft': {
        // Warm muted single low-mid smartphone UI confirmation chime (zero shrill scanner double-beep!)
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass'; lp.frequency.value = 1150;
        const bus = ctx.createGain();
        bus.gain.setValueAtTime(0.001, t);
        bus.gain.linearRampToValueAtTime(0.28, t + 0.018);
        bus.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
        for (const [hz, amp] of [[523.25, 0.72], [783.99, 0.28]]) {
          const osc = ctx.createOscillator();
          const og = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.value = hz;
          og.gain.value = amp;
          osc.connect(og); og.connect(lp);
          osc.start(t); osc.stop(t + 0.38);
        }
        lp.connect(bus); bus.connect(dest);
        break;
      }

      case 'speakerphone_air': {
        // Ultra-subtle brief 0.14s muted cellular mic-gate click ONLY (ZERO sustained broadband white-noise static!)
        const click = ctx.createBufferSource();
        click.buffer = noiseBuf;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass'; bp.frequency.value = 1150; bp.Q.value = 2.8;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.045, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
        click.connect(bp); bp.connect(g); g.connect(dest);
        click.start(t); click.stop(t + 0.15);
        break;
      }

      case 'window_roll_down': {
        // Crisp realistic electric sedan power-window switch click + servo motor rolling halfway down + wet rubber glass seal zip + stop thump (0.58s)
        const dur = 0.58;
        // Brief tactile window-switch relay click at onset
        const sw = ctx.createBufferSource();
        sw.buffer = noiseBuf;
        const swBp = ctx.createBiquadFilter();
        swBp.type = 'bandpass'; swBp.frequency.value = 2600; swBp.Q.value = 3.2;
        const swG = ctx.createGain();
        swG.gain.setValueAtTime(0.001, t);
        swG.gain.linearRampToValueAtTime(0.28, t + 0.004);
        swG.gain.exponentialRampToValueAtTime(0.001, t + 0.032);
        sw.connect(swBp); swBp.connect(swG); swG.connect(dest);
        sw.start(t); sw.stop(t + 0.04);

        const mot = ctx.createOscillator();
        mot.type = 'sawtooth';
        mot.frequency.setValueAtTime(215, t + 0.015);
        mot.frequency.linearRampToValueAtTime(168, t + dur);
        const mlp = ctx.createBiquadFilter();
        mlp.type = 'bandpass'; mlp.frequency.value = 480; mlp.Q.value = 1.4;
        const mg = ctx.createGain();
        mg.gain.setValueAtTime(0.001, t + 0.015);
        mg.gain.linearRampToValueAtTime(0.32, t + 0.06);
        mg.gain.setValueAtTime(0.27, t + dur - 0.10);
        mg.gain.exponentialRampToValueAtTime(0.001, t + dur);
        mot.connect(mlp); mlp.connect(mg); mg.connect(dest);
        mot.start(t + 0.015); mot.stop(t + dur + 0.03);

        // Wet rubber weatherstrip glass-slide zip cutting crisply over downpour
        const rub = ctx.createBufferSource();
        rub.buffer = noiseBuf;
        const rbp = ctx.createBiquadFilter();
        rbp.type = 'bandpass';
        rbp.frequency.setValueAtTime(1580, t + 0.02);
        rbp.frequency.linearRampToValueAtTime(1180, t + dur);
        rbp.Q.value = 2.6;
        const rg = ctx.createGain();
        rg.gain.setValueAtTime(0.001, t + 0.02);
        rg.gain.linearRampToValueAtTime(0.19, t + 0.06);
        rg.gain.setValueAtTime(0.15, t + dur - 0.10);
        rg.gain.exponentialRampToValueAtTime(0.001, t + dur);
        rub.connect(rbp); rbp.connect(rg); rg.connect(dest);
        rub.start(t + 0.02); rub.stop(t + dur + 0.03);

        const stopThump = ctx.createOscillator();
        const stg = ctx.createGain();
        stopThump.type = 'sine';
        stopThump.frequency.setValueAtTime(124, t + dur - 0.06);
        stopThump.frequency.exponentialRampToValueAtTime(48, t + dur + 0.05);
        stg.gain.setValueAtTime(0.001, t + dur - 0.06);
        stg.gain.linearRampToValueAtTime(0.28, t + dur - 0.045);
        stg.gain.exponentialRampToValueAtTime(0.001, t + dur + 0.06);
        stopThump.connect(stg); stg.connect(dest);
        stopThump.start(t + dur - 0.06); stopThump.stop(t + dur + 0.08);
        break;
      }

      case 'stair_creak_step': {
        // Aged dry oak stair tread creaking under shifted foot weight + muted heel thud (0.72s)
        const dur = 0.72;
        const heel = ctx.createOscillator();
        const hg = ctx.createGain();
        heel.type = 'sine';
        heel.frequency.setValueAtTime(118, t);
        heel.frequency.exponentialRampToValueAtTime(44, t + 0.14);
        hg.gain.setValueAtTime(0.001, t);
        hg.gain.linearRampToValueAtTime(0.32, t + 0.015);
        hg.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
        heel.connect(hg); hg.connect(dest);
        heel.start(t); heel.stop(t + 0.20);

        const crk = ctx.createOscillator();
        const crkMod = ctx.createOscillator();
        const crkModG = ctx.createGain();
        const crkBp = ctx.createBiquadFilter();
        const cg = ctx.createGain();
        crk.type = 'sawtooth';
        crk.frequency.setValueAtTime(195, t + 0.04);
        crk.frequency.linearRampToValueAtTime(148, t + dur * 0.65);
        crk.frequency.linearRampToValueAtTime(172, t + dur);
        crkMod.type = 'sine'; crkMod.frequency.value = 18;
        crkModG.gain.value = 16;
        crkMod.connect(crkModG); crkModG.connect(crk.frequency);
        crkBp.type = 'bandpass'; crkBp.frequency.value = 620; crkBp.Q.value = 5.2;
        cg.gain.setValueAtTime(0.001, t + 0.04);
        cg.gain.linearRampToValueAtTime(0.20, t + 0.14);
        cg.gain.setValueAtTime(0.16, t + dur * 0.68);
        cg.gain.exponentialRampToValueAtTime(0.001, t + dur);
        crk.connect(crkBp); crkBp.connect(cg); cg.connect(dest);
        crk.start(t + 0.04); crk.stop(t + dur + 0.04);
        crkMod.start(t + 0.04); crkMod.stop(t + dur + 0.04);
        break;
      }

      case 'grocery_bag_drop': {
        // Brown paper grocery bag crinkle rustle + hollow plastic milk-jug floor thump & bounce (0.90s)
        const bag = ctx.createBufferSource();
        bag.buffer = noiseBuf;
        const bBp = ctx.createBiquadFilter();
        bBp.type = 'bandpass'; bBp.frequency.setValueAtTime(1650, t); bBp.frequency.linearRampToValueAtTime(980, t + 0.34); bBp.Q.value = 1.6;
        const bg = ctx.createGain();
        bg.gain.setValueAtTime(0.001, t);
        bg.gain.linearRampToValueAtTime(0.28, t + 0.05);
        bg.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
        bag.connect(bBp); bBp.connect(bg); bg.connect(dest);
        bag.start(t); bag.stop(t + 0.40);

        for (const [off, f0, amp] of [[0.14, 152, 0.56], [0.34, 118, 0.28], [0.48, 96, 0.14]]) {
          const jt = t + off;
          const th = ctx.createOscillator();
          const tg = ctx.createGain();
          th.type = 'triangle';
          th.frequency.setValueAtTime(f0, jt);
          th.frequency.exponentialRampToValueAtTime(36, jt + 0.18);
          tg.gain.setValueAtTime(0.001, jt);
          tg.gain.linearRampToValueAtTime(amp, jt + 0.012);
          tg.gain.exponentialRampToValueAtTime(0.001, jt + 0.22);
          th.connect(tg); tg.connect(dest);
          th.start(jt); th.stop(jt + 0.24);
        }
        break;
      }

      case 'curtain_wind_gust': {
        // Cool storm wind gust rushing through open bedroom window + light cloth flutter (2.40s)
        const dur = Math.max(0.8, Number(beatDur) || 2.40);
        const w = ctx.createBufferSource();
        w.buffer = noiseBuf; w.loop = true;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(210, t);
        bp.frequency.linearRampToValueAtTime(520, t + dur * 0.42);
        bp.frequency.linearRampToValueAtTime(240, t + dur);
        bp.Q.value = 1.8;
        const wg = ctx.createGain();
        wg.gain.setValueAtTime(0.001, t);
        wg.gain.linearRampToValueAtTime(0.32, t + dur * 0.30);
        wg.gain.exponentialRampToValueAtTime(0.001, t + dur);
        w.connect(bp); bp.connect(wg); wg.connect(dest);
        w.start(t); w.stop(t + dur + 0.05);
        break;
      }

      case 'shower_shutoff': {
        // Muffled bathroom shower valve snapping shut + brief pipe hammer thud -> hollow drip silence (1.10s)
        const dur = Math.max(0.45, Number(beatDur) || 1.10);
        const cl = ctx.createOscillator();
        const clg = ctx.createGain();
        cl.type = 'triangle';
        cl.frequency.setValueAtTime(165, t);
        cl.frequency.exponentialRampToValueAtTime(48, t + 0.14);
        clg.gain.setValueAtTime(0.001, t);
        clg.gain.linearRampToValueAtTime(0.62, t + 0.01);
        clg.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
        cl.connect(clg); clg.connect(dest);
        cl.start(t); cl.stop(t + 0.26);

        // Pipe shudder resonance
        const pm = ctx.createOscillator();
        const pmLp = ctx.createBiquadFilter();
        pmLp.type = 'lowpass'; pmLp.frequency.value = 260;
        const pmg = ctx.createGain();
        pm.type = 'sine';
        pm.frequency.setValueAtTime(92, t + 0.02);
        pm.frequency.exponentialRampToValueAtTime(64, t + 0.38);
        pmg.gain.setValueAtTime(0.001, t + 0.02);
        pmg.gain.linearRampToValueAtTime(0.28, t + 0.05);
        pmg.gain.exponentialRampToValueAtTime(0.001, t + 0.44);
        pm.connect(pmLp); pmLp.connect(pmg); pmg.connect(dest);
        pm.start(t + 0.02); pm.stop(t + 0.48);

        // Two trailing slow tile water drips
        for (const [off, hz] of [[Math.min(0.46, dur * 0.42), 1480], [Math.min(0.88, dur * 0.80), 1320]]) {
          const dt = t + off;
          const dr = ctx.createOscillator();
          const dg = ctx.createGain();
          dr.type = 'sine';
          dr.frequency.setValueAtTime(hz, dt);
          dr.frequency.exponentialRampToValueAtTime(hz * 1.42, dt + 0.048);
          dg.gain.setValueAtTime(0.001, dt);
          dg.gain.linearRampToValueAtTime(0.11, dt + 0.006);
          dg.gain.exponentialRampToValueAtTime(0.001, dt + 0.09);
          dr.connect(dg); dg.connect(dest);
          dr.start(dt); dr.stop(dt + 0.11);
        }
        break;
      }

      case 'knob_rattle_slap': {
        // Open palm slapping frosted glass from inside + rapid brass lever rattle (1.25s)
        const slap = ctx.createBufferSource();
        slap.buffer = noiseBuf;
        const sBp = ctx.createBiquadFilter();
        sBp.type = 'bandpass'; sBp.frequency.value = 340; sBp.Q.value = 0.9;
        const sg = ctx.createGain();
        sg.gain.setValueAtTime(0.001, t);
        sg.gain.linearRampToValueAtTime(0.86, t + 0.008);
        sg.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
        slap.connect(sBp); sBp.connect(sg); sg.connect(dest);
        slap.start(t); slap.stop(t + 0.16);

        const body = ctx.createOscillator();
        const bg = ctx.createGain();
        body.type = 'sine';
        body.frequency.setValueAtTime(140, t);
        body.frequency.exponentialRampToValueAtTime(42, t + 0.15);
        bg.gain.setValueAtTime(0.001, t);
        bg.gain.linearRampToValueAtTime(0.54, t + 0.01);
        bg.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
        body.connect(bg); bg.connect(dest);
        body.start(t); body.stop(t + 0.20);

        for (let k = 0; k < 5; k++) {
          const rt = t + 0.20 + k * 0.145;
          const m = ctx.createOscillator();
          const mBp = ctx.createBiquadFilter();
          mBp.type = 'bandpass'; mBp.frequency.value = 1220 + (k % 2) * 340; mBp.Q.value = 2.8;
          const mg = ctx.createGain();
          m.type = 'square';
          m.frequency.setValueAtTime(k % 2 === 0 ? 480 : 590, rt);
          m.frequency.exponentialRampToValueAtTime(210, rt + 0.065);
          mg.gain.setValueAtTime(0.001, rt);
          mg.gain.linearRampToValueAtTime(0.14, rt + 0.006);
          mg.gain.exponentialRampToValueAtTime(0.001, rt + 0.075);
          m.connect(mBp); mBp.connect(mg); mg.connect(dest);
          m.start(rt); m.stop(rt + 0.09);

          const th = ctx.createBufferSource();
          th.buffer = noiseBuf;
          const thLp = ctx.createBiquadFilter(); thLp.type = 'lowpass'; thLp.frequency.value = 340;
          const tg = ctx.createGain();
          tg.gain.setValueAtTime(0.001, rt);
          tg.gain.linearRampToValueAtTime(0.24, rt + 0.008);
          tg.gain.exponentialRampToValueAtTime(0.001, rt + 0.085);
          th.connect(thLp); thLp.connect(tg); tg.connect(dest);
          th.start(rt); th.stop(rt + 0.10);
        }
        break;
      }

      case 'paper_bag_hollow': {
        // Weightless dry kraft paper takeout bag brushing leg + hollow empty tip-over crinkle (0.95s)
        const dur = Math.max(0.45, Number(beatDur) || 0.95);
        for (const [off, f0, f1, amp, len] of [
          [0.0, 2100, 1450, 0.28, 0.20],
          [0.20, 2600, 1680, 0.34, 0.24],
          [0.44, 1850, 1280, 0.22, Math.min(0.32, dur * 0.38)]
        ]) {
          const ct = t + off;
          const cr = ctx.createBufferSource();
          cr.buffer = noiseBuf;
          const bp = ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.setValueAtTime(f0, ct);
          bp.frequency.linearRampToValueAtTime(f1, ct + len);
          bp.Q.value = 2.0;
          const cg = ctx.createGain();
          cg.gain.setValueAtTime(0.001, ct);
          cg.gain.linearRampToValueAtTime(amp, ct + 0.02);
          cg.gain.exponentialRampToValueAtTime(0.001, ct + len);
          cr.connect(bp); bp.connect(cg); cg.connect(dest);
          cr.start(ct); cr.stop(ct + len + 0.03);
        }
        // Subtle hollow cardboard/paper tap on oak plank (NO heavy food thud!)
        const ht = t + 0.38;
        const hp = ctx.createOscillator();
        const hpg = ctx.createGain();
        hp.type = 'sine';
        hp.frequency.setValueAtTime(220, ht);
        hp.frequency.exponentialRampToValueAtTime(118, ht + 0.075);
        hpg.gain.setValueAtTime(0.001, ht);
        hpg.gain.linearRampToValueAtTime(0.14, ht + 0.008);
        hpg.gain.exponentialRampToValueAtTime(0.001, ht + 0.09);
        hp.connect(hpg); hpg.connect(dest);
        hp.start(ht); hp.stop(ht + 0.11);
        break;
      }

      case 'cellar_door_pound': {
        // Three heavy muffled fist pounds slamming a bolted hollow wooden cellar door (1.10s)
        const dur = Math.max(0.5, Number(beatDur) || 1.10);
        const hits = [0.0, Math.min(0.32, dur * 0.29), Math.min(0.66, dur * 0.60)];
        hits.forEach((off, idx) => {
          const ht = t + off;
          const th = ctx.createOscillator();
          const tg = ctx.createGain();
          th.type = 'sine';
          th.frequency.setValueAtTime(102 + idx * 6, ht);
          th.frequency.exponentialRampToValueAtTime(34, ht + 0.18);
          tg.gain.setValueAtTime(0.001, ht);
          tg.gain.linearRampToValueAtTime(0.76, ht + 0.008);
          tg.gain.exponentialRampToValueAtTime(0.001, ht + 0.22);
          th.connect(tg); tg.connect(dest);
          th.start(ht); th.stop(ht + 0.24);

          const wd = ctx.createBufferSource();
          wd.buffer = noiseBuf;
          const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 320;
          const wg = ctx.createGain();
          wg.gain.setValueAtTime(0.001, ht);
          wg.gain.linearRampToValueAtTime(0.52, ht + 0.007);
          wg.gain.exponentialRampToValueAtTime(0.001, ht + 0.14);
          wd.connect(lp); lp.connect(wg); wg.connect(dest);
          wd.start(ht); wd.stop(ht + 0.16);
        });
        break;
      }

      case 'breaker_panel_clack': {
        // Crisp sheet-metal electrical breaker cabinet unlatching and snapping open (0.72s)
        const cl = ctx.createOscillator();
        const clBp = ctx.createBiquadFilter(); clBp.type = 'bandpass'; clBp.frequency.value = 1480; clBp.Q.value = 3.2;
        const clg = ctx.createGain();
        cl.type = 'square';
        cl.frequency.setValueAtTime(620, t);
        cl.frequency.exponentialRampToValueAtTime(180, t + 0.075);
        clg.gain.setValueAtTime(0.001, t);
        clg.gain.linearRampToValueAtTime(0.26, t + 0.005);
        clg.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
        cl.connect(clBp); clBp.connect(clg); clg.connect(dest);
        cl.start(t); cl.stop(t + 0.11);

        const rng = ctx.createOscillator();
        const rg = ctx.createGain();
        rng.type = 'triangle';
        rng.frequency.setValueAtTime(240, t + 0.04);
        rng.frequency.exponentialRampToValueAtTime(98, t + 0.36);
        rg.gain.setValueAtTime(0.001, t + 0.04);
        rg.gain.linearRampToValueAtTime(0.22, t + 0.055);
        rg.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
        rng.connect(rg); rg.connect(dest);
        rng.start(t + 0.04); rng.stop(t + 0.45);
        break;
      }

      case 'patio_latch_pry': {
        // Thin steel shim scraping aluminum patio door frame -> crisp hook-latch pop! (0.95s)
        const dur = Math.max(0.45, Number(beatDur) || 0.95);
        const scr = ctx.createBufferSource();
        scr.buffer = noiseBuf;
        const sBp = ctx.createBiquadFilter();
        sBp.type = 'bandpass';
        sBp.frequency.setValueAtTime(2200, t);
        sBp.frequency.linearRampToValueAtTime(3400, t + Math.min(0.42, dur * 0.45));
        sBp.Q.value = 3.8;
        const sg = ctx.createGain();
        sg.gain.setValueAtTime(0.001, t);
        sg.gain.linearRampToValueAtTime(0.22, t + 0.04);
        sg.gain.exponentialRampToValueAtTime(0.001, t + Math.min(0.48, dur * 0.52));
        scr.connect(sBp); sBp.connect(sg); sg.connect(dest);
        scr.start(t); scr.stop(t + Math.min(0.52, dur * 0.56));

        const pt = t + Math.min(0.46, dur * 0.48);
        const pop = ctx.createOscillator();
        const pg = ctx.createGain();
        pop.type = 'triangle';
        pop.frequency.setValueAtTime(920, pt);
        pop.frequency.exponentialRampToValueAtTime(165, pt + 0.09);
        pg.gain.setValueAtTime(0.001, pt);
        pg.gain.linearRampToValueAtTime(0.42, pt + 0.006);
        pg.gain.exponentialRampToValueAtTime(0.001, pt + 0.14);
        pop.connect(pg); pg.connect(dest);
        pop.start(pt); pop.stop(pt + 0.16);
        break;
      }

      case 'glass_knuckle_tap': {
        // Three crisp cold bare-knuckle taps against frosted double-pane glass (0.90s)
        const dur = Math.max(0.4, Number(beatDur) || 0.90);
        const taps = [0.0, Math.min(0.26, dur * 0.29), Math.min(0.54, dur * 0.60)];
        taps.forEach((off, idx) => {
          const tt = t + off;
          const ping = ctx.createOscillator();
          const pBp = ctx.createBiquadFilter(); pBp.type = 'bandpass'; pBp.frequency.value = 1120 + idx * 80; pBp.Q.value = 4.2;
          const pg = ctx.createGain();
          ping.type = 'triangle';
          ping.frequency.setValueAtTime(760 + idx * 35, tt);
          ping.frequency.exponentialRampToValueAtTime(340, tt + 0.065);
          pg.gain.setValueAtTime(0.001, tt);
          pg.gain.linearRampToValueAtTime(0.36, tt + 0.004);
          pg.gain.exponentialRampToValueAtTime(0.001, tt + 0.085);
          ping.connect(pBp); pBp.connect(pg); pg.connect(dest);
          ping.start(tt); ping.stop(tt + 0.10);

          const th = ctx.createOscillator();
          const tg = ctx.createGain();
          th.type = 'sine';
          th.frequency.setValueAtTime(190, tt);
          th.frequency.exponentialRampToValueAtTime(84, tt + 0.055);
          tg.gain.setValueAtTime(0.001, tt);
          tg.gain.linearRampToValueAtTime(0.28, tt + 0.005);
          tg.gain.exponentialRampToValueAtTime(0.001, tt + 0.075);
          th.connect(tg); tg.connect(dest);
          th.start(tt); th.stop(tt + 0.09);
        });
        break;
      }

      case 'window_sash_slide': {
        // Frozen wooden kitchen window sash grinding slowly upward 4 inches -> cold winter draft (1.35s)
        const dur = Math.max(0.6, Number(beatDur) || 1.35);
        const scr = ctx.createBufferSource();
        scr.buffer = noiseBuf; scr.loop = true;
        const sBp = ctx.createBiquadFilter();
        sBp.type = 'bandpass';
        sBp.frequency.setValueAtTime(420, t);
        sBp.frequency.linearRampToValueAtTime(680, t + dur * 0.55);
        sBp.frequency.linearRampToValueAtTime(360, t + dur);
        sBp.Q.value = 2.6;
        const sg = ctx.createGain();
        sg.gain.setValueAtTime(0.001, t);
        sg.gain.linearRampToValueAtTime(0.24, t + 0.12);
        sg.gain.exponentialRampToValueAtTime(0.001, t + dur);
        scr.connect(sBp); sBp.connect(sg); sg.connect(dest);
        scr.start(t); scr.stop(t + dur + 0.04);

        const cr = ctx.createOscillator();
        const crg = ctx.createGain();
        cr.type = 'sawtooth';
        const cLp = ctx.createBiquadFilter(); cLp.type = 'lowpass'; cLp.frequency.value = 340;
        cr.frequency.setValueAtTime(118, t + 0.08);
        cr.frequency.linearRampToValueAtTime(164, t + dur * 0.5);
        cr.frequency.linearRampToValueAtTime(92, t + dur * 0.85);
        crg.gain.setValueAtTime(0.001, t + 0.08);
        crg.gain.linearRampToValueAtTime(0.11, t + 0.18);
        crg.gain.exponentialRampToValueAtTime(0.001, t + dur * 0.90);
        cr.connect(cLp); cLp.connect(crg); crg.connect(dest);
        cr.start(t + 0.08); cr.stop(t + dur + 0.02);
        break;
      }

      case 'keypad_unlock_beep': {
        // Two muted electronic door keypad confirmation beeps + motorized deadbolt click (0.85s)
        const dur = Math.max(0.45, Number(beatDur) || 0.85);
        for (const [off, hz] of [[0.0, 1240], [0.16, 1560]]) {
          const bt = t + off;
          const b = ctx.createOscillator();
          const bg = ctx.createGain();
          b.type = 'sine';
          b.frequency.setValueAtTime(hz, bt);
          bg.gain.setValueAtTime(0.001, bt);
          bg.gain.linearRampToValueAtTime(0.16, bt + 0.006);
          bg.gain.exponentialRampToValueAtTime(0.001, bt + 0.085);
          b.connect(bg); bg.connect(dest);
          b.start(bt); b.stop(bt + 0.10);
        }
        const wt = t + Math.min(0.34, dur * 0.40);
        const wh = ctx.createOscillator();
        const wLp = ctx.createBiquadFilter(); wLp.type = 'lowpass'; wLp.frequency.value = 420;
        const wg = ctx.createGain();
        wh.type = 'sawtooth';
        wh.frequency.setValueAtTime(145, wt);
        wh.frequency.linearRampToValueAtTime(112, wt + 0.28);
        wg.gain.setValueAtTime(0.001, wt);
        wg.gain.linearRampToValueAtTime(0.20, wt + 0.02);
        wg.gain.exponentialRampToValueAtTime(0.001, wt + 0.32);
        wh.connect(wLp); wLp.connect(wg); wg.connect(dest);
        wh.start(wt); wh.stop(wt + 0.35);

        const cl = ctx.createOscillator();
        const clg = ctx.createGain();
        cl.type = 'triangle';
        cl.frequency.setValueAtTime(280, wt + 0.26);
        cl.frequency.exponentialRampToValueAtTime(64, wt + 0.38);
        clg.gain.setValueAtTime(0.001, wt + 0.26);
        clg.gain.linearRampToValueAtTime(0.46, wt + 0.268);
        clg.gain.exponentialRampToValueAtTime(0.001, wt + 0.40);
        cl.connect(clg); clg.connect(dest);
        cl.start(wt + 0.26); cl.stop(wt + 0.42);
        break;
      }

      case 'monitor_squelch_on': {
        // Crisp baby monitor relay power-click + short bandpassed RF pop + subtle active radio crackle tail
        const rawDur = Number(beatDur) || 0.42;
        const dur = Math.max(0.20, Math.min(0.55, rawDur));
        const clk = ctx.createOscillator();
        const cg = ctx.createGain();
        clk.type = 'triangle';
        clk.frequency.setValueAtTime(880, t);
        clk.frequency.exponentialRampToValueAtTime(140, t + 0.036);
        cg.gain.setValueAtTime(0.001, t);
        cg.gain.linearRampToValueAtTime(0.38, t + 0.003);
        cg.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
        clk.connect(cg); cg.connect(dest);
        clk.start(t); clk.stop(t + 0.055);

        const sq = ctx.createBufferSource();
        sq.buffer = noiseBuf;
        const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1560; bp.Q.value = 3.0;
        const sg = ctx.createGain();
        sg.gain.setValueAtTime(0.001, t + 0.015);
        sg.gain.linearRampToValueAtTime(0.16, t + 0.032);
        sg.gain.exponentialRampToValueAtTime(0.001, t + Math.min(0.18, dur * 0.55));
        sq.connect(bp); bp.connect(sg); sg.connect(dest);
        sq.start(t + 0.015); sq.stop(t + dur);

        if (rawDur > 0.85) {
          const tailDur = Math.min(1.9, rawDur - 0.12);
          const crk = ctx.createBufferSource();
          crk.buffer = noiseBuf; crk.loop = true;
          const cBp = ctx.createBiquadFilter(); cBp.type = 'bandpass'; cBp.frequency.value = 1650; cBp.Q.value = 2.8;
          const tg = ctx.createGain();
          tg.gain.setValueAtTime(0.001, t + 0.06);
          tg.gain.linearRampToValueAtTime(0.036, t + 0.14);
          tg.gain.setValueAtTime(0.032, t + Math.max(0.20, tailDur - 0.18));
          tg.gain.exponentialRampToValueAtTime(0.001, t + tailDur);
          crk.connect(cBp); cBp.connect(tg); tg.connect(dest);
          crk.start(t + 0.06); crk.stop(t + tailDur + 0.04);
        }
        break;
      }

      case 'monitor_button_click': {
        // Tactile rubberized electronic button double-click (2x ZOOM / TALK) + dome snap + brief PTT walkie chirp
        for (const [off, f0] of [[0.0, 520], [0.055, 680]]) {
          const bt = t + off;
          const bo = ctx.createOscillator();
          const bg = ctx.createGain();
          bo.type = 'triangle';
          bo.frequency.setValueAtTime(f0, bt);
          bo.frequency.exponentialRampToValueAtTime(160, bt + 0.032);
          bg.gain.setValueAtTime(0.001, bt);
          bg.gain.linearRampToValueAtTime(0.32, bt + 0.004);
          bg.gain.exponentialRampToValueAtTime(0.001, bt + 0.040);
          bo.connect(bg); bg.connect(dest);
          bo.start(bt); bo.stop(bt + 0.048);
        }
        const dome = ctx.createOscillator();
        const dg = ctx.createGain();
        dome.type = 'triangle';
        dome.frequency.setValueAtTime(1800, t);
        dome.frequency.exponentialRampToValueAtTime(920, t + 0.015);
        dg.gain.setValueAtTime(0.001, t);
        dg.gain.linearRampToValueAtTime(0.18, t + 0.002);
        dg.gain.exponentialRampToValueAtTime(0.001, t + 0.018);
        dome.connect(dg); dg.connect(dest);
        dome.start(t); dome.stop(t + 0.022);

        const ptt = ctx.createOscillator();
        const pg = ctx.createGain();
        ptt.type = 'sine';
        ptt.frequency.setValueAtTime(1180, t + 0.055);
        ptt.frequency.setValueAtTime(1540, t + 0.083);
        pg.gain.setValueAtTime(0.001, t + 0.055);
        pg.gain.linearRampToValueAtTime(0.16, t + 0.061);
        pg.gain.exponentialRampToValueAtTime(0.001, t + 0.125);
        ptt.connect(pg); pg.connect(dest);
        ptt.start(t + 0.055); ptt.stop(t + 0.132);
        break;
      }

      case 'lamp_switch_click': {
        // Crisp vintage brass rotary lamp switch mechanical snap click (ON / OFF)
        const snap = ctx.createOscillator();
        const sg = ctx.createGain();
        snap.type = 'triangle';
        snap.frequency.setValueAtTime(1180, t);
        snap.frequency.exponentialRampToValueAtTime(210, t + 0.048);
        sg.gain.setValueAtTime(0.001, t);
        sg.gain.linearRampToValueAtTime(0.44, t + 0.003);
        sg.gain.exponentialRampToValueAtTime(0.001, t + 0.056);
        snap.connect(sg); sg.connect(dest);
        snap.start(t); snap.stop(t + 0.068);

        const body = ctx.createBufferSource();
        body.buffer = noiseBuf;
        const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2100; bp.Q.value = 1.9;
        const bg = ctx.createGain();
        bg.gain.setValueAtTime(0.001, t);
        bg.gain.linearRampToValueAtTime(0.26, t + 0.003);
        bg.gain.exponentialRampToValueAtTime(0.001, t + 0.046);
        body.connect(bp); bp.connect(bg); bg.connect(dest);
        body.start(t); body.stop(t + 0.058);
        break;
      }

      case 'crib_mobile_chime': {
        // Eerie warped metallic nursery music-box dissonant minor-2nd drone (zero pleasant spa vibe!)
        const dur = Math.max(0.85, Math.min(1.7, Number(beatDur) || 1.25));
        const lp = ctx.createBiquadFilter(); lp.type = 'bandpass'; lp.frequency.value = 820; lp.Q.value = 1.6;
        lp.connect(dest);
        for (const [off, hz] of [[0.0, 415], [0.06, 441], [0.48, 392]]) {
          const nt = t + off;
          const osc = ctx.createOscillator();
          const og = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(hz, nt);
          osc.frequency.linearRampToValueAtTime(hz * 0.94, nt + Math.min(1.1, dur * 0.82));
          og.gain.setValueAtTime(0.001, nt);
          og.gain.linearRampToValueAtTime(0.11, nt + 0.02);
          og.gain.exponentialRampToValueAtTime(0.001, nt + Math.min(1.15, dur * 0.86));
          osc.connect(og); og.connect(lp);
          osc.start(nt); osc.stop(nt + Math.min(1.2, dur * 0.92));
        }
        break;
      }

      case 'wet_fabric_squelch': {
        // Close muffled damp hair / soaked cotton pillow shift + 3 crisp resonant water-drip plinks
        const dur = Math.max(0.65, Math.min(1.25, Number(beatDur) || 1.05));
        const rustle = ctx.createBufferSource();
        rustle.buffer = noiseBuf;
        const bp = ctx.createBiquadFilter(); bp.type = 'bandpass';
        bp.frequency.setValueAtTime(420, t);
        bp.frequency.linearRampToValueAtTime(760, t + dur * 0.50);
        bp.Q.value = 1.4;
        const rg = ctx.createGain();
        rg.gain.setValueAtTime(0.001, t);
        rg.gain.linearRampToValueAtTime(0.22, t + 0.12);
        rg.gain.exponentialRampToValueAtTime(0.001, t + Math.min(0.68, dur * 0.65));
        rustle.connect(bp); bp.connect(rg); rg.connect(dest);
        rustle.start(t); rustle.stop(t + dur);

        for (const [off, hz] of [[0.16, 620], [0.48, 760], [0.82, 680]]) {
          const dt = t + off;
          const dr = ctx.createOscillator();
          const dg = ctx.createGain();
          dr.type = 'sine';
          dr.frequency.setValueAtTime(hz, dt);
          dr.frequency.exponentialRampToValueAtTime(hz * 1.55, dt + 0.072);
          dg.gain.setValueAtTime(0.001, dt);
          dg.gain.linearRampToValueAtTime(0.24, dt + 0.008);
          dg.gain.exponentialRampToValueAtTime(0.001, dt + 0.12);
          dr.connect(dg); dg.connect(dest);
          dr.start(dt); dr.stop(dt + 0.14);
        }
        break;
      }

      case 'elevator_button_press': {
        // Crisp mechanical stainless elevator microswitch click + tactile plastic/spring release snap
        const p1 = ctx.createOscillator();
        const g1 = ctx.createGain();
        p1.type = 'triangle';
        p1.frequency.setValueAtTime(1180, t);
        p1.frequency.exponentialRampToValueAtTime(240, t + 0.026);
        g1.gain.setValueAtTime(0.001, t);
        g1.gain.linearRampToValueAtTime(0.46, t + 0.002);
        g1.gain.exponentialRampToValueAtTime(0.001, t + 0.032);
        p1.connect(g1); g1.connect(dest);
        p1.start(t); p1.stop(t + 0.038);

        const nzClick = ctx.createBufferSource();
        nzClick.buffer = noiseBuf;
        const bpClick = ctx.createBiquadFilter(); bpClick.type = 'bandpass'; bpClick.frequency.value = 2600; bpClick.Q.value = 1.8;
        const gnClick = ctx.createGain();
        gnClick.gain.setValueAtTime(0.001, t);
        gnClick.gain.linearRampToValueAtTime(0.28, t + 0.002);
        gnClick.gain.exponentialRampToValueAtTime(0.001, t + 0.022);
        nzClick.connect(bpClick); bpClick.connect(gnClick); gnClick.connect(dest);
        nzClick.start(t); nzClick.stop(t + 0.028);

        const p2 = ctx.createOscillator();
        const g2 = ctx.createGain();
        p2.type = 'triangle';
        p2.frequency.setValueAtTime(680, t + 0.052);
        p2.frequency.exponentialRampToValueAtTime(180, t + 0.078);
        g2.gain.setValueAtTime(0.001, t + 0.052);
        g2.gain.linearRampToValueAtTime(0.28, t + 0.056);
        g2.gain.exponentialRampToValueAtTime(0.001, t + 0.088);
        p2.connect(g2); g2.connect(dest);
        p2.start(t + 0.052); p2.stop(t + 0.095);
        break;
      }

      case 'elevator_intercom_buzz': {
        // Brass ceiling intercom PTT gate pop + crisp active voice-band radio crackle
        const rawDur = Number(beatDur) || 0.45;
        const clk = ctx.createOscillator();
        const cg = ctx.createGain();
        clk.type = 'triangle';
        clk.frequency.setValueAtTime(880, t);
        clk.frequency.exponentialRampToValueAtTime(165, t + 0.036);
        cg.gain.setValueAtTime(0.001, t);
        cg.gain.linearRampToValueAtTime(0.42, t + 0.003);
        cg.gain.exponentialRampToValueAtTime(0.001, t + 0.044);
        clk.connect(cg); cg.connect(dest);
        clk.start(t); clk.stop(t + 0.052);

        const buzzDur = rawDur > 0.85 ? Math.min(1.9, rawDur - 0.10) : Math.min(0.45, rawDur);
        const nz = ctx.createBufferSource();
        nz.buffer = noiseBuf; nz.loop = true;
        const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1650; bp.Q.value = 2.2;
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.001, t + 0.015);
        ng.gain.linearRampToValueAtTime(rawDur > 0.85 ? 0.068 : 0.14, t + 0.06);
        ng.gain.setValueAtTime(rawDur > 0.85 ? 0.052 : 0.08, t + Math.max(0.10, buzzDur - 0.14));
        ng.gain.exponentialRampToValueAtTime(0.001, t + buzzDur);
        nz.connect(bp); bp.connect(ng); ng.connect(dest);
        nz.start(t + 0.015); nz.stop(t + buzzDur + 0.04);

        const hum = ctx.createOscillator();
        const hg = ctx.createGain();
        hum.type = 'sawtooth'; hum.frequency.value = 120;
        const hlp = ctx.createBiquadFilter(); hlp.type = 'lowpass'; hlp.frequency.value = 420;
        hg.gain.setValueAtTime(0.001, t + 0.02);
        hg.gain.linearRampToValueAtTime(0.032, t + 0.06);
        hg.gain.exponentialRampToValueAtTime(0.001, t + buzzDur);
        hum.connect(hlp); hlp.connect(hg); hg.connect(dest);
        hum.start(t + 0.02); hum.stop(t + buzzDur + 0.04);
        break;
      }

      case 'elevator_door_slide': {
        // Heavy muffled steel door track mechanical rumble + soft pneumatic latch release
        const dur = Math.max(0.55, Math.min(1.6, Number(beatDur) || 1.2));
        const hiss = ctx.createBufferSource();
        hiss.buffer = noiseBuf;
        const hp = ctx.createBiquadFilter(); hp.type = 'bandpass';
        hp.frequency.setValueAtTime(620, t);
        hp.frequency.exponentialRampToValueAtTime(280, t + 0.28);
        hp.Q.value = 1.6;
        const hg = ctx.createGain();
        hg.gain.setValueAtTime(0.001, t);
        hg.gain.linearRampToValueAtTime(0.22, t + 0.025);
        hg.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
        hiss.connect(hp); hp.connect(hg); hg.connect(dest);
        hiss.start(t); hiss.stop(t + 0.38);

        const trk = ctx.createBufferSource();
        trk.buffer = noiseBuf; trk.loop = true;
        const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260; lp.Q.value = 0.7;
        const tg = ctx.createGain();
        tg.gain.setValueAtTime(0.001, t + 0.04);
        tg.gain.linearRampToValueAtTime(0.24, t + 0.22);
        tg.gain.setValueAtTime(0.20, t + Math.max(0.28, dur - 0.26));
        tg.gain.exponentialRampToValueAtTime(0.001, t + dur);
        trk.connect(lp); lp.connect(tg); tg.connect(dest);
        trk.start(t + 0.04); trk.stop(t + dur + 0.04);
        break;
      }

      case 'elevator_cable_groan': {
        // Subtle tense metallic hoist cable groan bending downward inside shaft
        const dur = Math.max(0.65, Math.min(1.6, Number(beatDur) || 1.2));
        const osc = ctx.createOscillator();
        const flt = ctx.createBiquadFilter(); flt.type = 'bandpass'; flt.frequency.value = 240; flt.Q.value = 2.4;
        const og = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(185, t);
        osc.frequency.linearRampToValueAtTime(142, t + dur * 0.85);
        og.gain.setValueAtTime(0.001, t);
        og.gain.linearRampToValueAtTime(0.14, t + 0.16);
        og.gain.exponentialRampToValueAtTime(0.001, t + dur);
        osc.connect(flt); flt.connect(og); og.connect(dest);
        osc.start(t); osc.stop(t + dur + 0.04);
        break;
      }
    }
  }

  // Helper: schedule a clean location-specific minimal fallback ambience bed when no real audio stem is attached yet
  function scheduleFallbackAmbienceBed(ctx, dest, noiseBuf, preset, t0, t1, gainVal, fadeIn, fadeOut) {
    const dur = Math.max(0.05, t1 - t0);
    const bus = ctx.createGain();
    const fi = Math.min(fadeIn, dur * 0.45);
    const fo = Math.min(fadeOut, dur * 0.45);
    bus.gain.setValueAtTime(0.0008, t0);
    bus.gain.linearRampToValueAtTime(Math.max(0.001, gainVal), t0 + Math.max(0.02, fi));
    bus.gain.setValueAtTime(Math.max(0.001, gainVal), Math.max(t0 + fi, t1 - fo));
    bus.gain.linearRampToValueAtTime(0.0008, t1);
    bus.connect(dest);

    if (preset === 'rain_exterior') {
      const n = ctx.createBufferSource();
      n.buffer = noiseBuf; n.loop = true;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 0.6;
      // Smoothly muffle rain cutoff (1850Hz -> 720Hz) during fadeOut so cutting indoors sounds like closing heavy glass doors!
      const muffleStart = Math.max(t0 + fi, t1 - fo);
      lp.frequency.setValueAtTime(1850, t0);
      lp.frequency.setValueAtTime(1850, muffleStart);
      lp.frequency.exponentialRampToValueAtTime(720, t1);
      const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 210;
      const g = ctx.createGain(); g.gain.value = 0.24;
      n.connect(hp); hp.connect(lp); lp.connect(g); g.connect(bus);
      n.start(t0); n.stop(t1 + 0.04);
    } else if (preset === 'gas_station_interior') {
      // Rich 3am gas station interior: warm 58Hz cooler compressor + gentle 60/120Hz fluorescent hum + muffled rain behind glass + creeping low sub-tension!
      const air = ctx.createBufferSource();
      air.buffer = noiseBuf; air.loop = true;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420; lp.Q.value = 0.7;
      const g = ctx.createGain(); g.gain.value = 0.11;
      air.connect(lp); lp.connect(g); g.connect(bus);
      air.start(t0); air.stop(t1 + 0.04);

      // Continuous warm muffled exterior rain behind the locked front glass doors (smooth continuity from exterior!)
      const rainIn = ctx.createBufferSource();
      rainIn.buffer = noiseBuf; rainIn.loop = true;
      const rHp = ctx.createBiquadFilter(); rHp.type = 'highpass'; rHp.frequency.value = 190;
      const rLp = ctx.createBiquadFilter(); rLp.type = 'lowpass'; rLp.frequency.value = 740; rLp.Q.value = 0.65;
      const rG = ctx.createGain(); rG.gain.value = 0.17;
      rainIn.connect(rHp); rHp.connect(rLp); rLp.connect(rG); rG.connect(bus);
      rainIn.start(t0); rainIn.stop(t1 + 0.04);

      // Warm convenience-store cooler compressor (58Hz) + smooth 60Hz/120Hz sine fluorescent hum (ZERO harsh sawtooth buzz!)
      const humLp = ctx.createBiquadFilter();
      humLp.type = 'lowpass'; humLp.frequency.value = 260;
      humLp.connect(bus);
      for (const [hz, amp] of [[58, 0.12], [60, 0.08], [120, 0.042]]) {
        const osc = ctx.createOscillator();
        const og = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = hz;
        og.gain.value = amp;
        osc.connect(og); og.connect(humLp);
        osc.start(t0); osc.stop(t1 + 0.04);
      }

      // Slowly rising A24 low-end dread pressure pulse across the interior arc (prevents flat monotonous middle!)
      if (dur > 6.0) {
        const dreadOsc = ctx.createOscillator();
        const dreadLfo = ctx.createOscillator();
        const dreadLfoG = ctx.createGain();
        const dreadG = ctx.createGain();
        const dreadLp = ctx.createBiquadFilter();
        dreadOsc.type = 'triangle';
        dreadOsc.frequency.setValueAtTime(43, t0);
        dreadOsc.frequency.linearRampToValueAtTime(34, t1);
        dreadLp.type = 'lowpass'; dreadLp.frequency.value = 115;
        dreadG.gain.setValueAtTime(0.02, t0);
        dreadG.gain.linearRampToValueAtTime(0.24, t1 - Math.min(2.0, dur * 0.15));
        dreadLfo.type = 'sine';
        dreadLfo.frequency.setValueAtTime(0.55, t0);
        dreadLfo.frequency.linearRampToValueAtTime(1.35, t1);
        dreadLfoG.gain.value = 0.06;
        dreadLfo.connect(dreadLfoG); dreadLfoG.connect(dreadG.gain);
        dreadOsc.connect(dreadLp); dreadLp.connect(dreadG); dreadG.connect(bus);
        dreadOsc.start(t0); dreadOsc.stop(t1 + 0.04);
        dreadLfo.start(t0); dreadLfo.stop(t1 + 0.04);
      }
    } else if (preset === 'morgue_cooler') {
      // Sterile basement hospital morgue cold-storage refrigeration unit: deep 52Hz/104Hz chiller hum + cold HVAC air vent + escalating subterranean sub-pressure!
      const vent = ctx.createBufferSource();
      vent.buffer = noiseBuf; vent.loop = true;
      const vHp = ctx.createBiquadFilter(); vHp.type = 'highpass'; vHp.frequency.value = 260;
      const vLp = ctx.createBiquadFilter(); vLp.type = 'lowpass'; vLp.frequency.value = 680; vLp.Q.value = 0.85;
      const vG = ctx.createGain(); vG.gain.value = 0.14;
      vent.connect(vHp); vHp.connect(vLp); vLp.connect(vG); vG.connect(bus);
      vent.start(t0); vent.stop(t1 + 0.04);

      // Smooth industrial chiller compressor (52Hz fundamental + 104Hz harmonic + faint 60Hz fluorescent)
      const chLp = ctx.createBiquadFilter();
      chLp.type = 'lowpass'; chLp.frequency.value = 240;
      chLp.connect(bus);
      for (const [hz, amp] of [[52, 0.14], [104, 0.055], [60, 0.05]]) {
        const osc = ctx.createOscillator();
        const og = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = hz;
        og.gain.value = amp;
        osc.connect(og); og.connect(chLp);
        osc.start(t0); osc.stop(t1 + 0.04);
      }

      // Slowly creeping sterile basement sub-bass dread pressure across the morgue sequence
      if (dur > 6.0) {
        const subOsc = ctx.createOscillator();
        const subLfo = ctx.createOscillator();
        const subLfoG = ctx.createGain();
        const subG = ctx.createGain();
        const subLp = ctx.createBiquadFilter();
        subOsc.type = 'triangle';
        subOsc.frequency.setValueAtTime(41, t0);
        subOsc.frequency.linearRampToValueAtTime(32, t1);
        subLp.type = 'lowpass'; subLp.frequency.value = 110;
        subG.gain.setValueAtTime(0.02, t0);
        subG.gain.linearRampToValueAtTime(0.24, t1 - Math.min(2.0, dur * 0.15));
        subLfo.type = 'sine';
        subLfo.frequency.setValueAtTime(0.45, t0);
        subLfo.frequency.linearRampToValueAtTime(1.25, t1);
        subLfoG.gain.value = 0.055;
        subLfo.connect(subLfoG); subLfoG.connect(subG.gain);
        subOsc.connect(subLp); subLp.connect(subG); subG.connect(bus);
        subOsc.start(t0); subOsc.stop(t1 + 0.04);
        subLfo.start(t0); subLfo.stop(t1 + 0.04);
      }
    } else if (preset === 'hotel_blackout_lobby') {
      // Cavernous 3 A.M. vintage hotel lobby during power outage: soft rain behind distant glass doors + subtle desk UPS battery inverter hum + rising A24 sub-dread!
      const rain = ctx.createBufferSource();
      rain.buffer = noiseBuf; rain.loop = true;
      const rHp = ctx.createBiquadFilter(); rHp.type = 'highpass'; rHp.frequency.value = 210;
      const rLp = ctx.createBiquadFilter(); rLp.type = 'lowpass'; rLp.frequency.value = 740; rLp.Q.value = 0.68;
      const rG = ctx.createGain(); rG.gain.value = 0.16;
      rain.connect(rHp); rHp.connect(rLp); rLp.connect(rG); rG.connect(bus);
      rain.start(t0); rain.stop(t1 + 0.04);

      // Subtle desk UPS backup inverter hum (60Hz sine + gentle 120Hz overtone, ZERO harsh buzz!)
      const upsLp = ctx.createBiquadFilter();
      upsLp.type = 'lowpass'; upsLp.frequency.value = 220;
      upsLp.connect(bus);
      for (const [hz, amp] of [[60, 0.095], [120, 0.036]]) {
        const osc = ctx.createOscillator();
        const og = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = hz;
        og.gain.value = amp;
        osc.connect(og); og.connect(upsLp);
        osc.start(t0); osc.stop(t1 + 0.04);
      }

      // Escalating A24 low-end dark lobby dread pressure + subtle muffled thriller heartbeat pulse (eliminates flat stretches!)
      if (dur > 6.0) {
        const subOsc = ctx.createOscillator();
        const subLfo = ctx.createOscillator();
        const subLfoG = ctx.createGain();
        const subG = ctx.createGain();
        const subLp = ctx.createBiquadFilter();
        subOsc.type = 'triangle';
        subOsc.frequency.setValueAtTime(42, t0);
        subOsc.frequency.linearRampToValueAtTime(33, t1);
        subLp.type = 'lowpass'; subLp.frequency.value = 112;
        subG.gain.setValueAtTime(0.025, t0);
        subG.gain.linearRampToValueAtTime(0.26, t1 - Math.min(2.0, dur * 0.15));
        subLfo.type = 'sine';
        subLfo.frequency.setValueAtTime(0.55, t0);
        subLfo.frequency.linearRampToValueAtTime(1.45, t1);
        subLfoG.gain.value = 0.065;
        subLfo.connect(subLfoG); subLfoG.connect(subG.gain);
        subOsc.connect(subLp); subLp.connect(subG); subG.connect(bus);
        subOsc.start(t0); subOsc.stop(t1 + 0.04);
        subLfo.start(t0); subLfo.stop(t1 + 0.04);

        // Restrained cinematic double-thump thriller heartbeat starting around 1/3 into blackout (accelerating 58 -> 84 BPM!)
        let ht = t0 + Math.min(9.5, dur * 0.30);
        const endHb = t1 - 1.2;
        while (ht < endHb) {
          const prog = Math.max(0, Math.min(1, (ht - t0) / dur));
          const stepSec = 1.02 - prog * 0.30; // ~59 BPM -> ~83 BPM
          const baseAmp = 0.14 + prog * 0.18;
          for (const [off, f0, amp] of [[0, 62, baseAmp], [0.16, 52, baseAmp * 0.65]]) {
            const bt = ht + off;
            if (bt >= endHb) break;
            const hb = ctx.createOscillator();
            const hbg = ctx.createGain();
            hb.type = 'sine';
            hb.frequency.setValueAtTime(f0, bt);
            hb.frequency.exponentialRampToValueAtTime(34, bt + 0.13);
            hbg.gain.setValueAtTime(0.001, bt);
            hbg.gain.linearRampToValueAtTime(amp, bt + 0.012);
            hbg.gain.exponentialRampToValueAtTime(0.001, bt + 0.16);
            hb.connect(hbg); hbg.connect(bus);
            hb.start(bt); hb.stop(bt + 0.18);
          }
          ht += stepSec;
        }
      }
    } else if (preset === 'watchtower_wind') {
      const wind = ctx.createBufferSource();
      wind.buffer = noiseBuf; wind.loop = true;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass';
      bp.frequency.setValueAtTime(240, t0);
      bp.frequency.linearRampToValueAtTime(380, t0 + dur * 0.5);
      bp.frequency.linearRampToValueAtTime(210, t1);
      bp.Q.value = 1.6;
      const g = ctx.createGain(); g.gain.value = 0.22;
      wind.connect(bp); bp.connect(g); g.connect(bus);
      wind.start(t0); wind.stop(t1 + 0.04);
    } else if (preset === 'curb_rain_night') {
      // 12:48 A.M. continuous rich suburban midnight downpour on wet asphalt, windshield & lawn (warm 1260Hz lowpass leaving clean 2-5kHz vocal pocket!) + steady idling engine
      const rain = ctx.createBufferSource();
      rain.buffer = noiseBuf; rain.loop = true;
      const rHp = ctx.createBiquadFilter(); rHp.type = 'highpass'; rHp.frequency.value = 180;
      const rLp = ctx.createBiquadFilter(); rLp.type = 'lowpass'; rLp.frequency.value = 1260; rLp.Q.value = 0.45;
      const rG = ctx.createGain(); rG.gain.value = 0.195;
      rain.connect(rHp); rHp.connect(rLp); rLp.connect(rG); rG.connect(bus);
      rain.start(t0); rain.stop(t1 + 0.04);

      // Rich rain body pattering steadily on wet asphalt, glass & front-yard grass (420Hz..720Hz)
      const rainBody = ctx.createBufferSource();
      rainBody.buffer = noiseBuf; rainBody.loop = true;
      const rbBp = ctx.createBiquadFilter(); rbBp.type = 'bandpass'; rbBp.frequency.value = 540; rbBp.Q.value = 0.78;
      const rbG = ctx.createGain(); rbG.gain.value = 0.135;
      rainBody.connect(rbBp); rbBp.connect(rbG); rbG.connect(bus);
      rainBody.start(t0); rainBody.stop(t1 + 0.04);

      // Organic wet raindrop patter taps on car roof, windshield & tarmac puddles (780..1580Hz — crisp rain, zero white-noise glare!)
      const dropCount = Math.min(340, Math.max(16, Math.floor(dur * 6.5)));
      for (let dk = 0; dk < dropCount; dk++) {
        const dt = t0 + 0.06 + ((dk * 0.149 + ((dk * 7) % 11) * 0.023) % Math.max(0.2, dur - 0.14));
        const tap = ctx.createBufferSource();
        tap.buffer = noiseBuf;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass'; bp.frequency.value = 780 + ((dk * 211) % 780); bp.Q.value = 2.0;
        const tg = ctx.createGain();
        tg.gain.setValueAtTime(0.048 + (dk % 3) * 0.014, dt);
        tg.gain.exponentialRampToValueAtTime(0.001, dt + 0.024);
        tap.connect(bp); bp.connect(tg); tg.connect(bus);
        tap.start(dt); tap.stop(dt + 0.032);
      }

      // Warm steady sedan idling engine purr (46Hz + 92Hz heavily low-passed, authentic suburban curb presence)
      const engLp = ctx.createBiquadFilter();
      engLp.type = 'lowpass'; engLp.frequency.value = 165;
      engLp.connect(bus);
      for (const [type, hz, amp] of [['sine', 46, 0.155], ['triangle', 92, 0.050]]) {
        const osc = ctx.createOscillator();
        const og = ctx.createGain();
        osc.type = type;
        osc.frequency.value = hz;
        og.gain.value = amp;
        osc.connect(og); og.connect(engLp);
        osc.start(t0); osc.stop(t1 + 0.04);
      }

      // Escalating dark A24 sub-pulse + muffled double-thump thriller heartbeat bridging Act 2-3 foley stings!
      if (dur > 6.0) {
        const subOsc = ctx.createOscillator();
        const subLfo = ctx.createOscillator();
        const subLfoG = ctx.createGain();
        const subG = ctx.createGain();
        const subLp = ctx.createBiquadFilter();
        subOsc.type = 'triangle';
        subOsc.frequency.setValueAtTime(42, t0);
        subOsc.frequency.linearRampToValueAtTime(32, t1);
        subLp.type = 'lowpass'; subLp.frequency.value = 104;
        subG.gain.setValueAtTime(0.020, t0);
        subG.gain.linearRampToValueAtTime(0.09, t0 + Math.min(18.0, dur * 0.40));
        subG.gain.linearRampToValueAtTime(0.30, t1 - Math.min(1.5, dur * 0.10));
        subLfo.type = 'sine';
        subLfo.frequency.setValueAtTime(0.55, t0);
        subLfo.frequency.linearRampToValueAtTime(1.65, t1);
        subLfoG.gain.value = 0.075;
        subLfo.connect(subLfoG); subLfoG.connect(subG.gain);
        subOsc.connect(subLp); subLp.connect(subG); subG.connect(bus);
        subOsc.start(t0); subOsc.stop(t1 + 0.04);
        subLfo.start(t0); subLfo.stop(t1 + 0.04);

        let ht = t0 + Math.min(16.0, dur * 0.36);
        const endHb = t1 - 0.8;
        while (ht < endHb) {
          const prog = Math.max(0, Math.min(1, (ht - (t0 + 14.0)) / Math.max(4.0, dur - 14.0)));
          const stepSec = 0.96 - prog * 0.30;
          const baseAmp = 0.14 + prog * 0.22;
          for (const [off, f0, amp] of [[0, 62, baseAmp], [0.15, 50, baseAmp * 0.66]]) {
            const bt = ht + off;
            if (bt >= endHb) break;
            const hb = ctx.createOscillator();
            const hbg = ctx.createGain();
            hb.type = 'sine';
            hb.frequency.setValueAtTime(f0, bt);
            hb.frequency.exponentialRampToValueAtTime(32, bt + 0.13);
            hbg.gain.setValueAtTime(0.001, bt);
            hbg.gain.linearRampToValueAtTime(amp, bt + 0.012);
            hbg.gain.exponentialRampToValueAtTime(0.001, bt + 0.16);
            hb.connect(hbg); hbg.connect(bus);
            hb.start(bt); hb.stop(bt + 0.18);
          }
          ht += stepSec;
        }
      }
    } else if (preset === 'house_night_fridge') {
      // 2:36 AM quiet suburban house interior: soft muffled downstairs fridge hum (116Hz) + gentle distant rain on glass
      const air = ctx.createBufferSource();
      air.buffer = noiseBuf; air.loop = true;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 680;
      const ag = ctx.createGain(); ag.gain.value = 0.14;
      air.connect(lp); lp.connect(ag); ag.connect(bus);
      air.start(t0); air.stop(t1 + 0.04);

      const fLp = ctx.createBiquadFilter(); fLp.type = 'lowpass'; fLp.frequency.value = 185;
      fLp.connect(bus);
      for (const [type, hz, amp] of [['sine', 58, 0.085], ['triangle', 116, 0.032]]) {
        const osc = ctx.createOscillator();
        const og = ctx.createGain();
        osc.type = type; osc.frequency.value = hz; og.gain.value = amp;
        osc.connect(og); og.connect(fLp);
        osc.start(t0); osc.stop(t1 + 0.04);
      }
    } else if (preset === 'bedroom_wind_gust') {
      // Open 2nd-floor bedroom window midnight storm breeze + distant rain patter
      const wind = ctx.createBufferSource();
      wind.buffer = noiseBuf; wind.loop = true;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass';
      bp.frequency.setValueAtTime(220, t0);
      bp.frequency.linearRampToValueAtTime(360, t0 + dur * 0.48);
      bp.frequency.linearRampToValueAtTime(195, t1);
      bp.Q.value = 1.5;
      const wg = ctx.createGain(); wg.gain.value = 0.24;
      wind.connect(bp); bp.connect(wg); wg.connect(bus);
      wind.start(t0); wind.stop(t1 + 0.04);

      const rain = ctx.createBufferSource();
      rain.buffer = noiseBuf; rain.loop = true;
      const rLp = ctx.createBiquadFilter(); rLp.type = 'lowpass'; rLp.frequency.value = 980;
      const rg = ctx.createGain(); rg.gain.value = 0.14;
      rain.connect(rLp); rLp.connect(rg); rg.connect(bus);
      rain.start(t0); rain.stop(t1 + 0.04);
    } else if (preset === 'bathroom_shower_muffled') {
      // 1:55 AM muffled shower behind thick hollow-core wooden door (warm 620Hz low-pass, zero static hiss!)
      const spray = ctx.createBufferSource();
      spray.buffer = noiseBuf; spray.loop = true;
      const sHp = ctx.createBiquadFilter(); sHp.type = 'highpass'; sHp.frequency.value = 160;
      const sLp = ctx.createBiquadFilter(); sLp.type = 'lowpass'; sLp.frequency.value = 620; sLp.Q.value = 0.50;
      const sg = ctx.createGain(); sg.gain.value = 0.125;
      spray.connect(sHp); sHp.connect(sLp); sLp.connect(sg); sg.connect(bus);
      spray.start(t0); spray.stop(t1 + 0.04);

      const fan = ctx.createOscillator();
      const fLp = ctx.createBiquadFilter(); fLp.type = 'lowpass'; fLp.frequency.value = 140;
      const fg = ctx.createGain(); fg.gain.value = 0.095;
      fan.type = 'sine'; fan.frequency.value = 54;
      fan.connect(fLp); fLp.connect(fg); fg.connect(bus);
      fan.start(t0); fan.stop(t1 + 0.04);
    } else if (preset === 'apartment_hush_drip') {
      // Silent 1:55 AM apartment hallway right after shower stops + slow echoing faucet water drips
      const air = ctx.createBufferSource();
      air.buffer = noiseBuf; air.loop = true;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 340;
      const ag = ctx.createGain(); ag.gain.value = 0.12;
      air.connect(lp); lp.connect(ag); ag.connect(bus);
      air.start(t0); air.stop(t1 + 0.04);

      const dripCount = Math.min(28, Math.max(2, Math.floor(dur / 1.55)));
      for (let dk = 0; dk < dripCount; dk++) {
        const dt = t0 + 0.35 + dk * 1.55 + ((dk * 7) % 3) * 0.18;
        if (dt >= t1 - 0.15) break;
        const osc = ctx.createOscillator();
        const og = ctx.createGain();
        const baseHz = 1280 + (dk % 3) * 145;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(baseHz, dt);
        osc.frequency.exponentialRampToValueAtTime(baseHz * 1.40, dt + 0.052);
        og.gain.setValueAtTime(0.001, dt);
        og.gain.linearRampToValueAtTime(0.088, dt + 0.006);
        og.gain.exponentialRampToValueAtTime(0.001, dt + 0.11);
        osc.connect(og); og.connect(bus);
        osc.start(dt); osc.stop(dt + 0.13);
      }
    } else if (preset === 'kitchen_storm_hum') {
      // 3:12 AM warm fridge hum (58Hz/116Hz) + gentle low-passed rain behind glass patio (zero static hiss!)
      const rain = ctx.createBufferSource();
      rain.buffer = noiseBuf; rain.loop = true;
      const rLp = ctx.createBiquadFilter(); rLp.type = 'lowpass'; rLp.frequency.value = 780; rLp.Q.value = 0.5;
      const rg = ctx.createGain(); rg.gain.value = 0.14;
      rain.connect(rLp); rLp.connect(rg); rg.connect(bus);
      rain.start(t0); rain.stop(t1 + 0.04);

      const fLp = ctx.createBiquadFilter(); fLp.type = 'lowpass'; fLp.frequency.value = 180;
      fLp.connect(bus);
      for (const [type, hz, amp] of [['sine', 58, 0.085], ['triangle', 116, 0.030]]) {
        const osc = ctx.createOscillator();
        const og = ctx.createGain();
        osc.type = type; osc.frequency.value = hz; og.gain.value = amp;
        osc.connect(og); og.connect(fLp);
        osc.start(t0); osc.stop(t1 + 0.04);
      }
    } else if (preset === 'cellar_dread_rain') {
      // Muffled outdoor storm rain + subtle cellar low-end resonance
      const rain = ctx.createBufferSource();
      rain.buffer = noiseBuf; rain.loop = true;
      const rLp = ctx.createBiquadFilter(); rLp.type = 'lowpass'; rLp.frequency.value = 640;
      const rg = ctx.createGain(); rg.gain.value = 0.15;
      rain.connect(rLp); rLp.connect(rg); rg.connect(bus);
      rain.start(t0); rain.stop(t1 + 0.04);

      const sub = ctx.createOscillator();
      const sg = ctx.createGain();
      sub.type = 'sine'; sub.frequency.setValueAtTime(42, t0); sub.frequency.linearRampToValueAtTime(34, t1);
      sg.gain.value = 0.085;
      sub.connect(sg); sg.connect(bus);
      sub.start(t0); sub.stop(t1 + 0.04);
    } else if (preset === 'winter_house_hum') {
      // 1:18 AM snowbound house mudroom: soft furnace hum (55Hz/110Hz) + muffled 520Hz winter wind outside glass
      const wind = ctx.createBufferSource();
      wind.buffer = noiseBuf; wind.loop = true;
      const wLp = ctx.createBiquadFilter(); wLp.type = 'lowpass'; wLp.frequency.value = 520; wLp.Q.value = 0.6;
      const wg = ctx.createGain(); wg.gain.value = 0.13;
      wind.connect(wLp); wLp.connect(wg); wg.connect(bus);
      wind.start(t0); wind.stop(t1 + 0.04);

      const fLp = ctx.createBiquadFilter(); fLp.type = 'lowpass'; fLp.frequency.value = 170;
      fLp.connect(bus);
      for (const [type, hz, amp] of [['sine', 55, 0.088], ['triangle', 110, 0.028]]) {
        const osc = ctx.createOscillator();
        const og = ctx.createGain();
        osc.type = type; osc.frequency.value = hz; og.gain.value = amp;
        osc.connect(og); og.connect(fLp);
        osc.start(t0); osc.stop(t1 + 0.04);
      }
    } else if (preset === 'winter_wind_dread') {
      // Cold freezing draft whistling through cracked wooden sash + deep low psychological dread
      const draft = ctx.createBufferSource();
      draft.buffer = noiseBuf; draft.loop = true;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass';
      bp.frequency.setValueAtTime(340, t0);
      bp.frequency.linearRampToValueAtTime(520, t0 + dur * 0.5);
      bp.frequency.linearRampToValueAtTime(290, t1);
      bp.Q.value = 2.4;
      const dg = ctx.createGain(); dg.gain.value = 0.16;
      draft.connect(bp); bp.connect(dg); dg.connect(bus);
      draft.start(t0); draft.stop(t1 + 0.04);

      const sub = ctx.createOscillator();
      const sg = ctx.createGain();
      sub.type = 'sine'; sub.frequency.setValueAtTime(40, t0); sub.frequency.linearRampToValueAtTime(32, t1);
      sg.gain.value = 0.09;
      sub.connect(sg); sg.connect(bus);
      sub.start(t0); sub.stop(t1 + 0.04);
    } else if (preset === 'bedroom_rain_hum') {
      // 2:41 AM silky midnight rain against glass + gentle mid-band rain patter + soft room dread sub
      const rain = ctx.createBufferSource();
      rain.buffer = noiseBuf; rain.loop = true;
      const rLp = ctx.createBiquadFilter(); rLp.type = 'lowpass'; rLp.frequency.value = 760; rLp.Q.value = 0.50;
      const rg = ctx.createGain(); rg.gain.value = 0.20;
      rain.connect(rLp); rLp.connect(rg); rg.connect(bus);
      rain.start(t0); rain.stop(t1 + 0.04);

      const patter = ctx.createBufferSource();
      patter.buffer = noiseBuf; patter.loop = true;
      const pBp = ctx.createBiquadFilter(); pBp.type = 'bandpass'; pBp.frequency.value = 1350; pBp.Q.value = 0.8;
      const pg = ctx.createGain(); pg.gain.value = 0.055;
      patter.connect(pBp); pBp.connect(pg); pg.connect(bus);
      patter.start(t0); patter.stop(t1 + 0.04);

      const sub = ctx.createOscillator();
      const sg = ctx.createGain();
      sub.type = 'sine'; sub.frequency.setValueAtTime(46, t0); sub.frequency.linearRampToValueAtTime(38, t1);
      sg.gain.value = 0.09;
      sub.connect(sg); sg.connect(bus);
      sub.start(t0); sub.stop(t1 + 0.04);
    } else if (preset === 'nursery_ir_static') {
      // Restrained muffled baby monitor RF carrier + soft cool wind draft (strictly bm_b14)
      const wind = ctx.createBufferSource();
      wind.buffer = noiseBuf; wind.loop = true;
      const wLp = ctx.createBiquadFilter(); wLp.type = 'lowpass'; wLp.frequency.value = 480; wLp.Q.value = 0.7;
      const wg = ctx.createGain(); wg.gain.value = 0.11;
      wind.connect(wLp); wLp.connect(wg); wg.connect(bus);
      wind.start(t0); wind.stop(t1 + 0.04);

      const rf = ctx.createBufferSource();
      rf.buffer = noiseBuf; rf.loop = true;
      const rBp = ctx.createBiquadFilter(); rBp.type = 'bandpass'; rBp.frequency.value = 1320; rBp.Q.value = 2.4;
      const rg = ctx.createGain(); rg.gain.value = 0.022;
      rf.connect(rBp); rBp.connect(rg); rg.connect(bus);
      rf.start(t0); rf.stop(t1 + 0.04);

      const sub = ctx.createOscillator();
      const og = ctx.createGain();
      sub.type = 'sine'; sub.frequency.setValueAtTime(38, t0); sub.frequency.linearRampToValueAtTime(32, t1);
      og.gain.value = 0.10;
      sub.connect(og); og.connect(bus);
      sub.start(t0); sub.stop(t1 + 0.04);
    } else if (preset === 'elevator_hum_climb') {
      // Smooth high-rise traction motor hum + faint fluorescent ballast + vertical shaft air swoosh
      const m1 = ctx.createOscillator();
      const m1g = ctx.createGain();
      m1.type = 'sine'; m1.frequency.setValueAtTime(62, t0); m1.frequency.linearRampToValueAtTime(58, t1);
      m1g.gain.value = 0.075;
      m1.connect(m1g); m1g.connect(bus);
      m1.start(t0); m1.stop(t1 + 0.04);

      const m2 = ctx.createOscillator();
      const m2g = ctx.createGain();
      m2.type = 'triangle'; m2.frequency.value = 124;
      m2g.gain.value = 0.022;
      m2.connect(m2g); m2g.connect(bus);
      m2.start(t0); m2.stop(t1 + 0.04);

      const bal = ctx.createOscillator();
      const bg = ctx.createGain();
      bal.type = 'sine'; bal.frequency.value = 180;
      bg.gain.value = 0.018;
      bal.connect(bg); bg.connect(bus);
      bal.start(t0); bal.stop(t1 + 0.04);

      const air = ctx.createBufferSource();
      air.buffer = noiseBuf; air.loop = true;
      const aBp = ctx.createBiquadFilter(); aBp.type = 'bandpass'; aBp.frequency.value = 410; aBp.Q.value = 0.72;
      const ag = ctx.createGain(); ag.gain.value = 0.13;
      air.connect(aBp); aBp.connect(ag); ag.connect(bus);
      air.start(t0); air.stop(t1 + 0.04);
    } else {
      // Quiet dark cinema room air
      const air = ctx.createBufferSource();
      air.buffer = noiseBuf; air.loop = true;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 320;
      const g = ctx.createGain(); g.gain.value = 0.14;
      air.connect(lp); lp.connect(g); g.connect(bus);
      air.start(t0); air.stop(t1 + 0.04);
    }
  }

  // Schedules continuous horror drone/ambience + motivated SFX/foley stems + mapped ElevenLabs voice tracks
  // for the slice [windowStartSec, windowEndSec] relative to context time `ctxStartOffset`
  function scheduleAudioSegment(ctx, destNode, timeline, windowStartSec, windowEndSec, voiceMap, opts) {
    const duration = Math.max(0.1, windowEndSec - windowStartSec);
    const ctxStart = (opts && opts.ctxStartOffset) || 0;
    const baseDroneVolume = opts?.droneVolume ?? 0.28;
    const sfxVolume = opts?.sfxVolume ?? 0.85;
    const voiceVolume = opts?.voiceVolume ?? 1.0;
    const soundStemMap = (opts && opts.soundStemMap) || null;
    const muteSynthFallback = !!(opts && opts.muteSynthFallback);
    const lockBuiltInRoulette = (opts && opts.lockBuiltInRoulette !== undefined) ? !!opts.lockBuiltInRoulette : true;

    const soundDesign = (timeline && timeline.soundDesign)
      || (timeline && timeline.clips && timeline.clips[0] && timeline.clips[0].soundDesign)
      || null;
    const hasV8SoundDesign = !!(soundDesign && (Array.isArray(soundDesign.beds) || Array.isArray(soundDesign.foleyCues)));
    const droneVolume = hasV8SoundDesign
      ? Math.min(baseDroneVolume, Number(soundDesign.droneGain ?? 0.18))
      : baseDroneVolume;

    // Master limiter to guarantee crisp non-clipping export without pumping voices against roulette hits
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -5.5;
    comp.knee.value = 10;
    comp.ratio.value = 4.5;
    comp.attack.value = 0.003;
    comp.release.value = 0.14;
    comp.connect(destNode);

    const noiseBuf = createNoiseBuffer(ctx, Math.min(4.0, Math.max(1.5, duration)));

    // ---- 1. CONTINUOUS SUB-BASS HORROR DRONE + 3 A.M. ROOM-TONE BED (uninterrupted across seams!) ----
    const proMix = opts?.proMix !== false;
    const totalDur = Math.max(1, timeline.totalDuration);
    const lastBeatObj = timeline.beats.length ? timeline.beats[timeline.beats.length - 1].beat : null;
    const lastClipObj = timeline.clips.length ? timeline.clips[timeline.clips.length - 1] : null;
    const isHardCutEnd = windowEndSec >= totalDur - 0.05 && (
      (lastBeatObj && lastBeatObj.audioMode === 'hard_cut_end') ||
      (lastClipObj && lastClipObj.seamOut === 'black_snap')
    );

    const fadeInDur = Math.min(0.18, duration * 0.25);
    const tailFadeDur = isHardCutEnd ? Math.min(0.006, duration * 0.1) : Math.min(0.12, duration * 0.25);
    const holdEndTime = Math.max(ctxStart + fadeInDur, ctxStart + duration - tailFadeDur);

    // Pro Mix dynamic ducking + pre-scare vacuum silence-drop bus!
    const duckGain = ctx.createGain();
    duckGain.gain.value = 1.0;
    duckGain.connect(comp);

    // Build beat-timing map so Director 08A ambience beds follow dynamic Auto-Fit voice durations accurately
    const beatTimeMap = new Map();
    for (const it of timeline.beats) {
      beatTimeMap.set(it.beat.id, { start: it.globalStart, end: it.globalEnd });
    }

    // ---- 1a. v8.0 DIRECTOR 08A CROSSFADED REAL AMBIENCE BEDS ----
    let hasAnyRealAmbienceBed = false;
    if (hasV8SoundDesign && Array.isArray(soundDesign.beds) && soundDesign.beds.length > 0) {
      for (const bed of soundDesign.beds) {
        let bStart = typeof bed.startSec === 'number' ? bed.startSec : 0;
        let bEnd = typeof bed.endSec === 'number' ? bed.endSec : totalDur;
        if (bed.fromBeat && bed.fromBeat !== 'all' && beatTimeMap.has(bed.fromBeat)) {
          bStart = beatTimeMap.get(bed.fromBeat).start;
        }
        if (bed.toBeat && bed.toBeat !== 'all' && beatTimeMap.has(bed.toBeat)) {
          bEnd = beatTimeMap.get(bed.toBeat).end;
        } else if (bed.fromBeat === 'all') {
          bStart = 0; bEnd = totalDur;
        }
        // Optional smooth overlap crossfade across location cuts (e.g. exterior rain muffling into interior)
        if (typeof bed.leadInSec === 'number' && bed.leadInSec > 0) bStart = Math.max(0, bStart - bed.leadInSec);
        if (typeof bed.tailOverlapSec === 'number' && bed.tailOverlapSec > 0) bEnd = Math.min(totalDur, bEnd + bed.tailOverlapSec);

        const segS = Math.max(bStart, windowStartSec);
        const segE = Math.min(bEnd, windowEndSec);
        if (segE <= segS + 0.02) continue;

        const t0 = ctxStart + (segS - windowStartSec);
        const t1 = ctxStart + (segE - windowStartSec);
        const segDur = Math.max(0.05, t1 - t0);
        const gainVal = (Number(bed.gain) || 0.42) * Math.max(0.25, baseDroneVolume / 0.28);
        const fi = Math.min(Number(bed.fadeInSec) || 0.35, segDur * 0.45);
        const fo = Math.min(Number(bed.fadeOutSec) || 0.35, segDur * 0.45);

        const stemBuf = soundStemMap && soundStemMap.get(bed.id);
        if (stemBuf) {
          hasAnyRealAmbienceBed = true;
          const src = ctx.createBufferSource();
          src.buffer = stemBuf;
          src.loop = bed.loop !== false;
          const bg = ctx.createGain();
          bg.gain.setValueAtTime(0.0008, t0);
          bg.gain.linearRampToValueAtTime(gainVal, t0 + Math.max(0.02, fi));
          bg.gain.setValueAtTime(gainVal, Math.max(t0 + fi, t1 - fo));
          bg.gain.linearRampToValueAtTime(0.0008, t1);
          src.connect(bg);
          bg.connect(duckGain);
          const offsetInBuf = Math.max(0, (segS - bStart)) % Math.max(0.1, stemBuf.duration);
          src.start(t0, offsetInBuf, segDur + 0.04);
        } else if (!muteSynthFallback) {
          scheduleFallbackAmbienceBed(ctx, duckGain, noiseBuf, bed.fallbackPreset || 'room_air', t0, t1, gainVal, fi, fo);
        }
      }
    }

    // ---- 1b. LEGACY DRONE + ROOM-TONE BED (skipped when v8.0 Director 08A beds or muteSynthFallback are active!) ----
    const droneBus = ctx.createGain();
    const effDroneVol = (hasAnyRealAmbienceBed || muteSynthFallback) ? 0.0001 : (hasV8SoundDesign ? droneVolume * 0.55 : droneVolume);
    droneBus.gain.setValueAtTime(0.0008, ctxStart);
    droneBus.gain.linearRampToValueAtTime(effDroneVol, ctxStart + fadeInDur);
    droneBus.gain.setValueAtTime(effDroneVol, holdEndTime);
    droneBus.gain.linearRampToValueAtTime(0.0008, ctxStart + duration);

    const droneFilter = ctx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.value = hasV8SoundDesign ? 110 : 145;
    droneFilter.Q.value = hasV8SoundDesign ? 1.2 : 2.4;

    if (!hasAnyRealAmbienceBed && !muteSynthFallback && effDroneVol > 0.005) {
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.18;
      lfoGain.gain.value = hasV8SoundDesign ? 24 : 55;
      lfo.connect(lfoGain);
      lfoGain.connect(droneFilter.frequency);
      lfo.start(ctxStart);
      lfo.stop(ctxStart + duration + 0.05);

      const baseFreq = timeline.clips[0]?.droneFreqHz || 42;
      const endFreq = timeline.clips[timeline.clips.length - 1]?.droneFreqHz || 36;
      const droneVoices = hasV8SoundDesign
        ? [['sine', 0, 0.55], ['triangle', -0.35, 0.14]]
        : [['sine', 0, 0.65], ['sawtooth', 0.65, 0.22], ['triangle', -0.45, 0.25]];

      for (const [type, detuneHz, gainLvl] of droneVoices) {
        const osc = ctx.createOscillator();
        const og = ctx.createGain();
        osc.type = type;
        const fStart = baseFreq + (endFreq - baseFreq) * (windowStartSec / totalDur) + detuneHz;
        const fEnd = baseFreq + (endFreq - baseFreq) * (windowEndSec / totalDur) + detuneHz;
        osc.frequency.setValueAtTime(fStart, ctxStart);
        osc.frequency.linearRampToValueAtTime(fEnd, ctxStart + duration);
        og.gain.value = gainLvl;
        osc.connect(og);
        og.connect(droneFilter);
        osc.start(ctxStart);
        osc.stop(ctxStart + duration + 0.05);
      }

      if (!hasV8SoundDesign) {
        const air = ctx.createBufferSource();
        air.buffer = noiseBuf;
        air.loop = true;
        const airFilter = ctx.createBiquadFilter();
        airFilter.type = 'bandpass';
        airFilter.frequency.value = 220;
        airFilter.Q.value = 0.8;
        const airGain = ctx.createGain();
        airGain.gain.value = 0.09;
        air.connect(airFilter);
        airFilter.connect(airGain);
        airGain.connect(droneBus);
        air.start(ctxStart);
        air.stop(ctxStart + duration + 0.05);
      }
    }

    // Legacy Pro Mix Room-Tone Bed (ONLY when no v8.0 Director 08A beds are defined!)
    if (proMix && !hasV8SoundDesign && !muteSynthFallback) {
      const isRainTransit = timeline.beats.some(it => it.beat.environment && (it.beat.environment.type === 'vehicle_cabin' || it.beat.environment.weather === 'rain'));
      const firstClip = timeline.clips && timeline.clips[0];
      const storyHint = [
        opts?.storyId,
        timeline.storyId,
        timeline.episodeTitle,
        firstClip?.storyId,
        firstClip?.id,
        firstClip?.episodeTitle,
        firstClip?.clipTitle,
        firstClip?.location,
        firstClip?.unitLabel
      ].filter(Boolean).join(' ').toLowerCase();
      const hasStorageScene = timeline.beats.some(it => {
        const s = String(it.beat?.cutaway2d || it.beat?.scene || '').toLowerCase();
        const env = String(it.beat?.environment?.type || '').toLowerCase();
        return s.startsWith('storage_') || env.includes('storage') || env.includes('locker');
      });
      const isStorageFacility = !isRainTransit && (/locker|storage/.test(storyHint) || hasStorageScene);

      if (isRainTransit) {
        const rainSrc = ctx.createBufferSource();
        rainSrc.buffer = noiseBuf;
        rainSrc.loop = true;
        const rainBp = ctx.createBiquadFilter();
        rainBp.type = 'bandpass'; rainBp.frequency.value = 1450; rainBp.Q.value = 0.7;
        const rainG = ctx.createGain();
        rainG.gain.value = 0.055;
        rainSrc.connect(rainBp); rainBp.connect(rainG); rainG.connect(droneBus);
        rainSrc.start(ctxStart); rainSrc.stop(ctxStart + duration + 0.05);
      } else if (isStorageFacility) {
        const ballastFilter = ctx.createBiquadFilter();
        ballastFilter.type = 'bandpass';
        ballastFilter.frequency.value = 220;
        ballastFilter.Q.value = 1.1;
        ballastFilter.connect(droneBus);

        for (const [type, hz, amp] of [['triangle', 120, 0.032], ['sawtooth', 240, 0.014], ['sine', 360, 0.007]]) {
          const bOsc = ctx.createOscillator();
          const bG = ctx.createGain();
          bOsc.type = type;
          bOsc.frequency.value = hz;
          bG.gain.value = amp;
          bOsc.connect(bG); bG.connect(ballastFilter);
          bOsc.start(ctxStart); bOsc.stop(ctxStart + duration + 0.05);
        }

        const corrAir = ctx.createBufferSource();
        corrAir.buffer = noiseBuf;
        corrAir.loop = true;
        const corrBp = ctx.createBiquadFilter();
        corrBp.type = 'bandpass'; corrBp.frequency.value = 380; corrBp.Q.value = 1.8;
        const corrDry = ctx.createGain();
        corrDry.gain.value = 0.048;
        const corrSlap = ctx.createDelay(0.1);
        corrSlap.delayTime.value = 0.028;
        const corrWet = ctx.createGain();
        corrWet.gain.value = 0.022;

        corrAir.connect(corrBp);
        corrBp.connect(corrDry); corrDry.connect(droneBus);
        corrBp.connect(corrSlap); corrSlap.connect(corrWet); corrWet.connect(droneBus);
        corrAir.start(ctxStart); corrAir.stop(ctxStart + duration + 0.05);
      } else {
        for (const [hz, amp] of [[60, 0.055], [120, 0.028], [180, 0.012]]) {
          const hum = ctx.createOscillator();
          const hg = ctx.createGain();
          const lp = ctx.createBiquadFilter();
          hum.type = hz === 60 ? 'sine' : 'triangle';
          hum.frequency.value = hz;
          lp.type = 'lowpass'; lp.frequency.value = 260;
          hg.gain.value = amp;
          hum.connect(lp); lp.connect(hg); hg.connect(droneBus);
          hum.start(ctxStart); hum.stop(ctxStart + duration + 0.05);
        }
        const isRainInterior = !isRainTransit && !isStorageFacility && /front\s*door|frontdoor/.test(storyHint);
        if (isRainInterior) {
          const ambRain = ctx.createBufferSource();
          ambRain.buffer = noiseBuf;
          ambRain.loop = true;
          const ambLp = ctx.createBiquadFilter();
          ambLp.type = 'lowpass'; ambLp.frequency.value = 650; ambLp.Q.value = 0.7;
          const ambG = ctx.createGain();
          ambG.gain.value = 0.032;
          ambRain.connect(ambLp); ambLp.connect(ambG); ambG.connect(droneBus);
          ambRain.start(ctxStart); ambRain.stop(ctxStart + duration + 0.05);
        }
        const hasGasScene = timeline.beats.some(it => String(it.beat?.cutaway2d || it.beat?.scene || '').startsWith('shift_gas_'));
        const isGasStation = hasGasScene || /gas\s*station|highway\s*19|cooler/.test(storyHint);
        const isWatchtower = !isGasStation && /shift3am|watchtower/.test(storyHint);

        if (isGasStation) {
          for (const [hz, amp] of [[58, 0.042], [116, 0.022], [240, 0.008]]) {
            const gOsc = ctx.createOscillator();
            const gLp = ctx.createBiquadFilter();
            const gGain = ctx.createGain();
            gOsc.type = hz === 58 ? 'sine' : 'triangle';
            gOsc.frequency.value = hz;
            gLp.type = 'lowpass'; gLp.frequency.value = 320;
            gGain.gain.value = amp;
            gOsc.connect(gLp); gLp.connect(gGain); gGain.connect(droneBus);
            gOsc.start(ctxStart); gOsc.stop(ctxStart + duration + 0.05);
          }
          const gsRain = ctx.createBufferSource();
          gsRain.buffer = noiseBuf;
          gsRain.loop = true;
          const gsRainLp = ctx.createBiquadFilter();
          gsRainLp.type = 'lowpass'; gsRainLp.frequency.value = 920; gsRainLp.Q.value = 0.75;
          const gsRainG = ctx.createGain();
          gsRainG.gain.value = 0.042;
          gsRain.connect(gsRainLp); gsRainLp.connect(gsRainG); gsRainG.connect(droneBus);
          gsRain.start(ctxStart); gsRain.stop(ctxStart + duration + 0.05);
        } else if (isWatchtower) {
          const windSrc = ctx.createBufferSource();
          windSrc.buffer = noiseBuf;
          windSrc.loop = true;
          const windBp = ctx.createBiquadFilter();
          windBp.type = 'bandpass';
          windBp.frequency.setValueAtTime(260, ctxStart);
          windBp.frequency.linearRampToValueAtTime(420, ctxStart + duration * 0.5);
          windBp.frequency.linearRampToValueAtTime(230, ctxStart + duration);
          windBp.Q.value = 1.5;
          const windG = ctx.createGain();
          windG.gain.value = 0.056;
          windSrc.connect(windBp); windBp.connect(windG); windG.connect(droneBus);
          windSrc.start(ctxStart); windSrc.stop(ctxStart + duration + 0.05);

          const wtRain = ctx.createBufferSource();
          wtRain.buffer = noiseBuf;
          wtRain.loop = true;
          const wtRainBp = ctx.createBiquadFilter();
          wtRainBp.type = 'bandpass'; wtRainBp.frequency.value = 1150; wtRainBp.Q.value = 0.9;
          const wtRainG = ctx.createGain();
          wtRainG.gain.value = 0.024;
          wtRain.connect(wtRainBp); wtRainBp.connect(wtRainG); wtRainG.connect(droneBus);
          wtRain.start(ctxStart); wtRain.stop(ctxStart + duration + 0.05);
        }
      }
    }

    droneFilter.connect(droneBus);
    droneBus.connect(duckGain);

    // ---- 1c. BEAT/TENSION-DRIVEN ~110 BPM SYNTH OSTINATO (Gated OFF by Director 08A `ostinatoEnabled: false`!) ----
    const ostinatoAllowed = hasV8SoundDesign ? (soundDesign.ostinatoEnabled === true) : true;
    if (proMix && ostinatoAllowed && !muteSynthFallback && droneVolume > 0.01) {
      const ostFadeIn = Math.min(0.22, duration * 0.25);
      const ostHoldEnd = Math.max(ctxStart + ostFadeIn, ctxStart + duration - tailFadeDur);
      const ostinatoBus = ctx.createGain();
      ostinatoBus.gain.setValueAtTime(0.001, ctxStart);
      ostinatoBus.gain.linearRampToValueAtTime(droneVolume * 0.9, ctxStart + ostFadeIn);
      ostinatoBus.gain.setValueAtTime(droneVolume * 0.9, ostHoldEnd);
      ostinatoBus.gain.linearRampToValueAtTime(0.001, ctxStart + duration);

      const ostLp = ctx.createBiquadFilter();
      ostLp.type = 'lowpass';
      const lpStart = 145 + 70 * Math.max(0, Math.min(1, windowStartSec / totalDur));
      const lpEnd = 145 + 70 * Math.max(0, Math.min(1, windowEndSec / totalDur));
      ostLp.frequency.setValueAtTime(lpStart, ctxStart);
      ostLp.frequency.linearRampToValueAtTime(lpEnd, ctxStart + duration);
      ostLp.Q.value = 1.5;

      ostinatoBus.connect(ostLp);
      ostLp.connect(duckGain);

      const baseFreq = timeline.clips[0]?.droneFreqHz || 42;
      const bpm = 110;
      const stepSec = 60 / bpm / 2;
      const rootHz = Math.max(42, Math.min(58, (baseFreq || 42) * 1.15));
      const ratios = [1.0, 1.0, 1.1892, 1.0, 1.3348, 1.0, 1.0595, 1.0];
      const firstIdx = Math.ceil(windowStartSec / stepSec);
      const lastIdx = Math.floor((windowEndSec - 0.04) / stepSec);

      for (let si = firstIdx; si <= lastIdx; si++) {
        const gTime = si * stepSec;
        const localT = gTime - windowStartSec;
        if (localT < 0 || localT >= duration - 0.03) continue;

        let activeBeat = null;
        for (let bi = 0; bi < timeline.beats.length; bi++) {
          const it = timeline.beats[bi];
          if (gTime >= it.globalStart && gTime < it.globalEnd) {
            activeBeat = it.beat;
            break;
          }
        }
        if (activeBeat && activeBeat.audioMode === 'silence_vacuum') continue;
        if (activeBeat && activeBeat.audioMode === 'hard_cut_end' && gTime >= totalDur - 2.35) continue;

        const pulseVal = activeBeat
          ? (typeof activeBeat.pulse === 'number' ? activeBeat.pulse : (activeBeat.pulse ? 0.85 : 0.25))
          : 0.25;
        const shakeBoost = activeBeat && activeBeat.shake ? Math.min(0.25, activeBeat.shake * 0.015) : 0;
        const arcProgress = Math.max(0, Math.min(1, gTime / totalDur));
        const tension = Math.max(0.15, Math.min(1.0, 0.28 + pulseVal * 0.42 + arcProgress * 0.22 + shakeBoost));

        const stepInBar = ((si % 8) + 8) % 8;
        const accent = stepInBar === 0 ? 1.0 : (stepInBar === 4 ? 0.82 : 0.60);
        const noteFreq = rootHz * ratios[stepInBar];
        const noteDur = stepSec * 0.84;
        const t0 = ctxStart + localT;

        const osc = ctx.createOscillator();
        const og = ctx.createGain();
        osc.type = stepInBar % 2 === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(noteFreq, t0);
        const peak = (0.15 + tension * 0.14) * accent;
        og.gain.setValueAtTime(0.001, t0);
        og.gain.linearRampToValueAtTime(peak, t0 + 0.022);
        og.gain.exponentialRampToValueAtTime(0.001, t0 + noteDur);
        osc.connect(og);
        og.connect(ostinatoBus);
        osc.start(t0);
        osc.stop(t0 + noteDur + 0.02);
      }
    }

    // ---- 2. PER-BEAT MOTIVATED FOLEY STEMS / SFX, MAPPED ELEVENLABS VOICEOVERS & DUCKING WINDOWS ----
    const sfxBus = ctx.createGain();
    sfxBus.gain.value = sfxVolume;
    sfxBus.connect(comp);

    const voiceWindows = [];    // [localStart, localEnd]
    const silenceDrops = [];    // [localStart, localEnd]
    const silenceVacuums = [];  // [localStart, localEnd]
    const hushDrops = [];       // [localStart, localEnd]

    for (const item of timeline.beats) {
      const bStart = item.globalStart;
      const bEnd = item.globalEnd;
      if (bEnd <= windowStartSec || bStart >= windowEndSec) continue;

      const localBeatStart = Math.max(0, bStart - windowStartSec);
      const localBeatEnd = Math.min(duration, bEnd - windowStartSec);

      if (proMix && item.beat.audioMode === 'silence_vacuum' && localBeatEnd > localBeatStart + 0.05) {
        silenceVacuums.push([localBeatStart, localBeatEnd]);

        if (item.beat.overlay && !muteSynthFallback) {
          const vacStartGlobal = Math.max(bStart, windowStartSec);
          const vacEndGlobal = Math.min(bEnd, windowEndSec);
          const firstTickOffset = Math.ceil(Math.max(0, vacStartGlobal - bStart));
          for (let sec = firstTickOffset; bStart + sec < vacEndGlobal - 0.05; sec += 1.0) {
            const hitLocal = (bStart + sec) - windowStartSec;
            const ht = ctxStart + hitLocal;
            const hb = ctx.createOscillator();
            const hbg = ctx.createGain();
            hb.type = 'sine';
            hb.frequency.setValueAtTime(64, ht);
            hb.frequency.exponentialRampToValueAtTime(34, ht + 0.09);
            hbg.gain.setValueAtTime(0.001, ht);
            hbg.gain.linearRampToValueAtTime(0.16, ht + 0.01);
            hbg.gain.exponentialRampToValueAtTime(0.001, ht + 0.12);
            hb.connect(hbg); hbg.connect(sfxBus);
            hb.start(ht); hb.stop(ht + 0.14);

            const pip = ctx.createOscillator();
            const pipg = ctx.createGain();
            pip.type = 'sine';
            pip.frequency.value = 1420;
            pipg.gain.setValueAtTime(0.001, ht);
            pipg.gain.linearRampToValueAtTime(0.055, ht + 0.004);
            pipg.gain.exponentialRampToValueAtTime(0.001, ht + 0.032);
            pip.connect(pipg); pipg.connect(sfxBus);
            pip.start(ht); pip.stop(ht + 0.04);
          }
        }
      } else if (proMix && item.beat.audioMode === 'hush_drop' && localBeatEnd > localBeatStart + 0.05) {
        hushDrops.push([localBeatStart, localBeatEnd]);
      }

      // v8.0 Director 08B Motivated Foley Cues (plays REAL stem if present, else clean fallbackSfx; quiet beats play NOTHING!)
      const hasBeatFoleyList = Array.isArray(item.beat.foleyCues) && item.beat.foleyCues.length > 0;
      const hasD8bEpisode = !!(soundDesign && Array.isArray(soundDesign.foleyCues));
      let hasManualTick = false;

      if (hasBeatFoleyList) {
        const hasBeatVoice = !!(voiceMap && voiceMap.get(item.beat.id));
        for (const fc of item.beat.foleyCues) {
          if (fc.fallbackSfx === 'countdown_tick') hasManualTick = true;
          const hitGlobal = bStart + (Number(fc.offsetSec) || 0);
          if (hitGlobal >= windowStartSec - 0.02 && hitGlobal < windowEndSec) {
            const localHit = Math.max(0, hitGlobal - windowStartSec);
            const hitTime = ctxStart + localHit;
            const isRouletteFallback = fc.fallbackSfx === 'roulette_spin_lock' || fc.fallbackSfx === 'roulette_spin_lock_dark';
            const forceBuiltInRoulette = isRouletteFallback && lockBuiltInRoulette;
            const stemBuf = forceBuiltInRoulette ? null : (soundStemMap && soundStemMap.get(fc.id));
            if (stemBuf) {
              const src = ctx.createBufferSource();
              src.buffer = stemBuf;
              const cg = ctx.createGain();
              cg.gain.value = Number(fc.gain ?? 0.88);
              src.connect(cg);
              cg.connect(sfxBus);
              const maxDur = Math.min(stemBuf.duration, Math.max(0.25, windowEndSec - hitGlobal));
              src.start(hitTime, 0, maxDur);
            } else if ((!muteSynthFallback || forceBuiltInRoulette) && fc.fallbackSfx && fc.fallbackSfx !== 'none') {
              const fbGain = ctx.createGain();
              const baseCueGain = Math.max(0.05, Math.min(1.2, Number(fc.gain ?? 0.90)));
              fbGain.gain.value = (isRouletteFallback && hasBeatVoice) ? Math.min(1.0, baseCueGain * 0.85) : baseCueGain;
              fbGain.connect(sfxBus);
              const remDur = Math.max(0.4, item.dur - (Number(fc.offsetSec) || 0));
              const cueDur = (!isRouletteFallback && typeof fc.durationSec === 'number' && fc.durationSec > 0)
                ? Math.min(fc.durationSec, remDur + 0.35)
                : remDur;
              triggerSfx(ctx, fbGain, noiseBuf, fc.fallbackSfx, hitTime, cueDur);
            }
            const fb = fc.fallbackSfx || '';
            if (proMix && (fb === 'sting' || fb === 'glass_slam' || fb === 'door_bash_chain' || fb === 'bolt_cutter_snap') && localHit > 0.34) {
              silenceDrops.push([Math.max(0, localHit - 0.30), Math.max(0.02, localHit - 0.01)]);
            }
          }
        }
      } else if (!hasD8bEpisode) {
        // Legacy Schema v2/v3/v4 beat SFX scheduling (unchanged for existing stories)
        const sfxTimeGlobal = bStart + (item.beat.sfxOffsetSec || 0);
        if (!muteSynthFallback && sfxTimeGlobal >= windowStartSec - 0.02 && sfxTimeGlobal < windowEndSec) {
          const localHit = Math.max(0, sfxTimeGlobal - windowStartSec);
          triggerSfx(ctx, sfxBus, noiseBuf, item.beat.sfx, ctxStart + localHit, item.dur);

          const isMajorScare = item.beat.sfx === 'sting' || item.beat.sfx === 'glass_slam'
            || item.beat.sfx === 'door_bash_chain' || item.beat.sfx === 'bolt_cutter_snap'
            || (item.beat.sfx === 'bang' && (item.beat.shake || 0) >= 10);
          if (proMix && isMajorScare && localHit > 0.28) {
            silenceDrops.push([Math.max(0, localHit - 0.24), Math.max(0.02, localHit - 0.01)]);
          }
        }

        hasManualTick = (item.beat.sfx === 'countdown_tick')
          || (Array.isArray(item.beat.actionSfx) && item.beat.actionSfx.some(a => a && a.sfx === 'countdown_tick'));
        if (!muteSynthFallback && Array.isArray(item.beat.actionSfx)) {
          for (const asfx of item.beat.actionSfx) {
            const atGlobal = bStart + (Number(asfx.offsetSec) || 0);
            if (atGlobal >= windowStartSec - 0.02 && atGlobal < windowEndSec) {
              const localHit = Math.max(0, atGlobal - windowStartSec);
              triggerSfx(ctx, sfxBus, noiseBuf, asfx.sfx, ctxStart + localHit, Math.max(0.4, item.dur - (Number(asfx.offsetSec) || 0)));
              if (proMix && (asfx.sfx === 'sting' || asfx.sfx === 'glass_slam' || asfx.sfx === 'door_bash_chain' || asfx.sfx === 'bolt_cutter_snap') && localHit > 0.26) {
                silenceDrops.push([Math.max(0, localHit - 0.22), Math.max(0.02, localHit - 0.01)]);
              }
            }
          }
        }
      }

      // Auto-trigger exact 1.0s countdown ticks (5..1) + swell + "0" slam (skipped if user supplied a real stem on the dilemma cue!)
      const ovList = Array.isArray(item.beat.overlay) ? item.beat.overlay : (item.beat.overlay ? [item.beat.overlay] : []);
      const cdOv = ovList.find(o => o && o.type === 'dilemma_countdown');
      const hasRealCountdownStem = hasBeatFoleyList && item.beat.foleyCues.some(fc => soundStemMap && soundStemMap.get(fc.id));
      if (cdOv && !hasRealCountdownStem && !muteSynthFallback) {
        const countSec = Number(cdOv.seconds || 5);
        const offsets = [];
        for (let k = (hasManualTick ? 1 : 0); k < countSec; k++) offsets.push(k * 1.0);
        if (countSec >= 3) offsets.push(countSec - 0.5);
        offsets.forEach(off => {
          const atGlobal = bStart + off;
          if (off >= 0 && atGlobal < bEnd - 0.25 && atGlobal >= windowStartSec - 0.02 && atGlobal < windowEndSec) {
            triggerSfx(ctx, sfxBus, noiseBuf, 'countdown_tick', ctxStart + Math.max(0, atGlobal - windowStartSec), 0.24);
          }
        });

        const zeroAt = Math.min(bEnd - 0.25, bStart + countSec);
        const swellStartG = Math.max(bStart, zeroAt - 2.0);
        const swellEndG = Math.max(swellStartG + 0.2, zeroAt - 0.04);
        if (swellEndG > windowStartSec && swellStartG < windowEndSec) {
          const s0 = ctxStart + Math.max(0, swellStartG - windowStartSec);
          const s1 = ctxStart + Math.min(duration, swellEndG - windowStartSec);
          const sDur = Math.max(0.15, s1 - s0);
          const osc = ctx.createOscillator();
          const lp = ctx.createBiquadFilter();
          const g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(45, s0);
          osc.frequency.exponentialRampToValueAtTime(88, s0 + sDur);
          lp.type = 'lowpass'; lp.frequency.value = 180;
          g.gain.setValueAtTime(0.001, s0);
          g.gain.exponentialRampToValueAtTime(0.42, s0 + sDur * 0.94);
          g.gain.linearRampToValueAtTime(0.001, s0 + sDur);
          osc.connect(lp); lp.connect(g); g.connect(sfxBus);
          osc.start(s0); osc.stop(s0 + sDur + 0.04);
        }

        if (zeroAt > bStart && zeroAt >= windowStartSec && zeroAt < windowEndSec) {
          const slamT = ctxStart + (zeroAt - windowStartSec);
          triggerSfx(ctx, sfxBus, noiseBuf, 'bang', slamT, 0.45);
          triggerSfx(ctx, sfxBus, noiseBuf, 'sting', slamT + 0.01, 0.90);
        }
      }

      // ElevenLabs voice clip if uploaded for this beat ID
      const audioBuf = voiceMap && voiceMap.get(item.beat.id);
      if (audioBuf) {
        // NEVER pitch-shift voices: hard-lock native playbackRate = 1.0
        const rate = 1.0;
        const charObj = item.clipCharMap[item.beat.speakerCharacterId];
        const filterType = item.beat.voiceFilter || (charObj ? charObj.voiceFilter : 'clean');

        if (bStart >= windowStartSec) {
          const beatCap = Math.max(0, (bEnd - bStart) - 0.03);
          const maxPlay = Math.min(audioBuf.duration, beatCap, windowEndSec - bStart);
          if (maxPlay > 0.02) {
            const src = ctx.createBufferSource();
            src.buffer = audioBuf;
            src.playbackRate.value = rate;

            const clipEnv = ctx.createGain();
            clipEnv.gain.value = 1.0;
            src.connect(clipEnv);
            connectWithVoiceFilter(ctx, clipEnv, comp, filterType, voiceVolume, proMix);

            const localStart = bStart - windowStartSec;
            const tStart = ctxStart + localStart;
            if (maxPlay < audioBuf.duration - 0.005) {
              const fadeDur = Math.min(0.025, maxPlay * 0.4);
              clipEnv.gain.setValueAtTime(1.0, tStart);
              clipEnv.gain.setValueAtTime(1.0, Math.max(tStart, tStart + maxPlay - fadeDur));
              clipEnv.gain.linearRampToValueAtTime(0.001, tStart + maxPlay);
            }
            src.start(tStart, 0, maxPlay);
            voiceWindows.push([localStart, localStart + maxPlay]);
          }
        } else {
          const skipSec = windowStartSec - bStart;
          const remain = audioBuf.duration - skipSec;
          const beatRemainCap = Math.max(0, (bEnd - windowStartSec) - 0.03);
          const playDur = Math.min(remain, beatRemainCap, windowEndSec - windowStartSec);
          if (remain > 0.02 && playDur > 0.02) {
            const src = ctx.createBufferSource();
            src.buffer = audioBuf;
            src.playbackRate.value = rate;

            const clipEnv = ctx.createGain();
            clipEnv.gain.value = 1.0;
            src.connect(clipEnv);
            connectWithVoiceFilter(ctx, clipEnv, comp, filterType, voiceVolume, proMix);

            if (playDur < remain - 0.005) {
              const fadeDur = Math.min(0.025, playDur * 0.4);
              clipEnv.gain.setValueAtTime(1.0, ctxStart);
              clipEnv.gain.setValueAtTime(1.0, Math.max(ctxStart, ctxStart + playDur - fadeDur));
              clipEnv.gain.linearRampToValueAtTime(0.001, ctxStart + playDur);
            }
            src.start(ctxStart, skipSec, playDur);
            voiceWindows.push([0, playDur]);
          }
        }
      }
    }

    // Apply smooth zero-glitch Pro Mix auto-ducking, hush-drops & vacuum silence-drop gain curve!
    if (proMix && (voiceWindows.length || silenceDrops.length || silenceVacuums.length || hushDrops.length) && duration > 0.15) {
      const steps = Math.max(8, Math.min(3600, Math.ceil(duration * 40)));
      const curve = new Float32Array(steps);
      for (let i = 0; i < steps; i++) {
        const lt = (i / (steps - 1)) * duration;
        let g = 1.0;

        // Smooth voice auto-ducking (-6 dB while narrator/character speaks, gentle 0.08s/0.20s ramps)
        for (let vi = 0; vi < voiceWindows.length; vi++) {
          const [vs, ve] = voiceWindows[vi];
          if (lt >= vs - 0.08 && lt <= ve + 0.20) {
            let amt = 1.0;
            if (lt < vs) amt = (lt - (vs - 0.08)) / 0.08;
            else if (lt > ve) amt = 1.0 - (lt - ve) / 0.20;
            g = Math.min(g, 1.0 - 0.50 * Math.max(0, Math.min(1, amt)));
          }
        }

        // Deep hush_drop (-16 dB, ~0.16 linear) for hushed intimate maniac reveals
        for (let hi = 0; hi < hushDrops.length; hi++) {
          const [hs, he] = hushDrops[hi];
          if (lt >= hs - 0.08 && lt <= he + 0.14) {
            let amt = 1.0;
            if (lt < hs) amt = (lt - (hs - 0.08)) / 0.08;
            else if (lt > he) amt = 1.0 - (lt - he) / 0.14;
            g = Math.min(g, 1.0 - 0.84 * Math.max(0, Math.min(1, amt)));
          }
        }

        // Sustained silence_vacuum: strip drone + ostinato + room tone down to near-zero (~-46 dB)
        for (let svi = 0; svi < silenceVacuums.length; svi++) {
          const [svs, sve] = silenceVacuums[svi];
          if (lt >= svs && lt <= sve) {
            const edge = Math.min(1, (lt - svs) / 0.045, (sve - lt) / 0.045);
            g = Math.min(g, 1.0 - 0.995 * Math.max(0, edge));
          }
        }

        // Sharp pre-scare vacuum silence-drop right before sting / glass_slam / door_bash_chain impact!
        for (let si = 0; si < silenceDrops.length; si++) {
          const [ss, se] = silenceDrops[si];
          if (lt >= ss && lt <= se) {
            const edge = Math.min(1, (lt - ss) / 0.04, (se - lt) / 0.03);
            g = Math.min(g, 1.0 - 0.94 * Math.max(0, edge));
          }
        }
        curve[i] = Math.max(0.004, Math.min(1.0, g));
      }
      duckGain.gain.setValueCurveAtTime(curve, ctxStart, duration);
    }

    return { comp };
  }

  function playBuiltInSfxPreview(ctx, sfx, durSec, gainVal) {
    const dur = Math.max(0.5, Number(durSec) || 2.5);
    const noiseBuf = createNoiseBuffer(ctx, Math.min(4.0, Math.max(1.5, dur + 0.5)));
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -5.5;
    comp.knee.value = 10;
    comp.ratio.value = 4.5;
    comp.connect(ctx.destination);
    const g = ctx.createGain();
    g.gain.value = Math.max(0.05, Math.min(1.1, Number(gainVal ?? 0.90)));
    g.connect(comp);
    triggerSfx(ctx, g, noiseBuf, sfx, ctx.currentTime + 0.03, dur);
    return dur + 0.6;
  }

  async function renderOfflineAudioBuffer(timeline, windowStartSec, windowEndSec, voiceMap, opts) {
    const sampleRate = 48000;
    const dur = Math.max(0.1, windowEndSec - windowStartSec);
    const offline = new OfflineAudioContext(2, Math.ceil(dur * sampleRate), sampleRate);
    scheduleAudioSegment(offline, offline.destination, timeline, windowStartSec, windowEndSec, voiceMap, {
      ...opts,
      ctxStartOffset: 0
    });
    return await offline.startRendering();
  }

  global.HorrorAudio = {
    scheduleAudioSegment,
    renderOfflineAudioBuffer,
    playBuiltInSfxPreview
  };
})(window);
