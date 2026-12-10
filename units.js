// The new-units review page (units.html). Not part of the game: nothing in index.html loads this, and the candidate
// packs it shows (brawl-pack9.js to brawl-pack13.js, brawl-emblems2.js) are loaded by this page only, so the game, its
// rules fingerprint and its ladder are untouched.
//
// The user (2026-12-11): "Create a page with 50 more possible units. I want the units to be cool and straightforward.
// I don't like things like duck, or bowling ball. Should be less goofy and more interesting. But still can have very
// unusual mechanics but should be understandable. I want the page to show them fully completed and moving around
// fighting another unit that I can change to see how it goes against another. And I want the option to give feedback
// about the unit, what to change and whether to include it or not."
//
// Each unit here is a real class (a FIGHTERS row, BEHAVE, LOOKS and an emblem), fought by the real simulation and drawn
// by the real drawing, against any fighter chosen from the list. The mark (Include / Maybe / Leave out) and the note
// are kept on this device (localStorage "dk.units") and also written to the play log as `unitfb` entries
// (log/<UTC day>/<player id>, the same place the game logs play), which is how they are read back:
//   the newest `unitfb` entry for a unit key wins; d = {k: unit key, v: 'yes'|'maybe'|'no'|'', n: note}.
// units.html?sheet=key,key&vs=blade&t=3,7,11&sig=0 draws still frames of each unit's fight instead (for checking art
// with tools/shot.js; the page's title becomes "sheet ready"). ?all=1 lists every fighter, not only the new ones.
(function(){
  'use strict';
  const $=id=>document.getElementById(id),Q=new URLSearchParams(location.search);
  const cv=$('cv'),ctx=cv.getContext('2d'),A=AW;
  const fx={floats:[],sparks:[],rings:[],bolts:[],live:true},floats=fx.floats,bolts=fx.bolts;
  const BASE=typeof BASE_ROSTER!=='undefined'?BASE_ROSTER:[];
  const UNITS=Q.get('all')?ROSTER.slice():ROSTER.filter(k=>BASE.indexOf(k)<0);
  let m=null,acc=0,last=0,slow=false,overFor=0,seed=(Date.now()%9000)+17,shake=0,index=0,wins=[0,0],counted=false;
  let store={fb:{},vs:'blade',up:false};
  try{const s=JSON.parse(localStorage.getItem('dk.units')||'null');if(s&&typeof s==='object')store=Object.assign(store,s);if(!store.fb||typeof store.fb!=='object')store.fb={}}catch(err){}
  const keep=()=>{try{localStorage.setItem('dk.units',JSON.stringify(store))}catch(err){}};
  if(!FIGHTERS[store.vs])store.vs='blade';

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
  function handle(e){
    FX.on(e,m);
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
    m=createMatch(build(UNITS[index],store.up?3:0),build(store.vs,0),seed+1);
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

  // ----- feedback -----
  const noteEl=$('note'),savedEl=$('saved'),markBtns=[...document.querySelectorAll('.marks button')],chips=[];
  const day=()=>new Date().toISOString().slice(0,10);
  let sendT=0,sendKey='';
  function send(key){
    const f=store.fb[key]||{};
    try{if(typeof Net!=='undefined'&&Net.on()&&Net.id)Net.log(day(),'unitfb',{k:key,v:f.v||'',n:(f.n||'').slice(0,900)})}catch(err){}
    savedEl.textContent='Saved';
  }
  function flush(){if(sendT){clearTimeout(sendT);sendT=0;send(sendKey)}}
  function later(key){if(sendT&&sendKey!==key)flush();sendKey=key;clearTimeout(sendT);sendT=setTimeout(()=>{sendT=0;send(key)},1200);savedEl.textContent=''}
  function paintMarks(){
    const key=UNITS[index],f=store.fb[key]||{};
    markBtns.forEach(b=>b.classList.toggle('on',b.dataset.v===f.v));
    chips.forEach((b,i)=>{const g=store.fb[UNITS[i]]||{};if(g.v)b.dataset.v=g.v;else delete b.dataset.v;b.classList.toggle('noted',!!(g.n&&g.n.trim()));b.classList.toggle('on',i===index)});
    const c={yes:0,maybe:0,no:0};for(const k of UNITS){const g=store.fb[k];if(g&&c[g.v]!==undefined)c[g.v]++}
    $('tally').textContent=c.yes+' to include · '+c.maybe+' maybe · '+c.no+' left out · '+(UNITS.length-c.yes-c.maybe-c.no)+' not marked';
  }
  markBtns.forEach(b=>b.addEventListener('click',()=>{
    const key=UNITS[index],f=store.fb[key]||(store.fb[key]={});
    f.v=f.v===b.dataset.v?'':b.dataset.v;keep();paintMarks();later(key);
  }));
  noteEl.addEventListener('input',()=>{const key=UNITS[index],f=store.fb[key]||(store.fb[key]={});f.n=noteEl.value;keep();paintMarks();later(key)});
  noteEl.addEventListener('blur',flush);
  window.addEventListener('pagehide',flush);
  $('copy').addEventListener('click',()=>{
    const lines=[];
    for(const k of UNITS){const f=store.fb[k];if(f&&(f.v||(f.n&&f.n.trim())))lines.push(FIGHTERS[k].name+': '+({yes:'include',maybe:'maybe',no:'leave out'}[f.v]||'not marked')+(f.n&&f.n.trim()?' - '+f.n.trim():''))}
    const txt=lines.join('\n')||'No feedback yet';
    const done=()=>{$('copy').textContent='Copied';setTimeout(()=>{$('copy').textContent='Copy all feedback'},1500)};
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(done,()=>{window.prompt('Copy:',txt)});else window.prompt('Copy:',txt);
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
    noteEl.value=(store.fb[key]&&store.fb[key].n)||'';
    paintMarks();
    if(!keepHash)try{history.replaceState(null,'','#'+key)}catch(err){}
  }
  function fillVs(){
    const opt=(k)=>{const o=document.createElement('option');o.value=k;o.textContent=FIGHTERS[k].name;return o};
    const byName=(a,b)=>FIGHTERS[a].name<FIGHTERS[b].name?-1:1;
    const g1=document.createElement('optgroup');g1.label='In the game';BASE.slice().sort(byName).forEach(k=>g1.append(opt(k)));
    const g2=document.createElement('optgroup');g2.label='New units';ROSTER.filter(k=>BASE.indexOf(k)<0).sort(byName).forEach(k=>g2.append(opt(k)));
    vsEl.append(g1);if(g2.children.length)vsEl.append(g2);
    vsEl.value=store.vs;
  }
  function credits(){
    if(typeof EMBLEMS==='undefined')return;
    const by={};for(const k of UNITS){const E=EMBLEMS[k];if(E&&E.by)(by[E.by]=by[E.by]||[]).push(FIGHTERS[k].name)}
    const names=Object.keys(by).sort();
    if(!names.length)return;
    const NICE={lorc:'Lorc',delapouite:'Delapouite',skoll:'Skoll',sbed:'Sbed',faithtoken:'Faithtoken',cathelineau:'Cathelineau',darkzaitzev:'DarkZaitzev','caro-asercion':'Caro Asercion','john-colburn':'John Colburn','john-redman':'John Redman',lucasms:'Lucas','carl-olsen':'Carl Olsen',quoting:'Quoting',guard13007:'Guard13007','heavenly-dog':'HeavenlyDog','pierre-leducq':'Pierre Leducq','viscious-speed':'Viscious Speed',zeromancer:'Zeromancer',aussiesim:'Aussiesim',felbrigg:'Felbrigg','kier-heyl':'Kier Heyl','various-artists':'various artists',willdabeast:'Willdabeast',zajkonur:'Zajkonur',spencerdub:'SpencerDub',andymeneely:'Andy Meneely',priorblue:'PriorBlue',irongamer:'Irongamer',generalace135:'GeneralAce135','pepijn-poolman':'Pepijn Poolman',rihlsul:'Rihlsul',starseeker:'Starseeker','lord-berandas':'Lord Berandas',catsu:'Catsu',sparker:'Sparker',seregacthtuf:'Seregacthtuf'};
    $('credit').innerHTML='Emblems from <a href="https://game-icons.net" rel="noopener">game-icons.net</a>, used under <a href="https://creativecommons.org/licenses/by/3.0/" rel="noopener">CC BY 3.0</a>, by '+names.map(n=>(NICE[n]||n)+' ('+by[n].join(', ')+')').join('; ')+'. Weapons and parts as credited on the game’s <a href="credits.html">credits page</a>.';
  }

  // ----- still frames, for checking art -----
  async function sheet(){
    document.body.classList.add('sheet');
    const keys=Q.get('sheet').split(',').filter(k=>FIGHTERS[k]),vs=FIGHTERS[Q.get('vs')]?Q.get('vs'):'blade',times=(Q.get('t')||'3,7,11').split(',').map(Number),sig=+Q.get('sig')||0,box=$('sheet'),errs=[];
    const run=(key,cells)=>{
      m=createMatch(build(key,sig),build(vs===key?'mace':vs,0),4242);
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
      const row=document.createElement('div');row.className='row';const b=document.createElement('b');b.textContent=FIGHTERS[key].name+(sig?' +'+sig:'');row.append(b);
      const cells=times.map(()=>{const c=document.createElement('canvas');row.append(c);return c});
      box.append(row);return [key,cells];
    });
    for(const [key,cells] of rows)run(key,cells);          // first pass asks for the pictures
    await new Promise(r=>setTimeout(r,2600));
    errs.length=0;
    for(const [key,cells] of rows)run(key,cells);          // second pass draws with them
    window.SHEET_ERRORS=errs;
    if(errs.length){const p=document.createElement('pre');p.style.color='#f66';p.textContent=errs.join('\n');box.prepend(p)}
    document.title=errs.length?'sheet ready with errors':'sheet ready';
  }

  if(Q.get('sheet')){sheet().catch(err=>{document.title='sheet failed';document.body.insertAdjacentHTML('afterbegin','<pre style="color:#f66">'+err.message+'</pre>')});return}
  if(!UNITS.length){$('desc').textContent='No new units are loaded.';return}
  try{if(typeof Net!=='undefined')Net.init()}catch(err){}
  fillVs();credits();
  const list=$('list');
  UNITS.forEach((k,i)=>{
    const b=document.createElement('button');b.type='button';b.textContent=FIGHTERS[k].name;
    b.addEventListener('click',()=>{show(i);window.scrollTo({top:0,behavior:'smooth'})});
    list.appendChild(b);chips.push(b);
  });
  $('prev').addEventListener('click',()=>show(index-1));
  $('next').addEventListener('click',()=>show(index+1));
  $('again').addEventListener('click',()=>start());
  vsEl.addEventListener('change',()=>{store.vs=vsEl.value;keep();wins=[0,0];score();start()});
  const setUp=()=>{upBtn.classList.toggle('on',!!store.up);upBtn.setAttribute('aria-pressed',String(!!store.up))};
  upBtn.addEventListener('click',()=>{store.up=!store.up;keep();setUp();wins=[0,0];score();start()});
  slowBtn.addEventListener('click',()=>{slow=!slow;slowBtn.classList.toggle('on',slow);slowBtn.setAttribute('aria-pressed',String(slow))});
  setUp();
  const want=decodeURIComponent((location.hash||'').slice(1));
  show(Math.max(0,UNITS.indexOf(want)),true);
  window.UNITSPAGE={units:UNITS,show,advance,get match(){return m},set paused(v){paused=!!v}};   // for checking the page by script
  requestAnimationFrame(frame);
})();
