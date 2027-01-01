// ---------- Page ----------
const BUILD='Build 140';   // bump on every deploy so the phone shows which version is loaded
const $=id=>document.getElementById(id);
const cv=$('cv'),ctx=cv.getContext('2d');
const calm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
// thirty colours to choose from; a fighter that has not been given one wears its class colour (me.color = -1)
const PALETTE=ROSTER.slice(0,28).map(k=>FIGHTERS[k].color);
PALETTE.splice(21,0,'#c98b4b');   // the place of the Boomerang (removed in Build 113), so a colour saved as a place in this list stays the same colour
PALETTE.splice(27,0,'#3fa57a');   // and the place of the Turtle (removed in Build 114)
const okColor=c=>/^#[0-9a-fA-F]{6}$/.test(c||"");
const BOTS=14;           // house fighters on each day's ladder until real players fill it
// mode: 'make' (two taps: a fighter and its first upgrade; then a name), 'fight', 'pick' (choose an upgrade), 'over', 'board' (today's ladder), 'duel'
let browse=false;          // the fighter picker is showing every fighter instead of three
let mode='make',step=0,me={key:'blade',str:-1,size:-1,name:'',color:0,colorSet:false,hex:''},deck=[],deckAt=0;
let myBest={date:'',f:{}};   // this player's best climb today with each class: {class: the fighter as it finished}
let run=null,match=null,you=-1,loud=false,choice=[],best=0,speed=1,muted=false,last=0,acc=0,overFor=0,shake=0;
// A climb the player has stepped out of (the Menu plate): where it stood, to go back to. See leaveClimb.
let away=null,booted=false;
let board={date:'',bots:[]},today={date:'',cleared:0},duel=null,backTo='make';
const fx={floats:[],sparks:[],rings:[],bolts:[],live:true},floats=fx.floats,sparks=fx.sparks,rings=fx.rings,bolts=fx.bolts;   // short-lived effects, shared with the video recorder
const newSeed=()=>(Math.random()*2147483647)|0;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cleanName=s=>Names.tidy(s);                      // what may be typed; what is shown also passes Names.safe (brawl-names.js)
const shownName=()=>Names.safe(me.name,FIGHTERS[me.key].name);
const ready=()=>me.str>=0&&me.size>=0;
const myBuild=()=>makeBuild(me.key,me.str,me.size,shownName(),okColor(me.hex)?me.hex:PALETTE[me.color]||FIGHTERS[me.key].color);   // me.hex = a colour from the wheel
function shuffled(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=(Math.random()*(i+1))|0;[a[i],a[j]]=[a[j],a[i]]}return a}
// Every upgrade is one of a few kinds, each with a colour and an icon, so a card can be read at a glance.
const KINDS={
  sig: {label:'Signature',col:'#8a6a1c',icon:'<path d="M8 1.3l2 4.2 4.6.6-3.4 3.2.9 4.6L8 11.7l-4.1 2.2.9-4.6L1.4 6.1 6 5.5z"/>'},
  atk: {label:'Attack',   col:'#8f2732',icon:'<path d="M13 1h2v2L8.4 9.6 6.4 7.6zM4.2 6.8l5 5-1.1 1.1-1.9-1.9-2.4 2.4 .4 .4L2.8 15.2 .8 13.2l1.4-1.4.4.4 2.4-2.4L3.1 7.9z"/>'},
  def: {label:'Defence',  col:'#2f4f7a',icon:'<path d="M8 1l6 2v5c0 3.5-3 6-6 7-3-1-6-3.500-6-7V3z"/>'},
  heal:{label:'Healing',  col:'#3f7a3a',icon:'<path d="M8 14.2L2.3 8.4a3.4 3.4 0 0 1 5.700-3.9 3.400 3.400 0 0 1 5.700 3.900z"/>'},
  move:{label:'Speed',    col:'#a8741a',icon:'<path d="M9.600 1L3 9h4.200L6 15l7-8.500H8.600z"/>'},
  ctl: {label:'Control',  col:'#5b3f8a',icon:'<path d="M8 1.500v13M2.400 4.750l11.200 6.500M13.600 4.750L2.400 11.250" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round"/>'},
  size:{label:'Size',     col:'#6b4a2b',icon:'<path d="M2 2h5v2H5.400l2.300 2.300-1.400 1.400L4 5.400V7H2zM14 14H9v-2h1.600L8.300 9.700l1.400-1.400L12 10.600V9h2z"/>'},
  ally:{label:'Allies',   col:'#1f6f6a',icon:'<circle cx="8" cy="10.600" r="3.200"/><circle cx="3.500" cy="6.700" r="1.600"/><circle cx="6.500" cy="3.700" r="1.600"/><circle cx="9.700" cy="3.700" r="1.600"/><circle cx="12.600" cy="6.700" r="1.600"/>'},
};
const UP_KIND={sig:'sig'};
for(const [kind,ids] of Object.entries({
  def:'tougher armor shield revive thorns dodge plating brace rebound clutch barrier static partingshot keepaway bulk colossus',
  heal:'vampire regen mending siphon',move:'faster adrenaline lunge',ctl:'frost concuss nova shoulder icyskin',
  size:'shrink pocket',ally:'hornet packlead'}))for(const id of ids.split(' '))UP_KIND[id]=kind;
const kindOf=id=>KINDS[UP_KIND[id]||'atk'];                 // anything not listed is an attack upgrade
const kindIcon=K=>`<svg viewBox="0 0 16 16" aria-hidden="true">${K.icon}</svg>`;
// a fighter's upgrades as small coloured tags; each can be tapped to read what it does (side 0 is you, 1 the rival)
let tip=null;
// With many upgrades the tags shrink to icon discs (compact), so the matchup still fits one screen; the name is a tap away.
function chips(b,side,compact){
  if(!allUps(b).length)return '<span class="chip none">no upgrades</span>';
  const n={};for(const id of allUps(b))n[id]=(n[id]||0)+1;
  return Object.keys(n).map(id=>{
    const K=kindOf(id),on=tip&&tip.side===side&&tip.id===id?' on':'',at=`id="chip-${side}-${id}" data-act="tip" data-side="${side}" data-key="${id}" style="--k:${K.col}"`;
    return compact?`<button type="button" class="chip dot${on}" ${at} aria-label="${upName(b,id)}">${kindIcon(K)}${n[id]>1?`<sup>${n[id]}</sup>`:''}</button>`
      :`<button type="button" class="chip${on}" ${at}>${upName(b,id)}${n[id]>1?' ×'+n[id]:''}</button>`;
  }).join('');
}
// the line under the tags: what the tapped upgrade does
// One line under the tags: what the rival's class does, or, after a tap on a tag, what that upgrade does.
// (Since Build 123 the matchup offers two rivals: sides 1 and 2. A tap on a rival's picture asks for what its class does.)
function tipLine(a,b,b2){
  const o=tip&&(tip.side===2?b2:tip.side?b:a);
  if(o&&tip.id==='desc')return `<p class="ps what"><b>${FIGHTERS[o.key].name}.</b> ${FIGHTERS[o.key].desc}</p>`;
  if(!o||!allUps(o).includes(tip.id))return b2?`<p class="ps what" aria-hidden="true"></p>`:`<p class="ps what"><b>${FIGHTERS[b.key].name}.</b> ${FIGHTERS[b.key].desc}</p>`;      // (with two rivals nothing is written until something is tapped: the user asked for the "Tap a picture..." line to go)
  const K=kindOf(tip.id),n=allUps(o).filter(x=>x===tip.id).length;
  return `<p class="ps tipline" id="tipLine" style="--k:${K.col}"><b>${upName(o,tip.id)}${n>1?' ×'+n:''}</b><em>${K.label}</em>${upLine(o,tip.id,false,!tip.side)}${n>1&&tip.id!=='momentum'?' (each)':''}</p>`;
}
function summary(b){
  if(!allUps(b).length)return 'no upgrades yet';
  const n={};for(const id of allUps(b))n[id]=(n[id]||0)+1;
  return Object.keys(n).map(id=>upName(b,id)+(n[id]>1?' ×'+n[id]:'')).join(', ');
}

