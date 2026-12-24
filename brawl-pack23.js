// Rework pack 23 (builder g3): the ten fighters of brawl-pack4.js, reworked for the review page (rework.html) only.
// The owner's marks (idea / look / sound / mechanics) and what this pack does about each:
//   Pharaoh    8/3/2/1  mechanics and look remade: no curse. It flings golden scarabs that latch on to the rival and bite
//                       together once a second; every wall the rival bumps scrapes one off. A crook in its hand.
//   Plague Doc 8/2/2/5  no cloud. It lets plague rats loose (little balls with a rat emblem), one bite each; each bite
//                       raises a boil on the rival and every boil makes the next bite worse. Its cane raps as each rat goes.
//   Medusa     6/4/3/4  her gaze is a beam of light that follows the rival slowly; stone creeps over a rival that stays
//                       in it; a rival fully turned stands as a statue for a moment and her snakes' next spit shatters it.
//   Spartan    8/7/6/4  shield to the front, bare back (kept), but it now turns to face its rival, slowly; the spear draws
//                       back and darts out to twice its length; a blow on the shield rings and knocks the shield back.
//   Alchemist  8/2/3/6  rules unchanged (the same fights, blow for blow); every picture of it remade.
//   Gladiator  8/4/4/5  the net slows and no longer pins; tridents are thrown all fight long, stick in the rival, and the
//                       ones that miss stand in the floor for the rival to run on to.
//   Samurai    9/5/6/5  the cut is a sweep of the real blade with a set before it, and the blade slides home afterwards.
//   Viking     8/5/8/5  a second and a third axe come to its hands as it loses each third of its health.
//   Emperor    7/8/3/5  a guard steps into each blow and holds that side for a moment; the Emperor sends guards one by
//                       one to charge; new ones march in from the wall. The ring no longer stabs what touches it.
//   Cowboy     7/7/7/6  left out: see reports/rework/g3-notes.md.
// Every top-level name here starts with rg3 / RG3.
if(typeof REWORK==='undefined')var REWORK={};
// ---------- simulation ----------
const rg3clamp=(v,r)=>Math.min(AW-r,Math.max(r,v));
function rg3wrap(d){d=d%6.283185307179586;return d>D_PI?d-6.283185307179586:d<-D_PI?d+6.283185307179586:d}
const rg3lim=(d,l)=>d>l?l:d<-l?-l:d;
const rg3ease=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
function rg3snd(m,f,n,x,y,v,r){const o={k:'snd',n,x,y,i:f.i};if(v!==undefined)o.v=v;if(r!==undefined)o.r=r;m.events.push(o)}
// which walls a fighter is against: 1 left, 2 right, 4 top, 8 bottom
function rg3walls(e){return (e.x<e.r+1.5?1:0)|(e.x>AW-e.r-1.5?2:0)|(e.y<e.r+1.5?4:0)|(e.y>AW-e.r-1.5?8:0)}
// does one of the weapons es (segs of a fighter) reach a thing of radius r at (x,y)?
function rg3cut(es,x,y,r){for(const s of es)if(distPS(x,y,s[0],s[1],s[2],s[3])<r+WEAPON_HALF||(s[4]&&distPS(x,y,s[7],s[8],s[9],s[10])<r+s[4]))return true;return false}

// ===== Pharaoh: golden scarabs =====
// A flick of the crook sends a scarab at the rival. One that reaches it latches on (S.max can hold on at once) and
// crawls about its ball; all that are on bite together, once a second, so the bite is as big as the swarm. One that
// misses lands by the wall and scuttles after the rival across the floor for a few seconds. A weapon knocks a scarab
// out of the air. Each time the rival bumps a wall, the scarab on that side of it is crushed.
// A scarab: st 0 in the air, 1 on the floor, 2 on the rival (a = where on its ball, w = how it crawls round).
FIGHTERS.pharaoh={...FIGHTERS.pharaoh,dmg:2.85,long:-0.196,long3:-0.281,cd:2.5,
  desc:'Flings golden scarabs that latch on to its rival and bite. Every wall the rival bumps scrapes one off.',
  sig:['Scarab swarm','Flings scarabs faster, and more of them can hold on'],sfx:{hit:'rw_scarab_bite',shot:''}};
BEHAVE.pharaoh={
  init(f){const S=f.s;S.sc=[];S.t=.7;S.wind=0;S.flick=0;S.bite=.6;S.wall=0;S.wt=0;S.max=6+2*f.sig;S.on=0;S.ls=0},
  tick(f,e,m,rage){
    const D=FIGHTERS.pharaoh,S=f.s,Q=S.sc;
    if(S.flick>0)S.flick-=DT;
    if(S.ls>0)S.ls-=DT;
    if(S.wind>0){                                          // the crook is drawn back, then flicked
      S.wind-=DT;
      if(S.wind<=0&&!e.gone){
        const sp=270,d=gap(e,f)||1,lead=d/sp*.7,a0=datan2(e.y+e.vy*lead-f.y,e.x+e.vx*lead-f.x);
        for(let k=-1;k<=1;k++){                               // a clutch of three, a little apart
          const an=a0+k*.21+(m.rnd()-.5)*.1,v=sp*(1-.08*Math.abs(k));
          Q.push({st:0,x:f.x+dcos(an)*(f.r+12),y:f.y+dsin(an)*(f.r+12),vx:dcos(an)*v,vy:dsin(an)*v,a:0,w:0,t:0});
        }
        S.flick=.45;
        rg3snd(m,f,'rw_scarab_throw',f.x,f.y,.7);
      }
    }else{
      S.t-=DT;
      if(S.t<=0&&!e.gone&&Q.length<S.max+1){S.t=D.cd/f.spdMul/(1+.2*f.sig);S.wind=.22}
    }
    let on=0;for(const q of Q)if(q.st===2)on++;
    const es=Q.length&&!e.gone?segs(e):null;
    for(let i=Q.length-1;i>=0;i--){
      const q=Q[i];
      q.t+=DT;
      if(q.st===2){q.a+=q.w*DT;continue}
      if(q.st===0){
        q.x+=q.vx*DT;q.y+=q.vy*DT;
        if(es&&rg3cut(es,q.x,q.y,3)){                      // swatted out of the air
          m.events.push({k:'fx',n:'flash',x:q.x,y:q.y,r:10,i:f.i});
          m.events.push({k:'fx',n:'shards',x:q.x,y:q.y,num:4,col:'#d8b24a',lo:40,hi:130,size:1.8,i:f.i});
          rg3snd(m,f,'rw_scarab_crack',q.x,q.y,.6);
          Q.splice(i,1);continue}
        if(q.x<4||q.x>AW-4||q.y<4||q.y>AW-4){              // it missed: it lands by the wall and goes on on foot
          q.x=rg3clamp(q.x,4);q.y=rg3clamp(q.y,4);q.st=1;q.t=0;
          const h=datan2(AW/2-q.y,AW/2-q.x);q.vx=dcos(h)*60;q.vy=dsin(h)*60;
        }
      }else{
        if(q.t>6){Q.splice(i,1);continue}                  // it gives up and is gone under the wall
        if(!e.gone){
          const sp=104+10*f.sig,h=datan2(q.vy,q.vx)+rg3lim(rg3wrap(datan2(e.y-q.y,e.x-q.x)-datan2(q.vy,q.vx)),4.5*DT);
          q.vx=dcos(h)*sp;q.vy=dsin(h)*sp;
        }
        q.x=rg3clamp(q.x+q.vx*DT,3);q.y=rg3clamp(q.y+q.vy*DT,3);
      }
      if(!e.gone&&on<S.max&&dhyp(q.x-e.x,q.y-e.y)<e.r+3){   // it latches on
        q.st=2;q.t=0;q.a=datan2(q.y-e.y,q.x-e.x);q.w=(m.rnd()<.5?-1:1)*(.45+.5*m.rnd());on++;
        if(S.ls<=0){S.ls=.3;rg3snd(m,f,'rw_scarab_latch',q.x,q.y,.55)}
      }
    }
    // they bite together, once a second
    if(on>0){
      S.bite-=DT;
      if(S.bite<=0&&!e.gone){S.bite=1/f.spdMul;m.hurt(e,D.dmg*on*f.dmgMul*rage,f)}
    }else if(S.bite<.5)S.bite=.5;
    // a wall scrapes one off: the one on the side of the ball that met the wall
    const w=e.gone?0:rg3walls(e),nw=w&~S.wall;
    if(S.wt>0)S.wt-=DT;
    if(nw&&on>0&&S.wt<=0){
      const wa=nw&1?D_PI:nw&2?0:nw&4?-D_HPI:D_HPI;
      let best=-1,bd=9;
      for(let i=0;i<Q.length;i++)if(Q[i].st===2){const dd=Math.abs(rg3wrap(Q[i].a-wa));if(dd<bd){bd=dd;best=i}}
      if(best>=0){
        const cx=e.x+dcos(wa)*e.r,cy=e.y+dsin(wa)*e.r;
        Q.splice(best,1);on--;S.wt=.18;
        m.events.push({k:'fx',n:'shards',x:cx,y:cy,num:5,col:'#d8b24a',dir:wa+D_PI,spread:2.2,lo:40,hi:140,size:1.8,i:f.i});
        rg3snd(m,f,'rw_scarab_crack',cx,cy,.7);
      }
    }
    S.wall=w;S.on=on;
  }};
REWORK.pharaoh={
  idea:'',
  mech:'No curse and no hidden count. It flicks golden scarabs at its rival; each one that reaches it latches on and crawls about its ball, and all of them bite together once a second, so the bite grows with the swarm you can see. A scarab that misses lands by the wall and scuttles after the rival for a few seconds. A weapon swats one out of the air, and every wall the rival bumps crushes one. Taken out: the curse that grew each second and the heavy blow that halved it.',
  look:"A golden crook in its hand, drawn back and flicked for each clutch. The scarabs are the game's own beetle picture, larger: in the air with their shadow under them, scuttling across the floor, and crawling on the rival's ball where you can count them; they swell as they bite. Taken out: the dots circling the rival, the glow round the Pharaoh, the drifting motes.",
  sound:'Four moments, all new.',
  sounds:[
    {name:'rw_scarab_throw',when:'It flicks its crook and a scarab flies',want:'a quick flick of a cane through the air with a dry insect-wing flutter, very short'},
    {name:'rw_scarab_latch',when:'A scarab lands on the rival and holds on',want:'a small hard beetle landing: a dry click and scrabble of legs on stone, short'},
    {name:'rw_scarab_bite',when:'The scarabs on the rival bite together',want:'a crunchy nip: several small mandibles biting at once, dry and close, not wet'},
    {name:'rw_scarab_crack',when:'A scarab is crushed against a wall or swatted by a weapon',want:'a beetle shell cracking on stone: one crisp crunch'}],
  needs:["A pharaoh's own crook (short, banded gold and blue). The one used is a shepherd's crook from a model library, gilded: right shape, but thin at fight size."],
  weak:"The crook is thin. A rival that keeps bumping walls never carries more than one or two scarabs, so the swarm (and the big bites) shows best against rivals that cross the middle. It loses nearly every fight to the Crab, the Ninja and the Goblin, whose blades swat the clutch out of the air."};

// ===== Plague Doc: rats =====
// Every second or so its cane raps and a rat runs out from under its cloak: a little ball that scurries after the
// rival (it turns only so fast, so it runs in curves), bites once and makes off through the nearest wall. A weapon bats
// a rat away across the floor (it comes back). Each bite raises a boil on the rival (six at most) and each boil adds a
// quarter to every bite; one boil goes down every two seconds or so, so they only build while the rats keep coming.
FIGHTERS.plague={...FIGHTERS.plague,dmg:5.4,long:-0.144,long3:-0.161,cd:1.35,
  desc:'Lets plague rats loose from under its cloak. Each bite raises a boil, and every boil makes the next bite worse.',
  sig:['Rat king','More rats, quicker, and let loose sooner'],sfx:{hit:'rw_rat_bite',shot:''}};
BEHAVE.plague={
  init(f){const S=f.s;S.rats=[];S.t=.6;S.boils=0;S.heal=0;S.cane=0;S.max=4+f.sig;S.n=0;S.bt=0},
  tick(f,e,m,rage){
    const D=FIGHTERS.plague,S=f.s,R=S.rats;
    if(S.cane>0)S.cane-=DT;
    if(S.bt>0)S.bt-=DT;
    S.t-=DT;
    if(S.t<=0&&!e.gone&&R.length<S.max){
      S.t=D.cd/f.spdMul/(1+.15*f.sig);S.cane=.35;
      const an=f.aim+D_PI+(m.rnd()-.5)*1.4;                // out the far side of it, and round
      R.push({x:rg3clamp(f.x+dcos(an)*(f.r-3),7),y:rg3clamp(f.y+dsin(an)*(f.r-3),7),h:an,n:1,cd:.35,t:0,st:0,k:S.n++,icd:0,fl:0});
      rg3snd(m,f,'rw_rat_out',f.x,f.y,.7);
    }
    const es=R.length&&!e.gone?segs(e):null,sp=(128+14*f.sig)*(f.spdMul>1?1+(f.spdMul-1)*.5:1);
    for(let i=R.length-1;i>=0;i--){
      const q=R[i];
      q.t+=DT;if(q.cd>0)q.cd-=DT;
      if(q.st===0&&!e.gone)q.h+=rg3lim(rg3wrap(datan2(e.y-q.y,e.x-q.x)-q.h),(q.cd>.5?1.6:5.5)*DT);
      const v=sp*(q.fl>0?1.9:1);if(q.fl>0)q.fl-=DT;         // (fl: it is flying from a blow)
      q.x+=dcos(q.h)*v*DT;q.y+=dsin(q.h)*v*DT;
      if(q.st===1){if(q.x<-9||q.x>AW+9||q.y<-9||q.y>AW+9)R.splice(i,1);continue}      // spent: off through the wall
      if(q.x<7){q.x=7;if(dcos(q.h)<0)q.h=D_PI-q.h}else if(q.x>AW-7){q.x=AW-7;if(dcos(q.h)>0)q.h=D_PI-q.h}
      if(q.y<7){q.y=7;if(dsin(q.h)<0)q.h=-q.h}else if(q.y>AW-7){q.y=AW-7;if(dsin(q.h)>0)q.h=-q.h}
      if(q.icd>0)q.icd-=DT;
      else if(es&&q.t>.25&&rg3cut(es,q.x,q.y,5)){           // batted away by a weapon: that costs it one of its three bites
        q.icd=1;q.cd=.7;q.fl=.3;
        if(!e.gone)q.h=datan2(q.y-e.y,q.x-e.x)+(m.rnd()-.5)*.8;
        m.events.push({k:'fx',n:'sparks',x:q.x,y:q.y,num:5,col:'#ffffff',lo:60,hi:170,life:.2,i:f.i});
        rg3snd(m,f,'rw_rat_hit',q.x,q.y,.6);
      }
      if(e.gone)continue;
      const dx=q.x-e.x,dy=q.y-e.y,d=dhyp(dx,dy)||.01;
      if(d<e.r+6.5){
        q.x=e.x+dx/d*(e.r+6.5);q.y=e.y+dy/d*(e.r+6.5);
        if(q.cd<=0){
          q.cd=1.7;q.n--;
          m.hurt(e,D.dmg*(1+.25*S.boils)*f.dmgMul*rage,f);
          if(S.boils<6)S.boils++;
          S.bt=.25;
          q.h=datan2(dy,dx)+(m.rnd()-.5)*1.6;               // it springs away
          if(q.n<=0){                                       // it has had its bite: it makes for the nearest wall
            q.st=1;const l=q.x,r=AW-q.x,t=q.y,b=AW-q.y,mn=Math.min(l,r,t,b);
            q.h=mn===l?D_PI:mn===r?0:mn===t?-D_HPI:D_HPI;
          }
        }
      }
    }
    if(S.boils>0){S.heal-=DT;if(S.heal<=0){S.boils--;S.heal=2.2}}else S.heal=2.2;      // one boil goes down every two seconds or so
  }};
