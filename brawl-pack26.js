// Rework pack 26 (builder g6): the seven creatures of pack 10 that the owner marked low. Loaded only by rework.html,
// after the game's own files, so nothing here is part of the game, its rules or its ladder. Each fighter keeps its key
// and gets a NEW row, behaviour and drawing (the old objects are left as they were, for the page's "Now in the game").
// Marks are the owner's, then the friend's, for idea / look / sound / mechanics.
//
//   Spirit    8/4/2/1  7/7/7/7  No passing into the rival, no carrying it. It leaves will-o'-wisps hanging in the air
//                               (four at most); each drifts slowly after the rival and bursts on it; one blow puts one out.
//   Dragon    8/3/2/2  7/7/5/6  No cone, no burning floor. It draws breath (fire swelling at its mouth) and spits ONE
//                               great fireball that flies straight and bursts on what it meets.
//   Centaur   8/3/3/3  7/7/8/7  It gallops in long curves, looses arrows at whatever is not behind it, and brakes and
//                               kicks a rival that comes up close behind. No tail, no hoof prints.
//   Golem     7/4/5/4  5/6/6/4  No flat reduction. It heaves itself up and slams the floor: a line of rock spikes
//                               bursts up towards the rival and stands for a moment.
//   Werewolf  8/5/4/4  7/7/6/6  The change has a cause anyone can see: a full moon crosses the top of the arena on a
//                               timer. While it is up he is the wolf; when it sets he is a man with a knife again.
//   Treant    7/4/5/6  6/5/6/6  Walking and rooted are two plainly different states: short branches walking, long
//                               lashing ones and spread roots when rooted. (No hidden lighter hits while rooted.)
//   Troll     8/5/5/5  8/8/8/8  Every blow leaves a wound on it that anyone can see; left alone the wounds close, and
//                               they stop closing the moment it is hit.
// The Skeleton and Sisyphus (same pack in the game) are not touched.
// Every top-level name here starts with rg6 / RG6.
if(typeof REWORK==='undefined')var REWORK={};

// ---------- simulation ----------
const rg6clamp=(v,r)=>Math.min(AW-r,Math.max(r,v));
// the angle between two directions, 0..PI
function rg6turn(a,b){const d=Math.abs(a-b)%6.283185307179586;return d>D_PI?6.283185307179586-d:d}
// the short way round from direction a to direction b, -PI..PI
function rg6way(a,b){let d=(b-a)%6.283185307179586;if(d>D_PI)d-=6.283185307179586;else if(d<-D_PI)d+=6.283185307179586;return d}
function rg6heal(f,h,m){
  h=Math.min(h,f.max-f.hp);
  if(h>.05&&f.hp>0){f.hp+=h;m.events.push({k:'heal',x:f.x,y:f.y,dmg:h,i:f.i});return h}
  return 0;
}
// a sound for one moment of f's mechanic (v = loudness, r = pitch), heard at q (f itself when left out)
function rg6snd(m,f,n,v,r,q){const e={k:'snd',n,x:(q||f).x,y:(q||f).y,i:f.i};if(v!==undefined)e.v=v;if(r)e.r=r;m.events.push(e)}
// One sound for each blow that lands. A row here has sfx.hit '' (the page would otherwise play one sound for every kind
// of hit a fighter has): the mechanic names the sound of the blow it is about to deal in f.s.snd, and this plays it once
// the blow has really landed (a blocked blow makes the block's sound instead). own = the sound of its own weapon.
function rg6dealt(own){return function(f,v,dmg,m){const S=f.s,n=S.snd||own;if(n)rg6snd(m,f,n,Math.min(1.2,.6+dmg/f.max*2.2),1,v)}}
// lighten (k>0) or darken (k<0) a #rrggbb colour
function rg6tone(hex,k){
  const q=/^#([0-9a-f]{6})$/i.exec(hex);if(!q)return hex;
  const n=parseInt(q[1],16),f=v=>Math.round(k>=0?v+(255-v)*k:v*(1+k)),h=v=>(v<16?'0':'')+v.toString(16);
  return '#'+h(f(n>>16))+h(f((n>>8)&255))+h(f(n&255));
}
// where e will be in t seconds if nothing turns it but the walls
function rg6ahead(e,t){
  const lo=e.r,hi=AW-e.r;let x=e.x+e.vx*t,y=e.y+e.vy*t;
  if(x<lo)x=2*lo-x;else if(x>hi)x=2*hi-x;
  if(y<lo)y=2*lo-y;else if(y>hi)y=2*hi-y;
  return [rg6clamp(x,lo),rg6clamp(y,lo)];
}
// how far a body of radius r at (x, y) can travel along the direction (dx, dy) before it meets a wall
function rg6room(x,y,r,dx,dy){
  let t=1e9;
  if(dx>.001)t=Math.min(t,(AW-r-x)/dx);else if(dx<-.001)t=Math.min(t,(x-r)/-dx);
  if(dy>.001)t=Math.min(t,(AW-r-y)/dy);else if(dy<-.001)t=Math.min(t,(y-r)/-dy);
  return t;
}
// does any of the rival's weapons lie within `rad` of the point (x, y)? (es = segs(e))
function rg6cut(es,x,y,rad){
  for(const w of es)if(distPS(x,y,w[0],w[1],w[2],w[3])<rad+WEAPON_HALF||(w[4]&&distPS(x,y,w[7],w[8],w[9],w[10])<w[4]+rad))return true;
  return false;
}

// ----- Spirit: will-o'-wisps -----
// Every second and a half a small light kindles on the Spirit and is left hanging in the air where the Spirit was
// (four at most). A wisp hangs still for a moment, then drifts slowly after the rival, and bursts on its body. One blow
// puts a wisp out: the rival's weapon sweeping through it, or a shot. A wisp that meets one of the rival's minions
// bursts on that instead. After ten seconds a wisp gutters out by itself. The Spirit's own body does nothing but bounce:
// it no longer passes into its rival, carries it or leaves reach.
// S.w: the wisps {x,y,vx,vy,t,n}; S.fx: what has just happened to one, for the drawing ({x,y,t,k}: k 0 burst, 1 put out, 2 guttered).
const RG6_LAMP=15;                                        // how far behind the Spirit's rim the flame of its lantern is
FIGHTERS.spirit={...FIGHTERS.spirit,speed:175,dmg:14.94,long:-0.05,long3:-0.072,cd:1.5,
  desc:'Leaves will-o\'-wisps hanging in the air. Each one drifts slowly after its rival and bursts on it. One blow puts a wisp out.',
  sig:['Ghost lights','Wisps kindle sooner, drift faster and burst harder'],sfx:{hit:'',shot:''}};
BEHAVE.spirit={
  init(f){const S=f.s;S.w=[];S.fx=[];S.t=.8;S.n=0;S.cap=4;S.sp=64+13*f.sig;S.every=FIGHTERS.spirit.cd/(1+.22*f.sig);S.hang=.6;S.life=10;S.snd=''},
  tick(f,e,m,rage){
    const D=FIGHTERS.spirit,S=f.s,W=S.w,X=S.fx;
    for(let i=X.length-1;i>=0;i--){X[i].t+=DT;if(X[i].t>.6)X.splice(i,1)}
    if(W.length<S.cap){
      S.t-=DT;
      if(S.t<=0){                                                       // lit at the lantern it carries behind it
        const sp=dhyp(f.vx,f.vy)||1,d=f.r+RG6_LAMP;
        S.t=S.every/f.spdMul;W.push({x:rg6clamp(f.x-f.vx/sp*d,5),y:rg6clamp(f.y-f.vy/sp*d,5),vx:0,vy:0,t:0,n:S.n++});rg6snd(m,f,'rw_wisp_lit',.7);
      }
    }
    const es=W.length?segs(e):null,live=!e.gone&&e.hp>0;
    for(let i=W.length-1;i>=0;i--){
      const q=W[i];q.t+=DT;
      let tx=0,ty=0;
      if(q.t>=S.hang&&live){const dx=e.x-q.x,dy=e.y-q.y,d=dhyp(dx,dy)||1;tx=dx/d*S.sp;ty=dy/d*S.sp}
      for(const o of W)if(o!==q){const dx=q.x-o.x,dy=q.y-o.y,d=dhyp(dx,dy);if(d<14&&d>.01){tx+=dx/d*(14-d)*4;ty+=dy/d*(14-d)*4}}   // two wisps do not sit on one spot
      q.vx+=(tx-q.vx)*Math.min(1,DT*2.2);q.vy+=(ty-q.vy)*Math.min(1,DT*2.2);
      q.x=rg6clamp(q.x+q.vx*DT,5);q.y=rg6clamp(q.y+q.vy*DT,5);
      let end=-1;
      if(q.t>S.life)end=2;
      if(end<0&&q.t>.3&&rg6cut(es,q.x,q.y,4))end=1;                    // one blow puts it out
      if(end<0)for(let j=m.bullets.length-1;j>=0;j--){const b=m.bullets[j];if(b.own!==f.i&&dhyp(b.x-q.x,b.y-q.y)<7){m.bullets.splice(j,1);end=1;break}}
      if(end<0&&q.t>=S.hang)for(const u of m.minions)if(u.own!==f.i&&dhyp(u.x-q.x,u.y-q.y)<u.r+4){u.hp-=D.dmg*f.dmgMul;end=0;rg6snd(m,f,'rw_wisp_burst',.6,1.1,q);break}
      if(end<0&&q.t>=S.hang&&live&&dhyp(e.x-q.x,e.y-q.y)<e.r+4){
        end=0;
        S.snd='rw_wisp_burst';m.hurt(e,D.dmg*(1+.15*f.sig)*f.dmgMul*rage,f);S.snd='';
      }
      if(end<0)continue;
      W.splice(i,1);X.push({x:q.x,y:q.y,t:0,k:end});
      if(end<2)m.events.push({k:'fx',n:'sparks',x:q.x,y:q.y,num:end?4:9,col:'#bfeeff',lo:end?20:60,hi:end?70:170,life:.3,i:f.i});
      if(end===1)rg6snd(m,f,'rw_wisp_out',.6,1,q);
      if(S.t<.35)S.t=.35;                                              // the next one is not kindled in the same instant
    }
  },
  dealt:rg6dealt('')};
