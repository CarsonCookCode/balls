// Rework pack 24 (builder g4). Loaded only by rework.html, after everything the game has, so nothing here is part of
// the game's rules or its ladder. Eleven fighters from packs 5 to 8, each under its OLD key. Marks are the owner's
// (idea / look / sound / mechanics), then what changed:
//   monk      Monk         7/4/4/2  no more standing calm: a staff that never stops, and a flying kick (crouch, leap, land feet first)
//   tide      Poseidon     4/6/4/2  was Tide. Hurls a trident that flies back to his hand; every third throw a wave of real water follows it
//   smith     Blacksmith   7/4/2/2  no plates: every blow heats the hammer (orange, yellow, white); the white-hot blow is huge and cools it
//   tornado   Djinn        4/6/2/3  was Tornado. Keeps the whirl on the ball; flings fans of spinning scimitars that stick in the walls
//   mimic     Mimic        5/4/4/3  no copying: a treasure chest that snaps open, lunges, bites, and has to settle shut again
//   cactus    Manticore    4/4/3/4  was Cactus. Spikes bristle, then fly at the rival in a fan; struck hard, it sheds spikes all round
//   laser     Laser        6/5/3/4  the charge is seen filling on the gun, then ONE beam swings across the arena like a blade
//   chainsaw  Chainsaw     5/5/4/4  each cut revs it one step higher (seen and heard); a hard hit stalls it and it pulls the cord to start
//   bomb      Bomb         6/3/3/6  rules as before; a real fuse that burns shorter and a blast that fills its reach with fire
//   fisher    Fisher       5/6/5/5  the line and the hook read as a line and a hook; the catch is hauled in by three tugs, not one slide
//   mech      Mech         8/8/4/6  idea, look and rules untouched: only its sound moments have new names
// Every top-level name here starts with rg4 / RG4. The first half is pure simulation (it loads in Node with only the
// rules before it); after the art line it is drawing.
if(typeof REWORK==='undefined')var REWORK={};
// ---------- simulation ----------
const RG4_TAU=6.283185307179586;
const rg4clamp=(v,r)=>Math.min(AW-r,Math.max(r,v));
// an angle brought into -PI..PI (the turn from one heading to another)
function rg4wrap(d){d=d%RG4_TAU;return d>D_PI?d-RG4_TAU:d<-D_PI?d+RG4_TAU:d}
const rg4turn=(d,lim)=>d>lim?lim:d<-lim?-lim:d;
const rg4ease=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
// distance from (x,y) along the unit direction (c,s) to the arena wall
function rg4ray(x,y,c,s){const tx=c>0?(AW-x)/c:c<0?-x/c:1e9,ty=s>0?(AW-y)/s:s<0?-y/s:1e9;return Math.max(0,Math.min(tx,ty))}
// where a ball of radius r that set off for coordinate v ends up, off the walls
function rg4fold(v,r){const w=AW-2*r;let u=(v-r)%(2*w);if(u<0)u+=2*w;return r+(u>w?2*w-u:u)}
// the angle from f to where e will be when something moving at sp gets there (k = how much of the lead to trust)
function rg4lead(f,e,sp,k){const t=(gap(e,f)||1)/sp*k,st=e.stunT>t?0:e.slowT>0?.6:1;return datan2(rg4fold(e.y+e.vy*st*t,e.r)-f.y,rg4fold(e.x+e.vx*st*t,e.r)-f.x)}
// a sound moment for the review page: n its name, v its loudness (0 to 1.5), r its pitch
function rg4snd(m,f,n,v,r,x,y){const o={k:'snd',n,x:x===undefined?f.x:x,y:y===undefined?f.y:y,i:f.i};if(v!==undefined)o.v=v;if(r!==undefined)o.r=r;m.events.push(o)}
// Every one of these fighters has sfx.hit '' on its row, so the page makes no sound of its own for their hits: each
// blow says what it is. A mechanic's own blow goes through rg4hurt with the name of its sound; the fighter's `dealt`
// then calls rg4hitSnd, which plays that name, or `def` for any other hit it lands (its weapon arm, an upgrade's shot).
function rg4hurt(m,f,e,dmg,name){f.s.hs=name;m.hurt(e,dmg,f);f.s.hs=''}
// (gapS: blows that land in a bunch, the spikes of one fan, make one sound between them)
function rg4hitSnd(f,v,dmg,m,def,gapS){const S=f.s,n=S.hs||def;S.hs='';if(!n||(gapS&&S.hn===n&&m.t-S.ht<gapS))return;S.hn=n;S.ht=m.t;m.events.push({k:'snd',n,x:v.x,y:v.y,i:f.i,v:.55+Math.min(.5,dmg/45)})}
// a push that moves a fighter without turning the way it is steering: the same impulse as m.shove, all of it kept as kick
function rg4kick(f,m,nx,ny,p){const vx=f.vx,vy=f.vy;m.shove(f,nx,ny,p);const X=f.vx+f.kx,Y=f.vy+f.ky;f.vx=vx;f.vy=vy;f.kx=X-vx;f.ky=Y-vy}
// does one of the rival's weapon arms reach the point (x,y)?
function rg4cut(e,x,y,r){for(const s of segs(e))if(distPS(x,y,s[0],s[1],s[2],s[3])<r+(s[4]||0)||(s[4]&&distPS(x,y,s[7],s[8],s[9],s[10])<r+s[4]))return true;return false}

// ===== Monk =====
// Was: stood calm, did nothing, one palm strike when touched (mechanics 2, look 4: "waiting").
// Now two things, both always visible. (1) A staff that never stops turning, a plain weapon arm like the Knight's
// sword. (2) The flying kick. He never turns himself at his rival: when his rival is going to be on the line he is
// already travelling (or after a couple of seconds with no such chance) he crouches (slows for a third of a second),
// then leaps STRAIGHT ON along that line. In the air he is over everything (f.gone: nothing reaches him and his staff
// strikes nothing), his shadow runs along the floor under him, and he comes down feet first: on his rival if it is
// there (a heavy blow that throws it clear) or on the stone.
const RG4_CROUCH=.32,RG4_AIR=.5;
FIGHTERS.monk={...FIGHTERS.monk,speed:150,spin:4.6,dmg:14.84,long:0.073,long3:0.079,cd:.42,arms:[{a:0,l:36,d:.5}],
  desc:'His staff never stops turning. Every few seconds he crouches, leaps, and comes down feet first on his rival.',
  sig:['Iron heel','A harder kick, and he leaps sooner'],sfx:{hit:'',shot:''}};
BEHAVE.monk={
  init(f){const S=f.s;S.mode=0;S.t=1.5;S.late=0;S.u=0;S.k=1;S.ld=0;S.hs='';S.hx=1;S.hy=0;S.hit=0},
  tick(f,e,m,rage){
    const D=FIGHTERS.monk,S=f.s;
    if(S.ld>0)S.ld-=DT;
    if(S.mode===0){
      S.k+=(1-S.k)*Math.min(1,7*DT);
      S.t-=DT;
      if(S.t>0)return;
      S.late+=DT;
      const sp=dhyp(f.vx,f.vy)||1,hx=f.vx/sp,hy=f.vy/sp,room=rg4ray(f.x,f.y,hx,hy)-f.r-4;
      if(room<72)return;                                   // a wall is too near ahead: after the bounce
      let go=S.late>1.5;
      if(!go&&!e.gone&&e.hp>0){
        const T=RG4_CROUCH+RG4_AIR,st=e.stunT>T?0:e.slowT>0?.6:1;
        const dx=rg4fold(e.x+e.vx*st*T+e.kx*.2,e.r)-f.x,dy=rg4fold(e.y+e.vy*st*T+e.ky*.2,e.r)-f.y,al=dx*hx+dy*hy,ac=Math.abs(dx*hy-dy*hx);
        go=al>f.r+e.r+34&&al<Math.min(room,170)+20&&ac<f.r+e.r-8;
      }
      if(go){S.mode=1;S.t=RG4_CROUCH;S.late=0}
      return;
    }
    if(S.mode===1){                                        // the crouch: he all but stops, gathered
      S.k+=(.25-S.k)*Math.min(1,16*DT);
      S.t-=DT;
      if(S.t>0)return;
      const sp=dhyp(f.vx,f.vy)||1,hx=f.vx/sp,hy=f.vy/sp,room=rg4ray(f.x,f.y,hx,hy)-f.r-4;
      if(room<30){S.mode=0;S.t=.5;return}                  // knocked up against a wall while he gathered: he stands again
      let Dn=Math.min(room,96);
      if(!e.gone&&e.hp>0){
        const st=e.stunT>RG4_AIR?0:e.slowT>0?.6:1;
        const dx=rg4fold(e.x+e.vx*st*RG4_AIR+e.kx*.2,e.r)-f.x,dy=rg4fold(e.y+e.vy*st*RG4_AIR+e.ky*.2,e.r)-f.y,al=dx*hx+dy*hy,ac=Math.abs(dx*hy-dy*hx);
        if(al>f.r+e.r&&ac<f.r+e.r-4)Dn=Math.max(36,Math.min(room,165,al-(f.r+e.r)*.8));
      }
      S.mode=2;S.u=0;S.hx=hx;S.hy=hy;S.hit=0;
      S.k=Dn/(RG4_AIR*(dhyp(f.vx,f.vy)||1));f.kx=0;f.ky=0;f.gone=true;
      rg4snd(m,f,'rw_leap',.8);
      return;
    }
    // in the air
    S.u+=DT/RG4_AIR;
    const near=!e.gone&&e.hp>0?gap(e,f):1e9;
    if(S.u<1&&!(S.u>.6&&near<f.r+e.r+1))return;
    f.gone=false;S.mode=0;S.t=(1.9-.25*f.sig)/f.spdMul;S.ld=.3;S.k=.35;S.u=0;
    if(near<f.r+e.r+10){
      S.hit=1;
      m.events.push({k:'fx',n:'shards',x:(f.x+e.x)/2,y:(f.y+e.y)/2,num:8,col:'#b9b4a8',lo:70,hi:210,i:f.i});
      m.events.push({k:'fx',n:'shake',r:4.5,i:f.i});
      rg4hurt(m,f,e,D.dmg*2.3*(1+.25*f.sig)*f.dmgMul*rage,'rw_kick');
      m.knock(e,f,1.7);
    }else{
      rg4snd(m,f,'rw_land',.7);
      m.events.push({k:'fx',n:'shards',x:f.x,y:f.y+f.r*.6,num:5,col:'#8f8a80',lo:40,hi:120,i:f.i});
      m.events.push({k:'fx',n:'shake',r:1.6,i:f.i});
    }
  },
  dealt(f,v,dmg,m){rg4hitSnd(f,v,dmg,m,'rw_staff')},
  fast:f=>f.s.k};

// ===== Tide -> Poseidon =====
// Was: a wave that picked the rival up and carried it to the far wall (mechanics 2: "moving bodies unnaturally").
// Now he hurls his trident: a third of a second drawing it back, then it flies straight at where his rival is going.
// It turns back when it strikes the rival, a weapon or a wall, and flies home to his hand (it does no harm on the
// way back). While it is out he has nothing to throw. Every third throw a wave rolls out
// behind the trident: a front of water that starts as wide as he is and spreads as it crosses the arena. As it passes
// over the rival it hurts once and gives it one push the way the wave is going, as a blow would: nothing is carried.
// How many throws until the wave is shown on the trident itself (water gathering on its prongs: S.n%3).
const RG4_WAVE=215,RG4_TRI=345;
FIGHTERS.tide={...FIGHTERS.tide,name:'Poseidon',speed:160,dmg:10.45,long:-0.028,long3:0.011,cd:2.2,arms:[],
  desc:'Hurls his trident, and it flies back to his hand. Every third throw a wave rolls across the arena behind it.',
  sig:['High tide','Throws sooner; a wider, harder wave'],sfx:{hit:'',shot:''}};
BEHAVE.tide={
  init(f){const S=f.s;S.t=1.1;S.tr=null;S.n=0;S.arm=0;S.w=null;S.hs='';S.an=0},
  tick(f,e,m,rage){
    const D=FIGHTERS.tide,S=f.s;
    if(S.w){                                               // the wave: its front is at w.p along (w.c,w.s) from where it began
      const w=S.w;
      w.p+=RG4_WAVE*DT;
      w.h=Math.min(w.hw,f.r+6+w.p*.95);
      if(!w.hit&&!e.gone&&e.hp>0){
        const rx=e.x-w.x,ry=e.y-w.y,al=rx*w.c+ry*w.s,ac=Math.abs(rx*w.s-ry*w.c);
        if(al<=w.p+e.r*.3&&al>=w.p-24&&ac<w.h+e.r*.4){
          w.hit=1;
          m.events.push({k:'fx',n:'drops',x:e.x,y:e.y,num:14,col:'#dff1ff',dir:datan2(w.s,w.c),spread:1.8,lo:60,hi:190,i:f.i});
          rg4hurt(m,f,e,D.dmg*1.5*(1+.2*f.sig)*f.dmgMul*rage,'rw_crash');
          m.shove(e,w.c,w.s,KICK*1.05);
        }
      }
      if(w.p>w.end)S.w=null;
    }
    if(S.t>0)S.t-=DT;
    const q=S.tr;
    if(q){
      if(q.out){
        q.x+=q.vx*DT;q.y+=q.vy*DT;
        if(!e.gone&&e.hp>0&&dhyp(q.x-e.x,q.y-e.y)<e.r+5){
          q.out=0;q.sp=120;
          m.events.push({k:'fx',n:'sparks',x:q.x,y:q.y,num:6,col:'#dfe8f2',dir:q.an+D_PI,spread:2,lo:60,hi:180,i:f.i});
          rg4hurt(m,f,e,D.dmg*f.dmgMul*rage,'rw_trident');
          m.shove(e,dcos(q.an),dsin(q.an),KICK*.45);
        }else if(!e.gone&&rg4cut(e,q.x,q.y,4)){
          q.out=0;q.sp=120;m.events.push({k:'parry',x:q.x,y:q.y});
        }else if(q.x<4||q.x>AW-4||q.y<4||q.y>AW-4){
          q.out=0;q.sp=90;q.x=rg4clamp(q.x,4);q.y=rg4clamp(q.y,4);
          rg4snd(m,f,'rw_tclang',.6,1,q.x,q.y);
          m.events.push({k:'fx',n:'sparks',x:q.x,y:q.y,num:7,col:'#dfe8f2',dir:q.an+D_PI,spread:2.2,lo:60,hi:190,i:f.i});
        }
      }else{                                               // on its way home: faster and faster, straight to his hand
        q.sp=Math.min(430,q.sp+900*DT);
        const dx=f.x-q.x,dy=f.y-q.y,d=dhyp(dx,dy)||1;
        if(d<f.r+8||f.gone){S.tr=null;if(S.t<.3)S.t=.3;rg4snd(m,f,'rw_catch',.6)}
        else{
          q.x+=dx/d*q.sp*DT;q.y+=dy/d*q.sp*DT;
          q.an+=rg4turn(rg4wrap(datan2(-dy,-dx)-q.an),9*DT);              // it comes home butt first, its prongs trailing
        }
      }
      return;
    }
    if(S.arm>0){                                           // drawing back for the throw
      S.arm-=DT;
      if(!e.gone)S.an+=rg4turn(rg4wrap(rg4lead(f,e,RG4_TRI,.75)-S.an),7*DT);
      if(S.arm>0)return;
      const c=dcos(S.an),s=dsin(S.an);
      S.n++;
      S.tr={x:f.x+c*(f.r+10),y:f.y+s*(f.r+10),vx:c*RG4_TRI,vy:s*RG4_TRI,an:S.an,out:1,sp:0,back:0};
      rg4snd(m,f,'rw_throw',.7);
      if(S.n%3===0){
        S.w={x:f.x,y:f.y,c,s,p:0,h:f.r,hw:78+18*f.sig,hit:0,end:AW*1.5};
        rg4snd(m,f,'rw_wave',.9);
      }
      return;
    }
    if(S.t<=0&&!e.gone&&e.hp>0){S.t=D.cd/(1+.15*f.sig)/f.spdMul;S.arm=.3;S.an=f.aim}
  },
  dealt(f,v,dmg,m){rg4hitSnd(f,v,dmg,m,'rw_trident')}};

