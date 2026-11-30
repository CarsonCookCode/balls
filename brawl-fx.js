// Duel King effects: everything short-lived and showy that the arena draws on top of the simulation.
// Streaks, embers, dust, splinters, glints, thin rings, fire, soot, chips of stone, and the marks that show a fighter's
// conditions and upgrades, all in the stone look (Build 92): flat colours, hard edges, white light, nothing that glows.
// The live game shows only the effects the user has approved; the rest run where FX.all is set (see WHAT IS ON WHERE). Nothing here feeds back into the simulation: it listens to the match's
// events and reads the fighters' state, and it uses Math.random freely because a different sparkle changes no result.
//
// How the other files use it:
//   FX.on(e,m)             the page hands it every simulation event
//   FX.update(dt)          once a frame;  FX.ambient(m,dt) once a frame while a match is on screen
//   FX.floor/back/front/top  called by drawArena and drawFighter at the right depths
//   FX.sq(i)               how squashed fighter i is right now
// A class or an upgrade can ask for an effect without this file knowing about it, by pushing an event:
//   {k:'fx',n:'sparks',x,y,num,col,dir,spread,...}     see RECIPES at the bottom for every name
// and a class that wants something continuous (smoke while it burns) gives its LOOKS entry
//   amb(f,e,m,dt)          called every frame; use FX.due(f.i,'tag',perSecond,dt) to pace what it emits.
const FX=(()=>{
  const TAU=6.2832,R=Math.random,MAXP=560;
  const P=[],W=[],DEC=[];                      // particles, shockwaves, marks on the floor
  const SQ=[{t:9,k:0,th:0},{t:9,k:0,th:0}];    // squash per fighter
  const ACC=[{},{}];                           // pacing for continuous effects, per fighter
  const SAID={};
  let q=1,rate=1,clock=0,lastM=null,screen=0,screenCol='255,255,255',cheer=null,slowDt=.016,entered=false,sdOn=false;
  const api={say:null,kick:null,calm:false,errors:0,lastError:''};
  const STEEL='#cfd8e6',GOLDC='#ffd76a',HOT='#fff2c4',ICE='#dff6ff',BLOOD='#ff5a6e',VENOM='#8be05a',EDGEC='#090b0d';

  // ----- colour and sprites -----
  const RGB={};
  function rgbOf(col){
    let v=RGB[col];if(v)return v;
    v=[255,255,255];
    if(typeof col==='string'&&col[0]==='#'){
      const h=col.length===4?col[1]+col[1]+col[2]+col[2]+col[3]+col[3]:col.slice(1,7),n=parseInt(h,16);
      if(n===n)v=[n>>16&255,n>>8&255,n&255];
    }
    return RGB[col]=v;
  }
  const MIX={};
  function mix(col,to,k){
    const key=col+to+k;let v=MIX[key];if(v)return v;
    const a=rgbOf(col),b=rgbOf(to);
    return MIX[key]='rgb('+Math.round(a[0]+(b[0]-a[0])*k)+','+Math.round(a[1]+(b[1]-a[1])*k)+','+Math.round(a[2]+(b[2]-a[2])*k)+')';
  }
  // An effect is never tinted with a fighter's own colour (the user, of the wall's light: "it should just be white"):
  // a class or an upgrade that asks for "its colour" gets white. The Painter is the exception, because its paint IS
  // its colour (the stain on the floor is drawn with it too).
  const tone=col=>{
    if(typeof col!=='string')return '#ffffff';
    if(lastM){const f=lastM.f;for(let i=0;i<2;i++)if(f[i]&&col===f[i].col)return f[i].key==='painter'?col:'#ffffff'}
    return col;
  };
  const flameOf=col=>{if(Array.isArray(col))return col;col=tone(col);return col==='#ffffff'?'#ff9a3a':col};
  const solid=()=>typeof ART!=='undefined'&&!!ART&&!!ART.ok&&typeof document!=='undefined';
  // Nothing glows any more (the user's rules for the stone look: no glows, gloss, soft light or smooth gradients).
  // Drawing code elsewhere still calls FX.glow; it draws nothing.
  function glow(){}
  // The one soft light left: round the stars of a win (see cheer in ambient). Nothing else may use it.
  const LIGHTS={};
  function lightOf(col){
    let s=LIGHTS[col];if(s!==undefined)return s;
    s=null;
    try{
      const cv=document.createElement('canvas');cv.width=cv.height=64;
      const c=cv.getContext('2d'),gr=c.createRadialGradient(32,32,0,32,32,32),v=rgbOf(col),m=v.map(x=>Math.round(x+(255-x)*.6));
      gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.16,'rgba('+m+',.9)');gr.addColorStop(.42,'rgba('+v+',.38)');gr.addColorStop(.72,'rgba('+v+',.1)');gr.addColorStop(1,'rgba('+v+',0)');
      c.fillStyle=gr;c.fillRect(0,0,64,64);s=cv;
    }catch(err){s=null}
    return LIGHTS[col]=s;
  }

  // ----- making particles -----
  const cnt=n=>{n*=q*rate;const k=n|0;return k+(R()<n-k?1:0)};
  function put(k,add,L,x,y,vx,vy,life,s,col){
    if(P.length>=MAXP)return null;
    const p={k,add,L,x,y,vx,vy,life,max:life,s,col:tone(col),drag:0,g:0,rot:R()*TAU,vr:0,grow:0,tw:R()*TAU,to:-9,x2:0,y2:0,fol:-1};
    P.push(p);return p;
  }
  function fan(kind,add,L,x,y,n,col,o,d){
    o=o||{};
    const dir=o.dir||0,spread=o.spread===undefined?TAU:o.spread,lo=o.lo===undefined?d.lo:o.lo,hi=o.hi===undefined?d.hi:o.hi,
      life=o.life||d.life,size=o.size||d.size,jit=o.jit||0;
    for(let i=cnt(n);i>0;i--){
      const a=dir+(R()-.5)*spread,s=lo+R()*(hi-lo);
      const p=put(kind,add,L,x+(R()-.5)*jit,y+(R()-.5)*jit,Math.cos(a)*s,Math.sin(a)*s,life*(.6+.7*R()),size*(.7+.6*R()),Array.isArray(col)?col[(R()*col.length)|0]:col);
      if(!p)break;
      p.drag=o.drag===undefined?d.drag:o.drag;p.g=o.grav===undefined?d.grav:o.grav;p.vr=(R()-.5)*(d.vr||0);p.grow=d.grow||0;
    }
  }
  const sparks=(x,y,n,col,o)=>fan('spark',1,1,x,y,n,col,o,{lo:60,hi:210,life:.3,size:1.25,drag:3.2,grav:0});
  const embers=(x,y,n,col,o)=>fan('ember',1,1,x,y,n,flameOf(col),o,{lo:4,hi:26,life:.75,size:1.5,drag:.6,grav:-46});
  const stars=(x,y,n,col,o)=>fan('star',1,1,x,y,n,col,o,{lo:14,hi:80,life:.55,size:3.4,drag:3,grav:0});
  const flakes=(x,y,n,col,o)=>fan('flake',1,1,x,y,n,col||ICE,o,{lo:6,hi:34,life:.8,size:2.1,drag:1.4,grav:26,vr:3});
  const wisps=(x,y,n,col,o)=>fan('wisp',1,1,x,y,n,col,o,{lo:4,hi:22,life:.9,size:4.5,drag:.8,grav:-14,grow:3});
  // No dust and no smoke anywhere (Build 94). The user, of the round puffs Build 92 gave explosions, shockwaves,
  // bumps and many classes: "I don't like the smoke or dust clouds whatever those are. Like a few things have that and
  // they would look better without it." The names stay because classes ask for them; they draw nothing. Do not bring
  // puffs back under another name.
  const dust=()=>{},smoke=()=>{};
  const shards=(x,y,n,col,o)=>fan('shard',0,1,x,y,n,col,o,{lo:50,hi:190,life:.5,size:2.5,drag:2.4,grav:150,vr:16});
  const bubbles=(x,y,n,col,o)=>fan('bubble',0,1,x,y,n,col||VENOM,o,{lo:2,hi:10,life:.75,size:1.4,drag:.4,grav:-30,grow:.9});
  const plus=(x,y,n,col,o)=>fan('plus',0,1,x,y,n,col||'#8be07a',o,{lo:2,hi:12,life:.85,size:2.3,drag:.5,grav:-30});
  const drops=(x,y,n,col,o)=>fan('drop',0,1,x,y,n,col,o,{lo:25,hi:110,life:.5,size:1.5,drag:1.2,grav:230});
  const leaves=(x,y,n,col,o)=>fan('leaf',0,1,x,y,n,col||'#7fbf55',o,{lo:20,hi:90,life:.8,size:2.6,drag:2.2,grav:40,vr:9});
  const confetti=(x,y,n,col,o)=>fan('conf',0,1,x,y,n,col||['#ffd447','#ff6b6b','#6bd6ff','#9be86a','#f3ead6','#c99bff'],o,{lo:60,hi:210,life:1.1,size:2.2,drag:2.2,grav:150,vr:10});
  // Light is a white four-pointed glint, the one a weapon's hit makes; "flash" is kept as the name classes ask for.
  function glint(x,y,r,life){return put('glint',1,1,x,y,0,0,life||.1,r||5,'#ffffff')}
  function flash(x,y,r,col,life){return glint(x,y,Math.min(13,2.5+(r||10)*.36),Math.max(.09,(life||.14)*.75))}
  function slash(x,y,dir,len,col,life){const p=put('slash',1,1,x,y,0,0,life||.17,len,col||'#ffffff');if(p)p.rot=dir}
  function line(x,y,x2,y2,col,w,life){const p=put('line',1,1,x,y,0,0,life||.18,w||1.4,col||'#ffffff');if(p){p.x2=x2;p.y2=y2}}
  // a gun's muzzle: a white wedge for a few frames
  function muzzle(x,y,dir,len){const p=put('muzzle',1,1,x,y,0,0,.09,len||12,'#fff6dc');if(p)p.rot=dir}
  // FIRE (Build 94). Build 92's explosion was four flat jagged stars, one inside the other. The user: "The explosion
  // looks a bit unrealistic could be more realistic and nice looking, more fitting. Goes for everywhere it's used."
  // So fire is now a short film of a real-looking fireball, made once when the page loads: a turbulent ball (layered
  // noise that streams outward as it grows) coloured by how hot each spot is, from pale yellow at the heart through
  // orange to dark red at the cooling edge, which tears into holes and burns out. Edges are crisp and nothing glows.
  // Every explosion and every flame anywhere plays this film at its own size and turn (a tint for coloured ones).
  const FN=18,FS=104,TINTS={};let FIRE=null,fireCtx=null,fireN=0;
  const h3=(x,y,z)=>{let h=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,1440662683);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296};
  const lerp=(a,b,t)=>a+(b-a)*t;
  function vnoise(x,y,z){
    const xi=Math.floor(x),yi=Math.floor(y),zi=Math.floor(z),xf=x-xi,yf=y-yi,zf=z-zi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),w=zf*zf*(3-2*zf);
    return lerp(lerp(lerp(h3(xi,yi,zi),h3(xi+1,yi,zi),u),lerp(h3(xi,yi+1,zi),h3(xi+1,yi+1,zi),u),v),
                lerp(lerp(h3(xi,yi,zi+1),h3(xi+1,yi,zi+1),u),lerp(h3(xi,yi+1,zi+1),h3(xi+1,yi+1,zi+1),u),v),w);
  }
  const fbm=(x,y,z)=>vnoise(x,y,z)*.5+vnoise(x*2.03,y*2.03,z*1.7+7)*.27+vnoise(x*4.1,y*4.1,z*2.9+13)*.15+vnoise(x*8.3,y*8.3,z*4+29)*.08;
  const RAMP=[[0,62,18,12],[.14,146,34,15],[.32,222,78,20],[.52,255,146,28],[.74,255,212,84],[.95,255,246,214]];
  function fireFrame(){                                    // makes the next frame of the film; called once a frame until all are made
    try{
      if(!fireCtx){FIRE=document.createElement('canvas');FIRE.width=FN*FS;FIRE.height=FS;fireCtx=FIRE.getContext('2d')}
      const i=fireN,t=i/(FN-1),im=fireCtx.createImageData(FS,FS),d=im.data;
      const R0=.26+.74*(1-Math.pow(1-t,2.4)),cool=Math.pow(1-t,1.15),sc=2.3/(.55+t*.9),hole=(t-.3)*1.45;
      for(let y=0;y<FS;y++)for(let x=0;x<FS;x++){
        const dx=(x+.5)/FS*2-1,dy=(y+.5)/FS*2-1,rho=Math.hypot(dx,dy);
        if(rho>1)continue;
        const n=fbm(dx*sc+11,dy*sc+5,t*1.6),edge=R0*(.58+.66*n);
        if(rho>=edge)continue;
        const n2=fbm(dx*sc*1.8+40,dy*sc*1.8+17,t*2.4+3);
        if(n2<hole)continue;
        const heat=(1-Math.pow(rho/edge,1.7))*cool*1.3+(n2-.5)*.4-t*.12;
        let k=0;while(k<RAMP.length-2&&heat>RAMP[k+1][0])k++;
        const A=RAMP[k],B=RAMP[k+1],q=Math.max(0,Math.min(1,(heat-A[0])/(B[0]-A[0]))),o=(y*FS+x)*4;
        d[o]=A[1]+(B[1]-A[1])*q;d[o+1]=A[2]+(B[2]-A[2])*q;d[o+2]=A[3]+(B[3]-A[3])*q;d[o+3]=255;
      }
      fireCtx.putImageData(im,i*FS,0);fireN++;
    }catch(err){fireN=FN+1;FIRE=null}                      // no canvas to make it on (the tests): fire is simply not drawn
  }
  function fireOf(tint){
    if(fireN!==FN||!FIRE)return null;
    if(!tint)return FIRE;
    let T=TINTS[tint];
    if(T===undefined){
      T=null;
      try{T=document.createElement('canvas');T.width=FIRE.width;T.height=FIRE.height;const c=T.getContext('2d');c.drawImage(FIRE,0,0);c.globalCompositeOperation='source-atop';c.globalAlpha=.6;c.fillStyle=tint;c.fillRect(0,0,T.width,T.height)}catch(err){T=null}
      TINTS[tint]=T;
    }
    return T;
  }
  // One frame of the film for a class's own drawing (the Comet's trail and tail): ph 0 = just lit, 1 = burnt out.
  // It works in the game too, not only where FX.all is set. It answers false until the film has been made.
  let fireWant=false;
  function flame(g,x,y,r,ph,rot,tint){
    fireWant=true;
    const F=fireOf(tint||null);if(!F)return false;
    const fi=Math.max(0,Math.min(FN-1,Math.floor(ph*FN)));
    g.save();g.translate(x,y);if(rot)g.rotate(rot);g.drawImage(F,fi*FS,0,FS,FS,-r,-r,r*2,r*2);g.restore();
    return true;
  }
  // r is how far the fire reaches; tint is a colour for fire that is not fire-coloured (or nothing)
  function fireball(x,y,r,tint,life){const p=put('fball',1,1,x,y,0,0,life||.5,r,'#ffffff');if(p)p.cols=typeof tint==='string'?tint:null}
  // rays standing out from a point or a fighter (fol = 0 or 1): thin flat wedges, every other one pale
  function rays(x,y,r0,r1,n,col,life,fol){const p=put('rays',1,1,x,y,0,0,life||.6,r1,col||GOLDC);if(p){p.x2=r0;p.y2=n||10;p.fol=fol===0||fol===1?fol:-1}}
  // lights that fly to a fighter (to = 0 or 1) or to a point (to = -2, with tx,ty) and vanish on arrival
  function seek(x,y,to,n,col,tx,ty,o){
    o=o||{};
    for(let i=cnt(n);i>0;i--){
      const a=R()*TAU,s=40+R()*90,p=put('seek',1,1,x+(R()-.5)*(o.jit||10),y+(R()-.5)*(o.jit||10),Math.cos(a)*s,Math.sin(a)*s,o.life||1.1,(o.size||1.7)*(.8+.5*R()),col);
      if(!p)break;p.to=to;p.x2=tx||0;p.y2=ty||0;p.grow=120+R()*120;
    }
  }
  function wave(x,y,r0,r1,life,col,w,fill){if(W.length<70)W.push({x,y,r0,r1,life,max:life,col:tone(col||'#ffffff'),w:w||2})}
  // a burn on the floor: the same dotted soot a knockout leaves, fading after a few seconds
  const SOOTS={};
  function scorch(x,y,r,col,life){
    if(!solid()||DEC.length>=14)return;
    try{
      const b=Math.max(10,Math.round((r||20)/5)*5),A=SOOTS[b]||(SOOTS[b]=[]);
      if(A.length<3)A.push(sootPic(b));
      DEC.push({x:Math.round(x),y:Math.round(y),r:b,pic:A[(R()*A.length)|0],life:life||4,max:life||4});
    }catch(err){}
  }
  // loose chips of stone (or ice, or steel): the same solid, lit chips a weapon knocks off, which land and fade
  function chips(x,y,n,paint,sp,size){
    if(!solid()||!lastM||RUB.length>120)return;
    try{
      if(rubOf!==lastM){RUB.length=0;SOOT.length=0;rubOf=lastM}
      for(let i=0;i<n;i++){const a=R()*TAU;RUB.push(piece(TET,x,y,4+R()*10,(1+R()*1.3)*(size||1),paint,1,a,(sp||90)*(.4+R()),60+R()*170,0,0,.5+R()*.5))}
    }catch(err){}
  }
  function squash(i,th,k){if(api.calm||!(i===0||i===1))return;const s=SQ[i];if(s.t<.05&&s.k>k)return;s.t=0;s.k=Math.min(.2,k);s.th=th}
  function due(i,tag,perSec,dt){
    const A=ACC[i]||(ACC[i]={});
    let v=(A[tag]||0)+perSec*dt*q*(.6+.4*rate);
    const n=v|0;A[tag]=v-n;return n>6?6:n;
  }
  function word(i,id,x,y,txt,col,big,gapS){
    const key=i+id;
    if(clock-(SAID[key]||-9)<(gapS||1.1))return;
    SAID[key]=clock;if(api.say)api.say(x,y,txt,col,big);
  }
  const kick=n=>{if(api.kick)api.kick(n)};
  const rim=(f,a,k)=>[f.x+Math.cos(a)*f.r*(k||1),f.y+Math.sin(a)*f.r*(k||1)];

  // ----- big set pieces, shared by events and by classes -----
  // All in the stone look (Build 92): flat colours, hard edges, light is white, nothing glows.
  function explode(x,y,r,col){
    r=r||34;
    const c=col&&col!=='#ffb347'?tone(col):'#ffffff',tint=c==='#ffffff'?null:c;
    scorch(x,y,r*.8,null,5);                               // the burn it leaves, under everything
    fireball(x,y,r*1.3,tint,.5+r*.003);
    sparks(x,y,r*.4,tint||'#ffe9a8',{lo:130,hi:380,life:.28,size:1.2});
    embers(x,y,r*.5,tint,{lo:50,hi:210,jit:r*.3,life:.7,grav:0,drag:2.4,size:1.3});      // burning bits thrown clear
    chips(x,y,Math.round(3+r*.12),GREYC,130,1);  }
  function frost(x,y,r,n){
    n=n||10;r=r||24;
    shards(x,y,n*.8,['#f1f9ff','#9ccbe8'],{lo:50,hi:150,size:2.6,grav:60,jit:r*.6});flakes(x,y,n*.6,ICE,{jit:r});
    wave(x,y,r*.5,r*1.2,.26,'#cfeaf8',1.6);
  }
  function fire(x,y,n,col){
    n=n||8;
    const c=col?tone(col):'#ffffff',tint=c==='#ffffff'||c==='#ff8a3a'?null:c;
    for(let k=Math.max(1,Math.round(n/4));k>0;k--)fireball(x+(R()-.5)*9,y+(R()-.5)*9,5+R()*4,tint,.34+R()*.14);      // small flames, the same fire as an explosion
    embers(x,y,n*.6,tint,{jit:8,size:1.1});
  }
  function splash(x,y,n,col){
    n=n||8;
    drops(x,y,n,col,{dir:-1.57,spread:2.6,lo:50,hi:150});wave(x,y,2,13,.24,col,1.4);
  }
  function poof(){}                                        // was a burst of dust: gone with the rest (see dust above)
  function shatter(x,y,n,col,r){
    shards(x,y,n||10,col,{lo:70,hi:230});sparks(x,y,(n||10)*.4,'#ffffff',{lo:60,hi:180,life:.2,size:1});glint(x,y,Math.min(8,(r||16)*.4),.1);
  }
  function holy(x,y,r,col){
    col=col||GOLDC;r=r||30;
    rays(x,y,r*.3,r*1.05,8,col,.45);stars(x,y,6,col,{lo:20,hi:80,grav:-40,life:.7});
  }
  function dark(x,y,r,col){
    col=col||'#b48cff';r=r||26;
    wave(x,y,r*1.3,r*.3,.34,col,1.6);wisps(x,y,7,col,{jit:r});
  }
  function zapEnd(x,y,col){
    glint(x,y,6,.1);sparks(x,y,6,col||'#ffffff',{lo:70,hi:230,life:.18,size:1});
  }

  // ----- what each simulation event looks like -----
  const GUNS={blaster:1,pirate:1,cowboy:1,mech:1,railgun:1,engineer:1,drone:1};      // only a gun has a muzzle flash; a bow, a thrown axe or a tongue has none
  const W1='#ffffff';
  function on(e,m){
    if(!m)return;
    if(m!==lastM){lastM=m;reset(false)}
    const k=e.k,own=e.i>=0?m.f[e.i]:null,col=own?own.col:'#fff4c2';
    // A class can have one of its effects left out: FX.mute.jugger={ring:1,'fx:wave':1}. Set by the drawing files
    // (brawl-parts2.js and later) when the user asks for an effect of a class to go; text:1 also hides its words.
    const MU=own&&api.mute[own.key];
    if(MU&&k!=='hit'&&k!=='ko'&&k!=='wall'&&(MU[k]||(k==='fx'&&MU['fx:'+e.n])))return;
    if(k==='hit'){
      const v=own;if(!v)return;
      hitFx(e,v,m);                                          // the weapon hit of Build 87, unchanged
      if(e.ind||v.gone)return;
      const s=m.f[1-v.i];
      let cx=e.cx,cy=e.cy,far=false;
      if(cx===undefined){
        const ax=e.ax===undefined?(s?s.x:e.x+1):e.ax,ay=e.ay===undefined?(s?s.y:e.y):e.ay,d=Math.hypot(ax-e.x,ay-e.y)||1;
        cx=e.x+(ax-e.x)/d*v.r;cy=e.y+(ay-e.y)/d*v.r;far=!s||s.gone||d>v.r+s.r+8;
      }
      const out=Math.atan2(cy-e.y,cx-e.x);
      if(far){glint(cx,cy,5.5,.12);sparks(cx,cy,5,W1,{dir:out,spread:2.2,lo:60,hi:170,life:.2,size:1.1});try{chips(cx,cy,2,paintOf(v,v.col),80,v.r/24)}catch(err){}}      // hurt from afar: a small glint where it struck
      if(e.crit){                                            // a critical hit: a big glint that lingers, a thin ring, more streaks
        glint(cx,cy,13,.24);wave(cx,cy,5,30,.26,W1,1.8);sparks(cx,cy,10,W1,{dir:out,spread:2.6,lo:120,hi:320,life:.26,size:1.4});
      }
      const vp=v.p||{},sp=s&&s.p||{};
      if(vp.armor)sparks(cx,cy,.6+.5*vp.armor,STEEL,{dir:out,spread:1.6,lo:90,hi:200,life:.16,size:.9});
      if(vp.glass)shards(cx,cy,3,'#d8f4ff',{dir:out,spread:2.4,size:2});
      if(sp.heavyhit){dust(v.x,v.y,4,null,{jit:v.r});wave(v.x,v.y,v.r,v.r+12,.24,'#d9cdb4',1.6)}
    }
    else if(k==='heal'){
      const r=own?own.r:16;
      plus(e.x,e.y,3+Math.min(4,e.dmg/3),'#7ddc5a',{jit:r*1.5,size:3});
      if(e.fx!==undefined&&own)seek(e.fx,e.fy,own.i,2+Math.min(4,e.dmg/2),'#d8324a');
    }
    else if(k==='block'){shieldBreak(e,own,m)}              // Build 89, unchanged: the steel arcs break into chips
    else if(k==='revive'){
      const r=own?own.r:22;
      rays(e.x,e.y,r*1.05,r*2.3,12,GOLDC,.85,own?own.i:-1);wave(e.x,e.y,r*.6,r*2.6,.5,GOLDC,2.2);
      stars(e.x,e.y,10,GOLDC,{lo:20,hi:90,grav:-70,life:.9,jit:r});kick(3);
    }
    else if(k==='parry'){glint(e.x,e.y,6.5,.11);sparks(e.x,e.y,8,W1,{lo:90,hi:260,life:.22,size:1.1})}
    else if(k==='bump'){
      const a=m.f[0],b=m.f[1],th=Math.atan2(b.y-a.y,b.x-a.x);
      if(Math.hypot(e.x-a.x,e.y-a.y)<a.r*.6||Math.hypot(e.x-b.x,e.y-b.y)<b.r*.6)return;      // not two balls meeting: the Drummer's beat borrows this event for its sound, at its own middle
      for(let s=-1;s<2;s+=2)sparks(e.x,e.y,4,W1,{dir:th+s*1.5708,spread:.9,lo:70,hi:190,life:.2,size:1.2});
      dust(e.x,e.y,4,'#b3ac9d',{lo:14,hi:50,size:3});
    }
    else if(k==='wall'){if(own)wallHit(e,own)}              // Builds 85 and 86, unchanged: the wall lights up white
    else if(k==='ping'){glint(e.x,e.y,3,.08)}
    else if(k==='shot'){
      if(!own||e.quiet||!GUNS[own.key])return;
      const d=Math.hypot(e.x-own.x,e.y-own.y);
      if(d>own.r+46){glint(e.x,e.y,4,.08);return}            // fired by something it set down
      // the flash belongs at the gun's mouth, which is where the shot it has just fired is
      let b=null;for(let j=m.bullets.length-1;j>=0;j--)if(m.bullets[j].own===own.i){b=m.bullets[j];break}
      let a=own.aim||0,x=own.x+Math.cos(a)*(own.r+1),y=own.y+Math.sin(a)*(own.r+1);
      if(b&&Math.hypot(b.x-own.x,b.y-own.y)<own.r+60&&(b.vx||b.vy)){a=Math.atan2(b.vy,b.vx);x=b.x;y=b.y}
      else if(d>own.r*.6){a=Math.atan2(e.y-own.y,e.x-own.x);x=e.x;y=e.y}
      muzzle(x,y,a,13);smoke(x,y,1,'#8a857c',{dir:a,spread:.8,lo:10,hi:30,size:2.4,life:.4});
    }
    else if(k==='mine'){glint(e.x,e.y,3,.08)}
    else if(k==='boom'){explode(e.x,e.y,34);kick(4)}
    else if(k==='zap'){zapEnd(e.x2,e.y2)}
    else if(k==='fade'){
      const r=own?own.r:20;
      for(let j=0;j<8;j++){const a=j/8*TAU+R()*.4;dust(e.x+Math.cos(a)*r*.8,e.y+Math.sin(a)*r*.8,1,'#cfcbc2',{dir:a,spread:.5,lo:12,hi:40,size:3.4,life:.55})}
      wave(e.x,e.y,r+6,4,.3,W1,1.6);
    }
    else if(k==='appear'){
      const r=own?own.r:22;
      for(let j=0;j<7;j++){const a=j/7*TAU+R()*.4;dust(e.x+Math.cos(a)*r*.6,e.y+Math.sin(a)*r*.6,1,'#cfcbc2',{dir:a,spread:.5,lo:30,hi:70,size:3,life:.45})}
      wave(e.x,e.y,r*.4,r+12,.3,W1,1.8);
    }
    else if(k==='pull'){
      for(let i=cnt(22);i>0;i--){const a=R()*TAU,d=60+R()*50,p=put('seek',1,1,e.x+Math.cos(a)*d,e.y+Math.sin(a)*d,-Math.sin(a)*50,Math.cos(a)*50,1.05,1.3,W1);if(p){p.to=own&&Math.hypot(e.x-own.x,e.y-own.y)<own.r?own.i:-2;p.x2=e.x;p.y2=e.y;p.grow=90}}
    }
    else if(k==='blast'){
      const r=e.r||60;
      wave(e.x,e.y,8,r,.3,W1,3.2);wave(e.x,e.y,4,r*.8,.36,W1,1.2);
      sparks(e.x,e.y,14,W1,{lo:r*2.2,hi:r*4,life:.24,size:1.3});
      for(let j=0;j<8;j++){const a=j/8*TAU+R()*.5;dust(e.x+Math.cos(a)*r*.35,e.y+Math.sin(a)*r*.35,1,null,{dir:a,spread:.4,lo:r*1.2,hi:r*2.2,size:3.6,life:.5})}
      kick(3);
    }
    else if(k==='freeze'){frost(e.x,e.y,(own?own.r:22)+10,12)}
    else if(k==='spawn'){glint(e.x,e.y,4,.1)}
    else if(k==='pop'){shards(e.x,e.y,3,'#a8a59c',{lo:40,hi:120,size:1.8});dust(e.x,e.y,1.5,null,{lo:6,hi:24,size:2.6})}
    else if(k==='ring'){}                                   // a class marking how far something reaches with a circle: not drawn (the user: "also don't make them just circles either, goes for anything and everything")
    else if(k==='burst'){
      const n=e.n||10,c=e.col||W1;
      sparks(e.x,e.y,n,c,{lo:60,hi:210,life:.3});
      if(n>=8)glint(e.x,e.y,Math.min(9,4+n*.3),.1);
    }
    else if(k==='ko'){
      if(!own)return;
      const win=m.f[1-own.i];
      breakApart(own,col,win,e.x,e.y,m);                      // Build 85, unchanged: it bursts into chunks
      if(win&&win.hp>0)cheer={i:win.i,t:1.5};                 // the win
    }
    else if(k==='proc')proc(e,m);
    else if(k==='fx'){const fn=RECIPES[e.n];if(fn)fn(e,own,col,m)}
  }

  // ----- an upgrade doing its thing: e.i is whose upgrade it is -----
  function proc(e,m){
    const f=m.f[e.i];if(!f)return;
    const o=m.f[1-f.i],to=Math.atan2(o.y-f.y,o.x-f.x),x=e.x===undefined?o.x:e.x,y=e.y===undefined?o.y:e.y;
    const hx=o.x-Math.cos(to)*o.r*.8,hy=o.y-Math.sin(to)*o.r*.8;      // where f's hit lands on its rival
    switch(e.id){
      case 'thorns':{const p=rim(f,to);shards(p[0],p[1],4,'#9bcf5a',{dir:to,spread:.7,lo:170,hi:300,life:.3,size:2.6,grav:0});sparks(o.x-Math.cos(to)*o.r,o.y-Math.sin(to)*o.r,3,'#c8f08a',{lo:40,hi:120,life:.2});break}
      case 'poison':drops(hx,hy,4,VENOM,{dir:to+3.14,spread:2.4});wave(hx,hy,2,11,.22,VENOM,1.4);break;
      case 'frost':flakes(hx,hy,5,ICE,{jit:10});shards(hx,hy,2,ICE,{lo:40,hi:110,size:1.8,grav:60});wave(o.x,o.y,o.r+8,o.r,.26,'#9fe0ff',1.6);break;
      case 'ambush':word(f.i,'ambush',o.x,o.y,'Ambush','#c9a0ff',true);slash(hx,hy,to,o.r*1.7,'#c9a0ff',.24);slash(hx,hy,to+.6,o.r*1.3,'#ffffff',.2);dark(o.x,o.y,o.r*1.6);stars(hx,hy,6,'#c9a0ff');kick(3);break;
      case 'laststand':word(f.i,'laststand',f.x,f.y,'Last stand','#ff6a5a',true,9);wave(f.x,f.y,f.r,f.r*2.6,.5,'#ff5a4a',3.4,.3);embers(f.x,f.y,14,'#ff6a4a',{jit:f.r*1.6});flash(f.x,f.y,f.r*2.4,'#ff5a4a',.3);break;
      case 'execute':slash(hx,hy,to+.75,o.r*1.5,'#ff4a5a',.22);slash(hx,hy,to-.75,o.r*1.5,'#ff4a5a',.22);sparks(hx,hy,7,'#ff4a5a',{lo:80,hi:240,life:.3});break;
      case 'combo':{const n=e.n||1;stars(hx,hy,Math.min(4,n),GOLDC,{lo:20,hi:90});if(n>=3)word(f.i,'combo',o.x,o.y,'Combo ×'+n,GOLDC,n>=5,.9);break}
      case 'patient':word(f.i,'patient',o.x,o.y,'Patience','#f3ead6',true);flash(hx,hy,34,'#ffffff',.2);wave(hx,hy,5,44,.34,'#f3ead6',3,.3);stars(hx,hy,7,'#ffffff',{lo:40,hi:140});kick(2.5);break;
      case 'riposte':word(f.i,'riposte',o.x,o.y,'Riposte','#ff7a8a',true);slash(hx,hy,to+3.14,o.r*1.7,'#ff5a6e',.24);sparks(hx,hy,10,'#ff7a8a',{lo:90,hi:260});kick(2);break;
      case 'ricochet':word(f.i,'ricochet',o.x,o.y,'Ricochet','#7fe7ff');sparks(hx,hy,12,'#7fe7ff',{lo:90,hi:280});wave(hx,hy,4,34,.3,'#7fe7ff',2.4,.25);break;
      case 'giantkill':shards(hx,hy,5,o.col,{lo:70,hi:200,size:3.6});wave(o.x,o.y,o.r*.5,o.r+12,.3,'#c08cff',2.6);flash(hx,hy,16,'#c08cff',.16);break;
      case 'sunder':shards(hx,hy,3,'#ffb36b',{lo:50,hi:150,size:2});sparks(hx,hy,4,'#ffb36b',{lo:50,hi:150,life:.22});break;
      case 'decay':dark(o.x,o.y,o.r*1.8,'#b48cff');wisps(o.x,o.y,8,'#b48cff',{jit:o.r*1.5});break;
      case 'dodge':flash(f.x,f.y,f.r*1.7,f.col,.2);wave(f.x,f.y,f.r*1.5,f.r*.6,.24,'#ffffff',1.6);dust(f.x,f.y,4,null,{jit:f.r});
        for(let s=-1;s<2;s+=2)line(f.x+Math.cos(to+1.57)*f.r*s,f.y+Math.sin(to+1.57)*f.r*s,f.x+Math.cos(to+1.57)*(f.r+16)*s,f.y+Math.sin(to+1.57)*(f.r+16)*s,'#ffffff',1.6,.2);break;
      case 'plating':{const p=rim(f,to);sparks(p[0],p[1],4,STEEL,{dir:to,spread:1.4,lo:100,hi:240,life:.2,size:1});stars(p[0],p[1],1,STEEL,{lo:0,hi:6,life:.2,size:3.4});break}
      case 'brace':word(f.i,'brace',f.x,f.y,'Braced',STEEL);wave(f.x,f.y,f.r+12,f.r+2,.26,STEEL,3.4);sparks(f.x,f.y,6,STEEL,{lo:80,hi:200,jit:f.r});break;
      case 'rebound':wave(f.x,f.y,f.r+3,f.r+10,.3,'#9fc6ff',1.6);break;
      case 'clutch':{const p=rim(f,to);sparks(p[0],p[1],2.5,STEEL,{dir:to,spread:1.6,lo:80,hi:190,life:.18,size:1});break}
      case 'barrier':{const p=rim(f,to,1.25);
        if(e.n>0)sparks(p[0],p[1],2.5,GOLDC,{dir:to,spread:1.8,lo:60,hi:150,life:.18,size:1});
        else shards(f.x,f.y,6,GOLDC,{lo:60,hi:170,size:1.8,jit:f.r});break}
      case 'static':zapEnd(o.x,o.y);sparks(f.x,f.y,4,'#bff4ff',{lo:50,hi:150,life:.2,jit:f.r});break;
      case 'icyskin':frost(o.x,o.y,o.r,6);break;
      case 'mending':plus(f.x,f.y,3,'#8be07a',{jit:f.r});stars(x,y,3,'#b5ecae',{lo:10,hi:50});flash(x,y,10,'#7ddc5a',.16);break;
      case 'siphon':seek(o.x,o.y,f.i,4,'#ff6f91');line(o.x,o.y,f.x,f.y,'#ff6f91',1.4,.22);break;
      case 'adrenaline':word(f.i,'adrenaline',f.x,f.y,'Adrenaline','#ffd447',true,6);flash(f.x,f.y,f.r*2.4,'#ffd447',.24);wave(f.x,f.y,f.r,f.r*2.4,.4,'#ffd447',3,.25);sparks(f.x,f.y,14,'#ffd447',{lo:90,hi:260});break;
      case 'partingshot':word(f.i,'partingshot',f.x,f.y,'Parting shot','#ff6a5a',true);explode(f.x,f.y,54);kick(4);break;
      case 'lunge':{word(f.i,'lunge',f.x,f.y,'Lunge','#ffb347',false,2);wave(f.x,f.y,f.r*1.6,f.r*.7,.26,'#ffb347',2.4);flash(f.x,f.y,f.r*1.8,'#ffb347',.18);
        for(let s=0;s<5;s++){const off=(R()-.5)*f.r*1.8,bx=f.x-Math.cos(to)*(f.r+4)+Math.cos(to+1.57)*off,by=f.y-Math.sin(to)*(f.r+4)+Math.sin(to+1.57)*off,l=14+R()*20;line(bx,by,bx-Math.cos(to)*l,by-Math.sin(to)*l,'#ffd9a0',1.2,.26)}break}
      case 'keepaway':{const p=rim(f,to+3.14);sparks(p[0],p[1],3,'#d9e4f2',{dir:to,spread:1,lo:60,hi:140,life:.16,size:.9});break}
      case 'shoulder':{const cx=(f.x+o.x)/2,cy=(f.y+o.y)/2;flash(cx,cy,18,'#ffb347',.14);wave(cx,cy,4,30,.28,'#ffb347',3,.3);sparks(cx,cy,9,'#ffd27a',{dir:to,spread:2,lo:90,hi:260});dust(cx,cy,3);kick(2);break}
      case 'nova':stars(f.x,f.y,10,f.col,{lo:90,hi:240,life:.45});wave(f.x,f.y,f.r,84,.5,'#ffffff',1.2);kick(3);break;
      case 'concuss':stars(o.x,o.y-o.r,6,'#ffe66b',{lo:20,hi:70,jit:o.r,life:.7});wave(o.x,o.y,o.r*.6,o.r+12,.3,'#ffe66b',2.2);break;
      case 'wild':if(e.n>=1.5){confetti(hx,hy,8);stars(hx,hy,3,GOLDC)}else if(e.n<=.65)smoke(hx,hy,2,'#8a857c',{lo:6,hi:26});break;
      case 'bloodpact':{const p=rim(f,to+3.14);drops(p[0],p[1],3,'#d8324a',{dir:to+3.14,spread:1.6,lo:30,hi:90});break}
      case 'blitz':sparks(hx,hy,4,'#ffb347',{lo:80,hi:220,life:.24});break;
      case 'momentum':line(hx,hy,hx-Math.cos(to)*26,hy-Math.sin(to)*26,'#ffffff',2,.16);break;
    }
  }

  // ----- continuous effects, from the state of the fight -----
  function ambient(m,dt){
    if(!m)return;
    stateAmbient(m,dt);
    if(api.calm)return;
    const sudden=typeof SUDDEN==='number'&&m.t>SUDDEN&&!m.over,A=typeof AW==='number'?AW:360;
    if(!entered){                                           // the fighters arrive with a flourish
      entered=true;
      if(m.t<1.5)for(const f of m.f)dust(f.x,f.y+f.r*.5,5,null,{jit:f.r*1.3,lo:10,hi:40});       // they land in a little dust
    }
    if(sudden&&!sdOn){                                      // the moment the arena turns on both of them
      sdOn=true;const c=A/2;
      if(api.say)api.say(c,c+26,'Sudden death','#ff6a4a',true);
      wave(c,c,10,A*.75,.8,'#ff4a2a',3);kick(4);
      for(const f of m.f)embers(f.x,f.y,10,'#ff5a2a',{jit:f.r*2});
    }
    if(sudden){for(let n=due(0,'sd',9,dt);n>0;n--){const side=(R()*4)|0,t=R()*A;embers(side===0?t:side===1?t:side===2?3:A-3,side===0?A-3:side===1?3:t,1,'#ff5a2a',{life:1.1,lo:6,hi:30})}}
    for(const f of m.f){
      if(!(f.hp>0)){continue}
      const e=m.f[1-f.i],p=f.p||{},u=f.u||{},ep=e.p||{},eu=e.u||{},i=f.i,r=f.r,gone=f.gone;
      const L=typeof LOOKS!=='undefined'&&LOOKS[f.key];
      if(L&&L.amb){try{L.amb(f,e,m,dt)}catch(err){api.errors++;if(!api.lastError)api.lastError=f.key+': '+(err&&err.message||err)}}
      if(gone||m.over)continue;
      const sp=Math.hypot(f.vx,f.vy)||1,bx=-f.vx/sp,by=-f.vy/sp;      // "behind" the fighter
      const around=()=>{const a=R()*TAU;return rim(f,a,.75+R()*.4)};
      let n;
      // (poisoned, slowed and frozen are drawn on the fighter itself: brawl-looks.js and stateFront)
      if(f.regen>0&&f.hp<f.max-.5)for(n=due(i,'rg',1.2+f.regen*.35,dt);n>0;n--){const c=around();plus(c[0],c[1],1,'#8be07a')}
      if(f.last&&f.hp<f.max*.4)for(n=due(i,'ls',13,dt);n>0;n--){const c=around();embers(c[0],c[1],1,'#ff5a3a')}
      if(f.ambush>0)for(n=due(i,'am',6,dt);n>0;n--){const c=around();wisps(c[0],c[1],1,'#a67cff',{life:.6})}
      if(sudden)for(n=due(i,'sdf',5,dt);n>0;n--){const c=around();embers(c[0],c[1],1,'#ff7a3a')}
      if(p.blitz&&m.t<6)for(n=due(i,'bz',24,dt);n>0;n--)sparks(f.x+bx*r*.6+(R()-.5)*r,f.y+by*r*.6+(R()-.5)*r,1,R()<.5?'#ffb347':'#ffe27a',{dir:Math.atan2(by,bx),spread:.9,lo:20,hi:90,life:.3});
      if(p.slowburn){const st=Math.min(10,Math.floor(m.t/2));for(n=due(i,'sb',1.3*st,dt);n>0;n--){const c=around();embers(c[0],c[1],1,'#ff8a3a')}}
      if(p.momentum&&f.speed>180)for(n=due(i,'mo',Math.min(22,(f.speed-170)*.22),dt);n>0;n--)streak(f,bx,by,'#ffffff');
      if(p.faster&&sp>60)for(n=due(i,'fa',.9*p.faster,dt);n>0;n--){const off=(R()-.5)*r*1.5,x=f.x+bx*r*.7-by*off,y=f.y+by*r*.7+bx*off,l=4+R()*5;line(x,y,x+bx*l,y+by*l,'#a9a69c',.6,.12)}
      if(p.adrenaline&&u.adr){for(n=due(i,'ad',16,dt);n>0;n--){const c=around();sparks(c[0],c[1],1,'#ffd447',{lo:30,hi:110,life:.22})}for(n=due(i,'ad2',6,dt);n>0;n--)streak(f,bx,by,'#ffd447')}
      if(p.lunge&&m.t<(u.lgH||0))for(n=due(i,'lg',30,dt);n>0;n--)embers(f.x+bx*r*.5+(R()-.5)*r*1.2,f.y+by*r*.5+(R()-.5)*r*1.2,1,R()<.4?'#ffe27a':'#ff8a3a',{life:.4,lo:4,hi:30});
      if(p.ricochet&&m.t<(u.rcT||0))for(n=due(i,'rc',26,dt);n>0;n--)sparks(f.x+(R()-.5)*r*1.4,f.y+(R()-.5)*r*1.4,1,'#7fe7ff',{lo:10,hi:60,life:.26,size:1});
      if(p.riposte&&m.t<(u.rpT||0))for(n=due(i,'rp',10,dt);n>0;n--){const c=around();embers(c[0],c[1],1,'#ff5a6e',{life:.45})}
      if(p.patient&&m.t-(u.ptT===undefined?-9:u.ptT)>=2.5)for(n=due(i,'pt',3,dt);n>0;n--){const c=around();stars(c[0],c[1],1,'#ffffff',{lo:2,hi:12,size:3,life:.5})}
      if(p.sharper&&f.arms&&f.arms.length)for(n=due(i,'sh',.5+.35*p.sharper,dt);n>0;n--){const A0=f.arms[(R()*f.arms.length)|0],an=f.ang*A0.rate+A0.a,d=f.r+A0.l*(.5+R()*.5);stars(f.x+Math.cos(an)*d,f.y+Math.sin(an)*d,1,'#ffffff',{lo:0,hi:6,size:3.4,life:.3})}
      if(p.bloodpact)for(n=due(i,'bp',1.5,dt);n>0;n--)drops(f.x+(R()-.5)*r,f.y+r*.5,1,'#d8324a',{dir:1.57,spread:.5,lo:10,hi:40});
      if(p.glass)for(n=due(i,'gl',1.2,dt);n>0;n--){const c=around();stars(c[0],c[1],1,'#d8f4ff',{lo:0,hi:8,size:2.6,life:.35})}
      if(u.bar>0)for(n=due(i,'br',2.5,dt);n>0;n--){const a=R()*TAU;stars(f.x+Math.cos(a)*(r+7),f.y+Math.sin(a)*(r+7),1,GOLDC,{lo:0,hi:8,size:2.4,life:.4})}
      // what the rival's upgrades are doing to this fighter
      if(ep.decay&&m.t>6)for(n=due(i,'dc',7,dt);n>0;n--){const c=around();wisps(c[0],c[1],1,'#b48cff',{grav:18,life:.7})}
      if(ep.siphon&&!e.gone&&Math.hypot(e.x-f.x,e.y-f.y)<f.r+e.r+40)for(n=due(i,'si',5,dt);n>0;n--)seek(f.x,f.y,e.i,1,'#ff6f91',0,0,{jit:r,size:1.2});
    }
    if(cheer&&m.f[cheer.i]){
      cheer.t-=dt;const w=m.f[cheer.i];
      // The win is as it was before Build 84. Build 92 made it gold and white only, without the stars' light; the
      // user: "I think I like the old victory celebration stuff that happens." So: stars of gold and of the winner's
      // own colour rising round it, each with its soft light, and confetti of six colours thrown up from it.
      for(let n=due(cheer.i,'ch',26,dt);n>0;n--){
        const a=R()*TAU,b=R()*TAU,sp=20+R()*60,p=put('gstar',1,1,w.x+Math.cos(a)*w.r*1.4,w.y+Math.sin(a)*w.r*1.4,Math.cos(b)*sp,Math.sin(b)*sp,.8*(.6+.7*R()),3.4*(.7+.6*R()),GOLDC);
        if(p){p.col=R()<.6?GOLDC:w.col;p.drag=3;p.g=-60}
      }
      for(let n=due(cheer.i,'cf',14,dt);n>0;n--)confetti(w.x+(R()-.5)*w.r*2,w.y-w.r,1,null,{dir:-1.57,spread:1.8,lo:80,hi:220});
      if(cheer.t<=0)cheer=null;
    }
  }
  function streak(f,bx,by,col){
    const off=(R()-.5)*f.r*1.7,x=f.x+bx*f.r*.6-by*off,y=f.y+by*f.r*.6+bx*off,l=10+R()*16;
    line(x,y,x+bx*l,y+by*l,col,1,.2);
  }

  // ----- a fallen fighter explodes (Build 85; it broke along cracks in Builds 82 to 84) -----
  // The user asked for the knockout of the "Crypt" sample (the 3D art idea of Build 61's time): "When a unit dies have it
  // explode into pieces maybe similarly to the way it did in our Crypt art style idea before." Build 82 instead cut the
  // ball's picture into flat slabs that slid apart, and the user said: "The explosion effect when you die is not like the
  // crypt one, I want it more like that." So this is the Crypt's, seen from above: the ball is gone at once and eighteen
  // faceted chunks (eight-sided, uneven, like rough-cut rock) are thrown UP and outwards, tumbling, fall back under gravity, bounce two or three
  // times losing speed, and lie where they stop until the next fight. The sample's numbers, a little closer in: out at 45 to 170,
  // up at 130 to 330, gravity 600, 0.42 of the speed kept on a bounce. A chunk is solid: each face is lit by the arena's
  // lamp (hard, no glow), it throws a shadow that moves away from it as it rises, and it looks a little larger when high.
  // One side of a chunk is the fighter's paint (the ball's skin), the rest the bare stone inside; both carry a grain. Small chips fly with them and fade; a soot mark
  // stays on the floor; the fighter's weapons are thrown clear. The sample's burst of light and rings are left out (all
  // light effects of the old look are gone).
  // Needs brawl-art.js; without it nothing is drawn here (the tests take that path).
  const RUB=[],SOOT=[];let rubOf=null;                // the pieces and marks, and the fight they belong to: a new fight sweeps them away
  const LKL=Math.hypot(.5,.6,.62),LK=[-.5/LKL,-.6/LKL,.62/LKL],LKH=Math.hypot(LK[0],LK[1]),SHX=-LK[0]/LKH,SHY=-LK[1]/LKH;   // the lamp of brawl-art.js, and which way shadows fall
  // the two shapes: a rough eight-sided rock for the chunks, a four-sided splinter for the chips
  const OCT={v:[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],f:[[0,2,4],[2,1,4],[1,3,4],[3,0,4],[2,0,5],[1,2,5],[3,1,5],[0,3,5]]};
  const TET={v:[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]].map(v=>v.map(c=>c/1.732)),f:[[0,1,2],[0,3,1],[0,2,3],[1,3,2]]};
  const INNER=[128,125,118],PV=[0,1,2,3,4,5].map(()=>[0,0,0]);
  let GRAIN=null;                                      // a speckle laid over every face, so a chunk is stone and not plastic
  function grain(g){
    if(GRAIN!==null)return GRAIN;
    try{
      const N=64,cv=document.createElement('canvas');cv.width=cv.height=N;const c=cv.getContext('2d'),im=c.createImageData(N,N),d=im.data;
      for(let i=0;i<N*N;i++){const q=Math.random(),o=i*4,dark=q<.5;d[o]=d[o+1]=d[o+2]=dark?0:255;d[o+3]=q<.07?70:q<.5?(.5-q)*56:q>.95?46:(q-.5)*26}
      c.putImageData(im,0,0);
      GRAIN=g.createPattern(cv,'repeat')||false;
    }catch(err){GRAIN=false}
    return GRAIN;
  }
  // the colour a fighter's paint shows in the arena: the average of its own picture away from the emblem
  function paintOf(f,col){
    try{
      const pic=ART.pictureOf(f,col),N=24,cv=document.createElement('canvas');cv.width=cv.height=N;
      const c=cv.getContext('2d');c.drawImage(pic,0,0,N,N);
      const d=c.getImageData(0,0,N,N).data;let r=0,g=0,b=0,n=0;
      for(let y=0;y<N;y++)for(let x=0;x<N;x++){
        const q=Math.hypot(x-(N-1)/2,y-(N-1)/2)/(N/2),i=(y*N+x)*4;
        if(q<.62||q>.86||d[i+3]<250)continue;
        r+=d[i];g+=d[i+1];b+=d[i+2];n++;
      }
      if(n>8)return [r/n*1.12,g/n*1.12,b/n*1.12];
    }catch(err){}
    const h=/^#?([0-9a-f]{6})$/i.exec(String(col||''));if(h){const v=parseInt(h[1],16);return [(v>>16&255)*.85,(v>>8&255)*.85,(v&255)*.85]}
    return [150,150,150];
  }
  // the soot left where it burst: a small dark picture made dot by dot, one dot to an arena unit like the floor's bricks
  function sootPic(r){
    const N=Math.max(16,Math.round(r*2)),cv=document.createElement('canvas');cv.width=cv.height=N;
    const c=cv.getContext('2d'),im=c.createImageData(N,N),d=im.data,lobes=[];
    for(let i=0;i<7;i++){const a=Math.random()*TAU,q=Math.random()*.42;lobes.push([.5+Math.cos(a)*q,.5+Math.sin(a)*q,.2+Math.random()*.22])}
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){
      let v=0;for(const L of lobes){const q=Math.hypot(x/N-L[0],y/N-L[1])/L[2];if(q<1)v=Math.max(v,1-q)}
      v=v*1.5+(Math.random()-.5)*.5;
      const a=v>1?.5:v>.62?.36:v>.32?.2:v>.14?.09:0,i=(y*N+x)*4;
      d[i]=8;d[i+1]=8;d[i+2]=10;d[i+3]=a*255;
    }
    c.putImageData(im,0,0);
    return cv;
  }
  // a piece of the ball: shape = OCT or TET, size = how far its corners are from its middle, paint and how much of it
  // is painted (the share of its faces, all on one side)
  function piece(shape,x,y,z,size,paint,part,dir,sp,up,bx,by,life){
    const rnd=()=>{const a=Math.random()*2-1,b=Math.random()*2-1,c=Math.random()*2-1,l=Math.hypot(a,b,c)||1;return [a/l,b/l,c/l]},ax=rnd(),side=rnd();
    const sq=[.75+Math.random()*.5,.75+Math.random()*.5,.6+Math.random()*.4];
    const off=()=>(Math.random()-.5)*size*.5;            // no two corners alike, so it is a rock and not a cut gem
    const v=shape.v.map(t=>{const j=size*(.7+Math.random()*.6);return [t[0]*j*sq[0]+off(),t[1]*j*sq[1]+off(),t[2]*j*sq[2]+off()*.6]});
    const cols=shape.f.map(F=>{
      const mx=(v[F[0]][0]+v[F[1]][0]+v[F[2]][0])/3,my=(v[F[0]][1]+v[F[1]][1]+v[F[2]][1])/3,mz=(v[F[0]][2]+v[F[1]][2]+v[F[2]][2])/3,ml=Math.hypot(mx,my,mz)||1;
      const skin=(mx*side[0]+my*side[1]+mz*side[2])/ml>1-2*part,c=skin?paint:INNER,j=.9+Math.random()*.2;
      return [c[0]*j,c[1]*j,c[2]*j];
    });
    return {k:0,x,y,z,size,vx:Math.cos(dir)*sp+bx,vy:Math.sin(dir)*sp+by,vz:up,ax:ax[0],ay:ax[1],az:ax[2],th:Math.random()*TAU,
      w:(Math.random()<.5?-1:1)*(3+Math.random()*8),rest:false,cols,life,max:life,v,f:shape.f,big:shape===OCT};
  }
  function breakApart(f,col,win,x,y,m){
    if(typeof ART==='undefined'||!ART||!ART.ok||typeof document==='undefined')return false;
    try{
      if(rubOf!==m){RUB.length=0;SOOT.length=0;rubOf=m}
      const r=f.r,k=r/24,paint=paintOf(f,col);
      // the blow comes from the winner: everything is carried a little that way
      let bx=0,by=0;if(win){const d=Math.hypot(x-win.x,y-win.y)||1;bx=(x-win.x)/d*28;by=(y-win.y)/d*28}
      for(let i=0;i<18;i++){
        const a=i/18*TAU+Math.random()*.6,d=Math.random()*r*.5;
        RUB.push(piece(OCT,x+Math.cos(a)*d,y+Math.sin(a)*d,r*(.5+Math.random()*.9),(5.5+Math.random()*5.5)*k,paint,.62,a+(Math.random()-.5)*.9,45+Math.random()*125,130+Math.random()*200,bx,by,0));
      }
      for(let i=0;i<30;i++){                                 // chips: fast, small, gone in a second
        const a=Math.random()*TAU,d=Math.random()*r*.7;
        RUB.push(piece(TET,x+Math.cos(a)*d,y+Math.sin(a)*d,r*(.4+Math.random()),(1.2+Math.random()*1.6)*k,paint,.6,a,80+Math.random()*220,90+Math.random()*330,bx,by,.75+Math.random()*.6));
      }
      // its weapons fly off the way they were pointing, spinning
      if(f.arms&&ART.strip&&ART.HELD)for(const A of f.arms){
        const T=ART.strip(ART.pick(f,A));if(!T||T.loose)continue;
        const an=f.ang*(A.rate||1)+A.a,c=Math.cos(an),s=Math.sin(an),sp=70+Math.random()*60;
        RUB.push({k:1,x:x+c*r*.9,y:y+s*r*.9,z:0,a:an,vx:c*sp+bx*1.4,vy:s*sp+by*1.4,va:(Math.random()<.5?-1:1)*(4+Math.random()*5),T,len:A.l+r*.1});
      }
      SOOT.push({x:Math.round(x),y:Math.round(y),r:Math.round(r*1.55),pic:sootPic(r*1.55)});
      return true;
    }catch(err){return false}
  }
  function moveRubble(dt){
    const lo=3,hi=(typeof AW==='number'?AW:260)-3,slide=Math.exp(-3.4*dt),stop=Math.exp(-9*dt);
    for(let i=RUB.length-1;i>=0;i--){
      const p=RUB[i];
      if(p.k===1){p.a+=p.va*dt;p.vx*=slide;p.vy*=slide;p.va*=slide}
      else{
        if(p.max){p.life-=dt;if(p.life<=0){RUB.splice(i,1);continue}}
        if(p.rest){p.vx*=stop;p.vy*=stop;p.w*=stop}
        else{
          p.vz-=600*dt;p.z+=p.vz*dt;
          if(p.z<=0){p.z=0;if(p.vz>-48){p.rest=true;p.vz=0}else{p.vz*=-.42;p.vx*=.72;p.vy*=.72;p.w*=.7}}
        }
        p.th+=p.w*dt;
      }
      p.x+=p.vx*dt;p.y+=p.vy*dt;
      if(p.x<lo){p.x=lo;p.vx=Math.abs(p.vx)*.4}else if(p.x>hi){p.x=hi;p.vx=-Math.abs(p.vx)*.4}
      if(p.y<lo){p.y=lo;p.vy=Math.abs(p.vy)*.4}else if(p.y>hi){p.y=hi;p.vy=-Math.abs(p.vy)*.4}
    }
  }
  // turns a chunk's corners to where they are now (into PV) and returns how much larger it looks for being off the floor
  function turn(p){
    const c=Math.cos(p.th),s=Math.sin(p.th),ax=p.ax,ay=p.ay,az=p.az;
    for(let i=0;i<p.v.length;i++){
      const v=p.v[i],d=(ax*v[0]+ay*v[1]+az*v[2])*(1-c),o=PV[i];
      o[0]=v[0]*c+(ay*v[2]-az*v[1])*s+ax*d;o[1]=v[1]*c+(az*v[0]-ax*v[2])*s+ay*d;o[2]=v[2]*c+(ax*v[1]-ay*v[0])*s+az*d;
    }
    return 1+p.z/210;
  }
  function chunkShadow(g,p){
    const sc=turn(p),h=p.z*.6+p.size*.32,ox=p.x+SHX*h,oy=p.y+SHY*h;
    g.globalAlpha=.55/(1+p.z/70)*(p.max?Math.min(1,p.life/.3):1);
    g.beginPath();
    for(const F of p.f){
      const A=PV[F[0]],B=PV[F[1]],C=PV[F[2]],fl=(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0])<0;   // all wound the same way, so they fill as one shape
      g.moveTo(ox+A[0]*sc,oy+A[1]*sc);
      if(fl){g.lineTo(ox+C[0]*sc,oy+C[1]*sc);g.lineTo(ox+B[0]*sc,oy+B[1]*sc)}else{g.lineTo(ox+B[0]*sc,oy+B[1]*sc);g.lineTo(ox+C[0]*sc,oy+C[1]*sc)}
      g.closePath();
    }
    g.fill();
  }
  // a chunk as a solid thing: each face that is turned to the sky, lit by the lamp. Drawn four times finer than the
  // arena's units so the grain is fine; the grain is fixed to the chunk's place, not to the floor.
  function chunk(g,p){
    const Z=4,sc=turn(p)*Z,n=p.v.length,gr=p.big?grain(g):null;
    let mx=0,my=0,mz=0;for(let i=0;i<n;i++){mx+=PV[i][0];my+=PV[i][1];mz+=PV[i][2]}mx/=n;my/=n;mz/=n;
    g.save();g.translate(p.x,p.y);g.scale(1/Z,1/Z);g.lineWidth=1;
    const al=p.max?Math.min(1,p.life/.3):1;
    for(let i=0;i<p.f.length;i++){
      const F=p.f[i],A=PV[F[0]],B=PV[F[1]],C=PV[F[2]];
      let nx=(B[1]-A[1])*(C[2]-A[2])-(B[2]-A[2])*(C[1]-A[1]),ny=(B[2]-A[2])*(C[0]-A[0])-(B[0]-A[0])*(C[2]-A[2]),nz=(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0]);
      if(nx*((A[0]+B[0]+C[0])/3-mx)+ny*((A[1]+B[1]+C[1])/3-my)+nz*((A[2]+B[2]+C[2])/3-mz)<0){nx=-nx;ny=-ny;nz=-nz}
      if(nz<=0)continue;                                     // this face is turned to the floor
      const nl=Math.hypot(nx,ny,nz)||1,lit=Math.max(0,(nx*LK[0]+ny*LK[1]+nz*LK[2])/nl),sh=.34+1.06*lit,q=p.cols[i];
      const col='rgb('+Math.min(255,q[0]*sh|0)+','+Math.min(255,q[1]*sh|0)+','+Math.min(255,q[2]*sh|0)+')';
      g.globalAlpha=al;g.fillStyle=col;g.strokeStyle=col;
      g.beginPath();g.moveTo(A[0]*sc,A[1]*sc);g.lineTo(B[0]*sc,B[1]*sc);g.lineTo(C[0]*sc,C[1]*sc);g.closePath();g.fill();g.stroke();
      if(gr){g.fillStyle=gr;g.fill()}
    }
    g.restore();
  }
  const byHeight=(a,b)=>(a.z||0)-(b.z||0);
  // on the floor: the soot, every shadow, the dropped weapons and the chunks that have landed
  function drawRubble(g){
    if(!RUB.length&&!SOOT.length)return;
    g.save();g.globalCompositeOperation='source-over';g.globalAlpha=1;g.lineJoin='round';g.lineWidth=.3;
    const sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;
    for(const s of SOOT)g.drawImage(s.pic,s.x-s.r,s.y-s.r,s.r*2,s.r*2);
    g.imageSmoothingEnabled=sm;
    g.fillStyle='#000';
    for(const p of RUB)if(p.k===0)chunkShadow(g,p);
    for(const p of RUB){
      if(p.k===1){                                           // a dropped weapon: its shadow, then itself
        const T=p.T,k=p.len/170,fw=T.fw*k,fh=T.fh*k,gx=17*k;
        g.save();g.globalAlpha=.45;g.translate(p.x+1,p.y+1.4);g.rotate(p.a);g.drawImage(T.sh,0,0,T.fw,T.fh,-gx,-fh/2,fw,fh);g.restore();
        g.save();g.globalAlpha=1;g.translate(p.x,p.y);g.rotate(p.a);g.drawImage(T.img,0,0,T.fw,T.fh,-gx,-fh/2,fw,fh);g.restore();
      }else if(p.z<3)chunk(g,p);
    }
    g.restore();
  }
  // in the air, over the fighters: the chunks still flying, the lowest first
  function drawFlying(g){
    if(!RUB.length)return;
    g.save();g.globalCompositeOperation='source-over';g.lineJoin='round';g.lineWidth=.3;
    RUB.sort(byHeight);
    for(const p of RUB)if(p.k===0&&p.z>=3)chunk(g,p);
    g.restore();
  }

  // ----- the wall lights up where a fighter bounces off it (Build 85) -----
  // The user: "Let's add the wall bouncing effect, let's have it light up that part of the wall when it bounces off".
  // This only keeps the list of recent bounces; brawl-looks.js draws them, because the wall's picture is there
  // (wallLight). Each: where on the wall, which way the wall faces, the fighter's size, how hard (0..1). The light is
  // white whoever bounced (Build 86, the user: "it should just be white").
  const WH=[];
  function wallHit(e,own){
    if(!own||own.gone)return;                              // a fighter that has faded from sight stays hidden
    if(WH.length>=10)WH.shift();
    WH.push({x:e.x,y:e.y,nx:e.nx,ny:e.ny,r:own.r,k:Math.min(1,.6+Math.hypot(own.vx||0,own.vy||0)/420),life:.5,max:.5});
  }
  function moveWall(dt){for(let i=WH.length-1;i>=0;i--){WH[i].life-=dt;if(WH[i].life<=0)WH.splice(i,1)}}

  // ----- a weapon lands (Build 87) -----
  // The user, picking from the list of effects still missing: "Okay go for the weapon hits". Where the weapon (or a
  // shot, or a body whose touch hurts) meets the fighter: a burst of short WHITE streaks thrown outward from that exact
  // point, a small white glint on it for a tenth of a second, and a few chips of the victim's own painted stone knocked
  // off, which fly, land and fade like the chips of a knockout. A harder blow throws more of each. No colour but white
  // in the light (the wall's light taught that: "it should just be white"), no soft glow, no ring, no shake, no pause.
  // The simulation says where the hit landed (the hit event's cx, cy); a touch is placed where the two bodies meet.
  const SPK=[],PAINTS=typeof WeakMap!=='undefined'?new WeakMap():null;
  function hitFx(e,v,m){
    if(e.ind||!v||v.gone||!(e.dmg>0))return;
    if(typeof ART==='undefined'||!ART||!ART.ok||typeof document==='undefined')return;
    try{
      let cx=e.cx,cy=e.cy;
      if(cx===undefined){
        const s=m.f[1-v.i];if(!s||s.gone)return;
        const d=Math.hypot(e.ax-e.x,e.ay-e.y)||1;if(d>v.r+s.r+8)return;      // not a touch: an effect of its own, not yet put back
        cx=e.x+(e.ax-e.x)/d*v.r;cy=e.y+(e.ay-e.y)/d*v.r;
      }
      const out=Math.atan2(cy-e.y,cx-e.x),str=Math.min(1.25,.35+.65*Math.min(1,e.dmg/Math.max(1,v.max)*5)+(e.crit?.25:0));
      if(SPK.length>90)SPK.splice(0,SPK.length-90);
      for(let i=0,n=4+Math.round(7*str);i<n;i++){
        const a=out+(Math.random()-.5)*2.3,sp=(70+Math.random()*170)*(.6+.6*str),t=.12+Math.random()*.14;
        SPK.push({g:0,x:cx,y:cy,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,len:.03+Math.random()*.035,w:.5+Math.random()*.5+.3*str,life:t,max:t});
      }
      SPK.push({g:1,x:cx,y:cy,r:3.5+5*str,a:Math.random()*TAU,life:.1,max:.1});
      if(rubOf!==m){RUB.length=0;SOOT.length=0;rubOf=m}
      if(RUB.length<110){
        let paint=PAINTS&&PAINTS.get(v);if(!paint){paint=paintOf(v,v.col);if(PAINTS)PAINTS.set(v,paint)}
        for(let i=0,n=1+Math.round(4*str);i<n;i++){
          const a=out+(Math.random()-.5)*1.7;
          RUB.push(piece(TET,cx,cy,v.r*(.3+Math.random()*.6),(1+Math.random()*1.2)*(v.r/24)*(.8+.5*str),paint,.6,a,45+Math.random()*130,60+Math.random()*170,0,0,.6+Math.random()*.5));
        }
      }
    }catch(err){}
  }
  function moveHits(dt){
    const drag=Math.exp(-7*dt);
    for(let i=SPK.length-1;i>=0;i--){
      const p=SPK[i];p.life-=dt;if(p.life<=0){SPK.splice(i,1);continue}
      if(!p.g){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=drag;p.vy*=drag}
    }
  }
  function drawHits(g){
    if(!SPK.length)return;
    g.save();g.globalCompositeOperation='source-over';g.strokeStyle='#fff';g.fillStyle='#fff';g.lineCap='round';
    for(const p of SPK){
      const k=p.life/p.max;
      if(p.g){                                               // the glint: a thin four-pointed star, shrinking
        const r=p.r*(.45+.55*k),c=Math.cos(p.a),s=Math.sin(p.a),q=r*.16;
        g.globalAlpha=Math.min(1,k*1.6);g.beginPath();
        for(let j=0;j<8;j++){const an=j*Math.PI/4,d=j%2?q:r,ux=Math.cos(an)*d,uy=Math.sin(an)*d,x=p.x+ux*c-uy*s,y=p.y+ux*s+uy*c;if(j)g.lineTo(x,y);else g.moveTo(x,y)}
        g.closePath();g.fill();
      }else{
        g.globalAlpha=Math.min(1,k*1.4);g.lineWidth=p.w*(.4+.6*k);
        g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x-p.vx*p.len,p.y-p.vy*p.len);g.stroke();
      }
    }
    g.restore();
  }

  // ----- states on a fighter (Build 88) -----
  // The user, from the list of effects still missing: "And work on states on a fighter". Until now nothing showed that
  // a fighter was poisoned, slowed, frozen, shielded or enraged. Each is a solid thing on or round the ball, in flat
  // colours with hard edges like the stone and its chips (no glow, no soft ring, no tint of the fighter's colour):
  //   poisoned  (not here) Build 88 drew green ooze on the rim that dripped; the user: "For the poison I like the old
  //             bubbles we had". So the old green ring and rising bubbles in brawl-looks.js are back, unchanged.
  //   slowed    ice spikes stand out from the rim
  //   frozen    the whole ball is cased in a block of ice (in stone, when it was Medusa's doing); it shatters at the end
  //   shielded  six thin steel arcs circle the ball while the shield is ready, and a blocked hit breaks them. Build 88
  //             had heavier plates that came back one at a time; the user: "For the the shield there should be no
  //             recharge visual and the visual should be more subtle". Nothing is drawn while it recharges.
  //   enraged   flames stand out behind the ball: the Berserker's grow as its health falls; Last stand burns at full
  const ICEC=[204,230,246],STEELC=[176,184,194],GREYC=[142,140,133];
  const STS=[{stun:false,stone:false},{stun:false,stone:false}];
  const CASE=[1.1,1.19,1.07,1.17,1.09,1.2,1.08,1.16,1.12];        // the casing's corners, as shares of the ball's radius
  function scatter(f,m,paint,n,sp){
    if(typeof ART==='undefined'||!ART||!ART.ok||typeof document==='undefined'||RUB.length>130)return;
    if(rubOf!==m){RUB.length=0;SOOT.length=0;rubOf=m}
    for(let i=0;i<n;i++){
      const a=i/n*TAU+Math.random()*.5;
      RUB.push(piece(TET,f.x+Math.cos(a)*f.r,f.y+Math.sin(a)*f.r,f.r*(.3+Math.random()*.6),(1.3+Math.random()*1.5)*f.r/24,paint,1,a,sp*(.5+Math.random()),50+Math.random()*150,0,0,.5+Math.random()*.5));
    }
  }
  function stateAmbient(m,dt){
    if(!m)return;if(m!==lastM){lastM=m;reset(false)}
    for(const f of m.f){
      const S=STS[f.i];if(!S)continue;
      const live=f.hp>0&&!f.gone,stun=live&&f.stunT>0;
      try{if(S.stun&&!stun&&live)scatter(f,m,S.stone?GREYC:ICEC,10,90)}catch(err){}      // the casing shatters
      if(stun&&!S.stun)S.stone=m.f[1-f.i].key==='medusa';
      S.stun=stun;
    }
  }
  function shieldBreak(e,v,m){try{scatter(v,m,STEELC,6,100)}catch(err){}}
  const tri=(g,ax,ay,bx,by,cx,cy)=>{g.beginPath();g.moveTo(ax,ay);g.lineTo(bx,by);g.lineTo(cx,cy);g.closePath();g.fill()};
  // behind the ball: the flames of a fighter in a rage
  function stateBack(g,f,m,alpha){
    if(!m||f.gone||!(f.hp>0)||m.over)return;
    const D=typeof FIGHTERS!=='undefined'?FIGHTERS[f.key]:null,low=1-Math.max(0,f.hp)/f.max;
    let L=D&&D.rage&&low>.2?Math.min(1,low*1.15):0;
    if(f.last&&f.hp<f.max*.4)L=Math.max(L,.85);
    if(!(L>0))return;
    const x=f.x,y=f.y,r=f.r,n=11,layers=[['#b92a18',1,1],['#f0662a',.7,.7],['#ffd257',.42,.42]];
    g.globalAlpha=alpha;
    for(const Y of layers){
      g.fillStyle=Y[0];
      for(let k=0;k<n;k++){
        const fl=.5+.5*Math.sin(clock*(9+(k%4)*2.3)+k*1.7+f.i*2),a=k/n*TAU+.2*Math.sin(k*5.1)+.14*Math.sin(clock*6+k*2.3);
        const len=r*(.16+.5*L)*(.5+.5*fl)*Y[1],w=.26*Y[2],b=r*.86;
        tri(g,x+Math.cos(a-w)*b,y+Math.sin(a-w)*b,x+Math.cos(a+w)*b,y+Math.sin(a+w)*b,x+Math.cos(a)*(r+len),y+Math.sin(a)*(r+len));
      }
    }
  }
  // on the ball: ooze, ice, plates, and the casing over everything
  function stateFront(g,f,m,alpha){
    if(!m||f.gone||!(f.hp>0))return;
    const x=f.x,y=f.y,r=f.r,S=STS[f.i]||STS[0],stun=f.stunT>0;
    g.globalAlpha=alpha;g.globalCompositeOperation='source-over';
    if(f.slowT>0&&!stun){                                    // ice spikes round the rim
      const n=7,grow=Math.min(1,f.slowT/.25);
      for(let k=0;k<n;k++){
        const a=k/n*TAU+.35+f.i*.4,c=Math.cos(a),s=Math.sin(a),b=r*.9,w=r*.13,tip=r*(1+(.2+.09*(k%3))*grow);
        const bx=x+c*b,by=y+s*b,tx=x+c*tip,ty=y+s*tip;
        g.fillStyle='#f1f9ff';tri(g,bx-s*w,by+c*w,bx,by,tx,ty);
        g.fillStyle='#9ccbe8';tri(g,bx+s*w,by-c*w,bx,by,tx,ty);
      }
    }
    if(f.shield>0&&!(f.shieldT>0)){                          // thin steel arcs, only while the shield is ready
      const n=6,rr=r+2.8,half=TAU/n/2-.16;
      g.lineCap='butt';g.strokeStyle='#aab3be';g.lineWidth=1.1;g.globalAlpha=alpha*.8;
      for(let k=0;k<n;k++){const a=clock*.35+k/n*TAU;g.beginPath();g.arc(x,y,rr,a-half,a+half);g.stroke()}
      g.globalAlpha=alpha;
    }
    if(stun){                                                // cased in ice (or stone): a faceted block over the whole ball
      const C=S.stone?GREYC:ICEC,n=CASE.length,ox=x-r*.18,oy=y-r*.22;
      g.globalAlpha=alpha*(S.stone?.9:.66);
      for(let k=0;k<n;k++){
        const a0=k/n*TAU+f.i,a1=(k+1)/n*TAU+f.i,am=(a0+a1)/2,sh=.84+.26*Math.cos(am+2.4);      // lit from the upper left
        g.fillStyle='rgb('+Math.min(255,C[0]*sh|0)+','+Math.min(255,C[1]*sh|0)+','+Math.min(255,C[2]*sh|0)+')';
        tri(g,ox,oy,x+Math.cos(a0)*r*CASE[k],y+Math.sin(a0)*r*CASE[k],x+Math.cos(a1)*r*CASE[(k+1)%n],y+Math.sin(a1)*r*CASE[(k+1)%n]);
      }
      g.globalAlpha=alpha;
    }
  }

  // ----- per-frame bookkeeping -----
  function reset(soft){
    if(!soft){P.length=0;W.length=0;DEC.length=0;RUB.length=0;SOOT.length=0;WH.length=0;SPK.length=0;for(const S of STS)S.stun=false}
    ACC[0]={};ACC[1]={};cheer=null;entered=false;sdOn=false;
    for(const k in SAID)delete SAID[k];
  }
  function update(dt){
    clock+=dt;
    moveRubble(dt);moveWall(dt);moveHits(dt);
    if((api.all||fireWant)&&fireN<FN&&typeof document!=='undefined')fireFrame();
    slowDt+=(dt-slowDt)*.05;                               // a slow phone gets fewer particles rather than a slower game
    q=api.calm?.3:slowDt>.03?.45:slowDt>.022?.7:1;
    for(let i=P.length-1;i>=0;i--){
      const p=P[i];
      p.life-=dt;
      if(p.life<=0){P[i]=P[P.length-1];P.pop();continue}
      if(p.k==='seek'){
        let tx=p.x2,ty=p.y2,tr=6;
        if(p.to>=0&&lastM&&lastM.f[p.to]){const t=lastM.f[p.to];tx=t.x;ty=t.y;tr=t.r*.6}
        const dx=tx-p.x,dy=ty-p.y,d=Math.hypot(dx,dy)||1,age=p.max-p.life,want=p.grow+age*520,k=Math.min(1,dt*(3+age*14));
        p.vx+=(dx/d*want-p.vx)*k;p.vy+=(dy/d*want-p.vy)*k;
        if(d<tr+3){p.life=0;continue}
      }else{
        if(p.drag){const k=Math.max(0,1-p.drag*dt);p.vx*=k;p.vy*=k}
        p.vy+=p.g*dt;p.s+=p.grow*dt;
      }
      p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt;
    }
    for(let i=W.length-1;i>=0;i--){W[i].life-=dt;if(W[i].life<=0)W.splice(i,1)}
    for(let i=DEC.length-1;i>=0;i--){DEC[i].life-=dt;if(DEC[i].life<=0)DEC.splice(i,1)}
  }

  // ----- drawing: flat colours and hard edges, like the stone and its chips. Nothing is drawn as light on light, -----
  // ----- nothing has a soft edge, and no shape carries a dark outline. -----
  const dia=(g,x,y,w,h)=>{g.beginPath();g.moveTo(x,y-h);g.lineTo(x+w,y);g.lineTo(x,y+h);g.lineTo(x-w,y);g.closePath();g.fill()};
  const star4=(g,x,y,r)=>{const w=r*.17;g.beginPath();g.moveTo(x,y-r);g.lineTo(x+w,y-w);g.lineTo(x+r,y);g.lineTo(x+w,y+w);g.lineTo(x,y+r);g.lineTo(x-w,y+w);g.lineTo(x-r,y);g.lineTo(x-w,y-w);g.closePath();g.fill()};
  function drawParts(g,layer){
    const n=P.length;if(!n)return;
    g.globalCompositeOperation='source-over';g.lineCap='round';g.lineJoin='round';
    for(let i=0;i<n;i++){
      const p=P[i];
      if(p.L!==layer)continue;
      const t=p.life/p.max,s=p.s;let x=p.x,y=p.y;
      if(p.fol>=0&&lastM&&lastM.f[p.fol]){x=lastM.f[p.fol].x;y=lastM.f[p.fol].y}
      switch(p.k){
        case 'spark':{                                       // a short hard streak
          const sp=Math.hypot(p.vx,p.vy)||1,l=Math.min(11,sp*.034)+.5;
          g.globalAlpha=Math.min(1,t*1.6);g.strokeStyle=p.col;g.lineWidth=Math.max(.35,s*(.3+.45*t));
          g.beginPath();g.moveTo(x,y);g.lineTo(x-p.vx/sp*l,y-p.vy/sp*l);g.stroke();
          break}
        case 'seek':g.globalAlpha=Math.min(1,t*2.5);g.fillStyle=p.col;dia(g,x,y,s*.9,s*.9);break;
        case 'ember':{                                       // a burning bit: a small hard square, pale when new, its colour, then dark as it cools
          const w=Math.max(.45,s*(.4+.3*t));
          g.globalAlpha=Math.min(1,t*3);g.fillStyle=t>.62?mix(p.col,'#fff3c0',.7):t>.3?p.col:mix(p.col,'#000000',.45);g.fillRect(x-w/2,y-w/2,w,w);
          break}
        case 'wisp':{                                        // a thin curl
          const w=Math.sin(clock*3+p.tw)*s*.5,h=s*1.1;
          g.globalAlpha=Math.min(1,t*2)*Math.min(1,(1-t)*5)*.75;g.strokeStyle=p.col;g.lineWidth=Math.max(.5,s*.2);
          g.beginPath();g.moveTo(x-w,y+h*.5);g.quadraticCurveTo(x+w*2,y,x-w*.5,y-h*.5);g.stroke();
          break}
        case 'star':g.globalAlpha=Math.min(1,t*2.2);g.fillStyle=p.col;star4(g,x,y,s*(.6+.4*Math.sin(clock*15+p.tw))*Math.min(1,(1-t)*7+.2));break;
        case 'glint':g.globalAlpha=Math.min(1,t*1.6);g.fillStyle=p.col;star4(g,x,y,s*(.45+.55*t));break;
        case 'flake':{
          g.globalAlpha=Math.min(1,t*2)*.95;g.strokeStyle=p.col;g.lineWidth=.55;g.beginPath();
          for(let k=0;k<3;k++){const an=p.rot+k*1.0472,c=Math.cos(an)*s,sn=Math.sin(an)*s;g.moveTo(x-c,y-sn);g.lineTo(x+c,y+sn)}
          g.stroke();
          break}
        case 'puff':{                                        // a flat round puff: it swells at once, holds, then shrinks away to nothing
          const u=1-t,k=(u<.2?.5+2.5*u:1)*(t<.6?t/.6:1);
          g.globalAlpha=.8;g.fillStyle=p.col;g.beginPath();g.arc(x,y,Math.max(.15,s*k),0,TAU);g.fill();
          break}
        case 'shard':{                                       // a flat splinter, one face in shade
          const c=Math.cos(p.rot),sn=Math.sin(p.rot),ax=x+c*s,ay=y+sn*s,cx=x+sn*s*.5-c*s*.7,cy=y-c*s*.5-sn*s*.7;
          g.globalAlpha=t<.35?t/.35:1;g.fillStyle=p.col;
          g.beginPath();g.moveTo(ax,ay);g.lineTo(x-sn*s*.55-c*s*.5,y+c*s*.55-sn*s*.5);g.lineTo(cx,cy);g.closePath();g.fill();
          g.fillStyle='rgba(0,0,0,.26)';g.beginPath();g.moveTo(ax,ay);g.lineTo(x-c*s*.6,y-sn*s*.6);g.lineTo(cx,cy);g.closePath();g.fill();
          break}
        case 'bubble':{
          const a=t<.35?t/.35:1,xx=x+Math.sin(clock*5+p.tw)*1.2;
          g.globalAlpha=a*.85;g.strokeStyle=p.col;g.lineWidth=.5;g.beginPath();g.arc(xx,y,s,0,TAU);g.stroke();
          g.globalAlpha=a*.3;g.fillStyle=p.col;g.fill();
          g.globalAlpha=a*.9;g.fillStyle='#ffffff';g.beginPath();g.arc(xx-s*.35,y-s*.35,s*.22,0,TAU);g.fill();
          break}
        case 'plus':{
          const w=s*.34,k=Math.min(1,(1-t)*6);
          g.globalAlpha=t<.35?t/.35:1;g.fillStyle=p.col;g.fillRect(x-s*k,y-w,s*2*k,w*2);g.fillRect(x-w,y-s*k,w*2,s*2*k);
          break}
        case 'drop':{
          const sp=Math.hypot(p.vx,p.vy)||1,l=Math.min(3,sp*.012)*s;
          g.globalAlpha=t<.35?t/.35:1;g.strokeStyle=p.col;g.lineWidth=s*1.3;g.beginPath();g.moveTo(x,y);g.lineTo(x-p.vx/sp*l,y-p.vy/sp*l);g.stroke();
          break}
        case 'leaf':g.globalAlpha=t<.35?t/.35:1;g.fillStyle=p.col;g.beginPath();g.ellipse(x,y,s,s*.45,p.rot,0,TAU);g.fill();break;
        case 'conf':g.globalAlpha=t<.35?t/.35:1;g.fillStyle=p.col;g.beginPath();g.ellipse(x,y,s,Math.max(.25,Math.abs(Math.cos(clock*11+p.tw))*s*.6),p.rot,0,TAU);g.fill();break;
        case 'slash':{
          const c=Math.cos(p.rot),sn=Math.sin(p.rot),L=s*(1.25-.35*t),px=-sn*L,py=c*L;
          g.globalAlpha=t*.9;g.fillStyle=p.col;
          g.beginPath();g.moveTo(x+px,y+py);g.quadraticCurveTo(x+c*L*.62,y+sn*L*.62,x-px,y-py);g.quadraticCurveTo(x+c*L*.2,y+sn*L*.2,x+px,y+py);g.fill();
          break}
        case 'line':g.globalAlpha=t*.9;g.strokeStyle=p.col;g.lineWidth=Math.max(.4,s*(.4+.6*t));g.beginPath();g.moveTo(x,y);g.lineTo(p.x2,p.y2);g.stroke();break;
        case 'muzzle':{
          const L=s*(.55+.45*t),a=p.rot,pt=(da,d)=>[x+Math.cos(a+da)*d,y+Math.sin(a+da)*d];
          const Q=[pt(0,L),pt(.38,L*.42),pt(.8,L*.62),pt(1.6,1.5),pt(-1.6,1.5),pt(-.8,L*.62),pt(-.38,L*.42)];
          g.globalAlpha=1;g.fillStyle=p.col;g.beginPath();g.moveTo(Q[0][0],Q[0][1]);for(let k=1;k<Q.length;k++)g.lineTo(Q[k][0],Q[k][1]);g.closePath();g.fill();
          break}
        case 'fball':{                                       // one frame of the film of fire, at this fire's size and turn
          const F=fireOf(p.cols);if(!F)break;
          const fi=Math.min(FN-1,Math.floor((1-t)*FN));
          g.globalAlpha=1;g.save();g.translate(x,y);g.rotate(p.tw);g.drawImage(F,fi*FS,0,FS,FS,-s,-s,s*2,s*2);g.restore();
          break}
        case 'gstar':{                                       // the win's stars: white, with the soft coloured light they had before Build 84
          const a=Math.min(1,t*2.2),r=s*(.6+.4*Math.sin(clock*15+p.tw))*Math.min(1,(1-t)*7+.2);
          g.globalAlpha=a;g.fillStyle='#ffffff';star4(g,x,y,r);
          const sp=lightOf(p.col);
          if(sp){g.globalCompositeOperation='lighter';g.globalAlpha=a*.85;g.drawImage(sp,x-r*1.5,y-r*1.5,r*3,r*3);g.globalCompositeOperation='source-over'}
          break}
        case 'rays':{
          const u=1-t,ext=u<.25?u/.25:1,n=p.y2|0,r0=p.x2;
          g.globalAlpha=t<.35?t/.35:1;
          for(let k=0;k<n;k++){
            const a=p.tw+k/n*TAU+u*.5,len=r0+(s-r0)*ext*(k%2?.62:1),w=.075;
            g.fillStyle=k%2?'#fff6dc':p.col;
            g.beginPath();g.moveTo(x+Math.cos(a-w)*r0,y+Math.sin(a-w)*r0);g.lineTo(x+Math.cos(a+w)*r0,y+Math.sin(a+w)*r0);g.lineTo(x+Math.cos(a)*len,y+Math.sin(a)*len);g.closePath();g.fill();
          }
          break}
      }
    }
    g.globalAlpha=1;
  }
  function drawWaves(g){                                     // a ring is one thin hard line that widens and fades
    if(!W.length)return;
    g.globalCompositeOperation='source-over';
    for(const w of W){
      const t=1-w.life/w.max,e=1-(1-t)*(1-t)*(1-t),r=Math.max(.5,w.r0+(w.r1-w.r0)*e);
      g.globalAlpha=(1-t)*.9;g.strokeStyle=w.col;g.lineWidth=Math.max(.5,w.w*.55*(1-t*.6));g.beginPath();g.arc(w.x,w.y,r,0,TAU);g.stroke();
    }
    g.globalAlpha=1;
  }
  // on the flagstones, under everything in play
  function floor(g,m){
    if(DEC.length){
      const sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;
      for(const d of DEC){g.globalAlpha=Math.min(1,d.life/d.max*3);g.drawImage(d.pic,d.x-d.r,d.y-d.r,d.r*2,d.r*2)}
      g.imageSmoothingEnabled=sm;g.globalAlpha=1;
    }
    if((RUB.length||SOOT.length)&&m!==rubOf){RUB.length=0;SOOT.length=0}
    drawRubble(g);
    drawParts(g,0);
  }
  // over the fighters and shots
  function top(g,m){drawWaves(g);drawParts(g,1);drawFlying(g);drawHits(g)}

  // over a fighter's medallion: what its upgrades have put on it, then its states
  function front(g,f,m,alpha){
    if(!m||f.gone||!(f.hp>0))return;
    const e=m.f[1-f.i],p=f.p||{},u=f.u||{},ep=e.p||{},eu=e.u||{},r=f.r,x=f.x,y=f.y,t=m.t;
    g.setLineDash([]);g.globalCompositeOperation='source-over';g.globalAlpha=alpha;
    if(p.thorns){                                           // thorns bristle from the rim: two-tone, like the ice spikes
      const N=6+3*p.thorns,l=2.2+.7*p.thorns,w=1.15;
      for(let k=0;k<N;k++){
        const a=k/N*TAU+.2,c=Math.cos(a),s=Math.sin(a),bx=x+c*(r-.4),by=y+s*(r-.4),tx=x+c*(r+l),ty=y+s*(r+l);
        g.fillStyle='#b9d77a';tri(g,bx-s*w,by+c*w,bx,by,tx,ty);g.fillStyle='#7da548';tri(g,bx+s*w,by-c*w,bx,by,tx,ty);
      }
    }
    // Quieter since Build 94 (the user: "Don't like clutch, should be more subtle. Same with barrier. Same with keep
    // away. Same with armor. Same with faster."), and nothing dotted ("Don't like any dotted area of effect type things").
    if(p.armor){                                            // a few small dull rivets on the rim
      g.fillStyle='#8e96a0';g.globalAlpha=alpha*.85;
      const N=2+p.armor;
      for(let k=0;k<N;k++){const a=k/N*TAU+.6;g.beginPath();g.arc(x+Math.cos(a)*r*.955,y+Math.sin(a)*r*.955,Math.max(.55,r*.032),0,TAU);g.fill()}
      g.globalAlpha=alpha;
    }
    const shell=(col,rr,w)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.arc(x,y,rr,0,TAU);g.stroke()};
    if(u.bar>0){const k=Math.min(1,u.bar/40);g.globalAlpha=alpha*(.2+.28*k);shell('#e0b94e',r+4.5,.6+.4*k);g.globalAlpha=alpha}      // the barrier: a faint gold line that thins as it is spent
    if(p.clutch&&f.hp<f.max*.3){g.globalAlpha=alpha*.32;shell('#aab3be',r+2.4,.7);g.globalAlpha=alpha}
    if(p.keepaway&&t<(u.kaG||0)){g.globalAlpha=alpha*.3;shell('#d9e4f2',r+3.4,.7);g.globalAlpha=alpha}
    if(p.rebound&&t<(u.rbT||0)){g.globalAlpha=alpha*.6*Math.min(1,((u.rbT||0)-t)*4);shell('#d9e4f2',r+2.4,.9);g.globalAlpha=alpha}
    if(p.combo&&u.cb>0&&t-(u.cbT||0)<2){                    // one pip per stacked hit
      g.fillStyle=GOLDC;
      for(let k=0;k<u.cb;k++){const a=clock*3+k/u.cb*TAU;g.beginPath();g.arc(x+Math.cos(a)*(r+4.5),y+Math.sin(a)*(r+4.5),1.4,0,TAU);g.fill()}
    }
    if(ep.sunder&&eu.su>0){                                 // cracks the rival has sundered into this fighter
      g.strokeStyle='#26221f';g.lineWidth=.9;g.lineCap='round';g.lineJoin='round';g.beginPath();
      for(let k=0;k<eu.su;k++){const a=1+k*1.05,c=Math.cos(a),s=Math.sin(a);g.moveTo(x+c*r,y+s*r);g.lineTo(x+c*r*.72-s*r*.1,y+s*r*.72+c*r*.1);g.lineTo(x+c*r*.5+s*r*.08,y+s*r*.5-c*r*.08)}
      g.stroke();
    }
    // (decay shows only as its wisps; the dotted ring it had is gone)
    if(ep.siphon&&!e.gone&&Math.hypot(e.x-x,e.y-y)<r+e.r+40){   // the drain: a thin plain thread to the rival
      g.strokeStyle='#d8324a';g.globalAlpha=alpha*.45;g.lineWidth=.7;g.beginPath();g.moveTo(x,y);g.lineTo(e.x,e.y);g.stroke();g.globalAlpha=alpha;
    }
    // There is no halo over a fighter that holds a second life (the user: "Don't want to see a halo for second life").
    stateFront(g,f,m,alpha);
  }

  // ----- effects a class or an upgrade can ask for by name: {k:'fx',n:<name>,x,y,...} -----
  // common fields: num (how many), col, dir and spread (radians), r (size or radius), life, x2,y2 (far end), to (fighter 0/1)
  const O=e=>({dir:e.dir,spread:e.spread,lo:e.lo,hi:e.hi,life:e.life,size:e.size,jit:e.jit,grav:e.grav,drag:e.drag});
  const RECIPES={
    sparks:(e,f,c)=>sparks(e.x,e.y,e.num||8,e.col||c,O(e)),
    embers:(e,f,c)=>embers(e.x,e.y,e.num||8,e.col||c,O(e)),
    stars:(e,f,c)=>stars(e.x,e.y,e.num||6,e.col||c,O(e)),
    flakes:(e,f,c)=>flakes(e.x,e.y,e.num||8,e.col,O(e)),
    wisps:(e,f,c)=>wisps(e.x,e.y,e.num||6,e.col||c,O(e)),
    dust:(e,f,c)=>dust(e.x,e.y,e.num||5,e.col,O(e)),
    smoke:(e,f,c)=>smoke(e.x,e.y,e.num||4,e.col,O(e)),
    shards:(e,f,c)=>shards(e.x,e.y,e.num||8,e.col||c,O(e)),
    bubbles:(e,f,c)=>bubbles(e.x,e.y,e.num||6,e.col||c,O(e)),
    plus:(e,f,c)=>plus(e.x,e.y,e.num||3,e.col,O(e)),
    drops:(e,f,c)=>drops(e.x,e.y,e.num||6,e.col||c,O(e)),
    leaves:(e,f,c)=>leaves(e.x,e.y,e.num||6,e.col,O(e)),
    confetti:(e,f,c)=>confetti(e.x,e.y,e.num||10,e.col,O(e)),
    flash:(e,f,c)=>flash(e.x,e.y,e.r||16,e.col||c,e.life),
    wave:(e,f,c)=>wave(e.x,e.y,e.r0||4,e.r||40,e.life||.32,e.col||c,e.w||2.6,e.fill||0),
    slash:(e,f,c)=>slash(e.x,e.y,e.dir||0,e.r||24,e.col||'#ffffff',e.life),
    line:(e,f,c)=>line(e.x,e.y,e.x2,e.y2,e.col||c,e.w||1.6,e.life||.2),
    beam:(e,f,c)=>{line(e.x,e.y,e.x2,e.y2,e.col||c,e.w||4,e.life||.24);line(e.x,e.y,e.x2,e.y2,'#ffffff',(e.w||4)*.35,e.life||.24);flash(e.x2,e.y2,(e.w||4)*3,e.col||c,.16)},
    seek:(e,f,c)=>seek(e.x,e.y,e.to===undefined?-2:e.to,e.num||5,e.col||c,e.x2,e.y2),
    scorch:(e)=>scorch(e.x,e.y,e.r||20,e.col,e.life),
    squash:()=>{},                                        // stone does not squash
    shake:(e)=>kick(e.r||3),
    explode:(e,f,c)=>{explode(e.x,e.y,e.r||34,e.col||'#ffb347');kick(Math.min(5,(e.r||34)*.1))},
    frost:(e)=>frost(e.x,e.y,e.r||24,e.num||10),
    fire:(e,f,c)=>fire(e.x,e.y,e.num||8,e.col),
    splash:(e,f,c)=>splash(e.x,e.y,e.num||8,e.col||c),
    poof:(e,f,c)=>poof(e.x,e.y,e.r||16,e.col),
    shatter:(e,f,c)=>shatter(e.x,e.y,e.num||10,e.col||c,e.r),
    holy:(e,f,c)=>holy(e.x,e.y,e.r||30,e.col),
    dark:(e,f,c)=>dark(e.x,e.y,e.r||26,e.col),
    zap:(e,f,c)=>zapEnd(e.x,e.y,e.col),
    tele:(e,f,c)=>{const cc=e.col||c,r=e.r||22;flash(e.x,e.y,r*2,cc,.2);wave(e.x,e.y,r*1.4,r*.3,.26,cc,2.4);wave(e.x,e.y,4,r*1.6,.34,'#ffffff',1.2);stars(e.x,e.y,5,cc,{jit:r,grav:-50})},
  };

  // WHAT IS ON WHERE (Build 92).
  // Build 84 switched every effect off: the user, while the fighters and weapons were being remade in stone, "just
  // pause that for now and remove all effects from the live site". They then came back one at a time, each when the
  // user asked for it: the knockout (Build 85, breakApart), the wall lighting up white (Builds 85 and 86, wallHit), the
  // weapon hit (Build 87, hitFx) and the states on a fighter (Builds 88 and 89, stateBack, stateFront, stateAmbient,
  // shieldBreak). THE LIVE GAME SHOWS THOSE AND NOTHING ELSE.
  // Build 92: the user, "For the effects, create them all and then give me a page where I can watch short clips of
  // each effect independently and then I can give feedback for you to change." So every other effect is now remade in
  // the same stone look (flat colours, hard edges, white light, nothing that glows; the old soft, glowing versions are
  // gone from this file and are in the history before Build 92), and all of them run only where FX.all is true. The
  // review page effects.html sets it; the game does not. When the user approves an effect, move it to the live side
  // (liveOn below) rather than setting FX.all in the game, unless they approve the whole set.
  const none=()=>{};
  function liveOn(e,m){
    if(!m)return;if(m!==lastM){lastM=m;reset(false)}
    const own=e.i>=0?m.f[e.i]:null;if(!own)return;
    if(e.k==='ko')breakApart(own,own.col,m.f[1-own.i],e.x,e.y,m);
    else if(e.k==='wall')wallHit(e,own);
    else if(e.k==='hit')hitFx(e,own,m);
    else if(e.k==='block')shieldBreak(e,own,m);
  }
  const PRIMS={sparks,embers,stars,flakes,wisps,dust,smoke,shards,bubbles,plus,drops,leaves,confetti,flash,glint,slash,line,seek,wave,scorch,squash:none,
    explode,frost,fire,splash,poof,shatter,holy,dark,zapEnd,muzzle,fireball,rays,chips};
  api.all=false;api.mute={};
  const route=(a,b)=>function(){return (api.all?a:b).apply(null,arguments)};
  for(const k in PRIMS)api[k]=route(PRIMS[k],none);
  Object.assign(api,{reset,update,floor,top,back:stateBack,glow,screenFlash:none,sq:()=>null,RECIPES,
    on:route(on,liveOn),ambient:route(ambient,stateAmbient),front:route(front,stateFront),due:route(due,()=>0)});
  api.flame=flame;
  api.wallHits=WH;                                       // brawl-looks.js draws these
  Object.defineProperty(api,'off',{get:()=>!api.all});   // the page asks .off before shaking the arena for a heavy hit or a blast
  Object.defineProperties(api,{count:{get:()=>P.length},quality:{get:()=>q},clock:{get:()=>clock},rate:{get:()=>rate,set:v=>{rate=v}}});
  return api;
})();
if(typeof module!=='undefined')module.exports=FX;

