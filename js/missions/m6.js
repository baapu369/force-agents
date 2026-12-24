// Mission 6: Weigh Station (page 139)
// The Spring Lab (stretch is proportional to force, then a calculation and the elastic limit), Planet Hopper
// (W = m × g on four worlds, mass stays the same, Equator and poles), the Upthrust Tank, the Mass or Weight
// countdown, and Heavy Hector, where the dial is in kilograms and gravity turns them into newtons.
import { THREE, flyCam, ease, removeLabels, disposeScene } from '../engine.js';
import { buildArena } from '../scenes/arena.js';
import { buildM6 } from '../scenes/m6props.js';
import { makeVillain } from '../scenes/villains.js';
import { sfx, say, stop, registerClips, preloadClips, setMusicIntensity } from '../audio.js';
import { esc, shuffle } from '../ui.js';
import { makeKit, allText } from './kit.js';
import { calcBoss, SHOTS } from './boss.js';
import { holdButton, meter, setMeter, scoreLine, dialHTML, bindDial, fmt } from './act.js';
import { L, REACT, BOSS, MW, EXTRA } from './m6-script.js';
import { CLIPS } from '../data/voice-m6.js';

let A = null, P = null, V = null;
const K = makeKit({ L, REACT });
const { talk, panelTalk, choose } = K;
const nsay = (t) => say(t, { who: (EXTRA.find(e => e.text === t) || { who: 'nudge' }).who });
const dbg = (k, v) => { if (window.FA && window.FA.debug) window.FA.debug[k] = v; };
const CAM = {
  wide: [[0, 12, 20], [0, 1, -2]],
  rig: [[-6.4, 4.4, 4.2], [-6.6, 4.0, -4]],
  plat: [[7, 4.8, 7.8], [7, 3.7, -4]],
  tank: [[0.6, 3.2, 12.5], [0.4, 2.4, 5.4]],
  holo: [[0, 3.6, 9], [0, 2.6, 0]],
};
const cam = (k, d = 1.2) => flyCam(CAM[k][0], CAM[k][1], d);
const setAll = (...keys) => { A.only(); P.only(...keys); };

export default {
  build() {
    A = buildArena(); P = buildM6(A);
    V = makeVillain('hector'); V.visible = false; A.scene.add(V);
    A.extraTick = (dt, t) => { V.userData.tick(dt, t); if (V.visible) V.position.y = (V.userData.baseY ?? 1.2) + Math.sin(t * 1.2) * 0.15; };
    registerClips(CLIPS);
    preloadClips(allText(L, REACT, BOSS).slice(0, 12));
    return () => { setMusicIntensity(1); if (A) { A.tick = null; A.extraTick = null; removeLabels(A); disposeScene(A.scene); } A = P = V = null; };
  },

  beats: [
    { title: 'Heavy Hector', lines: K.lines('b1a', 'b1b', 'b1c'),
      show: async (ctx) => { ctx.setScene(A); setAll('rig'); V.visible = true; V.userData.baseY = 1.2; V.position.set(0, 1.2, -2); V.scale.setScalar(1.1); V.userData.setPower(0.45);
        await ctx.cam([0, 4, 8], [0, 1.8, -2], 1); A.burstAt(new THREE.Vector3(0, 2, -2), 6, 0x7cb8ff); sfx.thunder(); V.userData.setMood('laugh');
        await ctx.tween(3, (k) => { V.rotation.y = Math.sin(k * 6) * 0.5; }); V.userData.setMood('grumpy'); V.rotation.y = 0; } },
    { title: 'Mass and weight', html: '<ul class="facts"><li><b>Mass:</b> the total matter in a body. A constant, in grams or kilograms.</li><li><b>Weight:</b> the force of gravity on a body. W = m × g.</li><li>On Earth, <b>1 kg weighs nearly 10 N</b>.</li><li>Weight <b>varies</b> with the distance from the Equator.</li></ul>', lines: K.lines('b2a', 'b2b', 'b2c'),
      show: async (ctx) => { ctx.setScene(A); V.visible = false; setAll('plat'); P.setPlanet(0x2b6fd6, 0x0a1a3a); P.setWorld('EARTH  g = 10 N/kg'); P.setReading('100 N'); await ctx.cam(...CAM.plat, 1); } },
    { title: 'The spring balance', html: '<p>A <b>spring balance</b> measures force. Springs are <b>elastic</b>: they stretch when pulled and return when the force is removed, if not stretched beyond a limit.</p><p class="note"><b>Robert Hooke</b> invented the spring balance: the stretch is in <b>direct proportion</b> to the force. <b>Christiaan Huygens</b> invented the pendulum clock.</p>', lines: K.lines('b3a', 'b3b', 'b3c'),
      show: async (ctx) => { ctx.setScene(A); V.visible = false; setAll('rig'); P.setLoad(0); P.setStretch(0); P.setStretchSign('0 N'); await ctx.cam(...CAM.rig, 1);
        await ctx.tween(2.5, (k) => { P.setLoad(k > 0.2 ? 2 : 0); P.setStretch(k > 0.2 ? 3 * Math.min(1, (k - 0.2) * 3) : 0); }, ease.lin); P.setStretchSign('2 N: 3 cm'); } },
  ],

  async flyIn(ctx) {
    await springLab(ctx);
    await planetHopper(ctx);
    await upthrust(ctx);
    await mwRun(ctx);
  },
  quizScene(ctx) { ctx.setScene(A); V.visible = false; setAll('plat'); P.setPlanet(0x2b6fd6, 0x0a1a3a); P.setWorld('EARTH  g = 10 N/kg'); P.setReading('100 N'); cam('plat', 1.2); },
  flair: K.flair,
  bonusLine: L.bonus,
  async boss(ctx, run) {
    ctx.setScene(A); A.only('lane'); P.only(); A.tick = null;
    A.props.target.visible = false;
    const r = await calcBoss(ctx, run, { A, V, K, who: 'hector', name: 'Heavy Hector', BOSS,
      keys: { start: ['bossA', 'bossB'], win: ['bossWin1', 'bossWin2'], lose: ['bossLose1', 'bossLose2'], over: ['bossOver1', 'bossOver2'] },
      shot: SHOTS.weight });
    A.props.target.visible = true;
    return r;
  },
};

