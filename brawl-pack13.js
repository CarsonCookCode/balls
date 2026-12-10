// Candidate units for Duel King, pack 13: ranks and machines. Loaded only by units.html (the review page for new units),
// never by index.html, so nothing here is part of the game's rules or its ladder yet. Each class adds a row to FIGHTERS,
// a block to BEHAVE and its art to LOOKS. The first half is pure simulation (it loads in Node with only the game's
// simulation files before it); the second half is drawing and only runs in the page. Every top-level name here starts
// with p13 / P13.

// ---------- simulation ----------
// As in brawl-sim.js, dmg is each class's single damage dial and f.sig (0-3) is the level of its own upgrade.
FIGHTERS.slapper  ={name:'Slapper',  color:'#f08a6b',hp:100,speed:185,spin:5.2,  dmg:14.16,long:0,long3:0,cd:.4, arms:[{a:0,l:24,head:7.5,hs:[.4,0,.82,0]}],desc:'One open hand. Its slap sends the rival flying, and the wall they hit is what hurts.',sig:['Backhand','A harder slap and a harder slam'],sfx:{hit:'punch'}};
FIGHTERS.marine   ={name:'Marine',   color:'#4a6b3a',hp:100,speed:165,spin:0,    dmg:15.48,long:0,long3:0,cd:1.9,arms:[],desc:'Lobs grenades that bounce about the arena before they blow.',sig:['Frag','A bigger, harder blast'],sfx:{hit:'',shot:'whoosh'}};
FIGHTERS.soldier  ={name:'Soldier',  color:'#5d6d7e',hp:100,speed:165,spin:.0001,dmg:10.05,long:0,long3:0,cd:.8, arms:[{a:0,l:33}],desc:'Fires in bursts, then fixes its bayonet and charges.',sig:['Veteran','Harder charges; a fourth shot'],sfx:{hit:'slash',shot:'gun'}};
FIGHTERS.centurion={name:'Centurion',color:'#b8443a',hp:100,speed:170,spin:4.6,  dmg:14.3,long:0,long3:0,cd:.35,arms:[{a:0,l:24}],desc:'Throws heavy javelins that stick in its rival and slow it down, then closes in with a short sword.',sig:['Triarius','One more javelin; they stay in longer and come back sooner'],sfx:{hit:'slash',shot:'whoosh'}};
FIGHTERS.captain  ={name:'Captain',  color:'#3a7bd5',hp:100,speed:170,spin:4.5,  dmg:21.98,long:0,long3:0,cd:.38,arms:[{a:0,l:28}],desc:'Plants its banner and fights beside it: near the banner it hits harder and takes less.',sig:['Colours','A wider, stronger rally; plants again sooner'],sfx:{hit:'slash'}};
FIGHTERS.general  ={name:'General',  color:'#7a6a3a',hp:100,speed:155,spin:0,    dmg:28.6,long:0,long3:0,cd:3.6,arms:[],desc:'Orders a rank of soldiers to march across the arena. Stand in their way and they cut you down.',sig:['Reserves','One more soldier in each rank'],sfx:{hit:'slash'}};
FIGHTERS.marshal  ={name:'Marshal',  color:'#3c6e6b',hp:100,speed:170,spin:4.6,  dmg:24.93,long:0,long3:0,cd:.4, arms:[{a:0,l:26}],desc:'Claps its rival in irons: a chain keeps them close until it breaks.',sig:['Irons','The chain holds longer, is harder to break, and its blows land harder'],sfx:{hit:'wood'}};
FIGHTERS.admiral  ={name:'Admiral',  color:'#20506b',hp:100,speed:160,spin:0,    dmg:22.9,long:0,long3:0,cd:2,  arms:[],desc:'Fires a broadside from both flanks at once. Being beside it is the worst place to be.',sig:['Full broadside','One more gun on each side'],sfx:{hit:'heavy',shot:'gun'}};
FIGHTERS.ace      ={name:'Ace',      color:'#d9a441',hp:100,speed:220,spin:0,    dmg:26.31,long:0,long3:0,cd:.4, arms:[],desc:'Never bounces: it flies out through one wall and back in through the opposite one, guns blazing.',sig:['Ace of aces','Faster, and fires faster'],sfx:{hit:'punch',shot:'gun'}};
FIGHTERS.robot    ={name:'Robot',    color:'#9aa5b1',hp:100,speed:160,spin:4,    dmg:15.92,long:0,long3:0,cd:.35,arms:[{a:0,l:24},{a:Math.PI,l:24}],desc:'Runs hotter every second, faster and stronger, until it overheats and shuts down.',sig:['Coolant','Runs longer and hotter before it overheats'],sfx:{hit:'clunk'}};
ROSTER.push('slapper','marine','soldier','centurion','captain','general','marshal','admiral','ace','robot');

const p13clamp=(v,r)=>Math.min(AW-r,Math.max(r,v));
const P13_CHAIN=31;                                        // how far apart the Marshal's chain lets two rims get
const P13_RIFLE=.72;                                       // the Soldier's rifle is this share of its arm; the rest is the bayonet
// an angle brought into -PI..PI (the turn from one heading to another)
function p13wrap(d){d=d%6.283185307179586;return d>D_PI?d-6.283185307179586:d<-D_PI?d+6.283185307179586:d}
// which walls a fighter is against: 1 left, 2 right, 4 top, 8 bottom
function p13walls(e){return (e.x<e.r+1.5?1:0)|(e.x>AW-e.r-1.5?2:0)|(e.y<e.r+1.5?4:0)|(e.y>AW-e.r-1.5?8:0)}

// Slapper: the hand itself hardly hurts. A slap throws the rival, and for a moment after it the rival is "slapped": the
// first wall it is thrown into slams it, and that is the blow. A rival slapped out in the middle of the floor, or along
// a wall instead of into it, gets off lightly. The Slapper goes after what it has slapped.
BEHAVE.slapper={
  init(f){const S=f.s;S.t=0;S.dx=0;S.dy=0;S.was=0;S.word=-9;S.slam=0;S.chase=0;for(const a of f.arms)if(!a.extra)a.dmg*=1+.25*f.sig},
  tick(f,e,m,rage){
    const D=FIGHTERS.slapper,S=f.s,near=p13walls(e);
    if(S.chase>0){                                        // it goes after what it has slapped
      S.chase-=DT;
      if(S.chase<=0&&!e.gone){const d=gap(e,f)||1;f.vx=(e.x-f.x)/d*f.speed;f.vy=(e.y-f.y)/d*f.speed;if(S.t>.3)S.chase=.3}
    }
    if(S.t>0){
      S.t-=DT;
      // a wall counts when the rival has just come up against it, or was thrown at it from where it stood
      const hit=w=>(near&w)&&(!(S.was&w)||(w===1?S.dx<-.25:w===2?S.dx>.25:w===4?S.dy<-.25:S.dy>.25));
      const w=hit(1)?1:hit(2)?2:hit(4)?4:hit(8)?8:0;
      if(w&&!e.gone){
        S.t=0;
        const wx=w===1?0:w===2?AW:e.x,wy=w===4?0:w===8?AW:e.y,nd=w===1?0:w===2?D_PI:w===4?D_HPI:-D_HPI;
        m.events.push({k:'fx',n:'shards',x:wx,y:wy,num:9,col:'#a9a69e',dir:nd,spread:2.4,lo:70,hi:210,i:f.i});
        m.events.push({k:'fx',n:'shake',r:4});
        if(m.t-S.word>1){S.word=m.t;m.events.push({k:'text',x:e.x,y:e.y-e.r,txt:'Slam',col:'#ffe2c8',i:f.i})}
        S.slam=1;m.hurt(e,D.dmg*1.6*(1+.25*f.sig)*f.dmgMul*rage,f);S.slam=0;
      }
    }
    S.was=near;
  },
  dealt(f,v,dmg,m){
    const D=FIGHTERS.slapper,S=f.s;
    if(S.slam||!(f.cd>D.cd/f.spdMul-DT*.5))return;         // only the hand slaps: strike() has this moment set its cooldown
    const d=gap(v,f)||1;
    S.dx=(v.x-f.x)/d;S.dy=(v.y-f.y)/d;S.t=.8;S.was=p13walls(v);S.chase=.25;
    m.knock(v,f,2.4);
  }};

