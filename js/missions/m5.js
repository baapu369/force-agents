// Mission 5: Friction Fixers (page 138)
// The Skid Test (treaded tyres, then a stopping-distance calculation), Overheat (oil and ball bearings on a
// hot generator that burns fuel), the Streamline Lab (build and race a submarine), the Fixer Run countdown,
// and The Grinder, where air resistance takes newtons from every shot.
import { THREE, flyCam, ease, removeLabels, disposeScene } from '../engine.js';
import { buildArena } from '../scenes/arena.js';
import { buildM5 } from '../scenes/m5props.js';
import { makeVillain } from '../scenes/villains.js';
import { sfx, say, stop, registerClips, preloadClips, setMusicIntensity } from '../audio.js';
import { esc, shuffle } from '../ui.js';
import { makeKit, allText } from './kit.js';
import { calcBoss, SHOTS } from './boss.js';
import { meter, setMeter, scoreLine, dialHTML, bindDial, fmt } from './act.js';
import { L, REACT, BOSS, FIXES, EXTRA } from './m5-script.js';
import { CLIPS } from '../data/voice-m5.js';

let A = null, P = null, V = null;
const K = makeKit({ L, REACT });
const { show, talk, panelTalk, choose } = K;
const nsay = (t) => say(t, { who: (EXTRA.find(e => e.text === t) || { who: 'nudge' }).who });
const dbg = (k, v) => { if (window.FA && window.FA.debug) window.FA.debug[k] = v; };
const CAM = {
  wide: [[0, 12, 20], [0, 1, -2]],
  road: [[-27, 10.5, 0.8], [-7, 0.2, 0.8]],
  gen: [[8, 3.2, 4.2], [8, 1.7, -4]],
  tank: [[0, 4.2, 15.5], [0, 1.2, 6.5]],
  holo: [[0, 3.6, 9], [0, 2.6, 0]],
  sky: [[0, 3, 12], [-3, 9, -14]],
};
const cam = (k, d = 1.2) => flyCam(CAM[k][0], CAM[k][1], d);
const setAll = (...keys) => { A.only(); P.only(...keys); };

