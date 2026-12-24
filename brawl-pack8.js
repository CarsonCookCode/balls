// Eighth pack of fighter classes for Duel King: trades, toys and oddities. Each class adds a row to FIGHTERS, a block to
// BEHAVE and its art to LOOKS. The first half is pure simulation (it loads in Node with only brawl-sim.js before it); the
// second half is drawing and only runs when the page asks for it. Every top-level name here starts with p8/P8.

// ---------- simulation ----------
// As in brawl-sim.js, dmg is each class's single damage dial and f.sig (0-3) is the level of its signature upgrade.
FIGHTERS.chef   ={name:'Chef',      color:'#3d5a80',hp:100,speed:165,spin:0,  dmg:8.21,long:0.018,long3:0.031,cd:1.15,arms:[],desc:'Throws cleavers. Every third throw is a pie in the face, and the rival misses.',sig:['Second helping','Throws faster, and a pie blinds for longer'],sfx:{hit:'soft',shot:'whoosh'}};
FIGHTERS.smith  ={name:'Blacksmith',color:'#5c6770',hp:100,speed:155,spin:4.1,dmg:27.13,long:0.027,long3:0.026,cd:.6, arms:[{a:0,l:30,head:3.8,hs:[.873,-.327,.873,.327]}],desc:'Every hammer blow forges a plate of armour onto itself.',sig:['Thicker plate','One more plate, worn from the start, and each stops more'],sfx:{hit:'iron'}};
FIGHTERS.fisher ={name:'Fisher',    color:'#1f7a8c',hp:100,speed:165,spin:0,  dmg:25.65,long:0.023,long3:0.036,cd:.4,arms:[],desc:'Casts a line across the arena. Cross it and you are hooked and reeled in for a heavy blow.',sig:['Heavy tackle','A longer line, a longer tangle and a harder hit'],sfx:{hit:'thump',shot:'loose'}};
FIGHTERS.bomb   ={name:'Bomb',      color:'#26282c',hp:100,speed:180,spin:0,  dmg:53.71,long:0.173,long3:0.265,cd:1,  arms:[],desc:'A fuse burns down, then it blows up. Then it lights the fuse again.',sig:['Bigger charge','A wider blast and a shorter fuse'],sfx:{hit:''}};
FIGHTERS.mime   ={name:'Mime',      color:'#5e548e',hp:100,speed:165,spin:0,  dmg:8.84,long:-0.004,long3:-0.025,cd:1.5,arms:[],desc:'Puts up panes of glass for the rival to run into.',sig:['Glass box','Wider walls, built more often'],sfx:{hit:'glass'}};
ROSTER.push('chef','smith','fisher','bomb','mime');

const p8clamp=(v,r)=>Math.min(AW-r,Math.max(r,v));
// the angle from f to where e will be when something moving at sp gets there (k = how much of the lead to trust)
function p8lead(f,e,sp,k){const t=(gap(e,f)||1)/sp*k;return datan2(e.y+e.vy*t-f.y,e.x+e.vx*t-f.x)}

// Chef: cleavers and, every third throw, a pie. A pie in the face means the rival's next attack on the chef misses.
BEHAVE.chef={
  init(f){f.s.t=.8;f.s.n=0;f.s.food=[];f.s.blind=0;f.s.blindT=0;f.s.pulse=0},
  tick(f,e,m,rage){
    const D=FIGHTERS.chef,S=f.s,Q=S.food;
    if(S.blind>0){
      S.blindT-=DT;S.pulse-=DT;
      if(S.blindT<=0)S.blind=0;
      else if(S.pulse<=0&&!e.gone){S.pulse=.3;m.events.push({k:'ring',x:e.x,y:e.y,r0:e.r*.5,r:e.r*1.05,life:.28,col:'#f3ead6',w:3,i:f.i})}
    }
    S.t-=DT;
    if(S.t<=0&&!e.gone){
      S.t=D.cd/(1+.12*f.sig)/f.spdMul;S.n++;
      const knife=S.n%3!==0,sp=knife?360:240,an=p8lead(f,e,sp,.6)+(m.rnd()-.5)*(knife?.5:.26);
      Q.push({knife,x:f.x+dcos(an)*f.r,y:f.y+dsin(an)*f.r,vx:dcos(an)*sp,vy:dsin(an)*sp,rot:an,t:0});
      m.events.push({k:'shot',x:f.x,y:f.y,i:f.i});
    }
    for(let i=Q.length-1;i>=0;i--){
      const q=Q[i];
      q.x+=q.vx*DT;q.y+=q.vy*DT;q.t+=DT;if(q.knife)q.rot+=20*DT;
      if(!e.gone&&dhyp(q.x-e.x,q.y-e.y)<e.r+(q.knife?5:7)){
        if(q.knife){
          m.events.push({k:'fx',n:'slash',x:q.x,y:q.y,dir:datan2(q.vy,q.vx),r:e.r*.9,col:'#eef2f4',i:f.i});
          m.events.push({k:'fx',n:'sparks',x:q.x,y:q.y,num:5,col:'#d7dde2',lo:60,hi:170,life:.22,i:f.i});
          m.hurt(e,D.dmg*f.dmgMul*rage,f);
        }else{
          m.hurt(e,D.dmg*.4*f.dmgMul*rage,f);
          S.blind=1;S.blindT=1.4+.45*f.sig;S.pulse=0;
          m.events.push({k:'text',x:e.x,y:e.y-e.r,txt:'Splat',col:'#f3ead6',i:f.i});
          m.events.push({k:'fx',n:'splash',x:e.x,y:e.y,num:12,col:'#fbf3df',i:f.i});
          m.events.push({k:'fx',n:'poof',x:e.x,y:e.y,r:e.r,col:'#fbf3df',i:f.i});
        }
        Q.splice(i,1);continue;
      }
      if(q.x<-8||q.x>AW+8||q.y<-8||q.y>AW+8){               // a miss ends on the wall: a clink, or a smear of cream
        const wx=Math.min(AW,Math.max(0,q.x)),wy=Math.min(AW,Math.max(0,q.y));
        if(q.knife)m.events.push({k:'fx',n:'sparks',x:wx,y:wy,num:4,col:'#d7dde2',lo:40,hi:130,life:.2,i:f.i});
        else m.events.push({k:'fx',n:'splash',x:wx,y:wy,num:7,col:'#fbf3df',i:f.i});
        Q.splice(i,1);
      }
    }
  },
  guard(f,src,dmg,m){
    const S=f.s;
    if(!(S.blind>0)||!src||src.i===f.i)return 1;
    S.blind--;if(S.blind<=0)S.blindT=0;
    m.events.push({k:'text',x:src.x,y:src.y-src.r,txt:'Miss',col:'#f3ead6',i:f.i});
    m.events.push({k:'fx',n:'drops',x:src.x,y:src.y,num:7,col:'#fbf3df',jit:src.r,i:f.i});       // the cream flies off as it swings blind
    m.events.push({k:'fx',n:'wave',x:f.x,y:f.y,r0:f.r+12,r:f.r+2,life:.22,col:'#f3ead6',w:1.6,i:f.i});
    return 0;
  }};

