// Mission 2: Invisible Hands (pages 135 to 136)
// Frog Leap (muscular force, with a calculation), Comb Charger (electrostatic), Magnet Crane (magnetic),
// Gravity Vault (gravity and kgf to newtons), Force Scanner countdown, then Madam Magneta with kgf shots.
import { THREE, flyCam, ease, removeLabels, disposeScene } from '../engine.js';
import { buildArena, COL } from '../scenes/arena.js';
import { buildM2, POND_M } from '../scenes/m2props.js';
import { makeVillain } from '../scenes/villains.js';
import { sfx, say, stop, registerClips, preloadClips, setMusicIntensity } from '../audio.js';
import { esc, shuffle } from '../ui.js';
import { makeKit, allText } from './kit.js';
import { calcBoss, SHOTS } from './boss.js';
import { onDrag, holdButton, meter, setMeter, scoreLine, dialHTML, bindDial, fmt } from './act.js';
import { L, REACT, BOSS, TYPES, FORCES, EVENTS, ITEMS, MAGNETIC, EXTRA } from './m2-script.js';
import { CLIPS } from '../data/voice-m2.js';

let A = null, P = null, V = null;
const K = makeKit({ L, REACT });
const { show, talk, panelTalk, choose } = K;
const X = (t) => EXTRA.find(e => e.text === t) || { who: 'nudge', text: t };
const nsay = (t) => say(t, { who: X(t).who });
const dbg = (k, v) => { if (window.FA && window.FA.debug) window.FA.debug[k] = v; };
const CAM = {
  wide: [[0, 12, 20], [0, 1, -2]],
  pond: [[4.5, 4.8, 9.5], [0, 0, 1.2]],
  comb: [[-8, 2.7, 10.2], [-8, 1.3, 6]],
  crane: [[0, 3.7, -2.2], [0, 1.3, -8]],
  vault: [[8.4, 2.8, 10.8], [8, 1.2, 5.4]],
  orbit: [[0, 9.5, 5], [0, 7, -8]],
  holo: [[0, 3.6, 9], [0, 2.6, 0]],
};
const cam = (k, d = 1.2) => flyCam(CAM[k][0], CAM[k][1], d);
const setAll = (...keys) => { A.only(); P.only(...keys); };

