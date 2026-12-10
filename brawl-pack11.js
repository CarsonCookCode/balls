// Eleventh pack of fighter classes for Duel King: folk of the realm. CANDIDATE UNITS, loaded only by units.html (the
// review page); nothing in the game loads this file. Each class adds a row to FIGHTERS, a block to BEHAVE and its art to
// LOOKS. The first half is pure simulation (it loads in Node with only the game's simulation files before it); the
// second half is drawing and only runs when the page asks for it. Every top-level name here starts with p11/P11.

// ---------- simulation ----------
// As in brawl-sim.js, dmg is each class's single damage dial and f.sig (0-3) is the level of its signature upgrade.
FIGHTERS.goblin ={name:'Goblin',     color:'#6fae3d',hp:100,speed:200,spin:6.5,dmg:30.6,long:0,long3:0,cd:.28,arms:[{a:0,l:24}],desc:'Every hit shakes gold coins out of the rival. Whoever picks a coin up heals.',sig:['Greedy','Its coins heal it more, and more of them fly'],sfx:{hit:'slash'}};
FIGHTERS.orc    ={name:'Orc',        color:'#4f7a54',hp:100,speed:165,spin:3.6,dmg:20.9,long:0,long3:0,cd:.45,arms:[{a:0,l:30,head:5.8,hs:[.8,-.31,.8,.31]}],desc:'Every blow it lands makes it faster. Go three seconds without one and it cools off.',sig:['Warlord','One more level of frenzy, and one that never cools'],sfx:{hit:'chop'}};
FIGHTERS.elf    ={name:'Elf',        color:'#7fd6a8',hp:100,speed:165,spin:0,  dmg:9.4,long:0,long3:0,cd:1.8,arms:[],desc:'Sidesteps a blow every few seconds and answers with an arrow.',sig:['Grace','Sidesteps more often'],sfx:{hit:'tick',shot:'loose'}};
FIGHTERS.dwarf  ={name:'Dwarf',      color:'#b5651d',hp:100,speed:160,spin:0,  dmg:13.9,long:0,long3:0,cd:2.2,arms:[],desc:'Fires a hand cannon so heavy that every shot throws it backwards.',sig:['Double charge','A heavier ball and a bigger kick'],sfx:{hit:'heavy',shot:'gun'}};
FIGHTERS.hero   ={name:'Adventurer', color:'#4f86c6',hp:100,speed:170,spin:4.6,dmg:23,long:0,long3:0,cd:.35,arms:[{a:0,l:28}],desc:'Starts out ordinary and levels up as it fights: every few blows given or taken make it stronger.',sig:['Fast learner','Each level gives more'],sfx:{hit:'metal'}};
FIGHTERS.witch  ={name:'Witch',      color:'#b04fa0',hp:100,speed:150,spin:0,  dmg:8.8,long:0,long3:0,cd:.6, arms:[],desc:'Turns her rival into a toad for a moment: small, slow and harmless to her.',sig:['Long hex','The toad lasts longer'],sfx:{hit:'soft',shot:'cast'}};
FIGHTERS.cultist={name:'Cultist',    color:'#5a2340',hp:100,speed:160,spin:5,  dmg:8.6,long:0,long3:0,cd:.4, arms:[{a:0,l:18,d:.8}],desc:'Chants a summoning. If it finishes, a fiend rises to hunt the rival. Hitting the Cultist sets it back.',sig:['Dark rite','Summons faster; a tougher fiend'],sfx:{hit:'slash'}};
FIGHTERS.king   ={name:'King',       color:'#6f42c1',hp:100,speed:165,spin:4.4,dmg:24.8,long:0,long3:0,cd:.4, arms:[{a:0,l:34}],desc:'Wears a crown that makes its wearer hit much harder. A heavy blow knocks it off, and anyone can pick it up.',sig:['Divine right','A stolen crown comes back to the King, and on him it is worth more'],sfx:{hit:'metal'}};
FIGHTERS.hound  ={name:'Houndmaster',color:'#8b6b4a',hp:100,speed:165,spin:3.8,dmg:14.6,long:0,long3:0,cd:.5, arms:[{a:0,l:30}],desc:'Fights beside a hound that runs the rival down. Kill the hound and another answers the whistle.',sig:['Pack','A second hound; then tougher hounds that bite harder'],sfx:{hit:'iron'}};
FIGHTERS.portal ={name:'Portal Mage',color:'#3fb8c9',hp:100,speed:170,spin:0,  dmg:18.2,long:0,long3:0,cd:1.4,arms:[],desc:'Keeps two linked portals open. Whatever enters one comes out of the other; the rival comes out hurt.',sig:['Rift','Portals move more often and hurt more'],sfx:{hit:'tick',shot:'cast'}};
ROSTER.push('goblin','orc','elf','dwarf','hero','witch','cultist','king','hound','portal');

