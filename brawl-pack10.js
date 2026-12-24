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
//
// Round 3 (the owner's second review, with sound, 2026-12-11), in their words:
//   Dragon    "Flames shouldn't lock on perfectly like that"
//   Hydra     "Hitting a head sjiuld lke instantly chop it off and spawn another or something, make the mechanic make
//             more sense. Also there's hit sound is weird."
//   Werewolf  "It's bark currently sounds like a puppy"      (its leap is a 'growl' now)
//   Treant    "Doesn't seem like there's a good hitting sound when the branches hit the enemy"
// The other six had no note and are as they were.

// ---------- simulation ----------
// As in brawl-sim.js, dmg is each class's single damage dial and f.sig (0-3) is the level of its own upgrade.
FIGHTERS.dragon  ={name:'Dragon',  color:'#2f9e5b',hp:100,speed:170,spin:0,  dmg:10.47,long:0.012,long3:0.046,cd:.4, arms:[],desc:'Draws breath, then pours out a long cone of fire that leaves the floor burning.',sig:['Inferno','A longer cone of fire that lasts longer, more often'],sfx:{hit:''}};
FIGHTERS.hydra   ={name:'Hydra',   color:'#2d7f9e',hp:100,speed:185,spin:3.8,dmg:14.33,long:-0.065,long3:-0.051,cd:1.5,arms:[],desc:'Knock off one of its heads and two grow in its place. Every head bites on its own.',sig:['Many heads','One more head to start with, and one more at most'],sfx:{hit:'bite'}};
FIGHTERS.werewolf={name:'Werewolf',color:'#6e6a78',hp:100,speed:165,spin:5.5,dmg:15.08,long:-0.038,long3:-0.056,cd:.35,arms:[{a:0,l:20}],desc:'Fights as a man with a knife until it is wounded. Then it changes, and the wolf leaps at a rival that comes in front of it.',sig:['Full moon','Changes sooner, and its claws heal it more'],sfx:{hit:''}};
FIGHTERS.golem   ={name:'Golem',   color:'#8d8f98',hp:85, speed:135,spin:3,  dmg:17.47,long:0.116,long3:0.137,cd:.6, arms:[{a:0,l:22,head:9},{a:Math.PI,l:22,head:9}],desc:'Stone skin: every blow against it loses a fixed amount, so light hits barely scratch it.',sig:['Granite','Shrugs off more'],sfx:{hit:'heavy'}};
FIGHTERS.troll   ={name:'Troll',   color:'#6f9a8a',hp:100,speed:155,spin:3.4,dmg:31.2,long:0.055,long3:0.072,cd:.55,arms:[{a:0,l:32,head:4.5,hs:[.62,0,.868,0]}],desc:'Its wounds close fast, but only while nobody has hit it for two seconds.',sig:['Thick hide','Starts healing sooner, and faster'],sfx:{hit:'heavy'}};
FIGHTERS.sisyphus={name:'Sisyphus',color:'#c79a6b',hp:100,speed:155,spin:0,  dmg:18.55,long:-0.027,long3:0.001,cd:3.2,arms:[],desc:'Heaves up a boulder, pushes it ahead of him and lets it go. It keeps rolling round the arena.',sig:['Rockslide','Boulders roll for longer, and one more at a time'],sfx:{hit:'heavy'}};
FIGHTERS.treant  ={name:'Treant',  color:'#7a5a35',hp:85, speed:160,spin:2.3,dmg:17.34,long:0.038,long3:0.049,cd:.45,arms:[{a:0,l:30},{a:Math.PI,l:30}],desc:'Walks, then takes root: rooted it cannot be moved, heals, and its branches lash faster.',sig:['Deep roots','Heals more and lashes faster while rooted'],sfx:{hit:'branch'}};
FIGHTERS.spirit  ={name:'Spirit',  color:'#bfeaf0',hp:100,speed:185,spin:0,  dmg:23.11,long:0.081,long3:0.111,cd:2,   arms:[],desc:'When its path crosses its rival\'s it passes into the body, carries it off into a wall, and slides out again.',sig:['Poltergeist','Hurls its rival harder, and more often'],sfx:{hit:'slam'}};
FIGHTERS.skeleton={name:'Skeleton',color:'#e6dfc8',hp:100,speed:170,spin:5,  dmg:31.57,long:0.011,long3:0.039,cd:.4, arms:[{a:0,l:34}],desc:'Hit it hard and it is knocked to pieces. Its bones cannot be hurt, and they pull themselves together again.',sig:['Loose bones','Falls apart more often, and throws a bone as it rises'],sfx:{hit:'slash'}};
FIGHTERS.centaur ={name:'Centaur', color:'#a0522d',hp:100,speed:180,spin:0,  dmg:7.95,long:0.019,long3:0.024,cd:.9, arms:[],desc:'Shoots whatever is ahead of it and kicks whatever is behind.',sig:['Gallop','Faster, and shoots faster'],sfx:{hit:'',shot:'loose'}};
ROSTER.push('dragon','hydra','werewolf','golem','troll','sisyphus','treant','spirit','skeleton','centaur');

const p10clamp=(v,r)=>Math.min(AW-r,Math.max(r,v));
// the angle between two directions, 0..PI
function p10turn(a,b){const d=Math.abs(a-b)%6.2832;return d>Math.PI?6.2832-d:d}
// the short way round from direction a to direction b, -PI..PI
function p10way(a,b){let d=(b-a)%6.2832;if(d>Math.PI)d-=6.2832;else if(d<-Math.PI)d+=6.2832;return d}
// (Build 117: nothing in this pack turns a fighter's course any more. The two helpers that did, p10aim and p10steer, are gone.)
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

// Dragon: every three seconds it draws breath (it slows, and its head comes round to the way it has chosen: the
// wind-up), then pours fire that way for a second. Only its head turns: its body keeps the course it was on (Build
// 117, the owner: "I don't like units that defy natural movement"; until then the body was steered after the head). The fire is a cone: it hurts whatever is in it five times a second, and the floor
// it washes over is left burning for a moment, which stings a rival that crosses it.
// Round 3, the owner: "Flames shouldn't lock on perfectly like that". So the fire is aimed once, as the breath is drawn:
// at where its rival will be if it keeps going as it is (p10ahead). After that the cone only sweeps after the rival
// like a hose, at a fixed slow rate (S.sw, a quarter turn in about two seconds): it trails behind anything that runs
// across it, and a rival that turns away after the breath is drawn is missed altogether. One that stands in front, or
// comes straight on, is burnt. Nothing is stuck on its ball: the Dragon is its ball and its fire.
// where e will be in t seconds if nothing turns it but the walls
function p10ahead(e,t){
  const lo=e.r,hi=AW-e.r;let x=e.x+e.vx*t,y=e.y+e.vy*t;
  if(x<lo)x=2*lo-x;else if(x>hi)x=2*hi-x;
  if(y<lo)y=2*lo-y;else if(y>hi)y=2*hi-y;
  return [p10clamp(x,lo),p10clamp(y,lo)];
}
BEHAVE.dragon={
  init(f){const S=f.s;S.t=1.2;S.in=0;S.br=0;S.tk=0;S.head=datan2(f.vy,f.vx);S.len=90+30*f.sig;S.half=.4;S.dur=1+.4*f.sig;S.rest=1.6/(1+.4*f.sig);S.k=1;S.fire=[];S.fk=0;S.lit=0;S.tch=0;S.aim=S.head;S.sw=.75;S.lead=.5},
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
    if(S.in>0||S.br>0){                                    // its head keeps its own line whatever its body does: the body rolls on as it was going
      // drawing breath, the head comes round to the way it chose; breathing, it only sweeps after its rival, slowly
      if(S.in>0||!e.gone){const dw=p10way(S.head,S.in>0?S.aim:datan2(e.y-f.y,e.x-f.x)),mx=(S.in>0?8:S.sw)*DT;S.head+=dw>mx?mx:dw<-mx?-mx:dw}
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
    if(S.t<=0&&!e.gone){                                   // (S.t counts the rest between breaths)
      S.t=S.rest/f.spdMul;S.in=.45;p10snd(m,f,'roar',.9);
      // the one time it aims: from where it will be itself when the breath is drawn (it rolls on meanwhile, slowed)
      const q=p10ahead(e,S.lead),me=p10ahead({x:f.x,y:f.y,vx:f.vx*.45,vy:f.vy*.45,r:f.r},.45);S.aim=datan2(q[1]-me[1],q[0]-me[0]);
    }
  },
  fast:f=>f.s.k,
  touch(f){f.s.tch=1;return FIGHTERS.dragon.dmg*.4},
  dealt(f,v,dmg,m){if(f.s.tch){f.s.tch=0;p10snd(m,f,'thump',.7)}}};

