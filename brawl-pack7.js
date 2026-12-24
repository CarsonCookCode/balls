// Seventh pack of fighter classes for Duel King: elements and nature. Same layout as brawl-pack2.js: the first half is pure
// simulation (it loads in Node with only brawl-sim.js before it), the second half is drawing and only runs when the page
// asks for it. Every top-level name here starts with p7/P7 so it cannot clash with the other files.

// ---------- simulation ----------
// dmg is each class's single damage dial; f.sig (0-3) is the level of its signature upgrade.
FIGHTERS.tornado  ={name:'Tornado',    color:'#8fb4c9',hp:100,speed:185,spin:0,  dmg:27.66,long:0.053,long3:0.087,cd:2.4,arms:[],desc:'Its wind catches the rival, swings them round and hurls them at a wall.',sig:['Bigger funnel','Catches from further away, and more often'],sfx:{hit:'thump',shot:'whoosh'}};
FIGHTERS.cactus   ={name:'Cactus',     color:'#5fae5a',hp:100,speed:160,spin:0,  dmg:6.64,long:0.023,long3:0.062,cd:.5, arms:[],desc:'Any bump or hit sends needles flying in all directions.',sig:['More needles','More needles in every burst'],sfx:{hit:'tick',shot:'loose'}};
FIGHTERS.tide     ={name:'Tide',       color:'#3f8fd1',hp:100,speed:165,spin:0,  dmg:31.43,long:0.05,long3:0.075,cd:3.2,arms:[],desc:'Sends a wave across the arena that slams the rival into the far wall.',sig:['Spring tide','Waves come more often'],sfx:{hit:'thump',shot:'whoosh'}};
ROSTER.push('tornado','cactus','tide');

const p7clamp=(v,r)=>Math.min(AW-r,Math.max(r,v));

