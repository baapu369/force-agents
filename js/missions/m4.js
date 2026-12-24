// Mission 4: Roll, Slide, Stick (page 137)
// The Ramp (static friction holds a crate until it slips), Three Pulls (static > sliding > rolling, measured
// with a spring balance), the Load Shifter (move a heavy crate on log rollers), the Friction Spotter countdown,
// and Countess Slick again, where every shot must first beat static friction.
import { THREE, flyCam, ease, removeLabels, disposeScene } from '../engine.js';
import { buildArena, COL } from '../scenes/arena.js';
import { buildM4 } from '../scenes/m4props.js';
import { makeVillain } from '../scenes/villains.js';
import { sfx, say, stop, registerClips, preloadClips, setMusicIntensity } from '../audio.js';
import { esc, shuffle } from '../ui.js';
import { makeKit, allText } from './kit.js';
import { calcBoss, SHOTS } from './boss.js';
import { onDrag, holdButton, meter, setMeter, scoreLine, dialHTML, bindDial, fmt } from './act.js';
import { L, REACT, BOSS, SPOT, EXTRA } from './m4-script.js';
import { CLIPS } from '../data/voice-m4.js';

let A = null, P = null, V = null;
const K = makeKit({ L, REACT });
const { show, talk, panelTalk, choose } = K;
const nsay = (t) => say(t, { who: (EXTRA.find(e => e.text === t) || { who: 'nudge' }).who });
const dbg = (k, v) => { if (window.FA && window.FA.debug) window.FA.debug[k] = v; };
const CAM = {
  wide: [[0, 12, 20], [0, 1, -2]],
  ramp: [[-7.6, 3.4, 4.6], [-7.6, 1.7, -4]],
  bench: [[7.8, 2.9, 10.6], [7.6, 1.1, 6]],
  floor: [[-2, 4.6, 9.5], [-2, 0.8, 0]],
  holo: [[0, 3.6, 9], [0, 2.6, 0]],
};
const cam = (k, d = 1.2) => flyCam(CAM[k][0], CAM[k][1], d);
const setAll = (...keys) => { A.only(); P.only(...keys); };

export default {
  build() {
    A = buildArena(); P = buildM4(A);
    V = makeVillain('slick'); V.visible = false; A.scene.add(V);
    A.extraTick = (dt, t) => { V.userData.tick(dt, t); if (V.visible) V.position.y = (V.userData.baseY ?? 1.2) + Math.sin(t * 1.5) * 0.2; };
    registerClips(CLIPS);
    preloadClips(allText(L, REACT, BOSS).slice(0, 12));
    return () => { setMusicIntensity(1); if (A) { A.tick = null; A.extraTick = null; removeLabels(A); disposeScene(A.scene); } A = P = V = null; };
  },

  beats: [
    { title: 'Countess Slick is back', lines: K.lines('b1a', 'b1b', 'b1c'),
      show: async (ctx) => { ctx.setScene(A); setAll('floor'); P.placeLoad(-1, [-1.8, -1, -0.2]); V.visible = true; V.userData.baseY = 1.2; V.position.set(4, 1.2, -1.5); V.scale.setScalar(1); V.userData.setPower(0.45);
        await ctx.cam([0, 4, 9], [1.5, 1.6, -1], 1); A.burstAt(new THREE.Vector3(4, 2, -1.5), 6, 0x39ffb0); sfx.thunder(); V.userData.setMood('laugh');
        await ctx.tween(3, (k) => { V.rotation.y = Math.sin(k * 6) * 0.6; }); V.userData.setMood('grumpy'); V.rotation.y = 0; } },
    { title: 'Static friction', html: '<p>A body at rest on a slope holds on because of friction. That force <b>prevents bodies from moving</b>, so it is called <b>static friction</b>. It arises when we try to <b>disturb the state of rest</b> of a body.</p>', lines: K.lines('b2a', 'b2b'),
      show: async (ctx) => { ctx.setScene(A); V.visible = false; setAll('ramp'); P.setRamp(0); P.setAngleText('0°'); await ctx.cam(...CAM.ramp, 1);
        await ctx.tween(4, (k) => { const d = 22 * k; P.setRamp(d); }, ease.inOut); P.setAngleText('22°'); } },
    { title: 'Sliding and rolling friction', html: '<ul class="facts"><li><b>Sliding friction:</b> a body slides on a surface. Skis on snow.</li><li><b>Rolling friction:</b> a body rolls on a surface. Wheels of a coach or car, logs and barrels rolled on the ground.</li></ul><p class="note"><b>For two given surfaces:</b> rolling friction &lt; sliding friction &lt; static friction</p>', lines: K.lines('b3a', 'b3b'),
      show: async (ctx) => { ctx.setScene(A); V.visible = false; setAll('floor'); await ctx.cam(...CAM.floor, 1);
        await ctx.tween(6, (k) => { const cx = -6 + k * 4; P.placeLoad(cx, [-6.8 + k * 2, -6 + k * 2, -5.2 + k * 2]); }, ease.inOut); } },
  ],

  async flyIn(ctx) {
    await rampHold(ctx);
    await threePulls(ctx);
    await loadShifter(ctx);
    await spotRun(ctx);
  },
  quizScene(ctx) { ctx.setScene(A); V.visible = false; setAll('floor'); P.placeLoad(-1, [-1.8, -1, -0.2]); cam('floor', 1.2); },
  flair: K.flair,
  bonusLine: L.bonus,
  async boss(ctx, run) {
    ctx.setScene(A); A.only('lane'); P.only(); A.tick = null;
    A.props.target.visible = false;
    const r = await calcBoss(ctx, run, { A, V, K, who: 'slick', name: 'Countess Slick', BOSS, slide: true,
      keys: { start: ['bossA', 'bossB'], win: ['bossWin1', 'bossWin2'], lose: ['bossLose1', 'bossLose2'], over: ['bossOver1', 'bossOver2'] },
      shot: SHOTS.start });
    A.props.target.visible = true;
    return r;
  },
};