REWORK.plague={
  idea:'',
  mech:'No cloud. Its cane raps and a plague rat runs out from under its cloak, scurries after the rival, bites it once and runs off through the nearest wall; a weapon bats a rat away across the floor, and it comes round again. Every bite raises a boil on the rival (you can count them, six at most) and every boil makes each bite a quarter worse; one boil goes down every two seconds or so, so they build only while the rats keep getting through. Taken out: the cloud, the slowing, the unseen exposure that built up inside it.',
  look:"No cloud, no stain, no flies. The rats are little balls of the Doc's own stone with a rat on them (a new emblem); they come out from under it and weave as they run. Boils are raised sores on the rival's own ball, up to six. The cane is the game's cane picture, drawn thicker, and it tips forward each time a rat is let out.",
  sound:'Three moments, all new.',
  sounds:[
    {name:'rw_rat_out',when:'Its cane raps and a rat runs out',want:'a cane tip rapped once on stone, with a single rat squeak right after'},
    {name:'rw_rat_bite',when:'A rat bites the rival',want:'a small sharp bite with a short angry squeak: quick, dry, not cartoonish'},
    {name:'rw_rat_hit',when:'The rival\'s weapon bats a rat away',want:'a small soft body thwacked by a weapon: a dull thud and a short cut-off squeal'}],
  needs:[],
  weak:"A rat at fight size is a small ball with a small white mark: you read it as a rat mostly from how it moves. The boils are small. It loses badly to the Magnet and the Tide, which throw it and its rats about."};

// ===== Medusa: the gaze =====
// Her gaze (S.head) is a beam of light from her eyes. It turns after the rival, slowly: a rival close by can run round
// behind it, and from behind she does nothing at all. While the rival is in the light, stone creeps over it (S.stone,
// 0 to 1, about two seconds of light; it wears off slowly out of it), and her snakes spit at it (a shot a weapon can
// knock down). A rival turned all the way stands as a statue for a moment (S.hold); a spit that hits the statue
// shatters it for three times the damage. If nothing hits it in time the stone falls away. After a statue her eyes
// are shut for a while (S.rest): no light, no stone, though the snakes still spit at what is in front of her.
FIGHTERS.medusa={...FIGHTERS.medusa,dmg:9.94,long:0.02,long3:0.021,cd:1.5,
  desc:'Her gaze follows her rival slowly and turns whoever stays in it to stone, little by little. Her snakes spit, and a spit shatters a rival turned to stone.',
  sig:['Stone gaze','A wider gaze that turns to stone sooner and holds for longer'],sfx:{hit:'rw_snake_spit_hit',shot:''}};
BEHAVE.medusa={
  init(f){const S=f.s;S.head=datan2(f.vy,f.vx);S.t=1;S.rear=0;S.stone=0;S.hold=0;S.rest=0;S.sp=[];S.age=0;S.in=0;
    S.cone=.4+.07*f.sig;S.range=132+12*f.sig;S.spat=0},
  tick(f,e,m,rage){
    const D=FIGHTERS.medusa,S=f.s,Q=S.sp;
    S.age+=DT;
    if(S.spat>0)S.spat-=DT;
    if(!e.gone)S.head+=rg3lim(rg3wrap(f.aim-S.head),1.35*DT);          // the gaze comes round after the rival, slowly
    const d=gap(e,f)||1,front=!e.gone&&Math.abs(rg3wrap(f.aim-S.head))<S.cone&&d<S.range+e.r;
    if(S.rest>0)S.rest-=DT;
    const lit=front&&S.rest<=0&&S.hold<=0;
    S.in=lit?1:0;
    if(S.hold>0){
      S.hold-=DT;
      if(S.hold<=0){S.hold=0;S.rest=2;rg3snd(m,f,'rw_stone_crumble',e.x,e.y,.6)}      // nothing struck it: the stone falls away
    }else{
      S.stone=lit?Math.min(1,S.stone+DT/(1.9-.2*f.sig)):Math.max(0,S.stone-DT/8);
      if(S.stone>=1&&!e.gone){
        S.stone=0;S.hold=1.25+.25*f.sig;
        e.stunT=Math.max(e.stunT,S.hold);
        if(S.t>.2)S.t=.2;
        m.events.push({k:'text',x:e.x,y:e.y-e.r,txt:'Stone',col:'#d8ddd2',i:f.i});
        rg3snd(m,f,'rw_stone_turn',e.x,e.y,.9);
      }
    }
    // the snakes spit at what she is looking at
    if(S.rear>0){
      S.rear-=DT;
      if(S.rear<=0&&!e.gone){
        const sp=320,still=e.stunT>0,lead=still?0:d/sp*.6,an=datan2(e.y+e.vy*lead-f.y,e.x+e.vx*lead-f.x)+(m.rnd()-.5)*(still?0:.1);
        Q.push({x:f.x+dcos(an)*(f.r+8),y:f.y+dsin(an)*(f.r+8),vx:dcos(an)*sp,vy:dsin(an)*sp});
        S.spat=.18;
        rg3snd(m,f,'rw_snake_spit',f.x,f.y,.7);
      }
    }else{
      S.t-=DT;
      if(S.t<=0&&front){S.t=D.cd/f.spdMul;S.rear=.22}
    }
    const es=Q.length&&!e.gone?segs(e):null;
    for(let i=Q.length-1;i>=0;i--){
      const q=Q[i];
      q.x+=q.vx*DT;q.y+=q.vy*DT;
      if(q.x<0||q.x>AW||q.y<0||q.y>AW){m.events.push({k:'fx',n:'drops',x:rg3clamp(q.x,1),y:rg3clamp(q.y,1),num:4,col:'#9be05a',dir:datan2(-q.vy,-q.vx),spread:2,i:f.i});Q.splice(i,1);continue}
      if(e.gone)continue;
      if(rg3cut(es,q.x,q.y,2.5)){m.events.push({k:'parry',x:q.x,y:q.y});Q.splice(i,1);continue}
      if(dhyp(q.x-e.x,q.y-e.y)<e.r+3.5){
        Q.splice(i,1);
        if(S.hold>0){                                       // the statue shatters
          S.hold=0;S.rest=2;e.stunT=0;
          m.events.push({k:'fx',n:'shatter',x:e.x,y:e.y,num:14,col:'#a8aca4',r:e.r,i:f.i});
          m.events.push({k:'fx',n:'shake',r:4});
          rg3snd(m,f,'rw_stone_break',e.x,e.y,1.1);
          m.hurt(e,D.dmg*3*f.dmgMul*rage,f);m.knock(e,q,.8);
        }else{
          m.events.push({k:'fx',n:'drops',x:q.x,y:q.y,num:5,col:'#9be05a',dir:datan2(-q.vy,-q.vx),spread:2,i:f.i});
          m.hurt(e,D.dmg*f.dmgMul*rage,f);
        }
      }
    }
  }};
REWORK.medusa={
  idea:'',
  mech:'Her gaze is a beam of light from her eyes that turns after the rival slowly, so a rival close by can get round behind it. Stone creeps over a rival standing in the light (you see it go grey; about two seconds of light turns it all the way, and it wears off out of the light). Her snakes spit at whatever she is looking at. A rival fully turned stands as a statue for a moment, and the next spit to hit it shatters the stone for three times the damage; if none does, the stone falls away. After a statue her eyes stay shut for two seconds. Taken out: the instant "run at her face and you freeze" check, and the snake nip on touch.',
  look:"The gaze is a wedge of pale light with hard sides that fades along its length (no dotted edge, no line across its end), brighter when the rival is in it, gone while her eyes are shut. Stone is grey facets spreading across the rival's ball from the side the light falls on, until the game's own stone casing closes over it. Five snakes from the game's snake picture, larger: three stream out behind the way she looks, and the two beside her face rear and strike forward as they spit a bead of venom.",
  sound:'Five moments, all new.',
  sounds:[
    {name:'rw_snake_spit',when:'A snake rears and spits',want:'a snake\'s sharp hiss ending in a wet spit, under half a second'},
    {name:'rw_snake_spit_hit',when:'A spit lands on the rival',want:'a small wet slap of venom on stone with a faint sizzle'},
    {name:'rw_stone_turn',when:'The rival turns fully to stone',want:'stone grinding and setting hard: a low grating crunch that stops dead, about half a second'},
    {name:'rw_stone_break',when:'A spit shatters the statue',want:'a block of stone bursting apart: one heavy crack and falling rubble'},
    {name:'rw_stone_crumble',when:'The stone falls away without being struck',want:'loose gravel and stone flakes sliding off and scattering, light, short'},
    {name:'clang',when:'The rival\'s weapon knocks a spit out of the air (the game\'s own sound for a blocked shot)',want:'the sound the game plays now'}],
  needs:["A better snake (scaled, darker, with a hood or open mouth): the one in the game is a plain pale green tube with a white head."],
  weak:"The snakes are still the plain green ones, only fewer and larger. A fast rival close to her outruns the gaze and takes nothing; against those (Juggernaut, Bull, Cat) she loses nearly every fight and the stone never completes. A statue is a freeze of up to a second and a quarter: the owner marked freezes low (Clockmaker), and this is one, though earned in plain sight."};

// ===== Spartan: the thrust =====
// Shield and spear face its rival (S.head), and it turns to keep them there, but slowly (RG3_SPARTAN_TURN a second):
// a rival that moves fast across it gets round to its back. The spear is levelled within the shield's cover (S.sa). It is
// no longer a spinning arm: it rests short (S.len), and when the rival is before it within reach it draws back for a quarter of
// a second and darts out to more than twice its length, stopping on the rival's body; then it comes back and is ready
// again after a couple of seconds. At rest it still pricks whatever runs on to it. A blow from the front lands on the
// shield and does nothing (the shield is knocked back and rings); a blow in its back lands half as hard again.
// ph: 0 ready, 1 drawing back, 2 darting out, 3 held out, 4 coming back.
FIGHTERS.spartan={...FIGHTERS.spartan,arms:[],dmg:17.08,long:0.107,long3:0.087,cd:1.5,
  desc:'Turns its shield to its rival, slowly: nothing gets past it, and its spear darts out at whoever stands before it. Its back is bare.',
  sig:['Phalanx','A wider shield and a longer thrust'],sfx:{hit:'rw_spear_hit',shot:''}};
const RG3_SPARTAN_TURN=.55;
BEHAVE.spartan={
  init(f){
    const S=f.s,k=1+.3*((f.p&&f.p.reach)||0);
    S.head=datan2(f.vy,f.vx);f.ang=S.head;S.arc=.95+.18*f.sig;S.sa=0;
    S.l0=24*k;S.l1=(62+8*f.sig)*k;S.len=S.l0;S.ph=0;S.t=.8;S.hit=0;S.prod=0;S.clang=0;S.sh=0;S.back=0;S.from=S.l0;
  },
  tick(f,e,m,rage){
    const D=FIGHTERS.spartan,S=f.s;
    if(!e.gone)S.head+=rg3lim(rg3wrap(f.aim-S.head),RG3_SPARTAN_TURN*DT);       // it turns to face its rival, only so fast
    f.ang=S.head;
    if(S.clang>0)S.clang-=DT;
    if(S.sh>0)S.sh-=DT;
    if(S.back>0)S.back-=DT;
    if(S.prod>0)S.prod-=DT;
    const dx=e.x-f.x,dy=e.y-f.y;
    // The spear is levelled a little to either side of dead ahead (S.sa, as far as the shield covers), at where the
    // rival will be when a thrust would land (both taken to keep their present way). It only moves while it is not thrusting.
    let ready=false;
    if(S.ph<2){
      let want=0;
      if(!e.gone){
        const tt=S.ph===1?S.t+.05:.29,px=dx+((e.stunT>0?0:e.vx+e.kx)-f.vx-f.kx)*tt,py=dy+((e.stunT>0?0:e.vy+e.ky)-f.vy-f.ky)*tt,pd=dhyp(px,py),w=rg3wrap(datan2(py,px)-S.head);
        if(Math.abs(w)<1&&pd-e.r<f.r+S.l1*.94){want=rg3lim(w,.8);ready=Math.abs(w)<.84&&Math.abs(want-S.sa)<.14}
      }
      S.sa+=rg3lim(want-S.sa,6*DT);
    }
    const an=S.head+S.sa,c=dcos(an),s=dsin(an),along=dx*c+dy*s,side=Math.abs(dx*s-dy*c);
    if(S.ph===0){
      S.len=S.l0;
      if(S.t>0)S.t-=DT;
      else if(ready){S.ph=1;S.t=.24}
    }else if(S.ph===1){
      S.t-=DT;S.len=S.l0*(1-.55*rg3ease(1-S.t/.24));
      if(S.t<=0){S.ph=2;S.hit=0;rg3snd(m,f,'rw_spear_thrust',f.x,f.y,.8)}
    }else if(S.ph===2){
      S.len+=560*DT;
      if(S.len>=S.l1){S.len=S.l1;S.ph=3;S.t=.12}
    }else if(S.ph===3){
      S.t-=DT;if(S.t<=0){S.ph=4;S.t=.3;S.from=S.len}
    }else{
      S.t-=DT;S.len=S.l0+(S.from-S.l0)*rg3ease(S.t/.3);
      if(S.t<=0){S.ph=0;S.len=S.l0;S.t=D.cd/f.spdMul}
    }
    // what the spear meets: the rival's body (it stops on the surface) and the rival's minions
    const x1=f.x+c*f.r,y1=f.y+s*f.r,out=S.ph===2||S.ph===3;
    if(!e.gone&&along>0){
      const reach=e.r+WEAPON_HALF;
      if(side<reach){
        const stop=along-Math.sqrt(reach*reach-side*side)-f.r;          // how long the spear can be before it is in the body
        if(S.len>=stop&&stop>-e.r){
          if(out&&!S.hit){
            S.hit=1;S.len=Math.max(4,stop);S.ph=3;S.t=.14;
            m.hurt(e,D.dmg*f.dmgMul*rage,f);
            m.shove(e,c,s,KICK*1.25);m.shove(f,-c,-s,KICK*.3);
          }else if(!out&&S.prod<=0&&S.ph!==1){
            S.prod=.6/f.spdMul;
            m.hurt(e,D.dmg*.3*f.dmgMul*rage,f);
            m.shove(e,c,s,KICK*.6);m.shove(f,-c,-s,KICK*.2);
          }
        }
      }
    }
    const x2=f.x+c*(f.r+S.len),y2=f.y+s*(f.r+S.len);
    for(const q of m.minions)if(q.own!==f.i&&!(q.icd>0)&&distPS(q.x,q.y,x1,y1,x2,y2)<q.r+WEAPON_HALF){q.hp-=D.dmg*(out?1:.3);q.icd=.3}
  },
  guard(f,src,dmg,m){
    const S=f.s,a=datan2(src.y-f.y,src.x-f.x),d=Math.abs(rg3wrap(S.head-a));
    if(d<S.arc){
      if(S.clang<=0){
        const sx=f.x+dcos(S.head)*f.r,sy=f.y+dsin(S.head)*f.r;
        m.events.push({k:'fx',n:'flash',x:sx,y:sy,r:16,i:f.i});
        m.events.push({k:'fx',n:'sparks',x:sx,y:sy,num:9,col:'#ecc27a',dir:a,spread:1.8,i:f.i});
        rg3snd(m,f,'rw_shield_ring',sx,sy,Math.min(1.1,.6+dmg/60));
        S.sh=.2;
      }
      S.clang=.22;return 0;
    }
    if(d>2.2){S.back=.25;return 1.5}                        // struck in its bare back
    return 1;
  }};