// ----- today's ladder -----
// Until entries are stored on a server, the ladder is filled with house fighters. Each one really plays a climb,
// seeded by the date, so the board is the same all day and changes at midnight.
let pinnedDay='';
function dayKey(){if(pinnedDay)return pinnedDay;const d=new Date();return d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0')+'-'+String(d.getUTCDate()).padStart(2,'0')}
// the play log (see Net.log): every fight, boon and tap, so play can be reviewed afterwards
const log=(ev,d)=>{try{Net.log(dayKey(),ev,d)}catch(e){}};
const logBuild=b=>({k:b.key,s:b.str,z:b.size,u:b.ups,hp:Math.round(effHp(b)),d:+effDmg(b).toFixed(2)});
function daySeed(s){let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0}
const boardReady=()=>board.bots.length>=BOTS;
// A house fighter is Medium, like everyone's since Build 77 took the size choice away. Until Build 104 the house still
// rolled a size, so a Big one (half again as wide) could turn up on the ladder and in the day's video. The user, seeing
// a Big Frog in the video: "why is the frog so big though I thought things can't get that big anymore".
function addBot(){
  const i=board.bots.length,rnd=mulberry32(daySeed(board.date)+i*7919),b=makeBuild(ROSTER[(rnd()*ROSTER.length)|0],(rnd()*3)|0,1);
  let rung=1;
  while(rung<40&&quickMatch(b,rival(rung,rnd),(rnd()*2147483647)|0)===0){const o=offers(b,rnd,3);if(o.length)addUpgrade(b,o[(rnd()*o.length)|0]);rung++}
  board.bots.push({key:b.key,str:b.str,size:b.size,ups:b.ups,cleared:rung-1});
  if(boardReady()){
    try{localStorage.setItem('brawl.board2',JSON.stringify(board))}catch(e){}
    if(mode==='make'||mode==='over'||mode==='board')render();
  }
}
function rebuild(e){
  const b=makeBuild(e.key,e.str,e.size,e.name,e.color);
  for(const id of e.ups)if(UPGRADES[id]&&canTake(b,id))addUpgrade(b,id);
  return b;
}
// One row per fighter: every house fighter, and each player's best climb with each class they have tried today.
// `who` says whose fighter it is, because the daily duel is between two different players.
function standings(){
  const rows=board.bots.map((b,i)=>({house:true,who:'h'+i,cleared:b.cleared,e:b,order:i}));
  Net.rivals().forEach((p,i)=>rows.push({player:true,who:p.id,cleared:p.cleared,e:p,order:20+i}));
  const own=Object.values(myBest.f).filter(x=>x&&x.cleared>0);
  if(today.cleared>0&&!own.some(x=>x.key===today.key&&x.cleared>=today.cleared))own.push(today);
  own.forEach((x,i)=>rows.push({you:true,who:'me',cleared:x.cleared,e:x,order:9000+i}));
  rows.sort((a,b)=>b.cleared-a.cleared||a.order-b.order);       // ties go to whoever was there first
  return rows;
}
// the best fighter of each of the top two players (or house fighters)
function duelPair(){
  const out=[],seen=new Set();
  for(const r of standings()){if(seen.has(r.who))continue;seen.add(r.who);out.push(r);if(out.length===2)break}
  return out;
}
function target(){
  const best=[],seen=new Set();
  for(const r of standings()){if(r.you||seen.has(r.who))continue;seen.add(r.who);best.push(r.cleared)}
  return best.length>1?best[1]+1:1;
}
const inDuel=()=>duelPair().some(x=>x.you);
const owner=r=>r.you?'You':r.player?r.e.name:'House';
// The rival on a rung is another player's fighter whenever one of them got that far today: any fighter, of any player,
// that reached this rung, exactly as it was on it. One fighter (a player's fighter of one class) is met only once in a
// climb, on whatever rung. Among those not yet met, the ones whose own climb ended soonest come first (one of the NEAR
// lowest, or any that ended within a rung of the lowest; of a class not met in the last few fights if there is one),
// so the fighters that climbed high are still there to be met on the high rungs. When every fighter that got this far
// has been met, the house sends one.
// The climb itself (Climb, in brawl-proof.js) builds the rival and keeps the list of those met; this page only says
// which fighter.
const NEAR=3;
let fightNo=0;
function pickRival(st){
  fightNo++;
  const n=st.rung-1,can=Net.rivals().filter(p=>p.cleared>=n&&p.ups.length>=n&&!st.seen.includes(p.id+':'+p.key)).sort((a,b)=>a.cleared-b.cleared);
  const near=can.filter((p,i)=>i<NEAR||p.cleared<=can[0].cleared+1),fresh=near.filter(p=>!st.met.includes(p.key)),from=fresh.length?fresh:near;
  const p=from.length?from[(Math.random()*from.length)|0]:null;
  const b=Climb.next(st,p?{i:p.id,k:p.key,s:p.str,z:p.size,u:p.ups.slice(0,n),n:p.name,c:p.color}:null);
  if(st.offer&&p)st.opts[0].owner=p.name;                 // the first of the two offered is the other player's fighter, when there is one
  return b;
}
const whose=b=>(b.owner?esc(b.owner)+'\u2019s ':'')+typeOf(b);
function goalLine(){
  if(!boardReady())return 'Setting up today’s ladder…';
  if(inDuel())return 'You are in today’s duel. Climb higher to make it safe.';
  return 'Today’s duel is between the top two players. Clear <b>'+target()+'</b> rungs to get in.';
}

// ----- sound -----
// Every sound is a slice of one recorded file (sfx/brawl.mp3, built by tools/sfx-build.js from public-domain packs;
// brawl-sfx.js says where each slice is). Several takes per sound and a little pitch drift keep repeats from grating;
// a minimum gap per sound, a cap on voices and a compressor keep fast fights from turning into noise.
let actx=null,bus=null,comp=null,sfxRaw=null,sfxBuf=null,sfxBusy=false,sfxBad=null,voices=0,audioStale=false;
const sfxLast={},sfxPrev={};
function audioOut(){
  if(!bus&&actx){
    bus=actx.createGain();comp=bus;
    try{
      bus.gain.value=.9;
      const c=actx.createDynamicsCompressor();
      c.threshold.value=-16;c.knee.value=18;c.ratio.value=5;c.attack.value=.004;c.release.value=.18;
      bus.connect(c);c.connect(actx.destination);comp=c;
    }catch(err){bus.connect(actx.destination)}
  }
  return bus;
}
window.BrawlAudio={ctx:()=>actx,out:()=>{audioOut();return comp}};   // the recorder taps the finished mix
function audioOn(){
  if(muted)return;
  try{
    if(!actx){actx=new (window.AudioContext||window.webkitAudioContext)();const c=actx;c.onstatechange=()=>{if(c===actx&&c.state==='interrupted')audioStale=true}}
    if(actx.state!=='running')actx.resume();
  }catch(e){actx=null}
  sfxDecode();
}
function sfxFetch(){
  if(typeof fetch!=='function'||typeof SFX_FILE==='undefined')return;
  try{fetch(SFX_FILE).then(r=>r&&r.ok?r.arrayBuffer():null).then(b=>{sfxRaw=b;sfxDecode()}).catch(()=>{})}catch(e){}
}
function sfxDecode(){
  if(!actx||!sfxRaw||sfxBuf||sfxBusy||sfxBad===actx||!actx.decodeAudioData)return;
  sfxBusy=true;
  // the file's bytes are kept (decoding uses up a copy) so a fresh sound output can decode them again
  const ctx=actx,done=b=>{if(ctx!==actx)return;sfxBuf=b;sfxBusy=false},fail=()=>{if(ctx!==actx)return;sfxBusy=false;sfxBad=ctx};
  try{const p=actx.decodeAudioData(sfxRaw.slice(0),done,fail);if(p&&p.catch)p.catch(()=>{})}catch(e){fail()}
}
// Phones can leave the sound output silent after the page has been in the background (another app, a locked screen,
// a call), sometimes while still reporting that it is running. So after any time away the output is rebuilt from
// scratch on the next tap, and every tap anywhere wakes an output that has been paused.
function audioReset(){
  const old=actx,was=old?old.state:'none';
  actx=null;bus=null;comp=null;sfxBuf=null;sfxBusy=false;sfxBad=null;voices=0;
  for(const k in sfxLast)delete sfxLast[k];
  try{if(old&&old.close){const p=old.close();if(p&&p.catch)p.catch(()=>{})}}catch(e){}
  audioOn();
  log('audio',{was,now:actx?actx.state:'none'});
}
function audioWake(){
  if(muted||!actx)return;
  const recording=window.Broadcast&&Broadcast.stats&&Broadcast.stats().state!=='idle';      // a recording holds the old output
  if(audioStale&&!recording){audioStale=false;audioReset();return}
  if(actx.state!=='running'){try{const p=actx.resume();if(p&&p.catch)p.catch(()=>{})}catch(e){}}
}
for(const ev of ['touchend','click','keydown'])document.addEventListener(ev,audioWake,true);
document.addEventListener('visibilitychange',()=>{
  if(!actx)return;
  if(document.hidden){audioStale=true;return}
  try{const p=actx.resume();if(p&&p.catch)p.catch(()=>{})}catch(e){}       // allowed without a tap on some phones
});
if(window.addEventListener)window.addEventListener('pageshow',ev=>{if(ev.persisted&&actx)audioStale=true});
// vol and rate are multipliers; ui=true lets it play outside a fight (buttons, the scroll)
let hush=false;                                        // the video's rehearsal is silent
function sfx(name,vol,rate,ui){
  if(muted||hush||!actx||!sfxBuf||(!ui&&!loud)||typeof SFX==='undefined')return;
  const S=SFX[name];
  if(!S)return;
  const now=actx.currentTime,gap=S.gap/(ui?1:Math.max(1,speed*.6));
  if(now-(sfxLast[name]||-9)<gap||voices>=8)return;
  sfxLast[name]=now;
  let k=(Math.random()*S.v.length)|0;
  if(S.v.length>1&&k===sfxPrev[name])k=(k+1)%S.v.length;      // never the same take twice running
  sfxPrev[name]=k;
  const v=S.v[k];
  try{
    const src=actx.createBufferSource(),g=actx.createGain();
    src.buffer=sfxBuf;src.playbackRate.value=(S.flat?1:rate||1)*(1+(Math.random()-.5)*(ui?.05:.14));     // flat: a recording chosen as it sounds keeps its own pitch
    g.gain.value=Math.min(1.2,(vol==null?1:vol)*S.g);
    src.connect(g);g.connect(audioOut());
    voices++;src.onended=()=>{voices=Math.max(0,voices-1)};
    src.start(now,Math.max(0,v[0]-SFX_LEAD),v[1]+SFX_LEAD*2);
  }catch(e){}
}
// what a hit sounds like depends on who landed it; mines and eruptions already have their boom
// The sound of a fighter's hit, by kind of fighter. This list comes first; a fighter not in it uses its class's own
// sfx.hit (in the class files), and '' means its hits are silent. The kinds were chosen by ear (tools/sfx-build.js):
// change who sounds like what HERE, never in the class files, which are part of the rules fingerprint.
const HIT_KINDS={
  slash:'blade leech pirate',                                              // swords (and, for now, the Vampire)
  katana:'samurai',dagger:'twin',axe:'fury viking mimic',
  heavy:'mace jugger',punch:'spikes jester blaster',
  slam:'ghost snow medusa tornado tide fisher',   // body slams
  metal:'spartan smith railgun',                                    // armour and shells
  clunk:'clock engineer emperor gladiator',                           // clockwork and machines
  thorn:'bramble cactus archer',goo:'spider plague',buzz:'chainsaw',sting:'bees',
  touch:'painter pharaoh beacon',
  glass:'wizard',soft:'mirror',wood:'necro','':'miner volcano tesla magnet',
};
const HIT_SFX={};
for(const [snd,who] of Object.entries(HIT_KINDS))for(const k of who.split(' '))HIT_SFX[k]=snd;
const HIT_VOL={archer:.7,blaster:.8};
// A fighter whose own blows are voiced by its class (sfx.hit '') but which also carries a weapon: what the weapon's
// strike sounds like (a hit that has a place on the rival's body, cx, is a weapon's). Build 139: Zeus's sword, Prometheus's dagger.
const ARM_SFX={zeus:'zs_sword',prometheus:'pm_dagger'};
// each ranged weapon has a voice of its own (these come before a class's own sfx.shot): a pistol for the Gunner, a revolver for
// the Cowboy, an energy pulse for the Railgun, a soft release for the bow
const SHOT_SFX={blaster:'gun',cowboy:'revolver',railgun:'rail',archer:'loose',wizard:'cast',pirate:'whoosh',tide:'wave',engineer:'gun'};
// The Engineer's turrets fire a gun (Build 119; the user: "Make engineer turrets have gun bullet sounds when they shoot"; they
// made a soft pop). Only its turrets shoot, so every shot of its own is one of theirs. A little quieter and higher than the
// Gunner's pistol: they are small, and three or four of them fire in turn. [volume, rate]
const SHOT_VOICE={engineer:[.6,1.15]};
const LOUD_SHOT={gun:1,revolver:1,rail:1,rifle:1,cannon:1,mg:1,launch:1};   // guns are louder than thrown and cast things
const UI_SFX={weapon:'place',str:'place',size:'place',others:'page',back:'page',col:'click',new:'page',start:'page',up:'coins',fight:'draw',arm:'latch',tip:'page',duel:'draw',recduel:'draw',board:'open',closeboard:'page'};
function hitSound(e){
  if(e.ind){sfx('tick',.6);return}
  if(e.cx!=null&&ARM_SFX[e.by]){sfx(ARM_SFX[e.by],.5+Math.min(.5,e.dmg/45),e.crit?.9:1);if(e.crit)sfx('clang',.7,1.15);return}
  const own=FIGHTERS[e.by]&&FIGHTERS[e.by].sfx,n=e.by in HIT_SFX?HIT_SFX[e.by]:own?own.hit:undefined;
  if(n===''){return}
  sfx(n||'punch',(.5+Math.min(.5,e.dmg/45))*(HIT_VOL[e.by]||1),e.crit?.9:1);
  if(e.crit)sfx('clang',.7,1.15);
}

// ----- effects from sim events -----
// What a moment looks like is the effects engine's business (brawl-fx.js). This keeps what the page owns: the floating
// numbers and words, the lightning, the shake of the arena, and the sound.
// Numbers and words over the arena. Left alone they pile up on one spot into something nobody can read, so:
//   - quick hits on the same fighter add up into one number instead of a stack of small ones;
//   - a word that is still on screen nearby is not said again;
//   - anything new steps upward until it is clear of what is already there.
function say(x,y,txt,col,big){
  txt=String(txt);
  const m=/^([-+\u2212])(\d+)(!?)$/.exec(txt),num=!!m,size=num?(m[1]==='+'?12:big?19:14):big?13:11,h=size*1.15;
  x+=(Math.random()-.5)*(num?16:6);y-=26;
  if(num&&!big){
    for(const f of floats)if(f.num&&!f.big&&f.sign===m[1]&&f.life>.5&&Math.abs(f.x-x)<34&&Math.abs(f.y-y)<34){
      f.v+=+m[2];f.txt=f.sign+f.v;f.w=f.txt.length*size*.62+4;f.life=.8;return;
    }
  }else if(!num){
    for(const f of floats)if(f.txt===txt&&f.life>.3&&Math.abs(f.x-x)<80&&Math.abs(f.y-y)<60)return;
  }
  const w=txt.length*size*.62+4;
  for(let k=0;k<7;k++){
    let hit=null;
    for(const f of floats)if(f.life>.15&&Math.abs(f.x-x)<(w+(f.w||40))/2&&Math.abs(f.y-y)<(h+(f.h||h))/2){hit=f;break}
    if(!hit)break;
    y=hit.y-(h+(hit.h||h))/2-1;
  }
  if(y<10)y=10;
  if(floats.length<(num?18:40))floats.push({x,y,txt,life:.8,col,big,num,sign:num?m[1]:'',v:num?+m[2]:0,w,h});
}
function bolt(x,y,x2,y2,n,jag,life){
  const pts=[[x,y]];
  for(let k=1;k<n;k++){const t=k/n;pts.push([x+(x2-x)*t+(Math.random()-.5)*jag,y+(y2-y)*t+(Math.random()-.5)*jag])}
  pts.push([x2,y2]);if(bolts.length<24)bolts.push({pts,life});
  return pts;
}
// Fewer words over a fight (Build 117; the user: "I don't like when there's huge text walls like ... several things that
// popup at once and it's like too much"). An upgrade says nothing any more (brawl-fx.js, word; and the words below, which
// upgrades sent as plain text), "Blocked" and "Frozen" are shown by their effects alone, and a class gets one word at
// a time: a second word from the same fighter within 0.9 s, or while two words are already up, is not written.
const QUIET_WORDS={'Barrier down':1,'Dazed':1,'Dodged':1,'Withering':1};
const lastWord=[-9,-9];
function wordOk(e){
  if(QUIET_WORDS[e.txt])return false;
  const now=match?match.t+(match.afterT||0):0,i=e.i===1?1:0;let up=0;
  if(now<lastWord[i])lastWord[0]=lastWord[1]=-9;          // a new fight: its clock starts again
  for(const f of floats)if(!f.num&&f.life>.25)up++;
  if(!e.big&&(now-lastWord[i]<.9||up>=2))return false;
  lastWord[i]=now;return true;
}
FX.say=say;FX.kick=n=>{shake=Math.max(shake,n)};FX.calm=calm;
// A Sidearm's shot is a pistol's, whoever carries it (a Railgun's used to sound like its rail, a Knight's like a throw).
// The sim says {k:'shot'} for it like any other shot, last in its fighter's turn, and winds its timer (sideT) back up in
// that same step: so the shot is found here, and the sim (the rules fingerprint) is left alone.
const SIDE_T=new WeakMap();
function sideShots(ev){
  let out=null;
  if(match)for(const f of match.f){
    if(!f.side)continue;
    const was=SIDE_T.get(f);SIDE_T.set(f,f.sideT);
    if(was===undefined||f.sideT<=was)continue;
    for(let j=ev.length-1;j>=0;j--)if(ev[j].k==='shot'&&ev[j].i===f.i&&!ev[j].quiet){(out||(out=new Set())).add(ev[j]);break}
  }
  return out;
}
// the stage a fight has just entered and for how many seconds, for whoever draws its announcement: [stage, seconds]
let stageAt=[0,9];
// Chaos (the third stage) deepening: [level, seconds since]. And, for the panels under the arena in the videos
// (brawl-panel.js), when each side's upgrades last did something: upAt[side][upgrade id] = upClock at that moment.
let chaosAt=[0,9],upClock=0,upAt=[{},{}];
// the fight's own numbers, for the video's ending: per side, the damage it dealt, its heaviest blow, how many blows landed
const fightNew=()=>[{dmg:0,big:0,hits:0},{dmg:0,big:0,hits:0}];
let fightStats=fightNew();
const stageReset=()=>{stageAt=[0,9];chaosAt=[0,9];upClock=0;upAt=[{},{}];fightStats=fightNew()};
function onEvents(ev){
  const side=sideShots(ev);
  for(const e of ev){
    const col=e.i>=0&&match?match.f[e.i].col:'#fff4c2';
    FX.on(e,match);
    if(e.i>=0&&e.i<2){        // (a hit names the one struck: its critical belongs to the other side)
      if(e.k==='hit'){if(e.crit)upAt[1-e.i].crit=upClock;const S=fightStats[1-e.i],d=+e.dmg||0;S.dmg+=d;S.hits++;if(d>S.big)S.big=d}
      else{const id=e.k==='proc'?e.id:e.k==='revive'?'revive':e.k==='block'?'shield':'';if(id)upAt[e.i][id]=upClock}
    }
    if(e.k==='hit'){
      say(e.x,e.y,'-'+Math.max(1,Math.round(e.dmg))+(e.crit?'!':''),e.crit?'#ffd447':'#ff5a4f',e.crit);
      // (no shake for a hit, however heavy: the user approved the hit as the review page showed it, which had none)
      hitSound(e);
    }else if(e.k==='heal'){say(e.x,e.y,'+'+Math.max(1,Math.round(e.dmg)),'#7ddc5a')}
    else if(e.k==='snd'){sfx(e.n,e.v==null?.8:e.v,e.r||1)}       // a class voicing its own mechanic (the 47 units of Build 113): a name in brawl-sfx.js, volume, rate
    else if(e.k==='block'){sfx('block',.8)}                        // (the word "Blocked" went in Build 117: see QUIET_WORDS)
    else if(e.k==='wall'){sfx('wall',.6)}
    else if(e.k==='revive'){say(e.x,e.y,'Second life','#ffd447',true);sfx('toll',1)}
    else if(e.k==='parry'){sfx('clang',.55,1.12)}
    else if(e.k==='bump'){sfx('soft',.4)}                          // (the War Drummer's beats are its own sounds since Build 134)
    else if(e.k==='shot'&&side&&side.has(e)){sfx('gun',.65,1.08)}
    else if(e.k==='shot'){const sk=match&&e.i>=0?match.f[e.i].key:'',n=SHOT_SFX[sk]||(FIGHTERS[sk]&&FIGHTERS[sk].sfx&&FIGHTERS[sk].sfx.shot)||'whoosh';const sv=SHOT_VOICE[sk];sfx(n,sv?sv[0]:n==='loose'?.8:LOUD_SHOT[n]?.75:.6,sv?sv[1]:n==='loose'?1.2:1)}
    else if(e.k==='mine'){sfx('latch',.6)}
    else if(e.k==='boom'){if(!FX.off)shake=Math.max(shake,4);sfx('boom',.9)}
    else if(e.k==='zap'){
      // a main stroke and a thinner fork that peels off it
      const pts=bolt(e.x,e.y,e.x2,e.y2,6,18,.14),mid=pts[2+((Math.random()*2)|0)],a=Math.atan2(e.y2-e.y,e.x2-e.x)+(Math.random()<.5?.9:-.9),l=14+Math.random()*18;
      bolt(mid[0],mid[1],mid[0]+Math.cos(a)*l,mid[1]+Math.sin(a)*l,3,8,.1);
      sfx(e.s||'zap',.55);                                    // a class may name its own strike (Zeus: zs_hit)
    }
    else if(e.k==='fade'){sfx('fall',.6)}
    else if(e.k==='appear'){sfx('rise',.7)}
    else if(e.k==='pull'){sfx('hum',.7)}
    else if(e.k==='blast'){if(!FX.off)shake=Math.max(shake,3);sfx('thump',1,.8)}
    else if(e.k==='freeze'){sfx('shatter',.9)}
    else if(e.k==='spawn'){sfx('pop',.6)}
    else if(e.k==='pop'){if(!(match&&e.i>=0&&match.f[e.i].key==='archer'))sfx('tick',.5)}
    else if(e.k==='text'){const MU=match&&e.i>=0&&FX.mute?FX.mute[match.f[e.i].key]:null;if(!(MU&&MU.text)&&wordOk(e))say(e.x,e.y,String(e.txt),e.col||col,e.big)}   // a class's words can be switched off (FX.mute)
    else if(e.k==='stage'){sfx('stage'+e.n,1);shake=Math.max(shake,e.n===3?6:4);stageAt=[e.n,0]}
    else if(e.k==='chaos'){sfx('stage3',.9,1+.1*Math.min(e.n,6));shake=Math.max(shake,5);chaosAt=[e.n,0]}      // Chaos deepens: the same horn, a step higher each time      // each stage has a sound of its own (tools/sfx-build.js: a drawn sword and a drum, a whoosh, a horn and a boom)
    else if(e.k==='ko'){shake=9;if(e.draw)say(AW/2,AW/2+20,'Double knockout','#ffd447',true);else sfx('ko',1)}
  }
  ev.length=0;
}

// ----- drawing: the arena itself is drawn by brawl-looks.js -----
// A phone that cannot keep up draws a smaller picture. (The user watched someone play on a realme Note 70, 2026-12-25:
// "It was a bit laggy"; the play log had that phone at 31 frames a second, 360 wide at 2x. The effects already thin out
// on slow frames, FX.quality; what was left was the size of the picture.) While a fight averages under 45 frames a
// second the arena is drawn a sixth smaller, down to half; the phone remembers it until the next build.
let rscale=1,slowT=0,slowN=0;
try{const v=JSON.parse(localStorage.getItem('brawl.rs')||'null');if(v&&v.b===BUILD&&v.s>=.5&&v.s<=1)rscale=v.s}catch(e){}
function keepUp(dt){
  if(typeof VIDEO==='string'&&VIDEO)return;
  slowT+=dt;if(++slowN<90)return;
  const avg=slowT/slowN;slowT=slowN=0;
  if(avg>1/45&&rscale>.5){
    rscale=Math.max(.5,+(rscale-.17).toFixed(2));
    try{localStorage.setItem('brawl.rs',JSON.stringify({b:BUILD,s:rscale}))}catch(e){}
    log('rs',{s:rscale,ms:Math.round(avg*1000)});
  }
}
function fit(){
  const r=cv.getBoundingClientRect(),d0=Math.min(3,window.devicePixelRatio||1),dpr=Math.max(Math.min(1,d0),d0*rscale);
  const w=Math.max(1,Math.round(r.width*dpr)),h=Math.max(1,Math.round(r.height*dpr));
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
}
// ----- the fight page wears the videos' furniture (Build 124) -----
// The user, 2026-12-24: "Let's try to have this page resemble the shorts videos. The fights following the 3 different
// stages. And the abilities and stuff at the bottom and the stage bar at the top." The fights follow the stages because
// the rules do (STAGES in brawl-sim.js, which came to the game with this build). What is drawn is the videos' own:
// StageUI's track on a strip under the health bars (#stg), its plate, glow and burst over the arena when a stage begins,
// and PanelUI's upgrade tiles for both fighters on a strip under the arena (#ups), where the two lines of text were.
// Each strip is a canvas drawn in the video frame's own 1080-wide measure, so the two can never look different.
const stg=$('stg'),ups=$('ups'),sctx=stg&&stg.getContext?stg.getContext('2d'):null,uctx=ups&&ups.getContext?ups.getContext('2d'):null;
let uiT=0;
function fitLike(c){
  const r=c.getBoundingClientRect(),d0=Math.min(3,window.devicePixelRatio||1),dpr=Math.max(Math.min(1,d0),d0*rscale),w=Math.max(1,Math.round(r.width*dpr)),h=Math.max(1,Math.round(r.height*dpr));
  if(c.width!==w||c.height!==h){c.width=w;c.height=h}
}
function furniture(dt){
  if(!match||typeof StageUI==='undefined'||typeof PanelUI==='undefined'||!sctx||!uctx)return;
  uiT+=dt;
  const st=match.stage|0,t=Math.max(0,stageClock(match.t)),sp=stageAt[0]>0&&stageAt[0]===st?stageAt:null,ch=st>=3?match.chaos|0:0,cp=chaosAt[0]>0&&chaosAt[0]===ch?chaosAt:null;
  try{
    fitLike(stg);let k=stg.width/1080;
    sctx.setTransform(1,0,0,1,0,0);sctx.clearRect(0,0,stg.width,stg.height);sctx.globalAlpha=1;sctx.setTransform(k,0,0,k,0,-423*k);
    StageUI.top(sctx,st,t,sp,uiT,ch,cp);StageUI.pop(sctx,sp,cp,60,530,960,{over:true});       // the burst at the medallion, and the stage's plate standing over the track
    const side=Math.min(cv.width,cv.height);k=side/960;
    ctx.setTransform(k,0,0,k,(cv.width-side)/2-60*k,(cv.height-side)/2-530*k);ctx.globalAlpha=1;
    StageUI.pop(ctx,sp,cp,60,530,960,{plate:false});ctx.setTransform(1,0,0,1,0,0);      // the arena's edge glows (the plate is over the track, not on the arena)
    fitLike(ups);k=ups.width/760;                                                   // (the tiles a little larger than in a video: here there is room under the arena)
    uctx.setTransform(1,0,0,1,0,0);uctx.clearRect(0,0,ups.width,ups.height);uctx.globalAlpha=1;uctx.setTransform(k,0,0,k,0,0);
    PanelUI.draw(uctx,16,4,350,match.f[0],match.f[1],'',upAt[0],upClock,false);
    PanelUI.draw(uctx,394,4,350,match.f[1],match.f[0],'',upAt[1],upClock,true);
  }catch(e){}
}
function draw(){
  const cw=cv.width,ch=cv.height,M=WALL_T+.4;   // room for the arena's wall and nothing more: the arena is as large as the canvas allows
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cw,ch);
  const s=Math.min(cw/(AW+M*2),ch/(AW+M*2));
  const sx=calm?0:(Math.random()-.5)*shake,sy=calm?0:(Math.random()-.5)*shake;
  ctx.setTransform(s,0,0,s,(cw-AW*s)/2+sx*s,(ch-AW*s)/2+sy*s);
  drawSmooth(ctx,match,you,fx);
}
// Draws the arena with everything that moves placed part-way between its last two simulation steps.
let lerpA=1;
const lerpKeep=[];
function snap(m){
  for(const f of m.f){f.px=f.x;f.py=f.y;f.pa=f.ang}
  for(const q of m.minions){q.px=q.x;q.py=q.y}
  for(const q of m.bullets){q.px=q.x;q.py=q.y}
}
function ease(o,a){
  if(o.px===undefined)return;
  const dx=o.x-o.px,dy=o.y-o.py;
  if(dx*dx+dy*dy>900)return;                           // a blink or a swap: do not smear it across the arena
  lerpKeep.push(o,o.x,o.y,o.ang);
  o.x=o.px+dx*a;o.y=o.py+dy*a;
  if(o.pa!==undefined)o.ang=o.pa+(o.ang-o.pa)*a;
}
function drawSmooth(c,m,youSide,fxs){
  const a=lerpA;
  if(!m||a>=1){drawArena(c,m,youSide,fxs);return}
  lerpKeep.length=0;
  for(const f of m.f)ease(f,a);
  for(const q of m.minions)ease(q,a);
  for(const q of m.bullets)ease(q,a);
  try{drawArena(c,m,youSide,fxs)}
  finally{for(let i=0;i<lerpKeep.length;i+=4){const o=lerpKeep[i];o.x=lerpKeep[i+1];o.y=lerpKeep[i+2];if(lerpKeep[i+3]!==undefined)o.ang=lerpKeep[i+3]}}
}

