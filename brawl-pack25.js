// Rework pack 25 for Duel King (builder g5): the eight fighters of brawl-pack9.js that the owner's marks send back.
// Loaded only by rework.html, after the game's own files. It changes nothing in the game: each fighter here REPLACES the
// game's row, behaviour and drawing under the same key with new objects, on the review page only.
// Marks are the owner's, idea / look / sound / mechanics, and what this pack did about them:
//   Demon      9/5/2/1  no bleeding, no one-time trade. He hurls his trident; it stands burning in the floor where it
//                       lands and burns a rival that comes near, until he rolls over it and pulls it out; without it
//                       he claws.
//   Reaper     8/4/4/1  no clock. One huge scythe: drawn back slowly, held, then reaped in a great arc. A rival cut by
//                       the reap leaves a soul that floats to the Reaper and mends him, unless the rival touches it first.
//   Angel      9/3/3/2  she never leaves the floor. A sword, and wings that are weapons: they open only to beat, and
//                       each beat looses a fan of feather darts at the rival.
//   Phoenix    7/2/2/2  the rebirth is the centre. Beaten, it is an egg in a nest of embers: three knocks break it (the
//                       cracks show); if it is not broken in time it hatches with part of its health, less each time.
//   Paladin    8/3/3/3  each blow lights one of three lights on his warhammer; the blow after the third is a smite, a
//                       pillar of light on the rival, which also mends him. The once-only healing is gone.
//   Prometheus 8/4/4/3  no splitting fireballs. A torch, and braziers (three at most) that burn where he sets them and
//                       throw a gout of flame at a rival that comes near; one blow kicks a brazier over.
//   Lich       8/4/1/6  mechanics as they were (the same rules, copied here so its sounds could be named anew); the three
//                       kinds of dead told apart; a staff.
//   Priest     8/6/5/5  polish: the staff no longer heals. A ray is gold while it burns and green once it has burned the
//                       rival: a green ray mends the Priest when it reaches him, and it shows on him.
// Every top-level name here starts with rg5 / RG5.
if(typeof REWORK==='undefined')var REWORK={};
// ---------- simulation ----------
const rg5clamp=(v,lo,hi)=>v<lo?lo:v>hi?hi:v;
// a sound moment of f's mechanic: v is its loudness (0 to 1.5), r its pitch, (x,y) where it happens (f's own place if not given)
function rg5snd(m,f,n,v,r,x,y){const e={k:'snd',n,x:x===undefined?f.x:x,y:y===undefined?f.y:y,i:f.i};if(v!==undefined)e.v=v;if(r!==undefined)e.r=r;m.events.push(e)}
function rg5wrap(d){while(d>D_PI)d-=2*D_PI;while(d<-D_PI)d+=2*D_PI;return d}
function rg5turn(a,to,max){return a+rg5clamp(rg5wrap(to-a),-max,max)}
// does one of these weapons (the engine's segs of a fighter) reach a round thing r wide at (x,y)?
function rg5cut(W,x,y,r){if(W)for(const a of W)if(distPS(x,y,a[0],a[1],a[2],a[3])<r+WEAPON_HALF||(a[4]&&distPS(x,y,a[7],a[8],a[9],a[10])<r+a[4]))return true;return false}
// the first of f's arms that is its own weapon (not an upgrade's extra blade)
function rg5arm(f){for(const a of f.arms)if(!a.extra)return a;return null}

// ===== Demon =====
// A trident, thrown. While he holds it, it spins and stabs as any weapon does. Every few seconds its tines catch fire
// and it stops whirling and is levelled at where the rival is going (the wind-up, about half a second), and he lets it
// go: it flies straight on the way it points. It strikes a rival in its path (a heavy blow) and comes down there, or flies to
// where the rival was heading and comes down there, point first in the floor, burning. A rival that comes within the
// fire is burnt, twice a second while it stays. The trident stands there until the Demon's own body comes by it: he
// pulls it out and has it again (nothing steers him to it). Without it he has no weapon and claws: his body hurts to
// touch. If he has not fetched it in RG5_DM_STAND seconds its fire burns down, it tears itself out of the floor and
// flies back to his hand (striking a rival in its way): counted over 216 fights, one stand in ten otherwise lasted
// more than 8 seconds and the longest 21, with him clawing all the while.
const RG5_DM_V=440,RG5_DM_BURN=15,RG5_DM_THROW=1.7,RG5_DM_FIRE=.5,RG5_DM_CLAW=.8,RG5_DM_EVERY=3.2,RG5_DM_REACH=14,RG5_DM_RUN=1.2,RG5_DM_AIM=7,RG5_DM_STAND=6,RG5_DM_BACK=400;
FIGHTERS.demon={...FIGHTERS.demon,hp:90,dmg:11.8,long:0.035,long3:0.053,cd:.45,
  desc:'Hurls his trident. It stands burning in the floor and burns a rival that comes near, until he fetches it. Without it he claws.',
  sig:['Hellfire','His trident hits harder, and its fire burns wider and hotter'],sfx:{hit:''}};
BEHAVE.demon={
  init(f){const S=f.s;S.has=1;S.arm=null;S.t=1.6;S.lit=0;S.aa=0;S.fly=null;S.st=null;S.back=null;S.by=0;S.claw=-9;S.ca=0;S.land=-9;S.pull=-9;S.n=0;for(const a of f.arms)if(!a.extra)a.dmg*=1+.12*f.sig},
  tick(f,e,m,rage){
    const D=FIGHTERS.demon,S=f.s;
    const q=S.fly;
    if(q){                                                // the trident in the air: (x,y) is its point
      const st=RG5_DM_V*DT;q.x+=q.c*st;q.y+=q.s*st;q.left-=st;
      let end=0;
      if(!e.gone&&e.hp>0&&dhyp(q.x-e.x,q.y-e.y)<e.r+3)end=2;
      else if(q.left<=0||q.x<9||q.x>AW-9||q.y<9||q.y>AW-9)end=1;
      if(end){
        const x=rg5clamp(q.x,9,AW-9),y=rg5clamp(q.y,9,AW-9);
        S.fly=null;S.st={x,y,an:q.an,t:m.t,bt:end===2?.55:.25,L:q.L,id:S.n};S.land=m.t;
        m.events.push({k:'fx',n:'embers',x,y,num:9,col:'#ff8a3a',jit:6,i:f.i});
        m.events.push({k:'fx',n:'shards',x,y,num:5,col:['#33373c','#4c5055','#6a665e'],dir:-1.5708,spread:2.6,lo:30,hi:120,size:1.8,life:.45,grav:260,i:f.i});
        if(end===2){
          S.by=1;m.hurt(e,D.dmg*RG5_DM_THROW*(1+.12*f.sig)*f.dmgMul*rage,f);S.by=0;
          m.shove(e,q.c,q.s,KICK*1.1);m.events.push({k:'fx',n:'shake',r:3});
        }else rg5snd(m,f,'rw_dm_stick',.85,1,x,y);
      }
    }
    const T=S.st;
    if(T){                                                // the trident standing in the floor, burning
      T.bt-=DT;
      if(T.bt<=0&&!e.gone&&e.hp>0&&dhyp(e.x-T.x,e.y-T.y)<e.r+RG5_DM_BURN+3*f.sig){
        T.bt=.5;
        m.events.push({k:'fx',n:'embers',x:e.x,y:e.y,num:5,col:'#ff8a3a',jit:e.r*.7,i:f.i});
        S.by=2;m.hurt(e,D.dmg*RG5_DM_FIRE*(1+.2*f.sig)*f.dmgMul*rage,f);S.by=0;
      }
      if(m.t-T.t>.5&&f.hp>0&&dhyp(f.x-T.x,f.y-T.y)<f.r+RG5_DM_REACH){   // he has come by it: out it comes, into his grip where it stood
        const A=S.arm;
        if(A){A.a=datan2(T.y-f.y,T.x-f.x)-f.ang*A.rate;f.arms.unshift(A)}
        S.arm=null;S.has=1;S.st=null;S.pull=m.t;S.lit=0;S.t=RG5_DM_EVERY/f.spdMul;
        m.events.push({k:'fx',n:'sparks',x:T.x,y:T.y,num:7,col:'#ffd27a',dir:-1.5708,spread:2.6,lo:50,hi:160,i:f.i});
        rg5snd(m,f,'rw_dm_pull',.8,1,T.x,T.y);
      }else if(m.t-T.t>RG5_DM_STAND){                        // its fire has burnt down: it tears free and comes back by itself
        S.st=null;S.back={x:T.x,y:T.y,an:T.an+D_PI,L:T.L,hit:0};
        m.events.push({k:'fx',n:'shards',x:T.x,y:T.y,num:5,col:['#33373c','#4c5055','#6a665e'],dir:-1.5708,spread:2.6,lo:30,hi:120,size:1.8,life:.45,grav:260,i:f.i});
        rg5snd(m,f,'rw_dm_pull',.8,1,T.x,T.y);
      }
    }
    const B=S.back;
    if(B){                                                // not fetched in time: it has torn itself out of the floor and flies back to his hand, shaft first
      let dx=f.x-B.x,dy=f.y-B.y;const d=dhyp(dx,dy)||1,st=RG5_DM_BACK*DT;
      if(d<=f.r+st){
        const A=S.arm;
        if(A){A.a=datan2(-dy,-dx)-f.ang*A.rate;f.arms.unshift(A)}
        S.arm=null;S.has=1;S.back=null;S.pull=m.t;S.lit=0;S.t=RG5_DM_EVERY/f.spdMul;
        rg5snd(m,f,'rw_dm_catch',.7);
      }else{
        B.x+=dx/d*st;B.y+=dy/d*st;B.an=datan2(-dy,-dx);
        if(!B.hit&&!e.gone&&e.hp>0&&dhyp(e.x-B.x,e.y-B.y)<e.r+3){     // a rival in its way is struck as it passes
          B.hit=1;S.by=3;m.hurt(e,D.dmg*(1+.12*f.sig)*f.dmgMul*rage,f);S.by=0;m.shove(e,dx/d,dy/d,KICK*.6);
        }
      }
    }
    if(!S.has)return;
    const A=rg5arm(f);if(!A)return;
    S.t-=DT;
    if(S.t>0||e.gone||!(e.hp>0)){if(S.lit>0)S.lit=Math.max(0,S.lit-DT*2);return}
    // The wind-up: the tines catch fire and the trident stops whirling. It is levelled at where the rival is going,
    // swinging round to it at RG5_DM_AIM (S.aa is the way it points; the other blades an upgrade gave him whirl on).
    if(S.lit<=0){S.aa=f.ang*A.rate+A.a;rg5snd(m,f,'rw_dm_light',.55)}
    S.lit+=DT;
    const d=gap(e,f),lead=d/RG5_DM_V*.8;
    const tx=rg5clamp(e.x+(e.vx+e.kx)*lead,e.r,AW-e.r),ty=rg5clamp(e.y+(e.vy+e.ky)*lead,e.r,AW-e.r);
    S.aa=rg5turn(S.aa,datan2(ty-f.y,tx-f.x),RG5_DM_AIM*DT);
    A.a=S.aa-f.ang*A.rate;
    const off=rg5wrap(datan2(ty-f.y,tx-f.x)-S.aa);
    if(S.lit<.45||d<f.r+A.l*.9||Math.abs(off)>.05)return;
    // he lets go: it flies on the way it points
    const ta=S.aa,c=dcos(ta),s=dsin(ta);
    f.arms.splice(f.arms.indexOf(A),1);S.arm=A;S.has=0;S.lit=0;S.n++;
    S.fly={x:f.x+c*(f.r+A.l),y:f.y+s*(f.r+A.l),c,s,an:ta,L:A.l+f.r*.1,left:rg5clamp(dhyp(tx-f.x,ty-f.y)-f.r-A.l+8,30,360)};
    rg5snd(m,f,'rw_dm_throw',.9);
  },
  dealt(f,v,dmg,m){
    const S=f.s;
    if(S.by===1)rg5snd(m,f,'rw_dm_impale',1.1,1,v.x,v.y);
    else if(S.by===2)rg5snd(m,f,'rw_dm_burn',.6,1,v.x,v.y);
    else if(S.has||S.by===3)rg5snd(m,f,'rw_dm_stab',.5+Math.min(.5,dmg/45),1,v.x,v.y);
    else{S.claw=m.t;S.ca=datan2(f.y-v.y,f.x-v.x);rg5snd(m,f,'rw_dm_claw',.8,1,v.x,v.y)}
  },
  fast:f=>f.s.has||f.s.fly||f.s.back?1:RG5_DM_RUN,                 // without it he is lighter on his feet
  touch:f=>f.s.has?0:FIGHTERS.demon.dmg*RG5_DM_CLAW};
REWORK.demon={
  idea:'',
  mech:'The bleeding wounds and the one-time trade of health are gone. Now: every couple of seconds the tines of his trident catch fire and he hurls it at the rival. It hits hard if it strikes, and wherever it comes down it stands in the floor, burning, and burns a rival that comes near it. He has no weapon until he comes by it and pulls it out; until then he claws (his body hurts to touch). If he has not fetched it in six seconds, it tears free and flies back to his hand.',
  look:'The trident stands in the floor in a real fire where it lands; the fire catches on its tines before a throw; claw marks show on the rival when he claws. The blood, the dark screen and the eyes are gone.',
  sound:'All new: nine moments, each to be chosen (the old trident clank and the dark rumble of the trade are not used).',
  sounds:[
    {name:'rw_dm_stab',when:'His trident stabs the rival (in his grip)',want:'a three-pronged iron fork driven into armour and flesh: a short, hard metal stab'},
    {name:'rw_dm_light',when:'The tines catch fire: he is about to throw',want:'a small fire catching with a soft whoomph, half a second'},
    {name:'rw_dm_throw',when:'He hurls the trident',want:'a heavy spear thrown hard: a grunt of effort and a deep whoosh through the air'},
    {name:'rw_dm_impale',when:'The thrown trident strikes the rival',want:'a heavy spear hitting a body: a deep thud with a ring of iron'},
    {name:'rw_dm_stick',when:'The trident comes down in the floor and stands there burning',want:'iron driven into stone, a crack and a ring, with a burst of flame catching'},
    {name:'rw_dm_burn',when:'The fire round the standing trident burns the rival',want:'a short fierce lick of flame, a sizzle'},
    {name:'rw_dm_claw',when:'Without his trident, he claws the rival',want:'claws raking across armour and hide: three quick tearing scratches, animal, no voice'},
    {name:'rw_dm_pull',when:'The trident comes out of the floor (he pulls it out, or it tears itself free)',want:'iron wrenched out of stone: a scrape and a ring'},
    {name:'rw_dm_catch',when:'The trident flies back and he catches it',want:'a heavy iron shaft caught in a hand: one firm slap with a short ring'}],
  needs:[],
  weak:'The throw almost never misses (95 in 100 strike), so the trident nearly always comes down where the rival was struck, not somewhere new. He is without it for nearly half of a fight. One time in five he does not come by it within six seconds and it flies back by itself. If he is frozen while it is in the air, it hangs there until he thaws.'};

// ===== Reaper =====
// One huge scythe that does not spin: it is drawn back slowly, held, and then reaped in a great arc, over and over. The
// reap is let go the moment the rival is inside the arc it is about to sweep (or after a short wait, so it never stands
// poised for long). A cut by the reap is the heavy one, and it knocks a soul out of the rival: a pale wisp that hangs
// where the rival stood and then floats to the Reaper, faster and faster, and mends him when it arrives. If the rival's
// body touches the wisp first, it is gone. The blade is still a blade when it is not reaping: a touch then is a nick.
// How it is done: the engine turns every weapon by f.spin * f.dir each step, and turns f.dir over when a weapon strikes
// or is parried. Here f.dir is kept at 1 and f.spin is set each step for the part of the swing it is in; a turned-over
// f.dir during a reap means the blade has met something, and the swing starts again from the draw.
const RG5_RP_BACK=.8,RG5_RP_HOLD=.75,RG5_RP_REAP=.33,RG5_RP_FOLLOW=.26,RG5_RP_FAST=13.5,RG5_RP_NICK=.25,RG5_RP_SOUL=.3;
FIGHTERS.reaper={...FIGHTERS.reaper,hp:90,speed:160,spin:1,dmg:19.6,long:0,long3:0.032,cd:.5,arms:[{a:0,l:42,head:3.6,hs:[.96,-.47,.96,.61]}],
  desc:'Draws back a huge scythe and reaps in a great arc. Each cut frees a soul that floats to the Reaper and mends him, unless the rival touches it first.',
  sig:['Harvest','Reaps sooner, and every soul mends more'],sfx:{hit:''}};
BEHAVE.reaper={
  init(f){const S=f.s,A=rg5arm(f);S.ph=0;S.pt=RG5_RP_BACK*.6;S.w=f.dir<0?-1:1;f.dir=1;f.spin=0;S.so=[];S.cut=-9;S.sw=-9;S.took=-9;S.full=A?A.dmg:0;S.ids=0;S.lost=[]},
  tick(f,e,m,rage){
    const S=f.s,W=S.so,A=rg5arm(f),G=S.lost;
    while(G.length&&m.t-G[0].t>.6)G.shift();
    if(f.dir!==1){f.dir=1;if(S.ph>=2){S.ph=0;S.pt=RG5_RP_BACK}}      // the blade met something: back it comes
    S.pt-=DT*f.spdMul*(S.ph<2?1+.18*f.sig:1);
    if(S.ph===0){f.spin=-2*S.w;if(S.pt<=0){S.ph=1;S.pt=RG5_RP_HOLD}}
    else if(S.ph===1){
      f.spin=0;
      let go=S.pt<=0;
      if(!go&&A&&S.pt<RG5_RP_HOLD-.12&&!e.gone&&e.hp>0&&gap(e,f)<f.r+A.l+e.r+14){
        let del=rg5wrap(datan2(e.y-f.y,e.x-f.x)-(f.ang*A.rate+A.a))*S.w;if(del<0)del+=2*D_PI;
        if(del>.3&&del<3.3)go=true;                       // the rival is inside the arc the blade is about to sweep
      }
      if(go){S.ph=2;S.pt=RG5_RP_REAP;S.sw=m.t;rg5snd(m,f,'rw_rp_swing',.85)}
    }
    else if(S.ph===2){f.spin=RG5_RP_FAST*S.w;if(S.pt<=0){S.ph=3;S.pt=RG5_RP_FOLLOW}}
    else{f.spin=RG5_RP_FAST*S.w*Math.max(0,S.pt/RG5_RP_FOLLOW);if(S.pt<=0){S.ph=0;S.pt=RG5_RP_BACK}}
    if(A)A.dmg=S.full*(S.ph===2?1:RG5_RP_NICK);
    for(let i=W.length-1;i>=0;i--){                       // the souls
      const q=W[i];q.t+=DT;
      const dx=f.x-q.x,dy=f.y-q.y,d=dhyp(dx,dy)||1,v=q.t<.5?14:Math.min(210,30+(q.t-.5)*230);
      q.vx+=(dx/d*v-q.vx)*.1;q.vy+=(dy/d*v-q.vy)*.1;q.x+=q.vx*DT;q.y+=q.vy*DT;
      if(q.t>.45&&!e.gone&&e.hp>0&&dhyp(e.x-q.x,e.y-q.y)<e.r+3){
        W.splice(i,1);if(G.length>=6)G.shift();G.push({x:q.x,y:q.y,t:m.t,id:q.id});
        rg5snd(m,f,'rw_rp_lost',.6,1,q.x,q.y);continue;
      }
      if(d<f.r+2&&f.hp>0){
        W.splice(i,1);S.took=m.t;
        const h=Math.min(q.h,f.max-f.hp);
        if(h>.5){f.hp+=h;m.events.push({k:'heal',x:f.x,y:f.y,dmg:h,i:f.i})}
        rg5snd(m,f,'rw_rp_soul',.8);continue;
      }
      if(q.t>8)W.splice(i,1);
    }
  },
  dealt(f,v,dmg,m){
    const S=f.s,W=S.so;
    if(S.ph!==2){if(f.cd>.2)f.cd=.2;rg5snd(m,f,'rw_rp_nick',.5,1,v.x,v.y);return}
    S.cut=m.t;
    if(W.length>=5)W.shift();
    W.push({x:v.x,y:v.y,vx:0,vy:0,t:0,h:dmg*RG5_RP_SOUL*(1+.3*f.sig),id:S.ids++});
    m.events.push({k:'fx',n:'shake',r:2.5});
    rg5snd(m,f,'rw_rp_cut',1,1,v.x,v.y);
  }};