// a springy settle from one stretch to another
function stretchTo(ctx, from, to, deformed = 0) {
  return ctx.tween(0.9, (k) => { const e = to + (from - to) * Math.exp(-5 * k) * Math.cos(k * 14); P.setStretch(Math.max(0, e), deformed); }, ease.lin);
}

// a dial question with tries; resolves the points
async function dialAsk(ctx, { kicker, title, intro = '', rule, unit, step, max, need, working, btn = 'Set it', onSet = null }) {
  const lim = ctx.challenge ? 1 : 2;
  let best = 0;
  for (let a = 0; a < lim; a++) {
    const p = ctx.showPanel(`<div class="kicker">${esc(kicker)}${lim > 1 ? ` · try ${a + 1} of ${lim}` : ''}</div><h2>${esc(title)}</h2>${a === 0 ? intro : ''}
      <div class="rule">${rule}</div>${dialHTML(unit, step, max)}`, `<button class="btn primary" data-act="push">${esc(btn)}</button>`);
    const dial = bindDial(p, step, max);
    dbg('dialNeed', need);
    window.FA && (window.FA.debug.dial = (x) => dial.set(x));
    while (true) { await ctx.act(p, ['push']); if (dial.get() > 0) break; }
    stop();
    const v = dial.get(), ok = Math.abs(v - need) < 1e-6, pts = ok ? (a === 0 ? 100 : 60) : 0;
    if (onSet) await onSet(v);
    best = Math.max(best, pts);
    if (ok) sfx.correct(); else sfx.wrong();
    const more = !ok && a < lim - 1;
    const res = ok ? 'Right on!' : v > need ? 'Too much!' : 'Too little!';
    const q = ctx.showPanel(`<div class="kicker">${esc(kicker)}</div><h2>${res}</h2>${scoreLine(pts, `You set ${fmt(v)} ${unit}.`)}<p class="small muted">Working: ${working}</p>`,
      `${more ? '<button class="btn ghost" data-act="again">Try again</button>' : ''}<button class="btn primary pulse" data-act="go">Next</button>`);
    nsay(res);
    const act = await ctx.act(q, ['again', 'go']); stop();
    if (act === 'go') break;
  }
  ctx.award(best);
  return best;
}

