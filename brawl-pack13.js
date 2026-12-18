// Candidate units for Duel King, pack 13: ranks and machines. Loaded only by units.html (the review page for new units),
// never by index.html, so nothing here is part of the game's rules or its ladder yet. Each class adds a row to FIGHTERS,
// a block to BEHAVE and its art to LOOKS. The first half is pure simulation (it loads in Node with only the game's
// simulation files before it); the second half is drawing and only runs in the page. Every top-level name here starts
// with p13 / P13.

// ---------- simulation ----------
// As in brawl-sim.js, dmg is each class's single damage dial and f.sig (0-3) is the level of its own upgrade.
// Round 2 (the owner's review of the first page): the Marine is the Grenadier, the Admiral is the Galleon, the Marshal
// is gone, the Robot has rocket fists, the Ace no longer leaves the arena, and every class says what it sounds like
// (sfx on its row, and {k:'snd'} events at the moments of its mechanic, which only the review page reads).
// Round 3 (the review with sound): the Soldier's rifle reports once for every round, and the Captain heals on its
// ground, shows each thing the ground gives it on itself, and has a standard of real cloth and a fence of posts and rope.
FIGHTERS.slapper  ={name:'Slapper',  color:'#f08a6b',hp:100,speed:185,spin:5.2,  dmg:13.12,long:0.068,long3:0.042,cd:.4, arms:[{a:0,l:24,head:7.5,hs:[.4,0,.82,0]}],desc:'One open hand. Its slap sends the rival flying, and the wall they hit is what hurts.',sig:['Backhand','A harder slap and a harder slam'],sfx:{hit:'slap'}};
FIGHTERS.grenadier={name:'Grenadier',color:'#4a6b3a',hp:100,speed:165,spin:0,    dmg:19.3,long:0.041,long3:0.047,cd:1.9,arms:[],desc:'Lobs grenades from a launcher. They bounce and roll about the floor before they blow.',sig:['Frag','A bigger, harder blast'],sfx:{hit:'',shot:'launch'}};
FIGHTERS.soldier  ={name:'Soldier',  color:'#5d6d7e',hp:100,speed:165,spin:.0001,dmg:12.28,long:0.068,long3:0.052,cd:.8, arms:[{a:0,l:33}],desc:'Empties its magazine in bursts, then fixes its bayonet, levels it and charges.',sig:['Veteran','Harder charges; a fourth shot'],sfx:{hit:'punch',shot:'rifle'}};
FIGHTERS.centurion={name:'Centurion',color:'#b8443a',hp:100,speed:170,spin:4.6,  dmg:12.64,long:0.132,long3:0.151,cd:.35,arms:[{a:0,l:24}],desc:'Throws heavy javelins that stick in its rival and slow it down, then closes in with a short sword.',sig:['Triarius','One more javelin; they stay in longer and come back sooner'],sfx:{hit:'slash',shot:'whoosh'}};
FIGHTERS.captain  ={name:'Captain',  color:'#3a7bd5',hp:72,speed:170,spin:4.5,  dmg:13.01,long:0.038,long3:0.089,cd:.42,arms:[{a:0,l:28}],desc:'Plants its standard and ropes off the ground round it, and the rope keeps it there. On that ground it heals, its sword grows and hits far harder, and it raises a shield.',sig:['Colours','More ground, a stronger rally and faster healing; plants again sooner'],sfx:{hit:'slash'}};
FIGHTERS.general  ={name:'General',  color:'#7a6a3a',hp:100,speed:155,spin:0,    dmg:25.99,long:-0.014,long3:0.013,cd:3.6,arms:[],desc:'Sounds the horn and its soldiers come at the rival in a line, a column, a wedge, a pincer or a skirmish, never the same twice running.',sig:['Reserves','One more soldier in each formation'],sfx:{hit:'slash'}};
FIGHTERS.galleon  ={name:'Galleon',  color:'#20506b',hp:100,speed:160,spin:0,    dmg:17.53,long:0.039,long3:0.094,cd:2.2,arms:[],desc:'A ship of the line. When its rival comes alongside it fires every cannon down both flanks: ahead of it and astern are safe.',sig:['Gun deck','One more cannon on each side'],sfx:{hit:'heavy'}};
FIGHTERS.ace      ={name:'Ace',      color:'#d9a441',hp:100,speed:205,spin:0,    dmg:15.1,long:0.074,long3:0.059,cd:.4, arms:[],desc:'A fighter plane. It never stops flying: it banks round the floor, lines its rival up and strafes it, then pulls away and comes round again.',sig:['Ace of aces','Longer bursts, and sooner'],sfx:{hit:'tick'}};
FIGHTERS.robot    ={name:'Robot',    color:'#9aa5b1',hp:100,speed:155,spin:0,    dmg:17.95,long:0.026,long3:0.087,cd:2,arms:[],desc:'Fires its steel fists like rockets. A fist punches the rival away and flies home; until it docks, that side is wide open.',sig:['Twin rockets','Faster fists, sooner; from the second level both fire together'],sfx:{hit:'heavy'}};
ROSTER.push('slapper','grenadier','soldier','centurion','captain','general','galleon','ace','robot');

const p13clamp=(v,r)=>Math.min(AW-r,Math.max(r,v));
const P13_RIFLE=.72;                                       // the Soldier's rifle is this share of its arm; the rest is the bayonet
const P13_FIST=9;                                          // how big the Robot's fist is, for what it hits
const P13_HEAL=4;                                          // the health the Captain regains each second on its own ground (one more for each level of its upgrade)
// an angle brought into -PI..PI (the turn from one heading to another)
function p13wrap(d){d=d%6.283185307179586;return d>D_PI?d-6.283185307179586:d<-D_PI?d+6.283185307179586:d}
const p13turn=(d,lim)=>d>lim?lim:d<-lim?-lim:d;            // a turn, no faster than lim
const p13ease=u=>u<=0?0:u>=1?1:u*u*(3-2*u);                // 0 to 1, starting and stopping gently
// which walls a fighter is against: 1 left, 2 right, 4 top, 8 bottom
function p13walls(e){return (e.x<e.r+1.5?1:0)|(e.x>AW-e.r-1.5?2:0)|(e.y<e.r+1.5?4:0)|(e.y>AW-e.r-1.5?8:0)}
// a sound for the review page: n is its name, v its loudness (0 to 1.5), r its pitch (0.5 to 2); nothing else reads it
function p13snd(m,f,n,v,r){const o={k:'snd',n,x:f.x,y:f.y,i:f.i};if(v!==undefined)o.v=v;if(r!==undefined)o.r=r;m.events.push(o)}
// a push that moves it without turning the way it is steering (a gun's recoil): the same impulse as m.shove, all of it kept as kick
function p13kick(f,m,nx,ny,p){const vx=f.vx,vy=f.vy;m.shove(f,nx,ny,p);const X=f.vx+f.kx,Y=f.vy+f.ky;f.vx=vx;f.vy=vy;f.kx=X-vx;f.ky=Y-vy}

// Slapper: the hand itself hardly hurts. A slap throws the rival, and for a moment after it the rival is "slapped": the
// first wall it is thrown into slams it, and that is the blow. A rival slapped out in the middle of the floor, or along
// a wall instead of into it, gets off lightly. (Until Build 117 the Slapper then turned on the spot, twice, to go after
// what it had slapped. The owner does not want bodies that turn themselves at the rival: the slap and the slam are
// the class, and the Slapper goes on the way the blow left it going.)
BEHAVE.slapper={
  init(f){const S=f.s;S.t=0;S.dx=0;S.dy=0;S.was=0;S.word=-9;S.slam=0;for(const a of f.arms)if(!a.extra)a.dmg*=1+.25*f.sig},
  tick(f,e,m,rage){
    const D=FIGHTERS.slapper,S=f.s,near=p13walls(e);
    if(S.t>0){
      S.t-=DT;
      // a wall counts when the rival has just come up against it, or was thrown at it from where it stood
      const hit=w=>(near&w)&&(!(S.was&w)||(w===1?S.dx<-.25:w===2?S.dx>.25:w===4?S.dy<-.25:S.dy>.25));
      const w=hit(1)?1:hit(2)?2:hit(4)?4:hit(8)?8:0;
      if(w&&!e.gone){
        S.t=0;
        const wx=w===1?0:w===2?AW:e.x,wy=w===4?0:w===8?AW:e.y,nd=w===1?0:w===2?D_PI:w===4?D_HPI:-D_HPI;
        m.events.push({k:'fx',n:'shards',x:wx,y:wy,num:9,col:'#a9a69e',dir:nd,spread:2.4,lo:70,hi:210,i:f.i});
        m.events.push({k:'fx',n:'shake',r:4});
        m.events.push({k:'snd',n:'slam',x:wx,y:wy,i:f.i,v:1.1});
        if(m.t-S.word>1){S.word=m.t;m.events.push({k:'text',x:e.x,y:e.y-e.r,txt:'Slam',col:'#ffe2c8',i:f.i})}
        S.slam=1;m.hurt(e,D.dmg*1.6*(1+.25*f.sig)*f.dmgMul*rage,f);S.slam=0;
      }
    }
    S.was=near;
  },
  dealt(f,v,dmg,m){
    const D=FIGHTERS.slapper,S=f.s;
    if(S.slam||!(f.cd>D.cd/f.spdMul-DT*.5))return;         // only the hand slaps: strike() has this moment set its cooldown
    const d=gap(v,f)||1;
    S.dx=(v.x-f.x)/d;S.dy=(v.y-f.y)/d;S.t=.8;S.was=p13walls(v);
    m.knock(v,f,2.4);
  }};

// Grenadier: a grenade launcher. Each grenade is lobbed: it goes up over the floor (z is how high it is; while it is
// well up it passes over a fighter), comes down about where its rival will be, hops twice and rolls on, off the walls,
// until its fuse runs out. One that touches the rival once it is down goes off at once. The blast throws the rival
// clear. Its own grenades do nothing to it.
BEHAVE.grenadier={
  init(f){f.s.g=[];f.s.t=1;f.s.kick=0},
  tick(f,e,m,rage){
    const D=FIGHTERS.grenadier,S=f.s,G=S.g,R=36+6*f.sig;
    if(S.kick>0)S.kick-=DT;
    S.t-=DT;
    if(S.t<=0&&!e.gone&&G.length<3){
      S.t=D.cd/f.spdMul;S.kick=.22;
      // thrown to land where the rival will be in a little over half a second (it is in the air that long); a long
      // throw comes down short and bounces on
      const T=.575,tx=p13clamp(e.x+e.vx*T*.8,8),ty=p13clamp(e.y+e.vy*T*.8,8),an=datan2(ty-f.y,tx-f.x)+(m.rnd()-.5)*.16;
      const x0=f.x+dcos(an)*(f.r+19),y0=f.y+dsin(an)*(f.r+19),sp=Math.min(300,Math.max(70,dhyp(tx-x0,ty-y0)/T));
      G.push({x:x0,y:y0,vx:dcos(an)*sp,vy:dsin(an)*sp,z:6,vz:185,t:0,n:0});
      m.events.push({k:'shot',x:f.x,y:f.y,i:f.i});
    }
    for(let i=G.length-1;i>=0;i--){
      const q=G[i];
      q.t+=DT;q.x+=q.vx*DT;q.y+=q.vy*DT;
      if(q.x<4){q.x=4;q.vx=Math.abs(q.vx)*.85;q.vy*=.85}else if(q.x>AW-4){q.x=AW-4;q.vx=-Math.abs(q.vx)*.85;q.vy*=.85}
      if(q.y<4){q.y=4;q.vy=Math.abs(q.vy)*.85;q.vx*=.85}else if(q.y>AW-4){q.y=AW-4;q.vy=-Math.abs(q.vy)*.85;q.vx*=.85}
      if(q.z>0||q.vz>0){                                    // in the air
        q.vz-=680*DT;q.z+=q.vz*DT;
        if(q.z<=0){
          q.z=0;
          if(q.vz<-60){q.vz*=-.42;q.vx*=.72;q.vy*=.72;if(!q.n++)m.events.push({k:'snd',n:'knock',x:q.x,y:q.y,i:f.i,v:.5})}
          else q.vz=0;
        }
      }else{const k=1-.9*DT;q.vx*=k;q.vy*=k}                // rolling: it loses its way slowly
      const far=e.gone?1e9:dhyp(q.x-e.x,q.y-e.y);
      if(!(far<e.r+4&&q.z<10)&&q.t<2.1)continue;
      G.splice(i,1);
      m.events.push({k:'boom',x:q.x,y:q.y,i:f.i});
      m.events.push({k:'fx',n:'explode',x:q.x,y:q.y,r:R*.8,i:f.i});
      if(far<R+e.r){m.hurt(e,D.dmg*(1+.15*f.sig)*f.dmgMul*rage,f);m.knock(e,q)}
    }
  }};