// Blacksmith: a heavy hammer. Each blow it lands forges a plate; each hit it takes is mostly stopped by a plate, and knocks it off.
BEHAVE.smith={
  init(f){f.s.plates=f.sig;f.s.max=2+f.sig;f.s.hot=0},
  tick(f){if(f.s.hot>0)f.s.hot-=DT},
  dealt(f,v,dmg,m){
    const S=f.s;
    if(Math.abs(f.cd-FIGHTERS.smith.cd/f.spdMul)>1e-6)return;      // not the hammer: an extra blade or a sidearm
    if(S.plates<S.max){
      S.plates++;S.hot=.35;m.events.push({k:'ring',x:f.x,y:f.y,r0:f.r+12,r:f.r+3,life:.25,col:'#ffcf7a',w:2,i:f.i});
      m.events.push({k:'fx',n:'sparks',x:(f.x+v.x)/2,y:(f.y+v.y)/2,num:12,col:'#ffb347',lo:80,hi:260,life:.4,grav:220,i:f.i});   // sparks off the anvil
      m.events.push({k:'fx',n:'flash',x:f.x,y:f.y,r:f.r*1.7,col:'#ffcf7a',life:.2,i:f.i});
    }
  },
  guard(f,src,dmg,m){
    const S=f.s;
    if(S.plates<=0)return 1;
    S.plates--;
    m.events.push({k:'parry',x:f.x+(src.x-f.x)*.4,y:f.y+(src.y-f.y)*.4});
    m.events.push({k:'fx',n:'shards',x:f.x+(src.x-f.x)*.4,y:f.y+(src.y-f.y)*.4,num:5,col:'#8b959d',dir:datan2(src.y-f.y,src.x-f.x),spread:2.2,size:3,i:f.i});   // the plate, knocked off
    m.events.push({k:'fx',n:'wave',x:f.x,y:f.y,r0:f.r+4,r:f.r+13,life:.24,col:'#d7dde2',w:2,i:f.i});
    return Math.max(.15,.45-.1*f.sig);
  }};

// Fisher: casts a float and leaves the line lying across the arena. A rival that crosses the line is hooked: the line
// goes taut between the rod and the catch and is reeled in (S.L is how much line is out; it shortens steadily). The
// catch cannot go further from the Fisher than the line lets it, so it is hauled in, swinging on the line, until the two
// touch and the Fisher lands a heavy blow. The Fisher's own body keeps its course throughout: it is the line that moves
// the catch, and only while it is taut (Build 117; until then the Fisher steered itself at a slowed rival).
const P8_CAST=1.5;       // seconds between landing a catch and casting again
BEHAVE.fisher={
  init(f){f.s.fl=null;f.s.t=.5;f.s.tangle=0;f.s.L=0;f.s.reel=0},
  tick(f,e,m,rage){
    const D=FIGHTERS.fisher,S=f.s;
    if(S.tangle>0){
      S.tangle-=DT;
      if(e.gone||S.tangle<=0){if(S.fl)m.events.push({k:'fx',n:'poof',x:S.fl.x,y:S.fl.y,r:10,col:'#fbf3df',i:f.i});S.tangle=0;S.fl=null;S.t=P8_CAST/f.spdMul;return}
      const dx=e.x-f.x,dy=e.y-f.y,d=dhyp(dx,dy)||1,ux=dx/d,uy=dy/d;
      S.L=Math.max(f.r+e.r-2,S.L-S.reel*DT);                // reeling in
      if(d>S.L){                                           // the line is taut: the catch comes with it
        // along the line it may go no faster away than the rod's end does, less what is being reeled in. A line gives:
        // the further it is stretched the harder it pulls, so the catch is brought to that pace over a few steps and
        // never in one jerk
        const fs=f.slowT>0?.6:1,es=e.slowT>0?.6:1,st=d-S.L;
        const want=(f.vx*fs+f.kx)*ux+(f.vy*fs+f.ky)*uy-S.reel,has=(e.vx*es+e.kx)*ux+(e.vy*es+e.ky)*uy;
        if(has>want){const j=Math.min(has-want,(has-want)*.08+st*1.5);m.push(e,-j*ux,-j*uy)}
        const back=Math.min(st*.08,2);                      // and what it has stretched is taken up, gently
        e.x=p8clamp(e.x-ux*back,e.r);e.y=p8clamp(e.y-uy*back,e.r);
      }
      S.fl.x=e.x;S.fl.y=e.y;
      return;
    }
    const fl=S.fl;
    if(!fl){
      S.t-=DT;
      if(S.t<=0&&!e.gone){
        const an=p8lead(f,e,340,.6)+(m.rnd()-.5)*.5;
        S.fl={x:f.x,y:f.y,an,out:1,d:0,range:125+30*f.sig,age:0};
        m.events.push({k:'shot',x:f.x,y:f.y,i:f.i});
      }
      return;
    }
    if(fl.out){
      fl.x+=dcos(fl.an)*340*DT;fl.y+=dsin(fl.an)*340*DT;fl.d+=340*DT;
      if(fl.d>=fl.range||fl.x<8||fl.x>AW-8||fl.y<8||fl.y>AW-8){fl.out=0;fl.x=p8clamp(fl.x,8);fl.y=p8clamp(fl.y,8);m.events.push({k:'fx',n:'splash',x:fl.x,y:fl.y,num:7,col:'#9fd8e6',i:f.i})}
    }else{
      fl.age+=DT;
      if(fl.age>4){m.events.push({k:'fx',n:'drops',x:fl.x,y:fl.y,num:4,col:'#9fd8e6',i:f.i});S.fl=null;S.t=P8_CAST*.5/f.spdMul;return}
    }
    if(!e.gone&&gap(e,f)>f.r+e.r+5&&distPS(e.x,e.y,f.x,f.y,fl.x,fl.y)<e.r*.8){
      m.hurt(e,D.dmg*.2*f.dmgMul*rage,f);
      S.tangle=1.5+.45*f.sig;                             // set after the line's own small hit, so that hit does not end it
      S.L=gap(e,f);S.reel=Math.max(110,(S.L-f.r-e.r)/(S.tangle*.65))*f.spdMul;      // the line that is out, and how fast it comes in: the catch is landed well before the tangle would give
      fl.out=0;fl.x=e.x;fl.y=e.y;
      m.events.push({k:'text',x:e.x,y:e.y-e.r,txt:'Tangled',i:f.i});
      m.events.push({k:'fx',n:'line',x:f.x,y:f.y,x2:e.x,y2:e.y,col:'#fbf3df',w:2.4,life:.3,i:f.i});        // the line snaps taut
      m.events.push({k:'fx',n:'splash',x:e.x,y:e.y,num:8,col:'#9fd8e6',i:f.i});
    }
  },
  touch:f=>f.s.tangle>0?FIGHTERS.fisher.dmg*(1+.2*f.sig):0,
  dealt(f,v,dmg,m){
    if(f.s.tangle>0){
      m.events.push({k:'text',x:v.x,y:v.y-v.r,txt:'Landed',i:f.i});                                   // the catch is hauled in
      m.events.push({k:'fx',n:'splash',x:v.x,y:v.y,num:14,col:'#9fd8e6',i:f.i});
      m.events.push({k:'fx',n:'wave',x:v.x,y:v.y,r0:4,r:v.r+26,life:.34,col:'#bfe9f2',w:3.4,fill:.3,i:f.i});
      m.events.push({k:'fx',n:'shake',r:3,i:f.i});
      f.s.tangle=0;f.s.fl=null;f.s.t=P8_CAST/f.spdMul;m.knock(v,f);
    }
  }};





