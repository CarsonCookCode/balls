// Bakes one of the game's weapon pictures (art/weapons/<name>-v3.webp) from a 3D model. README.md beside this file
// has the whole story; in short:
//
//   node tools/bake/bake.js --model <file or URL: .glb .gltf .obj .fbx> --name kite --kind held|part --out <file.webp>
//
//   --kind held   a weapon set into the ball's side (HELD in brawl-art.js): 8 frames, 170 px of reach, 194 px wide
//   --kind part   anything drawn with ART.drawAt (brawl-parts*.js): say --len, --frames and --origin
//   --frames 8|1        8 = lit for eight directions (it turns in the fight); 1 = it never turns
//   --len 170           pixels to one model unit (a held weapon: origin to tip; --origin mid: the whole length)
//   --origin end|mid    where the picture's origin is: at the held end (a tenth of --len in) or in the middle
//   --grip 0.09         how much of the model's length lies behind the origin (inside the ball); "origin" = the
//                       model's own origin is the grip (KayKit models)
//   --oy 0.02           move the origin across the weapon, as a share of its length (+ = up the picture)
//   --rot x,y,z         turn the model first, in degrees; then it is NOT turned automatically (add --auto to do both)
//   --flip  --turn  --roll 20  --spin 90  --pca     end for end; other face up; about its length; in the picture's
//                       plane; find the long side of a model stored on a slant
//   --thicken 1.4       wider across its length (thin models vanish at fight size); --depth 1.4 the same towards the
//                       eye (default: as --thicken, so facets keep their slope)
//   --fatten 9          every separate thin piece (a barrel, a string, a trigger) is widened to at least this many
//                       pixels across, about its own middle; wide pieces are left alone. Use it with or instead of
//                       --thicken when --thicken would stretch a head, a stock or a scope
//   --tint "Wood=#f1ece0,#ffe0c0"   name=#hex paints that material (name=#hex! also drops its texture); a bare #hex
//                       multiplies every colour
//   --metal auto|all|none|keep|name,name   what is steel (auto: grey and not dark); --matte name,name  never steel
//   --only name,name / --hide name,name     keep or drop meshes by node or material name
//   --flat              flat-shaded faces    --margin 3   clear pixels above and below    --width / --height  the frame
//   --quality 0.9       WebP quality (1 = lossless)        --ss 4   samples each way per pixel
//   --png               also write <out>.png               --no-preview  do not write <out>.preview.png
//   --reach 40 --ball 22   the arm length and ball radius (arena units) the preview is drawn at
//   --no-join           a held weapon is baked darker where it enters the ball; this leaves it out (--join adds it to a part)
//   --against <old.webp>   compare with an existing picture of the same thing: prints the mean difference per frame
//                       and writes <out>.against.png, old on the left and new on the right
//   --gpu               use the PC's graphics card instead of Chrome's software renderer (faster, not identical)
//   --info              only list the model's parts and materials
//
// It prints the line that registers the picture. Nothing is written into the game: copy the .webp to
// art/weapons/<name>-v3.webp and add the line yourself (README: "Putting a picture into the game").
const fs = require('fs'), path = require('path'), http = require('http'), os = require('os'), cp = require('child_process');
const HERE = __dirname;
const has = n => process.argv.includes('--' + n);
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 && process.argv[i + 1] !== undefined && !/^--[a-z]/.test(process.argv[i + 1]) ? process.argv[i + 1] : d; };
const list = n => String(arg(n, '')).split(',').map(s => s.trim()).filter(Boolean);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json', '.gltf': 'model/gltf+json', '.glb': 'model/gltf-binary', '.bin': 'application/octet-stream', '.obj': 'text/plain', '.mtl': 'text/plain' };
function findChrome() {
  for (const p of [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome']) if (p && fs.existsSync(p)) return p;
  throw new Error('Chrome was not found: set CHROME_PATH');
}
(async () => {
  const model = arg('model', ''), kind = arg('kind', 'held'), name = arg('name', '');
  if (!model) throw new Error('give --model <file or URL>  (and --name, --kind held|part, --out <file.webp>; the top of bake.js lists the rest)');
  if (kind !== 'held' && kind !== 'part') throw new Error('--kind is held or part');
  const info = has('info');
  if (!info && !/^[a-z][a-z0-9]*$/.test(name)) throw new Error('give --name: lower-case letters and digits, as in art/weapons/<name>-v3.webp');
  const out = path.resolve(arg('out', (name || 'bake') + '-v3.webp'));
  if (!info && path.extname(out).toLowerCase() !== '.webp') throw new Error('--out must end in .webp');
  const frames = +arg('frames', kind === 'held' ? 8 : 8), len = +arg('len', kind === 'held' ? 170 : 96), origin = arg('origin', kind === 'held' ? 'end' : 'mid');
  if (!(frames >= 1 && frames <= 32) || frames % 1) throw new Error('--frames is a whole number, usually 8 or 1');
  if (origin !== 'end' && origin !== 'mid') throw new Error('--origin is end or mid');
  if (kind === 'held' && (frames !== 8 || len !== 170 || origin !== 'end')) throw new Error('a held weapon is always 8 frames at --len 170 with its origin at the end (ART.drawHeld assumes it): use --kind part for anything else');
  // the model: a file (its folder is served, so a .gltf finds its .bin and textures) or an address (fetched once)
  let dir, file, tmp = null;
  if (/^https?:\/\//i.test(model)) {
    const r = await fetch(model, { headers: { 'User-Agent': 'model-bake-tool/1.0' } });
    if (!r.ok) throw new Error('the model address answered ' + r.status);
    tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'duel-king-bake-model-')); dir = tmp;
    file = (path.basename(new URL(model).pathname).replace(/\.br$/, '').replace(/[^\w.-]/g, '_')) || 'model.glb';
    fs.writeFileSync(path.join(dir, file), Buffer.from(await r.arrayBuffer()));
    if (/\.gltf$/i.test(file)) console.log('note: a .gltf fetched from an address comes without its .bin and textures; download the files and give the path instead');
  } else {
    const p = path.resolve(model); if (!fs.existsSync(p)) throw new Error('no such model file: ' + p);
    dir = path.dirname(p); file = path.basename(p);
  }
  const mtl = /\.obj$/i.test(file) && fs.existsSync(path.join(dir, file.replace(/\.obj$/i, '.mtl'))) ? file.replace(/\.obj$/i, '.mtl') : '';
  const tint = list('tint').map(t => { const m = /^(?:(.+)=)?(#[0-9a-f]{3}(?:[0-9a-f]{3})?)(!?)$/i.exec(t); if (!m) throw new Error('--tint takes name=#hex or #hex, comma separated: ' + t); return { name: m[1] ? m[1].toLowerCase() : '', col: m[2], plain: !!m[3] }; });
  const metalArg = arg('metal', 'auto'), metalWord = ['auto', 'all', 'none', 'keep'].includes(metalArg);
  let look; if (arg('look', '')) { try { look = JSON.parse(arg('look', '')); } catch (e) { throw new Error('--look takes JSON, for example {"key":3}'); } }
  const num = (n, d) => { const v = arg(n, undefined); if (v === undefined) return d; if (!isFinite(+v)) throw new Error('--' + n + ' takes a number'); return +v; };
  const rot = arg('rot', '') ? arg('rot', '').split(',').map(Number) : null;
  if (rot && (rot.length !== 3 || rot.some(v => !isFinite(v)))) throw new Error('--rot takes three angles in degrees: x,y,z');
  const gripArg = arg('grip', String(.1 / 1.1));
  const cfg = {
    name, kind, frames, len, origin, grip: gripArg === 'origin' ? 'origin' : +gripArg, oy: num('oy', 0), rot, auto: has('auto'), flip: has('flip'), turn: has('turn'), roll: num('roll', 0), spin: num('spin', 0), pca: has('pca'),
    thicken: num('thicken', 1), depth: num('depth', 0), fatten: num('fatten', 0), fattenMax: num('fatten-max', 5), tint, metal: metalWord ? metalArg : 'auto', metalNames: metalWord ? [] : list('metal').map(s => s.toLowerCase()), matteNames: list('matte').map(s => s.toLowerCase()),
    only: list('only'), hide: list('hide'), flat: has('flat'), margin: num('margin', 3), width: num('width', 0), height: num('height', 0), quality: num('quality', .9), ss: num('ss', 4), reach: num('reach', 0), ball: num('ball', 0), look, join: has('no-join') ? false : has('join') || kind === 'held', against: arg('against', '') ? '/against' : '',
    model: '/model/' + encodeURIComponent(file), mtl: mtl ? '/model/' + encodeURIComponent(mtl) : ''
  };
  if (cfg.grip !== 'origin' && !(cfg.grip >= 0 && cfg.grip < .9)) throw new Error('--grip is a share of the length (0 to 0.9) or the word origin');
  if (![1, 2, 4, 8].includes(cfg.ss)) throw new Error('--ss is 1, 2, 4 or 8');

  const againstFile = arg('against', '') ? path.resolve(arg('against', '')) : '';
  if (againstFile && !fs.existsSync(againstFile)) throw new Error('no such picture to compare against: ' + againstFile);
  const srv = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]);
    if (p === '/against' && againstFile) { res.writeHead(200, { 'Content-Type': TYPES[path.extname(againstFile).toLowerCase()] || 'image/webp', 'Cache-Control': 'no-store' }); res.end(fs.readFileSync(againstFile)); return; } const inModel = p.startsWith('/model/'), root = inModel ? dir : HERE;
    const f = path.join(root, path.normalize(inModel ? p.slice(7) : p).replace(/^([/\\]|\.\.)+/, ''));
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end('not found'); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' }); res.end(fs.readFileSync(f));
  });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'duel-king-bake-'));
  // Chrome's software renderer by default: the same pixels on every PC (and no graphics card needed)
  const args = ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + profile, '--window-size=900,700', '--hide-scrollbars', '--mute-audio', '--no-first-run', '--no-default-browser-check', '--disable-extensions', ...(has('gpu') ? ['--ignore-gpu-blocklist'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']), 'about:blank'];
  if (process.platform === 'win32') args.unshift('--do-not-de-elevate');
  const proc = cp.spawn(findChrome(), args, { stdio: ['ignore', 'ignore', 'pipe'] });
  const gone = new Promise(r => proc.on('exit', r));
  let code = 0, shut = null;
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
    shut = () => send('Browser.close');
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    await send('Runtime.enable', {}, sessionId); await send('Page.enable', {}, sessionId);
    await send('Page.navigate', { url: 'http://127.0.0.1:' + srv.address().port + '/bake.html' }, sessionId);
    const ev = async e => { const r = await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }, sessionId); if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text).split('\n')[0]); return r.result.value; };
    for (const t0 = Date.now(); ;) {
      const t = String(await ev('document.title'));
      if (t === 'bake ready') break;
      if (/failed/.test(t) || Date.now() - t0 > 60000) throw new Error('the bake page did not load (' + t + '): it needs three.js from cdn.jsdelivr.net, so the PC must be online' + (problems.length ? '; ' + problems[0] : ''));
      await sleep(200);
    }
    const R = await ev('bake(' + JSON.stringify(cfg) + ')');
    const M = R.meta;
    console.log('model: ' + file + '   ' + R.lengthPx + ' px long, ' + R.widthPx + ' px across in the picture' + (R.flipped ? '   (turned end for end)' : ''));
    for (const m of R.materials) console.log('  material ' + String(m.material).padEnd(22) + ' mesh ' + String(m.mesh).padEnd(22) + ' ' + m.colour + (m.map ? ' +texture' : '         ') + '  steel ' + String(m.steel).padEnd(4) + ' (' + m.how + ')');
    for (const n of R.notes) console.log('NOTE: ' + n);
    if (!info) {
      fs.mkdirSync(path.dirname(out), { recursive: true });
      fs.writeFileSync(out, Buffer.from(R.webp, 'base64'));
      console.log('saved ' + out.replace(/\\/g, '/') + '   ' + M.fw + 'x' + M.fh * M.n + ' (' + M.n + ' frame' + (M.n > 1 ? 's' : '') + ' of ' + M.fw + 'x' + M.fh + '), ' + fs.statSync(out).size + ' bytes');
      if (has('png')) { fs.writeFileSync(out.replace(/\.webp$/i, '.png'), Buffer.from(R.png, 'base64')); console.log('saved ' + out.replace(/\.webp$/i, '.png').replace(/\\/g, '/')); }
      if (!has('no-preview')) { fs.writeFileSync(out.replace(/\.webp$/i, '.preview.png'), Buffer.from(R.preview, 'base64')); console.log('saved ' + out.replace(/\.webp$/i, '.preview.png').replace(/\\/g, '/') + '   (look at it: frames with the origin marked, then the picture on a ball as the game draws it)'); }
      if (R.againstPng) {
        fs.writeFileSync(out.replace(/\.webp$/i, '.against.png'), Buffer.from(R.againstPng, 'base64'));
        console.log('saved ' + out.replace(/\.webp$/i, '.against.png').replace(/\\/g, '/') + '   (old left, new right)');
        if (R.diff) console.log('against ' + path.basename(againstFile) + ': mean difference ' + R.diff.all + ' of 255 where both are solid (per frame: ' + R.diff.frames.join(' ') + '); outline differs on about ' + R.diff.outline + ' px a frame');
        else console.log('against ' + path.basename(againstFile) + ': the sizes differ (old ' + R.againstSize.join('x') + ', new ' + M.fw + 'x' + M.fh * M.n + '), so no numbers; look at the picture');
      }
      console.log('');
      if (kind === 'held') {
        console.log('To use it as a fighter\'s held weapon (the file goes to art/weapons/' + name + '-v3.webp):');
        console.log("  ART.register('" + name + "',[" + M.fw + ',' + M.fh + ']);        // from a parts file; or in brawl-art.js STRIPS:  ' + name + ':[' + M.fw + ',' + M.fh + ']');
        console.log("  ART.HELD.<classkey>='" + name + "';                 // or in brawl-art.js HELD:  <classkey>:'" + name + "'");
      } else {
        console.log('To use it as a part drawn with ART.drawAt (the file goes to art/weapons/' + name + '-v3.webp):');
        console.log("  ART.register('" + name + "',[" + [M.fw, M.fh, M.rp, M.ox, M.n].join(',') + "]);ART.use('<classkey>',['" + name + "']);      // PARTS style:  " + name + ':[' + [M.fw, M.fh, M.rp, M.ox, M.n].join(',') + ']');
        console.log('  // [frame width, frame height, pixels to one model unit, origin across the frame, frames]; the origin is ' + (origin === 'mid' ? 'the middle of the thing' : 'its held end') + ', half way down the frame');
      }
    }
    for (const p of [...new Set(problems)].slice(0, 8)) { console.log('PAGE PROBLEM: ' + p); code = 1; }
  } finally {
    // Chrome is asked to close and waited for, so that nothing of it is left running and its scratch profile can be
    // removed (killed outright, its helper processes hold the folder a moment longer and the folder stays behind)
    try { if (shut) await Promise.race([shut(), sleep(2000)]); } catch (e) {}
    await Promise.race([gone, sleep(4000)]); try { proc.kill(); } catch (e) {}
    srv.close();
    for (const d of [profile, tmp]) if (d) for (let i = 0; i < 12; i++) { try { fs.rmSync(d, { recursive: true, force: true }); } catch (e) {} if (!fs.existsSync(d)) break; await sleep(250); }
  }
  process.exit(code);
})().catch(e => { console.error('bake failed: ' + e.message); process.exit(1); });
