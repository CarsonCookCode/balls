// Candidate units, pack 12: blades and brawlers. Ten classes that are NOT in the game: this file is loaded only by the
// review page (units.html) and by the lab when it is named (--with brawl-pack12.js). Each class adds a row to FIGHTERS,
// a block to BEHAVE and its art to LOOKS. The first half is pure simulation (it loads in Node with only the game's
// simulation files before it); the second half is drawing and only runs in the page. Every top-level name here starts
// with p12 or P12.
// Round 2 (the owner's review of the first page): the Assassin, the Duelist's parry, the Executioner's mark, the
// Lumberjack's trees, the Lasher (was Slayer), the Blademaster (was Swordsaint), the two swords of light, the Blue Guy
// and the Fat Man's pies were changed to the notes; each block below quotes its note and says what was done. Sounds
// for the review page are `snd` events (p12snd).

// ---------- simulation ----------
// As in brawl-sim.js, dmg is each class's single damage dial and f.sig (0-3) is the level of its own upgrade.
// The axe's shape (head, hs) was measured from its picture (art/weapons/axe-v3.webp) as this file draws it, with the
// haft along the arm: the bearded blade hangs to one side of the haft, from half way out to four fifths, as far out
// to the side as half the arm's length.
FIGHTERS.assassin   ={name:'Assassin',   color:'#3d4a5c',hp:100,speed:210,spin:6.8,dmg:5.84,long:0.039,long3:0.029,cd:.5,arms:[{a:0,l:23}],desc:'Every hit leaves a dagger in its rival and each dagger makes the next hit worse, until a blow on the Assassin knocks them all out.',sig:['Deep cuts','Every dagger adds more, and one more of them stays in when the rest are knocked out'],sfx:{hit:'dagger'}};
FIGHTERS.duelist    ={name:'Duelist',    color:'#4a90a4',hp:78,speed:175,spin:5.2,dmg:25.27,long:0.039,long3:0.051,cd:.4, arms:[{a:0,l:34}],desc:'Stands on guard as its rival closes, turns aside the first blow to meet its sword, and answers with a lunge.',sig:['Flourish','A harder riposte, ready sooner'],sfx:{hit:'slash'}};
FIGHTERS.execut     ={name:'Executioner',color:'#7a2e2e',hp:100,speed:150,spin:3,  dmg:25.91,long:-0.057,long3:-0.059,cd:.65,arms:[{a:0,l:36,head:3.6,hs:[.56,.19,.86,.5]}],desc:'Slow and heavy. A rival under 40% of its health is condemned, and dies to the next chop.',sig:['Sharp edge','Condemns from a little higher'],sfx:{hit:'heavy'}};
FIGHTERS.jack       ={name:'Lumberjack', color:'#b5483a',hp:100,speed:165,spin:4,  dmg:15.13,long:-0.067,long3:-0.104,cd:.4, arms:[{a:0,l:30,head:3,hs:[.56,.19,.86,.5]}],desc:'Plants trees as it goes, then fells them across the arena onto its rival.',sig:['Timber','Trees grow faster and fall harder'],sfx:{hit:'chop'}};
FIGHTERS.lasher     ={name:'Lasher',     color:'#a23b4b',hp:100,speed:170,spin:3.6,dmg:8.35,long:0.071,long3:0.107,cd:.5, arms:[],desc:'A long whip whose tip cracks hard enough to throw a rival across the arena.',sig:['Long lash','A longer whip and a harder crack'],sfx:{hit:'slap'}};
FIGHTERS.blademaster={name:'Blademaster',color:'#c8ccdc',hp:100,speed:165,spin:0,  dmg:7.58,long:0.032,long3:0.078,cd:.5, arms:[],desc:'Four swords float round it. One after another they fly out to strike and come back.',sig:['Fifth sword','One more sword'],sfx:{hit:'slash',shot:'whoosh'}};
FIGHTERS.starknight ={name:'Star Knight',color:'#2fa8e0',hp:100,speed:175,spin:5,  dmg:12.65,long:0.045,long3:0.08,cd:.35,arms:[{a:0,l:34}],desc:'A sword of light that turns shots back at whoever fired them, and a wave of force that throws rivals at the wall.',sig:['Mastery','Pushes more often and harder'],sfx:{hit:'saberhit'}};
FIGHTERS.darklord   ={name:'Dark Lord',  color:'#453a5e',hp:100,speed:165,spin:4.4,dmg:11.62,long:0.066,long3:0.1,cd:.4, arms:[{a:0,l:32}],desc:'A dark arm reaches across the arena, seizes its rival and holds it helpless, then hurls it at the wall.',sig:['Tighter grip','Holds longer and more often'],sfx:{hit:'saberhit'}};
FIGHTERS.blueguy    ={name:'Blue Guy',   color:'#2f6bff',hp:120,speed:170,spin:0,  dmg:10.78,long:-0.023,long3:-0.029,cd:.5, arms:[],desc:'Winds up and charges headlong, fists flying: a hit is a flurry that sends its rival flying, a miss ends at the wall seeing stars.',sig:['Wild swings','Charges sooner and punches harder'],sfx:{hit:'slap'}};
FIGHTERS.fatman     ={name:'Fat Man',    color:'#e6a15c',hp:115,speed:125,spin:0,  dmg:9.95,long:-0.131,long3:-0.236,cd:.5, arms:[],desc:'Huge and heavy. Whatever runs into his belly bounces off hurt, and every pie he eats makes him bigger.',sig:['Second helping','More health, and a harder bounce'],sfx:{hit:'thump'}};
ROSTER.push('assassin','duelist','execut','jack','lasher','blademaster','starknight','darklord','blueguy','fatman');

const p12clamp=(v,r)=>Math.min(AW-r,Math.max(r,v));
// how much harder everything hits in sudden death, for the hooks that are not handed it
const p12rage=m=>m.t>m.sudden?1+(m.t-m.sudden)*.2:1;
// a sound for the review page: its name, how loud (0 to 1.5), how fast it is played (lower is deeper), and where (p,
// anything with x and y; the fighter itself if none is given)
const p12snd=(m,f,n,v,r,p)=>{p=p||f;m.events.push({k:'snd',n,x:p.x,y:p.y,i:f.i,v:v===undefined?.8:v,r:r||1})};
const P12_PI=3.141592653589793,P12_2PI=6.283185307179586;
// the short way round from angle b to angle a (-pi to pi)
const p12ad=(a,b)=>{let d=(a-b)%P12_2PI;if(d>P12_PI)d-=P12_2PI;else if(d<-P12_PI)d+=P12_2PI;return d};
// A weapon that is held, not spun. While a class holds its weapon it sets f.spin to 0 (the game then turns nothing) and
// turns the arm here: toward the angle `to`, at a turning speed (f.s.w) that is itself eased, so the weapon is never
// in one place on one step and somewhere else on the next. gain = how eagerly, top = the fastest, acc = how quickly
// the turning speed may change. The game still rests the weapon on a rival's surface when it gets there (strike()).
function p12turn(f,to,gain,top,acc){
  const S=f.s,want=Math.max(-top,Math.min(top,p12ad(to,f.ang)*gain));
  S.w+=Math.max(-acc*DT,Math.min(acc*DT,want-S.w));
  f.ang+=S.w*(f.slowT>0?.6:1)*DT;
}
// letting go again: the turning speed is eased to the class's own spin (f.s.sp), and then the game spins the weapon as before
function p12free(f){
  const S=f.s,want=S.sp*f.spdMul*f.dir;
  S.w+=Math.max(-34*DT,Math.min(34*DT,want-S.w));
  f.ang+=S.w*(f.slowT>0?.6:1)*DT;
  if(Math.abs(want-S.w)>.05)return false;
  f.spin=S.sp;return true;
}
// (Build 117, the owner: "I don't like units that defy natural movement like it's weird when they start drifting or
// moving towards the rival autonomously it like doesn't make sense." Until then this file had p12steer, which curved a
// fighter's course toward a point, and five classes here used it to hunt, home or fetch. It is gone: a body in this
// file changes course only by bouncing or being struck. What a class aims is its weapon, never itself.)
// Will a headlong run along the way f is already going meet its rival? Both are played forward a step at a time: f
// straight on, its pace (now `pace`) eased toward p0 for `wind` seconds (gathering itself) and then toward p1 (the
// run), by `ease` of the difference each step, as the class eases it; the rival as it is going, its kick dying away,
// off the walls. True if their middles come within `near` during the run. False if a wall comes first, or if they
// would meet before the run has begun.
function p12chance(f,e,pace,wind,p0,p1,ease,near){
  const sp=dhyp(f.vx,f.vy)||1,hx=f.vx/sp,hy=f.vy/sp,still=e.stunT>0,es=still?0:e.slowT>0?.6:1,fs=f.slowT>0?.6:1;
  let x=f.x,y=f.y,ex=e.x,ey=e.y,evx=e.vx*es,evy=e.vy*es,kx=still?0:e.kx,ky=still?0:e.ky;
  for(let t=0;t<wind+.62;t+=DT){
    const v=f.speed*pace*fs*DT;
    pace+=((t<wind?p0:p1)-pace)*ease;
    x+=hx*v;y+=hy*v;
    if(x<f.r||x>AW-f.r||y<f.r||y>AW-f.r)return false;
    ex+=(evx+kx)*DT;ey+=(evy+ky)*DT;kx*=.93;ky*=.93;
    if(ex<e.r){ex=2*e.r-ex;evx=-evx;kx=-kx}else if(ex>AW-e.r){ex=2*(AW-e.r)-ex;evx=-evx;kx=-kx}
    if(ey<e.r){ey=2*e.r-ey;evy=-evy;ky=-ky}else if(ey>AW-e.r){ey=2*(AW-e.r)-ey;evy=-evy;ky=-ky}
    if(dhyp(ex-x,ey-y)<near)return t>=wind;
  }
  return false;
}
// A rival that was thrown (f.s.slam is the time it still has to reach a wall): the moment it is carried into one it
// takes k times the class's damage more. The wall does this, not a blow, so it cannot be blocked. Being thrown along a
// wall, or away from the one it stands at, is not a slam: its kick the step before (f.s.pkx, pky) must point into the wall.
function p12slam(f,e,m,rage,k){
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
  p12snd(m,f,'slam',1,.85,e);
  m.hurt(e,FIGHTERS[f.key].dmg*k*f.dmgMul*rage,f,true);
}

// Assassin (round 2: "it's not obvious what the ability does. Make it more obvious and have like a escalating potential
// where you can just do devastating damage if conditions go the way of the assassin"). Its body only bounces (until
// Build 117 it curved toward its rival all fight long); its dagger is not whirled but held pointing at the rival
// wherever the rival is, so whenever the two come within reach it stabs, and goes on stabbing while they stay there.
// Every hit it lands leaves a dagger standing in its rival, where the hit landed. Each dagger there makes its blade
// hit that much harder (45% each, more with its upgrade), up to ten of them. A blow that lands on the Assassin knocks
// every dagger out (all but one for each level of its upgrade): they drop to the floor round the rival and are gone.
// So a run of clean hits ends a fight, and one answer undoes it. Its damage dial is low to pay for that.
const P12_DAG=10;
BEHAVE.assassin={
  init(f){const S=f.s;S.dg=[];S.fall=[];S.each=.45+.08*f.sig;S.b=null;S.w=0;S.sp=0},
  tick(f,e){
    const S=f.s,k=1+S.each*S.dg.length;
    if(!S.b){S.b=f.arms.map(A=>A.dmg);S.sp=f.spin;S.w=f.spin*f.spdMul*f.dir;f.spin=0}      // what each blade does with no dagger in the rival; and the dagger is held from here on
    if(!e.gone&&e.hp>0&&!f.gone)p12turn(f,f.aim,12,12,100);
    else p12turn(f,f.ang+f.dir,6,S.sp*f.spdMul,60);       // nobody to point it at: it twirls the dagger
    for(let i=0;i<f.arms.length;i++)if(!f.arms[i].extra&&S.b[i]!==undefined)f.arms[i].dmg=S.b[i]*k;
    for(const q of S.dg)if(q.t<1)q.t+=DT;
    for(let i=S.fall.length-1;i>=0;i--){
      const q=S.fall[i];
      q.t+=DT;q.x=p12clamp(q.x+q.vx*DT,5);q.y=p12clamp(q.y+q.vy*DT,5);q.rot+=q.vr*DT;q.vx*=.88;q.vy*=.88;q.vr*=.88;
      if(q.t>1.6)S.fall.splice(i,1);
    }
  },
  dealt(f,v,dmg,m){
    const S=f.s,n=S.dg.length;
    if(n>=4)p12snd(m,f,'slash',Math.min(1.3,.6+.1*n),Math.max(.55,1-.06*n),v);      // a deep cut: the more daggers, the deeper it sounds
    if(n>=P12_DAG||!(v.hp>0))return;
    // where the hit landed: the side of the rival the Assassin is on, moved round until it is clear of the others
    const a0=datan2(f.y-v.y,f.x-v.x);
    let a=a0;
    for(let k=0;k<9;k++){
      a=a0+(k%2?1:-1)*.44*((k+1)>>1);
      let clear=true;
      for(const q of S.dg)if(Math.abs(p12ad(q.a,a))<.4){clear=false;break}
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
      S.fall.push({x:e.x+c*(e.r+7),y:e.y+s*(e.r+7),vx:c*120-s*sd*40,vy:s*120+c*sd*40,rot:q.a+P12_PI,vr:sd*(9+k),t:0});
    }
    while(S.fall.length>14)S.fall.shift();
    S.dg.length=keep;
    p12snd(m,f,'tin',.8,1.1,e);
  }};