export default {
  build() {
    A = buildArena(); P = buildM2(A);
    V = makeVillain('magneta'); V.visible = false; A.scene.add(V);
    A.extraTick = (dt, t) => { P.tick(dt, t); V.userData.tick(dt, t); if (V.visible) V.position.y = (V.userData.baseY ?? 1.2) + Math.sin(t * 1.5) * 0.2; };
    registerClips(CLIPS);
    preloadClips(allText(L, REACT, BOSS).slice(0, 12));
    return () => { setMusicIntensity(1); if (A) { A.tick = null; A.extraTick = null; removeLabels(A); disposeScene(A.scene); } A = P = V = null; };
  },

  beats: [
    { title: 'Madam Magneta', lines: K.lines('b1a', 'b1b'),
      show: async (ctx) => { ctx.setScene(A); setAll('holo'); P.setHolo('INTRUDER ALERT'); V.visible = true; V.userData.baseY = 1.2; V.position.set(0, 1.2, -4); V.scale.setScalar(1); V.userData.setPower(0.4);
        await ctx.cam([0, 4, 7], [0, 2, -4], 1); A.burstAt(new THREE.Vector3(0, 2, -4), 6, 0xff3a5c); sfx.thunder(); V.userData.setMood('laugh'); await ctx.wait(3); V.userData.setMood('grumpy'); } },
    { title: 'Two basic types of force', html: '<table class="notebook"><tr><th>Contact forces</th><th>Forces at a distance</th></tr><tr><td>Objects touch: push, pull, stretch, squeeze, kick</td><td>No contact: gravity, magnetism, electricity</td></tr></table>', lines: K.lines('b2a', 'b2b'),
      show: async (ctx) => { ctx.setScene(A); V.visible = false; setAll('pond', 'crane'); P.frogHome(); P.placePads([1, 2, 3]); await ctx.cam(...CAM.wide, 1); } },
    { title: 'Muscles and gravity', html: '<ul class="facts"><li><b>Muscular force:</b> muscles push and pull. The frog\'s leg muscles push it into the air.</li><li><b>Gravitational force:</b> the pull of one body on another. The Sun\'s pull keeps the planets in orbit.</li><li><b>Unit:</b> kilogram force. <b>1 kgf = 9.8 N</b></li></ul>', lines: K.lines('b3a', 'b3b', 'b3c'),
      show: async (ctx) => {
        ctx.setScene(A); V.visible = false; setAll('orbit'); P.orbitState.free = false;
        await ctx.cam(...CAM.orbit, 1); await ctx.wait(7);
        P.orbitState.free = true; sfx.whoosh(); await ctx.wait(4); P.orbitState.free = false;
      } },
    { title: 'Electrostatic and magnetic', html: '<ul class="facts"><li><b>Electrostatic force:</b> the pull that develops when certain objects are rubbed against each other (a comb rubbed in hair lifts paper).</li><li><b>Magnetic force:</b> the invisible pull between a magnet and iron.</li></ul>', lines: K.lines('b4a', 'b4b'),
      show: async (ctx) => { ctx.setScene(A); V.visible = false; setAll('comb'); P.combHome(); P.bitsHome(); await ctx.cam(...CAM.comb, 1); } },
  ],

  async flyIn(ctx) {
    await frogLeap(ctx);
    await combCharger(ctx);
    await magnetCrane(ctx);
    await gravityVault(ctx);
    await forceScanner(ctx);
  },
  quizScene(ctx) { ctx.setScene(A); V.visible = false; setAll('orbit', 'pond'); cam('orbit', 1.2); },
  flair: K.flair,
  bonusLine: L.bonus,
  async boss(ctx, run) {
    ctx.setScene(A); A.only('lane'); P.only(); A.tick = null;
    A.props.target.visible = false;
    const r = await calcBoss(ctx, run, { A, V, K, who: 'magneta', name: 'Madam Magneta', BOSS,
      keys: { start: ['bossA', 'bossB'], win: ['bossWin1', 'bossWin2'], lose: ['bossLose1', 'bossLose2'], over: ['bossOver1', 'bossOver2'] },
      shot: SHOTS.kgf });
    A.props.target.visible = true;
    return r;
  },
};

// ======================= Training 1: Frog Leap =======================
async function frogLeap(ctx) {
  ctx.setScene(A); V.visible = false; setAll('pond'); P.frogHome();
  const PADS = [1, 2, 2.5];
  P.placePads(PADS, 0);
  await ctx.cam(...CAM.pond, 1.2);
  await panelTalk(ctx, { kicker: 'Training 1 of 5 · Frog Leap', title: 'Muscular force', keys: ['t1a', 't1rule'], btn: 'Ready' });
  let total = 0;
  for (let i = 0; i < PADS.length; i++) {
    P.placePads(PADS, i);
    const calc = i === 2;
    if (calc) await panelTalk(ctx, { kicker: 'Frog Leap · calculation', keys: ['t1calc'], btn: 'Got it' });
    let best = 0;
    const lim = ctx.challenge ? 1 : 2;
    for (let a = 0; a < lim; a++) {
      const r = await leapOne(ctx, i, PADS[i], calc);
      best = Math.max(best, r.pts);
      const more = r.pts < 100 && a < lim - 1;
      const p = ctx.showPanel(`<div class="kicker">Frog Leap · pad ${i + 1} of 3</div><h2>${esc(r.title)}</h2>${scoreLine(r.pts, r.text)}
        <p class="small muted">Working: ${fmt(PADS[i])} m ÷ 0.05 m per newton = <b>${fmt(PADS[i] / 0.05)} N</b>.</p>`,
        `${more ? '<button class="btn ghost" data-act="again">Try again</button>' : ''}<button class="btn primary pulse" data-act="go">${i < 2 ? 'Next pad' : 'Finish'}</button>`);
      nsay(r.say);
      const act = await ctx.act(p, ['again', 'go']); stop();
      P.frogHome();
      if (act === 'go') break;
    }
    total += best; ctx.award(best);
  }
  P.placePads(PADS, -1);
  await panelTalk(ctx, { kicker: 'Training 1 · Debrief', title: `Frog Leap: ${total} points`, keys: ['t1end'],
    extra: '<p class="note"><b>Agent log:</b> <b>muscular force</b> is a <b>contact force</b>. A push or a pull from muscles can start motion and change speed.</p>', btn: 'Next: the Comb Charger' });
}

