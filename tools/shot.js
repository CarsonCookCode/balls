// Takes a picture of one of this repo's pages in headless Chrome, for checking art and layout by eye.
//
//   node tools/shot.js --url "units.html?sheet=paladin,priest&vs=blade" --out C:/some/where/sheet.png
//   --title "sheet ready"   wait until the page's title contains this (default: wait --wait milliseconds, 2500)
//   --size 1200x900         the window (default 1200x900); --full captures the whole page, not only the window
//   --eval "expression"     also print the value of this expression in the page (JSON)
//   --tap x,y[,ms]          click there first (a real click, so a page's sound may start), then wait ms
// The repo is served from a local address for the length of the run; nothing here talks to the game's database
// (brawl-net.js is served with its address blanked).
const fs = require('fs'), path = require('path'), http = require('http'), os = require('os'), cp = require('child_process');
const ROOT0 = path.join(__dirname, '..');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 && process.argv[i + 1] !== undefined ? process.argv[i + 1] : d; };
const ROOT = path.resolve((() => { const i = process.argv.indexOf('--root'); return i > 0 ? process.argv[i + 1] : ROOT0; })());   // --root <folder>: serve another folder (for scratch pages)
const sleep = ms => new Promise(r => setTimeout(r, ms));
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.json': 'application/json', '.svg': 'image/svg+xml' };
function findChrome() {
  for (const p of [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome']) if (p && fs.existsSync(p)) return p;
  throw new Error('Chrome was not found: set CHROME_PATH');
}
(async () => {
  const url = arg('url', ''), out = path.resolve(arg('out', 'shot.png')), [W, H] = arg('size', '1200x900').split('x').map(Number);
  if (!url) throw new Error('give --url <page in this repo>');
  const srv = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
    const file = path.join(ROOT, path.normalize(p).replace(/^([/\\]|\.\.)+/, ''));
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end('not found'); return; }
    let data = fs.readFileSync(file);
    if (path.basename(file) === 'brawl-net.js') data = Buffer.from(String(data).replace(/const NET=\{url:'[^']*'/, "const NET={url:''"));
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); res.end(data);
  });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'duel-king-shot-'));
  const args = ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + profile, '--window-size=' + W + ',' + H, '--hide-scrollbars', '--mute-audio', '--no-first-run', '--no-default-browser-check', '--disable-extensions', 'about:blank'];
  if (process.platform === 'win32') args.unshift('--do-not-de-elevate');
  const proc = cp.spawn(findChrome(), args, { stdio: ['ignore', 'ignore', 'pipe'] });
  let code = 0;
  try {
    let err = '';
    const ws = await new Promise((resolve, reject) => {
      const t = setTimeout(() => reject(new Error('Chrome did not start: ' + err.slice(-300))), 30000);
      proc.stderr.on('data', d => { err += d; const m = /DevTools listening on (ws:\/\/\S+)/.exec(err); if (m) { clearTimeout(t); resolve(m[1]); } });
      proc.on('exit', c => { clearTimeout(t); reject(new Error('Chrome exited (' + c + ')')); });
    });
    const sock = new WebSocket(ws);
    await new Promise((res, rej) => { sock.onopen = res; sock.onerror = () => rej(new Error('could not connect to Chrome')); });
    let id = 0; const waiting = new Map(), problems = [];
    sock.onmessage = ev => {
      const m = JSON.parse(ev.data);
      if (m.id && waiting.has(m.id)) { const w = waiting.get(m.id); waiting.delete(m.id); m.error ? w.rej(new Error(m.error.message)) : w.res(m.result); }
      else if (m.method === 'Runtime.exceptionThrown') problems.push(String(m.params.exceptionDetails.exception && m.params.exceptionDetails.exception.description || m.params.exceptionDetails.text).split('\n').slice(0, 2).join(' '));
      else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') problems.push('console.error: ' + m.params.args.map(a => a.value || a.description || '').join(' ').slice(0, 300));
    };
    const send = (method, params, sessionId) => new Promise((res, rej) => { const i = ++id; waiting.set(i, { res, rej }); sock.send(JSON.stringify({ id: i, method, params: params || {}, sessionId })); });
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    await send('Runtime.enable', {}, sessionId); await send('Page.enable', {}, sessionId);
    await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: +arg('dpr', '1'), mobile: false }, sessionId);
    await send('Page.navigate', { url: 'http://127.0.0.1:' + srv.address().port + '/' + url.replace(/^\//, '') }, sessionId);
    const ev = async e => { const r = await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }, sessionId); if (r.exceptionDetails) throw new Error('in the page: ' + (r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text)); return r.result.value; };
    const want = arg('title', '');
    if (want) { const t0 = Date.now(); for (;;) { const t = await ev('document.title'); if (String(t).includes(want)) break; if (/failed/i.test(String(t)) || Date.now() - t0 > +arg('timeout', '90000')) { problems.push('the page never said "' + want + '" (title: ' + t + ')'); code = 1; break; } await sleep(250); } }
    else await sleep(+arg('wait', '2500'));
    // --tap x,y[,ms]: a real click at that point (a page may only start its sound after one), then wait ms (default 4000)
    if (arg('tap', '')) { const [tx, ty, tm] = arg('tap', '').split(',').map(Number); for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x: tx, y: ty, button: 'left', clickCount: 1 }, sessionId); await sleep(tm || 4000); }
    if (arg('eval', '')) console.log(JSON.stringify(await ev(arg('eval', ''))));
    let clip;
    if (process.argv.includes('--full')) { const s = await ev('({w:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight})'); clip = { x: 0, y: 0, width: s.w, height: s.h, scale: 1 }; }
    const shot = await send('Page.captureScreenshot', Object.assign({ format: 'png' }, clip ? { clip, captureBeyondViewport: true } : {}), sessionId);
    fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, Buffer.from(shot.data, 'base64'));
    console.log('saved ' + out);
    for (const p of [...new Set(problems)].slice(0, 12)) { console.log('PAGE PROBLEM: ' + p); code = 1; }
    try { sock.close(); } catch (e) {}
  } finally { try { proc.kill(); } catch (e) {} srv.close(); await sleep(300); try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch (e) {} }
  process.exit(code);
})().catch(e => { console.error('shot failed: ' + e.message); process.exit(1); });
