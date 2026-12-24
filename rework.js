// The rework review page (rework.html). The owner and a friend rated every fighter 1 to 10 for its idea, look, sound and
// mechanics (2026-12-24; the marks are in rework-data.js). The owner then asked: "create a page that reworks everything
// based on the scores. I'll manually select from many options for the sound ... And show our scores by each one for our
// review. Base new mechanics informed by what we rated positively, same with the other aspects." and "Don't change clear
// winners."
// So: the reworked fighters are in brawl-pack21.js to brawl-pack29.js, which only this page loads (the game, its rules
// and its ladder are untouched). Each replaces a fighter's row, behaviour and drawing under the SAME key and describes
// what it changed in REWORK[key] = {idea, look, sound, mech, weak}. The page shows one fighter at a time in a real fight
// with sound, both raters' marks beside each part, what changed, a choice of sounds for each of its moments
// (rework-sfx.js: RW_SFX[key][sound name] = {concept, when}; RW_CONCEPTS[id] = {file, opts:[{id, label, v:[start, length], g}]}),
// and three verdicts per changed part: keep the new, keep the old, try again. "Now in the game" loads the page again
// without the rework (rework.html?old=1), at the same fighter.
// Marks are kept on the device (localStorage "dk.rework1") and written to the play log as `rework1` entries:
//   log/<UTC day>/<player id>/<auto id> = {t, e:'rework1', d:'{"k":"<key>","i":"yes|no|redo|","v":..,"s":..,"m":..,"n":"<note>","p":{"<sound name>":"<option id>"}}'}
// The fight and sound code is the rating page's (rate.js), which is the game's.
// The page is not linked from the game and asks search engines not to list it.
(function(){
  'use strict';
  const $=id=>document.getElementById(id);
  const cv=$('cv'),ctx=cv.getContext('2d'),A=AW;
  const fx={floats:[],sparks:[],rings:[],bolts:[],live:true},floats=fx.floats,bolts=fx.bolts;
  const Q=new URLSearchParams(location.search),OLD=Q.get('old')==='1';
  const SC=typeof RW_SCORES!=='undefined'?RW_SCORES:{},RW=typeof REWORK!=='undefined'?REWORK:{},OLDNAME=window.RW_OLDNAME||{},KEEP=typeof RW_KEEP!=='undefined'?RW_KEEP:[];
  // every fighter but the clear winners: the reworked ones first, lowest marks first
  const avg=k=>SC[k]?SC[k].c.reduce((a,b)=>a+b,0)/4:9;
  const UNITS=ROSTER.filter(k=>!KEEP.includes(k)&&(Q.get('all')==='1'||RW[k]||(typeof RW_SFX!=='undefined'&&RW_SFX[k]))).sort((a,b)=>avg(a)-avg(b));
  if(!UNITS.length)UNITS.push(...ROSTER.filter(k=>!KEEP.includes(k)));
  let m=null,acc=0,last=0,slow=false,overFor=0,seed=(Date.now()%9000)+17,shake=0,index=0,wins=[0,0],counted=false;
  let store={r:{},vs:'',up:false};
  const STORE='dk.rework1',LOGAS='rework1';
  try{const s=JSON.parse(localStorage.getItem(STORE)||'null');if(s&&typeof s==='object')store=Object.assign(store,s);if(!store.r||typeof store.r!=='object')store.r={}}catch(err){}
  const keep=()=>{try{localStorage.setItem(STORE,JSON.stringify(store))}catch(err){}};
  if(store.vs&&!FIGHTERS[store.vs])store.vs='';
  // the rival: the one chosen, or (nothing chosen) another fighter drawn at random for each fight
  function rivalFor(key){
    if(store.vs&&store.vs!==key)return store.vs;
    for(let n=0;n<20;n++){const k=UNITS[(Math.random()*UNITS.length)|0];if(k!==key)return k}
    return key==='blade'?'mace':'blade';
  }

  // ----- what the game's page does for an event besides the effect: the number or word, the lightning, the shake -----
  // (as in effects.js, copied from brawl-app.js, which cannot be loaded here because it starts the game)
  function say(x,y,txt,col,big){
    txt=String(txt);
    const q=/^([-+−])(\d+)(!?)$/.exec(txt),num=!!q,size=num?(q[1]==='+'?12:big?19:14):big?13:11,h=size*1.15;
    x+=(Math.random()-.5)*(num?16:6);y-=26;
    if(num&&!big){
      for(const f of floats)if(f.num&&!f.big&&f.sign===q[1]&&f.life>.5&&Math.abs(f.x-x)<34&&Math.abs(f.y-y)<34){f.v+=+q[2];f.txt=f.sign+f.v;f.w=f.txt.length*size*.62+4;f.life=.8;return}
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
    if(floats.length<40)floats.push({x,y,txt,life:.8,col,big,num,sign:num?q[1]:'',v:num?+q[2]:0,w,h});
  }
  function bolt(x,y,x2,y2,n,jag,life){
    const pts=[[x,y]];
    for(let k=1;k<n;k++){const u=k/n;pts.push([x+(x2-x)*u+(Math.random()-.5)*jag,y+(y2-y)*u+(Math.random()-.5)*jag])}
    pts.push([x2,y2]);if(bolts.length<24)bolts.push({pts,life});
    return pts;
  }
  FX.say=say;FX.kick=n=>{shake=Math.max(shake,n)};FX.calm=false;FX.all=true;

  // ----- sound -----
  // The game's way of playing sound (brawl-app.js: one file of takes laid end to end, a slice played per sound), with
  // the game's one file (SFX, brawl-sfx.js), which has held the new units' sounds too since Build 113. Sound starts at the first tap: a browser will not let a page make sound before one.
  const BANKS=[];
  if(typeof SFX!=='undefined'&&typeof SFX_FILE!=='undefined')BANKS.push({map:SFX,url:SFX_FILE,lead:typeof SFX_LEAD!=='undefined'?SFX_LEAD:.03,raw:null,buf:null,busy:false});
  let actx=null,bus=null,voices=0,stale=false,quiet=false;const sndLast={},sndPrev={};
  function decodeAll(){
    if(!actx)return;
    for(const B of BANKS){
      if(B.buf||B.busy||!B.raw)continue;
      B.busy=true;const c=actx,ok=b=>{if(c===actx)B.buf=b;B.busy=false},no=()=>{B.busy=false};
      try{const p=actx.decodeAudioData(B.raw.slice(0),ok,no);if(p&&p.catch)p.catch(()=>{})}catch(err){no()}
    }
  }
  function fetchSounds(){for(const B of BANKS){try{fetch(B.url).then(r=>r&&r.ok?r.arrayBuffer():null).then(b=>{if(b){B.raw=b;decodeAll()}}).catch(()=>{})}catch(err){}}}
  function audioOn(){
    if(store.mute)return;
    try{
      if(actx&&stale){const old=actx;actx=null;bus=null;voices=0;for(const B of BANKS){B.buf=null;B.busy=false}try{const p=old.close();if(p&&p.catch)p.catch(()=>{})}catch(err){}}
      stale=false;
      if(!actx){actx=new (window.AudioContext||window.webkitAudioContext)();const c=actx;c.onstatechange=()=>{if(c===actx&&c.state==='interrupted')stale=true;paintSound()}}
      if(actx.state!=='running'){const p=actx.resume();if(p&&p.then)p.then(paintSound,()=>{})}
    }catch(err){actx=null}
    decodeAll();paintSound();
  }
  function out(){
    if(!bus){bus=actx.createGain();bus.gain.value=.9;try{const c=actx.createDynamicsCompressor();c.threshold.value=-14;c.knee.value=10;c.ratio.value=5;c.attack.value=.003;c.release.value=.2;bus.connect(c);c.connect(actx.destination)}catch(err){bus.connect(actx.destination)}}
    return bus;
  }
  // ----- the candidates: each concept's takes are one small file, fetched when a fighter that uses it is shown -----
  const sndHeard={};                                       // sndHeard[fighter key][sound name] = how often it was asked for (how the sound slots are listed)
  const CON=typeof RW_CONCEPTS!=='undefined'?RW_CONCEPTS:{},SLOT=typeof RW_SFX!=='undefined'?RW_SFX:{};
  function bank(C){
    if(!C||C.buf||C.busy)return;
    if(C.raw){if(!actx)return;C.busy=true;const c=actx,ok=b=>{if(c===actx)C.buf=b;C.busy=false},no=()=>{C.busy=false};try{const p=actx.decodeAudioData(C.raw.slice(0),ok,no);if(p&&p.catch)p.catch(()=>{})}catch(err){no()}return}
    if(C.asked)return;C.asked=true;
    try{fetch(C.file).then(r=>r&&r.ok?r.arrayBuffer():null).then(b=>{if(b){C.raw=b;bank(C)}else C.asked=false}).catch(()=>{C.asked=false})}catch(err){C.asked=false}
  }
  const own=name=>{const k=UNITS[index];return SLOT[k]&&SLOT[k][name]?k:''};
  function warm(key){const S=SLOT[key];if(S)for(const n in S)bank(CON[S[n].concept])}
  // the take chosen for this fighter's sound: {C, o} or null (null = what the game plays)
  function pickOf(key,name){
    const S=SLOT[key]&&SLOT[key][name];if(!S)return null;
    const C=CON[S.concept];if(!C||!C.opts||!C.opts.length)return null;
    const r=store.r[key],id=r&&r.p&&r.p[name];
    let o=id?C.opts.find(q=>q.id===id):null;
    if(!o&&!BANKS.some(b=>b.map[name]))o=C.opts[0];      // a sound the game does not have yet: the first candidate until one is chosen
    return o?{C,o}:null;
  }
  function playCand(P,vol,rate){
    const C=P.C,o=P.o;bank(C);
    if(store.mute||quiet||!actx||actx.state!=='running'||document.hidden||!C.buf)return;
    const now=actx.currentTime,tag='c:'+o.id;
    if(now-(sndLast[tag]||-9)<(o.gap||.06)||voices>=10)return;
    sndLast[tag]=now;
    try{
      const src=actx.createBufferSource(),gn=actx.createGain();
      src.buffer=C.buf;src.playbackRate.value=Math.max(.4,Math.min(2.5,(rate||1)*(1+(Math.random()-.5)*.08)*(slow?.8:1)));
      gn.gain.value=Math.min(1.3,(vol==null?1:vol)*(o.g||1));
      src.connect(gn);gn.connect(out());
      voices++;src.onended=()=>{voices=Math.max(0,voices-1)};
      const lead=C.lead==null?.03:C.lead;
      src.start(now,Math.max(0,o.v[0]-lead),o.v[1]+lead*2);
    }catch(err){}
  }
  // the picker's own button: hear the choice now
  function playPick(key,name,vol){const P=pickOf(key,name);if(P)setTimeout(()=>playCand(P,vol,1),P.C.buf?0:400);else sfx(name,vol,1)}
  const sndStats={asked:{},played:{},missing:{}};          // for checking by script: what was asked for, what played, names in no file
  function sfx(name,vol,rate,key){
    if(!name)return;
    if(key){const H=sndHeard[key]||(sndHeard[key]={});H[name]=(H[name]||0)+1;const P=pickOf(key,name);if(P){playCand(P,vol,rate);return}}
    let B=null,S=null;for(const b of BANKS)if(b.map[name]){B=b;S=b.map[name];break}
    sndStats.asked[name]=(sndStats.asked[name]||0)+1;if(!S)sndStats.missing[name]=1;
    if(store.mute||quiet||!actx||actx.state!=='running'||document.hidden)return;
    if(!S||!B.buf)return;
    const now=actx.currentTime;
    if(now-(sndLast[name]||-9)<S.gap||voices>=10)return;
    sndLast[name]=now;sndStats.played[name]=(sndStats.played[name]||0)+1;
    let k=(Math.random()*S.v.length)|0;if(S.v.length>1&&k===sndPrev[name])k=(k+1)%S.v.length;sndPrev[name]=k;
    const v=S.v[k];
    try{
      const src=actx.createBufferSource(),gn=actx.createGain();
      src.buffer=B.buf;src.playbackRate.value=Math.max(.4,Math.min(2.5,(rate||1)*(1+(Math.random()-.5)*.12)*(slow?.8:1)));
      gn.gain.value=Math.min(1.3,(vol==null?1:vol)*S.g);
      src.connect(gn);gn.connect(out());
      voices++;src.onended=()=>{voices=Math.max(0,voices-1)};
      src.start(now,Math.max(0,v[0]-B.lead),v[1]+B.lead*2);
    }catch(err){}
  }
  // Who sounds like what among the fighters already in the game: a copy of HIT_KINDS, HIT_VOL and SHOT_SFX in
  // brawl-app.js (which cannot be loaded here because it starts the game). A new unit uses its own row's sfx.
  const HIT_KINDS={slash:'blade leech pirate',katana:'samurai',dagger:'twin',axe:'fury viking mimic',heavy:'mace jugger',punch:'spikes jester blaster',
    slam:'ghost snow drum medusa tornado tide fisher',metal:'spartan smith railgun',clunk:'clock engineer emperor gladiator',
    thorn:'bramble cactus archer',goo:'spider plague',buzz:'chainsaw',sting:'bees',
    touch:'painter pharaoh comet beacon',glass:'wizard',soft:'mirror',wood:'necro','':'miner volcano tesla magnet'};
  const HIT_SFX={};for(const snd in HIT_KINDS)for(const k of HIT_KINDS[snd].split(' '))HIT_SFX[k]=snd;
  const HIT_VOL={archer:.7,blaster:.8},SHOT_SFX={blaster:'gun',cowboy:'revolver',railgun:'rail',archer:'loose',wizard:'cast',pirate:'whoosh',tide:'wave',engineer:'gun'},SHOT_VOICE={engineer:[.6,1.15]};
  const LOUD_SHOT={gun:1,revolver:1,rail:1,rifle:1,cannon:1,mg:1,launch:1};
  function hitSound(e){
    if(e.ind){sfx('tick',.6);return}
    const own=FIGHTERS[e.by]&&FIGHTERS[e.by].sfx,n=!OLD&&RW[e.by]&&own&&own.hit!==undefined?own.hit:e.by in HIT_SFX?HIT_SFX[e.by]:own?own.hit:undefined;
    if(n==='')return;
    sfx(n||'punch',(.5+Math.min(.5,e.dmg/45))*(HIT_VOL[e.by]||1),e.crit?.9:1,e.by);
    if(e.crit)sfx('clang',.7,1.15);
  }
  function sound(e){
    const k=e.k,key=e.i>=0&&m&&m.f[e.i]?m.f[e.i].key:'';
    if(k==='hit')hitSound(e);
    else if(k==='snd')sfx(e.n,e.v==null?.8:e.v,e.r||1,key);
    else if(k==='block')sfx('block',.8,1,own('block'));
    else if(k==='wall')sfx('wall',.6);
    else if(k==='revive')sfx('toll',1);
    else if(k==='parry')sfx('clang',.55,1.12,own('clang'));
    else if(k==='bump'){let dr=false;for(const f of m.f)if(f.key==='drum'&&f.hp>0&&Math.hypot(e.x-f.x,e.y-f.y)<f.r*.6)dr=true;sfx(dr?'drum':'soft',dr?.8:.4,1,own(dr?'drum':'soft'))}
    else if(k==='shot'){const rs=FIGHTERS[key]&&FIGHTERS[key].sfx&&FIGHTERS[key].sfx.shot,n=(!OLD&&RW[key]&&rs)||SHOT_SFX[key]||rs||'whoosh';const sv=SHOT_VOICE[key];sfx(n,sv?sv[0]:n==='loose'?.8:LOUD_SHOT[n]?.75:.6,sv?sv[1]:n==='loose'?1.2:1,key)}
    else if(k==='mine')sfx('latch',.6,1,key);
    else if(k==='boom')sfx('boom',.9,1,key);
    else if(k==='zap')sfx('zap',.55,1,key);
    else if(k==='fade')sfx('fall',.6,1,key);
    else if(k==='appear')sfx('rise',.7,1,key);
    else if(k==='pull')sfx('hum',.7,1,key);
    else if(k==='blast')sfx('thump',1,.8,key);
    else if(k==='freeze')sfx('shatter',.9,1,key);
    else if(k==='spawn')sfx('pop',.6,1,key);
    else if(k==='pop'){if(key!=='archer')sfx('tick',.5)}
    else if(k==='ko'){if(!e.draw)sfx('ko',1)}
  }
  function handle(e){
    FX.on(e,m);
    sound(e);
    const k=e.k;
    if(k==='hit')say(e.x,e.y,'-'+Math.max(1,Math.round(e.dmg))+(e.crit?'!':''),e.crit?'#ffd447':'#ff5a4f',e.crit);
    else if(k==='heal')say(e.x,e.y,'+'+Math.max(1,Math.round(e.dmg)),'#7ddc5a');
    else if(k==='block')say(e.x,e.y,'Blocked','#bcd4ff');
    else if(k==='revive')say(e.x,e.y,'Second life','#ffd447',true);
    else if(k==='zap'){
      const pts=bolt(e.x,e.y,e.x2,e.y2,6,18,.14),mid=pts[2+((Math.random()*2)|0)],a=Math.atan2(e.y2-e.y,e.x2-e.x)+(Math.random()<.5?.9:-.9),l=14+Math.random()*18;
      bolt(mid[0],mid[1],mid[0]+Math.cos(a)*l,mid[1]+Math.sin(a)*l,3,8,.1);
    }
    else if(k==='freeze')say(e.x,e.y,'Frozen','#9fe0ff',true);
    else if(k==='text'){const MU=e.i>=0&&FX.mute?FX.mute[m.f[e.i].key]:null;if(!(MU&&MU.text))say(e.x,e.y,String(e.txt),e.col||'#fff4c2',e.big)}
    else if(k==='ko')shake=9;
    else if(k==='boom')shake=Math.max(shake,4);
    else if(k==='blast')shake=Math.max(shake,3);
  }

  // ----- a fight -----
  function build(key,sig){
    const b=makeBuild(key,-1,1);
    for(let k=0;k<sig;k++)if(canTake(b,'sig'))addUpgrade(b,'sig');
    return b;
  }
  function start(){
    seed=(seed*7+13)%99991;
    m=createMatch(build(UNITS[index],store.up?3:0),build(rivalFor(UNITS[index]),0),seed+1);
    floats.length=0;bolts.length=0;shake=0;overFor=0;acc=0;counted=false;
    FX.reset(false);
    try{if(typeof warmFighters==='function')warmFighters(m)}catch(err){}
    warm(UNITS[index]);
    hudNames();
  }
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
  function step(){
    m.step();
    if(m.over)coast(m);
    for(const e of m.events)handle(e);
    m.events.length=0;
    if(m.over){
      if(!counted){counted=true;if(!m.draw)wins[m.winner]++;score()}
      overFor+=DT;if(overFor>2.6)start();
    }
  }
  function fit(c){
    const r=c.getBoundingClientRect(),dpr=Math.min(3,window.devicePixelRatio||1);
    const w=Math.max(1,Math.round(r.width*dpr)),h=Math.max(1,Math.round(r.height*dpr));
    if(c.width!==w||c.height!==h){c.width=w;c.height=h}
  }
  function draw(c,g,q,sh){
    const cw=c.width,ch=c.height,M=WALL_T+.4;
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cw,ch);
    const s=Math.min(cw/(A+M*2),ch/(A+M*2)),sx=(Math.random()-.5)*sh,sy=(Math.random()-.5)*sh;
    g.setTransform(s,0,0,s,(cw-A*s)/2+sx*s,(ch-A*s)/2+sy*s);
    drawArena(g,q,-1,fx);
  }
  function advance(sdt){
    if(m){
      acc+=sdt;let n=0;
      while(acc>=DT&&n<6){step();acc-=DT;n++}
      if(n===6)acc=0;
      FX.ambient(m,sdt);
    }
    for(let i=floats.length-1;i>=0;i--){const f=floats[i];f.life-=sdt;f.y-=28*sdt;if(f.life<=0)floats.splice(i,1)}
    FX.update(sdt);
    for(let i=bolts.length-1;i>=0;i--){bolts[i].life-=sdt;if(bolts[i].life<=0)bolts.splice(i,1)}
    shake*=.78;if(shake<.3)shake=0;
  }
  let paused=false,frameErr='';
  function frame(now){
    const dt=Math.min(.05,Math.max(0,(now-last)/1000))||0;last=now;
    if(!paused&&m){
      try{advance(dt*(slow?.25:1));fit(cv);draw(cv,ctx,m,shake);hud()}
      catch(err){if(frameErr!==err.message){frameErr=err.message;$('saved').textContent='This fighter hit an error: '+err.message;try{start()}catch(e2){paused=true}}}
    }
    requestAnimationFrame(frame);
  }

  // ----- the bars above the arena -----
  const nA=$('nA'),nB=$('nB'),hA=$('hA'),hB=$('hB'),tA=$('tA'),tB=$('tB');
  function hudNames(){
    const a=m.f[0],b=m.f[1];
    nA.textContent=FIGHTERS[a.key].name;nB.textContent=FIGHTERS[b.key].name;
    hA.style.background=a.col;hB.style.background=b.col;
  }
  function hud(){
    const a=m.f[0],b=m.f[1],pa=Math.max(0,a.hp)/a.max,pb=Math.max(0,b.hp)/b.max;
    hA.style.width=(pa*100).toFixed(1)+'%';hB.style.width=(pb*100).toFixed(1)+'%';
    tA.textContent=Math.max(0,Math.ceil(a.hp));tB.textContent=Math.max(0,Math.ceil(b.hp));
  }
  const score=()=>{$('score').textContent=wins[0]+' – '+wins[1]};

  // ----- the review -----
  // What is shown for a fighter: both raters' marks for each of the four parts, what the rework changed in that part
  // (REWORK[key], written by the rework packs), a choice of sounds for each of its moments, and the owner's verdict.
  const PARTS=[['i','Idea','idea'],['v','Look','look'],['s','Sound','sound'],['m','Mechanics','mech']];
  const savedEl=$('saved'),rowsEl=$('rows'),noteEl=$('note'),chips=[];
  const day=()=>new Date().toISOString().slice(0,10);
  const some=r=>!!(r&&(r.i||r.v||r.s||r.m||r.n||(r.p&&Object.keys(r.p).length)));
  let sendT=0,sendKey='';
  function send(key){
    const r=store.r[key]||{};
    try{if(typeof Net!=='undefined'&&Net.on()&&Net.id)Net.log(day(),LOGAS,{k:key,i:r.i||'',v:r.v||'',s:r.s||'',m:r.m||'',n:String(r.n||'').slice(0,600),p:r.p||{}})}catch(err){}
    savedEl.textContent='Saved';
  }
  function flush(){if(sendT){clearTimeout(sendT);sendT=0;send(sendKey)}}
  function later(key){if(sendT&&sendKey!==key)flush();sendKey=key;clearTimeout(sendT);sendT=setTimeout(()=>{sendT=0;send(key)},900);savedEl.textContent=''}
  const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e};
  // the moments of this fighter that make a sound, and the choices for each
  function slotsOf(key){
    const S=typeof RW_SFX!=='undefined'&&RW_SFX[key]?RW_SFX[key]:{},out=[];
    for(const name in S){const C=typeof RW_CONCEPTS!=='undefined'?RW_CONCEPTS[S[name].concept]:null;if(C&&C.opts&&C.opts.length)out.push({name,when:S[name].when||name,C})}
    return out;
  }
  function paintPart(key){
    rowsEl.innerHTML='';
    const sc=SC[key]||{},W=RW[key]||{},r=store.r[key]||{};
    PARTS.forEach((P,pi)=>{
      const box=el('div','part'),head=el('p','ph');
      head.append(el('b','',P[1]));
      if(sc.c)head.append(el('span','sc','You '+sc.c[pi]+' · Jared '+sc.j[pi]));
      box.append(head);
      const txt=W[P[2]];
      if(P[0]==='s'){
        const slots=slotsOf(key);
        if(txt)box.append(el('p','did',txt));
        if(!slots.length&&!txt)box.append(el('p','same',OLD?'':'No change.'));
        for(const S of slots){
          const row=el('div','slot');row.append(el('p','when',S.when));
          const opts=el('div','opts'),cur=(r.p&&r.p[S.name])||'';
          const mk=(id,label,title)=>{const b=el('button','',label);b.type='button';if(title)b.title=title;b.classList.toggle('on',cur===id);
            b.addEventListener('click',()=>{const g=store.r[key]||(store.r[key]={});g.p=g.p||{};if(id)g.p[S.name]=id;else delete g.p[S.name];keep();later(key);audioOn();playPick(key,S.name,1);paintPart(key);paintList()});return b};
          opts.append(mk('','Now','what the game plays now'));
          S.C.opts.forEach((o,i)=>opts.append(mk(o.id,String.fromCharCode(65+i),o.label)));
          row.append(opts);
          const chosen=S.C.opts.find(o=>o.id===cur);row.append(el('p','pick',chosen?chosen.label:'The sound the game plays now'));
          box.append(row);
        }
      }else if(txt)box.append(el('p','did',txt));
      else box.append(el('p','same',OLD?'':'No change.'));
      if(txt||(P[0]==='s'&&slotsOf(key).length)){
        const v=el('div','verdict');
        for(const [val,label] of (P[0]==='s'?[['redo','None of these fit']]:[['yes','Keep the new'],['no','Keep the old'],['redo','Try again']])){
          const b=el('button','',label);b.type='button';b.dataset.v=val;b.classList.toggle('on',r[P[0]]===val);
          b.addEventListener('click',()=>{const g=store.r[key]||(store.r[key]={});g[P[0]]=g[P[0]]===val?'':val;keep();later(key);paintPart(key);paintList()});
          v.append(b);
        }
        box.append(v);
      }
      rowsEl.append(box);
    });
    noteEl.value=r.n||'';
  }
  function paintList(){
    let n=0;
    chips.forEach((b,i)=>{const g=store.r[UNITS[i]];if(some(g)){b.dataset.v='done';n++}else delete b.dataset.v;b.classList.toggle('on',i===index)});
    $('tally').textContent=n+' of '+UNITS.length+' looked at';
  }
  noteEl.addEventListener('input',()=>{const key=UNITS[index],g=store.r[key]||(store.r[key]={});g.n=noteEl.value.slice(0,600);keep();later(key)});
  window.addEventListener('pagehide',flush);
  $('copy').addEventListener('click',()=>{
    const lines=[];
    for(const k of UNITS){const r=store.r[k];if(!some(r))continue;
      const bits=PARTS.filter(P=>r[P[0]]).map(P=>P[1].toLowerCase()+' '+r[P[0]]);
      const picks=r.p?Object.keys(r.p).map(s=>s+'='+r.p[s]):[];
      lines.push(FIGHTERS[k].name+' ('+k+'): '+bits.join(', ')+(picks.length?' | sounds '+picks.join(' '):'')+(r.n?' | '+r.n.replace(/\s+/g,' '):''))}
    const txt='Rework review 1\n'+(lines.join('\n')||'Nothing marked yet');
    const ok=()=>{$('copy').textContent='Copied';setTimeout(()=>{$('copy').textContent='Copy all my marks'},1500)};
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(ok,()=>{window.prompt('Copy:',txt)});else window.prompt('Copy:',txt);
  });

  // ----- the page -----
  const nameEl=$('name'),vsEl=$('vs'),upBtn=$('up'),slowBtn=$('slow');
  function show(i,keepHash){
    flush();
    index=(i+UNITS.length)%UNITS.length;
    const key=UNITS[index],D=FIGHTERS[key],W=RW[key]||{};
    wins=[0,0];score();frameErr='';paused=false;savedEl.textContent='';
    start();
    nameEl.innerHTML='';nameEl.append(D.name);
    const was=OLDNAME[key];
    const sm=el('small','',(was&&was!==D.name?'was '+was+' · ':'')+(index+1)+' of '+UNITS.length);nameEl.append(sm);
    $('desc').textContent=D.desc;
    $('sig').textContent=D.sig?'Its own upgrade: '+D.sig[0]+'. '+D.sig[1]+'.':'';
    $('weak').textContent=!OLD&&W.weak?W.weak:'';$('weakbox').hidden=OLD||!W.weak;$('weakbox').open=false;
    paintPart(key);paintList();
    if(!keepHash)try{history.replaceState(null,'','#'+key)}catch(err){}
  }
  (function fillVs(){
    const opt=(k,t)=>{const o=document.createElement('option');o.value=k;o.textContent=t;return o};
    vsEl.append(opt('','A random rival'));
    ROSTER.slice().sort((a,b)=>FIGHTERS[a].name<FIGHTERS[b].name?-1:1).forEach(k=>vsEl.append(opt(k,FIGHTERS[k].name)));
    vsEl.value=store.vs||'';
  })();
  // still frames, for checking art: rework.html?sheet=key,key&vs=blade&t=3,7,11&sig=0 (add &old=1 for the game's version)
  async function sheet(){
    document.body.classList.add('sheet');quiet=true;
    const keys=Q.get('sheet').split(',').filter(k=>FIGHTERS[k]),vs=FIGHTERS[Q.get('vs')]?Q.get('vs'):'blade',times=(Q.get('t')||'3,7,11').split(',').map(Number),sig=+Q.get('sig')||0,box=$('sheet'),errs=[],sd=+Q.get('seed')||4242;
    const run=(key,cells)=>{
      m=createMatch(build(key,sig),build(vs===key?'mace':vs,0),sd);
      floats.length=0;bolts.length=0;FX.reset(false);
      try{if(typeof warmFighters==='function')warmFighters(m)}catch(err){}
      let t=0;
      times.forEach((T,ci)=>{
        try{
          while(t<T&&!m.over){m.step();for(const e of m.events)handle(e);m.events.length=0;FX.ambient(m,DT);FX.update(DT);for(let i=floats.length-1;i>=0;i--){const f=floats[i];f.life-=DT;f.y-=28*DT;if(f.life<=0)floats.splice(i,1)}for(let i=bolts.length-1;i>=0;i--){bolts[i].life-=DT;if(bolts[i].life<=0)bolts.splice(i,1)}t+=DT}
          const c=cells[ci];c.width=c.height=520;draw(c,c.getContext('2d'),m,0);
        }catch(err){errs.push(key+' at '+T+'s: '+err.message)}
      });
    };
    const rows=keys.map(key=>{
      const row=el('div','row');row.append(el('b','',FIGHTERS[key].name+(sig?' +'+sig:'')+(OLD?' (now)':'')));
      const cells=times.map(()=>{const c=document.createElement('canvas');row.append(c);return c});
      box.append(row);return [key,cells];
    });
    for(const [key,cells] of rows)run(key,cells);
    await new Promise(r=>setTimeout(r,2600));
    errs.length=0;
    for(const [key,cells] of rows)run(key,cells);
    window.SHEET_ERRORS=errs;
    if(errs.length){const p=el('pre','',errs.join('\n'));p.style.color='#f66';box.prepend(p)}
    document.title=errs.length?'sheet ready with errors':'sheet ready';
  }
  if(Q.get('sheet')){sheet().catch(err=>{document.title='sheet failed';document.body.insertAdjacentHTML('afterbegin','<pre style="color:#f66">'+err.message+'</pre>')});return}
  try{if(typeof Net!=='undefined')Net.init()}catch(err){}
  const list=$('list');
  UNITS.forEach((k,i)=>{
    const b=el('button','',FIGHTERS[k].name);b.type='button';
    b.addEventListener('click',()=>{show(i);window.scrollTo({top:0,behavior:'smooth'})});
    list.appendChild(b);chips.push(b);
  });
  $('prev').addEventListener('click',()=>show(index-1));
  $('next').addEventListener('click',()=>show(index+1));
  $('next2').addEventListener('click',()=>{show(index+1);window.scrollTo({top:0,behavior:'smooth'})});
  $('again').addEventListener('click',()=>start());
  vsEl.addEventListener('change',()=>{store.vs=vsEl.value;keep();wins=[0,0];score();start()});
  // the game's version and the reworked one are two loads of this page: the switch goes to the other, at the same fighter
  const go=old=>{flush();const u=new URL(location.href);if(old)u.searchParams.set('old','1');else u.searchParams.delete('old');u.hash='#'+UNITS[index];location.href=u.toString()};
  $('vNew').classList.toggle('on',!OLD);$('vOld').classList.toggle('on',OLD);
  $('vNew').addEventListener('click',()=>{if(OLD)go(false)});$('vOld').addEventListener('click',()=>{if(!OLD)go(true)});
  const sndBtn=$('snd'),sndHint=$('sndhint');
  function paintSound(){
    if(!sndBtn)return;
    const on=!store.mute,live=on&&actx&&actx.state==='running';
    sndBtn.classList.toggle('on',on);sndBtn.setAttribute('aria-pressed',String(on));sndBtn.textContent=on?'Sound on':'Sound off';
    if(sndHint)sndHint.textContent=on&&!live?'Tap anywhere to start the sound. On an iPhone the ring switch must not be on silent.':'';
  }
  if(sndBtn)sndBtn.addEventListener('click',()=>{store.mute=!store.mute;keep();if(!store.mute){audioOn();sfx('bell',.7)}paintSound()});
  for(const ev of ['touchend','click','keydown'])document.addEventListener(ev,()=>{if(!store.mute&&(!actx||actx.state!=='running'||stale))audioOn()},true);
  document.addEventListener('visibilitychange',()=>{if(!actx)return;if(document.hidden){stale=true;return}audioOn()});
  window.addEventListener('pageshow',ev=>{if(ev.persisted&&actx)stale=true});
  fetchSounds();paintSound();
  const setUp=()=>{upBtn.classList.toggle('on',!!store.up);upBtn.setAttribute('aria-pressed',String(!!store.up))};
  upBtn.addEventListener('click',()=>{store.up=!store.up;keep();setUp();wins=[0,0];score();start()});
  slowBtn.addEventListener('click',()=>{slow=!slow;slowBtn.classList.toggle('on',slow);slowBtn.setAttribute('aria-pressed',String(slow))});
  setUp();
  const want=decodeURIComponent((location.hash||'').slice(1));
  show(Math.max(0,UNITS.indexOf(want)),true);
  window.REWORKPAGE={units:UNITS,show,old:OLD,get match(){return m},get store(){return store},sound:sndStats,heard:sndHeard};   // for checking the page by script
  requestAnimationFrame(frame);
})();
