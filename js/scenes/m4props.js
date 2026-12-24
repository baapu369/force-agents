// Props for Mission 4 (Roll, Slide, Stick): a tilting ramp with a crate, a pulling bench with rollers,
// a long loading floor with a heavy crate on log rollers, and a scanner.
import { THREE, mat, glow, canvasTex, textPlane } from '../engine.js';
import { neon, COL } from './arena.js';

function woodTex(base = '#9a6435') {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(60,30,10,.35)'; g.lineWidth = 3;
    for (let y = 8; y < h; y += 18) { g.beginPath(); g.moveTo(0, y); for (let x = 0; x < w; x += 30) g.lineTo(x, y + Math.sin(x / 40 + y) * 4); g.stroke(); }
  });
}
function crateMesh(w, h, d, color = 0xd7a06a) {
  const g = new THREE.Group();
  const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ map: woodTex('#b07a45'), color, roughness: 0.7 }));
  box.castShadow = true; g.add(box);
  const band = mat(0x3a3f4c, { m: 0.7, r: 0.4 });
  for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.08, h + 0.02, d + 0.02), band); b.position.x = s * (w / 2 - 0.12); g.add(b); }
  const sign = textPlane('CORE', { size: 70, w: 256, h: 96, pw: Math.min(w, 1.4) * 0.8, color: '#ffb21a', bg: 'rgba(0,0,0,0)' }); sign.position.set(0, 0, d / 2 + 0.01); g.add(sign);
  return g;
}