// Soldier: one drill, always in the same order. (0) It fires its magazine: three bursts, each only when the rifle has
// swung round onto the rival; the rounds of a burst leave six steps (0.1 s) apart, each with its own report. (1) The
// magazine is empty: it fixes its bayonet as it goes, which slides out along the barrel to the arm's full reach
// (S.out). (2) It levels the rifle along the way it is ALREADY going and carries it so, waiting for its chance: the
// moment its rival is going to cross that line (p13chance), it draws the rifle back (S.pull: a fifth of a second,
// S.go). (3) It runs, straight on along that same line, point first; the run ends when the bayonet goes home, when it
// meets a wall, or after a second. (4) It unfixes and reloads; so it does too if no chance has come in five seconds.
// The bare muzzle is only a prod, and so is the bayonet while it is only carried; drawn back and in the run it hits
// for double. Build 117 (the owner: "it's weird when they start drifting or moving towards the rival autonomously"):
// until then it slowed almost to a halt to fix the bayonet, stood and turned itself to face its rival, and steered
// its run at it. Now its body never turns or stops by itself: only the rifle is pointed.
// Will a run straight on along the way f is going put the point in its rival? Both are played forward a step at a
// time: f straight on, at its own pace for `wait` seconds and then picking up to twice that as S.sp does; the rival as
// it is going, its kick dying away, off the walls. L is the rifle's whole reach beyond its rim, and the point may be
// laid up to P13_LAY to either side of the way it runs. False if a wall comes first, or if they would meet before the
// run has begun.
const P13_LAY=.6;
function p13chance(f,e,wait,L){
  const sp=dhyp(f.vx,f.vy)||1,hx=f.vx/sp,hy=f.vy/sp,still=e.stunT>0,es=still?0:e.slowT>0?.6:1,fs=f.slowT>0?.6:1;
  let pace=f.s.sp,x=f.x,y=f.y,ex=e.x,ey=e.y,evx=e.vx*es,evy=e.vy*es,kx=still?0:e.kx,ky=still?0:e.ky;
  for(let t=0;t<wait+.7;t+=DT){
    const v=f.speed*pace*fs*DT;
    pace+=t<wait?(1-pace)*9*DT:(2-pace)*7*DT;
    x+=hx*v;y+=hy*v;
    if(x<f.r||x>AW-f.r||y<f.r||y>AW-f.r)return false;
    ex+=(evx+kx)*DT;ey+=(evy+ky)*DT;kx*=.93;ky*=.93;
    if(ex<e.r){ex=2*e.r-ex;evx=-evx;kx=-kx}else if(ex>AW-e.r){ex=2*(AW-e.r)-ex;evx=-evx;kx=-kx}
    if(ey<e.r){ey=2*e.r-ey;evy=-evy;ky=-ky}else if(ey>AW-e.r){ey=2*(AW-e.r)-ey;evy=-evy;ky=-ky}
    const rx=ex-x,ry=ey-y,d=dhyp(rx,ry),fore=rx*hx+ry*hy;
    if(d<f.r+L+e.r*.5&&fore>0&&Math.abs(rx*hy-ry*hx)<d*.56+e.r*.5)return t>=wait;      // within the point's reach, and no more than P13_LAY off the bow (.56 is its sine)
  }
  return false;
}
function p13soldierArm(f){
  const S=f.s,hot=S.mode===3||(S.mode===2&&S.go>0);
  for(let k=0;k<f.arms.length&&k<S.l.length;k++){
    const a=f.arms[k];if(a.extra)continue;
    a.l=Math.max(S.l[k]*P13_RIFLE,(S.l[k]+2)*S.out-2)-S.pull;
    a.dmg=S.d[k]*(hot?2*(1+.3*f.sig):.4);
  }
}
BEHAVE.soldier={
  init(f){
    const S=f.s;
    S.mode=0;S.t=0;S.mag=3;S.burst=.6;S.left=0;S.n=3;S.gap=0;S.out=0;S.pull=0;S.sp=1;S.hit=0;S.go=0;S.l=[];S.d=[];
    for(const a of f.arms){S.l.push(a.l);S.d.push(a.dmg)}
    p13soldierArm(f);
  },
  tick(f,e,m,rage){
    const D=FIGHTERS.soldier,S=f.s,A=f.arms[0],cur=A?f.ang*A.rate+A.a:0,h=datan2(f.vy,f.vx);      // h: the way it is going
    let want=1,to=f.aim,k=0,lim=1.3;                       // its pace; where the rifle should point; how it gets there (k=0: at a steady rate, else easing in)
    S.t-=DT;
    if(S.mode===0){
      if(S.left>0){
        S.gap-=DT;
        if(S.gap<=0){
          S.gap=.09;S.left--;
          m.shoot(f,D.dmg*.45);                                // (which also says {k:'shot'}: the report, one for every round)
          // the round leaves by the muzzle, along the barrel (unless the rival is inside the rifle's reach, where the
          // barrel is resting against it: then it is fired from the hip, as m.shoot has it)
          const q=m.bullets[m.bullets.length-1];
          if(A&&q&&q.own===f.i&&!e.gone&&gap(e,f)>f.r+A.l+e.r+2){
            const way=cur+(m.rnd()-.5)*.1,sp=dhyp(q.vx,q.vy);
            q.x=f.x+dcos(cur)*(f.r+A.l);q.y=f.y+dsin(cur)*(f.r+A.l);q.vx=dcos(way)*sp;q.vy=dsin(way)*sp;
            m.events.push({k:'fx',n:'flash',x:q.x,y:q.y,r:9,i:f.i});
          }
          if(S.left<=0&&S.mag<=0)S.t=.4;
        }
      }else if(S.mag>0){
        S.burst-=DT;
        if(S.burst<=0&&!e.gone&&Math.abs(p13wrap(f.aim-cur))<.35){S.burst=1.2/f.spdMul;S.n=S.left=f.sig>=2?4:3;S.gap=0;S.mag--}
      }else if(S.t<=0&&!e.gone){S.mode=1;S.t=.5;p13snd(m,f,'draw',.8)}
    }else if(S.mode===1){                                   // it fixes its bayonet as it goes
      lim=2.4;S.out=p13ease(1-Math.max(0,S.t)/.5);
      if(S.t<=0){
        S.mode=2;S.t=5;S.go=0;S.out=1;p13snd(m,f,'latch',.7);
        if(A)m.events.push({k:'fx',n:'flash',x:f.x+dcos(cur)*(f.r+S.l[0]),y:f.y+dsin(cur)*(f.r+S.l[0]),r:8,i:f.i});
      }
    }else if(S.mode===2){                                   // the rifle levelled along the way it is going: it waits for its rival to cross that line, then draws back
      k=11;lim=8;to=h;
      const there=!e.gone&&e.hp>0&&A;
      if(S.go>0){
        S.go-=DT;S.pull=5*p13ease(1-Math.max(0,S.go)/.2);
        if(S.go<=0&&there&&p13chance(f,e,0,S.l[0])){
          S.mode=3;S.t=1.1;S.hit=0;p13snd(m,f,'whoosh',.7,.8);
          m.events.push({k:'text',x:f.x,y:f.y-f.r,txt:'Charge',col:'#e8edf2',i:f.i});
        }                                                 // (if a blow or a bounce has spoilt it, the rifle is let forward again and it goes on waiting)
      }else{
        S.pull=Math.max(0,S.pull-32*DT);
        if(there&&p13chance(f,e,.2,S.l[0]))S.go=.2;
        else if(S.t<=0){S.mode=4;S.t=.7}                  // no chance came: back to the rifle
      }
    }else if(S.mode===3){                                   // the run: straight on, point first
      const off=e.gone?9:p13wrap(f.aim-h);
      want=2;k=14;lim=10;S.pull=Math.max(0,S.pull-32*DT);to=Math.abs(off)<1.3?h+p13turn(off,P13_LAY):h;      // the point is laid on its rival if the rival is nearly ahead: the rifle turns, the body does not
      if(S.t<=0||S.hit){S.mode=4;S.t=.7}
    }else{                                                  // it unfixes and reloads
      lim=2.4;S.pull=Math.max(0,S.pull-32*DT);S.out=p13ease(Math.max(0,S.t)/.7);
      if(S.t<=0){S.mode=0;S.out=0;S.mag=3;S.burst=.35;p13snd(m,f,'latch',.6,1.2)}
    }
    S.sp+=(want-S.sp)*Math.min(1,(S.mode===3?7:9)*DT);
    if(A){const turn=p13wrap(to-cur);f.ang+=(k?p13turn(turn*k*DT,lim*f.spdMul*DT):p13turn(turn,lim*f.spdMul*DT))/A.rate}
    p13soldierArm(f);
  },
  dealt(f,v,dmg,m){
    const D=FIGHTERS.soldier,S=f.s;
    if(S.mode<2||S.mode>3||(S.mode===2&&!(S.go>0))||!(f.cd>D.cd/f.spdMul-DT*.5))return;      // only the bayonet drawn back or run in: strike() has this moment set its cooldown
    p13snd(m,f,'slash',1);
    if(S.mode===3)S.hit=1;                                  // home: the run is over
  },
  bounce(f){if(f.s.mode===3&&f.s.t<.95)f.s.t=0},
  fast:f=>f.s.sp};

// Centurion: javelins first. One that hits stays in the rival and weighs it down (each takes 12% off its speed, given
// back when it falls out); one that misses is gone. With its hands empty it waits for the javelins to be brought up.
BEHAVE.centurion={
  init(f){const S=f.s;S.max=3+f.sig;S.n=S.max;S.t=1.3;S.back=0;S.jav=[];S.stuck=[]},
  tick(f,e,m,rage){
    const D=FIGHTERS.centurion,S=f.s,J=S.jav,K=S.stuck;
    if(S.n<=0){S.back-=DT;if(S.back<=0){S.n=S.max;if(S.t<.5)S.t=.5}}
    S.t-=DT;
    const d=gap(e,f)||1;
    if(S.t<=0&&S.n>0&&!e.gone&&d>f.r+e.r+28){
      S.t=2.2/f.spdMul;S.n--;if(S.n<=0)S.back=6-f.sig;
      const lead=d/340*.8,an=datan2(e.y+e.vy*lead-f.y,e.x+e.vx*lead-f.x)+(m.rnd()-.5)*.08;
      J.push({x:f.x+dcos(an)*(f.r+10),y:f.y+dsin(an)*(f.r+10),vx:dcos(an)*340,vy:dsin(an)*340,an});      // x, y: its point
      m.events.push({k:'shot',x:f.x,y:f.y,i:f.i});
    }
    for(let i=J.length-1;i>=0;i--){
      const q=J[i];
      q.x+=q.vx*DT;q.y+=q.vy*DT;
      const dd=e.gone?1e9:dhyp(q.x-e.x,q.y-e.y);
      if(dd<e.r+2){
        // it stays in: where on the ball it went in, and the way it stands out (leaning in towards the middle, so a
        // glancing one does not lie along the surface)
        const ux=(q.x-e.x)/(dd||1),uy=(q.y-e.y)/(dd||1);
        let dx=dcos(q.an)-ux*.8,dy=dsin(q.an)-uy*.8;const dl=dhyp(dx,dy)||1;dx/=dl;dy/=dl;
        const slow=e.speed*.12;
        e.speed-=slow;m.renorm(e);
        K.push({ux,uy,dx,dy,t:5+f.sig,slow});
        m.events.push({k:'fx',n:'shards',x:q.x,y:q.y,num:4,col:'#c9a877',dir:q.an+D_PI,spread:1.6,lo:40,hi:120,i:f.i});
        m.events.push({k:'snd',n:'wood',x:q.x,y:q.y,i:f.i,v:.8});
        m.hurt(e,D.dmg*1.1*f.dmgMul*rage,f);
        J.splice(i,1);continue;
      }
      if(q.x<0||q.x>AW||q.y<0||q.y>AW){
        m.events.push({k:'fx',n:'sparks',x:p13clamp(q.x,1),y:p13clamp(q.y,1),num:5,col:'#d7dde2',dir:q.an+D_PI,spread:2,lo:40,hi:140,i:f.i});
        J.splice(i,1);
      }
    }
    for(let i=K.length-1;i>=0;i--){
      const q=K[i];
      q.t-=DT;
      if(q.t>0)continue;
      e.speed+=q.slow;m.renorm(e);
      m.events.push({k:'fx',n:'shards',x:e.x+q.ux*e.r,y:e.y+q.uy*e.r,num:3,col:'#c9a877',lo:20,hi:70,i:f.i});
      K.splice(i,1);
    }
  }};

// Captain: where the standard stands is where it fights. The ground round the pole (S.R) is fenced off with posts and
// rope, and to the Captain that rope is a wall: it bounces off it as it bounces off the arena's own (a true bounce off
// the side of the fence it met; a blow that throws it at the rope is thrown back too), so while its colours stand it
// stays on its ground, rattling about inside the fence, and its rival must come to it. Its rival crosses the rope as
// it likes. Build 117 (the owner: "it's weird when they start drifting or moving towards the rival autonomously"):
// until then it was kept there by turning it (curved home when off its ground, its heading snapped back in at the
// rope) and every few seconds it sallied, its heading snapped at its rival. All of that is gone.
// On that ground, and only there, three things are true, each with its own sign on the Captain:
//   it heals (so much a second: the numbers rise from it twice a second, and stop the step it leaves);
//   its sword is nearly half as long again and three fifths stronger (S.k brings that in over a quarter of a second,
//   and the blade is drawn gilded by as much);
//   it carries a shield, turned towards its rival (S.sh, which only turns so fast): a blow from that side lands a
//   quarter lighter and rings on the shield; one from behind it lands whole.
// (A second blade was tried for the rally: two long blades fence everything off, its fights ran long and its damage
// dial had to be halved.) A rival that runs into the pole knocks the standard down, and until a new one is planted the
// Captain is an ordinary swordsman bouncing about the floor. What it pays for the healing and the shield is its health: 72
// where the others have 100 (with full health its fights ran to 30 seconds and its sword had to be blunted by a third),
// so off its ground it hits as before and falls sooner.
// For the drawing only: S.w is the wind in the cloth (it picks up when the Captain steps on and dies away slowly), and
// each standard carries ph, how far its ripple has run, so the ripple never jumps when the wind changes; S.rb is when
// it last came off the rope and S.rj which side of the fence that was (the rope there is seen to give).
// The fence has ten sides (P13_FENCE; a post at each corner, S.R from the pole): S.fn is the way out through each.
const P13_FENCE=10,P13_APO=.9511;                          // the middle of a side is this share of S.R from the pole
BEHAVE.captain={
  init(f){
    const S=f.s;
    S.b=null;S.fall=null;S.t=1.5;S.in=0;S.k=0;S.w=0;S.word=-9;S.snap=-9;S.R=64+6*f.sig;S.rb=-9;S.rj=0;S.fn=[];S.l=[];S.d=[];
    S.sh=datan2(f.vy,f.vx);S.clang=-9;S.heal=0;S.ht=0;S.away=9;S.was=9;
    for(let j=0;j<P13_FENCE;j++){const a=(j+.5)/P13_FENCE*6.2832+.3142;S.fn.push([dcos(a),dsin(a)])}
    for(const a of f.arms){S.l.push(a.l);S.d.push(a.dmg)}
  },
  tick(f,e,m,rage){
    const S=f.s;
    if(S.fall){S.fall.t-=DT;S.fall.ph+=DT*2.2;if(S.fall.t<=0)S.fall=null}
    if(!S.b){
      S.t-=DT;
      // planted where it stands, once it stands where the whole fence will fit on the floor
      if(S.t<=0&&f.x>S.R*.95+5&&f.x<AW-S.R*.95-5&&f.y>S.R+11&&f.y<AW-S.R-4){
        S.b={x:f.x,y:f.y,age:0,wind:f.x>AW*.5?-1:1,ph:0};
        m.events.push({k:'snd',n:'wood',x:f.x,y:f.y,i:f.i,v:1,r:.8});
        m.events.push({k:'fx',n:'shards',x:f.x,y:f.y,num:5,col:'#8f8a80',lo:30,hi:100,i:f.i});
      }
    }else{
      const B=S.b;
      B.age+=DT;B.ph+=DT*(2.2+11*S.w);
      if(B.age>.6&&!e.gone&&dhyp(e.x-B.x,e.y-B.y)<e.r+4){
        S.fall={x:B.x,y:B.y,t:.95,way:e.x>=B.x?-1:1,wind:B.wind,ph:B.ph,w:S.w};S.b=null;S.t=4-.6*f.sig;
        m.events.push({k:'text',x:B.x,y:B.y-30,txt:'Banner down',col:'#ffd9d2',i:e.i});
        m.events.push({k:'fx',n:'shards',x:B.x,y:B.y,num:6,col:'#8a6a44',lo:40,hi:130,i:f.i});
        m.events.push({k:'snd',n:'timber',x:B.x,y:B.y,i:f.i,v:.8,r:1.3});
      }
    }
    let inR=false;
    if(S.b){
      inR=S.b.age>.45;                                    // (its ground is its own once the fence is up)
      // The rope is a wall to it, from the moment the standard is planted: its rim may not pass the middle of any
      // side. Where it has, it is put back and bounces: what it had of speed out through that side, its own and any
      // blow's, is turned back in, exactly as the arena's walls turn it.
      const lim=Math.max(6,S.R*P13_APO-f.r);
      for(let j=0;j<P13_FENCE;j++){
        const nx=S.fn[j][0],ny=S.fn[j][1],out=(f.x-S.b.x)*nx+(f.y-S.b.y)*ny-lim;
        if(out<=0)continue;
        f.x-=nx*out;f.y-=ny*out;
        const vn=f.vx*nx+f.vy*ny,kn=f.kx*nx+f.ky*ny;
        if(vn>0){f.vx-=2*vn*nx;f.vy-=2*vn*ny;S.rb=m.t;S.rj=j}
        if(kn>0){f.kx-=2*kn*nx;f.ky-=2*kn*ny}
      }
    }
    S.away=inR?0:S.away+DT;
    if(inR&&!S.in&&S.was>.5){                             // it steps onto its ground (not just back over the rope it brushed): the cloth cracks out, and (not too often) the horn
      if(m.t-S.snap>1){S.snap=m.t;p13snd(m,f,'flagsnap',.9)}
      if(m.t-S.word>2.5){
        S.word=m.t;p13snd(m,f,'horn',.9);
        m.events.push({k:'text',x:f.x,y:f.y-f.r,txt:'Rallied',col:'#d6e6ff',big:true,i:f.i});
      }
    }
    // it heals there: the health comes every step, the number that says so twice a second
    if(inR&&f.hp>0&&f.hp<f.max){const h=Math.min(f.max-f.hp,(P13_HEAL+f.sig)*DT);f.hp+=h;S.heal+=h}
    if(S.ht>0)S.ht-=DT;
    if(inR&&S.heal>=1&&S.ht<=0){m.events.push({k:'heal',x:f.x,y:f.y,dmg:S.heal,i:f.i});S.heal=0;S.ht=.5}
    if(!inR)S.heal=0;                                     // (no number once it has left)
    S.in=inR?1:0;S.was=S.away;
    S.k=Math.max(0,Math.min(1,S.k+(inR?DT/.26:-DT/.2)));
    S.w=Math.max(0,Math.min(1,S.w+(inR?DT/.4:-DT/.9)));
    if(!e.gone)S.sh+=p13turn(p13wrap(f.aim-S.sh)*10*DT,6*DT);      // the shield comes round to face its rival
    const u=p13ease(S.k);
    for(let k=0;k<f.arms.length&&k<S.l.length;k++){const a=f.arms[k];if(a.extra)continue;a.l=S.l[k]*(1+.45*u);a.dmg=S.d[k]*(1+(.6+.15*f.sig)*u)}
  },
  guard(f,src,dmg,m){
    const S=f.s;
    if(!S.in||!src||src===f)return 1;
    if(Math.abs(p13wrap(datan2(src.y-f.y,src.x-f.x)-S.sh))>1.3)return 1;      // round the side of the shield
    if(m.t-S.clang>.4){
      S.clang=m.t;
      const sx=f.x+dcos(S.sh)*(f.r+3),sy=f.y+dsin(S.sh)*(f.r+3);
      m.events.push({k:'fx',n:'sparks',x:sx,y:sy,num:5,col:'#ecc27a',dir:S.sh,spread:1.8,lo:60,hi:170,i:f.i});
      m.events.push({k:'snd',n:'clang',x:sx,y:sy,i:f.i,v:.45,r:1.15});
    }
    return .8-.05*f.sig;
  }};

