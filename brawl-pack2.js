// Second pack of fighter classes for Duel King. Each class adds a row to FIGHTERS, a block to BEHAVE and its art to LOOKS.
// The first half is pure simulation (it loads in Node with only brawl-sim.js before it); the second half is drawing and
// only runs when the page asks for it. Every top-level name here starts with p2/P2 so it cannot clash with the other files.

// ---------- simulation ----------
// As in brawl-sim.js, dmg is each class's single damage dial and f.sig (0-3) is the level of its signature upgrade.
FIGHTERS.archer ={name:'Archer',    color:'#a3b86c',hp:100,speed:165,spin:0,  dmg:5.17,long:-0.15,long3:-0.277,cd:1.1,arms:[],desc:'Shoots faster the longer the fight lasts. Arrows that miss stick in the wall as spikes.',sig:['Full quiver','Speeds up sooner; stuck arrows last longer']};
FIGHTERS.beacon ={name:'Lighthouse',color:'#ffe08a',hp:100,speed:150,spin:1.9,dmg:6.44,long:0.028,long3:0.04,  cd:.2, arms:[],desc:'Sweeps beams of light around the arena.',sig:['Brighter lamp','One more beam']};
FIGHTERS.jugger ={name:'Juggernaut',color:'#b5453c',hp:100,speed:150,spin:0,  dmg:37.45,long:0.021,long3:0.03, cd:.5, arms:[],desc:'Winds up, then charges in a straight line. Walls stop it cold.',sig:['Unstoppable','Charges again sooner, and hits harder']};
FIGHTERS.drum   ={name:'War Drummer',color:'#c0392b',hp:100,speed:160,spin:0,  dmg:4.52,long:-0.262,long3:-0.341,cd:1,  arms:[],desc:'Beats its drum faster and faster. Each beat sends a wave of force across the floor towards the rival; every fourth beat is a big one.',sig:['Bass drum','Its waves travel further and hit harder'],sfx:{hit:'',shot:''}};
FIGHTERS.volcano={name:'Volcano',   color:'#e8703a',hp:100,speed:155,spin:0,  dmg:9.54,long:0.028,long3:0.032, cd:.9, arms:[],desc:'The floor rumbles, then erupts under the rival.',sig:['Bigger eruptions','Wider craters']};
FIGHTERS.jester ={name:'Jester',    color:'#f04f9a',hp:100,speed:185,spin:5.5,dmg:10.29,long:0.021,long3:0.036, cd:.4, arms:[{a:0,l:15,head:5,d:.6},{a:Math.PI,l:15,head:5,d:.6}],desc:'Tosses caskets that bounce round the arena and burst on the rival.',sig:['More tricks','Tosses caskets more often']};
FIGHTERS.pirate ={name:'Pirate',    color:'#4a7fd1',hp:100,speed:165,spin:5.2,dmg:18.64,long:0.058,long3:0.07, cd:.4, arms:[{a:0,l:24,d:.6}],desc:'Hooks the rival from across the arena and reels itself in.',sig:['Longer chain','The hook reaches further and comes round sooner']};
FIGHTERS.wizard ={name:'Wizard',    color:'#6f5bd6',hp:100,speed:160,spin:0,  dmg:12.84,long:0.036,long3:0.026, cd:1.1,arms:[],desc:'Casts a different spell every time: fire, frost or a bolt that throws the rival back.',sig:['Quick hands','Casts faster']};
ROSTER.push('archer','beacon','jugger','drum','volcano','jester','pirate','wizard');

const p2clamp=(v,r)=>Math.min(AW-r,Math.max(r,v));
// distance from (x,y) along the unit direction (c,s) to the arena wall
function p2ray(x,y,c,s){const tx=c>0?(AW-x)/c:c<0?-x/c:1e9,ty=s>0?(AW-y)/s:s<0?-y/s:1e9;return Math.max(0,Math.min(tx,ty))}
const p2rest=f=>Math.max(.4,1-.2*f.sig)/f.spdMul;
const P2_DIG=.25;                                      // how long the Juggernaut digs in before it charges
// NATURAL MOVEMENT (Build 117). The user: "I don't like units that defy natural movement like it's weird when they start
// drifting or moving towards the rival autonomously it like doesn't make sense." A fighter's body is a ball with one
// velocity: a wall, the rival's body, a blow or a pull that is drawn may turn it, and nothing else. So the Juggernaut
// charges the way it was already going, the Jester throws something instead of swapping places, and the Wizard does not
// blink away. (The Pirate is hauled along its chain, which is drawn.)
// Would f, carrying on the way it is going at k times its speed (after `wait` seconds at `slow` times its speed), run
// into e? e is taken to keep its present velocity and to bounce off the walls (p2fold). It only answers a question: f is
// never turned.
const p2fold=(v,r)=>{const w=AW-2*r;let u=(v-r)%(2*w);if(u<0)u+=2*w;return r+(u>w?2*w-u:u)};      // where a ball that set off for v ends up, off the walls
function p2lane(f,e,wait,slow,k){
  const sp=dhyp(f.vx,f.vy)||1,ux=f.vx/sp,uy=f.vy/sp,rr=f.r+e.r;
  let dx=e.x-f.x,dy=e.y-f.y;
  const now=dx*ux+dy*uy;
  if(now<=0||Math.abs(dx*uy-dy*ux)>now*.8+rr)return false;      // the rival must be in front of it now
  const t=wait+Math.max(0,now-rr)/(f.speed*k);                  // about when it would get there
  const fx=f.x+ux*f.speed*slow*wait,fy=f.y+uy*f.speed*slow*wait;
  dx=p2fold(e.x+(e.vx+e.kx)*t,e.r)-fx;dy=p2fold(e.y+(e.vy+e.ky)*t,e.r)-fy;
  return dx*ux+dy*uy>0&&Math.abs(dx*uy-dy*ux)<rr*.8;
}

// Archer: aimed arrows. One that misses buries itself in the wall and stays there as a spike until something hits it.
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
        if(!e.gone&&dhyp(q.x-e.x,q.y-e.y)<e.r+3){m.events.push({k:'fx',n:'shards',x:q.x,y:q.y,num:3,col:'#c9a877',dir:q.an+Math.PI,spread:1.6,size:2,i:f.i});m.hurt(e,D.dmg*f.dmgMul*rage,f);A.splice(i,1);continue}
        if(q.x<=0||q.x>=AW||q.y<=0||q.y>=AW){
          q.x=Math.min(AW,Math.max(0,q.x));q.y=Math.min(AW,Math.max(0,q.y));
          q.stuck=1;q.tx=q.x-dcos(q.an)*24;q.ty=q.y-dsin(q.an)*24;stuck++;
          m.events.push({k:'fx',n:'dust',x:q.x,y:q.y,num:3,i:f.i});m.events.push({k:'fx',n:'sparks',x:q.x,y:q.y,num:4,col:'#ffe2a0',dir:q.an+Math.PI,spread:1.8,lo:40,hi:130,life:.22,i:f.i});
        }
      }else{
        q.age+=DT;
        if(q.age>7+2*f.sig){m.events.push({k:'fx',n:'dust',x:q.tx,y:q.ty,num:2,i:f.i});A.splice(i,1);continue}
        if(!e.gone&&distPS(e.x,e.y,q.x,q.y,q.tx,q.ty)<e.r){
          m.hurt(e,D.dmg*.6*f.dmgMul*rage,f);m.events.push({k:'pop',x:q.tx,y:q.ty,i:f.i});m.events.push({k:'fx',n:'shards',x:q.tx,y:q.ty,num:5,col:'#c9a877',size:2.2,i:f.i});A.splice(i,1);continue;
        }
        stuck++;
      }
    }
    if(stuck>6+3*f.sig){const k=A.findIndex(q=>q.stuck);if(k>=0){m.events.push({k:'fx',n:'dust',x:A[k].tx,y:A[k].ty,num:2,i:f.i});A.splice(k,1)}}
  }};


// Lighthouse: beams from its body to the walls, turning slowly. Every wall it bounces off reverses the sweep.
BEHAVE.beacon={
  init(f){f.s.beams=[]},
  bounce(f,m){f.dir*=-1;m.events.push({k:'fx',n:'flash',x:f.x,y:f.y,r:f.r*2,col:'#ffe08a',life:.2,i:f.i});m.events.push({k:'fx',n:'stars',x:f.x,y:f.y,num:2,col:'#fff1c9',jit:f.r,i:f.i})},
  tick(f,e,m,rage){
    const D=FIGHTERS.beacon,n=2+f.sig,B=f.s.beams;
    B.length=0;
    let lit=false;
    for(let k=0;k<n;k++){
      const an=f.ang+k*6.2832/n,c=dcos(an),s=dsin(an),L=p2ray(f.x,f.y,c,s),x2=f.x+c*L,y2=f.y+s*L;
      B.push(x2,y2);
      if(!e.gone&&distPS(e.x,e.y,f.x,f.y,x2,y2)<e.r)lit=true;
    }
    if(lit&&f.cd<=0){f.cd=D.cd;m.events.push({k:'fx',n:'sparks',x:e.x,y:e.y,num:3,col:'#ffe9a8',jit:e.r,lo:30,hi:100,life:.26,grav:-60,i:f.i});m.events.push({k:'fx',n:'flash',x:e.x,y:e.y,r:e.r*1.3,col:'#ffe08a',life:.12,i:f.i});m.hurt(e,D.dmg*f.dmgMul*rage,f)}
  }};

