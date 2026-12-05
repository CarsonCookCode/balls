// Renders the channel art (art2.html) with headless Chrome. The page draws with the game's own files, so it is served
// from the repo's root; every picture the page makes is sent back here and saved.
//   node tools/channel-art/render2.js --out <folder> [--what all|banners|icons|previews|<name>] [--secs 240]
//   --page <path?query>  open another page on the same server (default tools/channel-art/art2.html)
//   --x <folder>         also serve that folder at /_x/ (for scratch bake pages)
// The page saves by POSTing a data address to /_save/<file name>; it sets its title to "done" or "error" when finished.
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http'), cp = require('child_process');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = path.join(__dirname, '..', '..'), OUT = path.resolve(arg('out', path.join(os.tmpdir(), 'duel-king-channel-art')));
const X = arg('x', ''), WHAT = arg('what', 'all'), SECS = +arg('secs', 240), PAGE = arg('page', 'tools/channel-art/art2.html?w=' + encodeURIComponent(WHAT));
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json', '.glb': 'model/gltf-binary', '.svg': 'image/svg+xml' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
fs.mkdirSync(OUT, { recursive: true });
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  if (q.method === 'POST' && u.startsWith('/_save/')) {
    const parts = []; q.on('data', d => parts.push(d)); q.on('end', () => {
      try { const s = Buffer.concat(parts).toString('latin1'), f = path.join(OUT, path.basename(u)); fs.writeFileSync(f, Buffer.from(s.slice(s.indexOf(',') + 1), 'base64')); console.log('saved', f, Math.round(fs.statSync(f).size / 1024) + ' KB'); r.writeHead(200); r.end('ok'); }
      catch (e) { r.writeHead(500); r.end(String(e)); }
    }); return;
  }
  let f = u.startsWith('/_x/') && X ? path.join(X, u.slice(4)) : u.startsWith('/_out/') ? path.join(OUT, u.slice(6)) : path.join(ROOT, u);
  if (!path.resolve(f).startsWith(path.resolve(u.startsWith('/_x/') && X ? X : u.startsWith('/_out/') ? OUT : ROOT)) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end('no'); }
  r.writeHead(200, { 'Content-Type': TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' }); r.end(fs.readFileSync(f));
});
srv.listen(0, '127.0.0.1', async () => {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'channel-art-'));
  const chrome = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
  const flags = ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + profile, '--window-size=1400,1000', '--no-first-run', '--disable-extensions', '--enable-unsafe-swiftshader', 'about:blank'];
  if (process.platform === 'win32') flags.unshift('--do-not-de-elevate');
  const proc = cp.spawn(chrome, flags, { stdio: ['ignore', 'ignore', 'pipe'] });
  let code = 0;
  try {
    let err = '';
    const ws = await new Promise((res, rej) => { const t = setTimeout(() => rej(new Error('Chrome did not start')), 30000); proc.stderr.on('data', d => { err += d; const m = /DevTools listening on (ws:\/\/\S+)/.exec(err); if (m) { clearTimeout(t); res(m[1]); } }); });
    const sock = new WebSocket(ws); await new Promise((res, rej) => { sock.onopen = res; sock.onerror = () => rej(new Error('no socket')); });
    let id = 0; const waiting = new Map(), problems = [];
    sock.onmessage = ev => { const m = JSON.parse(ev.data); if (m.id && waiting.has(m.id)) { const w = waiting.get(m.id); waiting.delete(m.id); m.error ? w.rej(new Error(m.error.message)) : w.res(m.result); } else if (m.method === 'Runtime.exceptionThrown') problems.push(String(m.params.exceptionDetails.exception && m.params.exceptionDetails.exception.description || m.params.exceptionDetails.text).split('\n')[0]); };
    const send = (method, params, sessionId) => new Promise((res, rej) => { const i = ++id; waiting.set(i, { res, rej }); sock.send(JSON.stringify({ id: i, method, params: params || {}, sessionId })); });
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' }), { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    await send('Page.enable', {}, sessionId); await send('Runtime.enable', {}, sessionId);
    await send('Page.navigate', { url: 'http://127.0.0.1:' + srv.address().port + '/' + PAGE }, sessionId);
    const ev = async e => (await send('Runtime.evaluate', { expression: e, returnByValue: true }, sessionId)).result.value;
    let title = '';
    for (let k = 0; k < SECS * 2 && title !== 'done' && title !== 'error'; k++) { await sleep(500); title = await ev('document.title'); }
    console.log(title, '|', String(await ev('(document.getElementById("log")||{}).textContent||""')).slice(0, 1500));
    if (problems.length) console.log('page errors:', problems.slice(0, 5).join(' / '));
    if (title !== 'done') code = 1;
    sock.close();
  } catch (e) { console.log('FAILED', e.message); code = 1; }
  try { proc.kill(); } catch (e) {} srv.close(); await sleep(500);
  try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch (e) {}
  process.exit(code);
});
