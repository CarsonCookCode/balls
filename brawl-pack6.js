// Sixth pack of fighter classes for Duel King: ten existential and abstract characters. Each class adds a row to FIGHTERS,
// a block to BEHAVE and its art to LOOKS. The first half is pure simulation (it loads in Node with only brawl-sim.js before
// it); the second half is drawing and only runs when the page asks for it. Every top-level name here starts with p6/P6.

// ---------- simulation ----------
// As in brawl-sim.js, dmg is each class's single damage dial and f.sig (0-3) is the level of its signature upgrade.
FIGHTERS.monk   ={name:'Monk',     color:'#e2953a',hp:100,speed:125,spin:0,  dmg:10.21,long:0.06,long3:0.064, cd:.6, arms:[],desc:'Does nothing while calm. Touch it and all that calm comes out as one palm strike.',sig:['Deeper calm','Calm builds faster and runs deeper'],sfx:{hit:'heavy',shot:'whoosh'}};
FIGHTERS.mimic  ={name:'Mimic',    color:'#9a6a3c',hp:100,speed:180,spin:0,  dmg:17.42,long:2.566,long3:3.523,cd:.5, arms:[],desc:'Becomes a copy of whoever it fights, with its own strength and upgrades.',sig:['Perfect copy','Its copy has the rival’s own upgrade, one level for each'],sfx:{hit:'chop',shot:'whoosh'}};
ROSTER.push('monk','mimic');






// Monk: calm rises every second it is left alone and halves whenever it is hit. Body contact spends all of it in one strike.
BEHAVE.monk={
  init(f){f.s.calm=0;f.s.cap=4;f.s.palm=0;f.s.strike=false},
  tick(f){
    const S=f.s;
    S.strike=false;
    S.cap=4+1.2*f.sig;
    S.calm=Math.min(S.cap,S.calm+DT*(1+.25*f.sig)*f.spdMul);
    if(S.palm>0)S.palm-=DT;
  },
  hurt(f,src,dmg,m){if(f.s.calm>1)m.events.push({k:'fx',n:'shatter',x:f.x,y:f.y,num:Math.round(3+2*f.s.calm),col:'#ffe2aa',r:f.r,i:f.i});f.s.calm*=.5},
  touch(f){const S=f.s,c=S.calm;S.calm=0;S.strike=true;S.spent=c;return FIGHTERS.monk.dmg*(.4+c)},
  dealt(f,v,dmg,m){
    const S=f.s;
    if(!S.strike)return;
    S.strike=false;S.palm=.35;S.pa=datan2(v.y-f.y,v.x-f.x);
    m.knock(v,f);
    m.events.push({k:'fx',n:'wave',x:(f.x+v.x)/2,y:(f.y+v.y)/2,r0:4,r:14+8*S.spent,life:.3,col:'#ffe2aa',w:2+S.spent*.5,fill:.25,i:f.i});
    m.events.push({k:'fx',n:'sparks',x:v.x,y:v.y,num:Math.round(4+4*S.spent),col:'#ffe2aa',dir:S.pa,spread:1.2,lo:90,hi:200+40*S.spent,i:f.i});
    if(S.spent>1.5){m.events.push({k:'fx',n:'holy',x:v.x,y:v.y,r:18+5*S.spent,col:'#ffe2aa',i:f.i});m.events.push({k:'fx',n:'shake',r:Math.min(5,1.5+S.spent*.7),i:f.i})}
    if(S.spent>1.5){v.stunT=Math.max(v.stunT,.3);m.events.push({k:'blast',x:(f.x+v.x)/2,y:(f.y+v.y)/2,r:16+6*S.spent,i:f.i})}
  }};