REWORK.spartan={
  idea:'',
  mech:'It acts now. Shield and spear face its rival, and it turns to keep them there, but only slowly, so a quick rival gets round to its bare back (a blow there lands half as hard again). It used to face the way it happened to be rolling. The spear rests short; when the rival is ahead of it the spear draws back for a quarter of a second and darts out to more than twice its length, throwing the rival back, then returns and is ready again about two seconds later. At rest it only pricks. A blow from the front lands on the shield: nothing gets through, the shield is knocked back against the ball and rings. Taken out: the spear as a fixed arm that only hurt what ran on to it.',
  look:"Only what the thrust needs: the spear is a longer, slimmer one (a new picture) that slides out of the ball to twice its length instead of being stretched, and the shield is knocked back against the ball and flashes when a blow lands on it. Shield, emblem and colours are the game's.",
  sound:'Three moments, all new.',
  sounds:[
    {name:'rw_spear_thrust',when:'The spear darts out',want:'a long wooden shaft thrust hard through the air: one short, low whoosh'},
    {name:'rw_spear_hit',when:'The spear point goes in (the thrust, and the prick of the resting spear)',want:'a spear point punching into leather and flesh: a hard, short stab'},
    {name:'rw_shield_ring',when:'A blow lands on the shield and is stopped',want:'a bronze shield struck by iron: a full ringing clang with a little bell-like tail, not a thin tink'}],
  needs:[],
  weak:"It now turns to face its rival (slowly: half a radian a second), which is new; it used to face the way it was rolling. Fights against other slow, guarded fighters (Captain, Duelist, Troll) run long, 35 to 40 seconds. It has no answer to what comes from behind or from far away (Cat, Comet, Archer, Cowboy)."};

// ===== Alchemist =====
// The rules are the game's own, blow for blow (same numbers, same use of the random stream): only the events that
// carry sounds and effects differ. Fire and acid are lobbed at where the rival stands and leave a pool; the third
// flask is a tonic that lands ahead of the Alchemist and heals whoever reaches it first.
function rg3flaskFx(m,q,r,f){
  if(q.k===0){
    m.events.push({k:'fx',n:'explode',x:q.x,y:q.y,r:r*.7,i:f.i});
    rg3snd(m,f,'rw_flask_fire',q.x,q.y,.9);
  }else if(q.k===1){
    m.events.push({k:'fx',n:'shards',x:q.x,y:q.y,num:5,col:'#e8f6ff',lo:50,hi:150,i:f.i});
    m.events.push({k:'fx',n:'drops',x:q.x,y:q.y,num:14,col:'#9fdc48',dir:-1.5708,spread:5,lo:40,hi:150,i:f.i});
    rg3snd(m,f,'rw_flask_acid',q.x,q.y,.9);
  }else if(!q.at)rg3snd(m,f,'rw_flask_tonic',q.x,q.y,.6);
}
FIGHTERS.alchemist={...FIGHTERS.alchemist,sfx:{hit:'rw_flask_burn',shot:'rw_flask_throw'}};
BEHAVE.alchemist={
  init(f,m){const S=f.s;S.fl=[];S.pools=[];S.t=.8;S.k=(m.rnd()*3)|0;S.acidT=0;S.acidOn=0},
  tick(f,e,m,rage){
    const D=FIGHTERS.alchemist,S=f.s;
    S.t-=DT;
    if(S.t<=0&&!e.gone){
      S.t=D.cd/f.spdMul;
      const k=S.k;S.k=(k+1)%3;
      S.fl.push({k,x0:f.x,y0:f.y,x:k===2?rg3clamp(f.x+f.vx*.75,16):e.x,y:k===2?rg3clamp(f.y+f.vy*.75,16):e.y,t:0});
      m.events.push({k:'shot',x:f.x,y:f.y,i:f.i});
    }
    for(let i=S.fl.length-1;i>=0;i--){
      const q=S.fl[i];
      q.t+=DT;
      if(q.t<.5)continue;
      S.fl.splice(i,1);
      const r=q.k===2?17:30+5*f.sig;
      S.pools.push({k:q.k,x:q.x,y:q.y,r,t:0,life:q.k===2?5:3+.7*f.sig,cd:0});
      if(q.k===2)q.at=dhyp(f.x-q.x,f.y-q.y)<r+f.r||(!e.gone&&dhyp(e.x-q.x,e.y-q.y)<r+e.r);      // someone is on it as it lands (only for which sound is heard)
      rg3flaskFx(m,q,r,f);
      if(q.k<2&&!e.gone&&dhyp(e.x-q.x,e.y-q.y)<r+e.r*.5)m.hurt(e,D.dmg*.7*f.dmgMul*rage,f);   // caught by the splash
    }
    for(let i=S.pools.length-1;i>=0;i--){
      const q=S.pools[i];
      q.t+=DT;
      if(q.cd>0)q.cd-=DT;
      const inE=!e.gone&&dhyp(e.x-q.x,e.y-q.y)<q.r+e.r*.4;
      if(q.k===0){if(inE&&q.cd<=0){q.cd=.4;m.hurt(e,D.dmg*.5*f.dmgMul*rage,f)}}
      else if(q.k===1){
        if(inE){S.acidT=1.2;if(q.cd<=0){q.cd=.5;m.hurt(e,D.dmg*.25*f.dmgMul*rage,f)}}
      }else{
        const who=dhyp(f.x-q.x,f.y-q.y)<q.r+f.r?f:inE||(!e.gone&&dhyp(e.x-q.x,e.y-q.y)<q.r+e.r)?e:null;
        if(who){
          const h=Math.min(who.max*.09,who.max-who.hp);
          if(h>.05){who.hp+=h;m.events.push({k:'heal',x:who.x,y:who.y,dmg:h,i:who.i})}
          rg3snd(m,f,'rw_tonic_drink',q.x,q.y,.8);
          S.pools.splice(i,1);continue;
        }
      }
      if(q.t>q.life)S.pools.splice(i,1);
    }
    // acid eats at whatever protects the rival: for a moment after touching it, every hit lands 40% harder
    if(S.acidT>0){S.acidT-=DT;if(!S.acidOn){S.acidOn=1;e.armor*=1.4}}
    else if(S.acidOn){S.acidOn=0;e.armor/=1.4}
  }};
REWORK.alchemist={
  idea:'',
  mech:'',
  look:"Every picture is new. Fire is one rolling ball of the engine's real fire (the same film as an explosion), kept alight over the soot the burst leaves, with small flames at its edge. Acid is a pool of liquid with an uneven outline, a dark wet edge, a bright lip where the lamp catches it, the floor showing through where it is thin, glints, and bubbles that swell and burst. The tonic is the bottle itself lying on the floor, with the game's green plus signs (what healing looks like everywhere) rising from it. Flasks in the air are larger and throw a shadow. Acid on the rival is small wet drops, not blobs. Taken out: every flat blob, the burnt-spill patch, the word 'Corroded'.",
  sound:'Six moments, all new.',
  sounds:[
    {name:'rw_flask_throw',when:'It lobs a flask',want:'a short underarm throw: cloth and a light whoosh, with a faint slosh of liquid in glass'},
    {name:'rw_flask_fire',when:'The fire flask bursts',want:'a glass bottle smashing and its oil catching at once: a smash and a soft whoomp of flame'},
    {name:'rw_flask_acid',when:'The acid flask bursts',want:'a glass bottle smashing on stone followed by a sharp hiss of acid'},
    {name:'rw_flask_tonic',when:'The tonic bottle lands on the floor',want:'a small corked glass bottle landing and rolling on stone without breaking: one clink and a short roll'},
    {name:'rw_tonic_drink',when:'A fighter reaches the tonic',want:'a cork popped and one quick gulp, or a bright refreshing glug: short and clearly good news'},
    {name:'rw_flask_burn',when:'The rival is burnt by the fire or stung by the acid (while it stands in a pool, about twice a second)',want:'a brief sizzle or scorch, soft enough to hear twice a second without tiring'}],
  needs:[],
  weak:"The tonic lands where the Alchemist is about to be, so it is nearly always drunk the moment it lands and the bottle is rarely seen lying there (that is the rule as it stands in the game; changing it would change the fights). The acid still makes the rival take 40% more from everything for a moment, which nothing but the drops on its ball shows."};

// ===== Gladiator: the net and the tridents =====
// The net is thrown first and again a few seconds after the last one came off. A netted rival is not held: it goes on
// its way at a little over half its speed with the net over it (S.on is how long is left). Tridents are thrown all
// fight long, one every second and a half, and three times as often at a rival in the net. A weapon knocks one out of
// the air. One that hits stays in the rival for a moment (S.in, for the drawing); one that misses comes down just
// beyond where it was aimed and stands in the floor (S.stuck) for seven seconds, and a rival that runs on to it is
// jabbed and knocks it flat.
FIGHTERS.gladiator={...FIGHTERS.gladiator,dmg:9.76,long:0.035,long3:0.057,cd:3.4,
  desc:'Throws a net that slows its rival, and hurls tridents. The ones that miss stand in the floor, points up.',
  sig:['Weighted net','A wider net that stays on for longer, and more tridents left standing'],sfx:{hit:'rw_trident_hit',shot:''}};
BEHAVE.gladiator={
  init(f){const S=f.s;S.net=null;S.on=0;S.onT=1;S.t=.9;S.tt=1.5;S.arm=0;S.tr=[];S.stuck=[];S.in=[];S.drop=null;S.max=4+f.sig},
  tick(f,e,m,rage){
    const D=FIGHTERS.gladiator,S=f.s,T=S.tr,K=S.stuck,d=gap(e,f)||1;
    if(S.arm>0)S.arm-=DT;
    if(S.drop){S.drop.t-=DT;if(S.drop.t<=0)S.drop=null}
    if(S.on>0){
      S.on-=DT;
      if(!e.gone&&e.stunT<=0){e.x-=e.vx*.45*DT;e.y-=e.vy*.45*DT}            // under the net it covers little more than half the ground
      if(S.on<=0){S.on=0;S.t=D.cd/f.spdMul;S.drop={x:e.x,y:e.y,t:.8,r:e.r+4};rg3snd(m,f,'rw_net_fall',e.x,e.y,.5)}
    }else if(S.net){
      const q=S.net;
      q.x+=q.vx*DT;q.y+=q.vy*DT;q.d+=330*DT;
      if(!e.gone&&dhyp(q.x-e.x,q.y-e.y)<e.r+q.r){
        S.net=null;S.on=S.onT=2.2+.5*f.sig;
        if(S.tt>.3)S.tt=.3;
        m.hurt(e,D.dmg*.3*f.dmgMul*rage,f);
        rg3snd(m,f,'rw_net_land',e.x,e.y,.9);
      }else if(q.d>q.range||q.x<0||q.x>AW||q.y<0||q.y>AW){                   // it falls empty
        S.net=null;S.t=D.cd/f.spdMul;S.drop={x:rg3clamp(q.x,8),y:rg3clamp(q.y,8),t:.8,r:q.r+6};
        rg3snd(m,f,'rw_net_fall',S.drop.x,S.drop.y,.5);
      }
    }else{
      S.t-=DT;
      if(S.t<=0&&!e.gone){
        const lead=d/330*.75,an=datan2(e.y+e.vy*lead-f.y,e.x+e.vx*lead-f.x)+(m.rnd()-.5)*.1;
        S.net={x:f.x,y:f.y,vx:dcos(an)*330,vy:dsin(an)*330,d:0,range:185+20*f.sig,r:11+3*f.sig};
        rg3snd(m,f,'rw_net_throw',f.x,f.y,.8);
      }
    }
    S.tt-=DT;
    if(S.tt<=0&&!e.gone){
      const net=S.on>0,sp=310,lead=d/sp*(net?.5:.15),tx=e.x+e.vx*lead,ty=e.y+e.vy*lead,an=datan2(ty-f.y,tx-f.x)+(m.rnd()-.5)*.08;
      S.tt=(net?1:1.9)/f.spdMul;S.arm=.25;
      T.push({x:f.x+dcos(an)*(f.r+19),y:f.y+dsin(an)*(f.r+19),vx:dcos(an)*sp,vy:dsin(an)*sp,an,d:0,range:Math.max(30,dhyp(tx-f.x,ty-f.y)-f.r-19+e.r+16)});
      rg3snd(m,f,'rw_trident_throw',f.x,f.y,.7);
    }
    const es=T.length&&!e.gone?segs(e):null;
    for(let i=T.length-1;i>=0;i--){                        // tridents in the air (x, y is the point of the middle prong)
      const q=T[i];
      q.x+=q.vx*DT;q.y+=q.vy*DT;q.d+=310*DT;
      if(es&&rg3cut(es,q.x,q.y,1.5)){
        m.events.push({k:'parry',x:q.x,y:q.y});T.splice(i,1);continue}
      if(!e.gone&&dhyp(q.x-e.x,q.y-e.y)<e.r+2){
        S.in.push({a:datan2(q.y-e.y,q.x-e.x),an:q.an,t:1.2});if(S.in.length>4)S.in.shift();
        m.hurt(e,D.dmg*f.dmgMul*rage,f);m.shove(e,dcos(q.an),dsin(q.an),KICK*.35);
        T.splice(i,1);continue}
      if(q.d>=q.range||q.x<3||q.x>AW-3||q.y<3||q.y>AW-3){  // it comes down and stands in the floor
        const x=rg3clamp(q.x,3),y=rg3clamp(q.y,3);
        K.push({x,y,an:q.an,t:7,age:0});if(K.length>S.max)K.shift();
        m.events.push({k:'fx',n:'sparks',x,y,num:4,col:'#d7dde2',dir:q.an+D_PI,spread:2,lo:40,hi:130,i:f.i});
        rg3snd(m,f,'rw_trident_floor',x,y,.6);
        T.splice(i,1)}
    }
    for(let i=K.length-1;i>=0;i--){                        // the ones standing in the floor
      const q=K[i];
      q.t-=DT;q.age+=DT;
      if(q.t<=0){K.splice(i,1);continue}
      if(!e.gone&&q.age>.35&&dhyp(q.x-e.x,q.y-e.y)<e.r+3){
        m.events.push({k:'fx',n:'shards',x:q.x,y:q.y,num:4,col:'#b9803a',lo:40,hi:120,i:f.i});
        m.hurt(e,D.dmg*.6*f.dmgMul*rage,f);
        K.splice(i,1)}
    }
    for(let i=S.in.length-1;i>=0;i--){S.in[i].t-=DT;if(S.in[i].t<=0)S.in.splice(i,1)}
  }};