// Bomb: the fuse burns down and it explodes, hurting a rival more the nearer it is and costing itself a little. Every hit it
// takes shakes the fuse shorter, so whoever is beating on it is usually standing right there when it goes.
BEHAVE.bomb={
  init(f){f.s.full=f.s.fuse=2.4-.12*f.sig;f.s.rad=92+8*f.sig},
  tick(f,e,m,rage){
    const D=FIGHTERS.bomb,S=f.s;
    S.fuse-=DT*f.spdMul;
    if(S.fuse>0)return;
    m.events.push({k:'boom',x:f.x,y:f.y,i:f.i});
    m.events.push({k:'ring',x:f.x,y:f.y,r0:f.r,r:S.rad,life:.35,col:'#ffb347',w:4,i:f.i});
    m.events.push({k:'fx',n:'explode',x:f.x,y:f.y,r:S.rad*.5,col:'#ff8a3a',i:f.i});
    m.events.push({k:'fx',n:'shards',x:f.x,y:f.y,num:8,col:'#3a3d42',lo:140,hi:380,life:.7,size:3,i:f.i});   // bits of casing
    m.events.push({k:'fx',n:'smoke',x:f.x,y:f.y,num:5,jit:S.rad*.5,i:f.i});
    const d=gap(e,f)-e.r;
    if(!e.gone&&d<S.rad){m.hurt(e,D.dmg*(1-.6*Math.max(0,d)/S.rad)*(1+.08*f.sig)*f.dmgMul*rage,f);m.knock(e,f)}
    f.hp=Math.max(1,f.hp-f.max*.03);
    S.fuse=S.full;
  },
  hurt(f,src,dmg,m){
    f.s.fuse=Math.max(.12,f.s.fuse-.4);
    const a=-1.5708+6.2832*Math.max(0,Math.min(1,f.s.fuse/f.s.full));   // where the spark sits on the rim (as LOOKS.bomb draws it)
    m.events.push({k:'fx',n:'sparks',x:f.x+dcos(a)*(f.r+3),y:f.y+dsin(a)*(f.r+3),num:7,col:'#ffe2a0',lo:50,hi:170,life:.25,i:f.i});
  }};


