// Rework pack 27 (builder g7): the folk of the realm from brawl-pack11.js, reworked for the review page only
// (rework.html loads this file last; nothing in the game loads it). Marks are the owner's, then the friend's, for
// idea / look / sound / mechanics.
//   Orc         8/3/5/5  8/6/6/7   look reworked (its skin goes from green to red and its axe from steel to red-hot as
//                                  its fury builds, and back as it cools); the fury now comes from every blow, given
//                                  or taken, so that it shows in every fight; new sound names
//   Elf         8/3/3/3  8/8/9/6   mechanic and look reworked: no more hopping over blows. She nocks three arrows and
//                                  looses them as a fan; when the rival is close the bow goes away and two long knives come out
//   Dwarf       8/3/2/3  8/7/8/8   mechanic and look reworked: a fuse burns, the cannon booms, a heavy ball bounces off
//                                  two walls and breaks on the third, and the kick throws the Dwarf backwards
//   Adventurer  8/4/4/6  6/6/6/6   look reworked (each thing a level adds drops in as an object the moment it is earned),
//                                  new sound names, the same experience
//   Witch       8/6/2/6  7/6/6/7   sound: every moment has one event with its own name; rules untouched
//   Cultist     8/5/2/6  6/6/3/7   sound; and what a blow on the Cultist costs its chant is paid in whole candles (seen and heard)
//   King        8/7/7/6  7/6/8/6   drawing only: the crown sits askew as blows loosen it, and hops onto its new head
//   Houndmaster 8/6/3/6  7/7/8/6   sound: whistle, bark, clamp, tug, yelp; rules untouched
// The Goblin of the same pack is a clear winner and is not touched.
// Every top-level name here starts with rg7 / RG7. The rules half uses only the game's exact helpers (dcos, dsin,
// datan2, dhyp, m.rnd): a fight comes out the same on every device.
if(typeof REWORK==='undefined')var REWORK={};

// ---------- simulation ----------
const rg7clamp=(v,r)=>Math.min(AW-r,Math.max(r,v));
const RG7_TAU=6.2832;
// a sound for the page (nothing in a fight reads it): n its name, o where, i whose, v how loud, r how fast it is played
function rg7snd(m,n,o,i,v,r){const ev={k:'snd',n,x:o.x,y:o.y,i};if(v!==undefined)ev.v=v;if(r!==undefined)ev.r=r;m.events.push(ev)}
const rg7ease=p=>p<=0?0:p>=1?1:p*p*(3-2*p);
// the angle a, turned towards b by w at most
function rg7turn(a,b,w){let d=b-a;while(d>3.14159)d-=6.28318;while(d<-3.14159)d+=6.28318;return a+(d>w?w:d<-w?-w:d)}
const rg7vol=dmg=>.5+Math.min(.5,dmg/45);                 // a blow's loudness, as the page sets it for a hit
// For the fighters whose rules are not changed (Witch, Cultist, Houndmaster): the game's own behaviour runs, and the
// sounds and words it asked for in that call are then renamed. fix(ev) is given each event this fighter pushed since
// `from`; it may change the event, and returns false to take it out. Events are only read by the page.
function rg7voice(m,from,i,fix){
  const E=m.events;
  for(let k=E.length-1;k>=from;k--){const ev=E[k];if(ev.i===i&&fix(ev)===false)E.splice(k,1)}
}
const rg7as=(ev,n,v,r)=>{ev.n=n;if(v===undefined)delete ev.v;else ev.v=v;if(r===undefined)delete ev.r;else ev.r=r};

// ----- Orc: war frenzy (the game's rule, kept) -----
// The game's Orc gained a level of frenzy for each blow it landed. Counted over 200 fights it landed under four blows
// a fight and stood at no frenzy at all for half of every fight; one fight in ten reached the top. The owner marked
// its mechanics 5 and asked that the building fury be seen, and seen to cool. So:
//   - a level comes from every blow, given or taken (one in half a second at most), five at most;
//   - each level makes it run an eighth faster and its axe turn more than a quarter faster;
//   - three and a half seconds without a blow either way and it cools, a level a second;
//   - its axe turns faster from the start and strikes again sooner, for less each blow (the dial), so more blows land.
// Heard: the axe, a growl as the fury starts, a roar at the top, a long breath out as it starts to cool.
const RG7_FURY=5,RG7_FRUN=.12,RG7_FSPIN=.28,RG7_FHOLD=3.5,RG7_FCOOL=1,RG7_FGAP=.5;      // levels; what a level adds to its running and to its axe's turning; seconds before it cools; seconds a level takes to cool
function rg7frenzy(f,m){
  const S=f.s,ks=1+RG7_FRUN*S.n,kn=1+RG7_FSPIN*S.n;
  f.speed*=ks/S.ks;f.spin*=kn/S.kn;S.ks=ks;S.kn=kn;m.renorm(f);
}
// a blow, given or taken: one more level (one in half a second at most), and the cooling waits again
function rg7angrier(f,m){
  const S=f.s;
  S.t=S.hold;S.cool=0;
  if(S.n>=S.max||m.t-S.up<RG7_FGAP)return;
  S.n++;S.up=m.t;rg7frenzy(f,m);
  if(S.n>=S.max&&!S.said){S.said=1;m.events.push({k:'text',x:f.x,y:f.y-f.r,txt:'Frenzy',col:'#ff8a4a',big:true,i:f.i});rg7snd(m,'rw_orc_roar',f,f.i)}
  else if(S.n===S.min+1)rg7snd(m,'rw_orc_growl',f,f.i,.7);
}
FIGHTERS.orc={...FIGHTERS.orc,spin:4.6,dmg:16.84,long:0.02,long3:0.003,cd:.35,arms:[{a:0,l:33,head:5,hs:[.59,.125,.89,.33]}],
  desc:'Every blow, given or taken, makes it angrier: redder, faster, its axe hotter. Left alone for a few seconds, it cools off.',
  sfx:{hit:'',shot:''}};
BEHAVE.orc={
  init(f,m){const S=f.s;S.n=S.min=f.sig;S.t=0;S.ks=1;S.kn=1;S.max=RG7_FURY+f.sig;S.hold=RG7_FHOLD;S.said=0;S.cool=0;S.up=-9;S.dn=-9;if(S.n)rg7frenzy(f,m)},   // Warlord: so many levels never cool
  tick(f,e,m){
    const S=f.s;
    if(S.n<=S.min)return;
    S.t-=DT;
    if(S.t<=0){                                           // it cools a level at a time
      S.n--;S.t=RG7_FCOOL;S.said=0;S.dn=m.t;
      if(!S.cool){S.cool=1;rg7snd(m,'rw_orc_cool',f,f.i,.6)}
      rg7frenzy(f,m);
    }
  },
  dealt(f,v,dmg,m){rg7snd(m,'rw_orc_axe',v,f.i,rg7vol(dmg));rg7angrier(f,m)},
  hurt(f,src,dmg,m){if(f.hp>0)rg7angrier(f,m)}};
REWORK.orc={
  idea:'',
  mech:'Its fury now shows in every fight. A level of fury comes from every blow, given or taken (it used to come only from blows it landed, about four a fight, so it was calm most of the time). Five levels, each makes it run and swing faster; left alone for three and a half seconds it cools a level a second. Its axe is quicker and lighter than before, so it lands more blows for less each.',
  look:'The fury is on the Orc itself: its skin goes from green through olive, mustard and rust to an angry red, a step for each level, and back down the same steps as it cools. Its axe is a new one, a big hooked axe, and it heats with him from cold steel to red-hot; at full frenzy the head of the axe burns with real fire. The little fire that sat on the old axe is gone.',
  sound:'Four moments, each with a new name to choose a sound for. The old fire sound is gone with the old fire.',
  sounds:[
    {name:'rw_orc_axe',when:'Its axe lands on the rival',want:'a heavy axe chopping into something solid: a meaty chop with a short metal edge, no ring'},
    {name:'rw_orc_growl',when:'The first blow lands, on it or by it, and the fury starts',want:'a big creature growling low in its chest, about half a second, not a voice saying a word'},
    {name:'rw_orc_roar',when:'It reaches full frenzy (the word Frenzy shows)',want:'a deep war roar from a huge chest, about a second, raw and angry, a real voice and not a monster effect'},
    {name:'rw_orc_cool',when:'Left alone for a few seconds: it starts to cool',want:'a long heavy breath out through the nose, like a bull or a tired fighter, about a second'}],
  needs:[],
  weak:'At full frenzy it is very fast, and a rival with no weapon to keep it off (Necromancer, Lich, Beekeeper) loses to it nearly every time, while heavy single hitters and the Blacksmith beat it nearly every time. A poisoned Orc that is also in a fury shows fewer poison bubbles (its repainted ball covers the ones over its body). The roar and the word Frenzy come again each time it climbs back to the top.'
};

// ----- Elf: a fan of arrows, and two long knives -----
// The owner marked the old one 3 for mechanics (it hopped over a blow and answered with an arrow). So no hop, no
// dodge, nothing waited for. One clear thing, and plainly not the Archer (one arrow at a time, faster and faster,
// misses stay in the wall):
//   - bow in hand, she nocks three arrows, one after another (each is seen on the string), and looses all of them
//     at once as a fan. The nearer the rival, the more of the fan lands;
//   - when the rival comes close (36 from rim to rim) she looses whatever is on the string, the bow goes away and two
//     long knives slide out, one each side, turning as any fighter's weapons do (while they are out they ARE her
//     weapons; put away she has none). They stay out at least three fifths
//     of a second; once the rival is 58 away again they go back and the bow comes out.
// Her arrows are her own, as the Archer's are (a weapon does not turn them aside); one that misses breaks on the wall.
const RG7_NEAR=36,RG7_FAR=58,RG7_KMIN=.6,RG7_AS=350,RG7_FAN=.34,RG7_NOCK=.6,RG7_VOLLEY=2.1,RG7_KT=.2;
FIGHTERS.elf={...FIGHTERS.elf,spin:6,dmg:5.36,long:0.064,long3:0.074,cd:.3,arms:[],
  desc:'Nocks three arrows and looses them as a fan. When the rival gets close she puts the bow away and draws two long knives.',
  sig:['Full quiver','One more arrow in every fan'],sfx:{hit:'',shot:'rw_elf_loose'}};
