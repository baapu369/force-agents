// Mission 7: Pin Point (page 141)
// The Pin Press (pointed and blunt pins against cardboard that tears at 40 N/cm²), the Sand Pit (P = F/A for
// a brick on three faces), the Press Plate (pressure varies inversely as the area), the Spike Run countdown,
// and Spike, where each dart's tip area decides the force to use.
import { THREE, flyCam, ease, removeLabels, disposeScene } from '../engine.js';
import { buildArena } from '../scenes/arena.js';
import { buildM7 } from '../scenes/m7props.js';
import { makeVillain } from '../scenes/villains.js';
import { sfx, say, stop, registerClips, preloadClips, setMusicIntensity } from '../audio.js';
import { esc, shuffle } from '../ui.js';
import { makeKit, allText } from './kit.js';
import { calcBoss, SHOTS } from './boss.js';
import { holdButton, meter, setMeter, scoreLine, dialHTML, bindDial, fmt } from './act.js';
import { L, REACT, BOSS, NEEDS, EXTRA } from './m7-script.js';
import { CLIPS } from '../data/voice-m7.js';

let A = null, P = null, V = null;
const K = makeKit({ L, REACT });
const { talk, panelTalk, choose } = K;
const nsay = (t) => say(t, { who: (EXTRA.find(e => e.text === t) || { who: 'nudge' }).who });
const dbg = (k, v) => { if (window.FA && window.FA.debug) window.FA.debug[k] = v; };
const CAM = {
  wide: [[0, 12, 20], [0, 1, -2]],
  press: [[-6.2, 3.4, 2.8], [-6.6, 2.4, -4]],
  pit: [[7, 4.6, 4.4], [7, 1.2, -4]],
  plate: [[0, 3.6, 12.4], [0, 0.9, 6]],
  holo: [[0, 3.6, 9], [0, 2.6, 0]],
};
const cam = (k, d = 1.2) => flyCam(CAM[k][0], CAM[k][1], d);
const setAll = (...keys) => { A.only(); P.only(...keys); };