REWORK.spirit={
  idea:'',
  mech:'It no longer passes into its rival or carries it anywhere. It leaves will-o\'-wisps: a small light kindles on the Spirit about every second and a half and is left hanging where the Spirit was, four at most. A wisp hangs still for a moment, then drifts slowly after the rival and bursts on its body. One blow puts a wisp out (a weapon sweeping through it, or a shot), and a wisp bursts on a rival\'s minion if it meets one first. The Spirit itself only bounces.',
  look:'It carries an iron lantern behind it, burning with a cold blue flame. The wisps are that same flame: each kindles at the lantern and is left hanging in the air with its shadow on the floor under it (the game\'s real fire, in pale blue with a white heart), and bursts in a ball of it. The pale copy of itself laid over its rival is gone.',
  sound:'The wail of the old possession is gone. Three new moments, each to be chosen: a wisp kindling, a wisp bursting, a wisp put out.',
  sounds:[
    {name:'rw_wisp_lit',when:'A wisp kindles and is left hanging in the air',want:'a small flame catching with a soft breathy "whoomp", like a gas lamp lighting; airy, short, not electric'},
    {name:'rw_wisp_burst',when:'A wisp bursts on the rival',want:'a small burst of flame with weight: a soft thump of fire and a short ghostly breath out'},
    {name:'rw_wisp_out',when:'A blow puts a wisp out',want:'a candle snuffed: a quick puff and a short hiss'}],
  needs:[],
  weak:'Against a fighter with no weapon and no shots nothing can put a wisp out, so that half of it does not show (no wisp was put out in 120 of 196 test fights). Wisps hang still while the Spirit itself is frozen. It loses badly to the Necromancer high up the ladder.'
};

// ----- Dragon: one great fireball -----
// Rested, it draws breath for half a second and more: it slows, and fire kindles at its mouth and swells. The mouth
// is turned once, as the breath is drawn, to where the rival will be when the fireball gets there if nothing turns it
// (the owner, round 3: "Flames shouldn't lock on perfectly like that"): a rival that is knocked or bounces off something
// meanwhile is missed. Then it spits ONE fireball. It flies straight and bursts on the first thing it meets: the rival's
// body (the full blow), its weapon, one of its minions, or a wall. A burst that is not on the body still scorches a
// rival standing close to it (half), and anything of the rival's inside it. No cone, no burning floor, no touch.
FIGHTERS.dragon={...FIGHTERS.dragon,speed:165,dmg:26.5,long:0.1,long3:0.138,cd:2.7,
  desc:'Draws breath, then spits one great fireball. It flies straight and bursts on whatever it meets.',
  sig:['Inferno','A bigger fireball, more often'],sfx:{hit:'',shot:''}};
BEHAVE.dragon={
  init(f){const S=f.s;S.t=1;S.in=0;S.k=1;S.head=datan2(f.vy,f.vx);S.aim=S.head;S.balls=[];S.lit=0;S.snd='';
    S.br=.6;S.rest=FIGHTERS.dragon.cd/(1+.22*f.sig);S.R=32+5*f.sig;S.r0=9.5+1.5*f.sig;S.sp=290},
  tick(f,e,m,rage){
    const D=FIGHTERS.dragon,S=f.s,B=S.balls;
    if(S.lit>0)S.lit-=DT;
    S.k+=((S.in>0?.5:1)-S.k)*Math.min(1,DT*9);                         // it slows to draw breath, and picks up again after
    {const to=S.in>0?S.aim:datan2(f.vy,f.vx),dw=rg6way(S.head,to),mx=(S.in>0?9:6)*DT;S.head+=dw>mx?mx:dw<-mx?-mx:dw}
    const es=B.length?segs(e):null;
    for(let i=B.length-1;i>=0;i--){
      const q=B[i];q.x+=q.vx*DT;q.y+=q.vy*DT;q.t+=DT;
      let hit=0;
      if(q.x<q.r||q.x>AW-q.r||q.y<q.r||q.y>AW-q.r){hit=1;q.x=rg6clamp(q.x,q.r);q.y=rg6clamp(q.y,q.r)}
      if(!hit&&!e.gone&&dhyp(q.x-e.x,q.y-e.y)<e.r+q.r*.8)hit=2;
      if(!hit&&rg6cut(es,q.x,q.y,q.r*.7))hit=1;
      if(!hit)for(const u of m.minions)if(u.own!==f.i&&dhyp(q.x-u.x,q.y-u.y)<u.r+q.r*.8){hit=1;break}
      if(!hit)continue;
      B.splice(i,1);
      m.events.push({k:'fx',n:'explode',x:q.x,y:q.y,r:S.R,i:f.i});
      rg6snd(m,f,'rw_fire_burst',1,1,q);
      for(const u of m.minions)if(u.own!==f.i&&dhyp(q.x-u.x,q.y-u.y)<u.r+S.R)u.hp-=D.dmg*f.dmgMul;
      if(!e.gone&&(hit===2||dhyp(q.x-e.x,q.y-e.y)<e.r+S.R*.8)){
        S.lit=.9;
        m.hurt(e,D.dmg*(hit===2?1:.5)*f.dmgMul*rage,f);m.knock(e,q,hit===2?.7:.4);
      }
    }
    if(S.in>0){
      S.in-=DT;
      if(S.in<=0){                                                     // it spits
        const c=dcos(S.head),s=dsin(S.head);
        B.push({x:rg6clamp(f.x+c*(f.r+2),S.r0),y:rg6clamp(f.y+s*(f.r+2),S.r0),vx:c*S.sp,vy:s*S.sp,r:S.r0,t:0});
        rg6snd(m,f,'rw_fire_spit',1);
        m.shove(f,-c,-s,KICK*.2);
      }
      return;
    }
    S.t-=DT;
    if(S.t<=0&&!e.gone&&e.hp>0){
      S.t=S.rest/f.spdMul;S.in=S.br;rg6snd(m,f,'rw_breath',.9);
      // the one time it aims: from where it will be itself when the breath is drawn (it rolls on meanwhile, slowed)
      const mx=f.x+f.vx*.5*S.br,my=f.y+f.vy*.5*S.br;let q=[e.x,e.y];
      for(let n=0;n<2;n++)q=rg6ahead(e,S.br+Math.max(0,dhyp(q[0]-mx,q[1]-my)-f.r-e.r)/S.sp);
      S.aim=datan2(q[1]-my,q[0]-mx);
    }
  },
  fast:f=>f.s.k};
REWORK.dragon={
  idea:'',
  mech:'The long cone of fire and the burning floor are gone, and so is the bite of its touch. It draws breath for a little over half a second (it slows, and fire swells at its mouth), then spits one great fireball. The fireball flies straight, at where its rival was heading when the breath was drawn, and bursts on the first thing it meets: the rival (the full blow), its weapon, a minion or a wall. A burst close beside the rival still scorches it for half.',
  look:'Nothing is stuck on the ball. All of it is the game\'s real fire: it kindles at the mouth and swells while the breath is drawn, the fireball is a ball of flame with its own flames streaming off the back of it, the burst is the same explosion the Sapper\'s mines make, and a rival it catches is alight for a moment. No cone, no flames standing on the floor.',
  sound:'The roar, the long burn and the thump of its touch are gone. Three new moments, each to be chosen: the breath, the spit, the burst.',
  sounds:[
    {name:'rw_breath',when:'It draws breath and fire swells at its mouth',want:'a huge creature drawing in a deep breath: a low rising rush of air with a growl under it, about half a second'},
    {name:'rw_fire_spit',when:'It spits the fireball',want:'a heavy "fwoosh" of fire leaving, like a flamethrower burst or a torch swung hard; short and deep'},
    {name:'rw_fire_burst',when:'The fireball bursts',want:'a fireball bursting: a deep fiery explosion with a roar of flame after it, not a sharp gunpowder bang'}],
  needs:[],
  weak:'About seven fireballs in ten land or scorch, so it may still read as aiming too well. A fireball that misses into a wall does nothing more. It loses badly to the Captain and the Ace.'
};

// ----- Centaur: the gallop, the bow, the hooves -----
// It gallops in long curves: its course bends steadily to one side, and a wall sends it curving back towards the middle
// of the floor, so it laps the arena. It never bends towards its rival. As it goes it looses arrows at whatever is not
// behind it (a fifth of a second to draw, the bow turned to the rival; the arrow leads a little, not perfectly).
// A rival that is coming up close behind gets both hooves: the Centaur brakes for a quarter of a second (the wind-up:
// everyone can see it stop short), and if the rival is in reach behind it then, the kick lands, the rival is thrown
// back hard and the Centaur bolts. A rival that turned away meanwhile is not kicked.
FIGHTERS.centaur={...FIGHTERS.centaur,speed:185,dmg:7.77,long:0.013,long3:0.005,cd:1.1,
  desc:'Gallops round the arena in long curves, loosing arrows as it goes. A rival that comes up close behind gets both hooves.',
  sig:['Gallop','Faster, and shoots faster'],sfx:{hit:'',shot:''}};
