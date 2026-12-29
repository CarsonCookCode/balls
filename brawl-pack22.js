// Rework pack 22 (builder g2): ten fighters of brawl-pack2.js and brawl-pack3.js, reworked for the review page only.
// Loaded only by rework.html, after the game's own files. Marks are the owner's (idea / look / sound / mechanics).
//   archer   8/4/5/8  mechanics exactly as they were; a new look for the bow, the arrows and the arrows in the walls; every moment has a sound
//   jugger   6/4/5/4  stops, lowers its ram, charges in a straight line; what it hits is thrown hard; a wall cracks and leaves it dazed
//   drum     5/5/5/5  War Drummer: each beat sends an arc of force the way the drum faces; every fourth beat is a big one
//   volcano  4/3/3/3  Cyclops: heaves boulders high; a shadow grows where one will land; it lands, hurts, and stands as an obstacle
//   jester   8/5/5/1  no random caskets: jack-in-the-boxes left on the floor (three at most) whose boxing glove punches the rival away
//   pirate   8/2/5/2  no hook: a cutlass that never stops, and powder kegs rolled across the floor
//   wizard  10/8/2/6  the three spells come in a fixed order, leave from the staff, and each has its own sound
//   cat      3/4/3/3  Gargoyle: perches as a stone statue (blows barely hurt), springs with stone claws, must perch again
//   crab     7/9/5/4  the pincers open wide when the rival is in front and snap shut for one big blow
//   bull     5/4/4/4  Minotaur: paws the ground, charges; a miss leaves its horns stuck in the wall; blows redden it and shorten the wind-up
// Every top-level name here starts with rg2 / RG2.
if(typeof REWORK==='undefined')var REWORK={};

// ---------- simulation ----------
const RG2_TAU=6.283185307179586;
const rg2clamp=(v,r)=>Math.min(AW-r,Math.max(r,v));
const rg2fold=(v,r)=>{const w=AW-2*r;let u=(v-r)%(2*w);if(u<0)u+=2*w;return r+(u>w?2*w-u:u)};      // where a ball that set off for v ends up, off the walls
function rg2wrap(d){d=d%RG2_TAU;return d>D_PI?d-RG2_TAU:d<-D_PI?d+RG2_TAU:d}
const rg2lim=(d,k)=>d>k?k:d<-k?-k:d;
// A sound moment of a fighter's own mechanic: only the pages listen to these.
function rg2snd(m,f,n,x,y,v,r){const o={k:'snd',n,x,y,i:f.i};if(v!==undefined)o.v=v;if(r!==undefined)o.r=r;m.events.push(o)}
// Every fighter here has sfx.hit '' (the page plays nothing by itself for its hits) and gives each kind of hit its own
// sound: a mechanic's own damage goes through rg2hurt with the name of its sound ('-' = the moment has sounded already),
// and the class's dealt() calls rg2dealt, which plays that name, or the fighter's ordinary one for any other hit.
function rg2hurt(m,e,dmg,f,name){f.s.own=name||'-';m.hurt(e,dmg,f);f.s.own=''}
function rg2dealt(f,v,dmg,m,plain){const n=f.s.own||plain;if(n&&n!=='-')rg2snd(m,f,n,v.x,v.y,.5+Math.min(.5,dmg/45))}
// A fighter that stops and starts again does it with its real speed (k times its own), so a body at rest is at rest
// for everything else too (a rival bounces off it as off a standing ball). Kept as a difference, because other classes
// add to and take from a fighter's speed as well. Its extra speed in a charge is `fast`, as in every other pack.
function rg2pace(f,m,k){const S=f.s,own=f.speed-(S.dv||0);let d=own*(k-1);if(own+d<2)d=2-own;S.dv=d;f.speed=own+d;m.renorm(f)}
const rg2own=f=>f.speed-(f.s.dv||0);
// The way from f to where e will be when something that leaves f after `wait` seconds at speed V gets there (e is
// taken to keep its present course and to bounce off the walls).
function rg2lead(f,e,wait,V){
  let tx=e.x,ty=e.y;
  for(let k=0;k<2;k++){const t=wait+Math.max(0,dhyp(tx-f.x,ty-f.y)-f.r-e.r)/V;tx=rg2fold(e.x+e.vx*t,e.r);ty=rg2fold(e.y+e.vy*t,e.r)}
  return datan2(ty-f.y,tx-f.x);
}
// A ball g against something solid and round standing at q (radius rad): it is put back on the surface and bounces off.
function rg2post(m,g,q,rad){
  if(g.gone)return false;
  const dx=g.x-q.x,dy=g.y-q.y,d=dhyp(dx,dy)||.01,R=g.r+rad;
  if(d>=R)return false;
  const nx=dx/d,ny=dy/d,vn=(g.vx+g.kx)*nx+(g.vy+g.ky)*ny;
  g.x=rg2clamp(q.x+nx*R,g.r);g.y=rg2clamp(q.y+ny*R,g.r);
  if(vn<0)m.push(g,-1.85*vn*nx,-1.85*vn*ny);
  return true;
}

// ===== Archer: the rules are the game's, line for line. Added: a sound for the arrow in the wall and for the spike that is run into. =====
FIGHTERS.archer={...FIGHTERS.archer,sfx:{hit:'',shot:'rw_bow'}};
BEHAVE.archer={
  init(f){f.s.arrows=[];f.s.t=.7},
  tick(f,e,m,rage){
    const D=FIGHTERS.archer,A=f.s.arrows;
    f.s.t-=DT;
    if(f.s.t<=0&&!e.gone){
      f.s.t=Math.max(.2,D.cd/f.spdMul/(1+(.05+.035*f.sig)*m.t));   // faster every second, and its own upgrade steepens that
      const d=gap(e,f)||1,lead=d/360*.6,an=datan2(e.y+e.vy*lead-f.y,e.x+e.vx*lead-f.x)+(m.rnd()-.5)*.18;
      A.push({x:f.x+dcos(an)*f.r,y:f.y+dsin(an)*f.r,an,stuck:0,age:0,tx:0,ty:0});
      m.events.push({k:'shot',x:f.x,y:f.y,i:f.i});
    }
    let stuck=0;
    for(let i=A.length-1;i>=0;i--){
      const q=A[i];
      if(!q.stuck){
        q.x+=dcos(q.an)*360*DT;q.y+=dsin(q.an)*360*DT;
        if(!e.gone&&dhyp(q.x-e.x,q.y-e.y)<e.r+3){m.events.push({k:'fx',n:'shards',x:q.x,y:q.y,num:3,col:'#c9a877',dir:q.an+Math.PI,spread:1.6,size:2,i:f.i});rg2hurt(m,e,D.dmg*f.dmgMul*rage,f,'rw_arrow_hit');A.splice(i,1);continue}
        if(q.x<=0||q.x>=AW||q.y<=0||q.y>=AW){
          q.x=Math.min(AW,Math.max(0,q.x));q.y=Math.min(AW,Math.max(0,q.y));
          q.stuck=1;q.tx=q.x-dcos(q.an)*24;q.ty=q.y-dsin(q.an)*24;stuck++;
          m.events.push({k:'fx',n:'sparks',x:q.x,y:q.y,num:4,col:'#ffe2a0',dir:q.an+Math.PI,spread:1.8,lo:40,hi:130,life:.22,i:f.i});
          rg2snd(m,f,'rw_arrow_wall',q.x,q.y,.5);
        }
      }else{
        q.age+=DT;
        if(q.age>7+2*f.sig){A.splice(i,1);continue}
        if(!e.gone&&distPS(e.x,e.y,q.x,q.y,q.tx,q.ty)<e.r){
          rg2hurt(m,e,D.dmg*.6*f.dmgMul*rage,f,'rw_arrow_snap');m.events.push({k:'fx',n:'shards',x:q.tx,y:q.ty,num:5,col:'#c9a877',size:2.2,i:f.i});A.splice(i,1);continue;
        }
        stuck++;
      }
    }
    if(stuck>6+3*f.sig){const k=A.findIndex(q=>q.stuck);if(k>=0)A.splice(k,1)}
  },
  dealt(f,v,dmg,m){rg2dealt(f,v,dmg,m,'rw_arrow_hit')}};

// ===== Juggernaut =====
// It rolls about; then it stops (really stops), turns its ram on where the rival is going, lowers it, and charges in a
// straight line at three times its speed. What it hits is thrown hard. If it meets a wall instead, the wall cracks and
// it sits dazed for a second. All its damage is the charge: its body does not hurt otherwise.
//   mode 0 rolling (S.t = until it stops)   1 winding up (S.w = how long so far)   2 charging   3 dazed
const RG2_JW=.8,RG2_JAIM=.42,RG2_JDAZE=1;                // the wind-up; how much of it it still turns to aim; the daze
const rg2jrest=f=>Math.max(.5,1.2-.22*f.sig)/f.spdMul;
FIGHTERS.jugger={...FIGHTERS.jugger,dmg:28.3,long:0.04,long3:0.07,cd:.5,
  desc:'Stops, lowers its ram and charges in a straight line. What it hits is thrown hard; if it meets a wall instead it sits dazed.',
  sig:['Unstoppable','Charges again sooner, and hits harder'],sfx:{hit:'',shot:''}};
BEHAVE.jugger={
  init(f){const S=f.s;S.mode=0;S.t=1.1;S.w=0;S.run=0;S.dv=0;S.hit=0;S.cracks=[];S.face=datan2(f.vy,f.vx)},
  tick(f,e,m){
    const S=f.s;
    for(let i=S.cracks.length-1;i>=0;i--){S.cracks[i].t+=DT;if(S.cracks[i].t>5)S.cracks.splice(i,1)}
    S.hit=0;S.t-=DT;
    if(S.mode===0){
      S.face+=rg2lim(rg2wrap(datan2(f.vy,f.vx)-S.face),9*DT);                 // the ram leads the way it rolls
      if(S.t<=0&&!e.gone){S.mode=1;S.t=RG2_JW;S.w=0;rg2snd(m,f,'rw_jug_brace',f.x,f.y,.7)}
    }else if(S.mode===1){
      S.w+=DT;
      rg2pace(f,m,Math.max(0,1-S.w/.22));
      if(S.w<RG2_JAIM&&!e.gone)S.face+=rg2lim(rg2wrap(rg2lead(f,e,RG2_JW-S.w,rg2own(f)*3.2)-S.face),6*DT);      // it turns on the rival, then holds its line
      if(S.t<=0){
        S.mode=2;S.t=1.5;S.run=0;f.cd=0;
        rg2pace(f,m,1);f.vx=dcos(S.face)*f.speed;f.vy=dsin(S.face)*f.speed;
        rg2snd(m,f,'rw_jug_charge',f.x,f.y,.9);
      }
    }else if(S.mode===2){
      S.run+=DT;S.face=datan2(f.vy,f.vx);
      if(S.t<=0){S.mode=0;S.t=rg2jrest(f)}
    }else{
      rg2pace(f,m,0);
      if(S.t<=0){S.mode=0;S.t=rg2jrest(f);rg2pace(f,m,1)}
    }
  },
  fast:f=>f.s.mode===2?1+2.2*Math.min(1,f.s.run/.08):1,
  bounce(f,m,x,y,nx,ny){
    const S=f.s;
    if(S.mode!==2)return;
    S.mode=3;S.t=RG2_JDAZE;S.face=datan2(-ny,-nx);
    S.cracks.push({x,y,nx,ny,t:0});if(S.cracks.length>4)S.cracks.shift();
    rg2snd(m,f,'rw_jug_wall',x,y,1.1);
    m.events.push({k:'fx',n:'shatter',x,y,num:10,col:'#9a907e',r:20,i:f.i});m.events.push({k:'fx',n:'shake',r:4.5,i:f.i});
  },
  touch(f){const S=f.s;if(S.mode!==2)return 0;S.hit=1;return FIGHTERS.jugger.dmg*(1+.14*f.sig)},
  dealt(f,v,dmg,m){
    const S=f.s;
    if(!S.hit){rg2dealt(f,v,dmg,m,'punch');return}
    S.hit=0;S.mode=0;S.t=rg2jrest(f);
    m.knock(v,f,1.6);                                     // thrown hard
    rg2snd(m,f,'rw_jug_hit',v.x,v.y,1.1);
    m.events.push({k:'fx',n:'sparks',x:(f.x+v.x)/2,y:(f.y+v.y)/2,num:14,col:'#ffe2a0',lo:120,hi:330,life:.36,i:f.i});m.events.push({k:'fx',n:'shake',r:4,i:f.i});
  }};

// ===== War Drummer =====
// The drum is carried on the side that faces the rival, and it has weight: it swings round after the rival, falls
// behind a quick one and carries a little past (it is never snapped there and does not follow exactly: the owner,
// 2026-12-30, "Drummer shouldn't just perfectly lock"). Every beat sends a wave of sound across the floor the way the
// drum faces at that moment; it hurts once, as it crosses the rival, and pushes it on. Beats are counted: every fourth
// is a big one, wider, further and harder. The tempo quickens: each beat comes sooner than the last, from a slow march
// to a roll (the owner: "its tempo should speed up over the course of the fight").
const RG2_DRUM_SLOW=1.3,RG2_DRUM_FAST=.42,RG2_DRUM_QUICK=.96;      // the first gap between beats and the shortest (times its cd); each gap's share of the one before
const RG2_DRUM_PULL=9,RG2_DRUM_DRAG=3.2,RG2_DRUM_TURN=2.4;         // the drum's swing: how hard it is pulled round, what slows it, its top speed (radians a second)
FIGHTERS.drum={...FIGHTERS.drum,name:'War Drummer',dmg:6.33,long:-0.252,long3:-0.338,
  desc:'Beats a war drum, faster and faster. Each beat sends a wave of sound across the floor the way the drum faces; every fourth beat is a big one.',
  sig:['Bass drum','Its waves travel further and hit harder'],sfx:{hit:'',shot:''}};
