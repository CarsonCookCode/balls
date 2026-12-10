// Ninth pack of fighter classes for Duel King: the holy, the damned and the old gods. These are CANDIDATE units: the
// file is loaded only by units.html (the review page), never by the game, so it changes nothing about how the game's
// own classes fight. Each class adds a row to FIGHTERS, a block to BEHAVE and its art to LOOKS. The first half is pure
// simulation (it loads in Node with only the game's simulation files before it); the second half is drawing and only
// runs in the page. Every top-level name here starts with p9/P9.
//
// Round 2 (2026-12-11), after the owner's review of the page. Their notes, and what answers each:
//   Paladin    "Should have some healing ability too"                    badly hurt, it lays on hands and heals, once
//   Priest     "swinging and healing and bouncing light rays ... a cane or staff"   a crozier that swings and heals,
//              and rays of light that bounce off the walls, burn the rival and mend the Priest
//   Angel      "Animation looks a little janky ... more realistic and smooth"   one eased cycle: spread, lift, glide, dive
//   Demon      "some kind of bleed ability too, and something spooky"   trident wounds bleed; the deal darkens the arena
//   Prometheus "Make the fire a bit more dramatic and realistic looking"   a torch, layered fire, flares, scorches
//   Anubis     "Make it a better more clear ability"                     Mummify, in place of the scales: a blow wraps the
//              rival in linen and holds it still, and the next blow lands double
//   Phoenix    "Make ashes look better"                                  a heap of flakes with live embers
// Every unit also says what it is doing in sound: {k:'snd',n:<name>} events, which only the review page reads.

// ---------- simulation ----------
// As in brawl-sim.js, dmg is each class's single damage dial and f.sig (0-3) is the level of its signature upgrade.
FIGHTERS.paladin   ={name:'Paladin',   color:'#e3b548',hp:100,speed:175,spin:5,  dmg:14,long:0,long3:0,cd:.3, arms:[{a:0,l:34,head:3.8,hs:[.873,-.327,.873,.327]}],desc:'Every third blow of its warhammer calls down a bolt of light. Badly hurt, it lays on hands and heals itself, once.',sig:['Zeal','Its smite hits much harder, and its healing mends more'],sfx:{hit:'iron'}};
FIGHTERS.priest    ={name:'Priest',    color:'#e9e2c8',hp:82,speed:165,spin:4.2,dmg:9.78,long:0,long3:0,cd:.5,arms:[{a:0,l:30,head:2.2,hs:[.97,.03,.9,.38]}],desc:'Its staff heals it with every blow. Its rays of light bounce off the walls, burning the rival and mending the Priest.',sig:['Devotion','Its rays bounce once more, and all its healing is stronger'],sfx:{hit:''}};
FIGHTERS.angel     ={name:'Angel',     color:'#8ecff5',hp:85,speed:170,spin:4.5,dmg:11.23,long:0,long3:0,cd:.4, arms:[{a:0,l:30}],desc:'Takes to the air where nothing can reach it, then dives on its rival.',sig:['Ascension','Flies more often and dives harder'],sfx:{hit:'slash'}};
FIGHTERS.demon     ={name:'Demon',     color:'#b3202e',hp:70,speed:170,spin:4.2,dmg:9.53,long:0,long3:0,cd:.45,arms:[{a:0,l:32,head:4.5,hs:[.8,-.26,.8,.26]}],desc:'Its trident leaves wounds that bleed. When it is losing badly, it trades health with its rival. Once.',sig:['Fine print','Its trident hits and bleeds harder, and the deal burns the rival'],sfx:{hit:'metal'}};
FIGHTERS.zeus      ={name:'Zeus',      color:'#5d7de8',hp:100,speed:165,spin:0,  dmg:5.75, long:0,long3:0,cd:1.1,arms:[],desc:'Hurls thunderbolts, each bigger than the last. Hit Zeus and he starts over.',sig:['Thunderhead','Builds one more level of charge, and throws faster'],sfx:{hit:'',shot:'cast'}};
FIGHTERS.prometheus={name:'Prometheus',color:'#e8742c',hp:100,speed:165,spin:0,  dmg:17.11,long:0,long3:0,cd:2.4,arms:[],desc:'Throws a ball of fire that splits in two at every wall.',sig:['Wildfire','Fires burn hotter, and split once more'],sfx:{hit:'',shot:'fire'}};
FIGHTERS.anubis    ={name:'Anubis',    color:'#4a3b6b',hp:100,speed:165,spin:4.6,dmg:12.3,long:0,long3:0,cd:.4,arms:[{a:0,l:30,head:2.2,hs:[.97,.03,.9,.38]}],desc:'A blow of its crook wraps the rival in linen and holds it still. Its next blow on the bound rival lands double.',sig:['Embalmer','Binds for longer, and the blow on a bound rival is heavier'],sfx:{hit:'wood'}};
FIGHTERS.reaper    ={name:'Reaper',    color:'#5a5f73',hp:100,speed:165,spin:3.6,dmg:24.98, long:0,long3:0,cd:.45,arms:[{a:0,l:30,head:2.6,hs:[.96,-.47,.96,.61]}],desc:'Its clock is running. When it reaches zero, the rival dies. Hitting the Reaper wins back time.',sig:['Final hour','The clock starts shorter'],sfx:{hit:'slash'}};
FIGHTERS.lich      ={name:'Lich',      color:'#4f7f8f',hp:100,speed:160,spin:0,  dmg:15.17, long:0,long3:0,cd:1.3,arms:[],desc:'Keeps its soul in a jar across the arena. It cannot die while the jar stands.',sig:['Deep vault','Its bolts hit harder; a sturdier jar'],sfx:{hit:'bones',shot:'cast'}};
FIGHTERS.phoenix   ={name:'Phoenix',   color:'#ff5a1f',hp:75,speed:205,spin:0,  dmg:20.17,long:0,long3:0,cd:.5, arms:[],desc:'Falls to ashes when it dies and rises again, unless the rival scatters the ashes first.',sig:['Eternal flame','Rises sooner and stronger'],sfx:{hit:'fire'}};
ROSTER.push('paladin','priest','angel','demon','zeus','prometheus','anubis','reaper','lich','phoenix');

// what sudden death multiplies damage by, for the hooks that are not handed it
const p9rage=m=>m.t>m.sudden?1+(m.t-m.sudden)*.2:1;
const p9clamp=(v,lo,hi)=>v<lo?lo:v>hi?hi:v;
// a sound of f's mechanic, for the review page: v is its volume (0 to 1.5), r its playback rate (lower = deeper)
function p9snd(m,f,n,v,r){const e={k:'snd',n,x:f.x,y:f.y,i:f.i};if(v!==undefined)e.v=v;if(r!==undefined)e.r=r;m.events.push(e)}
// Holds e exactly at (x,y), turned to a, with its weapons still, for the step being played; f is the one holding it.
// A fighter is moved before its own tick, so when the holder is the first of the two, e has yet to move in this step
// and is set back by exactly what that move will be: it is then seen standing still, not a step to one side.
function p9pin(f,e,x,y,a){
  let bx=0,by=0;
  if(f.i<e.i&&!(e.stunT>0)){const H=BEHAVE[e.key],sl=(e.slowT>DT?.6:1)*(H&&H.fast?H.fast(e):1);bx=e.vx*sl*DT;by=e.vy*sl*DT}
  e.x=x-bx;e.y=y-by;e.ang=a;e.kx=e.ky=0;
  if(e.cd<.05)e.cd=.05;if(e.xcd<.05)e.xcd=.05;
}
// The Reaper's clock, in seconds of a rung-1 fight; the Lich's jar: how wide it is and how many knocks it takes.
const P9_HOUR=21,P9_BACK=8,P9_JAR=10,P9_KNOCKS=2;

// Paladin: a warhammer. Its blows are counted; a moment after every third one, light falls on the rival. And once a
// fight, the first time it is below half its health, it lays on hands: light stands on the Paladin for most of a second
// and gives it back a fifth of its health (P9_LAY), a little at a time (the numbers run together into one that
// climbs). A bigger share made its fights long and, to stay fair, its hammer weak.
const P9_LAY=.2,P9_LAY_T=.7;
BEHAVE.paladin={
  init(f){const S=f.s;S.n=0;S.fall=0;S.busy=false;S.at=-9;S.x=0;S.y=0;S.mend=-9;S.lay=0;S.laid=0;S.lt=0},
  tick(f,e,m,rage){
    const D=FIGHTERS.paladin,S=f.s;
    if(!S.laid&&f.hp>0&&f.hp<f.max*.5){
      S.laid=1;S.lay=P9_LAY_T;S.lt=0;S.mend=m.t;
      m.events.push({k:'fx',n:'holy',x:f.x,y:f.y,r:f.r+12,i:f.i});
      m.events.push({k:'text',x:f.x,y:f.y-f.r,txt:'Lay on hands',col:'#ffe9a8',i:f.i});
      p9snd(m,f,'holy',.9,.8);p9snd(m,f,'heal',1);
    }
    if(S.lay>0){
      S.lay-=DT;S.lt-=DT;
      if(S.lt<=0&&f.hp>0){
        S.lt=.1;
        const h=Math.min(f.max*P9_LAY*(1+.2*f.sig)/7,f.max-f.hp);
        if(h>.05){f.hp+=h;m.events.push({k:'heal',x:f.x,y:f.y,dmg:h,i:f.i})}
      }
    }
    if(!(S.fall>0))return;
    S.fall-=DT;
    if(S.fall>0)return;
    if(e.gone){S.fall=.05;return}                         // out of reach: the light waits for it
    S.at=m.t;S.x=e.x;S.y=e.y;
    m.events.push({k:'fx',n:'holy',x:e.x,y:e.y,r:e.r+12,i:f.i});
    m.events.push({k:'fx',n:'flash',x:e.x,y:e.y,r:30,i:f.i});
    m.events.push({k:'text',x:e.x,y:e.y-e.r,txt:'Smite',col:'#ffe9a8',i:f.i});
    m.events.push({k:'fx',n:'shake',r:3});
    p9snd(m,f,'holy',1);
    S.busy=true;m.hurt(e,D.dmg*1.6*(1+.5*f.sig)*f.dmgMul*rage,f);S.busy=false;
    m.knock(e,f,.5);
  },
  dealt(f){const S=f.s;if(S.busy||S.fall>0)return;if(++S.n>=3){S.n=0;S.fall=.2}}};

