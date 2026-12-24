// Builds the sound choices of the rework review page (rework.html):
//   sfx/rework/<concept>.mp3   every candidate take of one concept, end to end with a gap between
//   rework-sfx.js              RW_CONCEPTS (where each take starts in its file) and RW_SFX (which concept each fighter's
//                              sound name draws its choices from)
//   sfx/CREDITS-rework.txt     who made each take and under which licence (CC BY takes must be credited)
// From (all in reports/rework/sound/, which is not in the repository): concepts.json (the rows), slots.json (fighter ->
// sound name -> concept), picks-*.json (the takes chosen for each row, as ids of the sound library's catalogue).
// The takes are cut out of the library by tools/sfx-find.js --export; only takes that may be published are used.
//   node tools/rework-sfx.js            (needs the sound library at C:/repos/balls-audio-library and ffmpeg)
// Each take is trimmed to at most 1.7 times its row's longest length (with a fade), brought to one loudness so that a
// row can be compared fairly, and kept clear of clipping. Nobody has listened to any of them: the owner chooses by ear.
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), SND = path.join(ROOT, 'reports', 'rework', 'sound'), OUT = path.join(ROOT, 'sfx', 'rework');
const read = f => JSON.parse(fs.readFileSync(path.join(SND, f), 'utf8'));
const concepts = read('concepts.json'), slots = read('slots.json');
const picks = {}; for (const f of fs.readdirSync(SND).filter(f => /^picks-[a-z]\.json$/.test(f)).sort()) Object.assign(picks, read(f));
const ff = args => { const r = cp.spawnSync('ffmpeg', ['-v', 'error', '-y', ...args], { encoding: 'utf8' }); if (r.status !== 0) throw new Error('ffmpeg: ' + (r.stderr || '').slice(0, 300)); };
const probe = (f, filter) => { const r = cp.spawnSync('ffmpeg', ['-v', 'info', '-i', f, '-af', filter, '-f', 'null', '-'], { encoding: 'utf8' }); return r.stderr || ''; };
const GAP = 0.15, RATE = 44100, TARGET = -17;            // seconds of silence between takes; the loudness every take is brought to (dB, mean)
fs.mkdirSync(OUT, { recursive: true });
for (const f of fs.readdirSync(OUT)) if (/\.mp3$/.test(f)) fs.unlinkSync(path.join(OUT, f));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rwsfx-'));
const used = new Set(), RWC = {}, credits = [], short = [], dup = [];
let nTakes = 0, bytes = 0;
for (const C of concepts) {
  const P = picks[C.id]; if (!P || !P.picks || !P.picks.length) { short.push(C.id + ' (no takes)'); continue; }
  // a take already in an earlier row is left out of this one (rows should differ), but never so far that the row falls below six
  let size = P.picks.length; const want = [];
  for (const p of P.picks) { if (used.has(p.id) && size > 6) { dup.push(C.id + ':' + p.id); size--; continue; } want.push(p); }
  for (const p of want) used.add(p.id);
  const dir = path.join(tmp, C.id); fs.mkdirSync(dir);
  const ex = cp.spawnSync(process.execPath, [path.join(__dirname, 'sfx-find.js'), '--export', dir, want.map(p => p.id).join(','), '--pub'], { encoding: 'utf8' });
  let takes = []; try { takes = JSON.parse(fs.readFileSync(path.join(dir, 'takes.json'), 'utf8')); } catch (e) { short.push(C.id + ' (export failed: ' + String(ex.stderr || ex.stdout).slice(0, 80) + ')'); continue; }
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
    credits.push({ concept: C.id, id: t.id, title: t.title, author: t.author, licence: t.licence, url: t.url || '' });
    at += len + GAP;
  }
  if (!opts.length) { short.push(C.id + ' (nothing usable)'); continue; }
  if (opts.length < Math.min(4, C.n)) short.push(C.id + ' (' + opts.length + ' of ' + C.n + ')');
  // one file: 50 ms of silence, then each take followed by the gap
  const list = path.join(dir, 'list.txt'), sil = path.join(dir, 'sil.wav'), lead = path.join(dir, 'lead.wav');
  ff(['-f', 'lavfi', '-i', 'anullsrc=r=' + RATE + ':cl=mono', '-t', String(GAP), sil]); ff(['-f', 'lavfi', '-i', 'anullsrc=r=' + RATE + ':cl=mono', '-t', '0.05', lead]);
  fs.writeFileSync(list, ["file '" + lead.replace(/\\/g, '/') + "'"].concat(parts.flatMap(f => ["file '" + f.replace(/\\/g, '/') + "'", "file '" + sil.replace(/\\/g, '/') + "'"])).join('\n'));
  const mp3 = path.join(OUT, C.id + '.mp3');
  ff(['-f', 'concat', '-safe', '0', '-i', list, '-ar', String(RATE), '-ac', '1', '-c:a', 'libmp3lame', '-q:a', '5', mp3]);
  bytes += fs.statSync(mp3).size; nTakes += opts.length;
  RWC[C.id] = { label: C.label, file: 'sfx/rework/' + C.id + '.mp3', lead: 0.02, opts };
}
// which concept each fighter's sound name draws from (only concepts that came out with takes)
const RWS = {}; let nSlots = 0, lost = 0;
for (const key in slots) for (const name in slots[key]) { const S = slots[key][name]; if (!RWC[S.concept]) { lost++; continue; } (RWS[key] = RWS[key] || {})[name] = { concept: S.concept, when: S.when }; nSlots++; }
const js = '// Built by tools/rework-sfx.js: do not edit by hand. The sound choices of the rework review page (rework.html).\n' +
  '// RW_CONCEPTS[id] = one row of candidate takes, all in one file; RW_SFX[fighter key][sound name] = which row that sound chooses from.\n' +
  '// Every take is public domain, CC0 or CC BY (credits: sfx/CREDITS-rework.txt and credits.html). None has been listened to by its picker.\n' +
  'const RW_CONCEPTS=' + JSON.stringify(RWC).replace(/\},"/g, '},\n"') + ';\nconst RW_SFX=' + JSON.stringify(RWS).replace(/\}\},"/g, '}},\n"') + ';\n';
fs.writeFileSync(path.join(ROOT, 'rework-sfx.js'), js);
const byl = {}; for (const c of credits) (byl[c.licence] = byl[c.licence] || []).push(c);
let txt = 'Sounds offered on the rework review page (rework.html), cut from the project\'s sound library by tools/rework-sfx.js.\n' + credits.length + ' takes in ' + Object.keys(RWC).length + ' rows.\n';
for (const l of Object.keys(byl).sort()) { txt += '\n== ' + l + ' (' + byl[l].length + ') ==\n'; const seen = new Set(); for (const c of byl[l]) { const line = (c.title || c.id) + ' by ' + c.author + (c.url ? ', ' + c.url : ''); if (seen.has(line)) continue; seen.add(line); txt += line + '\n'; } }
fs.writeFileSync(path.join(ROOT, 'sfx', 'CREDITS-rework.txt'), txt);
try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (e) {}
console.log(Object.keys(RWC).length + ' of ' + concepts.length + ' rows, ' + nTakes + ' takes, ' + (bytes / 1048576).toFixed(1) + ' MB; ' + nSlots + ' sound names wired, ' + lost + ' without a row');
console.log('licences: ' + Object.keys(byl).map(l => l + ' ' + byl[l].length).join(', '));
if (dup.length) console.log('the same take picked for two rows (kept in the first): ' + dup.length + ' ' + dup.slice(0, 12).join(' '));
if (short.length) console.log('short rows: ' + short.join(', '));
