// Chapter 4 rooms: the lakeshore on the night of the autumn Lantern Festival, and the Great Library
// (so tall it has its own weather), where a book golem wakes up behind the Restricted Section gate.
// Built and painted in code like the other room files. Each room is a Group with lights, named spots,
// camera shots and a tick(dt, t). Props that the story moves are exported makers or returned handles.
import * as THREE from 'three';
import * as TX from './tex.js';
import { KIT } from './rooms.js?v=14';
import { makeCastle } from './rooms1.js?v=17';
const { std, mesh, box, cyl, paint, sign } = KIT;
const rnd = TX.rng(4444), V = (x, y, z) => new THREE.Vector3(x, y, z);
const glowMat = (c, i = 1.5, o = {}) => std(c, Object.assign({ emissive: c, emissiveIntensity: i, roughness: 0.4 }, o));
const brass = () => std('#c9a24a', { metalness: 0.85, roughness: 0.3 });
const sph = (r, w = 16, h = 12) => new THREE.SphereGeometry(r, w, h);
function grp(p, x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; }

// ---------------------------------------------------------------- a paper sky lantern, with a word written on it
export function makeSkyLantern(word = '', col = '#ffb860') {
  const g = new THREE.Group();
  const tex = paint(256, 256, (x, w, h) => {
    const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#fff2c8'); gr.addColorStop(1, col); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(120,60,20,0.35)'; x.lineWidth = 3; for (let k = 1; k < 4; k++) { x.beginPath(); x.moveTo(k * w / 4, 0); x.lineTo(k * w / 4, h); x.stroke(); }
    if (word) { x.fillStyle = '#5a2a10'; x.font = `italic 700 ${word.length > 9 ? 30 : 38}px Georgia`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(word, w / 2, h * 0.55, w * 0.92); }
  });
  const m = new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.9, roughness: 0.9, side: THREE.DoubleSide, transparent: true, opacity: 0.96 });
  const body = mesh(g, new THREE.CylinderGeometry(0.2, 0.15, 0.42, 12, 1, true), m); body.castShadow = false;
  const top = mesh(g, new THREE.CircleGeometry(0.2, 12), m, 0, 0.21, 0); top.rotation.x = -Math.PI / 2; top.castShadow = false;
  const flame = mesh(g, sph(0.035, 8, 6), glowMat('#fff0b0', 1.4), 0, -0.17, 0); flame.castShadow = false;
  g.userData.mat = m; g.userData.flame = flame;
  return g;
}

// ---------------------------------------------------------------- painted dusk sky
function duskSky(w = 1024, h = 512) {
  return paint(w, h, (x) => {
    const gr = x.createLinearGradient(0, 0, 0, h * 0.5); gr.addColorStop(0, '#120f2e'); gr.addColorStop(0.55, '#3a2a5a'); gr.addColorStop(0.85, '#c8644a'); gr.addColorStop(1, '#f0a060');
    x.fillStyle = gr; x.fillRect(0, 0, w, h * 0.5); x.fillStyle = '#1a1820'; x.fillRect(0, h * 0.5, w, h * 0.5);
    for (let k = 0; k < 260; k++) { const sy = rnd() * h * 0.3; x.fillStyle = `rgba(255,250,235,${(0.3 + rnd() * 0.7) * (1 - sy / (h * 0.3))})`; x.fillRect(rnd() * w, sy, 1.4, 1.4); }
    for (let k = 0; k < 10; k++) { const cx = rnd() * w, cy = h * (0.3 + rnd() * 0.12); x.fillStyle = `rgba(240,140,110,${0.25 + rnd() * 0.2})`; x.beginPath(); x.ellipse(cx, cy, 60 + rnd() * 80, 5 + rnd() * 4, 0, 0, 7); x.fill(); }
    const ridge = (base, amp, col) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, h * 0.5); for (let i = 0; i <= w; i += 12) x.lineTo(i, h * base - Math.abs(Math.sin(i / 47 + base * 9)) * amp - Math.sin(i / 13) * amp * 0.15); x.lineTo(w, h * 0.5); x.fill(); };
    ridge(0.47, 46, '#2e2a48'); ridge(0.495, 22, '#1e1e2a');
    x.fillStyle = '#fff4d8'; x.beginPath(); x.arc(w * 0.78, h * 0.12, 13, 0, 7); x.fill();      // the moon
  });
}

