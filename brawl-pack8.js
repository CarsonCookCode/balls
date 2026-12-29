// Eighth pack of fighter classes for Duel King: trades, toys and oddities. Each class adds a row to FIGHTERS, a block to
// BEHAVE and its art to LOOKS. The first half is pure simulation (it loads in Node with only brawl-sim.js before it); the
// second half is drawing and only runs when the page asks for it. Every top-level name here starts with p8/P8.

// ---------- simulation ----------
// As in brawl-sim.js, dmg is each class's single damage dial and f.sig (0-3) is the level of its signature upgrade.
FIGHTERS.smith  ={name:'Blacksmith',color:'#5c6770',hp:100,speed:155,spin:4.1,dmg:27.13,long:0.027,long3:0.026,cd:.6, arms:[{a:0,l:30,head:3.8,hs:[.873,-.327,.873,.327]}],desc:'Every hammer blow forges a plate of armour onto itself.',sig:['Thicker plate','One more plate, worn from the start, and each stops more'],sfx:{hit:'iron'}};
FIGHTERS.fisher ={name:'Fisher',    color:'#1f7a8c',hp:100,speed:165,spin:0,  dmg:25.65,long:0.023,long3:0.036,cd:.4,arms:[],desc:'Casts a line across the arena. Cross it and you are hooked and reeled in for a heavy blow.',sig:['Heavy tackle','A longer line, a longer tangle and a harder hit'],sfx:{hit:'thump',shot:'loose'}};
FIGHTERS.bomb   ={name:'Bomb',      color:'#26282c',hp:100,speed:180,spin:0,  dmg:48.36,long:0.152,long3:0.279,cd:1,  arms:[],desc:'A fuse burns down, then it blows up. Every fuse is a different length: the longer the fuse, the wider and harder the blast.',sig:['Bigger charge','A wider blast and a shorter fuse'],sfx:{hit:'',shot:''}};
ROSTER.push('smith','fisher','bomb');

const p8clamp=(v,r)=>Math.min(AW-r,Math.max(r,v));
// the angle from f to where e will be when something moving at sp gets there (k = how much of the lead to trust)
function p8lead(f,e,sp,k){const t=(gap(e,f)||1)/sp*k;return datan2(e.y+e.vy*t-f.y,e.x+e.vx*t-f.x)}


// Blacksmith: a heavy hammer. Each blow it lands forges a plate; each hit it takes is mostly stopped by a plate, and knocks it off.
BEHAVE.smith={
  init(f){f.s.plates=f.sig;f.s.max=2+f.sig;f.s.hot=0},
  tick(f){if(f.s.hot>0)f.s.hot-=DT},
  dealt(f,v,dmg,m){
    const S=f.s;
    if(Math.abs(f.cd-FIGHTERS.smith.cd/f.spdMul)>1e-6)return;      // not the hammer: an extra blade or a sidearm
    if(S.plates<S.max){
      S.plates++;S.hot=.35;m.events.push({k:'ring',x:f.x,y:f.y,r0:f.r+12,r:f.r+3,life:.25,col:'#ffcf7a',w:2,i:f.i});
      m.events.push({k:'fx',n:'sparks',x:(f.x+v.x)/2,y:(f.y+v.y)/2,num:12,col:'#ffb347',lo:80,hi:260,life:.4,grav:220,i:f.i});   // sparks off the anvil
      m.events.push({k:'fx',n:'flash',x:f.x,y:f.y,r:f.r*1.7,col:'#ffcf7a',life:.2,i:f.i});
    }
  },
  guard(f,src,dmg,m){
    const S=f.s;
    if(S.plates<=0)return 1;
    S.plates--;
    m.events.push({k:'parry',x:f.x+(src.x-f.x)*.4,y:f.y+(src.y-f.y)*.4});
    m.events.push({k:'fx',n:'shards',x:f.x+(src.x-f.x)*.4,y:f.y+(src.y-f.y)*.4,num:5,col:'#8b959d',dir:datan2(src.y-f.y,src.x-f.x),spread:2.2,size:3,i:f.i});   // the plate, knocked off
    m.events.push({k:'fx',n:'wave',x:f.x,y:f.y,r0:f.r+4,r:f.r+13,life:.24,col:'#d7dde2',w:2,i:f.i});
    return Math.max(.15,.45-.1*f.sig);
  }};

