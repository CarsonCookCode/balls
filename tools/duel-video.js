// Records one day's duel as a video file, with nobody watching: the automatic half of the daily YouTube Short.
//
//   node tools/duel-video.js --day 2026-11-26 --out out [--min 1] [--db http://...] [--chrome path] [--timeout 420] [--exact]
//
// What it does:
//   1. Reads that day's climbs from the ladder's database and looks at which rules they were played under (each entry
//      carries the rules fingerprint, see tools/stamp.js). The game is then served from this folder if its rules match,
//      or otherwise from the newest commit that has those rules, in a temporary git worktree. A climb can only be
//      played again under the rules it was made with.
//   2. Opens the game in headless Chrome as ?video=<day>. The page itself reads the ladder, plays every climb's proof
//      again and keeps only those that pass, filters the names, and records the duel between the best fighters of the
//      top two players (brawl-app.js, "the automatic daily video").
//   3. Saves the recording, then (with ffmpeg installed) lines its sound up with its picture using the mark the
//      recorder put at the start, cuts the mark off and writes an MP4 (tools/av.js). A video that cannot be finished this way (no
//      ffmpeg, the marks are missing, or the sound drifts) is kept for inspection but not passed on for posting.
//      Writes <out>/meta.json: {ok, day, file, title, description, tags, sync, ...}.
//      ok:false with a reason means there is nothing to post (no players that day, say); that is not an error.
//
// --min N   how many of the two duellists must be real, proven players (default 1; 2 = never a house fighter; 0 = any)
// --db URL  read another database (the tests use a pretend one); the real address in brawl-net.js is the default
// --exact   render the video frame by frame instead of recording it live: every frame exactly 1/60 s after the last,
//           none dropped or repeated, read off the canvas uncompressed, with the sound rendered to match (see
//           tools/exact-page.js). Slower than real time; needs ffmpeg. The live recording stays the default here.
// --width N  the video's width in pixels: 1080 (default), 1440 or 2160 (the page then draws the same frame at 1440 x 2560 or 2160 x 3840)
// Chrome is found from --chrome, the CHROME_PATH environment variable, or the usual install places.
// Uses only what Node 22+ has built in (it speaks to Chrome over its DevTools socket directly).
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http'), cp = require('child_process');
const stamp = require('./stamp'), av = require('./av');
const ROOT = path.join(__dirname, '..');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 && process.argv[i + 1] !== undefined ? process.argv[i + 1] : d; };
const EXACT = process.argv.includes('--exact');
// The day the ending's plate prints ("DEC 24 · DUEL KING"): a real duel's own day. A showcase is recorded on a made-up
// day, one in the future, so it prints yesterday's date instead (--date YYYY-MM-DD says another).
const SHOWN = arg('date', '') || (arg('day', '') > new Date().toISOString().slice(0, 10) ? new Date(Date.now() - 86400000).toISOString().slice(0, 10) : arg('day', ''));
const DAY = arg('day', ''), OUT = path.resolve(arg('out', 'out')), MIN = Math.max(0, Math.min(2, +arg('min', 1) || 0)), TIMEOUT = (+arg('timeout', EXACT ? 1500 : 420) || 420) * 1000;
const VW = [1440, 2160].includes(+arg('width', 1080)) ? +arg('width', 1080) : 1080, VH = VW / 9 * 16;
const say = (...a) => console.log('[duel-video]', ...a);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.mp3': 'audio/mpeg', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json' };

