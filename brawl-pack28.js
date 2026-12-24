// Rework pack 28 (builder g8). Loaded only by rework.html (after the game's own files) and by the lab when it is named
// (--with brawl-pack28.js). It reworks seven fighters of brawl-pack12.js under their own keys; the game's rows,
// behaviour and drawing are left as they are (every assignment below is a NEW object). Marks are the owner's, then the
// friend's, for idea / look / sound / mechanics.
//   execut      Executioner  7/3/3/2 (7/6/7/5)  mechanics and look reworked: no "under 40%" rule; the axe is heaved up
//                            overhead and brought down in one chop; a chop that misses is stuck in the floor a moment.
//   duelist     Musketeer    5/5/3/3 (6/7/7/4)  re-themed (was the Duelist): no standing on guard; a rapier that never
//                            stops thrusting, and a flintlock pistol drawn every few seconds for one heavy shot.
//   darklord    Dark Lord    8/3/6/5 (7/7/7/7)  look reworked: the arm is an iron gauntlet on a chain; the hold is a moment.
//   lasher      Lasher       5/4/6/5 (6/5/7/6)  look reworked (a stout plaited bullwhip), the crack no longer throws
//                            the rival across the arena.
//   blademaster Blademaster  5/5/5/5 (7/7/7/7)  polished: bigger swords, strictly one out at a time, in order, with an
//                            aim before each flight.
//   fatman      Fat Man      5/5/2/5 (6/6/6/7)  polished: pies are lobbed and land; one sound each for landing, eating,
//                            the belly, a squashed pie.
//   assassin    Assassin     8/7/5/6 (8/7/8/6)  sounds only (one per stab, deeper with every dagger in); idea, look and
//                            rule untouched (three gentler knock-out rules were tried and measured: no better).
// Every top-level name here starts with rg8 or RG8.
if(typeof REWORK==='undefined')var REWORK={};
// ---------- simulation ----------
const RG8_PI=3.141592653589793,RG8_2PI=6.283185307179586;
// the short way round from angle b to angle a (-pi to pi)
const rg8ad=(a,b)=>{let d=(a-b)%RG8_2PI;if(d>RG8_PI)d-=RG8_2PI;else if(d<-RG8_PI)d+=RG8_2PI;return d};
const rg8clamp=(v,r)=>Math.min(AW-r,Math.max(r,v));
const rg8smooth=k=>{k=k<0?0:k>1?1:k;return k*k*(3-2*k)};
// a sound moment: its name, how loud (0 to 1.5), how fast it is played, and where (the fighter itself if no place is given)
const rg8snd=(m,f,n,v,r,p)=>{p=p||f;m.events.push({k:'snd',n,x:p.x,y:p.y,i:f.i,v:v===undefined?.8:v,r:r||1})};
// An angle kept in a fighter's own state (S[ak]) eased toward `to`: its turning speed (S[wk]) is itself eased, so
// nothing a fighter holds is in one place on one step and somewhere else on the next. gain = how eagerly, top = the
// fastest, acc = how quickly the turning speed may change.
function rg8ease(S,ak,wk,to,gain,top,acc,slow){
  const want=Math.max(-top,Math.min(top,rg8ad(to,S[ak])*gain));
  S[wk]+=Math.max(-acc*DT,Math.min(acc*DT,want-S[wk]));
  S[ak]+=S[wk]*(slow?.6:1)*DT;
}
// the same for a held weapon that is one of the fighter's arms (f.ang, with f.spin set to 0 so the game turns nothing)
function rg8turn(f,to,gain,top,acc){
  const S=f.s,want=Math.max(-top,Math.min(top,rg8ad(to,f.ang)*gain));
  S.w+=Math.max(-acc*DT,Math.min(acc*DT,want-S.w));
  f.ang+=S.w*(f.slowT>0?.6:1)*DT;
}
// where a fighter will be in t seconds if nothing else happens to it: its own pace, what is left of a push, off the walls
function rg8where(b,t,go){
  const s=(b.stunT>0?0:b.slowT>0?.6:1)*t*(go===undefined?1:go),kt=Math.min(t,.24)*.6;
  let x=b.x+b.vx*s+b.kx*kt,y=b.y+b.vy*s+b.ky*kt;
  const lo=b.r,hi=AW-b.r;
  if(x<lo)x=2*lo-x;else if(x>hi)x=2*hi-x;
  if(y<lo)y=2*lo-y;else if(y>hi)y=2*hi-y;
  return [rg8clamp(x,b.r),rg8clamp(y,b.r)];
}
// A rival that was thrown (S.slam is the time it still has to reach a wall): the moment it is carried into one it takes
// k times the class's damage more, as a blow of the thrower's (S.src says which blow, for its sound). Being thrown along
// a wall, or away from the one it stands at, is not a slam: its kick the step before (S.pkx, pky) must point into the wall.
function rg8slam(f,e,m,rage,k,src,snd){
  const S=f.s;
  if(!(S.slam>0))return;
  S.slam-=DT;
  const px=S.pkx,py=S.pky;
  S.pkx=e.kx;S.pky=e.ky;
  if(e.gone||!(e.hp>0))return;
  const L=e.x<=e.r+1.5&&px<-60,R=e.x>=AW-e.r-1.5&&px>60,T=e.y<=e.r+1.5&&py<-60,B=e.y>=AW-e.r-1.5&&py>60;
  if(!(L||R||T||B))return;
  S.slam=0;
  const wx=L?0:R?AW:e.x,wy=L||R?e.y:T?0:AW;
  m.events.push({k:'fx',n:'shards',x:wx,y:wy,num:9,col:'#9a968c',dir:datan2(e.y-wy,e.x-wx),spread:2.2,lo:60,hi:190,i:f.i});
  m.events.push({k:'fx',n:'flash',x:wx,y:wy,r:16,i:f.i});
  m.events.push({k:'fx',n:'shake',r:4});
  rg8snd(m,f,snd,1,1,e);
  S.src=src;m.hurt(e,FIGHTERS[f.key].dmg*k*f.dmgMul*rage,f);S.src=0;
}

// ===== Executioner =====
// The owner marked the old rule 2: "a rival under 40% of its health is condemned, and dies to the next chop" is a hidden
// number. It is gone. What is left is the axe, and the axe is the whole fighter: it is carried trailing behind (away
// from the rival), HEAVED UP over its head when the rival is coming within reach (half a second: it is seen coming),
// held there a moment if the rival is not yet under it, and brought down along the line to the rival in one chop.
// If the rival is under the axe when it comes down, that is the hit: one enormous blow that throws the rival back.
// If it is not, the axe bites the floor and STAYS there: the Executioner is held by its own stuck axe for most of a
// second (anyone can hit it), then wrenches it free. A blow that moves the Executioner tears the axe out early.
// The axe is not an arm of the game's: it is over the fighters' heads for most of its swing, so it blocks nothing and
// clashes with nothing. Its place is two numbers in the fighter's state: S.ca, the way the chop goes (eased toward the
// rival, never jumped), and S.phi, how far it is from lying on the floor in front (0) through straight up (pi/2) to
// trailing on the floor behind (pi). The art draws exactly that.
// S.ph: 0 carried, 1 being raised, 2 held high, 3 coming down, 4 stuck in the floor, 5 lifted back to the shoulder,
// 6 resting a moment on the rival it has just struck.
const RG8_EX={L:46,carry:3,top:2.2,raise:.55,hold:.8,fall:.15,stuck:1,back:.55,rest:1.3};
FIGHTERS.execut={...FIGHTERS.execut,hp:100,speed:150,spin:3,dmg:40.65,long:0.045,long3:0.067,cd:.65,arms:[],
  desc:'Heaves a great axe up over its head and brings it down in one enormous chop. A chop that misses bites into the floor and holds it there for a moment.',
  sig:['Sharp edge','A heavier chop, and the axe comes out of the floor sooner'],sfx:{hit:'rw_ex_chop',shot:''}};
BEHAVE.execut={
  init(f){const S=f.s;S.ph=0;S.pt=0;S.ca=f.i?RG8_PI:0;S.cw=0;S.phi=RG8_EX.carry;S.p0=0;S.ct=.6;S.go=1;S.sx=0;S.sy=0;S.bx=0;S.by=0;S.scar=[];S.hx=0;S.hy=0;S.n=0;S.miss=0},
  fast:f=>f.s.go,
  tick(f,e,m,rage){
    const D=FIGHTERS.execut,S=f.s,X=RG8_EX,L=X.L,there=!e.gone&&e.hp>0&&!f.gone,up=1+.2*f.sig,slow=f.slowT>0;
    for(let i=S.scar.length-1;i>=0;i--)if((S.scar[i].t+=DT)>7)S.scar.splice(i,1);
    if(S.ct>0)S.ct-=DT;
    S.go+=Math.max(-DT/.08,Math.min(DT/.3,(S.ph===4?0:1)-S.go));       // a stuck axe holds its body; let go, it gets under way again
    if(S.ph===0){
      S.phi+=Math.max(-DT*4,Math.min(DT*4,X.carry-S.phi));
      if(!there){S.cw*=.9;return}
      rg8ease(S,'ca','cw',f.aim,6,5,40,slow);
      if(S.ct<=0){
        const T=X.raise+X.fall,pe=rg8where(e,T),pf=rg8where(f,T);     // will it be within the axe's reach by the time the axe is up and down?
        if(dhyp(pe[0]-pf[0],pe[1]-pf[1])<f.r+L+e.r*.5+8){S.ph=1;S.pt=0;rg8snd(m,f,'rw_ex_heave',.8,1)}
      }
    }else if(S.ph===1||S.ph===2){
      if(!there){S.ph=5;S.pt=0;S.p0=S.phi;return}
      const T=((S.ph===1?X.raise-S.pt:0)+X.fall)*.6,pe=rg8where(e,T),pf=rg8where(f,T);
      rg8ease(S,'ca','cw',datan2(pe[1]-pf[1],pe[0]-pf[0]),9,3.4,40,slow);      // it goes on turning to face its rival, slowly: a rival crossing fast gets by
      if(S.ph===1){
        S.pt+=DT*(slow?.6:1);
        const k=Math.min(1,S.pt/X.raise);
        S.phi=X.carry+(X.top-X.carry)*rg8smooth(k);
        if(k>=1){S.ph=2;S.pt=X.hold}
      }
      if(S.ph===2){
        // is the rival where the axe will land? (where it will be when the axe is half way down)
        const q=rg8where(e,X.fall*.5),c=dcos(S.ca),s=dsin(S.ca),rx=q[0]-f.x,ry=q[1]-f.y,along=rx*c+ry*s,lat=Math.abs(rx*s-ry*c);
        if(along>f.r*.4&&along<f.r+L+e.r*.3&&lat<e.r*.7){S.ph=3;S.pt=0}
        else if((S.pt-=DT)<=0){S.ph=5;S.pt=0;S.p0=S.phi;S.ct=.5}      // nobody came under it: it is lowered again
      }
    }else if(S.ph===3){
      S.pt+=DT;
      const k=Math.min(1,S.pt/X.fall),c=dcos(S.ca),s=dsin(S.ca);
      let phi=X.top*(1-k*k);                                   // it falls faster and faster
      if(there){
        // the rival under the axe: the axe stops on it, at the height of its ball there
        const rx=e.x-f.x,ry=e.y-f.y,along=rx*c+ry*s,lat=Math.abs(rx*s-ry*c);
        if(lat<e.r+5&&along>0&&along<f.r+L+e.r*.25){
          const R=e.r*.85,t=Math.max(R+.5,along-f.r*.4),top=datan2(R,Math.sqrt(t*t-R*R));
          if(phi<=top){
            S.phi=top;S.ph=6;S.pt=.13;S.n++;
            S.hx=e.x-c*e.r*.5;S.hy=e.y-s*e.r*.5;
            m.events.push({k:'fx',n:'flash',x:S.hx,y:S.hy,r:26,i:f.i});
            m.events.push({k:'fx',n:'shake',r:6});
            m.hurt(e,D.dmg*up*f.dmgMul*rage,f);
            m.knock(e,f,1.4);
            if(!(e.hp>0)&&!(e.revives>0))m.events.push({k:'text',x:e.x,y:e.y-e.r,txt:'Executed',col:'#ff6a5a',big:true,i:f.i});
            return;
          }
        }
      }
      S.phi=phi;
      if(k>=1){                                                // nobody under it: the blade is in the floor
        S.phi=-.09;S.ph=4;S.pt=(X.stuck-.18*f.sig)/f.spdMul;S.miss++;
        S.sx=rg8clamp(f.x+c*(f.r+L*.78),2);S.sy=rg8clamp(f.y+s*(f.r+L*.78),2);S.bx=f.x;S.by=f.y;
        S.scar.push({x:S.sx,y:S.sy,a:S.ca,t:0});if(S.scar.length>5)S.scar.shift();
        m.events.push({k:'fx',n:'shards',x:S.sx,y:S.sy,num:9,col:'#9a968c',dir:S.ca,spread:2.6,lo:50,hi:170,life:.4,i:f.i});
        m.events.push({k:'fx',n:'sparks',x:S.sx,y:S.sy,num:6,col:'#ffffff',lo:80,hi:220,life:.2,i:f.i});
        m.events.push({k:'fx',n:'shake',r:3.5});
        rg8snd(m,f,'rw_ex_floor',1,1,{x:S.sx,y:S.sy});
      }
    }else if(S.ph===4){
      S.pt-=DT;
      if(S.go>0){S.bx=f.x;S.by=f.y}                            // (still coming to a stop)
      if(S.pt<=0||dhyp(f.x-S.bx,f.y-S.by)>4){                  // wrenched free, or torn out by a blow that moved its owner
        S.ph=5;S.pt=0;S.p0=0;S.phi=0;S.ct=Math.max(S.ct,.25);
        m.events.push({k:'fx',n:'shards',x:S.sx,y:S.sy,num:4,col:'#9a968c',lo:30,hi:100,life:.35,i:f.i});
        rg8snd(m,f,'rw_ex_free',.7,1,{x:S.sx,y:S.sy});
      }else S.ca=datan2(S.sy-f.y,S.sx-f.x);
    }else if(S.ph===6){
      if((S.pt-=DT)<=0){S.ph=5;S.pt=0;S.p0=S.phi}
    }else{
      const dur=X.back*(.35+.65*Math.abs(X.carry-S.p0)/X.carry);
      S.pt+=DT*(slow?.6:1);
      const k=Math.min(1,S.pt/dur);
      S.phi=S.p0+(X.carry-S.p0)*rg8smooth(k);
      if(there)rg8ease(S,'ca','cw',f.aim,5,3,30,slow);
      if(k>=1){S.ph=0;S.ct=Math.max(S.ct,X.rest/f.spdMul)}
    }
  }};
