// Render intro.html into an MP4 video (1920x1080, 30 fps, with its sound).
// Every frame is exact: the page runs on a fake clock that is stepped one frame at a time,
// and every CSS animation/transition is set to that frame's time before the screenshot.
// The sound effects are rendered offline at the exact times the page played them.
// Usage: node art/intro/tools/render_video.js [out.mp4]
const { chromium } = require("playwright");
const { spawn } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");

const ROOT = path.resolve(__dirname, "..", "..", "..");
const OUT = path.resolve(process.argv[2] || path.join(ROOT, "kenos-intro.mp4"));
const W = 1920, H = 1080, FPS = 30, HOLD_S = 2.5, SR = 48000;

function run(cmd, args, opts = {}) {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, args, { stdio: ["pipe", "ignore", "inherit"], ...opts });
    p.on("error", reject);
    p.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`${cmd} exited ${code}`))));
    if (opts.feed) opts.feed(p.stdin);
  });
}

(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "intro-"));
  const videoOnly = path.join(tmp, "video.mp4"), wav = path.join(tmp, "audio.wav");

  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await page.clock.install({ time: 0 });
  await page.goto("file://" + path.join(ROOT, "intro.html"));
  await page.addStyleTag({ content: ".hint { display: none !important; }" });
  await page.evaluate(async () => {
    await Promise.all(['16px "Press Start 2P"', '16px "Archivo Black"'].map((f) => document.fonts.load(f, "PRODUCTION KANEL GANG")));
    await document.fonts.ready;
    await Promise.all([...document.images].map((i) => i.decode().catch(() => {})));
  });

  // freeze time: from here it only moves when a frame is stepped
  const now0 = await page.evaluate(() => Date.now());
  await page.clock.pauseAt(now0 + 1000);

  // track when each animation starts (fake time), log sounds instead of playing them, start the intro
  await page.evaluate(() => {
    window.__t0 = Date.now();
    window.__starts = new Map();
    window.__events = [];
    window.__track = () => {
      const now = Date.now();
      for (const a of document.getAnimations()) if (!__starts.has(a)) __starts.set(a, now);
    };
    new MutationObserver(__track).observe(document, { subtree: true, childList: true, characterData: true, attributes: true });
    window.__orig = { ...sfx };
    for (const k of Object.keys(sfx)) sfx[k] = () => __events.push([k, Date.now() - __t0]);
    play();
    __track();
  });

  const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-i", "-",
    "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p", "-movflags", "+faststart", videoOnly],
    { stdio: ["pipe", "ignore", "inherit"] });
  const ffDone = new Promise((res, rej) => ff.on("close", (c) => (c === 0 ? res() : rej(new Error("ffmpeg video " + c)))));

  let frame = 0, clockMs = 0, endFrame = Infinity;
  while (frame < endFrame) {
    const target = Math.round((frame * 1000) / FPS);
    if (target > clockMs) { await page.clock.runFor(target - clockMs); clockMs = target; }
    const done = await page.evaluate(() => {
      __track();
      const now = Date.now();
      for (const a of document.getAnimations()) { a.pause(); a.currentTime = now - __starts.get(a); }
      return !running;
    });
    if (done && endFrame === Infinity) endFrame = frame + Math.round(HOLD_S * FPS);
    const png = await page.screenshot({ type: "png" });
    if (!ff.stdin.write(png)) await new Promise((r) => ff.stdin.once("drain", r));
    frame++;
    if (frame % 60 === 0) process.stdout.write(`  ${frame} frames\n`);
  }
  ff.stdin.end();
  await ffDone;
  const seconds = frame / FPS;

  // the soundtrack: replay every logged sound effect at its time, offline
  const wavB64 = await page.evaluate(async ({ seconds, SR }) => {
    const oc = new OfflineAudioContext(2, Math.ceil(seconds * SR), SR);
    ac = oc;
    let base = 0;
    tone = function ({ type = "sine", f0 = 440, f1 = f0, dur = 0.2, vol = 0.15, at = 0 }) {
      const t = base + at, o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(f1, 1), t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + 0.05);
    };
    noise = function ({ dur = 0.3, vol = 0.25, from = 4000, to = 300 } = {}) {
      const len = Math.floor(ac.sampleRate * dur), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = base;
      s.buffer = buf; f.type = "bandpass"; f.Q.value = 0.8;
      f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      s.connect(f).connect(g).connect(ac.destination); s.start(t);
    };
    for (const [name, ms] of __events) { base = ms / 1000; __orig[name](); }
    const buf = await oc.startRendering();
    // 16-bit stereo WAV, with a gentle limiter so stacked hits don't clip
    const n = buf.length, L = buf.getChannelData(0), R = buf.getChannelData(1);
    let peak = 0;
    for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
    const gain = peak > 0.95 ? 0.95 / peak : 1;
    const out = new DataView(new ArrayBuffer(44 + n * 4));
    const str = (o, s) => [...s].forEach((c, i) => out.setUint8(o + i, c.charCodeAt(0)));
    str(0, "RIFF"); out.setUint32(4, 36 + n * 4, true); str(8, "WAVEfmt ");
    out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, 2, true);
    out.setUint32(24, SR, true); out.setUint32(28, SR * 4, true); out.setUint16(32, 4, true); out.setUint16(34, 16, true);
    str(36, "data"); out.setUint32(40, n * 4, true);
    for (let i = 0, o = 44; i < n; i++, o += 4) {
      out.setInt16(o, Math.max(-1, Math.min(1, L[i] * gain)) * 32767, true);
      out.setInt16(o + 2, Math.max(-1, Math.min(1, R[i] * gain)) * 32767, true);
    }
    let bin = "";
    const bytes = new Uint8Array(out.buffer);
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  }, { seconds, SR });
  fs.writeFileSync(wav, Buffer.from(wavB64, "base64"));
  await browser.close();

  await run("ffmpeg", ["-y", "-loglevel", "error", "-i", videoOnly, "-i", wav,
    "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", OUT]);
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(`${OUT}  ${frame} frames, ${seconds.toFixed(2)} s`);
})().catch((e) => { console.error(e); process.exit(1); });
