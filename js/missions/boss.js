// Calculated-shot boss battle, shared by every mission.
// The villain asks quick questions. A right answer charges one shot; the player WORKS OUT how much force
// to use from the rule on screen (too much flies over, too little falls short). Wrong answers and misses
// make the villain stronger and bigger. If the villain's power reaches 100%, the agent must retreat:
// go back to training (start the mission's training again) or abort to the Academy.
import { THREE, ease } from '../engine.js';
import { sfx, say, stop, setMusic, setMusicIntensity } from '../audio.js';
import { esc, shuffle } from '../ui.js';

const dbg = (k, v) => { if (window.FA && window.FA.debug) window.FA.debug[k] = v; };
const fmt = (x) => (Math.round(x * 100) / 100).toString();

// o: { A, V, who, name, K (kit), keys: { start, win, lose, over }, BOSS, shot(i) -> shot spec, slide: bool }
// shot spec: { d, rule (text), unit, step, max, need, metres(v), working (text), surface }
// returns 'won' | 'lost' | 'retrain' | 'abort'
export async function calcBoss(ctx, run, o) {
  const { A, V, K } = o;
  const PAD = 6;
  const need = 5, total = ctx.challenge ? 150 : 210;
  let power = o.power0 ?? 0.35, hits = 0, over = false, left = total, lastBeat = 0;
  const setPower = (p) => { power = Math.max(0, Math.min(1, p)); V.userData.setPower(power); V.scale.setScalar(1 + power * 0.6); };
  setPower(power);
  V.visible = true; V.rotation.y = 0; V.position.set(0, 1.2, PAD - 12); V.userData.baseY = 1.2;
  await ctx.cam([0, 5.5, 13.5], [0, 1.4, -3], 1.2);
  let p = ctx.showPanel(`<div class="kicker">Boss round</div><h2>${esc(o.name)}</h2>${K.show(...o.keys.start)}
    <p class="note"><b>How it works:</b> a right answer charges one shot. Work out the force from the rule on screen. Too much flies over, too little falls short. Wrong answers and misses make ${esc(o.name)} <b>stronger</b>. At 100% power you must retreat and train again.</p>`,
    '<button class="btn primary pulse" data-act="go">Fight!</button>');
  K.talk(...o.keys.start);
  await ctx.act(p, ['go']); stop();
  setMusic('fast');
  const end = performance.now() + total * 1000;
  const bars = () => `<div class="boss"><div class="bosslab"><span>${esc(o.name)}'s armour</span><b>${need - hits} of ${need}</b></div><div class="hp"><i style="width:${((need - hits) / need) * 100}%"></i></div>
    <div class="bosslab"><span>${esc(o.name)}'s power</span><b id="pwV">${Math.round(power * 100)}%</b></div><div class="hp power"><i id="pwB" style="width:${power * 100}%"></i></div>
    <div class="countdown"><div class="cdlab"><span>Time left</span><b id="cdS">${Math.ceil(left)} s</b></div><div class="bar"><i id="cdB" style="width:${(left / total) * 100}%"></i></div></div></div>`;
  const timer = setInterval(() => {
    left = Math.max(0, (end - performance.now()) / 1000);
    const k = left / total;
    const s = document.getElementById('cdS'), b = document.getElementById('cdB');
    if (s) s.textContent = `${Math.ceil(left)} s`;
    if (b) { b.style.width = (k * 100).toFixed(1) + '%'; b.classList.toggle('low', k < 0.35); }
    setMusicIntensity(1 + (1 - k) * 0.4 + power * 0.3);
    if ((k < 0.3 || power > 0.75) && performance.now() - lastBeat > 700) { lastBeat = performance.now(); sfx.heartbeat(); }
    if (left <= 0 && !over) { over = true; document.querySelector('#panel [data-act=timeup]')?.click(); }
  }, 200);
  const grow = async (amt, line) => {
    setPower(power + amt); V.userData.setMood('laugh'); sfx.thunder();
    const fb = (document.querySelector('#panel .pbody') || document.querySelector('#panel'));
    fb.insertAdjacentHTML('beforeend', `<div class="fb bad">${K.lineHTML(line)}<b>${esc(o.name)} grows stronger: ${Math.round(power * 100)}% power.</b></div>`);
    const pv = document.getElementById('pwV'), pb = document.getElementById('pwB'); if (pv) pv.textContent = Math.round(power * 100) + '%'; if (pb) pb.style.width = power * 100 + '%';
    await say(line.text, { who: line.who }); ctx.check();
    V.userData.setMood('grumpy');
  };
  let qs = shuffle(o.BOSS), qi = 0, shotN = 0, result = 'lost';
  try {
    while (hits < need && !over && power < 1) {
      if (qi >= qs.length) { qs = shuffle(o.BOSS); qi = 0; }
      const q = qs[qi++];
      const opts = q.type === 'tf' ? [{ t: 'True', v: true }, { t: 'False', v: false }] : shuffle(q.options.map((t, k) => ({ t, v: k })));
      p = ctx.showPanel(`<div class="kicker">Boss round</div>${bars()}${K.lineHTML({ who: o.who, text: q.q })}
        <div class="chips ${q.type === 'tf' ? '' : 'col'}">${opts.map((x, k) => `<button class="chip" data-act="a${k}">${esc(x.t)}</button>`).join('')}</div><button hidden data-act="timeup"></button>`);
      say(q.q, { who: o.who });
      dbg('choice', q.type === 'tf' ? (q.answer ? 'True' : 'False') : q.options[q.correct]);
      const a = await ctx.act(p, null);
      if (a === 'timeup') break;
      const x = opts[Number(a.slice(1))];
      const ok = q.type === 'tf' ? x.v === q.answer : x.v === q.correct;
      p.querySelectorAll('.chip').forEach(c => (c.disabled = true));
      p.querySelector(`[data-act="${a}"]`).classList.add(ok ? 'right' : 'wrong');
      if (!ok) {
        sfx.wrong();
        const right = q.type === 'tf' ? (q.answer ? 'True' : 'False') : q.options[q.correct];
        (p.querySelector('.pbody') || p).insertAdjacentHTML('beforeend', `<div class="fb info"><b>Answer: ${esc(right)}.</b></div>`);
        await grow(ctx.challenge ? 0.25 : 0.2, K.pick('taunt'));
        continue;
      }
      sfx.correct(); stop();
      // ---- the calculated shot ----
      const S = o.shot(shotN++);
      if (S.surface && A.setLaneSurface) A.setLaneSurface(S.surface);
      V.position.set(0, 1.2, PAD - S.d);
      await ctx.cam([0, 6, 14], [0, 1, PAD - Math.min(S.d, 14) * 0.6], 0.6);
      const res = await aim(ctx, A, V, S, o, bars, () => over);
      if (res === null) break;
      if (res.hit) {
        hits++; run.score += 100; run.onScore && run.onScore(run);
        sfx.zap(); V.userData.hit(); V.userData.setMood('hurt');
        A.burstAt(V.position.clone().setY(2), 5, 0xff7a1a);
        setPower(power - 0.08);
        const r = K.pick('hit');
        (p = document.getElementById('panel')).querySelector('.pbody').insertAdjacentHTML('beforeend', `<div class="fb good">${K.lineHTML(r)}<b>Direct hit with ${fmt(res.v)} ${esc(S.unit)}! +100 points.</b> ${esc(S.working)}</div>`);
        await say(r.text, { who: r.who }); ctx.check();
        V.userData.setMood('grumpy');
      } else {
        (p = document.getElementById('panel')).querySelector('.pbody').insertAdjacentHTML('beforeend', `<div class="fb info"><b>${res.v > S.need ? 'Too much force: it flew past.' : 'Not enough force: it fell short.'}</b> ${esc(S.working)}</div>`);
        await grow(0.1, K.pick('miss'));
      }
    }
  } finally { clearInterval(timer); setMusicIntensity(1); if (A.setLaneSurface) A.setLaneSurface('normal'); }
  A.props.bolt.visible = false;
  setMusic('calm');
  if (power >= 1) {
    result = 'over';
    V.userData.setMood('laugh'); sfx.thunder();
    p = ctx.showPanel(`<div class="kicker">Boss round</div><h2>${esc(o.name)} is too strong!</h2>${K.show(...o.keys.over)}
      <p class="caption">Your wrong answers and misses gave ${esc(o.name)} full power. Retreat, train again, and come back stronger.</p>`,
      '<button class="btn ghost" data-act="abort">Abort to the Academy</button><button class="btn primary pulse" data-act="retrain">Back to training</button>');
    K.talk(...o.keys.over);
    const a = await ctx.act(p, ['abort', 'retrain']); stop();
    V.userData.setMood('grumpy');
    return a;
  }
  const won = hits >= need;
  if (won) {
    ctx.award(300); sfx.fanfare(); V.userData.setMood('hurt');
    const y0 = V.position.y, s0 = V.scale.x;
    await ctx.tween(1.8, k => { V.scale.setScalar(Math.max(0.001, s0 * (1 - k))); V.position.y = y0 + k * 3; V.rotation.y = k * 8; });
    V.visible = false; V.rotation.y = 0;
  }
  const keys = won ? o.keys.win : o.keys.lose;
  p = ctx.showPanel(`<div class="kicker">Boss round</div><h2>${won ? `${esc(o.name)} defeated!` : `${esc(o.name)} escapes`}</h2>
    <p class="caption">${hits} direct hit${hits === 1 ? '' : 's'}: <b>+${hits * 100}</b> points${won ? ', plus a <b>300</b> point victory bonus' : ''}.</p>${K.show(...keys)}`,
  '<button class="btn primary pulse" data-act="go">Continue</button>');
  K.talk(...keys);
  await ctx.act(p, ['go']); stop();
  return won ? 'won' : 'lost';
}

