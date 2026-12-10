// Candidate units, pack 12: blades and brawlers. Ten classes that are NOT in the game: this file is loaded only by the
// review page (units.html) and by the lab when it is named (--with brawl-pack12.js). Each class adds a row to FIGHTERS,
// a block to BEHAVE and its art to LOOKS. The first half is pure simulation (it loads in Node with only the game's
// simulation files before it); the second half is drawing and only runs in the page. Every top-level name here starts
// with p12 or P12.

// ---------- simulation ----------
// As in brawl-sim.js, dmg is each class's single damage dial and f.sig (0-3) is the level of its own upgrade.
// The axe's shape (head, hs) was measured from its picture (art/weapons/axe-v3.webp) as this file draws it, with the
// haft along the arm: the bearded blade hangs to one side of the haft, from half way out to four fifths, as far out
// to the side as half the arm's length.
FIGHTERS.assassin  ={name:'Assassin',   color:'#3d4a5c',hp:100,speed:210,spin:6.8,dmg:21.15,long:0,long3:0,cd:.26,arms:[{a:0,l:23}],desc:'Marks its rival for death. When the mark runs out, every wound it dealt in that time opens again.',sig:['Contract','The mark opens deeper wounds, and the next comes sooner'],sfx:{hit:'slash'}};
FIGHTERS.duelist   ={name:'Duelist',    color:'#4a90a4',hp:78,speed:175,spin:5.2,dmg:13.7,long:0,long3:0,cd:.4, arms:[{a:0,l:34}],desc:'Parries a blow every few seconds and answers it at once.',sig:['Flourish','A harder riposte, ready sooner'],sfx:{hit:'metal'}};
FIGHTERS.execut    ={name:'Executioner',color:'#7a2e2e',hp:100,speed:150,spin:3,  dmg:27.8,long:0,long3:0,cd:.65,arms:[{a:0,l:36,head:3.6,hs:[.56,.19,.86,.5]}],desc:'Slow and heavy. A rival under 40% of its health dies to its next chop.',sig:['Sharp edge','Executes from a little higher'],sfx:{hit:'chop'}};
FIGHTERS.jack      ={name:'Lumberjack', color:'#b5483a',hp:100,speed:165,spin:4,  dmg:12.85,long:0,long3:0,cd:.4, arms:[{a:0,l:30,head:3,hs:[.56,.19,.86,.5]}],desc:'Throws its axe across the arena, then has to go and get it.',sig:['Timber','Throws again sooner, and harder'],sfx:{hit:'chop',shot:'whoosh'}};
FIGHTERS.slayer    ={name:'Slayer',     color:'#a23b4b',hp:100,speed:170,spin:3.6,dmg:21.7,long:0,long3:0,cd:.5, arms:[],desc:'A long whip that only truly hurts at the very tip, where it cracks.',sig:['Long lash','A longer whip and a harder crack'],sfx:{hit:'slash'}};
FIGHTERS.saint     ={name:'Swordsaint', color:'#c8ccdc',hp:100,speed:165,spin:0,  dmg:7.7,long:0,long3:0,cd:.5, arms:[],desc:'Four swords float round it. One after another they fly out to strike and come back.',sig:['Fifth sword','One more sword'],sfx:{hit:'slash',shot:'whoosh'}};
FIGHTERS.starknight={name:'Star Knight',color:'#2fa8e0',hp:100,speed:175,spin:5,  dmg:13.4,long:0,long3:0,cd:.35,arms:[{a:0,l:34}],desc:'A blade of light that turns shots back at whoever fired them, and a wave of force that throws rivals at the wall.',sig:['Mastery','Pushes more often and harder'],sfx:{hit:'slash'}};
FIGHTERS.darklord  ={name:'Dark Lord',  color:'#453a5e',hp:100,speed:165,spin:4.4,dmg:11.79,long:0,long3:0,cd:.4, arms:[{a:0,l:32}],desc:'Seizes its rival from across the arena, holds it helpless, then hurls it at the wall.',sig:['Tighter grip','Holds longer and more often'],sfx:{hit:'slash'}};
FIGHTERS.blueguy   ={name:'Blue Guy',   color:'#2f6bff',hp:100,speed:180,spin:0,  dmg:12.2,long:0,long3:0,cd:.5, arms:[],desc:'Blinks out and appears right behind its rival with a punch.',sig:['Quick blink','Blinks more often'],sfx:{hit:'punch'}};
FIGHTERS.fatman    ={name:'Fat Man',    color:'#e6a15c',hp:135,speed:120,spin:0,  dmg:12.5,long:0,long3:0,cd:.5, arms:[],desc:'Huge and heavy. Nothing moves him, and whatever runs into his belly bounces off hurt.',sig:['Second helping','More health, and a harder bounce'],sfx:{hit:'thump'}};
ROSTER.push('assassin','duelist','execut','jack','slayer','saint','starknight','darklord','blueguy','fatman');

const p12clamp=(v,r)=>Math.min(AW-r,Math.max(r,v));
// how much harder everything hits in sudden death, for the hooks that are not handed it
const p12rage=m=>m.t>m.sudden?1+(m.t-m.sudden)*.2:1;
// A rival that was thrown (f.s.slam is the time it still has to reach a wall): the moment it is carried into one it
// takes k times the class's damage more. The wall does this, not a blow, so it cannot be blocked. Being thrown along a
// wall, or away from the one it stands at, is not a slam: its kick the step before (f.s.pkx, pky) must point into the wall.
function p12slam(f,e,m,rage,k){
  const S=f.s;
  if(!(S.slam>0))return;
  S.slam-=DT;
  const px=S.pkx,py=S.pky;
  S.pkx=e.kx;S.pky=e.ky;
  if(e.gone||!(e.hp>0))return;
  const L=e.x<=e.r+1.5&&px<-60,R=e.x>=AW-e.r-1.5&&px>60,T=e.y<=e.r+1.5&&py<-60,B=e.y>=AW-e.r-1.5&&py>60;
  if(!(L||R||T||B))return;
  S.slam=0;
  const wx=L?0:R?AW:e.x,wy=L||R?e.y:T?0:AW;
  m.events.push({k:'fx',n:'shards',x:wx,y:wy,num:9,col:'#9a968c',dir:datan2(e.y-wy,e.x-wx),spread:2.2,lo:60,hi:190,i:f.i});
  m.events.push({k:'fx',n:'flash',x:wx,y:wy,r:16,i:f.i});
  m.events.push({k:'fx',n:'shake',r:4});
  m.hurt(e,FIGHTERS[f.key].dmg*k*f.dmgMul*rage,f,true);
}