// Mime: a pane of glass goes up in the rival's path. The rival bounces off it and is hurt; the mime walks through.
// A pane breaks after a few knocks. It goes up a quarter to half a second ahead of the rival at the pace it is moving
// (Build 117; it was 30 to 75 ahead whatever the pace, which left a fast rival a tenth of a second), so that it is seen
// standing there before the rival meets it: the drawing makes it catch the light as the rival comes at it.
BEHAVE.mime={
  init(f){f.s.w=[];f.s.t=.9},
  tick(f,e,m,rage){
    const D=FIGHTERS.mime,S=f.s,W=S.w;
    S.t-=DT;
    if(S.t<=0&&!e.gone){
      S.t=D.cd/(1+.25*f.sig)/f.spdMul;
      const sp=dhyp(e.vx,e.vy)||1,ux=e.vx/sp,uy=e.vy/sp,ahead=e.r+sp*(.26+m.rnd()*.24),side=(m.rnd()-.5)*44,h=26+5*f.sig;
      const cx=p8clamp(e.x+ux*ahead-uy*side,6),cy=p8clamp(e.y+uy*ahead+ux*side,6);
      W.push({x1:cx-uy*h,y1:cy+ux*h,x2:cx+uy*h,y2:cy-ux*h,t:0,cd:0,hits:0,flash:0});
      m.events.push({k:'fx',n:'line',x:cx-uy*h,y:cy+ux*h,x2:cx+uy*h,y2:cy-ux*h,col:'#ffffff',w:2.6,life:.4,i:f.i});   // a glint as the pane goes up
      m.events.push({k:'fx',n:'stars',x:cx,y:cy,num:3,col:'#e6eeff',jit:h,lo:4,hi:26,i:f.i});
      if(W.length>4+f.sig)W.shift();
    }
    for(let i=W.length-1;i>=0;i--){
      const w=W[i];
      w.t+=DT;if(w.cd>0)w.cd-=DT;if(w.flash>0)w.flash-=DT;
      if(w.t>6||w.hits>=2){
        if(w.hits<2)m.events.push({k:'fx',n:'wisps',x:(w.x1+w.x2)/2,y:(w.y1+w.y2)/2,num:4,col:'#e6eeff',jit:20,i:f.i});   // it was never there
        W.splice(i,1);continue;
      }
      if(e.gone||e.stunT>0)continue;
      const dx=w.x2-w.x1,dy=w.y2-w.y1,l2=dx*dx+dy*dy||1e-9;
      let t=((e.x-w.x1)*dx+(e.y-w.y1)*dy)/l2;t=t<0?0:t>1?1:t;
      const qx=w.x1+dx*t,qy=w.y1+dy*t;
      let nx=e.x-qx,ny=e.y-qy;const d=Math.sqrt(nx*nx+ny*ny);
      if(d>=e.r)continue;
      if(d<.01){nx=-e.vx;ny=-e.vy;const q=dhyp(nx,ny)||1;nx/=q;ny/=q}else{nx/=d;ny/=d}
      e.x=p8clamp(qx+nx*e.r,e.r);e.y=p8clamp(qy+ny*e.r,e.r);
      const vn=e.vx*nx+e.vy*ny;
      if(vn<0){e.vx-=2*vn*nx;e.vy-=2*vn*ny}
      if(w.cd<=0){
        w.cd=.6;w.hits++;w.flash=.3;
        m.hurt(e,D.dmg*f.dmgMul*rage,f);
        m.events.push({k:'text',x:qx,y:qy-6,txt:'Bonk',i:f.i});
        m.events.push({k:'fx',n:'line',x:w.x1,y:w.y1,x2:w.x2,y2:w.y2,col:'#ffffff',w:3.4,life:.3,i:f.i});
        m.events.push({k:'fx',n:'wave',x:qx,y:qy,r0:3,r:20,life:.26,col:'#e6eeff',w:2,i:f.i});
        m.events.push({k:'fx',n:'sparks',x:qx,y:qy,num:7,col:'#e6eeff',dir:datan2(ny,nx),spread:2.2,lo:70,hi:200,i:f.i});
        if(w.hits>=2){                                     // the second knock breaks the pane
          m.events.push({k:'fx',n:'shatter',x:(w.x1+w.x2)/2,y:(w.y1+w.y2)/2,num:12,col:'#e6eeff',r:18,i:f.i});
          m.events.push({k:'fx',n:'shards',x:w.x1,y:w.y1,num:4,col:'#e6eeff',i:f.i});m.events.push({k:'fx',n:'shards',x:w.x2,y:w.y2,num:4,col:'#e6eeff',i:f.i});
        }
      }
    }
  }};

// ---------- art ----------
// "Gilded": every fighter is a medallion drawn by the shared drawFighter in brawl-looks.js. These blocks add what makes
// each class its own: crest(fg,bg) on the enamel (unit radius), arm(...) for a weapon arm, under(f,m) on the floor,
// back(f) behind the medallion, over(f,m) on top. All of it draws with g, the current context.
// top(f,m) draws above both fighters (a mark left on the rival); amb(f,e,m,dt) runs once a frame and feeds the effects
// engine (brawl-fx.js) with whatever the class does continuously. Moments are events pushed by the simulation above.
const P8={
  GOLD:typeof GOLD!=='undefined'?GOLD:'#c9a45c',GOLD_HI:typeof GOLD_HI!=='undefined'?GOLD_HI:'#f0dca4',GOLD_LO:typeof GOLD_LO!=='undefined'?GOLD_LO:'#7a5d2b',
  IVORY:typeof IVORY!=='undefined'?IVORY:'#f3ead6',EDGE:typeof EDGE!=='undefined'?EDGE:'#090b0d',
  CRIMSON:typeof CRIMSON!=='undefined'?CRIMSON:'#8f2732',STEEL:typeof STEEL!=='undefined'?STEEL:'#d7dde2',STEEL_LO:typeof STEEL_LO!=='undefined'?STEEL_LO:'#8b959d',
  WOOD:typeof WOOD!=='undefined'?WOOD:'#6f4d30',LEATHER:typeof LEATHER!=='undefined'?LEATHER:'#3a2a1e',
  FONT:typeof FONT!=='undefined'?FONT:'serif',
  CREAM:'#fbf3df',CRUST:'#c98f4e',FLAME:'255,170,70',
};
const P8_TAU=6.2832;
const p8disc=(x,y,r)=>{g.beginPath();g.arc(x,y,Math.max(.1,r),0,P8_TAU)};
function p8shade(hex,k){
  const m=/^#([0-9a-f]{6})$/i.exec(hex);if(!m)return hex;
  const n=parseInt(m[1],16),f=v=>Math.round(k>=0?v+(255-v)*k:v*(1+k));
  return 'rgb('+f(n>>16)+','+f((n>>8)&255)+','+f(n&255)+')';
}
// a soft round glow; rgb is an "r,g,b" triple
function p8glow(x,y,r,rgb,a){
  r=Math.max(.5,r);a=Math.max(0,Math.min(1,a));
  const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba('+rgb+','+a.toFixed(3)+')');q.addColorStop(1,'rgba('+rgb+',0)');
  g.fillStyle=q;p8disc(x,y,r);g.fill();
}
// stroke the current path as a solid rod: dark edge underneath, the material on top
function p8rod(col,w){g.lineCap='round';g.lineJoin='round';g.strokeStyle=P8.EDGE;g.lineWidth=w+1.6;g.stroke();g.strokeStyle=col;g.lineWidth=w;g.stroke()}
function p8seg(x1,y1,x2,y2,col,w){g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);p8rod(col,w)}
// fill the current path and give it the thin dark edge everything solid has
function p8solid(col){g.fillStyle=col;g.fill();g.strokeStyle=P8.EDGE;g.lineWidth=1;g.lineJoin='round';g.stroke()}
// a small polished sphere
function p8gem(x,y,r,col){
  r=Math.max(.5,r);
  const q=g.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);q.addColorStop(0,p8shade(col,.6));q.addColorStop(.55,col);q.addColorStop(1,p8shade(col,-.45));
  p8disc(x,y,r);p8solid(q);
}
function p8star(x,y,r,col,n){
  n=n||8;g.beginPath();for(let k=0;k<n;k++){const a=k/n*P8_TAU-1.5708,q=k%2?r*.42:r;g.lineTo(x+dcos(a)*q,y+dsin(a)*q)}
  g.closePath();g.fillStyle=col;g.fill();
}
const p8foe=(f,m)=>m&&m.f?m.f[1-f.i]:null;
// additive light from the effects engine, when it is loaded
function p8light(x,y,r,col,a){if(typeof FX!=='undefined'&&FX.glow&&r>0&&a>0)FX.glow(g,x,y,r,col,Math.min(1,a))}
const p8rnd=()=>Math.random()-.5;