REWORK.gladiator={
  idea:'',
  mech:'The net no longer pins. A netted rival keeps moving, at a little over half its speed, with the net over it for two and a half seconds. Tridents are thrown all fight long (one every second and a half, three times as often at a rival in the net); one that hits stays standing in the rival for a moment, and one that misses comes down and stands in the floor for seven seconds: a rival that runs on to it is jabbed and knocks it flat. A weapon knocks a trident out of the air. Taken out: the pin, and the half-hearted poke it made without a net.',
  look:"One trident picture at one size everywhere: in its hand (drawn back before each throw), in the air with its shadow, standing in the rival's ball, and standing in the floor (leaning back the way it came, the stone cracked at its points, a long shadow). The net opens as it flies, drops over the rival's ball and rides on it, slips as it comes off and lies in a heap for a moment. Taken out: the net drawn twice, the dust.",
  sound:'Six moments, all new.',
  sounds:[
    {name:'rw_net_throw',when:'It casts the net',want:'a heavy rope net whirled and let go: a whirring whoosh with the rattle of lead weights'},
    {name:'rw_net_land',when:'The net lands over the rival',want:'a weighted rope net slapping down over a body: a thick thump and the clack of weights'},
    {name:'rw_net_fall',when:'The net falls to the floor (a miss, or it slips off the rival)',want:'rope and small weights dropping in a heap on stone, soft'},
    {name:'rw_trident_throw',when:'It hurls a trident',want:'a heavy spear thrown hard: a short effortful whoosh'},
    {name:'rw_trident_hit',when:'A trident goes into the rival (also when the rival runs on to one standing in the floor)',want:'three steel prongs punching in: a meaty, metallic thunk'},
    {name:'rw_trident_floor',when:'A trident that missed sticks in the floor',want:'steel points biting into stone and the shaft quivering: a chunk with a short wooden shudder'},
    {name:'clang',when:'The rival\'s weapon knocks a trident out of the air (the game\'s own sound for a blocked shot)',want:'the sound the game plays now'}],
  needs:[],
  weak:"Tridents that miss are fewer than hoped: about two or three a fight stand in the floor (most throws hit, above all at a netted rival). The net over a ball is a lattice the same size as the ball and can hide its emblem."};

// ===== Samurai: the draw-cut =====
// Blade home, it waits (ph 0). When the rival comes within reach it sets for a moment (ph 1: no cut yet, so a rival
// thrown clear in that time is missed), then the blade comes out of the scabbard and across in one sweep (ph 2) that
// cuts what is within its reach and throws it back, is held out (ph 3), and is then slid home, slowly: the cut is
// ready again only when the guard meets the scabbard (ph 4, S.t of S.T left). S.head is the way it faces (where it is
// going, brought round smoothly): the scabbard is worn on that side of it.
FIGHTERS.samurai={...FIGHTERS.samurai,dmg:32.11,long:0.088,long3:0.085,cd:2.9,
  sfx:{hit:'rw_katana_cut',shot:''}};
BEHAVE.samurai={
  init(f){const S=f.s;S.ph=4;S.t=S.T=.8;S.dir=0;S.hit=0;S.head=datan2(f.vy,f.vx);S.side=1},
  tick(f,e,m,rage){
    const D=FIGHTERS.samurai,S=f.s,reach=f.r+e.r+30+7*f.sig;
    S.head+=rg3lim(rg3wrap(datan2(f.vy,f.vx)-S.head),6*DT);
    if(S.ph===4){
      S.t-=DT;
      if(S.t<=0){S.ph=0;rg3snd(m,f,'rw_katana_home',f.x,f.y,.6)}
      return;
    }
    const d=gap(e,f)||1;
    if(S.ph===0){
      if(!e.gone&&d<reach){S.ph=1;S.t=.14;S.dir=f.aim}
      return;
    }
    S.t-=DT;
    if(S.ph===1){
      if(S.t<=0){S.ph=2;S.t=.1;S.hit=0;if(!e.gone)S.dir=f.aim;rg3snd(m,f,'rw_katana_draw',f.x,f.y,.9)}
    }else if(S.ph===2){
      if(!S.hit&&S.t<=.05){
        S.hit=1;
        if(!e.gone&&d<reach+20){
          m.events.push({k:'fx',n:'slash',x:e.x,y:e.y,dir:f.aim+1.5708,r:e.r*2.4,col:'#ffffff',life:.2,i:f.i});
          m.events.push({k:'fx',n:'shake',r:3.5});
          m.hurt(e,D.dmg*f.dmgMul*rage,f);m.knock(e,f);
        }
      }
      if(S.t<=0){S.ph=3;S.t=.3}
    }else if(S.t<=0){S.ph=4;S.t=S.T=D.cd*(1-.15*f.sig)/f.spdMul}
  }};
REWORK.samurai={
  idea:'',
  mech:'The same one cut, made visible. With the blade home it waits; when the rival comes within reach it sets for a blink, then the real blade leaves the scabbard and sweeps across in one stroke that throws the rival back. The blade is held out for a moment and then slides home little by little: the bare steel you can still see is the time left before it can cut again. Taken out: nothing; the cut used to land the instant the rival was in reach, with only a white line to show it.',
  look:"A new katana (a slim blade, red-wrapped hilt, gold collar) in place of the broad grey one. It is worn at the hip: the scabbard lies along its side on the left of the way it faces, mouth forward, in red lacquer. Sheathed, only the hilt shows ahead of the mouth. The cut is the blade itself swept from the hip through the rival, with one white flash where it lands; afterwards the point goes to the scabbard's mouth and the blade slides home. Taken out: the white beam, the second crescent, the sparks.",
  sound:'Three moments, all new.',
  sounds:[
    {name:'rw_katana_draw',when:'The blade leaves the scabbard and sweeps',want:'a sword drawn fast from a wooden scabbard straight into a cut: a bright steel "shing" and a tight whoosh, under half a second'},
    {name:'rw_katana_cut',when:'The cut lands',want:'one clean, heavy sword cut through cloth and flesh: sharp, no ringing metal'},
    {name:'rw_katana_home',when:'The blade is home and the guard clicks on the scabbard',want:'the last inch of a blade sliding into a wooden scabbard and the guard clicking shut: soft slide, firm click'}],
  needs:["A scabbard of its own (the one drawn is the blade's own outline, broadened and coloured)."],
  weak:"The blade is slim, like the Knight's, and at fight size the scabbard is a dark red sliver. The move from the end of the cut to the point-at-the-mouth pose takes a sixth of a second and is the least natural part. About one cut in seven misses because the rival was knocked clear while it set."};

// ===== Viking: more axes as it bleeds =====
// Axes thrown at where the rival is going, as before. Its fury now comes in steps you can count: above two thirds of
// its health it has one axe in hand, below that two, below one third three (S.st), and with each one it throws more
// often (the wait is 1, .62, .4 of its time). Gaining an axe it roars. An axe that misses bites into the wall and
// hangs there for a moment (S.stuck: only seen).
FIGHTERS.viking={...FIGHTERS.viking,dmg:6.58,long:-0.04,long3:0.006,cd:1.5,
  desc:'Hurls spinning axes. Each third of its health it loses puts another axe in its hands, and it throws faster.',
  sfx:{hit:'axe',shot:'whoosh'}};
const RG3_FURY=[1,.62,.4];
BEHAVE.viking={
  init(f){const S=f.s;S.axes=[];S.stuck=[];S.t=.7;S.st=1;S.roar=0;S.n=0;S.thr=0},
  tick(f,e,m,rage){
    const D=FIGHTERS.viking,S=f.s,A=S.axes,K=S.stuck;
    const st=f.hp<f.max/3?3:f.hp<f.max*2/3?2:1;
    if(st>S.st){S.roar=.7;if(S.t>.4)S.t=.4;rg3snd(m,f,'rw_viking_roar',f.x,f.y,.9)}
    S.st=st;
    if(S.roar>0)S.roar-=DT;
    if(S.thr>0)S.thr-=DT;
    S.t-=DT;
    if(S.t<=0&&!e.gone){
      S.t=D.cd*RG3_FURY[st-1]/f.spdMul;S.n++;S.thr=.16;
      const sp=235+30*f.sig,d=gap(e,f)||1,lead=d/sp*.7,an=datan2(e.y+e.vy*lead-f.y,e.x+e.vx*lead-f.x)+(m.rnd()-.5)*.16;
      A.push({x:f.x+dcos(an)*f.r,y:f.y+dsin(an)*f.r,vx:dcos(an)*sp,vy:dsin(an)*sp,r:7+2*f.sig,rot:an});
      m.events.push({k:'shot',x:f.x,y:f.y,i:f.i});
    }
    for(let i=A.length-1;i>=0;i--){
      const q=A[i];
      q.x+=q.vx*DT;q.y+=q.vy*DT;q.rot+=15*DT;
      if(!e.gone&&dhyp(q.x-e.x,q.y-e.y)<e.r+q.r){
        m.events.push({k:'fx',n:'shards',x:q.x,y:q.y,num:3,col:'#c9a877',dir:datan2(q.vy,q.vx)+3.1416,spread:2,i:f.i});
        m.hurt(e,D.dmg*(1+.15*f.sig)*f.dmgMul*rage,f);m.knock(e,q);A.splice(i,1);continue}
      if(q.x<2||q.x>AW-2||q.y<2||q.y>AW-2){                // it bites into the wall
        const x=rg3clamp(q.x,2),y=rg3clamp(q.y,2);
        K.push({x,y,an:datan2(q.vy,q.vx),t:1.5,r:q.r});if(K.length>6)K.shift();
        m.events.push({k:'fx',n:'sparks',x,y,num:4,col:'#d7dde2',dir:datan2(-q.vy,-q.vx),spread:2,lo:40,hi:130,i:f.i});
        rg3snd(m,f,'chop',x,y,.35,1.2);
        A.splice(i,1)}
    }
    for(let i=K.length-1;i>=0;i--){K[i].t-=DT;if(K[i].t<=0)K.splice(i,1)}
  }};
REWORK.viking={
  idea:'',
  mech:'Its fury comes in steps you can count on the Viking itself. It starts with one axe in hand; when it has lost a third of its health a second axe comes to its other hand and it roars, and at two thirds lost a third. With each axe it throws more often (about half as often again, then more than twice as often as at the start). Until now the throws sped up little by little with nothing to show it. An axe that misses now bites into the wall and hangs there a moment.',
  look:"The axes are the game's axe picture, a third larger everywhere, with a shadow under the ones in the air. It holds as many as its fury has steps (one, two, three), a new one coming to hand as it roars, and the hand that has just thrown is empty for a moment. An axe that misses hangs in the wall. Taken out: the embers round it.",
  sound:'The throw and the hit are the sounds it has. Two new moments: the roar, and an axe biting into the wall (the game\'s own chop, quiet).',
  sounds:[
    {name:'whoosh',when:'It throws an axe (unchanged)',want:'the sound the game plays now'},
    {name:'axe',when:'An axe hits the rival (unchanged)',want:'the sound the game plays now'},
    {name:'rw_viking_roar',when:'It loses a third of its health and takes up another axe',want:'a short battle roar from a big man, one breath, angry not comic'},
    {name:'chop',when:'An axe that missed bites into the wall (the game\'s chop, quiet)',want:'an axe thudding into timber'}],
  needs:[],
  weak:"The axe picture is dark (iron and dark wood) and does not stand out on the floor as the Knight's sword does. Three axes round the ball at once come close to 'things stuck on a ball'."};

// ===== Emperor: the guard =====
// Guards circle it. They do two things, and each costs the guard that does it:
//   - every few seconds the Emperor sends one at its rival: the guard nearest the rival leaves the ring and charges
//     (st 5: it runs at the rival, turning only so fast). If it gets there it stabs, hard, and breaks; a weapon in
//     its way cuts it down, and one that has not arrived within two seconds falls.
//   - a blow from a guard's side is the guard's: it steps out of the ring into the blow and stands there between the
//     Emperor and its attacker (st 4) for RG3_HOLD seconds, taking the WHOLE of every blow from that side; then it
//     is knocked away across the floor and breaks (st 3).
// One fallen guard at a time is replaced: a new one marches in from the nearest wall to the empty place (st 2).
// Until this rework the ring also stabbed whatever touched it; it no longer does (that was most of its strength
// against anyone who had to come close, and none against anyone who did not).
// A guard: st 1 in the ring, 0 gone, 2 marching in (u = how far along), 3 knocked away (t = how long it tumbles),
// 4 holding (ha = where it stands, t = time left, k = how far it has stepped out), 5 charging (h = heading, t = time left).
const RG3_CALL=2,RG3_GUARDS=4,RG3_HOLD=.6;
FIGHTERS.emperor={...FIGHTERS.emperor,dmg:15.6,long:0.174,long3:0.274,cd:3.6,
  desc:'Guards circle it. They step into the blows meant for it, and it sends them one by one to charge its rival.',
  sig:['Old Guard','More guards, and the fallen are replaced sooner'],sfx:{hit:'rw_guard_stab',shot:''}};