REWORK.reaper={
  idea:'',
  mech:'The clock is gone. Now: one huge scythe that he draws back slowly, holds, and reaps in a great arc. A rival cut by the reap loses a soul: a pale wisp that floats to the Reaper and mends him. The rival can take it back by touching it first. A touch of the blade outside the reap is only a nick.',
  look:'The scythe is nearly half as long again and is seen being drawn back, held and let go. A soul is a small pale flame; pale light runs up the Reaper when he takes one. The number over the rival is gone.',
  sound:'All new: five moments, each to be chosen.',
  sounds:[
    {name:'rw_rp_swing',when:'The scythe is let go: the reap',want:'a huge blade sweeping through the air: one long, low whoosh'},
    {name:'rw_rp_cut',when:'The reap cuts the rival',want:'a big blade cutting deep through cloth and flesh: a heavy slicing chop, dry, no ring'},
    {name:'rw_rp_nick',when:'The blade touches the rival outside a reap',want:'a light slice, a short scrape of a blade'},
    {name:'rw_rp_soul',when:'A soul reaches the Reaper and mends him',want:'a breath drawn in, hollow and low, with a faint low bell'},
    {name:'rw_rp_lost',when:'The rival touches a soul first and takes it back',want:'a soft puff of air, a breath let out'}],
  needs:['A scythe of its own: this is the Necromancer\'s scythe picture drawn longer (the shaft in that picture is bent).'],
  weak:'About one reap in three cuts (4 cuts in 12 reaps a fight); the others sweep air. Souls are small. He does worst against rivals that hurt from a distance or throw him about (Tesla, Tornado, Centurion: he wins 8 to 21% of those).'};

// ===== Angel =====
// A sword, which spins and cuts as any does, and wings. She never leaves the floor. Every couple of seconds her wings
// open (the wind-up: about a third of a second), beat once, and the beat throws a fan of feather darts at where the
// rival is going. Each dart is a small blow; the closer the rival, the more of the fan it takes. A dart is stopped by a
// wall, by the rival's weapon and by its minions. The wings are only there for the beat.
const RG5_AN_V=340,RG5_AN_BEAT=.66,RG5_AN_LOOSE=.32,RG5_AN_DART=.4,RG5_AN_EVERY=2.3;
FIGHTERS.angel={...FIGHTERS.angel,hp:90,dmg:14,long:0.047,long3:0.049,
  desc:'A sword, and wings that are weapons: each beat of her wings throws a fan of feather darts at the rival.',
  sig:['Seraph','One more feather in every fan, and her wings beat more often'],sfx:{hit:''}};
BEHAVE.angel={
  init(f){const S=f.s;S.t=1.3;S.b=0;S.ba=0;S.shot=0;S.d=[];S.by=0;S.dh=-9;S.ids=0},
  tick(f,e,m,rage){
    const D=FIGHTERS.angel,S=f.s,Q=S.d,V=RG5_AN_V;
    S.t-=DT;
    if(S.b>0){
      S.b+=DT;
      if(!S.shot&&S.b>=RG5_AN_LOOSE){                      // the stroke: the darts leave the leading edge of her wings
        S.shot=1;
        const n=5+f.sig,c=dcos(S.ba),s=dsin(S.ba);
        for(let k=0;k<n;k++){
          const u=k-(n-1)/2,a=S.ba+u*.15,w=u*30/n;
          Q.push({x:rg5clamp(f.x+c*f.r*.8-s*w,3,AW-3),y:rg5clamp(f.y+s*f.r*.8+c*w,3,AW-3),vx:dcos(a)*V,vy:dsin(a)*V,an:a,id:S.ids++,t:0});
        }
        rg5snd(m,f,'rw_an_loose',.7);
      }
      if(S.b>=RG5_AN_BEAT)S.b=0;
    }else if(S.t<=0&&!e.gone&&e.hp>0){
      S.b=DT;S.shot=0;S.t=RG5_AN_EVERY/f.spdMul/(1+.15*f.sig);
      const lead=RG5_AN_LOOSE+gap(e,f)/V*.6;
      S.ba=datan2(rg5clamp(e.y+(e.vy+e.ky)*lead,e.r,AW-e.r)-f.y,rg5clamp(e.x+(e.vx+e.kx)*lead,e.r,AW-e.r)-f.x);
      rg5snd(m,f,'rw_an_beat',.9);
    }
    if(!Q.length)return;
    const W=segs(e);
    for(let i=Q.length-1;i>=0;i--){
      const q=Q[i];q.x+=q.vx*DT;q.y+=q.vy*DT;q.t+=DT;
      let end=0;
      if(q.x<1||q.x>AW-1||q.y<1||q.y>AW-1)end=1;
      else if(rg5cut(W,q.x,q.y,2))end=2;
      else{
        for(const u of m.minions)if(u.own!==f.i&&dhyp(u.x-q.x,u.y-q.y)<u.r+3){u.hp-=D.dmg*RG5_AN_DART;end=4;break}
        if(!end&&!e.gone&&e.hp>0&&dhyp(q.x-e.x,q.y-e.y)<e.r+3)end=3;
      }
      if(!end)continue;
      Q.splice(i,1);
      if(end===1)m.events.push({k:'fx',n:'leaves',x:rg5clamp(q.x,1,AW-1),y:rg5clamp(q.y,1,AW-1),num:2,col:'#ffffff',lo:15,hi:60,i:f.i});
      else if(end===2)m.events.push({k:'parry',x:q.x,y:q.y});
      else m.events.push({k:'fx',n:'sparks',x:q.x,y:q.y,num:3,col:'#ffffff',dir:datan2(-q.vy,-q.vx),spread:2.2,lo:40,hi:130,i:f.i});
      if(end===3){S.by=1;m.hurt(e,D.dmg*RG5_AN_DART*f.dmgMul*rage,f);S.by=0}
    }
  },
  dealt(f,v,dmg,m){
    const S=f.s;
    if(S.by===1){if(m.t-S.dh>.12){S.dh=m.t;rg5snd(m,f,'rw_an_dart',.75,1,v.x,v.y)}}
    else rg5snd(m,f,'rw_an_sword',.5+Math.min(.5,dmg/45),1,v.x,v.y);
  }};
REWORK.angel={
  idea:'',
  mech:'She no longer leaves the arena. Now: a sword that spins and cuts, and every couple of seconds her wings open and beat once, throwing a fan of feather darts at the rival. Each dart is a small blow, so a close rival takes most of the fan and a far one a dart or two. A weapon or a wall stops a dart.',
  look:'The wings are no longer fixed to the ball: they unfold behind her only for the beat, turned toward the rival, and fold away again. The darts are white quills. Her sword is washed gold with a glint running up it. The flight above the arena is gone.',
  sound:'All new: four moments, each to be chosen.',
  sounds:[
    {name:'rw_an_sword',when:'Her sword cuts the rival',want:'a light, bright sword cut: a clean slice with a short ring of fine steel'},
    {name:'rw_an_beat',when:'Her wings open to beat',want:'big feathered wings spreading: one soft heavy rustle of feathers'},
    {name:'rw_an_loose',when:'The wings beat and the feather darts fly',want:'one hard beat of big wings, a whump of air, with the hiss of several darts leaving'},
    {name:'rw_an_dart',when:'Feather darts strike the rival',want:'two or three small darts hitting in quick succession: light sharp thuds'}],
  needs:['A wing or feather picture: the wings are the game\'s pale horn picture used as feathers (five a side), and the darts are the game\'s white spine picture.'],
  weak:'Far from the rival only one or two of the five darts land (1.5 a beat on average). The Crab\'s broad pincers stop most of the darts: it beats her nineteen times in twenty. The gold on the sword is a wash over the plain sword picture, not a picture of its own.'};

// ===== Phoenix =====
// Fast; its touch burns, and every couple of seconds it spits a small ball of fire at where the rival is going (a wall
// or the rival's weapon stops one). The blow that beats it does not end it: it becomes an egg in a nest of embers, standing
// where it fell. The egg is solid: weapons, shots and bodies all meet it, and every one that lands is a knock (not more
// than one in a third of a second) that cracks it. Three knocks break it and the Phoenix is beaten. If the egg is still
// whole when its time is up it hatches: the Phoenix rises in a burst of fire that burns and throws back a rival close
// by, with half its health the first time and a quarter the second. There is no third egg.
// While it is an egg the fighter is small (the egg's size) and pinned to its nest; its own size, blades and side gun are
// put away (S.r0, S.arms, S.side) and given back when it hatches.
const RG5_PH_HATCH=4.2,RG5_PH_SHARE=[.5,.25,.12],RG5_PH_BURST=1.4,RG5_PH_EGG=[12,10.5,9],RG5_PH_SPIT=1.7,RG5_PH_V=270,RG5_PH_BALL=.6,RG5_PH_BR=4.5;
FIGHTERS.phoenix={...FIGHTERS.phoenix,hp:64,dmg:10.4,long:0.075,long3:0.1,
  desc:'Spits fire, and its touch burns. Beaten, it becomes an egg: break the egg with three knocks before it hatches, or the Phoenix rises again. Each rebirth gives it less.',
  sig:['Eternal flame','Hatches sooner and rises with more health'],sfx:{hit:''}};
function rg5phWhole(f){const S=f.s;if(S.arms){f.r=S.r0;f.arms=S.arms;f.side=S.side;S.arms=null}}
function rg5phEgg(f,m){
  const S=f.s;
  S.egg=1;S.kn=0;S.kt=m.t+.1;S.at=m.t;S.hMax=S.h=(RG5_PH_HATCH-.4*f.sig)/f.spdMul;
  S.r0=f.r;S.arms=f.arms;S.side=f.side;f.arms=[];f.side=0;f.r=Math.min(RG5_PH_EGG[Math.min(2,S.n)],S.r0*.62);S.n++;
  S.ax=f.x;S.ay=f.y;f.kx=f.ky=0;f.poisonT=0;f.slowT=0;
  S.shell=f.max*.03;f.hp=S.shell;
  m.events.push({k:'fx',n:'fire',x:f.x,y:f.y,num:10,i:f.i});
  m.events.push({k:'fx',n:'embers',x:f.x,y:f.y,num:12,col:'#ff8a3a',jit:S.r0,i:f.i});
  rg5snd(m,f,'rw_ph_fall',.9);
}
function rg5phKnock(f,m,src){
  const S=f.s;
  if(S.egg!==1||m.t-S.kt<.33)return;
  S.kt=m.t;S.kn++;
  const a=src?datan2(f.y-src.y,f.x-src.x):0;
  m.events.push({k:'fx',n:'shards',x:f.x,y:f.y,num:S.kn>=3?14:5,col:['#fff1d0','#f0c98a','#d99a4a'],dir:a,spread:S.kn>=3?6.2:2.4,lo:40,hi:S.kn>=3?200:130,size:1.9,life:.5,i:f.i});
  if(S.kn<3){rg5snd(m,f,'rw_ph_crack',.7+.15*S.kn,1+.12*S.kn);return}
  S.egg=2;f.hp=0;                                         // broken: it is over (its size stays the egg's, so what is seen to fly apart is shell)
  m.events.push({k:'fx',n:'embers',x:f.x,y:f.y,num:10,col:'#ff8a3a',jit:10,i:f.i});
  rg5snd(m,f,'rw_ph_break',1);
}
// What happens when its health reaches zero, by any cause (a blow, a burn, poison): alive, it becomes an egg; a whole
// egg loses nothing (only knocks end it). The engine asks every upgrade a fighter has for this (`lethal`, before Second
// life); a class has no such hook of its own, so the Phoenix gives itself one, as an upgrade would have.
const RG5_PH_LAST={lethal(f,e,m){const S=f.s;if(S.egg===1)f.hp=S.shell;else if(!S.egg&&S.n<S.cap)rg5phEgg(f,m)}};
BEHAVE.phoenix={
  init(f){const S=f.s;S.egg=0;S.n=0;S.cap=2;S.kn=0;S.kt=-9;S.h=0;S.hMax=1;S.at=-9;S.re=-9;S.r0=f.r;S.arms=null;S.side=0;S.ax=f.x;S.ay=f.y;S.shell=1;S.lit=-9;S.la=0;S.t=1.1;S.fb=[];S.by=0;S.ids=0;f.uh.push([RG5_PH_LAST,1])},
  tick(f,e,m,rage){
    const D=FIGHTERS.phoenix,S=f.s,Q=S.fb;
    if(Q.length){                                          // its balls of fire in the air
      const W=segs(e);
      for(let i=Q.length-1;i>=0;i--){
        const q=Q[i];q.x+=q.vx*DT;q.y+=q.vy*DT;q.t+=DT;
        let end=0;
        if(q.x<1||q.x>AW-1||q.y<1||q.y>AW-1)end=1;
        else if(rg5cut(W,q.x,q.y,RG5_PH_BR-1))end=2;
        else{
          for(const u of m.minions)if(u.own!==f.i&&dhyp(u.x-q.x,u.y-q.y)<u.r+RG5_PH_BR){u.hp-=D.dmg*RG5_PH_BALL;end=4;break}
          if(!end&&!e.gone&&e.hp>0&&dhyp(q.x-e.x,q.y-e.y)<e.r+RG5_PH_BR)end=3;
        }
        if(!end)continue;
        Q.splice(i,1);
        if(end===2)m.events.push({k:'parry',x:q.x,y:q.y});
        m.events.push({k:'fx',n:'embers',x:rg5clamp(q.x,1,AW-1),y:rg5clamp(q.y,1,AW-1),num:end===3?6:4,col:'#ff8a3a',jit:3,i:f.i});
        if(end===3){S.by=1;m.hurt(e,D.dmg*RG5_PH_BALL*f.dmgMul*rage,f);S.by=0}
      }
    }
    if(S.egg===2){S.egg=0;rg5phWhole(f)}                   // its egg was broken and something has brought it back all the same
    if(!S.egg){
      S.t-=DT;
      if(S.t<=0&&!e.gone&&e.hp>0){
        S.t=RG5_PH_SPIT/f.spdMul;
        const d=gap(e,f),lead=d/RG5_PH_V*.7,an=datan2(rg5clamp(e.y+(e.vy+e.ky)*lead,e.r,AW-e.r)-f.y,rg5clamp(e.x+(e.vx+e.kx)*lead,e.r,AW-e.r)-f.x)+(m.rnd()-.5)*.1;
        if(Q.length>=6)Q.shift();
        Q.push({x:f.x+dcos(an)*f.r,y:f.y+dsin(an)*f.r,vx:dcos(an)*RG5_PH_V,vy:dsin(an)*RG5_PH_V,t:0,id:S.ids++});
        rg5snd(m,f,'rw_ph_spit',.6);
      }
      return;
    }
    f.x=S.ax;f.y=S.ay;f.kx=f.ky=0;f.poisonT=0;f.slowT=0;
    if(f.hp>0&&f.hp<S.shell)f.hp=S.shell;
    S.h-=DT;
    if(S.h>0)return;
    S.egg=0;S.re=m.t;rg5phWhole(f);
    f.x=rg5clamp(f.x,f.r,AW-f.r);f.y=rg5clamp(f.y,f.r,AW-f.r);
    f.hp=Math.min(f.max,f.max*RG5_PH_SHARE[Math.min(2,S.n-1)]*(1+.15*f.sig));
    m.events.push({k:'fx',n:'explode',x:f.x,y:f.y,r:42,i:f.i});
    m.events.push({k:'fx',n:'shards',x:f.x,y:f.y,num:12,col:['#fff1d0','#f0c98a','#d99a4a'],spread:6.2,lo:60,hi:210,size:2,life:.55,i:f.i});
    rg5snd(m,f,'rw_ph_rise',1.1);
    if(!e.gone&&e.hp>0&&gap(e,f)<f.r+e.r+30){m.hurt(e,D.dmg*RG5_PH_BURST*(1+.2*f.sig)*f.dmgMul*rage,f);m.knock(e,f)}
  },
  guard(f,src,dmg,m){if(!f.s.egg)return 1;rg5phKnock(f,m,src);return 0},
  bump(f,e,m){
    const S=f.s;
    if(S.egg!==1)return;
    const dx=e.x-S.ax,dy=e.y-S.ay,d=dhyp(dx,dy)||1,nx=dx/d,ny=dy/d;
    f.x=S.ax;f.y=S.ay;f.kx=f.ky=0;
    e.x=rg5clamp(S.ax+nx*(f.r+e.r),e.r,AW-e.r);e.y=rg5clamp(S.ay+ny*(f.r+e.r),e.r,AW-e.r);
    const vn=(e.vx+e.kx)*nx+(e.vy+e.ky)*ny;
    if(vn<110&&!(e.stunT>0))m.push(e,(110-vn)*nx,(110-vn)*ny);      // it comes off the egg as off a post
    rg5phKnock(f,m,e);
  },
  dealt(f,v,dmg,m){const S=f.s;S.lit=m.t;S.la=S.by?datan2(-v.vy,-v.vx):datan2(f.y-v.y,f.x-v.x);rg5snd(m,f,'rw_ph_burn',.5+Math.min(.5,dmg/45),1,v.x,v.y)},
  fast:f=>f.s.egg?0:1,
  touch:f=>f.s.egg?0:FIGHTERS.phoenix.dmg};