export default {
  build() {
    A = buildArena(); P = buildM7(A);
    V = makeVillain('spike'); V.visible = false; A.scene.add(V);
    A.extraTick = (dt, t) => { V.userData.tick(dt, t); if (V.visible) V.position.y = (V.userData.baseY ?? 1.2) + Math.sin(t * 2) * 0.2; };
    registerClips(CLIPS);
    preloadClips(allText(L, REACT, BOSS).slice(0, 12));
    return () => { setMusicIntensity(1); if (A) { A.tick = null; A.extraTick = null; removeLabels(A); disposeScene(A.scene); } A = P = V = null; };
  },

  beats: [
    { title: 'Spike', lines: K.lines('b1a', 'b1b', 'b1c'),
      show: async (ctx) => { ctx.setScene(A); setAll('press'); V.visible = true; V.userData.baseY = 1.2; V.position.set(0, 1.2, -2); V.scale.setScalar(1); V.userData.setPower(0.45);
        await ctx.cam([0, 4, 8], [0, 1.8, -2], 1); A.burstAt(new THREE.Vector3(0, 2, -2), 6, 0xff3ad2); sfx.thunder(); V.userData.setMood('laugh');
        await ctx.tween(3, (k) => { V.rotation.y = Math.sin(k * 8) * 0.7; }); V.userData.setMood('grumpy'); V.rotation.y = 0; } },
    { title: 'Pressure', html: '<p><b>Pressure</b> is the force acting per unit area.</p><p class="note" style="font-size:1.2em"><b>Pressure = Force ÷ Area</b> &nbsp; P = F/A</p><p>The <b>SI unit</b> of pressure is <b>newtons per square metre</b> (N/m²).</p>', lines: K.lines('b2a', 'b2b'),
      show: async (ctx) => { ctx.setScene(A); V.visible = false; setAll('plate'); P.setPlate(0.04); P.setPlateSign('120 N ÷ 0.04 m² = 3000 N/m²'); await ctx.cam(...CAM.plate, 1); } },
    { title: 'Pointed and blunt', html: '<ul class="facts"><li><b>Pointed pin:</b> very small area, force concentrated, pressure <b>increased</b>. A slight push pierces the cardboard.</li><li><b>Blunt pin:</b> large area, force spread out, pressure <b>reduced</b>. You must push hard.</li></ul><p class="note">Small area: <b>large pressure</b>. Large area: <b>small pressure</b>. Pressure varies <b>inversely</b> as the area.</p>', lines: K.lines('b3a', 'b3b', 'b3c'),
      show: async (ctx) => { ctx.setScene(A); V.visible = false; setAll('press'); P.setPinKind(true); P.setPin(0, 0); P.setPinSign(''); await ctx.cam(...CAM.press, 1);
        await ctx.tween(2, (k) => P.setPin(k > 0.5 ? (k - 0.5) * 1.2 : 0, Math.min(1, k * 2)), ease.lin); } },
  ],

  async flyIn(ctx) {
    await pinPress(ctx);
    await sandPit(ctx);
    await pressPlate(ctx);
    await spikeRun(ctx);
  },
  quizScene(ctx) { ctx.setScene(A); V.visible = false; setAll('pit'); P.setBrick('big', 0, 0.15); P.setPitSign('P = F ÷ A'); cam('pit', 1.2); },
  flair: K.flair,
  bonusLine: L.bonus,
  async boss(ctx, run) {
    ctx.setScene(A); A.only('lane'); P.only(); A.tick = null;
    A.props.target.visible = false;
    const r = await calcBoss(ctx, run, { A, V, K, who: 'spike', name: 'Spike', BOSS,
      keys: { start: ['bossA', 'bossB'], win: ['bossWin1', 'bossWin2'], lose: ['bossLose1', 'bossLose2'], over: ['bossOver1', 'bossOver2'] },
      shot: SHOTS.pressure });
    A.props.target.visible = true;
    return r;
  },
};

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