BEHAVE.centaur={
  init(f,m){
    const S=f.s;
    S.arrows=[];S.t=.7;S.dr=0;S.kick=.6;S.wind=0;S.bolt=0;S.k=1;S.kt=9;S.sh=9;S.aim=datan2(f.vy,f.vx);S.snd='';
    S.side=m.rnd()<.5?1:-1;S.turn=1.15;S.rate=1+.4*f.sig;S.kd=3;
    if(f.sig){f.speed*=1+.08*f.sig;m.renorm(f)}
  },
  // a wall sends it curving back towards the middle of the floor
  bounce(f){const cx=AW/2-f.x,cy=AW/2-f.y,cr=f.vx*cy-f.vy*cx;if(cr>30||cr<-30)f.s.side=cr>0?1:-1},
  tick(f,e,m,rage){
    const D=FIGHTERS.centaur,S=f.s,Q=S.arrows;
    S.kt+=DT;S.sh+=DT;
    if(S.kick>0)S.kick-=DT;
    if(S.bolt>0)S.bolt-=DT;
    S.k+=((S.wind>0?.25:S.bolt>0?1.45:1)-S.k)*Math.min(1,DT*(S.wind>0?16:7));
    {const a=S.side*S.turn*DT*(S.wind>0?.2:1),c=dcos(a),s=dsin(a),vx=f.vx*c-f.vy*s,vy=f.vx*s+f.vy*c;f.vx=vx;f.vy=vy;m.renorm(f)}   // the gallop bends
    const hd=datan2(f.vy,f.vx);
    if(!e.gone&&e.hp>0){
      const dx=e.x-f.x,dy=e.y-f.y,d=dhyp(dx,dy)||1,to=datan2(dy,dx),off=rg6turn(hd,to);
      if(S.dr>0){
        S.dr-=DT;
        if(S.dr<=0){                                                   // loosed
          const sp=390*(1+.1*f.sig),lead=d/sp*.6,an=datan2(e.y+e.vy*lead-f.y,e.x+e.vx*lead-f.x);
          Q.push({x:f.x+dcos(an)*(f.r+6),y:f.y+dsin(an)*(f.r+6),vx:dcos(an)*sp,vy:dsin(an)*sp,t:0});
          S.aim=an;S.sh=0;S.t=D.cd/S.rate/f.spdMul;
          rg6snd(m,f,'rw_bow',.8);
        }
      }else{
        S.t-=DT;
        if(S.t<=0&&S.wind<=0&&off<2.1)S.dr=.2;
      }
      if(S.wind>0){
        S.wind-=DT;
        if(S.wind<=0){
          if(off>1.4&&d<f.r+e.r+16){                                   // both hooves
            S.kick=1.2/f.spdMul;S.kt=0;S.bolt=.5;
            m.events.push({k:'fx',n:'shake',r:3.5});
            {const px=f.x+dx/d*f.r,py=f.y+dy/d*f.r;m.events.push({k:'fx',n:'flash',x:px,y:py,r:16,i:f.i});m.events.push({k:'fx',n:'shards',x:px,y:py,num:6,col:'#cdbfa8',dir:to,spread:1.6,lo:80,hi:220,i:f.i})}
            S.snd='rw_kick';m.hurt(e,D.dmg*S.kd*f.dmgMul*rage,f);S.snd='';
            m.knock(e,f,1.7);
          }else S.kick=.6/f.spdMul;
        }
      }else if(S.kick<=0&&S.dr<=0&&off>1.7){
        // will it be in reach behind when the hooves fly? (the Centaur brakes meanwhile; the rival comes on)
        const T=.24,q=rg6ahead(e,T),mx=f.x+f.vx*.35*T,my=f.y+f.vy*.35*T;
        if(dhyp(q[0]-mx,q[1]-my)<f.r+e.r+14&&rg6turn(hd,datan2(q[1]-my,q[0]-mx))>1.5){S.wind=T;rg6snd(m,f,'rw_rear',.9)}
      }
    }else if(S.wind>0){S.wind-=DT}
    const es=Q.length?segs(e):null;
    for(let i=Q.length-1;i>=0;i--){
      const q=Q[i];
      q.x+=q.vx*DT;q.y+=q.vy*DT;q.t+=DT;
      let done=q.t>1.5;
      if(q.x<0||q.x>AW||q.y<0||q.y>AW){done=true;m.events.push({k:'ping',x:rg6clamp(q.x,0),y:rg6clamp(q.y,0),i:f.i})}
      if(!done&&rg6cut(es,q.x,q.y,2.5)){done=true;m.events.push({k:'parry',x:q.x,y:q.y})}
      if(!done)for(const u of m.minions)if(u.own!==f.i&&dhyp(q.x-u.x,q.y-u.y)<u.r+3){done=true;u.hp-=D.dmg*f.dmgMul;break}
      if(!done&&!e.gone&&dhyp(q.x-e.x,q.y-e.y)<e.r+3){done=true;S.snd='rw_arrow_hit';m.hurt(e,D.dmg*f.dmgMul*rage,f);S.snd=''}
      if(done)Q.splice(i,1);
    }
  },
  fast:f=>f.s.k,
  dealt:rg6dealt('')};
REWORK.centaur={
  idea:'',
  mech:'It gallops: its course bends steadily to one side, and a wall sends it curving back towards the middle, so it laps the arena in long curves (it never bends towards its rival). As it goes it looses arrows at whatever is not behind it. A rival coming up close behind gets both hooves: the Centaur stops short for a quarter of a second, then kicks, the rival is thrown back hard and the Centaur bolts away. A rival that turned off in time is not kicked.',
  look:'It wears its bow and nothing else: a larger bow carried across its front, which swings to whatever it is about to shoot, with the arrow on the string while it draws. No tail and no hoof prints. The kick is shown by the Centaur stopping short and by the blow itself.',
  sound:'Every sound is to be chosen afresh: the bow, the arrow striking, the snort as it stops short, the hooves landing.',
  sounds:[
    {name:'rw_bow',when:'It looses an arrow',want:'a bowstring released and the arrow leaving: a sharp woody twang with a short whip of air'},
    {name:'rw_arrow_hit',when:'An arrow strikes the rival',want:'an arrow thudding into something solid: a short dull thunk'},
    {name:'rw_rear',when:'It stops short to kick',want:'a horse snorting hard as it pulls up, with a scrape of hooves on stone; half a second'},
    {name:'rw_kick',when:'Both hooves land',want:'a horse kick landing: two hard hoof blows almost together, heavy and woody, with a thump of body under them'}],
  needs:['A pair of hooves or a horse\'s hind legs (a model picture) to strike out behind it when it kicks. Nothing stands in for them: the kick is shown by the Centaur stopping short and by the blow.'],
  weak:'The kick has no hooves to see (there is no picture), and it lands in only about three fights in four. A body that bends its own course is new in this game: it never bends towards the rival, but whether the curve reads as a gallop or as drifting is for the owner to say. It loses badly to the Bull.'
};

// ----- Golem: the slam -----
// Rested, it heaves itself up (half a second: it comes to a stop and rises), then drops and slams the floor. A line of
// rock spikes bursts up out of the floor from its foot to the wall, one after another, along the way its rival was
// when it began to rise (not where the rival is now: a rival that moves off the line is missed). The rocks stand for a
// moment and then crumble. A rival the spikes come up under, or that runs into them while they stand, is hurt and thrown
// off them: once for each line. Nothing is taken off the blows it receives any more.
// S.lines: {x,y,c,s,n,t,life,hit} (spike i stands at x+c*RG6_STEP*i, y+s*RG6_STEP*i once t >= i*RG6_RISE).
const RG6_STEP=17,RG6_RISE=.034,RG6_SPIKE=7;
FIGHTERS.golem={...FIGHTERS.golem,hp:110,speed:135,spin:0,dmg:29.42,long:0.072,long3:0.095,cd:3,arms:[],
  desc:'Heaves itself up and slams the floor: a line of rock spikes bursts up towards its rival, and stands for a moment.',
  sig:['Aftershock','One more line of spikes each time, and sooner'],sfx:{hit:'',shot:''}};
BEHAVE.golem={
  init(f){const S=f.s;S.t=1.3;S.up=0;S.k=1;S.aim=0;S.lines=[];S.slam=9;S.snd='';S.rise=.55;S.rest=FIGHTERS.golem.cd/(1+.15*f.sig);S.stand=1.7;S.each=1/(1+.4*f.sig)},
  tick(f,e,m,rage){
    const D=FIGHTERS.golem,S=f.s,L=S.lines;
    S.slam+=DT;
    S.k+=((S.up>0?0:1)-S.k)*Math.min(1,DT*(S.up>0?9:5));              // it comes to a stop to rise, and gets going again slowly
    for(let i=L.length-1;i>=0;i--){
      const q=L[i];q.t+=DT;
      if(q.t>q.life+.35){L.splice(i,1);continue}
      if(!q.down&&q.t>q.life){q.down=1;if(q.first)rg6snd(m,f,'rw_crumble',.45,1,{x:q.x+q.c*RG6_STEP*q.n*.5,y:q.y+q.s*RG6_STEP*q.n*.5})}
      if(q.hit||e.gone||q.t>q.life)continue;
      const n=Math.min(q.n,Math.floor(q.t/RG6_RISE)+1);
      for(let k=0;k<n;k++){
        const x=q.x+q.c*RG6_STEP*k,y=q.y+q.s*RG6_STEP*k;
        if(dhyp(e.x-x,e.y-y)>=e.r+RG6_SPIKE)continue;
        q.hit=1;
        m.events.push({k:'fx',n:'shards',x:(x+e.x)/2,y:(y+e.y)/2,num:5,col:'#a3a5ab',lo:50,hi:150,i:f.i});
        S.snd='rw_spike_hit';m.hurt(e,D.dmg*S.each*f.dmgMul*rage,f);S.snd='';
        m.knock(e,{x,y},.8);
        break;
      }
    }
    if(S.up>0){
      S.up-=DT;
      if(S.up<=0){                                                     // the slam
        S.slam=0;
        m.events.push({k:'fx',n:'shake',r:5});
        m.events.push({k:'fx',n:'shards',x:f.x,y:f.y,num:10,col:'#8d8f98',jit:f.r,lo:60,hi:190,i:f.i});
        rg6snd(m,f,'rw_slam',1.1);
        const N=1+f.sig;
        for(let j=0;j<N;j++){
          const an=S.aim+(j-(N-1)/2)*.34,c=dcos(an),s=dsin(an),x=f.x+c*(f.r+8),y=f.y+s*(f.r+8);
          let n=0;
          while(n<18){const px=x+c*RG6_STEP*n,py=y+s*RG6_STEP*n;if(px<5||px>AW-5||py<5||py>AW-5)break;n++}
          if(n)L.push({x,y,c,s,n,t:0,life:S.stand,hit:0,down:0,first:j===0?1:0,sd:(m.rnd()*1000)|0});
        }
      }
      return;
    }
    S.t-=DT;
    if(S.t<=0&&!e.gone&&e.hp>0){
      S.t=S.rest/f.spdMul;S.up=S.rise;
      S.aim=datan2(e.y-f.y,e.x-f.x);
      rg6snd(m,f,'rw_heave',.8);
    }
  },
  fast:f=>f.s.k,
  dealt:rg6dealt('')};
REWORK.golem={
  idea:'',
  mech:'The stone skin that took a fixed amount off every blow is gone, and so are its two fists. Every three seconds it comes to a stop and heaves itself up for half a second, then drops and slams the floor: a line of rock spikes bursts up from its foot to the wall, one after another, along the way its rival was when it began to rise. The rocks stand for a second and a half and crumble. A rival they come up under, or that runs into them while they stand, is hurt and thrown off: once for each line. It has a little more health than most.',
  look:'Stacked stone: its head rests on three real boulders, a shoulder each side and one behind (new pictures of a rock model). To slam it rises off the floor and drops, the boulders jolt apart, and the spikes are real jagged rock bursting up one after another and sinking back. The two rock arms drawn in code are gone.',
  sound:'The stone clack of its shrug is gone. Four new moments, each to be chosen: the heave, the slam, a spike catching the rival, the rocks crumbling.',
  sounds:[
    {name:'rw_heave',when:'It stops and heaves itself up',want:'heavy stone grinding on stone as something huge lifts: a low scrape, about half a second'},
    {name:'rw_slam',when:'It slams the floor and the spikes burst up',want:'a boulder dropped on a stone floor, then rock cracking and splitting along the ground; deep and heavy'},
    {name:'rw_spike_hit',when:'A rock spike catches the rival',want:'a body struck by rock: a hard stony crack with a dull thud'},
    {name:'rw_crumble',when:'The spikes crumble away',want:'a short fall of loose rock and rubble; quiet'}],
  needs:[],
  weak:'The boulders under its head reach about a fifth beyond the ball that can be hit. To rise for the slam the whole fighter is drawn larger for half a second (there is no other way to lift a ball here): fine on this page, not tried in the video recorder. With its upgrade three times, four lines of rock cover much of the floor and are many pictures at once (not tried on a slow phone). It loses badly to the Volcano and the Elf.'
};