// Marine: grenades. Each one rolls and bounces for a moment and then goes off; one that touches the rival goes off at
// once. The blast throws the rival clear. Its own grenades do nothing to it.
BEHAVE.marine={
  init(f){f.s.g=[];f.s.t=1;f.s.kick=0},
  tick(f,e,m,rage){
    const D=FIGHTERS.marine,S=f.s,G=S.g,R=36+6*f.sig;
    if(S.kick>0)S.kick-=DT;
    S.t-=DT;
    if(S.t<=0&&!e.gone&&G.length<3){
      S.t=D.cd/f.spdMul;S.kick=.14;
      const d=gap(e,f)||1,lead=d/210*.5,an=datan2(e.y+e.vy*lead-f.y,e.x+e.vx*lead-f.x)+(m.rnd()-.5)*.24;
      G.push({x:f.x+dcos(an)*(f.r+9),y:f.y+dsin(an)*(f.r+9),vx:dcos(an)*210,vy:dsin(an)*210,t:0});
      m.events.push({k:'shot',x:f.x,y:f.y,i:f.i});
    }
    for(let i=G.length-1;i>=0;i--){
      const q=G[i];
      q.t+=DT;q.x+=q.vx*DT;q.y+=q.vy*DT;
      if(q.x<4){q.x=4;q.vx=Math.abs(q.vx)*.85;q.vy*=.85}else if(q.x>AW-4){q.x=AW-4;q.vx=-Math.abs(q.vx)*.85;q.vy*=.85}
      if(q.y<4){q.y=4;q.vy=Math.abs(q.vy)*.85;q.vx*=.85}else if(q.y>AW-4){q.y=AW-4;q.vy=-Math.abs(q.vy)*.85;q.vx*=.85}
      const far=e.gone?1e9:dhyp(q.x-e.x,q.y-e.y);
      if(far>=e.r+4&&q.t<2)continue;
      G.splice(i,1);
      m.events.push({k:'boom',x:q.x,y:q.y,i:f.i});
      m.events.push({k:'fx',n:'explode',x:q.x,y:q.y,r:R*.8,i:f.i});
      if(far<R+e.r){m.hurt(e,D.dmg*(1+.15*f.sig)*f.dmgMul*rage,f);m.knock(e,q)}
    }
  }};

// Soldier: the rifle swings round, not very quickly, to point at the rival. It fires bursts for a while (only when it
// has the rival in its sights), then fixes its bayonet (the arm grows from the rifle's length to the bayonet's point),
// levels it and runs at the rival in two rushes, stabbing for double. While it is shooting, the bare muzzle is only a prod.
function p13soldierArm(f){
  const S=f.s,ch=S.mode===1;
  for(let k=0;k<f.arms.length&&k<S.l.length;k++){const a=f.arms[k];if(a.extra)continue;a.l=S.l[k]*(ch?1:P13_RIFLE);a.dmg=S.d[k]*(ch?2*(1+.2*f.sig):.4)}
}
BEHAVE.soldier={
  init(f){
    const S=f.s;
    S.mode=0;S.t=3.2;S.burst=.6;S.left=0;S.gap=0;S.aimT=0;S.fix=0;S.snap=0;S.l=[];S.d=[];
    for(const a of f.arms){S.l.push(a.l);S.d.push(a.dmg)}
    p13soldierArm(f);
  },
  tick(f,e,m,rage){
    const D=FIGHTERS.soldier,S=f.s,A=f.arms[0];
    const turn=A?p13wrap(f.aim-(f.ang*A.rate+A.a)):0,lim=(S.snap>0?6:1.3)*f.spdMul*DT;         // the rifle swings round slowly; as the charge begins the bayonet is levelled at once
    f.ang+=turn>lim?lim:turn<-lim?-lim:turn;
    if(S.fix>0)S.fix-=DT;
    if(S.snap>0)S.snap-=DT;
    S.t-=DT;
    if(S.mode===0){
      if(S.left>0){
        S.gap-=DT;
        if(S.gap<=0){
          S.gap=.09;S.left--;
          m.shoot(f,D.dmg*.45);
          // the round leaves by the muzzle, along the barrel (unless the rival is inside the rifle's reach, where the
          // barrel is resting against it: then it is fired from the hip, as m.shoot has it)
          const q=m.bullets[m.bullets.length-1];
          if(A&&q&&q.own===f.i&&!e.gone&&gap(e,f)>f.r+A.l+e.r+2){
            const an=f.ang*A.rate+A.a,way=an+(m.rnd()-.5)*.1,sp=dhyp(q.vx,q.vy);
            q.x=f.x+dcos(an)*(f.r+A.l);q.y=f.y+dsin(an)*(f.r+A.l);q.vx=dcos(way)*sp;q.vy=dsin(way)*sp;
            m.events.push({k:'fx',n:'flash',x:q.x,y:q.y,r:9,i:f.i});
          }
        }
      }else{
        S.burst-=DT;
        if(S.burst<=0&&!e.gone&&Math.abs(turn)<.35){S.burst=1.25/f.spdMul;S.left=f.sig>=2?4:3;S.gap=0}
      }
      if(S.t<=0&&S.left<=0&&!e.gone){
        S.mode=1;S.t=1.6;S.aimT=0;S.fix=.3;S.snap=.25;p13soldierArm(f);
        m.events.push({k:'text',x:f.x,y:f.y-f.r,txt:'Charge',col:'#e8edf2',i:f.i});
      }
    }else{
      S.aimT-=DT;
      if(S.aimT<=0&&!e.gone){S.aimT=.8;const d=gap(e,f)||1;f.vx=(e.x-f.x)/d*f.speed;f.vy=(e.y-f.y)/d*f.speed}      // two rushes to a charge
      if(S.t<=0){S.mode=0;S.t=3.2;S.burst=.5;p13soldierArm(f)}
    }
  },
  fast:f=>f.s.mode===1?1.7:1};

// Centurion: javelins first. One that hits stays in the rival and weighs it down (each takes 12% off its speed, given
// back when it falls out); one that misses is gone. With its hands empty it waits for the javelins to be brought up.
BEHAVE.centurion={
  init(f){const S=f.s;S.max=3+f.sig;S.n=S.max;S.t=1.3;S.back=0;S.jav=[];S.stuck=[]},
  tick(f,e,m,rage){
    const D=FIGHTERS.centurion,S=f.s,J=S.jav,K=S.stuck;
    if(S.n<=0){S.back-=DT;if(S.back<=0){S.n=S.max;if(S.t<.5)S.t=.5}}
    S.t-=DT;
    const d=gap(e,f)||1;
    if(S.t<=0&&S.n>0&&!e.gone&&d>f.r+e.r+28){
      S.t=2.2/f.spdMul;S.n--;if(S.n<=0)S.back=6-f.sig;
      const lead=d/340*.8,an=datan2(e.y+e.vy*lead-f.y,e.x+e.vx*lead-f.x)+(m.rnd()-.5)*.08;
      J.push({x:f.x+dcos(an)*(f.r+10),y:f.y+dsin(an)*(f.r+10),vx:dcos(an)*340,vy:dsin(an)*340,an});      // x, y: its point
      m.events.push({k:'shot',x:f.x,y:f.y,i:f.i});
    }
    for(let i=J.length-1;i>=0;i--){
      const q=J[i];
      q.x+=q.vx*DT;q.y+=q.vy*DT;
      const dd=e.gone?1e9:dhyp(q.x-e.x,q.y-e.y);
      if(dd<e.r+2){
        // it stays in: where on the ball it went in, and the way it stands out (leaning in towards the middle, so a
        // glancing one does not lie along the surface)
        const ux=(q.x-e.x)/(dd||1),uy=(q.y-e.y)/(dd||1);
        let dx=dcos(q.an)-ux*.8,dy=dsin(q.an)-uy*.8;const dl=dhyp(dx,dy)||1;dx/=dl;dy/=dl;
        const slow=e.speed*.12;
        e.speed-=slow;m.renorm(e);
        K.push({ux,uy,dx,dy,t:5+f.sig,slow});
        m.events.push({k:'fx',n:'shards',x:q.x,y:q.y,num:4,col:'#c9a877',dir:q.an+D_PI,spread:1.6,lo:40,hi:120,i:f.i});
        m.hurt(e,D.dmg*1.1*f.dmgMul*rage,f);
        J.splice(i,1);continue;
      }
      if(q.x<0||q.x>AW||q.y<0||q.y>AW){
        m.events.push({k:'fx',n:'sparks',x:p13clamp(q.x,1),y:p13clamp(q.y,1),num:5,col:'#d7dde2',dir:q.an+D_PI,spread:2,lo:40,hi:140,i:f.i});
        J.splice(i,1);
      }
    }
    for(let i=K.length-1;i>=0;i--){
      const q=K[i];
      q.t-=DT;
      if(q.t>0)continue;
      e.speed+=q.slow;m.renorm(e);
      m.events.push({k:'fx',n:'shards',x:e.x+q.ux*e.r,y:e.y+q.uy*e.r,num:3,col:'#c9a877',lo:20,hi:70,i:f.i});
      K.splice(i,1);
    }
  }};

