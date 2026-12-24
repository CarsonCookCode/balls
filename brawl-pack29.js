// Rework pack 29 (builder g9): the eight fighters of brawl-pack13.js that the owner's marks ask to change. Loaded only
// by rework.html, after everything the game loads, so nothing here is part of the game's rules or its ladder.
// Marks are the owner's, then the friend's, for idea / look / sound / mechanics.
//   captain   -> PIKEMAN (4/3/4/4, 7/6/7/6): re-themed. One very long pike kept levelled at the rival and brought round
//                slowly; only the steel point hurts, he thrusts when the rival is just out of reach, and he is a second
//                recovering after each blow. The standard, the roped ground, the healing and the shield are gone.
//                Health back to 100.
//   slapper   -> BOXER (4/4/4/4, 6/7/7/7): re-themed. Two gloves: quick jabs close in, and every few seconds the right
//                glove is drawn back and thrown as a haymaker that knocks the rival across the floor. No wall slam.
//   robot     (8/3/2/4, 7/6/5/6): idea kept. The fists are model pictures set into the ball; a fist that misses stays
//                in the wall a moment and can hit on its way home; the socket of a fist that is away is empty and lit.
//   galleon   (5/5/4/4, 6/6/8/6): the broadside is an event: the ports on the rival's side open and the guns run out,
//                then every gun on that side fires. One side only; the other stays shut.
//   ace       (5/5/5/4, 7/8/7/6): one strafing pass at a time: it circles, lines up, flies level and fires one long
//                burst (its two guns now cross on the rival), breaks away and circles again.
//   centurion (7/3/5/5, 7/8/8/7): pila are drawn back before they are thrown and come back one at a time (the count is
//                carried on his flank); the six-second wait with empty hands is gone.
//   grenadier (6/5/5/5, 7/6/6/7): the grenades have a burning fuse and the launcher is one model picture; the rules
//                are as they were.
//   soldier   (7/6/6/5, 7/6/7/7): the magazine, then the bayonet is fixed where everyone can see it (the wind-up), then
//                he runs at once: no more carrying it for five seconds waiting for a chance.
// The General (8/8/6/7) is not touched.
// Every top-level name here starts with rg9 / RG9.
if(typeof REWORK==='undefined')var REWORK={};

// ---------- simulation ----------
const rg9clamp=(v,r)=>Math.min(AW-r,Math.max(r,v));
function rg9wrap(d){d=d%6.283185307179586;return d>D_PI?d-6.283185307179586:d<-D_PI?d+6.283185307179586:d}      // an angle brought into -PI..PI
const rg9turn=(d,lim)=>d>lim?lim:d<-lim?-lim:d;            // a turn, no faster than lim
const rg9ease=u=>u<=0?0:u>=1?1:u*u*(3-2*u);                // 0 to 1, starting and stopping gently
// a sound moment for the review page: n its name, v its loudness (0 to 1.5), r its pitch; (x,y) where it happens
function rg9snd(m,f,n,v,r,x,y){const o={k:'snd',n,x:x===undefined?f.x:x,y:y===undefined?f.y:y,i:f.i};if(v!==undefined)o.v=v;if(r!==undefined)o.r=r;m.events.push(o)}
// a push that moves it without turning the way it is going (a gun's recoil): all of the impulse is kept as kick
function rg9kick(f,m,nx,ny,p){const vx=f.vx,vy=f.vy;m.shove(f,nx,ny,p);const X=f.vx+f.kx,Y=f.vy+f.ky;f.vx=vx;f.vy=vy;f.kx=X-vx;f.ky=Y-vy}
// These classes say their own hit sounds (a jab and a haymaker are not the same sound), so their rows have sfx.hit ''.
// A blow of theirs that is none of their own (a Sidearm's shot, an Extra blade) still wants a sound: f.s.own is set
// while the class is dealing a blow itself, and anything else gets the game's plain knock.
function rg9other(f,m){if(!f.s.own)rg9snd(m,f,'punch',.5)}

FIGHTERS.captain  ={...FIGHTERS.captain,name:'Pikeman',hp:100,speed:165,spin:.0001,dmg:9.9,long:0.004,long3:0.043,cd:1.2,arms:[{a:0,l:58}],
  desc:'One very long pike, kept levelled at its rival. Only the point hurts, and it throws the rival back. He brings it round slowly: get inside it.',
  sig:['Pike drill','Brings the pike round faster, and the point hits harder'],sfx:{hit:'',shot:''}};
FIGHTERS.slapper  ={...FIGHTERS.slapper,name:'Boxer',color:'#2f62c9',hp:100,speed:185,spin:0,dmg:17.4,long:0.009,long3:0.01,cd:.3,arms:[],
  desc:'Two gloves. Quick jabs up close, and every few seconds he draws the right one back and throws a haymaker that sends his rival across the floor.',
  sig:['Heavyweight','A harder haymaker, and sooner'],sfx:{hit:'',shot:''}};
FIGHTERS.robot    ={...FIGHTERS.robot,dmg:15.62,long:0.07,long3:0.064,cd:2,arms:[],
  desc:'Fires its steel fists like rockets. A fist punches the rival away and flies home, and one that misses stays in the wall a moment. Until it docks, that side is wide open.',
  sig:['Twin rockets','Both fists fire together, faster and sooner'],sfx:{hit:'',shot:''}};
FIGHTERS.galleon  ={...FIGHTERS.galleon,dmg:16.12,long:0.033,long3:0.067,cd:1.7,arms:[],
  desc:'A ship of the line. When its rival comes alongside, the gun ports on that side open and every cannon fires. Ahead of it and astern are safe.',
  sig:['Gun deck','One more cannon on each side'],sfx:{hit:'',shot:''}};
FIGHTERS.ace      ={...FIGHTERS.ace,dmg:15.61,long:0.036,long3:0.053,cd:1.5,arms:[],
  desc:'A fighter plane. It circles the floor, lines its rival up, and comes in level with both guns firing; then it breaks away and comes round again.',
  sig:['Ace of aces','Heavier guns, a longer burst, and the next pass sooner'],sfx:{hit:'',shot:''}};
FIGHTERS.centurion={...FIGHTERS.centurion,dmg:9.57,long:0.083,long3:0.179,
  desc:'Throws heavy javelins that stick in its rival and weigh it down, then closes in with a short sword.',
  sig:['Triarius','One more javelin; they stay in longer and come back sooner'],sfx:{hit:'',shot:''}};
FIGHTERS.grenadier={...FIGHTERS.grenadier,long3:0.032,long:0.023,dmg:19.56,
  desc:'Lobs grenades from a launcher. They bounce and roll about the floor with their fuses burning, then blow.',
  sig:['Frag','A bigger, harder blast'],sfx:{hit:'',shot:''}};
FIGHTERS.soldier  ={...FIGHTERS.soldier,long3:0.041,long:0,dmg:10.97,
  desc:'Empties its magazine in bursts, then fixes its bayonet and charges.',
  sig:['Veteran','Harder charges; a fourth shot'],sfx:{hit:'',shot:'rw_sol_shot'}};

// PIKEMAN. The pike is his one arm, and it does not spin: it is kept levelled at his rival, brought round no faster
// than RG9_PIKE_TURN (a rival that crosses his front quicker than that gets inside the point).
// Only the steel hurts. A rival that meets the point takes the blow and is thrown back off it, and then he draws the
// pike back and is a second recovering (S.rec: the pike is seen short, RG9_PIKE_REC of itself). A rival that has got
// inside the point is against the shaft, and the shaft does nothing to it at all.
// When his rival is on the pike's line and just beyond the point (or about to be), he thrusts (S.th): the pike is drawn
// back through his hands (1: a sixth of a second, the wind-up), shot out RG9_THRUST past its full length (2), and
// brought back (3). A thrust that meets the rival hits three fifths harder than the point met standing, and throws it further.
// A pike is a thrust weapon, so unlike a blade it does not glance aside when its point meets a body: it is pushed back
// through his hands (the arm shortens, never to less than RG9_PIKE_MIN of itself) so that the point rests on the
// surface, strikes from there when it can, and runs out again afterwards. Only a body that is past the point, against
// the shaft, turns it aside, as the rules do for every weapon.
const RG9_PIKE_TURN=1.5,RG9_PIKE_MIN=.5,RG9_THRUST=16,RG9_PIKE_REC=.62;
BEHAVE.captain={
  init(f){
    const S=f.s,A=f.arms[0];
    S.l=[];S.d=[];S.pt=0;S.own=0;S.th=0;S.tt=0;S.cap=0;S.rec=0;S.cd=0;S.hits=0;
    for(const a of f.arms){S.l.push(a.l);S.d.push(a.dmg)}
    S.cap=S.l.length?S.l[0]:0;
    if(A&&!A.extra)f.ang=(datan2(f.vy,f.vx)-A.a)/A.rate;  // levelled the way he sets off
  },
  tick(f,e,m,rage){
    const D=FIGHTERS.captain,S=f.s,A=f.arms[0];
    if(!A||A.extra)return;
    const L=S.l[0],full=S.d[0]*(1+.15*f.sig);
    if(!e.gone)f.ang+=rg9turn(rg9wrap(f.aim-(f.ang*A.rate+A.a)),(RG9_PIKE_TURN+.15*f.sig)*f.spdMul*(f.slowT>0?.6:1)*DT)/A.rate;
    const an=f.ang*A.rate+A.a,c=dcos(an),s=dsin(an);
    // The shaft never strikes: the rules strike with an arm whose cooldown has run out, so the arm's own cooldown is
    // kept from running out, and the point has a cooldown of its own (S.cd).
    f.cd=.2;A.dmg=0;
    if(S.cd>0)S.cd-=DT;
    // how long the pike is let out: its full length; drawn back, then shot out, in a thrust; drawn back after a blow
    let cap=L,rate=150;
    if(S.rec){if(S.cd>.3)cap=L*RG9_PIKE_REC;else S.rec=0}  // after a blow with the point he draws the pike back and is a moment recovering
    if(S.th===1){S.tt+=DT;if(S.tt>=.16){S.th=2;S.tt=0;rg9snd(m,f,'rw_pike_thrust',.7)}else cap=L-8*rg9ease(S.tt/.16)}
    if(S.th===2){cap=L+RG9_THRUST;rate=330;S.tt+=DT}
    else if(S.th===3)cap=Math.max(cap,S.cap-(S.rec?240:70)*DT);
    S.cap=cap;
    A.l=Math.min(cap,A.l+rate*DT);
    if(S.th===2&&(A.l>=cap-.01||S.tt>.3)){S.th=3;if(S.cd<.3)S.cd=.3}      // spent: it comes back, and he is a moment recovering
    else if(S.th===3&&cap<=L)S.th=0;
    S.pt=0;
    if(e.gone)return;
    const rx=e.x-f.x,ry=e.y-f.y,t=rx*c+ry*s,w=rx*s-ry*c,rho=e.r+WEAPON_HALF;
    if(!(Math.abs(w)<rho)||t<=0)return;                     // the pike's line misses the rival
    const tin=t-Math.sqrt(rho*rho-w*w)-f.r;                 // how far along the pike the rival's surface is
    const close=(f.vx+f.kx-e.vx-e.kx)*c+(f.vy+f.ky-e.vy-e.ky)*s;      // how fast they are closing along the pike
    if(tin>=A.l){                                           // out of reach: but within a thrust, or about to be?
      // (where the rival will be across the pike's line when the thrust gets there counts too)
      const slip=(e.vx+e.kx-f.vx-f.kx)*s-(e.vy+e.ky-f.vy-f.ky)*c;
      if(S.th===0&&!S.rec&&S.cd<=0&&Math.abs(w+slip*.22)<rho*.7&&tin-close*.22<L+RG9_THRUST-3&&tin>L*RG9_PIKE_MIN+4){S.th=1;S.tt=0}
      return;
    }
    if(tin<A.l-9&&tin<L*RG9_PIKE_MIN)return;                // well inside the point, against the shaft (the rules turn it aside): nothing happens to it
    S.pt=1;A.l=Math.max(L*RG9_PIKE_MIN*.8,tin-.05-Math.max(0,close)*DT*1.1);      // the point rests on it, pushed back
    if(S.cd>0)return;
    const hard=S.th===2?1.5:1;
    S.cd=D.cd/f.spdMul;S.rec=1;if(S.th===2)S.hits++;if(S.th===1||S.th===2)S.th=3;
    const tx=f.x+c*(f.r+A.l),ty=f.y+s*(f.r+A.l);
    rg9snd(m,f,'rw_pike_stab',1,1,tx,ty);
    m.events.push({k:'fx',n:'sparks',x:tx,y:ty,num:9,col:'#ffffff',dir:an+D_PI,spread:2.2,lo:90,hi:260,i:f.i});
    m.events.push({k:'fx',n:'shake',r:3.5});
    S.own=1;m.hurt(e,full*(hard>1?1.6:1)*f.dmgMul*rage,f);S.own=0;      // (a thrust is the heavier blow)
    m.shove(e,c,s,KICK*1.5*hard);m.shove(f,-c,-s,KICK*.3);  // thrown back off the point
  },
  dealt(f,v,dmg,m){rg9other(f,m)}};