// ======================= Training 1: Spring Lab =======================
async function springLab(ctx) {
  ctx.setScene(A); setAll('rig'); P.setLoad(0); P.setStretch(0); P.setStretchSign('0 N: 0 cm');
  await ctx.cam(...CAM.rig, 1.2);
  await panelTalk(ctx, { kicker: 'Training 1 of 4 · Spring Lab', title: 'Hang the weights', keys: ['t1a'], btn: 'Start' });
  const rows = [];
  let nW = 0;
  const table = () => `<table class="notebook"><tr><th>Force</th><th>Stretch</th></tr>${rows.map(r => `<tr><td>${r[0]} N</td><td>${fmt(r[1])} cm</td></tr>`).join('')}</table>`;
  while (nW < 4) {
    const p = ctx.showPanel(`<div class="kicker">Spring Lab · weights</div><h2>${nW} of 4 weights hanging</h2>${table()}`, '<button class="btn primary" data-act="hang">Hang a weight (1 N)</button>');
    await ctx.act(p, ['hang']);
    nW++; sfx.clunk(); P.setLoad(nW);
    await stretchTo(ctx, (nW - 1) * 1.5, nW * 1.5);
    rows.push([nW, nW * 1.5]); P.setStretchSign(`${nW} N: ${fmt(nW * 1.5)} cm`);
    ctx.award(15);
  }
  await panelTalk(ctx, { kicker: 'Spring Lab', title: 'Same step every time', extra: table(), keys: ['t1pat'], btn: 'Next' });
  const t = await choose(ctx, { kicker: 'Spring Lab · predict first', question: L.t1pred, top: table(), cols: false,
    opts: [{ t: '9 cm', ok: true }, { t: '6 cm', why: 'Each newton stretched it 1.5 cm, not 1 cm.' }, { t: '12 cm', why: 'Count again: 6 newtons, 1.5 cm each.' }] });
  if (!t) ctx.award(40);
  P.setLoad(6); await stretchTo(ctx, 6, 9); P.setStretchSign('6 N: 9 cm');
  P.setLoad(0, true); await stretchTo(ctx, 9, 12); P.setStretchSign('Stone: 12 cm');
  await dialAsk(ctx, { kicker: 'Spring Lab · calculation', title: 'Weigh the mystery stone', intro: K.show('t1calc'),
    rule: '<b>1.5 cm of stretch for every newton.</b> The stone stretches it 12 cm. What does it weigh?', unit: 'N', step: 1, max: 20, need: 8,
    working: '12 ÷ 1.5 = <b>8 N</b>.' });
  // the elastic limit
  V.visible = true; V.userData.baseY = 1.2; V.position.set(-3.2, 1.2, -3); V.scale.setScalar(0.9); V.rotation.y = -0.6; V.userData.setMood('laugh');
  P.setLoad(8); talk('t1over'); sfx.thunder();
  await stretchTo(ctx, 12, 40, 0);
  await ctx.wait(0.8);
  P.setLoad(0);
  await ctx.tween(1.0, (k) => P.setStretch(40 - 30 * k, k), ease.out);
  P.setStretchSign('0 N: still 10 cm!');
  V.userData.setMood('grumpy');
  await panelTalk(ctx, { kicker: 'Spring Lab', title: 'Stretched beyond its limit', keys: ['t1bent'], btn: 'Next' });
  V.visible = false; V.rotation.y = 0; P.setStretch(0, 0); P.setStretchSign('New spring: 0 cm');
  await panelTalk(ctx, { kicker: 'Training 1 · Debrief', title: 'Stretch is proportional to force', keys: ['t1end'],
    extra: `${table()}<p class="note"><b>Agent log:</b> Robert Hooke: the stretch is in <b>direct proportion</b> to the force, as long as the spring is not stretched <b>beyond its limit</b>.</p>`, btn: 'Next: Planet Hopper' });
}

