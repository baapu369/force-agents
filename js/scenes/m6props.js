// Props for Mission 6 (Weigh Station): a spring rig with weights and a cm scale, a planet platform with a
// hanging spring balance, a water tank for upthrust, and a scanner.
import { THREE, mat, glow, textPlane } from '../engine.js';
import { neon, COL } from './arena.js';

const CM = 0.1; // scene units per centimetre of stretch

function makeSpring(turns = 14, r = 0.18, len = 1.2, color = 0xd9dde4) {
  class Helix extends THREE.Curve { getPoint(t, out = new THREE.Vector3()) { const a = t * turns * Math.PI * 2; return out.set(Math.cos(a) * r, -t * len, Math.sin(a) * r); } }
  return new THREE.Mesh(new THREE.TubeGeometry(new Helix(), turns * 16, 0.025, 6, false), mat(color, { m: 0.9, r: 0.25 }));
}
function label(text, o = {}) { return textPlane(text, { size: o.size || 70, w: o.w || 512, h: o.h || 128, pw: o.pw || 1.6, color: o.color || '#ffffff', bg: o.bg || 'rgba(10,15,30,.8)' }); }
// a sign whose text can change
function sign(group, pos, o = {}) {
  let t = label('', o); t.position.copy(pos); group.add(t);
  return (txt) => { const n = label(txt, o); n.position.copy(t.position); n.rotation.copy(t.rotation); group.remove(t); t.geometry.dispose(); t.material.map && t.material.map.dispose(); t = n; group.add(n); };
}

