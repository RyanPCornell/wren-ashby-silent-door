// Chapter 5 rooms: the Quillball pitch in deep snow (stands full of cheering students, hoops at both ends,
// a commentary box), and the Starlight common room at night (fire, armchairs, snow at the windows, a clue board).
// Built and painted in code like the other room files.
import * as THREE from 'three';
import * as TX from './tex.js';
import { KIT } from './rooms.js?v=18';
import { makeCastle } from './rooms1.js?v=21';
import { makeQuill } from './hall.js';
const { std, mesh, box, cyl, paint, sign } = KIT;
const rnd = TX.rng(5555), V = (x, y, z) => new THREE.Vector3(x, y, z);
const glowMat = (c, i = 1.5, o = {}) => std(c, Object.assign({ emissive: c, emissiveIntensity: i, roughness: 0.4 }, o));
const brass = () => std('#c9a24a', { metalness: 0.85, roughness: 0.3 });
const sph = (r, w = 16, h = 12) => new THREE.SphereGeometry(r, w, h);
function grp(p, x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; }
const INK = TX.INKS;

function winterSky(w = 1024, h = 512) {
  return paint(w, h, (x) => {
    const gr = x.createLinearGradient(0, 0, 0, h * 0.5); gr.addColorStop(0, '#8a96aa'); gr.addColorStop(1, '#e4e8ee'); x.fillStyle = gr; x.fillRect(0, 0, w, h * 0.5);
    x.fillStyle = '#eef0f4'; x.fillRect(0, h * 0.5, w, h * 0.5);
    for (let k = 0; k < 40; k++) { const cx = rnd() * w, cy = h * (0.05 + rnd() * 0.32); x.fillStyle = `rgba(200,206,218,${0.4 + rnd() * 0.3})`; x.beginPath(); x.ellipse(cx, cy, 70 + rnd() * 90, 14 + rnd() * 10, 0, 0, 7); x.fill(); }
    const ridge = (base, amp, col) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, h * 0.5); for (let i = 0; i <= w; i += 12) x.lineTo(i, h * base - Math.abs(Math.sin(i / 47 + base * 9)) * amp - Math.sin(i / 13) * amp * 0.15); x.lineTo(w, h * 0.5); x.fill(); };
    ridge(0.47, 46, '#b8c0d0'); ridge(0.495, 22, '#d4d8e2');
  });
}
// falling snow in a box that follows nothing (big enough for the pitch)
function snowfall(g, n, box3, speed = 1) {
  const pos = new Float32Array(n * 3), ph = new Float32Array(n);
  for (let i = 0; i < n; i++) { pos[i * 3] = box3[0] + rnd() * (box3[1] - box3[0]); pos[i * 3 + 1] = box3[2] + rnd() * (box3[3] - box3[2]); pos[i * 3 + 2] = box3[4] + rnd() * (box3[5] - box3[4]); ph[i] = rnd() * 6; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.09, map: TX.glowSprite('rgba(255,255,255,1)', 'rgba(255,255,255,0.4)'), transparent: true, depthWrite: false }));
  pts.frustumCulled = false; g.add(pts);
  return (dt, t) => { for (let i = 0; i < n; i++) { let y = pos[i * 3 + 1] - dt * 0.9 * speed; if (y < box3[2]) y = box3[3]; pos[i * 3 + 1] = y; pos[i * 3] += Math.sin(t * 0.7 + ph[i]) * dt * 0.25; } geo.attributes.position.needsUpdate = true; };
}