// Captain: where the banner stands is where it fights. It keeps within reach of the banner, and there its sword is half
// as strong again and blows land a quarter lighter. A rival that runs into the pole knocks the banner down, and until a
// new one is planted the Captain is an ordinary swordsman wandering the floor.
BEHAVE.captain={
  init(f){const S=f.s;S.b=null;S.fall=null;S.t=1.5;S.in=0;S.word=-9;S.R=76+10*f.sig;S.d=[];for(const a of f.arms)S.d.push(a.dmg)},
  tick(f,e,m,rage){
    const S=f.s;
    if(S.fall){S.fall.t-=DT;if(S.fall.t<=0)S.fall=null}
    if(!S.b){
      S.t-=DT;
      if(S.t<=0){
        S.b={x:p13clamp(f.x,64),y:p13clamp(f.y,64),age:0};
        m.events.push({k:'spawn',x:S.b.x,y:S.b.y,i:f.i});
      }
    }else{
      const B=S.b;
      B.age+=DT;
      if(B.age>.6&&!e.gone&&dhyp(e.x-B.x,e.y-B.y)<e.r+5){
        S.fall={x:B.x,y:B.y,t:.45,way:e.x>=B.x?-1:1};S.b=null;S.t=4-.6*f.sig;
        m.events.push({k:'text',x:B.x,y:B.y-30,txt:'Banner down',col:'#ffd9d2',i:e.i});
        m.events.push({k:'fx',n:'shards',x:B.x,y:B.y,num:6,col:'#8a6a44',lo:40,hi:130,i:f.i});
      }
    }
    let inR=false;
    if(S.b){
      const bx=S.b.x-f.x,by=S.b.y-f.y,bd=dhyp(bx,by);
      inR=bd<S.R;
      // it will not stray from its colours: at the edge of their reach it turns back in
      if(bd>S.R-6&&f.vx*bx+f.vy*by<0){                    // back towards the banner, or at a rival that has come near it
        const at=!e.gone&&dhyp(e.x-S.b.x,e.y-S.b.y)<S.R+30,a=(at?datan2(e.y-f.y,e.x-f.x):datan2(by,bx))+(m.rnd()-.5)*(at?.5:1.3);
        f.vx=dcos(a)*f.speed;f.vy=dsin(a)*f.speed;
      }
    }
    if(inR&&!S.in&&m.t-S.word>3){S.word=m.t;m.events.push({k:'text',x:f.x,y:f.y-f.r,txt:'Rallied',col:'#d6e6ff',i:f.i})}
    S.in=inR?1:0;
    for(let k=0;k<f.arms.length&&k<S.d.length;k++)if(!f.arms[k].extra)f.arms[k].dmg=S.d[k]*(inR?1.5+.15*f.sig:1);
  },
  guard(f){return f.s.in?.75-.06*f.sig:1}};

// General: it does not fight. Every few seconds a rank forms up along the side wall further from the rival and marches
// straight across. Each soldier is good for one blow; a rival with a weapon can cut them down as they come.
BEHAVE.general={
  init(f){f.s.sol=[];f.s.t=1.2;f.s.ranks=0},
  tick(f,e,m,rage){
    const D=FIGHTERS.general,S=f.s,Q=S.sol;
    S.t-=DT;
    if(S.t<=0&&Q.length<16){
      S.t=D.cd/f.spdMul;S.ranks++;
      const n=4+f.sig,left=e.x>AW/2,off=(m.rnd()-.5)*(AW/n)*.7;
      for(let k=0;k<n;k++)Q.push({x:left?9:AW-9,y:p13clamp((k+.5)*AW/n+off,9),dir:left?1:-1,age:0});
      m.events.push({k:'spawn',x:left?9:AW-9,y:AW/2,i:f.i});
      m.events.push({k:'text',x:f.x,y:f.y-f.r,txt:'March',col:'#efe6c4',i:f.i});
    }
    const es=Q.length?segs(e):null;
    for(let i=Q.length-1;i>=0;i--){
      const q=Q[i];
      q.age+=DT;
      if(q.age>.4)q.x+=q.dir*110*DT;                       // they dress the line, then step off together
      let down=false;
      if(!e.gone){
        if(dhyp(q.x-e.x,q.y-e.y)<e.r+7){m.hurt(e,D.dmg*.7*f.dmgMul*rage,f);down=true}
        else for(const s of es)if(distPS(q.x,q.y,s[0],s[1],s[2],s[3])<7+WEAPON_HALF||(s[4]&&distPS(q.x,q.y,s[7],s[8],s[9],s[10])<7+s[4])){down=true;break}
      }
      if(down){
        m.events.push({k:'pop',x:q.x,y:q.y,i:f.i});
        m.events.push({k:'fx',n:'shards',x:q.x,y:q.y,num:5,col:'#8f8052',lo:40,hi:130,i:f.i});
        Q.splice(i,1);
      }else if(q.x<-8||q.x>AW+8)Q.splice(i,1);
    }
  }};