// ----- health bars -----
function hud(){
  if(!match)return;
  for(let i=0;i<2;i++){
    const f=match.f[i],el=$(i?'hpB':'hpA');
    el.style.width=Math.max(0,Math.min(100,f.hp/f.max*100)).toFixed(1)+'%';
    el.style.backgroundColor=f.col;
    const n=$(i?'numB':'numA');                       // the health number rides on the bar (it used to sit on the ball)
    if(n){const v=String(Math.max(0,Math.ceil(f.hp)));if(n.textContent!==v)n.textContent=v}
  }
}
function setNames(){
  $('nameA').textContent=match.f[0].label;$('nameB').textContent=match.f[1].label;      // (no "You ·" before your own name: the user, Build 125: "Shouldn't say You in the top left")
}

// ----- loop -----
let netT=0;
const fps={n:0,t:0,slow:0,drop:0};   // frames drawn, seconds, frames slower than 30 a second and frames slower than 50 a second (a dropped frame) in the current fight
function ladderChanged(){
  if(mode==='board')render();                           // other screens may hold a text box, so only their goal line is touched
  else{const el=$('goal');if(el&&(mode==='make'||mode==='over'))el.innerHTML=goalLine()}
}
function refreshNet(){Net.pull(board.date).then(changed=>{if(changed)ladderChanged()})}
// each other player's climb is played again on this device (see brawl-net.js); the verdict goes in the play log, so it
// can be seen whether honest climbs from every kind of phone pass
function onVerdict(e,c){log('vfy',{p:e.id.slice(0,6),c:e.cid,k:e.key,r:e.cleared,ok:c.ok?1:0,why:c.why,n:c.fights})}
let rehearsal=null;                                    // the real round, set aside while the video rehearses it
// Watching the last fight again. A fight is its two builds and its seed, so the replay is the same fight played once more;
// what was on screen is set aside in `replay` and put back when it ends. It has its own speed, which starts at 1x.
// It is asked for with the small round mark in the footer (the user wanted it out of the way, not a plate on the scroll).
let replay=null,rspeed=1;
const RSPEEDS=[1,2,4,.5];
const copyOf=b=>JSON.parse(JSON.stringify(b));
const canReplay=()=>!!(run&&run.last&&run.last.res)&&!replay&&(mode==='pick'||mode==='over'||mode==='ready');
function showSpeed(){const v=mode==='replay'?rspeed:speed;$('btnSpeed').textContent='Speed '+(v===.5?'½':v)+'×'}
function startReplay(){
  if(!canReplay())return;
  const L=run.last;
  replay={mode,match,you,loud,label:$('round').textContent};
  mode='replay';
  begin(createMatch(copyOf(L.a),copyOf(L.b),L.seed),0,'Replay',true);
  showSpeed();render();
}
function endReplay(){
  if(!replay)return;
  const was=replay;replay=null;
  mode=was.mode;
  begin(was.match,was.you,was.label,was.loud);
  showSpeed();render();
}
// After the knockout the rules stop (match.step does nothing more), which froze the survivor in mid-stride. The user,
// about the video: "At the end of the fight the surviving player should still be bouncing around". So the page itself
// carries the winner on (Build 105), and it has to look like the fight did (Build 106, the user: "he like continues
// moving unnaturally it should be natural"; it had been left pale from its last hit, its aim fixed on a rival that was
// gone, and a shove stopped dead): the clocks the rules run on a fighter keep running here (the flash of a hit, a slow,
// a freeze, the Shield's wait), a kick dies away at the rules' own rate, a class's own pace still applies, and its aim
// comes round to the way it is going. Its allies and its shots carry on too.
// What the loser left goes with it, at once (the user: "I think that was a bee from the enemy if it's something from
// the loser it should probably die or dissappear").
// Nothing here can change a result: the fight is already decided, and a climb is judged by Climb.play, which never
// comes here.
function coast(m){
  const w=m.draw?-1:m.winner;
  if(!m.after){
    m.after=1;
    for(let i=m.minions.length-1;i>=0;i--){const q=m.minions[i];if(q.own!==w){m.events.push({k:'pop',x:q.x,y:q.y,i:q.own});m.minions.splice(i,1)}}
    for(let i=m.bullets.length-1;i>=0;i--)if(m.bullets[i].own!==w)m.bullets.splice(i,1);
    if(w>=0){const f=m.f[w];f.slowT=0;f.poisonT=0;f.poisonDps=0;if(f.stunT>.25)f.stunT=.25}
    if(w>=0&&m.f[1-w].hp>0)m.f[1-w].hp=0;                   // beaten on time: it has already been broken apart (the 'ko' event), so its ball must not stand there frozen   // what the loser did to the winner ends with the loser
  }
  // Standing down (Build 117; the user: "a lot of the units when the game ends will leave stuff behind or like things will
  // mess up at the end of the fight, like the lighthouse lights stuck, treant roots left behind"). The rules stop the
  // moment a fight is decided, so whatever a class was in the middle of stayed frozen on the floor. A class's drawing
  // entry may have rest(f,m,won,t,first): called here every step after the end for both fighters (t = seconds since the
  // knockout, first = the first call), it puts away what the class keeps (f.s and anything it left in the match) so
  // that the winner is left as itself, bouncing, with nothing stuck. It lives with the drawing, not the rules.
  m.afterT=(m.afterT||0)+DT;
  for(const f of m.f){const L=LOOKS[f.key];if(L&&L.rest){try{L.rest(f,m,f.i===w,m.afterT,m.afterT<=DT*1.5)}catch(e){}}}
  for(let i=m.bullets.length-1;i>=0;i--){
    const q=m.bullets[i];
    if(!(q.vx*q.vx+q.vy*q.vy>0))continue;
    q.x+=q.vx*DT;q.y+=q.vy*DT;
    if(q.x<-20||q.y<-20||q.x>AW+20||q.y>AW+20)m.bullets.splice(i,1);
  }
  for(const q of m.minions){
    if(!(q.vx*q.vx+q.vy*q.vy>0)||!(q.r>0))continue;
    q.x+=q.vx*DT;q.y+=q.vy*DT;
    if(q.x<q.r){q.x=q.r;q.vx=Math.abs(q.vx)}else if(q.x>AW-q.r){q.x=AW-q.r;q.vx=-Math.abs(q.vx)}
    if(q.y<q.r){q.y=q.r;q.vy=Math.abs(q.vy)}else if(q.y>AW-q.r){q.y=AW-q.r;q.vy=-Math.abs(q.vy)}
  }
  const f=w<0?null:m.f[w];
  if(!f||!(f.hp>0)||!(f.r>0))return;
  if(f.flash>0)f.flash-=DT;
  if(f.shieldT>0)f.shieldT-=DT;
  if(f.slowT>0)f.slowT-=DT;
  if(f.stunT>0){f.stunT-=DT;return}                       // frozen: it thaws first, as in the fight
  if(f.vx*f.vx+f.vy*f.vy<1&&f.speed>1){const a=Math.random()*6.2832;f.vx=Math.cos(a)*f.speed;f.vy=Math.sin(a)*f.speed}   // one that was standing still sets off
  let sl=f.slowT>0?.6:1;
  try{const H=BEHAVE[f.key];if(H&&H.fast){const k=H.fast(f);if(k>0&&k<5)sl*=k}}catch(e){}
  f.kx=f.kx||0;f.ky=f.ky||0;
  f.x+=(f.vx*sl+f.kx)*DT;f.y+=(f.vy*sl+f.ky)*DT;
  if(f.x<f.r){f.x=f.r;f.vx=Math.abs(f.vx);if(f.kx<0)f.kx=-f.kx;m.events.push({k:'wall',x:0,y:f.y,nx:1,ny:0,i:f.i})}
  else if(f.x>AW-f.r){f.x=AW-f.r;f.vx=-Math.abs(f.vx);if(f.kx>0)f.kx=-f.kx;m.events.push({k:'wall',x:AW,y:f.y,nx:-1,ny:0,i:f.i})}
  if(f.y<f.r){f.y=f.r;f.vy=Math.abs(f.vy);if(f.ky<0)f.ky=-f.ky;m.events.push({k:'wall',x:f.x,y:0,nx:0,ny:1,i:f.i})}
  else if(f.y>AW-f.r){f.y=AW-f.r;f.vy=-Math.abs(f.vy);if(f.ky>0)f.ky=-f.ky;m.events.push({k:'wall',x:f.x,y:AW,nx:0,ny:-1,i:f.i})}
  f.kx*=KICK_KEEP;f.ky*=KICK_KEEP;
  f.ang+=(f.spin||0)*(f.spdMul||1)*(f.dir||1)*(f.slowT>0?.6:1)*DT;
  if(typeof f.aim==='number'){let d=Math.atan2(f.vy,f.vx)-f.aim;d=Math.atan2(Math.sin(d),Math.cos(d));f.aim+=Math.max(-3.5*DT,Math.min(3.5*DT,d))}
}
function frame(ts){
  const dt=Math.min(.05,(ts-last)/1000||0);last=ts;
  if(mode==='fight'&&match&&!match.over){fps.n++;fps.t+=dt;if(dt>.034)fps.slow++;if(dt>.02)fps.drop++;keepUp(dt)}
  fit();
  const playing=mode==='fight'||mode==='duel'||mode==='replay',pace=mode==='replay'?rspeed:speed;
  if(!boardReady()&&!playing)addBot();
  netT+=dt;
  if(Net.on()&&!playing&&!pinnedDay&&netT>15){netT=0;refreshNet()}                 // one house climb per frame, never during a fight
  if(Net.on()&&!playing&&!pinnedDay&&mode!=='ready'&&Net.pending()&&Net.verifyStep(6,onVerdict))ladderChanged();
  // The automatic video opens with a stretch that is cut off (brawl-video.js). During it the same round is played ahead,
  // fast and silent, so that no effect, number or letter is drawn for the first time on camera; then the real round is put back.
  const warm=!!(window.Broadcast&&Broadcast.warming)&&mode==='duel'&&!!duel&&!duel.done&&duel.seed!==undefined;
  if(warm&&!rehearsal&&match){rehearsal=match;match=createMatch(duel.a,duel.b,duel.seed);hush=true;acc=0}
  else if(!warm&&rehearsal){match=rehearsal;rehearsal=null;hush=false;stageReset();floats.length=0;sparks.length=0;rings.length=0;bolts.length=0;shake=0;overFor=0;acc=0}
  if(match&&(mode==='make'||playing)){
    acc+=dt*(rehearsal?6:playing?pace:1)*(match.pace||1);      // match.pace: the fight's own stages run it faster (STAGES in brawl-sim.js)
    let n=0;
    while(acc>=DT&&n<10){snap(match);if(match.over)coast(match);else match.step();onEvents(match.events);acc-=DT;n++}
    if(n===10)acc=0;
    lerpA=acc/DT;stageAt[1]+=dt;chaosAt[1]+=dt;upClock+=dt;
    FX.rate=!playing||pace<=1?1:pace===2?.75:.55;       // at higher speeds each moment throws fewer sparks, so the arena stays readable
    if(mode!=='ready')FX.ambient(match,dt);
    if(match.over&&!rehearsal){
      overFor+=dt;
      // how long a finished fight stays on screen: half a second longer since Build 82, so the loser is seen to fall apart
      // (the user: "wait a half a second longer before going to the upgrade screen after someone dies at the end of a round")
      if(mode==='make'&&overFor>1.7)practice();
      else if(mode==='fight'&&overFor>1.5)fightDone();
      else if(mode==='duel'&&!duel.done&&overFor>1.7)duelDone();
      else if(mode==='replay'&&overFor>1.9)endReplay();
    }
  }
  if(!(match&&(mode==='make'||playing)))lerpA=1;
  for(let i=floats.length-1;i>=0;i--){const f=floats[i];f.life-=dt;f.y-=28*dt;if(f.life<=0)floats.splice(i,1)}
  FX.update(dt);
  for(let i=bolts.length-1;i>=0;i--){bolts[i].life-=dt;if(bolts[i].life<=0)bolts.splice(i,1)}
  shake*=.78;if(shake<.3)shake=0;                       // while effects are off (FX.off) only a knockout shakes the arena: see onEvents
  if(mode!=='ready')draw();                             // the arena is hidden behind the matchup
  hud();
  if(mode==='fight'||mode==='replay')furniture(dt);
  if(!booted){booted=true;try{document.body.classList.remove('loading');const sp=document.getElementById('splash');if(sp&&sp.parentNode)sp.parentNode.removeChild(sp)}catch(e){}}     // the first picture is drawn: the loading screen goes
  if(window.Broadcast&&Broadcast.onFrame)Broadcast.onFrame(dt);
  requestAnimationFrame(frame);
}