export default {
  build() {
    A = buildArena(); P = buildM5(A);
    V = makeVillain('grinder'); V.visible = false; A.scene.add(V);
    A.extraTick = (dt, t) => { V.userData.tick(dt, t); if (V.visible) V.position.y = (V.userData.baseY ?? 1.2) + Math.sin(t * 1.5) * 0.2; P.tick(dt); };
    registerClips(CLIPS);
    preloadClips(allText(L, REACT, BOSS).slice(0, 12));
    return () => { setMusicIntensity(1); if (A) { A.tick = null; A.extraTick = null; removeLabels(A); disposeScene(A.scene); } A = P = V = null; };
  },

  beats: [
    { title: 'The Grinder', lines: K.lines('b1a', 'b1b', 'b1c'),
      show: async (ctx) => { ctx.setScene(A); setAll('gen'); P.genOn = true; P.parts.forEach((_, i) => P.setHeat(i, 0.7)); V.visible = true; V.userData.baseY = 1.2; V.position.set(0, 1.2, -2); V.scale.setScalar(1); V.userData.setPower(0.45);
        await ctx.cam([0, 4, 8], [0, 1.8, -2], 1); A.burstAt(new THREE.Vector3(0, 2, -2), 6, 0xffb21a); sfx.thunder(); V.userData.setMood('laugh');
        await ctx.tween(3, (k) => { V.rotation.y = Math.sin(k * 6) * 0.6; }); V.userData.setMood('grumpy'); V.rotation.y = 0; } },
    { title: 'Friction helps', html: '<ul class="facts"><li>A <b>grip</b> for walking and writing</li><li>Rough <b>tyres</b> grip the road; oil, rain water and snow make vehicles <b>skid</b></li><li>Friction produces <b>heat</b>: a meteor burns up in the air before it can hit the ground</li></ul>', lines: K.lines('b2a', 'b2b', 'b2c'),
      show: async (ctx) => {
        ctx.setScene(A); V.visible = false; setAll('road', 'meteor'); P.setTyres('tread'); P.placeCar(14);
        await ctx.cam(...CAM.road, 1);
        await ctx.tween(4, (k) => { const z = 14 - k * 14; P.placeCar(z); P.spinWheels(0.12); }, ease.out);
        await ctx.cam(...CAM.sky, 1.2);
        P.meteor.visible = true; P.rock.scale.setScalar(1);
        const a = new THREE.Vector3(-26, 34, -40), b = new THREE.Vector3(2, 4, -8);
        await ctx.tween(5, (k) => { P.meteor.position.lerpVectors(a, b, k); P.rock.material.emissiveIntensity = k * 3; P.fire.material.opacity = Math.min(0.9, k * 1.5); P.rock.scale.setScalar(Math.max(0.01, 1 - k * k)); P.fire.scale.setScalar(4 * (1 - k * 0.8)); P.rock.rotation.x += 0.05; }, ease.lin);
        sfx.puff(); P.meteor.visible = false;
      } },
    { title: 'Friction harms', html: '<ul class="facts"><li><b>Wear and tear:</b> shoe soles and tyres wear out</li><li>Machine parts get <b>heated</b> and wear out</li><li><b>Fuel</b> is wasted overcoming friction in machines</li></ul><p class="note"><b>Increase friction:</b> treaded tyres, spiked shoes. <b>Reduce friction:</b> oil or graphite, ball bearings, streamlined bodies.</p>', lines: K.lines('b3a', 'b3b', 'b3c'),
      show: async (ctx) => { ctx.setScene(A); V.visible = false; setAll('gen'); P.genOn = true; await ctx.cam(...CAM.gen, 1);
        await ctx.tween(6, (k) => { P.parts.forEach((_, i) => P.setHeat(i, 0.3 + k * 0.6)); P.setFuel(1 - k * 0.5); }, ease.lin); } },
  ],

  async flyIn(ctx) {
    await skidTest(ctx);
    await overheat(ctx);
    await streamlineLab(ctx);
    await fixerRun(ctx);
  },
  quizScene(ctx) { ctx.setScene(A); V.visible = false; setAll('tank'); P.genOn = false; cam('tank', 1.2); },
  flair: K.flair,
  bonusLine: L.bonus,
  async boss(ctx, run) {
    ctx.setScene(A); A.only('lane'); P.only(); A.tick = null; P.genOn = false;
    A.props.target.visible = false;
    const r = await calcBoss(ctx, run, { A, V, K, who: 'grinder', name: 'The Grinder', BOSS,
      keys: { start: ['bossA', 'bossB'], win: ['bossWin1', 'bossWin2'], lose: ['bossLose1', 'bossLose2'], over: ['bossOver1', 'bossOver2'] },
      shot: SHOTS.drag });
    A.props.target.visible = true;
    return r;
  },
};

// ======================= Training 1: the Skid Test =======================
const LINE = 4, WALL = -8, CARHALF = 1.6;
// drive at a visual speed, brake at the line (or when tapped), stop after `dist` metres. Resolves the front position.
function drive(ctx, { speed, dist, smooth, autoBrake = false }) {
  return new Promise((resolve, reject) => {
    const v0 = 7 * speed / 60;
    let z = 17, braking = false, done = false, zb = 0, t = 0, T = 0;
    P.placeCar(z); P.brakeLamp.material.emissiveIntensity = 0.3;
    const brake = () => {
      if (braking || done) return;
      braking = true; zb = z; t = 0; T = 2 * Math.min(dist, 40) / v0; P.brakeLamp.material.emissiveIntensity = 4; sfx.puff();
      if (smooth) sfx.whoosh();
    };
    const p = document.getElementById('panel');
    const btn = p && p.querySelector('#brakeBtn');
    if (btn) btn.addEventListener('pointerdown', (e) => { e.preventDefault(); brake(); });
    const kd = (e) => { if (e.code === 'Space') { e.preventDefault(); brake(); } };
    if (btn) addEventListener('keydown', kd);
    window.FA && (window.FA.debug.brake = brake);
    const abortCheck = setInterval(() => { try { ctx.check(); } catch (er) { clearInterval(abortCheck); removeEventListener('keydown', kd); A && (A.tick = null); reject(er); } }, 300);
    A.tick = (dt) => {
      if (done) return;
      const h = Math.min(dt, 0.05);
      if (!braking) {
        z -= v0 * h; P.spinWheels(v0 * h);
        if (autoBrake && z - CARHALF <= LINE) { z = LINE + CARHALF; brake(); }
        if (!autoBrake && z - CARHALF <= LINE - 4) { nsay('Too late!'); brake(); }
      } else {
        t = Math.min(T, t + h);
        const s = v0 * t - v0 * t * t / (2 * T);
        z = zb - s;
        if (smooth) P.placeCar(z, Math.sin(t * 9) * 0.6 * (1 - t / T)); else P.placeCar(z);
        if (!smooth) P.spinWheels(v0 * (1 - t / T) * h);
      }
      const front = z - CARHALF;
      dbg('car', { front, braking });
      if (front <= WALL - 0.05) { done = true; P.placeCar(WALL + CARHALF); A.tick = null; clearInterval(abortCheck); removeEventListener('keydown', kd); sfx.thunder(); A.burstAt(new THREE.Vector3(-7, 1, WALL), 4, 0xff3355); resolve({ front: WALL, crash: true, brakeAt: zb - CARHALF }); return; }
      if (!braking) { P.placeCar(z); return; }
      if (t >= T) { done = true; A.tick = null; clearInterval(abortCheck); removeEventListener('keydown', kd); P.brakeLamp.material.emissiveIntensity = 0.3; resolve({ front, crash: false, brakeAt: zb - CARHALF }); }
    };
  });
}