LOOKS.chef={
  crest(fg,bg){                                           // a chef's tall hat
    g.fillStyle=fg;
    for(const p of [[-.3,-.3,.26],[0,-.44,.3],[.3,-.3,.26]]){g.beginPath();g.arc(p[0],p[1],p[2],0,P8_TAU);g.fill()}
    g.beginPath();g.rect(-.34,-.3,.68,.74);g.fill();
    g.strokeStyle=bg;g.lineWidth=.06;g.lineCap='round';
    g.beginPath();g.moveTo(-.34,.2);g.lineTo(.34,.2);g.stroke();
    g.lineWidth=.045;g.beginPath();g.moveTo(-.12,-.16);g.lineTo(-.12,.06);g.moveTo(.12,-.16);g.lineTo(.12,.06);g.stroke();
  },
  top(f,m){                                               // cream on the rival's face: drawn above both fighters, so it is never hidden
    const S=f.s,e=p8foe(f,m);
    if(S.blind>0&&e&&e.hp>0&&!e.gone){
      g.fillStyle='rgba(251,243,223,.92)';g.strokeStyle='rgba(120,96,60,.55)';g.lineWidth=.5;
      for(const p of [[0,0,.5],[-.38,-.12,.26],[.34,-.2,.24],[.2,.34,.24],[-.26,.34,.2]]){p8disc(e.x+p[0]*e.r,e.y+p[1]*e.r,p[2]*e.r);g.fill();g.stroke()}
      g.fillStyle='rgba(251,243,223,.95)';p8disc(e.x,e.y,e.r*.46);g.fill();
      g.fillStyle='#c0303f';p8disc(e.x+e.r*.06,e.y-e.r*.08,e.r*.1);g.fill();     // the cherry
    }
  },
  amb(f,e,m,dt){
    const S=f.s;
    if(m.over)return;
    for(const q of S.food)for(let n=FX.due(f.i,'food',q.knife?9:13,dt);n>0;n--){
      if(q.knife)FX.stars(q.x,q.y,1,'#eef2f4',{lo:0,hi:8,size:2.4,life:.22});           // the blade catches the light
      else FX.drops(q.x,q.y,1,P8.CREAM,{lo:8,hi:40,life:.35});                           // cream flies off the pie
    }
    if(S.blind>0&&e.hp>0&&!e.gone)for(let n=FX.due(f.i,'cream',7,dt);n>0;n--)FX.drops(e.x+p8rnd()*e.r*1.3,e.y+e.r*.3,1,P8.CREAM,{dir:1.57,spread:.7,lo:10,hi:50});
  },
  over(f,m){
    const S=f.s;
    for(const q of S.food){
      if(q.knife){                                        // the cleaver, turning end over end
        g.save();g.translate(q.x,q.y);g.rotate(q.rot);
        g.beginPath();g.rect(-9,-1.4,8,2.8);p8solid(P8.WOOD);
        g.beginPath();g.moveTo(-1,-4.6);g.lineTo(9,-4.6);g.lineTo(9,3.4);g.lineTo(-1,3.4);g.closePath();p8solid(P8.STEEL);
        g.fillStyle=P8.EDGE;p8disc(7,-2.6,.8);g.fill();
        g.restore();
      }else{                                              // a cream pie
        p8disc(q.x,q.y,6.6);p8solid(P8.CRUST);
        p8disc(q.x,q.y,4.9);g.fillStyle=P8.CREAM;g.fill();
        p8disc(q.x,q.y,1.5);g.fillStyle='#c0303f';g.fill();
      }
    }
  }};