// The force dial and the shot. Resolves { hit, v } or null if time ran out.
function aim(ctx, A, V, S, o, bars, isOver) {
  return new Promise((resolve, reject) => {
    let v = 0;
    const p = ctx.showPanel(`<div class="kicker">Boss round · charged shot</div>${bars()}
      <div class="rule"><b>${esc(o.name)} is ${fmt(S.d)} m away.</b> ${esc(S.rule)}</div>
      <div class="dial"><button class="btn small" data-d="-${S.step * 5}">−${fmt(S.step * 5)}</button><button class="btn small" data-d="-${S.step}">−${fmt(S.step)}</button>
        <div class="dialv"><b id="dlV">0</b> <span>${esc(S.unit)}</span></div>
        <button class="btn small" data-d="${S.step}">+${fmt(S.step)}</button><button class="btn small" data-d="${S.step * 5}">+${fmt(S.step * 5)}</button></div>
      <input type="range" id="dlR" min="0" max="${S.max}" step="${S.step}" value="0" aria-label="Force">
      <div id="hintBox"></div><button hidden data-act="timeup"></button>`,
    `${ctx.mode === 'learn' ? '<button class="btn small ghost" id="hintBtn">Hint (−20)</button>' : ''}<button class="btn primary" id="fireBtn">Fire!</button>`);
    const set = (x) => { v = Math.max(0, Math.min(S.max, Math.round(x / S.step) * S.step)); p.querySelector('#dlV').textContent = fmt(v); p.querySelector('#dlR').value = v; preview(); };
    const marker = A.props.arrow;
    const preview = () => { marker.visible = v > 0; marker.position.set(0, 0.3, 6); marker.lookAt(0, 0.3, -10); marker.userData.set(Math.max(0.3, Math.min(20, S.metres(v)) - 0.5), 0xff7a1a); };
    p.querySelectorAll('[data-d]').forEach(b => b.addEventListener('click', () => { sfx.click(); set(v + Number(b.dataset.d)); }));
    p.querySelector('#dlR').addEventListener('input', (e) => set(Number(e.target.value)));
    const hb = p.querySelector('#hintBtn');
    if (hb) hb.addEventListener('click', () => { hb.disabled = true; ctx.run.score = Math.max(0, ctx.run.score - 20); ctx.run.onScore && ctx.run.onScore(ctx.run); p.querySelector('#hintBox').innerHTML = `<div class="fb info"><b>Hint</b>${esc(S.hint)}</div>`; say(S.hint, { who: 'nudge' }); });
    let fired = false;
    const fire = () => {
      if (fired || v <= 0) { if (v <= 0) say('Set some force first!', { who: 'nudge' }); return; }
      fired = true; clearInterval(watch); removeEventListener('keydown', kd); marker.visible = false;
      p.querySelectorAll('button, input').forEach(b => (b.disabled = true));
      launch(ctx, A, V, S, o, v).then(r => resolve(r)).catch(reject);
    };
    p.querySelector('#fireBtn').addEventListener('click', fire);
    const kd = (e) => { if (fired) return; if (e.key === 'ArrowUp' || e.key === 'ArrowRight') set(v + S.step); else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') set(v - S.step); else if (e.key === 'Enter') fire(); else return; e.preventDefault(); };
    addEventListener('keydown', kd);
    window.FA && (window.FA.debug.fire = (x = S.need) => { if (fired) return; set(x); fire(); });
    const watch = setInterval(() => {
      try { ctx.check(); } catch (er) { clearInterval(watch); removeEventListener('keydown', kd); reject(er); return; }
      if (isOver() && !fired) { clearInterval(watch); removeEventListener('keydown', kd); marker.visible = false; resolve(null); }
    }, 200);
  });
}

async function launch(ctx, A, V, S, o, v) {
  const bolt = A.props.bolt;
  const R = S.metres(v), z0 = 6;
  sfx.zap(); sfx.whoosh();
  bolt.visible = true;
  const dur = 0.5 + Math.min(R, 22) * 0.06;
  const H = o.slide ? 0 : 1.5 + R * 0.18;
  await ctx.tween(dur, (k) => {
    const kk = o.slide ? 1 - Math.pow(1 - k, 2) : k; // a sliding puck slows down as friction acts
    bolt.position.set(0, (o.slide ? 0.3 : 1) + H * 4 * k * (1 - k), z0 - R * kk);
  }, ease.lin);
  const hit = Math.abs(R - S.d) <= 0.85;
  if (!hit) { A.burstAt(bolt.position.clone(), 1.6, 0x9fb0c8); sfx.puff(); }
  bolt.visible = false;
  return { hit, v };
}

// standard rule makers
export const SHOTS = {
  // Mission 1: newtons, metres per newton
  newtons(i) {
    const list = [[11, 0.5], [8, 0.5], [13, 0.5], [9, 0.25], [15, 0.5], [6, 0.25], [12, 1], [10, 0.5], [7.5, 0.5], [14, 1]];
    const [d, r] = list[i % list.length];
    const need = d / r;
    const rate = r === 1 ? '1 metre' : r === 0.5 ? 'half a metre (0.5 m)' : 'a quarter of a metre (0.25 m)';
    return { d, unit: 'N', step: 1, max: 60, need, metres: (v) => v * r,
      rule: `Each newton of force sends the bolt ${rate}.`,
      hint: `Divide the distance by the metres for each newton: ${d} ÷ ${r} = ${need} newtons.`,
      working: `${d} m ÷ ${r} m per newton = ${need} N.` };
  },
  // Mission 2: the dial is in kilogram force, the rule in newtons (1 kgf = 9.8 N)
  kgf(i) {
    const ks = [2, 1.5, 3, 2.5, 1, 3.5, 2, 3];
    const k = ks[i % ks.length], N = Math.round(k * 9.8 * 10) / 10, d = Math.round(N * 0.5 * 100) / 100;
    return { d, unit: 'kgf', step: 0.5, max: 6, need: k, metres: (v) => v * 9.8 * 0.5,
      rule: 'Each newton sends the bolt 0.5 m. But your dial is in kilogram force: 1 kgf = 9.8 N.',
      hint: `First the newtons: ${d} ÷ 0.5 = ${N} newtons. Then kilogram force: ${N} ÷ 9.8 = ${k} kgf.`,
      working: `${d} m ÷ 0.5 = ${N} N, and ${N} N ÷ 9.8 = ${k} kgf.` };
  },
  // Mission 3: a puck slides along the floor; friction decides how far each newton sends it
  friction(i) {
    const list = [['wood', 9, 0.5], ['ice', 12, 1], ['carpet', 5, 0.25], ['ice', 8, 1], ['wood', 13, 0.5], ['carpet', 4, 0.25], ['wood', 7, 0.5], ['ice', 15, 1]];
    const [surface, d, r] = list[i % list.length];
    const need = d / r;
    const why = { ice: 'Ice is smooth: very little friction', wood: 'Wood is smoother than carpet, rougher than ice', carpet: 'Carpet is rough: lots of friction' }[surface];
    return { d, surface, unit: 'N', step: 1, max: 40, need, metres: (v) => v * r,
      rule: `She is standing on ${surface}. On ${surface}, each newton slides the puck ${r} m. (${why}.)`,
      hint: `Divide the distance by the metres for each newton on ${surface}: ${d} ÷ ${r} = ${need} newtons.`,
      working: `On ${surface}: ${d} m ÷ ${r} m per newton = ${need} N.` };
  },
  // Mission 4: static friction holds the crate until the push beats it; after that each newton moves it
  start(i) {
    const list = [['sliding', 6, 10, 0.5], ['rolling', 9, 2, 1], ['sliding', 4, 10, 0.5], ['rolling', 12, 2, 1], ['sliding', 7.5, 10, 0.5], ['rolling', 6, 2, 1], ['sliding', 9, 10, 0.5], ['rolling', 14, 2, 1]];
    const [how, d, s, r] = list[i % list.length];
    const need = s + d / r;
    const rule = how === 'rolling'
      ? `Her crate is on rollers now. Rolling friction is tiny: the crate does not move until your push beats ${s} N. Every newton above ${s} N rolls it ${r} m.`
      : `Her crate is sitting flat on the floor. Static friction holds it until your push beats ${s} N. Every newton above ${s} N slides it ${r} m.`;
    return { d, surface: how === 'rolling' ? 'normal' : 'wood', unit: 'N', step: 1, max: 40, need, metres: (v) => Math.max(0, (v - s) * r),
      rule,
      hint: `First beat static friction: ${s} N. Then the distance: ${d} ÷ ${r} = ${d / r} N more. Total ${s} + ${d / r} = ${need} newtons.`,
      working: `${s} N to beat static friction, plus ${d} ÷ ${r} = ${d / r} N to move it ${d} m: ${need} N.` };
  },
  // Mission 5: air resistance takes some force away; a streamlined dart loses less
  drag(i) {
    const list = [['blunt', 7, 6], ['streamlined', 8, 1], ['blunt', 5, 6], ['streamlined', 11, 1], ['flat', 6, 10], ['streamlined', 6.5, 1], ['blunt', 9, 6], ['flat', 4, 10]];
    const [shape, d, loss] = list[i % list.length];
    const r = 0.5, need = loss + d / r;
    const name = { blunt: 'a blunt, box-shaped dart', streamlined: 'a streamlined, tear-drop dart', flat: 'a flat plate' }[shape];
    return { d, unit: 'N', step: 1, max: 40, need, metres: (v) => Math.max(0, (v - loss) * r),
      rule: `This shot fires ${name}. Air resistance takes away ${loss} N of your force. Every newton left sends it 0.5 m.`,
      hint: `Air takes ${loss} N. For ${d} m you need ${d} ÷ 0.5 = ${d / r} N left over. Total ${loss} + ${d / r} = ${need} newtons.`,
      working: `${loss} N lost to air resistance, plus ${d} ÷ 0.5 = ${d / r} N: ${need} N.` };
  },
  // Mission 6: the dial is in kilograms; gravity turns mass into weight (W = m × g), each newton sends the bolt 0.5 m
  weight(i) {
    const list = [[10, 10, 'Earth'], [4, 2, 'a tiny asteroid'], [15, 10, 'Earth'], [6, 4, 'Planet Zog'], [5, 10, 'Earth'], [9, 6, 'Planet Krell'], [8, 4, 'Planet Zog'], [12, 8, 'Planet Vex']];
    const [d, g, where] = list[i % list.length];
    const N = d / 0.5, need = N / g;
    return { d, unit: 'kg', step: 0.5, max: 10, need, metres: (v) => v * g * 0.5,
      rule: `You are on ${where}, where g = ${g} N per kg. Your dial sets the MASS of the shot. Each newton of its weight sends it 0.5 m.`,
      hint: `Newtons for the distance: ${d} ÷ 0.5 = ${N} N. Then the mass: ${N} ÷ ${g} = ${need} kg.`,
      working: `${d} m ÷ 0.5 = ${N} N, and ${N} N ÷ ${g} = ${need} kg.` };
  },
  // Mission 8: pressure in dynes/cm²; each 10 dynes/cm² sends the dart 1 m; the dial is in dynes
  dynes(i) {
    const list = [[8, 2], [6, 5], [10, 1.5], [12, 2.5], [5, 4], [9, 2], [7, 3], [14, 1]];
    const [d, a] = list[i % list.length];
    const P = d * 10, need = Math.round(P * a);
    return { d, unit: 'dynes', step: 10, max: 600, need, metres: (v) => v / a / 10,
      rule: `Desert darts: tip area ${a} cm². Every 10 dynes/cm² of pressure sends a dart 1 m. Your dial is in dynes.`,
      hint: `For ${d} m you need ${d} × 10 = ${P} dynes/cm². Force = pressure × area = ${P} × ${a} = ${need} dynes.`,
      working: `${d} m needs ${P} dynes/cm², and ${P} × ${a} cm² = ${need} dynes.` };
  },
  // Mission 7: pressure = force ÷ area; each N/cm² of pressure sends the dart 1 m
  pressure(i) {
    const list = [[8, 0.5], [12, 0.25], [5, 2], [10, 0.2], [6, 1.5], [9, 0.5], [14, 0.25], [4, 2.5]];
    const [d, a] = list[i % list.length];
    const need = Math.round(d * a * 100) / 100;
    return { d, unit: 'N', step: 0.5, max: 20, need, metres: (v) => v / a,
      rule: `This dart's tip has an area of ${a} cm². Each N/cm² of pressure sends it 1 m. Pressure = force ÷ area.`,
      hint: `You need ${d} N/cm² of pressure. Force = pressure × area = ${d} × ${a} = ${need} N.`,
      working: `${d} N/cm² × ${a} cm² = ${need} N. Check: ${need} ÷ ${a} = ${d} N/cm².` };
  },
};