const p11clamp=(v,r)=>Math.min(AW-r,Math.max(r,v));
const P11_TAU=6.2832;

// Goblin: a quick knife. Every blow it lands knocks three gold coins out of the rival. They fly a little way and lie
// on the floor (eight seconds at most); the first body to roll over one takes it. The Goblin heals more from a coin
// than the rival does (the rival only has its own gold back), and it veers towards any coin lying near it, so the
// fight is also a scramble for what is lying about.
BEHAVE.goblin={
  init(f){f.s.coins=[]},
  dealt(f,v,dmg,m){
    const C=f.s.coins,n=3+((f.sig+1)>>1);
    for(let k=0;k<n;k++){
      const a=m.rnd()*P11_TAU,d=v.r+14+m.rnd()*40;         // it lands 14 to 54 clear of the rival's rim
      C.push({x0:v.x,y0:v.y,x:p11clamp(v.x+dcos(a)*d,8),y:p11clamp(v.y+dsin(a)*d,8),t:0,rot:m.rnd()*P11_TAU});
      if(C.length>12)C.shift();
    }
  },
  tick(f,e,m){
    const C=f.s.coins;
    let near=null,nd=90;                                  // the nearest coin lying close by: it cannot leave gold alone
    for(let i=C.length-1;i>=0;i--){
      const q=C[i];
      q.t+=DT;
      if(q.t<.3)continue;                                 // still in the air
      if(q.t>8.3){C.splice(i,1);continue}
      const df=dhyp(q.x-f.x,q.y-f.y),who=df<f.r+4?f:!e.gone&&e.hp>0&&dhyp(q.x-e.x,q.y-e.y)<e.r+4?e:null;
      if(!who){if(df<nd){nd=df;near=q}continue}
      C.splice(i,1);
      const h=Math.min(who.max*(who===f?.025*(1+.4*f.sig):.015),who.max-who.hp);
      if(h>.05){who.hp+=h;m.events.push({k:'heal',x:who.x,y:who.y,dmg:h,i:who.i})}
      m.events.push({k:'fx',n:'flash',x:q.x,y:q.y,r:12,i:f.i});
    }
    if(near&&nd>1){f.vx+=(near.x-f.x)/nd*340*DT;f.vy+=(near.y-f.y)/nd*340*DT;m.renorm(f)}   // it veers towards it
  }};

// Orc: war frenzy. Each blow it lands is a level of frenzy (five at most): its axe turns faster, it runs faster, and it
// bears down on the rival harder (at one level it only leans that way, at five it comes straight on). Three seconds
// without landing a blow and it starts to cool, a level a second.
function p11frenzy(f,m){
  const S=f.s,ks=1+.1*S.n,kn=1+.3*S.n;
  f.speed*=ks/S.ks;f.spin*=kn/S.kn;S.ks=ks;S.kn=kn;m.renorm(f);
}
BEHAVE.orc={
  init(f,m){const S=f.s;S.n=S.min=f.sig;S.t=0;S.ks=1;S.kn=1;S.max=5+f.sig;S.hold=3;S.said=0;if(S.n)p11frenzy(f,m)},   // Warlord: so many levels never cool
  tick(f,e,m){
    const S=f.s;
    if(S.n<=0)return;
    if(S.n>S.min){S.t-=DT;if(S.t<=0){S.n--;S.t=1;S.said=0;p11frenzy(f,m)}}      // it cools a level at a time
    if(S.n>0&&!e.gone){
      const d=gap(e,f)||1,h=420*S.n*DT;
      f.vx+=(e.x-f.x)/d*h;f.vy+=(e.y-f.y)/d*h;m.renorm(f);
    }
  },
  dealt(f,v,dmg,m){
    const S=f.s;
    S.t=S.hold;
    if(S.n>=S.max)return;
    S.n++;p11frenzy(f,m);
    if(S.n>=S.max&&!S.said){S.said=1;m.events.push({k:'text',x:f.x,y:f.y-f.r,txt:'Frenzy',col:'#ff8a4a',big:true,i:f.i})}
  }};

