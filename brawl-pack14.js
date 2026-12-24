// Duel King, pack 14: three fighters the owner asked for by name ("Add these to the game: Spy, Sniper, Crusader").
// Each adds a row to FIGHTERS, a block to BEHAVE and its art to LOOKS. The first half is pure simulation (it loads in
// Node with only the game's simulation files before it); the second half is drawing and only runs in the page. Every
// top-level name here starts with p14 / P14.

// ---------- simulation ----------
// As in brawl-sim.js, dmg is each class's single damage dial and f.sig (0-3) is the level of its own upgrade.
// What each was made from (the owner's marks: something visible put into the arena, or a shot with a visible wind-up
// and one heavy result, or one simple weapon; nothing hidden; no body that steers itself at or away from its rival):
//   Spy       a silenced pistol that plinks in pairs, and ONE briefcase at a time left on the floor with a light that
//             blinks faster and faster: it goes off, big, when the rival comes near it or when its time is up.
//   Sniper    two states that anyone can see. Rival far off: the long rifle is out and swings onto it, he slows to a
//             creep while the crosshair is on, the scope glints, and one shot crosses the arena at once. Rival close:
//             the rifle is drawn in and there is only a knife. He never steers away: what makes the distance is the
//             shot (it throws the rival back and its recoil throws him the other way) and the shove of the knife.
//   Crusader  a sword on one side and a kite shield on the other, turning together. Whatever strikes the shield is
//             stopped. Every blow he lands or stops lights one of the three bosses on the shield; at three the shield
//             comes down in front, and the moment his rival is in his path he charges along it and cannot be turned.
FIGHTERS.spy     ={name:'Spy',     color:'#1e2a52',hp:100,speed:175,spin:0,    dmg:27.6,long:0.009,long3:0.024,cd:3.4,arms:[],desc:'Plinks with a silenced pistol and leaves a ticking briefcase on the floor. It blows when the rival comes near, or when its time is up.',sig:['Second case','Bigger blasts, sooner; from the second level two briefcases at a time'],sfx:{hit:'',shot:''}};
FIGHTERS.sniper  ={name:'Sniper',  color:'#c4b998',hp:78,speed:160,spin:.0001,dmg:44.37,long:0.043,long3:0.046,cd:.4, arms:[{a:0,l:46}],desc:'With its rival far off it levels a long rifle, the scope glints, and one shot crosses the arena and hits very hard. Up close it has only a knife.',sig:['Marksman','Takes aim and works the bolt faster'],sfx:{hit:'',shot:''}};
FIGHTERS.crusader={name:'Crusader',color:'#fbf7ef',hp:72,speed:180,spin:5.2,  dmg:13.2,long:0.01,long3:-0.02,cd:.35,arms:[{a:0,l:36}],desc:'A sword, and a shield that stops whatever strikes it. Every blow he lands or blocks lights a boss on the shield; at three he levels it and charges.',sig:['Vow','A harder charge behind a wider shield'],sfx:{hit:''}};
ROSTER.push('spy','sniper','crusader');

const p14clamp=(v,r)=>Math.min(AW-r,Math.max(r,v));
// an angle brought into -PI..PI (the turn from one heading to another)
function p14wrap(d){d=d%6.283185307179586;return d>D_PI?d-6.283185307179586:d<-D_PI?d+6.283185307179586:d}
const p14turn=(d,lim)=>d>lim?lim:d<-lim?-lim:d;            // a turn, no faster than lim
const p14ease=u=>u<=0?0:u>=1?1:u*u*(3-2*u);                // 0 to 1, starting and stopping gently
// a sound: n is its name in brawl-sfx.js, v its loudness (0 to 1.5), r its pitch (0.5 to 2)
function p14snd(m,x,y,i,n,v,r){const o={k:'snd',n,x,y,i};if(v!==undefined)o.v=v;if(r!==undefined)o.r=r;m.events.push(o)}