// ===== Blacksmith =====
// Was: each blow forged a plate that soaked up the next hit (mechanics 2: hidden plates and numbers).
// Now the hammer itself is the count. Every blow he lands heats it one step: cold, orange, yellow, white (S.heat 0 to
// 3, drawn on the hammer's head). A blow landed with the head white hot is three times as hard, throws its rival
// clear in a shower of sparks, and leaves the hammer cold again. Nothing is stored anywhere else.
FIGHTERS.smith={...FIGHTERS.smith,spin:5.2,dmg:18.44,long:-0.034,long3:0.026,cd:.36,arms:[{a:0,l:32,head:3.8,hs:[.873,-.327,.873,.327]}],
  desc:'Every blow he lands heats the hammer: orange, yellow, white. The white-hot blow is huge, and cools it again.',
  sig:['Bellows','A much bigger white-hot blow'],sfx:{hit:'',shot:''}};
function rg4smithArm(f){const S=f.s;for(let k=0;k<f.arms.length&&k<S.base.length;k++){const a=f.arms[k];if(!a.extra)a.dmg=S.base[k]*(S.heat>=3?3+.7*f.sig:1)}}
BEHAVE.smith={
  init(f){const S=f.s;S.heat=2;S.base=[];S.big=0;S.hs='';for(const a of f.arms)S.base.push(a.dmg);rg4smithArm(f)},
  tick(f){if(f.s.big>0)f.s.big-=DT},
  dealt(f,v,dmg,m){
    const S=f.s;
    if(S.hs||Math.abs(f.cd-FIGHTERS.smith.cd/f.spdMul)>1e-6){rg4hitSnd(f,v,dmg,m,'rw_anvil');return}      // not the hammer: an extra blade or a sidearm
    const hx=(f.x+v.x)/2,hy=(f.y+v.y)/2,out=datan2(v.y-f.y,v.x-f.x);
    if(S.heat>=3){
      S.heat=0;S.big=.45;
      m.events.push({k:'snd',n:'rw_whitehot',x:hx,y:hy,i:f.i,v:1.2});
      m.events.push({k:'fx',n:'sparks',x:hx,y:hy,num:26,col:'#fff3d0',dir:out,spread:3.2,lo:120,hi:420,life:.45,grav:240,i:f.i});
      m.events.push({k:'fx',n:'embers',x:hx,y:hy,num:12,col:'#ffb347',jit:10,lo:30,hi:140,i:f.i});
      m.events.push({k:'fx',n:'scorch',x:hx,y:hy,r:15,life:4,i:f.i});
      m.events.push({k:'fx',n:'shake',r:5,i:f.i});
      m.knock(v,f,1.5);
    }else{
      S.heat++;
      m.events.push({k:'snd',n:'rw_anvil',x:hx,y:hy,i:f.i,v:.6+.12*S.heat,r:.92+.09*S.heat});
      m.events.push({k:'fx',n:'sparks',x:hx,y:hy,num:5+3*S.heat,col:S.heat>=3?'#fff3d0':S.heat===2?'#ffd75a':'#ff9a3a',dir:out,spread:2.4,lo:80,hi:240,life:.35,grav:220,i:f.i});
    }
    rg4smithArm(f);
  }};

// ===== Tornado -> Djinn =====
// Was: its wind caught the rival, whirled it and threw it at a wall (mechanics 3: grabbing and carrying).
// Now nothing touches the rival but steel. Every few seconds scimitars rise spinning out of his whirlwind (four tenths
// of a second: S.up), and he flings them in a fan at where his rival is going. A blade that reaches the rival cuts it
// and is gone; one that a weapon reaches is knocked down; one that misses sticks in the wall, point first, and for
// nearly two seconds is still a blade (the rival is cut if it runs onto it) before it crumbles to sand.
const RG4_SCIM=22;                                         // how far a stuck scimitar stands out of the wall
FIGHTERS.tornado={...FIGHTERS.tornado,name:'Djinn',speed:175,dmg:9.51,long:0.103,long3:0.124,cd:2.5,arms:[],
  desc:'Flings a fan of spinning scimitars at his rival. The ones that miss stick in the wall for a moment, still sharp.',
  sig:['More blades','One more scimitar in every fan'],sfx:{hit:'',shot:''}};
BEHAVE.tornado={
  init(f){const S=f.s;S.t=1;S.up=0;S.bl=[];S.n=3+f.sig;S.an=0;S.hs='';S.sk=-9},
  tick(f,e,m,rage){
    const D=FIGHTERS.tornado,S=f.s,B=S.bl;
    for(let i=B.length-1;i>=0;i--){
      const q=B[i];
      if(q.st>0){                                          // standing in the wall
        q.st-=DT;if(q.cd>0)q.cd-=DT;
        if(q.cd<=0&&!e.gone&&e.hp>0&&distPS(e.x,e.y,q.x,q.y,q.x+q.nx*RG4_SCIM,q.y+q.ny*RG4_SCIM)<e.r+1.5){
          q.cd=.7;rg4hurt(m,f,e,D.dmg*.6*f.dmgMul*rage,'rw_scim');
        }
        if(q.st<=0){m.events.push({k:'fx',n:'shards',x:q.x+q.nx*8,y:q.y+q.ny*8,num:4,col:'#d9c9a0',lo:20,hi:80,size:1.6,i:f.i});B.splice(i,1)}
        continue;
      }
      q.x+=q.vx*DT;q.y+=q.vy*DT;q.rot+=q.w*DT;
      if(!e.gone&&e.hp>0&&dhyp(q.x-e.x,q.y-e.y)<e.r+8){
        m.events.push({k:'fx',n:'sparks',x:q.x,y:q.y,num:5,col:'#e8edf2',dir:datan2(-q.vy,-q.vx),spread:2.2,lo:60,hi:190,i:f.i});
        rg4hurt(m,f,e,D.dmg*f.dmgMul*rage,'rw_scim');
        B.splice(i,1);continue;
      }
      if(!e.gone&&rg4cut(e,q.x,q.y,5)){m.events.push({k:'parry',x:q.x,y:q.y});B.splice(i,1);continue}
      if(q.x<3||q.x>AW-3||q.y<3||q.y>AW-3){
        // it sticks where it met the wall, standing back the way it came
        const sp=dhyp(q.vx,q.vy)||1;
        q.x=Math.min(AW,Math.max(0,q.x));q.y=Math.min(AW,Math.max(0,q.y));
        q.nx=-q.vx/sp;q.ny=-q.vy/sp;q.st=1.8;q.cd=.15;q.born=m.t;
        if(m.t-S.sk>.07){S.sk=m.t;rg4snd(m,f,'rw_stick',.55,1,q.x,q.y)}
        m.events.push({k:'fx',n:'sparks',x:q.x,y:q.y,num:4,col:'#e8edf2',dir:datan2(q.ny,q.nx),spread:2,lo:40,hi:130,i:f.i});
      }
    }
    if(S.up>0){
      S.up-=DT;
      if(!e.gone)S.an+=rg4turn(rg4wrap(rg4lead(f,e,285,.8)-S.an),6*DT);
      if(S.up>0)return;
      for(let k=0;k<S.n;k++){
        const a=S.an+(k-(S.n-1)/2)*.3,c=dcos(a),s=dsin(a);
        B.push({x:f.x+c*(f.r+9),y:f.y+s*(f.r+9),vx:c*285,vy:s*285,rot:a,w:(k%2?-1:1)*17,st:0,cd:0,nx:0,ny:0,born:0});
      }
      rg4snd(m,f,'rw_fling',.75);
      return;
    }
    S.t-=DT;
    if(S.t<=0&&!e.gone&&e.hp>0){S.t=D.cd/f.spdMul;S.up=.42;S.an=f.aim;rg4snd(m,f,'rw_conjure',.6)}
  },
  dealt(f,v,dmg,m){rg4hitSnd(f,v,dmg,m,'rw_scim',.12)}};

// ===== Mimic =====
// Was: became a copy of whoever it fought (mechanics 3: copying). Now it is the chest monster and nothing else.
// It rolls about as a treasure chest with its lid shut, and while it is shut it does nothing to anyone. When its rival
// comes within a bite's reach the lid flies open (a fifth of a second: S.mode 1), it lunges (a hop at the rival that
// does not change the way it is going) and its jaws close on whatever they meet in the next third of a second: a heavy
// bite that throws the rival off, or a clack on nothing. Either way it then has to settle: the lid comes down slowly
// (S.mode 3) and only once it has shut and sat a moment can it open again. S.open (0 shut to 1 wide) is all the page
// needs to draw it.
// NOTE for the coordinator: brawl-sim.js still turns a build whose key is 'mimic' into its rival's class inside
// createMatch (mk: `b0.key==='mimic'&&other.key!=='mimic'...`, f.was, and the 'Copied' poof and word after init).
// Those lines must go for this Mimic to exist in the game. Until then the wrapper at the end of this half keeps a
// reworked Mimic from being swapped on the review page and in the tools (see rg4create).
const RG4_BITE=38;
FIGHTERS.mimic={...FIGHTERS.mimic,speed:170,dmg:28.65,long:0.023,long3:0.044,cd:.5,arms:[],
  desc:'A treasure chest with its lid shut. Come close and the lid flies open, all teeth: it lunges and bites, then has to settle shut again.',
  sig:['Iron jaws','A harder bite from further off; it shuts and is ready sooner'],sfx:{hit:'',shot:''}};
BEHAVE.mimic={
  init(f){const S=f.s;S.mode=0;S.t=.7;S.open=0;S.an=0;S.hs='';S.bit=0},
  tick(f,e,m,rage){
    const D=FIGHTERS.mimic,S=f.s,there=!e.gone&&e.hp>0;
    if(S.mode===0){
      S.open=Math.max(0,S.open-DT/.12);
      S.t-=DT;
      if(S.t<=0&&there&&gap(e,f)<f.r+e.r+RG4_BITE+6*f.sig){S.mode=1;S.t=.16;S.an=f.aim;rg4snd(m,f,'rw_creak',.7)}
      return;
    }
    S.t-=DT;
    if(S.mode===1){                                        // the lid flies open, turned to its rival
      S.open=Math.min(1,S.open+DT/.13);
      if(there)S.an+=rg4turn(rg4wrap(rg4lead(f,e,300,.9)-S.an),9*DT);
      if(S.t>0)return;
      S.mode=2;S.t=.34;S.bit=0;
      rg4kick(f,m,dcos(S.an),dsin(S.an),KICK*1.05);          // the lunge
      return;
    }
    if(S.mode===2){                                        // jaws wide, in the lunge
      S.open=1;
      if(there&&gap(e,f)<f.r+e.r+9&&Math.abs(rg4wrap(f.aim-S.an))<1.25){
        S.bit=1;S.mode=3;S.t=.85;
        m.events.push({k:'fx',n:'shards',x:(f.x+e.x)/2,y:(f.y+e.y)/2,num:7,col:'#f3ead6',lo:60,hi:190,size:1.8,i:f.i});
        m.events.push({k:'fx',n:'shake',r:3.5,i:f.i});
        rg4hurt(m,f,e,D.dmg*(1+.22*f.sig)*f.dmgMul*rage,'rw_chomp');
        m.knock(e,f,1.15);
      }else if(S.t<=0){S.mode=3;S.t=.85;rg4snd(m,f,'rw_snap',.6)}      // it bit the air
      return;
    }
    // settling: the jaws have snapped to, and the lid sinks home
    S.open=Math.max(0,S.open-DT/(S.open>.4?.06:1.7));
    if(S.t<=0){S.mode=0;S.t=(.55-.1*f.sig)/f.spdMul;rg4snd(m,f,'rw_shut',.45)}
  },
  dealt(f,v,dmg,m){rg4hitSnd(f,v,dmg,m,'rw_chomp')}};

// ===== Cactus -> Manticore =====
// Was: any bump at all threw needles in every direction (mechanics 4).
// Now it shoots when it means to. Every two seconds its spikes bristle along the side that faces its rival (S.rear: a
// little under half a second, seen standing up), then fly at where the rival is going in a fan. And when it is struck
// hard (a blow worth 7% of its health or more, no more than once in 1.2 s) it sheds spikes all round, weaker ones.
// A spike that a weapon reaches is knocked down; one that misses stands in the wall a moment, harmless.
FIGHTERS.cactus={...FIGHTERS.cactus,name:'Manticore',color:'#9e2b33',speed:170,dmg:5.57,long:0.006,long3:0.033,cd:2,arms:[],
  desc:'Its spikes bristle, then fly at the rival in a fan. Hit it hard and it sheds more of them all round.',
  sig:['Quills','Two more spikes in every fan'],sfx:{hit:'',shot:''}};
BEHAVE.cactus={
  init(f){const S=f.s;S.t=.9;S.rear=0;S.q=[];S.shed=0;S.an=0;S.hs='';S.n=5+2*f.sig;S.shedAt=-9},
  hurt(f,src,dmg,m){
    const S=f.s;
    if(S.shed>0||dmg<f.max*.1/m.len||f.hp<=0)return;
    S.shed=1.2;S.shedAt=m.t;
    const n=7,a0=m.rnd()*RG4_TAU;
    for(let k=0;k<n;k++){const a=a0+k*RG4_TAU/n,c=dcos(a),s=dsin(a);S.q.push({x:f.x+c*(f.r+2),y:f.y+s*(f.r+2),vx:c*270,vy:s*270,k:.6,st:0})}
    rg4snd(m,f,'rw_shed',.7);
  },
  tick(f,e,m,rage){
    const D=FIGHTERS.cactus,S=f.s,Q=S.q;
    if(S.shed>0)S.shed-=DT;
    for(let i=Q.length-1;i>=0;i--){
      const q=Q[i];
      if(q.st>0){q.st-=DT;if(q.st<=0)Q.splice(i,1);continue}
      q.x+=q.vx*DT;q.y+=q.vy*DT;
      if(!e.gone&&e.hp>0&&dhyp(q.x-e.x,q.y-e.y)<e.r+3){
        m.events.push({k:'fx',n:'shards',x:q.x,y:q.y,num:2,col:'#efe6cf',lo:40,hi:110,size:1.5,i:f.i});
        rg4hurt(m,f,e,D.dmg*q.k*f.dmgMul*rage,'rw_quill');
        Q.splice(i,1);continue;
      }
      if(!e.gone&&rg4cut(e,q.x,q.y,3)){m.events.push({k:'parry',x:q.x,y:q.y});Q.splice(i,1);continue}
      if(q.x<2||q.x>AW-2||q.y<2||q.y>AW-2){q.x=Math.min(AW,Math.max(0,q.x));q.y=Math.min(AW,Math.max(0,q.y));q.st=.9}      // it stands in the wall a moment
    }
    if(S.rear>0){
      S.rear-=DT;
      if(!e.gone)S.an+=rg4turn(rg4wrap(rg4lead(f,e,310,.8)-S.an),6*DT);
      if(S.rear>0)return;
      for(let k=0;k<S.n;k++){
        const a=S.an+(k-(S.n-1)/2)*(S.n>5?.15:.18),c=dcos(a),s=dsin(a);
        Q.push({x:f.x+c*(f.r+6),y:f.y+s*(f.r+6),vx:c*310,vy:s*310,k:1,st:0});
      }
      rg4snd(m,f,'rw_volley',.75);
      return;
    }
    S.t-=DT;
    if(S.t<=0&&!e.gone&&e.hp>0){S.t=D.cd/f.spdMul;S.rear=.45;S.an=f.aim;rg4snd(m,f,'rw_bristle',.55)}
  },
  dealt(f,v,dmg,m){rg4hitSnd(f,v,dmg,m,'rw_quill',.15)}};