export function buildM4(A) {
  const P = {};
  const root = new THREE.Group(); A.scene.add(root); P.root = root;

  // ---------- the ramp at (-8, 0, -4): hinged at its low end, tilting up to the right (x) ----------
  const ramp = new THREE.Group(); ramp.position.set(-11, 0.25, -4); root.add(ramp); P.ramp = ramp;
  const base = new THREE.Mesh(new THREE.BoxGeometry(7, 0.5, 2.2), mat(0x2d3850, { r: 0.5, m: 0.4 })); base.position.set(3.4, -0.25, 0); base.receiveShadow = true; ramp.add(base);
  const hinge = new THREE.Group(); ramp.add(hinge); P.rampHinge = hinge;
  const plank = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.16, 1.8), new THREE.MeshStandardMaterial({ map: woodTex(), roughness: 0.6 }));
  plank.position.set(3.3, 0.08, 0); plank.castShadow = true; plank.receiveShadow = true; hinge.add(plank);
  const pad = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.05, 1.04), mat(0x1a1a1a, { r: 1 })); pad.visible = false;
  const rcrate = crateMesh(1.2, 0.9, 1.0); hinge.add(rcrate); P.rampCrate = rcrate; rcrate.add(pad); pad.position.y = -0.47; P.rampPad = pad;
  const jack = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1, 10), mat(0xffb300, { m: 0.5, r: 0.4 })); ramp.add(jack); P.jack = jack;
  P.crateAt = 4.4; // distance up the plank
  P.setRamp = (deg, at = P.crateAt) => {
    const a = deg * Math.PI / 180; hinge.rotation.z = a;
    rcrate.position.set(at, 0.16 + 0.45, 0);
    const top = 5.6; jack.scale.y = Math.max(0.05, Math.sin(a) * top + 0.05); jack.position.set(Math.cos(a) * top, jack.scale.y / 2 - 0.25, 0);
  };
  // angle readout
  let angText = textPlane('0°', { size: 90, w: 256, h: 128, pw: 1.4, color: '#ffffff', bg: 'rgba(10,15,30,.8)' }); angText.position.set(1, 3.6, 0); ramp.add(angText);
  P.setAngleText = (t) => { const n = textPlane(t, { size: 90, w: 256, h: 128, pw: 1.4, color: '#ffffff', bg: 'rgba(10,15,30,.8)' }); n.position.copy(angText.position); ramp.remove(angText); angText.geometry.dispose(); angText.material.map.dispose(); angText = n; ramp.add(n); };
  P.setRamp(0);

  // ---------- the pulling bench at (8, 0, 6) ----------
  const bench = new THREE.Group(); bench.position.set(8, 0, 6); root.add(bench); P.bench = bench;
  const table = new THREE.Mesh(new THREE.BoxGeometry(6, 0.9, 1.8), mat(0x2d3850, { r: 0.5, m: 0.4 })); table.position.y = 0.45; table.castShadow = true; bench.add(table);
  const top = new THREE.Mesh(new THREE.BoxGeometry(6, 0.04, 1.6), new THREE.MeshStandardMaterial({ map: woodTex(), roughness: 0.6 })); top.position.y = 0.92; bench.add(top);
  const block = crateMesh(1.2, 0.5, 0.8); bench.add(block); P.block = block;
  const rollers = new THREE.Group(); bench.add(rollers); P.rollers = rollers;
  const rollM = mat(0xe8d6a8, { r: 0.6 });
  for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.1, 14), rollM); r.rotation.x = Math.PI / 2; r.position.set(-0.6 + i * 0.4, 1.03, 0); r.castShadow = true; rollers.add(r); }
  const balance = new THREE.Group(); bench.add(balance); P.balance = balance;
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.0, 14), mat(0xd9dde4, { m: 0.8, r: 0.3 })); tube.rotation.z = Math.PI / 2; balance.add(tube);
  const scaleBack = textPlane('0  2  4  6  8  10  12 N', { size: 34, w: 512, h: 64, pw: 1.0, color: '#111111', bg: '#f4f4f4' }); scaleBack.position.set(0, 0.12, 0.09); balance.add(scaleBack);
  const pointer = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.16, 0.03), new THREE.MeshBasicMaterial({ color: 0xff3333 })); pointer.position.set(-0.45, 0.12, 0.12); balance.add(pointer);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.03, 6, 14), neon(COL.ORANGE, 1.4)); handle.position.x = 0.62; handle.rotation.y = Math.PI / 2; balance.add(handle);
  const string = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1, 6), mat(0xffffff)); string.rotation.z = Math.PI / 2; bench.add(string);
  P.setRollers = (on) => { rollers.visible = on; P.onRollers = on; };
  P.setBlock = (x = -1.6) => { block.position.set(x, 0.94 + 0.25 + (P.onRollers ? 0.18 : 0), 0); rollers.position.x = -1.6 + (x + 1.6) * 0.5; };
  P.setPull = (blockX, reading) => {
    const frontX = blockX + 0.6, by = P.onRollers ? 1.37 : 1.19;
    const balX = frontX + 1.2 + Math.min(12, reading) * 0.05;
    balance.position.set(balX, by, 0);
    string.scale.y = balX - 0.6 - frontX; string.position.set((frontX + balX - 0.6) / 2, by, 0);
    pointer.position.x = -0.45 + Math.min(12, reading) / 12 * 0.9;
  };
  P.setRollers(false); P.setBlock(); P.setPull(-1.6, 0);

  // ---------- the loading floor along x at z = 0: start x = -9, vault at x = 9 ----------
  const floor = new THREE.Group(); root.add(floor); P.floor = floor;
  const strip = new THREE.Mesh(new THREE.PlaneGeometry(20, 3), new THREE.MeshStandardMaterial({ color: 0x3a3f4c, roughness: 0.9 }));
  strip.rotation.x = -Math.PI / 2; strip.position.set(0, 0.012, 0); strip.receiveShadow = true; floor.add(strip);
  for (let m = 0; m <= 18; m += 2) {
    const t = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 3), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.25 })); t.rotation.x = -Math.PI / 2; t.position.set(-9 + m, 0.02, 0); floor.add(t);
    const n = textPlane(m + ' m', { size: 90, w: 256, h: 128, pw: 0.9, color: '#ffffff' }); n.rotation.x = -Math.PI / 2; n.position.set(-9 + m, 0.03, 1.9); floor.add(n);
  }
  const vault = new THREE.Group(); vault.position.set(9.8, 0, 0); floor.add(vault);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.4, 3.4, 3.6), mat(0x2d3850, { m: 0.6, r: 0.4 })); frame.position.y = 1.7; vault.add(frame);
  const door = new THREE.Mesh(new THREE.CircleGeometry(1.2, 32), neon(0x39ffb0, 0.9)); door.rotation.y = -Math.PI / 2; door.position.set(-0.22, 1.6, 0); vault.add(door);
  const vText = textPlane('VAULT', { size: 80, w: 512, h: 128, pw: 2, color: '#39ffb0', bg: 'rgba(0,0,0,0)' }); vText.rotation.y = -Math.PI / 2; vText.position.set(-0.25, 3.0, 0); vault.add(vText);
  const big = crateMesh(2.4, 1.4, 1.6); floor.add(big); P.bigCrate = big;
  const logs = []; const logM = new THREE.MeshStandardMaterial({ map: woodTex('#7a4a22'), roughness: 0.8 });
  for (let i = 0; i < 3; i++) {
    const g = new THREE.Group(); const l = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 2.0, 16), logM); l.rotation.x = Math.PI / 2; l.castShadow = true; g.add(l);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.03, 6, 18), neon(COL.ORANGE, 1)); ring.position.z = 1.0; g.add(ring);
    floor.add(g); logs.push(g);
  }
  P.logs = logs;
  P.placeLoad = (cx, xs, dropped = 0) => { // crate centre x, roller x list, how far the crate front has dropped (0..1)
    big.position.set(cx, 0.44 + 0.7 + (dropped ? -0.22 * dropped : 0), 0); big.rotation.z = dropped * 0.09;
    xs.forEach((x, i) => { logs[i].position.set(x, 0.22, 0); logs[i].rotation.z = -x / 0.22; });
  };
  P.placeLoad(-7, [-8, -7, -6]);

  // ---------- scanner ----------
  const holo = new THREE.Group(); holo.position.set(0, 3.2, 0); root.add(holo); P.holo = holo;
  const holoBase = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.6, 0.3, 32), neon(0x39ffb0, 1)); holoBase.position.y = -3.05; holo.add(holoBase);
  let holoText = textPlane('', { size: 80, w: 1024, h: 256, pw: 6 }); holo.add(holoText);
  P.setHolo = (txt) => { const t = textPlane(txt, { size: 72, w: 1024, h: 256, pw: 6, color: '#c8ffe9', bg: 'rgba(10,60,50,.55)' }); holo.remove(holoText); holoText.geometry.dispose(); holoText.material.map.dispose(); holoText = t; holo.add(t); };
  const beacon = glow(COL.GOLD, 2, 0.6); beacon.position.y = -2.6; holo.add(beacon);

  P.only = (...keys) => { const map = { ramp, bench, floor, holo }; for (const [k, g] of Object.entries(map)) g.visible = keys.includes(k); };
  return P;
}