// Spy. The pistol: two quick rounds, then a pause; each is light. It is turned onto the rival no faster than a hand
// turns (the body is never turned). The briefcase: set down where he is, it slides a hand's width and stops. It is
// armed after P14_ARM seconds (its light comes on). From then on the rival coming within P14_NEAR of it (rim to case)
// trips it: one long note, and a fifth of a second later it goes off. If nobody comes it goes off by itself at
// P14_FUSE. The blast reaches R from the case; a rival in it is hurt and thrown clear, and the rival's small allies in
// it are hurt too. His own briefcase does nothing to him. One at a time (two from the second level of his upgrade).
const P14_ARM=.7,P14_FUSE=3.4,P14_NEAR=18,P14_PISTOL=.11,P14_PGUN=19;   // P14_PGUN: how far past the rim the pistol's muzzle is
BEHAVE.spy={
  init(f){const S=f.s;S.c=[];S.t=1.1;S.p=.7;S.left=0;S.gap=0;S.an=f.i?D_PI:0;S.kick=0;S.busy=0;S.set=0;S.caught=0;S.blown=0},
  tick(f,e,m,rage){
    const D=FIGHTERS.spy,S=f.s,C=S.c,R=40+5*f.sig;
    // the pistol
    S.an+=p14turn(p14wrap(f.aim-S.an),7*DT);
    if(S.kick>0)S.kick-=DT;
    if(S.left>0){
      S.gap-=DT;
      if(S.gap<=0){
        S.left--;S.gap=.14;S.kick=.1;
        const an=S.an+(m.rnd()-.5)*.12,c=dcos(an),s=dsin(an),q={x:f.x+c*(f.r+P14_PGUN),y:f.y+s*(f.r+P14_PGUN),vx:c*380,vy:s*380,own:f.i,d:D.dmg*P14_PISTOL};
        m.bullets.push(q);
        for(const h of f.uh)if(h[0].shot)h[0].shot(f,q,m,h[1]);
        p14snd(m,q.x,q.y,f.i,'gun',.38,1.7);                 // (not {k:'shot'}: that is a pistol at full voice, and this one is silenced)
        m.events.push({k:'fx',n:'flash',x:q.x,y:q.y,r:5,i:f.i});
      }
    }else{
      S.p-=DT;
      if(S.p<=0&&!e.gone&&Math.abs(p14wrap(f.aim-S.an))<.3){S.p=1.5/f.spdMul;S.left=2;S.gap=0}
    }
    // the briefcase
    S.t-=DT;
    if(S.t<=0&&C.length<(f.sig>=2?2:1)){
      S.t=D.cd*(1-.1*f.sig)/f.spdMul;S.set++;
      C.push({x:f.x,y:f.y,vx:f.vx*.3,vy:f.vy*.3,t:0,go:-1,n:0,an:datan2(f.vy,f.vx)});
      p14snd(m,f.x,f.y,f.i,'latch',.7,.8);
    }
    for(let i=C.length-1;i>=0;i--){
      const q=C[i];
      q.t+=DT;q.x=p14clamp(q.x+q.vx*DT,8);q.y=p14clamp(q.y+q.vy*DT,8);q.vx*=.86;q.vy*=.86;
      const far=e.gone?1e9:dhyp(q.x-e.x,q.y-e.y);
      if(q.go>=0){q.go-=DT;if(q.go>0)continue}             // tripped: it is about to go
      else{
        if(q.t>=P14_ARM&&far<e.r+P14_NEAR){q.go=.2;p14snd(m,q.x,q.y,f.i,'click',.9,1.5);continue}
        if(q.t>=q.n+1&&q.t<P14_FUSE-.3){q.n++;p14snd(m,q.x,q.y,f.i,'tick',.55,1+.18*q.n)}      // one beep a second, each a little higher
        if(q.t<P14_FUSE)continue;
      }
      C.splice(i,1);S.blown++;
      m.events.push({k:'fx',n:'explode',x:q.x,y:q.y,r:R*.95,i:f.i});
      m.events.push({k:'fx',n:'scorch',x:q.x,y:q.y,r:R*.45,life:2.5,i:f.i});
      p14snd(m,q.x,q.y,f.i,'boom',1);
      for(const u of m.minions)if(u.own!==f.i&&dhyp(q.x-u.x,q.y-u.y)<R+u.r)u.hp-=D.dmg;
      if(far<R+e.r){S.caught++;S.busy=1;m.hurt(e,D.dmg*(1+.15*f.sig)*f.dmgMul*rage,f);S.busy=0;m.knock(e,q,1.4)}
    }
  },
  dealt(f,v,dmg,m){if(!f.s.busy)p14snd(m,v.x,v.y,f.i,'tick',.5)}};      // a round lands (the blast has its own sound)