// Assassin: its first hit on an unmarked rival marks it. Everything it deals for the next three seconds is added up,
// and when the mark runs out the rival takes most of that sum again in one blow. Then a pause before the next mark.
BEHAVE.assassin={
  init(f){const S=f.s;S.mark=0;S.sum=0;S.wait=0;S.len=3},
  tick(f,e,m){
    const S=f.s;
    if(S.wait>0)S.wait-=DT;
    if(!(S.mark>0))return;
    S.mark=Math.max(.001,S.mark-DT);
    if(S.mark>.001||e.gone)return;                        // a rival out of reach keeps its mark until it is back
    const d=S.sum*(.7+.2*f.sig);
    S.mark=0;S.sum=0;S.wait=(2-.5*f.sig)/f.spdMul;
    if(!(d>0)||!(e.hp>0))return;
    m.events.push({k:'fx',n:'slash',x:e.x,y:e.y,dir:.7854,r:e.r*1.7,col:'#ffffff',life:.26,i:f.i});
    m.events.push({k:'fx',n:'slash',x:e.x,y:e.y,dir:2.3562,r:e.r*1.7,col:'#ffffff',life:.26,i:f.i});
    m.events.push({k:'fx',n:'drops',x:e.x,y:e.y,num:7,col:'#c2262e',jit:e.r,i:f.i});
    m.events.push({k:'fx',n:'shake',r:3.5});
    m.hurt(e,d,f,true);
  },
  dealt(f,v,dmg,m){
    const S=f.s;
    if(S.mark>0){S.sum+=dmg;return}
    if(S.wait>0||!(v.hp>0))return;
    S.mark=S.len;S.sum=dmg;
    m.events.push({k:'text',x:v.x,y:v.y-v.r,txt:'Marked',col:'#ff8a8a',i:f.i});
  }};

// Duelist: when its parry is ready, the next direct hit from a rival close by does nothing at all, and the Duelist's
// sword snaps round onto the attacker and answers at once.
BEHAVE.duelist={
  init(f){f.s.t=2;f.s.rip=0},
  tick(f){const S=f.s;if(S.t>0)S.t-=DT;if(S.rip>0)S.rip-=DT},
  guard(f,src,dmg,m){
    const S=f.s,D=FIGHTERS.duelist;
    if(S.t>0||f.stunT>0||!(dmg>0)||!src||src===f||src.gone)return 1;
    if(gap(src,f)>f.r+src.r+30)return 1;
    S.t=(6-.6*f.sig)/f.spdMul;S.rip=.25;              // set before the answer: two Duelists must not answer each other for ever
    const an=datan2(src.y-f.y,src.x-f.x),px=f.x+dcos(an)*(f.r+6),py=f.y+dsin(an)*(f.r+6);
    f.ang=an;                                             // the sword is on the attacker (a solid weapon: the game rests it on its surface)
    m.events.push({k:'parry',x:px,y:py});
    m.events.push({k:'text',x:f.x,y:f.y-f.r,txt:'Parried',col:'#dff1f6',i:f.i});
    m.events.push({k:'fx',n:'slash',x:src.x-dcos(an)*src.r*.7,y:src.y-dsin(an)*src.r*.7,dir:an,r:src.r*1.2,col:'#ffffff',life:.2,i:f.i});
    m.hurt(src,D.dmg*1.5*(1+.25*f.sig)*f.dmgMul*p12rage(m),f);
    return 0;
  }};

// Executioner: a chop that lands on a rival already under the line (two fifths of its full health) kills it
// outright. The word shows for every such kill, also when the chop alone would have been enough.
BEHAVE.execut={
  init(f){f.s.line=.4+.06*f.sig},
  dealt(f,v,dmg,m){
    if(v.hp+dmg>=v.max*f.s.line)return;                               // v.hp+dmg is what it had before this blow
    m.events.push({k:'text',x:v.x,y:v.y-v.r,txt:'Executed',col:'#ff6a5a',big:true,i:f.i});
    m.events.push({k:'fx',n:'slash',x:v.x,y:v.y,dir:datan2(v.y-f.y,v.x-f.x)+1.5708,r:v.r*1.9,col:'#ffffff',life:.28,i:f.i});
    m.events.push({k:'fx',n:'shake',r:5});
    if(v.hp>0)m.hurt(v,(v.hp+1)/(v.armor||1),f,true);
  }};