BEHAVE.drum={
  init(f){const S=f.s;S.waves=[];S.t=.8;S.n=0;S.face=datan2(AW/2-f.y,AW/2-f.x);S.fv=0;S.iv=RG2_DRUM_SLOW;S.cd=FIGHTERS.drum.cd*RG2_DRUM_SLOW/f.spdMul},
  tick(f,e,m,rage){
    const D=FIGHTERS.drum,S=f.s,Q=S.waves;
    if(!e.gone)S.fv=rg2lim(S.fv+(RG2_DRUM_PULL*rg2wrap(f.aim-S.face)-RG2_DRUM_DRAG*S.fv)*DT,RG2_DRUM_TURN);
    else S.fv-=S.fv*RG2_DRUM_DRAG*DT;
    S.face=rg2wrap(S.face+S.fv*DT);
    S.t-=DT;
    if(S.t<=0){
      S.cd=S.t=D.cd*S.iv/f.spdMul;S.n++;S.iv=Math.max(RG2_DRUM_FAST,S.iv*RG2_DRUM_QUICK);
      const big=S.n%4===0,c=dcos(S.face),s=dsin(S.face);
      Q.push({x:f.x+c*f.r*.5,y:f.y+s*f.r*.5,an:S.face,d:f.r*.6,half:big?1:.5,max:(big?210:135)+25*f.sig,big:big?1:0,hit:0});
      rg2snd(m,f,big?'rw_drum_boom':'rw_drum_beat',f.x,f.y,big?1.1:.8);
      if(big)m.events.push({k:'fx',n:'shake',r:3,i:f.i});
    }
    for(let i=Q.length-1;i>=0;i--){
      const q=Q[i];
      q.d+=(q.big?235:205)*DT;
      if(!q.hit&&!e.gone){
        const dx=e.x-q.x,dy=e.y-q.y,d=dhyp(dx,dy)||1;
        if(Math.abs(d-q.d)<e.r*.8&&Math.abs(rg2wrap(datan2(dy,dx)-q.an))<q.half+e.r*.5/d){
          q.hit=1;
          m.events.push({k:'fx',n:'sparks',x:e.x-dx/d*e.r,y:e.y-dy/d*e.r,num:q.big?12:6,col:'#f0dca4',dir:datan2(dy,dx),spread:2,lo:80,hi:220,life:.3,i:f.i});
          rg2hurt(m,e,D.dmg*(q.big?2.2:1)*(1+.11*f.sig)*f.dmgMul*rage,f,'rw_drum_hit');m.knock(e,q,q.big?1.25:.55);
        }
      }
      if(q.d>q.max)Q.splice(i,1);
    }
  },
  dealt(f,v,dmg,m){rg2dealt(f,v,dmg,m,'punch')}};

// ===== Cyclops (was the Volcano) =====
// It lifts a boulder (S.lift), heaves it high, and it comes down where the rival is heading: its shadow is on the floor
// from the moment it is thrown. Where it lands it hurts and throws whatever is under it, and it stays: a solid rock
// that both fighters bounce off and shots break on, until it has been knocked three times or has stood its time.
// A fighter caught between a rock and a wall knocks the rock apart in under half a second (three knocks), so nobody is shut in.
const RG2_FLY=.85,RG2_LIFT=.4;
FIGHTERS.volcano={...FIGHTERS.volcano,name:'Cyclops',color:'#8d9c58',dmg:25.14,long:0.016,long3:0.047,cd:1.7,
  desc:'Heaves boulders high into the air. Each lands hard where the rival is heading and stays there, in everyone\'s way.',
  sig:['Bigger boulders','Larger rocks that hit harder and stand longer'],sfx:{hit:'',shot:''}};
BEHAVE.volcano={
  init(f){const S=f.s;S.rocks=[];S.t=.9;S.lift=0;S.n=0},
  crumble(f,m,q){rg2snd(m,f,'rw_rock_break',q.x,q.y,.7);m.events.push({k:'fx',n:'shatter',x:q.x,y:q.y,num:9,col:'#8f8a80',r:q.r,i:f.i})},
  tick(f,e,m,rage){
    const D=FIGHTERS.volcano,S=f.s,Q=S.rocks,H=BEHAVE.volcano,rad=13+2*f.sig;
    if(S.lift>0){
      S.lift-=DT;
      if(S.lift<=0&&!e.gone){                             // the heave: it will land where the rival is heading, give or take
        const lead=RG2_FLY*(.8+.3*m.rnd());
        const tx=rg2clamp(rg2fold(e.x+e.vx*lead+(m.rnd()-.5)*14,e.r),rad),ty=rg2clamp(rg2fold(e.y+e.vy*lead+(m.rnd()-.5)*14,e.r),rad);
        Q.push({x0:f.x,y0:f.y,x:tx,y:ty,r:rad,t:0,air:1,n:0,last:-9,id:S.n++});
        rg2snd(m,f,'rw_rock_heave',f.x,f.y,.8);
      }
    }else{
      S.t-=DT;
      if(S.t<=0&&!e.gone){S.t=D.cd/f.spdMul;S.lift=RG2_LIFT}
    }
    for(let i=Q.length-1;i>=0;i--){
      const q=Q[i];
      q.t+=DT;
      if(q.air){
        if(q.t<RG2_FLY)continue;
        q.air=0;q.t=0;
        for(let j=Q.length-1;j>=0;j--){const o=Q[j];if(o!==q&&!o.air&&dhyp(o.x-q.x,o.y-q.y)<o.r+q.r){H.crumble(f,m,o);Q.splice(j,1);if(j<i)i--}}      // it smashes a rock it lands on
        rg2snd(m,f,'rw_rock_land',q.x,q.y,1.1);
        m.events.push({k:'fx',n:'shatter',x:q.x,y:q.y,num:8,col:'#8f8a80',r:q.r,i:f.i});m.events.push({k:'fx',n:'shake',r:3.5,i:f.i});
        if(!e.gone&&dhyp(e.x-q.x,e.y-q.y)<q.r+e.r*.7){rg2hurt(m,e,D.dmg*(1+.2*f.sig)*f.dmgMul*rage,f,'-');m.knock(e,q,1.1)}
        rg2post(m,e,q,q.r);rg2post(m,f,q,q.r);
        continue;
      }
      let hit=rg2post(m,e,q,q.r);if(rg2post(m,f,q,q.r))hit=true;
      if(hit&&m.t-q.last>.15){q.last=m.t;q.n++;if(q.n<3)rg2snd(m,f,'rw_rock_bump',q.x,q.y,.6)}
      for(let j=m.bullets.length-1;j>=0;j--){const b=m.bullets[j];if(dhyp(b.x-q.x,b.y-q.y)<q.r+2){m.events.push({k:'ping',x:b.x,y:b.y,i:b.own});m.bullets.splice(j,1)}}
      if(q.n>=3||q.t>4.5+f.sig){H.crumble(f,m,q);Q.splice(i,1)}
    }
  },
  dealt(f,v,dmg,m){rg2dealt(f,v,dmg,m,'punch')}};

// ===== Jester =====
// It juggles two balls (its arms, as before). Every couple of seconds it sets a jack-in-the-box down where it stands,
// three at most. A box is armed half a second after it is set down; when the rival comes close its lid flies up and a
// boxing glove on a spring punches the rival away. Nothing is random and nothing is thrown.
const RG2_BOX=7,RG2_REACH=12;                           // a box's half-size; how near the rival's rim must come for it to spring
FIGHTERS.jester={...FIGHTERS.jester,dmg:7.16,long:-0.02,long3:-0.021,
  desc:'Juggles two balls and leaves jack-in-the-boxes on the floor. Come close to one and a boxing glove springs out and punches you away.',
  sig:['More tricks','Sets boxes down more often, and one more of them'],sfx:{hit:'',shot:''}};
BEHAVE.jester={
  init(f){f.s.t=1;f.s.boxes=[]},
  tick(f,e,m,rage){
    const D=FIGHTERS.jester,S=f.s,B=S.boxes;
    S.t-=DT;
    if(S.t<=0){
      let live=0,near=false;
      for(const q of B){if(!q.pop)live++;if(dhyp(q.x-f.x,q.y-f.y)<34)near=true}
      if(live<3+f.sig&&!near&&(e.gone||gap(e,f)>f.r+e.r+RG2_BOX+RG2_REACH+6)){
        S.t=Math.max(1,1.9-.3*f.sig)/f.spdMul;
        B.push({x:rg2clamp(f.x,RG2_BOX+2),y:rg2clamp(f.y,RG2_BOX+2),t:0,pop:0,an:0,len:0});
        rg2snd(m,f,'rw_box_set',f.x,f.y,.6);
      }
    }
    for(let i=B.length-1;i>=0;i--){
      const q=B[i];
      q.t+=DT;
      if(q.pop){q.pop+=DT;if(q.pop>1)B.splice(i,1);continue}
      if(q.t<.5||e.gone)continue;
      const d=dhyp(e.x-q.x,e.y-q.y);
      if(d<e.r+RG2_BOX+RG2_REACH){
        q.pop=DT;q.an=datan2(e.y-q.y,e.x-q.x);q.len=Math.max(6,d-e.r);
        rg2snd(m,f,'rw_box_pop',q.x,q.y,1);
        m.events.push({k:'fx',n:'confetti',x:q.x,y:q.y,num:10,i:f.i});m.events.push({k:'fx',n:'shake',r:2.5,i:f.i});
        rg2hurt(m,e,D.dmg*1.7*f.dmgMul*rage,f,'-');m.knock(e,q,1.5);
      }
    }
  },
  dealt(f,v,dmg,m){rg2dealt(f,v,dmg,m,'rw_jball')}};

// ===== Pirate =====
// A cutlass that never stops (one long arm, as the Knight's sword), and powder kegs. Now and then it rolls a keg across
// the floor towards where the rival is heading; the keg slows as it rolls and bounces off the walls. It blows up when it
// reaches the rival, when the rival's weapon, a shot or a minion strikes it, when another keg's blast reaches it, or
// when its fuse runs out. The blast hurts the rival and throws both fighters. No hook and no hauling.
const RG2_KEG=8,RG2_FUSE=5;
FIGHTERS.pirate={...FIGHTERS.pirate,spin:5,dmg:14.6,long:0.07,long3:0.075,cd:.38,arms:[{a:0,l:30}],
  desc:'A cutlass that never stops swinging, and powder kegs rolled across the floor. A keg blows up when it reaches the rival or when anything strikes it.',
  sig:['Powder monkey','Rolls kegs more often, with bigger blasts'],sfx:{hit:'',shot:''}};
BEHAVE.pirate={
  init(f){f.s.t=1.4;f.s.kegs=[]},
  tick(f,e,m,rage){
    const D=FIGHTERS.pirate,S=f.s,K=S.kegs;
    S.t-=DT;
    if(S.t<=0&&!e.gone&&K.length<2+(f.sig>1?1:0)){
      S.t=Math.max(1.8,3.4-.5*f.sig)/f.spdMul;
      const an=rg2lead(f,e,0,120)+(m.rnd()-.5)*.16,c=dcos(an),s=dsin(an);
      K.push({x:rg2clamp(f.x+c*(f.r+RG2_KEG),RG2_KEG),y:rg2clamp(f.y+s*(f.r+RG2_KEG),RG2_KEG),vx:c*135,vy:s*135,t:0,roll:0,lit:0});
      rg2snd(m,f,'rw_keg_roll',f.x,f.y,.7);
    }
    if(!K.length)return;
    const es=segs(e),B=44+6*f.sig;
    for(let i=K.length-1;i>=0;i--){
      const q=K[i];
      q.t+=DT;
      const sp=dhyp(q.vx,q.vy)||1,k=sp>32?.988:1;
      q.vx*=k;q.vy*=k;q.x+=q.vx*DT;q.y+=q.vy*DT;q.roll+=sp*DT;
      if(q.x<RG2_KEG){q.x=RG2_KEG;q.vx=Math.abs(q.vx)}else if(q.x>AW-RG2_KEG){q.x=AW-RG2_KEG;q.vx=-Math.abs(q.vx)}
      if(q.y<RG2_KEG){q.y=RG2_KEG;q.vy=Math.abs(q.vy)}else if(q.y>AW-RG2_KEG){q.y=AW-RG2_KEG;q.vy=-Math.abs(q.vy)}
      let boom=q.t>=RG2_FUSE||(q.lit>0&&q.t>=q.lit)||(!e.gone&&dhyp(e.x-q.x,e.y-q.y)<e.r+RG2_KEG);
      if(!boom&&q.t>.25)for(const g of es)if(distPS(q.x,q.y,g[0],g[1],g[2],g[3])<RG2_KEG+WEAPON_HALF||(g[4]&&distPS(q.x,q.y,g[7],g[8],g[9],g[10])<RG2_KEG+g[4])){boom=true;break}
      if(!boom)for(let j=m.bullets.length-1;j>=0;j--){const b=m.bullets[j];if(dhyp(b.x-q.x,b.y-q.y)<RG2_KEG+3){m.bullets.splice(j,1);boom=true;break}}
      if(!boom)for(const u of m.minions)if(u.own!==f.i&&dhyp(u.x-q.x,u.y-q.y)<u.r+RG2_KEG){boom=true;break}
      if(!boom)continue;
      K.splice(i,1);
      rg2snd(m,f,'rw_keg_boom',q.x,q.y,1.2);
      m.events.push({k:'fx',n:'explode',x:q.x,y:q.y,r:B*.8,i:f.i});
      m.events.push({k:'fx',n:'shards',x:q.x,y:q.y,num:8,col:'#8a5a2e',lo:90,hi:260,size:2.6,i:f.i});
      if(!e.gone&&dhyp(e.x-q.x,e.y-q.y)<B+e.r*.5){rg2hurt(m,e,D.dmg*.8*(1+.2*f.sig)*f.dmgMul*rage,f,"-");m.knock(e,q,1.3)}
      if(dhyp(f.x-q.x,f.y-q.y)<B+f.r*.5)m.knock(f,q,.8);                        // it is thrown by its own powder, though not hurt
      for(const u of m.minions)if(u.own!==f.i&&dhyp(u.x-q.x,u.y-q.y)<B)u.hp-=D.dmg*.8;
      for(const o of K)if(!o.lit&&dhyp(o.x-q.x,o.y-q.y)<B+RG2_KEG)o.lit=o.t+.14;      // a keg in the blast goes up a moment later
    }
  },
  dealt(f,v,dmg,m){rg2dealt(f,v,dmg,m,'rw_cutlass')}};

