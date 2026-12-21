// Force Agents — 3D engine helpers (three.js, everything built in code)
import * as THREE from './lib/three.module.min.js';
export { THREE };

export const GAS = {
  nitrogen: { name: 'Nitrogen', color: 0x4f9dff, css: '#4f9dff' },
  oxygen: { name: 'Oxygen', color: 0xff4d4d, css: '#ff4d4d' },
  co2: { name: 'Carbon dioxide', color: 0xb8c0c8, css: '#b8c0c8' },
  vapour: { name: 'Water vapour', color: 0xffffff, css: '#ffffff' },
  ozone: { name: 'Ozone', color: 0xb46bff, css: '#b46bff' },
  rare: { name: 'Rare gases', color: 0xffc93c, css: '#ffc93c' },
};

const E = {
  THREE, renderer: null, camera: null, current: null, clock: new THREE.Clock(),
  tweens: [], insets: { right: 0, bottom: 0 }, labelLayer: null, envMap: null,
  ray: new THREE.Raycaster(), pointer: new THREE.Vector2(), quality: 1,
};
export default E;

let glowTex = null;
export function glowTexture() {
  if (glowTex) return glowTex;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.8)');
  r.addColorStop(0.6, 'rgba(255,255,255,.18)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  glowTex = new THREE.CanvasTexture(c); glowTex.colorSpace = THREE.SRGBColorSpace;
  return glowTex;
}

export function init(canvas) {
  const small = Math.min(innerWidth, innerHeight) < 600;
  E.quality = small ? 0.75 : 1;
  const r = new THREE.WebGLRenderer({ canvas, antialias: !small, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.5 : 2));
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  E.renderer = r;
  E.camera = new THREE.PerspectiveCamera(50, 1, 0.05, 2000);
  E.camera.userData.look = new THREE.Vector3();
  E.labelLayer = document.getElementById('labels');
  E.envMap = buildEnv(r);
  addEventListener('resize', resize); resize();
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointerup', onUp);
  r.setAnimationLoop(loop);
}

function buildEnv(renderer) {
  const s = new THREE.Scene();
  const geo = new THREE.SphereGeometry(10, 32, 16);
  const cols = [];
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) / 10;
    const top = new THREE.Color(0x9fd4ff), mid = new THREE.Color(0xf2f6ff), bot = new THREE.Color(0x6d6a66);
    const c = y > 0 ? mid.clone().lerp(top, y) : mid.clone().lerp(bot, -y);
    cols.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  s.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(6, 3), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  panel.material.color.multiplyScalar(4); panel.position.set(0, 6, -6); panel.lookAt(0, 0, 0); s.add(panel);
  const pm = new THREE.PMREMGenerator(renderer);
  const rt = pm.fromScene(s, 0.04);
  pm.dispose();
  return rt.texture;
}

export function setInsets(right, bottom) { E.insets.right = right; E.insets.bottom = bottom; resize(); }

export function resize() {
  if (!E.renderer) return;
  const w = innerWidth, h = innerHeight;
  E.renderer.setSize(w, h, false);
  const cam = E.camera;
  cam.aspect = w / h;
  const ox = E.insets.right / 2, oy = E.insets.bottom / 2;
  if (ox || oy) cam.setViewOffset(w, h, ox, oy, w, h); else cam.clearViewOffset();
  cam.updateProjectionMatrix();
  E.fit = fitFactor();
}

// How much further the camera should stand back when the visible part of the screen is small.
// The camera keeps the full-screen frustum and shifts it (setViewOffset), so a panel at the side or
// bottom crops the view. Compare the visible angle across and down with a laptop with the side panel.
export function fitFactor() {
  const W = innerWidth, H = Math.max(1, innerHeight);
  const vw = Math.max(1, W - E.insets.right), vh = Math.max(1, H - E.insets.bottom);
  const across = vw / H, down = vh / H;          // proportional to tan of the visible half-angles
  const refAcross = 1.06, refDown = 1.0;          // laptop 1280x800 with the side panel open
  const k = Math.max(refAcross / across, refDown / down);
  return Math.max(1, Math.min(2.6, Math.pow(k, 0.85)));
}

export function setScene(obj) {
  if (E.current && E.current.labels) E.current.labels.forEach(l => (l.el.style.display = 'none'));
  E.current = obj;
  if (obj.labels) obj.labels.forEach(l => (l.el.style.display = l.hidden ? 'none' : ''));
  if (obj.onEnter) obj.onEnter();
}