// ======================= Training 1: the Ramp =======================
async function rampHold(ctx) {
  ctx.setScene(A); setAll('ramp'); P.rampPad.visible = false; P.setRamp(0); P.setAngleText('0°');
  await ctx.cam(...CAM.ramp, 1.2);
  await panelTalk(ctx, { kicker: 'Training 1 of 4 · The Ramp', title: 'Hold it still', keys: ['t1a', 't1b'], btn: 'Start' });
  const ROUNDS = [{ limit: 27, pad: false, label: 'Wooden crate on a wooden ramp' }, { limit: 41, pad: true, label: 'Rubber pad under the crate' }];
  const results = [];
  for (let i = 0; i < ROUNDS.length; i++) {
    const R = ROUNDS[i];
    if (i === 1) {
      P.rampPad.visible = true; P.setRamp(0); P.setAngleText('0°');
      const t = await choose(ctx, { kicker: 'The Ramp · predict first', question: L.t1pred, cols: false,
        opts: [{ t: 'A steeper ramp', ok: true }, { t: 'A gentler ramp', why: 'Rubber is rougher than wood. Rough means more friction, not less.' }, { t: 'Exactly the same slope', why: 'Friction depends on the nature of the surfaces. Rubber is rougher.' }] });
      if (!t) ctx.award(40);
    }
    let best = 0;
    const lim = ctx.challenge ? 1 : 2;
    for (let a = 0; a < lim; a++) {
      const r = await tiltOnce(ctx, R, i, a, lim);
      const pts = r.slipped ? 0 : Math.round(Math.max(0, r.deg / R.limit) * 100);
      best = Math.max(best, pts);
      const more = a < lim - 1;
      const p = ctx.showPanel(`<div class="kicker">The Ramp · round ${i + 1} of 2</div><h2>${r.slipped ? 'It slipped!' : `Locked at ${fmt(r.deg)}°`}</h2>
        ${scoreLine(pts, r.slipped ? `Static friction let go at ${R.limit}°. Then sliding friction could not hold it.` : `Static friction was using ${Math.round(r.grip * 100)}% of its grip.`)}`,
      `${more ? '<button class="btn ghost" data-act="again">Try again</button>' : ''}<button class="btn primary pulse" data-act="go">Next</button>`);
      nsay(r.slipped ? 'Whee! There it goes!' : 'Locked in!');
      const act = await ctx.act(p, ['again', 'go']); stop();
      if (act === 'go') break;
    }
    results.push(best); ctx.award(best);
  }
  P.setRamp(0); P.setAngleText('0°');
  await panelTalk(ctx, { kicker: 'Training 1 · Debrief', title: 'Static friction holds, until it lets go', keys: ['t1end'],
    extra: `<table class="notebook"><tr><th>Crate</th><th>Slips at</th></tr><tr><td>Wood on wood</td><td>${ROUNDS[0].limit}°</td></tr><tr><td>Rubber pad on wood</td><td>${ROUNDS[1].limit}°</td></tr></table><p class="note"><b>Agent log:</b> a body at rest is held by <b>static friction</b>. Once it slides, the weaker <b>sliding friction</b> acts.</p>`,
    btn: 'Next: Three Pulls' });
}