// ===== Laser =====
// Was: took aim along a line for 0.8 s and held a beam on that line (mechanics 4; too like the Railgun's shot).
// Now: (0) it charges for 1.8 s, and the charge is on the gun for anyone to see: three cells that fill one after
// another (S.ch, 0 to 1), a clunk for each. (1) Charged, it swings the gun back to one side of its rival (0.3 s: the
// wind-up). (2) The beam comes on and the gun swings right across, like a blade, through a wide arc that carries the
// beam over the rival's place and on to the wall beyond; whatever is in the beam burns for as long as it stays in it
// (a rival going the way the beam goes is burnt longest), and the wall end of the beam leaves a scorched track.
// Then the gun is empty and it charges again. It rolls on at its own pace through all of it.
// Unlike the Lighthouse (beams that are always on and turn with it) this is one cut, charged and spent. Unlike the
// Railgun (an instant shot down a locked line) it is a moving beam that has to pass over its rival.
const RG4_CHARGE=1.8,RG4_BACK=.3;
FIGHTERS.laser={...FIGHTERS.laser,dmg:8.66,long:0.006,long3:-0.025,cd:1.8,
  desc:'Its charge fills where you can see it. Then one burning beam swings right across the arena like a blade.',
  sig:['Overcharge','A wider swing that burns for longer'],sfx:{hit:'',shot:''}};
BEHAVE.laser={
  init(f){const S=f.s;S.mode=0;S.ch=.25;S.an=0;S.a0=0;S.a1=0;S.t=0;S.T=1;S.x2=f.x;S.y2=f.y;S.cd=0;S.hs='';S.cell=0;S.sc=0;S.lit=0;S.from=0},
  tick(f,e,m,rage){
    const D=FIGHTERS.laser,S=f.s;
    if(S.mode===0){
      if(!e.gone)S.an+=rg4turn(rg4wrap(f.aim-S.an),5*DT);
      S.ch=Math.min(1,S.ch+DT/RG4_CHARGE*f.spdMul);
      S.cell=Math.min(3,Math.floor(S.ch*3+1e-9));
      if(S.ch>=1&&!e.gone&&e.hp>0){
        // it starts ahead of its rival, on the side the rival is going round to, and swings back across it
        const rx=e.x-f.x,ry=e.y-f.y,cr=rx*(e.vy+e.ky)-ry*(e.vx+e.kx),sg=cr<0?-1:1,half=.85+.16*f.sig;
        S.mode=1;S.t=RG4_BACK;S.from=S.an;S.a0=f.aim+sg*half;S.a1=f.aim-sg*half;rg4snd(m,f,'rw_charged',.6);
      }
      return;
    }
    S.t-=DT;
    if(S.mode===1){
      S.an=S.from+rg4wrap(S.a0-S.from)*rg4ease(1-Math.max(0,S.t)/RG4_BACK);
      if(S.t>0)return;
      S.mode=2;S.T=S.t=.8+.18*f.sig;S.cd=0;S.sc=0;S.lit=0;S.an=S.a0;
      rg4snd(m,f,'rw_beam',.85);
      m.events.push({k:'fx',n:'shake',r:2,i:f.i});
    }
    // the beam, swinging from a0 to a1
    const u=1-Math.max(0,S.t)/S.T;
    S.an=S.a0+(S.a1-S.a0)*(.5*u+.5*u*u*(3-2*u));
    const c=dcos(S.an),s=dsin(S.an),L=rg4ray(f.x,f.y,c,s);
    S.x2=f.x+c*L;S.y2=f.y+s*L;
    S.cd-=DT;S.sc-=DT;
    if(S.sc<=0){S.sc=.11;m.events.push({k:'fx',n:'scorch',x:S.x2-c*4,y:S.y2-s*4,r:10,life:3.5,i:f.i})}
    if(S.cd<=0&&!e.gone&&e.hp>0&&distPS(e.x,e.y,f.x+c*f.r,f.y+s*f.r,S.x2,S.y2)<e.r+2.5){
      S.cd=.06;
      if(!S.lit){S.lit=1;rg4snd(m,f,'rw_sear',.7,1,e.x,e.y)}
      m.hurt(e,D.dmg*f.dmgMul*rage,f);
    }
    if(S.t<=0){S.mode=0;S.ch=0;S.cell=0}
  }};

// ===== Chainsaw =====
// Was: revs crept up while the bar was held on the rival, a hidden heat jammed it, a hit worth 15% stalled it for a
// moment (mechanics 4: none of it could be seen).
// Now revs are steps anyone can count (S.rev, 0 to 5): every cut takes it up one, and the higher it is the sooner the
// next cut comes (the chain is drawn running faster, the sparks come thicker, and each cut's sound is pitched higher).
// Left with nothing to cut it drops a step every second and a half. One hard blow (12% of its health as a first-rung
// fighter has it) stalls the engine: the chain stops dead, the revs are gone, and it has to pull the cord, three
// pulls you can see and hear, before it runs again. The bar points at the rival as before and the saw itself only bounces.
FIGHTERS.chainsaw={...FIGHTERS.chainsaw,dmg:12.09,long:0.125,long3:0.183,
  desc:'Every cut revs the engine higher, and the next cut comes sooner. One hard hit stalls it, and it must pull the cord to start again.',
  sig:['Bigger engine','Revs one step higher, and cuts faster still'],sfx:{hit:'',shot:''}};
BEHAVE.chainsaw={
  init(f){const S=f.s;S.rev=0;S.max=5+f.sig;S.an=0;S.c=0;S.stall=0;S.pt=0;S.pn=0;S.pull=0;S.on=0;S.len=24;S.idle=0;S.sn=-9;S.hs='';S.sp=0},
  tick(f,e,m,rage){
    const D=FIGHTERS.chainsaw,S=f.s;
    S.an+=rg4turn(rg4wrap(f.aim-S.an),7*DT);
    if(S.c>0)S.c-=DT;
    if(S.on>0)S.on-=DT;
    if(S.pull>0)S.pull-=DT;
    if(S.stall>0){                                         // stalled: it pulls the cord
      S.stall-=DT;S.pt-=DT;
      if(S.pt<=0&&S.pn<3){S.pn++;S.pt=.36;S.pull=.3;rg4snd(m,f,'rw_pull',.6,.9+.08*S.pn)}
      if(S.stall<=0){S.rev=0;S.idle=0;rg4snd(m,f,'rw_start',.8)}
      return;
    }
    const c=dcos(S.an),s=dsin(S.an);
    const on=!e.gone&&e.hp>0&&distPS(e.x,e.y,f.x+c*f.r,f.y+s*f.r,f.x+c*(f.r+S.len),f.y+s*(f.r+S.len))<e.r+2;
    if(on){
      S.on=.12;
      if(S.c<=0){
        const k=S.rev/S.max;
        S.c=.5/(1+.32*S.rev)/f.spdMul;
        m.hurt(e,D.dmg*f.dmgMul*rage,f);
        if(m.t-S.sn>.34){S.sn=m.t;rg4snd(m,f,'rw_saw',.55+.3*k,.8+.5*k,f.x+c*(f.r+S.len*.7),f.y+s*(f.r+S.len*.7))}
        m.events.push({k:'fx',n:'sparks',x:f.x+c*(f.r+S.len*.7),y:f.y+s*(f.r+S.len*.7),num:3+S.rev,col:'#ffd27a',dir:S.an+((S.sp=1-S.sp)?1.9:-1.9),spread:1.1,lo:70,hi:180+30*S.rev,life:.28,grav:220,i:f.i});
        if(S.rev<S.max)S.rev++;
        S.idle=0;
      }
    }else{
      S.idle+=DT;
      if(S.idle>1.5&&S.rev>0){S.rev--;S.idle=0}
    }
  },
  hurt(f,src,dmg,m){
    const S=f.s;
    if(S.stall>0||dmg<f.max*.12/m.len||f.hp<=0)return;
    S.stall=1.25;S.pn=0;S.pt=.22;S.rev=0;
    rg4snd(m,f,'rw_stall',.8);
    const c=dcos(S.an),s=dsin(S.an);
    m.events.push({k:'fx',n:'sparks',x:f.x+c*(f.r+S.len*.5),y:f.y+s*(f.r+S.len*.5),num:10,col:'#d7dde2',lo:80,hi:240,life:.28,i:f.i});
    m.knock(f,src,.6);
  }};

// ===== Bomb =====
// Rules as they were (the owner marked them 6: "polish at most"): the fuse burns down, it blows up, it lights the fuse
// again; every hit it takes shakes the fuse shorter. What is new is in the drawing half (a real fuse that burns
// shorter, fire that fills the blast's reach) and in the sound moments, which have their own names. The only event
// changes: the blast asks for one fireball as wide as its reach (it was a small one inside a ring that is no longer
// drawn), and the sparks a hit shakes off come from the fuse's end.
// The owner, 2026-12-30: "have its fuse be variable length and the longer the wider the blast and stronger the damage".
// Each time it lights a fuse it cuts one of its own length, anything from about half the middle one to half as long
// again. The blast is as big as the fuse it was lit with was long: a short fuse is a quick small bang, a long one a
// slow, wide, heavy one. A hit still shakes the fuse shorter, but the charge stays what it was.
const RG4_FUSE_A=-.82,RG4_FUSE_L=9.5;                      // the fuse: where on the rim it stands, and how long a second of it is
const RG4_FUSE_LO=.55,RG4_FUSE_HI=1.5;                     // the shortest and the longest fuse, against the middle one
FIGHTERS.bomb={...FIGHTERS.bomb,dmg:48.36,long:0.152,long3:0.279,desc:'A fuse burns down, then it blows up. Every fuse is a different length: the longer the fuse, the wider and harder the blast.',sfx:{hit:'',shot:''}};
BEHAVE.bomb={
  init(f,m){const S=f.s;S.mid=2.4-.12*f.sig;S.hs='';S.lit=0;S.boom=0;BEHAVE.bomb.cut(f,m)},
  cut(f,m){                                               // a new fuse: its length, and with it how wide and how hard the blast will be
    const S=f.s,k=RG4_FUSE_LO+(RG4_FUSE_HI-RG4_FUSE_LO)*m.rnd();
    S.k=k;S.full=S.fuse=S.mid*k;S.rad=(92+8*f.sig)*(.4+.6*k);S.pow=k*(.7+.3*k);
  },
  tick(f,e,m,rage){
    const D=FIGHTERS.bomb,S=f.s;
    if(S.boom>0)S.boom-=DT;
    if(S.lit>0)S.lit-=DT;                                  // (the new fuse catches without a sound: the owner, 2026-12-30, "Remove that horrible fuse sound from the bomb")
    S.fuse-=DT*f.spdMul;
    if(S.fuse>0)return;
    rg4snd(m,f,'rw_blast',.75+.35*S.k,1.25-.25*S.k);
    m.events.push({k:'fx',n:'explode',x:f.x,y:f.y,r:S.rad*.74,i:f.i});
    m.events.push({k:'fx',n:'shards',x:f.x,y:f.y,num:5+Math.round(4*S.k),col:'#3a3d42',lo:140,hi:260+120*S.k,life:.7,size:3,i:f.i});   // bits of casing
    if(S.k>1.15)m.events.push({k:'fx',n:'shake',r:2+3*(S.k-1),i:f.i});
    const d=gap(e,f)-e.r;
    if(!e.gone&&d<S.rad){m.hurt(e,D.dmg*S.pow*(1-.6*Math.max(0,d)/S.rad)*(1+.08*f.sig)*f.dmgMul*rage,f);m.knock(e,f)}
    f.hp=Math.max(1,f.hp-f.max*.03);
    BEHAVE.bomb.cut(f,m);S.lit=.35;S.boom=.5;
  },
  hurt(f,src,dmg,m){
    const S=f.s;
    S.fuse=Math.max(.12,S.fuse-.4);
    const L=f.r+2+RG4_FUSE_L*Math.max(0,S.fuse);
    m.events.push({k:'fx',n:'sparks',x:f.x+dcos(RG4_FUSE_A)*L,y:f.y+dsin(RG4_FUSE_A)*L,num:7,col:'#ffe2a0',lo:50,hi:170,life:.25,i:f.i});
  }};

// ===== Fisher =====
// Polish (5/6/5/5). The cast is as it was: a float thrown out on a line, which lies across the floor for four seconds;
// a rival that crosses the line is hooked. What follows is new. Until now the catch was reeled in along the line in
// one long slide, which looked like being dragged by nothing (and the owner marked every pull and grab low). Now the
// line hauls in TUGS: three of them, four tenths of a second apart, each a real push on the catch towards the Fisher
// (and a smaller one on the Fisher towards its catch), each seen (the rod bends, the line snaps straight) and heard.
// If the two touch while the hook is in, the Fisher lands its heavy blow and the hook comes out. After the last tug
// the hook tears free by itself.
const RG4_CAST=1.5;
FIGHTERS.fisher={...FIGHTERS.fisher,dmg:21.98,long:0.063,long3:0.063,
  desc:'Casts a line across the floor. Cross it and you are hooked: three hard tugs haul you in for a heavy blow.',
  sig:['Heavy tackle','A longer line, one more tug and a harder blow'],sfx:{hit:'',shot:''}};
BEHAVE.fisher={
  init(f){const S=f.s;S.fl=null;S.t=.5;S.hook=0;S.tug=0;S.n=0;S.bend=0;S.hs='';S.at=0;S.whip=0},
  tick(f,e,m,rage){
    const D=FIGHTERS.fisher,S=f.s;
    if(S.bend>0)S.bend-=DT;
    if(S.whip>0)S.whip-=DT;
    if(S.hook>0){
      const dx=f.x-e.x,dy=f.y-e.y,d=dhyp(dx,dy)||1,ux=dx/d,uy=dy/d;
      if(e.gone||e.hp<=0){S.hook=0;S.fl=null;S.t=RG4_CAST/f.spdMul;return}
      S.fl.x=e.x+ux*e.r*.9;S.fl.y=e.y+uy*e.r*.9;           // the hook is in the side of the catch that faces the rod
      S.tug-=DT;
      if(S.tug>0)return;
      if(S.n>=3+f.sig){                                    // the last tug is spent: the hook tears out
        S.hook=0;S.fl=null;S.t=RG4_CAST/f.spdMul;
        rg4snd(m,f,'rw_slip',.5,1,e.x,e.y);
        m.events.push({k:'fx',n:'sparks',x:e.x+ux*e.r,y:e.y+uy*e.r,num:4,col:'#fbf3df',dir:datan2(uy,ux),spread:1.4,lo:40,hi:120,i:f.i});
        return;
      }
      S.n++;S.tug=.4/f.spdMul;S.bend=.22;
      m.shove(e,ux,uy,KICK*1.05);
      rg4kick(f,m,-ux,-uy,KICK*.22);
      rg4hurt(m,f,e,D.dmg*.2*f.dmgMul*rage,'rw_tug');
      return;
    }
    const fl=S.fl;
    if(!fl){
      S.t-=DT;
      if(S.t<=0&&!e.gone&&e.hp>0){
        const an=rg4lead(f,e,340,.6)+(m.rnd()-.5)*.5;
        S.fl={x:f.x,y:f.y,an,out:1,d:0,range:125+30*f.sig,age:0};
        rg4snd(m,f,'rw_cast',.6);
      }
      return;
    }
    if(fl.out){
      fl.x+=dcos(fl.an)*340*DT;fl.y+=dsin(fl.an)*340*DT;fl.d+=340*DT;
      if(fl.d>=fl.range||fl.x<8||fl.x>AW-8||fl.y<8||fl.y>AW-8){fl.out=0;fl.x=rg4clamp(fl.x,8);fl.y=rg4clamp(fl.y,8);rg4snd(m,f,'rw_plop',.4,1,fl.x,fl.y)}
    }else{
      fl.age+=DT;
      if(fl.age>4){S.fl=null;S.t=RG4_CAST*.5/f.spdMul;return}
    }
    if(!e.gone&&e.hp>0&&gap(e,f)>f.r+e.r+5&&distPS(e.x,e.y,f.x,f.y,fl.x,fl.y)<e.r*.8){
      S.hook=1;S.n=0;S.tug=.3;S.whip=.16;S.wx=fl.x;S.wy=fl.y;fl.out=0;
      const dx=f.x-e.x,dy=f.y-e.y,d=dhyp(dx,dy)||1;
      fl.x=e.x+dx/d*e.r*.9;fl.y=e.y+dy/d*e.r*.9;
      rg4hurt(m,f,e,D.dmg*.2*f.dmgMul*rage,'rw_hook');
    }
  },
  touch:f=>f.s.hook>0?FIGHTERS.fisher.dmg*(1+.2*f.sig):0,
  dealt(f,v,dmg,m){
    const S=f.s;
    if(S.hs||!(S.hook>0)||!(f.cd>FIGHTERS.fisher.cd/f.spdMul-DT*.5)){rg4hitSnd(f,v,dmg,m,'punch');return}
    // the catch is landed: the heavy blow, and the hook comes out
    m.events.push({k:'snd',n:'rw_landed',x:v.x,y:v.y,i:f.i,v:1.1});
    m.events.push({k:'fx',n:'shards',x:(f.x+v.x)/2,y:(f.y+v.y)/2,num:8,col:'#b9b4a8',lo:70,hi:200,i:f.i});
    m.events.push({k:'fx',n:'shake',r:3.5,i:f.i});
    S.hook=0;S.fl=null;S.t=RG4_CAST/f.spdMul;m.knock(v,f);
  }};