function leapOne(ctx, i, m, calc) {
  return new Promise((resolve, reject) => {
    P.frogHome();
    const need = m / 0.05;
    let F = 0, held = false, done = false;
    const p = ctx.showPanel(`<div class="kicker">Frog Leap · pad ${i + 1} of 3</div><h2>Leap ${fmt(m)} m to the glowing pad</h2>
      <div class="rule"><b>Each newton sends the frog 0.05 m.</b> The pad is ${fmt(m)} m away.</div>
      ${calc ? dialHTML('N', 1, 80) : `${meter('lf', 'Leg muscle force', '0 N')}<button class="btn holdbtn" id="holdBtn">Hold to power up</button><p class="small muted center">Let go at the right force. Space bar works too.</p>`}`,
      calc ? '<button class="btn primary" id="jumpBtn">Jump!</button>' : '');
    let hb = null, dial = null;
    const abortCheck = setInterval(() => { try { ctx.check(); } catch (e) { clearInterval(abortCheck); hb && hb.off(); A && (A.tick = null); reject(e); } }, 300);
    const jump = () => {
      if (done) return; done = true; A.tick = null; hb && hb.off(); clearInterval(abortCheck);
      if (F < 1) { done = false; return; }
      const D = F * 0.05, z0 = 5.2, z1 = 5.2 - D * POND_M;
      sfx.puff();
      ctx.tween(0.85, (k) => { P.frog.position.set(0, 0.35 + Math.sin(k * Math.PI) * (0.8 + D * 0.4), z0 + (z1 - z0) * k); P.frogCrouch(0); P.frog.rotation.x = Math.sin(k * Math.PI) * -0.4; }, ease.lin).then(() => {
        const ok = Math.abs(D - m) <= 0.15;
        if (ok) { sfx.correct(); A.burstAt(P.frog.position.clone(), 1.5, COL.GOLD); resolve({ pts: 100, title: 'Perfect landing!', say: 'Perfect landing!', text: `${fmt(F)} N sent the frog ${fmt(D)} m.` }); }
        else {
          P.splash.position.copy(P.frog.position); P.splash.scale.setScalar(1.5); P.splash.material.opacity = 1; sfx.bubble(); sfx.wrong();
          ctx.tween(0.6, (k) => { P.frog.position.y = 0.35 - k * 0.4; }).then(() => resolve({ pts: 0, title: D > m ? 'Too far: splash!' : 'Too short: splash!', say: D > m ? 'Splash! Too far.' : 'Splash! Too short.', text: `${fmt(F)} N sends the frog ${fmt(D)} m. You needed ${fmt(need)} N for ${fmt(m)} m.` })).catch(reject);
        }
      }).catch(reject);
    };
    if (calc) {
      dial = bindDial(p, 1, 80, (v) => { F = v; });
      p.querySelector('#jumpBtn').addEventListener('click', () => { if (F > 0) jump(); });
    } else {
      hb = holdButton(p.querySelector('#holdBtn'), (h) => { held = h; if (!h && F > 0) jump(); });
      A.tick = (dt) => {
        if (!held) return;
        F = Math.min(80, F + dt * 25);
        P.frogCrouch(F / 80);
        setMeter('lf', F / 80, `${Math.round(F)} N`);
      };
    }
    window.FA && (window.FA.debug.leap = (x = need) => { F = x; if (dial) dial.set(x); jump(); });
  });
}