// General: it does not fight. Every few seconds it sounds the horn and a formation steps in through a wall (never the
// wall its rival is nearest, never the same wall or the same formation twice running), dresses for a second and comes
// on: a line abreast (tight, but short enough to step round), a column (narrow and fast), a wedge, a pincer (two short
// lines from opposite walls) or a skirmish (spread out, each at its own pace, all making for the rival). Line, column
// and wedge march at where the rival stood when the horn went. Each soldier is good for one blow; a rival with a
// weapon can cut them down as they come.
const P13_FORMS=['Line','Column','Wedge','Pincer','Skirmish'];
function p13muster(f,e,m){
  const S=f.s,Q=S.sol,n=5+f.sig;
  let kind=(m.rnd()*(S.kind<0?5:4))|0;if(S.kind>=0&&kind>=S.kind)kind++;
  S.kind=kind;
  const far=[e.x,AW-e.x,e.y,AW-e.y];let most=0;for(let k=1;k<4;k++)if(far[k]>far[most])most=k;
  let edge;
  if(kind===3)edge=Math.abs(e.x-AW/2)<Math.abs(e.y-AW/2)?0:2;      // a pincer wants its rival between the two walls
  else{const c=[];for(let k=0;k<4;k++)if(far[k]>105&&k!==S.edge)c.push(k);edge=c.length?c[(m.rnd()*c.length)|0]:most}      // a wall its rival is well clear of
  S.edge=edge;
  // cnt soldiers from one wall (0 left, 1 right, 2 top, 3 bottom)
  const put=(edge,cnt)=>{
    const ux=edge===0?1:edge===1?-1:0,uy=edge===2?1:edge===3?-1:0,tx=uy?1:0,ty=ux?1:0;      // the way in, and the way along the wall
    const half=kind===0||kind===3?(cnt-1)*13:kind===2?(cnt>>1)*20:0;
    const c0=Math.min(AW-12-half,Math.max(12+half,(ux?e.y:e.x)+(m.rnd()-.5)*(kind===1?10:36)));
    const fx=ux>0?9:ux<0?AW-9:c0,fy=uy>0?9:uy<0?AW-9:c0;              // where the front of it forms up
    const straight=datan2(uy,ux),h=straight+(kind===3?0:p13turn(p13wrap(datan2(e.y-fy,e.x-fx)-straight),.55)),hx=dcos(h),hy=dsin(h);
    for(let k=0;k<cnt;k++){
      let x=fx,y=fy,sp=118,wait=.95,qx=hx,qy=hy;
      if(kind===0||kind===3){const o=(k-(cnt-1)/2)*26;x+=tx*o;y+=ty*o;if(kind===3)sp=104}
      else if(kind===1){x-=hx*19*k;y-=hy*19*k;sp=150}
      else if(kind===2){const r=(k+1)>>1,sd=k%2?1:-1;x+=tx*sd*r*20-hx*r*16;y+=ty*sd*r*20-hy*r*16;sp=122}
      else{
        const c=p13clamp((k+.5)*AW/cnt+(m.rnd()-.5)*AW/cnt*.6,10);x=ux?fx:c;y=uy?fy:c;
        const a=datan2(e.y-y,e.x-x)+(m.rnd()-.5)*.4;qx=dcos(a);qy=dsin(a);sp=100+m.rnd()*55;wait=.95+m.rnd()*.5;
      }
      Q.push({x:x-ux*20,y:y-uy*20,fx:x,fy:y,ux,uy,hx:qx,hy:qy,sp,wait,age:0});
    }
  };
  if(kind===3){put(edge,(n+1)>>1);put(edge+1,n>>1)}else put(edge,n);
  S.go=.95;
  m.events.push({k:'snd',n:'horn',x:f.x,y:f.y,i:f.i,v:.9,r:.9+.06*kind});
  m.events.push({k:'text',x:f.x,y:f.y-f.r,txt:P13_FORMS[kind],col:'#efe6c4',i:f.i});
}
BEHAVE.general={
  init(f){const S=f.s;S.sol=[];S.t=1.2;S.ranks=0;S.kind=-1;S.edge=-1;S.go=0},
  tick(f,e,m,rage){
    const D=FIGHTERS.general,S=f.s,Q=S.sol;
    S.t-=DT;
    if(S.t<=0&&Q.length<20&&!e.gone){S.t=D.cd/f.spdMul;S.ranks++;p13muster(f,e,m)}
    if(S.go>0){S.go-=DT;if(S.go<=0&&Q.length)p13snd(m,f,'drum',.7)}      // they step off
    const es=Q.length?segs(e):null;
    for(let i=Q.length-1;i>=0;i--){
      const q=Q[i];
      q.age+=DT;
      if(q.age<.4){const u=1-p13ease(q.age/.4);q.x=q.fx-q.ux*20*u;q.y=q.fy-q.uy*20*u}      // they step in through the wall,
      else if(q.age<q.wait){q.x=q.fx;q.y=q.fy}                                                  // dress,
      else{q.x+=q.hx*q.sp*DT;q.y+=q.hy*q.sp*DT}                                                 // and come on
      let down=false;
      if(!e.gone&&q.x>-2&&q.x<AW+2&&q.y>-2&&q.y<AW+2){
        if(q.age>=.4&&dhyp(q.x-e.x,q.y-e.y)<e.r+7){m.hurt(e,D.dmg*.6*f.dmgMul*rage,f);m.knock(e,q,.3);down=true}
        else for(const s of es)if(distPS(q.x,q.y,s[0],s[1],s[2],s[3])<7+WEAPON_HALF||(s[4]&&distPS(q.x,q.y,s[7],s[8],s[9],s[10])<7+s[4])){down=true;m.events.push({k:'snd',n:'tin',x:q.x,y:q.y,i:f.i,v:.6});break}
      }
      if(down){
        m.events.push({k:'pop',x:q.x,y:q.y,i:f.i});
        m.events.push({k:'fx',n:'shards',x:q.x,y:q.y,num:5,col:'#8f8052',lo:40,hi:130,i:f.i});
        Q.splice(i,1);
      }else if(q.age>q.wait+.8&&(q.x<-10||q.x>AW+10||q.y<-10||q.y>AW+10))Q.splice(i,1);
    }
  }};

// Galleon: cannon down both flanks, at right angles to the way it is heading. It does not steer (until Build 117 it
// turned itself, all fight long, to keep a flank on its rival; the owner does not want bodies that turn themselves at
// the rival): it sails where its bounces take it, loaded, and the moment its rival comes abeam of it (where the
// guns' balls will find it: the rival's own way is reckoned in) every gun fires, one after another from the bow aft:
// first the flank the rival is on, then the other, whether or not anything is there. Each gun's recoil shoves the ship
// the other way, so a broadside rocks it one way and then back. Ahead of it and astern are safe; alongside is not.
// S.head is the way the guns lie: the way it is going, brought round after a bounce (fast, but not in one step).
BEHAVE.galleon={
  init(f){const S=f.s;S.b=[];S.q=[];S.t=1.2;S.vol=0;S.n=3+f.sig;S.head=datan2(f.vy,f.vx);S.gf=[];for(let k=0;k<S.n*2;k++)S.gf.push(-9)},
  tick(f,e,m,rage){
    const D=FIGHTERS.galleon,S=f.s,B=S.b,off=p13wrap(datan2(f.vy,f.vx)-S.head);
    S.head+=p13turn(off,7*DT);
    const head=S.head;
    S.t-=DT;
    if(S.t<=0&&!S.q.length&&!e.gone&&e.hp>0&&Math.abs(off)<.12){
      // abeam: when a ball fired now gets out to where the rival will be, the rival is level with the guns
      const c=dcos(head),s=dsin(head),rx=e.x-f.x,ry=e.y-f.y,side=c*ry-s*rx,T=Math.max(0,Math.abs(side)-f.r-10)/300,still=e.stunT>0?0:1;
      const fore=c*(rx+(e.vx+e.kx)*T*still)+s*(ry+(e.vy+e.ky)*T*still);
      if(Math.abs(side)>f.r+e.r*.4&&Math.abs(fore)<14+e.r){
        S.t=D.cd/f.spdMul;S.vol++;
        const s0=side>=0?1:-1;
        for(let j=0;j<2;j++)for(let k=0;k<S.n;k++)S.q.push({s:j?-s0:s0,k,j,t:(j?S.n*.07+.16:0)+k*.07});
      }
    }
    for(let i=0;i<S.q.length;){
      const q=S.q[i];
      q.t-=DT;
      if(q.t>0){i++;continue}
      S.q.splice(i,1);
      const o=q.k-(S.n-1)/2,pa=head+q.s*(D_HPI+o*.31),an=head+q.s*(D_HPI+o*.1);      // where on the rim the gun is, and the way it points
      B.push({x:f.x+dcos(pa)*f.r+dcos(an)*10,y:f.y+dsin(pa)*f.r+dsin(an)*10,vx:dcos(an)*300,vy:dsin(an)*300});
      S.gf[(q.s>0?S.n:0)+q.k]=m.t;
      p13kick(f,m,-dcos(head+q.s*D_HPI),-dsin(head+q.s*D_HPI),72/S.n);
      if(q.k%2===0)p13snd(m,f,'cannon',q.j?.8:1,1-.05*q.k);
      if(q.k===0)m.events.push({k:'fx',n:'shake',r:2});
    }
    for(let i=B.length-1;i>=0;i--){
      const q=B[i];
      q.x+=q.vx*DT;q.y+=q.vy*DT;
      if(!e.gone&&dhyp(q.x-e.x,q.y-e.y)<e.r+4){
        m.events.push({k:'fx',n:'sparks',x:q.x,y:q.y,num:5,col:'#ffe2a0',dir:datan2(q.vy,q.vx)+D_PI,spread:1.6,lo:60,hi:180,i:f.i});
        m.hurt(e,D.dmg*.55/(1+.1*f.sig)*f.dmgMul*rage,f);   // (more guns, each a little lighter)
        B.splice(i,1);continue;
      }
      if(q.x<0||q.x>AW||q.y<0||q.y>AW){m.events.push({k:'ping',x:p13clamp(q.x,0),y:p13clamp(q.y,0),i:f.i});B.splice(i,1)}
    }
  }};

// Ace: an aeroplane. It cannot stop and it cannot turn on the spot: S.om is how fast it is turning (which is also how
// steeply it is banked), and that changes only so quickly. It flies runs at its rival, firing a burst when the rival
// is in front of its guns; close in it breaks away to one side, flies on, and comes round for another run. Before a
// wall it banks away, round whichever side its turning circle fits the floor better. It only ever touches a wall when
// something has knocked it into one. S.dh is the heading it is drawn at: the same, but for a moment after a knock.
BEHAVE.ace={
  init(f){
    const S=f.s,k=1+.03*f.sig;
    S.sh=[];S.t=.8;S.vol=0;S.om=0;S.ph=0;S.pt=0;S.way=1;S.pref=1;S.av=0;S.left=0;S.gap=0;S.dry=0;
    f.speed*=k;f.base*=k;
    // it takes off towards the open floor, not at the wall behind it
    const mid=datan2(AW/2-f.y,AW/2-f.x);
    S.head=mid+p13turn(p13wrap(datan2(f.vy,f.vx)-mid),1.1);S.dh=S.head;
    f.vx=dcos(S.head)*f.speed;f.vy=dsin(S.head)*f.speed;
  },
  tick(f,e,m,rage){
    const D=FIGHTERS.ace,S=f.s,Q=S.sh,sp=f.speed;
    let head=datan2(f.vy,f.vx);
    let c=dcos(head),s=dsin(head);
    // where its rival is off its nose: off is the rival itself, aim the point to shoot at (where the rival will be when the rounds get there)
    const d=e.gone?999:gap(e,f),off=e.gone?0:p13wrap(datan2(e.y-f.y,e.x-f.x)-head),lead=Math.min(.45,d/440);
    const aim=e.gone?0:p13wrap(datan2(e.y+(e.vx+e.kx)*lead-f.y,e.x+(e.vx+e.kx)*lead-f.x)-head);
    let cmd=0;                                             // the turn it wants
    if(S.ph===0){                                          // a run: round onto its rival
      if(!e.gone){
        cmd=p13turn(aim*5,3);S.dry+=DT;
        if(d<f.r+e.r+42&&Math.abs(off)<1.2){S.ph=1;S.pt=.6+m.rnd()*.35;S.way=off>=0?-1:1}      // too close to hold its guns on: it breaks away, to the side the rival is not on
        else if(S.dry>3.2){S.ph=1;S.pt=.5+m.rnd()*.7;S.way=m.rnd()<.5?-1:1}                  // round and round and never a shot: it breaks the circle
      }
    }else{                                                 // the break: away until the rival is behind it, then straight on
      S.pt-=DT;
      if(!e.gone&&Math.abs(off)<2)cmd=S.way*2.8;
      if(S.pt<=0){S.ph=0;S.dry=0;p13snd(m,f,'prop',.8)}
    }
    // The walls. For each wall it is closing on: how far off it is, and how much room it needs to turn away from it
    // at the rate it can turn (more, the more squarely it is flying at it). With room in hand it is left alone; short
    // of room it banks away, and very short it banks as hard as it can. Away is the way whose turning circle fits the
    // floor better (so never round into a second wall); with nothing in it, the way it is already leaning.
    let soft=false,hard=false,lean=0;
    for(let w=0;w<4;w++){
      const cl=w===0?-c:w===1?c:w===2?-s:s;                // how squarely it is closing on this wall (1 = straight at it)
      if(cl<=.02)continue;
      const room=(w===0?f.x:w===1?AW-f.x:w===2?f.y:AW-f.y)-f.r-6,k=1-Math.sqrt(1-cl*cl),buf=sp*.11*cl+4;
      if(room>=sp*.3*k+buf*1.5+5)continue;
      soft=true;if(room<sp*.214*k+buf)hard=true;
      lean+=(w===0?-s:w===1?s:w===2?c:-c)*(1+cl);
    }
    if(soft){
      const rho=sp/4.6,w0=S.av>0?S.pref:lean>.1?1:lean<-.1?-1:off>=0?1:-1;      // the way it is already going round, else the way it leans, else towards its rival
      let fit=-1e9;
      for(let j=0;j<2;j++){const w=j?-w0:w0,cx=f.x-s*w*rho,cy=f.y+c*w*rho,v=Math.min(cx,AW-cx,cy,AW-cy);if(v>fit+(j?6:0)){fit=v;S.pref=w}}
      S.av=.25;
      const want=S.pref*(hard?4.6:3);
      if(want*cmd<=0||Math.abs(cmd)<Math.abs(want))cmd=want;
    }else if(S.av>0)S.av-=DT;
    S.om+=p13turn(cmd-S.om,24*DT);
    head+=S.om*DT;c=dcos(head);s=dsin(head);
    f.vx=c*sp;f.vy=s*sp;
    S.head=head;S.dh+=p13turn(p13wrap(head-S.dh),11*DT);
    // its guns: a burst when the rival is in front of them
    if(S.left>0){
      S.gap-=DT;
      if(S.gap<=0){
        S.gap=.07;S.left--;S.vol++;
        for(let w=-1;w<=1;w+=2)Q.push({x:f.x+c*f.r*.55-s*w*(f.r+5),y:f.y+s*f.r*.55+c*w*(f.r+5),vx:c*440,vy:s*440});
      }
    }else{
      S.t-=DT;
      if(S.t<=0&&!e.gone&&d<180+e.r&&d>f.r+e.r+10&&Math.abs(aim)<Math.min(.6,36/d)){S.t=.45/(1+.25*f.sig)/f.spdMul;S.left=3+f.sig;S.gap=0;S.dry=0;p13snd(m,f,'mg',.8)}
    }
    const es=Q.length?segs(e):null;
    for(let i=Q.length-1;i>=0;i--){
      const q=Q[i];
      q.x+=q.vx*DT;q.y+=q.vy*DT;
      let gone=q.x<0||q.x>AW||q.y<0||q.y>AW;
      if(!gone&&!e.gone){
        for(const g of es)if(distPS(q.x,q.y,g[0],g[1],g[2],g[3])<4.5||(g[4]&&distPS(q.x,q.y,g[7],g[8],g[9],g[10])<g[4]+3.5)){gone=true;m.events.push({k:'parry',x:q.x,y:q.y});break}
        if(!gone&&dhyp(q.x-e.x,q.y-e.y)<e.r+2.5){
          gone=true;
          m.events.push({k:'fx',n:'sparks',x:q.x,y:q.y,num:3,col:'#fff3cf',dir:datan2(q.vy,q.vx)+D_PI,spread:1.4,lo:60,hi:160,i:f.i});
          m.hurt(e,D.dmg*.3*f.dmgMul*rage,f);
        }
      }
      if(gone)Q.splice(i,1);
    }
  },
  fast:f=>1-.2*Math.min(1,Math.abs(f.s.om)/4.6),          // a hard turn costs it speed
  touch:()=>FIGHTERS.ace.dmg*.3};