// Juggernaut: roam, dig in (mode 1: it slows, throwing grit back), charge (mode 2) the way it was already going: it is
// not turned at the rival. It digs in at the moment the rival is in its path (after four seconds with no such moment
// it goes anyway), so it is seen to pick its moment, and a rival that gets out of the way in the quarter second the
// wind-up takes is missed. Hitting a wall mid-charge stops it cold and leaves it dazed (mode 3).
BEHAVE.jugger={
  init(f){f.s.mode=0;f.s.t=1.2;f.s.late=0},
  tick(f,e,m){
    const S=f.s;
    S.t-=DT;
    if(S.t>0)return;
    if(S.mode===0){
      S.late+=DT;
      if(!(S.late>4||(!e.gone&&p2lane(f,e,P2_DIG,.5,3))))return;
      S.mode=1;S.t=P2_DIG;S.late=0;
    }else if(S.mode===1){
      S.mode=2;S.t=1;m.events.push({k:'fx',n:'shake',r:2,i:f.i});
    }
    else{S.mode=0;S.t=p2rest(f)}
  },
  // digging in it brakes to half its speed over a tenth of a second (it does not stop); the charge is three times its speed
  fast:f=>f.s.mode===1?.5+.5*Math.max(0,(f.s.t-P2_DIG+.1)/.1):f.s.mode===2?3:f.s.mode===3?.03:1,
  bounce(f,m,x,y){
    if(f.s.mode!==2)return;
    f.s.mode=3;f.s.t=.7;
    m.events.push({k:'burst',x,y,n:12,i:f.i});
    m.events.push({k:'fx',n:'shatter',x,y,num:10,col:'#9a907e',r:20,i:f.i});m.events.push({k:'fx',n:'dust',x,y,num:8,lo:30,hi:120,i:f.i});m.events.push({k:'fx',n:'shake',r:4,i:f.i});
    m.events.push({k:'fx',n:'stars',x:f.x,y:f.y-f.r,num:5,col:'#f0dca4',jit:f.r,i:f.i});m.events.push({k:'text',x:f.x,y:f.y-f.r,txt:'Dazed',col:'#f0dca4',i:f.i});
  },
  touch:f=>f.s.mode===2?FIGHTERS.jugger.dmg*(1+.2*f.sig):f.s.mode===3?0:FIGHTERS.jugger.dmg*.2,
  dealt(f,v,dmg,m){if(f.s.mode===2){f.s.mode=0;f.s.t=p2rest(f);m.knock(v,f);
    m.events.push({k:'fx',n:'wave',x:v.x,y:v.y,r0:v.r*.5,r:v.r+32,life:.34,w:4,fill:.3,i:f.i});m.events.push({k:'fx',n:'sparks',x:(f.x+v.x)/2,y:(f.y+v.y)/2,num:14,col:'#ffe2a0',lo:120,hi:330,life:.36,i:f.i});m.events.push({k:'fx',n:'dust',x:(f.x+v.x)/2,y:(f.y+v.y)/2,num:5,lo:30,hi:100,i:f.i});m.events.push({k:'fx',n:'shake',r:4,i:f.i})}}};

// War Drummer (Build 134; it was the Drummer, whose every beat sent a ring out all round it). Its beat goes out one way:
// towards the rival, a direction that comes round at its own pace (it is not snapped there). Every beat sends an arc of
// force across the floor that way; it hurts once, as it crosses the rival, and pushes it on. Beats are counted: every
// fourth is a big one, wider, further and harder. The tempo quickens: each beat comes sooner than the last, from a slow
// march to a roll. Made on the rework page; the owner, 2026-12-30: "its tempo should speed up over the course of the
// fight", and of the result: "These versions of drummer and bomb should be in the live game".
const DRUM_SLOW=1.3,DRUM_FAST=.42,DRUM_QUICK=.96;         // the first gap between beats and the shortest (times its cd); each gap's share of the one before
const DRUM_TAU=6.283185307179586;
const drumWrap=d=>{d=d%DRUM_TAU;return d>D_PI?d-DRUM_TAU:d<-D_PI?d+DRUM_TAU:d};      // an angle as the short way round
const drumTurn=(d,k)=>{d=drumWrap(d);return d>k?k:d<-k?-k:d};                     // the way round to an angle, and no further than k of it
BEHAVE.drum={
  init(f){const S=f.s;S.waves=[];S.t=.8;S.n=0;S.face=datan2(AW/2-f.y,AW/2-f.x);S.iv=DRUM_SLOW;S.cd=FIGHTERS.drum.cd*DRUM_SLOW/f.spdMul},
  tick(f,e,m,rage){
    const D=FIGHTERS.drum,S=f.s,Q=S.waves;
    if(!e.gone)S.face+=drumTurn(f.aim-S.face,2.6*DT*f.spdMul);
    S.t-=DT;
    if(S.t<=0){
      S.cd=S.t=D.cd*S.iv/f.spdMul;S.n++;S.iv=Math.max(DRUM_FAST,S.iv*DRUM_QUICK);
      const big=S.n%4===0,c=dcos(S.face),s=dsin(S.face);
      Q.push({x:f.x+c*f.r*.5,y:f.y+s*f.r*.5,an:S.face,d:f.r*.6,half:big?1:.5,max:(big?210:135)+25*f.sig,big:big?1:0,hit:0});
      m.events.push({k:'snd',n:big?'drumboom':'drumbeat',x:f.x,y:f.y,i:f.i,v:big?1.1:.8});
      if(big)m.events.push({k:'fx',n:'shake',r:3,i:f.i});
    }
    for(let i=Q.length-1;i>=0;i--){
      const q=Q[i];
      q.d+=(q.big?235:205)*DT;
      if(!q.hit&&!e.gone){
        const dx=e.x-q.x,dy=e.y-q.y,d=dhyp(dx,dy)||1;
        if(Math.abs(d-q.d)<e.r*.8&&Math.abs(drumWrap(datan2(dy,dx)-q.an))<q.half+e.r*.5/d){
          q.hit=1;
          m.events.push({k:'fx',n:'sparks',x:e.x-dx/d*e.r,y:e.y-dy/d*e.r,num:q.big?12:6,col:'#f0dca4',dir:datan2(dy,dx),spread:2,lo:80,hi:220,life:.3,i:f.i});
          S.own='drumwave';m.hurt(e,D.dmg*(q.big?2.2:1)*(1+.11*f.sig)*f.dmgMul*rage,f);S.own='';m.knock(e,q,q.big?1.25:.55);
        }
      }
      if(q.d>q.max)Q.splice(i,1);
    }
  },
  dealt(f,v,dmg,m){m.events.push({k:'snd',n:f.s.own||'punch',x:v.x,y:v.y,i:f.i,v:.5+Math.min(.5,dmg/45)})}};      // (dealt: its own sound for a blow, a wave's, or a plain knock when the two collide)

// Volcano: marks the floor where the rival is heading; the mark erupts a moment later and leaves lava for a while.
BEHAVE.volcano={
  init(f){f.s.vents=[];f.s.t=.7},
  tick(f,e,m,rage){
    const D=FIGHTERS.volcano,S=f.s,V=S.vents;
    S.t-=DT;
    if(S.t<=0&&!e.gone){
      S.t=D.cd/f.spdMul;
      const lead=.25+m.rnd()*.45,rad=30+5*f.sig;
      V.push({x:p2clamp(e.x+e.vx*lead+(m.rnd()-.5)*36,rad*.6),y:p2clamp(e.y+e.vy*lead+(m.rnd()-.5)*36,rad*.6),r:rad,t:0,hot:0,cd:0});
      m.events.push({k:'fx',n:'dust',x:V[V.length-1].x,y:V[V.length-1].y,num:4,jit:rad,i:f.i});
    }
    for(let i=V.length-1;i>=0;i--){
      const q=V[i];
      q.t+=DT;
      if(!q.hot){
        if(q.t>=.6){
          q.hot=1;q.t=0;
          m.events.push({k:'burst',x:q.x,y:q.y,n:10,i:f.i});
          m.events.push({k:'fx',n:'flash',x:q.x,y:q.y,r:q.r*1.4,col:'#ffb347',life:.22,i:f.i});m.events.push({k:'fx',n:'wave',x:q.x,y:q.y,r0:6,r:q.r*1.15,life:.34,col:'#ff8a3a',w:3.4,fill:.45,i:f.i});
          m.events.push({k:'fx',n:'sparks',x:q.x,y:q.y,num:16,col:'#ffb347',dir:-1.5708,spread:2.6,lo:120,hi:320,grav:260,life:.5,size:1.6,i:f.i});m.events.push({k:'fx',n:'embers',x:q.x,y:q.y,num:8,col:'#ff8a3a',jit:q.r,i:f.i});
          m.events.push({k:'fx',n:'smoke',x:q.x,y:q.y,num:3,jit:q.r*.6,i:f.i});m.events.push({k:'fx',n:'scorch',x:q.x,y:q.y,r:q.r*.9,life:3,i:f.i});
          if(!e.gone&&dhyp(e.x-q.x,e.y-q.y)<q.r+e.r*.5){m.events.push({k:'fx',n:'shake',r:2.5,i:f.i});m.hurt(e,D.dmg*f.dmgMul*rage,f);m.knock(e,q)}
        }
      }else{
        if(q.cd>0)q.cd-=DT;
        else if(!e.gone&&dhyp(e.x-q.x,e.y-q.y)<q.r){q.cd=.4;m.events.push({k:'fx',n:'fire',x:e.x,y:e.y+e.r*.4,num:5,i:f.i});m.hurt(e,D.dmg*.3*f.dmgMul*rage,f)}
        if(q.t>1.3)V.splice(i,1);
      }
    }
  }};