// ===== Wizard: the three spells, now in a fixed order (fire, frost, force), leaving from the crystal of the staff =====
// Fire is slow and follows; frost is fast and slows; force is a bolt that throws the rival back the way it was flying.
const RG2_SPELLS=['fire','frost','force'];
const rg2tip=f=>{const a=f.aim+.9;return [rg2clamp(f.x+dcos(a)*(f.r+19),3),rg2clamp(f.y+dsin(a)*(f.r+19),3)]};
FIGHTERS.wizard={...FIGHTERS.wizard,dmg:12.01,
  desc:'Casts three spells in turn: a fireball that follows, a shard of frost that slows, and a bolt of force that throws the rival back.',
  sfx:{hit:'',shot:''}};
BEHAVE.wizard={
  init(f){f.s.t=.9;f.s.spells=[];f.s.n=0;f.s.cast=9},
  tick(f,e,m,rage){
    const D=FIGHTERS.wizard,S=f.s,Q=S.spells;
    S.t-=DT;S.cast+=DT;
    if(S.t<=0&&!e.gone){
      S.t=D.cd/(1+.25*f.sig)/f.spdMul;
      const k=S.n%3,p=rg2tip(f),x=p[0],y=p[1];S.n++;S.cast=0;
      if(k===0){
        const an=datan2(e.y-y,e.x-x);
        Q.push({k,fire:1,x,y,vx:dcos(an)*185,vy:dsin(an)*185,r:9,t:0});
      }else if(k===1){
        const d=dhyp(e.x-x,e.y-y)||1,lead=d/400*.7,an=datan2(e.y+e.vy*lead-y,e.x+e.vx*lead-x);
        Q.push({k,fire:0,x,y,vx:dcos(an)*400,vy:dsin(an)*400,r:5,t:0});
      }else{
        const an=datan2(e.y-y,e.x-x);
        Q.push({k,fire:0,push:1,x,y,vx:dcos(an)*300,vy:dsin(an)*300,r:7,t:0});
      }
      rg2snd(m,f,'rw_cast_'+RG2_SPELLS[k],x,y,.7);
    }
    for(let i=Q.length-1;i>=0;i--){
      const q=Q[i];
      q.t+=DT;
      if(q.fire&&!e.gone){
        const d=dhyp(e.x-q.x,e.y-q.y)||1;
        q.vx+=(e.x-q.x)/d*240*DT;q.vy+=(e.y-q.y)/d*240*DT;
        const sp=dhyp(q.vx,q.vy)||1;q.vx*=185/sp;q.vy*=185/sp;
      }
      q.x+=q.vx*DT;q.y+=q.vy*DT;
      if(!e.gone&&dhyp(e.x-q.x,e.y-q.y)<e.r+q.r){
        if(q.push){                                          // the bolt: it throws the rival on, the way it was flying
          m.events.push({k:'fx',n:'shards',x:q.x,y:q.y,num:7,col:'#c9b8ff',dir:datan2(q.vy,q.vx),spread:2.2,lo:90,hi:240,size:2.4,i:f.i});m.events.push({k:'fx',n:'shake',r:2.5,i:f.i});
          rg2hurt(m,e,D.dmg*.4*f.dmgMul*rage,f,'rw_hit_force');m.knock(e,{x:q.x-q.vx*.2,y:q.y-q.vy*.2},1.3);
        }else if(q.fire){
          m.events.push({k:'fx',n:'explode',x:q.x,y:q.y,r:17,i:f.i});
          rg2hurt(m,e,D.dmg*1.2*f.dmgMul*rage,f,'rw_hit_fire');
        }else{
          m.events.push({k:'fx',n:'frost',x:e.x,y:e.y,r:e.r+6,num:8,i:f.i});
          rg2hurt(m,e,D.dmg*.6*f.dmgMul*rage,f,'rw_hit_frost');e.slowT=Math.max(e.slowT,2);
        }
        Q.splice(i,1);continue;
      }
      if(q.x<0||q.x>AW||q.y<0||q.y>AW||q.t>3.2){m.events.push({k:'fx',n:'sparks',x:rg2clamp(q.x,0),y:rg2clamp(q.y,0),num:5,col:q.fire?'#ff9a3a':q.push?'#c9b8ff':'#bfe9ff',lo:30,hi:110,life:.24,i:f.i});Q.splice(i,1)}
    }
  },
  dealt(f,v,dmg,m){rg2dealt(f,v,dmg,m,'punch')}};

// ===== Gargoyle (was the Cat) =====
// It flies about, then comes down and turns to stone: it stands still, a grey statue, and a blow on it does a quarter
// of its damage. When its time as stone is up it breaks out and springs straight at where the rival is heading, stone
// claws out; a claw hit throws the rival. After the spring it must fly a little and perch again. No spare lives.
//   mode 0 flying (S.t = until it comes down)   1 settling (S.w)   2 stone (S.t = until it springs)   3 springing (S.leap)
const RG2_GSET=.3,RG2_GLEAP=.6;
const rg2gstone=f=>Math.max(.08,.25-.05*f.sig);
FIGHTERS.cat={...FIGHTERS.cat,name:'Gargoyle',color:'#7c74b4',dmg:16.52,long:0.041,long3:0.064,
  desc:'Perches as a stone statue that blows barely hurt, then breaks out and springs at the rival with stone claws.',
  sig:['Granite','Harder stone, and it springs sooner'],sfx:{hit:'',shot:''}};
BEHAVE.cat={
  init(f){const S=f.s;S.mode=0;S.t=1;S.w=0;S.leap=0;S.claw=0;S.dv=0;S.stone=0;S.clink=-9;S.an=datan2(f.vy,f.vx)},
  tick(f,e,m){
    const S=f.s;
    S.claw=0;
    if(S.mode===0){
      S.t-=DT;if(S.stone>0)S.stone=Math.max(0,S.stone-DT/.18);
      if(S.t<=0){S.mode=1;S.w=0;rg2snd(m,f,'rw_garg_stone',f.x,f.y,.7)}
    }else if(S.mode===1){
      S.w+=DT;S.stone=Math.min(1,S.w/RG2_GSET);
      rg2pace(f,m,Math.max(0,1-S.w/(RG2_GSET*.8)));
      if(S.w>=RG2_GSET){S.mode=2;S.t=Math.max(.5,.9-.12*f.sig)/f.spdMul}
    }else if(S.mode===2){
      S.t-=DT;S.stone=1;
      rg2pace(f,m,0);f.kx*=.7;f.ky*=.7;                    // stone is heavy: a blow hardly shifts it
      if(S.t<=0&&!e.gone){
        S.mode=3;S.leap=RG2_GLEAP;f.cd=0;
        rg2pace(f,m,1);
        S.an=rg2lead(f,e,0,f.speed*2.8);f.vx=dcos(S.an)*f.speed;f.vy=dsin(S.an)*f.speed;
        rg2snd(m,f,'rw_garg_spring',f.x,f.y,.9);
        m.events.push({k:'fx',n:'shatter',x:f.x,y:f.y,num:9,col:'#9a9a94',r:f.r,i:f.i});
      }
    }else{
      S.leap-=DT;S.stone=Math.max(0,S.stone-DT/.12);S.an=datan2(f.vy,f.vx);
      if(S.leap<=0){S.mode=0;S.t=.9/f.spdMul}
    }
  },
  // the spring is 2.8 times its speed and eases off over its last fifth of a second
  fast:f=>f.s.mode===3?1+1.8*Math.min(1,f.s.leap/.2):1,
  touch(f){const S=f.s;if(S.mode!==3)return 0;S.claw=1;return FIGHTERS.cat.dmg*(1+.12*f.sig)},
  dealt(f,v,dmg,m){
    const S=f.s;
    if(!S.claw){rg2dealt(f,v,dmg,m,'punch');return}
    S.claw=0;S.mode=0;S.t=.9/f.spdMul;S.leap=0;
    m.knock(v,f,1.1);
    rg2snd(m,f,'rw_garg_claw',v.x,v.y,1);
    const a=datan2(v.y-f.y,v.x-f.x);                      // three claw marks
    for(let k=-1;k<=1;k++)m.events.push({k:'fx',n:'slash',x:v.x-dsin(a)*k*7,y:v.y+dcos(a)*k*7,dir:a,r:v.r*.95,col:'#fff1e0',life:.22,i:f.i});
    m.events.push({k:'fx',n:'shake',r:2.5,i:f.i});
  },
  guard(f,src,dmg,m){
    const S=f.s;
    if(S.mode!==2&&!(S.mode===1&&S.stone>=.6))return 1;
    if(m.t-S.clink>.15){
      S.clink=m.t;
      const a=datan2(src.y-f.y,src.x-f.x),x=f.x+dcos(a)*f.r,y=f.y+dsin(a)*f.r;
      rg2snd(m,f,'rw_garg_clink',x,y,.7);
      m.events.push({k:'fx',n:'sparks',x,y,num:6,col:'#e8eef5',dir:a,spread:1.5,lo:90,hi:230,life:.22,size:1,i:f.i});
    }
    return rg2gstone(f);
  }};

// ===== Crab =====
// It scuttles in straight lines and its hard shell is behind, as before. Its pincers no longer hurt whenever they
// touch: they are held half open, open wide when the rival is in front and near, and snap shut when it comes between
// them: one big blow. After a snap they stay shut for a moment. (A pinch no longer slows the rival.)
// The pincers are still its two arms, so they are solid, block shots and clash with weapons as they did; an arm may
// strike only in the three steps of a snap (f.cd is held up at every other time).
const RG2_REST=.5,RG2_WIDE=.98,RG2_SHUT=.13;
FIGHTERS.crab={...FIGHTERS.crab,dmg:13.3,long:0.083,long3:0.115,cd:.9,
  desc:'Scuttles in straight lines. Its pincers open wide when the rival is in front and snap shut for one big blow. Blows from behind land on its shell.',
  sfx:{hit:'',shot:''}};
BEHAVE.crab={
  init(f){
    const S=f.s;
    for(const o of f.arms)if(!o.extra){o.l*=1+.12*f.sig;o.head*=1+.12*f.sig;o.dmg*=1+.18*f.sig}      // bigger claws: the whole pincer, as its picture shows
    S.face=datan2(AW/2-f.y,AW/2-f.x);S.clang=0;S.same=0;f.ang=S.face;f.spin=0;     // the pincers face where it looks; they do not whirl
    S.open=0;S.gape=RG2_REST;S.snap=0;S.shut=0;S.cool=0;S.hit=0;S.shell=-9;f.cd=1;
    if(Math.abs(f.vx)>=Math.abs(f.vy)){f.vx=(f.vx>=0?1:-1)*f.speed;f.vy=0}else{f.vy=(f.vy>=0?1:-1)*f.speed;f.vx=0}      // before the fight starts: which axis it sets off along
  },
  tick(f,e,m){
    const S=f.s,rate=3*DT*f.spdMul;
    S.face+=Math.max(-rate,Math.min(rate,rg2wrap(f.aim-S.face)));f.ang=S.face;
    if(S.clang>0)S.clang-=DT;
    if(S.cool>0)S.cool-=DT;
    const off=Math.abs(rg2wrap(f.aim-S.face)),d=gap(e,f),reach=f.r+e.r+(f.arms.length?f.arms[0].l:15);
    if(S.snap>0){                                         // snapping: three steps to shut, and an arm may strike in them
      S.snap++;S.gape=RG2_SHUT+(S.from-RG2_SHUT)*Math.max(0,1-(S.snap-1)/3);
      if(S.snap>4){
        S.snap=0;S.shut=.45;f.cd=1;
        if(!S.hit){rg2snd(m,f,'rw_crab_clack',f.x+dcos(S.face)*(f.r+10),f.y+dsin(S.face)*(f.r+10),.6)}
      }
    }else if(S.shut>0){S.shut-=DT;S.gape=RG2_SHUT;f.cd=1}
    else{
      const want=!e.gone&&S.cool<=0&&off<.95&&d<reach+60?1:0;
      S.open+=rg2lim(want-S.open,DT/.14);
      S.gape=RG2_REST+(RG2_WIDE-RG2_REST)*S.open;f.cd=1;
      if(want&&S.open>.7&&off<.42&&d<reach-3){S.snap=1;S.from=S.gape;S.hit=0;S.open=0;S.cool=FIGHTERS.crab.cd/f.spdMul;f.cd=0}
    }
    let side=-1;for(const o of f.arms)if(!o.extra){o.a=side*S.gape;side=1}
  },
  // Off a wall it goes straight out; the third time running it meets a wall head on it leaves on the diagonal (as before).
  bounce(f,m,x,y,nx,ny){
    const S=f.s,k=.70710678;
    S.same=(nx?Math.abs(f.vy):Math.abs(f.vx))<1?S.same+1:0;
    if(S.same<3){f.vx=nx*f.speed;f.vy=ny*f.speed;return}
    S.same=0;
    if(nx){f.vx=nx*f.speed*k;f.vy=(f.y<AW/2?1:-1)*f.speed*k}else{f.vy=ny*f.speed*k;f.vx=(f.x<AW/2?1:-1)*f.speed*k}
  },
  guard(f,src,dmg,m){
    if(Math.abs(rg2wrap(datan2(src.y-f.y,src.x-f.x)-f.s.face))>1.1){
      f.s.clang=.18;
      const a=datan2(src.y-f.y,src.x-f.x),x=f.x+dcos(a)*f.r,y=f.y+dsin(a)*f.r;      // it rings off the shell
      if(m.t-f.s.shell>.15){f.s.shell=m.t;rg2snd(m,f,'rw_crab_shell',x,y,.7)}
      m.events.push({k:'fx',n:'sparks',x,y,num:6,col:'#e8eef5',dir:a,spread:1.5,lo:90,hi:230,life:.22,size:1,i:f.i});
      return .55;
    }
    return 1;
  },
  dealt(f,v,dmg,m){
    const S=f.s;
    if(S.snap>0&&!S.hit){
      S.hit=1;f.cd=1;
      const a=datan2(v.y-f.y,v.x-f.x),x=v.x-dcos(a)*v.r*.8,y=v.y-dsin(a)*v.r*.8;      // the pinch
      rg2snd(m,f,'rw_crab_snap',x,y,1);
      m.events.push({k:'fx',n:'sparks',x,y,num:9,dir:a+3.1416,spread:2.2,lo:80,hi:220,life:.24,i:f.i});m.events.push({k:'fx',n:'shake',r:2.5,i:f.i});
      m.knock(v,f,.7);
    }else rg2dealt(f,v,dmg,m,'rw_crab_snap');
  }};