// BOXER. No weapon: two gloves carried in front of him, turned to wherever his rival is (S.face; only the gloves come
// round, the body goes where its bounces take it). A rival within their reach is jabbed, left and right in turn: the
// glove shoots straight out, stops on the body and comes back. Every few seconds the right glove is drawn back round
// his side (S.hs 1: under half a second), held there cocked (2), and thrown the moment his rival is in reach (3): a
// round swing from his side to his front that throws the rival clear across the floor. Then it comes back to his
// guard (4) and the count starts again. While the right is back or cocked only the left jabs.
// Where a glove is: its own angle off the way he faces and its distance out from his rim (S.ga, S.gd), and for a jab
// how far it has shot forward (S.gl[k].e).
const RG9_GLOVE=8,RG9_GA=.62,RG9_GD=8,RG9_COCK=2.15;
function rg9glove(f,k){
  const S=f.s,a=S.face+(k?S.ga:-RG9_GA),d=f.r+(k?S.gd:RG9_GD),e=S.gl[k].e;
  return [f.x+dcos(a)*d+dcos(S.face)*e,f.y+dsin(a)*d+dsin(S.face)*e];
}
BEHAVE.slapper={
  init(f){const S=f.s;S.face=datan2(f.vy,f.vx);S.jt=.5;S.next=0;S.hc=2;S.hs=0;S.ht=0;S.ga=RG9_GA;S.gd=RG9_GD;S.a0=0;S.d0=0;S.hit=0;S.own=0;S.miss=0;S.gl=[{e:0,st:0},{e:0,st:0}]},
  tick(f,e,m,rage){
    const D=FIGHTERS.slapper,S=f.s,G=S.gl;
    if(!e.gone)S.face+=rg9turn(rg9wrap(f.aim-S.face)*10*DT,5.5*DT);
    const c=dcos(S.face),s=dsin(S.face),off=e.gone?9:Math.abs(rg9wrap(f.aim-S.face)),d=e.gone?999:gap(e,f);
    // jabs
    S.jt-=DT;
    for(let k=0;k<2;k++){
      const q=G[k];
      if(q.st===1){
        q.e+=190*DT;
        const P=rg9glove(f,k);
        if(!e.gone&&dhyp(P[0]-e.x,P[1]-e.y)<e.r+RG9_GLOVE){
          q.st=2;
          S.own=1;m.hurt(e,D.dmg*.4*(1+.2*f.sig)*f.dmgMul*rage,f);S.own=0;
          m.shove(e,c,s,KICK*.3);
          rg9snd(m,f,'rw_box_jab',.7,k?.95:1.08,P[0],P[1]);
        }else if(q.e>=16)q.st=2;
      }else if(q.st===2){q.e-=110*DT;if(q.e<=0){q.e=0;q.st=0}}
    }
    if(S.jt<=0&&!e.gone&&off<.6&&d<f.r+e.r+23){
      let k=S.next;if(G[k].st||(k===1&&S.hs))k=1-k;
      if(!G[k].st&&!(k===1&&S.hs)){G[k].st=1;S.next=1-k;S.jt=D.cd/f.spdMul}
    }
    // the haymaker
    if(S.hs===0){
      S.hc-=DT;
      if(S.hc<=0&&!e.gone&&!G[1].st){
        // he loads it as his rival comes into reach: where the two will be when the glove is back (both taken to keep going)
        const T=.42,px=e.x-f.x+(e.vx+e.kx*.5-f.vx-f.kx*.5)*T,py=e.y-f.y+(e.vy+e.ky*.5-f.vy-f.ky*.5)*T;
        if(dhyp(px,py)<f.r+e.r+24||d<f.r+e.r+24){S.hs=1;S.ht=0;rg9snd(m,f,'rw_box_wind',.6)}
      }
    }else if(S.hs===1){
      S.ht+=DT;const u=rg9ease(S.ht/.42);
      S.ga=RG9_GA+(RG9_COCK-RG9_GA)*u;S.gd=RG9_GD+4*u;
      if(S.ht>=.42){S.hs=2;S.ht=0}
    }else if(S.hs===2){
      S.ht+=DT;
      if(!e.gone&&off<1&&d<f.r+e.r+25){S.hs=3;S.ht=0;S.hit=0;rg9snd(m,f,'rw_box_swing',.8)}
      else if(S.ht>.6){S.hs=4;S.ht=0;S.hit=0;S.a0=S.ga;S.d0=S.gd;S.miss=1}      // the chance has gone: he lets it down, and loads it again soon
    }else if(S.hs===3){
      S.ht+=DT;const u=Math.min(1,S.ht/.13);
      S.ga=RG9_COCK-(RG9_COCK+.3)*u;S.gd=RG9_GD+4+13*u;
      const P=rg9glove(f,1);
      if(!e.gone&&dhyp(P[0]-e.x,P[1]-e.y)<e.r+RG9_GLOVE+1.5){
        S.hit=1;
        const dx=e.x-f.x,dy=e.y-f.y,dd=dhyp(dx,dy)||1;
        m.events.push({k:'fx',n:'sparks',x:P[0],y:P[1],num:12,col:'#ffffff',dir:datan2(dy,dx),spread:2.4,lo:110,hi:300,i:f.i});
        m.events.push({k:'fx',n:'shake',r:5});
        rg9snd(m,f,'rw_box_hay',1.1,1,P[0],P[1]);
        S.own=1;m.hurt(e,D.dmg*1.7*(1+.3*f.sig)*f.dmgMul*rage,f);S.own=0;
        m.shove(e,dx/dd,dy/dd,KICK*1.8);m.shove(f,-dx/dd,-dy/dd,KICK*.25);
      }
      if(S.hit||u>=1){S.hs=4;S.ht=0;S.a0=S.ga;S.d0=S.gd}
    }else{
      S.ht+=DT;const u=rg9ease(S.ht/(S.hit?.45:.3));
      S.ga=S.a0+(RG9_GA-S.a0)*u;S.gd=S.d0+(RG9_GD-S.d0)*u;
      if(u>=1){S.hs=0;S.ga=RG9_GA;S.gd=RG9_GD;S.hc=S.miss?.7:3.2/f.spdMul/(1+.2*f.sig);S.miss=0}
    }
  },
  dealt(f,v,dmg,m){rg9other(f,m)}};

// ROBOT: rocket fists. It squares up to its rival (S.face: only the fists come round) with a fist set into the ball on
// either side of its front. Each fist in turn is drawn back and laid on the rival (st 1, half a second: the wind-up),
// fires straight where it was pointed (2), and either punches the rival away or buries itself in the wall, where it
// stays a moment (3). Then it flies home to its socket (4); a fist coming home from the wall hits the rival if the
// rival is in its way, for half as much. While a fist is away its socket is empty: a blow that comes in on that side
// lands a third harder (the page lights the socket and throws sparks from it); a blow on a docked fist lands a little
// lighter and rings on the steel. With its own upgrade both fists go together.
const RG9_FIST=10,RG9_FA=.74,RG9_FD=8.5;
function rg9dock(f,k){const a=f.s.face+(k?RG9_FA:-RG9_FA),d=f.r+RG9_FD;return [f.x+dcos(a)*d,f.y+dsin(a)*d]}
BEHAVE.robot={
  init(f){
    const S=f.s;
    S.face=datan2(f.vy,f.vx);S.t=1.2;S.next=0;S.clang=-9;S.open=-9;S.own=0;S.fi=[];
    for(let k=0;k<2;k++){const P=rg9dock(f,k);S.fi.push({st:0,x:P[0],y:P[1],vx:0,vy:0,an:S.face,t:0,cock:0,v:0,ret:0})}
  },
  tick(f,e,m,rage){
    const D=FIGHTERS.robot,S=f.s,V=360*(1+.1*f.sig);
    if(!e.gone)S.face+=rg9turn(rg9wrap(f.aim-S.face)*8*DT,3.6*DT);
    S.t-=DT;
    if(S.t<=0&&!e.gone){
      let k=S.next;if(S.fi[k].st!==0)k=1-k;
      if(S.fi[k].st===0){
        S.t=D.cd/f.spdMul/(1+.1*f.sig);S.next=1-k;
        S.fi[k].st=1;S.fi[k].t=.5;rg9snd(m,f,'rw_fist_arm',.7);
        if(f.sig>=1&&S.fi[1-k].st===0){S.fi[1-k].st=1;S.fi[1-k].t=.62;S.t*=1.6}      // both together, and then a longer wait
      }
    }
    for(let k=0;k<2;k++){
      const q=S.fi[k],P=rg9dock(f,k);
      if(q.st===0){                                        // in its socket
        q.cock=Math.max(0,q.cock-DT/.15);q.an=S.face;
        const back=6*rg9ease(q.cock);q.x=P[0]-dcos(q.an)*back;q.y=P[1]-dsin(q.an)*back;
      }else if(q.st===1){                                  // drawn back and laid on its rival, a little ahead of it
        q.t-=DT;q.cock=Math.min(1,q.cock+DT/.3);
        if(!e.gone){
          const lead=dhyp(e.x-P[0],e.y-P[1])/V*.3,to=datan2(e.y+e.vy*lead-P[1],e.x+e.vx*lead-P[0]);
          q.an+=rg9turn(rg9wrap(to-q.an)*10*DT,5*DT);
        }
        const back=6*rg9ease(q.cock);q.x=P[0]-dcos(q.an)*back;q.y=P[1]-dsin(q.an)*back;
        if(q.t<=0){
          if(e.gone)q.st=0;
          else{
            q.st=2;q.t=0;q.cock=0;q.ret=0;q.vx=dcos(q.an)*V;q.vy=dsin(q.an)*V;
            rg9snd(m,f,'rw_fist_launch',.9);m.shove(f,-dcos(q.an),-dsin(q.an),55);
          }
        }
      }else if(q.st===2){                                  // away
        q.t+=DT;q.x+=q.vx*DT;q.y+=q.vy*DT;
        if(!e.gone&&dhyp(q.x-e.x,q.y-e.y)<e.r+RG9_FIST){
          const ux=q.vx/V,uy=q.vy/V;
          m.events.push({k:'fx',n:'sparks',x:q.x+ux*5,y:q.y+uy*5,num:10,col:'#ffffff',dir:datan2(uy,ux),spread:2.4,lo:90,hi:260,i:f.i});
          m.events.push({k:'fx',n:'shake',r:4});
          rg9snd(m,f,'rw_fist_hit',1,1,q.x,q.y);
          S.own=1;m.hurt(e,D.dmg*f.dmgMul*rage,f);S.own=0;
          m.shove(e,ux,uy,KICK*1.5);
          q.st=4;q.t=.16;q.v=0;
        }else if(q.x<6||q.x>AW-6||q.y<6||q.y>AW-6){
          q.x=rg9clamp(q.x,6);q.y=rg9clamp(q.y,6);
          m.events.push({k:'fx',n:'shards',x:q.x,y:q.y,num:7,col:'#a9a69e',dir:datan2(-q.vy,-q.vx),spread:2.2,lo:60,hi:200,i:f.i});
          m.events.push({k:'fx',n:'shake',r:2.5});
          rg9snd(m,f,'rw_fist_wall',.8,1,q.x,q.y);
          q.st=3;q.t=.55;q.v=0;q.ret=1;
        }
      }else if(q.st===3){                                  // buried in the wall
        q.t-=DT;if(q.t<=0){q.st=4;q.t=0}
      }else{                                               // coming home
        if(q.t>0)q.t-=DT;
        else{
          q.v=Math.min(V*.85,q.v+1300*DT);
          const dx=P[0]-q.x,dy=P[1]-q.y,d=dhyp(dx,dy)||1;
          q.an+=rg9turn(rg9wrap(S.face-q.an)*8*DT,7*DT);
          if(d<=q.v*DT+1.5){
            q.st=0;q.x=P[0];q.y=P[1];q.an=S.face;q.cock=0;q.ret=0;
            rg9snd(m,f,'rw_fist_dock',.8);m.shove(f,dx/d,dy/d,28);
            m.events.push({k:'fx',n:'sparks',x:P[0],y:P[1],num:4,col:'#ffffff',lo:40,hi:120,i:f.i});
          }else{
            q.vx=dx/d*q.v;q.vy=dy/d*q.v;q.x+=q.vx*DT;q.y+=q.vy*DT;
            if(q.ret&&q.v>150&&!e.gone&&dhyp(q.x-e.x,q.y-e.y)<e.r+RG9_FIST){      // the rival is in its way home
              q.ret=0;
              m.events.push({k:'fx',n:'sparks',x:q.x,y:q.y,num:7,col:'#ffffff',dir:datan2(dy,dx),spread:2.4,lo:80,hi:220,i:f.i});
              rg9snd(m,f,'rw_fist_hit',.75,1.1,q.x,q.y);
              S.own=1;m.hurt(e,D.dmg*.5*f.dmgMul*rage,f);S.own=0;
              m.shove(e,dx/d,dy/d,KICK*.8);
            }
          }
        }
      }
    }
  },
  guard(f,src,dmg,m){
    const S=f.s;
    if(!src||src===f||!S.fi)return 1;
    const a=rg9wrap(datan2(src.y-f.y,src.x-f.x)-S.face);    // where the blow comes from, off the way it is facing
    if(Math.abs(a)>2.2)return 1;                           // from behind: no fist there
    const k=a>=0?1:0,q=S.fi[k],P=rg9dock(f,k);
    if(q.st>1){                                            // that fist is away: nothing between the blow and the works
      if(m.t-S.open>.4){
        S.open=m.t;
        m.events.push({k:'fx',n:'sparks',x:P[0],y:P[1],num:9,col:'#ffd27a',dir:datan2(P[1]-f.y,P[0]-f.x),spread:1.6,lo:80,hi:240,i:f.i});
        rg9snd(m,f,'rw_robot_open',.8,1,P[0],P[1]);
      }
      return 1.35;
    }
    if(m.t-S.clang>.5){
      S.clang=m.t;
      m.events.push({k:'fx',n:'sparks',x:q.x,y:q.y,num:5,col:'#e6edf2',lo:60,hi:170,i:f.i});
      rg9snd(m,f,'rw_robot_block',.5,1,q.x,q.y);
    }
    return .88;
  },
  dealt(f,v,dmg,m){rg9other(f,m)}};