// ======================= Training 1: Pin Press =======================
const TEAR = 40;
function pressOnce(ctx, R) {
  return new Promise((resolve, reject) => {
    P.setPinKind(R.pointed); P.setPin(0, 0); P.setPinSign(`0 N on ${R.area} cm²\n= 0 N/cm²`);
    let F = 0, done = false, held = false, t = 0;
    const p = ctx.showPanel(`<div class="kicker">Pin Press · ${R.pointed ? 'pointed pin' : 'blunt pin'}</div><h2>Push it through the cardboard</h2>
      <div class="rule"><b>Tip area: ${R.area} cm².</b> The cardboard tears at ${TEAR} N/cm².</div>
      ${meter('pf', 'Thumb force', '0 N')}${meter('pp', 'Pressure on the cardboard', '0 N/cm²')}<p class="small muted">Hold Press (or the space bar).</p>`,
    '<button class="btn primary big holdbtn" id="pressBtn">Hold: Press</button>');
    const hb = holdButton(p.querySelector('#pressBtn'), () => {});
    window.FA && (window.FA.debug.pressHold = (on) => { held = on; });
    const abortCheck = setInterval(() => { try { ctx.check(); } catch (e) { clearInterval(abortCheck); hb.off(); A && (A.tick = null); reject(e); } }, 300);
    A.tick = (dt) => {
      if (done) return;
      const h = Math.min(dt, 0.05); t += h;
      if (hb.isHeld() || held) F += (1 + F * 0.45) * h; else F = Math.max(0, F - 8 * h);
      const Pc = F / R.area;
      P.setPin(Math.min(0.02, Pc / TEAR * 0.02), Math.min(1, F / 22));
      P.setPinSign(`${fmt(Math.round(F * 10) / 10)} N on ${R.area} cm²\n= ${Math.round(Pc)} N/cm²`);
      setMeter('pf', F / 22, `${fmt(Math.round(F * 10) / 10)} N`);
      setMeter('pp', Pc / TEAR, `${Math.round(Pc)} N/cm²`, Pc >= TEAR * 0.8 ? '#ff6b6b' : undefined);
      dbg('pin', { F, Pc });
      if (Pc >= TEAR) {
        done = true; A.tick = null; hb.off(); clearInterval(abortCheck); sfx.pop(); nsay('Pierced!');
        const Fend = Math.round(R.area * TEAR * 10) / 10;
        P.setPinSign(`${fmt(Fend)} N on ${R.area} cm²\n= ${TEAR} N/cm²`);
        ctx.tween(0.4, (k) => P.setPin(0.02 + k * 0.6, 1), ease.out).then(() => resolve({ F: Fend, t })).catch(reject);
      }
    };
  });
}
async function pinPress(ctx) {
  ctx.setScene(A); setAll('press'); P.setPinKind(true); P.setPin(0, 0);
  await ctx.cam(...CAM.press, 1.2);
  await panelTalk(ctx, { kicker: 'Training 1 of 4 · Pin Press', title: 'Pointed or blunt?', keys: ['t1a', 't1b'], btn: 'Ready' });
  const r1 = await pressOnce(ctx, { pointed: true, area: 0.05 });
  ctx.award(60);
  await panelTalk(ctx, { kicker: 'Pin Press', title: `Pierced with only ${fmt(r1.F)} N`, keys: ['t1blunt'], btn: 'Ready' });
  const r2 = await pressOnce(ctx, { pointed: false, area: 0.5 });
  ctx.award(60);
  const table = `<table class="notebook"><tr><th>Pin</th><th>Area</th><th>Force to pierce</th></tr><tr><td>Pointed</td><td>0.05 cm²</td><td><b>${fmt(r1.F)} N</b></td></tr><tr><td>Blunt</td><td>0.5 cm²</td><td><b>${fmt(r2.F)} N</b></td></tr></table>`;
  await panelTalk(ctx, { kicker: 'Pin Press · results', title: 'Ten times the area, ten times the force', extra: table, keys: ['t1cmp'], btn: 'Next' });
  await dialAsk(ctx, { kicker: 'Pin Press · calculation', title: 'The drawing pin', intro: K.show('t1calc'),
    rule: '<b>Tip area: 0.1 cm². Needed: 40 N/cm².</b> Force = pressure × area. How many newtons?', unit: 'N', step: 0.5, max: 30, need: 4,
    working: '40 × 0.1 = <b>4 N</b>. Check: 4 ÷ 0.1 = 40 N/cm².', btn: 'Press',
    onSet: async (v) => { P.setPinKind(true); const ok = v / 0.1 >= TEAR; await ctx.tween(0.5, (k) => P.setPin(ok ? k * 0.6 : 0.01, Math.min(1, v / 22)), ease.out); } });
  await panelTalk(ctx, { kicker: 'Training 1 · Debrief', title: 'Small area, large pressure', keys: ['t1end'], extra: table, btn: 'Next: the Sand Pit' });
}

