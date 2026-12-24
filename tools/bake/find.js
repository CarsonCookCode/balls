// Finds free 3D models on Poly Pizza (poly.pizza) and fetches one into the art library, with its licence note.
//
//   node tools/bake/find.js sniper rifle                 list what Poly Pizza has: id, title, maker, licence
//   node tools/bake/find.js --get <id> [--as name]       fetch that model (GLB) and write LICENCE-NOTE.txt beside it
//   --lib <folder>   the art library (default C:/repos/balls-art-library, or BALLS_ART_LIBRARY); it is NOT in the game repo
//   --any            also list models that are not CC0 (CC-BY needs a credit in credits.html: the note says so)
//
// Only CC0 and CC-BY models are fetched. The list comes from the address Poly Pizza's own search page reads
// (https://poly.pizza/api/search/<words>) and a model's file is https://static.poly.pizza/<preview id>.glb: neither is a
// documented interface, so either may change; then download the GLB by hand from the model's page and write the note.
const fs = require('fs'), path = require('path');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 && process.argv[i + 1] !== undefined ? process.argv[i + 1] : d; };
const LIB = path.resolve(arg('lib', process.env.BALLS_ART_LIBRARY || 'C:/repos/balls-art-library'));
const UA = { 'User-Agent': 'model-bake-tool/1.0' };
const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const safe = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'x';
async function search(words) {
  const r = await fetch('https://poly.pizza/api/search/' + encodeURIComponent(words), { headers: UA });
  if (!r.ok) throw new Error('Poly Pizza answered ' + r.status + ' to the search');
  return ((await r.json()).results || []).filter(m => m.publicID && m.creator);
}
(async () => {
  const id = arg('get', '');
  if (!id) {
    const words = process.argv.slice(2).filter((a, i, A) => !a.startsWith('--') && !(A[i - 1] === '--lib')).join(' ');
    if (!words) throw new Error('give some words to search for, or --get <id>');
    const all = await search(words), list = process.argv.includes('--any') ? all : all.filter(m => /^CC0/i.test(m.licence));
    for (const m of list) console.log(m.publicID.padEnd(12) + ' ' + String(m.title).padEnd(34).slice(0, 34) + ' ' + String(m.creator.username).padEnd(22).slice(0, 22) + ' ' + m.licence + '   ' + m.previewUrl);
    console.log(list.length + ' of ' + all.length + ' models shown' + (list.length < all.length ? ' (the rest are not CC0: --any lists them)' : '') + '. Page: https://poly.pizza/m/<id>   Picture: the address at the end of each line');
    return;
  }
  const page = await fetch('https://poly.pizza/m/' + id, { headers: UA });
  if (!page.ok) throw new Error('Poly Pizza answered ' + page.status + ' for the page of ' + id);
  const html = await page.text();
  // the page carries the model's record: "model":{"Title":..,"ResourceID":..,"PublicID":..,"Creator":{"Username":..},..,"Licence":..}
  const at = html.indexOf('"PublicID":"' + id + '"'), rec = at < 0 ? '' : html.slice(Math.max(0, html.lastIndexOf('"model":{', at)), html.indexOf('"Animated"', at) + 1 || at + 3000);
  const pick = re => { const m = re.exec(rec); if (!m) return ''; try { return JSON.parse('"' + m[1] + '"'); } catch (e) { return m[1]; } };
  const title = pick(/"Title":"((?:[^"\\]|\\.)*)"/), maker = pick(/"Creator":\{"Username":"((?:[^"\\]|\\.)*)"/), licence = pick(/"Licence":"((?:[^"\\]|\\.)*)"/), res = pick(/"ResourceID":"([0-9a-f-]{36})"/);
  if (!title || !maker || !licence || !res) throw new Error('could not read the title, author, licence and file of ' + id + ' from its page (the page has changed): fetch it by hand and write the note');
  const file = 'https://static.poly.pizza/' + res + '.glb';
  if (!/^CC0|^CC-BY/i.test(licence)) throw new Error('the licence of ' + id + ' is "' + licence + '": not fetched (only CC0 and CC-BY models are used)');
  const r = await fetch(file, { headers: UA });
  if (!r.ok) throw new Error('the model file answered ' + r.status + ': ' + file);
  const buf = Buffer.from(await r.arrayBuffer());
  if (buf.slice(0, 4).toString() !== 'glTF') throw new Error('what came back is not a GLB file: ' + file);
  const name = safe(arg('as', title)), dir = path.join(LIB, 'polypizza', safe(maker), name + '-' + id);
  fs.mkdirSync(dir, { recursive: true });
  const out = path.join(dir, name + '.glb'); fs.writeFileSync(out, buf);
  fs.writeFileSync(path.join(dir, 'LICENCE-NOTE.txt'), [
    'Model:    ' + title, 'Author:   ' + maker, 'Licence:  ' + licence + (/^CC0/i.test(licence) ? ' (public domain: no credit required)' : ' (a credit is REQUIRED: add the model, its author and the licence to credits.html before a picture made from it goes live)'),
    'Source:   https://poly.pizza/m/' + id, 'File:     ' + file, 'Fetched:  ' + today() + ' by tools/bake/find.js', ''].join('\n'));
  console.log('saved ' + out.replace(/\\/g, '/') + ' (' + buf.length + ' bytes)  "' + title + '" by ' + maker + ', ' + licence);
})().catch(e => { console.error('find failed: ' + e.message); process.exit(1); });