// Hydra. Round 3, the owner (spelling tidied): "Hitting a head should like instantly chop it off and spawn another or
// something, make the mechanic make more sense. Also their hit sound is weird." So it is the legend, and at once:
//   - Its heads are solid things on necks, set evenly round it and turning with it (two to start, one more for each level
//     of its own upgrade). They are not arms in the game's sense: they are kept in f.s.heads and everything about them
//     is done here, so that a rival's weapon cuts a head where the game would have two weapons clash.
//   - Anything of the rival's that strikes a head takes it off, there and then: any part of any of its weapons (every
//     head against every weapon along its whole length, every tick, and at three moments between ticks, so nothing
//     passes through between one tick and the next), or a plain shot (which goes on its way). And any real blow that
//     lands on the Hydra takes the head on the side it came from, if there is one within about forty degrees (see
//     hurt and p10from below): a thrown axe, an arrow, a bullet, a boulder, a mine, lightning, a body that slams it.
//     The head falls to the floor and lies there. The neck draws back into the body, and two heads come out of the
//     same place and grow to full length, the whole thing in under a second. Never more than P10HEADS heads (one more
//     for each level of its own upgrade): at that number one head grows back for one lost.
//   - A head lost costs a little health (S.cost, a hundredth of its health), and that head's bites for the 0.8 s
//     until the new ones are out; and a head is no guard: the blade that took it goes on to the body.
//   - Every head bites on its own (the class's cd, a second and a half, is each head's own), stops on its rival's
//     surface as a weapon does, and snaps at the rival's minions. A head that is drawing back or still growing bites
//     nothing and cannot be cut; nor can a head be cut for S.safe seconds after it has grown.
// Balance (round 3, second pass; measured over 40 fights against each of the 92 other classes). The first build threw
// its rival back with every bite, as a weapon does: with heads all round, nothing whose attack is its body could get
// near it (fifteen classes lost nine fights in ten) and it could do nothing to anything that kept away. So a bite
// does not throw the rival (the Hydra recoils, the rival is only bitten), each head bites less often and harder, a
// head that reaches the body bites before it can be cut, new heads have their moment of safety (a wide weapon kept
// it headless: the Crab), and a snap at a minion is half a bite. A frozen Hydra's heads cannot be cut (nothing of a
// frozen fighter's runs).
// A head is {a, g, cut, cd, bt, fl, safe}: a = where it is round the body (added to f.ang), g = how far out it is (0 to
// 1), cut = it has lost its head and is drawing back, cd = until it can bite again, bt = since it bit, fl = which way
// its neck curves, safe = how much longer it cannot be cut. What hits is what is drawn (see P10SNAKE in the art half): the head is a ball of P10HEAD about its
// middle, with its far edge at the reach S.l; the neck is a line to that middle, P10NECK each side, from where the
// drawn neck leaves the body, which is P10RIM radians round to one side of the head (the neck comes out at a slant).
const P10HEADS=6,P10HEAD=5.2,P10NECK=3.3,P10RIM=.31;
// the least distance between two lines (0 where they cross)
function p10segd(a,b,c,d,e,f,g,h){
  if(segX([a,b,c,d],[e,f,g,h]))return 0;
  return Math.min(distPS(a,b,e,f,g,h),distPS(c,d,e,f,g,h),distPS(e,f,a,b,c,d),distPS(g,h,a,b,c,d));
}
// head h of f, turned by t more: [rim x, rim y, the middle of its head x, y]
function p10neck(f,h,t){
  const an=f.ang+h.a+t,d=f.r+Math.max(0,f.s.l*h.g-P10HEAD),ar=an+(h.fl?P10RIM:-P10RIM);
  return [f.x+dcos(ar)*f.r,f.y+dsin(ar)*f.r,f.x+dcos(an)*d,f.y+dsin(an)*d];
}
// how far that head, turned by t more, is inside v's body (above 0 = inside)
function p10deep(f,h,v,t){
  const N=p10neck(f,h,t);
  return Math.max(v.r+P10NECK-distPS(v.x,v.y,N[0],N[1],N[2],N[3]),v.r+P10HEAD-dhyp(v.x-N[2],v.y-N[3]));
}
// is the weapon w (a row of segs(): its line, and its thick end if it has one) touching the neck or head N?
function p10cut(N,w){
  if(p10segd(N[0],N[1],N[2],N[3],w[0],w[1],w[2],w[3])<P10NECK+WEAPON_HALF||distPS(N[2],N[3],w[0],w[1],w[2],w[3])<P10HEAD+WEAPON_HALF)return true;
  return !!w[4]&&(p10segd(N[0],N[1],N[2],N[3],w[7],w[8],w[9],w[10])<P10NECK+w[4]||distPS(N[2],N[3],w[7],w[8],w[9],w[10])<P10HEAD+w[4]);
}
// is the thing at (x, y), q across its half, touching the neck or head N?
const p10on=(N,x,y,q)=>distPS(x,y,N[0],N[1],N[2],N[3])<q+P10NECK||dhyp(x-N[2],y-N[3])<q+P10HEAD;
// it has more heads: they crowd each other and turn slower
function p10crowd(f){const k=1.1-.05*Math.min(6,f.s.heads.length);f.spin*=k/(f.s.sk||1);f.s.sk=k}
// head h of f comes off: (sx, sy) is the way whatever took it was going, n the sound of it
function p10chop(f,h,m,sx,sy,n){
  const S=f.s,N=p10neck(f,h,0),an=f.ang+h.a,c=dcos(an),s=dsin(an),sp=dhyp(sx,sy)||1,cap=Math.min(1,170/sp),tw=f.dir*f.spin*f.spdMul*(f.r+S.l)*.35;
  h.cut=1;h.N=null;S.cuts++;S.cutT=m.t;
  const pay=Math.min(S.cost,f.hp-1);                       // a head lost is a little health lost (never its last)
  if(pay>0){f.hp-=pay;m.events.push({k:'text',x:N[2],y:N[3]-6,txt:'-'+Math.max(1,Math.round(pay)),col:'#ff5a4f',i:f.i})}
  S.lost.push({x:N[2],y:N[3],vx:sx*cap*.55+c*45-s*tw,vy:sy*cap*.55+s*45+c*tw,rot:an,vr:(m.rnd()<.5?-1:1)*(7+5*m.rnd()),t:0,fl:h.fl});
  if(S.lost.length>8)S.lost.shift();
  m.events.push({k:'fx',n:'drops',x:N[2]-c*P10HEAD,y:N[3]-s*P10HEAD,num:5,col:'#1d5a4a',dir:an,spread:1.6,lo:20,hi:80,i:f.i});
  p10snd(m,f,n,n==='slash'?.9:.7,1,{x:N[2],y:N[3]});
}
// Which way a blow that src has just landed on f came from. The game does not say where a blow lands, so: the nearest
// thing of src's that is at the Hydra (within reach of its heads): anything with a place that src keeps in a list of
// its own (thrown axes, arrows, bullets, boulders, mines, burning floor), its plain shots, its minions. With nothing
// there, src itself. Only the fighters' own state is read, so it is the same on every device.
function p10from(f,src,m){
  let bx=src.x,by=src.y,bd=f.r+f.s.l+8;
  const see=q=>{
    if(!q||typeof q!=='object'||!(q.x-q.x===0)||!(q.y-q.y===0))return;
    const d=dhyp(q.x-f.x,q.y-f.y);
    if(d<bd&&d>3){bd=d;bx=q.x;by=q.y}
  };
  if(src.s)for(const k in src.s){const A=src.s[k];if(Array.isArray(A))for(const q of A)see(q)}
  for(const q of m.bullets)if(q.own===src.i)see(q);
  for(const q of m.minions)if(q.own===src.i)see(q);
  return datan2(by-f.y,bx-f.x);
}
BEHAVE.hydra={
  init(f,m){
    const S=f.s,n=2+f.sig;S.max=P10HEADS+f.sig;
    S.l=30*(1+.3*((f.p&&f.p.reach)||0));S.heads=[];S.lost=[];S.pw=null;S.sk=1;S.cuts=0;S.said=0;S.gap=0;S.cutT=-9;
    S.safe=1.5;                                            // a head just grown cannot be cut for this long (or a wide weapon would keep it headless)
    S.win=.65;S.lim=1;S.blowT=-9;                          // a blow takes the head within this of a radian of the side it came from, not more than one a second
    S.cost=f.max*.01/m.len;                                // what a lost head costs it (its health on the first rung: a long fight has more cuts in it, not dearer ones)
    for(let k=0;k<n;k++)S.heads.push({a:k/n*6.2832,g:1,cut:0,cd:0,bt:9,fl:k%2,N:null,safe:0});
    p10crowd(f);
  },
  tick(f,e,m,rage){
    const D=FIGHTERS.hydra,S=f.s,H=S.heads,Q=S.lost;
    // heads that have come off: they fly, land, slide to rest and lie there a while
    for(let i=Q.length-1;i>=0;i--){
      const q=Q[i];
      q.t+=DT;q.x+=q.vx*DT;q.y+=q.vy*DT;q.rot+=q.vr*DT;
      const k=q.t<.32?.985:.9;q.vx*=k;q.vy*=k;q.vr*=k;       // in the air it keeps its speed; on the floor it soon stops
      if(q.x<5){q.x=5;q.vx=Math.abs(q.vx)}else if(q.x>AW-5){q.x=AW-5;q.vx=-Math.abs(q.vx)}
      if(q.y<5){q.y=5;q.vy=Math.abs(q.vy)}else if(q.y>AW-5){q.y=AW-5;q.vy=-Math.abs(q.vy)}
      if(q.t>2.6)Q.splice(i,1);
    }
    // necks draw back and grow out; a neck that is right back in splits in two
    for(let i=H.length-1;i>=0;i--){
      const h=H[i];
      if(h.cd>0)h.cd-=DT;
      if(h.safe>0)h.safe-=DT;
      h.bt+=DT;
      if(h.cut){
        h.g-=DT/.22;
        if(h.g>0)continue;
        h.g=0;h.cut=0;h.N=null;
        if(H.length<S.max){
          // the two come out side by side, never past a neighbour (the heads stay in their order round the body)
          let dp=(h.a-H[(i+H.length-1)%H.length].a)%6.2832,dq=(H[(i+1)%H.length].a-h.a)%6.2832;if(dp<=0)dp+=6.2832;if(dq<=0)dq+=6.2832;
          const a=h.a;
          h.a=a-Math.min(.15,dp*.35);H.splice(i+1,0,{a:a+Math.min(.15,dq*.35),g:0,cut:0,cd:0,bt:9,fl:1-h.fl,N:null,safe:0});
          p10crowd(f);
          if(!S.said){S.said=1;m.events.push({k:'text',x:f.x,y:f.y-f.r,txt:'Two grow back',col:'#bfe8f5',i:f.i})}   // said once: after that it is plain to see
          p10snd(m,f,'roar',.6,1.5);                       // a smaller beast than the Dragon: the same roar, higher
        }
      }else if(h.g<1){h.g=Math.min(1,h.g+DT/.58);if(h.g>=1)h.safe=S.safe}   // a new head cannot be cut at once
    }
    // they make room for each other round the body: each head moves towards the middle of the gap between its neighbours
    if(H.length>1){
      const mv=[];
      for(let i=0;i<H.length;i++){
        const a=H[i].a,p=H[(i+H.length-1)%H.length].a,q=H[(i+1)%H.length].a;
        let dp=(a-p)%6.2832,dq=(q-a)%6.2832;if(dp<=0)dp+=6.2832;if(dq<=0)dq+=6.2832;
        if(H.length===2)dq=6.2832-dp;
        const w=(dq-dp)*.5*2.4*DT,mx=Math.min(1.5*DT,Math.min(dp,dq)*.4);
        mv.push(w>mx?mx:w<-mx?-mx:w);
      }
      for(let i=0;i<H.length;i++)H[i].a+=mv[i];
    }
    // The rival's weapons, now and as they were a tick ago. Since this was last run the rival has moved (P to W) and
    // then the Hydra has (a head from N0 to N), so a head is tested at four moments: with the weapon half way and all
    // the way to where it is now, and then with the head half way and all the way to where it is now.
    const W=e.gone?[]:segs(e),P=S.pw&&S.pw.length===W.length?S.pw:null,B=m.bullets;
    S.pw=W;
    if(S.gap>0)S.gap-=DT;
    let bit=S.gap>0;                                       // two heads that reach it together bite one after the other, not as one
    for(const h of H){
      if(h.cut||h.g<.4)continue;
      // The rival's body first: a head stops on its surface (the whole Hydra is turned back, as a weapon is), and bites
      // if it can. A head that reaches the body through a rival's weapons gets its bite in before it is cut.
      if(!e.gone&&p10deep(f,h,e,0)>0){
        const a0=f.ang+h.a,cr=dcos(a0)*(e.y-f.y)-dsin(a0)*(e.x-f.x),way=cr>0?-1:cr<0?1:-f.dir;
        let lo=0,hi=0;
        for(let t=.05;t<2;t*=2){if(p10deep(f,h,e,way*t)<=0){hi=t;break}lo=t}
        if(hi){
          for(let i=0;i<7;i++){const mid=(lo+hi)/2;if(p10deep(f,h,e,way*mid)<=0)hi=mid;else lo=mid}
          f.ang+=way*hi;
        }
        if(!bit&&h.g>=1&&h.cd<=0&&f.cd<=0){              // (f.cd is the game's own: nothing here sets it, but a rival that jams weapons does)
          const dx=e.x-f.x,dy=e.y-f.y,d=Math.sqrt(dx*dx+dy*dy)||1,heavy=Math.min(1.6,.7+D.dmg/40);
          h.cd=D.cd/f.spdMul;h.bt=0;f.dir*=-1;bit=true;S.gap=.15;
          m.hurt(e,D.dmg*f.dmgMul*rage,f);
          m.shove(f,-dx/d,-dy/d,KICK*.3*heavy);             // the Hydra recoils; its rival is bitten, not thrown (see the note on balance above)
        }
      }
      if(h.g<1||h.cut)continue;
      const N0=h.N,N=p10neck(f,h,0);
      if(!(h.safe>0)){                                     // has anything struck it? (a head just grown is let be: see S.safe)
        let by=null,sx=0,sy=0;
        for(let k=0;k<W.length&&!by;k++){
          const w=W[k],p=P?P[k]:null;
          let sweep=!!(p&&N0);                              // (not across a jump: a rival that was moved somewhere at a stroke)
          if(sweep)for(const j of [0,1,2,3])if(Math.abs(w[j]-p[j])>30)sweep=false;
          if(!sweep){if(p10cut(N,w))by=w}
          else for(let u=0;u<4&&!by;u++){
            const kw=u<1?.5:1,kn=u<2?0:u<3?.5:1;
            if(p10cut(N.map((v,j)=>N0[j]+(v-N0[j])*kn),w.map((v,j)=>j<4||j>6?p[j]+(v-p[j])*kw:v)))by=w;
          }
          if(by&&p){sx=(w[2]-p[2])/DT;sy=(w[3]-p[3])/DT}     // the way the blade was going
        }
        let shot=false;                                    // a shot takes a head off and goes on (were it spent, heads would be a shield that grows)
        if(!by)for(const q of B)if(q.own!==f.i&&p10on(N,q.x,q.y,3)){by=q;shot=true;sx=q.vx*.4;sy=q.vy*.4;break}
        if(by){p10chop(f,h,m,sx,sy,shot?'punch':'slash');continue}   // off it comes
      }
      // it snaps at a minion (half a bite's worth: six heads would otherwise eat every swarm), and that is that head's bite for now
      if(h.cd<=0)for(const q of m.minions)if(q.own!==f.i&&!(q.icd>0)&&p10on(N,q.x,q.y,q.r)){q.hp-=D.dmg*.5;q.icd=.3;h.cd=D.cd/f.spdMul;h.bt=0;break}
    }
    for(const h of H)h.N=h.cut||h.g<1?null:p10neck(f,h,0);   // where each grown head is left, for the next tick's test
  },
  // When a real blow lands on the Hydra (this is not called for poison, thorns or other damage that is not a hit).
  // A weapon that has been stopped on the body's surface (the game turns it back to rest there, after the Hydra's own
  // tick) may now be lying across a neck: it cuts it. Otherwise the blow takes the head on the side it came from: the
  // nearest head that can be cut within S.win of a radian of that way (p10from: the thrown axe, arrow, bullet, boulder,
  // mine, bee or patch of fire that is at the Hydra; with none there, the rival itself, which is right for its body,
  // its lightning and anything else it sends straight across). A blow from a side with no head is a blow to the body
  // and nothing more. Not more than one head for one blow, and none if a head was cut this instant by what flew into it.
  hurt(f,src,dmg,m){
    const S=f.s;
    if(f.hp<=0)return;
    let n=0;
    for(const w of segs(src))for(const h of S.heads)if(!h.cut&&h.g>=1&&!(h.safe>0)&&p10cut(p10neck(f,h,0),w)){p10chop(f,h,m,0,0,'slash');n++}
    if(n||m.t-S.cutT<.1||m.t-S.blowT<S.lim)return;
    const to=p10from(f,src,m),near=gap(src,f)<f.r+src.r+3;let best=null,bd=near?S.win+.2:S.win;   // (a head that rests against a body that slams it is a little further round)
    for(const h of S.heads)if(!h.cut&&h.g>=1&&!(h.safe>0)){const d=p10turn(f.ang+h.a,to);if(d<bd){bd=d;best=h}}
    if(best){p10chop(f,best,m,-dcos(to)*120,-dsin(to)*120,'slash');S.blowT=m.t}
  }};

