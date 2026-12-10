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
FIGHTERS.slapper  ={name:'Slapper',  color:'#f08a6b',hp:100,speed:185,spin:5.2,  dmg:14.29,long:0,long3:0,cd:.4, arms:[{a:0,l:24,head:7.5,hs:[.4,0,.82,0]}],desc:'One open hand. Its slap sends the rival flying, and the wall they hit is what hurts.',sig:['Backhand','A harder slap and a harder slam'],sfx:{hit:'slap'}};
FIGHTERS.grenadier={name:'Grenadier',color:'#4a6b3a',hp:100,speed:165,spin:0,    dmg:20.4,long:0,long3:0,cd:1.9,arms:[],desc:'Lobs grenades from a launcher. They bounce and roll about the floor before they blow.',sig:['Frag','A bigger, harder blast'],sfx:{hit:'',shot:'launch'}};
FIGHTERS.soldier  ={name:'Soldier',  color:'#5d6d7e',hp:100,speed:165,spin:.0001,dmg:9.29,long:0,long3:0,cd:.8, arms:[{a:0,l:33}],desc:'Empties its magazine in bursts, then fixes its bayonet, levels it and charges.',sig:['Veteran','Harder charges; a fourth shot'],sfx:{hit:'punch',shot:'rifle'}};
FIGHTERS.centurion={name:'Centurion',color:'#b8443a',hp:100,speed:170,spin:4.6,  dmg:13.42,long:0,long3:0,cd:.35,arms:[{a:0,l:24}],desc:'Throws heavy javelins that stick in its rival and slow it down, then closes in with a short sword.',sig:['Triarius','One more javelin; they stay in longer and come back sooner'],sfx:{hit:'slash',shot:'whoosh'}};
FIGHTERS.captain  ={name:'Captain',  color:'#3a7bd5',hp:100,speed:170,spin:4.5,  dmg:21.25,long:0,long3:0,cd:.42,arms:[{a:0,l:28}],desc:'Plants its standard and ropes off the ground round it. On that ground its sword is half as long again, hits far harder, and blows glance off it.',sig:['Colours','More ground, a stronger rally; plants again sooner'],sfx:{hit:'slash'}};
FIGHTERS.general  ={name:'General',  color:'#7a6a3a',hp:100,speed:155,spin:0,    dmg:27,long:0,long3:0,cd:3.6,arms:[],desc:'Sounds the horn and its soldiers come at the rival in a line, a column, a wedge, a pincer or a skirmish, never the same twice running.',sig:['Reserves','One more soldier in each formation'],sfx:{hit:'slash'}};
FIGHTERS.galleon  ={name:'Galleon',  color:'#20506b',hp:100,speed:160,spin:0,    dmg:23.14,long:0,long3:0,cd:2.2,arms:[],desc:'A ship of the line. It comes broadside-on to its rival and fires every cannon down both flanks: ahead of it and astern are safe.',sig:['Gun deck','One more cannon on each side'],sfx:{hit:'heavy'}};
FIGHTERS.ace      ={name:'Ace',      color:'#d9a441',hp:100,speed:205,spin:0,    dmg:16.66,long:0,long3:0,cd:.4, arms:[],desc:'A fighter plane. It never stops flying: it banks round the floor, lines its rival up and strafes it, then pulls away and comes round again.',sig:['Ace of aces','Longer bursts, and sooner'],sfx:{hit:'tick'}};
FIGHTERS.robot    ={name:'Robot',    color:'#9aa5b1',hp:100,speed:155,spin:0,    dmg:19.9,long:0,long3:0,cd:2,arms:[],desc:'Fires its steel fists like rockets. A fist punches the rival away and flies home; until it docks, that side is wide open.',sig:['Twin rockets','Faster fists, sooner; from the second level both fire together'],sfx:{hit:'heavy'}};
ROSTER.push('slapper','grenadier','soldier','centurion','captain','general','galleon','ace','robot');

