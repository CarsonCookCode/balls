// Runs the real page script against a tiny fake DOM: builder, climbs (each must pass its own proof), today's ladder, today's duel and a new day.
const fs = require('fs'), vm = require('vm');
const script = require('./loadbrawl').load('all');
function el(id) {
  return { id, textContent: '', innerHTML: '', value: '', hidden: false, disabled: false, style: {}, dataset: {}, children: [],
    classList: { toggle() {} }, _h: {}, addEventListener(t, f) { this._h[t] = f; }, setAttribute() {}, focus() {}, select() {},
    getBoundingClientRect() { return { width: 360, height: 360, left: 0, top: 0 }; },
    getContext() { return new Proxy({}, { get: () => () => ({ addColorStop() {} }), set: () => true }); }, width: 0, height: 0 };
}
function boot(store, day) {
  const els = {}; const doc = { getElementById: id => els[id] || (els[id] = el(id)), addEventListener() {} };
  class FakeDate { static now() { return 0; } getUTCFullYear() { return 2026; } getUTCMonth() { return 10; } getUTCDate() { return day; } }
  const ctx = { document: doc, window: { matchMedia: () => ({ matches: false }), devicePixelRatio: 2 }, matchMedia: () => ({ matches: false }),
    localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; } }, requestAnimationFrame: f => { ctx.raf = f; },
    navigator: {}, location: { hash: '', href: 'https://example.test/duel.html' }, Math, console, setTimeout: () => 0, JSON, Set, Number, String, Array, Object, Date: FakeDate };
  vm.createContext(ctx);
  vm.runInContext(script + ';this.__p=()=>({mode,step,me,best,run,choice,you,board,today,duel,r:match&&match.f.map(f=>f.r),labels:match&&match.f.map(f=>f.label)});this.__s=standings;this.__t=target;this.__type=typeOf;this.__text=(b,id)=>upLine(b,id,false,true);this.__m=()=>match;this.__speed=()=>speed;this.__mk=makeBuild;this.__add=addUpgrade;this.__check=r=>Climb.check({key:r.st.key,str:r.st.str,size:r.st.size,ups:r.st.build.ups,cleared:r.st.cleared,proof:Climb.parse(Climb.proof(r.st))});', ctx);
  let ts = 0;
  return { ctx, els, p: () => ctx.__p(),
    click: (act, d = {}) => els.panel._h.click({ target: { closest: () => ({ dataset: { act, ...d } }) } }),
    type: (id, value) => els.panel._h.input({ target: { id, value } }),
    tick: n => { for (let i = 0; i < n; i++) { ts += 16.7; ctx.raf(ts); } } };
}
const assert = (c, m) => { if (!c) throw new Error('FAILED: ' + m); };
const count = (h, s) => h.split(s).length - 1;
const clean = h => !h.includes('undefined') && !h.includes('NaN');
const store = {};
let g = boot(store, 25);

// 1. two taps (a fighter, its first upgrade), then a name; types read as two words
assert(g.p().mode === 'make' && g.p().step === 0 && count(g.els.panel.innerHTML, 'data-act="weapon"') === 3 && count(g.els.panel.innerHTML, 'data-thumb=') === 3, 'step 1 offers three fighters, each with its picture');
g.click('weapon', { key: 'blade' }); g.click('str', { i: 0 });   // two taps since Build 77: there is no size step, every new fighter is Medium
assert(g.p().step === 3 && /Name your Master Knight/.test(g.els.panel.innerHTML), 'finish screen names the type: ' + g.els.panel.innerHTML.slice(0, 80));
g.type('inName', 'Bob');
const kb = g.ctx.__mk('blade', 0, 1); assert(g.ctx.__type(kb) === 'Master Knight', 'no upgrades picked: the first upgrade gives the prefix');
g.ctx.__add(kb, 'frost'); assert(g.ctx.__type(kb) === 'Frost Knight', 'one upgrade names it');
g.ctx.__add(kb, 'poison'); g.ctx.__add(kb, 'poison'); assert(g.ctx.__type(kb) === 'Plague Knight', 'most-stacked upgrade wins the name');
assert(g.ctx.__type(g.ctx.__mk('mace', -1, 1)) === 'Ogre', 'plain house fighter is just its class');
console.log('types ok');

