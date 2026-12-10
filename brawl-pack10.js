// Candidate fighter classes for Duel King, pack 10: creatures. Loaded only by units.html (the review page), never by the
// game itself. Each class adds a row to FIGHTERS, a block to BEHAVE and its art to LOOKS. The first half is pure
// simulation (it loads in Node with only the game's simulation files before it); the second half is drawing and only
// runs in the page. Every top-level name here starts with p10 / P10.

// ---------- simulation ----------
// As in brawl-sim.js, dmg is each class's single damage dial and f.sig (0-3) is the level of its own upgrade.
FIGHTERS.dragon  ={name:'Dragon',  color:'#2f9e5b',hp:100,speed:170,spin:0,  dmg:16.23,long:0.08,long3:0.115,cd:.4, arms:[],desc:'Breathes a jet of fire ahead of itself every few seconds.',sig:['Inferno','A longer jet that lasts longer'],sfx:{hit:'soft',shot:'whoosh'}};
FIGHTERS.hydra   ={name:'Hydra',   color:'#2d7f9e',hp:100,speed:185,spin:3.8,dmg:14.8,long:0.03,long3:0.045,cd:.5, arms:[{a:0,l:28}],desc:'Starts with one biting head and grows another each time it loses a quarter of its health.',sig:['Many heads','Starts with one more head'],sfx:{hit:'chop'}};
FIGHTERS.werewolf={name:'Werewolf',color:'#6e6a78',hp:100,speed:165,spin:5.5,dmg:13.57,long:0.045,long3:0.05,cd:.35,arms:[{a:0,l:20}],desc:'Fights as a man until half its health is gone. Then it changes.',sig:['Full moon','Changes sooner and heals more'],sfx:{hit:'slash'}};
FIGHTERS.golem   ={name:'Golem',   color:'#8d8f98',hp:85, speed:135,spin:3,  dmg:19,long:0.07,long3:0.085,cd:.6, arms:[{a:0,l:18,head:6.5},{a:Math.PI,l:18,head:6.5}],desc:'Stone skin: every blow against it loses a fixed amount, so light hits barely scratch it.',sig:['Granite','Shrugs off more'],sfx:{hit:'heavy'}};
FIGHTERS.troll   ={name:'Troll',   color:'#6f9a8a',hp:100,speed:155,spin:3.4,dmg:31.6,long:0.015,long3:0.03,cd:.55,arms:[{a:0,l:32,head:4.5,hs:[.62,0,.868,0]}],desc:'Its wounds close fast, but only while nobody has hit it for two seconds.',sig:['Thick hide','Starts healing sooner, and faster'],sfx:{hit:'heavy'}};
FIGHTERS.cyclops ={name:'Cyclops', color:'#c79a6b',hp:100,speed:155,spin:0,  dmg:11.59,long:0.02,long3:0.03,cd:3.2,arms:[],desc:'Hurls boulders that keep rolling round the arena.',sig:['Rockslide','Boulders last longer; one more at a time'],sfx:{hit:'thump',shot:'whoosh'}};
FIGHTERS.treant  ={name:'Treant',  color:'#7a5a35',hp:85, speed:160,spin:2.3,dmg:15.41,long:0.04,long3:0.065,cd:.45,arms:[{a:0,l:30},{a:Math.PI,l:30}],desc:'Walks, then takes root: rooted it cannot be moved, heals, and its branches lash faster.',sig:['Deep roots','Heals more and lashes faster while rooted'],sfx:{hit:'wood'}};
FIGHTERS.spirit  ={name:'Spirit',  color:'#bfeaf0',hp:100,speed:185,spin:0,  dmg:12,long:0.06,long3:0.08,cd:.6, arms:[],desc:'Drifts straight through its rival instead of bouncing off, and chills them as it passes.',sig:['Cold touch','Its passing hurts more and slows for longer'],sfx:{hit:'soft'}};
FIGHTERS.skeleton={name:'Skeleton',color:'#e6dfc8',hp:100,speed:170,spin:5,  dmg:28.17,long:0.05,long3:0.065,cd:.4, arms:[{a:0,l:34}],desc:'Hit it hard and it falls to pieces, then pulls itself together somewhere else.',sig:['Loose bones','Falls apart more often, and throws a bone as it rises'],sfx:{hit:'slash'}};
FIGHTERS.centaur ={name:'Centaur', color:'#a0522d',hp:100,speed:180,spin:0,  dmg:7.93,long:0.06,long3:0.09,cd:.9, arms:[],desc:'Shoots whatever is ahead of it and kicks whatever is behind.',sig:['Gallop','Faster, and shoots faster'],sfx:{hit:'thump',shot:'loose'}};
ROSTER.push('dragon','hydra','werewolf','golem','troll','cyclops','treant','spirit','skeleton','centaur');

const p10clamp=(v,r)=>Math.min(AW-r,Math.max(r,v));
// the angle between two directions, 0..PI
function p10turn(a,b){const d=Math.abs(a-b)%6.2832;return d>Math.PI?6.2832-d:d}
// the short way round from direction a to direction b, -PI..PI
function p10way(a,b){let d=(b-a)%6.2832;if(d>Math.PI)d-=6.2832;else if(d<-Math.PI)d+=6.2832;return d}
// heads f straight for e (off = that many radians to one side)
function p10aim(f,e,off){const an=datan2(e.y-f.y,e.x-f.x)+(off||0);f.vx=dcos(an)*f.speed;f.vy=dsin(an)*f.speed}
function p10heal(f,h,m){
  h=Math.min(h,f.max-f.hp);
  if(h>.05&&f.hp>0){f.hp+=h;m.events.push({k:'heal',x:f.x,y:f.y,dmg:h,i:f.i})}
}
// a thing q (x, y, vx, vy, r) rolls off the body of fighter b: put back on its surface and turned away. True if they met.
function p10roll(q,b){
  const dx=q.x-b.x,dy=q.y-b.y,d=Math.sqrt(dx*dx+dy*dy)||.01;
  if(d>=b.r+q.r)return false;
  q.x=b.x+dx/d*(b.r+q.r);q.y=b.y+dy/d*(b.r+q.r);
  const vn=q.vx*dx/d+q.vy*dy/d;if(vn<0){q.vx-=2*vn*dx/d;q.vy-=2*vn*dy/d}
  return true;
}