function tiltOnce(ctx, R, i, a, lim) {
  return new Promise((resolve, reject) => {
    P.setRamp(0); P.setAngleText('0°');
    let deg = 0, done = false, started = false;
    const rate = ctx.challenge ? 7 : 5.5;
    const p = ctx.showPanel(`<div class="kicker">The Ramp · round ${i + 1} of 2${lim > 1 ? ` · try ${a + 1} of ${lim}` : ''}</div><h2>${esc(R.label)}</h2>
      ${meter('ang', 'Ramp angle', '0°')}${meter('grip', 'Static friction in use', '0%')}<p class="small muted">Hold Tilt (or the space bar). Let go to lock the ramp.</p>`,
    '<button class="btn primary big holdbtn" id="tiltBtn">Hold: Tilt</button>');
    const hb = holdButton(p.querySelector('#tiltBtn'), (on) => { if (on) { started = true; sfx.click(); } else if (started && !done) finish(false); });
    window.FA && (window.FA.debug.rampHold = (on) => { if (on) { started = true; held = true; } else { held = false; if (started && !done) finish(false); } });
    let held = false;
    const abortCheck = setInterval(() => { try { ctx.check(); } catch (e) { clearInterval(abortCheck); hb.off(); A && (A.tick = null); reject(e); } }, 300);
    A.tick = (dt) => {
      if (done) return;
      if (hb.isHeld() || held) deg = Math.min(60, deg + rate * dt);
      P.setRamp(deg);
      const grip = Math.tan(deg * Math.PI / 180) / Math.tan(R.limit * Math.PI / 180);
      setMeter('ang', deg / 50, `${fmt(Math.round(deg * 10) / 10)}°`);
      setMeter('grip', grip, `${Math.min(100, Math.round(grip * 100))}%`, grip > 0.9 ? '#ff6b6b' : grip > 0.7 ? '#ffc93c' : '#4be3a0');
      dbg('ramp', { deg, limit: R.limit });
      if (deg >= R.limit) finish(true);
    };
    function finish(slipped) {
      if (done) return; done = true; A.tick = null; hb.off(); clearInterval(abortCheck);
      const grip = Math.tan(deg * Math.PI / 180) / Math.tan(R.limit * Math.PI / 180);
      P.setAngleText(`${Math.round(deg)}°`);
      if (!slipped) { sfx.clunk(); resolve({ deg: Math.round(deg * 10) / 10, slipped, grip }); return; }
      sfx.whoosh();
      const at0 = P.crateAt;
      ctx.tween(1.1, (k) => { P.setRamp(deg, at0 - k * k * 4.8); }, ease.lin).then(() => { sfx.clunk(); P.setRamp(deg, at0); resolve({ deg, slipped, grip }); }).catch(reject);
    }
  });
}