// 2. the ladder fills itself with house climbs and gives a target
// (Until Build 72 the name screen said 'Setting up today's ladder' and then the target, between its two buttons. The user
// asked for that text to go: 'remove all that text between the buttons'. The target is still on the ladder and the game-over screen.)
assert(!/id="goal"|Beat a rival|Setting up today/.test(g.els.panel.innerHTML) && /btnStart/.test(g.els.panel.innerHTML) && /btnNew/.test(g.els.panel.innerHTML), 'the name screen has nothing between its two buttons');
g.tick(40);
let p = g.p();
assert(p.board.bots.length === 14 && store['brawl.board2'], 'fourteen house fighters climbed and were saved');
const rows = g.ctx.__s(), tgt = g.ctx.__t();
assert(rows.every((r, i) => !i || rows[i - 1].cleared >= r.cleared), 'standings sorted by rungs');
assert(tgt === rows[1].cleared + 1, 'target is one more than second place');
assert(!/rungs to get in/.test(g.els.panel.innerHTML), 'the name screen does not show the target');
console.log('ladder ok: house fighters cleared', rows.map(r => r.cleared).join(','), '| target to get in:', tgt);
g.els.btnBoard._h.click();
assert(g.p().mode === 'board' && count(g.els.panel.innerHTML, '<li') === 14 && !/btnDuel|btnRec|btnClose/.test(g.els.panel.innerHTML) && g.els.panel.innerHTML.includes('id="duelNote"') && clean(g.els.panel.innerHTML), 'ladder view lists every fighter, with no duel or back buttons of its own');
assert(count(g.els.panel.innerHTML, 'class=" in"') === 2 || count(g.els.panel.innerHTML, ' in"') === 2, 'top two are marked as in the duel');
g.els.btnBoard._h.click(); assert(g.p().mode === 'make' && g.els.btnBoard.textContent === 'Ladder', 'the footer plate leaves the ladder');