BEHAVE.emperor={
  init(f){
    const n=RG3_GUARDS+((f.sig+1)>>1),S=f.s;
    S.g=[];S.rot=0;S.call=0;S.t=1.4;S.ord=0;
    for(let k=0;k<n;k++)S.g.push({a:k/n*6.2832,st:1,x:f.x,y:f.y,t:0,u:0,x0:0,y0:0,vx:0,vy:0,l:0,la:0,h:0,bl:0,ha:0,fa:0,k:0});
  },
  tick(f,e,m,rage){
    const D=FIGHTERS.emperor,S=f.s,R=f.r+13;
    S.rot+=2.2*f.spdMul*DT;
    if(S.ord>0)S.ord-=DT;
    // the order to charge: the guard in the ring nearest the rival goes
    S.t-=DT;
    if(S.t<=0&&!e.gone){
      let best=null,bd=9;
      for(const q of S.g)if(q.st===1){const d=Math.abs(rg3wrap(S.rot+q.a-f.aim));if(d<bd){bd=d;best=q}}
      if(best){
        S.t=D.cd/f.spdMul;S.ord=.3;
        best.st=5;best.t=2;best.h=S.rot+best.a;
        rg3snd(m,f,'rw_guard_charge',best.x,best.y,.7);
      }
    }
    let down=null,busy=false,es=null;
    for(const q of S.g){
      const sx=f.x+dcos(S.rot+q.a)*R,sy=f.y+dsin(S.rot+q.a)*R;
      if(q.l>0)q.l-=DT;
      if(q.bl>0)q.bl-=DT;
      if(q.st===1){q.x=sx;q.y=sy}
      else if(q.st===4){                                    // it stands between the Emperor and its attacker
        if(!e.gone)q.ha+=rg3lim(rg3wrap(f.aim-q.ha),5*DT);
        q.k=Math.min(1,q.k+DT/.12);q.t-=DT;
        q.x=f.x+dcos(q.ha)*(R+5*q.k);q.y=f.y+dsin(q.ha)*(R+5*q.k);
        if(q.t<=0){                                         // it has taken all it can: it is knocked away and breaks
          const c=dcos(q.fa),s=dsin(q.fa),sd=rg3wrap(q.ha-q.fa)<0?-1:1;
          q.st=3;q.t=.5;q.vx=(-s*sd*.9-c*.3)*200;q.vy=(c*sd*.9-s*.3)*200;
          rg3snd(m,f,'rw_guard_down',q.x,q.y,.7);
        }
      }else if(q.st===3){
        q.x+=q.vx*DT;q.y+=q.vy*DT;q.vx*=.95;q.vy*=.95;q.t-=DT;
        if(q.x<6){q.x=6;q.vx=Math.abs(q.vx)}else if(q.x>AW-6){q.x=AW-6;q.vx=-Math.abs(q.vx)}
        if(q.y<6){q.y=6;q.vy=Math.abs(q.vy)}else if(q.y>AW-6){q.y=AW-6;q.vy=-Math.abs(q.vy)}
        if(q.t<=0){q.st=0;m.events.push({k:'fx',n:'shards',x:q.x,y:q.y,num:6,col:'#8f9bb8',lo:40,hi:140,i:f.i})}
      }else if(q.st===5){
        q.t-=DT;
        if(!e.gone)q.h+=rg3lim(rg3wrap(datan2(e.y-q.y,e.x-q.x)-q.h),8*DT);
        q.x=rg3clamp(q.x+dcos(q.h)*265*DT,6);q.y=rg3clamp(q.y+dsin(q.h)*265*DT,6);
        let end=q.t<=0?1:0;
        if(!e.gone){
          if(dhyp(e.x-q.x,e.y-q.y)<e.r+7){                   // it gets there: one stab, and it is done
            m.hurt(e,D.dmg*f.dmgMul*rage,f);m.knock(e,q,.35);end=2;
          }else{
            if(!es)es=segs(e);
            if(q.t<1.8&&rg3cut(es,q.x,q.y,5))end=1;          // cut down on its way
          }
        }
        if(end){
          q.st=0;
          m.events.push({k:'fx',n:'shards',x:q.x,y:q.y,num:6,col:'#8f9bb8',lo:40,hi:140,i:f.i});
          if(end===1)rg3snd(m,f,'rw_guard_down',q.x,q.y,.7);
        }
      }else if(q.st===2){
        busy=true;
        q.u+=DT/.7;
        const u=rg3ease(q.u);q.x=q.x0+(sx-q.x0)*u;q.y=q.y0+(sy-q.y0)*u;
        if(q.u>=1){q.st=1;q.x=sx;q.y=sy;rg3snd(m,f,'rw_guard_back',sx,sy,.6)}
      }else if(!down)down=q;
    }
    if(down&&!busy){
      S.call+=DT;
      if(S.call>=(RG3_CALL-(f.sig>=2?.7:0))/f.spdMul){
        S.call=0;down.st=2;down.u=0;
        const l=f.x,r=AW-f.x,t=f.y,b=AW-f.y,mn=Math.min(l,r,t,b);                   // in through the nearest wall
        down.x0=mn===l?-7:mn===r?AW+7:f.x;down.y0=mn===l||mn===r?f.y:mn===t?-7:AW+7;
        down.x=down.x0;down.y=down.y0;
      }
    }else if(!down)S.call=0;
  },
  guard(f,src,dmg,m){
    const S=f.s,a=datan2(src.y-f.y,src.x-f.x);
    if(!(dmg>0))return 1;
    let best=null,bd=1.1;
    for(const q of S.g)if(q.st===4){const d=Math.abs(rg3wrap(q.ha-a));if(d<bd){bd=d;best=q}}      // one already standing on that side takes this one too
    if(!best){
      bd=1.06;                                              // otherwise only a guard on the attacker's side of the ring can step in
      for(const q of S.g)if(q.st===1){const d=Math.abs(rg3wrap(S.rot+q.a-a));if(d<bd){bd=d;best=q}}
      if(!best)return 1;
      best.st=4;best.t=RG3_HOLD;best.k=0;best.ha=S.rot+best.a;best.bl=0;
    }
    best.fa=a;
    if(best.bl>0)return 0;
    best.bl=.3;
    m.events.push({k:'fx',n:'flash',x:best.x,y:best.y,r:14,i:f.i});
    m.events.push({k:'fx',n:'sparks',x:best.x,y:best.y,num:8,col:'#ffffff',dir:a,spread:2,lo:80,hi:230,life:.22,i:f.i});
    rg3snd(m,f,'rw_guard_block',best.x,best.y,Math.min(1.1,.6+dmg/60));
    return 0;
  }};
REWORK.emperor={
  idea:'',
  mech:'The guards now do two things you can watch, and each costs the guard that does it. A blow from a guard\'s side: that guard steps out of the ring into it and stands between the Emperor and its attacker for one second, taking the whole of every blow from that side, then is knocked away across the floor and breaks. And every few seconds the Emperor sends the guard nearest its rival to charge: it runs at the rival and stabs hard, then breaks; a weapon in its way cuts it down. One fallen guard at a time is replaced: a new one marches in from the nearest wall. Taken out: each guard\'s hidden health (it soaked part of a blow and let the rest through, shown only by a thin red arc), guards reappearing out of nothing, and the ring stabbing whatever brushed it.',
  look:"",
  sound:'Five moments, all new.',
  sounds:[
    {name:'rw_guard_charge',when:'The Emperor sends a guard to charge',want:'a short barked order and a small soldier breaking into a run: one sharp shout, quick boots'},
    {name:'rw_guard_stab',when:'The charging guard reaches the rival and stabs',want:'a short blade driven in at a run: a hard, quick stab with a little weight behind it'},
    {name:'rw_guard_block',when:'A guard takes a blow meant for the Emperor',want:'a weapon landing on a small soldier\'s raised blade and armour: a hard clank, short'},
    {name:'rw_guard_down',when:'A guard is knocked away (it has taken all it can, or a weapon cut it down as it charged)',want:'a small armoured body knocked off its feet: a clatter of plate with a short grunt'},
    {name:'rw_guard_back',when:'A new guard takes its place in the ring',want:'two quick boot stamps and a rattle of kit as a soldier falls in: brisk, military'}],
  needs:[],
  weak:"The ring is often thin: guards are spent on charges and on blows faster than they march back in, so there are one or two in it for most of a fight, where the game shows three. It still loses almost every fight to rivals that hurt from far away many times over (Painter, Archer, Viking, Pharaoh, Zeus). This is a larger change than the 'polish' its mark asked for: the ring no longer stabs what brushes it, and the charge is new."};

// ---------- art ----------
// The fighter itself (a ball of painted stone and its emblem) is drawn by the game. What is here is what each class
// carries and leaves in the arena: model pictures through ART, small balls of the same stone, real fire (FX.flame),
// and liquid drawn as liquid. Nothing glows, nothing is dotted, no ring marks a range, nothing trails behind a shot.
// Everything draws with g, the current context. This file is loaded after brawl-art.js on the review page but before
// it in the game's order, so ART is only ever asked for through rg3setup().
const RG3_TAU=6.2832,RG3_LX=-.64,RG3_LY=-.77;              // (the way to the lamp: top left)
let rg3ready=false;
function rg3setup(){
  if(rg3ready)return true;
  if(typeof ART==='undefined'||!ART||!ART.ok)return false;
  rg3ready=true;
  if(ART.register){ART.register('trident2',[194,126]);ART.register('net',[128,128,56,63.84,1]);ART.register('scarab',[54,40,40,26.4,8]);
    ART.register('rg3katana',[194,40]);ART.register('rg3crook',[194,182]);ART.register('rg3dory',[194,22,170,17,8])}
  if(ART.use){ART.use('pharaoh',['scarab','rg3crook']);ART.use('plague',['cane']);ART.use('medusa',['snake']);ART.use('spartan',['rg3dory','shield']);
    ART.use('alchemist',['flask0','flask1','flask2']);ART.use('gladiator',['trident2','net']);ART.use('samurai',['rg3katana']);ART.use('viking',['axe']);ART.use('emperor',['sword1'])}
  return true;
}
if(typeof window!=='undefined'&&window&&typeof window.addEventListener==='function')window.addEventListener('load',rg3setup);
const rg3now=()=>typeof NOW==='number'?NOW:0;
const rg3pic=name=>rg3setup()?ART.strip(name):null;
const rg3foe=(f,m)=>{const e=m&&m.f?m.f[1-f.i]:null;return e&&e.hp>0&&!e.gone?e:null};
const rg3hash=(i,k)=>{const v=Math.sin(i*127.1+k*311.7)*43758.5453;return v-Math.floor(v)};
const rg3c01=v=>v<0?0:v>1?1:v;
function rg3disc(x,y,r){g.beginPath();g.arc(x,y,Math.max(.05,r),0,RG3_TAU)}
// a picture set into the ball's side like an arm's weapon: an = the way it points, len = how far it reaches past the rim
function rg3held(f,name,an,len,o){
  const T=rg3pic(name);if(!T)return false;
  const a=g.globalAlpha,c=Math.cos(an),s=Math.sin(an);
  if(o)ART.drawAt(g,T,f.x+c*f.r*.9,f.y+s*f.r*.9,an,len+f.r*.1,a,Object.assign({cut:f,lift:f.r*.5},o));
  else ART.drawHeld(g,f.x,f.y,f.r,T,an,len,a,0);
  resetInk(a);return true;
}
// a picture placed anywhere: (x,y) is where the model's origin goes, len the arena length of one model unit
function rg3loose(name,x,y,an,len,o){const T=rg3pic(name);if(!T)return false;const a=g.globalAlpha;ART.drawAt(g,T,x,y,an,len,a,o);resetInk(a);return true}
// a small ball of the fighters' own painted stone, wearing the emblem of `key`
function rg3ball(key,col,x,y,r,hit,floor){
  if(!rg3setup()||typeof PX!=='number')return false;
  try{const pic=ART.ball(key,col,128);if(!pic)return false;const a=g.globalAlpha;ART.drawBall(g,pic,x,y,r,a,!!hit,floor!==false);resetInk(a);return true}catch(err){return false}
}
function rg3plain(x,y,r,col){g.fillStyle='#090b0d';rg3disc(x,y,r);g.fill();g.fillStyle=col;rg3disc(x,y,r*.84);g.fill()}
// a thing's shadow on the floor: a dark ellipse, lift away from it
function rg3shadow(x,y,rx,ry,lift,al){const a=g.globalAlpha;g.globalAlpha=a*(al||.36);g.fillStyle='#000';g.beginPath();g.ellipse(x-RG3_LX*lift,y-RG3_LY*lift,Math.max(.1,rx),Math.max(.1,ry),0,0,RG3_TAU);g.fill();g.globalAlpha=a}
// nobody: a class whose own things must keep moving after the fight is stepped by its rules against this
const RG3_NONE={gone:true,hp:0,max:1,x:-9999,y:-9999,vx:0,vy:0,kx:0,ky:0,r:0,i:-1,arms:[],stunT:0,slowT:0,speed:0,armor:1,aim:0};
const RG3_CREST={};
for(const k of ['pharaoh','plague','medusa','spartan','alchemist','gladiator','samurai','viking','emperor'])RG3_CREST[k]=typeof LOOKS!=='undefined'&&LOOKS[k]?LOOKS[k].crest:undefined;
// the rat on the Plague Doc's rats: "rat" by Delapouite, game-icons.net, CC BY 3.0 (made with tools/emblem.js)
if(typeof EMBLEMS!=='undefined')EMBLEMS.rg3rat={n:'rat',by:'delapouite',k:1.018,x:0,y:0,d:'M433.5 31.6c-8.5 0-15.1 6.58-15.1 14.81s6.6 14.81 15.1 14.81s15.1-6.58 15.1-14.81S442 31.6 433.5 31.6M267 59.05c6.6 15.84 17.1 18.03 31.1 24.77c-11.2 20.98-23.2 51.08-43.5 59.28c-64.7 26.1-98.7 58.3-112.3 98.7c-13.1 39-7 87.2 13.3 145.4c61.8 4.9 127.3 9.2 159.4 2.8c-1.3-4.4-5.8-7.5-8.6-9c-28.5-9.8-45.2-10.9-71.5-12l1.1-9.6c2.2-19.6.4-44.3-7.7-61.3c-4.1-8.5-9.5-14.9-16.5-18.8s-15.8-5.7-28.4-3.3l-3.2-17.8c13.5-2.4 29.4-.6 40.4 5.4c10.9 6.1 18.7 15.8 23.9 26.7c9.1 18.9 11.1 41.6 9.9 61.8c10 .6 18.9 1.6 26.8 2.9c19.2-30.7 37-60.4 39.5-90.7c-13.8-4-32.4-10.7-34.3-24.4c-2.7-19.6 3.6-45 19.3-55.5c-1 27.8-4.3 43.9-2.3 49.7c5.8 10.9 30.3 15.2 40.1 17.4v.1c17.4 4.8 31.9 7 34.8 25.6c18.2-29.5-14.4-45-36.2-54.5l-.1-5.8c-.3-23.5 5.5-39.4 13.5-53.1c8-13.6 17.7-25 26.9-43.2v-.1c-9.4-1.3-19.4-.1-27.1 1.3c5.7-19.9 23.2-23.73 38.6-16.1c5.9-8.3 13.4-18.83 24.9-29.96c-12.7-9.39-19.9-20.4-18.1-33.92c-28-3.4-57.4-4.45-78.6 9.84l-4-3.72c-15.7-17.87-60.9-12.3-51.1 11.11m67.9-4.17c4 7.92 14.9 12.95 29.2 13.88c-8 6.49-20.7 11.42-30.3 5.24c-7.3-4.71-3.7-13.07 1.1-19.12M129.4 364.6c-14.6 3.2-38.77 7-49.63 16c-8.5 7.4-15.03 19.8-16.19 31.4c-1.17 11.6 1.99 21.6 12.85 28.8C120 469.7 165 466.4 205.4 454.9c40.4-11.6 75.4-32.6 119.4-22.8c8.4 2.5 15.7 6.5 14.5 15.9c-.4 2.8-1.5 4.8-2.7 6.5c-9.7 10.8-30.9 17.7-33.6 21.5c-6.4 9.2 34.2 2.8 45-7.6c4.2-4.2 8.1-13 8.9-21.3s-1.3-15.3-4.9-18.3c-11.2-9.6-24.1-15.1-39.8-15.1c-15.7-.1-34 1.7-53.5 6.5c-39.1 9.6-83.6 27.5-127.4 18.6c-17-3.4-27.4-6.8-33.77-14.9c-3.22-4-4.39-10.6-2.48-15.4c7.45-15.2 28.15-17.8 40.95-20.5c-2.4-7.2-4.6-16.4-6.6-23.4'};

