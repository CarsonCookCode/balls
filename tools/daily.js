// The daily video, made on this computer and left ready to post: the day's real duel when two real players fought for
// the crown, otherwise a showcase duel between two evenly matched fighters. It only makes files; posting is a separate,
// hand-approved step (the owner watches each video before it goes public).
//
//   node tools/daily.js                          yesterday (UTC): the real duel if there is one, else a showcase
//   node tools/daily.js --day 2026-12-05         another day
//   node tools/daily.js --kind real --min 1      the real duel even if one side is the house's fighter
//   node tools/daily.js --kind show              a showcase duel, classes picked by the day
//   node tools/daily.js --pair knight,ogre       a showcase duel between two named classes (names or keys)
//   node tools/daily.js --pair a,b --punchy    a short duel of heavy blows and comebacks (--total S: at most S seconds of fighting, 46 unless told)
//   node tools/daily.js --from videos/D/take-N   the same duel as an earlier take, made again (from its ladder.json)
//   node tools/daily.js --pair a,b --dry         only look for the even duel and say what it would be: no video, no files
//   node tools/daily.js --pair a,b --loose --avg 55 --round 60   for two whose even fights are longer still (Dark Lord v Adventurer: over 40 s a round):
//                                              --avg = the longest average fight allowed, --round = the longest round in the duel
//   node tools/daily.js --pair a,b --loose       for two classes whose even fights are long (Goblin v Robot, Witch v Soldier):
//                                                rounds of up to 45 s are allowed, the bottom rungs are searched too, and the
//                                                shortest even duel found on any rung is taken. The video comes out long.
//
// The line-up: videos/queue.json is a list the owner asked for, [{"pair":"archer,wizard"}, ...]. A plain run (no --pair,
// --kind or --from) makes the first one not yet used instead of choosing for itself, and marks it used when the video
// is ready. When the list is used up, plain runs go back to the day's real duel or a showcase picked by the day.
//   --width 1080     the old size; the default is 1440 (the frame drawn at 1440 x 2560, see brawl-video.js)
//   --live           record the page live, as the first videos were, instead of rendering it frame by frame (see
//                    tools/duel-video.js --exact; live recording drops frames and is softer, but takes a third of the time)
//   --out <folder>   where the videos go (default: videos/ in this repo, which git ignores). Each run gets <day>/take-N.
//
// Each take holds: the full video (MP4, 1440x2560: this is the one to upload, with tools/pick-file.ps1), upload.mp4
// (a 1080-wide copy squeezed under 10 MB, the most the browser tool's own upload takes: a fallback only), ladder.json (the copy of the ladder it was made from) and post.json:
//   {ok, day, kind, take, file, upload, uploadBytes, vmaf, seconds, title, description, duel, notes}
// notes lists anything the reviewer should know (a 2-0 walkover, a very short or very long video, a soft copy).
//
// Nothing here writes to the real ladder: the day is read once (a plain GET) and the recorder is given the copy.
const fs = require('fs'), path = require('path'), http = require('http'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 && process.argv[i + 1] !== undefined ? process.argv[i + 1] : d; };
const say = (...a) => console.log('[daily]', ...a);
const UP_MAX = 9.9e6, UP_AIM = 9.6e6, AUDIO = 96000;      // bytes the upload copy may be / is aimed at; its sound, bits a second
const DAY = arg('day', new Date(Date.now() - 86400000).toISOString().slice(0, 10));
// inside the repo (and in .gitignore), because the browser upload tool may only read files under the project folder
const OUT = path.resolve(arg('out', path.join(ROOT, 'videos')));
const WIDTH = arg('width', '1440') === '1080' || process.argv.includes('--live') ? '1080' : arg('width', '1440') === '2160' ? '2160' : '1440';
const LIVE = process.argv.includes('--live'), DRY = process.argv.includes('--dry'), LOOSE = process.argv.includes('--loose'), PUNCHY = process.argv.includes('--punchy'), FROM = arg('from', '') ? path.resolve(arg('from', '')) : '';
// the owner's line-up: the next matchup they asked for, when this run was not told what to make
const QUEUE = path.join(OUT, 'queue.json');
const NEXT = (() => { if (arg('pair', '') || arg('kind', '') || FROM) return null; try { const q = JSON.parse(fs.readFileSync(QUEUE, 'utf8')), i = q.findIndex(e => e && e.pair && !e.used); return i < 0 ? null : { q, i }; } catch (e) { return null; } })();
const PAIR = arg('pair', '') || (NEXT ? NEXT.q[NEXT.i].pair : '');
const KIND = PAIR ? 'show' : arg('kind', 'auto'), MIN = arg('min', KIND === 'real' ? '1' : '2');
if (!/^\d{4}-\d{2}-\d{2}$/.test(DAY)) throw new Error('give the day as --day YYYY-MM-DD');
if (!['auto', 'real', 'show'].includes(KIND)) throw new Error('--kind is auto, real or show');