// GALLEON. It does not steer: it sails where its bounces take it, its guns lying across the way it is heading
// (S.head, brought round after a bounce). Its ports are shut. When its rival is coming abeam (where it will be when
// the guns can speak, both taken to hold their courses) the ports on that side are thrown open and the guns run out
// (S.st 1, RG9_PORT seconds: the wind-up, S.po says how far open), then every gun on that side fires, from the bow aft
// (2), each ball flying on across the arena until it meets the rival or a wall, each gun's recoil shoving the ship the
// other way. Then the ports are shut and the guns loaded (3). The other side stays shut. Ahead and astern are safe.
const RG9_PORT=.42,RG9_BALL=320,RG9_TRAIN=.5;                 // (RG9_TRAIN: how far off the beam the guns can be trained, either way)
// how far towards the bow (+) or the stern (-) of dead abeam the rival will be when a ball fired now gets out to it
function rg9bear(f,e,side){
  const S=f.s,c=dcos(S.head),s=dsin(S.head),still=e.stunT>0?0:1;
  let rx=e.x-f.x,ry=e.y-f.y;
  const fl=Math.max(0,dhyp(rx,ry)-f.r-10)/RG9_BALL;
  rx+=(e.vx+e.kx*.4)*fl*still;ry+=(e.vy+e.ky*.4)*fl*still;
  return datan2(c*rx+s*ry,Math.max(1,side*(c*ry-s*rx)));
}
BEHAVE.galleon={
  init(f){const S=f.s;S.b=[];S.t=1.2;S.vol=0;S.n=4+f.sig;S.head=datan2(f.vy,f.vx);S.st=0;S.pt=0;S.po=0;S.side=1;S.fk=0;S.ft=0;S.hv=-1;S.wv=-1;S.own=0;S.tr=0;S.gf=[];for(let k=0;k<S.n;k++)S.gf.push(-9)},
  tick(f,e,m,rage){
    const D=FIGHTERS.galleon,S=f.s,B=S.b,off=rg9wrap(datan2(f.vy,f.vx)-S.head);
    S.head+=rg9turn(off,12*DT);
    const head=S.head,c=dcos(head),s=dsin(head);
    if(S.st===0){
      S.t-=DT;
      if(S.t<=0&&!e.gone&&e.hp>0&&Math.abs(off)<.3){
        // Where both will be when the guns can speak, each taken to hold its course, off the walls. The ship's own
        // heading then is reckoned too (a wall may turn it first); but not if a wall would turn it in the last fifth
        // of a second, when its guns would still be coming round.
        const still=e.stunT>0?0:1,T=RG9_PORT+.1,lo=f.r,hi=AW-f.r;
        let fx=f.x+f.vx*T,fy=f.y+f.vy*T,hx=f.vx,hy=f.vy,late=false;
        const gx=f.x+f.vx*(T-.2),gy=f.y+f.vy*(T-.2);
        if(fx<lo){fx=2*lo-fx;hx=-hx;if(gx>=lo)late=true}else if(fx>hi){fx=2*hi-fx;hx=-hx;if(gx<=hi)late=true}
        if(fy<lo){fy=2*lo-fy;hy=-hy;if(gy>=lo)late=true}else if(fy>hi){fy=2*hi-fy;hy=-hy;if(gy<=hi)late=true}
        if(!late){
          const hl=dhyp(hx,hy)||1,c=hx/hl,s=hy/hl;
          let ex=e.x+(e.vx+e.kx*.4)*T*still,ey=e.y+(e.vy+e.ky*.4)*T*still;
          if(ex<e.r)ex=2*e.r-ex;else if(ex>AW-e.r)ex=2*(AW-e.r)-ex;
          if(ey<e.r)ey=2*e.r-ey;else if(ey>AW-e.r)ey=2*(AW-e.r)-ey;
          const rx=ex-fx,ry=ey-fy,side=c*ry-s*rx,as=Math.abs(side),fl=Math.max(0,as-f.r-10)/RG9_BALL;
          const fore=c*(rx+(e.vx*still-hx)*fl)+s*(ry+(e.vy*still-hy)*fl);
          if(as>f.r+e.r*.5&&Math.abs(fore)<6+as*.55){        // it will be within the arc the guns can be trained over
            S.st=1;S.pt=0;S.side=side>=0?1:-1;S.tr=0;
            rg9snd(m,f,'rw_gal_ports',.8);
          }
        }
      }
    }else if(S.st===1){
      S.pt+=DT;S.po=rg9ease(S.pt/RG9_PORT);
      if(!e.gone)S.tr+=rg9turn(rg9turn(rg9bear(f,e,S.side),RG9_TRAIN)-S.tr,2.6*DT);      // the guns are trained on it as they run out
      if(S.pt>=RG9_PORT){
        S.st=2;S.po=1;S.vol++;S.fk=0;S.ft=0;
        rg9snd(m,f,'rw_gal_broadside',1.1);
        m.events.push({k:'fx',n:'shake',r:3.5});
      }
    }else if(S.st===2){
      S.ft-=DT;
      while(S.ft<=0&&S.fk<S.n){
        const k=S.fk++,o=k-(S.n-1)/2,pa=head+S.side*(D_HPI-o*.3),an=head+S.side*(D_HPI-S.tr-o*.06);      // where on the rim the gun is, and the way it points
        S.ft+=.055;
        B.push({x:f.x+dcos(pa)*f.r+dcos(an)*10,y:f.y+dsin(pa)*f.r+dsin(an)*10,vx:dcos(an)*RG9_BALL,vy:dsin(an)*RG9_BALL,v:S.vol});
        S.gf[k]=m.t;
        rg9kick(f,m,-dcos(head+S.side*D_HPI),-dsin(head+S.side*D_HPI),110/S.n);
      }
      if(S.fk>=S.n){S.st=3;S.pt=0}
    }else{
      S.pt+=DT;
      if(S.pt>.4)S.po=1-rg9ease((S.pt-.4)/.4);
      S.tr*=1-6*DT;
      if(S.pt>=.8){S.po=0;S.tr=0;S.st=0;S.t=D.cd/f.spdMul}
    }
    for(let i=B.length-1;i>=0;i--){
      const q=B[i];
      q.x+=q.vx*DT;q.y+=q.vy*DT;
      if(!e.gone&&dhyp(q.x-e.x,q.y-e.y)<e.r+4.5){
        m.events.push({k:'fx',n:'sparks',x:q.x,y:q.y,num:6,col:'#ffe2a0',dir:datan2(q.vy,q.vx)+D_PI,spread:1.6,lo:60,hi:190,i:f.i});
        if(S.hv!==q.v){S.hv=q.v;rg9snd(m,f,'rw_gal_hit',1,1,q.x,q.y)}
        S.own=1;m.hurt(e,D.dmg*f.dmgMul*rage,f);S.own=0;
        m.shove(e,q.vx/RG9_BALL,q.vy/RG9_BALL,KICK*.35);
        B.splice(i,1);continue;
      }
      if(q.x<3||q.x>AW-3||q.y<3||q.y>AW-3){
        const wx=rg9clamp(q.x,0),wy=rg9clamp(q.y,0);
        m.events.push({k:'fx',n:'shards',x:wx,y:wy,num:4,col:'#a9a69e',dir:datan2(-q.vy,-q.vx),spread:2,lo:50,hi:160,i:f.i});
        if(S.wv!==q.v){S.wv=q.v;rg9snd(m,f,'rw_gal_wall',.7,1,wx,wy)}
        B.splice(i,1);
      }
    }
  },
  dealt(f,v,dmg,m){rg9other(f,m)}};

// ACE: an aeroplane. It cannot stop and it cannot turn on the spot: S.om is how fast it is turning (which is also how
// steeply it is banked), and that changes only so quickly. Before a wall it banks away, round whichever side its
// turning circle fits the floor better; it only touches a wall when something has knocked it into one.
// What it does is one pass at a time (S.ph):
//   0  it circles the floor, banking away from its rival if the rival comes close, until the next pass is due;
//   1  it comes round on to its rival (the line-up: the engine note is this moment's sound);
//   2  its nose on the rival, it flies level and fires one long burst from both wing guns;
//   3  close in, or the burst spent, it breaks away to the side the rival is not on, and goes back to circling.
// S.dh is the heading it is drawn at: the same, but for a moment after a knock.
const RG9_SHY=70;
BEHAVE.ace={
  init(f){
    const S=f.s,k=1+.03*f.sig;
    S.sh=[];S.t=1;S.vol=0;S.om=0;S.ph=0;S.pt=0;S.way=1;S.pref=1;S.av=0;S.left=0;S.gap=0;S.hv=-1;S.own=0;S.miss=0;
    f.speed*=k;f.base*=k;
    // it takes off towards the open floor, not at the wall behind it
    const mid=datan2(AW/2-f.y,AW/2-f.x);
    S.head=mid+rg9turn(rg9wrap(datan2(f.vy,f.vx)-mid),1.1);S.dh=S.head;
    f.vx=dcos(S.head)*f.speed;f.vy=dsin(S.head)*f.speed;
  },
  tick(f,e,m,rage){
    const D=FIGHTERS.ace,S=f.s,Q=S.sh,sp=f.speed;
    let head=datan2(f.vy,f.vx);
    let c=dcos(head),s=dsin(head);
    // where its rival is off its nose: off is the rival itself, aim the point to shoot at (where the rival will be when the rounds get there)
    const d=e.gone?999:gap(e,f),off=e.gone?0:rg9wrap(datan2(e.y-f.y,e.x-f.x)-head),lead=Math.min(.45,d/440);
    const aim=e.gone?0:rg9wrap(datan2(e.y+(e.vx+e.kx)*lead-f.y,e.x+(e.vx+e.kx)*lead-f.x)-head);
    let cmd=0;                                             // the turn it wants
    if(S.ph===0){
      S.t-=DT;
      if(S.t<=0&&!e.gone&&((d>105&&Math.abs(off)<1.6)||S.t<-2)){S.ph=1;S.pt=0;rg9snd(m,f,'rw_ace_dive',.9)}
      else if(!e.gone&&d<f.r+e.r+RG9_SHY&&Math.abs(off)<2.3)cmd=(off>=0?-1:1)*3.4;      // between passes it keeps its distance: it banks away from a rival that is close
    }else if(S.ph===1){                                    // the line-up: round on to its rival
      S.pt+=DT;cmd=rg9turn(aim*6,3.8);
      if(e.gone)S.ph=0;
      else if(Math.abs(aim)<.25&&d>f.r+e.r+10){S.ph=2;S.left=7+f.sig;S.gap=.05;S.vol++}
      else if(d<f.r+e.r+8||S.pt>2.4){S.ph=3;S.pt=.5;S.way=off>=0?-1:1;S.left=0;S.miss=1}      // too close to hold its guns on, or round and round and never a shot
    }else if(S.ph===2){                                    // the run: level, guns going
      cmd=rg9turn(aim*5,1.5);
      S.gap-=DT;
      if(S.gap<=0&&S.left>0){
        if(S.left===7+f.sig)rg9snd(m,f,'rw_ace_guns',.9);
        S.gap=.06;S.left--;
        // the two wing guns are set to cross where the rival will be (never nearer than 60 ahead, never more than .3 off the nose)
        const cv=Math.max(60,d),la=head+rg9turn(aim,.3),lc=dcos(la),ls=dsin(la);
        for(let w=-1;w<=1;w+=2){
          const gx=f.x+c*f.r*.55-s*w*(f.r+5),gy=f.y+s*f.r*.55+c*w*(f.r+5),tx=f.x+lc*cv-gx,ty=f.y+ls*cv-gy,tl=dhyp(tx,ty)||1;
          Q.push({x:gx,y:gy,vx:tx/tl*440,vy:ty/tl*440,v:S.vol});
        }
      }
      if(e.gone||S.left<=0||d<f.r+e.r+10||Math.abs(off)>1){S.ph=3;S.pt=.55;S.way=off>=0?-1:1;S.left=0}
    }else{                                                 // the break: away until the rival is behind it, then straight on
      S.pt-=DT;
      if(!e.gone&&Math.abs(off)<2)cmd=S.way*3;
      if(S.pt<=0){S.ph=0;S.t=S.miss?.4:D.cd/f.spdMul/(1+.2*f.sig);S.miss=0}
    }
    // The walls. For each wall it is closing on: how far off it is, and how much room it needs to turn away from it
    // at the rate it can turn (more, the more squarely it is flying at it). With room in hand it is left alone; short
    // of room it banks away, and very short it banks as hard as it can. Away is the way whose turning circle fits the
    // floor better (so never round into a second wall); with nothing in it, the way it is already leaning.
    let soft=false,hard=false,lean=0;
    for(let w=0;w<4;w++){
      const cl=w===0?-c:w===1?c:w===2?-s:s;                // how squarely it is closing on this wall (1 = straight at it)
      if(cl<=.02)continue;
      const room=(w===0?f.x:w===1?AW-f.x:w===2?f.y:AW-f.y)-f.r-6,k=1-Math.sqrt(1-cl*cl),buf=sp*.11*cl+4;
      if(room>=sp*.3*k+buf*1.5+5)continue;
      soft=true;if(room<sp*.214*k+buf)hard=true;
      lean+=(w===0?-s:w===1?s:w===2?c:-c)*(1+cl);
    }
    if(soft){
      const rho=sp/4.6,w0=S.av>0?S.pref:lean>.1?1:lean<-.1?-1:off>=0?1:-1;      // the way it is already going round, else the way it leans, else towards its rival
      let fit=-1e9;
      for(let j=0;j<2;j++){const w=j?-w0:w0,cx=f.x-s*w*rho,cy=f.y+c*w*rho,v=Math.min(cx,AW-cx,cy,AW-cy);if(v>fit+(j?6:0)){fit=v;S.pref=w}}
      S.av=.25;
      const want=S.pref*(hard?4.6:3);
      if(want*cmd<=0||Math.abs(cmd)<Math.abs(want))cmd=want;
    }else if(S.av>0)S.av-=DT;
    S.om+=rg9turn(cmd-S.om,24*DT);
    head+=S.om*DT;c=dcos(head);s=dsin(head);
    f.vx=c*sp;f.vy=s*sp;
    S.head=head;S.dh+=rg9turn(rg9wrap(head-S.dh),11*DT);
    const es=Q.length?segs(e):null;
    for(let i=Q.length-1;i>=0;i--){
      const q=Q[i];
      q.x+=q.vx*DT;q.y+=q.vy*DT;
      let gone=q.x<0||q.x>AW||q.y<0||q.y>AW;
      if(!gone&&!e.gone){
        for(const g of es)if(distPS(q.x,q.y,g[0],g[1],g[2],g[3])<4.5||(g[4]&&distPS(q.x,q.y,g[7],g[8],g[9],g[10])<g[4]+3.5)){gone=true;m.events.push({k:'parry',x:q.x,y:q.y});break}
        if(!gone&&dhyp(q.x-e.x,q.y-e.y)<e.r+2.5){
          gone=true;
          m.events.push({k:'fx',n:'sparks',x:q.x,y:q.y,num:3,col:'#fff3cf',dir:datan2(q.vy,q.vx)+D_PI,spread:1.4,lo:60,hi:160,i:f.i});
          if(S.hv!==q.v){S.hv=q.v;rg9snd(m,f,'rw_ace_hits',.9,1,q.x,q.y)}
          S.own=1;m.hurt(e,D.dmg*.4*f.dmgMul*rage,f);S.own=0;
        }
      }
      if(gone)Q.splice(i,1);
    }
  },
  fast:f=>1-.2*Math.min(1,Math.abs(f.s.om)/4.6),          // a hard turn costs it speed
  dealt(f,v,dmg,m){rg9other(f,m)}};