// Fisher: casts a float and leaves the line lying across the arena. A rival that crosses the line is hooked: the line
// goes taut between the rod and the catch and is reeled in (S.L is how much line is out; it shortens steadily). The
// catch cannot go further from the Fisher than the line lets it, so it is hauled in, swinging on the line, until the two
// touch and the Fisher lands a heavy blow. The Fisher's own body keeps its course throughout: it is the line that moves
// the catch, and only while it is taut (Build 117; until then the Fisher steered itself at a slowed rival).
const P8_CAST=1.5;       // seconds between landing a catch and casting again
BEHAVE.fisher={
  init(f){f.s.fl=null;f.s.t=.5;f.s.tangle=0;f.s.L=0;f.s.reel=0},
  tick(f,e,m,rage){
    const D=FIGHTERS.fisher,S=f.s;
    if(S.tangle>0){
      S.tangle-=DT;
      if(e.gone||S.tangle<=0){if(S.fl)m.events.push({k:'fx',n:'poof',x:S.fl.x,y:S.fl.y,r:10,col:'#fbf3df',i:f.i});S.tangle=0;S.fl=null;S.t=P8_CAST/f.spdMul;return}
      const dx=e.x-f.x,dy=e.y-f.y,d=dhyp(dx,dy)||1,ux=dx/d,uy=dy/d;
      S.L=Math.max(f.r+e.r-2,S.L-S.reel*DT);                // reeling in
      if(d>S.L){                                           // the line is taut: the catch comes with it
        // along the line it may go no faster away than the rod's end does, less what is being reeled in. A line gives:
        // the further it is stretched the harder it pulls, so the catch is brought to that pace over a few steps and
        // never in one jerk
        const fs=f.slowT>0?.6:1,es=e.slowT>0?.6:1,st=d-S.L;
        const want=(f.vx*fs+f.kx)*ux+(f.vy*fs+f.ky)*uy-S.reel,has=(e.vx*es+e.kx)*ux+(e.vy*es+e.ky)*uy;
        if(has>want){const j=Math.min(has-want,(has-want)*.08+st*1.5);m.push(e,-j*ux,-j*uy)}
        const back=Math.min(st*.08,2);                      // and what it has stretched is taken up, gently
        e.x=p8clamp(e.x-ux*back,e.r);e.y=p8clamp(e.y-uy*back,e.r);
      }
      S.fl.x=e.x;S.fl.y=e.y;
      return;
    }
    const fl=S.fl;
    if(!fl){
      S.t-=DT;
      if(S.t<=0&&!e.gone){
        const an=p8lead(f,e,340,.6)+(m.rnd()-.5)*.5;
        S.fl={x:f.x,y:f.y,an,out:1,d:0,range:125+30*f.sig,age:0};
        m.events.push({k:'shot',x:f.x,y:f.y,i:f.i});
      }
      return;
    }
    if(fl.out){
      fl.x+=dcos(fl.an)*340*DT;fl.y+=dsin(fl.an)*340*DT;fl.d+=340*DT;
      if(fl.d>=fl.range||fl.x<8||fl.x>AW-8||fl.y<8||fl.y>AW-8){fl.out=0;fl.x=p8clamp(fl.x,8);fl.y=p8clamp(fl.y,8);m.events.push({k:'fx',n:'splash',x:fl.x,y:fl.y,num:7,col:'#9fd8e6',i:f.i})}
    }else{
      fl.age+=DT;
      if(fl.age>4){m.events.push({k:'fx',n:'drops',x:fl.x,y:fl.y,num:4,col:'#9fd8e6',i:f.i});S.fl=null;S.t=P8_CAST*.5/f.spdMul;return}
    }
    if(!e.gone&&gap(e,f)>f.r+e.r+5&&distPS(e.x,e.y,f.x,f.y,fl.x,fl.y)<e.r*.8){
      m.hurt(e,D.dmg*.2*f.dmgMul*rage,f);
      S.tangle=1.5+.45*f.sig;                             // set after the line's own small hit, so that hit does not end it
      S.L=gap(e,f);S.reel=Math.max(110,(S.L-f.r-e.r)/(S.tangle*.65))*f.spdMul;      // the line that is out, and how fast it comes in: the catch is landed well before the tangle would give
      fl.out=0;fl.x=e.x;fl.y=e.y;
      m.events.push({k:'text',x:e.x,y:e.y-e.r,txt:'Tangled',i:f.i});
      m.events.push({k:'fx',n:'line',x:f.x,y:f.y,x2:e.x,y2:e.y,col:'#fbf3df',w:2.4,life:.3,i:f.i});        // the line snaps taut
      m.events.push({k:'fx',n:'splash',x:e.x,y:e.y,num:8,col:'#9fd8e6',i:f.i});
    }
  },
  touch:f=>f.s.tangle>0?FIGHTERS.fisher.dmg*(1+.2*f.sig):0,
  dealt(f,v,dmg,m){
    if(f.s.tangle>0){
      m.events.push({k:'text',x:v.x,y:v.y-v.r,txt:'Landed',i:f.i});                                   // the catch is hauled in
      m.events.push({k:'fx',n:'splash',x:v.x,y:v.y,num:14,col:'#9fd8e6',i:f.i});
      m.events.push({k:'fx',n:'wave',x:v.x,y:v.y,r0:4,r:v.r+26,life:.34,col:'#bfe9f2',w:3.4,fill:.3,i:f.i});
      m.events.push({k:'fx',n:'shake',r:3,i:f.i});
      f.s.tangle=0;f.s.fl=null;f.s.t=P8_CAST/f.spdMul;m.knock(v,f);
    }
  }};