// ----- Werewolf: the moon -----
// A full moon crosses the top of the arena on a timer: it comes up over the wall at one end, travels along it and goes
// down at the other. While it is up he is the wolf; when it has set he is a man with a knife again. Nothing else
// changes him (he used to change once, for good, when his health fell to six tenths: a number nobody could see).
// The change takes two fifths of a second each way and he rolls on all the while: the knife is drawn in as the claws
// push out, and his coat darkens. The wolf runs a third faster and his touch is claws. He never turns himself: when
// his rival is ahead of him, on the line he is already running, he gathers himself (a fifth of a second, slowed: the
// crouch) and leaps, a burst of speed along his OWN course, and claws that land in a leap cut twice as deep.
// Is the rival ahead? Where the wolf will be when it springs, where the rival will be when the leap gets there (if
// nothing turns it but the walls), and whether that is on the wolf's line, near enough to hit, with no wall first.
function rg6sees(f,e){
  const sp=dhyp(f.vx,f.vy)||1,hx=f.vx/sp,hy=f.vy/sp,x=f.x+hx*f.speed*.14,y=f.y+hy*f.speed*.14,V=f.speed*2.3;
  let q=[e.x,e.y];
  for(let n=0;n<2;n++)q=rg6ahead(e,.2+Math.max(0,dhyp(q[0]-x,q[1]-y)-f.r-e.r)/V);
  const dx=q[0]-x,dy=q[1]-y,al=dx*hx+dy*hy,ac=Math.abs(dx*hy-dy*hx);
  return al>0&&al<V*.5+f.r+e.r&&ac<(f.r+e.r)*1.05&&rg6room(x,y,f.r,hx,hy)>al-f.r-e.r;
}
FIGHTERS.werewolf={...FIGHTERS.werewolf,speed:160,dmg:16.12,long:0.015,long3:0.04,spin:6.2,arms:[{a:0,l:27,d:1.5}],
  desc:'A man with a knife, until the full moon crosses the arena. While it is up he is the wolf: fast, all claws, leaping at a rival in front of him.',
  sig:['Full moon','The moon rises sooner and stays up longer'],sfx:{hit:'',shot:''}};
BEHAVE.werewolf={
  init(f){
    const S=f.s;
    S.moon=0;S.mt=2.6-.5*f.sig;S.up=5+1.2*f.sig;S.night=3.5-.5*f.sig;S.wolf=0;S.ch=0;S.ph=0;S.pt=0;S.k=1;S.claw=0;S.hit=9;S.col=f.col;S.snd='';S.n=0;
    S.arm=f.arms.find(a=>!a.extra)||null;S.l0=S.arm?S.arm.l:0;
  },
  tick(f,e,m){
    const S=f.s;
    S.claw=0;S.hit+=DT;
    if(S.moon>0){S.moon+=DT/S.up;if(S.moon>=1){S.moon=0;S.mt=S.night}}
    else{S.mt-=DT;if(S.mt<=0){S.moon=1e-4;S.n++}}
    const want=S.moon>.07&&S.moon<.93?1:0;
    if(want&&!S.wolf){S.wolf=1;m.events.push({k:'fx',n:'shake',r:3});rg6snd(m,f,'rw_howl',1)}
    else if(!want&&S.wolf){S.wolf=0;rg6snd(m,f,'rw_moonset',.7)}
    S.ch=Math.max(0,Math.min(1,S.ch+(S.wolf?DT:-DT)/.4));
    f.col=rg6tone(S.col,-.42*Math.round(S.ch*6)/6);                    // its coat darkens (only how it looks)
    const A=S.arm;
    if(A){                                                             // the knife is drawn in as the claws come out, and comes back after
      const L=S.l0*(1-S.ch*2),at=f.arms.indexOf(A);
      if(L>1){A.l=L;if(at<0)f.arms.unshift(A)}else if(at>=0)f.arms.splice(at,1);
    }
    if(S.ch<1){S.ph=0;S.pt=.25;S.k+=(1-S.k)*Math.min(1,DT*6);return}
    if(S.ph===0){                                                      // running: rested, it watches for its rival to come in front of it
      S.k+=(1.4-S.k)*Math.min(1,DT*6);
      S.pt-=DT;if(S.pt<=0&&!e.gone&&e.hp>0&&rg6sees(f,e)){S.ph=1;S.pt=.22;rg6snd(m,f,'rw_snarl',.9)}
    }else if(S.ph===1){                                                // it gathers itself: slower for a moment, claws drawn back, the same course
      S.k+=(.5-S.k)*Math.min(1,DT*12);
      S.pt-=DT;if(S.pt<=0){S.ph=2;S.pt=.5}
    }else{                                                             // the leap: the way it was already going, fast, and over in half a second
      S.k+=(2.5-S.k)*Math.min(1,DT*16);
      S.pt-=DT;if(S.pt<=0){S.ph=0;S.pt=.6/f.spdMul}
    }
  },
  fast:f=>f.s.k,
  touch(f){const S=f.s;if(S.ch<1)return 0;S.claw=S.ph===2?2:1;return FIGHTERS.werewolf.dmg*(S.ph===2?1.9:.85)},
  dealt(f,v,dmg,m){
    const S=f.s;
    if(!S.claw){rg6snd(m,f,'rw_knife',Math.min(1,.55+dmg/f.max*2),1,v);return}
    if(S.claw===2&&S.ph===2)S.pt=Math.min(S.pt,.06);                   // the leap has landed
    const deep=S.claw===2;
    S.claw=0;S.hit=0;
    const an=datan2(v.y-f.y,v.x-f.x),c=dcos(an),s=dsin(an),cx=v.x-c*v.r*.75,cy=v.y-s*v.r*.75;
    for(let k=-1;k<=1;k++)m.events.push({k:'fx',n:'slash',x:cx-s*k*4.5,y:cy+c*k*4.5,dir:an+1.5708,r:v.r*.5,col:'#ffffff',life:.22,i:f.i});
    rg6snd(m,f,'rw_claw',deep?1.1:.8,deep?.9:1,v);
  }};
REWORK.werewolf={
  idea:'',
  mech:'He no longer changes once, for good, when his health falls to a number. A full moon crosses the top of the arena on a timer (up for five seconds, away for four). While it is up he is the wolf: a third faster, claws instead of the knife, and when his rival is ahead of him on the line he is already running he crouches for a moment and leaps along that line, and claws that land in a leap cut twice as deep. When the moon sets he is a man with a knife again. His claws no longer heal him.',
  look:'A full moon of pale stone comes up over the top wall, travels along it and goes down. His claws are real curved talons in ivory (the horn picture), three to a paw and thicker than the drawn ones. The knife is drawn in as they push out and comes back when the moon sets; it used to be dropped on the floor. His coat still darkens as the wolf.',
  sound:'Every sound is to be chosen afresh: the knife, the howl as the moon comes up (once each moonrise), the snarl before a leap, the claws, and a breath out as the moon sets.',
  sounds:[
    {name:'rw_knife',when:'The man\'s knife cuts',want:'a short knife stab: a quick sharp slice into cloth and flesh, light'},
    {name:'rw_howl',when:'The moon is up and he becomes the wolf',want:'a full, deep wolf howl, about a second; a big animal, not a dog or a puppy'},
    {name:'rw_snarl',when:'The wolf crouches to leap',want:'a short deep snarl from a big wolf, building for a quarter of a second'},
    {name:'rw_claw',when:'The wolf\'s claws rake the rival',want:'claws tearing: a quick ripping slash with weight, three blades at once'},
    {name:'rw_moonset',when:'The moon sets and he is a man again',want:'a man letting out a long tired breath, with a low falling whine under it; quiet'}],
  needs:[],
  weak:'As a man he does little: the knife lands about once a fight, and his longest quiet stretch averages four seconds. The claws are kept small on purpose (the owner disliked the appendages before). In a short fight the moon rises only once or twice.'
};

// ----- Troll: wounds that close -----
// The rule is as it was, sooner: left alone for a second and a half it starts to heal, fast, twice a second, and any
// direct hit stops it. What is new is that it can be seen. Every blow leaves a wound on the Troll, on the side it came
// from and as big as the blow (S.g: {a, d} = the way to whoever struck it, and the share of its health the blow took);
// while it heals the wounds close, the oldest first, and they stop closing the moment it is hit again.
FIGHTERS.troll={...FIGHTERS.troll,dmg:30.92,long:0.01,long3:0.042,
  desc:'Every blow leaves a wound on it. Left alone for a moment, its wounds close fast; they stop closing when it is hit.',
  sig:['Thick hide','Starts healing sooner, and faster'],sfx:{hit:'',shot:''}};
BEHAVE.troll={
  init(f,m){const S=f.s;S.calm=0;S.hk=0;S.on=0;S.wait=1.5-.25*f.sig;S.rate=.05*(1+.5*f.sig)/m.len;S.said=0;S.g=[];S.stop=9;S.snd=''},
  tick(f,e,m){
    const S=f.s,was=S.on;
    S.calm+=DT;S.stop+=DT;if(S.said>0)S.said-=DT;
    S.on=S.calm>=S.wait&&f.hp>0&&f.hp<f.max-.5?1:0;
    if(!S.on){S.hk=0;if(f.hp>=f.max-.5)S.g.length=0;return}
    if(!was&&S.said<=0){S.said=1.2;rg6snd(m,f,'rw_knit',.8)}         // its wounds begin to close
    S.hk+=DT;
    if(S.hk>=.5){
      S.hk-=.5;
      let h=rg6heal(f,f.max*S.rate*.5,m)/f.max;
      while(h>0&&S.g.length){const w=S.g[0];if(w.d>h){w.d-=h;h=0}else{h-=w.d;S.g.shift()}}
    }
  },
  hurt(f,src,dmg,m){
    const S=f.s,a=datan2(src.y-f.y,src.x-f.x),d=dmg/f.max;
    if(S.on)S.stop=0;
    S.calm=0;
    for(const w of S.g)if(rg6turn(w.a,a)<.5){w.d+=d;return}            // a blow on a wound opens it wider
    S.g.push({a,d,n:(S.gn=(S.gn||0)+1)});
    if(S.g.length>7){const w=S.g.shift();S.g[0].d+=w.d}
  },
  dealt:rg6dealt('rw_club')};