// ----- the climb -----
function begin(m,youSide,label,isLoud){
  match=m;you=youSide;loud=isLoud;overFor=0;acc=0;stageReset();floats.length=0;sparks.length=0;rings.length=0;bolts.length=0;
  $('round').textContent=label;setNames();
  try{if(typeof warmFighters==='function')warmFighters(m)}catch(e){}      // their pictures are made now, not in the fight's first frame
}
function practice(){begin(createMatch(myBuild(),rival(1,Math.random),newSeed()),-1,'Practice',false)}
// Stepping out of a climb (the user, 2026-12-25: "When in a game, you should be able to back out to the main menu/abandon.
// And just return when you click begin the climb"). The Menu plate puts the climb aside, exactly where it stands (a fight
// half fought stays half fought), and shows the fighter's own page; its button then reads "Return to the climb". Making
// a different fighter abandons the climb: a climb that has not ended cannot go on the ladder (its proof must end in a
// loss, see Climb.checker), so nothing of it is kept.
const sameAway=()=>!!(away&&run&&away.key===me.key&&away.str===me.str);
function leaveClimb(){
  if(!run||!(mode==='ready'||mode==='fight'||mode==='pick'))return;
  away={mode,match,key:me.key,str:me.str};
  log('tap',{a:'menu',m:mode,v:run.rung});
  mode='make';step=3;tip=null;render();practice();
}
function backToClimb(){
  const a=away;away=null;
  if(!a||!run)return;
  audioOn();mode=a.mode;
  begin(a.match,0,'Rung '+run.rung,true);
  render();
}
function dropClimb(){if(!away)return;log('quit',{r:run?run.rung:0,m:away.mode});away=null;run=null}
// a fighter must be named before it climbs (the user, 2026-12-25: "It should also require a name before they can begin a climb")
const named=()=>!!String(me.name||'').trim();
function needName(){
  const el=$('inName');if(!el)return;
  try{el.placeholder='Name your fighter';if(el.classList){el.classList.remove('need');void el.offsetWidth;el.classList.add('need')}el.focus()}catch(e){}
}
function startClimb(){
  if(!ready())return;
  audioOn();
  const b0=myBuild(),st=Climb.start((Math.random()*4294967296)>>>0,me.key,me.str,me.size,b0.name,b0.color);
  run={st,rung:1,build:st.build,rival:null,shield:0,life:0,t0:Date.now()};
  log('run',{k:me.key,s:me.str,z:me.size,n:run.build.name,c:run.build.color,best,today:today.cleared});
  nextFight();
}
// Before every fight the two fighters stand in the arena and the scroll shows the matchup; the fight starts on a tap.
// The rules of a climb (lives, the shield, draws) live in Climb, in brawl-proof.js; run mirrors its state.
// Lives are shown as hearts: one for each loss the climb can still take, and an outline for each one lost.
const HEART='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5C5.5 16 3 12.6 3 9.2 3 6.6 5 4.6 7.5 4.6c1.8 0 3.3.9 4.5 2.6 1.2-1.7 2.7-2.6 4.5-2.6C19 4.6 21 6.6 21 9.2c0 3.4-2.5 6.8-9 11.3z"/></svg>';
const SHIELD='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2l7.5 2.6v5.6c0 4.4-3 7.9-7.5 9.6-4.5-1.7-7.5-5.2-7.5-9.6V5.8z"/></svg>';
function hearts(){
  if(!run||!run.st)return '';
  const have=run.st.over?0:run.life+1,of=LIVES+(run.st.gotLife?1:0);
  let h='';for(let i=0;i<Math.max(have,of);i++)h+='<i class="'+(i<have?'on':'off')+'">'+HEART+'</i>';
  const up=mode==='fight'&&run.armed;                   // the shield, raised for the fight being played
  if(up)h+='<i class="sh">'+SHIELD+'</i>';
  return '<span class="hearts" role="img" aria-label="'+have+(have===1?' life':' lives')+' left'+(up?', shield raised':'')+'">'+h+'</span>';
}
function nextFight(note){
  const st=run.st;
  run.rival=pickRival(st);run.opts=st.opts.slice();run.faces=null;run.seed=st.fseed;run.armed=false;run.note=note||'';tip=null;
  run.rung=st.rung;run.shield=st.shield;run.life=st.life;
  // (no line saying how much longer the rung's fights are: the user asked for "Rung 2: both fighters have +10% health." to go, Build 124)
  if(st.earned==='shield'||st.earned==='both')run.note+=(run.note?' ':'')+'You have earned a shield.';
  if(st.earned==='life'||st.earned==='both')run.note+=(run.note?' ':'')+'You have earned another life.';
  mode='ready';
  begin(createMatch(run.build,run.rival,run.seed),0,'Rung '+run.rung,true);
  render();
}
// j = which of the two rivals offered is fought (0 or 1): the choice goes into the climb (Climb.choose) and so into its proof
function startFight(j){
  if(mode!=='ready')return;
  if(run.st&&run.st.opts){
    run.rival=Climb.choose(run.st,j===1?1:0);
    begin(createMatch(run.build,run.rival,run.seed),0,'Rung '+run.rung,true);
  }
  fps.n=fps.t=fps.slow=fps.drop=0;overFor=0;acc=0;
  run.last={a:copyOf(run.build),b:copyOf(run.rival),seed:run.seed,rung:run.rung,res:''};
  mode='fight';
  render();
}
// The matchup fills the screen in place of the arena: the two fighters are drawn side by side at the top of the scroll,
// each cut out of the real match that is about to start, so size, colour and extra weapons all show.
const FACE=176;
// Puts fighter i of match m on a canvas: its circle only, filling the canvas, so every picture is the same size
// whatever the fighter's own size.
function picture(el,m,i){
  const c=el.getContext('2d'),f=m.f[i],z=Math.min(el.width,el.height)/(f.r*2.06);
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,el.width,el.height);
  c.setTransform(z,0,0,z,el.width/2-f.x*z,el.height/2-f.y*z);
  drawPortrait(c,m,i);
  c.setTransform(1,0,0,1,0,0);
}
// The matchup must never need scrolling (the user, Build 127, at rung 9 with two rows of upgrades and the shield button:
// "I shouldn't ever have to scroll the whole page here"). So when it is taller than the scroll it is drawn tighter, a
// step at a time (classes t1 to t4 in brawl.css: smaller pictures, discs, gaps and lettering), until it fits.
function fitReady(){
  const P=$('panel');
  try{
    if(!P.classList)return;
    P.classList.remove('t1','t2','t3','t4');
    for(const t of ['t1','t2','t3','t4']){if(P.scrollHeight<=P.clientHeight+1)break;P.classList.add(t)}
  }catch(e){}
}
// The matchup's three pictures: you (0) and the two rivals offered (1, 2), each drawn from a fighter standing in a match
// of its own, made once a matchup and kept (run.faces).
function faces(){
  const P=$('panel');
  if(!P.querySelectorAll||!run||!run.opts)return;
  if(!run.faces)run.faces=[run.build,run.opts[0],run.opts[1]].map(b=>{try{const m=createMatch(b,makeBuild(b.key,-1,1),7),f=m.f[0];f.x=AW/2;f.y=AW/2;f.ang=-.6;return m}catch(e){return null}});
  for(const el of P.querySelectorAll('canvas[data-face]')){
    const m=run.faces[+el.dataset.face];
    if(!m)continue;
    try{picture(el,m,0)}catch(e){}
  }
}
// Since Build 123 the matchup offers two rivals and the player chooses (the user, 2026-12-24: "the choice between two
// enemy fighters each round"; of the layouts shown they took this one). Your own card across the top: picture and name
// at the left, health, damage and speed and your upgrades at the right. Under it a card for each rival, laid out the
// same way down the page, each number marked against your own (crimson and an up arrow where the rival is ahead of
// you, green and a down arrow where it is behind), its upgrades, and its own Fight button: one tap chooses and fights.
function readyBody(){
  const a=run.build,O=run.opts||[run.rival,run.rival],st=b=>[Math.round(effHp(b)),Math.round(effDmg(b)*100),Math.round(effSpd(b)*100)],s0=st(a),U=['','%','%'],L=['Health','Damage','Speed'];
  const rows=(b,mine)=>st(b).map((v,k)=>`<div class="cmp"><i>${L[k]}</i><b class="${mine?'':v>s0[k]?'up':v<s0[k]?'dn':''}">${v}${U[k]}${mine?'':v>s0[k]?' ▲':v<s0[k]?' ▼':''}</b></div>`).join('');
  const card=(b,j)=>`<div class="optc"><div class="pic" data-act="tip" data-side="${j+1}" data-key="desc"><canvas data-face="${j+1}" width="${FACE}" height="${FACE}"></canvas></div><small>${b.owner?esc(b.owner):'House'}</small><b class="nm">${typeOf(b)}</b>`+
    rows(b,false)+`<div class="chips">${chips(b,j+1,true)}</div><button type="button" id="btnFight${j?'2':''}" class="go" data-act="fight" data-i="${j}">Fight</button></div>`;
  // the rung large, as a title (the user: "rung 2 should be more prominent"); no "Choose your rival" under it, and the
  // hearts under your own fighter's name (Build 128: "Hearts should maybe go below master knight. And remove choose your rival")
  return `<h2 class="ph rungh">Rung ${run.rung}</h2>`+
    (run.note?`<p class="ps note">${run.note}</p>`:'')+
    `<div class="mecard"><div class="mewho"><canvas data-face="0" width="${FACE}" height="${FACE}"></canvas><small>${esc(a.name)}</small><b class="nm">${typeOf(a)}</b><span class="mehearts">${hearts()}</span></div><div class="mestat">${rows(a,true)}<div class="chips">${chips(a,0,true)}</div></div></div>`+
    (run.shield>0?`<button type="button" id="btnArm" class="arm" data-act="arm" aria-pressed="${run.armed}">${run.armed?'Shield raised: lose this fight and keep your lives':'Raise your shield for this fight'}</button>`:'')+
    `<div class="opts">${card(O[0],0)}${card(O[1],1)}</div>`+tipLine(a,O[0],O[1]);
}
function fightDone(){
  const left=f=>+Math.max(0,f.hp/f.max).toFixed(2);
  const st=run.st,draw=!!match.draw,won=!draw&&match.winner===0,rung=st.rung,wasArmed=run.armed&&st.shield>0;
  const next=Climb.settle(st,match,run.armed);
  const saved=st.last==='shield'||st.last==='life'?st.last:'';
  run.shield=st.shield;run.life=st.life;
  if(run.last)run.last.res=draw?'a draw':won?'you won':'you lost';
  log('fight',{pk:st.log.length?st.log[st.log.length-1][3]|0:0,r:rung,win:won?1:0,dr:draw?1:0,sh:wasArmed?1:0,saved,t:+match.t.toFixed(1),hp:[left(match.f[0]),left(match.f[1])],seed:run.seed,sp:speed,
    fps:fps.t>0?Math.round(fps.n/fps.t):0,slow:fps.slow,drop:fps.drop,rs:rscale,me:logBuild(run.build),vs:Object.assign(logBuild(run.rival),{o:run.rival.owner||''})});
  if(draw){                                               // both fell at once: nobody wins, nothing is spent, a new rival steps up
    sfx('bell',.9,.8,true);
    nextFight('A draw: you both fell at once. A new rival steps up.');
    return;
  }
  if(won){
    if(next!=='pick'){nextFight();return}                  // nothing left to take: just keep climbing
    choice=st.choice.slice();tip=null;
    mode='pick';
    sfx('bell',.8,1,true);
  }else if(saved){
    sfx('bell',.9,.8,true);
    nextFight(saved==='shield'?'Your shield held. A new rival steps up.':'You lost a life. A new rival steps up.');
    return;
  }else{
    mode='over';
    sfx('door',.9,1,true);
    const cleared=st.cleared;
    run.record=cleared>best;
    if(run.record){best=cleared;try{localStorage.setItem('brawl.best',String(best))}catch(e){}}
    if(cleared>today.cleared){
      today={date:dayKey(),cleared,key:me.key,str:me.str,size:me.size,name:run.build.name,color:run.build.color,ups:run.build.ups.slice()};
      try{localStorage.setItem('brawl.today2',JSON.stringify(today))}catch(e){}
    }
    if(cleared>(myBest.f[me.key]?myBest.f[me.key].cleared:0)){      // a new best with this class today goes to the shared ladder, with its proof
      myBest.f[me.key]={cleared,key:me.key,str:me.str,size:me.size,name:run.build.name,color:run.build.color,ups:run.build.ups.slice(),seed:st.seed,proof:Climb.proof(st)};
      try{localStorage.setItem('brawl.mine',JSON.stringify(myBest))}catch(e){}
      Net.pushClimb(myBest.date,myBest.f[me.key]);
    }
    log('end',{cleared,rec:run.record?1:0,best,by:run.rival.key,o:run.rival.owner||'',secs:Math.round((Date.now()-run.t0)/1000),players:Net.others().length});
  }
  render();
}