// a simple cheering spectator (cheap: no skeleton), in an Ink scarf
function fan(g, x, y, z, ink, ry) {
  const f = grp(g, x, y, z); f.rotation.y = ry; f.scale.setScalar(1.3); const coat = std('#' + new THREE.Color(INK[ink].a).lerp(new THREE.Color(rnd() < 0.5 ? '#ffffff' : '#2a2a30'), 0.12 + rnd() * 0.25).getHexString());
  const body = cyl(f, 0.17, 0.2, 0.55, coat, 0, 0.28, 0, 10); body.castShadow = false;
  const head = mesh(f, sph(0.13, 12, 10), std(['#f0c8a8', '#d8a880', '#a87050', '#7a4a30'][(rnd() * 4) | 0]), 0, 0.68, 0); head.castShadow = false;
  const hair = mesh(f, new THREE.SphereGeometry(0.135, 12, 8, 0, 6.3, 0, 1.6), std(['#2a1a10', '#6a3a1a', '#c8a060', '#1a1a1a', '#a04a20'][(rnd() * 5) | 0]), 0, 0.7, -0.01); hair.castShadow = false;
  const scarf = cyl(f, 0.15, 0.15, 0.08, std(INK[ink].b), 0, 0.53, 0, 10); scarf.castShadow = false;
  const arms = [-1, 1].map(s => { const a = grp(f, s * 0.2, 0.48, 0); box(a, 0.08, 0.38, 0.08, coat, 0, -0.17, 0).castShadow = false; a.rotation.z = s * 0.15; return a; });
  f.userData = { arms, ph: rnd() * 6, base: y };
  return f;
}

