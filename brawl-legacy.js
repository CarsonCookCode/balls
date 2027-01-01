// Rules that have been replaced, kept so that climbs made under them still count and can still be played again.
//
// Why: a change to how a fight goes changes the rules fingerprint (RULES in brawl-proof.js), and the ladder reads only
// climbs it can play again. Build 134 changed two classes in the middle of a day and so threw away everybody's climbs of
// that day. The owner, minutes later: "Keep the ladder valid that you just replaced. Put it back."
//
// So: RULES_OLD lists earlier fingerprints whose climbs are still read. For each, it holds the classes that differ from
// today's, exactly as they were (their row in FIGHTERS and their behaviour in BEHAVE, copied from that build). While a
// climb made under that fingerprint is being checked, those classes are put back as they were (Legacy.run), so the
// climb plays again move for move; every other class is the same under both. Nothing else uses the old classes: a
// fighter that climbed as the old Drummer stands on the ladder with its rungs and its upgrades, and fights from now on
// as the class is today.
//
// This file is NOT one of the rule files (tools/stamp.js): adding a fingerprint here never restarts the ladder.
// To keep a ladder across a future rules change: add the outgoing fingerprint here with the old rows and behaviour of
// every class that changes (and of nothing else), and check it by playing that day's real climbs again
// (the proof of each must still pass). A change to brawl-sim.js itself cannot be kept this way.
// Zeus and Prometheus as they were up to Build 138 (2027-01-01): Zeus before he carried a sword, and Prometheus while
// he had a torch (the fire left the torch's head, 15 beyond his body) and no dagger. Their sounds had the shared names.
// Every fingerprint kept below is older than that change, so each of them puts these two back.
const ZP_138={
  zeus:{F:{name:'Zeus',      color:'#5d7de8',hp:100,speed:165,spin:0,  dmg:4.93, long:-0.018,long3:-0.014,cd:1.1,arms:[],desc:'Hurls thunderbolts, each bigger than the last. Hit Zeus and he starts over.',sig:['Thunderhead','Builds one more level of charge, and throws faster'],sfx:{hit:'',shot:'cast'}},
  B:{
    init(f){const S=f.s;S.b=[];S.t=1;S.c=0;S.max=5+f.sig;S.lost=-9},
    tick(f,e,m,rage){
      const D=FIGHTERS.zeus,S=f.s,B=S.b;
      S.t-=DT;
      if(S.t<=0&&!e.gone){
        S.t=D.cd/(1+.15*f.sig)/f.spdMul;
        const d=gap(e,f)||1,lead=d/420*.6,an=datan2(e.y+e.vy*lead-f.y,e.x+e.vx*lead-f.x)+(m.rnd()-.5)*.1;
        B.push({x:f.x+dcos(an)*f.r,y:f.y+dsin(an)*f.r,vx:dcos(an)*420,vy:dsin(an)*420,c:S.c,an,id:m.t});
        if(S.c<S.max)S.c++;
        m.events.push({k:'shot',x:f.x,y:f.y,i:f.i});
      }
      for(let i=B.length-1;i>=0;i--){
        const q=B[i];
        q.x+=q.vx*DT;q.y+=q.vy*DT;
        if(!e.gone&&dhyp(q.x-e.x,q.y-e.y)<e.r+3+.6*q.c){
          m.events.push({k:'zap',x:q.x-dcos(q.an)*(14+4*q.c),y:q.y-dsin(q.an)*(14+4*q.c),x2:e.x,y2:e.y,i:f.i});
          m.events.push({k:'fx',n:'sparks',x:q.x,y:q.y,num:5+2*q.c,col:'#fff3a0',dir:q.an,spread:2.4,lo:90,hi:220+30*q.c,i:f.i});
          if(q.c>=3){m.events.push({k:'fx',n:'shake',r:1.5+.5*q.c});p9snd(m,f,'thunder',Math.min(1.2,.5+.12*q.c),Math.max(.75,1.2-.07*q.c))}      // the charged strikes thunder, deeper the bigger
          B.splice(i,1);
          m.hurt(e,D.dmg*(1+.45*q.c)*f.dmgMul*rage,f);
          if(q.c>=2)m.knock(e,q,.12*q.c);
          continue;
        }
        if(q.x<0||q.x>AW||q.y<0||q.y>AW){
          m.events.push({k:'fx',n:'sparks',x:Math.min(AW,Math.max(0,q.x)),y:Math.min(AW,Math.max(0,q.y)),num:4+q.c,col:'#fff3a0',dir:q.an+3.1416,spread:2,lo:50,hi:160,i:f.i});
          B.splice(i,1);
        }
      }
    },
    hurt(f,src,dmg,m){
      const S=f.s;
      if(!(S.c>0))return;
      if(S.c>=2){m.events.push({k:'fx',n:'sparks',x:f.x,y:f.y,num:4+2*S.c,col:'#fff3a0',jit:f.r,lo:60,hi:170,i:f.i});p9snd(m,f,'spark',.6,.7)}
      S.c=0;S.lost=m.t;
    }}},
  prometheus:{F:{name:'Prometheus',color:'#e8742c',hp:100,speed:165,spin:0,  dmg:16.62,long:0.057,long3:0.063,cd:2.4,arms:[],desc:'Throws a ball of fire that splits in two at every wall.',sig:['Wildfire','Fires burn hotter, and split once more'],sfx:{hit:'',shot:'fire'}},
  B:{
    init(f){const S=f.s;S.f=[];S.fl=[];S.t=1.1;S.last=2+(f.sig>=2?1:0)},
    tick(f,e,m,rage){
      const D=FIGHTERS.prometheus,S=f.s,F=S.f,L=S.fl;
      while(L.length&&m.t-L[0].t>.6)L.shift();
      S.t-=DT;
      if(S.t<=0&&!e.gone){
        S.t=D.cd/f.spdMul;
        const hx=p9clamp(f.x+dcos(f.aim)*(f.r+15),9,AW-9),hy=p9clamp(f.y+dsin(f.aim)*(f.r+15),9,AW-9);
        const d=dhyp(e.x-hx,e.y-hy)||1,lead=d/230*.5,an=datan2(e.y+e.vy*lead-hy,e.x+e.vx*lead-hx)+(m.rnd()-.5)*.12;
        if(F.length>=10)F.shift();
        F.push({x:hx,y:hy,vx:dcos(an)*230,vy:dsin(an)*230,g:0,t:0,id:m.t});
        m.events.push({k:'shot',x:f.x,y:f.y,i:f.i});
      }
      for(let i=F.length-1;i>=0;i--){
        const q=F[i],r=P9_FIRE_R[q.g];
        q.x+=q.vx*DT;q.y+=q.vy*DT;q.t+=DT;
        if(!e.gone&&dhyp(q.x-e.x,q.y-e.y)<e.r+r){
          F.splice(i,1);
          m.events.push({k:'fx',n:'explode',x:q.x,y:q.y,r:9+r*1.9,i:f.i});
          p9snd(m,f,'fire',.5+.05*r,1.5-.06*r);
          m.hurt(e,D.dmg*P9_FIRE_POW[q.g]*(1+.15*f.sig)*f.dmgMul*rage,f);
          continue;
        }
        let nx=0,ny=0;
        if(q.x<r){nx=1;q.x=r}else if(q.x>AW-r){nx=-1;q.x=AW-r}
        if(q.y<r){ny=1;q.y=r}else if(q.y>AW-r){ny=-1;q.y=AW-r}
        if(!nx&&!ny){if(q.t>8)F.splice(i,1);continue}
        F.splice(i,1);
        if(L.length>=14)L.shift();
        L.push({x:q.x,y:q.y,nx,ny,g:q.g,t:m.t,id:q.id});
        m.events.push({k:'fx',n:'embers',x:q.x,y:q.y,num:4+r*.6,col:'#ff8a3a',i:f.i});
        m.events.push({k:'fx',n:'scorch',x:q.x-nx*r*.5,y:q.y-ny*r*.5,r:5+r*1.6,life:3.5,i:f.i});
        if(q.g>=S.last)continue;                            // the smallest burn out on the wall
        p9snd(m,f,'spark',.3+.04*r,.9);
        const base=datan2(ny?Math.abs(q.vy)*ny:q.vy,nx?Math.abs(q.vx)*nx:q.vx);
        for(let s=-1;s<2;s+=2){
          if(F.length>=10)break;
          let cx=dcos(base+s*.61),cy=dsin(base+s*.61);
          // both halves must head back into the arena, however shallow the bounce
          if(nx&&cx*nx<.25){cx=.25*nx;cy=(cy<0?-1:1)*.9682}
          if(ny&&cy*ny<.25){cy=.25*ny;cx=(cx<0?-1:1)*.9682}
          F.push({x:q.x,y:q.y,vx:cx*230,vy:cy*230,g:q.g+1,t:0,id:q.id+s*.37+q.g});
        }
      }
    }}}
};
const RULES_OLD={
  // Build 138 (to 2027-01-01): only Zeus and Prometheus differ from today's (see ZP_138 above)
  '9cb7b666d7':{...ZP_138},
  // Build 135 (to 2026-12-31): the Lich's sound events were renamed in Build 136. No class fights differently, so
  // nothing of that build is put back while one of these climbs is checked (only the two of ZP_138).
  f7edc665f5:{...ZP_138},
  // Build 133 (to 2026-12-29): the Drummer and the Bomb before they were reworked
  f6f1dc3ee6:{...ZP_138,
    drum:{F:{name:'Drummer',   color:'#9a8cff',hp:100,speed:160,spin:0,  dmg:9.19,long:0.063,long3:0.08, cd:1,  arms:[],desc:'Beats out shockwaves that hurt as the ring passes.',sig:['Bass drum','Shockwaves travel further']},
    B:{
      init(f){f.s.rings=[];f.s.t=.8},
      tick(f,e,m,rage){
        const D=FIGHTERS.drum,S=f.s,Q=S.rings;
        S.t-=DT;
        if(S.t<=0){S.t=D.cd/f.spdMul;Q.push({x:f.x,y:f.y,r:f.r,hit:0,max:115+20*f.sig});m.events.push({k:'bump',x:f.x,y:f.y});m.events.push({k:'fx',n:'wave',x:f.x,y:f.y,r0:f.r*.6,r:f.r+16,life:.22,col:'#f0dca4',w:2.6,fill:.3,i:f.i});m.events.push({k:'fx',n:'stars',x:f.x,y:f.y-f.r,num:2,col:'#f0dca4',dir:-1.57,spread:1.4,lo:40,hi:90,i:f.i})}
        for(let i=Q.length-1;i>=0;i--){
          const q=Q[i];
          q.r+=165*DT;
          if(!q.hit&&!e.gone&&Math.abs(dhyp(e.x-q.x,e.y-q.y)-q.r)<e.r*.7){q.hit=1;m.events.push({k:'fx',n:'sparks',x:e.x,y:e.y,num:8,col:'#f0dca4',dir:datan2(e.y-q.y,e.x-q.x),spread:2,lo:80,hi:220,life:.3,i:f.i});m.events.push({k:'fx',n:'wave',x:e.x,y:e.y,r0:e.r,r:e.r+14,life:.22,col:'#f0dca4',w:2,i:f.i});m.hurt(e,D.dmg*f.dmgMul*rage,f);m.knock(e,q)}
          if(q.r>q.max)Q.splice(i,1);
        }
      }}},
    bomb:{F:{name:'Bomb',      color:'#26282c',hp:100,speed:180,spin:0,  dmg:53.71,long:0.173,long3:0.265,cd:1,  arms:[],desc:'A fuse burns down, then it blows up. Then it lights the fuse again.',sig:['Bigger charge','A wider blast and a shorter fuse'],sfx:{hit:''}},
    B:{
      init(f){f.s.full=f.s.fuse=2.4-.12*f.sig;f.s.rad=92+8*f.sig},
      tick(f,e,m,rage){
        const D=FIGHTERS.bomb,S=f.s;
        S.fuse-=DT*f.spdMul;
        if(S.fuse>0)return;
        m.events.push({k:'boom',x:f.x,y:f.y,i:f.i});
        m.events.push({k:'ring',x:f.x,y:f.y,r0:f.r,r:S.rad,life:.35,col:'#ffb347',w:4,i:f.i});
        m.events.push({k:'fx',n:'explode',x:f.x,y:f.y,r:S.rad*.5,col:'#ff8a3a',i:f.i});
        m.events.push({k:'fx',n:'shards',x:f.x,y:f.y,num:8,col:'#3a3d42',lo:140,hi:380,life:.7,size:3,i:f.i});   // bits of casing
        m.events.push({k:'fx',n:'smoke',x:f.x,y:f.y,num:5,jit:S.rad*.5,i:f.i});
        const d=gap(e,f)-e.r;
        if(!e.gone&&d<S.rad){m.hurt(e,D.dmg*(1-.6*Math.max(0,d)/S.rad)*(1+.08*f.sig)*f.dmgMul*rage,f);m.knock(e,f)}
        f.hp=Math.max(1,f.hp-f.max*.03);
        S.fuse=S.full;
      },
      hurt(f,src,dmg,m){
        f.s.fuse=Math.max(.12,f.s.fuse-.4);
        const a=-1.5708+6.2832*Math.max(0,Math.min(1,f.s.fuse/f.s.full));   // where the spark sits on the rim (as LOOKS.bomb draws it)
        m.events.push({k:'fx',n:'sparks',x:f.x+dcos(a)*(f.r+3),y:f.y+dsin(a)*(f.r+3),num:7,col:'#ffe2a0',lo:50,hi:170,life:.25,i:f.i});
      }}}
  }
};
const Legacy={
  has:v=>typeof v==='string'&&Object.prototype.hasOwnProperty.call(RULES_OLD,v),
  // fn() with the classes of rules v as they were then; today's are back when it returns, whatever happens
  run(v,fn){
    if(!Legacy.has(v))return fn();
    const O=RULES_OLD[v],was={};
    for(const k in O){was[k]=[FIGHTERS[k],BEHAVE[k]];FIGHTERS[k]=O[k].F;BEHAVE[k]=O[k].B}
    try{return fn()}finally{for(const k in was){FIGHTERS[k]=was[k][0];BEHAVE[k]=was[k][1]}}
  }
};