// ======================= Training 2: Three Pulls =======================
async function threePulls(ctx) {
  ctx.setScene(A); setAll('bench'); P.setRollers(false); P.setBlock(); P.setPull(-1.6, 0);
  await ctx.cam(...CAM.bench, 1.2);
  await panelTalk(ctx, { kicker: 'Training 2 of 4 · Three Pulls', title: 'Start, slide, roll', keys: ['t2a'], btn: 'Ready' });
  const tries = await choose(ctx, { kicker: 'Three Pulls · predict first', question: L.t2pred, cols: true,
    opts: [{ t: 'Starting it moving', ok: true }, { t: 'Keeping it sliding', why: 'Once it moves, it is easier to keep going. Think about the first push on a heavy almirah.' }, { t: 'Rolling it on rollers', why: 'Rollers make it much easier. Rolling friction is the smallest.' }] });
  if (!tries) ctx.award(40);
  await panelTalk(ctx, { kicker: 'Three Pulls', title: 'Pull one: flat on the table', keys: ['t2start'], btn: 'Pull' });
  await pullOne(ctx, { label: 'Flat on the table', start: 8, keep: 6 });
  ctx.award(60);
  await panelTalk(ctx, { kicker: 'Three Pulls', title: 'Static 8 N, sliding 6 N', keys: ['t2slide'], btn: 'Next' });
  P.setRollers(true); P.setBlock(); P.setPull(-1.6, 0);
  await panelTalk(ctx, { kicker: 'Three Pulls', title: 'Pull two: on rollers', keys: ['t2roll'], btn: 'Pull' });
  await pullOne(ctx, { label: 'On rollers', start: 2, keep: 1.5, rolling: true });
  ctx.award(60);
  const table = `<table class="notebook"><tr><th>Friction</th><th>Force</th></tr><tr><td>Static (to start it)</td><td><b>8 N</b></td></tr><tr><td>Sliding (to keep it sliding)</td><td><b>6 N</b></td></tr><tr><td>Rolling (on rollers)</td><td><b>1.5 N</b></td></tr></table>`;
  await panelTalk(ctx, { kicker: 'Three Pulls · results', title: 'Rollers win', extra: table, keys: ['t2rollRes'], btn: 'Next' });
  const rk = await choose(ctx, { kicker: 'Three Pulls · rank them', question: L.t2rank, top: table,
    opts: [{ t: 'Rolling < sliding < static', ok: true }, { t: 'Static < sliding < rolling', why: 'Look at the table: the rollers needed the least force.' }, { t: 'Sliding < rolling < static', why: 'Rolling needed only 1.5 N, less than sliding.' }] });
  if (!rk) ctx.award(50);
  // calculation with the dial
  const lim = ctx.challenge ? 1 : 2;
  let best = 0;
  for (let a = 0; a < lim; a++) {
    const p = ctx.showPanel(`<div class="kicker">Three Pulls · calculation${lim > 1 ? ` · try ${a + 1} of ${lim}` : ''}</div><h2>Rollers for a 240 N crate</h2>${K.show('t2calc')}
      <div class="rule"><b>Sliding: 240 N.</b> On rollers it needs a quarter of that. How many newtons?</div>${dialHTML('N', 5, 300)}`,
    '<button class="btn primary" data-act="push">Set it</button>');
    if (a === 0) talk('t2calc');
    const dial = bindDial(p, 5, 300);
    dbg('dialNeed', 60);
    window.FA && (window.FA.debug.dial = (x) => dial.set(x));
    while (true) { await ctx.act(p, ['push']); if (dial.get() > 0) break; }
    stop();
    const v = dial.get(), ok = v === 60, pts = ok ? (a === 0 ? 100 : 60) : 0;
    best = Math.max(best, pts);
    if (ok) sfx.correct(); else sfx.wrong();
    const more = !ok && a < lim - 1;
    const q = ctx.showPanel(`<div class="kicker">Three Pulls · calculation</div><h2>${ok ? 'Right on!' : v > 60 ? 'Too much!' : 'Too little!'}</h2>
      ${scoreLine(pts, `You set ${v} N.`)}<p class="small muted">Working: a quarter of 240 is 240 ÷ 4 = <b>60 N</b>.</p>`,
    `${more ? '<button class="btn ghost" data-act="again">Try again</button>' : ''}<button class="btn primary pulse" data-act="go">Next</button>`);
    nsay(ok ? 'Right on!' : v > 60 ? 'Too much!' : 'Too little!');
    const act = await ctx.act(q, ['again', 'go']); stop();
    if (act === 'go') break;
  }
  ctx.award(best);
  P.setRollers(false); P.setBlock(); P.setPull(-1.6, 0);
  await panelTalk(ctx, { kicker: 'Training 2 · Debrief', title: 'Rolling < sliding < static', keys: ['t2end'], extra: table, btn: 'Next: the Load Shifter' });
}

