// The page half of the frame-exact video (tools/duel-video.js --exact). This function is put into the game's page
// before any of the game's own scripts run. It changes nothing in the game: it only stands in for the browser.
//
// Why: the browser's live recorder (MediaRecorder) drops and repeats frames and compresses in a hurry, so moving
// things, above all the names over the fighters, come out soft and uneven (the user, 2026-12-07: "Something about it is
// still blurry and not smooth to me. This is especially noticeable with the name floating above the units").
//
// What it does once the page says it is recording (window.__duel.state === 'recording'):
//   - Time stands still between frames. Each step moves the clock (requestAnimationFrame, performance.now, Date.now,
//     setTimeout) on by exactly 1/60 s, however long the step really took.
//   - The sound is rendered, not played: the game's AudioContext is an OfflineAudioContext that is run forward by
//     exactly 1/60 s per step, so every sound sits exactly on the frame that made it.
//   - The recorder is a stand-in. Every frame the game draws for the video is read off the canvas uncompressed and
//     sent to the tool (POST /__frame), which hands it to ffmpeg. Nothing is dropped, repeated or compressed here.
//   - The same stretch is kept as in the live recording: from just after the opening sync mark's hold to just before
//     the closing one (the white square is still drawn by the game and is found here by looking at the corner).
// The result is left in window.__exact for the tool.
function inPage() {
  if (window.__exact) return;
  const FPS = 60, RATE = 48000, MAX_S = 300;
  let W = 1080, H = 1920, KK = 1;          // the video canvas's real size, read when it is first seen (1440 x 2560 with ?vw=1440)
  const X = window.__exact = { on: false, ticks: 0, tick0: -1, f1: -1, k0: -1, f2: -1, keep: 0, sent: 0, audio: false, done: false, error: '' };
  const real = { raf: window.requestAnimationFrame.bind(window), st: window.setTimeout.bind(window), ct: window.clearTimeout.bind(window), now: performance.now.bind(performance), date: Date.now.bind(Date) };
  let vt = 0, vt0 = 0, date0 = 0, rafQ = [], tid = 1e9, cv = null, cx = null, off = null, offResume = null, offSuspend = null, rendering = null;
  const timers = new Map();
  const sleep = ms => new Promise(r => real.st(r, ms));
  const mc = new MessageChannel();
  const breath = () => new Promise(r => { mc.port1.onmessage = () => r(); mc.port2.postMessage(0); });   // lets the browser's own events through

  // ----- the clock -----
  window.requestAnimationFrame = cb => {
    if (X.on) { rafQ.push(cb); return 0; }
    return real.raf(ts => { if (!X.on && !X.done && window.__duel && window.__duel.state === 'recording') begin(); cb(ts); });
  };
  performance.now = () => X.on ? vt : real.now();
  Date.now = () => X.on ? Math.round(date0 + vt - vt0) : real.date();
  window.setTimeout = (fn, ms, ...a) => { if (!X.on) return real.st(fn, ms, ...a); timers.set(++tid, { t: vt + (+ms || 0), fn, a }); return tid; };
  window.clearTimeout = id => { if (!timers.delete(id)) real.ct(id); };

  // ----- the sound: rendered, not played -----
  const Offline = window.OfflineAudioContext;
  const Ctx = function () {
    if (off) return off;
    off = new Offline(2, RATE * MAX_S, RATE);
    offResume = off.resume.bind(off); offSuspend = off.suspend.bind(off);
    Object.defineProperty(off, 'state', { get: () => 'running' });          // the game waits for a running output
    off.resume = () => Promise.resolve(); off.suspend = () => Promise.resolve(); off.close = () => Promise.resolve();
    X.audio = true;
    return off;
  };
  window.AudioContext = Ctx; window.webkitAudioContext = Ctx;

  // ----- the recorder: a stand-in that only tells us which canvas is the video -----
  HTMLCanvasElement.prototype.captureStream = function () { cv = this; return { getTracks: () => [], getAudioTracks: () => [], getVideoTracks: () => [], addTrack() {} }; };
  window.MediaRecorder = class {
    static isTypeSupported(t) { return /webm/.test(t); }
    constructor(s, o) { this.state = 'inactive'; this.mimeType = (o && o.mimeType) || 'video/webm'; }
    start() { this.state = 'recording'; }
    stop() { this.state = 'inactive'; Promise.resolve().then(() => { try { if (this.ondataavailable) this.ondataavailable({ data: new Blob(['frame-exact'], { type: this.mimeType }) }); if (this.onstop) this.onstop(); } catch (e) { X.error = X.error || String(e && e.message || e); } }); }
  };

  async function audioTo(seconds) {
    if (!off) return;
    const p = offSuspend(seconds);
    if (!rendering) { rendering = off.startRendering(); rendering.catch(() => {}); } else offResume();
    await p;
  }
  // is the sync mark (a white square in the top-left corner) on this frame?
  function marked() { const d = cx.getImageData(Math.round(24 * KK), Math.round(24 * KK), Math.round(16 * KK), Math.round(16 * KK)).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] + d[i + 1] + d[i + 2]; return s / (d.length / 4 * 3) > 170; }

  async function begin() {
    X.on = true; vt0 = vt = real.now() + 100; date0 = real.date() + 100;
    try {
      // what the live recording's opening hold gave time for: the fonts and the pictures
      try { await Promise.all([document.fonts.load('700 96px Cinzel'), document.fonts.load('900 96px Cinzel'), document.fonts.load('italic 500 32px "Cormorant Garamond"')]); await document.fonts.ready; } catch (e) {}
      await sleep(900);
      let drawn = 0;
      for (;;) {
        const st = window.__duel && window.__duel.state;
        if (st === 'done' || st === 'error' || st === 'skip') break;
        if (X.ticks > FPS * (MAX_S - 5)) throw new Error('the duel ran past ' + MAX_S + ' seconds');
        X.ticks++; vt += 1000 / FPS;
        await audioTo(X.ticks / FPS);
        const due = [...timers].filter(e => e[1].t <= vt).sort((a, b) => a[1].t - b[1].t || a[0] - b[0]);
        for (const [id, t] of due) if (timers.delete(id)) { try { t.fn(...t.a); } catch (e) { X.error = X.error || String(e && e.message || e); } }
        const q = rafQ; rafQ = [];
        for (const cb of q) cb(vt);
        // one frame of the video per step while the game is recording
        const now = cv && window.Broadcast && Broadcast.stats ? Broadcast.stats().frames : 0;
        if (cv && now > drawn && X.f2 < 0) {
          const d = now - 1; drawn = now;
          if (X.tick0 < 0) { X.tick0 = X.ticks - d; cx = cv.getContext('2d'); W = cv.width; H = cv.height; KK = W / 1080; X.w = W; X.h = H; }
          const C = Broadcast.CLAP;
          if (X.f1 < 0) { if (marked()) { X.f1 = d; X.k0 = Math.ceil((d / FPS + (C.lead - C.at) + .02) * FPS - 1e-6); } }
          else if (d >= X.k0) {
            if (d > X.k0 + 60 && marked()) { X.f2 = d; X.keep = Math.floor((d / FPS - C.tailAt - .03) * FPS + 1e-6) - X.k0; }
            else {
              const r = await fetch('/__frame', { method: 'POST', body: cx.getImageData(0, 0, W, H).data });
              if (!r.ok) throw new Error('the tool refused a frame');
              X.sent++;
            }
          }
          if (d < X.k0 || X.k0 < 0) await sleep(4);        // the opening hold is where the game warms its drawing up: give pictures time to arrive
        }
        await breath();
      }
      X.on = false;
      if (X.f2 < 0 || X.keep < FPS * 3 || X.sent < X.keep) throw new Error('the video has no clean start and end (frames sent ' + X.sent + ', first mark ' + X.f1 + ', second mark ' + X.f2 + ')');
      // the sound for exactly the frames kept
      if (off && rendering) {
        offResume();
        const buf = await rendering, a = Math.round((X.tick0 + X.k0) / FPS * RATE), n = Math.round(X.keep / FPS * RATE);
        const L = buf.getChannelData(0), R = buf.numberOfChannels > 1 ? buf.getChannelData(1) : L, pcm = new Int16Array(n * 2);
        let peak = 0;
        for (let i = 0; i < n; i++) { const l = L[a + i] || 0, r = R[a + i] || 0; peak = Math.max(peak, Math.abs(l), Math.abs(r)); pcm[2 * i] = Math.max(-32768, Math.min(32767, Math.round(l * 32767))); pcm[2 * i + 1] = Math.max(-32768, Math.min(32767, Math.round(r * 32767))); }
        X.peak = +peak.toFixed(3);
        const r = await fetch('/__audio?rate=' + RATE, { method: 'POST', body: pcm });
        if (!r.ok) throw new Error('the tool refused the sound');
        X.sound = true;
      }
    } catch (e) { X.on = false; X.error = String(e && e.message || e); }
    X.done = true;
  }
}
module.exports = { script: '(' + inPage.toString() + ')()' };
