// The Force Academy hub: a night-time plaza with the Force Gauntlet on a pedestal, the Power Core
// (one cell per mission) and a ring of mission doors. Tap a door to start a mission.
import E, { THREE, mat, glow, canvasTex, roundRect, textPlane, lights } from '../engine.js';
import { MISSIONS } from '../data/missions.js';
import { neon, COL } from './arena.js';

export function makeGauntlet() {
  const g = new THREE.Group();
  const plate = mat(0xd6dde6, { r: 0.25, m: 0.9, env: 1.5 });
  const dark = mat(0x26303f, { r: 0.4, m: 0.6 });
  const glowM = neon(COL.ORANGE, 2.6);
  const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 0.9, 24), dark); cuff.position.y = -0.55; g.add(cuff);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.05, 8, 32), glowM); ring.rotation.x = Math.PI / 2; ring.position.y = -0.3; g.add(ring);
  const palm = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.9, 0.38), plate); palm.position.y = 0.3; g.add(palm);
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.06, 20), glowM); core.rotation.x = Math.PI / 2; core.position.set(0, 0.3, 0.2); g.add(core);
  for (let i = 0; i < 4; i++) {
    const f = new THREE.Group(); f.position.set(-0.31 + i * 0.207, 0.76, 0); g.add(f);
    const a = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.3, 4, 8), plate); a.position.y = 0.17; f.add(a);
    const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.22, 4, 8), dark); b.position.set(0, 0.48, 0.03); b.rotation.x = 0.25; f.add(b);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), glowM); tip.position.set(0, 0.62, 0.08); f.add(tip);
  }
  const th = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.32, 4, 8), plate); th.position.set(0.52, 0.3, 0.05); th.rotation.z = -0.8; g.add(th);
  const aura = glow(COL.ORANGE, 2.6, 0.45); aura.position.set(0, 0.3, 0.25); g.add(aura);
  return g;
}