// Jester: juggles two balls (its arms), and every couple of seconds tosses a casket towards the rival. A casket flies
// straight and bounces off the walls like a ball; it bursts the moment the rival meets it (and when its fuse runs out,
// which only hurts a rival standing close). Until Build 117 the Jester traded places with the rival instead, who landed
// on the casket: nobody is moved from one place to another any more (see NATURAL MOVEMENT above).
const P2_BOX=7,P2_TOSS=250,P2_FUSE=3.6;                 // a casket: its half-size, its speed, and how long it lasts
BEHAVE.jester={
  init(f){f.s.t=1.2;f.s.boxes=[]},
  tick(f,e,m,rage){
    const D=FIGHTERS.jester,S=f.s,B=S.boxes;
    S.t-=DT;
    if(S.t<=0&&!e.gone){
      S.t=Math.max(1.2,2.4-.4*f.sig)/f.spdMul;
      const an=f.aim+(m.rnd()-.5)*.5,c=dcos(an),s=dsin(an);
      B.push({x:p2clamp(f.x+c*(f.r+P2_BOX),P2_BOX),y:p2clamp(f.y+s*(f.r+P2_BOX),P2_BOX),vx:c*P2_TOSS,vy:s*P2_TOSS,t:0});
      m.events.push({k:'shot',x:f.x,y:f.y,i:f.i});
    }
    for(let i=B.length-1;i>=0;i--){
      const q=B[i];
      q.t+=DT;q.x+=q.vx*DT;q.y+=q.vy*DT;
      if(q.x<P2_BOX){q.x=P2_BOX;q.vx=Math.abs(q.vx)}else if(q.x>AW-P2_BOX){q.x=AW-P2_BOX;q.vx=-Math.abs(q.vx)}
      if(q.y<P2_BOX){q.y=P2_BOX;q.vy=Math.abs(q.vy)}else if(q.y>AW-P2_BOX){q.y=AW-P2_BOX;q.vy=-Math.abs(q.vy)}
      const met=!e.gone&&dhyp(e.x-q.x,e.y-q.y)<e.r+P2_BOX;
      if(met||q.t>=P2_FUSE){
        m.events.push({k:'blast',x:q.x,y:q.y,r:42,i:f.i});m.events.push({k:'fx',n:'confetti',x:q.x,y:q.y,num:16,i:f.i});m.events.push({k:'fx',n:'stars',x:q.x,y:q.y,num:5,col:'#f0dca4',lo:40,hi:140,i:f.i});
        if(met||(!e.gone&&dhyp(e.x-q.x,e.y-q.y)<42+e.r*.5)){m.hurt(e,D.dmg*f.dmgMul*rage,f);m.knock(e,q)}
        B.splice(i,1);
      }
    }
  }};


// Pirate: a cutlass for close work, and a hook. If the hook lands, the pirate hauls itself in at speed and hits on arrival.
BEHAVE.pirate={
  init(f){f.s.hook=null;f.s.t=1;f.s.reel=0;f.s.armed=false},
  tick(f,e,m,rage){
    const D=FIGHTERS.pirate,S=f.s;
    if(S.reel>0){
      S.reel-=DT;
      if(e.gone||S.reel<=0||!S.hook){S.reel=0;S.armed=false;S.hook=null;return}
      const d=gap(e,f)||1;
      f.vx=(e.x-f.x)/d*f.speed;f.vy=(e.y-f.y)/d*f.speed;
      S.hook.x=e.x;S.hook.y=e.y;
      return;
    }
    const h=S.hook;
    if(!h){
      S.t-=DT;
      if(S.t<=0&&!e.gone){
        S.t=Math.max(1.2,2.3-.35*f.sig)/f.spdMul;
        S.hook={x:f.x,y:f.y,an:f.aim+(m.rnd()-.5)*.14,out:1,range:150+35*f.sig};
        m.events.push({k:'shot',x:f.x,y:f.y,i:f.i});
      }
      return;
    }
    if(h.out){
      h.x+=dcos(h.an)*430*DT;h.y+=dsin(h.an)*430*DT;
      if(!e.gone&&dhyp(h.x-e.x,h.y-e.y)<e.r+5){
        m.events.push({k:'fx',n:'sparks',x:h.x,y:h.y,num:8,col:'#d7dde2',lo:70,hi:200,life:.24,i:f.i});m.events.push({k:'fx',n:'line',x:f.x,y:f.y,x2:e.x,y2:e.y,col:'#ffffff',w:2.6,life:.25,i:f.i});m.events.push({k:'text',x:e.x,y:e.y-e.r,txt:'Hooked',i:f.i});
        m.hurt(e,D.dmg*.4*f.dmgMul*rage,f);
        S.reel=.75;S.armed=true;                       // armed only after the hook's own hit, so that hit does not end the reel
      }else if(dhyp(h.x-f.x,h.y-f.y)>h.range||h.x<0||h.x>AW||h.y<0||h.y>AW){h.out=0;m.events.push({k:'fx',n:'sparks',x:p2clamp(h.x,0),y:p2clamp(h.y,0),num:3,col:'#d7dde2',lo:30,hi:90,life:.2,i:f.i})}
    }else{
      const d=dhyp(f.x-h.x,f.y-h.y)||1;
      h.x+=(f.x-h.x)/d*520*DT;h.y+=(f.y-h.y)/d*520*DT;
      if(d<f.r+10)S.hook=null;
    }
  },
  fast:f=>f.s.reel>0?2.8:1,
  touch:f=>f.s.reel>0?FIGHTERS.pirate.dmg:0,
  dealt(f,v,dmg,m){if(f.s.armed){f.s.armed=false;f.s.reel=0;f.s.hook=null;
    m.events.push({k:'fx',n:'slash',x:v.x,y:v.y,dir:datan2(v.y-f.y,v.x-f.x),r:v.r*1.6,col:'#ffffff',i:f.i});m.events.push({k:'fx',n:'wave',x:v.x,y:v.y,r0:v.r*.5,r:v.r+22,life:.3,w:3,fill:.25,i:f.i});m.events.push({k:'fx',n:'dust',x:(f.x+v.x)/2,y:(f.y+v.y)/2,num:4,i:f.i});m.events.push({k:'fx',n:'shake',r:3,i:f.i})}}};