// Duelist (round 2: "The parry effect needs to be more realistic and not jerky like needs to make sense visually").
// The sword used to jump onto the attacker in one step. Now nothing jumps. When its parry is ready and the rival comes
// close, the Duelist stops whirling its sword and stands ON GUARD: the sword is held on the rival's weapon (on the
// rival itself if it has none), following it, and does not strike (it rests on whatever it touches). A blow is parried
// only where the sword really is: either the two blades meet (the game's own clash of weapons, which pushes both
// fighters back), or a blow lands while the sword lies on the attacker's weapon or against its body. Then the answer,
// as one movement: the sword is laid on the line to its rival and drawn back into the ball a little, and then it
// lunges: the SWORD is thrust out along that line, to nearly twice its reach (S.th, which the arm's length follows;
// the art slides the whole sword out of the ball by as much), and the riposte lands if the point gets there (the
// game's own strike, with the riposte's damage on the blade). The body keeps the course it was on: until Build 117
// the lunge was the body itself, sent straight at the rival at twice its pace, and the owner does not want bodies
// that move at the rival by themselves. Then the sword is drawn home and eases back into its whirl until the parry
// is ready again.
// S.ph: 0 whirling, 1 on guard, 2 drawn back, 3 lunging, 4 easing back into the whirl.
const P12_GUARD=64,P12_LUNGE=.85;                         // how near the rival must be for it to stand on guard; how much further than the arm the thrust reaches
// the thrust: S.th is eased toward `to` (-.3 drawn back, 1 right out, 0 home; out fast, home slower) and the arm's length follows it
function p12thrust(f,to){
  const S=f.s;
  if(!S.l)return;
  S.th+=Math.max(-DT/.2,Math.min(DT/.075,to-S.th));
  for(let i=0;i<f.arms.length;i++)if(!f.arms[i].extra&&S.l[i]!==undefined)f.arms[i].l=S.l[i]*(1+(S.th>0?P12_LUNGE:.6)*S.th);
}
// the angle from f to the nearest point of e's weapons, or to e itself if it carries none
function p12threat(f,e){
  let bx=e.x,by=e.y,bd=1e9;
  for(const g of segs(e)){
    const dx=g[2]-g[0],dy=g[3]-g[1],l2=dx*dx+dy*dy||1e-9;
    let t=((f.x-g[0])*dx+(f.y-g[1])*dy)/l2;t=t<0?0:t>1?1:t;
    const qx=g[0]+dx*t,qy=g[1]+dy*t,d=dhyp(qx-f.x,qy-f.y);
    if(d<bd){bd=d;bx=qx;by=qy}
  }
  return datan2(by-f.y,bx-f.x);
}
// (x, y) is where the blow was met: the word goes there, clear of the fighters' names
function p12parried(f,m,x,y){
  const S=f.s;
  S.t=(4.6-.5*f.sig)/f.spdMul;S.ph=2;S.pt=.17;
  m.events.push({k:'text',x,y,txt:'Parry',col:'#dff1f6',i:f.i});
}
function p12sheath(f){const S=f.s;for(let i=0;i<f.arms.length;i++)if(!f.arms[i].extra&&S.b[i]!==undefined)f.arms[i].dmg=S.b[i]}
BEHAVE.duelist={
  init(f){const S=f.s;S.t=1.2;S.ph=0;S.pt=0;S.w=0;S.sp=0;S.b=null;S.l=null;S.th=0},
  tick(f,e,m){
    const S=f.s,there=!e.gone&&e.hp>0&&!f.gone,near=there&&gap(e,f)<f.r+e.r+P12_GUARD;
    if(!S.b){S.sp=f.spin;S.b=f.arms.map(A=>A.dmg);S.l=f.arms.map(A=>A.l)}
    if(S.t>0)S.t-=DT;
    if(S.ph===0){if(S.t<=0&&near){S.ph=1;S.w=f.spin*f.spdMul*f.dir;f.spin=0}}       // on guard: the sword is carried on at the speed it had
    else if(S.ph===1){
      if(!near)S.ph=4;
      else if(f.pcd>.24)p12parried(f,m,(f.x+e.x)/2,(f.y+e.y)/2);       // its sword has just met the rival's (the game's clash of weapons)
    }else if(S.ph===2){
      if(!there)S.ph=4;
      else if((S.pt-=DT)<=0){
        S.ph=3;S.pt=.38;f.cd=0;
        for(let i=0;i<f.arms.length;i++)if(!f.arms[i].extra&&S.b[i]!==undefined)f.arms[i].dmg=S.b[i]*2*(1+.2*f.sig);
        p12snd(m,f,'draw',.7,1.25);
      }
    }else if(S.ph===3){if(!there||(S.pt-=DT)<=0){p12sheath(f);S.ph=4}}
    if(S.ph===1){p12turn(f,p12threat(f,e),14,13,110);f.cd=Math.max(f.cd,.05)}        // on guard it does not strike: the sword waits
    else if(S.ph===2){p12turn(f,f.aim,18,14,170);f.cd=Math.max(f.cd,.05)}            // laid on the line to its rival and drawn back: it does not strike yet
    else if(S.ph===3)p12turn(f,f.aim,24,22,300);
    else if(S.ph===4&&p12free(f))S.ph=0;
    p12thrust(f,S.ph===2?-.3:S.ph===3?1:0);
  },
  guard(f,src,dmg,m){
    const S=f.s;
    if(S.ph!==1||f.stunT>0||!(dmg>0)||!src||src===f||src.gone)return 1;
    if(gap(src,f)>f.r+src.r+30)return 1;
    // Is the sword there to meet it? Either it lies against the attacker's body, or it is on (or across) one of the
    // attacker's weapons. If not, the blow lands. (px, py) is where they meet.
    let px=0,py=0,met=false;
    for(const g of segs(f)){
      if(g[6]||met)continue;
      if(distPS(src.x,src.y,g[0],g[1],g[2],g[3])<src.r+7){
        const dx=g[2]-g[0],dy=g[3]-g[1],l2=dx*dx+dy*dy||1e-9;
        let t=((src.x-g[0])*dx+(src.y-g[1])*dy)/l2;t=t<0?0:t>1?1:t;
        px=g[0]+dx*t;py=g[1]+dy*t;met=true;
      }
      for(const q of segs(src)){
        if(met)break;
        if(segX(g,q)||distPS(q[2],q[3],g[0],g[1],g[2],g[3])<8||distPS(g[2],g[3],q[0],q[1],q[2],q[3])<8||distPS(g[0],g[1],q[0],q[1],q[2],q[3])<8){
          // on the attacker's weapon, at the point of it nearest the Duelist's guard
          const dx=q[2]-q[0],dy=q[3]-q[1],l2=dx*dx+dy*dy||1e-9;
          let t=((g[0]-q[0])*dx+(g[1]-q[1])*dy)/l2;t=t<0?0:t>1?1:t;
          px=q[0]+dx*t;py=q[1]+dy*t;met=true;
        }
      }
    }
    if(!met)return 1;
    m.events.push({k:'parry',x:px,y:py});
    m.events.push({k:'fx',n:'sparks',x:px,y:py,num:7,col:'#ffffff',lo:80,hi:240,life:.2,i:f.i});
    m.knock(src,f,.4);
    p12parried(f,m,px,py);
    return 0;
  },
  dealt(f,v,dmg,m){
    const S=f.s;
    if(S.ph!==3)return;
    p12sheath(f);S.ph=4;S.w*=.2;                          // the riposte has landed
    m.events.push({k:'fx',n:'sparks',x:v.x,y:v.y,num:8,col:'#ffffff',lo:90,hi:260,life:.22,i:f.i});
    m.events.push({k:'fx',n:'shake',r:3});
  }};

// Executioner (round 2: "Needs to be more clear and dramatic like something on the rival too when the 40% condition is
// active."). The moment its rival is under the line (two fifths of its full health) the rival is CONDEMNED: marked,
// for as long as it stays under it (the art paints the mark on the rival and hangs a skull over it), and the
// Executioner quickens (a fifth faster, along whatever course it is on: until Build 117 it also turned toward the
// rival, and that homing is gone). When the rival comes within reach the axe is raised (drawn right back, away from
// the rival), and then brought round in one heavy stroke. Any chop that lands on a condemned rival kills it outright,
// as before; the word shows for every such kill.
// S.ph: 0 the axe whirls, 1 raised, 2 the stroke, 3 easing back into the whirl.
BEHAVE.execut={
  init(f){const S=f.s;S.line=.4+.06*f.sig;S.on=0;S.ot=0;S.say=0;S.ph=0;S.pt=0;S.w=0;S.sp=0;S.side=1;S.rest=0},
  tick(f,e,m){
    const S=f.s,A=f.arms[0],there=!e.gone&&e.hp>0&&!f.gone,doom=there&&e.hp<e.max*S.line;
    if(!S.sp)S.sp=f.spin;
    if(S.say>0)S.say-=DT;
    if(S.rest>0)S.rest-=DT;
    if(e.hp>0&&e.hp<e.max*S.line){
      if(!S.on){
        S.on=1;S.ot=0;
        if(S.say<=0){S.say=5;m.events.push({k:'text',x:e.x,y:e.y-e.r,txt:'Condemned',col:'#ff6a5a',i:f.i});p12snd(m,f,'dark',1,1,e)}
      }
      S.ot+=DT;
    }else S.on=0;
    if(!A||A.extra)return;
    const d=there?gap(e,f):1e9,reach=f.r+e.r+A.l;
    if(S.ph===0){
      if(doom&&S.rest<=0&&S.ot>.45&&d<reach+36){
        S.ph=1;S.pt=.34;S.w=f.spin*f.spdMul*f.dir;f.spin=0;S.side=p12ad(f.ang,f.aim)>=0?1:-1;f.cd=Math.max(f.cd,.34);
        p12snd(m,f,'draw',.6,.7);
      }
    }else if(S.ph===1){
      S.pt-=DT;
      if(!doom||S.pt<-1.3)S.ph=3;
      else if(S.pt<=0&&d<reach+14){S.ph=2;S.pt=.5;f.cd=0;p12snd(m,f,'whoosh',.8,.6)}
    }else if(S.ph===2){
      if((S.pt-=DT)<=0||p12ad(f.ang,f.aim)*S.side<-1.5){S.ph=3;S.rest=.5}       // it has gone by without landing
    }
    if(S.ph===1)p12turn(f,f.aim+S.side*2.4,9,10,80);
    else if(S.ph===2){S.w=Math.max(-18,Math.min(18,S.w-S.side*150*DT));f.ang+=S.w*(f.slowT>0?.6:1)*DT}
    else if(S.ph===3&&p12free(f))S.ph=0;
  },
  fast:f=>f.s.on?1.2:1,
  dealt(f,v,dmg,m){
    const S=f.s;
    if(S.ph===2){S.ph=3;S.rest=.4;S.w*=.2}                // the stroke stops in what it hit
    if(v.hp+dmg>=v.max*S.line)return;                     // v.hp+dmg is what it had before this blow
    const an=datan2(v.y-f.y,v.x-f.x);
    m.events.push({k:'text',x:v.x,y:v.y-v.r,txt:'Executed',col:'#ff6a5a',big:true,i:f.i});
    m.events.push({k:'fx',n:'drops',x:v.x,y:v.y,num:12,col:'#b3191f',dir:an,spread:2.4,lo:60,hi:210,jit:v.r,i:f.i});
    m.events.push({k:'fx',n:'flash',x:v.x-dcos(an)*v.r,y:v.y-dsin(an)*v.r,r:26,i:f.i});
    m.events.push({k:'fx',n:'shake',r:6});
    p12snd(m,f,'chop',1.4,.6,v);p12snd(m,f,'heavy',1.1,.7,v);
    if(v.hp>0)m.hurt(v,(v.hp+1)/(v.armor||1),f,true);
  }};