// ----- the first twenty classes: what their own tricks look like while they last -----
// (classes in the packs keep theirs beside their art; these live here so brawl-looks.js stays pure drawing)
if(typeof LOOKS!=='undefined'){
  const R=Math.random,TAU=6.2832,ring=(f,k)=>{const a=R()*TAU;return [f.x+Math.cos(a)*f.r*(k||1),f.y+Math.sin(a)*f.r*(k||1)]};
  const amb=(key,fn)=>{if(LOOKS[key]&&!LOOKS[key].amb)LOOKS[key].amb=fn};
  // Berserker: the closer to death, the more it burns
  amb('fury',(f,e,m,dt)=>{const k=1-Math.max(0,f.hp)/f.max;if(k<.15||f.gone)return;for(let n=FX.due(f.i,'fury',16*k,dt);n>0;n--){const c=ring(f,.9);FX.embers(c[0],c[1],1,k>.6?'#ff5a3a':'#ff9a4a')}});
  // Comet: embers shed along its burning trail
  amb('comet',(f,e,m,dt)=>{
    const T=f.s&&f.s.trail;if(f.gone)return;
    for(let n=FX.due(f.i,'comet',14,dt);n>0;n--)FX.embers(f.x+(R()-.5)*f.r,f.y+(R()-.5)*f.r,1,R()<.4?'#ffe27a':f.col,{life:.5});
    if(T&&T.length)for(let n=FX.due(f.i,'comet2',9,dt);n>0;n--){const p=T[(R()*T.length)|0];FX.embers(p.x+(R()-.5)*6,p.y+(R()-.5)*6,1,'#ff8a3a',{life:.6,lo:2,hi:14})}
  });
  // Ghost: mist while it is away, streaks as it strikes
  amb('ghost',(f,e,m,dt)=>{
    if(f.gone)for(let n=FX.due(f.i,'ghost',9,dt);n>0;n--){const c=ring(f,R()*1.1);FX.wisps(c[0],c[1],1,f.col,{life:.7})}
    else if(f.s&&f.s.dash>0)for(let n=FX.due(f.i,'ghost2',26,dt);n>0;n--){const c=ring(f,R());FX.sparks(c[0],c[1],1,f.col,{lo:4,hi:30,life:.3})}
  });
  // Snowball: sheds snow as it rolls, more the bigger it has grown
  amb('snow',(f,e,m,dt)=>{if(f.gone)return;for(let n=FX.due(f.i,'snow',2+(f.s&&f.s.grow||0)*.6,dt);n>0;n--){const c=ring(f,.9);FX.flakes(c[0],c[1],1)}});
  // Tesla: the coil crackles
  amb('tesla',(f,e,m,dt)=>{if(f.gone)return;for(let n=FX.due(f.i,'tesla',7,dt);n>0;n--){const c=ring(f,1.05),a=R()*TAU,l=3+R()*7;FX.line(c[0],c[1],c[0]+Math.cos(a)*l,c[1]+Math.sin(a)*l,'#bff4ff',1,.12)}});
  // Magnet: while it pulls, filings stream in from the rival
  amb('magnet',(f,e,m,dt)=>{if(f.gone||!(f.s&&f.s.pull>0)||e.gone)return;for(let n=FX.due(f.i,'magnet',22,dt);n>0;n--)FX.seek(e.x,e.y,f.i,1,R()<.5?f.col:'#dfe6f2',0,0,{jit:e.r*1.6,size:1.3,life:.7})});
  // Mirror: glints
  amb('mirror',(f,e,m,dt)=>{if(f.gone)return;for(let n=FX.due(f.i,'mirror',2.2,dt);n>0;n--){const c=ring(f,.2+R()*.75);FX.stars(c[0],c[1],1,'#ffffff',{lo:0,hi:5,size:3.6,life:.35})}});
  // Necromancer: grave-mist
  amb('necro',(f,e,m,dt)=>{if(f.gone)return;for(let n=FX.due(f.i,'necro',4,dt);n>0;n--){const c=ring(f,1);FX.wisps(c[0],c[1],1,f.col,{life:.6})}});
  // Painter: drips
  amb('painter',(f,e,m,dt)=>{if(f.gone)return;for(let n=FX.due(f.i,'paint',6,dt);n>0;n--)FX.drops(f.x+(R()-.5)*f.r*1.4,f.y+f.r*.5,1,f.col,{dir:1.57,spread:.9,lo:10,hi:50})});
  // Clockmaker: in the last half-second before a freeze, time visibly gathers on the rival
  amb('clock',(f,e,m,dt)=>{if(f.gone||e.gone||!(f.s&&f.s.t<.55))return;for(let n=FX.due(f.i,'clock',24,dt);n>0;n--)FX.seek(f.x,f.y,e.i,1,'#ffe9b0',0,0,{jit:f.r,size:1.2,life:.6})});
  // Urchin, Beekeeper, Sapper, Spider: small signs of life
  amb('spider',(f,e,m,dt)=>{if(f.gone||!(e.slowT>0))return;for(let n=FX.due(f.i,'spider',6,dt);n>0;n--){const c=ring(e,1);FX.wisps(c[0],c[1],1,'#ffffff',{life:.45,size:2.6})}});
  amb('leech',(f,e,m,dt)=>{if(f.gone||f.hp>f.max*.5)return;for(let n=FX.due(f.i,'leech',5,dt);n>0;n--){const c=ring(f,.9);FX.drops(c[0],c[1],1,'#d8324a',{dir:1.57,spread:.8,lo:8,hi:30})}});
}