// Tornado: when the rival strays close the wind reaches out and takes hold of it. Nothing is snapped into place (Build
// 117; the owner: movement must be "smooth and physically believable"): the rival is drawn onto the funnel's edge a
// little more each step as the wind's grip grows (S.g, 0 to 1), it is swung the way it was already passing, faster and
// faster (S.wv), and it is let go along the way it is moving, as anything whirled round is, with a real push. From
// there it flies as any struck ball does. The wall it meets does the damage, and a longer flight means a harder landing.
// The Tornado's own body is never moved by any of this.
const P7_ARM=20;          // how far from the Tornado's side the wind holds its catch: the arm of wind between them is what a viewer sees holding it
BEHAVE.tornado={
  init(f){f.s.t=1.2;f.s.hold=0;f.s.a=0;f.s.w=9;f.s.wv=0;f.s.g=0;f.s.fl=null},
  tick(f,e,m,rage){
    const D=FIGHTERS.tornado,S=f.s;
    if(S.fl){                                              // the rival has been thrown: this only watches for the wall it lands on
      const q=S.fl;q.t-=DT;
      if(e.gone||q.t<=0)S.fl=null;
      else{
        const lo=e.r+.5,hi=AW-e.r-.5;
        const wall=(e.x<=lo&&q.vx<-40)||(e.x>=hi&&q.vx>40)||(e.y<=lo&&q.vy<-40)||(e.y>=hi&&q.vy>40);      // it is at a wall it was flying into
        q.d+=dhyp(e.x-q.x,e.y-q.y);q.x=e.x;q.y=e.y;
        if(wall){
          S.fl=null;
          m.events.push({k:'burst',x:e.x,y:e.y,n:12,i:f.i});
          m.events.push({k:'fx',n:'squash',i:e.i,dir:datan2(q.vy,q.vx),r:.18});
          m.events.push({k:'fx',n:'shake',r:2+2.5*Math.min(1,q.d/105)});
          m.hurt(e,D.dmg*(.7+.75*Math.min(1,q.d/105))*f.dmgMul*rage,f);      // (most landings are short now: it is swung into the nearest wall)
        }else{q.vx=e.vx+e.kx;q.vy=e.vy+e.ky}
      }
    }
    if(S.hold>0){
      S.hold-=DT;
      if(e.gone){S.hold=0;S.g=0;S.t=1;return}              // it slipped away: wait a moment before trying again
      if(S.g<1)S.g=Math.min(1,S.g+DT/.3);                  // the wind takes hold over a third of a second
      S.wv+=(S.w-S.wv)*.09;S.a+=S.wv*DT;
      const rad=f.r+e.r+P7_ARM,c=dcos(S.a),s=dsin(S.a),dir=S.w>0?1:-1,k=S.g*S.g;
      // drawn onto the funnel's edge: gently at first, held fast once the grip is full. Where a wall cuts the edge off it
      // is not squeezed between the Tornado and the wall: it is let go there, into the wall it was being swung at
      const ox=f.x+c*rad,oy=f.y+s*rad,cx=p7clamp(ox,e.r),cy=p7clamp(oy,e.r),out=Math.abs(ox-cx)+Math.abs(oy-cy);
      if(!(out>0)||dhyp(cx-f.x,cy-f.y)>=f.r+e.r+2){e.x=p7clamp(e.x+(cx-e.x)*k,e.r);e.y=p7clamp(e.y+(cy-e.y)*k,e.r)}
      if(S.g>=1){e.vx=-s*e.speed*dir;e.vy=c*e.speed*dir}
      e.p7held=m.t;
      e.cd=Math.max(e.cd,.12);e.xcd=Math.max(e.xcd,.12);   // too dizzy to strike while it is whirled
      if(S.hold<=0||(S.g>=1&&out>1.5)){                    // let go: it flies off the way it was being swung
        S.hold=0;
        const tx=-s*dir,ty=c*dir;
        e.vx=tx*e.speed;e.vy=ty*e.speed;e.kx=e.ky=0;
        m.push(e,tx*300,ty*300);
        S.fl={t:.9,d:0,x:e.x,y:e.y,vx:e.vx+e.kx,vy:e.vy+e.ky};
        S.g=0;S.wv=0;
        S.t=Math.max(1.3,D.cd/(1+.2*f.sig)/f.spdMul);       // the wait starts now, and has a floor, so speed cannot make one endless whirl
        m.events.push({k:'shot',x:f.x,y:f.y,i:f.i});
      }
      return;
    }
    S.t-=DT;
    if(S.t<=0&&!e.gone&&!(m.t-(f.p7held||-9)<.3)&&gap(e,f)<f.r+e.r+52+14*f.sig){
      const rx=e.x-f.x,ry=e.y-f.y,d2=rx*rx+ry*ry||1,cr=rx*(e.vy+e.ky-f.vy-f.ky)-ry*(e.vx+e.kx-f.vx-f.kx);
      S.hold=.9;S.g=0;S.a=datan2(ry,rx);
      S.w=(cr<0?-1:1)*9;S.wv=Math.max(-9,Math.min(9,cr/d2));      // swung the way it was already passing, starting at the pace it was passing at
      e.p7held=m.t;                                        // marked at once, so two Tornadoes cannot catch each other in the same step
      m.events.push({k:'pull',x:f.x,y:f.y,i:f.i});
    }
  }};



// Cactus: a prickly body, and a burst of needles every time something lands a hit on it. Up close a needle or two is
// sure to find the attacker; from across the arena most of them miss.
BEHAVE.cactus={
  init(f){f.s.cd=0;f.s.needles=[]},
  hurt(f,src,dmg,m){BEHAVE.cactus.burst(f,m)},
  bounce(f,m){BEHAVE.cactus.burst(f,m)},                  // any bump sets it off: a wall,
  bump(f,e,m){BEHAVE.cactus.burst(f,m)},                  // or its rival
  burst(f,m){
    const S=f.s;
    if(S.cd>0)return;
    S.cd=Math.max(.4,.5/f.spdMul);
    const n=8+3*f.sig,a0=m.rnd()*6.2832;
    for(let k=0;k<n;k++){const a=a0+k*6.2832/n;S.needles.push({x:f.x+dcos(a)*f.r,y:f.y+dsin(a)*f.r,vx:dcos(a)*290,vy:dsin(a)*290})}
    m.events.push({k:'shot',x:f.x,y:f.y,i:f.i});
    m.events.push({k:'fx',n:'wave',x:f.x,y:f.y,r0:f.r,r:f.r+18,col:'#e6edc4',w:1.8,life:.22,i:f.i});                  // the burst
    m.events.push({k:'fx',n:'sparks',x:f.x,y:f.y,num:6,col:'#eef2cf',lo:120,hi:230,life:.15,size:.9,jit:f.r,i:f.i});
  },
  tick(f,e,m,rage){
    const D=FIGHTERS.cactus,S=f.s,Q=S.needles;
    if(S.cd>0)S.cd-=DT;
    for(let i=Q.length-1;i>=0;i--){
      const q=Q[i];
      q.x+=q.vx*DT;q.y+=q.vy*DT;
      if(!e.gone&&dhyp(q.x-e.x,q.y-e.y)<e.r+2){m.events.push({k:'fx',n:'shards',x:q.x,y:q.y,num:2,col:'#eef2cf',lo:40,hi:110,size:1.6,i:f.i});m.hurt(e,D.dmg*f.dmgMul*rage,f);Q.splice(i,1);continue}
      if(q.x<0||q.x>AW||q.y<0||q.y>AW){m.events.push({k:'fx',n:'sparks',x:p7clamp(q.x,0),y:p7clamp(q.y,0),num:2,col:'#eef2cf',lo:30,hi:90,life:.18,size:1,i:f.i});Q.splice(i,1)}   // a needle sticks in the wall
    }
  },
  touch:()=>FIGHTERS.cactus.dmg*.6};

