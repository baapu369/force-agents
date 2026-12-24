// Props for Mission 7 (Pin Point): a thumb pressing a pin into cardboard, a sand pit with a brick that can lie
// on three faces, a press plate whose area can change under a constant weight, and a scanner.
import { THREE, mat, glow, canvasTex, textPlane } from '../engine.js';
import { neon, COL } from './arena.js';

function label(text, o = {}) { return textPlane(text, { size: o.size || 70, w: o.w || 512, h: o.h || 128, pw: o.pw || 1.6, color: o.color || '#ffffff', bg: o.bg || 'rgba(10,15,30,.8)' }); }
function sign(group, pos, o = {}) {
  let t = label('', o); t.position.copy(pos); group.add(t);
  return (txt) => { const n = label(txt, o); n.position.copy(t.position); n.rotation.copy(t.rotation); group.remove(t); t.geometry.dispose(); t.material.map && t.material.map.dispose(); t = n; group.add(n); };
}
const sandTex = () => canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#d8b878'; g.fillRect(0, 0, w, h); for (let i = 0; i < 6000; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '90,60,20' : '255,240,200'},${Math.random() * 0.25})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } });

export function buildM7(A) {
  const P = {};
  const root = new THREE.Group(); A.scene.add(root); P.root = root;

  // ---------- pin press at (-7, 0, -4) ----------
  const press = new THREE.Group(); press.position.set(-7, 0, -4); root.add(press); P.press = press;
  const legsM = mat(0x2d3850, { m: 0.6, r: 0.4 });
  for (const x of [-1.2, 1.2]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.6, 1.4), legsM); leg.position.set(x, 0.8, 0); press.add(leg); }
  const board = new THREE.Mesh(new THREE.BoxGeometry(3, 0.12, 1.6), new THREE.MeshStandardMaterial({ color: 0xb08a5a, roughness: 0.95 })); board.position.y = 1.66; board.receiveShadow = true; press.add(board); P.board = board;
  const pin = new THREE.Group(); press.add(pin); P.pin = pin;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.3, 12), mat(0xd9dde4, { m: 0.95, r: 0.2 })); shaft.position.y = 0.65; pin.add(shaft);
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.08, 24), mat(0xff3ad2, { m: 0.3, r: 0.4 })); head.position.y = 1.32; pin.add(head);
  const tipPoint = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.2, 12), mat(0xd9dde4, { m: 0.95, r: 0.2 })); tipPoint.rotation.x = Math.PI; tipPoint.position.y = -0.1; pin.add(tipPoint);
  const tipBlunt = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 10), mat(0xd9dde4, { m: 0.95, r: 0.2 })); tipBlunt.position.y = -0.02; pin.add(tipBlunt);
  const bluntNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.14, 0.2, 12), mat(0xd9dde4, { m: 0.95, r: 0.2 })); bluntNeck.position.y = 0.08; pin.add(bluntNeck);
  P.setPinKind = (pointed) => { tipPoint.visible = pointed; tipBlunt.visible = !pointed; bluntNeck.visible = !pointed; };
  const thumb = new THREE.Group(); press.add(thumb); P.thumb = thumb;
  const skin = new THREE.MeshStandardMaterial({ color: 0xd99a6c, roughness: 0.7 });
  const t1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.35, 0.8, 8, 16), skin); t1.position.y = 0.75; thumb.add(t1);
  const nail = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.06, 0.32), new THREE.MeshStandardMaterial({ color: 0xf3d0c0, roughness: 0.4 })); nail.position.set(0, 1.2, 0.22); nail.rotation.x = 0.6; thumb.add(nail);
  const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.5, 16), neon(COL.ORANGE, 1.6)); arrow.rotation.x = Math.PI; arrow.position.y = 2.2; thumb.add(arrow); P.thumbArrow = arrow;
  P.setPin = (depth, pushK = 0) => { // depth: how far the tip is below the board top (m), pushK 0..1 how hard the thumb presses
    const tipY = 1.72 - depth + (depth <= 0 ? 0.02 : 0);
    pin.position.set(0, tipY + 0.2, 0);
    thumb.position.set(0, tipY + 0.2 + 1.36 - pushK * 0.05, 0); thumb.scale.set(1 + pushK * 0.08, 1 - pushK * 0.06, 1 + pushK * 0.08);
    arrow.scale.setScalar(0.6 + pushK * 1.2);
  };
  P.setPinSign = sign(press, new THREE.Vector3(2.6, 3.2, 0), { pw: 2.2, size: 64, w: 640, h: 160, color: '#ff9bea', bg: 'rgba(30,8,30,.85)' });
  P.setPinKind(true); P.setPin(0, 0);

  // ---------- sand pit at (7, 0, -4) ----------
  const pit = new THREE.Group(); pit.position.set(7, 0, -4); root.add(pit); P.pit = pit;
  const rim = new THREE.Mesh(new THREE.BoxGeometry(5, 0.5, 3), mat(0x2d3850, { m: 0.5, r: 0.5 })); rim.position.y = 0.25; pit.add(rim);
  const sand = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.06, 2.6), new THREE.MeshStandardMaterial({ map: sandTex(), roughness: 1 })); sand.position.y = 0.5; sand.receiveShadow = true; pit.add(sand);
  // brick 0.3 (h) x 0.2 (w) x 0.1 (d) metres, drawn 6x bigger
  const S = 6;
  const brick = new THREE.Mesh(new THREE.BoxGeometry(0.3 * S, 0.1 * S, 0.2 * S), new THREE.MeshStandardMaterial({ color: 0xb4532a, roughness: 0.85 })); brick.castShadow = true; pit.add(brick); P.brick = brick;
  const dent = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0x8a6a38, roughness: 1 })); pit.add(dent); dent.visible = false; P.dent = dent;
  // face: 'big' lies flat (0.3 x 0.2 on the sand), 'side' on its long side (0.3 x 0.1), 'end' on its end (0.2 x 0.1)
  P.FACES = { big: { area: 0.06, dims: [0.3, 0.2], h: 0.1, rot: [0, 0, 0] }, side: { area: 0.03, dims: [0.3, 0.1], h: 0.2, rot: [Math.PI / 2, 0, 0] }, end: { area: 0.02, dims: [0.1, 0.2], h: 0.3, rot: [0, 0, Math.PI / 2] } };
  P.setBrick = (face, lift = 0, sink = 0) => {
    const F = P.FACES[face];
    brick.rotation.set(...F.rot);
    brick.position.set(0, 0.53 + F.h * S / 2 + lift - sink, 0);
    dent.visible = sink > 0.01; dent.scale.set(F.dims[0] * S * 0.98, Math.max(0.01, sink), F.dims[1] * S * 0.98); dent.position.set(0, 0.53 - sink / 2, 0);
  };
  P.setPitSign = sign(pit, new THREE.Vector3(0, 2.7, 0.6), { pw: 4, size: 54, w: 1280, h: 160 });
  P.setBrick('big', 0, 0);

  // ---------- press plate at (0, 0, 6): constant weight, changing area ----------
  const plate = new THREE.Group(); plate.position.set(0, 0, 6); root.add(plate); P.plateG = plate;
  const gel = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.3, 3.2), new THREE.MeshStandardMaterial({ color: 0x3a1a4a, roughness: 0.4, emissive: 0xff3ad2, emissiveIntensity: 0 })); gel.position.y = 0.15; plate.add(gel); P.gel = gel;
  const pad = new THREE.Mesh(new THREE.BoxGeometry(1, 0.12, 1), mat(0xd9dde4, { m: 0.8, r: 0.3 })); pad.position.y = 0.36; plate.add(pad); P.pad = pad;
  const weight = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, 0.7, 24), mat(0x3a3f4a, { m: 0.9, r: 0.4 })); weight.position.y = 0.77; plate.add(weight);
  const wl = label('120 N', { size: 80, w: 256, h: 128, pw: 0.8, color: '#ffffff', bg: 'rgba(0,0,0,0)' }); wl.position.set(0, 0.8, 0.51); plate.add(wl);
  P.setPlate = (area) => { const side = Math.sqrt(area) * 10; pad.scale.set(side, 1, side); const p = 120 / area; gel.material.emissiveIntensity = Math.min(3, p / 2500); };
  P.setPlateSign = sign(plate, new THREE.Vector3(0, 2.4, 0), { pw: 4.4, size: 54, w: 1280, h: 160 });
  P.setPlate(0.04);

  // ---------- scanner ----------
  const holo = new THREE.Group(); holo.position.set(0, 3.2, 0); root.add(holo); P.holo = holo;
  const holoBase = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.6, 0.3, 32), neon(0xff3ad2, 1)); holoBase.position.y = -3.05; holo.add(holoBase);
  let holoText = textPlane('', { size: 80, w: 1024, h: 256, pw: 6 }); holo.add(holoText);
  P.setHolo = (txt) => { const t = textPlane(txt, { size: 72, w: 1024, h: 256, pw: 6, color: '#ffe0f6', bg: 'rgba(50,10,50,.55)' }); holo.remove(holoText); holoText.geometry.dispose(); holoText.material.map.dispose(); holoText = t; holo.add(t); };
  const beacon = glow(0xff3ad2, 2, 0.5); beacon.position.y = -2.6; holo.add(beacon);

  P.only = (...keys) => { const map = { press, pit, plate, holo }; for (const [k, g] of Object.entries(map)) g.visible = keys.includes(k); };
  return P;
}
