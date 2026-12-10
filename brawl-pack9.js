// Ninth pack of fighter classes for Duel King: the holy, the damned and the old gods. These are CANDIDATE units: the
// file is loaded only by units.html (the review page), never by the game, so it changes nothing about how the game's
// own classes fight. Each class adds a row to FIGHTERS, a block to BEHAVE and its art to LOOKS. The first half is pure
// simulation (it loads in Node with only the game's simulation files before it); the second half is drawing and only
// runs in the page. Every top-level name here starts with p9/P9.

// ---------- simulation ----------
// As in brawl-sim.js, dmg is each class's single damage dial and f.sig (0-3) is the level of its signature upgrade.
FIGHTERS.paladin   ={name:'Paladin',   color:'#e3b548',hp:100,speed:175,spin:5,  dmg:16.54,long:0,long3:0,cd:.3, arms:[{a:0,l:34,head:3.8,hs:[.873,-.327,.873,.327]}],desc:'Swings a warhammer. Every third blow calls down a bolt of light.',sig:['Zeal','Its smite hits much harder'],sfx:{hit:'iron'}};
FIGHTERS.priest    ={name:'Priest',    color:'#e9e2c8',hp:100,speed:165,spin:0,  dmg:22.7,long:0,long3:0,cd:1.5,arms:[],desc:'Chants a prayer that burns the rival and heals the Priest. Hit it to break the chant.',sig:['Devotion','Chants faster and heals more'],sfx:{hit:'bell'}};
FIGHTERS.angel     ={name:'Angel',     color:'#8ecff5',hp:85,speed:170,spin:4.5,dmg:11.52,long:0,long3:0,cd:.4, arms:[{a:0,l:30}],desc:'Takes to the air where nothing can reach it, then dives on its rival.',sig:['Ascension','Flies more often and dives harder'],sfx:{hit:'slash'}};
FIGHTERS.demon     ={name:'Demon',     color:'#b3202e',hp:70,speed:170,spin:4.2,dmg:17.58,long:0,long3:0,cd:.45,arms:[{a:0,l:32,head:4.5,hs:[.8,-.26,.8,.26]}],desc:'When it is losing badly, it trades health with its rival. Once.',sig:['Fine print','Its trident hits harder, and the deal burns the rival'],sfx:{hit:'metal'}};
FIGHTERS.zeus      ={name:'Zeus',      color:'#5d7de8',hp:100,speed:165,spin:0,  dmg:5.75, long:0,long3:0,cd:1.1,arms:[],desc:'Hurls thunderbolts, each bigger than the last. Hit Zeus and he starts over.',sig:['Thunderhead','Builds one more level of charge, and throws faster'],sfx:{hit:'thump',shot:'cast'}};
FIGHTERS.prometheus={name:'Prometheus',color:'#e8742c',hp:100,speed:165,spin:0,  dmg:17.59,long:0,long3:0,cd:2.4,arms:[],desc:'Throws a ball of fire that splits in two at every wall.',sig:['Wildfire','Fires burn hotter, and split once more'],sfx:{hit:'soft',shot:'whoosh'}};
FIGHTERS.anubis    ={name:'Anubis',    color:'#4a3b6b',hp:125,speed:165,spin:4,  dmg:21.97,long:0,long3:0,cd:.45,arms:[{a:0,l:28,head:2.2,hs:[.97,.03,.9,.38]}],desc:'Every few seconds its scales tip, and whoever has more health left takes the blow.',sig:['Heavy heart','The blow is heavier and comes sooner'],sfx:{hit:'wood'}};
FIGHTERS.reaper    ={name:'Reaper',    color:'#5a5f73',hp:100,speed:165,spin:3.6,dmg:24.98, long:0,long3:0,cd:.45,arms:[{a:0,l:30,head:2.6,hs:[.96,-.47,.96,.61]}],desc:'Its clock is running. When it reaches zero, the rival dies. Hitting the Reaper wins back time.',sig:['Final hour','The clock starts shorter'],sfx:{hit:'slash'}};
FIGHTERS.lich      ={name:'Lich',      color:'#4f7f8f',hp:100,speed:160,spin:0,  dmg:15.17, long:0,long3:0,cd:1.3,arms:[],desc:'Keeps its soul in a jar across the arena. It cannot die while the jar stands.',sig:['Deep vault','Its bolts hit harder; a sturdier jar'],sfx:{hit:'tick',shot:'cast'}};
FIGHTERS.phoenix   ={name:'Phoenix',   color:'#ff5a1f',hp:75,speed:205,spin:0,  dmg:19.72,long:0,long3:0,cd:.5, arms:[],desc:'Falls to ashes when it dies and rises again, unless the rival scatters the ashes first.',sig:['Eternal flame','Rises sooner and stronger'],sfx:{hit:'soft'}};
ROSTER.push('paladin','priest','angel','demon','zeus','prometheus','anubis','reaper','lich','phoenix');

// what sudden death multiplies damage by, for the hooks that are not handed it
const p9rage=m=>m.t>m.sudden?1+(m.t-m.sudden)*.2:1;
// The Reaper's clock, in seconds of a rung-1 fight; the Lich's jar: how wide it is and how many knocks it takes.
const P9_HOUR=21,P9_BACK=8,P9_JAR=10,P9_KNOCKS=2;

// Paladin: a warhammer. Its blows are counted; a moment after every third one, light falls on the rival.
BEHAVE.paladin={
  init(f){const S=f.s;S.n=0;S.fall=0;S.busy=false;S.at=-9;S.x=0;S.y=0},
  tick(f,e,m,rage){
    const D=FIGHTERS.paladin,S=f.s;
    if(!(S.fall>0))return;
    S.fall-=DT;
    if(S.fall>0)return;
    if(e.gone){S.fall=.05;return}                         // out of reach: the light waits for it
    S.at=m.t;S.x=e.x;S.y=e.y;
    m.events.push({k:'fx',n:'holy',x:e.x,y:e.y,r:e.r+12,i:f.i});
    m.events.push({k:'fx',n:'flash',x:e.x,y:e.y,r:30,i:f.i});
    m.events.push({k:'text',x:e.x,y:e.y-e.r,txt:'Smite',col:'#ffe9a8',i:f.i});
    m.events.push({k:'fx',n:'shake',r:3});
    S.busy=true;m.hurt(e,D.dmg*1.6*(1+.5*f.sig)*f.dmgMul*rage,f);S.busy=false;
    m.knock(e,f,.5);
  },
  dealt(f){const S=f.s;if(S.busy||S.fall>0)return;if(++S.n>=3){S.n=0;S.fall=.2}}};