// CENTURION: pila first. He carries up to three (S.n; the page draws that many on his flank) and gets one back every
// RG9_PILUM seconds. With one in hand and his rival at a distance he draws it back (S.wu: three tenths of a second, the
// wind-up) and throws. One that hits stays in the rival and weighs it down (each takes 12% off its speed, given back
// when it falls out); one that misses stands in the floor by the wall a moment. Close in, his short sword does the work.
BEHAVE.centurion={
  init(f){const S=f.s;S.max=3+f.sig;S.n=S.max;S.t=1.1;S.back=0;S.wu=0;S.jav=[];S.stuck=[];S.gnd=[];S.own=0},
  tick(f,e,m,rage){
    const D=FIGHTERS.centurion,S=f.s,J=S.jav,K=S.stuck,G=S.gnd;
    if(S.n<S.max){S.back+=DT;if(S.back>=(2.6-.3*f.sig)/f.spdMul){S.back=0;S.n++}}else S.back=0;
    S.t-=DT;
    const d=gap(e,f)||1;
    if(S.wu>0){
      S.wu-=DT;
      if(S.wu<=0&&!e.gone){
        S.n--;
        // it leaves from his flank, where it was carried (x, y: its point)
        const hx=f.x+dcos(f.aim+D_HPI)*(f.r+3)+dcos(f.aim)*17,hy=f.y+dsin(f.aim+D_HPI)*(f.r+3)+dsin(f.aim)*17;
        const lead=d/340*.8,an=datan2(e.y+e.vy*lead-hy,e.x+e.vx*lead-hx)+(m.rnd()-.5)*.08;
        J.push({x:hx,y:hy,vx:dcos(an)*340,vy:dsin(an)*340,an});
        rg9snd(m,f,'rw_cen_throw',.7);
      }
    }else if(S.t<=0&&S.n>0&&!e.gone&&d>f.r+e.r+28){S.t=1.7/f.spdMul;S.wu=.3}
    for(let i=J.length-1;i>=0;i--){
      const q=J[i];
      q.x+=q.vx*DT;q.y+=q.vy*DT;
      const dd=e.gone?1e9:dhyp(q.x-e.x,q.y-e.y);
      if(dd<e.r+2){
        // it stays in: where on the ball it went in, and the way it stands out (leaning in towards the middle, so a
        // glancing one does not lie along the surface)
        const ux=(q.x-e.x)/(dd||1),uy=(q.y-e.y)/(dd||1);
        let dx=dcos(q.an)-ux*.8,dy=dsin(q.an)-uy*.8;const dl=dhyp(dx,dy)||1;dx/=dl;dy/=dl;
        const slow=e.speed*.12;
        e.speed-=slow;m.renorm(e);
        K.push({ux,uy,dx,dy,t:5+f.sig,slow});
        m.events.push({k:'fx',n:'shards',x:q.x,y:q.y,num:4,col:'#c9a877',dir:q.an+D_PI,spread:1.6,lo:40,hi:120,i:f.i});
        rg9snd(m,f,'rw_cen_pilum',.9,1,q.x,q.y);
        S.own=1;m.hurt(e,D.dmg*1.1*f.dmgMul*rage,f);S.own=0;
        J.splice(i,1);continue;
      }
      if(q.x<2||q.x>AW-2||q.y<2||q.y>AW-2){
        const wx=rg9clamp(q.x,2),wy=rg9clamp(q.y,2);
        m.events.push({k:'fx',n:'shards',x:wx,y:wy,num:4,col:'#a9a69e',dir:q.an+D_PI,spread:2,lo:40,hi:140,i:f.i});
        rg9snd(m,f,'rw_cen_miss',.5,1,wx,wy);
        G.push({x:wx,y:wy,an:q.an,t:1.6});if(G.length>6)G.shift();
        J.splice(i,1);
      }
    }
    for(let i=G.length-1;i>=0;i--){G[i].t-=DT;if(G[i].t<=0)G.splice(i,1)}
    for(let i=K.length-1;i>=0;i--){
      const q=K[i];
      q.t-=DT;
      if(q.t>0)continue;
      e.speed+=q.slow;m.renorm(e);
      m.events.push({k:'fx',n:'shards',x:e.x+q.ux*e.r,y:e.y+q.uy*e.r,num:3,col:'#c9a877',lo:20,hi:70,i:f.i});
      K.splice(i,1);
    }
  },
  dealt(f,v,dmg,m){
    if(f.s.own)return;
    if(f.cd>FIGHTERS.centurion.cd/f.spdMul-DT*.5)rg9snd(m,f,'rw_cen_sword',.5+Math.min(.5,dmg/45));
    else rg9snd(m,f,'punch',.5);
  }};

// GRENADIER: a grenade launcher. Each grenade is lobbed: it goes up over the floor (z is how high it is; while it is
// well up it passes over a fighter), comes down about where its rival will be, hops twice and rolls on, off the walls,
// its fuse burning (q.t of RG9_FUSE seconds), and blows when the fuse is gone. One that touches the rival once it is
// down goes off at once. The blast throws the rival clear. Its own grenades do nothing to it. (As it was: the page
// now shows each grenade as a grenade with a lit fuse, and the blast is said once, by its own sound.)
const RG9_FUSE=2.1;
BEHAVE.grenadier={
  init(f){f.s.g=[];f.s.t=1;f.s.kick=0;f.s.own=0},
  tick(f,e,m,rage){
    const D=FIGHTERS.grenadier,S=f.s,G=S.g,R=36+6*f.sig;
    if(S.kick>0)S.kick-=DT;
    S.t-=DT;
    if(S.t<=0&&!e.gone&&G.length<3){
      S.t=D.cd/f.spdMul;S.kick=.22;
      // thrown to land where the rival will be in a little over half a second (it is in the air that long); a long
      // throw comes down short and bounces on
      const T=.575,tx=rg9clamp(e.x+e.vx*T*.8,8),ty=rg9clamp(e.y+e.vy*T*.8,8),an=datan2(ty-f.y,tx-f.x)+(m.rnd()-.5)*.16;
      const x0=f.x+dcos(an)*(f.r+19),y0=f.y+dsin(an)*(f.r+19),sp=Math.min(300,Math.max(70,dhyp(tx-x0,ty-y0)/T));
      G.push({x:x0,y:y0,vx:dcos(an)*sp,vy:dsin(an)*sp,z:6,vz:185,t:0,n:0,roll:0});
      rg9snd(m,f,'rw_gren_launch',.8);
    }
    for(let i=G.length-1;i>=0;i--){
      const q=G[i];
      q.t+=DT;q.x+=q.vx*DT;q.y+=q.vy*DT;q.roll+=dhyp(q.vx,q.vy)*DT;
      if(q.x<4){q.x=4;q.vx=Math.abs(q.vx)*.85;q.vy*=.85}else if(q.x>AW-4){q.x=AW-4;q.vx=-Math.abs(q.vx)*.85;q.vy*=.85}
      if(q.y<4){q.y=4;q.vy=Math.abs(q.vy)*.85;q.vx*=.85}else if(q.y>AW-4){q.y=AW-4;q.vy=-Math.abs(q.vy)*.85;q.vx*=.85}
      if(q.z>0||q.vz>0){                                    // in the air
        q.vz-=680*DT;q.z+=q.vz*DT;
        if(q.z<=0){
          q.z=0;
          if(q.vz<-60){q.vz*=-.42;q.vx*=.72;q.vy*=.72;if(!q.n++)rg9snd(m,f,'rw_gren_bounce',.5,1,q.x,q.y)}
          else q.vz=0;
        }
      }else{const k=1-.9*DT;q.vx*=k;q.vy*=k}                // rolling: it loses its way slowly
      const far=e.gone?1e9:dhyp(q.x-e.x,q.y-e.y);
      if(!(far<e.r+4&&q.z<10)&&q.t<RG9_FUSE)continue;
      G.splice(i,1);
      m.events.push({k:'fx',n:'explode',x:q.x,y:q.y,r:R*.8,i:f.i});
      m.events.push({k:'fx',n:'shake',r:4});
      rg9snd(m,f,'rw_gren_boom',1,1,q.x,q.y);
      if(far<R+e.r){S.own=1;m.hurt(e,D.dmg*(1+.15*f.sig)*f.dmgMul*rage,f);S.own=0;m.knock(e,q)}
    }
  },
  dealt(f,v,dmg,m){rg9other(f,m)}};

