// Props for Mission 2 (Invisible Hands), added to the arena: frog pond, comb bench, magnet crane, gravity vault, orbit.
import { THREE, mat, glow, canvasTex, textPlane, glassMat } from '../engine.js';
import { neon, COL } from './arena.js';

export const POND_M = 2.4; // scene units per real metre at the frog pond
export function buildM2(A) {
  const P = {};
  const root = new THREE.Group(); A.scene.add(root); P.root = root;

  // ---------- frog pond: rock at z = 5, pads along -z ----------
  const pond = new THREE.Group(); root.add(pond); P.pond = pond;
  const water = new THREE.Mesh(new THREE.CircleGeometry(6, 64), new THREE.MeshStandardMaterial({ color: 0x1f6fa8, roughness: 0.15, metalness: 0.3, transparent: true, opacity: 0.9 }));
  water.rotation.x = -Math.PI / 2; water.position.set(0, 0.02, 0); water.scale.set(0.75, 1.15, 1); pond.add(water);
  const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.7, 1), mat(0x6d6a66, { r: 0.9, extra: { flatShading: true } }));
  rock.scale.set(1.2, 0.5, 1); rock.position.set(0, 0.2, 5.2); pond.add(rock);
  const padM = mat(0x3fa34d, { r: 0.6 });
  P.pads = [];
  const padGeo = new THREE.CircleGeometry(0.42, 24, 0.3, Math.PI * 2 - 0.6);
  for (let i = 0; i < 4; i++) {
    const p = new THREE.Mesh(padGeo, padM); p.rotation.x = -Math.PI / 2; p.position.y = 0.04; pond.add(p);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.44, 0.5, 32), new THREE.MeshBasicMaterial({ color: COL.GOLD, transparent: true, opacity: 0, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.05; pond.add(ring);
    P.pads.push({ p, ring });
  }
  P.placePads = (metres, lit = -1) => P.pads.forEach((pd, i) => {
    const m = metres[i]; pd.p.visible = m !== undefined; pd.ring.visible = m !== undefined;
    if (m === undefined) return;
    const z = 5.2 - m * POND_M; pd.p.position.z = z; pd.ring.position.z = z; pd.ring.material.opacity = i === lit ? 0.9 : 0;
  });
  // the frog
  const frog = new THREE.Group(); pond.add(frog); P.frog = frog;
  const skin = mat(0x58c13b, { r: 0.45 }), belly = mat(0xd9f2a8, { r: 0.6 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 14), skin); body.scale.set(1, 0.7, 1.25); body.position.y = 0.3; body.castShadow = true; frog.add(body);
  const bel = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 10), belly); bel.scale.set(0.9, 0.5, 1.1); bel.position.set(0, 0.22, 0.05); frog.add(bel);
  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), mat(0xffffff)); eye.position.set(sx * 0.13, 0.5, 0.22); frog.add(eye);
    const pup = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), mat(0x111111)); pup.position.set(sx * 0.14, 0.52, 0.3); frog.add(pup);
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.28, 4, 8), skin); thigh.position.set(sx * 0.3, 0.2, -0.22); thigh.rotation.x = 1.1; thigh.name = 'leg'; frog.add(thigh);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 0.22), skin); foot.position.set(sx * 0.33, 0.04, -0.05); frog.add(foot);
  }
  frog.rotation.y = Math.PI; // faces -z (towards the pads)
  P.frogHome = () => { frog.position.set(0, 0.35, 5.2); frog.scale.set(1, 1, 1); frog.rotation.set(0, Math.PI, 0); };
  P.frogCrouch = (k) => { frog.scale.set(1 + k * 0.1, 1 - k * 0.3, 1 + k * 0.1); };
  P.frogHome();
  const splash = glow(0x9fdcff, 1, 0); pond.add(splash); P.splash = splash;

  // ---------- comb bench at (-8, 0, 6) ----------
  const comb = new THREE.Group(); comb.position.set(-8, 0, 6); root.add(comb); P.combBench = comb;
  const bench = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.9, 1.8), mat(0x2d3850, { r: 0.5, m: 0.4 })); bench.position.y = 0.45; bench.castShadow = true; comb.add(bench);
  const top = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.05, 1.9), mat(0x3e4d6b, { r: 0.6 })); top.position.y = 0.92; comb.add(top);
  // a head of hair (a fuzzy dome on a stand)
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.6, 10), mat(0x777777, { m: 0.6 })); stand.position.set(-1.5, 1.25, 0); comb.add(stand);
  const headM = mat(0xe0b48a, { r: 0.7 });
  const headS = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 14), headM); headS.position.set(-1.5, 1.85, 0); comb.add(headS);
  const hairM = mat(0x2a1a10, { r: 1 });
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.47, 20, 12, 0, Math.PI * 2, 0, Math.PI / 1.8), hairM); hair.position.set(-1.5, 1.88, 0); comb.add(hair);
  P.hair = hair;
  const combM = new THREE.Group(); comb.add(combM); P.comb = combM;
  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.12, 0.05), mat(0x2266ff, { r: 0.3 })); combM.add(spine);
  for (let i = 0; i < 16; i++) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.18, 0.03), mat(0x2266ff, { r: 0.3 })); t.position.set(-0.42 + i * 0.056, -0.14, 0); combM.add(t); }
  const combGlow = glow(0xbfe0ff, 1.4, 0); combM.add(combGlow); P.combGlow = combGlow;
  P.combHome = () => { combM.position.set(0.3, 1.6, 0); combM.rotation.set(0, 0, 0); };
  P.combHome();
  // paper bits
  P.bits = [];
  for (let i = 0; i < 14; i++) {
    const b = new THREE.Mesh(new THREE.PlaneGeometry(0.1 + Math.random() * 0.06, 0.08 + Math.random() * 0.05), new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide, roughness: 0.9 }));
    b.rotation.x = -Math.PI / 2; b.rotation.z = Math.random() * 3;
    const home = new THREE.Vector3(0.6 + (Math.random() - 0.5) * 1.5, 0.955, (Math.random() - 0.5) * 1.0);
    b.position.copy(home); b.userData.home = home; comb.add(b); P.bits.push(b);
  }
  P.bitsHome = () => P.bits.forEach(b => { b.position.copy(b.userData.home); b.rotation.x = -Math.PI / 2; });

  // ---------- magnet crane over a conveyor at z = -8 ----------
  const crane = new THREE.Group(); crane.position.set(0, 0, -8); root.add(crane); P.crane = crane;
  const belt = new THREE.Mesh(new THREE.BoxGeometry(20, 0.6, 1.4), mat(0x1c1f27, { r: 0.8 })); belt.position.y = 0.3; belt.receiveShadow = true; crane.add(belt);
  const beltTex = canvasTex(512, 64, (g, w, h) => { g.fillStyle = '#23262f'; g.fillRect(0, 0, w, h); g.fillStyle = '#3a3f4c'; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 14, h); });
  beltTex.wrapS = THREE.RepeatWrapping; beltTex.repeat.set(10, 1);
  const beltTop = new THREE.Mesh(new THREE.PlaneGeometry(20, 1.3), new THREE.MeshStandardMaterial({ map: beltTex, roughness: 0.8 })); beltTop.rotation.x = -Math.PI / 2; beltTop.position.y = 0.61; crane.add(beltTop);
  P.beltTex = beltTex;
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4.2, 0.3), mat(0xffb300, { m: 0.4, r: 0.4 })); post.position.set(0, 2.1, -1.3); crane.add(post);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.25, 1.5), mat(0xffb300, { m: 0.4, r: 0.4 })); arm.position.set(0, 4.1, -0.6); crane.add(arm);
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.4, 6), mat(0x222222)); cable.position.set(0, 3.3, 0); crane.add(cable);
  const magnet = new THREE.Group(); magnet.position.set(0, 2.35, 0); crane.add(magnet); P.magnet = magnet;
  const shoe = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.12, 12, 24, Math.PI), mat(0xd8203a, { r: 0.35 })); shoe.rotation.z = Math.PI; magnet.add(shoe);
  for (const sx of [-1, 1]) { const tip = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.25, 0.24), mat(0xd9dde4, { m: 0.9, r: 0.2 })); tip.position.set(sx * 0.35, -0.12, 0); magnet.add(tip); }
  const field = glow(0xff3a5c, 2.2, 0); field.position.y = -0.5; magnet.add(field); P.magField = field;
  P.items = [];
  const itemMesh = (kind) => {
    const steel = mat(0xb8c2cc, { m: 0.95, r: 0.25 }), iron = mat(0x6b6f76, { m: 0.85, r: 0.45 });
    const g = new THREE.Group();
    if (kind === 'iron ball') g.add(new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), iron));
    if (kind === 'steel pin') { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 6), steel); m.rotation.z = Math.PI / 2; g.add(m); const h = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), mat(0xff3333)); h.position.x = 0.25; g.add(h); }
    if (kind === 'iron nail') { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.6, 6), iron); m.rotation.z = Math.PI / 2; g.add(m); const h = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.03, 10), iron); h.rotation.z = Math.PI / 2; h.position.x = 0.3; g.add(h); }
    if (kind === 'steel key') { const m = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.03, 6, 14), steel); g.add(m); const s = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.05, 0.03), steel); s.position.x = 0.22; g.add(s); g.rotation.x = -Math.PI / 2; }
    if (kind === 'steel paper clip') { const m = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.015, 6, 20), steel); m.scale.set(1.6, 1, 1); m.rotation.x = -Math.PI / 2; g.add(m); }
    if (kind === 'plastic spoon') { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.4, 4, 8), mat(0xff66aa)); m.rotation.z = Math.PI / 2; g.add(m); const b = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), mat(0xff66aa)); b.scale.y = 0.3; b.position.x = 0.25; g.add(b); }
    if (kind === 'wooden block') g.add(new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.25, 0.25), mat(0xa0683a, { r: 0.9 })));
    if (kind === 'rubber eraser') g.add(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.12, 0.16), mat(0xff8f6b, { r: 0.9 })));
    if (kind === 'glass marble') g.add(new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 10), glassMat({ opacity: 0.5, color: 0x66ccff })));
    if (kind === 'copper wire') { const m = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.025, 6, 20), mat(0xc87533, { m: 0.9, r: 0.3 })); m.rotation.x = -Math.PI / 2; g.add(m); }
    g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    return g;
  };
  P.makeItem = (kind) => { const g = itemMesh(kind); g.userData.kind = kind; crane.add(g); P.items.push(g); return g; };
  P.clearItems = () => { P.items.forEach(i => crane.remove(i)); P.items = []; };

  // ---------- gravity vault at (8, 0, 6) ----------
  const vault = new THREE.Group(); vault.position.set(8, 0, 6); root.add(vault); P.vault = vault;
  const door = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.3, 40), mat(0x9aa3b0, { m: 0.9, r: 0.3 })); door.rotation.x = Math.PI / 2; door.position.set(0, 1.6, -1); vault.add(door);
  P.vaultDoor = door;
  const wheelV = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.06, 8, 24), mat(0x333333, { m: 0.8 })); wheelV.position.set(0, 1.6, -0.82); vault.add(wheelV); P.vaultWheel = wheelV;
  const frame = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.4, 0.4), mat(0x2b3346, { m: 0.6, r: 0.4 })); frame.position.set(0, 1.7, -1.25); vault.add(frame);
  const plate = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.12, 1.2), neon(COL.CYAN, 0.7)); plate.position.set(0, 0.06, 0.8); vault.add(plate);
  const readout = textPlane('0 kgf', { size: 90, w: 512, h: 128, pw: 1.6, color: '#7fe9ff', bg: 'rgba(10,20,40,.9)' }); readout.position.set(0, 0.6, 1.45); vault.add(readout);
  P.readout = readout;
  P.setReadout = (txt) => { const t = textPlane(txt, { size: 90, w: 512, h: 128, pw: 1.6, color: '#7fe9ff', bg: 'rgba(10,20,40,.9)' }); readout.material.map.dispose(); readout.material.map = t.material.map; t.geometry.dispose(); };
  const weight = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.4, 0.5, 20), mat(0x3b3f47, { m: 0.8, r: 0.4 })); weight.position.set(0, 0.37, 0.8); weight.visible = false; vault.add(weight); P.weight = weight;
  const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.03, 24), mat(0xd8b24a, { m: 1, r: 0.25 })); coin.rotation.x = Math.PI / 2; vault.add(coin); P.coin = coin;
  P.coinHome = () => { coin.position.set(1.0, 2.6, 0.8); coin.rotation.set(Math.PI / 2, 0, 0); };
  P.coinHome();

  // ---------- orbit demo, high in the sky ----------
  const orbit = new THREE.Group(); orbit.position.set(0, 7, -8); root.add(orbit); P.orbit = orbit;
  const sun = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), new THREE.MeshBasicMaterial({ color: 0xffc04a })); orbit.add(sun);
  orbit.add(glow(0xffb030, 6, 0.8));
  const path = new THREE.Mesh(new THREE.RingGeometry(3.48, 3.52, 96), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.3, side: THREE.DoubleSide })); path.rotation.x = -Math.PI / 2; orbit.add(path);
  const planet = new THREE.Mesh(new THREE.SphereGeometry(0.35, 20, 14), mat(0x3a8fff, { r: 0.5 })); orbit.add(planet); P.planet = planet;
  P.orbitState = { a: 0, free: false, v: new THREE.Vector3() };

  // ---------- hologram scanner for the countdown ----------
  const holo = new THREE.Group(); holo.position.set(0, 3.2, 0); root.add(holo); P.holo = holo;
  const holoBase = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.6, 0.3, 32), neon(COL.CYAN, 1)); holoBase.position.y = -3.05; holo.add(holoBase);
  let holoText = textPlane('', { size: 80, w: 1024, h: 256, pw: 6, color: '#bff6ff' }); holo.add(holoText);
  P.setHolo = (txt) => { const t = textPlane(txt, { size: 76, w: 1024, h: 256, pw: 6, color: '#bff6ff', bg: 'rgba(20,60,90,.55)' }); holo.remove(holoText); holoText.geometry.dispose(); holoText.material.map.dispose(); holoText = t; holo.add(t); };

  P.only = (...keys) => {
    const map = { pond, comb, crane, vault, orbit, holo };
    for (const [k, g] of Object.entries(map)) g.visible = keys.includes(k);
  };
  P.tick = (dt, t) => {
    const o = P.orbitState;
    if (orbit.visible) {
      if (!o.free) { o.a += dt * 0.9; planet.position.set(Math.cos(o.a) * 3.5, 0, Math.sin(o.a) * 3.5); o.v.set(-Math.sin(o.a) * 3.15, 0, Math.cos(o.a) * 3.15); }
      else { planet.position.addScaledVector(o.v, dt); if (planet.position.length() > 30) { o.free = false; } }
    }
    if (crane.visible && P.beltOn) beltTex.offset.x -= dt * 0.1;
    if (splash.material.opacity > 0) { splash.material.opacity = Math.max(0, splash.material.opacity - dt * 1.5); splash.scale.multiplyScalar(1 + dt); }
    holo.rotation.y = Math.sin(t * 0.5) * 0.15;
  };
  return P;
}