// Priest: no weapon. It rests, then chants; a chant that is not interrupted burns the rival wherever it is and heals
// the Priest by a share of what it burned. A blow while it chants breaks the chant and it must rest again. A chant
// cannot be broken twice running: the one after a broken one holds whatever lands (S.safe). Without that the Priest
// never finished a prayer against anything that hits often, and never lost one against anything that hits seldom.
BEHAVE.priest={
  init(f){const S=f.s;S.rest=1.1;S.ch=0;S.dur=1;S.at=-9;S.x=0;S.y=0;S.safe=0;S.told=0},
  tick(f,e,m,rage){
    const D=FIGHTERS.priest,S=f.s;
    if(S.rest>0){
      S.rest-=DT;
      if(S.rest<=0){S.dur=2.2*(1-.12*f.sig)/f.spdMul;S.ch=S.dur;S.told=0}
      return;
    }
    if(S.ch>0)S.ch-=DT;
    if(S.ch>0||e.gone)return;                             // an unreachable rival is judged the moment it returns
    S.ch=0;S.safe=0;S.rest=D.cd/f.spdMul;S.at=m.t;S.x=e.x;S.y=e.y;
    m.events.push({k:'fx',n:'holy',x:f.x,y:f.y,r:f.r+12,i:f.i});
    m.events.push({k:'fx',n:'flash',x:e.x,y:e.y,r:30,i:f.i});
    m.events.push({k:'text',x:e.x,y:e.y-e.r,txt:'Judgement',col:'#ffe9a8',i:f.i});
    m.events.push({k:'fx',n:'shake',r:2.5});
    const was=e.hp;
    m.hurt(e,D.dmg*1.3*f.dmgMul*rage,f);
    const h=Math.min(Math.max(0,was-Math.max(0,e.hp))*.45*(1+.15*f.sig),f.max-f.hp);
    if(h>.05&&f.hp>0){f.hp+=h;m.events.push({k:'heal',x:f.x,y:f.y,dmg:h,i:f.i})}
  },
  hurt(f,src,dmg,m){
    const S=f.s;
    if(S.rest>0||!(S.ch>0))return;
    if(S.safe){if(!S.told){S.told=1;m.events.push({k:'text',x:f.x,y:f.y-f.r,txt:'Steadfast',col:'#ffe9a8',i:f.i})}return}
    S.ch=0;S.safe=1;S.rest=FIGHTERS.priest.cd/f.spdMul;
    m.events.push({k:'text',x:f.x,y:f.y-f.r,txt:'Broken',col:'#d8d2c0',i:src.i});
    m.events.push({k:'fx',n:'shards',x:f.x,y:f.y,num:7,col:'#ffd76a',jit:f.r*1.6,lo:40,hi:130,i:f.i});
  }};

// Angel: a sword, and wings. Every few seconds it leaves the floor: nothing can touch it and its sword touches nothing.
// It flies to its rival and comes down beside it; a rival still within reach of the landing is struck and thrown.
BEHAVE.angel={
  init(f){const S=f.s;S.t=2.6;S.fly=0;S.dur=1.4;S.near=0;S.land=-9},
  tick(f,e,m,rage){
    const D=FIGHTERS.angel,S=f.s;
    if(!(S.fly>0)){
      S.t-=DT;
      if(S.t<=0){f.gone=true;S.fly=S.dur;S.near=0;m.events.push({k:'fx',n:'leaves',x:f.x,y:f.y,num:4,col:'#ffffff',jit:f.r,i:f.i})}
      return;
    }
    S.fly-=DT;
    const d=gap(e,f)||1;
    S.near=!e.gone&&d<f.r+e.r+5?1:0;
    if(!e.gone){f.vx=(e.x-f.x)/d*f.speed;f.vy=(e.y-f.y)/d*f.speed}
    if(S.fly>0)return;
    f.gone=false;S.land=m.t;S.t=(5-.6*f.sig-S.dur)/f.spdMul;
    m.events.push({k:'fx',n:'leaves',x:f.x,y:f.y,num:10,col:'#ffffff',jit:f.r*1.4,lo:30,hi:120,i:f.i});
    m.events.push({k:'fx',n:'shake',r:3});
    if(!e.gone&&d<f.r+e.r+14){
      m.events.push({k:'fx',n:'sparks',x:(f.x+e.x)/2,y:(f.y+e.y)/2,num:9,col:'#ffffff',lo:90,hi:260,i:f.i});
      m.hurt(e,D.dmg*2*(1+.15*f.sig)*f.dmgMul*rage,f);m.knock(e,f);
    }
  },
  fast:f=>f.s.fly>0?(f.s.near?0:1.3):1};

// Demon: a trident that does not hit hard. Once, when it is nearly beaten and its rival is not, the two trade their
// shares of health. A blow that would have killed it outright is refused and settles the deal instead.
function p9deal(f,e,m){
  const S=f.s,fs=Math.max(0,f.hp)/f.max,es=e.hp/e.max;
  S.done=1;S.hold=.55;S.at=m.t;S.fx=f.x;S.fy=f.y;S.fa=f.ang;S.ex=e.x;S.ey=e.y;S.ea=e.ang;
  const got=Math.max(1,es*f.max)-f.hp,lost=e.hp-Math.max(1,fs*e.max);
  f.hp=Math.max(1,es*f.max);e.hp=Math.max(1,fs*e.max);
  f.kx=f.ky=0;e.kx=e.ky=0;
  m.events.push({k:'fx',n:'dark',x:f.x,y:f.y,r:f.r+10,col:'#e0303a',i:f.i});
  m.events.push({k:'fx',n:'dark',x:e.x,y:e.y,r:e.r+10,col:'#e0303a',i:f.i});
  m.events.push({k:'text',x:(f.x+e.x)/2,y:(f.y+e.y)/2,txt:'The deal',col:'#ff6a5a',big:true,i:f.i});
  if(got>=1)m.events.push({k:'heal',x:f.x,y:f.y,dmg:got,i:f.i});                   // what changed hands, as numbers on both
  if(lost>=1)m.events.push({k:'text',x:e.x,y:e.y,txt:'-'+Math.round(lost),big:true,i:f.i});
  m.events.push({k:'fx',n:'shake',r:5});
  if(f.sig)m.hurt(e,e.max*.06*f.sig,f,true);              // the fine print
}
BEHAVE.demon={
  init(f){const S=f.s;S.done=0;S.hold=0;S.at=-9;for(const a of f.arms)if(!a.extra)a.dmg*=1+.12*f.sig},
  tick(f,e,m){
    const S=f.s;
    if(S.hold>0){                                         // the moment of the deal: both stand where they were, weapons still
      S.hold-=DT;
      f.x=S.fx;f.y=S.fy;f.ang=S.fa;f.kx=f.ky=0;if(f.cd<.05)f.cd=.05;
      if(!e.gone&&e.hp>0){e.x=S.ex;e.y=S.ey;e.ang=S.ea;e.kx=e.ky=0;if(e.cd<.05)e.cd=.05;if(e.xcd<.05)e.xcd=.05}
      return;
    }
    if(!S.done&&!e.gone&&f.hp>0&&e.hp>0&&f.hp<f.max*.35&&e.hp/e.max>f.hp/f.max)p9deal(f,e,m);
  },
  guard(f,src,dmg,m){
    const S=f.s,e=m.f[1-f.i];
    if(S.hold>0)return 0;
    if(S.done||dmg*f.armor<f.hp||e.gone||!(e.hp>0)||e.hp/e.max<=f.hp/f.max)return 1;
    p9deal(f,e,m);return 0;
  },
  fast:f=>f.s.hold>0?0:1};