REWORK.troll={
  idea:'',
  mech:'The rule is the same, a little sooner: left alone for a second and a half (it was two) its wounds close fast, and any hit stops them. What is new is that you can see it: every blow leaves a wound on the Troll on the side it came from, as big as the blow; while it heals the wounds draw shut, the oldest first, and they stop the moment it is hit again.',
  look:'Its wounds: each blow leaves a red gash on the side it came from, as long as the blow was heavy, and the gashes draw shut to a pale scar and are gone while it heals. Its club was already a real picture and is as it was.',
  sound:'Two moments, each to be chosen afresh: the club landing, and its wounds beginning to close (once each time it starts to heal).',
  sounds:[
    {name:'rw_club',when:'Its club lands',want:'a heavy wooden club hitting a body: a deep woody thud with weight'},
    {name:'rw_knit',when:'It is left alone and its wounds begin to close',want:'a wet, fleshy knitting sound: a low squelch and stretch, about half a second; organic, not magical'}],
  needs:[],
  weak:'Unchanged at heart: about three club blows a fight, and against anything that hits it every second it hardly heals (no healing at all in 7 of 196 test fights). Health lost to poison or thorns leaves no wound to see.'
};

// ----- Treant: walking, and rooted -----
// It walks for three seconds with its branches held short and turning slowly; then it takes root for two: it cannot be
// moved, its roots spread over the floor, its branches reach out half as long again and lash more than twice as fast,
// and it heals. Then the roots come up, the branches draw in and it walks on. (Rooted, it used to take every blow a
// fifth lighter as well: a number nobody could see, so that is gone.)
FIGHTERS.treant={...FIGHTERS.treant,hp:90,dmg:19.99,long:0.022,long3:0.035,arms:[{a:0,l:30,head:6,hs:[.5,0,.9,0]},{a:Math.PI,l:30,head:6,hs:[.5,0,.9,0]}],
  desc:'Walks with its branches held short. Then it takes root: it cannot be moved, it heals, and its branches reach out long and lash fast.',
  sig:['Deep roots','Heals more and lashes faster while rooted'],sfx:{hit:'',shot:''}};
BEHAVE.treant={
  init(f,m){
    const S=f.s;
    S.mode=0;S.t=2.2;S.rx=f.x;S.ry=f.y;S.hk=0;S.grow=0;S.k=2.1*(1+.3*f.sig);S.heal=.021*(1+.8*f.sig)/m.len;S.snd='';S.kk=1;
    S.arms=f.arms.filter(a=>!a.extra);S.l0=S.arms.map(a=>a.l);S.h0=S.arms.map(a=>a.head||0);S.sp0=f.spin;
    for(let i=0;i<S.arms.length;i++){S.arms[i].l=S.l0[i]*.72;S.arms[i].head=S.h0[i]*.72}
  },
  tick(f,e,m){
    const S=f.s;
    S.t-=DT;
    // the roots go down and the branches reach out together; and back together
    S.grow=S.mode?(S.t<.3?Math.max(0,S.t/.3):Math.min(1,S.grow+DT/.3)):Math.max(0,S.grow-DT/.25);
    for(let i=0;i<S.arms.length;i++){S.arms[i].l=S.l0[i]*(.72+.5*S.grow);S.arms[i].head=S.h0[i]*(.72+.5*S.grow)}
    f.spin=S.sp0*(1+(S.k-1)*S.grow);
    S.kk+=((S.mode?0:1)-S.kk)*Math.min(1,DT*(S.mode?14:5));          // it slows to a stand, and walks off again gently
    if(!S.mode){
      if(S.t>0)return;
      S.mode=1;S.t=2;S.rx=f.x;S.ry=f.y;S.hk=0;
      m.events.push({k:'fx',n:'leaves',x:f.x,y:f.y,num:7,jit:f.r*1.6,i:f.i});
      rg6snd(m,f,'rw_root',.6);
      return;
    }
    if(S.kk<.15){f.x=S.rx+(f.x-S.rx)*.5;f.y=S.ry+(f.y-S.ry)*.5;f.kx=0;f.ky=0}   // held to the spot
    else{S.rx=f.x;S.ry=f.y}
    S.hk+=DT;
    if(S.hk>=.5){S.hk-=.5;rg6heal(f,f.max*S.heal*.5,m)}
    if(S.t<=0){S.mode=0;S.t=3.2;rg6snd(m,f,'rw_uproot',.5)}
  },
  fast:f=>f.s.kk,
  dealt:rg6dealt('rw_branch')};
REWORK.treant={
  idea:'',
  mech:'The same rhythm (it walks for three seconds, stands rooted for two), made into two states nobody can mistake. Walking, its branches are held short and turn slowly. Rooted, it stops, its roots spread over the floor, its branches reach out half as long again and lash more than twice as fast, it cannot be moved and it heals. Rooted it no longer takes blows a fifth lighter (a number nobody could see).',
  look:'Its branches are real wood: a bare forked limb on each side (a new picture of a tree model), held short while it walks and reaching out long when it is rooted, over thicker roots. The thin thorny green shoots are gone.',
  sound:'Three moments, each to be chosen afresh: a branch landing, the roots going down, the roots coming up.',
  sounds:[
    {name:'rw_branch',when:'A branch lands on the rival',want:'a heavy green branch whacking a body: a woody crack with a swish of leaves'},
    {name:'rw_root',when:'It stops and its roots go down',want:'roots driving into the ground: wood creaking and stone cracking, low, half a second'},
    {name:'rw_uproot',when:'Its roots come up and it walks on',want:'roots tearing free: a short woody snap and a rattle of earth; quiet'}],
  needs:[],
  weak:'The branch forks wider than the part of it that hits: its outer twigs can pass over a rival without touching. Its fights are among the longest (about 22 seconds on the first rung).'
};

// ---------- art ----------
// The fighter's ball and emblem are drawn by the game. What is here: what each of these seven carries or leaves in the
// arena, as pictures of models from art/weapons (through ART) and real fire (FX.flame). No glows, no smoke, no rings,
// no dotted lines, no streaks behind anything that flies. ART is loaded before this file on the review page, but is
// still asked for lazily (the first time a class is drawn), as the game's packs do.
const RG6={ok:0,TAU:6.283185307179586,MEM:typeof WeakMap!=='undefined'?new WeakMap():null,FACE:typeof WeakMap!=='undefined'?new WeakMap():null,ROCK:null,MOON:null};
const rg6C=Math.cos,rg6S=Math.sin;
const rg6now=()=>typeof NOW==='number'?NOW:0;
const rg6h=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)};
const rg6ss=u=>{u=u<0?0:u>1?1:u;return u*u*(3-2*u)};
function rg6art(){
  if(RG6.ok)return true;
  if(typeof ART==='undefined'||!ART||!ART.ok)return false;
  try{
    // new pictures, baked for this pack with tools/bake (art/weapons/rg6*-v3.webp; sources and licences in reports/rework/g6-notes.md)
    if(ART.register){
      ART.register('rg6branch',[194,210]);                // a bare forked branch, held like a weapon
      ART.register('rg6spike',[110,108,96,9.6,8]);        // a jagged rock with rubble round it
      ART.register('rg6boulder',[110,86,96,57.6,8]);      // a faceted boulder
      ART.register('rg6lantern',[110,76,96,9.6,8]);       // an iron lantern, carried by its ring
    }
    if(ART.HELD){ART.HELD.werewolf='knife';ART.HELD.troll='bat';ART.HELD.treant='rg6branch'}
    if(ART.use){
      ART.use('werewolf',['knife','horn']);ART.use('troll',['bat']);ART.use('treant',['rg6branch','tail']);
      ART.use('centaur',['bow','arrow']);ART.use('golem',['rg6spike','rg6boulder']);ART.use('spirit',['rg6lantern']);
    }
  }catch(err){}
  RG6.ok=1;return true;
}
if(typeof document!=='undefined'&&document&&typeof document.addEventListener==='function')document.addEventListener('DOMContentLoaded',rg6art);
// a picture placed anywhere (see ART.drawAt): false while it has not arrived, or where there are no pictures
function rg6pic(name,x,y,an,len,o){
  if(!rg6art())return false;
  const T=typeof name==='string'?ART.strip(name):name;if(!T)return false;
  const a=g.globalAlpha;ART.drawAt(g,T,x,y,an,len,a,o);
  if(typeof resetInk==='function')resetInk(a);
  return true;
}
// a plain ball of the fighters' own stone (key = whose emblem it wears; a key with no emblem gives bare stone)
function rg6ball(key,col,x,y,r,hit,floor){
  if(!rg6art()||typeof PX!=='number')return false;
  try{
    const pic=ART.ball(key,col,ART.size(r*2*PX));if(!pic)return false;
    const a=g.globalAlpha;ART.drawBall(g,pic,x,y,r,a,!!hit,floor!==false);
    if(typeof resetInk==='function')resetInk(a);
    return true;
  }catch(err){return false}
}
// what the drawing remembers about a fighter from one frame to the next (never anything a fight depends on)
function rg6mem(f){
  if(!RG6.MEM)return {};
  let q=RG6.MEM.get(f);if(!q){q={};RG6.MEM.set(f,q)}
  return q;
}
// a number that follows `want` smoothly (rate = how fast, per second), kept for fighter f under a name
function rg6ease(f,tag,want,rate){
  const M=rg6mem(f),t=rg6now(),q=M[tag];
  if(!q||!(t-q.t>=0)||t-q.t>.3){M[tag]={v:want,t};return want}
  q.v+=(want-q.v)*Math.min(1,(t-q.t)*rate);q.t=t;
  return q.v;
}
// a direction that follows `want` the short way round, no faster than `rate` radians a second
function rg6swing(f,tag,want,rate){
  const M=rg6mem(f),t=rg6now(),q=M[tag];
  if(!q||!(t-q.t>=0)||t-q.t>.25){M[tag]={a:want,t};return want}
  let d=(want-q.a)%RG6.TAU;if(d>Math.PI)d-=RG6.TAU;else if(d<-Math.PI)d+=RG6.TAU;
  const mx=rate*(t-q.t);
  q.a+=d>mx?mx:d<-mx?-mx:d;q.t=t;
  return q.a;
}
const rg6heading=f=>rg6swing(f,'head',Math.atan2(f.vy,f.vx),13);
// Real fire: one flame of the film brawl-fx.js makes, `vis` across its half at any stage of burning (the film's frames
// grow as they burn; this keeps the size asked for). long: drawn out that many times along the direction dir, so it is
// a tongue of flame streaming that way, not a ball. tint: a colour for fire that is not fire-coloured.
const rg6fire=()=>typeof FX!=='undefined'&&!!FX.flame&&FX.flame(g,-9999,-9999,1,.5);
function rg6flame(x,y,vis,ph,seed,dir,long,tint){
  ph=ph<0?0:ph>.95?.95:ph;
  if(!(vis>.2))return;
  const R0=.26+.74*(1-Math.pow(1-ph,2.4)),r=vis/(R0*.86);
  if(long&&long!==1){g.save();g.translate(x,y);g.rotate(dir);g.scale(long,1);FX.flame(g,0,0,r,ph,seed,tint);g.restore()}
  else FX.flame(g,x,y,r,ph,seed,tint);
}
// a small hard shadow on the floor under something that hangs or flies `h` above it
function rg6shadow(x,y,rx,ry,h,k){
  const a=g.globalAlpha;
  g.globalAlpha=a*(k===undefined?.3:k);g.fillStyle='#000';g.beginPath();g.ellipse(x+h*.64,y+h*.77,rx,ry,0,0,RG6.TAU);g.fill();
  g.globalAlpha=a;
}