// Tide: a wave crosses the arena from one wall to the opposite one. Whatever it catches is carried to the far wall;
// the rival is hurt there, more the further it was carried. The Tide rides along unharmed.
BEHAVE.tide={
  init(f){f.s.t=1.6;f.s.w=null},
  tick(f,e,m,rage){
    const D=FIGHTERS.tide,S=f.s;
    S.t-=DT;
    if(!S.w){
      if(S.t<=0){
        S.t=D.cd/(1+.25*f.sig)/f.spdMul;
        S.w={dir:(m.rnd()*4)|0,p:0,from:[-1,-1],done:[0,0]};
        m.events.push({k:'shot',x:f.x,y:f.y,i:f.i});
        {const d=S.w.dir,h=d<2,z=d%2===0?0:AW;                 // the wall the water rises from
          m.events.push({k:'fx',n:'line',x:h?z:0,y:h?0:z,x2:h?z:AW,y2:h?AW:z,col:'#bfe4ff',w:7,life:.45,i:f.i});
          m.events.push({k:'fx',n:'wave',x:f.x,y:f.y,r0:f.r,r:f.r+22,col:'#bfe4ff',w:2.4,life:.3,i:f.i})}
      }
      return;
    }
    const w=S.w,horiz=w.dir<2,fwd=w.dir%2===0;
    w.p+=300*DT;
    for(const b of [f,e]){
      if(w.done[b.i]||b.gone)continue;
      const lim=AW-b.r;
      let c=horiz?b.x:b.y;
      if(!fwd)c=AW-c;                                      // measure from the wall the wave left
      if(c>w.p)continue;                                   // the wave has not reached it yet
      if(w.from[b.i]<0){w.from[b.i]=c;m.events.push({k:'fx',n:'splash',x:b.x,y:b.y,num:b===e?9:4,col:'#bfe4ff',i:f.i})}        // the wave picks it up
      c=Math.min(w.p,lim);
      if(horiz)b.x=fwd?c:AW-c;else b.y=fwd?c:AW-c;
      if(c>=lim-.01){
        w.done[b.i]=1;
        if(b===e){
          const far=Math.max(0,lim-w.from[b.i])/AW;
          m.events.push({k:'burst',x:e.x,y:e.y,n:10,col:'#bfe4ff',i:f.i});
          m.events.push({k:'fx',n:'splash',x:e.x,y:e.y,num:14,col:'#dff1ff',i:f.i});                                 // dashed against the far wall
          m.events.push({k:'fx',n:'wave',x:e.x,y:e.y,r0:e.r*.6,r:e.r+28,col:'#bfe4ff',w:3,fill:.3,life:.32,i:f.i});
          m.events.push({k:'fx',n:'squash',i:e.i,dir:horiz?0:1.5708,r:.18});
          m.events.push({k:'fx',n:'shake',r:2+3*far});
          m.hurt(e,D.dmg*(.5+.6*far)*f.dmgMul*rage,f);
        }
      }
    }
    if(!w.fxEnd&&w.p>=AW){                                 // the wave breaks on the far wall (fxEnd is only for show)
      w.fxEnd=1;const z=fwd?AW:0;
      for(const u of [.2,.5,.8])m.events.push({k:'fx',n:'splash',x:horiz?z:u*AW,y:horiz?u*AW:z,num:7,col:'#dff1ff',i:f.i});
    }
    if(w.p>AW+40)S.w=null;
  }};