// Priest: a crozier that swings, and rays of light. It has less health than most (82) and mends itself instead: with
// 100 its fights ran close to half a minute. Every blow of the staff mends it by a share of the blow. Every
// couple of seconds a ray leaves the head of the staff for the rival; it passes through whatever it meets and comes off
// the walls a few times before it is spent. A ray burns the rival each time it crosses it, and one that has been off a
// wall mends the Priest each time it crosses him. It leaves a wall as light would, bent a little (P9_BEND at most)
// toward whoever it is meant for next: the rival until it has burned it, then the Priest, then the rival again.
const P9_RAY_V=250,P9_RAY_R=5,P9_BEND=.5;
BEHAVE.priest={
  init(f){const S=f.s;S.rays=[];S.t=1.3;S.busy=0;S.mend=-9},
  tick(f,e,m,rage){
    const D=FIGHTERS.priest,S=f.s,Q=S.rays,V=P9_RAY_V;
    S.t-=DT;
    if(S.t<=0&&!e.gone){
      S.t=2.3/f.spdMul;
      let sx=f.x,sy=f.y;                                  // from the crook of the staff
      for(const A of f.arms){if(A.extra)continue;const a=f.ang*A.rate+A.a,u=f.r+A.l*.93,w=A.l*.2;sx=f.x+dcos(a)*u-dsin(a)*w;sy=f.y+dsin(a)*u+dcos(a)*w;break}
      sx=p9clamp(sx,2,AW-2);sy=p9clamp(sy,2,AW-2);
      const d=dhyp(e.x-sx,e.y-sy)||1,lead=d/V*.7,an=datan2(e.y+e.vy*lead-sy,e.x+e.vx*lead-sx);
      if(Q.length>=6)Q.shift();
      Q.push({x:sx,y:sy,vx:dcos(an)*V,vy:dsin(an)*V,left:3+f.sig,b:0,want:0,in:0,me:0,id:m.t});
      m.events.push({k:'fx',n:'flash',x:sx,y:sy,r:18,i:f.i});
      p9snd(m,f,'holy',.75,1.15);
    }
    for(let i=Q.length-1;i>=0;i--){
      const q=Q[i];
      q.x+=q.vx*DT;q.y+=q.vy*DT;
      let nx=0,ny=0;
      if(q.x<0){q.x=0;nx=1}else if(q.x>AW){q.x=AW;nx=-1}
      if(q.y<0){q.y=0;ny=1}else if(q.y>AW){q.y=AW;ny=-1}
      if(nx||ny){
        if(q.left<=0){                                    // spent
          Q.splice(i,1);
          m.events.push({k:'fx',n:'sparks',x:q.x,y:q.y,num:6,col:'#ffe9a8',dir:datan2(ny,nx),spread:2.4,lo:40,hi:140,i:f.i});
          continue;
        }
        q.left--;q.b++;
        let vx=nx?Math.abs(q.vx)*nx:q.vx,vy=ny?Math.abs(q.vy)*ny:q.vy;
        const T=q.want?f:e;
        if(q.want||!e.gone){
          const base=datan2(vy,vx),lead=dhyp(T.x-q.x,T.y-q.y)/V*.6;
          let to=datan2(T.y+T.vy*lead-q.y,T.x+T.vx*lead-q.x)-base;
          while(to>D_PI)to-=2*D_PI;
          while(to<-D_PI)to+=2*D_PI;
          const a=base+p9clamp(to,-P9_BEND,P9_BEND);
          vx=dcos(a)*V;vy=dsin(a)*V;
          // never back into the wall it has just left
          if(nx&&vx*nx<V*.15){vx=V*.15*nx;vy=(vy<0?-1:1)*V*.9887}
          if(ny&&vy*ny<V*.15){vy=V*.15*ny;vx=(vx<0?-1:1)*V*.9887}
        }
        q.vx=vx;q.vy=vy;
        m.events.push({k:'fx',n:'flash',x:q.x,y:q.y,r:16,i:f.i});
        p9snd(m,f,'touch',.4,1.7);
      }
      if(!e.gone&&dhyp(q.x-e.x,q.y-e.y)<e.r+P9_RAY_R){
        if(!q.in){
          q.in=1;q.want=1;
          m.events.push({k:'fx',n:'sparks',x:q.x,y:q.y,num:7,col:'#ffe9a8',dir:datan2(q.vy,q.vx),spread:1.6,lo:70,hi:200,i:f.i});
          S.busy=1;m.hurt(e,D.dmg*.6*f.dmgMul*rage,f);S.busy=0;
        }
      }else q.in=0;
      if(dhyp(q.x-f.x,q.y-f.y)<f.r+P9_RAY_R){
        if(!q.me&&q.b>0){
          q.me=1;q.want=0;
          const h=Math.min(D.dmg*.4*(1+.25*f.sig)*f.dmgMul,f.max-f.hp);
          if(h>.5&&f.hp>0){f.hp+=h;S.mend=m.t;m.events.push({k:'heal',x:f.x,y:f.y,dmg:h,i:f.i});p9snd(m,f,'heal',.8)}
        }
      }else q.me=0;
    }
  },
  dealt(f,v,dmg,m){
    const S=f.s;
    if(S.busy){p9snd(m,f,'saberhit',.5,1.3);return}        // a ray, not the staff
    p9snd(m,f,'wood',.7);
    const h=Math.min(dmg*.4*(1+.25*f.sig),f.max-f.hp);
    if(h>.5&&f.hp>0){f.hp+=h;m.events.push({k:'heal',x:f.x,y:f.y,dmg:h,i:f.i})}
  }};

// Angel: a sword, and wings. Every few seconds it spreads its wings (S.pre), leaves the floor (S.fly), glides to a
// place beside its rival and dives there; a rival still within reach of the landing is struck and thrown. In the air
// nothing can touch it and its sword touches nothing. Everything about the flight is eased so that it can be drawn
// without a jolt: it turns toward its mark a little each step, it slows as it nears it (S.sp, which `fast` hands the
// engine), and it picks its speed up again over a few steps once it is down. While it is up there is no ball on the
// floor: the game draws a fighter that is out of reach as a faint ball where it stands, so its size, its blades and any
// side gun are put away (S.r, S.arms, S.side), as the Phoenix's are, and given back exactly as they were when it lands.
// The drawing lifts the Angel off its shadow by a height worked out from S.fly (p9lift in the art half).
function p9aloft(f,m){
  const S=f.s;
  S.r=f.r;S.arms=f.arms;S.side=f.side;f.r=.01;f.arms=[];f.side=0;
  f.gone=true;S.fly=S.dur;S.up=m.t;S.wx=f.vx*S.sp;S.wy=f.vy*S.sp;
  m.events.push({k:'fx',n:'leaves',x:f.x,y:f.y,num:5,col:'#ffffff',jit:S.r,lo:20,hi:70,i:f.i});
  p9snd(m,f,'flap',.9);
}
function p9alight(f){const S=f.s;if(S.arms){f.r=S.r;f.arms=S.arms;f.side=S.side;S.arms=null}f.gone=false}
BEHAVE.angel={
  init(f){const S=f.s;S.t=2.4;S.pre=0;S.fly=0;S.dur=1.5;S.sp=1;S.up=-9;S.land=-9;S.r=f.r;S.arms=null;S.side=0;S.dove=0;S.wx=0;S.wy=0},
  tick(f,e,m,rage){
    const D=FIGHTERS.angel,S=f.s;
    if(!(S.fly>0)){
      if(S.sp<1)S.sp=Math.min(1,S.sp+(1-S.sp)*.1+.004);
      if(S.pre>0){S.pre-=DT;if(S.pre<=0)p9aloft(f,m)}
      else{S.t-=DT;if(S.t<=0)S.pre=.32}
      return;
    }
    S.fly-=DT;f.kx=f.ky=0;
    const R=S.r;
    // The velocity it wants: the rival's own, plus whatever closes the gap to its mark (a place beside the rival, on the
    // side it is coming from), no faster than one and a half times its speed. The velocity it has (S.wx, S.wy) follows
    // that a little each step, so it banks round and slows onto its mark instead of turning or stopping at once.
    let wx=0,wy=0;
    if(!e.gone){
      const d=gap(e,f)||1,st=R+e.r+2,tx=p9clamp(e.x+(f.x-e.x)/d*st,R,AW-R),ty=p9clamp(e.y+(f.y-e.y)/d*st,R,AW-R);
      wx=e.vx+e.kx+(tx-f.x)*4.2;wy=e.vy+e.ky+(ty-f.y)*4.2;
      const w=dhyp(wx,wy),top=f.speed*1.5;
      if(w>top){wx*=top/w;wy*=top/w}
    }
    S.wx+=(wx-S.wx)*.1;S.wy+=(wy-S.wy)*.1;
    const w=dhyp(S.wx,S.wy);
    if(w>1){f.vx=S.wx/w*f.speed;f.vy=S.wy/w*f.speed;S.sp=w/f.speed}else S.sp=0;
    f.x=p9clamp(f.x,R,AW-R);f.y=p9clamp(f.y,R,AW-R);
    if(!S.dove&&S.fly<.3){S.dove=1;p9snd(m,f,'whoosh',.6,.8)}
    if(S.fly>0)return;
    p9alight(f);S.land=m.t;S.dove=0;S.t=(5-.6*f.sig-S.dur)/f.spdMul;
    m.events.push({k:'fx',n:'leaves',x:f.x,y:f.y,num:9,col:'#ffffff',jit:f.r*1.4,lo:30,hi:120,i:f.i});
    m.events.push({k:'fx',n:'shake',r:3});
    const d=gap(e,f)||1;
    if(!e.gone&&d<f.r+e.r+16){
      m.events.push({k:'fx',n:'sparks',x:(f.x+e.x)/2,y:(f.y+e.y)/2,num:9,col:'#ffffff',lo:90,hi:260,i:f.i});
      p9snd(m,f,'holy',.9);
      m.hurt(e,D.dmg*2*(1+.15*f.sig)*f.dmgMul*rage,f);m.knock(e,f);
    }else p9snd(m,f,'thump',.6);
  },
  fast:f=>f.s.sp};