// ============================================================== A. The lakeshore: the Lantern Festival
function festival() {
  const g = new THREE.Group();
  const sky = mesh(g, new THREE.SphereGeometry(180, 40, 20), new THREE.MeshBasicMaterial({ map: duskSky(), side: THREE.BackSide, fog: false }), 0, 0, 0); sky.castShadow = false;
  const grassT = paint(256, 256, (x, w, h) => { x.fillStyle = '#3a4a34'; x.fillRect(0, 0, w, h); for (let k = 0; k < 3000; k++) { x.fillStyle = `rgba(${30 + rnd() * 50},${50 + rnd() * 50},${30 + rnd() * 30},0.6)`; x.fillRect(rnd() * w, rnd() * h, 2, 3); } }, [60, 60]);
  const grass = mesh(g, new THREE.PlaneGeometry(400, 400), std('#ffffff', { map: grassT, roughness: 0.95 })); grass.rotation.x = -Math.PI / 2; grass.castShadow = false;
  const lake = mesh(g, new THREE.CircleGeometry(90, 48), std('#26305a', { roughness: 0.06, metalness: 0.45 }), 0, 0.03, -98); lake.rotation.x = -Math.PI / 2; lake.castShadow = false;
  // a flagstone promenade along the water, and a little wooden pier
  const flag = std('#ffffff', TX.stone({ color: '#7a7268', rows: 4, repeat: [12, 1], seed: 52, strength: 3 }));
  const prom = mesh(g, new THREE.PlaneGeometry(40, 3.2), flag, 0, 0.02, -6.4); prom.rotation.x = -Math.PI / 2; prom.castShadow = false;
  const plank = std('#ffffff', TX.wood({ color: '#5a3e26', planks: 8, seed: 88 }));
  box(g, 2.2, 0.12, 9, plank, -6, 0.25, -12.5); for (let k = 0; k < 4; k++) for (const s of [-1, 1]) cyl(g, 0.09, 0.09, 1.4, std('#3a2a1a'), -6 + s * 1.0, -0.4, -9 - k * 2.4, 8);
  const castle = makeCastle(); castle.position.set(10, -3.6, -96); castle.scale.setScalar(1.1); g.add(castle);
  castle.userData.wins.forEach(m => m.opacity = 0.95); castle.userData.glow.intensity = 2.5;
  // trees, dark against the dusk
  const bark = std('#2e2418'), leaf = [std('#1e2e1e'), std('#243a22')];
  for (const [x, z, s] of [[-17, -4, 1.4], [-20, 6, 1.7], [-14, 14, 1.3], [19, -6, 1.5], [23, 5, 1.8], [18, 15, 1.2], [-6, 22, 1.5], [6, 24, 1.4]]) {
    const t = grp(g, x, 0, z); t.scale.setScalar(s); cyl(t, 0.18, 0.26, 2.2, bark, 0, 1.1, 0, 8); for (let k = 0; k < 4; k++) mesh(t, sph(1.1 + rnd() * 0.5, 10, 8), leaf[k % 2], (rnd() - 0.5) * 1.2, 2.6 + rnd() * 1.2, (rnd() - 0.5) * 1.2); }
  // three festival stalls with striped awnings
  const wood = std('#6a4a2a', { roughness: 0.85 }), counter = std('#ffffff', TX.wood({ color: '#7a5434', planks: 3, seed: 91 }));
  function stall(x, z, ry, a, b, title, sub) {
    const s = grp(g, x, 0, z); s.rotation.y = ry;
    box(s, 2.6, 1.0, 0.8, counter, 0, 0.5, 0); for (const sx of [-1.25, 1.25]) for (const sz of [-0.35, 0.35]) box(s, 0.08, 2.6, 0.08, wood, sx, 1.3, sz);
    const aw = mesh(s, new THREE.PlaneGeometry(2.9, 1.3), std('#ffffff', { map: TX.stripes(a, b, 10), side: THREE.DoubleSide }), 0, 2.55, 0.2); aw.rotation.x = -Math.PI / 2 + 0.45; aw.castShadow = false;
    sign(s, 1.9, 0.4, paint(380, 80, (x2, w, h) => { x2.fillStyle = '#2a1a10'; x2.fillRect(0, 0, w, h); x2.strokeStyle = '#e8c46a'; x2.lineWidth = 4; x2.strokeRect(4, 4, w - 8, h - 8); x2.fillStyle = '#f4d88a'; x2.font = '700 34px Georgia'; x2.textAlign = 'center'; x2.textBaseline = 'middle'; x2.fillText(title, w / 2, h * 0.44); if (sub) { x2.font = 'italic 16px Georgia'; x2.fillText(sub, w / 2, h * 0.82); } }), 0, 2.0, 0.45, 0, 0.35);
    const L = new THREE.PointLight('#ffb870', 1.6, 7, 1.6); L.position.set(0, 2.1, 1.2); s.add(L);
    return s;
  }
  const stallL = stall(0, 0, 0, '#7a2a6a', '#f0d8a0', 'LANTERNS', 'write a word, set it free');
  stall(-6.2, 0.8, 0.35, '#2a4a7a', '#f0e8d0', 'CARAMEL QUILLS', 'two for a sickle');
  stall(6.2, 0.8, -0.35, '#2a6a3a', '#f0e8d0', 'WORD TOSS', 'three hoops, one prize');
  // paper lanterns waiting on the counter, and caramel quills on the left stall
  for (let k = 0; k < 6; k++) { const l = makeSkyLantern('', ['#ffb860', '#ff9a8a', '#c8b0ff', '#9ad8ff'][k % 4]); l.scale.setScalar(0.55); l.userData.mat.emissiveIntensity = 0.15; l.userData.flame.visible = false; l.position.set(-0.9 + k * 0.36, 1.12, 0.05); stallL.add(l); }
  // strings of little lights between poles
  const pole = std('#3a2a1a'), bulbs = [];
  const bulbM = ['#ffd890', '#ff9a7a', '#c8a8ff', '#8ad0ff'].map(c => glowMat(c, 2.4));
  const poles = [[-11, 3.4], [-5.5, 4.2], [0, 3.6], [5.5, 4.2], [11, 3.4]];
  poles.forEach(([x, z]) => cyl(g, 0.06, 0.08, 3.6, pole, x, 1.8, z, 8));
  for (let i = 0; i < poles.length - 1; i++) { const [x0, z0] = poles[i], [x1, z1] = poles[i + 1];
    for (let k = 0; k <= 12; k++) { const t = k / 12, y = 3.45 - Math.sin(t * Math.PI) * 0.55; const b = mesh(g, sph(0.06, 8, 6), bulbM[(i * 13 + k) % 4], x0 + (x1 - x0) * t, y, z0 + (z1 - z0) * t); b.castShadow = false; bulbs.push(b); } }
  // sky lanterns already drifting out over the lake
  const drifting = [];
  for (let k = 0; k < 46; k++) { const l = makeSkyLantern('', ['#ffb860', '#ff9a8a', '#ffd27a', '#c8b0ff'][k % 4]); l.position.set(-30 + rnd() * 60, 4 + rnd() * 22, -14 - rnd() * 70); l.scale.setScalar(1 + rnd() * 0.8);
    l.userData.v = 0.25 + rnd() * 0.35; l.userData.ph = rnd() * 6; g.add(l); drifting.push(l); }
  // Wren's released lanterns (and the friends') get pushed here by the story; they rise and drift north
  const rising = [];
  function release(word, from, col) { const l = makeSkyLantern(word, col); l.position.copy(from); l.userData.t = 0; l.userData.ph = rnd() * 6; g.add(l); rising.push(l); return l; }
  // lights
  g.add(new THREE.HemisphereLight(0x6a6aa8, 0x2a2018, 0.9));
  const moon = new THREE.DirectionalLight(0xc8c8ff, 0.9); moon.position.set(-20, 30, -30); g.add(moon);
  const warm = new THREE.DirectionalLight(0xff9a6a, 0.8); warm.position.set(10, 6, -40); warm.target.position.set(0, 0, 2); g.add(warm, warm.target);
  warm.castShadow = true; warm.shadow.mapSize.set(1024, 1024); { const c = warm.shadow.camera; c.left = c.bottom = -12; c.right = c.top = 12; c.far = 80; } warm.shadow.bias = -0.0006;
  const tick = (dt, t) => {
    drifting.forEach(l => { l.position.y += l.userData.v * dt * 0.4; l.position.z -= l.userData.v * dt * 0.5; l.position.x += Math.sin(t * 0.3 + l.userData.ph) * dt * 0.08; if (l.position.y > 34 || l.position.z < -90) { l.position.y = 4; l.position.z = -14 - rnd() * 10; } });
    rising.forEach(l => { l.userData.t += dt; const u = l.userData.t; l.position.y += dt * (0.55 + Math.min(1, u * 0.2) * 0.4); l.position.z -= dt * Math.min(1.6, u * 0.18); l.position.x += Math.sin(t * 0.6 + l.userData.ph) * dt * 0.12; l.rotation.y += dt * 0.2; });
    bulbs.forEach((b, i) => { b.scale.setScalar(0.85 + Math.sin(t * 2 + i) * 0.15); });
  };
  return {
    g, tick, release, rising, castle, stall: stallL,
    night() { sky.material.color.set('#5c5c92'); moon.intensity = 1.2; warm.intensity = 0.35; },
    spots: { wren: [0.1, 0, 2.2, Math.PI], theo: [-1.1, 0, 2.6, Math.PI + 0.3], mibs: [-2.0, 0, 3.4, Math.PI + 0.6], ada: [1.2, 0, 2.6, Math.PI - 0.3], ashgrove: [1.9, 0, 1.0, -0.9],
      shore: [0.2, 0, -5.2, Math.PI], vale: [-2.8, 0, -4.6, Math.PI / 2 + 0.4] },
    shots: { open: [[-3.2, 2.4, 11], [0.5, 2.4, -6]], wide: [[0, 1.8, 9.5], [0, 4, -30]], stall: [[1.6, 1.6, 4.6], [0, 1.4, 0]], ashgrove: [[0.7, 1.55, 2.9], [1.9, 1.55, 1.0]],
      friends: [[0.9, 1.4, 0.9], [-0.7, 1.15, 2.8]], wren: [[0.9, 1.35, 1.1], [0.1, 1.2, 2.2]], spell: [[1.6, 1.5, 4.8], [0, 1.6, 0]], lake: [[0.5, 1.2, -3.4], [0, 8, -40]],
      sky: [[2.2, 1.1, 5.4], [-1, 9, -14]], shore: [[1.8, 1.3, -2.6], [-0.2, 1.4, -6.4]], night: [[-1.4, 1.0, -2.2], [1, 6, -40]] },
  };
}