// Bomb: the fuse burns down and it explodes, hurting a rival more the nearer it is and costing itself a little. Every hit it
// takes shakes the fuse shorter, so whoever is beating on it is usually standing right there when it goes.
// Build 134 (made on the rework page; the owner, 2026-12-30: "have its fuse be variable length and the longer the wider
// the blast and stronger the damage", and of the result: "These versions of drummer and bomb should be in the live
// game"): each time it lights a fuse it cuts one of its own length, anything from about half the middle one to half as
// long again. The blast is as big as the fuse it was lit with was long: a short fuse is a quick small bang, a long one
// a slow, wide, heavy one. A hit still shakes the fuse shorter, but the charge stays what it was.
const BOMB_FUSE_A=-.82,BOMB_FUSE_L=9.5;                    // the fuse: where on the rim it stands, and how long a second of it is
const BOMB_FUSE_LO=.55,BOMB_FUSE_HI=1.5;                   // the shortest and the longest fuse, against the middle one
BEHAVE.bomb={
  init(f,m){const S=f.s;S.mid=2.4-.12*f.sig;S.hs='';S.lit=0;S.boom=0;BEHAVE.bomb.cut(f,m)},
  cut(f,m){                                               // a new fuse: its length, and with it how wide and how hard the blast will be
    const S=f.s,k=BOMB_FUSE_LO+(BOMB_FUSE_HI-BOMB_FUSE_LO)*m.rnd();
    S.k=k;S.full=S.fuse=S.mid*k;S.rad=(92+8*f.sig)*(.4+.6*k);S.pow=k*(.7+.3*k);
  },
  tick(f,e,m,rage){
    const D=FIGHTERS.bomb,S=f.s;
    if(S.boom>0)S.boom-=DT;
    if(S.lit>0)S.lit-=DT;                                  // (the new fuse catches without a sound: the owner, 2026-12-30, "Remove that horrible fuse sound from the bomb")
    S.fuse-=DT*f.spdMul;
    if(S.fuse>0)return;
    m.events.push({k:'snd',n:'bombblast',x:f.x,y:f.y,i:f.i,v:.75+.35*S.k,r:1.25-.25*S.k});
    m.events.push({k:'fx',n:'explode',x:f.x,y:f.y,r:S.rad*.74,i:f.i});
    m.events.push({k:'fx',n:'shards',x:f.x,y:f.y,num:5+Math.round(4*S.k),col:'#3a3d42',lo:140,hi:260+120*S.k,life:.7,size:3,i:f.i});   // bits of casing
    if(S.k>1.15)m.events.push({k:'fx',n:'shake',r:2+3*(S.k-1),i:f.i});
    const d=gap(e,f)-e.r;
    if(!e.gone&&d<S.rad){m.hurt(e,D.dmg*S.pow*(1-.6*Math.max(0,d)/S.rad)*(1+.08*f.sig)*f.dmgMul*rage,f);m.knock(e,f)}
    f.hp=Math.max(1,f.hp-f.max*.03);
    BEHAVE.bomb.cut(f,m);S.lit=.35;S.boom=.5;
  },
  hurt(f,src,dmg,m){
    const S=f.s;
    S.fuse=Math.max(.12,S.fuse-.4);
    const L=f.r+2+BOMB_FUSE_L*Math.max(0,S.fuse);
    m.events.push({k:'fx',n:'sparks',x:f.x+dcos(BOMB_FUSE_A)*L,y:f.y+dsin(BOMB_FUSE_A)*L,num:7,col:'#ffe2a0',lo:50,hi:170,life:.25,i:f.i});
  }};