LOOKS.smith={
  amb(f,e,m,dt){                                          // a fresh plate glows and sheds sparks; cold plates glint
    const S=f.s,max=S.max||2;
    if(m.over||f.gone)return;
    if(S.hot>0)for(let n=FX.due(f.i,'hot',24,dt);n>0;n--){const a=Math.random()*P8_TAU;FX.embers(f.x+dcos(a)*(f.r+4),f.y+dsin(a)*(f.r+4),1,'#ffb347',{life:.5})}
    for(let n=FX.due(f.i,'plate',.8*(S.plates||0),dt);n>0;n--){
      const a=-1.5708+((Math.random()*(S.plates||1))|0)*P8_TAU/max+p8rnd()*.6;
      FX.stars(f.x+dcos(a)*(f.r+5),f.y+dsin(a)*(f.r+5),1,'#eef2f4',{lo:0,hi:5,size:3,life:.3});
    }
  },
  crest(fg){                                              // an anvil
    g.lineJoin='round';g.fillStyle=fg;
    g.beginPath();g.moveTo(-.72,-.3);g.lineTo(-.3,-.36);g.lineTo(.54,-.36);g.lineTo(.54,-.1);g.lineTo(.22,-.06);g.lineTo(.16,.2);
    g.lineTo(.42,.34);g.lineTo(.42,.52);g.lineTo(-.38,.52);g.lineTo(-.38,.34);g.lineTo(-.12,.2);g.lineTo(-.18,-.06);g.lineTo(-.42,-.1);g.closePath();g.fill();
  },
  arm(f,A,x1,y1,x2,y2,an){                                // the hammer: a wooden haft and a block of a head
    p8seg(x1,y1,x2,y2,P8.WOOD,2.6);
    g.save();g.translate(x2,y2);g.rotate(an);
    const q=g.createLinearGradient(0,-9,0,9);q.addColorStop(0,'#eef2f4');q.addColorStop(.5,P8.STEEL_LO);q.addColorStop(1,'#4a5158');
    g.beginPath();g.rect(-5,-9.5,10,19);p8solid(q);
    g.fillStyle=P8.GOLD;g.fillRect(-1.2,-9.5,2.4,19);
    g.restore();
  },
  back(f){                                                // the plates it has forged, riveted round the ring
    const S=f.s,n=S.plates||0,max=S.max||2,R=f.r+4;
    if(S.hot>0){p8glow(f.x,f.y,f.r+12,'255,190,110',.5*Math.min(1,S.hot/.35));p8light(f.x,f.y,f.r*2,'#ff9a3a',.55*Math.min(1,S.hot/.35))}
    g.lineCap='butt';
    for(let k=0;k<n;k++){
      const a=-1.5708+k*P8_TAU/max,w=Math.min(1.1,P8_TAU/max*.42);
      g.beginPath();g.arc(f.x,f.y,R,a-w,a+w);g.strokeStyle=P8.EDGE;g.lineWidth=8;g.stroke();
      g.strokeStyle=P8.STEEL_LO;g.lineWidth=5.8;g.stroke();
      g.beginPath();g.arc(f.x,f.y,R+1.4,a-w+.05,a+w-.05);g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=1;g.stroke();
      g.fillStyle=P8.GOLD;for(const s of [-1,1]){p8disc(f.x+dcos(a+s*w*.7)*R,f.y+dsin(a+s*w*.7)*R,1.1);g.fill()}
    }
  }};

LOOKS.fisher={
  amb(f,e,m,dt){
    const S=f.s,fl=S.fl;
    if(m.over||!fl)return;
    if(S.tangle>0){                                       // the catch thrashes: spray, and the line glitters
      if(e.gone)return;
      for(let n=FX.due(f.i,'thrash',9,dt);n>0;n--)FX.drops(e.x+p8rnd()*e.r*1.6,e.y+p8rnd()*e.r*1.6,1,'#9fd8e6',{lo:20,hi:80,life:.35});
      for(let n=FX.due(f.i,'taut',6,dt);n>0;n--){const t=Math.random();FX.stars(f.x+(e.x-f.x)*t,f.y+(e.y-f.y)*t,1,'#fbf3df',{lo:0,hi:6,size:2.2,life:.25})}
    }else if(fl.out){                                     // the float in flight throws drops
      for(let n=FX.due(f.i,'cast',12,dt);n>0;n--)FX.drops(fl.x,fl.y,1,'#9fd8e6',{lo:8,hi:40,life:.3});
    }else{                                                // the float sits and bobs: ripples, and a glint along the waiting line
      for(let n=FX.due(f.i,'bob',1.4,dt);n>0;n--)FX.wave(fl.x,fl.y,2,11,.7,'#bfe9f2',1);
      for(let n=FX.due(f.i,'wait',2.5,dt);n>0;n--){const t=Math.random();FX.stars(f.x+(fl.x-f.x)*t,f.y+(fl.y-f.y)*t,1,'#fbf3df',{lo:0,hi:4,size:1.8,life:.25})}
    }
  },
  crest(fg,bg){                                           // a fish
    g.fillStyle=fg;
    g.beginPath();g.ellipse(-.1,0,.5,.28,0,0,P8_TAU);g.fill();
    g.beginPath();g.moveTo(.3,0);g.lineTo(.7,-.32);g.lineTo(.6,0);g.lineTo(.7,.32);g.closePath();g.fill();
    g.beginPath();g.moveTo(-.16,-.24);g.lineTo(.08,-.48);g.lineTo(.14,-.22);g.closePath();g.fill();
    g.fillStyle=bg;g.beginPath();g.arc(-.36,-.06,.055,0,P8_TAU);g.fill();
    g.strokeStyle=bg;g.lineWidth=.045;g.beginPath();g.arc(-.34,0,.2,-.9,.9);g.stroke();
  },
  over(f,m){
    const S=f.s,fl=S.fl,a=fl?datan2(fl.y-f.y,fl.x-f.x):f.aim,c=dcos(a),s=dsin(a);
    const tx=f.x+c*(f.r+11),ty=f.y+s*(f.r+11);
    p8seg(f.x+c*(f.r-2),f.y+s*(f.r-2),tx,ty,'#b98a54',1.6);                           // the rod
    if(!fl)return;
    g.strokeStyle=S.tangle>0?'rgba(251,243,223,.95)':'rgba(251,243,223,.6)';g.lineWidth=S.tangle>0?1.1:.7;g.lineCap='round';
    g.beginPath();g.moveTo(tx,ty);g.lineTo(fl.x,fl.y);g.stroke();
    if(!(S.tangle>0)){                                    // the float: red over white (hooked, the line runs straight to the catch and nothing circles it)
      p8gem(fl.x,fl.y,4,'#f3ead6');
      g.beginPath();g.arc(fl.x,fl.y,4,Math.PI,P8_TAU);g.closePath();g.fillStyle='#c0303f';g.fill();g.strokeStyle=P8.EDGE;g.lineWidth=.8;g.stroke();
      p8seg(fl.x,fl.y-4,fl.x,fl.y-7.5,P8.IVORY,.9);
    }
  }};