// ----- Pharaoh: the crook and the scarabs -----
// The crook is in its hand, out to one side; it is drawn back and flicked to send each clutch. A scarab in the air is
// the beetle seen from above with its shadow far under it; one on the floor scuttles (it rocks a little as it runs);
// those on the rival lie flat on its ball and crawl round, and swell for an instant as they bite.
const RG3_CROOK='rg3crook';                                    // the picture the Pharaoh holds
function rg3scarab(x,y,an,len,o){
  if(rg3loose('scarab',x,y,an,len,o))return;
  g.fillStyle='#090b0d';g.beginPath();g.ellipse(x,y,len*.5,len*.36,an,0,RG3_TAU);g.fill();g.fillStyle='#2a86c8';g.beginPath();g.ellipse(x,y,len*.4,len*.27,an,0,RG3_TAU);g.fill();
}
LOOKS.pharaoh={
  crest:RG3_CREST.pharaoh,
  under(f,m){
    for(const q of f.s.sc)if(q.st===1)rg3scarab(q.x,q.y,Math.atan2(q.vy,q.vx)+Math.sin(q.t*30)*.16,11,{lift:1.5,snap:true});
  },
  over(f,m){
    const S=f.s,base=f.aim+1;
    let an=base;
    if(S.wind>0)an=base+1.05*rg3ease(1-S.wind/.22);
    else if(S.flick>0){const t=1-S.flick/.45;an=t<.16?base+1.05+(f.aim+.1-base-1.05)*(t/.16):f.aim+.1+(base-f.aim-.1)*rg3ease((t-.16)/.84)}
    if(!rg3held(f,RG3_CROOK,an,25)){
      g.strokeStyle='#d8b24a';g.lineWidth=2;g.beginPath();g.moveTo(f.x+Math.cos(an)*f.r,f.y+Math.sin(an)*f.r);g.lineTo(f.x+Math.cos(an)*(f.r+22),f.y+Math.sin(an)*(f.r+22));g.stroke();
    }
    for(const q of S.sc)if(q.st===0)rg3scarab(q.x,q.y,Math.atan2(q.vy,q.vx),12,{lift:7});
  },
  top(f,m){
    const e=rg3foe(f,m),S=f.s;if(!e)return;
    const nip=S.on>0&&S.bite>1/(f.spdMul||1)-.14?1.22:1,sc=e.r/22;
    for(const q of S.sc)if(q.st===2){
      const d=e.r*.62,x=e.x+Math.cos(q.a)*d,y=e.y+Math.sin(q.a)*d,in1=Math.min(1,q.t/.12);
      rg3scarab(x,y,q.a+(q.w>0?1.5708:-1.5708)+Math.sin(q.t*9+q.a)*.12,11*sc*nip*(.7+.3*in1),{lift:1,snap:true});
    }
  },
  rest(f,m,won){                                           // what is in the air lands and all of it makes off; those on the fallen rival go with it
    const S=f.s,Q=S&&S.sc;if(!Q)return;
    if(S.flick>0)S.flick-=DT;S.wind=0;
    for(let i=Q.length-1;i>=0;i--){
      const q=Q[i];
      if(q.st===2||!won){Q.splice(i,1);continue}
      q.t+=DT;q.x+=q.vx*DT;q.y+=q.vy*DT;
      if(q.x<-6||q.x>AW+6||q.y<-6||q.y>AW+6)Q.splice(i,1);
    }
  }};

// ----- Plague Doc: the cane, the rats, the boils -----
// A rat is a little ball of the Doc's own stone with a rat on it. It is drawn under the fighters, so it is seen to
// come out from beneath the Doc. A boil is a raised sore, lit from the top left like everything else.
function rg3boil(x,y,b){
  g.fillStyle='#1c0a16';rg3disc(x+b*.14,y+b*.18,b*1.06);g.fill();          // the dark it throws, and its sore edge
  g.fillStyle='#6d2148';rg3disc(x,y,b*.95);g.fill();
  g.fillStyle='#a94a62';rg3disc(x-b*.1,y-b*.12,b*.7);g.fill();
  g.fillStyle='#dfe38f';rg3disc(x-b*.06,y-b*.08,b*.42);g.fill();           // the head of it
  g.fillStyle='#ffffff';rg3disc(x-b*.24,y-b*.28,b*.13);g.fill();
}
const RG3_BOILS=[[.5,.5],[2.75,.62],[4.3,.4],[1.5,.66],[5.5,.6],[3.5,.14]];        // where on a ball the six boils come up: [angle, share of its radius]
LOOKS.plague={
  crest:RG3_CREST.plague,
  under(f,m){
    const col=f.col||FIGHTERS.plague.color;
    for(const q of f.s.rats){
      const w=Math.sin(q.t*34+q.k)*1.1,x=q.x-Math.sin(q.h)*w,y=q.y+Math.cos(q.h)*w;      // it scurries: a small quick weave
      if(!rg3ball('rg3rat',col,x,y,7.6,q.icd>.75))rg3plain(x,y,7.6,col);
    }
  },
  over(f,m){
    const S=f.s,an=f.aim+1.1-(S.cane>0?.75*Math.sin(Math.PI*(1-S.cane/.35)):0);        // the cane tips forward and back as it raps
    if(!rg3held(f,'cane',an,23,{wide:1.9})){g.strokeStyle='#6f4d30';g.lineWidth=2;g.beginPath();g.moveTo(f.x+Math.cos(an)*f.r,f.y+Math.sin(an)*f.r);g.lineTo(f.x+Math.cos(an)*(f.r+20),f.y+Math.sin(an)*(f.r+20));g.stroke()}
  },
  top(f,m){
    const e=rg3foe(f,m),S=f.s,n=S.boils;if(!e||!(n>0))return;
    g.save();rg3disc(e.x,e.y,e.r*.97);g.clip();
    for(let k=0;k<n&&k<6;k++){
      const B=RG3_BOILS[k],b=e.r*.145*(k===n-1&&S.bt>0?1+.7*S.bt/.25:1);
      rg3boil(e.x+Math.cos(B[0])*e.r*B[1],e.y+Math.sin(B[0])*e.r*B[1],b);
    }
    g.restore();
  },
  rest(f,m,won){                                           // its rats make off through the walls; a fallen Doc's rats go with it
    const S=f.s,R=S&&S.rats;if(!R)return;
    if(S.cane>0)S.cane-=DT;
    if(!won){for(const q of R)m.events.push({k:'fx',n:'shards',x:q.x,y:q.y,num:3,col:'#6b6258',i:f.i});R.length=0;return}
    S.boils=0;
    for(let i=R.length-1;i>=0;i--){
      const q=R[i];
      if(q.st!==1){q.st=1;const l=q.x,r=AW-q.x,t=q.y,b=AW-q.y,mn=Math.min(l,r,t,b);q.h=mn===l?Math.PI:mn===r?0:mn===t?-1.5708:1.5708}
      q.t+=DT;q.x+=Math.cos(q.h)*150*DT;q.y+=Math.sin(q.h)*150*DT;
      if(q.x<-9||q.x>AW+9||q.y<-9||q.y>AW+9)R.splice(i,1);
    }
  }};

// ----- Medusa: the gaze, the stone, the snakes -----
// The gaze is a wedge of pale light from her face, hard at its sides and fading along its length (no line across its
// far end). Stone is grey facets that spread across the rival's ball from the side the light falls on. Her snakes are
// the game's snake picture, larger: five stream out behind the way she looks, and the two beside her face rear and
// strike forward when they spit.
const RG3_STONE=[1,1.04,.97,1.03,.98,1.05,.97,1.02,1];
function rg3stoneOn(e,dx,dy,p){
  const r=e.r,off=r*(1-2*p),px=-dy,py=dx;
  g.save();
  rg3disc(e.x,e.y,r*.995);g.clip();
  g.beginPath();                                           // the part the stone has reached: beyond a broken line across the ball
  g.moveTo(e.x+dx*off+px*r*1.2,e.y+dy*off+py*r*1.2);
  for(let k=1;k<=10;k++){const u=1.2-2.4*k/10,z=(k%2?1:-1)*r*.07+r*.05*Math.sin(k*2.7+e.i);g.lineTo(e.x+dx*(off+z)+px*r*u,e.y+dy*(off+z)+py*r*u)}
  g.lineTo(e.x+dx*r*1.3-px*r*1.2,e.y+dy*r*1.3-py*r*1.2);g.lineTo(e.x+dx*r*1.3+px*r*1.2,e.y+dy*r*1.3+py*r*1.2);g.closePath();
  g.save();g.clip();
  const n=RG3_STONE.length,ox=e.x-r*.18,oy=e.y-r*.22;
  for(let k=0;k<n;k++){
    const a0=k/n*RG3_TAU+e.i,a1=(k+1)/n*RG3_TAU+e.i,sh=.84+.26*Math.cos((a0+a1)/2+2.4);
    g.fillStyle='rgb('+Math.min(255,142*sh|0)+','+Math.min(255,140*sh|0)+','+Math.min(255,133*sh|0)+')';
    g.beginPath();g.moveTo(ox,oy);g.lineTo(e.x+Math.cos(a0)*r*1.1,e.y+Math.sin(a0)*r*1.1);g.lineTo(e.x+Math.cos(a1)*r*1.1,e.y+Math.sin(a1)*r*1.1);g.closePath();g.fill();
  }
  g.restore();
  g.strokeStyle='rgba(40,42,38,.85)';g.lineWidth=.9;g.lineJoin='round';g.stroke();      // the edge of it
  g.restore();
}
function rg3snake(f,an,len,flip,wide){
  const b=f.r*.84,x=f.x+Math.cos(an)*b,y=f.y+Math.sin(an)*b;
  if(rg3loose('snake',x,y,an,len,{flip,lift:3,snap:true,wide:wide||1.3}))return;
  g.strokeStyle='#6fcf6a';g.lineWidth=2;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(an)*len,y+Math.sin(an)*len);g.stroke();
}
LOOKS.medusa={
  crest:RG3_CREST.medusa,
  under(f,m){
    const S=f.s;if(S.rest>0||S.hold>0||f.gone)return;      // her eyes are shut after a statue
    const h=S.head,R=S.range+16,r=f.r,lit=S.in?1:0;
    for(let k=0;k<2;k++){                                   // the light, and its brighter heart
      const cone=S.cone*(k?.45:1),w0=k?.2:.42,x0=f.x+Math.cos(h)*r*.5,y0=f.y+Math.sin(h)*r*.5;
      const q=g.createLinearGradient(x0,y0,f.x+Math.cos(h)*R,f.y+Math.sin(h)*R);
      q.addColorStop(0,'rgba(214,250,170,'+(k?.3+.2*lit:.3+.16*lit)+')');q.addColorStop(.65,'rgba(214,250,170,'+(k?.12+.1*lit:.14+.1*lit)+')');q.addColorStop(1,'rgba(214,250,170,0)');
      g.fillStyle=q;g.beginPath();
      g.moveTo(f.x+Math.cos(h-w0)*r*.9,f.y+Math.sin(h-w0)*r*.9);g.lineTo(f.x+Math.cos(h-cone)*R,f.y+Math.sin(h-cone)*R);
      g.lineTo(f.x+Math.cos(h+cone)*R,f.y+Math.sin(h+cone)*R);g.lineTo(f.x+Math.cos(h+w0)*r*.9,f.y+Math.sin(h+w0)*r*.9);g.closePath();g.fill();
    }
  },
  back(f){
    const S=f.s,h=S.head,t=S.age||0;
    for(let k=-1;k<=1;k++)rg3snake(f,h+Math.PI+k*.62+.2*Math.sin(t*3.1+k*1.9),21+2*Math.sin(t*2.3+k),k!==0,1.4);       // her hair
    for(const sd of [-1,1]){                                // the two that spit
      let an=h+sd*.78+.12*Math.sin(t*3.4+sd),len=15;
      if(S.rear>0){const u=rg3ease(1-S.rear/.22);an+=(f.aim+sd*.16-an)*u;len=15-3*u}
      else if(S.spat>0){an=f.aim+sd*.16;len=12+9*Math.sin(Math.PI*Math.min(1,(1-S.spat/.18)*.5+.5))}
      rg3snake(f,an,len,sd>0,1.3);
    }
  },
  over(f,m){
    for(const q of f.s.sp){                                 // a bead of venom
      rg3shadow(q.x,q.y,3,2,5);
      g.fillStyle='#16300d';rg3disc(q.x,q.y,3.7);g.fill();g.fillStyle='#8fe04a';rg3disc(q.x,q.y,2.9);g.fill();g.fillStyle='#eaffcf';rg3disc(q.x-1,q.y-1.1,1.05);g.fill();
    }
  },
  top(f,m){
    const e=rg3foe(f,m),S=f.s;if(!e||!(S.stone>.02)||S.hold>0)return;
    const dx=f.x-e.x,dy=f.y-e.y,d=Math.hypot(dx,dy)||1;
    rg3stoneOn(e,dx/d,dy/d,S.stone);
  },
  rest(f,m,won){
    const S=f.s;if(!S)return;
    const e=m.f[1-f.i];
    if(S.hold>0&&e&&e.stunT>0&&!won)e.stunT=0;             // she fell: her statue is free at once
    S.hold=0;S.stone=0;S.rest=9;S.rear=0;if(S.spat>0)S.spat-=DT;
    S.age+=DT;
    const Q=S.sp;
    for(let i=Q.length-1;i>=0;i--){const q=Q[i];if(!won){Q.splice(i,1);continue}q.x+=q.vx*DT;q.y+=q.vy*DT;if(q.x<0||q.x>AW||q.y<0||q.y>AW)Q.splice(i,1)}
  }};