// Sniper. Two things he can have in his hand, and S.k says which: the knife (0) or the rifle (1); it moves between
// them in about a quarter of a second as the rival comes within P14_CLOSE of his rim or goes back out (with a margin,
// so he does not dither). The knife is his one arm while it is out (the rules' ordinary short blade, turning in his
// hand); a stab shoves him off his rival. The rifle is not an arm: it strikes nothing and stops nothing. It is drawn
// back so that it never reaches a rival that is closing (S.room), and its muzzle is wherever its end then is.
// The rifle is swung onto the rival no faster than P14_SWING (it is long and heavy). While the crosshair is on the
// rival he steadies (S.st) and slows to a creep; steady for P14_AIM, the scope glints (S.go), and three tenths of a
// second later the round goes where the barrel is THEN pointing. It is stopped by the first thing it meets: the rival,
// or the rival's weapon (a clang, no harm). It goes through the rival's small allies, hurting each. Then he works the
// bolt (S.bolt) and may take aim again. A blow on him costs him part of his steadiness, not all of it.
const P14_KNIFE=.32,P14_STAB=.2,P14_SWING=2.6,P14_AIM=.85,P14_BOLT=1.9,P14_CREEP=.3,P14_KSPIN=5.2,P14_CLOSE=34;
// what is in his hand, by S.k: the knife is in f.arms while any of it is out, and the rifle's reach (S.vis) is kept
function p14sniperHand(f){
  const S=f.s,A=S.A,k=p14ease(S.k),at=f.arms.indexOf(A);
  if(k<.5){
    A.l=Math.max(2,S.L*P14_KNIFE*(1-2*k));
    if(at<0)f.arms.unshift(A);
    S.vis=0;
  }else{
    if(at>=0)f.arms.splice(at,1);
    S.vis=Math.max(0,Math.min(S.L*(2*k-1),S.room));
  }
}
function p14fire(f,e,m,rage){
  const D=FIGHTERS.sniper,S=f.s,an=S.an,c=dcos(an),s=dsin(an),x0=f.x+c*(f.r+S.vis),y0=f.y+s*(f.r+S.vis);
  const es=e.gone?[]:segs(e),seen=[];
  let x=x0,y=y0,hit=0;
  walk:for(let t=0;t<420;t+=3){
    x=x0+c*t;y=y0+s*t;
    if(x<0||x>AW||y<0||y>AW){x=Math.min(AW,Math.max(0,x));y=Math.min(AW,Math.max(0,y));break}
    for(const g of es)if(distPS(x,y,g[0],g[1],g[2],g[3])<4||(g[4]&&distPS(x,y,g[7],g[8],g[9],g[10])<g[4]+3)){hit=2;break walk}
    if(!e.gone&&dhyp(x-e.x,y-e.y)<e.r+3){hit=1;break}
    for(const u of m.minions)if(u.own!==f.i&&seen.indexOf(u)<0&&dhyp(x-u.x,y-u.y)<u.r+3){seen.push(u);u.hp-=D.dmg}
  }
  S.shot={x1:x0,y1:y0,x2:x,y2:y,t:m.t,hit};S.n++;
  S.bolt=P14_BOLT/(1+.25*f.sig)/f.spdMul;S.st=0;S.go=0;S.rk=.25;
  p14snd(m,x0,y0,f.i,'rifle',1.1,.85);
  m.events.push({k:'fx',n:'flash',x:x0+c*4,y:y0+s*4,r:18,i:f.i});
  m.events.push({k:'fx',n:'shake',r:3,i:f.i});
  if(hit===1){
    S.hits++;
    m.events.push({k:'fx',n:'sparks',x,y,num:9,col:'#ffe2a0',dir:an,spread:1.1,lo:90,hi:260,i:f.i});
    p14snd(m,x,y,f.i,'heavy',.9);
    S.busy=1;m.hurt(e,D.dmg*f.dmgMul*rage,f);S.busy=0;
    m.knock(e,{x:x0,y:y0},.9);
  }else if(hit===2){
    m.events.push({k:'parry',x,y});
    m.events.push({k:'fx',n:'sparks',x,y,num:7,col:'#ffe2a0',dir:an+D_PI,spread:2,lo:80,hi:220,i:f.i});
  }else{
    m.events.push({k:'fx',n:'shards',x,y,num:7,col:'#a9a69e',dir:an+D_PI,spread:2,lo:60,hi:190,i:f.i});
    p14snd(m,x,y,f.i,'stone',.5);
  }
  m.shove(f,-c,-s,KICK*.55);                              // the recoil: it sends him away from what he shot at
}
BEHAVE.sniper={
  init(f){
    const S=f.s;let A=null;
    for(const a of f.arms)if(!a.extra){A=a;break}
    if(!A){A={a:0,l:40,head:0,hs:null,dmg:FIGHTERS.sniper.dmg,extra:0,rate:1};f.arms.unshift(A)}
    S.A=A;S.L=A.l;A.dmg*=P14_STAB;                          // the row's arm is the rifle's length; the knife is P14_KNIFE of it
    S.mode=0;S.k=0;S.st=0;S.go=0;S.bolt=.5;S.slow=0;S.busy=0;S.shot=null;S.rk=0;S.n=0;S.hits=0;S.room=S.L;S.vis=0;S.an=f.ang*A.rate+A.a;
    p14sniperHand(f);
  },
  tick(f,e,m,rage){
    const D=FIGHTERS.sniper,S=f.s,A=S.A;
    const d=e.gone?1e9:gap(e,f),near=f.r+e.r+P14_CLOSE,was=S.k<.5;
    if(!e.gone)S.mode=d>(S.mode?near:near+16)?1:0;
    S.k=Math.min(1,Math.max(0,S.k+(S.mode?DT:-DT)/.28));
    if(was&&S.k>=.5)S.an=f.ang*A.rate+A.a;                 // the rifle comes out where the knife was pointing,
    else if(!was&&S.k<.5)f.ang=(S.an-A.a)/A.rate;          // and the knife where the rifle was
    if(S.rk>0)S.rk-=DT;
    const room=Math.max(0,d-f.r-e.r-4);
    S.room=room<S.room?room:Math.min(S.L,room,S.room+90*DT);       // drawn back at once, let out again smoothly
    let on=0;
    if(S.k<.5){                                             // the knife
      f.ang+=P14_KSPIN*f.dir*f.spdMul*(f.slowT>0?.6:1)*DT/A.rate;
      S.st=0;S.go=0;
    }else{
      const turn=e.gone?0:p14wrap(f.aim-S.an);
      S.an+=p14turn(turn,(S.go>0?.45:1)*P14_SWING*f.spdMul*DT);
      if(S.bolt>0){const b=S.bolt;S.bolt-=DT;if(b>.4&&S.bolt<=.4)p14snd(m,f.x,f.y,f.i,'latch',.7,1.1)}
      else if(S.k>=1&&!e.gone){
        if(S.go>0){on=1;S.go-=DT;if(S.go<=0){p14sniperHand(f);p14fire(f,e,m,rage)}}
        else{
          if(Math.abs(turn)<Math.max(.05,e.r*.55/d)){on=1;S.st+=DT}else S.st=Math.max(0,S.st-2*DT);
          if(S.st>=P14_AIM/(1+.25*f.sig)/f.spdMul){
            S.go=.3;
            p14snd(m,f.x,f.y,f.i,'tick',.8,1.7);
          }
        }
      }else{S.st=0;S.go=0}
    }
    S.slow+=(on-S.slow)*Math.min(1,(on?5:8)*DT);
    p14sniperHand(f);
  },
  hurt(f){const S=f.s;if(S.st>0)S.st=Math.max(0,S.st-.35)},                     // a blow shakes his aim: the glint on the scope shrinks
  dealt(f,v,dmg,m){
    const D=FIGHTERS.sniper,S=f.s;
    if(S.busy||S.k>=.5||!(f.cd>D.cd/f.spdMul-DT*.5))return;   // only the knife: strike() has this moment set its cooldown
    p14snd(m,v.x,v.y,f.i,'dagger',.9);
    const d=gap(v,f)||1;
    m.shove(f,(f.x-v.x)/d,(f.y-v.y)/d,KICK*.5);             // he shoves himself off
  },
  fast:f=>1-(1-P14_CREEP)*f.s.slow};