// ----- the Spirit -----
// A will-o'-wisp: a small cold flame hanging in the air (its shadow lies on the floor under it), pale blue with a white
// heart. size = how far across its half; k = how much of it is there (it kindles, and gutters).
// Cold fire: the game's own film of fire (FX.flame), frame for frame, with its colours changed from red, orange and
// yellow to deep blue, pale blue and white, so that a wisp burns exactly as real fire does but cold, and has no dark
// edge to look like smoke. Made once.
const RG6_FN=18,RG6_FS=72;
function rg6coldFilm(){
  if(RG6.COLD)return RG6.COLD;
  if(RG6.COLD===null||!rg6fire())return null;
  try{
    const cv=document.createElement('canvas');cv.width=RG6_FN*RG6_FS;cv.height=RG6_FS;
    const c=cv.getContext('2d',{willReadFrequently:true});
    for(let i=0;i<RG6_FN;i++)FX.flame(c,i*RG6_FS+RG6_FS/2,RG6_FS/2,RG6_FS/2,(i+.5)/RG6_FN);
    const im=c.getImageData(0,0,cv.width,cv.height),d=im.data,RAMP=[[0,34,92,204],[.3,58,150,244],[.58,120,214,255],[.8,200,244,255],[1,255,255,255]];
    for(let i=0;i<d.length;i+=4){
      if(d[i+3]<8)continue;
      const heat=Math.max(0,Math.min(1,(d[i+1]-18)/228));
      let k=0;while(k<RAMP.length-2&&heat>RAMP[k+1][0])k++;
      const A=RAMP[k],B=RAMP[k+1],q=Math.max(0,Math.min(1,(heat-A[0])/(B[0]-A[0])));
      d[i]=A[1]+(B[1]-A[1])*q;d[i+1]=A[2]+(B[2]-A[2])*q;d[i+2]=A[3]+(B[3]-A[3])*q;
    }
    c.putImageData(im,0,0);RG6.COLD=cv;
  }catch(err){RG6.COLD=null}
  return RG6.COLD;
}
// one flame of the cold film, `vis` across its half at stage ph of burning (0 just lit, 1 burnt out), turned by rot
function rg6cold(x,y,vis,ph,rot,dir,long){
  const F=rg6coldFilm();if(!F||!(vis>.2))return;
  ph=ph<0?0:ph>.95?.95:ph;
  const R0=.26+.74*(1-Math.pow(1-ph,2.4)),r=vis/(R0*.86),fi=Math.max(0,Math.min(RG6_FN-1,Math.floor(ph*RG6_FN)));
  g.save();g.translate(x,y);
  if(long&&long!==1){g.rotate(dir);g.scale(long,1);g.rotate(-dir)}
  if(rot)g.rotate(rot);
  g.drawImage(F,fi*RG6_FS,0,RG6_FS,RG6_FS,-r,-r,r*2,r*2);g.restore();
}
function rg6wisp(x,y,size,seed,k){
  if(!(k>.02)||!rg6coldFilm())return;
  const t=rg6now(),s=size*(.35+.65*k),bob=rg6S(t*2.6+seed*1.9)*1.1,a0=g.globalAlpha;
  rg6shadow(x,y+2,s*.8,s*.5,8,.3*k);
  for(let j=0;j<3;j++){                                   // tongues licking up, one after another
    const v=t*1.6+j/3+seed*.37,w=v-Math.floor(v),hw=s*(.95-.45*w);
    g.globalAlpha=a0*Math.min(1,(1-w)*3.5);
    rg6cold(x+rg6S(t*4+j*2.1+seed)*.7,y+bob-s*(.2+1.3*w),hw,.22+.42*w,seed*3.1+j*2+Math.floor(v)*1.9,-1.5708,1.3);
  }
  g.globalAlpha=a0;
  rg6cold(x,y+bob,s,.2+.03*rg6S(t*19+seed),seed*5.3+Math.floor(t*8)*1.7);
  rg6cold(x,y+bob+s*.08,s*.6,.03,seed*7.7+Math.floor(t*10)*2.3);
}
// where its lantern is: carried behind it by the ring, swinging round as the Spirit turns. [angle, x and y of its flame]
function rg6lamp(f){
  const h=rg6swing(f,'lamp',Math.atan2(-f.vy,-f.vx),11),d=f.r+RG6_LAMP;
  return [h,f.x+rg6C(h)*d,f.y+rg6S(h)*d];
}
LOOKS.spirit={
  back(f){                                                 // the lantern
    if(!f.s.w)return;
    const P=rg6lamp(f),c=rg6C(P[0]),s=rg6S(P[0]);
    rg6pic('rg6lantern',f.x+c*(f.r-1.5),f.y+s*(f.r-1.5),P[0],25,{lift:4,ball:f});
  },
  top(f){
    const S=f.s;
    if(!S.w||f.hp<=0)return;
    rg6art();
    const P=rg6lamp(f);
    for(const q of S.w){
      const k=Math.min(1,.45+.55*q.t/S.hang)*Math.min(1,(S.life-q.t)/.5),u=f.gone?1:rg6ss(q.t/.3);      // it leaves the lantern smoothly
      rg6wisp(P[1]+(q.x-P[1])*u,P[2]+(q.y-P[2])*u-3*u,7.6,q.n+1,k);
    }
    if(!f.gone){                                           // the lantern's own flame, and the next wisp kindling on it
      const k=S.w.length<S.cap&&S.t<.5?rg6ss(1-S.t/.5):0;
      rg6wisp(P[1],P[2],7.6,S.n+1,.12+.33*k);
    }
    for(const q of S.fx){
      if(q.k===0){                                         // it bursts: a ball of the same cold fire, gone in two fifths of a second
        const u=Math.min(1,q.t/.4);
        rg6cold(q.x,q.y-3,9+10*rg6ss(u*1.8),.06+.9*u,q.x*.37+q.y);
        if(u<.45)rg6cold(q.x,q.y-3,6+5*u,.02+.3*u,q.y*.21);
      }else{                                               // put out, or burnt down: it shrinks to nothing
        const u=Math.min(1,q.t/(q.k===1?.18:.4));
        rg6cold(q.x,q.y-3,6.5*(1-u),.5+.45*u,q.x*.29);
      }
    }
  },
  // standing down: the wisps gutter out one after another
  rest(f,m,won,t,first){
    const S=f.s,W=S.w;
    if(!W)return;
    for(let i=S.fx.length-1;i>=0;i--){S.fx[i].t+=DT;if(S.fx[i].t>.6)S.fx.splice(i,1)}
    S.t=9;
    for(let i=W.length-1;i>=0;i--){
      const q=W[i];
      if(first)q.t=Math.max(q.t,S.life-.5-.12*i);
      q.t+=DT;q.vx*=.9;q.vy*=.9;q.x+=q.vx*DT;q.y+=q.vy*DT;
      if(q.t>S.life)W.splice(i,1);
    }
  }};