// Her knives are as far out as S.kn says. They are two weapons of her own (S.kv), and they are among her arms only
// while they are out: put away, she has no weapon for anything to catch on (a hound holding her, a guard's parry).
// (A knife's reach is changed only while it is still what this set it to: a hex may have taken it.)
const RG7_KLEN=27,RG7_KDMG=1.5;
function rg7knives(f){
  const S=f.s,k=rg7ease(S.kn),V=S.kv;
  if(S.kn>0&&!S.in){S.in=1;for(let j=0;j<V.length;j++){V[j].l=S.wl[j]=.02;f.arms.push(V[j])}}
  for(let j=0;j<V.length;j++)if(V[j].l===S.wl[j])V[j].l=S.wl[j]=.02+(S.kl-.02)*k;
  if(S.kn<=0&&S.in){S.in=0;for(const a of V){const i=f.arms.indexOf(a);if(i>=0)f.arms.splice(i,1)}}
}
function rg7loose(f,e,m,n){
  const S=f.s,A=S.ar,d=gap(e,f)||1,L=d/RG7_AS*.45,an=datan2(e.y+e.vy*L-f.y,e.x+e.vx*L-f.x)+(m.rnd()-.5)*.14;
  const gapA=RG7_FAN*2/(2+.4*f.sig);                     // three arrows are a fan this wide; with her own upgrade the fan is a little wider and closer set
  for(let k=0;k<n;k++){
    const a=an+(k-(n-1)/2)*gapA,c=dcos(a),s=dsin(a);
    A.push({x:f.x+c*(f.r+3),y:f.y+s*(f.r+3),vx:c*RG7_AS,vy:s*RG7_AS,an:a});
  }
  while(A.length>30)A.shift();
  S.n=0;S.nk=-1;S.lt=m.t;S.la=an;S.vol++;
  m.events.push({k:'shot',x:f.x,y:f.y,i:f.i});          // one sound for the whole fan
}
BEHAVE.elf={
  init(f){
    const S=f.s;
    S.ar=[];S.t=.7;S.nk=-1;S.n=0;S.mode=0;S.kn=0;S.kt=0;S.lt=-9;S.la=0;S.hs=0;S.vol=0;S.in=0;S.wl=[.02,.02];
    S.kl=RG7_KLEN*(1+.3*((f.p&&f.p.reach)||0));          // (Long reach lengthens them, as it does any weapon)
    const d=FIGHTERS.elf.dmg*RG7_KDMG;
    S.kv=[{a:.7854,l:.02,head:0,hs:null,dmg:d,extra:0,rate:1},{a:3.927,l:.02,head:0,hs:null,dmg:d,extra:0,rate:1}];
  },
  tick(f,e,m,rage){
    const D=FIGHTERS.elf,S=f.s,A=S.ar,N=3+f.sig,live=!e.gone&&e.hp>0,d=live?gap(e,f)-f.r-e.r:1e9;
    // which she holds
    if(S.mode===0&&d<RG7_NEAR){
      if(S.n>0)rg7loose(f,e,m,S.n);                       // what is on the string goes first
      S.nk=-1;S.n=0;S.mode=1;S.kt=RG7_KMIN;
      rg7snd(m,'rw_elf_draw',f,f.i,.7);
    }else if(S.mode===1&&(S.kt-=DT)<=0&&d>RG7_FAR){
      S.mode=0;if(S.t<.25)S.t=.25;
      rg7snd(m,'rw_elf_sheath',f,f.i,.4);
    }
    if(S.kn!==S.mode)S.kn=S.mode?Math.min(1,S.kn+DT/RG7_KT):Math.max(0,S.kn-DT/RG7_KT);      // the knives slide out, or back
    rg7knives(f);
    // the bow, once the knives are away
    if(S.mode===0&&S.kn<=0){
      if(S.nk<0){
        S.t-=DT*f.spdMul;
        if(S.t<=0&&live){S.nk=0;S.n=1;rg7snd(m,'rw_elf_nock',f,f.i,.6)}
      }else{
        S.nk+=DT;
        S.n=Math.min(N,1+Math.floor(S.nk/(RG7_NOCK*.7)*N));      // they come onto the string one by one, then she holds the draw a moment
        if(S.nk>=RG7_NOCK){
          if(live){rg7loose(f,e,m,N);S.t=RG7_VOLLEY-RG7_NOCK}
          else{S.nk=-1;S.n=0;S.t=.3}                      // nobody to shoot at: she lets the string down
        }
      }
    }
    // arrows in flight
    for(let i=A.length-1;i>=0;i--){
      const q=A[i];
      q.x+=q.vx*DT;q.y+=q.vy*DT;
      if(live&&dhyp(q.x-e.x,q.y-e.y)<e.r+3){
        m.events.push({k:'fx',n:'shards',x:q.x,y:q.y,num:3,col:'#c9a877',dir:q.an+3.1416,spread:1.6,size:2,i:f.i});
        S.hs=1;m.hurt(e,D.dmg*f.dmgMul*rage,f);S.hs=0;
        A.splice(i,1);continue;
      }
      if(q.x<0||q.x>AW||q.y<0||q.y>AW){                   // a miss breaks on the wall
        const x=rg7clamp(q.x,0),y=rg7clamp(q.y,0);
        m.events.push({k:'fx',n:'shards',x,y,num:4,col:'#c9a877',dir:q.an+3.1416,spread:1.8,size:2,i:f.i});
        rg7snd(m,'rw_elf_wall',{x,y},f.i,.3);
        A.splice(i,1);
      }
    }
  },
  dealt(f,v,dmg,m){
    const S=f.s;
    if(S.hs)rg7snd(m,'rw_elf_arrow',v,f.i,rg7vol(dmg)*.85);
    else if(S.kn>.3&&gap(f,v)<f.r+v.r+36)rg7snd(m,'rw_elf_knife',v,f.i,rg7vol(dmg));
    else rg7snd(m,'punch',v,f.i,rg7vol(dmg));             // something an upgrade gave her (a sidearm's shot)
  }};
REWORK.elf={
  idea:'',
  mech:'She no longer hops over blows. She nocks three arrows, one after another, and looses them together as a wide fan: from far off one may land, close up all three do. When the rival gets close she looses what is on the string, puts the bow away and draws two long knives; when it is far again the knives go back and the bow comes out. Her own upgrade is now Full quiver: one more arrow in every fan.',
  look:'A gilded longbow as tall as she is, held towards the rival, with her white arrows seen on the string one, two, three before they fly as a fan. Up close the bow sinks away and two long curved knives slide out of her sides. The bow, the arrows and the knives are new model pictures. Nothing lifts her off the floor any more.',
  sound:'Seven moments, each with a new name: the draw of the bow, the fan loosed (one sound for all the arrows), an arrow landing, a miss on the wall, the knives out, a knife cut, the knives away.',
  sounds:[
    {name:'rw_elf_nock',when:'She starts to nock her arrows and draw the bow',want:'a wooden bow creaking as its string is drawn back, about half a second, quiet'},
    {name:'rw_elf_loose',when:'She looses the fan of arrows',want:'a bowstring snapping forward and several arrows leaving at once: one thrum and a short rush of air'},
    {name:'rw_elf_arrow',when:'One of her arrows lands in the rival',want:'an arrow thudding into something solid, short and dry'},
    {name:'rw_elf_wall',when:'An arrow that missed breaks on the wall',want:'a thin wooden shaft snapping against stone, a small dry tick, very quiet'},
    {name:'rw_elf_draw',when:'The rival is close: she draws her two knives',want:'two blades sliding out of leather sheaths, a quick double steel hiss'},
    {name:'rw_elf_knife',when:'One of her knives cuts the rival',want:'a quick light knife slash, sharp and short, lighter than a sword'},
    {name:'rw_elf_sheath',when:'The rival is far again: the knives go back',want:'a blade pushed home into its sheath, one soft click, quiet'}],
  needs:[],
  weak:'She changes between bow and knives about nine times in a twenty-second fight, each time with a sound: it may feel busy; the distances are two numbers at the top of her rules. Up close the first thing she does is loose what is on the string, so a rival that comes in while she is nocking takes arrows point-blank. Her arrows each do little (about 5); it is the fan that hurts. She beats the King eight or nine times in ten (his guards stop weapons, not arrows) and loses to the Drummer about as often.'
};

// ----- Dwarf: the hand cannon -----
// The owner marked the old one 3 for mechanics (a shot every two seconds, no warning, a ball that went out through
// the wall). Now a shot is an event with a beginning, a middle and an end:
//   - the fuse: for most of a second it burns down at the breech (sparks, a real flame, heard). The gun is heavy: it
//     comes round to the rival at its own pace, and slower still while the fuse burns, so the shot goes where the gun
//     points and a quick rival can get out of its line;
//   - the boom: fire from the muzzle, the arena shakes, and the kick throws the Dwarf backwards a long way;
//   - the ball: heavy iron, as big as a small minion. It is solid to the walls: it bounces off two of them (losing a
//     tenth of its speed each time) and breaks on the third. It knocks the rival away and is spent; small things in
//     its path it goes straight through; it glances off its own master and does him no harm.
// Its own upgrade: a bigger ball that hits harder and has one more bounce in it.
// (Taken out: the Dwarf's body hurting what it flew into after a shot. Nothing showed it.)
const RG7_FUSE=.85,RG7_BS=330,RG7_BR=8,RG7_GTURN=3.5,RG7_GSLOW=.8;      // the fuse, the ball's speed and size, how fast the gun comes round (radians a second), and with the fuse lit
FIGHTERS.dwarf={...FIGHTERS.dwarf,dmg:26.66,long:0.061,long3:0.1,cd:2.9,
  desc:'Lights the fuse of a huge hand cannon. The ball bounces off two walls, and the kick throws the Dwarf backwards.',
  sig:['Double charge','A bigger ball that hits harder and bounces once more'],sfx:{hit:'',shot:'rw_dwarf_boom'}};