// ---------- art ----------
// "Gilded": every fighter is a medallion drawn by the shared drawFighter in brawl-looks.js. These blocks add what makes
// each class its own: crest(fg,bg) on the enamel (unit radius), arm(...) for a weapon arm, under(f,m) on the floor,
// back(f) behind the medallion, over(f,m) on top. All of it draws with g, the current context.
// top(f,m) draws above both fighters (a mark left on the rival); amb(f,e,m,dt) runs once a frame and feeds the effects
// engine (brawl-fx.js) with whatever the class does continuously. Moments are events pushed by the simulation above.
const P8={
  GOLD:typeof GOLD!=='undefined'?GOLD:'#c9a45c',GOLD_HI:typeof GOLD_HI!=='undefined'?GOLD_HI:'#f0dca4',GOLD_LO:typeof GOLD_LO!=='undefined'?GOLD_LO:'#7a5d2b',
  IVORY:typeof IVORY!=='undefined'?IVORY:'#f3ead6',EDGE:typeof EDGE!=='undefined'?EDGE:'#090b0d',
  CRIMSON:typeof CRIMSON!=='undefined'?CRIMSON:'#8f2732',STEEL:typeof STEEL!=='undefined'?STEEL:'#d7dde2',STEEL_LO:typeof STEEL_LO!=='undefined'?STEEL_LO:'#8b959d',
  WOOD:typeof WOOD!=='undefined'?WOOD:'#6f4d30',LEATHER:typeof LEATHER!=='undefined'?LEATHER:'#3a2a1e',
  FONT:typeof FONT!=='undefined'?FONT:'serif',
  CREAM:'#fbf3df',CRUST:'#c98f4e',FLAME:'255,170,70',
};
const P8_TAU=6.2832;
const p8disc=(x,y,r)=>{g.beginPath();g.arc(x,y,Math.max(.1,r),0,P8_TAU)};
function p8shade(hex,k){
  const m=/^#([0-9a-f]{6})$/i.exec(hex);if(!m)return hex;
  const n=parseInt(m[1],16),f=v=>Math.round(k>=0?v+(255-v)*k:v*(1+k));
  return 'rgb('+f(n>>16)+','+f((n>>8)&255)+','+f(n&255)+')';
}
// a soft round glow; rgb is an "r,g,b" triple
function p8glow(x,y,r,rgb,a){
  r=Math.max(.5,r);a=Math.max(0,Math.min(1,a));
  const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba('+rgb+','+a.toFixed(3)+')');q.addColorStop(1,'rgba('+rgb+',0)');
  g.fillStyle=q;p8disc(x,y,r);g.fill();
}
// stroke the current path as a solid rod: dark edge underneath, the material on top
function p8rod(col,w){g.lineCap='round';g.lineJoin='round';g.strokeStyle=P8.EDGE;g.lineWidth=w+1.6;g.stroke();g.strokeStyle=col;g.lineWidth=w;g.stroke()}
function p8seg(x1,y1,x2,y2,col,w){g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);p8rod(col,w)}
// fill the current path and give it the thin dark edge everything solid has
function p8solid(col){g.fillStyle=col;g.fill();g.strokeStyle=P8.EDGE;g.lineWidth=1;g.lineJoin='round';g.stroke()}
// a small polished sphere
function p8gem(x,y,r,col){
  r=Math.max(.5,r);
  const q=g.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);q.addColorStop(0,p8shade(col,.6));q.addColorStop(.55,col);q.addColorStop(1,p8shade(col,-.45));
  p8disc(x,y,r);p8solid(q);
}
function p8star(x,y,r,col,n){
  n=n||8;g.beginPath();for(let k=0;k<n;k++){const a=k/n*P8_TAU-1.5708,q=k%2?r*.42:r;g.lineTo(x+dcos(a)*q,y+dsin(a)*q)}
  g.closePath();g.fillStyle=col;g.fill();
}
const p8foe=(f,m)=>m&&m.f?m.f[1-f.i]:null;
// additive light from the effects engine, when it is loaded
function p8light(x,y,r,col,a){if(typeof FX!=='undefined'&&FX.glow&&r>0&&a>0)FX.glow(g,x,y,r,col,Math.min(1,a))}
const p8rnd=()=>Math.random()-.5;