// ---------------------------------------------------------------- a wall of books, painted (cheap enough for a 20 m wall)
function spineTex(seed, rows = 8) {
  const r = TX.rng(seed);
  return paint(512, 1024, (x, w, h) => {
    x.fillStyle = '#2a1a10'; x.fillRect(0, 0, w, h);
    const rh = h / rows; const cols = ['#6a2a2a', '#2a3a5a', '#3a4a2a', '#5a3a1a', '#3a2a4a', '#7a6a4a', '#2a4a4a', '#8a4a2a', '#4a2a3a', '#a08a5a'];
    for (let row = 0; row < rows; row++) { let px = 4; const y0 = row * rh;
      while (px < w - 6) { const bw = 10 + r() * 22, bh = rh * (0.62 + r() * 0.3); const c = cols[(r() * cols.length) | 0];
        if (r() < 0.06) { px += bw * 0.8; continue; }                                  // a gap where a book is checked out
        x.fillStyle = c; x.fillRect(px, y0 + rh - 10 - bh, bw - 1.5, bh);
        x.fillStyle = 'rgba(255,220,140,0.35)'; x.fillRect(px + 2, y0 + rh - 10 - bh * 0.8, bw - 5, 2); x.fillRect(px + 2, y0 + rh - 10 - bh * 0.25, bw - 5, 2);
        x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillRect(px + bw - 4, y0 + rh - 10 - bh, 2.5, bh); px += bw; }
      x.fillStyle = '#4a2e1a'; x.fillRect(0, y0 + rh - 10, w, 10); x.fillStyle = 'rgba(0,0,0,0.5)'; x.fillRect(0, y0, w, 6); }
  });
}

