// Eleventh pack of fighter classes for Duel King: folk of the realm. CANDIDATE UNITS, loaded only by units.html (the
// review page); nothing in the game loads this file. Each class adds a row to FIGHTERS, a block to BEHAVE and its art to
// LOOKS. The first half is pure simulation (it loads in Node with only the game's simulation files before it); the
// second half is drawing and only runs when the page asks for it. Every top-level name here starts with p11/P11.
// Round 2 (after the owner's review of the page): the Elf leaps instead of jolting, the Adventurer's levels each add a
// thing you can see, the Cultist's fiend carries a blade, the King's crown brings a greatsword and two guards, the
// Houndmaster's hound is solid and clamps on. Every unit has sounds (`snd` events, read by the page only).
// Round 3 (the owner's second review, with sound): the Adventurer earns its levels (blows landed, blows taken, gems
// picked up off the floor: nothing comes with time), the Cultist's fiends are solid to everything the rival has and
// are torn out of the world when they die, the King's rival is no longer drawn to a fallen crown, the spell sound is
// heard once in two seconds at most, and the Portal Mage is gone.

// ---------- simulation ----------
// As in brawl-sim.js, dmg is each class's single damage dial and f.sig (0-3) is the level of its signature upgrade.
FIGHTERS.goblin ={name:'Goblin',     color:'#6fae3d',hp:100,speed:200,spin:6.5,dmg:35.07,long:-0.025,long3:-0.071,cd:.28,arms:[{a:0,l:24}],desc:'Every hit shakes gold coins out of the rival. Whoever picks a coin up heals.',sig:['Greedy','Its coins heal it more, and more of them fly'],sfx:{hit:'dagger'}};
FIGHTERS.orc    ={name:'Orc',        color:'#4f7a54',hp:100,speed:165,spin:3.6,dmg:26.12,long:-0.045,long3:-0.059,cd:.45,arms:[{a:0,l:30,head:5.8,hs:[.8,-.31,.8,.31]}],desc:'Every blow it lands makes it and its axe faster. Go four seconds without one and it cools off.',sig:['Warlord','One more level of frenzy, and one that never cools'],sfx:{hit:'axe'}};
FIGHTERS.elf    ={name:'Elf',        color:'#7fd6a8',hp:100,speed:165,spin:0,  dmg:8.11,long:0.057,long3:0.075,cd:1.8,arms:[],desc:'Hops over a blow every few seconds and answers with an arrow as it comes down.',sig:['Grace','Leaps more often'],sfx:{hit:'thorn',shot:'loose'}};
FIGHTERS.dwarf  ={name:'Dwarf',      color:'#b5651d',hp:100,speed:160,spin:0,  dmg:12.71,long:0.039,long3:0.047,cd:2.2,arms:[],desc:'Fires a hand cannon so heavy that every shot throws it backwards.',sig:['Double charge','A heavier ball and a bigger kick'],sfx:{hit:'heavy',shot:'cannon'}};
FIGHTERS.hero   ={name:'Adventurer', color:'#4f86c6',hp:100,speed:170,spin:4.6,dmg:12.37,long:0.087,long3:0.208,cd:.35,arms:[{a:0,l:28}],desc:'Earns experience from blows it lands, blows it takes and gems it picks up. Each level adds something: a shield, a greatsword, a spell, a pet.',sig:['Fast learner','Levels come sooner'],sfx:{hit:'metal'}};
FIGHTERS.witch  ={name:'Witch',      color:'#b04fa0',hp:100,speed:150,spin:0,  dmg:8.56,long:0.07,long3:0.084,cd:.6, arms:[],desc:'Turns her rival into a toad for a moment: small, slow and harmless to her, and pelts it with bolts.',sig:['Long hex','The toad lasts longer'],sfx:{hit:'soft',shot:'cast'}};
FIGHTERS.cultist={name:'Cultist',    color:'#5a2340',hp:100,speed:160,spin:5,  dmg:17.64,long:0.189,long3:0.416,cd:.4, arms:[{a:0,l:18,d:.8}],desc:'Chants a summoning. If it finishes, a fiend with a blade rises to hunt the rival. Hitting the Cultist sets it back.',sig:['Dark rite','Summons faster; a tougher fiend'],sfx:{hit:'dagger'}};
FIGHTERS.king   ={name:'King',       color:'#6f42c1',hp:100,speed:165,spin:4.4,dmg:16.35,long:0.266,long3:0.384,cd:.4, arms:[{a:0,l:38}],desc:'While it wears the crown it swings a gilded greatsword and two guards fight at its side. Knock the crown off and whoever rolls over it wears it, guards and all.',sig:['Divine right','A stolen crown comes back to the King, and on him it is worth more'],sfx:{hit:'metal'}};
FIGHTERS.hound  ={name:'Houndmaster',color:'#8b6b4a',hp:100,speed:165,spin:3.8,dmg:17.61,long:0.024,long3:0.05,cd:.5, arms:[{a:0,l:30}],desc:'Whistles its hound onto the rival: it clamps on and drags, and a held rival takes harder blows.',sig:['Pack','A second hound; then tougher hounds that hold on longer'],sfx:{hit:'slash'}};
ROSTER.push('goblin','orc','elf','dwarf','hero','witch','cultist','king','hound');

const p11clamp=(v,r)=>Math.min(AW-r,Math.max(r,v));
const P11_TAU=6.2832;
// a sound for the page (nothing in a fight reads it): n its name, o where, i whose, v how loud, r how fast it is played
function p11snd(m,n,o,i,v,r){const ev={k:'snd',n,x:o.x,y:o.y,i};if(v!==undefined)ev.v=v;if(r!==undefined)ev.r=r;m.events.push(ev)}
const p11ease=p=>p<=0?0:p>=1?1:p*p*(3-2*p);
// the angle a, turned towards b by w at most
function p11turn(a,b,w){let d=b-a;while(d>3.14159)d-=6.28318;while(d<-3.14159)d+=6.28318;return a+(d>w?w:d<-w?-w:d)}
// moves p towards (tx,ty) by s at most
function p11go(p,tx,ty,s){const dx=tx-p.x,dy=ty-p.y,d=Math.sqrt(dx*dx+dy*dy);if(d<=s||d<1e-6){p.x=tx;p.y=ty}else{p.x+=dx/d*s;p.y+=dy/d*s}}

// COMPANIONS (the Houndmaster's hound, the Adventurer's drake). The owner, of the hound: "Seems like the hound just
// goes through the player and enemy sword sometimes." So a companion is a solid thing. It is one of the game's minions
// (the rival's shots still stop on it, and the game keeps it off the rival's body), but with no homing of the game's:
// this file runs it, by turning and speeding up its velocity a little each step (it never jumps). It cannot pass
// through its master, and the rival's weapon does not pass through it: the blade bats it away the way the blade was
// going, and it slides to a stop, staggered, before it can run again.
// p11struck: has the rival's weapon just hit it? (returns that weapon's damage, or 0)
function p11struck(q,f,e,m){
  q.cd=9;q.icd=9;                                         // the game neither bites for it nor cuts it: this file does both
  if(q.stag>0)q.stag-=DT;
  if(q.wcd>0){q.wcd-=DT;return 0}
  if(e.gone)return 0;
  const G=segs(e);
  for(let k=0;k<G.length;k++){
    const g=G[k];
    if(distPS(q.x,q.y,g[0],g[1],g[2],g[3])<q.r+WEAPON_HALF||(g[4]&&distPS(q.x,q.y,g[7],g[8],g[9],g[10])<q.r+g[4])){
      const ax=g[2]-g[0],ay=g[3]-g[1],al=Math.sqrt(ax*ax+ay*ay)||1,dx=q.x-e.x,dy=q.y-e.y,d=Math.sqrt(dx*dx+dy*dy)||1;
      q.vx=-ay/al*e.dir*330+dx/d*150;q.vy=ax/al*e.dir*330+dy/d*150;
      q.stag=.5;q.wcd=.4;
      m.events.push({k:'fx',n:'sparks',x:q.x,y:q.y,num:5,col:'#fff1c9',lo:60,hi:180,i:f.i});
      return g[5]||1;
    }
  }
  return 0;
}
// p11steer: it runs for (tx,ty), no faster than vmax, changing its velocity by acc a second at most
function p11steer(q,f,tx,ty,vmax,acc){
  if(q.stag>0){                                           // knocked: it slides to a stop
    const sp=Math.sqrt(q.vx*q.vx+q.vy*q.vy),dec=900*DT;
    if(sp>dec){q.vx*=1-dec/sp;q.vy*=1-dec/sp}else{q.vx=0;q.vy=0}
  }else{
    const dx=tx-q.x,dy=ty-q.y,d=Math.sqrt(dx*dx+dy*dy)||1,want=Math.min(vmax,d*7);     // it slows as it arrives
    let ax=dx/d*want-q.vx,ay=dy/d*want-q.vy;const a=Math.sqrt(ax*ax+ay*ay),lim=acc*DT;
    if(a>lim){ax*=lim/a;ay*=lim/a}
    q.vx+=ax;q.vy+=ay;
  }
  if(f.gone)return;
  const mx=q.x-f.x,my=q.y-f.y,md=Math.sqrt(mx*mx+my*my)||1,R=f.r+q.r;      // its master is solid to it
  if(md<R){q.x=p11clamp(f.x+mx/md*R,q.r);q.y=p11clamp(f.y+my/md*R,q.r);const vn=q.vx*mx/md+q.vy*my/md;if(vn<0){q.vx-=vn*mx/md;q.vy-=vn*my/md}}
}

// Goblin: a quick knife. Every blow it lands knocks three gold coins out of the rival. They fly a little way and lie
// on the floor (eight seconds at most); the first body to roll over one takes it. The Goblin heals more from a coin
// than the rival does (the rival only has its own gold back). Nobody is drawn to a coin (Build 117, the owner: "I
// don't like units that defy natural movement like it's weird when they start drifting"; until then the Goblin
// veered towards any coin near it): a coin is taken only by rolling over it. They are shaken out on the side the
// blow came from, the Goblin's side, so most of them lie where the Goblin is and the rival has been knocked away.
BEHAVE.goblin={
  init(f){f.s.coins=[]},
  dealt(f,v,dmg,m){
    const C=f.s.coins,n=3+((f.sig+1)>>1),side=datan2(f.y-v.y,f.x-v.x);
    for(let k=0;k<n;k++){
      const a=side+(m.rnd()-.5)*2,d=v.r+14+m.rnd()*40;   // it lands 14 to 54 clear of the rival's rim, on the Goblin's side of it
      C.push({x0:v.x,y0:v.y,x:p11clamp(v.x+dcos(a)*d,8),y:p11clamp(v.y+dsin(a)*d,8),t:0,rot:m.rnd()*P11_TAU});
      if(C.length>12)C.shift();
    }
    p11snd(m,'coins',v,f.i,.55);
  },
  tick(f,e,m){
    const C=f.s.coins;
    for(let i=C.length-1;i>=0;i--){
      const q=C[i];
      q.t+=DT;
      if(q.t<.3)continue;                                 // still in the air
      if(q.t>8.3){C.splice(i,1);continue}
      const df=dhyp(q.x-f.x,q.y-f.y),who=df<f.r+4?f:!e.gone&&e.hp>0&&dhyp(q.x-e.x,q.y-e.y)<e.r+4?e:null;
      if(!who)continue;
      C.splice(i,1);
      const h=Math.min(who.max*(who===f?.025*(1+.4*f.sig):.015),who.max-who.hp);
      if(h>.05){who.hp+=h;m.events.push({k:'heal',x:who.x,y:who.y,dmg:h,i:who.i})}
      m.events.push({k:'fx',n:'flash',x:q.x,y:q.y,r:12,i:f.i});
      p11snd(m,'coin',q,f.i,.8,who===f?1:.8);
    }
  }};

// Orc: war frenzy. Each blow it lands is a level of frenzy (five at most): its axe turns faster and it runs faster,
// on whatever course it is on. Four seconds without landing a blow and it starts to cool, a level a second.
// Frenzy never turns it (Build 117, the owner: "I don't like units that defy natural movement like it's weird when
// they start drifting or moving towards the rival autonomously"; until then every level also bent its course
// towards the rival, and at five it came straight on).
function p11frenzy(f,m){
  const S=f.s,ks=1+.13*S.n,kn=1+.3*S.n;
  f.speed*=ks/S.ks;f.spin*=kn/S.kn;S.ks=ks;S.kn=kn;m.renorm(f);
}
BEHAVE.orc={
  init(f,m){const S=f.s;S.n=S.min=f.sig;S.t=0;S.ks=1;S.kn=1;S.max=5+f.sig;S.hold=4;S.said=0;if(S.n)p11frenzy(f,m)},   // Warlord: so many levels never cool
  tick(f,e,m){
    const S=f.s;
    if(S.n<=0)return;
    if(S.n>S.min){S.t-=DT;if(S.t<=0){S.n--;S.t=1;S.said=0;p11frenzy(f,m)}}      // it cools a level at a time
  },
  dealt(f,v,dmg,m){
    const S=f.s;
    S.t=S.hold;
    if(S.n>=S.max)return;
    if(S.n===0)p11snd(m,'fire',f,f.i,.7);                 // it catches fire
    S.n++;p11frenzy(f,m);
    if(S.n>=S.max&&!S.said){S.said=1;m.events.push({k:'text',x:f.x,y:f.y-f.r,txt:'Frenzy',col:'#ff8a4a',big:true,i:f.i});p11snd(m,'roar',f,f.i)}
  }};