// Lumberjack: every few seconds, with the rival a little way off, the axe is thrown. It drops beside whoever it hits
// or sticks in the wall, and until the Lumberjack has run over and picked it up it has only its fists.
BEHAVE.jack={
  init(f){const S=f.s;S.t=1.6;S.axe=null;S.all=null;S.steer=0;S.away=0},
  tick(f,e,m,rage){
    const D=FIGHTERS.jack,S=f.s,q=S.axe;
    if(S.t>0)S.t-=DT;
    if(!q){
      if(S.t>0||e.gone||f.gone)return;
      const d=gap(e,f)||1;
      if(d<f.r+e.r+36)return;                             // too close to throw
      const main=f.arms.filter(a=>!a.extra);
      if(!main.length)return;
      S.t=(4.5-.5*f.sig)/f.spdMul;S.away=0;S.steer=0;
      S.all=f.arms;f.arms=f.arms.filter(a=>a.extra);      // the axe has left its hand (blades an upgrade added stay)
      const sp=300,lead=d/sp*.3,an=datan2(e.y+e.vy*lead-f.y,e.x+e.vx*lead-f.x);
      S.axe={x:f.x+dcos(an)*(f.r+6),y:f.y+dsin(an)*(f.r+6),vx:dcos(an)*sp,vy:dsin(an)*sp,rot:an,sd:f.dir,st:0,r:11,l:main[0].l};
      m.events.push({k:'shot',x:f.x,y:f.y,i:f.i});
      return;
    }
    S.away+=DT;
    if(q.st===0){                                         // in the air
      q.x+=q.vx*DT;q.y+=q.vy*DT;q.rot+=15*q.sd*DT;
      if(!e.gone&&dhyp(q.x-e.x,q.y-e.y)<e.r+q.r){
        const fl=datan2(q.vy,q.vx);
        m.events.push({k:'fx',n:'slash',x:q.x,y:q.y,dir:fl,r:18,col:'#ffffff',life:.22,i:f.i});
        m.events.push({k:'fx',n:'shake',r:3});
        m.hurt(e,D.dmg*1.7*(1+.15*f.sig)*f.dmgMul*rage,f);m.knock(e,q,1);
        // it drops where it struck, a little back along its flight
        q.st=1;q.x=p12clamp(q.x-dcos(fl)*8,10);q.y=p12clamp(q.y-dsin(fl)*8,10);q.vx=q.vy=0;
      }else if(q.x<3||q.x>AW-3||q.y<3||q.y>AW-3){          // it sticks in the wall, blade first
        const fl=datan2(q.vy,q.vx);
        q.w=q.x<3?3.1416:q.x>AW-3?0:q.y<3?-1.5708:1.5708;                 // which wall: the way out through it
        q.st=2;q.x=p12clamp(q.x,2);q.y=p12clamp(q.y,2);q.rot=fl;q.vx=q.vy=0;
        m.events.push({k:'fx',n:'shards',x:q.x,y:q.y,num:5,col:'#9a968c',dir:fl+3.1416,spread:2,lo:40,hi:140,i:f.i});
        m.events.push({k:'fx',n:'sparks',x:q.x,y:q.y,num:5,col:'#ffffff',dir:fl+3.1416,spread:2,lo:60,hi:170,i:f.i});
      }
    }
    S.steer-=DT;
    if(S.steer<=0){                                       // it goes to get it
      S.steer=.3;
      const dx=q.x-f.x,dy=q.y-f.y,d=dhyp(dx,dy);
      if(d>1){f.vx=dx/d*f.speed;f.vy=dy/d*f.speed}
    }
    if((q.st&&dhyp(f.x-q.x,f.y-q.y)<f.r+8)||S.away>7){     // picked up
      f.arms=S.all;S.all=null;S.axe=null;
      m.events.push({k:'fx',n:'flash',x:q.x,y:q.y,r:10,i:f.i});
    }
  },
  fast:f=>f.s.axe?1.25:1,
  touch:f=>f.s.axe?FIGHTERS.jack.dmg*.25:0};

// Slayer: the whip is not solid. It trails behind the way it turns, a curve from the ball's rim to its tip, and is
// tested along that curve: the last part of it (the tip) cracks hard, the rest only lashes. One or the other each swing.
// The whip's curve: rim, bend point, tip. The rules and the drawing both use these sums.
function p12whip(f){
  const S=f.s,L=S.len,a=f.ang,b=a-S.bend,c=dcos(a),s=dsin(a);
  return [f.x+c*f.r,f.y+s*f.r,f.x+c*(f.r+L*.62),f.y+s*(f.r+L*.62),f.x+dcos(b)*(f.r+L),f.y+dsin(b)*(f.r+L)];
}
BEHAVE.slayer={
  init(f){const S=f.s;S.len=52+5*f.sig;S.bend=f.dir*.5;S.say=0;S.snap=0},
  tick(f,e,m,rage){
    const D=FIGHTERS.slayer,S=f.s;
    S.bend+=(f.dir*.5-S.bend)*.1;
    if(S.say>0)S.say-=DT;
    if(S.snap>0)S.snap-=DT;
    if(f.cd>0||e.gone||f.gone)return;
    const W=p12whip(f);
    let hit=0,hx=0,hy=0;
    for(let k=16;k>=3&&!hit;k--){                         // from the tip inwards
      const t=k/16,u=1-t,x=u*u*W[0]+2*u*t*W[2]+t*t*W[4],y=u*u*W[1]+2*u*t*W[3]+t*t*W[5],d=dhyp(x-e.x,y-e.y);
      if(k>=13){if(d<e.r+5){hit=2;hx=x;hy=y}}
      else if(d<e.r+2){hit=1;hx=x;hy=y}
    }
    if(!hit)return;
    f.cd=D.cd/f.spdMul;
    if(hit===1){m.hurt(e,D.dmg*.25*f.dmgMul*rage,f);return}
    S.snap=.14;f.dir*=-1;                                 // the crack: the whip snaps back the way it came
    m.events.push({k:'fx',n:'sparks',x:hx,y:hy,num:10,col:'#ffffff',lo:90,hi:280,life:.24,i:f.i});
    m.events.push({k:'fx',n:'flash',x:hx,y:hy,r:20,i:f.i});
    if(S.say<=0){S.say=1.6;m.events.push({k:'text',x:hx,y:hy,txt:'Crack',col:'#fff4c2',i:f.i})}
    m.hurt(e,D.dmg*1.8*(1+.2*f.sig)*f.dmgMul*rage,f);m.knock(e,f,1);
  }};