// Wizard: each cast is one of three spells. Fire is slow and follows; frost is fast and slows; the third is a bolt of
// force, sent straight at where the rival is, that throws it back the way the bolt was going. (Until Build 117 the third
// was a vanishing act: the Wizard blinked to a far spot and left a blast behind. A body does not jump from place to
// place any more: see NATURAL MOVEMENT above.)
BEHAVE.wizard={
  init(f){f.s.t=.9;f.s.spells=[]},
  tick(f,e,m,rage){
    const D=FIGHTERS.wizard,S=f.s,Q=S.spells;
    S.t-=DT;
    if(S.t<=0&&!e.gone){
      S.t=D.cd/(1+.25*f.sig)/f.spdMul;
      const k=(m.rnd()*3)|0;
      if(k===0){
        Q.push({fire:1,x:f.x,y:f.y,vx:dcos(f.aim)*185,vy:dsin(f.aim)*185,r:9,t:0});
        m.events.push({k:'text',x:f.x,y:f.y,txt:'Fire',i:f.i});
        m.events.push({k:'fx',n:'fire',x:f.x+dcos(f.aim+.9)*(f.r+16),y:f.y+dsin(f.aim+.9)*(f.r+16),num:6,i:f.i});m.events.push({k:'fx',n:'flash',x:f.x+dcos(f.aim+.9)*(f.r+16),y:f.y+dsin(f.aim+.9)*(f.r+16),r:16,col:'#ff9a3a',life:.18,i:f.i});
      }else if(k===1){
        const d=gap(e,f)||1,lead=d/400*.7,an=datan2(e.y+e.vy*lead-f.y,e.x+e.vx*lead-f.x);
        Q.push({fire:0,x:f.x,y:f.y,vx:dcos(an)*400,vy:dsin(an)*400,r:5,t:0});
        m.events.push({k:'text',x:f.x,y:f.y,txt:'Frost',i:f.i});
        m.events.push({k:'fx',n:'flakes',x:f.x+dcos(f.aim+.9)*(f.r+16),y:f.y+dsin(f.aim+.9)*(f.r+16),num:6,jit:10,i:f.i});m.events.push({k:'fx',n:'flash',x:f.x+dcos(f.aim+.9)*(f.r+16),y:f.y+dsin(f.aim+.9)*(f.r+16),r:16,col:'#9fe0ff',life:.18,i:f.i});
      }else{
        Q.push({fire:0,push:1,x:f.x,y:f.y,vx:dcos(f.aim)*300,vy:dsin(f.aim)*300,r:7,t:0});
        m.events.push({k:'fx',n:'stars',x:f.x+dcos(f.aim+.9)*(f.r+16),y:f.y+dsin(f.aim+.9)*(f.r+16),num:4,col:'#c9b8ff',lo:20,hi:70,i:f.i});m.events.push({k:'fx',n:'flash',x:f.x+dcos(f.aim+.9)*(f.r+16),y:f.y+dsin(f.aim+.9)*(f.r+16),r:16,col:'#c9b8ff',life:.18,i:f.i});
      }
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
          m.events.push({k:'burst',x:q.x,y:q.y,n:10,col:'#c9b8ff',i:f.i});m.events.push({k:'fx',n:'stars',x:q.x,y:q.y,num:6,col:'#c9b8ff',lo:60,hi:180,i:f.i});m.events.push({k:'fx',n:'shake',r:2.5,i:f.i});
          m.hurt(e,D.dmg*.4*f.dmgMul*rage,f);m.knock(e,{x:q.x-q.vx*.2,y:q.y-q.vy*.2},1.3);
        }else if(q.fire){m.events.push({k:'fx',n:'fire',x:q.x,y:q.y,num:12,i:f.i});m.events.push({k:'fx',n:'wave',x:q.x,y:q.y,r0:4,r:30,life:.3,col:'#ff8a3a',w:3,fill:.4,i:f.i});m.events.push({k:'fx',n:'flash',x:q.x,y:q.y,r:26,col:'#ffb347',life:.18,i:f.i});m.events.push({k:'fx',n:'scorch',x:q.x,y:q.y,r:14,life:2.5,i:f.i});m.events.push({k:'fx',n:'shake',r:2,i:f.i});m.hurt(e,D.dmg*1.2*f.dmgMul*rage,f)}
        else{m.events.push({k:'fx',n:'frost',x:e.x,y:e.y,r:e.r+6,num:8,i:f.i});m.hurt(e,D.dmg*.6*f.dmgMul*rage,f);e.slowT=Math.max(e.slowT,2)}
        Q.splice(i,1);continue;
      }
      if(q.x<0||q.x>AW||q.y<0||q.y>AW||q.t>3.2){m.events.push({k:'fx',n:'sparks',x:p2clamp(q.x,0),y:p2clamp(q.y,0),num:5,col:q.fire?'#ff9a3a':q.push?'#c9b8ff':'#bfe9ff',lo:30,hi:110,life:.24,i:f.i});Q.splice(i,1)}
    }
  }};

// ---------- art ----------
// "Gilded": every fighter is a medallion (worked gold ring, enamel in the player's colour, an ivory crest), drawn by the
// shared drawFighter in brawl-looks.js. These blocks add what makes each class its own:
//   crest(fg,bg)                 the emblem, drawn with the origin at the medallion centre and the enamel field at radius 1
//   arm(f,A,x1,y1,x2,y2,an)      one of its weapon arms, in arena units
//   under(f,m) / back(f) / over(f,m)   what it puts on the floor, behind the medallion, or on top of everything
//   top(f,m)                     what must show above BOTH fighters: arrows, hook and spells in flight
//   amb(f,e,m,dt)                called every frame by the effects engine (brawl-fx.js): the class's continuous sparks and smoke
// The floor is dark stone, so everything here is steel, gold, wood and warm light. All of it draws with g, the current context.
const P2={
  GOLD:typeof GOLD!=='undefined'?GOLD:'#c9a45c',GOLD_HI:typeof GOLD_HI!=='undefined'?GOLD_HI:'#f0dca4',GOLD_LO:typeof GOLD_LO!=='undefined'?GOLD_LO:'#7a5d2b',
  IVORY:typeof IVORY!=='undefined'?IVORY:'#f3ead6',EDGE:typeof EDGE!=='undefined'?EDGE:'#090b0d',
  CRIMSON:typeof CRIMSON!=='undefined'?CRIMSON:'#8f2732',CRIMSON_LO:typeof CRIMSON_LO!=='undefined'?CRIMSON_LO:'#5e1820',
  STEEL:typeof STEEL!=='undefined'?STEEL:'#d7dde2',STEEL_LO:typeof STEEL_LO!=='undefined'?STEEL_LO:'#8b959d',
  WOOD:typeof WOOD!=='undefined'?WOOD:'#6f4d30',LEATHER:typeof LEATHER!=='undefined'?LEATHER:'#3a2a1e',
  ASH:'#c9a877',        // pale carved wood: arrow shafts, drumsticks
  LAMP:'255,224,150',   // warm lantern light, as an r,g,b triple for glows
};
const P2_TAU=6.2832;
const p2disc=(x,y,r)=>{g.beginPath();g.arc(x,y,r,0,P2_TAU)};
// lighten (k>0) or darken (k<0) a #rrggbb colour
function p2shade(hex,k){
  const m=/^#([0-9a-f]{6})$/i.exec(hex);if(!m)return hex;
  const n=parseInt(m[1],16),f=v=>Math.round(k>=0?v+(255-v)*k:v*(1+k));
  return 'rgb('+f(n>>16)+','+f((n>>8)&255)+','+f(n&255)+')';
}
// a soft round glow; rgb is an "r,g,b" triple
function p2glow(x,y,r,rgb,a){
  const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba('+rgb+','+a+')');q.addColorStop(1,'rgba('+rgb+',0)');
  g.fillStyle=q;p2disc(x,y,r);g.fill();
}
// stroke the current path as a solid rod: dark edge underneath, the material on top
function p2rod(col,w){g.lineCap='round';g.lineJoin='round';g.strokeStyle=P2.EDGE;g.lineWidth=w+1.6;g.stroke();g.strokeStyle=col;g.lineWidth=w;g.stroke()}
function p2seg(x1,y1,x2,y2,col,w){g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);p2rod(col,w)}
// fill the current path and give it the thin dark edge everything solid has
function p2solid(col){g.fillStyle=col;g.fill();g.strokeStyle=P2.EDGE;g.lineWidth=1;g.lineJoin='round';g.stroke()}
// a small polished sphere
function p2gem(x,y,r,col){
  const q=g.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);q.addColorStop(0,p2shade(col,.6));q.addColorStop(.55,col);q.addColorStop(1,p2shade(col,-.45));
  p2disc(x,y,r);p2solid(q);
}
function p2star(x,y,r,col){
  g.beginPath();for(let k=0;k<8;k++){const a=k/8*P2_TAU-1.5708,q=k%2?r*.38:r;g.lineTo(x+dcos(a)*q,y+dsin(a)*q)}
  g.closePath();g.fillStyle=col;g.fill();
}
// additive light from the effects engine (brawl-fx.js); nothing when the page has not loaded it
const p2lite=(x,y,r,col,a)=>{if(typeof FX!=='undefined'&&FX.glow)FX.glow(g,x,y,r,col,a)};
const p2on=m=>typeof FX!=='undefined'&&!m.over;        // may a class's amb() emit right now?
// an arrow whose head is at (hx,hy), pointing along an. A buried arrow shows no head.
function p2arrow(hx,hy,an,len,head){
  const c=dcos(an),s=dsin(an),tx=hx-c*len,ty=hy-s*len;
  p2seg(tx,ty,hx,hy,P2.ASH,1.3);
  for(const k of [-1,1]){                                   // fletching
    g.beginPath();g.moveTo(tx+c*6,ty+s*6);g.lineTo(tx,ty);g.lineTo(tx-c*2.5-s*3.3*k,ty-s*2.5+c*3.3*k);g.closePath();p2solid(P2.CRIMSON);
  }
  if(head){g.beginPath();g.moveTo(hx+c*4.5,hy+s*4.5);g.lineTo(hx-c*2-s*2.7,hy-s*2+c*2.7);g.lineTo(hx-c*2+s*2.7,hy-s*2-c*2.7);g.closePath();p2solid(P2.STEEL)}
}