// ======================= Training 2: Comb Charger =======================
async function combCharger(ctx) {
  ctx.setScene(A); setAll('comb'); P.combHome(); P.bitsHome();
  await ctx.cam(...CAM.comb, 1.2);
  let p = ctx.showPanel(`<div class="kicker">Training 2 of 5 · Comb Charger</div><h2>Electrostatic force</h2>${show('t2a')}`, '<button class="btn primary pulse" data-act="go">Bring the comb close</button>');
  talk('t2a');
  await ctx.act(p, ['go']); stop();
  await ctx.tween(0.8, (k) => P.comb.position.set(0.3 + 0.3 * k, 1.6 - 0.45 * k, 0));
  await ctx.wait(0.6);
  await panelTalk(ctx, { kicker: 'Comb Charger', title: 'Nothing happens', keys: ['t2none', 't2b'], btn: 'Start rubbing' });
  let total = 0, best = 0;
  const lim = ctx.challenge ? 1 : 2;
  for (let a = 0; a < lim; a++) {
    const r = await chargeOne(ctx, a, lim);
    best = Math.max(best, r.pts);
    const more = r.n < 10 && a < lim - 1;
    p = ctx.showPanel(`<div class="kicker">Comb Charger</div><h2>${r.n} bits of paper lifted</h2>${scoreLine(r.pts, r.n >= 10 ? 'Strong charge. The comb pulled them without touching.' : 'A weak charge pulls only a few. Rub harder and faster.')}`,
      `${more ? '<button class="btn ghost" data-act="again">Rub again</button>' : ''}<button class="btn primary pulse" data-act="go">Next</button>`);
    nsay(r.n >= 10 ? 'Nice charge!' : 'More rubbing needed!');
    const act = await ctx.act(p, ['again', 'go']); stop();
    P.bitsHome(); P.combHome(); P.combGlow.material.opacity = 0;
    if (act === 'go') break;
  }
  total += best; ctx.award(best);
  await panelTalk(ctx, { kicker: 'Training 2 · Debrief', title: `Comb Charger: ${total} points`, keys: ['t2end'],
    extra: '<p class="note"><b>Agent log:</b> the force of attraction that develops when certain objects are <b>rubbed</b> against each other is the <b>electrostatic force</b>. It acts <b>at a distance</b>.</p>', btn: 'Next: the Magnet Crane' });
}

function chargeOne(ctx, a, lim) {
  return new Promise((resolve, reject) => {
    P.combHome(); P.bitsHome();
    let charge = 0, done = false, phase = 0;
    const p = ctx.showPanel(`<div class="kicker">Comb Charger${lim > 1 ? ` · try ${a + 1} of ${lim}` : ''}</div><h2>Rub, rub, rub!</h2>
      <p class="caption small">Drag quickly <b>back and forth</b> on the arena to rub the comb through the hair. The charge slowly leaks away, so do not stop for long.</p>
      ${meter('ch', 'Charge on the comb', '0%')}`, '<button class="btn primary" id="liftBtn">Bring the comb close</button>');
    let lastX = null;
    const stopDrag = onDrag({
      down: (e) => { lastX = e.clientX; },
      move: (e) => { if (lastX === null || done) return; const dx = Math.abs(e.clientX - lastX); lastX = e.clientX; charge = Math.min(1, charge + dx / (innerWidth * 3.2)); phase += dx * 0.02; if (Math.random() < 0.08) sfx.tick(); },
      up: () => { lastX = null; },
    });
    A.tick = (dt) => {
      if (done) return;
      charge = Math.max(0, charge - dt * 0.035);
      P.comb.position.set(-1.5 + Math.sin(phase) * 0.35, 2.0, 0.35); P.comb.rotation.z = 0.2;
      P.combGlow.material.opacity = charge * 0.9;
      setMeter('ch', charge, `${Math.round(charge * 100)}%`, charge > 0.7 ? '#4be3a0' : undefined);
    };
    const abortCheck = setInterval(() => { try { ctx.check(); } catch (e) { clearInterval(abortCheck); stopDrag(); A && (A.tick = null); reject(e); } }, 300);
    const lift = () => {
      if (done) return; done = true; A.tick = null; stopDrag(); clearInterval(abortCheck);
      const n = Math.min(14, Math.floor(charge * 14.5));
      ctx.tween(0.7, (k) => { P.comb.position.set(-1.5 + 2.1 * k, 2.0 - 0.85 * k, 0.35 - 0.35 * k); P.comb.rotation.z = 0.2 * (1 - k); }).then(async () => {
        const bits = shuffle(P.bits).slice(0, n);
        if (n) sfx.fizz();
        await ctx.tween(0.6, (k) => bits.forEach((b, j) => { const h = b.userData.home; b.position.set(h.x + (0.6 - h.x) * k, h.y + (1.05 - h.y) * k + Math.sin(k * 3 + j) * 0.03, h.z * (1 - k * 0.8)); b.rotation.x = -Math.PI / 2 + k * 1.2; }));
        resolve({ n, pts: n * 10 });
      }).catch(reject);
    };
    p.querySelector('#liftBtn').addEventListener('click', lift);
    window.FA && (window.FA.debug.charge = (x) => { charge = x; lift(); });
  });
}