// ---------- art ----------
// Gilded medallions, as in brawl-looks.js: crest(fg,bg) draws the emblem with the enamel field at radius 1; under/back/over
// draw in arena units with g, the current context. The floor is dark stone, so effects are pale ice, warm sand and soft light.
const P7={
  GOLD:typeof GOLD!=='undefined'?GOLD:'#c9a45c',GOLD_HI:typeof GOLD_HI!=='undefined'?GOLD_HI:'#f0dca4',
  IVORY:typeof IVORY!=='undefined'?IVORY:'#f3ead6',EDGE:typeof EDGE!=='undefined'?EDGE:'#090b0d',
  ICE:'#cfeefb',ICE_LO:'#7fb6d2',SAND:'214,176,106',SPORE:'150,205,100',
};
const P7_TAU=6.2832;
const p7r=()=>Math.random()-.5;                             // for the continuous effects only: never for the fight itself
const p7now=()=>typeof NOW==='number'?NOW:0;
const p7disc=(x,y,r)=>{g.beginPath();g.arc(x,y,Math.max(.1,r),0,P7_TAU)};

// Wind on a ball: three bands that run across its face and round behind it, one after another, so the ball reads as
// something turning in a wind. They lie inside the ball's own outline (nothing circles it). dir: which way they run.
function p7bands(x,y,r,t,a,dir){
  if(!(a>.01))return;
  const al=g.globalAlpha;
  g.lineCap='round';
  for(let k=0;k<3;k++){
    const oy=r*(-.46+.4*k),w=Math.sqrt(Math.max(.01,r*r-oy*oy))*.97;
    let ph=(t*6.5+k*2.2)%P7_TAU;if(ph<0)ph+=P7_TAU;         // where the band's head is on its way round; only the near half is seen
    let a0=ph-1.5,a1=ph;if(a0<0)a0=0;if(a1>Math.PI)a1=Math.PI;
    if(a1-a0<.05)continue;
    if(dir<0){const q=Math.PI-a1;a1=Math.PI-a0;a0=q}
    const edge=Math.min(1,(a1-a0)/.5);                      // it thins as it comes round the edge and as it leaves
    g.globalAlpha=al*a*.35*edge;g.strokeStyle='#0b1418';g.lineWidth=3.2-k*.3;g.beginPath();g.ellipse(x+.3,y+oy+.6,w,w*.24,0,a0,a1);g.stroke();
    g.globalAlpha=al*a*(.9-k*.12)*edge;g.strokeStyle='#f2f9fd';g.lineWidth=2.2-k*.25;g.beginPath();g.ellipse(x,y+oy,w,w*.24,0,a0,a1);g.stroke();
  }
  g.globalAlpha=al;
}
LOOKS.tornado={
  crest(fg){                                              // a funnel: bands that narrow towards the ground
    g.strokeStyle=fg;g.lineCap='round';
    const rows=[[-.5,.62,.14],[-.24,.47,.13],[.0,.33,.12],[.22,.21,.1],[.42,.11,.09]];
    rows.forEach((r,k)=>{const ox=(k%2?.07:-.05)+k*.03;g.lineWidth=r[2];g.beginPath();g.moveTo(ox-r[1],r[0]);g.quadraticCurveTo(ox,r[0]+.1,ox+r[1],r[0]);g.stroke()});
    g.beginPath();g.arc(.2,.61,.05,0,P7_TAU);g.fill();
  },
  under(f,m){                                             // the wind that has hold of the rival: an arm of the funnel, reaching from the Tornado to its catch
    const S=f.s,e=m&&m.f[1-f.i];
    if(!e||e.hp<=0||e.gone||!(S.g>0))return;
    const dx=e.x-f.x,dy=e.y-f.y,d=Math.sqrt(dx*dx+dy*dy)||1,ux=dx/d,uy=dy/d,px=-uy,py=ux,dir=S.w>0?1:-1;
    const reach=Math.min(1,S.g*1.8),x0=f.x+ux*f.r*.5,y0=f.y+uy*f.r*.5,x1=x0+(e.x-x0)*reach,y1=y0+(e.y-y0)*reach;
    const bow=-dir*9*S.g,mx=(x0+x1)/2+px*bow,my=(y0+y1)/2+py*bow,w0=f.r*.62,w1=e.r*(.4+.5*reach),wm=(w0+w1)/2,al=g.globalAlpha,a=Math.min(1,S.g*2.5);
    g.globalAlpha=al*.46*a;g.fillStyle='#d5e6ef';
    g.beginPath();g.moveTo(x0+px*w0,y0+py*w0);g.quadraticCurveTo(mx+px*wm,my+py*wm,x1+px*w1,y1+py*w1);
    g.lineTo(x1-px*w1,y1-py*w1);g.quadraticCurveTo(mx-px*wm,my-py*wm,x0-px*w0,y0-py*w0);g.closePath();g.fill();
    g.strokeStyle='#eef6fb';g.lineCap='round';
    for(let k=-1;k<=1;k++){                                 // the currents in it: one down the middle, one along each side
      const q=k*.8;
      g.globalAlpha=al*(k?.75:.95)*a;g.lineWidth=k?1.3:2;
      g.beginPath();g.moveTo(x0+px*w0*q,y0+py*w0*q);g.quadraticCurveTo(mx+px*wm*q,my+py*wm*q,x1+px*w1*q,y1+py*w1*q);g.stroke();
    }
    g.globalAlpha=al;
  },
  over(f){p7bands(f.x,f.y,f.r,p7now(),.85,1)},            // its own wind, on the ball itself
  top(f,m){                                               // and on the rival it has hold of, running the way it is swung
    const S=f.s,e=m&&m.f[1-f.i];
    if(!e||e.hp<=0||e.gone||!(S.g>0))return;
    p7bands(e.x,e.y,e.r,p7now()*1.5,S.g,S.w>0?1:-1);
  }};



