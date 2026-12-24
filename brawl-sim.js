//<sim>
// Pure simulation, no DOM. Two balls bounce around a square arena at constant speed; each class brings one mechanic of its own.
// To add a class: one row in FIGHTERS, one block in BEHAVE, and (on the page side) one block in LOOKS.
const AW=260,DT=1/60,R=24,SUDDEN=30,TIMEOUT=70,GP=13,PC=AW/GP;
// The stages of a fight (Build 121; the user: "at 15 seconds double damage starts. 30 seconds 1.5x speed starts. 45 seconds
// triple damage and 2x speed"). The times are the viewer's: from the second stage the whole fight runs faster (m.pace, which
// the page obeys by stepping the fight more often; the rules themselves only count steps), so on the fight's own clock the
// third stage comes at 30 + 15 x 1.5 s. m.hard multiplies every loss of health, once (see hurt). The old sudden death
// (m.sudden, a hidden 20% a second after 30 s x the rung's length) is gone: m.sudden is never reached.
// The third stage is "Chaos" (the user, 2026-12-24: "Call the third stage chaos. And every 10 seconds from there it
// should speed up +.5x and +.5x damage"): it begins at triple damage and 2x speed, and every CHAOS_EVERY seconds of the
// viewer's clock after that m.chaos goes up one, the pace by a half and the damage by a half (event {k:'chaos',n}).
// That took the place of the damage that rose a tenth a second past a minute; it is also what keeps a fight from stalling.
const STAGES=[15,30,52.5],CHAOS_EVERY=10;
// the viewer's seconds for a moment t of the fight's own clock (the stages run the fight faster than it counts)
function stageClock(t){
  if(t<=STAGES[1])return t;
  if(t<=STAGES[2])return STAGES[1]+(t-STAGES[1])/1.5;
  let v=STAGES[1]+(STAGES[2]-STAGES[1])/1.5,a=STAGES[2],p=2;
  while(t>a+CHAOS_EVERY*p){a+=CHAOS_EVERY*p;v+=CHAOS_EVERY;p+=.5}
  return v+(t-a)/p;
}
// ----- the same answers on every device -----
// A climb is checked by playing it again somewhere else (brawl-proof.js), so a fight has to come out identical in every
// browser. Plus, minus, times, divide and square root are exact everywhere; sine, cosine, arctangent, hypot and pow are
// not (each browser has its own), so everything in the simulation uses these instead. Never call Math.sin, Math.cos,
// Math.atan2, Math.hypot or Math.pow in a simulation file: `node tools/stamp.js --check` refuses them.
const D_HPI=1.5707963267948966,D_PI=3.141592653589793;
function dsc(x,c){                                    // sine (c=0) or cosine (c=1)
  if(!(x-x===0))return NaN;
  let k=Math.round(x/D_HPI);
  const r=(x-k*1.5707963267341256)-k*6.077100506506192e-11,z=r*r;       // what is left after whole quarter turns, |r| <= pi/4
  k=((k+c)%4+4)%4;
  if(k===0||k===2){const s=r*(1+z*(-1/6+z*(1/120+z*(-1/5040+z*(1/362880+z*(-1/39916800+z*(1/6227020800+z*(-1/1307674368000))))))));return k?-s:s}
  const q=1+z*(-1/2+z*(1/24+z*(-1/720+z*(1/40320+z*(-1/3628800+z*(1/479001600+z*(-1/87178291200+z*(1/20922789888000))))))));
  return k===1?q:-q;
}
const dsin=x=>dsc(x,0),dcos=x=>dsc(x,1);
function datan(x){
  const neg=x<0;if(neg)x=-x;
  const inv=x>1;if(inv)x=1/x;
  x=x/(1+Math.sqrt(1+x*x));x=x/(1+Math.sqrt(1+x*x));  // halve the angle twice, so the series below converges fast
  const z=x*x;
  let a=4*x*(1+z*(-1/3+z*(1/5+z*(-1/7+z*(1/9+z*(-1/11+z*(1/13+z*(-1/15+z*(1/17+z*(-1/19+z*(1/21)))))))))));
  if(inv)a=D_HPI-a;
  return neg?-a:a;
}
function datan2(y,x){
  if(x!==x||y!==y)return NaN;
  if(x>0)return datan(y/x);
  if(x<0)return y>=0?datan(y/x)+D_PI:datan(y/x)-D_PI;
  return y>0?D_HPI:y<0?-D_HPI:0;
}
function dhyp(x,y,z){let s=x*x;if(y!==undefined)s+=y*y;if(z!==undefined)s+=z*z;return Math.sqrt(s)}
function dpow(a,n){let r=1;for(let i=0;i<n;i++)r*=a;return r}        // whole, non-negative powers only
// The pace of a fight. HP_SCALE multiplies every fighter's health (a class's `hp` of 100 is 140 in the arena), so fights
// last long enough for each fighter's trick to show more than once.
const HP_SCALE=1.4;
// LONGER FIGHTS THE HIGHER YOU CLIMB (Build 100).
// Build 99 tried doubling everyone's health so a fight lasted twice as long. The user, the same day: "How about instead,
// we make it so after about 10-15 levels fights tend to reach this new average time that we have. Like maybe there are
// health or other upgrades that are stronger and appear at those levels." Measured first: in a climb, fights were
// getting SHORTER with every rung (13 s on the first rungs, 9 s on rung 20, a quarter of those over in under five
// seconds), because upgrades add damage faster than health. An upgrade could not mend that (it is a choice, and only
// one side has it), so it is automatic: on rung n BOTH fighters have 1 + LV_GROW x (n-1) times their health (rung 1
// as before, rung 11 double, and it never stops). A build carries the rung it is fought on as `lv` (rival() and
// Climb.friend set it on the rival; the daily duel sets it on both); a match takes the higher of the two as m.len.
// With it go the two clocks (m.sudden, m.timeout), so they come at the same point of a fight, and the nine upgrades
// that are counted per fight, by the clock, or as a share of health per second or per event (Ambush here; Barrier,
// Blitz, Brace, Blood pact, Decay, Mending, Giant slayer and Slow burn in brawl-boons.js): each is scaled by m.len so
// it does over a long fight what it does over a short one. Their words show the numbers for the rung (upText's lv).
// Length alone moves the fighters a long way (with one dial for every rung, the Battery won 68% of rung-1 fights and
// 10% of rung-20 ones, the Emperor 30% and 78%), so each class has three numbers, all set by the lab: `dmg`, its
// damage dial for rung-1 fights; `long`, what share of that it gains (or gives up, when negative) by rung 11, where
// fights are twice as long; and `long3`, the same by rung 21, three times as long. Between those rungs it moves evenly
// from one to the next; past rung 21 it stays (a straight line from the first two overshoots badly by rung 20).
const LV_GROW=.1;
const lenOf=lv=>1+LV_GROW*((lv>1?lv:1)-1);
const longOf=(D,L)=>{const g=D.long||0,g3=D.long3===undefined?g:D.long3;return Math.max(.2,L<=2?1+g*(L-1):L<3?1+g+(g3-g)*(L-2):1+g3)};
const lvNum=v=>+v.toFixed(1);                            // a number for an upgrade's words: one decimal at most
// How a fight moves. Build 87 added a burst of speed from a hit on top of the steady cruise, with the cruise turned at
// once as before; the user: "All their movement should be like physics, it feels like the balls getting hit movement
// doesn't mesh with the current movement". So since Build 88 a fighter has ONE velocity and everything that happens to
// it is an impulse on that velocity, as with a real ball:
//   - a weapon hit pushes its victim along the swing and away, and pushes the attacker back (less);
//   - two bodies collide as two masses do: the heavier one is turned less, and they part a little faster than they met;
//   - clashing weapons push both fighters apart; anything that calls m.knock pushes its victim away;
//   - after a push the fighter travels in a straight line the way the push sent it, and its speed eases back to its own
//     cruising speed (it has a motor: left alone it always returns to that speed, so it speeds up again after being
//     slowed and slows down after being flung).
// A body's mass is its radius over 22 (a Medium is 1). KICK is the speed an ordinary hit gives a Medium fighter.
// How it is kept: the velocity is the sum of the cruise (vx, vy: always at the fighter's own speed, which is what every
// class's mechanic reads and steers) and the kick (kx, ky: whatever is over or under that speed). push() adds an
// impulse to the sum and splits it again so the cruise points the way the fighter is really going; each step the kick
// keeps KICK_KEEP of itself. Never add to vx, vy to throw a fighter: call m.push, m.shove or m.knock.
const KNIGHT_REACH=54;
const KICK=235,KICK_KEEP=.93,KICK_MAX=430;
// A weapon is this thick each side of its line (its picture is about that wide), and it is SOLID: it stops on the
// rival's surface. The user: "sometimes a sword or weapon does like through the player or just too far into the player
// before it registers a hit I want it to always stop right when it hits so it's maintains the realism". See strike().
const WEAPON_HALF=2.5;
// Some weapons have a thick end. "head" on an arm is that end's half-thickness, and "hs" says where it is, as shares of
// the arm's length: [along, across, along, across], the two ends of the line down its middle (along from the ball's
// rim, across to the side). With no hs it is a ball centred on the tip, which is right for a ball on a string or a
// juggled ball. Until Build 90 every head was that ball, from when the Ogre swung a ball on a chain; but its picture is
// a club about 4 each side, and it struck anything within 9 of its tip, in the air beside and beyond the wood. The
// user: "The ogres mace hitbox feels off." The Blacksmith's hammer and the Crab's pincers were wrong the same way.
// Each hs below was measured from the weapon's picture (art/weapons). What hits must be what is drawn: if a picture
// changes, change its shape too; and anything that makes a weapon bigger must lengthen the arm (the picture is drawn
// to the arm's length), never only the head.
//   Ogre's club       thick over its outer two fifths, ending at the tip      head 4.5  hs [.62,0,.868,0]
//   Blacksmith's hammer  a block across the end of the handle, 27 wide        head 3.8  hs [.873,-.327,.873,.327]
//   Crab's pincer     a broad claw the whole length of the arm                head 5.2  hs [.33,-.04,.66,-.04] (it sits a little to one side)
// Build 93 measured every other arm's picture against its thin line (2.5 each side). Three were far wider and struck
// only along their middle, so a rival passed through most of the blade untouched:
//   Berserker's axe   a double head across the end of the haft, 30 wide       head:5.8,hs:[.8,-.31,.8,.31]
//   Necromancer's scythe  the blade across the end of the shaft, 37 long, more of it to one side   head:2.6,hs:[.96,-.47,.96,.61]
//   Crystal's shard   a cluster 25 wide near the ball, 13 wide to its tip     head:8.5,hs:[.3,.02,.78,.05] (pack 7)
// (The scythe's shaft is drawn leaning up to 11 off the arm's line; its picture should be straightened, not its rules.)
// The rest are within about 1 of their line, but for the Knight's cross-guard and the Pirate's hilt, which are not blades.
// dmg is the class's one damage dial: everything the class does scales from it, so the balance test can tune a single number.
const FIGHTERS={
  blade:  {name:'Knight',     color:'#ff6a4d',hp:100,speed:170,spin:5.0,dmg:26.59,long:0.026,long3:0.02,  cd:.35,arms:[{a:0,l:36}],desc:'A long sword that never stops spinning.',sig:['Greatsword','A slightly longer sword that hits much harder']},
  mace:   {name:'Ogre',       color:'#ffb23e',hp:100,speed:150,spin:3.2,dmg:39.16,long:0.077,long3:0.063,  cd:.6, arms:[{a:0,l:34,head:4.5,hs:[.62,0,.868,0]}],desc:'Slow and heavy. One hit really hurts.',sig:['Great club','A bigger, heavier club']},
  spikes: {name:'Urchin',     color:'#7ddc5a',hp:100,speed:215,spin:0,  dmg:17.92,long:0.026,long3:0.086,  cd:.3, arms:[],desc:'No weapon. Its whole body hurts to touch.',sig:['Longer spines','Its touch hurts 30% more']},
  blaster:{name:'Gunner',     color:'#38c6ff',hp:100,speed:160,spin:0,  dmg:11.13,long:0.034,long3:0.024, cd:1,  arms:[],desc:'Fires a shot at its rival, again and again.',sig:['Rapid fire','Shoots 30% faster']},
  leech:  {name:'Vampire',    color:'#c77dff',hp:100,speed:180,spin:6.5,dmg:30.59,long:-0.079,long3:-0.113,  cd:.3, arms:[{a:0,l:20}],heal:.7,desc:'Short fangs. Heals with every bite.',sig:['Deep bite','Heals more with every bite']},
  miner:  {name:'Sapper',     color:'#ffd447',hp:100,speed:175,spin:0,  dmg:19.03,long:-0.124,long3:-0.124,cd:2,  arms:[],desc:'Leaves mines behind for rivals to hit.',sig:['Minefield','More mines, bigger blasts']},
  twin:   {name:'Ninja',      color:'#ff6ac1',hp:100,speed:170,spin:6.0,dmg:15.73,long:0.016,long3:0.03,cd:.22,arms:[{a:0,l:24},{a:Math.PI,l:24}],desc:'Two short blades, twice the spin.',sig:['Another blade','One more blade in the whirl']},
  fury:   {name:'Berserker',  color:'#2fd6b5',hp:100,speed:170,spin:4.5,dmg:17.69,long:0.03,long3:-0.009,  cd:.35,arms:[{a:0,l:30,head:5.8,hs:[.8,-.31,.8,.31]}],rage:17,desc:'Hits harder the closer it is to losing.',sig:['Blood rage','Its rage builds 40% higher']},
  comet:  {name:'Comet',      color:'#ff9d2e',hp:100,speed:215,spin:0,  dmg:6.46,long:0.017,long3:0.012,   cd:.3, arms:[],desc:'Leaves a burning trail that hurts to cross.',sig:['Long tail','The trail burns for longer']},
  bramble:{name:'Bramble',    color:'#4fbf5b',hp:100,speed:185,spin:0,  dmg:10.08,long:-0.111,long3:-0.151,  cd:.7, arms:[],desc:'Every wall it touches grows thorns.',sig:['Overgrowth','More thorns, and longer ones']},
  bees:   {name:'Beekeeper',  color:'#f2c230',hp:100,speed:160,spin:0,  dmg:7.14,long:-0.009,long3:-0.024,   cd:1.0,arms:[],desc:'Releases bees that chase the rival.',sig:['Angry swarm','Faster bees that each sting once more']},
  ghost:  {name:'Ghost',      color:'#cfd6ff',hp:100,speed:165,spin:0,  dmg:35.81,long:0.039,long3:0.076,  cd:.5, arms:[],desc:'Fades out of reach, then strikes as it returns.',sig:['Haunting','Fades out more often']},
  snow:   {name:'Snowball',   color:'#dff3ff',hp:100,speed:190,spin:0,  dmg:11.24,long:-0.088,long3:-0.145,   cd:.5, arms:[],desc:'Grows with every bounce: bigger, slower, harder hitting.',sig:['Avalanche','Grows faster']},
  tesla:  {name:'Tesla',      color:'#7fe7ff',hp:100,speed:165,spin:0,  dmg:5.95,long:0.054,long3:0.09,   cd:.45,arms:[],desc:'Arcs lightning to the rival whenever they get close.',sig:['High voltage','Lightning reaches further']},
  magnet: {name:'Magnet',     color:'#e2526f',hp:100,speed:160,spin:0,  dmg:25.23,long:-0.025,long3:0.006,  cd:1.4,arms:[],desc:'Drags the rival in, then blasts them away.',sig:['Stronger field','A bigger, harder blast, more often']},
  mirror: {name:'Duplicator', color:'#a9b8d9',hp:100,speed:175,spin:0,  dmg:11.43,long:-0.205,long3:-0.282,   cd:.5, arms:[],desc:'Every few seconds it prints a double of itself, sharing out its health. A double that lasts brings its share back.',sig:['Multiply','One more double, sooner; doubles are tougher and hit harder']},
  spider: {name:'Spider',     color:'#8a6bd1',hp:100,speed:195,spin:0,  dmg:8.72,long:0.005,long3:-0.021,   cd:.5, arms:[],desc:'Strings webs between walls that slow whoever crosses.',sig:['More silk','More webs at once']},
  necro:  {name:'Necromancer',color:'#6fd3a0',hp:100,speed:160,spin:4.6,dmg:9.55,long:-0.129,long3:-0.175,  cd:.45,arms:[{a:0,l:30,head:2.6,hs:[.96,-.47,.96,.61]}],desc:'Every wound it deals raises a minion.',sig:['Horde','More minions, tougher and quicker']},
  painter:{name:'Painter',    color:'#ff7fd0',hp:100,speed:200,spin:0,  dmg:2.55,long:-0.195,long3:-0.259, cd:.25,arms:[],desc:'Paints the floor. Its paint heals it and hurts the rival.',sig:['Wide brush','Paints a wider stripe']},
  clock:  {name:'Clockmaker', color:'#d9b36c',hp:100,speed:160,spin:4.2,dmg:20.63,long:-0.007,long3:0.044,  cd:.4, arms:[{a:0,l:34},{a:Math.PI,l:20,d:.6,rate:.4}],desc:'Freezes the rival for a moment every few seconds.',sig:['Slow time','Longer freezes, more often']},
};
const ROSTER=Object.keys(FIGHTERS);
// The second tap when making a fighter. Until Build 71 it was Tough, Strong or Quick: a plain 35% on one number. The user:
// "we should probably change the beginning upgrades to something better and different", and, asked which upgrades, the
// second tap. Since Build 72 it is a first upgrade: the class's own signature, or one of two others that show in a fight
// from the first second. Which two depends on the class's place in the roster, so every class offers a different trio.
// A build still stores the tap as str (0, 1 or 2; -1 = none), so saved fighters, ladder entries and proofs keep their
// shape; only what the number means has changed. The first upgrade is kept in b.start, apart from b.ups (the upgrades
// picked on the climb, which the proof of a climb counts): use allUps(b) wherever a fighter's upgrades are shown.
const STARTERS=['blade','poison','frost','sidearm','shield','vampire','thorns','hornet','lunge','nova','barrier','crit','static','shoulder','ambush','regen'];
// Build 113 took three classes out of the roster (Boomerang, Roomba, Bumper) and Build 114 eleven more (Turtle, Duck,
// Octopus, Penguin, Dice, Firefly, Sandstorm, Balloon, Yo-yo, Bowler, Candle), and Build 118 three (Frog, Moth, Mushroom:
// the user, 2026-12-15, "Remove moth, mushroom, frog, from the game"), and Build 131 fourteen (Snail, Netrunner, Drone Pilot,
// Battery, Void, Gravity, Storm Cloud, Glacier, Quake, Crystal, Chef, Mime, Hydra, Blue Guy: the fourteen the user marked
// lowest when rating every fighter, "Remove all 14 from bottom group"). Their places are still counted here, so
// every other class keeps the first upgrades it had.
const GONE=[21,27,30,32,35,36,37,38,49,50,55,57,58,59,61,64,65,66,69,70,71,72,73,76,77,78,79,81,82,93,119];
function starts(key){
  let i=Math.max(0,ROSTER.indexOf(key));for(const q of GONE)if(i>=q)i++;
  const n=STARTERS.length,a=STARTERS[i%n];
  let j=(i*5+7)%n;if(STARTERS[j]===a)j=(j+1)%n;
  return ['sig',a,STARTERS[j]];
}
// Sizes. Only a fighter built round growing (the Snowball) or one made Big gets large: no upgrade makes a
// body bigger. The user, having seen any fighter reach 31% of the arena through Bulk up and Colossus: "these guys are
// too big idk if normal guys should be able to get that big, maybe getting bigger is only reserved for certain guys",
// then: "No growth from upgrades. Shrink from upgrades is slightly less too. Also base medium size should be slightly
// smaller as well." So Medium is 22 (it was 24), Shrink takes a tenth off (it took 16%), and the old Bulk up and
// Colossus are now Hardy and Stalwart: their health, paid for in speed, with no change of size. Do not add an upgrade
// that grows a fighter.
const SIZES=[
  {label:'Small', text:'Hard to hit, a little less health',r:18,hp:.9},
  {label:'Medium',text:'No tricks, no weak spots',r:22,hp:1},
  {label:'Big',   text:'Extra health, easy to hit',r:31,hp:1.12},
];
// Upgrades picked during a climb. Every pick is counted in build.p.
// Permanent percentages of the same kind ADD: a build keeps ah, ad and as (health, damage and speed bonuses, as
// fractions) and two +25% make +50%, not +56%. This is what keeps a long climb from snowballing: the ladder grows
// steadily, so the player must too. Bonuses to one hit (first hit, critical, a `deal` hook) add to each other and then
// MULTIPLY the hit, so a critical is double damage whatever else the build has. (Letting everything multiply was tried
// in the lab: one build reached rung 60.)
// An upgrade can have:
//   apply(b)   changes the build's numbers when it is picked
//   only(b)    false when this build cannot take it
//   hooks      functions the match calls for a fighter that has it; n is how many times it was picked:
//     init(f,n,m)                  once, after the class's own init; may change the fighter's numbers
//     tick(f,e,m,n,rage)           every step while not frozen; e is the rival
//     guard(f,src,dmg,m,n)         multiplier for a direct hit it is about to take, before its shield (0 = no hit at all)
//     deal(f,v,dmg,m,n)            returns the damage of a direct hit it is about to land
//     take(f,src,dmg,m,n)          returns the damage of a direct hit it is about to take
//     hit(f,v,dmg,m,n)             after it lands a direct hit
//     hurt(f,src,dmg,m,n)          after it takes a direct hit
//     bounce(f,m,n,x,y,nx,ny)      when it hits a wall
//     bump(f,e,m,n)                when the two bodies touch
//     lethal(f,e,m,n)              when its health has reached zero, before Second life; may raise f.hp to survive
//     minion(f,q,m,n)              when it spawns a minion q; shot(f,q,m,n) when it fires a bullet q
//   An upgrade that triggers pushes {k:'proc',id,i:f.i} (optionally x,y,n) so the page can show it; see proc() in brawl-fx.js.
//   f.u is a scratch object for upgrade state. Upgrades in other files add to UPGRADES and PREFIX and push their ids to UP_IDS.
// `sig` is the class's own upgrade: its name and text come from the class.
const UPGRADES={
  sig:      {name:'Signature',  text:'',max:3},
  tougher:  {name:'Tougher',    text:'+25% health',max:9,apply:b=>{b.ah+=.25}},
  sharper:  {name:'Sharper',    text:'+25% damage',max:9,apply:b=>{b.ad+=.25}},
  faster:   {name:'Faster',     text:'+20% speed: move, spin and strike faster',max:4,apply:b=>{b.as+=.2}},
  bulk:     {name:'Hardy',      text:'+35% health, 10% slower',max:2,apply:b=>{b.ah+=.35;b.as-=.1}},
  shrink:   {name:'Shrink',     text:'Smaller body, harder to hit, +10% speed',max:2,apply:b=>{b.r=Math.max(14,b.r*.9);b.as+=.1}},
  blade:    {name:'Extra blade',text:'One more spinning blade',max:3},
  reach:    {name:'Long reach', text:'Blades and chains 30% longer',max:2,needsArm:true},
  sidearm:  {name:'Sidearm',    text:'Fires a shot every 2 seconds',max:3},
  vampire:  {name:'Vampire',    text:'Heal for 20% of the damage you deal',max:3},
  regen:    {name:'Regrowth',   text:'Heal 3 health every second',max:3},
  armor:    {name:'Armour',     text:'Take 15% less damage',max:4},
  thorns:   {name:'Thorns',     text:'Attackers take 20% of their damage back',max:3},
  poison:   {name:'Poison',     text:'Hits poison for 4 damage a second',max:3},
  frost:    {name:'Frost',      text:'Hits slow the rival for 2 seconds',max:1},
  crit:     {name:'Critical',   text:'20% chance of +100% damage',max:3},
  ambush:   {name:'Ambush',     text:'Your first hit deals +200% damage',max:1,at:L=>'Your first hit deals +'+Math.round(200*L)+'% damage'},
  laststand:{name:'Last stand', text:'+50% damage below 40% health',max:2},
  shield:   {name:'Shield',     text:'Blocks one hit every 8 seconds',max:2},
  revive:   {name:'Second life',text:'Come back once with 15% health',max:1},
};
const UP_IDS=Object.keys(UPGRADES);
const upName=(b,id)=>id==='sig'?FIGHTERS[b.key].sig[0]:UPGRADES[id].name;
// lv: the rung the words are for (an upgrade with `at` has numbers that follow the rung: see LV_GROW)
const upText=(b,id,lv)=>id==='sig'?FIGHTERS[b.key].sig[1]:UPGRADES[id].at?UPGRADES[id].at(lenOf(lv)):UPGRADES[id].text;
// The upgrade a fighter has stacked most gives it the first half of its type: a Knight with Frost is a Frost Knight.
const PREFIX={sig:'Master',tougher:'Stout',sharper:'Savage',faster:'Swift',bulk:'Hardy',shrink:'Tiny',blade:'Whirling',reach:'Long-arm',sidearm:'Armed',vampire:'Blood',
  regen:'Undying',armor:'Iron',thorns:'Thorned',poison:'Plague',frost:'Frost',crit:'Lucky',ambush:'Shadow',laststand:'Defiant',shield:'Shielded',revive:'Twice-born'};
