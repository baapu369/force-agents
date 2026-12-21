// Question engine: typed, multiple choice, true/false, select-all, ordering and sorting
import { showPanel, esc, shuffle, waitAct } from './ui.js';
import { say, sayLines, stop, sfx, settings, CAST } from './audio.js';

// ---------- answer checking ----------
export function norm(s) {
  return String(s).toLowerCase().replace(/[‘’`]/g, "'").replace(/[^a-z0-9.%' ]+/g, ' ').replace(/\s+/g, ' ').trim()
    .replace(/^(the|a|an) /, '');
}
export function lev(a, b) {
  if (a === b) return 0;
  const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[n];
}
const tol = len => (len <= 3 ? 0 : len <= 5 ? 1 : len <= 10 ? 2 : 3);
function fuzzyEq(a, b) { return lev(a, b) <= tol(b.length); }
// does phrase (1+ words) appear in the words of the input, with small slips allowed?
function hasPhrase(words, phrase) {
  const p = norm(phrase).split(' ');
  for (let i = 0; i + p.length <= words.length; i++) {
    const chunk = words.slice(i, i + p.length).join(' ');
    if (fuzzyEq(chunk, p.join(' '))) return true;
  }
  // also allow the phrase typed without spaces
  const joined = words.join('');
  return p.length > 1 && joined.includes(p.join(''));
}
export function checkTyped(q, input) {
  const t = norm(input);
  if (!t) return false;
  const words = t.split(' ');
  if (q.num !== undefined) {
    const nums = (t.match(/\d+(\.\d+)?/g) || []).map(Number);
    return nums.includes(q.num);
  }
  if (q.keywords) return q.keywords.every(group => group.some(k => hasPhrase(words, k)));
  if (q.answers) return q.answers.some(a => fuzzyEq(t, norm(a)) || hasPhrase(words, a) && words.length <= norm(a).split(' ').length + 2);
  return false;
}

// Words the kid typed that were accepted only because of a small slip, with the book's spelling.
// e.g. "nitorgen" -> "nitrogen". Plurals and other forms the question lists are not slips.
export function spellSlips(q, input) {
  const t = norm(input); if (!t) return [];
  const src = [...(q.answers || []), ...((q.keywords || []).flat()), q.clue || ''];
  const vocab = new Set();
  for (const a of src) for (const w of norm(a).split(' ')) if (w) vocab.add(w);
  const out = [], seen = new Set();
  for (const w of t.split(' ')) {
    if (w.length < 4 || /\d/.test(w) || vocab.has(w) || seen.has(w)) continue;
    let best = null, bd = 99;
    for (const v of vocab) {
      if (v.length < 4 || /\d/.test(v)) continue;
      // another form of the same word (plural, -es, -ed, -ing) is not a spelling slip
      if (w.startsWith(v) && w.length - v.length <= 3) { best = null; bd = -1; break; }
      if (v.startsWith(w) && v.length - w.length <= 3 && w.length >= 5) { best = null; bd = -1; break; }
      let d = lev(w, v);
      if (d === 2 && w.length === v.length && [...w].sort().join() === [...v].sort().join()) d = 1; // two letters swapped
      if (d > 0 && d <= tol(v.length) && d < bd) { bd = d; best = v; }
    }
    if (best) { out.push({ typed: w, right: best }); seen.add(w); }
  }
  return out;
}
export const SPELL_LINE = { who: 'nudge', text: 'Right answer! But check your spelling. The correct spelling is on the screen.' };

// ---------- scoring helpers ----------
export function newRun(mode) {
  return { mode, score: 0, streak: 0, double: false, results: [], missed: [], onScore: null };
}
function addScore(run, pts) { run.score += pts; run.onScore && run.onScore(run); }
const LIMITS = { typed: 45, mcq: 25, tf: 20, multi: 45, order: 45, sort: 60 };

// ---------- running a list of questions ----------
export async function runQuestions(list, run, { kicker = 'Question round', flair = null } = {}) {
  for (let i = 0; i < list.length; i++) {
    await askOne(list[i], run, list.length > 1 ? `${kicker} · ${i + 1} of ${list.length}` : kicker, flair);
  }
}
// a typed answer that is close but not close enough ("So close!")
function nearTyped(q, input) {
  const t = norm(input); if (!t || !q.answers) return false;
  return q.answers.some(a => { const b = norm(a); const d = lev(t, b); return d > tol(b.length) && d <= tol(b.length) + 3; });
}
const who = (w) => (CAST[w] || CAST.cmdr).name;

function header(q, run, label) {
  const tags = [];
  if (q.think) tags.push(`<span class="tag think">Think! · ${q.points || 200} points</span>`);
  else if (q.bonus) tags.push(`<span class="tag think">Hidden bonus · ${q.points || 300} points</span>`);
  else if (q.points) tags.push(`<span class="tag think">${q.points} points</span>`);
  if (q.links) tags.push(`<span class="tag kind">Links Missions ${esc(q.links)}</span>`);
  if (q.kind) tags.push(`<span class="tag kind">${esc(q.kind)}</span>`);
  if (run.double) tags.push('<span class="tag dbl">Double points</span>');
  if (q.exercise) tags.push(`<span class="tag">Exercise ${esc(q.exercise)}</span>`);
  if (q.page) tags.push(`<span class="tag">Page ${q.page}</span>`);
  return `<div class="kicker">${esc(label)}</div><div class="qmeta">${tags.join('')}</div>`;
}

function askOne(q, run, label, flair = null) {
  return new Promise(resolve => {
    const challenge = run.mode === 'challenge';
    const base = q.points || (q.bonus ? 300 : q.think ? 200 : 100), floor = Math.round(base * 0.3);
    const limit = (LIMITS[q.type] || 40) * (q.think ? 1.5 : 1);
    let tries = 0, clueN = 0, start = performance.now(), timerId = null, finished = false;
    const dbl = run.double; if (dbl) run.double = false;
    const ptsNow = () => {
      let p;
      if (challenge) {
        const left = Math.max(0, 1 - (performance.now() - start) / 1000 / limit);
        p = Math.round(floor + (base - floor) * left) - clueN * 20;
      } else p = (tries === 0 ? base : Math.round(base / 2)) - (flair ? clueN * 20 : 0);
      p = Math.max(0, p);
      return dbl ? p * 2 : p;
    };
    const opts = q.type === 'mcq' ? shuffle(q.options.map((t, i) => ({ t, i }))) : null;
    const multiOpts = q.type === 'multi' ? shuffle(q.options.map((t, i) => ({ t, i }))) : null;
    const orderItems = q.type === 'order' ? shuffle(q.items.map((t, i) => ({ t, i }))) : null;
    const sortItems = q.type === 'sort' ? shuffle(q.items.map((it, i) => ({ ...it, i }))) : null;
    let seq = [], picks = new Set(), sortSel = {};

    const body = () => {
      let h = header(q, { ...run, double: dbl }, label) + `<div class="qtext">${esc(q.q)}</div>`;
      if (challenge) h += `<div class="timer"><i id="qTimer"></i></div><div class="small muted">Worth <span class="ptsnow" id="qPts">${ptsNow()}</span> points now</div>`;
      if (q.type === 'typed') {
        h += `<div class="typed"><input id="qIn" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Type your answer" aria-label="Your answer"></div><div class="cluebox" id="qClue"></div>`;
      } else if (q.type === 'mcq') {
        h += `<div class="chips col">${opts.map(o => `<button class="chip" data-i="${o.i}">${esc(o.t)}</button>`).join('')}</div>`;
      } else if (q.type === 'tf') {
        h += `<div class="chips"><button class="chip" data-tf="true">True</button><button class="chip" data-tf="false">False</button></div>`;
      } else if (q.type === 'multi') {
        h += `<div class="small muted">Tap every right answer, then press Check.</div><div class="chips">${multiOpts.map(o => `<button class="chip" data-m="${o.i}" aria-pressed="false">${esc(o.t)}</button>`).join('')}</div>`;
      } else if (q.type === 'order') {
        h += `<div class="small muted">Tap the items in the right order.</div><div class="seq" id="qSeq">${q.items.map((_, i) => `<div class="slot">${i + 1}.</div>`).join('')}</div><div class="chips">${orderItems.map(o => `<button class="chip" data-o="${o.i}">${esc(o.t)}</button>`).join('')}</div>`;
      } else if (q.type === 'sort') {
        h += sortItems.map(it => `<div class="sortitem" data-s="${it.i}"><div class="t">${esc(it.t)}</div><div class="chips">${q.bins.map(b => `<button class="chip" data-bin="${esc(b)}">${esc(b)}</button>`).join('')}</div></div>`).join('');
      }
      h += `<div id="qFb"></div>`;
      return h;
    };
    const foot = () => {
      const b = ['<button class="btn small ghost" data-act="read">Read aloud</button>'];
      if (q.type === 'typed') b.push(`<button class="btn small ghost" data-act="clue">${flair ? 'Lifeline: letter clue (−20)' : `Letter clue${challenge ? ' (−20)' : ''}`}</button>`);
      if (flair && q.type === 'mcq' && q.options.length > 2) b.push('<button class="btn small ghost" data-act="fifty">Lifeline: remove 2 (−20)</button>');
      if (q.type === 'order') b.push('<button class="btn small ghost" data-act="undo">Undo</button>');
      if (['typed', 'multi', 'order', 'sort'].includes(q.type)) b.push('<button class="btn primary" data-act="check" id="qCheck">Check</button>');
      return b.join('');
    };
    const p = showPanel(body(), foot());
    const $ = s => p.querySelector(s);
    // feedback with a character's reaction line on top
    const fbR = (cls, r, title, text) => {
      $('#qFb').innerHTML = `<div class="fb ${cls}">${r ? `<div class="say ${esc(r.who)}"><span class="who">${esc(who(r.who))}</span>${esc(r.text)}</div>` : ''}<b>${esc(title)}</b>${esc(text || '')}</div>`;
      $('#qFb').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    };
    const fb = (cls, title, text) => { $('#qFb').innerHTML = `<div class="fb ${cls}"><b>${esc(title)}</b>${esc(text || '')}</div>`; $('#qFb').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
    if (settings.narrate) say(q.q);
    const inp = $('#qIn');
    if (inp) { setTimeout(() => inp.focus({ preventScroll: true }), 50); inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); submit(); } }); }
    if (challenge) {
      timerId = setInterval(() => {
        const left = Math.max(0, 1 - (performance.now() - start) / 1000 / limit);
        const bar = $('#qTimer'); if (bar) bar.style.width = (left * 100).toFixed(1) + '%';
        const pt = $('#qPts'); if (pt) pt.textContent = ptsNow();
      }, 200);
    }

    // ---- interaction ----
    const ac = new AbortController();
    p.addEventListener('click', e => {
      if (finished) {
        const a = e.target.closest('[data-act]');
        if (a && a.dataset.act === 'next') { sfx.click(); stop(); cleanup(); resolve(); }
        return;
      }
      const act = e.target.closest('[data-act]')?.dataset.act;
      if (act === 'read') { readAloud(); return; }
      if (act === 'clue') { giveClue(); return; }
      if (act === 'fifty') { fifty(); return; }
      if (act === 'undo') { seq.pop(); drawSeq(); return; }
      if (act === 'check') { submit(); return; }
      const c = e.target.closest('.chip'); if (!c || c.disabled) return;
      sfx.click();
      if (q.type === 'mcq') submit(Number(c.dataset.i), c);
      else if (q.type === 'tf') submit(c.dataset.tf === 'true', c);
      else if (q.type === 'multi') { const i = Number(c.dataset.m); picks.has(i) ? picks.delete(i) : picks.add(i); c.classList.toggle('on', picks.has(i)); c.setAttribute('aria-pressed', picks.has(i)); }
      else if (q.type === 'order') { const i = Number(c.dataset.o); if (!seq.includes(i)) { seq.push(i); drawSeq(); } }
      else if (q.type === 'sort') { const item = c.closest('.sortitem'); sortSel[item.dataset.s] = c.dataset.bin; item.querySelectorAll('.chip').forEach(x => x.classList.toggle('on', x === c)); }
    }, { signal: ac.signal });
    function drawSeq() {
      const slots = p.querySelectorAll('#qSeq .slot');
      slots.forEach((s, k) => { const i = seq[k]; s.textContent = `${k + 1}. ${i === undefined ? '' : q.items[i]}`; s.classList.toggle('filled', i !== undefined); });
      p.querySelectorAll('[data-o]').forEach(c => { c.disabled = seq.includes(Number(c.dataset.o)); c.style.opacity = c.disabled ? 0.35 : 1; });
    }
    function readAloud() {
      let t = q.q;
      if (q.type === 'mcq') t += ' ' + opts.map((o, k) => `Option ${k + 1}: ${o.t}.`).join(' ');
      if (q.type === 'multi') t += ' The choices are: ' + multiOpts.map(o => o.t).join(', ') + '.';
      if (q.type === 'order') t += ' The items are: ' + orderItems.map(o => o.t).join(', ') + '.';
      say(t, { force: true });
    }
    function fifty() {
      if (clueN) return;
      const wrong = shuffle([...p.querySelectorAll('[data-i]')].filter(c => Number(c.dataset.i) !== q.correct && !c.disabled)).slice(0, 2);
      if (!wrong.length) return;
      clueN = 1; sfx.whoosh();
      wrong.forEach(c => { c.disabled = true; c.style.opacity = 0.3; });
      p.querySelector('[data-act=fifty]')?.setAttribute('disabled', '');
      if (challenge) { const pt = $('#qPts'); if (pt) pt.textContent = ptsNow(); }
    }
    function giveClue() {
      const word = q.clue || (q.answers && q.answers[0]) || '';
      if (clueN >= word.replace(/ /g, '').length - 1) return;
      clueN++;
      let shown = 0;
      $('#qClue').textContent = word.split('').map(ch => (ch === ' ' ? '  ' : shown++ < clueN ? ch.toUpperCase() : '_')).join(' ');
      if (challenge) { const pt = $('#qPts'); if (pt) pt.textContent = ptsNow(); }
    }
    function correctText() {
      if (q.type === 'typed') return `Answer: ${q.clue || q.answers?.[0]}.`;
      if (q.type === 'mcq') return `Answer: ${q.options[q.correct]}.`;
      if (q.type === 'tf') return `Answer: ${q.answer ? 'True' : 'False'}.`;
      if (q.type === 'multi') return `Answer: ${q.correct.map(i => q.options[i]).join(', ')}.`;
      if (q.type === 'order') return `Right order: ${q.items.join(', then ')}.`;
      if (q.type === 'sort') return '';
      return '';
    }
    function judge(val) {
      if (q.type === 'typed') return checkTyped(q, inp.value);
      if (q.type === 'mcq') return val === q.correct;
      if (q.type === 'tf') return val === q.answer;
      if (q.type === 'multi') return picks.size === q.correct.length && q.correct.every(i => picks.has(i));
      if (q.type === 'order') return seq.length === q.items.length && seq.every((v, k) => v === k);
      if (q.type === 'sort') return q.items.every((it, i) => sortSel[i] === it.bin);
      return false;
    }
    function incomplete() {
      if (q.type === 'typed') return !norm(inp.value);
      if (q.type === 'multi') return picks.size === 0;
      if (q.type === 'order') return seq.length < q.items.length;
      if (q.type === 'sort') return Object.keys(sortSel).length < q.items.length;
      return false;
    }
    function markChips(val, chip, ok) {
      if (q.type === 'mcq') {
        if (chip) chip.classList.add(ok ? 'right' : 'wrong');
        if (ok || final) p.querySelectorAll('[data-i]').forEach(c => { if (Number(c.dataset.i) === q.correct) c.classList.add('right'); c.disabled = true; });
        else chip.disabled = true;
      }
      if (q.type === 'tf') {
        if (chip) chip.classList.add(ok ? 'right' : 'wrong');
        if (ok || final) p.querySelectorAll('[data-tf]').forEach(c => { if ((c.dataset.tf === 'true') === q.answer) c.classList.add('right'); c.disabled = true; });
        else chip.disabled = true;
      }
      if (q.type === 'multi') {
        p.querySelectorAll('[data-m]').forEach(c => {
          const i = Number(c.dataset.m), should = q.correct.includes(i), on = picks.has(i);
          c.classList.remove('right', 'wrong');
          if (on && should) c.classList.add('right'); else if (on && !should) c.classList.add('wrong'); else if (!on && should && final) c.classList.add('right');
          if (final || ok) c.disabled = true;
        });
      }
      if (q.type === 'sort') {
        p.querySelectorAll('.sortitem').forEach(it => {
          const i = Number(it.dataset.s), right = q.items[i].bin;
          it.querySelectorAll('.chip').forEach(c => {
            c.classList.remove('right', 'wrong');
            if (c.classList.contains('on')) c.classList.add(c.dataset.bin === right ? 'right' : 'wrong');
            if (final && c.dataset.bin === right) c.classList.add('right');
            if (final || ok) c.disabled = true;
          });
        });
      }
      if (q.type === 'order' && (final || ok)) p.querySelectorAll('[data-o]').forEach(c => (c.disabled = true));
      if (q.type === 'typed' && (final || ok)) inp.disabled = true;
    }
    let final = false;
    function submit(val, chip) {
      if (finished) return;
      if (val === undefined && incomplete()) { fb('info', 'Not finished yet', q.type === 'typed' ? 'Type an answer first.' : 'Finish choosing first.'); return; }
      const ok = judge(val);
      const pts = ptsNow();
      tries++;
      const canRetry = !ok && !challenge && tries === 1;
      final = !ok && !canRetry;
      markChips(val, chip, ok);
      if (ok) {
        sfx.correct();
        addScore(run, pts);
        if (tries === 1) { run.streak++; } else run.streak = 0;
        let streakMsg = '';
        const every = flair ? 3 : 5;
        const hot = tries === 1 && run.streak > 0 && run.streak % every === 0;
        if (hot) { run.double = true; streakMsg = ` ${run.streak} in a row! The next question is worth double points.`; }
        const slips = q.type === 'typed' ? spellSlips(q, inp.value) : [];
        if (flair) {
          const r = slips.length ? SPELL_LINE : flair.react(hot ? 'streak' : tries === 1 ? 'correct' : 'second', run);
          fbR('good', r, `+${pts} points.${streakMsg}`, q.explain);
          sayLines([r, { who: 'cmdr', text: q.explain }]);
        } else if (slips.length) {
          fb('good', `Correct! +${pts} points.${streakMsg}`, q.explain);
          sayLines([SPELL_LINE, { who: 'cmdr', text: q.explain }]);
        } else {
          fb('good', `Correct! +${pts} points.${streakMsg}`, q.explain);
          say(`Correct! ${q.explain}`);
        }
        if (slips.length) {
          $('#qFb').insertAdjacentHTML('afterbegin', `<div class="spell"><b>Check your spelling</b>${slips.map(x => `<div>You typed <s>${esc(x.typed)}</s>. The correct spelling is <b>${esc(x.right)}</b>.</div>`).join('')}</div>`);
          run.spelling = (run.spelling || []).concat(slips.map(x => x.right));
        }
        run.results.push({ id: q.id, correct: tries === 1, points: pts });
        if (tries > 1) run.missed.push(q.id);
        finish();
      } else if (canRetry) {
        sfx.wrong();
        run.streak = 0;
        if (flair) {
          const near = (q.type === 'typed' && nearTyped(q, inp.value)) || (q.type === 'multi' && Math.abs(picks.size - q.correct.length) + q.correct.filter(i => !picks.has(i)).length <= 1);
          const r = flair.react(near ? 'near' : 'retry', run);
          fbR('bad', r, 'Here is a hint, then try once more.', q.explain);
          sayLines([r, { who: 'cmdr', text: q.explain }]);
        } else {
          fb('bad', 'Not quite. Here is a hint, then try once more.', q.explain);
          say(`Not quite. ${q.explain} Try once more.`);
        }
        if (q.type === 'typed') { inp.select(); }
        if (q.type === 'order') { seq = []; drawSeq(); }
      } else {
        sfx.wrong();
        run.streak = 0;
        if (flair) {
          const r = flair.react('wrong', run);
          fbR('bad', r, correctText(), q.explain);
          sayLines([r, { who: 'cmdr', text: q.explain }]);
        } else {
          fb('bad', 'Not this time.', `${correctText()} ${q.explain}`);
          say(`Not this time. ${q.explain}`);
        }
        run.results.push({ id: q.id, correct: false, points: 0 });
        run.missed.push(q.id);
        finish();
      }
      run.onScore && run.onScore(run);
    }
    function finish() {
      finished = true;
      clearInterval(timerId);
      const f = p.querySelector('.pfoot');
      if (f) f.innerHTML = '<button class="btn small ghost" data-act="read">Read aloud</button><button class="btn primary pulse" data-act="next" id="qNext">Continue</button>';
      else p.insertAdjacentHTML('beforeend', '<div class="pfoot"><button class="btn primary pulse" data-act="next" id="qNext">Continue</button></div>');
      p.querySelector('[data-act=read]')?.addEventListener('click', () => say(q.explain, { force: true }));
      setTimeout(() => p.querySelector('#qNext')?.focus({ preventScroll: true }), 30);
    }
    function cleanup() { clearInterval(timerId); ac.abort(); }
  });
}

