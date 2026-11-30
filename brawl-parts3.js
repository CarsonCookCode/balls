// Class drawing changes from the user's review of Build 93 (Build 94), for the classes of brawl-pack2.js and
// brawl-pack3.js, and the area markers of brawl-pack7.js. Like brawl-parts.js this is NOT a rule file: it replaces a
// class's drawing from outside (LOOKS[key].under/back/over/top/amb), so nothing here changes the rules fingerprint.
// Where a picture is used and has not arrived, the drawing falls back to the one before it.
//
// What the user said, watching every fighter on the effects page, and what was done about it here:
//   "Juggernauts circle line effects look bad."
//       Gone: the trembling arcs while it winds up, the ring that closed on it, the rings when it sets off and when it
//       strikes, the streaks and the soft dust behind its charge. While it winds up, grit is thrown back from under it.
//   "Drummers sticks should beat the drum, currently they stick out stupidly. Also the sound effect visualization
//    could be cooler"
//       The ball is the drum. The sticks are held over it and strike its skin in turn, each coming down just before
//       its beat and springing back. The shockwave is drawn as a sound wave: a jagged waveform that widens with the
//       ring the rules use, loud near the drum and dying away. No rings.
//   "Volcanos lava blasts should look like realistic lava."
//       The warning is the floor cracking, with heat showing through the cracks. The eruption throws gobs of lava and
//       leaves a pool with an uneven edge: molten rock with brighter channels, and plates of dark crust that grow and
//       close over it as it cools. No dotted ring, no soft glow, no smoke.
//   "Wizards staff is weird. And its spells don't need to say the name."
//       A new staff made for the game (a stout wooden shaft, a gold collar, three claws round a cut blue crystal), in
//       place of the library one whose head was a thin green ring. Its words (Fire, Frost, Blink) are switched off.
//   "Don't no why there's a dot next tot he cat."
//       The dot was a gold stud for each spare life. Removed: the words "1 life left" / "Last life" still say it when
//       a life is spent.
//   "The charge up lines on the bull are unnecessary"         Gone (the chevrons behind its charge).
//   "Snails trail is too skinny and unrealistic, and maybe could be more subtle,"
//       A wider wet film with an uneven edge that dries away at its old end, fainter than the two green lines it was.
//   "Penguins slide lines not necessary"                       Gone (the spray wedge and the lines behind it).
//   "Don't like any dotted area of effect type things" ... "also don't make them just circles either, goes for
//    anything and everything"
//       No dotted or dashed line marks an area in these packs any more, and no plain circle stands in for one. An area
//       is shown by what is in it, or not marked at all where the effect itself shows where it reaches:
//         Volcano   the cracks (above)                    Jester     the casket alone, no closing ring
//         Moth      the dust motes round the blinded rival, no ring
//         Storm Cloud  a shadow gathering on the floor with static crackling in it, no ring
//         Mushroom  spores hanging in the air, no ring     Sandstorm  blown grit and a faint haze, no ring
//         Quake     the strip along the walls is cracked ground, no dashed line
//         Boomerang no circle round it in flight
//   "I don't like the smoke or dust clouds whatever those are."
//       None of these classes puffs smoke or dust from its own continuous effects any more.
// Everything drawn here is flat and solid (no glow, no gradient, no outline round shapes), as the stone look asks.
(function(){
  if(typeof ART==='undefined'||!ART||!ART.ok||typeof LOOKS==='undefined')return;
  const TAU=6.2832,PI=Math.PI,C=Math.cos,S_=Math.sin,now=()=>typeof NOW==='number'?NOW:0;
  const KX=.64,KY=.77;                                    // the way shadows fall from the arena's lamp
  if(ART.register){ART.register('wstaff',[206,82,150,9,8]);ART.use('wizard',['wstaff'])}
  const loose=(name,x,y,an,len,o)=>{const T=ART.strip(name);if(!T)return false;const a=g.globalAlpha;ART.drawAt(g,T,x,y,an,len,a,o);resetInk(a);return true};
  const ready=(...names)=>names.every(n=>ART.strip(n));
  const span=(name,x1,y1,x2,y2,o,k)=>loose(name,x1,y1,Math.atan2(y2-y1,x2-x1),Math.hypot(x2-x1,y2-y1)*(k||1),o);
  const polar=(f,an,rad)=>[f.x+C(an)*rad,f.y+S_(an)*rad];
  const set=(key,fn,f)=>{if(LOOKS[key])LOOKS[key][fn]=f};
  const mute=(key,o)=>{if(typeof FX!=='undefined'&&FX.mute)FX.mute[key]=Object.assign(FX.mute[key]||{},o)};
  const on=m=>typeof FX!=='undefined'&&m&&!m.over;
  const hash=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};
  const r1=()=>Math.random()*2-1;
  // a closed shape with an uneven edge round (x,y): n lumps, each between (1-rough) and 1 of R. The path only.
  function blob(x,y,R,seed,n,rough,rot){
    n=n||12;rough=rough===undefined?.22:rough;rot=rot||0;
    const P=[];for(let k=0;k<n;k++){const a=rot+k/n*TAU,r=R*(1-rough+rough*hash(seed+k*7.3));P.push([x+C(a)*r,y+S_(a)*r])}
    g.beginPath();g.moveTo((P[n-1][0]+P[0][0])/2,(P[n-1][1]+P[0][1])/2);
    for(let k=0;k<n;k++){const p=P[k],q=P[(k+1)%n];g.quadraticCurveTo(p[0],p[1],(p[0]+q[0])/2,(p[1]+q[1])/2)}
    g.closePath();
  }
  // a chip of stone: a small splinter with one face in shade
  function chip(x,y,s,rot,col){
    const c=C(rot),sn=S_(rot),ax=x+c*s,ay=y+sn*s,bx=x-sn*s*.55-c*s*.5,by=y+c*s*.55-sn*s*.5,cx=x+sn*s*.5-c*s*.7,cy=y-c*s*.5-sn*s*.7;
    g.fillStyle=col;g.beginPath();g.moveTo(ax,ay);g.lineTo(bx,by);g.lineTo(cx,cy);g.closePath();g.fill();
    g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.moveTo(ax,ay);g.lineTo(x-c*s*.6,y-sn*s*.6);g.lineTo(cx,cy);g.closePath();g.fill();
  }
  const lerp3=(a,b,k)=>'rgb('+Math.round(a[0]+(b[0]-a[0])*k)+','+Math.round(a[1]+(b[1]-a[1])*k)+','+Math.round(a[2]+(b[2]-a[2])*k)+')';

  // ================= Juggernaut =================
  set('jugger','back',function(f){                        // winding up: it digs in and throws grit back from under it
    if(f.s.mode!==1)return;
    const al=g.globalAlpha,p=Math.max(0,Math.min(1,1-f.s.t/.55)),a=(f.aim||0)+PI,r=f.r;
    for(let k=0;k<11;k++){
      const u=(p*1.7+hash(k*5.7+f.i))%1,an=a+(hash(k*3.1)-.5)*1.7,d=r*.95+u*(10+10*hash(k*9.1));
      g.globalAlpha=al*Math.min(1,(1-u)*1.6);chip(f.x+C(an)*d,f.y+S_(an)*d,1.8+1.9*hash(k*2.3),k*1.9+u*7,k%3?'#8f8a80':'#b3ac9d');
    }
    g.globalAlpha=al;
  });
  set('jugger','over',function(f){                        // dazed against a wall: stars circling its head, as before
    if(f.s.mode===3)for(let k=0;k<3;k++){const a=f.s.t*9+k*2.094;p2star(f.x+C(a)*f.r*.75,f.y-f.r-7+S_(a)*3.5,3.6,P2.GOLD_HI)}
  });
  set('jugger','amb',function(){});
  mute('jugger',{ring:1,'fx:wave':1,'fx:dust':1});

  // ================= Drummer =================
  const DR=typeof WeakMap!=='undefined'?new WeakMap():null;
  set('drum','over',function(f,m){                        // the sticks, over the ball, beating its skin in turn
    const S=f.s,r=f.r,cd=FIGHTERS.drum.cd/(f.spdMul||1),al=g.globalAlpha;
    let st=DR&&DR.get(f);if(!st){st={t:S.t,n:0};if(DR)DR.set(f,st)}
    if(S.t>st.t+.2)st.n++;                                // the countdown has started again: a beat has just sounded
    st.t=S.t;
    const since=Math.max(0,cd-S.t),next=st.n%2;           // which hand strikes the next beat
    for(let k=0;k<2;k++){
      const s=k?1:-1;
      // how high the stick's head is: 1 raised, 0 on the skin
      let u=1;
      if(k===next)u=S.t<.13?1-(1-Math.max(0,S.t)/.13)*(1-Math.max(0,S.t)/.13):1;
      else if(st.n>0){const q=Math.max(0,Math.min(1,(since-.05)/.28));u=1-(1-q)*(1-q)}       // it rests on the skin for a moment, then springs back
      const gx=f.x+s*r*.8,gy=f.y+r*.66;                  // the hand that holds it, low on the ball's side
      const dx=f.x+s*r*.12,dy=f.y+r*.02,ux=f.x+s*r*.5,uy=f.y-r*.72;       // its head on the skin; its head raised
      const aD=Math.atan2(dy-gy,dx-gx),aU=Math.atan2(uy-gy,ux-gx),lD=Math.hypot(dx-gx,dy-gy),lU=Math.hypot(ux-gx,uy-gy);
      const an=aD+(aU-aD)*u,len=lD+(lU-lD)*u,hx=gx+C(an)*len,hy=gy+S_(an)*len;
      if(!span('stick',gx,gy,hx,hy,{wide:1.5,lift:1.2+11*u},1.08)){p2seg(gx,gy,hx,hy,P2.ASH,1.5);p2disc(hx,hy,2.3);g.fillStyle=P2.IVORY;g.fill()}
      if(k!==next&&st.n>0&&since<.09){                    // the tap: short ivory ticks round where it struck
        g.globalAlpha=al*(1-since/.09);g.strokeStyle='#f3ead6';g.lineWidth=.9;g.lineCap='round';g.beginPath();
        for(let j=0;j<5;j++){const a=-2.4+j*.5-s*.5,d0=3.4+since*30,d1=d0+2.6;g.moveTo(dx+C(a)*d0,dy+S_(a)*d0);g.lineTo(dx+C(a)*d1,dy+S_(a)*d1)}
        g.stroke();g.globalAlpha=al;
      }
    }
  });
  set('drum','under',function(f){                         // the shockwave as a sound wave: a jagged waveform on the ring the rules use
    const al=g.globalAlpha;
    g.lineJoin='round';g.lineCap='round';
    for(const q of f.s.rings){
      const k=Math.max(0,1-q.r/q.max),N=Math.max(24,Math.round(q.r*TAU/3.1/2)*2),amp=1+4.6*k,seed=q.x*.13+q.y*.29;
      g.beginPath();
      for(let i=0;i<=N;i++){
        const a=i/N*TAU,e0=Math.abs(S_(a*4+seed)*C(a*1.5-seed*1.7)),env=.12+.95*e0*e0,rr=q.r+(i%2?1:-1)*amp*env;
        if(i)g.lineTo(q.x+C(a)*rr,q.y+S_(a)*rr);else g.moveTo(q.x+C(a)*rr,q.y+S_(a)*rr);
      }
      g.closePath();
      g.globalAlpha=al*(.14+.76*k);g.strokeStyle='#f0dca4';g.lineWidth=.7+.9*k;g.stroke();
    }
    g.globalAlpha=al;
  });
  set('drum','amb',function(){});
  mute('drum',{'fx:wave':1,'fx:stars':1});

  // ================= Volcano =================
  const COOL=[122,31,16],WARM=[217,84,28],HOT=[255,138,46];
  // The crust of a lava pool: the pool is cut into about fifteen plates (each the ground nearest one of fifteen points),
  // worked out once for each pool and kept. A plate is [its middle x, y, then its corners], all measured from the pool's middle
  // as shares of its radius.
  const PLATES=typeof WeakMap!=='undefined'?new WeakMap():null;
  function platesOf(q,seed){
    let P=PLATES&&PLATES.get(q);if(P)return P;
    const pts=[[0,0]];
    for(let j=0;j<5;j++){const a=seed+j/5*TAU+(hash(seed+j*4.1)-.5)*.5,d=.36+.1*hash(seed+j);pts.push([C(a)*d,S_(a)*d])}
    for(let j=0;j<9;j++){const a=seed*1.7+j/9*TAU+(hash(seed+j*6.3)-.5)*.4,d=.72+.08*hash(seed+j*2.2);pts.push([C(a)*d,S_(a)*d])}
    const clip=(poly,nx,ny,c)=>{                           // keep the part of poly where nx*x+ny*y<=c
      const out=[];
      for(let i=0;i<poly.length;i++){
        const A=poly[i],B=poly[(i+1)%poly.length],da=nx*A[0]+ny*A[1]-c,db=nx*B[0]+ny*B[1]-c;
        if(da<=0)out.push(A);
        if((da<0&&db>0)||(da>0&&db<0)){const k=da/(da-db);out.push([A[0]+(B[0]-A[0])*k,A[1]+(B[1]-A[1])*k])}
      }
      return out;
    };
    P=[];
    for(let i=0;i<pts.length;i++){
      let poly=[[-2,-2],[2,-2],[2,2],[-2,2]];const a=pts[i];
      for(let j=0;j<pts.length&&poly.length;j++){if(j===i)continue;const b=pts[j],nx=b[0]-a[0],ny=b[1]-a[1];poly=clip(poly,nx,ny,nx*(a[0]+b[0])/2+ny*(a[1]+b[1])/2)}
      for(let k=0;k<14&&poly.length;k++){const an=k/14*TAU+seed;poly=clip(poly,C(an),S_(an),.86+.1*hash(seed+k*3.9))}      // the pool's uneven edge
      if(poly.length<3)continue;
      let mx=0,my=0;for(const v of poly){mx+=v[0];my+=v[1]}mx/=poly.length;my/=poly.length;
      P.push([mx,my,poly]);
    }
    if(PLATES)PLATES.set(q,P);
    return P;
  }
  const heat=p=>p>.55?lerp3(WARM,HOT,(p-.55)/.45):lerp3(COOL,WARM,Math.max(0,(p-.2)/.35));
  set('volcano','under',function(f){
    const al=g.globalAlpha,t=now();
    for(const q of f.s.vents){
      const seed=q.x*.37+q.y*.21,x=q.x,y=q.y;
      if(!q.hot){                                         // the warning: the floor cracks, and heat shows through
        const p=Math.min(1,q.t/.6),k=.3+.7*p;
        const path=()=>{
          g.beginPath();
          for(let j=0;j<8;j++){
            const a=j/8*TAU+seed,b=a+(hash(seed+j)-.5)*.8,c=b+(hash(seed+j*3)-.5)*.9,l1=q.r*.34*k,l2=q.r*.66*k,l3=q.r*.97*k;
            g.moveTo(x+C(a)*2,y+S_(a)*2);g.lineTo(x+C(a)*l1,y+S_(a)*l1);g.lineTo(x+C(b)*l2,y+S_(b)*l2);g.lineTo(x+C(c)*l3,y+S_(c)*l3);
            if(j%2){const d=b+(hash(seed+j*5)>.5?.75:-.75),l4=l2+q.r*.24*p;g.moveTo(x+C(b)*l2,y+S_(b)*l2);g.lineTo(x+C(d)*l4,y+S_(d)*l4)}
          }
        };
        g.lineCap='round';g.lineJoin='round';
        path();g.globalAlpha=al*.92;g.strokeStyle='#120b08';g.lineWidth=1.9+.9*p;g.stroke();
        path();g.globalAlpha=al*(.5+.5*p);g.strokeStyle=p>.55?'#ff8a2e':'#c9481a';g.lineWidth=.25+.4*p;g.stroke();
        if(p>.8){path();g.strokeStyle='#ffd257';g.lineWidth=.22;g.stroke()}
        g.globalAlpha=al;blob(x,y,1.5+4.5*p,seed,8,.3);g.fillStyle='#120b08';g.fill();
        blob(x,y,.6+3*p,seed+2,8,.3);g.fillStyle=p>.55?'#ff9a2e':'#d9541c';g.fill();
      }else{                                              // lava: molten rock, and a crust that breaks into plates and closes over it as it cools
        const p=Math.max(.2,1-q.t/1.3),R=q.r*.97*Math.min(1,.45+q.t/.1*.55),cool=(1-p)/.8;
        g.globalAlpha=al;
        blob(x,y,R,seed,16,.14);g.fillStyle='#1a100c';g.fill();                    // the cooled rim
        blob(x,y,R*.94,seed+1,16,.15,.2);g.fillStyle=heat(p);g.fill();            // molten rock: what shows between the plates
        if(p>.4){blob(x,y,R*.62,seed+3,12,.3,t*.2);g.fillStyle=heat(Math.min(1,p+.3));g.fill()}       // hotter towards the middle
        if(p>.6){blob(x,y,R*.36*((p-.6)/.4),seed+5,9,.35,-t*.3);g.fillStyle='#ffd257';g.fill()}
        const P=platesOf(q,seed),sh=.3+.63*Math.min(1,cool*1.25);                  // the plates: small rafts at first, nearly meeting when it is cold
        for(let j=0;j<P.length;j++){
          const c=P[j],k=sh*(.9+.1*hash(seed+j*2.7)),V=c[2];
          for(let pass=0;pass<2;pass++){                  // each plate, then its lit top a little smaller and up to the left
            const kk=pass?k*.7:k,ox=pass?-.012:0,oy=pass?-.016:0;
            g.beginPath();
            for(let i=0;i<V.length;i++){const vx=x+(c[0]+(V[i][0]-c[0])*kk+ox)*R,vy=y+(c[1]+(V[i][1]-c[1])*kk+oy)*R;if(i)g.lineTo(vx,vy);else g.moveTo(vx,vy)}
            g.closePath();g.fillStyle=pass?'#3b241b':'#23130d';g.fill();
          }
        }
        if(q.t<.42){                                      // the eruption: gobs of lava thrown out, falling back
          const u=q.t/.42;
          for(let j=0;j<7;j++){
            const a=seed+j*.9+hash(seed+j)*.4,d=q.r*(.3+(.6+.8*hash(seed+j*3.3))*(1-(1-u)*(1-u))),z=S_(u*PI)*(10+10*hash(seed+j*8.1)),gx=x+C(a)*d,gy=y+S_(a)*d,s=(1.5+1.5*hash(seed+j*5.5))*(1+z/50);
            g.globalAlpha=al*.4;g.fillStyle='#000';g.beginPath();g.arc(gx+KX*z*.6,gy+KY*z*.6,s,0,TAU);g.fill();
            g.globalAlpha=al;g.fillStyle='#f0662a';g.beginPath();g.arc(gx,gy,s,0,TAU);g.fill();
            g.fillStyle='#ffd257';g.beginPath();g.arc(gx-s*.25,gy-s*.3,s*.52,0,TAU);g.fill();
          }
        }
      }
    }
    g.globalAlpha=al;
  });
  set('volcano','amb',function(f,e,m,dt){                 // embers off the open lava; nothing else (no smoke, no dust, no bubbles)
    if(!on(m))return;
    for(const q of f.s.vents){
      if(!q.hot)continue;
      const p=Math.max(.2,1-q.t/1.3),a=Math.random()*TAU,d=Math.random()*q.r*.7;
      for(let n=FX.due(f.i,'vl',7*p,dt);n>0;n--)FX.embers(q.x+C(a)*d,q.y+S_(a)*d,1,Math.random()<.4?'#ffd27a':'#ff7a2a',{life:.6});
    }
  });
  mute('volcano',{burst:1,'fx:wave':1,'fx:flash':1,'fx:smoke':1,'fx:dust':1});

  // ================= Wizard =================
  {
    const was=LOOKS.wizard&&LOOKS.wizard.over;
    set('wizard','over',function(f,m){                    // the staff: its crystal is where the rules cast from
      const a=f.aim+.9,r=f.r;
      if(!loose('wstaff',f.x+C(a)*r*.86,f.y+S_(a)*r*.86,a,21+r*.14,{cut:f,ball:f,lift:r*.45,wide:1.25})&&was)was.call(this,f,m);
    });
    set('wizard','amb',function(f,e,m,dt){                // as before, without the smoke behind a fireball
      if(!on(m))return;
      const a=f.aim+.9;
      for(let n=FX.due(f.i,'wc',2,dt);n>0;n--)FX.stars(f.x+C(a)*(f.r+21),f.y+S_(a)*(f.r+21),1,'#7fe7ff',{lo:0,hi:8,size:3,life:.35});
      for(const q of f.s.spells){
        if(q.fire)for(let n=FX.due(f.i,'wf',16,dt);n>0;n--)FX.embers(q.x+r1()*q.r*.5,q.y+r1()*q.r*.5,1,Math.random()<.4?'#ffd27a':'#ff8a3a',{life:.4,lo:2,hi:16});
        else for(let n=FX.due(f.i,'wi',12,dt);n>0;n--)FX.flakes(q.x+r1()*4,q.y+r1()*4,1,'#dff6ff',{life:.4,lo:2,hi:14});
      }
    });
    mute('wizard',{text:1});                              // Fire, Frost, Blink: the spells show themselves
  }

  // ================= Cat =================
  set('cat','over',function(f){                           // (the gold stud for each spare life is gone) crouched: its haunches tremble, as before
    if(!(f.s.crouch>0))return;
    const w=S_(f.s.crouch*50)*1.3;
    g.strokeStyle='rgba(240,220,164,.75)';g.lineWidth=1.1;g.lineCap='round';
    g.beginPath();g.arc(f.x+w,f.y,f.r+5,.6,2.5);g.stroke();
  });
  set('cat','amb',function(f,e,m,dt){                     // as before, without the dust under a crouch
    const S=f.s,r=f.r,sp=Math.hypot(f.vx,f.vy)||1,ux=f.vx/sp,uy=f.vy/sp;
    if(!on(m))return;
    if(S.safe>0){for(let n=FX.due(f.i,'p3sf',12,dt);n>0;n--)FX.wisps(f.x+r1()*r,f.y+r1()*r,1,f.col,{life:.5});return}
    if(f.gone)return;
    if(S.leap>0)for(let n=FX.due(f.i,'p3lp',30,dt);n>0;n--)FX.sparks(f.x-ux*r+r1()*r*.7,f.y-uy*r+r1()*r*.7,1,'#ffe6c4',{dir:Math.atan2(-uy,-ux),spread:.5,lo:30,hi:120,life:.26,size:1.1});
  });

  // ================= Bull =================
  set('bull','back',function(f){                          // the horns, on the side it is heading; nothing behind its charge
    const sp=Math.hypot(f.vx,f.vy)||1,ux=f.vx/sp,uy=f.vy/sp,r=f.r,a=Math.atan2(uy,ux),x=f.x,y=f.y;
    for(const s of [-1,1]){
      const B=polar(f,a+s*.64,r*.82),T=polar(f,a+s*.22,r+12);
      if(span('horn',B[0],B[1],T[0],T[1],{flip:s>0,lift:3}))continue;
      const P=(an,rad)=>[x+C(a+s*an)*rad,y+S_(a+s*an)*rad],b1=P(.82,r-1),c1=P(.95,r+11),tip=P(.22,r+12),c2=P(.5,r+5),b2=P(.42,r-1);
      g.beginPath();g.moveTo(b1[0],b1[1]);g.quadraticCurveTo(c1[0],c1[1],tip[0],tip[1]);g.quadraticCurveTo(c2[0],c2[1],b2[0],b2[1]);g.closePath();g.fillStyle=P3.IVORY;g.fill();
    }
  });
  set('bull','amb',function(f,e,m,dt){                    // as before, without the dust behind the charge and the steam when it is angry
    const S=f.s,r=f.r,sp=Math.hypot(f.vx,f.vy)||1,ux=f.vx/sp,uy=f.vy/sp;
    if(!on(m)||f.gone)return;
    if(S.mode===2){for(let n=FX.due(f.i,'p3ce',6+6*S.anger,dt);n>0;n--)FX.embers(f.x-ux*r*.6+r1()*r,f.y-uy*r*.6+r1()*r,1,S.anger?'#ff5a3a':'#ffc98a',{life:.4})}
    else if(S.mode===3){for(let n=FX.due(f.i,'p3dz',6,dt);n>0;n--)FX.stars(f.x+r1()*r,f.y-r-5+r1()*4,1,'#f0dca4',{lo:4,hi:22,size:2.8,life:.4})}
    if(S.anger>0&&S.mode!==3)for(let n=FX.due(f.i,'p3an',2.2*S.anger,dt);n>0;n--){const a=Math.random()*TAU;FX.embers(f.x+C(a)*r,f.y+S_(a)*r,1,'#ff5a3a',{life:.5})}
  });

  // ================= Penguin =================
  set('penguin','back',function(){});                     // no spray wedge and no lines behind its slide
  set('penguin','amb',function(f,e,m,dt){                 // only the ice it throws up
    const n0=f.s.n,r=f.r,sp=Math.hypot(f.vx,f.vy)||1;
    if(!on(m)||!(n0>0)||f.gone)return;
    for(let n=FX.due(f.i,'p3pg',3*n0,dt);n>0;n--)FX.flakes(f.x-f.vx/sp*r+r1()*r*.7,f.y-f.vy/sp*r+r1()*r*.7,1,'#dff6ff',{lo:4,hi:26,life:.5});
  });

  // ================= Snail =================
  set('snail','under',function(f,m){                      // slime: a wet film with an uneven edge, drying away at its old end
    const T=f.s.trail,t=m?m.t:typeof MATCH!=='undefined'&&MATCH?MATCH.t:now();
    if(T.length<2)return;
    const al=g.globalAlpha,W=i=>4.6+2.6*hash(T[i].x*.31+T[i].y*.17);
    for(let band=0;band<3;band++){                        // three ages, so it fades along its length
      let any=false;g.beginPath();
      for(let i=0;i<T.length;i++){
        const p=T[i],age=(t-p.t)/4.5;
        if((age>.7?0:age>.36?1:2)!==band)continue;
        const w=W(i)*(band?1:.82);
        g.moveTo(p.x+w,p.y);g.arc(p.x,p.y,w,0,TAU);any=true;
        const q=T[i+1];
        if(q&&Math.hypot(q.x-p.x,q.y-p.y)<14){const mx=(p.x+q.x)/2,my=(p.y+q.y)/2,mw=(w+W(i+1))*.47;g.moveTo(mx+mw,my);g.arc(mx,my,mw,0,TAU)}
      }
      if(!any)continue;
      g.globalAlpha=al*[.06,.1,.14][band];g.fillStyle='#d6e8c6';g.fill();
    }
    g.strokeStyle='#f4fbe9';g.lineWidth=.6;g.lineCap='round';        // where the light catches the wet
    for(let i=1;i<T.length;i+=3){
      const p=T[i],q=T[i-1],d=Math.hypot(p.x-q.x,p.y-q.y)||1;if(d>14)continue;
      const age=(t-p.t)/4.5,h=hash(p.x*.7+p.y*.3),ox=(h-.5)*5,oy=(hash(p.x*.2+p.y*.9)-.5)*5,ux=(p.x-q.x)/d,uy=(p.y-q.y)/d;
      g.globalAlpha=al*.3*Math.max(0,1-age);g.beginPath();g.moveTo(p.x+ox,p.y+oy);g.lineTo(p.x+ox+ux*(1.2+h*1.6),p.y+oy+uy*(1.2+h*1.6));g.stroke();
    }
    g.globalAlpha=al;
  });
  set('snail','amb',function(f,e,m,dt){                   // as before, without the bubbles on the slime
    const S=f.s,T=S.trail,r=f.r;
    if(!on(m))return;
    if(!e.gone&&e.hp>0){
      let wet=false;
      for(const p of T)if(m.t-p.t>.2&&Math.hypot(e.x-p.x,e.y-p.y)<e.r+4){wet=true;break}
      if(wet)for(let n=FX.due(f.i,'p3ss',10,dt);n>0;n--)FX.drops(e.x+r1()*e.r*.8,e.y+e.r*.5,1,'#cfe2b4',{dir:-1.57,spread:1.6,lo:20,hi:70});
    }
    if(S.shell>0&&!f.gone)for(let n=FX.due(f.i,'p3sp',16,dt);n>0;n--){const a=Math.random()*TAU;FX.sparks(f.x+C(a)*r,f.y+S_(a)*r,1,'#f3ead6',{dir:a+1.57,spread:.4,lo:60,hi:160,life:.2,size:1})}
  });

  // ================= no dotted lines and no plain circles for an area =================
  set('jester','under',function(f){                       // the casket it left behind; the star on its lid still flickers faster as it is about to pop
    for(const q of f.s.boxes){
      if(!loose('casket',q.x,q.y,0,16.5,{lift:2})){
        g.fillStyle=P2.CRIMSON;g.fillRect(q.x-8,q.y-6,16,13);g.fillStyle=P2.CRIMSON_LO;g.fillRect(q.x-9,q.y-8,18,4.5);
        g.fillStyle=P2.GOLD;g.fillRect(q.x-1.5,q.y-8,3,15);g.fillRect(q.x-8,q.y-.5,16,1.6);
      }
      p2star(q.x,q.y-11,3+S_(q.t*60)*1.2,P2.GOLD_HI);
    }
  });
  set('hunter','top',function(f){                         // the boomerang in the air, with no circle round it
    const b=f.s.b;if(b)p2boomerang(b.x,b.y,b.rot,7+2*f.sig);
  });
  set('moth','top',function(f,m){                         // dust hanging round the rival it has blinded: the motes alone
    if(!(f.s.dust>0)||!m)return;
    const e=m.f[1-f.i],t=now();
    if(!e||e.hp<=0)return;
    g.fillStyle='#f4e6aa';
    for(let k=0;k<14;k++){
      const a=k*.7+t*2.6,rr=e.r+1+(k*37%9),x=e.x+C(a)*rr,y=e.y+S_(a)*rr*.85-(t*9+k*3)%5,s=.9+(k%3)*.4;
      g.beginPath();g.moveTo(x,y-s);g.lineTo(x+s,y);g.lineTo(x,y+s);g.lineTo(x-s,y);g.closePath();g.fill();
    }
  });
  set('storm','under',function(f){                        // where the lightning is about to fall: a shadow gathers and static crackles in it
    const al=g.globalAlpha,tick=Math.floor(now()*16);
    for(const q of f.s.marks){
      const seed=q.x*.23+q.y*.41;
      if(q.lit){g.globalAlpha=al*.6*Math.max(0,1-q.t/.2);blob(q.x,q.y,q.r*1.2,seed,14,.3);g.fillStyle='#d6eeff';g.fill();continue}
      const p=Math.max(0,Math.min(1,q.t/.7));
      g.globalAlpha=al*(.16+.3*p);blob(q.x,q.y,q.r*1.03,seed,14,.2);g.fillStyle='#080c16';g.fill();
      if(p>.3){                                           // static: small jagged threads, never twice in the same place
        g.globalAlpha=al*(.35+.6*p);g.strokeStyle='#cfeaff';g.lineWidth=.7;g.lineJoin='miter';g.lineCap='round';g.beginPath();
        for(let k=0;k<(p>.7?4:2);k++){
          const h=seed+k*9.7+tick*3.3,a=hash(h)*TAU,d=q.r*.75*hash(h+1),b=hash(h+2)*TAU,l=q.r*(.14+.2*hash(h+3));
          let x=q.x+C(a)*d,y=q.y+S_(a)*d;g.moveTo(x,y);
          for(let j=0;j<3;j++){const bb=b+(hash(h+4+j)-.5)*1.8;x+=C(bb)*l;y+=S_(bb)*l;g.lineTo(x,y)}
        }
        g.stroke();
      }
    }
    g.globalAlpha=al;
  });
  set('mushroom','under',function(f,m){                   // poison hanging in the air as drifting spores; the mushrooms as before
    const S=f.s,al=g.globalAlpha,t=now();
    for(const q of S.clouds){
      const a=Math.max(0,Math.min(1,(2.6-q.t)/.6))*Math.min(1,q.t/.15),seed=q.x*.19+q.y*.33;
      g.globalAlpha=al*.17*a;blob(q.x,q.y,q.r,seed,13,.24,q.t*.2);g.fillStyle='#b9dc8a';g.fill();
      g.fillStyle='#d9f0a8';
      for(let k=0;k<44;k++){
        const an=hash(seed+k)*TAU+t*(.25+.5*hash(seed+k*2.1))*(k%2?1:-1),d=q.r*.92*Math.sqrt(hash(seed+k*3.7)),s=.6+.8*hash(seed+k*5.3);
        g.globalAlpha=al*a*(.55+.45*hash(seed+k*7.9));
        const x=q.x+C(an)*d,y=q.y+S_(an)*d+S_(t*2+k)*1.2;
        g.beginPath();g.moveTo(x,y-s);g.lineTo(x+s,y);g.lineTo(x,y+s);g.lineTo(x-s,y);g.closePath();g.fill();
      }
    }
    g.globalAlpha=al;
    for(const q of S.caps){
      const k=.35+.65*Math.min(1,q.age/1.2),ripe=q.age>=1.2;
      if(loose('cap',q.x,q.y,0,9*k,ripe?{lift:2}:{lift:2,tint:'#c9b6ac'}))continue;
      const w=9*k,h=7*k;                                  // (no picture yet: the mushroom as the pack draws it)
      g.fillStyle=P7.IVORY;g.fillRect(q.x-w*.22,q.y-h*.1,w*.44,h*.9);
      g.beginPath();g.moveTo(q.x-w,q.y);g.quadraticCurveTo(q.x-w,q.y-h*1.5,q.x,q.y-h*1.5);g.quadraticCurveTo(q.x+w,q.y-h*1.5,q.x+w,q.y);g.closePath();g.fillStyle=ripe?'#c64a3e':'#a8776a';g.fill();
    }
  });
  set('quake','under',function(f){                        // the unsafe strip along the walls is cracked ground; it flashes when the ground shakes
    const S=f.s,mg=S.margin||22,a=Math.max(0,S.shake)/.3,al=g.globalAlpha,A=AW;
    g.lineCap='round';g.lineJoin='round';g.strokeStyle='#0e0a08';g.lineWidth=.8;g.globalAlpha=al*(.5+.4*Math.min(1,a));
    g.beginPath();
    for(let side=0;side<4;side++)for(let k=0;k<9;k++){
      const h=side*31+k*7.7,u=(k+.2+.6*hash(h))/9*A,d0=mg*(.08+.2*hash(h+1)),d1=mg*(.5+.2*hash(h+2)),d2=mg*(.88+.1*hash(h+3)),j1=(hash(h+4)-.5)*9,j2=(hash(h+5)-.5)*12;
      const P=(uu,d)=>side===0?[uu,d]:side===1?[uu,A-d]:side===2?[d,uu]:[A-d,uu],p0=P(u,d0),p1=P(u+j1,d1),p2=P(u+j2,d2);
      g.moveTo(p0[0],p0[1]);g.lineTo(p1[0],p1[1]);g.lineTo(p2[0],p2[1]);
      if(k%2){const p3=P(u+j1+(hash(h+6)-.5)*14,d1+mg*.22);g.moveTo(p1[0],p1[1]);g.lineTo(p3[0],p3[1])}
    }
    g.stroke();g.globalAlpha=al;
    if(a<=0)return;
    g.fillStyle='rgba(214,150,80,'+(.36*a)+')';
    g.fillRect(0,0,A,mg);g.fillRect(0,A-mg,A,mg);g.fillRect(0,mg,mg,A-2*mg);g.fillRect(A-mg,mg,mg,A-2*mg);
    g.strokeStyle='rgba(20,12,6,'+(.8*a)+')';g.lineWidth=1.4;g.beginPath();      // cracks from where it struck, as before
    const cx=A/2,cy=A/2,dx=cx-S.bx,dy=cy-S.by,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;
    for(let k=-1;k<=1;k++){
      const c=C(k*.7),s=S_(k*.7),vx=ux*c-uy*s,vy=ux*s+uy*c;
      g.moveTo(S.bx,S.by);g.lineTo(S.bx+vx*12-vy*4,S.by+vy*12+vx*4);g.lineTo(S.bx+vx*24+vy*3,S.by+vy*24-vx*3);g.lineTo(S.bx+vx*36-vy*2,S.by+vy*36+vx*2);
    }
    g.stroke();
  });
  set('quake','amb',function(f,e,m,dt){                   // while the ground shakes, pebbles jump along the walls (no dust)
    if(!on(m))return;
    const S=f.s,mg=S.margin||22;
    if(!(S.shake>0))return;
    for(let n=FX.due(f.i,'p7qs',30,dt);n>0;n--){const side=(Math.random()*4)|0,u=Math.random()*AW,d=Math.random()*mg,p=side===0?[u,d]:side===1?[u,AW-d]:side===2?[d,u]:[AW-d,u];FX.shards(p[0],p[1],1,'#8a6a45',{dir:-1.5708,spread:1.2,lo:40,hi:110,size:1.6,life:.35})}
  });
  set('sandstorm','under',function(f,m){                  // the cloud of sand that trails after it: blown grit and a faint haze
    const S=f.s,R=S.rad||70,t=m?m.t:now(),al=g.globalAlpha;
    if(!Number.isFinite(S.cx))return;
    g.globalAlpha=al*.14;blob(S.cx,S.cy,R,7.7,16,.2,t*.35);g.fillStyle='#e2c48a';g.fill();
    g.strokeStyle='#f0d9a0';g.lineCap='round';
    for(let k=0;k<44;k++){                                // grit, streaming round the middle
      const w=1.1+.9*hash(k*2.3),a=k*2.4+t*w*1.4,d=R*(.12+.86*Math.sqrt(hash(k*3.7))),x=S.cx+C(a)*d,y=S.cy+S_(a)*d*.94,l=1.4+3.2*hash(k*5.1);
      g.globalAlpha=al*(.35+.5*hash(k*7.3));g.lineWidth=.6+.5*hash(k*9.9);
      g.beginPath();g.moveTo(x,y);g.lineTo(x-S_(a)*l,y+C(a)*l*.94);g.stroke();
    }
    g.globalAlpha=al;
  });
  set('sandstorm','amb',function(f,e,m,dt){               // as before, without the puffs of dust
    if(!on(m))return;
    const S=f.s,R=S.rad||70;
    if(!Number.isFinite(S.cx))return;
    for(let n=FX.due(f.i,'p7sa',10,dt);n>0;n--){const a=Math.random()*TAU,d=R*(.25+Math.random()*.7);FX.sparks(S.cx+C(a)*d,S.cy+S_(a)*d,1,'#f0d9a0',{dir:a+1.5708,spread:.5,lo:40,hi:110,life:.35,size:1,drag:1})}
    if(!(e.hp>0)||e.gone)return;
    if(Math.hypot(e.x-S.cx,e.y-S.cy)<=R+e.r*.3)for(let n=FX.due(f.i,'p7sr',12,dt);n>0;n--){const a=Math.random()*TAU;FX.sparks(e.x+C(a)*e.r,e.y+S_(a)*e.r,1,'#f4deaa',{dir:a+1.5708,spread:.6,lo:50,hi:130,life:.22,size:1})}
    if(S.wear>.02)for(let n=FX.due(f.i,'p7sw',1+4*S.wear,dt);n>0;n--)FX.sparks(e.x+r1()*e.r*1.4,e.y+e.r*.4,1,'#ecd29a',{dir:1.5708,spread:.6,lo:10,hi:40,life:.4,size:.9,grav:120});
  });

  // ----- Tide: a real wave (Build 97) -----
  // The user: "Make the wave from the tide look like a realistic wave, also remove those rotating curved lines around
  // it". The wave was a blue band that faded backward with a row of white dots along its front. It is now a picture of
  // a breaking wave seen from above, made once from layered noise (as the fire is): an uneven front of thick white
  // foam, a dark hollow of deep water just behind it, lighter and darker water after that thinning to nothing, and
  // foam torn into lace that trails off behind the crest. Three pictures a moment apart are shown in turn so the foam
  // works. It lies exactly where the rules' wave is (its front is the line that carries the fighters). The two arcs
  // that turned round the Tide itself are removed, and so are the ring it gave off as it sent the wave, the ring where
  // the rival struck the wall, and the pale bar along the wall the wave left from (circles and lines the user has asked
  // to be rid of everywhere).
  mute('tide',{'fx:wave':1,'fx:line':1});
  set('tide','back',function(){});
  if(LOOKS.tide&&typeof AW==='number'){
    const PXU=2.5,DEEP=104,TW=Math.round(AW*PXU),TH=Math.round(DEEP*PXU),NF=3,TEX=[];
    let job=null,failed=false;
    const h3=(x,y,z)=>{let h=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,1440662683);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296};
    const lp=(a,b,t)=>a+(b-a)*t;
    const vn=(x,y,z)=>{
      const xi=Math.floor(x),yi=Math.floor(y),zi=Math.floor(z),xf=x-xi,yf=y-yi,zf=z-zi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),w=zf*zf*(3-2*zf);
      return lp(lp(lp(h3(xi,yi,zi),h3(xi+1,yi,zi),u),lp(h3(xi,yi+1,zi),h3(xi+1,yi+1,zi),u),v),lp(lp(h3(xi,yi,zi+1),h3(xi+1,yi,zi+1),u),lp(h3(xi,yi+1,zi+1),h3(xi+1,yi+1,zi+1),u),v),w);
    };
    function work(){                                       // a slice of the next picture each call, so no frame waits for a whole one
      if(failed||(TEX.length>=NF&&!job))return;
      try{
        if(!job){const cv=document.createElement('canvas');cv.width=TW;cv.height=TH;const c=cv.getContext('2d');job={cv,c,im:c.createImageData(TW,TH),y:0,z:TEX.length*.38}}
        const d=job.im.data,z=job.z,end=Math.min(TH,job.y+24);
        for(let py=job.y;py<end;py++)for(let px=0;px<TW;px++){
          const u=px/PXU,v=py/PXU,edge=2+13*vn(u*.022,3.3,z)+4.5*vn(u*.085,9.1,z*2),dd=v-edge;       // dd: how far behind the front
          if(dd<0)continue;
          const f=Math.max(0,1-dd/44),tail=Math.max(0,1-dd/(DEEP-22));
          const rid=Math.abs(2*(vn(u*.11,v*.11,z)*.65+vn(u*.27,v*.27,z+5)*.35)-1),sp=vn(u*.7,v*.7,z+11);
          let r,gg,b,a;
          if(dd<2.4+3.6*vn(u*.16,1.7,z)||rid<f*f*.4||(f>.25&&sp>1.08-f*.3)){      // foam: the crest, the lace behind it, flecks
            const k=dd<4?1:.75+.25*f;r=236+14*k;gg=246+6*k;b=255;a=dd<5?.97:.55+.4*f;
          }else{                                                                // water
            const s=vn(u*.045,v*.03,z+2)*.6+vn(u*.13,v*.1,z+8)*.4,trough=Math.max(0,1-Math.abs(dd-9)/8);
            const L=Math.max(0,Math.min(1,s*1.2-.1-trough*.45));
            r=16+66*L;gg=84+88*L;b=146+72*L;a=.82*Math.pow(tail,1.1);
          }
          const o=(py*TW+px)*4;d[o]=r;d[o+1]=gg;d[o+2]=b;d[o+3]=a*255;
        }
        job.y=end;
        if(end>=TH){job.c.putImageData(job.im,0,0);TEX.push(job.cv);job=null}
      }catch(err){failed=true}
    }
    const wasUnder=LOOKS.tide.under,SEQ=[0,1,2,1];
    set('tide','under',function(f,m){
      if(TEX.length<NF&&typeof document!=='undefined'){work();work()}
      const w=f.s.w;if(!w)return;
      if(!TEX.length)return wasUnder?wasUnder.call(this,f,m):undefined;
      const horiz=w.dir<2,fwd=w.dir%2===0,front=fwd?w.p:AW-w.p,T=TEX[Math.min(TEX.length-1,SEQ[Math.floor(now()*11)%4])],a=g.globalAlpha;
      g.save();
      if(horiz)g.transform(0,1,fwd?-1:1,0,front,0);else g.transform(1,0,0,fwd?-1:1,0,front);
      g.imageSmoothingEnabled=true;g.drawImage(T,0,0,TW,TH,0,-11,AW,DEEP);        // -11: the front wanders 2 to 20 into the picture, so its middle lies on the rules' line
      g.restore();g.globalAlpha=a;
    });
  }
})();
