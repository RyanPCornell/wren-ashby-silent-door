// Chapter 3 rooms: Professor Quibble's Spellcraft classroom, the Greenwords glasshouse, the castle grounds
// (the Quillcraft lawn and the Beastlore paddock), and the Grand Staircase, which Wren can explore on foot.
// Built and painted in code like rooms.js and rooms1.js. Each room is a Group with lights, named spots,
// camera shots and (where something moves) a tick(dt, t). Props that the story moves are exported makers.
import * as THREE from 'three';
import * as TX from './tex.js';
import { KIT } from './rooms.js?v=12';
import { makeCastle } from './rooms1.js?v=15';
import { makeQuill } from './hall.js';
const { std, mesh, box, cyl, paint, sign, windowOn, books, lights, speckle } = KIT;
const rnd = TX.rng(3333), V = (x, y, z) => new THREE.Vector3(x, y, z);
const glowMat = (c, i = 1.5, o = {}) => std(c, Object.assign({ emissive: c, emissiveIntensity: i, roughness: 0.4 }, o));
const brass = () => std('#c9a24a', { metalness: 0.85, roughness: 0.3 });
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const sph = (r, w = 16, h = 12) => new THREE.SphereGeometry(r, w, h);
function grp(p, x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; }

// ---------------------------------------------------------------- painted skies and grounds
function daySky(w = 1024, h = 512, o = {}) {
  return paint(w, h, (x) => {
    const gr = x.createLinearGradient(0, 0, 0, h * 0.5); gr.addColorStop(0, o.top || '#3f6fc4'); gr.addColorStop(1, o.low || '#d6e6f6'); x.fillStyle = gr; x.fillRect(0, 0, w, h * 0.5);
    x.fillStyle = o.ground || '#5a7a4a'; x.fillRect(0, h * 0.5, w, h * 0.5);
    for (let k = 0; k < 34; k++) { const cx = rnd() * w, cy = h * (0.08 + rnd() * 0.3), s = 0.6 + rnd() * 1.2; x.fillStyle = `rgba(255,255,255,${0.55 + rnd() * 0.35})`;
      for (let j = 0; j < 7; j++) { x.beginPath(); x.ellipse(cx + (j - 3) * 14 * s, cy + Math.sin(j * 1.7) * 4 * s, (16 + rnd() * 12) * s, (7 + rnd() * 5) * s, 0, 0, 7); x.fill(); } }
    const ridge = (base, amp, col, snow) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, h * 0.5); const pts = [];
      for (let i = 0; i <= w; i += 12) { const y = h * base - Math.abs(Math.sin(i / 47 + base * 9)) * amp - Math.sin(i / 13) * amp * 0.15; pts.push([i, y]); x.lineTo(i, y); }
      x.lineTo(w, h * 0.5); x.fill();
      if (snow) { x.fillStyle = 'rgba(245,248,255,0.9)'; pts.forEach(([px, py], i) => { if (i && py < h * base - amp * 0.75) { x.beginPath(); x.moveTo(px - 8, py + 9); x.lineTo(px, py); x.lineTo(px + 8, py + 9); x.fill(); } }); } };
    ridge(0.47, 46, o.far || '#8696b6', true); ridge(0.495, 22, o.near || '#55684e', false);
  });
}
function grassTex() { return paint(256, 256, (x, w, h) => { x.fillStyle = '#4f7a36'; x.fillRect(0, 0, w, h);
  for (let k = 0; k < 2600; k++) { x.strokeStyle = `rgba(${40 + rnd() * 60},${90 + rnd() * 70},${30 + rnd() * 30},0.55)`; const px = rnd() * w, py = rnd() * h; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (rnd() - 0.5) * 3, py - 3 - rnd() * 5); x.stroke(); } }, [70, 70]); }