function p8now(){return typeof NOW!=='undefined'&&Number.isFinite(NOW)?NOW:0}




LOOKS.bomb={
  amb(f,e,m,dt){                                          // the fuse spits and smokes; near the end the whole thing seethes
    const S=f.s;
    if(m.over||f.gone)return;
    const p=Math.max(0,Math.min(1,S.fuse/S.full)),a=-1.5708+P8_TAU*p,x=f.x+dcos(a)*(f.r+3),y=f.y+dsin(a)*(f.r+3);
    for(let n=FX.due(f.i,'fuse',14+16*(1-p),dt);n>0;n--)FX.sparks(x,y,1,Math.random()<.4?'#ffffff':'#ffd27a',{lo:20,hi:95,life:.22,size:1,grav:90});
    for(let n=FX.due(f.i,'fsmoke',2.5,dt);n>0;n--)FX.smoke(x,y,1,'#5a544c',{lo:4,hi:14,life:.6,size:2.6});
    if(S.fuse<.8)for(let n=FX.due(f.i,'seethe',14,dt);n>0;n--){const b=Math.random()*P8_TAU;FX.embers(f.x+dcos(b)*f.r,f.y+dsin(b)*f.r,1,'#ff5a2a',{life:.45})}
  },
  crest(fg,bg){                                           // a round bomb, fuse lit
    g.fillStyle=fg;g.strokeStyle=fg;g.lineCap='round';
    g.beginPath();g.arc(-.06,.14,.46,0,P8_TAU);g.fill();
    g.save();g.translate(.24,-.28);g.rotate(.7);g.fillRect(-.12,-.1,.24,.2);g.restore();
    g.lineWidth=.06;g.beginPath();g.moveTo(.3,-.36);g.quadraticCurveTo(.36,-.6,.56,-.58);g.stroke();
    g.fillStyle='#ffb347';g.beginPath();
    for(let k=0;k<8;k++){const a=k/8*P8_TAU,q=k%2?.06:.15;g.lineTo(.6+dcos(a)*q,-.6+dsin(a)*q)}
    g.closePath();g.fill();
    g.strokeStyle=bg;g.lineWidth=.06;g.beginPath();g.arc(-.06,.14,.3,3.4,4.3);g.stroke();
  },
  under(f){                                               // how far the blast will reach
    const S=f.s,p=1-Math.max(0,Math.min(1,S.fuse/S.full));
    if(p<.55)return;
    p8light(f.x,f.y,f.r*(1.7+.3*dsin(p8now()*30)),'#ff4a2a',.7*(p-.55)/.45);          // it glows hotter as the fuse runs out
    g.strokeStyle='rgba(255,179,71,'+(.15+.5*(p-.55)/.45).toFixed(3)+')';g.lineWidth=1;g.setLineDash([4,5]);p8disc(f.x,f.y,S.rad);g.stroke();g.setLineDash([]);
  },
  over(f){                                                // the fuse burning round the rim, and the count
    const S=f.s,p=Math.max(0,Math.min(1,S.fuse/S.full)),R=f.r+3,a0=-1.5708,a1=a0+P8_TAU*p;
    if(p>.01){
      g.lineCap='round';g.beginPath();g.arc(f.x,f.y,R,a0,a1);g.strokeStyle=P8.EDGE;g.lineWidth=3;g.stroke();g.strokeStyle='#d8c49a';g.lineWidth=1.4;g.stroke();
    }
    const sx=f.x+dcos(a1)*R,sy=f.y+dsin(a1)*R,k=3.2+dsin(p8now()*40)*1.2;
    p8glow(sx,sy,9,P8.FLAME,.7);p8star(sx,sy,k,'#ffe2a0',8);
    const nx=f.x+f.r*.78,ny=f.y-f.r*.78;
    p8disc(nx,ny,5.4);p8solid(S.fuse<1?'#b3313f':'#1c1e21');
    g.strokeStyle=P8.GOLD;g.lineWidth=.8;p8disc(nx,ny,5.4);g.stroke();
    g.fillStyle=P8.IVORY;g.textAlign='center';g.textBaseline='middle';g.font='700 7px '+P8.FONT;
    g.fillText(String(Math.max(1,Math.ceil(S.fuse))),nx,ny+.4);
  }};