REWORK.execut={
  idea:'',
  mech:'The "under 40%" rule is gone: nothing is hidden any more. It carries a great axe behind it, heaves it up over its head when its rival comes near (you see it coming for half a second) and brings it down in one enormous chop that throws the rival back. If the rival has got out from under it, the axe bites into the floor and sticks: the Executioner is held there by its own axe for most of a second, then wrenches it free. A blow that knocks it away tears the axe out early. Its upgrade makes the chop heavier and frees the axe sooner.',
  look:'',
  sound:'Four moments, each a new sound to choose: the heave, the chop landing, the axe biting the floor, the axe wrenched free. The chop should be the heaviest sound in the game.',
  sounds:[
    {name:'rw_ex_heave',when:'It heaves the axe up over its head',want:'a heavy tool swung up: a low whoosh of something big and iron-headed with a creak of leather, about half a second, rising'},
    {name:'rw_ex_chop',when:'The chop lands on its rival',want:'one very heavy butcher\'s-block chop: a big axe biting deep into something solid, a thick thud with a short steel ring; the heaviest sound in the game'},
    {name:'rw_ex_floor',when:'The chop misses and the axe bites into the stone floor',want:'a heavy iron blade striking flagstone: a hard clank-crack with grit, short, no ringing tail'},
    {name:'rw_ex_free',when:'It wrenches the stuck axe out of the floor',want:'iron dragged out of cracked stone: a short gritty scrape and a small clink as it comes free'}],
  needs:["An axe modelled to be seen from above as it is raised (now the side-view picture is drawn shorter while it is up). It would replace the squashed look of the raised axe; the hood is the emblem, no hood model was added."],
  weak:'It does nothing between chops: a rival that never comes within the axe\'s reach (a shooter that keeps away) is only chopped when the bouncing brings them together, and the average longest wait between two chops is about 7 seconds. About a quarter of chops miss. Raised, the axe is drawn squashed (a side view made shorter): it reads as lifted mostly by its shadow parting from it. Loses badly to the Star Knight and the Blacksmith.'
};

// ===== Musketeer (was the Duelist) =====
// The owner marked the Duelist's mechanic 3: it stood on guard and waited for its rival to strike ("waiting" is on the
// list of things marked low). The Musketeer waits for nothing.
// 1. The rapier. It is held ON GUARD, a little to one side of the line to its rival (turned by an eased turning speed,
//    as the Assassin's dagger is), and it never stops THRUSTING: laid onto the line, out fast, a beat at full stretch,
//    drawn back, on guard again, about three thrusts in two seconds. The arm's own length is what moves (the art
//    slides the whole sword out of the ball by as much). The point is solid: it stops on the rival's surface, and a
//    thrust that gets there is the hit, with a small push. (On guard it is off the line, so it is not a wall that
//    every shot and every swing meets: at first it pointed straight at its rival all fight long and no plain shot
//    ever reached it.)
//    (The edge still cuts, lightly, whatever runs onto it sideways: that is the game's own strike with the arm's
//    damage, as is a clash of blades.)
// 2. The pistol. Every few seconds, with its rival at a distance, it DRAWS a flintlock (a quarter of a second, seen),
//    levels it at where the rival is going (the barrel is turned the same eased way, about half a second), fires ONE
//    ball that flies fast and hits hard, and puts the pistol away. The ball is one of the game's own shots: a weapon or
//    a minion in the way stops it, a Star Knight sends it back.
//    It is held in the other hand: at the Musketeer's side, a quarter turn round from the sword's (X.hand), barrel
//    toward the rival, so sword and pistol are never drawn one over the other.
// S.tp: where the thrust is in its beat (0 to 1). S.gp: 0 the pistol is away, 1 being drawn, 2 levelled, 3 fired
// (held a moment in its recoil), 4 being put away. S.gk: how far out it is (0 to 1). S.ga: the way it points.
const RG8_MU={period:.7,guard:.72,lunge:1.3,off:.5,hand:.8,reach:1,gun:26,far:44,draw:.25,aim:.5,after:.3,away:.3,speed:520,ball:3,every:4.2};
// how far out the thrust is (0 drawn back on guard, 1 at full stretch) at point u of its beat
function rg8thrust(u){
  if(u<.1)return 0;                                        // being laid onto the line
  if(u<.25){const k=(u-.1)/.15;return 1-(1-k)*(1-k)}
  if(u<.38)return 1;
  if(u<.68)return 1-rg8smooth((u-.38)/.3);
  return 0;
}
FIGHTERS.duelist={...FIGHTERS.duelist,name:'Musketeer',color:'#3d63b8',hp:100,speed:175,spin:5.2,dmg:5.69,long:0.04,long3:0.039,cd:.4,arms:[{a:0,l:32}],
  desc:'A rapier that never stops thrusting, and every few seconds a flintlock pistol drawn for one heavy shot.',
  sig:['Marksman','The pistol comes out sooner and its ball hits harder'],sfx:{hit:'',shot:'rw_mu_shot'}};
BEHAVE.duelist={
  init(f){const S=f.s;S.w=0;S.sp=0;S.l=null;S.tp=.7;S.th=0;S.hit=0;S.src=0;S.gt=1.6;S.gp=0;S.gk=0;S.ga=f.i?RG8_PI:0;S.gw=0;S.pt=0;S.gf=9;S.ball=null;S.wait=0;S.shots=0;S.stabs=0},
  tick(f,e,m,rage){
    const D=FIGHTERS.duelist,S=f.s,X=RG8_MU,there=!e.gone&&e.hp>0&&!f.gone,slow=f.slowT>0;
    if(!S.l){S.l=f.arms.map(A=>A.l);S.sp=f.spin;S.w=f.spin*f.spdMul*f.dir;f.spin=0}      // the rapier is held from here on
    // the rapier: pointed at the rival, thrusting
    S.tp+=DT*f.spdMul*(slow?.6:1)/X.period;
    if(S.tp>=1){S.tp-=1;S.hit=0}
    S.th=rg8thrust(S.tp);
    if(there)rg8turn(f,f.aim-(S.tp<.45?0:X.off),13,11,110);else rg8turn(f,f.ang,4,4,40);
    const out=S.tp>=.1&&S.tp<.38;                            // going out, or at full stretch
    for(let i=0;i<f.arms.length;i++){
      const A=f.arms[i];
      if(A.extra||S.l[i]===undefined)continue;
      let want=S.l[i]*(X.guard+(X.lunge-X.guard)*S.th),on=false;
      if(there){
        // the point stops on the rival's surface
        const an=f.ang*A.rate+A.a,c=dcos(an),s=dsin(an),rx=e.x-f.x,ry=e.y-f.y,along=rx*c+ry*s,lat=rx*s-ry*c,R=e.r+3.5;
        if(along>0&&lat*lat<R*R){
          const most=along-Math.sqrt(R*R-lat*lat)-f.r;
          if(want>most){
            want=Math.max(1,most);on=true;
            if(out&&!S.hit&&f.cd<=0&&!(f.stunT>0)){
              S.hit=1;S.stabs++;f.cd=D.cd/f.spdMul;
              S.src=1;m.hurt(e,D.dmg*f.dmgMul*rage,f);S.src=0;
              m.shove(e,c,s,KICK*.4);m.shove(f,-c,-s,KICK*.15);
            }
          }
        }
      }
      A.l=want;
    }
    // the pistol
    if(S.gf<9)S.gf+=DT;
    if(S.ball&&m.bullets.indexOf(S.ball)<0)S.ball=null;
    if(S.gp===0){
      if(S.gt>0)S.gt-=DT;
      else if(there){
        S.wait+=DT;
        if(gap(e,f)>f.r+e.r+X.far||S.wait>2){S.gp=1;S.wait=0;S.ga=f.aim+.7;S.gw=0;rg8snd(m,f,'rw_mu_draw',.7,1)}       // drawn at its side, already half turned to its rival
      }
    }else{
      // where the rival will be when the ball gets there
      const hx=f.x+dcos(S.ga+X.hand)*f.r*X.reach,hy=f.y+dsin(S.ga+X.hand)*f.r*X.reach;      // the hand that holds it
      let to=S.ga;
      if(there){const d=dhyp(e.x-hx,e.y-hy),q=rg8where(e,Math.max(0,d-X.gun-e.r)/X.speed);to=datan2(q[1]-hy,q[0]-hx)}
      if(S.gp<3)rg8ease(S,'ga','gw',to,12,9,90,slow);else S.gw*=.8;
      if(S.gp===1){S.gk=Math.min(1,S.gk+DT/X.draw);if(S.gk>=1){S.gp=2;S.pt=X.aim/f.spdMul}}
      else if(S.gp===2){
        S.pt-=DT;
        if(!there){if(S.pt<-.6){S.gp=4}}
        else if(S.pt<=0&&(Math.abs(rg8ad(to,S.ga))<.1||S.pt<-.5)){
          const c=dcos(S.ga),s=dsin(S.ga),x=hx+c*X.gun,y=hy+s*X.gun,q={x,y,vx:c*X.speed,vy:s*X.speed,own:f.i,d:D.dmg*X.ball*(1+.25*f.sig),heavy:1};
          m.bullets.push(q);S.ball=q;S.shots++;
          for(const h of f.uh)if(h[0].shot)h[0].shot(f,q,m,h[1]);
          m.events.push({k:'shot',x,y,i:f.i});
          m.shove(f,-c,-s,KICK*.22);                         // its kick
          S.gp=3;S.pt=X.after;S.gf=0;
        }
      }else if(S.gp===3){if((S.pt-=DT)<=0)S.gp=4}
      else{S.gk=Math.max(0,S.gk-DT/X.away);if(S.gk<=0){S.gp=0;S.gt=(X.every-.7*f.sig)/f.spdMul}}
    }
  },
  dealt(f,v,dmg,m){
    const S=f.s,q=S.ball;
    if(!S.src&&q&&q.own===f.i&&dhyp(q.x-v.x,q.y-v.y)<v.r+12){      // its ball has struck
      const sp=dhyp(q.vx,q.vy)||1;
      S.ball=null;
      m.shove(v,q.vx/sp,q.vy/sp,KICK*.9);
      m.events.push({k:'fx',n:'shake',r:3});
      rg8snd(m,f,'rw_mu_ball',1,1,v);
      return;
    }
    rg8snd(m,f,'rw_mu_stab',.5+Math.min(.5,dmg/40),1,v);
  }};
