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
const RULES_OLD={
  // Build 135 (to 2026-12-31): the Lich's sound events were renamed in Build 136. No class fights differently, so
  // nothing is put back while one of these climbs is checked.
  f7edc665f5:{},
  // Build 133 (to 2026-12-29): the Drummer and the Bomb before they were reworked
  f6f1dc3ee6:{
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
