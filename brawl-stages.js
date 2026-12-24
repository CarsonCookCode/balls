// How a fight's three stages are shown (STAGES in brawl-sim.js: 15 s double damage, 30 s faster, 45 s Chaos).
// The user, 2026-12-24, on the first plain bars: "make the bars more visually interesting and like themed to the effect.
// Like maybe speed is purple with arrows. And there should be some kind of visual effect when it's done. And the sound
// should be better when it's done and themed to each effect." (the sounds: stage1..3 in tools/sfx-build.js)
// So each stage has a colour, an icon and a moving pattern of its own:
//   double damage  amber, crossed swords, slanted blade cuts
//   speed          purple, three arrowheads, arrowheads racing to the right
//   chaos          red, a burning skull, crossed cuts that throb (triple damage and double speed, deepening: see below)
// and when a bar fills ("when it's done") its medallion lights and jumps, pieces fly off it in the stage's own shape,
// a plate with the stage's name drops onto the arena's top wall, and the arena's edge glows in the stage's colour.
// Of three layouts shown on 2026-12-24 the user chose this one ("I like the skeleton vs goblin layout"): a thin track in
// three parts over the arena with a medallion at the end of each. The same day: "change the speed up icon to be just like
// a 3arrow thing or more comprehensible icon. Call the third stage chaos. And every 10 seconds from there it should speed
// up +.5x and +.5x damage. There shouldn't be a bar for that but maybe some indicator and sound." So in Chaos the skull's
// medallion carries a small numbered badge (2, 3 ...) that goes up each time, with a jump, embers, a red glow and a
// smaller plate ("CHAOS 2"); the sound is the Chaos horn a step higher each time (brawl-app.js).
// Everything here is drawn in the video's 1080 x 1920 frame; `now` is a running clock in seconds (the moving patterns),
// `sp` is [stage, seconds since it began] while that stage's announcement may still show, else null; `cp` is the same
// for Chaos deepening: [level, seconds since], level 0 = not yet.
// The swords and the skull are icons from game-icons.net (crossed swords by Lorc, burning skull by Skoll), used under the
// Creative Commons Attribution 3.0 licence and credited in credits.html; recoloured and resized. The arrowheads are drawn here.
// This file only draws. It is not one of the rule files, so changing it never resets the ladder.
const StageUI=(()=>{
  const DISPLAY="Cinzel, 'Times New Roman', serif",PAPER='#f3ead6',GOLD='#c9a45c',GOLD_LO='#7a5d2b',SUN='#f0dca4',EDGE='#090b0d';
  const TH=[
    {name:'DOUBLE DAMAGE',col:'#f58a1f',hi:'#ffd58c',lo:'#8f3d06',dark:'#2b1505'},
    {name:'SPEED UP',col:'#9a55ff',hi:'#e2ccff',lo:'#41188f',dark:'#190b33'},
    {name:'CHAOS',col:'#ee2b3c',hi:'#ffb8a6',lo:'#740a15',dark:'#2c0509'}];
  const ICON=[
    'M19.75 14.438c59.538 112.29 142.51 202.35 232.28 292.718l3.626 3.75l.063-.062c21.827 21.93 44.04 43.923 66.405 66.25c-18.856 14.813-38.974 28.2-59.938 40.312l28.532 28.53l68.717-68.717c42.337 27.636 76.286 63.646 104.094 105.81l28.064-28.06c-42.47-27.493-79.74-60.206-106.03-103.876l68.936-68.938l-28.53-28.53c-11.115 21.853-24.413 42.015-39.47 60.593c-43.852-43.8-86.462-85.842-130.125-125.47c-.224-.203-.432-.422-.656-.625C183.624 122.75 108.515 63.91 19.75 14.437zm471.875 0c-83.038 46.28-154.122 100.78-221.97 161.156l22.814 21.562l56.81-56.812l13.22 13.187l-56.438 56.44l24.594 23.186c61.802-66.92 117.6-136.92 160.97-218.72zm-329.53 125.906l200.56 200.53a403 403 0 0 1-13.405 13.032L148.875 153.53zm-76.69 113.28l-28.5 28.532l68.907 68.906c-26.29 43.673-63.53 76.414-106 103.907l28.063 28.06c27.807-42.164 61.758-78.174 104.094-105.81l68.718 68.717l28.53-28.53c-20.962-12.113-41.08-25.5-59.937-40.313c17.865-17.83 35.61-35.433 53.157-52.97l-24.843-25.655l-55.47 55.467c-4.565-4.238-9.014-8.62-13.374-13.062l55.844-55.844l-24.53-25.374c-18.28 17.856-36.602 36.06-55.158 54.594c-15.068-18.587-28.38-38.758-39.5-60.625z',
    null,
    'm268.725 389.28l3.74 28.7h-30.89l3.74-28.7a11.705 11.705 0 1 1 23.41 0m33.84-71.83a29.5 29.5 0 1 0 29.5 29.5a29.5 29.5 0 0 0-29.51-29.5zm-94.4 0a29.5 29.5 0 1 0 29.5 29.5a29.5 29.5 0 0 0-29.51-29.5zm245.71-62c0 98.2-48.22 182.68-117.39 220.24c-46 28.26-112.77 28.26-156.19 2.5c-71.72-36.21-122.17-122.29-122.17-222.73c0-78.16 30.54-147.63 77.89-191.67c0 0-42.08 82.86 9.1 135c-11.67-173.77 169.28-63 118-184c151.79 83.33 9.14 105 84.1 148.21c0 0 66.21 47 36.4-91.73c42.95 43.99 70.25 110.3 70.25 184.19zm-68.54 29.87c-2.45-65.49-54.88-119.59-120.26-124.07c-3.06-.21-6.15-.31-9.16-.31a129.4 129.4 0 0 0-129.43 129.35a132.15 132.15 0 0 0 24.51 76v25a35 35 0 0 0 34.74 34.69h6.26v16.61a34.66 34.66 0 0 0 34.71 34.39h61.78a34.48 34.48 0 0 0 34.51-34.39v-16.61h5.38a34.89 34.89 0 0 0 34.62-34.75v-28a129.32 129.32 0 0 0 22.33-77.9z'];
  const paths=[];
  const icon=k=>{if(paths[k]===undefined){try{paths[k]=ICON[k]?new Path2D(ICON[k]):null}catch(e){paths[k]=null}}return paths[k]};   // (null where a canvas has no Path2D: the medallion is then drawn without its icon)
  const cl=v=>v<0?0:v>1?1:v;
  const rnd=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
  const rgba=(hex,a)=>'rgba('+parseInt(hex.slice(1,3),16)+','+parseInt(hex.slice(3,5),16)+','+parseInt(hex.slice(5,7),16)+','+a+')';
  function rr(c,x,y,w,h,r){c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r||0);else c.rect(x,y,w,h)}
  function label(c,str,x,y,size,maxW,fill,stroke,lw){
    let s=size;c.font='900 '+s+'px '+DISPLAY;
    while(s>14&&c.measureText(str).width>maxW){s-=2;c.font='900 '+s+'px '+DISPLAY}
    c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
    if(stroke){c.lineWidth=lw||6;c.strokeStyle=stroke;c.strokeText(str,x,y)}
    c.fillStyle=fill;c.fillText(str,x,y);
  }
  // one solid arrowhead pointing right, its point at (x,y), h tall
  function head(c,x,y,h){c.beginPath();c.moveTo(x-h*.62,y-h/2);c.lineTo(x-h*.24,y-h/2);c.lineTo(x+h*.2,y);c.lineTo(x-h*.24,y+h/2);c.lineTo(x-h*.62,y+h/2);c.lineTo(x-h*.18,y);c.closePath();c.fill()}
  // the stage's own moving pattern over the box (the caller has clipped to what may show)
  function pattern(c,k,x,y,w,h,now,a){
    if(k===1){                                                 // arrowheads racing to the right
      const step=h*.92,off=(now*h*3.4)%step;
      c.strokeStyle='rgba(255,255,255,'+(.55*a)+')';c.lineWidth=Math.max(3,h*.17);c.lineJoin='miter';c.lineCap='butt';
      for(let px=x-step+off;px<x+w+step;px+=step){c.beginPath();c.moveTo(px-h*.2,y+h*.13);c.lineTo(px+h*.2,y+h/2);c.lineTo(px-h*.2,y+h*.87);c.stroke()}
      return;
    }
    // blade cuts: slanted, pointed at both ends; Chaos crosses them and makes them throb
    const step=h*(k===2?1.02:.74),off=(now*h*.45)%step,beat=k===2?.55+.45*Math.sin(now*9.5):1,th=h*.075;
    c.fillStyle='rgba(255,255,255,'+(.34*a*beat)+')';
    const cut=(px,dir)=>{
      const ax=px,ay=dir>0?y+h*.94:y+h*.06,bx=px+h*.5,by=dir>0?y+h*.06:y+h*.94,mx=(ax+bx)/2,my=(ay+by)/2,nx=.86,ny=dir>0?.51:-.51;
      c.beginPath();c.moveTo(ax,ay);c.lineTo(mx+nx*th,my+ny*th);c.lineTo(bx,by);c.lineTo(mx-nx*th,my-ny*th);c.closePath();c.fill();
    };
    for(let px=x-h-step+off;px<x+w+h;px+=step){cut(px,1);if(k===2)cut(px,-1)}
  }
  // one bar: a dark trough tinted with its stage and faintly showing the pattern, filled to p with the stage's colour
  function bar(c,x,y,w,h,p,k,now,r,lit){
    const T=TH[k];p=cl(p);
    rr(c,x-5,y-5,w+10,h+10,r+4);c.fillStyle=EDGE;c.fill();
    rr(c,x-2,y-2,w+4,h+4,r+2);c.fillStyle=lit?GOLD:GOLD_LO;c.fill();
    rr(c,x,y,w,h,r);c.fillStyle=T.dark;c.fill();
    c.save();rr(c,x,y,w,h,r);c.clip();
    pattern(c,k,x,y,w,h,now,.2);
    const sh=c.createLinearGradient(0,y,0,y+h);sh.addColorStop(0,'rgba(0,0,0,.5)');sh.addColorStop(.35,'rgba(0,0,0,0)');c.fillStyle=sh;c.fillRect(x,y,w,h);
    if(p>0){
      const fw=w*p;
      c.beginPath();c.rect(x,y,fw,h);c.clip();
      const gr=c.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,T.hi);gr.addColorStop(.16,T.col);gr.addColorStop(.6,T.col);gr.addColorStop(1,T.lo);
      c.fillStyle=gr;c.fillRect(x,y,fw,h);
      pattern(c,k,x,y,fw,h,now,1);
      c.fillStyle='rgba(255,255,255,.22)';c.fillRect(x,y+h*.08,fw,h*.16);
      if(p<1){                                                 // the filling end burns bright
        const e=c.createLinearGradient(x+fw-h*.9,0,x+fw,0);e.addColorStop(0,'rgba(255,255,255,0)');e.addColorStop(1,'rgba(255,255,255,.85)');
        c.fillStyle=e;c.fillRect(x+fw-h*.9,y,h*.9,h);
      }
    }
    c.restore();
  }
  // a round medallion holding the stage's icon: dark until its stage has begun, then lit in the stage's colour
  function medal(c,x,y,r,k,lit,s,glow){
    const T=TH[k];
    c.save();c.translate(x,y);if(s&&s!==1)c.scale(s,s);
    if(glow>0){const g=c.createRadialGradient(0,0,r*.6,0,0,r*2.3);g.addColorStop(0,rgba(T.col,.75*glow));g.addColorStop(1,rgba(T.col,0));c.fillStyle=g;c.beginPath();c.arc(0,0,r*2.3,0,6.2832);c.fill()}
    c.fillStyle=EDGE;c.beginPath();c.arc(0,r*.1,r*1.1,0,6.2832);c.fill();
    const rim=c.createLinearGradient(0,-r,0,r);rim.addColorStop(0,SUN);rim.addColorStop(.5,GOLD);rim.addColorStop(1,GOLD_LO);
    c.fillStyle=rim;c.beginPath();c.arc(0,0,r,0,6.2832);c.fill();
    c.fillStyle=EDGE;c.beginPath();c.arc(0,0,r*.85,0,6.2832);c.fill();
    if(lit){const g=c.createRadialGradient(0,-r*.25,r*.1,0,0,r*.8);g.addColorStop(0,T.col);g.addColorStop(1,T.lo);c.fillStyle=g}else c.fillStyle='#1b2227';
    c.beginPath();c.arc(0,0,r*.78,0,6.2832);c.fill();
    const ink=lit?'#fff7e8':rgba(T.col,.6);
    if(k===1){                                                 // speed: three arrowheads in a row, like a fast-forward mark
      const h=r*.78,gap=r*.4;
      if(lit){c.fillStyle='rgba(0,0,0,.45)';for(let n=-1;n<=1;n++)head(c,n*gap+r*.2,r*.07,h)}
      c.fillStyle=ink;for(let n=-1;n<=1;n++)head(c,n*gap+r*.2,0,h);
    }else{
      const I=icon(k),q=r*1.12/512;c.save();c.scale(q,q);c.translate(-256,-256);
      if(I&&lit){c.fillStyle='rgba(0,0,0,.45)';c.save();c.translate(0,22);c.fill(I);c.restore()}
      if(I){c.fillStyle=ink;c.fill(I)}
      c.restore();
    }
    if(lit){c.fillStyle='rgba(255,255,255,.2)';c.beginPath();c.ellipse(0,-r*.42,r*.5,r*.22,0,0,6.2832);c.fill()}
    c.restore();
  }
  // pieces flying off a bar the moment its stage begins, in the stage's own shape: shards, arrowheads, embers
  function burst(c,k,ox,oy,wide,ts,n,pw){
    const life=.9;if(ts<0||ts>life)return;
    const T=TH[k],fade=cl((life-ts)/.4),run=(1-Math.exp(-4.2*ts))/4.2;
    c.save();
    for(let i=0;i<n;i++){
      const up=rnd(i*5+4)<.5?-1:1,a=k===1?(rnd(i*5+1)-.5)*1.1:(.25+rnd(i*5+1)*2.64)*up,v=(300+620*rnd(i*5+2))*pw;
      const x0=ox+(rnd(i*5+3)-.5)*wide,x=x0+Math.cos(a)*v*run,y=oy+Math.sin(a)*v*run+(k===0?520:k===2?-150:0)*ts*ts,sz=(7+9*rnd(i*5+5))*pw*(1-.5*ts/life);
      c.globalAlpha=fade;c.fillStyle=i%3?T.col:T.hi;
      if(k===1){c.save();c.translate(x,y);c.rotate(a);head(c,sz,0,sz*2);c.restore()}
      else if(k===0||i%2){c.save();c.translate(x,y);c.rotate(a+ts*(4+6*rnd(i))*(i%2?1:-1));c.beginPath();c.moveTo(-sz*1.3,0);c.lineTo(0,-sz*.38);c.lineTo(sz*1.3,0);c.lineTo(0,sz*.38);c.closePath();c.fill();c.restore()}
      else{c.beginPath();c.arc(x,y,sz*.55,0,6.2832);c.fill();c.fillStyle='#fff3d6';c.beginPath();c.arc(x,y,sz*.24,0,6.2832);c.fill()}
    }
    c.restore();
  }
  // the arena's edge glows in the stage's colour as it begins
  function glow(c,k,ts,ax,ay,as,life,strength){
    if(ts<0||ts>life)return;
    const a=Math.pow(1-ts/life,1.6)*strength,T=TH[k],d=110;
    c.save();c.beginPath();c.rect(ax,ay,as,as);c.clip();
    for(const s of [[ax,ay,0,d,ax,ay,as,d],[ax,ay+as,0,-d,ax,ay+as-d,as,d],[ax,ay,d,0,ax,ay,d,as],[ax+as,ay,-d,0,ax+as-d,ay,d,as]]){
      const g=c.createLinearGradient(s[0],s[1],s[0]+s[2],s[1]+s[3]);g.addColorStop(0,rgba(T.col,a));g.addColorStop(1,rgba(T.col,0));c.fillStyle=g;c.fillRect(s[4],s[5],s[6],s[7]);
    }
    c.restore();
  }
  // a plate in the stage's colour dropped onto the arena's top wall, with the stage's medallion at its left end
  // (at: where its middle stands instead, with no drop: the game's fight page puts it over the track itself)
  function plate(c,k,txt,ts,life,ay,pw,ph,size,at){
    if(ts<0||ts>=life)return;
    const T=TH[k],pin=cl(ts/.16),e=1-(1-pin)*(1-pin),out=cl((life-ts)/.25);
    c.save();c.globalAlpha=out;c.translate(540,at!=null?at:ay+ph/2+46-(1-e)*70);c.scale(.7+.3*e,.7+.3*e);
    rr(c,-pw/2-6,-ph/2-6,pw+12,ph+12,18);c.fillStyle=EDGE;c.fill();
    rr(c,-pw/2-2,-ph/2-2,pw+4,ph+4,15);c.fillStyle=GOLD;c.fill();
    const g=c.createLinearGradient(0,-ph/2,0,ph/2);g.addColorStop(0,T.col);g.addColorStop(1,T.lo);rr(c,-pw/2+3,-ph/2+3,pw-6,ph-6,11);c.fillStyle=g;c.fill();
    c.save();rr(c,-pw/2+3,-ph/2+3,pw-6,ph-6,11);c.clip();pattern(c,k,-pw/2,-ph/2,pw,ph,ts,.45);c.restore();
    label(c,txt,ph*.37,3,size,pw-ph*1.6,'#ffffff','rgba(0,0,0,.85)',9);
    medal(c,-pw/2+ph*.11,0,ph*.54,k,true,1,.4);
    c.restore();c.globalAlpha=1;
  }
  const flashOf=(sp,len)=>sp&&sp[1]<len?1-sp[1]/len:0;
  // where the track sits: three parts, a medallion at the end of each
  const X=96,W=868,Y=466,H=22,GAP=10,SW=(W-2*GAP)/3,MR=27;
  const mx=k=>X+k*(SW+GAP)+SW-2,my=Y+H/2;
  // the track over the arena, where the round count used to be. chaos = how far Chaos has deepened (0 = not at all).
  function top(c,st,t,sp,now,chaos,cp){
    const fl=flashOf(sp,.55),cf=chaos>0?flashOf(cp,.55):0;
    for(let k=0;k<3;k++)bar(c,X+k*(SW+GAP),Y,SW,H,(t-15*k)/15,k,now*(k===2&&chaos>0?1+.35*chaos:1),6,st>k);
    for(let k=0;k<3;k++){const on=st>k,hot=Math.max(on&&sp&&sp[0]===k+1?fl:0,k===2?cf:0);medal(c,mx(k),my,MR,k,on,1+.55*hot,on?Math.max(hot,.25):0)}
    if(chaos>0){                                               // how far Chaos has deepened: a numbered badge on the skull
      const bx=mx(2)+MR*.78,by=my+MR*.78,br=15*(1+.5*cf);
      c.fillStyle=EDGE;c.beginPath();c.arc(bx,by+1,br+3,0,6.2832);c.fill();
      c.fillStyle=GOLD;c.beginPath();c.arc(bx,by,br,0,6.2832);c.fill();
      c.fillStyle=TH[2].lo;c.beginPath();c.arc(bx,by,br*.8,0,6.2832);c.fill();
      label(c,String(chaos+1),bx,by+1,br*1.25,br*1.5,'#ffffff','rgba(0,0,0,.7)',3);
    }
  }
  // what happens the moment a stage begins (or Chaos deepens): the arena's edge glows, pieces fly off the track at
  // the stage's medallion, and a plate with its name drops onto the arena's top wall
  // o (the game's fight page, which draws on two canvases): {plate:false} leaves the plate out; {over:true} stands the
  // plate over the track itself instead of dropping it on the arena's wall (the user, 2026-12-24: "the double damage,
  // speed etc banner should go over the stage bar in the gameplay"). The videos call it without o.
  function pop(c,sp,cp,ax,ay,as,o){
    const P=!o||o.plate!==false,at=o&&o.over?my:null;
    if(sp){
      const ts=sp[1],k=sp[0]-1;
      if(k>=0&&k<=2){glow(c,k,ts,ax,ay,as,1.1,.85);burst(c,k,mx(k),my,10,ts,26,1);if(P)plate(c,k,TH[k].name,ts,1.6,ay,k===2?440:560,92,50,at)}
    }
    if(cp&&cp[0]>0){
      const ts=cp[1];
      glow(c,2,ts,ax,ay,as,.8,.7);burst(c,2,mx(2),my,10,ts,20,.9);
      if(P)plate(c,2,'CHAOS '+(cp[0]+1),ts,1.2,ay,400,at!=null?88:76,at!=null?48:42,at);
    }
  }
  return {TH,top,pop,bar,medal};
})();