// ---------------------------------------------------------------- props the story moves
// a china tea set on a silver tray; userData.pieces float one by one
export function makeTeaSet() {
  const g = new THREE.Group(), por = std('#f8f4ec', { roughness: 0.22 }), blue = std('#3456a8', { roughness: 0.3 }), silver = std('#d8d8e0', { metalness: 0.9, roughness: 0.25 });
  box(g, 0.56, 0.015, 0.34, silver, 0, 0.008, 0);
  const pieces = [];
  const pot = grp(g, -0.12, 0.016, 0); { const b = mesh(pot, sph(0.085, 20, 14), por, 0, 0.07, 0); b.scale.y = 0.82; cyl(pot, 0.087, 0.087, 0.014, blue, 0, 0.07, 0);
    mesh(pot, sph(0.045, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), por, 0, 0.13, 0); mesh(pot, sph(0.015), blue, 0, 0.18, 0);
    const sp = cyl(pot, 0.008, 0.017, 0.1, por, 0.1, 0.085, 0, 8); sp.rotation.z = -0.9; const hd = mesh(pot, new THREE.TorusGeometry(0.038, 0.009, 6, 14, Math.PI * 1.3), por, -0.09, 0.075, 0); hd.rotation.z = Math.PI * 0.55; }
  pieces.push(pot);
  for (const [px, pz] of [[0.08, -0.08], [0.17, 0.06]]) { const c = grp(g, px, 0.016, pz); cyl(c, 0.055, 0.055, 0.007, por, 0, 0.004, 0); cyl(c, 0.04, 0.028, 0.05, por, 0, 0.032, 0); cyl(c, 0.041, 0.041, 0.008, blue, 0, 0.05, 0);
    const h = mesh(c, new THREE.TorusGeometry(0.015, 0.005, 6, 10), por, 0.042, 0.032, 0); h.rotation.y = 0; pieces.push(c); }
  const sug = grp(g, 0.02, 0.016, 0.1); { const b = mesh(sug, sph(0.04, 14, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), por, 0, 0.04, 0); b.rotation.x = Math.PI; mesh(sug, sph(0.012), blue, 0, 0.05, 0); } pieces.push(sug);
  const jug = grp(g, 0.2, 0.016, -0.09); { cyl(jug, 0.028, 0.034, 0.07, por, 0, 0.035, 0); cyl(jug, 0.029, 0.029, 0.008, blue, 0, 0.06, 0); } pieces.push(jug);
  pieces.forEach(p => p.userData.home = p.position.clone());
  g.userData.pieces = pieces; return g;
}
// a tiny knight (Theo's homophone): marches with S.mode = 'walk', bows with userData.bow = 0..1
export function makeKnight() {
  const g = new THREE.Group(), steel = std('#b8bcc8', { metalness: 0.55, roughness: 0.45 }), red = std('#b02a2a'), body = grp(g);
  const legs = [-1, 1].map(s => { const l = grp(body, s * 0.018, 0.055, 0); box(l, 0.016, 0.055, 0.018, steel, 0, -0.028, 0); return l; });
  const torso = grp(body, 0, 0.06, 0); box(torso, 0.05, 0.05, 0.03, steel, 0, 0.025, 0); box(torso, 0.052, 0.012, 0.032, red, 0, 0.004, 0);
  const head = grp(torso, 0, 0.06, 0); cyl(head, 0.018, 0.02, 0.032, steel, 0, 0.012, 0, 12); box(head, 0.03, 0.004, 0.004, std('#111'), 0, 0.015, 0.02); const pl = mesh(head, new THREE.ConeGeometry(0.008, 0.04, 6), red, 0, 0.045, -0.006); pl.rotation.x = -0.4;
  const shield = mesh(torso, new THREE.CircleGeometry(0.022, 16), std('#2a4aa8', { side: THREE.DoubleSide }), -0.03, 0.025, 0.004, -Math.PI / 2); shield.castShadow = false;
  const arm = grp(torso, 0.032, 0.045, 0); box(arm, 0.003, 0.1, 0.003, steel, 0, 0.02, 0.01);
  g.scale.setScalar(1.6);
  const S = { mode: 'idle' }; g.userData.S = S; g.userData.bow = 0;
  g.tick = (dt, t) => { const w = S.mode === 'walk'; legs.forEach((l, i) => l.rotation.x = w ? Math.sin(t * 16 + i * Math.PI) * 0.6 : 0); body.position.y = w ? Math.abs(Math.sin(t * 16)) * 0.004 : 0;
    torso.rotation.x = g.userData.bow * 0.9; arm.rotation.x = w ? -0.3 : -0.1; };
  return g;
}
// a growing whisperbloom in a pot: userData.set(0..1) grows it; it eases toward the target
export function makeBloom(col = '#a888ff', seed = 1) {
  const g = new THREE.Group(), terra = std('#b8643a', { roughness: 0.85 });
  cyl(g, 0.09, 0.066, 0.15, terra, 0, 0.075, 0, 18); cyl(g, 0.095, 0.095, 0.02, terra, 0, 0.15, 0, 18); cyl(g, 0.085, 0.085, 0.01, std('#3a2a1a'), 0, 0.142, 0, 18);
  const pts = []; for (let i = 0; i <= 14; i++) { const k = i / 14; pts.push(V(Math.sin(k * 6 + seed) * 0.05 * k, 0.145 + k * 0.52, Math.cos(k * 6 + seed) * 0.05 * k)); }
  const curve = new THREE.CatmullRomCurve3(pts), tube = new THREE.TubeGeometry(curve, 56, 0.011, 6, false), total = tube.index.count;
  mesh(g, tube, std('#4c9a3c', { roughness: 0.6 })).castShadow = false; tube.setDrawRange(0, 0);
  const leafM = std('#5cb048', { roughness: 0.55, side: THREE.DoubleSide }), leaves = [];
  for (let i = 0; i < 5; i++) { const f = (i + 1) / 7, p = curve.getPoint(f), lg = grp(g, p.x, p.y, p.z); lg.rotation.y = i * 2.3; const m = mesh(lg, sph(0.05, 10, 6), leafM, 0.05, 0, 0); m.scale.set(1, 0.18, 0.45); m.rotation.z = 0.35; lg.userData.at = f * 0.85; lg.scale.setScalar(0.001); leaves.push(lg); }
  const top = curve.getPoint(1), fl = grp(g, top.x, top.y, top.z), petM = glowMat(col, 0.6, { side: THREE.DoubleSide, roughness: 0.4 }), petals = [];
  for (let i = 0; i < 6; i++) { const h = grp(fl); h.rotation.y = i / 6 * Math.PI * 2; const p = mesh(h, sph(0.05, 12, 8), petM, 0, 0, 0.045); p.scale.set(0.5, 0.12, 1); petals.push(h); }
  mesh(fl, sph(0.02), glowMat('#fff2c8', 0.9)); const L = new THREE.PointLight(col, 0, 1.6, 1.6); fl.add(L); fl.scale.setScalar(0.001);
  let k = 0, want = 0; g.userData.set = v => { want = v; }; g.userData.flower = fl;
  g.tick = (dt, t) => {
    k += (want - k) * Math.min(1, dt * 2.5);
    tube.setDrawRange(0, Math.floor(total * clamp(k / 0.85) / 3) * 3);
    leaves.forEach(l => l.scale.setScalar(Math.max(0.001, clamp((k - l.userData.at) / 0.12))));
    const open = clamp((k - 0.85) / 0.15); fl.scale.setScalar(k > 0.8 ? 0.6 + open * 1.6 : 0.001);
    petals.forEach((h, i) => h.rotation.x = -(1 - open) * 1.25 + 0.25 + Math.sin(t * 2 + i) * 0.04 * open);
    L.intensity = open * 1.2; petM.emissiveIntensity = 0.25 + open * 0.5;
  };
  return g;
}
// a snapdragon: a flower that really is a little dragon. userData.snap() makes it bite (gently)
export function makeSnapdragon() {
  const g = new THREE.Group(), terra = std('#9a5432'), green = std('#3e8a3a'), pink = std('#e05a8a', { roughness: 0.45 }), pinkD = std('#a8325a');
  cyl(g, 0.08, 0.06, 0.13, terra, 0, 0.065, 0, 16); const stem = cyl(g, 0.012, 0.016, 0.34, green, 0, 0.3, 0, 8);
  for (const s of [-1, 1]) { const l = mesh(g, sph(0.05, 10, 6), green, s * 0.045, 0.2, 0); l.scale.set(1, 0.2, 0.45); l.rotation.z = s * 0.5; }
  const head = grp(g, 0, 0.47, 0.02), upper = grp(head), lower = grp(head);
  const u = mesh(upper, new THREE.ConeGeometry(0.045, 0.12, 12), pink, 0, 0.0, 0.06); u.rotation.x = Math.PI / 2; u.scale.y = 1; mesh(upper, sph(0.05, 14, 10), pink, 0, 0.01, 0).scale.set(1, 0.85, 1);
  const lw = mesh(lower, new THREE.ConeGeometry(0.035, 0.1, 12), pinkD, 0, -0.025, 0.05); lw.rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) { mesh(upper, sph(0.014), std('#ffffff', { roughness: 0.2 }), s * 0.026, 0.04, 0.03); mesh(upper, sph(0.008), std('#111'), s * 0.027, 0.043, 0.042);
    const pet = mesh(upper, sph(0.03, 10, 6), pinkD, s * 0.04, 0.035, -0.02); pet.scale.set(0.4, 1, 0.8); pet.rotation.z = s * 0.6; }
  for (let k = 0; k < 4; k++) { const tooth = mesh(upper, new THREE.ConeGeometry(0.006, 0.014, 4), std('#fff'), (k - 1.5) * 0.012, -0.014, 0.075); tooth.rotation.x = Math.PI; }
  let snap = 0; g.userData.snap = () => { snap = 1.2; };
  g.tick = (dt, t) => { snap = Math.max(0, snap - dt); const bite = snap > 0 ? Math.abs(Math.sin(snap * 18)) : 0;
    upper.rotation.x = -0.35 - bite * 0.5 + Math.sin(t * 1.3) * 0.05; lower.rotation.x = 0.25 + bite * 0.4;
    head.rotation.y = Math.sin(t * 0.9) * 0.4; head.position.z = 0.02 + bite * 0.06; stem.rotation.z = Math.sin(t * 1.1) * 0.05; };
  return g;
}
// a suit of armor; userData.visor (0..1 open) and userData.rattle (0..1 shaking)
export function makeArmor() {
  const g = new THREE.Group(), steel = std('#b8bcc8', { metalness: 0.92, roughness: 0.28 }), dark = std('#3a3a44', { metalness: 0.6, roughness: 0.5 }), body = grp(g);
  box(g, 0.7, 0.12, 0.5, std('#4a4048'), 0, 0.06, 0);
  for (const s of [-1, 1]) { cyl(body, 0.07, 0.06, 0.75, steel, s * 0.11, 0.5, 0, 12); mesh(body, sph(0.075), steel, s * 0.11, 0.55, 0.02); box(body, 0.12, 0.06, 0.2, steel, s * 0.11, 0.15, 0.03); }
  const torso = mesh(body, new THREE.CylinderGeometry(0.19, 0.15, 0.5, 14), steel, 0, 1.15, 0); torso.scale.z = 0.75;
  cyl(body, 0.17, 0.2, 0.18, dark, 0, 0.86, 0, 14);
  for (const s of [-1, 1]) { mesh(body, sph(0.1, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), steel, s * 0.24, 1.36, 0); cyl(body, 0.05, 0.045, 0.6, steel, s * 0.26, 1.03, 0.02, 10); }
  const helm = grp(body, 0, 1.55, 0); mesh(helm, sph(0.13, 16, 12), steel).scale.set(0.9, 1.1, 1); cyl(helm, 0.1, 0.12, 0.08, steel, 0, -0.13, 0, 14);
  const visor = grp(helm, 0, 0.03, 0.0); const vm = mesh(visor, sph(0.135, 16, 10, -Math.PI / 2, Math.PI, Math.PI * 0.3, Math.PI * 0.32), steel); vm.scale.set(0.9, 1.1, 1.08);
  for (let k = 0; k < 3; k++) box(visor, 0.12, 0.008, 0.01, dark, 0, 0.02 - k * 0.025, 0.14);
  const plume = mesh(helm, new THREE.ConeGeometry(0.03, 0.25, 8), std('#6a3ab0'), 0, 0.2, -0.04); plume.rotation.x = -0.5;
  const lance = cyl(body, 0.015, 0.015, 2.1, std('#6a4a2a'), 0.34, 1.0, 0.1, 6);
  g.userData.visor = 0; g.userData.rattle = 0;
  g.tick = (dt, t) => { visor.rotation.x = -g.userData.visor * 1.2; const r = g.userData.rattle; body.rotation.z = r ? Math.sin(t * 40) * 0.02 * r : 0; helm.rotation.y = r ? Math.sin(t * 31) * 0.06 * r : 0; };
  return g;
}

