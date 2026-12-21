// Mission 1: Gauntlet Training (page 134, summary page 142)
// Hands-on training: launch a ball, deflect rolling balls, stop a runaway boulder, stretch a spring,
// squeeze a bottle, beat the Freeze Field countdown, then fight Baron Still with aimed force bolts.
import E, { THREE, flyCam, ease, addLabel, removeLabels, disposeScene, textPlane } from '../engine.js';
import { buildArena, COL } from '../scenes/arena.js';
import { sfx, say, stop, registerClips, preloadClips, setMusic, setMusicIntensity } from '../audio.js';
import { esc, shuffle } from '../ui.js';
import { makeKit, allText } from './kit.js';
import { L, REACT, BOSS, MOVES, EFFECTS, JOBS } from './m1-script.js';
import { CLIPS } from '../data/voice-m1.js';

let A = null;          // the arena scene
const K = makeKit({ L, REACT });
const { lineHTML, show, talk, speak, pick, panelTalk, choose } = K;
const dbg = (k, v) => { if (window.FA && window.FA.debug) window.FA.debug[k] = v; };

const CAM = {
  wide: [[0, 14, 22], [0, 0, -2]],
  lane: [[0, 4.2, 11.5], [0, 0, -3]],
  deflect: [[0, 17, 7.5], [0, 0, -3]],
  track: [[8, 8.5, 13], [-0.5, 0, -3]],
  lab: [[-0.4, 4.2, 10.5], [-0.4, 1.3, 0]],
  spring: [[-2.2, 3.4, 7.2], [-2.2, 1.4, 0]],
  bottle: [[3.4, 2.9, 4.6], [3.4, 1.5, 0]],
  boss: [[0, 3.8, 12], [0, 1.6, -4]],
  center: [[0, 9, 16], [0, 3, 0]],
};
const cam = (k, d = 1.2) => flyCam(CAM[k][0], CAM[k][1], d);

