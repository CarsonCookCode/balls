// Reads the ratings left on rate.html (the page where each fighter is rated 1 to 10 for its idea, look, sound and
// mechanics) from the play log, and prints them: one table a rater, then every fighter's average across raters.
//   node tools/rate-read.js                 the last 30 days
//   node tools/rate-read.js --days 60       further back
//   node tools/rate-read.js --csv           as comma-separated lines (rater, fighter, idea, look, sound, mechanics)
// It only reads (one GET of log/<day>.json for each day); nothing here writes to the database.
// A rating is a `rate1` entry: d = {k: fighter key, by: the name typed on the page, i, v, s, m} (0 = not rated). The
// newest entry for a fighter from one device wins; a device is named by the name typed there, or by its id if none was.
const fs = require('fs'), path = require('path');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 && process.argv[i + 1] !== undefined ? process.argv[i + 1] : d; };
const ROOT = path.join(__dirname, '..'), DAYS = Math.max(1, +arg('days', 30) || 30), CSV = process.argv.includes('--csv');
const url = (/const NET=\{url:'([^']*)'/.exec(fs.readFileSync(path.join(ROOT, 'brawl-net.js'), 'utf8')) || [])[1];
const { load } = require('./loadbrawl');
const S = new Function(load('sim') + ';return {FIGHTERS,ROSTER}')();
(async () => {
  const last = {};                                          // device id -> fighter key -> newest entry
  for (let n = DAYS - 1; n >= 0; n--) {
    const day = new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);
    let j = null; try { j = await (await fetch(url + '/log/' + day + '.json')).json(); } catch (e) { console.log('could not read ' + day + ': ' + e.message); continue; }
    for (const [pid, entries] of Object.entries(j || {})) for (const e of Object.values(entries || {})) {
      if (!e || e.e !== 'rate1') continue;
      let d = e.d; try { if (typeof d === 'string') d = JSON.parse(d); } catch (x) { continue; }
      if (!d || !S.FIGHTERS[d.k]) continue;
      const L = last[pid] || (last[pid] = {});
      if (!L[d.k] || e.t > L[d.k].t) L[d.k] = { t: e.t, by: String(d.by || '').trim(), i: d.i | 0, v: d.v | 0, s: d.s | 0, m: d.m | 0 };
    }
  }
  const raters = Object.keys(last).map(pid => { const rows = last[pid], names = Object.values(rows).map(r => r.by).filter(Boolean); return { pid, name: names.length ? names[names.length - 1] : 'device ' + pid.slice(0, 6), rows }; });
  if (!raters.length) { console.log('no ratings in the last ' + DAYS + ' days'); return; }
  const P = ['i', 'v', 's', 'm'], H = ['idea', 'look', 'sound', 'mech'], cell = v => v ? String(v).padStart(5) : '    -';
  if (CSV) { console.log('rater,fighter,idea,look,sound,mechanics'); for (const R of raters) for (const k of S.ROSTER) if (R.rows[k]) console.log([R.name, S.FIGHTERS[k].name, ...P.map(p => R.rows[k][p] || '')].join(',')); return; }
  for (const R of raters) {
    const ks = S.ROSTER.filter(k => R.rows[k]);
    console.log('\n=== ' + R.name + ': ' + ks.length + ' of ' + S.ROSTER.length + ' fighters rated ===');
    console.log('fighter'.padEnd(16) + H.map(h => h.padStart(6)).join('') + '   mean');
    const mean = k => { const v = P.map(p => R.rows[k][p]).filter(Boolean); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0; };
    for (const k of ks.sort((a, b) => mean(b) - mean(a))) console.log(S.FIGHTERS[k].name.padEnd(16) + P.map(p => ' ' + cell(R.rows[k][p])).join('') + '   ' + mean(k).toFixed(1));
  }
  console.log('\n=== every fighter, averaged over ' + raters.length + ' rater' + (raters.length > 1 ? 's' : '') + ' (lowest first) ===');
  console.log('fighter'.padEnd(16) + H.map(h => h.padStart(6)).join('') + '   mean  raters');
  const all = [];
  for (const k of S.ROSTER) {
    const got = raters.map(R => R.rows[k]).filter(Boolean); if (!got.length) continue;
    const av = P.map(p => { const v = got.map(r => r[p]).filter(Boolean); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0; }), have = av.filter(Boolean);
    all.push({ k, av, mean: have.length ? have.reduce((a, b) => a + b, 0) / have.length : 0, n: got.length });
  }
  for (const x of all.sort((a, b) => a.mean - b.mean)) console.log(S.FIGHTERS[x.k].name.padEnd(16) + x.av.map(v => (v ? v.toFixed(1) : '-').padStart(6)).join('') + '   ' + x.mean.toFixed(1).padStart(4) + '  ' + x.n);
})();