// Zeus: thunderbolts thrown at where the rival is going. Every bolt thrown adds a level of charge, and a bolt is as big
// as the charge it was thrown with. Any blow that lands on Zeus empties the charge.
BEHAVE.zeus={
  init(f){const S=f.s;S.b=[];S.t=1;S.c=0;S.max=5+f.sig;S.lost=-9},
  tick(f,e,m,rage){
    const D=FIGHTERS.zeus,S=f.s,B=S.b;
    S.t-=DT;
    if(S.t<=0&&!e.gone){
      S.t=D.cd/(1+.15*f.sig)/f.spdMul;
      const d=gap(e,f)||1,lead=d/420*.6,an=datan2(e.y+e.vy*lead-f.y,e.x+e.vx*lead-f.x)+(m.rnd()-.5)*.1;
      B.push({x:f.x+dcos(an)*f.r,y:f.y+dsin(an)*f.r,vx:dcos(an)*420,vy:dsin(an)*420,c:S.c,an,id:m.t});
      if(S.c<S.max)S.c++;
      m.events.push({k:'shot',x:f.x,y:f.y,i:f.i});
    }
    for(let i=B.length-1;i>=0;i--){
      const q=B[i];
      q.x+=q.vx*DT;q.y+=q.vy*DT;
      if(!e.gone&&dhyp(q.x-e.x,q.y-e.y)<e.r+3+.6*q.c){
        m.events.push({k:'zap',x:q.x-dcos(q.an)*(14+4*q.c),y:q.y-dsin(q.an)*(14+4*q.c),x2:e.x,y2:e.y,i:f.i});
        m.events.push({k:'fx',n:'sparks',x:q.x,y:q.y,num:5+2*q.c,col:'#fff3a0',dir:q.an,spread:2.4,lo:90,hi:220+30*q.c,i:f.i});
        if(q.c>=3)m.events.push({k:'fx',n:'shake',r:1.5+.5*q.c});
        B.splice(i,1);
        m.hurt(e,D.dmg*(1+.45*q.c)*f.dmgMul*rage,f);
        if(q.c>=2)m.knock(e,q,.12*q.c);
        continue;
      }
      if(q.x<0||q.x>AW||q.y<0||q.y>AW){
        m.events.push({k:'fx',n:'sparks',x:Math.min(AW,Math.max(0,q.x)),y:Math.min(AW,Math.max(0,q.y)),num:4+q.c,col:'#fff3a0',dir:q.an+3.1416,spread:2,lo:50,hi:160,i:f.i});
        B.splice(i,1);
      }
    }
  },
  hurt(f,src,dmg,m){
    const S=f.s;
    if(!(S.c>0))return;
    if(S.c>=2)m.events.push({k:'fx',n:'sparks',x:f.x,y:f.y,num:4+2*S.c,col:'#fff3a0',jit:f.r,lo:60,hi:170,i:f.i});
    S.c=0;S.lost=m.t;
  }};

// Prometheus: a ball of fire thrown at the rival. A fire that reaches a wall splits into two smaller ones that come
// back into the arena either side of its bounce; the smallest die at the wall. A fire that touches the rival is spent.
const P9_WEIGH=1.6;
const P9_FIRE_POW=[1,.6,.4,.3],P9_FIRE_R=[7,5.4,4.2,3.4];
BEHAVE.prometheus={
  init(f){const S=f.s;S.f=[];S.t=1.1;S.last=2+(f.sig>=2?1:0)},
  tick(f,e,m,rage){
    const D=FIGHTERS.prometheus,S=f.s,F=S.f;
    S.t-=DT;
    if(S.t<=0&&!e.gone){
      S.t=D.cd/f.spdMul;
      const d=gap(e,f)||1,lead=d/230*.5,an=datan2(e.y+e.vy*lead-f.y,e.x+e.vx*lead-f.x)+(m.rnd()-.5)*.12;
      if(F.length>=10)F.shift();
      F.push({x:f.x+dcos(an)*(f.r+4),y:f.y+dsin(an)*(f.r+4),vx:dcos(an)*230,vy:dsin(an)*230,g:0,t:0,id:m.t});
      m.events.push({k:'shot',x:f.x,y:f.y,i:f.i});
    }
    for(let i=F.length-1;i>=0;i--){
      const q=F[i],r=P9_FIRE_R[q.g];
      q.x+=q.vx*DT;q.y+=q.vy*DT;q.t+=DT;
      if(!e.gone&&dhyp(q.x-e.x,q.y-e.y)<e.r+r){
        F.splice(i,1);
        m.events.push({k:'fx',n:'fire',x:q.x,y:q.y,num:5+r,i:f.i});
        m.hurt(e,D.dmg*P9_FIRE_POW[q.g]*(1+.15*f.sig)*f.dmgMul*rage,f);
        continue;
      }
      let nx=0,ny=0;
      if(q.x<r){nx=1;q.x=r}else if(q.x>AW-r){nx=-1;q.x=AW-r}
      if(q.y<r){ny=1;q.y=r}else if(q.y>AW-r){ny=-1;q.y=AW-r}
      if(!nx&&!ny){if(q.t>8)F.splice(i,1);continue}
      F.splice(i,1);
      m.events.push({k:'fx',n:'embers',x:q.x,y:q.y,num:3+r*.5,col:'#ff8a3a',i:f.i});
      if(q.g>=S.last)continue;                            // the smallest burn out on the wall
      const base=datan2(ny?Math.abs(q.vy)*ny:q.vy,nx?Math.abs(q.vx)*nx:q.vx);
      for(let s=-1;s<2;s+=2){
        if(F.length>=10)break;
        let cx=dcos(base+s*.61),cy=dsin(base+s*.61);
        // both halves must head back into the arena, however shallow the bounce
        if(nx&&cx*nx<.25){cx=.25*nx;cy=(cy<0?-1:1)*.9682}
        if(ny&&cy*ny<.25){cy=.25*ny;cx=(cx<0?-1:1)*.9682}
        F.push({x:q.x,y:q.y,vx:cx*230,vy:cy*230,g:q.g+1,t:0,id:q.id+s*.37+q.g});
      }
    }
  }};