// Swordsaint: swords in a ring round it. In turn each flies straight at where the rival is, strikes if it gets there,
// and comes back to its place (harmless on the way back). A sword in the ring cuts whatever touches it.
BEHAVE.saint={
  init(f){
    const S=f.s,n=4+f.sig;
    S.sw=[];S.rot=0;S.t=1;S.next=0;
    for(let k=0;k<n;k++)S.sw.push({a:k/n*6.2832,st:0,x:f.x,y:f.y,an:0,vx:0,vy:0,d:0,cd:0});
  },
  tick(f,e,m,rage){
    const D=FIGHTERS.saint,S=f.s,Q=S.sw,n=Q.length,R=f.r+14;
    S.rot+=2.4*f.spdMul*DT;
    S.t-=DT;
    if(S.t<=0&&!e.gone&&!f.gone){
      for(let j=0;j<n;j++){
        const q=Q[(S.next+j)%n];
        if(q.st!==0)continue;
        const dx=e.x-q.x,dy=e.y-q.y,d=dhyp(dx,dy)||1;
        q.st=1;q.vx=dx/d*380;q.vy=dy/d*380;q.an=datan2(dy,dx);q.d=d+26;
        S.next=(S.next+j+1)%n;S.t=3.6/n/f.spdMul;
        m.events.push({k:'shot',x:q.x,y:q.y,i:f.i,quiet:1});
        break;
      }
    }
    for(const q of Q){
      if(q.cd>0)q.cd-=DT;
      const sa=S.rot+q.a,c=dcos(sa),s=dsin(sa),hx=f.x+c*R,hy=f.y+s*R;      // its place in the ring
      if(q.st===0){
        q.x=hx;q.y=hy;q.an=sa;
        if(q.cd<=0&&!e.gone&&!f.gone&&distPS(e.x,e.y,f.x+c*(f.r+4),f.y+s*(f.r+4),f.x+c*(f.r+24),f.y+s*(f.r+24))<e.r+2){
          q.cd=.5;
          m.events.push({k:'fx',n:'sparks',x:f.x+c*(f.r+20),y:f.y+s*(f.r+20),num:4,col:'#ffffff',lo:60,hi:170,life:.2,i:f.i});
          m.hurt(e,D.dmg*.5*f.dmgMul*rage,f);
        }
      }else if(q.st===1){
        q.x+=q.vx*DT;q.y+=q.vy*DT;q.d-=380*DT;
        if(!e.gone&&dhyp(q.x-e.x,q.y-e.y)<e.r+7){
          q.st=2;
          m.events.push({k:'fx',n:'slash',x:q.x,y:q.y,dir:q.an,r:13,col:'#ffffff',life:.2,i:f.i});
          m.hurt(e,D.dmg*f.dmgMul*rage,f);
        }else if(q.d<=0||q.x<4||q.x>AW-4||q.y<4||q.y>AW-4)q.st=2;
      }else{
        const dx=hx-q.x,dy=hy-q.y,d=dhyp(dx,dy)||1,sp=430*DT;
        if(d<=sp+3){q.st=0;q.x=hx;q.y=hy;q.an=sa}
        else{q.x+=dx/d*sp;q.y+=dy/d*sp;q.an=datan2(q.y-f.y,q.x-f.x)}        // drawn back hilt first, still pointing away
      }
    }
  }};

// Star Knight: a rival's plain shot that comes to the blade is sent back at the rival as the Star Knight's own. And
// every few seconds, with the rival close, a wave of force throws it away; a wall in its path hurts it again.
BEHAVE.starknight={
  init(f){const S=f.s;S.t=2.2;S.slam=0;S.pkx=0;S.pky=0;S.say=0;S.push=0;S.pa=0},
  tick(f,e,m,rage){
    const D=FIGHTERS.starknight,S=f.s,up=1+.15*f.sig;
    if(S.say>0)S.say-=DT;
    if(S.push>0)S.push-=DT;
    if(m.bullets.length&&!f.gone){
      const G=segs(f);
      for(const q of m.bullets){
        if(q.own===f.i)continue;
        const nx=q.x+q.vx*DT,ny=q.y+q.vy*DT;              // where the shot will be when the game next looks at it
        for(const g of G){
          if(g[6])continue;                               // only the blade of light; a steel blade just stops a shot
          if(distPS(nx,ny,g[0],g[1],g[2],g[3])>=6.5&&distPS(q.x,q.y,g[0],g[1],g[2],g[3])>=6.5)continue;
          const sp=dhyp(q.vx,q.vy)||330,dx=e.x-q.x,dy=e.y-q.y,d=dhyp(dx,dy)||1;
          q.own=f.i;q.vx=dx/d*sp;q.vy=dy/d*sp;q.d=D.dmg*.6;
          m.events.push({k:'parry',x:q.x,y:q.y});
          m.events.push({k:'fx',n:'sparks',x:q.x,y:q.y,num:5,col:'#ffffff',dir:datan2(dy,dx),spread:1.6,lo:90,hi:260,life:.22,i:f.i});
          if(S.say<=0){S.say=2;m.events.push({k:'text',x:q.x,y:q.y,txt:'Deflected',col:'#bfeaff',i:f.i})}
          break;
        }
      }
    }
    p12slam(f,e,m,rage,.8*up);
    if(S.t>0){S.t-=DT;return}
    if(e.gone||f.gone||!(e.hp>0)||gap(e,f)>f.r+e.r+30)return;
    S.t=(4-.5*f.sig)/f.spdMul;S.push=.2;S.pa=datan2(e.y-f.y,e.x-f.x);
    m.events.push({k:'fx',n:'shards',x:f.x+dcos(S.pa)*f.r,y:f.y+dsin(S.pa)*f.r,num:14,col:'#b9b4a8',dir:S.pa,spread:1.2,lo:200,hi:460,life:.34,size:2.2,grav:0,jit:f.r,i:f.i});
    m.events.push({k:'fx',n:'sparks',x:f.x+dcos(S.pa)*f.r,y:f.y+dsin(S.pa)*f.r,num:8,col:'#ffffff',dir:S.pa,spread:1.2,lo:260,hi:520,life:.2,size:1.5,i:f.i});
    m.events.push({k:'fx',n:'flash',x:e.x-dcos(S.pa)*e.r,y:e.y-dsin(S.pa)*e.r,r:22,i:f.i});
    m.events.push({k:'fx',n:'shake',r:2.5});
    m.hurt(e,D.dmg*.6*up*f.dmgMul*rage,f);
    m.knock(e,f,2.2);S.slam=.6;S.pkx=e.kx;S.pky=e.ky;
  }};

// Dark Lord: wherever the rival is, it is seized and held still, squeezed three times, then thrown away from the Dark
// Lord; a wall in its path hurts it again.
BEHAVE.darklord={
  init(f){const S=f.s;S.t=3;S.hold=0;S.n=0;S.slam=0;S.pkx=0;S.pky=0;S.len=.9+.2*f.sig},
  tick(f,e,m,rage){
    const D=FIGHTERS.darklord,S=f.s;
    p12slam(f,e,m,rage,.7);
    if(S.hold>0){
      S.hold-=DT;
      if(e.gone||!(e.hp>0)){S.hold=0;return}
      while(S.n<3&&S.len-S.hold>=S.len*(S.n+1)/4){
        S.n++;
        m.events.push({k:'fx',n:'shards',x:e.x,y:e.y,num:4,col:'#2a2238',jit:e.r*1.6,lo:30,hi:110,i:f.i});
        m.hurt(e,D.dmg*.35*f.dmgMul*rage,f);
      }
      if(S.hold>0||!(e.hp>0))return;
      if(e.stunT<.06)e.stunT=0;                           // let go, and thrown the same instant
      m.events.push({k:'fx',n:'shake',r:3});
      m.knock(e,f,2);S.slam=.7;S.pkx=e.kx;S.pky=e.ky;
      return;
    }
    if(S.t>0){S.t-=DT;return}
    if(e.gone||f.gone||!(e.hp>0))return;
    S.t=(5.5-.4*f.sig)/f.spdMul;S.hold=S.len;S.n=0;
    e.stunT=Math.max(e.stunT,S.len);
    m.events.push({k:'text',x:e.x,y:e.y-e.r,txt:'Gripped',col:'#c9b8ff',i:f.i});
  }};