// 3. climbs record today's best and can put you in the duel
const cleared = [];
let seenShield = false, armedFights = 0, tips = 0, sheets = 0, replays = 0;
for (let n = 0; n < 30; n++) {
  g.click('start');
  assert(g.p().mode === 'ready' && g.p().run.rung === 1 && g.els.round.textContent === 'Rung 1' && g.p().you === 0, 'climb starts on the rung 1 matchup');
  assert(/class="opts"/.test(g.els.panel.innerHTML) && /class="mehearts"/.test(g.els.panel.innerHTML) && g.els.panel.innerHTML.includes('id="btnFight"') && g.els.panel.innerHTML.includes('id="btnFight2"') && /Health/.test(g.els.panel.innerHTML) && clean(g.els.panel.innerHTML), 'matchup screen drawn, with two rivals to choose from');
  { const O = g.p().run.opts; assert(O && O.length === 2 && O[0] !== O[1] && O[0].key !== O[1].key, 'the two rivals offered are different fighters'); }
  g.tick(30); assert(g.p().mode === 'ready', 'nothing happens until Fight is tapped');
  g.click('fight'); assert(g.p().mode === 'fight', 'Fight starts the fight');
  assert(g.els.btnBoard.hidden === true, 'Ladder button is hidden during a fight');
  let guard = 0;
  while (g.p().mode !== 'over' && guard++ < 200000) {
    if (g.p().mode === 'ready' && !g.p().run.last) assert(g.els.btnReplay.hidden === true, 'no replay is offered before the first fight or right after choosing an upgrade');
    p = g.p();
    if (p.mode === 'ready') {
      const html = g.els.panel.innerHTML, R = p.run;
      if (R.rung >= 5) { seenShield = true; assert(R.st.gotShield, 'a shield is earned on reaching rung 5'); }
      if (R.rung > 10) assert(R.st.gotLife, 'an extra life is earned after rung 10');
      assert(html.includes('btnArm') === (R.shield > 0), 'the shield button shows exactly when a shield is held');
      if (R.shield > 0 && (guard + n) % 2 === 0) { g.click('arm'); assert(g.p().run.armed && /Shield raised/.test(g.els.panel.innerHTML), 'shield can be raised'); armedFights++; }
      if (R.build.ups.length) {                        // tapping one of your upgrade tags explains it; tapping again closes it
        const id = R.build.ups[0]; g.click('tip', { side: '0', key: id });
        assert(g.els.panel.innerHTML.includes('id="tipLine"') && g.els.panel.innerHTML.includes(g.ctx.__text(R.build, id)) && clean(g.els.panel.innerHTML), 'tapping a tag shows what the upgrade does');
        g.click('tip', { side: '0', key: id }); assert(!g.els.panel.innerHTML.includes('id="tipLine"'), 'tapping it again closes it'); tips++;
      }
      assert(g.els.sheet.hidden === true, 'the sheet shows only on the upgrade screen');
      { const j = (guard + n) % 3 === 0 ? 1 : 0, want = g.p().run.opts[j]; g.click('fight', { i: String(j) }); assert(g.p().run.rival === want && g.p().run.st.took === j, 'the rival fought is the one chosen'); }
    } else if (p.mode === 'pick') {
      assert(count(g.els.panel.innerHTML, 'data-act="up"') === p.choice.length && count(g.els.panel.innerHTML, 'class="ic"') === p.choice.length && /Choose an upgrade/.test(g.els.panel.innerHTML) && clean(g.els.panel.innerHTML), 'upgrade screen drawn');
      {                                                // your fighter is shown above the choices: name, numbers, upgrades
        const h = g.els.sheet.innerHTML, R = g.p().run;
        assert(g.els.sheet.hidden === false && h.includes(g.ctx.__type(R.build)) && h.includes('Health') && h.includes('data-me') && clean(h), 'the upgrade screen shows your fighter above the choices');
        assert(!/boon/i.test(h + g.els.panel.innerHTML), 'the word boon is not used');
        if (R.build.ups.length && (guard + n) % 5 === 0) {
          const id = R.build.ups[0];
          g.els.sheet._h.click({ target: { closest: () => ({ dataset: { act: 'tip', side: '0', key: id } }) } });
          assert(g.els.sheet.innerHTML.includes('id="tipLine"') && g.els.sheet.innerHTML.includes(g.ctx.__text(R.build, id)), 'tapping one of your upgrades there explains it');
          sheets++;
        }
      }
      assert(g.els.btnReplay.hidden === false && !g.els.panel.innerHTML.includes('eplay'), 'the upgrade screen offers a replay of the fight just won, as the small mark in the footer only');
      if ((guard + n) % 3 === 0) {                     // the replay is the same fight again, and leaves everything as it was
        const was = g.ctx.__m(), sheetWas = g.els.sheet.innerHTML, choiceWas = p.choice.join();
        g.els.btnReplay._h.click();
        assert(g.p().mode === 'replay' && g.els.btnReplay.hidden === true && g.els.panel.innerHTML.includes('btnDone') && /Replay of rung \d+:<\/b> you won/.test(g.els.panel.innerHTML) && g.els.btnSpeed.hidden === false && g.els.sheet.hidden === true, 'Replay shows the fight again, with the speed button');
        const again = g.ctx.__m();
        assert(again !== was && !again.over, 'the replay starts from the beginning');
        const speeds = new Set(), playSpeed = g.ctx.__speed();
        for (let k = 0; k < 4; k++) { g.els.btnSpeed._h.click(); speeds.add(g.els.btnSpeed.textContent); }
        assert(speeds.size === 4 && speeds.has('Speed ½×') && speeds.has('Speed 1×') && speeds.has('Speed 4×') && g.ctx.__speed() === playSpeed, 'the speed button gives the replay four speeds of its own: ' + [...speeds].join(', '));
        for (let k = 0; k < 4 && g.els.btnSpeed.textContent !== 'Speed 4×'; k++) g.els.btnSpeed._h.click();     // 4x so the test is quick
        if ((guard + n) % 2) { g.tick(20); g.click('endreplay'); }                           // Done leaves early
        else { let k = 0; while (g.p().mode === 'replay' && k++ < 20000) g.tick(1);
          assert(again.over && again.winner === was.winner && Math.abs(again.t - was.t) < 1e-9 && again.f[0].hp === was.f[0].hp, 'the replay ends exactly as the fight did'); }
        assert(g.p().mode === 'pick' && g.ctx.__m() === was && g.p().choice.join() === choiceWas && g.els.sheet.innerHTML === sheetWas && g.els.sheet.hidden === false && g.els.btnSpeed.hidden === true && g.els.btnReplay.hidden === false, 'after the replay the upgrade screen is back as it was');
        replays++;
      }
      g.click('up', { key: p.choice[(guard + n) % p.choice.length] });
    } else g.tick(1);
  }
  p = g.p();
  assert(g.els.panel.innerHTML.includes('btnAgain') && clean(g.els.panel.innerHTML), 'end panel text is complete');
  {                                                    // the lost fight can be watched again from the end screen
    const was = g.ctx.__m(), html = g.els.panel.innerHTML;
    assert(g.els.btnReplay.hidden === false, 'the end screen offers a replay');
    g.els.btnReplay._h.click(); assert(g.p().mode === 'replay' && /you lost/.test(g.els.panel.innerHTML), 'the lost fight replays');
    let k = 0; while (g.p().mode === 'replay' && k++ < 40000) g.tick(1);
    assert(g.p().mode === 'over' && g.ctx.__m() === was && g.els.panel.innerHTML === html, 'after it the end screen is back as it was');
  }
  cleared.push(p.run.st.cleared);
  { const v = g.ctx.__check(p.run); assert(v.ok, 'a finished climb passes its own proof: ' + v.why); }
  const top = Math.max(...cleared);
  assert(p.today.cleared === top && p.best === top, 'today and best track the highest climb: ' + p.today.cleared + ' vs ' + top);
}
const top = Math.max(...cleared), inNow = g.ctx.__s().slice(0, 2).some(r => r.you);
assert(inNow === (top >= tgt), 'you are in the duel exactly when you reached the target');
assert(inNow ? /You are in today/.test(g.els.panel.innerHTML) : /Clear <b>\d+<\/b> rungs to get in/.test(g.els.panel.innerHTML), 'end screen says whether you are in');
console.log('30 climbs ok. Best today', top, '| in the duel:', inNow, '| reached rung 5:', seenShield, '| fights with the shield raised:', armedFights, '| upgrade tags tapped:', tips, '| upgrades read on the sheet:', sheets, '| fights replayed:', replays);