// ---------- tweens ----------
export const ease = {
  lin: t => t, out: t => 1 - Math.pow(1 - t, 3), inOut: t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  back: t => { const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
};
export function tween(dur, fn, e = ease.inOut) {
  return new Promise(res => { E.tweens.push({ t: 0, dur: Math.max(0.001, dur), fn, e, res }); });
}
export function wait(s) { return tween(s, () => {}, ease.lin); }
export function clearTweens() { E.tweens.forEach(t => t.res()); E.tweens = []; }

export function flyCam(pos, look, dur = 1.6) {
  const cam = E.camera;
  const k = fitFactor();
  const P = new THREE.Vector3(...pos), L = new THREE.Vector3(...look);
  const target = L.clone().add(P.clone().sub(L).multiplyScalar(k));
  const p0 = cam.position.clone(), l0 = cam.userData.look.clone();
  // only one camera move at a time: a new one replaces the old one
  if (E.camTw) { const i = E.tweens.indexOf(E.camTw); if (i >= 0) { E.tweens.splice(i, 1); E.camTw.res(); } E.camTw = null; }
  if (dur <= 0) { cam.position.copy(target); cam.userData.look.copy(L); cam.lookAt(L); return Promise.resolve(); }
  const pr = tween(dur, t => {
    cam.position.lerpVectors(p0, target, t);
    cam.userData.look.lerpVectors(l0, L, t);
    cam.lookAt(cam.userData.look);
  });
  E.camTw = E.tweens[E.tweens.length - 1];
  return pr;
}

// ---------- loop ----------
function loop() {
  const dt = Math.min(0.1, E.clock.getDelta());
  const t = E.clock.elapsedTime;
  for (let i = E.tweens.length - 1; i >= 0; i--) {
    const tw = E.tweens[i];
    tw.t += dt;
    const k = Math.min(1, tw.t / tw.dur);
    tw.fn(tw.e(k), k);
    if (k >= 1) { E.tweens.splice(i, 1); tw.res(); }
  }
  const cur = E.current;
  if (!cur) return;
  if (cur.update) cur.update(dt, t);
  E.renderer.render(cur.scene, E.camera);
  if (cur.labels) updateLabels(cur.labels);
}

const v3 = new THREE.Vector3();
function updateLabels(list) {
  const w = innerWidth, h = innerHeight;
  for (const l of list) {
    if (l.hidden) continue;
    l.obj.getWorldPosition(v3); v3.y += l.dy || 0;
    v3.project(E.camera);
    const visible = v3.z < 1 && v3.z > -1 && l.obj.visible !== false;
    if (!visible) { l.el.style.display = 'none'; continue; }
    l.el.style.display = '';
    // account for view offset: projected coords are relative to the offset view
    const x = (v3.x * 0.5 + 0.5) * w;
    const y = (-v3.y * 0.5 + 0.5) * h;
    l.el.style.left = x.toFixed(1) + 'px'; l.el.style.top = y.toFixed(1) + 'px';
  }
}

// ---------- labels ----------
export function addLabel(sceneObj, obj, text, dy = 0, cls = '') {
  const el = document.createElement('div');
  el.className = 'lbl ' + cls; el.textContent = text;
  E.labelLayer.appendChild(el);
  const l = { el, obj, dy, hidden: false };
  if (E.current !== sceneObj) el.style.display = 'none';
  (sceneObj.labels ||= []).push(l);
  l.set = s => { el.textContent = s; };
  l.show = v => { l.hidden = !v; el.style.display = v && E.current === sceneObj ? '' : 'none'; };
  return l;
}
export function removeLabels(sceneObj) {
  (sceneObj.labels || []).forEach(l => l.el.remove());
  sceneObj.labels = [];
}

// ---------- picking ----------
let down = null;
function onDown(e) { down = { x: e.clientX, y: e.clientY }; }
function onUp(e) {
  if (!down || !E.current) return;
  const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
  down = null;
  if (moved > 12) return;
  const w = innerWidth, h = innerHeight;
  // convert to normalized device coords of the offset view
  E.pointer.set((e.clientX / w) * 2 - 1, -(e.clientY / h) * 2 + 1);
  E.ray.setFromCamera(E.pointer, E.camera);
  const hits = E.ray.intersectObjects(E.current.scene.children, true);
  for (const hit of hits) {
    let o = hit.object;
    while (o) { if (o.userData.onPick) { o.userData.onPick(hit); return; } o = o.parent; }
  }
}

// ---------- materials & builders ----------
export function mat(color, o = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: o.r ?? 0.5, metalness: o.m ?? 0, envMap: E.envMap, envMapIntensity: o.env ?? 0.8, ...o.extra });
}
export function glassMat(o = {}) {
  return new THREE.MeshPhysicalMaterial({
    color: o.color ?? 0xdff4ff, roughness: 0.05, metalness: 0, transparent: true, opacity: o.opacity ?? 0.22,
    envMap: E.envMap, envMapIntensity: 1.4, clearcoat: 1, clearcoatRoughness: 0.05, side: o.side ?? THREE.DoubleSide, depthWrite: false,
  });
}
export function glow(color, size = 1, opacity = 1) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false }));
  s.scale.setScalar(size);
  return s;
}
export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
export function textPlane(text, o = {}) {
  const w = o.w ?? 512, h = o.h ?? 128;
  const tex = canvasTex(w, h, (g) => {
    if (o.bg) { g.fillStyle = o.bg; roundRect(g, 4, 4, w - 8, h - 8, 24); g.fill(); }
    g.fillStyle = o.color ?? '#ffffff';
    g.font = `${o.weight ?? 800} ${o.size ?? 64}px "Exo 2", "Nunito", sans-serif`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const lines = String(text).split('\n');
    const lh = (o.size ?? 64) * 1.1;
    lines.forEach((ln, i) => g.fillText(ln, w / 2, h / 2 + (i - (lines.length - 1) / 2) * lh));
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(o.pw ?? 2, (o.pw ?? 2) * h / w),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }));
  return m;
}
export function roundRect(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

export function skyDome(top = 0x3d8fe0, bottom = 0xcfe8ff, radius = 400) {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { top: { value: new THREE.Color(top) }, bottom: { value: new THREE.Color(bottom) } },
    vertexShader: 'varying vec3 vp; void main(){ vp = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader: 'uniform vec3 top; uniform vec3 bottom; varying vec3 vp; void main(){ float h = clamp(vp.y*0.5+0.5,0.0,1.0); gl_FragColor = vec4(mix(bottom, top, pow(h,1.4)),1.0);\n#include <colorspace_fragment>\n}',
  });
  return new THREE.Mesh(new THREE.SphereGeometry(radius, 32, 16), m);
}

