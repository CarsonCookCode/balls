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
//   Phoenix    "Make ashes look better"                                  a heap of flakes with live embers
// Every unit also says what it is doing in sound: {k:'snd',n:<name>} events, which only the review page reads.
//
// Round 3 (2026-12-11), after the owner's second review, this time with sound. Their notes, and what answers each:
//   Paladin    "Hammer hit sound should be like the ogre hit sound"       its blows sound as the Ogre's do (heavy)
//   Priest     "Staff should be like the witches but blue tip maybe."     the Witch's staff, with its crystal left blue
//   (the unit that bound its rival in linen: "leave out")              gone, with everything only it used
//   Lich       "this guys mechanic is a little weird ... should have 3 different kinds of minions that do different
//              things ... minions that wander independently not like connected to him"   the jar is gone: it raises the
//              dead out of the floor, a skeleton that cuts, a bone thrower and a ghost that chills, each on its own
//   Phoenix    "Should have some kind of active flame ability that's unique, like an attack"   it swoops: a curve past
//              the rival on wings of fire, with a line of fire left on the floor

// ---------- simulation ----------
// As in brawl-sim.js, dmg is each class's single damage dial and f.sig (0-3) is the level of its signature upgrade.
FIGHTERS.paladin   ={name:'Paladin',   color:'#e3b548',hp:100,speed:175,spin:5,  dmg:13.52,long:-0.014,long3:-0.012,cd:.3, arms:[{a:0,l:34,head:3.8,hs:[.873,-.327,.873,.327]}],desc:'Every third blow of its warhammer calls down a bolt of light. Badly hurt, it lays on hands and heals itself, once.',sig:['Zeal','Its smite hits much harder, and its healing mends more'],sfx:{hit:'heavy'}};
FIGHTERS.priest    ={name:'Priest',    color:'#e9e2c8',hp:82,speed:165,spin:4.2,dmg:9.95,long:0.002,long3:0.04,cd:.5,arms:[{a:0,l:30,head:5,hs:[.7,0,.84,0]}],desc:'Its staff heals it with every blow. Its rays of light bounce off the walls, burning the rival and mending the Priest.',sig:['Devotion','Its rays bounce once more, and all its healing is stronger'],sfx:{hit:''}};
FIGHTERS.angel     ={name:'Angel',     color:'#8ecff5',hp:85,speed:170,spin:4.5,dmg:12.88,long:0.016,long3:0.05,cd:.4, arms:[{a:0,l:30}],desc:'Takes to the air where nothing can reach it, then dives on a rival in its path.',sig:['Ascension','Flies more often and dives harder'],sfx:{hit:'slash'}};
FIGHTERS.demon     ={name:'Demon',     color:'#b3202e',hp:70,speed:170,spin:4.2,dmg:9.57,long:-0.021,long3:0.073,cd:.45,arms:[{a:0,l:32,head:4.5,hs:[.8,-.26,.8,.26]}],desc:'Its trident leaves wounds that bleed. When it is losing badly, it trades health with its rival. Once.',sig:['Fine print','Its trident hits and bleeds harder, and the deal burns the rival'],sfx:{hit:'metal'}};
FIGHTERS.zeus      ={name:'Zeus',      color:'#5d7de8',hp:100,speed:165,spin:0,  dmg:3.45, long:0.011,long3:0.006,cd:1.1,arms:[{a:0,l:30,d:1.8}],desc:'Hurls thunderbolts, each bigger than the last, and carries a sword. Hit Zeus and he starts over.',sig:['Thunderhead','Builds one more level of charge, and throws faster'],sfx:{hit:'',shot:'zs_bolt'}};
FIGHTERS.prometheus={name:'Prometheus',color:'#e8742c',hp:100,speed:165,spin:0,  dmg:14.28,long:0.037,long3:0.069,cd:2.4,arms:[{a:0,l:20,d:.45}],desc:'Throws a ball of fire that splits in two at every wall, and carries a dagger.',sig:['Wildfire','Fires burn hotter, and split once more'],sfx:{hit:'',shot:'pm_throw'}};
FIGHTERS.reaper    ={name:'Reaper',    color:'#5a5f73',hp:100,speed:165,spin:3.6,dmg:27.79, long:0.105,long3:0.165,cd:.45,arms:[{a:0,l:30,head:2.6,hs:[.96,-.47,.96,.61]}],desc:'Its clock is running. When it reaches zero, the rival dies. Hitting the Reaper wins back time.',sig:['Final hour','The clock starts shorter'],sfx:{hit:'slash'}};
FIGHTERS.lich      ={name:'Lich',      color:'#4f7f8f',hp:100,speed:160,spin:0,  dmg:12.18, long:-0.042,long3:-0.038,cd:2.4,arms:[],desc:'Raises the dead out of the floor: skeletons that cut, bone throwers, and ghosts whose touch chills. One good blow destroys each.',sig:['Legion','Raises its dead sooner, more may stand at once, and they strike harder'],sfx:{hit:'',shot:'li_bolt'}};
FIGHTERS.phoenix   ={name:'Phoenix',   color:'#ff5a1f',hp:75,speed:205,spin:0,  dmg:13.82,long:0.04,long3:0.068,cd:.5, arms:[],desc:'Rushes ahead on wings of fire, burning a rival in its way and leaving flames on the floor. Falls to ashes when it dies and rises again, unless the rival scatters the ashes first.',sig:['Eternal flame','Rises sooner and stronger'],sfx:{hit:'fire'}};
ROSTER.push('paladin','priest','angel','demon','zeus','prometheus','reaper','lich','phoenix');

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
// turns the angle a toward the angle to, by max at most, the short way round
function p9turn(a,to,max){let d=to-a;while(d>D_PI)d-=2*D_PI;while(d<-D_PI)d+=2*D_PI;return a+p9clamp(d,-max,max)}
// The Reaper's clock, in seconds of a rung-1 fight, and how much of it a blow wins back.
const P9_HOUR=21,P9_BACK=8;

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