// ===== Mech =====
// Idea 8, look 8: untouched. Mechanics 6 ("polish only if something is unclear"): I found nothing unclear (it marks
// the floor, a missile lands on the mark a second later), so its fights are step for step what they were. Sound 4:
// every moment now has its own name: the pods take aim (once a volley), each missile leaving, each missile landing,
// and its heavy step.
FIGHTERS.mech={...FIGHTERS.mech,sfx:{hit:'',shot:'rw_mlaunch'}};
BEHAVE.mech={
  init(f){f.s.t=1.1;f.s.ms=[];f.s.q=0;f.s.qt=0;f.s.st=.5},
  tick(f,e,m,rage){
    const D=FIGHTERS.mech,S=f.s,M=S.ms;
    S.st-=DT;
    if(S.st<=0){S.st=.8;if(!f.gone)rg4snd(m,f,'rw_mstep',.28)}
    S.t-=DT;
    if(S.t<=0&&!e.gone){S.t=2.3/f.spdMul;S.q=1+f.sig;S.qt=0;rg4snd(m,f,'rw_mlock',.5)}
    if(S.q>0){
      S.qt-=DT;
      if(S.qt<=0&&!e.gone){
        S.qt=.2;S.q--;
        const lead=.5+m.rnd()*.45,sc=S.q>0||f.sig?44:22,rad=36;
        M.push({x:p5clamp(e.x+e.vx*lead+(m.rnd()-.5)*sc,rad*.5),y:p5clamp(e.y+e.vy*lead+(m.rnd()-.5)*sc,rad*.5),sx:f.x,sy:f.y,r:rad,t:0});
        m.events.push({k:'shot',x:f.x,y:f.y,i:f.i});
        m.events.push({k:'fx',n:'sparks',x:f.x,y:f.y-f.r*.6,num:5,col:'#ffb347',dir:-1.57,spread:1.4,lo:60,hi:160,life:.2,i:f.i});
      }
    }
    for(let i=M.length-1;i>=0;i--){
      const q=M[i];
      q.t+=DT;
      if(q.t>=1){
        rg4snd(m,f,'rw_mboom',.9,1,q.x,q.y);
        m.events.push({k:'fx',n:'explode',x:q.x,y:q.y,r:34,i:f.i});
        m.events.push({k:'fx',n:'shards',x:q.x,y:q.y,num:6,col:'#5b554c',lo:80,hi:220,i:f.i});
        if(!e.gone&&dhyp(e.x-q.x,e.y-q.y)<q.r+e.r*.5){m.hurt(e,D.dmg*f.dmgMul*rage,f);m.knock(e,q)}
        M.splice(i,1);
      }
    }
  },
  touch:()=>FIGHTERS.mech.dmg*.3};

// ----- the Mimic and createMatch -----
// brawl-sim.js makes any build whose key is 'mimic' fight as a copy of its rival's class. That is the OLD Mimic, and
// it is done inside createMatch where no pack can reach it. So that the reworked Mimic can be seen and tested before
// the core file changes, createMatch is wrapped here: while the Mimic's row is this pack's (not on the page's
// "Now in the game" view, which puts the old row back), a Mimic's build goes in with its key as a String object, which
// the rules' own `key==='mimic'` test does not match and every table lookup still does, and the fighter's key is put
// back to the plain string the moment the match exists. Remove this block when the rules no longer copy.
const RG4_MIMIC_ROW=FIGHTERS.mimic,rg4create=createMatch;
createMatch=function(A,B,seed){
  if(FIGHTERS.mimic!==RG4_MIMIC_ROW||!(A&&A.key==='mimic')&&!(B&&B.key==='mimic'))return rg4create(A,B,seed);
  const un=b=>b&&b.key==='mimic'?Object.assign({},b,{key:new String('mimic')}):b;
  const m=rg4create(un(A),un(B),seed);
  for(const f of m.f)if(typeof f.key!=='string')f.key='mimic';
  return m;
};

// ----- what changed, for the review page -----
REWORK.monk={
  idea:'',
  mech:'He no longer stands still storing calm. He carries a staff that never stops turning and hits like any weapon. Every couple of seconds he crouches, leaps straight on the way he is already going, and comes down feet first: on his rival if it is there (a heavy blow that throws it clear), on the stone if not. While he is in the air nothing can reach him. Taken out: calm, the palm strike, the short stun.',
  look:'A real staff (a wooden pole bound in brass, made for him). The crouch is seen (he gathers small), the leap is seen (he rises, larger, over his own shadow, which stays on the floor), the landing is seen. No glow of light on the ball, no palm of light.',
  sound:'',
  sounds:[
    {name:'rw_staff',when:'His staff strikes the rival',want:'a hard wooden staff cracking against stone, short and dry (a bo staff blow)'},
    {name:'rw_leap',when:'He springs into the air',want:'a short sharp martial shout with a rush of cloth, half a second (a kiai, not a scream)'},
    {name:'rw_kick',when:'His flying kick lands on the rival',want:'a heavy body blow: a deep thud with a crack in it, the heaviest sound he makes'},
    {name:'rw_land',when:'He lands on the floor, having missed',want:'two bare feet slapping down on stone, a short low thud'}],
  needs:[],
  weak:'He lands about four kicks in ten; the rest come down on bare floor. A fast rival that changes course after he has left the ground is simply missed. In the air nothing can hit him for half a second, which is the one thing here that is close to the Ghost. His name is not drawn while he is in the air.'};
REWORK.tide={
  idea:'Tide is now Poseidon: the sea god with his trident. A crowned, bearded head for his emblem.',
  mech:'He draws his trident back and hurls it at where his rival is going. It turns round at whatever it strikes (the rival, a weapon, a wall) and flies home to his hand. Every third throw a wave rolls out behind the trident, spreading as it crosses the arena: it hurts once and gives one push as it passes. Nothing is carried anywhere. Taken out: the wave that picked the rival up and dashed it on the far wall.',
  look:'A real trident in his hand, drawn back before each throw and flying in the air. Drops of water stand on its prongs, one more with each throw: when all three are wet, the wave comes. The wave is the realistic breaking wave, now running the way he threw.',
  sound:'',
  sounds:[
    {name:'rw_throw',when:'He hurls the trident',want:'a heavy spear thrown hard: a low whoosh with weight in it'},
    {name:'rw_trident',when:'The trident strikes the rival',want:'steel prongs stabbing into something solid, a short hard metallic stab'},
    {name:'rw_tclang',when:'The trident strikes a wall',want:'a steel fork ringing off stone, one bright clang'},
    {name:'rw_catch',when:'The trident flies back into his hand',want:'a wooden shaft slapping into a palm, short and dry'},
    {name:'rw_wave',when:'The wave rolls out behind the third throw',want:'a big wave surging forward, a second of rushing water (a rush, not a splash)'},
    {name:'rw_crash',when:'The wave breaks over the rival',want:'a wall of water slapping down hard on something, heavy and wet'}],
  needs:['A gold or bronze trident of his own would suit a god better: he carries the plain steel one (trident2).'],
  weak:'The wave is wide and nearly always catches its rival (about eight in ten), so it is not much of a dodge. In a short fight there may be only one wave. While the trident is out he does nothing at all.'};
REWORK.smith={
  idea:'',
  mech:'No more plates. Every blow he lands heats the hammer one step, and you can see it on the head: orange, yellow, white. A blow struck with the head white hot is three times as hard, throws the rival clear in a shower of sparks, and leaves the hammer cold. He starts each fight with the hammer already yellow, straight from the forge, so the first white-hot blow comes early. He swings a little faster than before. Taken out: the plates and what they stopped.',
  look:'The hammer is the same real hammer; its head is now coloured by its heat, sheds embers when hot, and burns with real fire when white. Nothing is stuck on the ball any more.',
  sound:'',
  sounds:[
    {name:'rw_anvil',when:'His hammer strikes the rival (and rings higher as it heats)',want:'a smith’s hammer ringing on an anvil, one clear heavy ring'},
    {name:'rw_whitehot',when:'The white-hot blow lands',want:'a huge hammer blow on hot iron: a deep clang with a hiss and a spit of sparks after it'}],
  needs:[],
  weak:'A first-rung fight is only four or five hammer blows, so the white-hot blow is seen once, sometimes twice. A rival that never comes near (a shooter) leaves the hammer at whatever colour it had. It is "every fourth blow", but the count is the colour of the hammer.'};
REWORK.tornado={
  idea:'Tornado is now a Djinn: a genie whose lower half is a whirlwind (the wind on the ball is kept). His emblem is a djinn with folded arms.',
  mech:'He no longer catches anyone. Every two and a half seconds scimitars rise spinning out of his wind, and he flings them in a fan at where his rival is going. One that reaches the rival cuts it. One that misses sticks in the wall, point first, and for nearly two seconds is still sharp: run onto it and it cuts. Then it crumbles. A rival with a weapon can knock them out of the air. Taken out: the grab, the whirl, the throw at the wall.',
  look:'The wind bands on the ball are as they were. The blades are real curved swords: they grow out from behind him, spin in flight and quiver when they stick.',
  sound:'',
  sounds:[
    {name:'rw_conjure',when:'Scimitars rise out of his wind',want:'several blades being drawn at once, a ringing steel shing, slightly unearthly'},
    {name:'rw_fling',when:'He flings the fan of blades',want:'heavy blades whipping through the air together, one quick whoosh'},
    {name:'rw_scim',when:'A scimitar cuts the rival',want:'a sword slash that bites, a sharp slicing cut'},
    {name:'rw_stick',when:'A scimitar sticks in the wall',want:'a blade thudding point first into wood or mortar and quivering'}],
  needs:['A true scimitar (broad curved blade, gilded hilt): the blades are the Pirate’s cutlass picture, which is close.'],
  weak:'His body does nothing but carry the wind: all he is, is the fan every two and a half seconds. At long range the fan has spread and often one blade or none hits. Blades stuck in a wall catch a rival only now and then.'};
REWORK.mimic={
  idea:'Still the Mimic, but it no longer copies anyone. It is the chest monster: a treasure chest that bites.',
  mech:'It rolls about as a shut chest and does nothing. When its rival comes within a bite’s reach the lid flies open, it lunges and its jaws snap: a heavy bite that throws the rival off, or a clack on empty air. Then it has to settle: the lid sinks slowly shut, and only after that can it open again. Taken out: becoming a copy of the rival.',
  look:'Shut, it is plainly a chest: a banded wooden lid with handles lies over the ball. Open, the lid is thrown back, the ball inside shows, and teeth stand all round the front of it and along the lid.',
  sound:'',
  sounds:[
    {name:'rw_creak',when:'The lid flies open',want:'a heavy wooden lid wrenched open fast, a creak with a snarl in it'},
    {name:'rw_chomp',when:'Its bite lands on the rival',want:'big wooden jaws slamming shut on something, a crunching chomp'},
    {name:'rw_snap',when:'It bites and misses',want:'a wooden lid clacking shut on nothing, hollow'},
    {name:'rw_shut',when:'The lid settles shut again',want:'a chest lid coming to rest and a latch dropping, soft'}],
  needs:['An open-chest picture with the teeth modelled into the lid and the box. The teeth are the Urchin’s spike picture stood round the ball, and the open lid is the shut lid drawn squeezed.'],
  weak:'It is a box drawn over a ball: weapons reach the ball, so the chest’s corners stick out a little past what can be hit. About half its bites land. A rival that keeps away (a shooter that never closes) leaves it a harmless chest: its longest stretch with nothing to do was 10 seconds in 200 fights. It needs a change in the rules file to exist in the game at all (the rules still turn any Mimic into a copy).'};
REWORK.cactus={
  idea:'Cactus is now a Manticore: the red lion that shoots the spikes of its tail. A roaring lion for its emblem.',
  mech:'It shoots when it means to, not whenever it is bumped. Every two seconds the spikes on the side facing its rival stand up long and lean together, then fly at where the rival is going in a fan of five. And when it is struck hard it sheds seven more all round, weaker ones. A rival with a weapon can knock spikes out of the air. Taken out: the burst at every bump and wall, and the prickly body that hurt to touch.',
  look:'Real spikes round its rim (the cone picture), short until they bristle; the bristling is the wind-up, so there is no tail stuck on the ball. Flying spikes are thin and pale and stand in the wall a moment when they miss.',
  sound:'',
  sounds:[
    {name:'rw_bristle',when:'Its spikes bristle before a volley',want:'quills rattling up, a dry rattle like a porcupine or a rattlesnake, short'},
    {name:'rw_volley',when:'The fan of spikes is fired',want:'several darts loosed at once: a tight flutter of thin whips through the air'},
    {name:'rw_quill',when:'A spike sticks in the rival',want:'a small sharp stab, a dart thudding into something firm'},
    {name:'rw_shed',when:'Struck hard, it sheds spikes all round',want:'a burst of quills clattering out in every direction, with a low animal snarl'}],
  needs:['A proper manticore tail (segmented, with a cluster of spikes) if a tail is wanted at all: I left it out because a tail stuck on a ball has been rejected before.'],
  weak:'Without a tail it could be read as a spiky lion rather than a manticore. Up close nearly the whole fan hits; from far away one spike or none. It cannot shed twice within 1.2 seconds, so a rival that hits fast sets it off only now and then.'};
REWORK.laser={
  idea:'',
  mech:'It charges for nearly two seconds, and the charge is on the gun to see: three cells fill one after another and the light at its mouth grows. Charged, it swings the gun to one side of its rival, the beam comes on, and the gun swings right across like a blade, so the beam sweeps over the rival and on to the wall. Whatever is in the beam burns for as long as it stays in it. Then it is empty and charges again. Unlike the Lighthouse its beam is not always on; unlike the Railgun it does not fire down one fixed line. Taken out: the aiming line and the beam held still along it.',
  look:'The same ray gun, with three cells on it that light up and a bead of light at its mouth that grows and whitens as it charges. The beam is a hard bright red line with a white core; where it meets the wall it throws sparks and leaves a scorched track.',
  sound:'',
  sounds:[
    {name:'rw_charged',when:'The third cell fills and the gun swings back',want:'a heavy switch thrown and a rising whine cut short: mechanical, not a synth bleep'},
    {name:'rw_beam',when:'The beam comes on and sweeps',want:'a searing beam held for a second: a hard roaring hiss like a cutting torch'},
    {name:'rw_sear',when:'The beam passes over the rival',want:'something scorched in an instant, a sharp sizzle'}],
  needs:[],
  weak:'The sweep nearly always crosses its rival (about nine times in ten) but only for a moment: two or three small burns. A rival moving the same way as the sweep is burnt much longer, which is the only thing that makes one sweep differ from the next. The cells on the gun are small on a phone.'};
REWORK.chainsaw={
  idea:'Still the Chainsaw. Sharpened to one thing you can follow: cut, rev higher, cut sooner, until something hits it hard.',
  mech:'Revs are steps you can count, from idle up to five. Every cut takes it up one, and the higher it is the sooner the next cut comes. Left with nothing to cut it drops a step every second and a half. One hard blow stalls it dead: the chain stops, the revs are gone, and it pulls its cord three times before it runs again. The bar points at the rival as before. Taken out: the hidden heat that jammed it, and revs that crept up unseen.',
  look:'The same saw. The chain is seen running faster with each step and blurs from the third; the bar shakes more as it revs; where it is in the rival it is drawn bitten into its side. Stalled, the chain stands still and a cord and handle are yanked out of the engine three times.',
  sound:'',
  sounds:[
    {name:'rw_saw',when:'The saw cuts the rival (pitched higher with every step of revs)',want:'a chainsaw biting into something hard, a third of a second of snarling chain'},
    {name:'rw_stall',when:'A hard hit stalls the engine',want:'a small engine choking and dying: a cough, a sputter, silence'},
    {name:'rw_pull',when:'It pulls the starter cord (three times)',want:'a starter cord yanked: the ratchet and one cough of the engine that does not catch'},
    {name:'rw_start',when:'The engine catches again',want:'a chainsaw engine catching and settling to idle, under a second'}],
  needs:['A proper pull handle: the handle on the cord is the drumstick picture, very small.'],
  weak:'Against a heavy hitter (the Ogre) it is stalled by nearly every blow and never gets past the second step. Against a rival that keeps away it idles. In 200 fights its longest stretch without cutting or pulling was 13 seconds.'};
