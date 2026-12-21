// Shared helpers for hands-on activities: drags on the 3D view, hold buttons, meters, a number dial.
import E, { THREE } from '../engine.js';
import { esc } from '../ui.js';
import { sfx } from '../audio.js';

const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
export const GROUND = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
export function hitPlane(x, y, plane = GROUND) {
  ndc.set((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, E.camera);
  const out = new THREE.Vector3();
  return ray.ray.intersectPlane(plane, out) ? out : null;
}
export function onDrag({ down, move, up }) {
  const el = document.getElementById('view');
  let id = null, sx = 0, sy = 0;
  const d = (e) => { if (id !== null) return; id = e.pointerId; sx = e.clientX; sy = e.clientY; try { el.setPointerCapture(id); } catch (x) { /* ignore */ } if (down) down(e, sx, sy); };
  const m = (e) => { if (e.pointerId !== id) return; if (move) move(e, sx, sy); };
  const u = (e) => { if (e.pointerId !== id) return; id = null; if (up) up(e, sx, sy); };
  el.addEventListener('pointerdown', d); el.addEventListener('pointermove', m); el.addEventListener('pointerup', u); el.addEventListener('pointercancel', u);
  return () => { el.removeEventListener('pointerdown', d); el.removeEventListener('pointermove', m); el.removeEventListener('pointerup', u); el.removeEventListener('pointercancel', u); };
}
export function holdButton(btn, onChange) {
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
export const meter = (id, label, val = '') => `<div class="meter"><div class="lab"><span>${esc(label)}</span><b id="${id}V">${val}</b></div><div class="bar"><i id="${id}B"></i></div></div>`;
export function setMeter(id, k, text, color) {
  const b = document.getElementById(id + 'B'), v = document.getElementById(id + 'V');
  if (b) { b.style.width = Math.max(0, Math.min(1, k)) * 100 + '%'; if (color) b.style.background = color; }
  if (v && text !== undefined) v.textContent = text;
}
export const scoreLine = (pts, text) => `<div class="fb ${pts > 0 ? 'good' : 'bad'}"><b>${pts > 0 ? `+${pts} points. ` : ''}${esc(text)}</b></div>`;
export const fmt = (x) => (Math.round(x * 100) / 100).toString();
// a number dial: −5 −1 value +1 +5 and a slider
export const dialHTML = (unit, step, max) => `<div class="dial"><button class="btn small" data-d="-${step * 5}">−${fmt(step * 5)}</button><button class="btn small" data-d="-${step}">−${fmt(step)}</button>
  <div class="dialv"><b id="dlV">0</b> <span>${esc(unit)}</span></div><button class="btn small" data-d="${step}">+${fmt(step)}</button><button class="btn small" data-d="${step * 5}">+${fmt(step * 5)}</button></div>
  <input type="range" id="dlR" min="0" max="${max}" step="${step}" value="0" aria-label="Value">`;
export function bindDial(p, step, max, onChange) {
  let v = 0;
  const set = (x) => { v = Math.max(0, Math.min(max, Math.round(x / step) * step)); p.querySelector('#dlV').textContent = fmt(v); p.querySelector('#dlR').value = v; if (onChange) onChange(v); };
  p.querySelectorAll('[data-d]').forEach(b => b.addEventListener('click', () => { sfx.click(); set(v + Number(b.dataset.d)); }));
  p.querySelector('#dlR').addEventListener('input', (e) => set(Number(e.target.value)));
  return { get: () => v, set };
}
// wait for a function to become true, checked every animation frame
export async function until(ctx, fn) { while (!fn()) { await new Promise(r => requestAnimationFrame(() => r())); ctx.check(); } }