// Priest: a staff that swings, and rays of light. The staff is the Witch's (the owner: "Staff should be like the witches
// but blue tip maybe"): a wooden shaft with a crystal held in claws at its end, which is this arm's thick end (head, hs:
// measured from the picture as it is drawn, 5 each side over the outer half of the arm). Rays leave from the crystal. It has less health than most (82) and mends itself instead: with
// 100 its fights ran close to half a minute. Every blow of the staff mends it by a share of the blow. Every
// couple of seconds a ray leaves the head of the staff for the rival; it passes through whatever it meets and comes off
// the walls a few times before it is spent. A ray burns the rival each time it crosses it, and one that has been off a
// wall mends the Priest each time it crosses him. It leaves a wall as light would, bent a little (P9_BEND at most)
// toward whoever it is meant for next: the rival until it has burned it, then the Priest, then the rival again.
const P9_RAY_V=250,P9_RAY_R=5,P9_BEND=.5,P9_GEM=.79;       // P9_GEM: how far along the staff its crystal is
BEHAVE.priest={
  init(f){const S=f.s;S.rays=[];S.t=1.3;S.busy=0;S.mend=-9},
  tick(f,e,m,rage){
    const D=FIGHTERS.priest,S=f.s,Q=S.rays,V=P9_RAY_V;
    S.t-=DT;
    if(S.t<=0&&!e.gone){
      S.t=2.3/f.spdMul;
      let sx=f.x,sy=f.y;                                  // from the crystal of the staff
      for(const A of f.arms){if(A.extra)continue;const a=f.ang*A.rate+A.a,u=f.r+A.l*P9_GEM;sx=f.x+dcos(a)*u;sy=f.y+dsin(a)*u;break}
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

// Where two bouncing balls will be. Plays f and e forward n1 steps as the engine would if nothing else happened to
// them: each on its own heading, bouncing off the walls, a kick dying away as kicks do. The Angel and the Phoenix use it
// to know when the rival is in their path, so that they can go when they see their chance without ever turning toward
// it (Build 117: a fighter's body keeps its own course). It returns the first step from n0 to n1 at which the two
// centres are within `reach`; or, if they never are, minus the step in that span at which they are nearest; or 0 if the
// two bodies would touch within the first `clear` steps (they would bounce, and the forecast would be worth nothing).
// R is f's size (it may be put away at the time). After step nb, f gathers pace toward `pace` times its own speed, as the
// Phoenix's rush does (a fifth of what is left each step, from the second step of the rush). wing: if given,
// a line that long each side of f, across its heading, also counts as reaching e when it touches e's body.
function p9meet(f,e,R,n0,n1,reach,clear,nb,pace,wing){
  const er=e.r>1?e.r:22,He=BEHAVE[e.key],still=e.stunT>0,sl=still?0:(e.slowT>0?.6:1)*(He&&He.fast?He.fast(e):1),ah=AW-R,bh=AW-er,touch=(R+er)*(R+er),r2=reach*reach;
  let ax=f.x,ay=f.y,avx=f.vx,avy=f.vy,akx=f.kx,aky=f.ky,bx=e.x,by=e.y,bvx=e.vx,bvy=e.vy,bkx=still?0:e.kx,bky=still?0:e.ky,best=1e18,at=n0,p=1;
  for(let n=1;n<=n1;n++){
    if(n>nb+1)p+=(pace-p)*.2;
    ax+=(avx*p+akx)*DT;ay+=(avy*p+aky)*DT;akx*=KICK_KEEP;aky*=KICK_KEEP;
    if(ax<R){ax=R;avx=Math.abs(avx);if(akx<0)akx=-akx}else if(ax>ah){ax=ah;avx=-Math.abs(avx);if(akx>0)akx=-akx}
    if(ay<R){ay=R;avy=Math.abs(avy);if(aky<0)aky=-aky}else if(ay>ah){ay=ah;avy=-Math.abs(avy);if(aky>0)aky=-aky}
    bx+=(bvx*sl+bkx)*DT;by+=(bvy*sl+bky)*DT;bkx*=KICK_KEEP;bky*=KICK_KEEP;
    if(bx<er){bx=er;bvx=Math.abs(bvx);if(bkx<0)bkx=-bkx}else if(bx>bh){bx=bh;bvx=-Math.abs(bvx);if(bkx>0)bkx=-bkx}
    if(by<er){by=er;bvy=Math.abs(bvy);if(bky<0)bky=-bky}else if(by>bh){by=bh;bvy=-Math.abs(bvy);if(bky>0)bky=-bky}
    const dx=ax-bx,dy=ay-by,d2=dx*dx+dy*dy;
    if(n<=clear&&d2<touch)return 0;
    if(n<n0)continue;
    if(d2<=r2)return n;
    if(wing){const q=dhyp(avx,avy)||1,hx=avx/q*(R+wing),hy=avy/q*(R+wing);if(distPS(bx,by,ax+hy,ay-hx,ax-hy,ay+hx)<er)return n}
    if(d2<best){best=d2;at=n}
  }
  return -at;
}

// Angel: a sword, and wings. Every few seconds it is ready to fly, and waits for its chance: the rival in its path, a
// short flight away (p9meet). Then it spreads its wings (S.pre), leaves the floor (S.fly) and glides on along the very
// course it was on, bouncing off a wall if it meets one, and comes down where that course meets the rival; a rival within
// reach of the landing is struck and thrown. In the air nothing can touch it and its sword touches nothing. Its body
// never turns toward the rival and never changes pace (Build 117; until then it followed the rival about the arena for
// a second and a half and landed on it). When and where it comes down is settled as it leaves the floor and does not
// change, so a rival that is knocked off its own course, or turns, is missed. If no chance comes within a second and a
// half it flies anyway and comes down wherever it is nearest. While it is up there is no ball on the floor: the game
// draws a fighter that is out of reach as a faint ball where it stands, so its size, its blades and any side gun are
// put away (S.r, S.arms, S.side), as the Phoenix's are, and given back exactly as they were when it lands.
// The drawing lifts the Angel off its shadow by a height worked out from S.fly (p9lift in the art half).
const P9_FLY_PRE=.32,P9_FLY_LO=33,P9_FLY_HI=84;           // the wings open for this long; a flight lasts between these many steps
function p9aloft(f,e,m){
  const S=f.s;
  const n=e.gone?0:p9meet(f,e,f.r,P9_FLY_LO,P9_FLY_HI,f.r+e.r+4,0,9999,1);
  S.dur=S.fly=(n>P9_FLY_LO?n-1:n>0?n:n<0?-n:54)*DT;       // down a step short of the rival, so it lands beside it and not on it
  S.wait=0;S.over=0;
  S.r=f.r;S.arms=f.arms;S.side=f.side;f.r=.01;f.arms=[];f.side=0;
  f.gone=true;S.up=m.t;
  m.events.push({k:'fx',n:'leaves',x:f.x,y:f.y,num:5,col:'#ffffff',jit:S.r,lo:20,hi:70,i:f.i});
  p9snd(m,f,'flap',.9);
}
function p9alight(f){const S=f.s;if(S.arms){f.r=S.r;f.arms=S.arms;f.side=S.side;S.arms=null}f.gone=false}
BEHAVE.angel={
  init(f){const S=f.s;S.t=2.4;S.pre=0;S.fly=0;S.dur=1;S.sp=1;S.up=-9;S.land=-9;S.r=f.r;S.arms=null;S.side=0;S.dove=0;S.wait=0;S.over=0},
  tick(f,e,m,rage){
    const D=FIGHTERS.angel,S=f.s;
    if(!(S.fly>0)){
      if(S.pre>0){S.pre-=DT;if(S.pre<=0)p9aloft(f,e,m)}
      else{
        S.t-=DT;
        if(S.t<=0){                                        // ready: it goes when the rival is in its path, or when it has waited long enough
          S.wait+=DT;
          const pre=Math.ceil(P9_FLY_PRE/DT);
          if(S.wait>1.5||(!e.gone&&p9meet(f,e,f.r,pre+P9_FLY_LO,pre+P9_FLY_HI,f.r+e.r+4,pre,9999,1)>0))S.pre=P9_FLY_PRE;
        }
      }
      return;
    }
    S.fly-=DT;
    const R=S.r,hi=AW-R;                                   // the walls turn it in the air as they do on the floor, at its own size
    if(f.x<R){f.x=R;f.vx=Math.abs(f.vx);if(f.kx<0)f.kx=-f.kx}else if(f.x>hi){f.x=hi;f.vx=-Math.abs(f.vx);if(f.kx>0)f.kx=-f.kx}
    if(f.y<R){f.y=R;f.vy=Math.abs(f.vy);if(f.ky<0)f.ky=-f.ky}else if(f.y>hi){f.y=hi;f.vy=-Math.abs(f.vy);if(f.ky>0)f.ky=-f.ky}
    if(!S.dove&&S.fly<.3){S.dove=1;p9snd(m,f,'whoosh',.6,.8)}
    if(S.fly>0)return;
    // it never comes down inside the rival: if the rival is right under it (it was knocked there, or turned), it glides
    // on the few steps it takes to be clear of it
    if(!e.gone&&gap(e,f)<R+e.r&&S.over<.25){S.over+=DT;S.fly=DT*.5;return}
    S.fly=0;S.over=0;
    p9alight(f);S.land=m.t;S.dove=0;S.t=(3-.6*f.sig)/f.spdMul;
    m.events.push({k:'fx',n:'leaves',x:f.x,y:f.y,num:9,col:'#ffffff',jit:f.r*1.4,lo:30,hi:120,i:f.i});
    m.events.push({k:'fx',n:'shake',r:3});
    const d=gap(e,f)||1;
    if(!e.gone&&d<f.r+e.r+16){
      m.events.push({k:'fx',n:'sparks',x:(f.x+e.x)/2,y:(f.y+e.y)/2,num:9,col:'#ffffff',lo:90,hi:260,i:f.i});
      p9snd(m,f,'holy',.9);
      m.hurt(e,D.dmg*2*(1+.15*f.sig)*f.dmgMul*rage,f);m.knock(e,f);
    }else p9snd(m,f,'thump',.6);
  }};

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
        m.events.push({k:'zap',x:q.x-dcos(q.an)*(14+4*q.c),y:q.y-dsin(q.an)*(14+4*q.c),x2:e.x,y2:e.y,i:f.i,s:'zs_hit'});
        m.events.push({k:'fx',n:'sparks',x:q.x,y:q.y,num:5+2*q.c,col:'#fff3a0',dir:q.an,spread:2.4,lo:90,hi:220+30*q.c,i:f.i});
        if(q.c>=3){m.events.push({k:'fx',n:'shake',r:1.5+.5*q.c});p9snd(m,f,'zs_thunder',Math.min(1.2,.5+.12*q.c),Math.max(.75,1.2-.07*q.c))}      // the charged strikes thunder, deeper the bigger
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
    if(S.c>=2){m.events.push({k:'fx',n:'sparks',x:f.x,y:f.y,num:4+2*S.c,col:'#fff3a0',jit:f.r,lo:60,hi:170,i:f.i});p9snd(m,f,'zs_lost',.6,.7)}
    S.c=0;S.lost=m.t;
  }};

// Prometheus: a ball of fire thrown from its own body at the rival (Build 139: it had a torch, and the fire left the
// torch's head; the owner: "it should come straight from his body"). A fire that reaches a wall splits into two
// smaller ones that come back into the arena either side of its bounce; the smallest die at the wall. A fire that
// touches the rival bursts and is spent. Where a fire has met a wall is kept for a moment (S.fl) for the flare drawn there.
const P9_FIRE_POW=[1,.6,.4,.3],P9_FIRE_R=[8,6.2,4.8,3.8];
BEHAVE.prometheus={
  init(f){const S=f.s;S.f=[];S.fl=[];S.t=1.1;S.last=2+(f.sig>=2?1:0)},
  tick(f,e,m,rage){
    const D=FIGHTERS.prometheus,S=f.s,F=S.f,L=S.fl;
    while(L.length&&m.t-L[0].t>.6)L.shift();
    S.t-=DT;
    if(S.t<=0&&!e.gone){
      S.t=D.cd/f.spdMul;
      const hx=p9clamp(f.x+dcos(f.aim)*f.r,9,AW-9),hy=p9clamp(f.y+dsin(f.aim)*f.r,9,AW-9);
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
        p9snd(m,f,'pm_hit',.5+.05*r,1.5-.06*r);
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
      p9snd(m,f,'pm_split',.3+.04*r,.9);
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

// Lich: it raises the dead. (Until round 3 it kept its soul in a jar and could not die while the jar stood. The owner:
// "this guys mechanic is a little weird ... should have 3 different kinds of minions that do different things ... minions
// that wander independently not like connected to him".) Every few seconds one servant climbs out of the floor
// somewhere in the arena, three at most at a time, the three kinds taking turns:
//   0  a skeleton with a rusty blade, which walks at the rival and cuts it (three blows, then it falls apart);
//   1  a bone thrower, which keeps its distance, winds up and throws a bone (three bones);
//   2  a ghost, which drifts at the rival and through it; while it touches, the rival is chilled and slow. No damage.
// Each has its own place, velocity and will (S.sv): it strolls, notices the rival, goes and does its work, and strolls
// off again. None is tied to the Lich, follows it or circles it. Each is solid to the rival's weapon, tested against
// the whole of every arm every step (and against its shots, its own minions, and its body if its body is its weapon),
// and one blow destroys it. That blow is a blow spent: the weapon turns back off it, as it does off a fighter. When
// one is struck down the Lich answers, and the next rises within a second. The Lich's own attack is a bolt of cold fire
// thrown straight at the rival, slowly (S.bo; a weapon stops one, as it stops a shot). All of it is damage of the
// Lich's one dial. (While the Lich is frozen its own turn does not run, so its dead stand still with it and are not
// struck until it thaws: the engine gives a class no hook that runs while it is frozen.)
const P9_RISE=.75,P9_EVERY=3.1,P9_AGAIN=1,P9_STROLL=40;    // how long one takes to climb out; how often one is raised (and how soon after one is struck down); a stroll's speed
const P9_SV_R=[9,8.5,9],P9_SV_V=[108,82,72];               // skeleton, thrower, ghost: its size, and its speed when it means it
const P9_SV_LIFE=[9,9,7],P9_SV_N=[3,3,2.4];                // how long each lasts, and what it does first: blows, bones, seconds of chill
const P9_BLADE=15,P9_BSPIN=5.2,P9_CUT=1,P9_WIND=.42,P9_BONE=.7,P9_BONE_V=200,P9_BONE_R=3.5,P9_BOLT=1.3,P9_BOLT_V=280,P9_BOLT_R=4;
const P9_BONES=['#efe8d2','#d9d0b4','#b7ad8e'];
function p9raise(f,e,m){
  const S=f.s,k=S.k;
  S.k=(k+1)%3;
  let x=0,y=0;
  for(let i=0;i<6;i++){x=26+m.rnd()*(AW-52);y=30+m.rnd()*(AW-56);if(dhyp(x-e.x,y-e.y)>80&&dhyp(x-f.x,y-f.y)>46)break}      // out of the floor, away from both
  S.sv.push({k,x,y,vx:0,vy:0,r:P9_SV_R[k],born:m.t,rise:P9_RISE,st:0,tt:.3+m.rnd()*.5,ha:m.rnd()*6.2832,ang:m.rnd()*6.2832,dir:m.rnd()<.5?1:-1,
    cd:k===1?.9:0,n:P9_SV_N[k],life:P9_SV_LIFE[k],pre:0,aim:datan2(e.y-y,e.x-x),on:0,vis:0,thrown:-9,struck:-9,id:S.ids++});
  S.cast=m.t;
  m.events.push({k:'snd',n:'li_rise'+k,x,y,v:.9,i:f.i});
  if(k!==2)m.events.push({k:'fx',n:'shards',x,y:y+5,num:7,col:['#33373c','#4c5055','#6a665e'],dir:-1.5708,spread:2.4,lo:30,hi:110,size:2,life:.5,grav:260,i:f.i});
}
// a servant's end: struck (by the rival) or spent. Where it was and which way its pieces go are kept for the drawing.
function p9gone(f,q,m,struck,e){
  const S=f.s,G=S.dead;
  let dx=q.x-e.x,dy=q.y-e.y;const d=dhyp(dx,dy)||1;dx/=d;dy/=d;
  if(G.length>=8)G.shift();
  G.push({k:q.k,x:q.x,y:q.y,t:m.t,hit:struck?1:0,dx,dy,id:q.id,ang:q.ang});
  if(struck){m.events.push({k:'snd',n:q.k===2?'li_fade':'li_break',x:q.x,y:q.y,v:.85,i:f.i});if(S.t>P9_AGAIN)S.t=P9_AGAIN}      // and the Lich answers: the next one rises soon
  else if(q.k!==2)m.events.push({k:'snd',n:'li_spent',x:q.x,y:q.y,v:.35,i:f.i});
  if(q.k!==2)m.events.push({k:'fx',n:'shards',x:q.x,y:q.y,num:struck?8:4,col:P9_BONES,dir:datan2(dy,dx),spread:struck?2.2:6.2,lo:struck?50:15,hi:struck?170:60,size:1.8,life:.5,i:f.i});
}
// what a servant that is up and about does in one step: its will, its move, and its work
function p9will(f,e,m,q,rage){
  const D=FIGHTERS.lich,S=f.s,k=q.k,see=!e.gone&&e.hp>0,V=P9_SV_V[k];
  let dx=e.x-q.x,dy=e.y-q.y;const d=dhyp(dx,dy)||1;dx/=d;dy/=d;
  let wx=0,wy=0;                                          // the velocity it wants; the one it has follows it
  if(q.cd>0)q.cd-=DT;
  if(k===1&&see)q.aim=p9turn(q.aim,datan2(e.y+e.vy*d/P9_BONE_V*.6-q.y,e.x+e.vx*d/P9_BONE_V*.6-q.x),6*DT);      // the thrower faces where the rival is going
  if(q.st===2){                                           // the thrower winds up, standing still, and throws where it faces
    q.pre-=DT;
    if(q.pre<=0){
      q.st=0;q.tt=.5+m.rnd()*.8;q.cd=2.3;q.n--;q.thrown=m.t;
      if(S.bn.length>=8)S.bn.shift();
      S.bn.push({x:q.x+dcos(q.aim)*(q.r+3),y:q.y+dsin(q.aim)*(q.r+3),vx:dcos(q.aim)*P9_BONE_V,vy:dsin(q.aim)*P9_BONE_V,t:0,id:q.id*7+q.n});
      m.events.push({k:'snd',n:'swish',x:q.x,y:q.y,v:.5,i:f.i});
      if(q.n<=0&&q.life>1)q.life=1;                       // its last bone: it falls apart a moment later
    }
  }else if(q.st===1&&see){                                // it has noticed the rival, and goes for it
    q.tt-=DT;
    if(k===2){const a=datan2(dy,dx)+.7*dsin(m.t*2.3+q.id*2.1);wx=dcos(a)*V;wy=dsin(a)*V}       // a ghost weaves as it comes
    else{wx=dx*V;wy=dy*V}
    q.ha=datan2(dy,dx);
    if(q.tt<=0){q.st=0;q.tt=.8+m.rnd()*.9;q.ha+=(m.rnd()-.5)*3}
  }else{                                                  // strolling
    q.st=0;q.tt-=DT;
    wx=dcos(q.ha)*P9_STROLL;wy=dsin(q.ha)*P9_STROLL;
    if(k===1&&see&&d<80){wx=-dx*V;wy=-dy*V}               // a thrower keeps its distance
    if(q.tt<=0){
      if(see&&k!==1&&q.cd<=0){q.st=1;q.tt=2.5+m.rnd()*2}
      else{q.tt=.7+m.rnd()*.9;q.ha+=(m.rnd()-.5)*2.6}
    }else if(see&&k===0&&d<64&&q.cd<=0){q.st=1;q.tt=2.5+m.rnd()*2}
    if(k===1&&see&&q.cd<=0&&q.n>0){q.st=2;q.pre=P9_WIND}
  }
  q.vx+=(wx-q.vx)*.12;q.vy+=(wy-q.vy)*.12;
  q.x+=q.vx*DT;q.y+=q.vy*DT;
  if(q.x<q.r){q.x=q.r;if(q.vx<0)q.vx=-q.vx;q.ha=D_PI-q.ha}else if(q.x>AW-q.r){q.x=AW-q.r;if(q.vx>0)q.vx=-q.vx;q.ha=D_PI-q.ha}
  if(q.y<q.r){q.y=q.r;if(q.vy<0)q.vy=-q.vy;q.ha=-q.ha}else if(q.y>AW-q.r){q.y=AW-q.r;if(q.vy>0)q.vy=-q.vy;q.ha=-q.ha}
  if(k===2){                                              // the ghost passes through everything; while it is on the rival, the rival is chilled
    if(see&&d<e.r+q.r-1){
      e.slowT=Math.max(e.slowT,.3);q.n-=DT;q.vis+=DT;
      if(!q.on){q.on=1;q.vis=0;if(m.t-S.wl>1.6){S.wl=m.t;m.events.push({k:'snd',n:'li_chill',x:q.x,y:q.y,v:.7,i:f.i})}}
      if(q.vis>1.1&&q.st===1){q.st=0;q.tt=1.3;q.ha=datan2(q.vy,q.vx)}       // it has had its fill for now, and drifts on
      if(q.n<=0&&q.life>.5)q.life=.5;
    }else q.on=0;
    return;
  }
  for(const b of [e,f]){                                  // a skeleton is solid: it does not walk into a fighter
    if(b.gone||!(b.hp>0))continue;
    const bx=q.x-b.x,by=q.y-b.y,bd=dhyp(bx,by)||.01;
    if(bd>=b.r+q.r)continue;
    q.x=p9clamp(b.x+bx/bd*(b.r+q.r),q.r,AW-q.r);q.y=p9clamp(b.y+by/bd*(b.r+q.r),q.r,AW-q.r);
    const vn=q.vx*bx/bd+q.vy*by/bd;if(vn<0){q.vx-=vn*bx/bd;q.vy-=vn*by/bd}
  }
  if(k!==0)return;
  // the skeleton's blade turns round it as a fighter's does, stops on the rival's surface, and cuts when it can
  q.ang+=P9_BSPIN*q.dir*DT;
  if(!see)return;
  const dep=t=>{const an=q.ang+t,c=dcos(an),sn=dsin(an);return e.r+WEAPON_HALF-distPS(e.x,e.y,q.x+c*q.r,q.y+sn*q.r,q.x+c*(q.r+P9_BLADE),q.y+sn*(q.r+P9_BLADE))};
  if(!(dep(0)>0))return;
  const cr=dcos(q.ang)*(e.y-q.y)-dsin(q.ang)*(e.x-q.x),way=cr>0?-1:cr<0?1:-q.dir;
  let lo=0,hi=0;
  for(let t=.05;t<2;t*=2){if(dep(way*t)<=0){hi=t;break}lo=t}
  if(hi){for(let i=0;i<6;i++){const mid=(lo+hi)/2;if(dep(way*mid)<=0)hi=mid;else lo=mid}q.ang+=way*hi}
  if(q.cd>0||!(q.n>0))return;
  q.cd=.85;q.dir=-q.dir;q.n--;q.struck=m.t;
  const ex=e.x-q.x,ey=e.y-q.y,ed=dhyp(ex,ey)||1;
  S.by=0;m.hurt(e,D.dmg*P9_CUT*(1+.15*f.sig)*f.dmgMul*rage,f);S.by=-1;
  m.shove(e,ex/ed,ey/ed,KICK*.3);
  q.vx=-ex/ed*120;q.vy=-ey/ed*120;                        // it is thrown back by its own blow, and strolls off before it comes again
  q.st=0;q.tt=.7+m.rnd()*.5;q.ha=datan2(-ey,-ex)+(m.rnd()-.5)*1.4;
  if(q.n<=0&&q.life>.9)q.life=.9;                         // its last blow: it falls apart a moment later
}
BEHAVE.lich={
  init(f,m){const S=f.s;S.sv=[];S.bn=[];S.bo=[];S.dead=[];S.t=.7;S.k=(m.rnd()*3)|0;S.cap=3+((f.sig+1)>>1);S.bolt=1.9;S.ids=0;S.cast=-9;S.wl=-9;S.by=-1},
  tick(f,e,m,rage){
    const D=FIGHTERS.lich,S=f.s,V=S.sv,B=S.bn,O=S.bo,G=S.dead;
    while(G.length&&m.t-G[0].t>1.3)G.shift();
    S.bolt-=DT;
    if(S.bolt<=0&&!e.gone){                               // its own bolt, slowly: straight at where the rival is now
      S.bolt=D.cd/f.spdMul;
      const an=f.aim+(m.rnd()-.5)*.2;
      if(O.length>=6)O.shift();
      O.push({x:f.x+dcos(an)*f.r,y:f.y+dsin(an)*f.r,vx:dcos(an)*P9_BOLT_V,vy:dsin(an)*P9_BOLT_V,id:m.t});
      m.events.push({k:'shot',x:f.x,y:f.y,i:f.i});
    }
    S.t-=DT;
    if(S.t<=0){if(V.length<S.cap){S.t=P9_EVERY/(1+.2*f.sig)/f.spdMul;p9raise(f,e,m)}else S.t=.8}
    const W=segs(e),body=!e.gone&&e.hp>0&&!!(BEHAVE[e.key]&&BEHAVE[e.key].touch);
    const cut=(x,y,r)=>{for(const a of W)if(distPS(x,y,a[0],a[1],a[2],a[3])<r+WEAPON_HALF||(a[4]&&distPS(x,y,a[7],a[8],a[9],a[10])<r+a[4]))return true;return false};
    for(let i=V.length-1;i>=0;i--){
      const q=V[i];
      q.life-=DT;
      // Once it is most of the way out of the floor it can be struck. It is tested where it stands now (which is where
      // it was last seen, with the rival's weapon where that was last seen) and again where its own step takes it.
      let how=q.rise<P9_RISE*.45&&cut(q.x,q.y,q.r)?3:0;
      if(!how){if(q.rise>0)q.rise-=DT;else p9will(f,e,m,q,rage)}
      if(!how&&q.rise<P9_RISE*.45){
        if(cut(q.x,q.y,q.r))how=3;
        if(!how)for(let j=m.bullets.length-1;j>=0;j--){const b=m.bullets[j];if(b.own!==f.i&&dhyp(b.x-q.x,b.y-q.y)<q.r+4){m.bullets.splice(j,1);how=1;break}}
        if(!how&&q.k!==2){
          for(const u of m.minions)if(u.own!==f.i&&dhyp(u.x-q.x,u.y-q.y)<u.r+q.r){how=1;break}
          if(!how&&body&&dhyp(e.x-q.x,e.y-q.y)<e.r+q.r+.6)how=1;
        }
      }
      if(!how&&q.life<=0)how=2;
      if(how===3){how=1;e.dir=-e.dir;if(e.cd<.3)e.cd=.3}        // the blow that breaks it is a blow spent: the weapon turns back, as it does off a fighter
      if(how){V.splice(i,1);p9gone(f,q,m,how===1,e)}
    }
    for(let i=0;i<V.length;i++)for(let j=i+1;j<V.length;j++){   // two skeletons do not stand in one place
      const a=V[i],b=V[j];if(a.k===2||b.k===2||a.rise>0||b.rise>0)continue;
      const dx=b.x-a.x,dy=b.y-a.y,d=dhyp(dx,dy)||.01,ov=a.r+b.r-d;if(ov<=0)continue;
      a.x=p9clamp(a.x-dx/d*ov/2,a.r,AW-a.r);a.y=p9clamp(a.y-dy/d*ov/2,a.r,AW-a.r);b.x=p9clamp(b.x+dx/d*ov/2,b.r,AW-b.r);b.y=p9clamp(b.y+dy/d*ov/2,b.r,AW-b.r);
    }
    for(let i=B.length-1;i>=0;i--){                       // bones in the air: a wall or a weapon stops one, as it would
      const b=B[i];
      b.x+=b.vx*DT;b.y+=b.vy*DT;b.t+=DT;
      let end=0;
      if(b.x<3||b.x>AW-3||b.y<3||b.y>AW-3)end=1;
      else if(cut(b.x,b.y,P9_BONE_R))end=2;
      else if(!e.gone&&dhyp(b.x-e.x,b.y-e.y)<e.r+P9_BONE_R)end=3;
      if(!end)continue;
      B.splice(i,1);
      m.events.push({k:'fx',n:'shards',x:b.x,y:b.y,num:end===3?5:3,col:P9_BONES,dir:datan2(-b.vy,-b.vx),spread:2.6,lo:30,hi:110,size:1.6,life:.4,i:f.i});
      if(end===2)m.events.push({k:'parry',x:b.x,y:b.y});
      if(end===3){S.by=1;m.hurt(e,D.dmg*P9_BONE*(1+.15*f.sig)*f.dmgMul*rage,f);S.by=-1}
    }
    for(let i=O.length-1;i>=0;i--){                       // its bolts
      const b=O[i];
      b.x+=b.vx*DT;b.y+=b.vy*DT;
      let end=0;
      if(b.x<0||b.x>AW||b.y<0||b.y>AW)end=1;
      else if(cut(b.x,b.y,P9_BOLT_R))end=2;
      else if(!e.gone&&dhyp(b.x-e.x,b.y-e.y)<e.r+P9_BOLT_R)end=3;
      if(!end)continue;
      O.splice(i,1);
      m.events.push({k:'fx',n:'sparks',x:p9clamp(b.x,0,AW),y:p9clamp(b.y,0,AW),num:end===3?7:4,col:'#9ff0c4',dir:datan2(-b.vy,-b.vx),spread:2.4,lo:40,hi:150,i:f.i});
      if(end===2)m.events.push({k:'parry',x:b.x,y:b.y});
      if(end===3)m.hurt(e,D.dmg*P9_BOLT*f.dmgMul*rage,f);
    }
  },
  // what landed says what is heard: a blade, a bone, or the Lich's own bolt. (Build 136: every moment of the Lich and its
  // dead has a sound of its own, li_..., each chosen by the owner by ear: tools/sfx-build.js.)
  dealt(f,v,dmg,m){const S=f.s;if(S.by===0)p9snd(m,f,'li_cut',.85);else if(S.by===1)p9snd(m,f,'li_bone',.6);else p9snd(m,f,'li_bolthit',.8)}};

// Phoenix: fast, and its touch burns. Once a fight, the blow that would kill it leaves a heap of ashes instead. If the
// rival's body reaches the heap in time the ashes are scattered and it is over; if not, the Phoenix rises from them in
// a burst of fire. While it is ashes there is no ball: the game draws a fighter that is out of reach as a faint ball,
// so its size, and any blades or side gun an upgrade gave it, are put away (S.r, S.arms, S.side) and given back, exactly
// as they were, when it rises or is scattered.
const P9_ASH=['#383533','#55504b','#77716a','#9a9389','#c2bbae'];
// Its attack (round 3; the owner: "Should have some kind of active flame ability that's unique, like an attack"): the
// rush. Every few seconds it is ready, and waits for its chance: the rival ahead of it, where a wing would reach it
// (p9meet). Then it spreads wings of fire (S.pre) and rushes straight on along the course it was already on, at nearly
// twice its pace (S.sw; S.sp is its pace, which `fast` hands the engine), bouncing off the walls as it always does. What
// reaches the rival is a wing: a line P9_WING long each side of its body, across its flight. The wing burns the rival
// once a rush. Along the way it leaves fire on the floor (S.fire) that burns for P9_BURN seconds and burns the rival
// while it stands in it. Its body never turns toward the rival (Build 117; until then it turned to face it, drew back,
// and flew a curve past it that no wall or blow could turn). Running into the rival bodily ends the rush, and burns it
// as a wing would have. If no chance
// comes within a second and a half it rushes anyway, and leaves its line of fire where it goes. S.wo (how far its wings
// are spread and alight) and S.wr (how they are turned) are eased here, a little each step, so the drawing never jumps.
const P9_PRE=.31,P9_RUSH=.6,P9_PACE=1.9,P9_WING=30,P9_SWOOP=1.4,P9_FLOOR=.3,P9_BURN=1.7,P9_SW_EVERY=3.9;
function p9swoop(f,e,m,rage){
  const D=FIGHTERS.phoenix,S=f.s,F=S.fire,busy=S.pre>0||S.sw>0;
  S.wo+=((busy?1:0)-S.wo)*(busy?.13:.07);
  S.ha=datan2(f.vy,f.vx);                                 // its heading is its own: nothing here turns it
  if(S.sw>0){
    S.sw-=DT;
    S.sp+=(P9_PACE-S.sp)*.2;                               // it gathers pace over a few steps
    S.wr=p9turn(S.wr,S.ha+D_HPI,14*DT);
    const R=f.r,ux=f.vx/f.speed,uy=f.vy/f.speed,W=R+P9_WING;
    if(!S.hit&&!e.gone&&e.hp>0&&distPS(e.x,e.y,f.x+uy*W,f.y-ux*W,f.x-uy*W,f.y+ux*W)<e.r+2){      // a wing reaches the rival
      S.hit=1;S.lit=m.t;
      m.events.push({k:'fx',n:'fire',x:e.x,y:e.y,num:10,i:f.i});
      m.events.push({k:'fx',n:'embers',x:e.x,y:e.y,num:8,col:'#ff8a3a',jit:e.r,i:f.i});
      m.hurt(e,D.dmg*P9_SWOOP*f.dmgMul*rage,f);
      m.knock(e,f,.5);                                    // swept aside, off its line
    }
    if(dhyp(f.x-S.lx,f.y-S.ly)>=7){                        // fire on the floor where it has passed
      S.lx=f.x;S.ly=f.y;S.n++;
      if(F.length>=40)F.shift();
      F.push({x:f.x,y:f.y,t:m.t});
      if(S.n%3===1)m.events.push({k:'fx',n:'scorch',x:f.x,y:f.y+2,r:8,life:3.2,i:f.i});
    }
    if(S.sw<=0){S.sw=0;S.t=P9_SW_EVERY/f.spdMul}           // it flies on the way it was going, and slows to its own speed
    return;
  }
  if(S.pre>0){
    S.pre-=DT;
    S.wr=p9turn(S.wr,S.ha+D_HPI,10*DT);
    if(S.pre<=0){S.pre=0;S.sw=P9_RUSH;S.hit=0;S.lx=f.x;S.ly=f.y;S.n=0;p9snd(m,f,'fire',1,1.1)}
    return;
  }
  S.wr=p9turn(S.wr,0,5*DT);
  if(S.sp!==1){S.sp+=(1-S.sp)*.09;if(S.sp>.99&&S.sp<1.01)S.sp=1}
  S.t-=DT;
  if(S.t<=0&&f.hp>0){                                      // ready: it goes when the rival is ahead of it, or when it has waited long enough
    S.wait+=DT;
    const pre=Math.ceil(P9_PRE/DT);
    if(S.wait>1.5||(!e.gone&&e.hp>0&&p9meet(f,e,f.r,pre+4,pre+Math.round(P9_RUSH/DT),f.r+e.r,pre,pre,P9_PACE,P9_WING)>0)){S.pre=P9_PRE;S.wait=0;p9snd(m,f,'flap',.9)}
  }
}
function p9whole(f){const S=f.s;if(S.arms){f.r=S.r;f.arms=S.arms;f.side=S.side;S.arms=null}f.gone=false}
function p9ashes(f,m){
  const S=f.s;
  S.used=1;S.ashMax=S.ash=(2.6-.5*f.sig)/f.spdMul;S.at=m.t;
  S.pre=0;S.sw=0;S.wait=0;S.sp=1;S.wo=0;S.wr=0;           // whatever it was doing in the air is over
  S.r=f.r;S.arms=f.arms;S.side=f.side;f.r=.5;f.arms=[];f.side=0;
  f.gone=true;f.hp=Math.max(1,f.hp);f.poisonT=0;f.kx=f.ky=0;
  S.ax=f.x;S.ay=f.y;                                      // where the heap lies: the blow that made it does not slide it along the floor
  m.events.push({k:'text',x:f.x,y:f.y-S.r,txt:'Ashes',col:'#d8d2c8',i:f.i});
  m.events.push({k:'fx',n:'fire',x:f.x,y:f.y,num:12,i:f.i});
  m.events.push({k:'fx',n:'embers',x:f.x,y:f.y,num:10,col:'#ff8a3a',jit:S.r*1.4,i:f.i});
  p9snd(m,f,'fire',.9,.8);p9snd(m,f,'fall',.6);
}
BEHAVE.phoenix={
  init(f){const S=f.s;S.used=0;S.ash=0;S.ashMax=1;S.at=-9;S.re=-9;S.r=f.r;S.scat=0;S.t=2;S.pre=0;S.sw=0;S.wait=0;S.ax=f.x;S.ay=f.y;S.sp=1;S.wo=0;S.wr=0;S.ha=0;S.hit=0;S.lit=-9;S.fire=[];S.bt=0;S.n=0;S.lx=0;S.ly=0},
  tick(f,e,m,rage){
    const D=FIGHTERS.phoenix,S=f.s,F=S.fire;
    while(F.length&&m.t-F[0].t>P9_BURN)F.shift();
    if(S.bt>0)S.bt-=DT;
    if(F.length&&S.bt<=0&&!e.gone&&e.hp>0)for(const p of F){       // the fire it has left on the floor burns a rival that stands in it
      if(m.t-p.t<.12||dhyp(p.x-e.x,p.y-e.y)>=e.r+3)continue;
      S.bt=.4;m.hurt(e,D.dmg*P9_FLOOR*f.dmgMul*rage,f,true);
      m.events.push({k:'fx',n:'embers',x:e.x,y:e.y+e.r*.5,num:4,col:'#ff8a3a',jit:e.r*.6,i:f.i});
      break;
    }
    if(S.scat){S.scat=0;p9whole(f)}
    if(!(S.ash>0)){if(!S.used&&f.hp>0&&f.hp<f.max*.04)p9ashes(f,m);else p9swoop(f,e,m,rage);return}
    f.kx=f.ky=0;f.x=S.ax;f.y=S.ay;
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
  bump(f,e,m){                                              // it has flown into the rival bodily: the rush ends there, and the rival is burnt as by a wing (in place of its ordinary touch)
    const S=f.s;if(!(S.sw>0))return;
    S.sw=0;if(S.sp>1.2)S.sp=1.2;S.t=P9_SW_EVERY/f.spdMul;
    if(S.hit||e.gone||!(f.stunT<=0))return;
    S.hit=1;S.lit=m.t;f.cd=FIGHTERS.phoenix.cd/f.spdMul;
    m.events.push({k:'fx',n:'fire',x:e.x,y:e.y,num:10,i:f.i});
    m.hurt(e,FIGHTERS.phoenix.dmg*P9_SWOOP*f.dmgMul*(m.t>m.sudden?1+(m.t-m.sudden)*.2:1),f);
  },
  fast:f=>f.s.ash>0?0:f.s.sp,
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
    if(ART.register){ART.register('trident2',[194,126]);ART.register('rg9gladius',[194,64]);ART.register('pmfire',[128,128,128,64,64]);ART.register('pmburst',[128,128,128,64,16])}
    if(ART.HELD){ART.HELD.paladin='hammer';ART.HELD.angel='sword4';ART.HELD.demon='trident2';ART.HELD.reaper='scythe';ART.HELD.zeus='rg9gladius';ART.HELD.prometheus='dagger'}
    if(ART.register)ART.register('wstaff',[206,82,150,9,8]);      // the Witch's staff (pack 11 registers it the same way; whichever runs first counts)
    if(ART.use){ART.use('priest',['wstaff']);ART.use('angel',['horn','sword4']);ART.use('zeus',['rg9gladius']);ART.use('prometheus',['dagger','pmfire','pmburst']);ART.use('lich',['sword1']);ART.use('phoenix',['horn'])}
  }catch(err){}
  return true;
}
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('DOMContentLoaded',p9art);
const p9now=()=>typeof NOW==='number'?NOW:0;
const p9hash=(i,k)=>{const v=Math.sin(i*127.1+k*311.7)*43758.5453;return v-Math.floor(v)};
const p9foe=(f,m)=>m&&m.f?m.f[1-f.i]:null;
const p9ease=u=>{u=u<0?0:u>1?1:u;return u*u*(3-2*u)};
function p9pic(name){return p9art()?ART.strip(name):null}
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
// of a second after the page opens), and then the caller is told so. n: how many tongues (four unless told: a fire
// that is one of a row needs fewer).
function p9fire(x,y,r,seed,tall,n){
  const t=p9now(),T=tall||1;
  if(!p9flame(-9999,-9999,1,.5))return false;
  for(let k=n||4;k>=1;k--){
    const sw=Math.sin(t*(5.3+k*1.1)+seed+k*1.9)*r*.1*k,ph=.4+.065*k+.04*Math.sin(t*(8+2*k)+seed*1.3+k);
    p9ball(x+sw,y-r*(.1+.43*k)*T,r*(1.02-.19*k),ph,seed+k*2.3+Math.floor(t*7+k*.4+seed)*2.1);
  }
  p9ball(x,y,r,.25+.05*Math.sin(t*12+seed),seed+Math.floor(t*8+seed)*2.1);
  return true;
}
// A fire standing on the floor at (x,y), r wide at its foot and about three times that tall: the same film, each frame
// drawn taller than it is wide, a young one at the foot and older, thinner, more ragged ones above it that sway. One
// of a row of these, at different sizes, is a wall of flame, not a string of fireballs. dim (0 to 1) ages every frame:
// a fire that is burning out goes to dark tatters before it goes.
function p9tall(x,y,v,ph,rot,sx,sy){g.save();g.translate(x,y);g.scale(sx,sy);const ok=p9ball(0,0,v,ph,rot);g.restore();return ok}
function p9blaze(x,y,r,seed,dim){
  if(!p9flame(-9999,-9999,1,.5))return false;
  const t=p9now(),d=dim||0,s1=Math.sin(t*6.1+seed)*r*.2,s2=Math.sin(t*8.3+seed*1.7)*r*.34,fl=.04*Math.sin(t*11+seed*2.3);
  p9tall(x+s2,y-r*2.35,r*.5,Math.min(.95,.62+fl+.3*d),seed*2.1+Math.floor(t*7+seed)*2.1,.6,1.5);
  p9tall(x+s1,y-r*1.45,r*.76,Math.min(.93,.46+fl+.36*d),seed*1.3+Math.floor(t*8+seed)*2.1,.7,1.45);
  p9tall(x,y-r*.55,r,Math.min(.9,.27+fl+.45*d),seed+Math.floor(t*9+seed)*2.1,.86,1.22);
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
function p9wings(x,y,r,open,beat,tint,rot){
  const T=p9pic('horn');if(!T)return false;
  const al=g.globalAlpha,b=r*.72,L=(r*(1+.3*open)+8)*(1-.06*Math.max(0,beat)),a0=-.62-.2*open-beat*(.05+.2*open),gap=.3+.06*open-beat*.035*open,tr=rot||0;
  for(let s=-1;s<2;s+=2)for(let k=4;k>=0;k--){
    const a=a0+k*gap,sh=-.5+.12*k,an=(s>0?a:Math.PI-a)+tr,sa=(s>0?sh:Math.PI-sh)+tr,len=L*(1-.12*k);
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
// The Priest's staff: the Witch's (the picture wstaff: a wooden shaft, a gold collar, a blue crystal held in wooden
// claws), drawn as she carries hers (set into the ball's side, cut off where it enters, the same width) but along the
// Priest's arm, since his swings. She stains hers green; his is left as the model was painted, so the crystal is blue.
// The picture's tip is 1.267 model units from its held end, which sits a little inside the rim: P9_STAFF_TIP turns the
// arm's reach into the picture's scale so the crystal's point is exactly the arm's tip.
const P9_STAFF_TIP=1.267;
function p9staff(f){
  const T=p9pic('wstaff');if(!T)return;
  const al=g.globalAlpha,r=f.r;
  for(const A of f.arms){
    if(A.extra)continue;
    const an=f.ang*A.rate+A.a,c=Math.cos(an),s=Math.sin(an),x=f.x+c*r*.86,y=f.y+s*r*.86,len=(A.l+r*.14)/P9_STAFF_TIP;
    ART.drawAt(g,T,x,y,an,len,al,{cut:f,ball:f,lift:r*.45,wide:1.25});
    if(f.poison){                                         // a poisoned weapon's outer end is dipped in green, as the game's are
      const u=r+A.l*.64;
      g.save();g.beginPath();g.moveTo(f.x+c*u-s*40,f.y+s*u+c*40);g.lineTo(f.x+c*(u+60)-s*40,f.y+s*(u+60)+c*40);g.lineTo(f.x+c*(u+60)+s*40,f.y+s*(u+60)-c*40);g.lineTo(f.x+c*u+s*40,f.y+s*u-c*40);g.closePath();g.clip();
      ART.drawAt(g,T,x,y,an,len,al*.6,{flat:true,wide:1.25,tint:'#7fd04a'});
      g.restore();
    }
  }
  resetInk(al);
}
// the same staff until its picture has arrived: a plain wooden rod with a blue stone at its end
function p9staffArm(f,A,x1,y1,x2,y2){
  if(p9pic('wstaff'))return;
  g.lineCap='round';g.strokeStyle='#090b0d';g.lineWidth=3.2;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();
  g.strokeStyle='#a8703a';g.lineWidth=1.8;g.stroke();
  const p=p9onArm(f,P9_GEM,0);if(!p)return;
  g.fillStyle='#5fc4ee';g.beginPath();g.moveTo(p[0],p[1]-5);g.lineTo(p[0]+4,p[1]);g.lineTo(p[0],p[1]+5);g.lineTo(p[0]-4,p[1]);g.closePath();g.fill();
}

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

// ----- Priest: the staff that swings; light gathers on its crystal before a ray leaves it. A ray is a lance of light:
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
  arm:p9staffArm,
  over(f,m){
    p9staff(f);
    if(f.gone)return;
    const S=f.s;
    p9wash(f.x,f.y,f.r,(m.t-S.mend)/.5);
    if(S.t<.5){                                            // the next ray, gathering
      const p=p9ease(1-Math.max(0,S.t)/.5),q=p9onArm(f,P9_GEM,0);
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

// Prometheus's fire since Build 140. The owner, 2027-01-01: "use a better style like 3d animation fire that looks nicer.
// Give me some options in the browser", and from the six offered chose the rolling white-hot fireball and a warm light
// on the floor under it. The fireball is a sheet of 64 frames (8 across, 128 each) of a ball of fire made with a 3D
// fire simulation, from Unity's free VFX flipbooks (CC0); the burst where a fire lands is 16 frames (4 across) by
// Soluna Software (CC0), its first two (a star flash and a spark) left out. Both are fetched like a weapon's picture
// (art/weapons/pmfire, pmburst) before a fight with a Prometheus in it. Until they have arrived, and wherever there is
// no picture (the tests), the fire is the engine's own film, as before.
const P9_PB=typeof WeakMap!=='undefined'?new WeakMap():null;       // fires bursting on the rival, kept by the Prometheus that threw them
function p9sheet(name,cols,k,x,y,half,rot,alpha){
  const T=p9pic(name);if(!T||!T.img)return false;
  const a=g.globalAlpha;
  g.save();g.translate(x,y);if(rot)g.rotate(rot);if(alpha!=null)g.globalAlpha=a*alpha;
  g.drawImage(T.img,(k%cols)*T.fw,Math.floor(k/cols)*T.fh,T.fw,T.fh,-half,-half,half*2,half*2);
  g.restore();g.globalAlpha=a;
  return true;
}
const p9sheets=()=>{const A=p9pic('pmfire'),B=p9pic('pmburst');return !!(A&&A.img&&B&&B.img)};
// a warm light on the floor under a fire: the one thing here that glows, as the owner chose
function p9warm(x,y,r){
  if(!(r>1))return;
  const G=g.createRadialGradient(x,y,0,x,y,r);G.addColorStop(0,'rgba(255,150,50,.34)');G.addColorStop(.45,'rgba(255,110,30,.14)');G.addColorStop(1,'rgba(255,90,20,0)');
  g.save();g.globalCompositeOperation='lighter';g.fillStyle=G;g.beginPath();g.arc(x,y,r,0,P9_TAU);g.fill();g.restore();
}
// the ball of fire whose body reaches r from (x,y); seed (0 to 1) sets where in its film it is and how it is turned
function p9orb(x,y,r,seed){
  const half=r/.6;
  p9warm(x,y,half*1.9);
  return p9sheet('pmfire',8,(((Math.floor(p9now()*30+seed*64)%64)+64)%64),x,y,half,seed*P9_TAU);
}
// the burst, u of the way through (0 to 1), half reaching that far either side
function p9burst(x,y,half,u,rot){return p9sheet('pmburst',4,2+Math.min(13,Math.floor(u*14)),x,y,half,rot,u>.6?(1-u)/.4:1)}
// ----- Prometheus: its dagger is the game's. The fire comes straight from its body (Build 139; it had a torch): the
// next ball of it gathers on the side of the body that faces the rival, then flies. A thrown fire is the engine's real fire: a white-hot heart, a
// boiling body, tongues that stand up off it. Where one meets a wall it flares; what it burns stays scorched for a
// while (the engine's soot). -----
LOOKS.prometheus={
  under(){p9art()},
  over(f){
    const S=f.s;
    if(f.gone)return;
    // the next ball of fire gathering on its body, on the side the rival is
    const p=S.t<.7?p9ease(1-Math.max(0,S.t)/.7):0,a=f.aim,d=f.r-1;
    if(!(p>.02))return;
    if(p9sheets())p9orb(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,8.2*p,f.i*.37+.11);
    else p9fire(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d-1,8.2*p,f.i*3.7+1,1.1);
  },
  top(f,m){
    const t=m.t,al=g.globalAlpha;
    if(p9sheets()){
      for(const q of f.s.f)p9orb(q.x,q.y,P9_FIRE_R[q.g]*1.9*Math.min(1,q.t/.1+.5),((q.id*17+q.g*3.1)%1+1)%1);
      for(const L of f.s.fl){                               // where a fire has just met a wall: the burst, played once
        const u=(t-L.t)/.42;if(!(u>=0&&u<1))continue;
        const r=P9_FIRE_R[L.g];
        p9warm(L.x,L.y,r*5*(1-u));
        p9burst(L.x+L.nx*r*.4,L.y+L.ny*r*.4,r*(2.4+1.6*u),u,(L.id*13+L.g)%P9_TAU);
      }
      const B=P9_PB&&P9_PB.get(f),tn=p9now();
      if(B)for(let i=B.length-1;i>=0;i--){                  // a fire bursting on the rival
        const b=B[i],u=(tn-b.t)/.4;
        if(!(u>=0&&u<1)){B.splice(i,1);continue}
        p9warm(b.x,b.y,b.r*3.4*(1-u));
        p9burst(b.x,b.y,b.r*(1.5+.9*u),u,b.rot);
      }
      g.globalAlpha=al;
      return;
    }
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
  // the burst of a fire on the rival (the rules ask the engine for its explosion): drawn here with the picture, over the
  // engine's scorch and embers. Left to the engine while the pictures have not arrived.
  fx(e,m,F){
    if(e.n!=='explode'||!P9_PB||!p9sheets())return false;
    const f=m.f[e.i],r=e.r||12;let B=P9_PB.get(f);if(!B){B=[];P9_PB.set(f,B)}
    if(B.length<12)B.push({x:e.x,y:e.y,r,t:m.t+(m.afterT||0),rot:Math.random()*P9_TAU});
    if(F&&F.on){F.on({k:'fx',n:'scorch',x:e.x,y:e.y,r:r*.8,life:5,i:e.i},m);F.on({k:'fx',n:'embers',x:e.x,y:e.y,num:5+r*.3,col:'#ff8a3a',i:e.i},m)}
    return true;
  },
  amb(f,e,m,dt){                                           // burning bits shed by the fires in flight (the engine's embers)
    const F=f.s&&f.s.f;if(!F||!F.length||typeof FX==='undefined'||!FX.due||!FX.embers)return;
    for(let n=FX.due(f.i,'p9fire',5+3*F.length,dt);n>0;n--){const q=F[(Math.random()*F.length)|0];FX.embers(q.x+(Math.random()-.5)*6,q.y-2,1,Math.random()<.5?'#ffd54a':'#f0762a',{life:.45,lo:4,hi:20})}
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

// ----- Lich: its dead. Each is a little ball of the fighters' painted stone, told from the others by its colour and
// by what it carries: the skeleton is bone-white with a skull on it and a rusty blade; the thrower is a dusky violet
// with a skull on it and a bone in its grip; the ghost is pale blue, half there, with a ragged hem, and floats above
// its shadow. One climbs out of a crack that opens in the floor and shuts behind it. Struck, a skeleton flies apart
// into bones that lie a moment and fade, and a ghost is drawn up thin and is gone. -----
const P9_SV_COL=['#ddd5bd','#77629c','#cfe6ff'],P9_SV_EMB=['skull','skull','ghost'];
// the shadow a ball throws on the floor and the dark where it meets it, as the game draws them, at strength a
function p9shade(x,y,r,a){
  if(!(a>0))return;
  const al=g.globalAlpha;
  g.save();g.globalAlpha=al*a;
  g.translate(x+.64*r*.42,y+.768*r*.42);g.rotate(.8761);g.scale(1.18,1);
  let gr=g.createRadialGradient(-r*.12,0,r*.45,0,0,r*1.02);
  gr.addColorStop(0,'rgba(0,0,0,.7)');gr.addColorStop(.7,'rgba(0,0,0,.64)');gr.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle=gr;g.beginPath();g.arc(0,0,r*1.02,0,P9_TAU);g.fill();
  g.restore();g.save();g.globalAlpha=al*a;
  gr=g.createRadialGradient(x,y,r*.94,x,y,r*1.1);gr.addColorStop(0,'rgba(0,0,0,.55)');gr.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle=gr;g.beginPath();g.arc(x,y,r*1.1,0,P9_TAU);g.fill();
  g.restore();g.globalAlpha=al;
}
// one of the dead as a ball (no shadow: p9shade draws that); a plain flat ball where there are no pictures
function p9svBall(k,x,y,r,a){
  const al=g.globalAlpha;
  if(p9art()&&typeof PX==='number'){
    try{const pic=ART.ball(P9_SV_EMB[k],P9_SV_COL[k],ART.size(r*2*PX));if(pic){ART.drawBall(g,pic,x,y,r,al*a,false,false);resetInk(al);return}}catch(err){}
  }
  g.globalAlpha=al*a;g.fillStyle=P9_SV_COL[k];g.strokeStyle='#090b0d';g.lineWidth=.7;g.beginPath();g.arc(x,y,r,0,P9_TAU);g.fill();g.stroke();g.globalAlpha=al;
}
// a bone: a shaft with a knuckle of two knobs at each end, lit from the top left, with a small hard shadow (sh: how
// far off the floor it is; 0 = lying on it)
function p9bone(x,y,an,L,sh){
  const c=Math.cos(an),s=Math.sin(an),h=L/2,kn=L*.16,w=L*.2,al=g.globalAlpha;
  const shape=(ox,oy,grow)=>{
    g.lineCap='butt';g.lineWidth=w+grow*2;g.beginPath();g.moveTo(x+ox-c*h,y+oy-s*h);g.lineTo(x+ox+c*h,y+oy+s*h);g.stroke();
    g.beginPath();
    for(let e=-1;e<2;e+=2)for(let d=-1;d<2;d+=2){const kx=x+ox+c*h*e-s*kn*.62*d,ky=y+oy+s*h*e+c*kn*.62*d;g.moveTo(kx+kn+grow,ky);g.arc(kx,ky,kn+grow,0,P9_TAU)}
    g.fill();
  };
  g.globalAlpha=al*.42;g.fillStyle=g.strokeStyle='#000000';shape(1.1+sh*.64,1.3+sh*.77,0);
  g.globalAlpha=al;g.fillStyle=g.strokeStyle='#4f4833';shape(0,0,.55);
  g.fillStyle=g.strokeStyle='#efe8d2';shape(0,0,0);
  g.strokeStyle='#ffffff';g.lineWidth=w*.3;g.beginPath();g.moveTo(x-c*h*.7-w*.18,y-s*h*.7-w*.22);g.lineTo(x+c*h*.7-w*.18,y+s*h*.7-w*.22);g.stroke();
  g.globalAlpha=al;
}
// the crack one climbs out of: a dark split in the floor with a jagged edge, open (0 to 1), and a few lumps of broken
// stone thrown up round it
function p9crack(x,y,r,open,seed,lumps){
  const al=g.globalAlpha;
  if(open>.02){
    const w=r*1.5*open,h=r*.62*open;
    g.fillStyle='#07080a';g.beginPath();
    for(let k=0;k<10;k++){const a=k/10*P9_TAU,q=.72+.5*p9hash(k,seed),px=x+Math.cos(a)*w*q,py=y+Math.sin(a)*h*q;if(k)g.lineTo(px,py);else g.moveTo(px,py)}
    g.closePath();g.fill();
    g.strokeStyle='#07080a';g.lineWidth=.9;g.lineCap='round';g.beginPath();      // the splits that run out from its ends
    g.moveTo(x-w*.9,y);g.lineTo(x-w*1.35,y-h*.5);g.lineTo(x-w*1.7,y-h*.2);
    g.moveTo(x+w*.9,y);g.lineTo(x+w*1.3,y+h*.55);g.lineTo(x+w*1.75,y+h*.3);
    g.stroke();
  }
  if(lumps>.02)for(let k=0;k<7;k++){
    const a=p9hash(k,seed+3)*P9_TAU,d=r*(1.15+.75*p9hash(k,seed+4)),lx=x+Math.cos(a)*d*1.25,ly=y+Math.sin(a)*d*.6,z=(1.1+1.5*p9hash(k,seed+5))*Math.min(1,lumps*1.6),rt=p9hash(k,seed+6)*3;
    g.globalAlpha=al*Math.min(1,lumps*2)*.45;g.fillStyle='#000000';g.beginPath();g.moveTo(lx+z+.8,ly+1);g.lineTo(lx+.8,ly+z*.8+1);g.lineTo(lx-z+.8,ly+1);g.closePath();g.fill();
    g.globalAlpha=al*Math.min(1,lumps*2);
    g.fillStyle='#3c4046';g.beginPath();g.moveTo(lx+Math.cos(rt)*z,ly+Math.sin(rt)*z*.8);g.lineTo(lx+Math.cos(rt+2)*z,ly+Math.sin(rt+2)*z*.8);g.lineTo(lx+Math.cos(rt+4.1)*z,ly+Math.sin(rt+4.1)*z*.8);g.closePath();g.fill();
    g.fillStyle='#6b6f74';g.beginPath();g.moveTo(lx+Math.cos(rt)*z,ly+Math.sin(rt)*z*.8);g.lineTo(lx+Math.cos(rt+4.1)*z,ly+Math.sin(rt+4.1)*z*.8);g.lineTo(lx,ly-z*.15);g.closePath();g.fill();
  }
  g.globalAlpha=al;
}
// how one of the dead stands at this moment: where its ball is, how much of it is out of the floor, how solid it looks
function p9svPose(q,t){
  const u=q.rise>0?1-q.rise/P9_RISE:1,up=p9ease(u/.85);
  return {u,y:q.y+(1-up)*q.r*2.1,open:Math.min(1,u*5)*(1-p9ease((u-.72)/.28)),sh:p9ease((u-.55)/.45),lumps:Math.min(1,u*4)*Math.min(1,Math.max(0,(2.6-(t-q.born))/.7))};
}
function p9svDraw(q,t,now){
  const al=g.globalAlpha,k=q.k,r=q.r,P=p9svPose(q,t),x=q.x;
  if(k===2){                                              // the ghost: half there, floating, its hem trailing under it
    const bob=Math.sin(now*3+q.id*1.7)*1.3,y=P.y-5+bob,a=(q.on?.86:.72)*Math.min(1,P.u*1.6)*Math.min(1,Math.max(0,q.life/.5));
    g.globalAlpha=al*.3*P.sh*Math.min(1,q.life/.5);g.fillStyle='#000000';g.beginPath();g.ellipse(x+3.5,q.y+r*.9,r*.8,r*.34,0,0,P9_TAU);g.fill();
    g.save();
    if(P.u<1){g.beginPath();g.rect(x-r*3,q.y-r*5,r*6,r*5+r*.7);g.clip()}
    g.globalAlpha=al*a*.8;g.fillStyle='#b9d4ee';g.beginPath();g.moveTo(x-r*.93,y);
    for(let j=0;j<=6;j++){const hx=x-r*.93+r*1.86*j/6,hy=y+r*(j%2?.92:1.55)+Math.sin(now*5+j*1.3+q.id)*1.1*(j%2?0:1);g.lineTo(hx,hy)}
    g.lineTo(x+r*.93,y);g.closePath();g.fill();
    g.globalAlpha=al;p9svBall(2,x,y,r,a);
    g.restore();g.globalAlpha=al;
    return;
  }
  p9crack(x,q.y+r*.55,r,P.open,q.id*5.3+1,P.lumps);
  p9shade(x,q.y,r,P.sh);
  g.save();
  if(P.u<1){g.beginPath();g.rect(x-r*4,q.y-r*5,r*8,r*5+r*(.62+.5*p9ease((P.u-.72)/.28)));g.clip()}       // what is still below the floor is not seen
  const B={x,y:P.y,r};
  if(k===1){                                              // the thrower's bone: held out at its side, drawn back to throw, gone for a moment once thrown
    const since=t-q.thrown,have=since<0||since>.55?1:since>.3?(since-.3)/.25:0;
    if(have>0){
      let back=0;
      if(q.st===2){const w=1-Math.max(0,q.pre)/P9_WIND;back=w<.72?1.7*p9ease(w/.72):1.7-2.3*((w-.72)/.28)*((w-.72)/.28)}
      const an=q.aim+.5+back,d=r+3.2*have;
      p9bone(x+Math.cos(an)*d,P.y+Math.sin(an)*d,an,9.5*have,3);
    }
  }
  p9svBall(k,x,P.y,r,1);
  if(k===0){                                              // the skeleton's blade: the game's plain sword, short and rusted
    const T=p9pic('sword1'),an=q.ang;
    if(T){ART.drawAt(g,T,x+Math.cos(an)*r*.9,P.y+Math.sin(an)*r*.9,an,P9_BLADE+r*.1,al,{cut:B,ball:B,lift:r*.5,tint:'#c98a52',wide:1.25});resetInk(al)}
    else{g.strokeStyle='#8a5a34';g.lineWidth=1.6;g.lineCap='round';g.beginPath();g.moveTo(x+Math.cos(an)*r,P.y+Math.sin(an)*r);g.lineTo(x+Math.cos(an)*(r+P9_BLADE),P.y+Math.sin(an)*(r+P9_BLADE));g.stroke()}
  }
  g.restore();g.globalAlpha=al;
}
// what is left where one ended
function p9svEnd(d,t){
  const al=g.globalAlpha,age=t-d.t,r=P9_SV_R[d.k];
  if(!(age>=0))return;
  if(d.k===2){                                            // a ghost thins, is drawn upward and is gone
    const u=age/.55;if(u>=1)return;
    g.save();g.translate(d.x,d.y-5-16*u*u);g.scale(1-.6*u,1+1.5*u);
    p9svBall(2,0,0,r,.62*(1-u)*(1-u));
    g.restore();g.globalAlpha=al;
    return;
  }
  const u=Math.min(1,age/.42),fade=Math.min(1,Math.max(0,(1.25-age)/.4)),fly=1-(1-u)*(1-u),base=Math.atan2(d.dy,d.dx);
  g.globalAlpha=al*fade;
  for(let j=0;j<5;j++){                                   // its bones: thrown the way the blow went (or dropped where it stood), tumbling, then lying still
    const h=p9hash(j,d.id+2),h2=p9hash(j,d.id+9),a=d.hit?base+(h-.5)*2.1:h*P9_TAU,far=(d.hit?16+26*h2:5+9*h2)*fly;
    p9bone(d.x+Math.cos(a)*far,d.y+Math.sin(a)*far*.85,h2*6+(1-u)*(d.hit?9:3)*(j%2?1:-1),5.5+3*h,3*(1-u));
  }
  if(d.k===0){                                            // and its blade, dropped
    const T=p9pic('sword1'),a=base+1.1,far=(d.hit?12:4)*fly;
    if(T){ART.drawAt(g,T,d.x+Math.cos(a)*far,d.y+Math.sin(a)*far,d.ang+(1-u)*4,P9_BLADE+1,al*fade,{lift:2*(1-u)+.8,tint:'#c98a52',wide:1.25,mid:true});resetInk(al*fade)}
  }
  g.globalAlpha=al;
}
LOOKS.lich={
  under(f,m){                                             // the skeletons, the bones in the air, and what is left of the fallen
    p9art();
    const S=f.s,t=m.t,now=p9now(),al=g.globalAlpha;
    for(const d of S.dead)if(d.k!==2)p9svEnd(d,t);
    for(const q of S.sv)if(q.k!==2)p9svDraw(q,t,now);
    g.globalAlpha=al;
  },
  over(f,m){                                              // the moment it raises one: a hard glint at its brow
    const S=f.s,age=m.t-S.cast;
    if(f.gone||!(age>=0&&age<.4))return;
    const u=age/.4;
    g.fillStyle='#bff5d8';p9star(f.x,f.y-f.r*.78,(2.5+6.5*Math.sin(u*Math.PI))*1.15);
    g.fillStyle='#ffffff';p9star(f.x,f.y-f.r*.78,2+4.5*Math.sin(u*Math.PI));
  },
  top(f,m){                                               // the ghosts, over everything (they pass through it all), and the thrown bones
    const S=f.s,t=m.t,now=p9now(),al=g.globalAlpha;
    for(const b of S.bn)p9bone(b.x,b.y,b.t*17*(b.id%2?1:-1)+b.id,9.5,5);
    for(const b of S.bo){                                 // its bolt: a ball of cold fire, pale at its heart, and nothing behind it
      const sd=b.id*31;
      if(!p9flame(b.x,b.y,9.4+.7*Math.sin(now*11+sd),.3+.12*((now*2.3+sd)%1),Math.floor(now*9+sd)*2.1,'#17a866')){g.fillStyle='#3fd08a';g.beginPath();g.moveTo(b.x,b.y-4.5);g.lineTo(b.x+3.4,b.y);g.lineTo(b.x,b.y+4.5);g.lineTo(b.x-3.4,b.y);g.closePath();g.fill()}
      p9flame(b.x,b.y,5.4,.14+.1*((now*3.1+sd)%1),Math.floor(now*11+sd)*1.7,'#dcfff0');
    }
    for(const d of S.dead)if(d.k===2)p9svEnd(d,t);
    for(const q of S.sv)if(q.k===2)p9svDraw(q,t,now);
    g.globalAlpha=al;
  }};

// ----- Phoenix: warm wings, which catch fire and spread for its swoop; the fire the swoop leaves on the floor; the
// heap of ashes it leaves. The heap is a mound of flakes: charcoal at its spread foot,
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
// Its wings alight, for the swoop: a row of real fire standing along each, from the shoulder to the tip (which is as
// far as the rules say a wing reaches, P9_WING beyond its body), tallest at the shoulder, each fire its own size. The
// flames stand up the screen, as every fire here does; nothing streams behind it. wo: how far alight (0 to 1). rot:
// how the wings are turned (0 = as it carries them at rest).
function p9fireWings(x,y,r,wo,rot,seed){
  if(!p9flame(-9999,-9999,1,.5))return;
  const N=6,reach=r+P9_WING-3,d0=r*.95,P=[];
  for(let s=-1;s<2;s+=2)for(let k=0;k<N;k++){
    const d=d0+(reach-d0)*k/(N-1)*(.3+.7*wo),a=rot+(s>0?-.14:Math.PI+.14),h=p9hash(k+3,s+2);
    P.push([x+Math.cos(a)*d,y+Math.sin(a)*d,(8.2-.6*k)*(.8+.4*h)*(.15+.85*wo),seed+k*2.7+s*1.3]);
  }
  P.sort((A,B)=>A[1]-B[1]);                                // the ones further up the screen first, so a nearer fire stands in front
  for(const q of P)p9blaze(q[0],q[1]+q[2]*.9,q[2],q[3],0);
}
LOOKS.phoenix={
  under(f,m){
    p9art();
    const S=f.s,F=S.fire,tt=m.t;
    for(let k=0;k<F.length;k++){                           // the fire its swoop left on the floor: it catches, stands, and sinks as it burns out
      const p=F[k],age=tt-p.t,u=age/P9_BURN;if(!(u>=0&&u<1))continue;
      const sd=p.s||p.t,h=p9hash(Math.floor(sd*60),7),sz=(5.2+4*h)*Math.min(1,age/.14+.3)*(1-.75*u*u*u);      // p.s: when it was lit, kept by rest (below) once it has to move p.t to burn the fire out
      p9blaze(p.x,p.y+3,sz,sd*41,u<.55?0:(u-.55)/.45);
    }
    if(!(S.ash>0))return;
    const p=Math.max(0,Math.min(1,1-S.ash/S.ashMax)),x=f.x,y=f.y+2,sd=(S.at*37)%50,al=g.globalAlpha;
    p9heap(x,y,sd,p,(m.t-S.at)/.38,S.r||22);
    // the fire coming back: a thin lick out of the crown, then a standing flame
    if(p>.12){const q=(p-.12)/.88;p9fire(x-1.6,y-3-1.5*q,1.2+5*q*q,sd,1.6-.3*q)}
    g.globalAlpha=al;
  },
  back(f){
    if(f.gone)return;
    const S=f.s,t=p9now(),wo=S.wo||0,rot=S.wr||0;
    p9wings(f.x,f.y,f.r,.25+.75*wo,p9beat(t,1.6)*.3*(1-wo),'#ffa24a',rot);
    if(wo>.03)p9fireWings(f.x,f.y,f.r,wo,rot,f.i*5.1);
  },
  top(f,m){                                               // what its wing has touched burns for a moment: fire on the rival
    const S=f.s,e=p9foe(f,m),age=m.t-S.lit;
    if(!e||e.gone||!(e.hp>0)||!(age>=0&&age<1))return;
    const u=age/1,al=g.globalAlpha;
    for(let k=0;k<4;k++){
      const h=p9hash(k,S.lit*13),a=-2.6+k*.72+h*.3,d=e.r*(.55+.3*h);
      p9fire(e.x+Math.cos(a)*d,e.y+Math.sin(a)*d*.8+e.r*.15,e.r*(.3+.14*h)*(1-u*u),S.lit*7+k*3.1,1.3);
    }
    g.globalAlpha=al;
  },
  over(f,m){                                              // risen: fire still standing on it for a moment
    const S=f.s,age=m.t-S.re;
    if(f.gone||!(age>=0&&age<.9))return;
    const u=age/.9,al=g.globalAlpha,sd=(S.reS||S.re)*7;      // S.reS: when it rose, kept by rest (below) once it has to move S.re to let this fire burn out
    for(let k=0;k<8;k++){                                 // each its own size and place, each burning out at its own pace as it climbs
      const h=p9hash(k,sd),h2=p9hash(k,sd+3),a=h*P9_TAU,d=f.r*(.25+.7*h2),ph=.34+(.5+.3*h)*u;
      if(ph>.96)continue;
      p9flame(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d-f.r*(.3+.9*h2)*u,f.r*(.4+.5*h)*(1-.25*u),ph,k*1.9+Math.floor(m.t*8+k)*2.1);
    }
    g.globalAlpha=al;
  },
  amb(f,e,m,dt){                                           // sparks rising off the fire on the floor, and off the heap as it wakes
    const S=f.s;if(!S||typeof FX==='undefined'||!FX.due||!FX.embers)return;
    const F=S.fire;
    if(F&&F.length)for(let n=FX.due(f.i,'p9floor',1+.5*F.length,dt);n>0;n--){const q=F[(Math.random()*F.length)|0];FX.embers(q.x+(Math.random()-.5)*6,q.y-3,1,Math.random()<.5?'#ffd54a':'#f0762a',{life:.5,lo:5,hi:24})}
    if(!(S.ash>0))return;
    const p=1-S.ash/S.ashMax;
    for(let n=FX.due(f.i,'p9ash',2+12*p*p,dt);n>0;n--)FX.embers(f.x+(Math.random()-.5)*16,f.y+(Math.random()-.5)*8,1,Math.random()<.5?'#ffd54a':'#f0762a',{life:.6,lo:6,hi:26})}
  };

// ---------- standing down (Build 117) ----------
// rest(f,m,won,t,first): the page calls it every step once a fight is decided (coast in brawl-app.js), for both fighters.
// The rules have stopped by then and so has the match's clock (m.t), which is what most of the drawing above is timed
// by: a shaft of light, a flare, blood on the floor would all stay exactly as they were at the knockout. Each of these
// puts away what its class keeps. What is timed by m.t is aged by moving its own time stamp back a step at a time, so it
// plays out and goes as it would have; what was aimed at the rival goes; what is in flight flies on to the wall; a
// flight in progress is brought down; the winner's allies carry on; and the winner is left as itself. They only touch
// the class's own state (f.s) and, to land a fighter that was out of reach, what the rules themselves give back
// (p9alight, p9whole). Never health, never a result. They can be called any number of times.
// (The Reaper keeps nothing: its count over the rival is not drawn once the fight is over.)
LOOKS.paladin.rest=function(f,m){                           // the light that has fallen fades; a smite on its way is called off; the laying on of hands runs out
  const S=f.s;
  S.fall=0;S.n=0;
  if(m.t-S.at<1)S.at-=DT;
  if(m.t-S.mend<2)S.mend-=DT;
  if(S.lay>0)S.lay-=DT;
};
LOOKS.priest.rest=function(f,m,won){                        // the light gathering on the staff lets go; rays in the air fly on to the wall and are spent there
  const S=f.s,Q=S.rays;
  if(S.t<.5)S.t=Math.min(.5,S.t+DT*2.5);
  if(m.t-S.mend<1)S.mend-=DT;
  if(!won){Q.length=0;return}
  for(let i=Q.length-1;i>=0;i--){
    const q=Q[i];
    q.x+=q.vx*DT;q.y+=q.vy*DT;
    if(q.x>=0&&q.x<=AW&&q.y>=0&&q.y<=AW)continue;
    Q.splice(i,1);
    m.events.push({k:'fx',n:'sparks',x:p9clamp(q.x,0,AW),y:p9clamp(q.y,0,AW),num:6,col:'#ffe9a8',dir:datan2(-q.vy,-q.vx),spread:2.4,lo:40,hi:140,i:f.i});
  }
};
// The Angel comes down. In the air it is brought onto the last part of its flight at the height it has now (p9lift is
// the lower of how far it has risen and how far it has still to fall, so the clock is set to the moment of the fall
// that is this high, with the rise counted as done), lands as the rules land it, and folds its wings. Wings that were
// opening for a flight fold again from where they were.
LOOKS.angel.rest=function(f,m,won,t){
  const S=f.s;
  // its wings fold by the drawing's clock (NOW). Today that is the match's clock, which has stopped, so the fold is driven
  // here by moving S.land back; should the drawing's clock ever run on after the end, it is used as it is instead
  const now=p9now(),own=!(now>m.t&&now<=m.t+(t||0)+.1),T=own?m.t:now;
  if(!(f.hp>0)){if(S.fly>0||S.arms){S.fly=0;p9alight(f)}S.pre=0;return}
  S.wait=0;S.over=0;                                       // (its pace is always its own since Build 117: there is nothing to give back)
  if(S.pre>0){S.land=T-.5*Math.min(1,S.pre/.32);S.pre=0}
  if(S.fly>0){
    if(!S.down){
      S.down=1;
      const h=p9lift(S),fly=Math.max(DT,.3*(1-Math.sqrt(Math.max(0,1-h))));
      if(fly<S.fly){S.fly=fly;S.dur=fly+.5}
    }
    S.fly-=DT;
    const R=S.arms?S.r:f.r;                                // it must come down inside the walls
    if(f.x<R){f.x=R;f.vx=Math.abs(f.vx)}else if(f.x>AW-R){f.x=AW-R;f.vx=-Math.abs(f.vx)}
    if(f.y<R){f.y=R;f.vy=Math.abs(f.vy)}else if(f.y>AW-R){f.y=AW-R;f.vy=-Math.abs(f.vy)}
    if(S.fly>0)return;
    S.fly=0;S.down=0;S.dove=0;p9alight(f);S.land=T;
    m.events.push({k:'fx',n:'leaves',x:f.x,y:f.y,num:9,col:'#ffffff',jit:f.r*1.4,lo:30,hi:120,i:f.i});
    return;
  }
  if(own&&T-S.land<.6)S.land-=DT;
};
LOOKS.demon.rest=function(f,m){                             // the hold of the deal and the wound on the rival go at once; the dark lifts; the blood on the floor dries away
  const S=f.s,P=S.drops;
  S.hold=0;S.bl=0;S.bn=0;
  if(m.t-S.at<1.3)S.at-=DT*2.5;
  for(let i=P.length-1;i>=0;i--){const d=P[i];d.t=Math.min(d.t,m.t-3.5)-DT*2.5;if(m.t-d.t>5)P.splice(i,1)}
};
LOOKS.zeus.rest=function(f,m,won){                          // the charge runs off its rim; a bolt in the air flies on to the wall
  const S=f.s,B=S.b;
  if(S.c>0)S.c=Math.max(0,S.c-DT*14);
  if(!won){B.length=0;return}
  for(let i=B.length-1;i>=0;i--){
    const q=B[i];
    q.x+=q.vx*DT;q.y+=q.vy*DT;
    if(q.x>=0&&q.x<=AW&&q.y>=0&&q.y<=AW)continue;
    B.splice(i,1);
    m.events.push({k:'fx',n:'sparks',x:p9clamp(q.x,0,AW),y:p9clamp(q.y,0,AW),num:4+q.c,col:'#fff3a0',dir:q.an+3.1416,spread:2,lo:50,hi:160,i:f.i});
  }
};
LOOKS.prometheus.rest=function(f,m,won){                    // the fire gathering on its body settles; fires in the air fly on and die on the wall, without splitting
  const S=f.s,F=S.f,L=S.fl;
  if(S.t<.7)S.t=Math.min(.7,S.t+DT*2);
  for(let i=L.length-1;i>=0;i--){L[i].t-=DT;if(m.t-L[i].t>.6)L.splice(i,1)}
  if(!won){F.length=0;return}
  for(let i=F.length-1;i>=0;i--){
    const q=F[i],r=P9_FIRE_R[q.g]||4;
    q.x+=q.vx*DT;q.y+=q.vy*DT;q.t+=DT;
    let nx=0,ny=0;
    if(q.x<r){nx=1;q.x=r}else if(q.x>AW-r){nx=-1;q.x=AW-r}
    if(q.y<r){ny=1;q.y=r}else if(q.y>AW-r){ny=-1;q.y=AW-r}
    if(!nx&&!ny)continue;
    F.splice(i,1);
    if(L.length<14)L.push({x:q.x,y:q.y,nx,ny,g:q.g,t:m.t,id:q.id});
    m.events.push({k:'fx',n:'embers',x:q.x,y:q.y,num:4+r*.6,col:'#ff8a3a',i:f.i});
  }
};
// The Lich's dead are its allies and stay: but they are kept here, not with the game's minions, so nothing would move
// them. They stroll on (as p9will has them stroll when there is no rival to see, with the page's own dice, not the
// match's), one that was climbing out finishes climbing, a thrower lowers the bone it had drawn back, and one that was
// about to fall apart does. Bones and bolts in the air fly on to the wall. The loser's all go at once.
LOOKS.lich.rest=function(f,m,won){
  const S=f.s,V=S.sv,B=S.bn,O=S.bo,G=S.dead,T=m.t;
  if(T-S.cast<.5)S.cast-=DT;
  for(let i=G.length-1;i>=0;i--){G[i].t-=DT;if(T-G[i].t>1.3)G.splice(i,1)}
  if(!won){
    for(const q of V)if(q.k!==2)m.events.push({k:'fx',n:'shards',x:q.x,y:q.y,num:4,col:P9_BONES,spread:6.2,lo:15,hi:60,size:1.8,life:.5,i:f.i});
    V.length=0;B.length=0;O.length=0;return;
  }
  for(let i=B.length-1;i>=0;i--){
    const b=B[i];
    b.x+=b.vx*DT;b.y+=b.vy*DT;b.t+=DT;
    if(b.x>=3&&b.x<=AW-3&&b.y>=3&&b.y<=AW-3)continue;
    B.splice(i,1);
    m.events.push({k:'fx',n:'shards',x:b.x,y:b.y,num:3,col:P9_BONES,dir:datan2(-b.vy,-b.vx),spread:2.6,lo:30,hi:110,size:1.6,life:.4,i:f.i});
  }
  for(let i=O.length-1;i>=0;i--){
    const b=O[i];
    b.x+=b.vx*DT;b.y+=b.vy*DT;
    if(b.x>=0&&b.x<=AW&&b.y>=0&&b.y<=AW)continue;
    O.splice(i,1);
    m.events.push({k:'fx',n:'sparks',x:p9clamp(b.x,0,AW),y:p9clamp(b.y,0,AW),num:4,col:'#9ff0c4',dir:datan2(-b.vy,-b.vx),spread:2.4,lo:40,hi:150,i:f.i});
  }
  for(let i=V.length-1;i>=0;i--){
    const q=V[i];
    if(T-q.born<3)q.born-=DT;
    if(T-q.thrown<1)q.thrown-=DT;
    if(q.rise>0){q.rise-=DT;continue}
    if(q.life<1){
      q.life-=DT;
      if(q.life<=0){
        V.splice(i,1);
        if(G.length>=8)G.shift();
        G.push({k:q.k,x:q.x,y:q.y,t:T,hit:0,dx:1,dy:0,id:q.id,ang:q.ang});
        if(q.k!==2)m.events.push({k:'fx',n:'shards',x:q.x,y:q.y,num:4,col:P9_BONES,spread:6.2,lo:15,hi:60,size:1.8,life:.5,i:f.i});
        continue;
      }
    }
    q.on=0;
    let wx=0,wy=0;
    if(q.st===2){q.pre+=DT*2;if(q.pre>=P9_WIND){q.pre=0;q.st=0}}
    else{
      q.st=0;q.tt-=DT;
      if(q.tt<=0){q.tt=.7+Math.random()*.9;q.ha+=(Math.random()-.5)*2.6}
      wx=dcos(q.ha)*P9_STROLL;wy=dsin(q.ha)*P9_STROLL;
    }
    q.vx+=(wx-q.vx)*.12;q.vy+=(wy-q.vy)*.12;
    q.x+=q.vx*DT;q.y+=q.vy*DT;
    if(q.x<q.r){q.x=q.r;if(q.vx<0)q.vx=-q.vx;q.ha=D_PI-q.ha}else if(q.x>AW-q.r){q.x=AW-q.r;if(q.vx>0)q.vx=-q.vx;q.ha=D_PI-q.ha}
    if(q.y<q.r){q.y=q.r;if(q.vy<0)q.vy=-q.vy;q.ha=-q.ha}else if(q.y>AW-q.r){q.y=AW-q.r;if(q.vy>0)q.vy=-q.vy;q.ha=-q.ha}
    if(q.k===2)continue;
    if(f.hp>0&&!f.gone){                                   // a skeleton does not walk into the Lich
      const bx=q.x-f.x,by=q.y-f.y,bd=dhyp(bx,by)||.01;
      if(bd<f.r+q.r){
        q.x=p9clamp(f.x+bx/bd*(f.r+q.r),q.r,AW-q.r);q.y=p9clamp(f.y+by/bd*(f.r+q.r),q.r,AW-q.r);
        const vn=q.vx*bx/bd+q.vy*by/bd;if(vn<0){q.vx-=vn*bx/bd;q.vy-=vn*by/bd}
      }
    }
    if(q.k===0)q.ang+=P9_BSPIN*q.dir*DT;
  }
  for(let i=0;i<V.length;i++)for(let j=i+1;j<V.length;j++){   // and two of them do not stand in one place
    const a=V[i],b=V[j];if(a.k===2||b.k===2||a.rise>0||b.rise>0)continue;
    const dx=b.x-a.x,dy=b.y-a.y,d=dhyp(dx,dy)||.01,ov=a.r+b.r-d;if(ov<=0)continue;
    a.x=p9clamp(a.x-dx/d*ov/2,a.r,AW-a.r);a.y=p9clamp(a.y-dy/d*ov/2,a.r,AW-a.r);b.x=p9clamp(b.x+dx/d*ov/2,b.r,AW-b.r);b.y=p9clamp(b.y+dy/d*ov/2,b.r,AW-b.r);
  }
};
// The Phoenix: the fire on the rival goes at once; the fire on the floor burns out (its last half second, a little
// fast); the fire it rose in burns out as it would have. A rush, or the spreading of its wings before one, is let go: it flies on
// the way it was going, its wings fold and go out, and its pace comes back to its own. A winner that is a heap of ashes
// at the end rises at once (with what health it has: nothing here gives health).
LOOKS.phoenix.rest=function(f,m,won){
  const S=f.s,F=S.fire,T=m.t;
  S.lit=-9;
  if(!won||!(f.hp>0)){F.length=0;return}
  for(let i=F.length-1;i>=0;i--){
    const p=F[i];
    if(!p.s)p.s=p.t;
    p.t=Math.min(p.t,T-P9_BURN*.55)-DT*1.5;
    if(T-p.t>=P9_BURN)F.splice(i,1);
  }
  if(S.ash>0){
    S.ash=0;p9whole(f);S.re=T;S.reS=T;S.sp=1;S.wo=0;S.wr=0;
    m.events.push({k:'fx',n:'explode',x:f.x,y:f.y,r:40,i:f.i});
  }
  if(T-S.re<1){if(!S.reS)S.reS=S.re;S.re-=DT}
  S.pre=0;S.wait=0;
  if(S.sw>0)S.sw=0;
  if(S.sp<.05)S.sp=.05;
  if(S.sp!==1){S.sp+=(1-S.sp)*.09;if(S.sp>.99&&S.sp<1.01)S.sp=1}
  if(S.wo>0){S.wo-=S.wo*.1;if(S.wo<.005)S.wo=0}
  if(S.wr)S.wr=p9turn(S.wr,0,5*DT);
};
