// The fighter as an object in the arena (Build 69): a ball of painted stone, and a real-looking weapon set into its side.
// This file only changes what is drawn. It is not one of the rule files, so changing it never resets the ladder.
//
// Why it looks like this. The user asked for fighters "like spheres", "primarily their unique color", "very clearly
// presented", that "look really good on our background". Smooth, glossy and glowing balls were rejected: "they look
// like blurry and unrealistic when placed on our battlefield", and tacky. What was chosen ("Painted stone is the best
// for now") is a ball made of the arena's own stuff: one hard lamp from the top left (the same lamp as the wall and the
// buttons), a surface with grain, pits and a few chips, the emblem painted on in ivory, NO outline ("Remove the border
// on them they should look actually there"), tied to the floor by the shadow it throws and the dark where it meets the
// bricks. Do not add gloss, glow, rim light, soft gradients or an outline to a fighter.
// In the arena the ball rolls (Build 74): its stone slides by as the fighter moves while the lamp and the emblem stay
// where they are. It is the same ball, coloured the same way: see "rolling" below, and do not change one without the other.
//
// Weapons. Treated icon shapes were rejected ("I want them to look like actual weapons"), photo-scanned models lost to
// chunky game models ("Game ready models are better"), and the user set how they are carried: no hand ("they shouldn't
// be in a fist"); the weapon "should like come out from the side being connected at like the midpoint from the bottom of
// the ball (like the part that would be on the floor) to the top". Seen from above, the ball's middle is its rim: so the
// weapon is drawn after the ball, cut off where it enters it, shaded where it joins, with its own shadow thrown on the
// floor (never on the ball) because it is carried at mid-height, not lying on the bricks.
//
// The weapon pictures are in art/weapons/ (WebP). A held weapon is a strip of 8 frames, stacked: the weapon lying along x
// with the grip at the left, its steel real metal, lit by the arena's lamp as it would be when held at 0, 45, 90 ...
// degrees. The game turns the picture and fades between the two nearest frames, so the light stays top left and moves
// smoothly as the weapon spins. (Build 70 dropped to one flat-lit frame because I misread a request about the swing
// trail; the user then chose this lamp-lit look from a side-by-side sample and said "put all live", Build 83.)
// A loose part (the Yo-yo's disc, the Jester's balls) is one frame, drawn at the arm's tip without turning.
// Which models: the user's rule is to use existing assets and build from scratch only where nothing fits ("They should
// probably not be made from scratch in most cases"); shown both, they chose: "Scratch is better for all but the crab".
// So the Clockmaker's hand, the yo-yo and the juggling balls were modelled for this game, and the Crab's pincer is
// "Crab hand" by Poly by Google (CC-BY 3.0: the credit in credits.html is required). The rest were rendered from free 3D
// models, all CC0 (no credit required; credited anyway in
// credits.html): KayKit Adventurers by Kay Lousberg (sword2, sword1, axe2, dagger), and from poly.pizza: Quaternius (bat,
// knife, scythe, cutlass, tentacle, spear, crystal, hammer, rifle) and CreativeTrio (wrench). The game does not run 3D.
// They are made by the scratch page w3d-bake2.html (see the art-direction notes); to change one, bake again.
// A weapon is drawn at the rules' true reach (the arm's length): the pictures were made for that, not for a longer look.
// If a picture changes, raise WV: it is part of the file name, so no phone goes on showing the old one.
//
// Where there is no real canvas (the tests), ART.ok is false and brawl-looks.js draws the fighter the old way.
const ART=(function(){
  const off={ok:false};
  if(typeof document==='undefined')return off;
  const mk=(w,h)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;return cv};
  try{
    const c=mk(2,2).getContext('2d'),im=c.createImageData(2,2);im.data[3]=255;c.putImageData(im,0,0);
    if(c.getImageData(0,0,1,1).data[3]!==255||typeof Path2D==='undefined'||typeof Image==='undefined')return off;
  }catch(e){return off}
  const TAU=6.2832,SS=2,PAD=.03,WV='v3';
  const cl=(v,a,b)=>v<a?a:v>b?b:v,ss=(a,b,x)=>{const q=cl((x-a)/(b-a),0,1);return q*q*(3-2*q)},mix=(a,b,t)=>a+(b-a)*t;
  const hash=(x,y,s)=>{let h=(Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,982451653))|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
  const vn=(x,y,s)=>{const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy);
    return (hash(xi,yi,s)*(1-sx)+hash(xi+1,yi,s)*sx)*(1-sy)+(hash(xi,yi+1,s)*(1-sx)+hash(xi+1,yi+1,s)*sx)*sy};
  const lin=v=>Math.pow(v,2.2),L3=c=>[lin(c[0]),lin(c[1]),lin(c[2])];
  const hex=h=>{const n=parseInt(String(h).slice(1),16)||0;return[(n>>16)/255,((n>>8)&255)/255,(n&255)/255]};
  function hsv(c){const mx=Math.max(c[0],c[1],c[2]),mn=Math.min(c[0],c[1],c[2]),d=mx-mn;let h=0;
    if(d>1e-5){if(mx===c[0])h=((c[1]-c[2])/d+6)%6;else if(mx===c[1])h=(c[2]-c[0])/d+2;else h=(c[0]-c[1])/d+4}
    return[h*60,mx?d/mx:0,mx]}
  function rgb(h,s,v){h=((h%360)+360)%360/60;const i=Math.floor(h),f=h-i,p=v*(1-s),q=v*(1-s*f),t=v*(1-s*(1-f));
    return[[v,t,p],[q,v,p],[p,v,t],[p,q,v],[t,p,v],[v,p,q]][i%6]}
  const toward=(h,to,deg)=>{const d=((to-h+540)%360)-180;return h+cl(d,-deg,deg)};
  // exact distance transform (Felzenszwalb and Huttenlocher), squared distances
  function edt(f,S){
    const INF=1e20,d=new Float64Array(S*S),v=new Int32Array(S),z=new Float64Array(S+1),a=new Float64Array(S),o=new Float64Array(S);
    const one=()=>{let k=0;v[0]=0;z[0]=-INF;z[1]=INF;
      for(let q=1;q<S;q++){let s=((a[q]+q*q)-(a[v[k]]+v[k]*v[k]))/(2*q-2*v[k]);while(s<=z[k]){k--;s=((a[q]+q*q)-(a[v[k]]+v[k]*v[k]))/(2*q-2*v[k])}k++;v[k]=q;z[k]=s;z[k+1]=INF}
      k=0;for(let q=0;q<S;q++){while(z[k+1]<q)k++;const p=v[k];o[q]=(q-p)*(q-p)+a[p]}};
    for(let x=0;x<S;x++){for(let y=0;y<S;y++)a[y]=f[y*S+x];one();for(let y=0;y<S;y++)d[y*S+x]=o[y]}
    for(let y=0;y<S;y++){for(let x=0;x<S;x++)a[x]=d[y*S+x];one();for(let x=0;x<S;x++)d[y*S+x]=o[x]}
    return d;
  }
  // the lamp: top left, as for the wall, the buttons and the weapon pictures
  const KL=Math.hypot(.5,.6,.62),K=[-.5/KL,-.6/KL,.62/KL],KH=Math.hypot(K[0],K[1]),KDX=K[0]/KH,KDY=K[1]/KH;
  const HL=Math.hypot(K[0],K[1],K[2]+1),HV=[K[0]/HL,K[1]/HL,(K[2]+1)/HL];

  // ---- the stone itself: everything about a ball that does not depend on its colour or emblem, worked out once for
  //      each picture size and shared by every fighter (the costly part: grain, pits, chips, and the light on them) ----
  // The stone's relief: its grain, pits, chips and mottling, laid out once on a square that repeats (TS pixels a side,
  // a little wider than a ball). A ball standing still takes the part of it under its middle; a rolling ball slides
  // over it (see "rolling" below). Everything here is in the units of a 224-pixel ball drawn twice too big.
  const TS=512,GU=(448/2/(1+PAD))/100;                // GU = pixels of the relief to a hundredth of a ball's radius
  const cells=s=>Math.max(1,Math.round(TS/GU/s));    // how many cells of noise cross the square, for a grain of size s
  const pn=(x,y,n,s)=>{                                // noise that repeats across the square
    const u=x/TS*n,v=y/TS*n,xi=Math.floor(u),yi=Math.floor(v),fx=u-xi,fy=v-yi,sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy),w=i=>((i%n)+n)%n;
    return (hash(w(xi),w(yi),s)*(1-sx)+hash(w(xi+1),w(yi),s)*sx)*(1-sy)+(hash(w(xi),w(yi+1),s)*(1-sx)+hash(w(xi+1),w(yi+1),s)*sx)*sy};
  let FD=null;
  function fields(){
    if(FD)return FD;
    const n=TS*TS,seed=7,D={};for(const k of ['BX','BY','PIT','M','CHIP','CEDGE','PNX','PNY','W','GR'])D[k]=new Float32Array(n);
    const c17=cells(1.7),c5=cells(5),c14=cells(14),c21=cells(2.1),c8=cells(8),c3=cells(3),c9=cells(9),c24=cells(2.4),c32=cells(3.2),c26=cells(2.6);
    const bump=(x,y)=>.55*pn(x,y,c17,seed)+.9*pn(x,y,c5,seed+1)+1.2*pn(x,y,c14,seed+2),st=.8*GU,ps=.6*GU;
    for(let y=0;y<TS;y++)for(let x=0;x<TS;x++){
      const i=y*TS+x,X=x+.5,Y=y+.5,b0=bump(X,Y),pitN=pn(X,Y,c21,seed+3),pit=ss(.9,.95,pitN),chipN=pn(X,Y,c8,seed+4)*.75+pn(X,Y,c3,seed+5)*.25;
      D.BX[i]=bump(X+st,Y)-b0;D.BY[i]=bump(X,Y+st)-b0;D.PIT[i]=pit;
      D.PNX[i]=pit>0?(pn(X+ps,Y,c21,seed+3)-pitN)*3:0;D.PNY[i]=pit>0?(pn(X,Y+ps,c21,seed+3)-pitN)*3:0;
      // No chips. The stone used to show through the paint in small grey patches (ss(.86,.885,chipN), with a dark edge
      // at ss(.83,.86,chipN)); on the live balls they read as dirt, and the user asked: "There's like grey crumbs on the units
      // now idk why". The paint is whole: grain and pits only. Do not bring the grey patches back.
      D.CHIP[i]=0;D.CEDGE[i]=0;
      D.M[i]=(1+.2*(pn(X,Y,c9,seed+6)-.5)+.13*(pn(X,Y,c24,seed+7)-.5))*(hash(x>>1,y>>1,seed+8)>.988?1.3:1)*(1-.5*pit);
      D.W[i]=ss(.62,.85,pn(X,Y,c32,seed+9))*.45;D.GR[i]=.9+.2*(pn(X,Y,c26,seed+10)-.5);
    }
    return FD=D;
  }
  // reads the relief at a point (in its pixels), smoothly, wrapping at its edges
  const fs=(A,x,y)=>{x-=.5;y-=.5;const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,w=v=>((v%TS)+TS)%TS,x0=w(xi),x1=w(xi+1),y0=w(yi)*TS,y1=w(yi+1)*TS;
    return (A[y0+x0]*(1-fx)+A[y0+x1]*fx)*(1-fy)+(A[y1+x0]*(1-fx)+A[y1+x1]*fx)*fy};
  const stones={};
  function stone(F){
    if(stones[F])return stones[F];
    const S=F*SS,n=S*S,R=S/2/(1+PAD),cx=S/2,cy=S/2,lift=R*.045,D=fields(),k=448/S;
    const T={S,R,A:new Float32Array(n),EX:new Float32Array(n),EY:new Float32Array(n),LIT:new Float32Array(n),M:new Float32Array(n),CHIP:new Float32Array(n),CEDGE:new Float32Array(n),
      LR:new Float32Array(n),LG:new Float32Array(n),LB:new Float32Array(n),SP:new Float32Array(n),W:new Float32Array(n),GR:new Float32Array(n),CM:new Float32Array(n)};
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){
      const dx=x+.5-cx,dy=y+.5-cy,rho=Math.hypot(dx,dy),e=R-rho;if(e<=-1)continue;
      const i=y*S+x,q=Math.min(1,rho/R),nz=Math.sqrt(Math.max(0,1-q*q)),nx=dx/R*(q<1?1:R/rho),ny=dy/R*(q<1?1:R/rho);
      const th=Math.asin(q),sc=q>1e-4?th/q*.9:.9;                           // the emblem follows the curve of the ball
      T.A[i]=ss(-.6,.6,e);T.EX[i]=cx+dx*sc-.5;T.EY[i]=cy+(dy+lift)*sc-.5;
      const tx=dx*k,ty=dy*k,pit=fs(D.PIT,tx,ty);                              // where this point lies on the relief, for a ball at rest
      T.CHIP[i]=fs(D.CHIP,tx,ty);T.CEDGE[i]=fs(D.CEDGE,tx,ty);
      const ax=nx-fs(D.BX,tx,ty)*.85-fs(D.PNX,tx,ty),ay=ny-fs(D.BY,tx,ty)*.85-fs(D.PNY,tx,ty);
      const al=Math.hypot(ax,ay,nz),px=ax/al,py=ay/al,pz=nz/al,nl=Math.max(0,px*K[0]+py*K[1]+pz*K[2]);
      T.LIT[i]=ss(0,.5,nl);
      T.M[i]=fs(D.M,tx,ty);
      // one hard lamp, a dim cool room, the floor's own light on the edge nearest it; darker towards the edge
      const dif=nl*1.12,ao=mix(.42,1,ss(0,.4,nz)),up=.5+.5*pz,fl=Math.pow(1-nz,2)*.1;
      T.LR[i]=(.2*up+.05+dif*1.06)*ao+fl*.9;T.LG[i]=(.22*up+.055+dif)*ao+fl;T.LB[i]=(.27*up+.05+dif*.9)*ao+fl*.85;
      T.SP[i]=Math.pow(Math.max(0,px*HV[0]+py*HV[1]+pz*HV[2]),22)*.05*ao;
      T.W[i]=fs(D.W,tx,ty);T.GR[i]=fs(D.GR,tx,ty);T.CM[i]=1-pit*.35;
    }
    return stones[F]=T;
  }
  // the emblem, flat, as a distance field: + inside its ink, - outside, in pixels
  const paths={};
  function emblem(key,S,R){
    const E=typeof EMBLEMS!=='undefined'?EMBLEMS[key]:null,n=S*S,sd=new Float32Array(n);
    if(!E){sd.fill(-1e3);return sd}
    const cv=mk(S,S),c=cv.getContext('2d'),p=paths[key]||(paths[key]=new Path2D(E.d)),k=(E.k||1)*1.5/512;
    c.translate(S/2,S/2);c.scale(R*.8,R*.8);c.translate(E.x||0,E.y||0);c.scale(k,k);c.translate(-256,-256);c.fillStyle='#fff';c.fill(p);
    const d=c.getImageData(0,0,S,S).data,fi=new Float64Array(n),fo=new Float64Array(n);
    for(let i=0;i<n;i++){const a=d[i*4+3]>127;fi[i]=a?1e20:0;fo[i]=a?0:1e20}
    const di=edt(fi,S),dq=edt(fo,S);
    for(let i=0;i<n;i++)sd[i]=di[i]>0?Math.sqrt(di[i])-.5:-(Math.sqrt(dq[i])-.5);
    return sd;
  }
  // a fighter's ball: its colour of paint on the shared stone, and its emblem. F = the picture's size in pixels.
  const balls=new Map();
  function ball(key,col,F){
    const id=key+'|'+col+'|'+F;let cv=balls.get(id);if(cv)return cv;
    try{
      const T=stone(F),S=T.S,R=T.R,sd=emblem(key,S,R),base=hex(col),H=hsv(base),grey=H[1]<.1;
      // the pigment, and how it looks in shade (a touch cooler)
      const P=L3(rgb(H[0],H[1]*.9,H[2]*.96)),PS=L3(rgb(grey?H[0]:toward(H[0],265,14),Math.min(1,H[1]*1.05),H[2]*.96));
      // The emblem is white on every fighter, and solid. Build 69 had it in grainy, worn ivory that took the ball's
      // shading, and in dark ink on pale fighters; the user: "Make the icons less washed out and all should be white
      // not black". So: near-white paint, hardly any grain or wear, kept bright on the ball's shaded side too. On a
      // pale ball (the Snowball, the Ghost) a white emblem is told apart by its dark line and a soft dark surround.
      const lumB=.3*lin(base[0])+.59*lin(base[1])+.11*lin(base[2]),pale=lumB>.5,IV=L3([.985,.975,.94]);
      const ST=.17,ow=R*(pale?.03:.022),wr=R*.03,c0=-R*.06,c1=-R*.01,hw=R*.09;
      const tone=v=>v<=.75?v:.75+.25*(1-Math.exp(-(v-.75)/.25)),bil=(x,y)=>{x=cl(x,0,S-1.001);y=cl(y,0,S-1.001);const xi=x|0,yi=y|0,fx=x-xi,fy=y-yi,o=yi*S+xi;return (sd[o]*(1-fx)+sd[o+1]*fx)*(1-fy)+(sd[o+S]*(1-fx)+sd[o+S+1]*fx)*fy};
      const im=(cv=mk(F,F)).getContext('2d').createImageData(F,F),dd=im.data;
      for(let y=0;y<F;y++)for(let x=0;x<F;x++){
        let r=0,g=0,b=0,a=0;
        for(let k=0;k<SS*SS;k++){
          const i=(y*SS+(k/SS|0))*S+x*SS+(k%SS),al=T.A[i];if(al<=0)continue;
          const d=bil(T.EX[i],T.EY[i]),m=ss(-.6,.6,d),clear=1-ss(c0,c1,d),chip=T.CHIP[i]*clear,lit=T.LIT[i];
          let M=T.M[i]*(1-.3*T.CEDGE[i]*clear);
          let pr=mix(mix(PS[0],P[0],lit),ST,chip),pg=mix(mix(PS[1],P[1],lit),ST,chip),pb=mix(mix(PS[2],P[2],lit),ST*.97,chip);
          // painted on: a dark line round the emblem (and on a pale ball a soft dark surround), then the white paint,
          // which keeps half its brightness where the ball is in shade
          const line=(1-(ss(-ow-.6,-ow+.6,d)-m)*(pale?.92:.85))*(pale?1-.34*ss(-hw,0,d)*(1-m):1);
          const cov=m*(1-ss(wr,0,d)*T.W[i]*.2)*(1-(1-T.CM[i])*.35),gr=1+(T.GR[i]-1)*.3;
          const er=IV[0]*gr*mix(T.LR[i],1.02,.5),eg=IV[1]*gr*mix(T.LG[i],1.02,.5),eb=IV[2]*gr*mix(T.LB[i],1.02,.5);
          r+=tone(mix(pr*line*M*T.LR[i]+T.SP[i],er,cov))*al;g+=tone(mix(pg*line*M*T.LG[i]+T.SP[i],eg,cov))*al;b+=tone(mix(pb*line*M*T.LB[i]+T.SP[i]*.9,eb,cov))*al;a+=al;
        }
        if(a<=0)continue;const j=(y*F+x)*4;
        dd[j]=255*cl(Math.pow(r/a,1/2.2),0,1);dd[j+1]=255*cl(Math.pow(g/a,1/2.2),0,1);dd[j+2]=255*cl(Math.pow(b/a,1/2.2),0,1);dd[j+3]=a/(SS*SS)*255;
      }
      cv.getContext('2d').putImageData(im,0,0);
    }catch(e){return null}
    if(balls.size>220)balls.delete(balls.keys().next().value);
    balls.set(id,cv);return cv;
  }
  // ---- rolling (Build 74) ----
  // The user: "Make the balls roll in the direction and at the speed which they are moving, with the icon staying fixed
  // in place", and then, when Build 73 did it by rebuilding the ball from flat layers and so changed its shading and
  // grain: "Why did you change the balls look completely, it should be IDENTICAL but just rolling". So this is the SAME
  // ball as ball() above, worked out the same way, pixel for pixel; the only difference is where on the stone's relief
  // each point of the ball reads its grain, pits and chips: the relief slides under the ball by the distance the
  // fighter has travelled. The lamp, the ball's shape and the emblem (with the paint's own grain) do not move.
  // Doing that sum for every pixel every frame is too slow in script, so the graphics chip does it (WebGL 2). At rest
  // it gives the same picture as ball(). Where WebGL 2 is missing, the ball is drawn as ball() draws it and does not
  // roll. If you change how ball() or stone() colour a pixel, change the shader below to match, and the other way round.
  let GLR=null,glTried=false;
  function roller(){
    if(glTried)return GLR;glTried=true;
    try{
      const F=224,S=F*SS,R=S/2/(1+PAD),cv=mk(F,F),gl=cv.getContext('webgl2',{antialias:false,depth:false,stencil:false});
      if(!gl)return null;
      const f6=v=>v.toFixed(6),sh=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s};
      const prog=gl.createProgram();
      gl.attachShader(prog,sh(gl.VERTEX_SHADER,'#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));
      gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,`#version 300 es
precision highp float;precision highp sampler2D;
uniform sampler2D fa,fb,em;uniform vec2 off;uniform vec3 P,PS,IV;out vec4 o;
const float S=${S}.,R=${f6(R)},TS=${TS}.,ST=.17;
const vec3 K=vec3(${f6(K[0])},${f6(K[1])},${f6(K[2])}),HV=vec3(${f6(HV[0])},${f6(HV[1])},${f6(HV[2])});
float ss(float a,float b,float x){float q=clamp((x-a)/(b-a),0.,1.);return q*q*(3.-2.*q);}
vec3 tone(vec3 v){return mix(v,.75+.25*(1.-exp(-(v-.75)/.25)),step(.75,v));}
// the light on a point of the ball whose stone has relief A,B: as stone() works it out
vec3 lamp(vec3 n,vec4 A,vec4 B,out float lit,out float sp){
  vec3 p=normalize(vec3(n.x-A.r*.85-B.b,n.y-A.g*.85-B.a,n.z));float nl=max(0.,dot(p,K));
  lit=ss(0.,.5,nl);float dif=nl*1.12,ao=mix(.42,1.,ss(0.,.4,n.z)),up=.5+.5*p.z,fl=pow(1.-n.z,2.)*.1;
  sp=pow(max(0.,dot(p,HV)),22.)*.05*ao;
  return vec3((.2*up+.05+dif*1.06)*ao+fl*.9,(.22*up+.055+dif)*ao+fl,(.27*up+.05+dif*.9)*ao+fl*.85);
}
void main(){
  vec2 px=vec2(gl_FragCoord.x-.5,${F}.-.5-gl_FragCoord.y);vec3 acc=vec3(0.);float a=0.;
  for(int k=0;k<4;k++){
    vec2 h=px*2.+vec2(float(k&1),float(k>>1)),d=h+.5-S*.5;float rho=length(d),e=R-rho;if(e<=-1.)continue;
    float al=ss(-.6,.6,e);if(al<=0.)continue;
    float q=min(1.,rho/R);vec3 n=vec3(d/R*(q<1.?1.:R/rho),sqrt(max(0.,1.-q*q)));
    vec4 A=texture(fa,(d-off)/TS),B=texture(fb,(d-off)/TS),A0=texture(fa,d/TS),B0=texture(fb,d/TS),E=texelFetch(em,ivec2(h),0);
    float lit,sp,l0,s0;vec3 L=lamp(n,A,B,lit,sp),L0=lamp(n,A0,B0,l0,s0);
    float clear=E.r,line=E.g,cov=E.b,gr=.9+E.a*.2,chip=B.r*clear,M=A.a*(1.-.3*B.g*clear);
    vec3 pig=mix(mix(PS,P,lit),vec3(ST,ST,ST*.97),chip);
    acc+=tone(mix(pig*line*M*L+vec3(sp,sp,sp*.9),IV*gr*mix(L0,vec3(1.02),.5),cov))*al;a+=al;
  }
  if(a<=0.){o=vec4(0.);return;}
  o=vec4(pow(clamp(acc/a,0.,1.),vec3(1./2.2))*(a*.25),a*.25);
}`));
      gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(prog));
      gl.useProgram(prog);
      const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
      const loc=gl.getAttribLocation(prog,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
      // the relief, as two pictures the chip reads smoothly and that repeat at their edges
      const D=fields(),n=TS*TS,a=new Float32Array(n*4),b=new Float32Array(n*4);
      for(let i=0;i<n;i++){a[i*4]=D.BX[i];a[i*4+1]=D.BY[i];a[i*4+2]=D.PIT[i];a[i*4+3]=D.M[i];b[i*4]=D.CHIP[i];b[i*4+1]=D.CEDGE[i];b[i*4+2]=D.PNX[i];b[i*4+3]=D.PNY[i]}
      const ftex=(unit,data)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,TS,TS,0,gl.RGBA,gl.FLOAT,data);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);return t};
      ftex(0,a);ftex(1,b);
      gl.uniform1i(gl.getUniformLocation(prog,'fa'),0);gl.uniform1i(gl.getUniformLocation(prog,'fb'),1);gl.uniform1i(gl.getUniformLocation(prog,'em'),2);
      const U={off:gl.getUniformLocation(prog,'off'),P:gl.getUniformLocation(prog,'P'),PS:gl.getUniformLocation(prog,'PS'),IV:gl.getUniformLocation(prog,'IV')};
      if(gl.getError()!==gl.NO_ERROR)return null;
      let lost=false;cv.addEventListener('webglcontextlost',e=>{lost=true;GLR=null;if(e.preventDefault)e.preventDefault()});
      // what the emblem does to each point of a fighter's ball: how clear of it the point is (chips keep off it), how
      // dark its line makes the stone, how much paint covers it, the paint's grain. The same sums as ball().
      const ems=new Map();
      const emTex=(key,pale)=>{
        const id=key+'|'+(pale?1:0);let t=ems.get(id);if(t)return t;
        const T=stone(F),sd=emblem(key,S,R),ow=R*(pale?.03:.022),wr=R*.03,c0=-R*.06,c1=-R*.01,hw=R*.09,px=new Uint8Array(S*S*4);
        const bil=(x,y)=>{x=cl(x,0,S-1.001);y=cl(y,0,S-1.001);const xi=x|0,yi=y|0,fx=x-xi,fy=y-yi,o=yi*S+xi;return (sd[o]*(1-fx)+sd[o+1]*fx)*(1-fy)+(sd[o+S]*(1-fx)+sd[o+S+1]*fx)*fy};
        for(let i=0;i<S*S;i++){
          if(T.A[i]<=0)continue;
          const d=bil(T.EX[i],T.EY[i]),m=ss(-.6,.6,d),clear=1-ss(c0,c1,d);
          const line=(1-(ss(-ow-.6,-ow+.6,d)-m)*(pale?.92:.85))*(pale?1-.34*ss(-hw,0,d)*(1-m):1);
          const cov=m*(1-ss(wr,0,d)*T.W[i]*.2)*(1-(1-T.CM[i])*.35),gr=1+(T.GR[i]-1)*.3;
          px[i*4]=255*clear+.5;px[i*4+1]=255*cl(line,0,1)+.5;px[i*4+2]=255*cl(cov,0,1)+.5;px[i*4+3]=255*cl((gr-.9)*5,0,1)+.5;
        }
        t=gl.createTexture();gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,t);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,S,S,0,gl.RGBA,gl.UNSIGNED_BYTE,px);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
        if(ems.size>10){const old=ems.keys().next().value;gl.deleteTexture(ems.get(old));ems.delete(old)}
        ems.set(id,t);return t;
      };
      // draws a fighter's ball with its stone slid by (ox, oy) relief pixels; the picture is left on cv
      const draw=(key,col,ox,oy)=>{
        if(lost)return false;
        const base=hex(col),H=hsv(base),grey=H[1]<.1;
        const P=L3(rgb(H[0],H[1]*.9,H[2]*.96)),PS=L3(rgb(grey?H[0]:toward(H[0],265,14),Math.min(1,H[1]*1.05),H[2]*.96)),IV=L3([.985,.975,.94]);
        const pale=.3*lin(base[0])+.59*lin(base[1])+.11*lin(base[2])>.5,t=emTex(key,pale);
        gl.viewport(0,0,F,F);gl.disable(gl.BLEND);gl.useProgram(prog);
        gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,t);
        gl.uniform2f(U.off,ox,oy);gl.uniform3f(U.P,P[0],P[1],P[2]);gl.uniform3f(U.PS,PS[0],PS[1],PS[2]);gl.uniform3f(U.IV,IV[0],IV[1],IV[2]);
        gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
        return true;
      };
      return GLR={cv,draw,F,R};
    }catch(e){return GLR=null}
  }
  // A fighter's ball in the arena: x, y and r in arena units. Its stone slides by as far as the fighter has moved since
  // it was last drawn (kept for each fighter); a jump of more than a ball's width is a teleport, not a roll.
  const rolls=new WeakMap();
  function rolling(f,col,F,x,y,r){
    const G=roller();if(!G)return ball(f.key,col,F);
    try{
      let S=rolls.get(f);if(!S){S={x,y,ox:0,oy:0,cv:mk(G.F,G.F)};rolls.set(f,S)}
      const dx=x-S.x,dy=y-S.y;S.x=x;S.y=y;
      if(dx*dx+dy*dy<r*r*4){S.ox=(S.ox+dx/r*G.R)%TS;S.oy=(S.oy+dy/r*G.R)%TS}
      if(!G.draw(f.key,col,S.ox,S.oy))return ball(f.key,col,F);
      const c=S.cv.getContext('2d');c.clearRect(0,0,G.F,G.F);c.drawImage(G.cv,0,0);
      return S.cv;
    }catch(e){return ball(f.key,col,F)}
  }
  // the picture of a fighter's ball as it was last drawn in the arena (for the pieces it breaks into when it falls)
  function pictureOf(f,col){const S=rolls.get(f);return S&&S.cv?S.cv:ball(f.key,col,224)}
  // two picture sizes: small for the cards, large for the arena and the matchup
  const size=px=>px<=140?128:224;
  // draws the ball; floor = it stands in the arena, so it throws a shadow (away from the lamp, longer than wide, firm
  // by the ball) and darkens the bricks where it meets them. hit = it has just been struck, so it flashes pale.
  function drawBall(g,pic,x,y,r,alpha,hit,floor){
    if(floor){
      g.save();g.globalAlpha=alpha;
      g.translate(x-KDX*r*.42,y-KDY*r*.42);g.rotate(Math.atan2(-KDY,-KDX));g.scale(1.18,1);
      let gr=g.createRadialGradient(-r*.12,0,r*.45,0,0,r*1.02);
      gr.addColorStop(0,'rgba(0,0,0,.7)');gr.addColorStop(.7,'rgba(0,0,0,.64)');gr.addColorStop(1,'rgba(0,0,0,0)');
      g.fillStyle=gr;g.beginPath();g.arc(0,0,r*1.02,0,TAU);g.fill();
      g.restore();g.save();g.globalAlpha=alpha;
      gr=g.createRadialGradient(x,y,r*.94,x,y,r*1.1);gr.addColorStop(0,'rgba(0,0,0,.55)');gr.addColorStop(1,'rgba(0,0,0,0)');
      g.fillStyle=gr;g.beginPath();g.arc(x,y,r*1.1,0,TAU);g.fill();
      g.restore();
    }
    const w=r*(1+PAD);
    g.save();g.globalAlpha=alpha;g.imageSmoothingEnabled=true;try{g.imageSmoothingQuality='high'}catch(e){}
    g.drawImage(pic,x-w,y-w,2*w,2*w);
    if(hit){g.globalAlpha=alpha*.38;g.fillStyle='#fff';g.beginPath();g.arc(x,y,r*.985,0,TAU);g.fill()}
    g.restore();
  }

  // ---- weapons ----
  // name -> [width, height] of its picture. Every picture was made at 170 pixels of reach, with a tenth of that
  // behind the grip.
  const STRIPS={sword4:[194,58],sword3:[194,66],sword2:[194,102],sword1:[194,84],axe2:[194,176],bat:[194,52],dagger:[194,68],knife:[194,68],scythe:[194,254],cutlass:[194,92],tentacle:[194,124],spear:[194,32],wrench:[194,74],crystal:[194,186],hammer:[194,156],rifle:[194,226],clock:[194,40],pincer:[194,116],yoyo:[96,96],ballr:[96,96],ballb:[96,96],
    katana:[194,52],staff:[194,114],axe:[194,144],trident:[194,136],raygun:[194,208],cleaver:[194,104],cane:[194,108],arrow:[194,76],bow:[194,122],boomerang:[194,130]};         // the last ten: Build 91, drawn by brawl-parts.js
  // PARTS (Build 92): the rest of what fighters carry and wear, drawn by brawl-parts.js. These are small and many, so
  // each says its own scale and they are fetched only for a fight that needs them (USES), never all at the start:
  //   name:[frame width, frame height, pixels to one model unit, where the model's origin is across the frame, frames]
  // A picture with one frame is for a thing that never turns (it is lit for one direction only).
  const PARTS={
    stick:[124,28,110,4.4,8],rod:[146,58,130,9.1,8],float:[56,84,44,27.28,1],railgun:[160,60,140,12.6,8],pod:[44,72,60,21.6,1],bowl:[72,72,64,35.84,8],
    drone:[88,88,40,44,8],horn:[114,102,90,18,8],leg:[94,52,80,9.6,8],sleg:[94,56,80,9.6,8],spike:[48,40,44,1.76,8],spine:[44,14,40,1.6,8],
    thorn:[44,32,40,1.6,8],plate:[44,70,110,-88,8],bumper:[54,128,60,-18,8],tail:[106,50,90,5.4,8],wing:[56,104,48,2.4,8],snake:[110,54,90,5.4,8],
    frogleg:[76,50,56,34.72,8],stalk:[76,34,64,2.56,8],casket:[70,64,56,34.72,1],post:[94,94,40,46.4,1],postcap:[52,52,40,25.6,1],ice:[88,88,36,43.92,8],
    cap:[82,98,36,40.32,1],saw:[172,82,140,23.8,8],saw2:[172,82,140,23.8,8],die1:[56,56,44,27.28,1],die2:[56,56,44,27.28,1],die3:[56,56,44,27.28,1],
    die4:[56,56,44,27.28,1],die5:[56,56,44,27.28,1],die6:[56,56,44,27.28,1],shield:[110,107,96,57.6,1],flask0:[68,45,60,36,8],flask1:[68,45,60,36,8],
    flask2:[68,45,60,36,8],pie:[73,69,64,38.4,1],mine:[64,76,56,33.6,1],revolver:[96,85,84,8.4,8],duckling:[64,41,56,33.6,8],missile:[73,31,64,38.4,8],
    glove:[59,45,52,31.2,8]
  };
  Object.assign(STRIPS,PARTS);
  // the pictures a class's own drawing uses (brawl-parts.js), so they can be fetched before its fight starts
  const USES={
    archer:['bow','arrow'],hunter:['boomerang'],wizard:['staff'],samurai:['katana'],viking:['axe'],gladiator:['trident'],
    plague:['cane'],laser:['raygun'],chef:['cleaver','pie'],drum:['stick'],cowboy:['revolver'],fisher:['rod','float'],
    chainsaw:['saw','saw2'],spartan:['shield'],railgun:['railgun'],mech:['pod','missile'],alchemist:['flask0','flask1','flask2'],bowler:['bowl'],
    dice:['die1','die2','die3','die4','die5','die6'],drone:['drone'],duck:['duckling'],miner:['mine'],jester:['casket'],mime:['glove'],
    bull:['horn'],crab:['leg'],spider:['sleg'],spikes:['spike'],cactus:['spine'],bramble:['thorn'],
    turtle:['plate'],smith:['plate'],roomba:['bumper'],cat:['tail'],moth:['wing'],medusa:['snake'],
    frog:['frogleg'],snail:['stalk'],bumper:['post','postcap'],glacier:['ice'],mushroom:['cap']
  };
  const uses=key=>USES[key]||[];
  // Other drawing files (brawl-parts2.js and later) add pictures of their own without editing the tables above:
  //   ART.register('name',[frame width, frame height, pixels to one model unit, origin across the frame, frames])
  //   ART.use('classkey',['name',...])     so the pictures are fetched before that class's fight
  function register(name,meta){if(name&&meta&&!STRIPS[name])STRIPS[name]=meta}
  function use(key,names){const A=USES[key]||(USES[key]=[]);for(const n of names||[])if(A.indexOf(n)<0)A.push(n)}
  const RP=170,BACK=.1,FRAMES=8;
  // loose parts: drawn at the arm's tip, r arena units in radius; string = a string runs to it from the ball
  const LOOSE={yoyo:{r:6.6,string:true},ballr:{r:5.2},ballb:{r:5.2}};
  // which picture each fighter's arm is; EXTRA is the blade an upgrade adds; GUN is the Gunner's barrel
  // The Knight's sword is sword3 since Build 109: a slim longsword made for the game (bright ridged steel, a gold guard,
  // a ruby in the cross). The user: "change the knights sword. It should be skinnier and cooler." Before it was sword2,
  // a library two-hander broadened to read at fight size; that picture is still in art/weapons.
  const HELD={blade:'sword3',mace:'bat',leech:'dagger',twin:'knife',fury:'axe2',necro:'scythe',pirate:'cutlass',octopus:'tentacle',spartan:'spear',engineer:'wrench',crystal:'crystal',smith:'hammer',clock:'clock',crab:'pincer'};
  // the picture for one of a fighter's arms
  // the Extra blade is sword4 since Build 110 (the Knight's sword's plainer brother; it was sword1, a broad library blade,
  // which the Emperor's guards still carry). The user: "make that sword slightly slimmer too".
  const pick=(f,A)=>A.extra?'sword4':f.key==='yoyo'?'yoyo':f.key==='jester'?(A.a?'ballb':'ballr'):HELD[f.key];
  const strips={};
  // the picture strip for a weapon, once it has arrived; until then (and for a name with no picture) null, and the
  // arm is drawn in code as before
  function strip(name){
    if(!name||!STRIPS[name])return null;
    let T=strips[name];if(T)return T.ready?T:null;
    const Q=STRIPS[name];
    T=strips[name]={ready:false,fw:Q[0],fh:Q[1],rp:Q[2]||RP,ox:Q[3]===undefined?BACK*RP:Q[3],n:Q[4]||FRAMES,loose:LOOSE[name]||null,ven:null,tints:null};
    try{
      const im=new Image();
      im.onload=()=>{try{
        const sh=mk(im.width,im.height),c=sh.getContext('2d');c.drawImage(im,0,0);c.globalCompositeOperation='source-in';c.fillStyle='#000';c.fillRect(0,0,sh.width,sh.height);
        const pic=mk(im.width,im.height);pic.getContext('2d').drawImage(im,0,0);             // kept decoded (Build 87): no pause to decode it mid-fight
        T.img=pic;T.sh=sh;T.ready=true}catch(e){}};
      im.src='art/weapons/'+name+'-'+WV+'.webp';
    }catch(e){}
    return null;
  }
  // the same picture stained green, for the end of a poisoned weapon (Build 90; see drawHeld). Made the first time it
  // is needed (Build 92): most fights have no poison, and every stained copy is as large as its picture.
  function venOf(T){
    if(T.ven)return T.ven;
    try{const ven=mk(T.img.width,T.img.height),vc=ven.getContext('2d');vc.drawImage(T.img,0,0);vc.globalCompositeOperation='source-atop';vc.fillStyle='rgba(104,186,58,.5)';vc.fillRect(0,0,ven.width,ven.height);T.ven=ven}catch(e){}
    return T.ven;
  }
  // a picture baked pale, coloured for one fighter (a tail or a leg in its own paint). A few are kept per picture.
  function tintOf(T,col){
    if(!T.tints)T.tints={};
    let c=T.tints[col];if(c)return c;
    try{
      const ks=Object.keys(T.tints);if(ks.length>5)delete T.tints[ks[0]];
      c=mk(T.img.width,T.img.height);const q=c.getContext('2d');q.drawImage(T.img,0,0);q.globalCompositeOperation='multiply';q.fillStyle=col;q.fillRect(0,0,c.width,c.height);
      q.globalCompositeOperation='destination-in';q.drawImage(T.img,0,0);T.tints[col]=c;
    }catch(e){return T.img}
    return c;
  }
  // a weapon set into the side of the ball at (x,y): an = the way it points, len = the arm's reach beyond the ball
  // coat: how much of its outer end is dipped in poison, as a share of its length (0 or nothing = none). The user was
  // shown a dot on the tip (what it was), the end dipped, the whole weapon green and bubbles: "Make it A but slightly
  // more subtle." A was the end dipped; it is a little shorter and paler than the sample.
  function drawHeld(g,x,y,r,T,an,len,alpha,coat){
    const c=Math.cos(an),s=Math.sin(an),k=(len+r*.1)/RP,fw=T.fw*k,fh=T.fh*k,gx=BACK*RP*k,hx=x+c*r*.9,hy=y+s*r*.9,lift=r*.5;
    // the two frames lit for the directions either side of this one, and how far between them it is
    const fp=((an/TAU*FRAMES)%FRAMES+FRAMES)%FRAMES,row=Math.floor(fp)%FRAMES,row2=(row+1)%FRAMES,ft=fp-Math.floor(fp);
    g.save();g.imageSmoothingEnabled=true;try{g.imageSmoothingQuality='high'}catch(e){}
    // its shadow, on the floor and never on the ball
    g.save();g.beginPath();g.rect(x-400,y-400,800,800);g.arc(x,y,r*1.01,0,TAU,true);g.clip('evenodd');
    g.globalAlpha=alpha*.4;g.translate(hx-KDX*lift,hy-KDY*lift);g.rotate(an);g.drawImage(T.sh,0,row*T.fh,T.fw,T.fh,-gx,-fh/2,fw,fh);g.restore();
    // the weapon, cut off where it enters the ball
    g.beginPath();g.rect(x-400,y-400,800,800);g.arc(x,y,r*.955,0,TAU,true);g.clip('evenodd');
    g.globalAlpha=alpha;g.translate(hx,hy);g.rotate(an);g.drawImage(T.img,0,row*T.fh,T.fw,T.fh,-gx,-fh/2,fw,fh);
    if(ft>.03){g.globalAlpha=alpha*ft;g.drawImage(T.img,0,row2*T.fh,T.fw,T.fh,-gx,-fh/2,fw,fh)}
    const V=coat>0?venOf(T):null;
    if(V){
      const sx=Math.max(0,Math.round(RP*(1+BACK)-coat*RP)),sw=T.fw-sx;
      g.globalAlpha=alpha;g.drawImage(V,sx,row*T.fh,sw,T.fh,-gx+sx*k,-fh/2,sw*k,fh);
      if(ft>.03){g.globalAlpha=alpha*ft;g.drawImage(V,sx,row2*T.fh,sw,T.fh,-gx+sx*k,-fh/2,sw*k,fh)}
    }
    g.restore();
  }
  // a picture placed anywhere, for brawl-parts.js: (x,y) is where its model's origin goes (a weapon's held end; its
  // middle with o.mid), an the way it points, len the arena length of one model unit (a weapon's whole length).
  //   o.upto  draw only that share of it from the origin (a sheathed blade, an arrow's tail)
  //   o.ball  keep its shadow off that fighter's ball;  o.cut  also cut the picture itself off where it enters that ball
  //   o.flip  mirrored across its length (the other horn, the other wing), lit as a mirrored thing would be
  //   o.wide  stretched across its length by this much (a wing that beats)
  //   o.tint  coloured with this (the picture was baked pale);  o.snap  no blending between frames (many small things)
  //   o.lift  how far its shadow falls (5);  o.flat  no shadow at all (it lies on the ball)
  const LAMP2=2*Math.atan2(KDY,KDX);
  function drawAt(g,T,x,y,an,len,alpha,o){
    o=o||{};
    const N=T.n,k=len/T.rp,fh=T.fh*k*(o.wide||1),gx=o.mid?(BACK+.5)*RP*k:T.ox*k,lift=o.lift===undefined?5:o.lift,sw=o.upto?Math.min(T.fw,Math.round(T.ox+o.upto*T.rp)):T.fw,dw=sw*k;
    const la=o.flip?LAMP2-an:an,fp=N>1?((la/TAU*N)%N+N)%N:0,row=Math.floor(fp)%N,row2=(row+1)%N,ft=N>1&&!o.snap?fp-Math.floor(fp):0,sy=o.flip?-1:1;
    const img=o.tint?tintOf(T,o.tint):T.img,B=o.cut||o.ball;
    g.save();g.imageSmoothingEnabled=true;try{g.imageSmoothingQuality='high'}catch(e){}
    if(!o.flat){
      g.save();
      if(B){g.beginPath();g.rect(x-400,y-400,800,800);g.arc(B.x,B.y,B.r*1.01,0,TAU,true);g.clip('evenodd')}
      g.globalAlpha=alpha*.4;g.translate(x-KDX*lift,y-KDY*lift);g.rotate(an);g.scale(1,sy);g.drawImage(T.sh,0,row*T.fh,sw,T.fh,-gx,-fh/2,dw,fh);g.restore();
    }
    if(o.cut){g.beginPath();g.rect(x-400,y-400,800,800);g.arc(o.cut.x,o.cut.y,o.cut.r*.955,0,TAU,true);g.clip('evenodd')}
    g.translate(x,y);g.rotate(an);g.scale(1,sy);g.globalAlpha=alpha;g.drawImage(img,0,row*T.fh,sw,T.fh,-gx,-fh/2,dw,fh);
    if(ft>.03){g.globalAlpha=alpha*ft;g.drawImage(img,0,row2*T.fh,sw,T.fh,-gx,-fh/2,dw,fh)}
    g.restore();
  }
  // a loose part at an arm's tip (tx,ty): its string from the ball's rim if it has one, its shadow, then itself
  function drawLoose(g,x,y,r,T,an,tx,ty,alpha,coat){
    const L=T.loose,w=L.r*1.2,lift=r*.5;
    g.save();g.globalAlpha=alpha;g.imageSmoothingEnabled=true;try{g.imageSmoothingQuality='high'}catch(e){}
    if(L.string){
      const sx=x+Math.cos(an)*r*.96,sy=y+Math.sin(an)*r*.96;
      g.lineCap='round';g.strokeStyle='rgba(0,0,0,.4)';g.lineWidth=.7;g.beginPath();g.moveTo(sx-KDX*lift,sy-KDY*lift);g.lineTo(tx-KDX*lift,ty-KDY*lift);g.stroke();
      g.strokeStyle='#e6dfcc';g.lineWidth=.75;g.beginPath();g.moveTo(sx,sy);g.lineTo(tx,ty);g.stroke();
    }
    g.globalAlpha=alpha*.4;g.drawImage(T.sh,tx-w-KDX*lift,ty-w-KDY*lift,2*w,2*w);
    g.globalAlpha=alpha;g.drawImage(T.img,tx-w,ty-w,2*w,2*w);
    if(coat>0&&venOf(T))g.drawImage(T.ven,tx-w,ty-w,2*w,2*w);
    g.restore();
  }
  // the health plaque: a small slab of the same stone as the buttons. Returns false until its picture has arrived.
  let slab=null,slabReady=false;
  function plaque(g,x,y,w,h){
    if(!slab){slab=new Image();slab.onload=()=>{slabReady=true};try{slab.src='art/ui/block-v4.png'}catch(e){}}
    if(!slabReady)return false;
    const sl=30,c=h*.3,iw=slab.width,ih=slab.height,xs=[0,sl,iw-sl,iw],ys=[0,sl,ih-sl,ih],x0=x-w/2,y0=y-h/2,xd=[x0,x0+c,x0+w-c,x0+w],yd=[y0,y0+c,y0+h-c,y0+h];
    g.save();g.fillStyle='rgba(0,0,0,.5)';g.fillRect(x0+.5,y0+1.1,w,h);
    for(let j=0;j<3;j++)for(let i=0;i<3;i++)g.drawImage(slab,xs[i],ys[j],xs[i+1]-xs[i],ys[j+1]-ys[j],xd[i],yd[j],xd[i+1]-xd[i],yd[j+1]-yd[j]);
    g.restore();return true;
  }
  // get the costly things ready while the player is still on the first screen: the stone at both sizes, then the pictures
  try{
    setTimeout(()=>{try{fields();stone(128)}catch(e){}},500);
    setTimeout(()=>{try{stone(224);roller()}catch(e){}},1400);
    setTimeout(()=>{plaque({save(){},restore(){},fillRect(){},drawImage(){}},0,0,1,1);for(const k of Object.keys(STRIPS))if(!PARTS[k])strip(k)},2200);
  }catch(e){}
  return {ok:true,ball,rolling,pictureOf,size,drawBall,strip,drawHeld,drawLoose,drawAt,uses,register,use,pick,plaque,HELD,EXTRA:'sword4',GUN:'rifle'};
})();