// Dragon: every few seconds it rounds on its rival and breathes fire the way it is heading. Its head turns quickly but
// not at once, so a jet begun facing the wrong way sweeps round. It slows while it breathes, and keeps turning after
// its rival, too slowly to follow one that runs across it close by.
BEHAVE.dragon={
  init(f){const S=f.s;S.t=1.2;S.br=0;S.tk=0;S.head=datan2(f.vy,f.vx);S.len=85+25*f.sig;S.half=.38;S.dur=.9+.35*f.sig},
  tick(f,e,m,rage){
    const D=FIGHTERS.dragon,S=f.s;
    const dw=p10way(S.head,datan2(f.vy,f.vx)),mx=10*DT;
    S.head+=dw>mx?mx:dw<-mx?-mx:dw;
    if(S.br>0){
      if(!e.gone){                                         // while it breathes it keeps turning after its rival, slowly
        const cur=datan2(f.vy,f.vx),tw=p10way(cur,datan2(e.y-f.y,e.x-f.x)),tm=2.6*DT,na=cur+(tw>tm?tm:tw<-tm?-tm:tw);
        f.vx=dcos(na)*f.speed;f.vy=dsin(na)*f.speed;
      }
      S.br-=DT;S.tk-=DT;
      if(S.tk<=0){
        S.tk=.2;
        if(!e.gone){
          const dx=e.x-f.x,dy=e.y-f.y,d=dhyp(dx,dy)||1;
          if(d-e.r<f.r+S.len&&p10turn(S.head,datan2(dy,dx))<S.half+Math.min(.8,e.r/d*.8)){
            m.events.push({k:'fx',n:'fire',x:e.x-dx/d*e.r*.5,y:e.y-dy/d*e.r*.5,num:4,i:f.i});
            m.hurt(e,D.dmg*.5*f.dmgMul*rage,f);
          }
        }
      }
      return;
    }
    S.t-=DT;
    if(S.t<=0&&!e.gone){
      S.t=2.6/f.spdMul;S.br=S.dur;S.tk=.14;
      p10aim(f,e);
      m.events.push({k:'shot',x:f.x,y:f.y,i:f.i});
    }
  },
  fast:f=>f.s.br>0?.6:1,
  touch:()=>FIGHTERS.dragon.dmg*.4};

// Hydra: its arms are heads. One to start; another grows at three quarters, a half and a quarter of its health. The
// heads share one bite (the class's cd), so more heads means the rival is caught more often, not bitten harder. Each
// new head also makes it turn on its rival.
function p10heads(f){
  const own=f.arms.filter(a=>!a.extra),n=own.length;
  for(let k=0;k<n;k++)own[k].a=k/n*6.2832;
  const k=1.32-.14*Math.min(4,n);                         // one head darts about; four crowd each other and turn slower
  f.spin*=k/(f.s.sk||1);f.s.sk=k;
}
BEHAVE.hydra={
  init(f){
    const D=FIGHTERS.hydra,S=f.s;
    S.grown=0;S.l=f.arms.length?f.arms[0].l:24;S.sk=1;
    for(let k=0;k<f.sig;k++)f.arms.push({a:0,l:S.l,head:0,hs:null,dmg:D.dmg,extra:0,rate:1,born:-9});
    p10heads(f);
  },
  tick(f,e,m){
    const D=FIGHTERS.hydra,S=f.s;
    if(S.grown>=3||f.hp<=0||f.hp>f.max*(1-.25*(S.grown+1)))return;
    S.grown++;
    const first=f.arms.find(a=>!a.extra);                  // a new head bites as hard as the others (an upgrade may have sharpened them)
    f.arms.push({a:0,l:S.l,head:0,hs:null,dmg:first?first.dmg:D.dmg,extra:0,rate:1,born:m.t});
    p10heads(f);
    if(!e.gone)p10aim(f,e);                                // stung, it turns on its rival
    m.events.push({k:'text',x:f.x,y:f.y-f.r,txt:'Another head',col:'#bfe8f5',i:f.i});
    m.events.push({k:'spawn',x:f.x,y:f.y,i:f.i});
  }};

// Werewolf: a man with a knife until its health falls to half. Then, once, it changes: no weapon, much faster, it turns
// on its rival again and again, its touch is claws, and the claws feed it.
BEHAVE.werewolf={
  init(f){const S=f.s;S.wolf=0;S.aim=0;S.claw=0;S.at=.5+.08*f.sig;S.heal=.25+.15*f.sig;S.since=9},
  tick(f,e,m){
    const S=f.s;
    S.claw=0;S.since+=DT;
    if(!S.wolf){
      if(f.hp<=0||f.hp>f.max*S.at)return;
      S.wolf=1;S.since=0;S.aim=1.6;
      f.arms=f.arms.filter(a=>a.extra);                    // the knife is dropped; a blade an upgrade gave it stays
      f.speed*=1.45;
      if(e.gone)m.renorm(f);else p10aim(f,e);
      m.events.push({k:'text',x:f.x,y:f.y-f.r,txt:'The change',col:'#e8e4f2',big:true,i:f.i});
      m.events.push({k:'fx',n:'dark',x:f.x,y:f.y,r:f.r+8,col:'#cfc8e0',i:f.i});
      m.events.push({k:'fx',n:'shake',r:4});
      return;
    }
    S.aim-=DT;
    if(S.aim<=0&&!e.gone){S.aim=1.6/f.spdMul;p10aim(f,e)}
  },
  touch(f){if(!f.s.wolf)return 0;f.s.claw=1;return FIGHTERS.werewolf.dmg*1.3},
  dealt(f,v,dmg,m){
    const S=f.s;
    if(!S.claw)return;
    S.claw=0;
    const an=datan2(v.y-f.y,v.x-f.x),c=dcos(an),s=dsin(an),cx=v.x-c*v.r*.75,cy=v.y-s*v.r*.75;
    for(let k=-1;k<=1;k++)m.events.push({k:'fx',n:'slash',x:cx-s*k*4.5,y:cy+c*k*4.5,dir:an+1.5708,r:v.r*.5,col:'#ffffff',life:.22,i:f.i});
    p10heal(f,dmg*S.heal,m);
  }};