LOOKS.archer={
  crest(fg){                                              // a drawn bow, arrow on the string
    g.lineCap='round';g.lineJoin='round';g.strokeStyle=fg;g.fillStyle=fg;
    g.lineWidth=.1;g.beginPath();g.arc(-.2,0,.62,-1.12,1.12);g.stroke();
    g.lineWidth=.035;g.beginPath();g.moveTo(.07,-.558);g.lineTo(-.46,0);g.lineTo(.07,.558);g.stroke();
    g.lineWidth=.06;g.beginPath();g.moveTo(-.46,0);g.lineTo(.52,0);g.stroke();
    g.beginPath();g.moveTo(.76,0);g.lineTo(.48,-.13);g.lineTo(.48,.13);g.closePath();g.fill();
    g.lineWidth=.045;g.beginPath();
    for(const x of [-.4,-.28]){g.moveTo(x,0);g.lineTo(x-.12,-.11);g.moveTo(x,0);g.lineTo(x-.12,.11)}
    g.stroke();
  },
  under(f){for(const q of f.s.arrows)if(q.stuck)p2arrow(q.x,q.y,q.an,24,false)},      // arrows buried in the wall, tails out
  over(f){                                                // the bow, held towards the rival, and arrows in flight
    const a=f.aim,cx=f.x+dcos(a)*(f.r-2),cy=f.y+dsin(a)*(f.r-2),R=13;
    const x1=cx+dcos(a-1.15)*R,y1=cy+dsin(a-1.15)*R,x2=cx+dcos(a+1.15)*R,y2=cy+dsin(a+1.15)*R;
    g.strokeStyle='rgba(243,234,214,.8)';g.lineWidth=.8;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();
    g.beginPath();g.arc(cx,cy,R,a-1.15,a+1.15);p2rod('#8a5f3a',2.3);
    g.fillStyle=P2.GOLD;p2disc(x1,y1,1.5);g.fill();p2disc(x2,y2,1.5);g.fill();
  },
  top(f){for(const q of f.s.arrows)if(!q.stuck){p2lite(q.x,q.y,7,'#ffe2a0',.45);p2arrow(q.x,q.y,q.an,17,true)}},   // arrows in flight, over both fighters
  amb(f,e,m,dt){
    if(!p2on(m))return;
    for(const q of f.s.arrows){
      if(!q.stuck){for(let n=FX.due(f.i,'ar',16,dt);n>0;n--)FX.sparks(q.x-dcos(q.an)*10,q.y-dsin(q.an)*10,1,'#f0dca4',{lo:4,hi:22,life:.22,size:.9})}
      else for(let n=FX.due(f.i,'as',.5,dt);n>0;n--){const t=Math.random();FX.stars(q.x+(q.tx-q.x)*t,q.y+(q.ty-q.y)*t,1,'#fff1c9',{lo:0,hi:5,size:2.6,life:.35})}
    }
  }};


LOOKS.beacon={
  crest(fg,bg){                                           // a lighthouse, lamp lit
    g.lineCap='round';g.lineJoin='round';g.fillStyle=fg;
    g.strokeStyle=p2shade(bg,-.5);g.lineWidth=.07;        // a darker edge, so the tower holds on a pale enamel
    g.beginPath();g.moveTo(-.24,.66);g.lineTo(-.14,-.12);g.lineTo(.14,-.12);g.lineTo(.24,.66);g.closePath();g.stroke();g.fill();
    g.beginPath();g.rect(-.22,-.2,.44,.08);g.stroke();g.beginPath();g.rect(-.15,-.44,.3,.24);g.stroke();
    g.beginPath();g.moveTo(-.22,-.44);g.lineTo(0,-.7);g.lineTo(.22,-.44);g.closePath();g.stroke();g.fill();
    g.fillRect(-.22,-.2,.44,.08);g.fillRect(-.15,-.44,.3,.24);
    g.fillStyle='#ffd27a';g.fillRect(-.08,-.39,.16,.15);
    g.fillStyle=bg;g.fillRect(-.17,.14,.34,.1);g.fillRect(-.2,.42,.4,.1);
    g.strokeStyle='#ffd27a';g.lineWidth=.05;g.beginPath();
    for(const s of [-1,1])for(const d of [-1,0,1]){g.moveTo(s*.3,-.32+d*.08);g.lineTo(s*.66,-.32+d*.26)}
    g.stroke();
  },
  under(f){                                               // the beams: warm lantern light, brightest at the lamp
    const B=f.s.beams;
    for(let k=0;k<B.length;k+=2){
      const x2=B[k],y2=B[k+1],dx=x2-f.x,dy=y2-f.y,L=dhyp(dx,dy)||1,px=-dy/L*9,py=dx/L*9;
      const q=g.createLinearGradient(f.x,f.y,x2,y2);q.addColorStop(0,'rgba('+P2.LAMP+',.5)');q.addColorStop(1,'rgba('+P2.LAMP+',.13)');
      g.fillStyle=q;g.beginPath();g.moveTo(f.x,f.y);g.lineTo(x2+px,y2+py);g.lineTo(x2-px,y2-py);g.closePath();g.fill();
      g.strokeStyle='rgba(255,246,222,.5)';g.lineWidth=1.1;g.beginPath();g.moveTo(f.x,f.y);g.lineTo(x2,y2);g.stroke();
      p2glow(x2,y2,13,P2.LAMP,.4);                         // where it falls on the wall
      p2lite(x2,y2,17,'#ffe08a',.5);
    }
  },
  back(f){p2glow(f.x,f.y,f.r+15,P2.LAMP,.38);p2lite(f.x,f.y,f.r*2,'#ffe08a',.3)},           // the lamp's halo
  amb(f,e,m,dt){
    const B=f.s.beams;
    if(!p2on(m))return;
    for(let k=0;k<B.length;k+=2){
      for(let n=FX.due(f.i,'bm',3.5,dt);n>0;n--){const t=.2+Math.random()*.75;FX.stars(f.x+(B[k]-f.x)*t+(Math.random()-.5)*8,f.y+(B[k+1]-f.y)*t+(Math.random()-.5)*8,1,'#fff1c9',{lo:2,hi:12,size:2.3,life:.5})}
      for(let n=FX.due(f.i,'bw',3,dt);n>0;n--)FX.embers(p2clamp(B[k],2),p2clamp(B[k+1],2),1,'#ffe08a',{life:.5,jit:8});
    }
  }};

LOOKS.jugger={
  crest(fg,bg){                                           // a bull's head, ring through its nose
    g.lineJoin='round';g.lineCap='round';g.fillStyle=fg;
    for(const s of [-1,1]){
      g.beginPath();g.moveTo(s*.24,-.22);g.quadraticCurveTo(s*.78,-.2,s*.68,-.68);g.quadraticCurveTo(s*.56,-.36,s*.26,-.04);g.closePath();g.fill();
      g.beginPath();g.moveTo(s*.3,-.02);g.lineTo(s*.6,.03);g.lineTo(s*.33,.17);g.closePath();g.fill();
    }
    g.beginPath();g.moveTo(-.34,-.26);g.lineTo(.34,-.26);g.quadraticCurveTo(.36,.2,.2,.58);g.quadraticCurveTo(0,.7,-.2,.58);g.quadraticCurveTo(-.36,.2,-.34,-.26);g.fill();
    g.fillStyle=bg;
    g.beginPath();g.ellipse(-.17,0,.09,.05,.5,0,P2_TAU);g.fill();g.beginPath();g.ellipse(.17,0,.09,.05,-.5,0,P2_TAU);g.fill();
    g.beginPath();g.ellipse(-.08,.44,.035,.05,0,0,P2_TAU);g.fill();g.beginPath();g.ellipse(.08,.44,.035,.05,0,0,P2_TAU);g.fill();
    g.strokeStyle='#e7c46a';g.lineWidth=.05;g.beginPath();g.arc(0,.55,.11,.3,Math.PI-.3);g.stroke();
  },
  back(f){                                                // digging in: grit kicked back, behind the way it is going (it charges that way)
    if(f.s.mode!==1)return;
    const p=Math.max(0,Math.min(1,1-f.s.t/P2_DIG)),a=datan2(-f.vy,-f.vx);
    for(let k=-1;k<=1;k++)p2glow(f.x+dcos(a+k*.5)*(f.r+4+8*p),f.y+dsin(a+k*.5)*(f.r+4+8*p),5+6*p,'222,206,172',.4*(1-p*.5));
  },
  over(f){
    if(f.s.mode===3){                                     // dazed: stars circling its head
      for(let k=0;k<3;k++){const a=f.s.t*9+k*2.094;p2star(f.x+dcos(a)*f.r*.75,f.y-f.r-7+dsin(a)*3.5,3.6,P2.GOLD_HI)}
    }
  },
  amb(f,e,m,dt){
    if(!p2on(m))return;
    const S=f.s,r=f.r;
    if(S.mode===2){
      const sp=dhyp(f.vx,f.vy)||1,ux=f.vx/sp,uy=f.vy/sp;
      for(let n=FX.due(f.i,'jd',14,dt);n>0;n--)FX.dust(f.x-ux*r+(Math.random()-.5)*r*1.4,f.y-uy*r+(Math.random()-.5)*r*1.4,1,null,{lo:6,hi:30});
      for(let n=FX.due(f.i,'js',12,dt);n>0;n--)FX.sparks(f.x-ux*r*.8+(Math.random()-.5)*r*1.6,f.y-uy*r*.8+(Math.random()-.5)*r*1.6,1,Math.random()<.5?'#ffe2a0':f.col,{dir:datan2(-uy,-ux),spread:.8,lo:40,hi:140,life:.26});
    }else if(S.mode===1){
      for(let n=FX.due(f.i,'jw',12,dt);n>0;n--){const a=Math.random()*P2_TAU;FX.embers(f.x+dcos(a)*r,f.y+dsin(a)*r,1,'#ff6a4a',{life:.5})}
      for(let n=FX.due(f.i,'jf',6,dt);n>0;n--)FX.dust(f.x+(Math.random()-.5)*r*2,f.y+r*.7,1,null,{lo:6,hi:24});
    }else if(S.mode===3){
      for(let n=FX.due(f.i,'jz',5,dt);n>0;n--)FX.stars(f.x+(Math.random()-.5)*r*1.5,f.y-r-6+(Math.random()-.5)*6,1,'#f0dca4',{lo:2,hi:14,size:2.8,life:.4});
    }
  }};