REWORK.duelist={
  idea:'The Duelist is now a Musketeer: rapier in one hand, flintlock pistol in the other, a new emblem and a royal blue.',
  mech:'It no longer stands on guard and waits to be hit, and there is no parry. Its rapier is held on guard and never stops thrusting at its rival: every thrust that reaches is a hit. Every few seconds, with its rival at a distance, it draws a flintlock pistol, levels it for half a second and fires one ball that flies fast and hits hard, then puts the pistol away. A weapon in the way stops the ball. Its upgrade brings the pistol out sooner and makes the ball hit harder.',
  look:'',
  sound:'Four moments, each a new sound to choose: a thrust landing, the pistol drawn, the shot, the ball striking.',
  sounds:[
    {name:'rw_mu_stab',when:'A thrust of the rapier lands',want:'a thin sword point driven in: a quick, tight stab with a little steel in it, very short, lighter than a sword slash'},
    {name:'rw_mu_draw',when:'It draws the pistol',want:'a flintlock pistol pulled from a leather belt and cocked: a soft drag, then one firm metal click'},
    {name:'rw_mu_shot',when:'The pistol fires',want:'one black-powder pistol shot: a flat, loud crack-boom with the hiss of the pan, recorded, not a modern gun'},
    {name:'rw_mu_ball',when:'The ball hits its rival',want:'a lead ball smacking into something heavy: a dull hard thwack, short'}],
  needs:[],
  weak:'A thrust is a small hit (about 6): the pistol does most of the work (about 17 a ball, nine in ten hit). The rapier is slim and half hidden on guard, so at phone size the pistol reads better than the sword. Loses badly to fighters that hurt without coming near (Tesla, Lighthouse); a plain shooter is easy for it because its blade stops shots whenever it is on the line.'
};

// ===== Dark Lord =====
// Idea 8 (left), look 3 (reworked, in the drawing half), mechanics 5 (polished). The owner marks "holding the rival
// helpless" low, and until now the Dark Lord held its rival frozen for almost a second, squeezing it three times.
// Now the hold is a moment. What reaches across the arena is a real thing: an IRON GAUNTLET ON A CHAIN. Every few
// seconds, with its rival at a distance, the Dark Lord throws it in a straight line at where the rival is going. It
// does not follow its rival: a rival that turns away is missed, and the gauntlet rings off the wall and is hauled
// back. If it gets there it clamps shut on the rival (one crush, a third of a second), and the chain is hauled in a
// little and then whipped out: the rival is hurled away from the Dark Lord, and a wall in its path hurts it again.
// Its sword of light is as it was (the Star Knight's, in red: the owner marked that sword's look 8 or more).
// S.ph: 0 nothing out, 1 the gauntlet is flying, 2 it has its rival, 3 it is being hauled back.
const RG8_DL={speed:330,back:820,hold:.3,every:5,crush:.5,wall:1};
FIGHTERS.darklord={...FIGHTERS.darklord,dmg:15.11,long:0.022,long3:0.029,
  desc:'Throws an iron gauntlet on a chain across the arena. If it catches its rival it crushes it, then hurls it at the wall.',
  sig:['Iron grip','Throws the gauntlet more often and hurls harder'],sfx:{hit:'',shot:''}};
// one step of the gauntlet being hauled back in (the rules', and the art's when a fight has ended)
function rg8haul(f){
  const S=f.s,dx=f.x-S.ax,dy=f.y-S.ay,d=dhyp(dx,dy)||1,sp=RG8_DL.back*DT;
  if(d<=f.r+sp){S.ph=0;S.ax=f.x;S.ay=f.y}else{S.ax+=dx/d*sp;S.ay+=dy/d*sp}
}
BEHAVE.darklord={
  init(f){const S=f.s;S.t=2.4;S.hold=0;S.slam=0;S.pkx=0;S.pky=0;S.src=0;S.ph=0;S.ax=f.x;S.ay=f.y;S.avx=0;S.avy=0;S.aa=0;S.wait=0;S.thrown=0;S.caught=0;S.slams=0},
  tick(f,e,m,rage){
    const D=FIGHTERS.darklord,S=f.s,X=RG8_DL,there=!e.gone&&e.hp>0&&!f.gone;
    rg8slam(f,e,m,rage,X.wall*(1+.2*f.sig),2,'rw_dl_wall');
    if(S.ph===3){rg8haul(f);return}
    if(S.ph===1){
      if(!there){S.ph=3;return}
      S.ax+=S.avx*DT;S.ay+=S.avy*DT;
      if(dhyp(S.ax-e.x,S.ay-e.y)<e.r+5){                    // it has its rival
        S.ph=2;S.hold=X.hold;S.caught++;
        e.stunT=Math.max(e.stunT,X.hold);
        m.events.push({k:'fx',n:'sparks',x:S.ax,y:S.ay,num:6,col:'#ffffff',lo:70,hi:200,life:.2,i:f.i});
        S.src=1;m.hurt(e,D.dmg*X.crush*f.dmgMul*rage,f);S.src=0;
        return;
      }
      if(S.ax<5||S.ax>AW-5||S.ay<5||S.ay>AW-5){             // it has met a wall: it rings off it and is hauled back
        S.ax=rg8clamp(S.ax,5);S.ay=rg8clamp(S.ay,5);S.ph=3;S.t=Math.min(S.t,1.6);
        m.events.push({k:'fx',n:'sparks',x:S.ax,y:S.ay,num:7,col:'#ffffff',lo:70,hi:220,life:.22,i:f.i});
        m.events.push({k:'fx',n:'shards',x:S.ax,y:S.ay,num:4,col:'#9a968c',lo:40,hi:120,life:.35,i:f.i});
        rg8snd(m,f,'rw_dl_clank',.8,1,{x:S.ax,y:S.ay});
      }
      return;
    }
    if(S.ph===2){
      S.hold-=DT;S.ax=e.x;S.ay=e.y;
      if(e.gone||!(e.hp>0)){S.hold=0;S.ph=3;return}
      if(S.hold>0)return;
      S.ph=3;
      if(e.stunT<.06)e.stunT=0;                             // let go, and hurled the same instant
      m.events.push({k:'fx',n:'shake',r:3});
      rg8snd(m,f,'rw_dl_hurl',.9,1,e);
      m.knock(e,f,2*(1+.1*f.sig));S.slam=.7;S.pkx=e.kx;S.pky=e.ky;
      return;
    }
    if(S.t>0){S.t-=DT;return}
    if(!there)return;
    S.wait+=DT;
    const d=gap(e,f);
    if(d<f.r+e.r+26&&S.wait<2)return;                       // too near to throw it: it waits for room
    // thrown in a straight line at where its rival will be when it gets there
    const q=rg8where(e,Math.max(0,d-f.r-e.r)/X.speed*.4),an=datan2(q[1]-f.y,q[0]-f.x),c=dcos(an),s=dsin(an);
    S.t=(X.every-.6*f.sig)/f.spdMul;S.wait=0;S.ph=1;S.aa=an;S.thrown++;
    S.ax=f.x+c*f.r;S.ay=f.y+s*f.r;S.avx=c*X.speed;S.avy=s*X.speed;
    rg8snd(m,f,'rw_dl_throw',.8,1);
  },
  dealt(f,v,dmg,m){
    const S=f.s;
    if(S.src===1)rg8snd(m,f,'rw_dl_grip',1,1,v);
    else if(S.src===2)S.slams++;                            // (the wall: rg8slam has made its sound)
    else rg8snd(m,f,'rw_dl_blade',.5+Math.min(.5,dmg/40),1,v);
  }};
REWORK.darklord={
  idea:'',
  mech:'The long hold is gone: it no longer keeps its rival frozen for a second. Every few seconds it throws an iron gauntlet on a chain in a straight line at where its rival is heading. The gauntlet does not follow: if the rival turns away it rings off the wall and is hauled back. If it catches, it crushes the rival for a third of a second and hurls it away, and a wall in the way hurts it again. Its upgrade throws the gauntlet more often and hurls harder.',
  look:'',
  sound:'Six moments, each a new sound to choose: the sword, the gauntlet thrown, the clamp, the hurl, the wall, a miss ringing off the wall. Nothing synthetic: the old sword sound was the weak one.',
  sounds:[
    {name:'rw_dl_blade',when:'Its red sword hits',want:'a red-hot blade striking: a sharp searing hiss-crack, like hot iron on wet stone, short; not a synthetic hum'},
    {name:'rw_dl_throw',when:'It throws the gauntlet out on its chain',want:'a heavy iron chain running out fast: a rattling whip of links, about a third of a second'},
    {name:'rw_dl_grip',when:'The gauntlet clamps shut on its rival',want:'iron jaws snapping shut on something hard: one heavy metal clamp with a crunch'},
    {name:'rw_dl_hurl',when:'It hurls its rival away',want:'a chain snapping taut and a heavy body flung: a short deep whoosh with one chain crack'},
    {name:'rw_dl_wall',when:'The hurled rival slams into the wall',want:'a heavy body slammed against a stone wall: a deep thud with falling grit'},
    {name:'rw_dl_clank',when:'The gauntlet misses and rings off the wall',want:'an iron gauntlet striking stone: one hard clank with a rattle of chain after it'}],
  needs:["A second gauntlet picture, closed into a fist, for the moment it has its rival (now the open hand is narrowed)."],
  weak:'The rival is still frozen while the gauntlet has it, for a third of a second (it was 0.9 s): if any freeze at all is unwanted, say so and the catch can hurl at once. About three throws in ten miss. The gauntlet is one open-hand picture: on its rival it only narrows to show the grip, it does not close finger by finger. The chain is drawn straight and taut at all times.'
};