// Golem: a direct hit loses a flat amount before it lands (never more than six tenths of it), so many small hits
// do little and a few big ones do nearly all they would. The amount follows its health as it would be on the first rung
// (a fight on a high rung is longer, the blows in it are not heavier), so it means the same on every rung.
BEHAVE.golem={
  init(f,m){f.s.say=0;f.s.flat=f.max/m.len*.03*(1+.7*f.sig);f.s.cap=.6+.08*f.sig},
  tick(f){if(f.s.say>0)f.s.say-=DT},
  guard(f,src,dmg,m){
    const S=f.s;
    if(!(dmg>0))return 1;
    const cut=Math.min(S.flat,dmg*S.cap);
    if(cut>dmg*.5&&S.say<=0){
      S.say=1;
      const an=datan2(src.y-f.y,src.x-f.x);
      m.events.push({k:'text',x:f.x,y:f.y-f.r,txt:'Shrugged',col:'#d9dbe0',i:f.i});
      m.events.push({k:'fx',n:'shards',x:f.x+dcos(an)*f.r,y:f.y+dsin(an)*f.r,num:4,col:'#a3a5ab',dir:an,spread:1.6,lo:50,hi:140,i:f.i});
    }
    return (dmg-cut)/dmg;
  }};

// Troll: left alone for two seconds it starts to heal, fast, twice a second. Any direct hit stops it for two more.
BEHAVE.troll={
  init(f,m){const S=f.s;S.calm=0;S.hk=.5;S.on=0;S.wait=2-.3*f.sig;S.rate=.042*(1+.5*f.sig)/m.len},
  tick(f,e,m){
    const S=f.s;
    S.calm+=DT;
    S.on=S.calm>=S.wait&&f.hp>0&&f.hp<f.max-.5?1:0;
    if(!S.on){S.hk=.5;return}
    S.hk+=DT;
    if(S.hk>=.5){S.hk-=.5;p10heal(f,f.max*S.rate*.5,m)}
  },
  hurt(f){f.s.calm=0}};