// what a blink leaves where the Blue Guy was, and where it lands: a white glint and a few small ones rising. (The
// engine's own `tele` effect is two rings, and nothing here is circled.)
function p12blink(m,f){
  m.events.push({k:'fx',n:'flash',x:f.x,y:f.y,r:f.r*1.5,life:.2,i:f.i});
  m.events.push({k:'fx',n:'stars',x:f.x,y:f.y,num:6,col:'#ffffff',jit:f.r*1.7,lo:8,hi:50,grav:-50,life:.5,i:f.i});
}
// Blue Guy: every few seconds it is gone from where it was and behind the rival (on the side the rival is coming
// from), punching as it arrives. Between blinks its touch is a light jab.
BEHAVE.blueguy={
  init(f){const S=f.s;S.t=1.8;S.gx=f.x;S.gy=f.y;S.gt=0;S.punch=0},
  tick(f,e,m,rage){
    const D=FIGHTERS.blueguy,S=f.s;
    if(S.gt>0)S.gt-=DT;
    if(S.punch>0)S.punch-=DT;
    if(S.t>0){S.t-=DT;return}
    if(e.gone||f.gone||!(e.hp>0))return;
    S.t=(2.8-.4*f.sig)/f.spdMul;
    const sp=dhyp(e.vx,e.vy)||1,ux=e.vx/sp,uy=e.vy/sp,R=f.r+e.r+4;
    // behind it; where a wall is in the way, beside it, or as a last resort in front
    let nx=f.x,ny=f.y;
    for(const c of [[-ux,-uy],[-uy,ux],[uy,-ux],[ux,uy]]){
      nx=p12clamp(e.x+c[0]*R,f.r);ny=p12clamp(e.y+c[1]*R,f.r);
      if(dhyp(nx-e.x,ny-e.y)>=R-3)break;
    }
    S.gx=f.x;S.gy=f.y;S.gt=.3;S.punch=.25;
    p12blink(m,f);
    f.x=nx;f.y=ny;f.kx=0;f.ky=0;
    const dx=e.x-f.x,dy=e.y-f.y,d=dhyp(dx,dy)||1;
    f.vx=dx/d*f.speed;f.vy=dy/d*f.speed;f.aim=datan2(dy,dx);
    p12blink(m,f);
    m.events.push({k:'fx',n:'shake',r:2.5});
    m.hurt(e,D.dmg*1.3*f.dmgMul*rage,f);m.knock(e,f,1.3);
  },
  touch:()=>FIGHTERS.blueguy.dmg*.4};

// Fat Man: big (31 where a Medium is 22), slow, with more health. A push dies on him almost at once. Whatever touches
// him is hurt by how fast the two were closing, and thrown off.
BEHAVE.fatman={
  init(f){const S=f.s;f.r=31*Math.min(1,f.r/22);f.max*=1+.1*f.sig;f.hp=f.max;S.cl=0;S.bt=0},
  tick(f,e){
    const S=f.s,dx=e.x-f.x,dy=e.y-f.y,d=dhyp(dx,dy)||1;
    f.kx*=.6;f.ky*=.6;
    if(S.bt>0)S.bt-=DT;
    S.cl=Math.max(0,((f.vx+f.kx-e.vx-e.kx)*dx+(f.vy+f.ky-e.vy-e.ky)*dy)/d);       // how fast they are closing, before they meet
  },
  touch:f=>FIGHTERS.fatman.dmg*(.6+Math.min(400,f.s.cl)/300)*(1+.15*f.sig),
  bump(f,e,m){
    const S=f.s;
    if(S.bt>0||e.gone||f.stunT>0)return;
    S.bt=.25;m.knock(e,f,1.5*(1+.15*f.sig));
  }};

// ---------- art ----------
// Fighters are balls of painted stone drawn by the game; this half adds only what each class carries or leaves in the
// arena. Weapons are the game's model pictures (through ART); the two blades of light, the whip and the claws are drawn
// here, flat and hard-edged. Everything draws with g, the current context, in arena units.
const P12={HILT:'#2c3038',HILT_HI:'#7b8592',ROPE:'#53341d',ROPE_HI:'#946538',GRIP:'#1f1510',GRIP_HI:'#5e4126',CRACKER:'#eadfc6',CLAW:'#191422',CLAW_HI:'#54466f',
  LX:.64,LY:.77};                                         // LX, LY: the way shadows fall (the lamp is top left)