// Lumberjack (round 2: "Should also plant trees or something idk this seems too basic."). The thrown axe is gone; the
// axe stays in its hand and the unit is its trees. Every few seconds it plants a sapling where it stands (up to three
// standing at once), which grows into a fir in a few seconds. A tree is solid: either fighter bounces off its trunk.
// The Lumberjack does not go to its trees (until Build 117 it curved to the nearest one and waited beside it at a
// crawl with its axe drawn back; the owner does not want bodies that steer themselves or stand parked). It only
// bounces, its axe whirling, and whenever the axe meets the trunk of a grown tree on the way past, that is the chop:
// chips fly, the axe is thrown back the way it came, and the tree comes down toward where its rival will be when it
// lands (straight away from the axe if there is no rival to fell it on). It takes half a second to fall and hurts the
// rival if it lands on it; then it lies as a log for a moment and is gone. A tree falling toward a near wall comes to
// rest against it.
// A tree is {x,y,age,st,t,dx,dy,L,bt}: st 0 growing or standing, 1 falling (t counts), 2 lying.
const P12_TREE={grow:2.6,r:9,len:112,half:9,fall:.5,lie:.9,fade:.4};
// Where the rival will be when tree q lands if it is felled now, from the tree: its own pace for that long, what is
// left of any push, off a wall if one is in the way. null if there is no rival to fell it on.
function p12under(q,e){
  if(e.gone||!(e.hp>0))return null;
  const T=P12_TREE.fall,sl=e.slowT>0?.6:1;
  let tx=e.x+e.vx*sl*T+e.kx*.2,ty=e.y+e.vy*sl*T+e.ky*.2;
  if(e.stunT>0){tx=e.x;ty=e.y}
  if(tx<e.r)tx=2*e.r-tx;else if(tx>AW-e.r)tx=2*(AW-e.r)-tx;
  if(ty<e.r)ty=2*e.r-ty;else if(ty>AW-e.r)ty=2*(AW-e.r)-ty;
  return [p12clamp(tx,e.r)-q.x,p12clamp(ty,e.r)-q.y];
}
function p12fell(f,e,q,m){
  const S=f.s,p=p12under(q,e);
  let dx=q.x-f.x,dy=q.y-f.y;
  if(p&&dhyp(p[0],p[1])>1){dx=p[0];dy=p[1]}               // toward its rival, near or far (a far one it falls short of)
  const d=dhyp(dx,dy)||1;
  dx/=d;dy/=d;
  // how far it can fall before its top meets a wall
  let L=P12_TREE.len;
  if(dx>0)L=Math.min(L,(AW-3-q.x)/dx);else if(dx<0)L=Math.min(L,(3-q.x)/dx);
  if(dy>0)L=Math.min(L,(AW-3-q.y)/dy);else if(dy<0)L=Math.min(L,(3-q.y)/dy);
  q.st=1;q.t=0;q.dx=dx;q.dy=dy;q.L=Math.max(20,L);
  m.events.push({k:'fx',n:'shards',x:q.x,y:q.y,num:8,col:'#c9a36a',dir:datan2(-dy,-dx),spread:2.6,lo:50,hi:170,life:.4,i:f.i});
  p12snd(m,f,'chop',1,.9,q);p12snd(m,f,'timber',1,1,q);
  if(S.say<=0){S.say=2.5;m.events.push({k:'text',x:q.x,y:q.y-12,txt:'Timber',col:'#e9d9a6',i:f.i})}
}
BEHAVE.jack={
  init(f){const S=f.s;S.t=.7;S.tr=[];S.say=0},
  tick(f,e,m,rage){
    const D=FIGHTERS.jack,S=f.s,T=S.tr;
    let G=null;                                           // its weapons, looked up once a step and only if a tree is grown
    if(S.say>0)S.say-=DT;
    // planting
    if(S.t>0)S.t-=DT;
    else if(!f.gone){
      let n=0,ok=f.x>38&&f.x<AW-38&&f.y>38&&f.y<AW-38&&(e.gone||gap(e,f)>f.r+e.r+18);
      for(const q of T)if(q.st===0){n++;if(dhyp(q.x-f.x,q.y-f.y)<72)ok=false}
      if(ok&&n<3){S.t=(2.8-.3*f.sig)/f.spdMul;T.push({x:f.x,y:f.y,age:0,st:0,t:0,dx:1,dy:0,L:0,bt:0});p12snd(m,f,'twig',.5,1)}
    }
    for(let i=T.length-1;i>=0;i--){
      const q=T[i];
      if(q.st===0){
        q.age+=DT*(1+.25*f.sig);if(q.bt>0)q.bt-=DT;
        const k=Math.min(1,q.age/P12_TREE.grow),tr=P12_TREE.r*k;
        if(tr>3)for(const b of m.f){                      // its trunk is solid
          if(b.gone||!(b.hp>0))continue;
          const dx=b.x-q.x,dy=b.y-q.y,d=dhyp(dx,dy)||.01,min=b.r+tr;
          if(d>=min)continue;
          const nx=dx/d,ny=dy/d,vn=(b.vx+b.kx)*nx+(b.vy+b.ky)*ny;
          b.x=p12clamp(q.x+nx*min,b.r);b.y=p12clamp(q.y+ny*min,b.r);
          if(vn<0&&!(b.stunT>0)){
            m.push(b,-1.9*vn*nx,-1.9*vn*ny);
            if(q.bt<=0&&vn<-70){
              q.bt=.35;
              m.events.push({k:'fx',n:'leaves',x:q.x,y:q.y,num:5,col:'#3f8a45',jit:14,i:f.i});
              p12snd(m,f,'wood',.6,1,q);
            }
          }
        }
        // the chop: its axe (not an extra blade) meets the trunk of a grown tree as it goes by
        if(k>=1&&!f.gone){
          if(!G)G=segs(f);
          for(const g of G){
            if(g[6])continue;
            if(!(distPS(q.x,q.y,g[0],g[1],g[2],g[3])<P12_TREE.r+2.5||(g[4]&&distPS(q.x,q.y,g[7],g[8],g[9],g[10])<P12_TREE.r+g[4])))continue;
            p12fell(f,e,q,m);f.dir*=-1;                   // the axe is thrown back off the trunk, as off anything it strikes
            break;
          }
        }
      }else if(q.st===1){
        q.t+=DT;
        if(q.t>=P12_TREE.fall){
          q.st=2;q.t=0;
          const tx=q.x+q.dx*q.L,ty=q.y+q.dy*q.L;
          m.events.push({k:'fx',n:'shake',r:5});
          m.events.push({k:'fx',n:'leaves',x:q.x+q.dx*q.L*.65,y:q.y+q.dy*q.L*.65,num:12,col:'#3f8a45',jit:30,i:f.i});
          p12snd(m,f,'slam',1,.7,{x:tx,y:ty});
          if(!e.gone&&e.hp>0&&distPS(e.x,e.y,q.x+q.dx*10,q.y+q.dy*10,tx,ty)<e.r+P12_TREE.half){
            const u=(e.x-q.x)*q.dx+(e.y-q.y)*q.dy;                              // thrown clear of the trunk, to the side it is on
            m.hurt(e,D.dmg*2.4*(1+.2*f.sig)*f.dmgMul*rage,f);m.knock(e,{x:q.x+q.dx*u,y:q.y+q.dy*u},1.1);
          }
        }
      }else{q.t+=DT;if(q.t>P12_TREE.lie+P12_TREE.fade)T.splice(i,1)}
    }
  }};