LOOKS.drum={
  crest(fg,bg){                                           // a war drum under crossed sticks
    g.lineCap='round';g.lineJoin='round';g.fillStyle=fg;g.strokeStyle=fg;
    g.lineWidth=.07;g.beginPath();g.moveTo(-.54,-.62);g.lineTo(.2,-.04);g.moveTo(.54,-.62);g.lineTo(-.2,-.04);g.stroke();
    for(const s of [-1,1]){g.beginPath();g.arc(s*.54,-.62,.075,0,P2_TAU);g.fill()}
    g.beginPath();g.moveTo(-.46,0);g.lineTo(-.46,.42);g.quadraticCurveTo(0,.68,.46,.42);g.lineTo(.46,0);g.closePath();g.fill();
    g.beginPath();g.ellipse(0,0,.46,.17,0,0,P2_TAU);g.fill();
    g.strokeStyle=bg;g.lineWidth=.045;
    g.beginPath();g.ellipse(0,0,.37,.105,0,0,P2_TAU);g.stroke();
    g.beginPath();g.moveTo(-.39,.2);g.lineTo(-.2,.5);g.lineTo(0,.25);g.lineTo(.2,.5);g.lineTo(.39,.2);g.stroke();
  },
  under(f){for(const q of f.s.waves||[])drumWave(q,1)},    // the wave of each beat
  over(f){                                                // plain drumsticks that come down on the beat (brawl-parts3.js draws the real ones)
    const beat=Math.max(0,1-Math.max(0,f.s.t)*3);
    for(let k=-1;k<=1;k+=2){
      const tx=f.x+k*f.r*(1.36-.25*beat),ty=f.y-f.r*(.55-.6*beat);
      p2seg(f.x+k*f.r*1.02,f.y+f.r*.2,tx,ty,P2.ASH,1.5);
      p2disc(tx,ty,2.3);p2solid(P2.IVORY);
    }
  },
  rest(f,m,won){                                          // the fight is over: the winner's last waves run out, the loser's are gone
    const S=f.s,Q=S.waves;if(!Q)return;
    if(!won){Q.length=0;return}
    for(let i=Q.length-1;i>=0;i--){Q[i].d+=205*DT;if(Q[i].d>Q[i].max)Q.splice(i,1)}
    if(S.t<.3)S.t=.3;
  }};
// The wave of a beat: a pale crescent that travels the way it was sent and fades; the big fourth one is gold and doubled.
// (The owner, 2026-12-30: "keep the original rework pulse"; a train of ripples that bent the floor was tried and turned down.)
function drumWave(q,al){
  const k=Math.max(0,1-q.d/q.max),N=18,th=(q.big?6.5:3.6)*(.45+.55*k),a=g.globalAlpha;
  for(let pass=q.big?1:0;pass>=0;pass--){
    const R=q.d-pass*8;if(R<4)continue;
    g.beginPath();
    for(let i=0;i<=N;i++){const an=q.an-q.half+2*q.half*i/N,w=th*Math.sin(Math.PI*i/N)*(pass?.6:1);g.lineTo(q.x+Math.cos(an)*(R+w*.6),q.y+Math.sin(an)*(R+w*.6))}
    for(let i=N;i>=0;i--){const an=q.an-q.half+2*q.half*i/N,w=th*Math.sin(Math.PI*i/N)*(pass?.6:1);g.lineTo(q.x+Math.cos(an)*(R-w*.4),q.y+Math.sin(an)*(R-w*.4))}
    g.closePath();
    g.globalAlpha=a*al*(.2+.7*k)*(pass?.55:1);g.fillStyle=q.big?'#ffe9a6':'#f3ead6';g.fill();
  }
  g.globalAlpha=a;
}

LOOKS.volcano={
  crest(fg){                                              // a mountain with fire in its mouth
    g.lineJoin='round';g.fillStyle=fg;
    for(const p of [[0,-.46,.13],[.17,-.62,.1],[-.12,-.68,.08]]){g.beginPath();g.arc(p[0],p[1],p[2],0,P2_TAU);g.fill()}
    g.beginPath();g.moveTo(-.68,.58);g.lineTo(-.22,-.22);g.lineTo(-.1,-.12);g.lineTo(0,-.2);g.lineTo(.1,-.12);g.lineTo(.22,-.22);g.lineTo(.68,.58);g.closePath();g.fill();
    g.fillStyle='#f08a3c';
    g.beginPath();g.moveTo(-.1,-.12);g.lineTo(0,-.2);g.lineTo(.1,-.12);g.quadraticCurveTo(.12,.1,.2,.28);g.quadraticCurveTo(.08,.2,.04,.42);g.quadraticCurveTo(-.04,.14,-.14,.22);g.quadraticCurveTo(-.06,0,-.1,-.12);g.fill();
  },
  under(f){
    for(const q of f.s.vents){
      if(!q.hot){                                         // the warning: stone cracking, heat showing through
        const p=Math.min(1,q.t/.6),h=q.x*.37+q.y*.21;
        p2glow(q.x,q.y,q.r,'255,128,48',.12+.4*p);
        g.lineCap='round';g.lineJoin='round';g.beginPath();
        for(let k=0;k<7;k++){
          const a=k/7*P2_TAU+h,b=a+dsin(h*3+k*2.4)*.35,l1=q.r*.5*(.4+.6*p),l2=q.r*.92*(.4+.6*p);
          g.moveTo(q.x+dcos(a)*3,q.y+dsin(a)*3);g.lineTo(q.x+dcos(a)*l1,q.y+dsin(a)*l1);g.lineTo(q.x+dcos(b)*l2,q.y+dsin(b)*l2);
        }
        g.strokeStyle='rgba(9,11,13,.7)';g.lineWidth=2.8;g.stroke();
        g.strokeStyle='rgba(255,176,84,'+(.4+.6*p)+')';g.lineWidth=1.2;g.stroke();
        g.setLineDash([4,4]);p2disc(q.x,q.y,q.r);g.strokeStyle='rgba(255,200,130,.7)';g.lineWidth=1;g.stroke();g.setLineDash([]);
      }else{                                              // lava, cooling to dark crust
        const p=Math.max(.2,1-q.t/1.3),R=q.r*(.6+.4*p);
        const gr=g.createRadialGradient(q.x,q.y,0,q.x,q.y,R);
        gr.addColorStop(0,'#ffe09a');gr.addColorStop(.4*p+.05,'#f47a2c');gr.addColorStop(.85,'#8f2a14');gr.addColorStop(1,'#2a100a');
        g.globalAlpha=.6+.4*p;p2disc(q.x,q.y,R);g.fillStyle=gr;g.fill();g.globalAlpha=1;
        g.strokeStyle='rgba(9,11,13,.8)';g.lineWidth=1.6;g.stroke();
        p2glow(q.x,q.y,R+8,'255,128,48',.3*p);
        p2lite(q.x,q.y,R*1.5,'#ff8a3a',.5*p);
      }
    }
  },
  amb(f,e,m,dt){
    if(!p2on(m))return;
    for(const q of f.s.vents){
      const a=Math.random()*P2_TAU,d=Math.random()*q.r*.8,x=q.x+dcos(a)*d,y=q.y+dsin(a)*d;
      if(!q.hot){
        for(let n=FX.due(f.i,'vw',7,dt);n>0;n--)FX.embers(x,y,1,'#ff9a4a',{life:.45});
        for(let n=FX.due(f.i,'vd',3,dt);n>0;n--)FX.dust(x,y,1,null,{lo:4,hi:16,life:.35,size:3});
      }else{
        const p=Math.max(.2,1-q.t/1.3);
        for(let n=FX.due(f.i,'vl',9*p,dt);n>0;n--)FX.embers(x,y,1,Math.random()<.4?'#ffd27a':'#ff7a2a',{life:.7});
        for(let n=FX.due(f.i,'vb',3*p,dt);n>0;n--)FX.bubbles(x,y,1,'#ffb04a');
        for(let n=FX.due(f.i,'vs',1.5,dt);n>0;n--)FX.smoke(x,y,1,null,{lo:4,hi:14});
      }
    }
  }};

