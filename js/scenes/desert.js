// Mission 8's world: a desert canyon walked from south to north (z falls), split by five gates.
// Each zone has a hint sign, a hidden lesson button, a puzzle gate and the props its riddle needs.
import { THREE, mat, glow, canvasTex, textPlane, skyDome, lights } from '../engine.js';
import { neon, COL } from './arena.js';

// Zones, south to north (z falls). Each has its own size and centre, so the path winds and widens.
export const ZONES = [
  { z0: 19, z1: -2, cx: 0, hw: 8 },      // 1 Camel Sands
  { z0: -2, z1: -34, cx: 4, hw: 11 },    // 2 Truck Stop
  { z0: -34, z1: -58, cx: 8, hw: 12 },   // 3 Tower Flats
  { z0: -58, z1: -84, cx: 2, hw: 6 },    // 4 Rope Gorge
  { z0: -84, z1: -100, cx: 2, hw: 9 },   // 5 The Vault
  { z0: -100, z1: -112, cx: 2, hw: 7 },  // Spike's pad
];
export const GATES = [-2, -34, -58, -84, -100];
export const GATE_X = [0, 8, 4, 2, 2];
export const HALF_W = 8;
// soft sand: without sand shoes you sink and cannot cross
export const SOFT = [
  { x0: 0, x1: 6, z0: -45, z1: -37 },     // zone 3: the island pond
  { x0: 4.6, x1: 9.4, z0: -93.5, z1: -86.5 }, // zone 5: the high dune
];
// zone 1's soft sand band: only a camel crosses it
export const SAND1 = { x0: -8, x1: 8, z0: 4, z1: 9.5 };
// zone 2's mud road: only a truck crosses it
export const ROAD = { x0: -7, x1: 15, z0: -24, z1: -17 };
export const PLATE = { x0: 11.9, x1: 14.1, z0: -9.1, z1: -6.9 };
export const BTN = [[6.2, 17.2], [11, -12.5], [3, -41], [2, -77], [7, -90]];
// answer pads in front of the gates that show their question on the door
export const PADS = {
  0: { q: 'CAMEL: 6000 N on 0.4 m²\nPRESSURE = ?', opts: ['1500 N/m²', '15,000 N/m²', '2400 N/m²'], right: 1 },
  1: { q: 'TRUCK 80,000 N · ROAD LIMIT 400,000 N/m²\nEACH TYRE 0.02 m² · HOW MANY TYRES?', opts: ['4 tyres', '20 tyres', '10 tyres'], right: 2 },
  3: { q: 'PUSH 30 N on an EDGE of 0.01 cm²\nPRESSURE = ?', opts: ['3000 N/cm²', '300 N/cm²', '0.3 N/cm²'], right: 0 },
};
export const padPos = (g, k) => [GATE_X[g] + (k - 1) * 3.4, GATES[g] + 3.4];

const sandTex = (base = '#e2b878', dots = 9000) => canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < dots; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '120,80,30' : '255,240,210'},${Math.random() * 0.22})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
  g.strokeStyle = 'rgba(150,100,40,.18)'; g.lineWidth = 3;
  for (let y = 20; y < h; y += 34) { g.beginPath(); g.moveTo(0, y); for (let x = 0; x < w; x += 24) g.lineTo(x, y + Math.sin(x / 50 + y) * 6); g.stroke(); }
});
function label(text, o = {}) { return textPlane(text, { size: o.size || 60, w: o.w || 1024, h: o.h || 256, pw: o.pw || 4, color: o.color || '#3a1e05', bg: o.bg || 'rgba(255,236,200,.92)' }); }