// Crusader. The sword is his arm and turns as any sword does. The shield (S.sh, the way it faces) is carried opposite
// the sword, so the two come round in turn: a blow that comes from within P14_ARC of the shield's face is stopped
// dead. Every blow of the sword that lands, every blow the shield stops and every blow his sword turns (a clash with
// his rival's weapon) lights one of the shield's three bosses (S.n; no more than one every three tenths of a second,
// so a burst of shots is one). With all three lit the shield comes round to the front, the way he is ALREADY going
// (mode 1), and stays there, while the sword goes on turning; the moment his rival is going to be in his path
// (p14lane) he charges (mode 2): straight on, more than twice as fast, the sword trailing, and nothing turns him or
// slows him. The charge comes off one wall and goes on; it ends when he meets his rival, at a second wall, or after
// 1.2 seconds. If he meets the rival shield first, that is the bash: a heavy blow that throws the rival, and one boss
// is lit again at once. If no chance has come in P14_WAIT seconds he goes anyway. The shield is solid to a body as
// well: the rival's ball is held off at its face (p14face).
const P14_ARC=.85,P14_BASH=3,P14_RUN=2.4,P14_WAIT=3.5,P14_FACE=13,P14_FACEARC=.5;      // P14_FACE: how far past his rim the shield's face stands, and P14_FACEARC how much of him it covers against a body
function p14lane(f,e){
  const sp=dhyp(f.vx,f.vy)||1,hx=f.vx/sp,hy=f.vy/sp,still=e.stunT>0,es=still?0:e.slowT>0?.6:1,fs=f.slowT>0?.6:1,rr=(f.r+e.r+P14_FACE)*(f.r+e.r+P14_FACE);
  let pace=f.s.sp,x=f.x,y=f.y,ex=e.x,ey=e.y,evx=e.vx*es,evy=e.vy*es,kx=still?0:e.kx,ky=still?0:e.ky;
  let ux=hx,uy=hy,walls=0;
  for(let t=0;t<1.1;t+=DT){
    pace+=(P14_RUN-pace)*7*DT;
    const v=f.speed*pace*fs*DT;
    x+=ux*v;y+=uy*v;
    if(x<f.r){x=2*f.r-x;ux=-ux;walls++}else if(x>AW-f.r){x=2*(AW-f.r)-x;ux=-ux;walls++}
    if(y<f.r){y=2*f.r-y;uy=-uy;walls++}else if(y>AW-f.r){y=2*(AW-f.r)-y;uy=-uy;walls++}
    if(walls>1)return false;
    ex+=(evx+kx)*DT;ey+=(evy+ky)*DT;kx*=.93;ky*=.93;
    if(ex<e.r){ex=2*e.r-ex;evx=-evx;kx=-kx}else if(ex>AW-e.r){ex=2*(AW-e.r)-ex;evx=-evx;kx=-kx}
    if(ey<e.r){ey=2*e.r-ey;evy=-evy;ky=-ky}else if(ey>AW-e.r){ey=2*(AW-e.r)-ey;evy=-evy;ky=-ky}
    const rx=ex-x,ry=ey-y;
    if(rx*rx+ry*ry<rr)return rx*ux+ry*uy>.8*(f.r+e.r+P14_FACE);    // met, and on the shield
  }
  return false;
}
function p14mark(f,m){
  const S=f.s;
  if(S.mode!==0||S.n>=3||m.t-S.last<.3)return;
  S.n++;S.last=m.t;
  if(S.n>=3)p14snd(m,f.x,f.y,f.i,'bell',.8,1.2);
}
function p14halt(f){const S=f.s;S.mode=0;S.n=0;f.spin=S.spin}
// The shield is solid to a body: the rival cannot come through its face. Its ball is held P14_FACE off his rim on
// that side: the two are eased apart (no more than 2 a step each, so a shield that comes round onto a rival standing
// beside him wedges it out instead of throwing it), and if they were closing they part as two bodies do (the rules'
// own sums for a collision). True if they met there, closing.
function p14face(f,e,m,arc){
  const S=f.s;
  if(e.gone)return false;
  const dx=e.x-f.x,dy=e.y-f.y,d=dhyp(dx,dy)||.01,ov=f.r+e.r+P14_FACE-d;
  if(ov<=0||Math.abs(p14wrap(datan2(dy,dx)-S.sh))>=arc)return false;
  const nx=dx/d,ny=dy/d,still=e.stunT>0,by=Math.min(2,ov/2);
  f.x=p14clamp(f.x-nx*by,f.r);f.y=p14clamp(f.y-ny*by,f.r);
  if(!still){e.x=p14clamp(e.x+nx*by,e.r);e.y=p14clamp(e.y+ny*by,e.r)}
  const ia=22/f.r,ib=still?0:22/e.r,va=(f.vx+f.kx)*nx+(f.vy+f.ky)*ny,vb=still?0:(e.vx+e.kx)*nx+(e.vy+e.ky)*ny;
  if(!(va-vb>0))return false;
  const j=2.2*(va-vb)/(ia+ib);
  m.push(f,-j*ia*nx,-j*ia*ny);
  if(!still)m.push(e,j*ib*nx,j*ib*ny);
  m.events.push({k:'bump',x:f.x+nx*(f.r+P14_FACE),y:f.y+ny*(f.r+P14_FACE)});
  return true;
}
// the charge goes home: (nx, ny) is the way from him to his rival
function p14bash(f,e,m,nx,ny){
  const D=FIGHTERS.crusader,S=f.s,sx=f.x+nx*(f.r+P14_FACE),sy=f.y+ny*(f.r+P14_FACE);
  p14halt(f);
  S.bashes++;
  p14snd(m,sx,sy,f.i,'slam',1.1);
  m.events.push({k:'fx',n:'sparks',x:sx,y:sy,num:10,col:'#ffe2a0',dir:datan2(ny,nx),spread:1.6,lo:90,hi:260,i:f.i});
  m.events.push({k:'fx',n:'shake',r:4,i:f.i});
  S.busy=1;m.hurt(e,D.dmg*P14_BASH*(1+.3*f.sig)*f.dmgMul,f);S.busy=0;
  S.n=1;S.last=m.t;                                       // the bash is a blow landed: one boss is lit again at once
  m.knock(e,f,2);
}
BEHAVE.crusader={
  init(f){const S=f.s;S.n=0;S.arc=P14_ARC+.08*f.sig;S.mode=0;S.t=0;S.sp=1;S.spin=f.spin;S.sh=f.ang+D_PI;S.hx=1;S.hy=0;S.last=-9;S.cl=0;S.busy=0;S.b=0;S.runs=0;S.parries=0;S.bashes=0;S.blocks=0;S.forced=0},
  tick(f,e,m,rage){
    const S=f.s,A=f.arms[0],sw=A?f.ang*A.rate+A.a:0,h=datan2(f.vy,f.vx);
    let want=1;
    if(S.cl>0)S.cl-=DT;
    if(f.pcd>.25-DT*.5){S.parries++;p14mark(f,m)}           // his sword has just met his rival's weapon (the rules set pcd at that moment): a blow turned
    if(S.mode===0){
      S.sh+=p14wrap(sw+D_PI-S.sh)*Math.min(1,14*DT);
      p14face(f,e,m,P14_FACEARC);
      if(S.n>=3&&m.t-S.last>.25){S.mode=1;S.t=P14_WAIT}
    }else if(S.mode===1){
      S.t-=DT;
      const off=p14wrap(h-S.sh);
      S.sh+=p14turn(off*12*DT,8*DT);
      p14face(f,e,m,P14_FACEARC);
      if(Math.abs(off)<.2&&((!e.gone&&p14lane(f,e))||S.t<=0)){
        if(S.t<=0)S.forced++;
        S.mode=2;S.t=1.2;S.b=0;S.hx=dcos(h);S.hy=dsin(h);S.runs++;S.spin=f.spin;f.spin=0;      // (the spin as it is now: an upgrade may have quickened it since init)
        p14snd(m,f.x,f.y,f.i,'whoosh',.8,.75);
      }
    }else{
      want=P14_RUN;S.t-=DT;
      f.vx=S.hx*f.speed;f.vy=S.hy*f.speed;f.kx=0;f.ky=0;    // he holds his line
      S.sh+=p14wrap(h-S.sh)*Math.min(1,14*DT);
      if(A&&!A.extra)f.ang+=p14turn(p14wrap(h+D_PI-.55*f.dir-sw)*10*DT,9*DT)/A.rate;      // the sword trails
      if(S.t<=0)p14halt(f);
      else if(p14face(f,e,m,P14_FACEARC+.2)){const d=gap(e,f)||1;p14bash(f,e,m,(e.x-f.x)/d,(e.y-f.y)/d)}       // he meets his rival shield first
    }
    S.sp+=(want-S.sp)*Math.min(1,7*DT);
  },
  guard(f,src,dmg,m){
    const S=f.s,off=Math.abs(p14wrap(datan2(src.y-f.y,src.x-f.x)-S.sh));
    if(off>=(S.mode===2?S.arc+.3:S.arc))return 1;
    if(S.cl<=0){
      const sx=f.x+dcos(S.sh)*(f.r+4),sy=f.y+dsin(S.sh)*(f.r+4);
      m.events.push({k:'parry',x:sx,y:sy});
      m.events.push({k:'fx',n:'sparks',x:sx,y:sy,num:6,col:'#ffe2a0',dir:S.sh,spread:1.8,i:f.i});
    }
    S.cl=.18;S.blocks++;
    p14mark(f,m);
    return 0;
  },
  dealt(f,v,dmg,m){
    const D=FIGHTERS.crusader,S=f.s;
    if(S.busy)return;                                       // (the bash has its own sound and lights its own boss)
    p14snd(m,v.x,v.y,f.i,'slash',.5+Math.min(.5,dmg/45));
    if(f.cd>D.cd/f.spdMul-DT*.5)p14mark(f,m);               // only the sword lights a boss: strike() has this moment set its cooldown
  },
  bump(f,e,m){
    const S=f.s;
    if(S.mode!==2)return;
    const d=gap(e,f)||1,nx=(e.x-f.x)/d,ny=(e.y-f.y)/d;
    if(nx*S.hx+ny*S.hy<.77)p14halt(f);                      // the rival ran into his side or his back: the charge is over, and no bash
    else p14bash(f,e,m,nx,ny);                              // (met body to body just past the shield's edge)
  },
  bounce(f,m,x,y,nx,ny){                                  // the charge comes off one wall and goes on; the second ends it
    const S=f.s;if(S.mode!==2)return;
    if(S.b++){p14halt(f);return}
    if(nx)S.hx=Math.abs(S.hx)*nx;if(ny)S.hy=Math.abs(S.hy)*ny;
  },
  fast:f=>f.s.sp};

