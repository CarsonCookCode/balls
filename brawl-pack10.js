// Candidate fighter classes for Duel King, pack 10: creatures. Loaded only by units.html (the review page), never by the
// game itself. Each class adds a row to FIGHTERS, a block to BEHAVE and its art to LOOKS. The first half is pure
// simulation (it loads in Node with only the game's simulation files before it); the second half is drawing and only
// runs in the page. Every top-level name here starts with p10 / P10.
//
// Round 2 (the owner's review of the page, 2026-12-11), in their words:
//   Dragon    "Make the fire look better and maybe don't have those appendages."
//   Werewolf  "The werewolf appendages look weird and I don't like the way it moves when it becomes a werewolf"
//   Golem     "It's rockarms could be better"
//   Cyclops   "I like the mechanic but I feel like cyclops doesn't make sense for it."   (it is Sisyphus now)
//   Spirit    "Seems like it could be more interesting to watch"
//   Skeleton  "The icon could make more sense and the rebuild animation could look better"
//   Centaur   "Tail looks weird"
// and for every pack: a viewer must see what an ability is and when it is working; nothing may snap from one pose or
// place to another in a frame (ease in and out, show a wind-up); no streak behind anything thrown; fewer, better parts.
// Sound: a class's hits use its row's sfx.hit ('' = silent); a moment of its mechanic pushes {k:'snd',n:name} once.

// ---------- simulation ----------
// As in brawl-sim.js, dmg is each class's single damage dial and f.sig (0-3) is the level of its own upgrade.
FIGHTERS.dragon  ={name:'Dragon',  color:'#2f9e5b',hp:100,speed:170,spin:0,  dmg:8.09,long:0.06,long3:0.07,cd:.4, arms:[],desc:'Draws breath, then pours out a long cone of fire that leaves the floor burning.',sig:['Inferno','A longer cone of fire that lasts longer, more often'],sfx:{hit:''}};
FIGHTERS.hydra   ={name:'Hydra',   color:'#2d7f9e',hp:100,speed:185,spin:3.8,dmg:15.37,long:0.03,long3:0.045,cd:.5, arms:[{a:0,l:28}],desc:'Starts with one biting head and grows another each time it loses a quarter of its health.',sig:['Many heads','Starts with one more head'],sfx:{hit:'chop'}};
FIGHTERS.werewolf={name:'Werewolf',color:'#6e6a78',hp:100,speed:165,spin:5.5,dmg:11.1,long:-0.03,long3:-0.03,cd:.35,arms:[{a:0,l:20}],desc:'Fights as a man with a knife until it is wounded. Then it changes, and the wolf crouches and leaps.',sig:['Full moon','Changes sooner, and its claws heal it more'],sfx:{hit:''}};
FIGHTERS.golem   ={name:'Golem',   color:'#8d8f98',hp:85, speed:135,spin:3,  dmg:15.47,long:0.07,long3:0.085,cd:.6, arms:[{a:0,l:22,head:9},{a:Math.PI,l:22,head:9}],desc:'Stone skin: every blow against it loses a fixed amount, so light hits barely scratch it.',sig:['Granite','Shrugs off more'],sfx:{hit:'heavy'}};
FIGHTERS.troll   ={name:'Troll',   color:'#6f9a8a',hp:100,speed:155,spin:3.4,dmg:31.97,long:0.015,long3:0.03,cd:.55,arms:[{a:0,l:32,head:4.5,hs:[.62,0,.868,0]}],desc:'Its wounds close fast, but only while nobody has hit it for two seconds.',sig:['Thick hide','Starts healing sooner, and faster'],sfx:{hit:'heavy'}};
FIGHTERS.sisyphus={name:'Sisyphus',color:'#c79a6b',hp:100,speed:155,spin:0,  dmg:13.5,long:0,long3:0,cd:3.2,arms:[],desc:'Heaves up a boulder, pushes it ahead of him and lets it go. It keeps rolling round the arena.',sig:['Rockslide','Boulders roll for longer, and one more at a time'],sfx:{hit:'heavy'}};
FIGHTERS.treant  ={name:'Treant',  color:'#7a5a35',hp:85, speed:160,spin:2.3,dmg:15.01,long:0.04,long3:0.065,cd:.45,arms:[{a:0,l:30},{a:Math.PI,l:30}],desc:'Walks, then takes root: rooted it cannot be moved, heals, and its branches lash faster.',sig:['Deep roots','Heals more and lashes faster while rooted'],sfx:{hit:'wood'}};
FIGHTERS.spirit  ={name:'Spirit',  color:'#bfeaf0',hp:100,speed:185,spin:0,  dmg:23.47,long:0.11,long3:0.14,cd:2.6, arms:[],desc:'Passes into its rival, takes its body and hurls it against a wall, then slips out again.',sig:['Poltergeist','Hurls its rival harder, and more often'],sfx:{hit:'slam'}};
FIGHTERS.skeleton={name:'Skeleton',color:'#e6dfc8',hp:100,speed:170,spin:5,  dmg:28.84,long:0.05,long3:0.065,cd:.4, arms:[{a:0,l:34}],desc:'Hit it hard and it is knocked to pieces. Its bones cannot be hurt, and they pull themselves together again.',sig:['Loose bones','Falls apart more often, and throws a bone as it rises'],sfx:{hit:'slash'}};
FIGHTERS.centaur ={name:'Centaur', color:'#a0522d',hp:100,speed:180,spin:0,  dmg:8.04,long:0.06,long3:0.09,cd:.9, arms:[],desc:'Shoots whatever is ahead of it and kicks whatever is behind.',sig:['Gallop','Faster, and shoots faster'],sfx:{hit:'',shot:'loose'}};
ROSTER.push('dragon','hydra','werewolf','golem','troll','sisyphus','treant','spirit','skeleton','centaur');

const p10clamp=(v,r)=>Math.min(AW-r,Math.max(r,v));
// the angle between two directions, 0..PI
function p10turn(a,b){const d=Math.abs(a-b)%6.2832;return d>Math.PI?6.2832-d:d}
// the short way round from direction a to direction b, -PI..PI
function p10way(a,b){let d=(b-a)%6.2832;if(d>Math.PI)d-=6.2832;else if(d<-Math.PI)d+=6.2832;return d}
// heads f straight for e (off = that many radians to one side)
function p10aim(f,e,off){const an=datan2(e.y-f.y,e.x-f.x)+(off||0);f.vx=dcos(an)*f.speed;f.vy=dsin(an)*f.speed}
// brings f's course round towards the direction `to`, by no more than mx radians: a turn, not a jump
function p10steer(f,to,mx){const cur=datan2(f.vy,f.vx),w=p10way(cur,to),na=cur+(w>mx?mx:w<-mx?-mx:w);f.vx=dcos(na)*f.speed;f.vy=dsin(na)*f.speed}
function p10heal(f,h,m){
  h=Math.min(h,f.max-f.hp);
  if(h>.05&&f.hp>0){f.hp+=h;m.events.push({k:'heal',x:f.x,y:f.y,dmg:h,i:f.i})}
}
// a sound for a moment of f's mechanic (v = volume, r = playback rate), heard at q (f itself when left out)
function p10snd(m,f,n,v,r,q){const e={k:'snd',n,x:(q||f).x,y:(q||f).y,i:f.i};if(v!==undefined)e.v=v;if(r)e.r=r;m.events.push(e)}
// lighten (k>0) or darken (k<0) a #rrggbb colour
function p10tone(hex,k){
  const q=/^#([0-9a-f]{6})$/i.exec(hex);if(!q)return hex;
  const n=parseInt(q[1],16),f=v=>Math.round(k>=0?v+(255-v)*k:v*(1+k)),h=v=>(v<16?'0':'')+v.toString(16);
  return '#'+h(f(n>>16))+h(f((n>>8)&255))+h(f(n&255));
}
// a thing q (x, y, vx, vy, r) rolls off the body of fighter b: put back on its surface and turned away. True if they met.
function p10roll(q,b){
  const dx=q.x-b.x,dy=q.y-b.y,d=Math.sqrt(dx*dx+dy*dy)||.01;
  if(d>=b.r+q.r)return false;
  q.x=b.x+dx/d*(b.r+q.r);q.y=b.y+dy/d*(b.r+q.r);
  const vn=q.vx*dx/d+q.vy*dy/d;if(vn<0){q.vx-=2*vn*dx/d;q.vy-=2*vn*dy/d}
  return true;
}
// how far a body of radius r at (x, y) can travel along the direction (dx, dy) before it meets a wall
function p10room(x,y,r,dx,dy){
  let t=1e9;
  if(dx>.001)t=Math.min(t,(AW-r-x)/dx);else if(dx<-.001)t=Math.min(t,(x-r)/-dx);
  if(dy>.001)t=Math.min(t,(AW-r-y)/dy);else if(dy<-.001)t=Math.min(t,(y-r)/-dy);
  return t;
}