function typeOf(b){
  let top=null,n=0;const c={};
  for(const id of b.ups){c[id]=(c[id]||0)+1;if(c[id]>n){n=c[id];top=id}}
  const pre=top?PREFIX[top]:b.start?PREFIX[b.start]||'':'';
  return (pre?pre+' ':'')+FIGHTERS[b.key].name;
}
// How the ladder gets harder (the user's design, Build 55). A rival is another player's fighter exactly as its owner had
// it on that rung whenever one got that far (Climb.friend in brawl-proof.js), and a house fighter otherwise. Both are
// weakened on the first rungs: easeScale multiplies health and damage, from RIVAL_START on rung 1 up to full strength
// on rung EASE_RUNGS. A house fighter has as many upgrades as a player would have there (RIVAL_UPS for each rung below),
// but random ones, and the players' fighters found high up are the ones good enough to get there. So the house is made
// up to the same weight: above rung HOUSE_FROM its health and damage gain HOUSE_ACC times the square of the rungs above
// it (1.09x on rung 12, 1.35x on rung 17, 1.6x on rung 20). The square matters where only the house is left to stop a
// build that has outrun every player.
// Measured over simulated days (2026-11-27, Build 56: a player's fighter is met once in a climb, those that went out
// soonest first): players beat a player's fighter about 70% of the time on rungs 5-9, 55% on 10-14 and 47% on 15-19;
// these numbers make the house the same.
// Build 117: a house fighter carries half as many upgrades as a player would have on its rung (RIVAL_UPS; the user:
// "reduce the amount of upgrades the AI have like maybe half like before. Cause like it's weird that they have so many
// different things like poison, bees, slow etc"), and each upgrade it goes without is made up in plain health and
// damage (RIVAL_MAKEUP for each), set so that a climb is as hard on every rung as it was (tools/balance.js climb).
const RIVAL_START=.6,EASE_RUNGS=10,HOUSE_FROM=7,HOUSE_ACC=.0035,RIVAL_UPS=.5,RIVAL_MAKEUP=.09;
const easeScale=rung=>rung>=EASE_RUNGS?1:RIVAL_START+(1-RIVAL_START)*(rung-1)/(EASE_RUNGS-1);
const rivalScale=rung=>easeScale(rung)*(rung>HOUSE_FROM?1+HOUSE_ACC*(rung-HOUSE_FROM)*(rung-HOUSE_FROM):1);
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