REWORK.phoenix={
  idea:'',
  mech:'The burning rush and the fire on the floor are gone, and so is the heap of ashes that one touch scattered. Now: it spits small balls of fire and its touch burns, and when it is beaten it becomes an egg in a nest of embers. Anything that hits the egg cracks it; the third knock breaks it and the fight is over. If the egg lasts about three seconds it hatches in a burst of fire that burns a rival close by: with half its health the first time, a quarter the second. There is no third egg.',
  look:'No wings stuck on the ball: a small real fire burns on its crown, and it spits small balls of the same fire. Beaten, it is a real-looking egg in a nest of live coals: the cracks show the knocks, the egg rocks and the fire round it grows as hatching nears, and it rises in a burst of fire. The second egg is smaller than the first.',
  sound:'All new: six moments, each to be chosen.',
  sounds:[
    {name:'rw_ph_spit',when:'It spits a small ball of fire',want:'a small fireball thrown: a short soft whoosh of flame'},
    {name:'rw_ph_burn',when:'Its fire or its touch burns the rival',want:'a quick sear: a short hot hiss, like meat on a hot pan'},
    {name:'rw_ph_fall',when:'Beaten, it falls into an egg in its nest',want:'a fire going out with a soft whump and a hiss of embers settling'},
    {name:'rw_ph_crack',when:'A knock cracks the egg',want:'a thick eggshell cracking: one sharp, dry crack'},
    {name:'rw_ph_break',when:'The third knock breaks the egg',want:'a big shell breaking apart: a crunch and pieces scattering on stone'},
    {name:'rw_ph_rise',when:'The egg hatches: the Phoenix rises in a burst of fire',want:'a burst of flame, a deep whoosh of fire catching all at once, with one hawk-like cry over it'}],
  needs:['A nest picture: the nest of coals is drawn in code (small hard chips), as the game draws ashes and rubble.'],
  weak:'How long the egg lasts depends heavily on the rival: fighters with many small hits (Houndmaster, Crab, Beekeeper) break it in about a second and beat it nine times in ten, while a rival with one slow weapon often never reaches it. Over 400 fights: 1.1 eggs a fight, three in four hatch, one in five is broken. Its fights run a few seconds longer than most (21 s against 18). The burst when it hatches leaves the engine\'s scorch mark on the floor.'};

// ===== Paladin =====
// A warhammer with three lights on it. Each blow that lands lights one. The blow that lights the third is a smite: a
// pillar of light falls on the rival a moment after the hammer lands (a heavy blow that throws it back), the light also
// washes over the Paladin and mends him by half of what the smite took, and the three lights go out.
// (The sheet's direction was "the blow after the third is a smite". Counted over 216 fights his hammer lands 4 to 5
// times a fight, so a smite on the fourth blow came 0.6 times a fight: too rare to be what he is. On the third it
// comes about twice as often, and the count is still there to read: one, two, smite.)
const RG5_PL_SMITE=2.3,RG5_PL_MEND=.5;
FIGHTERS.paladin={...FIGHTERS.paladin,spin:5.6,dmg:10.6,long:0,long3:-0.018,arms:[{a:0,l:36,head:4,hs:[.873,-.327,.873,.327]}],
  desc:'Each blow lights one of the three lights on his warhammer. The third is a smite: a pillar of light that strikes the rival and mends him.',
  sig:['Zeal','His smite hits much harder and mends more'],sfx:{hit:''}};
BEHAVE.paladin={
  init(f){const S=f.s;S.n=0;S.fall=0;S.busy=0;S.sm=0;S.at=-9;S.x=0;S.y=0;S.mend=-9;S.lit=-9},
  tick(f,e,m,rage){
    const D=FIGHTERS.paladin,S=f.s;
    if(!(S.fall>0))return;
    S.fall-=DT;
    if(S.fall>0)return;
    if(e.gone||!(e.hp>0)){S.fall=.05;return}              // out of reach: the light waits for it
    S.at=m.t;S.x=e.x;S.y=e.y;S.n=0;
    m.events.push({k:'fx',n:'sparks',x:e.x,y:e.y,num:12,col:'#ffe9a8',spread:6.2,lo:90,hi:260,i:f.i});
    m.events.push({k:'fx',n:'shake',r:4});
    rg5snd(m,f,'rw_pl_smite',1.1,1,e.x,e.y);
    S.busy=1;S.sm=0;m.hurt(e,D.dmg*RG5_PL_SMITE*(1+.3*f.sig)*f.dmgMul*rage,f);S.busy=0;
    m.knock(e,f,.6);
    const h=Math.min(S.sm*RG5_PL_MEND*(1+.2*f.sig),f.max-f.hp);
    if(h>.5&&f.hp>0){f.hp+=h;S.mend=m.t;m.events.push({k:'heal',x:f.x,y:f.y,dmg:h,i:f.i})}
  },
  dealt(f,v,dmg,m){
    const S=f.s;
    if(S.busy){S.sm=dmg;return}
    rg5snd(m,f,'rw_pl_hammer',.55+Math.min(.5,dmg/40),1,v.x,v.y);
    if(S.fall>0)return;
    S.n++;S.lit=m.t;
    if(S.n>=3)S.fall=.12;                                  // the third light: the smite is on its way
  }};
REWORK.paladin={
  idea:'',
  mech:'No more hidden count and no more healing that happens once. Now: each blow of the warhammer lights one of three lights on it, where anyone can count them. The blow that lights the third is a smite: a pillar of light comes down on the rival, hits hard, throws it back and mends the Paladin; then the lights go out and he starts again.',
  look:'A gilded warhammer in place of the Blacksmith\'s grey one, with three lights across its head that show the count. The pillar of light is as wide as the rival and stands for half a second; the mending shows on him as light washing up his ball.',
  sound:'All new: two moments, each to be chosen.',
  sounds:[
    {name:'rw_pl_hammer',when:'His warhammer lands',want:'a heavy war hammer on plate armour: a deep blunt clang with weight behind it'},
    {name:'rw_pl_smite',when:'The smite: a pillar of light falls on the rival',want:'a great bell struck once together with a crack like close thunder; big, short, no voices'}],
  needs:[],
  weak:'His hammer lands only about five times a fight, so a smite comes about 1.3 times a fight and in one fight in a hundred he lands nothing at all. (The sheet asked for the smite on the blow after the third light; that came 0.6 times a fight, so it is on the third.) The three lights are small at phone size.'};

// ===== Prometheus =====
// The stolen fire: a torch, which swings and burns what it hits, and braziers. Every few seconds he sets a brazier down
// where he is (three at most; they last a quarter of a minute). A brazier burns where it stands. When the rival comes
// near one its fire flares up (a quarter of a second: the warning) and it throws a gout of flame at where the rival is:
// a short jet that burns the rival if it is still in the way. A brazier is kicked over, and is out, at one blow: the
// rival's weapon, its body rolling over it, a shot or a minion.
const RG5_PM_EVERY=2.8,RG5_PM_NEAR=58,RG5_PM_FLARE=.24,RG5_PM_GV=300,RG5_PM_GLIFE=.36,RG5_PM_GR=7,RG5_PM_COOL=1.5,RG5_PM_LIFE=15,RG5_PM_R=8.5;
FIGHTERS.prometheus={...FIGHTERS.prometheus,spin:4.6,dmg:15.2,long:0,long3:-0.022,cd:.45,arms:[{a:0,l:22,d:.55}],
  desc:'Carries the stolen fire as a torch and sets down braziers. A brazier throws a gout of flame at a rival that comes near. One blow kicks it over.',
  sig:['Wildfire','One more brazier may stand, and their fire burns hotter'],sfx:{hit:''}};
BEHAVE.prometheus={
  init(f){const S=f.s;S.br=[];S.g=[];S.dead=[];S.t=.9;S.by=0;S.ids=0;S.cap=3+(f.sig>0?1:0)},
  tick(f,e,m,rage){
    const D=FIGHTERS.prometheus,S=f.s,B=S.br,G=S.g,X=S.dead;
    while(X.length&&m.t-X[0].t>1.6)X.shift();
    S.t-=DT;
    if(S.t<=0){
      S.t=.35;
      const x=rg5clamp(f.x,14,AW-14),y=rg5clamp(f.y,14,AW-14);
      let ok=B.length<S.cap&&(e.gone||dhyp(e.x-x,e.y-y)>e.r+RG5_PM_R+16);
      if(ok)for(const q of B)if(dhyp(q.x-x,q.y-y)<56){ok=false;break}
      if(ok){
        S.t=RG5_PM_EVERY/f.spdMul;
        B.push({x,y,born:m.t,life:RG5_PM_LIFE,cd:.6,pre:0,an:0,id:S.ids++,shot:-9});
        rg5snd(m,f,'rw_pm_set',.75,1,x,y);
      }
    }
    const W=segs(e),live=!e.gone&&e.hp>0;
    for(let i=B.length-1;i>=0;i--){
      const q=B[i];
      q.life-=DT;if(q.cd>0)q.cd-=DT;
      let how=0;
      if(m.t-q.born>.45){                                  // one blow kicks it over
        if(rg5cut(W,q.x,q.y,RG5_PM_R))how=2;
        else if(live&&dhyp(e.x-q.x,e.y-q.y)<e.r+RG5_PM_R-1)how=1;
        if(!how)for(let j=m.bullets.length-1;j>=0;j--){const b=m.bullets[j];if(b.own!==f.i&&dhyp(b.x-q.x,b.y-q.y)<RG5_PM_R+3){m.bullets.splice(j,1);how=1;break}}
        if(!how)for(const u of m.minions)if(u.own!==f.i&&dhyp(u.x-q.x,u.y-q.y)<u.r+RG5_PM_R){how=1;break}
      }
      if(how){
        B.splice(i,1);
        let dx=q.x-e.x,dy=q.y-e.y;const d=dhyp(dx,dy)||1;dx/=d;dy/=d;
        if(how===2){e.dir=-e.dir;if(e.cd<.3)e.cd=.3}          // a blow spent: the weapon turns back off it
        if(X.length>=6)X.shift();X.push({x:q.x,y:q.y,t:m.t,dx,dy,id:q.id});
        m.events.push({k:'fx',n:'embers',x:q.x,y:q.y,num:12,col:'#ff8a3a',dir:datan2(dy,dx),spread:2.2,lo:40,hi:170,i:f.i});
        rg5snd(m,f,'rw_pm_kick',.85,1,q.x,q.y);
        continue;
      }
      if(q.life<=0){B.splice(i,1);m.events.push({k:'fx',n:'embers',x:q.x,y:q.y,num:4,col:'#ff8a3a',i:f.i});continue}
      if(q.pre>0){
        q.pre-=DT;
        if(q.pre<=0){                                      // the gout
          const an=live?datan2(e.y-q.y,e.x-q.x):q.an;
          q.an=an;q.shot=m.t;q.cd=RG5_PM_COOL/f.spdMul;
          if(G.length>=8)G.shift();
          G.push({x:q.x,y:q.y,vx:dcos(an)*RG5_PM_GV,vy:dsin(an)*RG5_PM_GV,an,t:0,id:q.id*13+((m.t*10)|0),ox:q.x,oy:q.y});
          rg5snd(m,f,'rw_pm_gout',.85,1,q.x,q.y);
        }
      }else if(q.cd<=0&&live&&dhyp(e.x-q.x,e.y-q.y)<e.r+RG5_PM_NEAR){q.pre=RG5_PM_FLARE;q.an=datan2(e.y-q.y,e.x-q.x)}
    }
    for(let i=G.length-1;i>=0;i--){
      const q=G[i];q.x+=q.vx*DT;q.y+=q.vy*DT;q.t+=DT;
      if(live&&dhyp(q.x-e.x,q.y-e.y)<e.r+RG5_PM_GR){
        G.splice(i,1);
        m.events.push({k:'fx',n:'fire',x:e.x,y:e.y,num:8,i:f.i});
        S.by=1;m.hurt(e,D.dmg*(1+.2*f.sig)*f.dmgMul*rage,f);S.by=0;
        continue;
      }
      if(q.t>=RG5_PM_GLIFE||q.x<0||q.x>AW||q.y<0||q.y>AW)G.splice(i,1);
    }
  },
  dealt(f,v,dmg,m){
    const S=f.s;
    if(S.by===1)rg5snd(m,f,'rw_pm_scorch',.8,1,v.x,v.y);
    else{S.lit=m.t;rg5snd(m,f,'rw_pm_torch',.5+Math.min(.5,dmg/40),1,v.x,v.y)}
  }};
REWORK.prometheus={
  idea:'',
  mech:'The ball of fire that split at every wall is gone. Now: he swings a burning torch, and every few seconds sets a brazier down where he stands, three at most. When the rival comes near a brazier its fire flares and it throws a gout of flame at the rival. One blow from the rival (its weapon, a shot, or simply rolling over it) kicks a brazier over and puts it out.',
  look:'A wooden torch with a real flame in place of thrown fireballs, and bronze braziers standing on the floor with coals and real fire in them. A brazier flares before it throws; the gout is a tongue of the same fire. No scorch marks and no smoke.',
  sound:'All new: five moments, each to be chosen.',
  sounds:[
    {name:'rw_pm_torch',when:'His torch strikes the rival',want:'a burning brand hitting a body: a wooden thump with a whuff of flame'},
    {name:'rw_pm_set',when:'He sets a brazier down',want:'a heavy iron bowl put down on stone, and its fire catching with a soft whoomph'},
    {name:'rw_pm_gout',when:'A brazier throws a gout of flame',want:'a fierce short roar of fire, like a flame thrower burst, half a second'},
    {name:'rw_pm_scorch',when:'The gout burns the rival',want:'a short sizzle and crackle, something singed'},
    {name:'rw_pm_kick',when:'A brazier is kicked over',want:'an iron bowl knocked over on stone: a clang, a clatter, and the hiss of coals spilling'}],
  needs:[],
  weak:'Most braziers are kicked over within a few seconds (4 of the 6 he sets down in a fight), usually just after their one gout. A rival\'s minions knock them over too (7 of 8 against the Necromancer), so he does badly against those. The gout rarely misses (three in four burn the rival).'};

// ===== Priest =====
// A staff that swings, and rays of light. Polished, not remade: the staff's blows no longer heal (so there is one thing
// that heals him, and it can be seen), and a ray now says what it is about to do by its colour. A ray leaves the
// crystal gold. Gold, it burns the rival when it crosses it, and turns green. Green, it harms nothing; it mends the
// Priest when it crosses him, and turns gold again. It comes off the walls as before (bent a little toward whoever it
// is meant for next) until its bounces are spent.
const RG5_PR_V=250,RG5_PR_R=5,RG5_PR_BEND=.5,RG5_PR_GEM=.79,RG5_PR_BURN=.6,RG5_PR_MEND=.6;
FIGHTERS.priest={...FIGHTERS.priest,dmg:12.4,long:0.055,long3:0.08,
  desc:'Its staff sends out rays of light that bounce off the walls. A gold ray burns the rival and turns green; a green ray mends the Priest when it comes back to him.',
  sig:['Devotion','Its rays bounce once more, and they mend more'],sfx:{hit:''}};
BEHAVE.priest={
  init(f){const S=f.s;S.rays=[];S.t=1.3;S.busy=0;S.mend=-9;S.ids=0},
  tick(f,e,m,rage){
    const D=FIGHTERS.priest,S=f.s,Q=S.rays,V=RG5_PR_V;
    S.t-=DT;
    if(S.t<=0&&!e.gone){
      S.t=2.3/f.spdMul;
      let sx=f.x,sy=f.y;                                  // from the crystal of the staff
      const A=rg5arm(f);
      if(A){const a=f.ang*A.rate+A.a,u=f.r+A.l*RG5_PR_GEM;sx=f.x+dcos(a)*u;sy=f.y+dsin(a)*u}
      sx=rg5clamp(sx,2,AW-2);sy=rg5clamp(sy,2,AW-2);
      const d=dhyp(e.x-sx,e.y-sy)||1,lead=d/V*.7,an=datan2(e.y+e.vy*lead-sy,e.x+e.vx*lead-sx);
      if(Q.length>=6)Q.shift();
      Q.push({x:sx,y:sy,vx:dcos(an)*V,vy:dsin(an)*V,left:3+f.sig,b:0,want:0,in:0,me:0,id:m.t,turn:-9});
      m.events.push({k:'fx',n:'flash',x:sx,y:sy,r:18,i:f.i});
      rg5snd(m,f,'rw_pr_cast',.75,1,sx,sy);
    }
    for(let i=Q.length-1;i>=0;i--){
      const q=Q[i];
      q.x+=q.vx*DT;q.y+=q.vy*DT;
      let nx=0,ny=0;
      if(q.x<0){q.x=0;nx=1}else if(q.x>AW){q.x=AW;nx=-1}
      if(q.y<0){q.y=0;ny=1}else if(q.y>AW){q.y=AW;ny=-1}
      if(nx||ny){
        if(q.left<=0){                                    // spent
          Q.splice(i,1);
          m.events.push({k:'fx',n:'sparks',x:q.x,y:q.y,num:6,col:q.want?'#bff5c0':'#ffe9a8',dir:datan2(ny,nx),spread:2.4,lo:40,hi:140,i:f.i});
          continue;
        }
        q.left--;q.b++;
        let vx=nx?Math.abs(q.vx)*nx:q.vx,vy=ny?Math.abs(q.vy)*ny:q.vy;
        const T=q.want?f:e;
        if(q.want||!e.gone){
          const base=datan2(vy,vx),lead=dhyp(T.x-q.x,T.y-q.y)/V*.6;
          const a=base+rg5clamp(rg5wrap(datan2(T.y+T.vy*lead-q.y,T.x+T.vx*lead-q.x)-base),-RG5_PR_BEND,RG5_PR_BEND);
          vx=dcos(a)*V;vy=dsin(a)*V;
          // never back into the wall it has just left
          if(nx&&vx*nx<V*.15){vx=V*.15*nx;vy=(vy<0?-1:1)*V*.9887}
          if(ny&&vy*ny<V*.15){vy=V*.15*ny;vx=(vx<0?-1:1)*V*.9887}
        }
        q.vx=vx;q.vy=vy;
        m.events.push({k:'fx',n:'flash',x:q.x,y:q.y,r:16,i:f.i});
        rg5snd(m,f,'rw_pr_bounce',.35,1,q.x,q.y);
      }
      if(!e.gone&&dhyp(q.x-e.x,q.y-e.y)<e.r+RG5_PR_R){
        if(!q.in&&!q.want){                               // gold: it burns, and turns green
          q.in=1;q.want=1;q.turn=m.t;
          m.events.push({k:'fx',n:'sparks',x:q.x,y:q.y,num:7,col:'#ffe9a8',dir:datan2(q.vy,q.vx),spread:1.6,lo:70,hi:200,i:f.i});
          S.busy=1;m.hurt(e,D.dmg*RG5_PR_BURN*f.dmgMul*rage,f);S.busy=0;
        }
      }else q.in=0;
      if(dhyp(q.x-f.x,q.y-f.y)<f.r+RG5_PR_R){
        if(!q.me&&q.want&&m.t-q.turn>.15){                 // green: it mends him, and turns gold again
          q.me=1;q.want=0;q.turn=m.t;
          const h=Math.min(D.dmg*RG5_PR_MEND*(1+.3*f.sig)*f.dmgMul,f.max-f.hp);
          S.mend=m.t;
          if(h>.5&&f.hp>0){f.hp+=h;m.events.push({k:'heal',x:f.x,y:f.y,dmg:h,i:f.i})}
          m.events.push({k:'fx',n:'plus',x:f.x,y:f.y-f.r*.3,num:3,i:f.i});
          rg5snd(m,f,'rw_pr_mend',.8);
        }
      }else q.me=0;
    }
  },
  dealt(f,v,dmg,m){
    const S=f.s;
    if(S.busy)rg5snd(m,f,'rw_pr_burn',.6,1,v.x,v.y);
    else rg5snd(m,f,'rw_pr_staff',.5+Math.min(.5,dmg/40),1,v.x,v.y);
  }};