// Werewolf: a man with a knife until its health falls to six tenths. Then, once, it changes: the knife falls, it howls,
// its claws push out and its coat darkens, and it rolls on all the while. The wolf never turns itself (Build 117, the
// owner: "I don't like units that defy natural movement like it's weird when they start drifting or moving towards
// the rival autonomously"; until then it stopped dead to change, and crouched, came round to face its rival and leapt
// straight at it). It runs and bounces like anything else, and when its rival is ahead of it, on the line it is
// already running, it gathers itself (a fifth of a second, slowed, claws drawn back) and leaps: a burst of speed along
// its OWN course. Its touch is claws, twice as deep in a leap, and the claws feed it.
// Is the rival ahead? Where the wolf will be when it springs, where the rival will be when the leap gets there (if
// nothing turns it but the walls), and whether that is on the wolf's line, near enough to hit, with no wall first.
function p10sees(f,e){
  const sp=dhyp(f.vx,f.vy)||1,hx=f.vx/sp,hy=f.vy/sp,x=f.x+hx*f.speed*.14,y=f.y+hy*f.speed*.14,V=f.speed*2.3;
  let q=[e.x,e.y];
  for(let n=0;n<2;n++)q=p10ahead(e,.2+Math.max(0,dhyp(q[0]-x,q[1]-y)-f.r-e.r)/V);
  const dx=q[0]-x,dy=q[1]-y,al=dx*hx+dy*hy,ac=Math.abs(dx*hy-dy*hx);
  return al>0&&al<V*.5+f.r+e.r&&ac<(f.r+e.r)*1.05&&p10room(x,y,f.r,hx,hy)>al-f.r-e.r;
}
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
    if(S.ch>0){                                            // the change: it comes over it as it rolls on
      S.ch-=DT;
      S.k+=(1-S.k)*Math.min(1,DT*6);
      f.col=p10tone(S.col,-.42*Math.round((1-Math.max(0,S.ch)/.8)*6)/6);      // its coat darkens (only how it looks)
      if(!S.howl&&S.ch<=.5){
        S.howl=1;
        m.events.push({k:'text',x:f.x,y:f.y-f.r,txt:'The change',col:'#e8e4f2',big:true,i:f.i});
        m.events.push({k:'fx',n:'shake',r:4});
        p10snd(m,f,'howl',1);
      }
      if(S.ch<=0){S.wolf=1;S.ph=0;S.pt=.25}
      return;
    }
    if(S.ph===0){                                          // running: rested, it watches for its rival to come in front of it
      S.k+=(1.15-S.k)*Math.min(1,DT*6);
      S.pt-=DT;if(S.pt<=0&&!e.gone&&e.hp>0&&p10sees(f,e)){S.ph=1;S.pt=.2}
    }else if(S.ph===1){                                    // it gathers itself: slower for a moment, claws drawn back, the same course
      S.k+=(.6-S.k)*Math.min(1,DT*12);
      S.pt-=DT;if(S.pt<=0){S.ph=2;S.pt=.5;p10snd(m,f,'growl',.9)}
    }else{                                                 // the leap: the way it was already going, fast, and over in half a second
      S.k+=(2.5-S.k)*Math.min(1,DT*16);
      S.pt-=DT;if(S.pt<=0){S.ph=0;S.pt=.6/f.spdMul}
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
// by its weight; then he lets it go, ahead of him. He does not turn to aim it (Build 117, the owner: "I don't like
// units that defy natural movement"; until then he came round towards where his rival was going while he pushed):
// rested, he waits for the rival to be somewhere in front of him before he heaves one up (a second and a bit at
// most, then he heaves it anyway), and he leans the boulder, not himself, towards a rival that is nearly ahead. It keeps rolling: off the walls, off the rival (which it hurts
// and knocks, at most once every 0.6 s), off Sisyphus (whom it does not hurt) and off the other boulders. After a
// while it crumbles. The boulder he pushes is at his front (q.a): when a wall or a blow turns him it comes round to
// his new front quickly, not in a step, and he lets go only once it is there.
// Is the rival in front of him? Where he will be when he lets a boulder go (half a second on, slowed by its weight),
// where the rival will be when the boulder gets there (if nothing turns it but the walls), and whether that is within
// tol radians of the way he is going.
function p10lined(f,e,hd,SP,tol){
  const c=dcos(hd),s=dsin(hd),x=f.x+c*f.speed*.3,y=f.y+s*f.speed*.3;
  let q=[e.x,e.y];
  for(let n=0;n<2;n++)q=p10ahead(e,.5+dhyp(q[0]-x,q[1]-y)/SP);
  return p10turn(hd,datan2(q[1]-y,q[0]-x))<tol;
}
BEHAVE.sisyphus={
  init(f){const S=f.s;S.rocks=[];S.held=null;S.t=1;S.k=1;S.life=6+1.5*f.sig;S.cap=f.sig>=2?3:2},
  tick(f,e,m,rage){
    const D=FIGHTERS.sisyphus,S=f.s,Q=S.rocks,SP=190;
    if(!S.held&&S.t>-9)S.t-=DT;
    S.k+=((S.held?.55:1)-S.k)*Math.min(1,DT*9);
    const hd=datan2(f.vy,f.vx);
    if(S.held){
      const q=S.held;
      q.t+=DT;q.g=Math.min(1,q.t/.3);
      // It stays at his front. He does not turn, but he can lean the boulder: a rival that is within about fifty
      // degrees of straight ahead gets it rolled at where it is going (no more than 35 degrees off his own course).
      let to=hd;
      if(!e.gone){const L=dhyp(e.x-q.x,e.y-q.y)/SP*.7,w=p10way(hd,datan2(e.y+e.vy*L-f.y,e.x+e.vx*L-f.x));if(w>-.9&&w<.9)to=hd+(w>.6?.6:w<-.6?-.6:w)}
      const w=p10way(q.a,to),mx=14*DT;q.a+=w>mx?mx:w<-mx?-mx:w;
      const c=dcos(q.a),s=dsin(q.a),out=f.r+q.r*(.2+.8*q.g);
      q.x=p10clamp(f.x+c*out,q.r);q.y=p10clamp(f.y+s*out,q.r);
      if(q.t>=.5&&p10turn(q.a,to)<.3){                      // let go: the way it lies from him
        q.vx=c*SP;q.vy=s*SP;q.t=0;q.g=1;Q.push(q);S.held=null;
        p10snd(m,f,'stone',.9,1,q);
      }
    }else if(S.t<=0&&!e.gone&&Q.length<S.cap&&(S.t<-1.2||p10lined(f,e,hd,SP,S.t<-.6?.6:.3))){
      S.t=D.cd/(1+.15*f.sig)/f.spdMul;
      const an=hd;
      S.held={x:p10clamp(f.x+dcos(an)*f.r,12),y:p10clamp(f.y+dsin(an)*f.r,12),vx:0,vy:0,r:12,t:0,cd:0,g:0,a:an};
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
// Round 3, the owner: "Doesn't seem like there's a good hitting sound when the branches hit the enemy". Its blows are
// 'branch' now (a heavy wooden blow, the row's sfx.hit: every branch that lands is a hit of the game's own, so each
// has its sound; nothing else of the Treant's hurts). The creak of its roots going down and the snap as they come up
// (about six of each in a fight, against eight blows) were as loud as the blows and the creak is a long one, lasting
// through most of the time it stands rooted, which is when it hits most: both are much quieter now.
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
      p10snd(m,f,'timber',.4,1.3);                         // its roots go down: wood creaking, quietly (the blows must be heard over it)
      return;
    }
    f.x=S.rx;f.y=S.ry;f.kx=0;f.ky=0;                          // held to the spot
    S.grow=S.t<.3?Math.max(0,S.t/.3):Math.min(1,S.grow+DT/.3);   // its roots go down, and come up again just before it walks
    S.hk+=DT;
    if(S.hk>=.5){S.hk-=.5;p10heal(f,f.max*S.heal*.5,m)}
    if(S.t<=0){S.mode=0;S.t=3.2;f.spin/=S.k;p10snd(m,f,'twig',.35)}
  },
  fast:f=>f.s.mode?0:1,
  guard:f=>f.s.mode?.8:1};

// Spirit: possession. Its body never bounces off its rival's: it passes into it. Rested (two seconds), the
// next time their paths cross it takes the body: it sinks to the middle of it, the body turns as pale as the Spirit,
// and the Spirit carries it on the way the Spirit was going, into a wall. The blow is the wall's. There the Spirit
// lets go: it comes off the wall as a ball would, and the two bodies, in the same place, spring apart along the wall
// as two balls that meet do. Between times it only passes through.
// It never steers (Build 117, the owner: "I don't like units that defy natural movement like it's weird when they
// start drifting or moving towards the rival autonomously"; until then it came round after its rival in a curve
// whenever it was rested, and chose the way it threw the body and the way it left). It meets its rival only as any
// two bouncing balls meet, so its rest is shorter than it was.
// While any part of it is inside the rival it is out of reach. What a body does to anything that touches it (an
// Urchin's spikes) it still does to a spirit passing through, once a pass. A body that cannot be moved (a rooted
// Treant, a frozen fighter) cannot be thrown: the Spirit leaves it after a second with nothing done.
BEHAVE.spirit={
  init(f){const S=f.s;S.cd=1;S.felt=0;S.in=0;S.t=0;S.hx=1;S.hy=0;S.ox=0;S.oy=0;S.k=1;S.dash=0;S.pale=0},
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
        // And the Spirit lets go. It was going that way too, so it comes off the wall as a ball does; and it is a
        // body again in the same place as its rival's, so the two spring apart as two balls that meet do: sideways,
        // along the wall, the Spirit to the side it was already going (K10 of its speed) and the body to the other.
        if(wx)f.vx=wx*Math.abs(f.vx);if(wy)f.vy=wy*Math.abs(f.vy);
        {
          const sp=Math.sqrt(f.vx*f.vx+f.vy*f.vy)||1,ux=f.vx/sp,uy=f.vy/sp;
          let tx=wx&&wy?-uy:-wy,ty=wx&&wy?ux:wx;
          const ht=ux*tx+uy*ty,sg=ht>.15?1:ht<-.15?-1:(AW/2-e.x)*tx+(AW/2-e.y)*ty>=0?1:-1;
          tx*=sg;ty*=sg;
          const nx=ux+tx*.8,ny=uy+ty*.8,nl=Math.sqrt(nx*nx+ny*ny)||1;
          f.vx=nx/nl*f.speed;f.vy=ny/nl*f.speed;
          m.shove(e,-tx,-ty,KICK*.6);
        }
        S.in=0;S.cd=D.cd/(1+.09*f.sig)/f.spdMul;S.dash=.4;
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
        // it takes the body, and carries it on the way the Spirit was going
        const sp=Math.sqrt(f.vx*f.vx+f.vy*f.vy)||1;
        S.in=1;S.t=0;S.hx=f.vx/sp;S.hy=f.vy/sp;S.ox=f.x-e.x;S.oy=f.y-e.y;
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
  },
  fast:f=>f.s.k};