REWORK.bomb={
  idea:'',
  mech:'The fuse burns down, it blows up (worse the nearer you are, and it costs the Bomb a little), and it lights a new fuse. New: every fuse is a different length, from about a second and a third to three and a half. The longer the fuse, the wider the blast and the harder it hits: a short fuse is a quick small bang, a long one a slow, wide, heavy one. Every hit it takes still shakes the fuse shorter, and the charge stays what it was. Taken out: the hiss when a new fuse is lit.',
  look:'A real bomb: a cord fuse stands out of its side from a brass collar, burning at its end with real fire. The cord is as long as the time that is left, so a long fuse is plainly long and curls over. The blast is one ball of real fire as wide as that blast reaches. Taken out: the fuse drawn as an arc round the rim and the number badge.',
  sound:'',
  sounds:[
    {name:'rw_blast',when:'It blows up',want:'a black-powder bomb going off close by: a deep boom with a crack on the front of it'}],
  needs:[],
  weak:'The fuse stands out at one fixed place on the rim, so near the top-right wall its end is cut off by the wall. How big the next blast will be is told only by how long the fuse is. Fuse lengths are random, so two fights with the same builds differ more than before.'};
REWORK.fisher={
  idea:'Still the Fisher. Sharpened: the line is a line, the hook is a hook, and the catch is hauled, not slid.',
  mech:'The cast is as before: a lure is thrown out on a line that lies across the floor for four seconds, and a rival that crosses the line is hooked. What is new is the haul: three hard tugs, four tenths of a second apart, each a real pull on the catch towards the Fisher. If the two touch while the hook is in, the Fisher lands its heavy blow. After the third tug the hook tears free. Taken out: the long steady reel that slid the rival across the arena.',
  look:'A real lure with hooks on the end of the line. The line has a shadow and sags while it waits, and snaps straight on each tug as the rod jerks back. Hooked, the lure is seen in the side of the rival that faces the rod. No dotted loops, no words.',
  sound:'',
  sounds:[
    {name:'rw_cast',when:'It casts',want:'a rod whipped forward and line running off the reel, a quick whirr'},
    {name:'rw_plop',when:'The lure lands on the floor',want:'a small metal lure dropping onto stone, a light clack'},
    {name:'rw_hook',when:'The rival crosses the line and is hooked',want:'a fishing line snapping taut, a twang'},
    {name:'rw_tug',when:'Each tug on the line',want:'a reel’s ratchet cranked hard for an instant, a short zip'},
    {name:'rw_landed',when:'The heavy blow, when the catch is hauled in',want:'a big wet slap and thud, like a heavy fish landed on a deck'},
    {name:'rw_slip',when:'The hook tears free',want:'a line snapping or pinging loose, small'}],
  needs:[],
  weak:'It is still a pull on the rival, which the owner marks low everywhere: it is three visible yanks now, but it is still a pull. About four hooks in five end in the heavy blow, so being hooked is nearly always the whole exchange.'};
REWORK.mech={
  idea:'',mech:'',look:'',
  sound:'Every moment has its own sound to choose: the pods taking aim, each missile leaving, each missile landing, and its heavy step. Nothing else about it is changed.',
  sounds:[
    {name:'rw_mlock',when:'Its pods take aim and the mark appears on the floor',want:'heavy machinery swivelling and locking: a servo turn ending in a solid clack'},
    {name:'rw_mlaunch',when:'A missile leaves the pod',want:'a small rocket leaving its tube: a sharp hiss and whoosh'},
    {name:'rw_mboom',when:'A missile lands',want:'a missile hitting the ground: a hard, short explosion'},
    {name:'rw_mstep',when:'Its step (about once a second, quiet)',want:'one heavy metal footfall with a breath of hydraulics'}],
  needs:[],
  weak:'The step is not tied to anything you can see (the ball has no legs): if it grates, it should simply go.'};

// ---------- art ----------
// Drawing for the eleven. What a fighter carries is a model picture (art/weapons): the Monk's staff (g4bo, made for
// this pack), Poseidon's trident (trident2), the Blacksmith's hammer, the Djinn's scimitars (cutlass), the Mimic's
// chest (g4chest) and teeth (spike), the Manticore's spikes (spike, spine), the Laser's gun (raygun), the saw, the
// Fisher's rod and lure (g4lure). Lines that are lines (a fishing line, a fuse, a pull cord) are drawn as lines; fire
// is the engine's film of fire (FX.flame); nothing glows, no ring or dotted mark shows a reach.
// Nothing here writes to a fighter or the match while a fight is on: only the rest() hooks do, after it is decided.
const RG4_ART=typeof ART!=='undefined'&&!!ART&&!!ART.ok&&typeof document!=='undefined';
if(RG4_ART){
  ART.register('g4bo',[194,28]);ART.register('g4chest',[171,102,150,90,8]);ART.register('g4lure',[82,42,72,43.2,8]);ART.register('trident2',[194,126]);
  ART.HELD.monk='g4bo';                                   // the Monk's arm (the game's Monk has no arm, so this changes nothing there)
  ART.use('monk',['g4bo']);ART.use('tide',['trident2']);ART.use('tornado',['cutlass']);ART.use('mimic',['g4chest','spike']);
  ART.use('cactus',['spike','spine']);ART.use('fisher',['rod','g4lure']);ART.use('chainsaw',['saw','saw2','stick']);ART.use('smith',['hammer']);
}
const RG4_PI=Math.PI,RG4_T2=Math.PI*2;
const rg4now=()=>typeof NOW==='number'&&NOW===NOW?NOW:0;
const rg4pic=n=>RG4_ART?ART.strip(n):null;
const rg4ink=a=>{if(typeof resetInk==='function')resetInk(a);else g.globalAlpha=a};
// a picture anywhere: (x,y) is where its model's origin goes, len the arena length of one model unit (see ART.drawAt)
function rg4loose(n,x,y,an,len,o){const T=rg4pic(n);if(!T)return false;const a=g.globalAlpha;ART.drawAt(g,T,x,y,an,len,a,o);rg4ink(a);return true}
// a held-weapon picture set into the side of a ball at (x,y) of radius r
function rg4held(n,x,y,r,an,len){const T=rg4pic(n);if(!T)return false;const a=g.globalAlpha;ART.drawHeld(g,x,y,r,T,an,len,a,0);rg4ink(a);return true}
const rg4foe=(f,m)=>m&&m.f?m.f[1-f.i]:null;
const rg4match=()=>typeof MATCH!=='undefined'?MATCH:null;
// the emblem of a re-themed fighter, for where the ball is not a picture (the tests, a browser without Path2D)
function rg4crest(key){return function(fg,bg){
  const E=typeof EMBLEMS!=='undefined'?EMBLEMS[key]:null;
  if(!E||typeof Path2D==='undefined'){if(typeof plainCrest==='function')plainCrest(fg,bg);return}
  const p=E.rg4p||(E.rg4p=new Path2D(E.d)),k=(E.k||1)*1.5/512;
  g.translate(E.x||0,E.y||0);g.scale(k,k);g.translate(-256,-256);g.fillStyle=fg;g.fill(p);
}}
// a line that is a line: a dark underline for its shadow, then the cord itself
function rg4cord(path,col,w){g.lineCap='round';g.lineJoin='round';g.save();g.translate(.5,.9);g.strokeStyle='rgba(0,0,0,.4)';g.lineWidth=w+.5;path();g.stroke();g.restore();g.strokeStyle=col;g.lineWidth=w;path();g.stroke()}

// ----- Monk -----
// On the floor he is the ball with his staff as its arm, drawn by the game like any weapon. In the air the game would
// draw him faint where his shadow is (f.gone), so back() moves that drawing off the page and over() draws him himself:
// lifted, a little larger, staff and all, with his shadow left on the floor under him (under()).
const RG4_AWAY=1e5;
function rg4monkLift(S){const u=Math.max(0,Math.min(1,S.u));return Math.sin(RG4_PI*u)}
LOOKS.monk={
  crest:(LOOKS.monk||{}).crest,
  arm(f,A,x1,y1,x2,y2,an){g.lineCap='round';g.strokeStyle='#090b0d';g.lineWidth=4;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();g.strokeStyle='#9a6a3a';g.lineWidth=2.6;g.stroke()},
  under(f){
    const S=f.s;if(S.mode!==2||!f.gone)return;
    const h=rg4monkLift(S),r=f.r*(1-.2*h);
    g.fillStyle='rgba(0,0,0,'+(.6-.22*h).toFixed(3)+')';g.beginPath();g.ellipse(f.x+2+h*4,f.y+3+h*6,r*1.04,r*.92,.6,0,RG4_T2);g.fill();
  },
  back(f){
    const S=f.s;
    if(S.mode===2&&f.gone){g.translate(RG4_AWAY,0);return}
    const k=S.mode===1?1-.1*rg4ease(1-Math.max(0,S.t)/RG4_CROUCH):S.ld>0?1-.08*Math.min(1,S.ld/.3):1;      // gathered for the leap; taking the landing
    if(k<1){g.translate(f.x,f.y);g.scale(k,k);g.translate(-f.x,-f.y)}
  },
  over(f){
    const S=f.s;if(S.mode!==2||!f.gone)return;
    g.translate(-RG4_AWAY,0);
    const h=rg4monkLift(S),k=1+.2*h,x=f.x-h*7,y=f.y-h*23,r=f.r*k,A=f.arms[0],col=f.col||FIGHTERS.monk.color;
    g.globalAlpha=1;
    if(RG4_ART){
      const pic=ART.pictureOf(f,col),T=ART.strip('g4bo');
      if(pic)ART.drawBall(g,pic,x,y,r,1,false,false);
      if(T&&A)ART.drawHeld(g,x,y,r,T,f.ang*A.rate+A.a,A.l*k,1,0);
    }else{g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,RG4_T2);g.fill()}
    rg4ink(1);
  },
  rest(f){const S=f.s;if(S.mode===2){S.u=Math.min(1,S.u+DT/RG4_AIR);if(S.u>=1){S.mode=0;f.gone=false;S.ld=.3}}else if(S.mode===1)S.mode=0;if(S.ld>0)S.ld-=DT}};

// ----- Poseidon -----
// The wave is a picture of a breaking wave seen from above, made once from layered noise the way the game's own Tide
// wave is (brawl-parts3.js): an uneven front of thick foam, a dark hollow behind it, water thinning to nothing, lace.
// It is drawn exactly where the rules' front is, as wide as the rules' wave is at that moment, its ends lagging a little.
const RG4W={PXU:2.5,DEEP:96,NF:3,TEX:[],job:null,bad:false};
function rg4waveWork(){
  const W=RG4W;if(W.bad||(W.TEX.length>=W.NF&&!W.job)||typeof document==='undefined')return;
  const TW=Math.round(AW*W.PXU),TH=Math.round(W.DEEP*W.PXU);
  const h3=(x,y,z)=>{let h=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,1440662683);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296};
  const lp=(a,b,t)=>a+(b-a)*t;
  const vn=(x,y,z)=>{const xi=Math.floor(x),yi=Math.floor(y),zi=Math.floor(z),xf=x-xi,yf=y-yi,zf=z-zi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),w=zf*zf*(3-2*zf);
    return lp(lp(lp(h3(xi,yi,zi),h3(xi+1,yi,zi),u),lp(h3(xi,yi+1,zi),h3(xi+1,yi+1,zi),u),v),lp(lp(h3(xi,yi,zi+1),h3(xi+1,yi,zi+1),u),lp(h3(xi,yi+1,zi+1),h3(xi+1,yi+1,zi+1),u),v),w)};
  try{
    if(!W.job){const cv=document.createElement('canvas');cv.width=TW;cv.height=TH;const c=cv.getContext('2d');W.job={cv,c,im:c.createImageData(TW,TH),y:0,z:W.TEX.length*.38+4}}
    const J=W.job,d=J.im.data,z=J.z,end=Math.min(TH,J.y+26);
    for(let py=J.y;py<end;py++)for(let px=0;px<TW;px++){
      const u=px/W.PXU,v=py/W.PXU,edge=2+13*vn(u*.022,3.3,z)+4.5*vn(u*.085,9.1,z*2),dd=v-edge;
      if(dd<0)continue;
      const f=Math.max(0,1-dd/40),tail=Math.max(0,1-dd/(W.DEEP-22));
      const rid=Math.abs(2*(vn(u*.11,v*.11,z)*.65+vn(u*.27,v*.27,z+5)*.35)-1),sp=vn(u*.7,v*.7,z+11);
      let r,gg,b,a;
      if(dd<2.4+3.6*vn(u*.16,1.7,z)||rid<f*f*.4||(f>.25&&sp>1.08-f*.3)){const k=dd<4?1:.75+.25*f;r=236+14*k;gg=246+6*k;b=255;a=dd<5?.97:.55+.4*f}
      else{const s=vn(u*.045,v*.03,z+2)*.6+vn(u*.13,v*.1,z+8)*.4,trough=Math.max(0,1-Math.abs(dd-9)/8),L=Math.max(0,Math.min(1,s*1.2-.1-trough*.45));r=16+66*L;gg=84+88*L;b=146+72*L;a=.84*Math.pow(tail,1.1)}
      const o=(py*TW+px)*4;d[o]=r;d[o+1]=gg;d[o+2]=b;d[o+3]=a*255;
    }
    J.y=end;
    if(end>=TH){J.c.putImageData(J.im,0,0);W.TEX.push(J.cv);W.job=null}
  }catch(err){W.bad=true}
}
if(RG4_ART)try{setTimeout(function rg4w(){rg4waveWork();if(RG4W.TEX.length<RG4W.NF&&!RG4W.bad)setTimeout(rg4w,30)},1800)}catch(err){}
function rg4drops(f,an,len,n){                            // water standing on the prongs: how many throws the wave is away
  const c=Math.cos(an),s=Math.sin(an),tip=f.r+len,off=[[0,0],[-1.6,7.4],[-1.6,-7.4]];
  for(let k=0;k<n&&k<3;k++){
    const x=f.x+c*(tip+off[k][0])-s*off[k][1]*len/27,y=f.y+s*(tip+off[k][0])+c*off[k][1]*len/27,r=2.5;
    g.fillStyle='rgba(8,30,60,.5)';g.beginPath();g.arc(x+.4,y+.6,r+.5,0,RG4_T2);g.fill();
    g.fillStyle='#4aa3e6';g.beginPath();g.arc(x,y,r,0,RG4_T2);g.fill();
    g.fillStyle='#c9ecff';g.beginPath();g.arc(x-.3,y-.4,r*.62,0,RG4_T2);g.fill();
    g.fillStyle='#ffffff';g.beginPath();g.arc(x-.9,y-1,.7,0,RG4_T2);g.fill();
  }
}
LOOKS.tide={
  crest:rg4crest('tide'),
  under(f){
    if(RG4W.TEX.length<RG4W.NF){rg4waveWork();rg4waveWork()}
    const w=f.s.w;if(!w)return;
    const a0=g.globalAlpha,fade=Math.min(1,w.p/26)*Math.min(1,Math.max(0,(w.end-w.p)/40)),H=w.h,n=16;
    g.save();g.translate(w.x+w.c*w.p,w.y+w.s*w.p);g.rotate(Math.atan2(w.c,-w.s));
    if(RG4W.TEX.length){
      const T=RG4W.TEX[Math.min(RG4W.TEX.length-1,[0,1,2,1][Math.floor(rg4now()*11)%4])],P=RG4W.PXU;
      g.imageSmoothingEnabled=true;
      for(let k=0;k<n;k++){                                // in strips, so its ends can lag behind and thin out
        const u0=-1+2*k/n,u1=-1+2*(k+1)/n,um=(u0+u1)/2,bow=13*um*um*(H/80);
        g.globalAlpha=a0*fade*(1-um*um*um*um);
        g.drawImage(T,(AW/2+u0*H)*P,0,(u1-u0)*H*P,T.height,u0*H,-11+bow,(u1-u0)*H+.35,RG4W.DEEP*.8);
      }
    }else{g.globalAlpha=a0*fade*.6;g.fillStyle='#3f8fd1';g.fillRect(-H,0,2*H,40);g.fillStyle='#eaf7ff';g.fillRect(-H,-2,2*H,5)}
    g.restore();g.globalAlpha=a0;
  },
  over(f){
    const S=f.s;if(S.tr)return;                           // out of his hand
    const back=S.arm>0?rg4ease(1-S.arm/.3):0,an=S.arm>0?S.an:f.aim,len=27-11*back;
    if(!rg4held('trident2',f.x,f.y,f.r,an,len)){const c=Math.cos(an),s=Math.sin(an);g.strokeStyle='#cfd8e6';g.lineWidth=2.4;g.beginPath();g.moveTo(f.x+c*f.r,f.y+s*f.r);g.lineTo(f.x+c*(f.r+len),f.y+s*(f.r+len));g.stroke()}
    rg4drops(f,an,len,(S.n%3)+1);
  },
  top(f){
    const q=f.s.tr;if(!q)return;
    const c=Math.cos(q.an),s=Math.sin(q.an),L=30,k=q.out?1:.55;
    if(!rg4loose('trident2',q.x-c*L*k,q.y-s*L*k,q.an,L,{lift:7})){g.strokeStyle='#cfd8e6';g.lineWidth=2.4;g.beginPath();g.moveTo(q.x-c*L*k,q.y-s*L*k);g.lineTo(q.x+c*L*(1-k),q.y+s*L*(1-k));g.stroke()}
  },
  amb(f,e,m,dt){
    const S=f.s,w=S.w;
    if(m.over||typeof FX==='undefined')return;
    if(!S.tr&&S.n%3===2&&!f.gone)for(let n=FX.due(f.i,'rg4pd',7,dt);n>0;n--){const an=S.arm>0?S.an:f.aim;FX.drops(f.x+Math.cos(an)*(f.r+24)+(Math.random()-.5)*14,f.y+Math.sin(an)*(f.r+24)+(Math.random()-.5)*14,1,'#9fd0f2',{dir:1.5708,spread:.6,lo:10,hi:45})}
    if(!w)return;
    const px=w.x+w.c*w.p,py=w.y+w.s*w.p,dir=Math.atan2(w.s,w.c);
    for(let n=FX.due(f.i,'rg4ws',26,dt);n>0;n--){const u=(Math.random()*2-1)*w.h;FX.sparks(px-w.s*u,py+w.c*u,1,'#eaf7ff',{dir,spread:1.3,lo:20,hi:95,life:.3,size:1.1})}
    for(let n=FX.due(f.i,'rg4wb',8,dt);n>0;n--){const u=(Math.random()*2-1)*w.h,b=10+Math.random()*36;FX.bubbles(px-w.s*u-w.c*b,py+w.c*u-w.s*b,1,'#bfe4ff')}
  },
  rest(f,m,won){                                          // a wave on its way runs out; the trident comes home
    const S=f.s,w=S.w,q=S.tr;
    if(w){if(!won)S.w=null;else{w.p+=RG4_WAVE*DT;w.h=Math.min(w.hw,f.r+6+w.p*.95);if(w.p>w.end)S.w=null}}
    S.arm=0;
    if(!q)return;
    if(!won){S.tr=null;return}
    if(q.out){q.x+=q.vx*DT;q.y+=q.vy*DT;if(q.x<4||q.x>AW-4||q.y<4||q.y>AW-4){q.out=0;q.sp=90}return}
    q.sp=Math.min(430,q.sp+900*DT);
    const dx=f.x-q.x,dy=f.y-q.y,d=Math.hypot(dx,dy)||1;
    if(d<f.r+8){S.tr=null;return}
    q.x+=dx/d*q.sp*DT;q.y+=dy/d*q.sp*DT;q.an+=rg4turn(rg4wrap(Math.atan2(-dy,-dx)-q.an),9*DT);
  }};