// SOLDIER: one drill, always in the same order, and every step of it can be seen.
//   0  He fires his magazine: three bursts, each only when the rifle has swung round on to the rival; the rounds of a
//      burst leave six steps (0.1 s) apart, each with its own report.
//   1  The magazine is empty. He brings the rifle up along the way he is going and fixes his bayonet: it slides out
//      along the barrel to the arm's full reach (S.out) and locks with a click and a glint. This is the wind-up
//      (RG9_FIX seconds), and nothing else happens while it lasts.
//   3  He runs: straight on along the way he is going, at twice his pace, the point leading (it may be laid up to
//      RG9_LAY to either side on to his rival). Walls turn him as they always do and he runs on. The run ends when
//      the bayonet goes home or after RG9_RUN seconds.
//   4  He unfixes, reloads, and begins again.
// The bare muzzle is only a prod; the bayonet in the run hits for double. His body is never turned at his rival: only
// the rifle is pointed. (Until this rework he carried the fixed bayonet for up to five seconds, waiting for his rival
// to cross his line before he ran: the owner marks waiting low, and the change to the charge was easy to miss.)
const RG9_RIFLE=.72,RG9_LAY=.6,RG9_FIX=.6,RG9_RUN=1.7;     // the rifle is RG9_RIFLE of the arm; the rest is the bayonet
function rg9soldierArm(f){
  const S=f.s,hot=S.mode===3;
  for(let k=0;k<f.arms.length&&k<S.l.length;k++){
    const a=f.arms[k];if(a.extra)continue;
    a.l=Math.max(S.l[k]*RG9_RIFLE,(S.l[k]+2)*S.out-2);
    a.dmg=S.d[k]*(hot?2*(1+.3*f.sig):.4);
  }
}
BEHAVE.soldier={
  init(f){
    const S=f.s;
    S.mode=0;S.t=0;S.mag=3;S.burst=.6;S.left=0;S.n=3;S.gap=0;S.out=0;S.pull=0;S.sp=1;S.hit=0;S.own=0;S.l=[];S.d=[];
    for(const a of f.arms){S.l.push(a.l);S.d.push(a.dmg)}
    rg9soldierArm(f);
  },
  tick(f,e,m,rage){
    const D=FIGHTERS.soldier,S=f.s,A=f.arms[0],cur=A?f.ang*A.rate+A.a:0,h=datan2(f.vy,f.vx);      // h: the way he is going
    let want=1,to=f.aim,k=0,lim=1.3;                       // his pace; where the rifle should point; how it gets there (k=0: at a steady rate, else easing in)
    S.t-=DT;
    if(S.mode===0){
      if(S.left>0){
        S.gap-=DT;
        if(S.gap<=0){
          S.gap=.09;S.left--;
          m.shoot(f,D.dmg*.45);                                // (which also says {k:'shot'}: the report, one for every round)
          // the round leaves by the muzzle, along the barrel (unless the rival is inside the rifle's reach, where the
          // barrel is resting against it: then it is fired from the hip, as m.shoot has it)
          const q=m.bullets[m.bullets.length-1];
          if(A&&q&&q.own===f.i&&!e.gone&&gap(e,f)>f.r+A.l+e.r+2){
            const way=cur+(m.rnd()-.5)*.1,sp=dhyp(q.vx,q.vy);
            q.x=f.x+dcos(cur)*(f.r+A.l);q.y=f.y+dsin(cur)*(f.r+A.l);q.vx=dcos(way)*sp;q.vy=dsin(way)*sp;
            m.events.push({k:'fx',n:'flash',x:q.x,y:q.y,r:9,i:f.i});
          }
          if(S.left<=0&&S.mag<=0)S.t=.35;
        }
      }else if(S.mag>0){
        S.burst-=DT;
        if(S.burst<=0&&!e.gone&&Math.abs(rg9wrap(f.aim-cur))<.35){S.burst=1.2/f.spdMul;S.n=S.left=f.sig>=2?4:3;S.gap=0;S.mag--}
      }else if(S.t<=0&&!e.gone){S.mode=1;S.t=RG9_FIX;rg9snd(m,f,'rw_sol_fix',.8)}
    }else if(S.mode===1){                                   // he fixes his bayonet: the rifle comes up along his way, drawn back a little, and the blade runs out
      k=9;lim=7;to=h;
      const u=1-Math.max(0,S.t)/RG9_FIX;
      S.out=rg9ease(u/.75);S.pull=4*rg9ease(u/.5)*(1-rg9ease((u-.75)/.25));
      if(S.t<=0){
        S.mode=3;S.t=RG9_RUN;S.hit=0;S.out=1;S.pull=0;
        rg9snd(m,f,'rw_sol_charge',.9);
        if(A)m.events.push({k:'fx',n:'flash',x:f.x+dcos(cur)*(f.r+S.l[0]),y:f.y+dsin(cur)*(f.r+S.l[0]),r:10,i:f.i});
      }
    }else if(S.mode===3){                                   // the run: straight on, point first
      const off=e.gone?9:rg9wrap(f.aim-h);
      want=2;k=14;lim=10;to=Math.abs(off)<1.3?h+rg9turn(off,RG9_LAY):h;      // the point is laid on his rival if the rival is nearly ahead: the rifle turns, the body does not
      if(S.t<=0||S.hit){S.mode=4;S.t=.6}
    }else{                                                  // he unfixes and reloads
      lim=2.4;S.out=rg9ease(Math.max(0,S.t)/.6);
      if(S.t<=0){S.mode=0;S.out=0;S.mag=3;S.burst=.35;rg9snd(m,f,'rw_sol_reload',.6)}
    }
    S.sp+=(want-S.sp)*Math.min(1,(S.mode===3?7:9)*DT);
    if(A){const turn=rg9wrap(to-cur);f.ang+=(k?rg9turn(turn*k*DT,lim*f.spdMul*DT):rg9turn(turn,lim*f.spdMul*DT))/A.rate}
    rg9soldierArm(f);
  },
  dealt(f,v,dmg,m){
    const D=FIGHTERS.soldier,S=f.s;
    if(!(f.cd>D.cd/f.spdMul-DT*.5)){rg9snd(m,f,'rw_sol_hit',.5+Math.min(.4,dmg/45));return}      // a round has gone home
    if(S.mode===3){
      S.hit=1;                                              // home: the run is over
      rg9snd(m,f,'rw_sol_stab',1);
      m.events.push({k:'fx',n:'shake',r:3});
    }else rg9snd(m,f,'rw_sol_butt',.6);
  },
  fast:f=>f.s.sp};

REWORK.captain={
  idea:'The Captain is now a Pikeman: no standard and no roped ground, one very long pike. New emblem.',
  mech:'His pike is levelled at his rival, and he brings it round slowly. Only the steel point hurts: a rival that meets it takes the blow and is thrown back off it, and the pike is seen pushed back through his hands. When his rival is in line and just beyond the point he draws the pike back and thrusts it out past its full length, which hits harder still. After every blow he draws the pike back short and is a second recovering. A rival that gets round him, inside the point, is safe from him: the shaft does nothing. Gone: the standard, the fence that kept him in, the healing, the growing sword and the shield. His health is 100 again (it was 72).',
  look:'A real pike (a model picture: a long ash shaft and a broad steel head) set into his side like every weapon. It slides back into the ball when the point is pressed, and out past its length when he thrusts. Nothing else: the cloth, the fence, the painted floor and the shield are gone.',
  sound:'',
  sounds:[
    {name:'rw_pike_thrust',when:'He thrusts',want:'a long wooden pole thrust forward hard: a short low whoosh with a scrape of wood through gloved hands'},
    {name:'rw_pike_stab',when:'The point of the pike goes home',want:'a heavy spear thrust landing: steel punching into a body or a shield with a deep thud, short'}
],
  needs:[],
  weak:'Each blow is light for a pike (about ten, sixteen for a thrust): he lands about eight a fight, two or three of them thrusts, and what makes them tell is that each throws the rival back. For a third of a fight his pike is drawn back while he recovers. His fights are one-sided either way: he beats nearly everything that must walk up to him (Crab, Ninja, Golem) and loses nearly every fight to those that hurt from where they are or leave things about the floor (Painter, Elf, Comet, Sapper): few of his matchups are close. The pike blocks shots that come down its line, as every weapon does.'};
REWORK.slapper={
  idea:'The Slapper is now a Boxer. New emblem, and blue where it was salmon (so the red gloves show).',
  mech:'Two gloves, always up towards his rival. In reach he jabs, left and right: light, quick blows. Every few seconds, as his rival comes into reach, he draws the right glove back round his side and throws it: a round swing that hits hard and sends the rival across the floor. If the rival gets away first he lets it down and loads it again soon. Gone: the slap, and the wall being what hurts.',
  look:'Two red boxing gloves (a model picture), set into his sides at his guard. A jab is the glove shooting straight out and back; the right glove drawn back for the haymaker is carried round his side, a little bigger, quivering while it is held, then swung round.',
  sound:'',
  sounds:[
    {name:'rw_box_jab',when:'A jab lands',want:'a boxing glove landing a quick jab: a short leather smack'},
    {name:'rw_box_wind',when:'He draws the right glove back',want:'leather creaking and a quick intake of breath: short and quiet, the sound of a punch being loaded'},
    {name:'rw_box_swing',when:'He throws the haymaker',want:'a heavy arm swung hard through the air: a short deep whoosh'},
    {name:'rw_box_hay',when:'The haymaker lands',want:'a knockout punch: a big boxing glove hitting a heavy bag or a jaw, deep and weighty, with a crack'}],
  needs:['An arm or a shoulder is not drawn: a jab is a glove leaving the ball and coming back. A model of a boxer\'s arm would be needed to draw one, and the game has no arms on any fighter.'],
  weak:'No reach: fighters with a long weapon or anything left in the arena keep him out (Zeus, Bramble, Sapper, Beekeeper), and he wins big against ones that must touch him (Crab). About two haymakers land in a fight; one swing in five misses, and four times in ten he draws the glove back and has to let it down because his rival has gone. The gloves are flat red: the model has no stitching or laces.'};
REWORK.robot={
  idea:'',
  mech:'As before it fires its fists one after the other, each drawn back and aimed for half a second first. New: a fist that misses buries itself in the wall for half a second before it flies home, and on the way home it hits the rival if the rival is in its path (half a blow). The open side is the same rule as before (a blow on the side whose fist is away lands a third harder; a docked fist takes a little off a blow), but now it shows: the empty socket is lit and throws sparks when it is hit. Its own upgrade is simpler: both fists fire together from the first level.',
  look:'The arms drawn in code are gone. Each fist is a model picture of a heavy steel fist set into the ball beside its front; in flight it rides a jet of real fire; one that missed is seen buried in the wall. The socket of a fist that is away is a dark hole in the ball\'s side with fire in it, and it throws sparks when a blow lands there.',
  sound:'',
  sounds:[
    {name:'rw_fist_arm',when:'A fist is drawn back and aimed',want:'a heavy mechanical ratchet or latch being cocked: metal, clunky, no electric whine'},
    {name:'rw_fist_launch',when:'A fist fires',want:'a rocket or firework leaving its tube: a short fierce whoosh of burning powder'},
    {name:'rw_fist_hit',when:'A fist punches the rival',want:'a block of steel hitting a body hard: a deep metal thud'},
    {name:'rw_fist_wall',when:'A fist that missed buries itself in the wall',want:'a heavy iron weight smashing into a stone wall: a crunch of masonry'},
    {name:'rw_fist_dock',when:'A fist comes home into its socket',want:'a heavy steel part slamming into its seat and locking: clunk and click'},
    {name:'rw_robot_open',when:'A blow lands in an empty socket',want:'a blow on loose sheet metal with parts rattling inside: a tinny crunch'},
    {name:'rw_robot_block',when:'A blow lands on a docked fist',want:'a weapon ringing off a solid block of steel: a short dull clang'}],
  needs:['A proper model of a robot\'s fist (knuckles, a cuff, a rocket nozzle): none was free to use, so the fist is a boxing-glove model baked as faceted steel. It reads as a steel mitt.','The empty socket is drawn in code (a dark oval and the fire film): a model of a socket or a collar would be better.'],
  weak:'The fist reads as a lump of steel more than as a hand. The open side is still a number (a third more damage), though now it shows. About six or seven fists land in a fight; nearly four in ten miss and go to the wall.'};
REWORK.galleon={
  idea:'The same ship, said more plainly: the broadside is what it is. One side fires at a time.',
  mech:'It sails with its gun ports shut. When its rival is coming alongside, the ports on that side are thrown open and the guns run out and are trained on it (under half a second: you can see it coming), then every gun on that side fires in a row from the bow aft, and the balls fly on across the arena to the wall. The recoil shoves the ship sideways. Then the ports shut while it reloads. Ahead and astern are safe, as before. Changed: it used to fire both flanks at once the instant its rival was level, with nothing to see first; it has four guns a side now (it had three), and its own upgrade adds a gun without making the others lighter.',
  look:'With its ports shut it is the ball and its emblem and nothing else (the row of small barrels always sticking out of both sides is gone). For a broadside a row of wooden port lids is thrown out along one side and real iron guns (a model picture) are run out under them; they jump back as they fire, with real fire at each muzzle and iron balls flying on.',
  sound:'',
  sounds:[
    {name:'rw_gal_ports',when:'The gun ports are thrown open and the guns run out',want:'wooden hatch lids knocked open and heavy gun carriages rumbling forward on a wooden deck: about half a second'},
    {name:'rw_gal_broadside',when:'The broadside fires',want:'a ship\'s broadside: four cannon going off in a quick ragged row, deep and heavy, under a second'},
    {name:'rw_gal_hit',when:'A cannonball hits the rival (said once for a broadside)',want:'an iron cannonball smashing into timber: a deep splintering crack'},
    {name:'rw_gal_wall',when:'The balls that missed hit the wall (said once for a broadside)',want:'cannonballs thudding into a stone wall: two or three heavy dull impacts'}],
  needs:['Nothing shows which end is the bow, or that it is a ship at all while its ports are shut: a bowsprit, a mast or a stern lantern from a ship model would. (A row of shut lids along the hull was tried and read as a broken ring round the ball, which the owner has ruled out.)'],
  weak:'Between broadsides nothing on it says ship but the emblem. About four or five broadsides a fight, and one or two of the four balls hit (three hits in every two broadsides). Loaded, it still spends about half its time waiting for its rival to come abeam, because it does not steer. Its own upgrade is weak: the extra guns sit further along the hull and mostly miss. It loses every fight to the Magnet and wins nearly every one against the Duelist.'};
