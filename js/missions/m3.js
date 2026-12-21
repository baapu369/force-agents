// Mission 3: Grip Wars (page 136)
// The Swing (air friction), the Surface Lab (same push on four surfaces, then calculated pushes),
// the Block Test (friction does not depend on area, but does depend on the surface), the Grip Run countdown,
// and Countess Slick with sliding-puck shots on ice, wood and carpet.
import { THREE, flyCam, ease, removeLabels, disposeScene } from '../engine.js';
import { buildArena, COL } from '../scenes/arena.js';
import { buildM3, SURF } from '../scenes/m3props.js';
import { makeVillain } from '../scenes/villains.js';
import { sfx, say, stop, registerClips, preloadClips, setMusicIntensity } from '../audio.js';
import { esc, shuffle } from '../ui.js';
import { makeKit, allText } from './kit.js';
import { calcBoss, SHOTS } from './boss.js';
import { onDrag, meter, setMeter, scoreLine, dialHTML, bindDial, fmt } from './act.js';
import { L, REACT, BOSS, GRIP, EXTRA } from './m3-script.js';
import { CLIPS } from '../data/voice-m3.js';

let A = null, P = null, V = null;
const K = makeKit({ L, REACT });
const { show, talk, panelTalk, choose } = K;
const nsay = (t) => say(t, { who: (EXTRA.find(e => e.text === t) || { who: 'nudge' }).who });
const dbg = (k, v) => { if (window.FA && window.FA.debug) window.FA.debug[k] = v; };
const CAM = {
  wide: [[0, 12, 20], [0, 1, -2]],
  swing: [[1.5, 3.2, -5], [-8, 2.2, -5]],
  lanes: [[0, 9.5, 13.5], [0, 0, -2]],
  bench: [[7.8, 2.9, 10.6], [7.6, 1.1, 6]],
  holo: [[0, 3.6, 9], [0, 2.6, 0]],
};
const cam = (k, d = 1.2) => flyCam(CAM[k][0], CAM[k][1], d);
const setAll = (...keys) => { A.only(); P.only(...keys); };

export default {
  build() {
    A = buildArena(); P = buildM3(A);
    V = makeVillain('slick'); V.visible = false; A.scene.add(V);
    A.extraTick = (dt, t) => { V.userData.tick(dt, t); if (V.visible) V.position.y = (V.userData.baseY ?? 1.2) + Math.sin(t * 1.5) * 0.2; };
    registerClips(CLIPS);
    preloadClips(allText(L, REACT, BOSS).slice(0, 12));
    return () => { setMusicIntensity(1); if (A) { A.tick = null; A.extraTick = null; removeLabels(A); disposeScene(A.scene); } A = P = V = null; };
  },

  beats: [
    { title: 'Countess Slick', lines: K.lines('b1a', 'b1b', 'b1c'),
      show: async (ctx) => { ctx.setScene(A); setAll('oil'); V.visible = true; V.userData.baseY = 1.2; V.position.set(0, 1.2, -2); V.scale.setScalar(1); V.userData.setPower(0.4);
        await ctx.cam([0, 4, 8], [0, 1.8, -2], 1); A.burstAt(new THREE.Vector3(0, 2, -2), 6, 0x39ffb0); sfx.thunder(); V.userData.setMood('laugh');
        await ctx.tween(3, (k) => { V.rotation.y = Math.sin(k * 6) * 0.6; V.position.x = Math.sin(k * 6) * 2; }); V.userData.setMood('grumpy'); V.rotation.y = 0; } },
    { title: 'Why do moving things stop?', html: '<p>A rolling ball stops on open ground. A swing slows and stops in the air. A force <b>opposed the motion</b> in both cases.</p>', lines: K.lines('b2a', 'b2b'),
      show: async (ctx) => {
        ctx.setScene(A); V.visible = false; setAll('swing'); P.pivot.rotation.x = 0.7;
        await ctx.cam(...CAM.swing, 1);
        let th = 0.7, w = 0;
        await ctx.tween(9, () => { const dt = 1 / 60; w += (-3.27 * Math.sin(th) - 0.35 * w) * dt; th += w * dt; P.pivot.rotation.x = th; }, ease.lin);
      } },
    { title: 'Friction', html: '<p>When two surfaces slide over each other, the force which <b>opposes the motion</b> is the <b>force of friction</b>.</p><ul class="facts"><li><b>Smooth</b> surfaces: less friction, slippery, no firm grip</li><li><b>Rough</b> surfaces: more friction, firm grip</li></ul>', lines: K.lines('b3a', 'b3b', 'b3c'),
      show: async (ctx) => { ctx.setScene(A); V.visible = false; setAll('lanes'); P.pucksHome(); await ctx.cam(...CAM.lanes, 1); } },
  ],

  async flyIn(ctx) {
    await swingKeeper(ctx);
    await surfaceLab(ctx);
    await blockTest(ctx);
    await gripRun(ctx);
  },
  quizScene(ctx) { ctx.setScene(A); V.visible = false; setAll('lanes'); P.pucksHome(); cam('lanes', 1.2); },
  flair: K.flair,
  bonusLine: L.bonus,
  async boss(ctx, run) {
    ctx.setScene(A); A.only('lane'); P.only(); A.tick = null;
    A.props.target.visible = false;
    const r = await calcBoss(ctx, run, { A, V, K, who: 'slick', name: 'Countess Slick', BOSS, slide: true,
      keys: { start: ['bossA', 'bossB'], win: ['bossWin1', 'bossWin2'], lose: ['bossLose1', 'bossLose2'], over: ['bossOver1', 'bossOver2'] },
      shot: SHOTS.friction });
    A.props.target.visible = true;
    return r;
  },
};