// ======================= Training 2: Planet Hopper =======================
const WORLDS = [
  { name: 'EARTH', g: 10, color: 0x2b6fd6, em: 0x0a1a3a },
  { name: 'MOON', g: 1.6, color: 0xb9bcc4, em: 0x222222 },
  { name: 'MARS', g: 3.7, color: 0xd2552a, em: 0x2a0a04 },
  { name: 'JUPITER', g: 25, color: 0xd9a066, em: 0x2a1404 },
];
async function planetHopper(ctx) {
  ctx.setScene(A); setAll('plat'); P.setPlanet(0x2b6fd6, 0x0a1a3a); P.setWorld('EARTH  g = 10 N/kg'); P.setReading('? N');
  await ctx.cam(...CAM.plat, 1.2);
  await panelTalk(ctx, { kicker: 'Training 2 of 4 · Planet Hopper', title: 'One crate, four worlds', keys: ['t2a', 't2b'], btn: 'Go' });
  const log = [];
  for (const W of WORLDS) {
    P.setPlanet(W.color, W.em); P.setWorld(`${W.name}  g = ${fmt(W.g)} N/kg`); P.setReading('? N'); sfx.whoosh();
    A.burstAt(new THREE.Vector3(7, 4.2, -7), 6, W.color);
    const need = Math.round(10 * W.g * 10) / 10;
    await dialAsk(ctx, { kicker: `Planet Hopper · ${W.name.toLowerCase()}`, title: `Weigh the crate on ${W.name[0] + W.name.slice(1).toLowerCase()}`,
      rule: `<b>Mass 10 kg. Here g = ${fmt(W.g)} N per kg.</b> W = m × g. What will the spring balance read?`, unit: 'N', step: W.g === 10 || W.g === 25 ? 5 : 1, max: 300, need,
      working: `10 kg × ${fmt(W.g)} = <b>${fmt(need)} N</b>.`, btn: 'Weigh it',
      onSet: async () => { P.setReading(`${fmt(need)} N`); sfx.clunk(); await ctx.wait(0.6); } });
    log.push([W.name, W.g, need]);
  }
  const table = `<table class="notebook"><tr><th>World</th><th>Mass</th><th>Weight</th></tr>${log.map(r => `<tr><td>${r[0][0] + r[0].slice(1).toLowerCase()}</td><td>10 kg</td><td>${fmt(r[2])} N</td></tr>`).join('')}</table>`;
  const t1 = await choose(ctx, { kicker: 'Planet Hopper · mass', question: L.t2mass, top: table, cols: false,
    opts: [{ t: 'No. It is 10 kg on every world.', ok: true }, { t: 'Yes. It was heaviest on Jupiter.', why: 'Heavier means more weight, not more matter. The matter in the crate never changed.' }, { t: 'Yes. It had no mass on the Moon.', why: 'It still had all its matter on the Moon: 10 kg.' }] });
  if (!t1) ctx.award(40);
  P.setPlanet(0x2b6fd6, 0x0a1a3a); P.setWorld('EARTH  g = 10 N/kg');
  const t2 = await choose(ctx, { kicker: 'Planet Hopper · Equator or pole?', question: L.t2eq, cols: false,
    opts: [{ t: 'At the North Pole: 98.3 N', ok: true }, { t: 'At the Equator: 97.8 N', why: 'g is smaller at the Equator, so the weight is smaller there.' }, { t: 'The same in both places', why: 'g changes with the distance from the Equator, so weight changes too.' }] });
  if (!t2) ctx.award(40);
  await panelTalk(ctx, { kicker: 'Training 2 · Debrief', title: 'Mass stays, weight changes', extra: `${table}<p class="note"><b>Agent log:</b> W = m × g. Weight is <b>least at the Equator</b> on Earth.</p>`, keys: ['t2end'], btn: 'Next: the Upthrust Tank' });
}