LOOKS.smith={
  amb(f,e,m,dt){                                          // a fresh plate glows and sheds sparks; cold plates glint
    const S=f.s,max=S.max||2;
    if(m.over||f.gone)return;
    if(S.hot>0)for(let n=FX.due(f.i,'hot',24,dt);n>0;n--){const a=Math.random()*P8_TAU;FX.embers(f.x+dcos(a)*(f.r+4),f.y+dsin(a)*(f.r+4),1,'#ffb347',{life:.5})}
    for(let n=FX.due(f.i,'plate',.8*(S.plates||0),dt);n>0;n--){
      const a=-1.5708+((Math.random()*(S.plates||1))|0)*P8_TAU/max+p8rnd()*.6;
      FX.stars(f.x+dcos(a)*(f.r+5),f.y+dsin(a)*(f.r+5),1,'#eef2f4',{lo:0,hi:5,size:3,life:.3});
    }
  },
  crest(fg){                                              // an anvil
    g.lineJoin='round';g.fillStyle=fg;
    g.beginPath();g.moveTo(-.72,-.3);g.lineTo(-.3,-.36);g.lineTo(.54,-.36);g.lineTo(.54,-.1);g.lineTo(.22,-.06);g.lineTo(.16,.2);
    g.lineTo(.42,.34);g.lineTo(.42,.52);g.lineTo(-.38,.52);g.lineTo(-.38,.34);g.lineTo(-.12,.2);g.lineTo(-.18,-.06);g.lineTo(-.42,-.1);g.closePath();g.fill();
  },
  arm(f,A,x1,y1,x2,y2,an){                                // the hammer: a wooden haft and a block of a head
    p8seg(x1,y1,x2,y2,P8.WOOD,2.6);
    g.save();g.translate(x2,y2);g.rotate(an);
    const q=g.createLinearGradient(0,-9,0,9);q.addColorStop(0,'#eef2f4');q.addColorStop(.5,P8.STEEL_LO);q.addColorStop(1,'#4a5158');
    g.beginPath();g.rect(-5,-9.5,10,19);p8solid(q);
    g.fillStyle=P8.GOLD;g.fillRect(-1.2,-9.5,2.4,19);
    g.restore();
  },
  back(f){                                                // the plates it has forged, riveted round the ring
    const S=f.s,n=S.plates||0,max=S.max||2,R=f.r+4;
    if(S.hot>0){p8glow(f.x,f.y,f.r+12,'255,190,110',.5*Math.min(1,S.hot/.35));p8light(f.x,f.y,f.r*2,'#ff9a3a',.55*Math.min(1,S.hot/.35))}
    g.lineCap='butt';
    for(let k=0;k<n;k++){
      const a=-1.5708+k*P8_TAU/max,w=Math.min(1.1,P8_TAU/max*.42);
      g.beginPath();g.arc(f.x,f.y,R,a-w,a+w);g.strokeStyle=P8.EDGE;g.lineWidth=8;g.stroke();
      g.strokeStyle=P8.STEEL_LO;g.lineWidth=5.8;g.stroke();
      g.beginPath();g.arc(f.x,f.y,R+1.4,a-w+.05,a+w-.05);g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=1;g.stroke();
      g.fillStyle=P8.GOLD;for(const s of [-1,1]){p8disc(f.x+dcos(a+s*w*.7)*R,f.y+dsin(a+s*w*.7)*R,1.1);g.fill()}
    }
  }};

