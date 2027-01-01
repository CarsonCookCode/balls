// The sound-picking page (soundpick.html). The owner, 2026-12-31: "We need new sounds for all of the lich sounds. Give me
// a page with a bunch of options where I can decide each sound what to switch to."
// So: one fighter of the game at a time (the Lich first; Zeus and Prometheus since 2027-01-01), in a real fight with sound, and a row for each of its sound
// moments: what the game plays now, about a dozen recordings to choose from, or no sound at all. A tap plays the choice
// and the fight uses it from then on. The rows and their takes are soundpick-sfx.js (SP_UNITS, built by
// tools/soundpick-sfx.js); soundpick-lich.js gives each of the Lich's moments a name of its own (its fights are the game's).
// Choices are kept on the device (localStorage "dk.soundpick1") and written to the play log as `sndpick1` entries:
//   log/<UTC day>/<player id>/<auto id> = {t, e:'sndpick1', d:'{"k":"<fighter>","p":{"<moment>":"<take id>|off"},"n":"<note>"}'}
// (a moment that is not in p keeps the game's sound). The fight and sound code is the rework page's (rework.js), which is
// the game's. The page is not linked from the game and asks search engines not to list it.
(function(){
  'use strict';
  const $=id=>document.getElementById(id);
  const cv=$('cv'),ctx=cv.getContext('2d'),A=AW;
  const fx={floats:[],sparks:[],rings:[],bolts:[],live:true},floats=fx.floats,bolts=fx.bolts;
  const Q=new URLSearchParams(location.search),OLD=false,RW={};
  const SP=typeof SP_UNITS!=='undefined'?SP_UNITS:{},ROWS={};
  for(const u in SP){ROWS[u]={};for(const R of SP[u].rows)ROWS[u][R.id]=R}
  const UNITS=Object.keys(SP).filter(k=>FIGHTERS[k]);
  if(!UNITS.length){document.body.insertAdjacentHTML('afterbegin','<p>No sound choices have been built yet.</p>');return}
  let m=null,acc=0,last=0,slow=false,overFor=0,seed=(Date.now()%9000)+17,shake=0,index=0,wins=[0,0],counted=false;
  let store={r:{},vs:'',up:false};
  const STORE='dk.soundpick1',LOGAS='sndpick1';
  try{const s=JSON.parse(localStorage.getItem(STORE)||'null');if(s&&typeof s==='object')store=Object.assign(store,s);if(!store.r||typeof store.r!=='object')store.r={}}catch(err){}
  const keep=()=>{try{localStorage.setItem(STORE,JSON.stringify(store))}catch(err){}};
  if(store.vs&&!FIGHTERS[store.vs])store.vs='';
  // the rival: the one chosen, or (nothing chosen) another fighter drawn at random for each fight
  function rivalFor(key){
    if(store.vs&&store.vs!==key)return store.vs;
    for(let n=0;n<20;n++){const k=ROSTER[(Math.random()*ROSTER.length)|0];if(k!==key)return k}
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
    decodeAll();warm(UNITS[index]);paintSound();
  }
  function out(){
    if(!bus){bus=actx.createGain();bus.gain.value=.9;try{const c=actx.createDynamicsCompressor();c.threshold.value=-14;c.knee.value=10;c.ratio.value=5;c.attack.value=.003;c.release.value=.2;bus.connect(c);c.connect(actx.destination)}catch(err){bus.connect(actx.destination)}}
    return bus;
  }
  // ----- the candidates: each concept's takes are one small file, fetched when a fighter that uses it is shown -----
  const sndHeard={};                                       // sndHeard[fighter key][sound name] = how often the fight asked for it
  function bank(C){
    if(!C||C.buf||C.busy)return;
    if(C.raw){if(!actx)return;C.busy=true;const c=actx,ok=b=>{if(c===actx)C.buf=b;C.busy=false},no=()=>{C.busy=false};try{const p=actx.decodeAudioData(C.raw.slice(0),ok,no);if(p&&p.catch)p.catch(()=>{})}catch(err){no()}return}
    if(C.asked)return;C.asked=true;
    try{fetch(C.file).then(r=>r&&r.ok?r.arrayBuffer():null).then(b=>{if(b){C.raw=b;bank(C)}else C.asked=false}).catch(()=>{C.asked=false})}catch(err){C.asked=false}
  }
  const own=name=>'';
  function warm(key){for(const id in ROWS[key]||{})bank(ROWS[key][id])}
  // what is chosen for a moment: '' = what the game plays now, 'off' = no sound at all, otherwise a take's id
  const choice=(key,name)=>{const r=store.r[key];return (r&&r.p&&r.p[name])||''};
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
  // the row's own buttons: hear this choice now, whatever the fight is doing
  function playPick(key,name,vol){const R=ROWS[key][name];bank(R);setTimeout(()=>sfx(name,vol,1,key,true),R.buf||!choice(key,name)||choice(key,name)==='off'?0:450)}
  const sndStats={asked:{},played:{},missing:{}};          // for checking by script: what was asked for, what played, names in no file
  function sfx(name,vol,rate,key,tap){
    if(!name)return;
    if(key&&ROWS[key]&&ROWS[key][name]){
      if(!tap){const H=sndHeard[key]||(sndHeard[key]={});H[name]=(H[name]||0)+1}
      const R=ROWS[key][name],c=choice(key,name);
      if(c==='off')return;
      const o=c?R.opts.find(q=>q.id===c):null;
      if(o){playCand({C:R,o},vol,1);return}
      name=R.now[0];rate=(rate||1)*(R.now[1]||1);                // not chosen yet: what the game plays for this moment today
      if(!name)return;
    }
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
      src.buffer=B.buf;src.playbackRate.value=Math.max(.4,Math.min(2.5,(S.flat?1:rate||1)*(1+(Math.random()-.5)*.12)*(slow?.8:1)));
      gn.gain.value=Math.min(1.3,(vol==null?1:vol)*S.g);
      src.connect(gn);gn.connect(out());
      voices++;src.onended=()=>{voices=Math.max(0,voices-1)};
      src.start(now,Math.max(0,v[0]-B.lead),v[1]+B.lead*2);
    }catch(err){}
  }
  // Who sounds like what among the fighters already in the game: a copy of HIT_KINDS, HIT_VOL and SHOT_SFX in
  // brawl-app.js (which cannot be loaded here because it starts the game). A new unit uses its own row's sfx.
  const HIT_KINDS={slash:'blade leech pirate',katana:'samurai',dagger:'twin',axe:'fury viking mimic',heavy:'mace jugger',punch:'spikes jester blaster',
    slam:'ghost snow medusa tornado tide fisher',metal:'spartan smith railgun',clunk:'clock engineer emperor gladiator',
    thorn:'bramble cactus archer',goo:'spider plague',buzz:'chainsaw',sting:'bees',
    touch:'painter pharaoh beacon',glass:'wizard',soft:'mirror',wood:'necro','':'miner volcano tesla magnet'};
  const HIT_SFX={};for(const snd in HIT_KINDS)for(const k of HIT_KINDS[snd].split(' '))HIT_SFX[k]=snd;
  const HIT_VOL={archer:.7,blaster:.8},SHOT_SFX={blaster:'gun',cowboy:'revolver',railgun:'rail',archer:'loose',wizard:'cast',pirate:'whoosh',tide:'wave',engineer:'gun'},SHOT_VOICE={engineer:[.6,1.15]};
  const SHOT_ROW={lich:'li_bolt'};                         // the row that stands for a fighter's 'shot'
  const ARM_SFX={zeus:'zs_sword',prometheus:'pm_dagger'};  // a carried weapon's own sound (as in brawl-app.js, Build 139)
  const LOUD_SHOT={gun:1,revolver:1,rail:1,rifle:1,cannon:1,mg:1,launch:1};
  function hitSound(e){
    if(e.ind){sfx('tick',.6);return}
    if(e.cx!=null&&ARM_SFX[e.by]){sfx(ARM_SFX[e.by],.5+Math.min(.5,e.dmg/45),e.crit?.9:1,e.by);if(e.crit)sfx('clang',.7,1.15);return}
    const own=FIGHTERS[e.by]&&FIGHTERS[e.by].sfx,n=!OLD&&RW[e.by]&&own&&own.hit!==undefined?own.hit:e.by in HIT_SFX?HIT_SFX[e.by]:own?own.hit:undefined;
    if(n==='')return;
    sfx(n||'punch',(.5+Math.min(.5,e.dmg/45))*(HIT_VOL[e.by]||1),e.crit?.9:1,e.by);
    if(e.crit)sfx('clang',.7,1.15);
  }
  function sound(e){
    const k=e.k,key=e.i>=0&&m&&m.f[e.i]?m.f[e.i].key:'';
    if(store.solo&&!(e.i===0&&(k==='snd'||k==='shot'||k==='zap'))&&!(k==='hit'&&e.i===1&&!e.ind&&e.cx!=null&&ARM_SFX[e.by]))return;
    if(k==='hit')hitSound(e);
    else if(k==='snd')sfx(e.n,e.v==null?.8:e.v,e.r||1,key);
    else if(k==='block')sfx('block',.8,1,own('block'));
    else if(k==='wall')sfx('wall',.6);
    else if(k==='revive')sfx('toll',1);
    else if(k==='parry')sfx('clang',.55,1.12,own('clang'));
    else if(k==='bump'){let dr=false;for(const f of m.f)if(f.key==='drum'&&f.hp>0&&Math.hypot(e.x-f.x,e.y-f.y)<f.r*.6)dr=true;sfx(dr?'drum':'soft',dr?.8:.4,1,own(dr?'drum':'soft'))}
    else if(k==='shot'){const rs=FIGHTERS[key]&&FIGHTERS[key].sfx&&FIGHTERS[key].sfx.shot,n=(SHOT_ROW[key]&&ROWS[key]&&ROWS[key][SHOT_ROW[key]]&&SHOT_ROW[key])||SHOT_SFX[key]||rs||'whoosh';const sv=SHOT_VOICE[key];sfx(n,sv?sv[0]:n==='loose'?.8:LOUD_SHOT[n]?.75:.6,sv?sv[1]:n==='loose'?1.2:1,key)}
    else if(k==='mine')sfx('latch',.6,1,key);
    else if(k==='boom')sfx('boom',.9,1,key);
    else if(k==='zap')sfx(e.s||'zap',.55,1,key);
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
      try{advance(dt*(slow?.25:1));fit(cv);draw(cv,ctx,m,shake);hud();for(const P of previews)try{P[1].preview(P[0],now/1000,choice(P[2],P[1].id))}catch(e3){}}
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

  // ----- the rows: one for each sound moment of the fighter -----
  const savedEl=$('saved'),rowsEl=$('rows'),noteEl=$('note'),tallyEl=$('tally');
  const day=()=>new Date().toISOString().slice(0,10);
  let sendT=0,sendKey='';
  function send(key){
    const r=store.r[key]||{};
    try{if(typeof Net!=='undefined'&&Net.on()&&Net.id)Net.log(day(),LOGAS,{k:key,p:r.p||{},n:String(r.n||'').slice(0,500)})}catch(err){}
    savedEl.textContent='Saved';
  }
  function flush(){if(sendT){clearTimeout(sendT);sendT=0;send(sendKey)}}
  function later(key){if(sendT&&sendKey!==key)flush();sendKey=key;clearTimeout(sendT);sendT=setTimeout(()=>{sendT=0;send(key)},900);savedEl.textContent=''}
  const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e};
  const letter=i=>String.fromCharCode(65+i);
  const said=(R,c)=>{if(c==='off')return 'No sound';const i=R.opts.findIndex(o=>o.id===c);return i<0?'What the game plays now':letter(i)+': '+R.opts[i].label};
  // rows for how the fighter looks (a page-only script fills SP_LOOKS: id, when, now, opts, set(id), preview(canvas,t,id))
  const LOOKSP=typeof SP_LOOKS!=='undefined'&&SP_LOOKS?SP_LOOKS:{};
  let previews=[];
  for(const k in LOOKSP)for(const L of LOOKSP[k])try{L.set(choice(k,L.id))}catch(err){}
  function tally(key){
    const p=(store.r[key]||{}).p||{},rows=(LOOKSP[key]||[]).concat(SP[key].rows),n=rows.filter(R=>p[R.id]).length;
    tallyEl.textContent=n+' of '+rows.length+' changed';
  }
  function paintRows(key){
    rowsEl.innerHTML='';previews=[];
    for(const L of LOOKSP[key]||[]){
      const row=el('div','slot'),btns=[],line=el('p','pick','');
      row.append(el('p','when',L.when));
      if(L.preview){const pv=document.createElement('canvas');pv.className='look';row.append(pv);previews.push([pv,L,key])}
      const opts=el('div','opts');
      const mark=()=>{const c=choice(key,L.id),i=L.opts.findIndex(o=>o.id===c);for(const [id,b] of btns)b.classList.toggle('on',c===id||(i<0&&!id));line.textContent=i<0?(L.now||'As the game is now'):letter(i)+': '+L.opts[i].label};
      const mk=(id,label,title,cls)=>{const b=el('button',cls||'',label);b.type='button';if(title)b.title=title;btns.push([id,b]);
        b.addEventListener('click',()=>{const g=store.r[key]||(store.r[key]={});g.p=g.p||{};if(id)g.p[L.id]=id;else delete g.p[L.id];keep();later(key);mark();tally(key);try{L.set(id)}catch(err){}});return b};
      opts.append(mk('','Now',L.now||'As the game is now','wide'));
      L.opts.forEach((o,i)=>opts.append(mk(o.id,letter(i),o.label)));
      row.append(opts,line);mark();
      rowsEl.append(row);
    }
    for(const R of SP[key].rows){
      const row=el('div','slot'),btns=[],line=el('p','pick','');
      row.append(el('p','when',R.when));
      const opts=el('div','opts');
      const mark=()=>{const c=choice(key,R.id);for(const [id,b] of btns)b.classList.toggle('on',c===id);line.textContent=said(R,c)};
      const mk=(id,label,title,cls)=>{const b=el('button',cls||'',label);b.type='button';if(title)b.title=title;btns.push([id,b]);
        b.addEventListener('click',()=>{const g=store.r[key]||(store.r[key]={});g.p=g.p||{};if(id)g.p[R.id]=id;else delete g.p[R.id];keep();later(key);audioOn();mark();tally(key);playPick(key,R.id,1)});return b};
      opts.append(mk('','Now','What the game plays now','wide'));
      R.opts.forEach((o,i)=>opts.append(mk(o.id,letter(i),o.label)));
      opts.append(mk('off','None','No sound at all for this moment','wide'));
      row.append(opts,line);mark();
      rowsEl.append(row);
    }
    noteEl.value=(store.r[key]||{}).n||'';
    tally(key);
  }
  noteEl.addEventListener('input',()=>{const key=UNITS[index],g=store.r[key]||(store.r[key]={});g.n=noteEl.value.slice(0,500);keep();later(key)});
  window.addEventListener('pagehide',flush);
  $('copy').addEventListener('click',()=>{
    const lines=[];
    for(const k of UNITS){const r=store.r[k]||{},p=r.p||{};
      const bits=(LOOKSP[k]||[]).concat(SP[k].rows).map(R=>R.id+'='+(p[R.id]?(p[R.id]==='off'?'none':letter(R.opts.findIndex(o=>o.id===p[R.id]))+'/'+p[R.id]):'now'));
      lines.push(FIGHTERS[k].name+' sounds 1: '+bits.join(' ')+(r.n?' | '+r.n.replace(/\s+/g,' '):''))}
    const txt=lines.join('\n');
    const ok=()=>{$('copy').textContent='Copied';setTimeout(()=>{$('copy').textContent='Copy my choices'},1500)};
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(ok,()=>{window.prompt('Copy:',txt)});else window.prompt('Copy:',txt);
  });

  // ----- the page -----
  const nameEl=$('name'),vsEl=$('vs'),slowBtn=$('slow'),soloBtn=$('solo'),list=$('list'),chips=[];
  function show(i,keepHash){
    flush();
    index=(i+UNITS.length)%UNITS.length;
    const key=UNITS[index],D=FIGHTERS[key];
    wins=[0,0];score();frameErr='';paused=false;savedEl.textContent='';
    start();
    nameEl.textContent=D.name+(LOOKSP[key]?' looks and sounds':' sounds');
    $('desc').textContent=D.desc;
    paintRows(key);
    chips.forEach((b,j)=>b.classList.toggle('on',j===index));
    if(!keepHash)try{history.replaceState(null,'','#'+key)}catch(err){}
  }
  (function fillVs(){
    const opt=(k,t)=>{const o=document.createElement('option');o.value=k;o.textContent=t;return o};
    vsEl.append(opt('','A random rival'));
    ROSTER.slice().sort((a,b)=>FIGHTERS[a].name<FIGHTERS[b].name?-1:1).forEach(k=>vsEl.append(opt(k,FIGHTERS[k].name)));
    vsEl.value=store.vs||'';
  })();
  try{if(typeof Net!=='undefined')Net.init()}catch(err){}
  if(UNITS.length>1)UNITS.forEach((k,i)=>{const b=el('button','',FIGHTERS[k].name);b.type='button';b.addEventListener('click',()=>{show(i);window.scrollTo({top:0,behavior:'smooth'})});list.appendChild(b);chips.push(b)});
  else $('others').hidden=true;
  $('again').addEventListener('click',()=>start());
  vsEl.addEventListener('change',()=>{store.vs=vsEl.value;keep();wins=[0,0];score();start()});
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
  slowBtn.addEventListener('click',()=>{slow=!slow;slowBtn.classList.toggle('on',slow);slowBtn.setAttribute('aria-pressed',String(slow))});
  const setSolo=()=>{soloBtn.classList.toggle('on',!!store.solo);soloBtn.setAttribute('aria-pressed',String(!!store.solo))};
  soloBtn.addEventListener('click',()=>{store.solo=!store.solo;keep();setSolo()});
  setSolo();
  const want=decodeURIComponent((location.hash||'').slice(1));
  show(Math.max(0,UNITS.indexOf(want)),true);
  window.SOUNDPICK={units:UNITS,show,rows:ROWS,get match(){return m},get store(){return store},sound:sndStats,heard:sndHeard,sfx};   // for checking the page by script
  requestAnimationFrame(frame);
})();