BEHAVE.dwarf={
  init(f){const S=f.s;S.b=[];S.t=.9;S.fz=-1;S.ga=null;S.fl=0;S.hs=0;S.shots=0;S.h0=0;S.h1=0},
  tick(f,e,m,rage){
    const D=FIGHTERS.dwarf,S=f.s,B=S.b,live=!e.gone&&e.hp>0,hit=D.dmg*(1+.12*f.sig);
    if(S.fl>0)S.fl-=DT;
    if(live){
      const d=gap(e,f)||1,L=d/RG7_BS*.6,want=datan2(e.y+e.vy*L-f.y,e.x+e.vx*L-f.x);
      S.ga=S.ga===null?want:rg7turn(S.ga,want,(S.fz>=0?RG7_GSLOW:RG7_GTURN)*DT);
    }else if(S.ga===null)S.ga=f.aim;
    if(S.fz<0){
      S.t-=DT*f.spdMul;
      if(S.t<=0&&live){S.fz=0;rg7snd(m,'rw_dwarf_fuse',f,f.i,.7)}
    }else{
      S.fz+=DT;
      if(S.fz>=RG7_FUSE){                                 // the boom
        S.fz=-1;S.t=D.cd-RG7_FUSE;S.fl=.3;S.shots++;
        const c=dcos(S.ga),s=dsin(S.ga),R=RG7_BR+1.2*f.sig,mx=f.x+c*(f.r+24),my=f.y+s*(f.r+24);
        B.push({x:rg7clamp(mx,R),y:rg7clamp(my,R),vx:c*RG7_BS,vy:s*RG7_BS,r:R,n:2+f.sig,n0:2+f.sig,t:0,seen:[]});
        if(B.length>5)B.shift();
        m.events.push({k:'shot',x:f.x,y:f.y,i:f.i});
        m.events.push({k:'fx',n:'fire',x:mx,y:my,num:10,i:f.i});
        m.events.push({k:'fx',n:'sparks',x:mx,y:my,num:10,col:'#ffe2a0',dir:S.ga,spread:.9,lo:120,hi:330,i:f.i});
        m.events.push({k:'fx',n:'shake',r:3});
        m.shove(f,-c,-s,KICK*1.7*(1+.12*f.sig));          // the kick
      }
    }
    for(let i=B.length-1;i>=0;i--){
      const q=B[i];
      q.t+=DT;q.x+=q.vx*DT;q.y+=q.vy*DT;
      let wall=0,wx=q.x,wy=q.y;
      if(q.x<q.r){q.x=q.r;q.vx=Math.abs(q.vx);wall=1;wx=0}else if(q.x>AW-q.r){q.x=AW-q.r;q.vx=-Math.abs(q.vx);wall=1;wx=AW}
      if(q.y<q.r){q.y=q.r;q.vy=Math.abs(q.vy);wall=1;wy=0}else if(q.y>AW-q.r){q.y=AW-q.r;q.vy=-Math.abs(q.vy);wall=1;wy=AW}
      if(wall){
        m.events.push({k:'fx',n:'sparks',x:wx,y:wy,num:8,col:'#ffe2a0',dir:datan2(q.vy,q.vx),spread:2,lo:60,hi:220,i:f.i});
        m.events.push({k:'fx',n:'shake',r:1.6});
        if(q.n<=0){                                       // its last wall: it breaks
          m.events.push({k:'fx',n:'shards',x:q.x,y:q.y,num:9,col:'#4a4e55',dir:datan2(q.vy,q.vx),spread:2.4,lo:60,hi:200,size:2.6,i:f.i});
          rg7snd(m,'rw_dwarf_break',q,f.i,.8);
          S.lost={x:q.x,y:q.y,t:m.t};
          B.splice(i,1);continue;
        }
        q.n--;q.vx*=.9;q.vy*=.9;
        rg7snd(m,'rw_dwarf_bounce',q,f.i,.8);
      }
      for(const u of m.minions)if(u.own!==f.i&&q.seen.indexOf(u)<0&&dhyp(q.x-u.x,q.y-u.y)<u.r+q.r){      // small things: straight through
        q.seen.push(u);u.hp-=hit;q.p11t=m.t;
        m.events.push({k:'fx',n:'sparks',x:u.x,y:u.y,num:5,col:'#ffe2a0',lo:60,hi:180,i:f.i});
      }
      if(live&&dhyp(q.x-e.x,q.y-e.y)<e.r+q.r){
        m.events.push({k:'fx',n:'sparks',x:q.x,y:q.y,num:10,col:'#ffe2a0',dir:datan2(q.vy,q.vx)+3.1416,spread:2.2,lo:80,hi:260,i:f.i});
        m.events.push({k:'fx',n:'shards',x:q.x,y:q.y,num:7,col:'#4a4e55',dir:datan2(q.vy,q.vx)+3.1416,spread:2.4,lo:60,hi:200,size:2.4,i:f.i});
        m.events.push({k:'fx',n:'shake',r:3});
        S.hs=1;m.hurt(e,hit*f.dmgMul*rage,f);S.hs=0;
        if(q.n<q.n0)S.h1++;else S.h0++;
        m.knock(e,q,1.2);
        B.splice(i,1);continue;
      }
      if(q.t>.25&&!f.gone){                               // its own master: it glances off him
        const dx=q.x-f.x,dy=q.y-f.y,d=Math.sqrt(dx*dx+dy*dy)||1;
        if(d<f.r+q.r){
          const nx=dx/d,ny=dy/d,vn=q.vx*nx+q.vy*ny;
          q.x=f.x+nx*(f.r+q.r);q.y=f.y+ny*(f.r+q.r);
          if(vn<0){q.vx-=2*vn*nx;q.vy-=2*vn*ny;m.shove(f,-nx,-ny,KICK*.3);rg7snd(m,'rw_dwarf_bounce',q,f.i,.5)}
        }
      }
    }
  },
  dealt(f,v,dmg,m){rg7snd(m,f.s.hs?'rw_dwarf_hit':'punch',v,f.i,f.s.hs?1:rg7vol(dmg))}};
REWORK.dwarf={
  idea:'',
  mech:'A shot is now an event. The fuse burns for most of a second while the heavy gun comes round to the rival; then the boom, and the kick throws the Dwarf backwards across the arena. The cannonball bounces off two walls and breaks on the third; it knocks the rival away, goes straight through small things, and glances off the Dwarf himself. Taken out: the Dwarf hurting what he flew into. His own upgrade: a bigger ball that hits harder and bounces once more.',
  look:'A fat black iron cannon with steel bands, as long as the Dwarf is wide (a new model picture), in place of the thin gun. It swings round to the rival slowly, a cord at its breech burns down with a real flame and sparks while the fuse is lit, fire leaves the muzzle, and the gun jumps back as he is thrown. The ball is red-hot as it leaves the gun and a step cooler after each wall, so you can see how many bounces it has left.',
  sound:'Five moments, each with a new name: the fuse, the boom, the ball off a wall, the ball into the rival, the ball breaking.',
  sounds:[
    {name:'rw_dwarf_fuse',when:'The fuse is lit and burns down',want:'a gunpowder fuse hissing and spitting for a little under a second'},
    {name:'rw_dwarf_boom',when:'The hand cannon fires',want:'an old black-powder cannon: one deep boom with weight, short tail, not a modern gunshot'},
    {name:'rw_dwarf_bounce',when:'The cannonball bounces off a wall',want:'a heavy iron ball striking a stone wall: a hard low clank and a thud'},
    {name:'rw_dwarf_hit',when:'The cannonball hits the rival',want:'a heavy iron ball slamming into a body or a wooden hull: a deep hard thump'},
    {name:'rw_dwarf_break',when:'The cannonball breaks on its third wall',want:'iron cracking and pieces dropping on stone: a crack and a short clatter'}],
  needs:[],
  weak:'About six shots a fight, of which a little over half land (two in five straight from the gun, one in five after a bounce), so a fight can turn on one ball. He has nothing for close quarters: Cultist and Witch beat him nine times in ten (a fiend keeps on him between shots; a toad\'s ball does nothing). The first level of his own upgrade is worth a lot (the third bounce). The fuse cord is the one thing here drawn as a line, because it is one.'
};