async function skidTest(ctx) {
  ctx.setScene(A); setAll('road'); P.setTyres('smooth'); P.placeCar(17);
  await ctx.cam(...CAM.road, 1.2);
  await panelTalk(ctx, { kicker: 'Training 1 of 4 · Skid Test', title: 'Brake at the line', keys: ['t1a', 't1smooth'], btn: 'Drive' });
  const ROUNDS = [{ tyres: 'smooth', dist: 18, label: 'Smooth tyres, wet road, 60 km/h' }, { tyres: 'tread', dist: 9, label: 'Treaded tyres, wet road, 60 km/h' }];
  let total = 0;
  for (let i = 0; i < 2; i++) {
    const R = ROUNDS[i];
    P.setTyres(R.tyres);
    if (i === 1) await panelTalk(ctx, { kicker: 'Skid Test', title: 'Now with treads', keys: ['t1tread'], btn: 'Drive' });
    ctx.showPanel(`<div class="kicker">Skid Test · run ${i + 1} of 2</div><h2>${esc(R.label)}</h2><p class="caption">Tap Brake (or the space bar) the moment the car's front crosses the <b>yellow line</b>.</p>`,
      '<button class="btn primary big" id="brakeBtn">Brake!</button>');
    const r = await drive(ctx, { speed: 60, dist: R.dist, smooth: R.tyres === 'smooth' });
    const off = Math.abs(r.brakeAt - LINE);
    const timing = off <= 1 ? 50 : off <= 2 ? 25 : 0;
    const safe = r.crash ? 0 : 50;
    total += timing + safe; ctx.award(timing + safe);
    const tline = off <= 1 ? 'Good braking!' : r.brakeAt > LINE ? 'Too early!' : 'Too late!';
    const p = ctx.showPanel(`<div class="kicker">Skid Test · run ${i + 1} of 2</div><h2>${r.crash ? 'Crash!' : `Stopped ${fmt(Math.round((r.front - WALL) * 10) / 10)} m before the wall`}</h2>
      ${scoreLine(timing + safe, `${tline} You braked ${fmt(Math.round(off * 10) / 10)} m from the line.`)}${K.show(r.crash ? 't1skid' : 't1stop')}`,
    '<button class="btn primary pulse" data-act="go">Next</button>');
    talk(r.crash ? 't1skid' : 't1stop');
    await ctx.act(p, ['go']); stop();
  }
  // the calculation
  P.setTyres('tread');
  const lim = ctx.challenge ? 1 : 2;
  let best = 0;
  for (let a = 0; a < lim; a++) {
    P.placeCar(17);
    const p = ctx.showPanel(`<div class="kicker">Skid Test · calculation${lim > 1 ? ` · try ${a + 1} of ${lim}` : ''}</div><h2>The fastest safe speed</h2>${K.show('t1calc')}
      <div class="rule"><b>Treaded tyres, wet road: 1.5 m to stop for every 10 km/h.</b> The wall is 12 m past the line.</div>${dialHTML('km/h', 10, 150)}`,
    '<button class="btn primary" data-act="push">Drive</button>');
    if (a === 0) talk('t1calc');
    const dial = bindDial(p, 10, 150);
    dbg('dialNeed', 80);
    window.FA && (window.FA.debug.dial = (x) => dial.set(x));
    while (true) { await ctx.act(p, ['push']); if (dial.get() > 0) break; }
    stop();
    const v = dial.get(), dist = 1.5 * v / 10;
    ctx.showPanel(`<div class="kicker">Skid Test · calculation</div><h2>${v} km/h</h2><p class="caption">The car brakes at the line by itself.</p>`);
    const r = await drive(ctx, { speed: v, dist, smooth: false, autoBrake: true });
    const pts = r.crash ? 0 : v === 80 ? (a === 0 ? 100 : 60) : 40;
    best = Math.max(best, pts);
    const res = r.crash ? 'Crash!' : v === 80 ? 'Right on the limit!' : 'Safe, but slow!';
    if (v === 80) sfx.correct(); else sfx.wrong();
    const more = v !== 80 && a < lim - 1;
    const q = ctx.showPanel(`<div class="kicker">Skid Test · calculation</div><h2>${res}</h2>
      ${scoreLine(pts, `At ${v} km/h it needed ${fmt(dist)} m to stop.`)}<p class="small muted">Working: 12 m ÷ 1.5 m = 8, and 8 × 10 km/h = <b>80 km/h</b>.</p>`,
    `${more ? '<button class="btn ghost" data-act="again">Try again</button>' : ''}<button class="btn primary pulse" data-act="go">Next</button>`);
    nsay(res);
    const act = await ctx.act(q, ['again', 'go']); stop();
    if (act === 'go') break;
  }
  ctx.award(best);
  await panelTalk(ctx, { kicker: 'Training 1 · Debrief', title: 'Treads grip, smooth tyres skid', keys: ['t1end'],
    extra: '<table class="notebook"><tr><th>Tyres at 60 km/h, wet road</th><th>Stopping distance</th></tr><tr><td>Smooth</td><td>18 m</td></tr><tr><td>Treaded</td><td>9 m</td></tr></table>', btn: 'Next: Overheat' });
}

