// Mission 8: Desert Run (pages 142 and 143), an explore-and-unlock mission.
// The agent walks through a desert valley with five sealed gates. Each zone hides a lesson button that takes
// some thought to reach (soft sand, a pressure plate, a rope that only a sharp edge cuts). The button plays a
// short animated, voiced lesson in the sky, and that lesson is the key to the gate's pressure puzzle.
import { THREE, flyCam, ease, removeLabels, disposeScene, textPlane, glow } from '../engine.js';
import { buildArena } from '../scenes/arena.js';
import { buildDesert, makeAgent, makeCamel, makeHorse, makeTruck, makeTower, makeKnife, GATES, HALF_W, SOFT, PLATE } from '../scenes/desert.js';
import { makeVillain } from '../scenes/villains.js';
import { sfx, say, stop, registerClips, preloadClips, setMusic, setMusicIntensity } from '../audio.js';
import { esc } from '../ui.js';
import { makeKit, allText } from './kit.js';
import { calcBoss, SHOTS } from './boss.js';
import { scoreLine, dialHTML, bindDial, fmt } from './act.js';
import { L, REACT, BOSS, EXTRA } from './m8-script.js';
import { CLIPS } from '../data/voice-m8.js';

let A = null, D = null, V = null, VB = null, AG = null;
const K = makeKit({ L, REACT });
const { talk, panelTalk } = K;
const dbg = (k, v) => { if (window.FA && window.FA.debug) window.FA.debug[k] = v; };
const BTN = [[4.5, 1.0], [3.5, -12], [0, -31], [-4.5, -60], [4, -74]];
const ZONE_NAMES = ['Camel Sands', 'Truck Stop', 'Tower Flats', 'Rope Gorge', 'The Vault'];
const HINTS = [
  ['The lesson button is beyond the soft sand. Walk onto it and you sink.', 'Camels cross soft sand easily. What is special about their feet?', 'Look near the camel statue for something wide and flat to stand on.'],
  ['The lesson button is up on the lift. Something here lowers the lift.', 'The yellow plate needs pressure, and pressure is force divided by area.', 'Take off your sand shoes, then stand on the plate. Same weight, smaller area, more pressure.'],
  ['The lesson button is on the island in the soft sand pond.', 'Put your sand shoes back on to cross the pond.'],
  ['The lesson button is inside the rope ring.', 'There is a knife lying on the left side of the gorge.', 'A blunt knife will not cut. Find the grindstone on the right and sharpen it.'],
  ['The lesson button is on top of the dune, and the dune is soft sand.', 'Wear your sand shoes to climb the dune.'],
];
// the gate puzzles: one or more dials each
const PUZZLES = [
  [{ key: 'g1', title: 'Camel pressure', rule: '<b>Camel: 6000 N on four feet, total area 0.4 m².</b> Pressure = force ÷ area.', unit: 'N/m²', step: 500, max: 40000, need: 15000, working: '6000 ÷ 0.4 = <b>15,000 N/m²</b>.' }],
  [{ key: 'g2', title: 'How many tyres?', rule: '<b>Truck 80,000 N. Road limit 400,000 N/m². Each tyre touches 0.02 m².</b> Area needed = force ÷ pressure.', unit: 'tyres', step: 1, max: 24, need: 10, working: 'Area needed: 80,000 ÷ 400,000 = 0.2 m². Tyres: 0.2 ÷ 0.02 = <b>10 tyres</b>.' }],
  [{ key: 'g3', title: 'Foundation area', rule: '<b>Tower 600,000 N. Ground holds 50,000 N/m².</b> Area = force ÷ pressure.', unit: 'm²', step: 1, max: 40, need: 12, working: '600,000 ÷ 50,000 = <b>12 m²</b>.' }],
  [{ key: 'g4', title: 'Sharp edge pressure', rule: '<b>Push 30 N on an edge of 0.01 cm².</b> Pressure = force ÷ area.', unit: 'N/cm²', step: 100, max: 6000, need: 3000, working: '30 ÷ 0.01 = <b>3000 N/cm²</b>.' }],
  [
    { key: 'g5', title: 'Dial 1 of 3', rule: '<b>Exercise 2, Q5 (i): force 80 dynes, area 10 cm².</b> Pressure in dynes/cm²?', unit: 'dynes/cm²', step: 1, max: 100, need: 8, working: '80 ÷ 10 = <b>8 dynes/cm²</b>.' },
    { title: 'Dial 2 of 3', rule: '<b>Exercise 2, Q6 (i): a book weighing 1200 dynes, 20 cm × 12 cm × 4 cm, stands on its edge (12 cm × 4 cm).</b> Pressure?', unit: 'dynes/cm²', step: 1, max: 100, need: 25, working: 'Area 12 × 4 = 48 cm². 1200 ÷ 48 = <b>25 dynes/cm²</b>.' },
    { title: 'Dial 3 of 3', rule: '<b>Exercise 2, Q6 (ii): the same book lies flat (20 cm × 12 cm).</b> Pressure?', unit: 'dynes/cm²', step: 1, max: 100, need: 5, working: 'Area 20 × 12 = 240 cm². 1200 ÷ 240 = <b>5 dynes/cm²</b>.' },
  ],
];