// Robot: rocket fists. It squares up to its rival (S.face) with a fist held out on either side. Every second or two one
// fist is drawn back and laid on the rival (st 1), fires (st 2: straight, where it was pointed), punches the rival away
// or strikes a wall, and flies home to its arm (st 3). A blow that comes in on the side of a docked fist lands a
// little lighter; while a fist is away, a blow on that side lands nearly a third harder. At the second level of its own upgrade both fists go together.
function p13dock(f,k){const a=f.s.face+(k?.66:-.66),d=f.r+11.5;return [f.x+dcos(a)*d,f.y+dsin(a)*d]}
BEHAVE.robot={
  init(f){
    const S=f.s;
    S.face=datan2(f.vy,f.vx);S.t=1.3;S.next=0;S.clang=-9;S.fi=[];
    for(let k=0;k<2;k++){const P=p13dock(f,k);S.fi.push({st:0,x:P[0],y:P[1],vx:0,vy:0,an:S.face,t:0,cock:0,v:0})}
  },
  tick(f,e,m,rage){
    const D=FIGHTERS.robot,S=f.s,V=340*(1+.1*f.sig);
    if(!e.gone)S.face+=p13turn(p13wrap(f.aim-S.face)*8*DT,3.6*DT);
    S.t-=DT;
    if(S.t<=0&&!e.gone){
      let k=S.next;if(S.fi[k].st!==0)k=1-k;
      if(S.fi[k].st===0){
        S.t=D.cd/f.spdMul/(1+.08*f.sig);S.next=1-k;
        S.fi[k].st=1;S.fi[k].t=.42;p13snd(m,f,'servo',.7);
        if(f.sig>=2&&S.fi[1-k].st===0){S.fi[1-k].st=1;S.fi[1-k].t=.6;S.t*=1.7}      // both together, and then a longer wait
      }
    }
    for(let k=0;k<2;k++){
      const q=S.fi[k],P=p13dock(f,k);
      if(q.st===0){                                        // on its arm
        q.cock=Math.max(0,q.cock-DT/.15);q.an=S.face;
        const back=8*p13ease(q.cock);q.x=P[0]-dcos(q.an)*back;q.y=P[1]-dsin(q.an)*back;
      }else if(q.st===1){                                  // drawn back and laid on its rival, a little ahead of it
        q.t-=DT;q.cock=Math.min(1,q.cock+DT/.3);
        if(!e.gone){
          const lead=dhyp(e.x-P[0],e.y-P[1])/V*.3,to=datan2(e.y+e.vy*lead-P[1],e.x+e.vx*lead-P[0]);
          q.an+=p13turn(p13wrap(to-q.an)*10*DT,5*DT);
        }
        const back=8*p13ease(q.cock);q.x=P[0]-dcos(q.an)*back;q.y=P[1]-dsin(q.an)*back;
        if(q.t<=0){
          if(e.gone)q.st=0;
          else{
            q.st=2;q.t=0;q.cock=0;q.vx=dcos(q.an)*V;q.vy=dsin(q.an)*V;
            p13snd(m,f,'rocket',.9);m.shove(f,-dcos(q.an),-dsin(q.an),55);
          }
        }
      }else if(q.st===2){                                  // away
        q.t+=DT;q.x+=q.vx*DT;q.y+=q.vy*DT;
        if(!e.gone&&dhyp(q.x-e.x,q.y-e.y)<e.r+P13_FIST){
          const ux=q.vx/V,uy=q.vy/V;
          m.events.push({k:'fx',n:'sparks',x:q.x+ux*5,y:q.y+uy*5,num:10,col:'#ffffff',dir:datan2(uy,ux),spread:2.4,lo:90,hi:260,i:f.i});
          m.events.push({k:'fx',n:'shake',r:4});
          m.hurt(e,D.dmg*f.dmgMul*rage,f);m.shove(e,ux,uy,KICK*1.5);
          q.st=3;q.t=.16;q.v=0;
        }else if(q.x<5||q.x>AW-5||q.y<5||q.y>AW-5){
          q.x=p13clamp(q.x,5);q.y=p13clamp(q.y,5);
          m.events.push({k:'fx',n:'sparks',x:q.x,y:q.y,num:7,col:'#ffffff',dir:datan2(-q.vy,-q.vx),spread:2.2,lo:60,hi:200,i:f.i});
          m.events.push({k:'snd',n:'clang',x:q.x,y:q.y,i:f.i,v:.5,r:.8});
          q.st=3;q.t=.12;q.v=0;
        }
      }else{                                               // coming home
        if(q.t>0)q.t-=DT;
        else{
          q.v=Math.min(V*.85,q.v+1300*DT);
          const dx=P[0]-q.x,dy=P[1]-q.y,d=dhyp(dx,dy)||1;
          q.an+=p13turn(p13wrap(S.face-q.an)*8*DT,7*DT);
          if(d<=q.v*DT+1.5){
            q.st=0;q.x=P[0];q.y=P[1];q.an=S.face;q.cock=0;
            p13snd(m,f,'clunk',.8);m.shove(f,dx/d,dy/d,28);
            m.events.push({k:'fx',n:'sparks',x:P[0],y:P[1],num:4,col:'#ffffff',lo:40,hi:120,i:f.i});
          }else{q.vx=dx/d*q.v;q.vy=dy/d*q.v;q.x+=q.vx*DT;q.y+=q.vy*DT}
        }
      }
    }
  },
  guard(f,src,dmg,m){
    const S=f.s;
    if(!src||src===f||!S.fi)return 1;
    const a=p13wrap(datan2(src.y-f.y,src.x-f.x)-S.face);    // where the blow comes from, off the way it is facing
    if(Math.abs(a)>2.2)return 1;                           // from behind: no fist there
    const q=S.fi[a>=0?1:0];
    if(q.st>1)return 1.3;                                  // that fist is away: nothing between the blow and the works
    if(m.t-S.clang>.5){
      S.clang=m.t;
      m.events.push({k:'fx',n:'sparks',x:q.x,y:q.y,num:5,col:'#e6edf2',lo:60,hi:170,i:f.i});
      m.events.push({k:'snd',n:'clang',x:q.x,y:q.y,i:f.i,v:.45,r:1.2});
    }
    return .9;
  }};

// ---------- art ----------
// The fighter itself (a ball of painted stone and its emblem) is drawn by the game. What is here is what each class
// carries and leaves in the arena: model pictures through ART, small balls of the same stone, and machined or sewn
// things drawn flat and hard-edged with the arena's lamp (top left) on them. Nothing glows, nothing is dotted, nothing
// trails behind a shot, no bare ring marks a range. Everything draws with g, the current context.
// This file is loaded before brawl-art.js, so ART does not exist yet when it runs: everything that needs the pictures
// asks p13setup() first, which also tells ART (once) which pictures these classes hold and use.
let p13ready=false;
function p13setup(){
  if(p13ready)return true;
  if(typeof ART==='undefined'||!ART||!ART.ok)return false;
  p13ready=true;
  if(ART.HELD)ART.HELD.centurion='sword1';
  if(ART.use){ART.use('slapper',['glove']);ART.use('grenadier',['gun2']);ART.use('soldier',['rifle','knife']);ART.use('centurion',['arrow','stick','sword1']);
    ART.use('captain',['sword1','shield']);ART.use('general',['spear'])}
  return true;
}
if(typeof window!=='undefined'&&window&&typeof window.addEventListener==='function')window.addEventListener('load',p13setup);
const P13_TAU=6.2832,P13_KX=.64,P13_KY=.77;               // the way shadows fall (the lamp is top left)
const p13now=()=>typeof NOW==='number'?NOW:0;
const p13pic=name=>p13setup()?ART.strip(name):null;
const p13foe=(f,m)=>{const e=m&&m.f?m.f[1-f.i]:null;return e&&e.hp>0&&!e.gone?e:null};
// a picture set into the ball's side like an arm's weapon: an = the way it points, len = how far it reaches past the
// rim; o as ART.drawAt takes it (tint, wide)
function p13held(f,name,an,len,o){
  const T=p13pic(name);if(!T)return false;
  const a=g.globalAlpha,c=Math.cos(an),s=Math.sin(an);
  if(o)ART.drawAt(g,T,f.x+c*f.r*.9,f.y+s*f.r*.9,an,len+f.r*.1,a,Object.assign({cut:f,lift:f.r*.5},o));
  else ART.drawHeld(g,f.x,f.y,f.r,T,an,len,a,0);
  resetInk(a);return true;
}
// a picture placed anywhere: (x,y) is where the model's origin goes, len the arena length of one model unit
function p13loose(name,x,y,an,len,o){const T=p13pic(name);if(!T)return false;const a=g.globalAlpha;ART.drawAt(g,T,x,y,an,len,a,o);resetInk(a);return true}
// a small ball of the fighters' own painted stone; floor = it stands on the floor (so it throws the ball's own shadow)
function p13ball(key,col,x,y,r,floor){
  if(!p13setup()||typeof PX!=='number')return false;
  try{const pic=ART.ball(key,col,ART.size(r*2*PX));if(!pic)return false;const a=g.globalAlpha;ART.drawBall(g,pic,x,y,r,a,false,floor!==false);resetInk(a);return true}catch(err){return false}
}
function p13plain(x,y,r,col){g.fillStyle='#090b0d';g.beginPath();g.arc(x,y,r,0,P13_TAU);g.fill();g.fillStyle=col;g.beginPath();g.arc(x,y,r*.84,0,P13_TAU);g.fill()}
// a small white four-pointed glint: the only light there is
function p13glint(x,y,r){g.fillStyle='#ffffff';g.beginPath();for(let k=0;k<8;k++){const a=k*.7854,d=k%2?r*.26:r;g.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d)}g.closePath();g.fill()}
function p13poly(P){g.beginPath();g.moveTo(P[0][0],P[0][1]);for(let k=1;k<P.length;k++)g.lineTo(P[k][0],P[k][1]);g.closePath()}
// What a class draws over both fighters (top) must not cover a name: this cuts the names out of what follows, and can
// also keep it off the balls standing in front of a point on the floor (front = that point's y). Call inside save/restore.
function p13names(m,front){
  g.beginPath();g.rect(-40,-80,AW+80,AW+160);
  for(const q of m.f){
    if(q.hp<=0||q.gone)continue;
    if(front!==undefined&&q.y>front){g.moveTo(q.x+q.r,q.y);g.arc(q.x,q.y,q.r,0,P13_TAU,true)}
    if(q.label){
      const fs=Math.max(6.2,Math.min(8.6,q.r*.3)),hw=String(q.label).length*fs*.37+3,nx=Math.min(AW-hw,Math.max(hw,q.x)),ny=Math.max(fs*.75,q.y-q.r-fs*.95);
      g.moveTo(nx-hw,ny-fs*.7);g.lineTo(nx-hw,ny+fs*.7);g.lineTo(nx+hw,ny+fs*.7);g.lineTo(nx+hw,ny-fs*.7);g.closePath();
    }
  }
  g.clip('evenodd');
}
// a colour made lighter (k above 0) or darker; k is taken in steps so that few shades are ever made
function p13shade(hex,k){return typeof shade==='function'?shade(hex,Math.round(k*16)/16):hex}
// what each class has last been seen doing (a volley counted, say), so its drawing can answer once to each
const P13_SEEN=typeof WeakMap!=='undefined'?new WeakMap():null;
function p13fresh(f,v){if(!P13_SEEN)return false;const was=P13_SEEN.get(f);P13_SEEN.set(f,v);return was!==undefined&&was!==v}
// Machined parts (a barrel, an arm): a straight bar from (x1,y1) to (x2,y2), w1 and w2 its half-widths at the two ends,
// in three flat tones: its own colour, a lighter strip down the side the lamp is on, a darker one down the other side,
// and a dark edge. p13quad is the part of such a bar between a and b across it (-1 one edge, 1 the other).
const P13_LX=-.64,P13_LY=-.77;                             // the way to the lamp
function p13quad(x1,y1,x2,y2,w1,w2,a,b){
  const dx=x2-x1,dy=y2-y1,d=Math.hypot(dx,dy)||1,nx=-dy/d,ny=dx/d;
  g.beginPath();g.moveTo(x1+nx*w1*a,y1+ny*w1*a);g.lineTo(x2+nx*w2*a,y2+ny*w2*a);g.lineTo(x2+nx*w2*b,y2+ny*w2*b);g.lineTo(x1+nx*w1*b,y1+ny*w1*b);g.closePath();
}
function p13bar(x1,y1,x2,y2,w1,w2,col){
  const dx=x2-x1,dy=y2-y1,d=Math.hypot(dx,dy)||1,lit=(-dy*P13_LX+dx*P13_LY)/d,s=lit>=0?1:-1,k=Math.abs(lit);
  p13quad(x1,y1,x2,y2,w1,w2,-1,1);g.fillStyle=col;g.fill();
  p13quad(x1,y1,x2,y2,w1,w2,s*.18,s*.7);g.fillStyle=p13shade(col,.14+.22*k);g.fill();
  p13quad(x1,y1,x2,y2,w1,w2,-s*.42,-s);g.fillStyle=p13shade(col,-.26-.16*k);g.fill();
  p13quad(x1,y1,x2,y2,w1,w2,-1,1);g.strokeStyle='#0b0d10';g.lineWidth=.55;g.lineJoin='miter';g.stroke();
}
// its shadow on the floor, lift away from it (draw these before the thing, or in back() so the ball covers them)
function p13barShadow(x1,y1,x2,y2,w1,w2,lift){
  const al=g.globalAlpha;g.globalAlpha=al*.4;g.fillStyle='#000000';
  p13quad(x1+P13_KX*lift,y1+P13_KY*lift,x2+P13_KX*lift,y2+P13_KY*lift,w1,w2,-1,1);g.fill();g.globalAlpha=al;
}
// a flat round fitting (a joint, a bolt head): dark edge, its colour, a small pale centre
function p13stud(x,y,r,col){
  g.fillStyle='#0b0d10';g.beginPath();g.arc(x,y,r+.45,0,P13_TAU);g.fill();
  g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,P13_TAU);g.fill();
  g.fillStyle=p13shade(col,.35);g.beginPath();g.arc(x-r*.22,y-r*.26,r*.38,0,P13_TAU);g.fill();
}
// real fire (the film brawl-fx.js makes): a row of flames behind (x,y) along an, for a jet or a muzzle flash. L lists
// them as [how far behind (in flame-lengths: they are drawn out half as long again), size, how burnt (0 just lit,
// 1 out)]; they flicker by phase, each differently (seed).
function p13fire(x,y,an,L,seed){
  if(typeof FX==='undefined'||!FX.flame)return false;
  const t=p13now();let ok=false;
  g.save();g.translate(x,y);g.rotate(an);g.scale(1.55,1);                  // drawn out along the way it blows
  for(let j=L.length-1;j>=0;j--){
    const fl=((t*2.6+j*.37+seed*.61)%1+1)%1;
    if(FX.flame(g,-L[j][0],0,L[j][1]*(.92+.16*fl),Math.max(0,Math.min(.92,L[j][2]+.08*fl)),j*1.3+Math.floor(t*9+j+seed)*2.1))ok=true;
  }
  g.restore();
  return ok;
}
// the Grenadier's blast is drawn at its own size (an fx event); the plain "boom" beside it is there for the shake and the sound
if(typeof FX!=='undefined'&&FX.mute)FX.mute.grenadier=Object.assign(FX.mute.grenadier||{},{boom:1});
// Standing down (Build 117). The page calls rest(f,m,won,t,first) every step after a fight is decided, for both
// fighters (brawl-app.js, coast). The rules have stopped by then, so whatever a class was in the middle of would stay
// as it was: each rest below puts that away. What is on the floor or on the rival goes; the winner keeps its weapon and
// what it has earned, and is left moving as it does with nobody to fight. Nothing here can change a result.
// P13_NONE is nobody. These classes keep their own shots, soldiers and fists in f.s, and the page (which carries on
// only what is in m.bullets and m.minions) would leave them hanging where they were at the last blow; a class whose
// things must keep moving is stepped by its own rules against nobody, so they fly on and nothing is hit or begun.
const P13_NONE={gone:true,hp:0,max:1,x:-9999,y:-9999,vx:0,vy:0,kx:0,ky:0,r:0,i:-1,arms:[],stunT:0,slowT:0,speed:0};

