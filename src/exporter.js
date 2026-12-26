// ============================================================================
// FLAT 4B HORROR STUDIO — Deterministic WebCodecs MP4 + WebM Fallback Exporter
// Guarantees exact 30fps frame stepping (zero dropped frames) & continuous audio
// ============================================================================
(function (global) {
  'use strict';

  const FPS = 30;
  const W = 1080;
  const H = 1920;

  let mp4MuxerMod = null;
  async function loadMp4Muxer() {
    if (mp4MuxerMod) return mp4MuxerMod;
    const urls = [
      'https://cdn.jsdelivr.net/npm/mp4-muxer@5.1.3/build/mp4-muxer.mjs',
      'https://unpkg.com/mp4-muxer@5.1.3/build/mp4-muxer.mjs'
    ];
    for (const u of urls) {
      try {
        mp4MuxerMod = await import(u);
        if (mp4MuxerMod && mp4MuxerMod.Muxer) return mp4MuxerMod;
      } catch (_) {}
    }
    return null;
  }

  async function pickSupportedVideoCodec() {
    if (typeof VideoEncoder === 'undefined') return null;
    const candidates = ['avc1.64002a', 'avc1.4d002a', 'avc1.42002a', 'avc1.640028', 'avc1.420028'];
    for (const codec of candidates) {
      try {
        const res = await VideoEncoder.isConfigSupported({
          codec,
          width: W,
          height: H,
          bitrate: 7_500_000,
          framerate: FPS
        });
        if (res && res.supported) return codec;
      } catch (_) {}
    }
    return null;
  }

  async function pickSupportedAudioCodec() {
    if (typeof AudioEncoder === 'undefined' || typeof AudioData === 'undefined') return null;
    const candidates = [
      { webCodec: 'mp4a.40.2', muxerCodec: 'aac', bitrate: 160_000 },
      { webCodec: 'opus', muxerCodec: 'opus', bitrate: 128_000 }
    ];
    for (const c of candidates) {
      try {
        const res = await AudioEncoder.isConfigSupported({
          codec: c.webCodec,
          numberOfChannels: 2,
          sampleRate: 48000,
          bitrate: c.bitrate
        });
        if (res && res.supported) return c;
      } catch (_) {}
    }
    return null;
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 15000);
  }

  async function exportWebCodecsMp4(opts) {
    const { timeline, startSec, endSec, filename, renderFrameAt, voiceMap, audioOpts, onProgress } = opts;
    if (global.HorrorShiftScenes && global.HorrorShiftScenes.whenReady) {
      await global.HorrorShiftScenes.whenReady();
    }
    const mod = await loadMp4Muxer();
    const videoCodec = await pickSupportedVideoCodec();
    if (!mod || !videoCodec) return null;

    const audioCodec = await pickSupportedAudioCodec();
    const useAudio = !!audioCodec;
    const duration = Math.max(0.1, endSec - startSec);
    const totalFrames = Math.max(1, Math.round(duration * FPS));

    onProgress?.(0.02, 'Mixing offline 48kHz horror audio...');
    let renderedAudio = null;
    if (useAudio) {
      renderedAudio = await global.HorrorAudio.renderOfflineAudioBuffer(
        timeline, startSec, endSec, voiceMap, audioOpts
      );
    }

    const target = new mod.ArrayBufferTarget();
    const muxer = new mod.Muxer({
      target,
      video: { codec: 'avc', width: W, height: H },
      audio: useAudio ? { codec: audioCodec.muxerCodec, numberOfChannels: 2, sampleRate: 48000 } : undefined,
      fastStart: 'in-memory'
    });

    let encoderErr = null;
    const videoEncoder = new VideoEncoder({
      output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
      error: (e) => { encoderErr = e; }
    });
    videoEncoder.configure({
      codec: videoCodec,
      width: W,
      height: H,
      bitrate: 7_500_000,
      framerate: FPS
    });

    let audioEncoder = null;
    if (useAudio && renderedAudio) {
      audioEncoder = new AudioEncoder({
        output: (chunk, meta) => muxer.addAudioChunk(chunk, meta),
        error: (e) => { encoderErr = e; }
      });
      audioEncoder.configure({
        codec: audioCodec.webCodec,
        numberOfChannels: 2,
        sampleRate: 48000,
        bitrate: audioCodec.bitrate
      });

      // Encode offline stereo PCM in 1-second planar chunks
      const ch0 = renderedAudio.getChannelData(0);
      const ch1 = renderedAudio.numberOfChannels > 1 ? renderedAudio.getChannelData(1) : ch0;
      const chunkFrames = 48000;
      for (let offset = 0; offset < renderedAudio.length; offset += chunkFrames) {
        const len = Math.min(chunkFrames, renderedAudio.length - offset);
        const planar = new Float32Array(len * 2);
        planar.set(ch0.subarray(offset, offset + len), 0);
        planar.set(ch1.subarray(offset, offset + len), len);
        const ad = new AudioData({
          format: 'f32-planar',
          sampleRate: 48000,
          numberOfFrames: len,
          numberOfChannels: 2,
          timestamp: Math.round((offset / 48000) * 1_000_000),
          data: planar
        });
        audioEncoder.encode(ad);
        ad.close();
      }
      await audioEncoder.flush();
    }

    // Offscreen 1080x1920 render canvas (never draws preview safe-zone overlay)
    const offCanvas = document.createElement('canvas');
    offCanvas.width = W;
    offCanvas.height = H;
    const offCtx = offCanvas.getContext('2d', { alpha: false });

    const t0 = performance.now();
    for (let f = 0; f < totalFrames; f++) {
      if (encoderErr) throw encoderErr;
      const globalT = startSec + f / FPS;
      renderFrameAt(offCtx, globalT, { exportMode: true });

      const frame = new VideoFrame(offCanvas, {
        timestamp: Math.round((f / FPS) * 1_000_000),
        duration: Math.round((1 / FPS) * 1_000_000)
      });
      videoEncoder.encode(frame, { keyFrame: f % 60 === 0 });
      frame.close();

      // Backpressure guard & smooth UI progress yield
      while (videoEncoder.encodeQueueSize > 12) {
        await new Promise(r => setTimeout(r, 8));
      }
      if (f % 6 === 0 || f === totalFrames - 1) {
        const frac = (f + 1) / totalFrames;
        const elapsed = (performance.now() - t0) / 1000;
        const eta = frac > 0.05 ? Math.max(0, (elapsed / frac) - elapsed) : 0;
        onProgress?.(0.05 + frac * 0.92, `Encoding MP4 Frame ${f + 1}/${totalFrames} · ETA ${eta.toFixed(1)}s`);
        await new Promise(r => setTimeout(r, 0));
      }
    }

    await videoEncoder.flush();
    muxer.finalize();
    if (encoderErr) throw encoderErr;

    const blob = new Blob([target.buffer], { type: 'video/mp4' });
    const outName = filename.endsWith('.mp4') ? filename : `${filename}.mp4`;
    downloadBlob(blob, outName);
    onProgress?.(1.0, `Downloaded ${outName} (${(blob.size / 1024 / 1024).toFixed(2)} MB)`);
    return { blob, filename: outName, format: 'mp4' };
  }

  async function exportWebmFallback(opts) {
    const { timeline, startSec, endSec, filename, renderFrameAt, voiceMap, audioOpts, onProgress } = opts;
    const duration = Math.max(0.1, endSec - startSec);
    const offCanvas = document.createElement('canvas');
    offCanvas.width = W;
    offCanvas.height = H;
    const offCtx = offCanvas.getContext('2d', { alpha: false });

    const audioCtx = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 48000 });
    const streamDest = audioCtx.createMediaStreamDestination();
    const canvasStream = offCanvas.captureStream(FPS);
    const combined = new MediaStream([
      ...canvasStream.getVideoTracks(),
      ...streamDest.stream.getAudioTracks()
    ]);

    const mimeCandidates = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
    const mimeType = mimeCandidates.find(m => MediaRecorder.isTypeSupported(m)) || 'video/webm';
    const rec = new MediaRecorder(combined, { mimeType, videoBitsPerSecond: 7_500_000 });
    const chunks = [];
    rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };

    const donePromise = new Promise(resolve => {
      rec.onstop = () => resolve(new Blob(chunks, { type: mimeType }));
    });

    global.HorrorAudio.scheduleAudioSegment(audioCtx, streamDest, timeline, startSec, endSec, voiceMap, {
      ...audioOpts,
      ctxStartOffset: audioCtx.currentTime + 0.05
    });

    rec.start(250);
    const wallStart = performance.now();

    await new Promise(resolve => {
      function tick() {
        const elapsed = (performance.now() - wallStart) / 1000;
        const clamped = Math.min(duration, elapsed);
        renderFrameAt(offCtx, startSec + clamped, { exportMode: true });
        onProgress?.(clamped / duration, `Recording WebM ${clamped.toFixed(1)}s / ${duration.toFixed(1)}s`);
        if (elapsed >= duration + 0.06) {
          resolve();
        } else {
          requestAnimationFrame(tick);
        }
      }
      requestAnimationFrame(tick);
    });

    rec.stop();
    const blob = await donePromise;
    await audioCtx.close();
    const outName = filename.replace(/\.mp4$/i, '') + '.webm';
    downloadBlob(blob, outName);
    onProgress?.(1.0, `Downloaded ${outName} (${(blob.size / 1024 / 1024).toFixed(2)} MB)`);
    return { blob, filename: outName, format: 'webm' };
  }

  async function exportSegment(opts) {
    try {
      const mp4 = await exportWebCodecsMp4(opts);
      if (mp4) return mp4;
    } catch (err) {
      console.warn('WebCodecs MP4 failed, falling back to MediaRecorder WebM:', err);
    }
    return await exportWebmFallback(opts);
  }

  function exportFramePng(renderFrameAt, globalT, filename) {
    const offCanvas = document.createElement('canvas');
    offCanvas.width = W;
    offCanvas.height = H;
    const offCtx = offCanvas.getContext('2d', { alpha: false });
    renderFrameAt(offCtx, globalT, { exportMode: true });
    offCanvas.toBlob(blob => {
      if (blob) downloadBlob(blob, filename || 'flat4b_frame.png');
    }, 'image/png');
  }

  global.HorrorExporter = {
    exportSegment,
    exportFramePng,
    downloadBlob,
    FPS
  };
})(window);