// Skeleton: a hard enough direct hit (8% of the health it has on the first rung) knocks it to pieces. The pieces are
// thrown across the floor away from whoever struck it, bounce, and lie there; it cannot be hurt while it is in pieces.
// Then they slide and hop together where they came to rest, the skull last, and it stands up there and goes on the
// way the blow sent it, gathering speed over a fifth of a second. It is never turned towards its rival (Build 117, the
// owner: "I don't like units that defy natural movement"; until then it stood up aimed straight at its rival and came
// back at a run). It is never moved from one place to another in an instant: it goes where its bones were knocked.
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
    f.gone=false;S.cd=3-.6*f.sig;S.rush=.2;               // and goes on the way it was knocked (its course is as the blow left it)
    m.events.push({k:'text',x:f.x,y:f.y-f.r,txt:'Rattle',col:'#f3ecd6',i:f.i});
    if(f.sig>0&&!e.gone){
      const an=datan2(e.y-f.y,e.x-f.x)+(m.rnd()-.5)*.2;
      B.push({x:f.x+dcos(an)*f.r,y:f.y+dsin(an)*f.r,vx:dcos(an)*300,vy:dsin(an)*300,t:0,d:D.dmg*(.4+.3*f.sig)});
      p10snd(m,f,'whoosh',.6);
    }
  },
  // in pieces it does not move; standing up it gathers speed over a fifth of a second
  fast(f){const S=f.s;if(S.apart>0)return 0;if(!(S.rush>0))return 1;return Math.max(0,1-S.rush/.2)},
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