// Slapper: the arm is the hand. An open glove set into the ball at the wrist, fingers out to the arm's tip.
LOOKS.slapper={
  arm(){},                                                 // drawn in over(), after the ball, like every held weapon
  over(f,m){
    for(const A of f.arms){
      if(A.extra)continue;
      const an=f.ang*A.rate+A.a,c=Math.cos(an),s=Math.sin(an),mid=f.r+A.l*.5-2.5;
      if(p13loose('glove',f.x+c*mid,f.y+s*mid,an,(A.l+5)*1.14,{cut:f,lift:f.r*.5}))continue;
      g.save();g.translate(f.x,f.y);g.rotate(an);          // no pictures (the tests): a plain pale mitt
      g.fillStyle='#f1ece0';g.strokeStyle='#090b0d';g.lineWidth=.6;g.beginPath();g.rect(f.r-2,-6.5,A.l+2,13);g.fill();g.stroke();
      g.restore();
    }
  }};

// Grenadier: a grenade launcher (the gun's stock and breech, and in place of its barrel a short fat tube with a heavy
// muzzle ring), and its grenades: small olive balls with a dark band and a light that blinks faster as the fuse runs
// down. One in the air is drawn over the fighters, larger the higher it is, with its shadow left behind on the floor.
function p13nade(q,x,y,r,floor){
  if(!p13ball('p13nade','#66784a',x,y,r,floor))p13plain(x,y,r,'#66784a');
  const sp=Math.hypot(q.vx,q.vy)||1,ux=q.vx/sp,uy=q.vy/sp;      // the dark band round its middle
  g.save();g.beginPath();g.arc(x,y,r*.98,0,P13_TAU);g.clip();
  g.strokeStyle='#1c2416';g.lineWidth=r*.39;g.lineCap='butt';g.beginPath();g.moveTo(x-uy*(r+1),y+ux*(r+1));g.lineTo(x+uy*(r+1),y-ux*(r+1));g.stroke();
  g.restore();
  const ph=1.4*q.t+1.7*q.t*q.t;                             // its light blinks faster as the fuse runs down
  if(ph-Math.floor(ph)<.45)p13glint(x-r*.24,y-r*.31,r*.67);
}
function p13launcher(f,shadow){
  const a=f.aim,c=Math.cos(a),s=Math.sin(a),u=f.s.kick>0?1-f.s.kick/.22:1,kick=u<1?3.4*(u<.2?u/.2:1-(u-.2)/.8):0;      // it jumps back as it fires and runs out again
  const d0=f.r+8.6-kick,d1=d0+12,X=d=>f.x+c*d,Y=d=>f.y+s*d;
  if(shadow){p13barShadow(X(d0),Y(d0),X(d1),Y(d1),5.4,5.8,f.r*.45);return}
  if(!p13loose('gun2',X(f.r*.9-kick),Y(f.r*.9-kick),a,22,{cut:f,lift:f.r*.5,wide:1.3,tint:'#b4be96',upto:.5}))p13bar(X(f.r-2),Y(f.r-2),X(d0),Y(d0),6,6,'#5b4a33');
  p13bar(X(d0),Y(d0),X(d1),Y(d1),5,5,'#4b5540');                      // the tube
  p13bar(X(d0),Y(d0),X(d0+2),Y(d0+2),5.6,5.6,'#2c3325');              // where it joins the breech
  p13bar(X(d0+5.4),Y(d0+5.4),X(d0+6.8),Y(d0+6.8),5.2,5.2,'#2c3325');  // a band
  p13bar(X(d1-2.8),Y(d1-2.8),X(d1),Y(d1),5.9,5.9,'#7d8a63');          // the muzzle ring
}
LOOKS.grenadier={
  under(f,m){
    const al=g.globalAlpha;
    for(const q of f.s.g){
      if(q.z>.5){                                           // in the air: only its shadow is on the floor
        g.globalAlpha=al*Math.max(.16,.42-q.z*.006);g.fillStyle='#000000';
        g.beginPath();g.ellipse(q.x+P13_KX*(2+q.z*.5),q.y+P13_KY*(2+q.z*.5),5,4,.6,0,P13_TAU);g.fill();g.globalAlpha=al;
      }else p13nade(q,q.x,q.y,5.4,true);
    }
  },
  back(f){p13launcher(f,true)},
  over(f,m){p13launcher(f,false)},
  top(f,m){
    let any=false;for(const q of f.s.g)if(q.z>.5)any=true;
    if(!any)return;
    g.save();p13names(m);
    for(const q of f.s.g)if(q.z>.5)p13nade(q,q.x,q.y-q.z*.5,5.4*(1+q.z/75),false);
    g.restore();
  },
  // grenades already thrown are shots in flight: they roll on and go off when their fuses run out (two seconds at
  // most), hurting nobody; no more are thrown, and the launcher runs out again from its recoil
  rest(f,m,won){
    if(won&&f.hp>0)BEHAVE.grenadier.tick(f,P13_NONE,m,1);
    else f.s.g.length=0;
  }};

// Soldier: the rifle, set into the ball and pointing where the arm points. Its bayonet is seen being fixed: it slides
// out of the ball along the barrel until its point is the arm's tip, and slides back when the charge is over. As it
// levels the point the rifle is drawn back into the ball, and thrust out as it runs.
LOOKS.soldier={
  arm(){},
  over(f,m){
    const S=f.s;
    for(let k=0;k<f.arms.length&&k<S.l.length;k++){
      const A=f.arms[k];if(A.extra)continue;
      const an=f.ang*A.rate+A.a,c=Math.cos(an),s=Math.sin(an),rl=S.l[k]*P13_RIFLE,pull=S.pull||0;
      if(!p13pic('rifle')){if(typeof barrel==='function')barrel(f,an,2.2,A.l,false);continue}
      if(S.out>0){                                          // the bayonet: its grip lies along the barrel, its point leads
        const full=S.l[k]-rl,len=full/.62,tip=f.r-2+(S.l[k]+2)*S.out-pull;
        p13loose('knife',f.x+c*(tip-len),f.y+s*(tip-len),an,len,{lift:f.r*.5,cut:f});
      }
      p13loose('rifle',f.x+c*(f.r*.9-pull),f.y+s*(f.r*.9-pull),an,rl+f.r*.1,{cut:f,lift:f.r*.5});
    }
  },
  // the drill is broken off: a burst in hand is not fired; a bayonet that was being fixed, levelled or run in is
  // unfixed (it slides back in under half a second), the rifle is thrust back out, the charge's pace eases to a walk,
  // and the rifle comes round to point the way it is going
  rest(f,m,won){
    const S=f.s,A=f.arms[0];
    if(!won||!(f.hp>0))return;
    S.left=0;S.go=0;
    if(S.mode){
      S.mode=4;S.pull=Math.max(0,S.pull-32*DT);S.out=Math.max(0,S.out-DT/.45);
      if(S.out<=0&&S.pull<=0){S.mode=0;S.mag=3;S.burst=.35;S.t=0}
    }
    S.sp+=(1-S.sp)*Math.min(1,9*DT);
    if(A&&!A.extra){const cur=f.ang*A.rate+A.a;f.ang+=p13turn(p13wrap(f.aim-cur),1.3*f.spdMul*DT)/A.rate}
    p13soldierArm(f);
  }};


// Centurion: a javelin carried at its side while it has one, javelins in the air, and those standing in its rival.
// A javelin is two pictures: a straight shaft of pale ash (the drumstick, its bead under the head) and the arrow's broad
// steel head. One that is standing in a ball is the shaft alone, cut off where it goes in.
function p13javelin(tx,ty,an,o,sunk){                      // (tx,ty): its point; sunk: it is in a ball, the head is not drawn
  const T=p13pic('stick'),H=p13pic('arrow');if(!T||!H)return false;
  const c=Math.cos(an),s=Math.sin(an),a=g.globalAlpha;
  ART.drawAt(g,T,tx-c*27,ty-s*27,an,23,a,Object.assign({wide:1.5},o));
  if(!sunk){
    const ox=tx-c*30.6,oy=ty-s*30.6,x0=tx-c*6.2,y0=ty-s*6.2,w=9;
    g.save();g.beginPath();g.moveTo(x0-s*w,y0+c*w);g.lineTo(x0+c*20-s*w,y0+s*20+c*w);g.lineTo(x0+c*20+s*w,y0+s*20-c*w);g.lineTo(x0+s*w,y0-c*w);g.closePath();g.clip();
    ART.drawAt(g,H,ox,oy,an,30,a,Object.assign({wide:1.7},o,{flat:true}));
    g.restore();
  }
  resetInk(a);return true;
}
LOOKS.centurion={
  under(){p13setup()},                                    // before the game asks which picture its arm is
  over(f,m){
    const S=f.s;
    for(const q of S.jav)if(!p13javelin(q.x,q.y,q.an,{lift:7})){
      g.strokeStyle='#c9a877';g.lineWidth=1.4;g.beginPath();g.moveTo(q.x-Math.cos(q.an)*24,q.y-Math.sin(q.an)*24);g.lineTo(q.x,q.y);g.stroke();
    }
    if(S.n>0&&!f.gone){                                    // the next one, held along its flank, point towards the rival
      const a=f.aim,sx=Math.cos(a+1.5708),sy=Math.sin(a+1.5708);
      p13javelin(f.x+sx*(f.r+2.8)+Math.cos(a)*16,f.y+sy*(f.r+2.8)+Math.sin(a)*16,a,{ball:f,lift:f.r*.4});
    }
  },
  top(f,m){
    const e=p13foe(f,m);if(!e||!f.s.stuck.length)return;
    g.save();p13names(m);
    for(const q of f.s.stuck){
      const ex=e.x+q.ux*e.r,ey=e.y+q.uy*e.r,an=Math.atan2(q.dy,q.dx);
      if(!p13javelin(ex+q.dx*8,ey+q.dy*8,an,{cut:e,lift:4},true)){
        g.strokeStyle='#c9a877';g.lineWidth=1.4;g.beginPath();g.moveTo(ex-q.dx*17,ey-q.dy*17);g.lineTo(ex,ey);g.stroke();
      }
    }
    g.restore();
  },
  // the javelins standing in the rival go at once, and give back the pace each took: when the Centurion has lost, that
  // rival is the winner, and it would otherwise go on slowed for good. Javelins in the air fly on out of the arena.
  rest(f,m,won){
    const S=f.s,e=m.f[1-f.i];
    if(S.stuck.length){
      let back=0;for(const q of S.stuck)back+=q.slow;
      S.stuck.length=0;
      if(e&&e.hp>0&&back>0){e.speed+=back;const sp=Math.hypot(e.vx,e.vy);if(sp>1){e.vx*=e.speed/sp;e.vy*=e.speed/sp}}
    }
    if(!won||!(f.hp>0)){S.jav.length=0;return}
    for(let i=S.jav.length-1;i>=0;i--){const q=S.jav[i];q.x+=q.vx*DT;q.y+=q.vy*DT;if(q.x<-32||q.x>AW+32||q.y<-32||q.y>AW+32)S.jav.splice(i,1)}
  }};