REWORK.ace={
  idea:'The same plane, flown as one pass at a time.',
  mech:'It circles the floor, banking away from its rival when the rival comes close. When a pass is due it comes round on to its rival (the engine note rises), levels its wings and flies straight in with both guns firing one long burst, the two streams crossing on the rival; then it breaks away and goes back to circling. A pass comes about every three or four seconds. Changed: it used to chase its rival all the time and fire a short burst whenever its nose crossed it, and its two guns fired straight ahead, either side of a rival dead in front. Touching it no longer hurts.',
  look:'The wings, tail and nose drawn in code are gone: the plane is a model picture of a propeller fighter, in the fighter\'s own colour, with the ball where its cockpit is. It banks as it turns. Its rounds are the game\'s brass rounds, with a white flash at each wing gun.',
  sound:'',
  sounds:[
    {name:'rw_ace_dive',when:'It comes round on to its rival for a pass',want:'a propeller fighter plane diving: a piston engine note rising for about a second'},
    {name:'rw_ace_guns',when:'Its guns open up (one burst a pass)',want:'a propeller fighter\'s wing machine guns, one burst of about half a second: heavy, mechanical'},
    {name:'rw_ace_hits',when:'The burst rakes the rival (said once for a pass)',want:'a string of bullets raking across stone and metal: five or six fast impacts'}],
  needs:['The plane model\'s own paint (stripes, a canopy) is not used: it is baked plain and coloured with the fighter\'s colour. The propeller is one dark line drawn in code.'],
  weak:'Three line-ups in ten come to nothing (the rival is too close by the time its nose is round) and the engine sound has already played. About a third of its rounds hit. Very one-sided fights: it cannot keep away from fighters that hurt by touch or have a long weapon (Crab, Urchin, Vampire: nearly every fight lost) and nearly always beats slow ones that fight at range. Its own upgrade adds little for the same reason.'};
REWORK.centurion={
  idea:'',
  mech:'Small changes. He now draws each javelin back before he throws it, so the throw can be seen coming. The javelins he has in hand are carried on his flank (up to three) and he gets one back every two and a half seconds: before, when all three were thrown he waited six seconds with empty hands and nothing showed it. A javelin that misses stands in the floor by the wall for a moment. The rest is as it was: a javelin that hits stays in the rival and slows it until it falls out; close in he uses his sword.',
  look:'Everything he carries is now a model picture: slim javelins with steel heads (up to three lie along his flank, and each is seen drawn back before it is thrown), and a short broad sword with a gold guard in place of the long broadsword. A javelin that hits stands in the rival; one that misses stands in the floor by the wall for a moment.',
  sound:'',
  sounds:[
    {name:'rw_cen_throw',when:'He throws a javelin',want:'a heavy javelin thrown: a grunt of effort is not wanted, only the short low whoosh of a thick shaft leaving the hand'},
    {name:'rw_cen_pilum',when:'A javelin sticks in the rival',want:'a heavy javelin punching into a wooden shield: a solid thock with the shaft quivering'},
    {name:'rw_cen_miss',when:'A javelin that missed sticks in the floor by the wall',want:'an iron point striking stone and sticking: a short clink and a wooden rattle'},
    {name:'rw_cen_sword',when:'His short sword lands',want:'a short broad sword stabbing and cutting: a quick, close steel-on-leather chop'}],
  needs:['A Roman shield: the only free model that was rectangular was a police riot shield, which baked as a plain red slab, so he has none.','A true pilum (a long thin iron shank on a wooden shaft): the javelin is a plain pike model.'],
  weak:'The javelins are thin at fight size. No shield. He throws each javelin almost as soon as he has it (nine a fight, and nearly nine in ten hit), so after the first three his flank is usually bare, and the sword is seen less than before (two or three blows a fight).'};
REWORK.grenadier={
  idea:'',
  mech:'The rules are as they were: grenades are lobbed, bounce and roll, and blow when the fuse runs out or when they touch the rival. What changed is that it can be read: each grenade is a grenade with a fuse you can see burning down.',
  look:'The launcher is now one model picture of a drum-fed grenade launcher (the tube drawn in code is gone). Each grenade is a model picture of a hand grenade that turns as it rolls, with a small real flame at its fuse that grows as the fuse burns and flares in the last half second. The blast is the game\'s own fire.',
  sound:'',
  sounds:[
    {name:'rw_gren_launch',when:'The launcher fires a grenade',want:'a grenade launcher firing: a hollow thump, like a cork from a very big bottle'},
    {name:'rw_gren_bounce',when:'A grenade lands and bounces (its first bounce only)',want:'a small heavy iron ball dropped on a stone floor: one clink and a short roll'},
    {name:'rw_gren_boom',when:'A grenade blows',want:'a hand grenade exploding close by: a sharp crack with a short heavy boom, under a second'}],
  needs:[],
  weak:'The blast leaves the game\'s usual soot mark on the floor, as every explosion in the game does. Grenades still bounce where they will: about four in ten hurt nobody.'};
REWORK.soldier={
  idea:'',
  mech:'The drill is plainer. He fires his three bursts; then he brings the rifle up and fixes his bayonet, which takes over half a second and is the warning; then he runs at once, at twice his pace, straight along the way he is going, bouncing off walls, until the bayonet goes home or the run is spent; then he unfixes and reloads. Before, he carried the fixed bayonet for up to five seconds waiting for his rival to cross his path, so the charge often never came and the change was easy to miss.',
  look:'The same rifle and bayonet pictures, a little heavier. Fixing the bayonet is now a movement of its own: the rifle is drawn back, the blade runs out along the barrel and locks with a glint, and the rifle is thrust forward as he runs.',
  sound:'',
  sounds:[
    {name:'rw_sol_shot',when:'Each round he fires',want:'one shot from a bolt-action or semi-automatic army rifle: a sharp crack'},
    {name:'rw_sol_hit',when:'A round hits the rival',want:'a rifle bullet striking stone or armour: a short hard smack, no ricochet whine'},
    {name:'rw_sol_fix',when:'He fixes his bayonet',want:'a bayonet drawn from its scabbard and locked on to a rifle: a steel scrape ending in a firm click'},
    {name:'rw_sol_charge',when:'He starts his run',want:'boots breaking into a run on stone with kit rattling: about half a second (not a shout)'},
    {name:'rw_sol_stab',when:'The bayonet goes home',want:'a bayonet thrust landing: a short heavy stab, steel into something solid'},
    {name:'rw_sol_butt',when:'The bare rifle knocks the rival',want:'a wooden rifle stock knocking against a body: a dull wooden thump'},
    {name:'rw_sol_reload',when:'He unfixes and reloads',want:'a rifle magazine pushed home and the bolt worked: two quick metal clicks'}],
  needs:['A longer bayonet: the blade is the game\'s knife picture. The free bayonet model baked too dark to see.'],
  weak:'The rifle is small at fight size. The run goes where he was already going, not at his rival, so about four charges in ten hit nothing. Two charges in a fight.'};

// ---------- art ----------
// The fighter itself (a ball of painted stone and its emblem) is drawn by the game. What is here is what each class
// carries and leaves in the arena, and all of it is model pictures (art/weapons/rg9*-v3.webp, baked for this pack with
// tools/bake: the notes file lists each model, its author and its licence), small balls of the fighters' own stone,
// and the game's own film of real fire. Nothing is dotted, nothing trails behind a shot, no ring marks a range.
// Everything draws with g, the current context. Nothing here writes to a fighter or to the match, but for the rest()
// hooks, which the page calls only after a fight is decided.
let rg9ready=false;
function rg9setup(){
  if(rg9ready)return true;
  if(typeof ART==='undefined'||!ART||!ART.ok)return false;
  rg9ready=true;
  if(ART.register){
    ART.register('rg9pike',[377,46,330,198,8]);ART.register('rg9glove',[91,56,80,48,8]);ART.register('rg9fist',[91,56,80,48,8]);
    ART.register('rg9plane',[229,250,200,120,8]);ART.register('rg9cannon',[103,76,90,9,8]);ART.register('rg9nade',[64,40,56,33.6,8]);
    ART.register('rg9gladius',[194,64]);ART.register('rg9pilum',[194,26,170,17,8]);ART.register('rg9port',[46,46,40,24,8]);
    ART.register('rg9launcher',[194,102]);ART.register('round',[60,30,48,29.76,8]);
  }
  if(ART.use){
    ART.use('captain',['rg9pike']);ART.use('slapper',['rg9glove']);ART.use('robot',['rg9fist']);ART.use('galleon',['rg9cannon','rg9port']);
    ART.use('ace',['rg9plane','round']);ART.use('centurion',['rg9pilum','rg9gladius']);ART.use('grenadier',['rg9launcher','rg9nade']);ART.use('soldier',['rifle','knife']);
  }
  return true;
}
const RG9_TAU=6.2832,RG9_KX=.64,RG9_KY=.77;               // the way shadows fall (the lamp is top left)
const rg9now=()=>typeof NOW==='number'?NOW:0;
const rg9pic=name=>rg9setup()?ART.strip(name):null;
const rg9foe=(f,m)=>{const e=m&&m.f?m.f[1-f.i]:null;return e&&e.hp>0&&!e.gone?e:null};
// a picture placed anywhere: (x,y) is where the model's origin goes, len the arena length of one model unit, o as ART.drawAt takes it
function rg9at(name,x,y,an,len,o){const T=rg9pic(name);if(!T)return false;const a=g.globalAlpha;ART.drawAt(g,T,x,y,an,len,a,o);resetInk(a);return true}
// a held-weapon picture set into the ball's side: an = the way it points, len = how far it reaches past the rim
function rg9held(f,name,an,len){const T=rg9pic(name);if(!T)return false;const a=g.globalAlpha;ART.drawHeld(g,f.x,f.y,f.r,T,an,len,a,0);resetInk(a);return true}
// a small ball of the fighters' own painted stone
function rg9ball(key,col,x,y,r,floor){
  if(!rg9setup()||typeof PX!=='number')return false;
  try{const pic=ART.ball(key,col,ART.size(r*2*PX));if(!pic)return false;const a=g.globalAlpha;ART.drawBall(g,pic,x,y,r,a,false,floor!==false);resetInk(a);return true}catch(err){return false}
}
function rg9plain(x,y,r,col){g.fillStyle='#090b0d';g.beginPath();g.arc(x,y,r,0,RG9_TAU);g.fill();g.fillStyle=col;g.beginPath();g.arc(x,y,r*.84,0,RG9_TAU);g.fill()}
// What a class draws over both fighters (top) must not cover a name: this cuts the names out of what follows. Call inside save/restore.
function rg9names(m){
  g.beginPath();g.rect(-40,-80,AW+80,AW+160);
  for(const q of m.f){
    if(q.hp<=0||q.gone||!q.label)continue;
    const fs=Math.max(6.2,Math.min(8.6,q.r*.3)),hw=String(q.label).length*fs*.37+3,nx=Math.min(AW-hw,Math.max(hw,q.x)),ny=Math.max(fs*.75,q.y-q.r-fs*.95);
    g.moveTo(nx-hw,ny-fs*.7);g.lineTo(nx-hw,ny+fs*.7);g.lineTo(nx+hw,ny+fs*.7);g.lineTo(nx+hw,ny-fs*.7);g.closePath();
  }
  g.clip('evenodd');
}
// real fire (the film brawl-fx.js makes): a row of flames behind (x,y) along an, for a jet or a muzzle flash. L lists
// them as [how far behind, size, how burnt (0 just lit, 1 out)]; they flicker, each differently (seed).
function rg9fire(x,y,an,L,seed){
  if(typeof FX==='undefined'||!FX.flame)return false;
  const t=rg9now();let ok=false;
  g.save();g.translate(x,y);g.rotate(an);g.scale(1.55,1);
  for(let j=L.length-1;j>=0;j--){
    const fl=((t*2.6+j*.37+seed*.61)%1+1)%1;
    if(FX.flame(g,-L[j][0],0,L[j][1]*(.92+.16*fl),Math.max(0,Math.min(.92,L[j][2]+.08*fl)),j*1.3+Math.floor(t*9+j+seed)*2.1))ok=true;
  }
  g.restore();
  return ok;
}
// what each fighter has last been seen doing (a volley counted, say), so its drawing can answer once to each
const RG9_SEEN=typeof WeakMap!=='undefined'?new WeakMap():null;
function rg9fresh(f,v){if(!RG9_SEEN)return false;const was=RG9_SEEN.get(f);RG9_SEEN.set(f,v);return was!==undefined&&was!==v}
// Nobody: a class whose own things must keep moving after a fight is stepped by its own rules against this, so they
// fly on and nothing is hit or begun.
const RG9_NONE={gone:true,hp:0,max:1,x:-9999,y:-9999,vx:0,vy:0,kx:0,ky:0,r:0,i:-1,arms:[],stunT:0,slowT:0,speed:0};

