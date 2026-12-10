// Soak test for fighter classes that are not in the game yet: plays each named class against every class in the roster
// (and against itself, plain and with its own upgrade three times) and reports what breaks.
//
//   node tools/soak.js --with brawl-pack9.js --keys paladin,priest [--n 3] [--lv 1]
//   --with a.js,b.js   files to load after the game's own packs (they are not in index.html)
//   --keys             the classes to test (default: every class the --with files add)
// For each class: crashes (with the rival and seed), fights where a number went bad (NaN health, position outside
// the arena), fights that ran to the clock, its win rate against the field, how long its fights last, and whether
// the same seed gives the same fight twice (it must: a climb is checked by playing it again).
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 && process.argv[i + 1] !== undefined ? process.argv[i + 1] : d; };
const extra = arg('with', '').split(',').filter(Boolean), N = +arg('n', '3'), LV = +arg('lv', '1');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const list = [...html.matchAll(/<script src="([^"?]+)[^"]*"><\/script>/g)].map(m => m[1]).filter(f => /^brawl-(sim|pack\d*|boons\d*)\.js$/.test(f));
const base = new Function(list.map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n;\n') + ';return ROSTER.slice()')();
let at = 0; list.forEach((f, i) => { if (/^brawl-(sim|pack\d*)\.js$/.test(f)) at = i + 1; });
list.splice(at, 0, ...extra.filter(f => !list.includes(f)));
// only the simulation half of a pack is loaded when it marks where its drawing starts
const src = list.map(f => { let s = fs.readFileSync(path.join(ROOT, f), 'utf8'); const cut = s.indexOf('// ---------- art ----------'); if (cut > 0 && extra.includes(f)) s = s.slice(0, cut); return s; }).join('\n;\n');
const S = new Function('LOOKS_STUB', src + ';return {FIGHTERS,ROSTER,makeBuild,addUpgrade,canTake,createMatch,AW,UP_IDS}')();
const keys = arg('keys', '') ? arg('keys', '').split(',') : S.ROSTER.filter(k => !base.includes(k));
const build = (k, sig, all) => { const b = S.makeBuild(k, -1, 1); for (let i = 0; i < sig; i++) if (S.canTake(b, 'sig')) S.addUpgrade(b, 'sig'); if (all) for (const id of S.UP_IDS) if (id !== 'sig' && S.canTake(b, id)) S.addUpgrade(b, id); if (LV > 1) b.lv = LV; return b; };
function play(a, b, seed, trace) {
  const m = S.createMatch(a, b, seed); let steps = 0, bad = '';
  while (!m.over && steps++ < 30000) {
    m.step(); m.events.length = 0;
    for (const f of m.f) if (!(f.hp === f.hp) || !(f.x >= -1 && f.x <= S.AW + 1 && f.y >= -1 && f.y <= S.AW + 1) || !(f.vx === f.vx) || !(f.r > 0)) { bad = bad || 'bad number at ' + m.t.toFixed(1) + 's (hp ' + f.hp + ', x ' + f.x + ', y ' + f.y + ', r ' + f.r + ')'; }
    if (bad) break;
  }
  return { w: m.draw ? -1 : m.winner, t: m.t, clock: m.t >= m.timeout, bad, sig: trace ? m.f.map(f => f.hp.toFixed(3) + '@' + f.x.toFixed(2)).join('|') + '|' + m.t.toFixed(3) : '' };
}
let fail = 0;
for (const k of keys) {
  if (!S.FIGHTERS[k]) { console.log(k + ': NOT A CLASS'); fail++; continue; }
  let w = 0, n = 0, T = 0, clock = 0, short = 0; const probs = [], worst = [];
  const go = (A, B, seed, tag, count) => {
    try {
      const r = play(A, B, seed); if (r.bad) probs.push(tag + ' seed ' + seed + ': ' + r.bad);
      if (count) { n++; T += r.t; if (r.w === 0) w++; if (r.clock) clock++; if (r.t < 4) short++; }
      return r;
    } catch (e) { probs.push(tag + ' seed ' + seed + ': CRASH ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e)); return null; }
  };
  for (const o of S.ROSTER) {
    let ww = 0, nn = 0;
    for (let s = 0; s < N; s++) { const r = go(build(k, 0), build(o, 0), 1000 + s * 77 + k.length, 'v ' + o, true); if (r) { nn++; if (r.w === 0) ww++; } const r2 = go(build(o, 0), build(k, 0), 5000 + s * 31, o + ' v (as second)', false); }
    if (nn) worst.push([o, ww / nn]);
    go(build(k, 3), build(o, 3), 9000, 'sig3 v ' + o + ' sig3', false);
  }
  go(build(k, 0), build(k, 0), 1, 'mirror', false); go(build(k, 3), build(k, 3), 2, 'mirror sig3', false);
  go(build(k, 3, true), build('mimic', 0), 3, 'every upgrade v mimic', false); go(build('mimic', 0), build(k, 0), 4, 'mimic v', false);
  let same = true;
  try { const a = play(build(k, 1), build('blade', 0), 4242, true), b = play(build(k, 1), build('blade', 0), 4242, true); same = a.sig === b.sig; } catch (e) { same = false; }
  worst.sort((a, b) => a[1] - b[1]);
  console.log(k.padEnd(12) + ' wins ' + (100 * w / Math.max(1, n)).toFixed(0).padStart(3) + '%  fight ' + (T / Math.max(1, n)).toFixed(1).padStart(5) + ' s  under 4 s: ' + short + '  to the clock: ' + clock + '  same twice: ' + (same ? 'yes' : 'NO') +
    '  loses to ' + worst.slice(0, 3).map(x => x[0] + ' ' + Math.round(x[1] * 100) + '%').join(', ') + '  beats ' + worst.slice(-3).map(x => x[0] + ' ' + Math.round(x[1] * 100) + '%').join(', '));
  for (const p of probs.slice(0, 6)) console.log('   PROBLEM ' + p);
  if (probs.length > 6) console.log('   ... and ' + (probs.length - 6) + ' more');
  if (probs.length || !same) fail++;
}
process.exit(fail ? 1 : 0);