// Elf: a bow, and quick feet. Every five and a half seconds it can hop over a blow (a real one: a twentieth of its health
// or more). The owner, of the first version (which put it a body and a half to one side in a single step): "The dodge
// could look a bit more intentional like it ducks or jumps or moves from it realistically, currently it kinda jolts
// weirdly". So now it is a leap, and it is made before the blow lands where the blow can be seen coming: a weapon about
// to reach it, a shot a tenth of a second away, a body that hurts to touch closing in. (A blow it could not see coming
// starts the same leap as it lands.) The leap is its own running, on the course it already has, sped up and slowed
// again over a quarter of a second (the speed follows half a sine wave): it rises over the blow and comes down going
// the same way. While it is in the air nothing lands on it; and as it comes down it looses an arrow at whoever
// struck. Its arrows are its own (they are not turned aside by a weapon).
// Build 117, the owner: "I don't like units that defy natural movement". Until then the leap turned it at once, to
// one side of the way straight away from the danger. Now nothing about the leap turns it: in the air it still comes
// off a wall, and off its rival's body, as any ball does.
function p11arrow(f,t,m,k,lead){
  const A=f.s.ar,d=gap(t,f)||1,L=lead?d/380*.6:0,an=datan2(t.y+t.vy*L-f.y,t.x+t.vx*L-f.x)+(lead?(m.rnd()-.5)*.12:0);
  A.push({x:f.x+dcos(an)*f.r,y:f.y+dsin(an)*f.r,vx:dcos(an)*380,vy:dsin(an)*380,an,k});
  if(A.length>12)A.shift();
  m.events.push({k:'shot',x:f.x,y:f.y,i:f.i});
}
// It leaves the floor, on the course it has. S.sv: where it is and how it is going, kept from step to step while it
// is in the air; S.fix: a blow has reached it since (see the tick).
function p11leap(f,src,m,struck){
  const S=f.s;
  S.lp=0;S.src=src;S.fix=struck?1:0;S.sv=[f.x,f.y,f.vx,f.vy,f.kx,f.ky];
  m.events.push({k:'fx',n:'leaves',x:f.x,y:f.y,num:6,jit:f.r,i:f.i});
  m.events.push({k:'text',x:f.x,y:f.y-f.r,txt:'Dodged',col:'#c8f5dc',i:f.i});
  p11snd(m,'whoosh',f,f.i,.8);
}
const P11_LEAP=.27;                                        // how long it is in the air
BEHAVE.elf={
  init(f){const S=f.s;S.ar=[];S.t=.8;S.dg=1;S.lp=-1;S.src=null;S.fix=0;S.sv=null;S.wd=1e9;S.bd=1e9},
  fast:f=>f.s.lp>=0?1+.8*dsin(3.1416*Math.min(1,f.s.lp)):1,
  tick(f,e,m,rage){
    const D=FIGHTERS.elf,S=f.s,A=S.ar;
    if(S.lp>=0){
      // A blow that reached it in the air did nothing, but the game still threw it (a weapon shoves whatever it
      // strikes): that throw is taken back before it is ever drawn, and the leap goes on along its own course, one
      // step on from where it was. (Not when the two bodies are touching: then it has bounced off its rival's body,
      // as any ball does, and that stands.)
      const P=S.sv;
      if(S.fix&&P&&(e.gone||dhyp(e.x-f.x,e.y-f.y)>f.r+e.r+2)){
        const sl=1+.8*dsin(3.1416*Math.min(1,S.lp)),lo=f.r,hi=AW-f.r;
        f.x=P[0]+(P[2]*sl+P[4])*DT;f.y=P[1]+(P[3]*sl+P[5])*DT;f.vx=P[2];f.vy=P[3];f.kx=P[4];f.ky=P[5];
        if(f.x<lo){f.x=lo;f.vx=Math.abs(f.vx);f.kx=Math.abs(f.kx)}else if(f.x>hi){f.x=hi;f.vx=-Math.abs(f.vx);f.kx=-Math.abs(f.kx)}      // (and off a wall, if that step meets one)
        if(f.y<lo){f.y=lo;f.vy=Math.abs(f.vy);f.ky=Math.abs(f.ky)}else if(f.y>hi){f.y=hi;f.vy=-Math.abs(f.vy);f.ky=-Math.abs(f.ky)}
      }
      S.fix=0;S.sv=[f.x,f.y,f.vx,f.vy,f.kx,f.ky];
      S.lp+=DT/P11_LEAP;
      if(S.lp>=1){                                        // it lands, going the way it was, and shoots
        S.lp=-1;S.sv=null;S.dg=5.5*dpow(.76,f.sig)/f.spdMul;S.wd=1e9;S.bd=1e9;
        const t=S.src&&!S.src.gone&&S.src.hp>0?S.src:e;S.src=null;
        if(!t.gone&&t.hp>0)p11arrow(f,t,m,1.5,false);
      }
    }else if(S.dg>0)S.dg-=DT;
    else if(!e.gone&&e.hp>0&&e.stunT<=0){                  // ready: it watches for a blow
      const need=f.max*.05/m.len,dx=f.x-e.x,dy=f.y-e.y,d=Math.sqrt(dx*dx+dy*dy)||1;
      let go=0,wd=1e9;
      const G=segs(e);                                    // the rival's weapon, about to reach it
      for(let k=0;k<G.length&&k<e.arms.length;k++){
        const g=G[k];
        if((g[6]?e.xcd:e.cd)>.06||!(g[5]*e.dmgMul>=need))continue;
        let w=distPS(f.x,f.y,g[0],g[1],g[2],g[3])-WEAPON_HALF;
        if(g[4]){const w2=distPS(f.x,f.y,g[7],g[8],g[9],g[10])-g[4];if(w2<w)w=w2}
        if(w<wd)wd=w;
      }
      if(wd<f.r+13&&wd<S.wd-.4)go=1;
      S.wd=wd;
      const H=BEHAVE[e.key],bd=d-e.r-f.r;                 // a body that hurts to touch, closing in
      if(!go&&H&&H.touch&&e.cd<=.06&&bd<11&&bd<S.bd-.4)go=1;
      S.bd=bd;
      if(!go)for(const q of m.bullets){                    // a shot that will be on it within a tenth of a second
        if(q.own===f.i||!(q.d*e.dmgMul>=need))continue;
        const rx=f.x-q.x,ry=f.y-q.y,v2=q.vx*q.vx+q.vy*q.vy||1,t=(rx*q.vx+ry*q.vy)/v2;
        if(t<0||t>.11)continue;
        const cx=rx-q.vx*t,cy=ry-q.vy*t;
        if(cx*cx+cy*cy<(f.r+4)*(f.r+4)){go=1;break}
      }
      if(go)p11leap(f,e,m,false);
    }
    S.t-=DT;
    if(S.t<=0&&!e.gone&&S.lp<0){S.t=D.cd/f.spdMul;p11arrow(f,e,m,.8,true)}
    for(let i=A.length-1;i>=0;i--){
      const q=A[i];
      q.x+=q.vx*DT;q.y+=q.vy*DT;
      if(!e.gone&&dhyp(q.x-e.x,q.y-e.y)<e.r+3){
        m.events.push({k:'fx',n:'shards',x:q.x,y:q.y,num:3,col:'#c9a877',dir:q.an+3.1416,spread:1.6,size:2,i:f.i});
        m.hurt(e,D.dmg*q.k*f.dmgMul*rage,f);A.splice(i,1);continue;
      }
      if(q.x<0||q.x>AW||q.y<0||q.y>AW){m.events.push({k:'ping',x:p11clamp(q.x,0),y:p11clamp(q.y,0),i:f.i});A.splice(i,1)}
    }
  },
  guard(f,src,dmg,m){
    const S=f.s;
    if(S.lp>=0){S.fix=1;return 0}                                                  // in the air: nothing lands
    if(S.dg>0||!(dmg>=f.max*.05/m.len)||f.stunT>0||f.hp<=0||!src||src===f)return 1;      // it does not waste a leap on a scratch
    p11leap(f,src,m,true);
    return 0;
  }};

// Dwarf: a hand cannon. The ball is heavy: it knocks the rival away and goes through small things in its path. The
// recoil throws the Dwarf backwards, and for the moment it is flying its body is a weapon too.
BEHAVE.dwarf={
  init(f){const S=f.s;S.b=[];S.t=1;S.fl=0;S.an=0},
  tick(f,e,m,rage){
    const D=FIGHTERS.dwarf,S=f.s,B=S.b;
    if(S.fl>0)S.fl-=DT;
    S.t-=DT;
    if(S.t<=0&&!e.gone){
      S.t=D.cd/f.spdMul;S.fl=.14;
      const d=gap(e,f)||1,lead=d/300*.6,an=datan2(e.y+e.vy*lead-f.y,e.x+e.vx*lead-f.x),c=dcos(an),s=dsin(an);
      S.an=an;
      B.push({x:f.x+c*(f.r+14),y:f.y+s*(f.r+14),vx:c*300,vy:s*300,seen:[]});
      if(B.length>6)B.shift();
      m.events.push({k:'shot',x:f.x,y:f.y,i:f.i});
      m.events.push({k:'fx',n:'flash',x:f.x+c*(f.r+20),y:f.y+s*(f.r+20),r:22,i:f.i});
      m.events.push({k:'fx',n:'shake',r:2});
      m.shove(f,-c,-s,KICK*1.4*(1+.15*f.sig));            // the recoil
    }
    for(let i=B.length-1;i>=0;i--){
      const q=B[i];
      q.x+=q.vx*DT;q.y+=q.vy*DT;
      for(const u of m.minions)if(u.own!==f.i&&q.seen.indexOf(u)<0&&dhyp(q.x-u.x,q.y-u.y)<u.r+6){q.seen.push(u);u.hp-=D.dmg*(1+.2*f.sig)}
      if(!e.gone&&dhyp(q.x-e.x,q.y-e.y)<e.r+6){
        m.events.push({k:'fx',n:'explode',x:q.x,y:q.y,r:15,i:f.i});
        m.hurt(e,D.dmg*(1+.2*f.sig)*f.dmgMul*rage,f);m.knock(e,q);B.splice(i,1);continue;
      }
      if(q.x<3||q.x>AW-3||q.y<3||q.y>AW-3){
        m.events.push({k:'fx',n:'sparks',x:p11clamp(q.x,2),y:p11clamp(q.y,2),num:7,col:'#ffe2a0',dir:datan2(-q.vy,-q.vx),spread:2,lo:60,hi:200,i:f.i});
        m.events.push({k:'fx',n:'shake',r:1.5});
        p11snd(m,'thump',q,f.i,.6);
        B.splice(i,1);
      }
    }
  },
  touch:f=>dhyp(f.kx,f.ky)>120?FIGHTERS.dwarf.dmg*.6:0};

