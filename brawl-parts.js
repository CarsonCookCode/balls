// Model weapons for the classes that draw their own weapon (Build 91).
//
// The seventeen fighters with spinning arms have had model weapons since Build 69 (brawl-art.js). Every other class
// draws what it carries itself, in its `over` function or a helper beside its rules, and those were still lines and
// shapes drawn in code. The user: "We still have a bunch of characters where their weapon is not replaced yet".
// This file swaps those drawings for pictures made from library models, the same way the first set was made:
//   Archer bow and arrows, Wizard staff, Samurai katana, Viking axes, Gladiator trident, Plague Doc cane,
//   Laser ray gun, Chef cleavers, Boomerang.
// Tried and left as they were, because the library model read worse than the drawing at fight size: the Drummer's
// sticks (slivers, or fat cones when thickened), the Cowboy's revolver (pale and blocky) and the Fisher's rod (a thin
// wobbly line). Not yet tried: the Chainsaw's bar and the Spartan's shield.
// The boomerang is the only one made for the game: no library has one (the user's rule: source weapon art from
// existing libraries, build from scratch only when nothing exists). Sources are in credits.html.
//
// WHY A SEPARATE FILE: the classes' drawing lives in the pack files, and those are rule files: any change to one, even
// to a drawing, changes the rules fingerprint and starts a fresh ladder for everyone. This file is not a rule file. It
// replaces a class's drawing function (or a helper such as p2arrow) from outside, and each replacement falls back to
// the original when there are no pictures (the tests) or a picture has not arrived yet. So: change how a weapon LOOKS
// here; the size and place of each weapon here must stay what the pack's own drawing uses, because that is what its
// rules hit with. Add the next batch of carried parts here too, and list their pictures in USES in brawl-art.js.
(function(){
  if(typeof ART==='undefined'||!ART||!ART.ok||typeof LOOKS==='undefined')return;
  const QUARTER=1.5708;
  // set into the ball's side, like an arm's weapon: an = the way it points, len = how far it reaches past the rim
  const held=(f,name,an,len)=>{const T=ART.strip(name);if(!T)return false;const a=g.globalAlpha;ART.drawHeld(g,f.x,f.y,f.r,T,an,len,a,f.poison?.36:0);resetInk(a);return true};
  // lying free: (x,y) is its held end, or its middle with o.mid; len = its whole length
  const loose=(name,x,y,an,len,o)=>{const T=ART.strip(name);if(!T)return false;const a=g.globalAlpha;ART.drawAt(g,T,x,y,an,len,a,o);resetInk(a);return true};
  const swap=(key,fn,make)=>{const L=LOOKS[key];if(L&&typeof L[fn]==='function')L[fn]=make(L[fn])};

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

  // ----- classes whose `over` draws the weapon -----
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
    if(S.t<=0)p4lit(bx,by,7+2*Math.sin((typeof NOW==='number'?NOW:0)*9),'#ffffff',.55);     // ready: light on the hilt, as before
    if(S.cut>0){                                          // the cut itself, as the pack draws it
      const dx=S.x2-S.x1,dy=S.y2-S.y1,d=Math.hypot(dx,dy)||1,vx=dx/d,vy=dy/d,p=Math.max(0,Math.min(1,S.cut/.22));
      g.lineCap='round';g.beginPath();g.moveTo(S.x1,S.y1);g.lineTo(S.x2+vx*30,S.y2+vy*30);
      g.strokeStyle='rgba(255,255,255,'+(.3*p).toFixed(3)+')';g.lineWidth=2+9*p;g.stroke();
      g.strokeStyle='rgba(255,255,255,'+(.95*p).toFixed(3)+')';g.lineWidth=1.6;g.stroke();
    }
  });
  swap('chef','over',was=>function(f,m){                  // cleavers turning end over end; the pie as the pack draws it
    if(!ART.strip('cleaver'))return was.call(this,f,m);
    for(const q of f.s.food){
      if(q.knife)loose('cleaver',q.x,q.y,q.rot,19,{mid:true});
      else{
        p8disc(q.x,q.y,6.6);p8solid(P8.CRUST);
        p8disc(q.x,q.y,4.9);g.fillStyle=P8.CREAM;g.fill();
        p8disc(q.x,q.y,1.5);g.fillStyle='#c0303f';g.fill();
      }
    }
  });
})();