LOOKS.fisher={
  amb(f,e,m,dt){
    const S=f.s,fl=S.fl;
    if(m.over||!fl)return;
    if(S.tangle>0){                                       // the catch thrashes: spray, and the line glitters
      if(e.gone)return;
      for(let n=FX.due(f.i,'thrash',9,dt);n>0;n--)FX.drops(e.x+p8rnd()*e.r*1.6,e.y+p8rnd()*e.r*1.6,1,'#9fd8e6',{lo:20,hi:80,life:.35});
      for(let n=FX.due(f.i,'taut',6,dt);n>0;n--){const t=Math.random();FX.stars(f.x+(e.x-f.x)*t,f.y+(e.y-f.y)*t,1,'#fbf3df',{lo:0,hi:6,size:2.2,life:.25})}
    }else if(fl.out){                                     // the float in flight throws drops
      for(let n=FX.due(f.i,'cast',12,dt);n>0;n--)FX.drops(fl.x,fl.y,1,'#9fd8e6',{lo:8,hi:40,life:.3});
    }else{                                                // the float sits and bobs: ripples, and a glint along the waiting line
      for(let n=FX.due(f.i,'bob',1.4,dt);n>0;n--)FX.wave(fl.x,fl.y,2,11,.7,'#bfe9f2',1);
      for(let n=FX.due(f.i,'wait',2.5,dt);n>0;n--){const t=Math.random();FX.stars(f.x+(fl.x-f.x)*t,f.y+(fl.y-f.y)*t,1,'#fbf3df',{lo:0,hi:4,size:1.8,life:.25})}
    }
  },
  crest(fg,bg){                                           // a fish
    g.fillStyle=fg;
    g.beginPath();g.ellipse(-.1,0,.5,.28,0,0,P8_TAU);g.fill();
    g.beginPath();g.moveTo(.3,0);g.lineTo(.7,-.32);g.lineTo(.6,0);g.lineTo(.7,.32);g.closePath();g.fill();
    g.beginPath();g.moveTo(-.16,-.24);g.lineTo(.08,-.48);g.lineTo(.14,-.22);g.closePath();g.fill();
    g.fillStyle=bg;g.beginPath();g.arc(-.36,-.06,.055,0,P8_TAU);g.fill();
    g.strokeStyle=bg;g.lineWidth=.045;g.beginPath();g.arc(-.34,0,.2,-.9,.9);g.stroke();
  },
  over(f,m){
    const S=f.s,fl=S.fl,a=fl?datan2(fl.y-f.y,fl.x-f.x):f.aim,c=dcos(a),s=dsin(a);
    const tx=f.x+c*(f.r+11),ty=f.y+s*(f.r+11);
    p8seg(f.x+c*(f.r-2),f.y+s*(f.r-2),tx,ty,'#b98a54',1.6);                           // the rod
    if(!fl)return;
    g.strokeStyle=S.tangle>0?'rgba(251,243,223,.95)':'rgba(251,243,223,.6)';g.lineWidth=S.tangle>0?1.1:.7;g.lineCap='round';
    g.beginPath();g.moveTo(tx,ty);g.lineTo(fl.x,fl.y);g.stroke();
    if(!(S.tangle>0)){                                    // the float: red over white (hooked, the line runs straight to the catch and nothing circles it)
      p8gem(fl.x,fl.y,4,'#f3ead6');
      g.beginPath();g.arc(fl.x,fl.y,4,Math.PI,P8_TAU);g.closePath();g.fillStyle='#c0303f';g.fill();g.strokeStyle=P8.EDGE;g.lineWidth=.8;g.stroke();
      p8seg(fl.x,fl.y-4,fl.x,fl.y-7.5,P8.IVORY,.9);
    }
  }};