// ======================= Training 1: Swing Keeper =======================
async function swingKeeper(ctx) {
  ctx.setScene(A); setAll('swing'); P.pivot.rotation.x = 0;
  await ctx.cam(...CAM.swing, 1.2);
  await panelTalk(ctx, { kicker: 'Training 1 of 4 · The Swing', title: 'Keep it swinging', keys: ['t1a', 't1b'], btn: 'Start' });
  const LINE = 0.5, DUR = ctx.challenge ? 18 : 20;
  P.setAmpLine(LINE);
  const r = await new Promise((resolve, reject) => {
    let th = 0.62, w = 0, t = 0, above = 0, finished = false, goodPush = 0, badPush = 0;
    const p = ctx.showPanel(`<div class="kicker">The Swing</div><h2>Stay above the green line</h2>
      ${meter('amp', 'Swing height', '')}${meter('tm', 'Time left', `${DUR} s`)}<p class="small muted" id="swState">Push when it moves to the right, away from you.</p>`,
      '<button class="btn primary big" id="pushBtn">Push!</button>');
    const st = (x) => { const e = document.getElementById('swState'); if (e) e.textContent = x; };
    const push = () => {
      if (finished) return;
      if (th > 0.2) { st('Out of reach! Wait until it swings back to you.'); return; }
      const along = w > 0;
      w += 0.55; sfx.puff();
      if (along) { goodPush++; st('Good push! Along the motion.'); } else { badPush++; st('That push was against the motion. It slowed the swing.'); }
    };
    p.querySelector('#pushBtn').addEventListener('click', push);
    const kd = (e) => { if (e.code === 'Space') { e.preventDefault(); push(); } };
    addEventListener('keydown', kd);
    window.FA && (window.FA.debug.swingState = () => ({ th, w }));
    window.FA && (window.FA.debug.swingPush = push);
    const abortCheck = setInterval(() => { try { ctx.check(); } catch (e) { clearInterval(abortCheck); removeEventListener('keydown', kd); A && (A.tick = null); reject(e); } }, 300);
    A.tick = (dt) => {
      if (finished) return;
      const h = Math.min(dt, 0.05);
      w += (-3.27 * Math.sin(th) - 0.28 * w) * h; th += w * h; t += dt;
      P.pivot.rotation.x = th;
      const amp = Math.sqrt(th * th + (w * w) / 3.27);
      if (amp >= LINE) above += dt;
      setMeter('amp', amp / 1.0, amp >= LINE ? 'Above the line' : 'Too low!', amp >= LINE ? '#4be3a0' : '#ff6b6b');
      setMeter('tm', 1 - t / DUR, `${Math.max(0, Math.ceil(DUR - t))} s`);
      dbg('swing', { th, w });
      if (t >= DUR) { finished = true; A.tick = null; clearInterval(abortCheck); removeEventListener('keydown', kd); resolve({ above, goodPush, badPush, th, w }); }
    };
  });
  const pts = Math.round(Math.min(DUR, r.above) / DUR * 150);
  ctx.award(pts);
  // now stop pushing and watch friction win
  let p = ctx.showPanel(`<div class="kicker">The Swing</div><h2>${Math.round(r.above)} of ${DUR} seconds above the line</h2>${scoreLine(pts, `${r.goodPush} pushes along the motion, ${r.badPush} against it.`)}${show('t1stop')}`);
  talk('t1stop');
  let th = r.th, w = r.w;
  await ctx.tween(7, () => { for (let i = 0; i < 2; i++) { const h = 1 / 60; w += (-3.27 * Math.sin(th) - 0.9 * w) * h; th += w * h; } P.pivot.rotation.x = th; }, ease.lin);
  await panelTalk(ctx, { kicker: 'Training 1 · Debrief', title: 'Air friction wins', keys: ['t1end'],
    extra: '<p class="note"><b>Agent log:</b> the swing is stopped by <b>friction with the air</b>, which <b>opposes its motion</b>. A push along the motion speeds it up; a push against it slows it down.</p>', btn: 'Next: the Surface Lab' });
}