// Anubis: a crook, and a pair of scales. At each weighing the fighter with the larger share of its health left is
// struck, Anubis included; when the two are level, nobody is.
BEHAVE.anubis={
  init(f){const S=f.s;S.t=4-.4*f.sig;S.at=-9;S.x=0;S.y=0},
  tick(f,e,m,rage){
    const D=FIGHTERS.anubis,S=f.s;
    S.t-=DT;
    if(S.t>0||e.gone)return;
    S.t=(5-.4*f.sig)/f.spdMul;
    const lead=e.hp/e.max-f.hp/f.max,amt=D.dmg*P9_WEIGH*f.dmgMul*rage,v=lead>.02?e:lead<-.02?f:null;
    if(!v){m.events.push({k:'text',x:f.x,y:f.y-f.r,txt:'Balanced',col:'#e8c35a',i:f.i});return}
    S.at=m.t;S.x=v.x;S.y=v.y;
    m.events.push({k:'fx',n:'holy',x:v.x,y:v.y,r:v.r+10,i:f.i});
    m.events.push({k:'fx',n:'flash',x:v.x,y:v.y,r:28,i:f.i});
    m.events.push({k:'text',x:v.x,y:v.y-v.r,txt:'Judged',col:'#ffe9a8',i:f.i});
    m.events.push({k:'fx',n:'shake',r:3});
    if(v===e)m.hurt(e,amt*(1+.25*f.sig),f);else m.hurt(f,amt,e,true);
  }};

// Reaper: a scythe that does little, and a clock. Every blow the Reaper takes puts a little time back; when the clock
// runs out the rival is struck for far more than it has.
BEHAVE.reaper={
  init(f,m){const S=f.s;S.max=(P9_HOUR-3*f.sig)*m.len;S.c=S.max;S.at=-9},
  tick(f,e,m){
    const S=f.s;
    S.c-=DT;
    if(S.c>0)return;
    S.c=0;
    if(e.gone)return;                                     // it cannot be reached: the stroke falls when it can
    S.at=m.t;S.c=S.max*.6;
    m.events.push({k:'fx',n:'dark',x:e.x,y:e.y,r:e.r+14,i:f.i});
    m.events.push({k:'text',x:e.x,y:e.y-e.r,txt:'Time',col:'#ff5a4a',big:true,i:f.i});
    m.events.push({k:'fx',n:'shake',r:5});
    m.hurt(e,Math.max(999,e.max*4)/e.armor,f,true);       // far more than it has; the number that shows is 999
  },
  hurt(f,src,dmg){const S=f.s;S.c=Math.min(S.max,S.c+P9_BACK*dmg/f.max)}};

// Lich: plain bolts, and a jar. The jar is set down on its own side at the start. While it stands, no blow can take the
// Lich below 1 health. The rival breaks it by running into it; when it breaks the Lich loses a part of its health and
// is mortal again.
BEHAVE.lich={
  init(f,m){
    const S=f.s;
    S.t=.9;S.said=0;S.broke=-9;S.bx=0;S.by=0;
    S.jar={x:f.i?AW-28-m.rnd()*10:28+m.rnd()*10,y:38+m.rnd()*(AW-76),n:P9_KNOCKS+(f.sig>=2?1:0),cd:0,hit:-9};
    S.n0=S.jar.n;
  },
  tick(f,e,m){
    const D=FIGHTERS.lich,S=f.s,J=S.jar;
    S.t-=DT;
    if(S.t<=0&&!e.gone){S.t=D.cd/f.spdMul;m.shoot(f,D.dmg*(1+.15*f.sig))}
    if(!J)return;
    if(J.cd>0){J.cd-=DT;return}
    if(e.gone||dhyp(e.x-J.x,e.y-J.y)>=e.r+P9_JAR)return;
    J.cd=.5;J.n--;J.hit=m.t;
    m.knock(e,J,.6);
    if(J.n>0){
      m.events.push({k:'fx',n:'shards',x:J.x,y:J.y,num:6,col:'#cfeedd',lo:50,hi:150,i:f.i});
      m.events.push({k:'text',x:J.x,y:J.y-8,txt:'Crack',col:'#cfeedd',i:f.i});
      return;
    }
    S.jar=null;S.broke=m.t;S.bx=J.x;S.by=J.y;
    m.events.push({k:'fx',n:'shatter',x:J.x,y:J.y,num:14,col:'#cfeedd',r:14,i:f.i});
    m.events.push({k:'text',x:J.x,y:J.y-8,txt:'Soul freed',col:'#9ff0c4',big:true,i:f.i});
    m.events.push({k:'fx',n:'shake',r:4});
    m.hurt(f,f.max*.15,e,true);
  },
  hurt(f,src,dmg,m){
    const S=f.s;
    if(!S.jar||f.hp>=1)return;
    f.hp=1;
    if(!S.said){S.said=1;m.events.push({k:'text',x:f.x,y:f.y-f.r,txt:'Undying',col:'#9ff0c4',big:true,i:f.i})}
  }};