function pullOne(ctx, T) {
  return new Promise((resolve, reject) => {
    let done = false, dragging = false;
    const p = ctx.showPanel(`<div class="kicker">Three Pulls · pulling</div><h2>${esc(T.label)}</h2>
      <p class="caption small">Drag to the <b>right</b> slowly, anywhere on the arena. Watch the spring balance.</p>
      ${meter('sb', 'Spring balance', '0 N')}<p class="small muted" id="btState"></p>`);
    const st = (x) => { const e = document.getElementById('btState'); if (e) e.textContent = x; };
    const startX = -1.6;
    const stopDrag = onDrag({
      down: () => { dragging = true; },
      move: (e, sx) => {
        if (!dragging || done) return;
        const reading = Math.max(0, Math.min(12, (e.clientX - sx) / (0.45 * innerWidth) * 12));
        const r = Math.round(reading * 2) / 2;
        P.setPull(startX, r); setMeter('sb', r / 12, `${fmt(r)} N`);
        if (r >= T.start) slip();
      },
      up: () => { dragging = false; if (!done) { P.setPull(startX, 0); setMeter('sb', 0, '0 N'); st('You let go before it moved. Pull a bit further.'); } },
    });
    const abortCheck = setInterval(() => { try { ctx.check(); } catch (e) { clearInterval(abortCheck); stopDrag(); reject(e); } }, 300);
    window.FA && (window.FA.debug.pull = () => slip());
    function slip() {
      if (done) return; done = true; stopDrag(); clearInterval(abortCheck);
      sfx.clunk(); nsay(T.rolling ? 'Rolling!' : 'It broke free!');
      st(`It started moving at ${fmt(T.start)} N.`);
      ctx.tween(2.2, (k) => {
        const x = startX + k * 2.6; P.setBlock(x);
        const r = k < 0.15 ? T.start - (T.start - T.keep) * (k / 0.15) : T.keep;
        P.setPull(x, r); setMeter('sb', r / 12, `${fmt(r)} N`);
        if (k > 0.2) st(`Moving: ${fmt(T.keep)} N keeps it ${T.rolling ? 'rolling' : 'sliding'}.`);
      }, ease.lin).then(async () => { await ctx.wait(0.8); resolve(); }).catch(reject);
    }
  });
}

// ======================= Training 3: the Load Shifter =======================
async function loadShifter(ctx) {
  ctx.setScene(A); setAll('floor');
  const START = -3.6, GOAL = 8.4, HALF = 1.15;
  let cx = START, logs = [START - 0.8, START, START + 0.8];
  P.placeLoad(cx, logs);
  const camAt = (x, d = 0) => flyCam([x + 1.5, 4.6, 9.5], [x + 1.5, 0.8, 0], d);
  await camAt(cx, 1.2);
  await panelTalk(ctx, { kicker: 'Training 3 of 4 · Load Shifter', title: 'Into the vault', keys: ['t3a', 't3b'], btn: 'Start' });
  const ENERGY = 60;
  const r = await new Promise((resolve, reject) => {
    let energy = ENERGY, done = false, dragging = false, dropped = 0, said = false, held = false, rollM = 0, dragM = 0;
    const p = ctx.showPanel(`<div class="kicker">Load Shifter</div><h2>Push the Core crate into the vault</h2>
      ${meter('en', 'Energy', `${ENERGY}`)}${meter('ds', 'Distance', '0 of 12 m')}<p class="small muted" id="lsState">Hold Push.</p>`,
    '<div class="row"><button class="btn ghost" id="logBtn">Move a log</button><button class="btn primary big holdbtn" id="pushBtn">Hold: Push</button></div>');
    const st = (x) => { const e = document.getElementById('lsState'); if (e) e.textContent = x; };
    const hb = holdButton(p.querySelector('#pushBtn'), () => {});
    const free = () => logs.map((x, i) => ({ x, i })).filter(o => o.x < cx - HALF);
    const moveLog = () => {
      if (done) return;
      const f = free().sort((m, n) => m.x - n.x)[0];
      if (!f) { st('No log is free yet. Wait until one comes out at the back.'); return; }
      logs[f.i] = cx + HALF - 0.1; sfx.click(); nsay('Log moved!');
    };
    p.querySelector('#logBtn').addEventListener('click', moveLog);
    window.FA && (window.FA.debug.loadPush = (on) => { held = on; });
    window.FA && (window.FA.debug.moveLog = moveLog);
    const abortCheck = setInterval(() => { try { ctx.check(); } catch (e) { clearInterval(abortCheck); hb.off(); A && (A.tick = null); reject(e); } }, 300);
    A.tick = (dt) => {
      if (done) return;
      const h = Math.min(dt, 0.05);
      const under = logs.filter(x => Math.abs(x - cx) <= HALF);
      const frontOk = under.some(x => x >= cx + 0.05);
      const rolling = under.length >= 1 && frontOk;
      dropped += ((rolling ? 0 : 1) - dropped) * Math.min(1, h * 8);
      if (hb.isHeld() || held) {
        const v = rolling ? 1.7 : 0.55, dx = v * h;
        cx += dx;
        if (rolling) { logs = logs.map(x => (Math.abs(x - cx) <= HALF + dx ? x + dx / 2 : x)); rollM += dx; } else dragM += dx;
        energy -= dx * (rolling ? 2 : 8);
        if (!rolling) { st('The front is dragging! Move a log to the front.'); if (Math.random() < h * 3) sfx.puff(); }
        else st(`Rolling. Logs free at the back: ${free().length}.`);
        if (!said && rollM > 3) { said = true; L.t3half && K.speak('t3half'); }
      }
      P.placeLoad(cx, logs, dropped);
      camAt(cx, 0);
      setMeter('en', energy / ENERGY, `${Math.max(0, Math.round(energy))}`, energy / ENERGY < 0.3 ? '#ff6b6b' : undefined);
      setMeter('ds', (cx - START) / (GOAL - START), `${fmt(Math.min(12, Math.round((cx - START) * 10) / 10))} of 12 m`);
      dbg('load', { cx, free: free().length, rolling });
      if (cx >= GOAL || energy <= 0) {
        done = true; A.tick = null; hb.off(); clearInterval(abortCheck);
        resolve({ win: cx >= GOAL, energy: Math.max(0, energy), rollM, dragM });
      }
    };
  });
  const pts = r.win ? 100 + Math.round(r.energy) * 3 : Math.round((cx - START) / 12 * 60);
  ctx.award(pts);
  if (r.win) { sfx.fanfare(); A.burstAt(new THREE.Vector3(9, 1.6, 0), 5, 0x39ffb0); }
  await panelTalk(ctx, { kicker: 'Training 3 · Debrief', title: r.win ? 'In the vault!' : 'Out of energy',
    extra: `${scoreLine(pts, `Rolled ${fmt(Math.round(r.rollM * 10) / 10)} m, dragged ${fmt(Math.round(r.dragM * 10) / 10)} m, ${Math.round(r.energy)} energy left.`)}<p class="note"><b>Agent log:</b> each metre rolled cost <b>2</b> energy, each metre dragged cost <b>8</b>. Rolling friction is less than sliding friction, so <b>rollers</b> shift heavy loads.</p>`,
    keys: r.win ? ['t3win', 't3end'] : ['t3lose', 't3end'], btn: 'Next: the Friction Spotter' });
}