const P12_TAU=6.2832;
// The pictures this pack uses. brawl-art.js loads after this file, so this cannot be done at the top: it is tried now,
// then a few times a second until the page has ART, and again from each class's own drawing.
let p12set=false;
function p12art(){
  if(p12set)return true;
  let A=null;
  try{A=ART}catch(err){return false}                     // not there yet (or, in the tests, declared further down the same script)
  if(!A||!A.ok||!A.HELD||!A.use)return false;
  p12set=true;
  ART.HELD.assassin='dagger';ART.HELD.duelist='sword4';
  ART.use('assassin',['dagger']);ART.use('duelist',['sword4']);ART.use('execut',['axe']);ART.use('jack',['axe']);ART.use('saint',['sword4']);ART.use('blueguy',['glove']);
  for(const n of ['dagger','sword4','axe','glove'])ART.strip(n);
  return true;
}
if(!p12art()&&typeof document!=='undefined'&&typeof setInterval==='function'){let p12n=0;const p12iv=setInterval(()=>{if(p12art()||++p12n>600)clearInterval(p12iv)},10)}
const p12pic=n=>p12art()?ART.strip(n):null;
const p12foe=(f,m)=>{const e=m&&m.f?m.f[1-f.i]:null;return e&&e.hp>0&&!e.gone?e:null};
// a small white four-pointed glint: the only light there is
function p12glint(x,y,r){
  const w=r*.2;
  g.fillStyle='#ffffff';g.beginPath();g.moveTo(x,y-r);g.lineTo(x+w,y-w);g.lineTo(x+r,y);g.lineTo(x+w,y+w);g.lineTo(x,y+r);g.lineTo(x-w,y+w);g.lineTo(x-r,y);g.lineTo(x-w,y-w);g.closePath();g.fill();
}
// A blade of light, for each of the fighter's own arms: a short dark hilt set into the ball, then a straight blade,
// white down the middle with a hard edge of one colour. Flat: no glow. Drawn after the ball, cut off where it enters it.
function p12saber(f,edge){
  const al=g.globalAlpha,r=f.r;
  for(const A of f.arms){
    if(A.extra)continue;
    const an=f.ang*A.rate+A.a,c=Math.cos(an),s=Math.sin(an),at=d=>[f.x+c*d,f.y+s*d],h0=at(r*.86),h1=at(r+6.5),b1=at(r+A.l-2.2),lift=r*.5;
    g.save();
    g.beginPath();g.rect(f.x-400,f.y-400,800,800);g.arc(f.x,f.y,r*1.01,0,P12_TAU,true);g.clip('evenodd');
    g.lineCap='butt';g.strokeStyle='#000000';g.globalAlpha=al*.4;g.lineWidth=4.2;                      // the hilt's shadow, on the floor
    g.beginPath();g.moveTo(h0[0]+P12.LX*lift,h0[1]+P12.LY*lift);g.lineTo(h1[0]+P12.LX*lift,h1[1]+P12.LY*lift);g.stroke();
    g.restore();g.save();
    g.beginPath();g.rect(f.x-400,f.y-400,800,800);g.arc(f.x,f.y,r*.955,0,P12_TAU,true);g.clip('evenodd');
    g.globalAlpha=al;g.lineCap='round';
    g.strokeStyle=edge;g.lineWidth=4.6;g.beginPath();g.moveTo(h1[0],h1[1]);g.lineTo(b1[0],b1[1]);g.stroke();
    g.strokeStyle='#ffffff';g.lineWidth=2;g.beginPath();g.moveTo(h1[0]+c,h1[1]+s);g.lineTo(b1[0]-c*.6,b1[1]-s*.6);g.stroke();
    g.lineCap='butt';
    g.strokeStyle=P12.HILT;g.lineWidth=4.4;g.beginPath();g.moveTo(h0[0],h0[1]);g.lineTo(h1[0],h1[1]);g.stroke();
    g.strokeStyle=P12.HILT_HI;g.lineWidth=5.2;                                                         // two steel bands
    for(const d of [r+1.6,r+5.6]){const p=at(d),q=at(d+1);g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.stroke()}
    g.restore();
  }
  g.globalAlpha=al;
}

// Assassin: the mark is a small red dagger hanging point down over the marked rival, sinking as its time runs out.
LOOKS.assassin={
  under(){p12art()},
  top(f,m){
    const S=f.s,e=p12foe(f,m);
    if(!e||!(S.mark>0))return;
    const T=p12pic('dagger'),k=1-Math.min(1,S.mark/(S.len||3)),len=20,al=g.globalAlpha;
    let y=e.y-e.r-39+7*k,x=Math.min(AW-5,Math.max(5,e.x));
    if(e.y-e.r-39<2){x=e.x+(e.x<AW-e.r-14?1:-1)*(e.r+8);y=Math.max(2,e.y-e.r-12)+7*k}      // no room above the name: it hangs at the rival's shoulder
    if(T)ART.drawAt(g,T,x,y,1.5708,len,al,{tint:'#ff4a4a',flat:true});
    else{g.fillStyle='#d83a3a';g.beginPath();g.moveTo(x-2.2,y+4);g.lineTo(x+2.2,y+4);g.lineTo(x,y+len);g.closePath();g.fill();g.fillRect(x-.9,y,1.8,4)}
    g.globalAlpha=al;
  }};

// Duelist: when the parry is ready, a small white glint sits on the sword's guard.
LOOKS.duelist={
  under(){p12art()},
  over(f){
    if(f.s.t>0)return;
    for(const A of f.arms){
      if(A.extra)continue;
      const an=f.ang*A.rate+A.a,d=f.r+2.6+A.l*.02;
      p12glint(f.x+Math.cos(an)*d,f.y+Math.sin(an)*d,3+.5*Math.sin((typeof NOW==='number'?NOW:0)*7));
    }
  }};

// The axe (Executioner, Lumberjack). Its picture has the haft leaning across its frame, so set into the ball the usual
// way the haft would stand off the arm's line; here it is turned by that lean, so the haft runs straight out along the
// arm (which is what the rules hit with) and the bearded blade hangs to one side of it (the arm's head). Drawn after
// the ball and cut off where it enters it, like every held weapon.
const P12_TILT=.31;
function p12axe(f,A,o){
  const T=p12pic('axe');if(!T)return false;
  const an=f.ang*A.rate+A.a,r=f.r;
  ART.drawAt(g,T,f.x+Math.cos(an)*r*.9,f.y+Math.sin(an)*r*.9,an+P12_TILT,A.l+r*.1,g.globalAlpha,o||{cut:f,lift:r*.5});
  return true;
}
// the same axe drawn in code, for when its picture has not arrived (and for the tests): a haft and a steel blade
function p12axeDrawn(f,A,x1,y1,x2,y2,an){
  if(p12pic('axe'))return;
  const c=Math.cos(an),s=Math.sin(an),l=A.l,at=(u,w)=>[x1+c*l*u-s*l*w,y1+s*l*u+c*l*w];
  g.lineCap='round';g.strokeStyle='#6f4d30';g.lineWidth=2.2;g.beginPath();g.moveTo(x1-c*4,y1-s*4);g.lineTo(x2,y2);g.stroke();
  const P=[at(.8,0),at(.5,.16),at(.62,.42),at(.9,.56),at(1,.3),at(1,0)];
  g.fillStyle='#b9c0c8';g.beginPath();g.moveTo(P[0][0],P[0][1]);for(let k=1;k<P.length;k++)g.lineTo(P[k][0],P[k][1]);g.closePath();g.fill();
}