// Lasher (round 2, was the Slayer: "Needs a different name slayer doesn't make sense. Also the whip hitting should have
// like powerful knockback"). The whip is a line of points joined at fixed lengths, pulled about by the handle: it
// trails, curls and straightens the way a thong does, lies round whatever is in its way (the rival's ball, its own, the
// walls) and is not solid to anything. Left alone the handle turns slowly and the thong trails round after it; a touch
// of it only lashes. When the rival is about to be a whip's length away, the Lasher CASTS: the handle is drawn back,
// thrown round at the rival, and the thong straightens along it from the handle outward until the tip snaps out at
// full stretch with a crack. If the tip finds the rival there, that is the hit: hard, and it throws the rival clean
// away, into a wall for more if one is behind it. The whip only cracks stretched out: a rival close in is only lashed.
// S.ph: 0 the handle turns, 1 drawn back, 2 thrown, 3 held out a moment.
const P12_WN=9;                                           // points along the whip, the handle's end first
function p12whipNew(f){
  const S=f.s,c=dcos(f.ang),s=dsin(f.ang),seg=S.len/(P12_WN-1);
  S.wx=[];S.wy=[];S.ox=[];S.oy=[];                        // where each point is, from the fighter's middle, now and a step ago
  for(let k=0;k<P12_WN;k++){const d=f.r+9+seg*k;S.wx.push(c*d);S.wy.push(s*d);S.ox.push(c*d);S.oy.push(s*d)}
}
// one step of the thong. wave: how many of its points, counted from the handle, are being pulled into the handle's
// line (0 = none: it only trails)
function p12whipStep(f,e,wave){
  const S=f.s,X=S.wx,Y=S.wy,OX=S.ox,OY=S.oy,N=P12_WN,seg=S.len/(N-1),c=dcos(f.ang),s=dsin(f.ang),H=f.r+9,own=f.r+1.5;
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
// where the rival will be in t seconds, seen from the Lasher (both keep their pace; walls are not reckoned)
function p12ahead(f,e,t){
  const se=(e.stunT>0?0:e.slowT>0?.6:1)*t,sf=(f.slowT>0?.6:1)*t;
  return [p12clamp(e.x+e.vx*se+e.kx*Math.min(t,.2),e.r)-p12clamp(f.x+f.vx*sf,f.r),p12clamp(e.y+e.vy*se+e.ky*Math.min(t,.2),e.r)-p12clamp(f.y+f.vy*sf,f.r)];
}
BEHAVE.lasher={
  init(f){const S=f.s;S.len=52+5*f.sig;S.say=0;S.slam=0;S.pkx=0;S.pky=0;S.ph=0;S.pt=0;S.ct=.8;S.w=0;S.sp=0;S.side=1;S.ca=0;S.kt=0;S.hit=0;p12whipNew(f)},
  tick(f,e,m,rage){
    const D=FIGHTERS.lasher,S=f.s,N=P12_WN,up=1+.2*f.sig,there=!e.gone&&e.hp>0&&!f.gone,H=f.r+9;
    if(!S.sp){S.sp=f.spin;S.w=f.spin*f.spdMul*f.dir;f.spin=0}        // the handle is held from here on, and turned by this class
    p12slam(f,e,m,rage,.5*up);
    if(S.say>0)S.say-=DT;
    if(S.ct>0)S.ct-=DT;
    let wave=0;
    if(S.ph===0){
      p12turn(f,f.ang+f.dir,8,S.sp*f.spdMul,40);
      if(S.ct<=0&&there){
        const p=p12ahead(f,e,.4),d=dhyp(p[0],p[1]);
        if(d>e.r+H+S.len*.6&&d<H+S.len+e.r-2){S.ph=1;S.pt=.2;S.side=p12ad(f.ang,f.aim)>=0?1:-1}       // it will be at the tip's distance: cast
      }
    }else if(S.ph===1){
      p12turn(f,f.aim+S.side*2.1,14,15,170);
      if((S.pt-=DT)<=0){const p=p12ahead(f,e,.2);S.ph=2;S.kt=0;S.hit=0;S.ca=datan2(p[1],p[0])}
    }else{
      p12turn(f,S.ca,30,28,520);
      S.kt+=DT;wave=S.ph===3?N:1+S.kt/.022;
      if(S.ph===2&&S.kt>=.2){
        const tip={x:f.x+S.wx[N-1],y:f.y+S.wy[N-1]};        // the tip snaps out: the crack is heard, hit or miss
        S.ph=3;S.pt=.15;
        m.events.push({k:'fx',n:'flash',x:tip.x,y:tip.y,r:14,i:f.i});
        p12snd(m,f,'whip',1.1,1,tip);
      }else if(S.ph===3&&(S.pt-=DT)<=0){S.ph=0;S.ct=(2.5-.25*f.sig)/f.spdMul}
    }
    p12whipStep(f,e,wave);
    if(!there)return;
    const X=S.wx,Y=S.wy,ex=e.x-f.x,ey=e.y-f.y;
    // the crack: the tip, stretched well out, on the rival, as the cast lands
    if(S.ph>=2&&S.kt>.13&&!S.hit){
      for(let k=N-1;k>=N-2;k--){
        if(dhyp(X[k]-ex,Y[k]-ey)>=e.r+5||dhyp(X[k]-X[0],Y[k]-Y[0])<S.len*.55)continue;
        const hp={x:f.x+X[k],y:f.y+Y[k]};
        S.hit=1;f.cd=D.cd/f.spdMul;
        m.events.push({k:'fx',n:'shards',x:hp.x,y:hp.y,num:8,col:'#ffffff',lo:100,hi:280,life:.2,size:1.6,grav:0,i:f.i});
        m.events.push({k:'fx',n:'flash',x:hp.x,y:hp.y,r:26,i:f.i});
        m.events.push({k:'fx',n:'shake',r:3.5});
        if(S.say<=0){S.say=1.6;m.events.push({k:'text',x:hp.x,y:hp.y,txt:'Crack',col:'#fff4c2',i:f.i})}
        m.hurt(e,D.dmg*2.4*up*f.dmgMul*rage,f);
        m.knock(e,f,2.6);S.slam=.75;S.pkx=e.kx;S.pky=e.ky;
        return;
      }
    }
    if(f.cd>0)return;
    for(let k=2;k<N;k++)if(dhyp(X[k]-ex,Y[k]-ey)<e.r+3.2){f.cd=D.cd/f.spdMul;m.hurt(e,D.dmg*.2*f.dmgMul*rage,f);return}      // a lash: the thong only stings
  }};

// Blademaster (round 2: renamed from Swordsaint; nothing else changed). Swords in a ring round it. In turn each flies
// straight at where the rival is, strikes if it gets there, and comes back to its place (harmless on the way back). A
// sword in the ring cuts whatever touches it.
BEHAVE.blademaster={
  init(f){
    const S=f.s,n=4+f.sig;
    S.sw=[];S.rot=0;S.t=1;S.next=0;
    for(let k=0;k<n;k++)S.sw.push({a:k/n*6.2832,st:0,x:f.x,y:f.y,an:0,vx:0,vy:0,d:0,cd:0});
  },
  tick(f,e,m,rage){
    const D=FIGHTERS.blademaster,S=f.s,Q=S.sw,n=Q.length,R=f.r+14;
    S.rot+=2.4*f.spdMul*DT;
    S.t-=DT;
    if(S.t<=0&&!e.gone&&!f.gone){
      for(let j=0;j<n;j++){
        const q=Q[(S.next+j)%n];
        if(q.st!==0)continue;
        const dx=e.x-q.x,dy=e.y-q.y,d=dhyp(dx,dy)||1;
        q.st=1;q.vx=dx/d*380;q.vy=dy/d*380;q.an=datan2(dy,dx);q.d=d+26;
        S.next=(S.next+j+1)%n;S.t=3.6/n/f.spdMul;
        m.events.push({k:'shot',x:q.x,y:q.y,i:f.i,quiet:1});
        break;
      }
    }
    for(const q of Q){
      if(q.cd>0)q.cd-=DT;
      const sa=S.rot+q.a,c=dcos(sa),s=dsin(sa),hx=f.x+c*R,hy=f.y+s*R;      // its place in the ring
      if(q.st===0){
        q.x=hx;q.y=hy;q.an=sa;
        if(q.cd<=0&&!e.gone&&!f.gone&&distPS(e.x,e.y,f.x+c*(f.r+4),f.y+s*(f.r+4),f.x+c*(f.r+24),f.y+s*(f.r+24))<e.r+2){
          q.cd=.5;
          m.events.push({k:'fx',n:'sparks',x:f.x+c*(f.r+20),y:f.y+s*(f.r+20),num:4,col:'#ffffff',lo:60,hi:170,life:.2,i:f.i});
          m.hurt(e,D.dmg*.5*f.dmgMul*rage,f);
        }
      }else if(q.st===1){
        q.x+=q.vx*DT;q.y+=q.vy*DT;q.d-=380*DT;
        if(!e.gone&&dhyp(q.x-e.x,q.y-e.y)<e.r+7){
          q.st=2;
          m.events.push({k:'fx',n:'sparks',x:q.x,y:q.y,num:5,col:'#ffffff',lo:70,hi:200,life:.2,i:f.i});
          m.hurt(e,D.dmg*f.dmgMul*rage,f);
        }else if(q.d<=0||q.x<4||q.x>AW-4||q.y<4||q.y>AW-4)q.st=2;
      }else{
        const dx=hx-q.x,dy=hy-q.y,d=dhyp(dx,dy)||1,sp=430*DT;
        if(d<=sp+3){q.st=0;q.x=hx;q.y=hy;q.an=sa}
        else{q.x+=dx/d*sp;q.y+=dy/d*sp;q.an=datan2(q.y-f.y,q.x-f.x)}        // drawn back hilt first, still pointing away
      }
    }
  }};

// Star Knight: a rival's plain shot that comes to the blade is sent back at the rival as the Star Knight's own. And
// every few seconds, with the rival close, a wave of force throws it away; a wall in its path hurts it again.
BEHAVE.starknight={
  init(f){const S=f.s;S.t=2.2;S.slam=0;S.pkx=0;S.pky=0;S.say=0;S.push=0;S.pa=0;S.hum=0},
  tick(f,e,m,rage){
    const D=FIGHTERS.starknight,S=f.s,up=1+.15*f.sig;
    if(S.say>0)S.say-=DT;
    if(S.push>0)S.push-=DT;
    if(S.hum>0)S.hum-=DT;
    if(m.bullets.length&&!f.gone){
      const G=segs(f);
      for(const q of m.bullets){
        if(q.own===f.i)continue;
        const nx=q.x+q.vx*DT,ny=q.y+q.vy*DT;              // where the shot will be when the game next looks at it
        for(const g of G){
          if(g[6])continue;                               // only the blade of light; a steel blade just stops a shot
          if(distPS(nx,ny,g[0],g[1],g[2],g[3])>=6.5&&distPS(q.x,q.y,g[0],g[1],g[2],g[3])>=6.5)continue;
          const sp=dhyp(q.vx,q.vy)||330,dx=e.x-q.x,dy=e.y-q.y,d=dhyp(dx,dy)||1;
          q.own=f.i;q.vx=dx/d*sp;q.vy=dy/d*sp;q.d=D.dmg*.6;
          m.events.push({k:'fx',n:'sparks',x:q.x,y:q.y,num:6,col:'#ffffff',dir:datan2(dy,dx),spread:1.6,lo:90,hi:260,life:.22,i:f.i});
          m.events.push({k:'fx',n:'flash',x:q.x,y:q.y,r:12,i:f.i});
          if(S.hum<=0){S.hum=.15;p12snd(m,f,'saber',.8,1.35,q)}
          if(S.say<=0){S.say=2;m.events.push({k:'text',x:q.x,y:q.y,txt:'Deflected',col:'#bfeaff',i:f.i})}
          break;
        }
      }
    }
    p12slam(f,e,m,rage,.8*up);
    if(S.t>0){S.t-=DT;return}
    if(e.gone||f.gone||!(e.hp>0)||gap(e,f)>f.r+e.r+30)return;
    S.t=(4-.5*f.sig)/f.spdMul;S.push=.2;S.pa=datan2(e.y-f.y,e.x-f.x);
    m.events.push({k:'fx',n:'shards',x:f.x+dcos(S.pa)*f.r,y:f.y+dsin(S.pa)*f.r,num:14,col:'#b9b4a8',dir:S.pa,spread:1.2,lo:200,hi:460,life:.34,size:2.2,grav:0,jit:f.r,i:f.i});
    m.events.push({k:'fx',n:'sparks',x:f.x+dcos(S.pa)*f.r,y:f.y+dsin(S.pa)*f.r,num:8,col:'#ffffff',dir:S.pa,spread:1.2,lo:260,hi:520,life:.2,size:1.5,i:f.i});
    m.events.push({k:'fx',n:'flash',x:e.x-dcos(S.pa)*e.r,y:e.y-dsin(S.pa)*e.r,r:22,i:f.i});
    m.events.push({k:'fx',n:'shake',r:2.5});
    p12snd(m,f,'rail',.9,.7);
    m.hurt(e,D.dmg*.6*up*f.dmgMul*rage,f);
    m.knock(e,f,2.2);S.slam=.6;S.pkx=e.kx;S.pky=e.ky;
  }};

// Dark Lord: wherever the rival is, it is seized and held still, squeezed three times, then thrown away from the Dark
// Lord; a wall in its path hurts it again. Build 117: the hold has a cause that is seen. Until then the rival simply
// stopped dead, from across the arena, with nothing joining the two. Now a dark arm goes out from the Dark Lord (its
// hand, S.ax, S.ay, flies at the rival, fast, and follows it), and the rival is seized only when the hand gets there;
// the arm stays stretched between the two for as long as it holds (the Dark Lord itself goes on bouncing), throws the
// rival, and is drawn back in. A hand that has not caught its rival in a little over a second is drawn back.
// S.ph: 0 nothing out, 1 the arm is reaching, 2 it has its rival, 3 it is being drawn back in.
const P12_ARM=620;                                        // how fast the hand flies
// one step of the arm being drawn back in (the rules', and the art's when a fight has ended)
function p12armBack(f){
  const S=f.s,dx=f.x-S.ax,dy=f.y-S.ay,d=dhyp(dx,dy)||1,sp=P12_ARM*1.5*DT;
  if(d<=f.r+sp){S.ph=0;S.ax=f.x;S.ay=f.y}else{S.ax+=dx/d*sp;S.ay+=dy/d*sp}
}
BEHAVE.darklord={
  init(f){const S=f.s;S.t=3;S.hold=0;S.n=0;S.slam=0;S.pkx=0;S.pky=0;S.len=.9+.2*f.sig;S.ph=0;S.ax=f.x;S.ay=f.y;S.at=0},
  tick(f,e,m,rage){
    const D=FIGHTERS.darklord,S=f.s;
    p12slam(f,e,m,rage,.7);
    if(S.ph===3)p12armBack(f);
    else if(S.ph===1){
      if(e.gone||f.gone||!(e.hp>0)){S.ph=3;return}
      const dx=e.x-S.ax,dy=e.y-S.ay,d=dhyp(dx,dy)||1,sp=P12_ARM*DT;
      if(d>e.r+sp){
        S.ax+=dx/d*sp;S.ay+=dy/d*sp;
        if((S.at+=DT)>1.2){S.ph=3;S.t=Math.min(S.t,1.5)}  // it never got there: drawn back, and tried again soon
        return;
      }
      S.ph=2;S.hold=S.len;S.n=0;                          // the hand has it
      e.stunT=Math.max(e.stunT,S.len);
      m.events.push({k:'text',x:e.x,y:e.y-e.r,txt:'Gripped',col:'#c9b8ff',i:f.i});
      p12snd(m,f,'dark',1,1,e);
      return;
    }
    if(S.hold>0){
      S.hold-=DT;S.ax=e.x;S.ay=e.y;
      if(e.gone||!(e.hp>0)){S.hold=0;S.ph=3;return}
      while(S.n<3&&S.len-S.hold>=S.len*(S.n+1)/4){
        S.n++;
        m.events.push({k:'fx',n:'shards',x:e.x,y:e.y,num:4,col:'#2a2238',jit:e.r*1.6,lo:30,hi:110,i:f.i});
        p12snd(m,f,'stone',.55,1+.12*S.n,e);
        m.hurt(e,D.dmg*.35*f.dmgMul*rage,f);
      }
      if(S.hold>0)return;
      S.ph=3;
      if(!(e.hp>0))return;
      if(e.stunT<.06)e.stunT=0;                           // let go, and thrown the same instant
      m.events.push({k:'fx',n:'shake',r:3});
      p12snd(m,f,'whoosh',.9,.7,e);
      m.knock(e,f,2);S.slam=.7;S.pkx=e.kx;S.pky=e.ky;
      return;
    }
    if(S.t>0){S.t-=DT;return}
    if(S.ph||e.gone||f.gone||!(e.hp>0))return;
    S.t=(5.5-.4*f.sig)/f.spdMul;S.ph=1;S.at=0;           // the arm goes out, from the side of it its rival is on
    S.ax=f.x+dcos(f.aim)*f.r;S.ay=f.y+dsin(f.aim)*f.r;
    p12snd(m,f,'swish',.8,.6);
  }};

// Blue Guy (round 2: "Should be more chaotic and funny but more understandably realistic movement"). The blinking is
// gone: it moves like a body. It is a wild brawler that windmills both fists as it bounces about. Build 117 (the owner:
// "it's weird when they start drifting or moving towards the rival autonomously"): it no longer weaves, curls away,
// turns to face its rival, steers its run or sways when dazed; its course is only ever changed by a wall, its rival or
// a blow. When its wind is back it waits for its chance: the moment its rival is going to cross the line it is
// ALREADY running along (p12chance), it leans back (slows, fists cocked: a third of a second), then runs headlong
// straight on along that same line, far faster than it walks. If it gets there it does not bounce off: it ploughs on
// the way it was running, and a flurry of three to five punches drives the rival along in front of it (each punch
// knocks the rival on ahead), the last of which sends the rival flying (and into a wall for more). If the rival has
// got out of the way, it runs into the wall and comes off it dazed for a second: slow, stars round its head, and hurt
// half as much again by whatever hits it then. (Running in and punching, it takes three tenths less from a blow:
// without that it could not afford to close with anything that hurts to touch.)
// S.ph: 0 roaming, 1 leaning back, 2 the run, 3 the flurry, 4 dazed. S.dx, S.dy: the way its fists are pointed (the way
// it is going as it leans back and runs; at its rival in the flurry). S.hx, S.hy: the way it was running, a step ago.
function p12rest(f,m){const S=f.s;S.ph=0;S.t=Math.max(.3,.4+m.rnd()*.9-.15*f.sig)/f.spdMul}      // how long until its wind is back; then it waits for its chance (about two seconds, never the same)
BEHAVE.blueguy={
  init(f,m){const S=f.s;S.ph=0;S.t=.9+m.rnd()*.8;S.pt=0;S.wa=0;S.wr=5.5;S.sf=1;S.ln=0;S.jab=0;S.n=0;S.pc=0;S.arm=0;S.pu=0;S.dx=f.i?-1:1;S.dy=0;S.hx=S.dx;S.hy=0;S.slam=0;S.pkx=0;S.pky=0},
  tick(f,e,m,rage){
    const D=FIGHTERS.blueguy,S=f.s,up=1+.15*f.sig,there=!e.gone&&e.hp>0&&!f.gone,sp=dhyp(f.vx,f.vy)||1,hx=f.vx/sp,hy=f.vy/sp;
    p12slam(f,e,m,rage,.5*up);
    if(S.pu>0)S.pu-=DT;
    if(S.ph===0){
      if(S.t>0)S.t-=DT;
      else if(there&&p12chance(f,e,S.sf,.34,.4,2.6,.22,(f.r+e.r)*.85)){S.ph=1;S.pt=.34;S.dx=hx;S.dy=hy;p12snd(m,f,'swish',.9,.7)}      // its rival is about to cross its path
    }else if(S.ph===1){
      S.dx=hx;S.dy=hy;                                    // it leans back from the way it is going, and goes on that way
      if((S.pt-=DT)<=0){
        if(there&&p12chance(f,e,S.sf,0,.4,2.6,.22,f.r+e.r)){S.ph=2;S.pt=1.1;p12snd(m,f,'grunt',.9,1)}
        else{S.ph=0;S.t=.25/f.spdMul}                     // a blow or a bounce has spoilt it: it lets the run go and looks again
      }
    }else if(S.ph===2){
      S.dx=hx;S.dy=hy;
      if((S.pt-=DT)<=0)p12rest(f,m);                      // out of breath
    }else if(S.ph===3){
      if(!there||gap(e,f)>f.r+e.r+46)p12rest(f,m);
      else{
        const d=gap(e,f)||1;
        S.dx=(e.x-f.x)/d;S.dy=(e.y-f.y)/d;                // its fists go at its rival; its body keeps the course it ran in on
        if((S.pc-=DT)<=0){
          const last=--S.n<=0,sd=S.arm?1:-1,px=e.x-S.dx*e.r*.9-S.dy*sd*6,py=e.y-S.dy*e.r*.9+S.dx*sd*6;
          S.arm^=1;S.pc=.12;S.pu=.12;
          m.events.push({k:'fx',n:'flash',x:px,y:py,r:last?22:10,i:f.i});
          if(last){
            m.events.push({k:'fx',n:'shards',x:px,y:py,num:8,col:'#ffffff',dir:datan2(S.dy,S.dx),spread:1.8,lo:120,hi:320,life:.22,size:1.6,grav:0,i:f.i});
            m.events.push({k:'fx',n:'shake',r:4});
          }
          m.hurt(e,D.dmg*(last?1.2:.45)*up*f.dmgMul*rage,f);
          if(last){m.knock(e,f,2.1);S.slam=.7;S.pkx=e.kx;S.pky=e.ky;p12rest(f,m)}
          else if(e.hp>0){const v=f.speed*1.5*(f.slowT>0?.6:1)*1.08;m.push(e,hx*v-e.vx-e.kx,hy*v-e.vy-e.ky)}      // the punch knocks its rival on ahead of it: just faster than the Blue Guy is coming on
        }
      }
    }else if((S.pt-=DT)<=0)p12rest(f,m);                  // dazed: it comes off the wall slowly, the way the wall sent it
    S.hx=hx;S.hy=hy;
    // its fists (S.wa is where they are in their windmill, S.wr how fast that turns) and its pace, all eased
    const wr=S.ph===2?26:S.ph===1?-2:S.ph===4?1:S.ph===3?0:5.5,sf=S.ph===1?.4:S.ph===2?2.6:S.ph===3?1.5:S.ph===4?.3:1;
    S.wr+=(wr-S.wr)*.16;S.wa+=S.wr*DT;S.sf+=(sf-S.sf)*.22;
    S.ln+=((S.ph===1?1:0)-S.ln)*.2;S.jab+=((S.ph===3?1:0)-S.jab)*.35;
  },
  fast:f=>f.s.sf,
  bump(f,e,m){
    const S=f.s;
    if(S.ph!==2||e.gone||!(e.hp>0))return;
    S.ph=3;S.n=3+((m.rnd()*3)|0);S.pc=0;                    // three to five punches
    // It does not bounce off what it has run into: it ploughs on the way it was running (S.hx, S.hy: the game has
    // just turned it, and that is undone), and most of the bounce is taken out of its rival, which its first punch
    // will knock on ahead of it.
    f.vx=S.hx*f.speed;f.vy=S.hy*f.speed;f.kx=0;f.ky=0;
    m.push(e,-e.kx*.75,-e.ky*.75);
  },
  bounce(f,m,x,y,nx,ny){
    const S=f.s;
    if(S.ph!==2)return;
    S.ph=4;S.pt=1.15;
    m.events.push({k:'fx',n:'shards',x,y,num:9,col:'#9a968c',dir:datan2(ny,nx),spread:2.2,lo:60,hi:200,i:f.i});
    m.events.push({k:'fx',n:'flash',x,y,r:18,i:f.i});
    m.events.push({k:'fx',n:'shake',r:3.5});
    p12snd(m,f,'bonk',1,1);p12snd(m,f,'ooh',.8,1);
  },
  guard:f=>f.s.ph===4?1.5:f.s.ph===2||f.s.ph===3?.7:1,   // dazed it is hurt half as much again; running in and punching it hardly feels a blow
  touch:f=>f.s.ph===0?FIGHTERS.blueguy.dmg*.35:0};

// Fat Man (round 2: "Shiuld be able to eat to grow even bigger"; the rule that nothing grows a fighter is lifted for
// him, at the owner's word). Big (31 where a Medium is 22), slow, with more health. A push dies on him almost at
// once. Whatever touches him is hurt by how fast the two were closing, and thrown off. A pie is set down on the floor
// every few seconds (two at most), and it is set down in his way: on the line he is rolling along, off the walls as he
// will come off them, a second or so ahead of him and clear of his rival. He does not go to it (until Build 117 he
// curved toward the nearest pie all fight long, and the owner does not want bodies that steer themselves): he rolls
// on, and eats what he rolls over. A blow that knocks him off his line costs him that pie unless he bounces back onto
// it. A pie he reaches is eaten: a little health back, and for the first five he grows a step (to 46 from 31, eased
// over a few steps of the clock, kept inside the walls), each step heavier, slower, and a harder bounce. A pie his
// rival rolls over first is squashed and gone.
BEHAVE.fatman={
  init(f){const S=f.s;S.r0=31*Math.min(1,f.r/22);f.r=S.r0;S.rt=S.r0;f.max*=1+.1*f.sig;f.hp=f.max;S.cl=0;S.bt=0;S.n=0;S.v0=f.speed;S.food=[];S.eat=[];S.t=1.2},
  tick(f,e,m){
    const S=f.s,F=S.food,dx=e.x-f.x,dy=e.y-f.y,d=dhyp(dx,dy)||1;
    f.kx*=.6;f.ky*=.6;
    if(S.bt>0)S.bt-=DT;
    for(let i=S.eat.length-1;i>=0;i--)if((S.eat[i].t+=DT)>.3)S.eat.splice(i,1);
    S.cl=Math.max(0,((f.vx+f.kx-e.vx-e.kx)*dx+(f.vy+f.ky-e.vy-e.ky)*dy)/d);       // how fast they are closing, before they meet
    if(f.r<S.rt){f.r=Math.min(S.rt,f.r+Math.max(.03,(S.rt-f.r)*.09));f.x=p12clamp(f.x,f.r);f.y=p12clamp(f.y,f.r)}
    if((S.t-=DT)<=0){
      S.t=.4;
      if(F.length<2){
        // where his middle will be when he has rolled `far` further, at the size he is growing to
        const sp=dhyp(f.vx,f.vy)||1,far=110+m.rnd()*100,lo=Math.max(f.r,S.rt),hi=AW-lo;
        let x=f.x+f.vx/sp*far,y=f.y+f.vy/sp*far;
        for(let k=0;k<2;k++){if(x<lo)x=2*lo-x;else if(x>hi)x=2*hi-x;if(y<lo)y=2*lo-y;else if(y>hi)y=2*hi-y}
        if(dhyp(x-f.x,y-f.y)>f.r+26&&dhyp(x-e.x,y-e.y)>e.r+34&&(!F.length||dhyp(x-F[0].x,y-F[0].y)>60)){
          F.push({x,y,t:0});S.t=3.4/f.spdMul;p12snd(m,f,'pop',.45,1.3,{x,y});
        }
      }
    }
    for(let i=F.length-1;i>=0;i--){
      const q=F[i],df=dhyp(q.x-f.x,q.y-f.y);
      q.t+=DT;
      if(q.t>.3&&!f.gone&&df<f.r+6){                      // eaten
        const heal=Math.min(f.max-f.hp,f.max*.05);
        if(S.n<5){S.n++;S.rt=S.r0*(1+.095*S.n);f.speed=S.v0*(1-.04*S.n);m.renorm(f);m.events.push({k:'text',x:f.x,y:f.y-f.r,txt:'Bigger',col:'#ffd9a0',i:f.i})}
        if(heal>.5){f.hp+=heal;m.events.push({k:'heal',x:f.x,y:f.y-f.r,dmg:heal,i:f.i})}
        S.eat.push({x:q.x-f.x,y:q.y-f.y,t:0});            // for the art: where it was, from his middle, as it goes in
        m.events.push({k:'fx',n:'shards',x:q.x,y:q.y,num:6,col:'#d9a35c',lo:30,hi:110,life:.4,size:1.6,i:f.i});
        p12snd(m,f,'gulp',1,1-.05*S.n);
        F.splice(i,1);continue;
      }
      if(q.t>.3&&!e.gone&&e.hp>0&&dhyp(q.x-e.x,q.y-e.y)<e.r+5){           // the rival got there first
        m.events.push({k:'fx',n:'shards',x:q.x,y:q.y,num:9,col:'#d9a35c',lo:40,hi:150,life:.45,size:1.8,i:f.i});
        m.events.push({k:'fx',n:'drops',x:q.x,y:q.y,num:6,col:'#a33a2a',jit:6,i:f.i});
        p12snd(m,f,'goo',.6,1.1,q);
        F.splice(i,1);continue;
      }
      if(q.t>10)F.splice(i,1);
    }
  },
  touch:f=>FIGHTERS.fatman.dmg*(.6+Math.min(400,f.s.cl)/300)*(1+.15*f.sig)*(1+.13*f.s.n),
  bump(f,e,m){
    const S=f.s;
    if(S.bt>0||e.gone||f.stunT>0)return;
    S.bt=.25;m.knock(e,f,1.5*(1+.15*f.sig)*(1+.1*S.n));
  }};

// ---------- art ----------
// Fighters are balls of painted stone drawn by the game; this half adds only what each class carries or leaves in the
// arena. Weapons are the game's model pictures (through ART); the blades of light, the whip, the trees, the claws and
// the marks are drawn here, flat and hard-edged. Everything draws with g, the current context, in arena units.
const P12={HILT:'#2c3038',HILT_HI:'#7b8592',ROPE:'#4a2d1a',ROPE_HI:'#8f5f35',GRIP:'#1f1510',GRIP_HI:'#5e4126',CRACKER:'#eadfc6',CLAW:'#191422',CLAW_HI:'#54466f',
  FIST:'#7fa2ff',FIR:['#173a22','#2c6336','#3a7a40','#5aa257'],
  LX:.64,LY:.77};                                         // LX, LY: the way shadows fall (the lamp is top left)
const P12_TAU=6.2832;
// The pictures this pack uses. brawl-art.js loads after this file, so this cannot be done at the top: it is tried now,
// then a few times a second until the page has ART, and again from each class's own drawing.
let p12set=false;
function p12art(){
  if(p12set)return true;
  let A=null;
  try{A=ART}catch(err){return false}                     // not there yet (or, in the tests, declared further down the same script)
  if(!A||!A.ok||!A.HELD||!A.use)return false;
  p12set=true;
  ART.HELD.assassin='dagger';                             // (the Duelist's sword is drawn here, in its over(): the game sets a held weapon into the ball, and this one is thrust out of it)
  ART.use('assassin',['dagger']);ART.use('duelist',['sword4']);ART.use('execut',['axe']);ART.use('jack',['axe']);ART.use('blademaster',['sword4']);
  ART.use('starknight',['sword4']);ART.use('darklord',['sword4']);ART.use('fatman',['pie']);
  for(const n of ['dagger','sword4','axe','pie'])ART.strip(n);
  return true;
}
if(!p12art()&&typeof document!=='undefined'&&typeof setInterval==='function'){let p12n=0;const p12iv=setInterval(()=>{if(p12art()||++p12n>600)clearInterval(p12iv)},10)}
const p12pic=n=>p12art()?ART.strip(n):null;
const p12foe=(f,m)=>{const e=m&&m.f?m.f[1-f.i]:null;return e&&e.hp>0&&!e.gone?e:null};
const p12now=()=>typeof NOW==='number'?NOW:0;
// a small white four-pointed glint: the only light there is
function p12glint(x,y,r){
  const w=r*.2;
  g.fillStyle='#ffffff';g.beginPath();g.moveTo(x,y-r);g.lineTo(x+w,y-w);g.lineTo(x+r,y);g.lineTo(x+w,y+w);g.lineTo(x,y+r);g.lineTo(x-w,y+w);g.lineTo(x-r,y);g.lineTo(x-w,y-w);g.closePath();g.fill();
}
// Standing down (Build 117). The page calls rest(f,m,won,t,first) every step after a fight is decided, for both
// fighters (brawl-app.js, coast). The rules have stopped by then, so whatever a class was in the middle of would stay
// as it was: each rest below puts that away. What is on the floor or on the rival goes; the winner keeps its weapon and
// what it has earned, and is left moving as it does with nobody to fight. Nothing here can change a result.
// P12_NONE is nobody: a class whose own things must keep moving (the Blademaster's swords) is stepped against it.
const P12_NONE={gone:true,hp:0,max:1,x:-9999,y:-9999,vx:0,vy:0,kx:0,ky:0,r:0,i:-1,arms:[],stunT:0,slowT:0,speed:0};
// a weapon that was being held (on guard, raised, drawn back, in its stroke) is let go: eased back into its whirl by
// the rules' own p12free, after which the page spins it as before
function p12letgo(f){const S=f.s;if(S.ph&&p12free(f))S.ph=0}

// Assassin: its daggers stand in the rival where each hit landed, hilt out, the blade gone into the ball; knocked out,
// they lie on the floor round it for a moment and fade.
LOOKS.assassin={
  under(f){
    p12art();
    const T=p12pic('dagger'),al=g.globalAlpha;
    for(const q of f.s.fall){
      const a=al*Math.min(1,(1.6-q.t)/.5);
      if(T)ART.drawAt(g,T,q.x,q.y,q.rot,25,a,{mid:true,lift:1.2});
      else{g.globalAlpha=a;g.lineCap='round';g.strokeStyle='#c9d0d6';g.lineWidth=1.6;g.beginPath();g.moveTo(q.x-Math.cos(q.rot)*7,q.y-Math.sin(q.rot)*7);g.lineTo(q.x+Math.cos(q.rot)*7,q.y+Math.sin(q.rot)*7);g.stroke()}
    }
    g.globalAlpha=al;
  },
  top(f,m){
    const S=f.s,e=p12foe(f,m);
    if(!e||!S.dg.length)return;
    const T=p12pic('dagger'),al=g.globalAlpha,len=25;
    for(const q of S.dg){
      const k=Math.min(1,q.t/.09),c=Math.cos(q.a),s=Math.sin(q.a),d=e.r+len*(.62+.3*(1-k)*(1-k));      // driven in over its first few frames
      if(T)ART.drawAt(g,T,e.x+c*d,e.y+s*d,q.a+Math.PI,len,al,{cut:e,lift:e.r*.4});
      else{g.lineCap='round';g.strokeStyle='#3a2a1e';g.lineWidth=2.4;g.beginPath();g.moveTo(e.x+c*d,e.y+s*d);g.lineTo(e.x+c*(e.r+3),e.y+s*(e.r+3));g.stroke();g.strokeStyle='#c9d0d6';g.lineWidth=1.8;g.beginPath();g.moveTo(e.x+c*(e.r+3),e.y+s*(e.r+3));g.lineTo(e.x+c*e.r,e.y+s*e.r);g.stroke()}
    }
    g.globalAlpha=al;
  },
  // the daggers in the rival go with it; those lying on the floor fade (half a second); with nothing to hunt it
  // twirls its dagger, as the rules have it when its rival is out of sight
  rest(f,m,won){
    const S=f.s;
    S.dg.length=0;
    for(let i=S.fall.length-1;i>=0;i--){
      const q=S.fall[i];
      if(q.t<1.1)q.t=1.1;
      q.t+=DT;q.x=p12clamp(q.x+q.vx*DT,5);q.y=p12clamp(q.y+q.vy*DT,5);q.rot+=q.vr*DT;q.vx*=.88;q.vy*=.88;q.vr*=.88;
      if(q.t>1.6)S.fall.splice(i,1);
    }
    if(won&&f.hp>0&&S.b)p12turn(f,f.ang+f.dir,6,S.sp*f.spdMul,60);
  }};

// Duelist: its sword, the game's plain one, always at its own size. The rules lengthen and shorten its arm for the
// lunge (S.l is each arm's own length): the sword is not stretched, it is slid along its line by the difference, so it
// is drawn back into the ball before the lunge and thrust right out of it in the lunge, hilt and all. While its parry
// is ready, a small white glint sits on the sword's guard. (On guard and the rest are the sword itself, turned by
// the rules.)
LOOKS.duelist={
  under(){p12art()},
  arm(){},                                                 // drawn in over(), after the ball, like every held weapon
  over(f){
    const S=f.s,T=p12pic('sword4'),al=g.globalAlpha,r=f.r;
    for(let i=0;i<f.arms.length;i++){
      const A=f.arms[i];
      if(A.extra)continue;
      const an=f.ang*A.rate+A.a,c=Math.cos(an),s=Math.sin(an),L=S.l&&S.l[i]!==undefined?S.l[i]:A.l,off=A.l-L;
      if(T)ART.drawAt(g,T,f.x+c*(r*.9+off),f.y+s*(r*.9+off),an,L+r*.1,al,{cut:f,lift:r*.5});
      else{g.lineCap='round';g.strokeStyle='#d7dde2';g.lineWidth=2.2;g.beginPath();g.moveTo(f.x+c*(r+Math.max(0,off)),f.y+s*(r+Math.max(0,off)));g.lineTo(f.x+c*(r+A.l),f.y+s*(r+A.l));g.stroke()}
      g.globalAlpha=al;
      if(S.t>0)continue;
      const d=r+2.6+L*.02+Math.max(0,off);
      p12glint(f.x+c*d,f.y+s*d,3+.5*Math.sin(p12now()*7));
    }
  },
  // on guard, drawn back or in its lunge: the sword is drawn home and let go into its whirl
  rest(f,m,won){
    const S=f.s;
    if(!won||!(f.hp>0)||!S.b)return;
    if(S.ph)p12sheath(f);
    p12letgo(f);
    p12thrust(f,0);
  }};

// The axe (Executioner, Lumberjack). Its picture has the haft leaning across its frame, so set into the ball the usual
// way the haft would stand off the arm's line; here it is turned by that lean, so the haft runs straight out along the
// arm (which is what the rules hit with) and the bearded blade hangs to one side of it (the arm's head). Drawn after
// the ball and cut off where it enters it, like every held weapon.
const P12_TILT=.31;
function p12axe(f,A,o){
  const T=p12pic('axe');if(!T)return false;
  const an=f.ang*A.rate+A.a,r=f.r;
  ART.drawAt(g,T,f.x+Math.cos(an)*r*.9,f.y+Math.sin(an)*r*.9,an+P12_TILT,A.l+r*.1,g.globalAlpha,o||{cut:f,lift:r*.5});
  return true;
}
// the same axe drawn in code, for when its picture has not arrived (and for the tests): a haft and a steel blade
function p12axeDrawn(f,A,x1,y1,x2,y2,an){
  if(p12pic('axe'))return;
  const c=Math.cos(an),s=Math.sin(an),l=A.l,at=(u,w)=>[x1+c*l*u-s*l*w,y1+s*l*u+c*l*w];
  g.lineCap='round';g.strokeStyle='#6f4d30';g.lineWidth=2.2;g.beginPath();g.moveTo(x1-c*4,y1-s*4);g.lineTo(x2,y2);g.stroke();
  const P=[at(.8,0),at(.5,.16),at(.62,.42),at(.9,.56),at(1,.3),at(1,0)];
  g.fillStyle='#b9c0c8';g.beginPath();g.moveTo(P[0][0],P[0][1]);for(let k=1;k<P.length;k++)g.lineTo(P[k][0],P[k][1]);g.closePath();g.fill();
}

// one stroke of a broad brush from (ax,ay) to (bx,by), w each side: flat, with its ends cut on the slant
function p12brush(ax,ay,bx,by,w,col){
  const dx=bx-ax,dy=by-ay,d=Math.hypot(dx,dy);if(d<.5)return;
  const ux=dx/d,uy=dy/d,nx=-uy*w,ny=ux*w,k=w*.9;
  g.fillStyle=col;g.beginPath();g.moveTo(ax+nx+ux*k,ay+ny+uy*k);g.lineTo(bx+nx,by+ny);g.lineTo(bx-nx-ux*k,by-ny-uy*k);g.lineTo(ax-nx,ay-ny);g.closePath();g.fill();
}
// the skull the Necromancer's minions wear, flat: dark sockets, a dark line round it, then its colour
let p12skullPath=null;
function p12skull(x,y,sz,col){
  try{if(!p12skullPath&&typeof Path2D!=='undefined'&&typeof EMBLEMS!=='undefined'&&EMBLEMS.skull)p12skullPath=new Path2D(EMBLEMS.skull.d)}catch(err){p12skullPath=null}
  const P=p12skullPath;
  if(!P){g.fillStyle=col;g.beginPath();g.moveTo(x,y-sz*.5);g.lineTo(x+sz*.4,y);g.lineTo(x,y+sz*.5);g.lineTo(x-sz*.4,y);g.closePath();g.fill();return}
  g.save();g.translate(x,y);g.scale(sz/512,sz/512);g.translate(-256,-256);
  g.fillStyle='#1a0507';g.beginPath();g.ellipse(256,252,152,132,0,0,P12_TAU);g.fill();
  g.lineJoin='round';g.strokeStyle='#1a0507';g.lineWidth=512/sz*1.5;g.stroke(P);
  g.fillStyle=col;g.fill(P);
  g.restore();
}
// Executioner: while the rival is under the line, the rival wears the mark (two strokes of dark red painted across
// its ball, and a red skull hanging over it) and the axe's cutting edge is stained dark red.
LOOKS.execut={
  under(){p12art()},
  arm:p12axeDrawn,
  over(f,m){
    const e=p12foe(f,m),al=g.globalAlpha,r=f.r,red=!!e&&e.hp<e.max*f.s.line;
    for(const A of f.arms){
      if(A.extra||!p12axe(f,A)||!red)continue;
      const an=f.ang*A.rate+A.a+P12_TILT,len=A.l+r*.1,hx=f.x+Math.cos(an-P12_TILT)*r*.9,hy=f.y+Math.sin(an-P12_TILT)*r*.9;
      g.save();
      g.save();g.translate(hx,hy);g.rotate(an);                // the lower part of the blade in its picture, with an uneven upper edge
      g.beginPath();g.moveTo(len*.5,len*.34);g.lineTo(len*.5,len*.02);
      for(let k=1;k<=8;k++)g.lineTo(len*(.5+.07*k),len*(.1+(k%2?.05:-.015)+.012*k));
      g.lineTo(len*1.08,len*.34);g.closePath();
      g.restore();g.clip();
      p12axe(f,A,{tint:'#9c1717',flat:true,cut:f});
      g.restore();
    }
    g.globalAlpha=al;
  },
  top(f,m){
    const S=f.s,e=p12foe(f,m);
    if(!e||!S.on)return;
    const al=g.globalAlpha,r=e.r,t=S.ot,k1=Math.min(1,t/.12),k2=Math.min(1,Math.max(0,(t-.1)/.12)),q=r*.6,w=r*.11;
    g.save();g.beginPath();g.arc(e.x,e.y,r*.965,0,P12_TAU);g.clip();
    g.globalAlpha=al*.92;
    // each stroke is laid on from its top end, the second begun as the first ends; a darker line under each
    if(k1>0){p12brush(e.x-q,e.y-q,e.x-q+2*q*k1,e.y-q+2*q*k1,w*1.45,'#3b070a');p12brush(e.x-q,e.y-q,e.x-q+2*q*k1,e.y-q+2*q*k1,w,'#a0151b')}
    if(k2>0){p12brush(e.x+q,e.y-q,e.x+q-2*q*k2,e.y-q+2*q*k2,w*1.45,'#3b070a');p12brush(e.x+q,e.y-q,e.x+q-2*q*k2,e.y-q+2*q*k2,w,'#a0151b')}
    g.restore();
    // the skull: it drops into place over the rival, then hangs there, rising and falling a little
    const k=Math.min(1,t/.3),ez=1-(1-k)*(1-k)*(1-k),sz=13.5;
    let x=Math.min(AW-8,Math.max(8,e.x)),y=e.y-r-17.5-(1-ez)*10+Math.sin(p12now()*3.1)*1.1;
    if(e.y-r-17.5<9){x=e.x+(e.x<AW-r-18?1:-1)*(r+10);y=Math.max(9,e.y-r*.7)+Math.sin(p12now()*3.1)*1.1}      // no room above the name: it hangs at the rival's shoulder
    g.globalAlpha=al*.4*ez;g.fillStyle='#000000';g.beginPath();g.ellipse(x+P12.LX*5,y+P12.LY*5,sz*.42,sz*.42,0,0,P12_TAU);g.fill();
    g.globalAlpha=al*ez;p12skull(x,y,sz,'#e02a2f');
    g.globalAlpha=al;
  },
  // the mark goes with the rival, and with it the haste it gave; an axe that was raised or in its stroke is let go
  rest(f,m,won){
    f.s.on=0;
    if(won&&f.hp>0)p12letgo(f);
  }};

// A fir tree, drawn at any lean from standing (0, seen from above: tiers of branch tips, widest at the foot) to lying
// flat (a quarter turn, seen from the side: the trunk and each tier's length along it). H is its height, Rb the reach of
// its lowest branches, (dx,dy) the way it leans. black draws only its shape, for a shadow.
function p12firBody(x,y,dx,dy,H,Rb,lean,black){
  const sn=Math.sin(lean),cs=Math.max(0,Math.cos(lean)),px=-dy,py=dx,TN=5,n=9;
  if(sn>.03){                                             // the trunk shows as it leans
    const tl=H*.9*sn,w0=Math.max(1,Rb*.3),w1=Math.max(.5,Rb*.08),sd=(px*P12.LX+py*P12.LY)<0?1:-1;
    g.fillStyle=black?'#000000':'#55391f';
    g.beginPath();g.moveTo(x+px*w0,y+py*w0);g.lineTo(x+dx*tl+px*w1,y+dy*tl+py*w1);g.lineTo(x+dx*tl-px*w1,y+dy*tl-py*w1);g.lineTo(x-px*w0,y-py*w0);g.closePath();g.fill();
    if(!black){                                           // its lit side
      g.fillStyle='#86603a';
      g.beginPath();g.moveTo(x+px*w0*sd,y+py*w0*sd);g.lineTo(x+dx*tl+px*w1*sd,y+dy*tl+py*w1*sd);g.lineTo(x+dx*tl+px*w1*sd*.2,y+dy*tl+py*w1*sd*.2);g.lineTo(x+px*w0*sd*.25,y+py*w0*sd*.25);g.closePath();g.fill();
    }
  }
  for(let i=0;i<TN;i++){
    const u=i/(TN-1),h=H*(.18+.6*u),r=Rb*(1-.7*u),cx=x+dx*h*sn,cy=y+dy*h*sn,tl=H*(.3-.07*u)*sn;
    const tier=(ox,oy,sc)=>{
      g.beginPath();
      for(let j=0;j<n*2;j++){                             // from above: a ring of branch tips, flattened the way it leans
        const a=j/(n*2)*P12_TAU+i*.7,rr=(j%2?r*.62:r)*sc,lx=Math.cos(a)*rr*cs,ly=Math.sin(a)*rr,X=cx+ox+dx*lx+px*ly,Y=cy+oy+dy*lx+py*ly;
        if(j)g.lineTo(X,Y);else g.moveTo(X,Y);
      }
      g.closePath();g.fill();
      if(sn>.03){                                         // from the side: its length, to a point toward the top
        g.beginPath();g.moveTo(cx+ox+px*r*sc,cy+oy+py*r*sc);g.lineTo(cx+ox+dx*tl,cy+oy+dy*tl);g.lineTo(cx+ox-px*r*sc,cy+oy-py*r*sc);g.closePath();g.fill();
      }
    };
    if(black){g.fillStyle='#000000';tier(0,0,1);continue}
    g.fillStyle=P12.FIR[0];tier(P12.LX*1.2,P12.LY*1.2,1.05);            // the shade under each tier
    g.fillStyle=P12.FIR[1+i%2];tier(0,0,1);
    if(cs>.3){g.fillStyle=P12.FIR[3];tier(-P12.LX*r*.24,-P12.LY*r*.24,.42)}      // where the lamp catches it
  }
}
function p12tree(q,al){
  const k=Math.min(1,q.age/P12_TREE.grow),ez=k*k*(3-2*k),H=P12_TREE.len*(.1+.9*ez),Rb=2.4+14.6*ez,top=Math.asin(Math.min(1,(q.L||P12_TREE.len)/P12_TREE.len));
  let lean=0,dx=q.dx,dy=q.dy,fade=1;
  if(q.st===1){const u=Math.min(1,q.t/P12_TREE.fall);lean=top*u*u*(.4+.6*u)}          // it tips slowly, then comes down fast
  else if(q.st===2){lean=top;fade=Math.max(0,Math.min(1,(P12_TREE.lie+P12_TREE.fade-q.t)/P12_TREE.fade))}
  else if(q.bt>0){lean=.07*Math.sin(q.bt*52)*q.bt/.35;dx=1;dy=0;if(lean<0){lean=-lean;dx=-1}}      // struck: it shivers
  const sn=Math.sin(lean),cs=Math.cos(lean);
  // its shadow: standing, the whole tree laid out away from the lamp; lying, its own shape just beside it
  if(cs>.05){g.globalAlpha=al*fade*.36*cs;p12firBody(q.x,q.y,P12.LX,P12.LY,H*.3*cs,Rb*.85,1.5708,true)}
  if(sn>.05){g.globalAlpha=al*fade*.36*sn;p12firBody(q.x+P12.LX*(2+5*cs),q.y+P12.LY*(2+5*cs),dx,dy,H,Rb,lean,true)}
  g.globalAlpha=al*fade;
  if(q.st){                                               // the stump it leaves
    g.fillStyle='#4a321c';g.beginPath();g.arc(q.x,q.y,Rb*.36,0,P12_TAU);g.fill();
    g.fillStyle='#d2b07a';g.beginPath();g.arc(q.x-.5,q.y-.6,Rb*.25,0,P12_TAU);g.fill();
  }
  p12firBody(q.x,q.y,dx,dy,H,Rb,lean,false);
  g.globalAlpha=al;
}
// Lumberjack: the axe in its hand, its trees standing in the arena (under the fighters), and a tree that is falling or
// lying (over them: it comes down on whoever is there).
LOOKS.jack={
  arm:p12axeDrawn,
  under(f){
    p12art();
    const al=g.globalAlpha;
    for(const q of f.s.tr)if(!q.st)p12tree(q,al);
    g.globalAlpha=al;
  },
  over(f){for(const A of f.arms)if(!A.extra)p12axe(f,A)},
  top(f){
    const al=g.globalAlpha;
    for(const q of f.s.tr)if(q.st)p12tree(q,al);
    g.globalAlpha=al;
  },
  // its trees go: one that stands sinks back into the floor the way it grew (under half a second), one that is
  // falling comes down (on nobody) and fades, and so do those already lying. (Its axe only ever whirls: nothing to let go.)
  rest(f,m,won){
    const S=f.s,T=S.tr,G=P12_TREE;
    for(let i=T.length-1;i>=0;i--){
      const q=T[i];
      if(q.st===0){q.bt=0;q.age=Math.min(q.age,G.grow)-DT*G.grow/.45;if(q.age<=0)T.splice(i,1)}
      else if(q.st===1){q.t+=DT;if(q.t>=G.fall){q.st=2;q.t=G.lie}}
      else{if(q.t<G.lie-.25)q.t=G.lie-.25;q.t+=DT;if(q.t>G.lie+G.fade)T.splice(i,1)}      // (a log lies a quarter of a second at most, so the tree that ended the fight is seen)
    }
  }};

// Lasher: a plaited leather whip. A dark grip set into the ball, then a thong that tapers along the line of points the
// rules move (smoothed): dark leather with the lighter strands of the plait crossing it, and a small pale cracker.
LOOKS.lasher={
  back(f){
    const S=f.s,X=S.wx,Y=S.wy;if(!X)return;
    const al=g.globalAlpha,n=X.length,P=[],E=[],a=f.ang,c=Math.cos(a),s=Math.sin(a),r=f.r;
    // a smooth line through the whip's points, four steps to each stretch; it leaves the handle the way the handle points
    const pt=k=>k<0?[f.x+X[0]-c*6,f.y+Y[0]-s*6]:k>=n?[f.x+2*X[n-1]-X[n-2],f.y+2*Y[n-1]-Y[n-2]]:[f.x+X[k],f.y+Y[k]];
    for(let k=0;k<n-1;k++){
      const p0=pt(k-1),p1=pt(k),p2=pt(k+1),p3=pt(k+2);
      for(let j=0;j<4;j++){
        const t=j/4,t2=t*t,t3=t2*t;
        P.push([.5*(2*p1[0]+(p2[0]-p0[0])*t+(2*p0[0]-5*p1[0]+4*p2[0]-p3[0])*t2+(3*p1[0]-p0[0]-3*p2[0]+p3[0])*t3),.5*(2*p1[1]+(p2[1]-p0[1])*t+(2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*t2+(3*p1[1]-p0[1]-3*p2[1]+p3[1])*t3)]);
      }
    }
    P.push(pt(n-1));
    const N=P.length-1;
    for(let k=0;k<=N;k++){                                  // its two edges: stout at the grip, a thread at the tip
      const p=P[k],q=P[Math.min(N,k+1)],o=P[Math.max(0,k-1)],dx=q[0]-o[0],dy=q[1]-o[1],d=Math.hypot(dx,dy)||1,t=k/N,w=.45+2.6*(1-t)*(1-t*.45);
      E.push([p[0]-dy/d*w,p[1]+dx/d*w,p[0]+dy/d*w,p[1]-dx/d*w]);
    }
    const thong=(ox,oy,col)=>{
      g.fillStyle=col;g.beginPath();g.moveTo(E[0][0]+ox,E[0][1]+oy);
      for(let k=1;k<=N;k++)g.lineTo(E[k][0]+ox,E[k][1]+oy);
      for(let k=N;k>=0;k--)g.lineTo(E[k][2]+ox,E[k][3]+oy);
      g.closePath();g.fill();
    };
    g.globalAlpha=al*.4;thong(P12.LX*4.5,P12.LY*4.5,'#000000');           // its shadow on the floor
    g.globalAlpha=al;thong(0,0,P12.ROPE);
    g.fillStyle=P12.ROPE_HI;                                              // the plait: lighter strands, one side then the other
    for(let k=1;k<N-6;k+=2){                                // each a chevron pointing down the thong, as plaited leather lies
      const A=E[k],B=E[k+1],q=P[k+1],o=P[k+2];
      g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1]);g.lineTo(o[0],o[1]);g.lineTo(B[2],B[3]);g.lineTo(A[2],A[3]);g.lineTo(q[0],q[1]);g.closePath();g.fill();
    }
    const T=P[N],U=P[N-1],tx=T[0]-U[0],ty=T[1]-U[1],td=Math.hypot(tx,ty)||1,ux=tx/td,uy=ty/td;      // the cracker: a pale forked end
    g.lineCap='round';g.strokeStyle=P12.CRACKER;g.lineWidth=.9;g.beginPath();
    g.moveTo(T[0],T[1]);g.lineTo(T[0]+ux*3.2-uy*1,T[1]+uy*3.2+ux*1);g.moveTo(T[0],T[1]);g.lineTo(T[0]+ux*3.4+uy*.8,T[1]+uy*3.4-ux*.8);g.stroke();
    g.lineCap='butt';                                       // the grip: dark wood bound with leather, a dull brass collar where the thong begins
    const seg=(d0,d1,w,col,ox,oy)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(f.x+c*d0+(ox||0),f.y+s*d0+(oy||0));g.lineTo(f.x+c*d1+(ox||0),f.y+s*d1+(oy||0));g.stroke()};
    g.globalAlpha=al*.4;seg(r+1,r+10.5,5.6,'#000000',P12.LX*5,P12.LY*5);g.globalAlpha=al;
    seg(r*.8,r+9.4,5.6,P12.GRIP);
    for(const d of [r+1.6,r+4,r+6.4])seg(d,d+1,5.6,P12.GRIP_HI);
    seg(r+9,r+10.6,6.4,'#7d6338');seg(r+9.5,r+10,6.4,'#b0935a');
  },
  // a cast in hand is dropped; the handle goes on turning and the thong goes on trailing after it (the rules' own
  // step of the whip), so it is not carried about stiff in the shape it had at the last blow
  rest(f,m,won){
    const S=f.s;
    S.slam=0;
    if(!won||!(f.hp>0)||!S.wx||!S.sp)return;
    S.ph=0;
    p12turn(f,f.ang+f.dir,8,S.sp*f.spdMul,40);
    p12whipStep(f,m.f[1-f.i],0);
  }};