// ----- Blacksmith -----
// The hammer is the game's hammer picture. Its head is painted over with the same picture stained the colour of hot
// iron (orange, yellow, white), which is all the count there is; hot iron sheds embers, and white-hot iron spits
// sparks and carries a lick of real fire.
const RG4_HOT={cols:['','rgba(255,104,18,.66)','rgba(255,206,58,.8)','rgba(255,251,228,.94)'],made:{},blank:null};
function rg4hotHead(T,heat){
  let E=RG4_HOT.made[heat];if(E&&E.src===T.img)return E.T;
  try{
    const cv=document.createElement('canvas');cv.width=T.img.width;cv.height=T.img.height;
    const q=cv.getContext('2d'),x0=Math.round(T.fw*.745);
    q.drawImage(T.img,x0,0,T.fw-x0,T.img.height,x0,0,T.fw-x0,T.img.height);
    q.globalCompositeOperation='source-atop';q.fillStyle=RG4_HOT.cols[heat];q.fillRect(0,0,cv.width,cv.height);
    if(!RG4_HOT.blank){RG4_HOT.blank=document.createElement('canvas');RG4_HOT.blank.width=T.img.width;RG4_HOT.blank.height=T.img.height}
    E=RG4_HOT.made[heat]={src:T.img,T:Object.assign({},T,{img:cv,sh:RG4_HOT.blank,ven:null,tints:null})};
    return E.T;
  }catch(err){return null}
}
function rg4hammer(f){for(const A of f.arms)if(!A.extra)return A;return null}
LOOKS.smith={
  crest:(LOOKS.smith||{}).crest,arm:(LOOKS.smith||{}).arm,
  over(f){
    const S=f.s,A=rg4hammer(f),heat=S.heat|0;
    if(!A||heat<1||!RG4_ART)return;
    const T=ART.strip('hammer');if(!T)return;
    const an=f.ang*A.rate+A.a,H=rg4hotHead(T,Math.min(3,heat)),a=g.globalAlpha;
    if(H)ART.drawHeld(g,f.x,f.y,f.r,H,an,A.l,a,0);
    rg4ink(a);
    if(heat>=3&&typeof FX!=='undefined'&&FX.flame){
      const d=f.r+A.l*.873,t=rg4now();
      FX.flame(g,f.x+Math.cos(an)*d,f.y+Math.sin(an)*d,8.5,.16+.3*((t*2.3)%1),t*2.1);
      FX.flame(g,f.x+Math.cos(an)*d,f.y+Math.sin(an)*d,6.5,.16+.3*((t*2.3+.5)%1),-t*1.7);
    }
  },
  amb(f,e,m,dt){
    const S=f.s,A=rg4hammer(f),heat=S.heat|0;
    if(m.over||f.gone||!A||heat<1||typeof FX==='undefined')return;
    const an=f.ang*A.rate+A.a,d=f.r+A.l*.873,x=f.x+Math.cos(an)*d,y=f.y+Math.sin(an)*d;
    for(let n=FX.due(f.i,'rg4he',3+5*heat,dt);n>0;n--)FX.embers(x+(Math.random()-.5)*8,y+(Math.random()-.5)*8,1,heat>=3?'#fff0c0':heat===2?'#ffd75a':'#ff8a2a',{lo:4,hi:26,life:.55});
    if(heat>=3)for(let n=FX.due(f.i,'rg4hs',11,dt);n>0;n--)FX.sparks(x,y,1,'#fff6dc',{lo:40,hi:150,life:.25,grav:180,size:1});
  },
  rest(f){if(f.s.big>0)f.s.big-=DT}};

// ----- Djinn -----
// The whirl on the ball is the Tornado's own (its look was marked 6: kept). The blades are the cutlass picture: they
// rise turning from behind him while he conjures, spin as they fly, and stand in the wall point first.
function rg4blade(x,y,rot,len,alpha){
  const a=g.globalAlpha;g.globalAlpha=a*alpha;
  if(!rg4loose('cutlass',x,y,rot,len,{mid:true,lift:6})){g.save();g.translate(x,y);g.rotate(rot);g.fillStyle='#dfe6ee';g.strokeStyle='#090b0d';g.lineWidth=.6;g.beginPath();g.moveTo(-len/2,-1.2);g.quadraticCurveTo(0,-4.5,len/2,-1);g.quadraticCurveTo(0,-.5,-len/2,1.6);g.closePath();g.fill();g.stroke();g.restore()}
  g.globalAlpha=a;
}
LOOKS.tornado={
  crest:rg4crest('tornado'),
  back(f){                                                // scimitars rising out of his wind
    const S=f.s;if(!(S.up>0))return;
    const u=rg4ease(1-S.up/.42),t=rg4now();
    for(let k=0;k<S.n;k++){
      const a=S.an+(k-(S.n-1)/2)*.3,d=f.r*.55+u*(f.r*.45+9);
      rg4blade(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,a+(k%2?-1:1)*(t*17),12+18*u,Math.min(1,u*1.6));
    }
  },
  over(f){if(typeof p7bands==='function')p7bands(f.x,f.y,f.r,rg4now(),.85,1)},      // his own wind, on the ball itself
  top(f,m){
    const B=f.s.bl,t=m?m.t+(m.afterT||0):rg4now();
    for(const q of B){
      if(q.st>0){
        const age=t-q.born,wob=age<.35?.16*Math.sin(age*46)*(1-age/.35):0,an=Math.atan2(-q.ny,-q.nx)+wob,L=RG4_SCIM+5,a=g.globalAlpha;
        g.globalAlpha=a*Math.min(1,q.st/.25);
        if(!rg4loose('cutlass',q.x+q.nx*(L-4),q.y+q.ny*(L-4),an,L,{lift:4}))rg4blade(q.x+q.nx*8,q.y+q.ny*8,an,L,1);
        g.globalAlpha=a;
      }else rg4blade(q.x,q.y,q.rot,30,1);
    }
  },
  rest(f,m,won){                                          // blades in the air fly on to the wall; the ones in the wall crumble as they would have
    const S=f.s,B=S.bl;S.up=0;
    for(let i=B.length-1;i>=0;i--){
      const q=B[i];
      if(!won){B.splice(i,1);continue}
      if(q.st>0){q.st-=DT;if(q.st<=0)B.splice(i,1);continue}
      q.x+=q.vx*DT;q.y+=q.vy*DT;q.rot+=q.w*DT;
      if(q.x<3||q.x>AW-3||q.y<3||q.y>AW-3){const sp=Math.hypot(q.vx,q.vy)||1;q.x=Math.min(AW,Math.max(0,q.x));q.y=Math.min(AW,Math.max(0,q.y));q.nx=-q.vx/sp;q.ny=-q.vy/sp;q.st=1.2;q.born=m.t+(m.afterT||0)}
    }
  }};

// ----- Mimic -----
// Shut, it IS a chest: the chest picture lies over the ball, banded lid and handles, facing the way it last bit.
// Open (S.open), the lid is seen thrown back behind it, the ball inside shows its emblem, and teeth (the spike
// picture) stand out round the front of it and along the lid's edge, longer the wider it gapes.
const RG4_CHEST=49.4,RG4_CHW=1.42;                         // the chest's length across its front, and how deep it is drawn (it just covers the ball)
function rg4chest(f,an,wide,shift,o){
  const bx=-Math.cos(an)*shift,by=-Math.sin(an)*shift,L=RG4_CHEST*f.r/22;
  if(rg4loose('g4chest',f.x+bx,f.y+by,an+1.5708,L,Object.assign({mid:true,wide},o)))return;
  g.save();g.translate(f.x+bx,f.y+by);g.rotate(an);g.fillStyle=o&&o.tint?'#4a3423':'#7a5632';g.strokeStyle='#090b0d';g.lineWidth=1;
  const d=L*.32*wide;g.beginPath();g.rect(-d,-L/2,2*d,L);g.fill();g.stroke();g.restore();
}
LOOKS.mimic={
  crest:(LOOKS.mimic||{}).crest,
  back(f){rg4chest(f,f.s.an||0,RG4_CHW,0,{tint:'#8a7460',lift:2})},      // the box it sits in
  over(f){
    const S=f.s,o=Math.max(0,Math.min(1,S.open||0)),an=S.an||0,r=f.r,a=g.globalAlpha;
    if(o>.02){
      const snap=S.mode===3?1:0,n=7;
      for(let k=0;k<n;k++){                                // the lower teeth, round the front of it
        const u=(k-(n-1)/2)/((n-1)/2),ta=an+u*.95,len=(k%2?6:9.5)*o+1.5,b=r*.86,lean=snap?-u*.25:0;
        rg4loose('spike',f.x+Math.cos(ta)*b,f.y+Math.sin(ta)*b,ta+lean,(r+len-b),{lift:2,snap:true,wide:.62});
      }
    }
    // the lid: over everything when shut, thrown back and seen edge-on when open
    rg4chest(f,an,RG4_CHW*(1-.66*o),o*r*.78,{lift:2+5*o});
    if(o>.02){
      const lx=f.x-Math.cos(an)*o*r*.78,ly=f.y-Math.sin(an)*o*r*.78,dep=RG4_CHEST*f.r/22*.32*RG4_CHW*(1-.66*o),c=Math.cos(an),s=Math.sin(an);
      for(let k=0;k<6;k++){                                // the upper teeth, along the lid's front edge
        const v=(k-2.5)*6.4*f.r/22,x=lx+c*dep-s*v,y=ly+s*dep+c*v;
        rg4loose('spike',x-c*1.5,y-s*1.5,an,(k%2?5:7.5)*o+1.5,{lift:3,snap:true,wide:.6});
      }
    }
    g.globalAlpha=a;
  },
  rest(f){const S=f.s;if(S.mode)S.mode=0;S.open=Math.max(0,(S.open||0)-DT/(S.open>.4?.06:1.2))}};

// ----- Manticore -----
// Spikes all round its rim, lying short. While it gathers (S.rear) the ones on the side facing its rival stand up long
// and lean together; then they are the ones that fly, and that side is bare until they grow back. Struck hard, every
// one of them is shed and grows back. A spike in the air is the thin spine picture, point first.
const RG4_MANE=14;
// a flying spike: (x,y) is its point
function rg4quill(x,y,an,len){
  const c=Math.cos(an),s=Math.sin(an);
  if(rg4loose('spike',x-c*len,y-s*len,an,len/1.02,{lift:4,snap:true,wide:.44}))return;
  g.lineCap='round';g.strokeStyle='#090b0d';g.lineWidth=2.2;g.beginPath();g.moveTo(x-c*len,y-s*len);g.lineTo(x,y);g.stroke();g.strokeStyle='#efe6cf';g.lineWidth=1.1;g.stroke();
}
LOOKS.cactus={
  crest:rg4crest('cactus'),
  back(f){
    const S=f.s,r=f.r,t=rg4now(),D=FIGHTERS.cactus,rear=S.rear>0?rg4ease(1-S.rear/.45):0;
    const since=S.rear>0?9:Math.max(0,(D.cd/(f.spdMul||1)-.45)-(S.t||0)),shed=t-(S.shedAt===undefined?-9:S.shedAt);
    for(let k=0;k<RG4_MANE;k++){
      const a=k/RG4_MANE*RG4_T2+.2,d=Math.abs(rg4wrap(a-(S.an||0))),near=Math.max(0,1-d/1.15);
      let len=7.6*(shed<.9?Math.max(.15,shed/.9):1);
      if(rear>0)len+=11*rear*near;
      else if(near>0&&since<.9)len*=1-near*(1-since/.9)*.8;
      const ang=a+rg4wrap((S.an||0)-a)*.55*rear*near,b=r*.84;
      if(!rg4loose('spike',f.x+Math.cos(a)*b,f.y+Math.sin(a)*b,ang,r+len-b,{lift:3,snap:true,wide:.9}))rg4quill(f.x+Math.cos(a)*(r+len),f.y+Math.sin(a)*(r+len),ang,len+3);
    }
  },
  top(f){
    for(const q of f.s.q){
      const an=Math.atan2(q.vy,q.vx),a=g.globalAlpha;
      if(q.st>0)g.globalAlpha=a*Math.min(1,q.st/.3);
      rg4quill(q.x,q.y,an,q.k<1?13:17);
      g.globalAlpha=a;
    }
  },
  rest(f,m,won){
    const S=f.s,Q=S.q;S.rear=0;
    for(let i=Q.length-1;i>=0;i--){
      const q=Q[i];
      if(!won){Q.splice(i,1);continue}
      if(q.st>0){q.st-=DT;if(q.st<=0)Q.splice(i,1);continue}
      q.x+=q.vx*DT;q.y+=q.vy*DT;
      if(q.x<2||q.x>AW-2||q.y<2||q.y>AW-2){q.x=Math.min(AW,Math.max(0,q.x));q.y=Math.min(AW,Math.max(0,q.y));q.st=.9}
    }
  }};