// ======================= Training 2: Overheat =======================
async function overheat(ctx) {
  ctx.setScene(A); setAll('gen'); P.genOn = true; P.bearings.visible = false; P.setFuel(1);
  P.parts.forEach((_, i) => P.setHeat(i, 0.2));
  await ctx.cam(...CAM.gen, 1.2);
  await panelTalk(ctx, { kicker: 'Training 2 of 4 · Overheat', title: 'Cool the generator', keys: ['t2a', 't2b'], btn: 'Start' });
  const DUR = ctx.challenge ? 25 : 30;
  const r = await new Promise((resolve, reject) => {
    const heat = [0.2, 0.2, 0.2], rate = [0.05, 0.065, 0.055], cool = [0, 0, 0];
    let fuel = 100, t = 0, done = false, bb = false, seized = 0;
    const btn = (i, label) => `<button class="btn ${i === 1 ? 'ghost' : 'primary'}" data-part="${i}" id="fix${i}">${label}</button>`;
    const p = ctx.showPanel(`<div class="kicker">Overheat</div><h2>Keep the parts out of the red</h2>
      ${meter('h0', 'Gears', '')}${meter('h1', 'Axle', '')}${meter('h2', 'Slider', '')}${meter('fu', 'Fuel', '100')}${meter('tm', 'Time left', `${DUR} s`)}<p class="small muted" id="ohState">Tap a part, or its button.</p>`,
    `<div class="row">${btn(0, 'Oil the gears')}${btn(1, 'Fit ball bearings')}${btn(2, 'Oil the slider')}</div>`);
    const st = (x) => { const e = document.getElementById('ohState'); if (e) e.textContent = x; };
    const fix = (i) => {
      if (done) return;
      if (i === 1) {
        if (!bb) { bb = true; rate[1] = 0.008; heat[1] = Math.max(0.1, heat[1] - 0.6); P.bearings.visible = true; sfx.coin(); st('Ball bearings fitted on the axle!'); K.speak('t2bb'); const b = document.getElementById('fix1'); if (b) { b.textContent = 'Bearings fitted'; b.disabled = true; } }
        return;
      }
      if (cool[i] > 0) { st('Wait a moment for the oil to spread.'); return; }
      heat[i] = Math.max(0.08, heat[i] - 0.45); cool[i] = 0.8; sfx.bubble(); st(`${P.parts[i].name}: oiled!`);
    };
    p.querySelectorAll('[data-part]').forEach(b => b.addEventListener('click', () => fix(Number(b.dataset.part))));
    P.parts.forEach((pt, i) => pt.obj.traverse(o => { o.userData.onPick = () => fix(i); }));
    window.FA && (window.FA.debug.fix = fix);
    const abortCheck = setInterval(() => { try { ctx.check(); } catch (e) { clearInterval(abortCheck); A && (A.tick = null); reject(e); } }, 300);
    A.tick = (dt) => {
      if (done) return;
      const h = Math.min(dt, 0.05);
      t += h;
      for (let i = 0; i < 3; i++) {
        cool[i] = Math.max(0, cool[i] - h);
        heat[i] += rate[i] * h * (1 + t / DUR * 0.6);
        if (heat[i] >= 1) { heat[i] = 0.55; seized++; sfx.thunder(); A.burstAt(P.parts[i].obj.getWorldPosition(new THREE.Vector3()), 2.5, 0xff3300); st(`${P.parts[i].name} seized up! Wear and tear.`); K.speak('t2seize'); }
        P.setHeat(i, heat[i]);
        setMeter('h' + i, heat[i], heat[i] > 0.75 ? 'Too hot!' : heat[i] > 0.5 ? 'Warm' : 'Cool', heat[i] > 0.75 ? '#ff6b6b' : heat[i] > 0.5 ? '#ffc93c' : '#4be3a0');
      }
      fuel -= (0.6 + (heat[0] + heat[1] + heat[2]) * 1.4) * h;
      P.setFuel(fuel / 100);
      setMeter('fu', fuel / 100, `${Math.max(0, Math.round(fuel))}`);
      setMeter('tm', 1 - t / DUR, `${Math.max(0, Math.ceil(DUR - t))} s`);
      dbg('machine', { heat: heat.slice(), bb, cool: cool.slice() });
      if (t >= DUR || fuel <= 0) {
        done = true; A.tick = null; clearInterval(abortCheck);
        P.parts.forEach(pt => pt.obj.traverse(o => { delete o.userData.onPick; }));
        resolve({ fuel: Math.max(0, fuel), seized, bb });
      }
    };
  });
  P.genOn = false;
  const pts = Math.round(r.fuel * 2) + (r.seized === 0 ? 60 : 0);
  ctx.award(pts);
  await panelTalk(ctx, { kicker: 'Overheat · result', title: `${Math.round(r.fuel)} fuel saved`, extra: scoreLine(pts, `${r.seized === 0 ? 'No part wore out.' : `${r.seized} part${r.seized === 1 ? '' : 's'} seized up.`} Hot parts burned fuel faster.`), btn: 'Next' });
  const tq = await choose(ctx, { kicker: 'Overheat · why?', question: L.t2q, cols: true,
    opts: [{ t: 'The axle now rolls on the balls, and rolling friction is less than sliding friction', ok: true }, { t: 'The balls are magnetic and pull the axle round', why: 'No magnets here. Think about Mission 4: rolling or sliding?' }, { t: 'The balls add more friction', why: 'More friction would make it hotter, not cooler.' }] });
  if (!tq) ctx.award(50);
  await panelTalk(ctx, { kicker: 'Training 2 · Debrief', title: 'Oil, graphite and ball bearings', keys: ['t2end'], btn: 'Next: the Streamline Lab' });
}