// ---------- art ----------
// The fighter itself (a ball of painted stone and its emblem) is drawn by the game. What is here is what each of the
// three carries and leaves in the arena, as model pictures through ART. The only things drawn in code are lights (the
// briefcase's lamp, the scope's glint, the lit bosses of the shield) and the round in flight. Nothing glows, nothing is
// dotted, nothing trails behind a shot, no ring marks a range. Everything draws with g, the current context.
// This file is loaded before brawl-art.js, so ART does not exist yet when it runs: everything that needs the pictures
// asks p14setup() first, which also tells ART (once) which pictures these classes hold and use.
// P14_PIC names the picture each part uses, so that one can be changed in one place.
const P14_PIC={pistol:'spypistol',silencer:'spysilencer',case:'spycase',rifle:'sniperrifle',knife:'knife',sword:'sword1',shield:'crusadershield'};
let p14ready=false;
function p14setup(){
  p14emblems();
  if(p14ready)return true;
  if(typeof ART==='undefined'||!ART||!ART.ok)return false;
  p14ready=true;
  // the five pictures baked for these classes (tools/bake; art/weapons/<name>-v3.webp), as the tool printed them:
  // [frame width, frame height, pixels to one model unit, origin across the frame, frames]
  if(ART.register){
    ART.register('spypistol',[110,96,96,9.6,8]);ART.register('spysilencer',[110,40,96,9.6,8]);ART.register('spycase',[110,88,96,57.6,1]);
    ART.register('sniperrifle',[194,106]);ART.register('crusadershield',[126,148,110,66,1]);
  }
  if(ART.HELD)ART.HELD.crusader=P14_PIC.sword;
  if(ART.use){ART.use('spy',[P14_PIC.pistol,P14_PIC.silencer,P14_PIC.case]);ART.use('sniper',[P14_PIC.rifle,P14_PIC.knife]);ART.use('crusader',[P14_PIC.sword,P14_PIC.shield])}
  return true;
}
if(typeof window!=='undefined'&&window&&typeof window.addEventListener==='function')window.addEventListener('load',p14setup);
const P14_TAU=6.2832;
const p14now=()=>typeof NOW==='number'?NOW:0;
const p14pic=name=>p14setup()?ART.strip(name):null;
// a picture placed anywhere: (x,y) is where the model's origin goes, len the arena length of one model unit
function p14loose(name,x,y,an,len,o){const T=p14pic(name);if(!T)return false;const a=g.globalAlpha;ART.drawAt(g,T,x,y,an,len,a,o);resetInk(a);return true}
// a small white four-pointed glint: the only light there is
function p14glint(x,y,r,col){g.fillStyle=col||'#ffffff';g.beginPath();for(let k=0;k<8;k++){const a=k*.7854,d=k%2?r*.26:r;g.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d)}g.closePath();g.fill()}
// a flat round lamp or boss: a dark seat, its colour, a small pale centre
function p14stud(x,y,r,col,hi){
  g.fillStyle='#0b0d10';g.beginPath();g.arc(x,y,r+.5,0,P14_TAU);g.fill();
  g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,P14_TAU);g.fill();
  if(hi){g.fillStyle=hi;g.beginPath();g.arc(x-r*.2,y-r*.25,r*.42,0,P14_TAU);g.fill()}
}
// What a class draws over both fighters (top) must not cover a name: this cuts the names out of what follows. Call
// inside save/restore.
function p14names(m){
  g.beginPath();g.rect(-40,-80,AW+80,AW+160);
  for(const q of m.f){
    if(q.hp<=0||q.gone||!q.label)continue;
    const fs=Math.max(6.2,Math.min(8.6,q.r*.3)),hw=String(q.label).length*fs*.37+3,nx=Math.min(AW-hw,Math.max(hw,q.x)),ny=Math.max(fs*.75,q.y-q.r-fs*.95);
    g.moveTo(nx-hw,ny-fs*.7);g.lineTo(nx-hw,ny+fs*.7);g.lineTo(nx+hw,ny+fs*.7);g.lineTo(nx+hw,ny-fs*.7);g.closePath();
  }
  g.clip('evenodd');
}
// The blast is drawn at its own size (an fx event) and has its own sound. Standing down (Build 117): the page calls
// rest(f,m,won,t,first) every step after a fight is decided; the rules have stopped by then, so each rest below puts
// away whatever its class was in the middle of. Nothing here can change a result.