// ===== Minotaur (was the Bull) =====
// It stops and paws the ground, its horns coming round on the rival the whole time, then charges where they point. A
// gore throws the rival. A charge that misses into a wall leaves its horns stuck there until it wrenches them out.
// Every blow it takes (one at most each half second, four in all) reddens it and shortens the pawing.
//   mode 0 walking (S.t = until it stops)   1 pawing (S.w so far, S.T in all)   2 charging   3 stuck in the wall (S.wall)
const RG2_PAW=[.95,.78,.61,.44,.28];
FIGHTERS.bull={...FIGHTERS.bull,name:'Minotaur',dmg:18.82,long:0.075,long3:0.095,
  desc:'Paws the ground, then charges. Every blow it takes makes it redder and quicker to charge. A charge that misses leaves its horns stuck in the wall.',
  sig:['Sharper horns','Gores harder and pulls its horns out of a wall sooner'],sfx:{hit:'',shot:''}};
BEHAVE.bull={
  init(f){const S=f.s;S.mode=0;S.t=.9;S.w=0;S.T=RG2_PAW[0];S.run=0;S.dv=0;S.anger=0;S.gore=0;S.last=-9;S.paw=0;S.wall=null;S.face=datan2(f.vy,f.vx)},
  tick(f,e,m){
    const S=f.s;
    S.gore=0;S.t-=DT;
    if(S.mode===0){
      S.face+=rg2lim(rg2wrap(datan2(f.vy,f.vx)-S.face),9*DT);
      if(S.t<=0&&!e.gone){S.mode=1;S.T=RG2_PAW[S.anger];S.t=S.T;S.w=0;S.paw=0}
    }else if(S.mode===1){
      S.w+=DT;
      rg2pace(f,m,Math.max(0,1-S.w/Math.min(.18,S.T*.6)));
      if(!e.gone)S.face+=rg2lim(rg2wrap(rg2lead(f,e,S.T-S.w,rg2own(f)*2.9)-S.face),7*DT);
      if(S.w>=.08+S.paw*.3&&S.t>.1){                      // a stroke of the hoof
        S.paw++;rg2snd(m,f,'rw_bull_paw',f.x,f.y,.5);
        m.events.push({k:'fx',n:'shards',x:f.x-dcos(S.face)*f.r,y:f.y-dsin(S.face)*f.r,num:4,col:'#8f8a80',dir:S.face+Math.PI,spread:1.2,lo:60,hi:150,size:1.8,i:f.i});
      }
      if(S.t<=0){
        S.mode=2;S.t=1.5;S.run=0;f.cd=0;
        rg2pace(f,m,1);f.vx=dcos(S.face)*f.speed;f.vy=dsin(S.face)*f.speed;
        rg2snd(m,f,'rw_bull_charge',f.x,f.y,.9);
      }
    }else if(S.mode===2){
      S.run+=DT;S.face=datan2(f.vy,f.vx);
      if(S.t<=0){S.mode=0;S.t=.7/f.spdMul}
    }else{
      rg2pace(f,m,0);f.kx*=.6;f.ky*=.6;                    // its horns hold it to the wall
      if(S.t<=0){
        const w=S.wall;S.mode=0;S.t=.7/f.spdMul;S.wall=null;
        rg2pace(f,m,1);
        if(w){f.vx=w.nx*f.speed;f.vy=w.ny*f.speed;S.face=datan2(-w.ny,-w.nx);rg2snd(m,f,'rw_bull_free',w.x,w.y,.7);m.events.push({k:'fx',n:'shatter',x:w.x,y:w.y,num:6,col:'#9a907e',r:10,i:f.i})}
      }
    }
  },
  // the charge gathers speed over its first tenth of a second
  fast:f=>f.s.mode===2?1+1.9*Math.min(1,f.s.run/.1):1,
  bounce(f,m,x,y,nx,ny){
    const S=f.s;
    if(S.mode!==2)return;
    S.mode=3;S.t=Math.max(.4,.95-.17*f.sig);S.wall={x,y,nx,ny};S.face=datan2(-ny,-nx);
    rg2snd(m,f,'rw_bull_stuck',x,y,1);
    m.events.push({k:'fx',n:'shatter',x,y,num:8,col:'#cdbb96',r:16,i:f.i});m.events.push({k:'fx',n:'shake',r:4,i:f.i});
  },
  touch(f){const S=f.s;if(S.mode!==2)return 0;S.gore=1;return FIGHTERS.bull.dmg*(1+.2*f.sig)},
  dealt(f,v,dmg,m){
    const S=f.s;
    if(!S.gore){rg2dealt(f,v,dmg,m,'punch');return}
    S.gore=0;S.mode=0;S.t=.7/f.spdMul;
    m.knock(v,f,1.2);
    rg2snd(m,f,'rw_bull_gore',v.x,v.y,1);
    const a=datan2(v.y-f.y,v.x-f.x);                      // two horn cuts
    for(const k of [-.45,.45])m.events.push({k:'fx',n:'slash',x:v.x-dcos(a)*v.r*.5,y:v.y-dsin(a)*v.r*.5,dir:a+k,r:v.r*1.1,col:'#fff1e0',life:.24,i:f.i});
    m.events.push({k:'fx',n:'sparks',x:v.x,y:v.y,num:10,col:'#ff6a4a',dir:a,spread:1.4,lo:110,hi:300,i:f.i});m.events.push({k:'fx',n:'shake',r:3.5,i:f.i});
  },
  hurt(f,src,dmg,m){
    const S=f.s;
    if(S.anger>=4||m.t-S.last<.5)return;
    S.last=m.t;S.anger++;
    rg2snd(m,f,'rw_bull_snort',f.x,f.y,.6,1+.06*S.anger);
    m.events.push({k:'fx',n:'embers',x:f.x,y:f.y-f.r*.6,num:6,col:'#ff5a3a',jit:f.r,i:f.i});
  }};