LOOKS.mime={
  amb(f,e,m,dt){                                          // now and then a pane catches the light
    if(m.over)return;
    for(const w of f.s.w)for(let n=FX.due(f.i,'pane',1.6,dt);n>0;n--){const t=Math.random();FX.stars(w.x1+(w.x2-w.x1)*t,w.y1+(w.y2-w.y1)*t,1,'#e6eeff',{lo:0,hi:5,size:2.2,life:.3})}
  },
  crest(fg,bg){                                           // a white face under a black beret
    g.fillStyle=fg;g.beginPath();g.ellipse(0,.08,.44,.54,0,0,P8_TAU);g.fill();
    g.fillStyle='#0b0d10';g.beginPath();g.ellipse(.03,-.46,.5,.17,-.12,0,P8_TAU);g.fill();
    g.beginPath();g.arc(.06,-.66,.06,0,P8_TAU);g.fill();
    g.fillStyle=bg;for(const s of [-1,1]){g.beginPath();g.ellipse(s*.17,0,.055,.12,0,0,P8_TAU);g.fill()}
    g.fillStyle='#b3313f';for(const s of [-1,1]){g.beginPath();g.arc(s*.27,.24,.06,0,P8_TAU);g.fill()}
    g.strokeStyle='#0b0d10';g.lineWidth=.05;g.lineCap='round';g.beginPath();g.arc(0,.24,.15,.35,2.79);g.stroke();
  },
  // The walls: panes of glass standing on the floor. Thin, but there to be seen: a foot on the floor, a pale sheet rising
  // from it, a bar of light crossing it. A pane catches the light as it goes up, as the rival comes at it, and when it is
  // struck, so the rival is never turned back by something that was not there (Build 117).
  under(f,m){
    const al=g.globalAlpha,t=p8now(),e=p8foe(f,m),H=7;
    g.lineCap='round';
    for(const w of f.s.w){
      const hit=w.flash>0?Math.min(1,w.flash/.3):0,fade=Math.max(0,Math.min(1,(6-w.t)/.6,w.t/.15+.2));
      let near=0;
      if(e&&e.hp>0&&!e.gone){const d=distPS(e.x,e.y,w.x1,w.y1,w.x2,w.y2)-e.r;near=Math.max(0,Math.min(1,1-d/55))}
      const up=Math.max(hit,near,Math.max(0,1-w.t/.35)),dx=w.x2-w.x1,dy=w.y2-w.y1;
      g.globalAlpha=al*fade*(.1+.2*up);g.fillStyle='#cfe0ff';                      // the sheet
      g.beginPath();g.moveTo(w.x1,w.y1);g.lineTo(w.x2,w.y2);g.lineTo(w.x2,w.y2-H);g.lineTo(w.x1,w.y1-H);g.closePath();g.fill();
      const u=((t*.4+w.x1*.071+w.y1*.033)%1.4+1.4)%1.4-.2,u0=Math.max(0,u-.07),u1=Math.min(1,u+.07);
      if(u1>u0){                                                                     // the bar of light crossing it
        g.globalAlpha=al*fade*(.3+.4*up);g.fillStyle='#ffffff';
        g.beginPath();g.moveTo(w.x1+dx*u0,w.y1+dy*u0);g.lineTo(w.x1+dx*u1,w.y1+dy*u1);g.lineTo(w.x1+dx*Math.min(1,u1+.05),w.y1+dy*Math.min(1,u1+.05)-H);g.lineTo(w.x1+dx*Math.min(1,u0+.05),w.y1+dy*Math.min(1,u0+.05)-H);g.closePath();g.fill();
      }
      g.globalAlpha=al*fade*.45;g.strokeStyle='#05070a';g.lineWidth=3.2;g.beginPath();g.moveTo(w.x1+.5,w.y1+1.1);g.lineTo(w.x2+.5,w.y2+1.1);g.stroke();      // its foot, dark against the floor
      g.globalAlpha=al*fade*(.6+.4*up);g.strokeStyle='#bcd0f5';g.lineWidth=2.2;g.beginPath();g.moveTo(w.x1,w.y1);g.lineTo(w.x2,w.y2);g.stroke();
      g.globalAlpha=al*fade*(.55+.45*up);g.strokeStyle='#ffffff';g.lineWidth=.8+1.8*hit;g.beginPath();g.moveTo(w.x1,w.y1);g.lineTo(w.x2,w.y2);g.stroke();
      g.globalAlpha=al*fade*(.35+.45*up);g.lineWidth=.7;g.beginPath();g.moveTo(w.x1,w.y1-H);g.lineTo(w.x2,w.y2-H);g.stroke();                                // and its top edge
    }
    g.globalAlpha=al;
  },
  over(f){                                                // white gloves, pressed flat against nothing
    for(const s of [-1,1]){
      const a=f.aim+s*.55,x=f.x+dcos(a)*(f.r+4),y=f.y+dsin(a)*(f.r+4);
      p8disc(x,y,3.2);p8solid(P8.IVORY);
    }
  }};

// ---------- standing down (Build 117) ----------
// rest(f,m,won,t,first): the page calls it every step once a fight is decided (coast in brawl-app.js), for both fighters.
// The rules have stopped by then, so whatever a class was in the middle of would stay frozen. Each of these puts away what
// its class keeps: what was aimed at the rival goes, what is in flight flies on, and the winner is left as itself. They
// only touch the class's own state (f.s) and its aim, never a result, and can be called any number of times.
LOOKS.chef.rest=function(f,m,won){                          // the cream is off the rival's face at once; a cleaver or a pie in the air flies on to the wall
  const S=f.s,Q=S.food;
  S.blind=0;S.blindT=0;
  if(!won){Q.length=0;return}
  for(let i=Q.length-1;i>=0;i--){
    const q=Q[i];
    q.x+=q.vx*DT;q.y+=q.vy*DT;q.t+=DT;if(q.knife)q.rot+=20*DT;
    if(q.x<-8||q.x>AW+8||q.y<-8||q.y>AW+8)Q.splice(i,1);
  }
};
LOOKS.smith.rest=function(f){if(f.s.hot>0)f.s.hot-=DT};     // the plates are its own and stay; the glow of the last one forged cools as it would have
LOOKS.fisher.rest=function(f,m,won){                        // the tangle is off the rival at once, and the line is reeled in
  const S=f.s,fl=S.fl;
  S.tangle=0;
  if(!fl)return;
  if(!won){S.fl=null;return}
  fl.out=0;
  const dx=fl.x-f.x,dy=fl.y-f.y,d=dhyp(dx,dy)||1,reach=f.r+17;
  if(d<=reach+1){if(typeof f.aim==='number')f.aim=datan2(dy,dx);S.fl=null;return}      // in: the rod is left pointing where the float came from, and the page turns it to the way it is going
  const go=Math.min(d-reach,520*DT);
  fl.x-=dx/d*go;fl.y-=dy/d*go;
};
LOOKS.bomb.rest=function(f){const S=f.s;if(S.fuse<S.full)S.fuse=Math.min(S.full,S.fuse+S.full*DT/.45)};      // nothing left to blow up: the fuse is as it was before it was lit
LOOKS.mime.rest=function(f,m,won){                          // the walls were never there
  const W=f.s.w;
  if(!won){W.length=0;return}
  for(let i=W.length-1;i>=0;i--){
    const w=W[i];
    if(w.flash>0)w.flash-=DT;
    if(w.t<5.4)w.t=6-.6*Math.min(1,w.t/.15+.2);            // as faint as it is now, on its way out
    w.t+=DT;if(w.t>6)W.splice(i,1);
  }
};