LOOKS.cactus={
  crest(fg,bg){                                           // a saguaro
    g.strokeStyle=fg;g.lineCap='round';g.lineJoin='round';
    g.lineWidth=.27;g.beginPath();g.moveTo(0,.6);g.lineTo(0,-.5);g.stroke();
    g.lineWidth=.19;g.beginPath();g.moveTo(-.42,-.24);g.lineTo(-.42,.1);g.lineTo(-.08,.1);g.moveTo(.42,-.4);g.lineTo(.42,-.06);g.lineTo(.08,-.06);g.stroke();
    g.fillStyle=bg;for(const y of [-.36,-.06,.24]){g.beginPath();g.arc(0,y,.035,0,P7_TAU);g.fill()}
  },
  back(f){                                                // spines all round the ring
    g.lineCap='round';g.strokeStyle=P7.EDGE;g.lineWidth=1.7;g.beginPath();
    for(let k=0;k<14;k++){const a=k/14*P7_TAU+.2,c=dcos(a),s=dsin(a);g.moveTo(f.x+c*(f.r-1),f.y+s*(f.r-1));g.lineTo(f.x+c*(f.r+5),f.y+s*(f.r+5))}
    g.stroke();g.strokeStyle='#e6edc4';g.lineWidth=.8;g.stroke();
  },
  over(f){                                                // needles in flight
    g.lineCap='round';
    for(const pass of [0,1]){
      g.strokeStyle=pass?'#eef2cf':P7.EDGE;g.lineWidth=pass?.9:2;g.beginPath();
      for(const q of f.s.needles){g.moveTo(q.x-q.vx*.026,q.y-q.vy*.026);g.lineTo(q.x,q.y)}
      g.stroke();
    }
  }};

