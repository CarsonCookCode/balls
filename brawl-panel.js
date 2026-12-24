// The panels under the arena in the videos: what each fighter carries, one small tile an upgrade, on its own side.
// The user, 2026-12-24: "maybe at the bottom on each respective side there is ability indicators, perhaps upgrade
// information or something. Cause for example we had a comment wondering why we gave gunner a second life and it seemed
// unfair. Might explain other things that aren't clear too. No descriptions or explanations down there just ways for them
// to know that make sense with everything we have so far. Also we can see abilities coming off cooldown or something".
// So: no sentences. Each upgrade is a tile with its icon (brawl-upicons.js; the class's own upgrade wears the class's
// emblem) and a small number when it was taken more than once. A tile
//   jumps and shines in the fighter's colour the moment its upgrade does something (the fight's own `proc`, `revive`,
//     `block` and critical-hit events, kept by brawl-app.js in upAt), and for that moment the upgrade's NAME shows beside
//     the fighter's name: that is how a viewer learns that the Gunner came back because it carries Second life;
//   empties and refills like a clock while it waits to be ready again (Shield, Sidearm);
//   goes dark once it is used up (Second life, Ambush);
//   glows while its condition holds (Last stand).
// The user on the first version (2026-12-24): "the upgrade icons should be the color of the respective character. Also
// remove that line and the name of the character at the bottom." So an icon is drawn in its fighter's colour (lightened
// where that colour is too dark to read on the tile) and nothing names the fighter here; the colour is what ties a row
// of tiles to its fighter. The name of an upgrade that has just triggered still shows over its side for a moment.
// Still a sample; not yet judged as a whole. Not covered yet: a class's own ability coming off
// cooldown (each class keeps its timers its own way; that needs a line per class).
// Everything is drawn in the video's 1080 x 1920 frame. This file only draws; it never changes a fight.
const PanelUI=(()=>{
  const DISPLAY="Cinzel, 'Times New Roman', serif",PAPER='#f3ead6',GOLD='#c9a45c',GOLD_LO='#7a5d2b',SUN='#f0dca4',EDGE='#090b0d';
  const cl=v=>v<0?0:v>1?1:v,QUIET=7;
  // a fighter's colour as ink on a dark tile: as it is where it is light enough, otherwise mixed toward white until it reads
  const inks={};
  function ink(col){
    if(inks[col])return inks[col];
    let r=201,g=164,b=92;
    try{const h=String(col).replace('#','');if(h.length===6){r=parseInt(h.slice(0,2),16);g=parseInt(h.slice(2,4),16);b=parseInt(h.slice(4,6),16)}else if(h.length===3){r=parseInt(h[0]+h[0],16);g=parseInt(h[1]+h[1],16);b=parseInt(h[2]+h[2],16)}}catch(e){}
    const L=(.299*r+.587*g+.114*b)/255,t=L>=.58?0:(.58-L)/(1-L);
    r=Math.round(r+(255-r)*t);g=Math.round(g+(255-g)*t);b=Math.round(b+(255-b)*t);
    return inks[col]={on:'rgb('+r+','+g+','+b+')',off:'rgba('+r+','+g+','+b+',.2)'};
  }
  const memo=[{now:0,said:{},id:'',t:-9},{now:0,said:{},id:'',t:-9}];      // what each side's header last named, and when
  const paths={};
  function icon(id,key){
    const k=id==='sig'?'sig:'+key:id;
    if(paths[k]===undefined){
      let d=null;
      try{d=id==='sig'?(typeof EMBLEMS!=='undefined'&&EMBLEMS[key]?EMBLEMS[key].d:null):(typeof UP_ICONS!=='undefined'&&UP_ICONS[id]?UP_ICONS[id].d:null)}catch(e){}
      try{paths[k]=d?new Path2D(d):null}catch(e){paths[k]=null}
    }
    return paths[k];
  }
  function rr(c,x,y,w,h,r){c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r||0);else c.rect(x,y,w,h)}
  function words(c,str,x,y,size,maxW,fill,align,weight){
    let s=size;c.font=(weight||700)+' '+s+'px '+DISPLAY;
    while(s>12&&c.measureText(str).width>maxW){s-=1;c.font=(weight||700)+' '+s+'px '+DISPLAY}
    c.textAlign=align||'left';c.textBaseline='middle';c.lineJoin='round';
    c.lineWidth=5;c.strokeStyle='rgba(0,0,0,.8)';c.strokeText(str,x,y);
    c.fillStyle=fill;c.fillText(str,x,y);
    return c.measureText(str).width;
  }
  const nameOf=(id,key)=>{try{return (id==='sig'?FIGHTERS[key].sig[0]:UPGRADES[id].name).toUpperCase()}catch(e){return ''}};
  // one tile. o: {id,key,n (times taken),col (the fighter's colour),fl (0..1 just did something),wait (0..1 of its
  // wait still to go),spent,hot (its condition holds),now}
  function tile(c,x,y,s,o){
    const cx=x+s/2,cy=y+s/2,k=1+.2*o.fl,r=s*.2;
    c.save();c.translate(cx,cy);c.scale(k,k);c.translate(-cx,-cy);
    if(o.fl>0||o.hot){const a=o.fl>0?o.fl:.35+.2*Math.sin(o.now*7),g=c.createRadialGradient(cx,cy,s*.3,cx,cy,s*1.05);g.addColorStop(0,o.col);g.addColorStop(1,'rgba(0,0,0,0)');c.globalAlpha*=a;c.fillStyle=g;c.fillRect(cx-s*1.1,cy-s*1.1,s*2.2,s*2.2);c.globalAlpha/=a}
    rr(c,x-3,y-2,s+6,s+7,r+3);c.fillStyle=EDGE;c.fill();
    rr(c,x,y,s,s,r);c.fillStyle=o.spent?'#3a3f44':o.fl>0||o.hot?SUN:GOLD;c.fill();
    const g=c.createLinearGradient(0,y,0,y+s);g.addColorStop(0,o.spent?'#15191c':'#2b343b');g.addColorStop(1,o.spent?'#0f1214':'#171d22');
    rr(c,x+3,y+3,s-6,s-6,r-2);c.fillStyle=g;c.fill();
    const I=icon(o.id,o.key);
    if(I){
      // (a class's emblem keeps its own size and place on its 512 square; an upgrade's icon fills its square)
      const q=s*.7/512;c.save();c.translate(cx,cy);c.scale(q,q);c.translate(-256,-256);
      const K=ink(o.col);c.fillStyle=o.spent?K.off:K.on;c.fill(I);c.restore();
    }
    if(o.wait>0&&!o.spent){                                  // still waiting: a dark wedge that closes like a clock as it comes ready
      c.save();rr(c,x+3,y+3,s-6,s-6,r-2);c.clip();
      c.fillStyle='rgba(6,8,10,.72)';c.beginPath();c.moveTo(cx,cy);c.arc(cx,cy,s,-Math.PI/2,-Math.PI/2+6.2832*cl(o.wait));c.closePath();c.fill();
      c.restore();
    }
    if(o.fl>0){c.globalAlpha*=o.fl*.55;rr(c,x+3,y+3,s-6,s-6,r-2);c.fillStyle='#ffffff';c.fill();c.globalAlpha/=o.fl*.55}
    if(o.n>1){                                               // taken more than once: how many
      const br=s*.2,bx=x+s-br*.7,by=y+s-br*.7;
      c.fillStyle=EDGE;c.beginPath();c.arc(bx,by,br+2.5,0,6.2832);c.fill();
      c.fillStyle=o.spent?'#3a3f44':GOLD;c.beginPath();c.arc(bx,by,br,0,6.2832);c.fill();
      c.font='900 '+Math.round(br*1.45)+'px '+DISPLAY;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#1a1206';c.fillText(String(o.n),bx,by+1);
    }
    c.restore();
  }
  // One fighter's panel, its top left at (x,y), w wide; right = true lays it out from the right edge.
  // f = the fighter in the fight, e = its rival, at = when each of its upgrades last did something, now = that clock.
  // o (the videos): {s: the largest a tile may be, top: how far under y the tiles start}. The videos draw the tiles a
  // little smaller and closer under the arena, so the Shorts player's two-line caption does not lie over the lower row.
  function draw(c,x,y,w,f,e,name,at,now,right,o){
    if(!f)return;
    const SMAX=o&&o.s||76,TOP=o&&o.top||42;
    const P=f.p||{},ids=Object.keys(P).filter(id=>P[id]>0&&(id==='sig'||(typeof UPGRADES!=='undefined'&&UPGRADES[id])));
    // over the tiles, for a moment, the name of whatever has just triggered (nothing else is written here)
    // (an upgrade that triggers all the time, such as Guard up, would hold the line for the whole fight: a name shows
    // again only once QUIET seconds have passed since it last showed; Second life always shows)
    const M=memo[right?1:0];if(now<M.now)M.said={},M.id='',M.t=-9;M.now=now;
    for(const id of ids){
      const t=at&&at[id]!==undefined?at[id]:-9;
      if(now-t>=0&&now-t<.25&&t>M.t&&(id==='revive'||M.said[id]===undefined||t-M.said[id]>QUIET)){M.id=id;M.t=t;M.said[id]=t}
      else if(now-t>=0&&now-t<.25&&M.said[id]!==undefined&&M.id!==id)M.said[id]=Math.max(M.said[id],t-QUIET+2);    // still busy: keep it quiet a little longer
    }
    const last=M.id,age=now-M.t;
    if(last&&age<1.7){
      const a=cl(age/.12)*cl((1.7-age)/.3),g=c.globalAlpha;c.globalAlpha=g*a;
      words(c,nameOf(last,f.key),right?x+w:x,y+18,27,w,ink(f.col||GOLD).on,right?'right':'left',900);c.globalAlpha=g;
    }
    if(!ids.length)return;
    const n=ids.length,gap=9,cols=n<=4?4:n<=8?4:n<=10?5:n<=12?6:Math.ceil(n/2),s=Math.min(SMAX,(w-(cols-1)*gap)/cols);
    ids.forEach((id,i)=>{
      const col=i%cols,row=(i/cols)|0,tx=right?x+w-s-col*(s+gap):x+col*(s+gap),ty=y+TOP+row*(s+gap+2);
      const a=at&&at[id]!==undefined?now-at[id]:9,fl=a>=0&&a<.5?1-a/.5:0;
      let wait=0,spent=false,hot=false;
      if(id==='shield'&&f.shield>0)wait=cl(f.shieldT/f.shield);
      else if(id==='sidearm'&&f.side>0)wait=cl(f.sideT/f.side);
      else if(id==='revive')spent=!(f.revives>0);
      else if(id==='ambush')spent=!(f.ambush>0);
      else if(id==='laststand')hot=f.hp>0&&f.hp<f.max*.4;
      if(f.hp<=0&&!(f.revives>0))spent=true;                 // a fallen fighter's tiles all go dark
      tile(c,tx,ty,s,{id,key:f.key,n:P[id],col:f.col||GOLD,fl,wait,spent,hot,now});
    });
  }
  return {draw,tile,ink};
})();