// ============================================================== A. Spellcraft: Professor Quibble's tower classroom
function spellcraft() {
  const g = new THREE.Group(), W = 11, D = 10, H = 5.2;
  const stoneM = std('#ffffff', TX.stone({ color: '#7a7084', rows: 10, repeat: [4, 2], seed: 12, strength: 4 }));
  const floor = std('#ffffff', TX.wood({ color: '#5e3a22', planks: 6, seed: 41, repeat: [3, 3] }));
  KIT.shell(g, W, D, H, { floor, wall: stoneM, ceil: std('#3a2e2a'), trim: std('#3a2a1a') });
  g.add(new THREE.HemisphereLight(0xfff0dc, 0x4a3a2a, 0.95));
  const sun = new THREE.DirectionalLight(0xffe2b0, 2.4); sun.position.set(-10, 7, 1.5); sun.target.position.set(1, 0, 0); g.add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); { const c = sun.shadow.camera; c.left = c.bottom = -7; c.right = c.top = 7; c.far = 30; } sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02;
  const winSky = daySky(256, 384, {}); for (const z of [-2.4, 1.6]) windowOn(g, 1.3, 2.4, winSky, -W / 2 + 0.03, 2.5, z, Math.PI / 2, '#3a2a1a');
  // the chalkboard: words appear on it as they are spelled
  const bc = document.createElement('canvas'); bc.width = 1024; bc.height = 400; const bx = bc.getContext('2d'), btex = new THREE.CanvasTexture(bc); btex.colorSpace = THREE.SRGBColorSpace; btex.anisotropy = 8;
  const words = [];
  function drawBoard() {
    bx.fillStyle = '#1e3a2c'; bx.fillRect(0, 0, 1024, 400); const r2 = TX.rng(9); for (let k = 0; k < 40; k++) { bx.fillStyle = `rgba(255,255,255,${0.02 + r2() * 0.04})`; bx.beginPath(); bx.ellipse(r2() * 1024, r2() * 400, 40 + r2() * 80, 10 + r2() * 20, r2(), 0, 7); bx.fill(); }
    bx.fillStyle = 'rgba(250,250,240,0.92)'; bx.textAlign = 'left'; bx.font = 'italic 700 44px Georgia'; bx.fillText('Spellcraft · Lesson One', 40, 66);
    bx.font = '30px Georgia'; bx.fillText('4 words in a row = a spell.  More words = more spell!', 40, 112);
    bx.strokeStyle = 'rgba(250,250,240,0.5)'; bx.lineWidth = 2; bx.beginPath(); bx.moveTo(40, 132); bx.lineTo(980, 132); bx.stroke();
    bx.font = '700 38px Georgia'; words.forEach((w, i) => bx.fillText(w, 60 + (i % 3) * 320, 192 + Math.floor(i / 3) * 62));
    btex.needsUpdate = true;
  }
  drawBoard();
  const frameW = std('#ffffff', TX.wood({ color: '#5a3a1e', planks: 1, seed: 3 }));
  box(g, 4.6, 1.9, 0.06, frameW, 0, 2.05, -D / 2 + 0.03); sign(g, 4.4, 1.72, btex, 0, 2.05, -D / 2 + 0.07, 0, 0.18); box(g, 4.4, 0.05, 0.12, frameW, 0, 1.12, -D / 2 + 0.1);
  for (let k = 0; k < 3; k++) box(g, 0.08, 0.02, 0.02, std('#f4f4ea'), -1 + k * 0.3, 1.155, -D / 2 + 0.12);
  // Professor Quibble's desk, and the scorch mark above it
  const dw = std('#ffffff', TX.wood({ color: '#6a4224', planks: 3, seed: 7 }));
  box(g, 1.9, 0.8, 0.85, dw, 2.6, 0.4, -3.3); box(g, 2.0, 0.05, 0.95, dw, 2.6, 0.82, -3.3);
  for (let k = 0; k < 4; k++) box(g, 0.3, 0.05, 0.22, std(['#8e1b22', '#2a4a8a', '#c98a2a', '#1f4d2b'][k]), 2.0 + k * 0.05, 0.87 + k * 0.05, -3.2).rotation.y = k * 0.4;
  mesh(g, sph(0.11, 16, 12), std('#d8e8ff', { transparent: true, opacity: 0.6, roughness: 0.05 }), 3.2, 0.96, -3.4);
  const scorch = mesh(g, new THREE.CircleGeometry(0.9, 24), new THREE.MeshBasicMaterial({ map: paint(128, 128, (x) => { const r = x.createRadialGradient(64, 64, 4, 64, 64, 62); r.addColorStop(0, 'rgba(10,6,4,0.95)'); r.addColorStop(0.6, 'rgba(30,18,10,0.6)'); r.addColorStop(1, 'rgba(30,18,10,0)'); x.fillStyle = r; x.fillRect(0, 0, 128, 128); }), transparent: true, depthWrite: false }), 2.6, H - 0.01, -3.3);
  scorch.rotation.x = Math.PI / 2; scorch.castShadow = false;
  // a tall cabinet at the back with the tea set on it
  box(g, 1.3, 1.0, 0.5, dw, 4.4, 0.5, 3.6); box(g, 1.4, 0.05, 0.6, dw, 4.4, 1.02, 3.6);
  const tea = makeTeaSet(); tea.position.set(4.4, 1.045, 3.6); tea.rotation.y = Math.PI; g.add(tea);
  // student desks, two rows of two double desks, and stools (seat top 0.5)
  const desk = std('#ffffff', TX.wood({ color: '#8a5a32', planks: 2, seed: 19 })), stoolM = std('#5a3a22');
  for (const z of [-0.9, 0.9]) for (const x of [-1.9, 1.9]) {
    box(g, 1.7, 0.05, 0.6, desk, x, 0.8, z); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(g, 0.05, 0.78, 0.05, stoolM, x + a * 0.8, 0.39, z + b * 0.26);
    for (const s of [-1, 1]) { cyl(g, 0.2, 0.2, 0.05, stoolM, x + s * 0.42, 0.475, z + 0.55, 16); cyl(g, 0.03, 0.03, 0.45, stoolM, x + s * 0.42, 0.225, z + 0.55, 6); }
    for (let k = 0; k < 2; k++) box(g, 0.26, 0.04, 0.19, std(['#6a1a22', '#2a4a8a', '#1f4d2b', '#c98a2a'][(k + Math.floor(x + z * 2 + 9)) % 4]), x + (x < 0 ? 0.62 : -0.62), 0.845 + k * 0.04, z - 0.12).rotation.y = k * 0.3 - 0.15;
  }
  // bookshelves on the right wall, and floating candles
  for (const z of [-2.6, 0.6]) { const s = grp(g, W / 2 - 0.25, 0, z); s.rotation.y = -Math.PI / 2; box(s, 2.0, 3.2, 0.06, dw, 0, 1.6, -0.2); for (let k = 0; k < 6; k++) { box(s, 1.9, 0.035, 0.4, dw, 0, 0.15 + k * 0.5, 0); books(s, -0.92, 0.17 + k * 0.5, 0, 1.84, 0, k * 5 + 3); } }
  const candles = []; for (let k = 0; k < 14; k++) { const c = grp(g, (rnd() - 0.5) * 8, 3.6 + rnd() * 0.8, (rnd() - 0.5) * 7); cyl(c, 0.03, 0.03, 0.22, std('#f4ecd8'), 0, 0, 0, 8); const f = mesh(c, sph(0.022, 8, 6), glowMat('#ffd890', 3), 0, 0.14, 0); f.scale.y = 1.6; f.castShadow = false; c.userData.p = rnd() * 6; candles.push(c); }
  const cl = new THREE.PointLight(0xffd8a0, 2.5, 10, 1.6); cl.position.set(0, 3.8, 0); g.add(cl);
  // star charts on the walls
  const chart = paint(256, 256, (x, w, h) => { x.fillStyle = '#1a2040'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; for (let k = 0; k < 70; k++) x.fillRect(rnd() * w, rnd() * h, 2, 2); x.strokeStyle = 'rgba(255,230,160,0.7)'; x.lineWidth = 1.5; x.beginPath(); for (let k = 0; k < 6; k++) x.lineTo(40 + rnd() * 180, 40 + rnd() * 180); x.stroke(); x.strokeStyle = '#c9a24a'; x.lineWidth = 6; x.strokeRect(3, 3, w - 6, h - 6); });
  sign(g, 1.0, 1.0, chart, -3.6, 2.6, -D / 2 + 0.05); sign(g, 1.0, 1.0, chart, 3.7, 2.6, -D / 2 + 0.05);
  const seat = (x, z) => [x, 0.5 - 0.145, z + 0.55, Math.PI];
  return {
    g, H, tea, board: { add(w) { words.push(w); drawBoard(); }, clear() { words.length = 0; drawBoard(); } },
    tick: (dt, t) => candles.forEach(c => { c.position.y += Math.sin(t * 0.8 + c.userData.p) * 0.0015; }),
    spots: { theo: seat(-2.32, -0.9), mibs: seat(-1.48, -0.9), wren: seat(1.48, -0.9), ada: seat(2.32, -0.9), 'stu-a': seat(-2.32, 0.9), 'stu-b': seat(-1.48, 0.9), cordelia: seat(1.48, 0.9), 'stu-d': seat(2.32, 0.9), quibble: [0.5, 0, -3.5, 0.15], teaTo: [0.5, 1.98, -3.5] },
    shots: { open: [[3.6, 2.5, 4.4], [-0.4, 1.1, -3]], quibble: [[0.05, 1.66, -1.4], [0.5, 1.6, -3.5]], wren: [[1.25, 1.1, -1.55], [1.48, 0.95, -0.35]], theo: [[-2.75, 1.2, -1.6], [-2.3, 0.98, -0.35]],
      row: [[0.0, 1.45, -2.9], [0.0, 0.9, 0.0]], board: [[0.5, 1.75, -0.8], [0, 1.95, -5]], tea: [[-2.6, 2.2, 2.4], [2.4, 1.5, 0.0]], spell: [[2.1, 1.75, 1.9], [1.3, 1.25, -3.2]],
      cordelia: [[1.25, 1.1, 0.25], [1.48, 0.95, 1.45]], desk: [[-1.45, 1.2, -2.15], [-2.1, 0.9, -0.85]] },
  };
}