// Elf: a bow, and quick feet. Every seven seconds it can step out from under a blow (a real one: a twentieth of its
// health or more): the blow does nothing, the Elf is suddenly a body and a half to one side, and an arrow is already
// on its way back at whoever struck. Its arrows are its own (they are not turned aside by a weapon).
function p11arrow(f,t,m,k,lead){
  const A=f.s.ar,d=gap(t,f)||1,L=lead?d/380*.6:0,an=datan2(t.y+t.vy*L-f.y,t.x+t.vx*L-f.x)+(lead?(m.rnd()-.5)*.12:0);
  A.push({x:f.x+dcos(an)*f.r,y:f.y+dsin(an)*f.r,vx:dcos(an)*380,vy:dsin(an)*380,an,k});
  if(A.length>12)A.shift();
  m.events.push({k:'shot',x:f.x,y:f.y,i:f.i});
}
BEHAVE.elf={
  init(f){const S=f.s;S.ar=[];S.t=.8;S.dg=1;S.undo=null},
  tick(f,e,m,rage){
    const D=FIGHTERS.elf,S=f.s,A=S.ar;
    if(S.undo){f.vx=S.undo[0];f.vy=S.undo[1];f.kx=S.undo[2];f.ky=S.undo[3];S.undo=null}   // the blow it stepped out of does not throw it either
    if(S.dg>0)S.dg-=DT;
    S.t-=DT;
    if(S.t<=0&&!e.gone){S.t=D.cd/f.spdMul;p11arrow(f,e,m,.8,true)}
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
    if(S.dg>0||!(dmg>=f.max*.05)||f.stunT>0||f.hp<=0||!src||src===f)return 1;      // it does not waste a sidestep on a scratch
    S.dg=7*dpow(.76,f.sig)/f.spdMul;
    let ux=f.x-src.x,uy=f.y-src.y;const d=Math.sqrt(ux*ux+uy*uy)||1;ux/=d;uy/=d;
    // a body and a half to one side, at right angles to where the blow came from: the side with more room
    const ox=f.x,oy=f.y,r=f.r,ax=p11clamp(ox-uy*34,r),ay=p11clamp(oy+ux*34,r),bx=p11clamp(ox+uy*34,r),by=p11clamp(oy-ux*34,r);
    const da=dhyp(ax-ox,ay-oy),db=dhyp(bx-ox,by-oy),side=da>db+1?0:db>da+1?1:m.rnd()<.5?0:1;
    f.x=side?bx:ax;f.y=side?by:ay;
    S.undo=[f.vx,f.vy,f.kx,f.ky];
    m.events.push({k:'fx',n:'leaves',x:ox,y:oy,num:7,jit:r,i:f.i});
    m.events.push({k:'text',x:f.x,y:f.y-r,txt:'Dodged',col:'#c8f5dc',i:f.i});
    if(!src.gone&&src.hp>0)p11arrow(f,src,m,1.5,false);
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
        B.splice(i,1);
      }
    }
  },
  touch:f=>dhyp(f.kx,f.ky)>120?FIGHTERS.dwarf.dmg*.6:0};

// Adventurer: experience. One point for every blow it lands and every blow it takes; three points are a level (six
// levels at most), and each level makes it hit harder, move and swing faster, and mends it a little.
function p11xp(f,m){
  const S=f.s;
  if(S.lv>=6||f.hp<=0)return;
  if(++S.xp<3)return;
  S.xp=0;S.lv++;
  const g=1+.35*f.sig,h=Math.min(f.max*.03*g,f.max-f.hp);
  f.dmgMul*=1+.09*g;f.speed*=1+.05*g;f.spin*=1+.05*g;m.renorm(f);
  if(h>.05){f.hp+=h;m.events.push({k:'heal',x:f.x,y:f.y,dmg:h,i:f.i})}
  m.events.push({k:'text',x:f.x,y:f.y-f.r,txt:'Level '+S.lv,col:'#ffd76a',big:true,i:f.i});
  m.events.push({k:'fx',n:'holy',x:f.x,y:f.y,r:f.r+12,col:'#ffd76a',i:f.i});
}
BEHAVE.hero={
  init(f){f.s.xp=0;f.s.lv=1},
  dealt(f,v,dmg,m){p11xp(f,m)},
  hurt(f,src,dmg,m){p11xp(f,m)}};