// ----- today's duel: the top two on the ladder, one round (DUEL_WINS; best of three before Build 121) -----
// In the video the two sides must be told apart at a glance. When their colours are close, the second fighter wears a
// warm colour against a cool one, or a cool colour against a warm one, for the duel only.
// ---------- the colour wheel ----------
// The user: "for the color picker let's have a circle color wheel that you can put your finger on and choose your
// precise color, and on the left of it you see your unit that changes color in real time". One disc holds every colour
// a fighter can be: the way round is the hue; from the middle out it runs from white to the full colour (at 55% of the
// radius) and on to a deep shade at the rim. The fighter beside it is redrawn as the finger moves; the practice fight
// above restarts in the new colour when the finger lifts. It replaced thirty fixed swatches (Build 72).
// Build 73: the wheel is a ring and the fighter sits in the middle of it, so the colour under the finger and the fighter
// wearing it are one object (the user: "the way the color wheel and unit are presented could be better visually, no
// extra words"). Across the ring, from its inner edge outwards: white, the full colour, a deep shade.
// Build 87: the ring holds eighteen colours and no others. The user: "let's make the color wheel actually restricted to
// a limited number of colors that are more palatable". Fourteen hues round the ring, each a rich, slightly muted paint
// that suits the stone, then bone, steel, charcoal and umber. The ring is cut into eighteen equal pieces; the finger
// picks the piece it is over. A fighter saved in some other colour is moved to the nearest of these when the page opens.
const WHEEL=588,WHEEL_IN=.54;
const WHEEL_COLS=['#c23a31','#d9562b','#e08a2c','#dcb13a','#93aa3c','#4f9a4a','#2f9a82','#2f9bb0','#4a8fd4','#4063c8','#6a57c8','#9753c2','#bf4f9e','#de6787',
  '#e6dfcf','#7f8a96','#3b4048','#8a5b3b'];
