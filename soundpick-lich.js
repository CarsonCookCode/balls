// Only soundpick.html loads this file (the game does not): the Lich exactly as brawl-pack9.js has it, except that each
// of its sound moments is announced under a name of its own (li_rise0, li_break, ...), so that the page can offer a
// choice of sound for every moment. Nothing else differs: the same fights, blow for blow (checked against the game's).
// Written by a script from brawl-pack9.js (Build 135); if the Lich's rules change there, write this file again.
// Names and what the game plays for each today: li_bolt (the bolt thrown; the page maps the Lich's 'shot') = cast,
// li_bolthit = touch, li_rise0/1/2 (skeleton, bone thrower, ghost climbs out) = raise, li_cut = bones, li_throw = swish,
// li_bone = bones (higher), li_chill = wail, li_break / li_fade (a skeleton or thrower / a ghost struck down) = banish,
// li_spent = bones (quiet).
function p9raise(f,e,m){
  const S=f.s,k=S.k;
  S.k=(k+1)%3;
  let x=0,y=0;
  for(let i=0;i<6;i++){x=26+m.rnd()*(AW-52);y=30+m.rnd()*(AW-56);if(dhyp(x-e.x,y-e.y)>80&&dhyp(x-f.x,y-f.y)>46)break}      // out of the floor, away from both
  S.sv.push({k,x,y,vx:0,vy:0,r:P9_SV_R[k],born:m.t,rise:P9_RISE,st:0,tt:.3+m.rnd()*.5,ha:m.rnd()*6.2832,ang:m.rnd()*6.2832,dir:m.rnd()<.5?1:-1,
    cd:k===1?.9:0,n:P9_SV_N[k],life:P9_SV_LIFE[k],pre:0,aim:datan2(e.y-y,e.x-x),on:0,vis:0,thrown:-9,struck:-9,id:S.ids++});
  S.cast=m.t;
  m.events.push({k:'snd',n:'li_rise'+k,x,y,v:.9,i:f.i});
  if(k!==2)m.events.push({k:'fx',n:'shards',x,y:y+5,num:7,col:['#33373c','#4c5055','#6a665e'],dir:-1.5708,spread:2.4,lo:30,hi:110,size:2,life:.5,grav:260,i:f.i});
}
// a servant's end: struck (by the rival) or spent. Where it was and which way its pieces go are kept for the drawing.
function p9gone(f,q,m,struck,e){
  const S=f.s,G=S.dead;
  let dx=q.x-e.x,dy=q.y-e.y;const d=dhyp(dx,dy)||1;dx/=d;dy/=d;
  if(G.length>=8)G.shift();
  G.push({k:q.k,x:q.x,y:q.y,t:m.t,hit:struck?1:0,dx,dy,id:q.id,ang:q.ang});
  if(struck){m.events.push({k:'snd',n:q.k===2?'li_fade':'li_break',x:q.x,y:q.y,v:.85,i:f.i});if(S.t>P9_AGAIN)S.t=P9_AGAIN}      // and the Lich answers: the next one rises soon
  else if(q.k!==2)m.events.push({k:'snd',n:'li_spent',x:q.x,y:q.y,v:.35,i:f.i});
  if(q.k!==2)m.events.push({k:'fx',n:'shards',x:q.x,y:q.y,num:struck?8:4,col:P9_BONES,dir:datan2(dy,dx),spread:struck?2.2:6.2,lo:struck?50:15,hi:struck?170:60,size:1.8,life:.5,i:f.i});
}
// what a servant that is up and about does in one step: its will, its move, and its work
function p9will(f,e,m,q,rage){
  const D=FIGHTERS.lich,S=f.s,k=q.k,see=!e.gone&&e.hp>0,V=P9_SV_V[k];
  let dx=e.x-q.x,dy=e.y-q.y;const d=dhyp(dx,dy)||1;dx/=d;dy/=d;
  let wx=0,wy=0;                                          // the velocity it wants; the one it has follows it
  if(q.cd>0)q.cd-=DT;
  if(k===1&&see)q.aim=p9turn(q.aim,datan2(e.y+e.vy*d/P9_BONE_V*.6-q.y,e.x+e.vx*d/P9_BONE_V*.6-q.x),6*DT);      // the thrower faces where the rival is going
  if(q.st===2){                                           // the thrower winds up, standing still, and throws where it faces
    q.pre-=DT;
    if(q.pre<=0){
      q.st=0;q.tt=.5+m.rnd()*.8;q.cd=2.3;q.n--;q.thrown=m.t;
      if(S.bn.length>=8)S.bn.shift();
      S.bn.push({x:q.x+dcos(q.aim)*(q.r+3),y:q.y+dsin(q.aim)*(q.r+3),vx:dcos(q.aim)*P9_BONE_V,vy:dsin(q.aim)*P9_BONE_V,t:0,id:q.id*7+q.n});
      m.events.push({k:'snd',n:'li_throw',x:q.x,y:q.y,v:.5,i:f.i});
      if(q.n<=0&&q.life>1)q.life=1;                       // its last bone: it falls apart a moment later
    }
  }else if(q.st===1&&see){                                // it has noticed the rival, and goes for it
    q.tt-=DT;
    if(k===2){const a=datan2(dy,dx)+.7*dsin(m.t*2.3+q.id*2.1);wx=dcos(a)*V;wy=dsin(a)*V}       // a ghost weaves as it comes
    else{wx=dx*V;wy=dy*V}
    q.ha=datan2(dy,dx);
    if(q.tt<=0){q.st=0;q.tt=.8+m.rnd()*.9;q.ha+=(m.rnd()-.5)*3}
  }else{                                                  // strolling
    q.st=0;q.tt-=DT;
    wx=dcos(q.ha)*P9_STROLL;wy=dsin(q.ha)*P9_STROLL;
    if(k===1&&see&&d<80){wx=-dx*V;wy=-dy*V}               // a thrower keeps its distance
    if(q.tt<=0){
      if(see&&k!==1&&q.cd<=0){q.st=1;q.tt=2.5+m.rnd()*2}
      else{q.tt=.7+m.rnd()*.9;q.ha+=(m.rnd()-.5)*2.6}
    }else if(see&&k===0&&d<64&&q.cd<=0){q.st=1;q.tt=2.5+m.rnd()*2}
    if(k===1&&see&&q.cd<=0&&q.n>0){q.st=2;q.pre=P9_WIND}
  }
  q.vx+=(wx-q.vx)*.12;q.vy+=(wy-q.vy)*.12;
  q.x+=q.vx*DT;q.y+=q.vy*DT;
  if(q.x<q.r){q.x=q.r;if(q.vx<0)q.vx=-q.vx;q.ha=D_PI-q.ha}else if(q.x>AW-q.r){q.x=AW-q.r;if(q.vx>0)q.vx=-q.vx;q.ha=D_PI-q.ha}
  if(q.y<q.r){q.y=q.r;if(q.vy<0)q.vy=-q.vy;q.ha=-q.ha}else if(q.y>AW-q.r){q.y=AW-q.r;if(q.vy>0)q.vy=-q.vy;q.ha=-q.ha}
  if(k===2){                                              // the ghost passes through everything; while it is on the rival, the rival is chilled
    if(see&&d<e.r+q.r-1){
      e.slowT=Math.max(e.slowT,.3);q.n-=DT;q.vis+=DT;
      if(!q.on){q.on=1;q.vis=0;if(m.t-S.wl>1.6){S.wl=m.t;m.events.push({k:'snd',n:'li_chill',x:q.x,y:q.y,v:.7,i:f.i})}}
      if(q.vis>1.1&&q.st===1){q.st=0;q.tt=1.3;q.ha=datan2(q.vy,q.vx)}       // it has had its fill for now, and drifts on
      if(q.n<=0&&q.life>.5)q.life=.5;
    }else q.on=0;
    return;
  }
  for(const b of [e,f]){                                  // a skeleton is solid: it does not walk into a fighter
    if(b.gone||!(b.hp>0))continue;
    const bx=q.x-b.x,by=q.y-b.y,bd=dhyp(bx,by)||.01;
    if(bd>=b.r+q.r)continue;
    q.x=p9clamp(b.x+bx/bd*(b.r+q.r),q.r,AW-q.r);q.y=p9clamp(b.y+by/bd*(b.r+q.r),q.r,AW-q.r);
    const vn=q.vx*bx/bd+q.vy*by/bd;if(vn<0){q.vx-=vn*bx/bd;q.vy-=vn*by/bd}
  }
  if(k!==0)return;
  // the skeleton's blade turns round it as a fighter's does, stops on the rival's surface, and cuts when it can
  q.ang+=P9_BSPIN*q.dir*DT;
  if(!see)return;
  const dep=t=>{const an=q.ang+t,c=dcos(an),sn=dsin(an);return e.r+WEAPON_HALF-distPS(e.x,e.y,q.x+c*q.r,q.y+sn*q.r,q.x+c*(q.r+P9_BLADE),q.y+sn*(q.r+P9_BLADE))};
  if(!(dep(0)>0))return;
  const cr=dcos(q.ang)*(e.y-q.y)-dsin(q.ang)*(e.x-q.x),way=cr>0?-1:cr<0?1:-q.dir;
  let lo=0,hi=0;
  for(let t=.05;t<2;t*=2){if(dep(way*t)<=0){hi=t;break}lo=t}
  if(hi){for(let i=0;i<6;i++){const mid=(lo+hi)/2;if(dep(way*mid)<=0)hi=mid;else lo=mid}q.ang+=way*hi}
  if(q.cd>0||!(q.n>0))return;
  q.cd=.85;q.dir=-q.dir;q.n--;q.struck=m.t;
  const ex=e.x-q.x,ey=e.y-q.y,ed=dhyp(ex,ey)||1;
  S.by=0;m.hurt(e,D.dmg*P9_CUT*(1+.15*f.sig)*f.dmgMul*rage,f);S.by=-1;
  m.shove(e,ex/ed,ey/ed,KICK*.3);
  q.vx=-ex/ed*120;q.vy=-ey/ed*120;                        // it is thrown back by its own blow, and strolls off before it comes again
  q.st=0;q.tt=.7+m.rnd()*.5;q.ha=datan2(-ey,-ex)+(m.rnd()-.5)*1.4;
  if(q.n<=0&&q.life>.9)q.life=.9;                         // its last blow: it falls apart a moment later
}
BEHAVE.lich.dealt=function(f,v,dmg,m){const S=f.s;if(S.by===0)p9snd(m,f,'li_cut',.85);else if(S.by===1)p9snd(m,f,'li_bone',.6);else p9snd(m,f,'li_bolthit',.8)};