// Adventurer: experience. The owner, of the first version (each level only made its numbers bigger): "It should have
// visible improvements on level ups, maybe get a shield, bigger sword, a magic ability, pet.. something like that". So
// each level is a thing it now carries, and each works:
//   level 2  a round shield on the arm opposite its sword: a blow that comes in on the shield does nothing
//   level 3  a greatsword: a third longer, and it hits a quarter harder
//   level 4  a crystal that circles it and flies at the rival every three seconds
//   level 5  a little drake (a companion, see above) that runs out to nip the rival and comes back
// It starts with a short plain sword and nothing else. Its own upgrade makes the levels come sooner.
// And of the second version (most of its experience simply came with time): "it shouldn't just level up over time it
// should be from hits getting hit and maybe xp pips that are around the map." So nothing comes with time now.
// Experience is earned three ways, and each is seen: a blue gem flies from where it was earned into the bar under him.
//   - a blow he lands (sword, crystal or drake): P11_XPHIT;
//   - a blow he takes: half that (one in half a second at most counts);
//   - gems lying about the arena: two appear at a time, away from both fighters, five at most on the floor. He takes
//     one by rolling over it (or close by it: within ten of his rim). Nobody else can take them: the rival rolls
//     over them and nothing happens. Nothing draws anybody to them, him included, and nothing draws him to the
//     rival either (Build 117, the owner: "I don't like units that defy natural movement like it's weird when they
//     start drifting or moving towards the rival autonomously"; until then he leaned towards the nearest gem, and
//     with none near towards the rival). So the gems come a little oftener and are a little easier to cross.
// (f.s.fly: the gems on their way to his bar; what each is worth is his when it arrives.)
const P11_XP=[4,6,8,11];                                   // points from one level to the next: to levels 2, 3, 4 and 5
const P11_XPHIT=3,P11_XPGEM=1.5,P11_GEMT=3.4;              // a blow landed, a gem picked up, seconds between pairs of gems
function p11level(f,m){
  const S=f.s;
  S.xp=Math.max(0,S.xp-S.need[S.lv-1]);S.lv++;S.at[S.lv]=m.t;
  if(S.lv===3){S.grow=0;const A=f.arms[0];if(A&&!A.extra)A.dmg*=1.25}
  if(S.lv===4){S.orb=0;S.ct=1}
  if(S.lv===5){
    const a=m.rnd()*P11_TAU;
    m.spawn(f,p11clamp(f.x+dcos(a)*(f.r+9),9),p11clamp(f.y+dsin(a)*(f.r+9),9),{kind:'p11pet',r:8,hp:999,dmg:0,sp:0,home:0,life:9999,wear:0,grace:9});
    const q=m.minions[m.minions.length-1];
    q.vx=0;q.vy=0;q.st=0;q.tt=0;q.nt=.6;q.stag=0;q.wcd=0;
  }
  m.events.push({k:'text',x:f.x,y:f.y-f.r,txt:'Level '+S.lv,col:'#ffd76a',big:true,i:f.i});
  m.events.push({k:'fx',n:'holy',x:f.x,y:f.y,r:f.r+12,col:'#ffd76a',i:f.i});
  p11snd(m,'levelup',f,f.i);
}
function p11xp(f,m,n){
  const S=f.s;
  if(S.lv>=5||f.hp<=0)return;
  S.xp+=n;S.gl=.3;
  if(S.xp>=S.need[S.lv-1])p11level(f,m);
}
// experience sets off from (x,y) for his bar: n points, k what earned it (0 a blow landed, 1 a blow taken, 2 a gem)
function p11earn(f,m,x,y,n,k){
  const S=f.s,F=S.fly;
  if(S.lv>=5||f.hp<=0)return;
  F.push({x,y,n,k,t:0,d:.26+dhyp(x-f.x,y-f.y)/600});
  if(F.length>10)p11xp(f,m,F.shift().n);
}
BEHAVE.hero={
  init(f,m){
    const S=f.s,A=f.arms[0];
    S.xp=0;S.lv=1;S.at=[0,0,0,0,0,0];S.cl=0;S.xl=0;S.gl=0;S.grow=1;S.l0=S.wl=A?A.l:0;S.orb=0;S.oa=0;S.ct=0;S.cs=-9;S.b=[];
    S.gems=[];S.gt=.8;S.fly=[];
    S.need=P11_XP.map(n=>n*(1-.24*f.sig)*m.len);       // (a longer fight, higher up a climb: the levels keep their place in it)
  },
  tick(f,e,m,rage){
    const D=FIGHTERS.hero,S=f.s,B=S.b,F=S.fly,G=S.gems;
    if(S.cl>0)S.cl-=DT;
    if(S.xl>0)S.xl-=DT;
    if(S.gl>0)S.gl-=DT;
    for(let i=0;i<F.length;i++){                           // experience on its way to him
      const q=F[i];
      q.t+=DT;
      if(q.t>=q.d){F.splice(i--,1);p11xp(f,m,q.n)}
    }
    // the gems on the floor
    if(S.lv<5){
      S.gt-=DT;
      if(S.gt<=0){
        S.gt=P11_GEMT;
        for(let n=0;n<2&&G.length<5;n++)for(let k=0;k<8;k++){     // a place clear of both fighters and of the other gems
          const x=18+m.rnd()*(AW-36),y=18+m.rnd()*(AW-36);
          let ok=dhyp(x-f.x,y-f.y)>70&&dhyp(x-e.x,y-e.y)>70;
          for(const q of G)if(dhyp(x-q.x,y-q.y)<44)ok=false;
          if(ok){G.push({x,y,t:0,o:0,rot:m.rnd()*P11_TAU});break}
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
        p11earn(f,m,q.x,q.y,P11_XPGEM,2);
        p11snd(m,'gem',q,f.i,.8);
      }
    }
    if(S.grow<1){                                         // the greatsword grows out of the old one
      S.grow=Math.min(1,S.grow+DT/.4);
      const A=f.arms[0];if(A&&!A.extra&&A.l===S.wl)A.l=S.wl=S.l0*(1+.35*p11ease(S.grow));     // (only while its reach is still what this set it to: a hex may have taken its sword)
    }
    if(S.lv>=4){                                          // the crystal: it circles, flies, and another grows
      S.oa+=2.4*DT;
      if(S.orb<1)S.orb=Math.min(1,S.orb+DT/.9);
      S.ct-=DT;
      if(S.ct<=0&&S.orb>=1&&!e.gone){
        S.ct=3/f.spdMul;S.orb=0;
        const x=f.x+dcos(S.oa)*(f.r+9),y=f.y+dsin(S.oa)*(f.r+9),d=dhyp(e.x-x,e.y-y)||1,L=d/300*.5,an=datan2(e.y+e.vy*L-y,e.x+e.vx*L-x);
        B.push({x,y,vx:dcos(an)*300,vy:dsin(an)*300,an});
        if(B.length>6)B.shift();
        // The spell sound, for every other crystal (five seconds apart at least: he has the crystal sooner than he
        // used to, and the sound is to be heard no more often in a fight than it was); the ones between only swish.
        if(m.t-S.cs>=5){S.cs=m.t;p11snd(m,'cast',f,f.i,.7)}else p11snd(m,'swish',f,f.i,.4);
      }
    }
    for(let i=B.length-1;i>=0;i--){
      const q=B[i];
      q.x+=q.vx*DT;q.y+=q.vy*DT;
      if(!e.gone&&dhyp(q.x-e.x,q.y-e.y)<e.r+4){
        m.events.push({k:'fx',n:'shards',x:q.x,y:q.y,num:6,col:'#d58cf5',dir:q.an+3.1416,spread:2,size:2.2,i:f.i});
        m.events.push({k:'fx',n:'stars',x:q.x,y:q.y,num:4,col:'#f0c8ff',lo:30,hi:100,i:f.i});
        m.hurt(e,D.dmg*.8*f.dmgMul*rage,f);B.splice(i,1);continue;
      }
      if(q.x<0||q.x>AW||q.y<0||q.y>AW){m.events.push({k:'ping',x:p11clamp(q.x,0),y:p11clamp(q.y,0),i:f.i});B.splice(i,1)}
    }
    for(const q of m.minions){                            // the drake
      if(q.own!==f.i||q.kind!=='p11pet')continue;
      q.hp=999;
      if(p11struck(q,f,e,m))q.st=2;                        // batted away: it goes back to its master's side first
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
          m.hurt(e,D.dmg*.4*f.dmgMul*rage,f);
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
      m.events.push({k:'parry',x:sx,y:sy});
      m.events.push({k:'fx',n:'sparks',x:sx,y:sy,num:6,col:'#ecc27a',dir:datan2(dy,dx),spread:1.8,i:f.i});
    }
    S.cl=.18;return 0;
  },
  dealt(f,v,dmg,m){p11earn(f,m,v.x,v.y,P11_XPHIT,0)},
  hurt(f,src,dmg,m){
    if(f.s.xl>0)return;
    f.s.xl=.5;
    const dx=src.x-f.x,dy=src.y-f.y,d=Math.sqrt(dx*dx+dy*dy)||1;
    p11earn(f,m,f.x+dx/d*(f.r+4),f.y+dy/d*(f.r+4),P11_XPHIT/2,1);
  }};

// Witch: the hex. A slow green flame that bends towards the rival. If it lands the rival is a toad for a couple of
// seconds: small, slow, unarmed, and nothing it does to her counts. She does not chase it (Build 117, the owner: "I
// don't like units that defy natural movement like it's weird when they start drifting or moving towards the rival
// autonomously"; until then she was turned straight at the toad every step and ran it down). She keeps her course and
// her staff does the work: while the hex holds her bolts come five times as fast and hit harder, and a toad is too
// slow to get out of their way. If their paths do cross, she stamps on it.
// What is changed on the rival is put back exactly: its radius by the amount taken off, each weapon's reach and head by
// the value saved (only where it is still what the hex made it, so a class that sets its own reach keeps its own).
function p11hex(f,e,m){
  const S=f.s;
  S.toad=1.8+.4*f.sig;
  S.dr=e.r*.4;e.r-=S.dr;
  S.arms=[];
  for(const a of e.arms){S.arms.push([a,a.l,a.head]);a.l=.01;a.head=0}
  m.events.push({k:'text',x:e.x,y:e.y-e.r-S.dr,txt:'Hexed',col:'#a8f08a',big:true,i:f.i});
  m.events.push({k:'fx',n:'stars',x:e.x,y:e.y,num:9,col:'#8fe06a',jit:e.r,lo:30,hi:110,i:f.i});
  m.events.push({k:'fx',n:'shards',x:e.x,y:e.y,num:6,col:'#5a9e3a',jit:e.r,lo:40,hi:120,size:2,i:f.i});
  p11snd(m,'croak',e,f.i);
}
function p11unhex(f,e,m){
  const S=f.s;
  S.toad=0;
  e.r+=S.dr;S.dr=0;
  if(S.arms)for(const q of S.arms){if(q[0].l===.01)q[0].l=q[1];if(q[0].head===0)q[0].head=q[2]}
  S.arms=null;
  m.events.push({k:'fx',n:'stars',x:e.x,y:e.y,num:7,col:'#8fe06a',jit:e.r,lo:30,hi:110,i:f.i});
  p11snd(m,'pop',e,f.i,.7);
}
BEHAVE.witch={
  init(f){const S=f.s;S.hx=null;S.ht=3;S.toad=0;S.dr=0;S.arms=null;S.cs=-9},
  tick(f,e,m,rage){
    const D=FIGHTERS.witch,S=f.s;
    f.timer-=DT*(S.toad>0?5:1);                             // a toad is pelted
    if(f.timer<=0){
      f.timer=1.4/f.spdMul;
      if(!e.gone){
        m.shoot(f,D.dmg*(S.toad>0?.7:.5));
        // The spell sound (round 3: once in two seconds at most, the hex first). A bolt has it when none was heard in
        // the last two seconds and the hex cannot come in the next two (S.cs: when it was last heard). Any other bolt
        // is only the flick of her staff: its `shot` event, which the page would voice as the spell, is taken back.
        const due=Math.max(S.ht,S.hx?Math.min(1.8+.4*f.sig,2.5-S.hx.t):S.toad);
        if(m.t-S.cs>=2&&due>=2)S.cs=m.t;
        else{
          const ev=m.events[m.events.length-1];
          if(ev&&ev.k==='shot'&&ev.i===f.i){m.events.pop();p11snd(m,'swish',f,f.i,.45)}
        }
      }
    }
    if(S.ht>0)S.ht-=DT;
    if(S.toad>0){
      S.toad-=DT;
      if(S.toad<=0)p11unhex(f,e,m);
      else if(!e.gone){
        // a toad covers less ground: two fifths of each step is taken back. (Not slowT: the game draws ice on a slowed
        // fighter, and nothing here needs putting back afterwards.)
        if(e.stunT<=0){e.x-=e.vx*.4*DT;e.y-=e.vy*.4*DT}
      }
    }else if(S.hx){
      const q=S.hx;
      q.t+=DT;
      if(!e.gone){
        const d=dhyp(e.x-q.x,e.y-q.y)||1;
        q.vx+=(e.x-q.x)/d*620*DT;q.vy+=(e.y-q.y)/d*620*DT;
        const sp=dhyp(q.vx,q.vy)||1;q.vx*=210/sp;q.vy*=210/sp;
      }
      q.x=p11clamp(q.x+q.vx*DT,3);q.y=p11clamp(q.y+q.vy*DT,3);
      if(!e.gone&&e.hp>0&&dhyp(e.x-q.x,e.y-q.y)<e.r+5){S.hx=null;p11hex(f,e,m)}
      else if(q.t>2.5){S.hx=null;m.events.push({k:'fx',n:'stars',x:q.x,y:q.y,num:4,col:'#8fe06a',i:f.i})}
    }else if(S.ht<=0&&!e.gone){
      S.ht=6/f.spdMul;
      const c=dcos(f.aim),s=dsin(f.aim);
      S.hx={x:f.x+c*f.r,y:f.y+s*f.r,vx:c*210,vy:s*210,t:0};
      S.cs=m.t;p11snd(m,'cast',f,f.i,1.2,.6);              // the hex: the same spell sound as her bolts, deeper and bigger
    }
  },
  guard:f=>f.s.toad>0?0:1,
  touch:f=>f.s.toad>0?FIGHTERS.witch.dmg*1.2:0};

// Cultist: a summoning. The chant fills on its own (six seconds); a blow that lands on the Cultist sets it back a
// second (one blow in a second and a half at most counts, so a quick weapon slows the rite but cannot stop it). When
// it is full a fiend rises beside the Cultist and hunts the rival. The owner, of the first fiend (which hurt by
// bumping): "The summoned fiend should have a little dagger or claws or something not just bump for damage". So the
// fiend carries a dagger that turns round it as a fighter's weapon does, and the dagger is all that hurts: it strikes
// when the blade reaches the rival's body (and stops on it, as a fighter's does), the blow throws the two apart, and
// the fiend comes on again. Its body does nothing. It strikes six times at most (more in the longer fights high on a
// climb).
// And of the second: "There should be a better sound and visual effect when the summoned guys die, also I feel like
// sometimes they just don't get hit by the enemy weapon." It was one of the game's minions, and the game's rule for a
// minion is that a weapon passes through it and takes some of its health, three times a second at most, with nothing
// to see: measured, the blade went through the middle of a fiend on every pass, and one pass in eight took no health
// either. So this file now does all of it (the game is told not to move, cut or bite it, and its health and time are
// kept here, in q.fh and q.fl):
//   - a fiend is SOLID to the rival's weapon. It is tested against every weapon the rival has, along the whole blade
//     and its thick end, every step, from the step it rises. A weapon that reaches it is a blow: sparks, a cut heard,
//     the fiend put back on the blade's surface and thrown off it (the way the blade was going, when the blade came
//     at it), reeling for two fifths of a second. While it reels a blade that catches it again only carries it on:
//     no weapon passes through one;
//   - a shot that strikes it is a blow too (the game's shots stop on it; a class's own missiles strike it as they
//     pass: p11flying), and so is the rival's body where that body hurts to touch (p11body);
//   - a blow takes what the weapon deals, and never less than a quarter of the Cultist's health as it is on the
//     first rung: three blows end a plain fiend, whatever dealt them (more in the longer fights high on a climb);
//   - its end is a moment (p11banish): it is torn out of the world, whether a blow did it, its sixth strike or its
//     time. It leaves f.s.dead for the drawing: where it was, which way the blow went, where its dagger falls.
const P11_FL=15,P11_FSPIN=5.4,P11_FSP=150;                 // the dagger's reach beyond the fiend's rim, how fast it turns, how fast a fiend runs
const P11_BIG=9999,P11_GONE=1.9;                           // the health the game sees on a fiend; how long what a dead one leaves is kept
// What the rival's body does to a thing that touches it: its class's own answer, but asking must not count as a touch
// (a class may spend something when it touches: a charge, a stored blow), so whatever the asking changed is put back.
function p11body(e,q,f){
  const H=BEHAVE[e.key];
  if(!H||!H.touch||e.cd>0||e.stunT>0)return 0;
  const s=e.s,was={};let v=0;
  for(const k in s)was[k]=s[k];
  try{v=H.touch(e,{x:q.x,y:q.y,r:q.r,vx:q.vx,vy:q.vy,kx:0,ky:0,hp:1,max:1,i:f.i,key:f.key,s:{},stunT:0,slowT:0,gone:false,arms:[]})}catch(err){v=0}
  for(const k in s)if(!(k in was))delete s[k];
  for(const k in was)if(s[k]!==was[k])s[k]=was[k];
  return v>0?v:0;
}
// Many classes keep their own missiles (arrows, bolts, a boomerang, thrown axes) in their own state, and those fly
// through every minion in the game. Not through a fiend. p11flying finds them: anything the rival's class keeps (in a
// list, or singly) that has a place, is not a fighter or a minion, and has moved since the last step at a missile's
// pace (120 to 900 a second: not a thing lying still, not a thing that jumped). Each is remembered by where it was
// (three numbers written on it, which nothing else reads). A missile strikes a fiend it reaches, once in a while
// (p11t: when it last did); it is the rival's, and is left to fly on.
function p11flying(e,m){
  const out=[],s=e.s;
  const see=o=>{
    if(!o||typeof o!=='object'||!(o.x-o.x===0)||!(o.y-o.y===0)||o.own!==undefined||o.arms!==undefined)return;
    if(m.t-o.p11s<DT*1.5){
      const vx=(o.x-o.p11x)/DT,vy=(o.y-o.p11y)/DT,v2=vx*vx+vy*vy;
      if(v2>=14400&&v2<=810000&&!(o.p11t>m.t-.6))out.push([o,vx,vy,Math.sqrt(v2)]);
    }
    o.p11x=o.x;o.p11y=o.y;o.p11s=m.t;
  };
  for(const k in s){
    const A=s[k];
    if(Array.isArray(A))for(let i=0;i<A.length&&i<60;i++)see(A[i]);else see(A);
  }
  return out;
}
// The rival's weapons as they will lie when this step is over. When the rival has yet to move and turn in this step
// (it is the second fighter) that is a step on from where they are now: tested against where they are now, a fiend
// would be drawn each frame with the blade a step into it.
// (The list also carries where the rival's middle will be then: .x, .y.)
function p11blades(e,f){
  let G;
  if(e.gone||e.i<f.i||e.stunT>0){G=segs(e);G.x=e.x;G.y=e.y;return G}
  const sl=e.slowT>0?.6:1,hot=FIGHTERS[e.key].rage?1+(1-Math.max(0,e.hp)/e.max)*.8:1;
  const x=p11clamp(e.x+(e.vx*sl+e.kx)*DT,e.r),y=p11clamp(e.y+(e.vy*sl+e.ky)*DT,e.r);
  G=segs({gone:false,arms:e.arms,r:e.r,x,y,ang:e.ang+e.spin*e.spdMul*sl*hot*e.dir*DT});G.x=x;G.y=y;
  return G;
}
// a fiend is torn out of the world. cut: a blow did it, going the way (ux,uy), and it is cut in two; otherwise the rite
// has let it go (its sixth strike, its time) and it goes down whole
function p11banish(f,q,m,ux,uy,cut){
  const S=f.s,i=m.minions.indexOf(q),j=S.fd.indexOf(q);
  if(i>=0)m.minions.splice(i,1);
  if(j>=0)S.fd.splice(j,1);
  if(!ux&&!uy){ux=dcos(q.ang);uy=dsin(q.ang)}
  const a=datan2(uy,ux)+(m.rnd()-.5)*1.2,d=q.r+12+m.rnd()*8;
  S.dead.push({x:q.x,y:q.y,r:q.r,an:q.ang,ux,uy,cut:!!cut,t:0,kx:p11clamp(q.x+dcos(a)*d,8),ky:p11clamp(q.y+dsin(a)*d,8),ka:m.rnd()*P11_TAU,kt:(m.rnd()<.5?-1:1)*(5+m.rnd()*4)});
  if(S.dead.length>5)S.dead.shift();
  m.events.push({k:'fx',n:'shards',x:q.x,y:q.y,num:7,col:'#b3202c',jit:q.r*.5,lo:50,hi:170,size:2.2,i:f.i});
  m.events.push({k:'fx',n:'embers',x:q.x,y:q.y,num:6,col:'#ff6a3a',jit:q.r*.6,i:f.i});
  m.events.push({k:'fx',n:'shake',r:1.6});
  p11snd(m,'banish',q,f.i);
}
BEHAVE.cultist={
  init(f,m){const S=f.s;S.p=0;S.lock=0;S.need=(6-1.1*f.sig)*m.len;S.n=0;S.lit=0;S.fd=[];S.dead=[]},
  tick(f,e,m,rage){
    const D=FIGHTERS.cultist,S=f.s;
    for(let n=S.dead.length-1;n>=0;n--){
      const d=S.dead[n];
      d.t+=DT;
      if(d.t>=.34&&d.t-DT<.34)p11snd(m,'tin',{x:d.kx,y:d.ky},f.i,.3,1.7);      // its dagger rings on the stones
      if(d.t>P11_GONE)S.dead.splice(n,1);
    }
    const G=S.fd.length?p11blades(e,f):null,M=S.fd.length?p11flying(e,m):null;
    for(const q of S.fd.slice()){                         // the fiends
      if(m.minions.indexOf(q)<0||q.hp<=0||q.life<=0){p11banish(f,q,m,0,0);continue}      // another class's rule has ended it outright
      // The game does not bite for it or count its time, and does not cut it while this runs. (Were the Cultist frozen,
      // this would not run: the fiend then stands as frozen as its master, the game's own rule for a weapon over a
      // minion comes back after three steps, and what that takes is dealt as one blow when the two thaw.)
      q.cd=9;q.icd=3*DT;q.life=P11_BIG;
      if(q.scd>0)q.scd-=DT;
      if(q.wcd>0)q.wcd-=DT;
      if(q.hf>0)q.hf-=DT;
      q.ang+=P11_FSPIN*q.dir*DT;
      q.fl-=DT;
      if(q.fl<=0){p11banish(f,q,m,0,0);continue}           // its time is up
      // It runs: this file moves it (the game gives it no speed of its own). It turns towards the rival at a steady
      // speed, as a homing minion of the game's does; reeling from a blow it slides to a stop, then gathers speed.
      if(q.stag>0){q.stag-=DT;q.mx*=.9;q.my*=.9}
      else{
        if(q.fs<P11_FSP)q.fs=Math.min(P11_FSP,q.fs+500*DT);
        if(!e.gone){const hd=gap(e,q)||1;q.mx+=(e.x-q.x)/hd*500*DT;q.my+=(e.y-q.y)/hd*500*DT}
        const sp=Math.sqrt(q.mx*q.mx+q.my*q.my)||1;q.mx*=q.fs/sp;q.my*=q.fs/sp;
      }
      q.x+=q.mx*DT;q.y+=q.my*DT;
      if(q.x<q.r){q.x=q.r;q.mx=Math.abs(q.mx)}else if(q.x>AW-q.r){q.x=AW-q.r;q.mx=-Math.abs(q.mx)}
      if(q.y<q.r){q.y=q.r;q.my=Math.abs(q.my)}else if(q.y>AW-q.r){q.y=AW-q.r;q.my=-Math.abs(q.my)}
      let dx=q.x-e.x,dy=q.y-e.y,d=Math.sqrt(dx*dx+dy*dy)||1;
      if(!e.gone&&d<e.r+q.r){                             // the rival's body is solid to it: it bounces off
        q.x=e.x+dx/d*(e.r+q.r);q.y=e.y+dy/d*(e.r+q.r);
        const vn=q.mx*dx/d+q.my*dy/d;if(vn<0){q.mx-=2*vn*dx/d;q.my-=2*vn*dy/d}
        dx=q.x-e.x;dy=q.y-e.y;d=e.r+q.r;
      }
      // blows: a shot (the game has taken it off the health it sees), the rival's weapon, the rival's body
      let amt=0,ux=0,uy=0,how=0,carry=false,cnx=0,cny=0;      // (cnx, cny: the way a blade's cut went)
      if(q.hp<P11_BIG){amt=(P11_BIG-q.hp)*e.dmgMul;q.hp=P11_BIG;ux=dx/d*260;uy=dy/d*260;how=1}
      else for(const o of M){
        const ox=o[0].x-q.x,oy=o[0].y-q.y;
        if(ox*ox+oy*oy<(q.r+3)*(q.r+3)&&!(o[0].p11t>m.t-.6)){o[0].p11t=m.t;amt=1;ux=o[1]/o[3]*260;uy=o[2]/o[3]*260;how=1;break}
      }
      if(!e.gone){
        let jam=false;
        for(let pass=0;pass<5;pass++){
          let k=0,part=-1;
          for(;k<G.length;k++){                           // (0: that weapon's blade is on the fiend; 7: its thick end is)
            const g=G[k];
            part=distPS(q.x,q.y,g[0],g[1],g[2],g[3])<q.r+WEAPON_HALF?0:g[4]&&distPS(q.x,q.y,g[7],g[8],g[9],g[10])<q.r+g[4]?7:-1;
            if(part>=0)break;
          }
          if(part<0)break;
          if(pass===4){jam=true;break}
          const g=G[k],x1=g[part],y1=g[part+1],sx=g[part+2]-x1,sy=g[part+3]-y1,half=part?g[4]:WEAPON_HALF;
          let t=((q.x-x1)*sx+(q.y-y1)*sy)/(sx*sx+sy*sy||1e-9);t=t<0?0:t>1?1:t;
          const cx=x1+sx*t,cy=y1+sy*t;                    // the point of the weapon nearest the fiend's middle
          let nx=q.x-cx,ny=q.y-cy;const nd=Math.sqrt(nx*nx+ny*ny);
          if(nd<.01){nx=dx/d;ny=dy/d}else{nx/=nd;ny/=nd}  // the way out of the weapon
          // A solid thing is never inside a blade: it is put back on the blade's surface, on the side it was on, and
          // kept out of the rival's body. (If a wall or that body then holds it under the blade, the next pass does it
          // again: it is swept along the wall. Four passes that do not free it and it is jammed: see below.)
          q.x=p11clamp(cx+nx*(q.r+half+.01),q.r);q.y=p11clamp(cy+ny*(q.r+half+.01),q.r);
          const bx=q.x-G.x,by=q.y-G.y,bd=Math.sqrt(bx*bx+by*by)||1;
          if(bd<e.r+q.r){q.x=p11clamp(G.x+bx/bd*(e.r+q.r),q.r);q.y=p11clamp(G.y+by/bd*(e.r+q.r),q.r)}
          if(pass)continue;
          cnx=nx;cny=ny;
          // and it is thrown off that side: hard if the blade was coming at it, less if it ran onto the back of the blade
          const A=e.arms[k],on=(-(cy-e.y)*nx+(cx-e.x)*ny)*e.dir*(A&&A.rate<0?-1:1)>0,K=on?330:210;
          ux=nx*K+dx/d*150;uy=ny*K+dy/d*150;
          if(q.wcd<=0){const w=(g[5]||1)*e.dmgMul;if(w>amt)amt=w;how=g[4]?2:0}else carry=true;      // (how: 0 a blade, 1 a shot or a body, 2 a blunt weapon)
        }
        // Jammed between the blade and a wall or the rival's own body, it cannot give way, so the blade does: it
        // rebounds off the fiend as it would off another weapon.
        if(jam&&e.pcd<=0&&e.stunT<=0){e.dir*=-1;e.pcd=.25;m.events.push({k:'parry',x:q.x,y:q.y})}
        if(!amt&&!carry&&q.wcd<=0&&d<e.r+q.r+1.5){
          const w=p11body(e,q,f)*e.dmgMul;
          if(w>0){amt=w;ux=dx/d*300;uy=dy/d*300;how=1}
        }
      }
      if(amt>0||carry){q.mx=ux;q.my=uy;q.stag=.4;q.fs=40}
      if(amt>0){
        q.wcd=.4;q.hf=.14;q.hits++;
        q.fh-=Math.max(amt,f.max*.25/m.len);
        if(q.fh<=0){const un=Math.sqrt(ux*ux+uy*uy)||1;if(cnx||cny)p11banish(f,q,m,cnx,cny,true);else p11banish(f,q,m,ux/un,uy/un,true);continue}
        m.events.push({k:'fx',n:'sparks',x:q.x,y:q.y,num:7,col:'#ffd9b0',dir:datan2(uy,ux),spread:1.6,lo:70,hi:210,i:f.i});
        p11snd(m,how===1?'punch':how?'heavy':'slash',q,f.i,how===2?.5:.6,how===1?1.2:1.1);
      }
      // its dagger
      if(e.gone)continue;
      const dep=t=>{const an=q.ang+t,c=dcos(an),s=dsin(an);return e.r+WEAPON_HALF-distPS(e.x,e.y,q.x+c*q.r,q.y+s*q.r,q.x+c*(q.r+P11_FL),q.y+s*(q.r+P11_FL))};
      if(!(dep(0)>0))continue;
      // as the game does for a fighter's weapon: it is turned back out the way it came, to rest on the surface
      const cr=dcos(q.ang)*(e.y-q.y)-dsin(q.ang)*(e.x-q.x),way=cr>0?-1:cr<0?1:-q.dir;
      let lo=0,hi=0;
      for(let t=.05;t<2;t*=2){if(dep(way*t)<=0){hi=t;break}lo=t}
      if(hi){for(let i=0;i<6;i++){const mid=(lo+hi)/2;if(dep(way*mid)<=0)hi=mid;else lo=mid}q.ang+=way*hi}
      if(q.scd>0||q.stag>0||q.fh<=0)continue;              // (it does not strike while it reels, or once it is spent)
      q.scd=.55;q.dir=-q.dir;q.fh-=q.wear;
      m.hurt(e,D.dmg*1.6*f.dmgMul*rage,f);
      m.shove(e,-dx/d,-dy/d,KICK*.45);
      q.mx=dx/d*P11_FSP;q.my=dy/d*P11_FSP;                 // it is pushed back, and turns to come on again
      if(q.fh<=0&&q.fl>.3)q.fl=.3;                        // that was its last: it is thrown back from the blow, and then the rite lets it go
    }
    if(S.lock>0)S.lock-=DT;
    S.p+=DT*f.spdMul;
    const lit=Math.min(5,Math.floor(S.p/S.need*6));       // the candles lit so far; the chant is heard as the first, third and fifth catch
    if(lit>S.lit&&(lit===1||lit===3||lit===5))p11snd(m,'chant',f,f.i,lit===5?.9:.55);
    S.lit=lit;
    if(S.p<S.need)return;
    S.p=0;S.n++;S.lit=0;
    const hp=f.max*.6*(1+.3*f.sig),a=m.rnd()*P11_TAU,x=p11clamp(f.x+dcos(a)*(f.r+15),15),y=p11clamp(f.y+dsin(a)*(f.r+15),15);
    m.spawn(f,x,y,{kind:'fiend',r:13,hp,dmg:0,sp:0,home:0,life:14*m.len,wear:hp/(6*m.len),grace:9});      // (in a longer fight the chant is longer, and so is the fiend's work)
    const q=m.minions[m.minions.length-1];
    q.fh=q.hp;q.fl=q.life;q.hp=P11_BIG;q.life=P11_BIG;     // its health and its time, kept here (an upgrade may have added to them as it rose)
    q.ang=q.a0=m.rnd()*P11_TAU;q.dir=m.rnd()<.5?1:-1;q.scd=.3;q.wcd=0;q.stag=0;q.hf=0;q.hits=0;
    {const ra=m.rnd()*P11_TAU;q.vx=0;q.vy=0;q.mx=dcos(ra)*P11_FSP;q.my=dsin(ra)*P11_FSP;q.fs=P11_FSP}      // its own speed (q.mx, q.my): the game's stays nothing
    S.fd.push(q);
    m.events.push({k:'text',x:f.x,y:f.y-f.r,txt:'It rises',col:'#ff6a5a',big:true,i:f.i});
    m.events.push({k:'fx',n:'explode',x,y,r:17,i:f.i});
    p11snd(m,'dark',q,f.i);
  },
  hurt(f,src,dmg,m){
    const S=f.s;
    if(S.lock>0||S.p<=0)return;
    S.lock=1.5;S.p=Math.max(0,S.p-1);
  }};

// King: the crown. The owner, of the first version (the crown only made its wearer hit 60% harder): "Make it a more
// dramatic looking buff like maybe he has guards and abilities and clearly much stronger when he has the crown on. But
// obviously make sure he's balanced still". So the crown is now three things at once:
//   - its wearer hits 60% harder (as before);
//   - the King's sword is a gilded greatsword while he wears it, and shrinks to a short plain blade the moment he does
//     not (three fifths of the reach: A.l is the real reach, eased over a third of a second);
//   - two royal guards serve whoever wears it. They stand at the wearer's front, one each side, facing the other
//     fighter. A guard jabs its blade at the other fighter when it comes within reach, and the other fighter's weapon
//     does not pass a guard: it is parried (it turns back, as when two weapons clash), which knocks that guard down for
//     three and a half seconds. So two blows are turned, and then the wearer is open until a guard is up again.
// Blows knock the crown off: on the King, once he has taken 18% of his health since he put it on (one heavy blow, or
// a few light ones: the first version asked for one blow of 8%, which a Gunner's every shot was and a Tesla's never);
// on anyone else it sits loosely, and 10% does it. It lands a little way off, the guards kneel where they are, and
// the first body to roll over it wears it: the guards get up and run to their new master. Without it the King is a
// plain fighter with a short sword.
// Nobody is turned towards a fallen crown. Until round 3 both fighters were, and the owner said "Rivals shouldn't try
// to pick up the crown, it should just happen if they go over it incidentally."; until Build 117 the King still was
// (he was set straight at it every step), and the owner said "I don't like units that defy natural movement like
// it's weird when they start drifting". So nothing here steers, pulls or slows either of them: each moves exactly
// as it would with no crown on the floor, and wears the crown only if its own path crosses it. What favours the
// King is only physics: the crown is knocked off the way the blow was going (away from whoever struck), which is
// the way its wearer is knocked too.
// f.s.on: who wears it (0 or 1), -1 loose, -2 on its way back to the King (his own upgrade).
const P11_CROWN=[110,80,.7];                               // a crown knocked off the King: how far it flies at least, how much further at most, how wide of his course (radians, in all)
const P11_GR=8.5,P11_GL=17,P11_JAB=.26;                    // a guard's radius, its blade's reach beyond that, how long a jab takes
function p11crownTo(f,w,m){
  const S=f.s;
  S.on=w.i;S.back=0;S.acc=0;S.k=w===f?1.6+.12*f.sig:1.6;w.dmgMul*=S.k;
  if(w!==f||m.t-S.said>2.5){S.said=m.t;m.events.push({k:'text',x:w.x,y:w.y-w.r,txt:'Crowned',col:'#ffd76a',big:true,i:w.i})}
  m.events.push({k:'fx',n:'stars',x:w.x,y:w.y-w.r*.8,num:7,col:'#ffd76a',lo:20,hi:80,i:f.i});
  p11snd(m,'crown',w,f.i);
}
// Where it lands. Off the King it is thrown the way the blow has sent him (S.fall: settled in his next step, when the
// blow's push is on him), further than he is thrown, so that he comes rolling after it and, if nothing turns him
// first, over it. Off anyone else it sat loosely and drops a little way off, the way the blow was going.
function p11crownOff(f,w,m,src){
  const S=f.s,a=src&&src!==w&&!src.gone?datan2(w.y-src.y,w.x-src.x)+(m.rnd()-.5)*.9:m.rnd()*P11_TAU,d=24+m.rnd()*18;
  w.dmgMul/=S.k;
  S.on=-1;S.t=0;S.x0=w.x;S.y0=w.y;S.fall=w===f?1:0;
  S.x=p11clamp(w.x+dcos(a)*d,30);S.y=p11clamp(w.y+dsin(a)*d,30);
  m.events.push({k:'fx',n:'sparks',x:w.x,y:w.y-w.r*.7,num:6,col:'#ffe9a8',lo:60,hi:170,i:f.i});
  p11snd(m,'tin',w,f.i,.9,.8);
}
BEHAVE.king={
  init(f){
    const S=f.s,A=f.arms[0];
    S.on=f.i;S.t=0;S.back=0;S.acc=0;S.said=-9;S.x=S.x0=f.x;S.y=S.y0=f.y;S.k=1.6+.12*f.sig;f.dmgMul*=S.k;
    S.l0=S.wl=A?A.l:0;S.sw=1;S.g=[];
    for(let j=0;j<2;j++){const sd=j?-1:1;S.g.push({x:p11clamp(f.x+(f.i?-18:18),P11_GR),y:p11clamp(f.y+sd*(f.r+P11_GR+4),P11_GR),sd,an:f.i?3.1416:0,dn:0,j:-1,jc:.8+.4*j,pc:0,hit:0,kx:0,ky:0})}
  },
  tick(f,e,m,rage){
    const D=FIGHTERS.king,S=f.s;
    // the sword: a greatsword under the crown, a short blade without it
    const tg=S.on===f.i?1:0;
    if(S.sw!==tg)S.sw=tg>S.sw?Math.min(1,S.sw+DT/.35):Math.max(0,S.sw-DT/.35);
    const A0=f.arms[0];
    if(A0&&!A0.extra&&A0.l===S.wl)A0.l=S.wl=S.l0*(.6+.4*p11ease(S.sw));      // (only while its reach is still what this set it to: a hex may have taken his sword)
    // the crown
    if(S.on===-1){
      if(S.fall){                                         // knocked off the King a moment ago: it flies the way he was knocked
        S.fall=0;
        const a=datan2(f.vy+f.ky,f.vx+f.kx)+(m.rnd()-.5)*P11_CROWN[2],d=P11_CROWN[0]+m.rnd()*P11_CROWN[1];
        S.x=p11clamp(S.x0+dcos(a)*d,40);S.y=p11clamp(S.y0+dsin(a)*d,40);      // (never close under a wall or in a corner, where nobody rolls)
      }
      S.t+=DT;
      if(S.t>=.36){
        const who=dhyp(S.x-f.x,S.y-f.y)<f.r+9?f:!e.gone&&e.hp>0&&dhyp(S.x-e.x,S.y-e.y)<e.r+9?e:null;
        if(who)p11crownTo(f,who,m);                         // (a crown on the floor lies there until one of them rolls over it)
      }
    }else if(S.on===-2){
      S.t+=DT;
      if(S.t>=.35)p11crownTo(f,f,m);
    }else if(S.on===e.i&&f.sig>0){
      S.back+=DT;
      if(S.back>=5-f.sig){e.dmgMul/=S.k;S.on=-2;S.t=0;S.x0=e.x;S.y0=e.y}
    }
    // the guards
    const w=S.on===0||S.on===1?m.f[S.on]:null,o=w?m.f[1-w.i]:null;
    for(const q of S.g){
      if(q.dn>0)q.dn-=DT;
      if(q.jc>0)q.jc-=DT;
      if(q.pc>0)q.pc-=DT;
      if(q.kx||q.ky){q.x=p11clamp(q.x+q.kx*DT,P11_GR);q.y=p11clamp(q.y+q.ky*DT,P11_GR);q.kx*=.86;q.ky*=.86;if(q.kx*q.kx+q.ky*q.ky<4){q.kx=0;q.ky=0}}
      if(!w){q.j=-1;continue}                              // no crown on a head: they kneel where they are
      const dx=o.x-w.x,dy=o.y-w.y,d=Math.sqrt(dx*dx+dy*dy)||1,ux=dx/d,uy=dy/d,R=w.r+P11_GR+4;
      // its post: at the wearer's front, 50 degrees to its own side of the line to the other fighter
      p11go(q,p11clamp(w.x+(ux*.64-uy*.77*q.sd)*R,P11_GR),p11clamp(w.y+(uy*.64+ux*.77*q.sd)*R,P11_GR),(q.dn>0?110:300)*DT);
      for(let n=0;n<2;n++){                                // a guard is never inside a fighter
        const b=m.f[n];if(b.gone)continue;
        const bx=q.x-b.x,by=q.y-b.y,bd=Math.sqrt(bx*bx+by*by)||1,BR=b.r+P11_GR;
        if(bd<BR){q.x=p11clamp(b.x+bx/bd*BR,P11_GR);q.y=p11clamp(b.y+by/bd*BR,P11_GR)}
      }
      if(o.gone){q.j=-1;continue}
      const gx=o.x-q.x,gy=o.y-q.y,gd=Math.sqrt(gx*gx+gy*gy)||1;
      if(q.dn<=0)q.an=p11turn(q.an,datan2(gy,gx),9*DT);   // it faces the other fighter
      if(q.j>=0){                                         // a jab: out and back, landing at its furthest
        q.j+=DT;
        if(!q.hit&&q.j>=P11_JAB*.4){
          q.hit=1;
          if(gd<o.r+P11_GR+P11_GL+5){m.hurt(o,D.dmg*.3*f.dmgMul*rage,w);m.shove(o,gx/gd,gy/gd,KICK*.3)}
        }
        if(q.j>=P11_JAB)q.j=-1;
      }else if(q.dn<=0&&q.jc<=0&&gd<o.r+P11_GR+P11_GL+1){q.j=0;q.hit=0;q.jc=1.2}
      if(q.dn>0||q.pc>0||o.pcd>0||o.stunT>0)continue;
      const G=segs(o);                                    // the other fighter's weapon does not pass it
      for(let k=0;k<G.length;k++){
        const g=G[k];
        if(distPS(q.x,q.y,g[0],g[1],g[2],g[3])<P11_GR+WEAPON_HALF||(g[4]&&distPS(q.x,q.y,g[7],g[8],g[9],g[10])<P11_GR+g[4])){
          const ax=g[2]-g[0],ay=g[3]-g[1],al=Math.sqrt(ax*ax+ay*ay)||1;
          q.kx=-ay/al*o.dir*90+gx/gd*-60;q.ky=ax/al*o.dir*90+gy/gd*-60;      // it is knocked a step the way the blade was going
          o.dir*=-1;o.pcd=.25;q.pc=.5;q.dn=3.5;q.j=-1;
          m.events.push({k:'parry',x:q.x+gx/gd*P11_GR,y:q.y+gy/gd*P11_GR});
          break;
        }
      }
    }
  },
  hurt(f,src,dmg,m){const S=f.s;if(S.on===f.i&&f.hp>0){S.acc+=dmg;if(S.acc>=f.max*.18/m.len)p11crownOff(f,f,m,src)}},      // (/m.len: the same blows on any rung of a climb)
  dealt(f,v,dmg,m){const S=f.s;if(S.on===v.i&&v.hp>0){S.acc+=dmg;if(S.acc>=v.max*.1/m.len)p11crownOff(f,v,m,f)}}};

// Houndmaster: a spear, and a hound (a companion, see above: solid to its master, to the rival and to the rival's
// weapon). The owner, of the first version (a hound that only ran at the rival and bit): "Make something more
// interesting about the mechanic it feels basic". So now:
//   - the hound walks at its master's side until the whistle (every three seconds or so);
//   - on the whistle it runs the rival down and clamps onto its side. While it holds, the rival drags it and covers
//     three tenths less ground, the hound worries at it (small bites), and the master's own blows land two fifths
//     harder. The master himself keeps his course (Build 117, the owner: "I don't like units that defy natural
//     movement"; until then he was bent towards a held rival);
//   - the rival shakes it off by striking it (its weapon reaches anything on its rim within a turn); otherwise it lets
//     go after a couple of seconds. Each strike costs the hound a good part of its health; if it dies, the next one
//     answers the whistle four seconds later.
// q.st: 0 at heel, 1 running in, 2 holding on.
const P11_HELD=1.4;
BEHAVE.hound={
  init(f){const S=f.s;S.t=.5;S.n=0;S.wt=1.5;S.buff=0;S.bite=0},
  tick(f,e,m,rage){
    const D=FIGHTERS.hound,S=f.s,want=f.sig>=1?2:1,tough=1+.25*Math.max(0,f.sig-1);
    let have=0,grip=0,heel=0,out=0;
    if(S.wt>0&&S.wt<50)S.wt-=DT*f.spdMul;
    const c=dcos(f.aim),s=dsin(f.aim);
    for(const q of m.minions){
      if(q.own!==f.i||q.kind!=='hound')continue;
      have++;
      const hit=p11struck(q,f,e,m);
      if(hit){                                            // struck by the rival's weapon: it yelps, and lets go
        q.hp-=Math.min(hit*e.dmgMul,q.hp0*.3);
        if(q.st===2)q.st=0;
        p11snd(m,'bark',q,f.i,.6,1.7);
      }
      if(q.hp<q.seen){if(q.st===2&&!hit){q.st=0;q.stag=.3}q.seen=q.hp}       // shot off it
      if(q.st===2){                                       // holding on
        q.tt-=DT;q.bt-=DT;
        if(e.gone||e.hp<=0||q.tt<=0){                     // it lets go, and drops off
          q.st=0;q.vx=dcos(q.ga)*110;q.vy=dsin(q.ga)*110;
        }else{
          grip++;
          // where the rival will be once it has moved this step (it moves after this, when it is the second fighter)
          let ex=e.x,ey=e.y;
          if(e.i>f.i&&e.stunT<=0){ex=p11clamp(ex+(e.vx*(e.slowT>0?.6:1)+e.kx)*DT,e.r);ey=p11clamp(ey+(e.vy*(e.slowT>0?.6:1)+e.ky)*DT,e.r)}
          q.x=p11clamp(ex+dcos(q.ga)*(e.r+q.r-1.5),q.r);q.y=p11clamp(ey+dsin(q.ga)*(e.r+q.r-1.5),q.r);q.vx=0;q.vy=0;
          if(q.bt<=0){q.bt=.6;S.bite=1;m.hurt(e,D.dmg*.2*q.bk*f.dmgMul/(S.buff||1)*rage,f);S.bite=0}
          continue;
        }
      }
      let tx=f.x-s*q.side*(f.r+q.r+7)-c*6,ty=f.y+c*q.side*(f.r+q.r+7)-s*6,vmax=290,acc=1200;
      if(q.st===1){                                       // running in
        q.tt-=DT;tx=e.x;ty=e.y;vmax=340;acc=1500;
        if(e.gone||e.hp<=0||q.tt<=0)q.st=0;
        else if(q.stag<=0&&dhyp(q.x-e.x,q.y-e.y)<e.r+q.r+5){     // it has it
          q.st=2;q.tt=(2.2+.5*Math.max(0,f.sig-1));q.bt=.6;q.ga=datan2(q.y-e.y,q.x-e.x);q.vx=0;q.vy=0;grip++;
          m.events.push({k:'text',x:e.x,y:e.y-e.r,txt:'Held',col:'#f0dca4',i:f.i});
          m.events.push({k:'fx',n:'shards',x:(q.x+e.x)/2,y:(q.y+e.y)/2,num:5,col:'#f3ead6',lo:50,hi:140,size:1.8,i:f.i});
          S.bite=1;m.hurt(e,D.dmg*.5*q.bk*f.dmgMul/(S.buff||1)*rage,f);S.bite=0;
          continue;
        }
        out++;
      }else if(q.stag<=0&&dhyp(q.x-tx,q.y-ty)<40)heel++;else out++;
      p11steer(q,f,tx,ty,vmax,acc);
    }
    out+=grip;
    // the whistle
    if(S.wt>=50&&out===0)S.wt=2.4;                         // they are back: the next whistle is a few seconds off
    if(S.wt<=0&&heel>0&&!e.gone&&e.hp>0){
      S.wt=99;
      for(const q of m.minions)if(q.own===f.i&&q.kind==='hound'&&q.st===0){q.st=1;q.tt=4}
      m.events.push({k:'text',x:f.x,y:f.y-f.r,txt:'Whistle',col:'#f0dca4',i:f.i});
      p11snd(m,'rise',f,f.i,.5,1.9);                       // the whistle (no whistle in the library: a rising tone, played high)
      p11snd(m,'bark',f,f.i);
    }
    // a held rival: it covers less ground (the hound's drag), and the master's blows land harder
    if(grip&&!S.buff){S.buff=P11_HELD;f.dmgMul*=S.buff}
    else if(!grip&&S.buff){f.dmgMul/=S.buff;S.buff=0}
    if(grip&&!e.gone&&e.stunT<=0){e.x-=e.vx*.3*DT;e.y-=e.vy*.3*DT}
    // a hound short: the next one comes
    if(have>=want){S.t=4;return}
    S.t-=DT;
    if(S.t>0)return;
    S.t=S.n<want?.5:4;
    const a=m.rnd()*P11_TAU,hp=f.max*.5*tough;
    m.spawn(f,p11clamp(f.x+dcos(a)*(f.r+11),11),p11clamp(f.y+dsin(a)*(f.r+11),11),{kind:'hound',r:11,hp,dmg:0,sp:0,home:0,life:9999,wear:0,grace:9});
    const q=m.minions[m.minions.length-1];
    q.vx=0;q.vy=0;q.st=0;q.tt=0;q.bt=0;q.ga=0;q.stag=0;q.wcd=0;q.hp0=hp;q.seen=hp;q.side=have?-1:1;q.bk=(have?.6:1)*(1+.22*Math.max(0,f.sig-1));
    if(S.n>=want)p11snd(m,'bark',q,f.i,.7);
    S.n++;
  },
  dealt(f,v,dmg,m){                                       // the master's blow on a held rival
    if(f.s.buff&&!f.s.bite&&dmg>=v.max*.06){
      m.events.push({k:'fx',n:'sparks',x:v.x,y:v.y,num:9,col:'#ff9a6a',lo:80,hi:230,i:f.i});
      m.events.push({k:'text',x:v.x,y:v.y-v.r,txt:'Pinned',col:'#ffb08a',big:true,i:f.i});
    }
  }};

// ---------- art ----------
// Drawn the way the game's current art is (brawl-parts*.js): the ball and its emblem are the game's; weapons are the
// model pictures in art/weapons, set into the ball's side; minions are small balls of the same painted stone; fire is
// the engine's real fire (FX.flame); things on the floor are solid objects with a hard shadow. Flat colours, hard
// edges, no glow, no smoke, no dotted lines, no ring round an area, nothing drawn behind a thing in flight. Everything
// draws with g, the current context.
// This file loads before brawl-art.js on the page, so nothing here may touch ART when the file is read: p11setup()
// does that the first time something is drawn (and when the page has finished loading).
let p11ready=false,p11crownImg=null,p11crownSh=null;
const p11art=()=>typeof ART!=='undefined'&&!!ART&&!!ART.ok;
function p11setup(){
  if(p11ready||!p11art())return;
  p11ready=true;
  try{
    // The Adventurer's and the King's swords change with what they have, so this file draws them itself (their `over`).
    if(ART.HELD)Object.assign(ART.HELD,{goblin:'knife',orc:'axe2',cultist:'dagger',hound:'spear'});
    if(ART.register){ART.register('gun2',[194,126,170,17,8]);ART.register('wstaff',[206,82,150,9,8])}
    if(ART.use){
      ART.use('elf',['bow','arrow']);ART.use('dwarf',['gun2']);ART.use('witch',['wstaff','ice']);
      ART.use('hero',['sword1','sword2','shield','crystal']);ART.use('king',['sword2','sword4']);ART.use('cultist',['dagger']);
    }
  }catch(err){}
}
try{
  if(typeof document!=='undefined'&&document.addEventListener){
    document.addEventListener('DOMContentLoaded',p11setup);
    if(document.readyState==='complete'&&typeof setTimeout==='function')setTimeout(p11setup,0);      // loaded late, after the page was ready
  }
}catch(err){}
const p11now=()=>typeof NOW==='number'?NOW:0;
const p11ink=a=>{if(typeof resetInk==='function')resetInk(a);else g.globalAlpha=a};
// a model picture anywhere (as ART.drawAt takes it); false until it has arrived
function p11pic(name,x,y,an,len,o){
  p11setup();
  const T=p11art()?ART.strip(name):null;if(!T)return false;
  const a=g.globalAlpha;ART.drawAt(g,T,x,y,an,len,a,o);p11ink(a);return true;
}
// a model picture set into a ball's side, like an arm's weapon (b: anything with x, y and r); tint colours it
function p11held(b,name,an,len,tint,wide){
  p11setup();
  const T=p11art()?ART.strip(name):null;if(!T)return false;
  const a=g.globalAlpha;
  if(tint||wide)ART.drawAt(g,T,b.x+Math.cos(an)*b.r*.9,b.y+Math.sin(an)*b.r*.9,an,len+b.r*.1,a,{cut:b,ball:b,lift:b.r*.5,tint:tint||null,wide:wide||1});      // as drawHeld places it
  else ART.drawHeld(g,b.x,b.y,b.r,T,an,len,a,0);
  p11ink(a);return true;
}
// a small ball of the fighters' own painted stone, with an emblem (or none, for a key that has no emblem);
// hit: it has just been struck and flashes pale; bare: it throws no shadow on the floor
function p11ball(x,y,r,key,col,hit,bare){
  p11setup();
  if(p11art()&&typeof PX==='number'){
    try{
      const pic=ART.ball(key,col,ART.size(r*2*PX));
      if(pic){const a=g.globalAlpha;ART.drawBall(g,pic,x,y,r,a,!!hit,!bare);p11ink(a);return true}
    }catch(err){}
  }
  g.fillStyle=hit?'#e9c9c9':col;g.strokeStyle='#090b0d';g.lineWidth=Math.max(.5,r*.08);g.beginPath();g.arc(x,y,Math.max(.5,r),0,P11_TAU);g.fill();g.stroke();
  return false;
}
// a hard shadow on the floor: a flat dark ellipse down and to the right of the thing (the lamp is top left)
function p11shadow(x,y,rx,ry,a){
  const al=g.globalAlpha;
  g.globalAlpha=al*(a===undefined?.45:a);g.fillStyle='#000';g.beginPath();g.ellipse(x,y,Math.max(.2,rx),Math.max(.2,ry),0,0,P11_TAU);g.fill();g.globalAlpha=al;
}
// a small white four-pointed glint
function p11glint(x,y,s){
  g.fillStyle='#ffffff';g.beginPath();
  g.moveTo(x,y-s);g.lineTo(x+s*.22,y-s*.22);g.lineTo(x+s,y);g.lineTo(x+s*.22,y+s*.22);g.lineTo(x,y+s);g.lineTo(x-s*.22,y+s*.22);g.lineTo(x-s,y);g.lineTo(x-s*.22,y-s*.22);
  g.closePath();g.fill();
}
// the plain steel blade the game draws where there are no pictures (the tests)
function p11blade(f,A,an){if(typeof turned==='function'&&typeof steelBlade==='function'){turned(f,an);steelBlade(f.r,A.l,2.3);g.restore()}}

// ----- Goblin: gold coins -----
// A coin seen from above: a dark gold rim, a bright face, a raised edge that catches the lamp, a stamped mark and a
// glint. `flat` is how much of its face is showing (1 lying down, near 0 edge-on), `tilt` the way it is turned.
function p11coin(x,y,r,flat,tilt){
  const ry=r*Math.max(.16,flat);
  g.save();g.translate(x,y);g.rotate(tilt);
  g.fillStyle='#7a5410';g.beginPath();g.ellipse(0,0,r,ry,0,0,P11_TAU);g.fill();
  g.fillStyle='#e2ac2e';g.beginPath();g.ellipse(0,0,r*.84,ry*.84,0,0,P11_TAU);g.fill();
  if(flat>.45){
    g.fillStyle='#f6d568';g.beginPath();g.ellipse(-r*.06,-ry*.08,r*.6,ry*.6,0,0,P11_TAU);g.fill();
    g.fillStyle='#b98318';g.beginPath();g.moveTo(0,-ry*.34);g.lineTo(r*.3,0);g.lineTo(0,ry*.34);g.lineTo(-r*.3,0);g.closePath();g.fill();
  }
  g.restore();
  g.strokeStyle='#fff0b0';g.lineWidth=Math.max(.4,r*.16);g.lineCap='round';
  g.save();g.translate(x,y);if(flat<.95)g.rotate(tilt);g.beginPath();g.ellipse(0,0,r*.9,ry*.9,0,3.5,4.9);g.stroke();g.restore();   // lying flat, the lit edge is the one towards the lamp
}
LOOKS.goblin={
  under(f,m){                                             // coins lying on the floor
    const al=g.globalAlpha;
    for(const q of f.s.coins){
      if(q.t<.3)continue;
      const old=q.t>7.1&&Math.floor(q.t*7)%2===0;          // about to be swept away: it blinks
      if(old)continue;
      p11shadow(q.x+1.4,q.y+1.7,5,4.7,.5);
      p11coin(q.x,q.y,4.8,1,q.rot);
      p11glint(q.x-1.7,q.y-2,2+.7*Math.sin(p11now()*3+q.rot*5));
    }
    g.globalAlpha=al;
  },
  top(f,m){                                               // coins in the air, turning over as they fly
    for(const q of f.s.coins){
      if(q.t>=.3)continue;
      const p=Math.max(0,q.t/.3),h=Math.sin(p*Math.PI)*15,x=q.x0+(q.x-q.x0)*p,gy=q.y0+(q.y-q.y0)*p;
      p11shadow(x+1.4+h*.25,gy+1.7+h*.3,4.6-h*.1,4.3-h*.1,.4);
      p11coin(x,gy-h,4.8,Math.abs(Math.cos(p*9.5+q.rot)),q.rot+p*3);
    }
  }};

// ----- Orc: the fire of its frenzy -----
// The fire is on its axe: the head of the axe burns, a little at one level of frenzy and a blaze at five. (Until Build
// 117 the flames stood all round the ball, a ring of fire; the owner wants nothing drawn round a fighter.) With no axe
// (a hex has taken it) nothing burns.
// where the head of its axe is: [x, y, the axe's angle], or null
function p11axe(f){
  const A=f.arms&&f.arms[0];
  if(!A||A.extra||!(A.l>4))return null;
  const an=f.ang*A.rate+A.a,d=f.r+A.l*.8;
  return [f.x+Math.cos(an)*d,f.y+Math.sin(an)*d,an,A.l];
}
LOOKS.orc={
  over(f){                                                // real flames on the head of the axe, bigger with every level of its frenzy
    const S=f.s,n=S.n||0;
    if(n<1||f.gone||typeof FX==='undefined'||!FX.flame)return;
    const H=p11axe(f);if(!H)return;
    const t=p11now(),k=Math.min(1,n/5),s=Math.sin(H[2]),c=Math.cos(H[2]),w=H[3]*.2,N=n>=5?4:n>=3?3:2,al=g.globalAlpha;
    for(let j=0;j<N;j++){                                  // a few flames, one over another, standing up off the head of the axe
      const u=((j*5)%N)/Math.max(1,N-1)*2-1,v=t*(1.5+.21*(j%4))+j*.37,ph=.26+.2*(v%1),sz=(6+7.5*k)*(.8+.3*((j*7)%5)/4);
      FX.flame(g,H[0]-s*u*w,H[1]+c*u*w-sz*.5,sz,ph,j*1.3+f.i*5+Math.floor(t*6+j)*2.1);
    }
    g.globalAlpha=al;
  },
  amb(f,e,m,dt){                                          // embers off the burning axe
    if(m.over||f.gone||typeof FX==='undefined'||!((f.s.n||0)>=2))return;
    const H=p11axe(f);if(!H)return;
    for(let n=FX.due(f.i,'p11o',2+2*f.s.n,dt);n>0;n--)FX.embers(H[0]+(Math.random()-.5)*8,H[1]+(Math.random()-.5)*8,1,Math.random()<.4?'#ffd27a':'#ff7a2a',{life:.5});
  }};

// ----- Elf: the leap, the bow, and its arrows -----
// In the air it is drawn a little higher up the screen and a touch larger, over a hard shadow that stays on the floor
// where it really is: `back` runs before the game draws the ball, inside the save the game makes for this fighter, so
// what it does to the canvas holds for the ball, the bow and nothing else.
const P11_HOP=12;
const p11hop=f=>f.s.lp>=0?Math.sin(Math.PI*Math.min(1,f.s.lp))*P11_HOP:0;
LOOKS.elf={
  under(f,m){
    const h=p11hop(f);
    if(h>0)p11shadow(f.x+2+h*.55,f.y+3+h*.7,f.r*(.96-h*.014),f.r*(.8-h*.014),.5);
  },
  back(f){
    const h=p11hop(f);
    if(h>0){const k=1+h*.007;g.translate(f.x,f.y-h);g.scale(k,k);g.translate(-f.x,-f.y)}
  },
  over(f,m){                                              // the bow, held across its front towards the rival; an arrow on the string just before it looses
    const a=f.aim,c=Math.cos(a),s=Math.sin(a),r=f.r,nock=f.s.t<.4||f.s.lp>=.35;
    if(!p11pic('bow',f.x+c*(r+3),f.y+s*(r+3),a+1.5708,38,{mid:true,ball:f,wide:1.15})){
      g.strokeStyle='#b9803a';g.lineWidth=1.6;g.lineCap='round';g.beginPath();g.arc(f.x,f.y,r+5,a-.7,a+.7);g.stroke();
    }
    if(nock)p11pic('arrow',f.x+c*(r-6),f.y+s*(r-6),a,19,{cut:f,flat:true});
  },
  top(f,m){                                               // arrows in flight
    for(const q of f.s.ar){
      const c=Math.cos(q.an),s=Math.sin(q.an);
      if(!p11pic('arrow',q.x-c*17,q.y-s*17,q.an,19,{lift:4})){
        g.strokeStyle='#c9a877';g.lineWidth=1.2;g.lineCap='round';g.beginPath();g.moveTo(q.x-c*15,q.y-s*15);g.lineTo(q.x,q.y);g.stroke();
      }
    }
  }};

// ----- Dwarf: the hand cannon and its iron balls -----
LOOKS.dwarf={
  over(f,m){
    // The cannon is the banded barrel and flared muzzle of the gun2 model: the picture is set so deep into the ball
    // that its stock and body are inside it (cut off at the rim), and only the barrel stands out, about 20 long.
    const S=f.s,a=S.fl>0?S.an:f.aim,c=Math.cos(a),s=Math.sin(a),r=f.r,L=44,back=S.fl>0?4*S.fl/.14:0,d=r*.9-.5*L-2-back;
    if(!p11pic('gun2',f.x+c*d,f.y+s*d,a,L,{cut:f,ball:f,lift:r*.4})&&typeof barrel==='function'){barrel(f,a,5,13,false);p11ink(g.globalAlpha)}
  },
  top(f,m){
    for(const q of f.s.b)p11ball(q.x,q.y,6,'p11shot','#3a3d42');
  }};

// ----- Adventurer: what it has earned, and how it earns it -----
// Its sword (a short broad blade, then the greatsword), the shield opposite it, the crystal circling it and in flight.
// Each new thing grows into place over a third of a second from the moment of the level.
// Experience is a blue gem: a small cut stone, six-sided, each facet one flat tone (lit from the top left, as
// everything is), with a small hard shadow. It lies on the floor, and it flies, alone, from wherever experience was
// earned into the bar under him. The bar is four small cells, one for each level to come: the one he is on fills with
// blue, and a level won turns its cell gold.
const p11since=(f,m,lv)=>p11ease((((m&&m.t)||0)-(f.s.at[lv]||0))/.3);
const P11_XPC='#3fc4ff';
const P11_GEM=[[0,-.5],[.36,-.2],[.36,.2],[0,.5],[-.36,.2],[-.36,-.2]];      // its outline, for a gem one unit tall
const P11_FACET=['#59ccff','#1f8fe2','#0f66b8','#1a7fd2','#49bdf6','#b4eeff'];      // the facet on each side, clockwise from the top right
// a gem s tall at (x,y), its shadow falling lift away
function p11gem(x,y,s,lift){
  if(s<.6)return;
  p11shadow(x+lift*.75+s*.04,y+lift*.9+s*.06,s*.36,s*.4,.5);
  const G=P11_GEM,k=.5;
  g.fillStyle='#06305c';g.beginPath();
  for(let i=0;i<6;i++){const X=x+G[i][0]*s*1.12,Y=y+G[i][1]*s*1.1;if(i)g.lineTo(X,Y);else g.moveTo(X,Y)}
  g.closePath();g.fill();                                 // its dark edge
  for(let i=0;i<6;i++){
    const a=G[i],b=G[(i+1)%6];
    g.fillStyle=P11_FACET[i];g.beginPath();g.moveTo(x+a[0]*s,y+a[1]*s);g.lineTo(x+b[0]*s,y+b[1]*s);g.lineTo(x+b[0]*s*k,y+b[1]*s*k);g.lineTo(x+a[0]*s*k,y+a[1]*s*k);g.closePath();g.fill();
  }
  g.fillStyle='#7fdcff';g.beginPath();
  for(let i=0;i<6;i++){const X=x+G[i][0]*s*k,Y=y+G[i][1]*s*k;if(i)g.lineTo(X,Y);else g.moveTo(X,Y)}
  g.closePath();g.fill();                                 // the flat top of it
}
// the bar: where it is, and where on it the experience now arriving lands. [left, top, width of a cell, height, gap, x of the fill's end]
function p11barAt(f){
  const S=f.s,W=7,H=3.6,GAP=1,tw=4*W+3*GAP,x0=Math.min(AW-tw-2,Math.max(2,f.x-tw/2)),y0=Math.min(AW-H-2,f.y+f.r+4.6);
  const j=Math.min(3,S.lv-1),part=S.lv>=5?1:Math.min(1,S.xp/S.need[j]);
  return [x0,y0,W,H,GAP,x0+j*(W+GAP)+W*part];
}
LOOKS.hero={
  arm(f,A,x1,y1,x2,y2,an){if(!p11art())p11blade(f,A,an)},
  under(f,m){                                             // the gems lying about the floor
    const t=p11now();
    for(const q of f.s.gems){
      const k=q.o?1-p11ease(q.o/.3):p11ease(q.t/.3);       // one rises out of the floor, and sinks back when there is nothing left to learn
      p11gem(q.x,q.y,12.5*k,1.6*k);
      if(k>=1)p11glint(q.x-1.6,q.y-3.2,1.2+1.5*Math.max(0,Math.sin(t*3.3+q.rot*7)));
    }
  },
  over(f,m){
    const S=f.s,r=f.r,A=f.arms[0];
    if(A&&!A.extra&&A.l>.02)p11held(f,S.lv>=3?'sword2':'sword1',f.ang*A.rate+A.a,A.l);
    if(S.lv>=2){                                          // the shield, on the arm opposite the sword
      const a=f.ang+Math.PI,R=r*.5*p11since(f,m,2),cx=f.x+Math.cos(a)*r*.95,cy=f.y+Math.sin(a)*r*.95;
      if(R>.5){
        if(!p11pic('shield',cx,cy,0,R*2.04,{ball:f,lift:4})){g.fillStyle='#b98a4a';g.strokeStyle='#5a3d1c';g.lineWidth=1;g.beginPath();g.arc(cx,cy,R,0,P11_TAU);g.fill();g.stroke()}
        if(S.cl>0){const al=g.globalAlpha;g.globalAlpha=al*.5;g.fillStyle='#fff';g.beginPath();g.arc(cx,cy,R*.98,0,P11_TAU);g.fill();g.globalAlpha=al}      // it rings
      }
    }
    if(S.lv>=4&&S.orb>.05){                               // the crystal, circling
      const k=p11ease(S.orb),x=f.x+Math.cos(S.oa)*(r+9),y=f.y+Math.sin(S.oa)*(r+9);
      if(p11pic('crystal',x,y,S.oa+1.5708,10*k,{mid:true,lift:5,ball:f}))p11glint(x-1.5,y-2,(1.6+.7*Math.sin(p11now()*6))*k);
      else{g.fillStyle='#c46ae6';g.beginPath();g.moveTo(x,y-4*k);g.lineTo(x+3*k,y);g.lineTo(x,y+4*k);g.lineTo(x-3*k,y);g.closePath();g.fill()}
    }
  },
  top(f,m){
    const S=f.s;
    for(const q of S.b){                                  // the crystal in flight
      if(p11pic('crystal',q.x,q.y,q.an,11,{mid:true,lift:6}))p11glint(q.x-1.5,q.y-2,2);
      else{g.fillStyle='#c46ae6';g.beginPath();g.arc(q.x,q.y,3,0,P11_TAU);g.fill()}
    }
    if(f.gone)return;
    // the bar of experience under him
    const B=p11barAt(f),x0=B[0],y0=B[1],W=B[2],H=B[3],GAP=B[4],al=g.globalAlpha,lit=Math.max(0,S.gl||0)/.3;
    g.fillStyle='#06080b';g.fillRect(x0-1,y0-1,4*W+3*GAP+2,H+2);
    for(let j=0;j<4;j++){
      const x=x0+j*(W+GAP),won=S.lv>j+1,part=S.lv===j+1?Math.min(1,S.xp/S.need[j]):0;
      g.fillStyle='#252c36';g.fillRect(x,y0,W,H);
      if(won){g.fillStyle='#f2c043';g.fillRect(x,y0,W,H);g.fillStyle='#fff0b8';g.fillRect(x,y0,W,H*.36)}
      else if(part>0){g.fillStyle=P11_XPC;g.fillRect(x,y0,W*part,H);g.fillStyle='#c4efff';g.fillRect(x,y0,W*part,H*.36)}
      // what has just been added shows white for a moment: the cell he is filling, or the one a level has just closed
      if(lit>0&&(part>0||(won&&j===S.lv-2&&(m.t-(S.at[S.lv]||0))<.3))){g.globalAlpha=al*Math.min(1,lit)*.85;g.fillStyle='#ffffff';g.fillRect(x,y0,won?W:W*part,H);g.globalAlpha=al}
    }
    // experience on its way to the bar: the gem alone, rising off the floor and dropping into it
    for(const q of S.fly){
      const p=Math.min(1,q.t/q.d),u=p*p,v=1-u,tx=B[5],ty=y0+H/2,cx=(q.x+tx)/2,cy=Math.min(q.y,ty)-16;
      const x=v*v*q.x+2*v*u*cx+u*u*tx,y=v*v*q.y+2*v*u*cy+u*u*ty,big=q.k===2?12.5:q.k===0?9:6.5;
      p11gem(x,y,big+(4.5-big)*u,1.6+7*Math.sin(Math.PI*p));
    }
  }};

// ----- Witch: her staff, the hex, and the toad -----
// A toad carries nothing: while the hex holds, what the rival's class draws on and round its own ball (a bow, a
// shield, horns, legs) is left out. Its drawing is switched off before the fighters are drawn (under) and put back
// straight after (top), the same frame; what it leaves on the floor and its minions are still drawn.
const p11off=typeof Map!=='undefined'?new Map():null;
function p11bare(L){if(p11off&&L&&!p11off.has(L)){p11off.set(L,[L.back,L.over]);L.back=undefined;L.over=undefined}}
function p11dress(){if(p11off&&p11off.size){p11off.forEach((v,L)=>{L.back=v[0];L.over=v[1]});p11off.clear()}}
LOOKS.witch={
  under(f,m){
    const e=m&&m.f?m.f[1-f.i]:null;
    if(f.s.toad>0&&e&&e.hp>0)p11bare(LOOKS[e.key]);
  },
  over(f,m){
    const a=f.aim+.9,r=f.r;
    if(!p11pic('wstaff',f.x+Math.cos(a)*r*.86,f.y+Math.sin(a)*r*.86,a,22+r*.14,{cut:f,ball:f,lift:r*.45,wide:1.25,tint:'#bdf5a0'})){
      g.strokeStyle='#6f4d30';g.lineWidth=2;g.lineCap='round';g.beginPath();g.moveTo(f.x+Math.cos(a)*f.r,f.y+Math.sin(a)*f.r);g.lineTo(f.x+Math.cos(a)*(f.r+22),f.y+Math.sin(a)*(f.r+22));g.stroke();
    }
  },
  top(f,m){
    const S=f.s,e=m&&m.f?m.f[1-f.i]:null,t=p11now();
    p11dress();
    if(S.hx){                                             // the hex in flight
      const q=S.hx;
      // a green shard turning over and over: the Glacier's block of ice, stained green
      if(p11pic('ice',q.x,q.y,t*7,6.4,{tint:'#63e84a',lift:5,snap:true}))p11glint(q.x-2,q.y-2.4,2.2+.8*Math.sin(t*14));
      else{
        const a=t*9;g.fillStyle='#6fe05a';g.beginPath();g.moveTo(q.x+Math.cos(a)*5,q.y+Math.sin(a)*5);g.lineTo(q.x+Math.cos(a+1.57)*2.2,q.y+Math.sin(a+1.57)*2.2);g.lineTo(q.x-Math.cos(a)*5,q.y-Math.sin(a)*5);g.lineTo(q.x-Math.cos(a+1.57)*2.2,q.y-Math.sin(a+1.57)*2.2);g.closePath();g.fill();
      }
    }
    if(S.toad>0&&e&&e.hp>0){                              // the toad: the game's Frog ball, where the rival was
      const al=g.globalAlpha;
      if(e.gone)g.globalAlpha=al*.2;
      p11ball(e.x,e.y,e.r,'frog','#5a9e3a');
      g.globalAlpha=al;
    }
  }};

// ----- Cultist: five candles, the fiend, and the fiend's end -----
// A candle standing on the floor at (x,y): a stub of wax (h tall, lit from the top left), its wick, a hard shadow, and
// when it is lit a small real flame, drawn a little taller than wide.
function p11candle(x,y,lit,k,t){
  const w=2.5,h=7.4;
  p11shadow(x+2.6,y+1.6,3.4,1.5,.5);
  g.fillStyle='#a8966f';g.fillRect(x-w,y-h,w*2,h);                         // the wax, darker on the side away from the lamp
  g.fillStyle='#e9dfc2';g.fillRect(x-w,y-h,w*1.25,h);
  g.fillStyle='#a8966f';g.beginPath();g.ellipse(x,y,w,1,0,0,3.1416);g.fill();
  g.fillStyle='#e9dfc2';g.beginPath();g.ellipse(x-w*.375,y,w*.625,.9,0,1.5708,3.1416);g.lineTo(x-w*.375,y);g.closePath();g.fill();
  g.fillStyle='#f9f3e0';g.beginPath();g.ellipse(x,y-h,w,1,0,0,P11_TAU);g.fill();
  g.fillStyle='#d9cba6';g.beginPath();g.ellipse(x+.3,y-h+.1,w*.5,.5,0,0,P11_TAU);g.fill();     // the hollow round the wick
  g.strokeStyle='#241a12';g.lineWidth=.7;g.lineCap='butt';g.beginPath();g.moveTo(x,y-h);g.lineTo(x+.2,y-h-1.8);g.stroke();
  if(!lit)return;
  const ph=.3+.16*((t*(1.7+.23*k)+k*.37)%1),fy=y-h-5.4;
  let ok=false;
  if(typeof FX!=='undefined'&&FX.flame){g.save();g.translate(x,fy);g.scale(.7,1.25);ok=FX.flame(g,0,0,4.4,ph,k*1.7+Math.floor(t*7+k)*2.1);g.restore()}
  if(!ok){g.fillStyle='#f6862a';g.beginPath();g.moveTo(x-1.8,y-h-1.6);g.quadraticCurveTo(x-.4,y-h-5,x,y-h-8);g.quadraticCurveTo(x+1.7,y-h-4,x+1.8,y-h-1.6);g.closePath();g.fill()}
}
const P11_CANDLES=[-.7,.35,1.5708,2.79,3.84];              // where the five stand round it: none at the top, where its name is
// A fiend's end (d: what p11banish left; d.t: how long ago). A rift of red light opens in the floor under it; cut down
// by a blow, it is in two halves along the cut, which tip into the rift (let go by the rite, it sinks into it whole);
// and the rift closes. Its dagger is thrown
// clear, turns over in the air, and lies on the floor for a moment. Flat colours and hard edges throughout.
const P11_RIFT=['#12030a','#c4201a','#ff8a3a','#ffe2a0'];   // the rift: its dark lip, the red light, the hot middle, the white seam
function p11rift(d){
  const t=d.t,open=p11ease(t/.12)*(1-p11ease((t-.5)/.32)),len=d.r*1.45*p11ease(t/.1)*(1-p11ease((t-.7)/.22));
  if(open<=.02||len<=.5)return;
  const cx=-d.uy,cy=d.ux,N=10;                             // it lies across the way the blow went
  for(let layer=0;layer<4;layer++){
    // each layer a jagged lens: the lip, the red light in it, the hot middle, the white seam. The jags are the crack's
    // own (the same for every layer); a layer further in is narrower and a little shorter.
    const W=layer===0?4.3*open+1.1:layer===1?4.3*open:layer===2?2.1*open:.6*open,L=len*(layer?1-.09*layer:1.05);
    g.fillStyle=P11_RIFT[layer];g.beginPath();
    for(let pass=0;pass<2;pass++)for(let i=0;i<=N;i++){
      const j=pass?N-i:i,u=j/N*2-1,w=W*Math.pow(Math.max(0,1-u*u),.6),z=(Math.sin(j*7.3+d.ka)+.6*Math.sin(j*3.1+d.ka*2))*1.25*(1-u*u);
      const off=z+(pass?-w:w),x=d.x+cx*u*L+d.ux*off,y=d.y+cy*u*L+d.uy*off;
      if(!pass&&!i)g.moveTo(x,y);else g.lineTo(x,y);
    }
    g.closePath();g.fill();
  }
}
function p11halves(d){
  const t=d.t;
  if(t>=.5)return;
  const fall=p11ease((t-.1)/.4),out=5.5*p11ease(t/.1)*(1-fall),k=1-.86*fall,th=Math.atan2(d.uy,d.ux),R=d.r*1.3,al=g.globalAlpha;
  if(!d.cut){                                             // let go by the rite: it goes down whole
    g.save();g.translate(d.x,d.y);g.scale(k,k);
    p11ball(0,0,d.r,'demon','#8a1620',false,true);
    if(fall>0){g.globalAlpha=al*.75*fall;g.fillStyle='#12030a';g.beginPath();g.arc(0,0,d.r*1.02,0,P11_TAU);g.fill()}
    g.restore();p11ink(al);
    return;
  }
  for(let sd=-1;sd<2;sd+=2){
    g.save();
    g.translate(d.x+d.ux*out*sd,d.y+d.uy*out*sd);g.rotate(sd*.85*fall);g.rotate(th);
    g.beginPath();g.rect(sd>0?0:-R,-R,R,2*R);g.clip();      // this half of it: the side of the cut the blow threw it to, or the other
    g.rotate(-th);g.scale(k,k);
    p11ball(0,0,d.r,'demon','#8a1620',t<.07,true);
    if(fall>0){g.globalAlpha=al*.75*fall;g.fillStyle='#12030a';g.beginPath();g.arc(0,0,d.r*1.02,0,P11_TAU);g.fill();g.globalAlpha=al}      // it darkens as it goes down
    g.rotate(th);g.fillStyle=t<.16?'#ffe2a0':'#ff7a2e';g.fillRect(sd>0?0:-1.3,-d.r*.97,1.3,d.r*1.94);      // the cut face, still hot
    g.restore();
  }
  p11ink(al);
}
function p11dropped(d){
  const t=d.t,p=Math.min(1,t/.34),h=Math.sin(Math.PI*p)*9,c=Math.cos(d.an),s=Math.sin(d.an);
  const x0=d.x+c*(d.r+6),y0=d.y+s*(d.r+6),x=x0+(d.kx-x0)*p,y=y0+(d.ky-y0)*p,al=g.globalAlpha;
  g.globalAlpha=al*Math.max(0,Math.min(1,(P11_GONE-t)/.35));      // it lies there, and then it is gone
  if(!p11pic('dagger',x,y-h,d.an+d.kt*p,P11_FL+1.3,{mid:true,lift:1.4+h*.7})){
    const a=d.an+d.kt*p;g.strokeStyle='#d7dde2';g.lineWidth=1.8;g.lineCap='round';g.beginPath();g.moveTo(x-Math.cos(a)*7,y-h-Math.sin(a)*7);g.lineTo(x+Math.cos(a)*7,y-h+Math.sin(a)*7);g.stroke();
  }
  p11ink(al);
}
LOOKS.cultist={
  under(f,m){                                             // the candles stand round it and go with it; they light one by one as the chant fills
    const S=f.s,lit=Math.min(5,Math.floor(S.p/S.need*6)),t=p11now(),R=f.r+15;
    for(const d of S.dead)p11rift(d);                      // what its dead fiends leave: the rift first, then what lies and falls on it
    for(const d of S.dead){p11dropped(d);p11halves(d)}
    for(const k of [0,4,1,3,2]){                           // the far ones first, so a near one stands in front
      const a=P11_CANDLES[k];
      p11candle(f.x+Math.cos(a)*R,f.y+Math.sin(a)*R+4,k<lit,k,t);
    }
  }};
if(typeof MINION_LOOKS!=='undefined'){
  // the fiend: a ball of painted stone in dark red with the Demon's emblem, and its dagger set into its side
  // A blow that does not end it leaves a crack that shows red-hot. While its master is frozen it stands frozen too.
  MINION_LOOKS.fiend=function(q,t){
    const own=typeof MATCH!=='undefined'&&MATCH&&MATCH.f?MATCH.f[q.own]:null,iced=!!(own&&own.stunT>0&&own.hp>0),al=g.globalAlpha;
    p11ball(q.x,q.y,q.r,'demon','#8a1620',q.hf>0);
    for(let n=0;n<(q.hits||0)&&n<4;n++){                   // its wounds
      const a=(q.a0||0)+n*2.3+.6,c=Math.cos(a),s=Math.sin(a),r=q.r;
      for(let pass=0;pass<2;pass++){
        g.strokeStyle=pass?'#ff8a3a':'#1c0408';g.lineWidth=pass?.6:1.5;g.lineCap='butt';g.lineJoin='miter';g.beginPath();
        g.moveTo(q.x+c*r*.97,q.y+s*r*.97);
        g.lineTo(q.x+c*r*.72-s*r*.14,q.y+s*r*.72+c*r*.14);g.lineTo(q.x+c*r*.5+s*r*.1,q.y+s*r*.5-c*r*.1);g.lineTo(q.x+c*r*.26-s*r*.08,q.y+s*r*.26+c*r*.08);
        g.stroke();
      }
    }
    p11ink(al);
    if(typeof q.ang==='number'&&!p11held(q,'dagger',q.ang,P11_FL)){
      const c=Math.cos(q.ang),s=Math.sin(q.ang);
      g.strokeStyle='#d7dde2';g.lineWidth=2;g.lineCap='round';g.beginPath();g.moveTo(q.x+c*q.r,q.y+s*q.r);g.lineTo(q.x+c*(q.r+P11_FL),q.y+s*(q.r+P11_FL));g.stroke();
    }
    if(iced){g.globalAlpha=al*.5;g.fillStyle='#cfeeff';g.beginPath();g.arc(q.x,q.y,q.r*.98,0,P11_TAU);g.fill();g.globalAlpha=al;p11glint(q.x-q.r*.35,q.y-q.r*.4,2.2)}
  };
  // the hound: a little ball in its master's colour with a wolf's head on it. While it holds on it is drawn pressed
  // into the rival's side (the rival's ball is drawn over it), worrying at it from side to side.
  MINION_LOOKS.hound=function(q,t){
    let x=q.x,y=q.y;
    const e=q.st===2&&typeof MATCH!=='undefined'&&MATCH&&MATCH.f?MATCH.f[1-q.own]:null;
    if(e){const dx=e.x-x,dy=e.y-y,d=Math.hypot(dx,dy)||1,tug=Math.sin(t*17)*1.4;x+=dx/d*3.5-dy/d*tug;y+=dy/d*3.5+dx/d*tug}
    p11ball(x,y,q.r,'houndpet',q.col||'#8b6b4a');
  };
  // the Adventurer's drake: a little orange ball with a dragon on it
  MINION_LOOKS.p11pet=function(q,t){p11ball(q.x,q.y,q.r,'dragon','#e0703a')};
}

// ----- King: the crown, the greatsword, the guards -----
// The crown is the picture the daily video puts on its winner (art/ui/crown-v1.webp). w is its width; with `floor` it
// lies on the floor and throws a hard shadow.
function p11crownPic(){
  if(!p11crownImg&&typeof Image!=='undefined'){try{p11crownImg=new Image();p11crownImg.src='art/ui/crown-v1.webp'}catch(err){p11crownImg=null}}
  const ok=p11crownImg&&p11crownImg.complete&&p11crownImg.naturalWidth>0;
  if(ok&&!p11crownSh&&typeof document!=='undefined'){
    try{
      const cv=document.createElement('canvas');cv.width=p11crownImg.naturalWidth;cv.height=p11crownImg.naturalHeight;
      const c=cv.getContext('2d');c.drawImage(p11crownImg,0,0);c.globalCompositeOperation='source-in';c.fillStyle='#000';c.fillRect(0,0,cv.width,cv.height);p11crownSh=cv;
    }catch(err){p11crownSh=null}
  }
  return ok?p11crownImg:null;
}
function p11crown(x,y,w,rot,lift){
  const pic=p11crownPic(),h=w*.8,al=g.globalAlpha;
  g.save();
  if(pic){
    if(lift>0&&p11crownSh){g.globalAlpha=al*.45;g.save();g.translate(x+lift*.75,y+lift*.9);g.rotate(rot);g.drawImage(p11crownSh,-w/2,-h/2,w,h);g.restore();g.globalAlpha=al}
    g.translate(x,y);g.rotate(rot);g.drawImage(pic,-w/2,-h/2,w,h);
  }else{                                                  // until the picture has arrived: a plain gold crown
    g.translate(x,y);g.rotate(rot);g.scale(w/2,h/2);
    g.fillStyle='#e2ac2e';g.strokeStyle='#7a5410';g.lineWidth=.12;g.lineJoin='round';
    g.beginPath();g.moveTo(-1,.8);g.lineTo(-1,-.5);g.lineTo(-.5,.05);g.lineTo(0,-.9);g.lineTo(.5,.05);g.lineTo(1,-.5);g.lineTo(1,.8);g.closePath();g.fill();g.stroke();
  }
  g.restore();g.globalAlpha=al;
}
const P11_GOLD='#ffcf5a',P11_GUARD='#b8922e';
LOOKS.king={
  arm(f,A,x1,y1,x2,y2,an){if(!p11art())p11blade(f,A,an)},
  under(f,m){
    const S=f.s,up=S.on===0||S.on===1;
    if(S.on===-1&&S.t>=.35)p11crown(S.x,S.y,19,.12,1.8);    // the crown lying on the floor
    // the guards: small gold balls with the King's mark, each with a slim sword. Standing, the sword points at the other
    // fighter and darts out in a jab; kneeling (no crown on a head, or knocked down) it is smaller, its sword lowered.
    // (Drawn before the fighters, so a fighter's name is never under a guard.)
    for(const q of S.g){
      const ok=up&&q.dn<=0,R=ok?P11_GR:P11_GR*.84,ext=q.j>=0?6*Math.sin(Math.PI*Math.min(1,q.j/P11_JAB)):0;
      const b={x:q.x,y:q.y,r:R},an=ok?q.an:q.an+1.9*q.sd;
      p11ball(q.x,q.y,R,'king',P11_GUARD);
      if(!p11held(b,'sword4',an,(ok?P11_GL:P11_GL*.8)+ext)){
        const c=Math.cos(an),s=Math.sin(an);
        g.strokeStyle='#d7dde2';g.lineWidth=1.4;g.lineCap='round';g.beginPath();g.moveTo(q.x+c*R,q.y+s*R);g.lineTo(q.x+c*(R+P11_GL+ext),q.y+s*(R+P11_GL+ext));g.stroke();
      }
    }
  },
  over(f,m){                                              // his sword: gilded while he wears the crown, plain steel when he does not
    const A=f.arms[0];
    if(A&&!A.extra&&A.l>.02)p11held(f,'sword2',f.ang*A.rate+A.a,A.l,f.s.on===f.i?P11_GOLD:null);
  },
  top(f,m){
    const S=f.s,up=S.on===0||S.on===1,al=g.globalAlpha;
    if(up){                                               // worn: small, on top of the wearer's ball
      const w=m.f[S.on];
      if(w&&w.hp>0){if(w.gone)g.globalAlpha=al*.2;p11crown(w.x,w.y-w.r*.78,w.r*.9,0,0);g.globalAlpha=al}
    }else if(S.on===-1&&S.t<.35){                         // knocked off: it tumbles through the air
      const p=S.t/.35,h=Math.sin(p*Math.PI)*16,x=S.x0+(S.x-S.x0)*p,gy=S.y0+(S.y-S.y0)*p;
      p11crown(x,gy-h-(1-p)*f.r*.7,19,.12+(1-p)*4,2+h*.5);
    }else if(S.on===-2){                                  // on its way back to the King's head
      const p=Math.min(1,S.t/.35),h=Math.sin(p*Math.PI)*18,x=S.x0+(f.x-S.x0)*p,gy=S.y0+(f.y-S.y0)*p;
      p11crown(x,gy-h-f.r*.8*(S.up?p:1),19,S.up?.12*(1-p):0,2+h*.5);      // (S.up: after a fight it rises from the floor, see its rest)
    }
  }};

// ----- Houndmaster: its spear is the game's; the hound is drawn above (MINION_LOOKS.hound) -----
LOOKS.hound={};

// ---------- standing down ----------
// Build 117. The owner: "a lot of the units when the game ends will leave stuff behind or like things will mess up at
// the end of the fight, like the lighthouse lights stuck, treant roots left behind". The rules stop the moment a fight
// is decided, so whatever a class was in the middle of stayed as it was. rest(f,m,won,t,first) is called by the page
// every step after the end, for both fighters (won: this one won; t: seconds since the knockout; first: the first
// call). It only puts away: the winner keeps its body, what it holds, what it has earned and its companions; what it
// was in the middle of is let go or finished, what it left on the floor for the fight goes, and what the one that
// lost had done to the winner is undone at once. Nothing here is a rule: the fight is over.
// a thing in flight (x, y, vx, vy) goes on its way; true once it has left the arena
function p11fly(q){q.x+=q.vx*DT;q.y+=q.vy*DT;return q.x<-24||q.x>AW+24||q.y<-24||q.y>AW+24}
// a companion (see the rules half) comes to its master's side and walks there
function p11heel(q,f,side){
  const c=Math.cos(f.aim||0),s=Math.sin(f.aim||0),d=f.r+q.r+7;
  if(q.stag>0)q.stag-=DT;
  q.st=0;
  p11steer(q,f,p11clamp(f.x-s*side*d-c*6,q.r),p11clamp(f.y+c*side*d-s*6,q.r),280,1200);
}
// The Goblin: a coin in the air lands; the coins on the floor are swept away as the rules sweep an old one (it
// blinks for half a second and is gone).
LOOKS.goblin.rest=function(f,m,won){
  const C=f.s.coins;
  if(!won||!C)return;
  for(let i=C.length-1;i>=0;i--){const q=C[i];q.t+=DT;if(q.t>=.3&&q.t<7.7)q.t=7.7;if(q.t>8.3)C.splice(i,1)}
};
// The Orc: its frenzy cools as it does in a fight when it lands no blow, but without the wait and faster (a level
// every two fifths of a second), so its fire dies down and it is soon at its usual speed. Levels that never cool
// (its own upgrade) stay.
LOOKS.orc.rest=function(f,m,won,t,first){
  const S=f.s;
  if(!won||!(S.n>S.min))return;
  if(first||S.t>.4)S.t=.4;
  S.t-=DT;
  if(S.t<=0){S.n--;S.t=.4;S.said=0;p11frenzy(f,m)}
};
// The Elf: a leap it was in the middle of comes down, the arrow on its string is put away, arrows in the air fly on.
LOOKS.elf.rest=function(f,m,won){
  const S=f.s,A=S.ar;
  if(!won||!A)return;
  if(S.lp>=0){S.lp+=DT/P11_LEAP;if(S.lp>=1)S.lp=-1}
  S.src=null;S.fix=0;S.sv=null;
  if(S.t<.4)S.t=.4;
  for(let i=A.length-1;i>=0;i--)if(p11fly(A[i]))A.splice(i,1);
};
// The Dwarf: its cannon comes forward from the recoil, and a ball in the air flies on to the wall.
LOOKS.dwarf.rest=function(f,m,won){
  const S=f.s,B=S.b;
  if(!won||!B)return;
  if(S.fl>0)S.fl-=DT;
  for(let i=B.length-1;i>=0;i--){
    const q=B[i];
    q.x+=q.vx*DT;q.y+=q.vy*DT;
    if(q.x<3||q.x>AW-3||q.y<3||q.y>AW-3){
      m.events.push({k:'fx',n:'sparks',x:p11clamp(q.x,2),y:p11clamp(q.y,2),num:7,col:'#ffe2a0',dir:Math.atan2(-q.vy,-q.vx),spread:2,lo:60,hi:200,i:f.i});
      p11snd(m,'thump',q,f.i,.4);
      B.splice(i,1);
    }
  }
};
// The Adventurer keeps everything he has earned: sword, shield, crystal, drake, and the bar that shows it. What was
// under way is finished (a greatsword growing, a shield coming out, a crystal growing back; a crystal in the air flies
// on; experience on its way to the bar arrives, but no level is won after the fight). The gems on the floor sink
// back into it, as they do when there is nothing left to learn. The drake comes to heel.
LOOKS.hero.rest=function(f,m,won){
  const S=f.s,B=S.b,F=S.fly,G=S.gems;
  if(!won||!B||!F||!G)return;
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
    S.grow=Math.min(1,S.grow+DT/.4);
    const A=f.arms[0];if(A&&!A.extra&&A.l===S.wl)A.l=S.wl=S.l0*(1+.35*p11ease(S.grow));
  }
  if(S.lv>=4){S.oa+=2.4*DT;if(S.orb<1)S.orb=Math.min(1,S.orb+DT/.9)}
  for(let i=B.length-1;i>=0;i--)if(p11fly(B[i]))B.splice(i,1);
  for(const q of m.minions)if(q.own===f.i&&q.kind==='p11pet')p11heel(q,f,-1);
};
// The Witch. Beaten, her hex ends with her: a rival she had made a toad is itself again at once, its size and its
// weapons put back as the rules put them back. Winning, a hex still in the air goes out.
function p11unhexed(f,e,m){
  const S=f.s;
  if(!(S.toad>0||S.dr||S.arms))return;
  if(e.hp>0)p11unhex(f,e,m);
  else{S.toad=0;e.r+=S.dr;S.dr=0;S.arms=null}
}
LOOKS.witch.rest=function(f,m,won){
  const S=f.s,e=m.f[1-f.i];
  p11dress();
  if(S.toad===undefined)return;
  p11unhexed(f,e,m);
  if(S.hx){if(won)m.events.push({k:'fx',n:'stars',x:S.hx.x,y:S.hx.y,num:4,col:'#8fe06a',i:f.i});S.hx=null}
};
// The Cultist keeps its candles and its fiends. A fiend has nobody to hunt: it runs on as it was going, off the
// walls, its dagger turning (the rules gave it its own speed, which nothing else moves). What a dead fiend left
// finishes: the rift closes, the halves go down, and the dagger on the floor fades.
LOOKS.cultist.rest=function(f,m,won){
  const S=f.s;
  if(!won||!S.dead||!S.fd)return;
  for(let n=S.dead.length-1;n>=0;n--){
    const d=S.dead[n];
    d.t+=DT;
    if(d.t>.95&&d.t<P11_GONE-.35)d.t=P11_GONE-.35;
    if(d.t>P11_GONE)S.dead.splice(n,1);
  }
  for(const q of S.fd){
    if(m.minions.indexOf(q)<0)continue;
    if(q.hf>0)q.hf-=DT;
    q.ang+=P11_FSPIN*q.dir*DT;
    if(q.stag>0){q.stag-=DT;q.mx*=.9;q.my*=.9}
    else{
      if(q.fs<P11_FSP)q.fs=Math.min(P11_FSP,q.fs+500*DT);
      const sp=Math.sqrt(q.mx*q.mx+q.my*q.my)||1;q.mx*=q.fs/sp;q.my*=q.fs/sp;
    }
    q.x+=q.mx*DT;q.y+=q.my*DT;
    if(q.x<q.r){q.x=q.r;q.mx=Math.abs(q.mx)}else if(q.x>AW-q.r){q.x=AW-q.r;q.mx=-Math.abs(q.mx)}
    if(q.y<q.r){q.y=q.r;q.my=Math.abs(q.my)}else if(q.y>AW-q.r){q.y=AW-q.r;q.my=-Math.abs(q.my)}
  }
};
// The King who wins is left with his crown. If it lay on the floor, or his rival wore it, it comes back to his head
// (the way his own upgrade brings it back in a fight: a third of a second through the air), his sword is the
// greatsword again and his guards get up and come to him. The guards finish a jab, and then keep their posts at
// his front, either side of the way he is going. The King who loses takes his guards with him (the game no longer
// draws anything of his): they go as the game's own minions go.
LOOKS.king.rest=function(f,m,won,t,first){
  const S=f.s,e=m.f[1-f.i];
  if(!S.g)return;
  if(!won){
    if(first)for(const q of S.g)m.events.push({k:'pop',x:q.x,y:q.y,i:f.i});
    return;
  }
  if(S.on===e.i){e.dmgMul/=S.k;S.on=-2;S.t=0;S.x0=e.x;S.y0=e.y;S.up=0}
  else if(S.on===-1){S.t+=DT;if(S.t>=.4){S.on=-2;S.t=0;S.x0=S.x;S.y0=S.y;S.up=1}}      // (S.up: it rises from the floor, see `top`)
  else if(S.on===-2){S.t+=DT;if(S.t>=.35){p11crownTo(f,f,m);S.up=0}}
  const tg=S.on===f.i?1:0,A0=f.arms[0];
  if(S.sw!==tg)S.sw=tg>S.sw?Math.min(1,S.sw+DT/.35):Math.max(0,S.sw-DT/.35);
  if(A0&&!A0.extra&&A0.l===S.wl)A0.l=S.wl=S.l0*(.6+.4*p11ease(S.sw));
  // the way the guards face: it starts as the line to where the rival fell and comes round to the way he is going
  if(S.ra===undefined)S.ra=Math.atan2(e.y-f.y,e.x-f.x);
  S.ra=p11turn(S.ra,Math.atan2(f.vy,f.vx),3*DT);
  const ux=Math.cos(S.ra),uy=Math.sin(S.ra),R=f.r+P11_GR+4;
  for(const q of S.g){
    if(q.dn>0)q.dn-=DT;
    if(q.pc>0)q.pc-=DT;
    if(q.kx||q.ky){q.x=p11clamp(q.x+q.kx*DT,P11_GR);q.y=p11clamp(q.y+q.ky*DT,P11_GR);q.kx*=.86;q.ky*=.86;if(q.kx*q.kx+q.ky*q.ky<4){q.kx=0;q.ky=0}}
    if(q.j>=0){q.j+=DT;if(q.j>=P11_JAB)q.j=-1}
    if(!tg)continue;
    p11go(q,p11clamp(f.x+(ux*.64-uy*.77*q.sd)*R,P11_GR),p11clamp(f.y+(uy*.64+ux*.77*q.sd)*R,P11_GR),(q.dn>0?110:300)*DT);
    const bx=q.x-f.x,by=q.y-f.y,bd=Math.sqrt(bx*bx+by*by)||1,BR=f.r+P11_GR;
    if(bd<BR){q.x=p11clamp(f.x+bx/bd*BR,P11_GR);q.y=p11clamp(f.y+by/bd*BR,P11_GR)}
    if(q.dn<=0)q.an=p11turn(q.an,S.ra,9*DT);
  }
};
// The Houndmaster: a hound that was holding on lets go and drops off, one that was running in is called back, and
// they walk at their master's side. The harder blows a held rival takes end with the hold.
LOOKS.hound.rest=function(f,m,won){
  const S=f.s;
  if(!won||S.wt===undefined)return;
  if(S.buff){f.dmgMul/=S.buff;S.buff=0}
  for(const q of m.minions){
    if(q.own!==f.i||q.kind!=='hound')continue;
    if(q.st===2){q.vx=Math.cos(q.ga)*110;q.vy=Math.sin(q.ga)*110}
    p11heel(q,f,q.side||1);
  }
};

// Every class of this pack calls p11setup() when it is drawn (its `back` runs each frame), so the pictures its arms
// carry are named even where nothing else of its own is drawn (the Houndmaster).
for(const p11k of ['goblin','orc','elf','dwarf','hero','witch','cultist','king','hound']){
  const L=LOOKS[p11k],was=L.back;
  L.back=was?function(f){p11setup();return was.call(this,f)}:function(){p11setup()};
}