// Blademaster: its swords, the game's plain sword made small. In the ring they point outward; in flight, along their path.
function p12sword(f,q,lift){
  const T=p12pic('sword4'),c=Math.cos(q.an),s=Math.sin(q.an),al=g.globalAlpha;
  if(T)ART.drawAt(g,T,q.x-c*9.6,q.y-s*9.6,q.an,19.4,al,{lift,ball:f});
  else{g.lineCap='round';g.strokeStyle='#d7dde2';g.lineWidth=1.6;g.beginPath();g.moveTo(q.x-c*10,q.y-s*10);g.lineTo(q.x+c*11,q.y+s*11);g.stroke()}
  g.globalAlpha=al;
}
LOOKS.blademaster={
  under(){p12art()},
  over(f){for(const q of f.s.sw)if(!q.st)p12sword(f,q,4)},
  top(f){if(f.hp>0)for(const q of f.s.sw)if(q.st)p12sword(f,q,8)},
  // its swords are its own and stay with it: the ring goes on turning round it wherever it goes, and a sword that
  // was out flies on to the end of its reach and comes home (the rules' own step, against nobody, so nothing is hit)
  rest(f,m,won){if(won&&f.hp>0)BEHAVE.blademaster.tick(f,P12_NONE,m,1)}};

// A sword of light (round 2: "Make the lightsaber more like a sword/lightsaber like the shape of a sword"), for each of
// the fighter's own arms. The hilt is the plain sword's own (pommel, grip and cross-guard, from its picture; `iron`
// stains it dark). From the guard on, in place of steel, a blade with a sword's outline: straight parallel edges, a
// tapered point, and down its middle a white core split along the ridge into a white face and a paler one. Solid flat
// colour, hard edges, no glow; a small white glint where the blade leaves the guard. It reaches exactly as far as the
// arm does. P12_HILT is how much of the picture's length is hilt.
const P12_HILT=.175;
function p12saber(f,edge,pale,iron){
  p12art();
  const al=g.globalAlpha,r=f.r,T=p12pic('sword4');
  for(const A of f.arms){
    if(A.extra)continue;
    const an=f.ang*A.rate+A.a,c=Math.cos(an),s=Math.sin(an),len=A.l+r*.1,d0=r*.9+len*P12_HILT,d1=r+A.l,hw=2.6,tp=Math.min(8.5,(d1-d0)*.3);
    const at=(d,w)=>[f.x+c*d-s*w,f.y+s*d+c*w];
    const blade=(a0,a1,w0,w1,t,col)=>{                      // from a0 to a1 along the arm, w0 to one side and w1 to the other, the last t of it tapering to the point
      g.fillStyle=col;g.beginPath();
      let p=at(a0,w0);g.moveTo(p[0],p[1]);p=at(a1-t,w0);g.lineTo(p[0],p[1]);p=at(a1,0);g.lineTo(p[0],p[1]);p=at(a1-t,w1);g.lineTo(p[0],p[1]);p=at(a0,w1);g.lineTo(p[0],p[1]);
      g.closePath();g.fill();
    };
    if(T){ART.drawAt(g,T,f.x+c*r*.9,f.y+s*r*.9,an,len,al,{upto:P12_HILT+.008,cut:f,lift:r*.5,tint:iron||null});g.globalAlpha=al}
    else{                                                   // no picture yet: a short dark hilt and a guard
      g.lineCap='butt';g.strokeStyle=P12.HILT;g.lineWidth=4;g.beginPath();g.moveTo(f.x+c*r*.86,f.y+s*r*.86);g.lineTo(f.x+c*(d0-1),f.y+s*(d0-1));g.stroke();
      g.strokeStyle=P12.HILT_HI;g.lineWidth=9;g.beginPath();g.moveTo(f.x+c*(d0-1.4),f.y+s*(d0-1.4));g.lineTo(f.x+c*d0,f.y+s*d0);g.stroke();
    }
    blade(d0-.3,d1,-hw,hw,tp,edge);
    blade(d0+.5,d1-2.6,-hw*.5,0,tp*.62,'#ffffff');
    blade(d0+.5,d1-2.6,0,hw*.5,tp*.62,pale);
    const gp=at(d0+1.6,0);p12glint(gp[0],gp[1],2.5+.5*Math.sin(p12now()*9+f.i*2));
  }
  g.globalAlpha=al;
}
// Star Knight and Dark Lord: the sword of light is drawn after the ball (arm draws nothing, so no steel blade is drawn
// in its place).
LOOKS.starknight={
  arm(){},
  over(f){p12saber(f,'#1fb2f0','#c9f1ff',null)}};