// Cyclops: boulders. Each is thrown at where the rival is going, then keeps rolling: off the walls, off the rival (which
// it hurts and knocks, at most once every 0.6 s), off the Cyclops (which it does not hurt) and off each other. After a
// while it crumbles.
BEHAVE.cyclops={
  init(f){const S=f.s;S.rocks=[];S.t=1;S.life=6+1.5*f.sig;S.cap=f.sig>=2?3:2},
  tick(f,e,m,rage){
    const D=FIGHTERS.cyclops,S=f.s,Q=S.rocks;
    if(S.t>0)S.t-=DT;
    if(S.t<=0&&!e.gone&&Q.length<S.cap){
      S.t=D.cd/(1+.15*f.sig)/f.spdMul;
      const sp=190,d=gap(e,f)||1,lead=d/sp*.6,an=datan2(e.y+e.vy*lead-f.y,e.x+e.vx*lead-f.x)+(m.rnd()-.5)*.12;
      Q.push({x:p10clamp(f.x+dcos(an)*(f.r+11),10),y:p10clamp(f.y+dsin(an)*(f.r+11),10),vx:dcos(an)*sp,vy:dsin(an)*sp,r:10,t:0,cd:0});
      m.events.push({k:'shot',x:f.x,y:f.y,i:f.i});
    }
    for(let i=0;i<Q.length;i++)for(let j=i+1;j<Q.length;j++){   // two boulders that meet knock each other away
      const a=Q[i],b=Q[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.sqrt(dx*dx+dy*dy)||.01;
      if(d>=a.r+b.r)continue;
      const nx=dx/d,ny=dy/d,ov=(a.r+b.r-d)/2,va=a.vx*nx+a.vy*ny,vb=b.vx*nx+b.vy*ny;
      a.x-=nx*ov;a.y-=ny*ov;b.x+=nx*ov;b.y+=ny*ov;
      if(va-vb<=0)continue;
      a.vx+=(vb-va)*nx;a.vy+=(vb-va)*ny;b.vx+=(va-vb)*nx;b.vy+=(va-vb)*ny;
      for(const q of [a,b]){const sp=Math.sqrt(q.vx*q.vx+q.vy*q.vy);if(sp>1){q.vx*=190/sp;q.vy*=190/sp}}   // and both keep rolling
    }
    for(let i=Q.length-1;i>=0;i--){
      const q=Q[i];
      q.t+=DT;if(q.cd>0)q.cd-=DT;
      q.x+=q.vx*DT;q.y+=q.vy*DT;
      if(q.x<q.r){q.x=q.r;q.vx=Math.abs(q.vx)}else if(q.x>AW-q.r){q.x=AW-q.r;q.vx=-Math.abs(q.vx)}
      if(q.y<q.r){q.y=q.r;q.vy=Math.abs(q.vy)}else if(q.y>AW-q.r){q.y=AW-q.r;q.vy=-Math.abs(q.vy)}
      p10roll(q,f);
      if(!e.gone&&p10roll(q,e)&&q.cd<=0){
        q.cd=.6;
        m.events.push({k:'fx',n:'shards',x:(q.x+e.x)/2,y:(q.y+e.y)/2,num:4,col:'#a3a5ab',lo:50,hi:150,i:f.i});
        m.hurt(e,D.dmg*f.dmgMul*rage,f);m.knock(e,q,.8);
      }
      q.x=p10clamp(q.x,q.r);q.y=p10clamp(q.y,q.r);
      if(q.t>S.life){
        m.events.push({k:'fx',n:'shards',x:q.x,y:q.y,num:9,col:'#a3a5ab',lo:40,hi:150,i:f.i});
        Q.splice(i,1);
      }
    }
  }};

// Treant: walks, then stands rooted, then walks again. Rooted it is held to the spot whatever hits it, heals, takes
// hits a fifth lighter and its branches turn far faster.
BEHAVE.treant={
  init(f,m){const S=f.s;S.mode=0;S.t=2.2;S.rx=f.x;S.ry=f.y;S.hk=0;S.grow=0;S.k=2.1*(1+.3*f.sig);S.heal=.025*(1+.8*f.sig)/m.len},
  tick(f,e,m){
    const S=f.s;
    S.t-=DT;
    if(!S.mode){
      if(S.grow>0)S.grow=Math.max(0,S.grow-DT/.25);
      if(S.t>0)return;
      S.mode=1;S.t=2;S.rx=f.x;S.ry=f.y;S.hk=0;f.spin*=S.k;
      m.events.push({k:'fx',n:'leaves',x:f.x,y:f.y,num:7,jit:f.r*1.6,i:f.i});
      return;
    }
    f.x=S.rx;f.y=S.ry;f.kx=0;f.ky=0;                          // held to the spot
    S.grow=S.t<.3?Math.max(0,S.t/.3):Math.min(1,S.grow+DT/.3);   // its roots go down, and come up again just before it walks
    S.hk+=DT;
    if(S.hk>=.5){S.hk-=.5;p10heal(f,f.max*S.heal*.5,m)}
    if(S.t<=0){S.mode=0;S.t=3.2;f.spin/=S.k}
  },
  fast:f=>f.s.mode?0:1,
  guard:f=>f.s.mode?.8:1};

// Spirit: its body never meets the rival's. Coming within a hair of touching it slips out of reach, and stays so until
// the two are apart again; while they overlap it chills the rival (a hit and a slow, again every 0.6 s it stays inside).
// What a body does to anything that touches it (an Urchin's spikes) it still does to a spirit passing through, once a
// pass. It turns towards its rival now and then.
BEHAVE.spirit={
  init(f){const S=f.s;S.cd=0;S.aim=1.2;S.felt=0},
  tick(f,e,m,rage){
    const D=FIGHTERS.spirit,S=f.s,d=gap(e,f),twin=e.key==='spirit',away=e.gone&&!twin;
    if(S.cd>0)S.cd-=DT;
    f.gone=!away&&e.hp>0&&d<f.r+e.r+6;
    if(!f.gone)S.felt=0;
    if(f.gone&&d<f.r+e.r){
      const was=e.gone;
      if(S.cd<=0){
        S.cd=D.cd/f.spdMul;
        e.gone=false;                                     // (two spirits passing through each other both feel it)
        e.slowT=Math.max(e.slowT,.6+.3*f.sig);
        m.events.push({k:'fx',n:'wisps',x:e.x,y:e.y,num:5,col:'#e6fbff',jit:e.r*1.2,i:f.i});
        m.hurt(e,D.dmg*(1+.25*f.sig)*f.dmgMul*rage,f);
        e.gone=was;
      }
      const H=BEHAVE[e.key];
      if(!twin&&!S.felt&&H&&H.touch&&e.cd<=0&&e.stunT<=0&&f.hp>0){   // the rival's own touch, once a pass, as if the bodies had met
        const hit=H.touch(e,f);
        if(hit>0){S.felt=1;e.cd=FIGHTERS[e.key].cd/e.spdMul;f.gone=false;m.hurt(f,hit*e.dmgMul*rage,e);f.gone=true}
      }
    }
    S.aim-=DT;
    if(S.aim<=0&&!away&&!f.gone){S.aim=1.8/f.spdMul;p10aim(f,e,(m.rnd()-.5)*.5)}
  }};

// Skeleton: a hard enough direct hit (8% of the health it has on the first rung) knocks it to pieces. The pieces lie
// where it fell; it is already gathering, out of reach, at a spot well away from whoever struck it, and after 0.9 s it
// stands there whole and comes back at a run.
BEHAVE.skeleton={
  init(f){const S=f.s;S.apart=0;S.rush=0;S.cd=0;S.px=f.x;S.py=f.y;S.pa=0;S.nx=f.x;S.ny=f.y;S.n=0},
  tick(f,e,m){
    const S=f.s;
    if(S.cd>0)S.cd-=DT;
    if(S.rush>0)S.rush-=DT;
    if(!(S.apart>0))return;
    S.apart-=DT;f.x=S.nx;f.y=S.ny;f.kx=0;f.ky=0;
    if(S.apart>0)return;
    f.gone=false;S.cd=3-.6*f.sig;S.rush=.7;
    if(e.gone){const a=m.rnd()*6.2832;f.vx=dcos(a)*f.speed;f.vy=dsin(a)*f.speed}else p10aim(f,e,(m.rnd()-.5)*.4);   // and comes straight back
    m.events.push({k:'text',x:f.x,y:f.y-f.r,txt:'Rattle',col:'#f3ecd6',i:f.i});
    m.events.push({k:'spawn',x:f.x,y:f.y,i:f.i});
    if(f.sig>0&&!e.gone){f.aim=datan2(e.y-f.y,e.x-f.x);m.shoot(f,FIGHTERS.skeleton.dmg*(.4+.3*f.sig))}
  },
  fast:f=>f.s.apart>0?0:f.s.rush>0?1.6:1,
  hurt(f,src,dmg,m){
    const S=f.s;
    if(S.apart>0||S.cd>0||f.hp<=0||f.gone||dmg<f.max*.08/m.len)return;
    let bx=f.x,by=f.y,best=-1;
    for(let k=0;k<12;k++){                                 // somewhere else, well clear of the rival
      const x=f.r+m.rnd()*(AW-2*f.r),y=f.r+m.rnd()*(AW-2*f.r),d=dhyp(x-src.x,y-src.y),own=dhyp(x-f.x,y-f.y),sc=Math.min(d,own*1.3);
      if(sc>best){best=sc;bx=x;by=y}
      if(d>=90&&own>=70)break;
    }
    S.apart=.9;S.px=f.x;S.py=f.y;S.pa=f.ang*(f.arms.length?f.arms[0].rate:1)+(f.arms.length?f.arms[0].a:0);S.n++;
    S.nx=bx;S.ny=by;f.x=bx;f.y=by;f.kx=0;f.ky=0;f.gone=true;
    m.events.push({k:'fx',n:'shards',x:S.px,y:S.py,num:9,col:'#efe7d0',lo:50,hi:170,i:f.i});
  }};

// Centaur: it faces the way it runs. Whatever is ahead gets an arrow; whatever is close behind gets both hooves. Off a
// wall it wheels round towards its rival (not more than once a second or so).
BEHAVE.centaur={
  init(f,m){
    const S=f.s;
    S.arrows=[];S.marks=[];S.t=.8;S.kick=0;S.turn=0;S.said=0;S.kt=9;S.head=datan2(f.vy,f.vx);S.rate=1+.5*f.sig;
    if(f.sig){f.speed*=1+.08*f.sig;m.renorm(f)}
  },
  tick(f,e,m,rage){
    const D=FIGHTERS.centaur,S=f.s,Q=S.arrows,M=S.marks;
    S.head=datan2(f.vy,f.vx);S.kt+=DT;
    if(S.kick>0)S.kick-=DT;
    if(S.turn>0)S.turn-=DT;
    if(S.said>0)S.said-=DT;
    for(let i=M.length-1;i>=0;i--){M[i].t+=DT;if(M[i].t>1.3)M.splice(i,1)}
    S.t-=DT;
    if(!e.gone){
      const dx=e.x-f.x,dy=e.y-f.y,d=dhyp(dx,dy)||1,to=datan2(dy,dx),off=p10turn(S.head,to);
      if(S.t<=0&&off<.6){
        S.t=D.cd/S.rate/f.spdMul;
        const sp=380*(1+.12*f.sig),lead=d/sp*.5,an=datan2(e.y+e.vy*lead-f.y,e.x+e.vx*lead-f.x);
        Q.push({x:f.x+dcos(an)*(f.r+6),y:f.y+dsin(an)*(f.r+6),vx:dcos(an)*sp,vy:dsin(an)*sp,t:0});
        m.events.push({k:'shot',x:f.x,y:f.y,i:f.i});
      }
      if(S.kick<=0&&off>2.2&&d<f.r+e.r+10){
        S.kick=1.2/f.spdMul;S.kt=0;
        const c=dcos(to),s=dsin(to),px=f.x+c*(f.r+e.r*.45),py=f.y+s*(f.r+e.r*.45);
        M.push({x:px-s*6.5,y:py+c*6.5,an:to,t:0});M.push({x:px+s*6.5,y:py-c*6.5,an:to,t:0});
        if(M.length>6)M.splice(0,M.length-6);
        if(S.said<=0){S.said=2.5;m.events.push({k:'text',x:e.x,y:e.y-e.r,txt:'Kick',col:'#f0d2b0',i:f.i})}
        m.events.push({k:'fx',n:'shake',r:2.5});
        m.hurt(e,D.dmg*1.6*f.dmgMul*rage,f);m.knock(e,f,1.6);
      }
    }
    const es=Q.length?segs(e):null;
    for(let i=Q.length-1;i>=0;i--){
      const q=Q[i];
      q.x+=q.vx*DT;q.y+=q.vy*DT;q.t+=DT;
      let done=q.t>1.5;
      if(q.x<0||q.x>AW||q.y<0||q.y>AW){done=true;m.events.push({k:'ping',x:p10clamp(q.x,0),y:p10clamp(q.y,0),i:f.i})}
      if(!done)for(const w of es)if(distPS(q.x,q.y,w[0],w[1],w[2],w[3])<5||(w[4]&&distPS(q.x,q.y,w[7],w[8],w[9],w[10])<w[4]+4)){done=true;m.events.push({k:'parry',x:q.x,y:q.y});break}
      if(!done&&!e.gone&&dhyp(q.x-e.x,q.y-e.y)<e.r+3){done=true;m.hurt(e,D.dmg*.8*f.dmgMul*rage,f)}
      if(done)Q.splice(i,1);
    }
  },
  bounce(f,m){
    const S=f.s,e=m.f[1-f.i];
    if(S.turn>0||e.gone||e.hp<=0)return;
    S.turn=1.2;
    p10aim(f,e,(m.rnd()-.5)*.7);
  }};

// ---------- art ----------
// The fighter's ball and emblem are drawn by the game. What is here: the things each class carries or wears (pictures of
// models from art/weapons, through ART), what it leaves on the floor, and real fire (FX.flame). No glows, no smoke, no
// rings, no dotted lines. ART is loaded after this file, so the pictures are asked for the first time a class is drawn.
const P10={ok:0,TAU:6.2832,ROLL:typeof WeakMap!=='undefined'?new WeakMap():null,FACE:typeof WeakMap!=='undefined'?new WeakMap():null};
const p10C=Math.cos,p10S=Math.sin;
const p10now=()=>typeof NOW==='number'?NOW:0;
const p10h=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)};
function p10art(){
  if(P10.ok)return true;
  if(typeof ART==='undefined'||!ART||!ART.ok)return false;
  try{
    if(ART.HELD){ART.HELD.werewolf='knife';ART.HELD.troll='bat';ART.HELD.skeleton='sword1'}
    if(ART.use){
      ART.use('dragon',['horn','tail']);ART.use('hydra',['snake']);ART.use('werewolf',['knife','spike','tail']);ART.use('golem',['ice']);
      ART.use('troll',['bat']);ART.use('treant',['bramble','tail']);ART.use('skeleton',['sword1','stick','tail']);ART.use('centaur',['bow','arrow','tail']);
    }
  }catch(err){}
  P10.ok=1;return true;
}
if(typeof document!=='undefined'&&document&&typeof document.addEventListener==='function')document.addEventListener('DOMContentLoaded',p10art);
// a picture placed anywhere (see ART.drawAt): false while it has not arrived, or where there are no pictures
function p10pic(name,x,y,an,len,o){
  if(!p10art())return false;
  const T=ART.strip(name);if(!T)return false;
  const a=g.globalAlpha;ART.drawAt(g,T,x,y,an,len,a,o);
  if(typeof resetInk==='function')resetInk(a);
  return true;
}
// lighten (k>0) or darken (k<0) a #rrggbb colour
function p10tone(hex,k){
  const q=/^#([0-9a-f]{6})$/i.exec(hex);if(!q)return hex;
  const n=parseInt(q[1],16),f=v=>Math.round(k>=0?v+(255-v)*k:v*(1+k)),h=v=>(v<16?'0':'')+v.toString(16);
  return '#'+h(f(n>>16))+h(f((n>>8)&255))+h(f(n&255));
}
// a plain ball of the fighters' own stone at q (x, y), rolling as q moves
function p10ball(q,col,r){
  if(!p10art()||typeof PX!=='number')return false;
  try{
    const F=ART.size(r*2*PX);let pic=null;
    if(P10.ROLL){let P=P10.ROLL.get(q);if(!P){P={key:'p10rock'};P10.ROLL.set(q,P)}pic=ART.rolling(P,col,F,q.x,q.y,r)}
    else pic=ART.ball('p10rock',col,F);
    if(!pic)return false;
    const a=g.globalAlpha;ART.drawBall(g,pic,q.x,q.y,r,a,false,true);
    if(typeof resetInk==='function')resetInk(a);
    return true;
  }catch(err){return false}
}
// The way a fighter is heading, for drawing what it wears: it comes round quickly, not in a single frame (a bounce
// turns a fighter at once, and ears, a tail or a bow that jumped with it would flicker).
function p10heading(f){
  const want=Math.atan2(f.vy,f.vx),t=p10now();
  if(!P10.FACE)return want;
  let q=P10.FACE.get(f);
  if(!q||!(t-q.t>=0)||t-q.t>.25){q={a:want,t};P10.FACE.set(f,q);return want}
  let d=(want-q.a)%P10.TAU;if(d>Math.PI)d-=P10.TAU;else if(d<-Math.PI)d+=P10.TAU;
  const mx=13*(t-q.t);
  q.a+=d>mx?mx:d<-mx?-mx:d;q.t=t;
  return q.a;
}