// ===== what changed, for the review page =====
REWORK.archer={
  idea:'',
  mech:'',
  look:'A bigger, brighter bow held across its front, with the next arrow on the string just before it is loosed. Arrows are thicker, with pale shafts and red feathers, so they can be seen in the air; an arrow that misses stands in the wall with its head sunk in and quivers as it strikes.',
  sound:'Its rules are untouched. Every moment now has a sound of its own to choose.',
  sounds:[
    {name:'rw_bow',when:'It looses an arrow',want:'a bowstring released: a short twang and the hiss of the arrow leaving, dry, no reverb'},
    {name:'rw_arrow_hit',when:'An arrow hits the rival',want:'an arrow thudding into something solid, short and woody'},
    {name:'rw_arrow_wall',when:'An arrow that missed sticks in the wall',want:'an arrow striking stone and lodging: a sharp tick with a short wooden quiver, quiet'},
    {name:'rw_arrow_snap',when:'The rival runs into an arrow stuck in the wall',want:'a wooden arrow shaft snapping in two'}],
  needs:[],
  weak:'The bow is a library model made thicker; its string is a thin pale line that is hard to see at fight size. Late in a long fight it looses five arrows a second, so its bow and wall sounds repeat quickly (that is the mechanic the owner marked 8; the sounds chosen should be short and quiet).'
};
REWORK.jugger={
  idea:'',
  mech:'It rolls about, then stops dead, turns its ram on where the rival is heading, lowers it and charges in a straight line at three times its speed. What it hits is thrown right across the arena. If it meets a wall instead, the wall is left cracked and it sits dazed for a second: the rival\'s chance. All its damage is the charge; its body no longer hurts at other times. Taken out: charging only the way it happened to be going, and waiting up to four seconds for the rival to cross its path.',
  look:'Steel plates riveted over its front and a steel ram that points where it faces and runs out as it lowers itself. Grit is thrown back from under it while it gathers itself. The wall it hits keeps a crack for a few seconds. No rings, lines or dust.',
  sound:'Every moment below has a new sound to choose.',
  sounds:[
    {name:'rw_jug_brace',when:'It stops and lowers its ram',want:'heavy armour settling: a low metallic clank and scrape as something very heavy braces'},
    {name:'rw_jug_charge',when:'It sets off on its charge',want:'a heavy armoured body launching: a deep rumble of weight on stone, about half a second'},
    {name:'rw_jug_hit',when:'The charge hits the rival',want:'a huge armoured impact: a deep metal-on-body slam, the heaviest hit in the game'},
    {name:'rw_jug_wall',when:'The charge hits a wall and it is left dazed',want:'a heavy iron thing crashing into a stone wall: a deep clang with stone cracking'}],
  needs:['A ram head or helmet made for it (a blunt iron ram, or a horned steel helm seen from above). It wears the Blacksmith\'s plate picture and the Urchin\'s steel spike for now.'],
  weak:'About two charges in three hit and one in three ends in the wall. It does nothing between charges, so a fight can go five or six seconds without a blow. Its armour is two pictures borrowed from other fighters.'
};
REWORK.drum={
  idea:'Now the War Drummer: it carries a real drum on the side that faces the rival, and the drum is its weapon.',
  mech:'Every beat sends one wave of sound across the floor the way the drum is facing (an arc, not a ring round it). The wave hurts once as it crosses the rival and pushes it on. Beats are counted: tap, tap, tap, then both sticks are drawn back and the fourth beat is a big one, twice as wide, further and more than twice as hard. The drum has weight: it swings round after the rival, falls behind a quick one and carries a little past, so it does not lock on. The tempo quickens: it starts at a slow march and each beat comes sooner than the last, down to a roll of more than two beats a second. Taken out: the ring that spread all round it.',
  look:'A red war drum with a pale skin and gold hoops, and two sticks that strike it in turn. The wave is a train of ripples that bend the floor as they pass, lit on the side that faces the lamp and dark on the other; the big one is gold, wider and five ripples deep.',
  sound:'Every moment below has a new sound to choose.',
  sounds:[
    {name:'rw_drum_beat',when:'An ordinary beat (three in every four)',want:'one stroke on a big war drum (a low tom or taiko), deep and short'},
    {name:'rw_drum_boom',when:'The big fourth beat',want:'both sticks on a huge bass war drum: a very deep boom that rings for about a second'},
    {name:'rw_drum_hit',when:'A wave strikes the rival',want:'a wall of air hitting a body: a dull heavy whump, no metal'}],
  needs:[],
  weak:'Fewer waves hit than before, because the drum now swings after the rival instead of following it; it makes up for that by beating faster as the fight goes on, so it is weak early and strong late. Each blow is lighter in long fights (high rungs) to pay for the quicker tempo. The wave is the one thing here drawn in code, since a wave has no model.'
};
REWORK.volcano={
  idea:'Now the Cyclops (was the Volcano): a one-eyed giant that throws boulders. New name, colour and emblem.',
  mech:'Every couple of seconds it lifts a boulder over its head and heaves it high. Its shadow is on the floor where it will land, small at first, full size as it comes down, just under a second later. Where it lands it hurts and throws the rival, and it stays: a solid rock that both fighters bounce off and that stops shots. A rock breaks up after three knocks from a fighter (each knock splits it further) or after four and a half seconds. Taken out: the floor erupting under the rival and the lava left behind.',
  look:'A real rock: in its hand, in the air (larger the higher it is, over both fighters) and standing on the floor. No cracks, glow or dotted circles on the floor.',
  sound:'Every moment below has a new sound to choose.',
  sounds:[
    {name:'rw_rock_heave',when:'It heaves a boulder into the air',want:'a giant\'s effort: a deep grunt with the whoosh of something heavy thrown'},
    {name:'rw_rock_land',when:'A boulder lands (and hurts the rival if it is under it)',want:'a boulder slamming onto a stone floor: a deep thud with grit, weighty'},
    {name:'rw_rock_bump',when:'A fighter bounces off a standing rock',want:'a hard ball knocking against a boulder: a dull stone knock, short'},
    {name:'rw_rock_break',when:'A rock breaks up',want:'a rock crumbling: stones cracking apart and clattering down, under a second'}],
  needs:[],
  weak:'About half its boulders land on the rival; the rest only get in the way. Rocks crowd a small arena: up to three stand at once. Minions (bees, soldiers) pass through the rocks; only the two fighters and plain shots are stopped. A fighter caught between a rock and a wall knocks the rock apart in under half a second. In plain fights, as on this page, it wins about three in five; against the mixed builds of a climb it is level.'
};
REWORK.jester={
  idea:'',
  mech:'It still juggles two balls that hit what they touch. Every two seconds it sets a jack-in-the-box down where it stands, three at most. A box is armed half a second later. When the rival comes close its glove springs out on a spring, punches the rival and throws it right across the arena. Nothing is random and nothing is thrown at the rival. Taken out: the caskets that bounced round the arena and burst on a fuse.',
  look:'The box is the wrapped casket it already had; out of it comes a steel spring with a red boxing glove on the end, which shudders and hangs there for a moment. No closing ring, no star on the lid.',
  sound:'Every moment below has a new sound to choose.',
  sounds:[
    {name:'rw_jball',when:'A juggling ball hits the rival',want:'a hard rubber ball thumping a body: a short bouncy thud'},
    {name:'rw_box_set',when:'It sets a jack-in-the-box down',want:'a small wooden box put down on stone with a click of its latch'},
    {name:'rw_box_pop',when:'A box springs and its glove punches the rival',want:'a jack-in-the-box going off: a metal spring boing and at once a boxing-glove punch'}],
  needs:['An open jack-in-the-box (lid up) to replace the closed casket once it has sprung.'],
  weak:'The box does not look open after it has sprung: the same closed box is drawn under the spring. About two boxes are still waiting when a fight ends. A rival that never comes near a box is only hurt by the juggling balls.'
};
REWORK.pirate={
  idea:'',
  mech:'One long cutlass that never stops swinging, like the Knight\'s sword. Every three seconds or so it rolls a powder keg across the floor towards where the rival is heading; the keg slows and bounces off the walls. A keg blows up when it reaches the rival, when the rival\'s weapon, a shot or a minion strikes it, when another keg\'s blast reaches it, or after five seconds. The blast hurts the rival and throws both fighters (the Pirate is thrown by its own powder but not hurt). Taken out: the hook, the chain and hauling itself in.',
  look:'The cutlass is longer. Kegs are real barrels with iron hoops, rolling on their sides with a fuse that spits; the blast is the game\'s real fire and leaves a burn on the floor. No chain, no dashed line.',
  sound:'Every moment below has a new sound to choose.',
  sounds:[
    {name:'rw_cutlass',when:'The cutlass cuts the rival',want:'a heavy curved blade chopping into something: a thick steel cut, heavier than a sword'},
    {name:'rw_keg_roll',when:'It sets a keg rolling',want:'a wooden barrel pushed over and rolling on stone: a short hollow rumble'},
    {name:'rw_keg_boom',when:'A keg blows up',want:'a barrel of black powder exploding: a deep boom with splintering wood'}],
  needs:[],
  weak:'Nearly every keg reaches the rival, so the kegs do about two thirds of its damage and the cutlass a third. Its own cutlass does not set a keg off (only the rival\'s things do); that was left out because it mostly wasted kegs.'
};
REWORK.wizard={
  idea:'',
  mech:'The same three spells, but in a fixed order, never at random: fire, frost, force, and round again. Each leaves from the crystal of its staff. Fire is slow and follows the rival; frost is fast and slows it; force throws it back.',
  look:'The fighter and its staff are as they were. The fireball is now real fire with a burning tail (it was a soft orange blob); the frost shard and the violet bolt are drawn crisp, without glow. As it casts, the crystal throws off embers, snow or violet splinters to match the spell.',
  sound:'Each spell has a sound as it is cast and another as it lands: six in all. It has no blow with the staff in its rules, so the staff\'s own sounds are the three casts.',
  sounds:[
    {name:'rw_cast_fire',when:'It casts the fireball',want:'a burst of flame igniting: a soft roar, short'},
    {name:'rw_cast_frost',when:'It casts the shard of frost',want:'ice forming fast: a sharp crystalline crack and hiss'},
    {name:'rw_cast_force',when:'It casts the bolt of force',want:'a heavy thrum of air pushed out, like a big staff swung: low whoomp, not electric'},
    {name:'rw_hit_fire',when:'The fireball bursts on the rival',want:'a fireball bursting: a whoosh of flame and a soft thump'},
    {name:'rw_hit_frost',when:'The frost shard hits and slows the rival',want:'ice shattering on impact: a brittle crunch'},
    {name:'rw_hit_force',when:'The bolt of force throws the rival back',want:'a hard punch of air: a deep thud that knocks something away'}],
  needs:[],
  weak:'The frost shard and the bolt of force are still shapes drawn in code (clean, bright ones). The order of spells is the only rule that changed.'
};
REWORK.cat={
  idea:'Now the Gargoyle (was the Cat): a stone creature with wings. New name, colour and emblem.',
  mech:'It flies about for a moment, then comes down and turns to stone: it stands still, plainly a grey statue, and a blow on it does a quarter of its damage. After about a second it breaks out and springs straight at where the rival is heading, stone claws out; a hit throws the rival. Then it must fly a little and perch again. All its damage is the spring. Taken out: the spare lives, and crouching until the rival happened to be in front of it.',
  look:'Stone wings behind the ball that beat as it flies and draw in while it is stone. On its perch the whole ball turns grey; it cracks just before it breaks out, and stone chips fly. Claws show at its front during the spring.',
  sound:'Every moment below has a new sound to choose.',
  sounds:[
    {name:'rw_garg_stone',when:'It comes down and turns to stone',want:'something turning to stone: a short grinding crackle of rock setting'},
    {name:'rw_garg_spring',when:'It breaks out of the stone and springs',want:'stone cracking open and one heavy leathery wingbeat'},
    {name:'rw_garg_claw',when:'Its claws hit the rival',want:'stone claws raking: a heavy scrape ending in a thud'},
    {name:'rw_garg_clink',when:'A blow lands on it while it is stone',want:'a weapon glancing off solid stone: a dull hard clink, no ring'}],
  needs:['Stone claws made for it (it uses the Urchin\'s steel spikes, tinted grey) and a plinth for it to perch on.'],
  weak:'It is stone for about half of a fight, so its fights run a little long. Most springs hit, because it aims from a standstill. The wings are a library bat wing in stone grey; they are the part most likely to be called stuck on.'
};
REWORK.crab={
  idea:'',
  mech:'It still scuttles in straight lines, and blows from behind still land on its shell. Its pincers no longer hurt whenever they touch: they are held half open, open wide when the rival is in front of it and near, and snap shut when the rival comes between them, for one big blow that throws it. After a snap they stay shut for a moment. They are still solid, so they block shots and clash with weapons. Taken out: the constant small pinches, and the pinch that slowed the rival.',
  look:'',
  sound:'Every moment below has a new sound to choose.',
  sounds:[
    {name:'rw_crab_snap',when:'The pincers snap shut on the rival',want:'a big claw snapping shut on something hard: a sharp crack and crunch'},
    {name:'rw_crab_clack',when:'The pincers snap shut on nothing',want:'two hard claws clacking together on air, dry'},
    {name:'rw_crab_shell',when:'A blow from behind lands on its shell',want:'a blow glancing off a thick shell: a hollow knock'}],
  needs:[],
  weak:'It turns to face the rival, so blows on the shell are rare (about one fight in fifteen has one). It only attacks a rival that comes to its front: against a rival that keeps away it can go many seconds without a blow. Its fights are among the longer ones, and in plain fights like the ones on this page it wins about two in five (as the Crab in the game does); with first upgrades and sizes mixed in it is level.'
};
REWORK.bull={
  idea:'Now the Minotaur (was the Bull). New name and emblem.',
  mech:'It stops and paws the ground, its horns coming round on the rival the whole time, then charges where they point; a gore throws the rival. A charge that misses into a wall leaves its horns stuck there for most of a second before it wrenches them out. Every blow it takes (four at most) makes it redder and shortens the pawing, from about a second down to a quarter. All its damage is the charge. Taken out: charging only the way it was already going, the harder gore when angry, and taking more damage while dazed.',
  look:'Bigger horns set wide on its head that swing forward as it puts its head down, and go into the wall when it misses. The ball itself turns redder with each blow, up to bright red. Chips fly from under its hoof as it paws. No marks round the rim, no steam.',
  sound:'Every moment below has a new sound to choose.',
  sounds:[
    {name:'rw_bull_paw',when:'A stroke of its hoof as it paws the ground',want:'a heavy hoof scraping a stone floor once, short'},
    {name:'rw_bull_charge',when:'It sets off on its charge',want:'a bull\'s bellow starting a run with hooves pounding, about half a second'},
    {name:'rw_bull_gore',when:'Its horns hit the rival',want:'horns goring: a heavy thud with a tearing edge'},
    {name:'rw_bull_stuck',when:'It misses and its horns go into the wall',want:'horns driving into stone: a hard crunch and a short dull ring'},
    {name:'rw_bull_free',when:'It wrenches its horns out of the wall',want:'something pulled out of stone: a grinding scrape and falling grit'},
    {name:'rw_bull_snort',when:'A blow makes it angrier (four times at most in a fight)',want:'an angry bull snorting hard through its nose'}],
  needs:[],
  weak:'About three charges in four hit, because it keeps turning as it paws. By the end of most fights it is fully red and charging almost at once. The hoof strokes come three to a second while it paws.'
};

// ---------- art ----------
// The fighter itself (a ball of painted stone and its emblem) is drawn by the game. What is here is what each of these
// ten carries and leaves in the arena: model pictures through ART (new ones baked for this pack are named rg2...),
// balls of the same stone, real fire from the effects engine. Nothing glows, nothing is dotted, no ring marks a range,
// nothing trails behind a shot. Everything draws with g, the current context, and nothing here writes to a fight.
let rg2ready=false;
function rg2setup(){
  if(rg2ready)return true;
  if(typeof ART==='undefined'||!ART||!ART.ok||!ART.register)return false;
  rg2ready=true;
  const P={rg2keg:[110,82,96,57.6,8],rg2rock:[110,86,96,57.6,8],rg2spring:[110,128,96,9.6,8],rg2bglove:[110,66,96,57.6,8],rg2drum:[110,112,96,57.6,8],
    rg2bow:[110,90,96,57.6,8],rg2arrow:[110,34,96,9.6,8],rg2wing:[110,38,96,57.6,8]};
  for(const k in P)ART.register(k,P[k]);
  ART.use('archer',['rg2bow','rg2arrow']);ART.use('jugger',['plate','spike']);ART.use('drum',['rg2drum','stick']);ART.use('volcano',['rg2rock']);
  ART.use('jester',['casket','rg2spring','rg2bglove']);ART.use('pirate',['rg2keg']);ART.use('cat',['spike','rg2wing']);ART.use('bull',['horn']);
  return true;
}
rg2setup();
const RG2_T=6.2832,RG2_KX=.64,RG2_KY=.77;                // a full turn; the way shadows fall (the lamp is top left)
const rg2now=()=>typeof NOW==='number'?NOW:0;
const rg2pic=n=>rg2setup()?ART.strip(n):null;
// a picture placed anywhere: (x,y) is where the model's origin goes, an the way it points, len the arena length of the thing
function rg2at(n,x,y,an,len,o){const T=rg2pic(n);if(!T)return false;const a=g.globalAlpha;ART.drawAt(g,T,x,y,an,len,a,o);resetInk(a);return true}
// a ball of the fighters' own painted stone (key gives the emblem), al = how solid; floor = it throws the ball's shadow
function rg2ball(key,col,x,y,r,al,floor){
  if(!rg2setup()||typeof PX!=='number')return false;
  try{const pic=ART.ball(key,col,ART.size(r*2*PX));if(!pic)return false;const a=g.globalAlpha;ART.drawBall(g,pic,x,y,r,a*al,false,!!floor);resetInk(a);return true}catch(err){return false}
}
const rg2on=m=>typeof FX!=='undefined'&&m&&!m.over;
const rg2r1=()=>Math.random()*2-1;
const rg2hash=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};
const rg2ease=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
// what a fighter's drawing remembers between frames (never the fight's own state)
const RG2_MEM=typeof WeakMap!=='undefined'?new WeakMap():null;
function rg2mem(f){if(!RG2_MEM)return {};let o=RG2_MEM.get(f);if(!o){o={};RG2_MEM.set(f,o)}return o}
// a crack in the floor: dark jagged lines spreading from (x,y) into the half-plane (nx,ny); k = how far grown, 0 to 1
function rg2crack(x,y,nx,ny,R,seed,k,al){
  const a0=Math.atan2(ny,nx),a=g.globalAlpha;
  g.lineCap='round';g.lineJoin='round';
  for(let pass=0;pass<2;pass++){
    g.beginPath();
    for(let j=0;j<6;j++){
      const an=a0+(j-2.5)*.5+(rg2hash(seed+j)-.5)*.3,b=an+(rg2hash(seed+j*3)-.5)*.8,c=b+(rg2hash(seed+j*7)-.5)*.9,l1=R*.3*k,l2=R*(.55+.2*rg2hash(seed+j*5))*k,l3=R*(.8+.3*rg2hash(seed+j*9))*k;
      const ox=pass?-.35:0,oy=pass?-.45:0;
      g.moveTo(x+ox,y+oy);g.lineTo(x+Math.cos(an)*l1+ox,y+Math.sin(an)*l1+oy);g.lineTo(x+Math.cos(b)*l2+ox,y+Math.sin(b)*l2+oy);
      if(j%2)g.lineTo(x+Math.cos(c)*l3+ox,y+Math.sin(c)*l3+oy);
    }
    g.globalAlpha=a*al*(pass?.5:.95);g.strokeStyle=pass?'#6f6a60':'#0c0b0a';g.lineWidth=pass?.45:1.7;g.stroke();
  }
  g.globalAlpha=a;
}