// ======================= Training 3: Upthrust Tank =======================
async function upthrust(ctx) {
  ctx.setScene(A); setAll('tank'); P.setDip(0); P.setReadingT('12 N');
  await ctx.cam(...CAM.tank, 1.2);
  await panelTalk(ctx, { kicker: 'Training 3 of 4 · Upthrust Tank', title: 'Weigh it in air, then in water', keys: ['t3a', 't3air'], btn: 'Ready' });
  const read = (k) => 12 - 4 * Math.max(0, Math.min(1, (k - 0.45) / 0.45));
  await new Promise((resolve, reject) => {
    let dip = 0, done = false, held = false;
    const p = ctx.showPanel(`<div class="kicker">Upthrust Tank</div><h2>Lower the stone into the water</h2>${meter('rd', 'Spring balance', '12 N')}<p class="small muted">Hold Lower (or the space bar).</p>`,
      '<button class="btn primary big holdbtn" id="lowBtn">Hold: Lower</button>');
    const hb = holdButton(p.querySelector('#lowBtn'), () => {});
    window.FA && (window.FA.debug.lowerHold = (on) => { held = on; });
    const abortCheck = setInterval(() => { try { ctx.check(); } catch (e) { clearInterval(abortCheck); hb.off(); A && (A.tick = null); reject(e); } }, 300);
    A.tick = (dt) => {
      if (done) return;
      if (hb.isHeld() || held) dip = Math.min(1, dip + Math.min(dt, 0.05) * 0.35);
      P.setDip(dip);
      const r = read(dip);
      P.setReadingT(`${fmt(Math.round(r * 10) / 10)} N`);
      setMeter('rd', r / 12, `${fmt(Math.round(r * 10) / 10)} N`);
      if (dip >= 1) { done = true; A.tick = null; hb.off(); clearInterval(abortCheck); sfx.bubble(); resolve(); }
    };
  });
  ctx.award(50);
  await panelTalk(ctx, { kicker: 'Upthrust Tank', title: '12 N in air, 8 N in water', keys: ['t3water'], btn: 'Next' });
  const t = await choose(ctx, { kicker: 'Upthrust Tank · upthrust', question: L.t3up, top: '<table class="notebook"><tr><th>In air</th><th>In water</th></tr><tr><td>12 N</td><td>8 N</td></tr></table>', cols: false,
    opts: [{ t: '4 N upwards', ok: true }, { t: '8 N upwards', why: '8 N is what the balance still reads. The upthrust is the difference: 12 − 8.' }, { t: '20 N upwards', why: 'Take the readings away from each other, do not add them.' }] });
  if (!t) ctx.award(40);
  await dialAsk(ctx, { kicker: 'Upthrust Tank · calculation', title: 'The metal bolt', intro: K.show('t3calc'),
    rule: '<b>In air: 20 N. In water: 17 N.</b> How big is the upthrust?', unit: 'N', step: 1, max: 20, need: 3, working: '20 − 17 = <b>3 N</b> upwards.' });
  P.setDip(0); P.setReadingT('12 N');
  await panelTalk(ctx, { kicker: 'Training 3 · Debrief', title: 'Water pushes up', keys: ['t3end'],
    extra: '<p class="note"><b>Agent log:</b> an object weighs <b>less</b> when submerged in water, because water exerts an <b>upward force (upthrust)</b>.</p>', btn: 'Next: Mass or Weight?' });
}

// ======================= Training 4: Mass or Weight countdown =======================
async function mwRun(ctx) {
  ctx.setScene(A); setAll('holo'); V.visible = true; V.userData.baseY = 6.5; V.position.set(0, 6.5, -6); V.scale.setScalar(0.8); V.userData.setPower(0.5);
  P.setHolo('MASS OR WEIGHT?');
  await ctx.cam(...CAM.holo, 1.2);
  await panelTalk(ctx, { kicker: 'Training 4 of 4 · Mass or Weight?', title: 'Sort the crates!', keys: ['t4a', 't4b'], btn: 'Go!' });
  const total = ctx.challenge ? 70 : 95;
  const T = K.clock(ctx, { total, label: 'The loading bay jams in', hurryKey: 't4hurry' });
  T.start();
  let pts = 0;
  const order = shuffle(MW);
  try {
    for (let j = 0; j < order.length; j++) {
      const g = order[j];
      P.setHolo(g.text.length > 34 ? g.text.replace(/^(.{20,34}?) /, '$1\n') : g.text); sfx.whoosh();
      const top = () => `${T.html()}<h2>${j + 1} of ${order.length}: ${esc(g.text)}</h2>`;
      const t1 = await choose(ctx, { kicker: 'Mass or Weight?', question: { who: 'cmdr', text: 'Mass, or weight?' }, top, cols: false,
        opts: ['Mass', 'Weight'].map(t => ({ t, ok: t === g.ans, why: t === g.ans ? '' : g.why })), onWrong: () => { T.penalty(8); sfx.thunder(); } });
      pts += t1 ? 10 : 30; sfx.coin();
    }
  } finally { T.stop(); }
  const inTime = T.inTime(), bonus = inTime ? Math.ceil(T.left) * 3 : 0;
  ctx.award(pts + bonus);
  if (inTime) { A.burstAt(new THREE.Vector3(0, 2, 0), 12, 0x7cb8ff); sfx.fanfare(); P.setHolo('ALL SORTED'); }
  V.visible = false;
  await panelTalk(ctx, { kicker: 'Mass or Weight? · Debrief', title: inTime ? 'All sorted!' : 'The bay jammed',
    extra: `<p class="caption">Mass or Weight: <b>+${pts}</b>${inTime ? `, time bonus <b>+${bonus}</b>` : ''}.</p>`,
    keys: inTime ? ['t4win', 't4end'] : ['t4late', 't4end'], btn: 'On to the questions' });
}
