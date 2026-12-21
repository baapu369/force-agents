// Props for Mission 3 (Grip Wars): a swing, four surface lanes, the block-and-spring-balance bench, a scanner.
import { THREE, mat, glow, canvasTex, textPlane } from '../engine.js';
import { neon, COL } from './arena.js';

const SURF = {
  ice: { name: 'Ice', color: 0xbfeeff, rough: 0.05, metal: 0.4, rate: 0.8 },
  wood: { name: 'Wood', color: 0x9a6435, rough: 0.6, metal: 0, rate: 0.4 },
  carpet: { name: 'Carpet', color: 0x8c1d3a, rough: 1, metal: 0, rate: 0.2 },
  sand: { name: 'Sandpaper', color: 0xb59a6a, rough: 1, metal: 0, rate: 0.1 },
};
export { SURF };

function surfTex(kind) {
  return canvasTex(256, 1024, (g, w, h) => {
    const c = '#' + new THREE.Color(SURF[kind].color).getHexString();
    g.fillStyle = c; g.fillRect(0, 0, w, h);
    if (kind === 'wood') { g.strokeStyle = 'rgba(60,30,10,.35)'; g.lineWidth = 3; for (let x = 10; x < w; x += 24) { g.beginPath(); g.moveTo(x, 0); for (let y = 0; y < h; y += 40) g.lineTo(x + Math.sin(y / 60) * 6, y); g.stroke(); } }
    if (kind === 'carpet' || kind === 'sand') { for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '0,0,0' : '255,255,255'},${Math.random() * 0.18})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } }
    if (kind === 'ice') { g.strokeStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 25; i++) { g.beginPath(); const x = Math.random() * w, y = Math.random() * h; g.moveTo(x, y); g.lineTo(x + (Math.random() - .5) * 120, y + (Math.random() - .5) * 120); g.stroke(); } }
  });
}