// Dragon: every three seconds it draws breath (it slows and comes round to face its rival: the wind-up), then pours
// fire the way it is facing for a second. The fire is a cone: it hurts whatever is in it five times a second, and the
// floor it washes over is left burning for a moment, which stings a rival that crosses it. While it breathes it keeps
// turning after its rival, too slowly to follow one that runs across it close by. Nothing is stuck on its ball: the
// Dragon is its ball and its fire.
BEHAVE.dragon={
  init(f){const S=f.s;S.t=1.2;S.in=0;S.br=0;S.tk=0;S.head=datan2(f.vy,f.vx);S.len=90+26*f.sig;S.half=.4;S.dur=1+.4*f.sig;S.rest=1.6/(1+.2*f.sig);S.k=1;S.fire=[];S.fk=0;S.lit=0;S.tch=0},
  tick(f,e,m,rage){
    const D=FIGHTERS.dragon,S=f.s,P=S.fire;
    S.tch=0;
    if(S.fk>0)S.fk-=DT;
    if(S.lit>0)S.lit-=DT;
    for(let i=P.length-1;i>=0;i--){P[i].t+=DT;if(P[i].t>P[i].life)P.splice(i,1)}
    if(S.fk<=0&&!e.gone)for(const q of P)if(q.t>.2&&q.t<q.life-.25&&dhyp(e.x-q.x,e.y-q.y)<e.r+3){   // the burning floor
      S.fk=.5;S.lit=Math.max(S.lit,.6);m.hurt(e,D.dmg*.25*f.dmgMul*rage,f);break;
    }
    S.k+=((S.in>0?.3:S.br>0?.55:1)-S.k)*Math.min(1,DT*10);  // it slows to breathe, and picks up again after: never at once
    if(S.in>0||S.br>0){                                    // its head comes round to its rival whatever knocks its body about, and its body follows its head
      if(!e.gone){const dw=p10way(S.head,datan2(e.y-f.y,e.x-f.x)),mx=(S.in>0?8:2.4)*DT;S.head+=dw>mx?mx:dw<-mx?-mx:dw}
      p10steer(f,S.head,6*DT);
    }else{const dw=p10way(S.head,datan2(f.vy,f.vx)),mx=10*DT;S.head+=dw>mx?mx:dw<-mx?-mx:dw}
    if(S.in>0){
      S.in-=DT;
      if(S.in<=0){S.br=S.dur;S.tk=.12;p10snd(m,f,'fire',1)}
      return;
    }
    if(S.br>0){
      S.br-=DT;S.tk-=DT;
      if(S.tk<=0){
        S.tk=.2;
        const c=dcos(S.head),s=dsin(S.head);
        for(let k=0;k<2;k++){                              // the floor it washes over is left burning
          const d=f.r+(.3+.7*m.rnd())*S.len,w=(m.rnd()-.5)*d*.5,x=f.x+c*d-s*w,y=f.y+s*d+c*w,life=1+m.rnd()*.6,sd=m.rnd()*100;
          if(x>6&&x<AW-6&&y>6&&y<AW-6&&P.length<18)P.push({x,y,t:0,life,sd});
        }
        if(!e.gone){
          const dx=e.x-f.x,dy=e.y-f.y,d=dhyp(dx,dy)||1;
          if(d-e.r<f.r+S.len&&p10turn(S.head,datan2(dy,dx))<S.half+Math.min(.8,e.r/d*.8)){
            S.lit=.7;
            m.events.push({k:'fx',n:'embers',x:e.x-dx/d*e.r*.5,y:e.y-dy/d*e.r*.5,num:4,col:'#ffb45a',i:f.i});
            m.hurt(e,D.dmg*.5*f.dmgMul*rage,f);
          }
        }
      }
      return;
    }
    S.t-=DT;
    if(S.t<=0&&!e.gone){S.t=S.rest/f.spdMul;S.in=.45;p10snd(m,f,'roar',.9)}   // (S.t counts the rest between breaths)
  },
  fast:f=>f.s.k,
  touch(f){f.s.tch=1;return FIGHTERS.dragon.dmg*.4},
  dealt(f,v,dmg,m){if(f.s.tch){f.s.tch=0;p10snd(m,f,'thump',.7)}}};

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
    m.events.push({k:'fx',n:'flash',x:f.x,y:f.y,r:5,i:f.i});
    p10snd(m,f,'roar',.7,1.5);                             // a smaller beast than the Dragon: the same roar, higher
  }};

// Werewolf: a man with a knife until its health falls to six tenths. Then, once, it changes: it stops where it is, the knife
// falls, it howls, its claws push out and its coat darkens. The wolf does not steer about: it runs and bounces like
// anything else, and every couple of seconds it crouches (nearly stopping, coming round to face its rival) and leaps
// straight at it. Its touch is claws, twice as deep at the end of a leap, and the claws feed it.
BEHAVE.werewolf={
  init(f){const S=f.s;S.wolf=0;S.ch=0;S.howl=0;S.ph=0;S.pt=0;S.k=1;S.claw=0;S.at=.6+.07*f.sig;S.heal=.25+.15*f.sig;S.since=9;S.hit=9;S.col=f.col;S.kn=null},
  tick(f,e,m){
    const S=f.s;
    S.claw=0;S.since+=DT;S.hit+=DT;
    if(!S.wolf&&!(S.ch>0)){
      if(f.hp<=0||f.hp>f.max*S.at)return;
      S.ch=.8;S.since=0;
      const A=f.arms.find(a=>!a.extra);
      if(A){const an=f.ang*A.rate+A.a;S.kn={x:f.x+dcos(an)*f.r*.9,y:f.y+dsin(an)*f.r*.9,a:an,l:A.l+f.r*.1,way:f.dir}}
      f.arms=f.arms.filter(a=>a.extra);                    // the knife is dropped; a blade an upgrade gave it stays
      return;
    }
    if(S.ch>0){                                            // the change: it doubles over where it stands
      S.ch-=DT;
      S.k+=(0-S.k)*Math.min(1,DT*14);
      f.col=p10tone(S.col,-.42*Math.round((1-Math.max(0,S.ch)/.8)*6)/6);      // its coat darkens (only how it looks)
      if(!S.howl&&S.ch<=.5){
        S.howl=1;
        m.events.push({k:'text',x:f.x,y:f.y-f.r,txt:'The change',col:'#e8e4f2',big:true,i:f.i});
        m.events.push({k:'fx',n:'shake',r:4});
        p10snd(m,f,'howl',1);
      }
      if(S.ch<=0){S.wolf=1;S.ph=1;S.pt=.3}
      return;
    }
    if(S.ph===0){                                          // running
      S.k+=(1.15-S.k)*Math.min(1,DT*6);
      S.pt-=DT;if(S.pt<=0&&!e.gone){S.ph=1;S.pt=.34}
    }else if(S.ph===1){                                    // the crouch: it all but stops and comes round to face its rival
      S.k+=(.12-S.k)*Math.min(1,DT*12);
      if(!e.gone){const lead=gap(e,f)/400*.7;p10steer(f,datan2(e.y+e.vy*lead-f.y,e.x+e.vx*lead-f.x),11*DT)}   // at where its rival will be
      S.pt-=DT;if(S.pt<=0){S.ph=2;S.pt=.45;p10snd(m,f,'bark',.8)}
    }else{                                                 // the leap: straight, fast, and over in under half a second
      S.k+=(2.5-S.k)*Math.min(1,DT*16);
      S.pt-=DT;if(S.pt<=0){S.ph=0;S.pt=1.2/f.spdMul}
    }
  },
  fast:f=>f.s.k,
  touch(f){const S=f.s;if(!S.wolf)return 0;S.claw=S.ph===2?2:1;return FIGHTERS.werewolf.dmg*(S.ph===2?1.8:.8)},
  dealt(f,v,dmg,m){
    const S=f.s;
    if(!S.claw){p10snd(m,f,'dagger',.7);return}
    if(S.claw===2&&S.ph===2)S.pt=Math.min(S.pt,.06);       // the leap has landed
    S.claw=0;S.hit=0;
    const an=datan2(v.y-f.y,v.x-f.x),c=dcos(an),s=dsin(an),cx=v.x-c*v.r*.75,cy=v.y-s*v.r*.75;
    for(let k=-1;k<=1;k++)m.events.push({k:'fx',n:'slash',x:cx-s*k*4.5,y:cy+c*k*4.5,dir:an+1.5708,r:v.r*.5,col:'#ffffff',life:.22,i:f.i});
    p10snd(m,f,'slash',.9);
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
      p10snd(m,f,'stone',.8);
    }
    return (dmg-cut)/dmg;
  }};