// ======================= Training 3: Streamline Lab =======================
const DRAG = { 'flat-flat': 40, 'round-flat': 24, 'flat-taper': 20, 'round-taper': 8 };
const SHAPE = { 'flat-flat': 'Box shape', 'round-flat': 'Rounded nose, flat tail', 'flat-taper': 'Flat nose, pointed tail', 'round-taper': 'Tear drop' };
async function streamlineLab(ctx) {
  ctx.setScene(A); setAll('tank'); P.mySub.position.x = -9; P.foeSub.position.x = -9; P.mySub.userData.set('flat', 'flat');
  await ctx.cam(...CAM.tank, 1.2);
  await panelTalk(ctx, { kicker: 'Training 3 of 4 · Streamline Lab', title: 'Build a racing submarine', keys: ['t3a', 't3b'], btn: 'Build' });
  const maxBuilds = ctx.challenge ? 2 : 3;
  let total = 0, got = false;
  for (let b = 0; b < maxBuilds && !got; b++) {
    let nose = 'flat', tail = 'flat';
    P.mySub.position.x = -2; P.foeSub.position.x = -2; P.mySub.userData.set(nose, tail);
    await flyCam([-2, 2.6, 12], [-2, 1.1, 6.5], 0.8);
    const draw = () => ctx.showPanel(`<div class="kicker">Streamline Lab · build ${b + 1} of ${maxBuilds}</div><h2>Pick a nose and a tail</h2>
      <p class="small muted">Nose</p><div class="chips"><button class="chip ${nose === 'flat' ? 'right' : ''}" data-act="n-flat">Flat</button><button class="chip ${nose === 'round' ? 'right' : ''}" data-act="n-round">Rounded</button></div>
      <p class="small muted">Tail</p><div class="chips"><button class="chip ${tail === 'flat' ? 'right' : ''}" data-act="t-flat">Flat</button><button class="chip ${tail === 'taper' ? 'right' : ''}" data-act="t-taper">Pointed</button></div>`,
    '<button class="btn primary" data-act="build">Build it</button>');
    while (true) {
      const p = draw();
      const a = await ctx.act(p, ['n-flat', 'n-round', 't-flat', 't-taper', 'build']);
      sfx.click();
      if (a === 'build') break;
      if (a[0] === 'n') nose = a.slice(2); else tail = a.slice(2);
      P.mySub.userData.set(nose, tail);
    }
    const key = `${nose}-${tail}`, drag = DRAG[key], net = 50 - drag;
    // calculation: net force
    let calcOk = false;
    for (let a = 0; a < 2 && !calcOk; a++) {
      const p = ctx.showPanel(`<div class="kicker">Streamline Lab · calculation</div><h2>${esc(SHAPE[key])}</h2>${a === 0 ? K.show('t3calc') : ''}
        <div class="rule"><b>Engine: 50 N forward. Water resistance on this shape: ${drag} N.</b> How many newtons are left?</div>${dialHTML('N', 1, 50)}`,
      '<button class="btn primary" data-act="push">Race!</button>');
      if (a === 0 && b === 0) talk('t3calc');
      const dial = bindDial(p, 1, 50);
      dbg('dialNeed', net);
      window.FA && (window.FA.debug.dial = (x) => dial.set(x));
      while (true) { await ctx.act(p, ['push']); if (dial.get() > 0) break; }
      stop();
      calcOk = dial.get() === net;
      if (calcOk) { sfx.correct(); if (a === 0) { total += 30; ctx.award(30); } }
      else { sfx.wrong(); const q = ctx.showPanel(`<div class="kicker">Streamline Lab · calculation</div><h2>Not quite</h2><p class="caption">50 − ${drag} = <b>${net} N</b>.</p>`, '<button class="btn primary pulse" data-act="go">Race!</button>'); await ctx.act(q, ['go']); calcOk = true; }
    }
    // the race: speed follows the force left over
    ctx.showPanel(`<div class="kicker">Streamline Lab · race</div><h2>${esc(SHAPE[key])}: ${net} N against the Grinder's 10 N</h2>`);
    sfx.whoosh();
    const my = net * 0.1, foe = 1.0;
    let x1 = -9, x2 = -9;
    P.mySub.position.x = x1; P.foeSub.position.x = x2;
    await flyCam([x1 + 3, 3.4, 15], [x1 + 3, 1.1, 6.5], 0.6);
    await new Promise((res) => {
      const iv = setInterval(() => {
        x1 = Math.min(9, x1 + my * 0.05 * 3); x2 = Math.min(9, x2 + foe * 0.05 * 3);
        if (P) { P.mySub.position.x = x1; P.foeSub.position.x = x2; flyCam([Math.min(x1, 6) + 3, 3.4, 15], [Math.min(x1, 6) + 3, 1.1, 6.5], 0); }
        if (x1 >= 9 || x2 >= 9) { clearInterval(iv); res(); }
      }, 50);
    });
    ctx.check();
    const won = x1 >= 9 && x1 > x2;
    got = key === 'round-taper';
    const pts = won ? (got ? 100 : 40) : 0;
    total += pts; ctx.award(pts);
    if (won) sfx.fanfare(); else sfx.thunder();
    const last = got || b === maxBuilds - 1;
    const p = ctx.showPanel(`<div class="kicker">Streamline Lab · race</div><h2>${won ? (got ? 'You won by miles!' : 'You won, just') : 'The Grinder won'}</h2>
      ${scoreLine(pts, got ? 'The tear drop shape met only 8 N of water resistance.' : `Your shape met ${drag} N of water resistance.${last ? '' : ' Try another shape.'}`)}${won ? '' : K.show('t3lose')}`,
    `<button class="btn primary pulse" data-act="go">${last ? 'Next' : 'Build again'}</button>`);
    if (won) nsay('You won the race!'); else talk('t3lose');
    await ctx.act(p, ['go']); stop();
  }
  const table = `<table class="notebook"><tr><th>Shape</th><th>Water resistance</th></tr>${Object.keys(DRAG).map(k => `<tr><td>${SHAPE[k]}</td><td>${DRAG[k]} N</td></tr>`).join('')}</table>`;
  P.mySub.userData.set('round', 'taper'); P.mySub.position.x = 0; P.foeSub.position.x = -9; cam('tank', 0.8);
  await panelTalk(ctx, { kicker: 'Training 3 · Debrief', title: 'Streamlined: tear shaped', extra: table, keys: ['t3end'], btn: 'Next: the Fixer Run' });
}

