// Villains for Missions 2 and 3, built like Baron Still but with their own colours and crowns.
// Each has userData: hit(), setMood(m), tick(dt, t), setPower(k 0..1) which makes them glow and grow.
import { THREE, mat, glow } from '../engine.js';
import { neon } from './arena.js';

const KINDS = {
  magneta: { armour: 0x4a0f1e, trim: 0xd9dde4, glow: 0xff3a5c, cape: 0xa0214a, capeE: 0x3a0818 },
  slick: { armour: 0x0e2b2b, trim: 0x9ff5d6, glow: 0x39ffb0, cape: 0x147a64, capeE: 0x06261f },
};

export function makeVillain(kind) {
  const K = KINDS[kind];
  const g = new THREE.Group();
  const armour = mat(K.armour, { r: 0.2, m: 0.85, env: 1.5 });
  const trim = mat(K.trim, { r: 0.2, m: 0.9 });
  const gl = neon(K.glow, 2.4);
  const body = new THREE.Group(); g.add(body);
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.55, 0.9, 6, 18), armour); torso.position.y = 1.35; torso.castShadow = true; body.add(torso);
  const skirt = new THREE.Mesh(new THREE.ConeGeometry(0.85, 1.1, 24, 1, true), armour); skirt.position.y = 0.7; body.add(skirt);
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.2), gl); core.position.set(0, 1.55, 0.55); body.add(core);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.45, 28, 18), armour); head.position.y = 2.5; head.castShadow = true; body.add(head);
  const visor = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.05, 6, 20, Math.PI), gl); visor.position.set(0, 2.5, 0.36); visor.rotation.z = Math.PI; body.add(visor);
  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), gl); eye.position.set(sx * 0.15, 2.58, 0.41); body.add(eye);
    const pad = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), trim); pad.position.set(sx * 0.72, 1.95, 0); pad.rotation.z = -sx * 0.4; body.add(pad);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.7, 4, 10), armour); arm.position.set(sx * 0.85, 1.4, 0.15); arm.rotation.z = sx * 0.5; arm.rotation.x = -0.4; body.add(arm);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 8), gl); hand.position.set(sx * 1.08, 1.0, 0.45); body.add(hand);
  }
  // crown: a horseshoe magnet for Magneta, an oil drop for Slick
  if (kind === 'magneta') {
    const shoe = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.1, 10, 24, Math.PI), mat(0xd8203a, { r: 0.35 }));
    shoe.position.set(0, 3.0, 0); body.add(shoe);
    for (const sx of [-1, 1]) { const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.22, 12), trim); tip.position.set(sx * 0.32, 2.88, 0); body.add(tip); }
  } else {
    const drop = new THREE.Group(); drop.position.set(0, 3.05, 0); body.add(drop);
    const dm = new THREE.MeshPhysicalMaterial({ color: 0x163c34, roughness: 0.05, metalness: 0.2, clearcoat: 1, emissive: 0x0a3a2c });
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 12), dm); drop.add(s);
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.4, 18), dm); c.position.y = 0.26; drop.add(c);
    for (let i = 0; i < 5; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), dm); d.position.set(Math.sin(i * 1.3) * 0.5, 1.9 - i * 0.12, Math.cos(i * 1.3) * 0.3); d.userData.drip = i; body.add(d); }
  }
  const cape = new THREE.Mesh(new THREE.ConeGeometry(1.0, 2.3, 24, 1, true, Math.PI * 0.15, Math.PI * 1.7),
    new THREE.MeshStandardMaterial({ color: K.cape, emissive: K.capeE, transparent: true, opacity: 0.75, side: THREE.DoubleSide, roughness: 0.3 }));
  cape.position.set(0, 1.3, -0.12); cape.rotation.y = Math.PI; body.add(cape);
  const aura = glow(K.glow, 4.5, 0.35); aura.position.y = 1.6; g.add(aura);
  const shield = new THREE.Mesh(new THREE.SphereGeometry(1.8, 32, 20), new THREE.MeshBasicMaterial({ color: K.glow, transparent: true, opacity: 0.1, depthWrite: false, blending: THREE.AdditiveBlending }));
  shield.position.y = 1.7; g.add(shield);
  let flash = 0, mood = 'grumpy', power = 0.4;
  g.userData.hit = () => { flash = 1; };
  g.userData.setMood = (m) => { mood = m; };
  g.userData.setPower = (k) => { power = k; };
  g.userData.tick = (dt, t) => {
    head.rotation.y = Math.sin(t * 0.8) * 0.3;
    cape.rotation.z = Math.sin(t * 1.4) * 0.05;
    core.rotation.y += dt * 2;
    flash = Math.max(0, flash - dt * 2.5);
    gl.emissiveIntensity = 2 + power * 3 + flash * 6 + (mood === 'laugh' ? Math.sin(t * 20) * 1.2 : 0);
    shield.material.opacity = 0.06 + power * 0.18 + flash * 0.4;
    aura.scale.setScalar(3.5 + power * 4);
    body.children.forEach(o => { if (o.userData.drip !== undefined) { o.position.y -= dt * 0.6; if (o.position.y < 0.1) o.position.y = 1.9; } });
  };
  return g;
}