function hsvHex(h,s,v){
  h=((h%360)+360)%360/60;const i=Math.floor(h),f=h-i,p=v*(1-s),q=v*(1-s*f),t=v*(1-s*(1-f)),c=[[v,t,p],[q,v,p],[p,v,t],[p,q,v],[t,p,v],[v,p,q]][i%6];
  return '#'+c.map(x=>Math.round(Math.min(1,Math.max(0,x))*255).toString(16).padStart(2,'0')).join('');
}
// which piece of the ring a point is over: nx, ny measured from its middle; piece 0 is centred at the top
function wheelAt(nx,ny){const n=WHEEL_COLS.length;return ((Math.round((Math.atan2(ny,nx)+Math.PI/2)/(Math.PI*2/n))%n)+n)%n}
function wheelHex(nx,ny){return WHEEL_COLS[wheelAt(nx,ny)]}
// the ring's colour nearest to any colour
function wheelNear(hex){
  const v=parseInt(String(hex).slice(1),16),r=v>>16&255,g=v>>8&255,b=v&255;let best=0,bd=1e9;
  WHEEL_COLS.forEach((c,i)=>{const w=parseInt(c.slice(1),16),d=(r-(w>>16&255))**2+(g-(w>>8&255))**2+(b-(w&255))**2;if(d<bd){bd=d;best=i}});
  return best;
}
let wheelArt=null,wheelBusy=false,wheelDown=false;
function wheelDraw(){
  const el=$('wheel');if(!el||!el.getContext)return;
  try{
    const c=el.getContext('2d'),S=WHEEL,R0=S/2-12;
    const n=WHEEL_COLS.length,step=Math.PI*2/n,gap=.022,piece=(i,grow)=>{
      const a0=-Math.PI/2+(i-.5)*step+gap,a1=-Math.PI/2+(i+.5)*step-gap;
      c.beginPath();c.arc(S/2,S/2,R0+grow,a0,a1);c.arc(S/2,S/2,R0*WHEEL_IN-grow,a1,a0,true);c.closePath();
    };
    c.clearRect(0,0,S,S);
    c.fillStyle='rgba(9,11,13,.92)';c.beginPath();c.arc(S/2,S/2,R0+4,0,6.2832);c.arc(S/2,S/2,R0*WHEEL_IN-4,0,6.2832,true);c.fill('evenodd');   // the ring's dark bed shows between the pieces
    for(let i=0;i<n;i++){c.fillStyle=WHEEL_COLS[i];piece(i,0);c.fill()}
    // the hollow the fighter stands in
    const hole=c.createRadialGradient(S/2,S/2,R0*WHEEL_IN*.55,S/2,S/2,R0*WHEEL_IN);hole.addColorStop(0,'rgba(20,23,26,.0)');hole.addColorStop(.8,'rgba(20,23,26,.16)');hole.addColorStop(1,'rgba(9,11,13,.5)');
    c.fillStyle=hole;c.beginPath();c.arc(S/2,S/2,R0*WHEEL_IN-4,0,6.2832);c.fill();
    const col=myBuild().color,at=WHEEL_COLS.indexOf(String(col).toLowerCase());      // the piece in use is ringed in white
    if(at>=0){
      c.lineJoin='round';
      c.strokeStyle='#090b0d';c.lineWidth=13;piece(at,3);c.stroke();
      c.fillStyle=WHEEL_COLS[at];piece(at,3);c.fill();
      c.strokeStyle='#fff';c.lineWidth=6;piece(at,3);c.stroke();
    }
  }catch(e){}
}
// your fighter, beside the wheel, in the colour under your finger
function wheelFace(){
  const el=$('wheelFace');if(!el||!el.getContext)return;
  try{const m=createMatch(myBuild(),makeBuild(me.key,-1,1),7),f=m.f[0];f.x=AW/2;f.y=AW/2;f.ang=-.6;picture(el,m,0)}catch(e){}
}
function wheelPick(e){
  const el=$('wheel');if(!el||!el.getBoundingClientRect)return;
  const b=el.getBoundingClientRect(),k=WHEEL/(WHEEL/2-12)/2,nx=((e.clientX-b.left)/b.width*2-1)*k,ny=((e.clientY-b.top)/b.height*2-1)*k;
  if(Math.hypot(nx,ny)<WHEEL_IN*.8)return;
  me.hex=wheelHex(nx,ny);me.colorSet=true;
  if(wheelBusy)return;
  wheelBusy=true;requestAnimationFrame(()=>{wheelBusy=false;wheelDraw();wheelFace()});
}
function hueOf(hex){
  const r=parseInt(hex.slice(1,3),16)/255,g=parseInt(hex.slice(3,5),16)/255,b=parseInt(hex.slice(5,7),16)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;
  if(d<.12)return -1;                                   // grey, white or black: no hue to speak of
  const h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;
  return (h*60+360)%360;
}
function apart(a,b){
  if(!okColor(a.color)||!okColor(b.color))return;
  const ha=hueOf(a.color),hb=hueOf(b.color),gap=ha<0||hb<0?(ha<0&&hb<0?0:180):Math.min(Math.abs(ha-hb),360-Math.abs(ha-hb));
  if(gap<70)b.color=ha>=150&&ha<=300?'#e0662b':'#3f8fd1';
}
// Build 121: the duel is ONE round (DUEL_WINS), at three times the rung's health. The user, on what YouTube showed (people
// watch 16 to 27 s of a video whatever its length): "25-50 seconds rounds mostly", with the stages (STAGES in brawl-sim.js)
// to end every fight inside that; and "let's start with 1.5x" (the health of Build 107's doubled duel, times 1.5).
const DUEL_LONG=3,DUEL_WINS=1;
function startDuel(){
  const r=duelPair();
  if(!boardReady()||r.length<2)return;
  audioOn();
  const da=rebuild(r[0].e),db=rebuild(r[1].e);
  apart(da,db);
  // The duel is fought as on the highest rung both of them stood on (longer fights higher up), and then at DUEL_LONG times
  // that health. Two fighters who have both climbed hit far harder than a house rival of the same rung: a round between
  // a 17-rung Gunner and a 17-rung Ninja lasted 9 seconds. The user, on that video: "This fight is too short. How can we
  // make these type of fights naturally longer. Should be like twice as long maybe." Measured over 66 pairs of climbed
  // fighters: 13.6 s a round before, 25 s at twice the health. (Build 107. The rung is only how the rules are told the
  // health: see lenOf in brawl-sim.js.)
  da.lv=db.lv=Math.round((lenOf(Math.min(r[0].cleared,r[1].cleared)+1)*DUEL_LONG-1)/LV_GROW)+1;
  duel={a:da,b:db,you:r[0].you?0:r[1].you?1:-1,who:[owner(r[0]),owner(r[1])],score:[0,0],round:1,done:false};
  mode='duel';duelRound();
  log('duel',{a:logBuild(duel.a),b:logBuild(duel.b),who:duel.who,you:duel.you,rec:window.Broadcast&&Broadcast.stats&&Broadcast.stats().state!=='idle'?1:0});
}
function duelRound(){
  duel.tries=(duel.tries||0)+1;
  const seed=daySeed([dayKey(),duel.a.key,duel.a.ups.join('.'),duel.b.key,duel.b.ups.join('.'),duel.tries].join('|'))&0x7fffffff;
  duel.seed=seed;
  begin(createMatch(duel.a,duel.b,seed),duel.you,DUEL_WINS>1?'Today’s duel · round '+duel.round:'Today’s duel',true);render();
}
function duelDone(){
  if(match.draw){duelRound();return}                      // a double knockout settles nothing: the round is fought again
  duel.score[match.winner]++;
  if(duel.score[match.winner]>=DUEL_WINS){duel.done=true;duel.winner=match.winner;log('duelend',{score:duel.score,win:duel.winner});if(window.Broadcast&&Broadcast.finish)Broadcast.finish();sfx('toll',1,1,true);sfx('coins',.8,1,true);render()}
  else{duel.round++;duelRound()}
}

