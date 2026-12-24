// A fighter's emblem, ready to paste into brawl-emblems.js (or to assign as EMBLEMS.<key> from a pack's drawing half).
//   node tools/emblem.js <icon name on game-icons.net> [<key>]        e.g.  node tools/emblem.js spy spy
//   node tools/emblem.js --search <word>                              names in the set that contain the word
// Emblems are icons from game-icons.net (CC BY 3.0: the artist must be credited in credits.html). The outline comes from
// the Iconify copy of the set, the artist from the set's own repository (the artist's folder that holds the icon), and
// the size and centring by the rule brawl-emblems.js was measured with: k = min(485 / ink width, 457 / ink height),
// x and y = minus the ink's offset from the middle of its 512 square, in crest units (1.5 across the square), times k.
// The ink is measured in headless Chrome (an SVG path's own bounding box), through tools/shot.js.
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const ARTISTS = ['lorc', 'delapouite', 'skoll', 'sbed', 'faithtoken', 'cathelineau', 'darkzaitzev', 'caro-asercion', 'john-colburn', 'john-redman', 'lucasms', 'carl-olsen', 'quoting', 'guard13007', 'heavenly-dog', 'pierre-leducq', 'viscious-speed', 'zeromancer', 'willdabeast', 'priorblue', 'felbrigg', 'andymeneely', 'aussiesim', 'catsu', 'various-artists', 'zajkonur', 'lord-berandas', 'irongamer', 'kier-heyl', 'pepijn-poolman', 'rihlsul', 'simon', 'spencerdub', 'starseeker', 'generalace135', 'thedarkoak', 'skoll', 'cuddlebug', 'dmitrii-tsoi', 'lorc-delapouite'];
(async () => {
  const a = process.argv.slice(2);
  if (a[0] === '--search') {
    const all = await (await fetch('https://api.iconify.design/collection?prefix=game-icons')).json();
    const names = [...(all.uncategorized || []), ...Object.values(all.categories || {}).flat()];
    const w = String(a[1] || '').toLowerCase();
    console.log(names.filter(n => n.includes(w)).join('  ') || 'nothing in the set has "' + w + '" in its name');
    return;
  }
  const name = a[0], key = a[1] || name.replace(/[^a-z0-9]/g, '');
  if (!name) { console.log('usage: node tools/emblem.js <icon name> [<key>]   |   --search <word>'); return; }
  const j = await (await fetch('https://api.iconify.design/game-icons.json?icons=' + encodeURIComponent(name))).json();
  const ic = j && j.icons && j.icons[name]; if (!ic) { console.log('no icon called "' + name + '" in the set (try --search)'); process.exitCode = 1; return; }
  const ds = [...ic.body.matchAll(/ d="([^"]+)"/g)].map(m => m[1]); if (!ds.length) { console.log('the icon has no outline'); process.exitCode = 1; return; }
  const d = ds.join('');
  let by = '';
  for (const who of ARTISTS) { try { const r = await fetch('https://raw.githubusercontent.com/game-icons/icons/master/' + who + '/' + name + '.svg', { method: 'HEAD' }); if (r.ok) { by = who; break; } } catch (e) {} }
  // measure the ink
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'emblem-'));
  fs.writeFileSync(path.join(dir, 'm.html'), '<!doctype html><svg id="s" viewBox="0 0 512 512" width="512" height="512"><path id="p" d="' + d + '"/></svg><script>document.title="ready"</script>');
  const out = cp.spawnSync(process.execPath, [path.join(__dirname, 'shot.js'), '--root', dir, '--url', 'm.html', '--size', '520x520', '--title', 'ready', '--out', path.join(dir, 'm.png'), '--eval', "(()=>{const b=document.getElementById('p').getBBox();return [b.x,b.y,b.width,b.height]})()"], { encoding: 'utf8' });
  const m = /\[[-\d.,\s]+\]/.exec(out.stdout || ''); if (!m) { console.log('could not measure the icon: ' + (out.stdout || '') + (out.stderr || '')); process.exitCode = 1; return; }
  const [x, y, w, h] = JSON.parse(m[0]);
  const k = Math.min(485 / w, 457 / h), sx = -(x + w / 2 - 256) / 512 * 1.5 * k, sy = -(y + h / 2 - 256) / 512 * 1.5 * k, r3 = v => +v.toFixed(3) || 0;
  try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
  console.log("  " + key + ":{n:'" + name + "',by:'" + (by || 'UNKNOWN-ARTIST') + "',k:" + r3(k) + ",x:" + r3(sx) + ",y:" + r3(sy) + ",d:'" + d + "'},");
  console.log('// credit row for credits.html: https://game-icons.net/1x1/' + (by || '<artist>') + '/' + name + '.html' + (by ? '' : '   (artist not found automatically: look the icon up on game-icons.net)'));
})().catch(e => { console.error('emblem failed:', e.message); process.exitCode = 1; });