// PIKEMAN: the pike, a model picture set into his side at the arm's angle. It is drawn at its own full size always:
// when the point is pressed back the whole pike slides back into the ball, and runs out again.
LOOKS.captain={
  under(){rg9setup()},
  arm(){},                                                 // drawn in over(), after the ball, like every held weapon
  over(f,m){
    const S=f.s;
    for(let k=0;k<f.arms.length&&k<S.l.length;k++){
      const A=f.arms[k];if(A.extra)continue;
      // the whole pike is a good deal longer than the arm: the rest of the shaft is inside the ball, and comes out as he thrusts
      const an=f.ang*A.rate+A.a,c=Math.cos(an),s=Math.sin(an),L=S.l[k],len=L+f.r*.1+RG9_THRUST+2,d0=f.r+A.l-len*.506;
      if(rg9at('rg9pike',f.x+c*d0,f.y+s*d0,an,len,{cut:f,lift:f.r*.5}))continue;
      g.strokeStyle='#8a6238';g.lineWidth=1.8;g.lineCap='butt';g.beginPath();g.moveTo(f.x+c*f.r,f.y+s*f.r);g.lineTo(f.x+c*(f.r+A.l),f.y+s*(f.r+A.l));g.stroke();      // no pictures (the tests)
    }
  },
  rest(f,m,won){                                           // the pike runs out to its full length again
    const S=f.s,A=f.arms[0];
    if(A&&!A.extra&&S.l){S.th=0;A.l=A.l>S.l[0]?Math.max(S.l[0],A.l-70*DT):Math.min(S.l[0],A.l+150*DT)}
  }};

// BOXER: two red gloves. A glove at his guard is set into the ball's side; a jab shoots it straight out; the right
// glove drawn back for the haymaker is carried round his side, a little bigger for being raised, and swung round.
function rg9gloves(f){
  const S=f.s,out=[];
  for(let k=0;k<2;k++){
    const P=rg9glove(f,k);let an=S.face+(k?.18:-.18),big=1;
    if(k===1&&S.hs){const u=Math.max(0,Math.min(1,(S.ga-RG9_GA)/(RG9_COCK-RG9_GA)));an=S.face+S.ga-1.15*u-(S.hs>=3?(1-u)*.5:0);big=1+.16*u}
    out.push([P[0],P[1],an,big]);
  }
  return out;
}
LOOKS.slapper={
  under(){rg9setup()},
  over(f,m){
    const S=f.s;if(!S.gl)return;
    const G=rg9gloves(f),t=rg9now();
    for(let k=0;k<2;k++){
      let x=G[k][0],y=G[k][1];
      if(k===1&&S.hs===2){x+=Math.sin(t*46)*.5;y+=Math.cos(t*39)*.5}      // held cocked: it quivers
      if(rg9at('rg9glove',x,y,G[k][2],25*G[k][3]*f.r/22,{cut:f,lift:f.r*.5}))continue;
      rg9plain(x,y,RG9_GLOVE,'#c9281f');
    }
  },
  // the gloves come back to his guard, which faces the way he is going; a haymaker that was loaded is let down
  rest(f,m,won){
    const S=f.s;if(!S.gl||!won||!(f.hp>0))return;
    if(S.hs===1||S.hs===2){S.hs=4;S.ht=0;S.a0=S.ga;S.d0=S.gd;S.hit=0}
    S.face+=rg9turn(rg9wrap(Math.atan2(f.vy,f.vx)-S.face)*8*DT,4*DT);S.hc=9;
    BEHAVE.slapper.tick(f,RG9_NONE,m,1);
  }};

// ROBOT: two steel fists, model pictures, set into the ball on either side of its front. A fist that is away leaves
// its socket: a dark hole in the ball's side with fire in it. In flight a fist rides a jet of real fire; one that
// missed is seen buried in the wall; coming home it has no jet.
function rg9socket(f,k,hot){
  const S=f.s,a=S.face+(k?RG9_FA:-RG9_FA),c=Math.cos(a),s=Math.sin(a),al=g.globalAlpha,x=f.x+c*(f.r-2.2),y=f.y+s*(f.r-2.2);
  g.save();g.beginPath();g.arc(f.x,f.y,f.r*.985,0,RG9_TAU);g.clip();
  g.translate(x,y);g.rotate(a);
  g.fillStyle='#0b0d10';g.beginPath();g.ellipse(0,0,5.4,8.4,0,0,RG9_TAU);g.fill();
  g.fillStyle='#2a1208';g.beginPath();g.ellipse(.7,0,4.2,7,0,0,RG9_TAU);g.fill();
  g.restore();
  if(hot){
    g.save();g.beginPath();g.arc(f.x,f.y,f.r*.985,0,RG9_TAU);g.clip();
    g.beginPath();g.ellipse(x,y,7.4,7.4,0,0,RG9_TAU);g.clip();
    rg9fire(x-c*1.5,y-s*1.5,a+3.1416,[[0,7,.3],[2,5.2,.42]],k*3.1);
    g.restore();
  }
  g.globalAlpha=al;
}
function rg9fistPic(f,q,k,o){
  const len=26*f.r/22;
  if(rg9at('rg9fist',q.x,q.y,q.an,len,Object.assign({lift:f.r*.5},o)))return;
  rg9plain(q.x,q.y,RG9_FIST*.8,'#9aa3ad');
}
LOOKS.robot={
  under(){rg9setup()},
  over(f,m){
    const S=f.s;if(!S.fi)return;
    for(let k=0;k<2;k++){
      const q=S.fi[k];
      if(q.st<=1)rg9fistPic(f,q,k,{cut:f});
      else rg9socket(f,k,true);
    }
  },
  top(f,m){                                                // fists in flight, over both fighters
    const S=f.s;if(!S.fi||!(S.fi[0].st>=2||S.fi[1].st>=2))return;
    g.save();rg9names(m);
    g.beginPath();g.rect(0,0,AW,AW);g.clip();                // (a fist buried in the wall is cut off at the wall)
    for(let k=0;k<2;k++){
      const q=S.fi[k];if(q.st<2)continue;
      if(q.st===2)rg9fire(q.x-Math.cos(q.an)*9,q.y-Math.sin(q.an)*9,q.an,[[2.5,9.5,.16],[7,8.5,.28],[11.5,7,.4],[15.5,5.5,.52],[19,4,.64]],k*2.3);
      rg9fistPic(f,q,k,{lift:6});
    }
    g.restore();
  },
  // its fists are its own and stay with it: a fist drawn back to fire is lowered, and one that was away comes home
  // to dock (the rules' own step, against nobody, so nothing is fired and nothing is hit). With no rival to square
  // up to it faces the way it goes.
  rest(f,m,won){
    const S=f.s;
    if(!won||!(f.hp>0)||!S.fi)return;
    S.face+=rg9turn(rg9wrap(f.aim-S.face)*8*DT,3.6*DT);
    for(const q of S.fi){if(q.st===1)q.t=0;q.ret=0}
    BEHAVE.robot.tick(f,RG9_NONE,m,1);
  }};

// GALLEON: with its ports shut it shows nothing but its emblem. For a broadside a row of wooden port lids is thrown
// up and out along the side that will fire and a row of iron guns is run out under them. A gun jumps back as it fires and real fire stands at its muzzle for a moment. Iron balls fly on.
function rg9guns(f,side,fn){
  const S=f.s,n=S.n||4,h=S.head||0;
  for(let k=0;k<n;k++){
    const o=k-(n-1)/2,act=side===S.side,pa=h+side*(1.5708-o*.3),an=h+side*(1.5708-(act?S.tr||0:0)-o*.06);
    fn(f.x+Math.cos(pa)*f.r,f.y+Math.sin(pa)*f.r,pa,an,k,act?S.po||0:0);
  }
}
const rg9recoil=age=>age<0||age>.6?0:age<.05?4.2*age/.05:4.2*(1-rg9ease((age-.05)/.55));
LOOKS.galleon={
  under(){rg9setup()},
  over(f,m){
    const S=f.s;if(!S.gf)return;
    const t=m?m.t:rg9now(),al=g.globalAlpha,sc=f.r/22;
    for(const side of [-1,1]){
      if(side===S.side&&S.po>.02)rg9guns(f,side,(x,y,pa,an,k,po)=>{      // the guns, run out
        const c=Math.cos(an),s=Math.sin(an),rc=rg9recoil(t-S.gf[k]),d=(-15+13*po-rc)*sc;
        rg9at('rg9cannon',x+c*d,y+s*d,an,25*sc,{cut:f,lift:f.r*.45});
      });
      if(side===S.side&&S.po>.02)rg9guns(f,side,(x,y,pa,an,k,po)=>{      // the lids: thrown up and out as the ports open, standing out flat over the guns
        const c=Math.cos(pa),s=Math.sin(pa),u=rg9ease(po),d=(-2.4+5.6*u)*sc,al2=g.globalAlpha;
        g.globalAlpha=al2*Math.min(1,po*4);
        if(!rg9at('rg9port',x+c*d,y+s*d,pa+1.5708,7*sc,{cut:f,lift:f.r*.5,wide:.3+.7*u,tint:'#c9a57a'})){g.fillStyle='#705147';g.beginPath();g.arc(x+c*d,y+s*d,2.4,0,RG9_TAU);g.fill()}
        g.globalAlpha=al2;
      });
    }
    rg9guns(f,S.side,(x,y,pa,an,k)=>{                       // fire at the muzzle of a gun that has just gone off
      const age=t-S.gf[k];if(age<0||age>.16)return;
      const c=Math.cos(an),s=Math.sin(an),u=age/.16;
      rg9fire(x+c*(12+3*u),y+s*(12+3*u),an+3.1416,[[3.5,10,.1+.5*u],[9,8,.26+.5*u],[14,6,.42+.45*u]],k*1.7);
    });
    resetInk(al);
    for(const q of S.b)if(!rg9ball('rg9shot','#3f444b',q.x,q.y,4.4))rg9plain(q.x,q.y,4.4,'#3f444b');
  },
  // the rest of a broadside is not fired and the ports are shut; the balls already in the air fly on out of the arena.
  // The match clock the guns are drawn by has stopped, so the moment each gun fired is moved back instead.
  rest(f,m,won){
    const S=f.s,B=S.b;if(!S.gf)return;
    S.st=0;S.t=9;S.po=Math.max(0,S.po-DT/.4);S.tr*=1-6*DT;
    if(!won||!(f.hp>0)){B.length=0;return}
    for(let i=B.length-1;i>=0;i--){const q=B[i];q.x+=q.vx*DT;q.y+=q.vy*DT;if(q.x<-8||q.x>AW+8||q.y<-8||q.y>AW+8)B.splice(i,1)}
    for(let k=0;k<S.gf.length;k++)S.gf[k]-=DT;
    S.head+=rg9turn(rg9wrap(Math.atan2(f.vy,f.vx)-S.head),12*DT);
  }};

// ACE: an aeroplane seen from above: a model picture of a propeller fighter under the ball, in the fighter's own
// colour, the ball where its cockpit is. It banks as it turns (S.om): the wings shorten as they tilt. Its rounds are
// the game's brass rounds; a white flash stands at each wing gun as it fires.
LOOKS.ace={
  under(){rg9setup()},
  back(f){
    const S=f.s,h=S.dh===undefined?Math.atan2(f.vy,f.vx):S.dh,col=f.col||FIGHTERS.ace.color,al=g.globalAlpha,t=rg9now(),sc=f.r/22;
    const roll=Math.max(-1,Math.min(1,(S.om||0)/4.6))*.7,hx=Math.cos(h),hy=Math.sin(h);
    const tint=typeof shade==='function'?shade(col,-.1):col;
    if(!rg9at('rg9plane',f.x-hx*3*sc,f.y-hy*3*sc,h,78*sc,{tint,wide:Math.cos(roll),lift:9})){
      g.fillStyle=tint;g.beginPath();g.ellipse(f.x,f.y,10*sc,(f.r+22)*Math.cos(roll),h,0,RG9_TAU);g.fill();      // no pictures (the tests): a plain wing
    }
    // the propeller, seen edge on: a blade swings out to its full length and back
    const nx=f.x+hx*37*sc,ny=f.y+hy*37*sc,pl=(1.5+8*Math.abs(Math.cos(t*33)))*sc;
    g.strokeStyle='#1b1e22';g.lineWidth=1.3;g.lineCap='butt';g.beginPath();g.moveTo(nx+hy*pl,ny-hx*pl);g.lineTo(nx-hy*pl,ny+hx*pl);g.stroke();
    g.globalAlpha=al;
  },
  over(f,m){
    const al=g.globalAlpha;
    for(const q of f.s.sh){
      const an=Math.atan2(q.vy,q.vx);
      if(rg9at('round',q.x,q.y,an,7.5,{lift:4,snap:true}))continue;
      g.fillStyle='#ffe9a8';g.beginPath();g.arc(q.x,q.y,1.4,0,RG9_TAU);g.fill();
    }
    g.globalAlpha=al;
  },
  amb(f,e,m,dt){
    if(m.over||f.gone||typeof FX==='undefined'||!FX.muzzle)return;
    const S=f.s;
    if(rg9fresh(f,S.left)&&S.ph===2){const h=S.head,c=Math.cos(h),s=Math.sin(h);for(const w of [-1,1])FX.muzzle(f.x+c*(f.r*.55+3)-s*w*(f.r+5),f.y+s*(f.r*.55+3)+c*w*(f.r+5),h,8)}
  },
  // It cannot stop flying: it goes on by its own rules, against nobody. So it levels out, banks away before each wall
  // and circles the floor; the rounds already fired fly on out of the arena; the rest of a burst is not fired.
  rest(f,m,won){
    const S=f.s;
    if(!won||!(f.hp>0)){S.sh.length=0;return}
    S.left=0;
    BEHAVE.ace.tick(f,RG9_NONE,m,1);
  }};

