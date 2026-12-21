// The Force Academy training arena: a night-time dome with a glowing floor, built entirely in code.
// Holds every prop that Mission 1 uses; the mission shows and hides them.
import E, { THREE, mat, glassMat, glow, canvasTex, roundRect, textPlane, lights } from '../engine.js';

const ORANGE = 0xff7a1a, CYAN = 0x38e1ff, ICE = 0x9fe8ff, GOLD = 0xffc93c;
export const COL = { ORANGE, CYAN, ICE, GOLD };

export function neon(color, intensity = 2.2) {
  return new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: intensity, roughness: 0.4 });
}

// a ball with a two-colour pattern so you can see it roll
export function makeBall(r = 0.35, c1 = 0xffffff, c2 = ORANGE) {
  const tex = canvasTex(256, 128, (g, w, h) => {
    g.fillStyle = '#' + new THREE.Color(c1).getHexString(); g.fillRect(0, 0, w, h);
    g.fillStyle = '#' + new THREE.Color(c2).getHexString();
    for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(20 + i * 44, i % 2 ? 40 : 88, 18, 0, Math.PI * 2); g.fill(); }
    g.fillRect(0, h / 2 - 5, w, 10);
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 20), mat(0xffffff, { r: 0.35, extra: { map: tex } }));
  m.castShadow = true;
  m.userData.r = r;
  return m;
}

// an arrow made of a shaft and a head, pointing along +z of its group; set length and colour
export function makeArrow(color = CYAN) {
  const g = new THREE.Group();
  const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9, depthTest: false });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1, 10), m);
  shaft.rotation.x = Math.PI / 2; g.add(shaft);
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.5, 14), m);
  head.rotation.x = Math.PI / 2; g.add(head);
  g.renderOrder = 10; shaft.renderOrder = 10; head.renderOrder = 10;
  g.userData.set = (len, col) => {
    len = Math.max(0.3, len);
    shaft.scale.y = len; shaft.position.z = len / 2;
    head.position.z = len + 0.2;
    if (col !== undefined) m.color.set(col);
  };
  g.userData.set(1);
  g.visible = false;
  return g;
}

// floor rings for the launch lane: gold centre, then two rings
function makeTarget(color = ORANGE) {
  const g = new THREE.Group();
  const add = (r0, r1, c, o) => {
    const m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 48), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide }));
    m.rotation.x = -Math.PI / 2; m.position.y = 0.02; g.add(m); return m;
  };
  add(0, 0.5, GOLD, 0.85); add(0.5, 1.1, color, 0.55); add(1.1, 1.8, CYAN, 0.35);
  add(1.75, 1.82, 0xffffff, 0.8); add(1.07, 1.13, 0xffffff, 0.6);
  const beam = glow(GOLD, 1.6, 0.5); beam.position.y = 0.3; g.add(beam);
  return g;
}

// a helix spring along +x, length 1 (scale.x stretches it like a real spring)
function makeSpring(turns = 9, radius = 0.22, wire = 0.035) {
  class Helix extends THREE.Curve {
    getPoint(t, target = new THREE.Vector3()) {
      const a = t * turns * Math.PI * 2;
      return target.set(t, Math.sin(a) * radius, Math.cos(a) * radius);
    }
  }
  const geo = new THREE.TubeGeometry(new Helix(), turns * 24, wire, 8, false);
  const m = new THREE.Mesh(geo, mat(0xcfd8e2, { r: 0.2, m: 0.9, env: 1.4 }));
  m.castShadow = true;
  return m;
}