// Captain: the standard, its fenced ground, and the three things the ground gives it, each drawn on the Captain itself:
// a longer sword that turns to gold, a shield on the side its rival is on, and (from the page) the green numbers of its
// healing. The game is seen from above, but a thing that stands is drawn standing: a point h above the floor is drawn
// P13_UP*h up the screen, and throws its shadow P13_SH*h away from the lamp. Nothing here has an outline: like the
// model pictures, a thing is told from the floor by its lit side, its shaded side and its shadow.
const P13_UP=.9,P13_SH=.58,P13_POLE=54;
const P13_RGB={};
function p13rgb(hex){let c=P13_RGB[hex];if(!c){const n=parseInt(String(hex).slice(1),16)||0;c=P13_RGB[hex]=[(n>>16)&255,(n>>8)&255,n&255]}return c}
// a colour ([r,g,b]) with k of the lamp on it: under 1 it darkens (and cools a little), over 1 it pales
function p13tone(c,k){
  let r,gr,b;
  if(k<=1){r=c[0]*k*(.88+.12*k);gr=c[1]*k*(.93+.07*k);b=c[2]*k}
  else{const q=Math.min(1,(k-1)*.85);r=c[0]+(255-c[0])*q;gr=c[1]+(255-c[1])*q;b=c[2]+(255-c[2])*q}
  return 'rgb('+(r|0)+','+(gr|0)+','+(b|0)+')';
}
// a polygon added to the current path, always wound the same way (so that shapes which overlap fill as one shadow)
function p13wind(P){
  let a=0;for(let k=0;k<P.length;k++){const p=P[k],q=P[(k+1)%P.length];a+=p[0]*q[1]-q[0]*p[1]}
  if(a<0)P=P.slice().reverse();
  g.moveTo(P[0][0],P[0][1]);for(let k=1;k<P.length;k++)g.lineTo(P[k][0],P[k][1]);g.closePath();
}
// a round wooden rod from (x1,y1) to (x2,y2) on the screen, w1 and w2 its half-widths: c = its colour on the lamp's
// side, in the middle and on the far side
function p13rod(x1,y1,x2,y2,w1,w2,c){
  const s=(-(y2-y1)*P13_LX+(x2-x1)*P13_LY)>=0?1:-1;
  p13quad(x1,y1,x2,y2,w1,w2,-1,1);g.fillStyle=c[1];g.fill();
  p13quad(x1,y1,x2,y2,w1,w2,s*.12,s*.8);g.fillStyle=c[0];g.fill();
  p13quad(x1,y1,x2,y2,w1,w2,-s*.3,-s);g.fillStyle=c[2];g.fill();
}
const P13_WOOD=['#c79b62','#99703f','#5a3d23'],P13_GILT=['#f7de8e','#dcb04a','#a87a26'],P13_CORD=['#e3cc9c','#b9965f','#77603a'];
// The standard: a wooden pole planted in a stone socket, a gilt point, and a cloth in the Captain's colour with a pale
// cross. The cloth is worked out as cloth: six lines of short links of fixed length run from the pole to its free edge
// (its top edge, its bottom edge and four between), each link turned from the one before by the ripple (which runs
// from the pole outwards, bigger towards the free edge, o.ph far along, a little later lower down so the folds lie
// aslant) and tipped down by its own weight: hardly at all in a stiff breeze, in a deepening curve when the air is
// light. Each patch between four links is lit by the way it really faces: the lamp is beyond the cloth, so a patch
// turned to let the light through is bright and one turned edge-on to it is dark. o: w (the wind, 0 a light air to
// 1 a stiff breeze), ph, wind (which way it flies), up (seconds since it was planted: it is raised, then unfurls),
// lean (0 standing to 1 down) and way (to which side it falls), shadow (draw what is on the floor too: its shadow and
// the socket).
const P13_TONES={};
function p13cloth(key,c,k){                                // p13tone, in sixty-fourths, each made once
  const T=P13_TONES[key]||(P13_TONES[key]=[]),q=k<0?0:k>1.6?102:Math.round(k*64);
  return T[q]||(T[q]=p13tone(c,q/64));
}
function p13banner(x,y,col,o){
  const al=g.globalAlpha,lean=o.lean,a=lean*o.way*1.5,sa=Math.sin(a),ca=Math.cos(a),wd=o.wind,W=o.w*(1-lean),ph=o.ph;
  const H=P13_POLE*(.25+.75*p13ease(o.up/.3)),fur=p13ease((o.up-.15)/.5),N=32,M=5,hc=20,Lc=37*fur,ds=Lc/N,kap=.5-.17*W,lag=1.7*(1-W)+.5*W,turn=p13ease((lean-.55)/.45)*1.5708;
  const G=[],dip=[];
  for(let i=0;i<=M;i++){
    const v=i/M,h0=H-1.4-v*hc,P=[],D=[];
    let X=x+sa*h0,Y=y,Z=ca*h0;
    P.push([X,Y,Z]);
    for(let j=0;j<N;j++){
      const u=(j+.5)/N,s=u*Lc,A=(.3+.34*u)*(1-W)+(.16+.7*Math.pow(u,1.1))*W,p1=kap*s-ph-v*lag;
      const rip=A*Math.sin(p1)+A*.3*Math.sin(kap*1.9*s-ph*1.63+1.3-v*lag*.6);
      const droop=Math.min(1.5,(1.28+.09*Math.sin(ph*.45))*Math.pow(u,1.3)*(1-W)+(.05+.1*u+.05*u*Math.sin(ph*.6+2*u))*W+lean*1.1);
      const th=rip*(1-.6*lean)+turn,dz=Math.sin(droop)*ds;
      let run=Math.cos(droop)*ds;
      if(Z-dz<.25){const fall=Math.max(0,Z-.25);run=Math.sqrt(Math.max(0,ds*ds-fall*fall))*.85;Z=.25}else Z-=dz;      // a link that reaches the floor lies on it
      X+=Math.cos(th)*wd*run;Y+=Math.sin(th)*run;
      P.push([X,Y,Z]);D.push(.085*Math.min(1,A/.5)*Math.cos(p1));
    }
    G.push(P);dip.push(D);
  }
  const scr=p=>[p[0],p[1]-p[2]*P13_UP],fl=p=>[p[0]+P13_KX*p[2]*P13_SH,p[1]+P13_KY*p[2]*P13_SH];
  if(o.shadow){
    g.globalAlpha=al*.4;g.fillStyle='#000000';g.beginPath();
    const s0=fl([x,y,0]),s1=fl([x+sa*(H+5),y,ca*(H+5)]),dx=s1[0]-s0[0],dy=s1[1]-s0[1],d=Math.hypot(dx,dy)||1,px=-dy/d,py=dx/d;
    p13wind([[s0[0]+px*1.5,s0[1]+py*1.5],[s1[0]+px*.3,s1[1]+py*.3],[s1[0]-px*.3,s1[1]-py*.3],[s0[0]-px*1.5,s0[1]-py*1.5]]);
    if(fur>.02){const P=[];for(let j=0;j<=N;j++)P.push(fl(G[0][j]));for(let j=N;j>=0;j--)P.push(fl(G[M][j]));p13wind(P)}
    g.fill();g.globalAlpha=al;
    // the stone socket it is planted in
    g.fillStyle='#4c4a46';g.beginPath();g.ellipse(x+.6,y+.7,5.2,3,0,0,P13_TAU);g.fill();
    g.fillStyle='#8d8a82';g.beginPath();g.ellipse(x,y,5,2.8,0,0,P13_TAU);g.fill();
    g.fillStyle='#b6b2a8';g.beginPath();g.ellipse(x-.55,y-.45,4.1,2.1,0,0,P13_TAU);g.fill();
    g.fillStyle='#17191c';g.beginPath();g.ellipse(x,y,2.4,1.3,0,0,P13_TAU);g.fill();
  }
  // the cloth, patch by patch: from the pole outwards, and down each band
  if(fur>.02){
    const C=p13rgb(col),IV=[243,234,214],ext=al<.999?0:.3,Q=G.map(P=>P.map(scr)),j0=Math.round(N*.25),j1=Math.round(N*.41);
    for(let j=0;j<N;j++)for(let i=0;i<M;i++){
      const a0=G[i][j],a1=G[i][j+1],b0=G[i+1][j],b1=G[i+1][j+1];
      // which way the patch faces (across its two diagonals), turned to the viewer, and the lamp on it
      const ux=b1[0]-a0[0],uy=b1[1]-a0[1],uz=b1[2]-a0[2],vx=b0[0]-a1[0],vy=b0[1]-a1[1],vz=b0[2]-a1[2];
      let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const nl=Math.hypot(nx,ny,nz)||1;
      if(ny*.67+nz*.74<0){nx=-nx;ny=-ny;nz=-nz}
      const b=(-.5015*nx-.602*ny+.622*nz)/nl,L=Math.max(.4,(.93+1.55*(.95*Math.max(0,b)+.98*Math.max(0,-b)-.585-dip[i][j]))*(1-.02*i)),iv=i===2||(j>=j0&&j<j1);
      const T0=Q[i][j],B0=Q[i+1][j];let T1=Q[i][j+1],B1=Q[i+1][j+1],B0e=B0;
      if(ext){
        if(j<N-1){const dx=T1[0]-T0[0],dy=T1[1]-T0[1],d=Math.hypot(dx,dy)||1,ex=B1[0]-B0[0],ey=B1[1]-B0[1],e2=Math.hypot(ex,ey)||1;T1=[T1[0]+dx/d*ext,T1[1]+dy/d*ext];B1=[B1[0]+ex/e2*ext,B1[1]+ey/e2*ext]}
        if(i<M-1){B0e=[B0[0],B0[1]+ext];B1=[B1[0],B1[1]+ext]}
      }
      g.beginPath();g.moveTo(T0[0],T0[1]);g.lineTo(T1[0],T1[1]);g.lineTo(B1[0],B1[1]);g.lineTo(B0e[0],B0e[1]);g.closePath();
      g.fillStyle=iv?p13cloth('iv',IV,L):p13cloth(col,C,L);g.fill();
    }
    // its upper edge catches the light, its lower edge is in its own shade
    g.lineJoin='round';g.lineCap='butt';
    g.strokeStyle='rgba(255,255,255,.32)';g.lineWidth=.45;g.beginPath();for(let j=0;j<=N;j++){const p=Q[0][j];if(j)g.lineTo(p[0],p[1]+.2);else g.moveTo(p[0],p[1]+.2)}g.stroke();
    g.strokeStyle='rgba(0,0,0,.36)';g.lineWidth=.55;g.beginPath();for(let j=0;j<=N;j++){const p=Q[M][j];if(j)g.lineTo(p[0],p[1]-.25);else g.moveTo(p[0],p[1]-.25)}g.stroke();
  }
  // the pole, the cords that tie the cloth to it, and its gilt point
  const P0=[x,y],P1=scr([x+sa*H,y,ca*H]),ax=P1[0]-P0[0],ay=P1[1]-P0[1],at=h=>[P0[0]+ax*h/H,P0[1]+ay*h/H];
  p13rod(P0[0],P0[1],P1[0],P1[1],1.65,1.4,P13_WOOD);
  if(fur>.02)for(const h of [H-2.4,H-11.4,H-20.4]){const A=at(h-.9),Bq=at(h+.9);p13rod(A[0],A[1],Bq[0],Bq[1],1.95,1.95,P13_CORD)}
  const c0=at(H-1),c1=at(H+.9),f0=at(H+.9),f1=at(H+3.2),f2=at(H+7.6),pl=Math.hypot(ax,ay)||1,qx=-ay/pl,qy=ax/pl,sd=(qx*P13_LX+qy*P13_LY)>=0?1:-1;
  p13rod(c0[0],c0[1],c1[0],c1[1],2.3,2.3,P13_GILT);
  p13poly([f0,[f1[0]+qx*sd*2.4,f1[1]+qy*sd*2.4],f2]);g.fillStyle=P13_GILT[0];g.fill();
  p13poly([f0,[f1[0]-qx*sd*2.4,f1[1]-qy*sd*2.4],f2]);g.fillStyle=P13_GILT[2];g.fill();
  g.globalAlpha=al;
}
// The floor of its ground, painted: the bricks inside the fence carry the Captain's colour and a pale cross, as paint
// carries on a brick floor that is walked on: on the faces of the bricks and not in the joints or the moss, lit and
// shaded as each brick is, and worn away in patches. It is made a brick's own way (the floor in brawl-looks.js is a
// picture of one square to a unit, so this is too, laid over it square for square), once for each place a standard is
// planted, and kept with the fighter.
const P13_FIELDS=typeof WeakMap!=='undefined'?new WeakMap():null;
function p13field(f,bx,by,R,col){
  if(!P13_FIELDS||typeof document==='undefined')return null;
  const id=bx.toFixed(2)+'|'+by.toFixed(2)+'|'+R+'|'+col;
  let F=P13_FIELDS.get(f);if(F&&F.id===id)return F.ok?F:null;
  F={id,ok:false};P13_FIELDS.set(f,F);
  try{
    const x0=Math.floor(bx-R),y0=Math.floor(by-R),n=Math.ceil(R*2)+2,K=4,a=document.createElement('canvas'),b=document.createElement('canvas');
    a.width=a.height=n;b.width=b.height=n*K;
    const c=a.getContext('2d'),im=c.createImageData(n,n),d=im.data,C=p13rgb(col),IV=[236,226,203];
    // the floor's own sums (brickFloor in brawl-looks.js): which brick a square is in, its joints, its moss, its tone
    const hash=(x,y,s)=>{let h=(Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,982451653))|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
    const noise=(x,y,s)=>{const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy);
      return (hash(xi,yi,s)*(1-sx)+hash(xi+1,yi,s)*sx)*(1-sy)+(hash(xi,yi+1,s)*(1-sx)+hash(xi+1,yi+1,s)*sx)*sy};
    const BW=26,BH=13,TONE=[.5,.64,.79,.94,1.1],ap=R*Math.cos(.31416)-3.4,cw=R*.1,EC=[],ES=[];
    for(let k=0;k<10;k++){EC.push(Math.cos((k+.5)*.62832+.3142));ES.push(Math.sin((k+.5)*.62832+.3142))}
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const X=x0+i,Y=y0+j,dx=X+.5-bx,dy=Y+.5-by;
      if(X<0||Y<0||X>=AW||Y>=AW)continue;
      let far=-1e9;for(let k=0;k<10;k++){const q=dx*EC[k]+dy*ES[k];if(q>far)far=q}
      if(far>ap)continue;
      const edge=far>ap-2.6;                                // its border: a pale line along the fence
      const row=Math.floor(Y/BH),ox=row%2?BW/2:0,lx=(X+ox)%BW,ly=Y%BH,brick=Math.floor((X+ox)/BW)+row*31;
      const joint=lx===0||ly===0,near=lx<=1||ly<=1||lx>=BW-1||ly>=BH-1,damp=noise(X/34,Y/34,21)*.75+noise(X/7,Y/7,22)*.25;
      if(joint||hash(X,Y,31)>.99||(damp>.6&&((near&&hash(X,Y,9)>.35)||(damp>.7&&hash(X,Y,8)>.62))))continue;
      // worn: in patches, along the edges of the bricks, in chips, and off a brick here and there altogether
      const wear=noise(X/15,Y/15,77)*.5+noise(X/4.5,Y/4.5,78)*.32+hash(X,Y,79)*.18;
      if(wear>(edge?.68:near?.54:.64)||(!edge&&hash(brick,9,80)<.05))continue;
      let k=1+Math.floor(hash(brick,5,72)*2.4)+Math.floor((noise(X/6,Y/6,3)-.5)*1.8+hash(X,Y,5)*.9-.35);
      if(lx===1||ly===1)k++;if(lx===BW-1||ly===BH-1)k--;
      const t=TONE[k<0?0:k>4?4:k],P=edge||Math.abs(dx)<cw||Math.abs(dy)<cw?IV:C,o=(j*n+i)*4;
      const gy=(P[0]+P[1]+P[2])/3*.14;                      // (paint on a floor is a little duller than cloth)
      d[o]=Math.min(255,(P[0]*.86+gy)*t*.9);d[o+1]=Math.min(255,(P[1]*.86+gy)*t*.9);d[o+2]=Math.min(255,(P[2]*.86+gy)*t*.92);d[o+3]=255;
    }
    c.putImageData(im,0,0);
    const cb=b.getContext('2d');cb.imageSmoothingEnabled=false;cb.drawImage(a,0,0,n*K,n*K);
    F.cv=b;F.x0=x0;F.y0=y0;F.n=n;F.ok=true;
    return F;
  }catch(err){return null}
}
// The fence round it: ten squared posts, each turned so that one corner faces the viewer (a lit face, a shaded face
// and its top), with a rope tied to each and sagging between them. A fighter crossing the rope treads it down.
// grow: how far it has been set up (the posts rise out of the floor). tw: the side the Captain has just come off
// ([which side, how long ago]): that rope is seen to give outwards and spring back.
function p13fence(m,bx,by,R,grow,tw){
  const al=g.globalAlpha,N=10,hp=11*grow,hr=hp*.72,P=[],spans=[];
  for(let j=0;j<N;j++){const a=j/N*P13_TAU+.3142;P.push([bx+Math.cos(a)*R,by+Math.sin(a)*R])}
  for(let j=0;j<N;j++){
    const A=P[j],B=P[(j+1)%N],ex=B[0]-A[0],ey=B[1]-A[1],L=Math.hypot(ex,ey)||1,sag=Math.min(4.4,L*.1)*grow,tread=[],pts=[];
    const give=tw&&tw[0]===j&&tw[1]>=0&&tw[1]<.32?4.2*Math.cos(tw[1]*34)*(1-tw[1]/.32)*grow:0,gx=ey/L*give,gy=-ex/L*give;      // (ey,-ex) is the way out
    if(m&&m.f)for(const q of m.f){
      if(q.hp<=0||q.gone)continue;
      const t=((q.x-A[0])*ex+(q.y-A[1])*ey)/(L*L),d=Math.hypot(A[0]+ex*t-q.x,A[1]+ey*t-q.y);
      if(t>-.3&&t<1.3&&d<q.r+2)tread.push([t,p13ease(Math.min(1,1.5*(1-d/(q.r+2)))),(q.r+7)/L]);
    }
    for(let k=0;k<=14;k++){
      const t=k/14;let z=hr-4*sag*t*(1-t);
      if(k>0&&k<14)for(const p of tread){const w=1-Math.abs(t-p[0])/p[2];if(w>0)z*=1-p[1]*p13ease(w)}
      const bow=give?Math.sin(t*3.1416):0;
      pts.push([A[0]+ex*t+gx*bow,A[1]+ey*t+gy*bow,Math.max(.3,z)]);
    }
    spans.push(pts);
  }
  // shadows on the floor: the ropes', then the posts'
  g.globalAlpha=al*.4;g.strokeStyle='#000000';g.fillStyle='#000000';g.lineCap='butt';g.lineJoin='round';g.lineWidth=1.1;
  g.beginPath();for(const pts of spans)for(let k=0;k<pts.length;k++){const p=pts[k],sx=p[0]+P13_KX*p[2]*P13_SH,sy=p[1]+P13_KY*p[2]*P13_SH;if(k)g.lineTo(sx,sy);else g.moveTo(sx,sy)}g.stroke();
  g.beginPath();for(const p of P)p13wind([[p[0]-1.4,p[1]+.9],[p[0]+1.9,p[1]-.6],[p[0]+1.9+P13_KX*hp*P13_SH,p[1]-.6+P13_KY*hp*P13_SH],[p[0]-1.4+P13_KX*hp*P13_SH,p[1]+.9+P13_KY*hp*P13_SH]]);g.fill();
  g.globalAlpha=al;
  // the ropes
  const line=(dy)=>{g.beginPath();for(const pts of spans)for(let k=0;k<pts.length;k++){const p=pts[k],sy=p[1]-p[2]*P13_UP+dy;if(k)g.lineTo(p[0],sy);else g.moveTo(p[0],sy)}g.stroke()};
  g.strokeStyle=P13_CORD[2];g.lineWidth=1.75;line(.12);
  g.strokeStyle=P13_CORD[1];g.lineWidth=1.2;line(0);
  g.strokeStyle=P13_CORD[0];g.lineWidth=.42;line(-.3);
  // the posts, the furthest first
  const w=2.5,hh=w*.5;
  for(const p of P.slice().sort((A,B)=>A[1]-B[1])){
    const x=p[0],y=p[1],ty=y-hp*P13_UP,ry=y-hr*P13_UP;
    p13poly([[x-w,ty],[x,ty+hh],[x,y+hh],[x-w,y]]);g.fillStyle='#b78b57';g.fill();                      // the face the lamp is on
    p13poly([[x,ty+hh],[x+w,ty],[x+w,y],[x,y+hh]]);g.fillStyle='#674829';g.fill();                      // the face in shade
    p13poly([[x-w,ry-.8],[x,ry+hh-.8],[x,ry+hh+.9],[x-w,ry+.9]]);g.fillStyle=P13_CORD[0];g.fill();      // the rope round it
    p13poly([[x,ry+hh-.8],[x+w,ry-.8],[x+w,ry+.9],[x,ry+hh+.9]]);g.fillStyle=P13_CORD[2];g.fill();
    p13poly([[x-w,ty],[x,ty-hh],[x+w,ty],[x,ty+hh]]);g.fillStyle='#dcbd8c';g.fill();                    // its top
  }
  g.globalAlpha=al;
}
function p13ground(f,m,bx,by,R,col,grow,tw){
  if(grow<=.01)return;
  const al=g.globalAlpha,F=p13field(f,bx,by,R,col);
  if(F){g.save();g.beginPath();g.arc(bx,by,(R+2)*grow,0,P13_TAU);g.clip();g.imageSmoothingEnabled=true;g.globalAlpha=al*.92;g.drawImage(F.cv,F.x0,F.y0,F.n,F.n);g.restore()}
  g.globalAlpha=al;
  p13fence(m,bx,by,R,grow,tw);
}
// the Captain's sword: the game's broad blade at the arm's length, and over it the same blade gilded, by as much as it is rallied
function p13sword(f,an,len,u){
  const al=g.globalAlpha;
  if(!p13held(f,'sword1',an,len))return false;
  if(u>.02){g.globalAlpha=al*u*.9;p13held(f,'sword1',an,len,{tint:'#ffd874',flat:true});g.globalAlpha=al}
  return true;
}
// its shield: the round bronze shield with the Captain's own colours on its face, on the side S.sh; u = how far it is raised
function p13shield(f,col,u){
  const S=f.s,r=f.r,c=Math.cos(S.sh),s=Math.sin(S.sh),R=r*.5*(.3+.7*u),cx=f.x+c*r*(.66+.3*u),cy=f.y+s*r*(.66+.3*u),al=g.globalAlpha,C=p13rgb(col),rd=R*.63;
  if(!p13loose('shield',cx,cy,0,R*2.04,{ball:f,lift:4})){g.fillStyle='#c9973f';g.beginPath();g.arc(cx,cy,R,0,P13_TAU);g.fill()}
  g.save();g.beginPath();g.arc(cx,cy,rd,0,P13_TAU);g.clip();
  g.fillStyle=p13tone(C,.72);g.fillRect(cx-rd,cy-rd,rd*2,rd*2);
  g.fillStyle=p13tone(C,1.02);g.beginPath();g.arc(cx-rd*.3,cy-rd*.36,rd*.92,0,P13_TAU);g.fill();
  g.fillStyle='#f3ead6';g.fillRect(cx-rd,cy-rd*.2,rd*2,rd*.4);g.fillRect(cx-rd*.2,cy-rd,rd*.4,rd*2);
  g.fillStyle='rgba(0,0,0,.22)';g.beginPath();g.rect(cx-rd,cy-rd,rd*2,rd*2);g.arc(cx-rd*.3,cy-rd*.36,rd*.92,0,P13_TAU,true);g.fill('evenodd');
  g.restore();
  g.strokeStyle='rgba(60,38,10,.6)';g.lineWidth=.5;g.beginPath();g.arc(cx,cy,rd,0,P13_TAU);g.stroke();
  const rb=Math.max(.5,R*.15);                              // its boss
  g.fillStyle='#a87a26';g.beginPath();g.arc(cx+rb*.12,cy+rb*.16,rb,0,P13_TAU);g.fill();
  g.fillStyle='#e6c05c';g.beginPath();g.arc(cx,cy,rb*.88,0,P13_TAU);g.fill();
  g.fillStyle='#fbeab0';g.beginPath();g.arc(cx-rb*.26,cy-rb*.3,rb*.36,0,P13_TAU);g.fill();
  g.globalAlpha=al;
}
LOOKS.captain={
  under(f,m){
    p13setup();
    const S=f.s,col=f.col||FIGHTERS.captain.color;
    if(S.b){
      const al=g.globalAlpha;
      p13ground(f,m,S.b.x,S.b.y,S.R,col,p13ease(S.b.age/.4),m&&S.rb>=0?[S.rj,m.t-S.rb]:null);
      if(S.b.down)g.globalAlpha=al*Math.min(1,S.b.age/.15);       // struck (rest, below): the last of the pole fades as it goes down
      p13banner(S.b.x,S.b.y,col,{lean:0,way:1,wind:S.b.wind,w:S.w,ph:S.b.ph,up:S.b.age,shadow:true});g.globalAlpha=al;
    }
    if(S.fall){                                            // knocked down: it topples, lies a moment and is gone; its ground goes with it
      const u=Math.min(1,(.95-S.fall.t)/.5),al=g.globalAlpha;
      p13ground(f,m,S.fall.x,S.fall.y,S.R,col,1-p13ease(u*1.5));
      g.globalAlpha=al*Math.min(1,S.fall.t/.3);p13banner(S.fall.x,S.fall.y,col,{lean:u*u,way:S.fall.way,wind:S.fall.wind,w:S.fall.w,ph:S.fall.ph,up:9,shadow:true});g.globalAlpha=al;
    }
  },
  arm(){},                                                 // its sword is drawn in over(), after the ball, like every held weapon
  over(f,m){
    const S=f.s,u=p13ease(S.k),col=f.col||FIGHTERS.captain.color;
    if(u>.02)p13shield(f,col,u);
    for(const A of f.arms){
      if(A.extra)continue;
      const an=f.ang*A.rate+A.a;
      if(p13sword(f,an,A.l,u))continue;
      g.save();g.translate(f.x,f.y);g.rotate(an);          // no pictures (the tests): a plain blade
      g.fillStyle=u>.5?'#e6c15a':'#d7dde2';g.strokeStyle='#090b0d';g.lineWidth=.6;g.beginPath();g.rect(f.r-2,-2.2,A.l+2,4.4);g.fill();g.stroke();
      g.restore();
    }
  },
  top(f,m){                                                // the standard again, over any ball that is standing behind it
    const B=f.s.b;if(!B||!m||!m.f)return;
    let any=false;for(const q of m.f)if(q.hp>0&&!q.gone&&q.y<=B.y-2&&q.y+q.r>B.y-P13_POLE-10&&Math.abs(q.x-B.x)<q.r+42)any=true;
    if(!any)return;
    g.save();p13names(m,B.y-2);
    if(B.down)g.globalAlpha*=Math.min(1,B.age/.15);
    p13banner(B.x,B.y,f.col||FIGHTERS.captain.color,{lean:0,way:1,wind:B.wind,w:f.s.w,ph:B.ph,up:B.age,shadow:false});
    g.restore();
  },
  // The fight is over and its ground is no longer anyone's to hold: the colours are struck. The standard goes down
  // the way it went up, backwards (the cloth is furled, the pole is lowered, the posts of the fence sink into the floor
  // and the paint goes with them: half a second), and a standard that was already falling finishes falling. Off its
  // ground the Captain is the swordsman it was: the sword shortens and loses its gilt and the shield is lowered, at
  // the pace the rules give them when it steps off.
  rest(f,m,won){
    const S=f.s,B=S.b;
    if(S.fall){S.fall.t-=DT;S.fall.ph+=DT*2.2;if(S.fall.t<=0)S.fall=null}
    if(B){
      if(!B.down){B.down=1;B.age=Math.min(B.age,.65)}
      B.age-=DT*1.3;B.ph+=DT*2.2;
      if(B.age<=0)S.b=null;
    }
    S.in=0;S.rb=-9;S.heal=0;
    if(!won||!(f.hp>0))return;
    S.k=Math.max(0,S.k-DT/.2);S.w=Math.max(0,S.w-DT/.9);
    const u=p13ease(S.k);
    for(let k=0;k<f.arms.length&&k<S.l.length;k++){const a=f.arms[k];if(a.extra)continue;a.l=S.l[k]*(1+.45*u);a.dmg=S.d[k]*(1+(.6+.15*f.sig)*u)}
  },
  amb(f,e,m,dt){                                           // rallied: a glint now and then on its gilded blade
    if(m.over||f.gone||typeof FX==='undefined'||!FX.stars||!(f.s.k>=1))return;
    for(let n=FX.due(f.i,'p13cp',3,dt);n>0;n--){const A=f.arms[(Math.random()*f.arms.length)|0];if(!A||A.extra)continue;const an=f.ang*A.rate+A.a,d=f.r+A.l*(.45+Math.random()*.55);FX.stars(f.x+Math.cos(an)*d,f.y+Math.sin(an)*d,1,'#ffffff',{lo:0,hi:6,size:3.4,life:.3})}
  }};