export function cloudPuff(scale = 1) {
  const g = new THREE.Group();
  const m = mat(0xffffff, { r: 1, env: 0.4, extra: { emissive: 0x6688aa, emissiveIntensity: 0.25 } });
  const n = 5 + Math.floor(Math.random() * 4);
  for (let i = 0; i < n; i++) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), m);
    s.position.set((Math.random() - .5) * 4, Math.random() * 0.8, (Math.random() - .5) * 1.6);
    s.scale.setScalar(0.8 + Math.random() * 1.1);
    g.add(s);
  }
  g.scale.setScalar(scale);
  return g;
}

export function lights(scene, o = {}) {
  const hemi = new THREE.HemisphereLight(o.sky ?? 0xcfe8ff, o.ground ?? 0x5a4a3a, o.hemi ?? 0.9);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(o.sunColor ?? 0xfff2dd, o.sun ?? 2.2);
  sun.position.set(...(o.sunPos ?? [6, 12, 8]));
  sun.castShadow = true;
  const s = o.shadowSize ?? 10;
  sun.shadow.camera.left = -s; sun.shadow.camera.right = s; sun.shadow.camera.top = s; sun.shadow.camera.bottom = -s;
  sun.shadow.mapSize.set(E.quality < 1 ? 1024 : 2048, E.quality < 1 ? 1024 : 2048);
  sun.shadow.bias = -0.0005; sun.shadow.radius = 4;
  scene.add(sun);
  return { hemi, sun };
}

