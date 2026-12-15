// A few facts about the rules that a change must not break. Usage: node tools/rules-test.js
// Added after Build 101 lost the line that makes the Shield upgrade block a hit, and nothing noticed.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const files = [...html.matchAll(/<script src="([^"?]+)[^"]*"><\/script>/g)].map(m => m[1]).filter(f => /^brawl-(sim|pack\d*|boons\d*)\.js$/.test(f));
const S = new Function(files.map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n;\n') + ';return {makeBuild,addUpgrade,createMatch,ROSTER}')();
const fail = why => { console.log('rules-test FAILED: ' + why); process.exit(1); };
const build = (key, ups) => { const b = S.makeBuild(key, -1, 1); for (const id of ups || []) S.addUpgrade(b, id); return b; };

// 1. The Shield upgrade: a hit on a raised shield does no damage and lowers it; the next hit lands; it comes back after 8 s.
{
  const m = S.createMatch(build('blade'), build('mace', ['shield']), 11), a = m.f[0], v = m.f[1], hp = v.hp;
  if (!(v.shield === 8 && v.shieldT <= 0)) fail('a fighter with Shield does not start with it raised');
  m.hurt(v, 10, a);
  if (v.hp !== hp || !(v.shieldT > 0) || !m.events.some(e => e.k === 'block')) fail('a raised Shield did not block a hit');
  m.hurt(v, 10, a);
  if (!(v.hp < hp)) fail('a hit on a lowered Shield did no damage');
  for (let k = 0; k < 8 * 60 + 5; k++) { m.step(); if (m.over) break; }
  if (!m.over && v.shieldT > 0) fail('the Shield did not come back after 8 seconds');
}
// 2. A Sapper's mine under a raised Shield breaks it. Left out: the fighters whose own defence may stop a mine first, by
//    design (Spartan's shield, and the Chef's pie and the Moth's dust, which make the Sapper's hits miss,
//    mines included: Build 101 changed that and the user asked for it back, "how it was before is fine i didn't realize
//    it was a mechanic"), and the Sapper and Mimic, which lay mines too. Build 113 added four more with a defence of
//    their own: the Elf dodges, the Adventurer and the Duelist parry, and nothing hurts the Witch while her rival is a toad.
//    Build 117: and the Phoenix, which falls to ashes by itself when nearly dead, and nothing hurts a heap of ashes (a mine
//    that goes off in the step it falls is not a blow on its Shield).
{
  let booms = 0;
  for (const key of S.ROSTER) {
    if (['spartan', 'chef', 'moth', 'miner', 'mimic', 'mech', 'bomb', 'grenadier', 'elf', 'hero', 'duelist', 'witch', 'phoenix'].includes(key)) continue;       // (Mech, Bomb and Grenadier make blasts of their own, which this cannot tell from a mine's)
    for (let k = 0; k < 4; k++) {
      const m = S.createMatch(build('miner'), build(key, ['shield']), k * 977 + 13), v = m.f[1]; let steps = 0;
      while (!m.over && steps++ < 30000) {
        const ready = v.shield > 0 && v.shieldT <= 0;
        m.step();
        if (ready && m.events.some(e => e.k === 'boom')) { booms++; if (!m.events.some(e => e.k === 'block' && e.i === 1)) fail('a mine went off under the ' + key + "'s raised Shield and did not break it"); }
        m.events.length = 0;
      }
    }
  }
  if (booms < 200) fail('too few mines met a raised Shield to tell (' + booms + ')');
  console.log('rules ok: the Shield blocks and returns; ' + booms + ' mines under a raised Shield all broke it');
}