const p13clamp=(v,r)=>Math.min(AW-r,Math.max(r,v));
const P13_RIFLE=.72;                                       // the Soldier's rifle is this share of its arm; the rest is the bayonet
const P13_FIST=9;                                          // how big the Robot's fist is, for what it hits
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
// a wall instead of into it, gets off lightly. The Slapper goes after what it has slapped.
BEHAVE.slapper={
  init(f){const S=f.s;S.t=0;S.dx=0;S.dy=0;S.was=0;S.word=-9;S.slam=0;S.chase=0;for(const a of f.arms)if(!a.extra)a.dmg*=1+.25*f.sig},
  tick(f,e,m,rage){
    const D=FIGHTERS.slapper,S=f.s,near=p13walls(e);
    if(S.chase>0){                                        // it goes after what it has slapped
      S.chase-=DT;
      if(S.chase<=0&&!e.gone){const d=gap(e,f)||1;f.vx=(e.x-f.x)/d*f.speed;f.vy=(e.y-f.y)/d*f.speed;if(S.t>.3)S.chase=.3}
    }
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
    S.dx=(v.x-f.x)/d;S.dy=(v.y-f.y)/d;S.t=.8;S.was=p13walls(v);S.chase=.25;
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
// swung round onto the rival. (1) The magazine is empty: it slows almost to a halt and fixes its bayonet, which slides
// out along the barrel to the arm's full reach (S.out). (2) It levels the point at the rival and draws the rifle back
// (S.pull), standing. (3) It runs straight at the rival, point first, turning only a little; the run ends when the
// bayonet goes home, when it meets a wall, or after a second. (4) It pulls up, unfixes and reloads. The bare muzzle is
// only a prod; the bayonet in the run hits for double.
function p13soldierArm(f){
  const S=f.s,hot=S.mode===2||S.mode===3;
  for(let k=0;k<f.arms.length&&k<S.l.length;k++){
    const a=f.arms[k];if(a.extra)continue;
    a.l=Math.max(S.l[k]*P13_RIFLE,(S.l[k]+2)*S.out-2)-S.pull;
    a.dmg=S.d[k]*(hot?2*(1+.3*f.sig):.4);
  }
}
BEHAVE.soldier={
  init(f){
    const S=f.s;
    S.mode=0;S.t=0;S.mag=3;S.burst=.6;S.left=0;S.n=3;S.gap=0;S.out=0;S.pull=0;S.sp=1;S.hit=0;S.l=[];S.d=[];
    for(const a of f.arms){S.l.push(a.l);S.d.push(a.dmg)}
    p13soldierArm(f);
  },
  tick(f,e,m,rage){
    const D=FIGHTERS.soldier,S=f.s,A=f.arms[0],cur=A?f.ang*A.rate+A.a:0;
    let want=1,to=f.aim,k=0,lim=1.3;                       // its pace; where the rifle should point; how it gets there (k=0: at a steady rate, else easing in)
    S.t-=DT;
    if(S.mode===0){
      if(S.left>0){
        S.gap-=DT;
        if(S.gap<=0){
          S.gap=.09;S.left--;
          m.shoot(f,D.dmg*.45);
          // one report for the burst, not one for every round
          if(S.left<S.n-1){const ev=m.events[m.events.length-1];if(ev&&ev.k==='shot'&&ev.i===f.i)m.events.pop()}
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
    }else if(S.mode===1){                                   // it stops and fixes its bayonet
      want=.3;lim=2.4;S.out=p13ease(1-Math.max(0,S.t)/.5);
      if(S.t<=0){
        S.mode=2;S.t=.45;S.out=1;p13snd(m,f,'latch',.7);
        if(A)m.events.push({k:'fx',n:'flash',x:f.x+dcos(cur)*(f.r+S.l[0]),y:f.y+dsin(cur)*(f.r+S.l[0]),r:8,i:f.i});
      }
    }else if(S.mode===2){                                   // it lowers the point at its rival and gathers itself
      want=.06;k=11;lim=8;S.pull=5*p13ease(1-Math.max(0,S.t)/.45);
      if(!e.gone){const h=datan2(f.vy,f.vx)+p13turn(p13wrap(f.aim-datan2(f.vy,f.vx)),9*DT);f.vx=dcos(h)*f.speed;f.vy=dsin(h)*f.speed}
      if(S.t<=0){
        S.mode=3;S.t=1.1;S.hit=0;p13snd(m,f,'whoosh',.7,.8);
        m.events.push({k:'text',x:f.x,y:f.y-f.r,txt:'Charge',col:'#e8edf2',i:f.i});
      }
    }else if(S.mode===3){                                   // the run: straight at it, point first
      want=2;k=14;lim=10;S.pull=Math.max(0,S.pull-32*DT);
      let h=datan2(f.vy,f.vx);
      if(!e.gone){h+=p13turn(p13wrap(f.aim-h),1.2*DT);f.vx=dcos(h)*f.speed;f.vy=dsin(h)*f.speed}
      to=h;
      if(S.t<=0||S.hit){S.mode=4;S.t=.7}
    }else{                                                  // it pulls up, unfixes and reloads
      want=S.t>.3?.55:1;lim=2.4;S.pull=Math.max(0,S.pull-32*DT);S.out=p13ease(Math.max(0,S.t)/.7);
      if(S.t<=0){S.mode=0;S.out=0;S.mag=3;S.burst=.35;p13snd(m,f,'latch',.6,1.2)}
    }
    S.sp+=(want-S.sp)*Math.min(1,(S.mode===3?7:9)*DT);
    if(A){const turn=p13wrap(to-cur);f.ang+=(k?p13turn(turn*k*DT,lim*f.spdMul*DT):p13turn(turn,lim*f.spdMul*DT))/A.rate}
    p13soldierArm(f);
  },
  dealt(f,v,dmg,m){
    const D=FIGHTERS.soldier,S=f.s;
    if(S.mode<2||S.mode>3||!(f.cd>D.cd/f.spdMul-DT*.5))return;      // only the fixed bayonet: strike() has this moment set its cooldown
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

// Captain: where the standard stands is where it fights. The ground round the pole (S.R) is roped off. It holds that
// ground for a few seconds at a time, then sallies out at its rival and comes back to its colours. On that ground it
// is rallied (S.k comes up to 1 in a quarter of a second and falls away as fast): its sword grows nearly half as long
// again and three fifths stronger, and blows land an eighth lighter. (A second blade was tried for the rally: two long
// blades fence everything off, its fights ran long and its damage dial had to be halved.) A rival that runs into the
// pole knocks the standard down, and until a new one is planted the Captain is an ordinary swordsman wandering the
// floor.
BEHAVE.captain={
  init(f){
    const S=f.s;
    S.b=null;S.fall=null;S.t=1.5;S.in=0;S.k=0;S.word=-9;S.R=68+8*f.sig;S.hold=0;S.sally=0;S.l=[];S.d=[];
    for(const a of f.arms){S.l.push(a.l);S.d.push(a.dmg)}
  },
  tick(f,e,m,rage){
    const S=f.s;
    if(S.fall){S.fall.t-=DT;if(S.fall.t<=0)S.fall=null}
    if(!S.b){
      S.t-=DT;
      // planted where it stands, once it stands where there is room for the pole and its ground
      if(S.t<=0&&f.x>52&&f.x<AW-52&&f.y>62&&f.y<AW-46){
        S.b={x:f.x,y:f.y,age:0,wind:f.x>AW*.6?-1:1};
        m.events.push({k:'snd',n:'wood',x:f.x,y:f.y,i:f.i,v:1,r:.8});
        m.events.push({k:'fx',n:'shards',x:f.x,y:f.y,num:5,col:'#8f8a80',lo:30,hi:100,i:f.i});
      }
    }else{
      const B=S.b;
      B.age+=DT;
      if(B.age>.6&&!e.gone&&dhyp(e.x-B.x,e.y-B.y)<e.r+4){
        S.fall={x:B.x,y:B.y,t:.95,way:e.x>=B.x?-1:1,wind:B.wind};S.b=null;S.t=4-.6*f.sig;
        m.events.push({k:'text',x:B.x,y:B.y-30,txt:'Banner down',col:'#ffd9d2',i:e.i});
        m.events.push({k:'fx',n:'shards',x:B.x,y:B.y,num:6,col:'#8a6a44',lo:40,hi:130,i:f.i});
        m.events.push({k:'snd',n:'timber',x:B.x,y:B.y,i:f.i,v:.8,r:1.3});
      }
    }
    let inR=false;
    if(S.b){
      const bx=S.b.x-f.x,by=S.b.y-f.y,bd=dhyp(bx,by);
      inR=bd<S.R&&S.b.age>.45;                           // (once it is up)
      if(S.sally>0){                                      // out after its rival: the ground does not hold it
        S.sally-=DT;
      }else if(inR){
        if(!S.in)S.hold=3+m.rnd()*1.5;                    // back on its ground: it holds it for a few seconds
        S.hold-=DT;
        if(S.hold<=0&&!e.gone){                           // then sallies out, straight at its rival
          S.sally=1.2+m.rnd()*.5;
          const d=gap(e,f)||1;f.vx=(e.x-f.x)/d*f.speed;f.vy=(e.y-f.y)/d*f.speed;
        }else if(bd>S.R-8&&f.vx*bx+f.vy*by<0){            // at the edge of it, it turns back in: towards the standard, or at a rival that has come near it
          const at=!e.gone&&dhyp(e.x-S.b.x,e.y-S.b.y)<S.R+30,a=(at?datan2(e.y-f.y,e.x-f.x):datan2(by,bx))+(m.rnd()-.5)*(at?.5:1.3);
          f.vx=dcos(a)*f.speed;f.vy=dsin(a)*f.speed;
        }
      }else{                                              // off its ground with nothing to do there: it comes round towards its colours
        const h=datan2(f.vy,f.vx)+p13turn(p13wrap(datan2(by,bx)-datan2(f.vy,f.vx)),5*DT);
        f.vx=dcos(h)*f.speed;f.vy=dsin(h)*f.speed;
      }
    }else S.sally=0;
    if(inR&&!S.in&&m.t-S.word>2.5){
      S.word=m.t;p13snd(m,f,'horn',.9);
      m.events.push({k:'text',x:f.x,y:f.y-f.r,txt:'Rallied',col:'#d6e6ff',i:f.i});
    }
    S.in=inR?1:0;
    S.k=Math.max(0,Math.min(1,S.k+(inR?DT/.26:-DT/.2)));
    const u=p13ease(S.k);
    for(let k=0;k<f.arms.length&&k<S.l.length;k++){const a=f.arms[k];if(a.extra)continue;a.l=S.l[k]*(1+.45*u);a.dmg=S.d[k]*(1+(.6+.15*f.sig)*u)}
  },
  guard(f){return f.s.in?.88-.05*f.sig:1}};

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

// Galleon: cannon down both flanks, at right angles to the way it is heading. It wears round to lay a flank on its
// rival, and then every gun fires, one after another from the bow aft: first the flank the rival is on, then the
// other, whether or not anything is there. Each gun's recoil shoves the ship the other way, so a broadside rocks it
// one way and then back. Ahead of it and astern are safe; alongside is not.
BEHAVE.galleon={
  init(f){const S=f.s;S.b=[];S.q=[];S.t=1.2;S.vol=0;S.n=3+f.sig;S.head=datan2(f.vy,f.vx);S.gf=[];for(let k=0;k<S.n*2;k++)S.gf.push(-9)},
  tick(f,e,m,rage){
    const D=FIGHTERS.galleon,S=f.s,B=S.b;
    let head=datan2(f.vy,f.vx);
    if(!e.gone){                                          // it wears round to lay a flank on its rival: whichever is nearer
      const a=p13wrap(f.aim-head),turn=p13wrap(a-(a>0?D_HPI:-D_HPI)),lim=1.3*DT;
      head+=turn>lim?lim:turn<-lim?-lim:turn;
      f.vx=dcos(head)*f.speed;f.vy=dsin(head)*f.speed;
    }
    S.head=head;
    S.t-=DT;
    if(S.t<=0){
      S.t=D.cd/f.spdMul;S.vol++;
      const s0=e.gone||dcos(head)*(e.y-f.y)-dsin(head)*(e.x-f.x)>=0?1:-1;
      for(let j=0;j<2;j++)for(let k=0;k<S.n;k++)S.q.push({s:j?-s0:s0,k,j,t:(j?S.n*.07+.16:0)+k*.07});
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
  if(ART.HELD){ART.HELD.centurion='sword1';ART.HELD.captain='sword1'}
  if(ART.use){ART.use('slapper',['glove']);ART.use('grenadier',['gun2']);ART.use('soldier',['rifle','knife']);ART.use('centurion',['arrow','stick','sword1']);
    ART.use('captain',['sword1']);ART.use('general',['spear'])}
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
  }};

// Captain: the standard and its ground. (Its sword is drawn by the game, at whatever length the rally has it.)
// The standard is a wooden pole planted in the floor (it stands up the screen, like everything that stands), a gilt
// point on top, and a cloth in the Captain's colour with a pale cross. The cloth is a row of strips: each takes the
// light or the shade as the ripple runs along it. Left alone it hangs and stirs; when the Captain is rallied (snap, 0
// to 1) it stands straight out and cracks. o: lean (0 standing, 1 down) and way (to which side it falls), wind (which
// way the cloth flies), up (seconds since it was planted: it is raised, then unfurls), shadow (also on the floor).
function p13banner(x,y,col,o){
  const t=p13now(),a=o.lean*o.way*1.45,ux=Math.sin(a),uy=-Math.cos(a),vx=Math.cos(a)*o.wind,vy=Math.sin(a)*o.wind,al=g.globalAlpha,sn=o.snap;
  const H=50*(.3+.7*p13ease(o.up/.25)),fur=p13ease((o.up-.12)/.45)*(1-o.lean*.3),N=10,Lc=36*fur*(.66+.34*sn),sp=3+9*sn,amp=1+2.9*sn;
  const at=(h,s)=>[x+ux*h+vx*s,y+uy*h+vy*s];
  const top=[],bot=[];
  for(let j=0;j<=N;j++){
    const u=j/N,w=Math.sin(t*sp-j*.95)*amp*u,dr=(1-sn)*u*(.4+.6*u)*17*(1-o.lean);       // the ripple, and how far the cloth hangs when the wind is light
    top.push([H*.97+w-dr,u*Lc]);bot.push([H*.5+w*.85-dr*1.35,u*Lc*(.93+.07*sn)]);
  }
  const edge=fn=>{                                         // its outline: along the top, the notch of the swallowtail, back along the bottom
    g.beginPath();
    for(let j=0;j<=N;j++){const p=fn(top[j][0],top[j][1]);if(j)g.lineTo(p[0],p[1]);else g.moveTo(p[0],p[1])}
    let p=fn((top[N][0]+bot[N][0])/2,top[N][1]*.82);g.lineTo(p[0],p[1]);
    for(let j=N;j>=0;j--){p=fn(bot[j][0],bot[j][1]);g.lineTo(p[0],p[1])}
    g.closePath();
  };
  // a point of the cloth: j along it (0 at the pole, N at the fly), v down it (0 top, 1 bottom)
  const cp=(j,v)=>{const i=Math.min(N-1,Math.floor(j)),q=j-i,A=top[i],B=top[i+1],C=bot[i],D=bot[i+1];return at((A[0]+(B[0]-A[0])*q)*(1-v)+(C[0]+(D[0]-C[0])*q)*v,(A[1]+(B[1]-A[1])*q)*(1-v)+(C[1]+(D[1]-C[1])*q)*v)};
  if(o.shadow){                                            // on the floor, thrown away from the lamp; it shortens as the pole comes down
    const k=.6*(1-o.lean*.8),fl=(h,s)=>[x+P13_KX*h*k+vx*s*.92+ux*h*o.lean*.8,y+P13_KY*h*k+vy*s*.92+uy*h*o.lean*.8];
    g.globalAlpha=al*.42;g.fillStyle='#000000';g.strokeStyle='#000000';
    const p0=fl(0,0),p1=fl(H,0);g.lineWidth=2.2;g.lineCap='butt';g.beginPath();g.moveTo(p0[0],p0[1]);g.lineTo(p1[0],p1[1]);g.stroke();
    if(fur>.02){edge(fl);g.fill()}
    g.globalAlpha=al;
    // the hole it stands in, and the chips round it
    g.fillStyle='#0b0d10';g.beginPath();g.ellipse(x,y+.3,3.1,1.7,0,0,P13_TAU);g.fill();
    g.fillStyle='#8f8a80';for(let k2=0;k2<4;k2++){const ca=k2*1.9+.6,cx=x+Math.cos(ca)*4.6,cy=y+.4+Math.sin(ca)*2.3;g.beginPath();g.rect(cx-.8,cy-.6,1.7,1.2);g.fill()}
  }
  // the pole, and its point
  const P0=at(0,0),P1=at(H,0),P2=at(H+4.6,0),P3=at(H+1.2,1.5),P4=at(H+1.2,-1.5);
  p13bar(P0[0],P0[1],P1[0],P1[1],1.35,1.15,'#8a623c');
  p13poly([P2,P3,at(H-.6,0),P4]);g.fillStyle='#e0b94e';g.fill();g.strokeStyle='#0b0d10';g.lineWidth=.5;g.lineJoin='miter';g.stroke();
  if(fur<=.02){g.globalAlpha=al;return}
  // the cloth
  edge(at);g.fillStyle=col;g.fill();
  g.save();edge(at);g.clip();
  g.fillStyle='#f3ead6';                                   // the cross: a bar along it and a bar down it, a third of the way out
  g.beginPath();for(let j=0;j<=N;j++){const p=cp(j,.4);if(j)g.lineTo(p[0],p[1]);else g.moveTo(p[0],p[1])}for(let j=N;j>=0;j--){const p=cp(j,.6);g.lineTo(p[0],p[1])}g.closePath();g.fill();
  p13poly([cp(2.7,0),cp(4.1,0),cp(4.1,1),cp(2.7,1)]);g.fill();
  for(let j=0;j<N;j++){                                    // the folds: each strip lit or shaded by which way it is turned
    const fold=Math.cos(t*sp-(j+.5)*.95)*(.35+.65*j/N);
    if(fold>-.12&&fold<.3)continue;
    g.fillStyle=fold>=.3?'rgba(255,255,255,.2)':fold<-.5?'rgba(0,0,0,.36)':'rgba(0,0,0,.2)';
    p13poly([cp(j,-.2),cp(j+1,-.2),cp(j+1,1.2),cp(j,1.2)]);g.fill();
  }
  g.restore();
  edge(at);g.strokeStyle='rgba(9,11,13,.9)';g.lineWidth=.55;g.lineJoin='round';g.stroke();
  for(const v of [.06,.5,.94]){const p=cp(0,v);g.fillStyle='#e0d3b0';g.beginPath();g.rect(p[0]-.9,p[1]-.7,1.8,1.4);g.fill()}      // the ties that hold it to the pole
  g.globalAlpha=al;
}
// Its ground: the field round the pole painted in its colour (worn thin, the bricks showing through), and stakes with a
// rope run round them. k is how rallied the Captain is (the paint stands out), grow how far it has been set up (0 to 1).
function p13ground(x,y,R,col,k,grow){
  if(grow<=.01)return;
  const al=g.globalAlpha,N=10,P=[];
  for(let j=0;j<N;j++){const a=j/N*P13_TAU+.31;P.push([x+Math.cos(a)*R,y+Math.sin(a)*R])}
  g.globalAlpha=al*grow*(.11+.25*k);g.fillStyle=col;p13poly(P);g.fill();
  g.globalAlpha=al*grow*(.1+.42*k);g.fillStyle='#f3ead6';                // the cross of its colours, laid across the field
  g.beginPath();g.rect(x-R*.92,y-R*.09,R*1.84,R*.18);g.rect(x-R*.09,y-R*.92,R*.18,R*1.84);g.fill();
  const hgt=6.5*grow;
  g.globalAlpha=al*grow*.4;g.strokeStyle='#000000';g.lineCap='butt';    // shadows: the rope's, then each stake's
  g.lineWidth=1;g.beginPath();for(let j=0;j<=N;j++){const p=P[j%N];if(j)g.lineTo(p[0]+P13_KX*hgt*.7,p[1]+P13_KY*hgt*.7-hgt*.25);else g.moveTo(p[0]+P13_KX*hgt*.7,p[1]+P13_KY*hgt*.7-hgt*.25)}g.stroke();
  g.lineWidth=2.6;g.beginPath();for(const p of P){g.moveTo(p[0],p[1]);g.lineTo(p[0]+P13_KX*hgt*.8,p[1]+P13_KY*hgt*.8)}g.stroke();
  g.globalAlpha=al*grow;
  g.lineJoin='round';g.strokeStyle='#17120c';g.lineWidth=1.9;           // the rope, from stake top to stake top
  g.beginPath();for(let j=0;j<=N;j++){const p=P[j%N];if(j)g.lineTo(p[0],p[1]-hgt);else g.moveTo(p[0],p[1]-hgt)}g.stroke();
  g.strokeStyle='#d8c394';g.lineWidth=1;g.stroke();
  for(const p of P){                                       // the stakes
    p13bar(p[0],p[1],p[0],p[1]-hgt-1.6,1.5,1.5,'#7a5634');
    g.fillStyle='#c9a877';g.beginPath();g.rect(p[0]-1.5,p[1]-hgt-2.2,3,1.2);g.fill();
  }
  g.globalAlpha=al;
}
LOOKS.captain={
  under(f,m){
    p13setup();
    const S=f.s,col=f.col||FIGHTERS.captain.color;
    if(S.b){p13ground(S.b.x,S.b.y,S.R,col,S.k,p13ease(S.b.age/.4));p13banner(S.b.x,S.b.y,col,{lean:0,way:1,wind:S.b.wind,snap:S.k,up:S.b.age,shadow:true})}
    if(S.fall){                                            // knocked down: it topples, lies a moment and is gone; its ground goes with it
      const u=Math.min(1,(.95-S.fall.t)/.5),al=g.globalAlpha;
      p13ground(S.fall.x,S.fall.y,S.R,col,0,1-p13ease(u*1.5));
      g.globalAlpha=al*Math.min(1,S.fall.t/.3);p13banner(S.fall.x,S.fall.y,col,{lean:u*u,way:S.fall.way,wind:S.fall.wind,snap:0,up:9,shadow:true});g.globalAlpha=al;
    }
  },
  top(f,m){                                                // the standard again, over any ball that is standing behind it
    const B=f.s.b;if(!B||!m||!m.f)return;
    g.save();p13names(m,B.y-2);
    p13banner(B.x,B.y,f.col||FIGHTERS.captain.color,{lean:0,way:1,wind:B.wind,snap:f.s.k,up:B.age,shadow:false});
    g.restore();
  },
  amb(f,e,m,dt){                                           // rallied: a glint now and then on its blade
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
    const S=f.s,t=p13now();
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
  }};