// ----- Adventurer: experience (the game's rule, kept; what a level adds is there at once) -----
// As in the game: experience comes from blows he lands, blows he takes and the gems on the floor, and each level adds
// a thing: a shield (2), a greatsword (3), a crystal that flies at the rival (4), a little drake (5). Changed here:
//   - what a level adds is whole the moment it is earned (the crystal used to take most of a second to grow);
//   - every moment has one sound of its own (the shield no longer rings like two swords);
//   - the drake is this pack's own kind of companion, so that it can be drawn afresh.
const RG7_XP=[4,6,8,11],RG7_XPHIT=3,RG7_XPGEM=1.5,RG7_GEMT=3.4;
FIGHTERS.hero={...FIGHTERS.hero,dmg:11.93,long:0.127,long3:0.212,sfx:{hit:'',shot:''}};
function rg7level(f,m){
  const S=f.s;
  S.xp=Math.max(0,S.xp-S.need[S.lv-1]);S.lv++;S.at[S.lv]=m.t;
  if(S.lv===3){S.grow=0;const A=f.arms[0];if(A&&!A.extra)A.dmg*=1.25}
  if(S.lv===4){S.orb=1;S.ct=1}
  if(S.lv===5){
    const a=m.rnd()*RG7_TAU,n0=m.events.length;
    m.spawn(f,rg7clamp(f.x+dcos(a)*(f.r+9),9),rg7clamp(f.y+dsin(a)*(f.r+9),9),{kind:'rg7pet',r:8,hp:999,dmg:0,sp:0,home:0,life:9999,wear:0,grace:9});
    rg7voice(m,n0,f.i,ev=>ev.k!=='spawn');                 // (the level's own sound is the one heard)
    const q=m.minions[m.minions.length-1];
    q.vx=0;q.vy=0;q.st=0;q.tt=0;q.nt=.6;q.stag=0;q.wcd=0;q.born=m.t;
  }
  m.events.push({k:'text',x:f.x,y:f.y-f.r,txt:'Level '+S.lv,col:'#ffd76a',big:true,i:f.i});
  m.events.push({k:'fx',n:'stars',x:f.x,y:f.y,num:9,col:'#ffd76a',jit:f.r,lo:30,hi:110,grav:-40,i:f.i});
  rg7snd(m,'rw_hero_level',f,f.i);
}
function rg7xp(f,m,n){
  const S=f.s;
  if(S.lv>=5||f.hp<=0)return;
  S.xp+=n;S.gl=.3;
  if(S.xp>=S.need[S.lv-1])rg7level(f,m);
}
// experience sets off from (x,y) for him: n points, k what earned it (0 a blow landed, 1 a blow taken, 2 a gem)
function rg7earn(f,m,x,y,n,k){
  const S=f.s,F=S.fly;
  if(S.lv>=5||f.hp<=0)return;
  F.push({x,y,n,k,t:0,d:.26+dhyp(x-f.x,y-f.y)/600});
  if(F.length>10)rg7xp(f,m,F.shift().n);
}
BEHAVE.hero={
  init(f,m){
    const S=f.s,A=f.arms[0];
    S.xp=0;S.lv=1;S.at=[0,0,0,0,0,0];S.cl=0;S.xl=0;S.gl=0;S.grow=1;S.l0=S.wl=A?A.l:0;S.orb=0;S.oa=0;S.ct=0;S.b=[];S.hs=0;
    S.gems=[];S.gt=.8;S.fly=[];
    S.need=RG7_XP.map(n=>n*(1-.24*f.sig)*m.len);       // (a longer fight, higher up a climb: the levels keep their place in it)
  },
  tick(f,e,m,rage){
    const D=FIGHTERS.hero,S=f.s,B=S.b,F=S.fly,G=S.gems;
    if(S.cl>0)S.cl-=DT;
    if(S.xl>0)S.xl-=DT;
    if(S.gl>0)S.gl-=DT;
    for(let i=0;i<F.length;i++){                           // experience on its way to him
      const q=F[i];
      q.t+=DT;
      if(q.t>=q.d){F.splice(i--,1);rg7xp(f,m,q.n)}
    }
    if(S.lv<5){                                           // the gems on the floor
      S.gt-=DT;
      if(S.gt<=0){
        S.gt=RG7_GEMT;
        for(let n=0;n<2&&G.length<5;n++)for(let k=0;k<8;k++){     // a place clear of both fighters and of the other gems
          const x=18+m.rnd()*(AW-36),y=18+m.rnd()*(AW-36);
          let ok=dhyp(x-f.x,y-f.y)>70&&dhyp(x-e.x,y-e.y)>70;
          for(const q of G)if(dhyp(x-q.x,y-q.y)<44)ok=false;
          if(ok){G.push({x,y,t:0,o:0,rot:m.rnd()*RG7_TAU});break}
        }
      }
    }
    for(let i=G.length-1;i>=0;i--){
      const q=G[i];
      q.t+=DT;
      if(S.lv>=5&&!q.o)q.o=DT;                             // nothing left to learn: they go
      if(q.o){q.o+=DT;if(q.o>.3)G.splice(i,1);continue}
      if(q.t<.3)continue;                                 // still appearing
      if(!f.gone&&dhyp(q.x-f.x,q.y-f.y)<f.r+10){           // he has rolled over it
        G.splice(i,1);
        rg7earn(f,m,q.x,q.y,RG7_XPGEM,2);
        rg7snd(m,'rw_hero_gem',q,f.i,.8);
      }
    }
    if(S.grow<1){                                         // the greatsword: the blade lengthens as he draws it
      S.grow=Math.min(1,S.grow+DT/.25);
      const A=f.arms[0];if(A&&!A.extra&&A.l===S.wl)A.l=S.wl=S.l0*(1+.35*rg7ease(S.grow));     // (only while its reach is still what this set it to: a hex may have taken his sword)
    }
    if(S.lv>=4){                                          // the crystal: it circles, flies, and another comes
      S.oa+=2.4*DT;
      if(S.orb<1)S.orb=Math.min(1,S.orb+DT/.9);
      S.ct-=DT;
      if(S.ct<=0&&S.orb>=1&&!e.gone){
        S.ct=3/f.spdMul;S.orb=0;
        const x=f.x+dcos(S.oa)*(f.r+10),y=f.y+dsin(S.oa)*(f.r+10),d=dhyp(e.x-x,e.y-y)||1,L=d/300*.5,an=datan2(e.y+e.vy*L-y,e.x+e.vx*L-x);
        B.push({x,y,vx:dcos(an)*300,vy:dsin(an)*300,an});
        if(B.length>6)B.shift();
        rg7snd(m,'rw_hero_spell',f,f.i,.7);
      }
    }
    for(let i=B.length-1;i>=0;i--){
      const q=B[i];
      q.x+=q.vx*DT;q.y+=q.vy*DT;
      if(!e.gone&&dhyp(q.x-e.x,q.y-e.y)<e.r+4){
        m.events.push({k:'fx',n:'shards',x:q.x,y:q.y,num:6,col:'#d58cf5',dir:q.an+3.1416,spread:2,size:2.2,i:f.i});
        m.events.push({k:'fx',n:'stars',x:q.x,y:q.y,num:4,col:'#f0c8ff',lo:30,hi:100,i:f.i});
        S.hs=1;m.hurt(e,D.dmg*.8*f.dmgMul*rage,f);S.hs=0;B.splice(i,1);continue;
      }
      if(q.x<0||q.x>AW||q.y<0||q.y>AW){m.events.push({k:'fx',n:'shards',x:rg7clamp(q.x,0),y:rg7clamp(q.y,0),num:4,col:'#d58cf5',size:2,i:f.i});B.splice(i,1)}
    }
    for(const q of m.minions){                            // the drake
      if(q.own!==f.i||q.kind!=='rg7pet')continue;
      q.hp=999;
      if(p11struck(q,f,e,m)){q.st=2;rg7snd(m,'rw_hero_petyelp',q,f.i,.5)}      // batted away: it goes back to its master's side first
      if(q.nt>0)q.nt-=DT;
      const c=dcos(f.aim),s=dsin(f.aim);
      let tx=f.x+s*(f.r+q.r+7)-c*5,ty=f.y-c*(f.r+q.r+7)-s*5,vmax=260,acc=1100;
      if(q.st===0){if(q.nt<=0&&!e.gone&&q.stag<=0&&gap(e,f)<150){q.st=1;q.tt=2.5}}
      else if(q.st===1){
        q.tt-=DT;tx=e.x;ty=e.y;vmax=320;acc=1500;
        if(e.gone||q.tt<=0)q.st=2;
        else if(q.stag<=0&&dhyp(q.x-e.x,q.y-e.y)<e.r+q.r+4){   // the nip
          const dx=q.x-e.x,dy=q.y-e.y,d=Math.sqrt(dx*dx+dy*dy)||1;
          q.vx=dx/d*210;q.vy=dy/d*210;q.st=2;q.nt=1.5;
          m.events.push({k:'fx',n:'sparks',x:e.x+dx/d*e.r,y:e.y+dy/d*e.r,num:4,col:'#ffb070',lo:50,hi:150,i:f.i});
          S.hs=2;m.hurt(e,D.dmg*.4*f.dmgMul*rage,f);S.hs=0;
        }
      }else if(q.nt<=0&&dhyp(q.x-tx,q.y-ty)<14)q.st=0;
      p11steer(q,f,tx,ty,vmax,acc);
    }
  },
  guard(f,src,dmg,m){
    const S=f.s;
    if(S.lv<2||!src||src===f||f.hp<=0||src.gone)return 1;
    const c=-dcos(f.ang),s=-dsin(f.ang),dx=src.x-f.x,dy=src.y-f.y,d=Math.sqrt(dx*dx+dy*dy)||1;      // the shield is opposite the sword
    if((dx*c+dy*s)/d<.82)return 1;                        // within about 35 degrees of its middle
    if(S.cl<=0){
      const sx=f.x+c*f.r,sy=f.y+s*f.r;
      m.events.push({k:'fx',n:'sparks',x:sx,y:sy,num:8,col:'#ecc27a',dir:datan2(dy,dx),spread:1.8,i:f.i});
      rg7snd(m,'rw_hero_block',{x:sx,y:sy},f.i,.8);
    }
    S.cl=.18;return 0;
  },
  dealt(f,v,dmg,m){
    const S=f.s;
    rg7snd(m,S.hs===1?'rw_hero_spellhit':S.hs===2?'rw_hero_nip':'rw_hero_sword',v,f.i,rg7vol(dmg)*(S.hs===2?.7:1));
    rg7earn(f,m,v.x,v.y,RG7_XPHIT,0);
  },
  hurt(f,src,dmg,m){
    if(f.s.xl>0)return;
    f.s.xl=.5;
    const dx=src.x-f.x,dy=src.y-f.y,d=Math.sqrt(dx*dx+dy*dy)||1;
    rg7earn(f,m,f.x+dx/d*(f.r+4),f.y+dy/d*(f.r+4),RG7_XPHIT/2,1);
  }};
REWORK.hero={
  idea:'',
  mech:'The same experience and the same four levels (shield, greatsword, crystal, drake). What a level adds is now whole the moment it is earned: the crystal no longer takes a second to grow, and the greatsword is drawn in a quarter of a second.',
  look:'Each thing a level adds now drops in as an object: it is there at once, half as big again and flashing for a third of a second, then settles. The shield is a new round steel shield with red quarters, larger than the old one. Experience is a cut blue gem (a model picture, not a drawn shape): on the floor, flying to him, and as four small gems under him that fill with blue and turn gold as he wins each level, in place of the drawn bar.',
  sound:'Eight moments, each with a new name. The shield no longer rings like two swords clashing, and every crystal has the same sound.',
  sounds:[
    {name:'rw_hero_sword',when:'His sword lands on the rival',want:'a plain steel sword cutting: a clean slash with a little metal in it, medium weight'},
    {name:'rw_hero_gem',when:'He rolls over a blue gem and picks it up',want:'a small glassy gem picked up: one bright clink, like a marble on crystal, not a video-game chime'},
    {name:'rw_hero_level',when:'He gains a level and a new thing drops into his hands',want:'a short bright flourish of real metal and wood: a small gong or a sword pulled from a rack with a ring, under a second'},
    {name:'rw_hero_block',when:'A blow lands on his shield and does nothing',want:'a blow stopped by a wooden shield with an iron rim: a hard knock with a dull ring'},
    {name:'rw_hero_spell',when:'His crystal flies at the rival',want:'a small crystal thrown hard: a short airy whip with a glassy edge, not an electric zap'},
    {name:'rw_hero_spellhit',when:'The crystal hits the rival and breaks',want:'a piece of crystal or thick glass breaking on stone, short'},
    {name:'rw_hero_nip',when:'His little drake nips the rival',want:'a small animal bite: a quick snap of jaws, small but with teeth'},
    {name:'rw_hero_petyelp',when:'The rival bats the drake away',want:'a small creature squawking as it is hit, short, more lizard or bird than dog'}],
  needs:[],
  weak:'His fights are long (about 22 seconds on the first rung) and he reaches the drake in about five fights out of six, usually after fifteen seconds. The four small gems under him are still a bar of a kind, though made of gems. The shield is a red and steel one from a knight\'s set: on a blue fighter it stands out, but it is not his colour.'
};

// ----- Witch: the game's rules, every moment heard once -----
// Her rules are the game's own (BEHAVE.witch of brawl-pack11.js runs unchanged). What changes is what is heard: each
// bolt, a bolt landing, the hex cast, the rival turned into a toad, the toad stamped on, the hex ending, a hex that
// found nobody. Until now a bolt shared the hex's sound played at another pitch, a toad was a croak from the library
// and the end of the hex a pop.
const RG7_WITCH=BEHAVE.witch;
FIGHTERS.witch={...FIGHTERS.witch,sfx:{hit:'',shot:'rw_witch_bolt'}};
BEHAVE.witch={
  init(f,m){RG7_WITCH.init(f,m)},
  tick(f,e,m,rage){
    const S=f.s,n0=m.events.length,had=!!S.hx;
    RG7_WITCH.tick(f,e,m,rage);
    rg7voice(m,n0,f.i,ev=>{
      if(ev.k!=='snd')return;
      if(ev.n==='cast')rg7as(ev,'rw_witch_hex',1);
      else if(ev.n==='swish')rg7as(ev,'rw_witch_bolt',.45);  // one of the quick bolts she pelts a toad with
      else if(ev.n==='croak')rg7as(ev,'rw_witch_toad',1);
      else if(ev.n==='pop')rg7as(ev,'rw_witch_unhex',.7);
    });
    if(had&&!S.hx&&!(S.toad>0))rg7snd(m,'rw_witch_fizzle',f,f.i,.4);      // the hex ran out before it found the rival
  },
  guard:RG7_WITCH.guard,
  touch:RG7_WITCH.touch,
  dealt(f,v,dmg,m){rg7snd(m,f.s.toad>0&&gap(f,v)<f.r+v.r+3?'rw_witch_stomp':'rw_witch_hit',v,f.i,rg7vol(dmg))}};