// Marshal: every so often, if the rival is near enough, it is clapped in irons. For a few seconds the two cannot get
// further apart than the chain allows (the rival is hauled back, the Marshal gives a little), and the Marshal's cane
// lands a quarter harder. Three blows on the Marshal break the chain (one more for each level of its own upgrade).
function p13unchain(f,m,broke){
  const S=f.s,e=m.f[1-f.i];
  S.ch=0;S.t=2.5/f.spdMul;
  for(let k=0;k<f.arms.length&&k<S.d.length;k++)if(!f.arms[k].extra)f.arms[k].dmg=S.d[k];
  if(broke){
    const x=(f.x+e.x)/2,y=(f.y+e.y)/2;
    m.events.push({k:'text',x,y:y-8,txt:'Broken',col:'#e6edf2',i:e.i});
    m.events.push({k:'fx',n:'shards',x,y,num:10,col:'#b9c2ca',lo:60,hi:190,i:f.i});
    m.events.push({k:'fx',n:'flash',x,y,r:14,i:f.i});
  }
}
BEHAVE.marshal={
  init(f){const S=f.s;S.t=2.5;S.ch=0;S.hits=0;S.d=[];for(const a of f.arms)S.d.push(a.dmg)},
  tick(f,e,m,rage){
    const S=f.s;
    if(S.ch>0){
      S.ch-=DT;
      if(e.gone||S.ch<=0){p13unchain(f,m,false);return}
      const L=f.r+e.r+P13_CHAIN,dx=e.x-f.x,dy=e.y-f.y,d=dhyp(dx,dy)||1,ux=dx/d,uy=dy/d;
      S.L=L;
      if(d>L+70){p13unchain(f,m,true);return}              // the rival is suddenly somewhere else (out through a wall, say): no chain reaches that far
      if(d>L){
        const ex=d-L,share=e.stunT>0?0:.8;                // a frozen rival is a post: the Marshal is the one that gives
        e.x=p13clamp(e.x-ux*ex*share,e.r);e.y=p13clamp(e.y-uy*ex*share,e.r);
        f.x=p13clamp(f.x+ux*ex*(1-share),f.r);f.y=p13clamp(f.y+uy*ex*(1-share),f.r);
        const out=e.vx*ux+e.vy*uy,ko=e.kx*ux+e.ky*uy;      // the chain takes up whatever of its motion was carrying it away
        if(out>0){e.vx-=ux*out;e.vy-=uy*out;m.renorm(e)}
        if(ko>0){e.kx-=ux*ko;e.ky-=uy*ko}
      }
    }else{
      S.t-=DT;
      if(S.t<=0&&!e.gone&&gap(e,f)<150){
        S.ch=3.5+.8*f.sig;S.hits=0;S.L=f.r+e.r+P13_CHAIN;
        for(let k=0;k<f.arms.length&&k<S.d.length;k++)if(!f.arms[k].extra)f.arms[k].dmg=S.d[k]*(1.25+.2*f.sig);
        m.events.push({k:'text',x:e.x,y:e.y-e.r,txt:'Shackled',col:'#e6edf2',i:f.i});
        m.events.push({k:'parry',x:e.x+(f.x-e.x)/(gap(e,f)||1)*e.r,y:e.y+(f.y-e.y)/(gap(e,f)||1)*e.r});
      }
    }
  },
  hurt(f,src,dmg,m){const S=f.s;if(S.ch>0&&++S.hits>=3+f.sig)p13unchain(f,m,true)}};

// Admiral: guns down both flanks, at right angles to the way it is heading. They all fire together, whether or not
// anything is there: ahead of it and behind it are safe, alongside is not.
BEHAVE.admiral={
  init(f){const S=f.s;S.b=[];S.t=1.2;S.vol=0;S.n=3+f.sig;S.head=datan2(f.vy,f.vx)},
  tick(f,e,m,rage){
    const D=FIGHTERS.admiral,S=f.s,B=S.b;
    let head=datan2(f.vy,f.vx);
    if(!e.gone){                                          // it wears round to lay a flank on its rival: whichever is nearer
      const a=p13wrap(f.aim-head),turn=p13wrap(a-(a>0?D_HPI:-D_HPI)),lim=1.3*DT;
      head+=turn>lim?lim:turn<-lim?-lim:turn;
      f.vx=dcos(head)*f.speed;f.vy=dsin(head)*f.speed;
    }
    S.head=head;
    S.t-=DT;
    if(S.t<=0){
      S.t=D.cd/f.spdMul;S.vol++;
      for(let s=-1;s<=1;s+=2)for(let k=0;k<S.n;k++){
        const o=k-(S.n-1)/2,pa=S.head+s*(D_HPI+o*.27),an=S.head+s*(D_HPI+o*.12);      // where on the rim the gun is, and the way it points
        B.push({x:f.x+dcos(pa)*f.r+dcos(an)*8,y:f.y+dsin(pa)*f.r+dsin(an)*8,vx:dcos(an)*300,vy:dsin(an)*300});
      }
      m.events.push({k:'shot',x:f.x,y:f.y,i:f.i});
      m.events.push({k:'fx',n:'shake',r:2});
    }
    for(let i=B.length-1;i>=0;i--){
      const q=B[i];
      q.x+=q.vx*DT;q.y+=q.vy*DT;
      if(!e.gone&&dhyp(q.x-e.x,q.y-e.y)<e.r+4){
        m.events.push({k:'fx',n:'sparks',x:q.x,y:q.y,num:5,col:'#ffe2a0',dir:datan2(q.vy,q.vx)+D_PI,spread:1.6,lo:60,hi:180,i:f.i});
        m.hurt(e,D.dmg*.55*f.dmgMul*rage,f);
        B.splice(i,1);continue;
      }
      if(q.x<0||q.x>AW||q.y<0||q.y>AW){m.events.push({k:'ping',x:p13clamp(q.x,0),y:p13clamp(q.y,0),i:f.i});B.splice(i,1)}
    }
  }};

// Ace: a wall is not a wall to it. It leaves through one and comes back in through the one opposite, still on the same
// heading, banking gently towards its rival as it goes; when the rival is in front of it, both guns fire straight ahead.
BEHAVE.ace={
  init(f){
    const S=f.s,k=1+.08*f.sig;
    S.sh=[];S.t=.6;S.vol=0;S.head=datan2(f.vy,f.vx);S.wx=-9;S.wy=-9;
    f.speed*=k;f.base*=k;f.vx*=k;f.vy*=k;
  },
  tick(f,e,m,rage){
    const D=FIGHTERS.ace,S=f.s,Q=S.sh;
    let head=datan2(f.vy,f.vx);
    // (the game's f.aim was taken before this step's move: after a trip through a wall it points from the wrong side)
    const d=gap(e,f),off=e.gone?9:p13wrap(datan2(e.y-f.y,e.x-f.x)-head);
    if(!e.gone){
      // it banks towards the rival; close in, with the rival in front of it, it breaks away to one side instead of ramming
      const near=d<f.r+e.r+46,lim=(near?2.6:1.5)*DT;
      let turn=off;
      if(near)turn=Math.abs(off)<1.1?(off>=0?-1:1):0;
      head+=turn>lim?lim:turn<-lim?-lim:turn;
      f.vx=dcos(head)*f.speed;f.vy=dsin(head)*f.speed;
    }
    S.head=head;
    S.t-=DT;
    if(S.t<=0&&!e.gone&&d<170+e.r&&Math.abs(off)<.5){
      S.t=.5/(1+.35*f.sig)/f.spdMul;S.vol++;
      const c=dcos(head),s=dsin(head);
      for(let w=-1;w<=1;w+=2)Q.push({x:f.x+c*f.r*.55-s*w*(f.r+5),y:f.y+s*f.r*.55+c*w*(f.r+5),vx:c*420,vy:s*420});
      m.events.push({k:'shot',x:f.x,y:f.y,i:f.i});
    }
    const es=Q.length?segs(e):null;
    for(let i=Q.length-1;i>=0;i--){
      const q=Q[i];
      q.x+=q.vx*DT;q.y+=q.vy*DT;
      let gone=q.x<0||q.x>AW||q.y<0||q.y>AW;
      if(!gone&&!e.gone){
        for(const g of es)if(distPS(q.x,q.y,g[0],g[1],g[2],g[3])<4.5||(g[4]&&distPS(q.x,q.y,g[7],g[8],g[9],g[10])<g[4]+3.5)){gone=true;m.events.push({k:'parry',x:q.x,y:q.y});break}
        if(!gone&&dhyp(q.x-e.x,q.y-e.y)<e.r+2.5){
          gone=true;
          m.events.push({k:'fx',n:'sparks',x:q.x,y:q.y,num:3,col:'#fff3cf',dir:head+D_PI,spread:1.4,lo:60,hi:160,i:f.i});
          m.hurt(e,D.dmg*.3*f.dmgMul*rage,f);
        }
      }
      if(gone)Q.splice(i,1);
    }
  },
  // the game has just put it against the wall and turned it back: put it against the opposite wall, heading as it was
  bounce(f,m,x,y,nx,ny){
    const S=f.s;                                          // (not twice in a moment the same way: then it simply bounces, so nothing can trap it between two walls)
    if(nx&&m.t-S.wx>.15){
      S.wx=m.t;
      if(nx>0){f.x=AW-f.r;f.vx=-Math.abs(f.vx);f.kx=-Math.abs(f.kx)}else{f.x=f.r;f.vx=Math.abs(f.vx);f.kx=Math.abs(f.kx)}
    }
    if(ny&&m.t-S.wy>.15){
      S.wy=m.t;
      if(ny>0){f.y=AW-f.r;f.vy=-Math.abs(f.vy);f.ky=-Math.abs(f.ky)}else{f.y=f.r;f.vy=Math.abs(f.vy);f.ky=Math.abs(f.ky)}
    }
  },
  touch:()=>FIGHTERS.ace.dmg*.3};

