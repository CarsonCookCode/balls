// Rework pack 21 (builder g1): eleven of the first twenty fighters, reworked for the owner's review on rework.html.
// Loaded only by rework.html, after everything the game loads, so nothing here is part of the game's rules or ladder.
// Each fighter keeps its key and gets a NEW row, behaviour and drawing; REWORK[key] says what changed, part by part.
// Marks are the owner's (Carson) for idea / look / sound / mechanics, then the friend's (Jared).
//   clock   Clockmaker   8/9/6/2  (6/8/8/7)  look untouched. No freeze: the hands only turn clockwise, a quick light minute
//                                            hand and a slow heavy hour hand; when they meet the clock strikes (one long heavy sweep).
//   ghost   Ghost        8/6/1/3  (7/8/7/6)  never fades. Two dragged chains (real links, swung by its turns); a wail lashes them out long.
//   mirror  Duplicator   8/6/3/3  (8/8/8/6)  no shared health. Prints small doubles that run at the rival and burst; one blow destroys one.
//   necro   Necromancer  9/2/3/3  (8/7/8/8)  gravestones (three knocks each) that skeletons climb out of; the scythe stays.
//   magnet  Valkyrie     3/6/2/3  (6/7/7/4)  re-themed. Spear and round shield; the shield is hurled, ricochets and flies home.
//   comet   Pyromancer   3/2/5/4  (7/7/5/8)  re-themed. A staff sweep sends a wall of flame along the floor to where the rival is heading.
//   snow    Yeti         4/4/5/6  (9/10/8/10) re-themed. The body never grows: it rolls a growing snowball ahead of it and hurls it.
//   spider  Spider       8/3/4/6  (8/8/7/9)  rules unchanged; webs and legs redrawn; new sound names.
//   bramble Bramble      8/5/8/9  (7/7/8/8)  rules and sounds unchanged; look polished.
//   fury    Berserker    8/6/6/6  (10/7/8/9) polish: the axe is longer, swings faster still as health falls, and shows the rage itself.
//   painter Painter      6/5/3/5  (7/7/7/9)  polish: thick wet paint, healing shown on it, fewer and bigger burns shown on the rival.
// Urchin (spikes, 5/6/7/6) is left out: see reports/rework/g1-notes.md.
// Every top-level name here starts with rg1 / RG1.
if(typeof REWORK==='undefined')var REWORK={};

// ---------- simulation ----------
// As in brawl-sim.js: dmg is each class's one damage dial, f.sig (0-3) the level of its own upgrade. Only the helpers
// the other packs use (dcos, dsin, dhyp, datan2, m.rnd): the same fight on every device.
const rg1clamp=(v,r)=>Math.min(AW-r,Math.max(r,v));
function rg1wrap(d){d=d%6.283185307179586;return d>D_PI?d-6.283185307179586:d<-D_PI?d+6.283185307179586:d}
const rg1turn=(d,lim)=>d>lim?lim:d<-lim?-lim:d;            // a turn, no faster than lim
const rg1ease=u=>u<=0?0:u>=1?1:u*u*(3-2*u);                // 0 to 1, starting and stopping gently
// a sound for the review page: n its name, v its loudness (0 to 1.5), r its pitch; nothing else reads it
function rg1snd(m,f,n,v,r,x,y){m.events.push({k:'snd',n,x:x===undefined?f.x:x,y:y===undefined?f.y:y,i:f.i,v:v===undefined?.8:v,r:r||1})}
const rg1vol=dmg=>.5+Math.min(.5,dmg/45);                  // how loud a blow of that size is (as the page has it for a hit)
// is the rival's weapon on the point (x,y), r wide?
function rg1cut(e,x,y,r){for(const s of segs(e))if(distPS(x,y,s[0],s[1],s[2],s[3])<r+(s[4]||0))return true;return false}
// A small ball that runs at the rival (a double, a skeleton). The match moves it, turns it at the rival, lets the rival's
// weapons and shots strike it and lets it block a shot, as it does for a bee; but when it bites and when it dies is
// decided here (in its owner's tick), so each of those is one event with its own sound. So the match must never bite
// with it or wear it out: its own bite clock (cd) and life never run down and its health is out of reach; "struck" is
// seen as any health lost since it was made.
function rg1spawn(f,m,x,y,o){
  m.spawn(f,x,y,o);
  const E=m.events;if(E.length&&E[E.length-1].k==='spawn')E.pop();      // (the page's stock sound and glint for a spawn: this pack says its own)
  const q=m.minions[m.minions.length-1];
  q.rgT=q.life;q.life=1e9;q.cd=1e9;q.rgHp=q.hp;q.rgCd=o.grace||.3;q.rgN=o.bites||1;q.born=m.t;
  return q;
}

// ----- Clockmaker -----
// A clock runs one way. Its two hands always turn clockwise (a blow or a parry no longer turns them back): the long
// minute hand quick and light, the short hour hand slow (two fifths of the pace) and heavy. The minute hand catches the
// hour hand every two and a half seconds, and anyone can see it closing. When they meet the clock strikes (S.lash):
// one chime, and for half a second the two hands go round together once, fast, at nearly twice their length. The first
// thing that sweep meets takes one heavy blow; then the hands draw in and run on. Nothing is frozen any more.
FIGHTERS.clock={...FIGHTERS.clock,dmg:10.84,long:0.062,long3:0.031,cd:.4,arms:[{a:0,l:34,d:.7},{a:Math.PI,l:20,d:1.5,rate:.4}],
  desc:'A quick light minute hand and a slow heavy hour hand, always turning clockwise. Each time they meet the clock strikes: both lash out long for one heavy blow all round.',
  sig:['Mainspring','The clock runs faster and its strike hits harder'],sfx:{hit:'',shot:''}};
const RG1_STRIKE=.55;                                      // how long the strike's sweep lasts
BEHAVE.clock={
  init(f){
    const S=f.s,M=f.arms[0],H=f.arms[1];
    S.l=[];S.d=[];S.lash=0;S.T=RG1_STRIKE;S.hit=0;S.arm=0;S.n=0;S.blow=0;
    for(const a of f.arms){S.l.push(a.l);S.d.push(a.dmg)}
    f.dir=1;f.spin*=1+.12*f.sig;
    // the hands start a little under two seconds from their first meeting
    if(M&&H)H.a=f.ang*M.rate+M.a-f.ang*H.rate+.6*f.spin*f.spdMul*1.8;
  },
  tick(f,e,m){
    const S=f.s,M=f.arms[0],H=f.arms[1],sp=f.spin*f.spdMul*(f.slowT>0?.6:1);
    if(f.dir<0){f.dir=1;f.ang+=2*sp*DT}                    // never anticlockwise (the match turned it back this step: that is undone)
    if(!M||!H||M.extra||H.extra)return;
    if(S.lash>0){
      const u=1-S.lash/S.T;
      f.ang+=6.2832*6*u*(1-u)*DT/S.T;                      // once round, gathering pace and easing out of it
      S.lash-=DT;
      const k=S.lash<=0?0:rg1ease(u/.18)*rg1ease((1-u)/.3);
      M.l=S.l[0]*(1+.8*k);H.l=S.l[1]*(1+.8*k);
      if(S.lash<=0){
        const th=f.ang*H.rate+H.a;H.rate=.4;H.a=th-f.ang*.4;      // the hour hand falls back to its own pace from where it is
        M.dmg=S.d[0];H.dmg=S.d[1];
      }
    }else{
      const phi=rg1wrap(f.ang*M.rate+M.a-(f.ang*H.rate+H.a));      // how far the minute hand is ahead of the hour hand
      if(phi<-.5)S.arm=1;
      else if(S.arm&&phi>=-.05){
        S.arm=0;S.T=RG1_STRIKE/f.spdMul;S.lash=S.T;S.hit=0;S.n++;
        const th=f.ang*M.rate+M.a;H.rate=1;H.a=th-f.ang;      // the two go round as one
        const heavy=FIGHTERS.clock.dmg*2*(1+.2*f.sig);M.dmg=heavy;H.dmg=heavy;
        rg1snd(m,f,'rw_clock_chime',1);
        m.events.push({k:'fx',n:'flash',x:f.x+dcos(th)*(f.r+S.l[0]),y:f.y+dsin(th)*(f.r+S.l[0]),r:12,i:f.i});
      }
    }
  },
  dealt(f,v,dmg,m){
    const D=FIGHTERS.clock,S=f.s;
    if(!(f.cd>D.cd/f.spdMul-DT*.5)){rg1snd(m,f,'rw_clock_hand',rg1vol(dmg)*.8);return}      // (not a hand: a shot from an upgrade, say)
    if(S.lash>0&&!S.hit){
      S.hit=1;S.blow++;
      if(f.arms[0]&&f.arms[1]){f.arms[0].dmg=S.d[0];f.arms[1].dmg=S.d[1]}      // one heavy blow to a strike
      rg1snd(m,f,'rw_clock_blow',1.1,1,v.x,v.y);
      m.events.push({k:'fx',n:'shake',r:4});
    }else rg1snd(m,f,'rw_clock_hand',rg1vol(dmg),1,v.x,v.y);
  }};
REWORK.clock={
  idea:'',
  mech:'It no longer freezes anyone. Its two hands are its weapons and they only ever turn clockwise: the long minute hand is quick and light, the short hour hand slow and heavy. About every three seconds the minute hand catches the hour hand, which you can watch coming, and the clock strikes: a chime, and both hands sweep once round together at nearly twice their length. The first thing that sweep meets takes one heavy blow.',
  look:'',
  sound:'Three moments: a hand hits, the clock chimes as the hands meet, and the heavy blow of the strike lands.',
  sounds:[
    {name:'rw_clock_hand',when:'One of its clock hands hits the rival',want:'a small brass or steel hand striking: a bright metallic tick-clank, short, not a sword slash'},
    {name:'rw_clock_chime',when:'The hands meet and the clock strikes',want:'one stroke of a mantel or grandfather clock chime, a real bell with a second or so of ring'},
    {name:'rw_clock_blow',when:'The long sweep of the strike lands its heavy blow',want:'a heavy metal bar hitting hard with a low ringing clang, weightier than the ordinary hit'}],
  needs:[],
  weak:'A rival that stays out of the long sweep for half a second takes nothing from the strike (about two strikes in five land), so against fast or shooting rivals it lives on its ordinary hand hits. The short hour hand only lands when the rival comes right in. Its picture is untouched, so the two hands still differ only in length.'
};

// ----- Ghost -----
// It is always in the arena and can always be hit. It drags two chains (S.c): each hangs from a point on its rim that
// slides round to stay behind it, and is a string of links worked out the way a real one moves (every link keeps
// going as it was, then the links are pulled back to their spacing, a few times a step; the last link is a heavy
// weight). So the chains trail when it runs straight, and when a wall or a blow turns it they carry on, swing out wide
// and whip round after it. A chain is solid: it lies against the walls, its own ball and the rival's ball, and a link
// that strikes the rival at speed hurts it (once every half second for each chain). Every few seconds it wails (S.wail,
// one second): the chains are drawn in short, then thrown at the rival at twice their length (a lash hits 80% harder),
// then drawn back.
FIGHTERS.ghost={...FIGHTERS.ghost,dmg:12.46,long:0.001,long3:0.03,cd:.5,arms:[],
  desc:'Drags two heavy chains that swing out wide whenever it turns. Every few seconds it wails and they lash out at twice their length.',
  sig:['Heavier chains','Each chain is a link longer and hits harder'],sfx:{hit:'rw_chain',shot:''}};