// Executioner: while the rival is under the line, the axe's cutting edge is stained dark red.
LOOKS.execut={
  under(){p12art()},
  arm:p12axeDrawn,
  over(f,m){
    const e=p12foe(f,m),al=g.globalAlpha,r=f.r,red=!!e&&e.hp<e.max*f.s.line;
    for(const A of f.arms){
      if(A.extra||!p12axe(f,A)||!red)continue;
      const an=f.ang*A.rate+A.a+P12_TILT,len=A.l+r*.1,hx=f.x+Math.cos(an-P12_TILT)*r*.9,hy=f.y+Math.sin(an-P12_TILT)*r*.9;
      g.save();
      g.save();g.translate(hx,hy);g.rotate(an);                // the lower part of the blade in its picture, with an uneven upper edge
      g.beginPath();g.moveTo(len*.5,len*.34);g.lineTo(len*.5,len*.02);
      for(let k=1;k<=8;k++)g.lineTo(len*(.5+.07*k),len*(.1+(k%2?.05:-.015)+.012*k));
      g.lineTo(len*1.08,len*.34);g.closePath();
      g.restore();g.clip();
      p12axe(f,A,{tint:'#9c1717',flat:true,cut:f});
      g.restore();
    }
    g.globalAlpha=al;
  }};

// Lumberjack: the axe in its hand; thrown, turning in the air; lying where it dropped; or stuck in the wall, blade first.
LOOKS.jack={
  arm:p12axeDrawn,
  under(f){
    p12art();
    const q=f.s.axe,T=p12pic('axe');
    if(!q||!q.st||!T)return;
    const al=g.globalAlpha,len=q.l+2.2;
    if(q.st===1)ART.drawAt(g,T,q.x,q.y,q.rot,len,al,{mid:true,lift:1.4});
    else{                                                 // stuck: the toe of its blade is in the wall, its haft standing off at an angle
      const hd=q.w-1.3,c=Math.cos(hd),s=Math.sin(hd),tx=q.x+Math.cos(q.w)*4.5,ty=q.y+Math.sin(q.w)*4.5;
      ART.drawAt(g,T,tx-(c*.86-s*.56)*len,ty-(s*.86+c*.56)*len,hd+P12_TILT,len,al,{lift:2.5});
    }
    g.globalAlpha=al;
  },
  over(f){for(const A of f.arms)if(!A.extra)p12axe(f,A)},
  top(f){
    const q=f.s.axe,T=p12pic('axe');
    if(!q||q.st||!(f.hp>0))return;
    const al=g.globalAlpha;
    if(T)ART.drawAt(g,T,q.x,q.y,q.rot,q.l+2.2,al,{mid:true,lift:9});
    else{g.strokeStyle='#8a6a48';g.lineWidth=2;g.beginPath();g.moveTo(q.x-Math.cos(q.rot)*12,q.y-Math.sin(q.rot)*12);g.lineTo(q.x+Math.cos(q.rot)*12,q.y+Math.sin(q.rot)*12);g.stroke()}
    g.globalAlpha=al;
  }};

// Slayer: a plaited leather whip. A dark grip set into the ball, then a thong that tapers along the same curve the
// rules test (p12whip): dark leather with the lighter strands of the plait crossing it, and a small pale cracker.
LOOKS.slayer={
  back(f){
    const W=p12whip(f),al=g.globalAlpha,N=34,P=[],E=[],a=f.ang,c=Math.cos(a),s=Math.sin(a),r=f.r;
    for(let k=0;k<=N;k++){const t=k/N,u=1-t;P.push([u*u*W[0]+2*u*t*W[2]+t*t*W[4],u*u*W[1]+2*u*t*W[3]+t*t*W[5]])}
    for(let k=0;k<=N;k++){                                  // its two edges: stout at the grip, a thread at the tip
      const p=P[k],q=P[Math.min(N,k+1)],o=P[Math.max(0,k-1)],dx=q[0]-o[0],dy=q[1]-o[1],d=Math.hypot(dx,dy)||1,t=k/N,w=.5+2.9*(1-t)*(1-t*.4);
      E.push([p[0]-dy/d*w,p[1]+dx/d*w,p[0]+dy/d*w,p[1]-dx/d*w]);
    }
    const thong=(ox,oy,col)=>{
      g.fillStyle=col;g.beginPath();g.moveTo(E[1][0]+ox,E[1][1]+oy);
      for(let k=2;k<=N;k++)g.lineTo(E[k][0]+ox,E[k][1]+oy);
      for(let k=N;k>=1;k--)g.lineTo(E[k][2]+ox,E[k][3]+oy);
      g.closePath();g.fill();
    };
    g.globalAlpha=al*.4;thong(P12.LX*4.5,P12.LY*4.5,'#000000');           // its shadow on the floor
    g.globalAlpha=al;thong(0,0,P12.ROPE);
    g.fillStyle=P12.ROPE_HI;                                              // the plait: lighter strands, one side then the other
    for(let k=4;k<N-7;k+=2){                                // each a chevron pointing down the thong, as plaited leather lies
      const A=E[k],B=E[k+1],q=P[k+1],o=P[k+2];
      g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1]);g.lineTo(o[0],o[1]);g.lineTo(B[2],B[3]);g.lineTo(A[2],A[3]);g.lineTo(q[0],q[1]);g.closePath();g.fill();
    }
    const T=P[N],U=P[N-1],tx=T[0]-U[0],ty=T[1]-U[1],td=Math.hypot(tx,ty)||1,ux=tx/td,uy=ty/td;      // the cracker: a pale forked end
    g.lineCap='round';g.strokeStyle=P12.CRACKER;g.lineWidth=.9;g.beginPath();
    g.moveTo(T[0],T[1]);g.lineTo(T[0]+ux*3.2-uy*1,T[1]+uy*3.2+ux*1);g.moveTo(T[0],T[1]);g.lineTo(T[0]+ux*3.4+uy*.8,T[1]+uy*3.4-ux*.8);g.stroke();
    g.lineCap='butt';                                       // the grip: dark wood bound with leather, a dull brass collar where the thong begins
    const seg=(d0,d1,w,col,ox,oy)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(f.x+c*d0+(ox||0),f.y+s*d0+(oy||0));g.lineTo(f.x+c*d1+(ox||0),f.y+s*d1+(oy||0));g.stroke()};
    g.globalAlpha=al*.4;seg(r+1,r+10.5,5.6,'#000000',P12.LX*5,P12.LY*5);g.globalAlpha=al;
    seg(r*.8,r+9.4,5.6,P12.GRIP);
    for(const d of [r+1.6,r+4,r+6.4])seg(d,d+1,5.6,P12.GRIP_HI);
    seg(r+9,r+10.6,6.4,'#7d6338');seg(r+9.5,r+10,6.4,'#b0935a');
  }};

