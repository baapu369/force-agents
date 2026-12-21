// Shared pieces for the livelier missions (7 to 10): character lines, choice panels with retries,
// a ticking countdown, and a boss round against the mission's villain.
import { THREE } from '../engine.js';
import { sfx, say, sayLines, stop, setMusic, setMusicIntensity, CAST } from '../audio.js';
import { esc, shuffle } from '../ui.js';

// test hook for the automated play-through (no effect on play)
const dbg = (k, v) => { if (window.FA && window.FA.debug) window.FA.debug[k] = v; };

export function makeKit({ L, REACT }) {
  const name = (w) => (CAST[w] || CAST.cmdr).name;
  const lineHTML = (l) => `<div class="say ${esc(l.who)}"><span class="who">${esc(name(l.who))}</span>${esc(l.text)}</div>`;
  const lines = (...keys) => keys.map(k => (typeof k === 'string' ? L[k] : k)).filter(Boolean);
  const talk = (...keys) => sayLines(lines(...keys));
  const show = (...keys) => lines(...keys).map(lineHTML).join('');
  const speak = (key) => { const l = typeof key === 'string' ? L[key] : key; return say(l.text, { who: l.who }); };
  const last = {};
  function pick(kind) {
    const list = REACT[kind] || REACT.correct;
    let i = Math.floor(Math.random() * list.length);
    if (list.length > 1 && i === last[kind]) i = (i + 1) % list.length;
    last[kind] = i;
    return list[i];
  }

  // a panel of lines with one button; speaks the lines and waits for the tap
  async function panelTalk(ctx, { kicker, title = '', keys = [], extra = '', btn = 'Next' }) {
    const p = ctx.showPanel(`<div class="kicker">${esc(kicker)}</div>${title ? `<h2>${esc(title)}</h2>` : ''}${extra}${show(...keys)}`,
      `<button class="btn primary pulse" data-act="go">${esc(btn)}</button>`);
    talk(...keys);
    await ctx.act(p, ['go']); stop();
  }

  // choice panel; a wrong pick is disabled and a hint line is spoken. Resolves with the number of wrong tries.
  async function choose(ctx, { kicker, question, opts, top = '', intro = '', wrongKey = null, onWrong = null, onRight = null, cols = true }) {
    let tries = 0, fb = '';
    const list = shuffle(opts);
    dbg('choice', (opts.find(o => o.ok) || {}).t);
    say(question.text, { who: question.who });
    while (true) {
      const p = ctx.showPanel(`<div class="kicker">${esc(kicker)}</div>${typeof top === 'function' ? top() : top}${intro}${lineHTML(question)}
        <div class="chips ${cols ? 'col' : ''}">${list.map((o, i) => `<button class="chip" data-act="o${i}">${esc(o.t)}</button>`).join('')}</div>${fb}`);
      const a = await ctx.act(p, null);
      const o = list[Number(String(a).slice(1))];
      if (!o) continue;
      if (o.ok) { sfx.correct(); if (onRight) onRight(o, tries); return tries; }
      tries++; sfx.wrong();
      if (onWrong) onWrong(o);
      const r = o.why ? { who: 'nudge', text: o.why } : wrongKey ? L[wrongKey] : pick('retry');
      fb = `<div class="fb bad">${lineHTML(r)}</div>`;
      say(r.text, { who: r.who });
      list.splice(list.indexOf(o), 1);
    }
  }

  // a countdown that keeps running between panels. html() draws the bar; the timer updates it in place.
  function clock(ctx, { total, label, hurryKey = null, onLow = null }) {
    const T = { total, left: total, end: 0, late: false, warned: false, lastBeat: 0, timer: null };
    T.html = () => `<div class="countdown"><div class="cdlab"><span>${esc(label)}</span><b id="cdS">${Math.ceil(T.left)} s</b></div><div class="bar"><i id="cdB" class="${T.left / total < 0.35 ? 'low' : ''}" style="width:${(T.left / total) * 100}%"></i></div></div>`;
    T.start = () => {
      setMusic('tense');
      T.end = performance.now() + total * 1000;
      T.timer = setInterval(() => {
        T.left = Math.max(0, (T.end - performance.now()) / 1000);
        const k = T.left / total;
        const s = document.getElementById('cdS'), b = document.getElementById('cdB');
        if (s) s.textContent = `${Math.ceil(T.left)} s`;
        if (b) { b.style.width = (k * 100).toFixed(1) + '%'; b.classList.toggle('low', k < 0.35); }
        setMusicIntensity(1 + (1 - k) * 0.6);
        if (k < 0.35 && performance.now() - T.lastBeat > (k < 0.15 ? 550 : 900)) { T.lastBeat = performance.now(); sfx.heartbeat(); }
        if (k < 0.3 && !T.warned) { T.warned = true; if (hurryKey) speak(hurryKey); if (onLow) onLow(); }
        if (T.left <= 0) T.late = true;
      }, 200);
    };
    T.penalty = (s = 10) => { T.end -= s * 1000; };
    T.stop = () => { clearInterval(T.timer); setMusicIntensity(1); setMusic('calm'); };
    T.inTime = () => !T.late && T.left > 0;
    return T;
  }

  // Boss round: the villain asks quick questions; each right answer is a hit.
  // o: { villain, BOSS, title, hpLabel, keysStart, keysWin, keysLose, zap(target), home(), gone(), need }
  async function bossRound(ctx, run, o) {
    const V = o.villain, need = o.need || 5, hitPts = o.hitPts || 100, winPts = o.winPts || 300;
    V.visible = true;
    V.userData.showHealth(true); V.userData.setHealth(1); V.userData.setMood('grumpy'); V.scale.setScalar(o.scale0 || 1);
    if (o.setup) await o.setup();
    let p = ctx.showPanel(`<div class="kicker">Boss round</div><h2>${esc(o.title)}</h2>${show(...o.keysStart)}`, '<button class="btn primary pulse" data-act="go">Fight!</button>');
    talk(...o.keysStart);
    await ctx.act(p, ['go']); stop();
    setMusic('fast');
    const total = ctx.challenge ? 60 : 90;
    const end = performance.now() + total * 1000;
    let hits = 0, left = total, over = false, lastBeat = 0;
    const hp = () => `<div class="boss"><div class="bosslab"><span>${esc(o.hpLabel)}</span><b>${need - hits} of ${need}</b></div><div class="hp"><i style="width:${((need - hits) / need) * 100}%"></i></div>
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
    const qs = shuffle(o.BOSS);
    const who = o.who;
    const s0 = o.scale0 || 1;
    let i = 0;
    try {
      while (hits < need && !over && i < qs.length) {
        const q = qs[i++];
        const opts = q.type === 'tf' ? [{ t: 'True', v: true }, { t: 'False', v: false }] : shuffle(q.options.map((t, k) => ({ t, v: k })));
        const qwho = q.who || who;
        if (o.onQuestion) o.onQuestion(q);
        p = ctx.showPanel(`<div class="kicker">Boss round · question ${i}</div>${hp()}${lineHTML({ who: qwho, text: q.q })}
          <div class="chips ${q.type === 'tf' ? '' : 'col'}">${opts.map((x, k) => `<button class="chip" data-act="a${k}">${esc(x.t)}</button>`).join('')}</div><button hidden data-act="timeup"></button>`);
        say(q.q, { who: qwho });
        dbg('choice', q.type === 'tf' ? (q.answer ? 'True' : 'False') : q.options[q.correct]);
        const a = await ctx.act(p, null);
        if (a === 'timeup') break;
        const x = opts[Number(a.slice(1))];
        const ok = q.type === 'tf' ? x.v === q.answer : x.v === q.correct;
        p.querySelectorAll('.chip').forEach(c => (c.disabled = true));
        p.querySelector(`[data-act="${a}"]`).classList.add(ok ? 'right' : 'wrong');
        const body = p.querySelector('.pbody') || p;
        if (ok) {
          hits++; run.score += hitPts; run.onScore && run.onScore(run);
          sfx.zap();
          const at = V.getWorldPosition(new THREE.Vector3());
          await o.zap(at);
          V.userData.hit(); V.userData.setMood('hurt');
          V.userData.setHealth((need - hits) / need);
          V.scale.setScalar(s0 * (1 - hits * 0.1));
          const r = o.hitLine ? o.hitLine(hits) : pick('hit');
          body.insertAdjacentHTML('beforeend', `<div class="fb good">${lineHTML(r)}<b>Direct hit! +${hitPts} points.</b></div>`);
          await say(r.text, { who: r.who });
        } else {
          sfx.wrong(); V.userData.setMood('laugh'); V.userData.fx(true);
          const r = pick('taunt');
          const right = q.type === 'tf' ? (q.answer ? 'True' : 'False') : q.options[q.correct];
          body.insertAdjacentHTML('beforeend', `<div class="fb bad">${lineHTML(r)}<b>Answer: ${esc(right)}.</b></div>`);
          await say(r.text, { who: r.who });
          V.userData.fx(false);
        }
        V.userData.setMood('grumpy');
        await ctx.wait(0.4);
      }
    } finally { clearInterval(timer); setMusicIntensity(1); }
    const won = hits >= need;
    if (won) {
      ctx.award(winPts);
      sfx.fanfare();
      V.userData.fx(true); V.userData.setMood('hurt');
      const y0 = V.position.y;
      await ctx.tween(1.6, k => { V.scale.setScalar(s0 * (1 - need * 0.1) * (1 - k) + 0.001); V.position.y = y0 + k * 2; V.rotation.y = k * 6; });
      V.visible = false; V.userData.fx(false); V.rotation.y = 0;
    }
    V.userData.showHealth(false);
    setMusic('calm');
    const keys = won ? o.keysWin : o.keysLose;
    p = ctx.showPanel(`<div class="kicker">Boss round</div><h2>${esc(won ? o.winTitle : o.loseTitle)}</h2>
      <p class="caption">${hits} direct hit${hits === 1 ? '' : 's'}: <b>+${hits * hitPts}</b> points${won ? `, plus a <b>${winPts}</b> point victory bonus` : ''}.</p>${show(...keys)}`,
    '<button class="btn primary pulse" data-act="go">Continue</button>');
    talk(...keys);
    await ctx.act(p, ['go']); stop();
    return won;
  }

  return { name, lineHTML, lines, talk, show, speak, pick, panelTalk, choose, clock, bossRound, flair: { react: (kind) => pick(kind) } };
}

// all the text a mission's characters say, for preloading the recorded clips
export function allText(L, REACT, BOSS, CHOICES = {}) {
  const t = [...Object.values(L).map(x => x.text), ...Object.values(REACT).flat().map(x => x.text), ...BOSS.map(x => x.q)];
  for (const list of Object.values(CHOICES)) for (const o of list) if (o.why) t.push(o.why);
  return t;
}