const RG1_LINK=7.5,RG1_WAIL=1;                             // the spacing of a chain's links; how long a wail lasts
BEHAVE.ghost={
  init(f){
    const S=f.s,n=6+f.sig,h=datan2(-f.vy,-f.vx);
    S.c=[];S.n=n;S.t=2.4;S.wail=0;S.len=1;S.hits=0;S.lashHits=0;
    for(let k=0;k<2;k++){
      const an=h+(k?-.75:.75),P=[];
      for(let j=0;j<=n;j++){const d=f.r+j*RG1_LINK,x=rg1clamp(f.x+dcos(an)*d,2),y=rg1clamp(f.y+dsin(an)*d,2);P.push({x,y,px:x,py:y})}
      S.c.push({an,P,cd:0});
    }
  },
  tick(f,e,m,rage){
    const D=FIGHTERS.ghost,S=f.s,back=datan2(-(f.vy+f.ky),-(f.vx+f.kx));
    let L=1,lash=false,fling=false;
    if(S.wail>0){
      const u0=1-S.wail/RG1_WAIL;S.wail-=DT;
      const u=1-S.wail/RG1_WAIL;
      if(u<.3)L=1-.4*rg1ease(u/.3);else if(u<.42)L=.6+1.4*rg1ease((u-.3)/.12);else if(u<.72)L=2;else L=2-rg1ease((u-.72)/.28);
      lash=u>=.3&&u<.8;fling=u0<.3&&u>=.3;
    }else{
      S.t-=DT;
      if(S.t<=0&&!e.gone){S.t=3/f.spdMul;S.wail=RG1_WAIL;rg1snd(m,f,'rw_wail',1)}
    }
    S.len=L;
    const link=RG1_LINK*L,n=S.n;
    for(let k=0;k<2;k++){
      const C=S.c[k],P=C.P;
      C.an+=rg1turn(rg1wrap(back+(k?-.75:.75)-C.an),7*DT);
      const ax=f.x+dcos(C.an)*f.r,ay=f.y+dsin(C.an)*f.r;
      if(C.cd>0)C.cd-=DT;
      for(let j=1;j<=n;j++){
        const p=P[j];let vx=(p.x-p.px)*.985,vy=(p.y-p.py)*.985;
        if(fling&&!e.gone){                                // thrown at the rival: the far end hardest
          const dx=e.x-p.x,dy=e.y-p.y,d=dhyp(dx,dy)||1,v=560*j/n*DT;
          vx=vx*.3+dx/d*v;vy=vy*.3+dy/d*v;
        }
        p.px=p.x;p.py=p.y;p.x+=vx;p.y+=vy;
      }
      let touch=0;
      for(let it=0;it<4;it++){
        P[0].x=ax;P[0].y=ay;
        for(let j=1;j<=n;j++){
          const a=P[j-1],b=P[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.sqrt(dx*dx+dy*dy)||.001,ex=(d-link)/d;
          if(j===1){b.x-=dx*ex;b.y-=dy*ex}
          else{const wb=j===n?.25:.5;a.x+=dx*ex*(1-wb);a.y+=dy*ex*(1-wb);b.x-=dx*ex*wb;b.y-=dy*ex*wb}      // the weight at the end is moved least
        }
        for(let j=1;j<=n;j++){
          const p=P[j];
          let dx=p.x-f.x,dy=p.y-f.y,d=Math.sqrt(dx*dx+dy*dy)||.001;
          if(d<f.r+1.5){p.x=f.x+dx/d*(f.r+1.5);p.y=f.y+dy/d*(f.r+1.5)}
          if(!e.gone){
            dx=p.x-e.x;dy=p.y-e.y;d=Math.sqrt(dx*dx+dy*dy)||.001;
            const pr=j===n?4.6:2.2;                     // the weight on the end is a ball of iron
            if(d<e.r+pr){if(!touch)touch=j;p.x=e.x+dx/d*(e.r+pr);p.y=e.y+dy/d*(e.r+pr)}
          }
          p.x=rg1clamp(p.x,2);p.y=rg1clamp(p.y,2);
        }
      }
      if(touch&&C.cd<=0){
        const p=P[touch],vx=(p.x-p.px)/DT-(e.vx+e.kx),vy=(p.y-p.py)/DT-(e.vy+e.ky),v=dhyp(vx,vy);
        if(v>70||lash){
          C.cd=D.cd/f.spdMul;S.hits++;if(lash)S.lashHits++;
          m.events.push({k:'fx',n:'sparks',x:p.x,y:p.y,num:5,col:'#d7dde2',lo:60,hi:170,life:.2,i:f.i});
          m.hurt(e,D.dmg*(1+.2*f.sig)*(lash?1.8:1)*f.dmgMul*rage,f);
          const ux=e.x-p.x,uy=e.y-p.y,ud=dhyp(ux,uy)||1;
          m.shove(e,ux/ud,uy/ud,KICK*(lash?.8:.45));
        }
      }
    }
  }};
REWORK.ghost={
  idea:'',
  mech:'It never fades out of reach any more: it is always there to be hit. It drags two heavy chains that trail behind it and swing out wide whenever a wall or a blow turns it; a chain that strikes the rival hurts it. Every few seconds it wails: the chains are drawn in, then lash out at the rival at twice their length and hit much harder.',
  look:'The pale ball is as it was, without the faint haze that was drawn round it. New: two iron chains of real links, flat and on edge by turns, each ending in a small iron ball; they lie on the floor, throw a shadow and move link by link.',
  sound:'Two moments: a chain strikes the rival, and the wail before the chains lash out.',
  sounds:[
    {name:'rw_chain',when:'One of its chains strikes the rival',want:'a heavy iron chain hitting stone and flesh: a short weighty clank with a rattle of links, not a whip crack'},
    {name:'rw_wail',when:'It wails and its chains lash out',want:'a ghostly wail or moan, a human voice, about a second, rising; eerie, not a scream and not synthetic'}],
  needs:['A model picture of a chain link and of an iron weight (the links are drawn in code now, the weight is a small ball of the game\'s own stone in iron grey).'],
  weak:'The chains only strike about six times a fight, most of them in the lash after a wail, so between wails it can look idle. The rival\'s weapon passes through the chains (they are not counted as a weapon, so they do not parry or stop shots). The lash is thrown at where the rival is, so it misses a fast rival.'
};

// ----- Duplicator -----
// No health is shared out any more. Every couple of seconds it prints a small double of itself: a little ball that
// comes out from under it, runs at the rival and bursts on it (the burst is its one blow). At most three are about at
// once. A double is destroyed by one blow from the rival's weapon or one shot, and runs down by itself after nine seconds.
FIGHTERS.mirror={...FIGHTERS.mirror,dmg:12.99,long:0.019,long3:0.059,cd:1.6,arms:[],
  desc:'Every couple of seconds it prints a small double of itself that runs at the rival and bursts on it. One good blow destroys a double.',
  sig:['Multiply','Prints faster, and one more double at once'],sfx:{hit:'rw_dbl_burst',shot:''}};
BEHAVE.mirror={
  init(f){f.s.t=1.2;f.s.n=0;f.s.burst=0;f.s.lost=0},
  tick(f,e,m,rage){
    const D=FIGHTERS.mirror,S=f.s;
    let alive=0;
    for(let i=m.minions.length-1;i>=0;i--){
      const q=m.minions[i];if(q.own!==f.i||q.kind!=='rg1dbl')continue;
      q.rgT-=DT;if(q.rgCd>0)q.rgCd-=DT;
      if(q.hp<q.rgHp||q.rgT<=0){                           // struck down, or run down
        m.minions.splice(i,1);S.lost++;
        m.events.push({k:'fx',n:'shatter',x:q.x,y:q.y,num:7,col:f.col,r:q.r,i:f.i});
        rg1snd(m,f,'rw_dbl_break',.7,1,q.x,q.y);continue;
      }
      if(!e.gone&&q.rgCd<=0&&dhyp(q.x-e.x,q.y-e.y)<e.r+q.r+3){      // it bursts on the rival
        m.minions.splice(i,1);S.burst++;
        m.events.push({k:'fx',n:'shatter',x:q.x,y:q.y,num:9,col:f.col,r:q.r,i:f.i});
        m.events.push({k:'fx',n:'sparks',x:q.x,y:q.y,num:6,col:'#ffffff',lo:70,hi:200,life:.22,i:f.i});
        m.hurt(e,q.dmg*f.dmgMul*rage,f);m.knock(e,q,.4);continue;
      }
      alive++;
    }
    S.t-=DT;
    if(S.t<=0&&alive<3+f.sig&&f.hp>0&&!e.gone){
      S.t=D.cd/(1+.2*f.sig)/f.spdMul;S.n++;
      const q=rg1spawn(f,m,f.x,f.y,{kind:'rg1dbl',r:10,hp:1e6,dmg:D.dmg,sp:112,home:330,life:9,wear:0,grace:.35});
      const an=f.aim+(m.rnd()-.5)*1.4;q.vx=dcos(an)*q.sp;q.vy=dsin(an)*q.sp;      // it comes out on the rival's side
      rg1snd(m,f,'rw_dbl_print',.7);
    }
  }};
REWORK.mirror={
  idea:'',
  mech:'It no longer shares out its health. Every couple of seconds it prints a small double of itself, a real little ball that rolls out from under it, runs at the rival and bursts on it. Up to three are about at once, and one blow from a weapon or one shot destroys a double.',
  look:'A clean ball: the glints that winked on its rim are gone. Its doubles are the same painted ball with the same emblem, small, rolling as they run; each is seen coming out from under it.',
  sound:'Three moments: a double is printed, a double bursts on the rival, a double is destroyed.',
  sounds:[
    {name:'rw_dbl_print',when:'It prints a double',want:'a short mechanical stamp or press with a pop: a letterpress or a rubber stamp coming down, physical, not electronic'},
    {name:'rw_dbl_burst',when:'A double bursts on the rival',want:'a small hard ball bursting on impact: a sharp crack and a spray of fragments, short'},
    {name:'rw_dbl_break',when:'A double is destroyed before it arrives',want:'a small ceramic or stone ball breaking, duller and quieter than the burst'}],
  needs:[],
  weak:'Against a rival with a long spinning weapon most doubles are cut down before they arrive, and a rival with no weapon and no shots cannot destroy one at all. Usually only one or two doubles are in the arena at a time, not three.'
};

// ----- Necromancer -----
// The scythe is as it was. It no longer raises a minion with every wound: it plants gravestones (S.g, where it stands,
// one about every three seconds, three at most and never close together). A skeleton climbs out of each stone every few
// seconds and walks at the rival: a small ball with a skull, slow, which bites twice and then falls apart, and which
// one blow or one shot destroys. A stone breaks at the third knock from the rival's body or weapon (not more than one
// knock in half a second), and the knocks show on it as cracks.
FIGHTERS.necro={...FIGHTERS.necro,dmg:8.75,long:-0.047,long3:-0.093,
  desc:'Plants gravestones. A skeleton climbs out of each one every few seconds and walks at the rival. Three knocks break a stone.',
  sig:['Graveyard','One more gravestone, and the dead rise sooner'],sfx:{hit:'',shot:''}};
BEHAVE.necro={
  init(f){const S=f.s;S.g=[];S.t=1;S.bite=0;S.planted=0;S.raised=0;S.broken=0;S.bites=0},
  tick(f,e,m,rage){
    const D=FIGHTERS.necro,S=f.s,G=S.g;
    let alive=0;
    for(let i=m.minions.length-1;i>=0;i--){
      const q=m.minions[i];if(q.own!==f.i||q.kind!=='rg1skel')continue;
      q.rgT-=DT;if(q.rgCd>0)q.rgCd-=DT;
      if(q.hp<q.rgHp||q.rgT<=0||q.rgN<=0){                 // struck down, worn out, or it has had its two bites
        m.minions.splice(i,1);
        m.events.push({k:'fx',n:'shards',x:q.x,y:q.y,num:6,col:'#e9e2cf',lo:40,hi:130,size:2,i:f.i});
        rg1snd(m,f,'rw_skel_break',.6,1,q.x,q.y);continue;
      }
      if(!e.gone&&q.rgCd<=0&&dhyp(q.x-e.x,q.y-e.y)<e.r+q.r+3){
        q.rgCd=.7;q.rgN--;S.bites++;
        S.bite=1;m.hurt(e,q.dmg*f.dmgMul*rage,f);S.bite=0;
      }
      alive++;
    }
    S.t-=DT;
    if(S.t<=0){
      S.t=.3;
      let ok=G.length<3+f.sig&&!e.gone&&f.x>18&&f.x<AW-18&&f.y>24&&f.y<AW-14&&gap(e,f)>f.r+e.r+16;
      for(const q of G)if(dhyp(q.x-f.x,q.y-f.y)<52)ok=false;
      if(ok){
        S.t=3/f.spdMul;S.planted++;
        G.push({x:f.x,y:f.y,hp:3,hit:.5,t:1.5,age:0,shake:0});
        rg1snd(m,f,'rw_grave_plant',.9);
        m.events.push({k:'fx',n:'shards',x:f.x,y:f.y+5,num:6,col:'#6f6a60',lo:30,hi:110,i:f.i});
      }
    }
    for(let i=G.length-1;i>=0;i--){
      const q=G[i];
      q.age+=DT;if(q.shake>0)q.shake-=DT;
      if(q.hit>0)q.hit-=DT;
      else if(!e.gone&&(dhyp(q.x-e.x,q.y-e.y)<e.r+8||rg1cut(e,q.x,q.y,8))){
        q.hp--;q.hit=.55;q.shake=.25;
        if(q.hp>0){
          rg1snd(m,f,'rw_grave_knock',.8,1,q.x,q.y);
          m.events.push({k:'fx',n:'shards',x:q.x,y:q.y,num:4,col:'#8f8a80',lo:40,hi:130,i:f.i});
        }else{
          S.broken++;
          rg1snd(m,f,'rw_grave_break',1,1,q.x,q.y);
          m.events.push({k:'fx',n:'shards',x:q.x,y:q.y,num:12,col:'#8f8a80',lo:50,hi:190,size:3,i:f.i});
          G.splice(i,1);continue;
        }
      }
      q.t-=DT;
      if(q.t<=0&&!e.gone&&alive<3+f.sig){
        q.t=(5.5-.6*f.sig)/f.spdMul;alive++;S.raised++;q.shake=.3;
        rg1spawn(f,m,q.x,q.y+4,{kind:'rg1skel',r:9,hp:1e6,dmg:D.dmg*.6,sp:100+8*f.sig,home:460,life:9,wear:0,grace:.5,bites:2});
        rg1snd(m,f,'rw_grave_rise',.7,1,q.x,q.y);
      }
    }
  },
  dealt(f,v,dmg,m){
    if(f.s.bite)rg1snd(m,f,'rw_skel_bite',rg1vol(dmg)*.8,1,v.x,v.y);
    else rg1snd(m,f,'rw_scythe',rg1vol(dmg),1,v.x,v.y);
  }};
REWORK.necro={
  idea:'',
  mech:'A wound no longer raises a minion. He plants gravestones where he stands, up to three. Every few seconds a skeleton (a small ball with a skull) climbs out of each stone and walks at the rival; it bites twice and falls apart, and one blow destroys it. The rival can break a stone with three knocks, and the cracks show how many it has taken. His scythe is as it was.',
  look:'Gravestones are a model picture (a grey headstone with a cross) standing in turned earth, rising out of the floor when planted, rocking when knocked, with a crack for each knock and chips at the foot. Skeletons are small balls in his colour with a skull, climbing out of the stone. The green haze round his ball is gone. The scythe is the game\'s picture, unchanged.',
  sound:'Seven moments, each its own: the scythe, a stone planted, a skeleton rising, its bite, its end, a stone knocked, a stone broken.',
  sounds:[
    {name:'rw_scythe',when:'His scythe cuts the rival',want:'a long thin blade slicing: a sharp steel swish and cut, lighter than a sword'},
    {name:'rw_grave_plant',when:'He plants a gravestone',want:'a heavy stone slab dropped onto a stone floor: a deep thud with grit'},
    {name:'rw_grave_rise',when:'A skeleton climbs out of a stone',want:'dry bones rattling together as they rise, under a second, no voice'},
    {name:'rw_skel_bite',when:'A skeleton bites the rival',want:'a bony snap: teeth or a jaw clacking shut on something, short and dry'},
    {name:'rw_skel_break',when:'A skeleton falls apart',want:'a small pile of bones collapsing and scattering on stone'},
    {name:'rw_grave_knock',when:'The rival knocks a gravestone (it cracks)',want:'stone struck and cracking: a hard knock with a short crack, no rubble'},
    {name:'rw_grave_break',when:'A gravestone breaks at the third knock',want:'a stone slab breaking apart and its pieces falling on a stone floor'}],
  needs:['A heavier scythe picture: the present one is thin and reads poorly at fight size. It is set in brawl-art.js (HELD.necro), which this pack may not change.'],
  weak:'It is the busiest of these to listen to: about two sounds a second with stones, skeletons and bites together. Rivals with no weapon knock stones down only by walking into them. The scythe is still the thin picture that was marked low.'
};

// ----- Valkyrie (was the Magnet) -----
// Nothing is pulled or pushed about. She fights with a spear (her spinning weapon) and carries a round shield on the
// side her rival is on (S.sh: it only turns so fast). With the shield in hand a blow lands 30% lighter. Every few
// seconds she draws it back (S.wind) and hurls it (S.b): it flies straight, ricochets off the walls (three times), hits
// what it meets (the rival, and the rival's minions) and then flies back to her hand. While it is away she has only
// the spear and takes blows whole.
FIGHTERS.magnet={...FIGHTERS.magnet,name:'Valkyrie',speed:170,spin:4.4,dmg:11.9,long:0.03,long3:0.05,cd:.4,arms:[{a:0,l:34}],
  desc:'Fights with a spear and a round shield. She hurls the shield: it ricochets off the walls, hits what it meets and flies back to her. While it is away she is easier to hurt.',
  sig:['Shield maiden','The shield bounces once more and hits harder'],sfx:{hit:'',shot:''}};
const RG1_SHIELD=10;                                        // the shield's radius, for what it hits
BEHAVE.magnet={
  init(f){const S=f.s;S.home=1;S.t=1.5;S.wind=0;S.sh=datan2(f.vy,f.vx);S.b=null;S.shHit=0;S.thrown=0;S.shHits=0;S.caught=0;S.blk=-9},
  guard(f,src,dmg,m){
    const S=f.s;
    if(!S.home)return 1;
    if(m.t-S.blk>.3){S.blk=m.t;m.events.push({k:'fx',n:'sparks',x:f.x+dcos(S.sh)*(f.r+3),y:f.y+dsin(S.sh)*(f.r+3),num:4,col:'#e8d9a8',dir:S.sh,spread:1.6,lo:60,hi:160,life:.18,i:f.i})}
    return .7;
  },
  tick(f,e,m,rage){
    const D=FIGHTERS.magnet,S=f.s;
    S.sh+=rg1turn(rg1wrap(f.aim-S.sh),6*DT);
    if(S.home){
      if(S.wind>0){
        S.wind-=DT;
        if(S.wind<=0){
          const x0=f.x+dcos(S.sh)*(f.r+RG1_SHIELD),y0=f.y+dsin(S.sh)*(f.r+RG1_SHIELD);
          let an=S.sh;
          if(!e.gone){const lead=gap(e,f)/300*.8;an=datan2(e.y+e.vy*lead-y0,e.x+e.vx*lead-x0)+(m.rnd()-.5)*.08}
          S.b={x:rg1clamp(x0,RG1_SHIELD),y:rg1clamp(y0,RG1_SHIELD),vx:dcos(an)*300,vy:dsin(an)*300,n:3+f.sig,t:0,cd:0,back:0,rot:0};
          S.home=0;S.thrown++;
          rg1snd(m,f,'rw_shield_throw',.8);
        }
      }else{
        S.t-=DT;
        if(S.t<=0&&!e.gone&&gap(e,f)>f.r+e.r+18)S.wind=.35;
      }
    }
    const B=S.b;
    if(B){
      B.t+=DT;B.rot+=14*DT;if(B.cd>0)B.cd-=DT;
      if(!B.back&&B.t>2.8)B.back=1;
      if(B.back){
        const dx=f.x-B.x,dy=f.y-B.y,d=dhyp(dx,dy)||1,k=Math.min(1,9*DT);
        B.vx+=(dx/d*340-B.vx)*k;B.vy+=(dy/d*340-B.vy)*k;
        if(d<f.r+RG1_SHIELD+3){S.b=null;S.home=1;S.t=2.2/f.spdMul;S.caught++;rg1snd(m,f,'rw_shield_catch',.6);return}
      }
      B.x+=B.vx*DT;B.y+=B.vy*DT;
      if(!B.back){
        let hx=0,hy=0;const R=RG1_SHIELD;
        if(B.x<R){B.x=R;B.vx=Math.abs(B.vx);hx=1}else if(B.x>AW-R){B.x=AW-R;B.vx=-Math.abs(B.vx);hx=-1}
        if(B.y<R){B.y=R;B.vy=Math.abs(B.vy);hy=1}else if(B.y>AW-R){B.y=AW-R;B.vy=-Math.abs(B.vy);hy=-1}
        if(hx||hy){
          B.n--;if(B.n<=0)B.back=1;
          const wx=hx>0?0:hx<0?AW:B.x,wy=hy>0?0:hy<0?AW:B.y;
          rg1snd(m,f,'rw_shield_wall',.7,1,wx,wy);
          m.events.push({k:'fx',n:'sparks',x:wx,y:wy,num:6,col:'#e8d9a8',lo:70,hi:200,life:.2,i:f.i});
        }
      }
      if(!e.gone&&B.cd<=0){
        const dx=B.x-e.x,dy=B.y-e.y,d=dhyp(dx,dy)||1;
        if(d<e.r+RG1_SHIELD){
          B.cd=.5;S.shHits++;
          const sp=dhyp(B.vx,B.vy)||1;
          S.shHit=1;m.hurt(e,D.dmg*.8*(1+.2*f.sig)*f.dmgMul*rage,f);S.shHit=0;
          m.shove(e,B.vx/sp,B.vy/sp,KICK*.55);
          const vn=B.vx*dx/d+B.vy*dy/d;if(vn<0){B.vx-=2*vn*dx/d;B.vy-=2*vn*dy/d}      // it glances off
          if(!B.back){B.n--;if(B.n<=0)B.back=1}
        }
      }
      for(const u of m.minions)if(u.own!==f.i&&dhyp(u.x-B.x,u.y-B.y)<u.r+RG1_SHIELD)u.hp-=D.dmg;
    }
  },
  dealt(f,v,dmg,m){
    if(f.s.shHit)rg1snd(m,f,'rw_shield_hit',rg1vol(dmg),1,v.x,v.y);
    else rg1snd(m,f,'rw_spear',rg1vol(dmg),1,v.x,v.y);
  }};
REWORK.magnet={
  idea:'The Magnet becomes the Valkyrie: a shield-maiden with a spear and a round shield, under a winged helm.',
  mech:'Nothing is dragged in or blasted away any more. She fights with a spinning spear and carries a round shield, which takes 30% off every blow while she holds it. Every few seconds she draws the shield back and hurls it: it ricochets off the walls, hits what it meets and flies back to her hand. While it is away she has only the spear and takes blows whole.',
  look:'A winged helm for an emblem (the old colour is kept), the game\'s spear set into her side, and a round wooden shield with a steel rim, a new model picture: on the arm her rival is on, drawn back before a throw, spinning in flight.',
  sound:'Five moments: the spear, the shield thrown, the shield ringing off a wall, the shield hitting the rival, the shield caught.',
  sounds:[
    {name:'rw_spear',when:'Her spear hits the rival',want:'a spear point driven home: a quick steel stab, sharp and short'},
    {name:'rw_shield_throw',when:'She hurls her shield',want:'a heavy disc thrown hard: a short deep whoosh with a grunt of effort in the movement, no voice needed'},
    {name:'rw_shield_wall',when:'The shield ricochets off a wall',want:'a round metal-rimmed wooden shield ringing off stone: a bright clang with a wooden knock'},
    {name:'rw_shield_hit',when:'The flying shield hits the rival',want:'a shield rim slamming into a body: a heavy dull metal-and-wood thump'},
    {name:'rw_shield_catch',when:'She catches the shield again',want:'a leather-and-wood slap as a shield is caught on the arm, quiet'}],
  needs:[],
  weak:'The spear is the Spartan\'s picture and is thin. The shield has no boss or painted face. Nothing but a few sparks shows that the shield in her hand is softening a blow.'
};

// ----- Pyromancer (was the Comet) -----
// No trail. Every few seconds he takes aim at where his rival is heading, sweeps his staff back (S.wind, under half a
// second: the wind-up) and brings it down: a wall of flame runs along the floor from him along that line, as far as
// the spot he aimed at and a little beyond (430 a second), and burns there for three seconds. A rival in the flames
// is burned twice a second. At most three walls burn at once. His own fire does nothing to him.
// The Comet left the game in Build 133 (the user: "remove comet from the game"), so on the review page the Pyromancer
// stands on its own, still under the key 'comet' (the marks and sound rows are kept under it).
if(!FIGHTERS.comet){ROSTER.push('comet');if(typeof RW_OLDNAME!=='undefined')RW_OLDNAME.comet='Comet'}
FIGHTERS.comet={color:'#ff9d2e',hp:100,spin:0,...FIGHTERS.comet,name:'Pyromancer',speed:170,dmg:14.29,long:-0.017,long3:0.021,cd:.5,arms:[],
  desc:'Every few seconds he sweeps his staff and a wall of flame runs along the floor to where his rival is heading, and burns there.',
  sig:['Wildfire','His walls of flame burn longer and reach further'],sfx:{hit:'rw_burn',shot:''}};
BEHAVE.comet={
  init(f){const S=f.s;S.w=[];S.t=1.3;S.wind=0;S.an=datan2(f.vy,f.vx);S.d=80;S.sw=0;S.hot=-9;S.cast=0;S.burns=0;S.life=3},
  tick(f,e,m,rage){
    const D=FIGHTERS.comet,S=f.s,W=S.w,life=3+.8*f.sig;
    S.life=life;
    if(S.sw>0)S.sw-=DT;
    if(S.wind>0){
      S.wind-=DT;
      if(S.wind<=0){
        const ux=dcos(S.an),uy=dsin(S.an),x=f.x+ux*(f.r+2),y=f.y+uy*(f.r+2);
        let L=Math.max(70,Math.min(S.d+30,150+25*f.sig));
        if(ux>0)L=Math.min(L,(AW-4-x)/ux);else if(ux<0)L=Math.min(L,(4-x)/ux);      // it stops at the wall
        if(uy>0)L=Math.min(L,(AW-4-y)/uy);else if(uy<0)L=Math.min(L,(4-y)/uy);
        if(L>12){W.push({x,y,ux,uy,L,run:0,t:0});if(W.length>3)W.shift()}
        S.sw=.3;S.cast++;
        rg1snd(m,f,'rw_fire_cast',.9);
      }
    }else{
      S.t-=DT;
      if(S.t<=0&&!e.gone){
        S.t=2.5/f.spdMul;S.wind=.45;
        const d=gap(e,f),lead=.45+d/430,tx=rg1clamp(e.x+e.vx*lead*.8,6),ty=rg1clamp(e.y+e.vy*lead*.8,6);
        S.an=datan2(ty-f.y,tx-f.x);S.d=dhyp(tx-f.x,ty-f.y);
      }
    }
    for(let i=W.length-1;i>=0;i--){
      const w=W[i];
      w.t+=DT;if(w.run<w.L)w.run=Math.min(w.L,w.run+430*DT);
      if(w.t>life){W.splice(i,1);continue}
      if(f.cd<=0&&!e.gone&&distPS(e.x,e.y,w.x,w.y,w.x+w.ux*w.run,w.y+w.uy*w.run)<e.r+4){
        f.cd=D.cd;S.hot=m.t;S.burns++;
        m.hurt(e,D.dmg*f.dmgMul*rage,f);
      }
    }
  }};
REWORK.comet={
  idea:'The Comet becomes the Pyromancer: a fire mage with a staff.',
  mech:'There is no burning trail any more. Every few seconds he draws his staff back, then sweeps it, and a wall of flame runs along the floor from him to where his rival is heading and burns there for three seconds. Whoever stands in the flames is burned twice a second. Up to three walls burn at once.',
  look:'A figure wreathed in flame for an emblem, a wooden torch (a new model picture) with real fire at its head, and walls of the game\'s own fire film standing on a scorched line; the rival is alight for a moment after each burn. The tail of fire behind the ball and the burning trail are gone.',
  sound:'Two moments: the sweep that sends the fire out, and the rival being burned.',
  sounds:[
    {name:'rw_fire_cast',when:'He sweeps his staff and the wall of flame runs out',want:'a real burst of flame rushing along: a fuel-fire whoosh that travels, about a second, no explosion'},
    {name:'rw_burn',when:'The flames burn the rival',want:'a short sizzle and flare, as of something touching a hot fire, soft enough to hear twice a second'}],
  needs:[],
  weak:'He has no weapon at all up close: a rival that stays on top of him is only burned when a new wall is laid through it. The torch stands for the staff; the emblem is small at fight size.'
};

// ----- Yeti (was the Snowball) -----
// The Yeti never grows. It rolls a snowball ahead of it (S.br, its radius; S.an, where on the Yeti's rim it is: it is
// shouldered round to the front again after every turn), and the ball grows as it rolls and with every wall it meets.
// A rival that runs into the rolling ball takes a small bump and knocks a third of the snow off it. When the ball is
// full size (or after three and a half seconds) the Yeti heaves it round to face its rival (S.wind) and hurls it
// (S.b): the bigger the ball, the harder it hits; it bursts on the rival, or on the first wall it meets. Then it
// starts packing a new one.
FIGHTERS.snow={...FIGHTERS.snow,name:'Yeti',speed:170,dmg:15.35,long:0.042,long3:0.084,cd:.5,arms:[],
  desc:'Rolls a snowball ahead of it that grows as it goes, then hurls it. The bigger the ball, the harder it hits.',
  sig:['Avalanche','The snowball grows faster and bigger'],sfx:{hit:'',shot:''}};
BEHAVE.snow={
  init(f){const S=f.s;S.br=4;S.an=datan2(f.vy,f.vx);S.mode=0;S.t=0;S.b=null;S.cd=0;S.kind=0;S.wait=0;S.wind=0;S.last=-9;S.cap=17+2*f.sig;S.thrown=0;S.smash=0;S.bumps=0;S.size=0},
  bounce(f,m){
    const S=f.s;
    if(S.mode===0&&S.br>0&&m.t-S.last>.15){S.last=m.t;S.br=Math.min(S.cap,S.br+1.2*(1+.3*f.sig))}
  },
  tick(f,e,m,rage){
    const D=FIGHTERS.snow,S=f.s,cap=S.cap,h=datan2(f.vy+f.ky,f.vx+f.kx);
    if(S.cd>0)S.cd-=DT;
    if(S.mode===0){
      if(S.wait>0){S.wait-=DT;if(S.wait<=0){S.br=4;S.an=h;S.t=0}}
      else{
        S.an+=rg1turn(rg1wrap(h-S.an),8*DT);
        S.br=Math.min(cap,S.br+3.5*(1+.3*f.sig)*(f.slowT>0?.6:1)*DT);
        S.t+=DT;
        const bx=rg1clamp(f.x+dcos(S.an)*(f.r+S.br-1),S.br),by=rg1clamp(f.y+dsin(S.an)*(f.r+S.br-1),S.br);
        if(!e.gone&&S.cd<=0&&dhyp(bx-e.x,by-e.y)<e.r+S.br){      // the rival runs into the rolling ball
          S.cd=.6;S.bumps++;
          m.events.push({k:'fx',n:'flakes',x:bx,y:by,num:8,jit:S.br,i:f.i});
          S.kind=0;m.hurt(e,D.dmg*.25*(S.br/10)*f.dmgMul*rage,f);
          m.knock(e,{x:bx,y:by},.45);
          S.br=Math.max(4,S.br*.68);
        }
        if((S.br>=cap||S.t>3.5)&&!e.gone){S.mode=1;S.wind=.4}
      }
    }else{
      S.wind-=DT;
      let to=S.an;
      if(!e.gone){const lead=gap(e,f)/300*.8;to=datan2(e.y+e.vy*lead-f.y,e.x+e.vx*lead-f.x)}
      S.an+=rg1turn(rg1wrap(to-S.an),10*DT);
      if(S.wind<=0){
        const r=S.br;
        S.b={x:rg1clamp(f.x+dcos(S.an)*(f.r+r),r),y:rg1clamp(f.y+dsin(S.an)*(f.r+r),r),vx:dcos(S.an)*300,vy:dsin(S.an)*300,r,rot:0};
        S.mode=0;S.br=0;S.wait=.7;S.thrown++;S.size+=r;
        rg1snd(m,f,'rw_snow_throw',.8);
      }
    }
    const B=S.b;
    if(B){
      B.x+=B.vx*DT;B.y+=B.vy*DT;
      let burst=0;
      if(!e.gone&&dhyp(B.x-e.x,B.y-e.y)<e.r+B.r){
        burst=1;S.smash++;
        S.kind=1;m.hurt(e,D.dmg*(.45+1.3*(B.r-4)/13)*f.dmgMul*rage,f);S.kind=0;
        m.knock(e,B,.5+B.r/22);
      }else if(B.x<B.r||B.x>AW-B.r||B.y<B.r||B.y>AW-B.r){burst=2;rg1snd(m,f,'rw_snow_burst',.4+B.r/30,1,B.x,B.y)}
      for(const u of m.minions)if(u.own!==f.i&&dhyp(u.x-B.x,u.y-B.y)<u.r+B.r)u.hp-=D.dmg;
      if(burst){
        const x=rg1clamp(B.x,2),y=rg1clamp(B.y,2);
        m.events.push({k:'fx',n:'flakes',x,y,num:8+B.r,jit:B.r*1.6,i:f.i});
        m.events.push({k:'fx',n:'shards',x,y,num:Math.round(4+B.r*.6),col:'#f4fbff',lo:50,hi:190,size:2.4,i:f.i});
        if(burst===1&&B.r>12)m.events.push({k:'fx',n:'shake',r:3});
        S.b=null;
      }
    }
  },
  dealt(f,v,dmg,m){rg1snd(m,f,f.s.kind?'rw_snow_smash':'rw_snow_bump',rg1vol(dmg),1,v.x,v.y)}};
REWORK.snow={
  idea:'The Snowball becomes the Yeti: the growing snowball is now the thing it rolls and throws, not its own body.',
  mech:'The Yeti itself never grows. It rolls a snowball ahead of it; the ball grows as it rolls and with every wall, and after a few seconds the Yeti heaves it round and hurls it at its rival. The bigger the ball, the harder it hits, and it bursts into snow on the rival or on the wall. A rival that runs into the ball while it is still being rolled takes a small bump and knocks snow off it.',
  look:'A sasquatch for an emblem on the same pale ball, with no frost spikes on its rim. The snowball is a ball of white packed snow made the way the fighters\' own balls are, rolling as it is pushed, growing in front of the Yeti, and bursting into flakes.',
  sound:'Four moments: the throw, the big ball smashing on the rival, the ball bursting on a wall, and the small bump against the rolling ball.',
  sounds:[
    {name:'rw_snow_throw',when:'It hurls the snowball',want:'a big heavy thing heaved through the air: a deep short whoosh'},
    {name:'rw_snow_smash',when:'The hurled snowball smashes on the rival',want:'a big packed snowball bursting on a body: a dense thud with a crunch of snow, heavy'},
    {name:'rw_snow_burst',when:'The snowball misses and bursts on a wall',want:'packed snow splattering on stone: a soft crunching burst, lighter than the hit'},
    {name:'rw_snow_bump',when:'The rival bumps the ball while it is being rolled',want:'a muffled thump into packed snow with a little crunch, quiet'}],
  needs:[],
  weak:'The throw nearly always lands (about nine in ten), so there is little suspense in it. Between the throw and the next ball reaching a fair size the Yeti has nothing to hit with for about two seconds.'
};

// ----- Spider -----
// Its rules are unchanged (the same code as brawl-sim.js). What is added says only what it sounds like: a web strung
// between two walls is one sound, and its bites (its own touch and a web's sting) take a new name.
FIGHTERS.spider={...FIGHTERS.spider,long:0.041,long3:0.052,sfx:{hit:'rw_spider_bite',shot:''}};      // (its damage at rungs 11 and 21, tuned: the rest of the row is the game's)
BEHAVE.spider={...BEHAVE.spider,
  bounce(f,m,x,y){
    const W=f.s.webs;
    if(f.s.last&&dhyp(x-f.s.last.x,y-f.s.last.y)>40){
      W.push({x1:f.s.last.x,y1:f.s.last.y,x2:x,y2:y,t:m.t,cd:0});
      m.events.push({k:'fx',n:'line',x:f.s.last.x,y:f.s.last.y,x2:x,y2:y,col:'#ffffff',w:2.4,life:.35,i:f.i});
      rg1snd(m,f,'rw_web',.6,1,x,y);
      if(W.length>3+2*f.sig)W.shift();
    }
    f.s.last={x,y};
  }};
REWORK.spider={
  idea:'',
  mech:'',
  look:'Webs are silk now: a taut band of three threads laced with fine cross-threads, made fast to each wall with a small fan of anchor threads, with a faint shadow; no dots. The legs are the game\'s leg model drawn half as long again, four down each flank, set round the way it is walking and stepping in two alternating sets, so it reads as a spider at fight size.',
  sound:'Two moments: a web strung between two walls, and a bite (its own touch or a web stinging the rival).',
  sounds:[
    {name:'rw_web',when:'It strings a web between two walls',want:'a taut thread pulled tight and plucked: a short dry stretch-and-twang, like a fishing line or a bowstring, quiet'},
    {name:'rw_spider_bite',when:'It bites, or one of its webs stings the rival',want:'a quick wet bite: small fangs sinking in, short, not a goo splat'}],
  needs:[],
  weak:'A slowed rival is still shown with the game\'s own ice spikes (the mark every slow has), not with silk: that drawing is not in this pack. At the higher rungs the game\'s own Spider wins about 45%; its damage there is raised a little here (the long dials).'
};

// ----- Bramble -----
// Rules and sounds are exactly the game's (its row and behaviour are not replaced). Only its drawing is, below.
REWORK.bramble={
  idea:'',
  mech:'',
  look:'The same thorn pictures, grown thicker: each thorn on a wall is a briar with a shorter shoot leaning out from each side of its root and hooked prickles where it leaves the wall, in a deeper green; the thorns on its own rim are larger and more of them. A spent briar withers grey as before.',
  sound:'',
  sounds:[
    {name:'thorn',when:'A thorn on a wall pricks the rival (kept: the sound was marked 8)',want:'kept as it is'}],
  needs:[],
  weak:'The side shoots are decoration inside the reach the rules already give a thorn; they do not hurt on their own.'
};

// ----- Berserker -----
// As before it hits harder and swings faster the closer it is to losing (the row's `rage`, which the match reads). The
// polish: the axe is a little longer, and its swing quickens more steeply still (at a third of its health it is going
// round twice as fast as at the start), so the rage is something the axe is seen to do.
FIGHTERS.fury={...FIGHTERS.fury,dmg:12.67,long:0.031,long3:-0.002,arms:[{a:0,l:33,head:5.8,hs:[.8,-.31,.8,.31]}],
  desc:'The closer it is to losing, the faster and harder its axe swings.',sfx:{hit:'rw_axe',shot:''}};
BEHAVE.fury={
  tick(f){
    const lost=1-Math.max(0,f.hp)/f.max;
    f.s.rage=lost;
    f.ang+=f.spin*f.spdMul*(f.slowT>0?.6:1)*lost*.6*f.dir*DT;      // on top of the match's own quickening (0.8 of what is lost)
  }};
REWORK.fury={
  idea:'',
  mech:'The same idea, made plainer to see: its axe is a little longer, and as its health falls the axe swings much faster than before (twice as fast by the time it is down to a third) as well as harder.',
  look:'The axe is a tenth longer and its steel a shade darker, so it holds its own beside the Knight\'s sword and the Ogre\'s club. As its health falls the axe head heats to red and sheds embers; the embers no longer come off the ball.',
  sound:'One moment: the axe lands.',
  sounds:[
    {name:'rw_axe',when:'Its axe hits the rival',want:'a heavy two-handed axe biting in: a thick chop with weight behind it, wood-and-steel, not a thin sword slash'}],
  needs:[],
  weak:'At full health nothing sets it apart from any axeman; the rage only shows once it has lost a third of its health or so.'
};

// ----- Painter -----
// It paints the floor as before (the same squares, the same healing: it always stands on its own paint). The polish:
// its paint burns the rival twice a second at most (it was four times, in small numbers), so each burn is a blow you can
// see and hear; what it heals is shown on it as a number once a second; and each new stroke (a turn off a wall) is heard.
FIGHTERS.painter={...FIGHTERS.painter,dmg:3.58,long:-0.05,long3:-0.075,cd:.5,
  desc:'Paints the floor as it goes. Its wet paint heals it and burns the rival.',sfx:{hit:'rw_paint_burn',shot:''}};
BEHAVE.painter={
  init(f){const S=f.s;S.heal=0;S.ht=0;S.on=0;S.last=-9;S.burns=0;S.healed=0},
  bounce(f,m,x,y){if(m.t-f.s.last>1.5){f.s.last=m.t;rg1snd(m,f,'rw_brush',.5)}},
  tick(f,e,m,rage){
    const D=FIGHTERS.painter,P=m.paint,w=f.sig,S=f.s;
    const cx=Math.min(GP-1,Math.max(0,(f.x/PC)|0)),cy=Math.min(GP-1,Math.max(0,(f.y/PC)|0));
    for(let y=Math.max(0,cy-w);y<=Math.min(GP-1,cy+w);y++)for(let x=Math.max(0,cx-w);x<=Math.min(GP-1,cx+w);x++){const k=y*GP+x;if(!(x===cx&&y===cy&&P[k]===1-f.i))P[k]=f.i}
    const h=Math.max(0,Math.min(f.max-f.hp,f.max*.015/m.len*DT));      // (the same share of its health over a long fight as over a short one)
    f.hp+=h;S.heal+=h;S.ht+=DT;
    if(S.ht>=1.5){S.ht=0;if(S.heal>=1){S.healed+=S.heal;m.events.push({k:'heal',x:f.x,y:f.y,dmg:S.heal,i:f.i})}S.heal=0}
    const c=Math.min(GP-1,Math.max(0,(e.y/PC)|0))*GP+Math.min(GP-1,Math.max(0,(e.x/PC)|0));
    S.on=P[c]===f.i&&!e.gone?1:0;
    if(S.on&&f.cd<=0){
      P[c]=-1;f.cd=D.cd;S.burns++;S.hot=m.t;
      m.events.push({k:'fx',n:'splash',x:e.x,y:e.y+e.r*.5,num:7,i:f.i});
      m.hurt(e,D.dmg*f.dmgMul*rage,f);
    }
  }};
REWORK.painter={
  idea:'',
  mech:'It paints and heals as before. Its paint now burns the rival in fewer, bigger bites (twice a second at most, where it was four small ones), and the health it gets back from its paint shows on it as a number each second.',
  look:'The paint is a thick, opaque, wet coat with an uneven blobbed edge, a dark lip where it stands off the floor, brush marks and wet lights, laid over the thin stain the game draws. A rival standing in it has paint splashed up its sides. The Painter shows what it heals as a number every second and a half.',
  sound:'Two moments: a new stroke of the brush as it turns off a wall, and its paint burning the rival.',
  sounds:[
    {name:'rw_brush',when:'It turns off a wall and starts a new stroke of paint',want:'a broad wet brush dragged across a rough floor: one short thick swipe'},
    {name:'rw_paint_burn',when:'Its paint splashes up and burns the rival',want:'a wet splat of thick paint with a faint hiss, short, soft enough to hear twice a second'}],
  needs:[],
  weak:'With its own upgrade three times the paint covers nearly the whole floor. The paint is the Painter\'s own colour, so the Painter is harder to pick out on it than on bare floor.'
};

// ---------- art ----------
// The three new emblems (game-icons.net, CC BY 3.0: each needs its row in credits.html): the Valkyrie's winged helm is
// "elf-helmet" by Kier Heyl, the Pyromancer's figure in flames "fire-silhouette" by Lorc, the Yeti "sasquatch" by Delapouite.
const RG1_EM_MAGNET={n:'elf-helmet',by:'kier-heyl',k:0.993,x:0,y:0,d:'M107.3 26c-4.146 0-8.6 22.976-13.214 42.934l32.187 100.97l-39.052-69.726c-2.932 14.342-5.414 28.62-7.002 42.771l43.176 58.246l-44.838-36.824c-.435 11.08-.15 22.056 1.078 32.897l45.515 36.597l-40.89-13.285c2.558 9.025 5.94 18.077 9.812 27.049l40.819 26.943l-30.065-4.312c13.83 26.954 29.823 52.218 38.697 72.506c2.565 5.13 8.023 16.754 10.926 28.168c3.89 15.695-4.529 35.939-21.271 38.322c12.285-14.291 13.245-23.507 11.02-32.535c-13.242-.192-19.112 15.916-19.112 15.916s-12.527 23.473 15.717 59.369s67.176 33.974 67.176 33.974s-2.243-55.044-1.036-79.96c1.22-25.165 8.354-69.758 8.354-69.758s-19.998.093-42.443-15.8c-28.167-19.942-17.51-32.621-24.663-51.077c-14.417-37.201-4.68-95.143-4.68-95.143s-10.858-42.59-17.85-72.822C119.864 76.366 110.398 26 107.3 26m297.4 0c-3.099 0-12.565 50.366-18.36 75.42c-6.993 30.232-17.852 72.822-17.852 72.822s9.738 57.942-4.68 95.143c-7.152 18.456 3.505 31.135-24.662 51.078c-22.445 15.892-42.443 15.8-42.443 15.8s7.134 44.592 8.354 69.757c1.207 24.916-1.036 79.962-1.036 79.962s38.932 1.92 67.176-33.976s15.717-59.37 15.717-59.37s-5.87-16.107-19.111-15.915c-2.226 9.028-1.266 18.246 11.02 32.537c-16.743-2.383-25.162-22.629-21.272-38.324c2.903-11.414 8.361-23.037 10.926-28.168c8.874-20.288 24.868-45.552 38.699-72.506l-30.067 4.312l40.819-26.943c3.872-8.972 7.254-18.024 9.812-27.049l-40.89 13.285l45.515-36.597c1.228-10.84 1.513-21.817 1.078-32.897l-44.838 36.824l43.176-58.246c-1.588-14.15-4.07-28.429-7.002-42.771l-39.052 69.726l32.187-100.968C413.3 48.978 408.846 26 404.7 26m-148.702.463c-19.388 0-64.1 45.402-88.344 75.728c-7.017 8.779-15.795 29.823-15.795 29.823l9.194 37.289s-1.154 8.452-2.604 30.49c-1.091 16.591-1.054 32.803-1.054 32.803l52.677-16.893c4.003-22.545 11.506-52.087 20.246-77.21c7.007-20.141 25.68-58.575 25.68-58.575s19.2 36.655 26.072 56.107c9.115 25.801 15.807 57.482 19.856 79.678l52.678 16.893s.036-16.212-1.055-32.803c-1.45-22.038-2.604-30.49-2.604-30.49l9.194-37.29s-6.09-19.371-12.035-27.349c-24.096-32.334-72.718-78.201-92.106-78.201m.002 77.09s-10.719 28.18-15.37 50.697c-4.299 20.818-11.898 66.635-11.898 66.635s11.983 11.928 5.682 18.256s-17.043-5.705-17.043-5.705l-56.435 17.128l3.337 13.217l53.098 19.854s10.656-12.118 17.043-5.703c6.388 6.414-5.682 23.959-5.682 23.959s3.879 16.06 5.995 24.045c3.45 13.022 10.927 38.908 10.927 38.908l10.344 2.867l10.346-2.867s6.8-24.203 10.047-36.346c2.366-8.85 6.875-26.607 6.875-26.607s-12.07-17.545-5.682-23.96s17.043 5.704 17.043 5.704l53.098-19.854l3.337-13.217l-56.435-17.128s-10.742 12.033-17.043 5.705s5.682-18.256 5.682-18.256s-7.547-42.316-11.897-65.81C267.12 132.121 256 103.552 256 103.552zm0 136.369c5.02 0 9.088 8.172 9.088 18.254c0 10.081-4.068 18.256-9.088 18.256s-9.09-8.175-9.09-18.256c0-10.082 4.07-18.254 9.09-18.254'};
const RG1_EM_COMET={n:'fire-silhouette',by:'lorc',k:0.957,x:-0.011,y:0.002,d:'M272.95 16.707c-151.29 47.714 57.322 110.88-26.536 131.344C190.7 161.648 137.3 96.283 192.947 45.313c-90.766 32.524-66.292 89.67-12.396 113.25c34.31 15.01 31.884 61.38 8.643 64.637c46.37-54.285-116.637-44.737-86.03-147.47c-126.44 158.063 132.535 163.37 51.6 273.194c16.4-51.26-51.074-33.42-65.52-77.88c-48.557 115.975 86.87 96.047 107.81 222.95h36.394l-7.375-108.703H196.93c0-49.724 3.178-108.336 45.2-116.245c-7.75-9.352-12.786-24.51-12.786-39.207c0-26.536 15.774-48.523 35.98-51.15h.002c1.348-.17 2.78 0 4.164 0c22.13 0 40.145 22.846 40.145 51.15c0 14.334-4.772 29.304-12.192 38.613c45.905 7.12 44.903 66.976 44.903 116.84H314.69l-6.524 108.704h36.752c14.29-138.24 137.056-121.245 77.576-235.742c9.728 46.034-32.646 93.67-53.514 52.13c-19.04-37.903 125.515-105.092 70.21-215.175c4.588 81.484-114.155 120.303-118.663 65.824c52.768 23.022 73.61-45.905 30.02-71.985c-40.69-24.346-116.444-36.76-77.596-72.338zm69.488 20.635c44.895 15.685 63.888 78.675 48.73 110.674c18.238-3.568 70.807-106.98-48.73-110.674'};
const RG1_EM_SNOW={n:'sasquatch',by:'delapouite',k:0.981,x:0,y:0,d:'M295.4 23.11c-13-.12-31.5 7.46-46 16.61c5.7-1.09 11.7-2.58 17.7-3.99c-20.7 15.94-15.9 37.95-35.7 52.53c-32.2-2.67-50.5 8.75-72.1 23.44c11.3-2.4 24.8-5.2 32.5-.8c-10 3.7-36.1 14.7-45.5 22.7c6.9-1 23.5-3.8 28.3-3.6c-28.5 17.5-38.2 45.4-54.2 72c-.7-3.9-4.8-15.9-7-20.6c-5.3 19.8-4.4 39.5-15.08 57.1c-11.37 14.4-29.01 21.7-56.59 17.4c4.98 14.4 5.24 28.8 60.07 22.3l93.7-83.8c-8.4 35-30.7 78.7-22 113.1c-2.3 9.3-6.1 18.7-11.4 27.6c6.6-2.7 12.9-6.4 17.5-10.8c5.6 13 12.9 25.3 17.3 38.8c-31.1 17.7-64.4 22.8-90.9 42.6c8.1-1.5 16.6-3.5 23.8-3.5c-12.3 11.4-20.8 25.9-34.99 52.7l105.49 27.9s1.4-19.9-4.6-27.2c-9.3-11.5-42-18.2-42-18.2c12.5-16.8 30.6-21 55.1-31c-.5 5.2-5.6 11.6-9 17.6c20.9-5.9 32.8-7.8 42-26l24.2-68.1c65.2 19.6 66.4 108.1 46.7 150l124.1 9s6.8-23.6-.5-30.8c-16-16-67.7-1-67.7-1l6.6-36.3c2.9 1 7.1 1.8 14 2.6c-10.8-14.4-16.8-19.1-19.8-36.1c6.4 5.1 13.9 8.4 24.2 7.7c-23.1-24.9-30-40-35.3-70.1l-58.4-84.1l9.5-37.3c23.9 14.9 40.7 31.3 63 41.4c-7.1-9.7-9-10.9-8.6-17.9c19 6.8 38.4 24.3 58 18.2c23.8-7.5 30.2-4.3 48 13.2c-.3-19.9 5.8-18.6-18.1-37.6c-11.9-9.2-33.9-19.9-55.4-30.4c-10.9-9.6-18.7-19.4-23-32.3c.1 7.6-1.2 14.6 1.3 21.6c-11.5-5.9-21.7-11.5-28.6-16.6c-13.1-9.7-10.1-27.8-14.4-47.3c1.6-10.7 3-19.18 5.3-29.04c5.2 4.71 5.9 10.01 9.4 20.24c3.9-16.95-1.1-33.3-4.2-47.92c1.9-32.41-24.8-35.72-46.7-35.97m2.9 24.12c14.3 5.84 21.5 8.24 33.3 9.13L320.3 113c-12.1-8-20.4-12.2-38.1-10.7c9.7-17.76 13.8-37.17 16.1-55.07'};
const RG1_WAS_BRAMBLE=LOOKS.bramble||{};
// The fighter itself (its ball of painted stone and its emblem) is drawn by the game. What is here is what each one
// carries and leaves in the arena: model pictures through ART, small balls of the same stone, the game's own fire
// (FX.flame), and a few made things drawn flat and hard-edged with the arena's lamp (top left) on them. Nothing glows,
// nothing is dotted, no ring marks a reach. Everything draws with g, the current context, and nothing here writes to a
// fighter or the match while a fight is on (the rest hooks run only after it is decided).
let rg1ready=false;
function rg1setup(){
  if(rg1ready)return true;
  if(typeof ART==='undefined'||!ART||!ART.ok)return false;
  rg1ready=true;
  if(ART.HELD&&!ART.HELD.magnet)ART.HELD.magnet='spear';      // the Valkyrie's spear (the Magnet carried nothing)
  // this pack's own pictures (baked with tools/bake from CC0 models: see reports/rework/g1-notes.md)
  if(ART.register){ART.register('rg1shield',[110,102,96,57.6,8]);ART.register('rg1torch',[194,74]);ART.register('rg1grave',[110,112,96,57.6,8])}
  if(ART.use){ART.use('magnet',['spear','rg1shield']);ART.use('comet',['rg1torch']);ART.use('necro',['rg1grave']);ART.use('fury',['axe2']);ART.use('spider',['sleg']);ART.use('bramble',['bramble','thorn2'])}
  return true;
}
if(typeof window!=='undefined'&&window&&typeof window.addEventListener==='function')window.addEventListener('load',rg1setup);
rg1setup();
const RG1_TAU=6.2832,RG1_SX=1.2,RG1_SY=1.5;               // a full turn; the way shadows fall (the lamp is top left)
const rg1now=()=>typeof NOW==='number'?NOW:0;
const rg1pic=name=>rg1setup()?ART.strip(name):null;
const rg1foe=(f,m)=>{const e=m&&m.f?m.f[1-f.i]:null;return e&&e.hp>0&&!e.gone?e:null};
const rg1hash=(a,b)=>{let h=(Math.imul(a|0,374761393)+Math.imul(b|0,668265263))|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
// a picture set into the ball's side like an arm's weapon: an = the way it points, len = how far it reaches past the rim
function rg1held(f,name,an,len,o){
  const T=rg1pic(name);if(!T)return false;
  const a=g.globalAlpha,c=Math.cos(an),s=Math.sin(an);
  if(o)ART.drawAt(g,T,f.x+c*f.r*.9,f.y+s*f.r*.9,an,len+f.r*.1,a,Object.assign({cut:f,lift:f.r*.5},o));
  else ART.drawHeld(g,f.x,f.y,f.r,T,an,len,a,0);
  resetInk(a);return true;
}
// a picture placed anywhere: (x,y) is where the model's origin goes, len the arena length of one model unit
function rg1loose(name,x,y,an,len,o){const T=rg1pic(name);if(!T)return false;const a=g.globalAlpha;ART.drawAt(g,T,x,y,an,len,a,o);resetInk(a);return true}
// a small ball of the fighters' own painted stone, standing still
function rg1ball(key,col,x,y,r,floor){
  if(!rg1setup()||typeof PX!=='number')return false;
  try{const pic=ART.ball(key,col,ART.size(r*2*PX));if(!pic)return false;const a=g.globalAlpha;ART.drawBall(g,pic,x,y,r,a,false,floor!==false);resetInk(a);return true}catch(err){return false}
}
// the same, rolling as it moves (q is the thing it stands for: its roll is remembered against it)
const RG1_ROLL=typeof WeakMap!=='undefined'?new WeakMap():null;
function rg1roll(q,key,col,x,y,r){
  if(!rg1setup()||typeof PX!=='number'||!RG1_ROLL)return false;
  try{
    let P=RG1_ROLL.get(q);if(!P){P={key};RG1_ROLL.set(q,P)}
    const pic=ART.rolling(P,col,ART.size(r*2*PX),x,y,r);if(!pic)return false;
    const a=g.globalAlpha;ART.drawBall(g,pic,x,y,r,a,false,true);resetInk(a);return true;
  }catch(err){return false}
}
function rg1plain(x,y,r,col){g.fillStyle='#090b0d';g.beginPath();g.arc(x,y,r,0,RG1_TAU);g.fill();g.fillStyle=col;g.beginPath();g.arc(x,y,r*.84,0,RG1_TAU);g.fill()}
// this pack's own minions of fighter f, put away after a fight (a few at a time for the winner)
function rg1dismiss(f,m,kind,won,t){
  for(let i=m.minions.length-1;i>=0;i--){
    const q=m.minions[i];if(q.own!==f.i||q.kind!==kind)continue;
    if(!won||t>.5||rg1hash(i,7)<.12){m.events.push({k:'fx',n:'shards',x:q.x,y:q.y,num:4,col:q.col,lo:30,hi:90,i:f.i});m.minions.splice(i,1)}
  }
}

// ----- Clockmaker: its look is the game's, untouched. Only what belonged to the freeze is gone (the light it streamed
// at its rival before one), and after a fight a strike under way is let go: the hands draw back to their own lengths.
LOOKS.clock={...LOOKS.clock,
  amb(){},
  rest(f){
    const S=f.s,M=f.arms[0],H=f.arms[1];if(!S||!S.l||!M||!H)return;
    if(S.lash>0){S.lash=0;const th=f.ang*H.rate+H.a;H.rate=.4;H.a=th-f.ang*.4;M.dmg=S.d[0];H.dmg=S.d[1]}
    M.l+=(S.l[0]-M.l)*.25;H.l+=(S.l[1]-H.l)*.25;
  }};

// ----- Ghost: the pale ball as it was, without the haze round it; two iron chains with a weight on the end of each -----
// One chain: its links lie along the line through its points, flat and on edge by turns, dark iron with the lamp on
// their upper left, and they throw a shadow on the floor. The last point carries the weight: a small iron ball.
function rg1chain(P,L){
  const n=P.length-1,per=Math.max(2,Math.round(2*L)),K=[];
  for(let j=1;j<=n;j++){
    const a=P[j-1],b=P[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,an=Math.atan2(dy,dx),ll=d/per;
    for(let i=0;i<per;i++){const t=(i+.5)/per;K.push([a.x+dx*t,a.y+dy*t,an,ll,(j*per+i)%2])}
  }
  const pass=(ox,oy,col,wFlat,wEdge)=>{
    g.strokeStyle=col;g.lineCap='round';
    g.lineWidth=wFlat;g.beginPath();
    for(const k of K)if(!k[4]){g.moveTo(k[0]+ox+Math.cos(k[2])*k[3]*.82,k[1]+oy+Math.sin(k[2])*k[3]*.82);g.ellipse(k[0]+ox,k[1]+oy,k[3]*.82,2.7,k[2],0,RG1_TAU)}
    g.stroke();
    g.lineWidth=wEdge;g.beginPath();
    for(const k of K)if(k[4]){const c=Math.cos(k[2])*k[3]*.8,s=Math.sin(k[2])*k[3]*.8;g.moveTo(k[0]+ox-c,k[1]+oy-s);g.lineTo(k[0]+ox+c,k[1]+oy+s)}
    g.stroke();
  };
  const a=g.globalAlpha;
  g.globalAlpha=a*.4;pass(RG1_SX,RG1_SY,'#000000',2.6,3.4);
  g.globalAlpha=a;pass(0,0,'#0c0e10',3,3.9);pass(0,0,'#7c858d',1.7,2.5);pass(-.4,-.45,'#d5dbe0',.55,.8);
  const w=P[n];
  if(!rg1ball('rg1iron','#6a7078',w.x,w.y,5.2,true)){rg1plain(w.x,w.y,5.2,'#6a7078')}
  resetInk(a);
}
LOOKS.ghost={...LOOKS.ghost,
  back(){},amb(){},
  under(f){const S=f.s;if(!S||!S.c)return;for(const C of S.c)rg1chain(C.P,S.len||1)},
  // after a fight the chains go on trailing behind it (nothing reads them any more: this is the same motion, with no rival and no wail)
  rest(f,m,won){
    const S=f.s;if(!S||!S.c||!won)return;
    S.wail=0;S.len+=(1-S.len)*.2;
    const back=Math.atan2(-(f.vy+(f.ky||0)),-(f.vx+(f.kx||0))),link=RG1_LINK*S.len,n=S.n;
    for(let k=0;k<2;k++){
      const C=S.c[k],P=C.P;
      C.an+=rg1turn(rg1wrap(back+(k?-.75:.75)-C.an),7*DT);
      const ax=f.x+Math.cos(C.an)*f.r,ay=f.y+Math.sin(C.an)*f.r;
      for(let j=1;j<=n;j++){const p=P[j],vx=(p.x-p.px)*.985,vy=(p.y-p.py)*.985;p.px=p.x;p.py=p.y;p.x+=vx;p.y+=vy}
      for(let it=0;it<4;it++){
        P[0].x=ax;P[0].y=ay;
        for(let j=1;j<=n;j++){
          const a=P[j-1],b=P[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.sqrt(dx*dx+dy*dy)||.001,ex=(d-link)/d;
          if(j===1){b.x-=dx*ex;b.y-=dy*ex}else{const wb=j===n?.25:.5;a.x+=dx*ex*(1-wb);a.y+=dy*ex*(1-wb);b.x-=dx*ex*wb;b.y-=dy*ex*wb}
        }
        for(let j=1;j<=n;j++){const p=P[j],dx=p.x-f.x,dy=p.y-f.y,d=Math.sqrt(dx*dx+dy*dy)||.001;if(d<f.r+1.5){p.x=f.x+dx/d*(f.r+1.5);p.y=f.y+dy/d*(f.r+1.5)}p.x=rg1clamp(p.x,2);p.y=rg1clamp(p.y,2)}
      }
    }
  }};

// ----- Duplicator: a clean ball (the glints that winked on its rim are gone) and its doubles -----
// A double is the fighter again, small: the same painted ball with the same emblem, rolling as it runs. It comes out
// from under the Duplicator, so for its first quarter second it is drawn growing from nothing.
if(typeof MINION_LOOKS!=='undefined'){
  MINION_LOOKS.rg1dbl=function(q,t){
    const o=typeof MATCH!=='undefined'&&MATCH&&MATCH.f?MATCH.f[q.own]:null,col=o&&o.col||q.col,k=q.born===undefined?1:rg1ease((t-q.born)/.25),r=q.r*(.35+.65*k),a=g.globalAlpha;
    if(!rg1roll(q,o?o.key:'mirror',col,q.x,q.y,r))smallMedal(q.x,q.y,r,col,GOLD,GOLD_LO);
    resetInk(a);
  };
  // a skeleton: a little ball in its master's colour with a skull on it (the skull the game's raised minions wear), climbing out of its stone
  MINION_LOOKS.rg1skel=function(q,t){
    const o=typeof MATCH!=='undefined'&&MATCH&&MATCH.f?MATCH.f[q.own]:null,col=q.col||o&&o.col||'#6fd3a0',k=q.born===undefined?1:rg1ease((t-q.born)/.4),r=q.r*(.3+.7*k),a=g.globalAlpha;
    if(!rg1roll(q,'skull',col,q.x,q.y,r))smallMedal(q.x,q.y,r,col,GOLD,GOLD_LO);
    resetInk(a);
  };
}
LOOKS.mirror={...LOOKS.mirror,
  over(){},amb(){},
  rest(f,m,won,t){rg1dismiss(f,m,'rg1dbl',won,t)}};

// ----- Necromancer: the scythe as it was; gravestones; no haze round the ball -----
// A gravestone is a model picture (rg1grave: "Gravestone" by Kay Lousberg), standing on the floor facing us, lit from
// the top left, its shadow thrown down and right, a little turned earth at its foot. It rises out of the floor when it
// is planted (age), rocks when it is knocked or gives up a skeleton (shake), and every knock it has taken is a crack
// across it (hp: 3, 2, 1), with the chips lying at its foot.
function rg1stone(q,col){
  const up=rg1ease(q.age/.35),rock=q.shake>0?Math.sin(q.shake*55)*.08*Math.min(1,q.shake/.2):0,L=19,h=L*1.08,x=q.x,y=q.y+8,a=g.globalAlpha,hurt=3-q.hp;
  g.fillStyle='#231d17';g.beginPath();g.ellipse(x,y+.4,L*.62,3,0,0,RG1_TAU);g.fill();
  g.fillStyle='#3b3128';for(let k=0;k<6;k++){const hx=rg1hash(k,(q.x*7+q.y)|0);g.beginPath();g.arc(x-L*.6+hx*L*1.2,y+.4+((k*37)%5-2)*.55,1+hx,0,RG1_TAU);g.fill()}
  g.save();
  g.beginPath();g.rect(x-40,y-60,90,60.6);g.clip();          // it stands in the floor: nothing of it shows below the ground line
  const cy=y-h*.5+h*(1-up);
  if(!rg1loose('rg1grave',x,cy,rock,L,{lift:4,tint:'#c9c6bd'})){
    g.fillStyle=lin(g,x-8,0,x+8,0,[0,'#c4c0b4',.45,'#9d988c',1,'#6c675d']);g.strokeStyle='#0b0c0d';g.lineWidth=.7;g.beginPath();g.moveTo(x-8,cy+h*.5);g.lineTo(x-8,cy-h*.5+8);g.arc(x,cy-h*.5+8,8,Math.PI,0);g.lineTo(x+8,cy+h*.5);g.closePath();g.fill();g.stroke();
  }
  if(hurt>0){
    g.translate(x,cy);g.rotate(rock);
    const k=L/19;
    g.strokeStyle='#14110d';g.lineWidth=1.25;g.lineJoin='miter';g.lineCap='round';g.beginPath();
    g.moveTo(3.2*k,-9.6*k);g.lineTo(1.2*k,-4.6*k);g.lineTo(3.4*k,-1.6*k);g.lineTo(-.6*k,2.6*k);g.lineTo(.8*k,5*k);
    if(hurt>1){g.moveTo(-6.2*k,3.4*k);g.lineTo(-3.4*k,1.6*k);g.lineTo(-1.6*k,4.6*k);g.lineTo(2.4*k,3.6*k);g.lineTo(3.6*k,6.6*k);g.lineTo(6.6*k,5.6*k);g.moveTo(-.6*k,2.6*k);g.lineTo(-3.8*k,-2.4*k);g.lineTo(-5.6*k,-4.4*k)}
    g.stroke();
    g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=.45;g.beginPath();g.moveTo(3.9*k,-9.4*k);g.lineTo(1.9*k,-4.6*k);g.lineTo(4.1*k,-1.6*k);g.stroke();
  }
  g.restore();
  if(hurt>0){                                              // what has been knocked off it
    g.fillStyle='#a9a69d';g.strokeStyle='#0b0c0d';g.lineWidth=.5;
    for(let k=0;k<hurt*3;k++){const h1=rg1hash(k,(q.x*3+q.y*5)|0),h2=rg1hash((q.x+q.y)|0,k+11),px=x-L*.7+h1*L*1.4,py=y+1.5+h2*3.4,r=1+h2*1.5;g.beginPath();g.moveTo(px-r,py);g.lineTo(px-r*.2,py-r);g.lineTo(px+r,py-r*.2);g.lineTo(px+r*.5,py+r*.8);g.closePath();g.fill();g.stroke()}
  }
  resetInk(a);
}
LOOKS.necro={...LOOKS.necro,
  amb(){},
  under(f){const S=f.s;if(!S||!S.g)return;const G=S.g.slice().sort((a,b)=>a.y-b.y);for(const q of G)rg1stone(q,f.col)},
  rest(f,m,won,t){
    rg1dismiss(f,m,'rg1skel',won,t);
    const G=f.s&&f.s.g;if(!G||!G.length)return;
    if(!won||t>.45){G.length=0;return}
    for(const q of G)q.age=Math.min(q.age,.35*(1-t/.45));      // they sink back into the floor
  }};

// ----- Valkyrie: a winged helm on the ball, a spear (set into her side by the game, as every held weapon is), and a
// round shield on her other arm, or in the air -----
if(typeof EMBLEMS!=='undefined')EMBLEMS.magnet=RG1_EM_MAGNET;
function rg1shield(x,y,rot,size,lift){
  const a=g.globalAlpha;
  if(!rg1loose('rg1shield',x,y,rot,size,{lift:lift})){rg1plain(x,y,size*.5,'#b98a5a')}
  resetInk(a);
}
LOOKS.magnet={
  crest(fg,bg){g.beginPath();g.moveTo(0,-.6);g.lineTo(.42,-.1);g.lineTo(.3,.56);g.lineTo(-.3,.56);g.lineTo(-.42,-.1);g.closePath();g.fill()},
  over(f,m){
    const S=f.s;if(!S||!S.home)return;
    // on the arm her rival is on; drawn back behind her for the third of a second before a throw
    const u=S.wind>0?1-S.wind/.35:0,an=S.sh-1.5*rg1ease(u/.75)*(1-rg1ease((u-.8)/.2)),d=f.r*.92+1.5*rg1ease(u/.75);
    rg1shield(f.x+Math.cos(an)*d,f.y+Math.sin(an)*d,an+1.5708,20,3);
  },
  top(f,m){const B=f.s&&f.s.b;if(B)rg1shield(B.x,B.y,B.rot,20,6)},
  rest(f,m,won,t){
    const S=f.s,B=S&&S.b;if(!B)return;
    if(!won){S.b=null;return}
    const dx=f.x-B.x,dy=f.y-B.y,d=Math.hypot(dx,dy)||1;      // it comes home
    if(d<f.r+12||t>1.2){S.b=null;S.home=1;S.wind=0;return}
    B.x+=dx/d*340*DT;B.y+=dy/d*340*DT;B.rot+=14*DT;
  }};

// ----- Pyromancer: a figure in flames on the ball; a staff with fire at its head; walls of the game's own fire -----
if(typeof EMBLEMS!=='undefined')EMBLEMS.comet=RG1_EM_COMET;
const rg1fire=(x,y,r,ph,rot)=>typeof FX!=='undefined'&&FX.flame?FX.flame(g,x,y,r,ph,rot):false;
// where his staff points: at rest it is carried to one side of where he last cast; he swings it back for the
// wind-up, brings it through as the fire runs out, and lets it come back to rest
function rg1staffAt(f,m){
  const S=f.s;let off=.9;
  if(S.wind>0)off=.9+1.3*rg1ease(1-S.wind/.45);
  else if(S.sw>0)off=2.2-2.8*rg1ease(1-S.sw/.3);
  else if(S.ct!==undefined){off=-.6+1.5*rg1ease((m.t+(m.afterT||0)-S.ct-.3)/.6)}
  return S.an+off;
}
LOOKS.comet={
  crest(fg,bg){g.beginPath();g.moveTo(0,-.7);g.quadraticCurveTo(.5,-.1,.34,.3);g.quadraticCurveTo(.2,.62,0,.62);g.quadraticCurveTo(-.5,.5,-.36,0);g.quadraticCurveTo(-.2,.1,-.14,-.2);g.quadraticCurveTo(-.2,-.5,0,-.7);g.fill()},
  under(f,m){
    const S=f.s;if(!S||!S.w)return;
    const life=S.life||3,t=m.t+(m.afterT||0),al=g.globalAlpha;
    for(const w of S.w){
      const a=Math.max(0,1-w.t/life),x2=w.x+w.ux*w.run,y2=w.y+w.uy*w.run;
      g.lineCap='round';g.strokeStyle='#17110e';g.globalAlpha=al*.55*Math.min(1,a*4);g.lineWidth=5;g.beginPath();g.moveTo(w.x,w.y);g.lineTo(x2,y2);g.stroke();      // the floor it scorches
      g.globalAlpha=al;
      if(!rg1fire(-9999,-9999,1,.5)){g.strokeStyle='#f6862a';g.lineWidth=4;g.globalAlpha=al*a;g.beginPath();g.moveTo(w.x,w.y);g.lineTo(x2,y2);g.stroke();g.globalAlpha=al;continue}
      const n=Math.max(1,Math.ceil(w.run/5)),front=w.run<w.L;
      for(let pass=0;pass<2;pass++)for(let k=0;k<=n;k++){
        const d=w.run*k/n,sd=(w.x*3.1+w.y*1.7)+k*2.7+pass*40,big=rg1hash(k,(w.x*13+w.y*7+pass)|0);
        const fresh=front?Math.max(0,1-(w.run-d)/60):0;      // the running front burns brightest
        const lick=.5+.5*Math.sin(t*(5+3*big)+sd),out=rg1ease((.28-a)/.28),r=(pass?7.5:12)*(1-.4*out)*(.78+.5*big)*(1+.3*fresh)*(.9+.2*lick);
        const ph=Math.min(.92,(pass?.17:.26)+.5*out+.1*big+.08*lick-.1*fresh);
        rg1fire(w.x+w.ux*d+Math.sin(sd*3.1)*2.2,w.y+w.uy*d-(pass?5:1.5)+Math.cos(sd*2.3)*2,r,ph,sd+Math.floor(t*3+big*5)*1.7);
      }
    }
    g.globalAlpha=al;
  },
  over(f,m){
    const S=f.s;if(!S||S.an===undefined)return;
    const an=rg1staffAt(f,m),L=33,hot=S.wind>0?rg1ease(1-S.wind/.45):S.sw>0?1:0,t=rg1now();
    rg1held(f,'rg1torch',an,L);
    const hx=f.x+Math.cos(an)*(f.r+L-4.5),hy=f.y+Math.sin(an)*(f.r+L-4.5);
    rg1fire(hx,hy-1.5,7+6*hot+.7*Math.sin(t*17),.24+.08*Math.sin(t*9),Math.floor(t*8)*1.9);
    rg1fire(hx,hy-3.6,4.4+3.4*hot,.16,Math.floor(t*11)*2.3+1);
  },
  top(f,m){
    const S=f.s,e=rg1foe(f,m);if(!S||!e)return;
    const age=m.t-S.hot;if(!(age>=0&&age<.5))return;        // the rival, alight for a moment after each burn
    const t=rg1now();
    for(let k=0;k<5;k++){const a=k*1.2566+2.1,d=e.r*(.35+.5*rg1hash(k,3));rg1fire(e.x+Math.cos(a)*d,e.y+Math.sin(a)*d*.8-age*10,(6.5-age*5)*(.8+.4*rg1hash(k,9)),.25+age*1.1,k*1.9+Math.floor(t*9))}
  },
  amb(f,e,m,dt){
    const W=f.s&&f.s.w;if(f.gone||!W||!W.length||typeof FX==='undefined')return;
    for(let n=FX.due(f.i,'rg1fire',5,dt);n>0;n--){const w=W[(Math.random()*W.length)|0],d=Math.random()*w.run;FX.embers(w.x+w.ux*d+(Math.random()-.5)*5,w.y+w.uy*d-3,1,Math.random()<.5?'#ffd54a':'#f0762a',{life:.5,lo:6,hi:22})}
  },
  rest(f,m,won){
    const S=f.s,W=S&&S.w;if(!W)return;
    S.wind=0;S.sw=0;
    if(!won){W.length=0;return}
    const life=S.life||3;
    for(let i=W.length-1;i>=0;i--){W[i].t+=DT*6;if(W[i].t>life)W.splice(i,1)}      // its fires burn out
  }};

// ----- Yeti: a sasquatch on the pale ball, and its snowball: a ball of white packed snow, rolling as it is pushed -----
if(typeof EMBLEMS!=='undefined')EMBLEMS.snow=RG1_EM_SNOW;
function rg1snowball(q,x,y,r){
  const a=g.globalAlpha;
  if(!rg1roll(q,'rg1snow','#f1f6fb',x,y,r)){g.fillStyle='rgba(0,0,0,.4)';g.beginPath();g.arc(x+RG1_SX,y+RG1_SY,r,0,RG1_TAU);g.fill();g.fillStyle='#f1f6fb';g.beginPath();g.arc(x,y,r,0,RG1_TAU);g.fill()}
  resetInk(a);
}
LOOKS.snow={
  crest(fg,bg){g.beginPath();g.arc(0,-.3,.26,0,RG1_TAU);g.fill();g.beginPath();g.ellipse(0,.2,.4,.44,0,0,RG1_TAU);g.fill()},
  over(f,m){
    const S=f.s;if(!S||!(S.br>0))return;
    const r=S.br,x=rg1clamp(f.x+Math.cos(S.an)*(f.r+r-1),r),y=rg1clamp(f.y+Math.sin(S.an)*(f.r+r-1),r);
    rg1snowball(S,x,y,r);
  },
  top(f,m){const B=f.s&&f.s.b;if(B)rg1snowball(B,B.x,B.y,B.r)},
  amb(f,e,m,dt){
    const S=f.s;if(f.gone||!S||!(S.br>6)||typeof FX==='undefined')return;
    for(let n=FX.due(f.i,'rg1snow',3,dt);n>0;n--){const a=Math.random()*RG1_TAU;FX.flakes(f.x+Math.cos(S.an)*(f.r+S.br)+Math.cos(a)*S.br,f.y+Math.sin(S.an)*(f.r+S.br)+Math.sin(a)*S.br,1)}
  },
  rest(f,m,won){
    const S=f.s;if(!S)return;
    if(S.b){const B=S.b;m.events.push({k:'fx',n:'flakes',x:rg1clamp(B.x,2),y:rg1clamp(B.y,2),num:10,jit:B.r*1.5,i:f.i});S.b=null}
    if(S.mode===1){S.mode=0;S.wind=0}
    if(won&&S.br>0)S.an+=rg1turn(rg1wrap(Math.atan2(f.vy,f.vx)-S.an),8*DT);
  }};

// ----- Spider: silk and legs -----
// A web is silk, not a dotted line: a taut band of three threads laced together with fine cross-threads, made fast to
// each wall with a little fan of anchor threads, and it throws a faint shadow on the floor. Its width is drawn inside
// what the rules take a web to be (a rival's whole ball crossing its middle line).
function rg1web(w,seed){
  const dx=w.x2-w.x1,dy=w.y2-w.y1,l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l,px=-uy,py=ux,a=g.globalAlpha,W=2.4;
  const strand=(o,lw,col,al)=>{g.globalAlpha=a*al;g.strokeStyle=col;g.lineWidth=lw;g.beginPath();g.moveTo(w.x1+px*o,w.y1+py*o);g.lineTo(w.x2+px*o,w.y2+py*o);g.stroke()};
  g.lineCap='round';g.lineJoin='round';
  g.globalAlpha=a*.3;g.strokeStyle='#000000';g.lineWidth=2.2;g.beginPath();g.moveTo(w.x1+RG1_SX,w.y1+RG1_SY);g.lineTo(w.x2+RG1_SX,w.y2+RG1_SY);g.stroke();
  // the lacing between the outer threads
  g.globalAlpha=a*.6;g.strokeStyle='#dfe7ee';g.lineWidth=.45;g.beginPath();
  const n=Math.max(2,Math.round(l/6.5));
  for(let k=0;k<=n;k++){const d=l*k/n,s=k%2?1:-1,jx=(rg1hash(k,seed)-.5)*2.4;g[k?'lineTo':'moveTo'](w.x1+ux*(d+jx)+px*W*s,w.y1+uy*(d+jx)+py*W*s)}
  g.stroke();
  strand(W,.55,'#e6edf3',.8);strand(-W,.55,'#e6edf3',.8);strand(0,1.15,'#ffffff',.97);
  // made fast to the walls
  g.globalAlpha=a*.75;g.strokeStyle='#eef3f7';g.lineWidth=.5;g.beginPath();
  for(const E of [[w.x1,w.y1,1],[w.x2,w.y2,-1]]){
    const bx=E[0]+ux*E[2]*11,by=E[1]+uy*E[2]*11;
    // the fan runs along the wall the end is on
    const onX=E[0]<1||E[0]>AW-1,tx=onX?0:1,ty=onX?1:0;
    for(let k=-2;k<=2;k++){if(!k)continue;g.moveTo(bx+px*W*(k>0?1:-1)*.6,by+py*W*(k>0?1:-1)*.6);g.lineTo(E[0]+tx*k*4.2,E[1]+ty*k*4.2)}
  }
  g.stroke();
  g.globalAlpha=a;
}
// Eight legs, four down each flank, set round the way it is going (which is followed at a walking pace, so a bounce
// turns it over a third of a second and never at once), stepping in two alternating sets with the distance it has
// covered. They are the game's leg model, drawn long enough to read as a spider at fight size.
const RG1_WALK=typeof WeakMap!=='undefined'?new WeakMap():null;
LOOKS.spider={...LOOKS.spider,
  under(f){
    const W=f.s&&f.s.webs;if(!W)return;
    const a=g.globalAlpha;
    for(const w of W)rg1web(w,(w.x1*7+w.y1*3+w.x2)|0);
    resetInk(a);
  },
  back(f){
    if(!RG1_WALK)return;
    let W=RG1_WALK.get(f);const h=Math.atan2(f.vy,f.vx);
    if(!W){W={x:f.x,y:f.y,d:0,h,t:rg1now()};RG1_WALK.set(f,W)}
    const step=Math.hypot(f.x-W.x,f.y-W.y),t=rg1now(),dt=Math.max(0,Math.min(.05,t-W.t));
    if(step<14)W.d+=step;W.x=f.x;W.y=f.y;W.t=t;
    W.h+=rg1turn(rg1wrap(h-W.h),9*dt);
    const r=f.r,ph=W.d*.11,al=g.globalAlpha,ok=!!rg1pic('sleg');
    for(let s=-1;s<2;s+=2)for(let k=0;k<4;k++){
      const set2=(k+(s>0?0:1))%2?Math.PI:0,sw=Math.sin(ph+set2),a=W.h+s*(.5+k*.68)+sw*.13*s,bend=s*(k<2?-.34:.34);
      const bx=f.x+Math.cos(a)*r*.82,by=f.y+Math.sin(a)*r*.82,rr=r+15.5+Math.cos(ph+set2)*1.2-(k===1||k===2?1.5:0),tx=f.x+Math.cos(a+bend)*rr,ty=f.y+Math.sin(a+bend)*rr;
      if(ok)rg1loose('sleg',bx,by,Math.atan2(ty-by,tx-bx),Math.hypot(tx-bx,ty-by),{flip:bend<0,lift:3.5,snap:true,wide:1.25});
      else{g.strokeStyle=EDGE;g.lineWidth=2.4;g.lineCap='round';g.beginPath();g.moveTo(bx,by);g.lineTo(tx,ty);g.stroke()}
    }
    resetInk(al);
  }};

// ----- Bramble: the same thorns from the same pictures, grown thicker and greener -----
// A thorn on a wall is a briar: the main thorn (as long as the rules have it), a shorter shoot leaning out from each
// side of its root, and hooked prickles where it leaves the wall. A spent one is the same briar, withered grey.
LOOKS.bramble={...LOOKS.bramble,
  under(f,m){
    const T=f.s&&f.s.thorns;if(!T)return;
    if(!rg1pic('bramble')||!rg1pic('thorn2')){const was=RG1_WAS_BRAMBLE.under;if(was)was.call(this,f,m);return}
    const al=g.globalAlpha;
    for(const t of T){
      const grow=Math.min(1,(m.t-t.born)/.25),dx=t.tx-t.x,dy=t.ty-t.y,l=Math.hypot(dx,dy)||1,an=Math.atan2(dy,dx),len=l*Math.max(.2,grow),flip=((t.x*7+t.y*13)|0)%2===0,dead=t.cd>0;
      const tint=dead?'#8a857b':'#b9dba4',px=-dy/l,py=dx/l;
      for(const s of [-1,1]){
        const sl=len*(.5+.12*rg1hash(t.x|0,(t.y|0)+s));
        rg1loose('bramble',t.x+px*s*3.4,t.y+py*s*3.4,an+s*.52,sl,{lift:2,snap:true,wide:1.5,flip:s>0,tint});
        rg1loose('thorn2',t.x+px*s*7.5+dx/l*1.5,t.y+py*s*7.5+dy/l*1.5,an+s*1.05,7.5*Math.max(.3,grow),{lift:1.5,snap:true,flip:s>0,tint:dead?'#8a857b':null});
      }
      rg1loose('bramble',t.x,t.y,an,len,{lift:2.5,snap:true,wide:Math.max(.6,Math.min(3,7.6*(.45+.55*grow)/(.25*len))),flip,tint});
    }
    resetInk(al);
  },
  back(f){
    if(!rg1pic('thorn2')){const was=RG1_WAS_BRAMBLE.back;if(was)was.call(this,f);return}
    const r=f.r,n=10,al=g.globalAlpha;
    for(let k=0;k<n;k++){const a=k/n*RG1_TAU+.3,b=r*.82;rg1loose('thorn2',f.x+Math.cos(a)*b,f.y+Math.sin(a)*b,a+(k%2?.18:-.18),r+7.2-b,{lift:3,snap:true,flip:k%2===1,wide:1.15})}
    resetInk(al);
  }};

// ----- Berserker: the rage is on the axe -----
// As its health falls the axe head heats: the same picture laid over itself in red, stronger the more it has lost,
// and embers come off the head (they used to come off the ball).
function rg1axeHead(f){const A=f.arms[0];if(!A||A.extra)return null;const an=f.ang*A.rate+A.a;return [an,f.x+Math.cos(an)*(f.r+A.l*.8),f.y+Math.sin(an)*(f.r+A.l*.8),A.l]}
LOOKS.fury={...LOOKS.fury,
  over(f){
    const q=Math.max(0,Math.min(1,(1-Math.max(0,f.hp)/f.max)*1.15)),H=rg1axeHead(f),T=rg1pic('axe2');
    if(!H||!T)return;
    const a=g.globalAlpha,c=Math.cos(H[0]),s=Math.sin(H[0]);
    ART.drawAt(g,T,f.x+c*f.r*.9,f.y+s*f.r*.9,H[0],H[3]+f.r*.1,a*.7,{cut:f,flat:true,tint:'#98a2ad'});      // the steel a shade darker than its picture
    if(q>.05)ART.drawAt(g,T,f.x+c*f.r*.9,f.y+s*f.r*.9,H[0],H[3]+f.r*.1,a*q,{cut:f,flat:true,tint:'#ff4a22'});
    resetInk(a);
  },
  amb(f,e,m,dt){
    const k=1-Math.max(0,f.hp)/f.max,H=rg1axeHead(f);if(k<.12||f.gone||!H||typeof FX==='undefined')return;
    for(let n=FX.due(f.i,'rg1fury',26*k,dt);n>0;n--){const w=(Math.random()-.5)*H[3]*.6;FX.embers(H[1]-Math.sin(H[0])*w,H[2]+Math.cos(H[0])*w,1,k>.6?'#ff5a3a':'#ff9a4a',{life:.4,lo:6,hi:26})}
  }};

// ----- Painter: thick wet paint -----
// The game washes its squares onto the flagstones as a thin stain. Over that stain this lays the paint itself: one
// thick, opaque coat whose edge is a run of uneven blobs (no square is ever seen), with a dark lower edge where it
// stands up off the floor, brush marks through it and wet lights along its upper left. A rival standing in it has
// it splashed up its sides.
function rg1paint(P,who,col){
  const a=g.globalAlpha,cells=[];
  for(let i=0;i<P.length;i++)if(P[i]===who)cells.push(i);
  if(!cells.length)return;
  const blob=(ox,oy,grow)=>{
    g.beginPath();
    for(const i of cells){
      const cx=i%GP,cy=(i/GP)|0,h1=rg1hash(cx,cy),h2=rg1hash(cy+31,cx),x=(cx+.5)*PC+(h1-.5)*3+ox,y=(cy+.5)*PC+(h2-.5)*3+oy,r=PC*(.74+.1*h1)+grow;
      g.moveTo(x+r,y);g.arc(x,y,r,0,RG1_TAU);
      // a run of smaller blobs out from an open side, so the edge is never straight
      const open=[cx>0&&P[i-1]===who,cx<GP-1&&P[i+1]===who,cy>0&&P[i-GP]===who,cy<GP-1&&P[i+GP]===who];
      for(let k=0;k<4;k++){
        if(open[k])continue;
        const hk=rg1hash(cx*4+k,cy*4+k),dx=k===0?-1:k===1?1:0,dy=k===2?-1:k===3?1:0,d=PC*.62+hk*5,sx=x+dx*d+dy*(hk-.5)*14,sy=y+dy*d+dx*(hk-.5)*14,sr=3.2+hk*3.6+grow;
        g.moveTo(sx+sr,sy);g.arc(sx,sy,sr,0,RG1_TAU);
        if(hk>.55){const tx=sx+dx*(sr+2.5+hk*4)+dy*3,ty=sy+dy*(sr+2.5+hk*4)+dx*3,tr=1.2+hk*1.4+grow*.5;g.moveTo(tx+tr,ty);g.arc(tx,ty,tr,0,RG1_TAU)}
      }
    }
  };
  g.globalAlpha=a*.5;g.fillStyle='#000000';blob(RG1_SX*.9,RG1_SY*.9,.6);g.fill();        // it stands up off the floor
  g.globalAlpha=a;g.fillStyle=shade(col,-.55);blob(.5,.7,.5);g.fill();
  g.fillStyle=shade(col,-.25);blob(0,0,0);g.fill();
  g.save();blob(0,0,-.6);g.clip();
  // brush marks: long soft strokes of a lighter and a darker tone through the coat
  g.lineCap='round';
  for(const i of cells){
    const cx=i%GP,cy=(i/GP)|0,h1=rg1hash(cx+5,cy+9),h2=rg1hash(cy+17,cx+3),x=(cx+.5)*PC,y=(cy+.5)*PC,an=-.5+(h1-.5)*.5;
    g.globalAlpha=a*.5;g.strokeStyle=h2>.5?shade(col,-.06):shade(col,-.38);g.lineWidth=1.6+h1*2.4;
    g.beginPath();g.moveTo(x-Math.cos(an)*11+(h2-.5)*8,y-Math.sin(an)*11+(h1-.5)*10);g.quadraticCurveTo(x+(h1-.5)*6,y+(h2-.5)*8,x+Math.cos(an)*11+(h2-.5)*8,y+Math.sin(an)*11+(h1-.5)*10);g.stroke();
  }
  // wet lights
  g.strokeStyle='#ffffff';
  for(const i of cells){
    const cx=i%GP,cy=(i/GP)|0,h1=rg1hash(cx+41,cy+2),h2=rg1hash(cy+7,cx+53);
    if(h1<.45)continue;
    const x=(cx+.5)*PC+(h2-.5)*10-3,y=(cy+.5)*PC+(h1-.5)*10-4;
    g.globalAlpha=a*(.35+.3*h2);g.lineWidth=.9+h2*.9;g.beginPath();g.moveTo(x-3-h2*3,y+1.4);g.quadraticCurveTo(x,y-1.6,x+3+h1*3,y-.6);g.stroke();
  }
  g.restore();
  // the lamp along its upper left edge
  g.globalAlpha=a;
  resetInk(a);
}
LOOKS.painter={...LOOKS.painter,
  under(f,m){if(m&&m.paint)rg1paint(m.paint,f.i,f.col)},
  top(f,m){
    const S=f.s,e=rg1foe(f,m);if(!S||!e||!S.on)return;
    // the rival is standing in it: paint up its sides
    const a=g.globalAlpha,t=rg1now();
    g.fillStyle=shade(f.col,-.25);
    for(let k=0;k<7;k++){
      const h=rg1hash(k,5),an=.5+k*.36+(h-.5)*.2,up=.5+.5*Math.sin(t*6+k*1.9),d=e.r*(.86+.1*h),x=e.x+Math.cos(an)*d,y=e.y+Math.sin(an)*d;
      g.globalAlpha=a*.95;g.beginPath();g.ellipse(x,y-up*2.2,1.6+h*1.8,2.4+h*2.6+up*1.5,an-1.5708,0,RG1_TAU);g.fill();
    }
    g.globalAlpha=a;resetInk(a);
  }};