// Troll: left alone for two seconds it starts to heal, fast, twice a second. Any direct hit stops it for two more.
BEHAVE.troll={
  init(f,m){const S=f.s;S.calm=0;S.hk=.5;S.on=0;S.wait=2-.3*f.sig;S.rate=.042*(1+.5*f.sig)/m.len;S.said=0},
  tick(f,e,m){
    const S=f.s,was=S.on;
    S.calm+=DT;if(S.said>0)S.said-=DT;
    S.on=S.calm>=S.wait&&f.hp>0&&f.hp<f.max-.5?1:0;
    if(!S.on){S.hk=.5;return}
    if(!was&&S.said<=0){S.said=1.5;p10snd(m,f,'heal',.8)}  // its wounds begin to close
    S.hk+=DT;
    if(S.hk>=.5){S.hk-=.5;p10heal(f,f.max*S.rate*.5,m)}
  },
  hurt(f){f.s.calm=0}};

// Sisyphus: boulders. He heaves one up out of the floor in front of him and pushes it along for half a second, slowed
// by its weight and coming round towards where his rival is going; then he lets it go. It keeps rolling: off the
// walls, off the rival (which it hurts and knocks, at most once every 0.6 s), off Sisyphus (whom it does not hurt) and
// off the other boulders. After a while it crumbles.
BEHAVE.sisyphus={
  init(f){const S=f.s;S.rocks=[];S.held=null;S.t=1;S.k=1;S.life=6+1.5*f.sig;S.cap=f.sig>=2?3:2},
  tick(f,e,m,rage){
    const D=FIGHTERS.sisyphus,S=f.s,Q=S.rocks,SP=190;
    if(S.t>0)S.t-=DT;
    S.k+=((S.held?.55:1)-S.k)*Math.min(1,DT*9);
    if(S.held){
      const q=S.held;
      q.t+=DT;q.g=Math.min(1,q.t/.3);
      if(!e.gone){const d=gap(e,f)||1,lead=d/SP*.6;p10steer(f,datan2(e.y+e.vy*lead-f.y,e.x+e.vx*lead-f.x),7*DT)}
      const an=datan2(f.vy,f.vx),c=dcos(an),s=dsin(an),out=f.r+q.r*(.2+.8*q.g);
      q.x=p10clamp(f.x+c*out,q.r);q.y=p10clamp(f.y+s*out,q.r);
      if(q.t>=.5){                                         // let go
        q.vx=c*SP;q.vy=s*SP;q.t=0;q.g=1;Q.push(q);S.held=null;
        p10snd(m,f,'stone',.9,1,q);
      }
    }else if(S.t<=0&&!e.gone&&Q.length<S.cap){
      S.t=D.cd/(1+.15*f.sig)/f.spdMul;
      const an=datan2(f.vy,f.vx);
      S.held={x:p10clamp(f.x+dcos(an)*f.r,12),y:p10clamp(f.y+dsin(an)*f.r,12),vx:0,vy:0,r:12,t:0,cd:0,g:0};
      m.events.push({k:'fx',n:'shards',x:S.held.x,y:S.held.y,num:6,col:'#8d8a84',lo:40,hi:130,i:f.i});
      p10snd(m,f,'rumble',.6,1.3);
    }
    for(let i=0;i<Q.length;i++)for(let j=i+1;j<Q.length;j++){   // two boulders that meet knock each other away
      const a=Q[i],b=Q[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.sqrt(dx*dx+dy*dy)||.01;
      if(d>=a.r+b.r)continue;
      const nx=dx/d,ny=dy/d,ov=(a.r+b.r-d)/2,va=a.vx*nx+a.vy*ny,vb=b.vx*nx+b.vy*ny;
      a.x-=nx*ov;a.y-=ny*ov;b.x+=nx*ov;b.y+=ny*ov;
      if(va-vb<=0)continue;
      a.vx+=(vb-va)*nx;a.vy+=(vb-va)*ny;b.vx+=(va-vb)*nx;b.vy+=(va-vb)*ny;
      for(const q of [a,b]){const sp=Math.sqrt(q.vx*q.vx+q.vy*q.vy);if(sp>1){q.vx*=SP/sp;q.vy*=SP/sp}}   // and both keep rolling
      p10snd(m,f,'knock',.5,.7,a);
    }
    for(let i=Q.length-1;i>=0;i--){
      const q=Q[i];
      q.t+=DT;if(q.cd>0)q.cd-=DT;
      q.x+=q.vx*DT;q.y+=q.vy*DT;
      let wall=0;
      if(q.x<q.r){q.x=q.r;q.vx=Math.abs(q.vx);wall=1}else if(q.x>AW-q.r){q.x=AW-q.r;q.vx=-Math.abs(q.vx);wall=1}
      if(q.y<q.r){q.y=q.r;q.vy=Math.abs(q.vy);wall=1}else if(q.y>AW-q.r){q.y=AW-q.r;q.vy=-Math.abs(q.vy);wall=1}
      if(wall)p10snd(m,f,'knock',.35,.6,q);                // a dull knock off the wall
      p10roll(q,f);
      if(!e.gone&&p10roll(q,e)&&q.cd<=0){
        q.cd=.6;
        m.events.push({k:'fx',n:'shards',x:(q.x+e.x)/2,y:(q.y+e.y)/2,num:4,col:'#a3a5ab',lo:50,hi:150,i:f.i});
        m.hurt(e,D.dmg*f.dmgMul*rage,f);m.knock(e,q,.8);
      }
      q.x=p10clamp(q.x,q.r);q.y=p10clamp(q.y,q.r);
      if(q.t>S.life){
        m.events.push({k:'fx',n:'shards',x:q.x,y:q.y,num:9,col:'#a3a5ab',lo:40,hi:150,i:f.i});
        p10snd(m,f,'stone',.5,1.4,q);
        Q.splice(i,1);
      }
    }
  },
  fast:f=>f.s.k};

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
      p10snd(m,f,'timber',.7,1.3);                         // its roots go down: wood creaking
      return;
    }
    f.x=S.rx;f.y=S.ry;f.kx=0;f.ky=0;                          // held to the spot
    S.grow=S.t<.3?Math.max(0,S.t/.3):Math.min(1,S.grow+DT/.3);   // its roots go down, and come up again just before it walks
    S.hk+=DT;
    if(S.hk>=.5){S.hk-=.5;p10heal(f,f.max*S.heal*.5,m)}
    if(S.t<=0){S.mode=0;S.t=3.2;f.spin/=S.k;p10snd(m,f,'twig',.7)}
  },
  fast:f=>f.s.mode?0:1,
  guard:f=>f.s.mode?.8:1};