// ============================================================== B. The Great Library
function library() {
  const g = new THREE.Group(), W = 18, D = 28, H = 21, Z0 = -D / 2;
  const floor = mesh(g, new THREE.PlaneGeometry(W, D), std('#ffffff', TX.wood({ color: '#4a2e1c', planks: 10, seed: 101, repeat: [3, 4] }))); floor.rotation.x = -Math.PI / 2; floor.castShadow = false;
  const rug = mesh(g, new THREE.PlaneGeometry(3.4, 20), std('#ffffff', { map: TX.carpet() }), 0, 0.012, 1); rug.rotation.x = -Math.PI / 2; rug.castShadow = false;
  const stoneM = std('#ffffff', TX.stone({ color: '#4e4656', rows: 10, repeat: [4, 4], seed: 103, strength: 4 }));
  // book walls on both sides, floor to the clouds, with two galleries
  const shelfM = std('#ffffff', { map: spineTex(7), roughness: 0.85 }); shelfM.map.wrapS = shelfM.map.wrapT = THREE.RepeatWrapping; shelfM.map.repeat.set(6, 2.4);
  const frame = std('#ffffff', TX.wood({ color: '#3e2616', planks: 2, seed: 105 }));
  for (const s of [-1, 1]) {
    const wall = mesh(g, new THREE.PlaneGeometry(D - 2, H - 1), shelfM, s * (W / 2 - 0.05), (H - 1) / 2, 0, -s * Math.PI / 2); wall.castShadow = false;
    for (let k = 0; k <= 8; k++) box(g, 0.3, H - 1, 0.25, frame, s * (W / 2 - 0.15), (H - 1) / 2, -13 + k * 26 / 8).castShadow = false;
    for (const gy of [6.4, 12.6]) { box(g, 1.5, 0.18, D - 2, frame, s * (W / 2 - 0.85), gy, 0).castShadow = false;
      box(g, 0.06, 0.06, D - 2, brass(), s * (W / 2 - 1.58), gy + 0.95, 0).castShadow = false;
      for (let k = 0; k <= 26; k += 2) cyl(g, 0.025, 0.025, 0.95, brass(), s * (W / 2 - 1.58), gy + 0.47, -13 + k, 6).castShadow = false; }
  }
  // rolling ladders
  for (const [x, z, ry] of [[-W / 2 + 0.75, 3.5, 0], [W / 2 - 0.75, -5.5, Math.PI]]) { const L = grp(g, x, 0, z); L.rotation.y = ry; L.rotation.z = (x < 0 ? -1 : 1) * 0.12;
    for (const s of [-0.28, 0.28]) box(L, 0.06, 6.2, 0.06, brass(), 0, 3.1, s); for (let k = 0; k < 15; k++) box(L, 0.04, 0.04, 0.56, brass(), 0, 0.3 + k * 0.4, 0); }
  // the back wall: the Restricted Section gate, chained, under a great round window
  const back = mesh(g, new THREE.PlaneGeometry(W, H), stoneM, 0, H / 2, Z0); back.castShadow = false;
  const front = mesh(g, new THREE.PlaneGeometry(W, H), stoneM, 0, H / 2, -Z0, Math.PI); front.castShadow = false;
  if (TX.roseWindow) { const rw = mesh(g, new THREE.CircleGeometry(3.2, 40), new THREE.MeshBasicMaterial({ map: TX.roseWindow(), fog: false }), 0, 13.5, Z0 + 0.04); rw.castShadow = false; }
  const arch = grp(g, 0, 0, Z0 + 0.05); const archM = std('#2a2430');
  box(arch, 4.6, 0.5, 0.5, archM, 0, 4.25, 0.2); for (const s of [-1, 1]) box(arch, 0.5, 4.5, 0.5, archM, s * 2.05, 2.25, 0.2);
  const alcove = mesh(arch, new THREE.PlaneGeometry(3.6, 4.0), std('#ffffff', { map: spineTex(19, 4), emissive: 0x3a1a4a, emissiveIntensity: 0.4 }), 0, 2.0, 0.02); alcove.castShadow = false;
  const iron = std('#1a1a22', { metalness: 0.7, roughness: 0.45 }), gate = grp(arch, 0, 0, 0.45), bars = [];
  for (const s of [-1, 1]) { const leaf = grp(gate, s * 1.8, 0, 0); for (let k = 0; k < 7; k++) { const b = cyl(leaf, 0.03, 0.03, 4.0, iron, -s * (0.13 + k * 0.25), 2.0, 0, 6); b.castShadow = false; } box(leaf, 1.8, 0.08, 0.06, iron, -s * 0.9, 3.9, 0); box(leaf, 1.8, 0.08, 0.06, iron, -s * 0.9, 0.2, 0); bars.push(leaf); }
  const chain = grp(gate, 0, 2.0, 0.08), chainM = std('#8a8a92', { metalness: 0.9, roughness: 0.3 });
  for (let k = 0; k < 9; k++) { const l = mesh(chain, new THREE.TorusGeometry(0.07, 0.018, 6, 12), chainM, -0.56 + k * 0.14, Math.sin(k / 8 * Math.PI) * -0.08, 0); l.rotation.y = k % 2 ? Math.PI / 2 : 0; l.castShadow = false; }
  const lock = box(chain, 0.18, 0.22, 0.08, brass(), 0, -0.2, 0.02);
  sign(arch, 2.2, 0.36, paint(440, 72, (x, w, h) => { x.fillStyle = '#5a1a1a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#d8b060'; x.lineWidth = 4; x.strokeRect(4, 4, w - 8, h - 8); x.fillStyle = '#f0d890'; x.font = '700 34px Georgia'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('RESTRICTED', w / 2, h / 2 + 2); }), 0, 4.75, 0.47);
  // the circulation desk, Margin's perch, and the sign with a typo on it
  const deskM = std('#ffffff', TX.wood({ color: '#5a3620', planks: 3, seed: 107 }));
  const desk = grp(g, 0, 0, 7.2); for (let k = -2; k <= 2; k++) { const a = k * 0.32; box(desk, 1.35, 1.05, 0.6, deskM, Math.sin(a) * 3.2, 0.525, -Math.cos(a) * 3.2 + 3.2, -a); }
  for (let k = 0; k < 3; k++) { const b = box(desk, 0.32, 0.08, 0.24, std(['#6a2a2a', '#2a3a5a', '#3a4a2a'][k]), -0.6 + k * 0.08, 1.09 + k * 0.08, 0.1); b.rotation.y = k * 0.3; }
  const perch = grp(g, 2.4, 0, 6.2); cyl(perch, 0.05, 0.08, 2.2, brass(), 0, 1.1, 0, 8); const bar = cyl(perch, 0.035, 0.035, 0.9, brass(), 0, 2.2, 0, 8); bar.rotation.z = Math.PI / 2;
  const tc = document.createElement('canvas'); tc.width = 512; tc.height = 160; const tx = tc.getContext('2d'), ttex = new THREE.CanvasTexture(tc); ttex.colorSpace = THREE.SRGBColorSpace;
  const notice = { set(text, red) { tx.fillStyle = '#efe4c8'; tx.fillRect(0, 0, 512, 160); tx.strokeStyle = '#5a3a1a'; tx.lineWidth = 8; tx.strokeRect(6, 6, 500, 148);
    tx.fillStyle = '#2a1a0a'; tx.font = 'italic 26px Georgia'; tx.textAlign = 'center'; tx.fillText('By order of the Librarian:', 256, 48); tx.font = '700 40px Georgia'; tx.fillText(text, 256, 108, 470);
    if (red) { tx.strokeStyle = 'rgba(190,30,30,0.85)'; tx.lineWidth = 5; tx.beginPath(); tx.ellipse(red[0], 96, red[1], 28, 0, 0, 7); tx.stroke(); } ttex.needsUpdate = true; } };
  notice.set('QUIET IN THE LIBARY');
  const ns = grp(g, -2.6, 0, 5.6); ns.rotation.y = Math.PI + 0.35; cyl(ns, 0.04, 0.06, 1.6, brass(), 0, 0.8, 0, 8); sign(ns, 1.1, 0.34, ttex, 0, 1.75, 0.03);
  // reading tables with green lamps
  const lampM = glowMat('#6aa86a', 0.9, { transparent: true, opacity: 0.9 });
  for (const [x, z] of [[-3.4, -1], [3.4, -1], [-3.4, -5.5], [3.4, -5.5]]) { box(g, 2.6, 0.08, 1.2, deskM, x, 0.78, z); for (const sx of [-1.1, 1.1]) for (const sz of [-0.45, 0.45]) box(g, 0.08, 0.76, 0.08, frame, x + sx, 0.38, z + sz);
    const lp = grp(g, x, 0.82, z); cyl(lp, 0.015, 0.015, 0.35, brass(), 0, 0.17, 0, 6); const shade = mesh(lp, new THREE.CylinderGeometry(0.04, 0.16, 0.12, 12, 1, true), lampM, 0, 0.36, 0); shade.castShadow = false;
    const L = new THREE.PointLight('#f0e0b0', 1.4, 5, 1.6); L.position.set(0, 0.3, 0); lp.add(L);
    for (const s of [-1, 1]) box(g, 0.45, 0.06, 0.45, frame, x + 0.6 * s, 0.46, z + s * 0.9); }
  // the weather: a small raincloud over the Meteorology shelves, dripping into a brass bucket
  const cloud = grp(g, -5.6, 9.5, 2.5), cm = std('#d8dce8', { roughness: 1, transparent: true, opacity: 0.92 });
  for (let k = 0; k < 9; k++) mesh(cloud, sph(0.5 + rnd() * 0.45, 12, 10), cm, (rnd() - 0.5) * 2.4, (rnd() - 0.3) * 0.5, (rnd() - 0.5) * 1.2).castShadow = false;
  const RN = 90, rp = new Float32Array(RN * 6); const rain = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0x9ab8e8, transparent: true, opacity: 0.55 }));
  rain.geometry.setAttribute('position', new THREE.BufferAttribute(rp, 3)); rain.frustumCulled = false; g.add(rain);
  const drops = Array.from({ length: RN }, () => ({ x: -5.6 + (rnd() - 0.5) * 1.6, z: 2.5 + (rnd() - 0.5) * 0.8, y: rnd() * 9 }));
  cyl(g, 0.3, 0.24, 0.42, brass(), -5.6, 0.21, 2.5, 16); const wat = mesh(g, new THREE.CircleGeometry(0.27, 16), std('#5a7ab0', { roughness: 0.05 }), -5.6, 0.38, 2.5); wat.rotation.x = -Math.PI / 2;
  sign(g, 0.9, 0.22, paint(300, 72, (x, w, h) => { x.fillStyle = '#efe4c8'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a1a0a'; x.font = 'italic 700 28px Georgia'; x.textAlign = 'center'; x.fillText('Meteorology', w / 2, 46); }), -W / 2 + 0.12, 2.3, 2.5, Math.PI / 2);
  // floating candles and a lot of dark up above
  const candleM = std('#efe6d0'), flameM = glowMat('#ffd890', 3), candles = [];
  for (let k = 0; k < 40; k++) { const c = grp(g, (rnd() - 0.5) * 12, 4 + rnd() * 12, -12 + rnd() * 24); cyl(c, 0.035, 0.035, 0.22, candleM, 0, 0, 0, 8).castShadow = false; mesh(c, sph(0.025, 6, 5), flameM, 0, 0.14, 0).castShadow = false; c.userData.ph = rnd() * 6; candles.push(c); }
  const ceil = mesh(g, new THREE.PlaneGeometry(W, D), std('#0e0c16'), 0, H, 0); ceil.rotation.x = Math.PI / 2; ceil.castShadow = false;
  // lights
  g.add(new THREE.HemisphereLight(0x8a7ab8, 0x3a2a1a, 0.8));
  const key = new THREE.DirectionalLight(0xffe2b0, 1.3); key.position.set(4, 16, 10); key.target.position.set(0, 0, 0); g.add(key, key.target);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024); { const c = key.shadow.camera; c.left = c.bottom = -12; c.right = c.top = 12; c.far = 50; } key.shadow.bias = -0.0006;
  const gateL = new THREE.PointLight('#b070ff', 0, 9, 1.6); gateL.position.set(0, 2.2, Z0 + 1.2); g.add(gateL);
  for (const [x, z] of [[-4, 6], [4, 6], [0, -9]]) { const L = new THREE.PointLight('#ffd2a0', 2.2, 12, 1.6); L.position.set(x, 4.5, z); g.add(L); }
  const tick = (dt, t) => {
    drops.forEach((d, i) => { d.y -= dt * 7; if (d.y < 0.4) d.y = 9.2; const o = i * 6; rp[o] = d.x; rp[o + 1] = d.y; rp[o + 2] = d.z; rp[o + 3] = d.x; rp[o + 4] = d.y - 0.22; rp[o + 5] = d.z; });
    rain.geometry.attributes.position.needsUpdate = true; cloud.position.x = -5.6 + Math.sin(t * 0.3) * 0.25;
    candles.forEach(c => { c.position.y += Math.sin(t * 0.8 + c.userData.ph) * dt * 0.06; });
    if (shake.k > 0) { shake.k = Math.max(0, shake.k - dt * 1.6); g.position.x = Math.sin(t * 60) * 0.025 * shake.k; } else g.position.x = 0;
  };
  const shake = { k: 0 };
  return {
    g, tick, H, Z0, notice, gate: { g: gate, leaves: bars, chain, lock, light: gateL }, perch, cloud, desk, shake,
    spots: { wren: [0.2, 0, 4.0, Math.PI], theo: [-0.8, 0, 4.4, Math.PI], mibs: [1.2, 0, 4.6, Math.PI], ada: [0.6, 0, 5.4, Math.PI], golem: [0, 0, Z0 + 3.2, 0], perch: [2.4, 2.25, 6.2] },
    shots: { open: [[0.5, 1.7, 12.5], [0, 7, -12]], up: [[0.3, 1.4, 8.5], [-1.5, 14, -4]], cloud: [[-2.6, 3.2, 5.2], [-5.6, 6.0, 2.5]], desk: [[-0.6, 1.8, 3.2], [1.4, 1.6, 7.4]],
      notice: [[-2.15, 1.95, 4.35], [-2.6, 1.6, 5.6]], perch: [[0.9, 2.2, 4.2], [2.4, 2.4, 6.2]], friends: [[0.5, 1.4, 1.6], [0.3, 1.15, 4.6]], wren: [[0.4, 1.3, 2.4], [0.2, 1.15, 4.0]],
      gate: [[0.6, 1.9, -6.5], [0, 2.4, Z0]], gateFar: [[0.3, 1.7, 1.5], [0, 2.4, Z0]], golem: [[1.5, 0.9, -5.6], [0, 3.1, Z0 + 3.2]], battle: [[-1.9, 1.9, 8.6], [0.3, 2.1, -3]],
      spell: [[-1.3, 1.7, 7.2], [0.2, 2.2, -2]] },
  };
}

export function buildRooms4() { return { festival: festival(), library: library() }; }
export { library };