// a plastic bottle; setSqueeze(0..1) presses it from the sides, crush() leaves it crumpled
function makeBottle() {
  const pts = [];
  const prof = [[0, 0], [0.32, 0], [0.36, 0.05], [0.36, 0.9], [0.3, 1.1], [0.14, 1.3], [0.12, 1.45], [0.13, 1.5], [0.13, 1.56], [0, 1.56]];
  for (const [x, y] of prof) pts.push(new THREE.Vector2(x, y));
  const g = new THREE.Group();
  const bodyM = new THREE.MeshPhysicalMaterial({ color: 0x9fdcff, roughness: 0.1, transmission: 0.6, transparent: true, opacity: 0.55, envMap: E.envMap, envMapIntensity: 1.3, clearcoat: 1, side: THREE.DoubleSide });
  const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 32), bodyM);
  body.castShadow = true; g.add(body);
  const water = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.6, 24), new THREE.MeshStandardMaterial({ color: 0x2f8fff, transparent: true, opacity: 0.55 }));
  water.position.y = 0.33; g.add(water);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.14, 20), mat(0x2266ff, { r: 0.4 }));
  cap.position.y = 1.6; g.add(cap);
  const label = new THREE.Mesh(new THREE.CylinderGeometry(0.365, 0.365, 0.3, 32, 1, true), mat(ORANGE, { r: 0.5, extra: { side: THREE.DoubleSide } }));
  label.position.y = 0.55; g.add(label);
  const squash = new THREE.Group(); // the parts that get pressed
  squash.add(body, water, label); g.add(squash);
  g.userData.crushed = false;
  g.userData.setSqueeze = (k) => {
    if (g.userData.crushed) return;
    squash.scale.set(1 - 0.62 * k, 1 + 0.06 * k, 1 + 0.18 * k);
    bodyM.color.setHSL(0.55, 0.7, 0.8 - 0.1 * k);
  };
  g.userData.crush = () => {
    g.userData.crushed = true;
    squash.scale.set(0.3, 0.82, 1.3);
    squash.rotation.z = 0.12;
    bodyM.color.set(0xc8d4dc);
  };
  g.userData.reset = () => { g.userData.crushed = false; squash.rotation.z = 0; g.userData.setSqueeze(0); };
  return g;
}

// Baron Still: a floating armoured figure with an icy visor and a frost cape
export function makeBaron() {
  const g = new THREE.Group();
  const armour = mat(0x2a3442, { r: 0.25, m: 0.85, env: 1.4 });
  const trim = mat(0xb8c6d4, { r: 0.2, m: 0.9 });
  const ice = neon(ICE, 2.6);
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.62, 0.9, 6, 18), armour);
  torso.position.y = 1.3; torso.castShadow = true; g.add(torso);
  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.07, 8, 32), trim); belt.rotation.x = Math.PI / 2; belt.position.y = 1.0; g.add(belt);
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.2), ice); core.position.set(0, 1.55, 0.6); g.add(core);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.48, 28, 18), armour); head.position.y = 2.55; head.castShadow = true; g.add(head);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.1, 0.2), ice); visor.position.set(0, 2.6, 0.4); g.add(visor);
  const brow = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.08, 0.2), trim); brow.position.set(0, 2.75, 0.36); brow.rotation.z = 0; g.add(brow);
  // crown of ice spikes
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const sp = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.38 + (i % 2) * 0.2, 6), ice);
    sp.position.set(Math.sin(a) * 0.32, 3.02, Math.cos(a) * 0.32); g.add(sp);
  }
  for (const sx of [-1, 1]) {
    const pad = new THREE.Mesh(new THREE.SphereGeometry(0.34, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), trim);
    pad.position.set(sx * 0.78, 1.95, 0); pad.rotation.z = -sx * 0.4; g.add(pad);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.75, 4, 10), armour);
    arm.position.set(sx * 0.9, 1.35, 0.1); arm.rotation.z = sx * 0.25; g.add(arm);
    const fist = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), trim); fist.position.set(sx * 1.0, 0.85, 0.15); g.add(fist);
  }
  const cape = new THREE.Mesh(new THREE.ConeGeometry(1.05, 2.4, 24, 1, true, Math.PI * 0.15, Math.PI * 1.7),
    new THREE.MeshStandardMaterial({ color: 0x5fb6e6, emissive: 0x15405e, transparent: true, opacity: 0.7, side: THREE.DoubleSide, roughness: 0.3 }));
  cape.position.set(0, 1.25, -0.12); cape.rotation.y = Math.PI; g.add(cape);
  const aura = glow(ICE, 5, 0.35); aura.position.y = 1.6; g.add(aura);
  const shield = new THREE.Mesh(new THREE.SphereGeometry(1.9, 32, 20), new THREE.MeshBasicMaterial({ color: ICE, transparent: true, opacity: 0.12, depthWrite: false, blending: THREE.AdditiveBlending }));
  shield.position.y = 1.7; g.add(shield);
  g.userData.shield = shield;
  let flash = 0, mood = 'grumpy', power = 0.3;
  g.userData.hit = () => { flash = 1; };
  g.userData.setPower = (k) => { power = k; };
  g.userData.setMood = (m) => { mood = m; };
  g.userData.tick = (dt, t) => {
    head.rotation.y = Math.sin(t * 0.7) * 0.25;
    cape.rotation.z = Math.sin(t * 1.3) * 0.05;
    core.rotation.y += dt * 2;
    flash = Math.max(0, flash - dt * 2.5);
    ice.emissiveIntensity = 2 + power * 3 + flash * 6 + (mood === 'laugh' ? Math.sin(t * 20) * 1.2 : 0);
    shield.material.opacity = 0.06 + power * 0.18 + flash * 0.4;
    aura.scale.setScalar(3.5 + power * 4);
    brow.rotation.z = mood === 'hurt' ? 0.25 : 0;
  };
  return g;
}