REWORK.priest={
  idea:'',
  mech:'Polished, not remade. The staff no longer heals with every blow, so only one thing heals him. A ray is gold when it leaves the staff: it burns the rival and turns green. A green ray harms nothing and mends the Priest when it comes back to him, then turns gold again.',
  look:'A ray that will burn is gold and a ray that will mend is green, and it changes colour on the rival. When a green ray reaches him, light washes up over his ball and green crosses rise from it.',
  sound:'All new: five moments, each to be chosen. A ray coming off a wall is heard about once a second in all; if that is too often it should be the quietest of the five or left silent.',
  sounds:[
    {name:'rw_pr_staff',when:'His staff strikes the rival',want:'a wooden staff with a metal head hitting a body: a solid wooden knock'},
    {name:'rw_pr_cast',when:'A ray of light leaves the crystal of his staff',want:'a clear glass-like chime with a soft rush of air, short'},
    {name:'rw_pr_bounce',when:'A ray comes off a wall',want:'a small bright glassy tick, like a fingernail on a wine glass'},
    {name:'rw_pr_burn',when:'A gold ray burns the rival',want:'a short hot sizzle with a bright ping'},
    {name:'rw_pr_mend',when:'A green ray comes back and mends him',want:'a warm, soft chime: two gentle bell notes rising'}],
  needs:[],
  weak:'Polish only: it is still a staff and bouncing rays. A green ray has to find him again by bouncing, so only about half of the rays that burn the rival come back and mend him (4.5 of 8.9 a fight).'};

// ===== Lich =====
// The rules are the game's own (brawl-pack9.js), copied here unchanged so that every moment could be given a sound name
// of its own: each kind of dead rising, each kind striking, one struck down, one worn out.
const RG5_LI_SND=['rw_li_rise0','rw_li_rise1','rw_li_rise2'];
const RG5_LI_RISE=.75,RG5_LI_EVERY=3.1,RG5_LI_AGAIN=1,RG5_LI_STROLL=40;    // how long one takes to climb out; how often one is raised (and how soon after one is struck down); a stroll's speed
const RG5_LI_SV_R=[9,8.5,9],RG5_LI_SV_V=[108,82,72];               // skeleton, thrower, ghost: its size, and its speed when it means it
const RG5_LI_SV_LIFE=[9,9,7],RG5_LI_SV_N=[3,3,2.4];                // how long each lasts, and what it does first: blows, bones, seconds of chill
const RG5_LI_BLADE=15,RG5_LI_BSPIN=5.2,RG5_LI_CUT=1,RG5_LI_WIND=.42,RG5_LI_BONE=.7,RG5_LI_BONE_V=200,RG5_LI_BONE_R=3.5,RG5_LI_BOLT=1.3,RG5_LI_BOLT_V=280,RG5_LI_BOLT_R=4;
const RG5_LI_BONES=['#efe8d2','#d9d0b4','#b7ad8e'];
function rg5liRaise(f,e,m){
  const S=f.s,k=S.k;
  S.k=(k+1)%3;
  let x=0,y=0;
  for(let i=0;i<6;i++){x=26+m.rnd()*(AW-52);y=30+m.rnd()*(AW-56);if(dhyp(x-e.x,y-e.y)>80&&dhyp(x-f.x,y-f.y)>46)break}      // out of the floor, away from both
  S.sv.push({k,x,y,vx:0,vy:0,r:RG5_LI_SV_R[k],born:m.t,rise:RG5_LI_RISE,st:0,tt:.3+m.rnd()*.5,ha:m.rnd()*6.2832,ang:m.rnd()*6.2832,dir:m.rnd()<.5?1:-1,
    cd:k===1?.9:0,n:RG5_LI_SV_N[k],life:RG5_LI_SV_LIFE[k],pre:0,aim:datan2(e.y-y,e.x-x),on:0,vis:0,thrown:-9,struck:-9,id:S.ids++});
  S.cast=m.t;
  m.events.push({k:'snd',n:RG5_LI_SND[k],x,y,v:.9,i:f.i});
  if(k!==2)m.events.push({k:'fx',n:'shards',x,y:y+5,num:7,col:['#33373c','#4c5055','#6a665e'],dir:-1.5708,spread:2.4,lo:30,hi:110,size:2,life:.5,grav:260,i:f.i});
}
// a servant's end: struck (by the rival) or spent. Where it was and which way its pieces go are kept for the drawing.
function rg5liGone(f,q,m,struck,e){
  const S=f.s,G=S.dead;
  let dx=q.x-e.x,dy=q.y-e.y;const d=dhyp(dx,dy)||1;dx/=d;dy/=d;
  if(G.length>=8)G.shift();
  G.push({k:q.k,x:q.x,y:q.y,t:m.t,hit:struck?1:0,dx,dy,id:q.id,ang:q.ang});
  if(struck){m.events.push({k:'snd',n:q.k===2?'rw_li_fade':'rw_li_break',x:q.x,y:q.y,v:.85,i:f.i});if(S.t>RG5_LI_AGAIN)S.t=RG5_LI_AGAIN}      // and the Lich answers: the next one rises soon
  else if(q.k!==2)m.events.push({k:'snd',n:'rw_li_spent',x:q.x,y:q.y,v:.35,i:f.i});
  if(q.k!==2)m.events.push({k:'fx',n:'shards',x:q.x,y:q.y,num:struck?8:4,col:RG5_LI_BONES,dir:datan2(dy,dx),spread:struck?2.2:6.2,lo:struck?50:15,hi:struck?170:60,size:1.8,life:.5,i:f.i});
}
// what a servant that is up and about does in one step: its will, its move, and its work
function rg5liWill(f,e,m,q,rage){
  const D=FIGHTERS.lich,S=f.s,k=q.k,see=!e.gone&&e.hp>0,V=RG5_LI_SV_V[k];
  let dx=e.x-q.x,dy=e.y-q.y;const d=dhyp(dx,dy)||1;dx/=d;dy/=d;
  let wx=0,wy=0;                                          // the velocity it wants; the one it has follows it
  if(q.cd>0)q.cd-=DT;
  if(k===1&&see)q.aim=rg5turn(q.aim,datan2(e.y+e.vy*d/RG5_LI_BONE_V*.6-q.y,e.x+e.vx*d/RG5_LI_BONE_V*.6-q.x),6*DT);      // the thrower faces where the rival is going
  if(q.st===2){                                           // the thrower winds up, standing still, and throws where it faces
    q.pre-=DT;
    if(q.pre<=0){
      q.st=0;q.tt=.5+m.rnd()*.8;q.cd=2.3;q.n--;q.thrown=m.t;
      if(S.bn.length>=8)S.bn.shift();
      S.bn.push({x:q.x+dcos(q.aim)*(q.r+3),y:q.y+dsin(q.aim)*(q.r+3),vx:dcos(q.aim)*RG5_LI_BONE_V,vy:dsin(q.aim)*RG5_LI_BONE_V,t:0,id:q.id*7+q.n});
      m.events.push({k:'snd',n:'rw_li_throw',x:q.x,y:q.y,v:.5,i:f.i});
      if(q.n<=0&&q.life>1)q.life=1;                       // its last bone: it falls apart a moment later
    }
  }else if(q.st===1&&see){                                // it has noticed the rival, and goes for it
    q.tt-=DT;
    if(k===2){const a=datan2(dy,dx)+.7*dsin(m.t*2.3+q.id*2.1);wx=dcos(a)*V;wy=dsin(a)*V}       // a ghost weaves as it comes
    else{wx=dx*V;wy=dy*V}
    q.ha=datan2(dy,dx);
    if(q.tt<=0){q.st=0;q.tt=.8+m.rnd()*.9;q.ha+=(m.rnd()-.5)*3}
  }else{                                                  // strolling
    q.st=0;q.tt-=DT;
    wx=dcos(q.ha)*RG5_LI_STROLL;wy=dsin(q.ha)*RG5_LI_STROLL;
    if(k===1&&see&&d<80){wx=-dx*V;wy=-dy*V}               // a thrower keeps its distance
    if(q.tt<=0){
      if(see&&k!==1&&q.cd<=0){q.st=1;q.tt=2.5+m.rnd()*2}
      else{q.tt=.7+m.rnd()*.9;q.ha+=(m.rnd()-.5)*2.6}
    }else if(see&&k===0&&d<64&&q.cd<=0){q.st=1;q.tt=2.5+m.rnd()*2}
    if(k===1&&see&&q.cd<=0&&q.n>0){q.st=2;q.pre=RG5_LI_WIND}
  }
  q.vx+=(wx-q.vx)*.12;q.vy+=(wy-q.vy)*.12;
  q.x+=q.vx*DT;q.y+=q.vy*DT;
  if(q.x<q.r){q.x=q.r;if(q.vx<0)q.vx=-q.vx;q.ha=D_PI-q.ha}else if(q.x>AW-q.r){q.x=AW-q.r;if(q.vx>0)q.vx=-q.vx;q.ha=D_PI-q.ha}
  if(q.y<q.r){q.y=q.r;if(q.vy<0)q.vy=-q.vy;q.ha=-q.ha}else if(q.y>AW-q.r){q.y=AW-q.r;if(q.vy>0)q.vy=-q.vy;q.ha=-q.ha}
  if(k===2){                                              // the ghost passes through everything; while it is on the rival, the rival is chilled
    if(see&&d<e.r+q.r-1){
      e.slowT=Math.max(e.slowT,.3);q.n-=DT;q.vis+=DT;
      if(!q.on){q.on=1;q.vis=0;if(m.t-S.wl>1.6){S.wl=m.t;m.events.push({k:'snd',n:'rw_li_chill',x:q.x,y:q.y,v:.7,i:f.i})}}
      if(q.vis>1.1&&q.st===1){q.st=0;q.tt=1.3;q.ha=datan2(q.vy,q.vx)}       // it has had its fill for now, and drifts on
      if(q.n<=0&&q.life>.5)q.life=.5;
    }else q.on=0;
    return;
  }
  for(const b of [e,f]){                                  // a skeleton is solid: it does not walk into a fighter
    if(b.gone||!(b.hp>0))continue;
    const bx=q.x-b.x,by=q.y-b.y,bd=dhyp(bx,by)||.01;
    if(bd>=b.r+q.r)continue;
    q.x=rg5clamp(b.x+bx/bd*(b.r+q.r),q.r,AW-q.r);q.y=rg5clamp(b.y+by/bd*(b.r+q.r),q.r,AW-q.r);
    const vn=q.vx*bx/bd+q.vy*by/bd;if(vn<0){q.vx-=vn*bx/bd;q.vy-=vn*by/bd}
  }
  if(k!==0)return;
  // the skeleton's blade turns round it as a fighter's does, stops on the rival's surface, and cuts when it can
  q.ang+=RG5_LI_BSPIN*q.dir*DT;
  if(!see)return;
  const dep=t=>{const an=q.ang+t,c=dcos(an),sn=dsin(an);return e.r+WEAPON_HALF-distPS(e.x,e.y,q.x+c*q.r,q.y+sn*q.r,q.x+c*(q.r+RG5_LI_BLADE),q.y+sn*(q.r+RG5_LI_BLADE))};
  if(!(dep(0)>0))return;
  const cr=dcos(q.ang)*(e.y-q.y)-dsin(q.ang)*(e.x-q.x),way=cr>0?-1:cr<0?1:-q.dir;
  let lo=0,hi=0;
  for(let t=.05;t<2;t*=2){if(dep(way*t)<=0){hi=t;break}lo=t}
  if(hi){for(let i=0;i<6;i++){const mid=(lo+hi)/2;if(dep(way*mid)<=0)hi=mid;else lo=mid}q.ang+=way*hi}
  if(q.cd>0||!(q.n>0))return;
  q.cd=.85;q.dir=-q.dir;q.n--;q.struck=m.t;
  const ex=e.x-q.x,ey=e.y-q.y,ed=dhyp(ex,ey)||1;
  S.by=0;m.hurt(e,D.dmg*RG5_LI_CUT*(1+.15*f.sig)*f.dmgMul*rage,f);S.by=-1;
  m.shove(e,ex/ed,ey/ed,KICK*.3);
  q.vx=-ex/ed*120;q.vy=-ey/ed*120;                        // it is thrown back by its own blow, and strolls off before it comes again
  q.st=0;q.tt=.7+m.rnd()*.5;q.ha=datan2(-ey,-ex)+(m.rnd()-.5)*1.4;
  if(q.n<=0&&q.life>.9)q.life=.9;                         // its last blow: it falls apart a moment later
}
BEHAVE.lich={
  init(f,m){const S=f.s;S.sv=[];S.bn=[];S.bo=[];S.dead=[];S.t=.7;S.k=(m.rnd()*3)|0;S.cap=3+((f.sig+1)>>1);S.bolt=1.9;S.ids=0;S.cast=-9;S.wl=-9;S.by=-1},
  tick(f,e,m,rage){
    const D=FIGHTERS.lich,S=f.s,V=S.sv,B=S.bn,O=S.bo,G=S.dead;
    while(G.length&&m.t-G[0].t>1.3)G.shift();
    S.bolt-=DT;
    if(S.bolt<=0&&!e.gone){                               // its own bolt, slowly: straight at where the rival is now
      S.bolt=D.cd/f.spdMul;
      const an=f.aim+(m.rnd()-.5)*.2;
      if(O.length>=6)O.shift();
      O.push({x:f.x+dcos(an)*f.r,y:f.y+dsin(an)*f.r,vx:dcos(an)*RG5_LI_BOLT_V,vy:dsin(an)*RG5_LI_BOLT_V,id:m.t});
      m.events.push({k:'shot',x:f.x,y:f.y,i:f.i});
    }
    S.t-=DT;
    if(S.t<=0){if(V.length<S.cap){S.t=RG5_LI_EVERY/(1+.2*f.sig)/f.spdMul;rg5liRaise(f,e,m)}else S.t=.8}
    const W=segs(e),body=!e.gone&&e.hp>0&&!!(BEHAVE[e.key]&&BEHAVE[e.key].touch);
    const cut=(x,y,r)=>{for(const a of W)if(distPS(x,y,a[0],a[1],a[2],a[3])<r+WEAPON_HALF||(a[4]&&distPS(x,y,a[7],a[8],a[9],a[10])<r+a[4]))return true;return false};
    for(let i=V.length-1;i>=0;i--){
      const q=V[i];
      q.life-=DT;
      // Once it is most of the way out of the floor it can be struck. It is tested where it stands now (which is where
      // it was last seen, with the rival's weapon where that was last seen) and again where its own step takes it.
      let how=q.rise<RG5_LI_RISE*.45&&cut(q.x,q.y,q.r)?3:0;
      if(!how){if(q.rise>0)q.rise-=DT;else rg5liWill(f,e,m,q,rage)}
      if(!how&&q.rise<RG5_LI_RISE*.45){
        if(cut(q.x,q.y,q.r))how=3;
        if(!how)for(let j=m.bullets.length-1;j>=0;j--){const b=m.bullets[j];if(b.own!==f.i&&dhyp(b.x-q.x,b.y-q.y)<q.r+4){m.bullets.splice(j,1);how=1;break}}
        if(!how&&q.k!==2){
          for(const u of m.minions)if(u.own!==f.i&&dhyp(u.x-q.x,u.y-q.y)<u.r+q.r){how=1;break}
          if(!how&&body&&dhyp(e.x-q.x,e.y-q.y)<e.r+q.r+.6)how=1;
        }
      }
      if(!how&&q.life<=0)how=2;
      if(how===3){how=1;e.dir=-e.dir;if(e.cd<.3)e.cd=.3}        // the blow that breaks it is a blow spent: the weapon turns back, as it does off a fighter
      if(how){V.splice(i,1);rg5liGone(f,q,m,how===1,e)}
    }
    for(let i=0;i<V.length;i++)for(let j=i+1;j<V.length;j++){   // two skeletons do not stand in one place
      const a=V[i],b=V[j];if(a.k===2||b.k===2||a.rise>0||b.rise>0)continue;
      const dx=b.x-a.x,dy=b.y-a.y,d=dhyp(dx,dy)||.01,ov=a.r+b.r-d;if(ov<=0)continue;
      a.x=rg5clamp(a.x-dx/d*ov/2,a.r,AW-a.r);a.y=rg5clamp(a.y-dy/d*ov/2,a.r,AW-a.r);b.x=rg5clamp(b.x+dx/d*ov/2,b.r,AW-b.r);b.y=rg5clamp(b.y+dy/d*ov/2,b.r,AW-b.r);
    }
    for(let i=B.length-1;i>=0;i--){                       // bones in the air: a wall or a weapon stops one, as it would
      const b=B[i];
      b.x+=b.vx*DT;b.y+=b.vy*DT;b.t+=DT;
      let end=0;
      if(b.x<3||b.x>AW-3||b.y<3||b.y>AW-3)end=1;
      else if(cut(b.x,b.y,RG5_LI_BONE_R))end=2;
      else if(!e.gone&&dhyp(b.x-e.x,b.y-e.y)<e.r+RG5_LI_BONE_R)end=3;
      if(!end)continue;
      B.splice(i,1);
      m.events.push({k:'fx',n:'shards',x:b.x,y:b.y,num:end===3?5:3,col:RG5_LI_BONES,dir:datan2(-b.vy,-b.vx),spread:2.6,lo:30,hi:110,size:1.6,life:.4,i:f.i});
      if(end===2)m.events.push({k:'parry',x:b.x,y:b.y});
      if(end===3){S.by=1;m.hurt(e,D.dmg*RG5_LI_BONE*(1+.15*f.sig)*f.dmgMul*rage,f);S.by=-1}
    }
    for(let i=O.length-1;i>=0;i--){                       // its bolts
      const b=O[i];
      b.x+=b.vx*DT;b.y+=b.vy*DT;
      let end=0;
      if(b.x<0||b.x>AW||b.y<0||b.y>AW)end=1;
      else if(cut(b.x,b.y,RG5_LI_BOLT_R))end=2;
      else if(!e.gone&&dhyp(b.x-e.x,b.y-e.y)<e.r+RG5_LI_BOLT_R)end=3;
      if(!end)continue;
      O.splice(i,1);
      m.events.push({k:'fx',n:'sparks',x:rg5clamp(b.x,0,AW),y:rg5clamp(b.y,0,AW),num:end===3?7:4,col:'#9ff0c4',dir:datan2(-b.vy,-b.vx),spread:2.4,lo:40,hi:150,i:f.i});
      if(end===2)m.events.push({k:'parry',x:b.x,y:b.y});
      if(end===3)m.hurt(e,D.dmg*RG5_LI_BOLT*f.dmgMul*rage,f);
    }
  },
  // what landed says what is heard: a blade, a bone, or the Lich's own bolt
  dealt(f,v,dmg,m){const S=f.s;if(S.by===0)rg5snd(m,f,'rw_li_cut',.85,1,v.x,v.y);else if(S.by===1)rg5snd(m,f,'rw_li_bone',.6,1,v.x,v.y);else rg5snd(m,f,'rw_li_bolthit',.8,1,v.x,v.y)}};