// ----- the Dragon -----
// Nothing is worn. Its fire is all there is to draw: the breath kindling at its mouth, the fireball, the rival alight.
// The burst itself is the game's own explosion (the Sapper's), asked for by the rules as an effect.
LOOKS.dragon={
  top(f,m){
    const S=f.s;
    if(!S.balls||f.hp<=0||!rg6fire())return;
    const t=rg6now(),e=m&&m.f?m.f[1-f.i]:null;
    if(e&&e.hp>0&&!e.gone&&S.lit>0){                       // its rival, alight for a moment
      const k=Math.min(1,S.lit/.4);
      for(let j=0;j<6;j++){
        const a=j*1.047+rg6h(j,e.i+2)*.8,d=e.r*(.3+.55*rg6h(j,7)),v=t*1.9+j*.37,w=v-Math.floor(v),hw=(2.2+2.8*rg6h(j,3))*k*(1-.3*w);
        rg6flame(e.x+rg6C(a)*d,e.y+rg6S(a)*d-hw*(1+1.6*w),hw,.2+.5*w,j*2.3+Math.floor(v)*1.3,-1.5708+rg6S(t*3+j)*.25,2);
      }
    }
    for(const q of S.balls){                               // the fireball: a ball of fire with its own flames streaming off the back of it
      const an=Math.atan2(q.vy,q.vx),c=rg6C(an),s=rg6S(an),R=q.r*1.2;
      rg6shadow(q.x,q.y,R*.9,R*.7,9,.3);
      for(let j=3;j>=1;j--){
        const v=t*5+j*.31+q.t,w=v-Math.floor(v),d=R*(.5+.75*j+.5*w),hw=R*(1-.2*j)*(1-.25*w);
        rg6flame(q.x-c*d+s*rg6S(t*17+j*2)*1.2,q.y-s*d-c*rg6S(t*17+j*2)*1.2,hw,.3+.14*j+.2*w,j*3.1+Math.floor(v)*1.7,an,1.7);
      }
      rg6flame(q.x,q.y,R*1.12,.2+.04*rg6S(t*31),Math.floor(t*12)*2.1,an,1.15);
      rg6flame(q.x+c*R*.15,q.y+s*R*.15,R*.62,.05+.03*rg6S(t*27),Math.floor(t*14)*1.3,an,1);
    }
    if(S.in>0&&!f.gone){                                   // drawing breath: fire kindles at its mouth and swells
      const k=rg6ss(1-S.in/S.br),h=S.head,c=rg6C(h),s=rg6S(h),R=(2.5+S.r0*1.2*k),mx=f.x+c*(f.r+R*.55),my=f.y+s*(f.r+R*.55);
      for(let j=2;j>=0;j--){
        const v=t*3.3+j/3,w=v-Math.floor(v),hw=R*(1.05-.22*j)*(1-.2*w);
        rg6flame(mx-c*hw*.2*j+c*w*2,my-s*hw*.2*j+s*w*2,hw,.12+.14*j+.12*w+.04*rg6S(t*29+j*1.7),j*2.1+Math.floor(v)*1.7,h,1.25);
      }
      rg6flame(mx,my,R*.5,.05,Math.floor(t*15)*1.9,h,1);
    }
  },
  amb(f,e,m,dt){
    const S=f.s;
    if(m.over||f.gone||typeof FX==='undefined'||!S.balls)return;
    if(S.in>0&&FX.seek){                                   // the breath it draws: sparks pulled in to its mouth
      const h=S.head,c=rg6C(h),s=rg6S(h);
      for(let n=FX.due(f.i,'rg6in',50,dt);n>0;n--){
        const d=f.r+14+Math.random()*30,w=(Math.random()-.5)*d*.9;
        FX.seek(f.x+c*d-s*w,f.y+s*d+c*w,-2,1,Math.random()<.5?'#ffd27a':'#ff9a4a',f.x+c*(f.r+3),f.y+s*(f.r+3),{life:.4,size:1.3,jit:2});
      }
    }
    if(FX.embers)for(const q of S.balls)for(let n=FX.due(f.i,'rg6fb',26,dt);n>0;n--)FX.embers(q.x+(Math.random()-.5)*q.r,q.y+(Math.random()-.5)*q.r,1,Math.random()<.4?'#ffd27a':'#ff8a3a',{life:.4,lo:6,hi:30});
  },
  // standing down: a breath it was drawing is let out again, a fireball in the air flies on out of the arena
  rest(f,m,won){
    const S=f.s,B=S.balls;
    if(!B)return;
    S.lit=0;
    if(S.in>0)S.in=Math.min(S.br,S.in+DT*2.5);
    if(S.in>=S.br)S.in=0;
    S.k+=(1-S.k)*Math.min(1,DT*9);
    for(let i=B.length-1;i>=0;i--){const q=B[i];q.x+=q.vx*DT;q.y+=q.vy*DT;q.t+=DT;if(q.x<-30||q.x>AW+30||q.y<-30||q.y>AW+30)B.splice(i,1)}
  }};

// ----- the Centaur -----
// It wears its bow and nothing else (the owner rejected the tail and the hoof prints). The bow is carried across its
// front and swings to whatever it is about to shoot; an arrow lies on the string while it draws.
LOOKS.centaur={
  over(f,m){
    const S=f.s,e=m&&m.f?m.f[1-f.i]:null,h0=rg6heading(f),r=f.r;
    if(S.sh===undefined)return;
    let want=h0;
    if(e&&e.hp>0&&!e.gone){const to=Math.atan2(e.y-f.y,e.x-f.x);let d=(to-h0)%RG6.TAU;if(d>Math.PI)d-=RG6.TAU;else if(d<-Math.PI)d+=RG6.TAU;if(Math.abs(d)<2.1)want=to}
    const h=rg6swing(f,'bow',want,9),back=S.sh<.12?1.6*(1-S.sh/.12):0,c=rg6C(h),s=rg6S(h),bx=f.x+c*(r+3-back),by=f.y+s*(r+3-back);
    if(S.dr>0){                                            // the arrow on the string, drawn back
      const pull=3.5*rg6ss(1-S.dr/.2);
      rg6pic('arrow',bx-c*(15+pull),by-s*(15+pull),h,21.5,{lift:4,ball:f});
    }
    if(rg6pic('bow',bx,by,h+1.5708,46,{mid:true,ball:f,lift:4}))return;
    g.strokeStyle='#c98a4a';g.lineWidth=1.6;g.beginPath();g.arc(f.x,f.y,r+5,h-.7,h+.7);g.stroke();
  },
  top(f){                                                  // arrows in the air
    if(!f.s.arrows)return;
    for(const q of f.s.arrows){
      const an=Math.atan2(q.vy,q.vx),c=rg6C(an),s=rg6S(an),len=17;
      if(rg6pic('arrow',q.x-c*len,q.y-s*len,an,len+4.5,{lift:5}))continue;
      g.strokeStyle='#8a5a3c';g.lineWidth=1.2;g.beginPath();g.moveTo(q.x-c*len,q.y-s*len);g.lineTo(q.x,q.y);g.stroke();
    }
  },
  // standing down: arrows in the air fly on out of the arena, and it gallops on at its own pace
  rest(f,m,won){
    const S=f.s,Q=S.arrows;
    if(!Q)return;
    S.wind=0;S.dr=0;S.bolt=0;S.sh+=DT;S.kt+=DT;S.k+=(1-S.k)*Math.min(1,DT*7);
    for(let i=Q.length-1;i>=0;i--){const q=Q[i];q.x+=q.vx*DT;q.y+=q.vy*DT;if(q.x<-24||q.x>AW+24||q.y<-24||q.y>AW+24)Q.splice(i,1)}
  }};

// ----- the Golem -----
// Rock for its spikes: the picture of a cluster of blunt six-sided columns (art/weapons/crystal), with its colour taken
// out so that it is grey stone. Made once, the first time it is needed.
function rg6rock(){
  if(RG6.ROCK)return RG6.ROCK;
  if(!rg6art())return null;
  const T=ART.strip('crystal');if(!T||!T.img)return null;
  try{
    const cv=document.createElement('canvas');cv.width=T.img.width;cv.height=T.img.height;
    const c=cv.getContext('2d');c.drawImage(T.img,0,0);
    const im=c.getImageData(0,0,cv.width,cv.height),d=im.data;
    for(let i=0;i<d.length;i+=4){
      if(!d[i+3])continue;
      let v=(d[i]*.3+d[i+1]*.5+d[i+2]*.2)/255;v=Math.max(0,Math.min(1,(v-.2)*1.25));v=.16+.7*v;
      d[i]=Math.round(255*v*1.0);d[i+1]=Math.round(255*v*.98);d[i+2]=Math.round(255*v*.95);
    }
    c.putImageData(im,0,0);
    RG6.ROCK=Object.assign({},T,{img:cv,tints:null,ven:null});
  }catch(err){RG6.ROCK=null}
  return RG6.ROCK;
}
LOOKS.golem={
  under(f){                                                // the spikes: each bursts up out of the floor, stands, and sinks back as rubble
    const S=f.s,L=S.lines;
    if(!L)return;
    rg6art();
    const T=ART.strip&&ART.strip('rg6spike')||rg6rock(),real=T&&T!==RG6.ROCK,a0=g.globalAlpha;
    for(const q of L){
      const n=Math.min(q.n,Math.floor(q.t/RG6_RISE)+1),out=q.t>q.life?1-rg6ss((q.t-q.life)/.3):1;
      for(let k=0;k<n;k++){
        const age=q.t-k*RG6_RISE,u=Math.min(1,age/.1),pop=(u<1?u*(2.2-1.2*u):1)*out;      // it shoots up a little too far and settles
        if(!(pop>.03))continue;
        const x=q.x+q.c*RG6_STEP*k,y=q.y+q.s*RG6_STEP*k,h1=rg6h(k,q.sd),h2=rg6h(k+7,q.sd),side=k%2?1:-1;
        const an=Math.atan2(q.s,q.c)+side*(.5+.7*h1)+(real?h2*4:0),len=(real?21+9*h2:17+7*h2)*pop,c=rg6C(an),s=rg6S(an);
        if(T){rg6pic(T,x-c*len*(real?.55:.42),y-s*len*(real?.55:.42),an,len,{lift:2+3*pop,snap:true,flip:h1>.5});continue}
        g.fillStyle='#8d8f98';g.beginPath();g.moveTo(x+c*len*.6,y+s*len*.6);g.lineTo(x-s*4,y+c*4);g.lineTo(x+s*4,y-c*4);g.closePath();g.fill();
      }
    }
    g.globalAlpha=a0;
  },
  // heaving itself up it rises off the floor (drawn larger, as a thing coming towards the eye), and it drops in a twelfth of a second
  back(f){
    const S=f.s;
    if(S.rise===undefined)return;
    const k=S.up>0?rg6ss(1-S.up/S.rise):S.slam<.08?1-S.slam/.08:0;
    if(k>0){const sc=1+.16*k;g.translate(f.x-2.5*k,f.y-3*k);g.scale(sc,sc);g.translate(-f.x,-f.y)}
    // its body: boulders stacked under the head, a shoulder each side and one behind. They part as it lands.
    const h=rg6heading(f),r=f.r,jolt=S.slam<.3?rg6S(Math.min(1,S.slam/.3)*Math.PI):0;
    for(const B of [[3.1416,.72,1.05],[1.5708,.84,1.3],[-1.5708,.84,1.3]]){
      const a=h+B[0],d=r*B[1]+4*jolt;
      rg6pic('rg6boulder',f.x+rg6C(a)*d,f.y+rg6S(a)*d,a+1.1,r*B[2],{lift:3.5});
    }
  },
  // standing down: the rocks crumble, and a slam it was rising for is let go
  rest(f,m,won,t,first){
    const S=f.s,L=S.lines;
    if(!L)return;
    S.slam+=DT;
    if(S.up>0){S.up=Math.min(S.rise,S.up+DT*2);if(S.up>=S.rise)S.up=0}
    S.k+=(1-S.k)*Math.min(1,DT*5);
    for(let i=L.length-1;i>=0;i--){const q=L[i];if(first)q.t=Math.max(q.t,q.life-.15);q.t+=DT;if(q.t>q.life+.35)L.splice(i,1)}
  }};