export default {
  trainName: 'Explore',
  build() {
    D = buildDesert(); A = buildArena();
    AG = makeAgent(); D.scene.add(AG);
    V = makeVillain('spike'); V.visible = false; D.scene.add(V);
    VB = makeVillain('spike'); VB.visible = false; A.scene.add(VB);
    D.extraTick = (dt, t) => { V.userData.tick(dt, t); };
    A.extraTick = (dt, t) => { VB.userData.tick(dt, t); if (VB.visible) VB.position.y = (VB.userData.baseY ?? 1.2) + Math.sin(t * 2) * 0.2; };
    registerClips(CLIPS);
    preloadClips(allText(L, REACT, BOSS).slice(0, 12));
    resetState();
    [['Camels cross soft sand.\nAgents sink. Why?', 2.6, 8.5], ['The lift answers\nonly to PRESSURE', 1.9, -3.2], ['Spread your weight\nto reach the island', -3.2, -24.5], ['Only a sharp edge\ncuts this rope', -1.4, -55.5], ['The vault speaks\nin DYNES', -3.2, -69]].forEach(([t, x, z]) => D.addSign(t, x, z));
    return () => { setMusicIntensity(1); for (const s of [A, D]) if (s) { s.tick = null; s.extraTick = null; removeLabels(s); disposeScene(s.scene); } A = D = V = VB = AG = null; };
  },

  beats: [
    { title: 'Spike escapes', lines: K.lines('b1a', 'b1b', 'b1c'),
      show: async (ctx) => { ctx.setScene(D); place(0, 12); V.visible = true; V.position.set(0, 1.2, -2); V.userData.setPower(0.5); V.userData.setMood('laugh');
        await ctx.cam([0, 6, 20], [0, 2, -2], 1); sfx.thunder();
        await ctx.tween(4, (k) => { V.position.set(Math.sin(k * 6) * 2, 1.2 + k * 6, -2 - k * 60); V.rotation.y = k * 10; }, ease.inOut); V.visible = false; V.userData.setMood('grumpy'); } },
    { title: 'How to explore', html: '<ul class="facts"><li><b>Move:</b> arrow keys or W A S D, or tap the sand where you want to go.</li><li><b>Act:</b> when something nearby glows, press the action button or <b>E</b>.</li><li><b>Hint:</b> stuck? Tap Hint.</li><li>Wrong answers at a gate ring <b>Spike\'s alarm</b>: he gets stronger for the final fight.</li></ul>', lines: K.lines('b2a', 'b2b'),
      show: async (ctx) => { ctx.setScene(D); place(0, 12); await ctx.cam([0, 30, 30], [0, 0, -40], 1.6); await ctx.cam([0, 8.5, 22], [0, 0.8, 10], 1.6); } },
  ],

  async flyIn(ctx) { await explore(ctx); },
  quizScene(ctx) { ctx.setScene(D); place(0, -90); flyCam([0, 7, -78], [0, 1, -92], 1.2); },
  flair: K.flair,
  bonusLine: L.bonus,
  async boss(ctx, run) {
    ctx.setScene(A); A.only('lane'); A.tick = null;
    A.props.target.visible = false;
    const r = await calcBoss(ctx, run, { A, V: VB, K, who: 'spike', name: 'Spike', BOSS, power0: Math.min(0.7, 0.35 + ST.alarms * 0.05),
      keys: { start: ['bossA', 'bossB'], win: ['bossWin1', 'bossWin2'], lose: ['bossLose1', 'bossLose2'], over: ['bossOver1', 'bossOver2'] },
      shot: SHOTS.dynes });
    A.props.target.visible = true;
    return r;
  },
};

// ======================= state =======================
let ST = null;
function resetState() {
  ST = { x: 0, z: 12, target: null, keys: new Set(), shoesOwned: false, shoesOn: false, knife: 'none', ropeCut: false, liftDown: false,
    learned: [false, false, false, false, false], gate: 0, alarms: 0, zoneSeen: -1, busy: true, t: 0, hintI: [0, 0, 0, 0, 0], said: {}, sinkT: 0, near: null, walkT: 0 };
}
function place(x, z) { ST.x = x; ST.z = z; AG.position.set(x, 0, z); }
const zoneOf = (z) => (z > GATES[0] ? 0 : z > GATES[1] ? 1 : z > GATES[2] ? 2 : z > GATES[3] ? 3 : 4);
const inRect = (r, x, z, pad = 0) => x > r.x0 - pad && x < r.x1 + pad && z > r.z0 - pad && z < r.z1 + pad;
const once = (k, fn) => { if (!ST.said[k]) { ST.said[k] = true; fn(); } };
const sayL = (k) => { const l = L[k]; return say(l.text, { who: l.who }); };

// circle obstacles
function obstacles() {
  const o = [[-4.5, 9.5, 1.3], [-3.6, -9.5, 2.0], [4.6, -12, 0.4], [-4.5, -38, 1.4], [4.5, -39, 2.0], [4.6, -52, 0.9]];
  BTN.forEach(([x, z], i) => { if (i !== 1 || ST.liftDown) o.push([x, z, 0.45]); });
  return o;
}
function blocked(x, z) {
  if (Math.abs(x) > HALF_W - 0.4 || z > 15.2 || z < -94) return 'wall';
  if (ST.gate < 5 && z < GATES[ST.gate] + 0.7) return 'gate';
  for (const [ox, oz, r] of obstacles()) if (Math.hypot(x - ox, z - oz) < r + 0.35) return 'thing';
  if (!ST.ropeCut) { const d = Math.hypot(x + 4.5, z + 60), d0 = Math.hypot(ST.x + 4.5, ST.z + 60); if ((d < 1.6) !== (d0 < 1.6) || Math.abs(d - 1.6) < 0.3) return 'rope'; }
  if (!ST.shoesOn && SOFT.some(r => inRect(r, x, z))) return 'soft';
  return null;
}