REWORK.witch={
  idea:'',
  mech:'',
  look:'',
  sound:'Nothing in her rules changed. Every moment now has one sound of its own to choose.',
  sounds:[
    {name:'rw_witch_bolt',when:'She flicks a bolt from her staff (they come fast while the rival is a toad)',want:'a small magic bolt thrown from a wooden staff: a short soft whip of air with a faint sparkle, light enough to repeat three times a second'},
    {name:'rw_witch_hit',when:'A bolt lands on the rival',want:'a small soft burst, like a snowball or a bag of powder hitting, not electric'},
    {name:'rw_witch_hex',when:'She casts the hex: a slow green flame that bends towards the rival',want:'a witch casting: a low breathy whoosh that rises, about a second, with a hint of a cackle or a whisper under it'},
    {name:'rw_witch_toad',when:'The hex lands and the rival turns into a toad',want:'a wet magical pop followed at once by one deep toad croak (a big toad, not a small frog chirp)'},
    {name:'rw_witch_stomp',when:'She runs over the toad',want:'a boot stamping on something soft and wet: one squelch'},
    {name:'rw_witch_unhex',when:'The hex ends and the rival is itself again',want:'a quick pop of air, like a cork, with a small upward swish'},
    {name:'rw_witch_fizzle',when:'The hex runs out before it finds the rival',want:'a small flame going out: a short soft hiss, quiet'}],
  needs:[],
  weak:'Her bolts come three or four a second while the rival is a toad: the bolt sound has to be one that can repeat that fast (the quick ones are played quieter). Her look and rules are untouched.'
};

// ----- Cultist: the game's rules, every moment heard once; a blow snuffs one candle -----
// The game's behaviour runs unchanged but for how a blow on the Cultist is paid out. In the game a blow set the chant
// back one second (one blow in a second and a half at most), and nothing was seen or heard: the chant slid back by
// part of a candle. The amounts are the same here, but they are paid in whole candles: each blow that counts adds
// its second to a debt, and when the debt is a candle's worth (one second on the first rung, so every blow; two on
// rung 11, three on rung 21, where the rite is that much longer) a candle is snuffed, seen and heard.
const RG7_CULT=BEHAVE.cultist;
let rg7inRite=0;                                           // the Cultist's own step is running (a blow dealt now is a fiend's, not his dagger's)
FIGHTERS.cultist={...FIGHTERS.cultist,long:0.135,long3:0.337,
  desc:'Lights five candles as it chants. When all five burn a fiend with a blade rises to hunt the rival. Blows on the Cultist snuff its candles.',
  sfx:{hit:'',shot:''}};
const rg7lit=S=>Math.min(5,Math.floor(S.p/S.need*6));
BEHAVE.cultist={
  init(f,m){RG7_CULT.init(f,m);f.s.out=-9;f.s.cht=-9;f.s.debt=0},
  tick(f,e,m,rage){
    const S=f.s,n0=m.events.length,lit0=rg7lit(S),born0=S.n;
    rg7inRite++;
    try{RG7_CULT.tick(f,e,m,rage)}finally{rg7inRite--}
    rg7voice(m,n0,f.i,ev=>{
      if(ev.k==='spawn')return false;                      // (the fiend's own sound is the one heard)
      if(ev.k!=='snd')return;
      if(ev.n==='chant')return false;
      if(ev.n==='dark')rg7as(ev,'rw_cult_rise',1);
      else if(ev.n==='banish')rg7as(ev,'rw_cult_banish',1);
      else if(ev.n==='tin')rg7as(ev,'rw_cult_drop',.4);
      else if(ev.n==='punch'||ev.n==='heavy'||ev.n==='slash')rg7as(ev,'rw_cult_fiendhit',.7);
    });
    const lit=rg7lit(S);
    if(S.n===born0&&lit>lit0){                             // a candle catches; the chant is heard as the first one does
      rg7snd(m,'rw_cult_candle',f,f.i,.45);
      if(lit===1&&m.t-S.cht>4){S.cht=m.t;rg7snd(m,'rw_cult_chant',f,f.i,.7)}
    }
  },
  hurt(f,src,dmg,m){
    const S=f.s;
    if(S.lock>0||S.p<=0)return;
    const lit0=rg7lit(S),c=S.need/6;
    S.lock=1.5;S.debt+=1;
    while(S.debt>=c&&S.p>0){S.debt-=c;S.p=Math.max(0,S.p-c)}
    if(S.p<=0)S.debt=0;
    if(rg7lit(S)<lit0){S.out=m.t;S.outk=lit0-1;rg7snd(m,'rw_cult_snuff',f,f.i,.7)}
  },
  dealt(f,v,dmg,m){rg7snd(m,rg7inRite?'rw_cult_stab':'rw_cult_dagger',v,f.i,rg7vol(dmg))}};
REWORK.cultist={
  idea:'',
  mech:'One thing is clearer: a blow on the Cultist now snuffs a whole candle, which you see go out and hear (in the long fights high on the ladder it takes two or three blows to snuff one). Before, a blow took a second off the chant and nothing showed it. The amounts are the same, and everything else is as it was: when all five burn, a fiend with a blade rises.',
  look:'',
  sound:'Nine moments, each with a new name: the chant, a candle catching, a candle snuffed, the fiend rising, its stab, the Cultist\'s own dagger, a fiend struck, a fiend torn away, its dagger dropping.',
  sounds:[
    {name:'rw_cult_chant',when:'The first candle lights: the chant begins',want:'a few low male voices chanting one slow phrase in a stone room, about two seconds, quiet and steady, no music'},
    {name:'rw_cult_candle',when:'Another candle catches',want:'a wick catching fire: one small soft puff of flame, quiet'},
    {name:'rw_cult_snuff',when:'A blow on the Cultist snuffs a candle',want:'a candle blown out hard: a short sharp puff of breath and the flame gone'},
    {name:'rw_cult_rise',when:'All five burn: a fiend rises',want:'something heavy bursting up through a stone floor with a deep growl: a rumble, a crack and a low snarl, about a second'},
    {name:'rw_cult_stab',when:'A fiend stabs the rival',want:'a short hard dagger stab into something solid, with a low grunt under it'},
    {name:'rw_cult_dagger',when:'The Cultist cuts the rival with its own dagger',want:'a small quick knife cut, light and dry'},
    {name:'rw_cult_fiendhit',when:'The rival strikes a fiend',want:'a blade hitting thick hide: a dull chop and a hiss of pain'},
    {name:'rw_cult_banish',when:'A fiend is cut down or its time ends: it is torn out of the world',want:'a creature shrieking as it is pulled down a hole: a falling howl that is cut off, under a second'},
    {name:'rw_cult_drop',when:'A dead fiend\'s dagger lands on the floor',want:'a small dagger dropped on a stone floor: one light ring and a clatter, quiet'}],
  needs:[],
  weak:'A candle catching is heard about fifteen times a fight (under one a second, played quietly): if that is too much it can be cut to the first and the fifth. Its candles are still drawn in code; a model candle was fetched (Kay Lousberg, CC0) but not baked or used. The Cultist was already heavily dialled up for the long fights high on the ladder; that is the game\'s, not new.'
};

// ----- Houndmaster: the game's rules, every moment heard once -----
// Its rules are the game's own (BEHAVE.hound of brawl-pack11.js runs unchanged). Heard now, each once: the whistle,
// the hound's bark as it sets off (a quarter of a second after the whistle, not on top of it), the clamp, each tug
// while it holds on, the master's spear, a hound's yelp when the rival strikes it, a whimper when one is lost. The
// word "Whistle" is gone (the whistle is heard; the owner wants few words over a fight).
const RG7_HOUND=BEHAVE.hound;
FIGHTERS.hound={...FIGHTERS.hound,sfx:{hit:'',shot:''}};
BEHAVE.hound={
  init(f,m){RG7_HOUND.init(f,m);const S=f.s;S.bk=-1;S.hn=0},
  tick(f,e,m,rage){
    const S=f.s,n0=m.events.length;
    RG7_HOUND.tick(f,e,m,rage);
    let clamp=null;
    rg7voice(m,n0,f.i,ev=>{
      if(ev.k==='spawn')return false;
      if(ev.k==='text'){
        if(ev.txt==='Whistle')return false;
        if(ev.txt==='Held')clamp=ev;
        return;
      }
      if(ev.k!=='snd')return;
      if(ev.n==='rise'){rg7as(ev,'rw_hound_whistle',.8);S.bk=.25}
      else if(ev.n==='bark'){
        if(ev.r>1.5)rg7as(ev,'rw_hound_yelp',.7);          // struck by the rival's weapon
        else if(ev.v===.7)rg7as(ev,'rw_hound_bark',.6);    // a new hound comes to heel
        else return false;                                 // the bark at the whistle: it comes a moment later (below)
      }
    });
    if(clamp)rg7snd(m,'rw_hound_clamp',clamp,f.i,.9);
    if(S.bk>=0){S.bk-=DT;if(S.bk<0)rg7snd(m,'rw_hound_bark',f,f.i,.9)}
    let have=0;for(const q of m.minions)if(q.own===f.i&&q.kind==='hound')have++;
    if(have<S.hn)rg7snd(m,'rw_hound_down',f,f.i,.6);       // one has been killed
    S.hn=have;
  },
  dealt(f,v,dmg,m){
    const S=f.s;
    RG7_HOUND.dealt(f,v,dmg,m);
    if(!S.bite)rg7snd(m,'rw_hound_spear',v,f.i,rg7vol(dmg));
    else{
      // its first bite, as it clamps on, is heard as the clamp (the tick, above); the bites after it are tugs
      let first=false;
      for(let k=m.events.length-1;k>=0&&k>=m.events.length-8;k--){const ev=m.events[k];if(ev.k==='text'&&ev.txt==='Held'&&ev.i===f.i){first=true;break}}
      if(!first)rg7snd(m,'rw_hound_tug',v,f.i,.6);
    }
  }};
REWORK.hound={
  idea:'',
  mech:'',
  look:'',
  sound:'Nothing in its rules changed. Every moment now has one sound of its own to choose, and the word "Whistle" no longer shows (the whistle is heard).',
  sounds:[
    {name:'rw_hound_whistle',when:'The master whistles the hound onto the rival',want:'a sharp two-finger whistle, one short rising note, a real person whistling'},
    {name:'rw_hound_bark',when:'The hound sets off after the whistle (and when a new hound arrives)',want:'one deep bark from a big dog such as a mastiff or a shepherd, never a small dog or a puppy'},
    {name:'rw_hound_clamp',when:'The hound catches the rival and clamps on',want:'a big dog snarling and its jaws snapping shut: a snarl ending in a hard bite'},
    {name:'rw_hound_tug',when:'The hound tugs and drags at the rival it is holding (about every half second)',want:'a big dog growling through its teeth as it shakes something, short, low'},
    {name:'rw_hound_spear',when:'The master\'s spear lands on the rival',want:'a spear thrust going in: a quick hard stab with a wooden shaft behind it'},
    {name:'rw_hound_yelp',when:'The rival strikes the hound and it lets go',want:'a big dog yelping once in pain, short, a low yelp and not a squeal'},
    {name:'rw_hound_down',when:'A hound is killed',want:'a big dog whimpering as it goes down, short and falling'}],
  needs:[],
  weak:'The first bark is held back a quarter of a second after the whistle so the two are not on top of each other. When a hound is killed the game\'s own small tick is still heard with the new whimper (it comes from the rules for every minion). Its look and rules are untouched.'
};