// A build is everything a match needs to know about one fighter.
function makeBuild(key,str,size,name,color){
  const z=SIZES[size>=0?size:1],b={key,str:str>=0?str:-1,size:size>=0?size:1,hp:z.hp,dmg:1,spd:1,ah:0,ad:0,as:0,r:z.r,p:{},ups:[],name:name||FIGHTERS[key].name,color:color||FIGHTERS[key].color};
  if(str>=0){                                         // its first upgrade: see STARTERS
    const id=starts(key)[str],U=UPGRADES[id];
    if(U){if(U.apply)U.apply(b);b.p[id]=(b.p[id]||0)+1;b.start=id}
  }
  return b;
}
// what a build's numbers come to: its base (class, strength, size, the ladder's scaling) times one plus its added bonuses
const effHp=b=>FIGHTERS[b.key].hp*HP_SCALE*b.hp*Math.max(.3,1+(b.ah||0));
const effDmg=b=>b.dmg*Math.max(.2,1+(b.ad||0));
const effSpd=b=>b.spd*Math.max(.4,1+(b.as||0));
function canTake(b,id){
  const U=UPGRADES[id];let n=b.start===id?1:0;        // the first upgrade counts towards an upgrade's limit
  for(const x of b.ups)if(x===id)n++;
  if(n>=U.max)return false;
  if(U.needsArm&&!(FIGHTERS[b.key].arms.length||b.p.blade))return false;
  // a Knight whose sword is at (or within a sixth of) its greatest length is not offered more reach it could not use,
  // unless it carries extra blades, which Long reach still lengthens (see KNIGHT_REACH)
  if(id==='reach'&&b.key==='blade'&&!b.p.blade&&36*(1+.3*(b.p.reach||0))*(1+.12*(b.p.sig||0))>=KNIGHT_REACH-6)return false;
  if(U.only&&!U.only(b))return false;
  return true;
}
function addUpgrade(b,id){const U=UPGRADES[id];if(U.apply)U.apply(b);b.p[id]=(b.p[id]||0)+1;b.ups.push(id)}
// every upgrade a fighter has, its first one included, for showing (b.ups alone is what was picked on the climb)
const allUps=b=>b.start?[b.start].concat(b.ups):b.ups;
function offers(b,rnd,n){
  const pool=UP_IDS.filter(id=>canTake(b,id)),out=[];
  // The class's own upgrade is the one players want most, and among sixty it would rarely come up, so it gets a seat
  // in about a third of the offers a player sees (and now and then in a house rival's build).
  if(pool.includes('sig')&&rnd()<(n>1?.32:.1)){out.push('sig');pool.splice(pool.indexOf('sig'),1)}
  while(out.length<n&&pool.length)out.push(pool.splice((rnd()*pool.length)|0,1)[0]);
  return out;
}
// The house's rival on a rung: half as many upgrades as a player would have there, picked at random.
function rival(rung,rnd){
  const key=ROSTER[(rnd()*ROSTER.length)|0],b=makeBuild(key,rung>1?(rnd()*3)|0:-1,1);
  const n=Math.floor((rung-1)*RIVAL_UPS);
  for(let k=0;k<n;k++){const o=offers(b,rnd,1);if(o.length)addUpgrade(b,o[0])}
  let s=rivalScale(rung);for(let k=rung-1-n;k>0;k--)s*=1+RIVAL_MAKEUP;      // (a loop, not Math.pow: powers can differ between devices)
  b.hp*=s;b.dmg*=s;b.lv=rung;
  return b;
}