// Spy: the pistol, turned onto its rival, with a silencer on its muzzle; and the briefcase on the floor. The case's
// lamp is dark until it is armed, then blinks red, faster and faster as its time runs down, and burns steadily once
// it has been tripped.
function p14lamp(q){
  if(q.go>=0)return 2;                                     // tripped
  if(q.t<P14_ARM)return 0;
  const u=(q.t-P14_ARM)/(P14_FUSE-P14_ARM),ph=1.6*(q.t-P14_ARM)+3.4*u*u*(P14_FUSE-P14_ARM);      // from under two blinks a second to eight
  return ph-Math.floor(ph)<.5?1:0;
}
// The pistol's picture is P14_PL arena units to a model unit: its grip is its origin, its bore lies .22 of a unit to
// one side of that and its muzzle 1.02 units on; the silencer (P14_SL to a unit, 1.04 units long) goes on the muzzle.
const P14_PL=12.5,P14_SL=8.4;
LOOKS.spy={
  under(f,m){
    const al=g.globalAlpha;
    for(const q of f.s.c){
      const fade=q.out?Math.max(0,1-q.out/.5):1;if(fade<=0)continue;
      g.globalAlpha=al*fade;
      if(!p14loose(P14_PIC.case,q.x,q.y,q.an,19,{lift:1.6})){g.save();g.translate(q.x,q.y);g.rotate(q.an);g.fillStyle='#4a3524';g.strokeStyle='#090b0d';g.lineWidth=.6;g.beginPath();g.rect(-8,-5.5,16,11);g.fill();g.stroke();g.restore()}
      const on=q.out?0:p14lamp(q);
      p14stud(q.x,q.y,on===2?2.7:2.1,on?'#ff3b30':'#4a1512',on?'#ffd9d4':null);
      if(on===2)p14glint(q.x,q.y,6);
    }
    g.globalAlpha=al;
  },
  over(f,m){
    const S=f.s,a=S.an,c=Math.cos(a),s=Math.sin(a),r=f.r,k=S.kick>0?1.6*S.kick/.1:0;       // it jumps back as it fires
    const d0=r*.86-k,off=.22*P14_PL,dm=d0+1.0*P14_PL;
    if(!p14loose(P14_PIC.pistol,f.x+c*d0-s*off,f.y+s*d0+c*off,a,P14_PL,{ball:f,lift:r*.4})){if(typeof barrel==='function')barrel(f,a,2.2,P14_PGUN,false);return}
    p14loose(P14_PIC.silencer,f.x+c*dm,f.y+s*dm,a,P14_SL,{lift:r*.4});
  },
  // the loser's briefcases go at once; the winner's stop counting and fade from the floor in half a second, hurting
  // nobody; a pair of rounds in hand is not fired
  rest(f,m,won){
    const S=f.s,C=S.c;
    S.left=0;if(S.kick>0)S.kick-=DT;
    if(!won||!(f.hp>0)){C.length=0;return}
    S.an+=p14turn(p14wrap(f.aim-S.an),7*DT);
    for(let i=C.length-1;i>=0;i--){const q=C[i];q.out=(q.out||0)+DT;if(q.out>.5)C.splice(i,1)}
  }};