// what the agent can act on right now: { label, act } or null, plus a passive hint
function nearby() {
  const { x, z } = ST, g = ST.gate;
  const zone = zoneOf(z);
  // lesson button of this zone
  const [bx, bz] = BTN[zone];
  if (!ST.learned[zone] && Math.hypot(x - bx, z - bz) < 1.7) {
    if (zone === 1 && !ST.liftDown) return { hint: 'The button is high up on the lift, out of reach.' };
    return { label: 'Press the lesson button', act: (ctx) => playLesson(ctx, zone) };
  }
  // gate of this zone
  if (g === zone && g < 5 && Math.abs(z - GATES[g]) < 3.2 && Math.abs(x) < 4.6) {
    if (!ST.learned[g]) return { label: 'Try the gate', act: async () => { sfx.wrong(); await sayL('needLesson'); } };
    return { label: g === 4 ? 'Open the vault' : 'Open the gate', act: (ctx) => gatePuzzle(ctx, g) };
  }
  if (zone === 3) {
    if (ST.knife === 'blunt' && Math.hypot(x - 4.6, z + 52) < 1.9) return { label: 'Sharpen the knife', act: sharpen };
    if (!ST.ropeCut && Math.abs(Math.hypot(x + 4.5, z + 60) - 1.6) < 1.0) {
      if (ST.knife === 'none') return { hint: 'A strong rope. You need something to cut it with.' };
      return { label: 'Cut the rope', act: cutRope };
    }
  }
  return null;
}