function rockMesh(s) {
  const m = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), new THREE.MeshStandardMaterial({ color: 0xa8643a, roughness: 1, flatShading: true }));
  m.castShadow = true; m.receiveShadow = true; return m;
}
function gateMesh(big = false) {
  const g = new THREE.Group();
  const stone = new THREE.MeshStandardMaterial({ color: 0xc28a55, roughness: 0.95, flatShading: true, transparent: true, opacity: 1 });
  g.userData.stone = stone;
  const w = big ? 9 : 7;
  for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(1.4, big ? 7 : 5.5, 1.6), stone); p.position.set(sx * (w / 2 + 0.7), (big ? 7 : 5.5) / 2, 0); p.castShadow = true; g.add(p); }
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(w + 2.8, 1.1, 1.8), stone); lintel.position.y = big ? 7.4 : 5.9; lintel.castShadow = true; g.add(lintel);
  for (const sx of [-1, 1]) { const wall = new THREE.Mesh(new THREE.BoxGeometry(3, 4, 1.4), stone); wall.position.set(sx * (w / 2 + 2.6), 2, 0); g.add(wall); }
  const door = new THREE.Mesh(new THREE.PlaneGeometry(w, big ? 6.8 : 5.3), new THREE.MeshBasicMaterial({ color: 0xff3ad2, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }));
  door.position.y = (big ? 6.8 : 5.3) / 2; g.add(door); g.userData.door = door;
  g.userData.w = w;
  const lock = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.12, 10, 28), neon(0xffd400, 2)); lock.position.set(0, big ? 3.4 : 2.7, 0.2); g.add(lock); g.userData.lock = lock;
  return g;
}
function buttonPillar() {
  const g = new THREE.Group();
  const p = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 1.1, 14), new THREE.MeshStandardMaterial({ color: 0x8a7a66, roughness: 0.9 })); p.position.y = 0.55; p.castShadow = true; g.add(p);
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.14, 24), neon(0x38e1ff, 2.5)); b.position.y = 1.17; g.add(b); g.userData.btn = b;
  const halo = glow(0x38e1ff, 2.2, 0.55); halo.position.y = 1.4; g.add(halo); g.userData.halo = halo;
  return g;
}