// ===== Lasher =====
// Idea 5, look 4 (reworked, in the drawing half), mechanics 5 (polished). The whip is still a line of points joined at
// fixed lengths, pulled about by the handle: it trails, curls and straightens the way a thong does, lies round what is
// in its way and is not solid to anything. What changed:
// - "It should not throw the rival the whole width of the arena." The crack threw the rival clean across (a knock of
//   2.6 and more damage from the wall behind it). Now it is a hard blow and a short, sharp knock back (1.1); the wall
//   has no part in it.
// - "The whip must read as a real whip whose tip cracks." The crack is now ONE moment: the instant the tip snaps out
//   at full stretch. If the tip is on the rival at that instant, that is the hit; if not, it cracks in the air. (Before,
//   a hit could come anywhere in a fifth of a second round the snap, so the blow and the crack did not always meet.)
//   The whip is longer (60, was 52) and it is cast a little more often, so there is more whip to see and more cracks.
// - Close in the thong still only stings.
// S.ph: 0 the handle turns, 1 drawn back, 2 thrown, 3 held out a moment.
const RG8_WN=9;                                           // points along the whip, the handle's end first
const RG8_LA={len:60,every:2.1,crack:2.4,sting:.2,knock:1.1};
FIGHTERS.lasher={...FIGHTERS.lasher,dmg:7.72,long:0.035,long3:0.061,
  desc:'A long bullwhip. Close in it only stings, but at full stretch its tip cracks, and the crack is a heavy blow.',
  sig:['Long lash','A longer whip and a harder crack'],sfx:{hit:'',shot:''}};
function rg8whipNew(f){
  const S=f.s,c=dcos(f.ang),s=dsin(f.ang),seg=S.len/(RG8_WN-1);
  S.wx=[];S.wy=[];S.ox=[];S.oy=[];                        // where each point is, from the fighter's middle, now and a step ago
  for(let k=0;k<RG8_WN;k++){const d=f.r+9+seg*k;S.wx.push(c*d);S.wy.push(s*d);S.ox.push(c*d);S.oy.push(s*d)}
}
// one step of the thong. wave: how many of its points, counted from the handle, are being pulled into the handle's
// line (0 = none: it only trails)
function rg8whipStep(f,e,wave){
  const S=f.s,X=S.wx,Y=S.wy,OX=S.ox,OY=S.oy,N=RG8_WN,seg=S.len/(N-1),c=dcos(f.ang),s=dsin(f.ang),H=f.r+9,own=f.r+1.5;
  const ex=e.x-f.x,ey=e.y-f.y,ER=e.r+1.5,solid=!e.gone&&e.hp>0;
  for(let k=1;k<N;k++){const vx=(X[k]-OX[k])*.972,vy=(Y[k]-OY[k])*.972;OX[k]=X[k];OY[k]=Y[k];X[k]+=vx;Y[k]+=vy}
  X[0]=c*H;Y[0]=s*H;
  X[1]+=(c*(H+seg)-X[1])*.55;Y[1]+=(s*(H+seg)-Y[1])*.55;  // it leaves the handle the way the handle points
  for(let k=2;k<N&&k<=wave;k++){X[k]+=(c*(H+seg*k)-X[k])*.42;Y[k]+=(s*(H+seg*k)-Y[k])*.42}
  for(let it=0;it<6;it++){
    for(let k=1;k<N;k++){
      const dx=X[k]-X[k-1],dy=Y[k]-Y[k-1],d=Math.sqrt(dx*dx+dy*dy)||.001,q=(d-seg)/d;
      if(k===1){X[k]-=dx*q;Y[k]-=dy*q}
      else{X[k]-=dx*q*.5;Y[k]-=dy*q*.5;X[k-1]+=dx*q*.5;Y[k-1]+=dy*q*.5}
    }
    for(let k=1;k<N;k++){
      let d=Math.sqrt(X[k]*X[k]+Y[k]*Y[k])||.001;
      if(d<own){X[k]*=own/d;Y[k]*=own/d}
      if(solid){const dx=X[k]-ex,dy=Y[k]-ey;d=Math.sqrt(dx*dx+dy*dy)||.001;if(d<ER){X[k]=ex+dx/d*ER;Y[k]=ey+dy/d*ER}}
      X[k]=Math.min(AW-1.5-f.x,Math.max(1.5-f.x,X[k]));Y[k]=Math.min(AW-1.5-f.y,Math.max(1.5-f.y,Y[k]));
    }
  }
}
BEHAVE.lasher={
  init(f){const S=f.s;S.len=RG8_LA.len+6*f.sig;S.ph=0;S.pt=0;S.ct=.8;S.w=0;S.sp=0;S.side=1;S.ca=0;S.kt=0;S.src=0;S.casts=0;S.cracks=0;S.tx=0;S.ty=0;S.tt=9;rg8whipNew(f)},
  tick(f,e,m,rage){
    const D=FIGHTERS.lasher,S=f.s,X=RG8_LA,N=RG8_WN,up=1+.2*f.sig,there=!e.gone&&e.hp>0&&!f.gone,H=f.r+9;
    if(!S.sp){S.sp=f.spin;S.w=f.spin*f.spdMul*f.dir;f.spin=0}        // the handle is held from here on, and turned by this class
    if(S.ct>0)S.ct-=DT;
    if(S.tt<9)S.tt+=DT;
    let wave=0,snap=false;
    if(S.ph===0){
      rg8turn(f,f.ang+f.dir,8,S.sp*f.spdMul,40);
      if(S.ct<=0&&there){
        const pe=rg8where(e,.4),pf=rg8where(f,.4),d=dhyp(pe[0]-pf[0],pe[1]-pf[1]);
        if(d>e.r+H+S.len*.55&&d<H+S.len+e.r-2){S.ph=1;S.pt=.2;S.side=rg8ad(f.ang,f.aim)>=0?1:-1;S.casts++}       // it will be at the tip's distance: cast
      }
    }else if(S.ph===1){
      rg8turn(f,f.aim+S.side*2.1,14,15,170);
      if((S.pt-=DT)<=0){const pe=rg8where(e,.2),pf=rg8where(f,.2);S.ph=2;S.kt=0;S.ca=datan2(pe[1]-pf[1],pe[0]-pf[0])}
    }else{
      rg8turn(f,S.ca,30,28,520);
      S.kt+=DT;wave=S.ph===3?N:1+S.kt/.022;
      if(S.ph===2&&S.kt>=.2){S.ph=3;S.pt=.15;snap=true}     // the tip snaps out
      else if(S.ph===3&&(S.pt-=DT)<=0){S.ph=0;S.ct=(X.every-.2*f.sig)/f.spdMul}
    }
    rg8whipStep(f,e,wave);
    const WX=S.wx,WY=S.wy,ex=e.x-f.x,ey=e.y-f.y;
    if(snap){
      // the crack, hit or miss: one moment. It is a hit if the tip, stretched well out, is on the rival now.
      let k=-1;
      if(there)for(let j=N-1;j>=N-3;j--)if(dhyp(WX[j]-ex,WY[j]-ey)<e.r+7&&dhyp(WX[j]-WX[0],WY[j]-WY[0])>=S.len*.5){k=j;break}
      const tip=k<0?{x:f.x+WX[N-1],y:f.y+WY[N-1]}:{x:f.x+WX[k],y:f.y+WY[k]};
      S.tx=tip.x;S.ty=tip.y;S.tt=0;
      if(k<0){
        m.events.push({k:'fx',n:'flash',x:tip.x,y:tip.y,r:14,i:f.i});
        rg8snd(m,f,'rw_la_crack',1,1,tip);
      }else{
        S.cracks++;f.cd=D.cd/f.spdMul;
        m.events.push({k:'fx',n:'shards',x:tip.x,y:tip.y,num:8,col:'#ffffff',lo:100,hi:280,life:.2,size:1.6,grav:0,i:f.i});
        m.events.push({k:'fx',n:'flash',x:tip.x,y:tip.y,r:26,i:f.i});
        m.events.push({k:'fx',n:'shake',r:3.5});
        rg8snd(m,f,'rw_la_cut',1.1,1,tip);
        S.src=1;m.hurt(e,D.dmg*X.crack*up*f.dmgMul*rage,f);S.src=0;
        m.knock(e,f,X.knock);
      }
      return;
    }
    if(!there||f.cd>0)return;
    for(let k=2;k<N;k++)if(dhyp(WX[k]-ex,WY[k]-ey)<e.r+3.2){f.cd=D.cd/f.spdMul;m.hurt(e,D.dmg*X.sting*f.dmgMul*rage,f);return}      // a lash: the thong only stings
  },
  dealt(f,v,dmg,m){if(!f.s.src)rg8snd(m,f,'rw_la_sting',.45+Math.min(.4,dmg/30),1,v)}};
REWORK.lasher={
  idea:'Still the Lasher, said more plainly: a bullwhip whose tip is the weapon. Close in it only stings; at full stretch it cracks.',
  mech:'The crack no longer throws the rival across the arena or into the wall for more: it is a heavy blow and a short knock back. The crack is now one moment, the instant the tip snaps out at full stretch: on the rival it is the hit, in the air it is a miss you still hear. The whip is longer and is cast a little more often.',
  look:'',
  sound:'Three moments, each a new sound to choose: the crack in the air, the crack landing, the light sting close in. The crack is the whole fighter: it should be the real thing.',
  sounds:[
    {name:'rw_la_crack',when:'The whip cracks in the air (the tip missed)',want:'a real bullwhip crack: one sharp dry snap, like a small gunshot, with the swish before it'},
    {name:'rw_la_cut',when:'The whip cracks on its rival',want:'a bullwhip crack landing on leather or flesh: the same sharp snap with a hard smack in it'},
    {name:'rw_la_sting',when:'The thong lashes a rival that is close in',want:'a light leather lash: a quick soft slap, much smaller than the crack'}],
  needs:[],
  weak:'The cast is quick (0.4 s from drawing back to the crack), so at phone size the crack is felt more than followed; only about one cast in ten misses. Close in the stings are very small numbers (about 2). The thong is short lengths of one picture laid end to end: where it bends hard the joins can show.'
};

// ===== Blademaster =====
// 5 / 5 / 5 / 5: polished, not replaced. The direction: "four real swords that float round it, fly out one at a time
// and come back; make the order and the return easy to follow." Until now a sword left every 0.9 s whether or not the
// last was home, so two or three were often out at once, small and fast, and which was which could not be followed.
// Now:
// - ONE sword is out at a time, and they go strictly in turn round the ring.
// - Before it flies, the sword whose turn it is draws itself out of the ring and swings round to point at the rival
//   (a quarter of a second): you see which one is next and where it is going.
// - It flies straight at where the rival will be, strikes if it gets there, and comes straight back to its own gap in
//   the ring, hilt first; only then does the next one stir. (It is harmless on the way back, as before.)
// - The swords are half as big again, the ring turns more slowly, and a sword in the ring still cuts what touches it.
// A sword is {a (its place in the ring), st (0 in the ring, 1 taking aim, 2 flying, 3 coming back), x, y, an, vx, vy, d, cd, t}.
const RG8_BM={ring:17,turn:1.5,aim:.3,speed:440,back:470,pause:.5,len:27,cut:.5};
FIGHTERS.blademaster={...FIGHTERS.blademaster,dmg:6.94,long:0.036,long3:0.056,
  desc:'Four swords float round it. One at a time, in turn, each takes aim, flies out to strike and comes back to its place.',
  sig:['Fifth sword','One more sword, and they fly out sooner one after another'],sfx:{hit:'rw_bm_hit',shot:''}};