// ============================================================== B. Greenwords: the glasshouse
function greenhouse() {
  const g = new THREE.Group(), W = 12, D = 10, H = 3.6, R = 1.6;
  const floorM = std('#ffffff', TX.stone({ color: '#8a8478', rows: 8, repeat: [3, 3], seed: 5, strength: 3 }));
  const f = mesh(g, new THREE.PlaneGeometry(W, D), floorM); f.rotation.x = -Math.PI / 2; f.castShadow = false;
  const out = mesh(g, new THREE.CircleGeometry(80, 32), std('#ffffff', { map: grassTex() }), 0, -0.02, 0); out.rotation.x = -Math.PI / 2; out.castShadow = false;
  const sky = mesh(g, new THREE.SphereGeometry(70, 32, 16), new THREE.MeshBasicMaterial({ map: daySky(), side: THREE.BackSide, fog: false }), 0, 0, 0); sky.castShadow = false;
  // iron frame and glass
  const iron = std('#2e3a34', { metalness: 0.6, roughness: 0.45 }), glass = new THREE.MeshStandardMaterial({ color: 0xd8f0e8, transparent: true, opacity: 0.14, roughness: 0.05, metalness: 0.1, side: THREE.DoubleSide, depthWrite: false });
  for (const [w, x, z, ry] of [[W, 0, -D / 2, 0], [W, 0, D / 2, 0], [D, -W / 2, 0, Math.PI / 2], [D, W / 2, 0, Math.PI / 2]]) {
    const p = mesh(g, new THREE.PlaneGeometry(w, H), glass, x, H / 2, z, ry); p.castShadow = false; p.renderOrder = 3;
    for (let k = 0; k <= Math.round(w / 1.5); k++) { const b = box(g, 0.05, H, 0.05, iron, 0, H / 2, 0); b.position.set(x, H / 2, z); b.rotation.y = ry; b.translateX(-w / 2 + k * w / Math.round(w / 1.5)); }
    for (const y of [0.6, H]) { const b = box(g, w, 0.05, 0.06, iron, x, y, z, ry); }
  }
  const half = Math.hypot(W / 2, R);
  for (const s of [-1, 1]) { const rg = grp(g, s * W / 4, H + R / 2, 0); rg.rotation.z = -s * Math.atan2(R, W / 2); const r = mesh(rg, new THREE.PlaneGeometry(half, D), glass); r.rotation.x = -Math.PI / 2; r.castShadow = false; r.renderOrder = 3;
    for (let k = 0; k <= 6; k++) { const b = box(g, half, 0.05, 0.05, iron, s * W / 4, H + R / 2, -D / 2 + k * D / 6); b.rotation.z = s * -Math.atan2(R, W / 2); } }
  box(g, 0.08, 0.08, D, iron, 0, H + R, 0);
  g.add(new THREE.HemisphereLight(0xeaf6ff, 0x5a6a3a, 1.25));
  const sun = new THREE.DirectionalLight(0xfff0d0, 2.6); sun.position.set(6, 12, 5); sun.target.position.set(0, 0, 0); g.add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); { const c = sun.shadow.camera; c.left = c.bottom = -8; c.right = c.top = 8; c.far = 40; } sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02;
  // the long potting table
  const tw = std('#ffffff', TX.wood({ color: '#7a5434', planks: 3, seed: 23 }));
  box(g, 7.4, 0.06, 1.0, tw, 0, 0.78, -0.8); for (const x of [-3.5, 0, 3.5]) for (const z of [-1.2, -0.4]) box(g, 0.07, 0.76, 0.07, iron, x, 0.38, z);
  // plants everywhere: side benches, hanging baskets, a sulking plant called Gerald
  const greens = ['#3e8a3a', '#5aa84a', '#2e6a3a', '#7ab84a', '#4a7a2a'];
  function potPlant(p, x, y, z, s = 1) { const pp = grp(p, x, y, z); pp.scale.setScalar(s); cyl(pp, 0.1, 0.075, 0.16, std('#b8643a'), 0, 0.08, 0, 12);
    const n = 3 + Math.floor(rnd() * 4); for (let k = 0; k < n; k++) { const l = mesh(pp, sph(0.07 + rnd() * 0.05, 10, 8), std(greens[k % 5], { roughness: 0.6 }), (rnd() - 0.5) * 0.12, 0.2 + rnd() * 0.18, (rnd() - 0.5) * 0.12); l.scale.set(1, 0.7 + rnd() * 0.8, 1); }
    if (rnd() < 0.4) mesh(pp, sph(0.03), std(['#e05a8a', '#f0c040', '#a888ff', '#ff8a4a'][Math.floor(rnd() * 4)]), 0, 0.42, 0); return pp; }
  for (const x of [-4.6, -2.3, 0, 2.3, 4.6]) { box(g, 2.0, 0.05, 0.7, tw, x, 0.9, -D / 2 + 0.55); for (const s of [-1, 1]) box(g, 0.05, 0.88, 0.6, iron, x + s * 0.95, 0.44, -D / 2 + 0.55); for (let k = 0; k < 4; k++) potPlant(g, x - 0.7 + k * 0.46, 0.925, -D / 2 + 0.55, 0.8 + rnd() * 0.5); }
  for (const z of [-2.5, 0, 2.5]) for (const s of [-1, 1]) { box(g, 0.7, 0.05, 2.0, tw, s * (W / 2 - 0.55), 0.9, z); for (let k = 0; k < 4; k++) potPlant(g, s * (W / 2 - 0.55), 0.925, z - 0.7 + k * 0.46, 0.8 + rnd() * 0.5); }
  const vines = []; for (let k = 0; k < 8; k++) { const vx = -4.5 + k * 1.3, b = grp(g, vx, H + 0.2, -3.2 + (k % 3) * 2.8); cyl(b, 0.16, 0.12, 0.12, std('#7a5a3a'), 0, 0, 0, 10);
    for (let j = 0; j < 5; j++) { const v = mesh(b, new THREE.CylinderGeometry(0.008, 0.008, 0.5 + rnd() * 0.6, 4), std('#3e7a2e'), (rnd() - 0.5) * 0.2, -0.4, (rnd() - 0.5) * 0.2); v.castShadow = false; } vines.push(b); }
  // Gerald
  const gerald = grp(g, -W / 2 + 0.55, 0.925, 2.5); cyl(gerald, 0.14, 0.1, 0.22, std('#6a6a7a'), 0, 0.11, 0, 14);
  const droop = []; for (let k = 0; k < 7; k++) { const h = grp(gerald, 0, 0.24, 0); h.rotation.y = k / 7 * Math.PI * 2; const l = mesh(h, sph(0.09, 10, 6), std('#5a7a4a'), 0.1, -0.02, 0); l.scale.set(1.3, 0.16, 0.45); droop.push(h); }
  sign(g, 0.36, 0.14, paint(180, 70, x => { x.fillStyle = '#f2e6c8'; x.fillRect(0, 0, 180, 70); x.fillStyle = '#3a2a14'; x.font = '700 26px Georgia'; x.textAlign = 'center'; x.fillText('GERALD', 90, 32); x.font = 'italic 18px Georgia'; x.fillText('Please be nice.', 90, 58); }), -W / 2 + 0.95, 1.05, 3.05, Math.PI / 2);
  // pots on the table for the class (Wren's is the whisperbloom; the others small sprouts until they grow)
  const blooms = {}; const POTS = { theo: -2.4, mibs: -1.2, wren: 0.2, ada: 1.4, cordelia: 2.6 };
  for (const [who, x] of Object.entries(POTS)) { const b = makeBloom(who === 'cordelia' ? '#ff5a3a' : '#a888ff', x * 3); b.position.set(x, 0.81, -0.55); g.add(b); blooms[who] = b; }
  const snap = makeSnapdragon(); snap.position.set(-3.35, 0.81, -0.6); snap.rotation.y = 0.5; g.add(snap);
  return {
    g, blooms, snap, tick: (dt, t) => { Object.values(blooms).forEach(b => b.tick(dt, t)); snap.tick(dt, t); droop.forEach((h, i) => h.children[0].rotation.z = -0.55 - Math.sin(t * 0.6 + i) * 0.05); vines.forEach((v, i) => v.rotation.z = Math.sin(t * 0.7 + i) * 0.03); },
    spots: { theo: [-2.4, 0, 0.12, Math.PI], mibs: [-1.2, 0, 0.12, Math.PI], wren: [0.2, 0, 0.12, Math.PI], ada: [1.4, 0, 0.12, Math.PI], cordelia: [2.6, 0, 0.12, Math.PI], fern: [0.2, 0, -1.95, 0] },
    shots: { open: [[3.6, 2.2, 4.0], [-0.6, 0.9, -1.4]], fern: [[-0.25, 1.5, -0.25], [0.2, 1.5, -1.95]], wren: [[0.05, 1.42, -1.6], [0.2, 1.1, 0.12]], bloom: [[0.75, 1.5, 0.75], [0.2, 1.15, -0.55]],
      mibs: [[-1.35, 1.42, -1.6], [-1.2, 1.1, 0.12]], snap: [[-2.75, 1.12, -0.05], [-3.3, 1.12, -0.6]], gerald: [[-3.7, 1.45, 1.4], [-5.4, 1.05, 2.5]], cordelia: [[2.45, 1.42, -1.6], [2.6, 1.1, 0.12]],
      spell: [[0.55, 1.65, 1.5], [0.1, 0.95, -0.7]], table: [[0.0, 1.9, -2.6], [0, 0.85, 0.1]] },
  };
}