// General: its soldiers. Little balls of its own stone wearing the Soldier's emblem, each with a spear levelled the way
// it is going to march. They step in through the wall as the formation is called.
LOOKS.general={
  under(f,m){
    const col=f.col||FIGHTERS.general.color,T=p13pic('spear'),al=g.globalAlpha;
    for(const q of f.s.sol){
      if(T)ART.drawAt(g,T,q.x+q.hx*6.3,q.y+q.hy*6.3,Math.atan2(q.hy,q.hx),12.5,al,{cut:{x:q.x,y:q.y,r:7.4},lift:3.5,wide:2.1});
      if(!p13ball('soldier',col,q.x,q.y,7.4))p13plain(q.x,q.y,7.4,col);
    }
    resetInk(al);
  },
  // its soldiers are its own: a winner's march on the way they were going and off the floor (no more are called); a
  // loser's go with it, each with the pop a fallen fighter's minions get from the page
  rest(f,m,won){
    const Q=f.s.sol;
    if(won&&f.hp>0){BEHAVE.general.tick(f,P13_NONE,m,1);return}
    for(const q of Q)if(q.x>0&&q.x<AW&&q.y>0&&q.y<AW)m.events.push({k:'pop',x:q.x,y:q.y,i:f.i});
    Q.length=0;
  }};

// Galleon: the cannon. A row of iron barrels down each flank, run out through the side (the breech is inside the ball).
// When a gun fires it jumps back in and runs out again, real fire stands at its muzzle for a moment, and an iron ball
// is on its way. No smoke, and nothing behind the shot.
function p13guns(f,fn){
  const S=f.s,n=S.n||3,h=S.head||0;
  for(let s=-1;s<=1;s+=2)for(let k=0;k<n;k++){
    const o=k-(n-1)/2,pa=h+s*(1.5708+o*.31),an=h+s*(1.5708+o*.1);
    fn(f.x+Math.cos(pa)*f.r,f.y+Math.sin(pa)*f.r,an,(s>0?n:0)+k);
  }
}
// how far a gun has jumped back, age seconds after it fired
const p13recoil=age=>age<0||age>.6?0:age<.05?4.2*age/.05:4.2*(1-p13ease((age-.05)/.55));
LOOKS.galleon={
  back(f){
    const S=f.s,t=typeof MATCH!=='undefined'&&MATCH?MATCH.t:p13now();      // the same clock the barrels are drawn by in over() (the page's NOW runs on after a fight; the match's does not)
    p13guns(f,(x,y,an,i)=>{const c=Math.cos(an),s=Math.sin(an),rc=p13recoil(t-(S.gf?S.gf[i]:-9));p13barShadow(x-c*(3+rc),y-s*(3+rc),x+c*(9.5-rc),y+s*(9.5-rc),3,2.5,f.r*.42)});
  },
  over(f,m){
    const S=f.s,t=m?m.t:p13now(),al=g.globalAlpha;
    g.save();g.beginPath();g.rect(f.x-400,f.y-400,800,800);g.arc(f.x,f.y,f.r*.955,0,P13_TAU,true);g.clip('evenodd');      // cut off where they enter the ball
    p13guns(f,(x,y,an,i)=>{
      const c=Math.cos(an),s=Math.sin(an),rc=p13recoil(t-(S.gf?S.gf[i]:-9)),X=d=>x+c*(d-rc),Y=d=>y+s*(d-rc);
      p13bar(X(-5),Y(-5),X(9.5),Y(9.5),3.1,2.3,'#4f555d');               // the barrel, thicker at the breech
      p13bar(X(1.2),Y(1.2),X(2.6),Y(2.6),3.05,2.95,'#33383e');           // a reinforcing band
      p13bar(X(7.6),Y(7.6),X(9.5),Y(9.5),2.9,2.9,'#3b4047');             // the swell of the muzzle
    });
    g.restore();
    p13guns(f,(x,y,an,i)=>{                                 // fire at the muzzle of a gun that has just gone off
      const age=t-(S.gf?S.gf[i]:-9);if(age<0||age>.15)return;      // (a tenth of a second and a half)
      const c=Math.cos(an),s=Math.sin(an),u=age/.15;
      p13fire(x+c*(9+3*u),y+s*(9+3*u),an+3.1416,[[3.5,9.5,.1+.5*u],[8.5,7.5,.26+.5*u],[13,5.5,.42+.45*u]],i*1.7);
    });
    resetInk(al);
    for(const q of S.b)if(!p13ball('p13shot','#4d535b',q.x,q.y,4.2))p13plain(q.x,q.y,4.2,'#4d535b');
  },
  // the rest of a broadside is not fired; the balls already in the air fly on out of the arena. The match clock the
  // guns are drawn by has stopped, so the moment each gun fired is moved back instead: a gun that had just gone off
  // still runs out again and the fire at its muzzle goes out. And the guns stay on its flanks: S.head follows the way
  // it is going, as the rules keep it (eased, so that a bounce off a wall brings them round and does not jump them).
  rest(f,m,won){
    const S=f.s,B=S.b;
    S.q.length=0;
    if(!won||!(f.hp>0)){B.length=0;return}
    for(let i=B.length-1;i>=0;i--){const q=B[i];q.x+=q.vx*DT;q.y+=q.vy*DT;if(q.x<-8||q.x>AW+8||q.y<-8||q.y>AW+8)B.splice(i,1)}
    for(let k=0;k<S.gf.length;k++)S.gf[k]-=DT;
    S.head+=p13turn(p13wrap(Math.atan2(f.vy,f.vx)-S.head),7*DT);
  }};