FIGHTERS.lich={...FIGHTERS.lich,sfx:{hit:'',shot:'rw_li_bolt'}};
REWORK.lich={
  idea:'',
  mech:'',
  look:'The Lich now carries a staff: a crooked staff of bone, pointed where its bolts go, with a glint at its head when it raises one of its dead. The three kinds of dead are told apart three ways at once: the skeleton is bone-white with a skull on it and a rusty sword; the bone thrower is violet with crossed bones on it and holds a real bone; the ghost is pale blue, half there and carries nothing (its ragged hem is gone).',
  sound:'Every moment of the Lich and its dead now has a sound of its own to choose. Its rules are unchanged.',
  sounds:[
    {name:'rw_li_bolt',when:'The Lich throws a bolt of cold fire',want:'a cold, hollow whoosh, like wind through a pipe, short'},
    {name:'rw_li_bolthit',when:'The bolt hits the rival',want:'a dull icy thud with a hiss, like a snowball of embers'},
    {name:'rw_li_rise0',when:'A skeleton with a blade climbs out of the floor',want:'stone cracking open and dry bones rattling as they pull themselves up, under a second'},
    {name:'rw_li_rise1',when:'A bone thrower climbs out of the floor',want:'stone cracking and a lighter, quicker rattle of bones'},
    {name:'rw_li_rise2',when:'A ghost rises',want:'a low breathy moan rising out of the ground, soft, a second long, not a scream'},
    {name:'rw_li_cut',when:'A skeleton cuts the rival with its rusty blade',want:'a dull, rusty blade chopping: a blunt metal hack'},
    {name:'rw_li_throw',when:'A bone thrower throws a bone',want:'a short whip of something light thrown hard'},
    {name:'rw_li_bone',when:'A thrown bone hits the rival',want:'a bone knocking on a hard head: a hollow clack'},
    {name:'rw_li_chill',when:'A ghost passes through the rival and chills it',want:'a cold shiver: a breathy whisper with a faint crackle of frost'},
    {name:'rw_li_break',when:'The rival strikes down a skeleton or a bone thrower',want:'a pile of dry bones scattering across a stone floor'},
    {name:'rw_li_fade',when:'The rival strikes down a ghost',want:'a short breath snuffed out, like a candle blown'},
    {name:'rw_li_spent',when:'One of the dead is worn out and falls apart',want:'a few bones dropping quietly to the floor'}],
  needs:['A bone thrower emblem was added (crossed bones); the crack in the floor that the dead climb out of is still drawn in code.'],
  weak:'The dead are small (as in the game: their size is part of the rules, which were not to change), so the emblems on them are hard to read on a phone; colour and what each carries do most of the telling apart. Twelve sound moments is a lot to choose.'};
// ---------- art ----------
// Drawn the way the game's fighters are: the ball and its emblem are the game's; weapons and parts are the pictures in
// art/weapons through ART; fire is the engine's real fire (FX.flame), never a flat shape, and there is no smoke; light
// is flat, hard-edged, white or gold; nothing marks an area with a ring or a dotted line, and nothing that flies has a
// streak behind it. Everything draws with g, the page's current context. Nothing here writes to a fighter or to the
// match (but for the standing-down hooks at the end, which only put away what a class keeps, as the game's do).
// ART does not exist when this file loads in the tests: it is asked for from the hooks, never while loading.
const RG5_TAU=6.2832;
let rg5set=false;
function rg5art(){
  if(rg5set)return true;
  try{if(typeof ART==='undefined'||!ART||!ART.ok)return false}catch(err){return false}
  rg5set=true;
  try{
    if(ART.register){
      ART.register('trident2',[194,126]);ART.register('wstaff',[206,82,150,9,8]);
      // baked for this pack with tools/bake (the models and their licences are in the notes): a torch and a crooked staff
      // (held), a bronze brazier seen from above (one frame), an egg and a bone (lit for eight directions)
      ART.register('rg5torch',[194,64]);ART.register('rg5staff',[194,92]);ART.register('rg5brazier',[73,60,64,38.4,1]);ART.register('rg5egg',[82,64,72,43.2,8]);ART.register('rg5bone',[55,18,48,28.8,8]);ART.register('rg5hammer',[194,164]);
    }
    // which picture each arm is. These are the names the game already gives the four that had arms (so the game's own
    // version of them, on the same page with ?old=1, is drawn as before); the Prometheus had no arm until now.
    // (The Paladin's gilded hammer is a new picture: it is named from his own drawing, below, which only runs for this version.)
    if(ART.HELD){ART.HELD.angel='sword4';ART.HELD.demon='trident2';ART.HELD.reaper='scythe';ART.HELD.prometheus=RG5_PM_TORCH}
    if(ART.use){ART.use('priest',['wstaff']);ART.use('angel',['horn','sword4','spine']);ART.use('lich',['sword1','rg5bone',RG5_LI_STAFF]);ART.use('prometheus',[RG5_PM_BOWL,RG5_PM_TORCH]);ART.use('demon',['trident2']);ART.use('phoenix',['rg5egg']);ART.use('paladin',['rg5hammer'])}
  }catch(err){}
  return true;
}
const RG5_PM_TORCH='rg5torch',RG5_PM_BOWL='rg5brazier',RG5_PM_BOWL_L=26,RG5_LI_STAFF='rg5staff',RG5_LI_STAFF_L=25,RG5_LI_STAFF_HEAD=.86;
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('DOMContentLoaded',rg5art);
const rg5now=()=>typeof NOW==='number'?NOW:0;
const rg5hash=(i,k)=>{const v=Math.sin(i*127.1+k*311.7)*43758.5453;return v-Math.floor(v)};
const rg5foe=(f,m)=>m&&m.f?m.f[1-f.i]:null;
const rg5ease=u=>{u=u<0?0:u>1?1:u;return u*u*(3-2*u)};
function rg5pic(name){return rg5art()?ART.strip(name):null}
// real fire: one frame of the engine's film of a fireball (phase 0 a white-hot spark, .25 a young ball, 1 dark tatters).
// false until the film is ready
function rg5flame(x,y,r,ph,rot,tint){return typeof FX!=='undefined'&&!!FX.flame&&FX.flame(g,x,y,r,ph<0?0:ph>.97?.97:ph,rot,tint)}
// how much of its square the film fills at a phase, so a fire can be asked for by how far its flames really reach
const rg5fill=ph=>.91*(.26+.74*(1-Math.pow(1-ph,2.4)));
function rg5ball(x,y,v,ph,rot,tint){return rg5flame(x,y,v/rg5fill(ph),ph,rot,tint)}
// A fire: one young frame (its middle is the white-hot heart) with older, smaller, more tattered frames drawn first,
// behind and above it: the tongues, which lean and lick up the screen as flame does. r: how far the body of the fire
// reaches from (x,y); seed keeps two fires from flickering together; tall stretches the tongues; n: how many tongues.
function rg5fire(x,y,r,seed,tall,n,tint){
  const t=rg5now(),T=tall||1;
  if(!rg5flame(-9999,-9999,1,.5,0,tint))return false;
  for(let k=n||4;k>=1;k--){
    const sw=Math.sin(t*(5.3+k*1.1)+seed+k*1.9)*r*.1*k,ph=.4+.065*k+.04*Math.sin(t*(8+2*k)+seed*1.3+k);
    rg5ball(x+sw,y-r*(.1+.43*k)*T,r*(1.02-.19*k),ph,seed+k*2.3+Math.floor(t*7+k*.4+seed)*2.1,tint);
  }
  rg5ball(x,y,r,.25+.05*Math.sin(t*12+seed),seed+Math.floor(t*8+seed)*2.1,tint);
  return true;
}
// A fire standing on the floor at (x,y), r wide at its foot and about three times that tall. dim (0 to 1) ages every
// frame: a fire that is burning out goes to dark tatters before it goes.
function rg5tall(x,y,v,ph,rot,sx,sy){g.save();g.translate(x,y);g.scale(sx,sy);const ok=rg5ball(0,0,v,ph,rot);g.restore();return ok}
function rg5blaze(x,y,r,seed,dim){
  if(!rg5flame(-9999,-9999,1,.5))return false;
  const t=rg5now(),d=dim||0,s1=Math.sin(t*6.1+seed)*r*.2,s2=Math.sin(t*8.3+seed*1.7)*r*.34,fl=.04*Math.sin(t*11+seed*2.3);
  rg5tall(x+s2,y-r*2.35,r*.5,Math.min(.95,.62+fl+.3*d),seed*2.1+Math.floor(t*7+seed)*2.1,.6,1.5);
  rg5tall(x+s1,y-r*1.45,r*.76,Math.min(.93,.46+fl+.36*d),seed*1.3+Math.floor(t*8+seed)*2.1,.7,1.45);
  rg5tall(x,y-r*.55,r,Math.min(.9,.27+fl+.45*d),seed+Math.floor(t*9+seed)*2.1,.86,1.22);
  return true;
}
// a four-pointed glint, the game's one kind of light
function rg5star(x,y,r){
  const w=r*.17;
  g.beginPath();g.moveTo(x,y-r);g.lineTo(x+w,y-w);g.lineTo(x+r,y);g.lineTo(x+w,y+w);g.lineTo(x,y+r);g.lineTo(x-w,y+w);g.lineTo(x-r,y);g.lineTo(x-w,y-w);g.closePath();g.fill();
}
// where on an arm (the first that is not an upgrade's extra blade) a point lies: along and across as shares of its length
function rg5onArm(f,along,across){
  for(const A of f.arms){
    if(A.extra)continue;
    const an=f.ang*A.rate+A.a,c=Math.cos(an),s=Math.sin(an),u=f.r+A.l*along,w=A.l*across;
    return [f.x+c*u-s*w,f.y+s*u+c*w,an];
  }
  return null;
}
// Light washing over a ball that is being mended: two flat pale bands that sweep up across it, cut off at its edge, and
// three glints that rise off it. p runs from 0 (it has just begun) to 1. c1, c2: the band and its bright middle.
function rg5wash(x,y,r,p,c1,c2){
  if(!(p>0&&p<1))return;
  const al=g.globalAlpha,k=Math.min(1,p*6,(1-p)*3.5),yy=y+r*(1.35-2.9*p),h=r*.62;
  g.save();g.beginPath();g.arc(x,y,r*.985,0,RG5_TAU);g.clip();
  g.globalAlpha=al*k*.62;g.fillStyle=c1||'#ffeeb0';
  g.beginPath();g.moveTo(x-r-2,yy+r*.34);g.lineTo(x+r+2,yy-r*.34);g.lineTo(x+r+2,yy-r*.34+h);g.lineTo(x-r-2,yy+r*.34+h);g.closePath();g.fill();
  g.globalAlpha=al*k*.85;g.fillStyle=c2||'#ffffff';
  g.beginPath();g.moveTo(x-r-2,yy+r*.34+h*.3);g.lineTo(x+r+2,yy-r*.34+h*.3);g.lineTo(x+r+2,yy-r*.34+h*.56);g.lineTo(x-r-2,yy+r*.34+h*.56);g.closePath();g.fill();
  g.restore();
  g.globalAlpha=al*k;g.fillStyle=c2||'#ffffff';
  for(let j=0;j<3;j++){const a=-2.3+j*.75;rg5star(x+Math.cos(a)*r*1.02,y+Math.sin(a)*r*1.02-r*.5*p,(2.2+1.2*(j%2))*(1-.5*p))}
  g.globalAlpha=al;
}
// a small hard chip (a coal, a bit of shell): a four-sided flake with its own tilt
function rg5chip(x,y,z,rot){const c=Math.cos(rot),s=Math.sin(rot);g.beginPath();g.moveTo(x+c*z,y+s*z*.8);g.lineTo(x-s*z*.55,y+c*z*.45);g.lineTo(x-c*z*.8,y-s*z*.65);g.lineTo(x+s*z*.4,y-c*z*.5);g.closePath();g.fill()}

// ----- Demon: the trident is the game's picture. Fire catches on its tines before a throw. Thrown, it is the same
// picture in the air; landed, it stands point down in the floor, leaning back the way it came, in a real fire as wide
// as the fire burns. Without it nothing is added to his ball: his claws show as three gashes on the rival when they land. -----
LOOKS.demon={
  under(f,m){
    rg5art();
    const S=f.s,T=S.st;
    if(!T)return;
    const al=g.globalAlpha,P=rg5pic('trident2'),L=T.L*.86,c=Math.cos(T.an),s=Math.sin(T.an);
    if(P){ART.drawAt(g,P,T.x-c*L,T.y-s*L,T.an,L,al,{lift:7});resetInk(al)}
    else{g.strokeStyle='#8a8f98';g.lineWidth=2;g.beginPath();g.moveTo(T.x-c*L,T.y-s*L);g.lineTo(T.x,T.y);g.stroke()}
  },
  over(f,m){                                              // the wind-up: fire catches on the tines and grows
    const S=f.s;
    if(f.gone||!S.has||!(S.lit>0))return;
    const p=rg5onArm(f,.86,0);if(!p)return;
    const k=rg5ease(S.lit/.4);
    rg5fire(p[0],p[1]-1,2.6+4.2*k,f.i*3.1+2,1.15,3);
  },
  top(f,m){
    const S=f.s,e=rg5foe(f,m),al=g.globalAlpha,q=S.fly,T=S.st,t=m.t;
    if(T){                                                // the fire it stands in: as wide as it burns
      // (it burns down over its last second standing, before the trident tears free)
      const grow=Math.min(1,(t-T.t)/.18+.25),w=(1+.12*f.sig)*grow*Math.max(.3,Math.min(1,RG5_DM_STAND-(t-T.t)));
      rg5fire(T.x-10*w,T.y+1,4.6*w,T.id*7+1.3,1.3,3);
      rg5fire(T.x+10*w,T.y+2,5*w,T.id*7+2.9,1.3,3);
      rg5fire(T.x,T.y+1,9.5*w,T.id*7+4.1,1.3,4);
    }
    if(q){
      const P=rg5pic('trident2');
      if(P){ART.drawAt(g,P,q.x-q.c*q.L,q.y-q.s*q.L,q.an,q.L,al,{lift:12});resetInk(al)}
      else{g.strokeStyle='#8a8f98';g.lineWidth=2;g.beginPath();g.moveTo(q.x-q.c*q.L,q.y-q.s*q.L);g.lineTo(q.x,q.y);g.stroke()}
      rg5fire(q.x-q.c*q.L*.14,q.y-q.s*q.L*.14-1,6,7.7,1.1,3);
    }
    const B=S.back;
    if(B){                                                // on its way back to his hand, shaft first
      const P=rg5pic('trident2');
      if(P){ART.drawAt(g,P,B.x,B.y,B.an,B.L,al,{lift:12});resetInk(al)}
      else{g.strokeStyle='#8a8f98';g.lineWidth=2;g.beginPath();g.moveTo(B.x,B.y);g.lineTo(B.x+Math.cos(B.an)*B.L,B.y+Math.sin(B.an)*B.L);g.stroke()}
    }
    const age=t-S.claw;
    if(e&&!e.gone&&e.hp>0&&age>=0&&age<.42){              // his claws: three gashes on the rival where they raked it
      const u=age/.42,a=S.ca,c=Math.cos(a),s=Math.sin(a),sc=e.r/22,cx=e.x+c*e.r*.42,cy=e.y+s*e.r*.42,open=rg5ease(u/.2),fade=1-rg5ease((u-.55)/.45);
      // they run across the way he came at it, slanted
      const dx=-s*.86+c*.5,dy=c*.86+s*.5,dl=Math.hypot(dx,dy)||1,ux=dx/dl,uy=dy/dl,px=-uy,py=ux,len=e.r*.62*open;
      g.save();g.beginPath();g.arc(e.x,e.y,e.r*.99,0,RG5_TAU);g.clip();
      g.globalAlpha=al*fade;
      for(let k=-1;k<2;k++){
        const ox=cx+px*k*4.6*sc,oy=cy+py*k*4.6*sc,l=len*(k?0.86:1),w=1.9*sc;
        g.fillStyle='#3a0509';g.beginPath();g.moveTo(ox-ux*l,oy-uy*l);g.lineTo(ox+px*w,oy+py*w);g.lineTo(ox+ux*l,oy+uy*l);g.lineTo(ox-px*w,oy-py*w);g.closePath();g.fill();
        g.fillStyle='#e23a3a';g.beginPath();g.moveTo(ox-ux*l*.8,oy-uy*l*.8);g.lineTo(ox+px*w*.45,oy+py*w*.45);g.lineTo(ox+ux*l*.8,oy+uy*l*.8);g.lineTo(ox-px*w*.45,oy-py*w*.45);g.closePath();g.fill();
      }
      g.restore();
    }
    g.globalAlpha=al;
  },
  amb(f,e,m,dt){                                           // sparks rising off the standing fire
    const S=f.s,T=S&&S.st;if(!T||typeof FX==='undefined'||!FX.due||!FX.embers)return;
    for(let n=FX.due(f.i,'rg5dm',5,dt);n>0;n--)FX.embers(T.x+(Math.random()-.5)*18,T.y-4-Math.random()*8,1,Math.random()<.5?'#ffd54a':'#f0762a',{life:.5,lo:5,hi:26});
  }};