// Phoenix: fast, and its touch burns. Once a fight, the blow that would kill it leaves a heap of ashes instead. If the
// rival's body reaches the heap in time the ashes are scattered and it is over; if not, the Phoenix rises from them in
// a burst of fire. While it is ashes there is no ball: the game draws a fighter that is out of reach as a faint ball,
// so its size, and any blades or side gun an upgrade gave it, are put away (S.r, S.arms, S.side) and given back, exactly
// as they were, when it rises or is scattered.
function p9whole(f){const S=f.s;if(S.arms){f.r=S.r;f.arms=S.arms;f.side=S.side;S.arms=null}f.gone=false}
function p9ashes(f,m){
  const S=f.s;
  S.used=1;S.ashMax=S.ash=(2.6-.5*f.sig)/f.spdMul;S.at=m.t;
  S.r=f.r;S.arms=f.arms;S.side=f.side;f.r=.5;f.arms=[];f.side=0;
  f.gone=true;f.hp=Math.max(1,f.hp);f.poisonT=0;f.kx=f.ky=0;
  m.events.push({k:'text',x:f.x,y:f.y-f.r,txt:'Ashes',col:'#d8d2c8',i:f.i});
  m.events.push({k:'fx',n:'fire',x:f.x,y:f.y,num:10,i:f.i});
  m.events.push({k:'fx',n:'shards',x:f.x,y:f.y,num:8,col:'#5a5652',jit:f.r,lo:30,hi:110,i:f.i});
}
BEHAVE.phoenix={
  init(f){const S=f.s;S.used=0;S.ash=0;S.ashMax=1;S.at=-9;S.re=-9},
  tick(f,e,m,rage){
    const D=FIGHTERS.phoenix,S=f.s;
    if(!(S.ash>0)){if(!S.used&&f.hp>0&&f.hp<f.max*.04)p9ashes(f,m);return}
    f.kx=f.ky=0;
    S.ash-=DT;
    const d=gap(e,f);
    if(!e.gone&&d<e.r+10){                                 // the rival rolls through the heap
      S.ash=0;p9whole(f);f.hp=0;
      m.events.push({k:'text',x:f.x,y:f.y-12,txt:'Scattered',col:'#d8d2c8',big:true,i:e.i});
      m.events.push({k:'fx',n:'shards',x:f.x,y:f.y,num:14,col:'#5a5652',dir:datan2(e.vy,e.vx),spread:2.2,lo:60,hi:210,i:f.i});
      return;
    }
    if(S.ash>0)return;
    S.ash=0;S.re=m.t;p9whole(f);f.hp=Math.min(f.max,f.max*(.45+.15*f.sig));
    m.events.push({k:'fx',n:'explode',x:f.x,y:f.y,r:40,i:f.i});
    m.events.push({k:'text',x:f.x,y:f.y-f.r,txt:'Reborn',col:'#ffb04a',big:true,i:f.i});
    if(!e.gone&&d<50){m.hurt(e,D.dmg*1.2*(1+.3*f.sig)*f.dmgMul*rage,f);m.knock(e,f)}
  },
  guard(f,src,dmg,m){
    if(f.s.used||dmg*f.armor<f.hp)return 1;
    p9ashes(f,m);return 0;
  },
  fast:f=>f.s.ash>0?0:1,
  touch:f=>FIGHTERS.phoenix.dmg*(f.s.re>0?1+.25*f.sig:1)};     // risen with its own upgrade, it burns hotter for the rest of the fight