// Sniper: the knife is his arm while it is out; the rifle is drawn here, sliding out of the ball as the knife slides
// in, pointing where S.an says and reaching S.vis past the rim (it is drawn back from a rival that is closing). On its
// scope a glint grows while he steadies and flares when he is about to fire; the round is seen for a moment on its way
// (a slug, with nothing behind it).
const P14_SCOPE=.55,P14_SCOPE_UP=.208;                     // where the scope's front glass is in the rifle's picture: along it and to its side, in model units
LOOKS.sniper={
  arm(){},                                                 // drawn in over(), after the ball, like every held weapon
  over(f,m){
    const S=f.s,A=S.A,r=f.r;
    if(!A)return;
    if(S.k<.5){
      if(f.arms.indexOf(A)<0)return;
      const an=f.ang*A.rate+A.a,c=Math.cos(an),s=Math.sin(an),len=S.L*P14_KNIFE;      // the knife at its full size, slid out as far as the arm reaches
      if(!p14loose(P14_PIC.knife,f.x+c*(r*.9-(len-A.l)),f.y+s*(r*.9-(len-A.l)),an,len+r*.1,{cut:f,lift:r*.5})&&typeof steelBlade==='function'&&typeof turned==='function'){turned(f,an);steelBlade(r,A.l,1.9);g.restore()}
      return;
    }
    const an=S.an,c=Math.cos(an),s=Math.sin(an),back=(S.L-S.vis)+(S.rk>0?3.2*(S.rk/.25):0);      // slid in by what is not out, and kicked back by the shot
    if(!p14loose(P14_PIC.rifle,f.x+c*(r*.9-back),f.y+s*(r*.9-back),an,S.L+r*.1,{cut:f,lift:r*.5})){if(typeof barrel==='function')barrel(f,an,2.2,S.vis,false);return}
    if(S.k<1||S.bolt>0)return;
    const need=P14_AIM/(1+.25*f.sig)/f.spdMul,U=S.L+r*.1,sd=r*.9-back+U*P14_SCOPE,up=U*P14_SCOPE_UP;
    if(sd<r+2)return;                                       // the scope is inside the ball
    const gx=f.x+c*sd+s*up,gy=f.y+s*sd-c*up;
    if(S.go>0){const u=1-S.go/.3;p14glint(gx,gy,4.5+5.5*Math.sin(Math.min(1,u*1.4)*3.1416))}
    else if(S.st>0)p14glint(gx,gy,1.2+3.3*Math.min(1,S.st/need));
  },
  top(f,m){
    const S=f.s,q=S.shot;
    if(!q)return;
    const age=p14now()-q.t;
    if(age<0||age>.075)return;
    const u=Math.min(1,(age+.012)/.075),x=q.x1+(q.x2-q.x1)*u,y=q.y1+(q.y2-q.y1)*u,an=Math.atan2(q.y2-q.y1,q.x2-q.x1);
    g.save();p14names(m);g.translate(x,y);g.rotate(an);
    g.fillStyle='#0b0d10';g.beginPath();g.ellipse(0,0,4.6,1.9,0,0,P14_TAU);g.fill();
    g.fillStyle='#f2d58a';g.beginPath();g.ellipse(0,0,4,1.35,0,0,P14_TAU);g.fill();
    g.fillStyle='#fff6dc';g.beginPath();g.ellipse(1.2,-.3,2,.5,0,0,P14_TAU);g.fill();
    g.restore();
  },
  // the aim is broken off and he picks his pace up again; what is in his hand stays there, the rifle let out to its
  // full length and brought round to the way he is going
  rest(f,m,won){
    const S=f.s,A=S.A;
    S.st=0;S.go=0;S.shot=null;if(S.rk>0)S.rk-=DT;
    S.slow+=(0-S.slow)*Math.min(1,8*DT);
    if(!won||!(f.hp>0)||!A)return;
    if(S.bolt>0)S.bolt-=DT;
    S.room=Math.min(S.L,S.room+90*DT);
    if(S.k>=.5){S.k=Math.min(1,S.k+DT/.28);S.an+=p14turn(p14wrap(f.aim-S.an),P14_SWING*f.spdMul*DT)}
    else{S.k=Math.max(0,S.k-DT/.28);f.ang+=P14_KSPIN*f.dir*f.spdMul*DT/A.rate}
    p14sniperHand(f);
  }};

