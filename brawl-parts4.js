// Class drawing changes from the user's review of Build 93, for the classes of brawl-pack4.js, and a sweep of
// brawl-pack4.js and brawl-pack8.js for dotted or circled areas (Build 94).
//
// The user watched every fighter on the effects page and sent a list. Their words, and what this file does about each:
//   "Emporrers guards should be like little balls same like a normal character ball but little"
//        Each guard is the Emperor's own painted-stone ball, small, with a little sword set into it pointing outward.
//        Nothing marks where a fallen guard will come back (that was a dotted circle), and no arc shows a guard's health.
//   "Samurai's swords sticks out weirdly. Also the rush lines and pink flower petals are unnecessary."
//        Sheathed, the katana is worn along the ball's side, tucked under its rim (it hung clear of the ball, at an
//        angle). Out, it is held like every other weapon, set into the ball, and swings back to the hip. No speed lines,
//        no petals.
//   "Idk why glads net has 2 circles, also the trident could be better this one is weird"
//        The net was drawn twice (spread on the floor, and again over its catch). It is now one picture of a hemp net
//        with a scalloped rim and lead weights, over the catch. The trident is a new, stouter one made for the game.
//   "The pharaohs curse dots are plain and unrealistic and should be more subtle"
//        The dots are scarab beetles now (lapis and gold, made for the game), small, crawling on the cursed ball, fewer
//        of them; the drifting marks and rings that went with the curse are left out.
//   "Spartans curved line in front of him is unnecessary."      Gone; the shield shows what it guards.
//   "Alchemist the health potion dropped should be realistic. Also don't like dotted area of effects lines, also don't
//    make them just circles either, goes for anything and everything"
//        The tonic is a bottle lying on the floor. Fire is a burnt spill with flames standing on it, acid a green puddle
//        that bubbles, both with an uneven edge. A flask in the air throws a shadow on the floor instead of a dotted
//        circle where it will land. Acid on the rival is splashes on its ball, not a dotted ring round it.
//   "Smoke circles for plague doctor, don't like. Also don't like the dotted area of effect."
//        The cloud is a swarm of flies over a faint stain with an uneven edge; how much the rival has breathed shows as
//        flies gathering on it (that was a ring that filled). No smoke, no wisps.
//   "Don't like any dotted area of effect type things" ... "goes for anything and everything"
//        Also removed or redrawn: the dotted edges of Medusa's gaze, the ring round the Viking's spinning axes, the
//        Fisher's line round its catch (dotted rings; now turns of line across the ball), the Balloon's dotted ring when
//        full, the Bowler's dotted lane edges (now boards), the Bomb's dotted blast circle, the Candle's dotted circles,
//        and the Mime's dotted walls (now a faint solid pane with a sheen).
//   "I don't like the smoke or dust clouds whatever those are"
//        None of the classes above throws dust or smoke of its own any more.
// Scarab, net and trident were made for this game (no library has a top-down scarab or a draped net, and the library
// trident read as a thin fork). The tonic uses the Alchemist's own flask picture.
//
// Like brawl-parts.js this is not a rule file: it replaces drawing from outside the packs, and where a picture has not
// arrived it falls back to what was drawn before. Sizes and places follow what each class's rules use.
(function(){
  if(typeof LOOKS==='undefined')return;
  const TAU=6.2832,C=Math.cos,S_=Math.sin,RND=Math.random,now=()=>typeof NOW==='number'?NOW:0,clamp=v=>v<0?0:v>1?1:v;
  const hsh=(i,k)=>{const v=Math.sin(i*127.1+k*311.7)*43758.5453;return v-Math.floor(v)};

  // ----- effects left out, and what each class throws off as it goes (none of this needs a picture) -----
  if(typeof FX!=='undefined'){
    if(FX.mute){
      const mute=(key,o)=>{FX.mute[key]=Object.assign(FX.mute[key]||{},o)};
      mute('samurai',{'fx:leaves':1});
      mute('gladiator',{'fx:wave':1,'fx:poof':1});
      mute('pharaoh',{'fx:seek':1,'fx:wisps':1,'fx:dark':1,'fx:wave':1});
      mute('alchemist',{'fx:wave':1});
      mute('plague',{'fx:wisps':1,'fx:dark':1});
      mute('emperor',{'fx:wave':1,'fx:tele':1});
    }
    const set=(key,fn)=>{if(LOOKS[key])LOOKS[key].amb=fn};
    set('samurai',function(){});
    set('gladiator',function(){});
    set('pharaoh',function(f,e,m,dt){
      if(m.over||f.gone)return;
      if(f.s.lift>0)for(let k=FX.due(f.i,'p4pl',30,dt);k>0;k--){const a=RND()*TAU;FX.sparks(f.x+C(a)*f.r,f.y+S_(a)*f.r,1,'#e2c98a',{dir:a,spread:.5,lo:40,hi:120,life:.3})}   // the curse breaks
    });
    set('spartan',function(f,e,m,dt){
      if(m.over||f.gone)return;
      const S=f.s,h=S.head,c=C(h),s=S_(h),r=f.r,A=f.arms&&f.arms[0];
      if(A)for(let n=FX.due(f.i,'p4st',1.6,dt);n>0;n--)FX.stars(f.x+c*(r+A.l-4),f.y+s*(r+A.l-4),1,'#ffffff',{lo:0,hi:5,size:3.2,life:.3});     // the spearhead catches the light
      if(S.clang>0)for(let n=FX.due(f.i,'p4sc',40,dt);n>0;n--){const a=h+(RND()-.5)*S.arc*2;FX.sparks(f.x+C(a)*(r+3),f.y+S_(a)*(r+3),1,'#ecc27a',{dir:a,spread:.8,lo:40,hi:130,life:.22})}
    });
    set('alchemist',function(f,e,m,dt){
      if(m.over)return;
      const S=f.s,Q=S.pools;
      if(Q.length)for(let n=FX.due(f.i,'p4ap',Math.min(12,4*Q.length),dt);n>0;n--){
        const q=Q[(RND()*Q.length)|0],a=RND()*TAU,d=Math.sqrt(RND())*q.r*.8,x=q.x+C(a)*d,y=q.y+S_(a)*d;
        if(q.k===0)FX.embers(x,y,1,RND()<.3?'#ffe27a':'#ff8a3a',{life:.6});
      }
      if(S.acidT>0&&!e.gone&&e.hp>0)for(let n=FX.due(f.i,'p4aa',9,dt);n>0;n--)FX.drops(e.x+(RND()-.5)*e.r*1.4,e.y+e.r*.4,1,'#8fd43a',{dir:1.5708,spread:.5,lo:10,hi:40});
    });
    set('plague',function(f,e,m,dt){
      if(m.over||f.gone)return;
      const S=f.s,x=S.x||0;
      if(!e.gone&&e.hp>0&&x>.03&&Math.hypot(e.x-f.x,e.y-f.y)<S.R+e.r*.5)for(let n=FX.due(f.i,'p4dx',3+10*x,dt);n>0;n--){const a=RND()*TAU;FX.bubbles(e.x+C(a)*e.r*.8,e.y+S_(a)*e.r*.8,1,'#b0c474')}
    });
  }

  if(typeof ART==='undefined'||!ART||!ART.ok)return;                 // no pictures (the tests): the packs draw as before
  if(ART.register){
    ART.register('trident2',[194,126]);                               // a held weapon: 170 pixels of reach, like the first set
    ART.register('net',[128,128,56,63.84,1]);
    ART.register('scarab',[54,40,40,26.4,8]);
    ART.use('gladiator',['trident2','net']);ART.use('pharaoh',['scarab']);ART.use('emperor',['sword1']);
  }
  const held=(f,name,an,len)=>{const T=ART.strip(name);if(!T)return false;const a=g.globalAlpha;ART.drawHeld(g,f.x,f.y,f.r,T,an,len,a,f.poison?.36:0);resetInk(a);return true};
  const loose=(name,x,y,an,len,o)=>{const T=ART.strip(name);if(!T)return false;const a=g.globalAlpha;ART.drawAt(g,T,x,y,an,len,a,o);resetInk(a);return true};
  const ready=(...names)=>names.every(n=>ART.strip(n));
  const swap=(key,fn,make)=>{const L=LOOKS[key];if(L)L[fn]=make(typeof L[fn]==='function'?L[fn]:function(){})};
  const foe=(f,m)=>{const e=m&&m.f?m.f[1-f.i]:null;return e&&e.hp>0&&!e.gone?e:null};
  // a patch with an uneven edge round (x,y): never a circle. It keeps its shape for a given seed; rot turns it.
  const blob=(x,y,r,seed,lo,rot)=>{
    const N=11,P=[];
    for(let k=0;k<N;k++){const a=k/N*TAU+(rot||0),q=lo+(1-lo)*(.5+.5*S_(seed*1.7+k*2.39+S_(seed+k*.9)*1.3));P.push([x+C(a)*r*q,y+S_(a)*r*q])}
    g.beginPath();g.moveTo((P[N-1][0]+P[0][0])/2,(P[N-1][1]+P[0][1])/2);
    for(let k=0;k<N;k++){const p=P[k],n=P[(k+1)%N];g.quadraticCurveTo(p[0],p[1],(p[0]+n[0])/2,(p[1]+n[1])/2)}
    g.closePath();
  };

  // ----- Emperor: the guard are small balls like his own -----
  swap('emperor','over',was=>function(f,m){
    const S=f.s,col=f.col||FIGHTERS.emperor.color,T=ART.strip('sword1'),al=g.globalAlpha;
    let pic=null;try{pic=ART.ball('emperor',col,128)}catch(err){}
    if(!pic)return was.call(this,f,m);
    for(const q of S.g){
      if(!q.up)continue;
      if(T)ART.drawHeld(g,q.x,q.y,5.8,T,Math.atan2(q.y-f.y,q.x-f.x),6.6,al,0);          // its blade reaches 12 from its middle, as the pack's bayonet did
      ART.drawBall(g,pic,q.x,q.y,5.8,al,false,true);
    }
    resetInk(al);
  });

  // ----- Samurai: the katana worn at the hip, or held -----
  swap('samurai','under',was=>function(f,m){
    if(f.gone||!ready('katana'))return;
    const a=f.aim,r=f.r,sx=C(a+1.5708),sy=S_(a+1.5708),hx=f.x+sx*(r-.6)+C(a)*15,hy=f.y+sy*(r-.6)+S_(a)*15,back=a+Math.PI+.07;
    loose('katana',hx,hy,back,34,{tint:'#4a2f3a',lift:2,ball:f});                        // the scabbard, lacquered dark
    if(!(f.s.t>0))loose('katana',hx,hy,back,34,{upto:.27,flat:true});                    // the hilt shows while the blade is home
  });
  swap('samurai','over',was=>function(f,m){
    if(!ready('katana'))return was.call(this,f,m);
    const S=f.s;
    if(S.t>0)held(f,'katana',f.aim+.45+.95*(1-Math.min(1,S.t/.8)),30);                    // blade out: it swings back to the hip as it is sheathed
    if(S.cut>0){                                          // the cut itself, as the pack draws it
      const dx=S.x2-S.x1,dy=S.y2-S.y1,d=Math.hypot(dx,dy)||1,vx=dx/d,vy=dy/d,p=clamp(S.cut/.22);
      g.lineCap='round';g.beginPath();g.moveTo(S.x1,S.y1);g.lineTo(S.x2+vx*30,S.y2+vy*30);
      g.strokeStyle='rgba(255,255,255,'+(.3*p).toFixed(3)+')';g.lineWidth=2+9*p;g.stroke();
      g.strokeStyle='rgba(255,255,255,'+(.95*p).toFixed(3)+')';g.lineWidth=1.6;g.stroke();
    }
  });

  // ----- Viking: no ring round a spinning axe -----
  swap('viking','over',was=>function(f,m){
    if(typeof p4axe!=='function')return was.call(this,f,m);
    for(const q of f.s.axes)p4axe(q.x,q.y,q.rot,q.r);
    const a=f.aim+1.25;p4axe(f.x+C(a)*(f.r+7),f.y+S_(a)*(f.r+7),f.aim-.5,6.5);
  });

  // ----- Gladiator: one net, a stouter trident -----
  swap('gladiator','under',was=>function(f,m){if(!ready('net'))was.call(this,f,m)});
  swap('gladiator','over',was=>function(f,m){             // 19 and 27 are how far its rules reach (20, and 27 on a netted rival)
    const S=f.s;
    if(!ready('trident2','net'))return was.call(this,f,m);
    held(f,'trident2',f.aim,19+(S.jabA>0?8:0));
    if(S.net){const q=S.net;loose('net',q.x,q.y,now()*4,q.r*(.6+.4*Math.min(1,q.d/60)),{lift:7})}       // thrown: it opens as it flies
  });
  swap('gladiator','top',was=>function(f,m){              // the net over its catch
    const P=f.s.pin;if(!P)return;
    if(!loose('net',P.x,P.y,P.x*.31+P.y*.17,P.r+6.5,{lift:2.5,ball:{x:P.x,y:P.y,r:P.r}}))was.call(this,f,m);
  });

  // ----- Pharaoh: scarabs on the cursed -----
  swap('pharaoh','top',was=>function(f,m){
    const e=foe(f,m),n=Math.floor(f.s.n);
    if(!e||n<1)return;
    if(!ready('scarab'))return was.call(this,f,m);
    const t=m.t||0,k=Math.min(8,1+Math.floor(n*.5));
    for(let j=0;j<k;j++){
      const dir=j%2?1:-1,a=j*2.399+t*dir*(.45+.35*hsh(j,1)),d=e.r*(.5+.3*hsh(j,2));
      loose('scarab',e.x+C(a)*d,e.y+S_(a)*d,a+dir*1.5708,4.4,{flat:true,snap:true});
    }
  });

  // ----- Spartan: the shield, with no arc in front of it -----
  swap('spartan','over',was=>function(f,m){
    const S=f.s,h=S.head,r=f.r,cx=f.x+C(h)*r*.95,cy=f.y+S_(h)*r*.95,R=r*.56;
    if(!loose('shield',cx,cy,0,R*2.04,{ball:f,lift:4}))return was.call(this,f,m);
    if(S.clang>0){const a=g.globalAlpha;g.globalAlpha=a*.5;g.fillStyle='#fff';g.beginPath();g.arc(cx,cy,R*.98,0,TAU);g.fill();g.globalAlpha=a}      // the shield rings
  });

  // ----- Alchemist: spills, a bottle, splashes -----
  const tongue=(x,y,w,h)=>{                               // one flame: three flat layers, like the flames of a fighter in a rage
    for(const L of [['#b92a18',1],['#f0662a',.68],['#ffd257',.4]]){
      const ww=w*L[1],hh=h*L[1];g.fillStyle=L[0];
      g.beginPath();g.moveTo(x-ww,y);g.quadraticCurveTo(x-ww*.25,y-hh*.5,x,y-hh);g.quadraticCurveTo(x+ww*.9,y-hh*.35,x+ww,y);g.closePath();g.fill();
    }
  };
  swap('alchemist','under',was=>function(f,m){
    const t=now(),al=g.globalAlpha;
    for(const q of f.s.pools){
      const a=clamp((q.life-q.t)/.5)*clamp(q.t/.12+.25),seed=q.x*.37+q.y*.91;
      if(q.k===2){                                        // the tonic: a bottle left lying on the floor
        g.globalAlpha=al*a;loose('flask2',q.x,q.y,seed%TAU,13.5,{lift:1.6});g.globalAlpha=al;
        continue;
      }
      if(q.k===0){                                        // fire: a burnt spill, and flames standing on it
        g.globalAlpha=al*a*.62;g.fillStyle='#211510';blob(q.x,q.y,q.r,seed,.8,0);g.fill();
        g.globalAlpha=al*a*.5;g.fillStyle='#7a2c12';blob(q.x,q.y,q.r*.72,seed+3,.7,1);g.fill();
        g.globalAlpha=al*a;
        for(let k=0;k<9;k++){
          const an=k*2.4+seed,d=q.r*(.12+.56*hsh(k,seed%7)),fl=.62+.38*S_(t*(9+k*1.7)+k*2.1);
          // real fire where the engine's film of it is ready (the same fire as an explosion); the drawn tongue until then
          if(!(typeof FX!=='undefined'&&FX.flame&&FX.flame(g,q.x+C(an)*d,q.y+S_(an)*d*.9,(5+1.5*(k%3))*(.8+.3*fl),.3+.28*((t*(1.3+.17*k)+k*.37)%1),k*1.7+Math.floor(t*6+k)*2.1)))
            tongue(q.x+C(an)*d,q.y+S_(an)*d*.9+2,2.8+.6*(k%3),(7.5+2.6*(k%3))*fl);
        }
      }else{                                              // acid: a green puddle, bubbling
        g.globalAlpha=al*a*.62;g.fillStyle='#4a8322';blob(q.x,q.y,q.r,seed,.8,0);g.fill();
        g.globalAlpha=al*a*.55;g.fillStyle='#8fd43a';blob(q.x-q.r*.06,q.y-q.r*.08,q.r*.68,seed+5,.72,.8);g.fill();
        for(let k=0;k<5;k++){
          const u=(t*(.7+.13*k)+k*.37)%1,an=k*1.9+seed,d=q.r*(.18+.12*k),x=q.x+C(an)*d,y=q.y+S_(an)*d,rr=.6+2.2*u;
          g.globalAlpha=al*a*(1-u)*.4;g.fillStyle='#c4f07a';g.beginPath();g.arc(x,y,rr,0,TAU);g.fill();
          g.globalAlpha=al*a*(1-u)*.9;g.strokeStyle='#dcf7a6';g.lineWidth=.45;g.stroke();
        }
      }
    }
    g.globalAlpha=al;
  });
  swap('alchemist','over',was=>function(f,m){
    if(!ready('flask0','flask1','flask2'))return was.call(this,f,m);
    const al=g.globalAlpha;
    for(const q of f.s.fl){                               // flasks in the air, each with its shadow on the floor under it
      const p=clamp(q.t/.5),x=q.x0+(q.x-q.x0)*p,gy=q.y0+(q.y-q.y0)*p,h=S_(p*Math.PI),y=gy-h*22;
      g.globalAlpha=al*.34;g.fillStyle='#000';g.beginPath();g.ellipse(x,gy,3.8-1.4*h,2.3-.8*h,0,0,TAU);g.fill();g.globalAlpha=al;
      loose('flask'+q.k,x,y,q.t*11+q.x0,12.5,{flat:true});
    }
    const a=f.aim+1.2,k=f.s.k;
    loose('flask'+k,f.x+C(a)*(f.r+6),f.y+S_(a)*(f.r+6),a,11.5,{ball:f,lift:f.r*.4});      // the next one, in hand
  });
  swap('alchemist','top',was=>function(f,m){              // acid on the rival: splashes eating at its ball
    const e=foe(f,m);
    if(!e||!(f.s.acidT>0))return;
    const al=g.globalAlpha,k=clamp(f.s.acidT/.4);
    g.save();g.beginPath();g.arc(e.x,e.y,e.r*.985,0,TAU);g.clip();
    for(let j=0;j<6;j++){
      const an=j*1.05+.4,d=e.r*(.48+.4*hsh(j,3)),x=e.x+C(an)*d,y=e.y+S_(an)*d,r=e.r*(.2+.08*(j%3));
      g.globalAlpha=al*k*.82;g.fillStyle='#63a326';blob(x,y,r,j*3.1,.76,j);g.fill();
      g.fillStyle='#a6e052';blob(x-r*.12,y-r*.15,r*.52,j*1.3,.78,j+1);g.fill();
    }
    g.restore();g.globalAlpha=al;
  });

  // ----- Plague Doc: flies -----
  const fly=(x,y,an,al)=>{                                // a fly from above, about 2.6 long
    g.save();g.translate(x,y);g.rotate(an);g.scale(1.3,1.3);
    g.globalAlpha=al*.5;g.fillStyle='#dfe2d2';
    g.beginPath();g.ellipse(-.35,-.8,.95,.45,-.55,0,TAU);g.fill();g.beginPath();g.ellipse(-.35,.8,.95,.45,.55,0,TAU);g.fill();
    g.globalAlpha=al;g.fillStyle='#14160f';g.beginPath();g.ellipse(0,0,1,.56,0,0,TAU);g.fill();
    g.restore();
  };
  // where fly i of a swarm is at time t, as a share of the swarm's radius plus a dart of its own
  const flyAt=(i,t,R,busy)=>{
    const a=hsh(i,1)*TAU+.35*S_(t*(.4+.5*hsh(i,6))+i),q=Math.sqrt(.05+.95*hsh(i,2))*.96,w=(7+7*hsh(i,5))*(1+.5*busy),ph=hsh(i,4)*TAU;
    return [C(a)*R*q+2.6*S_(t*w+ph)+1.3*S_(t*w*1.7+ph*2),S_(a)*R*q+2.6*C(t*w*1.13+ph*1.3)+1.3*S_(t*w*2.1+ph)];
  };
  swap('plague','under',was=>function(f,m){               // the foul air: a faint stain, uneven at the edge
    const S=f.s,R=S.R,x=S.x||0,al=g.globalAlpha,t=S.age||0;
    g.fillStyle='#8a9c46';
    g.globalAlpha=al*(.12+.08*x);blob(f.x,f.y,R*1.03,3.1,.86,t*.11);g.fill();
    g.globalAlpha=al*(.1+.1*x);blob(f.x,f.y,R*.72,9.4,.74,-t*.16);g.fill();
    g.globalAlpha=al;
  });
  swap('plague','top',was=>function(f,m){                 // the swarm that lives in it, and the flies that have found the rival
    const S=f.s,R=S.R,x=S.x||0,t=now(),al=g.globalAlpha;
    if(!f.gone){
      const n=Math.max(10,Math.min(34,Math.round(R*.34)+Math.round(8*x)));
      for(let i=0;i<n;i++){const p=flyAt(i,t,R,x),q=flyAt(i,t+.03,R,x);fly(f.x+p[0],f.y+p[1],Math.atan2(q[1]-p[1],q[0]-p[0]),al)}
    }
    const e=foe(f,m);
    if(e&&x>.04){                                         // the more it has breathed, the more of them are on it
      const k=Math.round(2+10*x);
      for(let j=0;j<k;j++){const dir=j%2?1:-1,a=t*dir*(4+2.5*hsh(j,8))+j*2.4,rr=e.r+2+2.2*S_(t*7+j*1.3);fly(e.x+C(a)*rr,e.y+S_(a)*rr,a+dir*1.5708,al)}
    }
    g.globalAlpha=al;
  });

  // ----- Medusa: her gaze, without the dotted edges -----
  swap('medusa','under',was=>function(f,m){
    const S=f.s,h=S.head,R=S.range;
    if(!(R>f.r))return;
    const q=g.createRadialGradient(f.x,f.y,f.r,f.x,f.y,R);
    q.addColorStop(0,'rgba(170,240,150,'+(S.t<=0?.34:.1)+')');q.addColorStop(1,'rgba(170,240,150,0)');
    g.fillStyle=q;g.beginPath();g.moveTo(f.x,f.y);g.arc(f.x,f.y,R,h-S.cone,h+S.cone);g.closePath();g.fill();
  });

  // ===== brawl-pack8.js =====
  // ----- Fisher: the line wound round its catch is turns of line across the ball, not dotted rings -----
  swap('fisher','over',was=>function(f,m){
    if(!ready('rod','float'))return was.call(this,f,m);
    const S=f.s,fl=S.fl,a=fl?Math.atan2(fl.y-f.y,fl.x-f.x):f.aim,c=C(a),s=S_(a),b=f.r*.86,L=19,tx=f.x+c*(b+L),ty=f.y+s*(b+L);
    loose('rod',f.x+c*b,f.y+s*b,a,L,{cut:f,lift:f.r*.4});
    if(!fl)return;
    g.strokeStyle=S.tangle>0?'rgba(251,243,223,.95)':'rgba(251,243,223,.6)';g.lineWidth=S.tangle>0?1.1:.7;g.lineCap='round';
    g.beginPath();g.moveTo(tx,ty);g.lineTo(fl.x,fl.y);g.stroke();
    if(!(S.tangle>0))loose('float',fl.x,fl.y,0,8,{lift:2});
  });
  swap('fisher','top',was=>function(f,m){
    const S=f.s,e=foe(f,m);
    if(!e||!S.fl||!(S.tangle>0))return was.call(this,f,m);
    const al=g.globalAlpha;
    g.lineCap='round';
    for(let k=0;k<3;k++){
      const tilt=.5+k*1.05;
      g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=1.5;g.beginPath();g.ellipse(e.x+.4,e.y+.6,e.r+.6,e.r*(.26+.1*k),tilt,0,Math.PI);g.stroke();
      g.strokeStyle='#fbf3df';g.lineWidth=.9;g.beginPath();g.ellipse(e.x,e.y,e.r+.6,e.r*(.26+.1*k),tilt,0,Math.PI);g.stroke();
    }
    g.globalAlpha=al;
  });
  // ----- Balloon: no dotted ring when it is full (it has swollen, and its skin glints) -----
  swap('balloon','over',was=>function(){});
  // ----- Bowler: the lane it sights down is boards, not a dotted outline -----
  swap('bowler','under',was=>function(f,m){
    const L=f.s.lane;if(!L)return;
    const c=C(L.an),s=S_(L.an),w=10+1.5*(f.sig||0),len=(typeof AW==='number'?AW:260)*1.5,p=clamp(1-L.t/.45),al=g.globalAlpha;
    g.globalAlpha=al*(.07+.13*p);g.fillStyle='#c9a366';
    g.beginPath();g.moveTo(f.x-s*w,f.y+c*w);g.lineTo(f.x-s*w+c*len,f.y+c*w+s*len);g.lineTo(f.x+s*w+c*len,f.y-c*w+s*len);g.lineTo(f.x+s*w,f.y-c*w);g.closePath();g.fill();
    g.globalAlpha=al*(.1+.2*p);g.strokeStyle='#ecd6a6';g.lineWidth=.4;g.lineCap='butt';g.beginPath();
    for(let k=-2;k<=2;k++){const o=w*k/2;g.moveTo(f.x-s*o,f.y+c*o);g.lineTo(f.x-s*o+c*len,f.y+c*o+s*len)}
    g.stroke();g.globalAlpha=al;
  });
  // ----- Bomb: nothing circles where the blast will reach (the fuse and the count say when) -----
  swap('bomb','under',was=>function(){});
  // ----- Candle: its light, without the dotted circle round it -----
  swap('candle','under',was=>function(f,m){
    const S=f.s;
    if(S.out>0||typeof p8glow!=='function')return;
    const h=Math.min(1,(S.heat-1)/1.4),fl=.9+.1*S_(now()*17);
    p8glow(f.x,f.y,S.rad*fl,P8.FLAME,.22+.3*h);
  });
  // ----- Mime: a wall is a faint pane with a sheen sliding along it, not a dotted line -----
  swap('mime','under',was=>function(f,m){
    const al=g.globalAlpha,t=now();
    g.lineCap='round';
    for(const w of f.s.w){
      const hit=w.flash>0,fade=Math.max(0,Math.min(1,(6-w.t)/.6,w.t/.15+.2));
      if(hit){g.globalAlpha=al*(.5+.5*Math.min(1,w.flash/.3));g.strokeStyle='#ffffff';g.lineWidth=3;g.beginPath();g.moveTo(w.x1,w.y1);g.lineTo(w.x2,w.y2);g.stroke()}
      g.globalAlpha=al*fade*(hit?.9:.26);g.strokeStyle='#e3eaff';g.lineWidth=1;g.beginPath();g.moveTo(w.x1,w.y1);g.lineTo(w.x2,w.y2);g.stroke();
      const u=(t*.3+hsh(Math.round(w.x1+w.y1*3),1))%1.3-.15,u0=clamp(u-.07),u1=clamp(u+.07);
      if(u1>u0){g.globalAlpha=al*fade*.75;g.strokeStyle='#ffffff';g.lineWidth=1.3;g.beginPath();g.moveTo(w.x1+(w.x2-w.x1)*u0,w.y1+(w.y2-w.y1)*u0);g.lineTo(w.x1+(w.x2-w.x1)*u1,w.y1+(w.y2-w.y1)*u1);g.stroke()}
    }
    g.globalAlpha=al;
  });
})();