// Robot: heat. From cold to the red line its speed, its spin and its blows all climb to 1.7 times what they were (its
// own upgrade moves the red line up: it runs longer, and ends hotter); at
// the red line it shuts down where it stands, cannot act, and takes harder knocks until it has cooled. (Not a freeze:
// the game shows a frozen fighter cased in ice, which is the last thing an overheated machine should look like.)
function p13robotSet(f,k,m){
  const S=f.s;
  f.speed*=k/S.k;S.k=k;f.spin=S.spin*k;                   // by ratio, so anything else that has changed its speed is kept
  for(let i=0;i<f.arms.length&&i<S.d.length;i++)if(!f.arms[i].extra)f.arms[i].dmg=S.d[i]*k;
  m.renorm(f);
}
BEHAVE.robot={
  init(f){const S=f.s;S.h=0;S.k=1;S.spin=f.spin;S.down=0;S.len=7+1.2*f.sig;S.top=.7+.12*f.sig;S.d=[];for(const a of f.arms)S.d.push(a.dmg)},
  tick(f,e,m,rage){
    const S=f.s;
    if(S.down>0){                                         // shut down: it stands where it is (a blow still moves it), arms still
      S.down-=DT;
      if(S.down>0){f.spin=0;if(f.cd<.1)f.cd=.1;if(f.xcd<.1)f.xcd=.1}
      else f.spin=S.spin;
      return;
    }
    S.h+=DT/S.len;
    if(S.h>=1){
      S.h=0;S.down=1.8;
      p13robotSet(f,1,m);f.spin=0;
      m.events.push({k:'text',x:f.x,y:f.y-f.r,txt:'Overheat',col:'#ffd0a0',i:f.i});
      m.events.push({k:'fx',n:'sparks',x:f.x,y:f.y,num:10,col:'#ffffff',jit:f.r,lo:60,hi:200,i:f.i});
      return;
    }
    p13robotSet(f,1+S.top*S.h,m);
  },
  fast:f=>f.s.down>0?.03:1,
  guard:f=>f.s.down>0?1.3:1};

// ---------- art ----------
// The fighter itself (a ball of painted stone and its emblem) is drawn by the game. What is here is what each class
// carries and leaves in the arena: model pictures through ART, small balls of the same stone, flat hard-edged shapes.
// Nothing glows, nothing is dotted, nothing marks a range. Everything draws with g, the current context.
// This file is loaded before brawl-art.js, so ART does not exist yet when it runs: everything that needs the pictures
// asks p13setup() first, which also tells ART (once) which pictures these classes hold and use.
let p13ready=false;
function p13setup(){
  if(p13ready)return true;
  if(typeof ART==='undefined'||!ART||!ART.ok)return false;
  p13ready=true;
  if(ART.HELD){ART.HELD.centurion='sword1';ART.HELD.captain='sword1';ART.HELD.marshal='cane';ART.HELD.robot='wrench'}
  if(ART.use){ART.use('slapper',['glove']);ART.use('marine',['gun2']);ART.use('soldier',['rifle','knife']);ART.use('centurion',['arrow','stick','sword1']);
    ART.use('captain',['stick','sword1']);ART.use('general',['spear']);ART.use('marshal',['cane']);ART.use('admiral',['gun2']);ART.use('robot',['wrench'])}
  return true;
}
if(typeof window!=='undefined'&&window&&typeof window.addEventListener==='function')window.addEventListener('load',p13setup);
const P13_TAU=6.2832,P13_KX=.64,P13_KY=.77;               // the way shadows fall (the lamp is top left)
const p13now=()=>typeof NOW==='number'?NOW:0;
const p13pic=name=>p13setup()?ART.strip(name):null;
const p13foe=(f,m)=>{const e=m&&m.f?m.f[1-f.i]:null;return e&&e.hp>0&&!e.gone?e:null};
// a picture set into the ball's side like an arm's weapon: an = the way it points, len = how far it reaches past the
// rim; o as ART.drawAt takes it (tint, wide)
function p13held(f,name,an,len,o){
  const T=p13pic(name);if(!T)return false;
  const a=g.globalAlpha,c=Math.cos(an),s=Math.sin(an);
  if(o)ART.drawAt(g,T,f.x+c*f.r*.9,f.y+s*f.r*.9,an,len+f.r*.1,a,Object.assign({cut:f,lift:f.r*.5},o));
  else ART.drawHeld(g,f.x,f.y,f.r,T,an,len,a,0);
  resetInk(a);return true;
}
// a picture placed anywhere: (x,y) is where the model's origin goes, len the arena length of one model unit
function p13loose(name,x,y,an,len,o){const T=p13pic(name);if(!T)return false;const a=g.globalAlpha;ART.drawAt(g,T,x,y,an,len,a,o);resetInk(a);return true}
// a small ball of the fighters' own painted stone, standing on the floor
function p13ball(key,col,x,y,r){
  if(!p13setup()||typeof PX!=='number')return false;
  try{const pic=ART.ball(key,col,ART.size(r*2*PX));if(!pic)return false;const a=g.globalAlpha;ART.drawBall(g,pic,x,y,r,a,false,true);resetInk(a);return true}catch(err){return false}
}
function p13plain(x,y,r,col){g.fillStyle='#090b0d';g.beginPath();g.arc(x,y,r,0,P13_TAU);g.fill();g.fillStyle=col;g.beginPath();g.arc(x,y,r*.84,0,P13_TAU);g.fill()}
// a small white four-pointed glint: the only light there is
function p13glint(x,y,r){g.fillStyle='#ffffff';g.beginPath();for(let k=0;k<8;k++){const a=k*.7854,d=k%2?r*.26:r;g.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d)}g.closePath();g.fill()}
function p13poly(P){g.beginPath();g.moveTo(P[0][0],P[0][1]);for(let k=1;k<P.length;k++)g.lineTo(P[k][0],P[k][1]);g.closePath()}
// What a class draws over both fighters (top) must not cover a name: this cuts the names out of what follows, and can
// also keep it off the balls standing in front of a point on the floor (front = that point's y). Call inside save/restore.
function p13names(m,front){
  g.beginPath();g.rect(-40,-80,AW+80,AW+160);
  for(const q of m.f){
    if(q.hp<=0||q.gone)continue;
    if(front!==undefined&&q.y>front){g.moveTo(q.x+q.r,q.y);g.arc(q.x,q.y,q.r,0,P13_TAU,true)}
    if(q.label){
      const fs=Math.max(6.2,Math.min(8.6,q.r*.3)),hw=String(q.label).length*fs*.37+3,nx=Math.min(AW-hw,Math.max(hw,q.x)),ny=Math.max(fs*.75,q.y-q.r-fs*.95);
      g.moveTo(nx-hw,ny-fs*.7);g.lineTo(nx-hw,ny+fs*.7);g.lineTo(nx+hw,ny+fs*.7);g.lineTo(nx+hw,ny-fs*.7);g.closePath();
    }
  }
  g.clip('evenodd');
}
function p13shade(hex,k){return typeof shade==='function'?shade(hex,k):hex}
// what each class has last been seen doing (a volley counted, say), so its drawing can answer once to each
const P13_SEEN=typeof WeakMap!=='undefined'?new WeakMap():null;
function p13fresh(f,v){if(!P13_SEEN)return false;const was=P13_SEEN.get(f);P13_SEEN.set(f,v);return was!==undefined&&was!==v}
// the Marine's blast is drawn at its own size (an fx event); the plain "boom" beside it is there for the shake and the sound
if(typeof FX!=='undefined'&&FX.mute)FX.mute.marine=Object.assign(FX.mute.marine||{},{boom:1});