// ======================= exploring =======================
function explore(ctx) {
  return new Promise((resolve, reject) => {
    ctx.setScene(D); place(0, 12); ST.busy = false; ST.target = null;
    setMusic('tense'); setMusicIntensity(1);
    let pending = null, panelShown = false, finished = false;
    const objective = () => {
      const g = ST.gate, zone = Math.min(4, g);
      if (g >= 5) return 'Spike is escaping!';
      return ST.learned[zone] ? `Open ${zone === 4 ? 'the vault' : `gate ${zone + 1}`}` : `Find the lesson button in ${ZONE_NAMES[zone]}`;
    };
    const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
    const drawPanel = () => {
      const zone = Math.min(4, ST.gate);
      ctx.showPanel(`<div class="kicker">Desert Run · gate ${zone + 1} of 5 · <span id="exT">${mmss(ST.t)}</span></div><h2 id="exObj">${esc(objective())}</h2>
        <p class="small" id="exMsg"></p>
        <div class="row small"><span class="muted">Lessons ${ST.learned.filter(Boolean).length} of 5 · Spike's alarm ${ST.alarms}</span></div>
        <div class="row small" id="exInv">${ST.shoesOwned ? `<button class="btn small ${ST.shoesOn ? 'primary' : 'ghost'}" id="shoeBtn">${ST.shoesOn ? 'Sand shoes: on' : 'Sand shoes: off'}</button>` : ''}${ST.knife !== 'none' ? `<span class="chip">${ST.knife === 'sharp' ? 'Sharp knife' : 'Blunt knife'}</span>` : ''}</div>
        <p class="small muted">Move: arrow keys, W A S D, or tap the sand. Act: E.</p>`,
      '<button class="btn ghost small" id="hintBtn">Hint</button><button class="btn primary" id="actBtn" hidden>Act</button>');
      const p = document.getElementById('panel');
      p.querySelector('#hintBtn').addEventListener('click', () => giveHint(ctx));
      p.querySelector('#actBtn').addEventListener('click', doAct);
      const sb = p.querySelector('#shoeBtn'); if (sb) sb.addEventListener('click', toggleShoes);
      panelShown = true; lastLabel = undefined;
    };
    const msg = (t) => { const e = document.getElementById('exMsg'); if (e) e.textContent = t || ''; };
    const toggleShoes = () => {
      if (!ST.shoesOwned || ST.busy) return;
      if (ST.shoesOn && SOFT.some(r => inRect(r, ST.x, ST.z))) { msg('Not here! You would sink. Step off the soft sand first.'); return; }
      ST.shoesOn = !ST.shoesOn; AG.userData.boards.visible = ST.shoesOn; sfx.click(); sayL(ST.shoesOn ? 'shoesOn' : 'shoesOff'); drawPanel();
    };
    const doAct = () => { if (ST.busy || !ST.near || !ST.near.act) return; const it = ST.near; ST.busy = true; ST.target = null; run(it); };
    async function run(it) {
      try { await it.act(ctx); ctx.check(); }
      catch (e) { cleanup(); reject(e); return; }
      ST.busy = false;
      if (ST.gate >= 5) { finish(); return; }
      drawPanel();
    }
    let lastLabel;
    const kd = (e) => {
      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(k)) { if (document.activeElement && document.activeElement.tagName === 'INPUT') return; ST.keys.add(k); e.preventDefault(); }
      if (k === 'e' || k === 'enter') { if (ST.near && ST.near.act && !ST.busy) { e.preventDefault(); doAct(); } }
    };
    const ku = (e) => ST.keys.delete(e.key.toLowerCase());
    addEventListener('keydown', kd); addEventListener('keyup', ku);
    D.ground.userData.onPick = (hit) => { if (!ST.busy) { ST.target = { x: hit.point.x, z: hit.point.z }; sfx.click(); } };
    D.buttons.forEach((b, i) => { b.userData.onPick = () => { if (!ST.busy) ST.target = { x: BTN[i][0], z: BTN[i][1] + 1.0 }; }; });
    D.gates.forEach((g, i) => { g.userData.onPick = () => { if (!ST.busy) ST.target = { x: 0, z: GATES[i] + 1.4 }; }; });
    const abortCheck = setInterval(() => { try { ctx.check(); } catch (e) { cleanup(); reject(e); } }, 300);
    function cleanup() { clearInterval(abortCheck); removeEventListener('keydown', kd); removeEventListener('keyup', ku); D && (D.tick = null); if (D) { D.ground.userData.onPick = null; } }
    function finish() { if (finished) return; finished = true; cleanup(); resolve(); }
    // test hooks
    window.FA && Object.assign(window.FA.debug, {
      walkTo: (x, z) => { ST.target = { x, z }; }, act: () => doAct(), shoes: (on) => { if (ST.shoesOn !== on) toggleShoes(); },
      exNext: () => solver(),
    });
    drawPanel();
    D.tick = (dt, t) => {
      if (finished) return;
      const h = Math.min(dt, 0.05);
      if (!ST.busy) ST.t += h;
      const te = document.getElementById('exT'); if (te) te.textContent = mmss(ST.t);
      dbg('ex', { x: ST.x, z: ST.z, gate: ST.gate, busy: ST.busy, near: ST.near && ST.near.label, learned: ST.learned.slice(), shoesOn: ST.shoesOn });
      if (ST.busy) return;
      // input
      let ix = 0, iz = 0; const K2 = ST.keys;
      if (K2.has('arrowleft') || K2.has('a')) ix -= 1; if (K2.has('arrowright') || K2.has('d')) ix += 1;
      if (K2.has('arrowup') || K2.has('w')) iz -= 1; if (K2.has('arrowdown') || K2.has('s')) iz += 1;
      if (ix || iz) ST.target = null;
      else if (ST.target) { const dx = ST.target.x - ST.x, dz = ST.target.z - ST.z, d = Math.hypot(dx, dz); if (d < 0.15) ST.target = null; else { ix = dx / d; iz = dz / d; } }
      const len = Math.hypot(ix, iz);
      let moving = false;
      if (len > 0) {
        ix /= len; iz /= len;
        const sp = 4.4 * h;
        const rot = (a) => [(ix * Math.cos(a) - iz * Math.sin(a)) * sp, (ix * Math.sin(a) + iz * Math.cos(a)) * sp];
        const tries = [[ix * sp, iz * sp], [ix * sp, 0], [0, iz * sp], rot(0.7), rot(-0.7), rot(1.3), rot(-1.3), rot(1.62), rot(-1.62)];
        let why = null;
        for (const [mx, mz] of tries) {
          if (Math.hypot(mx, mz) < sp * 0.3) continue;
          const b = blocked(ST.x + mx, ST.z + mz);
          if (!b) { ST.x += mx; ST.z += mz; moving = true; why = null; break; }
          why = why || b;
        }
        if (!moving) {
          if (why === 'soft') { ST.sinkT = 0.6; if (performance.now() - (ST.said.sinkAt || 0) > 6000) { ST.said.sinkAt = performance.now(); sayL('sink'); msg('You sink! Too much pressure on soft sand.'); sfx.puff(); } }
          if (why === 'gate' && performance.now() - (ST.said.gateAt || 0) > 5000) { ST.said.gateAt = performance.now(); msg('A sealed gate. Solve its lock to pass.'); }
          if (why === 'rope') msg('A rope barrier. Only a sharp edge can cut it.');
          if (ST.target && why) { ST.walkT += h; if (ST.walkT > 1.2) { ST.target = null; ST.walkT = 0; } }
        } else ST.walkT = 0;
        AG.rotation.y = Math.atan2(-ix, -iz);
      }
      ST.sinkT = Math.max(0, ST.sinkT - h);
      const bob = moving ? Math.abs(Math.sin(t * 10)) * 0.08 : 0;
      const dd = 1 - ((ST.x - 4) / 2.55) ** 2 - ((ST.z + 74) / 3.6) ** 2;
      AG.position.set(ST.x, bob - ST.sinkT * 0.5 + (dd > 0 ? 1.05 * Math.sqrt(dd) : 0), ST.z);
      AG.userData.feet.forEach((f, i) => { f.position.z = -0.04 + (moving ? Math.sin(t * 10 + i * Math.PI) * 0.15 : 0); });
      flyCam([ST.x * 0.6, 10, ST.z + 8], [ST.x * 0.8, 0.8, ST.z - 2.5], 0);
      D.sun.position.set(ST.x + 10, 22, ST.z + 12); D.sun.target.position.set(ST.x, 0, ST.z - 3);
      // passive events
      if (!ST.shoesOwned && Math.hypot(ST.x + 5.2, ST.z - 6.8) < 1.1) { ST.shoesOwned = true; ST.shoesOn = true; AG.userData.boards.visible = true; D.shoesItem.visible = false; sfx.coin(); sayL('shoesGot'); drawPanel(); }
      if (ST.shoesOn && ST.z < 2.4 && ST.z > 0) once('crossed', () => { sayL('crossed'); ctx.award(30); });
      if (!ST.liftDown && inRect(PLATE, ST.x, ST.z)) {
        if (ST.shoesOn) { if (performance.now() - (ST.said.plateAt || 0) > 6000) { ST.said.plateAt = performance.now(); sayL('plateShoes'); msg('The plate does not click.'); } }
        else { ST.liftDown = true; D.plate.material.color.set(0x4be3a0); sfx.clunk(); sayL('plateOn'); ctx.award(30); ctx.tween(2, (k) => D && D.setLift(k), ease.inOut); }
      }
      if (ST.knife === 'none' && Math.hypot(ST.x + 4, ST.z + 48.5) < 1.1) { ST.knife = 'blunt'; D.knifeItem.visible = false; D.knifeGlow.visible = false; sfx.coin(); sayL('knifeGot'); drawPanel(); }
      const zone = zoneOf(ST.z);
      if (zone > ST.zoneSeen) { ST.zoneSeen = zone; sayL(`z${zone + 1}`); }
      // what is nearby
      ST.near = nearby();
      const lab = ST.near && ST.near.label;
      if (lab !== lastLabel) {
        lastLabel = lab;
        const b = document.getElementById('actBtn'); if (b) { b.hidden = !lab; b.textContent = lab ? `${lab} (E)` : 'Act'; b.classList.toggle('pulse', !!lab); }
        if (ST.near && ST.near.hint) msg(ST.near.hint); else if (lab) msg('');
      }
    };
  });
}