// Demon: a trident whose wounds bleed. Every blow opens one (three at most at a time), and for three seconds after the
// last blow the rival loses a little health twice a second for each. Once, when the Demon is nearly beaten and its
// rival is not, the two trade their shares of health. A blow that would have killed it outright is refused and settles
// the deal instead. The blood that falls is kept (S.drops) so it can be seen on the floor for a while.
function p9deal(f,e,m){
  const S=f.s,fs=Math.max(0,f.hp)/f.max,es=e.hp/e.max;
  S.done=1;S.hold=.9;S.at=m.t;S.fx=f.x;S.fy=f.y;S.fa=f.ang;S.ex=e.x;S.ey=e.y;S.ea=e.ang;
  const got=Math.max(1,es*f.max)-f.hp,lost=e.hp-Math.max(1,fs*e.max);
  f.hp=Math.max(1,es*f.max);e.hp=Math.max(1,fs*e.max);
  f.kx=f.ky=0;e.kx=e.ky=0;
  m.events.push({k:'fx',n:'dark',x:f.x,y:f.y,r:f.r+10,col:'#e0303a',i:f.i});
  m.events.push({k:'fx',n:'dark',x:e.x,y:e.y,r:e.r+10,col:'#e0303a',i:f.i});
  m.events.push({k:'text',x:(f.x+e.x)/2,y:(f.y+e.y)/2,txt:'The deal',col:'#ff6a5a',big:true,i:f.i});
  if(got>=1)m.events.push({k:'heal',x:f.x,y:f.y,dmg:got,i:f.i});                   // what changed hands, as numbers on both
  if(lost>=1)m.events.push({k:'text',x:e.x,y:e.y,txt:'-'+Math.round(lost),big:true,i:f.i});
  m.events.push({k:'fx',n:'shake',r:5});
  p9snd(m,f,'dark',1.2,.85);
  if(f.sig)m.hurt(e,e.max*.06*f.sig,f,true);              // the fine print
}
BEHAVE.demon={
  init(f){const S=f.s;S.done=0;S.hold=0;S.at=-9;S.bl=0;S.bn=0;S.bt=0;S.wa=0;S.drops=[];for(const a of f.arms)if(!a.extra)a.dmg*=1+.12*f.sig},
  tick(f,e,m,rage){
    const D=FIGHTERS.demon,S=f.s,P=S.drops;
    while(P.length&&m.t-P[0].t>5)P.shift();
    if(S.hold>0){                                         // the moment of the deal: both stand where they were, weapons still
      S.hold-=DT;
      f.x=S.fx;f.y=S.fy;f.ang=S.fa;f.kx=f.ky=0;if(f.cd<.05)f.cd=.05;
      if(!e.gone&&e.hp>0)p9pin(f,e,S.ex,S.ey,S.ea);
      return;
    }
    if(S.bl>0){
      S.bl-=DT;S.bt-=DT;
      if(S.bt<=0&&!e.gone&&e.hp>0){
        S.bt=.5;
        m.hurt(e,D.dmg*.13*S.bn*(1+.12*f.sig)*f.dmgMul*rage,f,true);
        for(let k=0;k<2;k++){                              // where the blood lands: just below it
          if(P.length>=40)P.shift();
          P.push({x:p9clamp(e.x+(m.rnd()-.5)*e.r*1.5,3,AW-3),y:p9clamp(e.y+e.r*(.7+.55*m.rnd()),3,AW-3),t:m.t,r:2.3+2.3*m.rnd(),s:m.rnd()*40});
        }
        m.events.push({k:'fx',n:'drops',x:e.x,y:e.y+e.r*.35,num:1+S.bn,col:'#8e0f16',dir:1.5708,spread:1.9,lo:8,hi:46,size:1.3,i:f.i});
      }
      if(S.bl<=0)S.bn=0;
    }
    if(!S.done&&!e.gone&&f.hp>0&&e.hp>0&&f.hp<f.max*.35&&e.hp/e.max>f.hp/f.max)p9deal(f,e,m);
  },
  dealt(f,v){const S=f.s;if(S.bn<3)S.bn++;if(!(S.bl>0))S.bt=.5;S.bl=3;S.wa=datan2(f.y-v.y,f.x-v.x)},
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
        if(q.c>=3){m.events.push({k:'fx',n:'shake',r:1.5+.5*q.c});p9snd(m,f,'thunder',Math.min(1.2,.5+.12*q.c),Math.max(.75,1.2-.07*q.c))}      // the charged strikes thunder, deeper the bigger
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
    if(S.c>=2){m.events.push({k:'fx',n:'sparks',x:f.x,y:f.y,num:4+2*S.c,col:'#fff3a0',jit:f.r,lo:60,hi:170,i:f.i});p9snd(m,f,'spark',.6,.7)}
    S.c=0;S.lost=m.t;
  }};