function distPS(px,py,x1,y1,x2,y2){
  const dx=x2-x1,dy=y2-y1,l2=dx*dx+dy*dy||1e-9;
  let t=((px-x1)*dx+(py-y1)*dy)/l2;t=t<0?0:t>1?1:t;
  const qx=x1+dx*t-px,qy=y1+dy*t-py;
  return Math.sqrt(qx*qx+qy*qy);
}
function segX(p,q){
  const o=(ax,ay,bx,by,cx,cy)=>(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);
  const d1=o(q[0],q[1],q[2],q[3],p[0],p[1]),d2=o(q[0],q[1],q[2],q[3],p[2],p[3]),d3=o(p[0],p[1],p[2],p[3],q[0],q[1]),d4=o(p[0],p[1],p[2],p[3],q[2],q[3]);
  return ((d1>0)!==(d2>0))&&((d3>0)!==(d4>0));
}
const TIP=[1,0,1,0];
// each arm as [x1,y1,x2,y2,head,damage,isExtraBlade,hx1,hy1,hx2,hy2]: head is the half-width of its thick end (0 for
// most) and hx1..hy2 the line down the middle of that end
function segs(f){
  const out=[];
  if(f.gone)return out;
  for(const a of f.arms){
    const an=f.ang*a.rate+a.a,c=dcos(an),s=dsin(an);
    const H=a.hs||TIP,l=a.l,u1=f.r+l*H[0],w1=l*H[1],u2=f.r+l*H[2],w2=l*H[3];
    out.push([f.x+c*f.r,f.y+s*f.r,f.x+c*(f.r+l),f.y+s*(f.r+l),a.head,a.dmg,a.extra,f.x+c*u1-s*w1,f.y+s*u1+c*w1,f.x+c*u2-s*w2,f.y+s*u2+c*w2]);
  }
  return out;
}
const gap=(a,b)=>dhyp(a.x-b.x,a.y-b.y);
const mine=(f,m,kind)=>{let n=0;for(const q of m.minions)if(q.own===f.i&&q.kind===kind)n++;return n};