// Mimic: remembers the hardest blow it has taken since it last touched the rival, and gives it back on the next touch,
// with a little of its own on top. Many small hits teach it nothing; one big one is a gift, up to the most it can hold.
const P6_HOLD=36;
BEHAVE.mimic={
  init(f){f.s.copy=0;f.s.gave=0;f.s.snap=0},
  tick(f){if(f.s.snap>0)f.s.snap-=DT},
  hurt(f,src,dmg,m){const c=Math.min(dmg,P6_HOLD+12*f.sig);if(c>f.s.copy){f.s.copy=c;m.events.push({k:'fx',n:'seek',x:src.x,y:src.y,to:f.i,num:Math.round(3+c*.12),col:'#ffce78',i:f.i});m.events.push({k:'fx',n:'wave',x:f.x,y:f.y,r0:f.r+14,r:f.r+2,life:.3,col:'#ffce78',w:2,i:f.i})}},     // it can only swallow so big a blow
  touch(f){
    const D=FIGHTERS.mimic,S=f.s,c=S.copy;
    S.copy=0;S.gave=c;if(c>0)S.snap=.3;
    // the blow comes back at the size it arrived: the Mimic's own strength adds to it only a little
    return D.dmg*.3+c*(D.dmg/10)*(1+.25*f.sig)/Math.sqrt(f.dmgMul);
  },
  dealt(f,v,dmg,m){
    m.knock(v,f);
    const S=f.s,c=S.gave;
    if(!(S.snap>.29&&c>0))return;                           // effects only: the held blow, given back
    const a=datan2(v.y-f.y,v.x-f.x);
    m.events.push({k:'fx',n:'slash',x:v.x,y:v.y,dir:a+1.5708,r:v.r*1.3,col:'#ffecbe',life:.2,i:f.i});
    m.events.push({k:'fx',n:'slash',x:v.x,y:v.y,dir:a-1.5708,r:v.r*1.3,col:'#ffecbe',life:.2,i:f.i});
    m.events.push({k:'fx',n:'shatter',x:v.x,y:v.y,num:Math.round(5+c*.3),col:'#ffce78',r:v.r,i:f.i});
    if(c>=14){m.events.push({k:'text',x:v.x,y:v.y-v.r,txt:'Returned',big:c>=26,col:'#ffce78',i:f.i});m.events.push({k:'fx',n:'shake',r:Math.min(4.5,c*.12),i:f.i})}
  }};

// ---------- art ----------
// "Gilded": every fighter is a medallion drawn by the shared drawFighter in brawl-looks.js. These blocks add what makes
// each class its own: crest(fg,bg) is the emblem (origin at the medallion centre, enamel field at radius 1); arm() draws
// a weapon arm; under(f,m) / back(f) / over(f,m) put things on the floor, behind the medallion, or on top of everything.
// top(f,m) draws over both fighters (marks left on the rival); amb(f,e,m,dt) feeds the effects engine (brawl-fx.js) with
// whatever a class gives off continuously. The moments themselves are {k:'fx',...} events pushed from the simulation half.
// These ten are ideas more than people, so their marks are thin, pale and a little cold. All of it draws with g.
const P6={
  GOLD:typeof GOLD!=='undefined'?GOLD:'#c9a45c',GOLD_HI:typeof GOLD_HI!=='undefined'?GOLD_HI:'#f0dca4',
  IVORY:typeof IVORY!=='undefined'?IVORY:'#f3ead6',EDGE:typeof EDGE!=='undefined'?EDGE:'#090b0d',
  STEEL:typeof STEEL!=='undefined'?STEEL:'#d7dde2',STEEL_LO:typeof STEEL_LO!=='undefined'?STEEL_LO:'#8b959d',
  DARK:'#07090b',
};
const P6_TAU=6.2832;
const p6disc=(x,y,r)=>{g.beginPath();g.arc(x,y,Math.max(.1,r),0,P6_TAU)};
// a soft round glow; rgb is an "r,g,b" triple
function p6glow(x,y,r,rgb,a){
  r=Math.max(.5,r);
  const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba('+rgb+','+a+')');q.addColorStop(1,'rgba('+rgb+',0)');
  g.fillStyle=q;p6disc(x,y,r);g.fill();
}
const p6foe=(f,m)=>m&&m.f?m.f[1-f.i]:null;
// Standing down (Build 117). The rules stop the moment a fight is decided, so whatever a class was in the middle of
// stayed frozen: Gravity's floor stayed tilted, the Monk's palm of light hung in front of it. Each class below has
// rest(f,m,won,t,first), which the page calls every step after the end for both fighters. It finishes or lets go of
// what was under way; the winner is left as itself. None of this is a rule: the result is in before it runs.