// Slapper: the arm is the hand. An open glove set into the ball at the wrist, fingers out to the arm's tip.
LOOKS.slapper={
  arm(){},                                                 // drawn in over(), after the ball, like every held weapon
  over(f,m){
    for(const A of f.arms){
      if(A.extra)continue;
      const an=f.ang*A.rate+A.a,c=Math.cos(an),s=Math.sin(an),mid=f.r+A.l*.5-2.5;
      if(p13loose('glove',f.x+c*mid,f.y+s*mid,an,(A.l+5)*1.14,{cut:f,lift:f.r*.5}))continue;
      g.save();g.translate(f.x,f.y);g.rotate(an);          // no pictures (the tests): a plain pale mitt
      g.fillStyle='#f1ece0';g.strokeStyle='#090b0d';g.lineWidth=.6;g.beginPath();g.rect(f.r-2,-6.5,A.l+2,13);g.fill();g.stroke();
      g.restore();
    }
  }};

// Marine: a stubby launcher, and grenades rolling about the floor.
LOOKS.marine={
  under(f,m){
    for(const q of f.s.g){
      if(!p13ball('p13nade','#66784a',q.x,q.y,5.4))p13plain(q.x,q.y,5.4,'#66784a');
      const sp=Math.hypot(q.vx,q.vy)||1,ux=q.vx/sp,uy=q.vy/sp;      // the dark band round its middle
      g.save();g.beginPath();g.arc(q.x,q.y,5.3,0,P13_TAU);g.clip();
      g.strokeStyle='#1c2416';g.lineWidth=2.1;g.lineCap='butt';g.beginPath();g.moveTo(q.x-uy*6,q.y+ux*6);g.lineTo(q.x+uy*6,q.y-ux*6);g.stroke();
      g.restore();
      const ph=1.4*q.t+1.7*q.t*q.t;                         // its light blinks faster as the fuse runs down
      if(ph-Math.floor(ph)<.45)p13glint(q.x-1.3,q.y-1.7,3.6);
    }
  },
  over(f,m){
    const kick=f.s.kick>0?2.5*f.s.kick/.14:0;
    if(!p13held(f,'gun2',f.aim,15.5-kick,{wide:1.4,tint:'#cfd9ae'})&&typeof barrel==='function')barrel(f,f.aim,4.4,9-kick,false);
  }};

// Soldier: the rifle, set into the ball and pointing where the arm points; in a charge a bayonet stands out from the
// muzzle to the arm's tip.
LOOKS.soldier={
  arm(){},
  over(f,m){
    const S=f.s;
    for(let k=0;k<f.arms.length&&k<S.l.length;k++){
      const A=f.arms[k];if(A.extra)continue;
      const an=f.ang*A.rate+A.a,c=Math.cos(an),s=Math.sin(an),rl=S.l[k]*P13_RIFLE;
      if(!p13pic('rifle')){if(typeof barrel==='function')barrel(f,an,2.2,A.l,false);continue}
      if(S.mode===1){                                       // the bayonet: its grip lies along the barrel, its point is the arm's tip
        const out=Math.min(1,1-S.fix/.3),full=S.l[k]-rl,len=full/.62,tip=f.r+rl+full*out;
        p13loose('knife',f.x+c*(tip-len),f.y+s*(tip-len),an,len,{lift:f.r*.5,cut:f});
      }
      p13held(f,'rifle',an,rl);
    }
  }};


// Centurion: a javelin carried at its side while it has one, javelins in the air, and those standing in its rival.
// A javelin is two pictures: a straight shaft of pale ash (the drumstick, its bead under the head) and the arrow's broad
// steel head. One that is standing in a ball is the shaft alone, cut off where it goes in.
function p13javelin(tx,ty,an,o,sunk){                      // (tx,ty): its point; sunk: it is in a ball, the head is not drawn
  const T=p13pic('stick'),H=p13pic('arrow');if(!T||!H)return false;
  const c=Math.cos(an),s=Math.sin(an),a=g.globalAlpha;
  ART.drawAt(g,T,tx-c*27,ty-s*27,an,23,a,Object.assign({wide:1.5},o));
  if(!sunk){
    const ox=tx-c*30.6,oy=ty-s*30.6,x0=tx-c*6.2,y0=ty-s*6.2,w=9;
    g.save();g.beginPath();g.moveTo(x0-s*w,y0+c*w);g.lineTo(x0+c*20-s*w,y0+s*20+c*w);g.lineTo(x0+c*20+s*w,y0+s*20-c*w);g.lineTo(x0+s*w,y0-c*w);g.closePath();g.clip();
    ART.drawAt(g,H,ox,oy,an,30,a,Object.assign({wide:1.7},o,{flat:true}));
    g.restore();
  }
  resetInk(a);return true;
}
LOOKS.centurion={
  under(){p13setup()},                                    // before the game asks which picture its arm is
  over(f,m){
    const S=f.s;
    for(const q of S.jav)if(!p13javelin(q.x,q.y,q.an,{lift:7})){
      g.strokeStyle='#c9a877';g.lineWidth=1.4;g.beginPath();g.moveTo(q.x-Math.cos(q.an)*24,q.y-Math.sin(q.an)*24);g.lineTo(q.x,q.y);g.stroke();
    }
    if(S.n>0&&!f.gone){                                    // the next one, held along its flank, point towards the rival
      const a=f.aim,sx=Math.cos(a+1.5708),sy=Math.sin(a+1.5708);
      p13javelin(f.x+sx*(f.r+2.8)+Math.cos(a)*16,f.y+sy*(f.r+2.8)+Math.sin(a)*16,a,{ball:f,lift:f.r*.4});
    }
  },
  top(f,m){
    const e=p13foe(f,m);if(!e||!f.s.stuck.length)return;
    g.save();p13names(m);
    for(const q of f.s.stuck){
      const ex=e.x+q.ux*e.r,ey=e.y+q.uy*e.r,an=Math.atan2(q.dy,q.dx);
      if(!p13javelin(ex+q.dx*8,ey+q.dy*8,an,{cut:e,lift:4},true)){
        g.strokeStyle='#c9a877';g.lineWidth=1.4;g.beginPath();g.moveTo(ex-q.dx*17,ey-q.dy*17);g.lineTo(ex,ey);g.stroke();
      }
    }
    g.restore();
  }};