// ======================= Training 2: Surface Lab =======================
function slide(ctx, kind, F) {
  const L = P.lane[kind], d = F * SURF[kind].rate, z0 = 6;
  const dur = 0.6 + Math.sqrt(d) * 0.55;
  return ctx.tween(dur, (k) => { L.puck.position.z = z0 - d * (1 - Math.pow(1 - k, 2)); L.puck.rotation.y = k * 4; }, ease.lin).then(() => d);
}
async function surfaceLab(ctx) {
  ctx.setScene(A); setAll('lanes'); P.pucksHome();
  await ctx.cam(...CAM.lanes, 1.2);
  await panelTalk(ctx, { kicker: 'Training 2 of 4 · Surface Lab', title: 'Same push, four surfaces', keys: ['t2a'], btn: 'Ready' });
  const tries = await choose(ctx, { kicker: 'Surface Lab · predict first', question: L.t2pred, cols: false,
    opts: [{ t: 'Ice', ok: true }, { t: 'Wood', why: 'Wood is rougher than ice. Think smoothest.' }, { t: 'Carpet', why: 'Carpet is rough. Rough means more friction.' }, { t: 'Sandpaper', why: 'Sandpaper is the roughest of all.' }] });
  if (!tries) ctx.award(40);
  let p = ctx.showPanel(`<div class="kicker">Surface Lab</div><h2>Push all four with 10 N</h2>${show('t2predOk')}`, '<button class="btn primary pulse" data-act="go">Push!</button>');
  talk('t2predOk');
  await ctx.act(p, ['go']); stop();
  sfx.puff(); sfx.whoosh();
  const ds = await Promise.all(['ice', 'wood', 'carpet', 'sand'].map(k => slide(ctx, k, 10)));
  ctx.check();
  const table = `<table class="notebook"><tr><th>Surface</th><th>10 N slid it</th><th>Each newton slides</th></tr>${['ice', 'wood', 'carpet', 'sand'].map((k, i) => `<tr><td>${SURF[k].name}</td><td>${fmt(ds[i])} m</td><td>${fmt(SURF[k].rate)} m</td></tr>`).join('')}</table>`;
  await panelTalk(ctx, { kicker: 'Surface Lab · results', title: 'Smooth slides, rough stops', extra: table, keys: ['t2res'], btn: 'Next: the maths' });
  P.pucksHome();
  const TARGETS = [['wood', 6], ['ice', 8.8], ['carpet', 2.4]];
  await panelTalk(ctx, { kicker: 'Surface Lab · calculation', keys: ['t2calc'], extra: table, btn: 'Ready' });
  let total = 0;
  for (let i = 0; i < TARGETS.length; i++) {
    const [kind, d] = TARGETS[i];
    const rate = SURF[kind].rate, need = Math.round(d / rate);
    let best = 0;
    const lim = ctx.challenge ? 1 : 2;
    for (let a = 0; a < lim; a++) {
      P.pucksHome(); const Ln = P.lane[kind]; Ln.tgt.position.z = 6 - d; Ln.tgt.visible = true;
      p = ctx.showPanel(`<div class="kicker">Surface Lab · target ${i + 1} of 3${lim > 1 ? ` · try ${a + 1} of ${lim}` : ''}</div><h2>${SURF[kind].name}: stop on the ring at ${fmt(d)} m</h2>
        <div class="rule"><b>On ${SURF[kind].name.toLowerCase()}, each newton slides the puck ${fmt(rate)} m.</b> How many newtons for ${fmt(d)} m?</div>${dialHTML('N', 1, 40)}`,
      '<button class="btn primary" data-act="push">Push</button>');
      const dial = bindDial(p, 1, 40);
      dbg('dialNeed', need);
      window.FA && (window.FA.debug.dial = (x) => dial.set(x));
      while (true) { await ctx.act(p, ['push']); if (dial.get() > 0) break; }
      sfx.puff();
      const got = await slide(ctx, kind, dial.get()); ctx.check();
      const ok = Math.abs(got - d) <= 0.35, pts = ok ? (a === 0 ? 100 : 60) : 0;
      if (ok) { sfx.correct(); A.burstAt(Ln.puck.position.clone(), 1.6, COL.GOLD); } else sfx.wrong();
      best = Math.max(best, pts);
      const more = !ok && a < lim - 1;
      p = ctx.showPanel(`<div class="kicker">Surface Lab · target ${i + 1} of 3</div><h2>${ok ? 'Right on the ring!' : got > d ? 'Too far!' : 'Too short!'}</h2>
        ${scoreLine(pts, `${fmt(dial.get())} N slid it ${fmt(got)} m.`)}<p class="small muted">Working: ${fmt(d)} ÷ ${fmt(rate)} = <b>${need} N</b>.</p>`,
      `${more ? '<button class="btn ghost" data-act="again">Try again</button>' : ''}<button class="btn primary pulse" data-act="go">Next</button>`);
      nsay(ok ? 'Right on the ring!' : got > d ? 'Too far!' : 'Too short!');
      const act = await ctx.act(p, ['again', 'go']); stop();
      if (act === 'go') break;
    }
    total += best; ctx.award(best);
  }
  P.pucksHome();
  await panelTalk(ctx, { kicker: 'Training 2 · Debrief', title: `Surface Lab: ${total} points`, keys: ['t2end'],
    extra: '<p class="note"><b>Agent log:</b> friction depends on the <b>nature of the surfaces</b>. Smooth: less friction, the puck slides further. Rough: more friction.</p>', btn: 'Next: the Block Test' });
}

