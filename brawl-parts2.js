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
      // until it has left the fighter that fired it, it is inside the ball or the gun and is not drawn
      const o=match.f[q.own],out=o&&o.hp>0?Math.hypot(q.x-o.x,q.y-o.y)-o.r:99;
      if(out<(o&&o.key==='blaster'?13:o&&o.side?9:3))return;
      // The user (2026-12-11): "These bullets the airstream that comes behind them, it doesn't look good wherever it's
      // used, fix". So a shot is the round alone, with its small shadow: no tracer line behind it.
      const a=g.globalAlpha,big=q.heavy?1.35:1,ux=q.vx/sp,uy=q.vy/sp,len=8.4*big;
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