function p8now(){return typeof NOW!=='undefined'&&Number.isFinite(NOW)?NOW:0}




function p8cord(path,col,w){g.lineCap='round';g.lineJoin='round';g.save();g.translate(.5,.9);g.strokeStyle='rgba(0,0,0,.4)';g.lineWidth=w+.5;path();g.stroke();g.restore();g.strokeStyle=col;g.lineWidth=w;path();g.stroke()}      // a cord with its shadow
// ----- Bomb -----
// Bomb (Build 134). The ball is the bomb. Its fuse is a real cord standing out of its side from a brass collar: it is as long as the
// time that is left, and it burns at its end with the engine's fire and a spit of sparks. The blast is one ball of
// that same fire as wide as the blast reaches (asked for by the rules half). No number, no ring.
// The cord is as long as the time left on it (BOMB_FUSE_L to a second), so a long fuse is plainly a long one. It leaves
// the collar straight and then curls over, the way a length of cord does, so a long one stays near the ball.
function p8fuse(f){
  const S=f.s,p=Math.max(0,Math.min(1,S.fuse/S.full)),c=Math.cos(BOMB_FUSE_A),s=Math.sin(BOMB_FUSE_A),r=f.r,L=2.5+BOMB_FUSE_L*Math.max(0,S.fuse);
  const x0=f.x+c*(r-1),y0=f.y+s*(r-1),n=Math.max(2,Math.ceil(L/3)),ds=L/n,pts=[[x0,y0]];
  let x=x0,y=y0,an=BOMB_FUSE_A;
  for(let i=0;i<n;i++){const u=(i+.5)*ds;an=BOMB_FUSE_A+(u<5?0:(u-5)/18);x+=Math.cos(an)*ds;y+=Math.sin(an)*ds;pts.push([x,y])}
  return {p,x0,y0,pts,x1:x,y1:y,c,s};
}
LOOKS.bomb={
  crest(fg,bg){                                           // a round bomb, fuse lit
    g.fillStyle=fg;g.strokeStyle=fg;g.lineCap='round';
    g.beginPath();g.arc(-.06,.14,.46,0,P8_TAU);g.fill();
    g.save();g.translate(.24,-.28);g.rotate(.7);g.fillRect(-.12,-.1,.24,.2);g.restore();
    g.lineWidth=.06;g.beginPath();g.moveTo(.3,-.36);g.quadraticCurveTo(.36,-.6,.56,-.58);g.stroke();
    g.fillStyle='#ffb347';g.beginPath();
    for(let k=0;k<8;k++){const a=k/8*P8_TAU,q=k%2?.06:.15;g.lineTo(.6+dcos(a)*q,-.6+dsin(a)*q)}
    g.closePath();g.fill();
    g.strokeStyle=bg;g.lineWidth=.06;g.beginPath();g.arc(-.06,.14,.3,3.4,4.3);g.stroke();
  },
  over(f){
    const S=f.s;if(S.fuse===undefined)return;
    const F=p8fuse(f),t=p8now(),lit=!(S.lit>0);
    p8cord(()=>{g.beginPath();for(const q of F.pts)g.lineTo(q[0],q[1])},'#d8c49a',2.7);
    g.lineCap='butt';g.strokeStyle='#090b0d';g.lineWidth=6.4;g.beginPath();g.moveTo(F.x0-F.c*1.2,F.y0-F.s*1.2);g.lineTo(F.x0+F.c*3.2,F.y0+F.s*3.2);g.stroke();      // the collar the fuse stands in
    g.strokeStyle='#c9a45c';g.lineWidth=5;g.beginPath();g.moveTo(F.x0-F.c*.6,F.y0-F.s*.6);g.lineTo(F.x0+F.c*2.6,F.y0+F.s*2.6);g.stroke();
    g.strokeStyle='#f0dca4';g.lineWidth=1.2;g.beginPath();g.moveTo(F.x0+F.c*.4-F.s*1.6,F.y0+F.s*.4+F.c*1.6);g.lineTo(F.x0+F.c*2-F.s*1.6,F.y0+F.s*2+F.c*1.6);g.stroke();
    g.lineCap='round';
    if(!lit)return;
    const hot=F.p<.3?1.35:1,ok=typeof FX!=='undefined'&&FX.flame&&FX.flame(g,F.x1,F.y1-1.5,6.5*hot,.14+.3*((t*2.6)%1),t*1.3);
    if(typeof FX!=='undefined'&&FX.flame)FX.flame(g,F.x1,F.y1-1,4.6*hot,.14+.3*((t*2.6+.5)%1),-t*1.9);
    if(!ok){g.fillStyle='#ff9a3a';g.beginPath();g.arc(F.x1,F.y1,3.2,0,P8_TAU);g.fill()}
    g.fillStyle='#fff6dc';g.beginPath();g.arc(F.x1,F.y1,1.5,0,P8_TAU);g.fill();
  },
  amb(f,e,m,dt){
    const S=f.s;
    if(m.over||f.gone||S.lit>0||typeof FX==='undefined')return;
    const F=p8fuse(f);
    for(let n=FX.due(f.i,'fuse',12+22*(1-F.p),dt);n>0;n--)FX.sparks(F.x1,F.y1,1,Math.random()<.4?'#ffffff':'#ffd27a',{lo:20,hi:100,life:.22,size:1,grav:90});
    if(S.fuse<.7)for(let n=FX.due(f.i,'seethe',14,dt);n>0;n--){const b=Math.random()*P8_TAU;FX.embers(f.x+Math.cos(b)*f.r,f.y+Math.sin(b)*f.r,1,'#ff5a2a',{life:.45})}
  },
  rest(f){const S=f.s;S.lit=0;if(S.fuse<S.full)S.fuse=Math.min(S.full,S.fuse+S.full*DT/.45)}};


// ---------- standing down (Build 117) ----------
LOOKS.smith.rest=function(f){if(f.s.hot>0)f.s.hot-=DT};     // the plates are its own and stay; the glow of the last one forged cools as it would have
LOOKS.fisher.rest=function(f,m,won){                        // the tangle is off the rival at once, and the line is reeled in
  const S=f.s,fl=S.fl;
  S.tangle=0;
  if(!fl)return;
  if(!won){S.fl=null;return}
  fl.out=0;
  const dx=fl.x-f.x,dy=fl.y-f.y,d=dhyp(dx,dy)||1,reach=f.r+17;
  if(d<=reach+1){if(typeof f.aim==='number')f.aim=datan2(dy,dx);S.fl=null;return}      // in: the rod is left pointing where the float came from, and the page turns it to the way it is going
  const go=Math.min(d-reach,520*DT);
  fl.x-=dx/d*go;fl.y-=dy/d*go;
};
LOOKS.bomb.rest=function(f){const S=f.s;if(S.fuse<S.full)S.fuse=Math.min(S.full,S.fuse+S.full*DT/.45)};      // nothing left to blow up: the fuse is as it was before it was lit