// ---------- art ----------
// Drawn the way the game's current fighters are (brawl-parts*.js): the ball and its emblem are the game's; weapons and
// parts are the pictures in art/weapons through ART; fire is the engine's real fire (FX.flame); light is flat, hard-edged
// and white or gold, with no glow; nothing marks an area with a ring or a dotted line. Everything draws with g, the
// current context. This file is loaded before brawl-art.js, so the pictures are asked for once the page has loaded and
// again the first time one of these hooks runs (p9art), never while this file itself is loading.
const P9_TAU=6.2832,P9_UP=-1.5708;
let p9set=false;
function p9art(){
  if(p9set)return true;
  try{if(typeof ART==='undefined'||!ART||!ART.ok)return false}catch(err){return false}       // not loaded yet, or no real canvas (the tests)
  p9set=true;
  try{
    if(ART.register)ART.register('trident2',[194,126]);
    if(ART.HELD){ART.HELD.paladin='hammer';ART.HELD.angel='sword4';ART.HELD.demon='trident2';ART.HELD.reaper='scythe'}
    if(ART.use){ART.use('priest',['cane']);ART.use('angel',['horn','sword4']);ART.use('anubis',['cane']);ART.use('lich',['flask1']);ART.use('phoenix',['horn'])}
  }catch(err){}
  return true;
}
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('DOMContentLoaded',p9art);
const p9now=()=>typeof NOW==='number'?NOW:0;
const p9hash=(i,k)=>{const v=Math.sin(i*127.1+k*311.7)*43758.5453;return v-Math.floor(v)};
const p9foe=(f,m)=>m&&m.f?m.f[1-f.i]:null;
function p9pic(name){return p9art()?ART.strip(name):null}
// a picture anywhere: (x,y) is where its model's origin goes, len the arena length of one model unit
function p9loose(name,x,y,an,len,o){const T=p9pic(name);if(!T)return false;const a=g.globalAlpha;ART.drawAt(g,T,x,y,an,len,a,o);resetInk(a);return true}
// a picture set into a ball's side like an arm's weapon
function p9held(x,y,r,name,an,len,coat){const T=p9pic(name);if(!T)return false;const a=g.globalAlpha;ART.drawHeld(g,x,y,r,T,an,len,a,coat||0);resetInk(a);return true}
// real fire; false until the engine's film of it is ready
function p9flame(x,y,r,ph,rot,tint){return typeof FX!=='undefined'&&!!FX.flame&&FX.flame(g,x,y,r,ph,rot,tint)}
// a white four-pointed glint, the game's one kind of light
function p9star(x,y,r){
  const w=r*.17;
  g.beginPath();g.moveTo(x,y-r);g.lineTo(x+w,y-w);g.lineTo(x+r,y);g.lineTo(x+w,y+w);g.lineTo(x,y+r);g.lineTo(x-w,y+w);g.lineTo(x-r,y);g.lineTo(x-w,y-w);g.closePath();g.fill();
}
// A shaft of light from the top wall down onto (x,y): two flat bands with hard edges, gold round white, that thin out
// as it fades. p runs from 1 (it has just fallen) to 0. behind: a fighter whose ball the shaft passes behind (the one
// that called it down, when it happens to stand in the way), so it is never seen to strike its own caster.
function p9shaft(x,y,p,w,behind){
  if(!(p>0))return;
  const al=g.globalAlpha,k=Math.min(1,p*2.4),o=w*(.4+.6*p),i=o*.45,ft=o*.7;
  g.save();
  if(behind&&!behind.gone&&behind.hp>0){g.beginPath();g.rect(-20,-20,AW+40,AW+40);g.arc(behind.x,behind.y,behind.r,0,P9_TAU,true);g.clip('evenodd')}
  g.globalAlpha=al*k*.88;g.fillStyle='#f0cb5c';
  g.beginPath();g.moveTo(x-o*.78,-4);g.lineTo(x+o*.78,-4);g.lineTo(x+o,y-ft);g.lineTo(x,y+ft);g.lineTo(x-o,y-ft);g.closePath();g.fill();
  g.globalAlpha=al*k;g.fillStyle='#fffbe6';
  g.beginPath();g.moveTo(x-i*.78,-4);g.lineTo(x+i*.78,-4);g.lineTo(x+i,y-ft*.6);g.lineTo(x,y+ft*.5);g.lineTo(x-i,y-ft*.6);g.closePath();g.fill();
  g.restore();g.globalAlpha=al;
}
// a patch with an uneven edge (never a circle); it keeps its shape for a given seed
function p9blob(x,y,r,seed,lo,rot){
  const N=9,P=[];
  for(let k=0;k<N;k++){const a=k/N*P9_TAU+(rot||0),q=lo+(1-lo)*(.5+.5*Math.sin(seed*1.7+k*2.39+Math.sin(seed+k*.9)*1.3));P.push([x+Math.cos(a)*r*q,y+Math.sin(a)*r*q*.82])}
  g.beginPath();g.moveTo((P[N-1][0]+P[0][0])/2,(P[N-1][1]+P[0][1])/2);
  for(let k=0;k<N;k++){const p=P[k],n=P[(k+1)%N];g.quadraticCurveTo(p[0],p[1],(p[0]+n[0])/2,(p[1]+n[1])/2)}
  g.closePath();
}
// A jagged sliver of lightning from its head (x,y) back along an: a flat yellow shape with a white heart, pointed at
// both ends. amp is how far its kinks stand off its line; seed picks them.
function p9bolt(x,y,an,len,w,amp,seed){
  const c=Math.cos(an),s=Math.sin(an),n=7,A=[],B=[];
  for(let L=0;L<2;L++){
    A.length=0;B.length=0;
    for(let k=0;k<=n;k++){
      const u=k/n,end=k===0||k===n,off=end?0:(k%2?1:-1)*amp*(.5+p9hash(seed,k)),hw=end?0:(L?w*.5:w+.5)*(u<.25?.55+.45*u/.25:.35+.65*(1-u)/.75);
      const px=x-c*len*u-s*off,py=y-s*len*u+c*off;
      A.push([px-s*hw,py+c*hw]);B.push([px+s*hw,py-c*hw]);
    }
    g.fillStyle=L?'#ffffff':'#f2c21c';
    g.beginPath();g.moveTo(A[0][0],A[0][1]);
    for(let k=1;k<=n;k++)g.lineTo(A[k][0],A[k][1]);
    for(let k=n-1;k>=1;k--)g.lineTo(B[k][0],B[k][1]);
    g.closePath();g.fill();
  }
}
// Two wings behind a ball at (x,y), left and right of the emblem. Each is five long curved feathers fanned from the
// shoulder (the game's pale horn picture, which is that shape), the uppermost longest. open 0 = at rest, 1 = spread in
// flight; beat sways the fan a little.
function p9wings(x,y,r,open,tint,beat){
  const T=p9pic('horn');if(!T)return false;
  const al=g.globalAlpha,L=r*(1+.3*open)+8,b=r*.72,sw=(beat||0)*.04;
  for(let s=-1;s<2;s+=2)for(let k=4;k>=0;k--){
    const a=-.62+k*(.3+.04*open)+sw,sh=-.5+.12*k,an=s>0?a:Math.PI-a,sa=s>0?sh:Math.PI-sh,len=L*(1-.12*k);
    ART.drawAt(g,T,x+Math.cos(sa)*b,y+Math.sin(sa)*b,an,len,al,{flip:s>0,lift:3+5*open,snap:true,tint:tint||null,wide:1.15});
  }
  resetInk(al);
  return true;
}
// where on an arm (the first that is not an upgrade's extra blade) a point lies: along and across as shares of its length
function p9onArm(f,along,across){
  for(const A of f.arms){
    if(A.extra)continue;
    const an=f.ang*A.rate+A.a,c=Math.cos(an),s=Math.sin(an),u=f.r+A.l*along,w=A.l*across;
    return [f.x+c*u-s*w,f.y+s*u+c*w];
  }
  return null;
}

// ----- Paladin: the hammer is the game's (ART.HELD); a small glint on its head when the next blow will smite -----
LOOKS.paladin={
  under(){p9art()},
  over(f){
    const S=f.s;
    if(S.n<2||f.gone)return;
    const p=p9onArm(f,.873,0);if(!p)return;
    g.fillStyle='#ffffff';p9star(p[0],p[1],3.4+.5*Math.sin(p9now()*7));
  },
  top(f,m){const S=f.s,age=m.t-S.at;if(age>=0&&age<.36)p9shaft(S.x,S.y,1-age/.36,9,f)}};

// ----- Priest: a crozier at its side; thin gold rays that shorten onto it while it chants (white ones for a chant
// that cannot be broken) -----
LOOKS.priest={
  under(){p9art()},
  over(f){
    if(f.gone)return;
    p9held(f.x,f.y,f.r,'cane',-.95+.254,25,0);            // a crozier: the game's crook, upright at its side
    const S=f.s;
    if(S.rest>0||!(S.ch>0))return;
    const p=Math.max(0,Math.min(1,S.ch/S.dur)),r=f.r,n=12,al=g.globalAlpha,t=p9now();
    for(let k=0;k<n;k++){
      const a=k/n*P9_TAU+.26+t*.25,c=Math.cos(a),s=Math.sin(a),r0=r+3.5,r1=r0+5+(k%2?16:24)*p,w=k%2?.8:1.15;
      g.fillStyle=S.safe?(k%2?'#ffffff':'#fff3c4'):(k%2?'#fff3c4':'#f2c94c');
      g.beginPath();g.moveTo(f.x+c*r0,f.y+s*r0);g.lineTo(f.x+c*r1-s*w,f.y+s*r1+c*w);g.lineTo(f.x+c*r1+s*w,f.y+s*r1-c*w);g.closePath();g.fill();
    }
    g.globalAlpha=al;
  },
  top(f,m){const S=f.s,age=m.t-S.at;if(age>=0&&age<.4)p9shaft(S.x,S.y,1-age/.4,10,f)}};