// ===== Archer: a bigger bow with an arrow on the string, and arrows that can be seen: in the air and standing in the walls =====
LOOKS.archer={
  crest:LOOKS.archer.crest,rest:LOOKS.archer.rest,
  under(f){                                               // arrows in the wall: the head is sunk in it (the arena is cut off at its walls), and it quivers as it strikes
    for(const q of f.s.arrows){
      if(!q.stuck)continue;
      const an=q.an+(q.age<.3?Math.sin(q.age*75)*.17*(1-q.age/.3):0),c=Math.cos(an),s=Math.sin(an);
      if(!rg2at('rg2arrow',q.x-c*23,q.y-s*23,an,29,{wide:1.2,lift:3}))p2arrow(q.x,q.y,q.an,24,false);
    }
  },
  over(f){                                                // the bow, held across its front, towards the rival; the next arrow is on the string just before it is loosed
    const a=f.aim,c=Math.cos(a),s=Math.sin(a),r=f.r;
    if(f.s.t<.22&&rg2pic('rg2bow'))rg2at('rg2arrow',f.x+c*(r-2),f.y+s*(r-2),a,25,{wide:1.2,lift:r*.4,cut:f});
    rg2at('rg2bow',f.x+c*(r+8),f.y+s*(r+8),a+1.5708,46,{cut:f,ball:f,lift:r*.4});
  },
  top(f){                                                 // arrows in flight, over both fighters
    for(const q of f.s.arrows){
      if(q.stuck)continue;
      const c=Math.cos(q.an),s=Math.sin(q.an);
      if(!rg2at('rg2arrow',q.x-c*24,q.y-s*24,q.an,27,{wide:1.25,lift:6}))p2arrow(q.x,q.y,q.an,17,true);
    }
  }};

// ===== Juggernaut: steel plates over its front and a ram; the ram runs out as it lowers itself; the wall it hits is left cracked =====
function rg2low(f){const S=f.s;return S.mode===1?rg2ease((S.w-RG2_JAIM)/.2):S.mode===2?1:0}
LOOKS.jugger={
  crest:LOOKS.jugger.crest,
  under(f){                                               // where it has run into the wall
    for(const q of f.s.cracks||[])rg2crack(q.x,q.y,q.nx,q.ny,30,q.x*.37+q.y*.21,Math.min(1,q.t/.12),q.t>4?Math.max(0,5-q.t):1);
  },
  back(f){                                                // the ram, on the side it faces: before the ball, so the ball covers where it joins
    const S=f.s,a=S.face,r=f.r,low=rg2low(f),sh=S.mode===1&&S.w>.22?Math.sin(S.w*70)*.5:0;      // it trembles as it gathers itself
    const bx=f.x+Math.cos(a)*(r*.7+sh),by=f.y+Math.sin(a)*(r*.7+sh);
    rg2at('spike',bx,by,a,r*.3+12+10*low,{lift:3,wide:1.9-.5*low});
  },
  over(f){                                                // plates riveted over its front
    const S=f.s,a=S.face;
    for(let k=-2;k<=2;k++)rg2at('plate',f.x,f.y,a+k*.44,f.r+2.2,{lift:2});
  },
  amb(f,e,m,dt){
    if(!rg2on(m)||f.gone)return;
    const S=f.s,r=f.r;
    if(S.mode===1&&S.w>.2)for(let n=FX.due(f.i,'rg2jw',14,dt);n>0;n--)FX.shards(f.x-Math.cos(S.face)*r+rg2r1()*r*.6,f.y-Math.sin(S.face)*r+rg2r1()*r*.6,1,'#8f8a80',{dir:S.face+Math.PI,spread:1.3,lo:50,hi:140,size:1.7,life:.3});      // grit thrown back from under it
    else if(S.mode===3)for(let n=FX.due(f.i,'rg2jz',7,dt);n>0;n--)FX.stars(f.x+rg2r1()*r*.9,f.y-r-4+rg2r1()*4,1,'#f0dca4',{lo:4,hi:22,size:3,life:.45});      // dazed
  },
  rest(f,m,won){
    const S=f.s;if(S.cracks)S.cracks.length=0;
    if(S.mode===2&&won)restEase(f,3.2);
    S.mode=0;S.t=9;try{rg2pace(f,m,1)}catch(err){}
  }};

// ===== War Drummer: a real drum carried on the side that faces the rival, two sticks that beat it, and the wave of each beat =====
// The wave of a beat (the owner, 2026-12-30: "a cooler more impressive kind of 3d sound wave that pulses"): a short train
// of ripples running across the floor, like rings on water seen from above. It is drawn in thin strips from its front
// to its tail. Each strip knows which way the surface slopes there: the floor's own bricks are drawn again inside it,
// shifted the way that slope would bend them, so the stones are seen to swell and bend as the wave passes; a slope
// that faces the lamp (top left) is lit and one that faces away is in shadow. The first ripple is the tallest and the
// ones behind it die away; the whole train sinks as it nears the end of its reach.
function rg2wave(q,al){
  const a0=g.globalAlpha,k=Math.max(0,1-q.d/q.max),amp=(q.big?1.35:1.15)*(.3+.7*k)*al;
  if(amp<=.02)return;
  const N=q.big?20:12,FL=typeof FLOOR!=='undefined'?FLOOR:null,gap=q.big?15:12.5,crests=q.big?4:3,PER=6,M=crests*PER;
  const front=q.d+gap*.5,tail=Math.max(6,front-crests*gap);
  const ring=(r,i)=>{const an=q.an-q.half+2*q.half*i/N;return [q.x+Math.cos(an)*r,q.y+Math.sin(an)*r]};
  for(let j=0;j<M;j++){
    const u0=j/PER,u1=(j+1)/PER,r0=front-u0*gap,r1=front-u1*gap;if(r1<tail)break;
    const um=(u0+u1)/2,env=amp*Math.pow(.66,Math.floor(um))*Math.min(1,um*3,(crests-um)*2),sl=Math.sin(6.2832*um)*env;      // sl>0: this strip slopes down towards the front
    if(FL&&Math.abs(sl)>.04){
      g.save();g.beginPath();for(let i=1;i<N;i++){const p=ring(r0+.3,i);g.lineTo(p[0],p[1])}for(let i=N-1;i>=1;i--){const p=ring(r1-.3,i);g.lineTo(p[0],p[1])}g.closePath();g.clip();      // (not its two ends, where it thins away)
      const sc=1-Math.max(-.16,Math.min(.16,.13*sl));
      g.translate(q.x,q.y);g.scale(sc,sc);g.translate(-q.x,-q.y);g.globalAlpha=a0*Math.min(1,env*2.2);g.drawImage(FL,0,0,AW,AW);g.restore();
    }
    for(let i=0;i<N;i++){
      const an=q.an-q.half+2*q.half*(i+.5)/N,ends=Math.min(1,Math.sin(Math.PI*(i+.5)/N)*2.2),L=-(Math.cos(an)*RG2_KX+Math.sin(an)*RG2_KY)*sl*ends;
      if(Math.abs(L)<.03)continue;
      const p1=ring(r0+.25,i),p2=ring(r0+.25,i+1),p3=ring(r1-.25,i+1),p4=ring(r1-.25,i);
      g.beginPath();g.moveTo(p1[0],p1[1]);g.lineTo(p2[0],p2[1]);g.lineTo(p3[0],p3[1]);g.lineTo(p4[0],p4[1]);g.closePath();
      g.fillStyle=L>0?(q.big?'#ffe7a2':'#fff6e2'):'#030509';g.globalAlpha=a0*Math.min(.8,Math.abs(L)*(L>0?.62:.7));g.fill();
    }
  }
  g.globalAlpha=a0;
}
LOOKS.drum={
  crest:LOOKS.drum.crest,
  under(f){for(const q of f.s.waves||[])rg2wave(q,1)},
  back(f){                                                // the drum: before the ball, which covers its near edge
    const S=f.s,a=S.face,r=f.r;
    rg2at('rg2drum',f.x+Math.cos(a)*(r+9.5),f.y+Math.sin(a)*(r+9.5),a-1.5708,25,{lift:4});
  },
  over(f,m){                                              // the sticks: they strike the skin in turn; before a big beat both are raised, and both come down
    const S=f.s,a=S.face,r=f.r,cd=S.cd||FIGHTERS.drum.cd/(f.spdMul||1),since=Math.max(0,cd-S.t),al=g.globalAlpha;
    const big=(S.n+1)%4===0,wasBig=S.n>0&&S.n%4===0,hx=f.x+Math.cos(a)*(r+8),hy=f.y+Math.sin(a)*(r+8);
    for(let k=0;k<2;k++){
      const sd=k?1:-1,next=big||k===S.n%2,last=wasBig||k!==S.n%2;
      let u=1;                                            // how high the stick's head is: 1 raised, 0 on the skin
      if(next&&S.t<.12)u=Math.max(0,S.t)/.12;
      else if(last&&S.n>0&&since<.3){const q=Math.max(0,(since-.05)/.25);u=1-(1-q)*(1-q)}
      if(big&&S.t>=.12)u=1+.5*rg2ease(1-(S.t-.12)/.4);    // both drawn right back before the big one
      const ga=a+sd*.95,gx=f.x+Math.cos(ga)*r*.9,gy=f.y+Math.sin(ga)*r*.9;      // the hand, on its rim
      const dx=hx-Math.sin(a)*sd*2.2,dy=hy+Math.cos(a)*sd*2.2;                  // its head on the skin
      const ua=a+sd*(1.15+.25*(u-1)),ux=gx+Math.cos(ua)*13,uy=gy+Math.sin(ua)*13;      // its head raised: swung out to the side
      const tx=dx+(ux-dx)*Math.min(1.5,u),ty=dy+(uy-dy)*Math.min(1.5,u);
      if(!rg2at('stick',gx,gy,Math.atan2(ty-gy,tx-gx),Math.hypot(tx-gx,ty-gy)*1.08,{wide:1.6,lift:1.5+7*Math.min(1,u)})){g.strokeStyle='#c9a877';g.lineWidth=1.5;g.beginPath();g.moveTo(gx,gy);g.lineTo(tx,ty);g.stroke()}
    }
    g.globalAlpha=al;
  },
  rest(f,m,won){
    const S=f.s,Q=S.waves;if(!Q)return;
    if(!won){Q.length=0;return}
    for(let i=Q.length-1;i>=0;i--){Q[i].d+=205*DT;if(Q[i].d>Q[i].max)Q.splice(i,1)}
    if(S.t<.3)S.t=.3;
  }};

// ===== Cyclops: the boulder in its hand, in the air, and standing where it fell =====
function rg2rock(x,y,r,seed,o){return rg2at('rg2rock',x,y,seed,r*2.35,o)}
function rg2rockShadow(x,y,r,seed,al){
  const T=rg2pic('rg2rock'),a=g.globalAlpha;
  g.globalAlpha=a*al;
  if(T){const w=r*2.35*T.fw/T.rp,h=r*2.35*T.fh/T.rp;g.save();g.translate(x,y);g.rotate(seed);g.drawImage(T.sh,0,0,T.fw,T.fh,-w*.5,-h*.5,w,h);g.restore()}
  else{g.fillStyle='#000';g.beginPath();g.ellipse(x,y,r,r*.85,0,0,RG2_T);g.fill()}
  g.globalAlpha=a;
}
LOOKS.volcano={
  crest(fg,bg){plainCrest(fg,bg)},
  under(f,m){
    const al=g.globalAlpha;
    for(const q of f.s.rocks||[]){
      const seed=q.id*2.4+.6;
      if(q.air){const u=Math.min(1,q.t/RG2_FLY);rg2rockShadow(q.x+RG2_KX*8*(1-u),q.y+RG2_KY*8*(1-u),q.r*(.55+.5*u),seed,.14+.5*u*u);continue}      // its shadow, where it will land: small and faint, then full and dark
      const life=4.5+(f.sig||0),k=q.t<.1?1.18-1.8*q.t:1,gone=q.t>life-.25?Math.max(0,(life-q.t)/.25):1;
      g.globalAlpha=al*gone;
      if(!rg2rock(q.x,q.y,q.r*k,seed,{lift:5})){g.fillStyle='#7d7a72';g.beginPath();g.arc(q.x,q.y,q.r,0,RG2_T);g.fill()}
      for(let j=0;j<Math.min(2,q.n);j++){                 // each knock it has taken has split it further (the third breaks it)
        const an=seed*3+j*2.1,c=Math.cos(an),s=Math.sin(an),R=q.r*.8;
        g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(q.x-c*R,q.y-s*R);g.lineTo(q.x-c*R*.3-s*2.5,q.y-s*R*.3+c*2.5);g.lineTo(q.x+c*R*.2+s*1.5,q.y+s*R*.2-c*1.5);g.lineTo(q.x+c*R,q.y+s*R);
        g.strokeStyle='#14110e';g.lineWidth=1.5;g.stroke();
      }
      g.globalAlpha=al;
    }
  },
  over(f,m){                                              // the next boulder: in its hand, then swung up over its head
    const S=f.s,cd=FIGHTERS.volcano.cd/(f.spdMul||1),r=f.r,a=f.aim+1.2,rr=13+2*(f.sig||0);
    const hx=f.x+Math.cos(a)*(r+4),hy=f.y+Math.sin(a)*(r+4);
    if(S.lift>0){
      const u=rg2ease(1-S.lift/RG2_LIFT),x=hx+(f.x-hx)*u,y=hy+(f.y-r*.25-hy)*u;
      rg2rock(x,y,rr*(.5+.5*u),S.n*2.4+.6,{lift:4+10*u,ball:u<.5?f:null});
    }else if(S.t<cd*.55)rg2rock(hx,hy,rr*.5*rg2ease(Math.min(1,(cd*.55-S.t)/.2)),S.n*2.4+.6,{lift:4,ball:f});
  },
  top(f,m){                                               // boulders in the air, over everything: larger the higher they are
    for(const q of f.s.rocks||[]){
      if(!q.air)continue;
      const u=Math.min(1,q.t/RG2_FLY),h=Math.sin(u*Math.PI)*62,x=q.x0+(q.x-q.x0)*u,y=q.y0-f.r*.25+(q.y-q.y0+f.r*.25)*u-h*.6;
      rg2rock(x,y,q.r*(1+h/85),q.id*2.4+.6+u*2.2,{flat:true});
    }
  },
  rest(f,m,won,t){
    const S=f.s,Q=S.rocks;S.lift=0;if(S.t<.6)S.t=.6;
    if(!Q)return;
    if(!won){Q.length=0;return}
    for(let i=Q.length-1;i>=0;i--){const q=Q[i];if(q.air||t>.35)Q.splice(i,1);else q.t=Math.max(q.t,4.5+(f.sig||0)-.25+t*.7)}
  }};