function giveHint(ctx) {
  const zone = Math.min(4, ST.gate);
  const list = HINTS[zone];
  // after the lesson, the hint is about the gate
  const text = ST.learned[zone] ? 'Walk to the gate and use what the lesson taught you. The working is: pressure = force ÷ area.' : list[Math.min(ST.hintI[zone], list.length - 1)];
  if (!ST.learned[zone]) ST.hintI[zone]++;
  if (ctx.challenge) { ctx.run.score = Math.max(0, ctx.run.score - 20); ctx.run.onScore && ctx.run.onScore(ctx.run); }
  const e = document.getElementById('exMsg'); if (e) e.textContent = text;
  say(text, { who: 'nudge' });
}

async function sharpen(ctx) {
  D.grinding = true; sfx.whoosh();
  for (let i = 0; i < 6; i++) { await ctx.wait(0.25); sfx.tick(); }
  D.grinding = false; ST.knife = 'sharp'; sfx.coin(); ctx.award(30); await sayL('sharpened');
}
async function cutRope(ctx) {
  if (ST.knife === 'blunt') { sfx.wrong(); await sayL('bluntFail'); return; }
  sfx.zap();
  await ctx.tween(0.8, (k) => { D.rope.children.forEach((c, i) => { if (c.geometry.type === 'TorusGeometry') { c.position.y = (i % 2 ? 0.5 : 0.95) * (1 - k); c.scale.setScalar(1 + k * 0.2); } }); }, ease.out);
  D.rope.visible = false; ST.ropeCut = true; ctx.award(30); await sayL('ropeCut');
}

// ======================= solver for the automated test =======================
function solver() {
  const g = ST.gate, z = Math.min(4, g);
  const go = (x, zz, act = false, shoes) => ({ x, z: zz, act, shoes });
  if (!ST.shoesOwned) return go(-5.2, 6.8);
  if (g === 0) return ST.learned[0] ? go(0, GATES[0] + 1.4, true, true) : go(4.5, 2.0, true, true);
  if (g === 1) { if (!ST.liftDown) return go(0, -6, false, false); return ST.learned[1] ? go(0, GATES[1] + 1.4, true, false) : go(3.5, -11, true, false); }
  if (g === 2) return ST.learned[2] ? go(0, GATES[2] + 1.4, true, true) : go(0, -30, true, true);
  if (g === 3) {
    if (ST.knife === 'none') return go(-4, -48.5);
    if (ST.knife === 'blunt') return go(3.6, -51.6, true);
    if (!ST.ropeCut) return go(-2.3, -60, true);
    return ST.learned[3] ? go(0, GATES[3] + 1.4, true) : go(-4.5, -59, true);
  }
  return ST.learned[4] ? go(0, GATES[4] + 1.4, true, true) : go(4, -73, true, true);
}

