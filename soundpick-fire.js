// The fire-style choices for Prometheus on the sound-picking page (soundpick.html#prometheus). Not part of the game.
// The owner, 2027-01-01: "Let's change Prometheus's fire, it should come straight from his body, and use a better style
// like 3d animation fire that looks nicer. Give me some options in the browser."
//
// Since Build 140 the game itself draws his fire as the owner chose here that day ("pm_fire=A pm_glow=A": the rolling
// white-hot fireball, with a warm light on the floor under each fire), so "Now" is that, and choice A looks the same.
// Before, the game drew his fire with its own film of a fireball made in code (brawl-fx.js). Each choice here draws it
// with a sheet of animation frames made by other people: fireballs and a flame rendered from 3D fire simulations
// (Unity's free flipbook set), a flame rendered in Blender, and a fireball with a tail made for games. All CC0. The sheets are art/pick/fire/*.webp, built by tools/fire-sheets.js; who made
// each is in the page's credit line and credits.html. Only the drawing changes: the fight is the game's own either way.
// This file replaces LOOKS.prometheus's drawing on this page only, and hands back to the game's drawing when "Now" is
// chosen or a sheet has not arrived yet.
(function(){
  'use strict';
  if(typeof LOOKS==='undefined'||!LOOKS.prometheus||typeof document==='undefined')return;
  const DIR='art/pick/fire/',V='?v=1';
  // sheet: file, columns, rows, frames, frames a second. fill: how much of half a frame the body of the fire reaches.
  // dir: the picture has a head (on the right) and is turned to fly head first. pp: played forwards then backwards.
  // up: a flame that always stands upright; ay: how far down its picture the point it burns at is.
  const STYLES={
    a:{label:'Rolling fireball, white-hot',sheet:['ball-a',8,8,64,30],fill:.6},
    b:{label:'Wispy fireball, deep orange',sheet:['ball-b',8,8,64,30],fill:.7},
    c:{label:'Soft fireball, yellow',sheet:['ball-c',8,8,64,30],fill:.58},
    d:{label:'A living flame, licking upward',sheet:['flame-d',16,4,64,30],fill:.5,up:true,ay:.78},
    e:{label:'A teardrop flame, smooth and bright',sheet:['flame-e',5,2,10,12],fill:.42,up:true,pp:true,ay:.66},
    f:{label:'Fireball with a tail of flame',sheet:['comet-f',4,6,24,24],fill:.2,dir:true,ox:.35},
  };
  const BURST={sheet:['burst',4,4,16,26]};          // its first two frames (a star flash, a spark) are skipped
  const pics={};
  function pic(S){
    const n=S.sheet[0];let P=pics[n];
    if(!P){P=pics[n]={ok:false,im:new Image()};P.im.onload=()=>{P.ok=true};P.im.src=DIR+n+'.webp'+V}
    return P.ok?P.im:null;
  }
  let cur=null;const glow=true;                           // the light on the floor was a choice; the owner took it (Build 140)
  const now=()=>typeof NOW==='number'?NOW:0;
  // frame k of a sheet, drawn half wide either side of (x,y), turned by rot
  function frame(c,S,k,x,y,half,rot,alpha){
    const im=pic(S);if(!im)return false;
    const s=S.sheet,fw=im.width/s[1],fh=im.height/s[2];
    k=((k%s[3])+s[3])%s[3];
    c.save();c.translate(x,y);if(rot)c.rotate(rot);if(alpha!=null)c.globalAlpha*=alpha;
    const hgt=half*2*fh/fw;
    c.drawImage(im,(k%s[1])*fw,Math.floor(k/s[1])*fh,fw,fh,-half-(S.ox||0)*half*2,-hgt*(S.ay==null?.5:S.ay),half*2,hgt);
    c.restore();
    return true;
  }
  const at=(S,t,seed)=>{const n=S.sheet[3],k=Math.floor(t*S.sheet[4]+seed*n);if(!S.pp)return k;const q=((k%(2*n-2))+(2*n-2))%(2*n-2);return q<n?q:2*n-2-q};
  // a warm light on the floor under a fire (only when that choice is on)
  function light(c,x,y,r){
    if(!glow)return;
    const G=c.createRadialGradient(x,y,0,x,y,r);G.addColorStop(0,'rgba(255,150,50,.34)');G.addColorStop(.45,'rgba(255,110,30,.14)');G.addColorStop(1,'rgba(255,90,20,0)');
    c.save();c.globalCompositeOperation='lighter';c.fillStyle=G;c.beginPath();c.arc(x,y,r,0,6.2832);c.fill();c.restore();
  }
  // a ball of fire whose body reaches r from (x,y), flying along ang
  function ball(c,S,x,y,r,t,seed,ang){
    const half=r/S.fill;
    light(c,x,y,half*1.9);
    return frame(c,S,at(S,t,seed),x,y,half,S.dir?ang:S.up?0:seed*6.2832);
  }
  const bursts=[];
  const O=LOOKS.prometheus,over0=O.over,top0=O.top;
  const ease=u=>{u=u<0?0:u>1?1:u;return u*u*(3-2*u)};
  O.over=function(f){
    if(!cur||!pic(cur)||!pic(BURST))return over0.apply(this,arguments);
    const S=f.s;if(f.gone)return;
    const p=S.t<.7?ease(1-Math.max(0,S.t)/.7):0,a=f.aim,d=f.r-1;
    if(!(p>.02))return;
    const x=f.x+Math.cos(a)*d,y=f.y+Math.sin(a)*d;
    if(cur.dir){light(g,x,y,8.2*p*3);frame(g,BURST,5,x,y,8.2*p*1.7,now()*2)}       // a fireball with a tail has no tail yet: a round glow
    else ball(g,cur,x,y,8.2*p,now(),f.i*.37+.11,a);
  };
  O.top=function(f,m){
    if(!cur||!pic(cur)||!pic(BURST))return top0.apply(this,arguments);
    const t=m.t,tn=now(),al=g.globalAlpha;
    for(const q of f.s.f){
      const r=P9_FIRE_R[q.g]*1.9*Math.min(1,q.t/.1+.5),sd=((q.id*17+q.g*3.1)%1+1)%1;
      ball(g,cur,q.x,q.y,r,tn,sd,Math.atan2(q.vy,q.vx));
    }
    for(const L of f.s.fl){                                 // where a fire has just met a wall: the burst, played once
      const u=(t-L.t)/.42;if(!(u>=0&&u<1))continue;
      const r=P9_FIRE_R[L.g];
      light(g,L.x,L.y,r*5*(1-u));
      frame(g,BURST,2+Math.floor(u*14),L.x+L.nx*r*.4,L.y+L.ny*r*.4,r*(2.4+1.6*u),(L.id*13+L.g)%6.2832,u>.6?(1-u)/.4:1);
    }
    for(let i=bursts.length-1;i>=0;i--){                    // a fire bursting on the rival
      const B=bursts[i],u=(tn-B.t)/.4;
      if(!(u>=0&&u<1)){bursts.splice(i,1);continue}
      light(g,B.x,B.y,B.r*3.4*(1-u));
      frame(g,BURST,2+Math.floor(u*14),B.x,B.y,B.r*(1.5+.9*u),B.rot,u>.6?(1-u)/.4:1);
    }
    g.globalAlpha=al;
  };
  // the burst on the rival is an event the engine draws with its own film: with a style chosen it is drawn here instead
  if(typeof FX!=='undefined'&&FX.on){
    const on0=FX.on;
    FX.on=function(e,m){
      if(cur&&pic(cur)&&pic(BURST)&&e&&e.k==='fx'&&e.n==='explode'&&m&&m.f&&m.f[e.i]&&m.f[e.i].key==='prometheus'){
        if(bursts.length<12)bursts.push({x:e.x,y:e.y,r:e.r||12,t:now(),rot:Math.random()*6.2832});
        return;
      }
      return on0.apply(this,arguments);
    };
  }
  // ----- what the page shows: two rows on Prometheus's page, and a strip of the fireballs side by side, large -----
  const order=Object.keys(STYLES);
  function preview(cv,t,chosen){
    const w=cv.clientWidth||320,h=cv.clientHeight||96,dpr=Math.min(2,window.devicePixelRatio||1);
    if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(h*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)}
    const c=cv.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);
    c.fillStyle='#2b2f31';c.fillRect(0,0,w,h);
    const n=order.length+1,col=w/n,cx=k=>col*(k+.5),fy=(h-16)*.5,R=Math.min(col*.46,(h-16)*.46);
    const sel=Math.max(0,order.indexOf(chosen)+1);
    c.fillStyle='rgba(201,164,92,.18)';c.fillRect(col*sel,0,col,h);
    c.font='700 11px system-ui,sans-serif';c.textAlign='center';c.textBaseline='alphabetic';
    for(let k=0;k<n;k++){c.fillStyle=k===sel?'#e6c98a':'#98a1a4';c.fillText(k?String.fromCharCode(64+k):'Now',cx(k),h-5)}
    // Now: the game's own fire
    try{const g0=g;g=c;try{if(!(typeof p9sheets==='function'&&p9sheets()&&p9orb(cx(0),fy,R*.6,.3)))p9fire(cx(0),fy+R*.25,R*.5,1.7,1.1)}finally{g=g0}}catch(err){}
    order.forEach((id,i)=>{const S=STYLES[id],x=cx(i+1);
      if(S.up)frame(c,S,at(S,t,.13*i),x,fy+R*.75,R*(S.sheet[0]==='flame-d'?.5:.8),0);
      else if(S.dir)frame(c,S,at(S,t,.13*i),x+R*.75,fy,R*1.05/(1-2*(S.ox||0)+.7),0);
      else frame(c,S,at(S,t,.13*i),x,fy,R,0)});
  }
  const SP_LOOKS=window.SP_LOOKS||(window.SP_LOOKS={});
  SP_LOOKS.prometheus=[
    {id:'pm_fire',when:'The look of his fire',now:'The game\u2019s fire as it is now (A, chosen 2027-01-01)',opts:order.map(id=>({id,label:STYLES[id].label})),
      set(id){cur=STYLES[id]||null;if(cur){pic(cur);pic(BURST)}},preview},
  ];
  for(const id of order)pic(STYLES[id]);                    // fetched at once: the strip shows them all
  pic(BURST);
  window.SP_FIRE={STYLES,get cur(){return cur},glow,pics};   // for checking the page by script
})();
