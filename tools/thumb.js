// The thumbnail of a video: "X VS X" in the two fighters' colours, with nothing that gives the result away.
// (The user, 2026-12-24: "We should design out thumbnails to be non spoilers and probably specially made. Like clearly
// showing x vs x on the screen." The design they chose is drawn by tools/thumb-page.html, with the game's own art.)
//
//   node tools/thumb.js --take videos/2027-08-07/take-4      the two who fight in that take (from its ladder.json and
//                                                            meta.json); writes thumb.png into the take's folder
//   node tools/thumb.js --a skeleton --b goblin --out C:/some/where/thumb.png     any two classes (keys)
//   --ca e0662b --cb 3f8fd1     their colours as a climb stores them (six hex digits; left out = the class's own).
// The page then does what the video does: when the two colours are close, the second fighter is recoloured (--apart 0: not).
// The picture is 1080 x 1920 (9:16), a PNG well under YouTube's 2 MB. It is uploaded by hand in YouTube Studio
// (Video details, Thumbnail, "Upload file"); nothing here talks to YouTube or to the game's database.
const fs = require('fs'), path = require('path'), cp = require('child_process');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 && process.argv[i + 1] !== undefined ? process.argv[i + 1] : d; };
const take = arg('take', '') ? path.resolve(arg('take', '')) : '';
let a = arg('a', ''), b = arg('b', ''), ca = arg('ca', ''), cb = arg('cb', ''), na = '', nb = '', out = arg('out', '');
if (take) {
  // each player's best climb, the two highest, in the order the video names them
  const ladder = JSON.parse(fs.readFileSync(path.join(take, 'ladder.json'), 'utf8')), meta = JSON.parse(fs.readFileSync(path.join(take, 'meta.json'), 'utf8'));
  // only climbs made under the rules the video was recorded with count (a day can hold two sets of rules)
  // and only climbs written inside the day, by the game's own window (Net.clean in brawl-net.js): a climb finished after
  // the day closed is still filed under that day, but the video does not count it
  const d0 = Date.parse((meta.day || '') + 'T00:00:00Z'), inDay = e => !Number.isFinite(d0) || !Number.isFinite(e.t) || (e.t >= d0 - 60000 && e.t <= d0 + 86400000 + 600000);
  // (and climbs made under earlier rules that the page of this video still read: brawl-legacy.js)
  const KEPT = (() => { try { return [...fs.readFileSync(path.join(__dirname, '..', 'brawl-legacy.js'), 'utf8').matchAll(/^  '?([0-9a-f]{10})'?:\{/gm)].map(m => m[1]); } catch (e) { return []; } })();
  const best = Object.values(ladder).map(cl => Object.values(cl).filter(e => (!meta.rules || !e.v || e.v === meta.rules || (KEPT.includes(e.v) && !KEPT.includes(meta.rules))) && inDay(e)).sort((x, y) => y.r - x.r || x.t - y.t)[0]).filter(Boolean).sort((x, y) => y.r - x.r || x.t - y.t).slice(0, 2);
  if (best.length < 2) throw new Error('that take has fewer than two fighters');
  const who = meta.duel && meta.duel.who || [];
  if (who.length === 2 && best[0].n !== who[0] && best[1].n === who[0]) best.reverse();
  a = best[0].k; b = best[1].k; const hex = c => /^#?[0-9a-fA-F]{6}$/.test(String(c || '')) ? String(c).replace('#', '') : ''; ca = hex(best[0].c); cb = hex(best[1].c);
  if (a === b) { na = best[0].n; nb = best[1].n; }          // two of the same class: the players' names tell them apart
  out = out || path.join(take, 'thumb.png');
}
if (!a || !b) { console.log('give --take <folder of a take>, or --a <class> --b <class> [--out file.png]'); process.exit(2); }
out = path.resolve(out || 'thumb.png');
const q = new URLSearchParams({ a, b }); if (ca !== '') q.set('ca', String(ca).replace('#', '')); if (cb !== '') q.set('cb', String(cb).replace('#', '')); if (arg('apart', '') === '0') q.set('apart', '0'); if (na) q.set('na', na); if (nb) q.set('nb', nb);
const r = cp.spawnSync(process.execPath, [path.join(__dirname, 'shot.js'), '--url', 'tools/thumb-page.html?' + q, '--title', 'ready', '--size', '1080x1920', '--out', out, '--eval', 'document.title'], { encoding: 'utf8' });
process.stdout.write(r.stdout || ''); process.stderr.write(r.stderr || '');
if (r.status !== 0 || !fs.existsSync(out)) { console.log('the thumbnail was not made'); process.exit(1); }
console.log('[thumb] ' + a + ' v ' + b + ': ' + out + ' (' + Math.round(fs.statSync(out).size / 1024) + ' KB)');