// Dark Lord: the same sword in red, its hilt dark iron. Its grip is seen (Build 117): a long dark arm goes out from
// its ball to its rival, with an open hand of claws at the end of it; when the hand gets there the palm is on the
// rival's near side and four clawed fingers lie over the rival's ball, and tighten at each squeeze; the arm stays
// stretched between the two until the rival is thrown, then is drawn back in. All flat and hard-edged: dark, with a
// paler strip down the side the lamp is on, and its shadow on the floor. Nothing is drawn round the rival: until
// Build 117 it sat in a nine-sided shell of dark crystal, which was there to cover the ice the game cases any frozen
// fighter in (brawl-fx.js now leaves that ice off a rival the Dark Lord is holding).
// A limb from (ax,ay) to (bx,by): w0 and w1 its half-widths at the two ends, bowed to one side by `bow`.
function p12limb(ax,ay,bx,by,w0,w1,bow){
  const dx=bx-ax,dy=by-ay,d=Math.hypot(dx,dy);if(d<1.5)return;
  const al=g.globalAlpha,ux=dx/d,uy=dy/d,nx=-uy,ny=ux,n=12,E=[],lit=(nx*P12.LX+ny*P12.LY)<0?1:-1;
  for(let k=0;k<=n;k++){
    const t=k/n,o=Math.sin(t*Math.PI)*bow,w=w0+(w1-w0)*t,sl=Math.cos(t*Math.PI)*Math.PI*bow/d,tx=ux+nx*sl,ty=uy+ny*sl,tl=Math.hypot(tx,ty)||1;
    E.push([ax+dx*t+nx*o,ay+dy*t+ny*o,-ty/tl*w,tx/tl*w]);
  }
  const band=(ox,oy,a,b,col)=>{                             // the part of it between a and b across it (-1 one edge, 1 the other)
    g.fillStyle=col;g.beginPath();
    for(let k=0;k<=n;k++){const q=E[k],X=q[0]+q[2]*a+ox,Y=q[1]+q[3]*a+oy;if(k)g.lineTo(X,Y);else g.moveTo(X,Y)}
    for(let k=n;k>=0;k--){const q=E[k];g.lineTo(q[0]+q[2]*b+ox,q[1]+q[3]*b+oy)}
    g.closePath();g.fill();
  };
  g.globalAlpha=al*.4;band(P12.LX*5,P12.LY*5,-1,1,'#000000');
  g.globalAlpha=al;band(0,0,-1,1,P12.CLAW);band(0,0,lit*.2,lit*.78,P12.CLAW_HI);
}
// a clawed finger from (x0,y0) to its point (x1,y1), bent through (cx,cy): w its half-width where it leaves the palm
function p12finger(x0,y0,cx,cy,x1,y1,w){
  const n=7,L=[],R=[];
  for(let k=0;k<=n;k++){
    const t=k/n,u=1-t,x=u*u*x0+2*u*t*cx+t*t*x1,y=u*u*y0+2*u*t*cy+t*t*y1,tx=2*u*(cx-x0)+2*t*(x1-cx),ty=2*u*(cy-y0)+2*t*(y1-cy),tl=Math.hypot(tx,ty)||1,h=w*(1-t*t*.94);
    L.push([x-ty/tl*h,y+tx/tl*h]);R.push([x+ty/tl*h,y-tx/tl*h,x,y]);
  }
  g.fillStyle=P12.CLAW;g.beginPath();g.moveTo(L[0][0],L[0][1]);for(let k=1;k<=n;k++)g.lineTo(L[k][0],L[k][1]);for(let k=n;k>=0;k--)g.lineTo(R[k][0],R[k][1]);g.closePath();g.fill();
  const lit=((L[0][0]-R[0][0])*P12.LX+(L[0][1]-R[0][1])*P12.LY)<0?L:R;      // the edge the lamp is on
  g.fillStyle=P12.CLAW_HI;g.beginPath();g.moveTo(lit[0][0],lit[0][1]);for(let k=1;k<=n;k++)g.lineTo(lit[k][0],lit[k][1]);
  for(let k=n;k>=0;k--){const q=R[k],p=lit[k];g.lineTo(p[0]+(q[2]-p[0])*.55,p[1]+(q[3]-p[1])*.55)}
  g.closePath();g.fill();
}
// the palm: a dark lozenge at (x,y), an the way the arm reaches
function p12palm(x,y,an,k){
  const c=Math.cos(an),s=Math.sin(an),at=(u,w)=>[x+c*u*k-s*w*k,y+s*u*k+c*w*k],P=[at(-5.5,-3.2),at(-1,-6.2),at(4.2,-5),at(5.6,0),at(4.2,5),at(-1,6.2),at(-5.5,3.2)];
  g.fillStyle=P12.CLAW;g.beginPath();g.moveTo(P[0][0],P[0][1]);for(let j=1;j<P.length;j++)g.lineTo(P[j][0],P[j][1]);g.closePath();g.fill();
  const Q=[at(-4,-2.2),at(-.6,-4.6),at(3,-3.6),at(1.6,-.6),at(-3.6,.2)];
  g.fillStyle=P12.CLAW_HI;g.beginPath();g.moveTo(Q[0][0],Q[0][1]);for(let j=1;j<Q.length;j++)g.lineTo(Q[j][0],Q[j][1]);g.closePath();g.fill();
}
LOOKS.darklord={
  arm(){},
  over(f){p12saber(f,'#e2242c','#ffc9c4','#5a5560')},
  top(f,m){
    const S=f.s;
    if(!S.ph)return;
    const e=p12foe(f,m),al=g.globalAlpha,held=S.ph===2&&e,k=f.r/22;
    // where the arm ends: on the rival's near side while it is held, else wherever the hand has got to
    let bx=S.ax,by=S.ay;
    const back=held?Math.atan2(f.y-e.y,f.x-e.x):0;
    if(held){bx=e.x+Math.cos(back)*(e.r+2.5);by=e.y+Math.sin(back)*(e.r+2.5)}
    const an=Math.atan2(by-f.y,bx-f.x),ax=f.x+Math.cos(an)*f.r*.93,ay=f.y+Math.sin(an)*f.r*.93,d=Math.hypot(bx-ax,by-ay);
    if(Math.hypot(bx-f.x,by-f.y)<f.r+3){g.globalAlpha=al;return}         // (the hand is home)
    p12limb(ax,ay,bx,by,5.6*k,4*k,Math.min(8,d*.06)*Math.sin(p12now()*5.5+f.i*2));
    if(held){
      const t=S.len-S.hold,cl=Math.min(1,t/.1),ph=t/(S.len/4),sq=Math.max(0,1-Math.abs(ph-Math.round(ph))*5)*(ph>.5&&ph<3.5?1:0);      // cl: the fingers close; sq: they tighten at each squeeze
      const r=e.r,at=(a,q)=>[e.x+Math.cos(back+a)*r*q,e.y+Math.sin(back+a)*r*q];
      for(const fa of [-1.25,-.5,.5,1.25]){
        const tip=.34+.1*Math.abs(fa)-.1*sq,p0=at(fa*.3,1.02),pc=at(fa*(.95+.25*(1-cl)),1.04+.3*(1-cl)),p1=at(fa*1.55,tip+(1-cl)*.6);      // its point is on the ball's face
        p12finger(p0[0],p0[1],pc[0],pc[1],p1[0],p1[1],3.3*r/22);
      }
      p12palm(bx,by,an,r/22);
    }else{
      const c=Math.cos(an),s=Math.sin(an);                  // an open hand: four claws spread ahead of the palm
      for(const fa of [-.95,-.32,.32,.95]){
        const a=an+fa,a2=an+fa*.45;
        p12finger(bx+Math.cos(a)*3*k,by+Math.sin(a)*3*k,bx+Math.cos(a)*10*k,by+Math.sin(a)*10*k,bx+Math.cos(a2)*15.5*k,by+Math.sin(a2)*15.5*k,2.7*k);
      }
      p12palm(bx,by,an,k);
    }
    g.globalAlpha=al;
  },
  // its grip is let go at once (the page thaws whoever was held), and the arm is drawn back in
  rest(f,m,won){
    const S=f.s;
    S.hold=0;S.slam=0;
    if(S.ph===1||S.ph===2)S.ph=3;
    if(S.ph===3){if(won&&f.hp>0)p12armBack(f);else S.ph=0}
  }};

