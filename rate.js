// The rating page (rate.html). The user, 2026-12-24: "Give me a page where I can go through every single unit and rate
// their unit idea (like name and icon or whatever), visual, sounds, mechanics 1-10 each independently. And I want to see
// them and hear them fighting when it's on that unit. I want to be able to share this page with a friend so they can
// also rate."
// One fighter at a time, in a real fight (the real simulation, drawing and sounds, as on units.html, whose fight and
// sound code this file carries a copy of), against a rival drawn at random each fight unless one is chosen. Under it,
// four rows of 1 to 10: Idea, Look, Sound, Mechanics. A rater types a name once; the ratings are kept on the device
// (localStorage "dk.rate1") and written to the play log as `rate1` entries, which is how two people's ratings are read
// back and told apart:
//   log/<UTC day>/<player id>/<auto id> = {t, e:'rate1', d:'{"k":"<unit key>","by":"<name>","i":7,"v":8,"s":5,"m":9}'}
//   (0 = not rated; the newest entry for a unit from one device wins). Read them with: node tools/rate-read.js
// The page is not linked from the game and asks search engines not to list it.
(function(){
  'use strict';
  const $=id=>document.getElementById(id);
  const cv=$('cv'),ctx=cv.getContext('2d'),A=AW;
  const fx={floats:[],sparks:[],rings:[],bolts:[],live:true},floats=fx.floats,bolts=fx.bolts;
  const UNITS=ROSTER.slice();
  let m=null,acc=0,last=0,slow=false,overFor=0,seed=(Date.now()%9000)+17,shake=0,index=0,wins=[0,0],counted=false;
  let store={r:{},by:'',vs:'',up:false};
  const STORE='dk.rate1',LOGAS='rate1';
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
  const sndStats={asked:{},played:{},missing:{}};          // for checking by script: what was asked for, what played, names in no file
  function sfx(name,vol,rate){
    if(!name)return;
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
    slam:'ghost snow drum snail medusa void tornado tide quake fisher',metal:'spartan smith railgun',clunk:'clock engineer emperor gladiator',
    thorn:'bramble cactus archer',goo:'spider plague chef',buzz:'chainsaw',sting:'bees',spark:'netrunner drone battery',
    touch:'painter pharaoh comet beacon',glass:'wizard',soft:'mirror',wood:'necro','':'miner volcano tesla magnet'};
  const HIT_SFX={};for(const snd in HIT_KINDS)for(const k of HIT_KINDS[snd].split(' '))HIT_SFX[k]=snd;
  const HIT_VOL={archer:.7,blaster:.8},SHOT_SFX={blaster:'gun',cowboy:'revolver',railgun:'rail',archer:'loose',wizard:'cast',pirate:'whoosh',tide:'wave',engineer:'gun'},SHOT_VOICE={engineer:[.6,1.15]};
  const LOUD_SHOT={gun:1,revolver:1,rail:1,rifle:1,cannon:1,mg:1,launch:1};
  function hitSound(e){
    if(e.ind){sfx('tick',.6);return}
    const own=FIGHTERS[e.by]&&FIGHTERS[e.by].sfx,n=e.by in HIT_SFX?HIT_SFX[e.by]:own?own.hit:undefined;
    if(n==='')return;
    sfx(n||'punch',(.5+Math.min(.5,e.dmg/45))*(HIT_VOL[e.by]||1),e.crit?.9:1);
    if(e.crit)sfx('clang',.7,1.15);
  }
  function sound(e){
    const k=e.k,key=e.i>=0&&m&&m.f[e.i]?m.f[e.i].key:'';
    if(k==='hit')hitSound(e);
    else if(k==='snd')sfx(e.n,e.v==null?.8:e.v,e.r||1);
    else if(k==='block')sfx('block',.8);
    else if(k==='wall')sfx('wall',.6);
    else if(k==='revive')sfx('toll',1);
    else if(k==='parry')sfx('clang',.55,1.12);
    else if(k==='bump'){let dr=false;for(const f of m.f)if(f.key==='drum'&&f.hp>0&&Math.hypot(e.x-f.x,e.y-f.y)<f.r*.6)dr=true;sfx(dr?'drum':'soft',dr?.8:.4)}
    else if(k==='shot'){const n=SHOT_SFX[key]||(FIGHTERS[key]&&FIGHTERS[key].sfx&&FIGHTERS[key].sfx.shot)||'whoosh';const sv=SHOT_VOICE[key];sfx(n,sv?sv[0]:n==='loose'?.8:LOUD_SHOT[n]?.75:.6,sv?sv[1]:n==='loose'?1.2:1)}
    else if(k==='mine')sfx('latch',.6);
    else if(k==='boom')sfx('boom',.9);
    else if(k==='zap')sfx(key==='storm'?'thunder':'zap',.55);
    else if(k==='fade')sfx('fall',.6);
    else if(k==='appear')sfx('rise',.7);
    else if(k==='pull')sfx('hum',.7);
    else if(k==='blast')sfx('thump',1,.8);
    else if(k==='freeze')sfx('shatter',.9);
    else if(k==='spawn')sfx('pop',.6);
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
    hudNames();
  }
  function step(){
    m.step();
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
      catch(err){if(frameErr!==err.message){frameErr=err.message;$('saved').textContent='This unit hit an error: '+err.message;try{start()}catch(e2){paused=true}}}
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

  // ----- the ratings -----
  const PARTS=[['i','Idea','its name, its emblem, what it is'],['v','Look','how it looks in the fight'],['s','Sound','how it sounds'],['m','Mechanics','what it does and how it plays']];
  const savedEl=$('saved'),byEl=$('by'),rowsEl=$('rows'),chips=[],btns={};
  const day=()=>new Date().toISOString().slice(0,10);
  const done=r=>!!(r&&r.i&&r.v&&r.s&&r.m),some=r=>!!(r&&(r.i||r.v||r.s||r.m));
  let sendT=0,sendKey='';
  function send(key){
    const r=store.r[key]||{};
    try{if(typeof Net!=='undefined'&&Net.on()&&Net.id)Net.log(day(),LOGAS,{k:key,by:String(store.by||'').slice(0,24),i:r.i|0,v:r.v|0,s:r.s|0,m:r.m|0})}catch(err){}
    savedEl.textContent='Saved';
  }
  function flush(){if(sendT){clearTimeout(sendT);sendT=0;send(sendKey)}}
  function later(key){if(sendT&&sendKey!==key)flush();sendKey=key;clearTimeout(sendT);sendT=setTimeout(()=>{sendT=0;send(key)},900);savedEl.textContent=''}
  PARTS.forEach(P=>{
    const box=document.createElement('div');box.className='rrow';
    const lab=document.createElement('p');lab.innerHTML='<b></b> <small></small>';lab.firstChild.textContent=P[1];lab.lastChild.textContent=P[2];
    const nums=document.createElement('div');nums.className='nums';btns[P[0]]=[];
    for(let n=1;n<=10;n++){
      const b=document.createElement('button');b.type='button';b.textContent=n;b.setAttribute('aria-label',P[1]+' '+n+' out of 10');
      b.addEventListener('click',()=>{const key=UNITS[index],r=store.r[key]||(store.r[key]={});r[P[0]]=r[P[0]]===n?0:n;keep();paint();later(key)});
      nums.appendChild(b);btns[P[0]].push(b);
    }
    box.append(lab,nums);rowsEl.appendChild(box);
  });
  function paint(){
    const key=UNITS[index],r=store.r[key]||{};
    for(const P of PARTS)btns[P[0]].forEach((b,i)=>{b.classList.toggle('on',r[P[0]]===i+1);b.setAttribute('aria-pressed',String(r[P[0]]===i+1))});
    let n=0;
    chips.forEach((b,i)=>{const g=store.r[UNITS[i]];if(done(g)){b.dataset.v='done';n++}else if(some(g))b.dataset.v='part';else delete b.dataset.v;b.classList.toggle('on',i===index)});
    $('tally').textContent=n+' of '+UNITS.length+' rated';
    $('todo').hidden=n===UNITS.length;
  }
  byEl.value=store.by||'';
  byEl.addEventListener('input',()=>{store.by=byEl.value.replace(/[^\p{L}\p{N} ._-]/gu,'').slice(0,24);keep()});
  byEl.addEventListener('blur',()=>{byEl.value=store.by;const key=UNITS[index];if(some(store.r[key]))later(key)});
  window.addEventListener('pagehide',flush);
  $('copy').addEventListener('click',()=>{
    const lines=[];
    for(const k of UNITS){const r=store.r[k];if(some(r))lines.push(FIGHTERS[k].name+': idea '+(r.i||'-')+', look '+(r.v||'-')+', sound '+(r.s||'-')+', mechanics '+(r.m||'-'))}
    const txt=(store.by?'Ratings by '+store.by+'\n':'')+(lines.join('\n')||'No ratings yet');
    const ok=()=>{$('copy').textContent='Copied';setTimeout(()=>{$('copy').textContent='Copy all my ratings'},1500)};
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(ok,()=>{window.prompt('Copy:',txt)});else window.prompt('Copy:',txt);
  });

  // ----- the page -----
  const nameEl=$('name'),vsEl=$('vs'),upBtn=$('up'),slowBtn=$('slow');
  function show(i,keepHash){
    flush();
    index=(i+UNITS.length)%UNITS.length;
    const key=UNITS[index],D=FIGHTERS[key];
    wins=[0,0];score();frameErr='';paused=false;savedEl.textContent='';
    start();
    nameEl.innerHTML='';nameEl.append(D.name);const sm=document.createElement('small');sm.textContent=(index+1)+' of '+UNITS.length;nameEl.append(sm);
    $('desc').textContent=D.desc;
    $('sig').textContent=D.sig?'Its own upgrade: '+D.sig[0]+'. '+D.sig[1]+'.':'';
    paint();
    if(!keepHash)try{history.replaceState(null,'','#'+key)}catch(err){}
  }
  (function fillVs(){
    const opt=(k,t)=>{const o=document.createElement('option');o.value=k;o.textContent=t;return o};
    vsEl.append(opt('','A random rival'));
    UNITS.slice().sort((a,b)=>FIGHTERS[a].name<FIGHTERS[b].name?-1:1).forEach(k=>vsEl.append(opt(k,FIGHTERS[k].name)));
    vsEl.value=store.vs||'';
  })();
  try{if(typeof Net!=='undefined')Net.init()}catch(err){}
  const list=$('list');
  UNITS.forEach((k,i)=>{
    const b=document.createElement('button');b.type='button';b.textContent=FIGHTERS[k].name;
    b.addEventListener('click',()=>{show(i);window.scrollTo({top:0,behavior:'smooth'})});
    list.appendChild(b);chips.push(b);
  });
  $('prev').addEventListener('click',()=>show(index-1));
  $('next').addEventListener('click',()=>show(index+1));
  $('next2').addEventListener('click',()=>{show(index+1);window.scrollTo({top:0,behavior:'smooth'})});
  $('todo').addEventListener('click',()=>{for(let n=1;n<=UNITS.length;n++){const j=(index+n)%UNITS.length;if(!done(store.r[UNITS[j]])){show(j);window.scrollTo({top:0,behavior:'smooth'});return}}});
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
  const setUp=()=>{upBtn.classList.toggle('on',!!store.up);upBtn.setAttribute('aria-pressed',String(!!store.up))};
  upBtn.addEventListener('click',()=>{store.up=!store.up;keep();setUp();wins=[0,0];score();start()});
  slowBtn.addEventListener('click',()=>{slow=!slow;slowBtn.classList.toggle('on',slow);slowBtn.setAttribute('aria-pressed',String(slow))});
  setUp();
  const want=decodeURIComponent((location.hash||'').slice(1));
  show(Math.max(0,UNITS.indexOf(want)),true);
  window.RATEPAGE={units:UNITS,show,get match(){return m},get store(){return store},sound:sndStats};   // for checking the page by script
  requestAnimationFrame(frame);
})();
