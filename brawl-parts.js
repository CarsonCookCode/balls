// Model pictures for everything a fighter carries or wears that its class draws itself (Builds 91 and 92).
//
// The seventeen fighters with spinning arms have had model weapons since Build 69 (brawl-art.js). Every other class
// draws what it carries itself, in its `over`, `back` or `under` function or a helper beside its rules, and those were
// still lines and shapes drawn in code. The user: "We still have a bunch of characters where their weapon is not
// replaced yet", then "Finish all the things that are left." This file swaps those drawings for pictures made from 3D
// models, the same way the first set was made.
//   Build 91: Archer bow and arrows, Wizard staff, Samurai katana, Viking axes, Gladiator trident, Plague Doc cane,
//             Laser ray gun, Chef cleavers, Boomerang.
//   Build 92: Drummer sticks, Cowboy revolver, Fisher rod and float, Chainsaw bar, Spartan shield, Railgun, Mech pods
//             and missiles, Alchemist flasks, Bowler ball, Dice die, Drone Pilot drones, Duck ducklings, Chef pie,
//             Sapper mines, Jester casket, Mime gloves, and what is worn on the ball: Bull horns, Crab and Spider
//             legs, Urchin spikes, Cactus spines, Bramble thorns, Turtle and Blacksmith plates, Roomba bumper, Cat
//             tail, Moth wings, Medusa snakes, Frog legs, Snail eye stalks; and what is left on the floor: the
//             Bumper's posts, the Glacier's ice and the Mushroom's caps.
// WHERE THEY CAME FROM: the user's rule is to source this art from existing libraries and build from scratch only when
// nothing exists. Library models (CC0, see credits.html): the revolver, shield, flasks, pie, mine, duckling, missile and
// glove. Made for the game, because no library has the part or (sticks, rod: Build 91 tried them) the library's was a
// sliver at fight size: everything else in the Build 92 list, and the boomerang. Light and glow that the packs draw
// with a part (a muzzle flash, a hot plate) is drawn exactly as the pack draws it; only the solid thing changed.
// Tried and left as it was: the Engineer's turret (a model of it was a small busy blob at fight size; the drawing
// reads better). Not done: the Emperor's guards, bees, skulls and the Duplicator's doubles (minions), and the plain
// shot (it is drawn inside drawArena, which this file cannot reach).
//
// WHY A SEPARATE FILE: the classes' drawing lives in the pack files, and those are rule files: any change to one, even
// to a drawing, changes the rules fingerprint and starts a fresh ladder for everyone. This file is not a rule file. It
// replaces a class's drawing function (or a helper such as p2arrow) from outside, and each replacement falls back to
// the original when there are no pictures (the tests) or a picture has not arrived yet. So: change how a part LOOKS
// here; the size and place of each part here must stay what the pack's own drawing uses, because that is what its
// rules hit with. A new part: add its picture to PARTS and its class to USES in brawl-art.js, then swap it in here.
(function(){
  if(typeof ART==='undefined'||!ART||!ART.ok||typeof LOOKS==='undefined')return;
  const QUARTER=1.5708,TAU=6.2832,C=Math.cos,S_=Math.sin,now=()=>typeof NOW==='number'?NOW:0;
  // set into the ball's side, like an arm's weapon: an = the way it points, len = how far it reaches past the rim
  const held=(f,name,an,len)=>{const T=ART.strip(name);if(!T)return false;const a=g.globalAlpha;ART.drawHeld(g,f.x,f.y,f.r,T,an,len,a,f.poison?.36:0);resetInk(a);return true};
  // anywhere: (x,y) is where the model's origin goes, len the arena length of one model unit; o as ART.drawAt takes it
  const loose=(name,x,y,an,len,o)=>{const T=ART.strip(name);if(!T)return false;const a=g.globalAlpha;ART.drawAt(g,T,x,y,an,len,a,o);resetInk(a);return true};
  const ready=(...names)=>names.every(n=>ART.strip(n));
  const swap=(key,fn,make)=>{const L=LOOKS[key];if(L&&typeof L[fn]==='function')L[fn]=make(L[fn])};
  // a limb from one point to another (a leg, a horn, a stalk)
  const span=(name,x1,y1,x2,y2,o,k)=>loose(name,x1,y1,Math.atan2(y2-y1,x2-x1),Math.hypot(x2-x1,y2-y1)*(k||1),o);
  const polar=(f,an,rad)=>[f.x+C(an)*rad,f.y+S_(an)*rad];

  // ----- helpers the packs call by name -----
  if(typeof p2arrow==='function'){                        // Archer: (hx,hy) is the head; a stuck arrow's head is in the wall
    const was=p2arrow;
    p2arrow=function(hx,hy,an,len,head){
      const c=Math.cos(an),s=Math.sin(an);
      if(!loose('arrow',hx-c*len,hy-s*len,an,head?len+4.5:len/.85,head?null:{upto:.85}))was(hx,hy,an,len,head);
    };
  }
  if(typeof p2boomerang==='function'){                    // (x,y) is its elbow; its arms lie at rot and rot+1.9
    const was=p2boomerang;
    p2boomerang=function(x,y,rot,size){
      const span=size*2.44,mid=rot+.95;
      if(!loose('boomerang',x+Math.cos(mid)*span*.3,y+Math.sin(mid)*span*.3,mid-QUARTER,span,{mid:true}))was(x,y,rot,size);
    };
  }
  if(typeof p4axe==='function'){                          // Viking: (x,y) is the middle of the shaft, size is half its length
    const was=p4axe;
    p4axe=function(x,y,rot,size){if(!loose('axe',x,y,rot,size*2.5,{mid:true}))was(x,y,rot,size)};
  }
  if(typeof p5drone==='function'){                        // Drone Pilot: a quadcopter from above, 8.5 from hub to rotor rim
    const was=p5drone;
    p5drone=function(x,y,rot){
      if(!loose('drone',x,y,rot,8.2,{lift:7}))return was(x,y,rot);
      p5lite(x,y,6,P5.CYAN,.5);
    };
  }
  if(typeof p3duckling==='function'){                     // Duck: (x,y) is the duckling's body; it stretches forward to peck
    const was=p3duckling;
    p3duckling=function(x,y,a,peck){if(!loose('duckling',x+C(a)*(1.6+peck*1.2),y+S_(a)*(1.6+peck*1.2),a,15.5,{lift:2,snap:true}))was(x,y,a,peck)};
  }

  // ----- classes whose `over` draws the weapon (Build 91) -----
  swap('archer','over',was=>function(f,m){                // the bow, held across its front, towards the rival
    const a=f.aim;
    if(!loose('bow',f.x+Math.cos(a)*(f.r+2.5),f.y+Math.sin(a)*(f.r+2.5),a+QUARTER,34,{mid:true,ball:f}))was.call(this,f,m);
  });
  swap('wizard','over',was=>function(f,m){if(!held(f,'staff',f.aim+.9,24))was.call(this,f,m)});
  swap('plague','over',was=>function(f,m){if(!held(f,'cane',f.aim+1.1,22))was.call(this,f,m)});
  swap('laser','over',was=>function(f,m){
    const S=f.s,a=S.mode?S.an:f.aim;
    if(!held(f,'raygun',a,18))return was.call(this,f,m);
    const hot=S.mode===1?Math.max(0,1-S.t/.8):S.mode===2?1:0,mx=f.x+Math.cos(a)*(f.r+18),my=f.y+Math.sin(a)*(f.r+18);
    if(hot>0){p5glow(mx,my,5+9*hot,'255,90,79',.75);p5lite(mx,my,8+14*hot,'#ff5a4f',.3+.5*hot)}      // the muzzle heats as it charges, as before
  });
  swap('gladiator','over',was=>function(f,m){             // the trident, always levelled at the rival; it jabs. 19 and 27 are how far its rules reach (20, and 27 on a netted rival)
    const S=f.s;
    if(!held(f,'trident',f.aim,19+(S.jabA>0?8:0)))return was.call(this,f,m);
    if(S.net){const q=S.net;p4net(q.x,q.y,q.r*(.6+.4*Math.min(1,q.d/60)),1)}
  });
  swap('samurai','over',was=>function(f,m){               // the katana: home in its scabbard at the hip, or out after the cut
    if(!ART.strip('katana'))return was.call(this,f,m);
    const S=f.s,a=f.aim,r=f.r,bx=f.x+Math.cos(a+1.5)*(r+3),by=f.y+Math.sin(a+1.5)*(r+3),u=a+2.7,ux=Math.cos(u),uy=Math.sin(u);
    if(S.t>0){                                            // blade out: it is being brought home
      p4seg(bx,by,bx+ux*26,by+uy*26,P4.LACQUER,3);        // the empty scabbard
      const p=Math.min(1,S.t/.8),b=u-Math.PI+1.3*p;
      loose('katana',bx-Math.cos(b)*9,by-Math.sin(b)*9,b,38,{ball:f});
    }else{                                                // sheathed: only the hilt shows
      loose('katana',bx-ux*9,by-uy*9,u,35,{upto:.3,ball:f});
      p4seg(bx,by,bx+ux*26,by+uy*26,P4.LACQUER,3);
    }
    if(S.t<=0)p4lit(bx,by,7+2*Math.sin(now()*9),'#ffffff',.55);     // ready: light on the hilt, as before
    if(S.cut>0){                                          // the cut itself, as the pack draws it
      const dx=S.x2-S.x1,dy=S.y2-S.y1,d=Math.hypot(dx,dy)||1,vx=dx/d,vy=dy/d,p=Math.max(0,Math.min(1,S.cut/.22));
      g.lineCap='round';g.beginPath();g.moveTo(S.x1,S.y1);g.lineTo(S.x2+vx*30,S.y2+vy*30);
      g.strokeStyle='rgba(255,255,255,'+(.3*p).toFixed(3)+')';g.lineWidth=2+9*p;g.stroke();
      g.strokeStyle='rgba(255,255,255,'+(.95*p).toFixed(3)+')';g.lineWidth=1.6;g.stroke();
    }
  });
  swap('chef','over',was=>function(f,m){                  // cleavers turning end over end, and cream pies
    if(!ready('cleaver','pie'))return was.call(this,f,m);
    for(const q of f.s.food){
      if(q.knife)loose('cleaver',q.x,q.y,q.rot,19,{mid:true});
      else loose('pie',q.x,q.y,0,14,{lift:3});            // the pack's pie is 6.6 in radius
    }
  });

  // ----- Build 92: the rest of the weapons -----
  swap('drum','over',was=>function(f,m){                  // drumsticks that come down on the beat
    if(!ready('stick'))return was.call(this,f,m);
    const beat=Math.max(0,1-Math.max(0,f.s.t)*3);
    for(let k=-1;k<=1;k+=2){
      const bx=f.x+k*f.r*.98,by=f.y+f.r*.32,tx=f.x+k*f.r*(1.36-.25*beat),ty=f.y-f.r*(.55-.6*beat);
      span('stick',bx,by,tx,ty,{ball:f,wide:1.5},1.08);            // the head is where the pack's is
    }
    if(beat>0)p2lite(f.x,f.y,f.r*(1.6+.5*beat),'#f0dca4',.4*beat);     // the skin flashes on the beat, as before
  });
  swap('cowboy','over',was=>function(f,m){                // the revolver; its barrel ends where the pack's does
    if(!ready('revolver'))return was.call(this,f,m);
    const S=f.s,a=f.aim,c=C(a),s=S_(a),r=f.r;
    loose('revolver',f.x+c*r*.9+s*2.6,f.y+s*r*.9-c*2.6,a,17,{ball:f,lift:r*.4});
    if(S.flash>0)p4glow(f.x+c*(r+15),f.y+s*(r+15),9,'255,220,150',.9);
    for(const q of S.shots){                              // the shots, as the pack draws them
      g.lineCap='round';g.strokeStyle='rgba(255,226,160,.75)';g.lineWidth=.8+q.pow;g.beginPath();g.moveTo(q.x-q.vx*.028,q.y-q.vy*.028);g.lineTo(q.x,q.y);g.stroke();
      p4lit(q.x,q.y,4+4*q.pow,'#ffd76a',.8);
      g.fillStyle='#fff3d0';g.strokeStyle=P4.EDGE;g.lineWidth=.4;p4disc(q.x,q.y,1.4+q.pow*.7);g.fill();g.stroke();
    }
  });
  swap('fisher','over',was=>function(f,m){                // the rod (longer than the pack's line of a rod: it hits with the float, not the rod), the line and the float
    if(!ready('rod','float'))return was.call(this,f,m);
    const S=f.s,fl=S.fl,a=fl?Math.atan2(fl.y-f.y,fl.x-f.x):f.aim,c=C(a),s=S_(a),b=f.r*.86,L=19,tx=f.x+c*(b+L),ty=f.y+s*(b+L);
    loose('rod',f.x+c*b,f.y+s*b,a,L,{cut:f,lift:f.r*.4});
    if(!fl)return;
    g.strokeStyle=S.tangle>0?'rgba(251,243,223,.95)':'rgba(251,243,223,.6)';g.lineWidth=S.tangle>0?1.1:.7;g.lineCap='round';
    g.beginPath();g.moveTo(tx,ty);g.lineTo(fl.x,fl.y);g.stroke();
    if(S.tangle>0){                                       // the line wound round the catch, as before
      const e=p8foe(f,m);
      if(e){g.setLineDash([3,2.5]);for(const k of [3,6]){p8disc(e.x,e.y,e.r+k);g.stroke()}g.setLineDash([])}
    }else loose('float',fl.x,fl.y,0,8,{lift:2});          // 4 in radius, as the pack's
  });
  swap('chainsaw','back',was=>function(f){                // the bar, pointing at the rival; the teeth run faster as it revs
    if(!ready('saw','saw2'))return was.call(this,f);
    const S=f.s,r=f.r,L=S.len||22,rev=S.rev||0,an=S.an||0,c=C(an),s=S_(an),t=p5now();
    if(rev>.05)p5glow(f.x+c*(r+L*.6),f.y+s*(r+L*.6),8+8*rev,'255,190,90',.25+.4*rev);
    if((S.heat||0)>1.2)p5lite(f.x+c*(r+L*.55),f.y+s*(r+L*.55),10+6*Math.min(1,S.heat-1.2),'#ff5a2a',.35+.4*Math.min(1,S.heat-1.2));
    loose(S.stall>0||Math.floor(t*(6+35*rev))%2?'saw2':'saw',f.x+c*r*.84,f.y+s*r*.84,an,(L+r*.16)/.98,{ball:f,lift:r*.4,snap:true});   // the bar's nose is at r+L, as the pack's
  });
  swap('spartan','over',was=>function(f,m){               // the round shield, carried on the side it is heading
    if(!ready('shield'))return was.call(this,f,m);
    const S=f.s,h=S.head,r=f.r,cx=f.x+C(h)*r*.95,cy=f.y+S_(h)*r*.95,R=r*.56,hot=S.clang>0;
    g.strokeStyle='rgba(236,194,122,.55)';g.lineWidth=1;g.beginPath();g.arc(f.x,f.y,r+4,h-S.arc,h+S.arc);g.stroke();   // how much of it the shield covers
    loose('shield',cx,cy,0,R*2.04,{ball:f,lift:4});
    if(hot){g.globalAlpha*=.5;g.fillStyle='#fff';g.beginPath();g.arc(cx,cy,R*.98,0,TAU);g.fill();g.globalAlpha/=.5;p4lit(cx,cy,R*2.4,'#ffe9c0',.7)}   // the shield rings
  });
  swap('railgun','over',was=>function(f,m){               // two long rails bound with coils; they end at r+17, as the pack's
    if(!ready('railgun'))return was.call(this,f,m);
    const S=f.s,a=S.mode?S.an:f.aim,c=C(a),s=S_(a),r=f.r;
    loose('railgun',f.x+c*r*.86,f.y+s*r*.86,a,17+r*.14,{cut:f,lift:r*.4});
    if(S.mode===1){const k=Math.max(0,1-S.t);p5glow(f.x+c*(r+9),f.y+s*(r+9),4+8*k,'120,200,255',.7);p5lite(f.x+c*(r+9),f.y+s*(r+9),7+15*k,'#78c8ff',.3+.5*k)}
  });
  swap('mech','back',was=>function(f){                    // missile pods on its shoulders
    if(!ready('pod'))return was.call(this,f);
    for(const s of [-1,1])loose('pod',f.x+s*(f.r+3.4),f.y-f.r*.27,0,f.r*.7,{ball:f,lift:f.r*.4});
  });
  swap('mech','over',was=>function(f,m){                  // missiles in the air: they climb, then come down on the mark
    if(!ready('missile'))return was.call(this,f,m);
    for(const q of f.s.ms){
      const p=Math.min(1,q.t),x=q.sx+(q.x-q.sx)*p,gy=q.sy+(q.y-q.sy)*p,h=S_(p*Math.PI)*46,y=gy-h;
      const p2=Math.min(1,p+.04),x2=q.sx+(q.x-q.sx)*p2,y2=q.sy+(q.y-q.sy)*p2-S_(p2*Math.PI)*46,an=Math.atan2(y2-y,x2-x),c=C(an),s=S_(an);
      g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(x,gy,3.5,2,0,0,TAU);g.fill();             // its shadow on the floor
      p5glow(x-c*6,y-s*6,6,'255,170,80',.7);
      loose('missile',x+c,y+s,an,15,{flat:true});
      p5lite(x-c*6,y-s*6,9,'#ffb050',.7);
    }
  });
  swap('alchemist','over',was=>function(f,m){             // flasks in the air and the next one in hand, each the colour of what it holds
    if(!ready('flask0','flask1','flask2'))return was.call(this,f,m);
    for(const q of f.s.fl){
      const p=Math.max(0,Math.min(1,q.t/.5)),x=q.x0+(q.x-q.x0)*p,y=q.y0+(q.y-q.y0)*p-S_(p*Math.PI)*22;
      g.setLineDash([3,3]);g.strokeStyle='rgba('+P4.POOL[q.k]+',.7)';g.lineWidth=1;p4disc(q.x,q.y,q.k===2?12:22);g.stroke();g.setLineDash([]);
      loose('flask'+q.k,x,y,q.t*11+q.x0,12.5,{lift:3+S_(p*Math.PI)*10});
    }
    const a=f.aim+1.2,k=f.s.k,x=f.x+C(a)*(f.r+6),y=f.y+S_(a)*(f.r+6);
    p4lit(x,y,8,P4.POOLC[k],.5);
    loose('flask'+k,x,y,a,11.5,{ball:f,lift:f.r*.4});
  });
  swap('bowler','over',was=>function(f,m){                // the ball: dark, three finger holes; rolling, or waiting in hand
    if(!ready('bowl'))return was.call(this,f,m);
    const b=f.s.ball;
    if(b)loose('bowl',b.x,b.y,b.rot,b.r*2,{lift:2});
    else{const a=(f.s.lane?f.s.lane.an:f.aim)+1.2;loose('bowl',f.x+C(a)*(f.r+6),f.y+S_(a)*(f.r+6),a,11.5,{ball:f,lift:4})}
  });
  swap('dice','over',was=>function(f,m){                  // the die itself, beside it, showing the last roll
    const S=f.s,n=S.face||0;
    if(!(n>=1&&n<=6)||!ready('die'+n))return was.call(this,f,m);
    const fresh=Math.max(0,S.show||0),s=5.5+(fresh>1?(fresh-1)*8:0),right=f.x<AW-f.r-18,x=f.x+(right?1:-1)*(f.r+s+4),y=Math.max(s+2,f.y-f.r*.35);
    loose('die'+n,x,y,fresh>1?(fresh-1)*9:0,s*2/1.04,{lift:2+(fresh>1?(fresh-1)*8:0)});
    if(fresh>.6&&(n===6||n===1)&&typeof FX!=='undefined'&&typeof LIVE!=='undefined'&&LIVE)FX.glow(g,x,y,s*3,n===6?'#ffd76a':'#ff5a6a',Math.min(.7,(fresh-.6)*1.2));
  });
  swap('miner','under',was=>function(f,m){                // mines on the floor; the pack's are 5.3 in radius
    if(!ready('mine'))return was.call(this,f,m);
    for(const q of f.s.mines){
      loose('mine',q.x,q.y,0,17,{lift:1.5});
      g.strokeStyle=f.col;g.lineWidth=.9;g.globalAlpha=.9;disc(q.x,q.y,5.6);g.stroke();g.globalAlpha=1;     // whose it is
      if(q.age>.5){const p=.6+.4*Math.sin(m.t*16+q.x);g.fillStyle='#ffb347';disc(q.x,q.y,1.5+p*.9);g.fill();g.fillStyle='#fff3c4';disc(q.x,q.y,.8);g.fill()}   // armed: its light blinks
    }
  });
  swap('jester','under',was=>function(f,m){               // the casket it left behind, and how long until it pops
    if(!ready('casket'))return was.call(this,f,m);
    for(const q of f.s.boxes){
      g.setLineDash([3,4]);p2disc(q.x,q.y,Math.max(4,42*(1-q.t/.35)));g.strokeStyle='rgba(240,220,164,.8)';g.lineWidth=1;g.stroke();g.setLineDash([]);
      loose('casket',q.x,q.y,0,16.5,{lift:2});
      p2star(q.x,q.y-11,3+Math.sin(q.t*60)*1.2,P2.GOLD_HI);
      p2lite(q.x,q.y-11,9+q.t*30,'#ffd76a',.6);
    }
  });
  swap('mime','over',was=>function(f,m){                  // white gloves, pressed flat against nothing
    if(!ready('glove'))return was.call(this,f,m);
    for(const s of [-1,1]){const a=f.aim+s*.55;loose('glove',f.x+C(a)*(f.r+4.5),f.y+S_(a)*(f.r+4.5),a,10.5,{flip:s<0,ball:f,lift:f.r*.4})}
  });

  swap('bumper','under',was=>function(f,m){               // pinball posts: a gold base, a toothed ring and a cap in the fighter's colour
    if(!ready('post','postcap'))return was.call(this,f,m);
    for(const q of f.s.b){
      const k=Math.min(1,q.age/.25),r=q.r*(.4+.6*k),lit=q.lit>0;
      if(lit){p8glow(q.x,q.y,r+14,'255,220,240',.7);p8light(q.x,q.y,r+22,'#ff9ae6',.7)}
      loose('post',q.x,q.y,0,(r+1)/1.06,{lift:1.6});
      loose('postcap',q.x,q.y,0,(r+1)/1.06,{flat:true,tint:lit?'#ff9ae6':f.col||'#b5179e'});
      if(q.life<1.5||q.hits>=3){g.strokeStyle='rgba(9,11,13,.7)';g.lineWidth=.8;g.beginPath();g.moveTo(q.x-r*.5,q.y-r*.3);g.lineTo(q.x,q.y+r*.1);g.lineTo(q.x+r*.4,q.y-r*.5);g.stroke()}   // worn out: it cracks, as before
    }
  });
  swap('glacier','under',was=>function(f,m){              // blocks of ice, cracking as they are hit
    if(!ready('ice'))return was.call(this,f,m);
    for(const q of f.s.ice){
      const old=q.t>7&&Math.sin(q.t*26)>0,r=q.r,al=g.globalAlpha;
      p7glow(q.x,q.y,r+7,'170,225,250',.22);
      g.globalAlpha=al*(old?.6:.95);loose('ice',q.x,q.y,q.rot,r/.98,{lift:2});g.globalAlpha=al;
      g.strokeStyle='rgba(30,70,100,.8)';g.lineWidth=.8;g.lineCap='round';g.beginPath();
      for(let k=0;k<2-q.hp;k++){const a=q.rot+1+k*2.3;g.moveTo(q.x,q.y);g.lineTo(q.x+C(a)*r*.5,q.y+S_(a)*r*.5);g.lineTo(q.x+C(a+.5)*r*.9,q.y+S_(a+.5)*r*.9)}
      g.stroke();
    }
  });
  swap('mushroom','under',was=>function(f,m){             // the poison clouds as before; the mushrooms small until they are grown
    if(!ready('cap'))return was.call(this,f,m);
    const S=f.s;
    for(const q of S.clouds){
      const a=Math.max(0,Math.min(1,(2.6-q.t)/.6))*Math.min(1,q.t/.15);
      p7glow(q.x,q.y,q.r,P7.SPORE,.42*a);
      for(let k=0;k<5;k++){const an=k*1.26+q.t*.7,d=q.r*.5;p7glow(q.x+C(an)*d,q.y+S_(an)*d,q.r*.42,P7.SPORE,.3*a)}
      g.setLineDash([2,4]);g.strokeStyle='rgba(190,230,140,'+(.5*a)+')';g.lineWidth=.9;p7disc(q.x,q.y,q.r);g.stroke();g.setLineDash([]);
    }
    for(const q of S.caps){
      const k=.35+.65*Math.min(1,q.age/1.2),ripe=q.age>=1.2;
      if(ripe)p7glow(q.x,q.y,15,P7.SPORE,.25+.1*Math.sin(q.age*6));
      loose('cap',q.x,q.y,0,9*k,ripe?{lift:2}:{lift:2,tint:'#c9b6ac'});     // half as wide as 9 when grown, as the pack's
    }
  });

  // ----- Build 92: what is worn on the ball. These are drawn before the ball, so it covers where they join it. -----
  swap('bull','back',was=>function(f){
    if(!ready('horn'))return was.call(this,f);
    const S=f.s,sp=Math.hypot(f.vx,f.vy)||1,ux=f.vx/sp,uy=f.vy/sp,r=f.r,a=Math.atan2(uy,ux),x=f.x,y=f.y;
    if(S.mode===2){                                       // charging: chevrons of dust behind it, as before
      g.strokeStyle='rgba(222,206,172,.55)';g.lineWidth=1.6;g.lineCap='round';g.lineJoin='round';
      for(let k=1;k<=3;k++){
        const d=r+4+k*8,w=r*(.9-k*.18);
        g.globalAlpha=1-k*.25;g.beginPath();g.moveTo(x-ux*(d+5)-uy*w,y-uy*(d+5)+ux*w);g.lineTo(x-ux*d,y-uy*d);g.lineTo(x-ux*(d+5)+uy*w,y-uy*(d+5)-ux*w);g.stroke();
      }
      g.globalAlpha=1;
    }
    for(const s of [-1,1]){const B=polar(f,a+s*.64,r*.82),T=polar(f,a+s*.22,r+12);span('horn',B[0],B[1],T[0],T[1],{flip:s>0,lift:3})}   // tips where the pack's are
  });
  swap('crab','back',was=>function(f){                    // legs down both flanks, and the shell flashing when it takes a hit
    if(!ready('leg'))return was.call(this,f);
    const a=f.s.face,r=f.r,t=now();
    for(const s of [-1,1])for(let k=0;k<3;k++){
      const an=a+s*(1.35+k*.42),l=6+Math.sin(t*18+k*2+s)*1.4,B=polar(f,an,r*.86),T=polar(f,an+s*.35,r+l+4);
      span('leg',B[0],B[1],T[0],T[1],{flip:s<0,lift:3,snap:true});
    }
    if(f.s.clang>0){g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=2;g.lineCap='round';g.beginPath();g.arc(f.x,f.y,r+2.5,a+1.1,a+5.18);g.stroke()}
  });
  swap('spider','back',was=>function(f){                  // eight legs, stepping as it moves
    if(!ready('sleg'))return was.call(this,f);
    const r=f.r,ph=(f.x+f.y)*.33;
    for(let s=-1;s<2;s+=2)for(let k=0;k<4;k++){
      const a=(s>0?0:Math.PI)+s*(-.95+k*.63)+Math.sin(ph+k*1.7+(s>0?0:1.6))*.13,up=s*(k<2?-.3:.3),B=polar(f,a,r*.84),T=polar(f,a+up,r+10);
      span('sleg',B[0],B[1],T[0],T[1],{flip:up<0,lift:3,snap:true});
    }
  });
  swap('spikes','back',was=>function(f){                  // the Urchin's spikes, turning slowly; as long as the pack's
    if(!ready('spike'))return was.call(this,f);
    const r=f.r,n=14,len=4.6+(f.sig||0)*1.2,sp=now()*.5;
    for(let k=0;k<n;k++){const a=k/n*TAU+sp,b=r*.84;loose('spike',f.x+C(a)*b,f.y+S_(a)*b,a,r+len*(k%2?1:.72)-b,{lift:3,snap:true,wide:.85})}
  });
  swap('cactus','back',was=>function(f){                  // spines all round the ring
    if(!ready('spine'))return was.call(this,f);
    for(let k=0;k<14;k++){const a=k/14*TAU+.2,b=f.r*.9;loose('spine',f.x+C(a)*b,f.y+S_(a)*b,a,f.r+5.6-b,{lift:3,snap:true,wide:2})}
  });
  swap('bramble','back',was=>function(f){                 // thorns round the rim
    if(!ready('thorn'))return was.call(this,f);
    const r=f.r,n=8;
    for(let k=0;k<n;k++){const a=k/n*TAU+.39,b=r*.86;loose('thorn',f.x+C(a)*b,f.y+S_(a)*b,a,r+4.2-b,{lift:3,snap:true,wide:.75})}
  });
  swap('turtle','back',was=>function(f){                  // a guard of steel plates on the side it is heading towards
    if(!ready('plate'))return was.call(this,f);
    const a=f.s.head,arc=f.s.arc||1.35,x=f.x,y=f.y,R=f.r+4.5,n=Math.max(1,Math.round(2*arc/.54)),hot=f.s.clang>0;
    if(hot){p2glow(x+C(a)*R,y+S_(a)*R,f.r*.9,'255,255,255',.5);p2lite(x+C(a)*R,y+S_(a)*R,f.r*1.5,'#eaf2ff',.6)}
    for(let k=0;k<n;k++)loose('plate',x,y,a-arc+(k+.5)*2*arc/n,R,{lift:3});
    if(hot){g.lineCap='butt';g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=6.6;g.beginPath();g.arc(x,y,R,a-arc+.03,a+arc-.03);g.stroke()}   // it rings white when struck
  });
  swap('smith','back',was=>function(f){                   // the plates it has forged, riveted round the ring
    if(!ready('plate'))return was.call(this,f);
    const S=f.s,n=S.plates||0,max=S.max||2,R=f.r+4;
    if(S.hot>0){p8glow(f.x,f.y,f.r+12,'255,190,110',.5*Math.min(1,S.hot/.35));p8light(f.x,f.y,f.r*2,'#ff9a3a',.55*Math.min(1,S.hot/.35))}
    for(let k=0;k<n;k++){
      const a=-1.5708+k*TAU/max,w=Math.min(1.1,TAU/max*.42),m=Math.max(1,Math.round(2*w/.5));
      for(let j=0;j<m;j++)loose('plate',f.x,f.y,a-w+(j+.5)*2*w/m,R,{lift:3});
    }
  });
  swap('roomba','back',was=>function(f){                  // the bumper, on the side it is heading towards
    if(!ready('bumper'))return was.call(this,f);
    loose('bumper',f.x,f.y,Math.atan2(f.vy,f.vx),(f.r+2.6)/1.025,{lift:3});
    if(f.s.got>0)p5lite(f.x,f.y,f.r*2,'#7ddc5a',.5*Math.min(1,f.s.got/.35));
  });
  swap('cat','back',was=>function(f){
    if(!ready('tail'))return was.call(this,f);
    const S=f.s,sp=Math.hypot(f.vx,f.vy)||1,ux=f.vx/sp,uy=f.vy/sp,r=f.r,a=Math.atan2(-uy,-ux),sw=Math.sin(p3now()*5+f.i)*.55;
    if(S.leap>0){                                         // mid-pounce: three thin streaks behind it, as before
      g.strokeStyle='rgba(243,234,214,.5)';g.lineWidth=1.1;g.lineCap='round';g.beginPath();
      for(let k=-1;k<=1;k++){const ox=-uy*k*r*.6,oy=ux*k*r*.6;g.moveTo(f.x+ox-ux*(r+3),f.y+oy-uy*(r+3));g.lineTo(f.x+ox-ux*(r+26-Math.abs(k)*8),f.y+oy-uy*(r+26-Math.abs(k)*8))}
      g.stroke();
    }
    loose('tail',f.x+C(a)*r*.8,f.y+S_(a)*r*.8,a+sw*.6,r*.2+15,{tint:p3tone(p3col(f),-.15),lift:3});     // the tail, swishing; in the fighter's own colour
  });
  swap('moth','back',was=>function(f){                    // wings beating either side of its path
    if(!ready('wing'))return was.call(this,f);
    const a=Math.atan2(f.vy,f.vx),r=f.r,flap=.5+.5*Math.abs(Math.sin(f.s.ph*1.7)),b=r*.5,E=r*.365+4.3+8*flap,W=.68*(r-2),al=g.globalAlpha;
    g.globalAlpha=al*.9;
    for(const s of [-1,1]){const an=a+s*1.85;loose('wing',f.x+C(an)*b,f.y+S_(an)*b,an,E,{wide:W/E,lift:5,snap:true})}
    g.globalAlpha=al;
  });
  swap('medusa','back',was=>function(f){                  // snakes writhing round the rim, all but where she is looking
    if(!ready('snake'))return was.call(this,f);
    const S=f.s,r=f.r,b=r*.84;
    for(let k=1;k<8;k++){
      const w=Math.sin(S.age*6+k*1.9),a=S.head+k*.7854+w*.2,L=r+9+(k%2)*3;
      loose('snake',f.x+C(a)*b,f.y+S_(a)*b,a,(L+1.5-b)/1.14,{flip:k%2===1,lift:3,snap:true,wide:1.25});
    }
  });
  swap('frog','back',was=>function(f){                    // hind legs: folded while it sits, flung out in a leap
    if(!ready('frogleg'))return was.call(this,f);
    const a=Math.atan2(f.vy,f.vx)+Math.PI,air=f.s.air?1:0,col=p3tone(p3col(f),-.2);
    for(const s of [-1,1]){const an=a+s*.8,d=f.r+1+air*6,len=10.5+air*8;loose('frogleg',f.x+C(an)*d,f.y+S_(an)*d,an,len,{wide:10.5/len,tint:col,lift:3,flip:s<0})}
  });
  swap('snail','back',was=>function(f){                   // eye stalks, out in front (while it spins in its shell the pack's arcs are drawn)
    if(f.s.shell>0||!ready('stalk'))return was.call(this,f);
    const r=f.r,a=Math.atan2(f.vy,f.vx);
    for(const s of [-1,1]){const B=polar(f,a+s*.3,r*.86),T=polar(f,a+s*.36,r+9);span('stalk',B[0],B[1],T[0],T[1],{lift:3},1/1.06)}
  });
})();