// ======================= Training 2: Sand Pit =======================
async function sandPit(ctx) {
  ctx.setScene(A); setAll('pit'); P.setBrick('big', 2.5, 0); P.setPitSign('Brick: 60 N');
  await ctx.cam(...CAM.pit, 1.2);
  await panelTalk(ctx, { kicker: 'Training 2 of 4 · Sand Pit', title: 'One brick, three faces', keys: ['t2a'], btn: 'Next' });
  const t = await choose(ctx, { kicker: 'Sand Pit · predict first', question: L.t2pred, cols: false,
    opts: [{ t: 'Standing on its small end', ok: true }, { t: 'Lying flat on its biggest face', why: 'The biggest face spreads the weight over the most area. Less pressure, less sinking.' }, { t: 'The same on every face', why: 'The force is the same, but the area is not. Pressure depends on both.' }] });
  if (!t) ctx.award(40);
  await panelTalk(ctx, { kicker: 'Sand Pit', title: 'P = F ÷ A', keys: ['t2calc'], btn: 'Start' });
  const FACES = [['big', 'lying flat', 0.06], ['side', 'on its long side', 0.03], ['end', 'standing on its end', 0.02]];
  const log = [];
  for (const [face, label, area] of FACES) {
    P.setBrick(face, 2.5, 0); P.setPitSign(`60 N ${label}: ${area} m²`);
    const need = Math.round(60 / area);
    await dialAsk(ctx, { kicker: `Sand Pit · ${label}`, title: `Brick ${label}`, rule: `<b>Force 60 N. Area in contact ${area} m².</b> What pressure does it put on the sand?`,
      unit: 'N/m²', step: 100, max: 5000, need, working: `60 ÷ ${area} = <b>${need} N/m²</b>.`, btn: 'Drop it',
      onSet: async () => { sfx.whoosh(); await ctx.tween(0.5, (k) => P.setBrick(face, 2.5 * (1 - k * k), 0), ease.lin); sfx.clunk(); const sink = need / 3000 * 0.45; await ctx.tween(0.6, (k) => P.setBrick(face, 0, sink * k), ease.out); P.setPitSign(`${need} N/m²: sank ${Math.round(sink / 6 * 100)} cm`); } });
    log.push([label, area, need]);
  }
  const table = `<table class="notebook"><tr><th>Face</th><th>Area</th><th>Pressure</th></tr>${log.map(r => `<tr><td>${esc(r[0])}</td><td>${r[1]} m²</td><td><b>${r[2]} N/m²</b></td></tr>`).join('')}</table>`;
  await panelTalk(ctx, { kicker: 'Training 2 · Debrief', title: 'Smallest face, deepest dent', extra: table, keys: ['t2end'], btn: 'Next: the Press Plate' });
}

// ======================= Training 3: Press Plate =======================
async function pressPlate(ctx) {
  ctx.setScene(A); setAll('plate'); P.setPlate(0.08); P.setPlateSign('120 N on 0.08 m² = 1500 N/m²');
  await ctx.cam(...CAM.plate, 1.2);
  await panelTalk(ctx, { kicker: 'Training 3 of 4 · Press Plate', title: 'Same force, change the area', keys: ['t3a', 't3b'], btn: 'Start' });
  const TARGETS = [[4000, 0.03], [2000, 0.06], [1000, 0.12]];
  for (let i = 0; i < TARGETS.length; i++) {
    const [Pt, Aneed] = TARGETS[i];
    await dialAsk(ctx, { kicker: `Press Plate · target ${i + 1} of 3`, title: `Make it exactly ${Pt} N/m²`, rule: `<b>Force 120 N. Wanted: ${Pt} N/m².</b> A = F ÷ P. What area?`,
      unit: 'm²', step: 0.01, max: 0.2, need: Aneed, working: `120 ÷ ${Pt} = <b>${Aneed} m²</b>.`, btn: 'Set the plate',
      onSet: async (v) => { const from = P.pad.scale.x; await ctx.tween(0.6, (k) => P.setPlate(Math.max(0.005, (from / 10) ** 2 + ((v) - (from / 10) ** 2) * k)), ease.inOut); P.setPlateSign(`120 N on ${fmt(v)} m² = ${Math.round(120 / v)} N/m²`); } });
    if (i === 1) {
      const t = await choose(ctx, { kicker: 'Press Plate · think', question: L.t3q, cols: false,
        top: '<table class="notebook"><tr><th>Area</th><th>Pressure</th></tr><tr><td>0.03 m²</td><td>4000 N/m²</td></tr><tr><td>0.06 m²</td><td>2000 N/m²</td></tr></table>',
        opts: [{ t: 'It halved', ok: true }, { t: 'It doubled', why: 'Look at the table: 4000 became 2000.' }, { t: 'It stayed the same', why: 'The force stayed the same, but the pressure changed.' }] });
      if (!t) ctx.award(40);
    }
  }
  await panelTalk(ctx, { kicker: 'Training 3 · Debrief', title: 'Pressure varies inversely as area', keys: ['t3end'],
    extra: '<table class="notebook"><tr><th>Area</th><th>Pressure (120 N)</th></tr><tr><td>0.03 m²</td><td>4000 N/m²</td></tr><tr><td>0.06 m²</td><td>2000 N/m²</td></tr><tr><td>0.12 m²</td><td>1000 N/m²</td></tr></table>', btn: 'Next: the Spike Run' });
}