export function buildM3(A) {
  const P = {};
  const root = new THREE.Group(); A.scene.add(root); P.root = root;

  // ---------- swing at (-8, 0, -5), swinging along z ----------
  const swing = new THREE.Group(); swing.position.set(-8, 0, -5); root.add(swing); P.swing = swing;
  const pole = mat(0xffc93c, { m: 0.5, r: 0.4 });
  for (const x of [-1.6, 1.6]) for (const z of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 4.3, 10), pole);
    leg.position.set(x, 2, z * 0.6); leg.rotation.x = z * 0.28; swing.add(leg);
  }
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 3.5, 10), pole); bar.rotation.z = Math.PI / 2; bar.position.y = 4.1; swing.add(bar);
  const pivot = new THREE.Group(); pivot.position.y = 4.1; swing.add(pivot); P.pivot = pivot;
  const ropeM = mat(0xc8a66b, { r: 0.9 });
  for (const x of [-0.45, 0.45]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 3, 6), ropeM); r.position.set(x, -1.5, 0); pivot.add(r); }
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.1, 0.45), mat(0xff7a1a, { r: 0.5 })); seat.position.y = -3; seat.castShadow = true; pivot.add(seat);
  // a little rider, the training robot
  const bot = new THREE.Group(); bot.position.y = -2.62; pivot.add(bot);
  const bb = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.55, 0.38), mat(0x4be3a0, { r: 0.4 })); bot.add(bb);
  const bh = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 10), mat(0xdde6ee, { m: 0.6, r: 0.3 })); bh.position.y = 0.45; bot.add(bh);
  const be = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.05), neon(COL.CYAN, 2)); be.position.set(0, 0.47, 0.2); bot.add(be);
  // the amplitude line markers: two posts at the angle you must keep reaching
  const lineM = new THREE.MeshBasicMaterial({ color: 0x4be3a0, transparent: true, opacity: 0.7 });
  P.ampMarks = [];
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.05, 0.05), lineM); swing.add(m); P.ampMarks.push({ m, s }); }
  P.setAmpLine = (ang) => P.ampMarks.forEach(({ m, s }) => { m.position.set(0, 4.1 - Math.cos(ang) * 3, s * Math.sin(ang) * 3); });
  P.setAmpLine(0.5);

  // ---------- four surface lanes from z = 6 to z = -10 ----------
  const lanes = new THREE.Group(); root.add(lanes); P.lanes = lanes;
  P.lane = {};
  const kinds = ['ice', 'wood', 'carpet', 'sand'];
  kinds.forEach((k, i) => {
    const x = -4.5 + i * 3;
    const tex = surfTex(k);
    const L = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 16.5), new THREE.MeshStandardMaterial({ map: tex, roughness: SURF[k].rough, metalness: SURF[k].metal, envMapIntensity: 1 }));
    L.rotation.x = -Math.PI / 2; L.position.set(x, 0.015, -2); L.receiveShadow = true; lanes.add(L);
    const label = textPlane(SURF[k].name, { size: 80, w: 512, h: 128, pw: 2.2, color: '#ffffff', bg: 'rgba(10,15,30,.8)' }); label.position.set(x, 1.4, 6.8); lanes.add(label);
    const puck = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.18, 24), mat(0x222831, { m: 0.5, r: 0.3 }));
    puck.castShadow = true; lanes.add(puck);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.03, 6, 24), neon(COL.ORANGE, 1.5)); ring.rotation.x = Math.PI / 2; ring.position.y = 0.1; puck.add(ring);
    const tgt = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.6, 32), new THREE.MeshBasicMaterial({ color: COL.GOLD, transparent: true, opacity: 0.85, side: THREE.DoubleSide }));
    tgt.rotation.x = -Math.PI / 2; tgt.position.set(x, 0.03, 0); tgt.visible = false; lanes.add(tgt);
    const tag = glow(COL.GOLD, 1.2, 0.6); tag.position.y = 0.3; tgt.add(tag);
    P.lane[k] = { x, puck, tgt };
  });
  // metre marks along the left edge of each lane
  const tickM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 });
  for (let m = 1; m <= 15; m++) for (const k of kinds) {
    const t = new THREE.Mesh(new THREE.PlaneGeometry(m % 2 ? 0.25 : 0.5, 0.05), tickM); t.rotation.x = -Math.PI / 2; t.position.set(P.lane[k].x - 1.1, 0.025, 6 - m); lanes.add(t);
  }
  for (let m = 2; m <= 14; m += 2) { const n = textPlane(m + ' m', { size: 90, w: 256, h: 128, pw: 0.9, color: '#ffffff' }); n.rotation.x = -Math.PI / 2; n.position.set(-6.4, 0.03, 6 - m); lanes.add(n); }
  P.pucksHome = () => kinds.forEach(k => { P.lane[k].puck.position.set(P.lane[k].x, 0.09, 6); P.lane[k].tgt.visible = false; });
  P.pucksHome();

  // ---------- block test bench at (8, 0, 6) ----------
  const bench = new THREE.Group(); bench.position.set(8, 0, 6); root.add(bench); P.bench = bench;
  const table = new THREE.Mesh(new THREE.BoxGeometry(6, 0.9, 1.8), mat(0x2d3850, { r: 0.5, m: 0.4 })); table.position.y = 0.45; table.castShadow = true; bench.add(table);
  const woodTop = new THREE.Mesh(new THREE.BoxGeometry(6, 0.04, 1.6), new THREE.MeshStandardMaterial({ map: surfTex('wood'), roughness: 0.6 })); woodTop.position.y = 0.92; bench.add(woodTop);
  const sandStrip = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.02, 1.0), new THREE.MeshStandardMaterial({ map: surfTex('sand'), roughness: 1 })); sandStrip.position.set(-0.6, 0.95, 0); sandStrip.visible = false; bench.add(sandStrip); P.sandStrip = sandStrip;
  const block = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.4, 0.7), new THREE.MeshStandardMaterial({ map: surfTex('wood'), roughness: 0.7, color: 0xd7a06a }));
  block.castShadow = true; bench.add(block); P.block = block;
  const balance = new THREE.Group(); bench.add(balance); P.balance = balance;
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.0, 14), mat(0xd9dde4, { m: 0.8, r: 0.3 })); tube.rotation.z = Math.PI / 2; balance.add(tube);
  const scaleBack = textPlane('0  2  4  6  8  10  12 N', { size: 34, w: 512, h: 64, pw: 1.0, color: '#111111', bg: '#f4f4f4' }); scaleBack.position.set(0, 0.12, 0.09); balance.add(scaleBack);
  const pointer = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.16, 0.03), new THREE.MeshBasicMaterial({ color: 0xff3333 })); pointer.position.set(-0.45, 0.12, 0.12); balance.add(pointer); P.pointer = pointer;
  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.02, 6, 14), mat(0xd9dde4, { m: 0.9 })); hook.position.x = -0.6; balance.add(hook);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.03, 6, 14), neon(COL.ORANGE, 1.4)); handle.position.x = 0.62; handle.rotation.y = Math.PI / 2; balance.add(handle);
  const string = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1, 6), mat(0xffffff)); string.rotation.z = Math.PI / 2; bench.add(string); P.string = string;
  P.setBlock = (onEnd, x = -1.6) => {
    P.blockEnd = onEnd;
    block.rotation.set(0, 0, onEnd ? Math.PI / 2 : 0);
    const h = onEnd ? 1.2 : 0.4;
    block.position.set(x, 0.94 + h / 2, 0);
  };
  P.setPull = (blockX, reading) => {
    const w = P.blockEnd ? 0.4 : 1.2;
    const frontX = blockX + w / 2;
    const balX = frontX + 0.6 + 0.6 + Math.min(12, reading) * 0.05;
    balance.position.set(balX, 1.15, 0);
    string.scale.y = balX - 0.6 - frontX; string.position.set((frontX + balX - 0.6) / 2, 1.15, 0);
    pointer.position.x = -0.45 + Math.min(12, reading) / 12 * 0.9;
  };
  P.setBlock(false); P.setPull(-1.6, 0);

  // ---------- scanner for the countdown ----------
  const holo = new THREE.Group(); holo.position.set(0, 3.2, 0); root.add(holo); P.holo = holo;
  const holoBase = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.6, 0.3, 32), neon(0x39ffb0, 1)); holoBase.position.y = -3.05; holo.add(holoBase);
  let holoText = textPlane('', { size: 80, w: 1024, h: 256, pw: 6 }); holo.add(holoText);
  P.setHolo = (txt) => { const t = textPlane(txt, { size: 72, w: 1024, h: 256, pw: 6, color: '#c8ffe9', bg: 'rgba(10,60,50,.55)' }); holo.remove(holoText); holoText.geometry.dispose(); holoText.material.map.dispose(); holoText = t; holo.add(t); };
  // an oil slick on the floor for the story
  const oil = new THREE.Mesh(new THREE.CircleGeometry(5, 48), new THREE.MeshPhysicalMaterial({ color: 0x0c1f1a, roughness: 0.02, metalness: 0.6, clearcoat: 1, transparent: true, opacity: 0.85, iridescence: 1 }));
  oil.rotation.x = -Math.PI / 2; oil.position.set(0, 0.012, 0); oil.scale.set(1, 0.8, 1); root.add(oil); P.oil = oil;

  P.only = (...keys) => { const map = { swing, lanes, bench, holo, oil }; for (const [k, g] of Object.entries(map)) g.visible = keys.includes(k); };
  P.tick = () => {};
  return P;
}