// ---------- pointer helpers ----------
const view = () => document.getElementById('view');
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function hitPlane(x, y, plane) {
  ndc.set((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, E.camera);
  const out = new THREE.Vector3();
  return ray.ray.intersectPlane(plane, out) ? out : null;
}
const GROUND = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
// listen for drags on the 3D view; returns a function that stops listening
function onDrag({ down, move, up }) {
  const el = view();
  let id = null, sx = 0, sy = 0;
  const d = (e) => { if (id !== null) return; id = e.pointerId; sx = e.clientX; sy = e.clientY; try { el.setPointerCapture(id); } catch (x) { /* ignore */ } if (down) down(e, sx, sy); };
  const m = (e) => { if (e.pointerId !== id) return; if (move) move(e, sx, sy); };
  const u = (e) => { if (e.pointerId !== id) return; id = null; if (up) up(e, sx, sy); };
  el.addEventListener('pointerdown', d); el.addEventListener('pointermove', m); el.addEventListener('pointerup', u); el.addEventListener('pointercancel', u);
  return () => { el.removeEventListener('pointerdown', d); el.removeEventListener('pointermove', m); el.removeEventListener('pointerup', u); el.removeEventListener('pointercancel', u); };
}
// a big button that counts as held while pressed (mouse, touch or the space bar)
function holdButton(btn, onChange) {
  let held = false;
  const set = (v) => { if (held === v) return; held = v; btn.classList.toggle('held', v); onChange(v); };
  btn.addEventListener('pointerdown', (e) => { e.preventDefault(); try { btn.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ } set(true); });
  btn.addEventListener('pointerup', () => set(false));
  btn.addEventListener('pointercancel', () => set(false));
  btn.addEventListener('contextmenu', (e) => e.preventDefault());
  const kd = (e) => { if (e.code === 'Space' && !e.repeat) { e.preventDefault(); set(true); } };
  const ku = (e) => { if (e.code === 'Space') { e.preventDefault(); set(false); } };
  addEventListener('keydown', kd); addEventListener('keyup', ku);
  return { isHeld: () => held, off: () => { removeEventListener('keydown', kd); removeEventListener('keyup', ku); set(false); } };
}
const pxPower = (dx, dy, f = 0.3) => Math.min(1, Math.hypot(dx, dy) / (f * Math.min(innerWidth, innerHeight)));
const forceColor = (p) => new THREE.Color().setHSL(0.33 - 0.33 * p, 0.95, 0.55);
function rollBall(ball, v, dt) {
  const dist = v.length() * dt;
  if (dist <= 0) return;
  ball.position.addScaledVector(v, dt);
  const axis = new THREE.Vector3(v.z, 0, -v.x).normalize();
  ball.rotateOnWorldAxis(axis, dist / (ball.userData.r || 0.35));
}
const nextFrame = () => new Promise(r => requestAnimationFrame(() => r()));
// wait until fn() returns true, checked every frame; aborts with the mission
async function until(ctx, fn) { while (!fn()) { await nextFrame(); ctx.check(); } }

const meter = (id, label, val = '') => `<div class="meter"><div class="lab"><span>${esc(label)}</span><b id="${id}V">${val}</b></div><div class="bar"><i id="${id}B"></i></div></div>`;
function setMeter(id, k, text, color) {
  const b = document.getElementById(id + 'B'), v = document.getElementById(id + 'V');
  if (b) { b.style.width = Math.max(0, Math.min(1, k)) * 100 + '%'; if (color) b.style.background = color; }
  if (v && text !== undefined) v.textContent = text;
}
const scoreLine = (pts, text) => `<div class="fb ${pts > 0 ? 'good' : 'bad'}"><b>${pts > 0 ? `+${pts} points. ` : ''}${esc(text)}</b></div>`;

export default {
  build() {
    A = buildArena();
    registerClips(CLIPS);
    preloadClips(allText(L, REACT, BOSS).slice(0, 12));
    A.unitSign = textPlane('1 newton = 1,00,000 dynes', { size: 76, w: 1400, h: 150, pw: 11, color: '#ffe0c2', bg: 'rgba(20,28,48,.85)' });
    A.unitSign.position.set(0, 3.2, -6); A.unitSign.visible = false; A.scene.add(A.unitSign);
    return () => { setMusicIntensity(1); if (A) { A.tick = null; removeLabels(A); disposeScene(A.scene); } A = null; };
  },

  beats: [
    { title: 'An intruder', lines: K.lines('b1a', 'b1b', 'b1c'),
      show: async (ctx) => {
        ctx.setScene(A); A.only('lane', 'baron'); A.unitSign.visible = false;
        const B = A.props.baron; B.userData.baseY = 1.2; B.position.set(0, 1.2, -6); B.scale.setScalar(0.001); B.rotation.y = 0;
        await ctx.cam(...CAM.center, 0.01);
        A.burstAt(new THREE.Vector3(0, 2, -6), 6, COL.ICE); sfx.thunder();
        await ctx.tween(1.2, k => B.scale.setScalar(Math.max(0.001, k)), ease.back);
        B.userData.setMood('laugh'); await ctx.wait(3); B.userData.setMood('grumpy');
      } },
    { title: 'What is a force?', html: '<p>A <b>force</b> is a <b>push or a pull</b>: an outside agency that makes things happen.</p><div class="movegrid static">' + MOVES.map(m => `<span class="mv">${m}</span>`).join('') + '</div><p class="small"><b>Push, pull and impulse</b> cause a body to <b>move</b>. <b>Stretching and squeezing</b> change its <b>shape</b>.</p>', lines: K.lines('b2a', 'b2b', 'b2c'),
      show: async (ctx) => {
        ctx.setScene(A); A.only('lane', 'ball'); A.unitSign.visible = false;
        const b = A.props.ball; b.position.set(0, 0.35, 6);
        await ctx.cam(...CAM.lane, 1);
        await ctx.wait(1.5); sfx.puff();
        const v = new THREE.Vector3(0, 0, -9);
        await ctx.tween(2.8, (k, kl) => { const sp = 9 * (1 - kl); v.setLength(Math.max(0.0001, sp)); rollBall(b, v, 1 / 60); }, ease.lin);
      } },
    { title: 'What a force can do', html: '<ul class="facts"><li><b>Start</b> or <b>stop</b> the motion of a body</li><li>Change the <b>direction</b> or <b>speed</b> of a moving body</li><li>Change the <b>shape</b> of a body</li></ul>', lines: K.lines('b3a', 'b3b'),
      show: async (ctx) => {
        ctx.setScene(A); A.only('lab'); A.unitSign.visible = false;
        await ctx.cam(...CAM.lab, 1);
        for (let r = 0; r < 3; r++) {
          await ctx.tween(1.2, k => { A.setStretch(1.3 * k); A.props.bottle.userData.setSqueeze(0.7 * k); A.setPlates(0.7 * k); });
          await ctx.tween(0.8, k => { A.setStretch(1.3 * (1 - k)); A.props.bottle.userData.setSqueeze(0.7 * (1 - k)); A.setPlates(0.7 * (1 - k)); });
        }
      } },
    { title: 'Units of force', html: '<table class="notebook"><tr><th>System</th><th>Unit of force</th></tr><tr><td>CGS</td><td>dyne</td></tr><tr><td>MKS (SI)</td><td>newton (N)</td></tr></table><p class="small">Beyond the book: 1 newton = 1,00,000 dynes, about the weight of a small apple on your hand.</p>', lines: K.lines('b4a', 'b4b'),
      show: async (ctx) => {
        ctx.setScene(A); A.only('lane'); A.unitSign.visible = true;
        await ctx.cam([0, 4, 6], [0, 3, -6], 1);
      } },
  ],

  async flyIn(ctx) {
    A.unitSign.visible = false;
    await launchLane(ctx);
    await deflect(ctx);
    await runaway(ctx);
    await shapeLab(ctx);
    await freezeField(ctx);
    A.unitSign.visible = false;
  },

  quizScene(ctx) {
    ctx.setScene(A); A.only('lab', 'ball'); A.setStretch(0); A.props.bottle.userData.reset(); A.setPlates(0);
    A.props.ball.position.set(-2, 1.3, 0.2);
    cam('lab', 1.2);
  },
  flair: K.flair,
  bonusLine: L.bonus,
  async boss(ctx, run) { await bossFight(ctx, run); },
};

// ======================= Training 1: Launch Lane =======================
async function launchLane(ctx) {
  ctx.setScene(A); A.only('lane', 'ball');
  const ball = A.props.ball, tgt = A.props.target, arrow = A.props.arrow;
  ball.position.set(0, 0.35, 6);
  await ctx.cam(...CAM.lane, 1.2);
  await panelTalk(ctx, { kicker: 'Training 1 of 5 · Launch Lane', title: 'Start the motion', keys: ['t1a', 't1b'], btn: 'Ready' });
  const DIST = [6, 12, 9];
  const LIMIT = ctx.challenge ? 1 : 2;
  let total = 0;
  for (let i = 0; i < DIST.length; i++) {
    tgt.position.set(0, 0, 6 - DIST[i]);
    if (i === 1) {
      const tries = await choose(ctx, { kicker: 'Training 1 · Predict first', question: L.t1pred, cols: true,
        opts: [{ t: 'A bigger force', ok: true }, { t: 'A smaller force', why: L.t1predNo.text }, { t: 'The same force as before', why: 'The same force gives the same start, and the ball stops in the same place. You need more.' }] });
      if (!tries) ctx.award(30);
      await panelTalk(ctx, { kicker: 'Training 1 · Predict first', keys: ['t1predOk'], btn: 'Try it' });
    }
    let best = 0, msg = '';
    for (let a = 0; a < LIMIT; a++) {
      const r = await shot(ctx, i, a, LIMIT);
      if (r.pts > best) best = r.pts;
      msg = r.text;
      const more = r.pts < 100 && a < LIMIT - 1;
      const p = ctx.showPanel(`<div class="kicker">Training 1 · Ring ${i + 1} of 3</div><h2>${esc(r.title)}</h2>${scoreLine(r.pts, msg)}
        <p class="small muted">Force used: <b>${r.F} N</b>. ${r.F > 0 ? `The ball started at ${r.v.toFixed(1)} metres per second.` : ''}</p>`,
        `${more ? '<button class="btn ghost" data-act="again">Try again</button>' : ''}<button class="btn primary pulse" data-act="go">${i < 2 ? 'Next ring' : 'Finish'}</button>`);
      say(r.say, { who: 'nudge' });
      const act = await ctx.act(p, ['again', 'go']); stop();
      if (act === 'go') break;
    }
    total += best; ctx.award(best);
    ball.position.set(0, 0.35, 6);
  }
  arrow.visible = false;
  await panelTalk(ctx, { kicker: 'Training 1 · Debrief', title: `Launch Lane: ${total} points`, keys: ['t1end', 't1end2'],
    extra: '<p class="note"><b>Agent log:</b> a force can <b>start the motion</b> of a body at rest. A bigger force gives a bigger speed.</p>', btn: 'Next: Deflect' });
}

function shot(ctx, i, attempt, limit) {
  return new Promise((resolve, reject) => {
    const ball = A.props.ball, arrow = A.props.arrow, tgt = A.props.target;
    ball.position.set(0, 0.35, 6); ball.rotation.set(0, 0, 0);
    const p = ctx.showPanel(`<div class="kicker">Training 1 · Ring ${i + 1} of 3${limit > 1 ? ` · try ${attempt + 1} of ${limit}` : ''}</div>
      <h2>${['Hit the near ring', 'Reach the far ring', 'Middle ring: careful!'][i]}</h2>
      <p class="caption small">Drag <b>back</b> from anywhere on the arena and let go.</p>
      ${meter('fM', 'Gauntlet force', '0 N')}`);
    let aim = null, launched = false;
    const dir = new THREE.Vector3(0, 0, -1);
    const stopDrag = onDrag({
      down: () => { if (launched) return; aim = 0; arrow.visible = true; },
      move: (e, sx, sy) => {
        if (launched || aim === null) return;
        const g0 = hitPlane(sx, sy, GROUND), g1 = hitPlane(e.clientX, e.clientY, GROUND);
        if (g0 && g1) { const d = g0.sub(g1); d.y = 0; if (d.lengthSq() > 1e-4) dir.copy(d.normalize()); }
        let ang = Math.atan2(dir.x, -dir.z); ang = Math.max(-0.35, Math.min(0.35, ang));
        if (dir.z > 0) ang = 0;
        dir.set(Math.sin(ang), 0, -Math.cos(ang));
        aim = pxPower(e.clientX - sx, e.clientY - sy);
        arrow.position.copy(ball.position).setY(0.4);
        arrow.lookAt(arrow.position.clone().add(dir));
        arrow.userData.set(0.8 + aim * 4, forceColor(aim));
        setMeter('fM', aim, `${Math.round(aim * 200)} N`, `#${forceColor(aim).getHexString()}`);
      },
      up: () => {
        if (launched || aim === null) return;
        arrow.visible = false;
        if (aim < 0.06) { aim = null; setMeter('fM', 0, '0 N'); return; }
        launched = true; stopDrag();
        const F = Math.round(aim * 200), v0 = 1.5 + aim * 11.5;
        dbg('launch', { F, v0 });
        sfx.puff(); sfx.whoosh();
        const v = dir.clone().multiplyScalar(v0);
        A.tick = (dt) => {
          const sp = v.length() - 3.2 * dt;
          if (sp <= 0 || ball.position.z < -16) { v.set(0, 0, 0); A.tick = null; done(F, v0); return; }
          v.setLength(sp); rollBall(ball, v, dt);
        };
      },
    });
    // test hook: fire with a given power and angle
    window.FA && (window.FA.debug.shoot = (pw, ang = 0) => {
      if (launched) return; aim = pw; dir.set(Math.sin(ang), 0, -Math.cos(ang));
      launched = true; stopDrag();
      const F = Math.round(aim * 200), v0 = 1.5 + aim * 11.5; const v = dir.clone().multiplyScalar(v0);
      A.tick = (dt) => { const sp = v.length() - 3.2 * dt; if (sp <= 0 || ball.position.z < -16) { A.tick = null; done(F, v0); return; } v.setLength(sp); rollBall(ball, v, dt); };
    });
    const abortCheck = setInterval(() => { try { ctx.check(); } catch (e) { clearInterval(abortCheck); stopDrag(); A && (A.tick = null); reject(e); } }, 300);
    function done(F, v0) {
      clearInterval(abortCheck);
      const d = Math.hypot(ball.position.x - tgt.position.x, ball.position.z - tgt.position.z);
      let pts = 0, title = 'Missed the rings', text, sayT;
      const short = ball.position.z > tgt.position.z;
      if (d < 0.5) { pts = 100; title = 'Bullseye!'; text = 'Gold centre.'; sayT = 'Bullseye! Perfect force.'; sfx.fanfare(); }
      else if (d < 1.1) { pts = 60; title = 'Inner ring!'; text = 'Nearly the centre.'; sayT = 'Inner ring! Nice.'; sfx.correct(); }
      else if (d < 1.8) { pts = 30; title = 'Outer ring'; text = short ? 'A little more force next time.' : 'A little less force next time.'; sayT = 'Outer ring. Close!'; sfx.correct(); }
      else { text = short ? 'Too short. Pull back further for a bigger force.' : 'Too far. Use a smaller force.'; sayT = short ? 'Too short! More force.' : 'Too far! Less force.'; sfx.wrong(); }
      if (pts) A.burstAt(ball.position.clone().setY(0.5), 2.5, pts === 100 ? COL.GOLD : COL.CYAN);
      resolve({ pts, title, text, say: sayT, F, v: v0 });
    }
  });
}

// ======================= Training 2: Deflect =======================
async function deflect(ctx) {
  ctx.setScene(A); A.only('deflect', 'ball');
  const ball = A.props.ball, goal = A.props.goal;
  ball.position.set(-11, 0.35, 2);
  await ctx.cam(...CAM.deflect, 1.2);
  await panelTalk(ctx, { kicker: 'Training 2 of 5 · Deflect', title: 'Change the direction', keys: ['t2a', 't2b'], btn: 'Ready' });
  const BALLS = [{ vx: 4.2, gx: 0 }, { vx: -5, gx: -3.5 }, { vx: 5.6, gx: 3.5 }];
  const LIMIT = ctx.challenge ? 1 : 2;
  let total = 0;
  for (let i = 0; i < BALLS.length; i++) {
    let best = 0;
    for (let a = 0; a < LIMIT; a++) {
      const r = await deflectOne(ctx, i, BALLS[i], a, LIMIT);
      const pts = r.goal ? (a === 0 ? 100 : 60) : 0;
      best = Math.max(best, pts);
      const more = !r.goal && a < LIMIT - 1;
      const p = ctx.showPanel(`<div class="kicker">Training 2 · Ball ${i + 1} of 3</div><h2>${r.goal ? 'GOAL!' : 'No goal'}</h2>${scoreLine(pts, r.text)}`,
        `${more ? '<button class="btn ghost" data-act="again">Try again</button>' : ''}<button class="btn primary pulse" data-act="go">${i < 2 ? 'Next ball' : 'Finish'}</button>`);
      say(r.goal ? 'Goal! You changed its direction.' : r.text, { who: 'nudge' });
      const act = await ctx.act(p, ['again', 'go']); stop();
      if (act === 'go') break;
    }
    total += best; ctx.award(best);
  }
  goal.position.x = 0;
  await panelTalk(ctx, { kicker: 'Training 2 · Debrief', title: `Deflect: ${total} points`, keys: ['t2end'],
    extra: '<p class="note"><b>Agent log:</b> a force can <b>change the direction</b> of a moving body, and its <b>speed</b>.</p>', btn: 'Next: the runaway' });
}

function deflectOne(ctx, i, spec, attempt, limit) {
  return new Promise((resolve, reject) => {
    const ball = A.props.ball, goal = A.props.goal, ghost = A.props.ghost, zoneC = new THREE.Vector3(0, 0, 2);
    goal.position.x = spec.gx;
    const sx0 = spec.vx > 0 ? -9.5 : 9.5;
    ball.position.set(sx0, 0.35, 2);
    const v = new THREE.Vector3(spec.vx, 0, 0);
    let swiped = false, finished = false, slow = 1, started = false;
    ctx.showPanel(`<div class="kicker">Training 2 · Ball ${i + 1} of 3${limit > 1 ? ` · try ${attempt + 1} of ${limit}` : ''}</div>
      <h2>Into the goal!</h2><p class="caption small">When the ball enters the <b>glowing ring</b>, time slows down. Swipe the way the ball should go. The dotted line shows its new path.</p>
      <p class="small muted" id="dfState">Get ready…</p>`);
    const st = (t) => { const e = document.getElementById('dfState'); if (e) e.textContent = t; };
    const near = (r) => Math.hypot(ball.position.x - zoneC.x, ball.position.z - zoneC.z) < r;
    let imp = null;
    const stopDrag = onDrag({
      move: (e, sx, sy) => {
        if (swiped || !near(3.2)) return;
        const g0 = hitPlane(sx, sy, GROUND), g1 = hitPlane(e.clientX, e.clientY, GROUND);
        if (!g0 || !g1) return;
        const d = g1.sub(g0); d.y = 0; if (d.lengthSq() < 1e-4) return;
        const pw = pxPower(e.clientX - sx, e.clientY - sy, 0.25);
        imp = d.normalize().multiplyScalar(3 + pw * 8);
        const nv = v.clone().add(imp);
        const pts = [ball.position.clone().setY(0.05), ball.position.clone().setY(0.05).addScaledVector(nv.clone().normalize(), 14)];
        ghost.geometry.setFromPoints(pts); ghost.computeLineDistances(); ghost.visible = true;
      },
      up: () => {
        ghost.visible = false;
        if (swiped || !imp) return;
        if (!near(2.0)) { st('Too early or too late: swipe while the ball is inside the ring.'); imp = null; return; }
        apply(imp);
      },
    });
    function apply(im) {
      swiped = true; v.add(im); sfx.zap(); A.burstAt(ball.position.clone(), 2, COL.ORANGE); st('Swiped!');
      dbg('deflected', true);
    }
    window.FA && (window.FA.debug.swipe = () => { // test hook: the swipe that scores
      const to = new THREE.Vector3(goal.position.x, 0, -9.5).sub(ball.position); to.y = 0;
      const want = to.normalize().multiplyScalar(7); apply(want.sub(v.clone()));
    });
    const abortCheck = setInterval(() => { try { ctx.check(); } catch (e) { clearInterval(abortCheck); stopDrag(); A && (A.tick = null); reject(e); } }, 300);
    setTimeout(() => { started = true; st('Here it comes!'); sfx.whoosh(); }, 700);
    A.tick = (dt) => {
      if (!started || finished) return;
      const inZone = near(1.9) && !swiped;
      slow = inZone ? Math.max(0.22, slow - dt * 4) : Math.min(1, slow + dt * 3);
      A.props.zoneFill.material.opacity = inZone ? 0.25 : 0.08;
      dbg('inZone', inZone);
      const sdt = dt * slow;
      const sp = v.length() - 0.5 * sdt;
      if (sp > 0) { v.setLength(sp); rollBall(ball, v, sdt); }
      const p = ball.position;
      if (p.z < -9 + 0.3) {
        const goalIn = Math.abs(p.x - goal.position.x) < 1.45;
        if (goalIn) { A.props.net.scale.z = 1.6; setTimeout(() => A && (A.props.net.scale.z = 1), 500); sfx.fanfare(); }
        end(goalIn, goalIn ? 'You changed its direction, straight into the goal.' : 'It went past the posts. Aim the swipe more towards the goal.');
      } else if (Math.abs(p.x) > 15 || p.z > 9 || sp <= 0.15) {
        end(false, swiped ? 'Your force changed its direction, but not towards the goal. Try a steeper swipe.' : 'No swipe in the ring, so the ball kept going straight. Nothing changed its motion.');
      }
    };
    function end(goal, text) {
      if (finished) return; finished = true; A.tick = null; clearInterval(abortCheck); stopDrag(); ghost.visible = false;
      if (!goal) sfx.wrong();
      setTimeout(() => resolve({ goal, text }), 600);
    }
  });
}

// ======================= Training 3: Stop the runaway =======================
async function runaway(ctx) {
  ctx.setScene(A); A.only('track');
  const B = A.props.boulder; B.position.set(0, 0.85, -15); A.props.trophy.userData.reset();
  await ctx.cam(...CAM.track, 1.2);
  await panelTalk(ctx, { kicker: 'Training 3 of 5 · The runaway', title: 'Stop the motion', keys: ['t3a'], btn: 'Uh oh' });
  const tries = await choose(ctx, { kicker: 'Training 3 · Predict first', question: L.t3pred,
    opts: [{ t: 'Against its motion, towards the boulder', ok: true }, { t: 'Along its motion, the same way it rolls', why: L.t3predNo.text }, { t: 'Straight up', why: 'Pushing up does not slow it along the track. Push against the motion.' }] });
  if (!tries) ctx.award(30);
  await panelTalk(ctx, { kicker: 'Training 3 · The runaway', keys: ['t3predOk', 't3b'], btn: 'Start' });
  const ROUNDS = [6.5, 8.5];
  let total = 0;
  for (let i = 0; i < ROUNDS.length; i++) {
    let best = 0;
    const lim = ctx.challenge ? 1 : 2;
    for (let a = 0; a < lim; a++) {
      const r = await runOne(ctx, i, ROUNDS[i]);
      best = Math.max(best, r.pts);
      const more = r.pts < 150 && a < lim - 1;
      const keys = r.crash ? ['t3crash'] : r.back ? ['t3too'] : [];
      const p = ctx.showPanel(`<div class="kicker">Training 3 · Boulder ${i + 1} of 2</div><h2>${esc(r.title)}</h2>${scoreLine(r.pts, r.text)}${show(...keys)}`,
        `${more ? '<button class="btn ghost" data-act="again">Try again</button>' : ''}<button class="btn primary pulse" data-act="go">${i === 0 ? 'Faster boulder!' : 'Finish'}</button>`);
      if (keys.length) talk(...keys); else say(r.title, { who: 'nudge' });
      const act = await ctx.act(p, ['again', 'go']); stop();
      if (act === 'go') break;
    }
    total += best; ctx.award(best);
  }
  await panelTalk(ctx, { kicker: 'Training 3 · Debrief', title: `The runaway: ${total} points`, keys: ['t3end'],
    extra: '<p class="note"><b>Agent log:</b> a force can <b>slow down</b> a moving body and <b>stop its motion</b>. Push too long, and it <b>changes direction</b>.</p>', btn: 'Next: the Shape Lab' });
}

function runOne(ctx, i, v0) {
  return new Promise((resolve, reject) => {
    const B = A.props.boulder, trophy = A.props.trophy;
    trophy.userData.reset();
    B.position.set(0, 0.85, -15);
    let v = v0, finished = false, back = false, started = false, pushing = false;
    const p = ctx.showPanel(`<div class="kicker">Training 3 · Boulder ${i + 1} of 2</div><h2>Stop it in the green zone</h2>
      ${meter('spd', 'Boulder speed', `${v0.toFixed(1)} m/s`)}${meter('psh', 'Gauntlet push', '0 N')}
      <button class="btn holdbtn" id="holdBtn">Hold to push back</button><p class="small muted center">Or hold the space bar.</p>`);
    const hb = holdButton(p.querySelector('#holdBtn'), (h) => { pushing = h; if (h) sfx.puff(); setMeter('psh', h ? 1 : 0, h ? '900 N' : '0 N'); });
    window.FA && (window.FA.debug.push = (h) => { pushing = h; });
    const abortCheck = setInterval(() => { try { ctx.check(); } catch (e) { clearInterval(abortCheck); hb.off(); A && (A.tick = null); reject(e); } }, 300);
    setTimeout(() => { started = true; sfx.thunder(); }, 600);
    const glow = A.props.green;
    A.tick = (dt) => {
      if (!started || finished) return;
      const fr = 0.25 * dt;
      if (pushing) { v -= 4.2 * dt; if (v < 0 && !back) { back = true; } }
      else if (Math.abs(v) <= fr) v = 0; else v -= Math.sign(v) * fr;
      B.position.z += v * dt; B.rotation.x += (v * dt) / 0.85;
      dbg('bz', B.position.z); dbg('bv', v);
      setMeter('spd', Math.abs(v) / 8.5, `${Math.abs(v).toFixed(1)} m/s${v < -0.05 ? ' backwards' : ''}`);
      const z = B.position.z;
      glow.material.opacity = z > 2 && z < 4.5 ? 0.75 : 0.45;
      if (z + 0.85 > 6.8) {
        finished = true; trophy.userData.shatter(); sfx.thunder(); sfx.wrong();
        return end({ pts: 0, crash: true, title: 'Smash!', text: 'The boulder hit the trophy case. Start pushing earlier.' });
      }
      if (z < -15.5) { v = 0; B.position.z = -15.5; }
      if (!pushing && v === 0) {
        finished = true;
        if (z >= 2 && z <= 4.5) { sfx.fanfare(); A.burstAt(B.position.clone(), 3, 0x4be3a0); return end({ pts: 150, back, title: 'Stopped in the green zone!', text: 'Perfect timing. Your force stopped its motion.' }); }
        sfx.correct();
        return end({ pts: 60, back, title: z < 2 ? 'Stopped early' : 'Stopped, just about', text: z < 2 ? 'The trophy is safe, but it stopped before the green zone. Let go a little sooner.' : 'The trophy is safe, but it passed the green zone. Push a little earlier.' });
      }
    };
    function end(r) { A.tick = null; clearInterval(abortCheck); hb.off(); setTimeout(() => resolve(r), 700); }
  });
}

// ======================= Training 4: Shape Lab =======================
async function shapeLab(ctx) {
  ctx.setScene(A); A.only('lab'); A.setStretch(0); A.props.bottle.userData.reset(); A.setPlates(0);
  await ctx.cam(...CAM.spring, 1.2);
  await panelTalk(ctx, { kicker: 'Training 4 of 5 · Shape Lab', title: 'Stretch', keys: ['t4a'], btn: 'Ready' });
  const TARGETS = [30, 70, 50]; // newtons; the spring stretches 2 cm for every newton
  let total = 0;
  for (let i = 0; i < TARGETS.length; i++) {
    let best = 0;
    const lim = ctx.challenge ? 1 : 2;
    for (let a = 0; a < lim; a++) {
      const r = await stretchOne(ctx, i, TARGETS[i]);
      best = Math.max(best, r.pts);
      const more = r.pts < 100 && a < lim - 1;
      const p = ctx.showPanel(`<div class="kicker">Shape Lab · Stretch ${i + 1} of 3</div><h2>${esc(r.title)}</h2>${scoreLine(r.pts, r.text)}${i === 0 && a === 0 ? show('t4b') : ''}`,
        `${more ? '<button class="btn ghost" data-act="again">Try again</button>' : ''}<button class="btn primary pulse" data-act="go">Next</button>`);
      if (i === 0 && a === 0) talk('t4b'); else say(r.title, { who: 'nudge' });
      const act = await ctx.act(p, ['again', 'go']); stop();
      if (act === 'go') break;
    }
    total += best; ctx.award(best);
  }
  ctx.cam(...CAM.bottle, 1.2);
  await panelTalk(ctx, { kicker: 'Shape Lab', title: 'Squeeze', keys: ['t4c'], btn: 'Ready' });
  const BANDS = [[0.35, 0.55], [0.62, 0.8]];
  for (let i = 0; i < BANDS.length; i++) {
    let best = 0;
    const lim = ctx.challenge ? 1 : 2;
    for (let a = 0; a < lim; a++) {
      const r = await squeezeOne(ctx, i, BANDS[i]);
      best = Math.max(best, r.pts);
      const more = r.pts < 100 && a < lim - 1;
      const p = ctx.showPanel(`<div class="kicker">Shape Lab · Squeeze ${i + 1} of 2</div><h2>${esc(r.title)}</h2>${scoreLine(r.pts, r.text)}${r.crushed ? show('t4crush') : ''}`,
        `${more ? '<button class="btn ghost" data-act="again">Try again</button>' : ''}<button class="btn primary pulse" data-act="go">Next</button>`);
      if (r.crushed) talk('t4crush'); else say(r.title, { who: 'nudge' });
      const act = await ctx.act(p, ['again', 'go']); stop();
      A.props.bottle.userData.reset(); A.setPlates(0);
      if (act === 'go') break;
    }
    total += best; ctx.award(best);
  }
  await panelTalk(ctx, { kicker: 'Shape Lab · Debrief', title: `Shape Lab: ${total} points`, keys: ['t4end'],
    extra: '<p class="note"><b>Agent log:</b> <b>stretching</b> and <b>squeezing</b> change the <b>shape and size</b> of a body. A bigger force gives a bigger stretch.</p>', btn: 'Next: the Freeze Field' });
}

function stretchOne(ctx, i, F) {
  return new Promise((resolve, reject) => {
    const eT = F / 50, MAX = 2.4;
    A.setMarker(eT); A.setStretch(0);
    ctx.showPanel(`<div class="kicker">Shape Lab · Stretch ${i + 1} of 3</div><h2>Stretch the spring with ${F} N</h2>
      <p class="caption small">Drag the <b>orange handle</b> to the right and let go on the <b>green line</b>.</p>${meter('st', 'Gauntlet force', '0 N')}`);
    const PL = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const restX = -4.4 + 2.0 + 0.12;
    let e = 0, dragging = false, done = false;
    const draw = () => { A.setStretch(e); const f = Math.round(e * 50); setMeter('st', e / MAX, `${f} N`, Math.abs(e - eT) < 0.07 ? '#4be3a0' : undefined); };
    const stopDrag = onDrag({
      down: () => { if (!done) { dragging = true; sfx.click(); } },
      move: (ev) => { if (!dragging) return; const h = hitPlane(ev.clientX, ev.clientY, PL); if (h) { e = Math.max(0, Math.min(MAX, h.x - restX)); draw(); } },
      up: () => { if (!dragging || done) return; dragging = false; if (e < 0.05) return; finish(); },
    });
    window.FA && (window.FA.debug.stretch = (x) => { e = x; draw(); finish(); });
    const abortCheck = setInterval(() => { try { ctx.check(); } catch (er) { clearInterval(abortCheck); stopDrag(); reject(er); } }, 300);
    function finish() {
      done = true; stopDrag(); clearInterval(abortCheck);
      const err = Math.abs(e - eT), got = Math.round(e * 50);
      const r = err < 0.07 ? { pts: 100, title: 'Spot on!', text: `${got} N: exactly on the line.` }
        : err < 0.15 ? { pts: 60, title: 'Very close', text: `${got} N. The target was ${F} N.` }
          : { pts: 0, title: e < eT ? 'Not enough stretch' : 'Too much stretch', text: `${got} N. You needed ${F} N. ${e < eT ? 'Pull further: more force, more stretch.' : 'Less pull: less force, less stretch.'}` };
      r.pts ? sfx.correct() : sfx.wrong();
      // the spring goes back to its old length when let go
      const e0 = e;
      ctx.tween(1.4, (k) => { A.setStretch(Math.max(0, e0 * Math.exp(-4 * k) * Math.cos(k * 14))); }, ease.lin).then(() => { A.setStretch(0); resolve(r); }).catch(reject);
    }
  });
}

function squeezeOne(ctx, i, [lo, hi]) {
  return new Promise((resolve, reject) => {
    const bottle = A.props.bottle;
    bottle.userData.reset(); A.setPlates(0);
    const p = ctx.showPanel(`<div class="kicker">Shape Lab · Squeeze ${i + 1} of 2</div><h2>Squeeze into the green zone</h2>
      <div class="meter band"><div class="lab"><span>How squashed</span><b id="sqV">0%</b></div><div class="bar"><span class="zone" style="left:${lo * 100}%;width:${(hi - lo) * 100}%"></span><span class="zone red" style="left:95%;width:5%"></span><i id="sqB"></i></div></div>
      <button class="btn holdbtn" id="holdBtn">Hold to squeeze</button><p class="small muted center">Or hold the space bar. Let go in the green zone.</p>`);
    let k = 0, held = false, done = false, touched = false;
    const hb = holdButton(p.querySelector('#holdBtn'), (h) => { held = h; if (h) touched = true; if (!h && touched && !done) finish(); });
    window.FA && (window.FA.debug.squeeze = (x) => { k = x; touched = true; finish(); });
    const abortCheck = setInterval(() => { try { ctx.check(); } catch (er) { clearInterval(abortCheck); hb.off(); A && (A.tick = null); reject(er); } }, 300);
    A.tick = (dt) => {
      if (done) return;
      if (held) { k = Math.min(1, k + dt * 0.42); if (Math.random() < dt * 8) sfx.tick(); }
      bottle.userData.setSqueeze(k); A.setPlates(k);
      const b = document.getElementById('sqB'), v = document.getElementById('sqV');
      if (b) b.style.width = k * 100 + '%'; if (v) v.textContent = Math.round(k * 100) + '%';
      if (k >= 0.97) finish();
    };
    function finish() {
      if (done) return; done = true; A.tick = null; clearInterval(abortCheck); hb.off();
      let r;
      if (k >= 0.95) { bottle.userData.crush(); sfx.clunk(); sfx.wrong(); r = { pts: 0, crushed: true, title: 'Crushed!', text: 'Too much force. The shape changed for good.' }; }
      else if (k >= lo && k <= hi) { sfx.correct(); r = { pts: 100, title: 'Perfect squeeze!', text: `${Math.round(k * 100)}% squashed, right in the green zone.` }; }
      else { sfx.wrong(); r = { pts: 30, title: k < lo ? 'Not enough squeeze' : 'A bit too much', text: `${Math.round(k * 100)}% squashed. The green zone was ${Math.round(lo * 100)} to ${Math.round(hi * 100)}%.` }; }
      if (!r.crushed) { const k0 = k; ctx.tween(0.8, (q) => { bottle.userData.setSqueeze(k0 * (1 - q)); A.setPlates(k0 * (1 - q)); }).then(() => resolve(r)).catch(reject); }
      else setTimeout(() => resolve(r), 500);
    }
  });
}

// ======================= Training 5: Freeze Field escape (countdown) =======================
async function freezeField(ctx) {
  ctx.setScene(A); A.only('jobs', 'field', 'baron');
  A.jobs.reset(); A.jobs.highlight(null);
  const B = A.props.baron; B.position.set(0, 7.5, 0); B.userData.baseY = 7.5; B.scale.setScalar(0.9); B.rotation.y = 0;
  A.setField(21);
  await ctx.cam(...CAM.center, 1.4);
  B.userData.setMood('laugh');
  await panelTalk(ctx, { kicker: 'Training 5 of 5 · Freeze Field', title: 'The field is closing!', keys: ['t5a', 't5b'], btn: 'Go!' });
  B.userData.setMood('grumpy');
  const total = ctx.challenge ? 90 : 120;
  const T = K.clock(ctx, { total, label: 'Freeze Field closes in', hurryKey: 't5hurry' });
  T.start();
  const fieldTimer = setInterval(() => { if (A) A.setField(2.5 + 18.5 * (T.left / total)); }, 100);
  let pts = 0;
  const order = shuffle(JOBS);
  try {
    for (let j = 0; j < order.length; j++) {
      const job = order[j];
      A.jobs.highlight(job.key);
      const [cp, cl] = A.jobs.camFor(job.key);
      ctx.cam(cp, cl, 0.9);
      const top = () => `${T.html()}<h2>${j + 1} of ${order.length}: ${esc(job.title)}</h2><p class="caption small">${esc(job.text)}</p>`;
      if (job.move) {
        const tries = await choose(ctx, { kicker: 'Freeze Field · pick the move', question: { who: 'cmdr', text: 'Which gauntlet move?' }, top, cols: false,
          opts: MOVES.map(m => ({ t: m, ok: m === job.move, why: m === job.move ? '' : job.why.move })),
          onWrong: () => { T.penalty(8); sfx.thunder(); } });
        pts += tries ? 15 : 40;
      }
      const t2 = await choose(ctx, { kicker: 'Freeze Field · what did your force do?', question: { who: 'cmdr', text: 'What will your force do here?' }, top, cols: false,
        opts: EFFECTS.map(f => ({ t: f, ok: f === job.effect, why: f === job.effect ? '' : job.why.effect })),
        onWrong: () => { T.penalty(8); sfx.thunder(); } });
      pts += t2 ? 15 : 40;
      sfx.whoosh();
      const st = A.jobs.st[job.key];
      await ctx.tween(1.3, (k) => st.anim(k), ease.inOut);
      sfx.coin();
    }
  } finally { clearInterval(fieldTimer); T.stop(); }
  A.jobs.highlight(null);
  const inTime = T.inTime();
  const bonus = inTime ? Math.ceil(T.left) * 3 : 0;
  ctx.award(pts + bonus);
  await ctx.cam(...CAM.center, 1);
  if (inTime) { A.burstAt(new THREE.Vector3(0, 3, 0), 30, COL.ICE); sfx.thunder(); sfx.fanfare(); A.props.field.visible = false; }
  const keys = inTime ? ['t5win', 't5end'] : ['t5late', 't5end'];
  await panelTalk(ctx, { kicker: 'Freeze Field · Debrief', title: inTime ? 'Field broken!' : 'The field closed',
    extra: `<p class="caption">Jobs: <b>+${pts}</b> points${inTime ? `, time bonus <b>+${bonus}</b> (${Math.ceil(T.left)} seconds left)` : ''}.</p>
      <table class="notebook"><tr><th>Effect of force</th><th>Seen in</th></tr><tr><td>Starts motion</td><td>truck, pulley, kick</td></tr><tr><td>Stops motion</td><td>catching the ball</td></tr><tr><td>Changes direction</td><td>ball into the goal</td></tr><tr><td>Changes speed</td><td>robot cart</td></tr><tr><td>Changes shape</td><td>bottle, catapult band</td></tr></table>`,
    keys, btn: 'On to the questions' });
}

// ======================= Boss: Baron Still =======================
async function bossFight(ctx, run) {
  ctx.setScene(A); A.only('lane', 'baron', 'ball');
  const B = A.props.baron, bolt = A.props.bolt, arrow = A.props.arrow, ball = A.props.ball;
  ball.visible = false;
  A.props.target.visible = false;
  B.position.set(0, 1.2, -12); B.userData.baseY = 1.2; B.scale.setScalar(1); B.rotation.y = 0; B.userData.setMood('grumpy');
  await ctx.cam(...CAM.boss, 1.2);
  await panelTalk(ctx, { kicker: 'Boss round', title: 'Baron Still', keys: ['bossA', 'bossB'], btn: 'Fight!' });
  setMusic('fast');
  const need = 5, total = ctx.challenge ? 150 : 210;
  const end = performance.now() + total * 1000;
  let hits = 0, left = total, over = false, lastBeat = 0, bt = 0;
  A.tick = (dt) => { bt += dt; A.bossT = bt; B.position.x = Math.sin(bt * 0.8) * 3.6; };
  const hp = () => `<div class="boss"><div class="bosslab"><span>Baron Still's armour</span><b>${need - hits} of ${need}</b></div><div class="hp"><i style="width:${((need - hits) / need) * 100}%"></i></div>
    <div class="countdown"><div class="cdlab"><span>Time left</span><b id="cdS">${Math.ceil(left)} s</b></div><div class="bar"><i id="cdB" style="width:${(left / total) * 100}%"></i></div></div></div>`;
  const timer = setInterval(() => {
    left = Math.max(0, (end - performance.now()) / 1000);
    const k = left / total;
    const s = document.getElementById('cdS'), b = document.getElementById('cdB');
    if (s) s.textContent = `${Math.ceil(left)} s`;
    if (b) { b.style.width = (k * 100).toFixed(1) + '%'; b.classList.toggle('low', k < 0.35); }
    setMusicIntensity(1 + (1 - k) * 0.5);
    if (k < 0.3 && performance.now() - lastBeat > 700) { lastBeat = performance.now(); sfx.heartbeat(); }
    if (left <= 0 && !over) { over = true; document.querySelector('#panel [data-act=timeup]')?.click(); }
  }, 200);
  let qs = shuffle(BOSS), qi = 0;
  try {
    while (hits < need && !over) {
      if (qi >= qs.length) { qs = shuffle(BOSS); qi = 0; }
      const q = qs[qi++];
      const opts = q.type === 'tf' ? [{ t: 'True', v: true }, { t: 'False', v: false }] : shuffle(q.options.map((t, k) => ({ t, v: k })));
      let p = ctx.showPanel(`<div class="kicker">Boss round</div>${hp()}${lineHTML({ who: 'still', text: q.q })}
        <div class="chips ${q.type === 'tf' ? '' : 'col'}">${opts.map((x, k) => `<button class="chip" data-act="a${k}">${esc(x.t)}</button>`).join('')}</div><button hidden data-act="timeup"></button>`);
      say(q.q, { who: 'still' });
      dbg('choice', q.type === 'tf' ? (q.answer ? 'True' : 'False') : q.options[q.correct]);
      const a = await ctx.act(p, null);
      if (a === 'timeup') break;
      const x = opts[Number(a.slice(1))];
      const ok = q.type === 'tf' ? x.v === q.answer : x.v === q.correct;
      p.querySelectorAll('.chip').forEach(c => (c.disabled = true));
      p.querySelector(`[data-act="${a}"]`).classList.add(ok ? 'right' : 'wrong');
      if (!ok) {
        sfx.wrong(); B.userData.setMood('laugh');
        const r = pick('taunt'), right = q.type === 'tf' ? (q.answer ? 'True' : 'False') : q.options[q.correct];
        (p.querySelector('.pbody') || p).insertAdjacentHTML('beforeend', `<div class="fb bad">${lineHTML(r)}<b>Answer: ${esc(right)}.</b></div>`);
        await say(r.text, { who: r.who }); ctx.check();
        B.userData.setMood('grumpy');
        continue;
      }
      sfx.correct(); stop();
      // aim and fire the charged bolt
      p = ctx.showPanel(`<div class="kicker">Boss round</div>${hp()}<h2>Bolt charged!</h2><p class="caption small">Drag back and let go to fire. He moves, so aim a little ahead of him.</p><button hidden data-act="timeup"></button><button hidden data-act="fired"></button>`);
      const res = await fireBolt(ctx, () => over);
      if (res === null) break;
      if (res) {
        hits++; run.score += 100; run.onScore && run.onScore(run);
        sfx.zap(); B.userData.hit(); B.userData.setMood('hurt');
        A.burstAt(B.position.clone().setY(2), 5, COL.ORANGE);
        const r = pick('hit');
        (p.querySelector('.pbody') || p).insertAdjacentHTML('beforeend', `<div class="fb good">${lineHTML(r)}<b>Direct hit! +100 points.</b></div>`);
        await say(r.text, { who: r.who }); ctx.check();
      } else {
        const r = pick('miss');
        (p.querySelector('.pbody') || p).insertAdjacentHTML('beforeend', `<div class="fb bad">${lineHTML(r)}</div>`);
        await say(r.text, { who: r.who }); ctx.check();
      }
      B.userData.setMood('grumpy');
    }
  } finally { clearInterval(timer); setMusicIntensity(1); }
  A.tick = null; arrow.visible = false; bolt.visible = false;
  const won = hits >= need;
  if (won) {
    ctx.award(300); sfx.fanfare(); B.userData.setMood('hurt');
    const y0 = B.position.y;
    await ctx.tween(1.8, k => { B.scale.setScalar(Math.max(0.001, 1 - k)); B.position.y = y0 + k * 3; B.rotation.y = k * 8; });
    B.visible = false; B.rotation.y = 0;
  }
  setMusic('calm');
  const keys = won ? ['bossWin1', 'bossWin2'] : ['bossLose1', 'bossLose2'];
  const p = ctx.showPanel(`<div class="kicker">Boss round</div><h2>${won ? 'Baron Still defeated!' : 'Baron Still escapes'}</h2>
    <p class="caption">${hits} direct hit${hits === 1 ? '' : 's'}: <b>+${hits * 100}</b> points${won ? ', plus a <b>300</b> point victory bonus' : ''}.</p>${show(...keys)}`,
  '<button class="btn primary pulse" data-act="go">Continue</button>');
  talk(...keys);
  await ctx.act(p, ['go']); stop();
  A.props.target.visible = true;
}

// resolves true (hit), false (miss) or null (time ran out while aiming)
function fireBolt(ctx, isOver) {
  return new Promise((resolve, reject) => {
    const B = A.props.baron, bolt = A.props.bolt, arrow = A.props.arrow;
    const from = new THREE.Vector3(0, 1.0, 6);
    const dir = new THREE.Vector3(0, 0, -1);
    let aiming = false, fired = false;
    arrow.visible = false;
    const stopDrag = onDrag({
      down: () => { if (!fired) aiming = true; },
      move: (e, sx, sy) => {
        if (!aiming || fired) return;
        const g0 = hitPlane(sx, sy, GROUND), g1 = hitPlane(e.clientX, e.clientY, GROUND);
        if (g0 && g1) { const d = g0.sub(g1); d.y = 0; if (d.lengthSq() > 1e-4 && d.z < 0) dir.copy(d.normalize()); }
        let ang = Math.atan2(dir.x, -dir.z); ang = Math.max(-0.5, Math.min(0.5, ang)); dir.set(Math.sin(ang), 0, -Math.cos(ang));
        arrow.visible = true; arrow.position.copy(from).setY(0.5); arrow.lookAt(arrow.position.clone().add(dir));
        arrow.userData.set(3, COL.ORANGE);
      },
      up: (e, sx, sy) => {
        if (!aiming || fired) return; aiming = false;
        if (pxPower(e.clientX - sx, e.clientY - sy) < 0.05) { arrow.visible = false; return; }
        launch();
      },
    });
    window.FA && (window.FA.debug.fire = (ang = null) => { // test hook: aim at where he will be
      if (ang === null) { const x = Math.sin(((A.bossT || 0) + 0.9) * 0.8) * 3.6; ang = Math.atan2(x, 18); }
      dir.set(Math.sin(ang), 0, -Math.cos(ang)); launch();
    });
    const watch = setInterval(() => {
      try { ctx.check(); } catch (er) { cleanup(); reject(er); return; }
      if (isOver() && !fired) { cleanup(); resolve(null); }
    }, 200);
    function cleanup() { clearInterval(watch); stopDrag(); arrow.visible = false; }
    function launch() {
      fired = true; arrow.visible = false; stopDrag(); sfx.zap();
      bolt.position.copy(from); bolt.visible = true;
      const v = dir.clone().multiplyScalar(20);
      const prev = A.tick;
      A.tick = (dt, t) => {
        if (prev) prev(dt, t);
        bolt.position.addScaledVector(v, dt);
        const d = Math.hypot(bolt.position.x - B.position.x, bolt.position.z - B.position.z);
        if (d < 1.6) { bolt.visible = false; A.tick = prev; clearInterval(watch); resolve(true); return; }
        if (bolt.position.z < -18 || Math.abs(bolt.position.x) > 14) { bolt.visible = false; A.tick = prev; clearInterval(watch); resolve(false); }
      };
    }
  });
}
