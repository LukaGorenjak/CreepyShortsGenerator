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

  function connectWithVoiceFilter(ctx, source, dest, filterType, gainVal) {
    const outGain = ctx.createGain();
    outGain.gain.value = gainVal ?? 1.0;

    if (filterType === 'door_muffle') {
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
    } else if (filterType === 'telephone' || filterType === 'bluetooth_tinny') {
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = filterType === 'telephone' ? 1350 : 1900;
      bp.Q.value = 1.6;
      source.connect(bp);
      bp.connect(outGain);
      outGain.connect(dest);
    } else if (filterType === 'pipe_echo') {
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
        // Cinematic horror sub-hit + dissonant metallic screech
        const sub = ctx.createOscillator();
        const subG = ctx.createGain();
        sub.type = 'sine';
        sub.frequency.setValueAtTime(105, t);
        sub.frequency.exponentialRampToValueAtTime(30, t + 0.55);
        subG.gain.setValueAtTime(0.001, t);
        subG.gain.linearRampToValueAtTime(0.75, t + 0.015);
        subG.gain.exponentialRampToValueAtTime(0.001, t + 1.15);
        sub.connect(subG); subG.connect(dest);
        sub.start(t); sub.stop(t + 1.2);

        // Tritone metallic shriek
        for (const freq of [622, 880, 1244]) {
          const osc = ctx.createOscillator();
          const f = ctx.createBiquadFilter();
          const g = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(freq, t);
          osc.frequency.exponentialRampToValueAtTime(freq * 0.94, t + 0.95);
          f.type = 'bandpass';
          f.frequency.value = freq * 1.4;
          f.Q.value = 5;
          g.gain.setValueAtTime(0.001, t);
          g.gain.linearRampToValueAtTime(0.14, t + 0.02);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.95);
          osc.connect(f); f.connect(g); g.connect(dest);
          osc.start(t); osc.stop(t + 1.0);
        }

        // Sharp transient noise burst
        const n = ctx.createBufferSource();
        n.buffer = noiseBuf;
        const nf = ctx.createBiquadFilter();
        nf.type = 'highpass'; nf.frequency.value = 1800;
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.32, t);
        ng.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
        n.connect(nf); nf.connect(ng); ng.connect(dest);
        n.start(t); n.stop(t + 0.3);
        break;
      }

      case 'creak': {
        // Metallic / wooden slow eerie creak
        for (let i = 0; i < 4; i++) {
          const ct = t + i * 0.22;
          const osc = ctx.createOscillator();
          const f = ctx.createBiquadFilter();
          const g = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(210 + i * 42, ct);
          osc.frequency.linearRampToValueAtTime(155 + i * 28, ct + 0.2);
          f.type = 'bandpass';
          f.frequency.value = 780 + i * 160;
          f.Q.value = 9;
          g.gain.setValueAtTime(0.001, ct);
          g.gain.linearRampToValueAtTime(0.16, ct + 0.04);
          g.gain.exponentialRampToValueAtTime(0.001, ct + 0.22);
          osc.connect(f); f.connect(g); g.connect(dest);
          osc.start(ct); osc.stop(ct + 0.24);
        }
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
        const dur = Math.min(3.2, Math.max(1.4, (beatDur || 3.0) - 0.1));
        const osc = ctx.createOscillator();
        const f = ctx.createBiquadFilter();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(65, t);
        osc.frequency.exponentialRampToValueAtTime(340, t + dur);
        f.type = 'bandpass';
        f.frequency.setValueAtTime(180, t);
        f.frequency.exponentialRampToValueAtTime(2200, t + dur);
        f.Q.value = 3.5;
        g.gain.setValueAtTime(0.001, t);
        g.gain.exponentialRampToValueAtTime(0.28, t + dur * 0.92);
        g.gain.linearRampToValueAtTime(0.001, t + dur);
        osc.connect(f); f.connect(g); g.connect(dest);
        osc.start(t); osc.stop(t + dur + 0.05);

        const n = ctx.createBufferSource();
        n.buffer = noiseBuf;
        const nf = ctx.createBiquadFilter();
        nf.type = 'bandpass';
        nf.frequency.setValueAtTime(300, t);
        nf.frequency.exponentialRampToValueAtTime(3600, t + dur);
        nf.Q.value = 2.0;
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.001, t);
        ng.gain.exponentialRampToValueAtTime(0.22, t + dur * 0.94);
        ng.gain.linearRampToValueAtTime(0.001, t + dur);
        n.connect(nf); nf.connect(ng); ng.connect(dest);
        n.start(t); n.stop(t + dur + 0.05);
        break;
      }

      case 'clink': {
        // Metallic brass chain/key clink
        for (const [delay, partials] of [[0, [2420, 3680, 5140]], [0.16, [2860, 4120]]]) {
          for (const freq of partials) {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.value = freq;
            g.gain.setValueAtTime(0.001, t + delay);
            g.gain.linearRampToValueAtTime(0.11, t + delay + 0.006);
            g.gain.exponentialRampToValueAtTime(0.001, t + delay + 0.28);
            osc.connect(g); g.connect(dest);
            osc.start(t + delay); osc.stop(t + delay + 0.3);
          }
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
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'square';
        osc.frequency.value = 1850;
        g.gain.setValueAtTime(0.16, t);
        g.gain.setValueAtTime(0.001, t + 0.12);
        g.gain.setValueAtTime(0.16, t + 0.22);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
        osc.connect(g); g.connect(dest);
        osc.start(t); osc.stop(t + 0.4);
        break;
      }

      case 'bolt_latch': {
        triggerSfx(ctx, dest, noiseBuf, 'clink', t, 0.3);
        triggerSfx(ctx, dest, noiseBuf, 'bang', t + 0.12, 0.3);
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
        const dur = Math.min(2.8, beatDur || 2.2);
        const n = ctx.createBufferSource();
        n.buffer = noiseBuf;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass'; lp.frequency.setValueAtTime(240, t); lp.frequency.exponentialRampToValueAtTime(75, t + dur);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.55, t + 0.15);
        g.gain.exponentialRampToValueAtTime(0.001, t + dur);
        n.connect(lp); lp.connect(g); g.connect(dest);
        n.start(t); n.stop(t + dur + 0.05);
        break;
      }
    }
  }

  // Schedules continuous horror drone + all SFX + any mapped ElevenLabs voice tracks
  // for the slice [windowStartSec, windowEndSec] relative to context time `ctxStartOffset`
  function scheduleAudioSegment(ctx, destNode, timeline, windowStartSec, windowEndSec, voiceMap, opts) {
    const duration = Math.max(0.1, windowEndSec - windowStartSec);
    const ctxStart = (opts && opts.ctxStartOffset) || 0;
    const droneVolume = opts?.droneVolume ?? 0.28;
    const sfxVolume = opts?.sfxVolume ?? 0.85;
    const voiceVolume = opts?.voiceVolume ?? 1.0;

    // Master limiter to guarantee crisp non-clipping export
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -8;
    comp.knee.value = 12;
    comp.ratio.value = 6;
    comp.attack.value = 0.003;
    comp.release.value = 0.15;
    comp.connect(destNode);

    const noiseBuf = createNoiseBuffer(ctx, Math.min(4.0, Math.max(1.5, duration)));

    // ---- 1. CONTINUOUS SUB-BASS HORROR DRONE + 3 A.M. ROOM-TONE BED (uninterrupted across seams!) ----
    const proMix = opts?.proMix !== false;
    const droneBus = ctx.createGain();
    droneBus.gain.setValueAtTime(0.001, ctxStart);
    droneBus.gain.linearRampToValueAtTime(droneVolume, ctxStart + 0.18);
    droneBus.gain.setValueAtTime(droneVolume, Math.max(ctxStart + 0.2, ctxStart + duration - 0.12));
    droneBus.gain.linearRampToValueAtTime(0.001, ctxStart + duration);

    // Pro Mix dynamic ducking + pre-scare vacuum silence-drop bus!
    const duckGain = ctx.createGain();
    duckGain.gain.value = 1.0;

    const droneFilter = ctx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.value = 145;
    droneFilter.Q.value = 2.4;

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.18;
    lfoGain.gain.value = 55;
    lfo.connect(lfoGain);
    lfoGain.connect(droneFilter.frequency);
    lfo.start(ctxStart);
    lfo.stop(ctxStart + duration + 0.05);

    const baseFreq = timeline.clips[0]?.droneFreqHz || 42;
    const endFreq = timeline.clips[timeline.clips.length - 1]?.droneFreqHz || 36;
    const totalDur = Math.max(1, timeline.totalDuration);

    for (const [type, detuneHz, gainLvl] of [['sine', 0, 0.65], ['sawtooth', 0.65, 0.22], ['triangle', -0.45, 0.25]]) {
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

    // Subtle dark room-air rumble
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

    // ---- 1b. SUBTLE 3 A.M. APARTMENT / TRANSIT ROOM-TONE FOLEY BED (Pro Mix) ----
    if (proMix) {
      const isRainTransit = timeline.beats.some(it => it.beat.environment && (it.beat.environment.type === 'vehicle_cabin' || it.beat.environment.weather === 'rain'));
      if (isRainTransit) {
        // Distant wet rain-on-bus-roof hiss + deep diesel idle thrum
        const rainSrc = ctx.createBufferSource();
        rainSrc.buffer = noiseBuf;
        rainSrc.loop = true;
        const rainBp = ctx.createBiquadFilter();
        rainBp.type = 'bandpass'; rainBp.frequency.value = 1450; rainBp.Q.value = 0.7;
        const rainG = ctx.createGain();
        rainG.gain.value = 0.055;
        rainSrc.connect(rainBp); rainBp.connect(rainG); rainG.connect(droneBus);
        rainSrc.start(ctxStart); rainSrc.stop(ctxStart + duration + 0.05);
      } else {
        // Subtle 3 a.m. quiet apartment mains/fridge 60Hz + 120Hz fluorescent hum!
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
      }
    }

    droneFilter.connect(droneBus);
    droneBus.connect(duckGain);
    duckGain.connect(comp);

    // ---- 2. PER-BEAT SFX, MAPPED ELEVENLABS VOICEOVERS & DUCKING / SILENCE-DROP WINDOWS ----
    const sfxBus = ctx.createGain();
    sfxBus.gain.value = sfxVolume;
    sfxBus.connect(comp);

    const voiceWindows = [];    // [localStart, localEnd]
    const silenceDrops = [];    // [localStart, localEnd]

    for (const item of timeline.beats) {
      const bStart = item.globalStart;
      const bEnd = item.globalEnd;
      if (bEnd <= windowStartSec || bStart >= windowEndSec) continue;

      const sfxTimeGlobal = bStart + (item.beat.sfxOffsetSec || 0);
      if (sfxTimeGlobal >= windowStartSec - 0.02 && sfxTimeGlobal < windowEndSec) {
        const localHit = Math.max(0, sfxTimeGlobal - windowStartSec);
        triggerSfx(ctx, sfxBus, noiseBuf, item.beat.sfx, ctxStart + localHit, item.dur);

        // Schedule 0.24s vacuum silence-drop right before major scare stingers!
        const isMajorScare = item.beat.sfx === 'sting' || item.beat.sfx === 'glass_slam'
          || (item.beat.sfx === 'bang' && (item.beat.shake || 0) >= 10);
        if (proMix && isMajorScare && localHit > 0.28) {
          silenceDrops.push([Math.max(0, localHit - 0.24), Math.max(0.02, localHit - 0.01)]);
        }
      }

      // Secondary timed kinetic action SFX (`beat.actionSfx: [{ sfx, offsetSec }]`)
      if (Array.isArray(item.beat.actionSfx)) {
        for (const asfx of item.beat.actionSfx) {
          const atGlobal = bStart + (Number(asfx.offsetSec) || 0);
          if (atGlobal >= windowStartSec - 0.02 && atGlobal < windowEndSec) {
            const localHit = Math.max(0, atGlobal - windowStartSec);
            triggerSfx(ctx, sfxBus, noiseBuf, asfx.sfx, ctxStart + localHit, Math.max(0.4, item.dur - (Number(asfx.offsetSec) || 0)));
            if (proMix && (asfx.sfx === 'sting' || asfx.sfx === 'glass_slam') && localHit > 0.26) {
              silenceDrops.push([Math.max(0, localHit - 0.22), Math.max(0.02, localHit - 0.01)]);
            }
          }
        }
      }

      // ElevenLabs voice clip if uploaded for this beat ID
      const audioBuf = voiceMap && voiceMap.get(item.beat.id);
      if (audioBuf) {
        const src = ctx.createBufferSource();
        src.buffer = audioBuf;
        const rate = item.audioPlaybackRate || 1.0;
        src.playbackRate.value = rate;

        const charObj = item.clipCharMap[item.beat.speakerCharacterId];
        const filterType = charObj ? charObj.voiceFilter : 'clean';
        connectWithVoiceFilter(ctx, src, comp, filterType, voiceVolume);

        if (bStart >= windowStartSec) {
          const maxPlay = Math.min(audioBuf.duration / rate, windowEndSec - bStart);
          if (maxPlay > 0.02) {
            const localStart = bStart - windowStartSec;
            src.start(ctxStart + localStart, 0, maxPlay * rate);
            voiceWindows.push([localStart, localStart + maxPlay]);
          }
        } else {
          const skipSec = (windowStartSec - bStart) * rate;
          const remain = audioBuf.duration - skipSec;
          if (remain > 0.02) {
            const playDur = Math.min(remain / rate, windowEndSec - windowStartSec);
            src.start(ctxStart, skipSec, playDur * rate);
            voiceWindows.push([0, playDur]);
          }
        }
      }
    }

    // Apply smooth zero-glitch Pro Mix auto-ducking & vacuum silence-drop gain curve!
    if (proMix && (voiceWindows.length || silenceDrops.length) && duration > 0.15) {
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

        // Sharp vacuum silence-drop right before sting / glass_slam impact!
        for (let si = 0; si < silenceDrops.length; si++) {
          const [ss, se] = silenceDrops[si];
          if (lt >= ss && lt <= se) {
            const edge = Math.min(1, (lt - ss) / 0.04, (se - lt) / 0.03);
            g = Math.min(g, 1.0 - 0.94 * Math.max(0, edge));
          }
        }
        curve[i] = Math.max(0.04, Math.min(1.0, g));
      }
      duckGain.gain.setValueCurveAtTime(curve, ctxStart, duration);
    }

    return { comp };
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
    renderOfflineAudioBuffer
  };
})(window);