LOOKS.jester={
  crest(fg,bg){                                           // a fool's cap with bells
    g.lineJoin='round';g.lineCap='round';g.fillStyle=fg;
    for(const s of [-1,1]){                               // two horns that arch out and droop
      g.beginPath();g.moveTo(s*.16,-.32);g.quadraticCurveTo(s*.66,-.78,s*.7,-.04);g.quadraticCurveTo(s*.54,-.42,s*.36,-.08);g.closePath();g.fill();
    }
    g.beginPath();g.moveTo(-.38,.32);g.quadraticCurveTo(-.44,-.32,0,-.36);g.quadraticCurveTo(.44,-.32,.38,.32);g.quadraticCurveTo(0,.46,-.38,.32);g.fill();
    g.fillStyle=bg;                                       // the band, and the seam of the motley
    g.beginPath();g.moveTo(-.36,.13);g.quadraticCurveTo(0,.25,.36,.13);g.lineTo(.37,.22);g.quadraticCurveTo(0,.34,-.37,.22);g.closePath();g.fill();
    g.fillRect(-.02,-.34,.04,.5);
    g.fillStyle='#e7c46a';                                // bells
    for(const p of [[-.7,.05,.09],[.7,.05,.09],[0,-.42,.075]]){g.beginPath();g.arc(p[0],p[1],p[2],0,P2_TAU);g.fill()}
  },
  under(f){                                               // the caskets it has tossed, wherever they have bounced to
    for(const q of f.s.boxes){
      g.beginPath();g.rect(q.x-8,q.y-6,16,13);p2solid(P2.CRIMSON);
      g.beginPath();g.rect(q.x-9,q.y-8,18,4.5);p2solid(P2.CRIMSON_LO);
      g.fillStyle=P2.GOLD;g.fillRect(q.x-1.5,q.y-8,3,15);g.fillRect(q.x-8,q.y-.5,16,1.6);
      p2star(q.x,q.y-11,3+dsin(q.t*60)*1.2,P2.GOLD_HI);
      p2lite(q.x,q.y-11,9,'#ffd76a',.6);
    }
  },
  amb(f,e,m,dt){
    if(!p2on(m))return;
    for(const q of f.s.boxes)for(let n=FX.due(f.i,'jb',q.t>P2_FUSE-.8?26:7,dt);n>0;n--)FX.sparks(q.x,q.y-11,1,'#ffd76a',{dir:-1.57,spread:2.2,lo:40,hi:130,life:.22,grav:200,size:1});      // its fuse spits, faster when it is nearly out
  },
  arm(f,A,x1,y1,x2,y2){p2gem(x2,y2,5.2,A.a?'#2f6fb5':'#b5303f')}};   // the balls it juggles: no handle


LOOKS.pirate={
  crest(fg,bg){                                           // skull and crossed bones, one eye patched
    g.lineCap='round';g.lineJoin='round';g.strokeStyle=fg;g.fillStyle=fg;
    g.lineWidth=.12;g.beginPath();g.moveTo(-.52,.6);g.lineTo(.52,-.34);g.moveTo(.52,.6);g.lineTo(-.52,-.34);g.stroke();
    for(const p of [[-.52,.6],[.52,-.34],[.52,.6],[-.52,-.34]]){g.beginPath();g.arc(p[0],p[1],.09,0,P2_TAU);g.fill()}
    g.strokeStyle=bg;g.lineWidth=.07;
    g.beginPath();g.arc(0,-.12,.4,0,P2_TAU);g.stroke();g.beginPath();g.rect(-.22,.12,.44,.32);g.stroke();
    g.beginPath();g.arc(0,-.12,.4,0,P2_TAU);g.fill();g.beginPath();g.rect(-.22,.12,.44,.32);g.fill();
    g.fillStyle=bg;
    g.beginPath();g.arc(-.16,-.12,.11,0,P2_TAU);g.fill();
    g.beginPath();g.moveTo(0,.04);g.lineTo(-.055,.14);g.lineTo(.055,.14);g.closePath();g.fill();
    g.lineWidth=.035;g.beginPath();for(const x of [-.11,0,.11]){g.moveTo(x,.3);g.lineTo(x,.44)}g.stroke();
    g.fillStyle='#0b0d10';g.strokeStyle='#0b0d10';
    g.beginPath();g.arc(.16,-.12,.13,0,P2_TAU);g.fill();
    g.lineWidth=.05;g.beginPath();g.moveTo(-.33,-.36);g.lineTo(.38,-.02);g.stroke();
  },
  arm(f,A,x1,y1,x2,y2,an){                                // cutlass: a curved blade with a brass guard
    const L=dhyp(x2-x1,y2-y1);
    g.save();g.translate(x1,y1);g.rotate(an);
    const q=g.createLinearGradient(0,-7,0,3);q.addColorStop(0,'#f2f5f7');q.addColorStop(.55,P2.STEEL);q.addColorStop(1,P2.STEEL_LO);
    g.beginPath();g.moveTo(5,-2.8);g.quadraticCurveTo(L*.6,-7.5,L+1,-5);g.quadraticCurveTo(L*.72,-.4,5,2.8);g.closePath();p2solid(q);
    g.beginPath();g.rect(-2,-2.4,6,4.8);p2solid(P2.LEATHER);
    g.beginPath();g.moveTo(3.4,-5.2);g.lineTo(6,-5.2);g.lineTo(6,5.2);g.lineTo(3.4,5.2);g.closePath();p2solid(P2.GOLD);
    g.restore();
  },
  top(f){                                                 // chain and hook, over both fighters: the hook bites into the rival
    const h=f.s.hook;
    if(!h)return;
    if(f.s.reel>0)p2lite(h.x,h.y,12,'#ffffff',.5);
    const dx=h.x-f.x,dy=h.y-f.y,d=dhyp(dx,dy)||1;
    if(d>f.r+2){
      g.lineCap='butt';g.setLineDash([3.2,2.2]);g.beginPath();g.moveTo(f.x+dx/d*f.r,f.y+dy/d*f.r);g.lineTo(h.x,h.y);
      g.strokeStyle=P2.EDGE;g.lineWidth=3.4;g.stroke();g.strokeStyle=P2.STEEL_LO;g.lineWidth=1.8;g.stroke();g.setLineDash([]);
    }
    g.save();g.translate(h.x,h.y);g.rotate(datan2(dy,dx));
    g.beginPath();g.moveTo(-7,0);g.lineTo(1,0);g.arc(1,4.2,4.2,-1.5708,2.5);p2rod(P2.STEEL,2);
    p2disc(-8.5,0,1.9);g.strokeStyle=P2.EDGE;g.lineWidth=2.4;g.stroke();g.strokeStyle=P2.STEEL;g.lineWidth=1;g.stroke();
    g.restore();
  },
  amb(f,e,m,dt){
    const h=f.s.hook;
    if(!h||!p2on(m))return;
    if(f.s.reel>0){
      const sp=dhyp(f.vx,f.vy)||1;
      for(let n=FX.due(f.i,'pr',14,dt);n>0;n--){const t=Math.random();FX.sparks(f.x+(h.x-f.x)*t,f.y+(h.y-f.y)*t,1,'#d7dde2',{lo:20,hi:80,life:.2,size:1})}
      for(let n=FX.due(f.i,'pd',10,dt);n>0;n--)FX.dust(f.x-f.vx/sp*f.r+(Math.random()-.5)*f.r,f.y-f.vy/sp*f.r+(Math.random()-.5)*f.r,1,null,{lo:6,hi:26});
    }else for(let n=FX.due(f.i,'ph',12,dt);n>0;n--)FX.sparks(h.x,h.y,1,'#d7dde2',{lo:6,hi:30,life:.2,size:.9});
  }};

