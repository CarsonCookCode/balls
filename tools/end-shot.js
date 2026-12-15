// A picture of the arena a moment after a fight has ended, for checking what a fighter leaves behind when it wins
// (a beam stuck on, roots left on the floor) or what stays of the one that lost.
//
//   node tools/end-shot.js --a treant --b blade --out C:/some/where/treant.png
//   --win a|b      which of the two must be the winner (default a); seeds are tried until one gives that result
//   --after 1.5    seconds after the knockout (default 1.5); --also 0.1,0.6 adds earlier moments to the report only
//   --sig 2        the winner's own upgrade, that many times (default 0); --ups frost,poison   other upgrades for --a
//   --seed 1       the first seed to try
// The moment is exact: the page is stopped there before the picture is taken.
// It prints what the page reports: the seed, the fight's length, and for both fighters the state the class keeps
// (f.s), so a leftover can also be seen as a number. The picture is the game page itself, played by its own code.
const cp = require('child_process'), path = require('path');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 && process.argv[i + 1] !== undefined ? process.argv[i + 1] : d; };
const a = arg('a', ''), b = arg('b', 'blade'), win = arg('win', 'a') === 'b' ? 1 : 0, after = +arg('after', 1.5), sig = +arg('sig', 0), seed = +arg('seed', 1), ups = arg('ups', '').split(',').filter(Boolean);
if (!a) { console.log('give --a <class key> (and --b, --win, --after, --out)'); process.exit(2); }
const expr = `(async()=>{
  const keyOf=s=>ROSTER.find(k=>k===s)||ROSTER.find(k=>FIGHTERS[k].name.toLowerCase()===String(s).toLowerCase());
  const ka=keyOf(${JSON.stringify(a)}),kb=keyOf(${JSON.stringify(b)});if(!ka||!kb)return {error:'no such class'};
  const mk=()=>{const A=makeBuild(ka,1,1),B=makeBuild(kb,1,1);for(let n=0;n<${sig};n++)if(canTake(A,'sig'))addUpgrade(A,'sig');for(const id of ${JSON.stringify(ups)})if(UPGRADES[id]&&canTake(A,id))addUpgrade(A,id);return [A,B]};
  const tick=()=>{onEvents(match.events);FX.update(1/60);FX.ambient(match,1/60)};
  let s=${seed},ok=false;
  for(;s<${seed}+60&&!ok;s++){const [A,B]=mk();begin(createMatch(A,B,s),0,'t',true);let n=0;while(!match.over&&n++<30000){match.step();tick()}ok=match.over&&!match.draw&&match.winner===${win};if(ok)break}
  if(!ok)return {error:'the wanted side never won in 60 seeds'};
  const brief=o=>{const out={};for(const k in o){const v=o[k];out[k]=typeof v==='number'?+v.toFixed(2):Array.isArray(v)?'['+v.length+']':v&&typeof v==='object'?'{'+Object.keys(v).length+'}':v}return out};
  const steps=Math.round(${after}*60);for(let k=0;k<steps;k++){coast(match);tick()}
  floats.length=0;bolts.length=0;coast=function(){};       // the page's own loop must not carry on while the picture is taken, and the tool's pile of numbers is not the game's
  draw();
  return {seed:s,fought:+match.t.toFixed(1),winner:match.f[match.winner].key,minions:match.minions.length,bullets:match.bullets.length,a:brief(match.f[0].s||{}),b:brief(match.f[1].s||{})};
})()`;
const r = cp.spawnSync(process.execPath, [path.join(__dirname, 'shot.js'), '--url', 'index.html', '--size', arg('size', '520x900'), '--wait', '1800', '--eval', expr, '--out', arg('out', 'end-shot.png')], { encoding: 'utf8' });
process.stdout.write(r.stdout || ''); process.stderr.write(r.stderr || ''); process.exitCode = r.status || 0;