export function buildHub() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x080f20);
  scene.fog = new THREE.Fog(0x080f20, 30, 90);
  const S = { scene, labels: [], doors: [], cells: [], onGate: null, onNear: null, nearGate: null, flying: false };
  lights(scene, { sunPos: [6, 16, 10], shadowSize: 16, sun: 1.5, hemi: 0.8, sky: 0xa8c6ff, ground: 0x2a2038 });
  const warm = new THREE.PointLight(COL.ORANGE, 25, 30, 2); warm.position.set(0, 5, 2); scene.add(warm);

  const sg = new THREE.BufferGeometry(); const sp = [];
  for (let i = 0; i < 600; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(120); if (v.y < 4) v.y = Math.abs(v.y) + 4; sp.push(v.x, v.y, v.z); }
  sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 0.5 })));

  const floorTex = canvasTex(1024, 1024, (g, w, h) => {
    g.fillStyle = '#141c30'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(56,225,255,.18)'; g.lineWidth = 2;
    for (let r = 50; r < 512; r += 50) { g.beginPath(); g.arc(512, 512, r, 0, Math.PI * 2); g.stroke(); }
    for (let a = 0; a < 24; a++) { g.beginPath(); g.moveTo(512, 512); g.lineTo(512 + Math.cos(a / 24 * Math.PI * 2) * 512, 512 + Math.sin(a / 24 * Math.PI * 2) * 512); g.stroke(); }
  });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(16, 80), mat(0xffffff, { r: 0.5, m: 0.3, extra: { map: floorTex } }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(16, 0.08, 6, 120), neon(COL.CYAN, 1.6)); rim.rotation.x = Math.PI / 2; scene.add(rim);

  // pedestal with the gauntlet
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.2, 1.2, 32), mat(0x2b354a, { m: 0.6, r: 0.4 })); ped.position.set(0, 0.6, 3); ped.castShadow = true; scene.add(ped);
  const pedRing = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.05, 8, 40), neon(COL.ORANGE, 2)); pedRing.rotation.x = Math.PI / 2; pedRing.position.set(0, 1.2, 3); scene.add(pedRing);
  const gauntlet = makeGauntlet(); gauntlet.position.set(0, 2.5, 3); gauntlet.scale.setScalar(1.3); scene.add(gauntlet);

  // the power core: one cell per mission, lit when that mission is done
  const core = new THREE.Group(); core.position.set(0, 1.2, -10.5); scene.add(core);
  const coreFrame = new THREE.Mesh(new THREE.BoxGeometry(11, 4.2, 0.5), mat(0x1f2840, { m: 0.5, r: 0.5 })); coreFrame.position.y = 2.6; core.add(coreFrame);
  const title = textPlane('POWER CORE', { size: 84, w: 1024, h: 128, pw: 5.6, color: '#ffd9b8' }); title.position.set(0, 4.25, 0.27); core.add(title);
  MISSIONS.forEach((m, i) => {
    const cell = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 2.2, 20), new THREE.MeshStandardMaterial({ color: 0x334055, emissive: 0x000000, roughness: 0.3, transparent: true, opacity: 0.85 }));
    cell.position.set(-4.4 + i * 1.1, 2.3, 0.4); core.add(cell);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.14, 20), mat(0xbfc8d4, { m: 0.9, r: 0.3 }));
    cap.position.set(cell.position.x, 3.45, 0.4); core.add(cap);
    const cap2 = cap.clone(); cap2.position.y = 1.15; core.add(cap2);
    const lbl = textPlane(String(m.id), { size: 90, w: 128, h: 128, pw: 0.5, color: '#ffffff' }); lbl.position.set(cell.position.x, 0.75, 0.48); core.add(lbl);
    S.cells.push({ cell, m });
  });

  // mission doors in an arc in front of the camera
  const doorTex = (m, state) => canvasTex(512, 640, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, 0, h);
    if (state === 'done') { grd.addColorStop(0, '#ffb35c'); grd.addColorStop(1, '#a3480f'); }
    else if (state === 'open') { grd.addColorStop(0, '#3fd7ff'); grd.addColorStop(1, '#0d5f86'); }
    else { grd.addColorStop(0, '#2b3448'); grd.addColorStop(1, '#151b29'); }
    g.fillStyle = grd; roundRect(g, 8, 8, w - 16, h - 16, 40); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 6; roundRect(g, 8, 8, w - 16, h - 16, 40); g.stroke();
    g.fillStyle = state === 'locked' ? '#8b97ab' : '#ffffff';
    g.textAlign = 'center';
    g.font = '800 150px "Exo 2", sans-serif'; g.fillText(String(m.id), w / 2, 200);
    g.font = '800 50px "Exo 2", sans-serif';
    const words = m.title.split(' '); let line = '', y = 320; const lines = [];
    for (const wd of words) { if ((line + ' ' + wd).trim().length > 11) { lines.push(line.trim()); line = wd; } else line += ' ' + wd; }
    lines.push(line.trim()); lines.forEach((l, i) => g.fillText(l, w / 2, y + i * 60));
    g.font = '700 36px "Nunito", sans-serif';
    g.fillText(state === 'locked' ? (m.built ? 'Locked' : 'Coming soon') : state === 'done' ? 'Complete' : 'Tap to start', w / 2, h - 60);
  });
  MISSIONS.forEach((m, i) => {
    const a = -1.45 + (i / (MISSIONS.length - 1)) * 2.9;
    const d = new THREE.Group(); d.position.set(Math.sin(a) * 8.5, 0, -Math.cos(a) * 5); d.lookAt(0, 0, 18); scene.add(d);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.7, 2.6, 0.25), mat(0x3a4660, { m: 0.6, r: 0.4 })); frame.position.y = 1.4; frame.castShadow = true; d.add(frame);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.9), new THREE.MeshBasicMaterial({ map: doorTex(m, 'locked'), toneMapped: false }));
    face.position.set(0, 1.45, 0.14); d.add(face);
    const lamp = glow(COL.CYAN, 1.6, 0); lamp.position.set(0, 2.9, 0.2); d.add(lamp);
    d.traverse(o => { o.userData.onPick = () => S.onGate && S.onGate(m); });
    S.doors.push({ d, face, lamp, m, state: 'locked' });
  });

  S.drawPanels = (progress) => {
    for (const c of S.cells) {
      const lit = !!progress[c.m.id]?.done;
      c.cell.material.color.set(lit ? COL.ORANGE : 0x334055);
      c.cell.material.emissive.set(lit ? COL.ORANGE : 0x000000);
      c.cell.material.emissiveIntensity = lit ? 1.6 : 0;
    }
  };
  S.drawGates = (progress, isOpen) => {
    for (const dr of S.doors) {
      const st = progress[dr.m.id]?.done ? 'done' : isOpen(dr.m) ? 'open' : 'locked';
      if (st !== dr.state) { dr.face.material.map.dispose(); dr.face.material.map = doorTex(dr.m, st); dr.face.material.needsUpdate = true; dr.state = st; }
      dr.lamp.material.opacity = st === 'locked' ? 0 : 0.9;
      dr.lamp.material.color.set(st === 'done' ? COL.ORANGE : COL.CYAN);
    }
  };
  S.resetDrone = () => {};
  S.leave = () => {};
  let t0 = 0;
  S.update = (dt, t) => {
    gauntlet.rotation.y = t * 0.6;
    gauntlet.position.y = 2.5 + Math.sin(t * 1.4) * 0.12;
    pedRing.material.emissiveIntensity = 1.6 + Math.sin(t * 3) * 0.6;
    S.doors.forEach((dr, i) => { if (dr.state !== 'locked') dr.lamp.scale.setScalar(1.4 + Math.sin(t * 3 + i) * 0.3); });
    if (S.orbit) {
      t0 += dt;
      const a = Math.sin(t0 * 0.12) * 0.25;
      E.camera.position.set(Math.sin(a) * 15 * (E.fit || 1), 6.5, Math.cos(a) * 15 * (E.fit || 1) + 3);
      E.camera.userData.look.set(0, 2.2, -2); E.camera.lookAt(E.camera.userData.look);
    }
  };
  return S;
}