export function buildDesert() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf0b27a);
  scene.fog = new THREE.Fog(0xf0c08a, 40, 120);
  const S = { scene, labels: [], tick: null };
  scene.add(skyDome(0x4a7fd0, 0xffc98a, 300));
  const L = lights(scene, { sunPos: [10, 22, 12], shadowSize: 24, sun: 2.4, hemi: 0.85, sky: 0xffe2b8, ground: 0x8a5a2a, sunColor: 0xffe0b0 });
  scene.add(L.sun.target); S.sun = L.sun;
  // ground
  const tex = sandTex(); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(16, 36);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(140, 260), new THREE.MeshStandardMaterial({ map: tex, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.position.set(4, 0, -48); ground.receiveShadow = true; scene.add(ground); S.ground = ground;
  // canyon walls along each zone, and cross walls either side of each gate
  const rockAt = (x, z, big = 1) => { const r = rockMesh((2 + Math.random() * 1.4) * big); r.position.set(x, 0.8 + Math.random() * 2, z); r.rotation.set(Math.random() * 3, Math.random() * 3, 0); scene.add(r); return r; };
  ZONES.forEach((Z) => {
    for (let z = Z.z0; z > Z.z1 - 0.5; z -= 3) for (const sx of [-1, 1]) {
      rockAt(Z.cx + sx * (Z.hw + 2.4 + Math.random()), z);
      if (Math.random() < 0.5) { const r2 = rockMesh(1.5 + Math.random()); r2.position.set(Z.cx + sx * (Z.hw + 4.6), 4.2 + Math.random() * 2, z); scene.add(r2); }
    }
  });
  const gateRocks = []; S.gateRocks = gateRocks;
  GATES.forEach((gz, i) => {
    const a = ZONES[i], b = ZONES[i + 1];
    const lo = Math.min(a.cx - a.hw, b.cx - b.hw) - 3, hi = Math.max(a.cx + a.hw, b.cx + b.hw) + 3;
    const gw = (i === 4 ? 9 : 7) / 2 + 4.1;
    const list = [];
    for (let x = lo; x < GATE_X[i] - gw + 1; x += 2.6) list.push(rockAt(x, gz, 1.05));
    for (let x = hi; x > GATE_X[i] + gw - 1; x -= 2.6) list.push(rockAt(x, gz, 1.05));
    list.forEach(r => { r.material.transparent = true; });
    gateRocks[i] = list;
  });
  for (let x = -9; x <= 9; x += 3) { const r = rockMesh(2.4); r.position.set(x, -0.6, 22); scene.add(r); }
  // soft sand patches: darker, rippled
  const softTex = sandTex('#c9935a', 5000);
  const patch = (r, color, text) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(r.x1 - r.x0, r.z1 - r.z0), new THREE.MeshStandardMaterial({ map: softTex, roughness: 1, color }));
    m.rotation.x = -Math.PI / 2; m.position.set((r.x0 + r.x1) / 2, 0.02, (r.z0 + r.z1) / 2); m.receiveShadow = true; scene.add(m);
    if (text) { const t = label(text, { size: 70, pw: 3, w: 1024, h: 160, color: '#5a2e08', bg: 'rgba(255,220,170,.0)' }); t.rotation.x = -Math.PI / 2; t.position.set((r.x0 + r.x1) / 2, 0.04, (r.z0 + r.z1) / 2); scene.add(t); }
    return m;
  };
  S.soft = SOFT.map(r => patch(r, 0xe8c08a, 'SOFT SAND'));
  patch(SAND1, 0xd9a46a, 'DEEP SOFT SAND');
  const road = patch(ROAD, 0x6a4a2a, '');
  { const t = label('MUD ROAD · LIMIT 400,000 N/m²', { size: 64, pw: 9, w: 1600, h: 160, color: '#ffe8c0', bg: 'rgba(0,0,0,0)' }); t.rotation.x = -Math.PI / 2; t.position.set((ROAD.x0 + ROAD.x1) / 2, 0.05, (ROAD.z0 + ROAD.z1) / 2); scene.add(t); }
  road.material.color.set(0x7a5232);
  // signs (hint boards)
  S.addSign = (txt, x, z, ry = 0) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.15, 2.2, 0.15), mat(0x6a4524, { r: 0.9 })); post.position.y = 1.1; g.add(post);
    const t = label(txt, { size: 54, pw: 3, w: 1024, h: 320 }); t.position.set(0, 2.4, 0.1); g.add(t);
    return g;
  };
  // gates, some with their question written on the door, and answer pads in front
  S.gates = GATES.map((z, i) => { const g = gateMesh(i === 4); g.position.set(GATE_X[i], 0, z); scene.add(g); return g; });
  S.pads = {};
  Object.entries(PADS).forEach(([gi, P]) => {
    gi = +gi; const g = S.gates[gi];
    const q = textPlane(P.q, { size: 46, w: 1280, h: 300, pw: 6.2, color: '#fff6c8', bg: 'rgba(40,6,40,.88)' }); q.position.set(0, 4.3, 0.12); g.add(q); g.userData.q = q;
    S.pads[gi] = P.opts.map((t, k) => {
      const [x, z] = padPos(gi, k);
      const pg = new THREE.Group(); pg.position.set(x, 0, z); scene.add(pg);
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.1, 0.14, 28), neon(0x38e1ff, 0.7)); disc.position.y = 0.07; pg.add(disc);
      const tl = textPlane(t, { size: 64, w: 768, h: 180, pw: 2.6, color: '#3a1e05', bg: 'rgba(255,236,200,.95)' }); tl.position.set(0, 1.55, 0); pg.add(tl);
      pg.userData = { disc, k };
      return pg;
    });
  });
  S.setPad = (gi, k, state) => { const d = S.pads[gi][k].userData.disc; d.material.color.set(state === 'bad' ? 0xff3a3a : state === 'good' ? 0x4be3a0 : 0x38e1ff); if (d.material.emissive) d.material.emissive.set(d.material.color); };
  S.openGate = (i, k) => { const g = S.gates[i]; g.userData.door.material.opacity = 0.55 * (1 - k); g.userData.door.scale.y = Math.max(0.01, 1 - k); g.userData.door.position.y = (i === 4 ? 6.8 : 5.3) / 2 * (1 - k) + 0.01; g.userData.lock.material.color.set(k >= 1 ? 0x4be3a0 : 0xffd400); if (g.userData.q) g.userData.q.visible = k < 0.5; if (k >= 1 && S.pads[i]) S.pads[i].forEach(p => (p.visible = false)); };
  // lesson buttons
  S.buttons = BTN.map(([x, z]) => { const b = buttonPillar(); b.position.set(x, 0, z); scene.add(b); return b; });
  S.setButtonDone = (i) => { const b = S.buttons[i]; b.userData.btn.material.color.set(0x4be3a0); b.userData.btn.material.emissive && b.userData.btn.material.emissive.set(0x4be3a0); b.userData.halo.material.color.set(0x4be3a0); };

  // ---- zone 1: lesson behind the start, camel and horse to ride over deep sand, sand shoes beyond ----
  for (const [x, z] of [[4.6, 15.6], [7.6, 15.2]]) { const r = rockMesh(1.5); r.position.set(x, 0.6, z); scene.add(r); }
  const camel = makeCamel(1.2); camel.position.set(-4.5, 0, 11.8); scene.add(camel); S.camel = camel;
  const horse = makeHorse(1.25); horse.position.set(4, 0, 11.8); scene.add(horse); S.horse = horse;
  const shoes = new THREE.Group(); shoes.position.set(-6.2, 0, 3.0); scene.add(shoes); S.shoesItem = shoes;
  for (const sx of [-1, 1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.08, 1.2), new THREE.MeshStandardMaterial({ color: 0x8a5a2a, roughness: 0.8 })); b.position.set(sx * 0.45, 0.06, 0); b.castShadow = true; shoes.add(b); }
  const sg = glow(0xffd400, 2, 0.5); sg.position.y = 0.4; shoes.add(sg);
  // ---- zone 2: pressure plate and lift, two trucks by the mud road ----
  const plate = new THREE.Mesh(new THREE.BoxGeometry(PLATE.x1 - PLATE.x0, 0.12, PLATE.z1 - PLATE.z0), neon(0xffd400, 0.8)); plate.position.set((PLATE.x0 + PLATE.x1) / 2, 0.06, (PLATE.z0 + PLATE.z1) / 2); scene.add(plate); S.plate = plate;
  const liftPost = new THREE.Mesh(new THREE.BoxGeometry(0.3, 5, 0.3), mat(0x4a5164, { m: 0.6 })); liftPost.position.set(12.1, 2.5, -12.5); scene.add(liftPost);
  const lift = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.2, 1.6), mat(0x8a93a3, { m: 0.7, r: 0.4 })); scene.add(lift); S.lift = lift;
  S.setLift = (k) => { const y = 4.2 * (1 - k); lift.position.set(BTN[1][0], y, BTN[1][1]); S.buttons[1].position.y = y + 0.1; };
  S.setLift(0);
  const mkLoaded = (broad, x) => { const t = makeTruck(broad); t.position.set(x, 0, -13); t.rotation.y = Math.PI / 2; scene.add(t); const c = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.2, 2.2), new THREE.MeshStandardMaterial({ color: 0xffb21a, roughness: 0.6 })); c.position.set(0.3, 1.05, 0); c.rotation.y = Math.PI / 2; t.add(c); return t; };
  S.trucks = [mkLoaded(false, 0), mkLoaded(true, 7)];
  // ---- zone 3: island in a pond, two towers on soft clay ----
  const island = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1, 0.2, 20), new THREE.MeshStandardMaterial({ color: 0xd9a86a, roughness: 1 })); island.position.set(3, 0.1, -41); scene.add(island);
  const clay = patch({ x0: 9, x1: 19, z0: -55, z1: -46 }, 0xb98a5a, 'SOFT CLAY');
  clay.position.y = 0.015;
  S.towers = [makeTower(false), makeTower(true)];
  S.towers[0].position.set(11.5, 0, -51.5); S.towers[1].position.set(16.5, 0, -51.5);
  S.towers.forEach(t => scene.add(t));
  S.towerDoors = S.towers.map((t, i) => { const fz = t.position.z + (i ? 1.75 : 0.85); const dz = 0.85; const d = new THREE.Mesh(new THREE.BoxGeometry(1, 1.6, 0.1), neon(0xffd400, 0.8)); d.position.set(0, 1.6, dz); t.add(d); const tl = textPlane(i ? 'Tower B\nOffices for sale' : 'Tower A\nOffices for sale', { size: 50, w: 768, h: 220, pw: 2.4, color: '#3a1e05', bg: 'rgba(255,236,200,.95)' }); tl.position.set(t.position.x, 3.0, fz + 0.4); scene.add(tl); return d; });
  // ---- zone 4: knife, grindstone, rope ring ----
  const knife = makeKnife(); knife.scale.setScalar(1.6); knife.position.set(-1.8, 0.2, -64); knife.rotation.set(0, 0.6, Math.PI / 2); scene.add(knife); S.knifeItem = knife;
  const kg = glow(0xffd400, 2.8, 0.7); kg.position.copy(knife.position).setY(0.4); scene.add(kg); S.knifeGlow = kg;
  const grind = new THREE.Group(); grind.position.set(6.4, 0, -68); scene.add(grind); S.grind = grind;
  const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.25, 24), new THREE.MeshStandardMaterial({ color: 0x8a8a8a, roughness: 0.9 })); wheel.rotation.z = Math.PI / 2; wheel.position.y = 1.0; grind.add(wheel); S.grindWheel = wheel;
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.7, 1.4), mat(0x6a4524, { r: 0.9 })); frame.position.y = 0.35; grind.add(frame);
  const rope = new THREE.Group(); rope.position.set(BTN[3][0], 0, BTN[3][1]); scene.add(rope); S.rope = rope;
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.2, 8), mat(0x6a4524)); p.position.set(Math.cos(a) * 1.6, 0.6, Math.sin(a) * 1.6); rope.add(p); }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.06, 6, 40), new THREE.MeshStandardMaterial({ color: 0xd9b26a, roughness: 0.9 })); ring.rotation.x = Math.PI / 2; ring.position.y = 0.95; rope.add(ring);
  const ring2 = ring.clone(); ring2.position.y = 0.5; rope.add(ring2);
  // ---- zone 5: the dune ----
  const dune = new THREE.Mesh(new THREE.SphereGeometry(3, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ map: softTex, roughness: 1, color: 0xe8c08a })); dune.scale.set(0.85, 0.35, 1.2); dune.position.set(BTN[4][0], 0, BTN[4][1]); dune.receiveShadow = true; scene.add(dune);
  S.buttons[4].position.y = 0.95;
  // Spike's getaway pad beyond the last gate
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(2, 2.2, 0.3, 32), neon(0xff3ad2, 1)); pad.position.set(2, 0.15, -106); scene.add(pad);

  S.update = (dt, t) => {
    if (S.tick) S.tick(dt, t);
    if (S.extraTick) S.extraTick(dt, t);
    S.buttons.forEach((b, i) => { b.userData.halo.material.opacity = 0.35 + Math.sin(t * 3 + i) * 0.2; });
    S.gates.forEach(g => { g.userData.lock.rotation.z += dt * 0.8; });
    shoes.rotation.y += dt; S.grindWheel.rotation.x += dt * (S.grinding ? 25 : 0.5);
  };
  return S;
}