LOOKS.dragon={
  back(f){                                                // horns swept back from its head, a heavy tail behind: its front is where the fire goes
    const S=f.s,h=S.head,r=f.r,x=f.x,y=f.y,col=f.col||FIGHTERS.dragon.color;
    for(const s of [-1,1]){
      const bx=x+p10C(h+s*.85)*r*.8,by=y+p10S(h+s*.85)*r*.8,tx=x+p10C(h+s*1.75)*(r+12),ty=y+p10S(h+s*1.75)*(r+12);
      p10pic('horn',bx,by,Math.atan2(ty-by,tx-bx),Math.hypot(tx-bx,ty-by),{flip:s<0,lift:3});
    }
    const a=h+Math.PI,sw=Math.sin(p10now()*4+f.i)*.35;
    p10pic('tail',x+p10C(a)*r*.78,y+p10S(a)*r*.78,a+sw,r*.22+19,{tint:p10tone(col,.12),lift:3,wide:1.7});
  },
  top(f){                                                 // the jet: real fire, streaming out of its mouth and widening
    const S=f.s;
    if(!(S.br>0)||f.gone||typeof FX==='undefined'||!FX.flame||!FX.flame(g,-9999,-9999,1,.5))return;
    const t=p10now(),h=S.head,c=p10C(h),s=p10S(h),L=S.len,grow=Math.min(1,(S.dur-S.br)/.16),die=Math.min(1,S.br/.2),N=13,mx=f.x+c*f.r*.92,my=f.y+s*f.r*.92,F=[];
    for(let k=0;k<N;k++){const v=t*2.3+k/N,u=v-Math.floor(v);F.push([u,k,Math.floor(v)])}
    F.sort((a,b)=>b[0]-a[0]);                              // the far end first, so the hot heart lies on top
    for(const q of F){
      const u=q[0],d=(.03+.97*u)*L*grow,hw=d*.4,w=(p10h(q[1],q[2])-.5)*hw*.9;
      const ph=Math.min(.9,.14+.5*u+(1-die)*.3),R0=.26+.74*(1-Math.pow(1-ph,2.4)),vis=3.2+hw*.82;
      FX.flame(g,mx+c*d-s*w,my+s*d+c*w,vis/(R0*.8),ph,q[1]*1.7+q[2]*2.1);
    }
  },
  amb(f,e,m,dt){                                          // a few embers thrown off the jet
    const S=f.s;
    if(m.over||f.gone||!(S.br>0))return;
    for(let n=FX.due(f.i,'p10dr',16,dt);n>0;n--){
      const d=f.r+Math.random()*S.len,w=(Math.random()-.5)*d*.5;
      FX.embers(f.x+p10C(S.head)*d-p10S(S.head)*w,f.y+p10S(S.head)*d+p10C(S.head)*w,1,Math.random()<.4?'#ffd27a':'#ff8a3a',{life:.45,lo:6,hi:30});
    }
  }};