// ----- King: nothing in the rules changes (see the drawing half) -----
REWORK.king={
  idea:'',
  mech:'His rules are exactly the game\'s. Two things are drawn so that the crown changing heads is plain: the crown sits more and more askew as blows loosen it (so you can see it is about to come off), and when someone rolls over it, it jumps up off the floor onto that head, large for a moment, before it settles.',
  look:'',
  sound:'',
  sounds:[
    {name:'metal',when:'His sword lands on the rival (unchanged)',want:'kept: the game\'s sword-on-armour hit'},
    {name:'tin',when:'The crown is knocked off a head (unchanged)',want:'kept: a light metal ring as the crown is struck off'},
    {name:'crown',when:'Somebody puts the crown on (unchanged)',want:'kept: the game\'s crowning sound'},
    {name:'clang',when:'A guard turns a weapon aside (unchanged: the game\'s clash of two weapons)',want:'kept: steel on steel'}],
  needs:[],
  weak:'A heavy hitter knocks the crown off with one blow, so the crown is only seen loosening against rivals that hit lightly. Nothing in his rules or sounds changed. The reworked Elf beats him eight or nine times in ten: his guards stop weapons, not arrows.'
};

// ---------- art ----------
// Drawn the way the game's current art is: the ball and its emblem are the game's; what a fighter carries is a model
// picture from art/weapons, set into the ball's side; minions are small balls of the same painted stone; fire is the
// engine's real fire (FX.flame). No glow, no smoke, no dotted lines, no ring round anything, nothing drawn behind a
// thing in flight. Everything draws with g, the current context. Nothing here writes to a fighter or to the match
// (but for the `rest` hooks, which the page calls only after a fight is decided).
// ART does not exist when this file is read in the tests: rg7setup() names the pictures the first time something of
// this pack is drawn. It also takes the Orc's axe out of the game's own table of held weapons, so that this file can
// draw it (it changes colour); that happens only when this pack's Orc is the one being drawn.
let rg7ready=false;
const rg7art=()=>typeof ART!=='undefined'&&!!ART&&!!ART.ok;
// The pictures this pack baked for itself (tools/bake/bake.js, from CC0 models: see reports/rework/g7-notes.md):
// the Orc's hooked axe, the Elf's gilded bow and long knives, the Dwarf's iron cannon, the Adventurer's round shield.
const RG7_AXE='rg7axe',RG7_KNIFE='rg7knife',RG7_GUN='rg7cannon',RG7_SHIELD='rg7shield',RG7_BOWPIC='rg7bow',RG7_ARROW='rg7arrow';
function rg7setup(){
  if(rg7ready||!rg7art())return;
  rg7ready=true;
  try{
    if(ART.HELD&&ART.HELD.orc)delete ART.HELD.orc;
    if(ART.register){ART.register('rg7axe',[194,166]);ART.register('rg7knife',[194,50]);ART.register('rg7arrow',[194,64]);ART.register('rg7cannon',[194,112,170,17,8]);ART.register('rg7bow',[194,76,170,102,8]);ART.register('rg7shield',[110,104,96,57.6,1])}
    if(ART.use){ART.use('orc',[RG7_AXE]);ART.use('elf',[RG7_BOWPIC,RG7_ARROW,RG7_KNIFE]);ART.use('dwarf',[RG7_GUN]);ART.use('hero',['sword1','sword2',RG7_SHIELD,'crystal','ice'])}
  }catch(err){}
}
const rg7now=()=>typeof NOW==='number'?NOW:0;
const rg7ink=a=>{if(typeof resetInk==='function')resetInk(a);else g.globalAlpha=a};
// a model picture anywhere (as ART.drawAt takes it); false until it has arrived
function rg7pic(name,x,y,an,len,o){
  rg7setup();
  const T=rg7art()?ART.strip(name):null;if(!T)return false;
  const a=g.globalAlpha;ART.drawAt(g,T,x,y,an,len,a,o);rg7ink(a);return true;
}
// a model picture set into a ball's side as the game sets a weapon (b: anything with x, y and r), `sink` further in;
// o.tint colours it, o.flat leaves its shadow out
function rg7held(b,name,an,len,sink,o){
  rg7setup();
  const T=rg7art()?ART.strip(name):null;if(!T)return false;
  const a=g.globalAlpha,d=b.r*.9-(sink||0);
  ART.drawAt(g,T,b.x+Math.cos(an)*d,b.y+Math.sin(an)*d,an,len+b.r*.1,a,Object.assign({cut:b,ball:b,lift:b.r*.5},o||{}));
  rg7ink(a);return true;
}
// a small ball of the fighters' own painted stone (with the emblem of `key`, or none); hit: it flashes pale; bare: no shadow
function rg7ball(x,y,r,key,col,hit,bare){
  rg7setup();
  if(rg7art()&&typeof PX==='number'){
    try{
      const pic=ART.ball(key,col,ART.size(r*2*PX));
      if(pic){const a=g.globalAlpha;ART.drawBall(g,pic,x,y,r,a,!!hit,!bare);rg7ink(a);return true}
    }catch(err){}
  }
  g.fillStyle=hit?'#e9c9c9':col;g.strokeStyle='#090b0d';g.lineWidth=Math.max(.5,r*.08);g.beginPath();g.arc(x,y,Math.max(.5,r),0,RG7_TAU);g.fill();g.stroke();
  return false;
}
function rg7shadow(x,y,rx,ry,a){
  const al=g.globalAlpha;
  g.globalAlpha=al*(a===undefined?.45:a);g.fillStyle='#000';g.beginPath();g.ellipse(x,y,Math.max(.2,rx),Math.max(.2,ry),0,0,RG7_TAU);g.fill();g.globalAlpha=al;
}
// a small white four-pointed glint
function rg7glint(x,y,s){
  if(!(s>.2))return;
  g.fillStyle='#ffffff';g.beginPath();
  g.moveTo(x,y-s);g.lineTo(x+s*.22,y-s*.22);g.lineTo(x+s,y);g.lineTo(x+s*.22,y+s*.22);g.lineTo(x,y+s);g.lineTo(x-s*.22,y+s*.22);g.lineTo(x-s,y);g.lineTo(x-s*.22,y-s*.22);
  g.closePath();g.fill();
}
// the plain steel blade the game draws where there are no pictures (the tests)
function rg7blade(f,A,an){if(!rg7art()&&typeof turned==='function'&&typeof steelBlade==='function'&&A.l>1){turned(f,an);steelBlade(f.r,A.l,2.3);g.restore()}}
const rg7flame=(x,y,r,ph,rot)=>typeof FX!=='undefined'&&FX.flame?FX.flame(g,x,y,r,ph,rot):false;

// ----- Orc: the fury is in its skin and in its axe -----
// The owner marked the old look 3: an ordinary axe with a little fire on it. Now the fury is seen on the Orc itself.
// Calm, it is its own green and its axe is cold steel. With each level its painted stone goes through olive and
// rust to an angry red (the same ball, repainted: the emblem stays white), and its axe heats from steel to red-hot.
// At the top the axe head burns with real fire and sheds embers. Cooling, it comes back down the same steps. Each
// change takes a third of a second, so a level is a step you can see and not a jump.
const RG7_SKIN=['#4f7a54','#7c883c','#b08a2e','#c4662a','#cc4424','#d42a22'],RG7_HEAT=[null,'#ffe2bd','#ffc68a','#ffa35c','#ff7f3e','#ff5a2a'];
// the level it shows now and the one it is changing from or to: [steady level, other level, how much of the other shows]
function rg7fury(f,m){
  const S=f.s,n=S.n||0,t=(m&&m.t)||0,up=(t-S.up)/.3,dn=(t-S.dn)/.4;
  if(up<1&&S.up>=S.dn)return [n-1,n,rg7ease(up)];
  if(dn<1&&S.dn>S.up)return [n,n+1,1-rg7ease(dn)];
  return [n,n,0];
}
function rg7axeAt(f){
  const A=f.arms&&f.arms[0];
  if(!A||A.extra||!(A.l>4))return null;
  const an=f.ang*A.rate+A.a,d=f.r+A.l*.8;
  return [f.x+Math.cos(an)*d,f.y+Math.sin(an)*d,an,A.l];
}
LOOKS.orc={
  back(f){rg7setup()},
  arm(f,A,x1,y1,x2,y2,an){rg7blade(f,A,an)},
  over(f,m){
    const S=f.s,F=rg7fury(f,m),al=g.globalAlpha;
    const lv=n=>n<=0?0:Math.min(5,Math.max(1,Math.round(n/Math.max(1,S.max||5)*5)));      // which of the five looks a level is (its own upgrade adds levels, not looks)
    // its skin
    if(rg7art()&&typeof PX==='number'&&!f.gone){
      const paint=(n,a)=>{
        const k=lv(n);if(k<=0||a<=.01)return;
        try{const pic=ART.rolling(f,RG7_SKIN[k],ART.size(f.r*2*PX),f.x,f.y,f.r);if(pic)ART.drawBall(g,pic,f.x,f.y,f.r,al*a,f.flash>0,false)}catch(err){}
      };
      paint(F[0],1);if(F[2]>0&&lv(F[1])!==lv(F[0]))paint(F[1],F[2]);
      rg7ink(al);
    }
    // its axe: steel, then hotter
    const A=f.arms[0];
    if(A&&!A.extra&&A.l>.02){
      const an=f.ang*A.rate+A.a,k0=lv(F[0]),k1=lv(F[1]);
      if(!rg7held(f,RG7_AXE,an,A.l,0,k0>0?{tint:RG7_HEAT[k0]}:null))return;
      if(F[2]>0&&k1!==k0){g.globalAlpha=al*F[2];rg7held(f,RG7_AXE,an,A.l,0,k1>0?{tint:RG7_HEAT[k1],flat:true}:{flat:true});g.globalAlpha=al}
    }
    // full frenzy: the head of the axe burns
    const n=S.n||0;
    if(n>=(S.max||5)&&!f.gone){
      const H=rg7axeAt(f);if(!H)return;
      const t=rg7now(),s=Math.sin(H[2]),c=Math.cos(H[2]),w=H[3]*.2;
      for(let j=0;j<3;j++){
        const u=j-1,v=t*(1.5+.21*j)+j*.37,ph=.26+.2*(v%1),sz=11*(.8+.15*j);
        rg7flame(H[0]-s*u*w,H[1]+c*u*w-sz*.45,sz,ph,j*1.3+f.i*5+Math.floor(t*6+j)*2.1);
      }
      g.globalAlpha=al;
    }
  },
  amb(f,e,m,dt){                                          // embers off the burning axe
    if(m.over||f.gone||typeof FX==='undefined'||!((f.s.n||0)>=(f.s.max||5)))return;
    const H=rg7axeAt(f);if(!H)return;
    for(let n=FX.due(f.i,'rg7o',9,dt);n>0;n--)FX.embers(H[0]+(Math.random()-.5)*8,H[1]+(Math.random()-.5)*8,1,Math.random()<.4?'#ffd27a':'#ff7a2a',{life:.5});
  },
  // After a fight: its fury cools as it does when it lands no blow, but without the wait and faster (a level every two
  // fifths of a second). Levels that never cool (its own upgrade) stay.
  rest(f,m,won,t,first){
    const S=f.s;
    if(S.up===undefined)return;
    S.up-=DT;S.dn-=DT;                                     // (the fight's clock has stopped; a change still takes its third of a second)
    if(!won||!(S.n>S.min))return;
    if(first||S.t>.4)S.t=.4;
    S.t-=DT;
    if(S.t<=0){S.n--;S.t=.4;S.said=0;S.dn=m.t;rg7frenzy(f,m)}
  }};