// ----- Spartan: the spear and the shield -----
// The spear is the game's spear picture at one fixed size (it does not grow when it is thrust: it comes out of the
// ball). The shield is the game's shield, carried on the side it faces; a blow knocks it back against the ball.
LOOKS.spartan={
  crest:RG3_CREST.spartan,
  over(f,m){
    const S=f.s,an=S.head+S.sa,c=Math.cos(an),s=Math.sin(an),r=f.r,Ls=S.l1+18,D=r+S.len,al=g.globalAlpha;
    const T=rg3pic('rg3dory');
    if(T){
      g.save();                                             // only what is in front of the ball's middle is the spear: the rest of the shaft is inside it
      g.beginPath();g.moveTo(f.x-s*400,f.y+c*400);g.lineTo(f.x-s*400+c*800,f.y+c*400+s*800);g.lineTo(f.x+s*400+c*800,f.y-c*400+s*800);g.lineTo(f.x+s*400,f.y-c*400);g.closePath();g.clip();
      ART.drawAt(g,T,f.x+c*(D-Ls),f.y+s*(D-Ls),an,Ls,al,{cut:f,lift:r*.5,wide:1.25});
      g.restore();resetInk(al);
    }else{g.strokeStyle='#c9a877';g.lineWidth=1.8;g.beginPath();g.moveTo(f.x+c*r,f.y+s*r);g.lineTo(f.x+c*D,f.y+s*D);g.stroke()}
    const h=S.head,k=S.sh>0?rg3ease(S.sh/.2):0,cx=f.x+Math.cos(h)*(r*.95-3.2*k),cy=f.y+Math.sin(h)*(r*.95-3.2*k),R=r*.56;
    if(!rg3loose('shield',cx,cy,0,R*2.04,{ball:f,lift:4})){g.fillStyle='#b9803a';rg3disc(cx,cy,R);g.fill()}
    if(k>0){g.globalAlpha=al*.6*k;g.fillStyle='#fff';rg3disc(cx,cy,R*.98);g.fill();g.globalAlpha=al}      // the shield rings
    if(S.back>0){                                           // struck in its bare back
      const bx=f.x-Math.cos(h)*r*.72,by=f.y-Math.sin(h)*r*.72,u=S.back/.25;
      g.globalAlpha=al*u;g.strokeStyle='#ff5a4a';g.lineWidth=2.2;g.lineCap='round';g.beginPath();g.arc(f.x,f.y,r*.72,h+Math.PI-.7,h+Math.PI+.7);g.stroke();g.globalAlpha=al;
    }
  },
  rest(f,m,won){
    const S=f.s;if(!won||!S)return;
    if(S.clang>0)S.clang-=DT;if(S.sh>0)S.sh-=DT;if(S.back>0)S.back-=DT;
    if(S.ph!==0||S.len!==S.l0){S.len+=(S.l0-S.len)*.2;if(Math.abs(S.len-S.l0)<.5){S.len=S.l0;S.ph=0}}      // the spear comes back to rest
    S.sa*=.9;
  }};

// ----- Alchemist: fire, acid, a bottle -----
// Fire is the engine's own film of fire: a bed of flames, each at its own point of burning, over the soot the burst
// leaves. Acid is a pool of liquid: an uneven outline (made once for each pool), a dark wet edge, a bright lip where the
// lamp catches it, the floor showing through at its thin edge, glints, and bubbles that swell and burst. The tonic is
// the bottle itself, lying on the floor, and the game's own green "+" (what healing looks like everywhere) rising from it.
const RG3_POOLS=typeof WeakMap!=='undefined'?new WeakMap():null;
function rg3puddle(q){
  if(!RG3_POOLS||typeof document==='undefined')return null;
  let P=RG3_POOLS.get(q);if(P)return P;
  try{
    const K=3,R=q.r,W=Math.ceil((R*2+12)*K),cv=document.createElement('canvas');cv.width=cv.height=W;
    const c=cv.getContext('2d'),im=c.createImageData(W,W),d=im.data,seed=q.x*.37+q.y*.91,half=W/K/2;
    const sat=[];for(let k=0;k<6;k++){const a=rg3hash(k,seed)*RG3_TAU,rr=R*(.9+.22*rg3hash(k,seed+3));sat.push([Math.cos(a)*rr,Math.sin(a)*rr,1.3+2.3*rg3hash(k,seed+7)])}
    for(let y=0;y<W;y++)for(let x=0;x<W;x++){
      const u=(x+.5)/K-half,v=(y+.5)/K-half,rho=Math.hypot(u,v),th=Math.atan2(v,u);
      const E=R*(.8+.085*Math.sin(2*th+seed*1.3)+.06*Math.sin(3*th+seed*2.1+1)+.04*Math.sin(5*th+seed*.7+2)+.022*Math.sin(9*th+seed*3.3+4));
      let dd=E-rho,nx=rho>0?u/rho:0,ny=rho>0?v/rho:0;
      for(const s of sat){const l=Math.hypot(u-s[0],v-s[1]),ds=s[2]-l;if(ds>dd){dd=ds;nx=l>0?(u-s[0])/l:0;ny=l>0?(v-s[1])/l:0}}
      if(dd<=-.35)continue;
      const lit=nx*RG3_LX+ny*RG3_LY,deep=rg3c01(dd/(R*.42));
      let r_=176-104*deep,g_=216-84*deep,b_=70-48*deep,a_=.5+.34*deep;                 // thin and pale at its edge, deep in the middle
      if(dd<1){r_=44;g_=84;b_=16;a_=.92}                                              // the wet edge
      else if(dd<2.7){
        const k=1-Math.abs(dd-1.85)/.85;
        if(lit>.1){const w=Math.min(1,lit*1.3)*k;r_+=(236-r_)*w;g_+=(255-g_)*w;b_+=(176-b_)*w;a_+=(1-a_)*w}       // the lip the lamp catches
        else if(lit<-.1){const w=Math.min(1,-lit)*k*.6;r_+=(52-r_)*w;g_+=(98-g_)*w;b_+=(20-b_)*w}                 // and the one it does not
      }
      const o=(y*W+x)*4;d[o]=r_;d[o+1]=g_;d[o+2]=b_;d[o+3]=255*a_*rg3c01((dd+.35)/.7);
    }
    c.putImageData(im,0,0);
    c.fillStyle='rgba(255,255,255,.86)';                    // glints
    for(const p of [[-.3,-.36,.17,.045],[-.08,-.52,.07,.03],[.24,-.1,.09,.032]]){c.save();c.translate((half+p[0]*R)*K,(half+p[1]*R)*K);c.rotate(-.62);c.beginPath();c.ellipse(0,0,p[2]*R*K,p[3]*R*K,0,0,RG3_TAU);c.fill();c.restore()}
    P={cv,size:W/K};RG3_POOLS.set(q,P);return P;
  }catch(err){return null}
}
function rg3acidPool(q,a,t){
  const P=rg3puddle(q),al=g.globalAlpha,grow=.55+.45*rg3ease(q.t/.22),seed=q.x*.37+q.y*.91;
  if(P){g.globalAlpha=al*a;const w=P.size*grow;g.imageSmoothingEnabled=true;g.drawImage(P.cv,q.x-w/2,q.y-w/2,w,w)}
  else{g.globalAlpha=al*a*.7;g.fillStyle='#8fd43a';rg3disc(q.x,q.y,q.r*.8*grow);g.fill()}
  for(let k=0;k<7;k++){                                     // bubbles: each swells, shows its skin and a glint, and bursts
    const u=(t*(.55+.12*k)+k*.37)%1,an=k*2.4+seed,dd=q.r*(.1+.5*rg3hash(k,seed%5))*grow,x=q.x+Math.cos(an)*dd,y=q.y+Math.sin(an)*dd;
    if(u<.86){
      const rr=.5+2.5*(u/.86);
      g.globalAlpha=al*a*.5;g.fillStyle='#d9f58c';rg3disc(x,y,rr);g.fill();
      g.globalAlpha=al*a*.9;g.strokeStyle='#3f7418';g.lineWidth=.45;g.stroke();
      g.fillStyle='#ffffff';rg3disc(x-rr*.35,y-rr*.38,Math.max(.25,rr*.24));g.fill();
    }else{
      const w=(u-.86)/.14;g.globalAlpha=al*a*(1-w)*.9;g.fillStyle='#e9fbb6';
      for(let j=0;j<5;j++){const b=j*1.257+k;rg3disc(x+Math.cos(b)*(3+3*w),y+Math.sin(b)*(3+3*w),.5);g.fill()}
    }
  }
  g.globalAlpha=al;
}
function rg3fireBed(q,a,t){
  if(typeof FX==='undefined'||!FX.flame)return;
  const seed=q.x*.37+q.y*.91,al=g.globalAlpha,grow=Math.min(1,.5+q.t*2.5)*(.6+.4*a),R=q.r*1.38*grow;
  // one fire, not many: the same burning ball the burst was, kept alight. Three takes of the film a third of a turn
  // out of step, each fading in as it catches and out as it burns down, so the fire rolls without ever starting again.
  for(let k=0;k<3;k++){
    const cyc=(t*.85+k/3+seed)%1,w=Math.sin(Math.PI*cyc);
    g.globalAlpha=al*Math.min(1,a*1.4)*Math.min(1,w*1.7);
    FX.flame(g,q.x+Math.cos(seed+k*2.1)*q.r*.1,q.y+Math.sin(seed+k*2.1)*q.r*.1,R*(.8+.22*cyc),.1+.46*cyc,seed+k*2.1+Math.floor(t*.85+k/3+seed)*1.7);
  }
  for(let k=0;k<6;k++){                                     // small flames licking at its edge
    const cyc=(t*(1.5+.2*k)+k*.37)%1,an=k*1.05+seed+Math.floor(t*(1.5+.2*k)+k*.37)*2.4,d=q.r*.74*grow;
    g.globalAlpha=al*a*Math.sin(Math.PI*cyc);
    FX.flame(g,q.x+Math.cos(an)*d,q.y+Math.sin(an)*d*.94,q.r*.34*(.6+.5*cyc),.1+.5*cyc,k*1.7);
  }
  g.globalAlpha=al;
}
LOOKS.alchemist={
  crest:RG3_CREST.alchemist,
  under(f,m){
    const t=rg3now(),al=g.globalAlpha;
    for(const q of f.s.pools){
      const a=rg3c01((q.life-q.t)/.5);
      if(q.k===0)rg3fireBed(q,a,t);
      else if(q.k===1)rg3acidPool(q,a,t);
      else{                                                // the tonic: a bottle on the floor
        const seed=q.x*.37+q.y*.91,land=rg3c01(q.t/.18);
        g.globalAlpha=al*a;
        if(!rg3loose('flask2',q.x,q.y,(seed%RG3_TAU)+(1-land)*1.2,17,{lift:1.6+3*(1-land)})){g.fillStyle='#8fd6f2';rg3disc(q.x,q.y,6);g.fill()}
        g.globalAlpha=al;
      }
    }
  },
  over(f,m){
    const S=f.s,al=g.globalAlpha;
    for(const q of S.fl){                                  // flasks in the air, each with its shadow on the floor under it
      const p=rg3c01(q.t/.5),x=q.x0+(q.x-q.x0)*p,gy=q.y0+(q.y-q.y0)*p,h=Math.sin(p*Math.PI),y=gy-h*26;
      rg3shadow(x,gy,4.4-1.6*h,2.7-1*h,0,.34);
      if(!rg3loose('flask'+q.k,x,y,q.t*11+q.x0,14.5+3.5*h,{flat:true})){g.fillStyle=['#f47a2c','#8fd43a','#8fd6f2'][q.k];rg3disc(x,y,4);g.fill()}
    }
    const a=f.aim+1.2,k=S.k;                                // the next one, in hand
    rg3loose('flask'+k,f.x+Math.cos(a)*(f.r+6.5),f.y+Math.sin(a)*(f.r+6.5),a,13.5,{ball:f,lift:f.r*.4});
  },
  top(f,m){                                                 // acid on the rival: wet green splashes eating at its ball
    const e=rg3foe(f,m);
    if(!e||!(f.s.acidT>0))return;
    const al=g.globalAlpha,k=rg3c01(f.s.acidT/.4);
    g.save();rg3disc(e.x,e.y,e.r*.985);g.clip();
    for(let j=0;j<6;j++){
      const an=j*1.05+.4,d=e.r*(.4+.42*rg3hash(j,3)),x=e.x+Math.cos(an)*d,y=e.y+Math.sin(an)*d,r=e.r*(.085+.04*(j%3));
      g.globalAlpha=al*k*.9;g.fillStyle='#2f5e12';g.beginPath();g.ellipse(x+r*.12,y+r*.3,r,r*1.35,0,0,RG3_TAU);g.fill();
      g.fillStyle='#8fd43a';g.beginPath();g.ellipse(x,y+r*.15,r*.86,r*1.2,0,0,RG3_TAU);g.fill();
      g.fillStyle='#d8f79a';g.beginPath();g.ellipse(x-r*.2,y-r*.25,r*.36,r*.5,0,0,RG3_TAU);g.fill();
      g.fillStyle='#ffffff';rg3disc(x-r*.3,y-r*.5,r*.14);g.fill();
    }
    g.restore();g.globalAlpha=al;
  },
  amb(f,e,m,dt){
    if(m.over||typeof FX==='undefined')return;
    const S=f.s,Q=S.pools,R=Math.random;
    for(const q of Q){
      if(q.k===0){for(let n=FX.due(f.i,'rg3af',5,dt);n>0;n--){const a=R()*RG3_TAU,d=Math.sqrt(R())*q.r*.7;FX.embers(q.x+Math.cos(a)*d,q.y+Math.sin(a)*d,1,R()<.3?'#ffe27a':'#ff8a3a',{life:.6})}}
      else if(q.k===2){for(let n=FX.due(f.i,'rg3at',2.2,dt);n>0;n--)FX.plus(q.x+(R()-.5)*8,q.y-4,1,'#7ddc5a',{size:2.6,life:.8})}
    }
    if(S.acidT>0&&!e.gone&&e.hp>0)for(let n=FX.due(f.i,'rg3aa',8,dt);n>0;n--)FX.drops(e.x+(R()-.5)*e.r*1.4,e.y+e.r*.4,1,'#8fd43a',{dir:1.5708,spread:.5,lo:10,hi:40});
  },
  rest(f,m,won){
    const S=f.s,e=m.f[1-f.i];
    if(!S)return;
    if(S.acidOn){S.acidOn=0;if(e&&e.armor)e.armor/=1.4}    // the acid lifts from the rival's guard, as it does in the fight, whoever won
    S.acidT=0;
    if(!won||!S.fl||!S.pools){if(S.fl)S.fl.length=0;if(S.pools)S.pools.length=0;return}
    for(let i=S.fl.length-1;i>=0;i--){                    // a flask in the air comes down and breaks; it leaves no pool
      const q=S.fl[i];
      q.t+=DT;
      if(q.t<.5)continue;
      S.fl.splice(i,1);
      m.events.push({k:'fx',n:'shards',x:q.x,y:q.y,num:5,col:'#e8f6ff',lo:50,hi:150,i:f.i});
    }
    for(let i=S.pools.length-1;i>=0;i--){                 // the pools go over their last half second (the drawing fades them then)
      const q=S.pools[i];
      if(q.t<q.life-.5)q.t=q.life-.5;
      q.t+=DT;
      if(q.t>q.life)S.pools.splice(i,1);
    }
  }};

