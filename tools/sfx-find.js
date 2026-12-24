// Searches the sound library's catalogue of takes (catalog2.json, built by _tools/catalog-build.js in the library
// folder) and cuts chosen takes out as ready-to-use WAVs.
//
//   node tools/sfx-find.js "<words>" [--pub] [--real] [--max 1.5] [--min 0.1] [--n 30]
//   node tools/sfx-find.js --export <dir> id,id,... [--pub]
//   node tools/sfx-find.js --cats                      (every category, with how many takes it has)
//
// Words: every word must match (a tag, a category, or part of the title / pack / file name). "a|b" matches either,
// "-word" leaves out anything that matches it. Examples:
//   node tools/sfx-find.js "sword clash" --pub --max 1.5
//   node tools/sfx-find.js "thunder -rain" --pub --min 0.5 --max 6 --n 50
//   node tools/sfx-find.js "wolf|coyote howl" --pub
// Options:
//   --pub          only takes that may appear on a public page (public domain, CC0, CC BY); Sonniss is never one
//   --real         leave out takes whose names mark them as synthetic / 8-bit / interface sounds
//   --max S        longest take, seconds        --min S   shortest take, seconds
//   --n N          how many to print (default 30)         --per-file K   at most K takes of one file (default 3; 0 = no limit)
//   --cat ID       only this category (see --cats)        --src NAME     only this source (kenney, opengameart, sonniss, ...)
//   --json         print the matching entries as JSON instead of a table
//   --export DIR IDS   write those takes to DIR as mono 44.1 kHz 16-bit WAVs, peak at about -3 dB, 5 ms fades,
//                      with takes.json and CREDITS.txt beside them (who made each, which licence, may it be published)
//
// Columns: id, length, peak and RMS level in dB, publishable or not, licence, which take of how many in its file,
// the sound's title, and the file with the second at which the take starts.
// Nothing in the catalogue has been listened to: a take is labelled by its pack, folder and file name only
// (for Freesound and Wikimedia clips, by the uploader's title and tags).
// The library is outside this repo: C:/repos/balls-audio-library, or wherever BRAWL_AUDIO_LIBRARY points.
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const LIB = (process.env.BRAWL_AUDIO_LIBRARY || 'C:/repos/balls-audio-library').replace(/\\/g, '/');
const RATE = 44100;

const argv = process.argv.slice(2), opt = { n: 30, perFile: 3 }, rest = [];
for (let i = 0; i < argv.length; i++) {
  const a = argv[i], val = () => { if (i + 1 >= argv.length) fail(a + ' needs a value'); return argv[++i]; };
  if (a === '--pub') opt.pub = true; else if (a === '--real') opt.real = true; else if (a === '--json') opt.json = true; else if (a === '--cats') opt.cats = true;
  else if (a === '--max') opt.max = +val(); else if (a === '--min') opt.min = +val(); else if (a === '--n') opt.n = +val(); else if (a === '--per-file') opt.perFile = +val();
  else if (a === '--cat') opt.cat = val(); else if (a === '--src') opt.src = val().toLowerCase(); else if (a === '--export') opt.exportDir = val();
  else if (a === '--help' || a === '-h') opt.help = true; else if (a.startsWith('--')) fail('unknown option ' + a); else rest.push(a);
}
function fail(msg) { console.error(msg); process.exit(1); }
if (opt.help || (!rest.length && !opt.cats && !opt.cat && !opt.exportDir)) {
  const lines = fs.readFileSync(__filename, 'utf8').split('\n');                  // the comment block at the top of this file is the help
  console.log(lines.slice(0, lines.findIndex(l => !l.startsWith('//'))).map(l => l.slice(3)).join('\n'));
  process.exit(0);
}
const catFile = path.join(LIB, 'catalog2.json');
if (!fs.existsSync(catFile)) fail('no catalogue at ' + catFile + ' (build it: node ' + LIB + '/_tools/catalog-build.js)');
const ALL = JSON.parse(fs.readFileSync(catFile, 'utf8'));
const short = l => /^Sonniss/.test(l) ? 'Sonniss' : l;
const allowed = t => (!opt.pub || t.publishable) && (!opt.real || !t.tags.includes('synthetic')) && (opt.max == null || t.len <= opt.max) && (opt.min == null || t.len >= opt.min) &&
  (!opt.cat || t.cats.includes(opt.cat)) && (!opt.src || t.source.toLowerCase().includes(opt.src));

