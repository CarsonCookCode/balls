// Builds the sound choices of the sound-picking page (soundpick.html): for one fighter in the game, a row of candidate
// takes for each of its sound moments, for the owner to choose from by ear.
//   sfx/pick/<fighter>/<row>.mp3   every candidate take of one row, end to end with a gap between
//   soundpick-sfx.js               SP_UNITS[fighter] = {rows:[{id, when, now:[the game's sound name, rate], file, lead, opts:[{id, label, v:[start, length]}]}]}
//   sfx/CREDITS-pick.txt           who made each take and under which licence (CC BY takes must be credited)
// From reports/soundpick/<fighter>/ (not in the repository): concepts.json (the rows: id, when, now, nowRate, want, len)
// and picks-*.json ({row id: {picks:[{id: a take of the sound library's catalogue, label}]}}).
// The takes are cut out of the library by tools/sfx-find.js --export; only takes that may be published are used.
//   node tools/soundpick-sfx.js            (needs the sound library at C:/repos/balls-audio-library and ffmpeg)
// Each take is trimmed to at most 1.7 times its row's longest length (with a fade), brought to one loudness so that a
// row can be compared fairly, and kept clear of clipping. Nobody has listened to any of them: the owner chooses by ear.
// (The same method as tools/rework-sfx.js, which builds the rework page's rows.)
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), SND = path.join(ROOT, 'reports', 'soundpick'), OUT = path.join(ROOT, 'sfx', 'pick');
const ff = args => { const r = cp.spawnSync('ffmpeg', ['-v', 'error', '-y', ...args], { encoding: 'utf8' }); if (r.status !== 0) throw new Error('ffmpeg: ' + (r.stderr || '').slice(0, 300)); };
const probe = (f, filter) => { const r = cp.spawnSync('ffmpeg', ['-v', 'info', '-i', f, '-af', filter, '-f', 'null', '-'], { encoding: 'utf8' }); return r.stderr || ''; };
const GAP = 0.15, RATE = 44100, TARGET = -17;            // seconds of silence between takes; the loudness every take is brought to (dB, mean)
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'spsfx-'));
const UNITS = {}, credits = [], short = [], dup = [];
let nTakes = 0, bytes = 0, nRows = 0;
for (const unit of fs.readdirSync(SND).filter(d => fs.existsSync(path.join(SND, d, 'concepts.json'))).sort()) {
  const dirU = path.join(SND, unit), read = f => JSON.parse(fs.readFileSync(path.join(dirU, f), 'utf8'));
  const concepts = read('concepts.json'), picks = {};
  for (const f of fs.readdirSync(dirU).filter(f => /^picks-[a-z]\.json$/.test(f)).sort()) Object.assign(picks, read(f));
  const outU = path.join(OUT, unit); fs.mkdirSync(outU, { recursive: true });
  for (const f of fs.readdirSync(outU)) if (/\.mp3$/.test(f)) fs.unlinkSync(path.join(outU, f));
  const used = new Set(), rows = [];
  for (const C of concepts) {
    const P = picks[C.id]; if (!P || !P.picks || !P.picks.length) { short.push(unit + '/' + C.id + ' (no takes)'); continue; }
    const want = [];
    for (const p of P.picks) { if (used.has(p.id)) { dup.push(C.id + ':' + p.id); continue; } used.add(p.id); want.push(p); }
    const dir = path.join(tmp, unit + '-' + C.id); fs.mkdirSync(dir);
    const ex = cp.spawnSync(process.execPath, [path.join(__dirname, 'sfx-find.js'), '--export', dir, want.map(p => p.id).join(','), '--pub'], { encoding: 'utf8' });
    let takes = []; try { takes = JSON.parse(fs.readFileSync(path.join(dir, 'takes.json'), 'utf8')); } catch (e) { short.push(unit + '/' + C.id + ' (export failed: ' + String(ex.stderr || ex.stdout).slice(0, 80) + ')'); continue; }
    const maxLen = Math.max(0.3, (C.len && C.len[1] || 1.5) * 1.7), parts = [], opts = []; let at = 0.05;
    for (const p of want) {
      const t = takes.find(x => x.id === p.id); if (!t || !t.publishable) continue;
      const src = path.join(dir, t.wav), len = Math.min(t.len, maxLen), fit = path.join(dir, 'fit-' + t.id + '.wav');
      // trim, then to one loudness: gain from the measured mean level, held back so the peak stays under -1.5 dB
      const cutf = 'atrim=0:' + len.toFixed(3) + (t.len > maxLen ? ',afade=t=out:st=' + (len - 0.12).toFixed(3) + ':d=0.12' : '');
      const det = probe(src, cutf + ',volumedetect'), mean = +(/mean_volume: (-?[\d.]+)/.exec(det) || [0, -20])[1], peak = +(/max_volume: (-?[\d.]+)/.exec(det) || [0, -3])[1];
      const gain = Math.max(-12, Math.min(TARGET - mean, -1.5 - peak, 14));
      ff(['-i', src, '-af', cutf + ',volume=' + gain.toFixed(2) + 'dB', '-ar', String(RATE), '-ac', '1', fit]);
      parts.push(fit); opts.push({ id: t.id, label: String(p.label || t.title || t.id).slice(0, 40), v: [+at.toFixed(3), +len.toFixed(3)] });
      credits.push({ unit, row: C.id, id: t.id, title: t.title, author: t.author, licence: t.licence, url: t.url || '' });
      at += len + GAP;
    }
    if (!opts.length) { short.push(unit + '/' + C.id + ' (nothing usable)'); continue; }
    if (opts.length < Math.min(6, C.n || 6)) short.push(unit + '/' + C.id + ' (' + opts.length + ')');
    // one file: 50 ms of silence, then each take followed by the gap
    const list = path.join(dir, 'list.txt'), sil = path.join(dir, 'sil.wav'), lead = path.join(dir, 'lead.wav');
    ff(['-f', 'lavfi', '-i', 'anullsrc=r=' + RATE + ':cl=mono', '-t', String(GAP), sil]); ff(['-f', 'lavfi', '-i', 'anullsrc=r=' + RATE + ':cl=mono', '-t', '0.05', lead]);
    fs.writeFileSync(list, ["file '" + lead.replace(/\\/g, '/') + "'"].concat(parts.flatMap(f => ["file '" + f.replace(/\\/g, '/') + "'", "file '" + sil.replace(/\\/g, '/') + "'"])).join('\n'));
    const mp3 = path.join(outU, C.id + '.mp3');
    ff(['-f', 'concat', '-safe', '0', '-i', list, '-ar', String(RATE), '-ac', '1', '-c:a', 'libmp3lame', '-q:a', '5', mp3]);
    bytes += fs.statSync(mp3).size; nTakes += opts.length; nRows++;
    rows.push({ id: C.id, when: C.when, now: [C.now || '', C.nowRate || 1], file: 'sfx/pick/' + unit + '/' + C.id + '.mp3', lead: 0.02, opts });
  }
  if (rows.length) UNITS[unit] = { rows };
}
const js = '// Built by tools/soundpick-sfx.js: do not edit by hand. The sound choices of the sound-picking page (soundpick.html).\n' +
  '// SP_UNITS[fighter].rows = that fighter\'s sound moments; each row\'s candidate takes are all in one file. now = [what the game plays today, at what rate].\n' +
  '// Every take is public domain, CC0 or CC BY (credits: sfx/CREDITS-pick.txt and credits.html). None has been listened to by its picker.\n' +
  'const SP_UNITS=' + JSON.stringify(UNITS).replace(/\},\{"id":"li_/g, '},\n{"id":"li_') + ';\n';
fs.writeFileSync(path.join(ROOT, 'soundpick-sfx.js'), js);
const byl = {}; for (const c of credits) (byl[c.licence] = byl[c.licence] || []).push(c);
let txt = 'Sounds offered on the sound-picking page (soundpick.html), cut from the project\'s sound library by tools/soundpick-sfx.js.\n' + credits.length + ' takes in ' + nRows + ' rows.\n';
for (const l of Object.keys(byl).sort()) { txt += '\n== ' + l + ' (' + byl[l].length + ') ==\n'; const seen = new Set(); for (const c of byl[l]) { const line = (c.title || c.id) + ' by ' + c.author + (c.url ? ', ' + c.url : ''); if (seen.has(line)) continue; seen.add(line); txt += line + '\n'; } }
fs.writeFileSync(path.join(ROOT, 'sfx', 'CREDITS-pick.txt'), txt);
try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (e) {}
console.log(nRows + ' rows, ' + nTakes + ' takes, ' + (bytes / 1048576).toFixed(1) + ' MB, for ' + Object.keys(UNITS).join(', '));
console.log('licences: ' + Object.keys(byl).map(l => l + ' ' + byl[l].length).join(', '));
if (dup.length) console.log('the same take picked for two rows (kept in the first): ' + dup.length + ' ' + dup.slice(0, 12).join(' '));
if (short.length) console.log('short rows: ' + short.join(', '));
