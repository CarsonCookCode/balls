// The effects review page (effects.html, Build 92). Not part of the game: nothing in index.html loads this.
//
// The user: "For the effects, create them all and then give me a page where I can watch short clips of each effect
// independently and then I can give feedback for you to change." Each clip here is the real game drawing a real or a
// staged moment on a loop, so what is judged on the phone is exactly what the game shows. Since Build 95 the game
// itself shows every effect ("Put everything into the live site if it isn't already"), so every clip runs with the
// full set. A clip shows one effect on its own by passing only that effect's
// events to the effects engine (`only`), or by staging two still fighters and sending the event on a timer (`stage`).
// Names are what the user will quote back, so keep them plain and unique.
(function(){
  'use strict';
  const cv=document.getElementById('cv'),ctx=cv.getContext('2d'),A=AW;
  const fx={floats:[],sparks:[],rings:[],bolts:[],live:true},floats=fx.floats,bolts=fx.bolts;
  let m=null,clip=null,t=0,acc=0,last=0,slow=false,overFor=0,seed=7,fireT=0,fireN=0,starve=0,shake=0,index=0;

  // ----- what the game's page does for an event besides the effect: the number or word, the lightning, the shake -----
  // (copied from brawl-app.js so the clips match the game; that file cannot be loaded here because it starts the game)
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
  FX.say=say;FX.kick=n=>{shake=Math.max(shake,n)};FX.calm=false;
  function handle(e){
    if(clip.map)clip.map(e,m);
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
    else if(k==='boom'&&FX.all)shake=Math.max(shake,4);
    else if(k==='blast'&&FX.all)shake=Math.max(shake,3);
  }
  const pass=e=>{const o=clip.only;if(!o)return true;return o.indexOf(e.k==='proc'?'proc:'+e.id:e.k)>=0};

  // ----- the clips -----
  const put=(f,x,y)=>{f.x=x;f.y=y;f.vx=0;f.vy=0};
  const two=q=>{put(q.f[0],A*.33,A*.52);put(q.f[1],A*.67,A*.52)};
  const solo=q=>{put(q.f[0],A*.5,A*.52);put(q.f[1],-400,-400)};
  const BOTH={0:1,1:1},rnd=n=>(Math.random()-.5)*n;
  const CLIPS=[];
  const add=(group,name,o)=>{o.group=group;o.name=name;CLIPS.push(o)};

  const NOW='General',NEW='General';
  add(NOW,'Knockout',{live:1,only:['hit','wall','ko'],init:q=>{q.f[1].hp=q.f[1].max*.1}});
  add(NOW,'Weapon hit',{live:1,only:['hit'],hold:BOTH});
  add(NOW,'Wall bounce',{live:1,only:['wall'],hold:BOTH});
  add(NOW,'Poisoned',{live:1,stage:two,pre:q=>{q.f[1].poisonT=1}});
  add(NOW,'Poisoned weapon',{live:1,stage:two,pre:q=>{q.f[0].poison=4}});
  add(NOW,'Slowed',{live:1,stage:two,pre:q=>{q.f[1].slowT=1}});
  add(NOW,'Frozen',{live:1,stage:two,pre:(q,u)=>{q.f[1].stunT=u%3.2<2?1:0}});
  add(NOW,'Shield',{live:1,ub:['shield'],only:['hit','block'],hold:BOTH});
  add(NOW,'Rage',{live:1,a:'fury',only:['hit'],hold:{0:.25,1:1}});

  add(NEW,'Critical hit',{only:['hit'],hold:BOTH,map:e=>{if(e.k==='hit'&&!e.ind)e.crit=true}});
  add(NEW,'Ball on ball',{a:'jugger',b:'snow',only:['bump'],hold:BOTH});
  add(NEW,'Weapons clash',{b:'blade',stage:q=>{put(q.f[0],A*.38,A*.52);put(q.f[1],A*.62,A*.52)},every:1.1,fire:q=>[{k:'parry',i:0,x:A*.5+rnd(8),y:A*.52+rnd(26)}]});
  add(NEW,'Gunshot',{a:'blaster',only:['shot','hit'],hold:BOTH});
  add(NEW,'Explosion',{stage:two,every:1.8,fire:q=>[{k:'boom',i:0,x:A*.5+rnd(30),y:A*.5+rnd(60)}]});
  add(NEW,'Shockwave',{stage:two,every:1.7,fire:q=>[{k:'blast',i:0,x:q.f[0].x,y:q.f[0].y,r:62}]});
  add(NEW,'Lightning',{stage:two,every:1.1,fire:q=>[{k:'zap',i:0,x:q.f[0].x,y:q.f[0].y,x2:q.f[1].x,y2:q.f[1].y},{k:'hit',i:1,x:q.f[1].x,y:q.f[1].y,ax:q.f[0].x,ay:q.f[0].y,dmg:6}]});
  add(NEW,'Hurt from afar',{stage:two,every:1.1,fire:q=>[{k:'hit',i:1,x:q.f[1].x,y:q.f[1].y,ax:q.f[0].x,ay:q.f[0].y,dmg:7}]});
  add(NEW,'Heal',{stage:solo,every:1.3,fire:q=>[{k:'heal',i:0,x:q.f[0].x,y:q.f[0].y,dmg:6}]});
  add(NEW,'Life steal',{stage:two,every:1.3,fire:q=>[{k:'heal',i:0,x:q.f[0].x,y:q.f[0].y,dmg:6,fx:q.f[1].x,fy:q.f[1].y}]});
  add(NEW,'Second life',{stage:solo,every:2.6,fire:q=>[{k:'revive',i:0,x:q.f[0].x,y:q.f[0].y}]});
  add(NEW,'Vanish and reappear',{stage:solo,every:1.3,fire:(q,n)=>{const f=q.f[0];f.gone=n%2===0;return [{k:f.gone?'fade':'appear',i:0,x:f.x,y:f.y}]}});
  add(NEW,'Pull',{stage:two,every:2.2,fire:q=>[{k:'pull',i:0,x:q.f[0].x,y:q.f[0].y}]});
  add(NEW,'Freeze',{stage:two,every:2.6,pre:q=>{const f=q.f[1];if(f.stunT>0)f.stunT=Math.max(0,f.stunT-DT)},fire:q=>{q.f[1].stunT=1.3;return [{k:'freeze',i:1,x:q.f[1].x,y:q.f[1].y}]}});
  add(NEW,'Minion appears and falls',{a:'bees',only:['spawn','pop'],hold:BOTH});
  add(NEW,'The win',{only:['hit','wall','ko'],init:q=>{q.f[1].hp=q.f[1].max*.1}});
  add(NEW,'Fight start',{only:['wall'],dur:1.8,hold:BOTH});
  add(NEW,'Sudden death',{only:['hit','wall'],hold:BOTH,dur:7,init:q=>{q.t=(q.sudden||SUDDEN)-1}});

  // upgrades: the fighter on the left has taken it (as many times as it allows, up to three)
  const PROCS=['thorns','poison','frost','ambush','laststand','execute','combo','patient','riposte','ricochet','giantkill','sunder','decay','dodge','plating','brace','rebound','clutch','barrier','static','icyskin','mending','siphon','adrenaline','partingshot','lunge','keepaway','shoulder','nova','concuss','wild','bloodpact','blitz','momentum'];
  const QUIET=['armor','regen','slowburn','faster','sharper','glass','heavyhit','revive','vampire','hornet'];
  const HOLD={laststand:{0:.3,1:1},clutch:{0:.25,1:1},adrenaline:{0:.3,1:1},execute:{0:1,1:.2},regen:{0:.6,1:1}};
  for(const id of PROCS.concat(QUIET)){
    if(typeof UPGRADES==='undefined'||!UPGRADES[id])continue;
    const o={ua:[id],only:['hit','proc:'+id],hold:HOLD[id]||BOTH};
    if(PROCS.indexOf(id)>=0){o.proc=id}
    if(id==='vampire')o.only=['hit','heal'];
    if(id==='hornet')o.only=['hit','spawn','pop'];
    if(id==='blitz')o.dur=6;
    if(id==='revive'){o.every=3;o.first=1.5;o.fire=q=>[{k:'revive',i:0,x:q.f[0].x,y:q.f[0].y}]}
    add('Upgrades',UPGRADES[id].name,o);
  }
  // every fighter, in a whole fight against the Knight, with everything on
  for(const key of ROSTER){
    if(!FIGHTERS[key])continue;
    add('Fighters',FIGHTERS[key].name,{a:key,b:key==='blade'?'mace':'blade',dur:32});
  }
  { // names must be unique: the user quotes them back
    const seen={};
    for(const c of CLIPS){if(seen[c.name])c.name+=' ('+c.group.toLowerCase().replace(/s$/,'')+')';seen[c.name]=1}
  }

  // ----- running a clip -----
  function build(key,ups){
    const b=makeBuild(key,-1,1);
    for(const id of ups||[]){const n=Math.min(3,UPGRADES[id]&&UPGRADES[id].max||1);for(let k=0;k<n;k++)if(canTake(b,id))addUpgrade(b,id)}
    return b;
  }
  function start(C){
    clip=C;FX.all=true;
    seed=(seed*7+13)%99991;
    m=createMatch(build(C.a||'blade',C.ua),build(C.b||'mace',C.ub),seed+1);
    for(const f of m.f)f.label='';
    floats.length=0;bolts.length=0;shake=0;t=0;overFor=0;acc=0;fireN=0;starve=1.2;
    fireT=C.first===undefined?.7:C.first;
    FX.reset(false);
    try{if(typeof warmFighters==='function')warmFighters(m)}catch(err){}
    if(C.stage)C.stage(m);
    if(C.init)C.init(m);
  }
  function step(){
    const C=clip;
    if(C.hold&&!m.over)for(const i in C.hold){const f=m.f[i];f.hp=f.max*C.hold[i]}
    if(C.pre)C.pre(m,t);
    if(C.stage){m.t+=DT;for(const f of m.f)f.ang+=(f.i?-2.2:2.2)*DT}
    else{
      m.step();
      for(const e of m.events){
        if(!pass(e))continue;
        if(e.k==='proc')starve=2.4;
        handle(e);
      }
      m.events.length=0;
    }
    t+=DT;
    if(C.fire){fireT-=DT;if(fireT<=0){fireT=C.every||1.5;for(const e of C.fire(m,fireN++)||[])handle(e)}}
    if(C.proc&&!m.over){                                    // an upgrade that has not happened by itself for a while is set off, so the clip always shows it
      starve-=DT;
      if(starve<=0){starve=2.4;handle({k:'proc',id:C.proc,i:0,n:C.proc==='combo'?1+fireN%5:C.proc==='wild'?(fireN%2?1.6:.6):C.proc==='barrier'?(fireN%3?1:0):1});fireN++}
    }
    if(m.over){overFor+=DT;if(overFor>2.4)start(C)}
    else if(t>(C.dur||(C.hold||C.stage?14:32)))start(C);
  }
  function fit(){
    const r=cv.getBoundingClientRect(),dpr=Math.min(3,window.devicePixelRatio||1);
    const w=Math.max(1,Math.round(r.width*dpr)),h=Math.max(1,Math.round(r.height*dpr));
    if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  }
  function draw(){
    fit();
    const cw=cv.width,ch=cv.height,M=WALL_T+.4;
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cw,ch);
    const s=Math.min(cw/(A+M*2),ch/(A+M*2)),sx=(Math.random()-.5)*shake,sy=(Math.random()-.5)*shake;
    ctx.setTransform(s,0,0,s,(cw-A*s)/2+sx*s,(ch-A*s)/2+sy*s);
    drawArena(ctx,m,-1,fx);
  }
  let paused=false;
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
  function frame(now){
    const dt=Math.min(.05,Math.max(0,(now-last)/1000))||0;last=now;
    if(!paused){
      advance(dt*(slow?.25:1));
      try{if(m)draw()}catch(err){if(!frame.err){frame.err=1;document.getElementById('name').textContent=clip.name+': '+err.message}}
    }
    requestAnimationFrame(frame);
  }

  // ----- the page -----
  const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const nameEl=document.getElementById('name'),lists=document.getElementById('lists'),buttons=[];
  function show(i,keepHash){
    index=(i+CLIPS.length)%CLIPS.length;
    const C=CLIPS[index];
    frame.err=0;start(C);
    nameEl.textContent=C.name;
    buttons.forEach((b,k)=>b.classList.toggle('on',k===index));
    if(!keepHash)try{history.replaceState(null,'','#'+slug(C.name))}catch(err){}
  }
  let group=null,box=null;
  CLIPS.forEach((C,i)=>{
    if(C.group!==group){group=C.group;const h=document.createElement('h2');h.textContent=group;lists.appendChild(h);box=document.createElement('div');box.className='list';lists.appendChild(box)}
    const b=document.createElement('button');b.type='button';b.textContent=C.name;
    b.addEventListener('click',()=>{show(i);window.scrollTo({top:0,behavior:'smooth'})});
    box.appendChild(b);buttons.push(b);
  });
  document.getElementById('prev').addEventListener('click',()=>show(index-1));
  document.getElementById('next').addEventListener('click',()=>show(index+1));
  const slowBtn=document.getElementById('slow');
  slowBtn.addEventListener('click',()=>{slow=!slow;slowBtn.classList.toggle('on',slow);slowBtn.setAttribute('aria-pressed',String(slow))});
  const want=slug(decodeURIComponent((location.hash||'').slice(1)));
  let first=CLIPS.findIndex(C=>slug(C.name)===want);if(first<0)first=CLIPS.findIndex(C=>C.group===NEW);
  show(Math.max(0,first),true);
  window.EFFECTS={clips:CLIPS,show,advance,draw,cv,get match(){return m},get clip(){return clip},set paused(v){paused=!!v}};   // for checking the page by script
  requestAnimationFrame(frame);
})();