// Spirit: possession. Its body never bounces off its rival's: it passes into it. Rested (every few seconds), it takes
// the body: it sinks to the middle of it, the body turns as pale as the Spirit, and the Spirit drives it across the
// arena into a wall. The blow is the wall's. Then it slips out to one side. Between times it only passes through.
// While any part of it is inside the rival it is out of reach. What a body does to anything that touches it (an
// Urchin's spikes) it still does to a spirit passing through, once a pass. A body that cannot be moved (a rooted
// Treant, a frozen fighter) cannot be thrown: the Spirit leaves it after a second with nothing done.
BEHAVE.spirit={
  init(f){const S=f.s;S.cd=1;S.aim=1.2;S.steer=0;S.felt=0;S.in=0;S.t=0;S.hx=1;S.hy=0;S.ox=0;S.oy=0;S.k=1;S.dash=0;S.pale=0},
  tick(f,e,m,rage){
    const D=FIGHTERS.spirit,S=f.s,twin=e.key==='spirit',away=e.gone&&!twin,d=gap(e,f);
    if(S.cd>0)S.cd-=DT;
    if(S.dash>0)S.dash-=DT;
    S.k+=((S.dash>0?1.7:1)-S.k)*Math.min(1,DT*8);
    S.pale=Math.max(0,Math.min(1,S.pale+(S.in?DT/.18:-DT/.3)));     // how far the body is in its grip (for the drawing)
    if(S.in){
      S.t+=DT;f.gone=true;
      if(e.hp<=0||away){S.in=0;S.cd=1;return}
      if(S.t<.2){                                          // it sinks to the middle of the body
        const u=S.t/.2,q=1-u*u*(3-2*u);
        f.x=p10clamp(e.x+S.ox*q,f.r);f.y=p10clamp(e.y+S.oy*q,f.r);
        return;
      }
      f.x=p10clamp(e.x,f.r);f.y=p10clamp(e.y,f.r);
      const wx=e.x<=e.r+.6&&S.hx<-.3?1:e.x>=AW-e.r-.6&&S.hx>.3?-1:0,wy=e.y<=e.r+.6&&S.hy<-.3?1:e.y>=AW-e.r-.6&&S.hy>.3?-1:0;
      if((wx||wy)&&S.t>.3){                                // the wall
        const was=e.gone;
        e.gone=false;                                      // (a spirit thrown by another spirit feels it)
        m.events.push({k:'fx',n:'shards',x:wx?(wx>0?0:AW):e.x,y:wy?(wy>0?0:AW):e.y,num:8,col:'#a8a59c',lo:60,hi:190,i:f.i});
        m.events.push({k:'fx',n:'shake',r:5});
        m.hurt(e,D.dmg*(1+.15*f.sig)*f.dmgMul*rage,f);
        e.gone=was;
        m.push(e,-e.kx*.5,-e.ky*.5);                       // the body has spent itself on the wall
        // and the Spirit slips out along the wall, away from the way the body rebounds
        let tx=-wy,ty=wx,ex=wx,ey=wy;
        if(!(wx&&wy)){
          const ht=S.hx*tx+S.hy*ty,sg=ht>.2?-1:ht<-.2?1:((AW/2-e.x)*tx+(AW/2-e.y)*ty>=0?1:-1);
          ex=wx*.6+tx*sg*.8;ey=wy*.6+ty*sg*.8;
        }
        const el=Math.sqrt(ex*ex+ey*ey)||1;
        f.vx=ex/el*f.speed;f.vy=ey/el*f.speed;
        S.in=0;S.cd=D.cd/(1+.09*f.sig)/f.spdMul;S.dash=.4;S.aim=1.2;S.steer=0;
        return;
      }
      if(S.t>1.2){S.in=0;S.cd=1;S.dash=.3;return}           // a body that will not be thrown
      m.shove(e,S.hx,S.hy,24*Math.min(1,(S.t-.2)/.1));     // its own body carries it off, faster and faster
      return;
    }
    f.gone=!away&&e.hp>0&&d<f.r+e.r+6;
    if(!f.gone)S.felt=0;
    if(f.gone&&d<f.r+e.r-1){
      if(S.cd<=0&&!away&&e.stunT<=0&&!(twin&&e.s.in)){
        // it takes the body, and sends it the way the Spirit was going (or, with a wall too near that way, another)
        const sp=Math.sqrt(f.vx*f.vx+f.vy*f.vy)||1,hx=f.vx/sp,hy=f.vy/sp;
        const C=[[hx,hy],[-hy,hx],[hy,-hx],[-hx,-hy]];
        if(p10room(e.x,e.y,e.r,C[2][0],C[2][1])>p10room(e.x,e.y,e.r,C[1][0],C[1][1])){const q=C[1];C[1]=C[2];C[2]=q}
        let pick=C[0];
        for(const q of C)if(p10room(e.x,e.y,e.r,q[0],q[1])>=50){pick=q;break}
        S.in=1;S.t=0;S.hx=pick[0];S.hy=pick[1];S.ox=f.x-e.x;S.oy=f.y-e.y;
        m.events.push({k:'text',x:e.x,y:e.y-e.r,txt:'Possessed',col:'#dff6fa',i:f.i});
        p10snd(m,f,'wail',1);
        return;
      }
      const H=BEHAVE[e.key];
      if(!twin&&!S.felt&&H&&H.touch&&e.cd<=0&&e.stunT<=0&&f.hp>0){   // the rival's own touch, once a pass, as if the bodies had met
        const hit=H.touch(e,f);
        if(hit>0){S.felt=1;e.cd=FIGHTERS[e.key].cd/e.spdMul;f.gone=false;m.hurt(f,hit*e.dmgMul*rage,e);f.gone=true}
      }
    }
    // rested, it hunts: it comes round after its rival all the time, in a curve; between times it only drifts round now and then
    S.aim-=DT;
    if(S.aim<=0&&!away&&!f.gone){S.aim=1.8/f.spdMul;S.steer=.5}
    if(S.steer>0)S.steer-=DT;
    if(!away&&!f.gone&&(S.cd<=0||S.steer>0))p10steer(f,datan2(e.y-f.y,e.x-f.x),(S.cd<=0?4.5:5.5)*DT);
  },
  fast:f=>f.s.k};