// Witch: the hex. A slow green flame that bends towards the rival. If it lands the rival is a toad for a couple of
// seconds: small, slow, unarmed, and nothing it does to her counts. She runs it down and stamps on it.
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
}
function p11unhex(f,e,m){
  const S=f.s;
  S.toad=0;
  e.r+=S.dr;S.dr=0;
  if(S.arms)for(const q of S.arms){if(q[0].l===.01)q[0].l=q[1];if(q[0].head===0)q[0].head=q[2]}
  S.arms=null;
  m.events.push({k:'fx',n:'stars',x:e.x,y:e.y,num:7,col:'#8fe06a',jit:e.r,lo:30,hi:110,i:f.i});
}
BEHAVE.witch={
  init(f){const S=f.s;S.hx=null;S.ht=3;S.toad=0;S.dr=0;S.arms=null},
  tick(f,e,m,rage){
    const D=FIGHTERS.witch,S=f.s;
    f.timer-=DT;
    if(f.timer<=0){f.timer=1.4/f.spdMul;if(!e.gone)m.shoot(f,D.dmg*.5)}
    if(S.ht>0)S.ht-=DT;
    if(S.toad>0){
      S.toad-=DT;
      if(S.toad<=0)p11unhex(f,e,m);
      else if(!e.gone){
        const d=gap(e,f)||1;
        f.vx=(e.x-f.x)/d*f.speed;f.vy=(e.y-f.y)/d*f.speed;                     // she goes after it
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
      m.events.push({k:'shot',x:f.x,y:f.y,i:f.i});
    }
  },
  guard:f=>f.s.toad>0?0:1,
  touch:f=>f.s.toad>0?FIGHTERS.witch.dmg*1.2:0};

// Cultist: a summoning. The chant fills on its own (six seconds); a blow that lands on the Cultist sets it back a
// second (one blow in a second and a half at most counts, so a quick weapon slows the rite but cannot stop it). When
// it is full a fiend rises beside the Cultist and hunts the rival: it bites up to six times, and the rival's weapons
// and shots can kill it.
BEHAVE.cultist={
  init(f,m){const S=f.s;S.p=0;S.lock=0;S.need=(6-1.1*f.sig)*m.len;S.n=0},
  tick(f,e,m){
    const S=f.s;
    if(S.lock>0)S.lock-=DT;
    S.p+=DT*f.spdMul;
    if(S.p<S.need)return;
    S.p=0;S.n++;
    const hp=f.max*.6*(1+.3*f.sig),a=m.rnd()*P11_TAU,x=p11clamp(f.x+dcos(a)*(f.r+15),15),y=p11clamp(f.y+dsin(a)*(f.r+15),15);
    m.spawn(f,x,y,{kind:'fiend',r:15,hp,dmg:FIGHTERS.cultist.dmg*1.6,sp:150,home:500,life:14,wear:hp/6,grace:.4});
    m.events.push({k:'text',x:f.x,y:f.y-f.r,txt:'It rises',col:'#ff6a5a',big:true,i:f.i});
    m.events.push({k:'fx',n:'explode',x,y,r:17,i:f.i});
  },
  hurt(f,src,dmg,m){
    const S=f.s;
    if(S.lock>0||S.p<=0)return;
    S.lock=1.5;S.p=Math.max(0,S.p-1);
  }};

// King: the crown. Whoever wears it hits 60% harder. A blow worth 8% of the wearer's health knocks it off; it lands a
// little way off, both fighters turn and go for it, and the first body to reach it wears it.
// f.s.on: who wears it (0 or 1), -1 loose, -2 on its way back to the King (his own upgrade).
function p11crownTo(f,w,m){
  const S=f.s;
  S.on=w.i;S.back=0;S.k=w===f?1.6+.12*f.sig:1.6;w.dmgMul*=S.k;
  if(w!==f||m.t-S.said>2.5){S.said=m.t;m.events.push({k:'text',x:w.x,y:w.y-w.r,txt:'Crowned',col:'#ffd76a',big:w!==f,i:w.i})}
  m.events.push({k:'fx',n:'stars',x:w.x,y:w.y-w.r*.8,num:5,col:'#ffd76a',lo:20,hi:70,i:f.i});
}
function p11crownOff(f,w,m){
  const S=f.s,a=m.rnd()*P11_TAU,d=30+m.rnd()*20;
  w.dmgMul/=S.k;
  S.on=-1;S.t=0;S.x0=w.x;S.y0=w.y;
  S.x=p11clamp(w.x+dcos(a)*d,12);S.y=p11clamp(w.y+dsin(a)*d,12);
  m.events.push({k:'fx',n:'sparks',x:w.x,y:w.y-w.r*.7,num:6,col:'#ffe9a8',lo:60,hi:170,i:f.i});
}
BEHAVE.king={
  init(f){const S=f.s;S.on=f.i;S.t=0;S.back=0;S.said=-9;S.x=S.x0=f.x;S.y=S.y0=f.y;S.k=1.6+.12*f.sig;f.dmgMul*=S.k},
  tick(f,e,m){
    const S=f.s;
    if(S.on===-1){
      S.t+=DT;
      if(S.t<.4)return;
      const who=dhyp(S.x-f.x,S.y-f.y)<f.r+5?f:!e.gone&&e.hp>0&&dhyp(S.x-e.x,S.y-e.y)<e.r+5?e:null;
      if(who){p11crownTo(f,who,m);return}
      for(let n=0;n<2;n++){                                 // a crown on the floor: both of them go straight for it
        const w=n?e:f,d=dhyp(S.x-w.x,S.y-w.y);
        if(d>1&&!w.gone&&w.stunT<=0){w.vx=(S.x-w.x)/d*w.speed;w.vy=(S.y-w.y)/d*w.speed}
      }
    }else if(S.on===-2){
      S.t+=DT;
      if(S.t>=.35)p11crownTo(f,f,m);
    }else if(S.on===e.i&&f.sig>0){
      S.back+=DT;
      if(S.back>=5-f.sig){e.dmgMul/=S.k;S.on=-2;S.t=0;S.x0=e.x;S.y0=e.y}
    }
  },
  hurt(f,src,dmg,m){if(f.s.on===f.i&&f.hp>0&&dmg>=f.max*.08)p11crownOff(f,f,m)},
  dealt(f,v,dmg,m){if(f.s.on===v.i&&v.hp>0&&dmg>=v.max*.08)p11crownOff(f,v,m)}};

// Houndmaster: a spear, and a hound that never stops running at the rival. The rival's weapons and shots can kill the
// hound; four seconds later the next one answers the whistle.
BEHAVE.hound={
  init(f){f.s.t=.5;f.s.n=0},
  tick(f,e,m){
    const D=FIGHTERS.hound,S=f.s,want=f.sig>=1?2:1,have=mine(f,m,'hound');
    if(have>=want){S.t=4;return}
    S.t-=DT;
    if(S.t>0)return;
    S.t=S.n<want?.5:4;
    const a=m.rnd()*P11_TAU;
    m.spawn(f,p11clamp(f.x+dcos(a)*(f.r+11),11),p11clamp(f.y+dsin(a)*(f.r+11),11),{kind:'hound',r:11,hp:f.max*.22*(1+.25*f.sig),dmg:D.dmg*.55*(1+.22*Math.max(0,f.sig-1))*(have?.6:1),sp:215-20*have,home:600-170*have,life:999,wear:0,grace:.3});   // a second hound is the smaller of the pair: a weaker bite, and a wider line so the two do not sit on top of each other
    if(S.n>=want)m.events.push({k:'text',x:f.x,y:f.y-f.r,txt:'Whistle',col:'#f0dca4',i:f.i});
    S.n++;
  }};

// Portal Mage: two linked portals on the floor. A fighter whose middle comes onto one is at once on the other, moving
// as it was (and cannot go back through for a moment, nor until it has stepped off). The rival comes out hurt. The
// Mage's own shots go through too, once, and come out heading for the rival. Every few seconds the portals move: one
// to where the Mage is heading, the other to where the rival is heading (or far away, when those are close together).
const P11_PR=13;
function p11place(f,e,m){
  const S=f.s,P=S.p,lo=30,hi=AW-30,cl=v=>Math.min(hi,Math.max(lo,v));
  const fs=dhyp(f.vx,f.vy)||1,es=dhyp(e.vx,e.vy)||1;
  P[0].x=cl(f.x+f.vx/fs*70);P[0].y=cl(f.y+f.vy/fs*70);
  let bx=cl(e.x+e.vx/es*70),by=cl(e.y+e.vy/es*70),ok=!e.gone&&dhyp(bx-P[0].x,by-P[0].y)>=110;
  for(let k=0;k<14&&!ok;k++){
    bx=lo+m.rnd()*(hi-lo);by=lo+m.rnd()*(hi-lo);
    ok=dhyp(bx-P[0].x,by-P[0].y)>=110&&dhyp(bx-f.x,by-f.y)>=40&&dhyp(bx-e.x,by-e.y)>=40;
  }
  if(!ok){bx=P[0].x<AW/2?AW-40:40;by=P[0].y<AW/2?AW-40:40}       // the far corner is always far enough
  P[1].x=bx;P[1].y=by;
  S.born=m.t;S.out[0]=S.out[1]=0;                                    // nobody goes through until they have been clear of both
}
BEHAVE.portal={
  init(f,m){
    const S=f.s;
    S.p=[{x:0,y:0},{x:0,y:0}];S.lock=[0,0];S.out=[0,0];S.born=0;S.t=(7-1.2*f.sig)/f.spdMul;
    p11place(f,m.f[1-f.i],m);
  },
  tick(f,e,m,rage){
    const D=FIGHTERS.portal,S=f.s,P=S.p;
    f.timer-=DT;
    if(f.timer<=0){f.timer=D.cd/f.spdMul;if(!e.gone)m.shoot(f,D.dmg*.6)}
    S.t-=DT;
    if(S.t<=0){
      S.t=(7-1.2*f.sig)/f.spdMul;
      p11place(f,e,m);
      m.events.push({k:'fx',n:'stars',x:P[0].x,y:P[0].y,num:4,col:'#8fe9f5',jit:10,i:f.i});
      m.events.push({k:'fx',n:'stars',x:P[1].x,y:P[1].y,num:4,col:'#ffb45a',jit:10,i:f.i});
    }
    for(let n=0;n<2;n++){
      const w=n?e:f;
      if(S.lock[w.i]>0)S.lock[w.i]-=DT;
      if(w.gone||w.hp<=0)continue;
      const k=dhyp(w.x-P[0].x,w.y-P[0].y)<P11_PR?0:dhyp(w.x-P[1].x,w.y-P[1].y)<P11_PR?1:-1;
      if(k<0){S.out[w.i]=1;continue}
      if(!S.out[w.i]||S.lock[w.i]>0||w.stunT>0)continue;
      const o=P[1-k];
      for(let j=0;j<2;j++){                                // a burst of sparks at both ends
        const p=j?o:P[k],col=(j?1-k:k)?'#ffb45a':'#8fe9f5';
        m.events.push({k:'fx',n:'flash',x:p.x,y:p.y,r:20,i:f.i});
        m.events.push({k:'fx',n:'stars',x:p.x,y:p.y,num:7,col,jit:12,lo:30,hi:110,i:f.i});
        m.events.push({k:'fx',n:'sparks',x:p.x,y:p.y,num:8,col,lo:70,hi:190,i:f.i});
      }
      w.x=p11clamp(o.x,w.r);w.y=p11clamp(o.y,w.r);
      S.lock[w.i]=.9;S.out[w.i]=0;
      if(w===e)m.hurt(e,D.dmg*.8*(1+.3*f.sig)*f.dmgMul*rage,f);
    }
    for(const q of m.bullets){
      if(q.own!==f.i||q.p11)continue;
      const k=dhyp(q.x-P[0].x,q.y-P[0].y)<P11_PR?0:dhyp(q.x-P[1].x,q.y-P[1].y)<P11_PR?1:-1;
      if(k<0)continue;
      const o=P[1-k],sp=dhyp(q.vx,q.vy)||330;
      q.p11=1;q.x=o.x;q.y=o.y;
      if(!e.gone){const d=dhyp(e.x-o.x,e.y-o.y)||1;q.vx=(e.x-o.x)/d*sp;q.vy=(e.y-o.y)/d*sp}
      m.events.push({k:'fx',n:'stars',x:o.x,y:o.y,num:3,col:k?'#8fe9f5':'#ffb45a',i:f.i});
    }
  }};

// ---------- art ----------
// Drawn the way the game's current art is (brawl-parts*.js): the ball and its emblem are the game's; weapons are the
// model pictures in art/weapons, set into the ball's side; minions are small balls of the same painted stone; fire is
// the engine's real fire (FX.flame); things on the floor are solid objects with a hard shadow. Flat colours, hard
// edges, no glow, no smoke, no dotted lines, no ring round an area. Everything draws with g, the current context.
// This file loads before brawl-art.js on the page, so nothing here may touch ART when the file is read: p11setup()
// does that the first time something is drawn (and when the page has finished loading).
let p11ready=false,p11crownImg=null,p11crownSh=null;
const p11art=()=>typeof ART!=='undefined'&&!!ART&&!!ART.ok;
function p11setup(){
  if(p11ready||!p11art())return;
  p11ready=true;
  try{
    if(ART.HELD)Object.assign(ART.HELD,{goblin:'knife',orc:'axe2',hero:'sword1',cultist:'dagger',king:'sword1',hound:'spear'});
    if(ART.register){ART.register('gun2',[194,126,170,17,8]);ART.register('wstaff',[206,82,150,9,8])}
    if(ART.use){ART.use('elf',['bow','arrow']);ART.use('dwarf',['gun2']);ART.use('witch',['wstaff','ice'])}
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
// a model picture set into the ball's side, like an arm's weapon
function p11held(f,name,an,len){
  p11setup();
  const T=p11art()?ART.strip(name):null;if(!T)return false;
  const a=g.globalAlpha;ART.drawHeld(g,f.x,f.y,f.r,T,an,len,a,f.poison?.36:0);p11ink(a);return true;
}
// a small ball of the fighters' own painted stone, with an emblem (or none, for a key that has no emblem)
function p11ball(x,y,r,key,col){
  p11setup();
  if(p11art()&&typeof PX==='number'){
    try{
      const pic=ART.ball(key,col,ART.size(r*2*PX));
      if(pic){const a=g.globalAlpha;ART.drawBall(g,pic,x,y,r,a,false,true);p11ink(a);return true}
    }catch(err){}
  }
  g.fillStyle=col;g.strokeStyle='#090b0d';g.lineWidth=Math.max(.5,r*.08);g.beginPath();g.arc(x,y,Math.max(.5,r),0,P11_TAU);g.fill();g.stroke();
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
LOOKS.orc={
  back(f){                                                // real flames stand out behind the ball, higher with every level of its frenzy
    const S=f.s,n=S.n||0;
    if(n<1||typeof FX==='undefined'||!FX.flame)return;
    const t=p11now(),r=f.r,k=Math.min(1,n/5),N=7+Math.min(4,n);
    for(let j=0;j<N;j++){
      const a=j/N*P11_TAU+.3*Math.sin(j*5.1)+f.i,d=r*(.8+.14*k),ph=.26+.2*((t*(1.5+.21*(j%4))+j*.37)%1);
      FX.flame(g,f.x+Math.cos(a)*d,f.y+Math.sin(a)*d-r*.06,r*(.3+.34*k)*(.85+.3*((j*7)%5)/4),ph,j*1.3+Math.floor(t*6+j)*2.1);
    }
  },
  amb(f,e,m,dt){
    if(m.over||f.gone||typeof FX==='undefined'||!((f.s.n||0)>=2))return;
    for(let n=FX.due(f.i,'p11o',2+2*f.s.n,dt);n>0;n--){const a=Math.random()*P11_TAU;FX.embers(f.x+Math.cos(a)*f.r*.95,f.y+Math.sin(a)*f.r*.95,1,Math.random()<.4?'#ffd27a':'#ff7a2a',{life:.5})}
  }};

// ----- Elf: the bow, and its arrows -----
LOOKS.elf={
  over(f,m){                                              // the bow, held across its front towards the rival; an arrow on the string just before it looses
    const a=f.aim,c=Math.cos(a),s=Math.sin(a),r=f.r,nock=f.s.t<.4;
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

// ----- Adventurer: nothing but its sword; the word and the burst say when it levels up -----
LOOKS.hero={};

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

// ----- Cultist: five candles, and the fiend -----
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
LOOKS.cultist={
  under(f,m){                                             // the candles stand round it and go with it; they light one by one as the chant fills
    const S=f.s,lit=Math.min(5,Math.floor(S.p/S.need*6)),t=p11now(),R=f.r+15;
    for(const k of [0,4,1,3,2]){                           // the far ones first, so a near one stands in front
      const a=P11_CANDLES[k];
      p11candle(f.x+Math.cos(a)*R,f.y+Math.sin(a)*R+4,k<lit,k,t);
    }
  }};
if(typeof MINION_LOOKS!=='undefined'){
  // the fiend: a ball of painted stone in dark red, with the Demon's emblem
  MINION_LOOKS.fiend=function(q,t){p11ball(q.x,q.y,q.r,'demon','#8a1620')};
  // the hound: a little ball in its master's colour with a wolf's head on it
  MINION_LOOKS.hound=function(q,t){p11ball(q.x,q.y,q.r,'houndpet',q.col||'#8b6b4a')};
}

// ----- King: the crown -----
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
LOOKS.king={
  under(f,m){                                             // the crown lying on the floor
    const S=f.s;
    if(S.on===-1&&S.t>=.35)p11crown(S.x,S.y,19,.12,1.8);
  },
  top(f,m){
    const S=f.s;
    if(S.on===0||S.on===1){                               // worn: small, on top of the wearer's ball
      const w=m.f[S.on];
      if(w&&w.hp>0){const al=g.globalAlpha;if(w.gone)g.globalAlpha=al*.2;p11crown(w.x,w.y-w.r*.78,w.r*.9,0,0);g.globalAlpha=al}
    }else if(S.on===-1&&S.t<.35){                         // knocked off: it tumbles through the air
      const p=S.t/.35,h=Math.sin(p*Math.PI)*16,x=S.x0+(S.x-S.x0)*p,gy=S.y0+(S.y-S.y0)*p;
      p11crown(x,gy-h-(1-p)*f.r*.7,19,.12+(1-p)*4,2+h*.5);
    }else if(S.on===-2){                                  // on its way back to the King's head
      const p=Math.min(1,S.t/.35),h=Math.sin(p*Math.PI)*18,x=S.x0+(f.x-S.x0)*p,gy=S.y0+(f.y-S.y0)*p;
      p11crown(x,gy-h-f.r*.8,19,0,2+h*.5);
    }
  }};

// ----- Houndmaster: its spear is the game's; the hound is drawn above (MINION_LOOKS.hound) -----
LOOKS.hound={};

// ----- Portal Mage: the two portals -----
// A portal is a hole in the floor with three curved blades of light turning round it: dark in the middle, flat colour,
// hard edges. cols = [blade, its bright edge, the dark of the hole].
function p11portal(x,y,r,rot,cols,open){
  const k=Math.max(.05,Math.min(1,open));
  g.save();g.translate(x,y);g.scale(k,k*.92);
  g.fillStyle=cols[2];g.beginPath();g.arc(0,0,r*.74,0,P11_TAU);g.fill();
  for(let pass=0;pass<2;pass++){
    g.fillStyle=cols[pass];
    for(let i=0;i<3;i++){
      const b=rot+i*2.0944,w=pass?.5:1,P=(a,d)=>[Math.cos(b+a)*r*d,Math.sin(b+a)*r*d];
      const p0=P(0,.3),c1=P(.75,pass?1.02:1.16),p1=P(1.75,pass?.96:1),c2=P(1.05,pass?.86:.6),p2=P(.5*w,pass?.52:.26);
      g.beginPath();g.moveTo(p0[0],p0[1]);g.quadraticCurveTo(c1[0],c1[1],p1[0],p1[1]);g.quadraticCurveTo(c2[0],c2[1],p2[0],p2[1]);g.closePath();g.fill();
    }
  }
  g.fillStyle='#05070b';g.beginPath();g.arc(0,0,r*.3,0,P11_TAU);g.fill();
  g.restore();
}
const P11_CYAN=['#2fb6d0','#b4f3fb','#0d2a36'],P11_ORANGE=['#f0862a','#ffe0a0','#3a1a08'];
LOOKS.portal={
  under(f,m){
    const S=f.s,t=p11now(),open=((m&&m.t)||0)-S.born;
    p11portal(S.p[0].x,S.p[0].y,P11_PR+3,t*2.6,P11_CYAN,open/.25);
    p11portal(S.p[1].x,S.p[1].y,P11_PR+3,-t*2.6+1,P11_ORANGE,open/.25);
  }};

// Every class of this pack calls p11setup() when it is drawn (its `back` runs each frame), so the pictures its arms
// carry are named even where nothing else of its own is drawn (the Adventurer, the Houndmaster).
for(const p11k of ['goblin','orc','elf','dwarf','hero','witch','cultist','king','hound','portal']){
  const L=LOOKS[p11k],was=L.back;
  L.back=was?function(f){p11setup();return was.call(this,f)}:function(){p11setup()};
}