// CENTURION: pila and a short sword, all model pictures. The pila he has in hand lie along his flank, points towards
// his rival (so many of them, so many drawn); the one he is about to throw is drawn back first. One that has hit
// stands in the rival, its head sunk in; one that missed stands in the floor by the wall for a moment.
const RG9_PILUM=33;                                        // a pilum's length
function rg9pilum(tx,ty,an,o){                             // (tx,ty): its point
  return rg9at('rg9pilum',tx-Math.cos(an)*RG9_PILUM,ty-Math.sin(an)*RG9_PILUM,an,RG9_PILUM,Object.assign({wide:1.5},o));
}
LOOKS.centurion={
  under(f,m){
    if(!rg9setup())return;
    if(ART.HELD&&ART.HELD.centurion!=='rg9gladius')ART.HELD.centurion='rg9gladius';      // his arm is the short sword (the game draws it)
    const al=g.globalAlpha;
    for(const q of f.s.gnd||[]){                           // in the floor by the wall
      g.globalAlpha=al*Math.min(1,q.t/.3);
      const cx=Math.cos(q.an),cy=Math.sin(q.an);
      g.save();g.beginPath();g.rect(0,0,AW,AW);g.clip();
      rg9pilum(q.x+cx*5,q.y+cy*5,q.an,{lift:2.5});
      g.restore();
    }
    g.globalAlpha=al;
  },
  over(f,m){
    const S=f.s;if(!S.jav)return;
    for(const q of S.jav)if(!rg9pilum(q.x,q.y,q.an,{lift:7})){
      g.strokeStyle='#c9a877';g.lineWidth=1.4;g.beginPath();g.moveTo(q.x-Math.cos(q.an)*24,q.y-Math.sin(q.an)*24);g.lineTo(q.x,q.y);g.stroke();
    }
    if(f.gone)return;
    const a=f.aim,sx=Math.cos(a+1.5708),sy=Math.sin(a+1.5708),cx=Math.cos(a),cy=Math.sin(a),n=Math.min(S.n,6);
    for(let k=n-1;k>=0;k--){                               // those in hand, along his flank; the next to go is the outermost
      const out=f.r+2.4+k*2.5,back=k===n-1&&S.wu>0?11*rg9ease(1-S.wu/.3):0,fw=17-back-k*1.5;
      rg9pilum(f.x+sx*out+cx*fw,f.y+sy*out+cy*fw,a,{ball:f,lift:f.r*.4});
    }
  },
  top(f,m){
    const e=rg9foe(f,m);if(!e||!f.s.stuck||!f.s.stuck.length)return;
    g.save();rg9names(m);
    for(const q of f.s.stuck){
      const ex=e.x+q.ux*e.r,ey=e.y+q.uy*e.r,an=Math.atan2(q.dy,q.dx);
      if(!rg9pilum(ex+q.dx*7,ey+q.dy*7,an,{cut:e,lift:4})){
        g.strokeStyle='#c9a877';g.lineWidth=1.4;g.beginPath();g.moveTo(ex-q.dx*17,ey-q.dy*17);g.lineTo(ex,ey);g.stroke();
      }
    }
    g.restore();
  },
  // the pila standing in the rival go at once, and give back the pace each took: when the Centurion has lost, that
  // rival is the winner, and it would otherwise go on slowed for good. Pila in the air fly on out of the arena.
  rest(f,m,won){
    const S=f.s,e=m.f[1-f.i];if(!S.stuck)return;
    if(S.stuck.length){
      let back=0;for(const q of S.stuck)back+=q.slow;
      S.stuck.length=0;
      if(e&&e.hp>0&&back>0){e.speed+=back;const sp=Math.hypot(e.vx,e.vy);if(sp>1){e.vx*=e.speed/sp;e.vy*=e.speed/sp}}
    }
    S.wu=0;S.gnd.length=0;
    if(!won||!(f.hp>0)){S.jav.length=0;return}
    for(let i=S.jav.length-1;i>=0;i--){const q=S.jav[i];q.x+=q.vx*DT;q.y+=q.vy*DT;if(q.x<-32||q.x>AW+32||q.y<-32||q.y>AW+32)S.jav.splice(i,1)}
  }};

// GRENADIER: a drum-fed grenade launcher (a model picture, set into the ball like any held weapon and pointed at its
// rival; it jumps back as it fires), and its grenades: model pictures of a hand grenade that turn over as they roll,
// each with a small real flame at its fuse that grows as the fuse burns down and flares in its last half second. One
// in the air is drawn over the fighters, larger the higher it is, with its shadow left behind on the floor.
function rg9nade(q,x,y,size,o){
  const an=q.roll/6,c=Math.cos(an),s=Math.sin(an),left=RG9_FUSE-q.t,hot=left<.5?1.5+.5*Math.sin(q.t*40):1;
  if(!rg9at('rg9nade',x,y,an,14*size,o))rg9plain(x,y,5.4*size,'#7c8a52');
  if(typeof FX!=='undefined'&&FX.flame){
    const fl=((q.t*7.3)%1+1)%1;
    FX.flame(g,x+c*7.6*size,y+s*7.6*size,(2.2+1.6*q.t/RG9_FUSE)*hot*size*(.9+.2*fl),.22+.2*fl,q.t*9);
  }
}
LOOKS.grenadier={
  under(f,m){
    rg9setup();
    const al=g.globalAlpha;
    for(const q of f.s.g||[]){
      if(q.z>.5){                                           // in the air: only its shadow is on the floor
        g.globalAlpha=al*Math.max(.16,.42-q.z*.006);g.fillStyle='#000000';
        g.beginPath();g.ellipse(q.x+RG9_KX*(2+q.z*.5),q.y+RG9_KY*(2+q.z*.5),5,4,.6,0,RG9_TAU);g.fill();g.globalAlpha=al;
      }else rg9nade(q,q.x,q.y,1,{lift:2});
    }
  },
  over(f,m){
    const S=f.s,u=S.kick>0?1-S.kick/.22:1,kick=u<1?3.4*(u<.2?u/.2:1-(u-.2)/.8):0;      // it jumps back as it fires and runs out again
    if(!rg9held(f,'rg9launcher',f.aim,21-kick)&&typeof barrel==='function')barrel(f,f.aim,4,14,false);
  },
  top(f,m){
    let any=false;for(const q of f.s.g||[])if(q.z>.5)any=true;
    if(!any)return;
    g.save();rg9names(m);
    for(const q of f.s.g)if(q.z>.5)rg9nade(q,q.x,q.y-q.z*.5,1+q.z/75,{flat:true});
    g.restore();
  },
  // grenades already thrown roll on and go off when their fuses run out (two seconds at most), hurting nobody; no
  // more are thrown, and the launcher runs out again from its recoil
  rest(f,m,won){
    if(!f.s.g)return;
    if(won&&f.hp>0)BEHAVE.grenadier.tick(f,RG9_NONE,m,1);
    else f.s.g.length=0;
  }};

// SOLDIER: the rifle, set into the ball and pointing where the arm points. Its bayonet is seen being fixed: the rifle
// is drawn back a little, the blade slides out along the barrel until its point is the arm's tip, and the rifle is
// thrust out again as he runs. It slides back when the charge is over.
LOOKS.soldier={
  under(){rg9setup()},
  arm(){},
  over(f,m){
    const S=f.s;if(!S.l)return;
    for(let k=0;k<f.arms.length&&k<S.l.length;k++){
      const A=f.arms[k];if(A.extra)continue;
      const an=f.ang*A.rate+A.a,c=Math.cos(an),s=Math.sin(an),rl=S.l[k]*RG9_RIFLE,pull=S.pull||0;
      if(!rg9pic('rifle')){if(typeof barrel==='function')barrel(f,an,2.2,A.l,false);continue}
      if(S.out>0){                                          // the bayonet: its grip lies along the barrel, its point leads
        const full=S.l[k]-rl,len=full/.62,tip=f.r-2+(S.l[k]+2)*S.out-pull;
        rg9at('knife',f.x+c*(tip-len),f.y+s*(tip-len),an,len,{lift:f.r*.5,cut:f,wide:1.25});
      }
      rg9at('rifle',f.x+c*(f.r*.9-pull),f.y+s*(f.r*.9-pull),an,rl+f.r*.1,{cut:f,lift:f.r*.5,wide:1.2});
    }
  },
  // the drill is broken off: a burst in hand is not fired; a bayonet that was being fixed or run in is unfixed (it
  // slides back in under half a second), the charge's pace eases to a walk, and the rifle comes round to point the
  // way he is going
  rest(f,m,won){
    const S=f.s,A=f.arms[0];
    if(!won||!(f.hp>0)||!S.l)return;
    S.left=0;
    if(S.mode){
      S.mode=4;S.pull=Math.max(0,S.pull-32*DT);S.out=Math.max(0,S.out-DT/.45);
      if(S.out<=0&&S.pull<=0){S.mode=0;S.mag=3;S.burst=.35;S.t=0}
    }
    S.sp+=(1-S.sp)*Math.min(1,9*DT);
    if(A&&!A.extra){const cur=f.ang*A.rate+A.a;f.ang+=rg9turn(rg9wrap(f.aim-cur),1.3*f.spdMul*DT)/A.rate}
    rg9soldierArm(f);
  }};

// The two re-themed fighters' emblems: icons from game-icons.net (CC BY 3.0; made with tools/emblem.js).
if(typeof EMBLEMS!=='undefined'){
  EMBLEMS.captain={n:'pikeman',by:'delapouite',k:1,x:0,y:0,d:'m406 27.594l-23.625 76.187l-5.844 28.97l-52.25 47.844l-51.5-43.125l-23.405-4.095c8.217-14.33 14.685-32.77 16.406-49.594c10.02-2.28 20.516-5.426 31.69-9.81l-36.283-16.564c-1.964-7.07-16.546-28.484-31.406-27.28h-.03c-18.2 4.6-25.82 25.298-28.72 40.718L176.5 90.53c7.87-.307 15.58-.415 23.344-.53c.66 14.1 4.4 27.847 9.97 36.375l-35.158-6.125L106 195.906l77.344 55.875l1.625 16.845l-34.19 215.75h38.376l38.313-169.25l47.874 169.25h37.47l-3.564-16.406l17.094 16.405l63.062-322.53c5.01-4.54 9.265-8.483 12.094-11.314c.177-10.537-2.537-18.942-5.094-24.5l1.125-5.686l8.47-92.75zm-223.156 125.78l.344 64.095l-31.5-23.75zm88.03 21.25l50.876 45.94s22.993-19.458 44.875-38.533l-57.438 285.564l-42.812-197.53l4.5-95.44z'};      // Pikeman: "pikeman" by Delapouite
  EMBLEMS.slapper={n:'boxing-glove',by:'lorc',k:1.026,x:-0.004,y:-0.058,d:'M141.977 56.943q-.952.005-1.905.053c-2.903.145-5.805.58-8.7 1.326c-28.33 7.294-56.425 29.248-77.058 57.844c-20.632 28.596-33.67 63.593-33.554 95.455c.06 16.533 6.94 27.84 18.886 36.927c7.29 5.544 16.59 9.97 27.032 13.23c-1.023-14.32-.482-29.776 3.957-42.71l16.844 5.783c-15.886 57.862 18.713 102.134 69.65 142.007c-2.305-28.866 2.355-59.986 15.7-91.345c-1.265-7.76-1.14-16.392.57-25.664c4.65-25.21 20.01-56.115 49.88-93.414l14.59 11.68c-28.65 35.777-42.302 64.575-46.09 85.122c-3.79 20.548 1.342 31.848 10.048 38.176s23.24 8.047 40.315 2.526c17.073-5.522 36.13-18.136 52.42-38.405c40.154-49.957 56.8-91.026 58.064-120.484c1.265-29.46-11.115-47.414-32.752-56.937C276.602 59.067 191.21 80.82 119.7 162.938l-14.095-12.272c26.81-30.786 55.632-54.11 84.143-70.29c-15.18-14.578-31.464-23.538-47.77-23.433zm230.76 85.89c-.65-.005-1.303.005-1.956.01c-3.553 34.283-22.66 75.888-61.65 124.397c-18.358 22.844-40.163 37.666-61.237 44.48c-21.075 6.816-41.974 5.77-57.053-5.19a42 42 0 0 1-7.387-6.887c-20.753 63.805-2.12 122.793 34.906 158.587c25.613 24.76 60.005 38.354 97.472 34.727s78.5-24.527 116.943-70.998c84.462-102.102 71.214-199.61 19.823-247.646c-21.08-19.702-48.703-31.302-79.862-31.482z'};      // Boxer: "boxing-glove" by Lorc
}