// ======================= Training 3: Block Test =======================
async function blockTest(ctx) {
  ctx.setScene(A); setAll('bench'); P.sandStrip.visible = false; P.setBlock(false); P.setPull(-1.6, 0);
  await ctx.cam(...CAM.bench, 1.2);
  await panelTalk(ctx, { kicker: 'Training 3 of 4 · Block Test', title: 'Does area matter?', keys: ['t3a'], btn: 'Ready' });
  const tries = await choose(ctx, { kicker: 'Block Test · predict first', question: L.t3pred, cols: false,
    opts: [{ t: 'The same force both ways', ok: true }, { t: 'Lying flat (more area touching)', why: 'More area does not mean more friction. Test it and see.' }, { t: 'Standing on its end (less area)', why: 'Less area does not change the friction either. Test it.' }] });
  if (!tries) ctx.award(40);
  const TESTS = [
    { end: false, sand: false, start: 6, slideF: 5, key: 't3flat', label: 'Lying flat on wood' },
    { end: true, sand: false, start: 6, slideF: 5, key: 't3end1', label: 'On its end on wood' },
    { end: false, sand: true, start: 11, slideF: 9, key: 't3sand', label: 'Lying flat on sandpaper' },
  ];
  const log = [];
  for (const T of TESTS) {
    P.sandStrip.visible = T.sand; P.setBlock(T.end); P.setPull(-1.6, 0);
    await panelTalk(ctx, { kicker: 'Block Test', title: T.label, keys: [T.key], btn: 'Pull' });
    const r = await pullOne(ctx, T);
    log.push({ ...T, peak: r.peak });
    ctx.award(60);
  }
  const rows = log.map(x => `<tr><td>${esc(x.label)}</td><td><b>${x.peak} N</b></td></tr>`).join('');
  const calcTries = await choose(ctx, { kicker: 'Block Test · calculation', question: { who: 'cmdr', text: 'Use your results. A brick needs 8 newtons to start sliding when it lies flat. On the same floor, standing on its end, how much force does it need?' },
    top: `<table class="notebook"><tr><th>Test</th><th>Force to start moving</th></tr>${rows}</table>`, cols: false,
    opts: [{ t: '8 N, the same', ok: true }, { t: '4 N, half', why: 'Area does not change friction. Look at your first two readings.' }, { t: '16 N, double', why: 'Area does not change friction. Look at your first two readings.' }] });
  if (!calcTries) ctx.award(50);
  P.sandStrip.visible = false;
  await panelTalk(ctx, { kicker: 'Training 3 · Debrief', title: 'Area does not matter. Surface does.', keys: ['t3end'],
    extra: `<table class="notebook"><tr><th>Test</th><th>Force to start moving</th></tr>${rows}</table><p class="note"><b>Agent log:</b> force of friction is <b>independent of the area</b> of the surfaces in contact. It depends on the <b>nature</b> of the surfaces.</p>`, btn: 'Next: the Grip Run' });
}