export function buildArena() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x070d1c);
  scene.fog = new THREE.Fog(0x070d1c, 40, 120);
  const S = { scene, labels: [], props: {}, tick: null };
  const L = lights(scene, { sunPos: [8, 20, 10], shadowSize: 22, sun: 1.7, hemi: 0.75, sky: 0x9fc4ff, ground: 0x221a33 });
  const spot = new THREE.PointLight(ORANGE, 30, 40, 2); spot.position.set(0, 9, 0); scene.add(spot);

  // stars
  const sg = new THREE.BufferGeometry(); const sp = [];
  for (let i = 0; i < 700; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(150); if (v.y < 5) v.y = Math.abs(v.y) + 5; sp.push(v.x, v.y, v.z); }
  sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 0.6, sizeAttenuation: true })));

  // floor with a glowing grid and a central emblem
  const floorTex = canvasTex(2048, 2048, (g, w, h) => {
    g.fillStyle = '#121a2c'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(56,225,255,.16)'; g.lineWidth = 3;
    for (let i = 0; i <= 48; i++) { const p = (i / 48) * w; g.beginPath(); g.moveTo(p, 0); g.lineTo(p, h); g.stroke(); g.beginPath(); g.moveTo(0, p); g.lineTo(w, p); g.stroke(); }
    g.strokeStyle = 'rgba(255,122,26,.5)'; g.lineWidth = 10;
    g.beginPath(); g.arc(w / 2, h / 2, 230, 0, Math.PI * 2); g.stroke();
    g.lineWidth = 4; g.beginPath(); g.arc(w / 2, h / 2, 270, 0, Math.PI * 2); g.stroke();
    g.fillStyle = 'rgba(255,122,26,.35)'; g.font = '800 150px "Exo 2", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('F', w / 2, h / 2);
  });
  floorTex.wrapS = floorTex.wrapT = THREE.ClampToEdgeWrapping;
  const floor = new THREE.Mesh(new THREE.CircleGeometry(24, 96), mat(0xffffff, { r: 0.55, m: 0.3, extra: { map: floorTex } }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  // arena wall with light strips
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(24.5, 24.5, 3, 96, 1, true), mat(0x1b2338, { r: 0.6, m: 0.4, extra: { side: THREE.BackSide } }));
  wall.position.y = 1.5; scene.add(wall);
  for (const y of [0.4, 2.8]) {
    const strip = new THREE.Mesh(new THREE.TorusGeometry(24.3, 0.06, 6, 128), neon(y < 1 ? CYAN : ORANGE, 2));
    strip.rotation.x = Math.PI / 2; strip.position.y = y; scene.add(strip);
  }
  // light towers
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.2;
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.4, 9, 10), mat(0x2a3346, { m: 0.6, r: 0.4 }));
    t.position.set(Math.cos(a) * 26, 4.5, Math.sin(a) * 26); scene.add(t);
    const lamp = glow(0xffe7c2, 4, 0.8); lamp.position.set(Math.cos(a) * 25.6, 9.2, Math.sin(a) * 25.6); scene.add(lamp);
  }
  // big sign
  const sign = textPlane('FORCE ACADEMY', { size: 110, w: 1400, h: 180, pw: 14, color: '#ffd9b8' });
  sign.position.set(0, 6.4, -24.2); scene.add(sign);

  // ---------- launch lane ----------
  const lane = new THREE.Group(); scene.add(lane);
  const laneM = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 22), new THREE.MeshStandardMaterial({ color: 0x1d2a44, roughness: 0.7, transparent: true, opacity: 0.9 }));
  laneM.rotation.x = -Math.PI / 2; laneM.position.set(0, 0.01, -4); laneM.receiveShadow = true; lane.add(laneM);
  for (const x of [-2.1, 2.1]) { const e = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 22), neon(CYAN, 1.6)); e.position.set(x, 0.03, -4); lane.add(e); }
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.8, 0.08, 32), neon(ORANGE, 1)); pad.position.set(0, 0.04, 6); lane.add(pad);
  const target = makeTarget(); lane.add(target);
  // distance ruler: a tick every metre from the launch pad, numbers every 2 m
  const laneRuler = new THREE.Group(); lane.add(laneRuler);
  const tickM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 });
  for (let m = 1; m <= 21; m++) {
    const big = m % 2 === 0;
    const t = new THREE.Mesh(new THREE.PlaneGeometry(big ? 0.7 : 0.35, 0.06), tickM); t.rotation.x = -Math.PI / 2;
    for (const x of [-1.75, 1.75]) { const c = t.clone(); c.position.set(x + (x < 0 ? -0.15 : 0.15) * (big ? 0 : 1), 0.025, 6 - m); laneRuler.add(c); }
    if (big) { const n = textPlane(m + ' m', { size: 90, w: 256, h: 128, pw: 0.9, color: '#ffffff' }); n.rotation.x = -Math.PI / 2; n.position.set(2.75, 0.03, 6 - m); n.material.opacity = 0.85; laneRuler.add(n); }
  }
  S.props.laneRuler = laneRuler;
  const SURF = { normal: [0x1d2a44, 0.7, 0], ice: [0xa9e6ff, 0.05, 0.6], wood: [0x8a5a2b, 0.6, 0], carpet: [0x8c1d3a, 1, 0] };
  S.setLaneSurface = (k) => { const [c, r, m] = SURF[k] || SURF.normal; laneM.material.color.set(c); laneM.material.roughness = r; laneM.material.metalness = m; laneM.material.opacity = k === 'ice' ? 0.75 : 0.92; };
  S.props.lane = lane; S.props.target = target;

  // the training ball (used by several activities)
  const ball = makeBall(0.35); ball.position.set(0, 0.35, 6); scene.add(ball);
  S.props.ball = ball;
  const arrow = makeArrow(); scene.add(arrow); S.props.arrow = arrow;
  const ghost = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0, 0, -1)]),
    new THREE.LineDashedMaterial({ color: 0xffffff, dashSize: 0.3, gapSize: 0.2, transparent: true, opacity: 0.8 }));
  ghost.visible = false; scene.add(ghost); S.props.ghost = ghost;

  // ---------- deflect field ----------
  const deflect = new THREE.Group(); scene.add(deflect);
  const zone = new THREE.Mesh(new THREE.RingGeometry(1.45, 1.65, 48), new THREE.MeshBasicMaterial({ color: CYAN, transparent: true, opacity: 0.7, side: THREE.DoubleSide, depthWrite: false }));
  zone.rotation.x = -Math.PI / 2; zone.position.set(0, 0.03, 2); deflect.add(zone);
  const zoneFill = new THREE.Mesh(new THREE.CircleGeometry(1.45, 48), new THREE.MeshBasicMaterial({ color: CYAN, transparent: true, opacity: 0.08, depthWrite: false }));
  zoneFill.rotation.x = -Math.PI / 2; zoneFill.position.set(0, 0.025, 2); deflect.add(zoneFill);
  const goal = new THREE.Group();
  const postM = neon(0xffffff, 1.2);
  for (const x of [-1.6, 1.6]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.6, 10), postM); p.position.set(x, 0.8, 0); goal.add(p); }
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.3, 10), postM); bar.rotation.z = Math.PI / 2; bar.position.y = 1.6; goal.add(bar);
  const net = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.6, 12, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.35 }));
  net.position.set(0, 0.8, -0.7); goal.add(net);
  const goalLine = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.12), new THREE.MeshBasicMaterial({ color: GOLD })); goalLine.rotation.x = -Math.PI / 2; goalLine.position.y = 0.03; goal.add(goalLine);
  goal.position.set(0, 0, -9); deflect.add(goal);
  S.props.deflect = deflect; S.props.zone = zone; S.props.zoneFill = zoneFill; S.props.goal = goal; S.props.net = net;

  // ---------- runaway boulder track ----------
  const track = new THREE.Group(); scene.add(track);
  const trackM = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 26), new THREE.MeshStandardMaterial({ color: 0x241d2e, roughness: 0.8 }));
  trackM.rotation.x = -Math.PI / 2; trackM.position.set(0, 0.012, -3); track.add(trackM);
  const green = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.5), new THREE.MeshBasicMaterial({ color: 0x4be3a0, transparent: true, opacity: 0.45, depthWrite: false }));
  green.rotation.x = -Math.PI / 2; green.position.set(0, 0.02, 3.25); track.add(green);
  const boulderTex = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#6b5f57'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(${30 + Math.random() * 60},${25 + Math.random() * 50},${20 + Math.random() * 40},.5)`; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 3 + Math.random() * 14, 0, 7); g.fill(); }
  });
  const boulder = new THREE.Mesh(new THREE.DodecahedronGeometry(0.85, 2), mat(0xffffff, { r: 0.95, extra: { map: boulderTex, flatShading: true } }));
  boulder.castShadow = true; boulder.position.set(0, 0.85, -15); track.add(boulder);
  // trophy in a glass case
  const caseG = new THREE.Group(); caseG.position.set(0, 0, 7.6); track.add(caseG);
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.8, 1.6), mat(0x3a4256, { r: 0.4, m: 0.5 })); plinth.position.y = 0.4; plinth.castShadow = true; caseG.add(plinth);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.6, 1.5), glassMat({ opacity: 0.18 })); glass.position.y = 1.6; caseG.add(glass);
  const cupM = mat(GOLD, { r: 0.2, m: 1, env: 1.6 });
  const cup = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [0.25, 0], [0.08, 0.1], [0.06, 0.45], [0.3, 0.6], [0.38, 1.0], [0.36, 1.02], [0, 0.7]].map(([x, y]) => new THREE.Vector2(x, y)), 24), cupM);
  cup.position.y = 0.85; caseG.add(cup);
  const shards = new THREE.Group(); caseG.add(shards);
  for (let i = 0; i < 18; i++) {
    const sh = new THREE.Mesh(new THREE.TetrahedronGeometry(0.15 + Math.random() * 0.15), glassMat({ opacity: 0.4 }));
    sh.visible = false; sh.userData.v = new THREE.Vector3((Math.random() - .5) * 6, 2 + Math.random() * 4, (Math.random() - .2) * 6); shards.add(sh);
  }
  caseG.userData.shatter = () => {
    glass.visible = false;
    shards.children.forEach(sh => { sh.visible = true; sh.position.set((Math.random() - .5) * 1.4, 1 + Math.random() * 1.5, (Math.random() - .5) * 1.4); });
    caseG.userData.flying = 1.4;
  };
  caseG.userData.reset = () => { glass.visible = true; shards.children.forEach(sh => (sh.visible = false)); caseG.userData.flying = 0; cup.rotation.set(0, 0, 0); cup.position.set(0, 0.85, 0); };
  S.props.track = track; S.props.boulder = boulder; S.props.trophy = caseG; S.props.green = green;

  // ---------- shape lab ----------
  const lab = new THREE.Group(); lab.position.set(0, 0, 0); scene.add(lab);
  const bench = new THREE.Mesh(new THREE.BoxGeometry(10, 0.9, 2.2), mat(0x2d3850, { r: 0.5, m: 0.4 })); bench.position.set(0, 0.45, 0); bench.castShadow = true; bench.receiveShadow = true; lab.add(bench);
  const benchTop = new THREE.Mesh(new THREE.BoxGeometry(10.1, 0.06, 2.3), new THREE.MeshStandardMaterial({ color: 0x1f3550, emissive: CYAN, emissiveIntensity: 0.12, roughness: 0.4 })); benchTop.position.set(0, 0.92, 0); lab.add(benchTop);
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.6, 0.8), mat(0x56637c, { m: 0.7, r: 0.3 })); post.position.set(-4.6, 1.7, 0); post.castShadow = true; lab.add(post);
  const spring = makeSpring(); spring.position.set(-4.4, 1.55, 0); lab.add(spring);
  const handle = new THREE.Group(); lab.add(handle);
  const hbar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.8, 12), neon(ORANGE, 1.4)); hbar.position.y = 0; handle.add(hbar);
  const hring = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.04, 8, 18), mat(0xcfd8e2, { m: 0.9, r: 0.2 })); hring.rotation.y = Math.PI / 2; hring.position.x = -0.12; handle.add(hring);
  // a scale ruler under the spring, marked in newtons by the gauntlet
  const ruler = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.05, 0.3), mat(0xeeeeee, { r: 0.6 })); ruler.position.set(-1.8, 0.96, 0.75); lab.add(ruler);
  const marker = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.4, 0.06), new THREE.MeshBasicMaterial({ color: 0x4be3a0 })); marker.position.set(0, 1.55, 0); lab.add(marker);
  const markerGlow = glow(0x4be3a0, 1.2, 0.6); markerGlow.position.y = 0.7; marker.add(markerGlow);
  const bottle = makeBottle(); bottle.position.set(3.4, 0.95, 0); lab.add(bottle);
  // two press plates for the bottle
  const plates = [];
  for (const sx of [-1, 1]) {
    const pl = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.2, 0.9), neon(ORANGE, 0.8)); pl.position.set(3.4 + sx * 0.62, 1.55, 0); lab.add(pl); plates.push(pl);
  }
  const REST = 2.0;
  S.props.lab = lab; S.props.spring = spring; S.props.handle = handle; S.props.marker = marker; S.props.bottle = bottle;
  S.setStretch = (e) => { // e = extension in metres beyond the rest length
    const len = REST + e;
    spring.scale.x = len;
    handle.position.set(-4.4 + len + 0.12, 1.55, 0);
  };
  S.setMarker = (e) => { marker.position.x = -4.4 + REST + e + 0.12; };
  S.setPlates = (k) => { plates[0].position.x = 3.4 - 0.62 + 0.24 * k; plates[1].position.x = 3.4 + 0.62 - 0.24 * k; };
  S.setStretch(0); S.setMarker(0.8);

  // ---------- freeze field (closing ice wall) ----------
  const fieldM = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    uniforms: { t: { value: 0 }, col: { value: new THREE.Color(ICE) } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader: 'uniform float t; uniform vec3 col; varying vec2 vUv; void main(){ float h = 1.0 - vUv.y; float s = 0.5+0.5*sin(vUv.x*180.0 + t*2.0)*sin(vUv.y*30.0 - t*3.0); float a = (0.18 + 0.25*s) * h + 0.06; gl_FragColor = vec4(col*(0.7+0.6*s), a); }',
  });
  const field = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 7, 96, 1, true), fieldM);
  field.position.y = 3.5; field.visible = false; scene.add(field);
  S.props.field = field;
  S.setField = (r) => { field.scale.set(r, 1, r); };

  // ---------- job stations for the Freeze Field escape ----------
  const jobs = buildJobs(); scene.add(jobs.group); S.jobs = jobs;

  // ---------- Baron Still ----------
  const baron = makeBaron(); baron.position.set(0, 1.2, -12); baron.visible = false; scene.add(baron);
  S.props.baron = baron;
  const bolt = new THREE.Group();
  const boltCore = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), neon(ORANGE, 4)); bolt.add(boltCore);
  bolt.add(glow(ORANGE, 2.4, 0.9)); bolt.visible = false; scene.add(bolt);
  S.props.bolt = bolt;
  const burst = glow(0xffffff, 1, 0); scene.add(burst); S.props.burst = burst;

  S.update = (dt, t) => {
    if (S.tick) S.tick(dt, t);
    if (S.extraTick) S.extraTick(dt, t);
    target.children[5].material.opacity = 0.35 + Math.sin(t * 3) * 0.2;
    zone.material.opacity = 0.45 + Math.sin(t * 4) * 0.25;
    fieldM.uniforms.t.value = t;
    baron.userData.tick(dt, t);
    if (baron.visible && !S.baronFrozen) baron.position.y = (baron.userData.baseY ?? 1.2) + Math.sin(t * 1.6) * 0.25;
    jobs.tick(dt, t);
    if (caseG.userData.flying > 0) {
      caseG.userData.flying -= dt;
      shards.children.forEach(sh => { sh.userData.v.y -= 9.8 * dt; sh.position.addScaledVector(sh.userData.v, dt); if (sh.position.y < 0.05) { sh.position.y = 0.05; sh.userData.v.set(0, 0, 0); } sh.rotation.x += dt * 5; });
    }
    if (burst.material.opacity > 0) { burst.material.opacity = Math.max(0, burst.material.opacity - dt * 1.8); burst.scale.multiplyScalar(1 + dt * 2); }
  };
  S.burstAt = (p, size = 3, color = 0xffffff) => { burst.position.copy(p); burst.scale.setScalar(size); burst.material.color.set(color); burst.material.opacity = 1; };

  // show only one group of props at a time
  S.only = (...keys) => {
    const groups = { lane, deflect, track, lab, jobs: jobs.group };
    for (const [k, g] of Object.entries(groups)) g.visible = keys.includes(k);
    ball.visible = keys.includes('ball');
    baron.visible = keys.includes('baron');
    field.visible = keys.includes('field');
    arrow.visible = false; ghost.visible = false; bolt.visible = false;
  };
  return S;
}