// What each class does beyond bouncing and (for some) swinging arms. All hooks are optional:
//   init(f,m)                 once, before the match
//   tick(f,e,m,rage)          every step while not frozen; e is the rival
//   bounce(f,m,x,y,nx,ny)     when it hits a wall at (x,y); (nx,ny) points back into the arena
//   touch(f,e)                damage dealt on body contact (0 for none)
//   fast(f)                   speed multiplier for this step
//   guard(f,src,dmg,m)        multiplier for a direct hit it is about to take (1 = full, 0 = no hit at all)
//   hurt(f,src,dmg,m)         after it takes a direct hit
//   dealt(f,v,dmg,m)          after it lands a direct hit
const BEHAVE={
  spikes:{touch:f=>FIGHTERS.spikes.dmg*(1+.3*f.sig)},
  blaster:{tick(f,e,m){
    f.timer-=DT;
    if(f.timer<=0){f.timer=FIGHTERS.blaster.cd/f.spdMul/(1+.3*f.sig);m.shoot(f,FIGHTERS.blaster.dmg)}
  }},
  miner:{
    init(f){f.s.mines=[]},
    tick(f,e,m,rage){
      const D=FIGHTERS.miner,M=f.s.mines;
      f.timer-=DT;
      if(f.timer<=0){f.timer=D.cd/f.spdMul;if(M.length<5+2*f.sig){M.push({x:f.x,y:f.y,age:0});m.events.push({k:'mine',x:f.x,y:f.y,i:f.i})}}
      for(let i=M.length-1;i>=0;i--){
        const q=M[i];q.age+=DT;
        if(q.age>.5&&!e.gone&&dhyp(q.x-e.x,q.y-e.y)<e.r+7){
          m.events.push({k:'boom',x:q.x,y:q.y});
          m.hurt(e,D.dmg*(1+.25*f.sig)*f.dmgMul*rage,f);m.knock(e,q);M.splice(i,1);
        }
      }
    }},
  comet:{
    init(f){f.s.trail=[];f.s.acc=0},
    tick(f,e,m,rage){
      const D=FIGHTERS.comet,T=f.s.trail,life=2.2+.9*f.sig;
      f.s.acc+=DT;
      if(f.s.acc>=.05){f.s.acc=0;T.push({x:f.x,y:f.y,t:m.t})}
      while(T.length&&m.t-T[0].t>life)T.shift();
      f.s.life=life;
      if(f.cd<=0&&!e.gone)for(const p of T)if(m.t-p.t>.25&&dhyp(e.x-p.x,e.y-p.y)<e.r+3){f.cd=D.cd;m.events.push({k:'fx',n:'fire',x:p.x,y:p.y,num:6,col:f.col,i:f.i});m.hurt(e,D.dmg*f.dmgMul*rage,f);break}
    }},
  bramble:{
    init(f){f.s.thorns=[]},
    bounce(f,m,x,y,nx,ny){
      const T=f.s.thorns,len=26+5*f.sig;
      T.push({x,y,tx:x+nx*len,ty:y+ny*len,cd:0,born:m.t});
      m.events.push({k:'fx',n:'leaves',x:x+nx*8,y:y+ny*8,num:5,dir:datan2(ny,nx),spread:2,i:f.i});
      if(T.length>10+4*f.sig)T.shift();
    },
    tick(f,e,m,rage){
      const D=FIGHTERS.bramble;
      for(const t of f.s.thorns){
        if(t.cd>0){t.cd-=DT;continue}
        if(!e.gone&&distPS(e.x,e.y,t.x,t.y,t.tx,t.ty)<e.r){t.cd=D.cd;m.events.push({k:'fx',n:'leaves',x:t.tx,y:t.ty,num:4,i:f.i});m.hurt(e,D.dmg*f.dmgMul*rage,f)}
      }
    }},
  bees:{
    init(f){f.s.t=.8},
    tick(f,e,m){
      const D=FIGHTERS.bees;
      f.s.t-=DT;
      if(f.s.t<=0){
        f.s.t=D.cd/f.spdMul;
        if(mine(f,m,'bee')<5+2*f.sig)m.spawn(f,f.x,f.y,{kind:'bee',r:5,hp:1+f.sig,dmg:D.dmg,sp:200+15*f.sig,home:700,life:8,wear:1});
      }
    }},
  // Build 117: it is not turned at the rival when it comes back (the user: "it's weird when they start drifting or moving
  // towards the rival autonomously"). It fades, keeps going the way it was going, and returns with its burst of speed
  // on that same heading: at the moment the rival is in its path, or after waiting about a second for that (it is away
  // for 0.8 to 1.9 seconds; it was always 1.3).
  ghost:{
    init(f){f.s.t=2.2;f.s.dash=0;f.s.out=0},
    fold(v,r){const w=AW-2*r;let u=(v-r)%(2*w);if(u<0)u+=2*w;return r+(u>w?2*w-u:u)},      // where a ball that set off for v ends up, off the walls
    // would it, carrying on at 2.3 times its speed, run into e (taken to keep its present velocity)? It only answers the question.
    lane(f,e){
      const sp=dhyp(f.vx,f.vy)||1,ux=f.vx/sp,uy=f.vy/sp,rr=f.r+e.r;
      let dx=e.x-f.x,dy=e.y-f.y;
      const now=dx*ux+dy*uy;
      if(now<rr||Math.abs(dx*uy-dy*ux)>now*.8+rr)return false;      // in front of it now, and not on top of it
      const t=(now-rr)/(f.speed*2.3);
      dx=BEHAVE.ghost.fold(e.x+(e.vx+e.kx)*t,e.r)-f.x;dy=BEHAVE.ghost.fold(e.y+(e.vy+e.ky)*t,e.r)-f.y;
      const along=dx*ux+dy*uy;
      return along>0&&along<f.speed*2.3*.5&&Math.abs(dx*uy-dy*ux)<rr*.8;
    },
    tick(f,e,m){
      const S=f.s;
      S.t-=DT;
      if(S.dash>0)S.dash-=DT;
      if(!f.gone&&S.t<=0){f.gone=true;S.t=.8;S.out=0;m.events.push({k:'fade',x:f.x,y:f.y,i:f.i})}
      else if(f.gone&&S.t<=0){
        S.out+=DT;
        if(S.out>1.1||(!e.gone&&BEHAVE.ghost.lane(f,e))){
          f.gone=false;S.t=Math.max(1.2,2.6-.5*f.sig);S.dash=.55;
          m.events.push({k:'appear',x:f.x,y:f.y,i:f.i});
        }
      }
    },
    fast:f=>f.s.dash>0?1+1.3*Math.min(1,f.s.dash/.12):1,      // the burst eases off over its last tenth of a second
    touch:f=>f.s.dash>0?FIGHTERS.ghost.dmg:0},
  // Nothing caps its size. Two things keep that playable: being held against a wall counts as a few bounces a second,
  // not one a step, and it stops growing once it fills the arena (a rival still has to fit beside it).
  snow:{
    init(f){f.s.grow=0;f.s.last=-9},
    bounce(f,m,x,y){
      if(m.t-f.s.last<.15||f.r>=AW*.32)return;
      f.s.last=m.t;
      m.events.push({k:'fx',n:'flakes',x:x,y:y,num:6,jit:14,i:f.i});
      const g=f.s.grow+.9*(1+.5*f.sig);
      f.r+=g-f.s.grow;f.s.grow=g;f.speed=f.base/(1+.014*g);
    },
    hurt(f,src,dmg,m){
      if(m.t-(f.s.chip||-9)<1.2)return;                   // a hit knocks a chunk off, but not more than once a second or so
      f.s.chip=m.t;
      if(f.s.grow>1)m.events.push({k:'fx',n:'shatter',x:f.x,y:f.y,num:7,col:'#eef8ff',r:f.r,i:f.i});
      const lose=f.s.grow*.12;f.s.grow-=lose;f.r-=lose;f.speed=f.base/(1+.014*f.s.grow);
    },
    touch:f=>FIGHTERS.snow.dmg*(1+f.s.grow*.1)},
  tesla:{tick(f,e,m,rage){
    const D=FIGHTERS.tesla,range=80+18*f.sig;
    f.s.range=range;
    if(f.cd<=0&&!e.gone&&gap(e,f)<range+e.r){
      f.cd=D.cd/f.spdMul;
      m.events.push({k:'zap',x:f.x,y:f.y,x2:e.x,y2:e.y,i:f.i});
      m.hurt(e,D.dmg*f.dmgMul*rage,f);
    }
  }},
  magnet:{
    init(f){f.s.t=1.6;f.s.pull=0},
    tick(f,e,m,rage){
      const D=FIGHTERS.magnet,S=f.s;
      if(S.pull>0){
        S.pull-=DT;
        const d=gap(e,f)||1;
        if(!e.gone&&e.stunT<=0){
          // the pull bends the rival's path and also drags it bodily, so the blast usually connects
          e.vx+=(f.x-e.x)/d*1400*DT;e.vy+=(f.y-e.y)/d*1400*DT;m.renorm(e);
          if(d>f.r+e.r){e.x+=(f.x-e.x)/d*35*DT;e.y+=(f.y-e.y)/d*35*DT}
        }
        if(S.pull<=0){
          const rad=80+15*f.sig;
          m.events.push({k:'blast',x:f.x,y:f.y,r:rad,i:f.i});
          if(!e.gone&&d<rad+e.r){m.hurt(e,D.dmg*(1+.25*f.sig)*f.dmgMul*rage,f);m.knock(e,f)}
        }
      }else{
        S.t-=DT;
        if(S.t<=0){S.t=D.cd/f.spdMul/(1+.12*f.sig);S.pull=1.1;m.events.push({k:'pull',x:f.x,y:f.y,i:f.i})}
      }
    }},
  mirror:{
    // Until Build 94 it split when it was hit, and the double was smaller. The user: "Duplicator should print an exact
    // copy of himself and it shouldn't happen when they're hit it should be like self triggered." So it now makes a
    // double by itself on a timer (the first two seconds in, then every 3.2, sooner with its own upgrade), whether or
    // not anything has touched it, and the double is its own size. No burst of glass: it is a print, not a break.
    init(f){f.s.cd=2},
    tick(f,e,m){
      if(f.s.cd>0){f.s.cd-=DT;return}
      if(f.hp<=0||mine(f,m,'copy')>=2+f.sig)return;
      const give=f.hp*.3;                                 // the double's share of the health it has left
      if(give<2)return;
      f.s.cd=3.2/(1+.25*f.sig);f.hp-=give;
      m.events.push({k:'text',x:f.x,y:f.y-f.r,txt:'Copy',col:'#e6eeff',i:f.i});
      m.spawn(f,f.x,f.y,{kind:'copy',r:f.r,hp:give*(1+.6*f.sig),dmg:FIGHTERS.mirror.dmg*(1+.5*f.sig),sp:f.speed,home:0,life:7+f.sig,wear:0,back:1});
    },
    touch:()=>FIGHTERS.mirror.dmg},
  spider:{
    init(f){f.s.webs=[];f.s.last=null},
    bounce(f,m,x,y){
      const W=f.s.webs;
      if(f.s.last&&dhyp(x-f.s.last.x,y-f.s.last.y)>40){W.push({x1:f.s.last.x,y1:f.s.last.y,x2:x,y2:y,t:m.t,cd:0});m.events.push({k:'fx',n:'line',x:f.s.last.x,y:f.s.last.y,x2:x,y2:y,col:'#ffffff',w:2.4,life:.35,i:f.i});if(W.length>3+2*f.sig)W.shift()}
      f.s.last={x,y};
    },
    tick(f,e,m,rage){
      const D=FIGHTERS.spider,W=f.s.webs;
      while(W.length&&m.t-W[0].t>10)W.shift();
      for(const w of W){
        if(w.cd>0)w.cd-=DT;
        if(!e.gone&&distPS(e.x,e.y,w.x1,w.y1,w.x2,w.y2)<e.r){
          e.slowT=Math.max(e.slowT,.5);
          if(w.cd<=0){w.cd=.5;m.events.push({k:'fx',n:'wisps',x:e.x,y:e.y,num:4,col:'#ffffff',jit:e.r,i:f.i});m.hurt(e,D.dmg*.35*f.dmgMul*rage,f)}
        }
      }
    },
    touch:(f,e)=>FIGHTERS.spider.dmg*(e.slowT>0?1.6:1)},
  necro:{
    init(f){f.s.cd=0},
    tick(f){if(f.s.cd>0)f.s.cd-=DT},
    dealt(f,v,dmg,m){
      if(f.s.cd>0||mine(f,m,'bone')>=3+f.sig)return;
      f.s.cd=.8/f.spdMul;
      m.events.push({k:'fx',n:'dark',x:v.x,y:v.y,r:22,col:f.col,i:f.i});
      // It rises on the rival, inside the sweep of its weapon: `grace` is how long before that weapon can cut it. Its health and
      // what each bite costs it both follow the Necromancer's health, so a minion has the same three bites on every rung.
      m.spawn(f,v.x,v.y,{kind:'bone',r:10,hp:(6+3*f.sig)*f.max/100,dmg:FIGHTERS.necro.dmg*.5,sp:125+12*f.sig,home:400,life:9+2*f.sig,wear:3*f.max/(100*HP_SCALE),grace:.5});
    }},
  painter:{tick(f,e,m,rage){
    const D=FIGHTERS.painter,P=m.paint,w=f.sig;
    const cx=Math.min(GP-1,Math.max(0,(f.x/PC)|0)),cy=Math.min(GP-1,Math.max(0,(f.y/PC)|0));
    for(let y=Math.max(0,cy-w);y<=Math.min(GP-1,cy+w);y++)for(let x=Math.max(0,cx-w);x<=Math.min(GP-1,cx+w);x++){const k=y*GP+x;if(!(x===cx&&y===cy&&P[k]===1-f.i))P[k]=f.i}   // not the rival's paint under its own feet: that burns it first
    f.hp=Math.min(f.max,f.hp+f.max*.006*DT);              // it is always standing on its own paint
    const c=Math.min(GP-1,Math.max(0,(e.y/PC)|0))*GP+Math.min(GP-1,Math.max(0,(e.x/PC)|0));
    if(P[c]===f.i&&f.cd<=0&&!e.gone){P[c]=-1;f.cd=D.cd;m.events.push({k:'fx',n:'splash',x:e.x,y:e.y+e.r*.5,num:4,i:f.i});m.hurt(e,D.dmg*f.dmgMul*rage,f)}   // the rival scuffs the paint away as it burns
  }},
  clock:{
    init(f){f.s.t=3},
    tick(f,e,m){
      f.s.t-=DT;
      if(f.s.t<=0){
        f.s.t=4.2-.45*f.sig;
        if(!e.gone){e.stunT=.9+.35*f.sig;m.events.push({k:'freeze',x:e.x,y:e.y,i:e.i})}
      }
    }},
};