LOOKS.monk={
  crest(fg,bg){                                           // a lotus
    g.fillStyle=fg;g.strokeStyle=bg;g.lineWidth=.035;g.lineJoin='round';
    for(const a of [-1.05,1.05,-.52,.52,0]){
      const tip=-.84+.2*Math.abs(a);
      g.save();g.translate(0,.36);g.rotate(a);
      g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(.24,-.42,0,tip);g.quadraticCurveTo(-.24,-.42,0,0);g.fill();g.stroke();
      g.restore();
    }
    g.beginPath();g.ellipse(0,.44,.52,.075,0,0,P6_TAU);g.fill();
  },
  over(f){
    const S=f.s,c=S.calm||0;
    if(c>=.15){                                           // calm, on its body: warm light that gathers at its heart and spreads to its rim as calm deepens
      const k=Math.min(1,c/(S.cap||4)),r=f.r*.93,q=g.createRadialGradient(f.x,f.y,0,f.x,f.y,r);
      q.addColorStop(0,'rgba(255,243,207,'+(.25+.6*k).toFixed(3)+')');q.addColorStop(Math.min(.95,.3+.65*k),'rgba(255,214,140,'+(.12+.38*k).toFixed(3)+')');q.addColorStop(1,'rgba(255,214,140,'+(.3*k*k).toFixed(3)+')');
      g.fillStyle=q;p6disc(f.x,f.y,r);g.fill();
    }
    if(!(S.palm>0))return;                                // the strike: an open palm of light, thrown forward
    const a=S.pa||0,u=Math.max(0,1-S.palm/.35),d=f.r+6+u*14,x=f.x+dcos(a)*d,y=f.y+dsin(a)*d;
    g.globalAlpha=Math.max(0,1-u);
    g.fillStyle='#fff3cf';g.strokeStyle=P6.EDGE;g.lineWidth=.7;g.lineJoin='round';
    g.save();g.translate(x,y);g.rotate(a);
    g.beginPath();g.ellipse(0,0,5,6.5,0,0,P6_TAU);g.fill();g.stroke();
    for(let k=-2;k<=1;k++){g.beginPath();g.ellipse(6.5,k*3.4+1.7,4.2,1.5,0,0,P6_TAU);g.fill();g.stroke()}
    g.beginPath();g.ellipse(1,-8.2,3.4,1.5,-.9,0,P6_TAU);g.fill();g.stroke();
    g.restore();
    g.globalAlpha=1;
  },
  amb(f,e,m,dt){                                          // calm rises off it as motes of warm light; full calm glitters
    const S=f.s,c=S.calm||0;
    if(f.gone||c<.3)return;
    for(let n=FX.due(f.i,'p6mc',Math.min(11,2.2*c),dt);n>0;n--){const a=Math.random()*P6_TAU,d=f.r*(.8+.5*Math.random());FX.embers(f.x+dcos(a)*d,f.y+dsin(a)*d,1,'#ffd68c',{lo:4,hi:20,life:.8})}
    if(c>=(S.cap||4)-.05)for(let n=FX.due(f.i,'p6mf',4,dt);n>0;n--){const a=Math.random()*P6_TAU,d=f.r+4+Math.random()*10;FX.stars(f.x+dcos(a)*d,f.y+dsin(a)*d,1,'#fff3cf',{lo:2,hi:10,size:3,life:.45})}
  },
  rest(f,m,won){if(won&&f.s&&f.s.palm>0)f.s.palm-=DT}};   // the palm of light finishes its throw and fades, as it does in the fight (its calm is its own and stays)