BEHAVE.blademaster={
  init(f){
    const S=f.s,n=4+f.sig;
    S.sw=[];S.rot=0;S.t=.9;S.next=0;S.out=-1;S.flown=0;S.struck=0;
    for(let k=0;k<n;k++)S.sw.push({a:k/n*RG8_2PI,st:0,x:f.x,y:f.y,an:0,vx:0,vy:0,d:0,cd:0,t:0,w:0});
  },
  tick(f,e,m,rage){
    const D=FIGHTERS.blademaster,S=f.s,X=RG8_BM,Q=S.sw,n=Q.length,R=f.r+X.ring,there=!e.gone&&e.hp>0&&!f.gone,quick=1+.45*f.sig,aimT=X.aim/quick/f.spdMul;
    S.rot+=X.turn*f.spdMul*(f.slowT>0?.6:1)*DT;
    if(S.out<0){
      if(S.t>0)S.t-=DT;
      else if(there){const q=Q[S.next];S.out=S.next;S.next=(S.next+1)%n;q.st=1;q.t=0;q.w=0}      // the next sword stirs
    }
    for(let k=0;k<n;k++){
      const q=Q[k];
      if(q.cd>0)q.cd-=DT;
      const sa=S.rot+q.a,c=dcos(sa),s=dsin(sa),hx=f.x+c*R,hy=f.y+s*R;      // its place in the ring (its middle)
      if(q.st===0){
        q.x=hx;q.y=hy;q.an=sa;
        if(q.cd<=0&&there&&distPS(e.x,e.y,f.x+c*(R-X.len*.45),f.y+s*(R-X.len*.45),f.x+c*(R+X.len*.5),f.y+s*(R+X.len*.5))<e.r+2.5){
          q.cd=.5;
          m.events.push({k:'fx',n:'sparks',x:f.x+c*(R+X.len*.3),y:f.y+s*(R+X.len*.3),num:4,col:'#ffffff',lo:60,hi:170,life:.2,i:f.i});
          m.hurt(e,D.dmg*X.cut*f.dmgMul*rage,f);
        }
      }else if(q.st===1){
        // taking aim: drawn a little out of the ring, swinging round to point at where its rival will be
        q.t+=DT;
        const k1=Math.min(1,q.t/aimT),lift=6*rg8smooth(k1);
        q.x=hx+c*lift;q.y=hy+s*lift;
        let to=q.an;
        if(there){const d=dhyp(e.x-q.x,e.y-q.y),p=rg8where(e,d/X.speed*.8);to=datan2(p[1]-q.y,p[0]-q.x)}
        {const want=Math.max(-16,Math.min(16,rg8ad(to,q.an)*14));q.w+=Math.max(-160*DT,Math.min(160*DT,want-q.w));q.an+=q.w*DT}
        if(!there){q.st=3}
        else if(k1>=1&&(Math.abs(rg8ad(to,q.an))<.12||q.t>aimT+.25)){
          const sp=X.speed*(1+.06*f.sig);
          q.st=2;q.vx=dcos(q.an)*sp;q.vy=dsin(q.an)*sp;q.d=dhyp(e.x-q.x,e.y-q.y)+34;S.flown++;
          rg8snd(m,f,'rw_bm_fly',.6,1,q);
        }
      }else if(q.st===2){
        const sp=dhyp(q.vx,q.vy);
        q.x+=q.vx*DT;q.y+=q.vy*DT;q.d-=sp*DT;
        const tx=q.x+dcos(q.an)*X.len*.5,ty=q.y+dsin(q.an)*X.len*.5;      // its point
        if(there&&distPS(e.x,e.y,q.x,q.y,tx,ty)<e.r+3){
          q.st=3;S.struck++;
          m.events.push({k:'fx',n:'sparks',x:tx,y:ty,num:6,col:'#ffffff',lo:70,hi:210,life:.2,i:f.i});
          m.hurt(e,D.dmg*f.dmgMul*rage,f);
          m.shove(e,q.vx/sp,q.vy/sp,KICK*.5);
        }else if(q.d<=0||tx<3||tx>AW-3||ty<3||ty>AW-3)q.st=3;
      }else{
        const dx=hx-q.x,dy=hy-q.y,d=dhyp(dx,dy)||1,sp=X.back*DT;
        if(d<=sp+2){                                          // home: it slots back into its gap, and the next may go
          q.st=0;q.x=hx;q.y=hy;q.an=sa;S.out=-1;S.t=X.pause/quick/f.spdMul;
          rg8snd(m,f,'rw_bm_home',.35,1,q);
        }else{
          q.x+=dx/d*sp;q.y+=dy/d*sp;
          const to=d>40?datan2(-dy,-dx):sa;                   // hilt first, still pointing away; near home it turns to its place in the ring
          {const want=Math.max(-18,Math.min(18,rg8ad(to,q.an)*12));q.w+=Math.max(-200*DT,Math.min(200*DT,want-q.w));q.an+=q.w*DT}
        }
      }
    }
  }};
REWORK.blademaster={
  idea:'Said more plainly: its swords take turns. (Same fighter, same emblem.)',
  mech:'Only one sword is out at a time now, and they go strictly in turn round the ring. The sword whose turn it is draws out of the ring and swings round to point at the rival before it flies, so you see which is next and where it is going; it comes straight back to its own gap, and only then does the next one stir. Before, a sword left every 0.9 s whether or not the last was home, so two or three were out at once. Its upgrade adds a sword and shortens the wait between one sword and the next.',
  look:'',
  sound:'Three moments, each a new sound to choose: a sword flying out, a sword striking, a sword slotting home (quiet).',
  sounds:[
    {name:'rw_bm_fly',when:'A sword flies out of the ring',want:'a sword thrown point first: a short clean steel whoosh, bright, no impact'},
    {name:'rw_bm_hit',when:'A sword strikes its rival (flying, or one in the ring touched)',want:'a thrown sword striking home: a hard steel bite with a short ring'},
    {name:'rw_bm_home',when:'The sword comes back and slots into its place',want:'a blade sliding home into a scabbard: a short soft steel shing and click, quiet'}],
  needs:[],
  weak:'A flying sword is a modest hit (about 7), there are about a dozen a fight, and 85% land: it is steady, not dramatic. The ring is now 105 across, two fifths of the arena, so it brushes rivals often. Still the plain sword picture, only bigger.'
};

// ===== Fat Man =====
// 5 / 5 / 2 / 5: polished; the sound (2) is the main thing. He is the one fighter allowed to grow, by eating.
// - A pie no longer appears on the floor from nowhere. He LOBS it ahead of himself: it leaves his ball, flies in an arc
//   for half a second (the art lifts it and its shadow) and LANDS on the line he is rolling along; that landing is a
//   sound. It cannot be eaten or squashed until it has landed.
// - Eating is one sound (deeper with every pie), and no word: the word "Bigger" five times a fight is gone. He is
//   seen to grow.
// - The belly: a rival that runs into it is hurt and thrown off in the same instant, with one sound (before, the throw
//   and the hurt ran on two different clocks, so some bounces were silent and some hurts were not bounces).
// - A pie the rival rolls over is squashed, with its own sound, as before.
const RG8_FM={air:.5,every:3.4,max:5};
FIGHTERS.fatman={...FIGHTERS.fatman,dmg:10.36,long:-0.149,long3:-0.233,
  desc:'Huge and heavy. Whatever runs into his belly bounces off hurt. He lobs pies ahead of himself, and every pie he eats makes him bigger.',
  sig:['Second helping','More health, and a harder bounce'],sfx:{hit:'rw_fm_belly',shot:''}};
BEHAVE.fatman={
  init(f){const S=f.s;S.r0=31*Math.min(1,f.r/22);f.r=S.r0;S.rt=S.r0;f.max*=1+.1*f.sig;f.hp=f.max;S.cl=0;S.n=0;S.v0=f.speed;S.food=[];S.eat=[];S.t=1.2;S.lob=0;S.ate=0;S.sq=0;S.gt=9},
  tick(f,e,m){
    const S=f.s,F=S.food,X=RG8_FM,dx=e.x-f.x,dy=e.y-f.y,d=dhyp(dx,dy)||1;
    f.kx*=.6;f.ky*=.6;
    if(S.gt<9)S.gt+=DT;
    for(let i=S.eat.length-1;i>=0;i--)if((S.eat[i].t+=DT)>.3)S.eat.splice(i,1);
    S.cl=Math.max(0,((f.vx+f.kx-e.vx-e.kx)*dx+(f.vy+f.ky-e.vy-e.ky)*dy)/d);       // how fast they are closing, before they meet
    if(f.r<S.rt){f.r=Math.min(S.rt,f.r+Math.max(.03,(S.rt-f.r)*.09));f.x=rg8clamp(f.x,f.r);f.y=rg8clamp(f.y,f.r)}
    if((S.t-=DT)<=0){
      S.t=.4;
      if(F.length<2&&!f.gone){
        // where his middle will be when he has rolled `far` further, at the size he is growing to
        const sp=dhyp(f.vx,f.vy)||1,far=120+m.rnd()*100,lo=Math.max(f.r,S.rt),hi=AW-lo;
        let x=f.x+f.vx/sp*far,y=f.y+f.vy/sp*far;
        for(let k=0;k<2;k++){if(x<lo)x=2*lo-x;else if(x>hi)x=2*hi-x;if(y<lo)y=2*lo-y;else if(y>hi)y=2*hi-y}
        if(dhyp(x-f.x,y-f.y)>f.r+30&&dhyp(x-e.x,y-e.y)>e.r+34&&(!F.length||dhyp(x-F[0].x,y-F[0].y)>60)){
          F.push({x,y,t:0,sx:f.x,sy:f.y,down:0});S.t=X.every/f.spdMul;S.lob++;      // lobbed from where he is now
        }
      }
    }
    for(let i=F.length-1;i>=0;i--){
      const q=F[i];
      q.t+=DT;
      if(!q.down){
        if(q.t<X.air)continue;
        q.down=1;                                             // it lands
        m.events.push({k:'fx',n:'shards',x:q.x,y:q.y,num:4,col:'#e7c58a',lo:20,hi:70,life:.3,size:1.3,i:f.i});
        rg8snd(m,f,'rw_fm_pie',.6,1,q);
      }
      if(!f.gone&&dhyp(q.x-f.x,q.y-f.y)<f.r+6){               // eaten
        const heal=Math.min(f.max-f.hp,f.max*.05);
        if(S.n<X.max){S.n++;S.rt=S.r0*(1+.095*S.n);f.speed=S.v0*(1-.04*S.n);m.renorm(f);S.gt=0}
        if(heal>.5){f.hp+=heal;m.events.push({k:'heal',x:f.x,y:f.y-f.r,dmg:heal,i:f.i})}
        S.eat.push({x:q.x-f.x,y:q.y-f.y,t:0});S.ate++;        // for the art: where it was, from his middle, as it goes in
        m.events.push({k:'fx',n:'shards',x:q.x,y:q.y,num:6,col:'#d9a35c',lo:30,hi:110,life:.4,size:1.6,i:f.i});
        rg8snd(m,f,'rw_fm_eat',1,1-.05*S.n);
        F.splice(i,1);continue;
      }
      if(!e.gone&&e.hp>0&&dhyp(q.x-e.x,q.y-e.y)<e.r+5){       // the rival got there first
        S.sq++;
        m.events.push({k:'fx',n:'shards',x:q.x,y:q.y,num:9,col:'#d9a35c',lo:40,hi:150,life:.45,size:1.8,i:f.i});
        m.events.push({k:'fx',n:'drops',x:q.x,y:q.y,num:6,col:'#a33a2a',jit:6,i:f.i});
        rg8snd(m,f,'rw_fm_squash',.7,1,q);
        F.splice(i,1);continue;
      }
      if(q.t>10)F.splice(i,1);
    }
  },
  touch:f=>FIGHTERS.fatman.dmg*(.6+Math.min(400,f.s.cl)/300)*(1+.15*f.sig)*(1+.13*f.s.n),
  // the bounce: in the very step his belly hurts (the game asks touch() next, with the same f.cd), the rival is thrown off it
  bump(f,e,m){
    const S=f.s;
    if(f.cd>0||e.gone||f.stunT>0)return;
    m.knock(e,f,1.5*(1+.15*f.sig)*(1+.1*S.n));
  }};