// ============================================================== C. The grounds: the Quillcraft lawn and the Beastlore paddock
function grounds() {
  const g = new THREE.Group();
  const sky = mesh(g, new THREE.SphereGeometry(180, 40, 20), new THREE.MeshBasicMaterial({ map: daySky(), side: THREE.BackSide, fog: false }), 0, 0, 0); sky.castShadow = false;
  const grass = mesh(g, new THREE.PlaneGeometry(400, 400), std('#ffffff', { map: grassTex(), roughness: 0.95 })); grass.rotation.x = -Math.PI / 2; grass.castShadow = false;
  const lakeM = std('#4a7ab0', { roughness: 0.08, metalness: 0.3 }); const lk = mesh(g, new THREE.CircleGeometry(60, 40), lakeM, -4, 0.03, -92); lk.rotation.x = -Math.PI / 2; lk.castShadow = false;
  const castle = makeCastle(); castle.position.set(8, -3.6, -98); castle.scale.setScalar(1.1); g.add(castle);
  castle.userData.wins.forEach(m => m.opacity = 0.25); castle.userData.glow.intensity = 0;
  // trees around the edges
  const bark = std('#5a4030'), leaf = [std('#2e5a2a'), std('#3a6a2e'), std('#28502a')];
  function tree(x, z, s) { const t = grp(g, x, 0, z); t.scale.setScalar(s); cyl(t, 0.18, 0.26, 2.2, bark, 0, 1.1, 0, 8); for (let k = 0; k < 4; k++) mesh(t, sph(1.1 + rnd() * 0.5, 10, 8), leaf[k % 3], (rnd() - 0.5) * 1.2, 2.6 + rnd() * 1.2, (rnd() - 0.5) * 1.2); }
  for (const [x, z, s] of [[-16, -6, 1.3], [-19, 4, 1.6], [-14, 12, 1.2], [24, -8, 1.4], [27, 6, 1.7], [22, 16, 1.2], [-8, 20, 1.5], [4, 24, 1.3], [16, 22, 1.4], [-24, -14, 1.8], [30, -16, 1.6]]) tree(x, z, s);
  // Quillball hoops on tall poles
  const gold = std('#e0b860', { metalness: 0.9, roughness: 0.25 });
  const hoops = []; for (const [x, y] of [[-7, 7], [0, 9.5], [7, 7]]) { cyl(g, 0.08, 0.1, y, std('#6a4a2a'), x, y / 2, -18, 8); const h = mesh(g, new THREE.TorusGeometry(1.1, 0.08, 10, 32), gold, x, y + 1.1, -18); hoops.push(h); }
  // the rack of practice quills (big enough to ride), lying flat and pointing at the hoops
  const quills = [];
  for (let k = 0; k < 6; k++) { const x = -4.5 + k * 1.5, st = std('#6a4a2a');
    for (const z of [0.6, 2.2]) { box(g, 0.06, 0.5, 0.06, st, x - 0.12, 0.25, z); box(g, 0.06, 0.5, 0.06, st, x + 0.12, 0.25, z); box(g, 0.34, 0.05, 0.08, st, x, 0.5, z); }
    const q = grp(g, x, 0.62, 1.4); const qm = makeQuill(0.75); qm.rotation.x = Math.PI / 2; q.add(qm); qm.traverse(m => { if (m.isMesh) { m.castShadow = true; if (m.material.emissiveIntensity > 0.5) m.material.emissiveIntensity = 0.06; } }); quills.push(q); }
  // the paddock, the pup crate, straw bales and the haystack
  const P = V(12, 0, 4), fenceM = std('#7a5a3a', { roughness: 0.9 });
  const posts = 18; for (let k = 0; k < posts; k++) { const a = k / posts * Math.PI * 2; if (k === 13) continue; const x = P.x + Math.cos(a) * 4.4, z = P.z + Math.sin(a) * 4.4; box(g, 0.12, 1.0, 0.12, fenceM, x, 0.5, z);
    const a2 = (k + 1) / posts * Math.PI * 2, x2 = P.x + Math.cos(a2) * 4.4, z2 = P.z + Math.sin(a2) * 4.4; if (k === 12) continue; const len = Math.hypot(x2 - x, z2 - z);
    for (const y of [0.45, 0.85]) { const r = box(g, len, 0.07, 0.05, fenceM, (x + x2) / 2, y, (z + z2) / 2); r.rotation.y = -Math.atan2(z2 - z, x2 - x); } }
  const straw = std('#d8b85a', { roughness: 1 }); for (const [x, z, ry] of [[14.6, 6.2, 0.3], [9.8, 6.4, -0.2], [14.4, 2.0, 1.2]]) box(g, 0.9, 0.45, 0.5, straw, x, 0.225, z, ry);
  const crate = grp(g, 13.2, 0, 2.8); crate.rotation.y = -0.4; const cw = std('#8a6a3a'); box(crate, 0.9, 0.55, 0.6, cw, 0, 0.275, 0); for (const y of [0.1, 0.45]) box(crate, 0.92, 0.06, 0.62, std('#5a4024'), 0, y, 0);
  const lidH = grp(crate, 0, 0.56, -0.3); box(lidH, 0.92, 0.05, 0.62, cw, 0, 0.025, 0.31);
  sign(crate, 0.4, 0.12, paint(160, 48, x => { x.fillStyle = '#c8a870'; x.fillRect(0, 0, 160, 48); x.fillStyle = '#2a1a0a'; x.font = '700 20px Georgia'; x.textAlign = 'center'; x.fillText('INKPUPS', 80, 22); x.font = 'italic 14px Georgia'; x.fillText('do not shake', 80, 40); }), 0, 0.32, 0.305);
  box(g, 1.4, 0.35, 0.5, std('#6a6a72', { metalness: 0.5 }), 10.2, 0.175, 2.0); const water = mesh(g, new THREE.PlaneGeometry(1.3, 0.4), std('#5a8ac0', { roughness: 0.05 }), 10.2, 0.33, 2.0); water.rotation.x = -Math.PI / 2;
  const hay = mesh(g, sph(1.4, 20, 14), std('#ffffff', { map: paint(128, 128, (x, w, h) => { x.fillStyle = '#d8b450'; x.fillRect(0, 0, w, h); for (let k = 0; k < 900; k++) { x.strokeStyle = `rgba(${150 + rnd() * 90},${110 + rnd() * 80},${30 + rnd() * 40},0.8)`; const px = rnd() * w, py = rnd() * h; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (rnd() - 0.5) * 16, py + (rnd() - 0.5) * 6); x.stroke(); } }), roughness: 1 }), 7.6, 0.2, -0.6);
  hay.scale.set(1.1, 0.75, 1.0);
  g.add(new THREE.HemisphereLight(0xd8ecff, 0x4a6a3a, 1.15));
  const sun = new THREE.DirectionalLight(0xfff0d8, 2.8); sun.position.set(26, 30, 14); sun.target.position.set(6, 0, 1); g.add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); { const c = sun.shadow.camera; c.left = c.bottom = -16; c.right = c.top = 16; c.far = 90; } sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
  return {
    g, quills, hoops, crate: { g: crate, lid: lidH }, hay, P, castle,
    spots: { coach: [-0.8, 0, -0.6, 0], theo: [-3.0, 0, 3.3, Math.PI], mibs: [-1.5, 0, 3.3, Math.PI], wren: [0.0, 0, 3.3, Math.PI], ada: [1.5, 0, 3.3, Math.PI], cordelia: [3.0, 0, 3.3, Math.PI], brack: [9.6, 0, 1.0, -2.2] },
    shots: { open: [[-0.5, 2.1, 9.0], [-0.5, 1.4, -1]], coach: [[-0.9, 1.55, 1.3], [-0.8, 1.55, -0.6]], line: [[0.2, 1.4, -0.5], [0.0, 1.0, 3.3]], wren: [[0.15, 1.2, 1.9], [0.0, 1.05, 3.3]],
      hoops: [[-0.5, 1.5, 6.5], [0, 7.5, -18]], sky: [[-3, 1.2, 8], [2, 9, -10]], hay: [[5.0, 1.6, 2.8], [7.6, 0.8, -0.6]], paddock: [[11.6, 2.6, 11.2], [12, 0.5, 3.6]], crate: [[11.2, 1.3, 5.2], [13.1, 0.4, 2.8]],
      brack: [[11.0, 1.95, 2.9], [13.0, 1.95, 1.2]], spell: [[8.9, 1.5, 4.3], [10.9, 0.6, 2.4]], pups: [[12.4, 1.75, 5.6], [11.8, 0.35, 2.4]], castle: [[0, 1.6, 6], [6, 8, -90]], friends: [[-1.3, 1.35, 0.8], [-1.5, 1.0, 3.3]] },
  };
}

