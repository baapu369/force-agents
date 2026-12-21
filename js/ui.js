// Small DOM helpers for panels, modals and toasts
import { setInsets } from './engine.js';
import { sfx } from './audio.js';

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

const panel = () => document.getElementById('panel');

// Show the side/bottom panel with body and footer HTML. Returns the panel element.
export function showPanel(body, foot = '', { tall = false } = {}) {
  const p = panel();
  p.innerHTML = `<div class="pbody">${body}</div>${foot ? `<div class="pfoot">${foot}</div>` : ''}`;
  p.classList.remove('hidden');
  p.classList.toggle('tall', tall);
  p.querySelector('.pbody').scrollTop = 0;
  syncInsets();
  return p;
}
export function hidePanel() { panel().classList.add('hidden'); syncInsets(); }
export function syncInsets() {
  const p = panel();
  if (p.classList.contains('hidden')) return setInsets(0, 0);
  const r = p.getBoundingClientRect();
  if (innerWidth > 900) setInsets(r.width + 10, 0); else setInsets(0, r.height + 8);
}
addEventListener('resize', () => requestAnimationFrame(syncInsets));
new ResizeObserver(() => syncInsets()).observe(document.getElementById('panel'));

// Wait for one of the buttons (by data-act) inside root to be clicked; resolves with its act value
export function waitAct(root = panel(), acts = null) {
  return new Promise(res => {
    const h = e => {
      const b = e.target.closest('[data-act]');
      if (!b || !root.contains(b) || b.disabled) return;
      if (acts && !acts.includes(b.dataset.act)) return;
      sfx.click();
      root.removeEventListener('click', h);
      res(b.dataset.act);
    };
    root.addEventListener('click', h);
  });
}

export function modal(html) {
  const m = document.getElementById('modal'), c = document.getElementById('modalCard');
  c.innerHTML = html; m.classList.remove('hidden');
  const f = c.querySelector('button, input'); if (f) f.focus({ preventScroll: true });
  return c;
}
export function closeModal() { document.getElementById('modal').classList.add('hidden'); }

let toastT = null;
export function toast(text, ms = 2200) {
  const t = document.getElementById('toast');
  t.textContent = text; t.classList.remove('hidden');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.add('hidden'), ms);
}

export function starsSVG(n, size = 54) {
  const star = (on) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z" fill="${on ? '#ffd23f' : 'rgba(255,255,255,.15)'}" stroke="${on ? '#ffb300' : 'rgba(255,255,255,.3)'}" stroke-width="1"/></svg>`;
  return `<div class="stars" role="img" aria-label="${n} of 3 stars">${[0, 1, 2].map(i => star(i < n)).join('')}</div>`;
}

export function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