LOOKS.hydra={
  arm(f,A,x1,y1,x2,y2,an){                                // a head: a snake's neck out of the ball's side; a new one grows out
    const r=f.r,b=r*.84,k=A.born>-1?Math.min(1,Math.max(.2,(p10now()-A.born)/.35)):1,tip=r+A.l*k,c=p10C(an),s=p10S(an);
    if(p10pic('snake',f.x+c*b,f.y+s*b,an,(tip+1.5-b)/1.14,{flip:f.arms.indexOf(A)%2===1,lift:3,wide:1.55,tint:p10tone(f.col||FIGHTERS.hydra.color,.62)}))return;
    g.lineCap='round';g.strokeStyle='#5fae5a';g.lineWidth=3;g.beginPath();g.moveTo(f.x+c*r,f.y+s*r);g.lineTo(f.x+c*tip,f.y+s*tip);g.stroke();
  }};

LOOKS.werewolf={
  back(f){                                                // the wolf: two ears, a ruff of pale fur down its back, a tail. They push out as it changes
    const S=f.s;
    if(!S.wolf)return;
    const h=p10heading(f),r=f.r,x=f.x,y=f.y,fur='#d2cedb',k=Math.min(1,.15+S.since/.3);
    for(let j=0;j<11;j++){
      const a=h+Math.PI+(j-5)*.27,b=r*.86,l=(4.5+3.5*((j*5)%3)/2)*k;
      p10pic('spike',x+p10C(a)*b,y+p10S(a)*b,a+(j-5)*.06,r+l-b,{tint:fur,lift:3,snap:true,wide:.5});
    }
    const ta=h+Math.PI,sw=Math.sin(p10now()*7+f.i)*.5;
    p10pic('tail',x+p10C(ta)*r*.8,y+p10S(ta)*r*.8,ta+sw*.6,(r*.2+18)*k,{tint:fur,lift:3,wide:1.5});
    for(const s of [-1,1]){
      const a=h+s*.6,b=r*.8;
      p10pic('spike',x+p10C(a)*b,y+p10S(a)*b,a+s*.22,(r+12.5-b)*k,{tint:fur,lift:3,wide:1});
    }
  }};

