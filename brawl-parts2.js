// Changes to how some fighters look, from the user's review of Build 93 on the effects page (Build 94, part one).
// The first twenty fighters (drawn in brawl-looks.js), and a sweep of those and of packs 5 and 6 for dotted outlines.
//
// Like brawl-parts.js this file is NOT a rule file: it replaces drawing functions from outside (LOOKS[key].under/back/
// over/amb, MINION_LOOKS[kind], drawShot, barrel), so nothing here can change a fight or reset the ladder. Its own
// pictures are registered with ART.register and fetched through ART.use; every replacement falls back to what was
// drawn before while a picture has not arrived. brawl-parts3.js and brawl-parts4.js do the same for other fighters.
//
// What the user said, and what was done about it:
//   "Gunners gun and bullets look lame."
//       The gun is a new model made for the game (gun2: a blocky gunmetal body, walnut stock, a brass magazine with
//       its rounds showing, a banded barrel, a flared muzzle). A plain shot, for every fighter that fires one, is a
//       brass round with a copper nose flying nose-first, lit by the lamp, with a short hard pale tracer and no glow.
//       A fighter's side gun (the Sidearm upgrade) is the same gun, smaller, in place of the drawn brass tube.
//   "Remove the circle and glowing thing on top of the sapper mines"
//       A mine is its picture and nothing else: no ring in the fighter's colour, no blinking light, and no ring where
//       it is set down (FX.mute).
//   "Comets trail should look like actual fire. Not orange circles."
//       The trail is a line of flame standing on the scorched floor: tongues of fire (dark red, orange, yellow) that
//       lick and lean and burn lower as they age. The flame behind the ball is the same fire, in several tongues.
//   "Make brambles spikes more realistic and fitting for our art style."
//       The thorns it grows from the walls are a model: woody at the root, green, a hard pale point, prickles down the
//       sides (a spent one is the same thorn, withered grey). The thorns on its own rim are hooked rose thorns.
//   "Same with the beekeeper bees."
//       A bee is a model: banded amber abdomen, dark thorax and head, pale wings that beat.
//   "The curved white lines when the ghost is unviable seem unnecessary."
//       Gone. (They were mist the effects engine drew while the Ghost was out of sight.)
//   "Don't like any dotted area of effect type things. See it in Tesla" and "also don't like dotted area of effects
//   lines, also don't make them just circles either, goes for anything and everything"
//       No dotted or dashed outline marks an area or a line of fire any more, and no plain circle stands in for one:
//       Tesla's reach has no mark (its lightning shows it); the Magnet's pull is iron filings running in, not closing
//       rings; the Mech's target is four painted marks closing on the spot, not a dotted circle; the Laser's and the
//       Railgun's aiming lines are solid; the Roomba's reach is grit being drawn across the floor; the Void's well is
//       its darkness alone. A NEW AREA MARK MUST NOT BE A DOTTED LINE OR A BARE CIRCLE: show what is in the area.
//   "Duplicator should print an exact copy of himself ..."
//       A copy is drawn as the very same ball (same picture, same colour, rolling as it moves) at the copy's size.
//       (When and how copies are made is in the rules, brawl-sim.js.)
//   "Spider legs move slightly too fast and inconsistent."
//       The legs step with the distance it has travelled, whichever way it goes, at a third of the old pace, in two
//       alternating sets. (They used to follow x+y, so they raced on one diagonal and froze on the other.)
//   "For necromancer minsions have them be little balls with skull icons that we get from somewhere. Like same balls
//   as the guys."
//       A raised minion is a small ball of the same painted stone, in the Necromancer's colour, with a skull emblem:
//       "death-skull" by sbed, game-icons.net, CC BY 3.0 (credited in credits.html, like the fighters' emblems).
// Also the user's general notes, kept to here: no puffs of smoke or dust, nothing that glows, no outline painted round
// a thing, and things that are carried or thrown look like real, lit objects.
(function(){
  if(typeof LOOKS==='undefined')return;
  const TAU=6.2832,C=Math.cos,S_=Math.sin,now=()=>typeof NOW==='number'?NOW:0;
  const HAVE=typeof ART!=='undefined'&&!!ART&&!!ART.ok;
  const set=(key,fn,make)=>{const L=LOOKS[key];if(L)L[fn]=make(typeof L[fn]==='function'?L[fn]:null)};
  const loose=(name,x,y,an,len,o)=>{const T=HAVE?ART.strip(name):null;if(!T)return false;const a=g.globalAlpha;ART.drawAt(g,T,x,y,an,len,a,o);resetInk(a);return true};
  const ready=(...names)=>HAVE&&names.every(n=>ART.strip(n));
  if(typeof FX!=='undefined'&&FX.mute){FX.mute.miner=Object.assign(FX.mute.miner||{},{mine:1})}

  // ----- pictures -----
  if(HAVE&&ART.register){
    ART.register('gun2',[194,126,170,17,8]);ART.register('round',[60,30,48,29.76,8]);
    ART.register('bee',[64,60,44,31.68,8]);ART.register('bee2',[64,60,44,31.68,8]);
    ART.register('bramble',[132,82,120,7.2,8]);ART.register('thorn2',[56,44,44,7.04,8]);
    ART.use('blaster',['gun2','round']);ART.use('bees',['bee','bee2']);ART.use('bramble',['bramble','thorn2']);
    try{ART.GUN='gun2'}catch(e){}                           // the Gunner's barrel (drawFighter asks ART.GUN which picture)
    ART.strip('round');                                   // any fighter may fire a plain shot: fetch it now
  }
  // the skull the Necromancer's minions wear ("death-skull" by sbed, game-icons.net, CC BY 3.0)
  if(typeof EMBLEMS!=='undefined'&&!EMBLEMS.skull)EMBLEMS.skull={n:'death-skull',by:'sbed',k:.94,x:0,y:0,d:'M255.997 16.004c-120 0-239.997 60-239.997 149.998C16 226.002 61 256 61 316c0 45-15 45-15 75 0 14.998 48.01 32.002 89.998 44.998v60h239.997v-60s90.567-27.957 90-45c-.933-27.947-15-30-15-74.998 0-30 45.642-91.42 44.998-149.998 0-90-119.998-149.998-239.996-149.998zm-90 179.997c33.137 0 60 26.864 60 60 0 33.136-26.863 60-60 60C132.863 316 106 289.136 106 256c0-33.136 26.862-60 59.998-60zm179.998 0c33.136 0 60 26.864 60 60 0 33.136-26.864 60-60 60-33.136 0-60-26.864-60-60 0-33.136 26.864-60 60-60zm-89.998 105c15 0 45 60 45 75 0 29.998 0 29.998-15 29.998h-60c-15 0-15 0-15-30 0-15 30-74.998 45-74.998z'};

  // ----- the Gunner, and every plain shot -----
  if(HAVE&&typeof drawShot==='function'){
    const was=drawShot;
    drawShot=function(q,match){
      const T=ART.strip('round'),sp=Math.hypot(q.vx,q.vy);
      if(!T||!(sp>1))return was(q,match);
      // until it has left the fighter that fired it, it is inside the ball or the gun and is not drawn; its tracer never reaches back onto them
      const o=match.f[q.own],out=o&&o.hp>0?Math.hypot(q.x-o.x,q.y-o.y)-o.r:99;
      if(out<(o&&o.key==='blaster'?13:o&&o.side?9:3))return;
      const a=g.globalAlpha,big=q.heavy?1.35:1,ux=q.vx/sp,uy=q.vy/sp,len=7.6*big,tl=Math.max(0,Math.min(15*big,sp*.035*big,out-len*.42-1)),bx=q.x-ux*len*.42,by=q.y-uy*len*.42;
      g.lineCap='butt';g.strokeStyle='#fff3cf';g.globalAlpha=a*.5;g.lineWidth=1.1*big;g.beginPath();g.moveTo(bx,by);g.lineTo(bx-ux*tl,by-uy*tl);g.stroke();
      g.globalAlpha=a*.28;g.lineWidth=2.2*big;g.beginPath();g.moveTo(bx,by);g.lineTo(bx-ux*tl*.45,by-uy*tl*.45);g.stroke();
      g.globalAlpha=a;
      ART.drawAt(g,T,q.x,q.y,Math.atan2(uy,ux),len,a,{lift:4,snap:true});
      resetInk(a);
    };
  }
  if(HAVE&&typeof barrel==='function'){                     // the side gun an upgrade gives (brass=true): the same gun, smaller
    const was=barrel;
    barrel=function(f,an,hw,len,brass){
      const T=brass?ART.strip('gun2'):null;
      if(!T)return was(f,an,hw,len,brass);
      const a=g.globalAlpha;ART.drawHeld(g,f.x,f.y,f.r,T,an,len+3.5,a,0);resetInk(a);
    };
  }

  // ----- Sapper: a mine is just the mine -----
  set('miner','under',was=>function(f,m){
    if(!ready('mine'))return was?was.call(this,f,m):undefined;
    for(const q of f.s.mines)loose('mine',q.x,q.y,0,17,{lift:1.5});
  });

  // ----- Comet: real fire -----
  // One tongue of flame, in three flat layers drawn in three passes (so a row of tongues joins into one fire with a
  // yellow heart): L = 0 the dark red outside, 1 orange, 2 yellow. It stands on (x,y) and reaches h along (ux,uy),
  // w each side at its foot; ph makes its tip sway.
  const FIRE=['#cf3a16','#f6862a','#ffdc5a'],FH=[1,.78,.52],FW=[1,.72,.44];
  function tongue(x,y,ux,uy,h,w,L,ph){
    const hh=h*FH[L],ww=w*FW[L],px=-uy,py=ux,sw=S_(ph+L*.9)*ww*.6,tx=x+ux*hh+px*sw,ty=y+uy*hh+py*sw;
    g.beginPath();g.moveTo(x-px*ww,y-py*ww);
    g.bezierCurveTo(x-px*ww*1.2+ux*hh*.36,y-py*ww*1.2+uy*hh*.36,tx-px*ww*.3-ux*hh*.32,ty-py*ww*.3-uy*hh*.32,tx,ty);
    g.bezierCurveTo(tx+px*ww*.3-ux*hh*.32,ty+py*ww*.3-uy*hh*.32,x+px*ww*1.2+ux*hh*.36,y+py*ww*1.2+uy*hh*.36,x+px*ww,y+py*ww);
    g.quadraticCurveTo(x-ux*ww*.8,y-uy*ww*.8,x-px*ww,y-py*ww);
    g.fill();
  }
  set('comet','under',()=>function(f,m){                  // the burning trail
    const T=f.s.trail,life=f.s.life||2.2,t=m.t,n=T.length,al=g.globalAlpha;if(!n)return;
    g.lineCap='round';g.lineJoin='round';g.strokeStyle='#1b1310';g.globalAlpha=al*.5;g.lineWidth=3.4;g.beginPath();      // the floor it has scorched
    for(let k=0;k<n;k++){const p=T[k],q=T[k-1];if(k&&Math.hypot(p.x-q.x,p.y-q.y)<34)g.lineTo(p.x,p.y);else g.moveTo(p.x,p.y)}
    g.stroke();g.globalAlpha=al;
    // The user: "Comets trail should look like actual fire. Not orange circles." So the trail is the same real-looking
    // fire as an explosion (the film brawl-fx.js makes): a bead of it on every stretch of the trail, fresh and bright
    // where the Comet has just been, burning out to dark tatters where the trail is old. The drawn tongues below are
    // only what shows for the first third of a second, until the film is ready.
    if(typeof FX!=='undefined'&&FX.flame&&FX.flame(g,-9999,-9999,1,.5)){
      for(let k=0;k<n;k++){
        const p=T[k],q=T[k+1],gap=q?Math.hypot(q.x-p.x,q.y-p.y):0,steps=q&&gap<34?Math.max(1,Math.ceil(gap/3.2)):1;
        for(let j=0;j<steps;j++){
          const u=j/steps,x=q?p.x+(q.x-p.x)*u:p.x,y=q?p.y+(q.y-p.y)*u:p.y,pt=q?p.t+(q.t-p.t)*u:p.t,a=Math.max(0,1-(t-pt)/life);if(a<=.03)continue;
          const sd=p.t*53+j*2.7,hz=S_(sd*12.9898)*43758.5453,big=hz-Math.floor(hz);
          FX.flame(g,x+S_(sd*3.1)*1.6,y-1.2+C(sd*2.3)*1.6,(4.4+6*a)*(.75+.5*big),Math.min(.9,.24+.5*(1-a)+.1*big+S_(t*7+sd)*.05),sd);
        }
      }
      return;
    }
    for(let L=0;L<3;L++){
      g.fillStyle=FIRE[L];
      for(let k=0;k<n;k++){
        // a tongue on each point of the trail and enough between two points that the fire is one unbroken line
        const p=T[k],q=T[k+1],gap=q?Math.hypot(q.x-p.x,q.y-p.y):0,steps=q&&gap<34?Math.max(1,Math.ceil(gap/4.2)):1;
        for(let j=0;j<steps;j++){
          const u=j/steps,x=q?p.x+(q.x-p.x)*u:p.x,y=q?p.y+(q.y-p.y)*u:p.y,pt=q?p.t+(q.t-p.t)*u:p.t,a=Math.max(0,1-(t-pt)/life);if(a<=.03)continue;
          const sd=p.t*53+j*2.7,hz=S_(sd*12.9898)*43758.5453,big=.5+.85*(hz-Math.floor(hz)),fl=.75+.17*S_(t*11+sd)+.1*S_(t*23+sd*.6),h=(2.6+9.5*a)*fl*big,w=(1.5+2.3*a)*(.8+.3*big),lean=S_(t*4.3+sd*.3)*.4;
          tongue(x,y+w*.35,S_(lean),-C(lean),h,w,L,t*9+sd);
        }
      }
    }
  });
  set('comet','back',()=>function(f){                     // the fire it trails behind the ball as it flies
    const sp=Math.hypot(f.vx,f.vy)||1,ux=-f.vx/sp,uy=-f.vy/sp,r=f.r,t=now(),px=-uy,py=ux,base=Math.atan2(uy,ux);
    // each: where across the ball it starts, half-width, length (all as shares of the ball), lean
    if(typeof FX!=='undefined'&&FX.flame&&FX.flame(g,-9999,-9999,1,.5)){      // the same real fire, streaming behind it
      for(let k=4;k>=0;k--){const d=r*(.3+k*.44),ph=.3+.11*k+.1*((t*2.6+k*.37)%1);FX.flame(g,f.x+ux*d,f.y+uy*d,r*(1.12-.14*k),ph,k*1.3+Math.floor(t*7+k)*2.1)}
      return;
    }
    const TG=[[-.62,.4,1.5,-.24],[.62,.4,1.45,.24],[-.36,.44,1.95,-.1],[.36,.44,1.9,.1],[0,.8,2.4,0]];
    for(let L=0;L<3;L++){
      g.fillStyle=FIRE[L];
      for(let k=0;k<TG.length;k++){
        const q=TG[k],fl=.82+.18*S_(t*(13+k*3.1)+k*1.9)+.08*S_(t*29+k),an=base+q[3]+S_(t*7+k*2.3)*.07;
        tongue(f.x+px*q[0]*r+ux*r*.2,f.y+py*q[0]*r+uy*r*.2,C(an),S_(an),q[2]*r*fl,q[1]*r,L,t*10+k*1.7);
      }
    }
  });
  // sparks off the trail, a few (the engine's embers; they were shed from the ball too, as round orange lights)
  set('comet','amb',()=>function(f,e,m,dt){
    const T=f.s&&f.s.trail;if(f.gone||!T||!T.length||typeof FX==='undefined')return;
    for(let n=FX.due(f.i,'comet2',6,dt);n>0;n--){const p=T[(Math.random()*T.length)|0];FX.embers(p.x+(Math.random()-.5)*5,p.y-2,1,Math.random()<.5?'#ffd54a':'#f0762a',{life:.5,lo:4,hi:18})}
  });

  // ----- Bramble: thorns that look grown -----
  set('bramble','under',was=>function(f,m){                // the thorns it grows from the walls; 6.4 each side at the root, as the pack's
    if(!ready('bramble'))return was?was.call(this,f,m):undefined;
    for(const t of f.s.thorns){
      const grow=Math.min(1,(m.t-t.born)/.25),dx=t.tx-t.x,dy=t.ty-t.y,l=Math.hypot(dx,dy)||1,len=l*Math.max(.2,grow);
      const wide=Math.max(.5,Math.min(2.6,6.4*(.45+.55*grow)/(.25*len)));
      loose('bramble',t.x,t.y,Math.atan2(dy,dx),len,{lift:2.5,snap:true,wide,flip:((t.x*7+t.y*13)|0)%2===0,tint:t.cd>0?'#8a857b':null});
    }
  });
  set('bramble','back',was=>function(f){                   // hooked thorns round its rim; they reach as far as the pack's
    if(!ready('thorn2'))return was?was.call(this,f):undefined;
    const r=f.r,n=8;
    for(let k=0;k<n;k++){const a=k/n*TAU+.39,b=r*.84;loose('thorn2',f.x+C(a)*b,f.y+S_(a)*b,a,r+4.4-b,{lift:3,snap:true,flip:k%2===1})}
  });

  // ----- Beekeeper: a bee -----
  if(typeof MINION_LOOKS!=='undefined'){
    const wasBee=MINION_LOOKS.bee;
    MINION_LOOKS.bee=function(q,t){
      if(!ready('bee','bee2'))return wasBee(q,t);
      const a=g.globalAlpha;
      ART.drawAt(g,ART.strip(S_(t*46+q.x)>0?'bee':'bee2'),q.x,q.y,Math.atan2(q.vy,q.vx),q.r*2.9,a,{lift:6,snap:true});
      resetInk(a);
    };
    // The Hornet upgrade's hornet is the same insect. brawl-boons.js pointed it at the bee's drawing before this file
    // replaced that, so it kept the old drawn one (the user, Build 95: "The bee from the upgrade still needs to be
    // updated."). Any fighter can take the upgrade, so its two pictures are fetched at the start, not per class.
    MINION_LOOKS.hornet=MINION_LOOKS.bee;
    if(HAVE){ART.strip('bee');ART.strip('bee2')}
    // a small ball of the fighters' own painted stone
    const PROXY=typeof WeakMap!=='undefined'?new WeakMap():null;
    const ballAt=(q,key,col,rolls)=>{
      if(!HAVE||typeof PX!=='number')return false;
      try{
        const F=ART.size(q.r*2*PX);let pic=null;
        if(rolls&&PROXY){let P=PROXY.get(q);if(!P){P={key};PROXY.set(q,P)}pic=ART.rolling(P,col,F,q.x,q.y,q.r)}
        else pic=ART.ball(key,col,F);
        if(!pic)return false;
        ART.drawBall(g,pic,q.x,q.y,q.r,g.globalAlpha,false,true);
        return true;
      }catch(e){return false}
    };
    const owner=q=>typeof MATCH!=='undefined'&&MATCH&&MATCH.f?MATCH.f[q.own]:null;
    // the Duplicator's copy: the fighter itself, again
    const wasCopy=MINION_LOOKS.copy;
    MINION_LOOKS.copy=function(q,t){
      const o=owner(q),a=g.globalAlpha;
      if(!ballAt(q,o?o.key:'mirror',o&&o.col||q.col,true))wasCopy(q,t);
      resetInk(a);
    };
    // the Necromancer's minion: a little ball with a skull on it, in its master's colour
    const wasBone=MINION_LOOKS.bone;
    MINION_LOOKS.bone=function(q,t){
      const o=owner(q),a=g.globalAlpha;
      if(!ballAt(q,'skull',q.col||o&&o.col||'#6fd3a0',false))wasBone(q,t);
      resetInk(a);
    };
  }

  // ----- Ghost: nothing drawn round it while it is out of sight -----
  set('ghost','amb',()=>function(f,e,m,dt){
    if(f.gone||typeof FX==='undefined'||!(f.s&&f.s.dash>0))return;
    for(let n=FX.due(f.i,'ghost2',26,dt);n>0;n--){const a=Math.random()*TAU,d=Math.random()*f.r;FX.sparks(f.x+C(a)*d,f.y+S_(a)*d,1,f.col,{lo:4,hi:30,life:.3})}
  });

  // ----- Spider: an even, slower walk -----
  const WALK=typeof WeakMap!=='undefined'?new WeakMap():null;
  set('spider','back',was=>function(f){
    if(!ready('sleg')||!WALK)return was?was.call(this,f):undefined;
    let W=WALK.get(f);if(!W){W={x:f.x,y:f.y,d:0};WALK.set(f,W)}
    const step=Math.hypot(f.x-W.x,f.y-W.y);if(step<14)W.d+=step;W.x=f.x;W.y=f.y;
    const r=f.r,ph=W.d*.11;
    for(let s=-1;s<2;s+=2)for(let k=0;k<4;k++){
      const set2=(k+(s>0?0:1))%2?Math.PI:0,sw=S_(ph+set2),a=(s>0?0:Math.PI)+s*(-.95+k*.63)+sw*.12,up=s*(k<2?-.3:.3);
      const bx=f.x+C(a)*r*.84,by=f.y+S_(a)*r*.84,rr=r+10+C(ph+set2)*.7,tx=f.x+C(a+up)*rr,ty=f.y+S_(a+up)*rr;
      loose('sleg',bx,by,Math.atan2(ty-by,tx-bx),Math.hypot(tx-bx,ty-by),{flip:up<0,lift:3,snap:true});
    }
  });

  // ----- no dotted outlines and no bare circles for an area or a line of fire -----
  // Tesla: its reach is not marked; the lightning shows it
  set('tesla','under',()=>function(){});
  // Magnet: while it pulls, iron filings run in to it from all round (it drew three rings closing in)
  set('magnet','under',()=>function(f){
    if(!(f.s.pull>0))return;
    const q=1-f.s.pull/1.1,al=g.globalAlpha;
    g.lineCap='butt';
    for(let k=0;k<36;k++){
      const u=(q*1.7+k*.6180339)%1,an=k*2.39996+u*.5,d=f.r+5+(1-u)*82,c=C(an),s=S_(an),l=2.2+u*1.6;
      g.globalAlpha=al*Math.min(1,u*5)*(.55+.45*u);g.strokeStyle=k%3?'#9aa3ad':'#d3d9e0';g.lineWidth=k%3?1.25:1;
      g.beginPath();g.moveTo(f.x+c*d,f.y+s*d);g.lineTo(f.x+c*(d+l),f.y+s*(d+l));g.stroke();
    }
    g.globalAlpha=al;
  });
  // Mech: where a missile will land is four painted corner marks closing on the spot (it was a dotted circle, a closing ring and a glow)
  set('mech','under',()=>function(f){
    const al=g.globalAlpha;
    g.lineCap='butt';g.strokeStyle='#d8452c';
    for(const q of f.s.ms){
      // four corner brackets round the spot, drawing in as the missile comes down, and a cross on the spot itself
      const p=Math.min(1,q.t),R=q.r,d0=R*(1.12-.34*p),l=R*.42;
      g.globalAlpha=al*(.6+.4*p);g.lineWidth=1.7+.6*p;g.lineJoin='miter';g.beginPath();
      for(const d of [[1,1],[-1,1],[-1,-1],[1,-1]]){const cx=q.x+d[0]*d0,cy=q.y+d[1]*d0;g.moveTo(cx-d[0]*l,cy);g.lineTo(cx,cy);g.lineTo(cx,cy-d[1]*l)}
      g.moveTo(q.x-3,q.y);g.lineTo(q.x+3,q.y);g.moveTo(q.x,q.y-3);g.lineTo(q.x,q.y+3);
      g.stroke();
    }
    g.globalAlpha=al;
  });
  // Laser and Railgun: the aiming line is one solid line (it was broken while it took aim). Their own drawing is kept;
  // only the dashes are switched off while it runs.
  const solid=fn=>function(){
    let off=false;
    try{g.setLineDash=function(){};off=true}catch(e){}
    try{return fn.apply(this,arguments)}finally{if(off)try{delete g.setLineDash}catch(e){}}
  };
  set('laser','under',was=>was?solid(was):function(){});
  set('railgun','under',was=>was?solid(was):function(){});
  // Roomba: its reach is the grit it draws across the floor (it was a dotted ring and arcs of air)
  set('roomba','under',()=>function(f){
    const R=f.s.rad||f.r+30,t=now(),al=g.globalAlpha;
    for(let k=0;k<20;k++){
      const u=(t*.5+k*.6180339)%1,an=k*2.39996+u*1.3+t*.2,d=f.r+3+(R-f.r-3)*(1-u),x=f.x+C(an)*d,y=f.y+S_(an)*d,z=k%3?1.05:1.5;
      g.globalAlpha=al*Math.min(1,u*6)*Math.min(1,(1-u)*4)*.85;
      g.fillStyle=k%2?'#a9a69e':'#cdbd9c';g.fillRect(x-z,y-z*.7,z*2,z*1.4);
      g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x-z+.5,y+z*.7,z*2,.5);
    }
    g.globalAlpha=al;
  });
  // Void: the well is its darkness, with no dotted edge and no arcs winding round it
  set('void','under',was=>function(f,m){
    try{
      const R=(f.s.range||78)+f.r*.4,q=g.createRadialGradient(f.x,f.y,f.r*.6,f.x,f.y,R);
      q.addColorStop(0,'rgba(6,4,14,.78)');q.addColorStop(.6,'rgba(10,8,24,.3)');q.addColorStop(1,'rgba(10,8,24,0)');
      g.fillStyle=q;g.beginPath();g.arc(f.x,f.y,R,0,TAU);g.fill();
    }catch(e){if(was)was.call(this,f,m)}
  });

  // ----- Engineer: a real turret (Build 95) -----
  // The user: "Engineer needs better more realistic turrets it puts down." Until now a turret was a drawn dot with three
  // lines for legs and one for a barrel (Build 93 tried a model, which was a small busy blob, and kept the drawing).
  // This one was made for the game to read at fight size: a base that stays put (a steel tripod on rubber feet under a
  // six-sided deck with the Engineer's orange ring) and a head that turns to the rival (an orange armoured housing,
  // twin barrels with muzzle brakes, an ammunition box, a red sight). It is drawn a little larger than the rules' reach so it can be read (the muzzles are 12 from its middle, the rules' shot starts at 9.5).
  // The old gold arc that showed how long it had left is gone with the other circles; a turret that is
  // nearly worn out still spits sparks.
  if(HAVE&&ART.register){ART.register('tbase',[128,128,60,63.6,1]);ART.register('thead',[114,72,60,38.4,8]);ART.use('engineer',['tbase','thead'])}
  if(typeof p5turret==='function'){
    const was=p5turret;
    p5turret=function(x,y,an,left){
      if(!ready('tbase','thead'))return was(x,y,an,left);
      loose('tbase',x,y,0,10,{lift:1.4});                  // 10 to a model unit: the deck is 6 across each way (the rules knock it at 7), the feet stand out to 10
      loose('thead',x,y,an,10,{lift:3});
    };
  }
})();