// ======================= Training 3: Magnet Crane =======================
async function magnetCrane(ctx) {
  ctx.setScene(A); setAll('crane'); P.clearItems();
  await ctx.cam(...CAM.crane, 1.2);
  await panelTalk(ctx, { kicker: 'Training 3 of 5 · Magnet Crane', title: 'Magnetic force', keys: ['t3a', 't3b'], btn: 'Start the belt' });
  const r = await craneRun(ctx);
  ctx.award(r.pts);
  const rows = r.log.map(x => `<tr><td>${esc(x.kind)}</td><td>${x.mag ? 'Yes' : 'No'}</td><td>${x.caught ? 'Caught' : x.mag ? 'Missed' : '-'}</td></tr>`).join('');
  await panelTalk(ctx, { kicker: 'Training 3 · Debrief', title: `Magnet Crane: ${r.pts} points`, keys: ['t3end'],
    extra: `<p class="caption">You caught <b>${r.caught} of ${r.iron}</b> iron and steel objects.</p><table class="notebook"><tr><th>Object</th><th>Pulled by a magnet?</th><th>You</th></tr>${rows}</table>
      <p class="note"><b>Agent log:</b> the invisible force between a <b>magnet</b> and <b>iron</b> is the <b>magnetic force</b>. It acts at a distance.</p>`, btn: 'Next: the Gravity Vault' });
  P.clearItems();
}

function craneRun(ctx) {
  return new Promise((resolve, reject) => {
    const list = ITEMS.map(k => ({ kind: k, mag: MAGNETIC.includes(k) }));
    let energy = 1, on = false, pts = 0, spawned = 0, tNext = 0.5, finished = false;
    const live = [], log = [];
    const p = ctx.showPanel(`<div class="kicker">Magnet Crane</div><h2>Catch the iron and steel</h2>
      ${meter('en', 'Magnet power left', '100%')}<p class="small muted" id="crState">Watch the belt…</p>
      <button class="btn holdbtn" id="holdBtn">Hold: magnet on</button><p class="small muted center">Space bar works too.</p>`);
    const hb = holdButton(p.querySelector('#holdBtn'), (h) => { on = h && energy > 0; P.magField.material.opacity = on ? 0.8 : 0; });
    window.FA && (window.FA.debug.magnet = (h) => { on = h && energy > 0; });
    const st = (t) => { const e = document.getElementById('crState'); if (e) e.textContent = t; };
    P.beltOn = true;
    const abortCheck = setInterval(() => { try { ctx.check(); } catch (e) { clearInterval(abortCheck); hb.off(); A && (A.tick = null); P.beltOn = false; reject(e); } }, 300);
    A.tick = (dt) => {
      if (finished) return;
      tNext -= dt;
      if (tNext <= 0 && spawned < list.length) {
        const it = list[spawned++]; const g = P.makeItem(it.kind); g.position.set(-10, 0.75, 0); it.g = g; live.push(it); tNext = 1.7;
      }
      if (on) { energy = Math.max(0, energy - dt * 0.2); if (energy <= 0) { on = false; P.magField.material.opacity = 0; st('Out of power!'); } }
      setMeter('en', energy, `${Math.round(energy * 100)}%`);
      let under = null;
      for (const it of live) {
        if (it.caught || it.gone) continue;
        it.g.position.x += dt * 2.6;
        const below = Math.abs(it.g.position.x) < 0.75;
        if (below) under = it;
        if (below && on && it.mag) {
          it.caught = true; pts += 25; sfx.clunk(); st(`Got the ${it.kind}!`);
          const g = it.g, y0 = g.position.y, x0 = g.position.x;
          ctx.tween(0.35, (k) => { g.position.set(x0 * (1 - k), y0 + (1.85 - y0) * k, 0); }).then(() => ctx.tween(0.6, (k) => { g.position.y = 1.85 + k * 0.3; g.scale.setScalar(1 - k); })).catch(() => {});
          log.push({ kind: it.kind, mag: true, caught: true });
        }
        if (below && on && !it.mag && !it.warned) { it.warned = true; st(`The ${it.kind} is not magnetic.`); it.g.rotation.z = 0.3; }
        if (it.g.position.x > 0.75 && !it.done) { it.done = true; if (!it.caught) log.push({ kind: it.kind, mag: it.mag, caught: false }); }
        if (it.g.position.x > 10.5) { it.gone = true; it.g.visible = false; }
      }
      dbg('under', under ? (under.mag ? 'iron' : 'other') : null);
      if (spawned >= list.length && live.every(it => it.caught || it.gone || it.done && it.g.position.x > 3)) {
        finished = true; A.tick = null; hb.off(); clearInterval(abortCheck); P.beltOn = false; P.magField.material.opacity = 0;
        const iron = list.filter(x => x.mag).length, caught = list.filter(x => x.caught).length;
        const bonus = Math.round(energy * 100);
        pts += caught === iron ? bonus : 0;
        resolve({ pts, iron, caught, log });
      }
    };
  });
}

