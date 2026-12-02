// The grinder: a strip of machinery for the bottom of the daily video. Defines window.Grinder; the game works without it.
// A box rides in on a belt, a grinder eats it cell by cell, and the grains spray into a bin, bounce off its pegs and
// pile up; a full bin opens its floor, empties and starts again. It has nothing to do with the fight above it: it is
// there to be watched.
// Build 108. The user wanted the empty space under the arena to hold something "as like an attention keeper", and then:
// "Maybe in the bottom try something like that one game we made where the box comes at the start and it goes through a
// grinder except setup better for that littler part of the screen" (that game is shred.html: its grains and the way
// they are pushed apart are taken from it; the machine is laid on its side here, because the space is wide and short).
// Boxes come in the two fighters' colours, turn about, so the pile is theirs.
// Not a rule file: it never touches a fight, and it uses Math.random.
(function(){
  'use strict';
  const W=820,H=216,DT=1/60,G=900,PR=3.6,D=PR*2,D2=D*D,GC=8,CAP=1500,SUB=2,ITER=3,VMAX=900;
  const BX0=296,BX1=812,FLOOR=206,TOP=8;                    // the bin, in the strip's own pixels
  const NIP=250,CS=8,ROWS=12,COLS=14,BELT_Y=150,FEED=120,RATE=36,BOX_GAP=26;   // where the box is eaten, its cells, the belt's speed, cells eaten a second
  const PEGS=[[420,118,9],[540,92,9],[660,118,9],[480,166,7],[600,166,7],[720,164,7]];
  const GOLD='#c9a45c',GOLD_LO='#7a5d2b',EDGE='#090b0d';
  const cols=Math.ceil(W/GC),rows=Math.ceil((H+48)/GC),head=new Int32Array(cols*rows),next=new Int32Array(CAP+16);
  let parts=[],boxes=[],pal=[],t=0,acc=0,eat=0,rollA=0,drain=false,made=0,mouthT=0;
  const rgb=h=>{const m=/^#?([0-9a-f]{6})$/i.exec(String(h||''));const n=m?parseInt(m[1],16):0x8899aa;return [n>>16&255,n>>8&255,n&255]};
  const mix=(a,b,k)=>'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*k)).join(',')+')';
  // each fighter's colour as a box is painted: the colour, a paler stripe, a darker rim; and gold for the mark in the middle
  function reset(colours){
    parts=[];boxes=[];pal=[];t=0;acc=0;eat=0;rollA=0;drain=false;made=0;mouthT=0;
    for(const h of [colours&&colours[0],colours&&colours[1]]){const c=rgb(h);pal.push(mix(c,c,0),mix(c,[255,255,255],.42),mix(c,[0,0,0],.45))}
    pal.push('#e3c069');
    addBox(NIP-COLS*CS-90);                                  // the first box is already on its way in
  }
  function addBox(x){boxes.push({x,w:COLS,has:new Uint8Array(ROWS).fill(1),left:ROWS,hue:made++%2})}
  function cellCol(b,row,col){
    if(Math.abs(row-(ROWS-1)/2)+Math.abs(col-(COLS-1)/2)<3)return 6;
    if(row===0||row===ROWS-1||col===0||col===COLS-1)return b.hue*3+2;
    return b.hue*3+((row+col)%4<2?0:1);
  }
  function hit(a,b){
    const dx=b.x-a.x,dy=b.y-a.y,d2=dx*dx+dy*dy;
    if(d2>=D2)return;
    const d=Math.sqrt(d2)||.01,k=(D-d)*.5/d;
    a.x-=dx*k;a.y-=dy*k;b.x+=dx*k;b.y+=dy*k;
  }
  function pass(){
    const n=parts.length;
    head.fill(-1);
    for(let i=0;i<n;i++){
      const p=parts[i],c=Math.min(rows-1,Math.max(0,(p.y/GC)|0))*cols+Math.min(cols-1,Math.max(0,(p.x/GC)|0));
      next[i]=head[c];head[c]=i;
    }
    for(let cy=rows-1;cy>=0;cy--)for(let cx=0;cx<cols;cx++){
      const c=cy*cols+cx;
      for(let i=head[c];i!==-1;i=next[i]){
        const a=parts[i];
        for(let j=next[i];j!==-1;j=next[j])hit(a,parts[j]);
        if(cx+1<cols)for(let j=head[c+1];j!==-1;j=next[j])hit(a,parts[j]);
        if(cy+1<rows){
          if(cx>0)for(let j=head[c+cols-1];j!==-1;j=next[j])hit(a,parts[j]);
          for(let j=head[c+cols];j!==-1;j=next[j])hit(a,parts[j]);
          if(cx+1<cols)for(let j=head[c+cols+1];j!==-1;j=next[j])hit(a,parts[j]);
        }
      }
    }
  }
  function contain(p){
    if(p.x<BX0+PR)p.x=BX0+PR;else if(p.x>BX1-PR)p.x=BX1-PR;
    if(p.y<TOP+PR)p.y=TOP+PR;
    if(!drain&&p.y>FLOOR-PR)p.y=FLOOR-PR;
    for(let i=0;i<PEGS.length;i++){
      const g=PEGS[i],dx=p.x-g[0],dy=p.y-g[1],r=g[2]+PR,d2=dx*dx+dy*dy;
      if(d2<r*r){const d=Math.sqrt(d2)||.01;p.x=g[0]+dx/d*r;p.y=g[1]+dy/d*r}
    }
  }
  function tick(){
    t+=DT;
    // the belt: each box rides up to the grinder, no closer to the one ahead than BOX_GAP
    for(let i=0;i<boxes.length;i++){
      const b=boxes[i],lim=i?boxes[i-1].x-BOX_GAP-b.w*CS:NIP-b.w*CS;
      b.x=Math.min(lim,b.x+FEED*DT);
    }
    const last=boxes[boxes.length-1];
    if(!last||last.x>-COLS*CS+30)addBox((last?Math.min(last.x,0):0)-COLS*CS-BOX_GAP);
    // the grinder: cells come off the leading column of the box in its teeth, one grain each
    const b0=boxes[0],biting=!!b0&&b0.x+b0.w*CS>=NIP-.5&&!drain;
    rollA+=(biting?9:2.2)*DT;
    if(biting){
      eat+=RATE*DT;
      while(eat>=1&&parts.length<CAP){
        eat-=1;
        let k=(Math.random()*b0.left)|0,row=0;
        for(;row<ROWS;row++){if(b0.has[row]){if(k===0)break;k--}}
        b0.has[row]=0;b0.left--;
        const sweep=.5+.5*Math.sin(t*1.1);                  // the spray swings out across the bin and back
        parts.push({x:BX0+PR+1+Math.random()*3,y:BELT_Y-ROWS*CS+(row+.5)*CS,px:0,py:0,vx:140+560*sweep+Math.random()*60,vy:-40-110*sweep+(Math.random()-.5)*70,c:cellCol(b0,row,b0.w-1)});
        mouthT=.12;
        if(b0.left===0){
          b0.w--;
          if(b0.w>0){b0.has.fill(1);b0.left=ROWS}
          else{boxes.shift();break}
        }
      }
    }else eat=Math.min(eat,1);
    if(mouthT>0)mouthT-=DT;
    // the grains (after shred.html): fall, are pushed apart and out of the walls, and their speed is what that left them
    const h=DT/SUB,n=parts.length;
    for(let q=0;q<SUB;q++){
      for(let i=0;i<n;i++){const p=parts[i];p.vy+=G*h;p.px=p.x;p.py=p.y;p.x+=p.vx*h;p.y+=p.vy*h}
      for(let it=0;it<ITER;it++){pass();for(let i=0;i<n;i++)contain(parts[i])}
      for(let i=0;i<n;i++){
        const p=parts[i];
        let vx=(p.x-p.px)/h*.998,vy=(p.y-p.py)/h*.998;
        const sp=vx*vx+vy*vy;
        if(sp>VMAX*VMAX){const k=VMAX/Math.sqrt(sp);vx*=k;vy*=k}
        p.vx=vx;p.vy=vy;
      }
    }
    // a full bin opens its floor; it shuts again when nearly everything has gone
    if(!drain&&parts.length>=CAP-30)drain=true;
    for(let i=parts.length-1;i>=0;i--){const p=parts[i];if(p.y>H+40||!(p.x===p.x)){parts[i]=parts[parts.length-1];parts.pop()}}
    if(drain&&parts.length<40)drain=false;
  }
  function step(dt){
    acc+=dt>0&&dt<.25?dt:DT;
    let n=0;
    while(acc>=DT&&n<3){tick();acc-=DT;n++}
    if(n===3)acc=0;
  }
  function roller(c,x,y,r,a){
    c.fillStyle='#12171b';c.beginPath();c.arc(x,y,r+3,0,6.2832);c.fill();
    c.fillStyle='#8f99a3';
    for(let k=0;k<9;k++){
      const b=a+k*6.2832/9;
      c.beginPath();c.moveTo(x+Math.cos(b-.2)*(r-7),y+Math.sin(b-.2)*(r-7));c.lineTo(x+Math.cos(b)*(r+2),y+Math.sin(b)*(r+2));c.lineTo(x+Math.cos(b+.2)*(r-7),y+Math.sin(b+.2)*(r-7));c.closePath();c.fill();
    }
    const gr=c.createRadialGradient(x-r*.3,y-r*.3,1,x,y,r-5);gr.addColorStop(0,'#aab3bc');gr.addColorStop(1,'#4b555e');
    c.fillStyle=gr;c.beginPath();c.arc(x,y,r-6,0,6.2832);c.fill();
    c.fillStyle=GOLD;c.beginPath();c.arc(x,y,4,0,6.2832);c.fill();
  }
  // draws the strip with its top-left corner at (x0,y0); it is W by H pixels
  function draw(c,x0,y0,alpha){
    if(!(alpha>0)||!pal.length)return;
    c.save();c.translate(x0,y0);c.globalAlpha=alpha>1?1:alpha;
    // the bed everything sits in
    c.fillStyle='rgba(4,7,9,.62)';c.beginPath();if(c.roundRect)c.roundRect(0,0,W,H,10);else c.rect(0,0,W,H);c.fill();
    c.save();c.beginPath();c.rect(2,2,W-4,H-4);c.clip();
    // the belt, its slats moving with it
    c.fillStyle='#20272d';c.fillRect(0,BELT_Y,NIP+8,12);
    c.fillStyle='#39434b';const off=(t*FEED)%24;for(let x=-24+off;x<NIP;x+=24)c.fillRect(x,BELT_Y+2,12,8);
    c.fillStyle='#12171b';c.fillRect(0,BELT_Y+12,NIP+8,5);
    // the boxes: what is left of each, a cell at a time
    const lists=[[],[],[],[],[],[],[]];
    for(const b of boxes){
      if(b.x+b.w*CS<0)continue;
      for(let col=0;col<b.w;col++){
        const x=b.x+col*CS;if(x<-CS)continue;
        for(let row=0;row<ROWS;row++){if(col===b.w-1&&!b.has[row])continue;lists[cellCol(b,row,col)].push(x,BELT_Y-(ROWS-row)*CS)}
      }
    }
    for(let k=0;k<7;k++){const L=lists[k];if(!L.length)continue;c.fillStyle=pal[k];c.beginPath();for(let i=0;i<L.length;i+=2)c.rect(L[i],L[i+1],CS+.5,CS+.5);c.fill()}
    // the grains, one path a colour
    const by=[[],[],[],[],[],[],[]];
    for(let i=0;i<parts.length;i++){const p=parts[i];by[p.c].push(p.x,p.y)}
    for(let k=0;k<7;k++){const L=by[k];if(!L.length)continue;c.fillStyle=pal[k];c.beginPath();for(let i=0;i<L.length;i+=2){c.moveTo(L[i]+PR,L[i+1]);c.arc(L[i],L[i+1],PR,0,6.2832)}c.fill()}
    // the pegs
    for(const g of PEGS){c.fillStyle=EDGE;c.beginPath();c.arc(g[0],g[1]+1.5,g[2]+1.5,0,6.2832);c.fill();c.fillStyle=GOLD;c.beginPath();c.arc(g[0],g[1],g[2],0,6.2832);c.fill();c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.arc(g[0]-g[2]*.3,g[1]-g[2]*.3,g[2]*.3,0,6.2832);c.fill()}
    // the bin's floor (open while it empties) and far wall
    c.fillStyle='#39434b';if(!drain)c.fillRect(BX0,FLOOR,BX1-BX0,5);c.fillRect(BX1,TOP,5,FLOOR-TOP+5);
    // the grinder's housing, over the end of the belt: two toothed rollers turning into each other
    const hx=NIP-8,hw=BX0-hx,gr=c.createLinearGradient(hx,0,hx+hw,0);gr.addColorStop(0,'#2c353c');gr.addColorStop(.5,'#46515a');gr.addColorStop(1,'#232a30');
    c.fillStyle=EDGE;c.fillRect(hx-2,30,hw+4,BELT_Y-30+22);
    c.fillStyle=gr;c.fillRect(hx,32,hw,BELT_Y-32+18);
    c.fillStyle='#0b0f12';c.fillRect(hx+5,42,hw-10,BELT_Y-42+2);
    roller(c,hx+hw/2,74,24,rollA);roller(c,hx+hw/2,124,24,-rollA+.35);
    c.strokeStyle=GOLD_LO;c.lineWidth=2;c.strokeRect(hx+1,33,hw-2,BELT_Y-33+16);
    if(mouthT>0){c.fillStyle='rgba(255,240,200,'+(mouthT*2.2).toFixed(3)+')';c.fillRect(BX0-3,48,5,BELT_Y-46)}   // the mouth glints as grains leave it
    c.restore();
    c.strokeStyle=GOLD_LO;c.lineWidth=2;c.beginPath();if(c.roundRect)c.roundRect(1,1,W-2,H-2,10);else c.rect(1,1,W-2,H-2);c.stroke();
    c.restore();
  }
  const api={reset,step,draw,W,H,stats:()=>({grains:parts.length,boxes:boxes.length,drain})};
  try{window.Grinder=api}catch(e){}
  try{globalThis.Grinder=api}catch(e){}
})();