// Blue Guy: two fists, each a small ball of the same painted stone in a paler blue, set at its rim. They windmill
// round it (slowly as it roams, a blur of a turn as it runs), are cocked back at its sides as it leans back, and in a
// flurry are thrown forward in turn. Dazed, three small white stars circle its crown.
function p12fist(f,x,y,r,al){
  g.save();g.beginPath();g.rect(f.x-400,f.y-400,800,800);g.arc(f.x,f.y,f.r*1.01,0,P12_TAU,true);g.clip('evenodd');      // its shadow, on the floor and never on the ball
  g.globalAlpha=al*.4;g.fillStyle='#000000';g.beginPath();g.arc(x+P12.LX*f.r*.34,y+P12.LY*f.r*.34,r,0,P12_TAU);g.fill();g.restore();
  g.globalAlpha=al;
  let pic=null;
  try{if(p12art()&&typeof PX==='number')pic=ART.ball('p12fist',P12.FIST,ART.size(r*2*PX))}catch(err){pic=null}
  if(pic)ART.drawBall(g,pic,x,y,r,al,false,false);
  else{g.fillStyle=P12.FIST;g.beginPath();g.arc(x,y,r,0,P12_TAU);g.fill()}
}
function p12fists(f){
  const S=f.s,al=g.globalAlpha,r=f.r,fr=r*.31,aim=Math.atan2(S.dy,S.dx),sm=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};
  for(const sd of [-1,1]){
    const th=S.wa+(sd>0?0:Math.PI),wx=Math.cos(th)*(r+fr*.3),wy=Math.sin(th)*(r+fr*.3);              // windmilling
    const bx=-S.dx*r*.6-S.dy*sd*r*.86,by=-S.dy*r*.6+S.dx*sd*r*.86;                                  // cocked: back, at its side
    const out=sd===(S.arm?1:-1)?sm(1-S.pc/.12):sm(S.pu/.12);                                        // jabbing: the next to land goes out as the last comes back
    const ja=aim+sd*.52*(1-.55*out),jd=r+fr*.25+out*8,jx=Math.cos(ja)*jd,jy=Math.sin(ja)*jd;
    let x=wx+(bx-wx)*S.ln,y=wy+(by-wy)*S.ln;
    x+=(jx-x)*S.jab;y+=(jy-y)*S.jab;
    p12fist(f,f.x+x,f.y+y,fr,al);
  }
  g.globalAlpha=al;
}
// In a flurry the fists are on the rival, so they are drawn after both fighters (top); otherwise with its own ball.
LOOKS.blueguy={
  under(){p12art()},
  top(f){if(f.hp>0&&f.s.jab>.05)p12fists(f)},
  over(f){
    const S=f.s,al=g.globalAlpha,r=f.r;
    if(!(S.jab>.05))p12fists(f);
    if(S.ph===4){                                           // seeing stars
      const t=p12now(),k=Math.max(0,Math.min(1,S.pt/.2,(1.15-S.pt)/.12));
      g.globalAlpha=al*k;
      for(let j=0;j<3;j++){const a=t*5.2+j*2.094;p12glint(f.x+Math.cos(a)*r*.7,f.y-r*.8+Math.sin(a)*r*.22,3.2+1.5*(.5+.5*Math.sin(a)))}
    }
    g.globalAlpha=al;
  },
  // whatever it was at (leaning back, the run, a flurry) it goes back to roaming: its pace, its lean and its fists
  // are eased as the rules ease them, and the fists go on windmilling. Dazed, the stars fade first (a fifth of a second).
  rest(f,m,won){
    const S=f.s;
    S.slam=0;
    if(!won||!(f.hp>0))return;
    if(S.ph===4){S.pt=Math.min(S.pt,.2)-DT;if(S.pt<=0)S.ph=0}
    else S.ph=0;
    if(S.pu>0)S.pu-=DT;
    if(S.pc>0)S.pc-=DT;
    S.wr+=(5.5-S.wr)*.16;S.wa+=S.wr*DT;S.sf+=(1-S.sf)*.22;S.ln-=S.ln*.2;S.jab-=S.jab*.35;
  }};