if (opt.cats) {
  const n = {}; for (const t of ALL) if (allowed(t)) for (const c of t.cats) { (n[c] = n[c] || [0, 0])[t.publishable ? 0 : 1]++; }
  console.log('category'.padEnd(18) + 'publishable  not');
  for (const c of Object.keys(n).sort()) console.log(c.padEnd(18) + String(n[c][0]).padStart(11) + String(n[c][1]).padStart(5));
  process.exit(0);
}

if (opt.exportDir) {
  const ids = rest.join(',').split(',').map(s => s.trim()).filter(Boolean);
  if (!ids.length) fail('--export needs a directory and then ids: --export out id,id,...');
  const byId = new Map(ALL.map(t => [t.id, t]));
  fs.mkdirSync(opt.exportDir, { recursive: true });
  const done = [], credits = [];
  for (const id of ids) {
    const t = byId.get(id);
    if (!t) { console.error('  ' + id + ': not in the catalogue'); continue; }
    if (opt.pub && !t.publishable) { console.error('  ' + id + ': left out, not publishable (' + short(t.licence) + ')'); continue; }
    const src = path.join(LIB, t.file);
    if (!fs.existsSync(src)) { console.error('  ' + id + ': file missing, ' + t.file); continue; }
    // exact seeking before the input for uncompressed files, after it for compressed ones (their seek points are coarse)
    const pre = /\.(wav|aiff?|flac)$/i.test(src), a = Math.max(0, t.start - .01), d = t.len + .02;
    const r = spawnSync('ffmpeg', ['-v', 'error', '-nostdin', ...(pre ? ['-ss', String(a), '-t', String(d)] : []), '-i', src, ...(pre ? [] : ['-ss', String(a), '-t', String(d)]), '-vn', '-ac', '1', '-ar', String(RATE), '-f', 's16le', '-'], { maxBuffer: 1 << 28 });
    if (r.status !== 0 || !r.stdout.length) { console.error('  ' + id + ': ffmpeg could not read it: ' + String(r.stderr).trim().split('\n').pop()); continue; }
    const n = r.stdout.length >> 1, x = new Float32Array(n);
    let peak = 0; for (let i = 0; i < n; i++) { x[i] = r.stdout.readInt16LE(i * 2) / 32768; peak = Math.max(peak, Math.abs(x[i])); }
    const k = peak > 0 ? Math.pow(10, -3 / 20) / peak : 1, fade = Math.min(n >> 1, Math.round(.005 * RATE));
    const pcm = Buffer.alloc(n * 2);
    for (let i = 0; i < n; i++) { let g = k; if (i < fade) g *= i / fade; if (n - 1 - i < fade) g *= (n - 1 - i) / fade; pcm.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(x[i] * g * 32767))), i * 2); }
    const head = Buffer.alloc(44);
    head.write('RIFF', 0); head.writeUInt32LE(36 + pcm.length, 4); head.write('WAVEfmt ', 8); head.writeUInt32LE(16, 16); head.writeUInt16LE(1, 20); head.writeUInt16LE(1, 22);
    head.writeUInt32LE(RATE, 24); head.writeUInt32LE(RATE * 2, 28); head.writeUInt16LE(2, 32); head.writeUInt16LE(16, 34); head.write('data', 36); head.writeUInt32LE(pcm.length, 40);
    const name = id + '_' + (t.title || 'take').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) + '.wav';
    fs.writeFileSync(path.join(opt.exportDir, name), Buffer.concat([head, pcm]));
    done.push({ id, wav: name, len: +(n / RATE).toFixed(3), gain_db: +(20 * Math.log10(k)).toFixed(1), publishable: t.publishable, licence: t.licence, author: t.author, title: t.title, url: t.url, pack: t.pack, source_file: t.file, start: t.start, cats: t.cats });
    credits.push(name + '\n    ' + (t.title || '') + ', by ' + t.author + '. ' + t.licence + '.' + (t.url ? ' ' + t.url : '') + (t.publishable ? '' : '\n    NOT PUBLISHABLE as a separate sound: use it only inside the game\'s built sound file.'));
    console.log('  ' + name + '  ' + (n / RATE).toFixed(2) + ' s  ' + short(t.licence) + (t.publishable ? '' : '  (not publishable)'));
  }
  fs.writeFileSync(path.join(opt.exportDir, 'takes.json'), JSON.stringify(done, null, 1));
  fs.writeFileSync(path.join(opt.exportDir, 'CREDITS.txt'), 'Takes cut from the sound library by tools/sfx-find.js. CC BY takes must be credited as written here wherever they are used.\n\n' + credits.join('\n') + '\n');
  console.log(done.length + ' of ' + ids.length + ' takes written to ' + opt.exportDir + (done.some(d => !d.publishable) ? '  (some are NOT publishable: see CREDITS.txt)' : ''));
  process.exit(done.length === ids.length ? 0 : 2);
}