function pullOne(ctx, T) {
  return new Promise((resolve, reject) => {
    let reading = 0, done = false, dragging = false;
    const p = ctx.showPanel(`<div class="kicker">Block Test</div><h2>${esc(T.label)}</h2>
      <p class="caption small">Drag to the <b>right</b> slowly, anywhere on the arena. Watch the spring balance. Note the reading when the block starts to move.</p>
      ${meter('sb', 'Spring balance', '0 N')}<p class="small muted" id="btState"></p>`);
    const st = (x) => { const e = document.getElementById('btState'); if (e) e.textContent = x; };
    const startX = -1.6;
    const stopDrag = onDrag({
      down: () => { dragging = true; },
      move: (e, sx) => {
        if (!dragging || done) return;
        reading = Math.max(0, Math.min(14, (e.clientX - sx) / (0.45 * innerWidth) * 14));
        const r = Math.round(reading * 2) / 2;
        P.setPull(startX, r); setMeter('sb', r / 14, `${fmt(r)} N`);
        if (r >= T.start) slip();
      },
      up: () => { dragging = false; if (!done) { reading = 0; P.setPull(startX, 0); setMeter('sb', 0, '0 N'); st('You let go before it moved. Pull a bit further.'); } },
    });
    const abortCheck = setInterval(() => { try { ctx.check(); } catch (e) { clearInterval(abortCheck); stopDrag(); reject(e); } }, 300);
    window.FA && (window.FA.debug.pull = () => slip());
    function slip() {
      if (done) return; done = true; stopDrag(); clearInterval(abortCheck);
      sfx.clunk(); nsay('It moved!');
      st(`It started moving at ${T.start} N.`);
      setMeter('sb', T.start / 14, `${T.start} N`);
      ctx.tween(0.9, (k) => { const x = startX + k * 1.2; P.setBlock(T.end, x); P.setPull(x, T.start - (T.start - T.slideF) * Math.min(1, k * 3)); }, ease.out).then(async () => {
        await ctx.wait(0.8);
        resolve({ peak: T.start });
      }).catch(reject);
    }
  });
}

