// Props for Mission 5 (Friction Fixers): a wet test road with a car and a wall, an overheating generator,
// a water tank with two racing submarines, a meteor for the briefing, and a scanner.
import { THREE, mat, glow, canvasTex, textPlane } from '../engine.js';
import { neon, COL } from './arena.js';

function tyreTex(tread) {
  return canvasTex(256, 64, (g, w, h) => {
    g.fillStyle = '#16181d'; g.fillRect(0, 0, w, h);
    if (tread) { g.fillStyle = '#3a3f4a'; for (let x = 0; x < w; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 8, h / 2); g.lineTo(x, h); g.lineTo(x + 5, h); g.lineTo(x + 13, h / 2); g.lineTo(x + 5, 0); g.fill(); } }
    else { g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(0, h * 0.4, w, h * 0.2); }
  });
}

export function buildM5(A) {
  const P = {};
  const root = new THREE.Group(); A.scene.add(root); P.root = root;

  // ---------- test road along z at x = -7: line at z = 4, wall 12 m beyond at z = -8 ----------
  const road = new THREE.Group(); road.position.set(-7, 0, 0); root.add(road); P.road = road;
  const asphalt = new THREE.Mesh(new THREE.PlaneGeometry(4, 30), new THREE.MeshPhysicalMaterial({ color: 0x23262e, roughness: 0.25, metalness: 0.1, clearcoat: 0.8 }));
  asphalt.rotation.x = -Math.PI / 2; asphalt.position.set(0, 0.012, 2); asphalt.receiveShadow = true; road.add(asphalt);
  for (let z = -12; z < 16; z += 2.5) { const d = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 1.2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 })); d.rotation.x = -Math.PI / 2; d.position.set(0, 0.02, z); road.add(d); }
  const line = new THREE.Mesh(new THREE.PlaneGeometry(4, 0.35), new THREE.MeshBasicMaterial({ color: 0xffd400 })); line.rotation.x = -Math.PI / 2; line.position.set(0, 0.025, 4); road.add(line); P.brakeLine = line;
  const wall = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.6, 0.6), mat(0xb33a3a, { r: 0.7 })); wall.position.set(0, 0.8, -8.3); wall.castShadow = true; road.add(wall);
  const wText = textPlane('WALL', { size: 90, w: 512, h: 128, pw: 1.6, color: '#ffffff', bg: 'rgba(0,0,0,0)' }); wText.rotation.y = -Math.PI / 2; wText.position.set(-2.21, 0.9, -8.3); road.add(wText);
  for (let m = 2; m <= 12; m += 2) { const n = textPlane(m + ' m', { size: 90, w: 256, h: 128, pw: 0.9, color: '#ffffff', bg: 'rgba(10,15,30,.7)' }); n.rotation.y = -Math.PI / 2; n.position.set(-2.4, 0.4, 4 - m); road.add(n); }
  const lineSign = textPlane('BRAKE', { size: 80, w: 256, h: 96, pw: 1.1, color: '#111111', bg: '#ffd400' }); lineSign.rotation.y = -Math.PI / 2; lineSign.position.set(-2.4, 0.9, 4); road.add(lineSign);
  // the car
  const car = new THREE.Group(); road.add(car); P.car = car;
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.55, 3.2), mat(0x1f8fff, { m: 0.5, r: 0.3 })); body.position.y = 0.6; body.castShadow = true; car.add(body);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.5, 1.6), new THREE.MeshPhysicalMaterial({ color: 0x9fd8ff, roughness: 0.1, transmission: 0.3, transparent: true, opacity: 0.8 })); cabin.position.set(0, 1.1, 0.2); car.add(cabin);
  const lamp = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.1, 0.05), neon(0xff3355, 2)); lamp.position.set(0, 0.7, 1.62); car.add(lamp); P.brakeLamp = lamp;
  P.wheels = [];
  const tyreM = { smooth: new THREE.MeshStandardMaterial({ map: tyreTex(false), roughness: 0.3 }), tread: new THREE.MeshStandardMaterial({ map: tyreTex(true), roughness: 0.9 }) };
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.3, 20), tyreM.smooth); w.rotation.z = Math.PI / 2; w.position.set(sx * 0.88, 0.34, sz * 1.05); car.add(w); P.wheels.push(w);
  }
  P.setTyres = (kind) => { P.wheels.forEach(w => (w.material = tyreM[kind])); };
  const puddle = new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshPhysicalMaterial({ color: 0x1b2f48, roughness: 0.02, metalness: 0.3, clearcoat: 1, transparent: true, opacity: 0.7 }));
  puddle.rotation.x = -Math.PI / 2; puddle.scale.set(1.9, 9, 1); puddle.position.set(0, 0.016, -2); road.add(puddle);
  P.placeCar = (z, skid = 0) => { car.position.set(0, 0, z); car.rotation.y = skid * 0.25; };
  P.spinWheels = (dz) => P.wheels.forEach(w => (w.rotation.x -= dz / 0.34));
  P.placeCar(14);

  // ---------- the generator at (8, 0, -4) ----------
  const gen = new THREE.Group(); gen.position.set(8, 0, -4); root.add(gen); P.gen = gen;
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(6, 0.6, 2.4), mat(0x2d3850, { m: 0.4, r: 0.5 })); plinth.position.y = 0.3; gen.add(plinth);
  const back = new THREE.Mesh(new THREE.BoxGeometry(6, 3.2, 0.3), mat(0x1c2333, { m: 0.5, r: 0.5 })); back.position.set(0, 2.2, -1.05); gen.add(back);
  const fuelTank = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 2.2, 20), mat(0x3a4a3a, { m: 0.5, r: 0.4 })); fuelTank.position.set(-2.6, 1.7, -0.5); gen.add(fuelTank);
  const fuelLevel = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 2.1, 20), new THREE.MeshBasicMaterial({ color: 0x4be3a0, transparent: true, opacity: 0.55 })); fuelLevel.position.set(-2.6, 1.7, -0.5); gen.add(fuelLevel);
  P.setFuel = (k) => { fuelLevel.scale.y = Math.max(0.01, k); fuelLevel.position.y = 0.65 + 2.1 * Math.max(0.01, k) / 2; };
  const hotM = () => new THREE.MeshStandardMaterial({ color: 0xc9a46a, metalness: 0.85, roughness: 0.35, emissive: 0xff2200, emissiveIntensity: 0 });
  P.parts = [];
  // part 0: two gears meshing
  const gears = new THREE.Group(); gears.position.set(-1, 2.0, -0.6); gen.add(gears);
  const gm0 = hotM();
  const mkGear = (r, n) => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.3, 28), gm0)); for (let i = 0; i < n; i++) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.3, 0.22), gm0); const a = i / n * Math.PI * 2; t.position.set(Math.cos(a) * (r + 0.08), 0, Math.sin(a) * (r + 0.08)); t.rotation.y = -a; g.add(t); } g.rotation.x = Math.PI / 2; return g; };
  const gA = mkGear(0.6, 14), gB = mkGear(0.4, 10); gB.position.set(1.02, -0.2, 0); gears.add(gA, gB);
  P.parts.push({ name: 'Gears', obj: gears, m: gm0, spin: (dt) => { gA.rotation.y += dt * 2; gB.rotation.y -= dt * 3; } });
  // part 1: an axle and wheel
  const axleG = new THREE.Group(); axleG.position.set(1.6, 1.6, -0.2); gen.add(axleG);
  const gm1 = hotM();
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.6, 12), gm1); axle.rotation.z = Math.PI / 2; axleG.add(axle);
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.1, 10, 26), gm1); wheel.rotation.y = Math.PI / 2; axleG.add(wheel);
  for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.05, 0.05), gm1); s.rotation.x = i / 6 * Math.PI; wheel.add(s); s.rotation.set(0, 0, i / 6 * Math.PI); }
  const bearings = new THREE.Group(); for (let i = 0; i < 8; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), mat(0xe9eef5, { m: 1, r: 0.15 })); const a = i / 8 * Math.PI * 2; b.position.set(-0.7, Math.cos(a) * 0.17, Math.sin(a) * 0.17); bearings.add(b); } bearings.visible = false; axleG.add(bearings); P.bearings = bearings;
  P.parts.push({ name: 'Axle', obj: axleG, m: gm1, spin: (dt) => { wheel.rotation.x += dt * 4; bearings.rotation.x += dt * 4; } });
  // part 2: a piston sliding in a block
  const slider = new THREE.Group(); slider.position.set(0.2, 0.9, 0.5); gen.add(slider);
  const gm2 = hotM();
  const sleeve = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.5, 0.5), mat(0x4a5164, { m: 0.6, r: 0.4 })); slider.add(sleeve);
  const rod = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.3, 0.3), gm2); rod.position.x = 0.6; slider.add(rod);
  let sp = 0;
  P.parts.push({ name: 'Slider', obj: slider, m: gm2, spin: (dt) => { sp += dt * 3; rod.position.x = 0.5 + Math.sin(sp) * 0.35; } });
  P.parts.forEach((pt, i) => { const lab = textPlane(pt.name, { size: 70, w: 256, h: 96, pw: 1.0, color: '#ffffff', bg: 'rgba(10,15,30,.7)' }); lab.position.copy(pt.obj.position).add(i === 2 ? new THREE.Vector3(0.6, 0.55, 0.4) : new THREE.Vector3(0, 0.95, 0.6)); gen.add(lab); });
  P.setHeat = (i, k) => { const m = P.parts[i].m; m.emissiveIntensity = Math.max(0, (k - 0.25)) * 2.2; m.color.setHSL(0.1 - k * 0.1, 0.5, 0.55 - k * 0.15); };
  P.genOn = false;

  // ---------- water tank along x at z = 6 ----------
  const tank = new THREE.Group(); tank.position.set(0, 0, 6.5); root.add(tank); P.tank = tank;
  const water = new THREE.Mesh(new THREE.BoxGeometry(22, 2.2, 3.4), new THREE.MeshPhysicalMaterial({ color: 0x1d6fb0, roughness: 0.1, transmission: 0.4, transparent: true, opacity: 0.5, depthWrite: false }));
  water.position.y = 1.1; tank.add(water);
  for (const x of [-10, 10]) { const post = new THREE.Mesh(new THREE.BoxGeometry(0.15, 2.6, 3.6), neon(x < 0 ? COL.CYAN : COL.GOLD, 1)); post.position.set(x, 1.3, 0); tank.add(post); }
  const subM = (c) => mat(c, { m: 0.6, r: 0.3 });
  function makeSub(color) {
    const g = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.6, 22), subM(color)); hull.rotation.z = Math.PI / 2; g.add(hull);
    const tower = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.35, 0.18), subM(color)); tower.position.set(0.1, 0.5, 0); g.add(tower);
    const parts = { nose: new THREE.Group(), tail: new THREE.Group() };
    parts.nose.position.x = 0.8; parts.tail.position.x = -0.8; g.add(parts.nose, parts.tail);
    g.userData.set = (nose, tail) => {
      for (const [k, kind] of [['nose', nose], ['tail', tail]]) {
        const grp = parts[k]; while (grp.children.length) grp.remove(grp.children[0]);
        const s = k === 'nose' ? 1 : -1;
        let m;
        if (kind === 'flat') { m = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.95, 0.95), subM(color)); m.position.x = s * 0.06; }
        else if (kind === 'round') { m = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2), subM(color)); m.rotation.z = -s * Math.PI / 2; }
        else { m = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.3, 22), subM(color)); m.rotation.z = -s * Math.PI / 2; m.position.x = s * 0.65; }
        grp.add(m);
      }
    };
    return g;
  }
  P.mySub = makeSub(0xff8a2a); P.mySub.position.set(-9, 1.2, 0.8); tank.add(P.mySub);
  P.foeSub = makeSub(0x6b5030); P.foeSub.position.set(-9, 1.0, -0.9); tank.add(P.foeSub);
  P.mySub.userData.set('flat', 'flat'); P.foeSub.userData.set('flat', 'flat');
  const finish = textPlane('FINISH', { size: 80, w: 512, h: 128, pw: 2, color: '#ffd400', bg: 'rgba(0,0,0,.4)' }); finish.position.set(9.4, 2.8, 0); tank.add(finish);

  // ---------- a meteor for the briefing ----------
  const meteor = new THREE.Group(); root.add(meteor); P.meteor = meteor;
  const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.8, 1), new THREE.MeshStandardMaterial({ color: 0x5a4a3a, roughness: 1, emissive: 0xff5500, emissiveIntensity: 0 })); meteor.add(rock); P.rock = rock;
  const fire = glow(0xff7a1a, 4, 0); meteor.add(fire); P.fire = fire;
  meteor.visible = false;

  // ---------- scanner ----------
  const holo = new THREE.Group(); holo.position.set(0, 3.2, 0); root.add(holo); P.holo = holo;
  const holoBase = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.6, 0.3, 32), neon(0xffb21a, 1)); holoBase.position.y = -3.05; holo.add(holoBase);
  let holoText = textPlane('', { size: 80, w: 1024, h: 256, pw: 6 }); holo.add(holoText);
  P.setHolo = (txt) => { const t = textPlane(txt, { size: 72, w: 1024, h: 256, pw: 6, color: '#ffe9c8', bg: 'rgba(60,40,10,.55)' }); holo.remove(holoText); holoText.geometry.dispose(); holoText.material.map.dispose(); holoText = t; holo.add(t); };

  P.only = (...keys) => { const map = { road, gen, tank, holo, meteor }; for (const [k, g] of Object.entries(map)) g.visible = keys.includes(k); };
  P.tick = (dt) => { if (P.genOn && gen.visible) P.parts.forEach(pt => pt.spin(dt)); };
  return P;
}