// ---- the game's rules, for finding a showcase pair ----
let S = null;
function rules() {
  if (S) return S;
  const { load } = require('./loadbrawl');
  S = new Function(load('sim') + '\n;' + fs.readFileSync(path.join(ROOT, 'brawl-boons.js'), 'utf8') + '\n;' + fs.readFileSync(path.join(ROOT, 'brawl-proof.js'), 'utf8') +
    ';return {Climb,mulberry32,makeBuild,addUpgrade,canTake,createMatch,quickMatch,rival,offers,UPGRADES,lenOf,LV_GROW,RULES,ROSTER,FIGHTERS,STAGES:typeof STAGES==="undefined"?null:STAGES}')();
  // how many rounds win the duel (one since Build 121), and the viewer's seconds for a fight's own (the stages run it faster)
  S.WINS = +((/DUEL_WINS=(\d+)/.exec(fs.readFileSync(path.join(ROOT, 'brawl-app.js'), 'utf8')) || [])[1] || 2);
  S.view = t => { const G = S.STAGES; return !G || t <= G[1] ? t : t <= G[2] ? G[1] + (t - G[1]) / 1.5 : G[1] + (G[2] - G[1]) / 1.5 + (t - G[2]) / 2; };
  // a duel is fought at this many times its rung's health (brawl-app.js, startDuel)
  S.DUEL_LONG = +((/const DUEL_LONG=([\d.]+)/.exec(fs.readFileSync(path.join(ROOT, 'brawl-app.js'), 'utf8')) || [])[1] || 1);
  S.BOTS = +((/const BOTS=(d+)/.exec(fs.readFileSync(path.join(ROOT, 'brawl-app.js'), 'utf8')) || [])[1] || 14);
  return S;
}
const daySeed = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
// The page fills each day's ladder with house fighters (brawl-app.js, addBot: the same climbs, seeded by the day), and
// the duel is between the top two on the ladder. A showcase's two fighters must both stand above the best of the house
// that day, or the page stages no duel between them ("0 proven players in the top two").
const HOUSE = new Map();
function houseTop(day) {
  if (HOUSE.has(day)) return HOUSE.get(day);
  let top = 0;
  for (let i = 0; i < S.BOTS; i++) {
    const rnd = S.mulberry32(daySeed(day) + i * 7919), b = S.makeBuild(S.ROSTER[(rnd() * S.ROSTER.length) | 0], (rnd() * 3) | 0, 1); let rung = 1;
    while (rung < 40 && S.quickMatch(b, S.rival(rung, rnd), (rnd() * 2147483647) | 0) === 0) { const o = S.offers(b, rnd, 3); if (o.length) S.addUpgrade(b, o[(rnd() * o.length) | 0]); rung++; }
    top = Math.max(top, rung - 1);
  }
  HOUSE.set(day, top); return top;
}
// Upgrades that put something on a fighter that has nothing to do with what it is (the owner, 2026-12-15: "it's weird
// that they have so many different things like poison, bees, slow etc when viewers are watching ... things unrelated
// to their character"). A showcase fighter's climb takes its class's own upgrade when it is offered, and otherwise
// one that is not on this list when it can; it is still an honest climb (a player could pick the same).
const FOREIGN = new Set(['hornet', 'packlead', 'poison', 'frost', 'icyskin', 'sidearm', 'rounds', 'blade', 'static', 'nova', 'thorns', 'slowburn', 'decay', 'siphon', 'vampire', 'shield', 'barrier', 'concuss']);
const plainPick = (choice, rnd) => { if (choice.includes('sig')) return choice.indexOf('sig'); const ok = choice.map((id, i) => i).filter(i => !FOREIGN.has(choice[i])); return ok.length ? ok[(rnd() * ok.length) | 0] : (rnd() * choice.length) | 0; };
const foreignOf = e => e.u.filter(id => FOREIGN.has(id)).length;
// honest climbs by a bot that picks its upgrades at random, kept when they end between rungs lo and hi
function climbs(key, want, salt, lo, hi) {
  const { Climb } = S, out = [];
  for (let k = 0; k < 3000 && out.length < want; k++) {
    const seed = (salt * 100003 + k * 7919 + 5) >>> 0, rnd = S.mulberry32(seed ^ 77), st = Climb.start(seed, key, (rnd() * 3) | 0, 1);
    for (let q = 0; q < 400 && !st.over && st.cleared <= hi; q++) { Climb.next(st, null); const r = Climb.settle(st, Climb.play(st.build, st.rival, st.fseed), st.shield > 0 && rnd() < .5); if (r === 'pick') Climb.pick(st, plainPick(st.choice, rnd)); }
    if (st.over && st.cleared >= lo && st.cleared <= hi) out.push({ k: key, s: st.str, z: 1, u: st.build.ups.slice(), r: st.cleared, v: S.RULES, p: Climb.proof(st), seed: st.seed.toString(36) });
  }
  return out;
}
const build = e => { const b = S.makeBuild(e.k, e.s, e.z); for (const id of e.u) if (S.UPGRADES[id] && S.canTake(b, id)) S.addUpgrade(b, id); return b; };
function fight(ea, eb, seed) {
  const a = build(ea), b = build(eb); a.lv = b.lv = Math.round((S.lenOf(Math.min(ea.r, eb.r) + 1) * S.DUEL_LONG - 1) / S.LV_GROW) + 1;
  const m = S.createMatch(a, b, seed); let s = 0, lead = 0, swaps = 0, hits = 0, big = 0; const was = [m.f[0].hp, m.f[1].hp], gap = [0, 0];
  while (!m.over && s++ < 300000) { m.step(); m.events.length = 0;
    for (const f of m.f) { const d = (was[f.i] - f.hp) / f.max; was[f.i] = f.hp; if (d > .012) { hits++; if (d > big) big = d; } }   // a blow: more than 1.2% of its health gone in one step
    if (s % 30 === 0) { const g = m.f[0].hp / m.f[0].max - m.f[1].hp / m.f[1].max; if (g > gap[1]) gap[1] = g; if (-g > gap[0]) gap[0] = -g; }
    if (s % 30 === 0) { const d = m.f[0].hp / m.f[0].max - m.f[1].hp / m.f[1].max, now = d > .06 ? 1 : d < -.06 ? -1 : lead; if (now !== lead && lead !== 0) swaps++; lead = now; } }
  const w = m.f[m.winner] || m.f[0]; return { t: +S.view(m.t).toFixed(1), w: m.draw ? -1 : m.winner, left: +(Math.max(0, w.hp) / w.max).toFixed(2), swaps, to: m.t >= m.timeout, hits, big: +big.toFixed(2), behind: m.draw ? 0 : +gap[m.winner].toFixed(2) };
}
// the duel as the page plays it: a = the higher climb, seeds from the day and both builds, a draw is fought again
function duel(day, ea, eb) {
  const a = build(ea), b = build(eb), score = [0, 0], rounds = []; let tries = 0;
  while (score[0] < S.WINS && score[1] < S.WINS && tries < 9) { tries++; const r = fight(ea, eb, daySeed([day, a.key, a.ups.join('.'), b.key, b.ups.join('.'), tries].join('|')) & 0x7fffffff); if (r.w < 0) continue; score[r.w]++; rounds.push(r); }
  return { score, rounds, draws: tries - rounds.length, foreign: foreignOf(ea) + foreignOf(eb) };
}
// an even, good-to-watch pair of the two classes: close over many seeds, and a real duel that goes three close rounds.
// High on the ladder first; some pairs (Ninja v Samurai, Necromancer v Mech) are one-sided or fight for a minute a round
// up there, and their even, short fights are further down, among more builds.
// Since 2026-12-15 the lower rungs come first (the owner: "reduce the amount of upgrades the AI have like maybe half"):
// a fighter from rungs 5 to 8 carries four to seven upgrades where one from rungs 13 to 18 carried twelve to seventeen.
const BANDS = [[5, 8, 24], [8, 12, 24], [13, 18, 14]];
function findPair(ka, kb, days) {
  if (!LOOSE) { for (const band of BANDS) { const p = findIn(ka, kb, days, band); if (p) return p; } return null; }
  let best = null; for (const band of [...BANDS, [1, 4, 24]]) { const p = findIn(ka, kb, days, band); if (p && (!best || p.score > best.score)) best = p; } return best;
}
// One round (Build 121): the round is 20 to 50 s on screen and the pair's fights average 45 s at most; --avg and --round still override.
const ONE = /DUEL_WINS=1\b/.test(fs.readFileSync(path.join(ROOT, 'brawl-app.js'), 'utf8'));
const T_AVG = +arg('avg', ONE ? 45 : LOOSE ? 40 : 24), T_ROUND = +arg('round', ONE ? 50 : LOOSE ? 45 : PUNCHY ? 20 : 27), T_MIN = ONE ? 20 : PUNCHY ? 9 : 12, T_ALL = PUNCHY && !ONE ? +arg('total', 46) : 1e9;
// --punchy: the videos the owner posts soonest are short (about a minute: three rounds, under 47 s of fighting), are
// decided by few, heavy blows rather than a stream of small ones, and have a fighter come back from behind. So: every
// band is searched, a duel over --total seconds of fighting is refused, and heavy blows and comebacks score.
const punch = d => { const T = d.rounds.reduce((s, r) => s + r.t, 0); return Math.min(.35, d.rounds.reduce((s, r) => s + r.big, 0) / 3) - d.rounds.reduce((s, r) => s + r.hits, 0) / T * .08 + Math.min(.4, Math.max(...d.rounds.map(r => r.behind))) * .3 - T / 150; };
function findIn(ka, kb, days, [lo, hi, want]) {
  const A = climbs(ka, want, 11, lo, hi), B = climbs(kb, want, 23, lo, hi), even = [];
  for (const ea of A) for (const eb of B) {
    if (ea.r === eb.r) continue;                              // the page orders by height: keep that unambiguous
    const [x, y] = ea.r > eb.r ? [ea, eb] : [eb, ea]; let w = 0, t = 0, n = 0, to = 0;
    for (let k = 0; k < 16; k++) { const r = fight(x, y, k * 7717 + 11); if (r.w < 0) continue; n++; t += r.t; if (r.w === 0) w++; if (r.to) to++; }
    if (n && w / n >= .36 && w / n <= .64 && t / n >= T_MIN && t / n <= T_AVG && !to) even.push({ x, y, wr: w / n });
  }
  let best = null;
  for (const p of even) for (const day of days.filter(d => houseTop(d) < p.y.r).slice(0, 6)) {
    const d = duel(day, p.x, p.y);
    if (d.draws) continue;                                  // a drawn round is fought again on camera: Goblin v Robot came out 3 min 35 s that way
    if (S.WINS === 1 ? !(d.rounds[0].t >= T_MIN && d.rounds[0].t <= T_ROUND) : d.rounds.length !== 3 || !d.rounds.every(r => r.t >= 9 && r.t <= T_ROUND)) continue;
    if (d.rounds.reduce((s, r) => s + r.t, 0) > T_ALL) continue;
    const score = d.rounds.reduce((s, r) => s + r.swaps, 0) * .12 - d.rounds.reduce((s, r) => s + r.left, 0) / d.rounds.length + (S.WINS === 1 ? Math.min(.4, d.rounds[0].behind) * .5 : 0) - Math.abs(p.wr - .5) - (LOOSE ? d.rounds.reduce((s, r) => s + r.t, 0) / 25 : 0) + (PUNCHY ? punch(d) : 0) - d.foreign * .06;   // (--loose: the shorter duel wins) // lead changes are good, a winner with much health left is not
    if (!best || score > best.score) best = { score, day, a: p.x, b: p.y, duel: d, low: false };
  }
  return best;
}
const keyOf = s => { const q = String(s).trim().toLowerCase(); return S.ROSTER.find(k => k === q) || S.ROSTER.find(k => S.FIGHTERS[k].name.toLowerCase() === q); };