// ----- Elf: the bow with its arrows on the string, and the two knives -----
// The bow is the game's bow picture, larger than the Archer carries it (a longbow as tall as she is), held across her
// front towards the rival. The arrows she nocks are seen on it, one, two, three, fanned as they will fly, and drawn
// back as she pulls. When the rival is close the bow sinks back into the ball and two long knives slide out of her
// sides (they are real weapons: where a knife is drawn is where it cuts).
const RG7_BOW=54;
LOOKS.elf={
  back(f){rg7setup()},
  arm(f,A,x1,y1,x2,y2,an){rg7blade(f,A,an)},
  over(f,m){
    const S=f.s,a=f.aim,c=Math.cos(a),s=Math.sin(a),r=f.r,kn=rg7ease(S.kn||0);
    if(S.in&&S.kv)for(const A of S.kv)if(A.l>.5)rg7held(f,RG7_KNIFE,f.ang*A.rate+A.a,S.kl,S.kl-A.l);      // the knives
    if(kn>=1)return;
    // the bow: in her hand, or on its way into the ball
    const d=r+6-kn*(r+2),len=RG7_BOW*(1-.5*kn);
    rg7pic(RG7_BOWPIC,f.x+c*d,f.y+s*d,a+1.5708,len,kn>0?{cut:f,ball:f}:{ball:f});
    const n=S.n||0;
    if(n>0&&kn<=0){
      const N=3+(f.sig||0),pull=5*rg7ease((S.nk||0)/RG7_NOCK),d0=r-7-pull;
      for(let k=0;k<n;k++){
        const an=a+(k-(N-1)/2)*RG7_FAN*1.6/(2+.4*(f.sig||0));
        rg7pic(RG7_ARROW,f.x+c*d0,f.y+s*d0,an,28,{flat:true});
      }
    }
  },
  top(f,m){                                               // arrows in flight
    for(const q of f.s.ar){
      const c=Math.cos(q.an),s=Math.sin(q.an);
      rg7pic(RG7_ARROW,q.x-c*23,q.y-s*23,q.an,25,{lift:4});
    }
  },
  // After a fight: the arrows on the string are put away, the knives go back, arrows in the air fly on.
  rest(f,m,won){
    const S=f.s,A=S.ar;
    if(!A)return;
    S.nk=-1;S.n=0;S.mode=0;
    if(!won){A.length=0;return}
    if(S.kn>0)S.kn=Math.max(0,S.kn-DT/RG7_KT);
    rg7knives(f);
    for(let i=A.length-1;i>=0;i--){const q=A[i];q.x+=q.vx*DT;q.y+=q.vy*DT;if(q.x<-30||q.x>AW+30||q.y<-30||q.y>AW+30)A.splice(i,1)}
  }};

// ----- Dwarf: the hand cannon, its fuse, and the iron ball -----
// The cannon is the banded barrel and flared muzzle of the gun2 model, half as big again as the game draws it: its
// stock and body are inside the ball (cut off at the rim) and the barrel stands out as far as the ball is wide. It
// points where the rules say it points (it comes round slowly), and jumps back as it fires. While the fuse burns, a
// cord at the breech burns down towards the gun with a real flame at its end. The ball is a ball of the game's own
// stone in iron grey: red-hot as it leaves the gun and a step cooler for each wall it has struck, so the bounces it
// has left are seen on the ball itself.
const RG7_GUNL=56,RG7_HOT=['#3a3d42','#93503a','#e0602a'];
// where the fuse is burning: [x, y] of the flame, or null
function rg7fuse(f){
  const S=f.s;
  if(!(S.fz>=0)||S.ga===null||S.ga===undefined)return null;
  const a=S.ga,c=Math.cos(a),s=Math.sin(a),p=1-Math.min(1,S.fz/RG7_FUSE),bx=f.x+c*(f.r+3),by=f.y+s*(f.r+3),sd=f.i?-1:1;
  return [bx-s*sd*(3+9*p)-c*3*p,by+c*sd*(3+9*p)-s*3*p,bx,by,sd];
}
LOOKS.dwarf={
  back(f){rg7setup()},
  over(f,m){
    const S=f.s,a=S.ga===null||S.ga===undefined?f.aim:S.ga,c=Math.cos(a),s=Math.sin(a),r=f.r,L=RG7_GUNL,back=S.fl>0?7*S.fl/.3:0,d=r*.955-99*L/170-back;      // (the picture's carriage and breech are inside the ball: the rim cuts it just ahead of the trunnions)
    if(!rg7pic(RG7_GUN,f.x+c*d,f.y+s*d,a,L,{cut:f,ball:f,lift:r*.4})&&typeof barrel==='function'){barrel(f,a,6,18,false);rg7ink(g.globalAlpha)}
    const Z=rg7fuse(f);
    if(Z){                                                // the fuse: what is left of the cord, and the flame at its end
      g.strokeStyle='#2a2118';g.lineWidth=1.5;g.lineCap='round';g.beginPath();g.moveTo(Z[2],Z[3]);g.quadraticCurveTo(Z[2]-s*Z[4]*3,Z[3]+c*Z[4]*3,Z[0],Z[1]);g.stroke();
      g.strokeStyle='#8a6a48';g.lineWidth=.5;g.beginPath();g.moveTo(Z[2],Z[3]);g.quadraticCurveTo(Z[2]-s*Z[4]*3,Z[3]+c*Z[4]*3,Z[0],Z[1]);g.stroke();
      const t=rg7now(),al=g.globalAlpha;
      rg7flame(Z[0],Z[1]-2.5,5.5,.28+.18*((t*3.1)%1),Math.floor(t*9)*2.1);
      rg7glint(Z[0],Z[1],2.6+1.2*Math.sin(t*31));
      g.globalAlpha=al;
    }
  },
  top(f,m){
    const al=g.globalAlpha;
    for(const q of f.s.b){
      const k=q.n0>0?Math.max(0,q.n)/q.n0:0,hot=k>=1?2:k>0?1:0;      // fresh from the gun, struck a wall, on its last flight
      rg7ball(q.x,q.y,q.r,'rg7shot',RG7_HOT[hot]);
    }
    g.globalAlpha=al;
  },
  amb(f,e,m,dt){                                          // the fuse spits sparks
    if(m.over||f.gone||typeof FX==='undefined')return;
    const Z=rg7fuse(f);if(!Z)return;
    for(let n=FX.due(f.i,'rg7z',26,dt);n>0;n--)FX.sparks(Z[0],Z[1],1,Math.random()<.5?'#fff1c9':'#ffb347',{lo:30,hi:120,life:.22,size:1});
  },
  // After a fight: a lit fuse goes out, the gun comes forward from its kick, a ball in the air flies on and breaks
  // on the next wall.
  rest(f,m,won){
    const S=f.s,B=S.b;
    if(!B)return;
    S.fz=-1;
    if(S.fl>0)S.fl-=DT;
    if(!won){B.length=0;return}
    for(let i=B.length-1;i>=0;i--){
      const q=B[i];
      q.x+=q.vx*DT;q.y+=q.vy*DT;
      if(q.x<q.r||q.x>AW-q.r||q.y<q.r||q.y>AW-q.r){
        m.events.push({k:'fx',n:'shards',x:rg7clamp(q.x,q.r),y:rg7clamp(q.y,q.r),num:9,col:'#4a4e55',spread:6.3,lo:60,hi:200,size:2.6,i:f.i});
        rg7snd(m,'rw_dwarf_break',q,f.i,.5);
        B.splice(i,1);
      }
    }
  }};