// ======================= lessons in the sky =======================
function stageBase(bx, bz) {
  const st = new THREE.Group(); st.position.set(bx * 0.3, 28, bz - 6); D.scene.add(st);
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(6.5, 6.8, 0.4, 40), new THREE.MeshStandardMaterial({ color: 0x1a2a44, emissive: 0x0a3a5a, emissiveIntensity: 0.6, roughness: 0.5 })); deck.position.y = -0.2; st.add(deck);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(6.6, 0.08, 8, 60), new THREE.MeshBasicMaterial({ color: 0x38e1ff })); rim.rotation.x = Math.PI / 2; st.add(rim);
  const halo = glow(0x38e1ff, 16, 0.25); halo.position.y = 2; st.add(halo);
  return st;
}
const tag = (st, text, x, y, z = 0, color = '#c8f4ff') => { const t = textPlane(text, { size: 52, w: 1024, h: 200, pw: 4.2, color, bg: 'rgba(8,20,40,.85)' }); t.position.set(x, y, z); st.add(t); return t; };
function slab(st, w, d, color = 0xd9a86a, y = 0) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.6, d), new THREE.MeshStandardMaterial({ color, roughness: 1 })); m.position.y = y - 0.27; st.add(m); return m; }

async function playLesson(ctx, i) {
  const [bx, bz] = BTN[i];
  sfx.zap(); D.setButtonDone(i);
  const st = stageBase(bx, bz);
  const P0 = st.position;
  await flyCam([P0.x, P0.y + 6.5, P0.z + 15], [P0.x, P0.y + 3, P0.z], 1.6);
  const TITLES = ['Camels have large flat feet', 'Broad double wheels', 'Wide foundations', 'Sharp edges and pointed pins', 'Dynes and square centimetres'];
  const NOTES = [
    '<p>The camel\'s weight is spread over a <b>large area</b>, so the <b>pressure is reduced</b> and it does not sink into the sand.</p><p class="note"><b>Pressure of a body can be reduced by increasing the surface area.</b></p>',
    '<p>Buses and trucks have <b>broad double wheels</b>. The weight is spread over a large area, so the <b>pressure on the tyres is reduced</b> and they do not burst.</p>',
    '<p>Buildings have a <b>wide foundation</b>. The weight of the building is spread over a large area, which <b>reduces the pressure</b> on the base.</p>',
    '<p>Knives and cutting tools have a <b>sharp edge</b>: it <b>reduces the surface area</b>, so they exert <b>great pressure with a minimum force</b>. Pins have a <b>pointed end</b>.</p><p class="note"><b>Pressure of a body can be increased by reducing the surface area.</b></p>',
    '<ul class="facts"><li><b>1 newton = 1,00,000 dynes</b></li><li><b>1 m² = 100 cm × 100 cm = 10,000 cm²</b></li><li>Pressure in <b>dynes/cm²</b> = force in dynes ÷ area in cm²</li></ul>',
  ];
  const keys = [['l1a', 'l1b'], ['l2a', 'l2b'], ['l3a', 'l3b'], ['l4a'], ['l5a', 'l5b']][i];
  const p = ctx.showPanel(`<div class="kicker">Lesson ${i + 1} of 5 · ${ZONE_NAMES[i]}</div><h2>${TITLES[i]}</h2>${NOTES[i]}${K.show(...keys)}`, '<button class="btn ghost small" data-act="replay">Replay</button><button class="btn primary" data-act="go" disabled>Got it</button>');
  const done = p.querySelector('[data-act=go]');
  const anim = () => lessonAnim(ctx, st, i);
  const speak = talk(...keys);
  await Promise.all([anim(), speak]);
  done.disabled = false; done.classList.add('pulse');
  while (true) {
    const a = await ctx.act(p, ['go', 'replay']); stop();
    if (a === 'go') break;
    lessonReset(st); talk(...keys); await anim();
  }
  ST.learned[i] = true; ctx.award(50);
  D.scene.remove(st); st.traverse(o => { if (o.geometry) o.geometry.dispose(); });
}
function lessonReset(st) { st.userData.reset && st.userData.reset(); }