// Swordsaint: its swords, the game's plain sword made small. In the ring they point outward; in flight, along their path.
function p12sword(f,q,lift){
  const T=p12pic('sword4'),c=Math.cos(q.an),s=Math.sin(q.an),al=g.globalAlpha;
  if(T)ART.drawAt(g,T,q.x-c*9.6,q.y-s*9.6,q.an,19.4,al,{lift,ball:f});
  else{g.lineCap='round';g.strokeStyle='#d7dde2';g.lineWidth=1.6;g.beginPath();g.moveTo(q.x-c*10,q.y-s*10);g.lineTo(q.x+c*11,q.y+s*11);g.stroke()}
  g.globalAlpha=al;
}
LOOKS.saint={
  under(){p12art()},
  over(f){for(const q of f.s.sw)if(!q.st)p12sword(f,q,4)},
  top(f){if(f.hp>0)for(const q of f.s.sw)if(q.st)p12sword(f,q,8)}};

// Star Knight and Dark Lord: the blade of light is drawn after the ball (arm draws nothing, so no steel blade is drawn
// in its place).
LOOKS.starknight={
  arm(){},
  over(f){p12saber(f,'#27c3f2')}};

// Dark Lord: the same blade in red. While it holds its rival, the rival is in a shell of dark crystal and four dark
// claws close on it. (The game cases any frozen fighter in pale ice, drawn with the fighter; here the rival's ball is
// drawn again over that ice and the shell covers the rest of it, corner for corner: P12_CASE is the casing's shape as
// brawl-fx.js has it.)
const P12_CASE=[1.1,1.19,1.07,1.17,1.09,1.2,1.08,1.16,1.12];
function p12claw(x,y,a,d,k){
  g.save();g.translate(x,y);g.rotate(a);g.translate(d,0);g.scale(k,k);
  g.fillStyle=P12.CLAW;g.beginPath();g.moveTo(-2.5,.6);g.quadraticCurveTo(3.5,-7.5,16,-7);g.lineTo(17.5,3.6);g.quadraticCurveTo(8,3,-2.5,.6);g.closePath();g.fill();
  g.fillStyle=P12.CLAW_HI;g.beginPath();g.moveTo(-2.5,.6);g.quadraticCurveTo(3.5,-7.5,16,-7);g.lineTo(16.3,-4.2);g.quadraticCurveTo(6,-4,-2.5,.6);g.closePath();g.fill();
  g.restore();
}
LOOKS.darklord={
  arm(){},
  over(f){p12saber(f,'#e2242c')},
  top(f,m){
    const S=f.s,e=p12foe(f,m);
    if(!e||!(S.hold>0))return;
    const al=g.globalAlpha,t=S.len-S.hold,k=Math.min(1,t/.14),ph=t/(S.len/4),sq=Math.max(0,1-Math.abs(ph-Math.round(ph))*5)*(ph>.5&&ph<3.5?1:0);   // sq: it tightens at each squeeze
    if(e.stunT>0){
      let pic=null;
      try{pic=p12art()?ART.pictureOf(e,e.col||FIGHTERS[e.key].color):null}catch(err){}
      if(pic){
        ART.drawBall(g,pic,e.x,e.y,e.r,al,e.flash>0,false);
        g.save();g.beginPath();g.rect(e.x-300,e.y-300,600,600);g.arc(e.x,e.y,e.r*.992,0,P12_TAU,true);g.clip('evenodd');
        const n=P12_CASE.length;
        for(let j=0;j<n;j++){
          const a0=j/n*P12_TAU+e.i,a1=(j+1)/n*P12_TAU+e.i,lit=Math.cos((a0+a1)/2+2.4)>.15,R0=e.r*P12_CASE[j]*1.035,R1=e.r*P12_CASE[(j+1)%n]*1.035;
          g.fillStyle=lit?P12.CLAW_HI:j%2?P12.CLAW:'#231b30';
          g.beginPath();g.moveTo(e.x,e.y);g.lineTo(e.x+Math.cos(a0)*R0,e.y+Math.sin(a0)*R0);g.lineTo(e.x+Math.cos(a1)*R1,e.y+Math.sin(a1)*R1);g.closePath();g.fill();
        }
        g.restore();
      }
    }
    const d=e.r*1.02+(1-k)*(1-k)*20-sq*1.8;
    for(let j=0;j<4;j++)p12claw(e.x,e.y,j*1.5708+.7854,d,e.r/22);
    g.globalAlpha=al;
  }};

// Blue Guy: two gloves at its front, one thrown forward as it lands a blink; for a moment a fading copy of its ball
// stands where it left.
LOOKS.blueguy={
  under(f){
    p12art();
    const S=f.s;
    if(!(S.gt>0)||!p12art()||typeof PX!=='number')return;
    try{
      const pic=ART.ball(f.key,f.col||FIGHTERS.blueguy.color,ART.size(f.r*2*PX));
      if(pic)ART.drawBall(g,pic,S.gx,S.gy,f.r,g.globalAlpha*.6*Math.min(1,S.gt/.3),false,false);
    }catch(err){}
  },
  over(f){
    const T=p12pic('glove');if(!T)return;
    const S=f.s,al=g.globalAlpha,k=Math.max(0,Math.min(1,S.punch/.25)),r=f.r;
    for(const s of [-1,1]){
      const hit=s>0?k:0,a=f.aim+s*.55*(1-.75*hit),d=r+4.5+8*hit;
      ART.drawAt(g,T,f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,a,10.5,al,{flip:s<0,ball:f,lift:r*.4,tint:'#8fb0ff'});
    }
    g.globalAlpha=al;
  }};

// Fat Man: his size says it all; nothing is drawn but the ball.
LOOKS.fatman={};