REWORK.fatman={
  idea:'Still the Fat Man: the belly and the pies. The pies now visibly come from him.',
  mech:'He lobs each pie ahead of himself: it flies for half a second and lands on the line he is rolling along (before, pies simply appeared on the floor). He eats what he rolls over and grows, five times at most; a pie his rival reaches first is squashed. The belly bounce and its hurt now always come together, in one moment. The word "Bigger" no longer pops up five times a fight.',
  look:'',
  sound:'Four moments, each a new sound to choose: the belly bounce, a pie landing, eating (deeper with every pie), a pie squashed by the rival.',
  sounds:[
    {name:'rw_fm_belly',when:'A rival bounces off his belly',want:'a big soft belly taking a hit and throwing it back: a deep, round, rubbery thud-boing, heavy, a little comic, recorded (a punch on a big exercise ball or a kettle drum with a cloth on it)'},
    {name:'rw_fm_pie',when:'A lobbed pie lands on the floor',want:'a pie in a tin dropped onto stone: a soft flat plop with a small tin rattle'},
    {name:'rw_fm_eat',when:'He eats a pie (deeper with every pie)',want:'one big greedy bite and gulp: a crunch of crust and a swallow, under half a second; must still sound right played a little slower'},
    {name:'rw_fm_squash',when:'His rival rolls over a pie and squashes it',want:'a pie squashed underfoot: a wet splat with a crunch of crust'}],
  needs:[],
  weak:'Still a passive fighter: he hurts only what runs into him. He reaches full size in about one fight in eight (three pies eaten on average, one or two squashed by the rival). The lobbed pie is one flat picture that rises and falls: it does not tumble.'
};

// ===== Assassin =====
// Idea and look are left alone (8 and 7) and so is the rule (6: every hit leaves a dagger in the rival, each dagger
// makes the next hit worse, a blow on the Assassin knocks them out). What changes is the sound (5): until now a hit
// could play two sounds at once (the stab, and from the fourth dagger a slash on top of it). Now each hit is ONE sound,
// and it is the escalation you hear: the same stab, louder and deeper with every dagger already in. The daggers
// falling out are one sound too.
const RG8_DAG=10;
FIGHTERS.assassin={...FIGHTERS.assassin,sfx:{hit:'',shot:''}};
BEHAVE.assassin={...BEHAVE.assassin,
  dealt(f,v,dmg,m){
    const S=f.s,n=S.dg.length;
    rg8snd(m,f,'rw_as_stab',Math.min(1.3,.55+.08*n),Math.max(.6,1-.045*n),v);
    if(n>=RG8_DAG||!(v.hp>0))return;
    // where the hit landed: the side of the rival the Assassin is on, moved round until it is clear of the others
    const a0=datan2(f.y-v.y,f.x-v.x);
    let a=a0;
    for(let k=0;k<9;k++){
      a=a0+(k%2?1:-1)*.44*((k+1)>>1);
      let clear=true;
      for(const q of S.dg)if(Math.abs(rg8ad(q.a,a))<.4){clear=false;break}
      if(clear)break;
    }
    S.dg.push({a,t:0});
  },
  hurt(f,src,dmg,m){
    const S=f.s,e=m.f[1-f.i];
    const keep=Math.min(f.sig,S.dg.length);                // its upgrade: the first daggers are in too deep to shake out
    if(S.dg.length<=keep)return;
    let k=0;
    for(const q of S.dg.slice(keep)){
      const c=dcos(q.a),s=dsin(q.a),sd=k++%2?1:-1;
      S.fall.push({x:e.x+c*(e.r+7),y:e.y+s*(e.r+7),vx:c*120-s*sd*40,vy:s*120+c*sd*40,rot:q.a+RG8_PI,vr:sd*(9+k),t:0});
    }
    while(S.fall.length>14)S.fall.shift();
    S.dg.length=keep;
    rg8snd(m,f,'rw_as_drop',.8,1,e);
  }};
REWORK.assassin={
  idea:'',
  mech:'',
  look:'',
  sound:'Each hit is now one sound instead of two, and it is the build-up you hear: the same stab, louder and deeper for every dagger already in the rival.',
  sounds:[
    {name:'rw_as_stab',when:'Its dagger goes in (deeper and louder with every dagger already there)',want:'a short dagger stab into something dense: a quick wet-free thud with a little blade ring; must still sound right played slower and deeper'},
    {name:'rw_as_drop',when:'A blow on the Assassin knocks its daggers out of the rival',want:'several small knives clattering onto a stone floor, under a second'}],
  needs:[],
  weak:'Not changed, and still the most one-sided fighter here: against two thirds of the roster the fight is decided by the match-up (it cannot build daggers against rivals that hurt from a distance or many times a second, and it runs away with the fight against slow hitters). Trying "a blow knocks out only one, two or three daggers" did not change that (58 to 67 one-sided match-ups of 98 either way), so the rule was left alone; a real fix would be a new mechanic, which the marks (6) do not ask for.'
};
// ---------- art ----------
// The fighter itself (a ball of painted stone and its emblem) is drawn by the game. What is here is what each of these
// fighters carries and leaves in the arena, and every one of those things is a model picture (art/weapons, through
// ART): nothing a fighter holds is drawn in code. Drawn in code are only shadows, the gash an axe leaves in the floor,
// and the Dark Lord's blade of light (which is the Star Knight's, a look the owner marked 8 or more).
// New pictures, all baked with tools/bake/bake.js (sources and licences in reports/rework/g8-notes.md):
//   rg8axe     the Executioner's great axe      rg8rapier  the Musketeer's rapier     rg8pistol  its flintlock
//   rg8gaunt   the Dark Lord's gauntlet         rg8chain   six links of its chain
//   rg8grip    the stock of the Lasher's whip   rg8whip    a length of plaited thong  rg8tip     the same, pale (the cracker)
// This file is loaded after brawl-art.js on the review page, but the lab loads it with no page at all, so everything
// that needs ART asks rg8art() first.
const RG8={LX:.64,LY:.77,TAU:6.2832};                    // LX, LY: the way shadows fall (the lamp is top left)
let rg8ready=false;
function rg8art(){
  if(rg8ready)return true;
  let A=null;
  try{A=ART}catch(err){return false}
  if(!A||!A.ok||!A.register||!A.use||!A.strip)return false;
  rg8ready=true;
  A.register('rg8axe',[194,144]);A.register('rg8rapier',[194,64]);
  A.register('rg8pistol',[137,100,120,12,8]);A.register('rg8gaunt',[171,100,150,90,8]);A.register('rg8chain',[229,40,200,20,8]);
  A.register('rg8grip',[126,52,110,11,8]);A.register('rg8whip',[82,36,72,43.2,8]);A.register('rg8tip',[82,36,72,43.2,8]);
  A.use('execut',['rg8axe']);A.use('duelist',['rg8rapier','rg8pistol']);A.use('darklord',['rg8gaunt','rg8chain','sword4']);
  A.use('lasher',['rg8grip','rg8whip','rg8tip']);A.use('blademaster',['sword4']);A.use('fatman',['pie']);
  for(const n of ['rg8axe','rg8rapier','rg8pistol','rg8gaunt','rg8chain','rg8grip','rg8whip','rg8tip','sword4','pie'])A.strip(n);
  return true;
}
rg8art();
const rg8pic=n=>rg8art()?ART.strip(n):null;
const rg8foe=(f,m)=>{const e=m&&m.f?m.f[1-f.i]:null;return e&&e.hp>0&&!e.gone?e:null};
const rg8now=()=>typeof NOW==='number'?NOW:0;
// the shadow of a picture, laid where the caller says (for things lifted high, whose shadow parts from them)
function rg8shadow(T,x,y,an,len,along,flip,alpha){
  if(!T||!T.sh)return;
  const k=len/T.rp,N=T.n,fp=N>1?((an/RG8.TAU*N)%N+N)%N:0,row=Math.floor(fp)%N;
  g.save();g.globalAlpha=alpha;g.translate(x,y);g.rotate(an);g.scale(along,flip?-1:1);
  g.drawImage(T.sh,0,row*T.fh,T.fw,T.fh,-T.ox*k,-T.fh*k/2,T.fw*k,T.fh*k);
  g.restore();
}

// Executioner. The axe, a model picture, at the place the rules give it: S.ca is the way the chop goes, S.phi how far
// the axe is from lying on the floor in front (0), through straight up, to trailing behind (pi). Seen from above, an
// axe that is lifted is seen shorter (its length along the chop line is its length times cos phi), nearer the eye
// (a little bigger) and far from its shadow; that is all that is done here, and it is what makes the heave and the
// fall read. Trailing low it is held like any weapon (cut off where it enters the ball). Raised, it is over
// everything, the rival included. Stuck, it lies on the floor under the fighters with the bit of its blade in the gash.
function rg8axeDraw(f,layer){
  const S=f.s,T=rg8pic('rg8axe');
  if(!T||S.phi===undefined)return;
  const X=RG8_EX,phi=S.phi,stuck=S.ph===4,low=!stuck&&phi>2.72;
  if(layer!==(stuck?'under':low?'over':'top'))return;
  const al=g.globalAlpha,r=f.r,pr=Math.cos(phi),h=Math.max(0,Math.sin(phi)),back=pr<0,an=back?S.ca+Math.PI:S.ca,c=Math.cos(S.ca),s=Math.sin(S.ca);
  const sc=1+.25*h,len=(X.L+r*.1)*sc,px=f.x+c*r*.9*pr,py=f.y+s*r*.9*pr;
  if(stuck){
    // the outer part of the blade is in the floor: the picture is cut off along the gash
    g.save();
    g.save();g.translate(px,py);g.rotate(an);g.beginPath();g.rect(-len*.3,-len,len*1.7,len*1.17);g.restore();g.clip();
    ART.drawAt(g,T,px,py,an,len,al,{lift:1.4,ball:f});
    g.restore();
  }else if(low)ART.drawAt(g,T,px,py,an,len,al,{cut:f,lift:r*.5,flip:back});
  else{
    const along=Math.max(.16,Math.abs(pr)),lift=r*.5+h*X.L*.55;
    rg8shadow(T,px+RG8.LX*lift,py+RG8.LY*lift,an,len/sc,along,back,al*.4*(1-.3*h));
    g.save();g.translate(px,py);g.rotate(S.ca);g.scale(along,1);g.rotate(-S.ca);g.translate(-px,-py);
    ART.drawAt(g,T,px,py,an,len,al,{flat:true,flip:back});
    g.restore();
  }
  g.globalAlpha=al;
}
// the gash a missed chop leaves in the flagstones: a dark split with a chipped pale lip on the lamp's side, and two
// short cracks running off it. It stays a few seconds and fades.
function rg8gash(q,al){
  const L=RG8_EX.L,c=Math.cos(q.a),s=Math.sin(q.a),nx=-s,ny=c,fade=Math.max(0,Math.min(1,(7-q.t)/1.5)),grow=Math.min(1,q.t/.05);
  const mx=q.x+nx*L*.185+c*L*.02,my=q.y+ny*L*.185+s*L*.02,hl=L*.24*grow,n=9;
  const at=(u,w)=>[mx+c*hl*u+nx*w,my+s*hl*u+ny*w];
  g.globalAlpha=al*fade;
  const lit=(nx*RG8.LX+ny*RG8.LY)<0?1:-1;                    // which lip the lamp is on
  g.fillStyle='#8f897c';g.beginPath();
  for(let k=0;k<=n;k++){const u=-1+2*k/n,p=at(u,lit*(1.9*Math.sin((u+1)*1.5708)+.25+(k%2?.35:0)));if(k)g.lineTo(p[0],p[1]);else g.moveTo(p[0],p[1])}
  for(let k=n;k>=0;k--){const u=-1+2*k/n,p=at(u,0);g.lineTo(p[0],p[1])}
  g.closePath();g.fill();
  g.fillStyle='#0a0807';g.beginPath();
  for(let k=0;k<=n;k++){const u=-1+2*k/n,p=at(u,1.25*Math.sin((u+1)*1.5708)+(k%2?.3:0));if(k)g.lineTo(p[0],p[1]);else g.moveTo(p[0],p[1])}
  for(let k=n;k>=0;k--){const u=-1+2*k/n,p=at(u,-1.25*Math.sin((u+1)*1.5708)-(k%3?0:.35));g.lineTo(p[0],p[1])}
  g.closePath();g.fill();
  g.strokeStyle='#0a0807';g.lineWidth=.7;g.lineCap='round';g.beginPath();
  let p=at(-1,0),p2=at(-1.42,1.6),p3=at(-1.7,1.2);g.moveTo(p[0],p[1]);g.lineTo(p2[0],p2[1]);g.lineTo(p3[0],p3[1]);
  p=at(1,0);p2=at(1.36,-1.3);p3=at(1.75,-1.1);g.moveTo(p[0],p[1]);g.lineTo(p2[0],p2[1]);g.lineTo(p3[0],p3[1]);
  g.stroke();
  g.globalAlpha=al;
}
LOOKS.execut={
  crest:LOOKS.execut&&LOOKS.execut.crest,
  under(f){
    rg8art();
    const al=g.globalAlpha;
    for(const q of f.s.scar)rg8gash(q,al);
    rg8axeDraw(f,'under');
  },
  over(f){rg8axeDraw(f,'over')},
  top(f){rg8axeDraw(f,'top')},
  // the gashes fade; the winner lets its axe back down to where it carries it, and its body is let go
  rest(f,m,won){
    const S=f.s;
    for(let i=S.scar.length-1;i>=0;i--){const q=S.scar[i];if(q.t<5.5)q.t=5.5;if((q.t+=DT)>7)S.scar.splice(i,1)}
    if(!won||!(f.hp>0))return;
    S.ph=0;S.go=Math.min(1,S.go+DT/.3);
    S.phi+=Math.max(-DT*5,Math.min(DT*5,RG8_EX.carry-S.phi));
  }};