// ----- Angel: wings; in the air it is drawn here, above everything, over its own shadow -----
LOOKS.angel={
  under(){p9art()},
  back(f){if(!f.gone)p9wings(f.x,f.y,f.r,0,null,Math.sin(p9now()*4.5)*.8)},
  top(f,m){
    const S=f.s;
    if(!f.gone||!(S.fly>0)||!p9art())return;
    const h=Math.max(0,Math.min(1,(S.dur-S.fly)/.24,S.fly/.14)),r=f.r*(1+.15*h),x=f.x-6*h,y=f.y-17*h,al=g.globalAlpha;
    let pic=null;try{pic=ART.ball(f.key,f.col||FIGHTERS.angel.color,224)}catch(err){}
    if(!pic)return;
    g.globalAlpha=al*.46;g.fillStyle='#000000';g.beginPath();g.ellipse(f.x+4,f.y+6,f.r*(.95-.22*h),f.r*(.74-.18*h),.7,0,P9_TAU);g.fill();g.globalAlpha=al;
    p9wings(x,y,r,h,null,Math.sin(p9now()*11)*1.6);
    ART.drawBall(g,pic,x,y,r,al,false,false);
    for(const A of f.arms)p9held(x,y,r,'sword4',f.ang*A.rate+A.a,A.l*(1+.15*h),0);      // its own sword and any extra blade are the same picture
    resetInk(al);
  }};

// ----- Demon: the trident is the game's; the deal is a hard red line from one to the other while they stand still -----
LOOKS.demon={
  under(){p9art()},
  top(f,m){
    const S=f.s,e=p9foe(f,m);
    if(!(S.hold>0)||!e||!(e.hp>0))return;
    const dx=e.x-f.x,dy=e.y-f.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,x1=f.x+ux*(f.r+1),y1=f.y+uy*(f.r+1),x2=e.x-ux*(e.r+1),y2=e.y-uy*(e.r+1),p=Math.min(1,S.hold/.2),al=g.globalAlpha;
    if(d<f.r+e.r+4)return;
    g.lineCap='butt';g.globalAlpha=al*p;
    for(const L of [['#5e0a12',6.4],['#e0262f',4],['#ffd0c4',1.3]]){g.strokeStyle=L[0];g.lineWidth=L[1];g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()}
    g.fillStyle='#ffffff';p9star(x1,y1,6);p9star(x2,y2,6);
    g.globalAlpha=al;
  }};

// ----- Zeus: charge crackles on its rim; a bolt is a jagged sliver of lightning, bigger with the charge it carries -----
LOOKS.zeus={
  under(){p9art()},
  over(f){
    const S=f.s,n=Math.min(8,S.c|0);
    if(!n||f.gone)return;
    const t=p9now(),r=f.r;
    for(let k=0;k<n;k++){
      const tick=Math.floor(t*9+k*.37),a0=p9hash(tick,k)*P9_TAU,span=.5+.3*p9hash(tick,k+9);
      if(p9hash(tick,k+31)<.25)continue;                  // each arc is there most of the time, never still
      const x1=f.x+Math.cos(a0)*(r+1.2),y1=f.y+Math.sin(a0)*(r+1.2),x2=f.x+Math.cos(a0+span)*(r+1.2),y2=f.y+Math.sin(a0+span)*(r+1.2);
      p9bolt(x2,y2,Math.atan2(y2-y1,x2-x1),Math.hypot(x2-x1,y2-y1),.7,1.5,tick+k*7);
    }
  },
  top(f,m){
    const t=p9now();
    for(const q of f.s.b)p9bolt(q.x,q.y,q.an,Math.min(24+8*q.c,(m.t-q.id)*420+f.r*.6),1.6+.6*q.c,1.4+.55*q.c,Math.floor(t*18)+q.id*50);
  }};

// ----- Prometheus: fire, and nothing else -----
LOOKS.prometheus={
  under(){p9art()},
  over(f){                                                // the next fire, gathering in its grip
    const S=f.s;
    if(f.gone||!(S.t<.7))return;
    const p=1-Math.max(0,S.t)/.7,a=f.aim,d=f.r+2+2*p,t=p9now();
    p9flame(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,3+6*p,.2+.16*((t*2.3)%1),Math.floor(t*9)*2.1);
  },
  top(f,m){
    const t=p9now();
    for(const q of f.s.f){
      const r=P9_FIRE_R[q.g],sd=q.id*17;
      p9flame(q.x,q.y,r*2.5,.3+.14*((t*2.1+sd)%1),sd+Math.floor(t*8+sd)*2.1);
      p9flame(q.x,q.y,r*1.7,.12+.1*((t*3.1+sd*.7)%1),sd*1.3+Math.floor(t*11+sd)*1.7);
    }
  }};

// ----- Anubis: a crook, turned so its shaft lies along the arm and its hook hangs to one side (as the rules hit) -----
function p9scales(cx,cy,tilt){
  const c=Math.cos(tilt),s=Math.sin(tilt),bw=8.5,lx=cx-c*bw,ly=cy-s*bw,rx=cx+c*bw,ry=cy+s*bw,drop=5.2;
  const path=()=>{
    g.beginPath();
    g.moveTo(cx,cy-2.2);g.lineTo(cx,cy+9);g.moveTo(cx-4,cy+9.4);g.lineTo(cx+4,cy+9.4);
    g.moveTo(lx,ly);g.lineTo(rx,ry);
    for(const p of [[lx,ly],[rx,ry]]){g.moveTo(p[0],p[1]);g.lineTo(p[0]-3.4,p[1]+drop);g.moveTo(p[0],p[1]);g.lineTo(p[0]+3.4,p[1]+drop)}
  };
  g.lineCap='round';g.lineJoin='round';
  path();g.strokeStyle='#1c1407';g.lineWidth=2.5;g.stroke();
  for(const p of [[lx,ly],[rx,ry]]){g.beginPath();g.moveTo(p[0]-4.4,p[1]+drop);g.lineTo(p[0]+4.4,p[1]+drop);g.quadraticCurveTo(p[0],p[1]+drop+4.6,p[0]-4.4,p[1]+drop);g.closePath();g.fillStyle='#e8c35a';g.fill();g.strokeStyle='#1c1407';g.lineWidth=.9;g.stroke()}
  path();g.strokeStyle='#e8c35a';g.lineWidth=1.2;g.stroke();
  g.fillStyle='#fff3c4';g.beginPath();g.moveTo(cx,cy-3.4);g.lineTo(cx+1.5,cy-1.9);g.lineTo(cx,cy-.4);g.lineTo(cx-1.5,cy-1.9);g.closePath();g.fill();
}
LOOKS.anubis={
  under(){p9art()},
  arm(f,A,x1,y1,x2,y2){                                   // only until the picture has arrived: a plain wooden rod
    if(p9pic('cane'))return;
    g.lineCap='round';g.strokeStyle='#090b0d';g.lineWidth=3.2;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();
    g.strokeStyle='#a8703a';g.lineWidth=1.8;g.stroke();
  },
  over(f){
    for(const A of f.arms)if(!A.extra)p9held(f.x,f.y,f.r,'cane',f.ang*A.rate+A.a+.254,A.l*1.05,f.poison?.36:0);
  },
  top(f,m){
    const S=f.s,e=p9foe(f,m),age=m.t-S.at;
    if(age>=0&&age<.4)p9shaft(S.x,S.y,1-age/.4,10,Math.hypot(S.x-f.x,S.y-f.y)>f.r?f:null);
    if(!e||f.gone||m.over||!(S.t<1.05))return;
    // the scales, for the second before a weighing: the pan on the side of whoever is ahead sinks
    const lead=e.hp/e.max-f.hp/f.max,side=e.x>=f.x?1:-1,want=lead>.02?side:lead<-.02?-side:0,p=Math.min(1,(1.05-S.t)/.3);
    let cy=f.y-f.r-23;if(cy<9)cy=f.y+f.r+6;
    const al=g.globalAlpha;g.globalAlpha=al*Math.min(1,(1.05-S.t)/.12);
    p9scales(Math.min(AW-14,Math.max(14,f.x)),cy,want*.34*p);
    g.globalAlpha=al;
  }};