async function lessonAnim(ctx, st, i) {
  if (i === 0) {
    if (!st.userData.built) {
      slab(st, 11, 4, 0xd9a86a, 0);
      const camel = makeCamel(1); camel.position.set(-2.8, 0, 0); st.add(camel); const horse = makeHorse(1); horse.position.set(2.8, 0, 0); horse.rotation.y = Math.PI; st.add(horse);
      tag(st, 'Camel: 6000 N ÷ 0.4 m²\n= 15,000 N/m²', -2.8, 4.1); tag(st, 'Horse: 5000 N ÷ 0.05 m²\n= 1,00,000 N/m²', 2.8, 4.1);
      st.userData = { built: true, camel, horse, reset: () => { camel.position.y = 0; horse.position.y = 0; horse.rotation.z = 0; } };
    }
    const { camel, horse } = st.userData;
    await ctx.wait(1.2);
    await ctx.tween(3, (k) => { camel.position.y = -0.06 * k; horse.position.y = -0.75 * k; horse.rotation.z = Math.sin(k * 12) * 0.05 * k; }, ease.out);
    sfx.puff(); await ctx.wait(1.5);
  } else if (i === 1) {
    if (!st.userData.built) {
      slab(st, 12, 5, 0x3a3f4a, 0);
      const t1 = makeTruck(false); t1.position.set(-3, 0, 0); t1.rotation.y = Math.PI / 2; st.add(t1);
      const t2 = makeTruck(true); t2.position.set(3, 0, 0); t2.rotation.y = Math.PI / 2; st.add(t2);
      const mk = () => { const c = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.2, 2.2), new THREE.MeshStandardMaterial({ color: 0xffb21a, roughness: 0.6 })); st.add(c); return c; };
      const c1 = mk(), c2 = mk(); c1.position.set(-3, 6, 0.3); c2.position.set(3, 6, 0.3);
      tag(st, '4 thin tyres: small area\nhigh pressure: BURST', -3, 4.6); tag(st, 'Broad double wheels\nlow pressure: safe', 3, 4.6);
      st.userData = { built: true, t1, t2, c1, c2, reset: () => { t1.userData.tyres.forEach(t => { t.scale.set(1, 1, 1); t.position.y = 0.4; }); t1.position.y = 0; c1.position.set(-3, 6, 0.3); c2.position.set(3, 6, 0.3); } };
    }
    const { t1, c1, c2 } = st.userData;
    await ctx.wait(0.8);
    await ctx.tween(1.2, (k) => { c1.position.set(-3, 6 - 4.95 * k * k, 0.3); c2.position.set(3, 6 - 4.95 * k * k, 0.3); }, ease.lin);
    sfx.clunk(); await ctx.wait(0.4); sfx.pop(); sfx.puff();
    await ctx.tween(0.5, (k) => { t1.userData.tyres.forEach(t => { t.scale.set(1, 1, 1 - 0.55 * k); t.position.y = 0.4 - 0.2 * k; }); t1.position.y = -0.2 * k; c1.position.y = 1.05 - 0.2 * k; }, ease.out);
    await ctx.wait(1.8);
  } else if (i === 2) {
    if (!st.userData.built) {
      slab(st, 11, 5, 0xc9935a, 0);
      const a = makeTower(false); a.position.set(-3, 0, 0); st.add(a); const b = makeTower(true); b.position.set(3, 0, 0); st.add(b);
      tag(st, 'Thin legs: small area\nhigh pressure: it sinks', -3.2, 8.2); tag(st, 'Wide foundation\nlow pressure: it stands', 3.2, 8.2);
      st.userData = { built: true, a, reset: () => { a.position.y = 0; a.rotation.z = 0; } };
    }
    const { a } = st.userData;
    await ctx.wait(1.5);
    await ctx.tween(3.5, (k) => { a.position.y = -0.8 * k; a.rotation.z = 0.28 * k * k; }, ease.inOut);
    sfx.thunder(); await ctx.wait(1.2);
  } else if (i === 3) {
    if (!st.userData.built) {
      for (const x of [-3, 3]) for (const dz of [-1.2, 1.2]) { const post = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2, 0.2), new THREE.MeshStandardMaterial({ color: 0x6a4524 })); post.position.set(x + dz, 1, 0); st.add(post); }
      const rope = () => { const g = new THREE.Group(); for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.2, 12), new THREE.MeshStandardMaterial({ color: 0xd9b26a, roughness: 0.9 })); h.rotation.z = Math.PI / 2; h.position.x = s * 0.6; g.add(h); } st.add(g); return g; };
      const r1 = rope(); r1.position.set(-3, 2, 0); const r2 = rope(); r2.position.set(3, 2, 0);
      const k1 = makeKnife(false); k1.scale.setScalar(2); k1.rotation.z = Math.PI; st.add(k1);
      const k2 = makeKnife(true); k2.scale.setScalar(2); k2.rotation.z = Math.PI; st.add(k2);
      k1.position.set(-3, 4.4, 0); k2.position.set(3, 4.4, 0);
      tag(st, 'Blunt edge: big area\nsmall pressure: no cut', -3, 5.6); tag(st, 'Sharp edge: tiny area\ngreat pressure: CUT', 3, 5.6);
      st.userData = { built: true, r1, r2, k1, k2, reset: () => { r2.children.forEach(c => { c.rotation.z = Math.PI / 2; c.position.y = 0; }); r1.position.y = 2; } };
    }
    const { r1, r2, k1, k2 } = st.userData;
    await ctx.wait(0.8);
    await ctx.tween(1.4, (k) => { k1.position.set(-3, 4.4 - 2.1 * k, 0); k2.position.set(3, 4.4 - 2.3 * k, 0); r1.position.y = 2 - 0.15 * Math.max(0, k - 0.8) * 5; }, ease.inOut);
    sfx.zap();
    await ctx.tween(0.8, (k) => { r2.children.forEach((c, j) => { c.rotation.z = Math.PI / 2 + (j ? -1 : 1) * 0.9 * k; c.position.y = -0.45 * k; }); }, ease.out);
    await ctx.wait(1.6);
  } else {
    if (!st.userData.built) {
      const grid = new THREE.GridHelper(4, 20, 0x38e1ff, 0x1d6fb0); grid.position.set(-3, 0.05, 0); st.add(grid);
      const sq = tag(st, '1 m² = 100 cm × 100 cm\n= 10,000 cm²', -3, 3.2);
      const nN = tag(st, '1 N = 1,00,000 dynes', 3, 4.4, 0, '#ffe27a');
      const bookM = new THREE.MeshStandardMaterial({ color: 0x1f8fff, roughness: 0.6 });
      const bf = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.4, 1.2), bookM); bf.position.set(2, 0.2, 0.6); st.add(bf);
      const be = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.2, 0.4), bookM); be.position.set(4.2, 0.6, 0.6); st.add(be);
      const bt = tag(st, 'Same 1200 dyne book\nflat: 240 cm²  ·  edge: 48 cm²', 3.2, 2.6, 1.2);
      st.userData = { built: true, items: [sq, nN, bt, grid, bf, be], reset: () => {} };
    }
    const its = st.userData.items; its.forEach((o, j) => { o.visible = j === 3; });
    for (const o of its) { if (o.visible) continue; await ctx.wait(1.2); o.visible = true; sfx.star(1); }
    await ctx.wait(2);
  }
}