REWORK.execut.look='The axe is a new picture made from a real model: a great dark crescent blade on a bound haft, drawn large. It is no longer whirled like every other weapon: it trails behind, rises over the ball (it is drawn shorter, bigger and far from its shadow as it lifts), and comes down over the top onto the rival. A miss leaves it lying with its blade sunk in a dark gash in the flagstones. The painted marks and the red skull on the rival are gone with the rule they showed.';

// Musketeer. The rapier is a new model picture, always at its own size: the rules lengthen and shorten the arm for
// the thrust, and the sword is slid along its line by as much: on guard its grip is in the ball and its guard at the
// rim, like any held sword, and at full stretch the whole sword is thrust clear of the ball. The pistol is a model picture too: it slides out
// of the ball as it is drawn, kicks when it fires (a white flash at its mouth, no smoke), and slides back in.
const RG8_SEEN=typeof WeakMap!=='undefined'?new WeakMap():null;      // what the drawing has already shown of a match (never the rules' business)
function rg8seen(m){if(!RG8_SEEN||!m)return null;let o=RG8_SEEN.get(m);if(!o){o={};RG8_SEEN.set(m,o)}return o}
LOOKS.duelist={
  under(){rg8art()},
  arm(){},                                                 // drawn in over(), after the ball, like every held weapon
  over(f){
    const S=f.s,al=g.globalAlpha,r=f.r,X=RG8_MU,TP=rg8pic('rg8pistol'),T=rg8pic('rg8rapier');
    if(TP&&S.gk>0){
      // in the hand at its side; drawn, it slides out of the ball along its own barrel, and it kicks back as it fires
      const k=rg8smooth(S.gk),len=X.gun,kick=S.gf<.14?1-S.gf/.14:0,an=S.ga-.22*kick,c=Math.cos(S.ga),s=Math.sin(S.ga),d0=-(1-k)*len*.9-3.2*kick;
      const hx=f.x+Math.cos(S.ga+X.hand)*r*X.reach,hy=f.y+Math.sin(S.ga+X.hand)*r*X.reach;
      ART.drawAt(g,TP,hx+c*d0-s*len*.233,hy+s*d0+c*len*.233,an,len,al,{cut:f,lift:r*.5});      // (its barrel lies on the line it fires along; the butt hangs to one side)
      g.globalAlpha=al;
    }
    for(let i=0;i<f.arms.length;i++){
      const A=f.arms[i];
      if(A.extra)continue;
      const an=f.ang*A.rate+A.a,c=Math.cos(an),s=Math.sin(an),L=S.l&&S.l[i]!==undefined?S.l[i]:A.l,off=A.l-L;
      if(T)ART.drawAt(g,T,f.x+c*(r*.9+off),f.y+s*(r*.9+off),an,L+r*.1,al,{cut:f,lift:r*.5});
      else{g.lineCap='round';g.strokeStyle='#d7dde2';g.lineWidth=1.8;g.beginPath();g.moveTo(f.x+c*r,f.y+s*r);g.lineTo(f.x+c*(r+A.l),f.y+s*(r+A.l));g.stroke()}
      g.globalAlpha=al;
    }
  },
  // the flash at the pistol's mouth, once for each shot
  amb(f,e,m){
    const o=rg8seen(m),S=f.s;
    if(!o||S.shots===undefined)return;
    const k='mu'+f.i;
    if(o[k]===undefined)o[k]=0;
    if(S.shots<=o[k])return;
    o[k]=S.shots;
    try{if(typeof FX!=='undefined'&&FX.muzzle){const c=Math.cos(S.ga),s=Math.sin(S.ga);FX.muzzle(f.x+Math.cos(S.ga+RG8_MU.hand)*f.r*RG8_MU.reach+c*RG8_MU.gun,f.y+Math.sin(S.ga+RG8_MU.hand)*f.r*RG8_MU.reach+s*RG8_MU.gun,S.ga,16)}}catch(err){}
  },
  // the pistol is put away and the sword drawn home to its guard
  rest(f,m,won){
    const S=f.s;
    if(!won||!(f.hp>0)||!S.l)return;
    S.gp=0;S.gk=Math.max(0,S.gk-DT/.3);S.gf=9;
    for(let i=0;i<f.arms.length;i++){const A=f.arms[i];if(A.extra||S.l[i]===undefined)continue;const to=S.l[i]*RG8_MU.guard;A.l+=Math.max(-90*DT,Math.min(90*DT,to-A.l))}
  }};
// its emblem: 'fleur-de-lys' by Delapouite, game-icons.net, CC BY 3.0 (made with tools/emblem.js)
if(typeof EMBLEMS!=='undefined')EMBLEMS.duelist={n:'fleur-de-lys',by:'delapouite',k:0.985,x:0,y:0,d:'M256 24c-31.466 48-62.932 96-62.932 160c0 56.794 37.144 113.568 45.514 148h34.836c8.37-34.432 45.514-91.206 45.514-148c0-64-31.466-112-62.932-160M98.637 206c-47.2 0-78.664 32-78.664 80c0 32 22.115 63.526 62.93 64c-15.732-16 .002-64 31.468-64c31.89 0 56.58 21.916 69.253 46h33.828c-13.744-47.52-49.108-126-118.813-126zm314.726 0c-69.705 0-105.07 78.48-118.814 126h33.827c12.673-24.084 37.362-46 69.252-46c31.465 0 47.2 48 31.466 64c40.816-.474 62.93-32 62.93-64c0-48-31.464-80-78.663-80zM153.076 350c-38.705 0-54.44 16-54.44 48c0 16 15.734 48 47.2 48c35.4 0 61.948-27 73.01-54h-35.682c-4.657 3.57-11.5 6-21.596 6c-15.733 0-31.464-32-8.492-48m37.694 0c.017.064.03.127.048.19c-13.29 2.16-12.694 23.343 1.793 23.79v.02H319.39l-.003-.02c14.486-.447 15.083-21.63 1.792-23.79c.017-.063.03-.126.048-.19zm168.154 0c22.972 16 7.24 48-8.492 48c-10.096 0-16.94-2.43-21.596-6h-35.682c11.062 27 37.61 54 73.01 54c31.466 0 47.2-32 47.2-48c0-32-15.735-48-54.44-48m-118.656 42c-15.733 16-15.734 48-31.467 64l31.468-16c0 16 0 32 15.732 48c15.733-16 15.732-32 15.732-48l31.467 16c-15.734-16-15.735-48-31.468-64z'};
REWORK.duelist.look='A new emblem (a fleur-de-lys) on royal blue. The sword is a new picture made from a real model, a slim rapier with a swept gold guard, thrust right out of the ball at each lunge. The pistol is a new model picture too, a flintlock with a wooden butt and a brass cap: it slides out of the ball when drawn, kicks with a white flash when it fires, and slides back.';

// Dark Lord. Its sword of light is the game's own (brawl-pack12.js, p12saber: the Star Knight's blade in red on a dark
// iron hilt). What reaches across the arena is new: a dark iron gauntlet, a model picture, on a chain of real links
// (a picture of six links, laid end to end from the gauntlet's wrist back into the Dark Lord's ball, so the links
// travel with the hand and new ones run out of the ball). It flies open, fingers first; on its rival it lies over the
// ball and closes; hauled back, it comes wrist first.
function rg8chainLay(ax,ay,bx,by,ball,al){
  const T=rg8pic('rg8chain');
  if(!T)return;
  const dx=bx-ax,dy=by-ay,d=Math.hypot(dx,dy);
  if(d<1)return;
  const an=Math.atan2(dy,dx),c=dx/d,s=dy/d,Lp=42,pitch=Lp*.9043;      // a piece is 4.91 long in its model and repeats every 4.44
  for(let t=d-pitch,n=0;t>-pitch&&n<14;t-=pitch,n++){ART.drawAt(g,T,ax+c*t,ay+s*t,an,Lp,al,{cut:ball,lift:6,snap:true});g.globalAlpha=al}
}
function rg8saber(f){try{if(typeof p12saber==='function'){p12saber(f,'#e2242c','#ffc9c4','#5a5560');return}}catch(err){}
  for(const A of f.arms){if(A.extra)continue;const an=f.ang*A.rate+A.a,c=Math.cos(an),s=Math.sin(an);g.lineCap='round';g.strokeStyle='#e2242c';g.lineWidth=4;g.beginPath();g.moveTo(f.x+c*f.r,f.y+s*f.r);g.lineTo(f.x+c*(f.r+A.l),f.y+s*(f.r+A.l));g.stroke()}}
LOOKS.darklord={
  crest:LOOKS.darklord&&LOOKS.darklord.crest,
  under(){rg8art()},
  arm(){},
  over(f){rg8saber(f)},
  top(f,m){
    const S=f.s;
    if(!S.ph)return;
    const T=rg8pic('rg8gaunt'),e=rg8foe(f,m),al=g.globalAlpha,held=S.ph===2&&e,len=31*f.r/22;
    let hx=S.ax,hy=S.ay,an=S.aa,wide=1;
    if(held){
      const back=Math.atan2(f.y-e.y,f.x-e.x),k=Math.max(0,Math.min(1,S.hold/RG8_DL.hold));      // k: 1 as it catches, 0 as it lets go
      hx=e.x+Math.cos(back)*e.r*.42;hy=e.y+Math.sin(back)*e.r*.42;an=back+Math.PI;wide=.82+.34*k*k;
    }else if(S.ph===3){
      const d=Math.hypot(S.ax-f.x,S.ay-f.y);
      if(d<f.r+len*.3){g.globalAlpha=al;return}             // (the hand is home)
      an=Math.atan2(S.ay-f.y,S.ax-f.x);
    }
    const c=Math.cos(an),s=Math.sin(an),wx=hx-c*len*.44,wy=hy-s*len*.44,ca=Math.atan2(wy-f.y,wx-f.x);      // its wrist, where the chain is made fast
    rg8chainLay(f.x+Math.cos(ca)*f.r*.8,f.y+Math.sin(ca)*f.r*.8,wx,wy,f,al);
    if(T)ART.drawAt(g,T,hx,hy,an,len,al,{lift:7,wide});
    g.globalAlpha=al;
  },
  // its grip is let go at once (the page thaws whoever was held), and the gauntlet is hauled back in
  rest(f,m,won){
    const S=f.s;
    S.hold=0;S.slam=0;
    if(S.ph===1||S.ph===2)S.ph=3;
    if(S.ph===3){if(won&&f.hp>0)rg8haul(f);else S.ph=0}
  }};