LOOKS.mimic={
  crest(fg,bg){                                           // a chest with teeth
    g.fillStyle=fg;g.lineJoin='round';
    g.beginPath();g.moveTo(-.56,-.2);g.quadraticCurveTo(-.56,-.66,0,-.66);g.quadraticCurveTo(.56,-.66,.56,-.2);g.closePath();g.fill();
    g.beginPath();g.rect(-.56,.1,1.12,.44);g.fill();
    for(let k=0;k<5;k++){const x=-.45+k*.225;g.beginPath();g.moveTo(x-.09,-.2);g.lineTo(x,0);g.lineTo(x+.09,-.2);g.closePath();g.fill()}
    for(let k=0;k<4;k++){const x=-.3375+k*.225;g.beginPath();g.moveTo(x-.09,.1);g.lineTo(x,-.08);g.lineTo(x+.09,.1);g.closePath();g.fill()}
    g.fillStyle=bg;
    g.beginPath();g.ellipse(-.2,-.42,.09,.045,.35,0,P6_TAU);g.fill();g.beginPath();g.ellipse(.2,-.42,.09,.045,-.35,0,P6_TAU);g.fill();
    g.fillRect(-.07,.24,.14,.16);
  },
  back(f){                                                // a blow held ready: the harder it was, the brighter the ring
    const c=f.s.copy||0;
    if(c<=0)return;
    p6glow(f.x,f.y,f.r+7+Math.min(10,c*.25),'255,206,120',Math.min(.6,.25+c*.012));
  },
  over(f,m){
    const S=f.s,e=p6foe(f,m);
    if(S.copy>0&&e){                                      // it wears the rival's own emblem while it holds their blow
      const up=f.y>f.r+16,x=f.x+f.r*.86,y=f.y+(up?-1:1)*f.r*.86,r=7.5,C=typeof LOOKS!=='undefined'&&LOOKS[e.key]&&LOOKS[e.key].crest;
      g.fillStyle=P6.GOLD;g.strokeStyle=P6.EDGE;g.lineWidth=.6;p6disc(x,y,r);g.fill();g.stroke();
      g.fillStyle=e.col||'#555555';p6disc(x,y,r*.84);g.fill();
      g.save();g.translate(x,y);g.scale(r*.72,r*.72);
      g.fillStyle=P6.IVORY;g.strokeStyle=P6.IVORY;g.lineCap='round';g.lineJoin='round';g.lineWidth=.06;
      if(C)C(P6.IVORY,e.col||'#555555');else{g.beginPath();g.moveTo(0,-.56);g.lineTo(.4,0);g.lineTo(0,.56);g.lineTo(-.4,0);g.closePath();g.fill()}
      g.restore();
    }
    if(S.snap>0){                                         // the lid snapping shut on the rival
      g.strokeStyle='rgba(255,236,190,'+Math.min(1,S.snap*3).toFixed(2)+')';g.lineWidth=1.6;g.lineJoin='miter';g.lineCap='round';
      for(const s of [-1,1]){g.beginPath();for(let k=0;k<=6;k++){const x=f.x-f.r+k*f.r/3,y=f.y+s*(f.r+3+(k%2?5:0));if(k)g.lineTo(x,y);else g.moveTo(x,y)}g.stroke()}
    }
  },
  amb(f,e,m,dt){                                          // a held blow seethes: the bigger it is, the more it spits
    const c=f.s.copy||0;
    if(f.gone||c<=0)return;
    for(let n=FX.due(f.i,'p6mh',Math.min(11,2+c*.25),dt);n>0;n--){const a=Math.random()*P6_TAU;FX.embers(f.x+dcos(a)*f.r,f.y+dsin(a)*f.r,1,'#ffce78',{lo:6,hi:28,life:.6})}
    if(c>=20)for(let n=FX.due(f.i,'p6ms',5,dt);n>0;n--){const a=Math.random()*P6_TAU;FX.sparks(f.x+dcos(a)*f.r,f.y+dsin(a)*f.r,1,'#ffecbe',{dir:a,spread:.8,lo:40,hi:120,life:.22,size:1})}
  },
  rest(f,m,won){if(won&&f.s&&f.s.snap>0)f.s.snap-=DT}};   // the lid that snapped shut on the rival fades (a blow it still holds is its own and stays)