// ======================= gate puzzles =======================
async function gatePuzzle(ctx, g) {
  const G = GATES[g];
  await flyCam([0, 4.5, G + 8.5], [0, 2.6, G], 1.0);
  const dials = PUZZLES[g];
  let firstTry = true;
  for (let d = 0; d < dials.length; d++) {
    const Q = dials[d];
    let solved = false;
    for (let a = 0; !solved; a++) {
      const p = ctx.showPanel(`<div class="kicker">${g === 4 ? 'The vault' : `Gate ${g + 1}`} · ${esc(Q.title)}${a ? ` · try ${a + 1}` : ''}</div><h2>${g === 4 ? 'Crack the vault' : 'Pressure lock'}</h2>${Q.key && a === 0 ? K.show(Q.key) : ''}
        <div class="rule">${Q.rule}</div>${dialHTML(Q.unit, Q.step, Q.max)}`, '<button class="btn ghost small" data-act="back">Walk away</button><button class="btn primary" data-act="push">Try it</button>');
      if (Q.key && a === 0) talk(Q.key);
      const dial = bindDial(p, Q.step, Q.max);
      dbg('dialNeed', Q.need);
      window.FA && (window.FA.debug.dial = (x) => dial.set(x));
      let act;
      while (true) { act = await ctx.act(p, ['push', 'back']); if (act === 'back' || dial.get() > 0) break; }
      stop();
      if (act === 'back') return; // the gate stays shut; try again later
      const v = dial.get();
      if (Math.abs(v - Q.need) < 1e-6) {
        solved = true; sfx.correct();
        if (d < dials.length - 1) { const q = ctx.showPanel(`<div class="kicker">${esc(Q.title)}</div><h2>Click! One dial set.</h2><p class="small muted">Working: ${Q.working}</p>`, '<button class="btn primary pulse" data-act="go">Next dial</button>'); await ctx.act(q, ['go']); }
        else ctx.award(firstTry ? 150 : 80);
        if (d < dials.length - 1) ctx.award(firstTry ? 40 : 20);
      } else {
        firstTry = false; ST.alarms++; sfx.wrong(); sfx.thunder();
        const lim = ctx.challenge ? 2 : 3;
        const reveal = a + 1 >= lim;
        const q = ctx.showPanel(`<div class="kicker">${esc(Q.title)}</div><h2>${v > Q.need ? 'Too high!' : 'Too low!'} Alarm!</h2>${K.lineHTML(L.wrong)}
          <div class="fb bad"><b>Spike's alarm: ${ST.alarms}.</b> He will start the final fight stronger.</div>${reveal ? `<p class="small">Working: ${Q.working}</p>` : '<p class="small muted">Think about the lesson, then try again.</p>'}`,
        `<button class="btn primary pulse" data-act="go">${reveal ? 'Use the answer' : 'Try again'}</button>`);
        say(L.wrong.text, { who: L.wrong.who });
        await ctx.act(q, ['go']); stop();
        if (reveal) solved = true;
      }
    }
  }
  // open it
  await say(L.right.text, { who: 'nudge' });
  sfx.fanfare();
  await ctx.tween(1.4, (k) => D.openGate(g, k), ease.inOut);
  ST.gate = g + 1;
  if (g === 4) await endRun(ctx);
}

async function endRun(ctx) {
  sayL('vault');
  V.visible = true; V.scale.setScalar(1); V.position.set(0, 1.4, -95); V.userData.setMood('grumpy'); V.userData.setPower(0.5);
  await flyCam([0, 5, -80], [0, 2, -95], 1.4);
  await talk('escape');
  await ctx.tween(2.5, (k) => { V.position.set(Math.sin(k * 9) * 3 * k, 1.4 + k * 14, -95 - k * 30); V.rotation.y = k * 12; }, ease.inOut);
  V.visible = false;
  const bonus = Math.max(0, Math.round(((ctx.challenge ? 600 : 900) - ST.t) / 3));
  ctx.award(bonus);
  const mm = `${Math.floor(ST.t / 60)} min ${Math.floor(ST.t % 60)} s`;
  setMusic('calm');
  await panelTalk(ctx, { kicker: 'Desert Run · complete', title: 'All five gates open!', keys: bonus > 0 ? ['timeBonus'] : [],
    extra: `${scoreLine(bonus, `Time ${mm}, a time bonus.`)}<p class="caption">Lessons found: <b>5 of 5</b>. Spike's alarm rang <b>${ST.alarms}</b> time${ST.alarms === 1 ? '' : 's'}, so he starts the fight at <b>${Math.round(Math.min(0.7, 0.35 + ST.alarms * 0.05) * 100)}%</b> power.</p>`,
    btn: 'On to the questions' });
}
export { EXTRA };