// ----- Reaper: the scythe is the game's picture, half as long again; how it moves is the wind-up. A soul is a small
// pale flame that hangs where the rival was cut and then goes to the Reaper. -----
function rg5soul(x,y,r,seed){
  const t=rg5now();
  if(!rg5fire(x,y,r,seed,1.35,2,'#6fb8f2')){g.fillStyle='#bfe2ff';rg5star(x,y,r);return}
  rg5ball(x,y+.3,r*.62,.16+.05*Math.sin(t*9+seed),Math.floor(t*8+seed)*1.7,'#f4fbff');
}
LOOKS.reaper={
  under(){rg5art()},
  over(f,m){                                              // a soul taken: pale light runs up over him
    const S=f.s;
    if(f.gone)return;
    rg5wash(f.x,f.y,f.r,(m.t-S.took)/.45,'#bfe2ff','#f2faff');
  },
  top(f,m){
    const S=f.s,al=g.globalAlpha,t=m.t,now=rg5now();
    for(const q of S.so){
      const grow=rg5ease(q.t/.22),bob=Math.sin(now*4+q.id*2.1)*1.2,fade=Math.min(1,(8-q.t)/.6);
      g.globalAlpha=al*fade;
      rg5soul(q.x,q.y-3+bob,6.4*grow,q.id*5.7+1);
    }
    for(const d of S.lost){                                // one the rival took back: it thins upward and is gone
      const u=(t-d.t)/.35;if(!(u>=0&&u<1))continue;
      g.globalAlpha=al*(1-u);
      rg5soul(d.x,d.y-3-9*u,6.4*(1-.6*u),d.id*5.7+1);
    }
    g.globalAlpha=al;
  }};

// ----- Angel: a sword of pale gold (the game's slim sword, washed with gold, a glint running up it), and wings that
// are only there to beat: five long feathers a side (the game's pale horn picture, which is that shape) that unfold
// behind her ball, sweep back, and are thrown forward at the rival as the darts leave. A dart is a white quill. -----
// u: how far through the beat (0 to 1). Returns [how far unfolded, where in the stroke (-1 back, 1 forward)].
function rg5anPose(u){
  const u0=RG5_AN_LOOSE/RG5_AN_BEAT,open=Math.min(rg5ease(u/(u0*.7)),1-rg5ease((u-.72)/.28));
  const beat=u<u0-.05?-rg5ease(u/(u0-.05)):u<u0+.12?-1+2*rg5ease((u-u0+.05)/.17):1-rg5ease((u-u0-.12)/(1-u0-.12));
  return [open,beat];
}
function rg5wings(x,y,r,open,beat,rot){
  const T=rg5pic('horn');if(!T)return false;
  const al=g.globalAlpha,b=r*.72,L=(r*(1+.3*open)+8)*(.4+.6*open)*(1-.06*Math.max(0,beat)),a0=-.62-.2*open-beat*(.05+.2*open),gap=.3+.06*open-beat*.035*open,tr=rot||0;
  for(let s=-1;s<2;s+=2)for(let k=4;k>=0;k--){
    const a=a0+k*gap,sh=-.5+.12*k,an=(s>0?a:Math.PI-a)+tr,sa=(s>0?sh:Math.PI-sh)+tr,len=L*(1-.12*k);
    ART.drawAt(g,T,x+Math.cos(sa)*b,y+Math.sin(sa)*b,an,len,al,{flip:s>0,lift:3+5*open,wide:1.15});
  }
  resetInk(al);
  return true;
}
LOOKS.angel={
  under(){rg5art()},
  back(f){
    const S=f.s;
    if(f.gone||!(S.b>0))return;
    const P=rg5anPose(S.b/RG5_AN_BEAT),al=g.globalAlpha;
    g.globalAlpha=al*Math.min(1,P[0]*2.2);
    rg5wings(f.x,f.y,f.r,P[0],P[1],S.ba+1.5708);
    g.globalAlpha=al;
  },
  over(f,m){                                              // the sword of light
    if(f.gone)return;
    const T=rg5pic('sword4'),al=g.globalAlpha,t=rg5now();
    for(const A of f.arms){
      if(A.extra)continue;
      const an=f.ang*A.rate+A.a,c=Math.cos(an),s=Math.sin(an),r=f.r;
      if(T){ART.drawAt(g,T,f.x+c*r*.9,f.y+s*r*.9,an,A.l+r*.1,al*.62,{flat:true,cut:f,tint:'#ffd24a'});resetInk(al)}
      const u=(t*.8+f.i*.37)%1,d=r+A.l*(.22+.74*u),k=Math.sin(u*Math.PI);
      g.globalAlpha=al*k;g.fillStyle='#ffffff';rg5star(f.x+c*d,f.y+s*d,1.6+2.6*k);
      g.globalAlpha=al;
    }
  },
  top(f,m){
    const S=f.s,al=g.globalAlpha,T=rg5pic('spine');
    for(const q of S.d){
      const c=Math.cos(q.an),s=Math.sin(q.an),L=12*Math.min(1,q.t/.05+.4);
      if(T)ART.drawAt(g,T,q.x-c*L,q.y-s*L,q.an,L,al,{lift:5,wide:1.7,snap:true});
      else{g.fillStyle='#ffffff';g.beginPath();g.moveTo(q.x,q.y);g.lineTo(q.x-c*L-s*1.3,q.y-s*L+c*1.3);g.lineTo(q.x-c*L+s*1.3,q.y-s*L-c*1.3);g.closePath();g.fill()}
    }
    resetInk(al);
  }};

// ----- Phoenix: a small real fire burning on its ball; its shots are small balls of the same fire. Beaten, it is an
// egg standing in a nest of embers (live coals, more of them alight as hatching nears, with small real flames among
// them that grow). The knocks show on the egg as cracks: one, then two and a chip gone. Near its time the egg rocks. -----
function rg5egg(x,y,w,h,kn,seed,tilt){
  const al=g.globalAlpha,T=rg5pic('rg5egg');
  g.save();g.translate(x,y);g.rotate(tilt||0);
  if(T){ART.drawAt(g,T,0,0,-1.5708,h*2,al,{flat:true});resetInk(al)}
  else{
    // until its picture has arrived: a plain pale egg, lit from the top left like everything here
    g.fillStyle='#8a5a22';g.beginPath();g.ellipse(0,0,w,h,0,0,RG5_TAU);g.fill();
    g.fillStyle='#e9c98a';g.beginPath();g.ellipse(-w*.05,-h*.04,w*.93,h*.94,0,0,RG5_TAU);g.fill();
    g.fillStyle='#f7e6bd';g.beginPath();g.ellipse(-w*.2,-h*.2,w*.62,h*.66,0,0,RG5_TAU);g.fill();
    g.fillStyle='#fff8e6';g.beginPath();g.ellipse(-w*.36,-h*.42,w*.2,h*.24,-.5,0,RG5_TAU);g.fill();
  }
  // the cracks: jagged dark lines down from the crown, one for each knock it has taken; with the second, a chip is gone
  g.lineCap='round';g.lineJoin='round';
  for(let c=0;c<kn&&c<2;c++){
    const sx=(c?.34:-.28)*w,dir=c?1:-1;
    g.beginPath();g.moveTo(sx,-h*.86);
    let px=sx,py=-h*.86;
    for(let k=1;k<=5;k++){px+=dir*w*(k%2?.2:-.13)*(.7+.6*rg5hash(k,seed+c*7));py+=h*.3*(.7+.5*rg5hash(k+9,seed+c*5));g.lineTo(px,py)}
    g.strokeStyle='#2a1808';g.lineWidth=1.5;g.stroke();
    g.strokeStyle='#ff9a3a';g.lineWidth=.5;g.stroke();    // the fire inside shows through
  }
  if(kn>=2){g.fillStyle='#2a1808';g.beginPath();g.moveTo(-w*.12,-h*.97);g.lineTo(w*.2,-h*.7);g.lineTo(-w*.06,-h*.52);g.lineTo(-w*.3,-h*.72);g.closePath();g.fill();g.fillStyle='#ff8a2a';g.beginPath();g.moveTo(-w*.08,-h*.86);g.lineTo(w*.1,-h*.71);g.lineTo(-w*.06,-h*.62);g.lineTo(-w*.2,-h*.73);g.closePath();g.fill()}
  g.restore();g.globalAlpha=al;
}
LOOKS.phoenix={
  under(f,m){
    rg5art();
    const S=f.s;
    if(S.egg!==1)return;
    // the nest: live coals lying round the egg, a low uneven heap wider than it is deep
    const al=g.globalAlpha,t=rg5now(),p=Math.max(0,Math.min(1,1-S.h/S.hMax)),x=S.ax,y=S.ay+f.r*.55,W=f.r*1.75,sd=(S.at*37)%50,fall=rg5ease((m.t-S.at)/.3);
    g.globalAlpha=al*.45*fall;g.fillStyle='#000000';g.beginPath();g.ellipse(x+1.5,y+2,W*.98,W*.5,0,0,RG5_TAU);g.fill();
    for(let k=0;k<34;k++){
      const a=rg5hash(k,sd)*RG5_TAU,d=W*(.42+.58*rg5hash(k,sd+1)),cx=x+Math.cos(a)*d,cy=y+Math.sin(a)*d*.48,z=1.7+2*rg5hash(k,sd+2),rot=rg5hash(k,sd+3)*RG5_TAU;
      const lit=.5+.5*Math.sin(t*(2+.7*(k%5))+k*1.9),on=Math.max(0,Math.min(1,(.25+.75*p)*1.5-.75*(1-lit)));
      g.globalAlpha=al*fall;g.fillStyle=k%3?'#2a2422':'#3b3330';rg5chip(cx,cy,z,rot);
      if(on>.05){g.globalAlpha=al*fall*on;g.fillStyle='#c93a16';rg5chip(cx-.2,cy-.3,z*.72,rot);g.fillStyle=lit>.6?'#ffd257':'#ff8a2a';rg5chip(cx-.3,cy-.5,z*.38,rot)}
    }
    g.globalAlpha=al;
  },
  back(f){                                                // alive: a small fire burning on its crown
    const S=f.s;
    if(f.gone||S.egg)return;
    const r=f.r,sd=f.i*5.3;
    rg5fire(f.x-r*.5,f.y-r*.86,r*.2,sd+1,1.25,3);
    rg5fire(f.x+r*.5,f.y-r*.86,r*.2,sd+2.2,1.25,3);
    rg5fire(f.x,f.y-r*1.02,r*.27,sd+3.1,1.35,3);
  },
  over(f,m){
    const S=f.s,al=g.globalAlpha,t=rg5now();
    if(S.egg===1){
      const p=Math.max(0,Math.min(1,1-S.h/S.hMax)),r=f.r,sd=(S.at*37)%50,since=m.t-S.kt;
      // near its time it rocks; a knock jolts it
      const rock=(p>.55?Math.sin(t*(9+8*p))*.16*rg5ease((p-.55)/.45):0)+(since>=0&&since<.25?Math.sin(since*50)*.2*(1-since/.25):0);
      // flames among the coals behind it, then the egg, then flames in front: small at first, a standing fire at the end
      const q=.25+.75*p*p;
      rg5fire(S.ax-r*1.05,S.ay+r*.5,r*.26*q+1,sd+1,1.3,3);rg5fire(S.ax+r*1.1,S.ay+r*.42,r*.24*q+1,sd+2,1.3,3);
      rg5egg(S.ax,S.ay-r*.14,r*1.1,r*1.43,S.kn,sd,rock);
      rg5fire(S.ax-r*.45,S.ay+r*1.15,r*.2*q+.8,sd+3,1.2,3);rg5fire(S.ax+r*.55,S.ay+r*1.2,r*.22*q+.8,sd+4,1.2,3);
      g.globalAlpha=al;
      return;
    }
    const age=m.t-S.re;                                    // risen: fire still standing on it for a moment
    if(f.gone||!(age>=0&&age<.9))return;
    const u=age/.9,sd=(S.reS||S.re)*7;
    for(let k=0;k<8;k++){
      const h=rg5hash(k,sd),h2=rg5hash(k,sd+3),a=h*RG5_TAU,d=f.r*(.25+.7*h2),ph=.34+(.5+.3*h)*u;
      if(ph>.96)continue;
      rg5flame(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d-f.r*(.3+.9*h2)*u,f.r*(.4+.5*h)*(1-.25*u),ph,k*1.9+Math.floor(m.t*8+k)*2.1);
    }
    g.globalAlpha=al;
  },
  top(f,m){
    const S=f.s,e=rg5foe(f,m),al=g.globalAlpha,t=m.t;
    for(const q of S.fb)rg5fire(q.x,q.y,RG5_PH_BR*1.2*Math.min(1,q.t/.08+.5),q.id*17+3,1.05,3);
    const age=t-S.lit;                                     // what it has burnt burns for a moment: a small fire on the rival
    if(e&&!e.gone&&e.hp>0&&age>=0&&age<.6){
      const u=age/.6,c=Math.cos(S.la),s=Math.sin(S.la);
      rg5fire(e.x+c*e.r*.6,e.y+s*e.r*.6,e.r*.3*(1-u*u),S.lit*7+1,1.3,3);
    }
    g.globalAlpha=al;
  },
  amb(f,e,m,dt){                                           // sparks off the nest as it wakes
    const S=f.s;if(!S||S.egg!==1||typeof FX==='undefined'||!FX.due||!FX.embers)return;
    const p=1-S.h/S.hMax;
    for(let n=FX.due(f.i,'rg5ph',2+12*p*p,dt);n>0;n--)FX.embers(S.ax+(Math.random()-.5)*f.r*3,S.ay+f.r*.5+(Math.random()-.5)*f.r,1,Math.random()<.5?'#ffd54a':'#f0762a',{life:.6,lo:6,hi:26});
  }};

// ----- Paladin: a gilded warhammer (the model of the game's hammer, baked again in gold). Three lights across its head: a dark socket until it is lit, a gold
// and white glint once it is. The smite is a pillar of light from the top wall down onto the rival, as wide as the
// rival: flat bands with hard edges, gold round white. The mending is the same light washing up over his own ball. -----
function rg5pillar(x,y,p,w){
  if(!(p>0))return;
  const al=g.globalAlpha,k=Math.min(1,p*3),o=w*(.35+.65*Math.min(1,p*1.6)),ft=o*.55;
  for(const B of [['#e0a92e',1,.8],['#f6d266',.72,.92],['#fffbe6',.4,1]]){
    const q=o*B[1];
    g.globalAlpha=al*k*B[2];g.fillStyle=B[0];
    g.beginPath();g.moveTo(x-q*.82,-4);g.lineTo(x+q*.82,-4);g.lineTo(x+q,y-ft*B[1]);g.lineTo(x+q*.5,y+ft*B[1]);g.lineTo(x-q*.5,y+ft*B[1]);g.lineTo(x-q,y-ft*B[1]);g.closePath();g.fill();
  }
  g.globalAlpha=al*k;g.fillStyle='#ffffff';
  rg5star(x,y,w*(.5+.9*p));
  g.globalAlpha=al;
}
LOOKS.paladin={
  under(){if(rg5art()&&ART.HELD&&ART.HELD.paladin!=='rg5hammer')ART.HELD.paladin='rg5hammer'},      // his warhammer: the Blacksmith's model, gilded
  over(f,m){
    const S=f.s,al=g.globalAlpha,t=rg5now();
    if(f.gone)return;
    rg5wash(f.x,f.y,f.r,(m.t-S.mend)/.5);
    for(let k=0;k<3;k++){                                 // the three lights, across the head of the hammer
      const p=rg5onArm(f,.873,(k-1)*.2);if(!p)return;
      const on=k<S.n,fresh=on&&k===S.n-1?Math.max(0,1-(m.t-S.lit)/.3):0;
      if(on){
        g.fillStyle='#f2b830';rg5star(p[0],p[1],3.5+3.5*fresh+.3*Math.sin(t*7+k*2));
        g.fillStyle='#ffffff';rg5star(p[0],p[1],2.1+2.4*fresh);
      }else{g.fillStyle='#1d2126';g.beginPath();g.moveTo(p[0],p[1]-1.5);g.lineTo(p[0]+1.5,p[1]);g.lineTo(p[0],p[1]+1.5);g.lineTo(p[0]-1.5,p[1]);g.closePath();g.fill()}
    }
    g.globalAlpha=al;
  },
  top(f,m){
    const S=f.s,age=m.t-S.at,e=rg5foe(f,m);
    if(!(age>=0&&age<.5))return;
    // it stays on the rival as the blow throws it back
    const on=e&&!e.gone&&e.hp>0,x=on?e.x:S.x,y=on?e.y:S.y,w=on?e.r:22;
    rg5pillar(x,y,1-age/.5,w*1.05);
  }};