// ---- search
const terms = rest.join(' ').toLowerCase().split(/\s+/).filter(Boolean);
const want = terms.filter(w => !w.startsWith('-')).map(w => w.split('|')), not = terms.filter(w => w.startsWith('-') && w.length > 1).map(w => w.slice(1));
// 4: the word names one of the take's categories (whole, or a part: 'whip', 'blade' of blade-metal); 3: it is one of its tags;
// 2: a tag starts with it; 1: it is somewhere in the title, pack or file name
// and half a point more when the sound's own title says it
function hit(t, w) {
  const own = t._title.includes(w) ? .5 : 0;
  if (t.cats.includes(w) || t.cats.some(g => g.split('-').includes(w))) return 4 + own;
  if (t.tags.includes(w)) return 3 + own;
  if (t.tags.some(g => g.startsWith(w))) return 2 + own;
  return t._hay.includes(w) ? 1 + own : 0;
}
const found = [];
for (const t of ALL) {
  if (!allowed(t)) continue;
  t._hay = (t.title + ' ' + t.pack + ' ' + t.file).toLowerCase(); t._title = String(t.title || '').toLowerCase();
  if (not.some(w => hit(t, w))) continue;
  let score = 0, ok = true;
  for (const alts of want) { const s = Math.max(...alts.map(w => hit(t, w))); if (!s) { ok = false; break; } score += s; }
  if (ok) found.push({ t, score });
}
// best matches first; among equals, sounds that are not marked synthetic, low-rate, an excerpt or quiet, then by pack and file
const pen = t => (t.tags.includes('synthetic') ? 1 : 0) + (t.tags.includes('lowrate') ? 1 : 0) + (t.tags.includes('excerpt') ? .5 : 0) + (t.tags.includes('quiet') ? .5 : 0);
found.sort((a, b) => b.score - a.score || pen(a.t) - pen(b.t) || (a.t.file < b.t.file ? -1 : a.t.file > b.t.file ? 1 : a.t.start - b.t.start));
// among equally good matches, take turns between packs so one big pack does not fill the list
const turn = {}; for (const f of found) { const k = f.score + '|' + pen(f.t) + '|' + f.t.pack; f.turn = turn[k] = (turn[k] || 0) + 1; }
found.sort((a, b) => b.score - a.score || pen(a.t) - pen(b.t) || a.turn - b.turn || (a.t.pack < b.t.pack ? -1 : a.t.pack > b.t.pack ? 1 : 0));
const perFile = {}, shown = [];
for (const f of found) { if (opt.perFile > 0) { perFile[f.t.file] = (perFile[f.t.file] || 0) + 1; if (perFile[f.t.file] > opt.perFile) continue; } shown.push(f.t); if (shown.length >= opt.n) break; }
if (opt.json) { console.log(JSON.stringify(shown.map(t => { const o = Object.assign({}, t); delete o._hay; delete o._title; return o; }), null, 1)); process.exit(0); }
console.log(found.length + ' takes match' + (found.length ? ' (' + found.filter(f => f.t.publishable).length + ' publishable, in ' + new Set(found.map(f => f.t.file)).size + ' files); showing ' + shown.length : '') + '\n');
if (shown.length) {
  console.log('id        len s  peak   rms   pub  licence      take   title                                 file @ start');
  for (const t of shown) console.log(t.id.padEnd(9) + t.len.toFixed(2).padStart(6) + String(t.peak_db).padStart(6) + String(t.rms_db).padStart(6) + '   ' + (t.publishable ? 'yes' : 'NO ') + '  ' + short(t.licence).padEnd(12).slice(0, 12) + ' ' + String(t.take).padEnd(6) + ' ' + String(t.title || '').slice(0, 36).padEnd(37) + ' ' + t.file + ' @ ' + t.start + (t.tags.includes('synthetic') ? '  [synthetic]' : '') + (t.tags.includes('excerpt') ? '  [excerpt]' : '') + (t.tags.includes('quiet') ? '  [quiet]' : ''));
  console.log('\nexport:  node tools/sfx-find.js --export <dir> ' + shown.slice(0, 3).map(t => t.id).join(',') + ',...');
}