LOOKS.tide={
  crest(fg){                                              // a breaking wave
    g.beginPath();g.moveTo(-.7,.44);g.quadraticCurveTo(-.5,-.5,.1,-.54);g.quadraticCurveTo(.58,-.5,.62,-.08);g.quadraticCurveTo(.4,-.3,.14,-.22);
    g.quadraticCurveTo(-.12,-.1,-.02,.2);g.quadraticCurveTo(.2,.46,.7,.44);g.closePath();g.fill();
    for(const p of [[.52,.12,.05],[.36,.22,.04],[.62,.26,.035]]){g.beginPath();g.arc(p[0],p[1],p[2],0,P7_TAU);g.fill()}
  },
  under(f){                                               // the wave: deep water behind a line of foam
    const w=f.s.w;
    if(!w)return;
    const horiz=w.dir<2,fwd=w.dir%2===0,front=fwd?w.p:AW-w.p,tail=fwd?front-56:front+56;
    const gr=horiz?g.createLinearGradient(tail,0,front,0):g.createLinearGradient(0,tail,0,front);
    gr.addColorStop(0,'rgba(40,110,190,0)');gr.addColorStop(.75,'rgba(52,128,205,.42)');gr.addColorStop(1,'rgba(120,190,240,.6)');
    g.fillStyle=gr;
    const lo=Math.min(tail,front),span=Math.abs(front-tail);
    if(horiz)g.fillRect(lo,0,span,AW);else g.fillRect(0,lo,AW,span);
    g.fillStyle='rgba(240,250,255,.9)';
    for(let k=0;k<=18;k++){
      const u=k/18*AW,o=dsin(k*1.7+w.p*.05)*3,r=2.2+((k*7)%3)*.7;
      if(horiz)p7disc(front+o*(fwd?-1:1),u,r);else p7disc(u,front+o*(fwd?-1:1),r);
      g.fill();
    }
  },
  back(f){                                                // spray round the medallion
    const t=p7now()*3;
    g.strokeStyle='rgba(170,215,245,.55)';g.lineWidth=1.3;g.lineCap='round';
    for(let k=0;k<2;k++){g.beginPath();g.arc(f.x,f.y,f.r+4+k*3,t+k*3.1,t+k*3.1+1.6);g.stroke()}
  },
  amb(f,e,m,dt){                                          // it drips; the wave throws spray off its crest and leaves bubbles behind
    if(m.over)return;
    let n;const w=f.s.w;
    if(!f.gone)for(n=FX.due(f.i,'p7d',3,dt);n>0;n--)FX.drops(f.x+p7r()*f.r*1.6,f.y+f.r*.4,1,'#9fd0f2',{dir:1.5708,spread:.5,lo:10,hi:40});
    if(!w)return;
    const horiz=w.dir<2,fwd=w.dir%2===0,front=fwd?w.p:AW-w.p,sgn=fwd?1:-1,ahead=horiz?(fwd?0:Math.PI):(fwd?1.5708:-1.5708);
    if(front>-4&&front<AW+4)for(n=FX.due(f.i,'p7t',18,dt);n>0;n--){const u=Math.random()*AW;FX.sparks(horiz?front:u,horiz?u:front,1,'#eaf7ff',{dir:ahead,spread:1.4,lo:20,hi:90,life:.3,size:1.1})}
    for(n=FX.due(f.i,'p7tb',7,dt);n>0;n--){const u=Math.random()*AW,b=front-sgn*(8+Math.random()*40);if(b>0&&b<AW)FX.bubbles(horiz?b:u,horiz?u:b,1,'#bfe4ff')}
    if(e.hp>0&&!e.gone&&w.from[e.i]>=0&&!w.done[e.i])for(n=FX.due(f.i,'p7tc',12,dt);n>0;n--)FX.drops(e.x+p7r()*e.r*1.6,e.y+p7r()*e.r*1.6,1,'#dff1ff',{dir:ahead+Math.PI,spread:1.2,lo:30,hi:100});
  }};




// ---------- standing down (Build 117) ----------
// rest(f,m,won,t,first): the page calls it every step once a fight is decided (coast in brawl-app.js), for both fighters.
// The rules have stopped by then, so whatever a class was in the middle of would stay frozen on the floor. Each of these
// puts away what its class keeps: what was aimed at the rival goes (in a third of a second where the drawing has a size
// or a clock to drive), what is in flight flies on, and the winner is left as itself. They only touch the class's own
// state (f.s), never a result, and can be called any number of times.
LOOKS.tornado.rest=function(f){const S=f.s;S.hold=0;S.fl=null;S.wv=0;if(S.g>0)S.g=Math.max(0,S.g-DT/.2)};      // a rival it was whirling or had thrown is let go, and the wind that held it dies away
LOOKS.cactus.rest=function(f,m,won){                        // needles already in the air fly on to the wall
  const Q=f.s.needles;
  if(!won){Q.length=0;return}
  for(let i=Q.length-1;i>=0;i--){const q=Q[i];q.x+=q.vx*DT;q.y+=q.vy*DT;if(q.x<0||q.x>AW||q.y<0||q.y>AW)Q.splice(i,1)}
};
LOOKS.tide.rest=function(f,m,won){                          // a wave on its way runs out to the far wall, carrying nobody
  const S=f.s,w=S.w;
  if(!w)return;
  if(!won){S.w=null;return}
  w.p+=300*DT;if(w.p>AW+40)S.w=null;
};
