// Builds the fire pictures of the fire-style choices on the sound-picking page (soundpick.html#prometheus): sheets of
// animation frames ("flipbooks") made by other people with 3D fire simulations or for games, all in the public domain
// (CC0). Who made each is in the page's credit line and in credits.html.
//   art/pick/fire/<name>.webp      one sheet of frames, with transparency
// From reports/firepick/assets/ (downloads, not in the repository; index.json there says where each came from).
// The sheets drawn on black have no transparency of their own: here the brightness of each pixel becomes its opacity,
// and its colour is brightened to match, so the fire can be drawn over the floor like any picture.
//   node tools/fire-sheets.js            (needs ffmpeg)
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), SRC = path.join(ROOT, 'reports', 'firepick', 'assets'), OUT = path.join(ROOT, 'art', 'pick', 'fire');
const ff = args => { const r = cp.spawnSync('ffmpeg', ['-v', 'error', '-y', ...args], { maxBuffer: 1 << 28 }); if (r.status !== 0) throw new Error('ffmpeg: ' + String(r.stderr).slice(0, 400)); return r.stdout; };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fire-'));
fs.mkdirSync(OUT, { recursive: true });
for (const f of fs.readdirSync(OUT)) if (/\.webp$/.test(f)) fs.unlinkSync(path.join(OUT, f));
// raw RGBA pixels of a picture
const raw = (file, w, h) => { const b = ff(['-i', file, '-vf', 'format=rgba', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-frames:v', '1', 'pipe:1']); if (b.length !== w * h * 4) throw new Error(file + ': ' + b.length + ' bytes, wanted ' + w * h * 4); return b; };
const save = (name, buf, w, h, q) => { const f = path.join(tmp, name + '.rgba'); fs.writeFileSync(f, buf); const out = path.join(OUT, name + '.webp'); ff(['-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', w + 'x' + h, '-i', f, '-c:v', 'libwebp', '-q:v', String(q || 84), '-pix_fmt', 'yuva420p', out]); return Math.round(fs.statSync(out).size / 1024); };
// frames first..last of a sheet (cols across, frames fw x fh), laid out again oc across
function frames(b, sheetW, fw, fh, cols, first, last, oc) {
  const n = last - first + 1, rows = Math.ceil(n / oc), out = Buffer.alloc(oc * fw * rows * fh * 4);
  for (let k = 0; k < n; k++) {
    const s = first + k, sx = (s % cols) * fw, sy = Math.floor(s / cols) * fh, dx = (k % oc) * fw, dy = Math.floor(k / oc) * fh;
    for (let y = 0; y < fh; y++) b.copy(out, ((dy + y) * oc * fw + dx) * 4, ((sy + y) * sheetW + sx) * 4, ((sy + y) * sheetW + sx + fw) * 4);
  }
  return [out, oc * fw, rows * fh];
}
const made = [];
// three fireballs of Unity's flipbook set: 8 x 8 frames of 128, drawn on black
for (const [n, out, lift] of [['01', 'ball-a', .55], ['02', 'ball-b', .6], ['03', 'ball-c', .55]]) {
  const b = raw(path.join(SRC, 'unity-fireball' + n, 'FireBall' + n + '_8x8.png'), 1024, 1024);
  // black becomes clear: opacity from the brightest channel (lifted so the body of the fire is solid), and the colour is
  // divided by that opacity, so that drawn over black it is the picture again
  for (let i = 0; i < b.length; i += 4) {
    const m = Math.max(b[i], b[i + 1], b[i + 2]);
    if (m < 4) { b[i] = b[i + 1] = b[i + 2] = b[i + 3] = 0; continue; }
    const a = Math.min(1, Math.pow(m / 255, lift));
    b[i] = Math.min(255, Math.round(b[i] / a)); b[i + 1] = Math.min(255, Math.round(b[i + 1] / a)); b[i + 2] = Math.min(255, Math.round(b[i + 2] / a)); b[i + 3] = Math.round(a * 255);
  }
  made.push([out, save(out, b, 1024, 1024), '8 x 8 of 128']);
}
// a standing flame of the same set: 16 x 4 frames of 64 x 128, already transparent
made.push(['flame-d', save('flame-d', raw(path.join(SRC, 'unity-flame03', 'Flame03_16x4.png'), 1024, 512), 1024, 512, 88), '16 x 4 of 64 x 128']);
// a flame rendered in Blender (rubberduck): of its 30 frames (6 across, 128 x 126) the ten of the steady flame, 5 x 2
{
  const [b, w, h] = frames(raw(path.join(SRC, 'rubberduck-blender25', 'flame_fire_6x5_128x126.png'), 768, 630), 768, 128, 126, 6, 12, 21, 5);
  made.push(['flame-e', save('flame-e', b, w, h, 88), '5 x 2 of 128 x 126']);
}
// a fireball with a tail (reivaxcorp): of its 50 frames (5 across, 216 x 72) the 24 in which it holds steady, 4 x 6
{
  const [b, w, h] = frames(raw(path.join(SRC, 'reivaxcorp-fire-explode', 'fireball_5x10_216x72.png'), 1080, 720), 1080, 216, 72, 5, 8, 31, 4);
  made.push(['comet-f', save('comet-f', b, w, h, 88), '4 x 6 of 216 x 72']);
}
// the burst (Soluna Software): 4 x 4 frames of 128, almost no smoke
made.push(['burst', save('burst', raw(path.join(SRC, 'soluna-effects', 'Explosion25.png'), 512, 512), 512, 512, 88), '4 x 4 of 128']);
for (const m of made) console.log(m[0] + '.webp  ' + m[2] + '  ' + m[1] + ' KB');
try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (e) { }