// ----- Prometheus: a torch (a short club with real fire on its end) and braziers: an iron bowl on three feet with a
// real fire standing in it. Before a gout the fire flares up; the gout is a jet of the same fire from the bowl to its
// head. Kicked over, the bowl slides off and its coals spill and go dark. -----
// hot: how alight the coals in it are (0 = out)
function rg5bowl(x,y,al,rot,hot,seed){
  const T=rg5pic(RG5_PM_BOWL),a=g.globalAlpha,t=rg5now();
  if(T){
    g.globalAlpha=a*al;g.fillStyle='#17120f';g.beginPath();g.arc(x,y,RG5_PM_R*.74,0,RG5_TAU);g.fill();      // the dark inside of the bowl, and the coals in it
    for(let k=0;k<7;k++){
      const an=k*2.4+seed,d=RG5_PM_R*(k?.42:0),cx=x+Math.cos(an)*d,cy=y+Math.sin(an)*d,lit=.5+.5*Math.sin(t*(3+k)+k*1.7+seed);
      g.fillStyle='#2a2220';rg5chip(cx,cy,2.1,an);
      if(hot>0){g.globalAlpha=a*al*hot*(.55+.45*lit);g.fillStyle=lit>.55?'#ffb03a':'#e0521c';rg5chip(cx-.2,cy-.2,1.4,an);g.globalAlpha=a*al}
    }
    ART.drawAt(g,T,x,y,rot||0,RG5_PM_BOWL_L,a*al,{lift:1.8});resetInk(a);return;
  }
  g.globalAlpha=a*al;g.fillStyle='#2b2f35';g.beginPath();g.ellipse(x,y,RG5_PM_R,RG5_PM_R*.8,0,0,RG5_TAU);g.fill();g.globalAlpha=a;
}
LOOKS.prometheus={
  under(f,m){
    rg5art();
    const S=f.s,al=g.globalAlpha,t=m.t;
    for(const d of S.dead){                                // one kicked over: the bowl slides off and stops, its coals spilt the way it went
      const age=t-d.t,u=Math.min(1,age/.4),sl=1-(1-u)*(1-u),fade=Math.min(1,Math.max(0,(1.6-age)/.5)),bx=d.x+d.dx*13*sl,by=d.y+d.dy*13*sl;
      if(!(fade>0))continue;
      g.globalAlpha=al*fade;
      for(let k=0;k<8;k++){
        const h=rg5hash(k,d.id+2),h2=rg5hash(k,d.id+9),a=Math.atan2(d.dy,d.dx)+(h-.5)*1.7,far=(8+22*h2)*sl,cx=d.x+Math.cos(a)*far,cy=d.y+Math.sin(a)*far,hot=Math.max(0,1-age/(.5+.9*h));
        g.fillStyle='#2a2422';rg5chip(cx,cy,1.5+1.4*h,h2*6);
        if(hot>.05){g.globalAlpha=al*fade*hot;g.fillStyle='#ff8a2a';rg5chip(cx-.2,cy-.3,(1.5+1.4*h)*.55,h2*6);g.globalAlpha=al*fade}
      }
      rg5bowl(bx,by,fade,sl*2.2*(d.id%2?1:-1),0,d.id);
    }
    g.globalAlpha=al;
    for(const q of S.br){
      const born=Math.min(1,(t-q.born)/.25),left=Math.min(1,q.life/1.2),fl=q.pre>0?1+.9*rg5ease(1-q.pre/RG5_PM_FLARE):1+.9*Math.max(0,1-(t-q.shot)/.3);
      rg5bowl(q.x,q.y,born,0,left,q.id);
      rg5blaze(q.x,q.y+2.5,5.6*born*fl*(.45+.55*left),q.id*9.1+2,1-left);
    }
    g.globalAlpha=al;
  },
  over(f,m){                                              // the torch's fire
    if(f.gone)return;
    const p=rg5onArm(f,.9,0);if(!p)return;
    const S=f.s,hot=Math.max(0,1-(m.t-(S.lit||-9))/.3);
    rg5fire(p[0],p[1]-1.5,4.4+2.4*hot,f.i*3.7+1,1.25,4);
  },
  top(f,m){
    const S=f.s,al=g.globalAlpha;
    for(const q of S.g){                                   // a gout: a jet of fire from the bowl to its head, hottest and biggest at the head
      // (each frame of the fire is drawn long, along the jet, and they overlap: one tongue of flame, not a row of balls)
      const sd=q.id*3.3,n=7,tk=Math.floor(rg5now()*14);
      for(let k=0;k<n;k++){
        const u=(k+.6)/n,x=q.ox+(q.x-q.ox)*u,y=q.oy+(q.y-q.oy)*u,ph=.22+.46*(1-u)+.25*(q.t/RG5_PM_GLIFE)*(1-u);
        g.save();g.translate(x,y-1);g.rotate(q.an);g.scale(1.9,.8);
        rg5ball(0,0,2.6+4.4*u,Math.min(.93,ph),(k%2?3.1416:0)+((tk+k)%3)*.4);
        g.restore();
      }
    }
    g.globalAlpha=al;
  },
  amb(f,e,m,dt){                                           // sparks rising off the braziers
    const S=f.s,B=S&&S.br;if(!B||!B.length||typeof FX==='undefined'||!FX.due||!FX.embers)return;
    for(let n=FX.due(f.i,'rg5pm',1.5*B.length,dt);n>0;n--){const q=B[(Math.random()*B.length)|0];FX.embers(q.x+(Math.random()-.5)*6,q.y-6,1,Math.random()<.5?'#ffd54a':'#f0762a',{life:.5,lo:5,hi:24})}
  }};

// ----- Priest: the staff is the Witch's, its crystal left blue (the owner's choice), carried along his arm. Light
// gathers on the crystal before a ray leaves. A ray is a lance of light: a long flat diamond with a glint at its
// middle and nothing behind it. It is gold while it will burn and green once it will mend; when a green one reaches
// him, pale green light washes up over his ball. -----
const RG5_PR_TIP=1.267;
function rg5staff(f){
  const T=rg5pic('wstaff');if(!T)return;
  const al=g.globalAlpha,r=f.r;
  for(const A of f.arms){
    if(A.extra)continue;
    const an=f.ang*A.rate+A.a,c=Math.cos(an),s=Math.sin(an),x=f.x+c*r*.86,y=f.y+s*r*.86,len=(A.l+r*.14)/RG5_PR_TIP;
    ART.drawAt(g,T,x,y,an,len,al,{cut:f,ball:f,lift:r*.45,wide:1.25});
    if(f.poison){                                         // a poisoned weapon's outer end is dipped in green, as the game's are
      const u=r+A.l*.64;
      g.save();g.beginPath();g.moveTo(f.x+c*u-s*40,f.y+s*u+c*40);g.lineTo(f.x+c*(u+60)-s*40,f.y+s*(u+60)+c*40);g.lineTo(f.x+c*(u+60)+s*40,f.y+s*(u+60)-c*40);g.lineTo(f.x+c*u+s*40,f.y+s*u-c*40);g.closePath();g.clip();
      ART.drawAt(g,T,x,y,an,len,al*.6,{flat:true,wide:1.25,tint:'#7fd04a'});
      g.restore();
    }
  }
  resetInk(al);
}
// the same staff until its picture has arrived: a plain wooden rod with a blue stone at its end
function rg5staffArm(f,A,x1,y1,x2,y2){
  if(rg5pic('wstaff'))return;
  g.lineCap='round';g.strokeStyle='#090b0d';g.lineWidth=3.2;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();
  g.strokeStyle='#a8703a';g.lineWidth=1.8;g.stroke();
  const p=rg5onArm(f,RG5_PR_GEM,0);if(!p)return;
  g.fillStyle='#5fc4ee';g.beginPath();g.moveTo(p[0],p[1]-5);g.lineTo(p[0]+4,p[1]);g.lineTo(p[0],p[1]+5);g.lineTo(p[0]-4,p[1]);g.closePath();g.fill();
}
function rg5ray(x,y,an,len,w,c1,c2){
  const c=Math.cos(an),s=Math.sin(an);
  for(let L=0;L<2;L++){
    const l=len*(L?.7:1),h=w*(L?.48:1);
    g.fillStyle=L?c2:c1;
    g.beginPath();g.moveTo(x+c*l,y+s*l);g.lineTo(x-s*h,y+c*h);g.lineTo(x-c*l,y-s*l);g.lineTo(x+s*h,y-c*h);g.closePath();g.fill();
  }
  g.fillStyle='#ffffff';rg5star(x,y,w*1.9);
}
LOOKS.priest={
  under(){rg5art()},
  arm:rg5staffArm,
  over(f,m){
    rg5staff(f);
    if(f.gone)return;
    const S=f.s;
    rg5wash(f.x,f.y,f.r,(m.t-S.mend)/.55,'#b6f0b0','#f2fff0');
    if(S.t<.5){                                            // the next ray, gathering
      const p=rg5ease(1-Math.max(0,S.t)/.5),q=rg5onArm(f,RG5_PR_GEM,0);
      if(q){g.fillStyle='#f6cf58';rg5star(q[0],q[1],1.5+6.5*p);g.fillStyle='#ffffff';rg5star(q[0],q[1],1+4*p)}
    }
  },
  top(f,m){
    const t=rg5now(),al=g.globalAlpha;
    for(const q of f.s.rays){
      const grow=Math.min(1,(m.t-q.id)/.08+.3),tw=1+.12*Math.sin(t*23+q.id*9),k=rg5ease((m.t-q.turn)/.12);
      // it changes colour where it turns: a moment of white between the two
      const green=q.want?k:1-k,pop=1+.5*Math.max(0,1-(m.t-q.turn)/.16);
      rg5ray(q.x,q.y,Math.atan2(q.vy,q.vx),21*grow,3.7*tw*pop,green>.5?'#58cf6a':'#f6cf58',green>.5?'#eaffea':'#ffffff');
    }
    g.globalAlpha=al;
  }};

// ----- Lich: a staff, and its dead. Each of the dead is a little ball of the fighters' painted stone, and the three
// kinds are told apart three ways at once: by colour, by the emblem on the ball and by what it carries. The skeleton is
// bone-white with a skull on it and a rusty sword that turns round it; the bone thrower is violet with crossed bones on
// it and a bone held out at its side; the ghost is pale blue and half there, with the Ghost's own emblem, carries
// nothing and floats above its shadow. One climbs out of a crack that opens in the floor and shuts behind it. Struck,
// a skeleton flies apart into bones that lie a moment and fade, and a ghost is drawn up thin and is gone.
// (This is the game's drawing of them, brawl-pack9.js, with the emblems and colours set apart, the ghost's ragged hem
// taken off, and the Lich given a staff.) -----
const RG5_LI_SV_COL=['#e6dfc6','#8a5cc0','#cfe6ff'],RG5_LI_SV_EMB=['skull','rg5bones','ghost'];
// the shadow a ball throws on the floor and the dark where it meets it, as the game draws them, at strength a
function rg5shade(x,y,r,a){
  if(!(a>0))return;
  const al=g.globalAlpha;
  g.save();g.globalAlpha=al*a;
  g.translate(x+.64*r*.42,y+.768*r*.42);g.rotate(.8761);g.scale(1.18,1);
  let gr=g.createRadialGradient(-r*.12,0,r*.45,0,0,r*1.02);
  gr.addColorStop(0,'rgba(0,0,0,.7)');gr.addColorStop(.7,'rgba(0,0,0,.64)');gr.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle=gr;g.beginPath();g.arc(0,0,r*1.02,0,RG5_TAU);g.fill();
  g.restore();g.save();g.globalAlpha=al*a;
  gr=g.createRadialGradient(x,y,r*.94,x,y,r*1.1);gr.addColorStop(0,'rgba(0,0,0,.55)');gr.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle=gr;g.beginPath();g.arc(x,y,r*1.1,0,RG5_TAU);g.fill();
  g.restore();g.globalAlpha=al;
}
// one of the dead as a ball (no shadow: rg5shade draws that); a plain flat ball where there are no pictures
function rg5svBall(k,x,y,r,a){
  const al=g.globalAlpha;
  if(rg5art()&&typeof PX==='number'){
    try{const pic=ART.ball(RG5_LI_SV_EMB[k],RG5_LI_SV_COL[k],ART.size(r*2*PX));if(pic){ART.drawBall(g,pic,x,y,r,al*a,false,false);resetInk(al);return}}catch(err){}
  }
  g.globalAlpha=al*a;g.fillStyle=RG5_LI_SV_COL[k];g.strokeStyle='#090b0d';g.lineWidth=.7;g.beginPath();g.arc(x,y,r,0,RG5_TAU);g.fill();g.stroke();g.globalAlpha=al;
}
// a bone: a shaft with a knuckle of two knobs at each end, lit from the top left, with a small hard shadow (sh: how
// far off the floor it is; 0 = lying on it)
function rg5bone(x,y,an,L,sh){
  const T=rg5pic('rg5bone');                              // the picture of a bone; the shapes below only until it has arrived
  if(T){const a0=g.globalAlpha;ART.drawAt(g,T,x,y,an,L*1.12,a0,{lift:1.2+sh*.8,snap:true});resetInk(a0);return}
  const c=Math.cos(an),s=Math.sin(an),h=L/2,kn=L*.16,w=L*.2,al=g.globalAlpha;
  const shape=(ox,oy,grow)=>{
    g.lineCap='butt';g.lineWidth=w+grow*2;g.beginPath();g.moveTo(x+ox-c*h,y+oy-s*h);g.lineTo(x+ox+c*h,y+oy+s*h);g.stroke();
    g.beginPath();
    for(let e=-1;e<2;e+=2)for(let d=-1;d<2;d+=2){const kx=x+ox+c*h*e-s*kn*.62*d,ky=y+oy+s*h*e+c*kn*.62*d;g.moveTo(kx+kn+grow,ky);g.arc(kx,ky,kn+grow,0,RG5_TAU)}
    g.fill();
  };
  g.globalAlpha=al*.42;g.fillStyle=g.strokeStyle='#000000';shape(1.1+sh*.64,1.3+sh*.77,0);
  g.globalAlpha=al;g.fillStyle=g.strokeStyle='#4f4833';shape(0,0,.55);
  g.fillStyle=g.strokeStyle='#efe8d2';shape(0,0,0);
  g.strokeStyle='#ffffff';g.lineWidth=w*.3;g.beginPath();g.moveTo(x-c*h*.7-w*.18,y-s*h*.7-w*.22);g.lineTo(x+c*h*.7-w*.18,y+s*h*.7-w*.22);g.stroke();
  g.globalAlpha=al;
}
// the crack one climbs out of: a dark split in the floor with a jagged edge, open (0 to 1), and a few lumps of broken
// stone thrown up round it
function rg5crack(x,y,r,open,seed,lumps){
  const al=g.globalAlpha;
  if(open>.02){
    const w=r*1.5*open,h=r*.62*open;
    g.fillStyle='#07080a';g.beginPath();
    for(let k=0;k<10;k++){const a=k/10*RG5_TAU,q=.72+.5*rg5hash(k,seed),px=x+Math.cos(a)*w*q,py=y+Math.sin(a)*h*q;if(k)g.lineTo(px,py);else g.moveTo(px,py)}
    g.closePath();g.fill();
    g.strokeStyle='#07080a';g.lineWidth=.9;g.lineCap='round';g.beginPath();      // the splits that run out from its ends
    g.moveTo(x-w*.9,y);g.lineTo(x-w*1.35,y-h*.5);g.lineTo(x-w*1.7,y-h*.2);
    g.moveTo(x+w*.9,y);g.lineTo(x+w*1.3,y+h*.55);g.lineTo(x+w*1.75,y+h*.3);
    g.stroke();
  }
  if(lumps>.02)for(let k=0;k<7;k++){
    const a=rg5hash(k,seed+3)*RG5_TAU,d=r*(1.15+.75*rg5hash(k,seed+4)),lx=x+Math.cos(a)*d*1.25,ly=y+Math.sin(a)*d*.6,z=(1.1+1.5*rg5hash(k,seed+5))*Math.min(1,lumps*1.6),rt=rg5hash(k,seed+6)*3;
    g.globalAlpha=al*Math.min(1,lumps*2)*.45;g.fillStyle='#000000';g.beginPath();g.moveTo(lx+z+.8,ly+1);g.lineTo(lx+.8,ly+z*.8+1);g.lineTo(lx-z+.8,ly+1);g.closePath();g.fill();
    g.globalAlpha=al*Math.min(1,lumps*2);
    g.fillStyle='#3c4046';g.beginPath();g.moveTo(lx+Math.cos(rt)*z,ly+Math.sin(rt)*z*.8);g.lineTo(lx+Math.cos(rt+2)*z,ly+Math.sin(rt+2)*z*.8);g.lineTo(lx+Math.cos(rt+4.1)*z,ly+Math.sin(rt+4.1)*z*.8);g.closePath();g.fill();
    g.fillStyle='#6b6f74';g.beginPath();g.moveTo(lx+Math.cos(rt)*z,ly+Math.sin(rt)*z*.8);g.lineTo(lx+Math.cos(rt+4.1)*z,ly+Math.sin(rt+4.1)*z*.8);g.lineTo(lx,ly-z*.15);g.closePath();g.fill();
  }
  g.globalAlpha=al;
}
// how one of the dead stands at this moment: where its ball is, how much of it is out of the floor, how solid it looks
function rg5svPose(q,t){
  const u=q.rise>0?1-q.rise/RG5_LI_RISE:1,up=rg5ease(u/.85);
  return {u,y:q.y+(1-up)*q.r*2.1,open:Math.min(1,u*5)*(1-rg5ease((u-.72)/.28)),sh:rg5ease((u-.55)/.45),lumps:Math.min(1,u*4)*Math.min(1,Math.max(0,(2.6-(t-q.born))/.7))};
}
function rg5svDraw(q,t,now){
  const al=g.globalAlpha,k=q.k,r=q.r,P=rg5svPose(q,t),x=q.x;
  if(k===2){                                              // the ghost: half there, floating over its shadow
    const bob=Math.sin(now*3+q.id*1.7)*1.3,y=P.y-5+bob,a=(q.on?.86:.72)*Math.min(1,P.u*1.6)*Math.min(1,Math.max(0,q.life/.5));
    g.globalAlpha=al*.3*P.sh*Math.min(1,q.life/.5);g.fillStyle='#000000';g.beginPath();g.ellipse(x+3.5,q.y+r*.9,r*.8,r*.34,0,0,RG5_TAU);g.fill();
    g.save();
    if(P.u<1){g.beginPath();g.rect(x-r*3,q.y-r*5,r*6,r*5+r*.7);g.clip()}
    g.globalAlpha=al;rg5svBall(2,x,y,r,a);
    g.restore();g.globalAlpha=al;
    return;
  }
  rg5crack(x,q.y+r*.55,r,P.open,q.id*5.3+1,P.lumps);
  rg5shade(x,q.y,r,P.sh);
  g.save();
  if(P.u<1){g.beginPath();g.rect(x-r*4,q.y-r*5,r*8,r*5+r*(.62+.5*rg5ease((P.u-.72)/.28)));g.clip()}       // what is still below the floor is not seen
  const B={x,y:P.y,r};
  if(k===1){                                              // the thrower's bone: held out at its side, drawn back to throw, gone for a moment once thrown
    const since=t-q.thrown,have=since<0||since>.55?1:since>.3?(since-.3)/.25:0;
    if(have>0){
      let back=0;
      if(q.st===2){const w=1-Math.max(0,q.pre)/RG5_LI_WIND;back=w<.72?1.7*rg5ease(w/.72):1.7-2.3*((w-.72)/.28)*((w-.72)/.28)}
      const an=q.aim+.5+back,d=r+3.2*have;
      rg5bone(x+Math.cos(an)*d,P.y+Math.sin(an)*d,an,9.5*have,3);
    }
  }
  rg5svBall(k,x,P.y,r,1);
  if(k===0){                                              // the skeleton's blade: the game's plain sword, short and rusted
    const T=rg5pic('sword1'),an=q.ang;
    if(T){ART.drawAt(g,T,x+Math.cos(an)*r*.9,P.y+Math.sin(an)*r*.9,an,RG5_LI_BLADE+r*.1,al,{cut:B,ball:B,lift:r*.5,tint:'#c98a52',wide:1.25});resetInk(al)}
    else{g.strokeStyle='#8a5a34';g.lineWidth=1.6;g.lineCap='round';g.beginPath();g.moveTo(x+Math.cos(an)*r,P.y+Math.sin(an)*r);g.lineTo(x+Math.cos(an)*(r+RG5_LI_BLADE),P.y+Math.sin(an)*(r+RG5_LI_BLADE));g.stroke()}
  }
  g.restore();g.globalAlpha=al;
}
// what is left where one ended
function rg5svEnd(d,t){
  const al=g.globalAlpha,age=t-d.t,r=RG5_LI_SV_R[d.k];
  if(!(age>=0))return;
  if(d.k===2){                                            // a ghost thins, is drawn upward and is gone
    const u=age/.55;if(u>=1)return;
    g.save();g.translate(d.x,d.y-5-16*u*u);g.scale(1-.6*u,1+1.5*u);
    rg5svBall(2,0,0,r,.62*(1-u)*(1-u));
    g.restore();g.globalAlpha=al;
    return;
  }
  const u=Math.min(1,age/.42),fade=Math.min(1,Math.max(0,(1.25-age)/.4)),fly=1-(1-u)*(1-u),base=Math.atan2(d.dy,d.dx);
  g.globalAlpha=al*fade;
  for(let j=0;j<5;j++){                                   // its bones: thrown the way the blow went (or dropped where it stood), tumbling, then lying still
    const h=rg5hash(j,d.id+2),h2=rg5hash(j,d.id+9),a=d.hit?base+(h-.5)*2.1:h*RG5_TAU,far=(d.hit?16+26*h2:5+9*h2)*fly;
    rg5bone(d.x+Math.cos(a)*far,d.y+Math.sin(a)*far*.85,h2*6+(1-u)*(d.hit?9:3)*(j%2?1:-1),5.5+3*h,3*(1-u));
  }
  if(d.k===0){                                            // and its blade, dropped
    const T=rg5pic('sword1'),a=base+1.1,far=(d.hit?12:4)*fly;
    if(T){ART.drawAt(g,T,d.x+Math.cos(a)*far,d.y+Math.sin(a)*far,d.ang+(1-u)*4,RG5_LI_BLADE+1,al*fade,{lift:2*(1-u)+.8,tint:'#c98a52',wide:1.25,mid:true});resetInk(al*fade)}
  }
  g.globalAlpha=al;
}
LOOKS.lich={
  under(f,m){                                             // the skeletons, the bones in the air, and what is left of the fallen
    rg5art();
    const S=f.s,t=m.t,now=rg5now(),al=g.globalAlpha;
    for(const d of S.dead)if(d.k!==2)rg5svEnd(d,t);
    for(const q of S.sv)if(q.k!==2)rg5svDraw(q,t,now);
    g.globalAlpha=al;
  },
  over(f,m){                                              // its staff, pointed where its bolts go; a hard glint at its head the moment it raises one
    const S=f.s,age=m.t-S.cast,al=g.globalAlpha,T=rg5pic(RG5_LI_STAFF);
    if(f.gone)return;
    if(T){ART.drawHeld(g,f.x,f.y,f.r,T,f.aim,RG5_LI_STAFF_L,al,0);resetInk(al)}
    if(!(age>=0&&age<.4))return;
    const u=age/.4,d=T?f.r+RG5_LI_STAFF_L*RG5_LI_STAFF_HEAD:f.r*.78,a=T?f.aim:-1.5708,x=f.x+Math.cos(a)*d,y=f.y+Math.sin(a)*d;
    g.fillStyle='#bff5d8';rg5star(x,y,(2.5+6.5*Math.sin(u*Math.PI))*1.15);
    g.fillStyle='#ffffff';rg5star(x,y,2+4.5*Math.sin(u*Math.PI));
  },
  top(f,m){                                               // the ghosts, over everything (they pass through it all), and the thrown bones
    const S=f.s,t=m.t,now=rg5now(),al=g.globalAlpha;
    for(const b of S.bn)rg5bone(b.x,b.y,b.t*17*(b.id%2?1:-1)+b.id,9.5,5);
    for(const b of S.bo){                                 // its bolt: a ball of cold fire, pale at its heart, and nothing behind it
      const sd=b.id*31;
      if(!rg5flame(b.x,b.y,9.4+.7*Math.sin(now*11+sd),.3+.12*((now*2.3+sd)%1),Math.floor(now*9+sd)*2.1,'#17a866')){g.fillStyle='#3fd08a';g.beginPath();g.moveTo(b.x,b.y-4.5);g.lineTo(b.x+3.4,b.y);g.lineTo(b.x,b.y+4.5);g.lineTo(b.x-3.4,b.y);g.closePath();g.fill()}
      rg5flame(b.x,b.y,5.4,.14+.1*((now*3.1+sd)%1),Math.floor(now*11+sd)*1.7,'#dcfff0');
    }
    for(const d of S.dead)if(d.k===2)rg5svEnd(d,t);
    for(const q of S.sv)if(q.k===2)rg5svDraw(q,t,now);
    g.globalAlpha=al;
  }};