// ----- panel -----
const head=(n,title)=>`<p class="stepn">${n}</p><h2 class="ph">${title}</h2>`;
const card=(id,act,data,title,text,dot,tag)=>`<button type="button" class="card" id="${id}" data-act="${act}" ${data}>${dot?`<i style="background:${dot}"></i>`:''}<span><b>${title}${tag?`<em>${tag}</em>`:''}</b><small>${text}</small></span></button>`;
// What an upgrade does, in words. Momentum's own line only says "fast fighters", so here it is worked out for the fighter
// in hand: what it gives at that fighter's speed right now. (Kept in this file: a change to the rules files resets the ladder.)
// adding = the card offers one more copy; mine = it is the player's own fighter.
// Numbers a player reads. Nine upgrades follow the rung (LV_GROW in brawl-sim.js), which turned their wording into "13.6%
// of your health" and "the first 6.6 seconds". The user: "some upgrades are now really weird numbers that feel arbitrary we
// should at least make them seem more normal". So for those nine what is shown is rounded: a whole number from 5 up, the
// nearest half below that. The rules keep the exact value: this is wording only, and not in a rules file.
const plainNums=t=>String(t).replace(/\d+\.\d+/g,x=>{const v=+x;return String(v>=5?Math.round(v):Math.max(.5,Math.round(v*2)/2))});
function upLine(b,id,adding,mine){
  // the numbers of some upgrades follow the rung (fights are longer higher up: LV_GROW in brawl-sim.js), so the words
  // are for the rung of the fight in hand, or of the next one when an upgrade is being chosen
  if(id!=='momentum'){const t=upText(b,id,run&&run.st&&!run.st.over?run.st.rung+(run.st.choice?1:0):1);return id!=='sig'&&UPGRADES[id]&&UPGRADES[id].at?plainNums(t):t}
  const n=b.ups.filter(x=>x==='momentum').length+(adding?1:0),sp=FIGHTERS[b.key].speed*effSpd(b),k=Math.min(.5,Math.max(0,1.1*(sp/170-1))),pct=Math.round(k*n*100),top=50*n;
  const who=mine?(n>1?'With two, yours':'Yours'):(n>1?'With two, this one':'This one');
  if(pct<1){
    let need=0;for(let j=1;j<=4&&!need;j++)if(FIGHTERS[b.key].speed*b.spd*Math.max(.4,1+(b.as||0)+.2*j)>170*1.01)need=j;
    return 'Faster fighters hit harder. '+(mine?'Yours is':'This one is')+' too slow: it gives nothing'+(adding&&need?' until you take Faster'+(need>1?' '+['','','twice','three times','four times'][need]:''):' at this speed')+'.';
  }
  return 'Faster fighters hit harder. '+who+' now: +'+pct+'% damage'+(pct>=top?', the most it gives.':' (most: +'+top+'%).');
}
// an upgrade card: a stripe and an icon in its kind's colour, and the kind named beside the title
// the same card for the first upgrade, on the second tap of making a fighter (the user: "Make the initial upgrade look
// like the other upgrades")
const startCard=(b,id,i)=>{const K=kindOf(id);return `<button type="button" class="card up" id="str-${i}" data-act="str" data-i="${i}" style="--k:${K.col}"><i class="ic">${kindIcon(K)}</i><span><b>${upName(b,id)}<em class="kd">${K.label}</em></b><small>${upLine(b,id,true,true)}</small></span></button>`};
const upCard=(b,id,n)=>{const K=kindOf(id);return `<button type="button" class="card up" id="up-${id}" data-act="up" data-key="${id}" style="--k:${K.col}"><i class="ic">${kindIcon(K)}</i><span><b>${upName(b,id)}<em class="kd">${K.label}</em>${n?`<em>have ${n}</em>`:''}</b><small>${upLine(b,id,true,true)}</small></span></button>`};
function makeBody(){
  if(step===0&&browse){
    return `<h2 class="ph">Choose your champion</h2>`+   // no count above the title: the user asked for "83 fighters" to go (Build 78)
      `<div class="roster">`+ROSTER.map(k=>`<button type="button" class="pick" id="pk-${k}" data-act="weapon" data-key="${k}"><canvas width="${THUMB}" height="${THUMB}" data-thumb="${k}"></canvas><span>${FIGHTERS[k].name}</span></button>`).join('')+`</div>`+
      `<button type="button" id="btnFew" class="opt" data-act="few"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>Three at a time</button>`;
  }
  if(step===0){
    const offer=[0,1,2].map(i=>deck[(deckAt+i)%deck.length]);
    return `<h2 class="ph">Choose your champion</h2>`+   // no count above the title: the user asked for "83 fighters" to go (Build 78)
      offer.map(k=>`<button type="button" class="card face" id="wp-${k}" data-act="weapon" data-key="${k}"><canvas width="${THUMB}" height="${THUMB}" data-thumb="${k}" aria-hidden="true"></canvas><span><b>${FIGHTERS[k].name}</b><small>${FIGHTERS[k].desc}</small></span></button>`).join('')+
      `<div class="pair"><button type="button" id="btnOthers" class="opt" data-act="others"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4v5h-5"/></svg>Three others</button>`+
      `<button type="button" id="btnAll" class="opt" data-act="all"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1"/></svg>All ${ROSTER.length}</button></div>`;
  }
  const what=`<p class="ps what"><b>${FIGHTERS[me.key].name}.</b> ${FIGHTERS[me.key].desc}</p>`;
  if(step===1)return `<h2 class="ph">Pick its first upgrade</h2>`+what+
    starts(me.key).map((id,i)=>startCard(makeBuild(me.key,-1,1),id,i)).join('')+
    `<button type="button" id="btnBack" class="quiet" data-act="back">Back</button>`;
  return `<h2 class="ph">Name your ${typeOf(myBuild())}</h2>`+
    `<input id="inName" type="text" maxlength="12" autocomplete="off" autocapitalize="words" spellcheck="false" aria-label="Fighter name" placeholder="${FIGHTERS[me.key].name}" value="${esc(me.name)}">`+
    `<div class="hue"><canvas id="wheel" width="${WHEEL}" height="${WHEEL}" role="img" aria-label="Colour wheel: touch it to choose your fighter's colour"></canvas><canvas id="wheelFace" width="300" height="300" aria-hidden="true"></canvas></div>`+
    `<button type="button" id="btnStart" class="go${named()||sameAway()?'':' wait'}" data-act="start">${sameAway()?'Return to the climb':'Begin the climb'}</button>`+
    `<button type="button" id="btnNew" class="alt" data-act="new">Make a different fighter</button>`;
}
const CROWN='<svg class="crown" viewBox="0 0 20 16" width="19" height="15" role="img" aria-label="1"><path d="M3 14.5h14l1.8-10-5 3.8L10 1.5 6.2 8.3l-5-3.8z" fill="#c9a45c" stroke="#3c280f" stroke-width="1.3" stroke-linejoin="round"/></svg>';
const CHANNEL='https://www.youtube.com/@playduelking';
function boardBody(){
  const rows=standings(),pair=[],seen=new Set();
  for(const r of rows){if(seen.has(r.who))continue;seen.add(r.who);pair.push(r);if(pair.length===2)break}
  const row=(r,i)=>{
    const b=rebuild(r.e);
    return `<li class="${r.you?'me':''}${pair.includes(r)?' in':''}"><span class="rk">${i?i+1:CROWN}</span><canvas class="un" width="${UNIT}" height="${UNIT}" data-unit="${b.key}" data-col="${okColor(b.color)?b.color:FIGHTERS[b.key].color}" aria-hidden="true"></canvas>`+
      `<span class="nm"><b>${typeOf(b)}</b><small>${r.you?esc(b.name)+' · you':r.player?esc(b.name):'house fighter'}</small></span><span class="rg">${r.cleared}</span></li>`;
  };
  // The duel is not played here: it is fought once, when the day ends, and shown in the video. The way out of the
  // ladder is the Back plate in the footer.
  // one line above the list, no more (the user: "too much text at the top of the leader board"): what the ladder is for,
  // or, while it is still loading, that it is loading. The top two are marked in the list itself.
  const wait=!boardReady()?'Setting up today’s ladder…':Net.on()&&!Net.ok?'Connecting to today’s ladder…':'';
  return `<h2 class="ph">Today’s ladder</h2>`+
    `<p class="ps" id="duelNote">${wait||`The top two fight in <a href="${CHANNEL}" target="_blank" rel="noopener">the next video</a>.`}</p>`+
    (boardReady()?`<ol class="lb">`+rows.slice(0,80).map(row).join('')+`</ol>`:'')+
    `<p class="credit"><a href="credits.html">Credits</a></p>`;      // the art's licences ask for their makers to be named: this is the way to that page (it was at the foot of every screen until Build 121)
}
function duelBody(){
  // kept short so the arena has the screen; the fighters' names are already above the health bars
  const t=[typeOf(duel.a),typeOf(duel.b)];
  return `<p class="stepn">Today’s duel · ${DUEL_WINS>1?'best of three':'one round'}</p>`+
    `<p class="duelrow"><span>${t[0]}<small>${esc(duel.who[0])}</small></span><b>${duel.score[0]} – ${duel.score[1]}</b><span>${t[1]}<small>${esc(duel.who[1])}</small></span></p>`+
    (duel.done?`<h2 class="ph">${t[duel.winner]} is today’s Duel King</h2>`+
      `<button type="button" id="btnToBoard" class="go" data-act="board">Back to the ladder</button>`
      :`<button type="button" id="btnLeave" class="quiet" data-act="board">Leave the duel</button>`);
}
function render(){
  const P=$('panel'),B=document.body;
  if(B&&B.dataset){B.dataset.grid=mode==='make'&&step===0&&browse?'1':'0';B.dataset.mode=mode}                 // the stylesheet gives the arena more room while a fight is on
  $('btnSpeed').hidden=!(mode==='fight'||mode==='duel'||mode==='ready'||mode==='replay');
  $('btnBoard').hidden=!(mode==='make'||mode==='over'||mode==='board');
  $('lnkVideos').hidden=!(mode==='make'||mode==='over'||mode==='board');   // the channel link only where you are between runs
  $('btnSound').hidden=mode==='pick';                                      // the upgrade screen has no footer but the replay mark
  $('lives').innerHTML=mode==='fight'||mode==='replay'||mode==='over'?hearts():'';      // under the rung, between the two health bars
  $('btnReplay').hidden=!canReplay();                                      // a small round mark in the corner, beside the sound one
  { const show=mode==='fight'||mode==='replay';try{$('stg').hidden=!show;$('ups').hidden=!show}catch(e){} }      // the stage track and the upgrade tiles, as in the videos
  $('btnMenu').hidden=!(run&&(mode==='ready'||mode==='fight'||mode==='pick'));          // the way out of a climb, back to the fighter's page
  $('btnBoard').textContent=mode==='board'?'Back':'Ladder';          // the same plate opens the ladder and leaves it
  const SH=$('sheet');SH.hidden=mode!=='pick';
  if(mode==='pick'){SH.innerHTML=sheetBody();portraits()}else if(SH.innerHTML)SH.innerHTML='';
  if(mode==='make'){P.innerHTML=makeBody();if(step===0)thumbsFill();if(step===3){wheelDraw();wheelFace()}}
  else if(mode==='board'){P.innerHTML=boardBody();unitsFill()}
  else if(mode==='duel')P.innerHTML=duelBody();
  else if(mode==='ready'){P.innerHTML=readyBody();faces();fitReady()}
  else if(mode==='fight'){
    P.innerHTML=`<p class="ps"><b>You, ${typeOf(run.build)}:</b> ${summary(run.build)}</p><p class="ps"><b>${whose(run.rival)}:</b> ${FIGHTERS[run.rival.key].desc}${run.rival.ups.length?' ('+summary(run.rival)+')':''}</p>`;
  }else if(mode==='pick'){
    const have=id=>{let n=0;for(const x of run.build.ups)if(x===id)n++;return n};
    P.innerHTML=head('Rung '+run.rung+' cleared '+hearts(),'Choose an upgrade')+
      choice.map(id=>upCard(run.build,id,have(id))).join('');
    portraits();
  }else if(mode==='replay'){
    const L=run.last;
    P.innerHTML=`<p class="ps"><b>Replay of rung ${L.rung}:</b> ${L.res}.</p><button type="button" id="btnDone" class="go" data-act="endreplay">Done</button>`;
  }else{
    const cleared=run.rung-1;
    P.innerHTML=`<h2 class="ph">${cleared?'Your '+typeOf(run.build)+' climbed '+cleared+' rung'+(cleared>1?'s':''):'Out on the first rung'}</h2>`+
      `<p class="ps">${run.record?'New best. ':'Your best is '+best+'. '}Beaten by ${run.rival.owner?'':'a '}${whose(run.rival)}.</p>`+
      `<p class="ps" id="goal">${goalLine()}</p>`+
      `<button type="button" id="btnAgain" class="go" data-act="start">Climb again</button>`+
      `<button type="button" id="btnNew" class="alt" data-act="new">Make a different fighter</button>`;
  }
}
// Small portraits for the grid of every fighter: each is drawn once, from a real fighter standing in the arena, and kept.
const THUMB=132,thumbs={};
let thumbBusy=false;
function thumbMake(key){
  const cv2=document.createElement('canvas');cv2.width=cv2.height=THUMB;
  try{
    const m=createMatch(makeBuild(key,-1,1),makeBuild(key,-1,1),7),f=m.f[0];
    f.x=AW/2;f.y=AW/2;f.ang=-.6;
    picture(cv2,m,0);
  }catch(e){}
  return cv2;
}
function thumbsFill(){
  if(thumbBusy)return;
  thumbBusy=true;
  const go=()=>{
    const list=$('panel').querySelectorAll?$('panel').querySelectorAll('canvas[data-thumb]'):[];
    let made=0,left=0;
    for(const el of list){
      const k=el.dataset.thumb;
      if(el.dataset.done)continue;
      if(!thumbs[k]){if(made>=6){left++;continue}thumbs[k]=thumbMake(k);made++}
      try{el.getContext('2d').drawImage(thumbs[k],0,0)}catch(e){}
      el.dataset.done='1';
    }
    if(left&&mode==='make'&&step===0)requestAnimationFrame(go);else thumbBusy=false;
  };
  go();
}
// The ladder's small pictures: each fighter's ball and emblem in its own colour (the user: "Make the icon that's just
// color in the ladder right now the actual unit there like just the circle and icon part"). Made a few a frame and kept,
// since the ladder is redrawn whenever a new climb arrives.
const UNIT=84,units={};
let unitBusy=false;
function unitsFill(){
  if(unitBusy)return;
  unitBusy=true;
  const go=()=>{
    const list=$('panel').querySelectorAll?$('panel').querySelectorAll('canvas[data-unit]'):[];
    let made=0,left=0;
    for(const el of list){
      if(el.dataset.done)continue;
      const k=el.dataset.unit,c=el.dataset.col,id=k+c;
      if(!units[id]){
        if(made>=3){left++;continue}
        const cv2=document.createElement('canvas');cv2.width=cv2.height=UNIT;
        try{const m=createMatch(makeBuild(k,-1,1,'',c),makeBuild(k,-1,1),7),f=m.f[0];f.x=AW/2;f.y=AW/2;f.ang=-.6;picture(cv2,m,0)}catch(e){}
        units[id]=cv2;made++;
      }
      try{el.getContext('2d').drawImage(units[id],0,0)}catch(e){}
      el.dataset.done='1';
    }
    if(left&&mode==='board')requestAnimationFrame(go);else unitBusy=false;
  };
  go();
}
// Your own fighter, drawn from the real thing (colour, size, extra weapons and all), on every canvas marked data-me.
function portraits(){
  const P=$('sheet');
  if(!P.querySelectorAll||!run)return;
  for(const el of P.querySelectorAll('canvas[data-me]')){
    try{
      const m=createMatch(run.build,makeBuild(run.build.key,-1,1),7),f=m.f[0];
      f.x=AW/2;f.y=AW/2;f.ang=-.6;
      picture(el,m,0);
    }catch(e){}
  }
}
// Your fighter, shown above the three choices on the upgrade screen: its picture and name, what its class does, its
// four numbers, and the upgrades it has (tap one to read it). Nothing else.
function sheetBody(){
  const b=run.build,F=FIGHTERS[b.key],stat=(v,label)=>`<span><b>${v}</b><i>${label}</i></span>`;
  const on=tip&&tip.side===0&&allUps(b).includes(tip.id)?tip.id:'';
  return `<div class="shtop"><canvas data-me width="176" height="176" aria-hidden="true"></canvas><div><h2>${typeOf(b)}</h2><p>${F.desc}</p></div></div>`+
    `<div class="stats">`+stat(Math.round(effHp(b)),'Health')+stat(Math.round(effDmg(b)*100)+'%','Damage')+stat(Math.round(effSpd(b)*100)+'%','Speed')+`</div>`+
    (allUps(b).length?'':`<p class="shl">No upgrades yet</p>`)+   // no heading over the tags: the user asked for "Your upgrades · tap to read" to go (Build 76)
    (allUps(b).length?`<div class="chips">${chips(b,0,false)}</div>`:'')+
    (on?`<p class="shtip" id="tipLine"><b>${upName(b,on)}</b> ${upLine(b,on,false,true)}</p>`:'');
}
function save(){try{localStorage.setItem('brawl.fighter',JSON.stringify(me))}catch(e){}}
const onTap=e=>{
  const b=e.target.closest('[data-act]');
  if(!b||b.disabled)return;
  const act=b.dataset.act;
  audioOn();sfx(UI_SFX[act]||'click',1,1,true);
  if(act!=='start'&&act!=='up'&&act!=='fight'&&act!=='tip')log('tap',{a:act,m:mode,v:b.dataset.key||b.dataset.i||''});
  if(act==='weapon'){if(!FIGHTERS[b.dataset.key])return;dropClimb();me.key=b.dataset.key;if(!me.colorSet)me.color=PALETTE.indexOf(FIGHTERS[me.key].color);step=1;save();render();practice()}
  else if(act==='others'){deckAt=(deckAt+3)%deck.length;render()}
  else if(act==='all'){browse=true;render()}
  else if(act==='few'){browse=false;render()}
  else if(act==='str'){dropClimb();me.str=+b.dataset.i;me.size=1;step=3;save();render();practice()}   // no size step: Medium, and on to the name
  else if(act==='back'){step=Math.max(0,step-1);render()}
  else if(act==='col'){me.color=+b.dataset.i;me.colorSet=true;save();render();practice()}
  else if(act==='new'){dropClimb();mode='make';step=0;me.str=-1;me.size=-1;deck=shuffled(ROSTER);deckAt=0;save();render();practice()}
  else if(act==='start'){
    if(mode==='make'&&sameAway()){backToClimb();return}
    if(mode==='make'&&!named()){needName();return}
    away=null;startClimb();
  }
  else if(act==='fight')startFight(+b.dataset.i||0);
  else if(act==='tip'){const side=+b.dataset.side,id=b.dataset.key;tip=tip&&tip.side===side&&tip.id===id?null:{side,id};if(mode==='ready'||mode==='pick')render()}
  else if(act==='endreplay')endReplay();
  else if(act==='arm'){if(mode==='ready'&&run.shield>0){run.armed=!run.armed;render()}}
  else if(act==='up'){
    if(mode!=='pick'||!choice.includes(b.dataset.key))return;
    log('pick',{r:run.rung,of:choice,got:b.dataset.key});
    if(Climb.pick(run.st,choice.indexOf(b.dataset.key))){run.last=null;nextFight()}       // the matchup after a pick is a new page: no replay there
  }
  // no button asks for these three any more: the automatic video and the tests start and leave a duel through them
  else if(act==='duel')startDuel();
  else if(act==='recduel'){if(window.Broadcast&&Broadcast.start)Broadcast.start();startDuel()}
  else if(act==='board'){mode='board';render()}
  else if(act==='closeboard'){mode=backTo;render();if(mode==='make')practice()}
};
$('panel').addEventListener('click',onTap);
// the colour wheel follows the finger; the choice is kept, and the practice fight restarted in it, when the finger lifts
$('panel').addEventListener('pointerdown',e=>{if(!e.target||e.target.id!=='wheel')return;wheelDown=true;try{e.target.setPointerCapture(e.pointerId)}catch(x){}if(e.preventDefault)e.preventDefault();audioOn();wheelPick(e)});
$('panel').addEventListener('pointermove',e=>{if(wheelDown&&e.target&&e.target.id==='wheel')wheelPick(e)});
for(const ev of ['pointerup','pointercancel'])$('panel').addEventListener(ev,()=>{if(!wheelDown)return;wheelDown=false;save();sfx('click',1,1,true);if(mode==='make')practice()});
$('sheet').addEventListener('click',onTap);
$('panel').addEventListener('input',e=>{
  // typing must not rebuild the panel, or the keyboard would close on every letter
  if(e.target.id!=='inName')return;
  me.name=cleanName(e.target.value);
  try{const bs=$('btnStart');if(bs&&bs.classList)bs.classList.toggle('wait',!named()&&!sameAway());if(e.target.classList)e.target.classList.remove('need')}catch(x){}
  if(match&&mode==='make'){match.f[0].label=shownName();setNames()}
  save();
});
document.addEventListener('contextmenu',e=>{if(!e.target.closest('input'))e.preventDefault()});
// No zooming, ever. The stylesheet already asks for this; some phones still zoom on a quick double tap, so the second
// tap of a pair is swallowed here and passed on as a plain click to whatever control was under it.
let lastTap=0;
document.addEventListener('touchend',e=>{
  const now=Date.now(),quick=now-lastTap<350;
  lastTap=now;
  if(!quick||e.target.closest('input,textarea,video'))return;
  e.preventDefault();
  const c=e.target.closest('button,a,[data-act]');
  if(c&&!c.disabled)c.click();
},{passive:false});
for(const ev of ['gesturestart','gesturechange','dblclick'])document.addEventListener(ev,e=>e.preventDefault());
$('btnBoard').addEventListener('click',()=>{
  if(mode==='board'){audioOn();sfx('page',1,1,true);log('tap',{a:'closeboard',m:mode,v:'foot'});mode=backTo;render();if(mode==='make')practice();return}
  if(mode!=='make'&&mode!=='over')return;audioOn();sfx('open',1,1,true);log('tap',{a:'ladder',m:mode});backTo=mode;mode='board';render()});