// ======================= Training 4: Spike Run countdown =======================
async function spikeRun(ctx) {
  ctx.setScene(A); setAll('holo'); V.visible = true; V.userData.baseY = 6.5; V.position.set(0, 6.5, -6); V.scale.setScalar(0.8); V.userData.setPower(0.5);
  P.setHolo('SPIKE RUN');
  await ctx.cam(...CAM.holo, 1.2);
  await panelTalk(ctx, { kicker: 'Training 4 of 4 · Spike Run', title: 'More pressure, or less?', keys: ['t4a', 't4b'], btn: 'Go!' });
  const total = ctx.challenge ? 90 : 120;
  const T = K.clock(ctx, { total, label: 'His needles reach the core in', hurryKey: 't4hurry' });
  T.start();
  let pts = 0;
  const order = shuffle(NEEDS);
  try {
    for (let j = 0; j < order.length; j++) {
      const g = order[j];
      P.setHolo(g.text.length > 34 ? g.text.replace(/^(.{20,34}?) /, '$1\n') : g.text); sfx.whoosh();
      const top = () => `${T.html()}<h2>${j + 1} of ${order.length}: ${esc(g.text)}</h2>`;
      const t1 = await choose(ctx, { kicker: 'Spike Run · what is needed?', question: { who: 'cmdr', text: 'More pressure, or less?' }, top, cols: false,
        opts: ['More pressure', 'Less pressure'].map(t => ({ t, ok: t === g.need, why: g.need === 'More pressure' ? 'It needs to pierce or cut: that takes more pressure.' : 'It is sinking or digging in: that needs less pressure.' })), onWrong: () => { T.penalty(8); sfx.thunder(); } });
      const t2 = await choose(ctx, { kicker: 'Spike Run · the fix', question: { who: 'cmdr', text: 'Which fix?' }, top,
        opts: [{ t: g.fix, ok: true }, ...g.wrong.map(w => ({ t: w, why: g.need === 'More pressure' ? 'That spreads the force over more area. Less pressure.' : 'That squeezes the force onto a smaller area. More pressure.' }))], onWrong: () => { T.penalty(8); sfx.thunder(); } });
      pts += (t1 ? 15 : 40) + (t2 ? 15 : 40); sfx.coin();
    }
  } finally { T.stop(); }
  const inTime = T.inTime(), bonus = inTime ? Math.ceil(T.left) * 3 : 0;
  ctx.award(pts + bonus);
  if (inTime) { A.burstAt(new THREE.Vector3(0, 2, 0), 12, 0xff3ad2); sfx.fanfare(); P.setHolo('ALL FIXED'); }
  V.visible = false;
  await panelTalk(ctx, { kicker: 'Spike Run · Debrief', title: inTime ? 'All fixed!' : 'His needles got through',
    extra: `<p class="caption">Spike Run: <b>+${pts}</b>${inTime ? `, time bonus <b>+${bonus}</b>` : ''}.</p>`,
    keys: inTime ? ['t4win', 't4end'] : ['t4late', 't4end'], btn: 'On to the questions' });
}