// ======================= Training 4: Friction Spotter countdown =======================
async function spotRun(ctx) {
  ctx.setScene(A); setAll('holo'); V.visible = true; V.userData.baseY = 6.5; V.position.set(0, 6.5, -6); V.scale.setScalar(0.8); V.userData.setPower(0.5);
  P.setHolo('FRICTION SPOTTER');
  await ctx.cam(...CAM.holo, 1.2);
  await panelTalk(ctx, { kicker: 'Training 4 of 4 · Friction Spotter', title: 'Name the friction!', keys: ['t4a', 't4b'], btn: 'Go!' });
  const total = ctx.challenge ? 75 : 100;
  const T = K.clock(ctx, { total, label: 'She reaches the door in', hurryKey: 't4hurry' });
  T.start();
  let pts = 0;
  const order = shuffle(SPOT);
  const kinds = ['Static friction', 'Sliding friction', 'Rolling friction'];
  try {
    for (let j = 0; j < order.length; j++) {
      const g = order[j];
      P.setHolo(g.text.length > 34 ? g.text.replace(/^(.{20,34}?) /, '$1\n') : g.text); sfx.whoosh();
      V.position.x = -4 + 8 * (1 - T.left / total);
      const top = () => `${T.html()}<h2>${j + 1} of ${order.length}: ${esc(g.text)}</h2>`;
      const t1 = await choose(ctx, { kicker: 'Friction Spotter', question: { who: 'cmdr', text: 'Which friction?' }, top, cols: false,
        opts: kinds.map(t => ({ t, ok: t === g.ans, why: t === g.ans ? '' : g.why })), onWrong: () => { T.penalty(8); sfx.thunder(); } });
      pts += t1 ? 10 : 30; sfx.coin();
    }
  } finally { T.stop(); }
  const inTime = T.inTime(), bonus = inTime ? Math.ceil(T.left) * 3 : 0;
  ctx.award(pts + bonus);
  if (inTime) { A.burstAt(new THREE.Vector3(0, 2, 0), 12, 0x39ffb0); sfx.fanfare(); P.setHolo('DOOR SEALED'); }
  V.visible = false;
  await panelTalk(ctx, { kicker: 'Friction Spotter · Debrief', title: inTime ? 'Door sealed!' : 'She got a crate out',
    extra: `<p class="caption">Friction Spotter: <b>+${pts}</b>${inTime ? `, time bonus <b>+${bonus}</b>` : ''}.</p>`,
    keys: inTime ? ['t4win', 't4end'] : ['t4late', 't4end'], btn: 'On to the questions' });
}