// Skeleton: a hard enough direct hit (8% of the health it has on the first rung) knocks it to pieces. The pieces are
// thrown across the floor away from whoever struck it, bounce, and lie there; it cannot be hurt while it is in pieces.
// Then they slide and hop together where they came to rest, the skull last, and it stands up there and comes back at
// a run. It is never moved from one place to another in an instant: it goes where its bones were knocked.
BEHAVE.skeleton={
  init(f){const S=f.s;S.apart=0;S.T=1.5;S.rush=0;S.cd=0;S.px=f.x;S.py=f.y;S.pa=0;S.ang=f.ang;S.nx=f.x;S.ny=f.y;S.n=0;S.clk=0;S.bones=[]},
  tick(f,e,m,rage){
    const D=FIGHTERS.skeleton,S=f.s,B=S.bones;
    const es=B.length?segs(e):null;
    for(let i=B.length-1;i>=0;i--){                         // a thrown bone
      const q=B[i];
      q.x+=q.vx*DT;q.y+=q.vy*DT;q.t+=DT;
      let done=q.t>1.5;
      if(q.x<0||q.x>AW||q.y<0||q.y>AW){done=true;m.events.push({k:'ping',x:p10clamp(q.x,0),y:p10clamp(q.y,0),i:f.i})}
      if(!done)for(const w of es)if(distPS(q.x,q.y,w[0],w[1],w[2],w[3])<5||(w[4]&&distPS(q.x,q.y,w[7],w[8],w[9],w[10])<w[4]+4)){done=true;m.events.push({k:'parry',x:q.x,y:q.y});break}
      if(!done&&!e.gone&&dhyp(q.x-e.x,q.y-e.y)<e.r+4){done=true;m.hurt(e,q.d*f.dmgMul*rage,f)}
      if(done)B.splice(i,1);
    }
    if(S.cd>0)S.cd-=DT;
    if(S.rush>0)S.rush-=DT;
    if(!(S.apart>0))return;
    S.apart-=DT;
    const el=S.T-S.apart,u=Math.min(1,el/.45),q=1-(1-u)*(1-u);
    f.x=S.px+(S.nx-S.px)*q;f.y=S.py+(S.ny-S.py)*q;f.kx=0;f.ky=0;f.ang=S.ang;   // it goes with its pieces; its sword lies still
    if(S.clk<1&&el>=.78){S.clk=1;p10snd(m,f,'bones',.9)}    // the bones begin to gather
    if(S.clk<2&&el>=S.T-.1){S.clk=2;p10snd(m,f,'knock',.7,1.3)}   // the skull drops on top
    if(S.apart>0)return;
    f.gone=false;S.cd=3-.6*f.sig;S.rush=.8;
    if(e.gone){const a=m.rnd()*6.2832;f.vx=dcos(a)*f.speed;f.vy=dsin(a)*f.speed}else p10aim(f,e,(m.rnd()-.5)*.4);   // and comes straight back
    m.events.push({k:'text',x:f.x,y:f.y-f.r,txt:'Rattle',col:'#f3ecd6',i:f.i});
    if(f.sig>0&&!e.gone){
      const an=datan2(e.y-f.y,e.x-f.x)+(m.rnd()-.5)*.2;
      B.push({x:f.x+dcos(an)*f.r,y:f.y+dsin(an)*f.r,vx:dcos(an)*300,vy:dsin(an)*300,t:0,d:D.dmg*(.4+.3*f.sig)});
      p10snd(m,f,'whoosh',.6);
    }
  },
  // in pieces it does not move; standing up it gathers speed over a fifth of a second, into a short run
  fast(f){const S=f.s;if(S.apart>0)return 0;if(!(S.rush>0))return 1;return Math.min(1,(.8-S.rush)/.2)*(1+.6*Math.min(1,S.rush/.3))},
  hurt(f,src,dmg,m){
    const S=f.s;
    if(S.apart>0||S.cd>0||f.hp<=0||f.gone||dmg<f.max*.08/m.len)return;
    // knocked away from whoever struck it; if a wall is in the way, to one side of that
    const a0=datan2(f.y-src.y,f.x-src.x),lo=f.r+8,hi=AW-f.r-8,TRY=[0,.6,-.6,1.2,-1.2,1.9,-1.9,2.6,-2.6,3.1416];
    let bx=p10clamp(f.x+dcos(a0)*70,lo),by=p10clamp(f.y+dsin(a0)*70,lo);
    for(const k of TRY){
      const x=f.x+dcos(a0+k)*70,y=f.y+dsin(a0+k)*70;
      if(x>=lo&&x<=hi&&y>=lo&&y<=hi){bx=x;by=y;break}
    }
    S.apart=S.T;S.px=f.x;S.py=f.y;S.nx=bx;S.ny=by;S.ang=f.ang;S.clk=0;S.n++;
    S.pa=f.arms.length?f.ang*f.arms[0].rate+f.arms[0].a:0;
    f.kx=0;f.ky=0;f.gone=true;
    m.events.push({k:'fx',n:'shards',x:S.px,y:S.py,num:7,col:'#efe7d0',lo:50,hi:170,i:f.i});
    p10snd(m,f,'bones',1);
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
        p10snd(m,f,'punch',1.1,.75);                       // both hooves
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
      if(!done&&!e.gone&&dhyp(q.x-e.x,q.y-e.y)<e.r+3){done=true;p10snd(m,f,'thorn',.6,1,q);m.hurt(e,D.dmg*.8*f.dmgMul*rage,f)}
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
// rings, no dotted lines, no streaks behind anything that flies. ART is loaded after this file, so the pictures are
// asked for the first time a class is drawn.
const P10={ok:0,TAU:6.2832,ROLL:typeof WeakMap!=='undefined'?new WeakMap():null,FACE:typeof WeakMap!=='undefined'?new WeakMap():null,
  SPIN:typeof WeakMap!=='undefined'?new WeakMap():null,MEM:typeof WeakMap!=='undefined'?new WeakMap():null};
const p10C=Math.cos,p10S=Math.sin;
const p10now=()=>typeof NOW==='number'?NOW:0;
const p10h=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)};
const p10ss=u=>{u=u<0?0:u>1?1:u;return u*u*(3-2*u)};
function p10art(){
  if(P10.ok)return true;
  if(typeof ART==='undefined'||!ART||!ART.ok)return false;
  try{
    if(ART.HELD){ART.HELD.werewolf='knife';ART.HELD.troll='bat'}
    if(ART.use){
      ART.use('hydra',['snake']);ART.use('werewolf',['knife']);ART.use('troll',['bat']);
      ART.use('treant',['bramble','tail']);ART.use('skeleton',['sword1']);ART.use('centaur',['bow','arrow']);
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
// a plain ball of the fighters' own stone at q (x, y), r across its half, rolling as q moves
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
// what the drawing remembers about a fighter from one frame to the next (never anything a fight depends on)
function p10mem(f){
  if(!P10.MEM)return {};
  let q=P10.MEM.get(f);if(!q){q={};P10.MEM.set(f,q)}
  return q;
}
// a number that follows `want` smoothly (rate = how fast, per second), kept for fighter f under a name
function p10ease(f,tag,want,rate){
  const M=p10mem(f),t=p10now(),q=M[tag];
  if(!q||!(t-q.t>=0)||t-q.t>.3){M[tag]={v:want,t};return want}
  q.v+=(want-q.v)*Math.min(1,(t-q.t)*rate);q.t=t;
  return q.v;
}
// The way a fighter is heading, for drawing what it wears: it comes round quickly, not in a single frame (a bounce
// turns a fighter at once, and claws or a bow that jumped with it would flicker).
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
// Real fire: one flame of the film brawl-fx.js makes, `vis` across its half at any stage of burning (the film's frames
// grow as they burn; this keeps the size asked for). cut: only its middle is drawn, that share of it, so a flame laid on
// other flames adds its bright heart and not its dark rim.
const p10fire=()=>typeof FX!=='undefined'&&!!FX.flame&&FX.flame(g,-9999,-9999,1,.5);
function p10flame(x,y,vis,ph,seed,dir,long){
  ph=ph<0?0:ph>.95?.95:ph;
  if(!(vis>.2))return;
  const R0=.26+.74*(1-Math.pow(1-ph,2.4)),r=vis/(R0*.86);
  // long: drawn out that many times along the direction dir, so it is a tongue of flame streaming that way, not a ball
  if(long&&long!==1){g.save();g.translate(x,y);g.rotate(dir);g.scale(long,1);FX.flame(g,0,0,r,ph,seed);g.restore()}
  else FX.flame(g,x,y,r,ph,seed);
}
// a spare canvas laid over the arena exactly as the arena is being drawn now, cleared, to build a picture on before it
// is set down (see the Dragon's cone); null where there is no page to make one
function p10layer(){
  try{
    if(typeof document==='undefined'||!document||!g||!g.getTransform)return null;
    const T=g.getTransform(),sc=Math.min(4,Math.max(.5,Math.hypot(T.a,T.b))),pad=12,W=Math.ceil((AW+pad*2)*sc);
    let cv=P10.cv;
    if(!cv)cv=P10.cv=document.createElement('canvas');
    if(cv.width!==W||cv.height!==W){cv.width=W;cv.height=W}
    const c=cv.getContext('2d');
    if(!c)return null;
    c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.globalAlpha=1;c.clearRect(0,0,W,W);c.setTransform(sc,0,0,sc,pad*sc,pad*sc);
    return {cv,c,pad};
  }catch(err){return null}
}

// The Dragon. Nothing is worn: its fire is all there is to draw.
LOOKS.dragon={
  under(f){                                               // the floor its fire washed over: scorched, and burning for a moment
    const S=f.s,P=S.fire;
    if(!P||!P.length)return;
    const a0=g.globalAlpha,t=p10now();
    g.fillStyle='#120c09';
    for(const q of P){
      const k=Math.min(1,q.t/.15)*Math.min(1,(q.life-q.t)/.3);
      g.globalAlpha=a0*.55*k;g.beginPath();
      for(let j=0;j<7;j++){const a=j/7*P10.TAU+q.sd,r=6*(.65+.6*p10h(j,q.sd));if(j)g.lineTo(q.x+p10C(a)*r,q.y+p10S(a)*r*.8);else g.moveTo(q.x+p10C(a)*r,q.y+p10S(a)*r*.8)}
      g.closePath();g.fill();
    }
    g.globalAlpha=a0;
    if(!p10fire())return;
    for(const q of P){
      const u=q.t/q.life,k=Math.min(1,q.t/.12)*(1-u*u);     // it flares up, then burns down
      for(let j=0;j<4;j++){                                // tongues standing on the floor, each licking up and gone, one after another
        const v=t*2.1+j*.27+q.sd,w=v-Math.floor(v),big=j%2?.8:1.1,hw=(1.8+3.3*k)*big*(1-.3*w),lean=-1.5708+p10S(t*3.3+q.sd+j)*.22;
        p10flame(q.x+(j-1.5)*2.4+p10C(lean)*hw*(1+w),q.y+1.5+p10S(lean)*hw*(1.1+1.5*w),hw,.12+.42*w+.18*u,q.sd+j*2+Math.floor(v)*1.9,lean,2);
      }
    }
  },
  top(f,m){
    const S=f.s;
    if(f.gone||!p10fire())return;
    const t=p10now(),h=S.head,c=p10C(h),s=p10S(h),mx=f.x+c*f.r*.9,my=f.y+s*f.r*.9,e=m&&m.f?m.f[1-f.i]:null;
    if(e&&e.hp>0&&!e.gone&&S.lit>0){                       // its rival, alight for a moment
      const k=Math.min(1,S.lit/.35);
      for(let j=0;j<6;j++){
        const a=j*1.047+p10h(j,e.i+2)*.8,d=e.r*(.3+.55*p10h(j,7)),v=t*1.9+j*.37,w=v-Math.floor(v),hw=(2+2.6*p10h(j,3))*k*(1-.3*w);
        p10flame(e.x+p10C(a)*d,e.y+p10S(a)*d-hw*(1+1.6*w),hw,.2+.5*w,j*2.3+Math.floor(v)*1.3,-1.5708+p10S(t*3+j)*.25,2);
      }
    }
    if(S.in>0){                                            // drawing breath: fire kindles at its mouth and swells
      const k=1-S.in/.45;
      for(let j=2;j>=0;j--){const hw=(1.6+5*k)*(1-.22*j);p10flame(mx+c*hw*(1.1+j*.9),my+s*hw*(1.1+j*.9),hw,.1+.16*j+.05*p10S(t*29+j*1.7),j*2.1+Math.floor(t*14)*1.7,h,1.5)}
      return;
    }
    if(!(S.br>0))return;
    // The cone. Three layers, each a stream of tongues of flame flying out from the mouth, every tongue drawn out along
    // the way it flies: a ragged dark outside that widens and tears apart towards the tip, an orange body, and a
    // white-yellow heart down the middle near the mouth. It shoots out, and it gutters before it stops.
    const L=S.len,el=S.dur-S.br,grow=Math.min(1,el/.2),die=Math.min(1,S.br/.25),reach=L*(.3+.7*grow),F=[];
    const lay=(n,rate,d0,d1,spread,sz,s0,long,p0,p1,salt)=>{
      for(let k=0;k<n;k++){
        const v=t*rate+k/n+salt*.37,cyc=Math.floor(v),u=v-cyc,hw0=1.5+(d0+(d1-d0)*u)*reach*.42,rad=(s0+hw0*sz)*(.5+.5*die);
        const d=Math.max(rad*long*.75,(d0+(d1-d0)*u)*reach),w=(p10h(k+salt*31,cyc)-.5)*2*Math.max(0,hw0*spread-rad*.6),fl=.045*p10S(t*23+k*1.7+salt);
        F.push([salt*10-u,mx+c*d-s*w,my+s*d+c*w,rad,p0+(p1-p0)*u+fl+(1-die)*.3,k*1.7+cyc*2.1+salt,h+w/(d+20)*.9,long]);
      }
    };
    lay(18,1.5,.2,1.04,1.05,.36,2.5,1.5,.4,.9,0);
    lay(16,2.2,.06,.9,.85,.3,2.4,2,.18,.55,1);
    lay(11,3.1,0,.66,.4,.17,2,2.7,.03,.2,2);
    F.sort((a,b)=>a[0]-b[0]);                              // outside first and far end first: the hot heart lies on top
    // Laid one on another as they are, every tongue would show its own dark rim and the fire would look scaly. So the
    // cone is put together on a spare canvas, where an inner tongue only ever makes what is under it hotter (it keeps
    // the brighter of the two, which is not adding light), and the finished fire is set down in the arena in one piece.
    const Y=p10layer(),main=g;
    if(Y)g=Y.c;
    try{
      for(const q of F){if(Y)g.globalCompositeOperation=q[0]<5?'source-over':'lighten';p10flame(q[1],q[2],q[3],q[4],q[5],q[6],q[7])}
    }catch(err){}
    if(Y){g.globalCompositeOperation='source-over';g=main;g.drawImage(Y.cv,-Y.pad,-Y.pad,AW+Y.pad*2,AW+Y.pad*2)}
  },
  amb(f,e,m,dt){
    const S=f.s;
    if(m.over||f.gone||typeof FX==='undefined')return;
    const h=S.head,c=p10C(h),s=p10S(h);
    if(S.in>0&&FX.seek){                                   // the breath it draws: sparks pulled in to its mouth
      for(let n=FX.due(f.i,'p10in',55,dt);n>0;n--){
        const d=f.r+16+Math.random()*34,w=(Math.random()-.5)*d*.9;
        FX.seek(f.x+c*d-s*w,f.y+s*d+c*w,-2,1,Math.random()<.5?'#ffd27a':'#ff9a4a',f.x+c*f.r*.9,f.y+s*f.r*.9,{life:.4,size:1.3,jit:2});
      }
    }
    if(S.br>0&&FX.embers){                                 // embers thrown off the cone
      for(let n=FX.due(f.i,'p10dr',18,dt);n>0;n--){
        const d=f.r+Math.random()*S.len,w=(Math.random()-.5)*d*.6;
        FX.embers(f.x+c*d-s*w,f.y+s*d+c*w,1,Math.random()<.4?'#ffd27a':'#ff8a3a',{life:.45,lo:6,hi:30});
      }
    }
  }};

LOOKS.hydra={
  arm(f,A,x1,y1,x2,y2,an){                                // a head: a snake's neck out of the ball's side; a new one grows out
    const r=f.r,b=r*.84,k=A.born>-1?Math.min(1,Math.max(.2,(p10now()-A.born)/.35)):1,tip=r+A.l*k,c=p10C(an),s=p10S(an);
    if(p10pic('snake',f.x+c*b,f.y+s*b,an,(tip+1.5-b)/1.14,{flip:f.arms.indexOf(A)%2===1,lift:3,wide:1.55,tint:p10tone(f.col||FIGHTERS.hydra.color,.62)}))return;
    g.lineCap='round';g.strokeStyle='#5fae5a';g.lineWidth=3;g.beginPath();g.moveTo(f.x+c*r,f.y+s*r);g.lineTo(f.x+c*tip,f.y+s*tip);g.stroke();
  }};

// One claw: a curved talon, ivory with a dark edge, from its root at (x, y) to its point `len` away along `an`, hooking
// to one side (side = 1 or -1). ink 0 = its shadow.
function p10claw(x,y,an,len,w,side,ink){
  g.save();g.translate(x,y);g.rotate(an);g.scale(1,side);
  g.beginPath();g.moveTo(0,-w*.5);g.quadraticCurveTo(len*.62,-w*.75,len,len*.3);g.quadraticCurveTo(len*.5,w*.2,0,w*.5);g.closePath();
  g.fillStyle=ink?'#efe8d6':'#000';g.fill();
  if(ink){
    g.lineJoin='round';g.strokeStyle='#17120d';g.lineWidth=.6;g.stroke();
    g.fillStyle='#b9ae97';g.beginPath();g.moveTo(len*.2,w*.36);g.quadraticCurveTo(len*.55,w*.2,len*.97,len*.29);g.quadraticCurveTo(len*.6,w*.02,len*.2,w*.12);g.closePath();g.fill();   // its underside, in shade
  }
  g.restore();
}
// The Werewolf. The man carries a knife (the game draws it). The wolf has claws and nothing else: three curved talons on
// each forepaw, at the front of the ball. They draw back as it crouches and reach out as it leaps.
LOOKS.werewolf={
  under(f){                                               // the knife it dropped when it changed: it falls, turns over once and lies there
    const S=f.s,K=S.kn;
    if(!K)return;
    const u=Math.min(1,S.since/.5),q=1-(1-u)*(1-u),hop=Math.sin(Math.min(1,S.since/.4)*Math.PI),an=K.a+K.way*2.4*q;
    p10pic('knife',K.x+p10C(K.a)*13*q,K.y+p10S(K.a)*13*q-hop*3,an,K.l,{lift:1.3+hop*7});
  },
  back(f){
    const S=f.s;
    if(!S.wolf&&!(S.ch>0))return;
    const out=S.wolf?1:p10ss((.55-S.ch)/.5);                // they push out as it changes
    if(!(out>.02))return;
    const h=p10heading(f),r=f.r,x=f.x,y=f.y;
    const ext=p10ease(f,'claw',!S.wolf?1:S.ph===1?.55:S.ph===2?1.3:.85,S.ph===2?22:11),rake=S.hit<.2?p10S(S.hit/.2*Math.PI):0;
    const a0=g.globalAlpha;
    for(let pass=0;pass<2;pass++)for(const s of [-1,1]){     // their shadows on the floor, then the claws
      const pa=h+s*(.58-.14*(ext-1)-.22*rake);            // the two paws come together as it reaches, and rake inwards as they strike
      for(let j=-1;j<=1;j++){
        const a=pa+j*.27,b=r*.8,len=(11+(j===0?2.2:0))*ext*out+r*.2;
        g.globalAlpha=pass?a0:a0*.4;
        p10claw(x+p10C(a)*b+(pass?0:1.9),y+p10S(a)*b+(pass?0:2.3),h+s*(.42-.5*rake)+j*.16,len,5.2,-s,pass);
      }
    }
    g.globalAlpha=a0;
  }};

// A chunk of bare rock seen from above: a block with a flat top and faces sloping away all round, each face a flat
// grey by how squarely it meets the arena's lamp (top left) however the block is turned. A dark edge, a hard shadow.
function p10grey(v){v=Math.round(245*(v<0?0:v>1?1:v));const x=n=>{n=Math.max(0,Math.min(255,n));return (n<16?'0':'')+n.toString(16)};return '#'+x(v+7)+x(v+3)+x(v-3)}
function p10rock(x,y,R,rot,seed,lift){
  const n=8,O=[],I=[],a0=g.globalAlpha,ox=p10C(rot+seed)*R*.1-R*.05,oy=p10S(rot+seed)*R*.1-R*.07;
  for(let k=0;k<n;k++){
    const a=rot+k/n*P10.TAU+(p10h(k,seed)-.5)*.62,ro=R*(.8+.34*p10h(k,seed+3)),ri=ro*(.4+.24*p10h(k,seed+5));
    O.push([x+p10C(a)*ro,y+p10S(a)*ro]);I.push([x+p10C(a)*ri+ox,y+p10S(a)*ri+oy]);
  }
  const path=(P,dx,dy)=>{g.beginPath();for(let k=0;k<P.length;k++){if(k)g.lineTo(P[k][0]+dx,P[k][1]+dy);else g.moveTo(P[k][0]+dx,P[k][1]+dy)}g.closePath()};
  g.lineJoin='round';
  g.globalAlpha=a0*.45;g.fillStyle='#000';path(O,lift*.64,lift*.77);g.fill();
  g.globalAlpha=a0;
  for(let k=0;k<n;k++){
    const j=(k+1)%n,ax=(O[k][0]+O[j][0])/2-x,ay=(O[k][1]+O[j][1])/2-y,d=Math.hypot(ax,ay)||1,lit=(ax*-.64+ay*-.77)/d;
    g.fillStyle=p10grey(.5+.3*lit);
    g.beginPath();g.moveTo(O[k][0],O[k][1]);g.lineTo(O[j][0],O[j][1]);g.lineTo(I[j][0],I[j][1]);g.lineTo(I[k][0],I[k][1]);g.closePath();g.fill();
  }
  g.fillStyle=p10grey(.7);path(I,0,0);g.fill();
  g.strokeStyle='#131416';g.lineWidth=.35;g.globalAlpha=a0*.55;
  path(I,0,0);g.stroke();
  g.beginPath();for(let k=0;k<n;k++){g.moveTo(O[k][0],O[k][1]);g.lineTo(I[k][0],I[k][1])}g.stroke();
  g.globalAlpha=a0*.5;g.fillStyle='#2e2f33';                // two pits in the top face, turning with the block
  for(let k=0;k<2;k++){const a=rot+1.3+k*2.6+p10h(k,seed+9),d=R*.2;g.beginPath();g.arc(x+p10C(a)*d+ox,y+p10S(a)*d+oy,R*.055,0,P10.TAU);g.fill()}
  g.globalAlpha=a0*.7;g.lineWidth=.5;g.beginPath();g.moveTo(I[1][0],I[1][1]);g.lineTo(x+ox+p10C(rot+seed*2)*R*.12,y+oy+p10S(rot+seed*2)*R*.12);g.lineTo((I[4][0]+I[5][0])/2,(I[4][1]+I[5][1])/2);g.stroke();   // a crack across it
  g.globalAlpha=a0;g.lineWidth=.75;path(O,0,0);g.stroke();
}
LOOKS.golem={
  arm(f,A,x1,y1,x2,y2,an){                                // an arm of two blocks of rock: the forearm, set into the ball, and the fist
    const c=p10C(an),s=p10S(an),r=f.r,R=(A.head||6)+1,k=f.arms.indexOf(A),mid=r+(A.l-R)*.2;
    p10rock(f.x+c*mid,f.y+s*mid,R*.74,an+.5,11+k*7,2.6);
    p10rock(x2,y2,R,an,3+k*7,3.4);
  }};

LOOKS.troll={
  amb(f,e,m,dt){                                          // while its wounds are closing: green motes rising off it
    if(m.over||f.gone||!f.s.on)return;
    for(let n=FX.due(f.i,'p10tr',7,dt);n>0;n--){const a=Math.random()*P10.TAU,d=Math.random()*f.r;FX.plus(f.x+p10C(a)*d,f.y+p10S(a)*d,1,'#8be07a')}
  }};

// How far round a rolling thing has turned, as a matrix: it turns about the line across its path, by the distance it
// has gone over its radius, so what is marked on it comes over the top and goes under as it rolls.
function p10spin(q,r){
  if(!P10.SPIN)return null;
  let M=P10.SPIN.get(q);
  if(!M){M={x:q.x,y:q.y,m:[1,0,0,0,1,0,0,0,1]};P10.SPIN.set(q,M)}
  const dx=q.x-M.x,dy=q.y-M.y,d=Math.hypot(dx,dy);M.x=q.x;M.y=q.y;
  if(d>.01&&d<r*2.5){
    const a=d/r,ax=-dy/d,ay=dx/d,c=Math.cos(a),s=Math.sin(a),t=1-c,R=[t*ax*ax+c,t*ax*ay,s*ay,t*ax*ay,t*ay*ay+c,-s*ax,-s*ay,s*ax,c],o=M.m,n=[0,0,0,0,0,0,0,0,0];
    for(let i=0;i<3;i++)for(let j=0;j<3;j++)n[i*3+j]=R[i*3]*o[j]+R[i*3+1]*o[3+j]+R[i*3+2]*o[6+j];
    M.m=n;
  }
  return M.m;
}
// What is cut into a boulder: cracks (each a bent line of three points on its surface) and pits, as directions from
// its middle. Made once.
const P10MARKS=(function(){
  const V=(a,b)=>[Math.cos(a)*Math.cos(b),Math.sin(a)*Math.cos(b),Math.sin(b)],cr=[],pit=[];
  for(let k=0;k<9;k++){
    const a=p10h(k,1)*6.2832,b=Math.asin(p10h(k,2)*2-1),da=.34+.3*p10h(k,3),db=(p10h(k,4)-.5)*.9;
    cr.push([V(a-da,b-db*.5),V(a,b+(p10h(k,5)-.5)*.3),V(a+da,b+db*.5)]);
  }
  for(let k=0;k<10;k++)pit.push(V(p10h(k,7)*6.2832,Math.asin(p10h(k,8)*2-1)));
  return {cr,pit};
})();
function p10boulder(q,r){
  const col='#85878d';
  if(!p10ball(q,col,r)){g.fillStyle=col;g.beginPath();g.arc(q.x,q.y,r,0,P10.TAU);g.fill()}
  const M=p10spin(q,r);if(!M)return;
  const a0=g.globalAlpha,T=v=>[M[0]*v[0]+M[1]*v[1]+M[2]*v[2],M[3]*v[0]+M[4]*v[1]+M[5]*v[2],M[6]*v[0]+M[7]*v[1]+M[8]*v[2]],R=r*.97;
  g.lineCap='round';g.lineJoin='round';
  for(let pass=0;pass<2;pass++){                           // a pale lower lip, then the dark of the crack
    g.strokeStyle=pass?'#232427':'#c9cbd0';g.lineWidth=pass?r*.085:r*.05;g.globalAlpha=a0*(pass?.85:.5);
    const o=pass?0:r*.045;
    g.beginPath();
    for(const C of P10MARKS.cr){
      const A=T(C[0]),B=T(C[1]),D=T(C[2]);
      if(A[2]<.12||B[2]<.12||D[2]<.12)continue;
      g.moveTo(q.x+A[0]*R+o,q.y+A[1]*R+o);g.lineTo(q.x+B[0]*R+o,q.y+B[1]*R+o);g.lineTo(q.x+D[0]*R+o,q.y+D[1]*R+o);
    }
    g.stroke();
  }
  g.fillStyle='#2a2b2f';g.globalAlpha=a0*.75;
  for(const P of P10MARKS.pit){const A=T(P);if(A[2]<.2)continue;g.beginPath();g.arc(q.x+A[0]*R,q.y+A[1]*R,r*.07*A[2],0,P10.TAU);g.fill()}
  g.globalAlpha=a0;
}
LOOKS.sisyphus={
  under(f){                                               // his boulders: bare grey rock, cracked and pitted, rolling
    const S=f.s;
    for(const q of S.rocks)p10boulder(q,q.r);
    const q=S.held;                                        // the one he is pushing: it comes up out of the floor at his front
    if(q)p10boulder(q,q.r*(.3+.7*p10ss(q.g)));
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

// The Spirit. Whatever part of it is inside its rival's body cannot be seen; the rest of it is as solid as ever, so it
// is seen to sink into the body and to slide out of it. A body it has taken turns as pale as the Spirit and wears the
// Spirit's face.
LOOKS.spirit={
  top(f,m){
    const S=f.s;
    if(!m||!m.f||!p10art()||f.hp<=0)return;
    const e=m.f[1-f.i],col=f.col||FIGHTERS.spirit.color;
    if(!e||e.hp<=0)return;
    if(S.pale>.02){                                        // the body it has taken
      let pic=null;
      try{pic=ART.ball('spirit',col,224)}catch(err){}
      if(pic){try{ART.drawBall(g,pic,e.x,e.y,e.r,.9*p10ss(S.pale),false,false)}catch(err){}}
    }
    if(f.gone){
      let pic=null;
      try{pic=ART.pictureOf(f,col)}catch(err){}
      if(!pic)return;
      g.save();
      try{g.beginPath();g.rect(-60,-60,AW+120,AW+120);g.arc(e.x,e.y,e.r*.99,0,P10.TAU,true);g.clip('evenodd');ART.drawBall(g,pic,f.x,f.y,f.r,1,false,true)}catch(err){}
      g.restore();
    }
  }};

// The Skeleton's bones, drawn: hard-edged, bone white with a dark edge, a small hard shadow that parts from a bone as it
// leaves the floor. kind 0 a long bone (size = its length), 1 the ribs on their spine, 2 the skull. h = its height.
function p10piece(kind,x,y,rot,size,h){
  const a0=g.globalAlpha,off=1.1+h*.55,BONE='#efe7d0',EDGE10='#241c14';
  for(let pass=0;pass<3;pass++){                           // its shadow, its dark edge, the bone
    g.save();
    if(pass===0){g.globalAlpha=a0*.42;g.translate(x+.64*off,y+.77*off)}else g.translate(x,y-h*.45);
    g.rotate(rot);
    const sc=1+h*.012,ink=pass===2?BONE:pass?EDGE10:'#000',fat=pass===2?0:pass?.65:.4;
    g.scale(sc,sc);g.fillStyle=ink;g.strokeStyle=ink;g.lineCap='round';g.lineJoin='round';
    if(kind===0){
      const L=size/2;
      g.lineWidth=2.5+fat*2;g.beginPath();g.moveTo(-L+1.8,0);g.lineTo(L-1.8,0);g.stroke();
      for(const sx of [-1,1])for(const sy of [-1,1]){g.beginPath();g.arc(sx*(L-1.5),sy*1.45,1.75+fat,0,P10.TAU);g.fill()}
    }else if(kind===1){
      g.scale(size,size);
      g.lineWidth=1.9+fat*2;g.beginPath();g.moveTo(-5.2,0);g.lineTo(5.6,0);g.stroke();
      g.lineWidth=1.25+fat*2;g.beginPath();
      for(let i=0;i<3;i++)for(const sy of [-1,1]){const bx=-3.6+i*3.4,w=5.6-i*.5;g.moveTo(bx,0);g.quadraticCurveTo(bx+2.4,sy*w*.75,bx-.6,sy*w)}
      g.stroke();
    }else{
      g.scale(size,size);
      g.beginPath();g.ellipse(0,-.9,5+fat,4.6+fat,0,0,P10.TAU);g.fill();
      g.beginPath();g.rect(-2.9-fat,2.2,5.8+fat*2,3.5+fat);g.fill();
      if(pass===2){
        g.fillStyle=EDGE10;
        for(const sx of [-1,1]){g.beginPath();g.ellipse(sx*2.05,-.7,1.35,1.65,sx*.2,0,P10.TAU);g.fill()}
        g.beginPath();g.moveTo(0,1.1);g.lineTo(-.75,2.6);g.lineTo(.75,2.6);g.closePath();g.fill();
        g.strokeStyle=EDGE10;g.lineWidth=.45;g.lineCap='butt';g.beginPath();
        for(const tx of [-1.45,0,1.45]){g.moveTo(tx,3.9);g.lineTo(tx,5.7)}
        g.moveTo(-2.9,3.9);g.lineTo(2.9,3.9);g.stroke();
      }
    }
    g.restore();
  }
  g.globalAlpha=a0;
}
// The pieces: two thigh bones, two shorter bones, the ribs, the skull (and its sword, piece 6). Where piece j is at
// `el` seconds after the blow, as [x, y, turn, height]. Thrown from where it stood, it lands, bounces twice, each
// bounce shorter and lower, and lies; later it slides and hops to its place in the heap, the bones first, the ribs on
// them, the skull last and from highest. to = its place and turn in the heap.
const P10PILE=[[0,4,.62],[0,4,-.62],[-7.5,2.5,1.25],[7.5,2.5,-1.25],[0,3.5,1.5708],[0,-3.4,0]];
const P10KIND=[0,0,0,0,1,2],P10LEN=[18,18,13,13,1.3,1.3];
function p10where(S,j,el,sword){
  const n=S.n*17+j,la=j/7*P10.TAU+p10h(n,1)*1.2+S.n,ld=(j===5?30:15)+12*p10h(n,2);
  const Lx=Math.min(AW-7,Math.max(7,S.nx+p10C(la)*ld)),Ly=Math.min(AW-7,Math.max(7,S.ny+p10S(la)*ld*.85));
  const x0=sword?sword[0]:S.px+(p10h(n,6)-.5)*9,y0=sword?sword[1]:S.py+(p10h(n,7)-.5)*9,r0=sword?sword[2]:p10h(n,3)*P10.TAU,spin=(4+3*p10h(n,4))*(j%2?1:-1);
  const T1=.33+.1*p10h(n,5),T2=.17,T3=.12,H=13+8*p10h(n,8);
  const at=k=>[x0+(Lx-x0)*k,y0+(Ly-y0)*k];
  const start=sword?1.08:j===5?1.14:.8+.07*j,dur=j===5?.3:.25;
  if(el>=start){                                          // gathering
    const to=sword?sword.slice(3):[S.nx+P10PILE[j][0],S.ny+P10PILE[j][1],P10PILE[j][2]];
    const u=p10ss((el-start)/dur),lie=r0+spin,turn=lie+p10way(lie,to[2])*u,hop=j===5?14:j===4?7:3;
    return [Lx+(to[0]-Lx)*u,Ly+(to[1]-Ly)*u,turn,hop*p10S(Math.PI*Math.min(1,(el-start)/dur))];
  }
  if(el<T1){const u=el/T1,p=at(.76*u);return [p[0],p[1],r0+spin*.78*u,H*4*u*(1-u)]}
  if(el<T1+T2){const u=(el-T1)/T2,p=at(.76+.17*u);return [p[0],p[1],r0+spin*(.78+.16*u),H*.3*4*u*(1-u)]}
  if(el<T1+T2+T3){const u=(el-T1-T2)/T3,p=at(.93+.07*u);return [p[0],p[1],r0+spin*(.94+.06*u),H*.09*4*u*(1-u)]}
  return [Lx,Ly,r0+spin,0];
}
// layer 0: what is on the floor; layer 1: what is in the air
function p10heap(f,layer){
  const S=f.s;
  if(!(S.apart>0))return;
  const el=S.T-S.apart,a0=g.globalAlpha,A=f.arms.find(q=>!q.extra);
  g.globalAlpha=1;
  if(A){                                                  // its sword: thrown with the bones, and back in its place before it stands
    const an=S.ang*A.rate+A.a,r=f.r*.9,W=p10where(S,6,el,[S.px+p10C(S.pa)*r,S.py+p10S(S.pa)*r,S.pa,S.nx+p10C(an)*r,S.ny+p10S(an)*r,an]);
    if((W[3]>4?1:0)===layer)p10pic('sword1',W[0],W[1]-W[3]*.45,W[2],A.l+f.r*.1,{lift:1.4+W[3]*.6});
  }
  for(let j=0;j<6;j++){
    const W=p10where(S,j,el);
    if((W[3]>4?1:0)===layer)p10piece(P10KIND[j],W[0],W[1],W[2],P10LEN[j],W[3]);
  }
  if(layer===1&&el>S.T-.16&&p10art()){                     // and it is whole again: the ball comes up through the heap, not all at once
    let pic=null;
    try{pic=ART.pictureOf(f,f.col||FIGHTERS.skeleton.color)}catch(err){}
    if(pic){try{ART.drawBall(g,pic,f.x,f.y,f.r,p10ss((el-(S.T-.16))/.15),false,true)}catch(err){}}
  }
  g.globalAlpha=a0;
}
LOOKS.skeleton={
  under(f){p10heap(f,0)},
  arm(f,A,x1,y1,x2,y2,an){                                // its sword (while it is in pieces the sword lies with them: see p10heap)
    if(f.s.apart>0)return;
    const T=p10art()?ART.strip('sword1'):null,a=g.globalAlpha;
    if(T){ART.drawHeld(g,f.x,f.y,f.r,T,an,A.l,a,f.poison?.36:0);if(typeof resetInk==='function')resetInk(a);return}
    g.lineCap='round';g.strokeStyle='#d7dde2';g.lineWidth=2.2;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();
  },
  top(f){
    p10heap(f,1);
    for(const q of f.s.bones)p10piece(0,q.x,q.y,q.t*17,13,5);   // a bone it threw, turning end over end
  }};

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
  // No tail. Three were tried after the owner's "Tail looks weird" (a tinted cat's tail, a hank of brown hair, fine dark
  // strands): none read plainly as a horse's tail at the size a fight is watched at, so it wears its bow and nothing else.
  over(f){                                                // the bow, across its front
    const h=p10heading(f),r=f.r;
    if(p10pic('bow',f.x+p10C(h)*(r+2.5),f.y+p10S(h)*(r+2.5),h+1.5708,38,{mid:true,ball:f}))return;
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
for(const p10k of ['dragon','hydra','werewolf','golem','troll','sisyphus','treant','spirit','skeleton','centaur']){
  const L=LOOKS[p10k],was=L.under;
  L.under=function(f,m){p10art();if(was)was.call(this,f,m)};
}