// ============================================================== A. The Quillball pitch, in the snow
function pitch() {
  const g = new THREE.Group();
  const sky = mesh(g, new THREE.SphereGeometry(180, 40, 20), new THREE.MeshBasicMaterial({ map: winterSky(), side: THREE.BackSide, fog: false }), 0, 0, 0); sky.castShadow = false;
  const snowT = paint(256, 256, (x, w, h) => { x.fillStyle = '#d6dce6'; x.fillRect(0, 0, w, h); for (let k = 0; k < 2500; k++) { x.fillStyle = `rgba(${170 + rnd() * 60},${180 + rnd() * 50},${205 + rnd() * 35},0.5)`; x.fillRect(rnd() * w, rnd() * h, 3, 2); } }, [50, 50]);
  const ground = mesh(g, new THREE.PlaneGeometry(400, 400), std('#ffffff', { map: snowT, roughness: 0.9 })); ground.rotation.x = -Math.PI / 2; ground.castShadow = false;
  // pitch markings: a big oval and a centre circle, in faded gold paint
  const lineM = new THREE.MeshBasicMaterial({ color: 0xd8b870, transparent: true, opacity: 0.55 });
  const oval = mesh(g, new THREE.RingGeometry(1, 1.04, 96), lineM, 0, 0.02, 0); oval.rotation.x = -Math.PI / 2; oval.scale.set(11, 22, 1); oval.castShadow = false;
  const cc = mesh(g, new THREE.RingGeometry(2.4, 2.55, 48), lineM, 0, 0.02, 0); cc.rotation.x = -Math.PI / 2; cc.castShadow = false;
  const lake = mesh(g, new THREE.CircleGeometry(70, 40), std('#c8d8e8', { roughness: 0.15, metalness: 0.2 }), 0, 0.03, -110); lake.rotation.x = -Math.PI / 2; lake.castShadow = false;
  const castle = makeCastle(); castle.position.set(-14, -3.6, -112); castle.scale.setScalar(1.1); g.add(castle); castle.userData.wins.forEach(m => m.opacity = 0.6); castle.userData.glow.intensity = 0.6;
  // hoops at both ends
  const gold = std('#e0b860', { metalness: 0.9, roughness: 0.25 }), hoops = [];
  for (const z of [-20, 20]) for (const [x, y] of [[-6, 7], [0, 9.5], [6, 7]]) { cyl(g, 0.09, 0.11, y, std('#5a3a22'), x, y / 2, z, 8); hoops.push(mesh(g, new THREE.TorusGeometry(1.2, 0.08, 10, 32), gold.clone(), x, y + 1.2, z)); }
  // two stands of tiered benches, full of fans in their Ink scarves
  const benchM = std('#ffffff', TX.wood({ color: '#6a4a30', planks: 3, seed: 121 })), fans = [];
  for (const s of [-1, 1]) {
    const st = grp(g, s * 15, 0, -1);
    for (let r = 0; r < 5; r++) { box(st, 1.1, 0.6 * (r + 1), 22, benchM, s * r * 1.1, 0.3 * (r + 1), 0).castShadow = r === 4; }
    box(st, 0.2, 5.6, 22, benchM, s * 5.4, 2.8, 0);
    const inks = s < 0 ? ['star', 'moss'] : ['ember', 'tide'];
    for (let r = 0; r < 5; r++) for (let k = 0; k < 15; k++) { const fz = -9.8 + k * 1.4; if (rnd() < 0.18 || (s < 0 && r === 1 && Math.abs(fz - 1.0) < 1.8) || (s > 0 && r >= 3 && Math.abs(fz - 3.0) < 2.8)) continue; const ink = inks[(k < 7 ? 0 : 1)];
      fans.push(fan(st, s * r * 1.1 + (rnd() - 0.5) * 0.2, 0.6 * (r + 1), -9.8 + k * 1.4 + (rnd() - 0.5) * 0.3, ink, s < 0 ? Math.PI / 2 : -Math.PI / 2)); }
    // banners on poles behind each stand
    inks.forEach((ink, i) => { const bx = s * 6.0, bz = -6 + i * 12; cyl(st, 0.06, 0.06, 8.5, std('#3a2a1a'), bx, 4.25, bz, 8);
      const b = mesh(st, new THREE.PlaneGeometry(1.6, 4.0), std('#ffffff', { map: TX.banner(ink), transparent: true, alphaTest: 0.1, side: THREE.DoubleSide }), bx - s * 0.05, 6.2, bz + 0.9, s < 0 ? Math.PI / 2 : -Math.PI / 2); b.castShadow = false; });
  }
  // the teachers' canopy on the Ember side, top row
  const can = grp(g, 15 + 4.6, 3.0, 2.0);
  for (const [x, z] of [[-0.9, -1.6], [0.9, -1.6], [-0.9, 1.6], [0.9, 1.6]]) cyl(can, 0.05, 0.05, 2.4, brass(), x, 1.2, z, 6);
  { const cl = new THREE.PointLight('#ffe2c0', 1.4, 7, 1.5); cl.position.set(-3.0, 1.7, 0); can.add(cl); }
  const roof = mesh(can, new THREE.PlaneGeometry(2.2, 3.8), std('#ffffff', { map: TX.stripes('#3b2370', '#e8e2f4', 10), side: THREE.DoubleSide }), 0, 2.45, 0); roof.rotation.x = -Math.PI / 2; roof.castShadow = false;
  // Professor Quibble's commentary box, with a brass speaking-trumpet
  const booth = grp(g, -13.2, 0, -13.5); booth.rotation.y = 0.6;
  for (const [x, z] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]]) cyl(booth, 0.08, 0.08, 3.0, benchM, x, 1.5, z, 6);
  box(booth, 1.9, 0.15, 1.9, benchM, 0, 3.0, 0); box(booth, 1.9, 0.8, 0.08, benchM, 0, 3.45, 0.92);
  sign(booth, 1.6, 0.36, paint(400, 90, (x, w, h) => { x.fillStyle = '#3b2370'; x.fillRect(0, 0, w, h); x.fillStyle = '#f0d890'; x.font = '700 40px Georgia'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('COMMENTARY', w / 2, h / 2 + 2); }), 0, 3.45, 0.97);
  const horn = mesh(booth, new THREE.CylinderGeometry(0.22, 0.04, 0.6, 16, 1, true), brass(), 0.5, 4.0, 0.75); horn.rotation.x = -Math.PI / 2 - 0.3;
  // practice quills on a rack beside the pitch, and the two match quills laid out at centre
  const quills = [];
  for (let k = 0; k < 2; k++) { const q = grp(g, -1.2 + k * 2.4, 0.62, 3.2); const qm = makeQuill(0.75); qm.rotation.x = Math.PI / 2; q.add(qm); qm.traverse(m => { if (m.isMesh) { m.castShadow = true; if (m.material.emissiveIntensity > 0.5) m.material.emissiveIntensity = 0.06; } }); quills.push(q);
    for (const z of [2.4, 4.0]) { box(g, 0.06, 0.5, 0.06, std('#6a4a2a'), -1.2 + k * 2.4 - 0.12, 0.25, z); box(g, 0.06, 0.5, 0.06, std('#6a4a2a'), -1.2 + k * 2.4 + 0.12, 0.25, z); box(g, 0.34, 0.05, 0.08, std('#6a4a2a'), -1.2 + k * 2.4, 0.5, z); } }
  // snow-heavy pines around the edges
  const bark = std('#4a3424'), pine = std('#2e4a3a'), snowM = std('#dfe4ec');
  for (const [x, z, s] of [[-26, -18, 1.6], [-28, 6, 1.9], [-24, 20, 1.4], [26, -16, 1.7], [29, 4, 2.0], [25, 18, 1.5], [-10, 30, 1.6], [8, 31, 1.8], [-34, -4, 1.5], [34, 12, 1.6]]) {
    const t = grp(g, x, 0, z); t.scale.setScalar(s); cyl(t, 0.15, 0.2, 1.2, bark, 0, 0.6, 0, 8);
    for (let k = 0; k < 3; k++) { mesh(t, new THREE.ConeGeometry(1.3 - k * 0.32, 1.6, 9), pine, 0, 1.4 + k * 0.9, 0); mesh(t, new THREE.ConeGeometry(1.0 - k * 0.28, 0.5, 9), snowM, 0, 2.0 + k * 0.9, 0); } }
  g.add(new THREE.HemisphereLight(0xdfe6f2, 0x8a90a0, 0.75));
  const sun = new THREE.DirectionalLight(0xfff0e0, 1.05); sun.position.set(-18, 26, 16); sun.target.position.set(0, 0, 0); g.add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); { const c = sun.shadow.camera; c.left = c.bottom = -24; c.right = c.top = 24; c.far = 90; } sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
  const snow = snowfall(g, 2200, [-30, 30, 0, 22, -30, 24]);
  const cheer = { k: 0.25 };
  const tick = (dt, t) => { snow(dt, t);
    fans.forEach(f => { const u = f.userData, c = cheer.k; f.position.y = u.base + Math.max(0, Math.sin(t * 7 + u.ph)) * 0.12 * c; u.arms.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * (0.15 + c * (1.8 + Math.sin(t * 9 + u.ph + i) * 0.5)); }); }); };
  return {
    g, tick, quills, hoops, cheer, castle,
    spots: { wren: [-1.2, 0, 4.9, Math.PI], cordelia: [1.2, 0, 4.9, Math.PI], theo: [-3.0, 0, 6.0, Math.PI - 0.3], mibs: [-3.8, 0, 6.6, Math.PI - 0.5], ada: [-2.4, 0, 6.8, Math.PI - 0.2],
      wexley: [0, 0, 1.4, 0], quibble: [-13.0, 3.08, -13.3, 0.6 + Math.PI * 0.0], ashgrove: [19.0, 3.0, 1.4, -Math.PI / 2], nightingale: [19.1, 3.0, 2.8, -Math.PI / 2],
      friendsStand: [-15.9, 1.2, 1.0, Math.PI / 2] },
    shots: { open: [[2.5, 3.0, 16.5], [0, 4.5, -12]], wide: [[-4, 2.2, 16], [2, 5, -14]], line: [[0.0, 1.5, 1.8], [0, 1.25, 5.2]], wexley: [[0.2, 1.6, 3.6], [0, 1.6, 1.4]],
      wren: [[-0.75, 1.45, 3.4], [-1.2, 1.25, 4.9]], cordelia: [[0.75, 1.5, 3.4], [1.2, 1.3, 4.9]], friends: [[-1.6, 1.55, 3.4], [-3.1, 1.2, 6.3]],
      quibble: [[-11.4, 4.4, -11.4], [-13.0, 4.5, -13.3]], teachers: [[15.6, 4.4, 1.9], [19.0, 4.4, 2.1]], stands: [[6, 2.0, 8], [-15, 3.5, -2]], standsE: [[-6, 2.0, 8], [15, 3.5, -2]],
      friendsStand: [[-12.4, 2.6, 0.2], [-15.9, 2.6, 1.0]], sky: [[0, 2.5, 14], [0, 12, -10]],
      spell: [[-1.6, 1.7, 7.6], [0, 5, -12]], hoops: [[0.5, 2.6, -4], [0, 9, -20]], hoopsE: [[3.2, 7.8, 3.5], [0.6, 10.2, 17]], goalS: [[-3.2, 7.8, -3.5], [-0.3, 10.2, -17]] },
  };
}