// ======================= Training 4: Gravity Vault =======================
async function gravityVault(ctx) {
  ctx.setScene(A); setAll('vault'); P.coinHome(); P.weight.visible = false; P.setReadout('0 kgf'); P.vaultDoor.rotation.set(Math.PI / 2, 0, 0);
  await ctx.cam(...CAM.vault, 1.2);
  let p = ctx.showPanel(`<div class="kicker">Training 4 of 5 · Gravity Vault</div><h2>Gravitational force</h2>${show('t4a')}`, '<button class="btn primary pulse" data-act="go">Let go of the coin</button>');
  talk('t4a');
  await ctx.act(p, ['go']); stop();
  const y0 = P.coin.position.y;
  await ctx.tween(0.7, (k) => { P.coin.position.y = y0 - (y0 - 0.16) * k * k; P.coin.rotation.z = k * 6; }, ease.lin);
  sfx.clunk();
  await panelTalk(ctx, { kicker: 'Gravity Vault', title: 'Who pulled the coin?', keys: ['t4coin', 't4b', 't4c'], btn: 'Open the vault' });
  P.coin.visible = false;
  const CODES = [
    { show: '2 kgf', ask: 'The lock needs this weight in newtons.', ans: 19.6, unit: 'N', work: '2 × 9.8 = 19.6 N' },
    { show: '5 kgf', ask: 'The lock needs this weight in newtons.', ans: 49, unit: 'N', work: '5 × 9.8 = 49 N' },
    { show: '98 N', ask: 'Exercise 1, Q11: this lock needs it in kilogram force.', ans: 10, unit: 'kgf', work: '98 ÷ 9.8 = 10 kgf' },
  ];
  const T = K.clock(ctx, { total: ctx.challenge ? 75 : 110, label: 'Vault alarm in' });
  T.start();
  let pts = 0;
  try {
    for (let i = 0; i < CODES.length; i++) {
      const c = CODES[i];
      P.weight.visible = true; P.setReadout(c.show); sfx.clunk();
      let tries = 0, ok = false;
      dbg('code', c.ans);
      while (!ok) {
        p = ctx.showPanel(`<div class="kicker">Gravity Vault · lock ${i + 1} of 3</div>${T.html()}<h2>The scale reads ${esc(c.show)}</h2>
          <p class="caption small">${esc(c.ask)} <b>1 kgf = 9.8 N.</b></p>
          <div class="keypad"><input id="codeIn" type="text" inputmode="decimal" autocomplete="off" placeholder="number" aria-label="Code"> <b>${esc(c.unit)}</b></div>
          ${tries ? `<div class="fb bad"><b>Wrong code.</b> ${c.unit === 'N' ? 'Multiply the kgf by 9.8.' : 'Divide the newtons by 9.8.'}</div>` : ''}`,
        '<button class="btn primary" data-act="enter">Enter code</button>');
        const inp = p.querySelector('#codeIn'); setTimeout(() => inp.focus({ preventScroll: true }), 50);
        inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') p.querySelector('[data-act=enter]').click(); });
        await ctx.act(p, ['enter']);
        const v = parseFloat(String(inp.value).replace(',', '.'));
        if (Math.abs(v - c.ans) < 0.06) { ok = true; sfx.correct(); nsay('Vault code accepted!'); pts += tries ? 50 : 100; }
        else { tries++; sfx.wrong(); T.penalty(10); nsay('Wrong code! The alarm clock jumps ahead.'); }
      }
      await ctx.tween(0.5, (k) => { P.vaultWheel.rotation.z = (i + k) * 2.1; });
    }
  } finally { T.stop(); }
  const inTime = T.inTime(), bonus = inTime ? Math.ceil(T.left) * 2 : 0;
  ctx.award(pts + bonus);
  sfx.fanfare();
  await ctx.tween(1.2, (k) => { P.vaultDoor.rotation.y = -k * 1.6; P.vaultDoor.position.x = -k * 1.1; });
  await panelTalk(ctx, { kicker: 'Training 4 · Debrief', title: 'Vault open!', keys: ['t4end'],
    extra: `<p class="caption">Codes: <b>+${pts}</b>${inTime ? `, time bonus <b>+${bonus}</b>` : ''}.</p><table class="notebook"><tr><th>kgf</th><th>newtons</th></tr><tr><td>1 kgf</td><td>9.8 N</td></tr><tr><td>2 kgf</td><td>19.6 N</td></tr><tr><td>5 kgf</td><td>49 N</td></tr><tr><td>10 kgf</td><td>98 N</td></tr></table>`, btn: 'Next: the Force Scanner' });
  P.vaultDoor.rotation.set(Math.PI / 2, 0, 0); P.vaultDoor.position.x = 0;
}