REWORK.darklord.look='The dark arm with claws, which was drawn in code, is gone. In its place: an iron gauntlet made from a real model, on a chain of real links that runs out of the Dark Lord\'s ball as the gauntlet flies and is hauled back in after. On its rival the gauntlet lies over the ball and closes. The red sword of light is unchanged (it is the Star Knight\'s blade, which was marked high).';

// Lasher. A bullwhip made of pictures: a stock (a turned handle: brass knob, bound leather grip, brass collar) set into
// the ball, and from its collar a thong of plaited leather, laid as short lengths of a model of plaited thong along the
// line of points the rules move, each turned the way the thong runs there and lit for that way, stout at the stock
// (about 7 across) and tapering to a thread, with a pale cracker at the very tip. Its shadow is on the floor.
function rg8whipDraw(f){
  const S=f.s,X=S.wx,Y=S.wy;
  if(!X)return;
  const al=g.globalAlpha,n=X.length,P=[],a=f.ang,c=Math.cos(a),s=Math.sin(a),r=f.r;
  // a smooth line through the whip's points, six steps to each stretch; it leaves the stock the way the stock points
  const pt=k=>k<0?[f.x+X[0]-c*6,f.y+Y[0]-s*6]:k>=n?[f.x+2*X[n-1]-X[n-2],f.y+2*Y[n-1]-Y[n-2]]:[f.x+X[k],f.y+Y[k]];
  for(let k=0;k<n-1;k++){
    const p0=pt(k-1),p1=pt(k),p2=pt(k+1),p3=pt(k+2);
    for(let j=0;j<6;j++){
      const t=j/6,t2=t*t,t3=t2*t;
      P.push([.5*(2*p1[0]+(p2[0]-p0[0])*t+(2*p0[0]-5*p1[0]+4*p2[0]-p3[0])*t2+(3*p1[0]-p0[0]-3*p2[0]+p3[0])*t3),.5*(2*p1[1]+(p2[1]-p0[1])*t+(2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*t2+(3*p1[1]-p0[1]-3*p2[1]+p3[1])*t3)]);
    }
  }
  P.push(pt(n-1));
  const N=P.length-1,D=[0];
  for(let k=1;k<=N;k++)D.push(D[k-1]+Math.hypot(P[k][0]-P[k-1][0],P[k][1]-P[k-1][1]));
  const total=D[N]||1;
  // the point of the line at distance d along it, and the way the line runs there
  let ix=0;
  const where=d=>{while(ix<N-1&&D[ix+1]<d)ix++;const seg=D[ix+1]-D[ix]||1,t=Math.max(0,Math.min(1,(d-D[ix])/seg)),A=P[ix],B=P[ix+1];return [A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t,Math.atan2(B[1]-A[1],B[0]-A[0])]};
  const size=u=>4+14*(1-u)*(1-u*.3);                   // the length of the piece laid at share u of the way out (its thickness is 0.37 of that)
  // its shadow on the floor, one shape
  {
    const E=[];
    for(let k=0;k<=N;k++){const p=P[k],q=P[Math.min(N,k+1)],o=P[Math.max(0,k-1)],dx=q[0]-o[0],dy=q[1]-o[1],d=Math.hypot(dx,dy)||1,w=size(D[k]/total)*.19;E.push([p[0]-dy/d*w,p[1]+dx/d*w,p[0]+dy/d*w,p[1]-dx/d*w])}
    g.globalAlpha=al*.36;g.fillStyle='#000000';g.beginPath();g.moveTo(E[0][0]+RG8.LX*4.5,E[0][1]+RG8.LY*4.5);
    for(let k=1;k<=N;k++)g.lineTo(E[k][0]+RG8.LX*4.5,E[k][1]+RG8.LY*4.5);
    for(let k=N;k>=0;k--)g.lineTo(E[k][2]+RG8.LX*4.5,E[k][3]+RG8.LY*4.5);
    g.closePath();g.fill();g.globalAlpha=al;
  }
  const Tw=rg8pic('rg8whip'),Tt=rg8pic('rg8tip'),Tg=rg8pic('rg8grip');
  if(Tw){
    const Q=[];
    for(let d=1.5,guard=0;d<total&&guard<90;guard++){const u=d/total,l=size(u);Q.push([d,l,u]);d+=l*.36}
    for(let k=Q.length-1;k>=0;k--){                         // from the tip inward, so each stouter length lies over the finer one beyond it
      const q=Q[k];ix=0;
      const w=where(q[0]),tip=q[2]>.955&&Tt;
      ART.drawAt(g,tip?Tt:Tw,w[0],w[1],w[2],q[1],al,{flat:true,snap:true});
    }
    g.globalAlpha=al;
  }else{
    g.lineCap='round';g.lineJoin='round';g.strokeStyle='#6b3f22';g.lineWidth=3;g.beginPath();g.moveTo(P[0][0],P[0][1]);for(let k=1;k<=N;k++)g.lineTo(P[k][0],P[k][1]);g.stroke();
  }
  if(Tg)ART.drawAt(g,Tg,f.x+c*r*.7,f.y+s*r*.7,a,r*.3+10.5,al,{cut:f,lift:r*.5});
  g.globalAlpha=al;
}
LOOKS.lasher={
  crest:LOOKS.lasher&&LOOKS.lasher.crest,
  under(){rg8art()},
  back(f){rg8whipDraw(f)},
  // a cast in hand is dropped; the stock goes on turning and the thong goes on trailing after it (the rules' own
  // step of the whip), so it is not carried about stiff in the shape it had at the last blow
  rest(f,m,won){
    const S=f.s;
    if(!won||!(f.hp>0)||!S.wx||!S.sp)return;
    S.ph=0;
    rg8turn(f,f.ang+f.dir,8,S.sp*f.spdMul,40);
    rg8whipStep(f,m.f[1-f.i],0);
  }};
REWORK.lasher.look='The whip was a thin dark line drawn in code. It is now built from pictures of real models: a stock with a brass knob, a bound leather grip and a brass collar, and a stout thong of plaited leather that tapers to a pale cracker, lit by the arena\'s lamp along its whole length, with its shadow on the floor. It is longer and about twice as thick at the stock.';

// Blademaster: its swords, the game's plain sword, half as big again as they were (27 long, was 19). In the ring they
// point outward; the one taking aim is drawn out of the ring, turning to its rival; in flight it lies along its path
// with its shadow further off (it is higher).
function rg8sword(f,q,lift){
  const T=rg8pic('sword4'),L=RG8_BM.len,c=Math.cos(q.an),s=Math.sin(q.an),al=g.globalAlpha;
  if(T)ART.drawAt(g,T,q.x-c*L*.5,q.y-s*L*.5,q.an,L,al,{lift,ball:f});
  else{g.lineCap='round';g.strokeStyle='#d7dde2';g.lineWidth=2;g.beginPath();g.moveTo(q.x-c*L*.55,q.y-s*L*.55);g.lineTo(q.x+c*L*.5,q.y+s*L*.5);g.stroke()}
  g.globalAlpha=al;
}
LOOKS.blademaster={
  crest:LOOKS.blademaster&&LOOKS.blademaster.crest,
  under(){rg8art()},
  over(f){for(const q of f.s.sw)if(q.st<2)rg8sword(f,q,q.st?7:5)},
  top(f){if(f.hp>0)for(const q of f.s.sw)if(q.st>=2)rg8sword(f,q,10)},
  // its swords are its own and stay with it: the ring goes on turning round it wherever it goes, and a sword that
  // was out comes home (the rules' own step, against nobody, so nothing is hit and none sets out)
  rest(f,m,won){if(won&&f.hp>0)BEHAVE.blademaster.tick(f,RG8_NONE,m,1)}};
const RG8_NONE={gone:true,hp:0,max:1,x:-9999,y:-9999,vx:0,vy:0,kx:0,ky:0,r:0,i:-1,arms:[],stunT:0,slowT:0,speed:0};
REWORK.blademaster.look='The same swords, half as big again, in a wider ring that turns more slowly. The sword whose turn it is draws out of the ring and swings round to point at the rival before it flies, and it leaves a gap in the ring that it comes back to.';

// Fat Man: his size says it all. A pie he lobs is the game's pie picture in the air: it rises off its shadow and comes
// back down onto it (drawn over the fighters while it flies), lands with a small bounce and lies on the floor (under
// them). A pie he reaches is seen going in: it slides to his middle and is gone.
function rg8pie(q,al,air){
  const T=rg8pic('pie'),X=RG8_FM;
  if(!q.down){
    if(!air)return;
    const u=Math.min(1,q.t/X.air),h=Math.sin(u*3.14159)*26,x=q.sx+(q.x-q.sx)*u,y=q.sy+(q.y-q.sy)*u,sc=1+h*.012;
    if(T)ART.drawAt(g,T,x-RG8.LX*h,y-RG8.LY*h,0,20*sc,al,{lift:h+1.8,snap:true});
    else{g.fillStyle='#e7b96d';g.beginPath();g.arc(x-RG8.LX*h,y-RG8.LY*h,8*sc,0,RG8.TAU);g.fill()}
    return;
  }
  if(air)return;
  const t=q.t-X.air,k=Math.min(1,t/.2),sc=1+.16*Math.sin(k*3.14159)*(1-k*.5),a=al*Math.max(0,Math.min(1,(10-q.t)/.5));      // a small bounce as it lands
  if(T)ART.drawAt(g,T,q.x,q.y,0,20*sc,a,{lift:1.8,snap:true});
  else{g.globalAlpha=a;g.fillStyle='#b9793a';g.beginPath();g.arc(q.x,q.y,9.5*sc,0,RG8.TAU);g.fill();g.fillStyle='#e7b96d';g.beginPath();g.arc(q.x,q.y,7.4*sc,0,RG8.TAU);g.fill()}
}
LOOKS.fatman={
  crest:LOOKS.fatman&&LOOKS.fatman.crest,
  under(f){
    rg8art();
    const al=g.globalAlpha;
    for(const q of f.s.food)rg8pie(q,al,false);
    g.globalAlpha=al;
  },
  over(f){
    const T=rg8pic('pie'),al=g.globalAlpha;
    if(!T)return;
    for(const q of f.s.eat){const k=Math.min(1,q.t/.3),u=1-k*k;ART.drawAt(g,T,f.x+q.x*u,f.y+q.y*u,0,20*(1-.85*k),al,{flat:true,snap:true})}
    g.globalAlpha=al;
  },
  top(f){
    const al=g.globalAlpha;
    for(const q of f.s.food)rg8pie(q,al,true);
    g.globalAlpha=al;
  },
  // the pies left on the floor fade (half a second), one in the air comes down first; a pie that was going in goes
  // in, and one just eaten still goes to his waist: he keeps every size he has eaten his way to
  rest(f,m,won){
    const S=f.s,F=S.food;
    for(let i=F.length-1;i>=0;i--){const q=F[i];q.t+=DT;if(!q.down){if(q.t>=RG8_FM.air)q.down=1;continue}if(q.t<9.5)q.t=9.5;if(q.t>10)F.splice(i,1)}
    for(let i=S.eat.length-1;i>=0;i--)if((S.eat[i].t+=DT)>.3)S.eat.splice(i,1);
    if(won&&f.hp>0&&f.r<S.rt){f.r=Math.min(S.rt,f.r+Math.max(.03,(S.rt-f.r)*.09));f.x=rg8clamp(f.x,f.r);f.y=rg8clamp(f.y,f.r)}
  }};
REWORK.fatman.look='Pies no longer pop up on the floor: each one is seen leaving him, rising off its shadow and coming down ahead of him with a small bounce. Nothing else is changed: he is still the big ball that grows.';