function createMatch(A,B,seed){
  const LEN=lenOf(Math.max(A.lv>1?A.lv:1,B.lv>1?B.lv:1));       // how much longer than a rung-1 fight this one is (see LV_GROW)
  const rnd=mulberry32(seed),bullets=[],minions=[],events=[],paint=new Int8Array(GP*GP).fill(-1);
  const F=[mk(A,0),mk(B,1)];
  const m={f:F,bullets,minions,events,paint,t:0,len:LEN,stage:0,chaos:0,chaosAt:0,hard:1,pace:1,sudden:1e9,timeout:TIMEOUT*LEN,over:false,winner:-1,draw:false,step,rnd,hurt,knock,shove,push,renorm,shoot,spawn};
  let atX=null,atY=0;                                    // where on the victim the hit now being dealt lands (a weapon's or a shot's), for the page
  for(const f of F){const H=BEHAVE[f.key];if(H&&H.init)H.init(f,m);for(const h of f.uh)if(h[0].init)h[0].init(f,h[1],m)}
  for(const f of F)if(f.was){events.push({k:'fx',n:'poof',x:f.x,y:f.y,r:f.r*1.5,i:f.i});events.push({k:'text',x:f.x,y:f.y-f.r,txt:'Copied',col:'#ffce78',i:f.i})}
  function mk(b0,i){
    // The Mimic fights as a copy of whoever it faces: the rival's class, with the Mimic's own strength, size, upgrades
    // and colour, and its own upgrade counting as the rival's own. Two Mimics have nothing to copy and stay as they are.
    const other=i?A:B,key=b0.key==='mimic'&&other.key!=='mimic'&&FIGHTERS[other.key]?other.key:b0.key,b=key===b0.key?b0:Object.assign({},b0,{key});
    const D=FIGHTERS[key],P=b.p||{},sig=P.sig||0,a=rnd()*6.283,spd=effSpd(b),sp=D.speed*spd,hp=effHp(b)*LEN,reach=1+.3*(P.reach||0);
    const arms=D.arms.map(o=>({a:o.a,l:o.l*reach,head:(o.head||0)*(o.hs?reach:1),hs:o.hs||null,dmg:D.dmg*(o.d||1),extra:0,rate:o.rate||1}));
    // The Knight's sword never grows past half again its first length (54), whatever is stacked on it. Until Build 109
    // each Greatsword made it 40% longer and Long reach 30% more on top: up to 127, half the arena. The user: "change the
    // knights sword. It should be skinnier and cooler. And shouldn't get that big ever." Greatsword is now a little more
    // reach (12%) and a good deal more damage (20%, was 12%).
    if(key==='blade')for(const o of arms){o.l=Math.min(KNIGHT_REACH,o.l*(1+.12*sig));o.dmg*=1+.2*sig}
    if(key==='mace')for(const o of arms){o.l*=1+.1*sig;o.head*=1+.1*sig;o.dmg*=1+.2*sig}
    if(key==='twin')for(let k=0;k<sig;k++)arms.push({a:[Math.PI/2,Math.PI*1.5,Math.PI/4][k],l:24*reach,head:0,dmg:D.dmg,extra:0,rate:1});
    const slots=key==='twin'?[2.2,5.3,.9]:D.arms.length===1?[Math.PI,Math.PI/2,Math.PI*1.5]:D.arms.length===2?[Math.PI/2,Math.PI*1.5,Math.PI/4]:[0,Math.PI,Math.PI/2];
    for(let k=0;k<(P.blade||0)&&k<3;k++)arms.push({a:slots[k],l:28*reach,head:0,dmg:10,extra:1,rate:1});
    const uh=[];for(const id in P){const U=UPGRADES[id];if(U&&U.hooks&&P[id]>0)uh.push([U.hooks,P[id]])}
    return {u:{},uh,p:P,key,was:key===b0.key?'':b0.key,i,x:i?AW-80:80,y:AW/2+(rnd()-.5)*80,vx:dcos(a)*sp,vy:dsin(a)*sp,r:b.r,speed:sp,base:sp,hp,max:hp,
      dmgMul:effDmg(b)*longOf(D,LEN),spdMul:spd,sig,ang:rnd()*6.283,dir:i?-1:1,cd:0,xcd:0,pcd:0,timer:.4+rnd()*.6,flash:0,aim:0,arms,
      spin:D.spin||(arms.length?4.5:0),label:b.name,col:b.color,stunT:0,gone:false,s:{},
      regen:3*(P.regen||0),armor:dpow(.85,P.armor||0),vamp:.2*(P.vampire||0)+(D.heal?D.heal*(1+.3*sig):0),thorns:.2*(P.thorns||0),
      poison:4*(P.poison||0),frost:P.frost||0,crit:.2*(P.crit||0),ambush:P.ambush||0,last:.5*(P.laststand||0),
      shield:P.shield?8/P.shield:0,shieldT:0,revives:P.revive||0,side:P.sidearm?2/P.sidearm:0,sideT:1,poisonT:0,poisonDps:0,slowT:0,kx:0,ky:0};
  }
  function renorm(f){
    const sp=Math.sqrt(f.vx*f.vx+f.vy*f.vy);
    if(sp<1){const a=rnd()*6.283;f.vx=dcos(a)*f.speed;f.vy=dsin(a)*f.speed}
    else{f.vx*=f.speed/sp;f.vy*=f.speed/sp}
  }
  // an impulse on f: (jx, jy) is added to its velocity
  function push(f,jx,jy){
    const X=f.vx+f.kx+jx,Y=f.vy+f.ky+jy,s=Math.sqrt(X*X+Y*Y);
    if(s>1){f.vx=X/s*f.speed;f.vy=Y/s*f.speed}           // it now cruises the way it is going
    f.kx=X-f.vx;f.ky=Y-f.vy;
    const q=Math.sqrt(f.kx*f.kx+f.ky*f.ky);
    if(q>KICK_MAX){f.kx*=KICK_MAX/q;f.ky*=KICK_MAX/q}
  }
  // a push of p along (nx, ny), as a Medium fighter would feel it: a heavier body is moved less
  function shove(f,nx,ny,p){p*=22/f.r;push(f,nx*p,ny*p)}
  // throws v away from s; k scales it (1 = an ordinary knock, strong enough to turn a fighter coming straight in)
  function knock(v,s,k){
    const dx=v.x-s.x,dy=v.y-s.y,d=Math.sqrt(dx*dx+dy*dy)||1;
    shove(v,dx/d,dy/d,KICK*1.3*(k===undefined?1:k));
  }
  function spawn(f,x,y,o){
    const a=rnd()*6.283;
    minions.push({own:f.i,kind:o.kind,x:Math.min(AW-o.r,Math.max(o.r,x)),y:Math.min(AW-o.r,Math.max(o.r,y)),vx:dcos(a)*o.sp,vy:dsin(a)*o.sp,
      r:o.r,hp:o.hp,dmg:o.dmg,sp:o.sp,home:o.home,life:o.life,wear:o.wear,back:o.back||0,cd:.35,icd:o.grace||0,col:f.col});
    for(const h of f.uh)if(h[0].minion)h[0].minion(f,minions[minions.length-1],m,h[1]);
    events.push({k:'spawn',x,y,i:f.i});
  }
  // indirect = damage that is not a hit (thorns), so it cannot be blocked or trigger on-hit effects
  // A stage's harder hitting is applied once to a blow: what a blow sets off in turn (thorns, a reflected share) is
  // worked out from the blow's own, already multiplied, damage and is not multiplied again.
  let hurting=0;
  function hurt(v,dmg,s,indirect){
    if(hurting||m.hard===1||!(dmg>0)){hurt0(v,dmg,s,indirect);return}
    hurting=1;try{hurt0(v,dmg*m.hard,s,indirect)}finally{hurting=0}
  }
  function hurt0(v,dmg,s,indirect){
    if(v.gone)return;
    let crit=false,amb=false;
    if(!indirect){
      const G=BEHAVE[v.key];
      if(G&&G.guard){dmg*=G.guard(v,s,dmg,m);if(!(dmg>0))return}
      for(const h of v.uh)if(h[0].guard){dmg*=h[0].guard(v,s,dmg,m,h[1]);if(!(dmg>0))return}
      if(v.shield&&v.shieldT<=0){v.shieldT=v.shield;events.push({k:'block',x:v.x,y:v.y,i:v.i});return}
      // bonuses to this one hit add to each other, then multiply the hit
      let add=0;
      if(s.ambush){add+=2*LEN;s.ambush=0;crit=true;amb=true}
      if(s.crit&&rnd()<s.crit){add+=1;crit=true}
      if(s.last&&s.hp<s.max*.4)add+=s.last;
      for(const h of s.uh)if(h[0].deal)add+=h[0].deal(s,v,dmg,m,h[1])/dmg-1;
      if(add)dmg*=Math.max(.1,1+add);
      for(const h of v.uh)if(h[0].take)dmg=h[0].take(v,s,dmg,m,h[1]);
      if(!(dmg>0))return;
    }
    dmg*=v.armor;
    v.hp-=dmg;v.flash=.12;
    const ev={k:'hit',x:v.x,y:v.y,dmg,i:v.i,crit,by:s.key,ind:!!indirect,ax:s.x,ay:s.y};
    if(atX!==null&&!indirect){ev.cx=atX;ev.cy=atY}
    events.push(ev);
    if(v.last&&!v.lastOn&&v.hp>0&&v.hp<v.max*.4){v.lastOn=1;events.push({k:'proc',id:'laststand',i:v.i})}
    if(indirect)return;
    if(amb)events.push({k:'proc',id:'ambush',i:s.i});
    if(s.vamp){const h=Math.min(dmg*s.vamp,s.max-s.hp);if(h>.05){s.hp+=h;events.push({k:'heal',x:s.x,y:s.y,dmg:h,i:s.i,fx:v.x,fy:v.y})}}
    if(s.poison){v.poisonT=3;v.poisonDps=Math.max(v.poisonDps,s.poison);events.push({k:'proc',id:'poison',i:s.i})}
    if(s.frost){v.slowT=Math.max(v.slowT,2);events.push({k:'proc',id:'frost',i:s.i})}
    if(v.thorns&&s.hp>0){events.push({k:'proc',id:'thorns',i:v.i});hurt0(s,dmg*v.thorns,v,true)}
    const Hv=BEHAVE[v.key],Hs=BEHAVE[s.key];
    if(Hv&&Hv.hurt)Hv.hurt(v,s,dmg,m);
    if(Hs&&Hs.dealt)Hs.dealt(s,v,dmg,m);
    for(const h of v.uh)if(h[0].hurt)h[0].hurt(v,s,dmg,m,h[1]);
    for(const h of s.uh)if(h[0].hit)h[0].hit(s,v,dmg,m,h[1]);
  }
  // how far arm A of s, turned by t more, is inside v's body (above 0 = inside)
  function depth(s,A,v,t){
    const an=s.ang*A.rate+A.a+t,c=dcos(an),sn=dsin(an),x2=s.x+c*(s.r+A.l),y2=s.y+sn*(s.r+A.l);
    let p=v.r+WEAPON_HALF-distPS(v.x,v.y,s.x+c*s.r,s.y+sn*s.r,x2,y2);
    if(A.head){
      const H=A.hs||TIP,l=A.l,u1=s.r+l*H[0],w1=l*H[1],u2=s.r+l*H[2],w2=l*H[3];
      const q=v.r+A.head-distPS(v.x,v.y,s.x+c*u1-sn*w1,s.y+sn*u1+c*w1,s.x+c*u2-sn*w2,s.y+sn*u2+c*w2);if(q>p)p=q;
    }
    return p;
  }
  // s's weapons against v's body. A weapon is solid: the moment one reaches the body it is turned back to rest exactly
  // on the surface, so it is never seen inside the rival. If it can strike, it does, there and then (and the spin
  // reverses, as always). If it cannot yet (it has just struck, or its owner is frozen) it stays resting on the body,
  // giving way as the body moves, and strikes from there the instant it can.
  function strike(s,ss,v,rage){
    if(v.gone)return;
    const D=FIGHTERS[s.key];let struck=false;
    for(let k=0;k<ss.length&&k<s.arms.length;k++){
      const g=ss[k],A=s.arms[k];
      if(!(depth(s,A,v,0)>0))continue;
      // turn it out the way it came: away from the side of it the rival is on
      const a0=s.ang*A.rate+A.a,cr=dcos(a0)*(v.y-s.y)-dsin(a0)*(v.x-s.x),way=cr>0?-1:cr<0?1:-s.dir;
      let lo=0,hi=0;
      for(let t=.05;t<2;t*=2){if(depth(s,A,v,way*t)<=0){hi=t;break}lo=t}
      if(hi){
        for(let i=0;i<7;i++){const mid=(lo+hi)/2;if(depth(s,A,v,way*mid)<=0)hi=mid;else lo=mid}
        s.ang+=way*hi/A.rate;
      }
      if(struck||s.stunT>0||(g[6]?s.xcd>0:s.cd>0))continue;
      // it strikes: where the weapon rests on the body, and which way that pushes
      const an=s.ang*A.rate+A.a,c=dcos(an),sn=dsin(an);
      let t=(v.x-s.x)*c+(v.y-s.y)*sn;t=Math.max(s.r,Math.min(s.r+A.l,t));
      const qx=s.x+c*t-v.x,qy=s.y+sn*t-v.y,qd=Math.sqrt(qx*qx+qy*qy)||1;
      let dmg=g[5];
      if(D.rage&&!g[6])dmg+=D.rage*(1+.4*s.sig)*(1-Math.max(0,s.hp)/s.max);
      if(g[6])s.xcd=.4/s.spdMul;else s.cd=D.cd/s.spdMul;
      s.dir*=-1;struck=true;
      const heavy=Math.min(1.6,.7+g[5]/40),dx=v.x-s.x,dy=v.y-s.y,d=Math.sqrt(dx*dx+dy*dy)||1;
      atX=v.x+qx/qd*v.r;atY=v.y+qy/qd*v.r;
      hurt(v,dmg*s.dmgMul*rage,s);
      atX=null;
      shove(v,dx/d*.85-qx/qd*.6,dy/d*.85-qy/qd*.6,KICK*heavy);   // thrown clear of the attacker and along the swing
      shove(s,-dx/d,-dy/d,KICK*.3*heavy);                 // the attacker is pushed back
    }
  }
  function shoot(f,d){
    const an=f.aim+(rnd()-.5)*.3;
    bullets.push({x:f.x+dcos(an)*f.r,y:f.y+dsin(an)*f.r,vx:dcos(an)*330,vy:dsin(an)*330,own:f.i,d});
    for(const h of f.uh)if(h[0].shot)h[0].shot(f,bullets[bullets.length-1],m,h[1]);
    events.push({k:'shot',x:f.x,y:f.y,i:f.i});
  }
  function step(){
    if(m.over)return;
    m.t+=DT;
    const st=m.t>=STAGES[2]?3:m.t>=STAGES[1]?2:m.t>=STAGES[0]?1:0;
    if(st!==m.stage){m.stage=st;m.pace=st>2?2:st>1?1.5:1;events.push({k:'stage',n:st});if(st>2){m.chaos=0;m.chaosAt=STAGES[2]+CHAOS_EVERY*m.pace}}
    if(st>2&&m.t>=m.chaosAt){m.chaos++;m.pace=2+.5*m.chaos;m.chaosAt+=CHAOS_EVERY*m.pace;events.push({k:'chaos',n:m.chaos})}     // Chaos deepens
    m.hard=st>2?3+.5*m.chaos:st>0?2:1;
    const rage=1,a=F[0],b=F[1];
    for(const f of F){
      const D=FIGHTERS[f.key],H=BEHAVE[f.key],e=F[1-f.i];
      f.aim=datan2(e.y-f.y,e.x-f.x);
      if(f.slowT>0)f.slowT-=DT;
      if(f.stunT>0)f.stunT-=DT;                          // frozen: nothing below happens
      else{
        const sl=(f.slowT>0?.6:1)*(H&&H.fast?H.fast(f):1);
        f.x+=(f.vx*sl+f.kx)*DT;f.y+=(f.vy*sl+f.ky)*DT;
        // hx, hy: it ran into a wall the way it was going (this is what a class's or an upgrade's bounce answers to);
        // sx, sy: it was carried into one while steering another way, which only bounces it (and shows on the wall)
        let hx=0,hy=0,sx=0,sy=0;
        if(f.x<f.r){f.x=f.r;if(f.vx<0)hx=1;else if(f.kx<-60)sx=1;f.vx=Math.abs(f.vx);if(f.kx<0)f.kx=-f.kx}
        else if(f.x>AW-f.r){f.x=AW-f.r;if(f.vx>0)hx=-1;else if(f.kx>60)sx=-1;f.vx=-Math.abs(f.vx);if(f.kx>0)f.kx=-f.kx}
        if(f.y<f.r){f.y=f.r;if(f.vy<0)hy=1;else if(f.ky<-60)sy=1;f.vy=Math.abs(f.vy);if(f.ky<0)f.ky=-f.ky}
        else if(f.y>AW-f.r){f.y=AW-f.r;if(f.vy>0)hy=-1;else if(f.ky>60)sy=-1;f.vy=-Math.abs(f.vy);if(f.ky>0)f.ky=-f.ky}
        if(sx)events.push({k:'wall',x:sx>0?0:AW,y:f.y,nx:sx,ny:0,i:f.i});
        if(sy)events.push({k:'wall',x:f.x,y:sy>0?0:AW,nx:0,ny:sy,i:f.i});
        if(H&&H.bounce){
          if(hx)H.bounce(f,m,hx>0?0:AW,f.y,hx,0);
          if(hy)H.bounce(f,m,f.x,hy>0?0:AW,0,hy);
        }
        if(hx)events.push({k:'wall',x:hx>0?0:AW,y:f.y,nx:hx,ny:0,i:f.i});
        if(hy)events.push({k:'wall',x:f.x,y:hy>0?0:AW,nx:0,ny:hy,i:f.i});
        if(hx||hy)for(const h of f.uh)if(h[0].bounce){if(hx)h[0].bounce(f,m,h[1],hx>0?0:AW,f.y,hx,0);if(hy)h[0].bounce(f,m,h[1],f.x,hy>0?0:AW,0,hy)}
        let spin=f.spin*f.spdMul*(f.slowT>0?.6:1);
        if(D.rage)spin*=1+(1-Math.max(0,f.hp)/f.max)*.8;
        f.ang+=spin*f.dir*DT;
        if(H&&H.tick)H.tick(f,e,m,rage);
        for(const h of f.uh)if(h[0].tick)h[0].tick(f,e,m,h[1],rage);
        if(f.side){f.sideT-=DT;if(f.sideT<=0){f.sideT=f.side;shoot(f,6)}}
      }
      f.kx*=KICK_KEEP;f.ky*=KICK_KEEP;                    // a kick dies away, and a frozen fighter does not move at all
      if(f.cd>0)f.cd-=DT;
      if(f.xcd>0)f.xcd-=DT;
      if(f.pcd>0)f.pcd-=DT;
      if(f.flash>0)f.flash-=DT;
      if(f.shieldT>0)f.shieldT-=DT;
      if(f.regen&&f.hp>0)f.hp=Math.min(f.max,f.hp+f.regen*DT);
      if(f.poisonT>0){f.poisonT-=DT;f.hp-=f.poisonDps*m.hard*DT}
    }
    // bodies bounce off each other; some classes hurt on touch
    if(!a.gone&&!b.gone){
      const dx=b.x-a.x,dy=b.y-a.y,d=Math.sqrt(dx*dx+dy*dy)||.01;
      if(d<a.r+b.r){
        const nx=dx/d,ny=dy/d,ov=a.r+b.r-d;
        a.x-=nx*ov/2;a.y-=ny*ov/2;b.x+=nx*ov/2;b.y+=ny*ov/2;
        // two masses meet: each is turned by the other in proportion to the other's weight, and they part a fifth
        // faster than they met. A frozen fighter is a post: it does not move and the other bounces off it.
        const fa=a.stunT>0,fb=b.stunT>0,ia=fa?0:22/a.r,ib=fb?0:22/b.r;
        const va=fa?0:(a.vx+a.kx)*nx+(a.vy+a.ky)*ny,vb=fb?0:(b.vx+b.kx)*nx+(b.vy+b.ky)*ny;
        if(va-vb>0&&ia+ib>0){
          const j=2.2*(va-vb)/(ia+ib);
          if(!fa)push(a,-j*ia*nx,-j*ia*ny);
          if(!fb)push(b,j*ib*nx,j*ib*ny);
        }
        if(a.vx*a.vx+a.vy*a.vy<1)renorm(a);
        if(b.vx*b.vx+b.vy*b.vy<1)renorm(b);
        events.push({k:'bump',x:(a.x+b.x)/2,y:(a.y+b.y)/2});
        for(const h of a.uh)if(h[0].bump)h[0].bump(a,b,m,h[1]);
        for(const h of b.uh)if(h[0].bump)h[0].bump(b,a,m,h[1]);
        const Ha=BEHAVE[a.key],Hb=BEHAVE[b.key];
        if(Ha&&Ha.bump)Ha.bump(a,b,m);if(Hb&&Hb.bump)Hb.bump(b,a,m);
        const ta=Ha&&Ha.touch&&a.cd<=0&&a.stunT<=0?Ha.touch(a,b):0,tb=Hb&&Hb.touch&&b.cd<=0&&b.stunT<=0?Hb.touch(b,a):0;
        if(ta>0){a.cd=FIGHTERS[a.key].cd/a.spdMul;hurt(b,ta*a.dmgMul*rage,a)}
        if(tb>0){b.cd=FIGHTERS[b.key].cd/b.spdMul;hurt(a,tb*b.dmgMul*rage,b)}
      }
    }
    // weapons clash: both spins reverse
    const sa=segs(a),sb=segs(b);
    if(a.pcd<=0&&b.pcd<=0){
      clash:for(const p of sa)for(const q of sb){
        const touch=segX(p,q)||(p[4]&&(distPS(p[7],p[8],q[0],q[1],q[2],q[3])<p[4]||distPS(p[9],p[10],q[0],q[1],q[2],q[3])<p[4]))||(q[4]&&(distPS(q[7],q[8],p[0],p[1],p[2],p[3])<q[4]||distPS(q[9],q[10],p[0],p[1],p[2],p[3])<q[4]));
        if(touch){
          a.dir*=-1;b.dir*=-1;a.pcd=b.pcd=.25;events.push({k:'parry',x:(p[2]+q[2])/2,y:(p[3]+q[3])/2});
          const cx=b.x-a.x,cy=b.y-a.y,cd=Math.sqrt(cx*cx+cy*cy)||1;
          shove(a,-cx/cd,-cy/cd,KICK*.5);shove(b,cx/cd,cy/cd,KICK*.5);      // the clash pushes both back
          break clash;
        }
      }
    }
    strike(a,sa,b,rage);strike(b,sb,a,rage);
    // shots: blocked by the rival's weapon or minions, otherwise they hurt
    for(let i=bullets.length-1;i>=0;i--){
      const q=bullets[i],e=F[1-q.own],es=q.own===0?sb:sa;
      q.x+=q.vx*DT;q.y+=q.vy*DT;
      let gone=q.x<0||q.x>AW||q.y<0||q.y>AW;
      if(gone)events.push({k:'ping',x:Math.min(AW,Math.max(0,q.x)),y:Math.min(AW,Math.max(0,q.y)),i:q.own});
      if(!gone)for(const g of es)if(distPS(q.x,q.y,g[0],g[1],g[2],g[3])<5||(g[4]&&distPS(q.x,q.y,g[7],g[8],g[9],g[10])<g[4]+4)){gone=true;events.push({k:'parry',x:q.x,y:q.y});break}
      if(!gone)for(const u of minions)if(u.own!==q.own&&dhyp(q.x-u.x,q.y-u.y)<u.r+4){gone=true;u.hp-=q.d;break}
      if(!gone&&!e.gone&&dhyp(q.x-e.x,q.y-e.y)<e.r+4){gone=true;atX=q.x;atY=q.y;hurt(e,q.d*F[q.own].dmgMul*rage,F[q.own]);atX=null}
      if(gone)bullets.splice(i,1);
    }
    // minions: bees, copies and raised bones. They bounce (or home in), hurt on touch, and wear out.
    for(let i=minions.length-1;i>=0;i--){
      const q=minions[i],o=F[q.own],e=F[1-q.own];
      q.life-=DT;if(q.cd>0)q.cd-=DT;
      if(q.home&&!e.gone){
        const d=gap(e,q)||1;q.vx+=(e.x-q.x)/d*q.home*DT;q.vy+=(e.y-q.y)/d*q.home*DT;
        const sp=Math.sqrt(q.vx*q.vx+q.vy*q.vy)||1;q.vx*=q.sp/sp;q.vy*=q.sp/sp;
      }
      q.x+=q.vx*DT;q.y+=q.vy*DT;
      if(q.x<q.r){q.x=q.r;q.vx=Math.abs(q.vx)}else if(q.x>AW-q.r){q.x=AW-q.r;q.vx=-Math.abs(q.vx)}
      if(q.y<q.r){q.y=q.r;q.vy=Math.abs(q.vy)}else if(q.y>AW-q.r){q.y=AW-q.r;q.vy=-Math.abs(q.vy)}
      if(q.icd>0)q.icd-=DT;                              // a weapon can only cut the same minion a few times a second
      else for(const g of (q.own===0?sb:sa))if(distPS(q.x,q.y,g[0],g[1],g[2],g[3])<q.r+(g[4]||0)){q.hp-=g[5];q.icd=.3;break}
      if(q.hp>0&&!e.gone){
        const dx=q.x-e.x,dy=q.y-e.y,d=Math.sqrt(dx*dx+dy*dy)||.01;
        if(d<e.r+q.r){
          q.x=e.x+dx/d*(e.r+q.r);q.y=e.y+dy/d*(e.r+q.r);
          const vn=q.vx*dx/d+q.vy*dy/d;if(vn<0){q.vx-=2*vn*dx/d;q.vy-=2*vn*dy/d}
          if(q.cd<=0){q.cd=.6;q.hp-=q.wear;hurt(e,q.dmg*o.dmgMul*rage,o)}
        }
      }
      if(q.hp<=0||q.life<=0){
        if(q.back&&q.hp>0&&o.hp>0&&!o.gone){o.hp=Math.min(o.max,o.hp+q.hp);events.push({k:'heal',x:o.x,y:o.y-o.r,dmg:q.hp,i:o.i});events.push({k:'fx',n:'seek',x:q.x,y:q.y,to:o.i,num:6,col:q.col,i:o.i})}
        events.push({k:'pop',x:q.x,y:q.y,i:q.own});minions.splice(i,1);
      }
    }
    for(const f of F)if(f.hp<=0)for(const h of f.uh)if(h[0].lethal&&f.hp<=0)h[0].lethal(f,F[1-f.i],m,h[1]);
    for(const f of F)if(f.hp<=0&&f.revives>0){f.revives--;f.hp=f.max*.15;f.poisonT=0;events.push({k:'revive',x:f.x,y:f.y,i:f.i})}
    // Both down in the same instant is a draw (m.draw). m.winner is still set, to whoever fell less far, for callers
    // that must name one; the page treats a draw as its own result.
    if(a.hp<=0||b.hp<=0){m.over=true;m.draw=a.hp<=0&&b.hp<=0;m.winner=m.draw?(a.hp>=b.hp?0:1):a.hp<=0?1:0}
    else if(m.t>m.timeout){m.over=true;m.winner=a.hp/a.max>=b.hp/b.max?0:1}
    if(m.over){events.push({k:'ko',x:F[1-m.winner].x,y:F[1-m.winner].y,i:1-m.winner});if(m.draw)events.push({k:'ko',x:F[m.winner].x,y:F[m.winner].y,i:m.winner,draw:true})}
  }
  return m;
}
function quickMatch(A,B,seed){
  const m=createMatch(A,B,seed);
  while(!m.over){m.step();m.events.length=0}
  return m.winner;
}
//</sim>

// Per-class art is registered here by the drawing files; the simulation itself never reads it.
const LOOKS={};