export function buildM6(A) {
  const P = {};
  const root = new THREE.Group(); A.scene.add(root); P.root = root;

  // ---------- spring rig at (-7, 0, -4) ----------
  const rig = new THREE.Group(); rig.position.set(-7, 0, -4); root.add(rig); P.rig = rig;
  const steel = mat(0x2d3850, { m: 0.6, r: 0.4 });
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.3, 7, 0.3), steel); post.position.set(-1.6, 3.5, 0); rig.add(post);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.25, 0.3), steel); arm.position.set(-0.5, 6.9, 0); rig.add(arm);
  const base = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.3, 1.6), steel); base.position.set(-0.4, 0.15, 0); rig.add(base);
  const spring = makeSpring(); spring.position.set(0.4, 6.8, 0); rig.add(spring); P.spring = spring;
  const hook = new THREE.Group(); rig.add(hook); P.hook = hook;
  const hookRing = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.03, 6, 14), mat(0xd9dde4, { m: 0.9 })); hook.add(hookRing);
  const pointer = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.04, 0.04), new THREE.MeshBasicMaterial({ color: 0xff3355 })); pointer.position.set(-0.6, 0, 0.1); hook.add(pointer);
  // scale in cm beside the spring: 0 cm at the spring's rest end
  const rest = 6.8 - 1.2 - 0.12; P.restY = rest;
  const scaleBoard = new THREE.Mesh(new THREE.BoxGeometry(0.6, 4.3, 0.06), new THREE.MeshStandardMaterial({ color: 0xf4f4f4, roughness: 0.8 })); scaleBoard.position.set(-0.85, rest - 2.0, -0.05); rig.add(scaleBoard);
  for (let c = 0; c <= 40; c += 2) {
    const t = new THREE.Mesh(new THREE.BoxGeometry(c % 10 ? 0.15 : 0.3, 0.015, 0.01), new THREE.MeshBasicMaterial({ color: 0x111111 })); t.position.set(-0.85 + (c % 10 ? 0.2 : 0.12), rest - c * CM, 0); rig.add(t);
    if (c % 10 === 0) { const n = label(c + ' cm', { size: 60, w: 256, h: 96, pw: 0.5, color: '#111111', bg: 'rgba(0,0,0,0)' }); n.position.set(-0.95, rest - c * CM, 0.02); rig.add(n); }
  }
  const weights = new THREE.Group(); hook.add(weights); P.weights = weights;
  const wM = mat(0x8a93a3, { m: 0.85, r: 0.35 });
  P.setLoad = (n, stone = false) => {
    while (weights.children.length) weights.remove(weights.children[0]);
    if (stone) { const s = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 1), new THREE.MeshStandardMaterial({ color: 0x6a6258, roughness: 1 })); s.position.y = -0.55; s.castShadow = true; weights.add(s); return; }
    for (let i = 0; i < n; i++) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.2, 20), wM); w.position.y = -0.25 - i * 0.22; w.castShadow = true; weights.add(w); }
  };
  P.setStretch = (cm, deformed = 0) => {
    const len = 1.2 + cm * CM;
    spring.scale.set(1 + deformed * 0.4, len / 1.2, 1 + deformed * 0.4);
    hook.position.set(0.4, 6.8 - len - 0.12, 0);
  };
  P.setStretchSign = sign(rig, new THREE.Vector3(2.0, 6.0, 0), { pw: 1.8 });
  P.setLoad(0); P.setStretch(0);

  // ---------- planet platform at (7, 0, -4) ----------
  const plat = new THREE.Group(); plat.position.set(7, 0, -4); root.add(plat); P.plat = plat;
  const globe = new THREE.Mesh(new THREE.SphereGeometry(2.2, 40, 28), new THREE.MeshStandardMaterial({ color: 0x2b6fd6, roughness: 0.7, emissive: 0x0a1a3a })); globe.position.set(0, 4.2, -3); plat.add(globe); P.globe = globe;
  const halo = glow(0x7cb8ff, 7, 0.35); halo.position.copy(globe.position); plat.add(halo); P.halo = halo;
  const gantry = new THREE.Mesh(new THREE.BoxGeometry(3, 0.25, 0.3), steel); gantry.position.set(0, 5, 0); plat.add(gantry);
  for (const x of [-1.4, 1.4]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.25, 5, 0.3), steel); leg.position.set(x, 2.5, 0); plat.add(leg); }
  const pspring = makeSpring(10, 0.14, 0.9); pspring.position.set(0, 4.9, 0); plat.add(pspring);
  const balanceBox = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.9, 0.3), mat(0xd9dde4, { m: 0.6, r: 0.3 })); balanceBox.position.set(0, 3.6, 0); plat.add(balanceBox);
  const crate = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0xffb21a, roughness: 0.5, metalness: 0.2 })); crate.position.set(0, 1.8, 0); crate.castShadow = true; plat.add(crate); P.crate = crate;
  const kg = label('10 kg', { size: 80, w: 256, h: 128, pw: 0.8, color: '#111111', bg: 'rgba(0,0,0,0)' }); kg.position.set(0, 1.8, 0.51); plat.add(kg);
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.0, 6), mat(0xffffff)); rope.position.set(0, 2.8, 0); plat.add(rope);
  P.setReading = sign(plat, new THREE.Vector3(1.9, 3.6, 0.3), { pw: 1.9, size: 80, color: '#7dffb0', bg: 'rgba(0,20,10,.85)' });
  P.setWorld = sign(plat, new THREE.Vector3(0, 6.4, -1.2), { pw: 4.6, w: 1024, h: 160, size: 80 });
  P.setPlanet = (color, emissive) => { globe.material.color.set(color); globe.material.emissive.set(emissive); P.halo.material.color.set(color); };

  // ---------- upthrust tank at (0, 0, 6) ----------
  const tankG = new THREE.Group(); tankG.position.set(0, 0, 6); root.add(tankG); P.tank = tankG;
  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.25, 5.6, 0.25), steel); stand.position.set(-1.6, 2.8, -0.9); tankG.add(stand);
  const top = new THREE.Mesh(new THREE.BoxGeometry(2, 0.2, 0.25), steel); top.position.set(-0.7, 5.6, -0.9); tankG.add(top);
  const tspring = makeSpring(10, 0.12, 0.8); tspring.position.set(0, 5.5, -0.9); tankG.add(tspring); P.tspring = tspring;
  const tbal = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.8, 0.25), mat(0xd9dde4, { m: 0.6, r: 0.3 })); tankG.add(tbal); P.tbal = tbal;
  const tline = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1, 6), mat(0xffffff)); tankG.add(tline); P.tline = tline;
  const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 1), new THREE.MeshStandardMaterial({ color: 0x6a6258, roughness: 1 })); stone.castShadow = true; tankG.add(stone); P.stone = stone;
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 2, 32, 1, true), new THREE.MeshPhysicalMaterial({ color: 0xbfe6ff, roughness: 0.05, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false })); glass.position.set(0, 1, -0.9); tankG.add(glass);
  const water = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 1.5, 32), new THREE.MeshPhysicalMaterial({ color: 0x2a8fe0, roughness: 0.1, transparent: true, opacity: 0.45, depthWrite: false })); water.position.set(0, 0.75, -0.9); tankG.add(water);
  P.setReadingT = sign(tankG, new THREE.Vector3(1.9, 4.2, -0.6), { pw: 1.9, size: 80, color: '#7dffb0', bg: 'rgba(0,20,10,.85)' });
  P.setDip = (k) => { // 0: hanging in air, 1: fully under water
    const y = 3.0 - k * 2.2;
    stone.position.set(0, y, -0.9);
    tbal.position.set(0, 4.3, -0.9);
    tline.scale.y = 3.9 - y - 0.4; tline.position.set(0, (3.9 + y + 0.4) / 2 - 0.2, -0.9);
  };
  P.setDip(0);

  // ---------- scanner ----------
  const holo = new THREE.Group(); holo.position.set(0, 3.2, 0); root.add(holo); P.holo = holo;
  const holoBase = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.6, 0.3, 32), neon(0x7cb8ff, 1)); holoBase.position.y = -3.05; holo.add(holoBase);
  let holoText = textPlane('', { size: 80, w: 1024, h: 256, pw: 6 }); holo.add(holoText);
  P.setHolo = (txt) => { const t = textPlane(txt, { size: 72, w: 1024, h: 256, pw: 6, color: '#d8ecff', bg: 'rgba(10,30,60,.55)' }); holo.remove(holoText); holoText.geometry.dispose(); holoText.material.map.dispose(); holoText = t; holo.add(t); };
  const beacon = glow(COL.CYAN, 2, 0.5); beacon.position.y = -2.6; holo.add(beacon);

  P.only = (...keys) => { const map = { rig, plat, tank: tankG, holo }; for (const [k, g] of Object.entries(map)) g.visible = keys.includes(k); };
  return P;
}
export { CM };