// ----- the Werewolf -----
// The full moon: pale stone, made once. Grey seas, a few craters, lit from the top left like everything else here; a
// crisp edge and no glow.
function rg6moon(){
  if(RG6.MOON)return RG6.MOON;
  try{
    const Z=128,cv=document.createElement('canvas');cv.width=cv.height=Z;
    const c=cv.getContext('2d'),im=c.createImageData(Z,Z),d=im.data;
    const n2=(x,y,s)=>{const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),h=(a,b)=>rg6h(a+s*17.3,b-s*9.1);return (h(xi,yi)*(1-u)+h(xi+1,yi)*u)*(1-v)+(h(xi,yi+1)*(1-u)+h(xi+1,yi+1)*u)*v};
    const CR=[[-.35,-.3,.16],[.3,.25,.2],[.1,-.45,.1],[-.25,.4,.12],[.5,-.2,.09],[-.55,.05,.08],[.05,.05,.07]];
    for(let y=0;y<Z;y++)for(let x=0;x<Z;x++){
      const dx=(x+.5)/Z*2-1,dy=(y+.5)/Z*2-1,rho=Math.sqrt(dx*dx+dy*dy);
      if(rho>.985)continue;
      const nz=Math.sqrt(Math.max(0,1-rho*rho)),lit=Math.max(0,-.42*dx-.5*dy+.76*nz);
      let sea=n2(dx*2.1+3,dy*2.1+7,1)*.6+n2(dx*4.3+11,dy*4.3+2,2)*.3+n2(dx*9+5,dy*9+1,3)*.1;sea=sea>.5?Math.min(1,(sea-.5)*5):0;
      let v=(.5+.6*lit)*(1-.2*sea)+(n2(dx*20,dy*20,4)-.5)*.05;
      for(const C of CR){const q=Math.sqrt((dx-C[0])*(dx-C[0])+(dy-C[1])*(dy-C[1]))/C[2];if(q<1)v*=q>.78?1.07:.9+.05*q}
      v=Math.max(0,Math.min(1,v));
      const o=(y*Z+x)*4,edge=Math.min(1,(.985-rho)*Z*.5);
      d[o]=Math.round(244*v);d[o+1]=Math.round(240*v);d[o+2]=Math.round(222*v);d[o+3]=Math.round(255*edge);
    }
    c.putImageData(im,0,0);RG6.MOON=cv;
  }catch(err){RG6.MOON=null}
  return RG6.MOON;
}
// where the moon is: it comes up over the top wall at the left, crosses along it and goes down at the right
function rg6moonAt(p){return [26+(AW-52)*p,8-26*(1-rg6ss(p/.08))-26*(1-rg6ss((1-p)/.08))]}
LOOKS.werewolf={
  back(f){                                                 // the wolf's claws: three curved talons on each forepaw, at the front of the ball
    const S=f.s;
    if(S.ch===undefined||!(S.ch>.02))return;
    const out=rg6ss(S.ch),h=rg6heading(f),r=f.r,x=f.x,y=f.y;
    const ext=rg6ease(f,'claw',S.ch<1?1:S.ph===1?.5:S.ph===2?1.35:.9,S.ph===2?22:11),rake=S.hit<.2?rg6S(S.hit/.2*Math.PI):0;
    for(const s of [-1,1]){
      const pa=h+s*(.46-.1*(ext-1)-.18*rake);             // the two paws come together as it reaches, and rake inwards as they strike
      for(let j=-1;j<=1;j++){
        const a=pa+j*.17,b=r*.76,len=(8.5+(j===0?2.2:0))*ext*out+r*.3,an=h+s*(.16-.4*rake)+j*.09;
        if(rg6pic('horn',x+rg6C(a)*b,y+rg6S(a)*b,an,len,{tint:'#f4ecd8',wide:.85,flip:s>0,lift:2.5,snap:true}))continue;
        g.strokeStyle='#efe8d6';g.lineWidth=2;g.beginPath();g.moveTo(x+rg6C(a)*b,y+rg6S(a)*b);g.lineTo(x+rg6C(a)*b+rg6C(an)*len,y+rg6S(a)*b+rg6S(an)*len);g.stroke();
      }
    }
  },
  under(f){                                                // the moon, far off beyond the top wall: everything in the arena passes in front of it
    const S=f.s;
    rg6art();
    if(!(S.moon>0)||f.hp<=0)return;
    const M=rg6moon(),P=rg6moonAt(S.moon),R=13;
    if(M){g.imageSmoothingEnabled=true;g.drawImage(M,P[0]-R,P[1]-R,R*2,R*2);return}
    g.fillStyle='#ece8d6';g.beginPath();g.arc(P[0],P[1],R,0,RG6.TAU);g.fill();
  },
  // standing down: the moon goes down where it is, and he is a man again, knife in hand
  rest(f,m,won){
    const S=f.s;
    if(S.ch===undefined)return;
    S.hit+=DT;S.claw=0;S.ph=0;
    if(S.moon>0){if(S.moon<.92)S.moon=.92;S.moon+=DT/S.up;if(S.moon>=1)S.moon=0}
    S.wolf=0;S.ch=Math.max(0,S.ch-DT/.4);
    f.col=rg6tone(S.col,-.42*Math.round(S.ch*6)/6);
    const A=S.arm;
    if(A){const L=S.l0*(1-S.ch*2),at=f.arms.indexOf(A);if(L>1){A.l=L;if(at<0)f.arms.unshift(A)}else if(at>=0)f.arms.splice(at,1)}
    S.k+=(1-S.k)*Math.min(1,DT*6);
  }};

// ----- the Troll -----
// Its wounds: each a gash on the side the blow came from, as long as the blow was heavy. Open, it is dark red with a
// wet red middle; as it closes it narrows to a pale scar and is gone.
function rg6gash(f,w,open){
  const r=f.r,len=Math.min(r*1.25,r*(.42+3.1*Math.sqrt(Math.max(0,w.d))))*(.55+.45*open),wd=Math.max(.6,(1.6+len*.2)*open);
  const d=r*(.42+.12*rg6h(w.n,3)),x=f.x+rg6C(w.a)*d,y=f.y+rg6S(w.a)*d,tilt=w.a+1.5708+(rg6h(w.n,5)-.5)*1.3,a0=g.globalAlpha;
  g.save();g.translate(x,y);g.rotate(tilt);
  const lens=(L,W)=>{g.beginPath();g.moveTo(-L/2,0);g.quadraticCurveTo(-L*.1,-W*1.25,L/2,0);g.quadraticCurveTo(L*.1,W*.9,-L/2,0);g.closePath()};
  g.globalAlpha=a0*.5;g.fillStyle='#1c0606';lens(len+1.6,wd+1.1);g.fill();                // the torn edge
  g.globalAlpha=a0;g.fillStyle=open>.3?'#6e0f14':'#c9a79a';lens(len,wd);g.fill();
  if(open>.3){g.fillStyle='#d2342f';lens(len*.72,wd*.5);g.fill();
    g.globalAlpha=a0*.7;g.strokeStyle='#ff8a7a';g.lineWidth=.45;g.beginPath();g.moveTo(-len*.3,-wd*.2);g.quadraticCurveTo(0,-wd*.55,len*.26,-wd*.15);g.stroke()}
  g.restore();g.globalAlpha=a0;
}
LOOKS.troll={
  over(f){
    const S=f.s;
    if(!S.g||f.hp<=0)return;
    const M=rg6mem(f),t=rg6now();
    if(!M.w||!(t>=M.wt)||t-M.wt>.5)M.w={};
    const dt=Math.min(.05,Math.max(0,t-(M.wt||t)));M.wt=t;
    const seen={};
    for(const w of S.g){                                   // each wound eases to the size it has now (so it is seen to draw shut)
      const q=M.w[w.n]||(M.w[w.n]={d:w.d,o:0});seen[w.n]=1;
      q.d+=(w.d-q.d)*Math.min(1,dt*5);q.o=Math.min(1,q.o+dt*9);q.a=w.a;q.n=w.n;
      rg6gash(f,{a:w.a,d:q.d,n:w.n},q.o);
    }
    for(const n in M.w)if(!seen[n]){                       // one that has healed: it closes to a scar and goes
      const q=M.w[n];q.o-=dt*2.2;
      if(q.o<=0){delete M.w[n];continue}
      rg6gash(f,{a:q.a,d:q.d,n:q.n},q.o);
    }
  }};

// ----- the Treant -----
// Walking: two short branches. Rooted: roots spread over the floor from under it, and the branches reach out long.
LOOKS.treant={
  under(f){                                                // roots spreading over the floor from under it
    const S=f.s,k=S.grow;
    rg6art();
    if(!(k>.02))return;
    const r=f.r,bark='#96603f',x=f.x,y=f.y;
    for(let j=0;j<7;j++){
      const a=j/7*RG6.TAU+.3+(rg6h(j,3)-.5)*.5,b=r*.45,tip=b+(r*.55+17+10*rg6h(j,5))*rg6ss(k);
      if(rg6pic('tail',x+rg6C(a)*b,y+rg6S(a)*b,a,(tip-b)/1.1,{tint:bark,lift:1.2,flip:j%2===1,wide:2.2,snap:true}))continue;
      g.lineCap='round';g.strokeStyle=bark;g.lineWidth=2.4;g.beginPath();g.moveTo(x+rg6C(a)*b,y+rg6S(a)*b);g.lineTo(x+rg6C(a)*tip,y+rg6S(a)*tip);g.stroke();
    }
  },
  arm(f,A,x1,y1,x2,y2,an){                                // a branch: a thick brown limb going green at its end, with two boughs off it
    const r=f.r,b=r*.8,L=r+A.l-b,c=rg6C(an),s=rg6S(an),side=f.arms.indexOf(A)%2?-1:1,x=f.x+c*b,y=f.y+s*b,k=f.s.grow||0;
    if(k>.05){
      rg6pic('bramble',x+c*L*.34,y+s*L*.34,an+side*.6,L*.5*k/1.04,{wide:.6,lift:3,snap:true,flip:side>0});
      rg6pic('bramble',x+c*L*.56,y+s*L*.56,an-side*.52,L*.36*k/1.04,{wide:.65,lift:3,snap:true,flip:side<0});
    }
    if(rg6pic('bramble',x,y,an,L/1.04,{wide:.62,lift:3,flip:side<0,cut:f}))return;
    g.lineCap='round';g.strokeStyle='#6f4d30';g.lineWidth=3;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();
  },
  // standing down: its roots come up and its branches draw in, and it walks on
  rest(f,m,won){
    const S=f.s;
    if(S.grow===undefined)return;
    S.mode=0;S.t=3.2;
    S.grow=Math.max(0,S.grow-DT/.3);
    for(let i=0;i<S.arms.length;i++){S.arms[i].l=S.l0[i]*(.72+.5*S.grow);S.arms[i].head=S.h0[i]*(.72+.5*S.grow)}
    f.spin=S.sp0*(1+(S.k-1)*S.grow);
    S.kk+=(1-S.kk)*Math.min(1,DT*5);
  }};