// ----- Laser -----
// The gun is the game's ray gun. The charge is on it: three cells along its back that light one after another, and a
// bead at its mouth that grows and whitens with them. The beam is a hard bright line from the mouth to the wall.
function rg4beam(x1,y1,x2,y2,w){
  g.lineCap='round';g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);
  g.strokeStyle='rgba(255,60,40,.3)';g.lineWidth=w*2.4;g.stroke();
  g.strokeStyle='#ff4a32';g.lineWidth=w;g.stroke();
  g.strokeStyle='#fff6ee';g.lineWidth=Math.max(1,w*.4);g.stroke();
}
LOOKS.laser={
  crest:(LOOKS.laser||{}).crest,
  under(f){
    const S=f.s;if(S.mode!==2)return;
    const c=Math.cos(S.an),s=Math.sin(S.an),w=4.6+1.2*(f.sig||0)+.8*Math.sin(rg4now()*52);
    rg4beam(f.x+c*(f.r+17),f.y+s*(f.r+17),S.x2,S.y2,w);
    g.fillStyle='rgba(255,74,50,.55)';g.beginPath();g.arc(S.x2,S.y2,7.5,0,RG4_T2);g.fill();g.fillStyle='#fff6ee';g.beginPath();g.arc(S.x2,S.y2,4.2,0,RG4_T2);g.fill();
  },
  over(f){
    const S=f.s,a=S.an===undefined?f.aim:S.an,c=Math.cos(a),s=Math.sin(a),r=f.r;
    if(!rg4held('raygun',f.x,f.y,r,a,18)){g.strokeStyle='#3b4248';g.lineWidth=4.2;g.beginPath();g.moveTo(f.x+c*r,f.y+s*r);g.lineTo(f.x+c*(r+16),f.y+s*(r+16));g.stroke()}
    const ch=S.mode?1:Math.max(0,Math.min(1,S.ch||0)),lit=S.mode?3:Math.min(3,Math.floor(ch*3+1e-9));
    for(let k=0;k<3;k++){                                 // the three cells
      const d=r+3.2+k*4.1,x=f.x+c*d-s*4.6,y=f.y+s*d+c*4.6,on=k<lit,part=!on&&k===lit?ch*3-lit:0;
      g.fillStyle='#090b0d';g.beginPath();g.arc(x,y,2.5,0,RG4_T2);g.fill();
      g.fillStyle=on?'#ff5a3c':'#3a1512';g.beginPath();g.arc(x,y,1.9,0,RG4_T2);g.fill();
      if(part>0){g.fillStyle='#b5301f';g.beginPath();g.arc(x,y,1.9*Math.sqrt(part),0,RG4_T2);g.fill()}
      if(on){g.fillStyle='#ffe7d8';g.beginPath();g.arc(x-.4,y-.5,.8,0,RG4_T2);g.fill()}
    }
    const mx=f.x+c*(r+18.5),my=f.y+s*(r+18.5),br=S.mode===2?5.4:1.2+3.8*ch;      // the bead at its mouth
    if(br>1.4){
      g.fillStyle='#090b0d';g.beginPath();g.arc(mx,my,br+.7,0,RG4_T2);g.fill();
      g.fillStyle=ch<.34?'#c22a1c':ch<.67?'#ff5a2a':'#ff8a3a';g.beginPath();g.arc(mx,my,br,0,RG4_T2);g.fill();
      g.fillStyle=ch<.67?'#ffc9a8':'#fff6ee';g.beginPath();g.arc(mx,my,br*.72,0,RG4_T2);g.fill();
    }
  },
  amb(f,e,m,dt){
    const S=f.s;
    if(m.over||f.gone||typeof FX==='undefined')return;
    const c=Math.cos(S.an||0),s=Math.sin(S.an||0),mx=f.x+c*(f.r+18.5),my=f.y+s*(f.r+18.5);
    if(S.mode!==2){                                        // charging: light gathers at the mouth, more as it fills
      for(let n=FX.due(f.i,'rg4lc',4+14*(S.ch||0),dt);n>0;n--){const a=Math.random()*RG4_T2,d=12+Math.random()*16;FX.seek(mx+Math.cos(a)*d,my+Math.sin(a)*d,-2,1,'#ff6a5a',mx,my,{jit:1,life:.4,size:1.2})}
      return;
    }
    for(let n=FX.due(f.i,'rg4lw',26,dt);n>0;n--)FX.sparks(S.x2,S.y2,1,Math.random()<.4?'#ffffff':'#ffa080',{dir:S.an+RG4_PI,spread:2.4,lo:50,hi:200,life:.3,grav:140});
    if(e.hp>0&&!e.gone&&distPS(e.x,e.y,f.x,f.y,S.x2,S.y2)<e.r+2.5)for(let n=FX.due(f.i,'rg4lh',22,dt);n>0;n--)FX.embers(e.x,e.y,1,Math.random()<.5?'#ffd0a0':'#ff6a3a',{jit:e.r*1.2,life:.45,lo:8,hi:40});
  },
  rest(f,m,won){
    const S=f.s;if(!S||!S.mode)return;
    if(S.mode===1||!won){S.mode=0;S.ch=0;return}
    if(S.t>.15)S.t=.15;
    S.t-=DT;
    const c=dcos(S.an),s=dsin(S.an),L=rg4ray(f.x,f.y,c,s);S.x2=f.x+c*L;S.y2=f.y+s*L;
    if(S.t<=0){S.mode=0;S.ch=0}
  }};

// ----- Chainsaw -----
// The bar is the game's saw picture in its two frames (the teeth one step on). The chain runs faster with every step
// of revs, and from the third step both frames are laid over each other, so the teeth blur. Where the bar is in the
// rival it is cut off at the rival's side: it has bitten in. Stalled, the chain stands still and a cord with a handle
// is pulled out of the engine, three times.
LOOKS.chainsaw={
  crest:(LOOKS.chainsaw||{}).crest,
  back(f){
    const S=f.s,r=f.r,L=S.len||24,rev=S.rev||0,mx=S.max||5,k=rev/mx,an=S.an||0,t=rg4now(),still=S.stall>0;
    const jit=still?0:(.25+.9*k)*Math.sin(t*(50+60*k)),c=Math.cos(an),s=Math.sin(an),x=f.x+c*r*.84-s*jit,y=f.y+s*r*.84+c*jit,len=(L+r*.16)/.98;
    const M=rg4match(),e=M?M.f[1-f.i]:null,o={ball:f,lift:r*.4,snap:true};
    if(e&&e.hp>0&&!e.gone&&S.on>0)o.cut=e;                 // (ART.drawAt keeps its shadow off o.cut's ball too)
    const fr=still?0:Math.floor(t*(5+9*rev))%2;
    if(!rg4loose(fr?'saw2':'saw',x,y,an,len,o)){g.strokeStyle='#d7dde2';g.lineWidth=6;g.lineCap='round';g.beginPath();g.moveTo(f.x+c*r,f.y+s*r);g.lineTo(f.x+c*(r+L),f.y+s*(r+L));g.stroke();return}
    if(!still&&rev>=3){const a=g.globalAlpha;g.globalAlpha=a*.5;rg4loose(fr?'saw':'saw2',x,y,an,len,Object.assign({flat:true},o));g.globalAlpha=a}
  },
  over(f){
    const S=f.s;if(!(S.stall>0))return;
    const an=(S.an||0)+2.35,p=S.pull>0?Math.sin(RG4_PI*(1-S.pull/.3)):0,c=Math.cos(an),s=Math.sin(an),d0=f.r*.9,d1=f.r+5+22*p,hx=f.x+c*d1,hy=f.y+s*d1;
    rg4cord(()=>{g.beginPath();g.moveTo(f.x+c*d0,f.y+s*d0);g.lineTo(hx,hy)},'#e6dfcc',1.5);
    if(!rg4loose('stick',hx+s*6,hy-c*6,an+1.5708,11,{lift:2,wide:1.6})){g.strokeStyle='#c9562e';g.lineWidth=2.6;g.lineCap='round';g.beginPath();g.moveTo(hx+s*3.5,hy-c*3.5);g.lineTo(hx-s*3.5,hy+c*3.5);g.stroke()}
  },
  amb(f,e,m,dt){
    const S=f.s;
    if(m.over||f.gone||S.stall>0||!(S.on>0)||e.gone||typeof FX==='undefined')return;
    const c=Math.cos(S.an),s=Math.sin(S.an),k=(S.rev||0)/(S.max||5),dx=e.x-f.x,dy=e.y-f.y,al=Math.max(f.r,Math.min(f.r+S.len,dx*c+dy*s-e.r*.8)),bx=f.x+c*al,by=f.y+s*al;
    for(let n=FX.due(f.i,'rg4cc',8+34*k,dt);n>0;n--)FX.sparks(bx,by,1,Math.random()<.25?'#ffffff':'#ffd27a',{dir:S.an+(Math.random()<.5?1.9:-1.9),spread:1.1,lo:70,hi:180+160*k,life:.3,grav:240});
    for(let n=FX.due(f.i,'rg4cd',1+5*k,dt);n>0;n--)FX.shards(bx,by,1,'#a8a59c',{lo:40,hi:130,size:1.6});
  },
  rest(f){const S=f.s;if(!S)return;if(S.on>0)S.on-=DT;if(S.pull>0)S.pull-=DT;if(S.stall>0)S.stall-=DT;if(S.rev>0){S.idle=(S.idle||0)+DT;if(S.idle>.35){S.rev--;S.idle=0}}}};

// ----- Bomb -----
// The ball is the bomb. Its fuse is a real cord standing out of its side from a brass collar: it is as long as the
// time that is left, and it burns at its end with the engine's fire and a spit of sparks. The blast is one ball of
// that same fire as wide as the blast reaches (asked for by the rules half). No number, no ring.
// The cord is as long as the time left on it (RG4_FUSE_L to a second), so a long fuse is plainly a long one. It leaves
// the collar straight and then curls over, the way a length of cord does, so a long one stays near the ball.
function rg4fuse(f){
  const S=f.s,p=Math.max(0,Math.min(1,S.fuse/S.full)),c=Math.cos(RG4_FUSE_A),s=Math.sin(RG4_FUSE_A),r=f.r,L=2.5+RG4_FUSE_L*Math.max(0,S.fuse);
  const x0=f.x+c*(r-1),y0=f.y+s*(r-1),n=Math.max(2,Math.ceil(L/3)),ds=L/n,pts=[[x0,y0]];
  let x=x0,y=y0,an=RG4_FUSE_A;
  for(let i=0;i<n;i++){const u=(i+.5)*ds;an=RG4_FUSE_A+(u<5?0:(u-5)/18);x+=Math.cos(an)*ds;y+=Math.sin(an)*ds;pts.push([x,y])}
  return {p,x0,y0,pts,x1:x,y1:y,c,s};
}
LOOKS.bomb={
  crest:(LOOKS.bomb||{}).crest,
  over(f){
    const S=f.s;if(S.fuse===undefined)return;
    const F=rg4fuse(f),t=rg4now(),lit=!(S.lit>0);
    rg4cord(()=>{g.beginPath();for(const q of F.pts)g.lineTo(q[0],q[1])},'#d8c49a',2.7);
    g.lineCap='butt';g.strokeStyle='#090b0d';g.lineWidth=6.4;g.beginPath();g.moveTo(F.x0-F.c*1.2,F.y0-F.s*1.2);g.lineTo(F.x0+F.c*3.2,F.y0+F.s*3.2);g.stroke();      // the collar the fuse stands in
    g.strokeStyle='#c9a45c';g.lineWidth=5;g.beginPath();g.moveTo(F.x0-F.c*.6,F.y0-F.s*.6);g.lineTo(F.x0+F.c*2.6,F.y0+F.s*2.6);g.stroke();
    g.strokeStyle='#f0dca4';g.lineWidth=1.2;g.beginPath();g.moveTo(F.x0+F.c*.4-F.s*1.6,F.y0+F.s*.4+F.c*1.6);g.lineTo(F.x0+F.c*2-F.s*1.6,F.y0+F.s*2+F.c*1.6);g.stroke();
    g.lineCap='round';
    if(!lit)return;
    const hot=F.p<.3?1.35:1,ok=typeof FX!=='undefined'&&FX.flame&&FX.flame(g,F.x1,F.y1-1.5,6.5*hot,.14+.3*((t*2.6)%1),t*1.3);
    if(typeof FX!=='undefined'&&FX.flame)FX.flame(g,F.x1,F.y1-1,4.6*hot,.14+.3*((t*2.6+.5)%1),-t*1.9);
    if(!ok){g.fillStyle='#ff9a3a';g.beginPath();g.arc(F.x1,F.y1,3.2,0,RG4_T2);g.fill()}
    g.fillStyle='#fff6dc';g.beginPath();g.arc(F.x1,F.y1,1.5,0,RG4_T2);g.fill();
  },
  amb(f,e,m,dt){
    const S=f.s;
    if(m.over||f.gone||S.lit>0||typeof FX==='undefined')return;
    const F=rg4fuse(f);
    for(let n=FX.due(f.i,'rg4bf',12+22*(1-F.p),dt);n>0;n--)FX.sparks(F.x1,F.y1,1,Math.random()<.4?'#ffffff':'#ffd27a',{lo:20,hi:100,life:.22,size:1,grav:90});
    if(S.fuse<.7)for(let n=FX.due(f.i,'rg4bs',14,dt);n>0;n--){const b=Math.random()*RG4_T2;FX.embers(f.x+Math.cos(b)*f.r,f.y+Math.sin(b)*f.r,1,'#ff5a2a',{life:.45})}
  },
  rest(f){const S=f.s;S.lit=0;if(S.fuse<S.full)S.fuse=Math.min(S.full,S.fuse+S.full*DT/.45)}};