// ===== Jester: the boxes it has set down, and the glove on its spring =====
LOOKS.jester={
  crest:LOOKS.jester.crest,
  arm:LOOKS.jester.arm,
  under(f){                                               // boxes waiting on the floor
    const al=g.globalAlpha;
    for(const q of f.s.boxes||[]){
      const k=q.t<.25?.6+.4*rg2ease(q.t/.25):1;
      if(q.pop>.75)g.globalAlpha=al*Math.max(0,(1-q.pop)/.25);
      if(!rg2at('casket',q.x,q.y,0,17*k,{lift:2})){g.fillStyle='#8f2732';g.fillRect(q.x-7,q.y-6,14,12);g.fillStyle='#c9a45c';g.fillRect(q.x-1.2,q.y-6,2.4,12)}
      g.globalAlpha=al;
    }
  },
  top(f){                                                 // sprung: the spring shoots out with the glove on its end, shudders, and hangs there
    const al=g.globalAlpha;
    for(const q of f.s.boxes||[]){
      if(!q.pop)continue;
      const t=q.pop,out=t<.06?t/.06:1,L=Math.max(5,(q.len+5)*out*(1+.28*Math.exp(-t*7)*Math.cos(t*38))),c=Math.cos(q.an),s=Math.sin(q.an);
      const sway=t>.1?Math.sin(t*16)*.12*Math.exp(-t*2.2):0,an=q.an+sway;
      if(t>.75)g.globalAlpha=al*Math.max(0,(1-t)/.25);
      rg2at('rg2spring',q.x,q.y,an,L,{wide:Math.min(2.4,9/L),lift:3,snap:true});
      rg2at('rg2bglove',q.x+Math.cos(an)*(L+5),q.y+Math.sin(an)*(L+5),an,20,{lift:5});
      g.globalAlpha=al;
    }
  },
  rest(f,m,won){
    const B=f.s.boxes;if(!B)return;
    if(!won){B.length=0;return}
    for(let i=B.length-1;i>=0;i--){const q=B[i];if(!q.pop)q.pop=.75;q.pop+=DT;if(q.pop>1)B.splice(i,1)}
  }};

// ===== Pirate: the cutlass is its arm's picture (brawl-art.js); the kegs roll on their sides, fuses burning =====
LOOKS.pirate={
  crest:LOOKS.pirate.crest,
  arm:LOOKS.pirate.arm,
  under(f){
    for(const q of f.s.kegs||[]){
      const an=Math.atan2(q.vy,q.vx)+1.5708,k=q.t<.15?.7+.3*q.t/.15:1,rock=Math.sin(q.roll*.25)*.05;
      if(!rg2at('rg2keg',q.x,q.y,an+rock,18.5*k,{lift:2.5})){g.fillStyle='#8a5a2e';g.beginPath();g.arc(q.x,q.y,RG2_KEG,0,RG2_T);g.fill()}
    }
  },
  amb(f,e,m,dt){                                          // the fuse spits
    if(!rg2on(m))return;
    for(const q of f.s.kegs||[]){
      const an=Math.atan2(q.vy,q.vx)+1.5708,x=q.x+Math.cos(an)*8,y=q.y+Math.sin(an)*8;
      for(let n=FX.due(f.i,'rg2kf',q.lit||q.t>RG2_FUSE-1?30:11,dt);n>0;n--)FX.sparks(x,y,1,'#ffd76a',{lo:20,hi:80,life:.2,size:1});
    }
  },
  rest(f,m,won,t){const K=f.s.kegs;if(K&&(!won||t>.3))K.length=0}};

// ===== Wizard: the fighter and its staff are the game's; the three spells are drawn so that each is its own thing =====
LOOKS.wizard={...LOOKS.wizard,
  top(f){
    const t=rg2now();
    for(const q of f.s.spells||[]){
      const sp=Math.hypot(q.vx,q.vy)||1,ux=q.vx/sp,uy=q.vy/sp;
      if(q.fire){                                         // the fireball: real fire, and its tail burning out behind it
        let ok=false;
        if(typeof FX!=='undefined'&&FX.flame){
          for(let k=3;k>=1;k--)FX.flame(g,q.x-ux*k*5.5,q.y-uy*k*5.5,q.r*(1.25-.22*k),Math.min(.9,.3+.17*k+.06*Math.sin(t*23+k)),k*1.9+Math.floor(t*10)*1.3);
          ok=FX.flame(g,q.x,q.y,q.r*1.55,.16+.06*Math.sin(t*31),Math.floor(t*12)*2.1);
        }
        if(!ok){g.fillStyle='#ff8a2c';g.beginPath();g.arc(q.x,q.y,q.r*.8,0,RG2_T);g.fill()}
      }else if(q.push){                                   // the bolt of force: a hard violet star, turning as it flies
        g.save();g.translate(q.x,q.y);g.rotate(q.t*14);
        g.beginPath();for(let k=0;k<8;k++){const a=k/8*RG2_T,d=k%2?q.r*.5:q.r*1.4;g.lineTo(Math.cos(a)*d,Math.sin(a)*d)}g.closePath();
        g.fillStyle='#a98bff';g.fill();g.strokeStyle='rgba(30,18,66,.9)';g.lineWidth=1;g.lineJoin='round';g.stroke();
        g.restore();
        g.fillStyle='#f4eeff';g.beginPath();g.arc(q.x,q.y,q.r*.4,0,RG2_T);g.fill();
      }else{                                              // the shard of frost: a long pale splinter of ice
        g.beginPath();g.moveTo(q.x+ux*11,q.y+uy*11);g.lineTo(q.x-uy*3.6,q.y+ux*3.6);g.lineTo(q.x-ux*10,q.y-uy*10);g.lineTo(q.x+uy*3.6,q.y-ux*3.6);g.closePath();
        g.fillStyle='#d9f3ff';g.fill();g.strokeStyle='rgba(20,44,66,.9)';g.lineWidth=1;g.lineJoin='round';g.stroke();
        g.beginPath();g.moveTo(q.x+ux*11,q.y+uy*11);g.lineTo(q.x-uy*3.6,q.y+ux*3.6);g.lineTo(q.x-ux*10,q.y-uy*10);g.closePath();g.fillStyle='#8fc9ea';g.fill();
        g.strokeStyle='#ffffff';g.lineWidth=.8;g.beginPath();g.moveTo(q.x+ux*9,q.y+uy*9);g.lineTo(q.x-ux*8,q.y-uy*8);g.stroke();
      }
    }
  },
  amb(f,e,m,dt){
    if(!rg2on(m))return;
    const a=f.aim+.9,S=f.s,x=f.x+Math.cos(a)*(f.r+20),y=f.y+Math.sin(a)*(f.r+20),k=((S.n||0)+2)%3;      // k: the spell just cast
    if(S.cast<.12){                                       // the crystal answers with the spell's own stuff as it casts
      if(k===0)for(let n=FX.due(f.i,'rg2c0',70,dt);n>0;n--)FX.embers(x,y,1,Math.random()<.4?'#ffd27a':'#ff8a3a',{life:.4,lo:10,hi:50});
      else if(k===1)for(let n=FX.due(f.i,'rg2c1',70,dt);n>0;n--)FX.flakes(x+rg2r1()*4,y+rg2r1()*4,1,'#dff6ff',{life:.45,lo:10,hi:50});
      else for(let n=FX.due(f.i,'rg2c2',60,dt);n>0;n--)FX.shards(x,y,1,'#c9b8ff',{lo:40,hi:110,size:1.8,life:.3});
    }
    for(let n=FX.due(f.i,'wc',2,dt);n>0;n--)FX.stars(x,y,1,'#7fe7ff',{lo:0,hi:8,size:3,life:.35});
    for(const q of S.spells||[]){
      if(q.fire)for(let n=FX.due(f.i,'wf',14,dt);n>0;n--)FX.embers(q.x+rg2r1()*q.r*.5,q.y+rg2r1()*q.r*.5,1,Math.random()<.4?'#ffd27a':'#ff8a3a',{life:.4,lo:2,hi:16});
      else if(!q.push)for(let n=FX.due(f.i,'wi',12,dt);n>0;n--)FX.flakes(q.x+rg2r1()*4,q.y+rg2r1()*4,1,'#dff6ff',{life:.4,lo:2,hi:14});
    }
  }};

// ===== Gargoyle: stone wings behind it; the whole of it turns to grey stone on its perch; stone claws out in front as it springs =====
const RG2_STONE='#8f918c';
LOOKS.cat={
  crest(fg,bg){plainCrest(fg,bg)},
  back(f){                                                // stone wings: spread behind it as it flies, swept in for the spring, drawn in while it is stone
    const S=f.s,r=f.r,a=S.mode===2||S.mode===1?S.an:Math.atan2(f.vy,f.vx),M=rg2mem(f);
    if(M.wa===undefined)M.wa=a;
    let d=a-M.wa;d=Math.atan2(Math.sin(d),Math.cos(d));M.wa+=d*.25;      // they come round to its heading, not all at once
    const fold=S.stone||0,leap=S.mode===3?1:0,beat=fold>0?0:Math.sin(rg2now()*(leap?24:8)+f.i);
    const bx=f.x-Math.cos(M.wa)*r*(.62+.2*leap),by=f.y-Math.sin(M.wa)*r*(.62+.2*leap);
    rg2at('rg2wing',bx,by,M.wa+1.5708,r*(4.6-1.3*fold-.8*leap)+1.5*beat,{lift:6,wide:1.25+.3*leap+.12*beat,tint:'#b9bbb5'});
  },
  over(f){
    const S=f.s,r=f.r;
    if(S.stone>0)rg2ball('cat',RG2_STONE,f.x,f.y,r,Math.min(1,S.stone));      // it is stone: the same ball in grey
    if(S.mode===2&&S.t<.3){                               // about to break out: thin cracks run in from its rim
      const k=1-S.t/.3,al=g.globalAlpha;
      g.save();g.beginPath();g.arc(f.x,f.y,r*.97,0,RG2_T);g.clip();
      g.lineCap='round';g.lineJoin='round';g.beginPath();
      for(let j=0;j<4;j++){
        const a0=j*1.57+.6+f.i,c=Math.cos(a0),sn=Math.sin(a0),L=r*(.45+.25*rg2hash(j+f.i*3))*k;
        g.moveTo(f.x+c*r,f.y+sn*r);g.lineTo(f.x+c*(r-L*.45)-sn*2.4,f.y+sn*(r-L*.45)+c*2.4);g.lineTo(f.x+c*(r-L*.75)+sn*1.6,f.y+sn*(r-L*.75)-c*1.6);g.lineTo(f.x+c*(r-L),f.y+sn*(r-L));
      }
      g.strokeStyle='#171512';g.lineWidth=1.1;g.stroke();
      g.restore();g.globalAlpha=al;
    }
    if(S.mode===3){                                       // the claws
      const a=Math.atan2(f.vy,f.vx),out=Math.min(1,(RG2_GLEAP-S.leap)/.07);
      for(const sd of [-1,1])for(let k=0;k<3;k++){
        const an=a+sd*(.2+k*.2),b=r*.86;
        rg2at('spike',f.x+Math.cos(an)*b,f.y+Math.sin(an)*b,an-sd*.12,r*.14+(8.5-k*1.2)*out,{lift:3,snap:true,wide:.8,tint:'#c9cbc4'});
      }
    }
  },
  amb(f,e,m,dt){
    if(!rg2on(m)||f.gone)return;
    const S=f.s,r=f.r;
    if(S.mode===1)for(let n=FX.due(f.i,'rg2gs',10,dt);n>0;n--)FX.shards(f.x+rg2r1()*r,f.y+rg2r1()*r,1,'#a9aba6',{lo:10,hi:50,size:1.5,life:.3});
  },
  rest(f,m,won){
    const S=f.s;
    if(S.mode===3&&won)restEase(f,1+1.8*Math.min(1,S.leap/.2));
    S.mode=0;S.t=9;S.leap=0;S.stone=Math.max(0,(S.stone||0)-DT/.2);try{rg2pace(f,m,1)}catch(err){}
  }};

// ===== Crab: its look is the game's, untouched (its pincers are its arms' picture, so they open and snap as the rules move them) =====
LOOKS.crab={...LOOKS.crab,
  rest(f,m,won){
    const S=f.s;S.clang=0;S.snap=0;S.shut=0;S.open=0;
    if(!won)return;
    S.gape+=(RG2_REST-S.gape)*.2;let side=-1;for(const o of f.arms)if(!o.extra){o.a=side*S.gape;side=1}
    const rate=3*DT*(f.spdMul||1);let d=f.aim-S.face;d=Math.atan2(Math.sin(d),Math.cos(d));
    S.face+=Math.max(-rate,Math.min(rate,d));f.ang=S.face;
  }};