// The Lich's dead are its allies and stay: but they are kept here, not with the game's minions, so nothing would move
// them. They stroll on (as rg5liWill has them stroll when there is no rival to see, with the page's own dice, not the
// match's), one that was climbing out finishes climbing, a thrower lowers the bone it had drawn back, and one that was
// about to fall apart does. Bones and bolts in the air fly on to the wall. The loser's all go at once.
LOOKS.lich.rest=function(f,m,won){
  const S=f.s,V=S.sv,B=S.bn,O=S.bo,G=S.dead,T=m.t;
  if(T-S.cast<.5)S.cast-=DT;
  for(let i=G.length-1;i>=0;i--){G[i].t-=DT;if(T-G[i].t>1.3)G.splice(i,1)}
  if(!won){
    for(const q of V)if(q.k!==2)m.events.push({k:'fx',n:'shards',x:q.x,y:q.y,num:4,col:RG5_LI_BONES,spread:6.2,lo:15,hi:60,size:1.8,life:.5,i:f.i});
    V.length=0;B.length=0;O.length=0;return;
  }
  for(let i=B.length-1;i>=0;i--){
    const b=B[i];
    b.x+=b.vx*DT;b.y+=b.vy*DT;b.t+=DT;
    if(b.x>=3&&b.x<=AW-3&&b.y>=3&&b.y<=AW-3)continue;
    B.splice(i,1);
    m.events.push({k:'fx',n:'shards',x:b.x,y:b.y,num:3,col:RG5_LI_BONES,dir:datan2(-b.vy,-b.vx),spread:2.6,lo:30,hi:110,size:1.6,life:.4,i:f.i});
  }
  for(let i=O.length-1;i>=0;i--){
    const b=O[i];
    b.x+=b.vx*DT;b.y+=b.vy*DT;
    if(b.x>=0&&b.x<=AW&&b.y>=0&&b.y<=AW)continue;
    O.splice(i,1);
    m.events.push({k:'fx',n:'sparks',x:rg5clamp(b.x,0,AW),y:rg5clamp(b.y,0,AW),num:4,col:'#9ff0c4',dir:datan2(-b.vy,-b.vx),spread:2.4,lo:40,hi:150,i:f.i});
  }
  for(let i=V.length-1;i>=0;i--){
    const q=V[i];
    if(T-q.born<3)q.born-=DT;
    if(T-q.thrown<1)q.thrown-=DT;
    if(q.rise>0){q.rise-=DT;continue}
    if(q.life<1){
      q.life-=DT;
      if(q.life<=0){
        V.splice(i,1);
        if(G.length>=8)G.shift();
        G.push({k:q.k,x:q.x,y:q.y,t:T,hit:0,dx:1,dy:0,id:q.id,ang:q.ang});
        if(q.k!==2)m.events.push({k:'fx',n:'shards',x:q.x,y:q.y,num:4,col:RG5_LI_BONES,spread:6.2,lo:15,hi:60,size:1.8,life:.5,i:f.i});
        continue;
      }
    }
    q.on=0;
    let wx=0,wy=0;
    if(q.st===2){q.pre+=DT*2;if(q.pre>=RG5_LI_WIND){q.pre=0;q.st=0}}
    else{
      q.st=0;q.tt-=DT;
      if(q.tt<=0){q.tt=.7+Math.random()*.9;q.ha+=(Math.random()-.5)*2.6}
      wx=dcos(q.ha)*RG5_LI_STROLL;wy=dsin(q.ha)*RG5_LI_STROLL;
    }
    q.vx+=(wx-q.vx)*.12;q.vy+=(wy-q.vy)*.12;
    q.x+=q.vx*DT;q.y+=q.vy*DT;
    if(q.x<q.r){q.x=q.r;if(q.vx<0)q.vx=-q.vx;q.ha=D_PI-q.ha}else if(q.x>AW-q.r){q.x=AW-q.r;if(q.vx>0)q.vx=-q.vx;q.ha=D_PI-q.ha}
    if(q.y<q.r){q.y=q.r;if(q.vy<0)q.vy=-q.vy;q.ha=-q.ha}else if(q.y>AW-q.r){q.y=AW-q.r;if(q.vy>0)q.vy=-q.vy;q.ha=-q.ha}
    if(q.k===2)continue;
    if(f.hp>0&&!f.gone){                                   // a skeleton does not walk into the Lich
      const bx=q.x-f.x,by=q.y-f.y,bd=dhyp(bx,by)||.01;
      if(bd<f.r+q.r){
        q.x=rg5clamp(f.x+bx/bd*(f.r+q.r),q.r,AW-q.r);q.y=rg5clamp(f.y+by/bd*(f.r+q.r),q.r,AW-q.r);
        const vn=q.vx*bx/bd+q.vy*by/bd;if(vn<0){q.vx-=vn*bx/bd;q.vy-=vn*by/bd}
      }
    }
    if(q.k===0)q.ang+=RG5_LI_BSPIN*q.dir*DT;
  }
  for(let i=0;i<V.length;i++)for(let j=i+1;j<V.length;j++){   // and two of them do not stand in one place
    const a=V[i],b=V[j];if(a.k===2||b.k===2||a.rise>0||b.rise>0)continue;
    const dx=b.x-a.x,dy=b.y-a.y,d=dhyp(dx,dy)||.01,ov=a.r+b.r-d;if(ov<=0)continue;
    a.x=rg5clamp(a.x-dx/d*ov/2,a.r,AW-a.r);a.y=rg5clamp(a.y-dy/d*ov/2,a.r,AW-a.r);b.x=rg5clamp(b.x+dx/d*ov/2,b.r,AW-b.r);b.y=rg5clamp(b.y+dy/d*ov/2,b.r,AW-b.r);
  }
};

// ---------- emblems ----------
// The bone thrower's mark: "crossed-bones" by Lorc, game-icons.net, CC BY 3.0 (credit row for credits.html:
// https://game-icons.net/1x1/lorc/crossed-bones.html). The skeleton's skull and the ghost's ghost are the game's own.
if(typeof EMBLEMS!=='undefined'&&!EMBLEMS.rg5bones)EMBLEMS.rg5bones={n:'crossed-bones',by:'lorc',k:0.979,x:-0.005,y:0.001,d:'M407.406 22.53c-9.832.353-19.334 5.774-25.03 18C310.03 195.818 206.43 320.097 49.405 373.47c-59.39 20.186-15.982 92.874 47.094 47.092c-53.34 55.186 19.308 97.326 42.22 42.22c60.94-146.596 186.387-265.928 332.967-332.97c50.467-23.082 7.442-85.442-40.843-40.843c28.943-35.27 1.69-67.337-23.438-66.44zm-301.094.5c-24.643.51-50.094 31.967-21.78 66.47c-48.286-44.598-91.28 17.76-40.813 40.844c63.846 29.2 123.663 68.308 175.905 115.28l25.25-25.25c-44.19-52-80.892-112.838-111.875-179.343c-6.013-12.905-16.282-18.214-26.688-18zm188.344 249.032l-24.344 24.344c44.515 49.72 81.008 105.93 106.344 166.875c22.91 55.108 95.56 12.968 42.22-42.217c63.075 45.78 106.485-26.876 47.093-47.063c-65.995-22.43-122.55-57.414-171.314-101.938z'};

// ---------- standing down ----------
// rest(f,m,won,t,first): the game calls it every step once a fight is decided, for both fighters (the rules and the
// match's clock have stopped by then). Each puts away what its class keeps: what is timed by m.t is aged by moving its
// own time stamp back a step at a time, what is in flight flies on to the wall, what was aimed at the rival goes. They
// only touch the class's own state (f.s) and, for the Phoenix, what the rules themselves give back. Never health,
// never a result. (A beaten fighter's under and top are not drawn at all, so the loser's things simply go.)
LOOKS.demon.rest=function(f,m,won){                         // a throw being wound up is let go; a trident in the air comes down, one on its way back arrives; the claw marks fade
  const S=f.s,q=S.fly,B=S.back;
  if(S.lit>0)S.lit=Math.max(0,S.lit-DT*2);
  if(m.t-S.claw<.5)S.claw-=DT;
  if(B){
    const dx=f.x-B.x,dy=f.y-B.y,d=dhyp(dx,dy)||1,st=RG5_DM_BACK*DT;
    if(d<=f.r+st||!won){const A=S.arm;if(A&&won){A.a=datan2(-dy,-dx)-f.ang*A.rate;f.arms.unshift(A);S.arm=null;S.has=1}S.back=null}
    else{B.x+=dx/d*st;B.y+=dy/d*st;B.an=datan2(-dy,-dx)}
  }
  if(!q)return;
  const st=RG5_DM_V*DT;q.x+=q.c*st;q.y+=q.s*st;q.left-=st;
  if(q.left>0&&q.x>=9&&q.x<=AW-9&&q.y>=9&&q.y<=AW-9)return;
  S.fly=null;S.st={x:rg5clamp(q.x,9,AW-9),y:rg5clamp(q.y,9,AW-9),an:q.an,t:m.t,bt:9,L:q.L,id:S.n};
};
LOOKS.reaper.rest=function(f,m,won){                        // the scythe comes to rest; souls on their way arrive (they mend nothing now) or are let go
  const S=f.s,W=S.so,G=S.lost;
  f.spin*=.9;
  if(m.t-S.took<.6)S.took-=DT;
  for(let i=G.length-1;i>=0;i--){G[i].t-=DT;if(m.t-G[i].t>.6)G.splice(i,1)}
  for(let i=W.length-1;i>=0;i--){
    const q=W[i];q.t+=DT;
    const dx=f.x-q.x,dy=f.y-q.y,d=dhyp(dx,dy)||1;
    q.x+=dx/d*130*DT;q.y+=dy/d*130*DT;
    if(d<f.r+2||!won){W.splice(i,1);if(won)S.took=m.t}
  }
};
LOOKS.angel.rest=function(f,m,won){                         // a beat in progress finishes (without darts); darts in the air fly on to the wall
  const S=f.s,Q=S.d;
  if(S.b>0){S.shot=1;S.b+=DT;if(S.b>=RG5_AN_BEAT)S.b=0}
  for(let i=Q.length-1;i>=0;i--){const q=Q[i];q.x+=q.vx*DT;q.y+=q.vy*DT;q.t+=DT;if(q.x<1||q.x>AW-1||q.y<1||q.y>AW-1||!won)Q.splice(i,1)}
};
LOOKS.phoenix.rest=function(f,m,won){                       // the fire on the rival goes; shots fly on to the wall; a winner that is an egg at the end hatches at once (with what health it has)
  const S=f.s,Q=S.fb;
  S.lit=-9;
  for(let i=Q.length-1;i>=0;i--){const q=Q[i];q.x+=q.vx*DT;q.y+=q.vy*DT;q.t+=DT;if(q.x<1||q.x>AW-1||q.y<1||q.y>AW-1||!won)Q.splice(i,1)}
  if(!won||!(f.hp>0))return;
  if(S.egg===1){
    S.egg=0;rg5phWhole(f);f.x=rg5clamp(f.x,f.r,AW-f.r);f.y=rg5clamp(f.y,f.r,AW-f.r);S.re=m.t;S.reS=m.t;
    m.events.push({k:'fx',n:'explode',x:f.x,y:f.y,r:42,i:f.i});
  }
  if(m.t-S.re<1){if(!S.reS)S.reS=S.re;S.re-=DT}
};
LOOKS.paladin.rest=function(f,m){                           // the light that has fallen fades; a smite on its way is called off; the lights on the hammer stay as they were
  const S=f.s;
  S.fall=0;
  if(m.t-S.at<1)S.at-=DT;
  if(m.t-S.mend<1)S.mend-=DT;
  if(m.t-S.lit<1)S.lit-=DT;
};
LOOKS.prometheus.rest=function(f,m,won){                    // gouts in the air burn out; a flare is let down; the winner's braziers burn on
  const S=f.s,G=S.g,X=S.dead;
  for(let i=G.length-1;i>=0;i--){const q=G[i];q.x+=q.vx*DT;q.y+=q.vy*DT;q.t+=DT;if(q.t>=RG5_PM_GLIFE||!won)G.splice(i,1)}
  for(let i=X.length-1;i>=0;i--){X[i].t-=DT;if(m.t-X[i].t>1.6)X.splice(i,1)}
  for(const q of S.br){q.pre=0;if(m.t-q.shot<1)q.shot-=DT}
  if(m.t-(S.lit||-9)<1)S.lit-=DT;
};
LOOKS.priest.rest=function(f,m,won){                        // the light gathering on the staff lets go; rays in the air fly on to the wall and are spent there
  const S=f.s,Q=S.rays;
  if(S.t<.5)S.t=Math.min(.5,S.t+DT*2.5);
  if(m.t-S.mend<1)S.mend-=DT;
  if(!won){Q.length=0;return}
  for(let i=Q.length-1;i>=0;i--){
    const q=Q[i];
    q.x+=q.vx*DT;q.y+=q.vy*DT;if(m.t-q.turn<1)q.turn-=DT;
    if(q.x>=0&&q.x<=AW&&q.y>=0&&q.y<=AW)continue;
    Q.splice(i,1);
    m.events.push({k:'fx',n:'sparks',x:rg5clamp(q.x,0,AW),y:rg5clamp(q.y,0,AW),num:6,col:q.want?'#bff5c0':'#ffe9a8',dir:datan2(-q.vy,-q.vx),spread:2.4,lo:40,hi:140,i:f.i});
  }
};