// Captain: the banner. A dark wooden pole with a ball on top, standing on the floor, the cloth in the Captain's colour flying from it,
// and the shadow of both on the bricks. lean = how far it has toppled (0 standing, 1 down), way = to which side.
function p13banner(x,y,col,lean,way,shadow){
  const t=p13now(),a=lean*way*1.42,ux=Math.sin(a),uy=-Math.cos(a),vx=Math.cos(a),vy=Math.sin(a),H=42,al=g.globalAlpha;
  const at=(h,s)=>[x+ux*h+vx*s,y+uy*h+vy*s];
  // the cloth: hoisted from 39 down to 20 up the pole, 26 long, rippling more towards its free end, cut to two tails
  const N=7,top=[],bot=[];
  for(let j=0;j<=N;j++){const u=j/N,w=Math.sin(t*5.2-j*1.05)*2.3*u,d=Math.sin(t*5.2-j*1.05+1.2)*.9*u;top.push([39+w,u*26+d]);bot.push([20+w*.8-u*1.5,u*26+d])}
  const cloth=fn=>{
    g.beginPath();
    for(let j=0;j<=N;j++){const p=fn(top[j][0],top[j][1]);if(j)g.lineTo(p[0],p[1]);else g.moveTo(p[0],p[1])}
    let p=fn((top[N][0]+bot[N][0])/2,top[N][1]-5.5);g.lineTo(p[0],p[1]);
    for(let j=N;j>=0;j--){p=fn(bot[j][0],bot[j][1]);g.lineTo(p[0],p[1])}
    g.closePath();
  };
  if(shadow){                                              // on the floor, thrown away from the lamp; it shortens as the pole comes down
    const k=.62*(1-lean*.8),fl=(h,s)=>[x+P13_KX*h*k+vx*s*.9+ux*h*lean*.8,y+P13_KY*h*k+vy*s*.9+uy*h*lean*.8];
    g.globalAlpha=al*.42;g.fillStyle='#000000';
    const p0=fl(0,0),p1=fl(H,0);g.lineWidth=1.7;g.strokeStyle='#000000';g.lineCap='butt';g.beginPath();g.moveTo(p0[0],p0[1]);g.lineTo(p1[0],p1[1]);g.stroke();
    cloth(fl);g.fill();
    g.globalAlpha=al;
  }
  // the pole
  if(!p13loose('stick',x,y,Math.atan2(uy,ux),H/1.09,{flat:true,wide:1.25,tint:'#a9825a'})){g.strokeStyle='#6f4d30';g.lineWidth=1.8;g.lineCap='butt';g.beginPath();g.moveTo(x,y);g.lineTo(x+ux*H,y+uy*H);g.stroke()}
  // the cloth: flat colour, darker where it folds away from the lamp, a pale bar across it
  cloth(at);g.fillStyle=col;g.fill();
  for(let j=0;j<N;j++){
    const fold=Math.cos(t*5.2-(j+.5)*1.05);                 // which way this strip of cloth is turned
    if(fold>-.15)continue;
    const A=at(top[j][0],top[j][1]),B=at(top[j+1][0],top[j+1][1]),C=at(bot[j+1][0],bot[j+1][1]),D=at(bot[j][0],bot[j][1]);
    g.fillStyle=p13shade(col,fold<-.7?-.34:-.2);p13poly([A,B,C,D]);g.fill();
  }
  g.fillStyle='#f3ead6';g.beginPath();
  for(let j=0;j<=N-1;j++){const q=at(top[j][0]*.62+bot[j][0]*.38,top[j][1]);if(j)g.lineTo(q[0],q[1]);else g.moveTo(q[0],q[1])}
  for(let j=N-1;j>=0;j--){const q=at(top[j][0]*.42+bot[j][0]*.58,top[j][1]);g.lineTo(q[0],q[1])}
  g.closePath();g.fill();
  cloth(at);g.strokeStyle='rgba(9,11,13,.85)';g.lineWidth=.5;g.lineJoin='round';g.stroke();
  g.globalAlpha=al;
}
LOOKS.captain={
  under(f,m){
    p13setup();
    const S=f.s,col=f.col||FIGHTERS.captain.color;
    if(S.b)p13banner(S.b.x,S.b.y,col,0,1,true);
    if(S.fall)p13banner(S.fall.x,S.fall.y,col,1-S.fall.t/.45,S.fall.way,true);
  },
  top(f,m){                                                // the banner again, over any ball that is standing behind it
    const B=f.s.b;if(!B||!m||!m.f)return;
    g.save();p13names(m,B.y-2);
    p13banner(B.x,B.y,f.col||FIGHTERS.captain.color,0,1,false);
    g.restore();
  }};

// General: its soldiers. Little balls of its own stone wearing the Soldier's emblem, each with a spear levelled the way
// the rank is marching. They step in through the wall as the rank forms.
LOOKS.general={
  under(f,m){
    const col=f.col||FIGHTERS.general.color,T=p13pic('spear'),al=g.globalAlpha;
    for(const q of f.s.sol){
      const x=q.x-q.dir*18*Math.max(0,1-q.age/.4),an=q.dir>0?0:Math.PI;
      if(T)ART.drawAt(g,T,x+q.dir*6.3,q.y,an,11.5,al,{cut:{x,y:q.y,r:7.4},lift:3.5,wide:2.1});
      if(!p13ball('soldier',col,x,q.y,7.4))p13plain(x,q.y,7.4,col);
    }
    resetInk(al);
  }};

// Marshal: the chain. Steel links from its rim to its rival's, lying slack on the floor when they are close and drawn
// straight when they are at its length; a heavier ring where it is made fast at each end.
function p13chain(x1,y1,x2,y2,slack){
  const dx=x2-x1,dy=y2-y1,d=Math.hypot(dx,dy)||1,nx=-dy/d,ny=dx/d,sag=Math.min(d*.5+6,slack),cx=(x1+x2)/2+nx*sag,cy=(y1+y2)/2+ny*sag;
  const n=Math.max(2,Math.round((d+sag*1.3)/3.9)),P=[];
  for(let k=0;k<=n;k++){const u=k/n,v=1-u;P.push([v*v*x1+2*v*u*cx+u*u*x2,v*v*y1+2*v*u*cy+u*u*y2])}
  const al=g.globalAlpha;
  g.lineCap='round';g.lineJoin='round';
  g.globalAlpha=al*.4;g.strokeStyle='#000000';g.lineWidth=2.8;g.beginPath();      // its shadow on the floor
  for(let k=0;k<=n;k++){if(k)g.lineTo(P[k][0]+1.5,P[k][1]+1.9);else g.moveTo(P[k][0]+1.5,P[k][1]+1.9)}
  g.stroke();g.globalAlpha=al;
  for(let k=0;k<n;k++){
    const A=P[k],B=P[k+1],mx=(A[0]+B[0])/2,my=(A[1]+B[1])/2,an=Math.atan2(B[1]-A[1],B[0]-A[0]),end=k===0||k===n-1;
    g.save();g.translate(mx,my);g.rotate(an);
    if(k%2||end){                                          // a link seen flat: an oval of steel rod
      const rx=end?3.3:2.8,ry=end?2.4:1.85;
      g.beginPath();g.ellipse(0,0,rx,ry,0,0,P13_TAU);g.strokeStyle='#0d0f12';g.lineWidth=2.2;g.stroke();
      g.strokeStyle='#b4bdc6';g.lineWidth=1.25;g.stroke();
      g.beginPath();g.ellipse(-.3,-.35,rx,ry,0,3.5,5.3);g.strokeStyle='#eef2f5';g.lineWidth=.55;g.stroke();
    }else{                                                 // the next one seen on edge
      g.lineCap='round';g.beginPath();g.moveTo(-2.4,0);g.lineTo(2.4,0);g.strokeStyle='#0d0f12';g.lineWidth=2.4;g.stroke();
      g.strokeStyle='#8f99a3';g.lineWidth=1.35;g.stroke();
    }
    g.restore();
  }
}
LOOKS.marshal={
  under(){p13setup()},
  top(f,m){
    const S=f.s,e=p13foe(f,m);
    if(!e||!(S.ch>0)||f.gone)return;
    const dx=e.x-f.x,dy=e.y-f.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,free=Math.max(1,d-f.r-e.r),full=(S.L||d)-f.r-e.r;
    g.save();p13names(m);
    p13chain(f.x+ux*(f.r-1),f.y+uy*(f.r-1),e.x-ux*(e.r-1),e.y-uy*(e.r-1),free<full?Math.sqrt(Math.max(0,full*full-free*free))*.55:0);
    g.restore();
  }};