// ======================= Training 4: Fixer Run countdown =======================
async function fixerRun(ctx) {
  ctx.setScene(A); setAll('holo'); V.visible = true; V.userData.baseY = 6.5; V.position.set(0, 6.5, -6); V.scale.setScalar(0.8); V.userData.setPower(0.5);
  P.setHolo('FIXER RUN');
  await ctx.cam(...CAM.holo, 1.2);
  await panelTalk(ctx, { kicker: 'Training 4 of 4 · Fixer Run', title: 'Fix friction everywhere', keys: ['t4a', 't4b'], btn: 'Go!' });
  const total = ctx.challenge ? 90 : 120;
  const T = K.clock(ctx, { total, label: 'The grinders reach the core in', hurryKey: 't4hurry' });
  T.start();
  let pts = 0;
  const order = shuffle(FIXES);
  try {
    for (let j = 0; j < order.length; j++) {
      const g = order[j];
      P.setHolo(g.text.length > 34 ? g.text.replace(/^(.{20,34}?) /, '$1\n') : g.text); sfx.whoosh();
      const top = () => `${T.html()}<h2>${j + 1} of ${order.length}: ${esc(g.text)}</h2>`;
      const t1 = await choose(ctx, { kicker: 'Fixer Run · helping or harming?', question: { who: 'cmdr', text: 'Is friction helping here, or harming?' }, top, cols: false,
        opts: ['Helping', 'Harming'].map(t => ({ t, ok: t === g.role, why: g.role === 'Harming' ? 'Here friction causes heat, wear or waste. It is harming.' : 'Here we want grip or heat from friction. It is helping.' })), onWrong: () => { T.penalty(8); sfx.thunder(); } });
      const t2 = await choose(ctx, { kicker: 'Fixer Run · the fix', question: { who: 'cmdr', text: 'Which fix?' }, top,
        opts: [{ t: g.fix, ok: true }, ...g.wrong.map(w => ({ t: w, why: g.role === 'Harming' ? 'That would add friction. Here we want less: smooth, slippery, rolling or streamlined.' : 'That would cut friction. Here we want grip: rough, treaded or spiked.' }))], onWrong: () => { T.penalty(8); sfx.thunder(); } });
      pts += (t1 ? 15 : 40) + (t2 ? 15 : 40); sfx.coin();
    }
  } finally { T.stop(); }
  const inTime = T.inTime(), bonus = inTime ? Math.ceil(T.left) * 3 : 0;
  ctx.award(pts + bonus);
  if (inTime) { A.burstAt(new THREE.Vector3(0, 2, 0), 12, 0xffb21a); sfx.fanfare(); P.setHolo('ALL FIXED'); }
  V.visible = false;
  await panelTalk(ctx, { kicker: 'Fixer Run · Debrief', title: inTime ? 'All fixed!' : 'The grinders got through',
    extra: `<p class="caption">Fixer Run: <b>+${pts}</b>${inTime ? `, time bonus <b>+${bonus}</b>` : ''}.</p>`,
    keys: inTime ? ['t4win', 't4end'] : ['t4late', 't4end'], btn: 'On to the questions' });
}