LOOKS.golem={
  arm(f,A,x1,y1,x2,y2,an){                                // an arm of two blocks of stone: a small one, then the fist
    const c=p10C(an),s=p10S(an),r=f.r,R=(A.head||5)+1.5,mid=r+(A.l-R)*.45,ok1=p10pic('ice',f.x+c*mid,f.y+s*mid,an+.5,(R*.7)/.98,{tint:'#8c8279',lift:3});
    const ok2=p10pic('ice',x2,y2,an,R/.98,{tint:'#9a8f85',lift:3.5});
    if(ok1&&ok2)return;
    g.fillStyle='#8d8f98';g.beginPath();g.arc(x2,y2,R,0,P10.TAU);g.fill();
  }};

LOOKS.troll={
  amb(f,e,m,dt){                                          // while its wounds are closing: green motes rising off it
    if(m.over||f.gone||!f.s.on)return;
    for(let n=FX.due(f.i,'p10tr',7,dt);n>0;n--){const a=Math.random()*P10.TAU,d=Math.random()*f.r;FX.plus(f.x+p10C(a)*d,f.y+p10S(a)*d,1,'#8be07a')}
  }};

LOOKS.cyclops={
  under(f){                                               // its boulders: bare grey stone, rolling
    for(const q of f.s.rocks){
      if(p10ball(q,'#8b8d92',q.r))continue;
      g.fillStyle='#8b8d92';g.beginPath();g.arc(q.x,q.y,q.r,0,P10.TAU);g.fill();
    }
  }};

LOOKS.treant={
  under(f){                                               // roots spreading over the floor from under it
    const S=f.s,k=S.grow;
    if(!(k>.02))return;
    const r=f.r,bark='#a17a4b',x=S.mode?S.rx:f.x,y=S.mode?S.ry:f.y;
    for(let j=0;j<6;j++){
      const a=j/6*P10.TAU+.3+(p10h(j,3)-.5)*.5,b=r*.5,tip=b+(r*.5+16+9*p10h(j,5))*k;
      if(p10pic('tail',x+p10C(a)*b,y+p10S(a)*b,a,(tip-b)/1.1,{tint:bark,lift:1.2,flip:j%2===1,wide:1.9,snap:true}))continue;
      g.lineCap='round';g.strokeStyle=bark;g.lineWidth=2.4;g.beginPath();g.moveTo(x+p10C(a)*b,y+p10S(a)*b);g.lineTo(x+p10C(a)*tip,y+p10S(a)*tip);g.stroke();
    }
  },
  arm(f,A,x1,y1,x2,y2,an){                                // a branch: a brown limb going green at its end, with two twigs off it
    const r=f.r,b=r*.84,L=r+A.l-b,c=p10C(an),s=p10S(an),side=f.arms.indexOf(A)%2?-1:1,x=f.x+c*b,y=f.y+s*b;
    const t1=p10pic('bramble',x+c*L*.36,y+s*L*.36,an+side*.62,L*.46/1.04,{wide:.5,lift:3,snap:true,flip:side>0});
    p10pic('bramble',x+c*L*.58,y+s*L*.58,an-side*.55,L*.32/1.04,{wide:.55,lift:3,snap:true,flip:side<0});
    if(t1&&p10pic('bramble',x,y,an,L/1.04,{wide:.42,lift:3,flip:side<0}))return;
    g.lineCap='round';g.strokeStyle='#6f4d30';g.lineWidth=3;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();
  }};

LOOKS.spirit={
  top(f,m){                                               // passing through: the game draws it faint, but under a rival drawn after it; show it there too
    if(!f.gone||f.i!==0||!m||!p10art())return;
    const e=m.f[1];
    if(!e||e.hp<=0)return;
    let pic=null;
    try{pic=ART.pictureOf(f,f.col||FIGHTERS.spirit.color)}catch(err){}
    if(!pic)return;
    g.save();
    try{g.beginPath();g.arc(e.x,e.y,e.r,0,P10.TAU);g.clip();ART.drawBall(g,pic,f.x,f.y,f.r,.34,false,false)}catch(err){}
    g.restore();
  }};