function findChrome() {
  const list = [arg('chrome', ''), process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium-browser', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'];
  for (const p of list) if (p && fs.existsSync(p)) return p;
  throw new Error('Chrome was not found: pass --chrome or set CHROME_PATH');
}
function dbAddress() {
  const m = /const NET=\{url:'([^']*)'/.exec(fs.readFileSync(path.join(ROOT, 'brawl-net.js'), 'utf8'));
  return arg('db', m ? m[1] : '');
}
// which commit's game to serve: null = this folder as it is
function commitFor(rules) {
  if (stamp.written(stamp.fromDisk) === rules) return null;
  const list = cp.execFileSync('git', ['rev-list', '-n', '400', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim().split('\n');
  for (const c of list) { try { if (stamp.written(stamp.fromCommit(c)) === rules) return c; } catch (e) { return undefined; } }
  return undefined;
}
function serve(dir, db, sink) {
  return new Promise(resolve => {
    const srv = http.createServer((req, res) => {
      let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
      // the frame-exact video: the page sends each frame, then the sound, as plain bytes
      if (sink && req.method === 'POST' && (p === '/__frame' || p === '/__audio')) { sink(p, req).then(() => { res.writeHead(200); res.end('ok'); }, e => { res.writeHead(500); res.end(String(e && e.message || e)); }); return; }
      const file = path.join(dir, path.normalize(p).replace(/^([/\\]|\.\.)+/, ''));
      if (!file.startsWith(dir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end('not found'); return; }
      let data = fs.readFileSync(file);
      if (db !== null && path.basename(file) === 'brawl-net.js') data = Buffer.from(String(data).replace(/const NET=\{url:'[^']*'/, "const NET={url:'" + db + "'"));
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); res.end(data);
    });
    srv.listen(0, '127.0.0.1', () => resolve(srv));
  });
}
// a very small DevTools client: one page, commands by name
async function openPage(chrome, profile, url, inject) {
  const args = ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + profile, '--autoplay-policy=no-user-gesture-required', '--window-size=540,960', '--hide-scrollbars', '--mute-audio',
    '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--disable-dev-shm-usage', 'about:blank'];
  if (process.env.CI) args.unshift('--no-sandbox');           // GitHub's runners do not allow Chrome's own sandbox; the only page opened is this repo's game
  // Chrome 158 on Windows, started from an administrator's shell, starts itself again without those rights and the
  // first process exits at once (seen 2026-12-02 as "Chrome exited (0)"), taking the DevTools address with it.
  if (process.platform === 'win32') args.unshift('--do-not-de-elevate');
  const proc = cp.spawn(chrome, args, { stdio: ['ignore', 'ignore', 'pipe'] });
  let err = '';
  const ws = await new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('Chrome did not start: ' + err.slice(-300))), 30000);
    proc.stderr.on('data', d => { err += d; const m = /DevTools listening on (ws:\/\/\S+)/.exec(err); if (m) { clearTimeout(t); resolve(m[1]); } });
    proc.on('exit', c => { clearTimeout(t); reject(new Error('Chrome exited (' + c + '): ' + err.slice(-300))); });
  });
  const sock = new WebSocket(ws);
  await new Promise((res, rej) => { sock.onopen = res; sock.onerror = () => rej(new Error('could not connect to Chrome')); });
  let id = 0; const waiting = new Map(), problems = [];
  sock.onmessage = ev => {
    const m = JSON.parse(ev.data);
    if (m.id && waiting.has(m.id)) { const w = waiting.get(m.id); waiting.delete(m.id); m.error ? w.rej(new Error(m.error.message)) : w.res(m.result); }
    else if (m.method === 'Runtime.exceptionThrown') problems.push(String(m.params.exceptionDetails.exception && m.params.exceptionDetails.exception.description || m.params.exceptionDetails.text).split('\n')[0]);
  };
  const send = (method, params, sessionId) => new Promise((res, rej) => { const i = ++id; waiting.set(i, { res, rej }); sock.send(JSON.stringify({ id: i, method, params: params || {}, sessionId })); });
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  await send('Runtime.enable', {}, sessionId);
  await send('Page.enable', {}, sessionId);
  if (inject) await send('Page.addScriptToEvaluateOnNewDocument', { source: inject }, sessionId);
  await send('Page.navigate', { url }, sessionId);
  const evaluate = async (expression, awaitPromise) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: !!awaitPromise, returnByValue: true }, sessionId);
    if (r.exceptionDetails) throw new Error('in the page: ' + (r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text));
    return r.result.value;
  };
  const close = async () => { try { sock.close(); } catch (e) {} try { proc.kill(); } catch (e) {} await sleep(400); };
  return { evaluate, close, problems };
}
const nice = day => { const d = new Date(day + 'T12:00:00Z'); return ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getUTCMonth()] + ' ' + d.getUTCDate(); };
// the words that go with the video. They never say who wins.
function words(day, d) {
  // a player whose name was refused by the filter is shown under their fighter's class name: say "a player's" then
  const side = i => (d.house[i] ? 'the house’s ' : d.a_b[i].endsWith(d.who[i]) ? 'a player’s ' : d.who[i] + '’s ') + d.a_b[i], rungs = i => d.rungs[i] + ' rung' + (d.rungs[i] === 1 ? '' : 's');
  return {
    title: d.a_b[0] + ' vs ' + d.a_b[1] + ': who takes the crown? | Duel King ball battle',     // "ball" is how people search for these; the day is in the description
    // kept as short as the channel's own description (the user, 2026-12-06: "Cut down to match"); the credits are owed (CC BY)
    description: nice(day) + ': ' + side(0) + ' (' + rungs(0) + ') vs ' + side(1) + ' (' + rungs(1) + ')' + (/DUEL_WINS=1\b/.test(fs.readFileSync(path.join(__dirname, '..', 'brawl-app.js'), 'utf8')) ? '. One round for the crown.' : '. Best of three for the crown.') +
      '\n\nMake a fighter, climb the ladder. The top two each day duel in the next video. playduelking.com\n\nEmblems: game-icons.net, crown: Poly by Google (CC BY 3.0)\n#shorts #duelking #ballbattle',
    tags: ['Duel King', 'ball battle', 'ball fight', 'bouncing balls', 'shorts', d.a_b[0], d.a_b[1]],
  };
}
(async () => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(DAY)) throw new Error('give the day as --day YYYY-MM-DD');
  fs.mkdirSync(OUT, { recursive: true });
  const meta = { ok: false, day: DAY, made: new Date().toISOString() };
  const done = (code) => { fs.writeFileSync(path.join(OUT, 'meta.json'), JSON.stringify(meta, null, 2)); say(meta.ok ? 'recorded ' + meta.file + ': ' + meta.title : 'nothing to post: ' + meta.reason); process.exitCode = code; };
  const db = dbAddress();
  if (!db) { meta.reason = 'the game has no ladder address'; return done(1); }
  // 1. the day's climbs, and the rules they were played under
  const res = await fetch(db + '/climbs/' + DAY + '.json');
  if (!res.ok) { meta.reason = 'the ladder could not be read (' + res.status + ')'; return done(1); }
  const dayData = await res.json();
  let latest = null, count = 0;
  if (dayData && typeof dayData === 'object') for (const pid of Object.keys(dayData)) { const m = dayData[pid]; if (m && typeof m === 'object') for (const cid of Object.keys(m)) { const e = m[cid]; if (e && typeof e.v === 'string' && Number.isFinite(e.t)) { count++; if (!latest || e.t > latest.t) latest = e; } } }
  meta.entries = count;
  if (!latest && MIN > 0) { meta.reason = 'nobody climbed that day'; return done(0); }
  // Climbs made under earlier rules that today's page still reads (brawl-legacy.js) are recorded with today's page: it
  // counts them, and climbs made under its own rules, together. Any other earlier rules: the page as it was then.
  const nowRules = stamp.written(stamp.fromDisk), kept = (() => { try { return [...fs.readFileSync(path.join(ROOT, 'brawl-legacy.js'), 'utf8').matchAll(/^  '?([0-9a-f]{10})'?:\{/gm)].map(m => m[1]); } catch (e) { return []; } })();
  const rules = latest ? (kept.includes(latest.v) ? nowRules : latest.v) : nowRules;
  meta.rules = rules;
  let dir = ROOT, tree = '';
  const commit = /^[0-9a-f]{6,16}$/.test(rules) ? commitFor(rules) : undefined;
  if (commit === undefined) { meta.reason = 'no saved version of the game has the rules ' + rules + ' that day was played under'; return done(0); }
  if (commit) {
    tree = fs.mkdtempSync(path.join(os.tmpdir(), 'duel-king-tree-'));
    cp.execFileSync('git', ['worktree', 'add', '--detach', '--force', tree, commit], { cwd: ROOT, stdio: 'ignore' });
    dir = tree; meta.commit = commit; say('that day was played under rules ' + rules + ': serving commit ' + commit.slice(0, 8));
  }
  // the frame-exact video: frames go straight into ffmpeg as they arrive, the sound into a file
  const ex = EXACT ? { frames: 0, bytes: 0, held: [], piped: 0, video: path.join(OUT, 'exact-picture.mp4'), sound: path.join(OUT, 'exact-sound.pcm'), ff: null, ended: null, err: '' } : null;
  if (ex) {
    if (!av.has()) { meta.reason = 'the frame-exact video needs ffmpeg'; return done(1); }
    // RGB to video colours by the HD rule (BT.709), said in the file, so every player shows the game's own colours
    ex.ff = cp.spawn(process.env.FFMPEG_PATH || 'ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', VW + 'x' + VH, '-r', '60', '-i', 'pipe:0',
      '-vf', 'scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '12',
      '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', ex.video], { stdio: ['pipe', 'ignore', 'pipe'] });
    ex.ff.stderr.on('data', d => { ex.err += d; });
    ex.ff.stdin.on('error', () => {});
    ex.ended = new Promise(r => ex.ff.on('exit', r));
  }
  const sink = ex && ((what, req) => new Promise((ok, bad) => {
    if (what === '/__audio') { const parts = []; req.on('data', c => parts.push(c)); req.on('end', () => { fs.writeFileSync(ex.sound, Buffer.concat(parts)); ok(); }); req.on('error', bad); return; }
    // The newest frames are held back: the last few the page sends come after the end of the video (the closing sync
    // mark's hold), and which ones is only known when the mark appears. Older frames go on to ffmpeg, at its pace.
    const parts = []; req.on('data', c => { ex.bytes += c.length; parts.push(c); }); req.on('error', bad);
    req.on('end', () => { ex.frames++; ex.held.push(Buffer.concat(parts)); if (ex.held.length <= HOLD) return ok(); ex.piped++; if (ex.ff.stdin.write(ex.held.shift())) ok(); else ex.ff.stdin.once('drain', ok); });
  }));
  const HOLD = VW > 1440 ? 40 : 48;
  const srv = await serve(dir, arg('db', null), sink), profile = fs.mkdtempSync(path.join(os.tmpdir(), 'duel-king-chrome-'));
  let page = null, code = 0;
  try {
    page = await openPage(findChrome(), profile, 'http://127.0.0.1:' + srv.address().port + '/?video=' + DAY + '&min=' + MIN + '&date=' + SHOWN + (VW !== 1080 ? '&vw=' + VW : ''), ex ? require('./exact-page').script : '');
    // 2. wait for the page to finish
    const t0 = Date.now(); let st = null, last = '';
    for (;;) {
      await sleep(700);
      let raw = null; try { raw = await page.evaluate('JSON.stringify(window.__duel||null)'); } catch (e) {}
      st = raw ? JSON.parse(raw) : null;
      if (st && st.state !== last) { last = st.state; say(st.state + (st.entries !== undefined && last === 'recording' ? ' (' + st.entries + ' climbs read, ' + (st.rejected || []).length + ' refused)' : '')); }
      if (ex && ex.frames && ex.frames % 600 < 12 && ex.said !== Math.floor(ex.frames / 600)) { ex.said = Math.floor(ex.frames / 600); say('  ' + ex.frames + ' frames'); }
      if (st && (st.state === 'done' || st.state === 'skip' || st.state === 'error')) break;
      if (Date.now() - t0 > TIMEOUT) { st = { state: 'error', reason: 'timed out in state ' + last }; break; }
    }
    Object.assign(meta, { build: st.build, players: st.players, rejected: st.rejected, sound: st.sound, slow: st.slow });
    if (page.problems.length) meta.pageErrors = page.problems.slice(0, 5);
    if (st.state === 'skip') { meta.reason = st.reason; }
    else if (st.state === 'error') { meta.reason = st.reason + (page.problems.length ? ' | ' + page.problems[0] : ''); code = 1; }
    else if (ex) {
      // 3 (frame-exact). wait for the page to hand over the last of it, then put picture and sound together
      let x = null;
      for (let k = 0; k < 600; k++) { x = JSON.parse(await page.evaluate('JSON.stringify(window.__exact||null)')); if (x && x.done) break; await sleep(200); }
      // the held frames that belong to the video, then no more
      const fits = !!x && x.done && !x.error && x.sent === ex.frames && x.keep >= ex.piped && x.keep <= ex.frames;
      if (fits) while (ex.piped < x.keep) { ex.piped++; if (!ex.ff.stdin.write(ex.held.shift())) await new Promise(r => ex.ff.stdin.once('drain', r)); }
      ex.held = [];
      ex.ff.stdin.end(); await ex.ended;
      const out = path.join(OUT, st.file.name.replace(/[^A-Za-z0-9._-]/g, '-').replace(/.[a-z0-9]+$/i, '') + '.mp4'), secs = x && x.keep / 60;
      if (!x || !x.done || x.error) { meta.reason = 'the frame-exact video failed: ' + (x ? x.error || 'it did not finish' : 'no report from the page'); code = 1; }
      else if (!fits || x.w !== VW || x.h !== VH || ex.bytes !== x.sent * VW * VH * 4 || !fs.existsSync(ex.video)) { meta.reason = 'frames went missing on the way to ffmpeg (' + ex.bytes + ' bytes and ' + ex.frames + ' frames for ' + x.sent + ' sent, ' + x.keep + ' to keep, ' + ex.piped + ' passed on) ' + ex.err.trim().split('\n').slice(-1)[0]; code = 1; }
      else if (!x.sound || !fs.existsSync(ex.sound)) { meta.reason = 'the frame-exact video has no sound'; code = 1; }
      else {
        // the picture is copied as it is
        const r = cp.spawnSync(process.env.FFMPEG_PATH || 'ffmpeg', ['-v', 'error', '-y', '-i', ex.video, '-f', 's16le', '-ar', '48000', '-ac', '2', '-i', ex.sound, '-map', '0:v', '-map', '1:a',
          '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out], { encoding: 'utf8' });
        const n = r.status === 0 && fs.existsSync(out) ? +String(cp.spawnSync(process.env.FFPROBE_PATH || 'ffprobe', ['-v', 'error', '-count_packets', '-select_streams', 'v:0', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', out], { encoding: 'utf8' }).stdout).trim().replace(/,/g, '') : -1;
        if (n !== x.keep) { meta.reason = 'the finished video has ' + n + ' frames where ' + x.keep + ' were expected ' + String(r.stderr || '').trim().split('\n').slice(-1)[0]; code = 1; }
        else {
          const d = Object.assign({}, st.duel, { a_b: [st.duel.a, st.duel.b] });
          Object.assign(meta, { ok: true, file: path.basename(out), bytes: fs.statSync(out).size, seconds: Math.round(secs), type: 'video/mp4', duel: st.duel, width: VW, height: VH, exact: { frames: x.keep, peak: x.peak }, sync: { fixed: true, exact: true, startMs: 0, endMs: 0 } }, words(DAY, d));
          delete meta.slow;                                  // real time does not matter here: every frame is 1/60 s after the last
          say('rendered ' + x.keep + ' frames exactly (' + (secs).toFixed(1) + ' s), sound on the same clock');
        }
      }
      for (const f of [ex.video, ex.sound]) if (!process.env.KEEP_RAW) fs.rmSync(f, { force: true });
    }
    else {
      // 3. the file, a slice at a time
      const f = st.file, name = f.name.replace(/[^A-Za-z0-9._-]/g, '-'), fd = fs.openSync(path.join(OUT, name), 'w');
      for (let at = 0; at < f.size; at += 1 << 20) fs.writeSync(fd, Buffer.from(await page.evaluate('window.__duelSlice(' + at + ',' + Math.min(f.size, at + (1 << 20)) + ')', true), 'base64'));
      fs.closeSync(fd);
      const size = fs.statSync(path.join(OUT, name)).size;
      if (size !== f.size || size < 200000) { meta.reason = 'the video file is too small or incomplete (' + size + ' of ' + f.size + ' bytes)'; code = 1; }
      else if (f.cut) { meta.reason = 'the recording was cut short'; code = 1; }
      else {
        const d = Object.assign({}, st.duel, { a_b: [st.duel.a, st.duel.b] });
        Object.assign(meta, { ok: true, file: name, bytes: size, seconds: f.secs, type: f.type, duel: st.duel }, words(DAY, d));
        // sound against picture, the mark cut off, and an MP4
        const mp4 = name.replace(/.[a-z0-9]+$/i, '') + '.mp4', fin = f.clap ? av.finish(path.join(OUT, name), path.join(OUT, mp4), f.clap) : { ok: false, why: 'this recording has no sync mark' };
        if (fin.ok) {
          if (!process.env.KEEP_RAW) fs.rmSync(path.join(OUT, name), { force: true });
          Object.assign(meta, { file: mp4, bytes: fs.statSync(path.join(OUT, mp4)).size, seconds: fin.seconds, type: 'video/mp4', sync: { fixed: true, startMs: fin.startMs, endMs: fin.endMs } });
          say('sound was ' + fin.startMs + ' ms from the picture at the start and ' + fin.endMs + ' ms at the end (positive = late): corrected, marks cut off');
        } else {
          // a recording that could not be finished still has its sync marks in it and unchecked sound: never post it
          meta.ok = false; meta.raw = name; meta.reason = 'sound and picture could not be lined up: ' + fin.why; meta.sync = { fixed: false, why: fin.why, startMs: fin.startMs, endMs: fin.endMs }; code = 1;
        }
      }
    }
  } catch (e) { meta.reason = String(e && e.message || e); code = 1; }
  finally {
    if (ex && ex.ff.exitCode === null) { try { ex.ff.stdin.end(); } catch (e) {} try { ex.ff.kill(); } catch (e) {} }
    if (page) await page.close();
    srv.close();
    try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch (e) {}
    if (tree) { try { cp.execFileSync('git', ['worktree', 'remove', '--force', tree], { cwd: ROOT, stdio: 'ignore' }); } catch (e) {} }
  }
  done(code);
})().catch(e => { console.error('[duel-video] ' + (e && e.message || e)); process.exitCode = 1; });