// Fat Man: his size says it all; the pies on the floor are the game's pie, set down with a small bounce. A pie he
// reaches is seen going in: it slides to his middle and is gone.
LOOKS.fatman={
  over(f){
    const T=p12pic('pie'),al=g.globalAlpha;
    if(!T)return;
    for(const q of f.s.eat){const k=Math.min(1,q.t/.3),u=1-k*k;ART.drawAt(g,T,f.x+q.x*u,f.y+q.y*u,0,19*(1-.85*k),al,{flat:true,snap:true})}
    g.globalAlpha=al;
  },
  under(f){
    p12art();
    const T=p12pic('pie'),al=g.globalAlpha;
    for(const q of f.s.food){
      const k=Math.min(1,q.t/.24),sc=(1-(1-k)*(1-k))*(1+.22*(1-k)),a=al*Math.max(0,Math.min(1,(10-q.t)/.5));
      if(T)ART.drawAt(g,T,q.x,q.y,0,19*sc,a,{lift:1.8,snap:true});
      else{g.globalAlpha=a;g.fillStyle='#b9793a';g.beginPath();g.arc(q.x,q.y,9.5*sc,0,P12_TAU);g.fill();g.fillStyle='#e7b96d';g.beginPath();g.arc(q.x,q.y,7.4*sc,0,P12_TAU);g.fill()}
    }
    g.globalAlpha=al;
  },
  // the pies left on the floor fade (half a second, the fade a stale pie already has); a pie that was going in goes
  // in, and one just eaten still goes to his waist: he keeps every size he has eaten his way to
  rest(f,m,won){
    const S=f.s,F=S.food;
    for(let i=F.length-1;i>=0;i--){const q=F[i];if(q.t<9.5)q.t=9.5;q.t+=DT;if(q.t>10)F.splice(i,1)}
    for(let i=S.eat.length-1;i>=0;i--)if((S.eat[i].t+=DT)>.3)S.eat.splice(i,1);
    if(won&&f.hp>0&&f.r<S.rt){f.r=Math.min(S.rt,f.r+Math.max(.03,(S.rt-f.r)*.09));f.x=p12clamp(f.x,f.r);f.y=p12clamp(f.y,f.r)}
  }};