// Prometheus: a ball of fire thrown from the head of its torch at the rival. A fire that reaches a wall splits into two
// smaller ones that come back into the arena either side of its bounce; the smallest die at the wall. A fire that
// touches the rival bursts and is spent. Where a fire has met a wall is kept for a moment (S.fl) for the flare drawn there.
const P9_FIRE_POW=[1,.6,.4,.3],P9_FIRE_R=[8,6.2,4.8,3.8],P9_TORCH=15;
BEHAVE.prometheus={
  init(f){const S=f.s;S.f=[];S.fl=[];S.t=1.1;S.last=2+(f.sig>=2?1:0)},
  tick(f,e,m,rage){
    const D=FIGHTERS.prometheus,S=f.s,F=S.f,L=S.fl;
    while(L.length&&m.t-L[0].t>.6)L.shift();
    S.t-=DT;
    if(S.t<=0&&!e.gone){
      S.t=D.cd/f.spdMul;
      const hx=p9clamp(f.x+dcos(f.aim)*(f.r+P9_TORCH),9,AW-9),hy=p9clamp(f.y+dsin(f.aim)*(f.r+P9_TORCH),9,AW-9);
      const d=dhyp(e.x-hx,e.y-hy)||1,lead=d/230*.5,an=datan2(e.y+e.vy*lead-hy,e.x+e.vx*lead-hx)+(m.rnd()-.5)*.12;
      if(F.length>=10)F.shift();
      F.push({x:hx,y:hy,vx:dcos(an)*230,vy:dsin(an)*230,g:0,t:0,id:m.t});
      m.events.push({k:'shot',x:f.x,y:f.y,i:f.i});
    }
    for(let i=F.length-1;i>=0;i--){
      const q=F[i],r=P9_FIRE_R[q.g];
      q.x+=q.vx*DT;q.y+=q.vy*DT;q.t+=DT;
      if(!e.gone&&dhyp(q.x-e.x,q.y-e.y)<e.r+r){
        F.splice(i,1);
        m.events.push({k:'fx',n:'explode',x:q.x,y:q.y,r:9+r*1.9,i:f.i});
        p9snd(m,f,'fire',.5+.05*r,1.5-.06*r);
        m.hurt(e,D.dmg*P9_FIRE_POW[q.g]*(1+.15*f.sig)*f.dmgMul*rage,f);
        continue;
      }
      let nx=0,ny=0;
      if(q.x<r){nx=1;q.x=r}else if(q.x>AW-r){nx=-1;q.x=AW-r}
      if(q.y<r){ny=1;q.y=r}else if(q.y>AW-r){ny=-1;q.y=AW-r}
      if(!nx&&!ny){if(q.t>8)F.splice(i,1);continue}
      F.splice(i,1);
      if(L.length>=14)L.shift();
      L.push({x:q.x,y:q.y,nx,ny,g:q.g,t:m.t,id:q.id});
      m.events.push({k:'fx',n:'embers',x:q.x,y:q.y,num:4+r*.6,col:'#ff8a3a',i:f.i});
      m.events.push({k:'fx',n:'scorch',x:q.x-nx*r*.5,y:q.y-ny*r*.5,r:5+r*1.6,life:3.5,i:f.i});
      if(q.g>=S.last)continue;                            // the smallest burn out on the wall
      p9snd(m,f,'spark',.3+.04*r,.9);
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

// Anubis: a crook, and linen. A blow winds linen round the rival (S.n, and S.w the times it was wound, for the
// drawing) and binds it: for a moment it stands where it is with its weapons still (p9pin; not the engine's freeze,
// which would draw it cased in ice). Anubis turns on it and brings the crook round the short way, a deliberate blow in
// place of the idle spin, and that blow lands again as hard as it struck (S.busy marks the second landing). With that
// blow, or when the moment passes, the wrappings fall away. P9_WRAP is how many blows it takes to bind. The first
// sheet said three, a band a blow; but a crook lands only three or four blows of its own in a fight, so the binding
// was seen once at most. With one it is seen about three times a fight, and the rule is one a viewer can say.
const P9_WRAP=1;
function p9unwrap(f,e,m,struck){
  const S=f.s;
  S.off=m.t;S.offN=S.n>=P9_WRAP?6:2*S.n;S.n=0;S.bind=0;S.w.length=0;
  m.events.push({k:'fx',n:'leaves',x:e.x,y:e.y,num:struck?14:9,col:'#e9dfbd',jit:e.r*1.2,lo:struck?50:20,hi:struck?170:80,i:f.i});
  if(!struck)p9snd(m,f,'soft',.5);
}
BEHAVE.anubis={
  init(f){const S=f.s;S.n=0;S.w=[];S.bind=0;S.off=-9;S.offN=0;S.busy=0;S.ex=0;S.ey=0;S.ea=0},
  tick(f,e,m){
    const S=f.s;
    if(!(S.bind>0))return;
    S.bind-=DT;
    if(e.gone||!(e.hp>0)||S.bind<=0){p9unwrap(f,e,m,0);return}
    p9pin(f,e,S.ex,S.ey,S.ea);
    const dx=S.ex-f.x,dy=S.ey-f.y,d=dhyp(dx,dy)||1;        // it turns on its bound rival, a little each step
    f.vx+=(dx/d*f.speed-f.vx)*.1;f.vy+=(dy/d*f.speed-f.vy)*.1;m.renorm(f);
    for(const A of f.arms){                                // and the crook comes round to it the short way
      if(A.extra)continue;
      const an=f.ang*A.rate+A.a,cr=dcos(an)*dy-dsin(an)*dx;
      if(cr>d*.05)f.dir=1;else if(cr<-d*.05)f.dir=-1;
      break;
    }
  },
  dealt(f,v,dmg,m){
    const S=f.s;
    if(S.busy)return;
    if(S.bind>0){                                         // the blow on a bound rival lands twice over
      m.events.push({k:'fx',n:'shake',r:4});
      p9snd(m,f,'heavy',1,.9);
      p9unwrap(f,v,m,1);
      S.busy=1;m.hurt(v,dmg/(v.armor||1)*(1+.6*f.sig),f);S.busy=0;
      return;
    }
    S.n++;S.w.push(m.t);
    if(S.n<P9_WRAP){p9snd(m,f,'whip',.4,1.4);return}
    S.bind=1.15+.25*f.sig;S.ex=v.x;S.ey=v.y;S.ea=v.ang;
    m.events.push({k:'text',x:v.x,y:v.y-v.r,txt:'Bound',col:'#f1e7c4',i:f.i});
    p9snd(m,f,'whip',.9,.9);
  }};

// Reaper: a scythe that does little, and a clock. Every blow the Reaper takes puts a little time back; when the clock
// runs out the rival is struck for far more than it has.
BEHAVE.reaper={
  init(f,m){const S=f.s;S.max=(P9_HOUR-3*f.sig)*m.len;S.c=S.max;S.at=-9},
  tick(f,e,m){
    const S=f.s,was=S.c;
    S.c-=DT;
    if(S.c>0){if(S.c<=5&&Math.ceil(S.c)!==Math.ceil(was)&&e.hp>0)p9snd(m,f,'tick',.9,.8);return}      // the last five seconds are counted aloud
    S.c=0;
    if(e.gone)return;                                     // it cannot be reached: the stroke falls when it can
    S.at=m.t;S.c=S.max*.6;
    m.events.push({k:'fx',n:'dark',x:e.x,y:e.y,r:e.r+14,i:f.i});
    m.events.push({k:'text',x:e.x,y:e.y-e.r,txt:'Time',col:'#ff5a4a',big:true,i:f.i});
    m.events.push({k:'fx',n:'shake',r:5});
    p9snd(m,f,'toll',1.2);p9snd(m,f,'dark',.8);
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
      p9snd(m,f,'glass',.9);
      return;
    }
    S.jar=null;S.broke=m.t;S.bx=J.x;S.by=J.y;
    m.events.push({k:'fx',n:'shatter',x:J.x,y:J.y,num:14,col:'#cfeedd',r:14,i:f.i});
    m.events.push({k:'text',x:J.x,y:J.y-8,txt:'Soul freed',col:'#9ff0c4',big:true,i:f.i});
    m.events.push({k:'fx',n:'shake',r:4});
    p9snd(m,f,'shatter',1);p9snd(m,f,'wail',.9);
    m.hurt(f,f.max*.15,e,true);
  },
  hurt(f,src,dmg,m){
    const S=f.s;
    if(!S.jar||f.hp>=1)return;
    f.hp=1;
    if(!S.said){S.said=1;m.events.push({k:'text',x:f.x,y:f.y-f.r,txt:'Undying',col:'#9ff0c4',big:true,i:f.i});p9snd(m,f,'dark',1)}
  }};

// Phoenix: fast, and its touch burns. Once a fight, the blow that would kill it leaves a heap of ashes instead. If the
// rival's body reaches the heap in time the ashes are scattered and it is over; if not, the Phoenix rises from them in
// a burst of fire. While it is ashes there is no ball: the game draws a fighter that is out of reach as a faint ball,
// so its size, and any blades or side gun an upgrade gave it, are put away (S.r, S.arms, S.side) and given back, exactly
// as they were, when it rises or is scattered.
const P9_ASH=['#383533','#55504b','#77716a','#9a9389','#c2bbae'];
function p9whole(f){const S=f.s;if(S.arms){f.r=S.r;f.arms=S.arms;f.side=S.side;S.arms=null}f.gone=false}
function p9ashes(f,m){
  const S=f.s;
  S.used=1;S.ashMax=S.ash=(2.6-.5*f.sig)/f.spdMul;S.at=m.t;
  S.r=f.r;S.arms=f.arms;S.side=f.side;f.r=.5;f.arms=[];f.side=0;
  f.gone=true;f.hp=Math.max(1,f.hp);f.poisonT=0;f.kx=f.ky=0;
  m.events.push({k:'text',x:f.x,y:f.y-S.r,txt:'Ashes',col:'#d8d2c8',i:f.i});
  m.events.push({k:'fx',n:'fire',x:f.x,y:f.y,num:12,i:f.i});
  m.events.push({k:'fx',n:'embers',x:f.x,y:f.y,num:10,col:'#ff8a3a',jit:S.r*1.4,i:f.i});
  p9snd(m,f,'fire',.9,.8);p9snd(m,f,'fall',.6);
}
BEHAVE.phoenix={
  init(f){const S=f.s;S.used=0;S.ash=0;S.ashMax=1;S.at=-9;S.re=-9;S.r=f.r;S.scat=0},
  tick(f,e,m,rage){
    const D=FIGHTERS.phoenix,S=f.s;
    if(S.scat){S.scat=0;p9whole(f)}
    if(!(S.ash>0)){if(!S.used&&f.hp>0&&f.hp<f.max*.04)p9ashes(f,m);return}
    f.kx=f.ky=0;
    S.ash-=DT;
    const d=gap(e,f);
    if(!e.gone&&d<e.r+10){                                 // the rival rolls through the heap: the flakes are blown the way it was going
      // (its size and blades stay put away for this last step, so what is seen to fly apart is ash and not a ball;
      // S.scat gives them back at once if an upgrade brings it back to life)
      S.ash=0;S.scat=1;f.hp=0;
      const way=datan2(e.vy,e.vx);
      m.events.push({k:'text',x:f.x,y:f.y-12,txt:'Scattered',col:'#d8d2c8',big:true,i:e.i});
      m.events.push({k:'fx',n:'shards',x:f.x,y:f.y,num:40,col:P9_ASH,dir:way,spread:2.3,jit:18,lo:50,hi:240,size:2.7,life:.95,grav:30,i:f.i});
      m.events.push({k:'fx',n:'shards',x:f.x,y:f.y,num:14,col:P9_ASH,jit:14,lo:20,hi:90,size:1.6,life:.9,grav:30,i:f.i});
      m.events.push({k:'fx',n:'embers',x:f.x,y:f.y,num:7,col:'#ff8a3a',dir:way,spread:2,lo:30,hi:120,jit:10,i:f.i});
      p9snd(m,f,'whoosh',.8,.8);
      return;
    }
    if(S.ash>0)return;
    S.ash=0;S.re=m.t;p9whole(f);f.hp=Math.min(f.max,f.max*(.45+.15*f.sig));
    m.events.push({k:'fx',n:'explode',x:f.x,y:f.y,r:40,i:f.i});
    m.events.push({k:'text',x:f.x,y:f.y-f.r,txt:'Reborn',col:'#ffb04a',big:true,i:f.i});
    p9snd(m,f,'fire',1.1,.7);p9snd(m,f,'rise',.9);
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
// and white or gold, with no glow; nothing marks an area with a ring or a dotted line, and nothing that flies has a
// streak behind it. Everything draws with g, the current context. This file is loaded before brawl-art.js, so the
// pictures are asked for once the page has loaded and again the first time one of these hooks runs (p9art), never
// while this file itself is loading. Everything that moves is a smooth function of the match's own time (p9now), so a
// still taken at any moment follows from the one before it.
const P9_TAU=6.2832,P9_UP=-1.5708;
let p9set=false;
function p9art(){
  if(p9set)return true;
  try{if(typeof ART==='undefined'||!ART||!ART.ok)return false}catch(err){return false}       // not loaded yet, or no real canvas (the tests)
  p9set=true;
  try{
    if(ART.register)ART.register('trident2',[194,126]);
    if(ART.HELD){ART.HELD.paladin='hammer';ART.HELD.angel='sword4';ART.HELD.demon='trident2';ART.HELD.reaper='scythe'}
    if(ART.use){ART.use('priest',['cane']);ART.use('angel',['horn','sword4']);ART.use('prometheus',['bat']);ART.use('anubis',['cane']);ART.use('lich',['flask1']);ART.use('phoenix',['horn'])}
  }catch(err){}
  return true;
}
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('DOMContentLoaded',p9art);
const p9now=()=>typeof NOW==='number'?NOW:0;
const p9hash=(i,k)=>{const v=Math.sin(i*127.1+k*311.7)*43758.5453;return v-Math.floor(v)};
const p9foe=(f,m)=>m&&m.f?m.f[1-f.i]:null;
const p9ease=u=>{u=u<0?0:u>1?1:u;return u*u*(3-2*u)};
function p9pic(name){return p9art()?ART.strip(name):null}
// a picture anywhere: (x,y) is where its model's origin goes, len the arena length of one model unit
function p9loose(name,x,y,an,len,o){const T=p9pic(name);if(!T)return false;const a=g.globalAlpha;ART.drawAt(g,T,x,y,an,len,a,o);resetInk(a);return true}
// a picture set into a ball's side like an arm's weapon
function p9held(x,y,r,name,an,len,coat){const T=p9pic(name);if(!T)return false;const a=g.globalAlpha;ART.drawHeld(g,x,y,r,T,an,len,a,coat||0);resetInk(a);return true}
// real fire; false until the engine's film of it is ready
function p9flame(x,y,r,ph,rot,tint){return typeof FX!=='undefined'&&!!FX.flame&&FX.flame(g,x,y,r,ph<0?0:ph>.97?.97:ph,rot,tint)}
// The engine's fire is a film of one fireball from a white-hot spark (phase 0) through a boiling orange ball to dark
// tatters (phase 1), and every frame of it has a dark red rim. So a small frame laid over the bright middle of a bigger
// one draws a dark ring there, and a fire built that way looks like an eye. A fire here is therefore ONE young frame
// (its own middle is the white-hot heart), with older, smaller, more tattered frames drawn first, behind and above it:
// the tongues, which lean and lick UP the screen as flame does. p9fill is how much of its square the film fills at a
// phase, so a fire can be asked for by how far its flames really reach.
const p9fill=ph=>.91*(.26+.74*(1-Math.pow(1-ph,2.4)));
function p9ball(x,y,v,ph,rot){return p9flame(x,y,v/p9fill(ph),ph,rot)}
// r: how far the body of the fire reaches from (x,y). seed keeps two fires from flickering together. tall stretches
// the tongues (a torch's flame stands taller than a thrown fire's). Nothing is drawn until the film is ready (a third
// of a second after the page opens), and then the caller is told so.
function p9fire(x,y,r,seed,tall){
  const t=p9now(),T=tall||1;
  if(!p9flame(-9999,-9999,1,.5))return false;
  for(let k=4;k>=1;k--){
    const sw=Math.sin(t*(5.3+k*1.1)+seed+k*1.9)*r*.1*k,ph=.4+.065*k+.04*Math.sin(t*(8+2*k)+seed*1.3+k);
    p9ball(x+sw,y-r*(.1+.43*k)*T,r*(1.02-.19*k),ph,seed+k*2.3+Math.floor(t*7+k*.4+seed)*2.1);
  }
  p9ball(x,y,r,.25+.05*Math.sin(t*12+seed),seed+Math.floor(t*8+seed)*2.1);
  return true;
}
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
// Light washing over a ball that is being mended: two flat pale bands that sweep up across it, cut off at its edge, and
// three glints that rise off it. p runs from 0 (it has just begun) to 1.
function p9wash(x,y,r,p){
  if(!(p>0&&p<1))return;
  const al=g.globalAlpha,k=Math.min(1,p*6,(1-p)*3.5),yy=y+r*(1.35-2.9*p),h=r*.62;
  g.save();g.beginPath();g.arc(x,y,r*.985,0,P9_TAU);g.clip();
  g.globalAlpha=al*k*.62;g.fillStyle='#ffeeb0';
  g.beginPath();g.moveTo(x-r-2,yy+r*.34);g.lineTo(x+r+2,yy-r*.34);g.lineTo(x+r+2,yy-r*.34+h);g.lineTo(x-r-2,yy+r*.34+h);g.closePath();g.fill();
  g.globalAlpha=al*k*.85;g.fillStyle='#ffffff';
  g.beginPath();g.moveTo(x-r-2,yy+r*.34+h*.3);g.lineTo(x+r+2,yy-r*.34+h*.3);g.lineTo(x+r+2,yy-r*.34+h*.56);g.lineTo(x-r-2,yy+r*.34+h*.56);g.closePath();g.fill();
  g.restore();
  g.globalAlpha=al*k;g.fillStyle='#ffffff';
  for(let j=0;j<3;j++){const a=-2.3+j*.75;p9star(x+Math.cos(a)*r*1.02,y+Math.sin(a)*r*1.02-r*.5*p,(2.2+1.2*(j%2))*(1-.5*p))}
  g.globalAlpha=al;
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
// shoulder (the game's pale horn picture, which is that shape), the uppermost longest. open: 0 = at rest, 1 = spread
// for flight. beat (-1 to 1) is where the wing is in its stroke: the whole fan swings about the shoulder and the
// feathers close up a little at the top of it. Both are continuous, so a wing never jumps between two poses.
function p9wings(x,y,r,open,beat,tint){
  const T=p9pic('horn');if(!T)return false;
  const al=g.globalAlpha,b=r*.72,L=(r*(1+.3*open)+8)*(1-.06*Math.max(0,beat)),a0=-.62-.2*open-beat*(.05+.2*open),gap=.3+.06*open-beat*.035*open;
  for(let s=-1;s<2;s+=2)for(let k=4;k>=0;k--){
    const a=a0+k*gap,sh=-.5+.12*k,an=s>0?a:Math.PI-a,sa=s>0?sh:Math.PI-sh,len=L*(1-.12*k);
    ART.drawAt(g,T,x+Math.cos(sa)*b,y+Math.sin(sa)*b,an,len,al,{flip:s>0,lift:3+5*open,tint:tint||null,wide:1.15});
  }
  resetInk(al);
  return true;
}
// where a wing is in its stroke at time t: down faster than up, and never still
function p9beat(t,hz){const ph=t*P9_TAU*hz;return Math.sin(ph+.55*Math.sin(ph))}
// where on an arm (the first that is not an upgrade's extra blade) a point lies: along and across as shares of its length
function p9onArm(f,along,across){
  for(const A of f.arms){
    if(A.extra)continue;
    const an=f.ang*A.rate+A.a,c=Math.cos(an),s=Math.sin(an),u=f.r+A.l*along,w=A.l*across;
    return [f.x+c*u-s*w,f.y+s*u+c*w];
  }
  return null;
}
// a crook as a spinning arm: the game's cane, turned so its shaft lies along the arm and its hook hangs to one side (as
// the rules hit); until the picture has arrived, a plain wooden rod
function p9crookArm(f,A,x1,y1,x2,y2){
  if(p9pic('cane'))return;
  g.lineCap='round';g.strokeStyle='#090b0d';g.lineWidth=3.2;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();
  g.strokeStyle='#a8703a';g.lineWidth=1.8;g.stroke();
}
function p9crook(f){for(const A of f.arms)if(!A.extra)p9held(f.x,f.y,f.r,'cane',f.ang*A.rate+A.a+.254,A.l*1.05,f.poison?.36:0)}

// ----- Paladin: the hammer is the game's (ART.HELD); a small glint on its head when the next blow will smite; the
// shaft of light on the rival, and the same light washing over the Paladin as it mends him -----
LOOKS.paladin={
  under(){p9art()},
  over(f,m){
    const S=f.s;
    if(f.gone)return;
    p9wash(f.x,f.y,f.r,((m.t-S.mend)/.36)%1*(m.t-S.mend<P9_LAY_T+.02?1:0));      // the light runs up over it twice while it mends
    if(S.n<2)return;
    const p=p9onArm(f,.873,0);if(!p)return;
    g.fillStyle='#ffffff';p9star(p[0],p[1],3.4+.5*Math.sin(p9now()*7));
  },
  top(f,m){
    const S=f.s,age=m.t-S.at;
    if(age>=0&&age<.36)p9shaft(S.x,S.y,1-age/.36,9,f);
    if(S.lay>0&&!f.gone){                                  // laying on hands: light stands on the Paladin itself, behind its ball
      const u=1-S.lay/P9_LAY_T,al=g.globalAlpha;
      g.globalAlpha=al*Math.min(1,u*8);
      p9shaft(f.x,f.y+f.r*.2,Math.min(1,.45+(1-u)*.9),f.r*.95,f);
      g.globalAlpha=al;
    }
  }};

// ----- Priest: a crozier that swings; light gathers in its crook before a ray leaves it. A ray is a lance of light:
// a long flat diamond, gold round white, with a glint at its middle, and nothing behind it -----
function p9ray(x,y,an,len,w){
  const c=Math.cos(an),s=Math.sin(an);
  for(let L=0;L<2;L++){
    const l=len*(L?.7:1),h=w*(L?.48:1);
    g.fillStyle=L?'#ffffff':'#f6cf58';
    g.beginPath();g.moveTo(x+c*l,y+s*l);g.lineTo(x-s*h,y+c*h);g.lineTo(x-c*l,y-s*l);g.lineTo(x+s*h,y-c*h);g.closePath();g.fill();
  }
  g.fillStyle='#ffffff';p9star(x,y,w*1.9);
}
LOOKS.priest={
  under(){p9art()},
  arm:p9crookArm,
  over(f,m){
    p9crook(f);
    if(f.gone)return;
    const S=f.s;
    p9wash(f.x,f.y,f.r,(m.t-S.mend)/.5);
    if(S.t<.5){                                            // the next ray, gathering
      const p=p9ease(1-Math.max(0,S.t)/.5),q=p9onArm(f,.93,.2);
      if(q){g.fillStyle='#f6cf58';p9star(q[0],q[1],1.5+6.5*p);g.fillStyle='#ffffff';p9star(q[0],q[1],1+4*p)}
    }
  },
  top(f,m){
    const t=p9now(),al=g.globalAlpha;
    for(const q of f.s.rays){
      const grow=Math.min(1,(m.t-q.id)/.08+.3),tw=1+.12*Math.sin(t*23+q.id*9);
      p9ray(q.x,q.y,Math.atan2(q.vy,q.vx),21*grow,3.7*tw);
    }
    g.globalAlpha=al;
  }};

// ----- Angel: wings that beat. On the floor the game draws its ball and this file its wings behind it; in the air the
// whole of it is drawn here, above everything, lifted off its shadow. The two are the same picture at the moment it
// leaves the floor and at the moment it lands (the same ball, sword, wings, name and shadow in the same places), and
// between them its height, its size, the spread of its wings and their stroke all move smoothly. -----
// how high it is: 0 on the floor, 1 at full height. It rises with an eased push and comes down faster and faster.
function p9lift(S){
  if(!(S.fly>0))return 0;
  const dn=Math.min(1,S.fly/.3);
  return Math.min(p9ease((S.dur-S.fly)/.5),1-(1-dn)*(1-dn));
}
// how far its wings are spread: opening before it leaves the floor, open in the air, folding once it is down
function p9spread(S,t){
  if(S.fly>0)return 1;
  if(S.pre>0)return p9ease(1-S.pre/.32);
  return 1-p9ease((t-S.land)/.5);
}
const P9_AIR=typeof WeakMap!=='undefined'?new WeakMap():null;
// the Angel's ball as it was when it left the floor, kept for the length of the flight (a ball in the air does not roll)
function p9airBall(f){
  const S=f.s,col=f.col||FIGHTERS.angel.color;
  let pic=null;
  try{
    let C=P9_AIR?P9_AIR.get(f):null;
    if(C&&C.up===S.up&&C.cv)return C.cv;
    const src=ART.pictureOf?ART.pictureOf(f,col):ART.ball(f.key,col,224);
    if(!src)return null;
    pic=src;
    if(P9_AIR&&typeof document!=='undefined'&&src.width){
      const cv=document.createElement('canvas');cv.width=src.width;cv.height=src.height;cv.getContext('2d').drawImage(src,0,0);
      P9_AIR.set(f,{up:S.up,cv});pic=cv;
    }
  }catch(err){try{pic=ART.ball(f.key,col,224)}catch(e2){pic=null}}
  return pic;
}
LOOKS.angel={
  under(){p9art()},
  back(f){
    if(f.gone)return;
    const S=f.s,t=p9now(),o=p9spread(S,t);
    p9wings(f.x,f.y,f.r,o,p9beat(t,2.3)*(.12+.88*o));
  },
  top(f,m){
    const S=f.s;
    if(!f.gone||!(S.fly>0)||!p9art())return;
    const pic=p9airBall(f);if(!pic)return;
    const t=m.t,h=p9lift(S),R=S.r,bt=p9beat(t,2.3),k=1+.15*h,r=R*k,x=f.x-6*h,y=f.y-26*h-1.5*bt*h,al=g.globalAlpha;
    // its shadow stays on the floor where it will come down: the game's own ball shadow at first, smaller and fainter as it climbs
    const sk=1-.2*h,sr=R*sk,ox=.64*R*(.42+.25*h),oy=.768*R*(.42+.25*h);
    g.save();g.globalAlpha=al*(1-.22*h);
    g.translate(f.x+ox,f.y+oy);g.rotate(.8761);g.scale(1.18,1);
    let gr=g.createRadialGradient(-sr*.12,0,sr*.45,0,0,sr*1.02);
    gr.addColorStop(0,'rgba(0,0,0,.7)');gr.addColorStop(.7,'rgba(0,0,0,.64)');gr.addColorStop(1,'rgba(0,0,0,0)');
    g.fillStyle=gr;g.beginPath();g.arc(0,0,sr*1.02,0,P9_TAU);g.fill();
    g.restore();
    if(h<.34){                                             // the dark where a ball meets the floor, gone as soon as it is clear of it
      g.save();g.globalAlpha=al*(1-h/.34);
      gr=g.createRadialGradient(f.x,f.y,R*.94,f.x,f.y,R*1.1);gr.addColorStop(0,'rgba(0,0,0,.55)');gr.addColorStop(1,'rgba(0,0,0,0)');
      g.fillStyle=gr;g.beginPath();g.arc(f.x,f.y,R*1.1,0,P9_TAU);g.fill();
      g.restore();
    }
    g.globalAlpha=al;
    p9wings(x,y,r,1,bt);
    ART.drawBall(g,pic,x,y,r,al,false,false);
    if(S.arms)for(const A of S.arms)p9held(x,y,r,'sword4',f.ang*A.rate+A.a,A.l*k,0);      // its own sword and any extra blade are the same picture
    resetInk(al);
    if(f.label){                                           // its name goes up with it (the game does not name a fighter that is out of reach)
      const fs=Math.max(6.2,Math.min(8.6,R*.3)),txt=String(f.label).toUpperCase(),hw=txt.length*fs*.37+2;
      const nx=Math.min(AW-hw,Math.max(hw,x)),ny=Math.max(fs*.75,y-r-fs*.95);
      g.font='700 '+fs.toFixed(1)+'px '+(typeof FONT==='string'?FONT:'serif');g.letterSpacing=(fs*.07).toFixed(2)+'px';g.textAlign='center';g.textBaseline='middle';
      g.lineJoin='round';g.lineWidth=fs*.34;g.strokeStyle='rgba(0,0,0,.78)';g.strokeText(txt,nx,ny);g.fillStyle=typeof IVORY==='string'?IVORY:'#f3ead6';g.fillText(txt,nx,ny);
      g.letterSpacing='0px';
    }
    g.globalAlpha=al;
  }};

// ----- Demon: the trident is the game's. Its wounds: three small punctures on the rival that drip, and the blood that
// has fallen, on the floor for a few seconds. The deal: the arena goes dark, eyes open in the dark and watch the rival,
// and a hard red line joins the two while they stand still. -----
const P9_EYES=[[.13,.17,1.15],[.83,.13,.95],[.5,.07,.8],[.08,.6,1],[.92,.52,1.2],[.27,.9,.9],[.74,.86,1.1],[.6,.42,.75],[.36,.36,.7],[.9,.9,.8]];
function p9eye(x,y,w,open,lx,ly,tilt){
  if(!(open>.02))return;
  const h=w*.42*open,c=Math.cos(tilt),s=Math.sin(tilt),P=(u,v)=>[x+c*u-s*v,y+s*u+c*v];
  const a=P(-w,0),b=P(w,0),u1=P(0,-h*1.9),u2=P(0,h*1.5);
  g.fillStyle='#e0202a';g.beginPath();g.moveTo(a[0],a[1]);g.quadraticCurveTo(u1[0],u1[1],b[0],b[1]);g.quadraticCurveTo(u2[0],u2[1],a[0],a[1]);g.closePath();g.fill();
  const px=x+lx*w*.36,py=y+ly*h*.3-h*.1,ph=Math.min(h*.82,w*.36);
  g.fillStyle='#ffd23a';g.beginPath();g.moveTo(px,py-ph);g.lineTo(px+w*.2,py);g.lineTo(px,py+ph);g.lineTo(px-w*.2,py);g.closePath();g.fill();
  g.fillStyle='#16020a';g.beginPath();g.moveTo(px,py-ph*.85);g.lineTo(px+w*.07,py);g.lineTo(px,py+ph*.85);g.lineTo(px-w*.07,py);g.closePath();g.fill();
}
LOOKS.demon={
  under(f,m){
    p9art();
    const al=g.globalAlpha;
    for(const d of f.s.drops){                             // blood on the floor: dark, uneven, with a wetter middle
      const age=m.t-d.t,a=Math.min(1,age/.12)*Math.min(1,Math.max(0,(4.8-age)/1.3)),r=d.r*(.5+.5*Math.min(1,age/.12));
      if(!(a>0))continue;
      g.globalAlpha=al*a*.92;g.fillStyle='#4f070d';p9blob(d.x,d.y,r,d.s,.55,d.s);g.fill();
      g.fillStyle='#8f111b';p9blob(d.x-r*.12,d.y-r*.12,r*.55,d.s+3,.6,d.s*.5);g.fill();
      g.fillStyle='#4f070d';
      for(let k=0;k<2;k++){const an=d.s*1.7+k*2.6,dd=r*(1.25+.5*p9hash(k,d.s));g.fillRect(d.x+Math.cos(an)*dd-.45,d.y+Math.sin(an)*dd*.8-.45,.9,.9)}
    }
    g.globalAlpha=al;
  },
  top(f,m){
    const S=f.s,e=p9foe(f,m),al=g.globalAlpha,t=m.t;
    if(!e)return;
    if(S.bl>0&&!e.gone&&e.hp>0&&S.bn>0){                   // the wound, on the rival: three holes where the tines went in, and blood running from them
      const a=Math.min(1,S.bl/.35),c=Math.cos(S.wa),s=Math.sin(S.wa),wx=e.x+c*e.r*.5,wy=e.y+s*e.r*.5,sc=e.r/22;
      g.save();g.beginPath();g.arc(e.x,e.y,e.r*.99,0,P9_TAU);g.clip();
      g.globalAlpha=al*a;g.lineCap='round';
      for(let k=-1;k<2;k++){
        const x=wx-s*k*3.6*sc,y=wy+c*k*3.6*sc,open=k+1<S.bn||S.bn>=3,h=p9hash(k+2,7);
        if(open){                                          // the run: it creeps down, a bead swells at its foot, lets go, and swells again
          const u=(t*(.9+.5*h)+h)%1,len=e.r*(.28+.34*h),bead=(.65+.75*u)*sc;
          g.strokeStyle='#7a0d15';g.lineWidth=1*sc;g.beginPath();g.moveTo(x,y);g.lineTo(x+(h-.5)*1.2,y+len);g.stroke();
          g.fillStyle='#9c121d';g.beginPath();g.ellipse(x+(h-.5)*1.2,y+len+bead*.4,bead*.8,bead*1.15,0,0,P9_TAU);g.fill();
        }
        g.fillStyle='#2c0307';g.beginPath();g.moveTo(x,y-1.9*sc);g.lineTo(x+1.5*sc,y);g.lineTo(x,y+1.9*sc);g.lineTo(x-1.5*sc,y);g.closePath();g.fill();
        g.fillStyle='#b01522';g.beginPath();g.moveTo(x,y-.9*sc);g.lineTo(x+.7*sc,y);g.lineTo(x,y+.9*sc);g.lineTo(x-.7*sc,y);g.closePath();g.fill();
      }
      g.restore();g.globalAlpha=al;
    }
    const age=t-S.at;
    if(age>=0&&age<1.25){                                  // the deal
      const v=Math.min(1,age/.16)*Math.min(1,Math.max(0,(1.25-age)/.32));
      g.globalAlpha=al*v*.6;g.fillStyle='#070106';g.fillRect(0,0,AW,AW);
      for(let k=0;k<P9_EYES.length;k++){
        const E=P9_EYES[k],x=E[0]*AW,y=E[1]*AW;
        if(Math.hypot(x-f.x,y-f.y)<f.r+26||Math.hypot(x-e.x,y-e.y)<e.r+26)continue;
        const open=p9ease((age-.1-.05*k)/.2)*Math.min(1,Math.max(0,(1.2-age-.02*k)/.2)),w=6.6*E[2],dx=e.x-x,dy=e.y-y,d=Math.hypot(dx,dy)||1;
        g.globalAlpha=al*Math.min(1,v*1.4);
        p9eye(x-w*1.25,y,w,open,dx/d,dy/d,.2);p9eye(x+w*1.25,y,w,open,dx/d,dy/d,-.2);
      }
      g.globalAlpha=al;
    }
    if(!(S.hold>0)||!(e.hp>0))return;
    const dx=e.x-f.x,dy=e.y-f.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,x1=f.x+ux*(f.r+1),y1=f.y+uy*(f.r+1),x2=e.x-ux*(e.r+1),y2=e.y-uy*(e.r+1),p=Math.min(1,S.hold/.2)*Math.min(1,(.9-S.hold)/.1+.2);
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

// ----- Prometheus: a torch set in its side (the game's club, short), pointed at the rival, burning with the engine's
// real fire; the fire swells on it before each throw. A thrown fire is the same fire, bigger: a white-hot heart, a
// boiling body, tongues that stand up off it. Where one meets a wall it flares; what it burns stays scorched for a
// while (the engine's soot). -----
LOOKS.prometheus={
  under(){p9art()},
  over(f){
    const S=f.s;
    if(f.gone)return;
    p9held(f.x,f.y,f.r,'bat',f.aim,P9_TORCH,0);
    // its fire, and the next ball of it gathering there
    const p=S.t<.7?p9ease(1-Math.max(0,S.t)/.7):0,a=f.aim,d=f.r+P9_TORCH-1;
    p9fire(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d-1.5,4.6+3.6*p,f.i*3.7+1,1.25-.25*p);
  },
  top(f,m){
    const t=m.t,al=g.globalAlpha;
    for(const q of f.s.f){
      const r=P9_FIRE_R[q.g],sd=q.id*17+q.g*3.1,grow=Math.min(1,q.t/.1+.5);
      if(!p9fire(q.x,q.y,r*1.55*grow,sd,1.1)){                // until the film is ready: a ragged flat fire, never a disc
        g.fillStyle='#cf3a16';p9blob(q.x,q.y,r*1.25,sd+Math.floor(t*9),.6,t*3);g.fill();
        g.fillStyle='#ffb23a';p9blob(q.x,q.y,r*.8,sd+2+Math.floor(t*11),.6,-t*2);g.fill();
      }
    }
    for(const L of f.s.fl){                                 // a flare where a fire has just met a wall: the film played through once
      const u=(t-L.t)/.42;if(!(u>=0&&u<1))continue;
      const r=P9_FIRE_R[L.g],sd=L.id*13+L.g;
      p9flame(L.x+L.nx*r*.2,L.y+L.ny*r*.2-r*1.1*u,r*(1.3+1.1*u),.36+.6*u,sd+2.2);
      p9flame(L.x+L.nx*r*.4,L.y+L.ny*r*.4,r*(2.2+1.8*u),.1+.8*u,sd);
    }
    g.globalAlpha=al;
  },
  amb(f,e,m,dt){                                           // burning bits shed by the fires in flight (the engine's embers)
    const F=f.s&&f.s.f;if(!F||!F.length||typeof FX==='undefined'||!FX.due||!FX.embers)return;
    for(let n=FX.due(f.i,'p9fire',5+3*F.length,dt);n>0;n--){const q=F[(Math.random()*F.length)|0];FX.embers(q.x+(Math.random()-.5)*6,q.y-2,1,Math.random()<.5?'#ffd54a':'#f0762a',{life:.45,lo:4,hi:20})}
  }};

// ----- Anubis: a crook; the linen it winds round its rival. A band is a strip of cloth across the rival's ball, cut
// off at its edge and bowed as cloth round a ball is; each one winds across from one side when it is put on. Bound,
// the ball is wrapped all over. When the wrappings fall away the strips loosen outward and fade as the scraps fly. -----
// each band: its direction, how far off the middle it lies, its half-width (the last two as shares of the radius)
const P9_BANDS=[[-.42,-.34,.17],[.52,.3,.16],[1.48,-.04,.17],[-1.15,.52,.15],[.12,-.7,.14],[2.25,.58,.14]];
function p9band(x,y,r,B,p,loose){
  if(!(p>0))return;
  const c=Math.cos(B[0]),s=Math.sin(B[0]),off=B[1]*r*(1+.5*loose),L=r*1.1,ox=x-s*off,oy=y+c*off,bow=r*.3*B[1]*(1+loose);
  const x0=ox-c*L,y0=oy-s*L,x1=ox+c*L,y1=oy+s*L,cx=ox-s*bow,cy=oy+c*bow,q=p>1?1:p;
  // the part of the curve wound so far
  const ax=x0+(cx-x0)*q,ay=y0+(cy-y0)*q,bx=cx+(x1-cx)*q,by=cy+(y1-cy)*q,ex=ax+(bx-ax)*q,ey=ay+(by-ay)*q,w=B[2]*r*2;
  g.lineCap='butt';
  g.strokeStyle='#6f6040';g.lineWidth=w+1.3;g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo(ax,ay,ex,ey);g.stroke();
  g.strokeStyle='#eadfbc';g.lineWidth=w;g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo(ax,ay,ex,ey);g.stroke();
  g.strokeStyle='#cbbd94';g.lineWidth=.7;g.beginPath();g.moveTo(x0-s*w*.22,y0+c*w*.22);g.quadraticCurveTo(ax-s*w*.22,ay+c*w*.22,ex-s*w*.22,ey+c*w*.22);g.stroke();
}
LOOKS.anubis={
  under(){p9art()},
  arm:p9crookArm,
  over(f){p9crook(f)},
  top(f,m){
    const S=f.s,e=p9foe(f,m),t=m.t,al=g.globalAlpha;
    if(!e)return;
    const off=t-S.off;
    if(off>=0&&off<.3){                                    // the wrappings fall away, where it stood in them
      const u=off/.3,R=e.r>1?e.r:22;
      g.globalAlpha=al*(1-u)*(1-u);
      for(let k=0;k<S.offN&&k<P9_BANDS.length;k++)p9band(S.ex,S.ey,R*(1+.35*u),P9_BANDS[k],1,u*1.4);
      g.globalAlpha=al;
    }
    if(e.gone||!(e.hp>0))return;
    const W=S.w;if(!W.length)return;
    g.save();g.beginPath();g.arc(e.x,e.y,e.r*.99,0,P9_TAU);g.clip();
    // a blow short of binding puts on two bands; the binding blow wraps the rest of the ball, each band a moment after the last
    const full=W.length>=P9_WRAP,pre=2*Math.min(W.length,P9_WRAP-1);
    for(let k=0;k<pre;k++)p9band(e.x,e.y,e.r,P9_BANDS[k],(t-W[k>>1]-.055*(k&1))/.17,0);
    if(full)for(let k=pre;k<P9_BANDS.length;k++)p9band(e.x,e.y,e.r,P9_BANDS[k],(t-W[P9_WRAP-1]-.055*(k-pre))/.17,0);
    g.restore();g.globalAlpha=al;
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

// ----- Phoenix: warm wings; the heap of ashes it leaves. The heap is a mound of flakes: charcoal at its spread foot,
// grey above, pale at the crown, every flake a small hard chip with its own tilt. Embers show in the cracks between
// them, more and brighter as the rebirth nears, and a real flame comes up out of the crown: a lick at first, a
// standing fire by the end. When the Phoenix falls the flakes drop in from where its ball was; they are never just
// there. -----
function p9heap(x,y,seed,p,fall,R){
  const al=g.globalAlpha,t=p9now(),N=130,W=15,e=p9ease(fall*1.4);
  g.globalAlpha=al*.4*e;g.fillStyle='#000000';p9blob(x+1.3,y+1.9,W*.84,seed,.68,0);g.fill();      // its small hard shadow
  // the body of the heap, fine ash: dark at its spread foot, paler up the mound
  g.globalAlpha=al*e;
  g.fillStyle='#4b4744';p9blob(x,y,W*.84,seed,.68,0);g.fill();
  g.fillStyle='#69645e';p9blob(x-.8,y-1.1,W*.6,seed+3,.66,.8);g.fill();
  g.fillStyle='#8a847b';p9blob(x-1.5,y-2.2,W*.36,seed+5,.66,1.9);g.fill();
  g.globalAlpha=al;
  for(let k=0;k<N;k++){
    // flakes lie all over it, laid from the foot of the mound to its crown; a few have slid clear of it
    const u=k/(N-1),a=p9hash(k,seed)*P9_TAU,far=p9hash(k,seed+8)<.12?1.28:1,d=W*(1-u*.9)*(.3+.7*p9hash(k,seed+1))*far,hx=x+Math.cos(a)*d-u*1.8,hy=y+Math.sin(a)*d*.74-u*2.8;
    const q=.25+.75*p9hash(k,seed+4),sx=x+Math.cos(a)*R*q,sy=y+Math.sin(a)*R*q,late=p9ease(fall*1.5-.5*p9hash(k,seed+5));
    const fx=sx+(hx-sx)*late,fy=sy+(hy-sy)*late,z=(.75+1.5*p9hash(k,seed+2))*(1-.25*u),rot=p9hash(k,seed+3)*P9_TAU+(1-late)*4,c=Math.cos(rot),s=Math.sin(rot);
    const tone=Math.min(4,Math.max(0,Math.floor(u*3.2+p9hash(k,seed+6)*2.6-.6)));
    g.fillStyle=late<.45?(k%3?'#f0762a':'#ffc24a'):late<.75?'#8a3a1c':P9_ASH[tone];      // still burning as it falls, then cinder, then ash
    g.beginPath();g.moveTo(fx+c*z,fy+s*z*.8);g.lineTo(fx-s*z*.55,fy+c*z*.45);g.lineTo(fx-c*z*.8,fy-s*z*.65);g.lineTo(fx+s*z*.4,fy-c*z*.5);g.closePath();g.fill();
    if(k%11===5&&late>.95&&far===1){                       // an ember in the crack beside this flake: a small hard chip of light
      const lit=.5+.5*Math.sin(t*(2.2+.6*(k%5))+k),on=Math.max(0,Math.min(1,(.3+.7*p)*1.5-.7*(1-lit)));
      if(on>.04){
        const ez=.6+.6*p9hash(k,seed+7)+.4*p;
        g.globalAlpha=al*on;
        g.fillStyle='#c93a16';g.beginPath();g.moveTo(fx+ez,fy+.2);g.lineTo(fx+.1,fy+ez*.8);g.lineTo(fx-ez,fy-.1);g.lineTo(fx-.2,fy-ez*.7);g.closePath();g.fill();
        g.fillStyle=lit>.6?'#ffd257':'#ff8a2a';g.fillRect(fx-ez*.32,fy-ez*.32,ez*.64,ez*.64);
        g.globalAlpha=al;
      }
    }
  }
  g.globalAlpha=al;
}
LOOKS.phoenix={
  under(f,m){
    p9art();
    const S=f.s;
    if(!(S.ash>0))return;
    const p=Math.max(0,Math.min(1,1-S.ash/S.ashMax)),x=f.x,y=f.y+2,sd=(S.at*37)%50,al=g.globalAlpha;
    p9heap(x,y,sd,p,(m.t-S.at)/.38,S.r||22);
    // the fire coming back: a thin lick out of the crown, then a standing flame
    if(p>.12){const q=(p-.12)/.88;p9fire(x-1.6,y-3-1.5*q,1.2+5*q*q,sd,1.6-.3*q)}
    g.globalAlpha=al;
  },
  back(f){
    if(f.gone)return;
    const t=p9now();
    p9wings(f.x,f.y,f.r,.25,p9beat(t,1.6)*.3,'#ffa24a');
  },
  over(f,m){                                              // risen: fire still standing on it for a moment
    const S=f.s,age=m.t-S.re;
    if(f.gone||!(age>=0&&age<.9))return;
    const u=age/.9,al=g.globalAlpha;
    for(let k=0;k<8;k++){                                 // each its own size and place, each burning out at its own pace as it climbs
      const h=p9hash(k,S.re*7),h2=p9hash(k,S.re*7+3),a=h*P9_TAU,d=f.r*(.25+.7*h2),ph=.34+(.5+.3*h)*u;
      if(ph>.96)continue;
      p9flame(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d-f.r*(.3+.9*h2)*u,f.r*(.4+.5*h)*(1-.25*u),ph,k*1.9+Math.floor(m.t*8+k)*2.1);
    }
    g.globalAlpha=al;
  },
  amb(f,e,m,dt){                                           // sparks rising off the heap as it wakes
    const S=f.s;if(!S||!(S.ash>0)||typeof FX==='undefined'||!FX.due||!FX.embers)return;
    const p=1-S.ash/S.ashMax;
    for(let n=FX.due(f.i,'p9ash',2+12*p*p,dt);n>0;n--)FX.embers(f.x+(Math.random()-.5)*16,f.y+(Math.random()-.5)*8,1,Math.random()<.5?'#ffd54a':'#f0762a',{life:.6,lo:6,hi:26})}
  };