// ----- Adventurer: what he has earned, as objects -----
// The owner marked the old look 4. What was wrong: the gems, the bar and the level's glow were shapes drawn in code,
// the shield was small, and a new thing grew slowly into place. Now:
//   - experience is a cut blue gem (a model picture): it lies on the floor, flies to him when he earns it, and the
//     four small gems under him are the levels to come: dark until he reaches them, filling with blue, gold when won;
//   - a thing a level adds is there at once and large (half as big again for a third of a second, with a glint), then
//     settles: the shield on the arm opposite his sword, the greatsword in place of the short sword, the crystal
//     circling him, the little drake at his side.
const RG7_BLUE='#3fb4ff',RG7_SOCKET='#3a4350',RG7_WON='#ffc94a';
// how much larger than itself a thing is drawn just after the level that brought it (1 = settled), and how new it is (1..0)
function rg7new(f,m,lv){const t=(((m&&m.t)||0)-(f.s.at[lv]||0))/.34;return t>=1||t<0?0:1-rg7ease(t)}
// a gem w across at (x,y); o: tint, lift, share (only that much of it from the left: the level filling)
function rg7gem(x,y,w,tint,lift,share){
  if(w<.6)return false;
  const o={tint,snap:true};
  if(lift>0)o.lift=lift;else o.flat=true;
  if(share!==undefined&&share<1)o.upto=(Math.max(2,share*88)-43.92)/36+1e-4;     // (the picture is 88 wide, 36 to its unit, its middle 43.92 in)
  return rg7pic('ice',x,y,0,w/2.44,o);
}
function rg7barAt(f){
  const W=6.6,GAP=1.2,tw=4*W+3*GAP,x0=Math.min(AW-tw-2,Math.max(2,f.x-tw/2)),y0=Math.min(AW-W/2-2,f.y+f.r+7.5);
  return [x0,y0,W,GAP];
}
LOOKS.hero={
  back(f){rg7setup()},
  arm(f,A,x1,y1,x2,y2,an){rg7blade(f,A,an)},
  under(f,m){                                             // the gems lying about the floor
    const t=rg7now();
    for(const q of f.s.gems){
      const k=q.o?1-rg7ease(q.o/.3):rg7ease(q.t/.3);       // one rises out of the floor, and sinks back when there is nothing left to learn
      if(!rg7gem(q.x,q.y,13*k,RG7_BLUE,1.8*k)){g.fillStyle=RG7_BLUE;g.beginPath();g.arc(q.x,q.y,4*k,0,RG7_TAU);g.fill()}
      if(k>=1)rg7glint(q.x-2,q.y-2.6,1.2+1.6*Math.max(0,Math.sin(t*3.3+q.rot*7)));
    }
  },
  over(f,m){
    const S=f.s,r=f.r,A=f.arms[0],al=g.globalAlpha;
    if(A&&!A.extra&&A.l>.02){                              // his sword: short and plain, then the greatsword
      const an=f.ang*A.rate+A.a,nw=S.lv>=3?rg7new(f,m,3):0;
      rg7held(f,S.lv>=3?'sword2':'sword1',an,A.l);
      if(nw>0)rg7glint(f.x+Math.cos(an)*(r+A.l*.8),f.y+Math.sin(an)*(r+A.l*.8),7*nw);
    }
    if(S.lv>=2){                                          // the shield, on the arm opposite the sword
      const nw=rg7new(f,m,2),a=f.ang+Math.PI,R=r*.6*(1+.5*nw),cx=f.x+Math.cos(a)*r*.95,cy=f.y+Math.sin(a)*r*.95;
      if(!rg7pic(RG7_SHIELD,cx,cy,0,R*2.04,{ball:f,lift:4})){g.fillStyle='#b98a4a';g.strokeStyle='#5a3d1c';g.lineWidth=1;g.beginPath();g.arc(cx,cy,R,0,RG7_TAU);g.fill();g.stroke()}
      if(S.cl>0||nw>0){g.globalAlpha=al*Math.max(S.cl>0?.5:0,nw*.7);g.fillStyle='#fff';g.beginPath();g.arc(cx,cy,R*.98,0,RG7_TAU);g.fill();g.globalAlpha=al}      // it rings; or it is new
      if(nw>0)rg7glint(cx-R*.3,cy-R*.3,6*nw);
    }
    if(S.lv>=4&&S.orb>.05){                               // the crystal, circling
      const nw=rg7new(f,m,4),k=rg7ease(S.orb)*(1+.5*nw),x=f.x+Math.cos(S.oa)*(r+10),y=f.y+Math.sin(S.oa)*(r+10);
      if(rg7pic('crystal',x,y,S.oa+1.5708,13*k,{mid:true,lift:5,ball:f}))rg7glint(x-1.5,y-2,(2+.8*Math.sin(rg7now()*6)+5*nw)*Math.min(1,k));
      else{g.fillStyle='#c46ae6';g.beginPath();g.moveTo(x,y-5*k);g.lineTo(x+3.5*k,y);g.lineTo(x,y+5*k);g.lineTo(x-3.5*k,y);g.closePath();g.fill()}
    }
  },
  top(f,m){
    const S=f.s;
    for(const q of S.b){                                  // the crystal in flight
      if(rg7pic('crystal',q.x,q.y,q.an,13,{mid:true,lift:6}))rg7glint(q.x-1.5,q.y-2,2.2);
      else{g.fillStyle='#c46ae6';g.beginPath();g.arc(q.x,q.y,3.5,0,RG7_TAU);g.fill()}
    }
    if(f.gone)return;
    // the levels to come: four small gems under him
    const B=rg7barAt(f),lit=Math.max(0,S.gl||0)/.3;
    for(let j=0;j<4;j++){
      const x=B[0]+j*(B[2]+B[3])+B[2]/2,y=B[1],won=S.lv>j+1,part=S.lv===j+1?Math.min(1,S.xp/S.need[j]):0,just=won&&j===S.lv-2?rg7new(f,m,S.lv):0,w=B[2]*(1+.6*just);
      if(!rg7gem(x,y,w,won?RG7_WON:RG7_SOCKET,won?.8:0)){g.fillStyle=won?RG7_WON:RG7_SOCKET;g.fillRect(x-B[2]/2,y-1.8,B[2],3.6)}
      if(!won&&part>0)rg7gem(x,y,w,RG7_BLUE,0,part);
      if(lit>0&&part>0&&!won)rg7glint(x-B[2]/2+B[2]*part,y,2.4*Math.min(1,lit));      // what has just been added
      if(just>0)rg7glint(x,y,5*just);
    }
    // experience on its way to him: the gem alone, rising off the floor and dropping into the row
    const j=Math.min(3,S.lv-1),tx=B[0]+j*(B[2]+B[3])+B[2]/2,ty=B[1];
    for(const q of S.fly){
      const p=Math.min(1,q.t/q.d),u=p*p,v=1-u,cx=(q.x+tx)/2,cy=Math.min(q.y,ty)-16;
      const x=v*v*q.x+2*v*u*cx+u*u*tx,y=v*v*q.y+2*v*u*cy+u*u*ty,big=q.k===2?13:q.k===0?10:7.5;
      rg7gem(x,y,big+(5-big)*u,RG7_BLUE,1.6+7*Math.sin(Math.PI*p));
    }
  },
  // After a fight he keeps everything he has earned. What was under way is finished (a greatsword being drawn, a
  // crystal coming back; a crystal in the air flies on; experience on its way arrives, but no level is won after the
  // fight). The gems on the floor sink back into it. The drake comes to heel.
  rest(f,m,won){
    const S=f.s,B=S.b,F=S.fly,G=S.gems;
    if(!B||!F||!G)return;
    if(!won){B.length=0;F.length=0;G.length=0;return}
    if(S.cl>0)S.cl-=DT;
    if(S.gl>0)S.gl-=DT;
    for(let k=0;k<S.at.length;k++)S.at[k]-=DT;               // the fight's clock has stopped; what is timed from a level goes on
    for(let i=F.length-1;i>=0;i--){
      const q=F[i];
      q.t+=DT;
      if(q.t>=q.d){F.splice(i,1);if(S.lv<5){S.xp=Math.min(S.xp+q.n,S.need[S.lv-1]*.97);S.gl=.3}}
    }
    for(let i=G.length-1;i>=0;i--){
      const q=G[i];
      if(!q.o)q.o=Math.max(DT,.3-q.t);                       // (one that was still rising goes back down from where it had got to)
      q.o+=DT;if(q.o>.3)G.splice(i,1);
    }
    if(S.grow<1){
      S.grow=Math.min(1,S.grow+DT/.25);
      const A=f.arms[0];if(A&&!A.extra&&A.l===S.wl)A.l=S.wl=S.l0*(1+.35*rg7ease(S.grow));
    }
    if(S.lv>=4){S.oa+=2.4*DT;if(S.orb<1)S.orb=Math.min(1,S.orb+DT/.9)}
    for(let i=B.length-1;i>=0;i--){const q=B[i];q.x+=q.vx*DT;q.y+=q.vy*DT;if(q.x<-24||q.x>AW+24||q.y<-24||q.y>AW+24)B.splice(i,1)}
    for(const q of m.minions)if(q.own===f.i&&q.kind==='rg7pet'){
      const c=Math.cos(f.aim||0),s=Math.sin(f.aim||0),d=f.r+q.r+7;
      if(q.stag>0)q.stag-=DT;
      q.st=0;q.born-=DT;
      p11steer(q,f,rg7clamp(f.x+s*d-c*6,q.r),rg7clamp(f.y-c*d-s*6,q.r),280,1200);
    }
  }};
if(typeof MINION_LOOKS!=='undefined'){
  // the Adventurer's drake: a little orange ball with a dragon on it, large for a moment as it arrives
  MINION_LOOKS.rg7pet=function(q,t){
    const mt=typeof MATCH!=='undefined'&&MATCH?MATCH.t:0,age=(mt-(q.born||0))/.34,nw=age>=0&&age<1?1-rg7ease(age):0;
    rg7ball(q.x,q.y,q.r*(1+.5*nw),'dragon','#e0703a',nw>.5);
    if(nw>0)rg7glint(q.x-q.r*.3,q.y-q.r*.4,6*nw);
  };
}

// ----- King: the crown, made plainer to follow (his look is the game's; only the crown's drawing is added to) -----
// Two things, so that the crown changing heads is obvious:
//   - it loosens where you can see it. The rules knock it off once its wearer has taken a set share of health since
//     putting it on; until now nothing showed how near that was. Now the crown tips over and slides towards the side
//     as that share fills: straight on a fresh head, hanging off one that is about to lose it;
//   - it arrives. When a head takes it, it leaps up from where it lay and comes down on that head, half as large
//     again for a moment, before it settles (it used simply to be there).
// What it needs to remember (who wore it last frame, when and where it was taken up) is kept here, by the match.
const rg7crowns=typeof WeakMap!=='undefined'?new WeakMap():null;
const RG7_KING=LOOKS.king;
LOOKS.king={...RG7_KING,
  top(f,m){
    const S=f.s,up=S.on===0||S.on===1;
    if(!up||!rg7crowns||typeof p11crown!=='function'){
      if(rg7crowns&&m){const C=rg7crowns.get(m)||{};C['o'+f.i]=S.on;C['x'+f.i]=S.x;C['y'+f.i]=S.y;C['n'+f.i]=S.on===-2?1:0;rg7crowns.set(m,C)}
      return RG7_KING.top.call(this,f,m);
    }
    const w=m.f[S.on],al=g.globalAlpha;
    let C=rg7crowns.get(m);if(!C){C={};rg7crowns.set(m,C)}
    const ko='o'+f.i,kt='t'+f.i;
    if(C[ko]!==S.on){                                       // it has just been taken up
      if(C[ko]!==undefined&&!C['n'+f.i]){C[kt]=m.t;C['fx'+f.i]=C['x'+f.i]===undefined?w.x:C['x'+f.i];C['fy'+f.i]=C['y'+f.i]===undefined?w.y:C['y'+f.i]}
      C[ko]=S.on;
    }
    if(!w||!(w.hp>0))return;
    if(w.gone)g.globalAlpha=al*.2;
    const need=(w===f?.18:.1)*w.max/m.len,loose=Math.max(0,Math.min(1,(S.acc||0)/need)),sd=w.i?-1:1;
    const hx=w.x+sd*w.r*.34*loose,hy=w.y-w.r*.78+w.r*.2*loose,tilt=sd*.62*loose;
    const p=C[kt]===undefined?1:Math.min(1,(m.t-C[kt])/.32);
    if(p<1){                                               // up off the floor and down onto the head
      const u=rg7ease(p),h=Math.sin(p*Math.PI)*20,x=C['fx'+f.i]+(hx-C['fx'+f.i])*u,y=C['fy'+f.i]+(hy-C['fy'+f.i])*u;
      p11crown(x,y-h,19+(w.r*1.35-19)*u,.12*(1-u),2+h*.5);
    }else{
      const big=C[kt]===undefined?0:1-rg7ease((m.t-C[kt]-.32)/.3);      // large as it lands, then its own size
      p11crown(hx,hy,w.r*.9*(1+.5*big),tilt,0);
    }
    g.globalAlpha=al;
  }};