$('btnSpeed').addEventListener('click',()=>{sfx('click',1,1,true);
  if(mode==='replay'){rspeed=RSPEEDS[(RSPEEDS.indexOf(rspeed)+1)%RSPEEDS.length];showSpeed();log('tap',{a:'rspeed',v:rspeed});return}
  speed=speed===1?2:speed===2?4:1;$('btnSpeed').textContent='Speed '+speed+'×';try{localStorage.setItem('brawl.speed',String(speed))}catch(e){}log('tap',{a:'speed',v:speed})});
$('btnMenu').addEventListener('click',()=>{if(!run)return;audioOn();sfx('page',1,1,true);leaveClimb()});
$('btnReplay').addEventListener('click',()=>{if(!canReplay())return;audioOn();sfx('click',1,1,true);log('tap',{a:'replay',m:mode});startReplay()});
$('btnSound').addEventListener('click',()=>{muted=!muted;$('btnSound').setAttribute('aria-pressed',String(!muted));if(!muted){audioOn();sfx('click',1,1,true)}log('tap',{a:'sound',v:muted?0:1})});

board.date=today.date=myBest.date=dayKey();
// Raise LADDER_RESET to wipe the ladder, today's climb and the best record on every device, once, the next time it loads.
// The player's fighter and speed setting are kept.
// (Not when the rules it last ran are ones this page still reads, brawl-legacy.js: then today's climbs still count.)
const LADDER_RESET='1:'+RULES;
try{
  const was=localStorage.getItem('brawl.reset')||'';
  if(was!==LADDER_RESET&&typeof Legacy!=='undefined'&&Legacy.has(was.slice(2))&&was.slice(0,2)==='1:')localStorage.setItem('brawl.reset',LADDER_RESET);
  if(localStorage.getItem('brawl.reset')!==LADDER_RESET){
    ['brawl.board2','brawl.today2','brawl.best','brawl.mine'].forEach(k=>localStorage.removeItem(k));
    localStorage.setItem('brawl.reset',LADDER_RESET);
  }
}catch(e){}
try{
  const v=parseInt(localStorage.getItem('brawl.best'),10);if(Number.isFinite(v)&&v>0)best=v;
  const sp=parseInt(localStorage.getItem('brawl.speed'),10);if([1,2,4].includes(sp)){speed=sp;$('btnSpeed').textContent='Speed '+speed+'×'}
  const s=JSON.parse(localStorage.getItem('brawl.fighter'));
  if(s&&FIGHTERS[s.key]&&[0,1,2].includes(s.str)&&[0,1,2].includes(s.size)&&s.color>=-1&&s.color<PALETTE.length){
    me={key:s.key,str:s.str,size:1,name:cleanName(s.name),color:s.color|0,colorSet:!!s.colorSet,hex:okColor(s.hex)?s.hex:''};
    step=3;                                   // a returning player goes straight to their fighter
  }
  const okEntry=x=>x&&FIGHTERS[x.key]&&[0,1,2].includes(x.str)&&x.size===1&&Array.isArray(x.ups)&&x.ups.length<80&&Number.isInteger(x.cleared)&&x.cleared>=0;
  const bd=JSON.parse(localStorage.getItem('brawl.board2'));
  if(bd&&bd.date===board.date&&Array.isArray(bd.bots)&&bd.bots.length===BOTS&&bd.bots.every(okEntry))board=bd;
  const td=JSON.parse(localStorage.getItem('brawl.today2'));
  if(td&&td.date===today.date&&okEntry(td))today={date:td.date,cleared:td.cleared,key:td.key,str:td.str,size:td.size,name:Names.safe(td.name,FIGHTERS[td.key].name),color:okColor(td.color)?td.color:FIGHTERS[td.key].color,ups:td.ups};
  const mn=JSON.parse(localStorage.getItem('brawl.mine'));
  if(mn&&mn.date===myBest.date&&mn.f&&typeof mn.f==='object')for(const k of Object.keys(mn.f).slice(0,200)){
    const x=mn.f[k];
    if(okEntry(x)&&x.key===k&&x.cleared>0)myBest.f[k]={cleared:x.cleared,key:k,str:x.str,size:x.size,name:Names.safe(x.name,FIGHTERS[k].name),color:okColor(x.color)?x.color:FIGHTERS[k].color,ups:x.ups,seed:x.seed>>>0,proof:typeof x.proof==='string'?x.proof:''};
  }
}catch(e){}
if(!me.colorSet)me.color=PALETTE.indexOf(FIGHTERS[me.key].color);
if(okColor(me.hex)&&!WHEEL_COLS.includes(me.hex.toLowerCase()))me.hex=WHEEL_COLS[wheelNear(me.hex)];
deck=shuffled(ROSTER);
Net.init();
// ----- the automatic daily video -----
// tools/duel-video.js opens the page as ?video=YYYY-MM-DD in a browser nobody is watching. The page then reads that
// day's ladder, plays every climb's proof again and keeps only those that pass (whatever NET.proof says), and records
// the duel between the best fighters of the top two players. What happened is left in window.__duel for the tool:
// state 'done' (with the file and the words for the title), 'skip' (nothing worth posting) or 'error'.
const VIDEO=(()=>{try{const m=/[?&]video=(\d{4}-\d{2}-\d{2})(?:&|$)/.exec(location.search||'');return m?m[1]:''}catch(e){return ''}})();
const VIDEO_MIN=(()=>{try{const m=/[?&]min=(\d)(?:&|$)/.exec(location.search||'');return m?+m[1]:1}catch(e){return 1}})();   // real players the duel needs
async function autoVideo(day){
  const out=window.__duel={state:'starting',day,rules:RULES,build:BUILD};
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  try{
    pinnedDay=day;Net.strict=true;Net.id='';
    board={date:day,bots:[]};today={date:day,cleared:0};myBest={date:day,f:{}};
    while(!boardReady())addBot();
    out.state='reading';
    for(let k=0;k<4&&!Net.ok;k++){await Net.pull(day);if(!Net.ok)await wait(1500)}
    if(!Net.ok)throw new Error('the ladder could not be read');
    out.state='checking';
    while(Net.pending()){Net.verifyStep(40);await wait(0)}
    Net.settle();
    out.entries=Net.all.length;out.rejected=Net.rejected();
    const pair=duelPair(),real=pair.filter(r=>r.player).length;
    out.players=new Set(Net.rows.map(p=>p.id)).size;
    if(pair.length<2||real<VIDEO_MIN){out.state='skip';out.reason=real+' proven player'+(real===1?'':'s')+' in the top two that day; '+VIDEO_MIN+' needed';return}
    if(!(window.Broadcast&&Broadcast.supported&&Broadcast.supported()))throw new Error('this browser cannot record');
    out.state='sound';
    muted=false;audioOn();
    for(let k=0;k<100&&!sfxBuf;k++){audioOn();await wait(100)}
    out.sound=!!sfxBuf&&!!actx&&actx.state==='running';
    out.state='recording';
    window.__duelFile=null;
    Broadcast.clap=true;                                // a flash and a beep at the start, for lining sound up with picture
    Broadcast.start();startDuel();
    for(let k=0;k<3000&&!window.__duelFile;k++)await wait(100);
    const f=window.__duelFile;
    if(!f||!f.ok)throw new Error('the recording came out empty'+(f&&f.note?' ('+f.note+')':''));
    const t=[typeOf(duel.a),typeOf(duel.b)],w=duel.winner;
    out.file={name:f.name,type:f.type,size:f.blob.size,secs:f.secs,cut:!!f.cut,clap:Broadcast.CLAP};
    try{out.slow=Broadcast.stats().slow}catch(e){}
    out.duel={a:t[0],b:t[1],who:duel.who.slice(),winner:w,score:duel.score.slice(),rungs:[pair[0].cleared,pair[1].cleared],house:[!pair[0].player,!pair[1].player]};
    out.state='done';
  }catch(e){out.state='error';out.reason=String(e&&e.message||e)}
}
// hands the recorded file to the tool a slice at a time, as base64 text
window.__duelSlice=async(from,to)=>{
  const b=window.__duelFile&&window.__duelFile.blob;if(!b)return '';
  const u=new Uint8Array(await b.slice(from,to).arrayBuffer());let s='';
  for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));
  return btoa(s);
};
if(Net.on()&&!VIDEO){
  refreshNet();
  for(const k of Object.keys(myBest.f))if(myBest.f[k].proof)Net.pushClimb(myBest.date,myBest.f[k]);     // in case it never arrived (it cannot be sent twice)
}
// the play log: opening, leaving and coming back, and anything that goes wrong
const openedAt=Date.now();let errs=0;
const ENGINE=(()=>{try{const u=navigator.userAgent||'';return /Firefox\//.test(u)?'gecko':/AppleWebKit/.test(u)&&!/Chrome\/|Chromium\/|Edg\//.test(u)?'webkit':'blink'}catch(e){return ''}})();
// Where the visit came from: a ?src= tag on the link that was followed (playduelking.com/?src=yt) and the site that linked
// here, by name only, never the address of the page. `first` is how this browser arrived the first time, kept for later
// visits. The tag is then taken off the address bar, so a player who shares the address does not pass it on.
const SRC=(()=>{try{const m=/[?&]src=([a-z0-9_-]{1,16})(?:&|$)/i.exec(location.search||'');return m?m[1].toLowerCase():''}catch(e){return ''}})();
const REF=(()=>{try{const own=String(location.hostname||'').replace(/^www\./,''),h=document.referrer?new URL(document.referrer).hostname.replace(/^www\./,''):'';return h&&h!==own?h.slice(0,40):''}catch(e){return ''}})();
let FIRST=SRC||REF||'direct';
try{const was=localStorage.getItem('brawl.src');if(was)FIRST=was;else localStorage.setItem('brawl.src',FIRST)}catch(e){}
try{if(SRC&&history.replaceState){const q=location.search.replace(/([?&])src=[^&]*(&|$)/i,(m,a,b)=>b?a:'');history.replaceState(null,'',location.pathname+q+location.hash)}}catch(e){}
log('open',{ld:(()=>{try{return Math.round(performance.now())}catch(e){return 0}})(),b:BUILD,ru:RULES,eng:ENGINE,w:window.innerWidth||0,h:window.innerHeight||0,dpr:+(window.devicePixelRatio||1).toFixed(2),touch:'ontouchstart' in window?1:0,back:step===3?1:0,f:me.key,best,today:today.cleared,src:SRC,ref:REF,first:FIRST});
document.addEventListener('visibilitychange',()=>log(document.hidden?'hide':'show',{m:mode,r:run?run.rung:0,secs:Math.round((Date.now()-openedAt)/1000),fights:fightNo}));
if(window.addEventListener){
  window.addEventListener('error',ev=>{if(errs++<10)log('err',{m:String(ev.message).slice(0,200),f:String(ev.filename||'').split('/').pop().slice(0,40),l:ev.lineno|0,c:ev.colno|0,mode})});
  window.addEventListener('unhandledrejection',ev=>{if(errs++<10)log('err',{m:String(ev.reason&&ev.reason.message||ev.reason).slice(0,200),mode})});
}
sfxFetch();
render();practice();
requestAnimationFrame(frame);
if(VIDEO)autoVideo(VIDEO);