// Centaur: it faces the way it runs. Whatever is ahead gets an arrow (anywhere within about fifty degrees each side
// of its course); whatever is close behind gets both hooves. It bounces off a wall as a ball does (Build 117, the owner:
// "I don't like units that defy natural movement"; until then it left a wall aimed at its rival, and shot only at
// what was within 35 degrees of straight ahead).
BEHAVE.centaur={
  init(f,m){
    const S=f.s;
    S.arrows=[];S.marks=[];S.t=.8;S.kick=0;S.said=0;S.kt=9;S.head=datan2(f.vy,f.vx);S.rate=1+.5*f.sig;
    if(f.sig){f.speed*=1+.08*f.sig;m.renorm(f)}
  },
  tick(f,e,m,rage){
    const D=FIGHTERS.centaur,S=f.s,Q=S.arrows,M=S.marks;
    S.head=datan2(f.vy,f.vx);S.kt+=DT;
    if(S.kick>0)S.kick-=DT;
    if(S.said>0)S.said-=DT;
    for(let i=M.length-1;i>=0;i--){M[i].t+=DT;if(M[i].t>1.3)M.splice(i,1)}
    S.t-=DT;
    if(!e.gone){
      const dx=e.x-f.x,dy=e.y-f.y,d=dhyp(dx,dy)||1,to=datan2(dy,dx),off=p10turn(S.head,to);
      if(S.t<=0&&off<.9){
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

// The Hydra's heads are the snake picture (a neck seen from above, its head at the far end), in the Hydra's own colour
// made pale. The picture's head lies to one side of its length, so each is turned a little to bring the middle of the
// head on to the line the rules use (P10SNAKE: where the middle of the head and the back of the head are in the picture,
// in its own lengths, and how far it is turned). A neck grows by sliding out of the body, head first, and a neck that
// has lost its head slides back in: nothing is stretched.
// The picture's own end is set deep in the body (P10SNAKE.base of the way out from the middle), so what shows is the
// last, straighter half of the neck and a head big enough to count from across the arena.
// A head comes off with a short length of neck (from P10SNAKE.at pixels along the picture), so that what falls is
// plainly a snake's head and not a pale ball.
const P10SNAKE={hx:1.018,hy:.189,off:.1836,len:1.035,neck:.718,ny:.103,at:70,wide:1.55,base:.3};
function p10necks(f){
  const S=f.s,r=f.r,b=r*P10SNAKE.base,D=r+S.l-P10HEAD-b,L=D/P10SNAKE.len,tint=p10tone(f.col||FIGHTERS.hydra.color,.62),a0=g.globalAlpha;
  for(const h of S.heads){
    if(!(h.g>.03))continue;
    const an=f.ang+h.a,c=p10C(an),s=p10S(an),sg=h.fl?1:-1,pa=an+sg*P10SNAKE.off;
    const back=h.bt<.2?3.5*p10S(h.bt/.2*Math.PI):0,o=b-S.l*(1-h.g)-back,ox=f.x+c*o,oy=f.y+s*o;   // a head that has just bitten draws back a little, and returns
    g.save();g.translate(f.x,f.y);g.rotate(an);g.beginPath();g.rect(r*.5,-80,160,160);g.clip();g.rotate(-an);g.translate(-f.x,-f.y);   // only what is out of the body on this side
    const ok=p10pic('snake',ox,oy,pa,L,{flip:!!h.fl,lift:3,wide:P10SNAKE.wide,tint,upto:h.cut?P10SNAKE.neck:0});
    g.restore();g.globalAlpha=a0;
    if(!ok){
      g.lineCap='round';g.strokeStyle='#8fc4c9';g.lineWidth=4;g.beginPath();g.moveTo(f.x+c*r,f.y+s*r);g.lineTo(f.x+c*(o+D),f.y+s*(o+D));g.stroke();
      continue;
    }
    if(h.cut){                                             // where the head came off: the dark of the cut
      const pc=p10C(pa),ps=p10S(pa),al=P10SNAKE.neck*L,ac=-sg*P10SNAKE.ny*L,qx=ox+pc*al-ps*ac,qy=oy+ps*al+pc*ac;
      if(Math.hypot(qx-f.x,qy-f.y)>r+1.5){g.save();g.translate(qx,qy);g.rotate(pa-sg*.5);g.fillStyle='#16302f';g.beginPath();g.ellipse(0,0,1.3,3.1,0,0,P10.TAU);g.fill();g.restore();g.globalAlpha=a0}
    }else if(h.bt<.24&&h.g>=1){                            // a bite: for a moment its mouth is open, dark, with two pale fangs
      const k=p10S(h.bt/.24*Math.PI),d=o+D,w=3.8*k;
      g.save();g.translate(f.x+c*d,f.y+s*d);g.rotate(an);
      g.fillStyle='#2a0d10';g.beginPath();g.moveTo(-2.8,0);g.lineTo(4.3,-w);g.lineTo(5.6,0);g.lineTo(4.3,w);g.closePath();g.fill();
      g.fillStyle='#f6f1df';
      for(const q of [-1,1]){g.beginPath();g.moveTo(1.6,q*w*.6);g.lineTo(4.2,q*w*.97);g.lineTo(3.6,q*w*.1);g.closePath();g.fill()}
      g.restore();g.globalAlpha=a0;
    }
  }
}
// The heads it has lost: the head end of the same picture, thrown, turning over, landing with a bounce and lying on
// the floor with a small hard shadow until it is gone. layer 0: those on the floor; 1: those in the air.
function p10lost(f,layer){
  const S=f.s,Q=S.lost;
  if(!Q||!Q.length||!p10art())return;
  const T=ART.strip('snake');if(!T||!T.img)return;
  const tint=p10tone(f.col||FIGHTERS.hydra.color,.62),img=T.tints&&T.tints[tint]||T.img,a0=g.globalAlpha;
  const L=(f.r+S.l-P10HEAD-f.r*P10SNAKE.base)/P10SNAKE.len,k=L/T.rp,kw=k*P10SNAKE.wide,sx=P10SNAKE.at,sw=T.fw-sx,cx=97,cy=38;
  for(const q of Q){
    const u=q.t/.32,v=(q.t-.32)/.16,h=u<1?11*4*u*(1-u):v<1?2.6*4*v*(1-v):0;
    if((h>3?1:0)!==layer)continue;
    const al=Math.min(1,(2.6-q.t)/.4),sy=q.fl?-1:1,la=q.fl?-4.529-q.rot:q.rot,fp=((la/P10.TAU*T.n)%T.n+T.n)%T.n,row=Math.floor(fp)%T.n,off=1.2+h*.6;
    g.save();g.imageSmoothingEnabled=true;
    g.globalAlpha=a0*.4*al;g.translate(q.x+.64*off,q.y+.768*off);g.rotate(q.rot);g.scale(1,sy);
    g.drawImage(T.sh,sx,row*T.fh,sw,T.fh,(sx-cx)*k,-cy*kw,sw*k,T.fh*kw);
    g.restore();g.save();g.imageSmoothingEnabled=true;
    g.globalAlpha=a0*al;g.translate(q.x,q.y-h*.45);g.rotate(q.rot);g.scale(1,sy);
    g.drawImage(img,sx,row*T.fh,sw,T.fh,(sx-cx)*k,-cy*kw,sw*k,T.fh*kw);
    const dull=.38*p10ss((q.t-.3)/.5);                     // once it lies still it goes dull, so it is not taken for a living head
    if(dull>.01){g.globalAlpha=a0*al*dull;g.drawImage(T.sh,sx,row*T.fh,sw,T.fh,(sx-cx)*k,-cy*kw,sw*k,T.fh*kw);g.globalAlpha=a0*al}
    g.fillStyle='#16302f';g.beginPath();g.ellipse((sx-cx)*k+.9,-5*kw,1.3,3.1,-.5,0,P10.TAU);g.fill();   // the cut
    g.restore();
  }
  g.globalAlpha=a0;
}
LOOKS.hydra={
  under(f){p10lost(f,0)},
  back(f){p10necks(f)},
  top(f){p10lost(f,1)}};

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
// each forepaw, at the front of the ball. They draw back as it gathers itself and reach out as it leaps.
LOOKS.werewolf={
  under(f){                                               // the knife it dropped when it changed: it falls, turns over once and lies there
    const S=f.s,K=S.kn;
    if(!K)return;
    const u=Math.min(1,S.since/.5),q=1-(1-u)*(1-u),hop=Math.sin(Math.min(1,S.since/.4)*Math.PI),an=K.a+K.way*2.4*q,a0=g.globalAlpha;
    if(S.kf<1)g.globalAlpha=a0*Math.max(0,S.kf);            // after the fight it is taken off the floor (see its rest)
    p10pic('knife',K.x+p10C(K.a)*13*q,K.y+p10S(K.a)*13*q-hop*3,an,K.l,{lift:1.3+hop*7});
    g.globalAlpha=a0;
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
  over(f,m){                                              // the bow, across its front: it swings to a rival that is in its arc (the body does not turn)
    const e=m&&m.f?m.f[1-f.i]:null,h0=p10heading(f),r=f.r;
    let off=e&&e.hp>0&&!e.gone?p10way(h0,Math.atan2(e.y-f.y,e.x-f.x)):0;
    if(Math.abs(off)>.9)off=0;
    const h=h0+p10ease(f,'bow',off,9);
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

// ---------- standing down ----------
// Build 117. The owner: "a lot of the units when the game ends will leave stuff behind or like things will mess up at
// the end of the fight, like the lighthouse lights stuck, treant roots left behind". The rules stop the moment a fight
// is decided, so whatever a class was in the middle of stayed as it was. rest(f,m,won,t,first) is called by the page
// every step after the end, for both fighters (won: this one won; t: seconds since the knockout; first: the first
// call). It only puts away: the winner keeps its body, what it holds and what it has earned; what it was in the
// middle of is let go or finished, and what it left on the floor for its rival goes. Nothing here is a rule (the
// fight is over) and nothing here is drawn for the one that lost (the game stops drawing it), so each of these acts
// on the winner alone. The Golem and the Troll keep nothing and have none.
// Held to the spot for one more step: the page moves the winner by its own speed plus what it was knocked by, so
// the knock is set against the speed.
function p10hold(f,x,y){f.x=x;f.y=y;f.kx=-f.vx;f.ky=-f.vy}
// a thing in flight (x, y, vx, vy) goes on its way; true once it has left the arena
function p10fly(q){q.x+=q.vx*DT;q.y+=q.vy*DT;if(q.t!==undefined)q.t+=DT;return q.x<-24||q.x>AW+24||q.y<-24||q.y>AW+24}
// The Dragon: the cone gutters out (as it does when a breath ends), a breath it was drawing is let out again, the
// burning floor burns down in half a second, and it picks up its usual speed.
LOOKS.dragon.rest=function(f,m,won,t,first){
  const S=f.s,P=S.fire;
  if(!won||!P)return;
  S.lit=0;S.tch=0;
  for(let i=P.length-1;i>=0;i--){const q=P[i];if(first&&q.life-q.t>.5)q.life=q.t+.5;q.t+=DT;if(q.t>q.life)P.splice(i,1)}
  if(S.in>0){S.in+=DT*1.5;if(S.in>=.45)S.in=0}
  if(S.br>0){if(S.br>.25)S.br=.25;S.br-=DT}
  S.k+=(1-S.k)*Math.min(1,DT*10);
  if(!(S.in>0||S.br>0)){const dw=p10way(S.head,Math.atan2(f.vy,f.vx)),mx=10*DT;S.head+=dw>mx?mx:dw<-mx?-mx:dw}
};
// The Hydra keeps its heads. What was in the air goes on as the rules had it: a head that was flying lands, and the
// ones lying on the floor fade (the drawing fades a head over its last 0.4 s); a neck that was drawing back finishes
// and its two heads grow out, and they make room for each other.
LOOKS.hydra.rest=function(f,m,won){
  const S=f.s,H=S.heads,Q=S.lost;
  if(!won||!H||!Q)return;
  for(let i=Q.length-1;i>=0;i--){
    const q=Q[i];
    q.t+=DT;q.x+=q.vx*DT;q.y+=q.vy*DT;q.rot+=q.vr*DT;
    const k=q.t<.32?.985:.9;q.vx*=k;q.vy*=k;q.vr*=k;
    if(q.x<5){q.x=5;q.vx=Math.abs(q.vx)}else if(q.x>AW-5){q.x=AW-5;q.vx=-Math.abs(q.vx)}
    if(q.y<5){q.y=5;q.vy=Math.abs(q.vy)}else if(q.y>AW-5){q.y=AW-5;q.vy=-Math.abs(q.vy)}
    if(q.t>.8&&q.t<2.2)q.t=2.2;
    if(q.t>2.6)Q.splice(i,1);
  }
  for(let i=H.length-1;i>=0;i--){
    const h=H[i];
    h.bt+=DT;
    if(h.cut){
      h.g-=DT/.22;
      if(h.g>0)continue;
      h.g=0;h.cut=0;h.N=null;
      if(H.length<S.max){
        let dp=(h.a-H[(i+H.length-1)%H.length].a)%P10.TAU,dq=(H[(i+1)%H.length].a-h.a)%P10.TAU;if(dp<=0)dp+=P10.TAU;if(dq<=0)dq+=P10.TAU;
        const a=h.a;
        h.a=a-Math.min(.15,dp*.35);H.splice(i+1,0,{a:a+Math.min(.15,dq*.35),g:0,cut:0,cd:0,bt:9,fl:1-h.fl,N:null,safe:0});
        p10crowd(f);
      }
    }else if(h.g<1)h.g=Math.min(1,h.g+DT/.58);
  }
  if(H.length>1){
    const mv=[];
    for(let i=0;i<H.length;i++){
      const a=H[i].a,p=H[(i+H.length-1)%H.length].a,q=H[(i+1)%H.length].a;
      let dp=(a-p)%P10.TAU,dq=(q-a)%P10.TAU;if(dp<=0)dp+=P10.TAU;if(dq<=0)dq+=P10.TAU;
      if(H.length===2)dq=P10.TAU-dp;
      const w=(dq-dp)*.5*2.4*DT,mx=Math.min(1.5*DT,Math.min(dp,dq)*.4);
      mv.push(w>mx?mx:w<-mx?-mx:w);
    }
    for(let i=0;i<H.length;i++)H[i].a+=mv[i];
  }
};
// The Werewolf: a change it had begun is finished as it rolls on (its knife is already on the floor), a leap is let go
// and the wolf runs on at its usual pace. The knife it dropped is taken off the floor (S.kf fades it, see `under`).
LOOKS.werewolf.rest=function(f,m,won){
  const S=f.s;
  if(!won||S.since===undefined)return;
  S.since+=DT;S.hit+=DT;S.claw=0;
  if(S.kn&&S.since>.5){S.kf=(S.kf===undefined?1:S.kf)-DT/.45;if(S.kf<=0){S.kn=null;S.kf=0}}
  if(S.ch>0){
    S.ch-=DT;
    S.k+=(1-S.k)*Math.min(1,DT*6);
    f.col=p10tone(S.col,-.42*Math.round((1-Math.max(0,S.ch)/.8)*6)/6);
    if(!S.howl&&S.ch<=.5){S.howl=1;p10snd(m,f,'howl',1)}
    if(S.ch<=0){S.wolf=1;S.ph=0;S.pt=0}
    return;
  }
  if(!S.wolf)return;
  S.ph=0;
  S.k+=(1.15-S.k)*Math.min(1,DT*6);
};
// Sisyphus: a boulder he was heaving up sinks back into the floor at his front, and the ones rolling about roll on
// for a moment and crumble, one after another (their own end, brought forward). He goes on at his usual speed.
LOOKS.sisyphus.rest=function(f,m,won,t,first){
  const S=f.s,Q=S.rocks;
  if(!won||!Q)return;
  S.k+=(1-S.k)*Math.min(1,DT*9);
  const h=S.held;
  if(h){
    h.g=Math.min(1,h.g)-DT/.25;
    const hd=Math.atan2(f.vy,f.vx);
    if(h.a===undefined)h.a=hd;
    {const w=p10way(h.a,hd),mx=14*DT;h.a+=w>mx?mx:w<-mx?-mx:w}      // it stays at his front, as in a fight
    const c=p10C(h.a),s=p10S(h.a),out=f.r+h.r*(.2+.8*Math.max(0,h.g));
    h.x=p10clamp(f.x+c*out,h.r);h.y=p10clamp(f.y+s*out,h.r);
    if(h.g<=0){S.held=null;m.events.push({k:'fx',n:'shards',x:h.x,y:h.y,num:4,col:'#8d8a84',lo:30,hi:90,i:f.i})}
  }
  for(let i=Q.length-1;i>=0;i--){
    const q=Q[i];
    if(first)q.t=Math.max(q.t,S.life-.25-.15*i);
    q.t+=DT;q.x+=q.vx*DT;q.y+=q.vy*DT;
    if(q.x<q.r){q.x=q.r;q.vx=Math.abs(q.vx)}else if(q.x>AW-q.r){q.x=AW-q.r;q.vx=-Math.abs(q.vx)}
    if(q.y<q.r){q.y=q.r;q.vy=Math.abs(q.vy)}else if(q.y>AW-q.r){q.y=AW-q.r;q.vy=-Math.abs(q.vy)}
    p10roll(q,f);
    q.x=p10clamp(q.x,q.r);q.y=p10clamp(q.y,q.r);
    if(q.t>S.life){
      m.events.push({k:'fx',n:'shards',x:q.x,y:q.y,num:9,col:'#a3a5ab',lo:40,hi:150,i:f.i});
      p10snd(m,f,'stone',.35,1.4,q);
      Q.splice(i,1);
    }
  }
};
// The Treant: its roots come up out of the floor (a third of a second, as when it walks on in a fight) and it is
// held to them until they are up; then it walks, and its branches turn at their usual speed again.
LOOKS.treant.rest=function(f,m,won){
  const S=f.s;
  if(!won||S.grow===undefined)return;
  if(!S.mode){if(S.grow>0)S.grow=Math.max(0,S.grow-DT/.25);return}
  S.grow=Math.max(0,S.grow-DT/.3);
  if(S.grow>0){p10hold(f,S.rx,S.ry);return}
  S.mode=0;S.t=3.2;f.spin/=S.k;f.kx=0;f.ky=0;
  p10snd(m,f,'twig',.35);
};
// The Spirit: with no body left to be inside, it is whole and in plain sight again (the game draws a fighter that
// is "gone" as a faint ghost, and that is how it was left when its last throw won the fight).
LOOKS.spirit.rest=function(f,m,won){
  const S=f.s;
  if(!won||S.pale===undefined)return;
  f.gone=false;S.in=0;S.pale=0;S.felt=0;
  if(S.dash>0)S.dash-=DT;
  S.k+=((S.dash>0?1.7:1)-S.k)*Math.min(1,DT*8);
};
// The Skeleton: if it won in pieces, the pieces gather and it stands up where they lie, exactly as in a fight (it
// is held there meanwhile); a bone it threw flies on out of the arena.
LOOKS.skeleton.rest=function(f,m,won){
  const S=f.s,B=S.bones;
  if(!won||!B)return;
  for(let i=B.length-1;i>=0;i--)if(p10fly(B[i])||B[i].t>1.5)B.splice(i,1);
  if(S.rush>0)S.rush-=DT;
  if(!(S.apart>0))return;
  S.apart-=DT;
  const el=S.T-S.apart,u=Math.min(1,el/.45),q=1-(1-u)*(1-u);
  p10hold(f,S.px+(S.nx-S.px)*q,S.py+(S.ny-S.py)*q);f.ang=S.ang;
  if(S.clk<1&&el>=.78){S.clk=1;p10snd(m,f,'bones',.9)}
  if(S.clk<2&&el>=S.T-.1){S.clk=2;p10snd(m,f,'knock',.7,1.3)}
  if(S.apart>0)return;
  f.gone=false;S.rush=.2;f.kx=0;f.ky=0;
};
// The Centaur: arrows in the air fly on out of the arena, and its hoof prints fade in half a second.
LOOKS.centaur.rest=function(f,m,won,t,first){
  const S=f.s,Q=S.arrows,M=S.marks;
  if(!won||!Q||!M)return;
  for(let i=M.length-1;i>=0;i--){if(first&&M[i].t<.8)M[i].t=.8;M[i].t+=DT;if(M[i].t>1.3)M.splice(i,1)}
  for(let i=Q.length-1;i>=0;i--)if(p10fly(Q[i]))Q.splice(i,1);
};

// every class asks for its pictures the first time it is drawn
for(const p10k of ['dragon','hydra','werewolf','golem','troll','sisyphus','treant','spirit','skeleton','centaur']){
  const L=LOOKS[p10k],was=L.under;
  L.under=function(f,m){p10art();if(was)was.call(this,f,m)};
}