// ---------- the eight job stations, set in a ring round the arena centre ----------
function buildJobs() {
  const group = new THREE.Group();
  const st = {};
  const R = 9;
  const at = (i) => { const a = (i / 8) * Math.PI * 2; return { x: Math.sin(a) * R, z: Math.cos(a) * R, a }; };
  const base = (i) => {
    const g = new THREE.Group(); const p = at(i); g.position.set(p.x, 0, p.z); g.rotation.y = p.a + Math.PI; group.add(g);
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 0.06, 40), new THREE.MeshStandardMaterial({ color: 0x1e2740, emissive: 0x0b1a33, roughness: 0.6 }));
    plate.position.y = 0.03; plate.receiveShadow = true; g.add(plate);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.04, 6, 64), neon(CYAN, 1.2)); rim.rotation.x = Math.PI / 2; rim.position.y = 0.06; g.add(rim);
    g.userData.rim = rim;
    return g;
  };
  const metal = mat(0x8c99ad, { m: 0.8, r: 0.3 }), dark = mat(0x2a3142, { m: 0.5, r: 0.5 });
  const wheel = (r = 0.35) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.25, 18), mat(0x111111, { r: 0.9 })); w.rotation.z = Math.PI / 2; w.castShadow = true; return w; };

  // 0 truck: ramp and container
  { const g = base(0);
    const bodyT = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.6, 2.2), mat(0xe8eef4, { r: 0.4 })); bodyT.position.set(0, 1.4, -1.2); bodyT.castShadow = true; g.add(bodyT);
    const inside = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.4, 0.05), dark); inside.position.set(0, 1.4, -0.08); g.add(inside);
    for (const x of [-0.9, 0.9]) { const w = wheel(0.4); w.position.set(x, 0.4, -1.2); g.add(w); }
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.06, 2.0), metal); ramp.position.set(0, 0.32, 0.85); ramp.rotation.x = -0.58 * -1; ramp.rotation.x = 0.55; g.add(ramp);
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.7, 0.8), mat(ORANGE, { r: 0.6 })); box.castShadow = true; g.add(box);
    st.truck = { g, anim: (k) => { const z = 2.1 - 2.6 * k, y = 0.35 + Math.max(0, Math.min(1, (2.1 - z) / 1.7)) * 0.85; box.position.set(0, y, z); } };
    st.truck.anim(0);
  }
  // 1 pulley and engine
  { const g = base(1);
    for (const x of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.15, 3.6, 0.15), metal); p.position.set(x, 1.8, 0); g.add(p); }
    const top = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.15, 0.15), metal); top.position.set(0, 3.6, 0); g.add(top);
    const wheelP = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.07, 8, 20), mat(0xdddddd, { m: 0.9 })); wheelP.position.set(0, 3.3, 0); g.add(wheelP);
    const engine = new THREE.Group(); g.add(engine);
    const eb = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.6, 0.7), mat(0x55606e, { m: 0.7, r: 0.4 })); eb.castShadow = true; engine.add(eb);
    const ec = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.5, 10), metal); ec.position.y = 0.45; engine.add(ec);
    const ropeM = mat(0xc8a66b, { r: 0.9 });
    const ropeA = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 6), ropeM); g.add(ropeA);
    const ropeB = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 6), ropeM); g.add(ropeB);
    st.pulley = { g, anim: (k) => {
      const ey = 0.35 + k * 1.9; engine.position.set(-0.28, ey, 0);
      const ta = 3.3, ba = ey + 0.7; ropeA.scale.y = ta - ba; ropeA.position.set(-0.28, (ta + ba) / 2, 0);
      const bb = 1.4 - k * 1.0; ropeB.scale.y = ta - bb; ropeB.position.set(0.28, (ta + bb) / 2, 0);
      wheelP.rotation.z = -k * 6;
    } };
    st.pulley.anim(0);
  }
  // 2 kick: ball on a tee
  { const g = base(2);
    const tee = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 0.2, 12), neon(ORANGE, 1)); tee.position.y = 0.1; g.add(tee);
    const b = makeBall(0.35, 0xffffff, 0x222222); g.add(b);
    st.kick = { g, anim: (k) => { b.position.set(0, 0.55 + Math.sin(k * Math.PI) * 4 * k, 0.0 - 3 * k); b.rotation.x = -k * 12; b.visible = k < 0.98; } };
    st.kick.anim(0);
  }
  // 3 bottle between press plates
  { const g = base(3);
    const b = makeBottle(); b.scale.setScalar(1.2); g.add(b);
    st.bottle = { g, anim: (k) => b.userData.setSqueeze(Math.min(1, k * 1.2)) };
  }
  // 4 catapult with a rubber band
  { const g = base(4);
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 1.2, 10), mat(0x8b5a2b, { r: 0.8 })); stick.position.y = 0.6; g.add(stick);
    for (const s of [-1, 1]) { const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.9, 8), mat(0x8b5a2b, { r: 0.8 })); arm.position.set(s * 0.32, 1.45, 0); arm.rotation.z = -s * 0.5; g.add(arm); }
    const bandM = new THREE.MeshStandardMaterial({ color: 0xff3d6e, emissive: 0x551122, roughness: 0.5 });
    const bandL = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 6), bandM); g.add(bandL);
    const bandR = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 6), bandM); g.add(bandR);
    const pouch = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 8), mat(0x553322)); g.add(pouch);
    const tipL = new THREE.Vector3(-0.62, 1.85, 0), tipR = new THREE.Vector3(0.62, 1.85, 0);
    const setBand = (m, a, b) => { const mid = a.clone().add(b).multiplyScalar(0.5); m.position.copy(mid); m.scale.y = a.distanceTo(b); m.lookAt(b); m.rotateX(Math.PI / 2); };
    st.band = { g, anim: (k) => { const p = new THREE.Vector3(0, 1.85 - 0.25 * k, 0.15 + 1.4 * k); pouch.position.copy(p); setBand(bandL, tipL, p); setBand(bandR, tipR, p); } };
    st.band.anim(0);
  }
  // 5 window and a flying ball
  { const g = base(5);
    const wallW = new THREE.Mesh(new THREE.BoxGeometry(3, 2.6, 0.2), mat(0x6e5a4a, { r: 0.9 })); wallW.position.set(0, 1.3, -1.4); g.add(wallW);
    const win = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.1), glassMat({ opacity: 0.35, color: 0xbfe6ff })); win.position.set(0, 1.5, -1.28); g.add(win);
    const frame = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.05, 4, 4), mat(0xeeeeee)); frame.rotation.z = Math.PI / 4; frame.scale.set(1.05, 0.82, 1); frame.position.set(0, 1.5, -1.25); g.add(frame);
    const b = makeBall(0.3, 0xffffff, 0xff3d6e); g.add(b);
    const palm = glow(ORANGE, 1.6, 0.0); palm.position.set(0, 1.5, 0.2); g.add(palm);
    st.catch = { g, anim: (k) => { const z = 2.4 - 2.2 * Math.min(1, k * 1.6); b.position.set(0, 1.5 + Math.sin(Math.min(1, k * 1.6) * Math.PI) * 0.2, z); palm.material.opacity = k > 0.6 ? 0.9 : 0; } };
    st.catch.anim(0);
  }
  // 6 goal: a ball rolling away gets turned
  { const g = base(6);
    const postM = neon(0xffffff, 1);
    for (const x of [-0.8, 0.8]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 8), postM); p.position.set(x + 1.2, 0.5, -1.6); g.add(p); }
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.7, 8), postM); bar.rotation.z = Math.PI / 2; bar.position.set(1.2, 1, -1.6); g.add(bar);
    const b = makeBall(0.3, 0xffffff, 0x2266ff); g.add(b);
    st.goal = { g, anim: (k) => { if (k < 0.4) b.position.set(-1.6 + k * 3, 0.3, 0.6); else { const q = (k - 0.4) / 0.6; b.position.set(-0.4 + q * 1.6, 0.3, 0.6 - q * 2.3); } b.rotation.z -= 0.1; } };
    st.goal.anim(0);
  }
  // 7 slow robot cart
  { const g = base(7);
    const cart = new THREE.Group(); g.add(cart);
    const cb = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.5, 0.8), mat(0x4be3a0, { r: 0.4 })); cb.position.y = 0.55; cb.castShadow = true; cart.add(cb);
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.1, 0.05), neon(CYAN, 2)); eye.position.set(0.61, 0.62, 0); eye.rotation.y = Math.PI / 2; cart.add(eye);
    for (const x of [-0.4, 0.4]) for (const z of [-0.42, 0.42]) { const w = wheel(0.2); w.rotation.set(Math.PI / 2, 0, 0); w.position.set(x, 0.2, z); cart.add(w); }
    cart.rotation.y = -Math.PI / 2;
    const trail = glow(ORANGE, 1.4, 0); trail.position.set(0, 0.5, 0.7); cart.add(trail);
    st.cart = { g, anim: (k) => { const z = 1.6 - (k < 0.4 ? k * 0.8 : 0.32 + (k - 0.4) * 4.5); cart.position.set(0, 0, z); trail.material.opacity = k > 0.4 ? 0.8 : 0; } };
    st.cart.anim(0);
  }
  const order = ['truck', 'pulley', 'kick', 'bottle', 'band', 'catch', 'goal', 'cart'];
  order.forEach((k, i) => { st[k].i = i; st[k].pos = at(i); });
  let wob = 0;
  return {
    group, st, order,
    // camera spot for a station: stand outside it, look at it
    camFor(key) { const p = st[key].pos; const k = 0.2; return [[p.x * k, 3.4, p.z * k], [p.x, 1.0, p.z]]; },
    highlight(key) { for (const k of order) st[k].g.userData.rim.material.emissiveIntensity = k === key ? 3 : 0.6; },
    reset() { for (const k of order) st[k].anim(0); },
    tick(dt, t) { wob += dt; },
  };
}