// The Skeleton's pieces: four long bones and three ribs. Where piece j lies in the heap, as [x, y, angle, length, rib?].
function p10piece(S,j){
  const n=S.n*13+j,a=j/7*P10.TAU+p10h(n,1)*.9,d=5+9*p10h(n,2);
  return [S.px+p10C(a)*d*1.15,S.py+p10S(a)*d*.85,p10h(n,3)*P10.TAU,j<4?16+4*p10h(n,4):14+3*p10h(n,4),j>=4];
}
function p10bone(x,y,an,len,rib,lift,flip){
  if(rib){
    if(p10pic('tail',x-p10C(an)*len*.5,y-p10S(an)*len*.5,an,len/1.1,{lift,flip,wide:1.7,snap:true,tint:'#f4eedc'}))return;
  }else{
    const o={lift,wide:4.2,snap:true};
    if(p10pic('stick',x,y,an,len*.5/1.08,o)&&p10pic('stick',x,y,an+Math.PI,len*.5/1.08,o))return;
  }
  g.lineCap='round';g.strokeStyle='#efe7d0';g.lineWidth=rib?1.6:2.2;g.beginPath();g.moveTo(x-p10C(an)*len*.5,y-p10S(an)*len*.5);g.lineTo(x+p10C(an)*len*.5,y+p10S(an)*len*.5);g.stroke();
}
// layer 0: what lies on the floor; layer 1: what is in the air on its way to where it is gathering
function p10heap(f,layer){
  const S=f.s;
  if(!(S.apart>0))return;
  const el=.9-S.apart,out=Math.min(1,el/.12),a0=g.globalAlpha;
  g.globalAlpha=1;
  for(let j=-1;j<7;j++){
    const go=Math.max(0,Math.min(1,(el-.46-.04*(j+1))/.34)),e2=go*go*(3-2*go),fly=go>0;
    if((fly?1:0)!==layer)continue;
    if(j<0){                                              // its sword, lying with the heap, then picked up last of all
      const L=(f.arms.length?f.arms[0].l:28)+2,an=S.pa+e2*5,x=S.px+(S.nx-S.px)*e2,y=S.py+(S.ny-S.py)*e2-Math.sin(e2*Math.PI)*16;
      p10pic('sword1',x-p10C(an)*L*.45,y-p10S(an)*L*.45,an,L,{lift:1.4+Math.sin(e2*Math.PI)*12});
      continue;
    }
    const P=p10piece(S,j),hx=S.px+(P[0]-S.px)*out,hy=S.py+(P[1]-S.py)*out;
    p10bone(hx+(S.nx-hx)*e2,hy+(S.ny-hy)*e2-Math.sin(e2*Math.PI)*18,P[2]+e2*7*(j%2?1:-1),P[3],P[4],1.2+Math.sin(e2*Math.PI)*12,j%2===1);
  }
  g.globalAlpha=a0;
}
LOOKS.skeleton={
  under(f){p10heap(f,0)},
  top(f){p10heap(f,1)}};

LOOKS.centaur={
  under(f){                                               // where its hooves landed: two horseshoe prints, soon gone
    const a0=g.globalAlpha;
    g.lineCap='butt';
    for(const q of f.s.marks){                            // stamped into the floor: a dark shoe, its far edge catching the light
      const k=Math.min(1,(1.3-q.t)/.5),a1=q.an+2.3,a2=q.an+P10.TAU-2.3;
      g.globalAlpha=a0*.7*k;g.strokeStyle='#e6dfce';g.lineWidth=1.2;g.beginPath();g.arc(q.x+.9,q.y+1,5,a1,a2);g.stroke();
      g.globalAlpha=a0*.92*k;g.strokeStyle='#0b0806';g.lineWidth=2.8;g.beginPath();g.arc(q.x,q.y,5,a1,a2);g.stroke();
    }
    g.globalAlpha=a0;
  },
  back(f){                                                // a horse's tail behind it
    const h=p10heading(f)+Math.PI,r=f.r,sw=Math.sin(p10now()*6+f.i)*.45,kick=f.s.kt<.25?1:0;
    p10pic('tail',f.x+p10C(h)*r*.8,f.y+p10S(h)*r*.8,h+(kick?0:sw*.6),r*.2+18,{tint:'#d9b58c',lift:3,wide:1.5});
  },
  over(f){                                                // the bow, across its front
    const h=p10heading(f),r=f.r;
    if(p10pic('bow',f.x+p10C(h)*(r+2.5),f.y+p10S(h)*(r+2.5),h+1.5708,34,{mid:true,ball:f}))return;
    g.strokeStyle='#c98a4a';g.lineWidth=1.6;g.beginPath();g.arc(f.x,f.y,r+5,h-.7,h+.7);g.stroke();
  },
  top(f){                                                 // arrows in the air
    for(const q of f.s.arrows){
      const an=Math.atan2(q.vy,q.vx),c=p10C(an),s=p10S(an),len=17;
      if(p10pic('arrow',q.x-c*len,q.y-s*len,an,len+4.5,{lift:5}))continue;
      g.strokeStyle='#8a5a3c';g.lineWidth=1.2;g.beginPath();g.moveTo(q.x-c*len,q.y-s*len);g.lineTo(q.x,q.y);g.stroke();
    }
  }};

// every class asks for its pictures the first time it is drawn
for(const p10k of ['dragon','hydra','werewolf','golem','troll','cyclops','treant','spirit','skeleton','centaur']){
  const L=LOOKS[p10k],was=L.under;
  L.under=function(f,m){p10art();if(was)was.call(this,f,m)};
}