// ======================= Training 5: Force Scanner countdown =======================
async function forceScanner(ctx) {
  ctx.setScene(A); setAll('holo'); V.visible = true; V.userData.baseY = 6.5; V.position.set(0, 6.5, -6); V.scale.setScalar(0.8); V.userData.setPower(0.5);
  P.setHolo('FORCE SCANNER');
  await ctx.cam(...CAM.holo, 1.2);
  await panelTalk(ctx, { kicker: 'Training 5 of 5 · Force Scanner', title: 'Name that force!', keys: ['t5a', 't5b'], btn: 'Go!' });
  const total = ctx.challenge ? 90 : 120;
  const T = K.clock(ctx, { total, label: 'Lock closes in', hurryKey: 't5hurry' });
  T.start();
  let pts = 0;
  const order = shuffle(EVENTS);
  try {
    for (let j = 0; j < order.length; j++) {
      const ev = order[j];
      P.setHolo(ev.text.length > 34 ? ev.text.replace(/^(.{20,34}?) /, '$1\n') : ev.text); sfx.whoosh();
      const top = () => `${T.html()}<h2>${j + 1} of ${order.length}: ${esc(ev.text)}</h2>`;
      const t1 = await choose(ctx, { kicker: 'Force Scanner · type', question: { who: 'cmdr', text: 'Contact, or at a distance?' }, top, cols: false,
        opts: TYPES.map(t => ({ t, ok: t === ev.type, why: t === ev.type ? '' : ev.why })), onWrong: () => { T.penalty(8); sfx.thunder(); } });
      const t2 = await choose(ctx, { kicker: 'Force Scanner · name it', question: { who: 'cmdr', text: 'Which force is it?' }, top, cols: false,
        opts: FORCES.map(f => ({ t: f, ok: f === ev.force, why: f === ev.force ? '' : ev.why })), onWrong: () => { T.penalty(8); sfx.thunder(); } });
      pts += (t1 ? 15 : 40) + (t2 ? 15 : 40); sfx.coin();
    }
  } finally { T.stop(); }
  const inTime = T.inTime(), bonus = inTime ? Math.ceil(T.left) * 3 : 0;
  ctx.award(pts + bonus);
  if (inTime) { A.burstAt(new THREE.Vector3(0, 3, 0), 12, 0xff3a5c); sfx.fanfare(); P.setHolo('SCANNER JAMMED'); }
  V.visible = false;
  await panelTalk(ctx, { kicker: 'Force Scanner · Debrief', title: inTime ? 'Lock broken!' : 'The lock closed',
    extra: `<p class="caption">Scanner: <b>+${pts}</b>${inTime ? `, time bonus <b>+${bonus}</b>` : ''}.</p><table class="notebook"><tr><th>Contact forces</th><th>Forces at a distance</th></tr><tr><td>Muscular, frictional</td><td>Gravitational, electrostatic, magnetic</td></tr></table>`,
    keys: inTime ? ['t5win', 't5end'] : ['t5late', 't5end'], btn: 'On to the questions' });
}