// ===== Minotaur: big horns on the side it faces; it reddens with every blow; horns sunk in the wall when it misses =====
const RG2_RAGE='#e0261c';
LOOKS.bull={
  crest:LOOKS.bull.crest,
  back(f){
    const S=f.s,r=f.r,x=f.x,y=f.y,M=rg2mem(f);
    const down=S.mode===2?Math.min(1,S.run/.1):S.mode===1?.6*rg2ease(S.w/.15):S.mode===3?1:0;      // head down: the horns swing forward and together
    const tug=S.mode===3?Math.sin(rg2now()*24)*.05*Math.min(1,S.t/.3):0,a=S.face+tug;
    const paw=S.mode===1?Math.sin(S.w/.3*RG2_T)*1.2:0;      // it rocks back and forth as it paws
    for(const sd of [-1,1]){
      const b=[x+Math.cos(a+sd*(1.2-.3*down))*r*.82-Math.cos(a)*paw,y+Math.sin(a+sd*(1.2-.3*down))*r*.82-Math.sin(a)*paw];
      const tp=[x+Math.cos(a+sd*(.62-.3*down))*(r+13+8*down)-Math.cos(a)*paw,y+Math.sin(a+sd*(.62-.3*down))*(r+13+8*down)-Math.sin(a)*paw];
      rg2at('horn',b[0],b[1],Math.atan2(tp[1]-b[1],tp[0]-b[0]),Math.hypot(tp[0]-b[0],tp[1]-b[1]),{flip:sd>0,lift:3,wide:1.05});
    }
  },
  over(f){                                                // its anger: the same ball, redder with every blow it has taken
    const S=f.s;
    if(S.anger>0)rg2ball('bull',RG2_RAGE,f.x,f.y,f.r,Math.min(.92,S.anger*.23));
  },
  amb(f,e,m,dt){
    if(!rg2on(m)||f.gone)return;
    const S=f.s,r=f.r;
    if(S.anger>=3)for(let n=FX.due(f.i,'rg2ba',1.5*(S.anger-2),dt);n>0;n--){const a=Math.random()*RG2_T;FX.embers(f.x+Math.cos(a)*r,f.y+Math.sin(a)*r,1,'#ff5a3a',{life:.5})}
  },
  rest(f,m,won){
    const S=f.s;S.gore=0;
    if(S.mode===2&&won)restEase(f,2.9);
    S.mode=0;S.t=9;S.wall=null;try{rg2pace(f,m,1)}catch(err){}
  }};

// ----- the three new characters' emblems (game-icons.net, CC BY 3.0: gargoyle by Delapouite, cyclops and minotaur by Lorc) -----
if(typeof EMBLEMS!=='undefined')EMBLEMS.cat={n:'gargoyle',by:'delapouite',k:1.003,x:0,y:0,d:'m136.6 28.1l45.9 57.31c.4.42.5.48.9.5c14.3-4.99 24.8-22.15 29.8-35.94zm238.8 0l-76.6 21.87c4.1 10.62 17.6 34.33 29.8 35.94c.4 0 .5-.1.9-.5zM97.27 44.18C82.9 68.72 65.8 84.24 39 98.2C25 127.7 21.2 165 24.9 198.7c3 26.9 11.1 51.3 20.8 67.2c.7-2.4 1.4-4.5 2-7.2c2.1-9.2 3.8-19.3 6.7-27.8c1.5-4.2 3.1-8.2 6.6-11.7c3.5-3.6 10.5-5.6 15.8-3.7c5.4 1.9 9.1 5.5 13.3 10.7c1 1.3 2.18 3 3.28 4.6c6.72-17.9 14.22-29.3 24.02-35.7c6.3-4.1 13.9-5.4 20.7-3.9c5.1 1 9.6 3.4 13.8 6.5c10.2-7.1 23-11.3 36.1-14c-7-8.6-13.9-17-21.6-24.9l3.9-23.4c-17.4-9.2-34.8-19.4-52.6-30.8c1.8 7.2 3.1 14.6 3.3 22.3c.5 16.4-4.2 33.9-18.1 50.6l-13.8-11.6c11.3-13.5 14.3-25.6 13.9-38.4c-.2-8.6-2.3-17.6-5.1-26.9c-13.18 13.1-33.69 31.7-49.9 32.1v-18c19.88-6.2 33.53-23.24 47.63-37.36l5.27-5.22l6.1 4.09c23.2 15.46 44.8 28.99 66.4 40.49l2.6-15.5c-29.7-14.7-58.8-33.46-78.73-57.02m317.43 0c-19.9 23.56-49 42.32-78.7 57.02l2.6 15.5c21.6-11.5 43.2-25.02 66.4-40.49l6.1-4.09l5.3 5.22c10.2 9.63 34.1 36.76 47.6 37.36v18c-21.7-2.9-36.1-18.3-49.9-32.1c-2.8 9.3-4.9 18.3-5.1 26.9c-.4 12.8 2.6 24.9 13.9 38.4l-13.8 11.6c-13.9-16.6-18.6-34.2-18.1-50.6c.2-7.7 1.5-15.1 3.3-22.3c-17.8 11.4-35.2 21.6-52.6 30.8l3.9 23.4c-8.1 8.2-15.6 17.5-21.6 24.9c13.1 2.7 25.9 6.9 36.1 14c4.2-3.1 8.7-5.5 13.8-6.5c6.8-1.5 14.4-.2 20.7 4c9.8 6.3 17.3 17.7 24 35.6c1.1-1.6 2.3-3.3 3.3-4.6c4.2-5.2 7.9-8.8 13.2-10.7c5.4-1.9 12.4.1 15.9 3.7c3.5 3.5 5.1 7.5 6.6 11.7c2.9 8.5 4.6 18.6 6.7 27.8c.6 2.7 1.3 4.8 2 7.2c9.7-15.9 17.8-40.3 20.8-67.2c3.7-33.7-.1-71-14.1-100.5c-26.8-13.96-43.9-29.48-58.3-54.02M247 55.23l-18.1 4.51c-4.3 9.23-10.2 18.75-16 25.72c-5.5 6.58-11.5 12.34-18.7 15.84l-8.6 51.6c12.4 13.7 22 27 33 39.2l17.1-21.4H247v-11.9c-15.7-3.5-28.7-8.9-43.1-16.1l8.2-16c12.6 6.3 29 14.7 43.9 15c16.2-2.4 29.3-7.7 43.9-15l8.2 16c-14.1 6.4-28 13.3-43.1 16.1v11.9h11.3l17.1 21.4c11.5-12.4 22.2-27.2 33-39.2l-8.6-51.6c-7.2-3.5-13.2-9.26-18.7-15.84c-6.8-8.5-11.9-16.85-16-25.72L265 55.23V91.7h-18zm-2.7 133.47l-13 16.3c2.2 2.4 6.6 4.6 8.7 5.7h32c4.1-2.6 5.6-3.1 8.7-5.7l-13-16.3zm-43.1 10.9c-15.7 3.1-40.3 10.5-48.1 22.4c4.7 33.5 17.6 65.7 31.4 90.6l33.2 132.8l-19.7 29.5l28-9.4l21 18.4v-39.1l-32-128c-3.2-19.9-1.3-45.6-13.4-58.7l12.8-12.8c17 17.1 18.6 43.8 18.6 61.4h46c0-17.6 1.6-44.3 18.6-61.4l12.8 12.8c-11.4 16.7-13.4 39-13.4 58.7l-32 128v39.1l21-18.4l28 9.4l-19.7-29.5l33.2-132.8c12.5-30.5 30.1-62 31.4-90.6c-13.7-14.7-31.9-19.8-48.1-22.4c-6.2 7.2-12.3 13.9-18.4 19.2c-6.1 5.2-11.9 9.9-20.4 9.9h-32c-8.5 0-14.3-4.7-20.4-9.9c-6.1-5.3-12.2-12-18.4-19.2M148 277.3c-10.1 6.9-29.1 16.4-28.9 26.4c7.9 47.7 33.3 87.6 47.3 101.6l9.6 9.7l-52.7 21.1l32.2 1l-9.8 22.8l29.6-8.3l9.8 10.2l13.2-19.8l-30.8-123.2c-6.8-13.6-13.8-27.4-19.5-41.5m216 0c-5.7 14.1-12.7 27.9-19.5 41.5L313.7 442l13.2 19.8l9.8-10.2l29.6 8.3l-9.8-22.8l32.2-1L336 415l9.6-9.7c14-14 39.4-53.9 47.3-101.6c-3-12-18.4-21.5-28.9-26.4m-128.5 47.4l20.5 81.9l20.5-81.9z'};
if(typeof EMBLEMS!=='undefined')EMBLEMS.volcano={n:'cyclops',by:'lorc',k:0.965,x:-0.005,y:-0.001,d:'M257.943 19.56c-48.746 0-93.137 25.71-125.85 68.436C101.82 127.54 81.96 181.56 79.167 241.744c4.252-7.944 11.468-13.637 21.397-13.637c-14.08 20.83-16.54 41.658 0 62.487c-9.812 0-16.714-4.63-20.91-11.365c4.14 56.884 23.546 107.807 52.44 145.547c32.713 42.728 77.104 68.44 125.85 68.44c48.747 0 93.137-25.712 125.85-68.44c28.806-37.625 48.187-88.35 52.406-145.027c-4.225 6.453-11.028 10.844-20.587 10.844c16.54-20.83 14.08-41.658 0-62.487c9.685 0 16.79 5.416 21.078 13.055c-2.892-59.95-22.72-113.75-52.897-153.166C351.08 45.27 306.69 19.56 257.943 19.56m.057 80.944c69.594 0 128.227 46.16 149.412 109.76C317.6 99.23 196.635 100.256 107.318 213.05C127.71 148.043 187.42 100.503 258 100.503zm3.053 49.658c53.01 0 104.59 36.343 142.87 105.04c.65 1.066.575.917.768 1.198l1.624 1.473v6.533l-2.177 3.983l-.016.026c-38.297 68.92-89.963 105.374-143.06 105.373c-53.096-.002-104.763-36.455-143.064-105.37l.295.494c-.437-.685-.244-.513-.444-.955l-4.475-3.972l4.605-8.418l.013-.03c38.3-68.92 89.968-105.377 143.065-105.378zm0 18.69c-43.918 0-89.205 29.812-125.182 93.123c16.145 28.407 34.167 50.05 53.095 65.302c-9.445-13.807-14.977-30.503-14.977-48.494c0-47.502 38.51-86.01 86.012-86.01a85.9 85.9 0 0 1 28.555 4.86c-19.658 2.195-34.944 18.86-34.944 39.103c0 .963.05 1.914.117 2.86c-25.64 4.19-45.354 26.554-45.354 53.336c0 29.742 24.312 54.054 54.055 54.054s54.054-24.312 54.054-54.054a53.6 53.6 0 0 0-4.578-21.688c12.173-6.693 20.424-19.635 20.424-34.508a40 40 0 0 0-.326-4.978a85.6 85.6 0 0 1 14.008 47.025c0 19.657-6.607 37.763-17.703 52.248c20.696-15.367 40.42-38.227 57.935-69.05c-35.977-63.316-81.27-93.13-125.19-93.128zm1.375 88.718c19.642 0 35.365 15.72 35.365 35.362a35.225 35.225 0 0 1-35.365 35.365a35.225 35.225 0 0 1-35.365-35.365c0-19.642 15.722-35.362 35.365-35.362m-155.742 52.426c89.507 113.245 211.43 113.973 301.36 2.23C387.327 376.658 328.18 423.097 258 423.097c-71.007 0-131.28-47.486-151.314-113.102z'};
if(typeof EMBLEMS!=='undefined')EMBLEMS.bull={n:'minotaur',by:'lorc',k:0.986,x:-0.005,y:0.015,d:'M110 18.906c-3.766 9.014-2.938 15.91-2.938 28.032c0 26.995 24.076 48.413 52.563 52.562c19.28 2.807 39.315 4.758 59.594 5.813c-8.56 7.39-13.907 18.092-13.907 35.124c0 17.576 6.436 37.856 16.562 52.97c10.126 15.112 23.233 24.374 36.03 24.374c12.8 0 25.906-9.26 36.033-24.374c10.126-15.113 16.562-35.392 16.562-52.97c0-17.186-5.43-27.946-14.125-35.342c19.053-1.09 37.854-2.952 56-5.594c28.487-4.147 51.47-23.72 52.563-52.563c.368-9.723-1.637-18.74-2.938-28.03c-2.943 27.71-26.205 45.69-54.313 49.656c-59.833 8.443-123.54 8.443-183.375 0c-28.107-3.966-51.37-21.945-54.312-49.657zm79.78 99.313c-248.928 7.213-200.628 194.293-22.124 242.5c40.812-39.456-6.55-101.937-43.72-57.033c-23.22-43.474-20.674-82.77 4.5-95.03c48.72 27.067 83.566 88.52 86.126 148.405c-33.595 23.148-59.625 63.032-59.625 63.032l26.344 38.78l-41.31 23.5h82.124c-40.513-40.52-11.77-86.093 36.22-86.093c48.645 0 74.12 48.22 36.248 86.095h81.282l-40.47-23.5l26.345-38.78s-26.458-40.502-60.44-63.564c2.744-59.716 37.52-120.887 86.095-147.874c25.176 12.262 27.722 51.557 4.5 95.03c-37.168-44.903-84.53 17.578-43.72 57.033c178.5-48.206 226.788-235.28-22.124-242.5c2.054 6.73 3.158 14.17 3.158 22.218c0 21.95-7.423 45.024-19.72 63.375c-12.295 18.35-30.17 32.656-51.562 32.656s-39.266-14.306-51.562-32.657c-12.296-18.352-19.72-41.426-19.72-63.375c0-8.048 1.105-15.488 3.157-22.22z'};