// ============================================================== D. The Grand Staircase (a hub Wren can walk around)
function portraitTex(o) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 320; const x = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.userData = { draw(mouth = 0, eye = 0) {
    const gr = x.createRadialGradient(128, 120, 10, 128, 160, 200); gr.addColorStop(0, o.bg2 || '#4a3a2a'); gr.addColorStop(1, o.bg || '#1a120c'); x.fillStyle = gr; x.fillRect(0, 0, 256, 320);
    x.fillStyle = o.coat; x.beginPath(); x.moveTo(30, 320); x.quadraticCurveTo(40, 220, 128, 205); x.quadraticCurveTo(216, 220, 226, 320); x.fill();
    if (o.collar) { x.fillStyle = o.collar; x.beginPath(); x.moveTo(90, 212); x.lineTo(128, 250); x.lineTo(166, 212); x.lineTo(150, 205); x.lineTo(128, 225); x.lineTo(106, 205); x.fill(); }
    x.fillStyle = o.skin; x.fillRect(114, 175, 28, 36); x.beginPath(); x.ellipse(128, 135, 46, 56, 0, 0, 7); x.fill();
    x.fillStyle = o.hair; x.beginPath(); if (o.bun) { x.ellipse(128, 92, 50, 34, 0, Math.PI, 0); x.fill(); x.beginPath(); x.arc(128, 62, 24, 0, 7); } else { x.ellipse(128, 100, 52, 34, 0, Math.PI, 0); } x.fill();
    if (o.long) { x.fillRect(78, 100, 16, 90); x.fillRect(162, 100, 16, 90); }
    for (const s of [-1, 1]) { x.fillStyle = '#fff'; x.beginPath(); x.ellipse(128 + s * 18, 132, 8, 5, 0, 0, 7); x.fill(); x.fillStyle = '#2a1a10'; x.beginPath(); x.arc(128 + s * 18 + eye * 4, 132, 3.4, 0, 7); x.fill(); x.strokeStyle = o.hair; x.lineWidth = 3; x.beginPath(); x.moveTo(128 + s * 18 - 9, 121); x.lineTo(128 + s * 18 + 9, 119 + (o.stern ? s * 2 : 0)); x.stroke(); }
    x.strokeStyle = '#8a4a3a'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(128, 138); x.lineTo(124, 152); x.lineTo(130, 154); x.stroke();
    x.fillStyle = '#7a2a2a'; x.beginPath(); x.ellipse(128, 168, 10, 2 + mouth * 7, 0, 0, 7); x.fill();
    if (o.spectacles) { x.strokeStyle = '#c9a24a'; x.lineWidth = 2; for (const s of [-1, 1]) { x.beginPath(); x.arc(128 + s * 18, 132, 11, 0, 7); x.stroke(); } }
    if (o.prop) o.prop(x);
    x.globalAlpha = 0.12; for (let k = 0; k < 500; k++) { x.fillStyle = rnd() < 0.5 ? '#000' : '#fff'; x.fillRect(rnd() * 256, rnd() * 320, 2, 2); } x.globalAlpha = 1;
    t.needsUpdate = true; } };
  t.userData.draw(); return t;
}
function stairhall() {
  const g = new THREE.Group(), W = 16, D = 22, H = 14;
  const stoneM = std('#ffffff', TX.stone({ color: '#6e6676', rows: 14, repeat: [5, 4], seed: 44, strength: 4 }));
  const floorM = std('#ffffff', TX.stone({ color: '#4e4650', color2: '#6a6270', rows: 6, repeat: [5, 7], seed: 45, strength: 3 }));
  const f = mesh(g, new THREE.PlaneGeometry(W, D), floorM); f.rotation.x = -Math.PI / 2; f.castShadow = false;
  const c = mesh(g, new THREE.PlaneGeometry(W, D), std('#2a2026'), 0, H, 0); c.rotation.x = Math.PI / 2; c.castShadow = false;
  for (const [w, x, z, ry] of [[W, 0, D / 2, Math.PI], [D, -W / 2, 0, Math.PI / 2], [D, W / 2, 0, -Math.PI / 2]]) { const m = mesh(g, new THREE.PlaneGeometry(w, H), stoneM, x, H / 2, z, ry); m.castShadow = false; }
  // the back wall has an archway at gallery height (y 6) into the third-floor corridor
  const BZ = -D / 2, GY = 6;
  { const ceil = mesh(g, new THREE.PlaneGeometry(W, D), std('#ffffff', TX.wood({ color: '#2a1c14', planks: 10, seed: 71 })), 0, H, 0); ceil.rotation.x = Math.PI / 2; ceil.castShadow = false;
    const beamM = std('#3a2618'); for (let k = -4; k <= 4; k++) box(g, W, 0.35, 0.4, beamM, 0, H - 0.18, k * D / 9).castShadow = false; }
  for (const [w, h, x, y] of [[W / 2 - 1.3, H, -(W / 4 + 0.65), H / 2], [W / 2 - 1.3, H, W / 4 + 0.65, H / 2], [2.6, GY, 0, GY / 2], [2.6, H - GY - 2.8, 0, GY + 2.8 + (H - GY - 2.8) / 2]]) { const m = mesh(g, new THREE.PlaneGeometry(w, h), stoneM, x, y, BZ); m.castShadow = false; }
  const archT = mesh(g, new THREE.TorusGeometry(1.3, 0.14, 8, 20, Math.PI), std('#5a5262'), 0, GY + 2.2, BZ + 0.05); archT.castShadow = false;
  // rug from the doors to the stairs
  const rug = mesh(g, new THREE.PlaneGeometry(3, 14.5), std('#ffffff', { map: TX.carpet(), roughness: 0.95 }), 0, 0.012, 2.9); rug.rotation.x = -Math.PI / 2; rug.castShadow = false;
  // the grand staircase: a wide flight to a landing, then two flights up to the gallery
  const stepM = std('#ffffff', TX.stone({ color: '#7a7280', rows: 4, repeat: [2, 1], seed: 46, strength: 2 })), rail = std('#4a3424', { roughness: 0.6 });
  const n1 = 12; for (let k = 0; k < n1; k++) { const h = (k + 1) * 0.25; box(g, 4.2, h, 0.38, stepM, 0, h / 2, -4.6 - k * 0.38 - 0.19); }
  box(g, 7, 3, 2.0, stepM, 0, 1.5, -10.0);
  for (const s of [-1, 1]) { for (let k = 0; k < 10; k++) { const h = 3 + (k + 1) * 0.3; box(g, 0.38, h, 1.6, stepM, s * (3.7 + k * 0.38), h / 2, -10.2); }
    for (const [x0, y0, x1, y1] of [[s * 2.1, 1.1, s * 2.1, 4.1]]) { const r = box(g, 0.08, 0.08, 4.8, rail, x0, (y0 + y1) / 2 + 0.6, -7.1); r.rotation.x = Math.atan2(3, 4.56); } }
  box(g, W, 0.3, 2.2, stepM, 0, GY - 0.15, -9.9); for (let k = 0; k < 17; k++) box(g, 0.08, 0.9, 0.08, rail, -8 + k, GY + 0.45, -8.85); box(g, W, 0.08, 0.12, rail, 0, GY + 0.92, -8.85);
  // a staircase floating in the air: it swings round on the hour
  const fly = grp(g, 4.4, 7.2, -3.2); for (let k = 0; k < 8; k++) box(fly, 1.6, 0.22, 0.42, stepM, 0, k * 0.3 - 1.2, k * 0.42 - 1.5); fly.userData.swing = 0;
  // the third-floor corridor behind the arch, and the plain door at the end of it
  const cg = grp(g, 0, GY, BZ), cm = std('#ffffff', TX.stone({ color: '#4a4656', rows: 6, repeat: [4, 1], seed: 47, strength: 4 }));
  const cf = mesh(cg, new THREE.PlaneGeometry(2.6, 15), std('#2a2630'), 0, 0.005, -7.5); cf.rotation.x = -Math.PI / 2;
  for (const s of [-1, 1]) mesh(cg, new THREE.PlaneGeometry(15, 3), cm, s * 1.3, 1.5, -7.5, -s * Math.PI / 2).castShadow = false;
  const cc = mesh(cg, new THREE.PlaneGeometry(2.6, 15), std('#1a161e'), 0, 3, -7.5); cc.rotation.x = Math.PI / 2;
  const doorM = std('#a9a398', { roughness: 0.8 }), door = grp(cg, 0, 0, -14.9);
  box(door, 1.3, 2.3, 0.08, doorM, 0, 1.15, 0); mesh(door, new THREE.PlaneGeometry(2.6, 3), cm, 0, 1.5, -0.06);
  const seam = new THREE.MeshBasicMaterial({ color: 0xe4eeff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  for (const [w, h, x, y] of [[0.06, 2.36, -0.66, 1.16], [0.06, 2.36, 0.66, 1.16], [1.38, 0.06, 0, 2.31], [1.38, 0.05, 0, 0.02]]) mesh(door, new THREE.PlaneGeometry(w, h), seam, x, y, 0.05).castShadow = false;
  const doorL = new THREE.PointLight(0x9ab8ff, 0, 5, 1.6); doorL.position.set(0, 1.6, 1.8); door.add(doorL);
  // portraits along the side walls (Lady Pemberly talks), each with a gilt frame
  const gilt = std('#b8903a', { metalness: 0.85, roughness: 0.35 });
  const SITTERS = [
    { coat: '#2a3a6a', skin: '#e8c0a0', hair: '#c8c8c8', collar: '#f0f0f0', bg: '#1a1420', stern: true, spectacles: true },
    { coat: '#6a2a3a', skin: '#d8a888', hair: '#3a2a1a', collar: '#e8d8b0', bg: '#201a14', bun: true },          // Lady Pemberly
    { coat: '#2a4a2a', skin: '#b07a58', hair: '#1a1410', collar: '#c9a24a', bg: '#141a14', long: true },
    { coat: '#4a2a5a', skin: '#f0d0b8', hair: '#a85a2a', bg: '#1a1420', stern: true },
    { coat: '#3a3a3a', skin: '#8a5a3a', hair: '#e8e8e8', collar: '#ffffff', bg: '#1a1612', spectacles: true },
  ];
  const portraits = [];
  [[-W / 2 + 0.05, 2.9, -1.6, Math.PI / 2], [-W / 2 + 0.05, 2.9, 2.6, Math.PI / 2], [-W / 2 + 0.05, 2.9, 6.8, Math.PI / 2], [W / 2 - 0.05, 3.2, -2.4, -Math.PI / 2], [W / 2 - 0.05, 3.2, 7.6, -Math.PI / 2]].forEach(([x, y, z, ry], i) => {
    const p = grp(g, x, y, z); p.rotation.y = ry; box(p, 1.28, 1.58, 0.08, gilt, 0, 0, 0.0); const tex = portraitTex(SITTERS[i]); const pic = mesh(p, new THREE.PlaneGeometry(1.08, 1.36), std('#ffffff', { map: tex, roughness: 0.9 }), 0, 0, 0.045); pic.castShadow = false; portraits.push({ g: p, tex });
  });
  const pem = portraits[1];
  const pc = document.createElement('canvas'); pc.width = 512; pc.height = 80; const px = pc.getContext('2d'), ptex = new THREE.CanvasTexture(pc); ptex.colorSpace = THREE.SRGBColorSpace;
  const plaque = { set(text, fixed) { px.fillStyle = '#c9a24a'; px.fillRect(0, 0, 512, 80); px.strokeStyle = '#6a4a1a'; px.lineWidth = 6; px.strokeRect(3, 3, 506, 74); px.fillStyle = '#2a1a0a'; px.font = '700 26px Georgia'; px.textAlign = 'center'; px.textBaseline = 'middle'; px.fillText(text, 256, 42, 470); ptex.needsUpdate = true; } };
  plaque.set('A PORTRET OF LADY PEMBERLY'); const pl = sign(pem.g, 1.05, 0.164, ptex, 0, -0.98, 0.05); pl.castShadow = false;
  const pemA = { talk: 0, speak: 0 }; const pemPerson = { userData: { A: pemA } };   // so the dialogue box can make her talk
  // two suits of armor on the right wall (the second has snickerwing moths in its helmet)
  const armors = [makeArmor(), makeArmor()]; armors[0].position.set(W / 2 - 0.55, 0, 1.0); armors[1].position.set(W / 2 - 0.55, 0, 4.4); armors.forEach(a => { a.rotation.y = -Math.PI / 2; g.add(a); });
  // torches, banners, the great doors and a window above them
  const torches = [];
  for (const [x, z, ry] of [[-W / 2 + 0.1, -4.2, Math.PI / 2], [-W / 2 + 0.1, 4.6, Math.PI / 2], [W / 2 - 0.1, -4.6, -Math.PI / 2], [W / 2 - 0.1, 2.7, -Math.PI / 2], [-W / 2 + 0.1, 9.0, Math.PI / 2], [W / 2 - 0.1, 9.4, -Math.PI / 2]]) {
    const t = grp(g, x, 3.0, z); t.rotation.y = ry; box(t, 0.1, 0.1, 0.3, std('#2a2a2a', { metalness: 0.7 }), 0, 0, 0.15); cyl(t, 0.07, 0.05, 0.18, std('#2a2a2a', { metalness: 0.7 }), 0, 0.1, 0.3, 8);
    const fl = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.glowSprite('rgba(255,240,200,1)', 'rgba(255,150,60,0.6)'), blending: THREE.AdditiveBlending, depthWrite: false })); fl.position.set(0, 0.32, 0.3); fl.scale.set(0.45, 0.6, 1); t.add(fl);
    const L = new THREE.PointLight(0xffa860, 4, 9, 1.5); L.position.set(0, 0.4, 0.5); t.add(L); torches.push({ fl, L, p: rnd() * 6 }); }
  for (const [k, x] of [['ember', -5], ['tide', -1.8], ['star', 1.8], ['moss', 5]]) { const b = mesh(g, new THREE.PlaneGeometry(1.3, 3.6), new THREE.MeshStandardMaterial({ map: TX.banner(k), side: THREE.DoubleSide, roughness: 0.85 }), x, 10.6, BZ + 0.08); b.castShadow = false; }
  const dw = std('#ffffff', TX.wood({ color: '#4a2c18', planks: 4, seed: 61 })); for (const s of [-1, 1]) box(g, 1.5, 4.2, 0.15, dw, s * 0.78, 2.1, D / 2 - 0.08);
  const glassT = TX.stainedGlass ? TX.stainedGlass({}) : null; if (glassT) { const sg = mesh(g, new THREE.PlaneGeometry(3.2, 4.2), new THREE.MeshBasicMaterial({ map: glassT, side: THREE.DoubleSide }), 0, 7.6, D / 2 - 0.06, Math.PI); sg.castShadow = false; }
  g.add(new THREE.HemisphereLight(0xffe8d0, 0x3a2e2a, 0.75));
  const key = new THREE.DirectionalLight(0xffe0c0, 1.3); key.position.set(-6, 12, 9); key.target.position.set(0, 0, -2); g.add(key, key.target);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); { const sc = key.shadow.camera; sc.left = sc.bottom = -13; sc.right = sc.top = 13; sc.far = 50; } key.shadow.bias = -0.0005; key.shadow.normalBias = 0.03;
  let swingT = 0;
  return {
    g, H, armors, plaque, pem, pemPerson, fly, door: { seam, light: doorL }, GY, BZ,
    walk: { minX: -6.9, maxX: 6.9, minZ: -4.3, maxZ: 10.0 },
    tick: (dt, t) => {
      armors.forEach(a => a.tick(dt, t)); torches.forEach(o => { const k = 1 + Math.sin(t * 11 + o.p) * 0.06 + Math.sin(t * 6.3 + o.p) * 0.05; o.L.intensity = 4 * k; o.fl.scale.set(0.45 * k, 0.6 * k, 1); });
      fly.rotation.y = Math.sin(t * 0.25) * 0.12 + fly.userData.swing * Math.PI * 0.5; fly.position.y = 7.2 + Math.sin(t * 0.6) * 0.08;
      if (pemA.speak > 0) { pemA.speak -= dt; } const m = pemA.speak > 0 ? Math.abs(Math.sin(t * 14)) : 0, e = Math.sin(t * 0.7) > 0.6 ? 1 : Math.sin(t * 0.7) < -0.7 ? -1 : 0;
      swingT += dt; if (swingT > 0.08) { swingT = 0; pem.tex.userData.draw(m, e); }
    },
    spots: { wren: [0, 0, 6.6, Math.PI], ada: [1.7, 0, -3.7, Math.PI + 0.5], theo: [-2.6, 0, 6.2, 1.2], mibs: [-1.6, 0, 6.9, -2.2], thimble: [-4.3, 0.12, -1.0, Math.PI / 2], cordelia: [4.6, 0, 7.4, -1.7], nightingale: [0.9, GY, BZ - 1.4, Math.PI] },
    shots: { open: [[0, 4.2, 10.4], [0, 3.6, -6]], stairs: [[2.6, 1.7, 2.0], [0.2, 2.4, -7.5]], pem: [[-4.9, 2.7, 2.6], [-W / 2, 2.8, 2.6]], plaque: [[-6.0, 2.1, 2.6], [-W / 2, 1.95, 2.6]],
      armor: [[4.9, 1.55, 3.7], [W / 2 - 0.55, 1.45, 4.4]], fly: [[-1.0, 3.0, 2.8], [3.6, 8.0, -3.6]], gallery: [[0, GY + 1.6, BZ + 3.0], [0, GY + 1.4, BZ - 6]], corridor: [[0.3, GY + 1.45, BZ - 2.0], [0, GY + 1.3, BZ - 14.9]],
      door: [[0.25, GY + 1.3, BZ - 11.4], [0, GY + 1.2, BZ - 14.9]], night: [[0.0, GY + 1.5, BZ - 3.4], [0.9, GY + 1.5, BZ - 1.4]] },
  };
}

export function buildRooms3() { return { spellcraft: spellcraft(), greenhouse: greenhouse(), grounds: grounds(), stairhall: stairhall() }; }
export { daySky, stairhall };