// Crusader: the sword is his arm (a model picture, held as every sword is). The shield is carried at the rim on the
// side S.sh, upright, as a badge is; its three bosses are dark iron until they are lit, and a lit one is bright gold.
// With all three lit they glint in turn. A blow stopped rings on the shield: a white glint on its face.
const P14_BOSS=[[-.21,.17],[0,.17],[.21,.17]];             // where the three bosses sit on the shield, as shares of its height: in a row below the cross's arms, clear of his name when the shield is over him
LOOKS.crusader={
  over(f,m){
    const S=f.s,r=f.r,H=r*1.36*(1+.06*f.sig),cx=f.x+Math.cos(S.sh)*(r+4),cy=f.y+Math.sin(S.sh)*(r+4);      // H: its height; the picture is 1.27 model units tall
    if(!p14loose(P14_PIC.shield,cx,cy,0,H/1.27,{ball:f,lift:4})){
      g.fillStyle='#e9e4d6';g.strokeStyle='#090b0d';g.lineWidth=.7;g.beginPath();g.moveTo(cx-H*.4,cy-H*.5);g.lineTo(cx+H*.4,cy-H*.5);g.lineTo(cx+H*.4,cy);g.lineTo(cx,cy+H*.5);g.lineTo(cx-H*.4,cy);g.closePath();g.fill();g.stroke();
    }
    const t=p14now(),all=S.n>=3||S.mode>0;
    for(let k=0;k<3;k++){
      const bx=cx+P14_BOSS[k][0]*H,by=cy+P14_BOSS[k][1]*H,lit=all||k<S.n;
      p14stud(bx,by,lit?2.3:1.9,lit?'#ffd24a':'#3b3f47',lit?'#fff6d0':'#6a707c');
      if(all&&Math.floor(t*6)%3===k)p14glint(bx,by,4.6);
    }
    if(S.cl>0)p14glint(cx,cy,5+7*(S.cl/.18));
  },
  // a charge is broken off and he drops back to his own pace; the shield goes back to its place opposite the sword.
  // The bosses he has lit stay lit.
  rest(f,m,won){
    const S=f.s,A=f.arms[0];
    if(S.cl>0)S.cl-=DT;
    if(S.mode){S.mode=0;f.spin=S.spin;if(S.n>=3)S.n=2}
    S.sp+=(1-S.sp)*Math.min(1,7*DT);
    if(!won||!(f.hp>0))return;
    const sw=A?f.ang*A.rate+A.a:0;
    S.sh+=p14wrap(sw+D_PI-S.sh)*Math.min(1,14*DT);
  }};

// The emblems ('spy', 'eye-target' and 'black-knight-helm' from game-icons.net, all by Delapouite, CC BY 3.0, credited in
// credits.html) are in brawl-emblems2.js with the other fighters' emblems.
function p14emblems(){}