// ----- Reaper: the scythe is the game's; the seconds left stand over the rival's name -----
LOOKS.reaper={
  under(){p9art()},
  top(f,m){
    const S=f.s,e=p9foe(f,m);
    if(!e||!(e.hp>0)||m.over||!(f.hp>0))return;
    const n=Math.max(0,Math.ceil(S.c-.0001)),hot=S.c<=5,fr=S.c-Math.floor(S.c),pop=hot?1+.4*Math.max(0,(fr-.75)/.25):1,fs=(hot?12.5:9)*pop;
    const nf=Math.max(6.2,Math.min(8.6,e.r*.3)),txt=String(n);
    let y=e.y-e.r-nf*1.5-fs*.56-.5;
    if(y<fs*.7+1)y=e.y+e.r+fs*.75;
    const x=Math.min(AW-8,Math.max(8,e.x)),al=g.globalAlpha;
    g.font='700 '+fs.toFixed(1)+'px '+(typeof FONT==='string'?FONT:'serif');g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
    g.globalAlpha=al*(e.gone?.55:1);
    g.lineWidth=fs*.34;g.strokeStyle='rgba(0,0,0,.82)';g.strokeText(txt,x,y);
    g.fillStyle=hot?'#ff4a3a':'#f3ead6';g.fillText(txt,x,y);
    g.globalAlpha=al;
  }};

// ----- Lich: the jar on the floor, a cold flame over its mouth, a crack for every knock it has taken -----
LOOKS.lich={
  under(f,m){
    p9art();
    const S=f.s,J=S.jar;
    if(!J)return;
    const t=p9now(),al=g.globalAlpha,jolt=Math.max(0,1-(m.t-J.hit)/.25),x=J.x+Math.sin(t*60)*1.4*jolt,y=J.y;
    if(!p9loose('flask1',x,y+2,P9_UP,P9_JAR*2.3,{lift:2.6})){
      g.fillStyle='rgba(0,0,0,.45)';g.beginPath();g.ellipse(x+2,y+3,7,8.5,0,0,P9_TAU);g.fill();
      g.fillStyle='#6fae4a';g.beginPath();g.ellipse(x,y+2,6.5,8,0,0,P9_TAU);g.fill();
    }
    const lost=S.n0-J.n;
    if(lost>0){                                           // cracks in the glass
      g.lineCap='round';g.lineJoin='round';g.strokeStyle='#17301c';g.lineWidth=.9;g.beginPath();
      g.moveTo(x-3.4,y-1);g.lineTo(x-.6,y+2.4);g.lineTo(x-2.4,y+5.4);g.lineTo(x+.8,y+9);
      g.moveTo(x-.6,y+2.4);g.lineTo(x+3.4,y+3.6);
      if(lost>1){g.moveTo(x+4.4,y+.4);g.lineTo(x+2.2,y+5.2);g.lineTo(x+4.2,y+8)}
      g.stroke();
    }
    const fy=y-P9_JAR*1.55,fl=Math.sin(t*9);                // the soul: a cold flame over the jar's mouth, pale at its heart
    p9flame(x,fy,7.6+.7*fl,.3+.14*((t*1.9)%1),Math.floor(t*8)*2.1,'#17a866');
    p9flame(x,fy+.6,4.5+.4*fl,.14+.1*((t*2.6)%1),Math.floor(t*10)*1.7,'#dcfff0');
    g.globalAlpha=al;
  }};

// ----- Phoenix: warm wings; the heap of ashes it leaves, with the fire coming back into it -----
LOOKS.phoenix={
  under(f,m){
    p9art();
    const S=f.s;
    if(!(S.ash>0))return;
    const p=Math.max(0,Math.min(1,1-S.ash/S.ashMax)),x=f.x,y=f.y+2,sd=(S.at*37)%50,t=p9now(),al=g.globalAlpha;
    g.globalAlpha=al*.55;g.fillStyle='#000000';p9blob(x+2.6,y+3,15,sd,.74,0);g.fill();
    g.globalAlpha=al;
    g.fillStyle='#3d3a38';p9blob(x,y,15,sd,.74,0);g.fill();
    g.fillStyle='#5d5955';p9blob(x-1.6,y-2,10.6,sd+3,.72,.8);g.fill();
    g.fillStyle='#807a74';p9blob(x-2.8,y-3.4,6,sd+5,.72,1.9);g.fill();
    for(let k=0;k<6;k++){                                 // embers still alive in it
      if(Math.sin(t*(4+k*.9)+k*2.1)<-.25+.5*(1-p))continue;
      const a=k*2.4+sd,d=2.5+8*p9hash(k,sd),z=1+.6*p9hash(k,sd+2);
      g.fillStyle=k%2?'#ffd257':'#ff7a2a';g.fillRect(x+Math.cos(a)*d-z/2,y+Math.sin(a)*d*.8-z/2,z,z);
    }
    p9flame(x-.5,y-3.5-3*p,3+9*p,.22+.16*((t*2)%1),Math.floor(t*8)*2.1);
    g.globalAlpha=al;
  },
  back(f){if(!f.gone)p9wings(f.x,f.y,f.r,.25,'#ffa24a',Math.sin(p9now()*6)*1)}};