// ----- Gladiator: the net and the tridents -----
// One trident picture (made for the game) at one size everywhere: in its hand, in the air, standing in the floor
// (leaning back the way it came, its points in the stone, a long shadow), standing in the rival. The net is the game's
// net picture: it opens as it flies, lies over the rival's ball while it is on, and drops in a heap when it comes off.
const RG3_TRI=27;                                          // how long a trident is, in arena units
function rg3trident(tx,ty,an,o,len){                       // (tx,ty): the point of its middle prong
  const L=len||RG3_TRI;
  if(rg3loose('trident2',tx-Math.cos(an)*L,ty-Math.sin(an)*L,an,L,o))return;
  g.strokeStyle='#b9803a';g.lineWidth=1.8;g.beginPath();g.moveTo(tx-Math.cos(an)*L,ty-Math.sin(an)*L);g.lineTo(tx,ty);g.stroke();
}
LOOKS.gladiator={
  crest:RG3_CREST.gladiator,
  under(f,m){
    const S=f.s,al=g.globalAlpha;
    if(S.drop){g.globalAlpha=al*rg3c01(S.drop.t/.5);rg3loose('net',S.drop.x,S.drop.y,S.drop.x*.31+S.drop.y*.17,S.drop.r,{lift:.8});g.globalAlpha=al}
    for(const q of S.stuck){
      const a=rg3c01(q.t/.4),c=Math.cos(q.an),s=Math.sin(q.an),qv=q.age<.5?.1*Math.sin(q.age*60)*(1-q.age/.5):0;      // it quivers as it lands
      g.globalAlpha=al*a;
      g.strokeStyle='rgba(8,8,10,.8)';g.lineWidth=.8;g.lineCap='round';g.beginPath();                                  // the stone cracked where it went in
      for(const w of [-2.2,-.6,.9,2.4]){const b=q.an+w,l=3+2*rg3hash(w+3,q.x);g.moveTo(q.x,q.y);g.lineTo(q.x+Math.cos(b)*l,q.y+Math.sin(b)*l)}
      g.stroke();
      const L=RG3_TRI*.86;                                  // seen from above it leans back the way it came, so it looks shorter
      rg3loose('trident2',q.x-Math.cos(q.an+qv)*L*.88,q.y-Math.sin(q.an+qv)*L*.88,q.an+qv,L,{upto:.88,lift:11});
    }
    g.globalAlpha=al;
  },
  over(f,m){
    const S=f.s,r=f.r;
    if(!(S.arm>0)){                                        // in hand: drawn back before a throw; just thrown, the hand is empty
      const back=S.tt<.2?rg3ease(1-S.tt/.2):0;
      if(!rg3held(f,'trident2',f.aim,22-12*back)){const c=Math.cos(f.aim),s=Math.sin(f.aim);g.strokeStyle='#b9803a';g.lineWidth=1.8;g.beginPath();g.moveTo(f.x+c*r,f.y+s*r);g.lineTo(f.x+c*(r+20),f.y+s*(r+20));g.stroke()}
    }
    for(const q of S.tr)rg3trident(q.x,q.y,q.an,{lift:7});
    if(S.net){const q=S.net;rg3loose('net',q.x,q.y,rg3now()*5,q.r*(.5+.5*Math.min(1,q.d/70)),{lift:7})}
  },
  top(f,m){
    const e=rg3foe(f,m),S=f.s,al=g.globalAlpha;if(!e)return;
    for(const q of S.in){                                   // tridents standing in the rival
      const qv=.12*Math.sin(q.t*50)*rg3c01((q.t-.8)/.4),an=q.an+qv,tx=e.x+Math.cos(q.a)*e.r*.72,ty=e.y+Math.sin(q.a)*e.r*.72;
      g.globalAlpha=al*rg3c01(q.t/.2);
      rg3trident(tx,ty,an,{cut:e,lift:6});
    }
    g.globalAlpha=al;
    if(S.on>0){                                            // the net over its catch: it drops on, and slips as it comes off
      const slip=S.on<.3?1-S.on/.3:0,land=rg3c01((S.onT-S.on)/.14);
      g.globalAlpha=al*(1-.6*slip);
      rg3loose('net',e.x+slip*3,e.y+slip*5,e.i*1.3+.4,(e.r+6)*(1.3-.3*land)*(1+.12*slip),{lift:2.5,ball:{x:e.x,y:e.y,r:e.r}});
      g.globalAlpha=al;
    }
  },
  rest(f,m,won){
    const S=f.s;if(!S||!S.tr)return;
    if(!won){S.tr.length=0;S.stuck.length=0;S.in.length=0;S.net=null;S.on=0;S.drop=null;return}
    if(S.on>0){const e=m.f[1-f.i];S.on=0;S.drop={x:e.x,y:e.y,t:.8,r:e.r+4}}      // the net drops where its catch fell
    S.in.length=0;
    if(S.arm>0)S.arm-=DT;if(S.tt<.3)S.tt=.3;
    if(S.drop){S.drop.t-=DT;if(S.drop.t<=0)S.drop=null}
    for(let i=S.tr.length-1;i>=0;i--){const q=S.tr[i];q.x+=q.vx*DT;q.y+=q.vy*DT;if(q.x<-30||q.x>AW+30||q.y<-30||q.y>AW+30)S.tr.splice(i,1)}
    for(let i=S.stuck.length-1;i>=0;i--){const q=S.stuck[i];if(q.t>.4)q.t=.4;q.t-=DT;q.age+=DT;if(q.t<=0)S.stuck.splice(i,1)}
    const q=S.net;if(q){q.x+=q.vx*DT;q.y+=q.vy*DT;q.d+=330*DT;if(q.d>q.range||q.x<0||q.x>AW||q.y<0||q.y>AW)S.net=null}
  }};

// ----- Samurai: the blade and its scabbard -----
// The scabbard is worn at its hip: along its side, on the left of the way it faces, mouth forward. Blade home, only the
// hilt shows ahead of the mouth. The cut is the blade itself, set into the ball like any weapon, swept from the hip
// through the rival and beyond. Afterwards it is brought back to the hip, its point is put to the scabbard's mouth and
// it is slid home: the bare steel left showing is the time before it can cut again.
const RG3_KATANA='rg3katana';
const RG3_KAT=34,RG3_HILT=.27,RG3_SLIM=1;                 // the katana's length; how much of it is hilt; how slim it is drawn
function rg3katPose(f){
  const S=f.s,h=S.head,sd=S.side||1,fx=Math.cos(h),fy=Math.sin(h),nx=Math.cos(h+1.5708*sd),ny=Math.sin(h+1.5708*sd),r=f.r;
  const O0=[f.x+nx*(r+.6)+fx*13,f.y+ny*(r+.6)+fy*13],back=h+Math.PI-.06*sd,aH=h+1.5708*sd;
  const w=rg3wrap(aH-S.dir),sg=w<0?-1:1,a1=aH-sg*(Math.abs(w)+1.15);
  const slide=u=>({held:0,x:O0[0]+fx*u*RG3_KAT*(1-RG3_HILT),y:O0[1]+fy*u*RG3_KAT*(1-RG3_HILT),an:back,upto:RG3_HILT+(1-RG3_HILT)*u});
  const held=an=>({held:1,an,x:f.x+Math.cos(an)*r*.9,y:f.y+Math.sin(an)*r*.9});
  let P;
  if(S.ph===0)P=slide(0);
  else if(S.ph===1)P=slide(.4*rg3ease(1-S.t/.14));
  else if(S.ph===2)P=held(aH+(a1-aH)*rg3c01(1-S.t/.1));
  else if(S.ph===3)P=held(a1);
  else{
    const el=S.T-S.t,B=slide(1);
    if(el<.3)P=held(a1+(aH-a1)*rg3ease(el/.3));
    else if(el<.46){const u=rg3ease((el-.3)/.16),A=held(aH);P={held:0,x:A.x+(B.x-A.x)*u,y:A.y+(B.y-A.y)*u,an:aH+rg3wrap(back-aH)*u,upto:1}}
    else P=slide(rg3c01(S.t/Math.max(.05,S.T-.46)));
  }
  P.O0=O0;P.back=back;return P;
}
LOOKS.samurai={
  crest:RG3_CREST.samurai,
  over(f,m){
    const S=f.s,T=rg3pic(RG3_KATANA),al=g.globalAlpha;
    if(!T)return;
    const P=rg3katPose(f),o={wide:RG3_SLIM,ball:f,lift:2.5};
    g.save();                                               // the scabbard, lacquered dark: the blade's own shape, a little broader, from the mouth back
    g.translate(P.O0[0],P.O0[1]);g.rotate(P.back);g.beginPath();g.rect(RG3_KAT*RG3_HILT-.6,-12,RG3_KAT,24);g.clip();g.rotate(-P.back);g.translate(-P.O0[0],-P.O0[1]);
    ART.drawAt(g,T,P.O0[0],P.O0[1],P.back,RG3_KAT,al,{tint:'#8a3a40',wide:1.5,ball:f,lift:2.5});
    g.restore();
    if(P.held)ART.drawAt(g,T,P.x,P.y,P.an,30+f.r*.1,al,{cut:f,lift:f.r*.5,wide:RG3_SLIM});
    else ART.drawAt(g,T,P.x,P.y,P.an,RG3_KAT,al,Object.assign({upto:P.upto},o));
    if(S.ph===1){                                          // set: the guard catches the light
      const gx=P.x+Math.cos(P.an)*RG3_KAT*RG3_HILT,gy=P.y+Math.sin(P.an)*RG3_KAT*RG3_HILT,rr=2+3.5*(1-S.t/.14);
      g.fillStyle='#ffffff';g.beginPath();for(let k=0;k<8;k++){const a=k*.7854,d=k%2?rr*.26:rr;g.lineTo(gx+Math.cos(a)*d,gy+Math.sin(a)*d)}g.closePath();g.fill();
    }
    resetInk(al);
  },
  rest(f,m,won){                                           // the blade is put away as after any cut
    const S=f.s;if(!won||!S)return;
    if(f.vx||f.vy)S.head+=rg3lim(rg3wrap(Math.atan2(f.vy,f.vx)-S.head),6*DT);
    if(S.ph===0)return;
    S.t-=DT;
    if(S.ph===1){S.ph=0}
    else if(S.ph===2){if(S.t<=0){S.ph=3;S.t=.3}}
    else if(S.ph===3){if(S.t<=0){S.ph=4;S.t=S.T=1.2}}
    else if(S.t<=0)S.ph=0;
    if(S.ph===4&&S.t>1.2)S.t=S.T=1.2;
  }};

// ----- Viking: the axes -----
// The game's axe picture, the same size in its hands, in the air (turning, with its shadow under it) and bitten into
// the wall. As many axes in its hands as its fury has steps: one, two, three.
const RG3_HANDS=[1.2,-1.2,2.35];
function rg3axe(x,y,rot,len,o){
  if(rg3loose('axe',x,y,rot,len,Object.assign({mid:true},o)))return;
  g.strokeStyle='#c9a877';g.lineWidth=1.6;g.beginPath();g.moveTo(x-Math.cos(rot)*len*.4,y-Math.sin(rot)*len*.4);g.lineTo(x+Math.cos(rot)*len*.4,y+Math.sin(rot)*len*.4);g.stroke();
}
LOOKS.viking={
  crest:RG3_CREST.viking,
  over(f,m){
    const S=f.s,al=g.globalAlpha;
    for(const q of S.stuck){g.globalAlpha=al*rg3c01(q.t/.3);rg3axe(q.x,q.y,q.an+.5,q.r*3.3,{lift:2})}       // bitten into the wall (the wall hides what is in it)
    g.globalAlpha=al;
    for(const q of S.axes)rg3axe(q.x,q.y,q.rot,q.r*3.3,{lift:7});
    const gone=S.thr>0?(S.n-1)%S.st:-1;                    // the hand that has just thrown is empty for a moment
    for(let k=0;k<S.st;k++){
      if(k===gone)continue;
      const a=f.aim+RG3_HANDS[k],sz=k===S.st-1&&S.roar>.4?1-(S.roar-.4)/.3:1;         // a new axe comes to hand as it roars
      if(sz>.05)rg3axe(f.x+Math.cos(a)*(f.r+8.5),f.y+Math.sin(a)*(f.r+8.5),f.aim+(k===1?.55:-.55),23*sz,{ball:f,lift:4});
    }
  },
  rest(f,m,won){                                           // axes already thrown fly on into the wall and are gone
    const S=f.s,A=S&&S.axes;if(!A)return;
    if(!won){A.length=0;S.stuck.length=0;return}
    if(S.roar>0)S.roar-=DT;if(S.thr>0)S.thr-=DT;
    for(let i=A.length-1;i>=0;i--){const q=A[i];q.x+=q.vx*DT;q.y+=q.vy*DT;q.rot+=15*DT;if(q.x<2||q.x>AW-2||q.y<2||q.y>AW-2){S.stuck.push({x:rg3clamp(q.x,2),y:rg3clamp(q.y,2),an:Math.atan2(q.vy,q.vx),t:1,r:q.r});A.splice(i,1)}}
    for(let i=S.stuck.length-1;i>=0;i--){S.stuck[i].t-=DT;if(S.stuck[i].t<=0)S.stuck.splice(i,1)}
  }};

// ----- Emperor: the guard -----
// As in the game: each guard is the Emperor's own painted-stone ball, small, with a little sword set into it. In the
// ring the sword points outward; stepped into a blow it points at the attacker (and the guard flashes as it is
// struck); charging it points the way it runs; knocked away it tumbles.
LOOKS.emperor={
  crest:RG3_CREST.emperor,
  over(f,m){
    const S=f.s,col=f.col||FIGHTERS.emperor.color,T=rg3pic('sword1'),al=g.globalAlpha,t=rg3now();
    for(const q of S.g){
      if(q.st===0)continue;
      let an,len=6.6;
      if(q.st===1)an=Math.atan2(q.y-f.y,q.x-f.x);
      else if(q.st===4)an=q.ha;
      else if(q.st===5){an=q.h;len=8}
      else if(q.st===2)an=Math.atan2(f.y-q.y0,f.x-q.x0);
      else an=t*16+q.a;
      if(T)ART.drawHeld(g,q.x,q.y,5.8,T,an,len,al,0);
      if(!rg3ball('emperor',col,q.x,q.y,5.8,q.bl>.2))rg3plain(q.x,q.y,5.8,col);
    }
    resetInk(al);
  },
  rest(f,m,won){                                           // the guard still in the ring goes on circling its emperor; the rest are gone
    const S=f.s;if(!S||!S.g)return;
    if(!won){for(const q of S.g)q.st=0;return}
    const R=f.r+13,p=typeof p4ahead==='function'?p4ahead(f):[f.x,f.y];
    S.rot+=2.2*(f.spdMul||1)*DT;
    for(const q of S.g){
      if(q.st!==1){if(q.st!==0)m.events.push({k:'fx',n:'shards',x:q.x,y:q.y,num:4,col:'#8f9bb8',i:f.i});q.st=0;continue}
      q.x=p[0]+Math.cos(S.rot+q.a)*R;q.y=p[1]+Math.sin(S.rot+q.a)*R;
    }
  }};