// ============================================================== B. The Starlight common room (a round tower room), at night
function common() {
  const g = new THREE.Group(), R0 = 5.2, H = 4.6, S = INK.star;
  const floor = mesh(g, new THREE.CircleGeometry(R0, 48), std('#ffffff', TX.wood({ color: '#5a3a24', planks: 8, seed: 131, repeat: [3, 3] }))); floor.rotation.x = -Math.PI / 2; floor.castShadow = false;
  const rug = mesh(g, new THREE.CircleGeometry(2.3, 40), std('#ffffff', { map: paint(512, 512, (x, w, h) => { x.fillStyle = S.a; x.fillRect(0, 0, w, h); x.strokeStyle = S.b; x.lineWidth = 10; for (const r of [240, 200, 120]) { x.beginPath(); x.arc(256, 256, r, 0, 7); x.stroke(); }
    x.fillStyle = S.b; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; x.beginPath(); x.arc(256 + Math.cos(a) * 160, 256 + Math.sin(a) * 160, 9, 0, 7); x.fill(); } }) }), 0, 0.012, 0.3); rug.rotation.x = -Math.PI / 2; rug.castShadow = false;
  const wallT = TX.stone({ color: '#4a4258', rows: 8, repeat: [6, 2], seed: 133, strength: 4 });
  const wall = mesh(g, new THREE.CylinderGeometry(R0, R0, H, 48, 1, true), std('#ffffff', Object.assign({}, wallT, { side: THREE.BackSide })), 0, H / 2, 0); wall.castShadow = false;
  const ceil = mesh(g, new THREE.CircleGeometry(R0, 48), std('#ffffff', { map: paint(512, 512, (x, w, h) => { x.fillStyle = '#1a1438'; x.fillRect(0, 0, w, h); for (let k = 0; k < 220; k++) { x.fillStyle = `rgba(255,245,220,${0.3 + rnd() * 0.7})`; x.beginPath(); x.arc(rnd() * w, rnd() * h, rnd() * 2 + 0.6, 0, 7); x.fill(); } }), emissive: 0xffffff, emissiveIntensity: 0.15 }), 0, H, 0); ceil.rotation.x = Math.PI / 2; ceil.castShadow = false;
  // the fireplace on the north wall
  const fs = std('#ffffff', TX.stone({ color: '#6a6070', rows: 4, seed: 135, strength: 5 }));
  const fp = grp(g, 0, 0, -R0 + 0.45);
  box(fp, 2.6, 0.25, 0.9, fs, 0, 1.75, 0.1); for (const s of [-1, 1]) box(fp, 0.45, 1.65, 0.7, fs, s * 1.05, 0.82, 0); box(fp, 2.0, 1.0, 0.6, fs, 0, 2.4, -0.05);
  box(fp, 1.6, 1.4, 0.1, std('#100c10'), 0, 0.72, -0.25);
  const flames = []; for (let k = 0; k < 5; k++) { const f = mesh(fp, new THREE.ConeGeometry(0.16 + rnd() * 0.08, 0.6 + rnd() * 0.3, 8), glowMat(['#ffb040', '#ff7a2a', '#ffd070'][k % 3], 2.5, { transparent: true, opacity: 0.9 }), -0.45 + k * 0.22, 0.45, -0.05); f.castShadow = false; f.userData.ph = rnd() * 6; flames.push(f); }
  for (let k = 0; k < 3; k++) { const l = cyl(fp, 0.07, 0.07, 1.0, std('#4a2e1a'), -0.2 + k * 0.2, 0.15, 0, 8); l.rotation.z = Math.PI / 2; l.rotation.y = k * 0.4 - 0.4; }
  const fireL = new THREE.PointLight('#ff9a50', 6, 9, 1.6); fireL.position.set(0, 0.8, -R0 + 1.3); g.add(fireL);
  // a garland and two poinsettias on the mantel, and a starlight banner above
  for (let k = 0; k < 9; k++) mesh(fp, sph(0.07, 8, 6), std(k % 2 ? '#2a5a34' : '#3a6a3a'), -1.2 + k * 0.3, 1.86 - Math.sin(k / 8 * Math.PI) * 0.12, 0.5).castShadow = false;
  for (const s of [-1, 1]) { const pt = grp(fp, s * 1.1, 1.88, 0.25); cyl(pt, 0.1, 0.08, 0.16, std('#8a5a3a'), 0, 0.08, 0, 10); for (let k = 0; k < 6; k++) { const lf = mesh(pt, new THREE.ConeGeometry(0.05, 0.2, 4), std('#c8202a'), Math.cos(k) * 0.08, 0.22, Math.sin(k) * 0.08); lf.rotation.z = Math.cos(k) * 0.9; lf.rotation.x = Math.sin(k) * 0.9; } }
  const ban = mesh(g, new THREE.PlaneGeometry(1.2, 3.0), std('#ffffff', { map: TX.banner('star'), transparent: true, alphaTest: 0.1 }), 2.9, 2.6, -R0 + 1.0, -0.55); ban.castShadow = false;
  // armchairs and a sofa round the fire
  const velvet = std('#4a2a6a', { roughness: 0.9 }), wood = std('#4a2e1a');
  function armchair(x, z, ry) { const c = grp(g, x, 0, z); c.rotation.y = ry; box(c, 0.8, 0.4, 0.5, velvet, 0, 0.3, -0.125); box(c, 0.8, 0.75, 0.16, velvet, 0, 0.75, -0.32); for (const s of [-1, 1]) box(c, 0.14, 0.32, 0.5, velvet, s * 0.38, 0.58, -0.125); for (const s of [-1, 1]) for (const t of [-1, 1]) box(c, 0.06, 0.1, 0.06, wood, s * 0.33, 0.05, -0.125 + t * 0.2); return c; }
  armchair(-1.6, -2.4, 0.5); armchair(1.6, -2.4, -0.5);
  const sofa = grp(g, 0, 0, 0.9); box(sofa, 2.2, 0.4, 0.55, velvet, 0, 0.3, 0.125); box(sofa, 2.2, 0.7, 0.18, velvet, 0, 0.72, 0.36); for (const s of [-1, 1]) box(sofa, 0.16, 0.3, 0.55, velvet, s * 1.1, 0.6, 0.125); sofa.rotation.y = 0;
  // a low table with cocoa
  box(g, 1.1, 0.06, 0.6, wood, 0, 0.42, -0.9); for (const s of [-1, 1]) for (const t of [-1, 1]) box(g, 0.05, 0.4, 0.05, wood, s * 0.48, 0.2, -0.9 + t * 0.24);
  for (let k = 0; k < 4; k++) { const m = cyl(g, 0.045, 0.04, 0.09, std(['#e8e0d0', '#c8b8e8', '#e8c8c0', '#c8e0d0'][k]), -0.36 + k * 0.24, 0.5, -0.9 + (k % 2 ? 0.08 : -0.08), 10); m.castShadow = false; }
  // windows with snow outside
  const winT = paint(256, 512, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0e1430'); gr.addColorStop(1, '#2a3460'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    for (let k = 0; k < 160; k++) { x.fillStyle = `rgba(255,255,255,${0.4 + rnd() * 0.6})`; x.beginPath(); x.arc(rnd() * w, rnd() * h, 1 + rnd() * 2.5, 0, 7); x.fill(); }
    x.fillStyle = '#e8ecf4'; x.fillRect(0, h - 40, w, 40); x.strokeStyle = '#2a2030'; x.lineWidth = 10; x.strokeRect(0, 0, w, h); x.beginPath(); x.moveTo(w / 2, 0); x.lineTo(w / 2, h); x.moveTo(0, h * 0.45); x.lineTo(w, h * 0.45); x.stroke(); });
  for (const a of [-1.15, 1.15, Math.PI - 0.6, Math.PI + 0.6]) { const w = mesh(g, new THREE.PlaneGeometry(0.9, 1.8), new THREE.MeshBasicMaterial({ map: winT }), Math.sin(a) * (R0 - 0.06), 2.2, -Math.cos(a) * (R0 - 0.06), -a); w.castShadow = false; }
  // bookshelves, and the clue board on the west wall
  const clueC = document.createElement('canvas'); clueC.width = 512; clueC.height = 640; const cx = clueC.getContext('2d'), clueT = new THREE.CanvasTexture(clueC); clueT.colorSpace = THREE.SRGBColorSpace;
  const board = { lines: [], title: 'WHO HEXED THE QUILL?', draw() { cx.fillStyle = '#efe2c2'; cx.fillRect(0, 0, 512, 640); cx.strokeStyle = '#6a4a2a'; cx.lineWidth = 14; cx.strokeRect(7, 7, 498, 626);
      cx.fillStyle = '#3b2370'; cx.font = '700 34px Georgia'; cx.textAlign = 'center'; cx.fillText(this.title, 256, 70); cx.textAlign = 'left'; cx.font = 'italic 27px Georgia'; cx.fillStyle = '#2a1a10';
      this.lines.forEach((l, i) => { cx.fillText('· ' + l, 34, 132 + i * 52, 450); }); clueT.needsUpdate = true; } };
  board.draw();
  const bd = grp(g, -R0 + 0.12, 1.8, 0.4); bd.rotation.y = Math.PI / 2; box(bd, 1.5, 1.85, 0.05, wood, 0, 0, -0.03); sign(bd, 1.36, 1.7, clueT, 0, 0, 0.01);
  const shelfT = paint(512, 512, (x, w, h) => { x.fillStyle = '#2a1a10'; x.fillRect(0, 0, w, h); for (let r = 0; r < 5; r++) { let px = 6; while (px < w - 10) { const bw = 12 + rnd() * 20, bh = 70 + rnd() * 20; x.fillStyle = ['#6a2a2a', '#2a3a5a', '#3a4a2a', '#5a3a1a', '#3b2370', '#7a6a4a'][(rnd() * 6) | 0]; x.fillRect(px, r * 102 + 96 - bh, bw - 2, bh); px += bw; } x.fillStyle = '#4a2e1a'; x.fillRect(0, r * 102 + 92, w, 10); } });
  for (const a of [Math.PI / 2 + 0.75, -Math.PI / 2 - 0.75]) { const s = mesh(g, new THREE.PlaneGeometry(1.8, 2.6), std('#ffffff', { map: shelfT }), Math.sin(a) * (R0 - 0.08), 1.3, -Math.cos(a) * (R0 - 0.08), -a); s.castShadow = false; }
  // the door, with the Ink's name carved above it (the word can go missing)
  const doorA = Math.PI; const door = grp(g, 0, 0, R0 - 0.08); door.rotation.y = Math.PI;
  box(door, 1.3, 2.4, 0.08, std('#ffffff', TX.wood({ color: '#4a2c18', planks: 4, seed: 137 })), 0, 1.2, 0); mesh(door, sph(0.05, 8, 6), brass(), 0.45, 1.1, 0.06);
  const nameC = document.createElement('canvas'); nameC.width = 512; nameC.height = 96; const nx = nameC.getContext('2d'), nameT = new THREE.CanvasTexture(nameC); nameT.colorSpace = THREE.SRGBColorSpace;
  const doorSign = { set(text, fade = 1) { nx.fillStyle = '#2a1a3a'; nx.fillRect(0, 0, 512, 96); nx.strokeStyle = '#d9d4f2'; nx.lineWidth = 5; nx.strokeRect(5, 5, 502, 86); nx.fillStyle = '#e8e2f8'; nx.font = '700 44px Georgia'; nx.textAlign = 'center'; nx.textBaseline = 'middle'; nx.fillText(text, 256, 50);
      if (fade < 1) { const W = nx.measureText(text).width, x0 = 256 - W / 2 + nx.measureText('STARL').width, wI = nx.measureText('I').width; nx.fillStyle = `rgba(42,26,58,${1 - fade})`; nx.fillRect(x0 - 1, 22, wI + 2, 56); }
      nameT.needsUpdate = true; } };
  doorSign.set('STARLIGHT INK'); sign(door, 1.5, 0.28, nameT, 0, 2.65, 0.05);
  g.add(new THREE.HemisphereLight(0x8a7ac8, 0x3a2418, 0.55));
  const lamp = new THREE.PointLight('#ffd8a0', 1.6, 8, 1.6); lamp.position.set(-2.8, 2.6, 2.4); g.add(lamp);
  const key = new THREE.DirectionalLight(0xffc890, 0.6); key.position.set(0, 4, -4); key.target.position.set(0, 0, 1); g.add(key, key.target);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024); { const c = key.shadow.camera; c.left = c.bottom = -6; c.right = c.top = 6; c.far = 20; } key.shadow.bias = -0.0006;
  const tick = (dt, t) => { flames.forEach(f => { f.scale.set(1, 0.85 + Math.sin(t * 9 + f.userData.ph) * 0.15 + Math.sin(t * 23 + f.userData.ph) * 0.06, 1); }); fireL.intensity = 5.4 + Math.sin(t * 11) * 0.5 + Math.sin(t * 17) * 0.4; };
  return {
    g, tick, board, doorSign,
    // seated spots: [x, -, z, ry] = where the hips go; ch5 sitAt() uses the seat top, 0.5
    spots: { wren: [-1.59, 0, -2.38, 0.5], ada: [1.59, 0, -2.38, -0.5], theo: [-0.5, 0, 0.86, Math.PI], mibs: [0.5, 0, 0.86, Math.PI], cordelia: [0, 0, 3.6, Math.PI] },
    shots: { open: [[0.3, 2.2, 3.9], [0, 1.0, -3.5]], fire: [[0.3, 1.1, -1.4], [0, 0.8, -4.6]], board: [[-2.9, 1.8, 0.5], [-R0, 1.8, 0.4]], friends: [[0.6, 1.3, -3.6], [-0.2, 0.95, 0.2]],
      wren: [[-0.7, 1.25, -1.3], [-1.6, 1.0, -2.35]], ada: [[0.7, 1.25, -1.3], [1.6, 1.0, -2.35]], sofa: [[0.1, 1.2, -1.2], [0, 0.95, 0.85]], door: [[0.0, 1.7, 1.6], [0, 2.5, R0]], window: [[-1.6, 1.8, 1.0], [-3.9, 2.0, 2.8]] },
  };
}

export function buildRooms5() { return { pitch: pitch(), common: common() }; }