// Admiral: a row of gun muzzles down each flank (the guns themselves are inside the ball), iron shot in the air, and a
// flash at every muzzle as the broadside goes.
function p13guns(f,fn){
  const S=f.s,n=S.n||3,h=S.head||0;
  for(let s=-1;s<=1;s+=2)for(let k=0;k<n;k++){
    const o=k-(n-1)/2,pa=h+s*(1.5708+o*.27),an=h+s*(1.5708+o*.12);
    fn(f.x+Math.cos(pa)*f.r,f.y+Math.sin(pa)*f.r,an);
  }
}
LOOKS.admiral={
  over(f,m){
    const T=p13pic('gun2'),al=g.globalAlpha;
    p13guns(f,(x,y,an)=>{
      const c=Math.cos(an),s=Math.sin(an);
      if(T)ART.drawAt(g,T,x-c*11.2,y-s*11.2,an,19,al,{cut:f,lift:f.r*.4,snap:true});
      else{g.strokeStyle='#22272b';g.lineWidth=3;g.lineCap='butt';g.beginPath();g.moveTo(x,y);g.lineTo(x+c*6,y+s*6);g.stroke()}
    });
    resetInk(al);
    for(const q of f.s.b)if(!p13ball('p13shot','#59606a',q.x,q.y,4))p13plain(q.x,q.y,4,'#59606a');
  },
  amb(f,e,m,dt){
    if(m.over||f.gone||typeof FX==='undefined'||!FX.muzzle)return;
    if(p13fresh(f,f.s.vol))p13guns(f,(x,y,an)=>FX.muzzle(x+Math.cos(an)*8.5,y+Math.sin(an)*8.5,an,12));
  }};

// Ace: a biplane's wings across it, at right angles to its heading (the upper wing a little ahead of the lower), a
// tailplane behind, and its tracers. All flat and hard-edged; the wings throw their shadow on the floor.
function p13plank(cx,cy,hx,hy,half,chord,col){            // a flat board centred on (cx,cy), lying across the heading (hx,hy)
  const px=-hy,py=hx,c=chord/2,P=[[cx-px*half+hx*c*.55,cy-py*half+hy*c*.55],[cx-px*(half-2.5)+hx*c,cy-py*(half-2.5)+hy*c],[cx+px*(half-2.5)+hx*c,cy+py*(half-2.5)+hy*c],[cx+px*half+hx*c*.55,cy+py*half+hy*c*.55],
    [cx+px*half-hx*c*.7,cy+py*half-hy*c*.7],[cx+px*(half-1.5)-hx*c,cy+py*(half-1.5)-hy*c],[cx-px*(half-1.5)-hx*c,cy-py*(half-1.5)-hy*c],[cx-px*half-hx*c*.7,cy-py*half-hy*c*.7]];
  p13poly(P);g.fillStyle=col;g.fill();
}
LOOKS.ace={
  back(f){
    const S=f.s,h=S.head===undefined?Math.atan2(f.vy,f.vx):S.head,hx=Math.cos(h),hy=Math.sin(h),px=-hy,py=hx,r=f.r,col=f.col||FIGHTERS.ace.color,al=g.globalAlpha;
    const lo=p13shade(col,-.5),mid=p13shade(col,-.3),edge='#0d0f12',span=r+15;
    const parts=[[-r-7,8,4.5],[-4.5,span,7],[4.5,span,7]];   // tailplane, lower wing, upper wing: how far along the heading, half span, chord
    g.globalAlpha=al*.4;                                    // their shadows on the floor
    for(const p of parts)p13plank(f.x+hx*p[0]+P13_KX*8,f.y+hy*p[0]+P13_KY*8,hx,hy,p[1],p[2],'#000000');
    g.globalAlpha=al;
    g.strokeStyle=edge;g.lineWidth=3.6;g.lineCap='butt';g.beginPath();g.moveTo(f.x-hx*(r-3),f.y-hy*(r-3));g.lineTo(f.x-hx*(r+8),f.y-hy*(r+8));g.stroke();   // the tail boom
    g.strokeStyle=lo;g.lineWidth=2.4;g.stroke();
    for(let k=0;k<parts.length;k++){
      const p=parts[k],cx=f.x+hx*p[0],cy=f.y+hy*p[0],c=k===2?mid:lo;
      p13plank(cx+.5,cy+.9,hx,hy,p[1]+.35,p[2]+.7,edge);     // its thickness, seen on the side away from the lamp
      p13plank(cx,cy,hx,hy,p[1],p[2],c);
      if(k){                                               // a pale band near each tip
        for(const s of [-1,1]){const bx=cx+px*s*(p[1]-5),by=cy+py*s*(p[1]-5),w=p[2]/2-.4;g.strokeStyle='#f3ead6';g.lineWidth=1.7;g.lineCap='butt';g.beginPath();g.moveTo(bx+hx*w,by+hy*w);g.lineTo(bx-hx*w,by-hy*w);g.stroke()}
      }
      if(k===1)for(const s of [-1,1])for(const d of [r+4,r+10]){      // the struts between the two wings
        g.strokeStyle=edge;g.lineWidth=1.1;g.lineCap='butt';g.beginPath();g.moveTo(f.x+px*s*d-hx*2.4,f.y+py*s*d-hy*2.4);g.lineTo(f.x+px*s*d+hx*2.4,f.y+py*s*d+hy*2.4);g.stroke();
      }
    }
    g.globalAlpha=al;
  },
  over(f,m){
    g.lineCap='butt';
    for(const q of f.s.sh){
      const sp=Math.hypot(q.vx,q.vy)||1,ux=q.vx/sp,uy=q.vy/sp;
      g.strokeStyle='#0d0f12';g.lineWidth=2.3;g.beginPath();g.moveTo(q.x-ux*3.2,q.y-uy*3.2);g.lineTo(q.x+ux*3.2,q.y+uy*3.2);g.stroke();
      g.strokeStyle='#ffffff';g.lineWidth=1.4;g.beginPath();g.moveTo(q.x-ux*2.7,q.y-uy*2.7);g.lineTo(q.x+ux*2.7,q.y+uy*2.7);g.stroke();
    }
  },
  amb(f,e,m,dt){
    if(m.over||f.gone||typeof FX==='undefined'||!FX.muzzle)return;
    if(p13fresh(f,f.s.vol)){const h=f.s.head,c=Math.cos(h),s=Math.sin(h);for(const w of [-1,1])FX.muzzle(f.x+c*(f.r*.55+3)-s*w*(f.r+5),f.y+s*(f.r*.55+3)+c*w*(f.r+5),h,7)}
  }};

// Robot: a grille of three vent slots on its flank. Cold they are dark; they go through red and orange to white as it
// runs hot, and die back while it is shut down. Flat colour in a dark frame: no glow.
function p13heat(h){
  const R=[[0,24,26,29],[.28,122,36,18],[.55,228,92,26],[.8,255,180,62],[1,255,246,218]];
  h=Math.max(0,Math.min(1,h));let k=0;while(k<R.length-2&&h>R[k+1][0])k++;
  const A=R[k],B=R[k+1],q=(h-A[0])/(B[0]-A[0]);
  return 'rgb('+Math.round(A[1]+(B[1]-A[1])*q)+','+Math.round(A[2]+(B[2]-A[2])*q)+','+Math.round(A[3]+(B[3]-A[3])*q)+')';
}
LOOKS.robot={
  under(){p13setup()},
  over(f,m){
    const S=f.s,r=f.r,h=S.down>0?Math.max(0,S.down/1.8-.3):S.h,col=p13heat(h),a0=.95;
    g.lineCap='butt';
    for(let k=0;k<3;k++){
      const rad=r*(.67+.1*k),w=.34-.03*k;
      g.strokeStyle='#0b0d10';g.lineWidth=r*.085;g.beginPath();g.arc(f.x,f.y,rad,a0-w,a0+w);g.stroke();
      g.strokeStyle=col;g.lineWidth=r*.045;g.beginPath();g.arc(f.x,f.y,rad,a0-w+.035,a0+w-.035);g.stroke();
    }
  },
  amb(f,e,m,dt){
    if(m.over||f.gone||typeof FX==='undefined'||!(f.s.down>0))return;
    for(let n=FX.due(f.i,'p13rb',5,dt);n>0;n--){const a=Math.random()*P13_TAU;FX.sparks(f.x+Math.cos(a)*f.r*.8,f.y+Math.sin(a)*f.r*.8,1,'#ffffff',{dir:a,spread:1.2,lo:40,hi:130,life:.22,size:1})}
  }};