// ----- Fisher -----
// The rod is the game's; the thing on the end of the line is a real lure with its hooks (g4lure). The line is a cord
// with its own shadow: it sags while it lies waiting, and is dead straight from rod to catch while the hook is in.
// Hooked, the lure is seen in the side of the catch that faces the rod, and each tug jerks the rod back.
function rg4line(x1,y1,x2,y2,sag,taut){
  const mx=(x1+x2)/2,my=(y1+y2)/2,dx=x2-x1,dy=y2-y1,d=Math.hypot(dx,dy)||1;
  rg4cord(()=>{g.beginPath();g.moveTo(x1,y1);if(sag)g.quadraticCurveTo(mx-dy/d*sag,my+dx/d*sag,x2,y2);else g.lineTo(x2,y2)},'#f4ecd8',taut?1.7:1.25);
}
function rg4rod(f,a){
  const c=Math.cos(a),s=Math.sin(a),b=f.r*.86,L=19;
  if(!rg4loose('rod',f.x+c*b,f.y+s*b,a,L,{cut:f,lift:f.r*.4})){g.strokeStyle='#b98a54';g.lineWidth=1.8;g.lineCap='round';g.beginPath();g.moveTo(f.x+c*b,f.y+s*b);g.lineTo(f.x+c*(b+L),f.y+s*(b+L));g.stroke()}
  return [f.x+c*(b+L),f.y+s*(b+L)];
}
function rg4lure(x,y,an){if(!rg4loose('g4lure',x,y,an,19,{mid:true,lift:2})){g.fillStyle='#c0303f';g.strokeStyle='#090b0d';g.lineWidth=.7;g.beginPath();g.ellipse(x,y,5,2,an,0,RG4_T2);g.fill();g.stroke()}}
LOOKS.fisher={
  crest:(LOOKS.fisher||{}).crest,
  over(f,m){
    const S=f.s,fl=S.fl;
    if(S.hook>0)return;                                   // hooked: top() draws it all, over both fighters
    const a=fl?Math.atan2(fl.y-f.y,fl.x-f.x):f.aim,tip=rg4rod(f,a);
    if(!fl)return;
    rg4line(tip[0],tip[1],fl.x,fl.y,fl.out?0:9+3*Math.sin(rg4now()*2.2),false);
    rg4lure(fl.x,fl.y,fl.an);
  },
  top(f,m){
    const S=f.s,fl=S.fl,e=rg4foe(f,m);
    if(!(S.hook>0)||!fl||!e)return;
    const a0=Math.atan2(fl.y-f.y,fl.x-f.x),jerk=S.bend>0?Math.sin(RG4_PI*(1-S.bend/.22)):0,tip=rg4rod(f,a0+.42*jerk);
    let lx=fl.x,ly=fl.y;
    if(S.whip>0){const p=rg4ease(1-S.whip/.16);lx=S.wx+(fl.x-S.wx)*p;ly=S.wy+(fl.y-S.wy)*p}      // the lure whips along the line to its catch
    rg4line(tip[0],tip[1],lx,ly,jerk>0?0:2.5,jerk>0);
    rg4lure(lx-Math.cos(a0)*3,ly-Math.sin(a0)*3,a0);
  },
  rest(f,m,won){                                          // the hook is out at once, and the line is reeled in
    const S=f.s,fl=S.fl;
    S.hook=0;S.bend=0;S.whip=0;
    if(!fl)return;
    if(!won){S.fl=null;return}
    fl.out=0;
    const dx=fl.x-f.x,dy=fl.y-f.y,d=Math.hypot(dx,dy)||1,reach=f.r+17;
    if(d<=reach+1){S.fl=null;return}
    const go=Math.min(d-reach,520*DT);
    fl.x-=dx/d*go;fl.y-=dy/d*go;
  }};

// ----- Mech -----
// Its look is the game's, every hook of it. Only rest() is its own here, so that a missile still in the air when the
// fight ends lands with the new sound's name instead of the old explosion's.
LOOKS.mech={...LOOKS.mech,rest(f,m,won){
  const S=f.s,M=S&&S.ms;
  if(!won||!M)return;
  S.q=0;
  for(let i=M.length-1;i>=0;i--){
    const q=M[i];
    q.t+=DT;
    if(q.t<1)continue;
    m.events.push({k:'snd',n:'rw_mboom',x:q.x,y:q.y,i:f.i,v:.9});
    m.events.push({k:'fx',n:'explode',x:q.x,y:q.y,r:34,i:f.i});
    m.events.push({k:'fx',n:'shards',x:q.x,y:q.y,num:6,col:'#5b554c',lo:80,hi:220,i:f.i});
    M.splice(i,1);
  }
}};

// ----- emblems of the three re-themed fighters (game-icons.net, CC BY 3.0: each needs its row in credits.html) -----
if(typeof EMBLEMS!=='undefined'){
  EMBLEMS.tide={n:'old-king',by:'cathelineau',k:1.058,x:0,y:0,d:'M256 40c-4.816 0-7.552 2.503-9.672 4.602c-2.12 2.098-3.886 4.472-5.77 7.156c-3.766 5.368-7.85 11.992-12.667 18.59c-9.633 13.196-21.667 25.393-36.848 27.222c.707-.085-2.46-.835-6.6-5.025s-9-10.562-13.82-17.164s-9.619-13.429-14.33-18.98c-2.356-2.776-4.669-5.244-7.254-7.303s-5.536-4.047-9.914-4.221c-4.746-.189-7.625 1.922-10.223 4.025c-2.597 2.104-4.965 4.722-7.377 7.844c-4.823 6.243-9.719 14.527-14.138 24.047c-8.467 18.237-15.3 40.793-13.545 61.465c-5.777 9.401-14.982 14.881-24.012 23.185c-9.653 8.878-17.617 22.794-13.697 44.01l.994 5.373l5.365 1.031c7.942 1.524 14.352.26 17.942.942c2.6.494 4.197.795 5.884 4.181c-5.31 4.328-8.89 9.487-10.931 14.756c-2.701 6.975-3.05 13.8-3.375 19.834l-.375 6.95l6.832 1.332c8.246 1.608 13.233 5.192 17.414 10.714c4.18 5.523 7.239 13.261 9.627 22.247c4.664 17.548 6.458 39.27 14.685 57.33c1.222 18.772 4.078 36.63 10.35 52.757c7.529 19.36 20.43 36.175 40.797 47.58S219.112 472 256 472c36.889 0 64.291-6.114 84.658-17.52s33.268-28.22 40.797-47.58c6.272-16.127 9.128-33.985 10.35-52.757c8.227-18.06 10.021-39.782 14.685-57.33c2.388-8.986 5.447-16.724 9.627-22.247s9.168-9.106 17.414-10.714l6.832-1.332l-.375-6.95c-.325-6.034-.673-12.86-3.375-19.834c-2.04-5.269-5.62-10.428-10.931-14.756c1.687-3.386 3.284-3.687 5.884-4.181c3.59-.682 10 .582 17.942-.942l5.365-1.03l.994-5.374c3.92-21.216-4.044-35.132-13.697-44.01c-9.03-8.304-18.235-13.784-24.012-23.185c1.755-20.672-5.078-43.228-13.545-61.465c-4.42-9.52-9.315-17.804-14.138-24.047c-2.412-3.122-4.78-5.74-7.377-7.844c-2.598-2.103-5.477-4.214-10.223-4.025c-4.378.174-7.329 2.162-9.914 4.22c-2.585 2.06-4.898 4.528-7.254 7.303c-4.711 5.552-9.51 12.379-14.33 18.98c-4.82 6.603-9.68 12.975-13.82 17.165s-7.307 4.94-6.6 5.025c-15.181-1.83-27.215-14.026-36.848-27.222c-4.816-6.598-8.901-13.222-12.668-18.59c-1.883-2.684-3.65-5.058-5.77-7.156C263.553 42.503 260.817 40 256 40m0 17.799a65 65 0 0 1 2.342 3.146c3.304 4.71 7.578 11.62 12.846 18.836c10.535 14.432 25.57 30.99 47.855 33.676c8.656 1.043 14.54-4.246 19.896-9.668s10.442-12.237 15.36-18.973s9.648-13.397 13.607-18.062c1.98-2.333 3.786-4.155 5.024-5.14c.114-.092.122-.07.224-.141c1.127.932 2.806 2.657 4.659 5.054c3.803 4.923 8.29 12.393 12.289 21.004c6.894 14.85 12.222 33.266 12.28 48.469H296l-40-40l-40 40H109.617c.059-15.203 5.387-33.618 12.281-48.469c3.998-8.611 8.486-16.08 12.29-21.004c1.852-2.397 3.531-4.122 4.658-5.054c.102.072.11.05.224.14c1.238.986 3.044 2.808 5.024 5.14c3.959 4.666 8.69 11.328 13.607 18.063c4.918 6.736 10.003 13.55 15.36 18.973s11.24 10.711 19.896 9.668c22.285-2.685 37.32-19.244 47.856-33.676c5.267-7.216 9.541-14.126 12.845-18.836A65 65 0 0 1 256 57.8zm-56.39 97.265c19.127.247 41.173 4.772 56.39 20.936c32.463-34.483 96-16 96-16c2.875 5.333 0 12.774-6 16c-18.05 4.686-57.49 1.354-44 16c5.265 7.76 41.974 3.742 43.135 8.37c4.246 16.922-2.557 34.444-12.635 41.946c-6.695 1.044-23.814-.206-32.174-4.68c-1.593-6.56-.075-18.049-18.264-16.657C272 224 277.233 235.983 274.373 240c-5.514 7.738-12.49 8.067-18.372 9.285c-5.883-1.218-12.858-1.547-18.371-9.285c-2.862-4.017 2.372-16-7.691-19.021c-18.19-1.392-16.67 10.097-18.264 16.658c-8.36 4.473-25.479 5.723-32.174 4.68c-10.078-7.503-16.881-25.025-12.635-41.948c1.161-4.627 37.87-.609 43.135-8.369c13.49-14.646-25.95-11.314-44-16c-6-3.226-8.875-10.667-6-16c0 0 17.931-5.215 39.61-4.936zm5.066 104.319c5.21.02 10.967.774 17.385 2.379l.185.045l.188.039c22.114 4.417 44.557 4.41 67.1.006l.204-.04l.201-.05c29.337-7.334 44.848 3.107 57.682 20.066c9.364 12.373 16.085 28.358 22.342 42.715c-7.94-5.852-17.558-11.872-28.17-17.586C315.061 292.563 282.667 280 256 280s-59.06 12.563-85.793 26.957c-10.612 5.714-20.23 11.734-28.17 17.586c6.257-14.357 12.978-30.342 22.342-42.715c10.026-13.25 21.686-22.52 40.297-22.445M256 296c21.333 0 52.94 11.437 78.207 25.043c12.634 6.803 23.799 14.117 31.477 20.398c3.839 3.141 6.803 6.05 8.545 8.221c.79.987 1.2 1.79 1.443 2.297c-1.092 18.26-3.62 34.98-9.127 49.14c-6.471 16.641-16.57 29.826-33.703 39.42c-12.926 7.24-30.109 12.362-52.842 14.444V432h-16v23.88c-2.611.071-5.262.12-8 .12c-8.621 0-16.601-.36-24-1.037V400h-16v52.852c-12.7-2.246-23.282-5.629-32.113-9.895l-2.174-94.053l-15.996.371l1.928 83.432c-10.41-8.546-17.326-19.1-22.19-31.607c-5.507-14.162-8.035-30.88-9.127-49.141c.242-.507.652-1.31 1.443-2.297c1.742-2.171 4.706-5.08 8.545-8.22c7.678-6.282 18.843-13.596 31.477-20.399C203.061 307.437 234.667 296 256 296'};
  EMBLEMS.tornado={n:'djinn',by:'delapouite',k:0.977,x:0.036,y:0.009,d:'M264.9 18.83c-6.6.13-12 2.13-15.7 5.89c-.3.25-.4.18-.4 1.5s.4 3.82 1.7 6.97c2.6 6.3 8.4 14.98 16.2 23.97c13.8 16.04 34 33.06 53.4 44.94c6.7-11.59 8-22.39 6.1-32.55c-2.3-12.14-9.6-23.58-19.5-32.53c-9.8-8.94-22.1-15.21-32.9-17.33c-2.7-.53-5.2-.76-7.6-.86c-.5-.01-.9-.01-1.3 0m-34 6.23c-10 2.63-20.9 8.52-29.8 16.6c-9.9 8.94-17.2 20.39-19.5 32.52c-1.9 10.15-.6 20.94 6.1 32.52c19.4-11.86 39.6-28.87 53.4-44.9c1.1-1.28 2.2-2.55 3.2-3.81c-4.4-6.1-8-12.09-10.4-17.94c-1.9-4.66-3.2-9.29-3.1-14.15c0-.28 0-.56.1-.84m25 47.17c-.4.45-.7.89-1.1 1.34C240.4 90.16 221 107.1 201 119.9v.1c0 31.8 20.2 57.3 46 62.1V157l-19.8 7.4l-6.4-16.8l35.2-13.2l35.2 13.2l-6.4 16.8L265 157v25.1c25.8-4.8 46-30.3 46-62.1v-2.1c-20.1-12.2-40-28.99-55.1-45.67M201.7 174.1C119 190.9 89.15 244.9 89.02 271.8c.19 4.3 1.97 6.8 8.92 9.7c7.06 2.9 18.86 4.6 33.96 3.6c26.1-1.7 61.9-10.7 101.8-28.5c-9.4-2.7-20.2-4.5-30.6-5.7C185 249 168 249 160 249v-18c8 0 25.7 0 45 2.1c15.2 1.6 31.4 4.3 45.2 10l-21.6-48c-10.4-4.7-19.5-11.9-26.9-21m108.3.4c-7.4 9-16.5 16.1-26.9 20.7l-6.8 15.3c14.6-2.5 30.1-4.1 45.5-4.4c14.2-.2 28.3.7 41.8 3c10.6 1.9 20.8 4.8 30.2 8.9c-2.4-2.4-4.9-4.8-7.7-7.2c-17.8-15.2-42.7-29-76.1-36.3m14.8 49.7c-19.5.1-39.5 2.6-57.5 6.4l-7.6 17.1c.1.1.2.1.3.2c47.2 23.6 90.5 35.6 120.9 37.6c15.1 1 27-.6 33.9-3.5c6.4-2.7 8.1-4.9 8.2-9c-7.4-27.1-30.9-40.6-62.6-46.1c-10-1.8-20.7-2.6-31.7-2.7zM256 266c-35.5 17.3-68.6 28.4-96.7 33.7q12.3 17.4 19.5 33q7.5 16.2 9.3 30.9c59.6 22 110.6 9.3 151.7-8.4c5.1-16.5 9.4-34.9 12.9-55.3c-28.2-5.5-61.4-16.7-96.7-33.9m76.2 111.5c-39.9 14.6-89.2 23.2-144.3 4.9c-.9 5-2.4 9.8-4.5 14.3c-8.6 18.2-26.8 31.1-52 40.5c-18.4 6.9-40.92 12.1-67.37 15.9c56.47 25.2 118.27 42.7 169.57 28.2c29.9-8.4 56.7-27.2 78.7-62.8c7.3-11.7 13.9-25.4 19.9-41'};
  EMBLEMS.cactus={n:'lion',by:'lorc',k:0.998,x:0.008,y:0.02,d:'M123.885 20.447c-10.348.467-21.337 3.146-32.194 5.366l62.492 65.628l-21.645.188c-29.376.187-75.695 6.154-103.555 22.303l31.756 51.576l-40.625 21.098v56.577l46.54 26.32l-46.54 40.076v32.268c28.217-1.233 60.63.636 89.135-8.907l31.902-10.658l-21.828 25.586c-18.76 22-29.782 55.133-50.736 87.713c31.91-2.394 63.352-7.65 96.8-25.81l16.026-8.683l-9.746 77.124c26.333-12.19 52.103-28.923 71.178-49.055c22.683-23.94 35.713-50.49 33.36-72.71l-.074-.75c-18.488-12.687-32.26-31.173-39.236-54.18c-8.414-27.753-5.867-62.33 6.643-101.145c-26.406-4.04-46.536-14.637-57.307-30.11c-12.33-17.716-14.222-39.26-7.738-57.018s22.29-32.165 43.437-33.4c20.558-1.195 44.48 10.033 69.972 36.102c11.368 4.11 21.73 8.034 31.14 11.94c2.434-21.395-1.46-38.033-10.408-52.9c-8.41-13.975-23.217-26.43-41.1-38.582l4.27 42.888l-16.425-10.985C222.37 43.57 168.973 18.49 123.885 20.597l.002-.225zm100.387 77.997c-.436.008-.866 0-1.29 0h-.002c-13.54.785-22.545 9.105-26.937 21.135c-4.393 12.03-3.243 27.353 5.51 39.93c8.755 12.576 25.128 23.158 53.548 24.784l12.595.69l-4.344 11.827c-14.837 40.46-16.242 73.928-8.577 99.212c7.66 25.267 24.04 42.795 47.305 52.56h.037l108.59 38.474c5.65-11.9 11.672-23.813 17.988-35.71a40.6 40.6 0 0 1-16.32 3.41c-22.52 0-40.78-18.262-40.78-40.782c0-22.518 18.26-40.78 40.78-40.78c20.66 0 37.697 15.373 40.373 35.3c10.666-18.062 21.885-36 33.48-53.683l-103.224-52.377l-4.746-5.732c-3.93-13.556-11.515-23.32-26.39-33.324c-14.876-10.002-37.034-19.57-67.784-30.623l-2.08-.767l-1.53-1.607c-23.283-24.532-42.7-32.278-56.202-32.024zm119.04 89.93c8.272 0 14.657 6.387 14.657 14.657c0 8.274-6.387 14.688-14.658 14.688c-8.27 0-14.687-6.414-14.687-14.687c0-8.27 6.416-14.655 14.687-14.655z'};
}