// Ace: an aeroplane seen from above. The ball is its body; behind the ball (so the wing roots are under it) one pair of
// tapered wings with a pale band near each tip, a tail, and a cowl and propeller at the nose, all in flat tones of its
// own colour. It banks as it turns (S.om): the wings shorten as they tilt, the whole wing takes or loses the lamp, and
// the shadow of the high wing falls further away than the shadow of the low one.
LOOKS.ace={
  back(f){
    const S=f.s,h=S.dh===undefined?Math.atan2(f.vy,f.vx):S.dh,hx=Math.cos(h),hy=Math.sin(h),r=f.r,col=f.col||FIGHTERS.ace.color,al=g.globalAlpha,t=p13now();
    const roll=Math.max(-1,Math.min(1,(S.om||0)/4.6))*.66,cr=Math.cos(roll),sr=Math.sin(roll);
    // a point of the aeroplane: lx ahead of its middle, ly out to its right (the right wing is down in a right turn)
    const pt=(lx,ly)=>[f.x+hx*lx-hy*ly*cr,f.y+hy*lx+hx*ly*cr];
    const sh=(lx,ly)=>{const z=Math.max(1.5,9-ly*sr*1.5)*.9,p=pt(lx,ly);return [p[0]+P13_KX*z,p[1]+P13_KY*z]};
    const span=r+22,WING=[[10,r*.4],[8.6,r+3],[5.6,span-3.4],[3.2,span-.7],[-.8,span],[-3.8,span-1.4],[-6.6,r+4],[-10,r*.4]],
      LEAD=[[10,r*.4],[8.6,r+3],[5.6,span-3.4],[3.2,span-.7],[1.6,span-1.7],[3.7,span-4.2],[6.2,r+3],[7,r*.4]],
      BAND=[[7.3,span-11.5],[6.5,span-8],[-4.9,span-8],[-5.6,span-11.5]],
      TAIL=[[-r-3.6,0],[-r-4.8,10],[-r-7.4,12.2],[-r-10.6,11.4],[-r-11.4,0]];
    const side=(P,sd,fn)=>p13poly(P.map(p=>fn(p[0],p[1]*sd)));
    // shadows on the floor
    g.globalAlpha=al*.38;g.fillStyle='#000000';
    for(const sd of [-1,1]){side(WING,sd,sh);g.fill();side(TAIL,sd,sh);g.fill()}
    p13poly([sh(-r+4,-2.4),sh(-r-10,-1.6),sh(-r-10,1.6),sh(-r+4,2.4)]);g.fill();
    p13poly([sh(r-4,-5),sh(r+4.5,-4),sh(r+8,0),sh(r+4.5,4),sh(r-4,5)]);g.fill();
    g.globalAlpha=al;
    // how much of the lamp the wings' upper side takes, banked as it is
    const lum=Math.max(-.3,Math.min(.22,(.62*cr+sr*(.5*hy-.6*hx)-.62)*.9)),top=p13shade(col,lum-.08),lead=p13shade(col,lum+.2),dark=p13shade(col,lum-.34);
    g.lineJoin='round';
    // the tail
    const b0=pt(-r+4,0),b1=pt(-r-10,0);p13bar(b0[0],b0[1],b1[0],b1[1],2.5,1.7,dark);
    for(const sd of [-1,1]){side(TAIL,sd,pt);g.fillStyle=top;g.fill();g.strokeStyle='#0d0f12';g.lineWidth=.55;g.stroke()}
    const f0=pt(-r-4,0),f1=pt(-r-12.2,0);g.strokeStyle='#0d0f12';g.lineWidth=1.9;g.lineCap='butt';g.beginPath();g.moveTo(f0[0],f0[1]);g.lineTo(f1[0],f1[1]);g.stroke();
    g.strokeStyle=dark;g.lineWidth=1;g.stroke();
    // the wings
    for(const sd of [-1,1]){
      side(WING,sd,pt);g.fillStyle=top;g.fill();
      side(LEAD,sd,pt);g.fillStyle=lead;g.fill();
      side(BAND,sd,pt);g.fillStyle='#f3ead6';g.fill();
      const a0=pt(-5.4,(r+6)*sd),a1=pt(-3.2,(span-3)*sd);g.strokeStyle=dark;g.lineWidth=.6;g.beginPath();g.moveTo(a0[0],a0[1]);g.lineTo(a1[0],a1[1]);g.stroke();      // the aileron
      side(WING,sd,pt);g.strokeStyle='#0d0f12';g.lineWidth=.6;g.stroke();
      const g0=pt(7,(r+5)*sd),g1=pt(12,(r+5)*sd);g.strokeStyle='#15181c';g.lineWidth=1.7;g.lineCap='butt';g.beginPath();g.moveTo(g0[0],g0[1]);g.lineTo(g1[0],g1[1]);g.stroke();      // its gun
    }
    // the nose: cowl, spinner, and the propeller (seen edge on: a blade swings out to its full length and back)
    const n0=pt(r-4,0),n1=pt(r+4.4,0);p13bar(n0[0],n0[1],n1[0],n1[1],5.2,4.2,'#565c63');
    p13poly([pt(r+4.4,-2.3),pt(r+8.2,0),pt(r+4.4,2.3)]);g.fillStyle=lead;g.fill();g.strokeStyle='#0d0f12';g.lineWidth=.5;g.stroke();
    const pl=1.6+11*Math.abs(Math.cos(t*33)),q0=pt(r+5.4,-pl),q1=pt(r+5.4,pl);
    g.strokeStyle='#1b1e22';g.lineWidth=1.5;g.lineCap='butt';g.beginPath();g.moveTo(q0[0],q0[1]);g.lineTo(q1[0],q1[1]);g.stroke();
    g.globalAlpha=al;
  },
  over(f,m){                                               // its fire: small bright rounds, each with its shadow, nothing behind them
    const al=g.globalAlpha;
    g.lineCap='round';
    for(const q of f.s.sh){
      const sp=Math.hypot(q.vx,q.vy)||1,ux=q.vx/sp,uy=q.vy/sp;
      g.globalAlpha=al*.4;g.strokeStyle='#000000';g.lineWidth=2;g.beginPath();g.moveTo(q.x-ux+2.6,q.y-uy+3.1);g.lineTo(q.x+ux+2.6,q.y+uy+3.1);g.stroke();
      g.globalAlpha=al;g.strokeStyle='#0d0f12';g.lineWidth=2.9;g.beginPath();g.moveTo(q.x-ux*1.1,q.y-uy*1.1);g.lineTo(q.x+ux*1.1,q.y+uy*1.1);g.stroke();
      g.strokeStyle='#ffe9a8';g.lineWidth=1.9;g.beginPath();g.moveTo(q.x-ux*1.1,q.y-uy*1.1);g.lineTo(q.x+ux*1.1,q.y+uy*1.1);g.stroke();
      g.fillStyle='#ffffff';g.beginPath();g.arc(q.x+ux*.9,q.y+uy*.9,.65,0,P13_TAU);g.fill();
    }
    g.globalAlpha=al;
  },
  amb(f,e,m,dt){
    if(m.over||f.gone||typeof FX==='undefined'||!FX.muzzle)return;
    if(p13fresh(f,f.s.vol)){const h=f.s.head,c=Math.cos(h),s=Math.sin(h);for(const w of [-1,1])FX.muzzle(f.x+c*(f.r*.55+3)-s*w*(f.r+5),f.y+s*(f.r*.55+3)+c*w*(f.r+5),h,7)}
  },
  // It cannot stop flying, and the page would bounce it off the walls like a ball with its wings stuck at the bank
  // they had: it goes on flying by its own rules, against nobody. So it levels out, banks away before each wall and
  // circles the floor; the rounds already fired fly on out of the arena; the rest of a burst is not fired.
  rest(f,m,won){
    const S=f.s;
    if(!won||!(f.hp>0)){S.sh.length=0;return}
    S.left=0;
    BEHAVE.ace.tick(f,P13_NONE,m,1);
  }};

// Robot: two jointed steel arms and their fists. An arm is a shoulder fitting on the rim, an upper arm, an elbow and a
// forearm, bent to reach from the shoulder to wherever its wrist is (drawn back as it aims, out straight as it fires).
// A fist is a machined block: cuff, hand, four knuckle plates, a thumb on the inner side. Away from its arm it flies on
// a jet of real fire, and the arm is left with an empty socket; coming home it brakes on two small jets at its knuckles.
function p13fist(x,y,an,sd){                               // sd: 1 the right fist, -1 the left (the thumb is on the inner side)
  const s=(-Math.sin(an)*P13_LX+Math.cos(an)*P13_LY)>=0?1:-1;           // which of its sides the lamp is on
  g.save();g.translate(x,y);g.rotate(an);g.scale(1.4,1.4);
  g.lineJoin='miter';g.strokeStyle='#0b0d10';g.lineWidth=.45;
  g.fillStyle='#474f58';g.beginPath();g.rect(-6.8,-4.9,4.6,9.8);g.fill();g.stroke();                  // the cuff
  g.fillStyle='#2b3138';g.beginPath();g.rect(-6.8,-1.6,1.6,3.2);g.fill();                              // its nozzle
  g.fillStyle='#8d97a2';g.beginPath();g.rect(-1.4,sd>0?-8.4:6.2,5.2,2.2);g.fill();g.stroke();        // the thumb
  g.fillStyle='#a5afb9';g.beginPath();g.rect(-2.4,-6.2,7.2,12.4);g.fill();                             // the hand
  g.fillStyle='#cbd3da';g.beginPath();g.rect(-2.4,s>0?1.3:-4.7,7.2,3.4);g.fill();
  g.fillStyle='#77818b';g.beginPath();g.rect(-2.4,s>0?-6.2:3.4,7.2,2.8);g.fill();
  g.beginPath();g.rect(-2.4,-6.2,7.2,12.4);g.stroke();
  for(let j=0;j<4;j++){g.fillStyle=(s>0?j>1:j<2)?'#d9dfe5':'#b4bdc6';g.beginPath();g.rect(4.8,-6.2+j*3.1,2.7,3.1);g.fill();g.stroke()}      // the knuckles
  g.fillStyle='#2b3138';g.beginPath();g.rect(-1.2,-4.6,1.2,1.2);g.rect(-1.2,3.4,1.2,1.2);g.fill();   // rivets
  g.restore();
}
function p13fistShadow(x,y,an,lift){
  const al=g.globalAlpha;g.globalAlpha=al*.4;g.fillStyle='#000000';
  g.save();g.translate(x+P13_KX*lift,y+P13_KY*lift);g.rotate(an);g.scale(1.4,1.4);g.beginPath();g.rect(-6.8,-4.9,4.6,9.8);g.rect(-2.4,-6.2,9.9,12.4);g.fill();g.restore();
  g.globalAlpha=al;
}
// an arm's joints: [shoulder x,y, elbow x,y, wrist x,y]
function p13arm(f,k){
  const S=f.s,q=S.fi[k],sd=k?1:-1,a=S.face+sd*1.3,sx=f.x+Math.cos(a)*f.r*.97,sy=f.y+Math.sin(a)*f.r*.97,P=p13dock(f,k);
  let wx,wy;
  if(q.st<=1){wx=q.x-Math.cos(q.an)*8;wy=q.y-Math.sin(q.an)*8}      // the fist is on it
  else{                                                    // the fist is away: the arm is held out, empty (thrown out straight as the fist leaves)
    const back=q.st===2?8*(1-p13ease(q.t/.1)):0;
    wx=P[0]-Math.cos(S.face)*8-Math.cos(q.an)*back;wy=P[1]-Math.sin(S.face)*8-Math.sin(q.an)*back;
  }
  const dx=wx-sx,dy=wy-sy,d=Math.min(21.6,Math.hypot(dx,dy)||1),mx=sx+dx/2,my=sy+dy/2,h=Math.sqrt(Math.max(0,121-d*d/4));
  let nx=-dy,ny=dx;const nl=Math.hypot(nx,ny)||1;nx/=nl;ny/=nl;
  if(nx*(mx-f.x)+ny*(my-f.y)<0){nx=-nx;ny=-ny}             // the elbow bends outwards
  return [sx,sy,mx+nx*h,my+ny*h,wx,wy];
}
LOOKS.robot={
  under(f,m){for(const q of f.s.fi)if(q.st>=2)p13fistShadow(q.x,q.y,q.an,5)},
  back(f){
    for(let k=0;k<2;k++){
      const J=p13arm(f,k),q=f.s.fi[k];
      p13barShadow(J[0],J[1],J[2],J[3],3,2.8,f.r*.3);p13barShadow(J[2],J[3],J[4],J[5],3.4,3.8,f.r*.3);
      if(q.st<=1)p13fistShadow(q.x,q.y,q.an,f.r*.3);
    }
  },
  over(f,m){
    const S=f.s,al=g.globalAlpha;
    for(let k=0;k<2;k++){
      const J=p13arm(f,k),q=S.fi[k];
      p13bar(J[0],J[1],J[2],J[3],3,2.8,'#737d87');          // upper arm
      p13bar(J[2],J[3],J[4],J[5],3.3,3.8,'#8a949f');        // forearm
      p13stud(J[2],J[3],3.4,'#4a525b');                     // elbow
      p13stud(J[0],J[1],4.2,'#5d656e');                     // shoulder
      if(q.st<=1)p13fist(q.x,q.y,q.an,k?1:-1);
      else{g.fillStyle='#0b0d10';g.beginPath();g.arc(J[4],J[5],4.5,0,P13_TAU);g.fill();g.fillStyle='#8a949f';g.beginPath();g.arc(J[4],J[5],4,0,P13_TAU);g.fill();g.fillStyle='#14171b';g.beginPath();g.arc(J[4],J[5],2.8,0,P13_TAU);g.fill()}      // the empty socket
    }
    g.globalAlpha=al;
  },
  top(f,m){                                                // fists in flight, over both fighters
    const S=f.s;
    if(!(S.fi[0].st>=2||S.fi[1].st>=2))return;
    g.save();p13names(m);
    for(let k=0;k<2;k++){
      const q=S.fi[k];if(q.st<2)continue;
      if(q.st===2)p13fire(q.x-Math.cos(q.an)*8,q.y-Math.sin(q.an)*8,q.an,[[2.5,9.5,.16],[7,8.5,.28],[11.5,7,.4],[15.5,5.5,.52],[19,4,.64]],k*2.3);
      else if(q.t<=0&&q.v>80)for(const w of [-1,1])p13fire(q.x+Math.cos(q.an)*9-Math.sin(q.an)*w*6,q.y+Math.sin(q.an)*9+Math.cos(q.an)*w*6,q.an+3.1416,[[1.2,4.6,.22],[4,3.4,.42]],k+w);
      p13fist(q.x,q.y,q.an,k?1:-1);
    }
    g.restore();
  },
  // its fists are its own and stay with it: a docked fist is carried on its arm wherever it goes, a fist drawn back
  // to fire is lowered, and one that was away flies on to the wall and comes home to dock (the rules' own step,
  // against nobody, so nothing is fired and nothing is hit). With no rival to square up to it faces the way it goes.
  rest(f,m,won){
    const S=f.s;
    if(!won||!(f.hp>0)||!S.fi)return;
    S.face+=p13turn(p13wrap(f.aim-S.face)*8*DT,3.6*DT);
    for(const q of S.fi)if(q.st===1)q.t=0;
    BEHAVE.robot.tick(f,P13_NONE,m,1);
  }};