// ---- recording ----
function serve(day, data) {
  const db = http.createServer((req, res) => {
    const ok = req.url.split('?')[0] === '/climbs/' + day + '.json';
    if (req.method !== 'GET') { res.writeHead(200, { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': '*', 'Access-Control-Allow-Headers': '*' }); res.end('null'); return; }   // writes go nowhere
    res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }); res.end(ok ? JSON.stringify(data) : 'null');
  });
  return new Promise(r => db.listen(0, '127.0.0.1', () => r(db)));
}
async function record(day, data, min, out) {
  const db = await serve(day, data);
  await new Promise(r => cp.spawn(process.execPath, [path.join(__dirname, 'duel-video.js'), '--day', day, '--out', out, '--min', String(min), '--db', 'http://127.0.0.1:' + db.address().port, '--width', WIDTH, ...(LIVE ? [] : ['--exact'])], { stdio: 'inherit', cwd: ROOT }).on('exit', r));
  db.close();
  try { return JSON.parse(fs.readFileSync(path.join(out, 'meta.json'), 'utf8')); } catch (e) { return { ok: false, reason: 'the recorder wrote no result' }; }
}
const ff = args => cp.spawnSync('ffmpeg', ['-hide_banner', '-nostats', ...args], { encoding: 'utf8', maxBuffer: 1 << 26 });
// the copy that fits the browser upload: AV1 at the rate that fills the allowance, checked against the full video
function squeeze(full, up, seconds, notes) {
  if (fs.statSync(full).size <= UP_MAX) { fs.copyFileSync(full, up); return { bytes: fs.statSync(up).size, vmaf: 100 }; }
  let rate = Math.min(4000, Math.floor((UP_AIM * 8 / seconds - AUDIO) / 1000 * .985));
  for (let tries = 0; tries < 3; tries++) {
    const r = ff(['-y', '-v', 'error', '-i', full, '-vf', 'scale=1080:1920:flags=lanczos', '-c:v', 'libsvtav1', '-preset', '3', '-b:v', rate + 'k', '-svtav1-params', 'rc=1:tune=0', '-g', '240', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', AUDIO / 1000 + 'k', '-movflags', '+faststart', up]);
    if (r.status !== 0 || !fs.existsSync(up)) throw new Error('ffmpeg could not make the upload copy: ' + String(r.stderr).split('\n').filter(l => !/^Svt\[/.test(l)).slice(-3).join(' '));
    if (fs.statSync(up).size <= UP_MAX) break;
    rate = Math.floor(rate * .92);
  }
  const bytes = fs.statSync(up).size;
  if (bytes > UP_MAX) throw new Error('the upload copy is still over the limit: ' + bytes + ' bytes');
  const q = /VMAF score: ([\d.]+)/.exec(ff(['-i', up, '-i', full, '-lavfi', '[1:v]scale=1080:1920:flags=lanczos[ref];[0:v][ref]libvmaf=n_threads=8:n_subsample=5', '-f', 'null', '-']).stderr || '');
  const vmaf = q ? +(+q[1]).toFixed(1) : null;
  if (rate < 700) notes.push('a long video: the upload copy is squeezed hard (' + rate + ' kbit/s)');
  if (vmaf !== null && vmaf < 90) notes.push('the upload copy is visibly softer than the full video (quality ' + vmaf + ' of 100)');
  return { bytes, vmaf };
}
const nice = day => { const d = new Date(day + 'T12:00:00Z'); return ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getUTCMonth()] + ' ' + d.getUTCDate(); };
const TAIL = '\n\nMake a fighter, climb the ladder. The top two each day duel in the next video. playduelking.com\n\nEmblems: game-icons.net, crown: Poly by Google (CC BY 3.0)\n#shorts #duelking #ballbattle';     // the same closing lines as tools/duel-video.js

(async () => {
  let take = 1; while (fs.existsSync(path.join(OUT, DAY, 'take-' + take))) take++;
  const dir = path.join(OUT, DAY, 'take-' + take); if (!DRY) fs.mkdirSync(dir, { recursive: true });
  const post = { ok: false, day: DAY, kind: null, take, made: new Date().toISOString(), notes: [] };
  const done = code => {
    if (DRY) { say(post.reason ? 'no video: ' + post.reason : 'a duel was found; nothing was made (--dry)'); process.exitCode = code; return; }
    if (post.ok && NEXT) { Object.assign(NEXT.q[NEXT.i], { used: DAY, take, made: post.made }); fs.writeFileSync(QUEUE, JSON.stringify(NEXT.q, null, 2)); say('line-up:', NEXT.q.filter(e => !e.used).length, 'left after', PAIR); }
    fs.writeFileSync(path.join(dir, 'post.json'), JSON.stringify(post, null, 2)); say(post.ok ? 'ready: ' + path.join(dir, post.upload) : 'no video: ' + post.reason); say(JSON.stringify({ ok: post.ok, kind: post.kind, title: post.title, seconds: post.seconds, duel: post.duel, vmaf: post.vmaf, uploadBytes: post.uploadBytes, notes: post.notes, folder: dir })); process.exitCode = code; };
  let meta = null;
  // 0. an earlier take again: the same ladder copy, so the same two fighters and the same fight
  if (FROM) {
    const old = JSON.parse(fs.readFileSync(path.join(FROM, 'post.json'), 'utf8')), was = JSON.parse(fs.readFileSync(path.join(FROM, 'meta.json'), 'utf8')), data = JSON.parse(fs.readFileSync(path.join(FROM, 'ladder.json'), 'utf8'));
    fs.writeFileSync(path.join(dir, 'ladder.json'), JSON.stringify(data));
    say('making', old.duel.a, 'v', old.duel.b, 'again from', FROM);
    meta = await record(was.day, data, old.kind === 'real' ? MIN : 2, dir);
    if (!meta.ok) { post.reason = 'the earlier take could not be made again: ' + meta.reason; return done(1); }
    post.kind = old.kind; if (old.classes) post.classes = old.classes;
  }
  // 1. the day's real duel
  if (!meta && KIND !== 'show' && !DRY) {
    const url = (/const NET=\{url:'([^']*)'/.exec(fs.readFileSync(path.join(ROOT, 'brawl-net.js'), 'utf8')) || [])[1];
    let data = null;
    try { data = await (await fetch(url + '/climbs/' + DAY + '.json')).json(); } catch (e) { post.notes.push('the ladder could not be read: ' + e.message); }
    if (data) {
      fs.writeFileSync(path.join(dir, 'ladder.json'), JSON.stringify(data));
      say('the ladder for', DAY, 'has', Object.keys(data).length, 'players; recording the real duel (at least', MIN, 'real)');
      meta = await record(DAY, data, MIN, dir);
      if (meta.ok) post.kind = 'real'; else { post.notes.push('no real duel: ' + meta.reason); meta = null; }
    } else if (!post.notes.length) post.notes.push('nobody was on the ladder on ' + DAY);
    if (!meta && KIND === 'real') { post.reason = post.notes[post.notes.length - 1]; return done(0); }
  }
  // 2. otherwise a showcase: two evenly matched fighters, found by playing honest climbs against each other
  if (!meta) {
    rules();
    const days = [...Array(240)].map((_, i) => i + 1).map(n => new Date(Date.parse(DAY + 'T12:00:00Z') - n * 86400000).toISOString().slice(0, 10));
    let pairs = [];
    if (PAIR) { const [a, b] = PAIR.split(',').map(keyOf); if (!a || !b || a === b) { post.reason = 'the pair was not understood: ' + PAIR; return done(1); } pairs = [[a, b]]; }
    else { const rnd = S.mulberry32(daySeed('show|' + DAY + '|' + take)), R = S.ROSTER.slice(); for (let i = R.length - 1; i > 0; i--) { const j = (rnd() * (i + 1)) | 0;[R[i], R[j]] = [R[j], R[i]]; } for (let i = 0; i + 1 < R.length && pairs.length < 6; i += 2) pairs.push([R[i], R[i + 1]]); }
    let found = null;
    for (const [a, b] of pairs) { say('looking for an even duel:', S.FIGHTERS[a].name, 'v', S.FIGHTERS[b].name); found = findPair(a, b, days); if (found) break; say('  nothing even and close between those two'); }
    if (!found) { post.reason = 'no evenly matched pair was found (' + pairs.map(p => p.join(' v ')).join(', ') + ')'; return done(0); }
    const t0 = Date.parse(found.day + 'T00:00:00Z') + 3600000, data = {};
    [found.a, found.b].forEach((x, i) => { data[i ? 'showbbbbbbbbbbbb' : 'showaaaaaaaaaaaa'] = { [x.seed]: { n: S.FIGHTERS[x.k].name, k: x.k, s: x.s, z: x.z, u: x.u, r: x.r, t: t0 + i * 600000, v: x.v, p: x.p } }; });
    say('expecting', found.duel.score.join('-'), 'in rounds of', found.duel.rounds.map(r => r.t + ' s').join(', '), 'at rungs', found.a.r, 'and', found.b.r, PUNCHY ? '| blows ' + found.duel.rounds.map(r => r.hits).join(', ') + ' | heaviest ' + found.duel.rounds.map(r => Math.round(r.big * 100) + '%').join(', ') + ' | winner behind by up to ' + found.duel.rounds.map(r => Math.round(r.behind * 100) + '%').join(', ') + ' | left ' + found.duel.rounds.map(r => Math.round(r.left * 100) + '%').join(', ') : '');
    if (LOOSE) post.notes.push('long rounds (' + found.duel.rounds.map(r => r.t + ' s').join(', ') + '): these two have no short, even duel');
    if (false && found.low) post.notes.push('fighters from lower on the ladder (rungs ' + found.a.r + ' and ' + found.b.r + '): nothing even and short between these two higher up');
    if (DRY) return done(0);
    fs.writeFileSync(path.join(dir, 'ladder.json'), JSON.stringify(data));
    // a line-up video takes the place of the day's own duel: say so when real players were there to fight one
    if (NEXT) try { const url = (/const NET={url:'([^']*)'/.exec(fs.readFileSync(path.join(ROOT, 'brawl-net.js'), 'utf8')) || [])[1], n = Object.keys(await (await fetch(url + '/climbs/' + DAY + '.json')).json() || {}).length; if (n >= 2) post.notes.push(n + ' players were on the ladder on ' + DAY + ': a real duel may be there instead (--kind real)'); } catch (e) {}
    meta = await record(found.day, data, 2, dir);
    if (!meta.ok) { post.reason = 'the showcase could not be recorded: ' + meta.reason; return done(1); }
    post.kind = 'show'; post.classes = [S.FIGHTERS[found.a.k].name, S.FIGHTERS[found.b.k].name];
  }
  // 3. the words, the upload copy, and what the reviewer should know
  const d = meta.duel;
  post.file = meta.file; post.seconds = meta.seconds; post.duel = { a: d.a, b: d.b, players: d.who, score: d.score, winner: d.winner, rungs: d.rungs, house: d.house };
  if (post.kind === 'real') { post.title = meta.title; post.description = meta.description; }
  else {
    // a showcase is not a day's duel and its fighters are not players': the words say neither
    post.title = post.classes[0] + ' vs ' + post.classes[1] + ': who takes the crown? | Duel King ball battle';
    post.description = d.a + ' vs ' + d.b + (S && S.WINS === 1 || ONE ? '. One round for the crown.' : '. Best of three for the crown.') + TAIL;
  }
  if (post.title.length > 100) post.title = post.title.replace(' | Duel King ball battle', ' | Duel King');
  if (!ONE && Math.min(d.score[0], d.score[1]) === 0) post.notes.push('a walkover: ' + d.score.join('-'));
  if (meta.seconds < 30) post.notes.push('short: ' + meta.seconds + ' s');
  if (meta.seconds > 100) post.notes.push('long: ' + meta.seconds + ' s');
  if (d.house.some(Boolean)) post.notes.push('one side is the house’s fighter');
  if ((meta.slow || []).some(q => q[0] > 0 && q[1] > 120)) post.notes.push('the recording has a late frame (a visible hitch): ' + JSON.stringify(meta.slow.filter(q => q[0] > 0 && q[1] > 120)));
  try { const q = squeeze(path.join(dir, meta.file), path.join(dir, 'upload.mp4'), meta.seconds, post.notes); post.upload = 'upload.mp4'; post.uploadBytes = q.bytes; post.vmaf = q.vmaf; }
  catch (e) { post.reason = e.message; return done(1); }
  post.ok = true; done(0);
})().catch(e => { console.error('[daily] failed:', e.message); process.exitCode = 1; });