// ---------- 60-second rush round (Challenge mode) ----------
export async function runRush(pool, run, seconds = 60) {
  const p = showPanel(`<div class="kicker">Rush round</div><h2>60 seconds of quick questions</h2>
    <p>Answer as many as you can. Each right answer is worth 50 points. A wrong answer costs nothing, so be quick!</p>`,
    '<button class="btn primary pulse" data-act="go">Start the rush</button>');
  say('Rush round! Sixty seconds of quick questions. Each right answer is worth fifty points.');
  await waitAct(p, ['go']);
  stop();
  const qs = shuffle(pool);
  let i = 0, right = 0, done = false;
  const end = performance.now() + seconds * 1000;
  return new Promise(resolve => {
    const tick = setInterval(() => {
      const left = Math.max(0, end - performance.now());
      const bar = document.querySelector('#rTimer'); if (bar) bar.style.width = (left / (seconds * 1000) * 100) + '%';
      const t = document.querySelector('#rLeft'); if (t) t.textContent = Math.ceil(left / 1000);
      if (left <= 0) over();
    }, 100);
    function over(allDone = false) {
      if (done) return; done = true; clearInterval(tick);
      const pp = showPanel(`<div class="kicker">Rush round</div><h2>${allDone ? 'You answered them all!' : 'Time!'}</h2><p class="caption">You got <b>${right}</b> right in the rush round: <b>+${right * 50}</b> points.</p>`,
        '<button class="btn primary pulse" data-act="next">Continue</button>');
      say(`${allDone ? 'All done' : 'Time'}! You got ${right} right.`);
      waitAct(pp, ['next']).then(() => resolve({ right, points: right * 50 }));
    }
    function show() {
      if (done) return;
      if (i >= qs.length) { over(true); return; }
      const q = qs[i++];
      const opts = q.type === 'tf' ? [{ t: 'True', v: true }, { t: 'False', v: false }] : shuffle(q.options.map((t, k) => ({ t, v: k })));
      const pp = showPanel(`<div class="kicker">Rush round · <span id="rLeft">${seconds}</span> s left · ${right} right</div><div class="timer"><i id="rTimer"></i></div>
        <div class="qtext">${esc(q.q)}</div><div class="chips ${q.type === 'tf' ? '' : 'col'}">${opts.map((o, k) => `<button class="chip" data-k="${k}">${esc(o.t)}</button>`).join('')}</div>`);
      pp.querySelector('.pbody').addEventListener('click', e => {
        const c = e.target.closest('.chip'); if (!c || done) return;
        const o = opts[Number(c.dataset.k)];
        const ok = q.type === 'tf' ? o.v === q.answer : o.v === q.correct;
        if (ok) { right++; run.score += 50; sfx.coin(); run.onScore && run.onScore(run); c.classList.add('right'); }
        else { sfx.wrong(); c.classList.add('wrong'); }
        pp.querySelectorAll('.chip').forEach(x => (x.disabled = true));
        setTimeout(show, ok ? 350 : 700);
      }, { once: false });
    }
    show();
  });
}