// ---------- the drone Breeze ----------
export function makeDrone() {
  const d = new THREE.Group();
  const white = mat(0xf4f7fb, { r: 0.25, m: 0.1, env: 1.2 });
  const dark = mat(0x22303d, { r: 0.4, m: 0.4 });
  const cyan = new THREE.MeshStandardMaterial({ color: 0x3fe0ff, emissive: 0x3fe0ff, emissiveIntensity: 2.2 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.42, 32, 20), white);
  body.scale.set(1, 0.55, 1.15); body.castShadow = true; d.add(body);
  const top = new THREE.Mesh(new THREE.SphereGeometry(0.26, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), mat(0x9fdcff, { r: 0.05, m: 0.2, env: 1.6 }));
  top.position.y = 0.12; d.add(top);
  const eye = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.28, 4, 10), cyan);
  eye.rotation.z = Math.PI / 2; eye.position.set(0, 0.0, 0.47); d.add(eye);
  d.userData.rotors = [];
  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + i * Math.PI / 2;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.05, 0.08), dark);
    arm.position.set(Math.cos(a) * 0.42, 0.04, Math.sin(a) * 0.42); arm.rotation.y = -a; arm.castShadow = true; d.add(arm);
    const hub = new THREE.Group(); hub.position.set(Math.cos(a) * 0.72, 0.1, Math.sin(a) * 0.72); d.add(hub);
    const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.12, 14), dark); hub.add(motor);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.025, 8, 28), white); ring.rotation.x = Math.PI / 2; ring.position.y = 0.04; hub.add(ring);
    const blades = new THREE.Group(); blades.position.y = 0.07; hub.add(blades);
    for (let b = 0; b < 2; b++) {
      const bl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.01, 0.05), mat(0x33475a, { r: 0.3 }));
      bl.rotation.y = b * Math.PI / 2; blades.add(bl);
    }
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.22, 24), new THREE.MeshBasicMaterial({ color: 0xbfe9ff, transparent: true, opacity: 0.12, depthWrite: false }));
    disc.rotation.x = -Math.PI / 2; disc.position.y = 0.075; hub.add(disc);
    d.userData.rotors.push(blades);
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshBasicMaterial({ color: i < 2 ? 0x4bff8a : 0xff4d4d }));
    led.position.set(Math.cos(a) * 0.95, 0.06, Math.sin(a) * 0.95); d.add(led);
  }
  for (const s of [-1, 1]) {
    const skid = new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.6, 4, 8), dark);
    skid.rotation.x = Math.PI / 2; skid.position.set(s * 0.22, -0.3, 0); d.add(skid);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.2, 6), dark);
    leg.position.set(s * 0.22, -0.2, 0); d.add(leg);
  }
  const g = glow(0x3fe0ff, 0.5, 0.6); g.position.set(0, 0, 0.5); d.add(g);
  d.userData.base = new THREE.Vector3();
  d.userData.spin = 40;
  d.userData.tick = (dt, t) => {
    for (const r of d.userData.rotors) r.rotation.y += d.userData.spin * dt;
  };
  return d;
}

// ---------- gas particle clouds ----------
export class GasCloud {
  constructor(key, { count = 80, radius = 0.8, size = 0.16, center = [0, 0, 0] } = {}) {
    this.key = key;
    const geo = new THREE.BufferGeometry();
    this.n = count;
    this.home = new Float32Array(count * 3);
    this.phase = new Float32Array(count);
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const v = new THREE.Vector3().randomDirection().multiplyScalar(Math.cbrt(Math.random()) * radius);
      this.home.set([v.x, v.y, v.z], i * 3); pos.set([v.x, v.y, v.z], i * 3); this.phase[i] = Math.random() * 6.28;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.points = new THREE.Points(geo, new THREE.PointsMaterial({
      color: GAS[key].color, size, map: glowTexture(), transparent: true, depthWrite: false,
      blending: THREE.AdditiveBlending, sizeAttenuation: true, opacity: 0.95,
    }));
    this.points.position.set(...center);
    this.mode = 'idle'; this.k = 0; this.target = new THREE.Vector3(); this.amp = 0.08;
  }
  update(dt, t) {
    const a = this.points.geometry.attributes.position;
    const local = this.points.worldToLocal(this.target.clone());
    for (let i = 0; i < this.n; i++) {
      const ph = this.phase[i];
      let x = this.home[i * 3] + Math.sin(t * 1.3 + ph) * this.amp;
      let y = this.home[i * 3 + 1] + Math.cos(t * 1.1 + ph * 1.3) * this.amp;
      let z = this.home[i * 3 + 2] + Math.sin(t * 0.9 + ph * 0.7) * this.amp;
      if (this.k > 0) {
        const kk = Math.min(1, Math.max(0, this.k * 1.6 - (ph / 6.28) * 0.6));
        x += (local.x - x) * kk; y += (local.y - y) * kk; z += (local.z - z) * kk;
      }
      a.array[i * 3] = x; a.array[i * 3 + 1] = y; a.array[i * 3 + 2] = z;
    }
    a.needsUpdate = true;
  }
  // stream all particles to a world position over dur seconds
  async streamTo(worldPos, dur = 1.2) {
    this.target.copy(worldPos);
    await tween(dur, k => { this.k = k; }, ease.inOut);
  }
  reset() { this.k = 0; }
}

export function disposeScene(scene) {
  scene.traverse(o => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) {
      const ms = Array.isArray(o.material) ? o.material : [o.material];
      ms.forEach(m => { if (m.map && m.map !== glowTex) m.map.dispose(); m.dispose(); });
    }
  });
}