LOOKS.wizard={
  crest(fg,bg){                                           // the hat
    g.lineJoin='round';g.fillStyle=fg;
    g.beginPath();g.ellipse(0,.38,.64,.15,0,0,P2_TAU);g.fill();
    g.beginPath();g.moveTo(-.37,.34);g.quadraticCurveTo(-.18,-.26,.2,-.72);g.quadraticCurveTo(.16,-.2,.37,.34);g.closePath();g.fill();
    g.fillStyle=bg;g.beginPath();g.moveTo(-.34,.2);g.quadraticCurveTo(0,.31,.34,.2);g.lineTo(.36,.3);g.quadraticCurveTo(0,.41,-.36,.3);g.closePath();g.fill();
    g.beginPath();for(let k=0;k<8;k++){const a=k/8*P2_TAU-1.5708,q=k%2?.045:.13;g.lineTo(.02+dcos(a)*q,-.1+dsin(a)*q)}g.closePath();g.fill();
  },
  over(f){
    const a=f.aim+.9,c=dcos(a),s=dsin(a),r=f.r;   // staff, crystal at the tip
    p2seg(f.x+c*(r-2),f.y+s*(r-2),f.x+c*(r+13),f.y+s*(r+13),P2.WOOD,2);
    p2disc(f.x+c*(r+11.5),f.y+s*(r+11.5),1.9);p2solid(P2.GOLD);
    p2glow(f.x+c*(r+16),f.y+s*(r+16),8,'120,220,240',.5);
    p2lite(f.x+c*(r+16),f.y+s*(r+16),9,'#7fe7ff',.5);
    p2gem(f.x+c*(r+16),f.y+s*(r+16),3.4,'#3bb4cc');
  },
  top(f){                                                 // spells in flight, over both fighters
    for(const q of f.s.spells){
      const sp=dhyp(q.vx,q.vy)||1,ux=q.vx/sp,uy=q.vy/sp;
      if(q.fire){                                         // fireball, trailing embers
        p2lite(q.x,q.y,q.r*2.4,'#ff8a3a',.7);
        for(let k=3;k>=1;k--)p2glow(q.x-ux*k*6,q.y-uy*k*6,q.r+3-k*1.5,'255,140,50',.5-k*.12);
        p2glow(q.x,q.y,q.r+8,'255,140,50',.6);
        const gr=g.createRadialGradient(q.x,q.y,0,q.x,q.y,q.r*.8);gr.addColorStop(0,'#fff3c4');gr.addColorStop(1,'#ff8a2c');
        p2disc(q.x,q.y,q.r*.8);g.fillStyle=gr;g.fill();
      }else if(q.push){                                   // bolt of force: a hard violet star, turning as it flies
        p2lite(q.x,q.y,q.r*2.2,'#b79cff',.6);
        g.save();g.translate(q.x,q.y);g.rotate(q.t*14);
        g.beginPath();for(let k=0;k<8;k++){const a=k/8*P2_TAU,d=k%2?q.r*.45:q.r*1.25;g.lineTo(dcos(a)*d,dsin(a)*d)}g.closePath();
        g.fillStyle='#b79cff';g.fill();g.strokeStyle='rgba(30,18,66,.85)';g.lineWidth=1;g.lineJoin='round';g.stroke();
        g.restore();
        p2disc(q.x,q.y,q.r*.36);g.fillStyle='#f4eeff';g.fill();
      }else{                                              // frost shard
        p2glow(q.x,q.y,12,'150,220,255',.5);p2lite(q.x,q.y,14,'#9fe0ff',.6);
        g.beginPath();g.moveTo(q.x+ux*9,q.y+uy*9);g.lineTo(q.x-uy*4,q.y+ux*4);g.lineTo(q.x-ux*9,q.y-uy*9);g.lineTo(q.x+uy*4,q.y-ux*4);g.closePath();
        g.fillStyle='#d9f3ff';g.fill();g.strokeStyle='rgba(20,44,66,.85)';g.lineWidth=1;g.lineJoin='round';g.stroke();
        g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=.8;g.beginPath();g.moveTo(q.x+ux*7,q.y+uy*7);g.lineTo(q.x-ux*7,q.y-uy*7);g.stroke();
      }
    }
  },
  amb(f,e,m,dt){
    if(!p2on(m))return;
    const a=f.aim+.9;
    for(let n=FX.due(f.i,'wc',2,dt);n>0;n--)FX.stars(f.x+dcos(a)*(f.r+16),f.y+dsin(a)*(f.r+16),1,'#7fe7ff',{lo:0,hi:8,size:3,life:.35});
    for(const q of f.s.spells){
      if(q.fire){
        for(let n=FX.due(f.i,'wf',16,dt);n>0;n--)FX.embers(q.x+(Math.random()-.5)*q.r,q.y+(Math.random()-.5)*q.r,1,Math.random()<.4?'#ffd27a':'#ff8a3a',{life:.4,lo:2,hi:16});
        for(let n=FX.due(f.i,'ws',2,dt);n>0;n--)FX.smoke(q.x,q.y,1,null,{lo:2,hi:10,life:.5,size:3});
      }else if(!q.push)for(let n=FX.due(f.i,'wi',12,dt);n>0;n--)FX.flakes(q.x+(Math.random()-.5)*8,q.y+(Math.random()-.5)*8,1,'#dff6ff',{life:.4,lo:2,hi:14});
    }
  }};

// ---------- standing down (Build 117) ----------
// rest(f,m,won,t,first): the page calls it on every step after a fight is decided, for both fighters (coast() in
// brawl-app.js; the notes are in brawl-looks.js). The rules have stopped, so this puts away what a class was in the
// middle of: the winner is left as itself, what it laid out for the rival goes, a loser's things go at once.
// An action that made a fighter k times as fast has ended: the extra speed becomes a push, which dies away as any push does.
function p2ease(f,k){
  let X=(f.kx||0)+f.vx*(k-1),Y=(f.ky||0)+f.vy*(k-1);
  const q=Math.sqrt(X*X+Y*Y),top=typeof KICK_MAX==='number'?KICK_MAX:430;
  if(q>top){X*=top/q;Y*=top/q}
  f.kx=X;f.ky=Y;
}
// Archer: arrows in the air fly on and out; the spikes in the walls are drawn on through them (the arena is cut off at its walls)
LOOKS.archer.rest=function(f,m,won,t){
  const A=f.s.arrows;if(!A||!A.length)return;
  if(!won){A.length=0;return}
  for(let i=A.length-1;i>=0;i--){
    const q=A[i],c=dcos(q.an),s=dsin(q.an);
    if(q.stuck){
      q.x+=c*70*DT;q.y+=s*70*DT;q.tx=q.x-c*24;q.ty=q.y-s*24;
      if(t>=.45)A.splice(i,1);
    }else{
      q.x+=c*360*DT;q.y+=s*360*DT;
      if(q.x<-20||q.x>AW+20||q.y<-20||q.y>AW+20)A.splice(i,1);
    }
  }
};
// Lighthouse: the lamp goes out. The beams draw back to it, still turning with it, and are gone (its halo is its own)
LOOKS.beacon.rest=function(f,m,won,t){
  const B=f.s.beams;if(!B||!B.length)return;
  if(!won||t>=.45){B.length=0;return}
  const n=B.length>>1,k=1-t/.45;
  for(let j=0;j<n;j++){const an=f.ang+j*6.2832/n,c=dcos(an),s=dsin(an),L=p2ray(f.x,f.y,c,s)*k;B[2*j]=f.x+c*L;B[2*j+1]=f.y+s*L}
};
// Juggernaut: a wind-up is dropped (it was already going the way it will go on), a charge runs out as a push does, and
// a daze is shaken off
LOOKS.jugger.rest=function(f,m,won){
  const S=f.s;S.late=0;if(!S.mode)return;
  if(won&&S.mode===3){if(S.t>.25)S.t=.25;S.t-=DT;if(S.t>0)return}
  else if(won&&S.mode===2)p2ease(f,3);
  S.mode=0;S.t=p2rest(f);
};
// Drummer: a beat already sounded rolls on and dies away; the sticks come up off the skin and are held there
LOOKS.drum.rest=function(f,m,won){
  const S=f.s,Q=S.rings;
  if(!won){if(Q)Q.length=0;return}
  if(Q)for(let i=Q.length-1;i>=0;i--){Q[i].r+=165*DT;if(Q[i].r>Q[i].max)Q.splice(i,1)}
  const cd=FIGHTERS.drum.cd/(f.spdMul||1),to=Math.max(.13,Math.min(S.t,cd-.33));
  if(S.t>to)S.t=Math.max(to,S.t-DT);else if(S.t<to)S.t=Math.min(to,S.t+DT);
};
// Volcano: lava cools over (as the rules cool it, only faster) and closes; a crack that has not erupted closes again
LOOKS.volcano.rest=function(f,m,won){
  const V=f.s.vents;if(!V||!V.length)return;
  if(!won){V.length=0;return}
  for(let i=V.length-1;i>=0;i--){
    const q=V[i];
    if(q.hot){q.t+=DT*3;if(q.t>1)q.r*=.86;if(q.t>1.3)V.splice(i,1)}
    else{q.t-=DT*2.5;if(q.t<=0)V.splice(i,1)}
  }
};
// Jester: the caskets were for the rival. Those in the air fly on, straight, and out (the arena is cut off at its walls)
LOOKS.jester.rest=function(f,m,won){
  const B=f.s.boxes;if(!B||!B.length)return;
  if(!won){B.length=0;return}
  for(let i=B.length-1;i>=0;i--){const q=B[i];q.x+=(q.vx||0)*DT;q.y+=(q.vy||0)*DT;if(!(q.vx||q.vy)||q.x<-20||q.x>AW+20||q.y<-20||q.y>AW+20)B.splice(i,1)}
};
// Pirate: the hook lets go and is wound back in, as after a miss; the haul runs out as a push does
LOOKS.pirate.rest=function(f,m,won){
  const S=f.s;
  if(!won){S.hook=null;S.reel=0;S.armed=false;return}
  if(S.reel>0){p2ease(f,2.8);S.reel=0}
  S.armed=false;
  const h=S.hook;if(!h)return;
  h.out=0;
  const d=dhyp(f.x-h.x,f.y-h.y)||1,st=Math.min(d,520*DT);
  h.x+=(f.x-h.x)/d*st;h.y+=(f.y-h.y)/d*st;
  if(d<f.r+10)S.hook=null;
};
// Wizard: spells in the air fly on, straight, and out
LOOKS.wizard.rest=function(f,m,won){
  const Q=f.s.spells;if(!Q||!Q.length)return;
  if(!won){Q.length=0;return}
  for(let i=Q.length-1;i>=0;i--){const q=Q[i];q.x+=q.vx*DT;q.y+=q.vy*DT;if(q.x<-15||q.x>AW+15||q.y<-15||q.y>AW+15)Q.splice(i,1)}
};