// 4. today's duel plays to a result: one round since Build 121 (a drawn round is fought again)
g.els.btnBoard._h.click(); g.click('duel');
assert(g.p().mode === 'duel' && /one round/.test(g.els.panel.innerHTML) && g.els.panel.innerHTML.includes('duelrow') && g.els.panel.innerHTML.includes('btnLeave') && clean(g.els.panel.innerHTML), 'duel screen shows two types');
g.tick(120); g.click('board'); assert(g.p().mode === 'board' && g.els.panel.innerHTML.includes('class="lb"'), 'leaving the duel returns to the ladder');
g.click('duel'); assert(g.p().mode === 'duel' && g.p().duel.score.join() === '0,0', 'a fresh duel starts after leaving');
let guard = 0; while (!g.p().duel.done && guard++ < 200000) g.tick(1);
p = g.p();
assert(p.duel.done && Math.max(...p.duel.score) === 1 && p.duel.score[0] + p.duel.score[1] === 1, 'duel ends at one win: ' + p.duel.score);
assert(/is today’s Duel King/.test(g.els.panel.innerHTML) && clean(g.els.panel.innerHTML), 'winner announced');
g.tick(200); assert(g.p().duel.score[0] + g.p().duel.score[1] === p.duel.score[0] + p.duel.score[1], 'no extra rounds after the result');
console.log('duel ok:', g.ctx.__type(p.duel.a), p.duel.score.join('-'), g.ctx.__type(p.duel.b));
g.click('board'); assert(g.p().mode === 'board', 'back to the ladder');

// 5. same day keeps the board and your climb; a new day resets both
g = boot(store, 25);
assert(g.p().board.bots.length === 14 && g.p().today.cleared === top && g.p().step === 3, 'same day: board, today and fighter restored');
g = boot(store, 26);
assert(g.p().board.bots.length === 0 && g.p().today.cleared === 0 && g.p().best === top, 'new day: fresh ladder, best kept');
g.tick(40); assert(g.p().board.bots.length === 14, 'new day ladder fills');
console.log('day rollover ok');