// ------------- models, also used by the lesson stages -------------
export function makeCamel(s = 1, sinkFeet = false) {
  const g = new THREE.Group();
  const fur = new THREE.MeshStandardMaterial({ color: 0xc8935a, roughness: 0.9 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.8, 0.7), fur); body.position.y = 1.6; g.add(body);
  const hump = new THREE.Mesh(new THREE.SphereGeometry(0.45, 14, 10), fur); hump.position.set(0, 2.05, 0); hump.scale.y = 0.8; g.add(hump);
  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.9, 0.25), fur); neck.position.set(0.85, 2.1, 0); neck.rotation.z = -0.5; g.add(neck);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.28, 0.28), fur); head.position.set(1.2, 2.55, 0); g.add(head);
  g.userData.legs = [];
  for (const x of [-0.6, 0.6]) for (const z of [-0.22, 0.22]) {
    const leg = new THREE.Group(); leg.position.set(x, 0, z); g.add(leg); g.userData.legs.push(leg);
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 1.25, 8), fur); l.position.y = 0.72; leg.add(l);
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.1, 16), new THREE.MeshStandardMaterial({ color: 0x8a5a30, roughness: 0.9 })); foot.position.y = 0.05; leg.add(foot);
  }
  g.scale.setScalar(s);
  return g;
}
export function makeHorse(s = 1) {
  const g = new THREE.Group();
  const coat = new THREE.MeshStandardMaterial({ color: 0x5a3420, roughness: 0.7 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.65, 0.55), coat); body.position.y = 1.5; g.add(body);
  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.8, 0.3), coat); neck.position.set(0.8, 2.0, 0); neck.rotation.z = -0.6; g.add(neck);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.25, 0.25), coat); head.position.set(1.15, 2.35, 0); head.rotation.z = -0.4; g.add(head);
  g.userData.legs = [];
  for (const x of [-0.55, 0.55]) for (const z of [-0.18, 0.18]) {
    const leg = new THREE.Group(); leg.position.set(x, 0, z); g.add(leg); g.userData.legs.push(leg);
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 1.2, 8), coat); l.position.y = 0.65; leg.add(l);
    const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.08, 10), new THREE.MeshStandardMaterial({ color: 0x1a1a1a })); hoof.position.y = 0.04; leg.add(hoof);
  }
  g.scale.setScalar(s);
  return g;
}
export function makeTruck(broad = false, burst = false) {
  const g = new THREE.Group();
  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 1.6), mat(broad ? 0x1f8fff : 0xb33a3a, { m: 0.4, r: 0.4 })); cab.position.set(1.6, 1.1, 0); g.add(cab);
  const bed = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.3, 1.6), mat(0x3a3f4a, { m: 0.5 })); bed.position.set(-0.3, 0.75, 0); g.add(bed); g.userData.bed = bed;
  const tyreM = new THREE.MeshStandardMaterial({ color: 0x16181d, roughness: 0.8 });
  g.userData.tyres = [];
  const xs = broad ? [-1.2, -0.6, 1.6] : [-1.0, 1.6];
  for (const x of xs) for (const sz of [-1, 1]) {
    const tw = broad ? 0.42 : 0.16;
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, tw, 18), tyreM); t.rotation.x = Math.PI / 2; t.position.set(x, 0.4, sz * (0.8 + tw / 2)); g.add(t); g.userData.tyres.push(t);
    if (burst) { t.scale.set(1, 1, 0.45); t.position.y = 0.2; }
  }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}