// ======================= Training 4: Grip Run countdown =======================
async function gripRun(ctx) {
  ctx.setScene(A); setAll('holo', 'oil'); V.visible = true; V.userData.baseY = 6.5; V.position.set(0, 6.5, -6); V.scale.setScalar(0.8); V.userData.setPower(0.5);
  P.setHolo('GRIP RUN');
  await ctx.cam(...CAM.holo, 1.2);
  await panelTalk(ctx, { kicker: 'Training 4 of 4 · Grip Run', title: 'The oil is spreading!', keys: ['t4a', 't4b'], btn: 'Go!' });
  const total = ctx.challenge ? 90 : 120;
  const T = K.clock(ctx, { total, label: 'Oil reaches the door in', hurryKey: 't4hurry' });
  T.start();
  const oilT = setInterval(() => { if (P) P.oil.scale.setScalar(1 + 2.6 * (1 - T.left / total)); }, 150);
  let pts = 0;
  const order = shuffle(GRIP);
  try {
    for (let j = 0; j < order.length; j++) {
      const g = order[j];
      P.setHolo(g.text.length > 34 ? g.text.replace(/^(.{20,34}?) /, '$1\n') : g.text); sfx.whoosh();
      const top = () => `${T.html()}<h2>${j + 1} of ${order.length}: ${esc(g.text)}</h2>`;
      const t1 = await choose(ctx, { kicker: 'Grip Run · what is needed?', question: { who: 'cmdr', text: 'More friction, or less?' }, top, cols: false,
        opts: ['More friction', 'Less friction'].map(t => ({ t, ok: t === g.need, why: t === g.need ? '' : (g.need === 'More friction' ? 'They are slipping or skidding: they need more grip.' : 'Here we want things to slide easily.') })), onWrong: () => { T.penalty(8); sfx.thunder(); } });
      const t2 = await choose(ctx, { kicker: 'Grip Run · the fix', question: { who: 'cmdr', text: 'Which fix?' }, top,
        opts: [{ t: g.fix, ok: true }, ...g.wrong.map(w => ({ t: w, why: g.need === 'More friction' ? 'That makes it smoother. Rough surfaces give more friction.' : 'That makes it rougher. Smooth surfaces give less friction.' }))], onWrong: () => { T.penalty(8); sfx.thunder(); } });
      pts += (t1 ? 15 : 40) + (t2 ? 15 : 40); sfx.coin();
    }
  } finally { clearInterval(oilT); T.stop(); }
  const inTime = T.inTime(), bonus = inTime ? Math.ceil(T.left) * 3 : 0;
  ctx.award(pts + bonus);
  if (inTime) { A.burstAt(new THREE.Vector3(0, 2, 0), 12, 0x39ffb0); sfx.fanfare(); P.setHolo('GRIP RESTORED'); P.oil.scale.setScalar(0.4); }
  V.visible = false;
  await panelTalk(ctx, { kicker: 'Grip Run · Debrief', title: inTime ? 'Grip restored!' : 'The oil got through',
    extra: `<p class="caption">Grip Run: <b>+${pts}</b>${inTime ? `, time bonus <b>+${bonus}</b>` : ''}.</p>`,
    keys: inTime ? ['t4win', 't4end'] : ['t4late', 't4end'], btn: 'On to the questions' });
}