export function makeTower(wide = false) {
  const g = new THREE.Group();
  const stone = new THREE.MeshStandardMaterial({ color: 0xd9c2a0, roughness: 0.9 });
  if (wide) { const base = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.5, 3.4), stone); base.position.y = 0.25; g.add(base); }
  else for (const x of [-0.5, 0.5]) for (const z of [-0.5, 0.5]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.8, 8), stone); l.position.set(x, 0.4, z); g.add(l); }
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.6, 5, 1.6), stone); body.position.y = 3.3; g.add(body); g.userData.body = body;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.3, 1.2, 4), mat(0xb4532a, { r: 0.8 })); roof.position.y = 6.4; roof.rotation.y = Math.PI / 4; g.add(roof);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}
export function makeKnife(sharp = false) {
  const g = new THREE.Group();
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.5, 0.1), mat(0x3a2210, { r: 0.8 })); handle.position.y = -0.25; g.add(handle);
  const shape = new THREE.Shape(); shape.moveTo(-0.11, 0); shape.lineTo(0.11, 0); shape.lineTo(0.11, 0.7); shape.lineTo(-0.11, 0.85); shape.closePath();
  const blade = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.04, bevelEnabled: true, bevelThickness: sharp ? 0.002 : 0.03, bevelSize: sharp ? 0.002 : 0.03, bevelSegments: 1 }), mat(0xd9dde4, { m: 0.95, r: sharp ? 0.1 : 0.5 }));
  blade.position.z = -0.02; g.add(blade);
  return g;
}
export function makeAgent() {
  const g = new THREE.Group();
  const suit = mat(0xff8a2a, { r: 0.45, m: 0.2 });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.6, 6, 14), suit); body.position.y = 0.85; body.castShadow = true; g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 18, 12), mat(0xf2f4f7, { m: 0.3, r: 0.3 })); head.position.y = 1.6; head.castShadow = true; g.add(head);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.1, 0.08), neon(COL.CYAN, 2.4)); visor.position.set(0, 1.62, -0.25); g.add(visor);
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.45, 0.2), mat(0x2d3850, { m: 0.5 })); pack.position.set(0, 0.95, 0.3); g.add(pack);
  g.userData.feet = [];
  for (const sx of [-1, 1]) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.12, 0.32), mat(0x22303d)); f.position.set(sx * 0.15, 0.06, -0.04); g.add(f); g.userData.feet.push(f); }
  const boards = new THREE.Group(); g.add(boards); g.userData.boards = boards;
  for (const sx of [-1, 1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.05, 0.9), new THREE.MeshStandardMaterial({ color: 0x8a5a2a, roughness: 0.8 })); b.position.set(sx * 0.27, 0.02, -0.04); boards.add(b); }
  boards.visible = false;
  // the knife the agent carries, held out in the right hand: dull and grey when blunt, bright with a glint when sharp
  const hand = new THREE.Group(); hand.position.set(0.52, 0.85, 0); hand.rotation.set(-0.35, 0, -0.95); g.add(hand);
  const kb = makeKnife(false); kb.scale.setScalar(1.15); hand.add(kb);
  const ks = makeKnife(true); ks.scale.setScalar(1.15); hand.add(ks);
  kb.traverse(o => { if (o.material && o.material.metalness > 0.9) { o.material = o.material.clone(); o.material.color.set(0x7d7f84); o.material.roughness = 0.8; } });
  const glint = glow(0xffffff, 0.9, 0.9); glint.position.set(0, 0.7, 0); ks.add(glint); ks.userData.glint = glint;
  kb.visible = ks.visible = false;
  g.userData.setKnife = (kind) => { kb.visible = kind === 'blunt'; ks.visible = kind === 'sharp'; };
  g.userData.knifeTick = (t) => { if (ks.visible) glint.material.opacity = 0.5 + 0.5 * Math.abs(Math.sin(t * 3)); };
  return g;
}
